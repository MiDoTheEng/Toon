/* Shared drawing tools. Every picture depends only on its frame number: no Math.random, no clock. */
const W = 1080, H = 1920, FPS = 30, GY = 1440;
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (f, a, b) => clamp((f - a) / (b - a || 1));
const smooth = t => t * t * (3 - 2 * t);
const ease = (f, a, b) => smooth(prog(f, a, b));
const eOut = t => 1 - Math.pow(1 - t, 3);
const eIn = t => t * t * t;
const back = t => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const bounce = t => { t = clamp(t); return t >= 1 ? 1 : 1 - Math.pow(2, -9 * t) * Math.cos(t * 13); };
function hash(n, s = 0) { let x = Math.imul((n | 0) + 374761393 + Math.imul(s | 0, 668265263), 1274126177); x = Math.imul(x ^ (x >>> 13), 1911520717); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; }
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const pickR = (r, a) => a[Math.floor(r() * a.length) % a.length];
function rgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); const n = parseInt(h.slice(0, 6), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function mix(a, b, t) { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(lerp(v, q[i], clamp(t))).toString(16).padStart(2, '0')).join(''); }
function rgba(h, a) { const p = rgb(h); return `rgba(${p[0]},${p[1]},${p[2]},${a})`; }
const isAr = s => /[\u0600-\u06FF]/.test(s || '');

function circ(g, x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fill(); }
function oval(g, x, y, rx, ry, c, rot = 0) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); g.fill(); }
function rr(g, x, y, w, h, r) { r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function box(g, x, y, w, h, r, c) { g.fillStyle = c; rr(g, x, y, w, h, r); g.fill(); }
function poly(g, pts, c) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } }
function line(g, pts, c, w) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }
function star(g, x, y, r1, r2, n, rot, c) { const p = []; for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r2 : r1, a = rot + i * Math.PI / n; p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } poly(g, p, c); }
function vgrad(g, y0, y1, cs) { const k = g.createLinearGradient(0, y0, 0, y1); cs.forEach((c, i) => k.addColorStop(i / (cs.length - 1), c)); return k; }

/* ---- text: whole words only, so Arabic letters stay joined ---- */
const fnt = (size, fam = 'Lalezar', wt = 400) => `${wt} ${Math.round(size)}px ${fam}, Cairo, sans-serif`;
function wrapWords(g, text, maxW) {
  const out = []; const sp = g.measureText(' ').width;
  for (const para of String(text).split('\n')) {
    let cur = [], cw = 0;
    for (const w of para.split(/\s+/).filter(Boolean)) {
      const m = g.measureText(w).width;
      if (cur.length && cw + sp + m > maxW) { out.push({ words: cur, w: cw }); cur = []; cw = 0; }
      cw += (cur.length ? sp : 0) + m; cur.push({ t: w, w: m });
    }
    if (cur.length) out.push({ words: cur, w: cw });
  }
  return { lines: out, sp };
}
/** Fits text in a box, then draws it centred on (x,y). o.word(i,n) may return {s,a,dy,c} to animate each word. */
function textBox(g, text, x, y, maxW, maxH, o = {}) {
  let size = o.size || 90; const fam = o.font || 'Lalezar', wt = o.weight || 400, lh = o.lh || 1.28; let L;
  for (; ; size *= 0.94) {
    g.font = fnt(size, fam, wt); L = wrapWords(g, text, maxW);
    if (size < 22 || (L.lines.length * size * lh <= maxH && L.lines.every(l => l.w <= maxW + 1))) break;
  }
  if (o.sw) { L.sp += o.sw * 0.55; L.lines.forEach(l => { l.w += o.sw * 0.55 * (l.words.length - 1); }); }
  const rtl = isAr(text), th = L.lines.length * size * lh, n = L.lines.reduce((a, l) => a + l.words.length, 0);
  let k = 0, widest = 0; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = rtl ? 'rtl' : 'ltr';
  L.lines.forEach((l, i) => {
    widest = Math.max(widest, l.w);
    const cy = y - th / 2 + (i + 0.5) * size * lh;
    let cx = o.align === 'start' ? (rtl ? x + maxW / 2 : x - maxW / 2) : (rtl ? x + l.w / 2 : x - l.w / 2);
    for (const w of l.words) {
      const mx = rtl ? cx - w.w / 2 : cx + w.w / 2, a = o.word ? o.word(k, n) || {} : {};
      cx += (w.w + L.sp) * (rtl ? -1 : 1); k++;
      if (o.measure || a.a === 0) continue;
      g.save(); g.translate(mx, cy + (a.dy || 0)); if (a.s != null) g.scale(a.s, a.s); if (a.r) g.rotate(a.r);
      if (a.a != null) g.globalAlpha *= a.a;
      if (o.stroke) { g.strokeStyle = o.stroke; g.lineWidth = o.sw || size * 0.16; g.lineJoin = 'round'; g.strokeText(w.t, 0, 0); }
      g.fillStyle = a.c || o.color || '#fff'; g.fillText(w.t, 0, 0); g.restore();
    }
  });
  return { h: th, w: widest, size, n };
}
const readTime = s => clamp(1.5 + String(s || '').split(/\s+/).filter(Boolean).length * 0.34, 1.9, 6.5);

