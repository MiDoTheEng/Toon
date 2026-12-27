package app.toon;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.File;
import java.io.FileInputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

/** What the page may ask the phone to do. The page draws each picture; this side encodes, saves and shares. */
final class Bridge {
    private final MainActivity a;
    private final SharedPreferences prefs;
    private final ExecutorService gl = Executors.newSingleThreadExecutor();   // the encoder lives on one thread
    private final ExecutorService net = Executors.newSingleThreadExecutor();

    private VideoEncoder enc;
    private File file;
    private int fps, count;
    private Future<?> pending;
    private final Bitmap[] frames = new Bitmap[2];
    volatile boolean busy;

    Bridge(MainActivity a) {
        this.a = a;
        prefs = a.getSharedPreferences("toon", Context.MODE_PRIVATE);
    }

    private static String err(Throwable e) {
        Throwable t = e instanceof ExecutionException && e.getCause() != null ? e.getCause() : e;
        return "ERR " + (t.getMessage() == null ? t.getClass().getSimpleName() : t.getMessage());
    }

    @JavascriptInterface
    public synchronized String encStart(int fps, int total, String name, String pcm) {
        drop();
        try {
            this.fps = fps;
            count = 0;
            file = new File(a.getCacheDir(), "film.mp4");
            enc = gl.submit(() -> {
                AudioTrackData audio = pcm.isEmpty() ? null : AudioTrackData.encode(Base64.decode(pcm, Base64.DEFAULT));
                return VideoEncoder.open(file, fps, audio);
            }).get();
            busy = true;
            screenOn(true);
            return enc.width + "x" + enc.height;
        } catch (Throwable e) {
            drop();
            return err(e);
        }
    }

    /** Decodes the next picture while the previous one is still being encoded. */
    @JavascriptInterface
    public synchronized String encFrame(String jpeg) {
        try {
            if (enc == null) return "التصدير وقف";
            byte[] b = Base64.decode(jpeg, Base64.DEFAULT);
            int slot = count % 2;
            BitmapFactory.Options o = new BitmapFactory.Options();
            o.inMutable = true;
            o.inBitmap = frames[slot];
            Bitmap bmp = BitmapFactory.decodeByteArray(b, 0, b.length, o);
            if (bmp == null) return "صورة ناقصة";
            frames[slot] = bmp;
            if (pending != null) pending.get();
            final long pts = count * 1_000_000_000L / fps;
            final VideoEncoder e = enc;
            pending = gl.submit(() -> e.frame(bmp, pts));
            count++;
            return "";
        } catch (Throwable e) {
            return err(e).substring(4);
        }
    }

    @JavascriptInterface
    public synchronized String encEnd() {
        try {
            if (pending != null) pending.get();
            final VideoEncoder e = enc;
            enc = null;
            gl.submit(e::finish).get();
            return save().toString();
        } catch (Throwable e) {
            return err(e);
        } finally {
            drop();
        }
    }

    @JavascriptInterface
    public synchronized void encCancel() { drop(); }

    private void drop() {
        final VideoEncoder e = enc;
        enc = null;
        pending = null;
        if (e != null) try { gl.submit(e::release).get(); } catch (Throwable ignored) { }
        frames[0] = frames[1] = null;
        if (file != null) file.delete();
        if (busy) screenOn(false);
        busy = false;
    }

