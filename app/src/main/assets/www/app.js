const $ = id => document.getElementById(id), A = window.Android || null;
const TILES = [
  ['fight', 'خناقة رجل العصا', 'اتنين بيتخانقوا، وإنت تختار مين يكسب', { a: 'أنا', b: 'المنبه', winner: 'a', end: '', arena: 'desert', weapon: 'none', rounds: 4 }, 3, 60, 230, 420, 1],
  ['story', 'قصة كرتون', 'شخصيات بتتكلم وكاميرا بتتحرك', { title: '', c1: 'cat', c2: 'dog', place: 'forest', time: 'day', shots: [{ who: 1, act: 'dance', say: '', prop: '', other: 'laugh' }, { who: 1, act: 'jump', say: '', prop: 'fish', other: 'shock' }] }, 1, 40, 160, 560, 1.0],
  ['explain', 'فيديو شرح', 'سبورة بترسم الفكرة نقطة نقطة', { title: 'ليه؟', host: 'girl', board: 'green', points: [{ text: 'الفكرة', icon: 'idea' }, { text: 'السبب', icon: 'world' }], end: '' }, 1, 50, 230, 400, 1.0],
  ['motion', 'كلام بيتحرك', 'جملك مع أشكال وألوان', { lines: ['ابدأ', 'دلوقتي', 'حالاً'], colors: 'berry', speed: 1 }, 4, 0, 150, 220, 1.0],
  ['marbles', 'سباق الكور', 'اكتب الأسامي وشوف مين يوصل الأول', { title: '', names: ['أحمد', 'سارة', 'كريم', 'منى', 'علي'], len: 4, look: 'candy' }, 8, 56, 170, 700, 1.0],
  ['shadow', 'خيال الظل', 'قصة هادية قدام الغروب', { title: '', c1: 'girl', c2: 'dog', place: 'desert', time: 'sunset', shots: [{ who: 1, act: 'walk', say: '', prop: '', other: 'walk' }, { who: 1, act: 'wave', say: '', prop: '', other: 'jump' }] }, 2, 40, 150, 560, 1.0],
  ['morph', 'شكل بيتحول', 'لوب مالوش آخر', { chain: ['cat', 'fish', 'eye', 'flower', 'heart'], speed: 1 }, 1, 0, 250, 250, 1.0],
  ['free', 'ارسم أي حاجة', 'اكتب فكرتك وGemini يرسمها من الصفر', null, 0, 0, 180, 500, 1.0]
];
const NAME = Object.fromEntries(TILES.map(t => [t[0], t[1]]));
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } } };
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let toastT; function toast(m) { const t = $('toast'); t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 2600); }

/* ---- screens: they stay in place, so each keeps its scroll position ---- */
let stack = ['home']; const cur = () => stack[stack.length - 1];
function show() { document.querySelectorAll('.scr').forEach(s => s.classList.toggle('on', s.id === cur())); if (cur() !== 'make') stopPlay(); if (cur() === 'home') wake(); }
function open_(id) { if (cur() !== id) stack.push(id); show(); }
function goBack() { if (!$('exp').hidden) { cancelExport(); return true; } if (stack.length < 2) return false; if (document.activeElement) document.activeElement.blur(); if (cur() === 'make') scrolls[S.k] = $('make').scrollTop; stack.pop(); show(); return true; }
window.goBack = goBack; document.querySelectorAll('[data-back]').forEach(b => b.onclick = goBack);

