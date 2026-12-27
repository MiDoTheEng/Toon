const Films = {};
/* Places in layers (parallax) and the cartoon character. */
const SKY = {
  day: { s: ['#5fb9ee', '#bfe8f2', '#fdf1d6'], tint: '#d3eef2', k: 0 },
  sunset: { s: ['#41307a', '#e0607a', '#ffc37a'], tint: '#e98a7c', k: 0.24 },
  night: { s: ['#0c1233', '#223272', '#51609f'], tint: '#2c3a78', k: 0.52 }
};
const PLACES = ['city', 'desert', 'forest', 'sea', 'room', 'space', 'paper'];
/** far things take the colour of the air; in the shadow look everything becomes a dark cut-out */
function tone(c, d, time, sh) {
  const T = SKY[time] || SKY.day;
  if (sh) return mix(mix(T.s[1], '#0b0a1c', 0.45), '#0b0a1c', clamp(d));
  c = time === 'night' ? mix(c, '#141c4a', T.k) : time === 'sunset' ? mix(c, '#b0485e', T.k) : c;
  return mix(T.tint, c, clamp(0.25 + d * 0.8));
}
function tiles(cx, d, step, fn) { const a = Math.floor((cx * d - 1000) / step), b = Math.ceil((cx * d + W + 1000) / step); for (let i = a; i <= b; i++) fn(i, i * step - cx * d); }
function sky(g, time, f, cx, sh) {
  const T = SKY[time] || SKY.day; g.fillStyle = vgrad(g, 0, GY, T.s); g.fillRect(-900, -900, W + 1800, H + 1800);
  if (time === 'night') { for (let i = 0; i < 70; i++) { const a = 0.35 + 0.5 * Math.abs(Math.sin(f / 25 + i)); circ(g, hash(i, 1) * 1500 - 210, hash(i, 2) * 1000 - 100, 2 + hash(i, 3) * 3.5, `rgba(255,255,255,${a})`); } circ(g, 800 - cx * 0.03, 330, 92, '#fdf3cf'); circ(g, 765 - cx * 0.03, 305, 78, mix(T.s[0], T.s[1], 0.3)); }
  else { const y = time === 'sunset' ? 890 : 330, x = (time === 'sunset' ? 560 : 830) - cx * 0.03, r = time === 'sunset' ? 230 : 92; circ(g, x, y, r * 1.5, 'rgba(255,240,190,.22)'); circ(g, x, y, r, time === 'sunset' ? '#ffe3a0' : '#fff3b8'); }
  if (time !== 'night') tiles(cx + f * 0.5, 0.12, 520, (i, x) => cloud(g, x + hash(i, 5) * 200, 260 + hash(i, 6) * 420, 0.7 + hash(i, 7) * 0.6, sh ? rgba('#1b1030', 0.25) : time === 'sunset' ? 'rgba(255,200,180,.55)' : 'rgba(255,255,255,.9)'));
}
function cloud(g, x, y, s, c) { g.fillStyle = c; g.beginPath(); for (const [a, b, r] of [[-90, 0, 52], [-25, -34, 70], [50, -16, 58], [105, 8, 40]]) { g.moveTo(x + a * s + r * s, y + b * s); g.arc(x + a * s, y + b * s, r * s, 0, TAU); } g.rect(x - 95 * s, y + 4 * s, 200 * s, 46 * s); g.fill(); }
function palm(g, x, y, s, tr, lf, sway) {
  g.strokeStyle = tr; g.lineWidth = 30 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20 * s, y - 220 * s, x + 70 * s + sway, y - 430 * s); g.stroke();
  const X = x + 70 * s + sway, Y = y - 430 * s; g.fillStyle = lf;
  for (let k = 0; k < 7; k++) { const a = -Math.PI * (k / 6) + 0.12 * Math.sin(k), ex = X + Math.cos(a) * 210 * s + sway, ey = Y + Math.sin(a) * 110 * s + 90 * s; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + Math.cos(a) * 130 * s, Y + Math.sin(a) * 170 * s - 30 * s, ex, ey); g.quadraticCurveTo(X + Math.cos(a) * 90 * s, Y + Math.sin(a) * 90 * s, X, Y); g.fill(); }
}
function placeBack(g, p, time, cx, f, seed = 1, sh = false) {
  const c = (col, d) => tone(col, d, time, sh), lit = time !== 'day';
  if (p === 'paper') {
    g.fillStyle = '#fbf7ea'; g.fillRect(-900, -900, W + 1800, H + 1800); g.strokeStyle = '#bcd3ea'; g.lineWidth = 3; g.beginPath(); for (let y = -840; y < H + 900; y += 76) { g.moveTo(-900, y); g.lineTo(W + 900, y); } g.stroke();
    tiles(cx, 1, 1900, (i, x) => { g.strokeStyle = '#f2a3a3'; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 90, -900); g.lineTo(x + 90, H + 900); g.stroke(); });
    tiles(cx, 1, 430, (i, x) => { g.save(); g.globalAlpha = 0.16; icon(g, ICON_NAMES[Math.floor(hash(i, seed) * ICON_NAMES.length)], x + 160, 560 + hash(i, 4) * 420, 120, 1, { mono: '#4a5a86', lw: 3 }); g.restore(); });
    g.strokeStyle = '#2b2f3f'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); for (let x = -900; x <= W + 900; x += 60) { const y = GY + 8 + Math.sin((x + cx) * 0.03) * 3; x === -900 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); return;
  }
  if (p === 'room') {
    const wall = c('#f0cfa0', 1), fl = c('#b8754a', 1); g.fillStyle = wall; g.fillRect(-900, -900, W + 1800, H + 1800);
    tiles(cx, 0.8, 90, (i, x) => { if (i % 2) { g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(x, -900, 90, GY + 860); } });
    g.save(); g.translate(0, GY - 1440); tiles(cx, 0.8, 1300, (i, x) => {
      const T = SKY[time]; box(g, x + 90, 520, 400, 440, 16, c('#fff6e3', 1)); g.save(); rr(g, x + 114, 544, 352, 392, 8); g.clip(); g.fillStyle = vgrad(g, 544, 936, T.s); g.fillRect(x + 114, 544, 352, 392); circ(g, x + 380, 640, 40, '#fff3c4'); cloud(g, x + 220, 780, 0.7, 'rgba(255,255,255,.6)'); g.restore();
      g.fillStyle = c('#fff6e3', 1); g.fillRect(x + 282, 540, 16, 400); g.fillRect(x + 110, 730, 360, 16);
      const cu = c('#e0604f', 1); poly(g, [[x + 60, 500], [x + 190, 500], [x + 120, 1000], [x + 50, 1000]], cu); poly(g, [[x + 520, 500], [x + 390, 500], [x + 460, 1000], [x + 530, 1000]], cu);
      box(g, x + 700, 620, 210, 260, 10, c('#8a5a3b', 1)); box(g, x + 720, 640, 170, 220, 4, c('#ffe9c9', 1)); icon(g, ICON_NAMES[Math.floor(hash(i, seed + 3) * ICON_NAMES.length)], x + 805, 750, 120);
      box(g, x + 640, 1150, 420, 170, 50, c('#3f8f8a', 1)); box(g, x + 610, 1230, 480, 170, 44, c('#4fa8a2', 1)); box(g, x + 640, 1390, 40, 50, 8, c('#6b4630', 1)); box(g, x + 1020, 1390, 40, 50, 8, c('#6b4630', 1));
    }); g.restore();
    g.fillStyle = fl; g.fillRect(-900, GY - 20, W + 1800, 1500); g.fillStyle = c('#fff1dc', 1); g.fillRect(-900, GY - 50, W + 1800, 32);
    tiles(cx, 1, 260, (i, x) => { g.strokeStyle = 'rgba(60,25,10,.18)'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, GY - 18); g.lineTo(x + (x - 540) * 0.6, H + 300); g.stroke(); });
    oval(g, 540, GY + 90, 620, 90, rgba('#ffe1a6', sh ? 0.05 : 0.35)); return;
  }
  sky(g, p === 'space' ? 'night' : time, f, cx, sh);
  if (p === 'space') {
    const px = 300 - cx * 0.08; circ(g, px, 620, 190, sh ? '#1b1c3f' : '#e58a5b'); g.save(); g.beginPath(); g.arc(px, 620, 190, 0, TAU); g.clip(); g.fillStyle = 'rgba(255,220,170,.35)'; g.fillRect(px - 200, 560, 400, 34); g.fillRect(px - 200, 650, 400, 54); g.restore(); g.strokeStyle = '#ffd9a0'; g.lineWidth = 16; g.beginPath(); g.ellipse(px, 620, 300, 62, -0.25, 0.1, Math.PI - 0.1); g.stroke();
    const a = sh ? '#0b0a1c' : '#9298bd', b = sh ? '#17162f' : '#6d74a0'; tiles(cx, 0.4, 420, (i, x) => oval(g, x, GY + 10, 330, 150 + hash(i, seed) * 130, b)); g.fillStyle = a; g.fillRect(-900, GY - 10, W + 1800, 1500);
    tiles(cx, 1, 330, (i, x) => { oval(g, x, GY + 120 + hash(i, 8) * 280, 90 + hash(i, 9) * 60, 26, b); oval(g, x, GY + 128 + hash(i, 8) * 280, 78 + hash(i, 9) * 50, 18, mix(b, '#000000', 0.2)); }); return;
  }
  if (p === 'city') {
    tiles(cx, 0.18, 190, (i, x) => { const h = 420 + hash(i, seed) * 480; g.fillStyle = c('#8398bd', 0.15); g.fillRect(x, GY - h, 180, h); });
    tiles(cx, 0.45, 330, (i, x) => {
      const h = 480 + hash(i, seed + 9) * 420, w = 290, b = c(['#e8a07c', '#7fa8c9', '#d9c08a', '#a78bb8'][Math.floor(hash(i, 3) * 4)], 0.6); g.fillStyle = b; g.fillRect(x, GY - h, w, h); g.fillStyle = c('#4a5470', 0.6); g.fillRect(x - 10, GY - h - 18, w + 20, 22);
      for (let r = 0; r < Math.floor(h / 110) - 1; r++) for (let k = 0; k < 3; k++) { const on = lit && hash(i * 31 + r * 7 + k, 5) > 0.45; g.fillStyle = on ? '#ffd98a' : c('#46587c', 0.7); g.fillRect(x + 34 + k * 82, GY - h + 50 + r * 110, 52, 64); }
    });
    g.fillStyle = c('#c9c2b4', 1); g.fillRect(-900, GY - 40, W + 1800, 130); g.fillStyle = c('#a39c90', 1); g.fillRect(-900, GY + 80, W + 1800, 20); g.fillStyle = c('#4c5063', 1); g.fillRect(-900, GY + 100, W + 1800, 1400);
    tiles(cx, 1, 340, (i, x) => { g.fillStyle = c('#f3e6b8', 1); g.fillRect(x, GY + 270, 190, 22); });
    tiles(cx, 0.8, 900, (i, x) => { line(g, [[x, GY - 40], [x, GY - 640], [x + 90, GY - 690]], c('#39405a', 0.9), 18); if (lit) circ(g, x + 104, GY - 672, 90, 'rgba(255,220,130,.25)'); oval(g, x + 104, GY - 680, 44, 18, lit ? '#ffe9a8' : c('#39405a', 0.9)); });
  } else if (p === 'desert') {
    tiles(cx, 0.14, 1050, (i, x) => { for (const [dx, s] of [[120, 1], [560, 0.72], [860, 0.46]]) { const w = 330 * s, h = 470 * s, y = GY - 130; poly(g, [[x + dx - w, y], [x + dx, y - h], [x + dx + w, y]], c('#e2b566', 0.4)); poly(g, [[x + dx + w * 0.25, y], [x + dx, y - h], [x + dx + w, y]], c('#b98946', 0.45)); } });
    tiles(cx, 0.4, 640, (i, x) => oval(g, x, GY + 60, 560, 210 + hash(i, seed) * 90, c('#edc27a', 0.6)));
    tiles(cx, 0.7, 820, (i, x) => palm(g, x + hash(i, seed) * 200, GY - 10, 1 + hash(i, 4) * 0.3, c('#8a5a3b', 0.8), c('#4e9a5b', 0.8), Math.sin(f / 30 + i) * 10));
    g.fillStyle = c('#f1cc88', 1); g.fillRect(-900, GY - 30, W + 1800, 1500); tiles(cx, 1, 300, (i, x) => { g.strokeStyle = c('#d9ab62', 1); g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); const y = GY + 70 + hash(i, 2) * 330; g.moveTo(x, y); g.quadraticCurveTo(x + 80, y - 28, x + 170, y); g.stroke(); });
  } else if (p === 'forest') {
    for (const [d, st, w, col, seedK] of [[0.2, 150, 46, '#8fb59a', 1], [0.45, 270, 80, '#5f8f6b', 2]]) {
      tiles(cx, d, st, (i, x) => { x += hash(i, seedK + seed) * 80; g.fillStyle = c(mix(col, '#5a4030', 0.35), d + 0.1); g.fillRect(x, 640, w, GY - 620); });
      tiles(cx, d, st, (i, x) => { x += hash(i, seedK + seed) * 80; const y = 440 + hash(i, seedK + 7) * 240; circ(g, x + w / 2, y, st * 0.82, c(col, d + 0.1)); circ(g, x + w / 2 + 70, y + 90, st * 0.5, c(mix(col, '#ffffff', 0.08), d + 0.1)); });
    }
    g.fillStyle = c('#63b56c', 1); g.fillRect(-900, GY - 30, W + 1800, 1500);
    tiles(cx, 1, 74, (i, x) => { const y = GY - 24 + hash(i, 3) * 4; poly(g, [[x - 16, y + 8], [x - 10 + Math.sin(f / 22 + i) * 5, y - 34 - hash(i, 4) * 22], [x + 12, y + 8]], c('#4c9c58', 1)); });
    tiles(cx, 1, 260, (i, x) => { const y = GY + 80 + hash(i, 6) * 340; line(g, [[x, y], [x, y - 40]], c('#3f8a4b', 1), 7); star(g, x, y - 46, 20, 9, 5, i, sh ? '#0b0a1c' : ['#ffd23f', '#ff86ab', '#ffffff'][Math.abs(i) % 3]); });
  } else if (p === 'sea') {
    const y0 = GY - 330; g.fillStyle = vgrad(g, y0, GY, [c('#2f9fcb', 0.5), c('#5cc6d6', 0.9)]); g.fillRect(-900, y0, W + 1800, 900);
    for (let r = 0; r < 5; r++) tiles(cx + f * (0.8 + r * 0.4), 0.2 + r * 0.12, 260, (i, x) => { g.strokeStyle = rgba('#ffffff', sh ? 0.12 : 0.5); g.lineWidth = 5 + r; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y0 + 40 + r * 52); g.quadraticCurveTo(x + 50, y0 + 26 + r * 52, x + 100, y0 + 40 + r * 52); g.stroke(); });
    const bx = 700 - cx * 0.1 + Math.sin(f / 40) * 10; poly(g, [[bx - 80, y0], [bx + 90, y0], [bx + 55, y0 + 42], [bx - 50, y0 + 42]], c('#c95a45', 0.6)); poly(g, [[bx, y0 - 170], [bx, y0 - 10], [bx + 95, y0 - 10]], c('#ffffff', 0.7));
    g.fillStyle = c('#f6dca2', 1); g.beginPath(); g.moveTo(-900, H + 900); for (let x = -900; x <= W + 900; x += 60) g.lineTo(x, GY - 34 + Math.sin((x + cx) * 0.006) * 14 + Math.sin(f / 28) * 6); g.lineTo(W + 900, H + 900); g.fill();
    tiles(cx, 0.85, 1100, (i, x) => palm(g, x + 80, GY + 6, 1.25, c('#8a5a3b', 0.95), c('#3f9a63', 0.95), Math.sin(f / 26 + i) * 14));
    tiles(cx, 1, 330, (i, x) => star(g, x, GY + 130 + hash(i, 5) * 300, 26, 12, 5, i, c('#ff9b6b', 1)));
  }
}
/** the closest layer: low things only, so it never covers a face */
function placeFront(g, p, time, cx, f, seed = 1, sh = false) {
  const d = 1.4, c = col => sh ? '#050410' : mix(tone(col, 1, time, false), '#0d1022', 0.18);
  if (p === 'paper' || p === 'room') return;
  tiles(cx, d, 620, (i, x) => {
    const y = H - 40 + hash(i, seed) * 40;
    if (p === 'city') { box(g, x, y - 150, 300, 260, 26, c('#8a6a52')); for (let k = 0; k < 5; k++) circ(g, x + 30 + k * 60, y - 160 + (k % 2) * 16, 58, c('#4f9a63')); }
    else if (p === 'desert') { oval(g, x + 160, y, 220, 120, c('#c9925a')); oval(g, x + 330, y + 30, 130, 80, c('#b57f4a')); }
    else if (p === 'space') { oval(g, x + 160, y + 20, 240, 130, c('#5b6190')); }
    else for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (k - 4) * 0.2 + Math.sin(f / 26 + i + k) * 0.03; g.strokeStyle = c(p === 'sea' ? '#3f8f6a' : '#2f7a48'); g.lineWidth = 34 - Math.abs(k - 4) * 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 160 + (k - 4) * 14, y + 60); g.quadraticCurveTo(x + 160 + Math.cos(a) * 130, y + Math.sin(a) * 160, x + 160 + Math.cos(a) * 250, y + Math.sin(a) * 210 + 20); g.stroke(); }
  });
}

