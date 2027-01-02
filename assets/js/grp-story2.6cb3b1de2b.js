(function(root){
'use strict';
const BEATS = {
  3: {size:'small', fx:'dry', lines:[
    ['mouse', "Bridge here, says my map. Lovely bridge. Shame about the river."],
    ['traveller', "Keep the map, friend. Somebody may bring the river back."],
  ]},
  6: {size:'small', fx:'dry', v:'pad', lines:[
    ['frog', "My lily pad's been on dry ground since spring. It's not a pad now. It's a mat."],
  ]},
  7: {size:'big', fx:'flies', bg:'tentative/bg-m8', short:[1, 2], lines:[
    ['shieldback', "Parley, Warlord. Give us back our river, and we go home."],
    ['vesper', "Your river? We came to ask you for ours."],
    ['shieldback', "You haven't got it?", 'ask'],
    ['vesper', "Do I look like I have a river on me?"],
    ['traveller', "Two armies, one war, and nobody has the river."],
    ['traveller', "So who does? Walk with me, friend. Let's go and find it."],
  ]},
  9: {size:'small', fx:'echo', v:'plain', bg:'tentative/bg-m4', lines:[
    ['mole', "I'm not lost! I'm following the water. The water may be lost."],
  ]},
  12: {size:'small', lines:[
    ['heron', "Thirty years I've stood in this river. Now I'm just standing."],
    ['traveller', "It suits you."],
  ]},
  14: {size:'big', fx:'algae', bg:'tentative/bg-m2', short:[1, 4], lines:[
    ['swiftpaw', "This is where our river meets the sea. Met. It stopped coming."],
    ['vesper', "Nobody dammed it. I've flown every mile. It just turned off the road."],
    ['swiftpaw', "The Marshal ordered me to guard the river. I can't guard a ditch."],
    ['vesper', "Then we follow it. You walk, I fly, and nobody tells my Matriarch."],
    ['swiftpaw', "So it's a truce?"],
    ['vesper', "It's a walk. In the same direction. Don't make it strange."],
  ]},
  15: {size:'small', fx:'fire', v:'soup', bg:'tentative/bg-mb', lines:[
    ['traveller', "An otter and a hummingbird went by, arguing about soup. Best news in years."],
  ]},
  18: {size:'small', fx:'rain', bg:'tentative/bg-my', lines:[
    ['aurelia', "Have you seen my Warlord? Small, crimson, furious. Left a note: 'Walking.'"],
    ['traveller', "A hummingbird, walking? Now I'm worried too."],
  ]},
  21: {size:'big', fx:'lantern', bg:'tentative/bg-mt', short:[2, 5], lines:[
    ['shieldback', "Captain Swiftpaw. You left your post. With a hummingbird."],
    ['swiftpaw', "Marshal, the post left first. Look down. You're standing in our river."],
    ['wandering-mage', "Dry as a biscuit, under all this snow! [fire spirit: I didn't do it.]"],
    ['vesper', "Arrest us or help us look, Marshal. My feet hurt. I'm not built for this."],
    ['shieldback', "A truce, then. Until we find it. Nobody salute, this is embarrassing."],
  ]},
  24: {size:'small', fx:'bridge', bg:'tentative/bg-mbs', lines:[
    ['mouse', "Truce letters! First ones I've ever carried. I had to look up the spelling."],
  ]},
  27: {size:'small', lines:[
    ['beetle', "Oh, they've heard about the truce. They're just finishing the argument."],
  ]},
  28: {size:'big', fx:'sand', bg:'tentative/bg-mpc', short:[1, 4], lines:[
    ['whisper', "Old paint. Older than the tribes. Look: a river, and everyone following it."],
    ['swiftpaw', "Otters and birds, side by side. That one's even sharing a fish."],
    ['wandering-mage', "So it has wandered off before! And where does the painted river go?"],
    ['whisper', "Into the sun. Then the paint stops.", 'whisper'],
    ['swiftpaw', "Because the picture was finished? Or because they were?"],
    ['wandering-mage', "I do love a cliffhanger! [fire spirit: We are on a cliff.]"],
  ]},
  30: {size:'small', lines:[
    ['peddler', "Water? In the Tar Pits? I can do you tar. Tar's nearly water. Slower."],
  ]},
  33: {size:'small', fx:'algae', v:'deep', bg:'tentative/bg-mkf', lines:[
    ['otternarian', "The fish are holding a meeting about the river. It's mostly bubbles."],
  ]},
  35: {size:'big', fx:'echo', bg:'tentative/bg-msf', short:[1, 3], lines:[
    ['swiftpaw', "Quiet. Hear it? Down there, in the dark. That's our river!", 'whisper'],
    ['vesper', "It went underground? I walked all this way, and it was under us?"],
    ['wandering-mage', "Look, old bones in the wall! Fish, hundreds of them, all facing one way."],
    ['vesper', "The way the water's going."],
    ['wandering-mage', "They followed it too, long ago. Not one of them turned round."],
    ['swiftpaw', "Then we go and see why. Carefully. Vesper, I'll explain 'carefully'."],
  ]},
  36: {size:'small', fx:'build', bg:'tentative/bg-mbk', lines:[
    ['mole', "Lost again! But my feet are wet, so I'm lost in the right direction."],
  ]},
  39: {size:'small', fx:'quake', bg:'tentative/bg-m3', lines:[
    ['aurelia', "Marshal, your otters are teaching my chicks to swim."],
    ['shieldback', "Your chicks are teaching my otters to sing. We are both losing."],
  ]},
  42: {size:'big', fx:'fire', bg:'battlefields/m24', short:[1, 5], lines:[
    ['swiftpaw', "The Magnate's ledger. One letter, sold twice: 'They stole your river.'"],
    ['aurelia', "We paid for that letter in gold."],
    ['shieldback', "We paid for it in otters.", 'sad'],
    ['aurelia', "And we in birds.", 'sad'],
    ['shieldback', "Strike the standards. The war is over. It never had a reason."],
    ['wandering-mage', "He sold the lie. He never knew where the water went. So, who does?"],
  ]},
  45: {size:'small', fx:'lantern', v:'plain', bg:'tentative/bg-mt', lines:[
    ['wandering-mage', "No jokes today. The land is getting its breath back. [fire spirit: Shh.]", 'whisper'],
  ]},
  48: {size:'small', fx:'sand', v:'plain', bg:'tentative/bg-md', lines:[
    ['mole', "I've been lost beside every river there is. Now they all bend one way."],
    ['traveller', "To the desert. Nothing's for sale out there, friend. So why go?"],
  ]},
  49: {size:'big', fx:'comet', bg:'scenes/river-bg', short:[3, 6], lines:[
    ['traveller', "Evening, cat. Still carrying that fire?"],
    ['wandering-mage', "Evening, Traveller. Still carrying everything else?"],
    ['swiftpaw', "Stop. Look at the river. It's running up the hill."],
    ['vesper', "Water doesn't run up hills."],
    ['wandering-mage', "No. It doesn't. [fire spirit: I'd like to go home.]", 'whisper'],
    ['traveller', "And that light over the desert? That's not the moon. The moon's behind us."],
  ]},
};
function lines(n, short){
  const b = BEATS[n], all = b.lines.map(([who, text, mood], n)=> ({who, mood, text, n}));
  return short && b.short ? b.short.map(i=> all[i - 1]).filter(Boolean) : all;
}
const toyName = n=> BEATS[n].fx ? TX('ui.sfx-' + (BEATS[n].v === 'soup' ? 'soup' : BEATS[n].fx)) : '';
async function stage(n, short, ok){
  const bg = BEATS[n].bg && artUrl(BEATS[n].bg), ls = storyStageLines(lines(n, short)); if(!ls.length || !root.StoryUI) return null;
  const im = bg ? new Image() : null; if(im) im.src = bg;
  await Promise.race([Promise.all([StoryUI.prefetch(ls), im && im.decode().catch(()=>{})]), sleep(1500)]);
  if(!ok()) return null;
  return StoryUI.stage(ls, {kind:'story', bg, mul: dialogueSpeedMul(), readMs: dialogueReadMs, label: TX('ui.story1stage-label'), skipLabel: TX('ui.story1stage-skip'), fx: BEATS[n].fx, fxV: BEATS[n].v, fxLabel: toyName(n), fxLines: BEATS[n].lines.length});
}
async function play(n, ok){
  if(storyTwoKind(n) === 'big'){ const r = await stage(n, storyScenesMode() === 'short', ok); return !!(r && r.shown && !r.dismissed); }
  const id = 's2:' + n, ls = lines(n); if(!ls.length || !ok()) return false;
  DIALOGUES[id] = {lines: ls}; const b = BEATS[n]; let pic = null;
  const onLine = (i, dock)=>{ if(!pic && b.fx && root.StoryFx) pic = StoryFx.card(dock, b.fx, {bg: b.bg && artUrl(b.bg), v: b.v, label: toyName(n), lines: ls.length}); if(pic) pic.cue(i, ls.length); };
  const r = await playDialogue(id, {force:true, onLine}), whole = !!(r && !r.interrupted); if(pic) pic.close(!whole); return whole;
}
function shelf(body){
  const fl = loadDialogueFlags(), ns = Object.keys(BEATS).filter(n=> fl['s2:' + n]); if(!ns.length || !body || !body.isConnected || codexSubTab !== 'maps' || document.getElementById('s2Shelf')) return;
  const name = n=> (CONQUEST_MAPS.find(m=> m.id === mapIdAt(+n)) || {}).name || '';
  body.insertAdjacentHTML('beforeend', `<div class="panel" id="s2Shelf"><h2>${escapeHtml(TX('ui.s2-sofar'))}</h2><p class="panel-sub">${escapeHtml(TX('ui.s2-tip'))}</p><div class="s2-row">${ns.map(n=>
    `<button type="button" class="btn small${storyTwoKind(+n) === 'big' ? ' primary' : ''}" data-s2="${n}">${n} · ${escapeHtml(name(n))}</button>`).join('')}</div></div>`);
  document.getElementById('s2Shelf').addEventListener('click', e=>{ const b = e.target.closest('[data-s2]'); if(b) stage(+b.dataset.s2, false, ()=> currentTab === 'codex' && b.isConnected && !storyWindowUp()); });
}
root.BramblewoodStory2 = {BEATS, lines, stage, play, shelf};
})(window);
(function(root){
'use strict';
const Q = 2, TAU = Math.PI*2, clamp = (v, a, b)=> v < a ? a : v > b ? b : v, lerp = (a, b, t)=> a + (b - a)*t, ease = t=>{ t = clamp(t, 0, 1); return t*t*(3 - 2*t); };
const rnd = (a, b)=> a + Math.random()*(b - a), pick = a=> a[Math.random()*a.length | 0];
const often = (p, dt)=> Math.random() < p*dt*30;
const canvas = (w, h)=>{ const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const call = (f, ...a)=>{ try{ return f && f(...a); }catch(e){ if(root.__fxDebug) console.error(e); } };
const LV = ['none', 'low', 'med', 'high'];
function level(){ if(S.forceLevel) return S.forceLevel; try{ if(typeof fxLevel === 'function') return fxLevel(); }catch(e){} return 'high'; }
function still(){ if(level() === 'none') return true; try{ return !!matchMedia('(prefers-reduced-motion: reduce)').matches && !S.forceLevel; }catch(e){ return false; } }
function seeded(n){ let s = n || 7; return ()=>{ s = (s*16807) % 2147483647; return (s - 1)/2147483646; }; }
const hash = (x, y)=>{ const n = Math.sin(x*127.1 + y*311.7)*43758.5453; return n - Math.floor(n); };
function vnoise(x, y){ const xi = Math.floor(x), yi = Math.floor(y), u = ease(x - xi), v = ease(y - yi); return lerp(lerp(hash(xi, yi), hash(xi + 1, yi), u), lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v); }
function noiseRow(y){ const yi = Math.floor(y), v = ease(y - yi); let at = null, a = 0, b = 0; return x=>{ const xi = Math.floor(x); if(xi !== at){ at = xi; a = lerp(hash(xi, yi), hash(xi, yi + 1), v); b = lerp(hash(xi + 1, yi), hash(xi + 1, yi + 1), v); } return lerp(a, b, ease(x - xi)); }; }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v=> (v + .5)/16);
function paint(w, h, fn){ const c = canvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
  for(let y = 0, i = 0; y < h; y++) for(let x = 0; x < w; x++, i += 4){ const p = fn(x, y, BAYER[(y & 3)*4 + (x & 3)]); if(!p) continue; d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = p[3] == null ? 255 : p[3]; }
  g.putImageData(im, 0, 0); return c; }
function ramp(stops, steps){ return (t, di)=>{ let k = clamp(t, 0, .9999)*steps; k = Math.floor(k) + (k % 1 > di ? 1 : 0); const u = clamp(k/steps, 0, 1)*(stops.length - 1), i = Math.min(stops.length - 2, Math.floor(u)), f = u - i, a = stops[i], b = stops[i + 1]; return [lerp(a[0], b[0], f) | 0, lerp(a[1], b[1], f) | 0, lerp(a[2], b[2], f) | 0]; }; }
function sprite(rows, pal){ const c = canvas(Math.max(...rows.map(r=> r.length)), rows.length), g = c.getContext('2d'); rows.forEach((r, y)=>{ for(let x = 0; x < r.length; x++){ const k = pal[r[x]]; if(k){ g.fillStyle = k; g.fillRect(x, y, 1, 1); } } }); return c; }
const GLOW = new Map();
function glowPic(rgb){ if(!GLOW.has(rgb)){ const n = 64, c = canvas(n, n), g = c.getContext('2d'), r = g.createRadialGradient(n/2, n/2, 0, n/2, n/2, n/2); [[0, 1], [.14, .8], [.3, .46], [.5, .2], [.75, .06], [1, 0]].forEach(([p, a])=> r.addColorStop(p, `rgba(${rgb},${a})`)); g.fillStyle = r; g.fillRect(0, 0, n, n); GLOW.set(rgb, c); } return GLOW.get(rgb); }
let VL = -1e9, VR = 1e9; const view = v=>{ VL = v ? v.x : -1e9; VR = v ? v.x + v.w : 1e9; };
function glow(g, x, y, r, rgb, a){ if(a <= 0 || r <= 0 || x + r < VL || x - r > VR) return; const o = g.globalAlpha; g.globalAlpha = o*Math.min(1, a); g.imageSmoothingEnabled = true; g.drawImage(glowPic(rgb), x - r, y - r, r*2, r*2); g.imageSmoothingEnabled = false; g.globalAlpha = o; }
const dot = (g, x, y, s, c, a)=>{ if(x + s + .5 < VL || x - .5 > VR) return; if(a != null){ if(a <= 0) return; g.globalAlpha = Math.min(1, a); } g.fillStyle = c; g.fillRect(Math.round(x*Q)/Q, Math.round(y*Q)/Q, s, s); if(a != null) g.globalAlpha = 1; };
const bar = (g, x, y, w, h, c, a)=>{ if(x + w + .5 < VL || x - .5 > VR) return; if(a != null){ if(a <= 0) return; g.globalAlpha = Math.min(1, a); } g.fillStyle = c; g.fillRect(Math.round(x*Q)/Q, Math.round(y*Q)/Q, w, h); if(a != null) g.globalAlpha = 1; };
const rgbOf = new Map(), rgb = c=>{ let v = rgbOf.get(c); if(!v) rgbOf.set(c, v = [1, 3, 5].map(i=> parseInt(c.slice(i, i + 2), 16))); return v; };
function inkSheet(k, y0, y1){ const c = canvas(1, (y1 - y0)*Q), x = c.getContext('2d', {willReadFrequently: true}); let im = null, d = null, all = null, W = 0, X0 = 0; const H = c.height;
  return {begin(){ const w = Math.ceil(k.vis.w*Q); X0 = Math.round(k.vis.x*Q); if(w !== W || !im){ W = c.width = w; im = x.createImageData(W, H); d = im.data; all = new Uint32Array(d.buffer); } else all.fill(0); },
    rect(px, py, w, h, col, a){ if(a <= 0) return; if(a > 1) a = 1; const ax = Math.round(px*Q) - X0, ay = Math.round(py*Q) - y0*Q, bx = Math.min(W, ax + Math.max(1, Math.round(w*Q))), by = Math.min(H, ay + Math.max(1, Math.round(h*Q))), v = rgb(col);
      for(let j = Math.max(0, ay); j < by; j++) for(let i = Math.max(0, ax), q = (j*W + i)*4; i < bx; i++, q += 4){ const o = d[q + 3]/255, n = a + o*(1 - a), f = a/n; d[q] += (v[0] - d[q])*f; d[q + 1] += (v[1] - d[q + 1])*f; d[q + 2] += (v[2] - d[q + 2])*f; d[q + 3] = n*255; } },
    end(g){ x.putImageData(im, 0, 0); g.drawImage(c, X0/Q, y0, W/Q, H/Q); }}; }
function pool(k){ const L = []; let odd = 0; return {L, add(p){ if(k.few && (odd ^= 1)) return; if(L.length < 220) L.push(Object.assign({t: 0, life: 1, vx: 0, vy: 0, ay: 0, s: 1, c: '#fff', a: 1, drag: 0}, p)); }, step(g, dt){ for(let i = L.length - 1; i >= 0; i--){ const p = L[i]; p.t += dt; if(p.t >= p.life){ L.splice(i, 1); continue; } if(p.t < 0) continue;
  p.vy += p.ay*dt; if(p.drag){ const k = Math.exp(-p.drag*dt); p.vx *= k; p.vy *= k; } p.x += p.vx*dt + (p.sway ? Math.sin(p.t*p.sway + p.x)*dt*6 : 0); p.y += p.vy*dt; if(p.floor != null && p.y > p.floor){ p.y = p.floor; p.vy *= -.3; p.vx *= .5; } dot(g, p.x, p.y, p.s, p.c, p.a*(p.fadeIn ? Math.min(1, p.t/p.fadeIn) : 1)*Math.min(1, (p.life - p.t)/(p.life*.5))); } }}; }
const FIRE_PAL = [[0, 0, 0, 0], [60, 14, 10, 90], [112, 24, 12, 190], [170, 44, 14, 235], [214, 74, 18, 255], [240, 112, 24, 255], [252, 156, 38, 255], [255, 200, 72, 255], [255, 232, 138, 255], [255, 250, 220, 255]];
function fireGrid(w, h){ const c = canvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), heat = new Float32Array(w*h); let acc = 0, n0 = 0;
  return {c, step(dt, power){ acc += dt; let n = 0; while(acc > .04 && n++ < 3){ acc -= .04; for(let x = 0; x < w; x++){ const e = 1 - Math.abs((x + .5)/w*2 - 1); heat[(h - 1)*w + x] = power*clamp(e*2.1, 0, 1)*rnd(.72, 1.12); }
      for(let y = 0; y < h - 1; y++){ const wind = noiseRow(y*.17 + n0*.34); for(let x = 0; x < w; x++){ const s = clamp(x + (Math.random()*3 | 0) - 1, 0, w - 1); const b = (y + 1)*w, e = Math.abs((x + .5)/w*2 - 1); heat[y*w + x] = Math.max(0, (heat[b + s]*2 + heat[b + Math.max(0, x - 1)] + heat[b + Math.min(w - 1, x + 1)])/4 - 1.5/h*(1 + 2.6*e*e)*(.25 + 1.6*wind(x*.38 + 9)*Math.random())); } } n0++; }
    const d = im.data; for(let i = 0; i < heat.length; i++){ const p = FIRE_PAL[clamp(Math.floor(heat[i]*9.4), 0, 9)]; d[i*4] = p[0]; d[i*4 + 1] = p[1]; d[i*4 + 2] = p[2]; d[i*4 + 3] = p[3]; } g.putImageData(im, 0, 0); }}; }
const snd = {buf: null, p: null, loops: new Set()};
const ctxNow = ()=>{ try{ return SoundKit.getMasterVolume() > 0 ? SoundKit.audioNow() : null; }catch(e){ return null; } };
function loadSounds(){ if(snd.p) return snd.p; const B = typeof SOUND_BANK !== 'undefined' && SOUND_BANK.story; if(!B || typeof Sound3 === 'undefined' || !Sound3.openPieces) return Promise.resolve();
  return snd.p = Sound3.openPieces(B, B.cues).then(m=>{ snd.buf = m; }).catch(()=>{ snd.p = null; }); }
function play(name, o){ o = o || {}; const c = ctxNow(); if(!c || document.hidden) return; const set = snd.buf && snd.buf[name];
  if(!set){ const f = o.or; if(f) call(()=> SoundKit[f[0]] && SoundKit[f[0]](...f.slice(1))); return; }
  const s = c.createBufferSource(), g = c.createGain(); let i = Math.random()*set.length | 0; if(set.length > 1 && i === set.last) i = (i + 1) % set.length; set.last = i;
  s.buffer = set[i]; s.playbackRate.value = (o.rate || 1)*rnd(.96, 1.04); g.gain.value = (o.gain == null ? 1 : o.gain)*SoundKit.getSfxVolume(); s.connect(g);
  let out = g; if(o.lp){ const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; g.connect(f); out = f; } out.connect(SoundKit.dest('fx')); s.start(c.currentTime + (o.at || 0)); }
function loop(name, gain){ const me = {stop(){ me.dead = true; snd.loops.delete(me); if(me.g){ const c = ctxNow() || me.g.context; me.g.gain.setTargetAtTime(0, c.currentTime, .25); try{ me.s.stop(c.currentTime + 1.5); }catch(e){} } }, level(v){ me.v = v; if(me.g) me.g.gain.setTargetAtTime(v*gain*SoundKit.getSfxVolume(), me.g.context.currentTime, .15); }, v: 1};
  snd.loops.add(me); loadSounds().then(()=>{ const c = ctxNow(), set = snd.buf && snd.buf[name]; if(me.dead || !c || !set) return; const s = me.s = c.createBufferSource(), g = me.g = c.createGain(); s.buffer = set[0]; s.loop = true; s.loopStart = .02; s.loopEnd = set[0].duration - .02;
    g.gain.value = 0; g.gain.setTargetAtTime(me.v*gain*SoundKit.getSfxVolume(), c.currentTime, .5); s.connect(g); g.connect(SoundKit.dest('amb') || SoundKit.dest('fx')); s.start(); }); return me; }
const bell = (fs, step, v)=> call(()=>{ const P = SoundKit.prim; fs.forEach((f, i)=>{ P.tone(f, .5, 'sine', (v || .05), i*step); P.tone(f*2.01, .3, 'sine', (v || .05)*.35, i*step); }); });
const SC = {};
SC.comet = {own: true, floor: '#07060f', focus: {x: 92, y: 14, w: 176}, make(k){
  const R = seeded(49), sky = ramp([[9, 9, 30], [15, 18, 52], [30, 30, 82], [66, 48, 108], [128, 74, 104], [206, 124, 88]], 15), LX = 207, LY = 98, top = x=> 109 + .0021*(x - 212)*(x - 212) + 2*vnoise(x*.09, 3) + (x > 212 ? (x - 212)*.02 : 0);
  const path = u=> [lerp(122, 211, u) + Math.sin(u*8.4 + .6)*17*(1 - u), lerp(196, 110, Math.pow(u, .72)), lerp(13, 1.3, Math.pow(u, .7))], riv = new Float32Array(192*2).fill(-1);
  for(let i = 0; i <= 900; i++){ const p = path(i/900), y = Math.round(p[1]); if(y >= 0 && y < 192){ riv[y*2] = p[0]; riv[y*2 + 1] = p[2]; } }
  const back = paint(344, 192, (x, y, di)=>{ const t = y/104, far = 99 - 5*vnoise(x*.022, 1) - 2.5*vnoise(x*.08, 9), mid = 104 - 6*vnoise(x*.035 + 5, 2);
    if(y >= top(x)){ const m = riv[y*2], w = riv[y*2 + 1]; if(m >= 0 && Math.abs(x - m) < w){ const e = Math.abs(x - m)/w; return e > .8 ? [24, 36, 74] : di > .62 ? [66, 96, 150] : [46, 70, 124]; }
      if(m >= 0 && Math.abs(x - m) < w + 2) return [13, 18, 34]; const d = (y - top(x))/80, n = vnoise(x*.35, y*.55); return y - top(x) < 1 ? [62, 58, 92] : n > .74 ? [34, 42, 58] : d + di*.4 > .62 ? [12, 14, 27] : [21, 25, 42]; }
    if(y >= mid) return di > .8 ? [58, 40, 74] : [46, 32, 66]; if(y >= far) return [84, 52, 84];
    const near = Math.max(0, 1 - Math.hypot((x - LX)*.62, (y - LY)*1.25)/74), mw = Math.max(0, 1 - Math.abs(y - 20 - (344 - x)*.17 + 8*vnoise(x*.03, 7))/17)*vnoise(x*.12, y*.16); return sky(t*t*.62 + near*.44 + mw*.12, di); });
  const g0 = back.getContext('2d');
  [[-6, 192, 30, 88, 96, 18, 62], [350, 186, 318, 92, 262, 8, 300], [-4, 120, 26, 54, 60, -6, 18], [350, 110, 322, 40, 290, -8, 330]].forEach(([x0, y0, x1, y1, x2, y2], q)=>{ for(let i = 0; i <= 260; i++){ const t = i/260, x = (1-t)*(1-t)*x0 + 2*(1-t)*t*x1 + t*t*x2 + Math.sin(t*17 + q)*3, y = (1-t)*(1-t)*y0 + 2*(1-t)*t*y1 + t*t*y2, w = lerp(9, 1.4, t);
    g0.fillStyle = '#0a0812'; g0.fillRect(Math.round(x - w/2), Math.round(y - w/2), Math.ceil(w), Math.ceil(w)); if(i % 3 === 0){ g0.fillStyle = '#2b2544'; g0.fillRect(Math.round(x - w/2), Math.round(y - w/2), 1, 1); } if(i % 15 === 7){ const s = i % 2 ? 1 : -1; g0.fillStyle = '#0a0812'; for(let j = 0; j < 4; j++) g0.fillRect(Math.round(x + s*(w/2 + j)), Math.round(y - j), 1, Math.max(1, 3 - j)); } } });
  k.back = back; const stars = Array.from({length: 92}, ()=>{ const x = R()*344, y = R()*R()*88; return {x: Math.round(x), y: Math.round(y), b: .35 + R()*.65, p: R()*9, big: R() > .9}; }), P = pool(k), wishes = []; let com = null, next = 1.1, lightUp = 0, n = 0;
  const night = k.loop('crickets', .5); const launch = ()=>{ com = {t: 0, life: 6.4, y0: n % 2 ? 36 : 27, d: n % 2 ? .9 : 1}; n++; k.play('shimmer', {gain: .35, or: null}); k.bell([1568, 2093, 2637], .12, .018); };
  const pos = c=>{ const u = c.t/c.life, a = k.vis; return [lerp(a.x - 10, a.x + a.w + 26, u), c.y0 + 46*Math.pow(u - .32, 2)*2.1*c.d + 8]; };
  return {cue(i, m){ lightUp = i >= (m || 6) - 2 ? 1 : i >= 2 ? .45 : .2; },
    still(){ com = {t: 2.9, life: 6.4, y0: 27, d: 1}; lightUp = 1; },
    toy(){ if(!com) return null; const p = pos(com); return {x: p[0], y: p[1], free: true}; },
    touch(x, y){ if(!com) return; const p = pos(com); wishes.push({x: p[0], y: p[1], t: 0, s: 1}); while(wishes.length > 7) wishes.shift(); for(let i = 0; i < 26; i++){ const a = rnd(0, TAU), v = rnd(8, 46); P.add({x: p[0], y: p[1], vx: Math.cos(a)*v, vy: Math.sin(a)*v, ay: 16, drag: 1.4, life: rnd(.6, 1.5), s: pick([.5, 1, 1]), c: pick(['#fff6d0', '#ffe08a', '#bfe4ff'])}); }
      k.bell([1047, 1319, 1568, 2093, 2637], .075, .06); com.wished = true; },
    draw(g, t, dt){
      for(const s of stars){ const a = s.b*(.55 + .45*Math.sin(t*1.7 + s.p*3)); dot(g, s.x, s.y, 1, '#e8efff', a); if(s.big){ dot(g, s.x - 1, s.y, 1, '#9fb4ea', a*.5); dot(g, s.x + 1, s.y, 1, '#9fb4ea', a*.5); dot(g, s.x, s.y - 1, 1, '#9fb4ea', a*.5); dot(g, s.x, s.y + 1, 1, '#9fb4ea', a*.5); } }
      const pu = .5 + .5*Math.sin(t*1.3); k.lx = (k.lx || 0) + (lightUp - (k.lx || 0))*Math.min(1, dt*.9 || 1); glow(g, LX, LY, 44 + 20*k.lx + pu*5, '255,176,96', .24 + .5*k.lx); glow(g, LX, LY, 15 + pu*3, '255,236,190', .35 + .6*k.lx);
      if(k.lx > .3) for(let i = 0; i < 5; i++) bar(g, LX - .5, LY - 6 - i*(7 + pu), 1, 4 - i*.5, '#ffe9bd', (k.lx - .3)*(.75 - i*.14));
      for(let i = 0; i < 44; i++){ const u = ((i*.0737 + t*.085*(1 + (i % 3)*.18)) % 1), p = path(u), off = (((i*37) % 11)/11 - .5)*1.5*p[2]; bar(g, p[0] + off, p[1], Math.max(.5, p[2]*.42), .5 + (1 - u)*.5, i % 4 ? '#8db8ea' : '#e4f2ff', .25 + .6*Math.sin(Math.PI*clamp(u, 0, 1))); }
      for(const w of wishes){ w.t += dt; const a = Math.min(1, w.t*2)*(.75 + .25*Math.sin(t*3 + w.x)); glow(g, w.x, w.y, 9, '255,240,190', a*.55); dot(g, w.x - .5, w.y - .5, 1, '#fffbe8', a); bar(g, w.x - 2.5, w.y, 5, .5, '#ffe9a8', a*.7); bar(g, w.x, w.y - 2.5, .5, 5, '#ffe9a8', a*.7); }
      if(com){ com.t += dt; const p = pos(com), q = pos({t: com.t - .22, life: com.life, y0: com.y0, d: com.d}), dx = p[0] - q[0], dy = p[1] - q[1], L = Math.hypot(dx, dy) || 1, ux = -dx/L, uy = -dy/L, f = Math.min(1, com.t*1.5);
        for(let i = 0; i < 64; i++){ const r = i/64, w = (1 - r)*3.2, j = (hash(i, 3) - .5)*w*1.6; dot(g, p[0] + ux*i*1.05 - uy*j, p[1] + uy*i*1.05 + ux*j, r < .3 ? 1.5 : 1, r < .2 ? '#fffdf0' : r < .5 ? '#cfe6ff' : '#7fa6f0', f*(1 - r)*(.6 + .4*hash(i, t*9 | 0))); }
        glow(g, p[0], p[1], 15, '200,226,255', .75*f); glow(g, p[0], p[1], 6, '255,252,235', f); bar(g, p[0] - 1.5, p[1] - 1.5, 3, 3, '#ffffff', f); if(often(.5, dt)) P.add({x: p[0] + ux*rnd(4, 30), y: p[1] + uy*rnd(4, 30), vx: rnd(-3, 3), vy: rnd(2, 9), life: rnd(.5, 1.1), s: .5, c: '#dcebff'});
        if(com.t > com.life){ com = null; next = 2.6; } } else if((next -= dt) <= 0) launch();
      P.step(g, dt); }}; }};
SC.algae = {own: v=> v !== 'deep', drag: true, floor: '#040814', focus: {x: 84, y: 52, w: 184}, make(k){
  const deep = k.v === 'deep', HZ = deep ? 66 : 74, sky = ramp([[8, 12, 34], [14, 26, 60], [24, 50, 92], [46, 92, 128]], 9), sea = ramp([[24, 62, 98], [13, 40, 76], [8, 24, 54], [5, 14, 36]], 9);
  const arch = (x, y)=>{ if(deep) return 9; const l = 30 + 24*vnoise(y*.045, 1) + 10*vnoise(y*.16, 4) + Math.max(0, 46 - y)*1.15 + Math.max(0, y - 150)*.9, r = 314 - 26*vnoise(y*.05, 8) - 9*vnoise(y*.18, 2) - Math.max(0, 42 - y)*1.25 - Math.max(0, y - 146)*1.1, c = 11 + 9*vnoise(x*.06, 5) + 17*Math.pow(vnoise(x*.17, 6), 3)*(1 + Math.sin(x*.4)); return Math.min(x - l, r - x, y - c); };
  const AR = new Float32Array(344*192); for(let y = 0; y < 192; y++) for(let x = 0; x < 344; x++) AR[y*344 + x] = arch(x, y); const open = (x, y)=>{ x |= 0; y |= 0; return x < 0 || y < 0 || x > 343 || y > 191 ? 0 : AR[y*344 + x]; };
  const back = deep ? null : paint(344, 192, (x, y, di)=>{ const e = AR[y*344 + x]; if(e <= 0){ const n = vnoise(x*.13, y*.07) + .35*vnoise(x*.4, y*.25); return e > -1.2 ? [64, 104, 138] : e > -3 ? [34, 58, 88] : n > .95 ? [25, 38, 62] : n > .6 ? [17, 26, 46] : [10, 15, 30]; }
    if(y < HZ){ const m = Math.hypot(x - 196, (y - 40)*1.02); if(m < 9) return m < 8 && vnoise(x*.4, y*.4) > .3 ? [246, 244, 222] : [218, 222, 214]; return sky(y/HZ + Math.max(0, 1 - m/46)*.26, di); }
    const refl = Math.max(0, 1 - Math.abs(x - 196)/(5 + (y - HZ)*.34)); return y === HZ ? [70, 118, 146] : sea((y - HZ)/118 - refl*.2*(vnoise(x*.3, y*1.3) > .45 ? 1 : 0), di); });
  k.back = back; const GW = 86, GH = 30, CELL = 4, heat = new Float32Array(GW*GH), P = pool(k), stars = Array.from({length: 26}, (_, i)=> [60 + hash(i, 1)*220, hash(i, 2)*58, hash(i, 3)*9]).filter(s=> arch(s[0], s[1]) > 2), trails = [], sheet = canvas(GW, GH), sg = sheet.getContext('2d'), sim = sg.createImageData(GW, GH), PX = new Float32Array(GW*GH*3), PY = new Float32Array(GW*GH*3), TW = new Float32Array(GW*GH*3); for(let y = 0; y < GH; y++) for(let x = 0; x < GW; x++) for(let j = 0; j < 3; j++){ const i = (y*GW + x)*3 + j; PX[i] = x*CELL + hash(x, y*3 + j)*CELL; PY[i] = HZ + y*CELL + hash(x + j, y)*CELL; } const ink = inkSheet(k, HZ - 8, 192); let twink = -1, lastS = 0, swim = null, idle = 0;
  const wet = (x, y)=> y > HZ + 2 && arch(x, y) > 1, put = (x, y, v, r)=>{ const cx = Math.floor(x/CELL), cy = Math.floor((y - HZ)/CELL); for(let j = -r; j <= r; j++) for(let i = -r; i <= r; i++){ const X = cx + i, Y = cy + j; if(X < 0 || Y < 0 || X >= GW || Y >= GH) continue; const d = Math.hypot(i, j)/(r + .5); if(d < 1) heat[Y*GW + X] = Math.min(1.5, heat[Y*GW + X] + v*(1 - d)); } };
  const surf = k.loop('surf', .9); let px = null, py = null;
  const stir = (x, y)=>{ const n = px == null ? 1 : Math.max(1, Math.ceil(Math.hypot(x - px, y - py)/3)); for(let i = 1; i <= n; i++){ const X = px == null ? x : lerp(px, x, i/n), Y = Math.max(HZ + 4, py == null ? y : lerp(py, y, i/n)); put(X, Y, 1, 2 + ((Y - HZ)/60 | 0)); if(Math.random() < .5) P.add({x: X + rnd(-3, 3), y: Y, vx: rnd(-10, 10), vy: rnd(-26, -8), ay: 60, life: rnd(.4, .9), s: pick([.5, 1]), c: pick(['#c9fff4', '#5ff0e4', '#49c4ff'])}); } px = x; py = y; };
  return {cue(i, n){ if(i >= (n || 6) - 1 && !swim) swim = {t: 0}; }, still(){ for(let i = 0; i < 90; i++) put(110 + i*1.5, 128 + Math.sin(i*.12)*12, .5, 1); for(let i = 0; i < 90; i++) put(110 + i*1.5, 142 + Math.sin(i*.12)*12, .5, 1); },
    toy(){ return {x: 172, y: 126}; },
    touch(x, y, ph){ if(ph === 'button'){ trails.push({t: 0, a: rnd(0, TAU)}); k.play('splash', {gain: .5, or: ['splash']}); return; } if(ph === 'down' || ph === 'tap'){ px = py = null; } if(y < HZ - 6) return; stir(x, y); const now = performance.now(); if(now - lastS > 260){ lastS = now; k.play('dabble', {gain: .4, rate: rnd(.9, 1.25), or: ['wetPlip']}); } },
    draw(g, t, dt){ if(deep && often(.35, dt)) P.add({x: pick([120, 168, 214]) + rnd(-7, 7), y: 168, vx: rnd(-3, 3), vy: rnd(-34, -18), sway: 4, life: rnd(2, 4), s: pick([1, 1.5, 2]), c: '#d9fff2', a: .6, fadeIn: .4}); if(!deep) for(const s of stars) dot(g, s[0], s[1], 1, '#dfeaff', .3 + .5*Math.abs(Math.sin(t*.9 + s[2])));
      if(dt && k.vis.w > 0 && !px && (idle += dt) > .5){ idle = 0; }
      for(let i = trails.length - 1; i >= 0; i--){ const q = trails[i]; q.t += dt; const u = q.t/1.5; if(u > 1){ trails.splice(i, 1); continue; } put(172 + Math.cos(q.a + u*9)*(10 + 58*u), 126 + Math.sin(q.a + u*9)*(4 + 15*u), .9, 2); }
      if(swim){ swim.t += dt; const u = swim.t/5.5; if(u > 1.25) swim.t = 0; else for(const [o, pal] of [[0, 0], [1, 1]]){ const x = lerp(k.vis.x + 8, k.vis.x + k.vis.w + 8, u - o*.035), y = 118 + o*15 + Math.sin(u*13 + o)*5; put(x, y, dt*9, 1); glow(g, x, y, 7, pal ? '255,150,190' : '150,255,232', .8); dot(g, x - .5, y - .5, 1, '#ffffff', 1); } }
      const kd = Math.exp(-dt*.5), sd = sim.data;
      for(let i = 0; i < GW*GH; i++){ const h = heat[i]; sd[i*4] = 30 + 70*h; sd[i*4 + 1] = 200 + 40*h; sd[i*4 + 2] = 225 + 20*h; sd[i*4 + 3] = Math.min(190, h*150); } sg.putImageData(sim, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(sheet, 0, HZ, GW*CELL, GH*CELL); g.imageSmoothingEnabled = false;
      const now = (t*2.2 | 0)*.37, C0 = Math.max(0, Math.floor(k.vis.x/CELL)), C1 = Math.min(GW, Math.ceil((k.vis.x + k.vis.w)/CELL)); if(now !== twink){ twink = now; TW.fill(-1); } ink.begin();
      for(let y = 0; y < GH; y++) for(let x = 0; x < GW; x++){ const i = y*GW + x, h = heat[i]; if(h < .05){ heat[i] = 0; continue; } heat[i] = h*kd; if(x < C0 || x >= C1) continue; const big = .5 + y/GH; for(let j = 0; j < 3; j++){ const n = i*3 + j; let r = TW[n]; if(r < 0) r = TW[n] = hash(x*3 + j, y + now); if(r < h*.9){ const e = big > .95 ? 1 : .5 + (r < h*.35 ? .5 : 0); ink.rect(PX[n], PY[n], e, e, h > .7 && r < .3 ? '#eafffb' : r < .5 ? '#6ff5ea' : '#2fb4f0', Math.min(1, .25 + h)); } } }
      for(let q = 0; q < (deep ? 0 : 9); q++){ const p = ((q/9 + t*.03) % 1), y0 = HZ + 3 + 112*Math.pow(p, 1.7), amp = 1 + 5*p, live = Math.sin(Math.PI*p), swell = noiseRow(t*.16 + q);
        for(let x = k.vis.x | 0; x < k.vis.x + k.vis.w; x += 2){ const w = swell(x*.03/(.35 + p) + q*13), y = y0 + Math.sin(x*.05/(.4 + p) + t*.7 + q*2)*amp*.5 + w*amp; if(open(x, y) < 1) continue; const br = clamp((w - .46)*3.2, 0, 1)*live; ink.rect(x, y, 2, 2, '#1d5f86', .5*live); if(br > .05){ const s = .5 + p*.9; ink.rect(x, y - s, 2, s, br > .62 ? '#d8fffa' : '#4fe3e6', br*.95); if(br > .2){ const hi = Math.floor((y - HZ)/CELL)*GW + Math.floor(x/CELL); if(hi >= 0 && hi < heat.length && heat[hi] < br*.34) heat[hi] += (br*.34 - heat[hi])*Math.min(1, dt*6); const q2 = hash(x, q + (t*1.4 | 0)); if(q2 > .45) ink.rect(x + hash(x, 7)*2, y + 1 + q2*p*4, .5 + p*.5, .5 + q2*p*2, q2 > .8 ? '#b6fff4' : '#2bb4de', br*.8); } if(br > .7 && often(.012, dt)) P.add({x, y, vx: rnd(-6, 6), vy: rnd(-16, -6), ay: 40, life: .6, s: .5, c: '#b9fff6'}); } } }
      ink.end(g); P.step(g, dt); px = trails.length ? null : px; }}; }};
SC.sand = {quick: true, own: v=> v !== 'plain', drag: true, cx: 12, floor: '#1d0e08', focus: {x: 92, y: 32, w: 176}, make(k){
  const rock = ramp([[94, 38, 26], [134, 58, 32], [176, 84, 42], [206, 114, 58], [232, 158, 92]], 9);
  const back = paint(344, 192, (x, y, di)=>{ const w = 7*vnoise(x*.018, y*.03) + 2*vnoise(x*.09, 5), band = vnoise(1, (y + w)*.16)*.62 + vnoise(4, (y + w)*.5)*.3, v = Math.hypot((x - 172)/210, (y - 82)/130), sf = clamp((Math.min(x - 70, 276 - x, (y - 14)*1.3, (142 - y)*1.3) + 16*(vnoise(x*.06, y*.09) - .5))/22, 0, 1), slab = sf > .3; let t = band + .12 - v*.34 + (vnoise(x*.2, y*.34) - .5)*.16; t = lerp(t, t*.34 + .5 - v*.1, sf);
    if(y > 166 + 5*vnoise(x*.05, 2)) return ramp([[120, 62, 34], [168, 96, 50], [214, 146, 84]], 6)(.8 - (y - 166)/40 + vnoise(x*.3, y*.5)*.25, di); const crack = !slab && vnoise(x*.03, y*.05) > .55 && Math.abs(vnoise(x*.05, y*.03 + 9) - .5) < .013; return crack ? [70, 30, 24] : rock(t, di); });
  const OT = ['................##.', '...............####', '##............####.', '.###..##########...', '..##############...', '....###########....'], RED = {'#': '#5c1a16'}, INK = {'#': '#33202f'};
  const ART = {otter: sprite(OT.concat(['....##.##..##.##...']), RED), otter2: sprite(OT.concat(['...##..##.##..##...']), RED),
    bird: sprite(['...##............', '...###...........', '....###..........', '#....###.##......', '##.#########.....', '.################', '...#######.......', '....###..........'], INK), bird2: sprite(['.................', '.................', '#........##......', '##.#########.....', '.################', '...#######.......', '...####..........', '..###............'], INK), fish: sprite(['#..##.', '######', '#..##.'], {'#': '#f4e2b8'})};
  const ry = x=> 84 + Math.sin(x*.075)*7, veil = canvas(1, 192), vg = veil.getContext('2d'), wipe = canvas(172, 96), wg = wipe.getContext('2d'), dust = [0, 1].map(q=> paint(256, 192, (x, y, di)=>{ const a = Math.min(x, 255 - x)/40, n = vnoise(x*.03 + q*9, y*.055) *.7 + vnoise(x*.12, y*.3 + q)*.3; const m = n*Math.min(1, .4 + a); return m > .42 + di*.28 ? [236, 184, 118, 150] : null; }));
  const plain = k.v === 'plain', art = canvas(344*Q, 192*Q), ag = art.getContext('2d'); let wiped = false;
  if(!plain){ ag.imageSmoothingEnabled = false; ag.scale(Q, Q); ag.drawImage(back, 0, 0); for(let x = 96; x < 226; x++){ const y = ry(x), a = .9*clamp((x - 92)/16, 0, 1); for(let j = -4; j <= 4; j++){ const n = hash(x, j + 40); if(n < .14) continue; bar(ag, x, y + j, 1, 1, Math.abs(j) > 3 ? '#e9dcb4' : (x*2 + j*5 + 400) % 17 < 4 ? '#8fd0cf' : '#2f6f86', a); } }
    const cx = 238, cy = ry(226) - 2; for(let i = 0; i < 96; i++){ const a = i/96*TAU*3, r = 1.5 + i/96*11; if(hash(i, 2) > .1) bar(ag, cx + Math.cos(a)*r, cy + Math.sin(a)*r, 1.5, 1.5, '#8e1f14', .95); } for(let i = 0; i < 12; i++){ const a = i/12*TAU; for(let j = 0; j < 6; j++) bar(ag, cx + Math.cos(a)*(15 + j), cy + Math.sin(a)*(15 + j), 1.5, 1.5, i % 2 ? '#d8a12c' : '#8e1f14', .9); } }
  k.back = plain ? null : art; let clear = 0, aim = .1, sun = 0, sunAim = 0, last = 0, done = 0, lx = null, ly = null; const wind = k.loop('sandwind', 1), P = pool(k), band = Array.from({length: 10}, (_, i)=> ({x: 102 + i*12, bird: i % 2, s: i % 4}));
  return {cue(i){ aim = (plain ? [.45, .95] : [.2, .72, .9, 1, 1, 1])[Math.min(plain ? 1 : 5, i)]; sunAim = i >= 3 ? 1 : 0; if(i >= 4) done = Math.max(done, .01); }, still(){ clear = aim = 1; sun = sunAim = 1; },
    toy(){ return {x: 172, y: 104}; },
    touch(x, y, ph){ wiped = true; const b = (X, Y, r)=>{ wg.globalAlpha = .55; const o = glowPic('255,255,255'); wg.drawImage(o, X/2 - r, Y/2 - r, r*2, r*2); wg.globalAlpha = 1; }; if(ph === 'button'){ for(let i = 0; i < 14; i++) b(96 + i*11, 84 + Math.sin(i)*12, 22); aim = Math.max(aim, .8); } else { const n = ph === 'move' && lx != null ? Math.min(12, Math.ceil(Math.hypot(x - lx, y - ly)/7)) : 1; for(let i = 1; i <= n; i++) b(n > 1 ? lerp(lx, x, i/n) : x, n > 1 ? lerp(ly, y, i/n) : y, 15); lx = x; ly = y; }
      for(let i = 0; i < 3; i++) P.add({x: x + rnd(-6, 6), y: y + rnd(-5, 5), vx: rnd(10, 50), vy: rnd(-14, 6), life: rnd(.4, .9), s: 1, c: '#f0c88e'});
      const now = performance.now(); if(now - last > 200){ last = now; k.play('brush', {gain: .5, rate: rnd(.9, 1.2), or: ['swipeTone']}); } },
    draw(g, t, dt){ const V = k.vis, X0 = Math.floor(V.x), VW = Math.ceil(V.x + V.w) - X0; clear += (aim - clear)*Math.min(1, dt*.85); sun += (sunAim - sun)*Math.min(1, dt*1.2); if(done && dt) done = Math.min(12, done + dt*2.2); wind.level(1.15 - clear*.9);
      if(!plain){
      const cx = 238, cy = ry(226) - 2;
      if(sun > .02){ const pu = .5 + .5*Math.sin(t*2); glow(g, cx, cy, 36 + pu*6, '255,190,80', .5*sun); glow(g, cx, cy, 9, '255,240,190', .4*sun); }
      band.forEach((b, i)=>{ const p = b.bird ? [b.x + 1, ry(b.x) - 20 - b.s*3] : [b.x - 5, ry(b.x) + 8 + b.s*1.1], im = b.bird ? ART[(t*3 + i | 0) % 2 && clear > .8 ? 'bird2' : 'bird'] : ART[(t*3 + i | 0) % 2 && clear > .8 ? 'otter2' : 'otter'], gone = done && i >= 10 - done ? .28 : .95;
        g.globalAlpha = gone; g.drawImage(im, Math.round(p[0]), Math.round(p[1])); g.globalAlpha = 1; if(sun > .5 && gone > .5 && clear > .8) glow(g, p[0] + 8, p[1] + 4, 11, '255,200,110', .16 + .14*Math.sin(t*3 - i*.6)); }); if(clear > .5) g.drawImage(ART.fish, 181, Math.round(ry(181)) - 22); }
      const a = 1 - clear; if(veil.width !== VW) veil.width = VW; vg.setTransform(1, 0, 0, 1, -X0, 0); vg.globalCompositeOperation = 'copy'; vg.globalAlpha = Math.min(.94, .1 + a*1.05); vg.fillStyle = '#cf8f52'; vg.fillRect(X0, 0, VW, 192); vg.globalCompositeOperation = 'source-over';
      for(let q = 0; q < 2; q++){ vg.globalAlpha = Math.min(1, .16 + a); const o = (t*(92 + q*74)) % 216; for(let x = -256; x < 344; x += 216){ const X = Math.round(x + o); if(X < X0 + VW && X + 256 > X0) vg.drawImage(dust[q], X, q*-7); } }
      vg.globalAlpha = 1; for(let i = 0; i < 46; i++){ const sp = 190 + hash(i, 1)*190, L = 8 + hash(i, 4)*26, x = (hash(i, 2)*400 + t*sp) % 400 - 30; if(x + L < X0 || x > X0 + VW) continue; bar(vg, x, hash(i, 3)*192 + Math.sin(t*2 + i)*3, L, 1, i % 3 ? '#f6d29c' : '#a8683a', (.15 + a*.75)); }
      if(wiped){ if(dt){ wg.globalCompositeOperation = 'destination-out'; wg.globalAlpha = clamp(dt*.14, 0, 1); wg.fillRect(0, 0, 172, 96); wg.globalAlpha = 1; wg.globalCompositeOperation = 'source-over'; } vg.globalCompositeOperation = 'destination-out'; vg.imageSmoothingEnabled = true; vg.drawImage(wipe, 0, 0, 344, 192); vg.drawImage(wipe, 0, 0, 344, 192); }
      g.drawImage(veil, X0, 0); P.step(g, dt); }}; }};
SC.echo = {floor: '#061012', focus: {x: 84, y: 40, w: 184}, make(k){
  const pal = {'#': '#efe6c8', '+': '#c9bb95', 'o': '#1b2a2c'}, BONE = [sprite(['#...............', '##..+.+.+...##..', '.##.#.#.#.#####.', '.##############o', '.##.#.#.#.#####.', '##..+.+.+...##..', '#...............'], pal), sprite(['#.........', '##.#.#.##.', '.########o', '##.#.#.##.', '#.........'], pal)];
  const AT = [[146, 70, 1], [176, 62, 0], [205, 74, 1], [158, 88, 0], [190, 92, 1], [150, 108, 1], [172, 112, 0], [204, 106, 0], [90, 100, 1], [104, 118, 0], [250, 84, 0], [262, 104, 1], [248, 118, 1], [64, 92, 1], [284, 92, 0]].map(([x, y, s], i)=> ({x, y, s, lit: 0, keep: 0, i})), rings = [], drops = [], rip = [], P = pool(k);
  const dark = canvas(344, 192), dg = dark.getContext('2d'); const plain = k.v === 'plain'; if(plain) AT.length = 0; const night = canvas(172, 96), ng = night.getContext('2d'), G0 = plain ? .8 : .95, G1 = plain ? .55 : .66; let bones = 0, me = 0, go = 0, gloom = G0, nextDrop = .4; const drip = k.loop('cavewater', .8);
  dg.fillStyle = '#020c12'; dg.fillRect(0, 0, 344, 192); if(!plain){ dg.globalCompositeOperation = 'destination-out'; [[[84, 30], [104, 26], [208, 150], [140, 152]]].forEach(p=>{ for(let q = 0; q < 3; q++){ dg.globalAlpha = .3; dg.beginPath(); p.forEach(([x, y], i)=> dg.lineTo(x + (i === 0 || i === 3 ? -q*3 : q*3), y)); dg.fill(); } }); dg.globalAlpha = 1; dg.drawImage(glowPic('255,255,255'), 110, 132, 130, 56); dg.globalAlpha = .5; dg.drawImage(glowPic('255,255,255'), 130, -20, 100, 90); dg.globalAlpha = 1; }
  const half = canvas(172, 96); half.getContext('2d').drawImage(dark, 0, 0, 172, 96); const shout = (x, y, v)=>{ for(let i = 0; i < 4; i++) rings.push({x, y, r: -i*26, v: v*Math.pow(.62, i)}); [0, .34, .68, 1.02].forEach((d, i)=> k.play('call', {at: d, gain: .8*v*Math.pow(.5, i), lp: 7000*Math.pow(.55, i), rate: 1 - i*.015, or: i ? null : ['creatureCall', 'chitter']})); };
  return {cue(i){ gloom = i >= (plain ? 1 : 2) ? G1 : G0; if(i === 0) shout(172, 148, .8); if(i === 2){ bones = 1; shout(172, 120, 1); } if(i >= 4) go = Math.max(go, .01); }, still(){ bones = 1; gloom = .55; AT.forEach(b=>{ b.lit = b.keep = .9; }); },
    toy(){ return {x: 172, y: 146}; }, touch(x, y, ph){ me = 1; shout(x, y, 1); },
    draw(g, t, dt){ k.gl = (k.gl == null ? G0 : k.gl) + (gloom - (k.gl == null ? G0 : k.gl))*Math.min(1, dt*.8); const X0 = Math.floor(k.vis.x/2), VW = Math.ceil((k.vis.x + k.vis.w)/2) - X0; if(night.width !== VW) night.width = VW; ng.setTransform(1, 0, 0, 1, -X0, 0); ng.globalCompositeOperation = 'source-over'; ng.globalAlpha = 1; ng.clearRect(X0, 0, VW, 96); ng.globalAlpha = k.gl; ng.drawImage(half, 0, 0); ng.globalCompositeOperation = 'destination-out';
      for(const r of rings) if(r.r > 4) [[19, .2], [11, .3], [5, .35]].forEach(([w, a])=>{ ng.globalAlpha = a*Math.min(1, r.v*1.3)*clamp(1.15 - r.r/240, 0, 1); ng.lineWidth = w; ng.beginPath(); ng.ellipse(r.x/2, r.y/2, Math.max(1, r.r/2 - 3), Math.max(1, r.r*.435 - 3), 0, 0, TAU); ng.stroke(); });
      g.drawImage(night, X0*2, 0, VW*2, 192); if(go && dt) go = Math.min(1, go + dt*.1);
      if(!plain) for(let i = 0; i < 16; i++){ const u = (hash(i, 1) + t*.012*(1 + hash(i, 3))) % 1, x = lerp(98, 172, u) + Math.sin(t*.6 + i)*5 + hash(i, 5)*12, y = lerp(32, 148, u); dot(g, x, y, .5, '#fff6c4', .7*Math.sin(Math.PI*u)); }
      for(const b of AT){ for(const r of rings){ if(r.r > 0 && Math.abs(Math.hypot(b.x - r.x, (b.y - r.y)*1.15) - r.r) < 7) b.lit = Math.max(b.lit, Math.min(1, r.v*(bones || me ? 1.25 : .3)));   } if(bones && b.lit > .3) b.keep = .62; b.lit = Math.max(b.keep*(.85 + .15*Math.sin(t*1.6 + b.i)), b.lit - dt*.42); if(b.lit <= .02) continue; const im = BONE[b.s], a = b.lit; glow(g, b.x + im.width/2, b.y + im.height/2, 15, '120,240,225', a*.5); g.globalAlpha = Math.min(1, a*1.1); g.drawImage(im, b.x, b.y); g.globalAlpha = 1;
        if(go){ const u = ((t*.16 + b.i*.137) % 1), x = b.x + u*64, y = b.y + Math.sin(u*9 + b.i)*3; g.globalAlpha = .6*Math.sin(Math.PI*u)*Math.min(1, go*5); g.drawImage(im, Math.round(x*2)/2, Math.round(y*2)/2); g.globalAlpha = 1; for(let j = 0; j < 3; j++) dot(g, x - 2 - j*3, y + 3, 1, '#8ff5e6', .5*Math.sin(Math.PI*u)*go); } }
      for(let i = rings.length - 1; i >= 0; i--){ const r = rings[i]; r.r += dt*92; if(r.r > 250){ rings.splice(i, 1); continue; } if(r.r < 2) continue; const a = r.v*clamp(1 - r.r/235, 0, 1), n = Math.min(260, Math.ceil(r.r*1.7)); for(let j = 0; j < n; j++){ const th = j/n*TAU, x = r.x + Math.cos(th)*r.r, y = r.y + Math.sin(th)*r.r*.87; if((j + i) % 6 === 5) continue; bar(g, x, y, 2, 1.5, j % 3 ? '#8ff3e6' : '#f2fffc', a); } }
      if((nextDrop -= dt) <= 0 && dt){ nextDrop = rnd(.8, 1.9); const s = pick([[133, 74], [243, 98], [120, 56], [212, 50]]); drops.push({x: s[0], y: s[1], v: 0}); } for(let i = drops.length - 1; i >= 0; i--){ const d = drops[i]; d.v += 150*dt; d.y += d.v*dt; bar(g, d.x, d.y, 1, 2, '#d8fff6', .9); if(d.y > 152 + hash(i, 1)*4){ rip.push({x: d.x, y: d.y, t: 0}); drops.splice(i, 1); k.play('drip', {gain: .35, or: ['wetPlip']}); } }
      for(let i = rip.length - 1; i >= 0; i--){ const r = rip[i]; r.t += dt; if(r.t > 1.4){ rip.splice(i, 1); continue; } for(let j = 0; j < 30; j++){ const a = j/30*TAU; dot(g, r.x + Math.cos(a)*r.t*17, r.y + Math.sin(a)*r.t*4.4, 1, '#c9fff2', .7*(1 - r.t/1.4)); } } }}; }};
SC.fire = {quick: true, pic: v=> v === 'soup' ? [344, 192, 0] : [256, 150, 46, 256], floor: '#0e0a0c', focus: v=> v === 'soup' ? {x: 92, y: 68, w: 160} : {x: 58, y: 42, w: 140}, make(k){
  const F = fireGrid(30, 40), P = pool(k), BX = k.v === 'soup' ? 172 : 128, BY = k.v === 'soup' ? 122 : 114, LET = c=> sprite(['ddddddddddddd', 'dwwwwwwwwwwwd', 'dwdwwwwwwwdwd', 'dwwdwwwwwdwwd', 'dwwwd' + c + c + c + 'dwwwd', 'dwwww' + c + c + c + 'wwwwd', 'dwwwwwwwwwwwd', 'dwwwwwwwwwwwd', 'ddddddddddddd'], {d: '#8a6a3c', w: '#f4e6c2', r: '#b3202a', b: '#2f5fae'}), soup = k.v === 'soup', letters = (soup ? [] : [LET('r'), LET('b')]).map((im, i)=> ({im, x: i ? 161 : 82, y: 88, t: -1, home: i ? 161 : 82}));
  const bowl = sprite(['..kkkkkkkkkkkkkkkkkkkkkkkkkkkkkk..', '.kooooooooooooooooooooooooooooook.', 'kbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbk', '.kbbbmbbbbbmbbbbbbmbbbbbmbbbbmbbk.', '..kbbbbbbbbbbbbbbbbbbbbbbbbbbbbk..', '....kkbbbbbbbbbbbbbbbbbbbbbbkk....', '........kkkbbbbbbbbbbbbkkk........', '...........kbbk....kbbk...........', '..........kbbk......kbbk..........', '.........kbbk........kbbk.........', '........kbbk..........kbbk........', '.......kkkk............kkkk.......'], {k: '#140e10', b: '#3b3036', m: '#6a5560', o: '#ffb13c'});
  const std = soup ? [] : [{x: 97, c: ['#8f2126', '#b93034', '#5e1418'], y: 0, v: 0}, {x: 159, c: ['#274f8c', '#3a6fb8', '#183460'], y: 0, v: 0}]; const pot = sprite(['.....kkkkkkkk.....', '...kkssssssssskk..', '..kmsswssswssssmk.', '..kkmmmmmmmmmmkkk.', 'k.kbbbbbbbbbbbbk.k', 'kkkbhbbbbbbbbbbkkk', '..kbhbbbbbbbbbbk..', '..kbhbbbbbbbbbbk..', '...kbhbbbbbbbbk...', '....kkbbbbbbkk....', '......kkkkkk......'], {k: '#120d0e', b: '#3d3440', m: '#57495a', h: '#7a6c84', s: '#c9702c', w: '#f6c26a'}); let fuel = 0, fall = 0; std.forEach(s=>{ const c = s.cloth = canvas(18, 46), b = c.getContext('2d'); for(let y = 0; y < 46; y++) for(let x = -9; x < 9; x++){ if(y > 41 && Math.abs(x) < y - 41) continue; b.fillStyle = x === -9 || x > 7 ? s.c[2] : (x + y*.5 | 0) % 7 === 0 ? s.c[1] : s.c[0]; b.fillRect(x + 9, y, 1, 1); } }); const roar = k.loop('campfire', 1), night = k.loop('crickets', .16);
  const burn = l=>{ if(!l || l.t >= 0) return; l.t = 0; k.play('paper', {gain: .6, or: ['cardFlip']}); };
  const flare = n=>{ fuel = Math.min(1.25, fuel + n); k.play('flare', {gain: .9, or: ['fireIgnite']}); for(let i = 0; i < 34*n; i++) P.add({x: BX + rnd(-10, 10), y: BY - 8, vx: rnd(-26, 26), vy: rnd(-92, -36), ay: -8, drag: .9, sway: 5, life: rnd(.9, 2.3), s: pick([.5, 1, 1]), c: pick(['#ffd66b', '#ff9a3c', '#fff0b8'])}); };
  return {cue(i){ if(i === 1) burn(letters[0]); if(i === 3) burn(letters[1]); if(i >= 4 && !fall){ fall = .01; k.play('ropes', {gain: .7, or: ['woodKnock']}); } if(i >= 5) letters.forEach(burn); }, still(){ letters.forEach(l=>{ l.t = k.line >= 5 ? 9 : -1; }); if(k.line >= 4) std.forEach(s=>{ s.y = 44; fall = 2; }); for(let i = 0; i < 60; i++) F.step(.04, 1); },
    toy(){ return {x: BX, y: BY - (soup ? 25 : 18)}; },
    touch(){ const l = letters.find(x=> x.t < 0); if(l) burn(l); else { flare(.55); if(soup) for(let i = 0; i < 16; i++) P.add({x: BX + rnd(-6, 6), y: BY - 31, vx: rnd(-16, 16), vy: rnd(-44, -14), ay: 70, life: rnd(.4, .8), s: pick([1, 1.5]), c: pick(['#e0893a', '#f6c26a', '#8fb14a'])}); } },
    draw(g, t, dt){ bar(g, 0, 0, 344, 192, '#0c1030', soup ? .58 : .5); const fl = .82 + .1*Math.sin(t*11) + .08*Math.sin(t*17.3), pw = .74 + fuel*.5; fuel = Math.max(0, fuel - dt*.55); roar.level(.7 + fuel*.6);
      if(fall && dt) fall += dt; std.forEach((s, i)=>{ if(fall > .25 + i*.3 && s.y < 44){ s.v += 170*dt; s.y += s.v*dt; if(s.y >= 44){ s.y = 44; k.play('drop', {gain: .6, or: ['mud']}); for(let j = 0; j < 12; j++) P.add({x: s.x + rnd(-8, 8), y: 108, vx: rnd(-22, 22), vy: rnd(-14, -3), life: .8, s: 1, c: '#8d8070'}); } }
        const H = Math.max(7, 46 - s.y*.9), top = 20 + s.y*1.0 + (s.y >= 44 ? 24 : s.y*.5); bar(g, s.x - 11, 18, 22, 2, '#3a2a1c'); if(!s.y) for(let y = 0; y < 46; y++) g.drawImage(s.cloth, 0, y, 18, 1, Math.round((s.x - 9 + Math.sin(t*1.8 + y*.17 + i)*(y/22))*Q)/Q, top + y, 18, 1);   else for(let y = 0; y < H; y++){ const w = s.y ? 9 + Math.max(0, s.y - 30)*.25 : 9, dx = s.y >= 44 ? 0 : Math.sin(t*1.8 + y*.17 + i)*(y/22), notch = !s.y && y > H - 5 ? y - (H - 5) : 0; for(let x = -w; x < w; x++){ if(notch && Math.abs(x) < notch) continue; bar(g, s.x + x + dx, top + y, 1, 1, x === -w || x > w - 2 ? s.c[2] : (x + y*.5 | 0) % 7 === 0 ? s.c[1] : s.c[0]); } } if(!s.y) for(let j = 0; j < 9; j++){ const dx = Math.sin(t*1.8 + (14 + j)*.17 + i)*((14 + j)/22), w = i ? [1, 3, 5, 7, 9, 2, 2, 2, 2][j] : [3, 7, 9, 9, 9, 9, 9, 7, 3][j]; bar(g, s.x - w/2 + dx, top + 14 + j, w, 1, '#e8cf8a'); if(!i && j > 1 && j < 7) bar(g, s.x - 2.5 + dx, top + 14 + j, 5, 1, s.c[0]); } });
      glow(g, BX, BY + 12, 88*pw, '255,140,50', .36*fl*pw); glow(g, BX, BY - 4, 50*pw, '255,190,96', .5*fl*pw); F.step(dt, pw); g.drawImage(F.c, BX - 15, BY - 38 + Math.round(4*(1 - pw)), 30, 40); g.drawImage(bowl, BX - 17, BY); if(soup){ bar(g, BX - 21, BY - 62, 1.5, 74, '#20150f'); bar(g, BX + 20, BY - 62, 1.5, 74, '#20150f'); bar(g, BX - 23, BY - 62, 47, 2, '#3b291b'); const by = BY - 31 + Math.round(Math.sin(t*6))*.5; bar(g, BX, BY - 60, 1, 31, '#171011'); g.drawImage(pot, BX - 9, by); if(often(.25, dt)) P.add({x: BX + rnd(-5, 5), y: by, vx: rnd(-3, 3), vy: rnd(-16, -9), sway: 3, life: rnd(1, 2), s: 1.5, c: '#e9dccb', a: .4, fadeIn: .2}); }
      for(const l of letters){ if(l.t < 0){ const y = l.y + Math.sin(t*1.7 + l.home)*1.6; glow(g, l.x + 6, y + 4, 14, '255,232,180', .28); g.drawImage(l.im, Math.round(l.x), Math.round(y*2)/2); } else if(l.t < .62){ l.t += dt; const u = clamp(l.t/.6, 0, 1), x = lerp(l.x, BX - 6, u), y = lerp(l.y, BY - 9, u) - Math.sin(Math.PI*u)*26; g.save(); g.translate(x + 6, y + 4); g.rotate(u*3.1*(l.home > BX ? -1 : 1)); g.globalAlpha = 1; g.drawImage(l.im, -6, -4); g.restore(); if(l.t >= .62){ flare(1); for(let i = 0; i < 10; i++) P.add({x: BX + rnd(-6, 6), y: BY - 12, vx: rnd(-14, 14), vy: rnd(-40, -18), sway: 4, life: rnd(1.4, 2.6), s: 1.5, c: pick(['#3a2c22', '#6a4a2a', '#241a16'])}); } } }
      if(often(.3 + fuel*.4, dt)) P.add({x: BX + rnd(-9, 9), y: BY - 16, vx: rnd(-7, 7), vy: rnd(-44, -20), sway: 6, life: rnd(.8, 1.9), s: .5, c: pick(['#ffcf6a', '#ff9440'])}); P.step(g, dt); }}; }};
SC.lantern = {floor: '#0c1220', focus: {x: 92, y: 24, w: 172}, make(k){
  const S_ = [[112, 124, 1], [122, 127, 1.6], [134, 131, 2.4], [152, 134, 3], [170, 138, 3.6], [186, 143, 4.4], [192, 149, 5.4], [182, 155, 6.6], [168, 161, 8], [164, 168, 9.6], [176, 176, 11.5], [196, 184, 14], [214, 194, 17]], bed = canvas(344, 192), bg = bed.getContext('2d'), N = 260, pts = [];
  for(let i = 0; i <= N; i++){ const u = i/N*(S_.length - 1), a = Math.min(S_.length - 2, u | 0), f = u - a; pts.push([lerp(S_[a][0], S_[a + 1][0], ease(f)*.5 + f*.5), lerp(S_[a][1], S_[a + 1][1], f), lerp(S_[a][2], S_[a + 1][2], f)]); }
  const paintBed = (from, to)=>{ for(let i = from; i < to; i++){ const [x, y, w] = pts[i], h = Math.max(1, w*.34); for(let j = -w; j <= w; j++) for(let q = 0; q < h; q++){ const X = Math.round(x + j), Y = Math.round(y + q - h/2), e = Math.abs(j)/w, n = hash(X, Y); bg.fillStyle = e > .86 ? '#4a3a3a' : n > .9 ? '#c4ae94' : n > .74 ? '#93806f' : Math.abs(vnoise(X*.28, Y*.5) - .5) < .05 ? '#3d2f30' : '#75645a'; bg.fillRect(X, Y, 1, 1); } } };
  const plain = k.v === 'plain', bough = canvas(120, 46), bo = bough.getContext('2d'); { const R = seeded(21); for(let i = 0; i <= 100; i++){ const u = i/100, x = 118 - u*100, y = 4 + u*9 + Math.sin(u*5)*2, w = lerp(5, 1.5, u); for(let j = 0; j < 3; j++){ const l = 4 + R()*9*(1 - u*.35), a = .5 + R()*1.7; for(let q = 0; q < l; q++){ bo.fillStyle = R() > .5 ? '#16302f' : '#244a44'; bo.fillRect(Math.round(x - Math.cos(a)*q), Math.round(y + Math.sin(a)*q*.9), 1, 1); } } bo.fillStyle = '#2a1a16'; bo.fillRect(Math.round(x), Math.round(y - w/2), 2, Math.ceil(w)); if(R() > .25){ bo.fillStyle = '#e9f2ff'; bo.fillRect(Math.round(x), Math.round(y - w/2 - 1 - R()*2), 2, 2 + (R() > .6 ? 1 : 0)); bo.fillStyle = '#a9c0ea'; bo.fillRect(Math.round(x), Math.round(y - w/2 + 1), 2, 1); } } }
  const boat = sprite(['....................k.', 'kk................kkk.', 'kbkk...........kkkbbk.', 'kabbkkkkkkkkkkkbbbaak.', '.kaabbbbbbbbbbbbaaak..', '..kkaaaaaaaaaaaaakk...', '....kkkkkkkkkkkkk.....'], {k: '#1c120e', b: '#a3673a', a: '#6d4224'});
  const fl = Array.from({length: 96}, (_, i)=> ({x: hash(i, 1)*344, y: hash(i, 2)*192, z: i % 3, p: hash(i, 3)*9})), lamp = sprite(['....kk....', '...k..k...', '..kkkkkk..', '.kggggggk.', '.kgyyyygk.', '.kgywwygk.', '.kgywwygk.', '.kgyyyygk.', '.kggggggk.', '..kkkkkk..', '...kkkk...'], {k: '#2a1c12', g: '#c9781e', y: '#ffd668', w: '#fffbe0'}), P = pool(k);
  const veil = canvas(172, 96), vg = veil.getContext('2d'), LX = 176, TY = 31; let up = 0, upAim = 0, shown = 0, aim = 0, sw = .25, swv = 0, gust = 0; const wind = k.loop('snowwind', .8);
  return {cue(i){ if(i >= 1){ aim = 1; upAim = Math.max(upAim, .75); if(i === 1){ gust = 1; k.play('gust', {gain: .7, or: ['windGust']}); } } }, still(){ shown = 0; aim = 1; if(!plain) paintBed(0, N); shown = N; up = upAim = 1; sw = 0; },
    toy(){ return {x: LX + Math.sin(sw)*46, y: TY + 5 + Math.cos(sw)*46}; },
    touch(){ upAim = 1; aim = 1; swv += 2.2; gust = 1; k.play('lamp', {gain: .8, or: ['woodKnock']}); k.bell([784, 1175], .09, .03); const x = LX + Math.sin(sw)*46; for(let i = 0; i < 22; i++) P.add({x: x + rnd(-4, 4), y: 66, vx: rnd(-34, 34), vy: rnd(-22, 24), ay: 24, life: rnd(.6, 1.4), s: pick([.5, 1]), c: pick(['#ffe9a8', '#ffc55a', '#fff'])}); },
    draw(g, t, dt){ swv += (-sw*9 - swv*.55 + Math.sin(t*.9)*.22)*dt; sw += swv*dt; up += (upAim - up)*Math.min(1, dt*1.5); gust = Math.max(0, gust - dt*.5); if(!plain && shown < N && aim && dt){ const to = Math.min(N, shown + Math.ceil(dt*95)); paintBed(shown | 0, to); const q = pts[Math.min(N, to)]; for(let i = 0; i < 4; i++) P.add({x: q[0] + rnd(-q[2], q[2]), y: q[1], vx: rnd(12, 60), vy: rnd(-22, -5), ay: 12, life: rnd(.5, 1.1), s: pick([.5, 1]), c: '#eaf3ff'}); shown = to; }
      g.drawImage(bed, 0, 0); if(!plain && shown > N*.52) { const a = clamp((shown/N - .52)*8, 0, 1); g.globalAlpha = a; g.drawImage(boat, 182, 143); g.globalAlpha = 1; } const x = LX + Math.sin(sw)*46, y = TY + Math.cos(sw)*46, fk = 1 + .035*Math.sin(t*9) + .03*Math.sin(t*14.1), R_ = lerp(46, 92, up)*fk;
      const X0 = Math.floor(k.vis.x/2), VW = Math.ceil((k.vis.x + k.vis.w)/2) - X0; if(veil.width !== VW) veil.width = VW; vg.setTransform(1, 0, 0, 1, -X0, 0); vg.globalAlpha = 1; vg.globalCompositeOperation = 'copy'; vg.fillStyle = 'rgba(14,20,56,.7)'; vg.fillRect(X0, 0, VW, 96); vg.globalCompositeOperation = 'destination-out'; vg.globalAlpha = .92; const o = glowPic('255,255,255'); vg.drawImage(o, (x - R_)/2, (y - R_)/2 + 4, R_, R_); vg.globalAlpha = .8*up + .1; vg.drawImage(o, (168 - 92)/2, (154 - 44)/2, 92, 46); g.drawImage(veil, X0*2, 0, VW*2, 192);
      glow(g, x, y + 6, R_*.8, '255,178,84', .3 + .18*up); glow(g, x, y + 6, 22, '255,226,150', .7); for(let i = 0; i < 52; i++){ const u = i/52; bar(g, lerp(LX, x, u), lerp(TY - 2, y - 1, u), 1, 1.5, '#1a1210'); } g.drawImage(bough, LX - 20, TY - 14); g.drawImage(lamp, Math.round((x - 5)*2)/2, Math.round(y*2)/2);
      for(const f of fl){ const sp = 9 + f.z*9; if(dt){ f.y += sp*dt; f.x += (Math.sin(t*.8 + f.p)*6 + 5 + gust*120*(.4 + f.z*.4))*dt; if(f.y > 194){ f.y = -3; f.x = Math.random()*344; } if(f.x > 346) f.x -= 348; } const d = Math.hypot(f.x - x, f.y - y); dot(g, f.x, f.y, [.5, 1, 1.5][f.z], d < R_*.55 ? '#fff3cf' : '#dbe8ff', [.55, .75, .9][f.z]); } P.step(g, dt); }}; }};
SC.flies = {drag: true, floor: '#050a0c', focus: {x: 84, y: 66, w: 184}, make(k){
  const N = 46, fl = Array.from({length: N}, (_, i)=> ({x: 60 + hash(i, 1)*224, y: 62 + hash(i, 2)*104, vx: 0, vy: 0, p: hash(i, 3)*20, b: .6 + hash(i, 4)*.8, i})); let lure = null, line = 0, last = 0; const P = pool(k), night = k.loop('crickets', .8);
  const way = u=>{ const a = k.vis; return [lerp(a.x - 14, a.x + a.w + 20, u), 124 + Math.sin(u*7.2)*20 - u*26]; };
  return {cue(i, n){ line = i >= (n || 6) - 1 ? 1 : 0; }, still(){ line = 1; fl.forEach((f, i)=>{ const p = way(i/N); f.x = p[0]; f.y = p[1]; }); }, toy(){ return line ? null : {x: 172, y: 112}; },
    touch(x, y, ph){ if(ph === 'button'){ x = 172; y = 108; } lure = {x, y, t: 1.6}; const now = performance.now(); if(now - last > 420){ last = now; k.bell([pick([1319, 1568, 1760, 2093])], 0, .03); } },
    draw(g, t, dt){ bar(g, k.vis.x, 0, k.vis.w, 192, '#03080f', .28); if(lure && (lure.t -= dt) <= 0) lure = null;
      for(let i = 0; i < 22; i++){ const y = 138 + hash(i, 1)*44, w = 4 + hash(i, 2)*13; bar(g, 172 + (hash(i, 3) - .5)*66 + Math.sin(t*.9 + i)*3, y, w, .5, '#aef3e6', .2 + .3*Math.sin(t*1.9 + i*2)); }
      for(const f of fl){ let tx, ty, pull = 14; if(line){ const u = ((f.i/N + t*.06) % 1), p = way(u); tx = p[0] + Math.sin(t*3 + f.p)*3; ty = p[1] + Math.cos(t*2.6 + f.p)*3; pull = 60; if(Math.abs(tx - f.x) > k.vis.w*.7){ f.x = tx; f.y = ty; f.vx = f.vy = 0; } } else if(lure){ const a = f.p + t*(1.6 + f.b), r = 8 + (f.i % 7)*3.4; tx = lure.x + Math.cos(a)*r; ty = lure.y + Math.sin(a)*r*.8; pull = 46; } else { tx = f.x + Math.cos(t*.7*f.b + f.p)*26; ty = f.y + Math.sin(t*.9*f.b + f.p*2)*18; if(f.x < 60) tx += 30; if(f.x > 284) tx -= 30; if(f.y < 62) ty += 26; if(f.y > 164) ty -= 26; pull = 5; }
        if(dt){ f.vx += (tx - f.x)*pull*dt*.5; f.vy += (ty - f.y)*pull*dt*.5; const d = Math.exp(-dt*(line ? 6 : 3.2)); f.vx *= d; f.vy *= d; f.x += f.vx*dt; f.y += f.vy*dt; } const a = line || lure ? .9 : clamp(.15 + .95*Math.sin(t*1.5*f.b + f.p), 0, 1); if(a <= 0) continue; glow(g, f.x, f.y, 8 + 4*a, '212,255,120', a*.62); dot(g, f.x - .5, f.y - .5, 1, a > .6 ? '#fdffd8' : '#d6f27a', a); if(f.y < 138) dot(g, f.x, 276 - f.y > 180 ? 168 : 282 - f.y, .5, '#c9f58a', a*.35); }
      P.step(g, dt); }}; }};
SC.quake = {quick: true, floor: '#0c0a0a', focus: {x: 92, y: 4, w: 176}, make(k){
  const P = pool(k), lamp = sprite(['..kk..', '.kkkk.', 'kggggk', 'kgwwgk', 'kgwwgk', 'kggggk', '.kkkk.'], {k: '#17100d', g: '#e08a2a', w: '#fff0b0'}), L = [122, 158, 194, 236].map((x, i)=> ({x, a: 0, v: 0, n: 13 + (i % 2)*5})), rope = x=>{ const u = (x - 96)/168; return 14 + 42*u*(1 - u); }, rocks = [];
  const CR = [[[202, 30], [205, 38], [201, 47], [207, 58], [203, 70], [209, 84], [200, 97]], [[203, 70], [193, 78], [189, 90], [178, 99]], [[207, 58], [219, 66], [224, 78], [236, 86]]]; let E = 0, heat = .25, next = .7, big = 1, lastTap = 0; const far = k.loop('rumbleloop', .5);
  const go = v=>{ E = Math.max(E, v); heat = Math.min(1.4, heat + v*.8); k.shake(k.small ? 3.5 : 7, 750); k.play('quake', {gain: v, or: ['earthquakeTone']}); L.forEach(l=>{ l.v += rnd(3.4, 6)*v*(Math.random() < .5 ? -1 : 1); }); k.play('lampchain', {gain: .5*v, at: .15, or: null});
    for(let i = 0; i < 40*v; i++) P.add({x: rnd(k.vis.x, k.vis.x + k.vis.w), y: rnd(-4, 30), vx: rnd(-4, 4), vy: rnd(14, 50), ay: 40, life: rnd(.8, 1.9), s: pick([.5, 1, 1.5]), c: pick(['#b9ada0', '#8b8078', '#d8cdbd'])}); for(let i = 0; i < 20*v; i++) P.add({x: 202 + rnd(-5, 5), y: 17, vx: rnd(-34, 34), vy: rnd(-46, -16), ay: 46, life: rnd(.9, 2), s: pick([1, 1, 1.5]), c: pick(['#ff7a2a', '#ffc04a', '#ff4a22'])});
    for(let i = 0; i < 5*v; i++){ const r = Math.random() < .5; rocks.push({x: r ? rnd(226, 246) : rnd(148, 166), y: r ? 80 : 74, vx: r ? rnd(-34, -16) : rnd(16, 34), vy: -12, s: rnd(1.5, 3.5), t: 0}); } };
  const slope = x=> 74 + 34*(1 - Math.pow(Math.abs(x - 200)/56, 2));
  return {cue(i){ if(i === 1) next = Math.min(next, .5); }, still(){ heat = 1; L.forEach((l, i)=>{ l.a = [.35, -.25, .3, -.4][i]; }); for(let i = 0; i < 30; i++) P.add({x: rnd(k.vis.x, k.vis.x + k.vis.w), y: rnd(0, 70), life: 9, s: 1, c: '#b9ada0'}); },
    toy(){ return {x: 202, y: 62}; }, touch(){ if(performance.now() - lastTap < 350) return; lastTap = performance.now(); k.play('stamp', {gain: .8, or: ['woodKnock']}); go(1); next = 6; },
    draw(g, t, dt){ if((next -= dt) <= 0 && dt){ go(big); big = .62; next = 5.2; } E = Math.max(0, E - dt*.75); heat = Math.max(.25, heat - dt*.16); const fk = .8 + .2*Math.sin(t*5);
      glow(g, 202, 16, 26 + 20*heat, '255,90,30', .5*heat*fk); CR.forEach((c, q)=>{ for(let i = 0; i < c.length - 1; i++) for(let j = 0; j < 10; j++){ const u = j/10, x = lerp(c[i][0], c[i + 1][0], u), y = lerp(c[i][1], c[i + 1][1], u), on = clamp(heat*1.6 - (i + u)*.2 - q*.25, 0, 1); if(on <= 0) continue; bar(g, x - 1, y, 2.5, 1.5, '#7a1a0c', on); bar(g, x - .5, y, 1.5, 1, on > .6 ? '#ffb24a' : '#ff6a26', on*fk); } });
      const jx = E ? rnd(-1, 1)*E : 0; for(let x = 96; x < 264; x += 1) bar(g, x, rope(x) + jx*Math.sin(x), 1, 1, '#17100d'); bar(g, 94, 0, 3, 17, '#241813'); bar(g, 263, 0, 3, 17, '#241813');
      for(const l of L){ l.v += (-l.a*22 - l.v*.9)*dt; l.a += l.v*dt; const y0 = rope(l.x), x = l.x + Math.sin(l.a)*l.n, y = y0 + Math.cos(l.a)*l.n; for(let i = 0; i < 12; i++) bar(g, lerp(l.x, x, i/12), lerp(y0, y, i/12), .5, 1.5, '#17100d'); const f = fk*(1 - E*.5*Math.random()); glow(g, x, y + 3, 24, '255,176,80', .5*f); glow(g, x, y + 3, 9, '255,232,170', .6*f); g.drawImage(lamp, Math.round((x - 3)*2)/2, Math.round(y*2)/2); }
      for(let i = rocks.length - 1; i >= 0; i--){ const r = rocks[i]; r.t += dt; r.vy += 90*dt; r.x += r.vx*dt; r.y += r.vy*dt; const gy = slope(r.x); if(r.y > gy){ r.y = gy; r.vy *= -.42; r.vx *= .97; if(dt && Math.random() < .4) P.add({x: r.x, y: gy, vx: rnd(-8, 8), vy: rnd(-10, -2), life: .5, s: 1, c: '#8b8078'}); } if(r.t > 2.8){ rocks.splice(i, 1); continue; } bar(g, r.x, r.y - r.s, r.s, r.s, '#15110f', clamp(2.8 - r.t, 0, 1)); bar(g, r.x, r.y - r.s, r.s, .5, '#8b8078', clamp(2.8 - r.t, 0, 1)); }
      P.step(g, dt); if(E) bar(g, k.vis.x, k.vis.y, k.vis.w, k.vis.h, '#a5988a', .16*E); far.level(.5 + E); }}; }};
SC.build = {floor: '#0e0b09', focus: {x: 94, y: 42, w: 172}, make(k){
  const P = pool(k), beam = canvas(86, 8), b = beam.getContext('2d'); for(let y = 0; y < 8; y++) for(let x = 0; x < 86; x++){ const e = y === 0 || y === 7 || x === 0 || x === 85, n = vnoise(x*.07 + y*3, y*.9); b.fillStyle = e ? '#1a110b' : y === 1 ? '#c79a60' : n > .68 ? '#7b5430' : n > .3 ? '#9c6f40' : '#ab7d4a'; b.fillRect(x, y, 1, 1); } [[4, 3], [4, 5], [81, 3], [81, 5]].forEach(([x, y])=>{ b.fillStyle = '#3a342f'; b.fillRect(x, y, 1, 1); });
  const ham = sprite(['.kkkkkk.', 'kmmmmmmk', 'kmddddmk', '.kkwwkk.', '...kw...', '...kw...', '...kw...', '...kw...', '...kk...'], {k: '#17110d', m: '#a9b0b8', d: '#6d747e', w: '#8a5f36'}), X = 138, SLOT = [102, 94, 86, 78], laid = []; let cur = {y: 56, v: 0, sw: .3, swv: 0, fall: false}, wait = 3.2, nails = 0, flag = 0, hit = 0; const yard = k.loop('sawing', .35);
  const land = ()=>{ laid.push({y: SLOT[laid.length], sq: 1}); k.play('beam', {gain: 1, or: ['slam']}); k.shake(k.small ? 2 : 4, 260); for(let i = 0; i < 26; i++) P.add({x: X + rnd(0, 86), y: SLOT[laid.length - 1] + 7, vx: rnd(-22, 22), vy: rnd(-20, -3), ay: 20, drag: 1, life: rnd(.5, 1.2), s: pick([1, 1.5]), c: pick(['#c9b79a', '#9a8a72'])}); nails = 1.5; if(laid.length >= SLOT.length){ cur = null; flag = .01; k.bell([784, 988, 1175, 1568], .1, .04); } else { cur = {y: 26, v: 0, sw: .5, swv: 0, fall: false, in: 1}; wait = 3.4; } };
  return {cue(){}, still(){ while(laid.length < 3) laid.push({y: SLOT[laid.length], sq: 0}); }, toy(){ return cur ? {x: X + 43, y: cur.y + 4} : {x: X + 43, y: 76}; },
    touch(){ if(cur && !cur.fall && cur.y > 38){ cur.fall = true; k.play('rope', {gain: .7, or: ['woodKnock']}); } else if(!cur){ nails = 1; flag = Math.max(flag, 1); k.play('hammer', {gain: .8, or: ['woodKnock']}); } },
    draw(g, t, dt){ if(cur){ if(cur.in && cur.y < 56) cur.y = Math.min(56, cur.y + 30*dt); cur.swv += (-cur.sw*5 - cur.swv*.5 + Math.sin(t)*.1)*dt; cur.sw += cur.swv*dt; if(!cur.fall && (wait -= dt) <= 0 && dt && !k.calm){ cur.fall = true; k.play('rope', {gain: .7, or: ['woodKnock']}); }
        if(cur.fall){ cur.v += 300*dt; cur.y += cur.v*dt; cur.sw *= .9; } const x = X + Math.sin(cur.sw)*(cur.fall ? 2 : 7); if(!cur.fall){ for(let y = -2; y < cur.y - 9; y++) bar(g, lerp(X + 43, x + 43, clamp(y/40, 0, 1)), y, 1, 1, '#1b130d'); for(let i = 0; i < 24; i++){ bar(g, lerp(x + 43, x + 14, i/24), cur.y - 10 + i*.42, 1, 1, '#1b130d'); bar(g, lerp(x + 43, x + 72, i/24), cur.y - 10 + i*.42, 1, 1, '#1b130d'); } } g.save(); g.translate(x + 43, cur.y + 4); g.rotate(cur.fall ? 0 : Math.sin(cur.sw*1.3)*.05); g.drawImage(beam, -43, -4); g.restore(); if(cur.fall && cur.y >= SLOT[laid.length]) land(); }
      for(const l of laid){ l.sq = Math.max(0, l.sq - dt*5); const h = 8*(1 - l.sq*.25); g.drawImage(beam, X - l.sq*2, l.y + 8 - h, 86 + l.sq*4, h); }
      if(nails > 0 && laid.length){ nails -= dt; const y = laid[laid.length - 1].y, ph = (t*3.4) % 1, a = ph < .3 ? lerp(-1.1, .15, ph/.3) : lerp(.15, -1.1, (ph - .3)/.7), n = Math.floor(t*3.4); if(n !== hit && ph > .25){ hit = n; k.play('hammer', {gain: .55, or: ['woodKnock']}); [[X + 6, 1], [X + 80, -1]].forEach(([x])=>{ for(let i = 0; i < 5; i++) P.add({x, y, vx: rnd(-24, 24), vy: rnd(-30, -8), ay: 90, life: .4, s: .5, c: '#ffd98a'}); }); } [[X + 6, 1], [X + 80, -1]].forEach(([x, s])=>{ g.save(); g.translate(x + 9*s, y + 1); g.scale(s, 1); g.rotate(-a - .2); g.drawImage(ham, -12, -8); g.restore(); }); }
      if(flag){ flag = Math.min(1, flag + dt*1.2); const x = X + 43, top = 78 - 30*ease(flag); bar(g, x, top, 1.5, 78 - top, '#2a1b11'); for(let i = 0; i < 18; i++){ const w = 9*(1 - i/18), dy = Math.sin(t*5 - i*.45)*(i/9); bar(g, x + 1.5 + i, top + 5 - w/2 + dy, 1, w/2, '#b93034'); bar(g, x + 1.5 + i, top + 5 + dy, 1, w/2, '#3a6fb8'); } }
      P.step(g, dt); }}; }};
SC.bridge = {floor: '#0d0a08', focus: {x: 88, y: 56, w: 168}, make(k){
  const P = pool(k), N = 15, A = 104, B = 240, ropeY = (x, h)=> 92 + h + 20*(1 - Math.pow((x - 172)/68, 2)), on = new Array(N).fill(-1), plank = canvas(9, 4), b = plank.getContext('2d'); [['#1a110b', 0, 0, 9, 4], ['#b98a52', .5, .5, 8, 1], ['#8f6338', .5, 1.5, 8, 1.5]].forEach(([c, x, y, w, h])=>{ b.fillStyle = c; b.fillRect(Math.round(x), Math.round(y), w, Math.ceil(h)); });
  const M = [sprite(['.......kk.', 'rk....kggk', '.rkkkkgggk', '..kgggggkp', '..kgkkgk..', '..k...k...'], {k: '#2a1c18', g: '#a58a7c', r: '#d68d8d', p: '#f0a8a0'}), sprite(['.......kk.', 'rk....kggk', '.rkkkkgggk', '..kgggggkp', '...kggk...', '....kk....'], {k: '#2a1c18', g: '#a58a7c', r: '#d68d8d', p: '#f0a8a0'})], letter = sprite(['dddddd', 'dwwwwd', 'ddwwdd', 'dwrrwd', 'dddddd'], {d: '#8a6a3c', w: '#fbf0d2', r: '#b3202a'});
  let n = 0, clock = .9, run = null, joined = 0; const wind = k.loop('snowwind', .25);
  const lay = ()=>{ if(n >= N) return; const i = n % 2 ? N - 1 - (n >> 1) : n >> 1; on[i] = 0; n++; k.play('hammer', {gain: .6, rate: .95 + n*.018, or: ['woodKnock']}); const x = lerp(A, B, (i + .5)/N); for(let j = 0; j < 6; j++) P.add({x, y: ropeY(x, 3), vx: rnd(-16, 16), vy: rnd(-24, -6), ay: 80, life: .5, s: .5, c: '#e0c08a'}); if(n >= N){ joined = .01; run = {t: -.5}; k.bell([659, 784, 1047], .11, .04); } };
  return {cue(){}, still(){ while(n < N) lay(); on.fill(1); run = {t: 1.3}; joined = 1; }, toy(){ return n < N ? {x: lerp(A, B, (((n % 2 ? N - 1 - (n >> 1) : n >> 1)) + .5)/N), y: 104} : {x: 172, y: 104}; },
    touch(){ if(n < N){ lay(); lay(); clock = .6; } else if(!run || run.t > 2.9){ run = {t: 0, back: run && !run.back}; k.play('squeak', {gain: .6, or: ['creatureCall', 'rodent']}); } },
    draw(g, t, dt){ if(n < N && (clock -= dt) <= 0 && dt){ clock = .42; lay(); } if(joined && dt) joined = Math.min(1, joined + dt); const sway = x=> Math.sin(t*1.4 + x*.03)*.7 + (run && run.t > 0 && run.t < 2.6 ? Math.sin(t*16)*.4 : 0);
      [[A - 4, '#8f2126', '#e0625c'], [B + 1, '#274f8c', '#6ea0e4']].forEach(([x, c, hi], q)=>{ bar(g, x, 68, 3.5, 34, '#1a110b'); bar(g, x + 1, 69, 1.5, 32, '#7a5532'); const l = [x + 1.5, 64]; glow(g, l[0], l[1], 10 + 16*joined, q ? '120,170,255' : '255,130,110', .3 + .6*joined); bar(g, l[0] - 2, l[1] - 2.5, 4, 5, c); bar(g, l[0] - 1, l[1] - 1.5, 2, 3, joined ? '#fff6dc' : hi); });
      for(let x = A; x <= B; x++){ const s = sway(x); bar(g, x, ropeY(x, -17) + s, 1, 1, '#2a1b11'); bar(g, x, ropeY(x, 2) + s, 1, 1, '#2a1b11'); if((x - A) % 17 === 0) for(let y = -17; y < 2; y++) bar(g, x, ropeY(x, y) + s, .5, 1, '#2a1b11'); }
      on.forEach((v, i)=>{ if(v < 0) return; on[i] = v = Math.min(1, v + dt*5); const x = lerp(A, B, (i + .5)/N), y = ropeY(x, 0) + sway(x) - (1 - v)*14; g.globalAlpha = v; g.drawImage(plank, Math.round((x - 4.5)*2)/2, Math.round(y*2)/2); g.globalAlpha = 1; });
      if(run){ run.t += dt; const u = clamp(run.t/2.6, 0, 1); if(run.t > 0 && u < 1){ const f = run.back ? 1 - u : u, x = lerp(A - 2, B + 2, f), y = ropeY(x, -5.5) + sway(x) - Math.abs(Math.sin(run.t*15))*1.5; g.save(); g.translate(Math.round(x*2)/2, Math.round(y*2)/2); if(run.back) g.scale(-1, 1); g.drawImage(M[run.t*14 % 2 | 0], -5, 0); g.drawImage(letter, -4, -5); g.restore(); } }
      P.step(g, dt); }}; }};
SC.dry = {own: true, floor: '#1a130b', focus: {x: 72, y: 33, w: 200}, make(k){
  const sky = ramp([[126, 190, 214], [168, 214, 218], [226, 234, 206], [250, 236, 190]], 7), grass = ramp([[46, 82, 40], [72, 116, 48], [108, 150, 58], [156, 184, 78]], 7), L = y=> 172 - 25 - (y - 88)*1.5 - 5*vnoise(y*.1, 3), R = y=> 172 + 26 + (y - 88)*1.6 + 5*vnoise(y*.1, 8), pts = []; for(let y = 0; y < 12; y++) for(let x = 0; x < 30; x++) pts.push([x*12 + hash(x, y)*11, 84 + y*9 + hash(y, x)*8]);
  const cell = (x, y)=>{ let a = 1e9, b = 1e9; const cy = Math.floor((y - 84)/9), cx = Math.floor(x/12); for(let j = cy - 2; j <= cy + 1; j++) for(let i = cx - 2; i <= cx + 1; i++){ if(j < 0 || j > 11 || i < 0 || i > 29) continue; const p = pts[j*30 + i], d = Math.hypot(x - p[0], (y - p[1])*1.5); if(d < a){ b = a; a = d; } else if(d < b) b = d; } return b - a; };
  const back = paint(344, 192, (x, y, di)=>{ const hz = 78 - 9*vnoise(x*.03, 1) - 4*vnoise(x*.09, 4), hz2 = 70 - 16*vnoise(x*.026 + 4, 2) - 3*vnoise(x*.11, 3);
    const dx = x - 172, deck = 64 + dx*dx*.0032, arch = dx*dx/(27*27) + (y - 92)*(y - 92)/(21*21); if(Math.abs(dx) < 70 && y >= deck - 6 && y < 92 && arch > 1){ const ring = arch < 1.4, row = Math.floor((y - deck)/5), jo = (x + row*5) % 11 === 0 || (y - Math.floor(deck)) % 5 === 0; if(y < deck - 1) return (x + 1) % 9 === 0 ? [78, 70, 70] : y < deck - 5 ? [226, 214, 190] : [176, 162, 146]; if(y < deck + 1) return [92, 82, 80]; if(ring) return Math.floor(Math.atan2(y - 92, dx)*9) % 2 ? [204, 188, 162] : [166, 150, 132]; const n = hash(x >> 2, y >> 2); return jo ? [98, 88, 84] : n > .8 ? [120, 138, 84] : n > .45 ? [170, 156, 138] : [150, 136, 122]; }
    if(y > 87 && x > L(y) && x < R(y)){ const e = Math.min(x - L(y), R(y) - x); if(e < 2) return [96, 66, 42]; const c = cell(x, y); return c < 1.5 ? [104, 70, 46] : c < 2.6 ? [222, 190, 138] : hash(x, y) > .93 ? [150, 112, 76] : di > .5 + (y - 125)/90 ? [206, 168, 116] : [194, 154, 104]; }
    if(y > hz || y > 87){ const n = vnoise(x*.4, y*.6); return y > 90 && hash(x, y*3) > .988 ? (x % 2 ? [255, 244, 180] : [246, 250, 240]) : grass(.78 - (y - 70)/150 + (n - .5)*.4, di); } if(y > hz2) return di > .6 ? [140, 180, 132] : [126, 166, 124]; return sky(y/74, di); });
  k.back = back; const pad = k.v === 'pad' ? sprite(['.....gggggg......', '...gggllllggg..gg', '..ggllllllllgggg.', '.ggllggllgglllgg.', '..gggllllllllggg.', '....ggggggggg....'], {g: '#2f6b3a', l: '#63ab4e'}) : null, bloom = sprite(['..p.p..', '.pwpwp.', 'ppwywpp', '.pwwwp.', '..ppp..'], {p: '#e07aa8', w: '#ffd9e8', y: '#ffd35c'});
  const P = pool(k), drops = [], plants = [], SPOT = [[170, 107], [150, 101], [193, 103], [183, 113], [140, 111], [208, 111], [160, 115]]; let wet = 0, aimWet = 0, sq = 0, n = 0, auto = 2; const day = k.loop('meadow', .5);
  const squeeze = m=>{ sq = 1; for(let i = 0; i < m; i++){ const s = SPOT[n++ % SPOT.length]; drops.push({x: s[0], y: 52, to: s[1], v: 0, d: i*.16}); } k.play('squeeze', {gain: .5, or: ['berryPlip']}); };
  return {cue(i){ if(i === 1 && auto > .2) auto = .2; }, still(){ aimWet = wet = .5; SPOT.slice(0, 3).forEach((s, i)=> plants.push({x: s[0], y: s[1], t: 9, k: i})); }, toy(){ return {x: 172 + Math.sin(k.tt*.5 || 0)*5, y: 46}; }, touch(){ auto = 1e9; squeeze(3); },
    draw(g, t, dt){ k.tt = t; if((auto -= dt) <= 0 && dt){ auto = 1e9; squeeze(1); } wet += (aimWet - wet)*Math.min(1, dt*2); sq = Math.max(0, sq - dt*2.4);
      if(wet > .02) for(let y = 0; y < 26; y++){ const w = Math.sqrt(Math.max(0, 1 - Math.pow((y - 13)/13, 2)))*62*wet; if(w < 1) continue; bar(g, 172 - w, 97 + y*wet*.9 + 6*(1 - wet), w*2, 1, y < 2 ? '#8a6a48' : '#4f93ae', .5 + .4*wet); if((y + (t*3 | 0)) % 5 === 0) bar(g, 172 - w*.6 + Math.sin(t + y)*6, 97 + y*wet*.9 + 6*(1 - wet), w*.7, .5, '#dff4f4', .7); }
      if(pad){ [[136, 99, 0], [190, 103, 1]].forEach(([x, y, q])=>{ const by = wet > .4 ? Math.sin(t*1.8 + q)*1.2 : 0; bar(g, x + 2, y + 6, 13, 1, '#6d4a2e', .6); g.drawImage(pad, x, Math.round((y + by)*2)/2); if(q) g.drawImage(bloom, x + 5, Math.round((y - 4 + by)*2)/2); }); }
      for(const p of plants){ p.t += dt; const h = Math.min(1, p.t*1.6), H = (7 + p.k % 3*2)*ease(h); for(let i = 0; i < H; i++) bar(g, p.x + Math.sin(t*1.6 + p.k + i*.2)*i*.09, p.y - i, 1, 1, i < 2 ? '#3e7a34' : '#6bb04a'); if(h > .4){ bar(g, p.x + 1, p.y - H*.45, 2.5*h, 1, '#7cc455'); bar(g, p.x - 2, p.y - H*.6, 2*h, 1, '#7cc455'); } if(h >= 1){ const c = ['#ffd94f', '#ff8fa0', '#ffffff'][p.k % 3], x = p.x + Math.sin(t*1.6 + p.k + H*.2)*H*.09, y = p.y - H; bar(g, x - 1.5, y - .5, 4, 1.5, c); bar(g, x - .5, y - 1.5, 1.5, 4, c); bar(g, x - .5, y - .5, 1.5, 1.5, '#d98a1e'); } }
      const cx = 172 + Math.sin(t*.5)*5, sy = 1 - sq*.35, sx = 1 + sq*.2; [[0, 3, 15], [-13, 5, 9], [13, 5, 10], [-5, -3, 9], [7, -2, 8]].forEach(([x, y, r], i)=>{ for(let j = -r; j <= r; j++){ const w = Math.sqrt(r*r - j*j); if(y + j > 9) continue; bar(g, cx + (x - w)*sx, 43 + (y + j)*sy*.72, w*2*sx, 1, y + j > 5 ? '#8fa3b8' : y + j > 0 ? '#c3d1dd' : '#eef4f6'); } });
      for(let i = drops.length - 1; i >= 0; i--){ const d = drops[i]; if((d.d -= dt) > 0) continue; d.v += 120*dt; d.y += d.v*dt; bar(g, d.x - .5, d.y - 3, 1.5, 3, '#4f9fd0'); bar(g, d.x - 1, d.y, 2.5, 2, '#9fdcf2'); if(d.y >= d.to){ drops.splice(i, 1); aimWet = Math.min(1, aimWet + .15); k.play('drip', {gain: .7, rate: rnd(.8, 1.2), or: ['wetPlip']}); for(let j = 0; j < 9; j++) P.add({x: d.x, y: d.to, vx: rnd(-20, 20), vy: rnd(-34, -10), ay: 110, life: .5, s: 1, c: pick(['#bfeaf7', '#e3c892'])}); if(plants.length < 7) plants.push({x: d.x + 3, y: d.to, t: -.15, k: plants.length}); } }
      P.step(g, dt); }}; }};
SC.rain = {quick: true, floor: '#0a120d', focus: {x: 84, y: 26, w: 176}, make(k){
  const P = pool(k), N = 64, dr = Array.from({length: N}, (_, i)=> ({x: hash(i, 1)*210 + 70, y: hash(i, 2)*192, v: 210 + hash(i, 3)*90})), rip = [], LX = 205, LY = 62; let wet = 1, aim = 1, fill = .35, ang = 0, angv = 0, pour = 0, sun = 0, age = 0; const rain = k.loop('rain', 1);
  const leaf = canvas(52, 22), l = leaf.getContext('2d'); for(let x = 0; x < 52; x++){ const u = x/51, w = Math.sin(Math.PI*Math.pow(u, .8))*7.5, m = 8 + Math.sin(u*Math.PI)*5; for(let y = -w; y <= w; y++){ const Y = Math.round(m + y); l.fillStyle = Math.abs(y) > w - 1 ? '#123a22' : Math.abs(y) < .8 ? '#a4d66a' : (x + Math.abs(y)*1.5 | 0) % 7 === 0 ? '#2f7a3a' : y < 0 ? '#57aa49' : '#3f8f42'; l.fillRect(x, Y, 1, 1); } }
  const beams = Array.from({length: 4}, (_, q)=>{ const c = canvas(172*Q, 150*Q), b = c.getContext('2d'); b.scale(Q, Q); b.translate(-60, 0); for(let y = 0; y < 150; y += 2) bar(b, 150 + q*13 - y*.42 - 1 + q*2, y, 7 + q*2 + y*.05, 2, '#fff3b4', 1 - y/170); return c; }), bow = canvas(172*Q, 84*Q), bw = bow.getContext('2d');
  bw.scale(Q, Q); bw.translate(-82, -30); ['#e8625a', '#f0a24a', '#f4e070', '#7ccf72', '#5aa9e0', '#8d78d0'].forEach((c, i)=>{ const r = 74 - i*2.2; for(let a = 0; a < 150; a++){ const th = Math.PI*(1.04 + a/150*.92); bar(bw, 168 + Math.cos(th)*r*1.05, 112 + Math.sin(th)*r, 1.8, 2, c, .34); } });
  return {cue(i){ if(i >= 1) aim = 0; }, still(){ aim = wet = 0; sun = 1; }, toy(){ return {x: LX - 18, y: LY}; },
    touch(){ angv -= 9; pour = .7; aim = 0; k.play('pour', {gain: .9*(.5 + fill), or: ['splash']}); },
    draw(g, t, dt){ age += dt; if(age > 5.5) aim = 0; wet += (aim - wet)*Math.min(1, dt*.8); sun += ((wet < .35 ? 1 : 0) - sun)*Math.min(1, dt*.8); rain.level(wet); if(aim === 0 && !k.sang && wet < .4){ k.sang = 1; k.play('bird', {gain: .5, or: ['creatureCall', 'bird']}); }
      bar(g, k.vis.x, k.vis.y, k.vis.w, k.vis.h, '#0b2230', .42*wet);
      if(sun > .02){ beams.forEach((b, q)=>{ g.globalAlpha = (.17 + .05*Math.sin(t*.7 + q*2))*sun; g.drawImage(b, 60, 0, 172, 150); }); g.globalAlpha = Math.min(1, sun); g.drawImage(bow, 82, 30, 172, 84); g.globalAlpha = 1; }
      const on = Math.round(N*clamp(wet*1.1, 0, 1)); for(let i = 0; i < on; i++){ const d = dr[i]; if(dt){ d.y += d.v*dt; d.x -= d.v*.13*dt; if(d.y > 130 + hash(i, 7)*50){ if(d.x > 120 && d.x < 226 && rip.length < 26) rip.push({x: d.x, y: d.y, t: 0}); d.y = -8; d.x = rnd(k.vis.x, k.vis.x + k.vis.w + 24); } } bar(g, d.x, d.y, .5, 6, '#d5ecf6', .55); bar(g, d.x - .5, d.y + 5, .5, 3, '#d5ecf6', .75); }
      if(rip.length < 8 && often(.05, dt)) rip.push({x: rnd(135, 210), y: rnd(132, 176), t: 0}); for(let i = rip.length - 1; i >= 0; i--){ const r = rip[i]; r.t += dt; if(r.t > .7){ rip.splice(i, 1); continue; } for(let j = 0; j < 12; j++){ const a = j/12*TAU; dot(g, r.x + Math.cos(a)*r.t*9, r.y + Math.sin(a)*r.t*2.6, .5, '#e9fbff', .8*(1 - r.t/.7)); } }
      if(dt){ fill = clamp(fill + dt*.2*wet - (pour > 0 ? dt*1.4 : 0), 0, 1); angv += ((fill*.16 - .05 - ang)*40 - angv*3.4)*dt; ang += angv*dt; if(pour > 0){ pour -= dt; for(let i = 0, m = dt*120; i < m; i++) P.add({x: LX - 48 + rnd(-3, 3), y: LY + 6 + rnd(0, 4), vx: rnd(-14, 2), vy: rnd(0, 20), ay: 170, life: rnd(.5, .8), s: pick([1, 1.5, 2]), c: pick(['#a9e2f4', '#e4fbff', '#6fbfe0'])}); } else if(often(.07, dt)) P.add({x: LX - 48, y: LY + 6, vy: 10, ay: 150, life: .7, s: 1, c: '#cdeffa'}); }
      view(); g.save(); g.translate(LX, LY); g.rotate(-ang - .12); g.drawImage(leaf, -50, -9); if(fill > .05) for(let x = 0; x < 30*fill + 6; x++) bar(g, -24 - 15*fill + x - 3, 1 - fill*1.5, 1, 1.5 + fill*1.6, x % 9 === 3 ? '#ffffff' : '#9fdcf0', .85); g.restore(); view(k.vis); bar(g, LX - 1, LY - 1, 40, 2, '#21402a'); bar(g, LX + 20, LY - 2, 60, 3, '#2c2018');
      P.step(g, dt); }}; }};
const CSS = `:is(.sfx-cv, .sfx-back){position:absolute; left:0; top:0; image-rendering:pixelated; pointer-events:none;} .sfx-cv{will-change:transform;} /* its own layer: a new frame repaints nothing beside it */
body.sty-staging.sfx-over > :is(#appWrap, #nav3Tabs, #autumnWeatherLayerBack, #autumnWeatherLayerMid, #autumnWeatherLayer){visibility:hidden;} body.sty-staging.sfx-over #appWrap *, body.sty-staging.sfx-over #appWrap *::before, body.sty-staging.sfx-over #appWrap *::after{animation-play-state:paused !important;} /* the village lives on behind the picture and every frame lays it out again; sty-staging goes before the picture fades */
.sfx-floor{position:absolute; left:0; right:0; bottom:0; pointer-events:none;}
.sfx-pad{position:absolute; left:0; right:0; top:0; z-index:59; touch-action:none; cursor:pointer;}
.sfx-toy{position:absolute; left:0; top:0; z-index:59; width:56px; height:56px; margin:-28px 0 0 -28px; padding:0; border:0; background:none; cursor:pointer; -webkit-tap-highlight-color:transparent; pointer-events:auto;}
.sfx-toy::before, .sfx-toy::after{content:''; position:absolute; inset:9px; border-radius:50%; border:2px solid #fff4c9; box-shadow:0 0 0 1px rgba(20,12,4,.55), inset 0 0 0 1px rgba(20,12,4,.35); opacity:0;}
.sfx-toy.is-new::before{animation:sfxRing 1.9s ease-out infinite;} .sfx-toy.is-new::after{animation:sfxRing 1.9s ease-out .55s infinite;}
.sfx-toy.is-off{visibility:hidden;}
.sty-has-fx .sty-stg-foot{pointer-events:none;} .sty-has-fx .sty-stg-box{pointer-events:auto;} /* the picture beside the speakers takes the drag too */
.sfx-toy:focus-visible{outline:3px solid #fff4c9; outline-offset:-6px; border-radius:50%;}
.sfx-toy b{position:absolute; left:50%; top:calc(100% - 6px); transform:translateX(-50%); padding:2px 9px; border-radius:9px; background:rgba(20,13,6,.78); color:#fff4c9; font:700 12px/1.4 'Baloo 2',system-ui,sans-serif; white-space:nowrap; transition:opacity .4s ease; pointer-events:none;}
.sfx-toy:not(.is-new) b, .sfx-card .sfx-toy b{opacity:0;}
.sfx-still .sfx-toy::before, .sfx-still .sfx-toy::after{animation:none; opacity:.9;} .sfx-still .sfx-toy::after{display:none;}
@keyframes sfxRing{0%{transform:scale(.35); opacity:0;} 25%{opacity:.95;} 100%{transform:scale(1.12); opacity:0;}}
.sfx-card{position:relative; width:100%; aspect-ratio:2.5; overflow:hidden; border-radius:14px; background:#14100c; box-shadow:0 0 0 2px #fff8e6, 0 0 0 4px var(--sfx-rim, #6b4421), 0 8px 20px rgba(0,0,0,.35); pointer-events:auto; transform-origin:50% 100%; margin-bottom:2px;}
.sfx-card .sfx-bg{position:absolute; background-repeat:no-repeat; image-rendering:pixelated;}
@media (prefers-reduced-motion: no-preference){ .sfx-card{transition:opacity .35s ease, transform .35s cubic-bezier(.3,1.5,.5,1);} .sfx-card.is-out{opacity:0; transform:translateY(8px) scale(.94);} }
.dialogue-dock.is-collapsed .sfx-card{display:none;}`;
function ensureCss(){ if(!document.getElementById('sfx-style')){ const s = document.createElement('style'); s.id = 'sfx-style'; s.textContent = CSS; document.head.appendChild(s); } }
const live = new Set();
function mount(host, kind, o){
  const D = SC[kind]; if(!D || !host) return null; o = o || {}; const own = typeof D.own === 'function' ? D.own(o.v) : !!D.own; ensureCss(); loadSounds();
  const of = f=> typeof f === 'function' ? f(o.v) : f, pic = o.pic || of(D.pic) || [344, 192, 0], PW = pic[0], PH = pic[1], OY = pic[2] || 0, small = !!o.small, calm = still();
  const cv = document.createElement('canvas'); cv.className = 'sfx-cv'; cv.setAttribute('aria-hidden', 'true'); const g = cv.getContext('2d'), bg = o.bg || null, k = {v: o.v || '', small, calm, PW, PH, Q, g, vis: {x: 0, y: 0, w: PW, h: PH}, s: 1, play: (n, p)=>{ if(!k.dead) play(n, p); }, bell, rig: null, lines: o.lines || 6};
  const pad = D.drag ? document.createElement('div') : null, toy = document.createElement('button'), loops = [];
  k.loop = (n, v)=>{ const l = loop(n, v); loops.push(l); return l; };
  k.shake = (px, ms)=>{ const el = o.shakeEl || cv.parentElement; if(!el || calm || level() === 'low' || !el.animate) return; const f = []; for(let i = 0; i < 9; i++) f.push({transform: `translate(${rnd(-px, px)*(1 - i/9)}px, ${rnd(-px, px)*(1 - i/9)}px)`}); f.push({transform: 'none'}); el.animate(f, {duration: ms || 700}); };
  toy.type = 'button'; toy.className = 'sfx-toy is-new'; toy.setAttribute('aria-label', o.label || kind); toy.innerHTML = '<b></b>'; toy.firstChild.textContent = o.label || ''; if(!o.label) toy.firstChild.remove();
  if(pad) pad.className = 'sfx-pad';
  const under = o.under || host; if(calm) under.classList.add('sfx-still');
  function layout(){ const W = host.clientWidth || 1, H = host.clientHeight || 1, v = k.vis; k.W = W;
    if(small){ const f = o.focus || of(D.focus) || {x: 60, y: 40, w: 224}; k.s = W/f.w; v.x = f.x; v.y = f.y; v.w = f.w; v.h = Math.min(PH - f.y, H/k.s); }
    else { k.s = Math.max(W/PW, H*(W < 700 && H > W ? .66 : .88)/PH); v.w = Math.min(PW, W/k.s); v.x = (PW - v.w)/2 + clamp(D.cx || 0, -(PW - v.w)/2, (PW - v.w)/2); v.x = Math.round(v.x*Q)/Q;   v.y = 0; v.h = Math.min(PH, H/k.s); }
    cv.width = Math.ceil(v.w*Q); cv.height = Math.ceil(v.h*Q); cv.style.width = cv.width/Q*k.s + 'px'; cv.style.height = cv.height/Q*k.s + 'px'; g.imageSmoothingEnabled = false;
    if(bg && own) bg.style.backgroundImage = 'none'; else if(bg){ const nat = pic[3] || PH; Object.assign(bg.style, {inset: 'auto', left: -v.x*k.s + 'px', top: -(v.y + OY)*k.s + 'px', width: PW*k.s + 'px', height: nat*k.s + 'px', backgroundSize: '100% 100%'}); }
    if(floor){ const ph = PH*k.s; floor.style.top = ph*.74 + 'px'; floor.style.background = `linear-gradient(transparent, ${D.floor || '#0d0a08'} ${Math.round(ph*.26)}px)`; floor.style.display = small || ph >= H*1.02 ? 'none' : ''; }
    if(pad) pad.style.height = Math.min(H, v.h*k.s) + 'px'; }
  const floor = small ? null : document.createElement('div'); if(floor) floor.className = 'sfx-floor';
  (o.before ? host.insertBefore(cv, o.before) : host.appendChild(cv)); if(floor) cv.after(floor); if(pad) under.appendChild(pad); under.appendChild(toy);
  layout(); const sc = D.make(k); k.rig = sc; let under0 = null; backdrop();
  function backdrop(){ if(!k.back) return; const c = under0 || document.createElement('canvas'), b = c.getContext('2d'), v = k.vis; c.width = cv.width; c.height = cv.height; c.style.width = cv.style.width; c.style.height = cv.style.height; b.imageSmoothingEnabled = false; b.setTransform(Q, 0, 0, Q, -v.x*Q, -v.y*Q); b.drawImage(k.back, 0, 0, 344, 192); if(!under0){ under0 = c; c.className = 'sfx-back'; c.setAttribute('aria-hidden', 'true'); cv.before(c); } }
  const me = {el: cv, toy, kind, ended: false, touched: 0, cue(i, n){ if(me.ended) return; k.line = i; call(sc.cue, i, n); if(calm) frame0(); }, touch(x, y){ hit(x, y, 'tap'); }, stop, layout: relay, k, sc};
  function relay(){ if(me.ended) return; layout(); backdrop(); if(calm) frame0(); }
  function first(){ toy.classList.remove('is-new'); if(!me.touched++) call(o.onToy, kind); }
  function hit(x, y, phase){ if(me.ended) return; const t = call(sc.toy); if(x == null){ x = t ? t.x : PW/2; y = t ? t.y : PH/2; phase = 'button'; } call(sc.touch, x, y, phase); first(); if(calm) frame0(); }
  const at = e=>{ const r = cv.getBoundingClientRect(); return [(e.clientX - r.left)/k.s + k.vis.x, (e.clientY - r.top)/k.s + k.vis.y]; };
  toy.addEventListener('click', e=>{ e.stopPropagation(); hit(); });
  if(pad){ let down = null, moved = 0, go = 0, pt = null; pad.addEventListener('pointerdown', e=>{ down = [e.clientX, e.clientY]; moved = 0; try{ pad.setPointerCapture(e.pointerId); }catch(x){} hit(...at(e), 'down'); });
    pad.addEventListener('pointermove', e=>{ if(!down) return; moved = Math.max(moved, Math.hypot(e.clientX - down[0], e.clientY - down[1])); if(moved <= 4) return; pt = {clientX: e.clientX, clientY: e.clientY}; if(!go) go = requestAnimationFrame(()=>{ go = 0; hit(...at(pt), 'move'); }); }, {passive: true});
    ['pointerup', 'pointercancel'].forEach(n=> pad.addEventListener(n, ()=>{ down = null; })); toy.style.pointerEvents = 'none';
    pad.addEventListener('click', e=>{ const r = toy.getBoundingClientRect(), on = !toy.classList.contains('is-off') && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; if(moved > 8 || small || on) e.stopPropagation(); if(on && moved <= 8) hit(); moved = 0; }); }
  let raf = 0, nap = 0, last = 0, t = 0, was = ''; const quick = D.quick && level() !== 'low';
  function put(){ const q = call(sc.toy), v = k.vis; if(!q){ toy.classList.add('is-off'); return; } const x = clamp((q.x - v.x)*k.s, 30, k.W - 30), y = clamp((q.y - v.y)*k.s, 30, v.h*k.s - 20), at = `translate(${Math.round(x)}px, ${Math.round(y)}px)`; toy.classList.toggle('is-off', x !== (q.x - v.x)*k.s && !!q.free); if(at !== was) toy.style.transform = was = at; }
  function draw(dt){ const v = k.vis; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cv.width, cv.height); g.setTransform(Q, 0, 0, Q, -v.x*Q, -v.y*Q); view(v); call(sc.draw, g, t, dt); view(); put(); }
  function frame0(){ call(sc.still); t = 20; draw(0); put(); }
  function wait(){ const ms = quick && !(me.cost > .5) ? 33 : 50; nap = setTimeout(()=>{ if(!me.ended) raf = requestAnimationFrame(tick); }, ms - 14); }
  function tick(now){ if(me.ended) return; if(!cv.isConnected){ stop(); return; } const dt = Math.min(.066, last ? (now - last)/1000 : .05); last = now; t += dt; const c0 = performance.now(); draw(dt); const c = performance.now() - c0; me.cost = (me.cost || c)*.9 + c*.1; me.frames = (me.frames || 0) + 1;
    if(me.frames === 24 && me.cost > 9) k.few = 1;   wait(); }
  const cover = small || host.closest('.is-hosted') ? 0 : setTimeout(()=>{ if(!me.ended) document.body.classList.add('sfx-over'); }, 900);
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(()=> relay()) : null; if(ro) ro.observe(host);
  function stop(){ if(me.ended) return; me.ended = k.dead = true; cancelAnimationFrame(raf); clearTimeout(nap); clearTimeout(cover); document.body.classList.remove('sfx-over'); live.delete(me); if(ro) ro.disconnect(); loops.forEach(l=> l.stop()); cv.remove(); if(under0) under0.remove(); if(floor) floor.remove(); if(pad) pad.remove(); toy.remove(); }
  live.add(me); if(calm) frame0(); else raf = requestAnimationFrame(tick);
  return me;
}
function card(dock, kind, o){ const D = SC[kind]; if(!D || !dock) return null; o = o || {}; ensureCss(); const el = document.createElement('div'); el.className = 'sfx-card is-out';
  const b = document.createElement('div'); b.className = 'sfx-bg'; if(!(typeof D.own === 'function' ? D.own(o.v) : D.own) && o.bg) b.style.backgroundImage = `url('${o.bg}')`; el.appendChild(b); dock.insertBefore(el, dock.firstChild);
  const m = mount(el, kind, Object.assign({}, o, {small: true, bg: b, shakeEl: el})), t0 = Date.now(); if(!m){ el.remove(); return null; } requestAnimationFrame(()=> el.classList.remove('is-out'));
  let gone = false; const bye = ()=>{ if(gone) return; gone = true; el.classList.add('is-out'); setTimeout(()=>{ m.stop(); el.remove(); }, m.k.calm ? 0 : 360); };
  return {el, m, cue: m.cue, close(now){ if(now) bye(); else setTimeout(bye, Math.max(0, 6000 - (Date.now() - t0))); }}; }
const S = root.StoryFx = {mount, card, kinds: SC, live, sounds: snd, loadSounds, stopAll(){ [...live].forEach(m=> m.stop()); }};
})(typeof window !== 'undefined' ? window : globalThis);
