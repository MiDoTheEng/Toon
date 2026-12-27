/* Short effects made from maths, placed on the exact frame of the action. The same mix is heard in the preview and saved in the video. */
const SR = 44100, _snd = {};
function snd(name, n) {
  const key = name + (n || 0); if (_snd[key]) return _snd[key];
  const mk = (d, fn) => { const a = new Float32Array(Math.floor(d * SR)); let lp = 0; for (let i = 0; i < a.length; i++) { const t = i / SR, w = hash(i, 77) * 2 - 1; lp += (w - lp) * 0.12; a[i] = fn(t, w, lp); } for (let i = 0; i < 200 && i < a.length; i++) a[a.length - 1 - i] *= i / 200; return a; }, S = Math.sin, E = Math.exp, sweep = (t, a, b, k) => TAU * (b * t + (a - b) * (1 - E(-k * t)) / k), pen = [0, 3, 5, 7, 10, 12, 15, 17];
  const D = {
    hit: () => mk(0.18, (t, w, l) => (S(sweep(t, 230, 70, 26)) * 0.8 + l * 1.6) * E(-t * 24)), big: () => mk(0.42, (t, w, l) => (S(sweep(t, 190, 42, 15)) * 0.95 + l * 2 * E(-t * 14)) * E(-t * 9)),
    boom: () => mk(0.8, (t, w, l) => (S(sweep(t, 120, 34, 9)) + l * 1.1 * E(-t * 8)) * E(-t * 5)), thud: () => mk(0.25, (t, w, l) => (S(sweep(t, 130, 48, 20)) + l * 1.2 * E(-t * 30)) * E(-t * 16)),
    clank: () => mk(0.3, t => (S(TAU * 1370 * t) + S(TAU * 2110 * t) * 0.6 + S(TAU * 3170 * t) * 0.4) * 0.32 * E(-t * 17)), miss: () => mk(0.09, (t, w, l) => l * 0.7 * S(t / 0.09 * Math.PI)),
    jump: () => mk(0.16, t => S(TAU * (260 * t + 1300 * t * t)) * 0.4 * E(-t * 13)), pop: () => mk(0.1, t => S(TAU * (380 * t + 3600 * t * t)) * 0.6 * E(-t * 34)), tick: () => mk(0.05, t => S(TAU * 1250 * t) * 0.5 * E(-t * 95)),
    ding: () => mk(0.7, t => (S(TAU * 1046 * t) + S(TAU * 2093 * t) * 0.35) * 0.4 * E(-t * 7)), pluck: () => mk(0.6, t => { const q = 330 * Math.pow(2, pen[(n || 0) % 8] / 12); return (S(TAU * q * t) + S(TAU * q * 2 * t) * 0.5 * E(-t * 9) + S(TAU * q * 3 * t) * 0.25 * E(-t * 16)) * 0.42 * E(-t * 7); }),
    boing: () => mk(0.45, t => S(TAU * 210 * t + 7 * S(TAU * 11 * t)) * 0.5 * E(-t * 7)), write: () => mk(0.5, (t, w, l) => (w - l) * 0.09 * (0.5 + 0.5 * S(TAU * 9 * t)) * S(t / 0.5 * Math.PI)),
    charge: () => mk(1, t => S(TAU * (90 * t + 190 * t * t)) * 0.28 * t), beam: () => mk(0.6, (t, w, l) => (S(TAU * 95 * t + 3 * S(TAU * 47 * t)) * 0.5 + l * 0.8) * E(-t * 3.4)),
    win: () => mk(1, t => { let v = 0; [523, 659, 784, 1046].forEach((q, i) => { const u = t - i * 0.09; if (u > 0) v += S(TAU * q * u) * 0.24 * E(-u * 4.5); }); return v; })
  };
  return _snd[key] = (D[name] || D.pop)();
}
function mixAudio(film) {
  const out = new Float32Array(Math.ceil(film.frames / FPS * SR));
  for (const c of film.cues || []) { const s = snd(c.s, c.n), o = Math.round(c.f / FPS * SR), v = (c.v == null ? 1 : c.v) * 0.8; for (let i = 0; i < s.length && o + i < out.length; i++) if (o + i >= 0) out[o + i] += s[i] * v; }
  for (let i = 0; i < out.length; i++) out[i] = Math.tanh(out[i]); return out;
}
function pcm16b64(a) { const b = new Uint8Array(a.length * 2), d = new DataView(b.buffer); for (let i = 0; i < a.length; i++) d.setInt16(i * 2, clamp(a[i], -1, 1) * 32000, true); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768)); return btoa(s); }