/* ---- icons, 100x100, own drawings: [svg path, colour key or fixed colour, 's' = stroke only] ---- */
const ICONS = {
  idea: [['M50 10C30 10 18 25 18 42c0 14 9 20 14 30h36c5-10 14-16 14-30C82 25 70 10 50 10Z', '#ffd23f'], ['M35 78h30M38 88h24', '#5b6478', 's']],
  money: [['M8 26h84v48H8Z', '#6fcf97'], ['M50 38a12 12 0 1 0 .1 0Z', '#e9fff2'], ['M20 36v28M80 36v28', '#2f8f5b', 's']],
  heart: [['M50 88C10 58 8 36 18 24c10-12 26-8 32 6 6-14 22-18 32-6 10 12 8 34-32 64Z', '#ff5d6c']],
  star: [['M50 8l13 28 30 4-22 21 6 31-27-15-27 15 6-31L7 40l30-4Z', '#ffd23f']],
  phone: [['M28 6h44c4 0 6 2 6 6v76c0 4-2 6-6 6H28c-4 0-6-2-6-6V12c0-4 2-6 6-6Z', '#39425c'], ['M29 17h42v60H29Z', '#8fd6ff'], ['M46 86h8', '#fff', 's']],
  book: [['M8 20c14-6 28-6 42 4v62c-14-9-28-9-42-4Z', '#ff8a5c'], ['M92 20c-14-6-28-6-42 4v62c14-9 28-9 42-4Z', '#ffb48f'], ['M17 36c8-2 16-1 24 3M17 50c8-2 16-1 24 3M83 36c-8-2-16-1-24 3M83 50c-8-2-16-1-24 3', '#8a3b1e', 's']],
  clock: [['M50 8a42 42 0 1 0 .1 0Z', '#fff4dc'], ['M50 26v26l17 11', '#39425c', 's']],
  car: [['M6 62c0-10 4-14 14-16l12-18c2-3 5-4 8-4h24c4 0 6 1 8 4l10 18c8 1 12 6 12 16v10H6Z', '#ff5d6c'], ['M34 44l8-12h9v12ZM57 32h7l7 12H57Z', '#cfeeff'], ['M27 62a11 11 0 1 0 .1 0ZM73 62a11 11 0 1 0 .1 0Z', '#39425c']],
  house: [['M18 48h64v42H18Z', '#fff0d9'], ['M50 10L6 50h88Z', '#ff7a5c'], ['M42 62h17v28H42Z', '#8a5a3b']],
  food: [['M12 44c0-20 16-30 38-30s38 10 38 30Z', '#f2a950'], ['M10 48h80v9H10Z', '#7ccf6b'], ['M12 58h76v11H12Z', '#8a4b2c'], ['M12 72h76c0 10-6 15-14 15H26c-8 0-14-5-14-15Z', '#f2a950'], ['M34 28h.1M52 24h.1M66 32h.1', '#fff4dc', 's']],
  ball: [['M50 8a42 42 0 1 0 .1 0Z', '#ffffff'], ['M50 34l16 12-6 18H40l-6-18Z', '#2b2f3f'], ['M50 34V9M66 46l24-8M60 64l15 21M40 64L25 85M34 46l-24-8', '#2b2f3f', 's']],
  key: [['M30 28a20 20 0 1 0 .1 0Z', '#ffd23f'], ['M30 40a8 8 0 1 0 .1 0Z', '#7a5a10'], ['M50 48h42M80 48v14M68 48v10', '#e0a910', 's']],
  gift: [['M12 40h76v50H12Z', '#ff5d8f'], ['M6 26h88v16H6Z', '#ff86ab'], ['M43 26h14v64H43Z', '#ffd23f'], ['M50 26C30 26 24 8 36 8s14 18 14 18 2-18 14-18 6 18-14 18Z', '#ffd23f']],
  coffee: [['M16 34h54v34c0 14-8 22-20 22H36c-12 0-20-8-20-22Z', '#fff4dc'], ['M70 42c22-4 22 28 0 26', '#fff4dc', 's'], ['M22 40h42v6H22Z', '#7b4a2d'], ['M32 24c-5-6 5-8 0-14M50 24c-5-6 5-8 0-14', '#b9c2d6', 's']],
  tree: [['M42 60h16v34H42Z', '#8a5a3b'], ['M50 6C32 6 26 20 28 28 12 30 10 54 28 60h44c18-6 16-30 0-32C74 20 68 6 50 6Z', '#5fc27e']],
  rocket: [['M50 4c18 16 22 38 18 62H32C28 42 32 20 50 4Z', '#f4f6ff'], ['M32 50L14 74l18-4ZM68 50l18 24-18-4Z', '#ff5d6c'], ['M50 28a9 9 0 1 0 .1 0Z', '#6cc4ff'], ['M40 70h20l-10 26Z', '#ffb03f']],
  trophy: [['M26 10h48v26c0 20-10 30-24 30S26 56 26 36Z', '#ffd23f'], ['M26 18H10c0 18 6 26 18 26M74 18h16c0 18-6 26-18 26', '#e0a910', 's'], ['M44 66h12v12H44ZM30 78h40v12H30Z', '#e0a910']],
  fire: [['M50 6c4 20 30 28 30 54 0 20-14 32-30 32S20 80 20 60c0-14 8-20 12-32 8 6 10 10 10 18C52 36 54 22 50 6Z', '#ff7a3d'], ['M50 48c2 10 14 14 14 26 0 10-6 16-14 16s-14-6-14-16c0-12 12-14 14-26Z', '#ffd23f']],
  water: [['M50 6c18 26 30 38 30 56a30 30 0 0 1-60 0C20 44 32 32 50 6Z', '#5fb8ff'], ['M34 62c0 10 6 16 14 18', '#e2f4ff', 's']],
  question: [['M50 6a44 44 0 1 0 .1 0Z', '#8f7bff'], ['M37 38c0-18 28-18 27 0 0 11-14 11-14 23M50 74h.1', '#fff', 's']],
  check: [['M50 6a44 44 0 1 0 .1 0Z', '#4fc77f'], ['M30 52l14 14 27-30', '#fff', 's']],
  cross: [['M50 6a44 44 0 1 0 .1 0Z', '#ff5d6c'], ['M34 34l32 32M66 34L34 66', '#fff', 's']],
  chart: [['M12 60h16v28H12ZM36 44h16v44H36ZM60 28h16v60H60Z', '#6cc4ff'], ['M10 44l26-20 18 8 32-24M74 8h13v13', '#ff7a5c', 's']],
  brain: [['M48 14c-10-10-26-2-24 10-14 2-18 20-8 28-6 14 6 26 18 22 4 10 14 10 14 2ZM52 14c10-10 26-2 24 10 14 2 18 20 8 28 6 14-6 26-18 22-4 10-14 10-14 2Z', '#ff9fb6'], ['M34 32c6 0 8 4 8 8M66 32c-6 0-8 4-8 8M30 56c6-4 10-2 12 2M70 56c-6-4-10-2-12 2', '#b84c6c', 's']],
  kite: [['M50 4l30 34-30 40-30-40Z', '#fe5c3d'], ['M50 4v74M20 38h60', '#ffe9e0', 's'], ['M50 78c-10 8 12 10 0 18', '#fff', 's']],
  world: [['M50 8a42 42 0 1 0 .1 0Z', '#5fb8ff'], ['M26 26c14-10 24-2 20 8s-18 8-16 20c-14-4-18-16-4-28ZM60 40c12-6 26 0 26 10s-14 24-22 20-12-24-4-30Z', '#6fcf97']],
  lock: [['M32 44V30c0-26 36-26 36 0v14', '#9aa5bd', 's'], ['M20 44h60v46H20Z', '#ffb03f'], ['M50 58v14', '#6b4300', 's']],
  person: [['M50 8a20 20 0 1 0 .1 0Z', '#ffcf9f'], ['M14 92c0-28 14-38 36-38s36 10 36 38Z', '#6c8cff']],
  bed: [['M6 24h8v60H6Z', '#8a5a3b'], ['M14 52h80v18H14Z', '#7ea2ff'], ['M18 38h24v14H18Z', '#ffffff'], ['M86 70h8v14h-8Z', '#8a5a3b']],
  fish: [['M8 50C24 24 54 24 70 50 54 76 24 76 8 50Z', '#ffa24d'], ['M66 50l26-20v40Z', '#ff7a3d'], ['M26 44h.1', '#2b2f3f', 's']],
  alarm: [['M50 20a34 34 0 1 0 .1 0Z', '#ff5d6c'], ['M50 28a26 26 0 1 0 .1 0Z', '#fff4dc'], ['M50 38v17l11 6M22 14L8 28M78 14l14 14M28 84l-8 10M72 84l8 10', '#39425c', 's']]
};
const ICON_NAMES = Object.keys(ICONS);
const _paths = {};
/** p: 0..1 how much of the icon is drawn (outline first, colour after). */
function icon(g, name, x, y, size, p = 1, o = {}) {
  const ic = ICONS[name] || ICONS.star, ink = o.ink || '#23273a'; g.save(); g.translate(x - size / 2, y - size / 2); g.scale(size / 100, size / 100); g.lineJoin = g.lineCap = 'round';
  ic.forEach((q, i) => {
    const key = name + i, path = _paths[key] || (_paths[key] = new Path2D(q[0])), a = clamp(p * (ic.length + 0.6) - i * 0.9);
    if (a <= 0) return;
    if (q[2] === 's') { g.strokeStyle = o.mono2 || o.mono || q[1]; g.lineWidth = 6; g.setLineDash([260 * a, 900]); g.stroke(path); g.setLineDash([]); return; }
    const c = clamp((a - 0.55) / 0.45);
    if (c > 0) { const old = g.globalAlpha; g.globalAlpha = old * c; g.fillStyle = o.mono ? (i && o.mono2) || o.mono : q[1]; g.fill(path); g.globalAlpha = old; }
    g.strokeStyle = o.mono || ink; g.lineWidth = o.lw || 4; if (a < 1) g.setLineDash([420 * Math.min(1, a / 0.6), 900]); g.stroke(path); g.setLineDash([]);
  });
  g.restore();
}