    private Uri save() throws Exception {
        ContentResolver cr = a.getContentResolver();
        ContentValues v = new ContentValues();
        v.put(MediaStore.Video.Media.DISPLAY_NAME, "Toon_" + new SimpleDateFormat("yyyyMMdd_HHmmss", Locale.US).format(new Date()) + ".mp4");
        v.put(MediaStore.Video.Media.MIME_TYPE, "video/mp4");
        v.put(MediaStore.Video.Media.RELATIVE_PATH, Environment.DIRECTORY_MOVIES + "/Toon");
        v.put(MediaStore.Video.Media.IS_PENDING, 1);
        Uri u = cr.insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, v);
        if (u == null) throw new Exception("مقدرتش أحفظ الفيديو في المعرض.");
        try (InputStream in = new FileInputStream(file); OutputStream out = cr.openOutputStream(u)) {
            byte[] buf = new byte[1 << 16];
            int k;
            while ((k = in.read(buf)) > 0) out.write(buf, 0, k);
        } catch (Exception e) {
            cr.delete(u, null, null);
            throw e;
        }
        v.clear();
        v.put(MediaStore.Video.Media.IS_PENDING, 0);
        cr.update(u, v, null, null);
        return u;
    }

    private void screenOn(boolean on) {
        a.runOnUiThread(() -> {
            if (on) a.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else a.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        });
    }

    @JavascriptInterface
    public boolean hasKey() { return !prefs.getString("key", "").isEmpty(); }

    @JavascriptInterface
    public void setKey(String k) { prefs.edit().putString("key", k.trim()).apply(); }

    @JavascriptInterface
    public void gemini(int id, String prompt, boolean code) {
        net.execute(() -> {
            boolean ok = false;
            String r;
            try {
                r = Gemini.call(prefs.getString("key", ""), prompt, code);
                ok = true;
            } catch (Throwable e) {
                r = err(e).substring(4);
            }
            a.js("onGemini(" + id + "," + ok + "," + JSONObject.quote(r) + ")");
        });
    }

    @JavascriptInterface
    public void share(String uri) { go(Intent.createChooser(video(Intent.ACTION_SEND, uri), null)); }

    /** Opens YouTube's upload screen with the video; without YouTube it falls back to the normal share list. */
    @JavascriptInterface
    public void youtube(String uri, String title) {
        a.runOnUiThread(() -> {
            try { a.startActivity(video(Intent.ACTION_SEND, uri).putExtra(Intent.EXTRA_TITLE, title).putExtra(Intent.EXTRA_SUBJECT, title).setPackage("com.google.android.youtube")); } catch (Exception e) { share(uri); }
        });
    }

    /** "" when saved, otherwise the problem. */
    @JavascriptInterface
    public String saveCover(String jpeg) {
        ContentResolver cr = a.getContentResolver();
        ContentValues v = new ContentValues();
        v.put(MediaStore.Images.Media.DISPLAY_NAME, "Toon_cover_" + new SimpleDateFormat("yyyyMMdd_HHmmss", Locale.US).format(new Date()) + ".jpg");
        v.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
        v.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/Toon");
        Uri u = cr.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
        if (u == null) return "مقدرتش أحفظ الغلاف";
        try (OutputStream out = cr.openOutputStream(u)) {
            out.write(Base64.decode(jpeg, Base64.DEFAULT));
            return "";
        } catch (Exception e) {
            cr.delete(u, null, null);
            return "مقدرتش أحفظ الغلاف";
        }
    }

    @JavascriptInterface
    public void view(String uri) { go(video(Intent.ACTION_VIEW, uri)); }

    private Intent video(String action, String uri) {
        Uri u = Uri.parse(uri);
        Intent i = new Intent(action).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        if (Intent.ACTION_SEND.equals(action)) {
            i.setType("video/mp4").putExtra(Intent.EXTRA_STREAM, u);
            i.setClipData(ClipData.newRawUri("", u));
        } else {
            i.setDataAndType(u, "video/mp4");
        }
        return i;
    }

    private void go(Intent i) {
        a.runOnUiThread(() -> {
            try { a.startActivity(i); } catch (Exception e) { Toast.makeText(a, "الفيديو مش موجود، أو مفيش برنامج يفتحه", Toast.LENGTH_LONG).show(); }
        });
    }

    @JavascriptInterface
    public void copy(String t) {
        a.runOnUiThread(() -> ((ClipboardManager) a.getSystemService(Context.CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("Toon", t)));
    }

    void close() {
        net.shutdownNow();
        gl.shutdown();
    }
}