/* ---- the cartoon character: one rig, many faces ---- */
const CAST = {
  boy: { skin: '#f3b98a', top: '#ff6b4a', leg: '#3c4f8a', hair: '#3a2a26' },
  girl: { skin: '#f6c49b', top: '#ffc93d', leg: '#5a5fb0', hair: '#6b3a2a' },
  man: { skin: '#dca274', top: '#3f8fa8', leg: '#4a4452', hair: '#2b2530' },
  woman: { skin: '#eab48a', top: '#8b5fc4', leg: '#4b3a78', hair: '#e86f8d' },
  cat: { skin: '#f0964b', top: '#fbd9a8', leg: '#f0964b', hair: '#c96a28' },
  dog: { skin: '#cfa06f', top: '#5fae83', leg: '#cfa06f', hair: '#7a4f33' },
  robot: { skin: '#b9cbdc', top: '#7f9bb8', leg: '#6b7f98', hair: '#ff6b4a' }
};
const CAST_NAMES = Object.keys(CAST);
const ACTS = ['stand', 'walk', 'run', 'jump', 'wave', 'think', 'shock', 'sad', 'laugh', 'point', 'dance', 'sleep', 'fall', 'hold', 'angry'];
function toon(g, o) {
  const { kind = 'boy', act = 'stand', f = 0, x, y = GY, s = 1, dir = 1, talk = false, sh = false, t = 1, icon: ic } = o;
  const C0 = CAST[kind] || CAST.boy, K = sh ? '#08071a' : null, C = K ? { skin: K, top: K, leg: K, hair: K } : C0, ink = sh ? '#08071a' : '#2a2338', lw = sh ? 2 : 9;
  const run = act === 'run', mv = act === 'walk' || run, ph = o.phase != null ? o.phase : f * (run ? 0.55 : 0.3);
  let lift = 0, sq = 1, rot = 0, lean = 0, headY = 0, headR = Math.sin(f / 28) * 0.025, aL = [-0.25, 0.1], aR = [0.25, -0.1], mood = 'ok';
  const br = Math.sin(f / 14) * 0.012; sq += br;
  if (mv) { lift = Math.abs(Math.sin(ph)) * (run ? 34 : 14); lean = run ? 0.2 : 0.06; aL = [Math.sin(ph) * (run ? 1.1 : 0.6), run ? -1.1 : -0.25]; aR = [-Math.sin(ph) * (run ? 1.1 : 0.6), run ? -1.1 : -0.25]; }
  if (act === 'jump') { const c = (f % 34) / 34; if (c < 0.2) sq = 1 - 0.2 * Math.sin(c / 0.2 * Math.PI / 2); else if (c < 0.82) { const q = (c - 0.2) / 0.62; lift = 200 * 4 * q * (1 - q); sq = 1 + 0.12 * Math.abs(1 - 2 * q); } else sq = 1 - 0.16 * Math.sin((c - 0.82) / 0.18 * Math.PI); const u = clamp(lift / 120); aL = [-0.4 - 2.1 * u, 0]; aR = [0.4 + 2.1 * u, 0]; mood = 'happy'; }
  if (act === 'wave') { aR = [2.5, 0.35 + Math.sin(f / 3.2) * 0.45]; mood = 'happy'; }
  if (act === 'think') { aR = [0.75, 1.75]; mood = 'think'; headR -= 0.09; }
  if (act === 'shock') { const q = clamp(f / 9); lift = 90 * Math.sin(q * Math.PI); aL = [-2.3, -0.4]; aR = [2.3, 0.4]; mood = 'shock'; sq = 1 + 0.08 * Math.sin(q * Math.PI); }
  if (act === 'sad') { headY = 26; headR = 0.13; aL = [-0.08, 0]; aR = [0.08, 0]; mood = 'sad'; sq = 0.965 + br; }
  if (act === 'laugh') { sq = 1 + Math.sin(f * 0.9) * 0.03; headR = -0.12 + Math.sin(f * 0.9) * 0.03; aL = [-0.7, 1.7]; aR = [0.7, -1.7]; mood = 'laugh'; }
  if (act === 'point') { aR = [1.55, 0]; lean = 0.06; mood = 'happy'; }
  if (act === 'dance') { const q = f * 0.26; lean = Math.sin(q) * 0.16; lift = Math.abs(Math.sin(q)) * 34; aL = [-1.7 + Math.sin(q) * 0.9, -0.7]; aR = [1.7 + Math.sin(q) * 0.9, 0.7]; headR = -lean; mood = 'happy'; }
  if (act === 'sleep') { headR = 0.26 + Math.sin(f / 22) * 0.04; headY = 24; mood = 'sleep'; }
  if (act === 'fall') { const q = clamp(f / 13); rot = -1.52 * eIn(q); lift = 70 * Math.sin(q * Math.PI) + 62 * q; aL = [-1.9, -0.5]; aR = [1.9, 0.5]; mood = 'dizzy'; if (f > 13) { sq = 1; lift = 62 + 26 * Math.abs(Math.sin((f - 13) * 0.4)) * Math.exp(-(f - 13) / 7); } }
  if (act === 'hold') { aL = [1.15, 0.35]; aR = [1.2, 0.3]; mood = 'happy'; }
  if (act === 'angry') { aL = [-0.75, 1.5]; aR = [0.75, -1.5]; mood = 'angry'; lean = Math.sin(f * 1.1) * 0.012; }
  if (o.mood) mood = o.mood;

  g.save(); g.translate(x, y); g.scale(s, s);
  if (!sh) oval(g, 0, 6, (135 - clamp(lift / 260) * 60) * (Math.abs(rot) > 1 ? 1.9 : 1), 20, 'rgba(20,12,40,.22)');
  g.scale(dir, 1); g.translate(0, -lift); g.rotate(rot); g.scale(2 - sq, sq); g.lineCap = g.lineJoin = 'round';
  const limb = (p, c, w) => { line(g, p, ink, w + lw * 2); line(g, p, c, w); };
  const two = (sx, sy, a, l1, l2) => { const ex = sx + Math.sin(a[0]) * l1, ey = sy + Math.cos(a[0]) * l1, b = a[0] + a[1]; return [[sx, sy], [ex, ey], [ex + Math.sin(b) * l2, ey + Math.cos(b) * l2]]; };
  const hip = -150, lift2 = v => Math.max(0, v);
  // tail follows late, so it feels heavy
  if (kind === 'cat' || kind === 'dog') { const w = i => Math.sin(f / 9 - i * 0.7) * 16 * (i / 2); g.beginPath(); g.moveTo(-60, hip - 20); g.bezierCurveTo(-150, hip - 10 + w(1), -190, hip - 120 + w(2), kind === 'cat' ? -150 + w(3) : -170, hip - 220 + w(4)); g.strokeStyle = ink; g.lineWidth = 34 + lw * 2; g.stroke(); g.strokeStyle = C.skin; g.lineWidth = 34; g.stroke(); }
  const foot = (sx, k) => {
    let fx = sx, fy = -14; if (mv) { fx = sx * 0.3 + Math.sin(ph + k) * (run ? 100 : 62); fy = -14 - lift2(Math.cos(ph + k)) * (run ? 80 : 42) + lift * 0.9; }
    else if (lift > 20 && act !== 'fall') { fy = -30; fx = sx * 1.1; }
    const kx = (sx + fx) / 2 + (mv ? 24 : 0), ky = (hip + fy) / 2; limb([[sx, hip], [kx, ky], [fx, fy]], C.leg, 40); g.fillStyle = sh ? K : (kind === 'cat' || kind === 'dog') ? C.skin : '#fff6ea'; g.strokeStyle = ink; g.lineWidth = lw; g.beginPath(); g.ellipse(fx + 20, fy + 2, 46, 24, 0, 0, TAU); g.fill(); g.stroke();
  };
  g.save(); g.rotate(lean);
  const arm = (a, sx, back2) => { const p = two(sx, -318, a, 78, 74); limb(p, kind === 'cat' || kind === 'dog' || kind === 'robot' ? C.skin : C.top, 34); g.fillStyle = C.skin; g.strokeStyle = ink; g.lineWidth = lw; g.beginPath(); g.arc(p[2][0], p[2][1], 27, 0, TAU); g.fill(); g.stroke(); return p[2]; };
  arm(aL, -62); g.restore(); foot(-38, 0); foot(38, Math.PI);
  g.save(); g.rotate(lean);
  // body
  g.fillStyle = C.top; g.strokeStyle = ink; g.lineWidth = lw; g.beginPath(); if (kind === 'woman' || kind === 'girl') { g.moveTo(-66, -345); g.quadraticCurveTo(-70, -230, -118, -118); g.quadraticCurveTo(0, -84, 118, -118); g.quadraticCurveTo(70, -230, 66, -345); g.closePath(); } else { g.moveTo(-74, -340); g.quadraticCurveTo(-104, -220, -86, -136); g.quadraticCurveTo(0, -108, 86, -136); g.quadraticCurveTo(104, -220, 74, -340); g.closePath(); } g.fill(); g.stroke();
  if (!sh) { if (kind === 'boy') { g.fillStyle = '#ffe9e0'; star(g, 14, -225, 36, 16, 5, -Math.PI / 2, '#ffe9e0'); } if (kind === 'robot') { circ(g, 0, -228, 30, '#23304a'); circ(g, 0, -228, 18, Math.sin(f / 8) > 0 ? '#7dffb5' : '#3a8f68'); } if (kind === 'man') { line(g, [[0, -330], [0, -136]], '#ffffff66', 6); for (let k = 0; k < 3; k++) circ(g, 18, -280 + k * 48, 6, '#ffffffaa'); } if (kind === 'dog') { line(g, [[-60, -335], [60, -335]], '#ff5d6c', 20); circ(g, 0, -318, 15, '#ffd23f'); } }
  if (ic && act === 'hold') icon(g, ic, 150, -300, 170);
  const hand = arm(aR, 62);
  // head
  g.translate(0, -455 + headY); g.rotate(headR); const R = 122;
  const headFill = () => { g.fillStyle = C.skin; g.strokeStyle = ink; g.lineWidth = lw; };
  if (kind === 'girl') { const w = Math.sin(f / 10 - 0.9) * 12 + (mv ? -26 : 0); g.fillStyle = C.hair; g.strokeStyle = ink; g.lineWidth = lw; g.beginPath(); g.moveTo(-70, -70); g.bezierCurveTo(-210, -110 + w * 0.4, -240 + w, 60, -170 + w, 120 + w * 0.4); g.bezierCurveTo(-150, 60, -120, 20, -84, 20); g.closePath(); g.fill(); g.stroke(); if (!sh) circ(g, -98, -62, 20, '#ff5d8f'); }
  if (kind === 'woman') { g.fillStyle = C.hair; g.strokeStyle = ink; g.lineWidth = lw; g.beginPath(); g.moveTo(-100, 130); g.bezierCurveTo(-180, 0, -150, -156, 0, -156); g.bezierCurveTo(150, -156, 180, 0, 100, 130); g.quadraticCurveTo(0, 176, -100, 130); g.fill(); g.stroke(); }
  if (kind === 'cat') for (const k of [-1, 1]) { headFill(); g.beginPath(); g.moveTo(k * 112, -46); g.lineTo(k * 104, -168); g.lineTo(k * 26, -112); g.closePath(); g.fill(); g.stroke(); if (!sh) poly(g, [[k * 96, -80], [k * 92, -138], [k * 52, -106]], '#ffc9a8'); }
  if (kind === 'robot') { line(g, [[0, -110], [0, -170]], ink, 12); circ(g, 0, -178, 20, ink); circ(g, 0, -178, 13, C.hair); }
  headFill(); if (kind === 'robot') { rr(g, -124, -108, 248, 216, 46); } else { g.beginPath(); g.ellipse(0, 0, kind === 'woman' ? 104 : R + 4, kind === 'woman' ? 108 : R - 4, 0, 0, TAU); } g.fill(); g.stroke();
  g.fillStyle = C.hair; g.strokeStyle = ink; g.lineWidth = lw;
  if (kind === 'boy') { g.beginPath(); g.moveTo(-122, -14); g.bezierCurveTo(-146, -150, -30, -176, 24, -146); g.lineTo(58, -176); g.lineTo(66, -132); g.bezierCurveTo(116, -118, 130, -50, 120, -26); g.bezierCurveTo(80, -84, -40, -96, -84, -56); g.closePath(); g.fill(); g.stroke(); }
  if (kind === 'girl') { g.beginPath(); g.moveTo(-124, 6); g.bezierCurveTo(-150, -160, 130, -190, 124, -6); g.bezierCurveTo(100, -80, 40, -88, 10, -92); g.bezierCurveTo(-30, -70, -96, -60, -124, 6); g.fill(); g.stroke(); }
  if (kind === 'man') { g.beginPath(); g.moveTo(-124, -8); g.bezierCurveTo(-140, -150, 130, -160, 122, -14); g.bezierCurveTo(100, -90, -80, -100, -124, -8); g.fill(); g.stroke(); }
  if (kind === 'dog') for (const k of [-1, 1]) { const w = Math.sin(f / 9 - 1) * 8 + lift * 0.12; g.beginPath(); g.moveTo(k * 78, -96); g.bezierCurveTo(k * 170, -110, k * 178, 20 - w, k * 136, 52 - w); g.bezierCurveTo(k * 100, 40, k * 104, -30, k * 78, -96); g.fill(); g.stroke(); }
  // face, turned slightly to the walking side
  const fx = 20, eyeInk = sh ? '#fff' : '#1f1a2b', bl = (f + 40) % 97 < 4 || mood === 'laugh' || mood === 'sleep', big = mood === 'shock' ? 1.32 : 1, look = mood === 'think' ? [8, -12] : mood === 'sad' ? [2, 10] : [8, 0];
  for (const k of [-1, 1]) {
    const ex = fx + k * 44, ey = -6;
    if (mood === 'dizzy') { line(g, [[ex - 17, ey - 17], [ex + 17, ey + 17]], eyeInk, 10); line(g, [[ex + 17, ey - 17], [ex - 17, ey + 17]], eyeInk, 10); }
    else if (bl) { g.strokeStyle = eyeInk; g.lineWidth = 9; g.beginPath(); if (mood === 'sleep') g.arc(ex, ey - 6, 20, 0.3, Math.PI - 0.3); else g.arc(ex, ey + 10, 20, Math.PI + 0.3, -0.3); g.stroke(); }
    else if (sh) oval(g, ex, ey, 13 * big, 18 * big, '#fff');
    else { oval(g, ex, ey, 27 * big, 33 * big, '#fff'); circ(g, ex + look[0], ey + look[1], 15, eyeInk); circ(g, ex + look[0] + 5, ey + look[1] - 6, 5, '#fff'); }
    const by = ey - 50 * (mood === 'shock' ? 1.25 : 1), tl = mood === 'sad' ? k * 13 : mood === 'angry' ? k * -16 : 0; if (!sh) line(g, [[ex - 20, by + tl * -1], [ex + 20, by + tl]], kind === 'cat' || kind === 'dog' ? C.hair : ink, 9);
  }
  if (!sh) { if (mood === 'happy' || mood === 'laugh') { circ(g, fx - 82, 34, 18, 'rgba(255,90,90,.28)'); circ(g, fx + 78, 34, 18, 'rgba(255,90,90,.28)'); } if (kind === 'cat') for (const k of [-1, 1]) for (const q of [0, 1]) line(g, [[fx + k * 62, 30 + q * 16], [fx + k * 112, 24 + q * 24]], ink, 5); if (kind === 'cat' || kind === 'dog') oval(g, fx + 2, 26, 15, 11, ink); if (kind === 'man') { g.strokeStyle = C.hair; g.lineWidth = 17; g.beginPath(); g.moveTo(fx - 42, 48); g.quadraticCurveTo(fx - 16, 26, fx, 38); g.quadraticCurveTo(fx + 16, 26, fx + 42, 48); g.stroke(); } }
  const my = kind === 'man' ? 66 : 54, mi = sh ? '#fff' : '#5a1f2e', op = talk ? 0.25 + 0.75 * Math.abs(Math.sin(f * 0.55) * Math.cos(f * 0.21)) : 0;
  if (mood === 'shock') oval(g, fx, my + 8, 22, 30, mi);
  else if (talk && op > 0.2 && (mood === 'sad' || mood === 'angry')) oval(g, fx, my + 8, 18, 6 + 16 * op, mi);
  else if (mood === 'laugh' || (talk && op > 0.2)) { const h = mood === 'laugh' ? 34 : 30 * op; g.fillStyle = mi; g.beginPath(); g.moveTo(fx - 32, my - 6); g.quadraticCurveTo(fx, my - 2, fx + 32, my - 6); g.quadraticCurveTo(fx + 24, my + h, fx, my + h); g.quadraticCurveTo(fx - 24, my + h, fx - 32, my - 6); g.fill(); if (!sh && h > 18) oval(g, fx, my + h - 7, 14, 7, '#ff7f8f'); }
  else { g.strokeStyle = sh ? '#fff' : ink; g.lineWidth = 8; g.beginPath(); if (mood === 'sad' || mood === 'angry') g.arc(fx, my + 26, 24, Math.PI + 0.5, -0.5); else if (mood === 'think') { g.moveTo(fx - 14, my); g.lineTo(fx + 18, my - 6); } else if (mood === 'sleep' || mood === 'dizzy') g.ellipse(fx, my + 4, 11, 9, 0, 0, TAU); else g.arc(fx, my - 16, 28, 0.45, Math.PI - 0.45); g.stroke(); }
  g.restore(); g.restore();
  if (mood === 'sleep') for (let k = 0; k < 3; k++) { const q = ((f + k * 22) % 66) / 66; g.save(); g.globalAlpha = Math.sin(q * Math.PI); g.font = fnt(50 + q * 60, 'Changa', 800); g.fillStyle = '#fff'; g.strokeStyle = '#2a2338'; g.lineWidth = 10; g.textAlign = 'center'; g.direction = 'ltr'; const zx = x + dir * (130 + q * 90) * s, zy = y - (560 + q * 200) * s; g.strokeText('Z', zx, zy); g.fillText('Z', zx, zy); g.restore(); }
  if (mood === 'dizzy' && f > 13) for (let k = 0; k < 3; k++) { const a = f * 0.16 + k * TAU / 3; star(g, x - dir * 455 * s + Math.cos(a) * 110 * s, y - 220 * s + Math.sin(a) * 30 * s, 24 * s, 11 * s, 5, a, '#ffd23f'); }
  return hand;
}
