/* What makes a film sit well in Reels: it replays without a visible cut, and its cover survives the profile grid. */
const LOOP = 9;
/** the last frames open onto the first one, so the replay looks like one more scene */
function reel(k, P, seed) {
  const m = Films[k].make(P, seed); if (k === 'morph') return m; const n = m.frames;
  return { ...m, frames: n + LOOP, draw(g, f) { if (f < n) return m.draw(g, f); g.save(); m.draw(g, n - 1); g.restore(); g.save(); g.beginPath(); g.arc(W / 2, 800, 1330 * ease(f + 1, n, n + LOOP), 0, TAU); g.clip(); m.draw(g, 0); g.restore(); } };
}
/** cover: the big moment with the title in the part that the 3:4 grid keeps (240..1680) */
function cover(g, film, title) {
  g.save(); film.draw(g, film.thumb); g.restore(); g.save(); g.translate(W / 2, 1440); g.rotate(-0.025);
  const m = textBox(g, title, 0, 0, 840, 250, { size: 130, measure: true }); box(g, -m.w / 2 - 54, -m.h / 2 - 24, m.w + 108, m.h + 62, 40, '#2a2338'); box(g, -m.w / 2 - 54, -m.h / 2 - 38, m.w + 108, m.h + 62, 40, '#ffd23f'); textBox(g, title, 0, -6, 840, 250, { size: 130, color: '#2a2338' }); g.restore();
}
/** preview only: roughly where the Reels buttons and caption sit */
function reelsUI(g) {
  g.save(); g.fillStyle = vgrad(g, 1250, H, ['rgba(0,0,0,0)', 'rgba(0,0,0,.6)']); g.fillRect(0, 1250, W, H - 1250); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 9; g.lineCap = g.lineJoin = 'round'; const x = 985;
  g.save(); g.translate(x - 50, 1080); g.stroke(new Path2D('M50 88C10 58 8 36 18 24c10-12 26-8 32 6 6-14 22-18 32-6 10 12 8 34-32 64Z')); g.restore(); g.beginPath(); g.arc(x, 1290, 40, 0.9, TAU + 0.4); g.lineTo(x + 44, 1334); g.closePath(); g.stroke();
  g.beginPath(); g.moveTo(x - 42, 1424); g.lineTo(x + 46, 1412); g.lineTo(x + 2, 1494); g.lineTo(x - 8, 1450); g.closePath(); g.stroke(); for (const q of [-28, 0, 28]) circ(g, x + q, 1590, 8, '#fff');
  circ(g, 100, 1620, 42, 'rgba(255,255,255,.9)'); for (const [y, w] of [[1604, 300], [1700, 640], [1756, 460], [1830, 380]]) box(g, y === 1604 ? 165 : 58, y, w, 26, 13, 'rgba(255,255,255,.85)'); box(g, 58, 150, 210, 40, 20, 'rgba(255,255,255,.85)'); g.restore();
}
