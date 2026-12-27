/* A cartoon story: shots with a place, an action and a line of dialogue. Also the shadow-play look. */
const PL_AR = [['city', 'شارع'], ['desert', 'الأهرامات'], ['forest', 'غابة'], ['sea', 'بحر'], ['room', 'أوضة'], ['space', 'فضا']];
const ACT_AR = [['stand', 'واقف'], ['walk', 'ماشي'], ['run', 'بيجري'], ['jump', 'بينط'], ['wave', 'بيسلّم'], ['think', 'بيفكر'], ['shock', 'اتخض'], ['sad', 'زعلان'], ['laugh', 'بيضحك'], ['point', 'بيشاور'], ['dance', 'بيرقص'], ['sleep', 'نايم'], ['fall', 'وقع'], ['hold', 'ماسك'], ['angry', 'متضايق']];
const CAST_AR = [['boy', 'ولد'], ['girl', 'بنت'], ['man', 'راجل'], ['woman', 'ست'], ['cat', 'قطة'], ['dog', 'كلب'], ['robot', 'روبوت']];
const S_ = (who, act, say, prop = '', other = '', place = '') => ({ who, act, say, prop, other, place });
const STORIES = [
  { title: 'آخر ساندوتش', c1: 'cat', c2: 'dog', place: 'room', time: 'sunset', shots: [S_(1, 'walk', 'ريحة أكل!'), S_(1, 'shock', 'آخر ساندوتش في البيت!', 'food'), S_(2, 'run', 'استنى! ده بتاعي'), S_(1, 'think', 'نقسمه بالنص؟', 'food', 'angry'), S_(2, 'laugh', 'ماشي يا صاحبي', 'heart', 'dance')] },
  { title: 'الروبوت والنوم', c1: 'robot', c2: 'boy', place: 'room', time: 'night', shots: [S_(1, 'stand', 'أنا مش بنام أبداً'), S_(2, 'laugh', 'جرّب مرة واحدة بس', 'bed'), S_(1, 'think', 'أغمّض عيني؟ وبعدين؟', 'question'), S_(1, 'sleep', ''), S_(2, 'shock', 'ده بيشخّر!', '', 'sleep')] },
  { title: 'الكنز', c1: 'boy', c2: 'girl', place: 'desert', time: 'day', shots: [S_(1, 'walk', 'الخريطة بتقول هنا'), S_(2, 'point', 'فيه حاجة بتلمع!', 'star', 'shock'), S_(1, 'run', 'بقينا أغنياء!'), S_(1, 'hold', 'ده كتاب؟!', 'book', 'think'), S_(2, 'jump', 'ده أحسن كنز', 'heart', 'laugh')] },
  { title: 'المنبه', c1: 'man', c2: 'cat', place: 'room', time: 'day', shots: [S_(1, 'sleep', '', 'alarm'), S_(1, 'shock', 'اتأخرت على الشغل!', 'alarm'), S_(1, 'run', 'المفاتيح فين؟ الشنطة فين؟', '', '', 'city'), S_(2, 'think', 'يا ترى أقوله إنها الجمعة؟', 'question'), S_(1, 'fall', 'النهارده إجازة...', '', 'laugh', 'city')] },
  { title: 'أول خطوة', c1: 'girl', c2: 'dog', place: 'forest', time: 'day', shots: [S_(1, 'sad', 'الطريق طويل أوي'), S_(2, 'jump', 'أنا معاكي', 'heart', 'sad'), S_(1, 'think', 'طيب... خطوة واحدة بس'), S_(1, 'walk', 'وكمان خطوة', '', 'walk'), S_(1, 'dance', 'وصلنا!', 'trophy', 'dance', 'sea')] },
  { title: 'رسالة من القمر', c1: 'robot', c2: 'cat', place: 'space', time: 'night', shots: [S_(1, 'walk', 'فيه حد هنا؟'), S_(2, 'wave', 'ميااو', '', 'shock'), S_(1, 'think', 'قطة على القمر؟', 'question', 'stand'), S_(2, 'point', 'عندك سمك؟', 'fish', 'think'), S_(1, 'laugh', 'أول صديق ليا هنا', 'heart', 'dance')] }
];
function storyShots(P) { let t = 34; return P.shots.map((s, i) => { const d = Math.round(Math.max(readTime(s.say), ['sleep', 'fall', 'dance'].includes(s.act) ? 2.4 : 1.9) * FPS) + (i === P.shots.length - 1 ? 26 : 0), o = { ...s, a: t, d, place: s.place || P.place }; t += d; return o; }); }
function storyMake(P, seed, sh) {
  const L = storyShots(P), last = L[L.length - 1], frames = last.a + last.d, cues = [{ f: 4, s: 'pop', v: 0.7 }];
  for (const s of L) { if (s.say) cues.push({ f: s.a + 9, s: 'pop', v: 0.6 }); if (s.act === 'shock') cues.push({ f: s.a + 3, s: 'boing', v: 0.7 }); if (s.act === 'fall') cues.push({ f: s.a + 13, s: 'thud', v: 0.9 }); if (s.act === 'jump') cues.push({ f: s.a + 7, s: 'jump', v: 0.5 }); if (s.prop) cues.push({ f: s.a + 16, s: 'ding', v: 0.5 }); }
  return {
    frames, cues, title: P.title, thumb: L[Math.min(1, L.length - 1)].a + 30,
    draw(g, f) {
      if (f < 34 + 8) storyTitle(g, f, P, sh);
      if (f >= 34) {
        const s = L.find(q => f < q.a + q.d) || last, i = L.indexOf(s), t = f - s.a, first = i === 0, cut = first || (L[i - 1].place !== s.place), n = first ? 1 : cut ? ease(t, 0, 9) : 1;
        if (cut && !first && t < 9) storyShot(g, f, L[i - 1], L[i - 1].d - 1 + t, P, seed, sh, i - 1);
        g.save(); if (first && t < 10) { g.beginPath(); g.arc(W / 2, 900, 1150 * ease(t, 0, 10), 0, TAU); g.clip(); } else if (cut && n < 1) { g.beginPath(); g.arc(W / 2, 1000, 1200 * n, 0, TAU); g.clip(); } storyShot(g, f, s, t, P, seed, sh, i); g.restore();
      }
    }
  };
}
function storyTitle(g, f, P, sh) {
  placeBack(g, P.shots[0].place || P.place, sh ? 'sunset' : P.time, 0, f, 3, sh); g.fillStyle = sh ? 'rgba(10,8,28,.25)' : 'rgba(20,14,40,.28)'; g.fillRect(0, 0, W, H);
  toon(g, { kind: P.c1, act: 'wave', f, x: P.c2 ? 330 : 540, y: GY + 60, s: 1.1, dir: 1, sh }); if (P.c2) toon(g, { kind: P.c2, act: 'stand', mood: 'happy', f: f + 20, x: 770, y: GY + 60, s: 1.1, dir: -1, sh });
  textBox(g, P.title || '', W / 2, 520, 930, 440, { size: 210, color: '#fff', stroke: sh ? '#0b0a1c' : '#2a2338', sw: 32, word: i => ({ s: Math.max(0.01, back((f - i * 4) / 10)) }) });
}
function storyShot(g, f, s, t, P, seed, sh, idx) {
  const time = P.time, mv = s.act === 'walk' || s.act === 'run', main = s.who === 2 && P.c2 ? P.c2 : P.c1, oth = s.who === 2 ? P.c1 : P.c2, two = !!(s.other && oth), dir = s.who === 2 && two ? -1 : 1, sp = s.act === 'run' ? 11 : 5, otherMv = s.other === 'walk' || s.other === 'run';
  const cam = idx * 700 + (mv ? t * sp * dir : ease(t, 0, s.d) * 100), zoom = 1.02 + 0.07 * ease(t, 0, s.d) + (s.act === 'shock' ? 0.12 * eOut(clamp((t - 2) / 5)) : 0), sc = two ? 1.12 : 1.34, base = GY + 90;
  let x = two ? (dir > 0 ? 320 : 760) : 540, ox = two ? (dir > 0 ? 785 : 295) : 0; if (mv) x += dir * (-520 * (1 - eOut(clamp(t / 16)))) * (idx % 2 || P.shots[idx - 1] ? 1 : 1);
  const down = s.act === 'fall'; if (down) x += dir * (two ? 330 : 230);
  g.save(); g.translate(W / 2, base - 480); g.scale(zoom, zoom); g.translate(-W / 2, -(base - 480)); placeBack(g, s.place, time, cam, f, 5 + (seed % 60), sh);
  if (two) toon(g, { kind: oth, act: s.other, f: t + 7, x: ox, y: base - 26, s: sc * 0.97, dir: otherMv && mv ? dir : -dir, sh });
  const pt = clamp((t - 14) / 10), py = base - 560 * sc;
  if (s.prop && s.act !== 'hold') { const px = two ? W / 2 : x + dir * 300, yy = two ? base - 360 : base - 420, sz = (two ? 170 : 210) * back(pt); if (pt > 0) { if (!sh) circ(g, px, yy + Math.sin(f / 11) * 10, sz * 0.74, 'rgba(255,255,255,.82)'); icon(g, s.prop, px, yy + Math.sin(f / 11) * 10, sz, 1, sh ? { mono: '#ffe9b8', mono2: '#3a2140' } : {}); } }
  toon(g, { kind: main, act: s.act, f: t, x, y: base + (down && two ? 110 : 0), s: sc, dir, talk: !!s.say && t > 8 && t < s.d - 14, sh, icon: s.prop });
  placeFront(g, s.place, time, cam, f, 5 + (seed % 60), sh); g.restore();
  if (s.say) bubble(g, s.say, clamp(x, 330, 750), Math.max(s.act === 'jump' ? 480 : 600, py - 40 - (two ? 40 : 0) - (s.act === 'jump' ? 235 : s.act === 'shock' ? 40 : 0)), t - 7, x, sh);
}
function bubble(g, text, cx, bottom, t, tailX, sh) {
  if (t < 0) return; const m = textBox(g, text, 0, 0, 760, 300, { size: 84, font: 'Lalezar', measure: true }), w = Math.max(260, m.w + 120), h = m.h + 74, s = back(t / 8); cx = clamp(cx, w / 2 + 50, W - w / 2 - 50); const cy = bottom - h / 2 - 60; tailX = clamp(tailX, cx - w / 2 + 90, cx + w / 2 - 90);
  g.save(); g.translate(tailX, bottom); g.scale(s, s); g.translate(-tailX, -bottom); const ink = sh ? '#0b0a1c' : '#2a2338'; g.lineJoin = 'round';
  const shape = () => { rr(g, cx - w / 2, cy - h / 2, w, h, 56); g.moveTo(tailX - 40, cy + h / 2 - 6); g.quadraticCurveTo(tailX - 10, cy + h / 2 + 40, tailX + 4, bottom + 4); g.quadraticCurveTo(tailX + 34, cy + h / 2 + 30, tailX + 36, cy + h / 2 - 6); };
  shape(); g.strokeStyle = ink; g.lineWidth = 20; g.stroke(); shape(); g.fillStyle = '#fffdf6'; g.fill();
  textBox(g, text, cx, cy, 760, 300, { size: 84, font: 'Lalezar', color: ink, word: i => { const q = (t - 4 - i * 3) / 5; return { a: q < 0 ? 0 : 1, s: 0.6 + 0.4 * back(q) }; } }); g.restore();
}
const storyFields = [{ k: 'title', t: 'text', l: 'اسم القصة', max: 40 }, { k: 'c1', t: 'chips', l: 'البطل', o: CAST_AR }, { k: 'c2', t: 'chips', l: 'معاه مين؟', o: [['', 'لوحده'], ...CAST_AR] }, { k: 'place', t: 'chips', l: 'المكان', o: PL_AR }, { k: 'time', t: 'chips', l: 'الوقت', o: [['day', 'نهار'], ['sunset', 'غروب'], ['night', 'ليل']] }, { k: 'shots', t: 'shots', l: 'المشاهد' }];
const storyAsk = `A six-to-eight-shot cartoon with a clear want, an obstacle and a surprising or warm ending that can be seen without a caption. JSON: {"title": max 4 words, "c1": one of ${CAST_NAMES.join('|')}, "c2": same list or "", "place": one of city|desert|forest|sea|room|space, "time": day|sunset|night, "shots": 5 to 8 of {"who": 1 or 2 (who acts and talks), "act": one of ${ACTS.join('|')}, "say": the line, max 7 words, may be "", "prop": "" or one of ${ICON_NAMES.join('|')}, "other": "" to hide the second character or an act for them, "place": "" to stay or a new place}}. Each shot must show something different happening.`;
const storyClean = P => { const ok = (v, a, d) => a.includes(v) ? v : d, pl = PL_AR.map(p => p[0]); P.c1 = ok(P.c1, CAST_NAMES, 'boy'); P.c2 = ok(P.c2, CAST_NAMES, ''); P.place = ok(P.place, pl, 'city'); P.time = ok(P.time, ['day', 'sunset', 'night'], 'day'); P.shots = (Array.isArray(P.shots) ? P.shots : []).slice(0, 10).map(s => ({ who: +s.who === 2 && P.c2 ? 2 : 1, act: ok(s.act, ACTS, 'stand'), say: String(s.say || '').slice(0, 90), prop: ok(s.prop, ICON_NAMES, ''), other: P.c2 ? ok(s.other, ACTS, '') : '', place: ok(s.place, pl, '') })); if (!P.shots.length) P.shots = [S_(1, 'wave', 'أهلاً!')]; return P; };
Films.story = { fields: storyFields, ask: storyAsk, clean: storyClean, random(seed) { const r = rng(seed); return JSON.parse(JSON.stringify(pickR(r, STORIES))); }, make: (P, s) => storyMake(P, s, false) };
Films.shadow = { fields: storyFields.filter(f => f.k !== 'time'), ask: storyAsk + ' The whole film is a black shadow play against a sunset, so keep it poetic and calm. Use time "sunset".', clean: P => { P = storyClean(P); if (P.time === 'day') P.time = 'sunset'; if (P.place === 'room') P.place = 'forest'; P.shots.forEach(s => { if (s.place === 'room') s.place = ''; }); return P; },
  random(seed) { const r = rng(seed), P = pickR(r, [
    { title: 'الطريق', c1: 'man', c2: 'dog', place: 'desert', time: 'sunset', shots: [S_(1, 'walk', 'مشيت كتير لوحدي'), S_(1, 'sad', 'وقلت خلاص تعبت'), S_(2, 'run', ''), S_(1, 'laugh', 'لقيت رفيق', 'heart', 'jump'), S_(1, 'walk', 'الطريق بقى أقصر', '', 'walk')] },
    { title: 'رسالة للبحر', c1: 'girl', c2: '', place: 'sea', time: 'sunset', shots: [S_(1, 'stand', 'يا بحر، عندي سؤال'), S_(1, 'think', 'ليه الموج بيرجع تاني؟', 'question'), S_(1, 'sad', 'مهما بعد...'), S_(1, 'shock', 'عشان بيحب الشط', 'heart'), S_(1, 'dance', '')] },
    { title: 'نجمة', c1: 'boy', c2: 'robot', place: 'forest', time: 'night', shots: [S_(1, 'point', 'عايز النجمة دي', 'star'), S_(1, 'jump', 'قرّبت!'), S_(1, 'fall', ''), S_(2, 'walk', 'تعالى نجرب سوا', '', 'stand'), S_(2, 'hold', 'اتفضل', 'star', 'laugh')] }]); return JSON.parse(JSON.stringify(P)); }, make: (P, s) => storyMake(P, s, true) };