/* ---- home: every tile is a tiny live film; they rest after a while to save battery ---- */
const tileL = []; let wakeAt = 0, homeT = 0;
function buildHome() {
  for (const [k, name, sub, P, seed, a, b, y, z] of TILES) {
    const el = document.createElement('button'); el.className = 'tile'; el.innerHTML = `<canvas width="360" height="360"></canvas><b>${name}</b><span>${sub}</span>`; el.onclick = () => openMake(k); $('grid').appendChild(el);
    let film; if (k === 'free') { const code = FREE_SAMPLES[0]; film = { frames: 180, draw: kiteTile }; } else film = Films[k].make(Films[k].clean(JSON.parse(JSON.stringify(P))), seed);
    tileL.push({ el, c: el.firstChild, film, a, b: Math.min(b, film.frames), y, z, seen: true, f: a, k });
  }
  const io = new IntersectionObserver(es => es.forEach(e => { const t = tileL.find(q => q.el === e.target); t.seen = e.isIntersecting; }), { root: $('home') }); tileL.forEach(t => { io.observe(t.el); paintTile(t); });
}
function kiteTile(g, f) { // the pencil draws the kite, then the kite flies off
  g.fillStyle = '#fbf3df'; g.fillRect(0, 0, W, H); const q = f % 180, dr = prog(q, 6, 70), fly = eIn(prog(q, 110, 168)), pts = [[540, 720], [760, 980], [540, 1300], [320, 980], [540, 720]], seg = dr * 4, i = Math.min(3, Math.floor(seg)), u = seg - i, tip = dr >= 1 ? pts[4] : [lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)];
  g.strokeStyle = '#eadcb8'; g.lineWidth = 3; for (let n = 0; n < 24; n++) { g.beginPath(); g.moveTo(0, n * 82); g.lineTo(W, n * 82); g.stroke(); }
  g.save(); g.translate(fly * 560, -fly * 900 + (q > 78 ? Math.sin(q / 6) * 10 : 0)); const col = ease(q, 70, 84); g.globalAlpha = col; poly(g, pts.slice(0, 4), '#fe5c3d'); poly(g, [pts[0], pts[1], [540, 980]], '#ff8f66'); for (const k of [-1, 1]) circ(g, 540 + k * 62, 950, 20, '#2a2338'); g.strokeStyle = '#2a2338'; g.lineWidth = 13; g.beginPath(); g.arc(540, 1000, 46, 0.4, 2.7); g.stroke(); g.globalAlpha = 1; line(g, [...pts.slice(0, i + 1), tip], '#2a2338', 17);
  if (col > 0) { g.strokeStyle = '#2a2338'; g.lineWidth = 9; g.beginPath(); g.moveTo(540, 1300); g.bezierCurveTo(540 + Math.sin(q / 7) * 60, 1380, 480 - Math.sin(q / 7) * 60, 1450, 540, 1300 + 260 * col); g.stroke(); } g.restore();
  if (q < 108) { const o = ease(q, 84, 104), x = tip[0] + o * 500, y = tip[1] + o * 300; g.save(); g.translate(x, y); g.rotate(0.62 + Math.sin(q * 0.9) * 0.05 * (dr < 1 ? 1 : 0)); g.lineJoin = 'round'; g.strokeStyle = '#2a2338'; g.lineWidth = 11; poly(g, [[0, 0], [-34, -84], [34, -84]], '#f6d7a7'); g.stroke(); poly(g, [[0, 0], [-13, -32], [13, -32]], '#2a2338'); g.fillStyle = '#ffd23f'; g.fillRect(-34, -390, 68, 306); g.strokeRect(-34, -390, 68, 306); g.fillStyle = '#ff8fa3'; g.fillRect(-34, -440, 68, 52); g.strokeRect(-34, -440, 68, 52); g.restore(); }
}
function paintTile(t) { const g = t.c.getContext('2d'), s = 360 / 1080 * t.z; g.setTransform(s, 0, 0, s, 0, 0); g.save(); g.translate(0, -t.y); t.film.draw(g, Math.floor(t.f)); g.restore(); }
function wake() { wakeAt = performance.now(); if (!homeT) homeT = setTimeout(homeTick, 60); }
function homeTick() { homeT = 0; if (cur() !== 'home' || document.hidden || !$('exp').hidden || performance.now() - wakeAt > 25000) return; for (const t of tileL) if (t.seen) { t.f += 2.5; if (t.f >= t.b) t.f = t.a; paintTile(t); } homeT = setTimeout(homeTick, 70); }
$('home').addEventListener('scroll', wake, { passive: true }); $('home').addEventListener('pointerdown', wake); document.addEventListener('visibilitychange', () => { if (document.hidden) stopPlay(); else { show(); } });

