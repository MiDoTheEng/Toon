/* What makes a film sit well in Shorts: it replays without a visible cut, and its thumbnail reads when small. */
const LOOP = 9;
/** the last frames open onto the first one, so the replay looks like one more scene */
function short(k, P, seed) {
  const m = Films[k].make(P, seed); if (k === 'morph') return m; const n = m.frames;
  return { ...m, frames: n + LOOP, draw(g, f) { if (f < n) return m.draw(g, f); g.save(); m.draw(g, n - 1); g.restore(); g.save(); g.beginPath(); g.arc(W / 2, 800, 1330 * ease(f + 1, n, n + LOOP), 0, TAU); g.clip(); m.draw(g, 0); g.restore(); } };
}
/** cover: the big moment with the title low in the middle, clear of the edges that get cropped */
function cover(g, film, title) {
  g.save(); film.draw(g, film.thumb); g.restore(); g.save(); g.translate(W / 2, 1440); g.rotate(-0.025);
  const m = textBox(g, title, 0, 0, 840, 250, { size: 130, measure: true }); box(g, -m.w / 2 - 54, -m.h / 2 - 24, m.w + 108, m.h + 62, 40, '#2a2338'); box(g, -m.w / 2 - 54, -m.h / 2 - 38, m.w + 108, m.h + 62, 40, '#ffd23f'); textBox(g, title, 0, -6, 840, 250, { size: 130, color: '#2a2338' }); g.restore();
}
/** preview only: roughly where the YouTube Shorts buttons, channel and title sit */
function shortsUI(g) {
  g.save(); g.fillStyle = vgrad(g, 1300, H, ['rgba(0,0,0,0)', 'rgba(0,0,0,.6)']); g.fillRect(0, 1300, W, H - 1300); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 8; g.lineCap = g.lineJoin = 'round'; const x = 985;
  g.beginPath(); g.arc(870, 170, 24, 0, TAU); g.moveTo(888, 188); g.lineTo(908, 208); g.stroke(); for (const q of [-24, 0, 24]) circ(g, 1000, 184 + q, 7, '#fff');
  const thumb = (y, k) => { g.save(); g.translate(x, y); g.scale(1, k); g.beginPath(); g.moveTo(-38, -4); g.lineTo(-20, -4); g.lineTo(2, -44); g.quadraticCurveTo(20, -44, 14, -10); g.lineTo(40, -10); g.lineTo(30, 38); g.lineTo(-38, 38); g.closePath(); g.moveTo(-20, -4); g.lineTo(-20, 38); g.stroke(); g.restore(); };
  thumb(960, 1); thumb(1100, -1); rr(g, x - 42, 1204, 84, 62, 12); g.stroke(); line(g, [[x - 20, 1266], [x - 20, 1288], [x + 4, 1266]], '#fff', 8); line(g, [[x - 40, 1412], [x - 30, 1384], [x + 10, 1380], [x + 10, 1356], [x + 44, 1394], [x + 10, 1430], [x + 10, 1408]], '#fff', 8);
  g.beginPath(); g.arc(x, 1540, 36, 0.5, 5.2); g.stroke(); poly(g, [[x + 4, 1492], [x + 40, 1508], [x + 10, 1534]], '#fff'); box(g, x - 40, 1650, 80, 80, 14, 'rgba(255,255,255,.9)');
  circ(g, 100, 1660, 42, 'rgba(255,255,255,.9)'); box(g, 165, 1647, 230, 26, 13, 'rgba(255,255,255,.85)'); box(g, 440, 1624, 220, 72, 36, '#fff'); box(g, 480, 1648, 140, 24, 12, '#222'); for (const [y, w] of [[1744, 760], [1796, 480]]) box(g, 58, y, w, 26, 13, 'rgba(255,255,255,.85)'); g.restore();
}
