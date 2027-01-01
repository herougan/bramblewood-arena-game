// 2027-01-02 (package STORYFX1, owner 02:43: "if deserved, I want a good nice effect ... night sky, comets, shining algae in the waves, fire burning, construction noises ... to make our story from
// 0-40+ interactive and entertaining"): living pictures for the story. Behind the speakers in a big beat, in a strip over the line in a small one (bramblewood-story2.js names the scene of each beat).
//   StoryFx.mount(host, kind, opts) → {el, cue(line), touch(), stop(), ended}      opts {bg, pic:[w, h, from y], small, label, lines, under: an element the toy's pad goes into}
// One canvas at twice the picture's own pixels (never the screen's), 30 frames a second (20 on Low), stopped with the talk or while the page is hidden. Each scene: one turn that falls on a line, ONE toy, one sound.
// Effects None or reduced motion: the turned picture, drawn once (a toy still answers, without movement). Everything is drawn here or is a picture the game has. Refers to: (a) Night in the Woods, things in the street answer
// a poke · (b) juice (Jonasson and Purho); docs/knowledge/story-scenes.md, docs/design/storyfx1/plan.md.
(function(root){
'use strict';
const Q = 2, TAU = Math.PI*2, clamp = (v, a, b)=> v < a ? a : v > b ? b : v, lerp = (a, b, t)=> a + (b - a)*t, ease = t=>{ t = clamp(t, 0, 1); return t*t*(3 - 2*t); };
const rnd = (a, b)=> a + Math.random()*(b - a), pick = a=> a[Math.random()*a.length | 0];
const canvas = (w, h)=>{ const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const call = (f, ...a)=>{ try{ return f && f(...a); }catch(e){ if(root.__fxDebug) console.error(e); } };
const LV = ['none', 'low', 'med', 'high'];
function level(){ if(S.forceLevel) return S.forceLevel; try{ if(typeof fxLevel === 'function') return fxLevel(); }catch(e){} return 'high'; }
function still(){ if(level() === 'none') return true; try{ return !!matchMedia('(prefers-reduced-motion: reduce)').matches && !S.forceLevel; }catch(e){ return false; } }
// a repeatable noise: the same rock, stars and waves every time
function seeded(n){ let s = n || 7; return ()=>{ s = (s*16807) % 2147483647; return (s - 1)/2147483646; }; }
const hash = (x, y)=>{ const n = Math.sin(x*127.1 + y*311.7)*43758.5453; return n - Math.floor(n); };
function vnoise(x, y){ const xi = Math.floor(x), yi = Math.floor(y), u = ease(x - xi), v = ease(y - yi); return lerp(lerp(hash(xi, yi), hash(xi + 1, yi), u), lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v); }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v=> (v + .5)/16);
// a picture painted pixel by pixel at the game's own picture size: fn(x, y, dither 0..1) → [r, g, b] or [r, g, b, a]
function paint(w, h, fn){ const c = canvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
  for(let y = 0, i = 0; y < h; y++) for(let x = 0; x < w; x++, i += 4){ const p = fn(x, y, BAYER[(y & 3)*4 + (x & 3)]); if(!p) continue; d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = p[3] == null ? 255 : p[3]; }
  g.putImageData(im, 0, 0); return c; }
// stepped colours with a dithered edge between two steps, as the pixel pictures have
function ramp(stops, steps){ return (t, di)=>{ let k = clamp(t, 0, .9999)*steps; k = Math.floor(k) + (k % 1 > di ? 1 : 0); const u = clamp(k/steps, 0, 1)*(stops.length - 1), i = Math.min(stops.length - 2, Math.floor(u)), f = u - i, a = stops[i], b = stops[i + 1]; return [lerp(a[0], b[0], f) | 0, lerp(a[1], b[1], f) | 0, lerp(a[2], b[2], f) | 0]; }; }
// a sprite from letters; pal: letter → colour
function sprite(rows, pal){ const c = canvas(Math.max(...rows.map(r=> r.length)), rows.length), g = c.getContext('2d'); rows.forEach((r, y)=>{ for(let x = 0; x < r.length; x++){ const k = pal[r[x]]; if(k){ g.fillStyle = k; g.fillRect(x, y, 1, 1); } } }); return c; }
// a soft round light in six steps
const GLOW = new Map();
function glowPic(rgb){ if(!GLOW.has(rgb)){ const n = 64, c = canvas(n, n), g = c.getContext('2d'), r = g.createRadialGradient(n/2, n/2, 0, n/2, n/2, n/2); [[0, 1], [.14, .8], [.3, .46], [.5, .2], [.75, .06], [1, 0]].forEach(([p, a])=> r.addColorStop(p, `rgba(${rgb},${a})`)); g.fillStyle = r; g.fillRect(0, 0, n, n); GLOW.set(rgb, c); } return GLOW.get(rgb); }
function glow(g, x, y, r, rgb, a){ if(a <= 0 || r <= 0) return; const o = g.globalAlpha; g.globalAlpha = o*Math.min(1, a); g.imageSmoothingEnabled = true; g.drawImage(glowPic(rgb), x - r, y - r, r*2, r*2); g.imageSmoothingEnabled = false; g.globalAlpha = o; }
const dot = (g, x, y, s, c, a)=>{ if(a != null){ if(a <= 0) return; g.globalAlpha = Math.min(1, a); } g.fillStyle = c; g.fillRect(Math.round(x*Q)/Q, Math.round(y*Q)/Q, s, s); if(a != null) g.globalAlpha = 1; };
const bar = (g, x, y, w, h, c, a)=>{ if(a != null){ if(a <= 0) return; g.globalAlpha = Math.min(1, a); } g.fillStyle = c; g.fillRect(Math.round(x*Q)/Q, Math.round(y*Q)/Q, w, h); if(a != null) g.globalAlpha = 1; };
// sparks, drops, dust: one list a scene
function pool(){ const L = []; return {L, add(p){ if(L.length < 220) L.push(Object.assign({t: 0, life: 1, vx: 0, vy: 0, ay: 0, s: 1, c: '#fff', a: 1, drag: 0}, p)); }, step(g, dt){ for(let i = L.length - 1; i >= 0; i--){ const p = L[i]; p.t += dt; if(p.t >= p.life){ L.splice(i, 1); continue; } if(p.t < 0) continue;
  p.vy += p.ay*dt; if(p.drag){ const k = Math.exp(-p.drag*dt); p.vx *= k; p.vy *= k; } p.x += p.vx*dt + (p.sway ? Math.sin(p.t*p.sway + p.x)*dt*6 : 0); p.y += p.vy*dt; if(p.floor != null && p.y > p.floor){ p.y = p.floor; p.vy *= -.3; p.vx *= .5; } dot(g, p.x, p.y, p.s, p.c, p.a*(p.fadeIn ? Math.min(1, p.t/p.fadeIn) : 1)*Math.min(1, (p.life - p.t)/(p.life*.5))); } }}; }
// pixel fire: heat climbs a small grid and cools (the classic fire of the demo scene); w x h picture pixels, power 0..1.4
const FIRE_PAL = [[0, 0, 0, 0], [60, 14, 10, 90], [112, 24, 12, 190], [170, 44, 14, 235], [214, 74, 18, 255], [240, 112, 24, 255], [252, 156, 38, 255], [255, 200, 72, 255], [255, 232, 138, 255], [255, 250, 220, 255]];
function fireGrid(w, h){ const c = canvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), heat = new Float32Array(w*h); let acc = 0;
  return {c, step(dt, power){ acc += dt; let n = 0; while(acc > .04 && n++ < 3){ acc -= .04; for(let x = 0; x < w; x++){ const e = 1 - Math.abs((x + .5)/w*2 - 1); heat[(h - 1)*w + x] = power*clamp(e*2.1, 0, 1)*rnd(.72, 1.12); }
      for(let y = 0; y < h - 1; y++) for(let x = 0; x < w; x++){ const s = clamp(x + (Math.random()*3 | 0) - 1, 0, w - 1); heat[y*w + x] = Math.max(0, heat[(y + 1)*w + s] - rnd(0, 2.1/h)); } }
    const d = im.data; for(let i = 0; i < heat.length; i++){ const p = FIRE_PAL[clamp(Math.floor(heat[i]*9.4), 0, 9)]; d[i*4] = p[0]; d[i*4 + 1] = p[1]; d[i*4 + 2] = p[2]; d[i*4 + 3] = p[3]; } g.putImageData(im, 0, 0); }}; }

// ---- sound: the story's own recordings (assets/snd/story.*.mp3, tools/audio/story.json), the game's cues until they are in ----
const snd = {buf: null, p: null, loops: new Set()};
const ctxNow = ()=>{ try{ return SoundKit.getMasterVolume() > 0 ? SoundKit.audioNow() : null; }catch(e){ return null; } };
function loadSounds(){ if(snd.p) return snd.p; const B = typeof SOUND_BANK !== 'undefined' && SOUND_BANK.story; if(!B || typeof Sound3 === 'undefined' || !Sound3.openPieces) return snd.p = Promise.resolve();
  return snd.p = Sound3.openPieces(B, B.cues).then(m=>{ snd.buf = m; }).catch(()=>{ snd.p = null; }); }
function play(name, o){ o = o || {}; const c = ctxNow(); if(!c || document.hidden) return; const set = snd.buf && snd.buf[name];
  if(!set){ const f = o.or; if(f) call(()=> SoundKit[f[0]] && SoundKit[f[0]](...f.slice(1))); return; }
  const s = c.createBufferSource(), g = c.createGain(); let i = Math.random()*set.length | 0; if(set.length > 1 && i === set.last) i = (i + 1) % set.length; set.last = i;
  s.buffer = set[i]; s.playbackRate.value = (o.rate || 1)*rnd(.96, 1.04); g.gain.value = (o.gain == null ? 1 : o.gain)*SoundKit.getSfxVolume(); s.connect(g);
  let out = g; if(o.lp){ const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; g.connect(f); out = f; } out.connect(SoundKit.dest('fx')); s.start(c.currentTime + (o.at || 0)); }
function loop(name, gain){ const me = {stop(){ me.dead = true; snd.loops.delete(me); if(me.g){ const c = ctxNow() || me.g.context; me.g.gain.setTargetAtTime(0, c.currentTime, .25); try{ me.s.stop(c.currentTime + 1.5); }catch(e){} } }, level(v){ me.v = v; if(me.g) me.g.gain.setTargetAtTime(v*gain*SoundKit.getSfxVolume(), me.g.context.currentTime, .15); }, v: 1};
  snd.loops.add(me); loadSounds().then(()=>{ const c = ctxNow(), set = snd.buf && snd.buf[name]; if(me.dead || !c || !set) return; const s = me.s = c.createBufferSource(), g = me.g = c.createGain(); s.buffer = set[0]; s.loop = true; s.loopStart = .02; s.loopEnd = set[0].duration - .02;
    g.gain.value = 0; g.gain.setTargetAtTime(me.v*gain*SoundKit.getSfxVolume(), c.currentTime, .5); s.connect(g); g.connect(SoundKit.dest('amb') || SoundKit.dest('fx')); s.start(); }); return me; }
// notes for the things no microphone can hold (a comet, a light): a few bell tones
const bell = (fs, step, v)=> call(()=>{ const P = SoundKit.prim; fs.forEach((f, i)=>{ P.tone(f, .5, 'sine', (v || .05), i*step); P.tone(f*2.01, .3, 'sine', (v || .05)*.35, i*step); }); });

const SC = {}; // the scenes: kind → {own: paints its own picture, pic, dim, focus: the strip's part of the picture, drag, make(k) → {draw, cue, touch, toy, still}}

// ==== scenes
// 1. NIGHT SKY (Map 49): the river runs up the hill under the stars; a comet comes by: wish on it, and the wish stays up there
SC.comet = {own: true, floor: '#07060f', focus: {x: 92, y: 14, w: 176}, make(k){
  const R = seeded(49), sky = ramp([[9, 9, 30], [15, 18, 52], [30, 30, 82], [66, 48, 108], [128, 74, 104], [206, 124, 88]], 15), LX = 207, LY = 98, top = x=> 109 + .0021*(x - 212)*(x - 212) + 2*vnoise(x*.09, 3) + (x > 212 ? (x - 212)*.02 : 0);
  const path = u=> [lerp(122, 211, u) + Math.sin(u*8.4 + .6)*17*(1 - u), lerp(196, 110, Math.pow(u, .72)), lerp(13, 1.3, Math.pow(u, .7))], riv = new Float32Array(192*2).fill(-1); // for each row: the river's middle and half width
  for(let i = 0; i <= 900; i++){ const p = path(i/900), y = Math.round(p[1]); if(y >= 0 && y < 192){ riv[y*2] = p[0]; riv[y*2 + 1] = p[2]; } }
  const back = paint(344, 192, (x, y, di)=>{ const t = y/104, far = 99 - 5*vnoise(x*.022, 1) - 2.5*vnoise(x*.08, 9), mid = 104 - 6*vnoise(x*.035 + 5, 2);
    if(y >= top(x)){ const m = riv[y*2], w = riv[y*2 + 1]; if(m >= 0 && Math.abs(x - m) < w){ const e = Math.abs(x - m)/w; return e > .8 ? [24, 36, 74] : di > .62 ? [66, 96, 150] : [46, 70, 124]; }
      if(m >= 0 && Math.abs(x - m) < w + 2) return [13, 18, 34]; const d = (y - top(x))/80, n = vnoise(x*.35, y*.55); return y - top(x) < 1 ? [62, 58, 92] : n > .74 ? [34, 42, 58] : d + di*.4 > .62 ? [12, 14, 27] : [21, 25, 42]; }
    if(y >= mid) return di > .8 ? [58, 40, 74] : [46, 32, 66]; if(y >= far) return [84, 52, 84];
    const near = Math.max(0, 1 - Math.hypot((x - LX)*.62, (y - LY)*1.25)/74), mw = Math.max(0, 1 - Math.abs(y - 20 - (344 - x)*.17 + 8*vnoise(x*.03, 7))/17)*vnoise(x*.12, y*.16); return sky(t*t*.62 + near*.44 + mw*.12, di); });
  const g0 = back.getContext('2d'); // the old bramble, a frame of thorns
  [[-6, 192, 30, 88, 96, 18, 62], [350, 186, 318, 92, 262, 8, 300], [-4, 120, 26, 54, 60, -6, 18], [350, 110, 322, 40, 290, -8, 330]].forEach(([x0, y0, x1, y1, x2, y2], q)=>{ for(let i = 0; i <= 260; i++){ const t = i/260, x = (1-t)*(1-t)*x0 + 2*(1-t)*t*x1 + t*t*x2 + Math.sin(t*17 + q)*3, y = (1-t)*(1-t)*y0 + 2*(1-t)*t*y1 + t*t*y2, w = lerp(9, 1.4, t);
    g0.fillStyle = '#0a0812'; g0.fillRect(Math.round(x - w/2), Math.round(y - w/2), Math.ceil(w), Math.ceil(w)); if(i % 3 === 0){ g0.fillStyle = '#2b2544'; g0.fillRect(Math.round(x - w/2), Math.round(y - w/2), 1, 1); } if(i % 15 === 7){ const s = i % 2 ? 1 : -1; g0.fillStyle = '#0a0812'; for(let j = 0; j < 4; j++) g0.fillRect(Math.round(x + s*(w/2 + j)), Math.round(y - j), 1, Math.max(1, 3 - j)); } } });
  const stars = Array.from({length: 92}, ()=>{ const x = R()*344, y = R()*R()*88; return {x: Math.round(x), y: Math.round(y), b: .35 + R()*.65, p: R()*9, big: R() > .9}; }), P = pool(), wishes = []; let com = null, next = 1.1, lightUp = 0, n = 0;
  const night = k.loop('crickets', .5); const launch = ()=>{ com = {t: 0, life: 6.4, y0: n % 2 ? 36 : 27, d: n % 2 ? .9 : 1}; n++; k.play('shimmer', {gain: .35, or: null}); k.bell([1568, 2093, 2637], .12, .018); };
  const pos = c=>{ const u = c.t/c.life, a = k.vis; return [lerp(a.x - 10, a.x + a.w + 26, u), c.y0 + 46*Math.pow(u - .32, 2)*2.1*c.d + 8]; };
  return {cue(i, m){ lightUp = i >= (m || 6) - 2 ? 1 : i >= 2 ? .45 : .2; },
    still(){ com = {t: 2.9, life: 6.4, y0: 27, d: 1}; lightUp = 1; },
    toy(){ if(!com) return null; const p = pos(com); return {x: p[0], y: p[1], free: true}; },
    touch(x, y){ if(!com) return; const p = pos(com); wishes.push({x: p[0], y: p[1], t: 0, s: 1}); while(wishes.length > 7) wishes.shift(); for(let i = 0; i < 26; i++){ const a = rnd(0, TAU), v = rnd(8, 46); P.add({x: p[0], y: p[1], vx: Math.cos(a)*v, vy: Math.sin(a)*v, ay: 16, drag: 1.4, life: rnd(.6, 1.5), s: pick([.5, 1, 1]), c: pick(['#fff6d0', '#ffe08a', '#bfe4ff'])}); }
      k.bell([1047, 1319, 1568, 2093, 2637], .075, .06); com.wished = true; },
    draw(g, t, dt){ g.drawImage(back, 0, 0);
      for(const s of stars){ const a = s.b*(.55 + .45*Math.sin(t*1.7 + s.p*3)); dot(g, s.x, s.y, 1, '#e8efff', a); if(s.big){ dot(g, s.x - 1, s.y, 1, '#9fb4ea', a*.5); dot(g, s.x + 1, s.y, 1, '#9fb4ea', a*.5); dot(g, s.x, s.y - 1, 1, '#9fb4ea', a*.5); dot(g, s.x, s.y + 1, 1, '#9fb4ea', a*.5); } }
      const pu = .5 + .5*Math.sin(t*1.3); k.lx = (k.lx || 0) + (lightUp - (k.lx || 0))*Math.min(1, dt*.9 || 1); glow(g, LX, LY, 44 + 20*k.lx + pu*5, '255,176,96', .24 + .5*k.lx); glow(g, LX, LY, 15 + pu*3, '255,236,190', .35 + .6*k.lx);
      if(k.lx > .3) for(let i = 0; i < 5; i++) bar(g, LX - .5, LY - 6 - i*(7 + pu), 1, 4 - i*.5, '#ffe9bd', (k.lx - .3)*(.75 - i*.14)); // it reaches up
      for(let i = 0; i < 44; i++){ const u = ((i*.0737 + t*.085*(1 + (i % 3)*.18)) % 1), p = path(u), off = (((i*37) % 11)/11 - .5)*1.5*p[2]; bar(g, p[0] + off, p[1], Math.max(.5, p[2]*.42), .5 + (1 - u)*.5, i % 4 ? '#8db8ea' : '#e4f2ff', .25 + .6*Math.sin(Math.PI*clamp(u, 0, 1))); } // the water climbs
      for(const w of wishes){ w.t += dt; const a = Math.min(1, w.t*2)*(.75 + .25*Math.sin(t*3 + w.x)); glow(g, w.x, w.y, 9, '255,240,190', a*.55); dot(g, w.x - .5, w.y - .5, 1, '#fffbe8', a); bar(g, w.x - 2.5, w.y, 5, .5, '#ffe9a8', a*.7); bar(g, w.x, w.y - 2.5, .5, 5, '#ffe9a8', a*.7); }
      if(com){ com.t += dt; const p = pos(com), q = pos({t: com.t - .22, life: com.life, y0: com.y0, d: com.d}), dx = p[0] - q[0], dy = p[1] - q[1], L = Math.hypot(dx, dy) || 1, ux = -dx/L, uy = -dy/L, f = Math.min(1, com.t*1.5);
        for(let i = 0; i < 64; i++){ const r = i/64, w = (1 - r)*3.2, j = (hash(i, 3) - .5)*w*1.6; dot(g, p[0] + ux*i*1.05 - uy*j, p[1] + uy*i*1.05 + ux*j, r < .3 ? 1.5 : 1, r < .2 ? '#fffdf0' : r < .5 ? '#cfe6ff' : '#7fa6f0', f*(1 - r)*(.6 + .4*hash(i, t*9 | 0))); }
        glow(g, p[0], p[1], 15, '200,226,255', .75*f); glow(g, p[0], p[1], 6, '255,252,235', f); bar(g, p[0] - 1.5, p[1] - 1.5, 3, 3, '#ffffff', f); if(Math.random() < .5) P.add({x: p[0] + ux*rnd(4, 30), y: p[1] + uy*rnd(4, 30), vx: rnd(-3, 3), vy: rnd(2, 9), life: rnd(.5, 1.1), s: .5, c: '#dcebff'});
        if(com.t > com.life){ com = null; next = 2.6; } } else if((next -= dt) <= 0) launch();
      P.step(g, dt); }}; }};

// 2. SHINING ALGAE (Map 14): the night sea at the grotto's mouth; the waves light where they break, and where you draw in them
SC.algae = {own: true, drag: true, floor: '#040814', focus: {x: 84, y: 52, w: 184}, make(k){
  const HZ = 74, sky = ramp([[8, 12, 34], [14, 26, 60], [24, 50, 92], [46, 92, 128]], 9), sea = ramp([[24, 62, 98], [13, 40, 76], [8, 24, 54], [5, 14, 36]], 9);
  const arch = (x, y)=>{ const l = 30 + 24*vnoise(y*.045, 1) + 10*vnoise(y*.16, 4) + Math.max(0, 46 - y)*1.15 + Math.max(0, y - 150)*.9, r = 314 - 26*vnoise(y*.05, 8) - 9*vnoise(y*.18, 2) - Math.max(0, 42 - y)*1.25 - Math.max(0, y - 146)*1.1, c = 11 + 9*vnoise(x*.06, 5) + 17*Math.pow(vnoise(x*.17, 6), 3)*(1 + Math.sin(x*.4)); return Math.min(x - l, r - x, y - c); };
  const back = paint(344, 192, (x, y, di)=>{ const e = arch(x, y); if(e <= 0){ const n = vnoise(x*.13, y*.07) + .35*vnoise(x*.4, y*.25); return e > -1.2 ? [64, 104, 138] : e > -3 ? [34, 58, 88] : n > .95 ? [25, 38, 62] : n > .6 ? [17, 26, 46] : [10, 15, 30]; }
    if(y < HZ){ const m = Math.hypot(x - 196, (y - 40)*1.02); if(m < 9) return m < 8 && vnoise(x*.4, y*.4) > .3 ? [246, 244, 222] : [218, 222, 214]; return sky(y/HZ + Math.max(0, 1 - m/46)*.26, di); }
    const refl = Math.max(0, 1 - Math.abs(x - 196)/(5 + (y - HZ)*.34)); return y === HZ ? [70, 118, 146] : sea((y - HZ)/118 - refl*.2*(vnoise(x*.3, y*1.3) > .45 ? 1 : 0), di); });
  const GW = 86, GH = 30, CELL = 4, heat = new Float32Array(GW*GH), P = pool(), stars = Array.from({length: 26}, (_, i)=> [60 + hash(i, 1)*220, hash(i, 2)*58, hash(i, 3)*9]), trails = [], sheet = canvas(GW, GH), sg = sheet.getContext('2d'), sim = sg.createImageData(GW, GH); let lastS = 0, swim = null, idle = 0;
  const wet = (x, y)=> y > HZ + 2 && arch(x, y) > 1, put = (x, y, v, r)=>{ const cx = Math.floor(x/CELL), cy = Math.floor((y - HZ)/CELL); for(let j = -r; j <= r; j++) for(let i = -r; i <= r; i++){ const X = cx + i, Y = cy + j; if(X < 0 || Y < 0 || X >= GW || Y >= GH) continue; const d = Math.hypot(i, j)/(r + .5); if(d < 1) heat[Y*GW + X] = Math.min(1.5, heat[Y*GW + X] + v*(1 - d)); } };
  const surf = k.loop('surf', .9); let px = null, py = null;
  const stir = (x, y)=>{ const n = px == null ? 1 : Math.max(1, Math.ceil(Math.hypot(x - px, y - py)/3)); for(let i = 1; i <= n; i++){ const X = px == null ? x : lerp(px, x, i/n), Y = Math.max(HZ + 4, py == null ? y : lerp(py, y, i/n)); put(X, Y, 1, 2 + ((Y - HZ)/60 | 0)); if(Math.random() < .5) P.add({x: X + rnd(-3, 3), y: Y, vx: rnd(-10, 10), vy: rnd(-26, -8), ay: 60, life: rnd(.4, .9), s: pick([.5, 1]), c: pick(['#c9fff4', '#5ff0e4', '#49c4ff'])}); } px = x; py = y; };
  return {cue(i, n){ if(i >= (n || 6) - 1 && !swim) swim = {t: 0}; }, still(){ for(let i = 0; i < 90; i++) put(110 + i*1.5, 128 + Math.sin(i*.12)*12, .5, 1); for(let i = 0; i < 90; i++) put(110 + i*1.5, 142 + Math.sin(i*.12)*12, .5, 1); },
    toy(){ return {x: 172, y: 126}; },
    touch(x, y, ph){ if(ph === 'button'){ trails.push({t: 0, a: rnd(0, TAU)}); k.play('splash', {gain: .5, or: ['splash']}); return; } if(ph === 'down' || ph === 'tap'){ px = py = null; } if(y < HZ - 6) return; stir(x, y); const now = performance.now(); if(now - lastS > 260){ lastS = now; k.play('dabble', {gain: .4, rate: rnd(.9, 1.25), or: ['wetPlip']}); } },
    draw(g, t, dt){ g.drawImage(back, 0, 0); for(const s of stars) if(arch(s[0], s[1]) > 2) dot(g, s[0], s[1], 1, '#dfeaff', .3 + .5*Math.abs(Math.sin(t*.9 + s[2])));
      if(dt && k.vis.w > 0 && !px && (idle += dt) > .5){ idle = 0; }
      for(let i = trails.length - 1; i >= 0; i--){ const q = trails[i]; q.t += dt; const u = q.t/1.5; if(u > 1){ trails.splice(i, 1); continue; } put(172 + Math.cos(q.a + u*9)*(10 + 58*u), 126 + Math.sin(q.a + u*9)*(4 + 15*u), .9, 2); }
      if(swim){ swim.t += dt; const u = swim.t/5.5; if(u > 1.25) swim.t = 0; else for(const [o, pal] of [[0, 0], [1, 1]]){ const x = lerp(k.vis.x + 8, k.vis.x + k.vis.w + 8, u - o*.035), y = 118 + o*15 + Math.sin(u*13 + o)*5; put(x, y, dt*9, 1); glow(g, x, y, 7, pal ? '255,150,190' : '150,255,232', .8); dot(g, x - .5, y - .5, 1, '#ffffff', 1); } } // two lights, one way
      const kd = Math.exp(-dt*.5), sd = sim.data; // the glow in the water: a soft sheet, and sparks in it
      for(let i = 0; i < GW*GH; i++){ const h = heat[i]; sd[i*4] = 30 + 70*h; sd[i*4 + 1] = 200 + 40*h; sd[i*4 + 2] = 225 + 20*h; sd[i*4 + 3] = Math.min(190, h*150); } sg.putImageData(sim, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(sheet, 0, HZ, GW*CELL, GH*CELL); g.imageSmoothingEnabled = false;
      for(let y = 0; y < GH; y++) for(let x = 0; x < GW; x++){ const i = y*GW + x, h = heat[i]; if(h < .05){ heat[i] = 0; continue; } heat[i] = h*kd; const Y = HZ + y*CELL, big = .5 + y/GH; for(let j = 0; j < 3; j++){ const r = hash(x*3 + j, y + (t*2.2 | 0)*.37); if(r < h*.9) dot(g, x*CELL + hash(x, y*3 + j)*CELL, Y + hash(x + j, y)*CELL, big > .95 ? 1 : .5 + (r < h*.35 ? .5 : 0), h > .7 && r < .3 ? '#eafffb' : r < .5 ? '#6ff5ea' : '#2fb4f0', Math.min(1, .25 + h)); } }
      for(let q = 0; q < 9; q++){ const p = ((q/9 + t*.03) % 1), y0 = HZ + 3 + 112*Math.pow(p, 1.7), amp = 1 + 5*p, live = Math.sin(Math.PI*p); let on = false; // the waves come in; their crests break into light
        for(let x = k.vis.x | 0; x < k.vis.x + k.vis.w; x += 2){ const w = vnoise(x*.03/(.35 + p) + q*13, t*.16 + q), y = y0 + Math.sin(x*.05/(.4 + p) + t*.7 + q*2)*amp*.5 + w*amp; if(arch(x, y) < 1) continue; const br = clamp((w - .46)*3.2, 0, 1)*live; dot(g, x, y, 2, '#1d5f86', .5*live); if(br > .05){ const s = .5 + p*.9; bar(g, x, y - s, 2, s, br > .62 ? '#d8fffa' : '#4fe3e6', br*.95); if(br > .2){ glow(g, x + 1, y + 1, 3 + 7*p, '60,220,235', br*.16); const q2 = hash(x, q + (t*1.4 | 0)); if(q2 > .45) bar(g, x + hash(x, 7)*2, y + 1 + q2*p*4, .5 + p*.5, .5 + q2*p*2, q2 > .8 ? '#b6fff4' : '#2bb4de', br*.8); } if(br > .7 && Math.random() < .012 && dt) P.add({x, y, vx: rnd(-6, 6), vy: rnd(-16, -6), ay: 40, life: .6, s: .5, c: '#b9fff6'}); } } }
      P.step(g, dt); if(!k.small) glow(g, 172, 150, 90, '40,190,220', .1 + .04*Math.sin(t*.8)); px = trails.length ? null : px; }}; }};

// 3. SANDSTORM (Map 28): it blows over the canyon wall and clears (or you wipe it): the old painting, the river and everyone who followed it
SC.sand = {own: true, drag: true, cx: 12, floor: '#1d0e08', focus: {x: 92, y: 32, w: 176}, make(k){
  const rock = ramp([[94, 38, 26], [134, 58, 32], [176, 84, 42], [206, 114, 58], [232, 158, 92]], 9);
  const back = paint(344, 192, (x, y, di)=>{ const w = 7*vnoise(x*.018, y*.03) + 2*vnoise(x*.09, 5), band = vnoise(1, (y + w)*.16)*.62 + vnoise(4, (y + w)*.5)*.3, v = Math.hypot((x - 172)/210, (y - 82)/130), slab = x > 84 && x < 262 && y > 24 && y < 132; let t = band + .12 - v*.34 + (vnoise(x*.2, y*.34) - .5)*.16; if(slab) t = t*.34 + .5 - v*.1;
    if(y > 166 + 5*vnoise(x*.05, 2)) return ramp([[120, 62, 34], [168, 96, 50], [214, 146, 84]], 6)(.8 - (y - 166)/40 + vnoise(x*.3, y*.5)*.25, di); const crack = !slab && vnoise(x*.03, y*.05) > .55 && Math.abs(vnoise(x*.05, y*.03 + 9) - .5) < .013; return crack ? [70, 30, 24] : rock(t, di); });
  const OT = ['..............###.', '.............#####', '#...........####..', '##.....########...', '.#############....', '..############....'], RED = {'#': '#5c1a16'}, INK = {'#': '#33202f'};
  const ART = {otter: sprite(OT.concat(['...##.##..##.##...', '...#...#..#...#...']), RED), otter2: sprite(OT.concat(['..##..##.##..##...', '.#.....#.#.....#..']), RED),
    bird: sprite(['...##............', '...###...........', '....###..........', '#....###.##......', '##.#########.....', '.################', '...#######.......', '....###..........'], INK), bird2: sprite(['.................', '.................', '#........##......', '##.#########.....', '.################', '...#######.......', '...####..........', '..###............'], INK), fish: sprite(['#..##.', '######', '#..##.'], {'#': '#f4e2b8'})};
  const ry = x=> 84 + Math.sin(x*.075)*7, veil = canvas(344, 192), vg = veil.getContext('2d'), wipe = canvas(172, 96), wg = wipe.getContext('2d'), dust = [0, 1].map(q=> paint(256, 192, (x, y, di)=>{ const a = Math.min(x, 255 - x)/40, n = vnoise(x*.03 + q*9, y*.055) *.7 + vnoise(x*.12, y*.3 + q)*.3; const m = n*Math.min(1, .4 + a); return m > .42 + di*.28 ? [236, 184, 118, 150] : null; }));
  let clear = 0, aim = .1, sun = 0, sunAim = 0, last = 0, done = 0; const wind = k.loop('sandwind', 1), P = pool(), band = Array.from({length: 10}, (_, i)=> ({x: 102 + i*12, bird: i % 2, s: i % 4}));
  return {cue(i){ aim = [.2, .72, .9, 1, 1, 1][Math.min(5, i)]; sunAim = i >= 3 ? 1 : 0; if(i >= 4) done = Math.max(done, .01); }, still(){ clear = aim = 1; sun = sunAim = 1; },
    toy(){ return {x: 172, y: 104}; },
    touch(x, y, ph){ const b = (X, Y, r)=>{ wg.globalAlpha = .55; const o = glowPic('255,255,255'); wg.drawImage(o, X/2 - r, Y/2 - r, r*2, r*2); wg.globalAlpha = 1; }; if(ph === 'button'){ for(let i = 0; i < 14; i++) b(96 + i*11, 84 + Math.sin(i)*12, 22); aim = Math.max(aim, .8); } else b(x, y, 15); for(let i = 0; i < 3; i++) P.add({x: x + rnd(-6, 6), y: y + rnd(-5, 5), vx: rnd(10, 50), vy: rnd(-14, 6), life: rnd(.4, .9), s: 1, c: '#f0c88e'});
      const now = performance.now(); if(now - last > 200){ last = now; k.play('brush', {gain: .5, rate: rnd(.9, 1.2), or: ['swipeTone']}); } },
    draw(g, t, dt){ g.drawImage(back, 0, 0); clear += (aim - clear)*Math.min(1, dt*.85); sun += (sunAim - sun)*Math.min(1, dt*1.2); if(done && dt) done = Math.min(12, done + dt*2.2); wind.level(1.15 - clear*.9);
      // the painting
      for(let x = 96; x < 226; x++){ const y = ry(x), a = .9*clamp((x - 92)/16, 0, 1); for(let j = -4; j <= 4; j++){ const n = hash(x, j + 40); if(n < .14) continue; bar(g, x, y + j, 1, 1, Math.abs(j) > 3 ? '#e9dcb4' : (x*2 + j*5 + 400) % 17 < 4 ? '#8fd0cf' : '#2f6f86', a); } }
      const cx = 238, cy = ry(226) - 2; for(let i = 0; i < 96; i++){ const a = i/96*TAU*3, r = 1.5 + i/96*11; if(hash(i, 2) > .1) bar(g, cx + Math.cos(a)*r, cy + Math.sin(a)*r, 1.5, 1.5, '#8e1f14', .95); } for(let i = 0; i < 12; i++){ const a = i/12*TAU; for(let j = 0; j < 6; j++) bar(g, cx + Math.cos(a)*(15 + j), cy + Math.sin(a)*(15 + j), 1.5, 1.5, i % 2 ? '#d8a12c' : '#8e1f14', .9); }
      if(sun > .02){ const pu = .5 + .5*Math.sin(t*2); glow(g, cx, cy, 34 + pu*6, '255,190,80', .8*sun); glow(g, cx, cy, 13, '255,240,190', .65*sun); }
      band.forEach((b, i)=>{ const p = b.bird ? [b.x + 1, ry(b.x) - 20 - b.s*3] : [b.x - 5, ry(b.x) + 8 + b.s*1.1], im = b.bird ? ART[(t*3 + i | 0) % 2 && clear > .8 ? 'bird2' : 'bird'] : ART[(t*3 + i | 0) % 2 && clear > .8 ? 'otter2' : 'otter'], gone = done && i >= 10 - done ? .28 : .95; // lit one by one, from the sun back; then only paint
        g.globalAlpha = gone; g.drawImage(im, Math.round(p[0]), Math.round(p[1])); g.globalAlpha = 1; if(sun > .5 && gone > .5 && clear > .8) glow(g, p[0] + 8, p[1] + 4, 11, '255,200,110', .16 + .14*Math.sin(t*3 - i*.6)); }); if(clear > .5) g.drawImage(ART.fish, 181, Math.round(ry(181)) - 22);
      // the storm over it
      const a = 1 - clear; vg.globalCompositeOperation = 'source-over'; vg.clearRect(0, 0, 344, 192); vg.globalAlpha = Math.min(.94, .1 + a*1.05); vg.fillStyle = '#cf8f52'; vg.fillRect(0, 0, 344, 192); for(let q = 0; q < 2; q++){ vg.globalAlpha = Math.min(1, .16 + a); const o = (t*(92 + q*74)) % 216; for(let x = -256; x < 344; x += 216) vg.drawImage(dust[q], Math.round(x + o), q*-7); }
      vg.globalAlpha = 1; for(let i = 0; i < 46; i++){ const sp = 190 + hash(i, 1)*190, L = 8 + hash(i, 4)*26, x = (hash(i, 2)*400 + t*sp) % 400 - 30, y = hash(i, 3)*192 + Math.sin(t*2 + i)*3; bar(vg, x, y, L, 1, i % 3 ? '#f6d29c' : '#a8683a', (.15 + a*.75)); }
      if(dt){ wg.globalCompositeOperation = 'destination-out'; wg.globalAlpha = clamp(dt*.14, 0, 1); wg.fillRect(0, 0, 172, 96); wg.globalAlpha = 1; wg.globalCompositeOperation = 'source-over'; } vg.globalCompositeOperation = 'destination-out'; vg.imageSmoothingEnabled = true; vg.drawImage(wipe, 0, 0, 344, 192); vg.drawImage(wipe, 0, 0, 344, 192); g.drawImage(veil, 0, 0); P.step(g, dt); }}; }};

// 4. ECHO (Map 35): call into the dark and the sound goes round the walls; where it passes, old bones answer: fish, all facing one way
SC.echo = {floor: '#061012', focus: {x: 84, y: 40, w: 184}, make(k){
  const pal = {'#': '#efe6c8', '+': '#c9bb95', 'o': '#1b2a2c'}, BONE = [sprite(['#...............', '##..+.+.+...##..', '.##.#.#.#.#####.', '.##############o', '.##.#.#.#.#####.', '##..+.+.+...##..', '#...............'], pal), sprite(['#.........', '##.#.#.##.', '.########o', '##.#.#.##.', '#.........'], pal)];
  const AT = [[146, 70, 1], [176, 62, 0], [205, 74, 1], [158, 88, 0], [190, 92, 1], [150, 108, 1], [172, 112, 0], [204, 106, 0], [90, 100, 1], [104, 118, 0], [250, 84, 0], [262, 104, 1], [248, 118, 1], [64, 92, 1], [284, 92, 0]].map(([x, y, s], i)=> ({x, y, s, lit: 0, keep: 0, i})), rings = [], drops = [], rip = [], P = pool();
  const dark = canvas(344, 192), dg = dark.getContext('2d'); let bones = 0, go = 0, gloom = .78, nextDrop = .4; const drip = k.loop('cavewater', .8);
  dg.fillStyle = '#04131a'; dg.fillRect(0, 0, 344, 192); dg.globalCompositeOperation = 'destination-out'; [[[84, 30], [104, 26], [208, 150], [140, 152]]].forEach(p=>{ for(let q = 0; q < 3; q++){ dg.globalAlpha = .3; dg.beginPath(); p.forEach(([x, y], i)=> dg.lineTo(x + (i === 0 || i === 3 ? -q*3 : q*3), y)); dg.fill(); } }); dg.globalAlpha = 1; dg.drawImage(glowPic('255,255,255'), 110, 132, 130, 56); dg.globalAlpha = .5; dg.drawImage(glowPic('255,255,255'), 130, -20, 100, 90); dg.globalAlpha = 1;
  const shout = (x, y, v)=>{ for(let i = 0; i < 4; i++) rings.push({x, y, r: -i*26, v: v*Math.pow(.62, i)}); [0, .34, .68, 1.02].forEach((d, i)=> k.play('call', {at: d, gain: .8*v*Math.pow(.5, i), lp: 7000*Math.pow(.55, i), rate: 1 - i*.015, or: i ? null : ['creatureCall', 'chitter']})); };
  return {cue(i){ gloom = i >= 2 ? .55 : .78; if(i === 0) shout(172, 148, .8); if(i === 2){ bones = 1; shout(172, 120, 1); } if(i >= 4) go = Math.max(go, .01); }, still(){ bones = 1; gloom = .55; AT.forEach(b=>{ b.lit = b.keep = .9; }); },
    toy(){ return {x: 172, y: 146}; }, touch(x, y, ph){ shout(x, y, 1); },
    draw(g, t, dt){ k.gl = (k.gl == null ? .78 : k.gl) + (gloom - (k.gl == null ? .78 : k.gl))*Math.min(1, dt*.8); g.globalAlpha = k.gl; g.drawImage(dark, 0, 0); g.globalAlpha = 1; if(go && dt) go = Math.min(1, go + dt*.1);
      for(let i = 0; i < 16; i++){ const u = (hash(i, 1) + t*.012*(1 + hash(i, 3))) % 1, x = lerp(98, 172, u) + Math.sin(t*.6 + i)*5 + hash(i, 5)*12, y = lerp(32, 148, u); dot(g, x, y, .5, '#fff6c4', .7*Math.sin(Math.PI*u)); }
      for(const b of AT){ for(const r of rings){ if(r.r > 0 && Math.abs(Math.hypot(b.x - r.x, (b.y - r.y)*1.15) - r.r) < 7) b.lit = Math.max(b.lit, Math.min(1, r.v*1.25)); } if(bones && b.lit > .3) b.keep = .62; b.lit = Math.max(b.keep*(.85 + .15*Math.sin(t*1.6 + b.i)), b.lit - dt*.42); if(b.lit <= .02) continue; const im = BONE[b.s], a = b.lit; glow(g, b.x + im.width/2, b.y + im.height/2, 15, '120,240,225', a*.5); g.globalAlpha = Math.min(1, a*1.1); g.drawImage(im, b.x, b.y); g.globalAlpha = 1;
        if(go){ const u = ((t*.16 + b.i*.137) % 1), x = b.x + u*64, y = b.y + Math.sin(u*9 + b.i)*3; g.globalAlpha = .6*Math.sin(Math.PI*u)*Math.min(1, go*5); g.drawImage(im, Math.round(x*2)/2, Math.round(y*2)/2); g.globalAlpha = 1; for(let j = 0; j < 3; j++) dot(g, x - 2 - j*3, y + 3, 1, '#8ff5e6', .5*Math.sin(Math.PI*u)*go); } } // the bones swim on, a little
      for(let i = rings.length - 1; i >= 0; i--){ const r = rings[i]; r.r += dt*92; if(r.r > 250){ rings.splice(i, 1); continue; } if(r.r < 2) continue; const a = r.v*clamp(1 - r.r/235, 0, 1), n = Math.min(260, Math.ceil(r.r*1.7)); for(let j = 0; j < n; j++){ const th = j/n*TAU, x = r.x + Math.cos(th)*r.r, y = r.y + Math.sin(th)*r.r*.87; if((j + i) % 5 === 4) continue; bar(g, x, y, 1.5, 1, j % 3 ? '#8ff3e6' : '#e6fffa', a*.85); } }
      if((nextDrop -= dt) <= 0 && dt){ nextDrop = rnd(.8, 1.9); const s = pick([[133, 74], [243, 98], [120, 56], [212, 50]]); drops.push({x: s[0], y: s[1], v: 0}); } for(let i = drops.length - 1; i >= 0; i--){ const d = drops[i]; d.v += 150*dt; d.y += d.v*dt; bar(g, d.x, d.y, 1, 2, '#d8fff6', .9); if(d.y > 152 + hash(i, 1)*4){ rip.push({x: d.x, y: d.y, t: 0}); drops.splice(i, 1); k.play('drip', {gain: .35, or: ['wetPlip']}); } }
      for(let i = rip.length - 1; i >= 0; i--){ const r = rip[i]; r.t += dt; if(r.t > 1.4){ rip.splice(i, 1); continue; } for(let j = 0; j < 30; j++){ const a = j/30*TAU; dot(g, r.x + Math.cos(a)*r.t*17, r.y + Math.sin(a)*r.t*4.4, 1, '#c9fff2', .7*(1 - r.t/1.4)); } } }}; }};

// 5. FIRE (Map 42): a brazier in the keep's yard and the lie both sides paid for: feed it the letters; then the standards come down
SC.fire = {pic: [256, 150, 46, 256], floor: '#0e0a0c', focus: {x: 58, y: 42, w: 140}, make(k){
  const F = fireGrid(30, 40), P = pool(), BX = 128, BY = 122, LET = c=> sprite(['ddddddddddddd', 'dwwwwwwwwwwwd', 'dwdwwwwwwwdwd', 'dwwdwwwwwdwwd', 'dwwwd' + c + c + c + 'dwwwd', 'dwwww' + c + c + c + 'wwwwd', 'dwwwwwwwwwwwd', 'dwwwwwwwwwwwd', 'ddddddddddddd'], {d: '#8a6a3c', w: '#f4e6c2', r: '#b3202a', b: '#2f5fae'}), letters = [LET('r'), LET('b')].map((im, i)=> ({im, x: i ? 168 : 76, y: 92, t: -1, home: i ? 168 : 76}));
  const bowl = sprite(['..kkkkkkkkkkkkkkkkkkkkkkkkkkkkkk..', '.kooooooooooooooooooooooooooooook.', 'kbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbk', '.kbbbmbbbbbmbbbbbbmbbbbbmbbbbmbbk.', '..kbbbbbbbbbbbbbbbbbbbbbbbbbbbbk..', '....kkbbbbbbbbbbbbbbbbbbbbbbkk....', '........kkkbbbbbbbbbbbbkkk........', '...........kbbk....kbbk...........', '..........kbbk......kbbk..........', '.........kbbk........kbbk.........', '........kbbk..........kbbk........', '.......kkkk............kkkk.......'], {k: '#140e10', b: '#3b3036', m: '#6a5560', o: '#ffb13c'});
  const std = [{x: 84, c: ['#8f2126', '#b93034', '#5e1418'], y: 0, v: 0}, {x: 172, c: ['#274f8c', '#3a6fb8', '#183460'], y: 0, v: 0}]; let fuel = 0, fall = 0; const roar = k.loop('campfire', 1), night = k.loop('crickets', .16);
  const burn = l=>{ if(!l || l.t >= 0) return; l.t = 0; k.play('paper', {gain: .6, or: ['cardFlip']}); };
  const flare = n=>{ fuel = Math.min(1.25, fuel + n); k.play('flare', {gain: .9, or: ['fireIgnite']}); for(let i = 0; i < 34*n; i++) P.add({x: BX + rnd(-10, 10), y: BY - 8, vx: rnd(-26, 26), vy: rnd(-92, -36), ay: -8, drag: .9, sway: 5, life: rnd(.9, 2.3), s: pick([.5, 1, 1]), c: pick(['#ffd66b', '#ff9a3c', '#fff0b8'])}); };
  return {cue(i){ if(i === 1) burn(letters[0]); if(i === 3) burn(letters[1]); if(i >= 4 && !fall){ fall = .01; k.play('ropes', {gain: .7, or: ['woodKnock']}); } if(i >= 5) letters.forEach(burn); }, still(){ letters.forEach(l=>{ l.t = k.line >= 5 ? 9 : -1; }); if(k.line >= 4) std.forEach(s=>{ s.y = 44; fall = 2; }); for(let i = 0; i < 60; i++) F.step(.04, 1); },
    toy(){ return {x: BX, y: BY - 18}; },
    touch(){ const l = letters.find(x=> x.t < 0); if(l) burn(l); else flare(.55); }, // no letter left: a stick
    draw(g, t, dt){ bar(g, 0, 0, 256, 150, '#0c1030', .5); const fl = .82 + .1*Math.sin(t*11) + .08*Math.sin(t*17.3), pw = .74 + fuel*.5; fuel = Math.max(0, fuel - dt*.55); roar.level(.7 + fuel*.6);
      if(fall && dt) fall += dt; std.forEach((s, i)=>{ if(fall > .25 + i*.3 && s.y < 44){ s.v += 170*dt; s.y += s.v*dt; if(s.y >= 44){ s.y = 44; k.play('drop', {gain: .6, or: ['mud']}); for(let j = 0; j < 12; j++) P.add({x: s.x + rnd(-8, 8), y: 108, vx: rnd(-22, 22), vy: rnd(-14, -3), life: .8, s: 1, c: '#8d8070'}); } }
        const H = Math.max(7, 46 - s.y*.9), top = 20 + s.y*1.0 + (s.y >= 44 ? 24 : s.y*.5); bar(g, s.x - 11, 18, 22, 2, '#3a2a1c'); for(let y = 0; y < H; y++){ const w = s.y ? 9 + Math.max(0, s.y - 30)*.25 : 9, dx = s.y >= 44 ? 0 : Math.sin(t*1.8 + y*.17 + i)*(y/22), notch = !s.y && y > H - 5 ? y - (H - 5) : 0; for(let x = -w; x < w; x++){ if(notch && Math.abs(x) < notch) continue; bar(g, s.x + x + dx, top + y, 1, 1, x === -w || x > w - 2 ? s.c[2] : (x + y*.5 | 0) % 7 === 0 ? s.c[1] : s.c[0]); } } if(!s.y) for(let j = 0; j < 9; j++) bar(g, s.x - 4 + Math.sin(t*1.8 + (18 + j)*.17 + i)*((18 + j)/22), top + 15 + j, j === 0 || j === 8 ? 8 : 1.5, 1, '#e8cf8a'); });
      glow(g, BX, BY + 12, 88*pw, '255,140,50', .36*fl*pw); glow(g, BX, BY - 4, 50*pw, '255,190,96', .5*fl*pw); F.step(dt, pw); g.drawImage(F.c, BX - 15, BY - 38 + Math.round(4*(1 - pw)), 30, 40); g.drawImage(bowl, BX - 17, BY);
      for(const l of letters){ if(l.t < 0){ const y = l.y + Math.sin(t*1.7 + l.home)*1.6; glow(g, l.x + 6, y + 4, 14, '255,232,180', .28); g.drawImage(l.im, Math.round(l.x), Math.round(y*2)/2); } else if(l.t < .62){ l.t += dt; const u = clamp(l.t/.6, 0, 1), x = lerp(l.x, BX - 6, u), y = lerp(l.y, BY - 9, u) - Math.sin(Math.PI*u)*26; g.save(); g.translate(x + 6, y + 4); g.rotate(u*3.1*(l.home > BX ? -1 : 1)); g.globalAlpha = 1; g.drawImage(l.im, -6, -4); g.restore(); if(l.t >= .62){ flare(1); for(let i = 0; i < 10; i++) P.add({x: BX + rnd(-6, 6), y: BY - 12, vx: rnd(-14, 14), vy: rnd(-40, -18), sway: 4, life: rnd(1.4, 2.6), s: 1.5, c: pick(['#3a2c22', '#6a4a2a', '#241a16'])}); } } }
      if(dt && Math.random() < .3 + fuel*.4) P.add({x: BX + rnd(-9, 9), y: BY - 16, vx: rnd(-7, 7), vy: rnd(-44, -20), sway: 6, life: rnd(.8, 1.9), s: .5, c: pick(['#ffcf6a', '#ff9440'])}); P.step(g, dt); }}; }};

// 6. SNOW AND LANTERN (Map 21): dusk in the taiga; the lantern shows what everyone is standing in
SC.lantern = {floor: '#0c1220', focus: {x: 84, y: 30, w: 176}, make(k){
  const S_ = [[112, 124, 1], [122, 127, 1.6], [134, 131, 2.4], [152, 134, 3], [170, 138, 3.6], [186, 143, 4.4], [192, 149, 5.4], [182, 155, 6.6], [168, 161, 8], [164, 168, 9.6], [176, 176, 11.5], [196, 184, 14], [214, 194, 17]], bed = canvas(344, 192), bg = bed.getContext('2d'), N = 260, pts = [];
  for(let i = 0; i <= N; i++){ const u = i/N*(S_.length - 1), a = Math.min(S_.length - 2, u | 0), f = u - a; pts.push([lerp(S_[a][0], S_[a + 1][0], ease(f)*.5 + f*.5), lerp(S_[a][1], S_[a + 1][1], f), lerp(S_[a][2], S_[a + 1][2], f)]); }
  const paintBed = (from, to)=>{ for(let i = from; i < to; i++){ const [x, y, w] = pts[i], h = Math.max(1, w*.34); for(let j = -w; j <= w; j++) for(let q = 0; q < h; q++){ const X = Math.round(x + j), Y = Math.round(y + q - h/2), e = Math.abs(j)/w, n = hash(X, Y); bg.fillStyle = e > .86 ? '#4a3a3a' : n > .9 ? '#c4ae94' : n > .74 ? '#93806f' : Math.abs(vnoise(X*.28, Y*.5) - .5) < .05 ? '#3d2f30' : '#75645a'; bg.fillRect(X, Y, 1, 1); } } };
  const fl = Array.from({length: 96}, (_, i)=> ({x: hash(i, 1)*344, y: hash(i, 2)*192, z: i % 3, p: hash(i, 3)*9})), lamp = sprite(['....kk....', '...k..k...', '..kkkkkk..', '.kggggggk.', '.kgyyyygk.', '.kgywwygk.', '.kgywwygk.', '.kgyyyygk.', '.kggggggk.', '..kkkkkk..', '...kkkk...'], {k: '#2a1c12', g: '#c9781e', y: '#ffd668', w: '#fffbe0'}), P = pool();
  const veil = canvas(172, 96), vg = veil.getContext('2d'), LX = 172; let up = 0, upAim = 0, shown = 0, aim = 0, sw = .25, swv = 0, gust = 0; const wind = k.loop('snowwind', .8);
  return {cue(i){ if(i >= 1){ aim = 1; upAim = Math.max(upAim, .75); if(i === 1){ gust = 1; k.play('gust', {gain: .7, or: ['windGust']}); } } }, still(){ shown = 0; aim = 1; paintBed(0, N); shown = N; up = upAim = 1; sw = 0; },
    toy(){ return {x: LX + Math.sin(sw)*52, y: 14 + Math.cos(sw)*52}; },
    touch(){ upAim = 1; aim = 1; swv += 2.2; gust = 1; k.play('lamp', {gain: .8, or: ['woodKnock']}); k.bell([784, 1175], .09, .03); const x = LX + Math.sin(sw)*52; for(let i = 0; i < 22; i++) P.add({x: x + rnd(-4, 4), y: 66, vx: rnd(-34, 34), vy: rnd(-22, 24), ay: 24, life: rnd(.6, 1.4), s: pick([.5, 1]), c: pick(['#ffe9a8', '#ffc55a', '#fff'])}); },
    draw(g, t, dt){ swv += (-sw*9 - swv*.55 + Math.sin(t*.9)*.22)*dt; sw += swv*dt; up += (upAim - up)*Math.min(1, dt*1.5); gust = Math.max(0, gust - dt*.5); if(shown < N && aim && dt){ const to = Math.min(N, shown + Math.ceil(dt*95)); paintBed(shown | 0, to); const q = pts[Math.min(N, to)]; for(let i = 0; i < 4; i++) P.add({x: q[0] + rnd(-q[2], q[2]), y: q[1], vx: rnd(12, 60), vy: rnd(-22, -5), ay: 12, life: rnd(.5, 1.1), s: pick([.5, 1]), c: '#eaf3ff'}); shown = to; }
      g.drawImage(bed, 0, 0); const x = LX + Math.sin(sw)*52, y = 14 + Math.cos(sw)*52, fk = 1 + .035*Math.sin(t*9) + .03*Math.sin(t*14.1), R_ = lerp(46, 92, up)*fk; // the dusk, with a hole where the light is
      vg.globalCompositeOperation = 'source-over'; vg.globalAlpha = 1; vg.clearRect(0, 0, 172, 96); vg.fillStyle = 'rgba(14,20,56,.7)'; vg.fillRect(0, 0, 172, 96); vg.globalCompositeOperation = 'destination-out'; vg.globalAlpha = .92; const o = glowPic('255,255,255'); vg.drawImage(o, (x - R_)/2, (y - R_)/2 + 4, R_, R_); vg.globalAlpha = .8*up + .1; vg.drawImage(o, (168 - 92)/2, (154 - 44)/2, 92, 46); g.drawImage(veil, 0, 0, 344, 192);
      glow(g, x, y + 6, R_*.8, '255,178,84', .3 + .18*up); glow(g, x, y + 6, 22, '255,226,150', .7); for(let i = 0; i < 52; i++){ const u = i/52; bar(g, lerp(LX, x, u), lerp(-2, y - 1, u), 1, 1.5, '#1a1210'); } g.drawImage(lamp, Math.round((x - 5)*2)/2, Math.round(y*2)/2);
      for(const f of fl){ const sp = 9 + f.z*9; if(dt){ f.y += sp*dt; f.x += (Math.sin(t*.8 + f.p)*6 + 5 + gust*120*(.4 + f.z*.4))*dt; if(f.y > 194){ f.y = -3; f.x = Math.random()*344; } if(f.x > 346) f.x -= 348; } const d = Math.hypot(f.x - x, f.y - y); dot(g, f.x, f.y, [.5, 1, 1.5][f.z], d < R_*.55 ? '#fff3cf' : '#dbe8ff', [.55, .75, .9][f.z]); } P.step(g, dt); }}; }};

// 7. FIREFLIES (Map 7): nobody has the river; the fireflies come to your hand, and at the end they fly in a line, the way it went
SC.flies = {drag: true, floor: '#050a0c', focus: {x: 84, y: 66, w: 184}, make(k){
  const N = 46, fl = Array.from({length: N}, (_, i)=> ({x: 60 + hash(i, 1)*224, y: 62 + hash(i, 2)*104, vx: 0, vy: 0, p: hash(i, 3)*20, b: .6 + hash(i, 4)*.8, i})); let lure = null, line = 0, last = 0; const P = pool(), night = k.loop('crickets', .8);
  const way = u=>{ const a = k.vis; return [lerp(a.x - 14, a.x + a.w + 20, u), 124 + Math.sin(u*7.2)*20 - u*26]; };
  return {cue(i, n){ line = i >= (n || 6) - 1 ? 1 : 0; }, still(){ line = 1; fl.forEach((f, i)=>{ const p = way(i/N); f.x = p[0]; f.y = p[1]; }); }, toy(){ return line ? null : {x: 172, y: 112}; },
    touch(x, y, ph){ if(ph === 'button'){ x = 172; y = 108; } lure = {x, y, t: 1.6}; const now = performance.now(); if(now - last > 420){ last = now; k.bell([pick([1319, 1568, 1760, 2093])], 0, .03); } },
    draw(g, t, dt){ bar(g, k.vis.x, 0, k.vis.w, 192, '#03080f', .28); if(lure && (lure.t -= dt) <= 0) lure = null;
      for(let i = 0; i < 22; i++){ const y = 138 + hash(i, 1)*44, w = 4 + hash(i, 2)*13; bar(g, 172 + (hash(i, 3) - .5)*66 + Math.sin(t*.9 + i)*3, y, w, .5, '#aef3e6', .2 + .3*Math.sin(t*1.9 + i*2)); } // the dark water breathes
      for(const f of fl){ let tx, ty, pull = 14; if(line){ const u = ((f.i/N + t*.06) % 1), p = way(u); tx = p[0] + Math.sin(t*3 + f.p)*3; ty = p[1] + Math.cos(t*2.6 + f.p)*3; pull = 60; if(Math.abs(tx - f.x) > k.vis.w*.7){ f.x = tx; f.y = ty; f.vx = f.vy = 0; } } else if(lure){ const a = f.p + t*(1.6 + f.b), r = 8 + (f.i % 7)*3.4; tx = lure.x + Math.cos(a)*r; ty = lure.y + Math.sin(a)*r*.8; pull = 46; } else { tx = f.x + Math.cos(t*.7*f.b + f.p)*26; ty = f.y + Math.sin(t*.9*f.b + f.p*2)*18; if(f.x < 60) tx += 30; if(f.x > 284) tx -= 30; if(f.y < 62) ty += 26; if(f.y > 164) ty -= 26; pull = 5; }
        if(dt){ f.vx += (tx - f.x)*pull*dt*.5; f.vy += (ty - f.y)*pull*dt*.5; const d = Math.exp(-dt*(line ? 6 : 3.2)); f.vx *= d; f.vy *= d; f.x += f.vx*dt; f.y += f.vy*dt; } const a = line || lure ? .9 : clamp(.15 + .95*Math.sin(t*1.5*f.b + f.p), 0, 1); if(a <= 0) continue; glow(g, f.x, f.y, 8 + 4*a, '212,255,120', a*.62); dot(g, f.x - .5, f.y - .5, 1, a > .6 ? '#fdffd8' : '#d6f27a', a); if(f.y < 138) dot(g, f.x, 276 - f.y > 180 ? 168 : 282 - f.y, .5, '#c9f58a', a*.35); }
      P.step(g, dt); }}; }};

// ==== scenes end

// ---- the mount ----
const CSS = `.sfx-cv{position:absolute; left:0; top:0; image-rendering:pixelated; pointer-events:none;}
.sfx-floor{position:absolute; left:0; right:0; bottom:0; pointer-events:none;}
.sfx-pad{position:absolute; left:0; right:0; top:0; z-index:59; touch-action:none; cursor:pointer;}
.sfx-toy{position:absolute; left:0; top:0; z-index:59; width:56px; height:56px; margin:-28px 0 0 -28px; padding:0; border:0; background:none; cursor:pointer; -webkit-tap-highlight-color:transparent; pointer-events:auto;}
.sfx-toy::before, .sfx-toy::after{content:''; position:absolute; inset:9px; border-radius:50%; border:2px solid #fff4c9; box-shadow:0 0 0 1px rgba(20,12,4,.55), inset 0 0 0 1px rgba(20,12,4,.35); opacity:0;}
.sfx-toy.is-new::before{animation:sfxRing 1.9s ease-out infinite;} .sfx-toy.is-new::after{animation:sfxRing 1.9s ease-out .55s infinite;}
.sfx-toy.is-off{visibility:hidden;}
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
  const D = SC[kind]; if(!D || !host) return null; o = o || {}; ensureCss(); loadSounds();
  const pic = o.pic || D.pic || [344, 192, 0], PW = pic[0], PH = pic[1], OY = pic[2] || 0, small = !!o.small, calm = still();
  const cv = document.createElement('canvas'); cv.className = 'sfx-cv'; cv.setAttribute('aria-hidden', 'true'); const g = cv.getContext('2d'), bg = o.bg || null, k = {small, calm, PW, PH, Q, g, vis: {x: 0, y: 0, w: PW, h: PH}, s: 1, play: (n, p)=>{ if(!k.dead) play(n, p); }, bell, rig: null, lines: o.lines || 6};
  const pad = D.drag ? document.createElement('div') : null, toy = document.createElement('button'), loops = [];
  k.loop = (n, v)=>{ const l = loop(n, v); loops.push(l); return l; };
  k.shake = (px, ms)=>{ const el = o.shakeEl || cv.parentElement; if(!el || calm || level() === 'low' || !el.animate) return; const f = []; for(let i = 0; i < 9; i++) f.push({transform: `translate(${rnd(-px, px)*(1 - i/9)}px, ${rnd(-px, px)*(1 - i/9)}px)`}); f.push({transform: 'none'}); el.animate(f, {duration: ms || 700}); };
  toy.type = 'button'; toy.className = 'sfx-toy is-new'; toy.setAttribute('aria-label', o.label || kind); toy.innerHTML = '<b></b>'; toy.firstChild.textContent = o.label || ''; if(!o.label) toy.firstChild.remove();
  if(pad) pad.className = 'sfx-pad';
  const under = o.under || host; if(calm) under.classList.add('sfx-still');
  function layout(){ const W = host.clientWidth || 1, H = host.clientHeight || 1, v = k.vis;
    if(small){ const f = o.focus || D.focus || {x: 60, y: 40, w: 224}; k.s = W/f.w; v.x = f.x; v.y = f.y; v.w = f.w; v.h = Math.min(PH - f.y, H/k.s); }
    else { k.s = Math.max(W/PW, H*(W < 700 && H > W ? .66 : .88)/PH); v.w = Math.min(PW, W/k.s); v.x = (PW - v.w)/2 + clamp(D.cx || 0, -(PW - v.w)/2, (PW - v.w)/2); v.y = 0; v.h = Math.min(PH, H/k.s); }
    cv.width = Math.ceil(v.w*Q); cv.height = Math.ceil(v.h*Q); cv.style.width = cv.width/Q*k.s + 'px'; cv.style.height = cv.height/Q*k.s + 'px'; g.imageSmoothingEnabled = false;
    if(bg){ const nat = pic[3] || PH; Object.assign(bg.style, {inset: 'auto', left: -v.x*k.s + 'px', top: -(v.y + OY)*k.s + 'px', width: PW*k.s + 'px', height: nat*k.s + 'px', backgroundSize: '100% 100%'}); }
    if(floor){ const ph = PH*k.s; floor.style.top = ph*.74 + 'px'; floor.style.background = `linear-gradient(transparent, ${D.floor || '#0d0a08'} ${Math.round(ph*.26)}px)`; floor.style.display = small || ph >= H*1.02 ? 'none' : ''; }
    if(pad) pad.style.height = Math.min(H, v.h*k.s) + 'px'; }
  const floor = small ? null : document.createElement('div'); if(floor) floor.className = 'sfx-floor';
  (o.before ? host.insertBefore(cv, o.before) : host.appendChild(cv)); if(floor) cv.after(floor); if(pad) under.appendChild(pad); under.appendChild(toy);
  layout(); const sc = D.make(k); k.rig = sc;
  const me = {el: cv, toy, kind, ended: false, touched: 0, cue(i, n){ if(me.ended) return; k.line = i; call(sc.cue, i, n); if(calm) frame0(); }, touch(x, y){ hit(x, y, 'tap'); }, stop, layout: relay, k, sc};
  function relay(){ if(me.ended) return; layout(); if(calm) frame0(); }
  function first(){ toy.classList.remove('is-new'); if(!me.touched++) call(o.onToy, kind); }
  function hit(x, y, phase){ if(me.ended) return; const t = call(sc.toy); if(x == null){ x = t ? t.x : PW/2; y = t ? t.y : PH/2; phase = 'button'; } call(sc.touch, x, y, phase); first(); if(calm) frame0(); }
  const at = e=>{ const r = cv.getBoundingClientRect(); return [(e.clientX - r.left)/k.s + k.vis.x, (e.clientY - r.top)/k.s + k.vis.y]; };
  toy.addEventListener('click', e=>{ e.stopPropagation(); hit(); });
  if(pad){ let down = null, moved = 0; pad.addEventListener('pointerdown', e=>{ down = [e.clientX, e.clientY]; moved = 0; try{ pad.setPointerCapture(e.pointerId); }catch(x){} hit(...at(e), 'down'); });
    pad.addEventListener('pointermove', e=>{ if(!down) return; moved = Math.max(moved, Math.hypot(e.clientX - down[0], e.clientY - down[1])); if(moved > 4) hit(...at(e), 'move'); });
    ['pointerup', 'pointercancel'].forEach(n=> pad.addEventListener(n, ()=>{ down = null; })); pad.addEventListener('click', e=>{ if(moved > 8 || small) e.stopPropagation(); moved = 0; }); } // a drag plays; a plain tap also turns the page
  const gap = 1000/(level() === 'low' ? 20 : 30) - 3; let raf = 0, last = 0, t = 0, n = 0;
  function put(){ const q = call(sc.toy), v = k.vis; if(!q){ toy.classList.add('is-off'); return; } const W = host.clientWidth, x = clamp((q.x - v.x)*k.s, 30, W - 30), y = clamp((q.y - v.y)*k.s, 30, v.h*k.s - 20); toy.classList.toggle('is-off', x !== (q.x - v.x)*k.s && !!q.free); toy.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; }
  function draw(dt){ const v = k.vis; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cv.width, cv.height); g.setTransform(Q, 0, 0, Q, -v.x*Q, -v.y*Q); call(sc.draw, g, t, dt); if(n++ % 2 === 0) put(); }
  function frame0(){ call(sc.still); t = 20; draw(0); put(); }
  function tick(now){ if(me.ended) return; raf = requestAnimationFrame(tick); if(!last) last = now - gap; const d = now - last; if(d < gap) return; if(!cv.isConnected){ stop(); return; } last = now; const dt = Math.min(.066, d/1000); t += dt; const c0 = performance.now(); draw(dt); const c = performance.now() - c0; me.cost = (me.cost || c)*.9 + c*.1; me.frames = (me.frames || 0) + 1; }
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(()=> relay()) : null; if(ro) ro.observe(host);
  function stop(){ if(me.ended) return; me.ended = k.dead = true; cancelAnimationFrame(raf); live.delete(me); if(ro) ro.disconnect(); loops.forEach(l=> l.stop()); cv.remove(); if(floor) floor.remove(); if(pad) pad.remove(); toy.remove(); }
  live.add(me); if(calm) frame0(); else raf = requestAnimationFrame(tick);
  return me;
}
// a small beat's strip over its line in the dialogue dock: at least 6 seconds, gone with the talk
function card(dock, kind, o){ const D = SC[kind]; if(!D || !dock) return null; o = o || {}; ensureCss(); const el = document.createElement('div'); el.className = 'sfx-card is-out';
  const b = document.createElement('div'); b.className = 'sfx-bg'; if(!D.own && o.bg) b.style.backgroundImage = `url('${o.bg}')`; el.appendChild(b); dock.insertBefore(el, dock.firstChild);
  const m = mount(el, kind, Object.assign({}, o, {small: true, bg: b, shakeEl: el})), t0 = Date.now(); if(!m){ el.remove(); return null; } requestAnimationFrame(()=> el.classList.remove('is-out'));
  let gone = false; const bye = ()=>{ if(gone) return; gone = true; el.classList.add('is-out'); setTimeout(()=>{ m.stop(); el.remove(); }, m.k.calm ? 0 : 360); };
  return {el, m, cue: m.cue, close(now){ if(now) bye(); else setTimeout(bye, Math.max(0, 6000 - (Date.now() - t0))); }}; }
const S = root.StoryFx = {mount, card, kinds: SC, live, sounds: snd, loadSounds, stopAll(){ [...live].forEach(m=> m.stop()); }};
})(typeof window !== 'undefined' ? window : globalThis);
