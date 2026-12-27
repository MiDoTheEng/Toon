package app.toon;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

/** One request per button press. Words use the cheapest model; drawing code asks the stronger one first. */
final class Gemini {
    private Gemini() {}

    static String call(String key, String prompt, boolean code) throws Exception {
        String[] models = code ? new String[]{"gemini-flash-latest", "gemini-flash-lite-latest"}
                : new String[]{"gemini-flash-lite-latest", "gemini-flash-latest"};
        JSONObject gen = new JSONObject().put("responseMimeType", "application/json")
                .put("temperature", code ? 0.7 : 1.0).put("maxOutputTokens", code ? 40000 : 6000);
        JSONObject body = new JSONObject()
                .put("contents", new JSONArray().put(new JSONObject().put("role", "user")
                        .put("parts", new JSONArray().put(new JSONObject().put("text", prompt)))))
                .put("generationConfig", gen);
        byte[] b = body.toString().getBytes(StandardCharsets.UTF_8);
        int last = 0;
        for (String m : models) {
            for (int attempt = 0; attempt < 2; attempt++) {
                HttpURLConnection c = (HttpURLConnection) new URL("https://generativelanguage.googleapis.com/v1beta/models/" + m + ":generateContent").openConnection();
                try {
                    c.setConnectTimeout(20000);
                    c.setReadTimeout(180000);
                    c.setDoOutput(true);
                    c.setRequestMethod("POST");
                    c.setRequestProperty("Content-Type", "application/json; charset=utf-8");
                    c.setRequestProperty("x-goog-api-key", key);
                    try (OutputStream o = c.getOutputStream()) { o.write(b); }
                    last = c.getResponseCode();
                    if (last == 200) return text(read(c.getInputStream()));
                    if (last == 400 || last == 401 || last == 403) {
                        String msg = read(c.getErrorStream());
                        if (last != 400 || msg.contains("API key") || msg.contains("API_KEY")) throw new Exception("مفتاح Gemini مرفوض. راجعه في الإعدادات.");
                        break;
                    }
                    if (last < 500) break;      // 404 or 429: the other model may still answer
                } catch (java.net.SocketTimeoutException e) {
                    throw new Exception("Gemini اتأخر في الرد. جرّب تاني.");
                } catch (IOException e) {
                    throw new Exception("مفيش نت. «فكرة تانية» شغالة من غير نت.");
                } finally {
                    c.disconnect();
                }
                Thread.sleep(2000);
            }
        }
        throw new Exception(last == 429 ? "حصة Gemini المجانية خلصت دلوقتي. جرّب بعدين، أو استخدم «فكرة تانية»." : "Gemini مش متاح دلوقتي (" + last + "). جرّب تاني.");
    }

    private static String text(String resp) throws Exception {
        JSONArray cands = new JSONObject(resp).optJSONArray("candidates");
        JSONObject cand = cands == null ? null : cands.optJSONObject(0);
        JSONObject content = cand == null ? null : cand.optJSONObject("content");
        JSONArray parts = content == null ? null : content.optJSONArray("parts");
        StringBuilder sb = new StringBuilder();
        for (int i = 0; parts != null && i < parts.length(); i++) {
            JSONObject p = parts.getJSONObject(i);
            if (!p.optBoolean("thought", false)) sb.append(p.optString("text", ""));
        }
        if (sb.length() == 0) throw new Exception("Gemini مردّش على الفكرة دي. غيّر صياغتها.");
        return sb.toString();
    }

    private static String read(InputStream in) throws IOException {
        if (in == null) return "";
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        byte[] buf = new byte[16384];
        int k;
        while ((k = in.read(buf)) > 0) o.write(buf, 0, k);
        return new String(o.toByteArray(), StandardCharsets.UTF_8);
    }
}
