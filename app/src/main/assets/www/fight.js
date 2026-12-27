/* Stickman fight: wind-up, contact in one frame, hold, reaction. */
const FP = { // lean, head, armF[2], armB[2], legF[2], legB[2] — degrees from straight down, + = forward
  guard: [10, 0, 55, 150, 20, 140, 30, -6, -26, -44], stand: [2, 0, 10, 16, -10, -2, 7, 3, -9, -12],
  windP: [-16, -6, 62, 140, -62, 35, 18, 0, -34, -62], punch: [26, 4, -30, 70, 88, 92, 46, 6, -44, -50], jab: [18, 2, 88, 91, 15, 135, 38, 2, -36, -48],
  windK: [-12, 0, 40, 120, -30, 40, 62, -62, -14, -20], kick: [-34, -8, -20, 40, 40, 110, 101, 99, -6, -10],
  jkick: [-22, 0, 50, 90, -50, 10, 92, 94, 40, -80], tuck: [22, 0, 60, 150, 30, 140, 70, -50, 40, -70],
  windU: [36, 10, 40, 100, -30, 30, 76, -22, 6, -72], upper: [-8, -18, -20, 20, 172, 176, 14, 0, -16, -26],
  duck: [44, 10, 60, 160, 40, 150, 84, -34, 30, -84], block: [-6, 8, 72, 168, 58, 162, 26, -8, -32, -50], sweep: [-46, 10, -40, -20, -60, -30, 86, 92, 78, -40],
  hit: [-30, -26, 34, 66, 56, 92, 34, 12, -8, -44], fly: [-52, -30, 98, 116, 126, 140, 66, 48, 40, 14], down: [0, 0, 28, 14, -26, -14, 10, 2, -12, -6],
  win: [-4, -10, 158, 172, -158, -172, 16, 10, -16, -12], charge: [16, 6, 34, 128, 14, 118, 52, -18, -34, -66], blast: [22, 0, 86, 92, 80, 88, 50, 4, -46, -54], tired: [30, 24, 14, 6, 4, 0, 30, -10, -14, -34]
};
const ARENAS = ['paper', 'city', 'desert', 'forest', 'sea', 'space', 'room'];
const FL = { t: 186, u: 98, a: 98, th: 122, sh: 128, r: 62 };
function fRig(k) {
  const p = k.p, d = k.dir, R = a => a * Math.PI / 180, cr = Math.cos(R(k.r)), sr = Math.sin(R(k.r)), v = (a, l) => [Math.sin(R(a)) * l, Math.cos(R(a)) * l], add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const hip = [0, 0], ch = v(180 - p[0], FL.t), neck = ch, head = add(ch, v(180 - p[0] - p[1], FL.r + 12)), sho = v(180 - p[0], FL.t - 26), J = { hip, neck, head, sho };
  J.eF = add(sho, v(p[2], FL.u)); J.hF = add(J.eF, v(p[3], FL.a)); J.eB = add(sho, v(p[4], FL.u)); J.hB = add(J.eB, v(p[5], FL.a));
  J.kF = v(p[6], FL.th); J.fF = add(J.kF, v(p[7], FL.sh)); J.kB = v(p[8], FL.th); J.fB = add(J.kB, v(p[9], FL.sh));
  let low = -1e9; for (const n in J) { const q = J[n], x = q[0] * cr + q[1] * sr, y = -q[0] * sr + q[1] * cr; J[n] = [x * d, y]; low = Math.max(low, y + (n === 'head' ? FL.r : 14)); }
  const oy = GY - low - k.y; for (const n in J) J[n] = [J[n][0] + k.x, J[n][1] + oy]; return J;
}
function runPose(ph) { const q = (o) => { const a = Math.sin(ph + o); return [a * 48 + 12, a * 48 + 12 - 22 - 62 * Math.max(0, Math.cos(ph + o))]; }, a = q(0), b = q(Math.PI), s = Math.sin(ph); return [24, 0, -s * 56 + 6, -s * 56 + 92, s * 56 + 6, s * 56 + 92, ...a, ...b]; }
function fAt(keys, f) {
  let i = 0; while (i < keys.length - 1 && keys[i + 1].f <= f) i++;
  const a = keys[i], b = keys[i + 1] || a, u = prog(f, a.f, b.f), e = b === a ? 0 : b.e === 'in' ? u * u : b.e === 'out' ? eOut(u) : b.e === 'lin' ? u : b.e === 'cut' ? (u >= 1 ? 1 : 0) : smooth(u), x = lerp(a.x, b.x, e);
  let p = FP[a.p].map((v, j) => lerp(v, FP[b.p][j], b.e === 'out' ? eOut(u) : e));
  if (b.run && b !== a) { const m = Math.min(1, Math.min(f - a.f, b.f - f) / 3), r = runPose(f * 0.62); p = p.map((v, j) => lerp(v, r[j], m)); }
  const br = (a.p === b.p && !b.run) ? Math.sin(f / 5) * 1.6 : 0; p[0] += br; p[2] += br; p[4] -= br;
  return { x, y: lerp(a.y || 0, b.y || 0, b.ye === 'in' ? u * u : b.ye === 'out' ? 1 - (1 - u) * (1 - u) : e), r: lerp(a.r || 0, b.r || 0, b.re === 'out' ? eOut(u) : u), p, dir: b.run && b.dir && f > a.f ? b.dir : (f >= b.f ? b.dir : a.dir) || 1 };
}
Films.fight = {
  clean(P) { for (const k of ['a', 'b']) P[k] = String(P[k] || '').slice(0, 24) || '؟'; P.end = String(P.end || '').slice(0, 60); P.arena = ARENAS.includes(P.arena) ? P.arena : 'paper'; P.weapon = ['none', 'sword', 'stick'].includes(P.weapon) ? P.weapon : 'none'; P.winner = P.winner === 'b' ? 'b' : 'a'; P.rounds = +P.rounds || 4; P.ca = P.ca || '#2f7de1'; P.cb = P.cb || '#e8433f'; return P; },
  random(seed) {
    const r = rng(seed), d = pickR(r, [['أنا', 'المنبه', 'خمس دقايق كمان', 'a'], ['الدايت', 'الكشري', 'نبدأ من بكرة', 'b'], ['المذاكرة', 'الموبايل', 'فيديو واحد بس', 'b'], ['الراتب', 'الفواتير', 'كل شهر نفس القصة', 'b'], ['القهوة', 'الكسل', 'فنجان واحد يكفي', 'a'], ['أنا', 'يوم الأحد', 'الأسبوع بدأ', 'b'], ['الشتا', 'البطانية', 'مفيش خروج النهارده', 'b'], ['التوفير', 'العروض', 'خصم 70%', 'b']]);
    return { a: d[0], b: d[1], end: d[2], arena: pickR(r, ARENAS), weapon: pickR(r, ['none', 'none', 'sword', 'stick']), rounds: 4, winner: d[3], ca: '#2f7de1', cb: '#e8433f' };
  },
  fields: [{ k: 'a', t: 'text', l: 'البطل الأول', max: 18 }, { k: 'b', t: 'text', l: 'البطل التاني', max: 18 }, { k: 'winner', t: 'chips', l: 'مين يكسب؟', o: [['a', 'الأول'], ['b', 'التاني']] }, { k: 'end', t: 'text', l: 'جملة النهاية', max: 40 }, { k: 'arena', t: 'chips', l: 'المكان', o: [['paper', 'كراسة'], ['city', 'شارع'], ['desert', 'الأهرامات'], ['forest', 'غابة'], ['sea', 'بحر'], ['space', 'فضا'], ['room', 'أوضة']] }, { k: 'weapon', t: 'chips', l: 'السلاح', o: [['none', 'من غير'], ['sword', 'سيف'], ['stick', 'عصاية']] }, { k: 'rounds', t: 'chips', l: 'طول الخناقة', o: [[3, 'قصيرة'], [4, 'متوسطة'], [6, 'طويلة']] }],
  ask: 'A funny or epic fight between two things, people or ideas. JSON: {"a": name of the first fighter (max 2 words), "b": second fighter (max 2 words), "winner": "a" or "b", "end": punchline shown after the knock-out (max 6 words), "arena": one of ' + ARENAS.join('|') + ', "weapon": "none"|"sword"|"stick"}',
  make(P, seed) {
    const r = rng(seed * 7 + 3), w = P.winner === 'b' ? 1 : 0, T = [[], []], fx = [], cues = [], hp = [[0, 1]], hps = [[[0, 1]], [[0, 1]]], pos = [250, 830], n = clamp(+P.rounds || 4, 2, 7), time = P.arena === 'space' ? 'night' : pickR(r, ['day', 'sunset', 'sunset', 'night']);
    const dirOf = i => pos[1 - i] >= pos[i] ? 1 : -1, K = (i, f, p, o = {}) => T[i].push({ f, p, x: pos[i], y: 0, r: 0, dir: dirOf(i), ...o }), hold = (i, f) => { const l = T[i][T[i].length - 1]; if (l.f < f) T[i].push({ ...l, f, e: 'lin', run: false, r: Math.abs(l.r % 360) < 1 ? 0 : l.r }); };
    const cue = (f, s, v = 1) => cues.push({ f, s, v }), hurt = (i, f, v) => { const h = hps[i], l = h[h.length - 1][1]; h.push([f, Math.max(i === w ? 0.22 : 0.1, l - v)]); };
    K(0, 0, 'stand'); K(1, 0, 'stand'); let f = 40; hold(0, f); hold(1, f); cue(6, 'boom', 0.8); f += 8; K(0, f, 'guard'); K(1, f, 'guard');
    const close = (a, gap, dur = 11) => { const s = dirOf(a), d = 1 - a; pos[a] = pos[d] - s * gap; hold(a, f); hold(d, f); f += dur; K(a, f, 'guard', { run: true, dir: s, e: 'lin' }); hold(d, f); };
    const strike = (a, wind, hitP, joint, gap, pow, res) => {
      const d = 1 - a, s = dirOf(a); hold(a, f); hold(d, f); f += 6; K(a, f, wind, { e: 'out' }); hold(d, f); f += 3; hold(a, f); f += 1; K(a, f, hitP, { e: 'lin', dir: s }); hold(d, f);
      const c = f; fx.push({ f: c, who: a, j: joint, pow, t: res === 'block' ? 'block' : 'hit' }); cue(c, res === 'block' ? 'clank' : pow > 1 ? 'big' : 'hit', Math.min(1, 0.6 + pow * 0.25));
      f += 2; hold(a, f); hold(d, f);                                   // contact is held, nobody moves
      f += 1; const kb = res === 'block' ? 60 : 90 + pow * 40; if (res === 'block') K(d, f, 'block', { e: 'lin' }); else { K(d, f, 'hit', { e: 'lin' }); hurt(d, c, 0.1 + pow * 0.06); }
      f += 3; hold(d, f); hold(a, f); f += 9; pos[d] += s * kb; K(d, f, res === 'block' ? 'block' : 'hit', { e: 'out' }); K(a, f, 'guard'); f += 5; K(d, f, 'guard'); hold(a, f);
    };
    const moves = {
      combo(a) { close(a, 335); strike(a, 'guard', 'jab', 'hF', 335, 0.6); pos[a] = pos[1 - a] - dirOf(a) * 350; f += 4; K(a, f, 'guard', { run: true }); hold(1 - a, f); strike(a, 'windP', 'punch', 'hB', 350, 1.1); },
      kick(a) { close(a, 315); strike(a, 'windK', 'kick', 'fF', 262, 1.2); },
      block(a) { close(a, 330); strike(a, 'windP', 'punch', 'hB', 330, 0.8, 'block'); },
      jkick(a) {
        const d = 1 - a, s = dirOf(a); hold(a, f); hold(d, f); f += 6; K(a, f, 'duck'); pos[a] = lerp(pos[a], pos[d], 0.45); f += 10; K(a, f, 'tuck', { y: 250, ye: 'out', e: 'lin' }); hold(d, f); cue(f - 9, 'jump', 0.5); pos[a] = pos[d] - s * 300; f += 5; K(a, f, 'jkick', { y: 150, ye: 'in', e: 'lin' }); hold(d, f);
        fx.push({ f, who: a, j: 'fF', pow: 1.5, t: 'hit' }); cue(f, 'big'); f += 3; hold(a, f); hold(d, f); f += 1; K(d, f, 'hit', { e: 'lin' }); hurt(d, f, 0.18); f += 2; hold(d, f); pos[a] -= s * 70; pos[d] += s * 180; f += 11; K(a, f, 'duck', { y: 0, ye: 'in' }); K(d, f, 'hit', { e: 'out' }); fx.push({ f, who: a, j: 'fB', pow: 0.6, t: 'dust' }); f += 6; K(a, f, 'guard'); K(d, f, 'guard');
      },
      counter(a) { // the attacker swings, the other ducks under it and sweeps the legs
        const d = 1 - a, s = dirOf(a); close(a, 330); hold(a, f); f += 7; K(a, f, 'windP', { e: 'out' }); hold(d, f); f += 2; K(d, f, 'duck', { e: 'out' }); hold(a, f); f += 1; K(a, f, 'punch', { e: 'lin' }); hold(d, f); cue(f, 'miss', 0.5); f += 6; hold(a, f); hold(d, f); f += 1; K(d, f, 'sweep', { e: 'lin' }); hold(a, f); fx.push({ f, who: d, j: 'fF', pow: 1, t: 'hit' }); cue(f, 'hit'); f += 2; hold(a, f); hold(d, f); hurt(a, f, 0.15);
        pos[a] -= s * 30; f += 6; K(a, f, 'fly', { y: 110, ye: 'out', r: 60, e: 'lin' }); hold(d, f); f += 6; K(a, f, 'down', { y: 0, ye: 'in', r: 90, e: 'lin' }); hold(d, f); fx.push({ f, who: a, j: 'hip', pow: 1, t: 'dust' }); cue(f, 'thud'); f += 10; hold(a, f); K(d, f, 'guard'); pos[a] -= s * 90; f += 9; K(a, f, 'duck', { r: 0, e: 'out' }); hold(d, f); f += 5; K(a, f, 'guard'); hold(d, f);
      },
      launch(a) {
        const d = 1 - a, s = dirOf(a); close(a, 235); hold(a, f); hold(d, f); f += 7; K(a, f, 'windU', { e: 'out' }); hold(d, f); f += 3; hold(a, f); f += 1; K(a, f, 'upper', { e: 'lin' }); hold(d, f); fx.push({ f, who: a, j: 'hB', pow: 1.7, t: 'hit' }); cue(f, 'big'); f += 3; hold(a, f); hold(d, f); f += 1; K(d, f, 'hit', { e: 'lin', y: 20 }); hurt(d, f, 0.2);
        const x0 = pos[d]; pos[d] = x0 + s * 130; f += 10; K(d, f, 'fly', { y: 400, ye: 'out', r: 200, e: 'lin' }); K(a, f, 'guard'); pos[d] = x0 + s * 240; f += 9; K(d, f, 'down', { y: 0, ye: 'in', r: 450, e: 'lin' }); hold(a, f); fx.push({ f, who: d, j: 'hip', pow: 1.4, t: 'crack' }); cue(f, 'thud'); T[d][T[d].length - 1].r = 450; f += 1; K(d, f, 'down', { r: 90, e: 'cut' }); T[d][T[d].length - 2].r = 450; T[d][T[d].length - 1].re = 'cut'; f += 9; T[d].push({ ...T[d][T[d].length - 1], f }); hold(a, f); f += 9; K(d, f, 'duck', { r: 0, e: 'out' }); hold(a, f); f += 5; K(d, f, 'guard'); hold(a, f);
      }
    };
    let bag = [], att = r() < 0.5 ? 0 : 1; const names = Object.keys(moves);
    for (let i = 0; i < n; i++) { if (!bag.length) { bag = names.slice(); for (let j = bag.length - 1; j > 0; j--) { const q = Math.floor(r() * (j + 1)); [bag[j], bag[q]] = [bag[q], bag[j]]; } } if (i === n - 1) att = 1 - w; moves[bag.pop()](att); att = 1 - att; }
    // finish: the winner gathers energy, one blast, long fall
    { const a = w, d = 1 - w, s = dirOf(a); hold(a, f); hold(d, f); f += 14; pos[a] = pos[d] - s * 560; K(a, f, 'guard', { run: true, dir: s, e: 'lin' }); K(d, f, 'tired'); f += 8; K(a, f, 'charge'); const c0 = f; f += 30; hold(a, f); hold(d, f); fx.push({ f: c0, who: a, j: 'hF', pow: 1, t: 'charge', dur: 30 }); cue(c0, 'charge'); f += 1; K(a, f, 'blast', { e: 'lin' }); const b0 = f; f += 6; hold(a, f); hold(d, f); fx.push({ f: b0, who: a, to: d, j: 'hF', pow: 2, t: 'beam', dur: 26 }); fx.push({ f, who: d, j: 'sho', pow: 2.4, t: 'hit' }); cue(b0, 'beam'); cue(f, 'big'); hurt(d, f, 9); hps[d][hps[d].length - 1][1] = 0; f += 3; hold(d, f); hold(a, f); f += 1; K(d, f, 'hit', { e: 'lin' }); pos[d] += s * 120; f += 17; hold(a, f); K(d, f, 'fly', { y: 330, ye: 'out', r: 45, e: 'lin' }); pos[d] += s * 90; f += 14; K(d, f, 'down', { y: 0, ye: 'in', r: 90, e: 'lin' }); K(a, f, 'guard'); fx.push({ f, who: d, j: 'hip', pow: 2, t: 'crack' }); cue(f, 'boom'); f += 14; hold(d, f); hold(a, f); f += 7; K(a, f, 'win', { e: 'out' }); hold(d, f); }
    const ko = f, frames = f + 78; hold(0, frames); hold(1, frames); cue(ko, 'win');
    const at = (i, q) => fRig(fAt(T[i], q)); for (const e of fx) { const J = at(e.who, e.f)[e.j]; e.x = J[0]; e.y = e.t === 'crack' || e.t === 'dust' ? GY : J[1]; }
    const cam = new Float32Array(frames + 1), zm = new Float32Array(frames + 1); for (let i = 0; i <= frames; i++) { const a = fAt(T[0], i).x, b = fAt(T[1], i).x; cam[i] = (a + b) / 2 - W / 2 + (i > ko - 40 ? dirOf(w) * 70 : 0); zm[i] = clamp(1010 / (Math.abs(a - b) + 440), 0.8, 1.2); }
    const avg = (A, i, q) => { let s = 0, m = 0; for (let k = -q; k <= q; k++) { s += A[clamp(i + k, 0, frames)]; m++; } return s / m; };
    return { frames, cues, thumb: Math.min(frames - 1, fx[1] ? fx[1].f + 2 : 60), title: `${P.a} ضد ${P.b}`, draw(g, f) { fightDraw(g, f, { P, T, fx, hps, ko, w, time, seed, cam: avg(cam, f, 9), z: avg(zm, f, 9), at }); } };
  }
};
function fightDraw(g, f, S) {
  const { P, T, fx, w, ko, time } = S, paper = P.arena === 'paper', night = time === 'night' && !paper; let shake = 0, flash = 0, punch = 0;
  for (const e of fx) { const q = f - e.f; if ((e.t === 'hit' || e.t === 'crack') && q >= 0 && q < 12) { shake = Math.max(shake, e.pow * 15 * Math.exp(-q / 3.4)); if (e.pow > 1.4 && q < 2 && e.t === 'hit') flash = q + 1; punch = Math.max(punch, e.pow * 0.045 * Math.exp(-q / 5)); } }
  const z = S.z + punch, sx = shake * Math.sin(f * 2.7), sy = shake * Math.cos(f * 3.9);
  g.save(); g.translate(W / 2 + sx, GY + sy); g.scale(z, z); g.translate(-W / 2, -GY);
  placeBack(g, P.arena, time, S.cam, f, S.seed % 97, false);
  g.translate(-S.cam, 0);
  for (const e of fx) if (e.t === 'crack' && f >= e.f) { const q = clamp((f - e.f) / 3), n = 9; g.strokeStyle = paper ? '#2b2f3f' : 'rgba(20,14,30,.7)'; g.lineWidth = 7; g.lineCap = 'round'; for (let k = 0; k < n; k++) { const a = Math.PI * (k + 0.5) / n, l = (110 + hash(k, e.f) * 150) * q * e.pow * 0.75; g.beginPath(); g.moveTo(e.x, GY + 10); g.lineTo(e.x + Math.cos(a) * l * 0.55 + (hash(k, 3) - 0.5) * 36, GY + 10 + Math.sin(a) * l * 0.2); g.lineTo(e.x + Math.cos(a) * l * 1.4, GY + 10 + Math.sin(a) * l * 0.44); g.stroke(); } }
  const order = (f >= ko) ? [1 - w, w] : [1, 0];
  for (const i of order) {
    const k = fAt(T[i], f), J = fRig(k), col = i ? P.cb : P.ca, body = paper ? '#22263a' : night ? '#f4f1ff' : '#1d1a2b', out = paper || !night ? '#ffffff' : '#141033';
    if (!paper) oval(g, k.x, GY + 14, 130 - clamp(k.y / 400) * 60, 17, 'rgba(10,8,25,.3)');
    const limbs = [[J.sho, J.eB, J.hB], [J.hip, J.kB, J.fB], [J.neck, J.hip], [J.hip, J.kF, J.fF]], front = [J.sho, J.eF, J.hF];
    // smear: a fast fist or foot leaves its path behind for a few frames
    for (const j of ['hF', 'hB', 'fF']) { const tr = []; for (let q = 0; q < 4; q++) tr.push(S.at(i, Math.max(0, f - q * 0.5))[j]); const d = Math.hypot(tr[0][0] - tr[2][0], tr[0][1] - tr[2][1]); if (d > 90 && P.weapon === 'none') { g.globalAlpha = 0.5; line(g, tr, col, 40); g.globalAlpha = 1; } }
    if (P.weapon !== 'none') { // held in the back hand; the blade continues the forearm
      const tip = (R, l) => { const dx = R.hB[0] - R.eB[0], dy = R.hB[1] - R.eB[1], m = Math.hypot(dx, dy) || 1, c = Math.cos(-0.5 * k.dir), s = Math.sin(-0.5 * k.dir), ux = (dx * c - dy * s) / m, uy = (dx * s + dy * c) / m; return [R.hB[0] + ux * l, R.hB[1] + uy * l]; }, L = P.weapon === 'sword' ? 235 : 210, t0 = tip(J, L);
      const a = [], b = []; for (let q = 0; q <= 6; q++) { const R = S.at(i, Math.max(0, f - q * 0.45)); a.push(tip(R, L)); b.push(tip(R, L * 0.45)); } if (Math.hypot(a[0][0] - a[3][0], a[0][1] - a[3][1]) > 120) { g.globalAlpha = 0.55; poly(g, a.concat(b.reverse()), P.weapon === 'sword' ? (paper ? '#9fd0ff' : '#e8f7ff') : '#ffd9a0'); g.globalAlpha = 1; }
      if (P.weapon === 'sword') { line(g, [J.hB, t0], out, 27); line(g, [J.hB, t0], '#8fa9c4', 18); line(g, [J.hB, t0], '#e9f4ff', 8); const g1 = tip(J, 30), n = [-(t0[1] - J.hB[1]) / L, (t0[0] - J.hB[0]) / L]; line(g, [[g1[0] + n[0] * 30, g1[1] + n[1] * 30], [g1[0] - n[0] * 30, g1[1] - n[1] * 30]], '#e0a910', 15); }
      else { const t1 = tip(J, -70); line(g, [t1, t0], out, 31); line(g, [t1, t0], '#a86b3c', 21); }
    }
    for (const L of [...limbs, front]) line(g, L, out, 44); circ(g, J.head[0], J.head[1], FL.r + 7, out);
    for (const L of limbs) line(g, L, body, 30);
    line(g, front, body, 30); circ(g, J.head[0], J.head[1], FL.r, body);
    // belt and headband carry the colour; the band trails behind
    const bx = J.head[0], by = J.head[1] - 8, back2 = S.at(i, Math.max(0, f - 3)).head, vx = clamp((back2[0] - J.head[0]) * 1.1, -120, 120), vy = clamp((back2[1] - J.head[1]) * 0.9, -90, 90);
    for (const q of [0, 1]) { g.strokeStyle = col; g.lineWidth = 17; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx - k.dir * 54, by - 6); g.quadraticCurveTo(bx - k.dir * 100 + vx * 0.5, by - 10 + q * 26 + vy * 0.5 + Math.sin(f / 4 + q) * 8, bx - k.dir * (138 - q * 22) + vx, by + 12 + q * 40 + vy + Math.sin(f / 4 - 1.2 + q) * 14); g.stroke(); }
    g.save(); g.beginPath(); g.arc(bx, J.head[1], FL.r, 0, TAU); g.clip(); g.translate(bx, by); g.rotate(-(k.p[0] + k.p[1]) * -0.012 * k.dir - k.r * Math.PI / 180 * k.dir); g.fillStyle = col; g.fillRect(-80, -26, 160, 28); g.restore();
    for (const q of [J.hF, J.hB]) circ(g, q[0], q[1], 24, col);
    const dead = f > ko - 21 && i !== w, ex = bx + k.dir * 26, ey = J.head[1] + 14, ec = body === '#f4f1ff' ? '#141033' : '#fff'; if (dead) { line(g, [[ex - 12, ey - 12], [ex + 12, ey + 12]], ec, 7); line(g, [[ex + 12, ey - 12], [ex - 12, ey + 12]], ec, 7); } else line(g, [[ex - 11, ey - 5], [ex + 11, ey + 5 * (k.dir > 0 ? -1 : 1) + (k.dir > 0 ? 0 : -10) + 5]], ec, 11);
  }
  for (const e of fx) {
    const q = f - e.f; if (q < 0) continue;
    if (e.t === 'hit' && q < 8) { const t = q / 8, r = (90 + e.pow * 70) * (0.55 + eOut(t) * 0.6); if (q < 4) { star(g, e.x, e.y, r, r * 0.42, 9, e.f, paper ? '#ff7a3d' : '#ffcf3f'); star(g, e.x, e.y, r * 0.6, r * 0.27, 9, e.f + 0.3, '#ffffff'); } for (let k = 0; k < 10; k++) { const a = hash(k, e.f) * TAU, d = r * (0.8 + t * 1.5); line(g, [[e.x + Math.cos(a) * d, e.y + Math.sin(a) * d], [e.x + Math.cos(a) * (d + 60 * (1 - t)), e.y + Math.sin(a) * (d + 60 * (1 - t))]], paper ? '#22263a' : '#fff', 10 * (1 - t) + 1); } }
    if (e.t === 'block' && q < 8) for (let k = 0; k < 9; k++) { const a = -Math.PI * hash(k, e.f) - 0.1, d = 40 + q * 26 * (0.5 + hash(k, 2)); circ(g, e.x + Math.cos(a) * d, e.y + Math.sin(a) * d + q * q * 1.6, 11 * (1 - q / 8), k % 2 ? '#ffd23f' : '#ff8a3d'); }
    if ((e.t === 'dust' || e.t === 'crack') && q < 18) { const t = q / 18; for (let k = 0; k < 8; k++) { const s = k % 2 ? 1 : -1, d = eOut(t) * (70 + k * 34) * e.pow; g.globalAlpha = 0.65 * (1 - t); circ(g, e.x + s * d, GY - 12 - eOut(t) * 60 * hash(k, 4), (22 + 28 * t) * (0.6 + e.pow * 0.3), paper ? '#aab4c9' : '#efe4d6'); } g.globalAlpha = 1; }
    if (e.t === 'charge' && q < e.dur) { const J = S.at(e.who, f), hx = (J.hF[0] + J.hB[0]) / 2, hy = (J.hF[1] + J.hB[1]) / 2, c = e.who ? P.cb : P.ca; for (let k = 0; k < 16; k++) { const t = ((q + k * 5) % 16) / 16, a = hash(k, 6) * TAU, d = 330 * (1 - t); line(g, [[hx + Math.cos(a) * d, hy + Math.sin(a) * d], [hx + Math.cos(a) * d * 0.82, hy + Math.sin(a) * d * 0.82]], c, 9 * t + 1); } const R = 18 + 62 * (q / e.dur) + Math.sin(f * 1.9) * 7; circ(g, hx, hy, R * 1.5, rgba(c, 0.35)); circ(g, hx, hy, R, c); circ(g, hx, hy, R * 0.55, '#fff'); }
    if (e.t === 'beam' && q < e.dur) { const J = S.at(e.who, f), s = fAt(T[e.who], f).dir, c = e.who ? P.cb : P.ca, L = eOut(clamp(q / 6)) * 1500, th = (q < 16 ? 1 : 1 - (q - 16) / 10) * (92 + Math.sin(f * 2.1) * 16), x = J.hF[0] + s * 20, y = J.hF[1]; g.globalAlpha = 0.4; line(g, [[x, y], [x + s * L, y]], c, th * 1.6); g.globalAlpha = 1; line(g, [[x, y], [x + s * L, y]], c, th); line(g, [[x, y], [x + s * L, y]], '#fff', th * 0.5); circ(g, x, y, th * 0.85, '#fff'); }
  }
  placeFront(g, P.arena, time, 0, f, S.seed % 97); g.restore();
  if (flash) { g.save(); g.globalCompositeOperation = 'difference'; g.fillStyle = '#fff'; if (flash === 1) g.fillRect(0, 0, W, H); g.restore(); }
  // names and energy
  const inn = back(prog(f, 30, 44)); g.save(); g.translate(0, -460 * (1 - inn));
  for (const i of [0, 1]) { const x = i ? 565 : 45, wd = 470, h = S.hps[i]; let v = 1; for (let k = 1; k < h.length; k++) if (f >= h[k][0]) v = lerp(h[k - 1][1], h[k][1], eOut(prog(f, h[k][0], h[k][0] + 8))); let g2 = 1; for (let k = 1; k < h.length; k++) if (f >= h[k][0]) g2 = lerp(h[k - 1][1], h[k][1], ease(f, h[k][0] + 10, h[k][0] + 26)); box(g, x - 9, 281, wd + 18, 64, 32, '#17132a'); const bar = (q, c) => { if (q > 0.02) box(g, i ? x : x + wd * (1 - q), 290, wd * q, 46, 23, c); }; bar(g2, '#ffffff'); bar(v, i ? P.cb : P.ca); textBox(g, i ? P.b : P.a, x + wd / 2, 398, wd, 96, { size: 70, color: '#fff', stroke: '#17132a', sw: 15 }); }
  g.restore();
  if (f < 42) { const o = 1 - ease(f, 32, 41); for (const i of [0, 1]) { const t = eOut(prog(f, i * 3 - 5, 5 + i * 3)), s = i ? 1 : -1, y = i ? 1130 : 560; g.save(); g.translate(s * 1300 * (1 - t) + s * 1300 * (1 - o), 0); poly(g, i ? [[-60, y - 120], [W + 60, y - 210], [W + 60, y + 150], [-60, y + 220]] : [[-60, y - 150], [W + 60, y - 220], [W + 60, y + 130], [-60, y + 200]], i ? P.cb : P.ca); textBox(g, i ? P.b : P.a, i ? 470 : W / 2, y, i ? 780 : 940, 290, { size: 210, color: '#fff', stroke: '#17132a', sw: 26 }); g.restore(); } const v = back(prog(f, 6, 13)) * o; if (f >= 6 && v > 0) { g.save(); g.translate(W / 2, 850); g.scale(v, v); star(g, 0, 0, 170, 115, 11, f * 0.02, '#ffd23f'); textBox(g, 'VS', 0, 8, 300, 200, { size: 150, font: 'Changa', weight: 800, color: '#17132a' }); g.restore(); } }
  if (f >= ko) { const q = f - ko, nm = w ? P.b : P.a, s = back(q / 9); g.save(); g.translate(W / 2, 640); g.scale(s, s); g.rotate(-0.04); textBox(g, 'الفايز', 0, -150, 600, 120, { size: 90, color: '#fff', stroke: '#17132a', sw: 18 }); textBox(g, nm, 0, 10, 960, 260, { size: 210, color: '#ffd23f', stroke: '#17132a', sw: 30 }); g.restore(); if (P.end && q > 14) textBox(g, P.end, W / 2, 815, 900, 150, { size: 84, color: '#fff', stroke: '#17132a', sw: 18, word: i => { const t = back((q - 14 - i * 4) / 8); return { s: Math.max(0, t), a: q - 14 - i * 4 < 0 ? 0 : 1 }; } }); }
}
