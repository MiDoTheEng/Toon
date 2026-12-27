package app.toon;

import android.media.MediaCodec;
import android.media.MediaCodecInfo;
import android.media.MediaFormat;

import java.nio.ByteBuffer;
import java.util.ArrayList;
import java.util.List;

/** The effects of a whole film (mono 16-bit, 44.1 kHz) as ready AAC samples. */
final class AudioTrackData {
    static final int RATE = 44100;
    MediaFormat format;
    final List<byte[]> data = new ArrayList<>();
    final List<MediaCodec.BufferInfo> info = new ArrayList<>();

    static AudioTrackData encode(byte[] pcm) throws Exception {
        AudioTrackData t = new AudioTrackData();
        MediaFormat f = MediaFormat.createAudioFormat(MediaFormat.MIMETYPE_AUDIO_AAC, RATE, 1);
        f.setInteger(MediaFormat.KEY_BIT_RATE, 128_000);
        f.setInteger(MediaFormat.KEY_AAC_PROFILE, MediaCodecInfo.CodecProfileLevel.AACObjectLC);
        MediaCodec c = MediaCodec.createEncoderByType(MediaFormat.MIMETYPE_AUDIO_AAC);
        try {
            c.configure(f, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE);
            c.start();
            MediaCodec.BufferInfo bi = new MediaCodec.BufferInfo();
            int pos = 0, idle = 0;
            boolean fed = false;
            while (true) {
                if (!fed) {
                    int i = c.dequeueInputBuffer(10000);
                    if (i >= 0) {
                        ByteBuffer b = c.getInputBuffer(i);
                        b.clear();
                        int n = Math.min(b.remaining() & ~1, pcm.length - pos);
                        long us = pos / 2 * 1_000_000L / RATE;
                        if (n <= 0) {
                            c.queueInputBuffer(i, 0, 0, us, MediaCodec.BUFFER_FLAG_END_OF_STREAM);
                            fed = true;
                        } else {
                            b.put(pcm, pos, n);
                            pos += n;
                            c.queueInputBuffer(i, 0, n, us, 0);
                        }
                    }
                }
                int o = c.dequeueOutputBuffer(bi, fed ? 10000 : 0);
                if (o == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                    t.format = c.getOutputFormat();
                } else if (o >= 0) {
                    idle = 0;
                    if ((bi.flags & MediaCodec.BUFFER_FLAG_CODEC_CONFIG) == 0 && bi.size > 0) {
                        ByteBuffer b = c.getOutputBuffer(o);
                        byte[] d = new byte[bi.size];
                        b.position(bi.offset);
                        b.get(d);
                        MediaCodec.BufferInfo k = new MediaCodec.BufferInfo();
                        k.set(0, d.length, bi.presentationTimeUs, bi.flags & MediaCodec.BUFFER_FLAG_KEY_FRAME);
                        t.data.add(d);
                        t.info.add(k);
                    }
                    boolean end = (bi.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0;
                    c.releaseOutputBuffer(o, false);
                    if (end) break;
                } else if (fed && ++idle > 300) {
                    break;
                }
            }
            c.stop();
        } finally {
            c.release();
        }
        return t.format == null || t.data.isEmpty() ? null : t;
    }
}