/* ---- making a film ---- */
const S = { k: '', P: null, seed: 1, film: null, f: 0, play: false, build: 0 }, scrolls = {};
const HINT = { fight: 'مثلاً: الشاي ضد القهوة', story: 'مثلاً: قطة عايزة تصطاد القمر', explain: 'مثلاً: ليه بنتثاوب؟', motion: 'مثلاً: كلام عن الصبر', marbles: 'مثلاً: فرق الدوري المصري', shadow: 'مثلاً: صياد استنى سمكة طول العمر', morph: 'مثلاً: من البذرة للوردة', free: 'مثلاً: فيل بيحاول يستخبى ورا شجرة صغيرة' };
const saveDraft = () => store.set('d_' + S.k, { P: S.P, seed: S.seed, idea: $('idea').value });
function openMake(k, from) {
  const d = from || store.get('d_' + k, null), F = Films[k]; S.k = k; S.seed = d ? d.seed : 1 + (Date.now() % 9973); S.P = F.clean(d ? JSON.parse(JSON.stringify(d.P)) : F.random(S.seed)); $('idea').value = d ? d.idea || '' : ''; $('idea').placeholder = HINT[k]; $('mkName').textContent = NAME[k]; $('ai').textContent = k === 'free' ? 'خلّي Gemini يرسمها' : 'خلّي Gemini يكتبها'; $('dice').textContent = k === 'free' ? 'مثال تاني' : 'فكرة تانية'; err(''); S.f = 0; fields(); open_('make'); $('make').scrollTop = scrolls[k] || 0; rebuild(true);
}
const err = m => { $('mkErr').textContent = m; $('mkErr').hidden = !m; };
const busy = m => { $('mkBusy').hidden = !m; $('mkBusy').lastElementChild.textContent = m || ''; $('go').disabled = !!m; };
async function rebuild(start) {
  const id = ++S.build, k = S.k; let film; try { if (Films[k].async) { busy('ثانية واحدة…'); film = await freeFilm(S.P); } else film = short(k, JSON.parse(JSON.stringify(S.P)), S.seed); } catch (e) { if (id === S.build) { busy(''); err('الرسمة دي فيها مشكلة. جرّب تاني.'); } return false; }
  if (id !== S.build) { film.stop && film.stop(); return false; } if (Films[k].async) busy(''); if (S.film && S.film.stop) S.film.stop(); S.film = film; S.audio = null; S.f = start ? 0 : Math.min(S.f, film.frames - 1); $('seek').max = film.frames - 1; saveDraft(); if (start) startPlay(); else if (!S.play) paint(); else { stopSound(); startSound(); } return true;
}
let rui = false; $('rui').onclick = () => { rui = !rui; $('rui').classList.toggle('on', rui); $('rui').setAttribute('aria-pressed', rui); if (!S.play) paint(); };
let painting = false; const cvg = $('cv').getContext('2d');
async function paint() { const m = S.film; if (!m || painting) return; painting = true; const f = Math.min(m.frames - 1, Math.floor(S.f)); try { if (m.prep) await m.prep(f, 540); if (m === S.film) { cvg.setTransform(0.5, 0, 0, 0.5, 0, 0); cvg.save(); m.draw(cvg, f); cvg.restore(); if (rui) shortsUI(cvg); } } catch (e) { if (m === S.film) { stopPlay(); err('الرسمة دي وقفت في النص. جرّب تاني.'); } } painting = false; $('seek').value = f; $('time').textContent = (f / FPS).toFixed(1) + 's'; }
const IC = { play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7Z"/></svg>', pause: '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>' };
let ac = null, src = null, t0 = 0, f0 = 0, raf = 0, lastF = -1;
function startSound() { stopSound(); if (!$('snd').checked || !S.film || !(S.film.cues || []).length) return; try { ac = ac || new AudioContext(); ac.resume(); if (!S.audio) { const a = mixAudio(S.film); S.audio = ac.createBuffer(1, a.length, SR); S.audio.copyToChannel(a, 0); } src = ac.createBufferSource(); src.buffer = S.audio; src.connect(ac.destination); src.start(0, S.f / FPS); } catch (e) { } }
function stopSound() { if (src) { try { src.stop(); } catch (e) { } src = null; } }
function startPlay() { if (!S.film) return; S.play = true; $('pp').innerHTML = IC.pause; if (S.f >= S.film.frames - 1) S.f = 0; t0 = performance.now(); f0 = S.f; lastF = -1; startSound(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
function stopPlay() { S.play = false; $('pp').innerHTML = IC.play; stopSound(); cancelAnimationFrame(raf); if (ac && cur() !== 'make') ac.suspend(); }
let loops = 0; function tick(n) { if (!S.play) return; let f = f0 + (n - t0) / 1000 * FPS; if (f >= S.film.frames) { if (++loops > 6) { loops = 0; S.f = S.film.frames - 1; stopPlay(); return; } S.f = 0; t0 = n; f0 = 0; f = 0; startSound(); } S.f = Math.max(0, f); if (Math.floor(S.f) !== lastF) { lastF = Math.floor(S.f); paint(); } raf = requestAnimationFrame(tick); }
$('pp').onclick = () => S.play ? stopPlay() : (loops = 0, startPlay()); $('seek').oninput = e => { stopPlay(); S.f = +e.target.value; paint(); };
$('snd').checked = store.get('snd', true); $('snd').onchange = () => { store.set('snd', $('snd').checked); if (S.play) startSound(); };
let deb; const later = () => { clearTimeout(deb); deb = setTimeout(() => rebuild(false), 280); };
$('dice').onclick = () => { S.seed = S.k === 'free' ? S.seed + 1 : 1 + ((S.seed * 7919 + Date.now()) % 99991); const keep = S.P.look || null; S.P = Films[S.k].clean(Films[S.k].random(S.seed)); $('idea').value = S.P.idea || ''; err(''); loops = 0; fields(); rebuild(true); };
$('idea').oninput = saveDraft;

/* ---- the form is made from each film's own list of fields ---- */
function fields() {
  const box_ = $('fields'), P = S.P; box_.innerHTML = '';
  const add = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; box_.appendChild(e); return e; }, opt = (o, v) => o.map(([a, b]) => `<option value="${a}"${String(a) === String(v) ? ' selected' : ''}>${b}</option>`).join('');
  for (const F of Films[S.k].fields) {
    add('div', 'lab', F.l);
    if (F.t === 'text') { const i = add('input'); i.type = 'text'; i.maxLength = F.max; i.value = P[F.k] || ''; i.setAttribute('aria-label', F.l); i.oninput = () => { P[F.k] = i.value; later(); }; }
    if (F.t === 'lines') { const i = add('textarea'); i.rows = Math.min(8, P[F.k].length + 1); i.value = P[F.k].join('\n'); i.setAttribute('aria-label', F.l); i.oninput = () => { const l = i.value.split('\n').map(s => s.trim()).filter(Boolean).slice(0, F.max); if (l.length) { P[F.k] = l; if (Films[S.k].clean) S.P = Films[S.k].clean(P); later(); } }; }
    if (F.t === 'chips') { const w = add('div', 'chips'); F.o.forEach(([v, l]) => { const b = document.createElement('button'); b.className = 'chip' + (String(P[F.k] == null ? '' : P[F.k]) === String(v) ? ' on' : ''); b.textContent = l; b.onclick = () => { P[F.k] = v; w.querySelectorAll('.chip').forEach(q => q.classList.toggle('on', q === b)); if (F.k === 'place' && P.shots) P.shots.forEach(s => s.place = ''); if (F.k === 'c2' && P.shots) { Films[S.k].clean(P); fields(); } later(); }; w.appendChild(b); }); }
    if (F.t === 'colors') { const w = add('div', 'chips'); Object.entries(COLORSETS).forEach(([v, c]) => { const b = document.createElement('button'); b.className = 'sws' + (P[F.k] === v ? ' on' : ''); b.setAttribute('aria-label', 'ألوان ' + v); b.innerHTML = c.slice(0, 4).map(q => `<i style="background:${q}"></i>`).join(''); b.onclick = () => { P[F.k] = v; w.querySelectorAll('.sws').forEach(q => q.classList.toggle('on', q === b)); later(); }; w.appendChild(b); }); }
    if (F.t === 'chain') { const w = add('div', 'chips'), dr = () => { w.innerHTML = ''; F.o.forEach(([v, l]) => { const i = P.chain.indexOf(v), b = document.createElement('button'); b.className = 'chip' + (i >= 0 ? ' on' : ''); b.textContent = i >= 0 ? `${i + 1}. ${l}` : l; b.onclick = () => { if (i >= 0) { if (P.chain.length <= 2) return toast('لازم شكلين على الأقل'); P.chain.splice(i, 1); } else P.chain.push(v); dr(); later(); }; w.appendChild(b); }); }; dr(); }
    if (F.t === 'points') { P.points.forEach((p, n) => { const e = add('div', 'shot', `<div class="top w"><span>نقطة ${n + 1}</span>${P.points.length > 1 ? '<button>مسح</button>' : ''}</div><input class="w" type="text" maxlength="110" aria-label="كلام النقطة" value="${esc(p.text)}"><select class="w" aria-label="الرسمة">${opt(ICON_NAMES.map(i => [i, ICON_AR[i] || i]), p.icon)}</select>`); e.querySelector('input').oninput = q => { p.text = q.target.value; later(); }; e.querySelector('select').onchange = q => { p.icon = q.target.value; later(); }; const x = e.querySelector('button'); if (x) x.onclick = () => { P.points.splice(n, 1); fields(); later(); }; }); if (P.points.length < 8) add('button', 'btn soft', 'ضيف نقطة').onclick = () => { P.points.push({ text: 'نقطة جديدة', icon: 'idea' }); fields(); later(); }; }
    if (F.t === 'shots') {
      const who = [[1, (CAST_AR.find(c => c[0] === P.c1) || ['', 'البطل'])[1]], ...(P.c2 ? [[2, (CAST_AR.find(c => c[0] === P.c2) || [])[1]]] : [])];
      P.shots.forEach((s, n) => { const e = add('div', 'shot', `<div class="top w"><span>مشهد ${n + 1}</span>${P.shots.length > 1 ? '<button>مسح</button>' : ''}</div><input class="w" type="text" data-k="say" maxlength="80" aria-label="الكلام" placeholder="بيقول إيه؟ (ممكن تسيبها فاضية)" value="${esc(s.say)}"><select data-k="who" aria-label="مين">${opt(who, s.who)}</select><select data-k="act" aria-label="بيعمل إيه">${opt(ACT_AR, s.act)}</select><select data-k="prop" aria-label="حاجة في المشهد">${opt([['', 'من غير حاجة'], ...ICON_NAMES.map(i => [i, ICON_AR[i] || i])], s.prop)}</select><select data-k="place" aria-label="المكان">${opt([['', 'نفس المكان'], ...PL_AR.filter(p => S.k !== 'shadow' || p[0] !== 'room')], s.place)}</select>${P.c2 ? `<select class="w" data-k="other" aria-label="التاني بيعمل إيه">${opt([['', 'التاني مش ظاهر'], ...ACT_AR.map(a => [a[0], 'التاني: ' + a[1]])], s.other)}</select>` : ''}`); e.querySelectorAll('[data-k]').forEach(i => i.oninput = () => { s[i.dataset.k] = i.dataset.k === 'who' ? +i.value : i.value; later(); }); const x = e.querySelector('button'); if (x) x.onclick = () => { P.shots.splice(n, 1); fields(); later(); }; });
      if (P.shots.length < 10) add('button', 'btn soft', 'ضيف مشهد').onclick = () => { P.shots.push({ who: 1, act: 'stand', say: '', prop: '', other: '', place: '' }); fields(); later(); };
    }
  }
}
const ICON_AR = { idea: 'لمبة', money: 'فلوس', heart: 'قلب', star: 'نجمة', phone: 'موبايل', book: 'كتاب', clock: 'ساعة', car: 'عربية', house: 'بيت', food: 'ساندوتش', ball: 'كورة', key: 'مفتاح', gift: 'هدية', coffee: 'قهوة', tree: 'شجرة', rocket: 'صاروخ', trophy: 'كاس', fire: 'نار', water: 'نقطة مية', question: 'علامة استفهام', check: 'صح', cross: 'غلط', chart: 'رسم بياني', brain: 'مخ', kite: 'طيارة ورق', world: 'الأرض', lock: 'قفل', person: 'شخص', bed: 'سرير', fish: 'سمكة', alarm: 'منبه' };

/* ---- Gemini: one short request, only when the button is pressed ---- */
const calls = {}; let callN = 0; window.onGemini = (id, ok, text) => { const c = calls[id]; delete calls[id]; if (c) ok ? c[0](text) : c[1](new Error(text)); };
const gemini = (p, code) => new Promise((ok, no) => { const id = ++callN; calls[id] = [ok, no]; if (A) A.gemini(id, p, !!code); else if (window.mockGemini) window.mockGemini(p).then(t => onGemini(id, true, t), e => onGemini(id, false, e.message)); else onGemini(id, false, 'Gemini بيشتغل على الموبايل بس'); });
function parseJ(t) { const a = t.indexOf('{'), b = t.lastIndexOf('}'); if (a < 0 || b < a) throw new Error('الرد مش واضح. جرّب تاني.'); return JSON.parse(t.slice(a, b + 1)); }
$('ai').onclick = async () => {
  const idea = $('idea').value.trim(); if (!idea) { err('اكتب فكرتك الأول.'); $('idea').focus(); return; } if (A && !A.hasKey()) { err('محتاج مفتاح Gemini. حطّه في الإعدادات مرة واحدة.'); open_('set'); return; }
  const k = S.k, ar = store.get('lang', 'ar') === 'ar'; err(''); stopPlay(); $('ai').disabled = true; busy(k === 'free' ? 'Gemini بيرسم… ممكن ياخد دقيقة' : 'Gemini بيكتب…');
  try {
    if (k === 'free') {
      let j, last = '', p = Films.free.prompt(idea, ar); for (let n = 0; n < 2; n++) { const t = await gemini(n ? p + `\n\nYour previous code failed with this error: ${last}. Write a corrected full version. Previous code:\n${j ? j.code : ''}` : p, true); try { j = parseJ(t); if (/while\s*\(\s*true/.test(j.code)) throw new Error('endless loop'); const m = await freeFilm({ ...j, idea }); m.stop(); last = ''; break; } catch (e) { last = e.message; if (!n) busy('بيصلّح غلطة في الرسم…'); } }
      if (last) throw new Error('الرسمة طلعت فيها غلطة مرتين. بسّط الفكرة وجرّب تاني.'); if (S.k !== k) return; S.P = { idea, title: j.title || idea, code: j.code, yt: { t: j.yt_title || '', d: j.yt_desc || '' } };
    } else {
      const j = parseJ(await gemini(`You write short, original, family-friendly cartoon YouTube Shorts, 8 to 15 seconds. The very first words must hook: a question, a surprise or a problem, never an introduction. Every line is short. ${Films[k].ask}\nAdd "yt_title" (catchy, honest, max 45 characters) and "yt_desc" (2 short lines plus 3 hashtags, one of them #shorts, different from the title).\nAll words shown on screen in ${ar ? 'simple, natural Egyptian Arabic' : 'simple English'}. No real private people. Return ONLY the JSON.\nThe user's idea: "${idea.replace(/"/g, "'")}"`)); if (S.k !== k) return; const yt = { t: j.yt_title || '', d: j.yt_desc || '' }; delete j.yt_title; delete j.yt_desc; S.P = Films[k].clean({ ...S.P, ...j, yt }); S.seed = 1 + (Date.now() % 9973); fields();
    }
    busy(''); loops = 0; if (cur() === 'make') await rebuild(true); else saveDraft();
  } catch (e) { busy(''); err(e.message || 'حصلت مشكلة. جرّب تاني.'); } finally { $('ai').disabled = false; busy(''); }
};

/* ---- export: frame by frame into the phone's own video encoder ---- */
let stopExp = false; function cancelExport() { stopExp = true; } $('exX').onclick = cancelExport;
const breathe = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
$('go').onclick = async () => {
  clearTimeout(deb); if (!await rebuild(false)) return; stopPlay(); const m = S.film, sndOn = $('snd').checked && (m.cues || []).length > 0; stopExp = false; $('exp').hidden = false; $('exP').textContent = '0%'; $('exB').style.width = '0'; const E = A || window.mockEnc; let begun = false;
  try {
    if (!E) throw new Error('الحفظ بيشتغل على الموبايل بس'); const nm = (m.title || NAME[S.k]).slice(0, 60), size = E.encStart(FPS, m.frames, nm, sndOn ? pcm16b64(mixAudio(m)) : ''); if (size.startsWith('ERR')) throw new Error(size.slice(4)); begun = true;
    const [w, h] = size.split('x').map(Number), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { alpha: false, willReadFrequently: true }), pv = $('ex').getContext('2d'); let thumb = '';
    for (let f = 0; f < m.frames; f++) {
      if (stopExp) { E.encCancel(); begun = false; $('exp').hidden = true; toast('اتلغى'); return; }
      if (m.prep) await m.prep(f, w); g.setTransform(w / W, 0, 0, h / H, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.save(); m.draw(g, f); g.restore();
      const e = E.encFrame(c.toDataURL('image/jpeg', 0.95).slice(23)); if (e) throw new Error(e);
      if (f % 6 === 0) { pv.drawImage(c, 0, 0, 270, 480); const q = Math.round(f / m.frames * 100); $('exP').textContent = q + '%'; $('exB').style.width = q + '%'; await breathe(); }
      if (f === m.thumb) { const t = document.createElement('canvas'); t.width = 144; t.height = 256; t.getContext('2d').drawImage(c, 0, 0, 144, 256); thumb = t.toDataURL('image/jpeg', 0.75); }
    }
    if (m.prep) await m.prep(m.thumb, w); g.setTransform(w / W, 0, 0, h / H, 0, 0); cover(g, m, S.P.cover || (S.P.yt && S.P.yt.t) || m.title || NAME[S.k]); COVER = c.toDataURL('image/jpeg', 0.92); $('dnImg').src = COVER;
    const uri = E.encEnd(); begun = false; if (uri.startsWith('ERR')) throw new Error(uri.slice(4)); const yt = S.P.yt || {}, title = yt.t || m.title || NAME[S.k], it = { k: S.k, P: S.P, seed: S.seed, idea: $('idea').value, title, desc: yt.d || `${NAME[S.k]} من عمل إيدي\n#كرتون #انيميشن #shorts #شورتس`, uri, thumb, at: Date.now() };
    let H_ = [it, ...store.get('hist', [])].slice(0, 60); while (!store.set('hist', H_) && H_.length > 1) H_ = H_.slice(0, Math.floor(H_.length * 0.7)); $('exp').hidden = true; showDone(it);
  } catch (e) { if (begun) try { E.encCancel(); } catch (x) { } $('exp').hidden = true; err(e.message || 'الفيديو ماكملش. جرّب تاني.'); $('mkErr').scrollIntoView({ block: 'center' }); }
};
let DN = null, COVER = ''; function showDone(it) { DN = it; if (it.thumb && !$('dnImg').src) $('dnImg').src = it.thumb; $('ytT').textContent = it.title; $('ytD').textContent = it.desc; $('dnWhere').textContent = 'اتحفظ في Movies/Toon'; $('done').scrollTop = 0; open_('done'); }
$('dnYt').onclick = () => { if (A) { A.copy(DN.title); toast('العنوان اتنسخ. الصقه في يوتيوب'); A.youtube(DN.uri, DN.title); } }; $('dnCover').onclick = () => { if (A) toast(A.saveCover(COVER.slice(23)) || 'الصورة اتحفظت في Pictures/Toon'); }; $('dnShare').onclick = () => A && A.share(DN.uri); $('dnOpen').onclick = () => A && A.view(DN.uri); document.querySelectorAll('[data-copy]').forEach(b => b.onclick = () => { const t = $(b.dataset.copy).textContent; A ? A.copy(t) : 0; toast('اتنسخ'); });
$('toHist').onclick = () => { hist(); open_('hist'); }; $('toSet').onclick = () => { $('key').value = ''; $('key').placeholder = A && A.hasKey() ? 'محفوظ. اكتب مفتاح جديد لو عايز تغيّره' : 'AIza…'; lang(); open_('set'); };
function hist() { const L = store.get('hist', []), b = $('hlist'); b.innerHTML = L.length ? '' : '<p class="empty">لسه مفيش أفلام. ارجع واختار شكل من المربعات.</p>'; L.forEach((it, i) => { const e = document.createElement('div'); e.className = 'hrow'; e.innerHTML = `<img alt="" src="${esc(it.thumb)}"><button class="t"><b>${esc(it.title)}</b><small>${esc(NAME[it.k] || '')} · ${new Date(it.at).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' })}</small></button><div><button class="chip">مشاركة</button><button class="chip">شيل من القايمة</button></div>`; const [t, s, x] = e.querySelectorAll('button'); t.onclick = () => openMake(it.k, it); s.onclick = () => A && A.share(it.uri); x.onclick = () => { const q = store.get('hist', []).filter(z => z.at !== it.at); store.set('hist', q); const y = $('hist').scrollTop; hist(); $('hist').scrollTop = y; }; b.appendChild(e); }); }
function lang() { const w = $('lang'), v = store.get('lang', 'ar'); w.innerHTML = ''; [['ar', 'عربي'], ['en', 'English']].forEach(([a, l]) => { const b = document.createElement('button'); b.className = 'chip' + (a === v ? ' on' : ''); b.textContent = l; b.onclick = () => { store.set('lang', a); lang(); }; w.appendChild(b); }); }
$('saveSet').onclick = () => { const v = $('key').value.trim(); if (v && A) A.setKey(v); $('key').value = ''; toast('اتحفظ'); goBack(); };
document.fonts.ready.then(() => 0); Promise.all(['Lalezar', 'Cairo', 'Changa'].map(f => document.fonts.load('40px ' + f, 'ابج A1'))).finally(() => { buildHome(); $('pp').innerHTML = IC.play; show(); document.body.dataset.ready = 1; });
