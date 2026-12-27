/* "Draw anything": Gemini writes the drawing code. It runs in a worker with no page, no network and no access to the app. */
const FREE_SAMPLES = [
  { idea: 'طيارة ورق بتجرّ سحابة وراها', title: 'الطيارة والسحابة', code: `const FRAMES = 180, TUG = 76;
const CUES = [{ f: 38, s: 'pop' }, { f: TUG, s: 'pluck' }];
function draw(g, f) {
  sky(g, 'day', f, 0);
  const pull = 420 * ease(f, TUG + 2, TUG + 60), kx = 470 + 330 * ease(f, 30, TUG) + pull * 0.35, ky = 900 - 190 * ease(f, 30, TUG) + Math.sin(f / 9) * 14 - pull * 0.6;
  const cx = 420 + pull * 0.5, cy = 1080 + Math.sin(f / 16) * 10 - pull * 0.55, tight = ease(f, TUG - 6, TUG);
  g.strokeStyle = '#ffffff'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx + 60, cy - 40); g.quadraticCurveTo((cx + kx) / 2, (cy + ky) / 2 + 210 * (1 - tight) + 80, kx, ky + 150); g.stroke();
  g.save(); g.translate(kx, ky); g.rotate(0.22 + Math.sin(f / 11) * 0.09);
  poly(g, [[0, -190], [140, -20], [0, 190], [-140, -20]], '#fe5c3d'); poly(g, [[0, -190], [140, -20], [0, -20]], '#ff8a5c'); poly(g, [[-140, -20], [0, -20], [0, 190]], '#d8432a');
  for (const k of [-1, 1]) circ(g, k * 44, -36, 15, '#2a2338'); g.strokeStyle = '#2a2338'; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 32, 0.4, 2.7); g.stroke();
  for (let i = 1; i < 6; i++) { const w = Math.sin(f / 6 - i * 0.7) * 20 * i / 3; poly(g, [[w - 26, 190 + i * 52 - 15], [w + 26, 190 + i * 52 + 15], [w + 26, 190 + i * 52 - 15], [w - 26, 190 + i * 52 + 15]], i % 2 ? '#ffd23f' : '#ffffff'); }
  g.restore();
  const st = f > TUG ? Math.sin(Math.min(1, (f - TUG) / 14) * Math.PI) * 0.16 : 0; g.save(); g.translate(cx, cy); g.scale(1 + st, 1 - st); cloud(g, 0, 0, 2.7, '#ffffff');
  const wide = f > TUG && f < TUG + 34 ? 1.5 : 1; for (const k of [-1, 1]) circ(g, 20 + k * 62, 0, 15 * wide, '#2a2338'); if (wide > 1) oval(g, 20, 56, 18, 24, '#2a2338'); else { g.strokeStyle = '#2a2338'; g.lineWidth = 9; g.beginPath(); g.arc(20, 26, 26, 0.4, 2.7); g.stroke(); }
  g.restore(); if (f > 126) textBox(g, 'يلا بينا!', 470, 1200, 800, 220, { size: 190, color: '#ffffff', stroke: '#2a2338', sw: 28, word: i => ({ s: Math.max(0.01, back((f - 126 - i * 4) / 10)) }) });
}` },
  { idea: 'صاروخ بيوصل القمر ويلاقي قطة نايمة', title: 'مفاجأة القمر', code: `const FRAMES = 200;
const CUES = [{ f: 10, s: 'charge' }, { f: 78, s: 'thud' }, { f: 112, s: 'boing' }, { f: 150, s: 'ding' }];
function draw(g, f) {
  placeBack(g, 'space', 'night', f < 78 ? (f - 78) * 3 : 0, f, 4);
  const y = f < 78 ? 1150 - 1500 * (1 - eOut(prog(f, 0, 78))) : 1150, sq = f >= 78 ? 1 - 0.18 * Math.exp(-(f - 78) / 5) : 1;
  g.save(); g.translate(300, y + 150); g.scale(2 - sq, sq); if (f < 78) { const fl = 90 + Math.sin(f * 1.7) * 26; poly(g, [[-38, 90], [38, 90], [0, 90 + fl * 1.6]], '#ff8a3d'); poly(g, [[-18, 90], [18, 90], [0, 90 + fl]], '#ffe27a'); } icon(g, 'rocket', 0, -100, 420); g.restore();
  toon(g, { kind: 'cat', act: f < 112 ? 'sleep' : f < 150 ? 'shock' : 'wave', f: f < 112 ? f : f < 150 ? f - 112 : f - 150, x: 740, y: 1350, s: 1, dir: -1 });
  if (f > 150) textBox(g, 'اتأخرت ليه؟', 640, 590, 760, 200, { size: 140, color: '#fff', stroke: '#2a2338', sw: 24, word: i => ({ s: Math.max(0.01, back((f - 152 - i * 4) / 9)) }) });
}` }];
Films.free = {
  async: true, fields: [], clean(P) { P.code = String(P.code || FREE_SAMPLES[0].code); return P; }, random(seed) { return { ...FREE_SAMPLES[seed % FREE_SAMPLES.length] }; },
  prompt(idea, ar) {
    return `You are a cartoon director and an expert JavaScript canvas animator. Make a complete 6 to 9 second vertical cartoon (1080 x 1920, 30 fps) of this idea: "${idea}".
Return ONLY JSON: {"title": short title, "yt_title": YouTube title, "yt_desc": 2 short lines different from the title, "code": the JavaScript}. Any text on screen must be in ${ar ? 'simple Egyptian Arabic' : 'English'}, few words.
The code must define exactly: const FRAMES = (180..270); const CUES = [{f: frame, s: one of 'pop','hit','big','boom','thud','ding','pluck','boing','jump','tick','win'}] on the main actions; function draw(g, f) { ... } where g is a CanvasRenderingContext2D and f the frame number 0..FRAMES-1.
Rules: every picture depends only on f. No Math.random, Date, timers, images, network, imports, async, DOM or new canvases. Balance every g.save() with g.restore(). Always cover the whole 1080x1920 frame first. Keep under 160 lines.
Direction: one clear character who wants something, something gets in the way, a surprising or funny ending readable without words. Wind-up before big actions, the contact in one frame, hold it 2 frames, then the reaction; heavy parts stop first and tails, hair, strings settle later; falls speed up, jumps slow at the top. Big simple shapes with dark outlines, filled colours, 2 or 3 depth layers. This is a YouTube Short: the app covers y above 280, y below 1250 and, from y 850 down, everything right of x 885. Keep all text and faces inside x 60..1000 for y 290..850 and inside x 60..880 for y 850..1240 (feet and ground may go lower). The first frame must already show the character and the problem: no title card, no slow fade in. Hold the ending for 20 frames, and let the last picture lead back into the first so the replay feels continuous.
Ready helpers you may call (already defined, do not redefine these names): W,H,GY(ground y=1300),TAU,clamp(v,a,b),lerp(a,b,t),prog(f,a,b) 0..1 linear,ease(f,a,b) smooth 0..1,eOut(t),eIn(t),back(t) overshoot,hash(n,s) fixed pseudo-random 0..1,mix(hex1,hex2,t),
circ(g,x,y,r,color), oval(g,x,y,rx,ry,color,rot), box(g,x,y,w,h,r,color), poly(g,[[x,y]..],color), line(g,[[x,y]..],color,width), star(g,x,y,rOuter,rInner,points,rot,color), vgrad(g,y0,y1,[colors]), cloud(g,x,y,scale,color), palm(g,x,groundY,scale,trunkColor,leafColor,sway),
sky(g,'day'|'sunset'|'night',f,cameraX), placeBack(g,place,time,cameraX,f,seed) full background with ground at GY, placeFront(g,place,time,cameraX,f,seed), place = ${PLACES.join('|')},
toon(g,{kind,act,f,x,y,s,dir,talk,icon}) a finished character about 580 px tall at s=1 standing at y; kind = ${CAST_NAMES.join('|')}; act = ${ACTS.join('|')}; pass f counted from the start of the act; dir 1 faces right, -1 left,
icon(g,name,x,y,size) name = ${ICON_NAMES.join('|')},
textBox(g,text,x,y,maxW,maxH,{size,color,stroke,sw,word:(i)=>({s:scale,a:alpha})}).
Draw things the helpers do not have yourself, with paths, in the same style: outline #2a2338 about 9 px. Check the code for syntax errors before answering.`;
  }
};
let _lib = null;
async function freeFilm(P) {
  if (!_lib) { const t = async u => (await fetch(u)).text(), b = async u => (await fetch(u)).arrayBuffer(); _lib = { src: await t('core.js') + '\n' + await t('world.js'), fonts: { Lalezar: await b('fonts/Lalezar-Regular.ttf'), Changa: await b('fonts/Changa.ttf'), Cairo: await b('fonts/Cairo.ttf') } }; }
  const harness = `;self.fetch=self.XMLHttpRequest=self.WebSocket=self.importScripts=self.indexedDB=undefined;let _c=null,_g=null;
self.onmessage=async e=>{const m=e.data;try{if(m.fonts){for(const k in m.fonts){const F=new FontFace(k,m.fonts[k]);await F.load();self.fonts.add(F);}postMessage({id:m.id,frames:Math.max(30,Math.min(600,Math.round(FRAMES)||180)),cues:(typeof CUES!=='undefined'&&Array.isArray(CUES)?CUES:[]).slice(0,40).map(c=>({f:+c.f||0,s:String(c.s),v:.8}))});return;}
if(!_c||_c.width!==m.w){_c=new OffscreenCanvas(m.w,m.h);_g=_c.getContext('2d');}_g.reset?_g.reset():0;_g.setTransform(m.w/1080,0,0,m.h/1920,0,0);_g.globalAlpha=1;_g.globalCompositeOperation='source-over';_g.save();draw(_g,m.f);const b=_c.transferToImageBitmap();_c=null;postMessage({id:m.id,b},[b]);}catch(x){postMessage({id:m.id,err:String(x&&x.message||x)});}};`;
  const url = URL.createObjectURL(new Blob([_lib.src, '\n{', '\n', P.code, '\n', harness, '\n}'], { type: 'text/javascript' })), w = new Worker(url); let n = 0; const wait = new Map();
  w.onmessage = e => { const q = wait.get(e.data.id); if (q) { wait.delete(e.data.id); e.data.err ? q[1](new Error(e.data.err)) : q[0](e.data); } };
  const fail = m => { for (const q of wait.values()) q[1](new Error(m)); wait.clear(); }; w.onerror = e => { e.preventDefault && e.preventDefault(); fail(e.message || 'syntax error'); };
  const ask = (m, ms) => new Promise((ok, no) => { const id = ++n, t = setTimeout(() => { wait.delete(id); w.terminate(); no(new Error('too slow')); }, ms); wait.set(id, [v => { clearTimeout(t); ok(v); }, v => { clearTimeout(t); no(v); }]); w.postMessage({ ...m, id }); });
  let info; try { info = await ask({ fonts: _lib.fonts }, 9000); for (const u of [0, 0.3, 0.6, 0.97]) (await ask({ f: Math.floor(info.frames * u), w: 270, h: 480 }, 6000)).b.close(); } catch (e) { w.terminate(); URL.revokeObjectURL(url); throw e; }
  URL.revokeObjectURL(url); let bmp = null;
  return { frames: info.frames, cues: info.cues, title: P.title || P.idea || '', thumb: Math.floor(info.frames * 0.6), async prep(f, wpx) { const r = await ask({ f, w: wpx, h: Math.round(wpx * 16 / 9) }, 8000); if (bmp) bmp.close(); bmp = r.b; }, draw(g) { if (bmp) g.drawImage(bmp, 0, 0, W, H); }, stop() { w.terminate(); if (bmp) { bmp.close(); bmp = null; } } };
}
