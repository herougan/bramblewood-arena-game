if(!__bwLateIn.screens){
(function(root){
'use strict';
const KINDS = ['spring', 'summer', 'autumn', 'winter', 'desert', 'ash', 'coast', 'deep'];
const MAP_SEASON = {
  mtg:'autumn',
  mfs:'winter',
  mtp:'coast',
  msr:'coast',
  mcq:'summer',
  mbs:'autumn',
  mpc:'desert',
  mdv:'desert',
  mtr:'ash',
  mbc:'desert',
  mrf:'autumn',
  mkf:'coast',
  mdd:'summer',
  msf:'deep',
  mbk:'ash',
  mfj:'winter',
  mcm:'desert',
  msn:'autumn',
  m1:'spring',
  mf:'spring',
  mb:'coast',
  mc:'coast',
  m2:'summer',
  mw:'summer',
  m8:'autumn',
  mu:'autumn',
  m4:'deep',
  mk:'coast',
  m7:'coast',
  m10:'winter',
  mh:'autumn',
  mr:'autumn',
  m5:'summer',
  ml:'autumn',
  mt:'winter',
  m6:'winter',
  md:'desert',
  m3:'ash',
  m11:'ash',
  m21:'winter',
  m22:'winter',
  m23:'autumn',
  m24:'summer',
  mtut:'spring', mo:'spring',
  mq:'spring',
  mp:'summer', mg:'deep',
  ms:'summer',
  mm:'deep',
  mz:'deep',
  mn:'deep',
  mj:'deep',
  mjd:'deep',
  mwg:'summer',
  mbb:'summer',
  mjr:'coast',
  mif:'winter',
  mv:'spring', muc:'deep',
  my:'summer',
  mi:'deep',
  mpd:'desert',
  m9:'ash',
  me:'ash', mx:'ash',
  mlb:'deep', tw:'deep',
};
const BIOME_SEASON = {meadow:'spring', forest:'autumn', beach:'coast', reef:'coast', water:'summer', swamp:'summer', savanna:'summer', tundra:'winter',
  alpine:'winter', frostfire:'winter', ash:'ash', forge:'ash', paledesert:'desert', cave:'deep', warfield:'autumn', castle:'summer'};
const BEAT_MS = 1150, FADE_MS = 950;
const doc = typeof document !== 'undefined' ? document : null;
const G = ()=> (typeof gsap !== 'undefined' ? gsap : null);
const maps = ()=>{ try{ return typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : []; }catch(e){ return []; } };
const mapById = id=> maps().find(m=> m && m.id === id) || null;
function seasonOf(id){
  if(id && typeof id === 'object') id = id.id;
  if(!id) return 'spring';
  if(KINDS.includes(id)) return id;
  if(MAP_SEASON[id]) return MAP_SEASON[id];
  const m = mapById(id); if(m && m.endless) return 'deep';
  let b = null; try{ if(typeof MAP_BIOME_OF !== 'undefined') b = MAP_BIOME_OF[id]; }catch(e){}
  if(b && BIOME_SEASON[b]) return BIOME_SEASON[b];
  return m && m.parent && m.parent !== id ? seasonOf(m.parent) : 'spring';
}
const RM = ()=>{ try{ return typeof reducedMotion === 'function' ? reducedMotion() : !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); }catch(e){ return false; } };
function mode(oneOff){
  if(!doc) return 'off';
  let l = 'high'; try{ l = oneOff || typeof fxLevelShown !== 'function' ? (typeof fxLevel === 'function' ? fxLevel() : 'high') : fxLevelShown(); }catch(e){}
  if(l === 'none') return 'off';
  return l === 'low' || RM() ? 'calm' : l === 'med' ? 'med' : 'high';
}
function rng(s){ let a = 0; for(let i = 0; i < s.length; i++) a = Math.imul(a ^ s.charCodeAt(i), 2654435761) >>> 0;
  return ()=>{ a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const pick = (r, a)=> a[Math.floor(r() * a.length)];
const STEPS = [0, 8, 20, 32, 44, 56, 68, 80, 92, 100];
const fall = (r, dx, sw, rot, flips, op)=>{ const ph = r() * 6.28, w = .8 + r() * .8;
  return STEPS.map(p=>{ const t = p / 100; return {p, x: dx * t + Math.sin(t * 6.28 * w + ph) * sw, y: -6 + t * 114, r: rot * t, sx: flips ? .25 + .75 * Math.abs(Math.cos(t * Math.PI * flips)) : 1, o: p === 0 || p === 100 ? 0 : op}; }); };
const GLINT = 'radial-gradient(circle, #fff 0 12%, rgba(255,255,255,.5) 22%, rgba(255,255,255,0) 40%), linear-gradient(90deg, rgba(255,255,255,0) 44%, #fff 50%, rgba(255,255,255,0) 56%), linear-gradient(0deg, rgba(255,255,255,0) 44%, #fff 50%, rgba(255,255,255,0) 56%)';
const LEAVES = ['#d9531e', '#e8901f', '#b8321a', '#f2b33a', '#9a4a16'], PETALS = ['#f9b8cf', '#f6a3c0', '#ffd0e0', '#fbe3ea'];
const LANES = {
  spring: (r)=>{ const w = 8 + r() * 6;
    return {css: `width:${w.toFixed(1)}px; height:${(w * .66).toFixed(1)}px; border-radius:80% 10% 80% 10%; background:linear-gradient(135deg, #fff4f8, ${pick(r, PETALS)});`, dur: 10 + r() * 5, frames: fall(r, 8 + r() * 14, 2 + r() * 3, (r() < .5 ? -1 : 1) * (300 + r() * 420), 2.2, .92)}; },
  autumn: (r)=>{ const w = 11 + r() * 6, c = pick(r, LEAVES);
    return {css: `width:${w.toFixed(1)}px; height:${(w * .6).toFixed(1)}px; border-radius:0 85% 0 85%; background:linear-gradient(135deg, ${c}, #6e3210 160%);`, dur: 8 + r() * 4, frames: fall(r, 10 + r() * 16, 3 + r() * 2, (r() < .5 ? -1 : 1) * (420 + r() * 480), 3, .9)}; },
  winter: (r)=>{ const s = 3 + r() * 4;
    return {css: `width:${s.toFixed(1)}px; height:${s.toFixed(1)}px; border-radius:50%; background:radial-gradient(circle, #fff 0 38%, rgba(255,255,255,0) 70%);`, dur: 17 - s * 1.1 + r() * 3, frames: fall(r, 2 + r() * 5, 1.5 + r() * 1.5, 0, 0, .6 + r() * .35)}; },
  ashFlake: (r)=>{ const s = 3 + r() * 2.5;
    return {css: `width:${s.toFixed(1)}px; height:${(s * .8).toFixed(1)}px; border-radius:40%; background:rgba(196,186,180,.85);`, dur: 14 + r() * 5, frames: fall(r, 3 + r() * 5, 2, 180 + r() * 200, 1.5, .55)}; },
  ember: (r)=>{ const s = 3 + r() * 2.5, rise = 62 + r() * 34, sw = 2 + r() * 2.5, ph = r() * 6.28, fl = [0, .95, .55, .95, .6, .9, .5, .85, .45, 0];
    return {css: `top:100%; width:${s.toFixed(1)}px; height:${s.toFixed(1)}px; border-radius:50%; background:radial-gradient(circle, #fff3c4 0 22%, #ff9a3a 42%, rgba(255,80,20,0) 70%);`, dur: 6 + r() * 4,
      frames: STEPS.map((p, j)=>{ const t = p / 100; return {p, x: Math.sin(t * 9 + ph) * sw + t * 2, y: -t * rise, r: 0, sx: 1, o: fl[j]}; })}; },
  haze: (r)=>({css: `left:-20%; top:${(30 + r() * 45).toFixed(0)}%; width:140%; height:${(16 + r() * 10).toFixed(0)}vh; background:radial-gradient(ellipse 50% 50% at 50% 50%, rgba(255,236,180,.34), rgba(255,236,180,0) 70%);`,
    dur: 15 + r() * 6, frames: [{p:0, x:0, y:0, o:0}, {p:50, x:-3, y:-9, o:.9, sy:1.15}, {p:100, x:0, y:-18, o:0}]}),
  mote: (r)=>{ const s = 2.5 + r() * 2, sw = 2 + r() * 3, ph = r() * 6.28;
    return {css: `top:${(40 + r() * 55).toFixed(0)}%; width:${s.toFixed(1)}px; height:${s.toFixed(1)}px; border-radius:50%; background:radial-gradient(circle, #fffbe0 0 35%, rgba(255,240,180,0) 70%);`, dur: 13 + r() * 6,
      frames: STEPS.map(p=>{ const t = p / 100; return {p, x: Math.sin(t * 6.28 + ph) * sw, y: -t * 26, o: p === 0 || p === 100 ? 0 : .75}; })}; },
  sandHaze: (r)=>({css: `left:-70%; top:${(28 + r() * 40).toFixed(0)}%; width:70%; height:32vh; background:radial-gradient(ellipse 50% 50% at 50% 50%, rgba(232,192,124,.30), rgba(232,192,124,0) 70%);`,
    dur: 10 + r() * 3, frames: [{p:0, x:0, y:0, o:0}, {p:20, x:30, y:1, o:.9}, {p:80, x:130, y:3, o:.9}, {p:100, x:165, y:4, o:0}]}),
  streak: (r)=>({css: `left:0; top:${(8 + r() * 84).toFixed(0)}%; width:${(50 + r() * 70).toFixed(0)}px; height:2.5px; border-radius:2px; background:linear-gradient(90deg, rgba(240,212,150,0), rgba(240,212,150,.9), rgba(240,212,150,0));`,
    dur: 5 + r() * 3, frames: [{p:0, x:-25, y:0, r:3, o:0}, {p:6, x:-14, y:.3, r:3, o:.85}, {p:34, x:100, y:2.5, r:3, o:.85}, {p:40, x:125, y:3, r:3, o:0}, {p:100, x:125, y:3, r:3, o:0}]}),
  spray: (r)=>{ const s = 2 + r() * 2.5, sw = 3 + r() * 4, ph = r() * 6.28, rise = 14 + r() * 16;
    return {css: `top:${(30 + r() * 65).toFixed(0)}%; width:${s.toFixed(1)}px; height:${s.toFixed(1)}px; border-radius:50%; background:radial-gradient(circle, #fff 0 35%, rgba(220,245,255,0) 70%);`, dur: 7 + r() * 5,
      frames: STEPS.map(p=>{ const t = p / 100; return {p, x: t * sw * 2 + Math.sin(t * 6.28 + ph) * 1.5, y: -t * rise, o: p === 0 || p === 100 ? 0 : .7}; })}; },
  glint: (r)=>({css: `top:${(12 + r() * 80).toFixed(0)}%; width:14px; height:14px; background:${GLINT};`,
    dur: 3 + r() * 3, frames: [{p:0, x:0, y:0, s:0, o:0}, {p:7, x:0, y:0, s:1, o:.95}, {p:15, x:0, y:0, s:0, o:0}, {p:100, x:0, y:0, s:0, o:0}]}),
};
const RECIPE = {spring:['spring'], autumn:['autumn'], winter:['winter'], summer:['haze', 'haze', 'mote', 'mote', 'mote', 'mote', 'mote', 'mote', 'haze', 'mote'],
  desert:['sandHaze', 'streak'], ash:['ember', 'ember', 'ashFlake', 'ember', 'ember', 'ashFlake', 'ember', 'ember', 'ashFlake', 'ember', 'ember', 'ashFlake', 'ember', 'ember'], coast:['glint', 'spray', 'glint', 'spray', 'glint', 'spray', 'glint', 'spray', 'glint', 'spray', 'glint', 'spray', 'glint', 'spray'], deep:[]};
const MAX = 14;
const laneCache = {};
function lanes(kind){
  if(laneCache[kind]) return laneCache[kind];
  const rec = RECIPE[kind] || [], r = rng('bww-' + kind), out = [];
  for(let i = 0; rec.length && i < MAX; i++){ const L = LANES[rec[Math.min(i, rec.length - 1)]](r); if(!/left:/.test(L.css)) L.css = `left:${(r() * 100).toFixed(1)}%; ` + L.css; L.off = r() * L.dur; L.name = `bww-${kind}-${i}`; out.push(L); }
  return (laneCache[kind] = out);
}
const kfText = L=> `@keyframes ${L.name}{` + L.frames.map(f=>{ const s = f.s != null ? `scale(${f.s})` : `scale(${(f.sx == null ? 1 : f.sx).toFixed(2)},${(f.sy || 1).toFixed(2)})`;
  return `${f.p}%{transform:translate3d(${f.x.toFixed(1)}vw,${f.y.toFixed(1)}vh,0) rotate(${(f.r || 0).toFixed(0)}deg) ${s};opacity:${f.o}}`; }).join('') + '}';
function count(kind, m, halve){ if(!(RECIPE[kind] || []).length || (m !== 'med' && m !== 'high')) return 0; const n = m === 'high' ? MAX : 8; return halve ? Math.ceil(n / 2) : n; }
const CSS = `
.bww-amb{position:absolute; inset:0; z-index:0; overflow:hidden; pointer-events:none; border-radius:inherit; contain:strict; transition:opacity .8s ease;}
.bww-amb.is-out{opacity:0;}
.bww-amb > i{position:absolute; top:0; display:block; opacity:0; animation-timing-function:linear; animation-iteration-count:infinite;}
.bww-fx, .bww-road{position:absolute; z-index:2; pointer-events:none; overflow:hidden; contain:strict;}
.bww-fx > i{position:absolute; left:0; top:0; display:block;}
.bww-road svg{position:absolute; left:0; top:0; width:100%; height:100%; overflow:visible;}
.bww-road path{fill:none; stroke-linecap:round;} .bww-road .bww-reveal{stroke:#fff;} .bww-road .bww-shade{stroke:rgba(60,34,12,.14);} .bww-road .bww-halo{stroke:rgba(255,214,136,.34);} .bww-road .bww-dots0{stroke:rgba(110,62,16,.45);} .bww-road .bww-dots{stroke:#ffeab4;}
.bww-road .bww-print{fill:#fff3d8; stroke:rgba(60,35,15,.72); stroke-width:1.4;}
.bww-road .bww-vig{position:absolute; inset:0; display:block; background:radial-gradient(ellipse 78% 72% at 50% 55%, rgba(20,14,8,0) 45%, rgba(20,14,8,.34) 100%);}
#appWrap.in-match .bww-amb{display:none;}
html[data-fx="none"] .bww-amb, html[data-fx="none"] .bww-fx, html[data-fx="none"] .bww-road, html[data-fx="low"] .bww-amb{display:none;}
@media (prefers-reduced-motion: reduce){ .bww-amb, .bww-fx, .bww-road{display:none;} }
.season-veil.season-desert{background:radial-gradient(ellipse 80% 70% at 50% 35%, rgba(255,222,160,.10), rgba(255,222,160,0) 60%), radial-gradient(ellipse 75% 70% at 50% 50%, rgba(200,140,60,0) 55%, rgba(200,140,60,.26) 100%);}
.season-veil.season-ash{background:linear-gradient(0deg, rgba(255,96,36,.16), rgba(255,96,36,0) 34%), radial-gradient(ellipse 75% 70% at 50% 50%, rgba(80,28,18,0) 52%, rgba(80,28,18,.32) 100%);}
.season-veil.season-coast{background:radial-gradient(ellipse 75% 70% at 50% 50%, rgba(120,200,230,0) 56%, rgba(120,200,230,.24) 100%);}
.season-veil.season-deep{display:none;}
`;
let styleEl = null;
const kfDone = new Set();
function css(kind){
  if(!doc) return;
  if(!styleEl){ styleEl = doc.getElementById('bww-style'); if(!styleEl){ styleEl = doc.createElement('style'); styleEl.id = 'bww-style'; styleEl.textContent = CSS; (doc.head || doc.documentElement).appendChild(styleEl); } }
  if(kind && !kfDone.has(kind)){ kfDone.add(kind); const k = doc.createElement('style'); k.textContent = lanes(kind).map(kfText).join('\n'); styleEl.after(k); }
}
const S = {map: null, kind: null, amb: null, ambKind: null, ambN: 0, t0: 0, beat: null};
const now = ()=> (typeof performance !== 'undefined' ? performance.now() : Date.now());
function layoutEl(){ return doc && doc.getElementById('conquestLayout'); }
const canvasOf = host=> host && (host.querySelector('#conquestCanvas') || host.querySelector('.conquest-map-canvas'));
function isDark(canvas){ return !!(canvas && canvas.querySelector(':scope > .cave-dark')); }
function todDim(host){ const t = host.querySelector(':scope > .fxe-tod'); return !t ? 1 : t.classList.contains('tod-night') ? .75 : t.classList.contains('tod-dusk') ? .9 : 1; }
function paneBox(host){ const m = host.querySelector(':scope > .conquest-main') || host; return m === host ? {left: 0, top: 0, width: host.clientWidth, height: host.clientHeight, el: m} : {left: m.offsetLeft, top: m.offsetTop, width: m.offsetWidth, height: m.offsetHeight, el: m}; }
function veilSet(host, k){
  const vs = host.querySelectorAll(':scope > .season-veil'); let v = vs[vs.length - 1];
  if(!v){ v = doc.createElement('div'); v.setAttribute('aria-hidden', 'true'); host.appendChild(v); }
  v.className = 'season-veil season-' + k; v.style.opacity = '';
  for(let i = 0; i < vs.length - 1; i++) vs[i].remove();
  return v;
}
function halveFor(host, mapId, k){
  try{ if(host.querySelector(':scope > canvas.fxe-amb')) return true;
    const sk = host.querySelector(':scope > canvas.bw-shader-map') && typeof BramblewoodShaders !== 'undefined' ? BramblewoodShaders.MAP_KIND[mapId] : null;
    return (k === 'winter' && sk === 5) || (k === 'ash' && (sk === 2 || sk === 8 || sk === 10)) || (k === 'coast' && sk === 12); }catch(e){ return false; }
}
function placeAmb(host, el){
  const tod = host.querySelector(':scope > .fxe-tod'), before = tod || host.querySelector(':scope > .conquest-maps, :scope > .conquest-main');
  if(el.parentNode === host && el.nextSibling === before) return false;
  host.insertBefore(el, before || null); return true;
}
function phase(el){ const t = (now() - S.t0) / 1000, L = lanes(S.ambKind);
  [...el.children].forEach((c, i)=>{ const l = L[i]; if(l) c.style.animationDelay = (-((t + l.off) % l.dur)).toFixed(2) + 's'; }); }
function dropAmb(fade){
  const a = S.amb; S.amb = null; S.ambKind = null; S.ambN = 0; if(!a) return;
  if(fade && a.isConnected){ a.classList.add('is-out'); setTimeout(()=> a.remove(), 850); } else a.remove();
}
function mountAmb(host, k, n, hidden){
  if(!n){ dropAmb(!!S.amb); return null; }
  if(S.amb && S.ambKind === k && S.ambN === n){ if(placeAmb(host, S.amb)) phase(S.amb); return {el: S.amb, fresh: false}; }
  dropAmb(true); css(k);
  const el = doc.createElement('div'); el.className = 'bww-amb bww-amb-' + k + (hidden ? ' is-out' : ''); el.setAttribute('aria-hidden', 'true');
  el.innerHTML = lanes(k).slice(0, n).map(l=> `<i style="${l.css} animation-name:${l.name}; animation-duration:${l.dur.toFixed(2)}s;"></i>`).join('');
  S.amb = el; S.ambKind = k; S.ambN = n; S.t0 = now();
  placeAmb(host, el); phase(el);
  return {el, fresh: true};
}
function finishBeat(){ const b = S.beat; if(!b) return; S.beat = null; b.off(); clearTimeout(b.timer); try{ b.tl.progress(1); }catch(e){} try{ b.tl.kill(); }catch(e){} }
function runBeat(tl){
  finishBeat();
  const skip = ()=> finishBeat(), evs = ['pointerdown', 'keydown', 'wheel'];
  evs.forEach(e=> doc.addEventListener(e, skip, {capture: true, passive: true}));
  const b = {tl, off: ()=> evs.forEach(e=> doc.removeEventListener(e, skip, {capture: true}))};
  b.timer = setTimeout(()=>{ if(S.beat === b) finishBeat(); }, Math.ceil(tl.duration() * 1000) + 400);
  tl.eventCallback('onComplete', ()=>{ if(S.beat === b){ S.beat = null; b.off(); clearTimeout(b.timer); } });
  S.beat = b;
}
const mk = (L, css2)=>{ const e = doc.createElement('i'); e.style.cssText = css2; L.appendChild(e); return e; };
function primeAll(els){ const g = G(); if(!g || !els.length) return;
  els.forEach(e=>{ try{ Object.defineProperty(e, 'offsetParent', {value: e.parentNode, configurable: true}); }catch(err){} try{ g.getProperty(e, 'x'); }catch(err){} });
  const op = els.map(e=>{ try{ return e.style.opacity ? null : getComputedStyle(e).opacity; }catch(err){ return null; } }); els.forEach((e, i)=>{ if(op[i] != null) e.style.opacity = op[i]; }); }
const rnd = (a, b)=> a + Math.random() * (b - a);
let uid = 0;
const from = dir=> dir === 'left' ? 1 : -1;
const WASH = {spring:'rgba(176,232,150,.30)', summer:'rgba(255,226,150,.32)', autumn:'rgba(236,146,58,.30)', winter:'rgba(236,246,255,.36)', desert:'rgba(232,196,130,.36)', ash:'rgba(255,112,52,.26)', coast:'rgba(196,238,250,.34)', deep:'rgba(8,10,18,.5)'};
function flourish(tl, L, k, W, H, dir, at, T, lite){
  const n = lite ? 10 : 16, sd = from(dir);
  const up = k === 'ash' || k === 'coast' || dir === 'up';
  const wash = mk(L, up ? `width:${W}px; height:${H * 1.6}px; background:linear-gradient(0deg, rgba(0,0,0,0), ${WASH[k]} 30%, ${WASH[k]} 55%, rgba(0,0,0,0));`
    : `width:${W * 1.1}px; height:${H}px; background:linear-gradient(90deg, rgba(0,0,0,0), ${WASH[k]} 35%, ${WASH[k]} 60%, rgba(0,0,0,0));`);
  if(k === 'deep'){ wash.style.cssText = `width:${W}px; height:${H}px; background:radial-gradient(ellipse 70% 65% at 50% 50%, rgba(5,8,15,0) 20%, rgba(5,8,15,.85) 80%);`;
    tl.fromTo(wash, {opacity: 0}, {opacity: 1, duration: T * .38, ease: 'power2.in'}, at).to(wash, {opacity: 0, duration: T * .5, ease: 'sine.out'}, at + T * .45); return; }
  if(up) tl.fromTo(wash, {y: H, opacity: .9}, {y: -H * 1.6, duration: T, ease: 'sine.inOut'}, at);
  else tl.fromTo(wash, {x: sd < 0 ? -W * 1.1 : W, opacity: .9}, {x: sd < 0 ? W : -W * 1.1, duration: T, ease: 'sine.inOut'}, at);
  const glow = (bg, peak)=>{ const e = mk(L, `width:${W}px; height:${H}px; background:${bg};`); tl.fromTo(e, {opacity: 0}, {opacity: peak, duration: T * .4, ease: 'sine.out'}, at + T * .1).to(e, {opacity: 0, duration: T * .45, ease: 'sine.in'}, at + T * .55); return e; };
  const gust = (shape, cols, spin, sink, leaf)=>{ for(let i = 0; i < n; i++){ const w = rnd(leaf ? 14 : 12, leaf ? 21 : 17), c = cols[i % cols.length];
    const e = mk(L, `width:${w}px; height:${w * .62}px; ${shape} background:${leaf ? `linear-gradient(135deg, ${c} 0 47%, rgba(90,36,10,.55) 49%, ${c} 52%)` : `radial-gradient(circle at 34% 34%, #fff 0 16%, rgba(255,255,255,0) 42%), linear-gradient(135deg, #ffe6ef, ${c})`};`);
    const y0 = rnd(.05, .85) * H, x1 = sd < 0 ? rnd(.25, 1.05) * W : rnd(-.05, .75) * W, d = T * rnd(.7, .95), t0 = at + rnd(0, T - d);
    tl.fromTo(e, {x: sd < 0 ? -20 : W + 20, y: y0, rotation: rnd(0, 360), scaleX: 1, opacity: 0}, {x: x1, y: y0 + rnd(30, sink), rotation: '+=' + (sd < 0 ? 1 : -1) * rnd(200, spin), duration: d, ease: 'power1.out'}, t0)
      .to(e, {opacity: 1, duration: d * .18}, t0).to(e, {scaleX: .25, duration: d / 5, repeat: 3, yoyo: true, ease: 'sine.inOut'}, t0).to(e, {opacity: 0, duration: d * .3}, t0 + d * .7); } };
  if(k === 'spring'){ glow('radial-gradient(ellipse 85% 55% at 50% 100%, rgba(150,222,110,.42), rgba(150,222,110,0) 70%)', .8); gust('border-radius:80% 10% 80% 10%;', PETALS, 520, 140); }
  else if(k === 'autumn'){ glow(`radial-gradient(ellipse 90% 70% at ${sd < 0 ? 15 : 85}% 40%, rgba(232,132,44,.26), rgba(232,132,44,0) 70%)`, .8); gust('border-radius:0 85% 0 85%;', LEAVES, 780, 200, true); }
  else if(k === 'summer'){ const f = mk(L, `width:${W}px; height:${H}px; background:radial-gradient(ellipse 70% 60% at ${sd < 0 ? 18 : 82}% 0%, rgba(255,244,196,.62), rgba(255,226,150,.16) 45%, rgba(255,226,150,0) 72%);`);
    tl.fromTo(f, {opacity: 0, scale: .9}, {opacity: 1, scale: 1.05, duration: T * .45, ease: 'sine.out'}, at).to(f, {opacity: 0, duration: T * .45, ease: 'sine.in'}, at + T * .55);
    for(let i = 0; i < 3; i++){ const b = mk(L, `left:-10%; width:120%; height:${H * .14}px; background:radial-gradient(ellipse 50% 50% at 50% 50%, rgba(255,236,180,.42), rgba(255,236,180,0) 70%);`);
      tl.fromTo(b, {y: H * (.75 + i * .08), opacity: 0}, {y: H * (.25 + i * .1), duration: T * .8, ease: 'sine.out'}, at + i * T * .08).to(b, {opacity: 1, duration: T * .3}, at + i * T * .08).to(b, {opacity: 0, duration: T * .35}, at + T * .6); } }
  else if(k === 'winter'){ const rim = glow('radial-gradient(ellipse 72% 68% at 50% 50%, rgba(232,244,255,0) 48%, rgba(232,244,255,.62) 100%)', 1); tl.fromTo(rim, {scale: 1.2}, {scale: 1, duration: T * .8, ease: 'power2.out'}, at);
    for(let i = 0; i < n + 8; i++){ const s = rnd(4, 9), e = mk(L, `width:${s}px; height:${s}px; border-radius:50%; background:radial-gradient(circle, #fff 0 40%, rgba(255,255,255,0) 72%);`), d = T * rnd(.6, .95), t0 = at + rnd(0, T - d), x0 = rnd(0, W);
      tl.fromTo(e, {x: x0, y: -10, opacity: 0}, {x: x0 + rnd(-20, 30), y: rnd(.35, .9) * H, duration: d, ease: 'power1.in'}, t0).to(e, {opacity: .95, duration: d * .2}, t0).to(e, {opacity: 0, duration: d * .3}, t0 + d * .7); } }
  else if(k === 'desert'){ glow(`linear-gradient(${sd < 0 ? 90 : 270}deg, rgba(232,196,130,0), rgba(232,196,130,.3) 50%, rgba(232,196,130,0))`, .8);
    for(let i = 0; i < n + 4; i++){ const w = rnd(70, 170), e = mk(L, `width:${w}px; height:3px; border-radius:2px; background:linear-gradient(90deg, rgba(240,212,150,0), rgba(246,220,160,.95), rgba(240,212,150,0));`), d = T * rnd(.35, .6), t0 = at + rnd(0, T - d), y = rnd(.05, .95) * H;
      tl.fromTo(e, {x: sd < 0 ? -w : W, y, rotation: sd < 0 ? 3 : -3, opacity: .9}, {x: sd < 0 ? W : -w, y: y + 14, duration: d, ease: 'none'}, t0); } }
  else if(k === 'ash'){ glow('linear-gradient(0deg, rgba(255,100,36,.5), rgba(255,100,36,0) 48%)', .9);
    for(let i = 0; i < n + 4; i++){ const s = rnd(4, 8), e = mk(L, `width:${s}px; height:${s}px; border-radius:50%; background:radial-gradient(circle, #fff3c4 0 22%, #ff9a3a 42%, rgba(255,80,20,0) 70%);`), d = T * rnd(.6, .95), t0 = at + rnd(0, T - d), x0 = rnd(0, W);
      tl.fromTo(e, {x: x0, y: H + 6, opacity: 0}, {x: x0 + rnd(-30, 30), y: rnd(.15, .6) * H, duration: d, ease: 'power1.out'}, t0).to(e, {opacity: 1, duration: d * .15}, t0).to(e, {opacity: 0, duration: d * .35}, t0 + d * .65); } }
  else if(k === 'coast'){
    const c = mk(L, `width:${W * 1.1}px; height:${H * .5}px; left:${-W * .05}px; background:radial-gradient(14px 8px at 50% 100%, rgba(255,255,255,.95) 62%, rgba(255,255,255,0) 68%) 0 0 / 28px 9px repeat-x, linear-gradient(180deg, rgba(255,255,255,0) 8px, rgba(255,255,255,.75) 9px, rgba(205,242,250,.36) 22px, rgba(150,215,235,.12) 22%, rgba(150,215,235,0) 42%);`);
    tl.fromTo(c, {y: H, opacity: .95}, {y: H * .52, duration: T * .45, ease: 'sine.out'}, at).to(c, {y: H * 1.02, opacity: 0, duration: T * .5, ease: 'sine.in'}, at + T * .5);
    for(let i = 0; i < n - 4; i++){ const e = mk(L, `width:18px; height:18px; background:${GLINT};`), t0 = at + T * rnd(.3, .6);
      tl.fromTo(e, {x: rnd(0, W), y: H * rnd(.55, .9), scale: 0, opacity: 0}, {scale: 1.3, opacity: 1, rotation: 20, duration: T * .12, ease: 'back.out(3)'}, t0).to(e, {scale: 0, opacity: 0, duration: T * .2}, t0 + T * .14); } }
}
function change(tl, host, was, k, dir, at, T){
  const box = paneBox(host), L = doc.createElement('div');
  L.className = 'bww-fx bww-fx-' + k; L.setAttribute('aria-hidden', 'true'); L.style.cssText = `left:${box.left}px; top:${box.top}px; width:${box.width}px; height:${box.height}px; opacity:${todDim(host)};`;
  host.appendChild(L);
  const q = [], rec = {fromTo: (...a)=>{ q.push(['fromTo', a]); return rec; }, to: (...a)=>{ q.push(['to', a]); return rec; }};
  flourish(rec, L, k, box.width, box.height, dir, at, T, mode(true) !== 'high');
  primeAll([...L.children]); q.forEach(([m, a])=> tl[m](...a));
  const old = [...host.querySelectorAll(':scope > .season-veil')], nv = doc.createElement('div');
  old.forEach(v=>{ v.className = 'season-veil season-' + was; });
  nv.className = 'season-veil season-' + k; nv.setAttribute('aria-hidden', 'true'); nv.style.opacity = '0'; host.appendChild(nv);
  tl.to(nv, {opacity: 1, duration: T * .8, ease: 'sine.inOut', onComplete: ()=>{ nv.style.opacity = ''; }}, at + T * .1);
  if(old.length) tl.to(old, {opacity: 0, duration: T * .8, ease: 'sine.inOut', onComplete: ()=> old.forEach(v=> v.remove())}, at + T * .1);
  tl.call(()=> L.remove(), null, at + T);
  return tl;
}
function road(tl, host, canvas, dir){
  const box = paneBox(host), W = box.width, H = box.height; if(!(W > 40 && H > 40)) return false;
  const R = doc.createElement('div'); R.className = 'bww-road'; R.setAttribute('aria-hidden', 'true');
  R.style.cssText = `left:${box.left}px; top:${box.top}px; width:${W}px; height:${H}px; opacity:${Math.max(.88, todDim(host))};`;
  let end = {x: W * .5, y: H * .62};
  try{ const p = canvas && canvas.querySelector(':scope > .map-pawn:not(.map-foe)'), lx = p && parseFloat(p.style.left), ly = p && parseFloat(p.style.top);
    if(isFinite(lx) && isFinite(ly)){ const m = box.el; end = {x: canvas.offsetLeft + lx / 100 * canvas.offsetWidth - (m.scrollLeft || 0), y: canvas.offsetTop + ly / 100 * canvas.offsetHeight - (m.scrollTop || 0)}; } }catch(e){}
  end = {x: Math.max(W * .06, Math.min(W * .94, end.x)), y: Math.max(H * .08, Math.min(H * .9, end.y))};
  const sy = Math.max(H * .3, Math.min(H * .9, end.y < H * .55 ? end.y + H * .3 : end.y - H * .3));
  const st = dir === 'up' || (dir === 'left' ? end.x > W * .72 : end.x < W * .28) ? {x: Math.max(W * .1, Math.min(W * .9, end.x + (dir === 'left' ? -1 : 1) * W * .22)), y: H + 14}
    : dir === 'left' ? {x: W + 14, y: sy} : {x: -14, y: sy};
  const dx = end.x - st.x, dy = end.y - st.y, L0 = Math.hypot(dx, dy) || 1, nx = -dy / L0, ny = dx / L0, bend = Math.min(L0 * .2, H * .14);
  const c1 = {x: st.x + dx * .3 + nx * bend, y: st.y + dy * .3 + ny * bend}, c2 = {x: st.x + dx * .7 - nx * bend * .8, y: st.y + dy * .7 - ny * bend * .8};
  const f = v=> v.toFixed(1), sz = Math.max(13, Math.min(22, Math.min(W, H) / 26)), id = 'bwwm' + (++uid);
  const d = `M${f(st.x)} ${f(st.y)} C${f(c1.x)} ${f(c1.y)} ${f(c2.x)} ${f(c2.y)} ${f(end.x)} ${f(end.y)}`;
  R.innerHTML = `<i class="bww-vig"></i><svg viewBox="0 0 ${f(W)} ${f(H)}" preserveAspectRatio="none"><defs><mask id="${id}" maskUnits="userSpaceOnUse" x="-40" y="-40" width="${f(W + 80)}" height="${f(H + 80)}">`
    + `<path class="bww-reveal" stroke-width="${f(sz * 2.6)}" d="${d}"/></mask></defs><g class="bww-lit" mask="url(#${id})">` + [['bww-shade', 1.9], ['bww-halo', 1.5]].map(([c, k])=> `<path class="${c}" stroke-width="${f(sz * k)}" d="${d}"/>`).join('')
    + [['bww-dots0', .44], ['bww-dots', .28]].map(([c, k])=> `<path class="${c}" stroke-width="${f(sz * k)}" stroke-dasharray="0.1 ${f(sz * .9)}" d="${d}"/>`).join('') + '</g><g></g></svg>';
  host.appendChild(R);
  const reveal = R.querySelector('.bww-reveal'), lit = R.querySelector('.bww-lit'), grp = R.querySelector('svg > g:last-child'), vig = R.querySelector('.bww-vig');
  let len = 0; try{ len = reveal.getTotalLength(); }catch(e){}
  if(!(len > 0)) len = Math.hypot(dx, dy);
  reveal.style.strokeDasharray = f(len); reveal.style.strokeDashoffset = f(len);
  const prints = [];
  for(let i = 0; i < 7; i++){
    const t = (i + 1) / 8, side = i % 2 ? 1 : -1;
    let p = {x: st.x + dx * t, y: st.y + dy * t}, q = {x: p.x + dx, y: p.y + dy};
    try{ p = reveal.getPointAtLength(len * t); q = reveal.getPointAtLength(Math.min(len, len * t + 2)); }catch(e){}
    const a = Math.atan2(q.y - p.y, q.x - p.x), ox = -Math.sin(a) * sz * .42 * side, oy = Math.cos(a) * sz * .42 * side;
    const outer = doc.createElementNS('http://www.w3.org/2000/svg', 'g');
    outer.setAttribute('transform', `translate(${f(p.x + ox)} ${f(p.y + oy)}) rotate(${(a * 180 / Math.PI).toFixed(0)})`);
    outer.innerHTML = `<g class="bww-pp"><ellipse class="bww-print" cx="0" cy="0" rx="${f(sz * .34)}" ry="${f(sz * .29)}"/>` + [-.3, -.1, .1, .3].map(o=> `<circle class="bww-print" cx="${f(sz * (.42 - Math.abs(o) * .25))}" cy="${f(sz * o * 1.15)}" r="${f(sz * .11)}"/>`).join('') + '</g>';
    grp.appendChild(outer); prints.push(outer.firstChild);
  }
  const step = ()=>{ try{ if(typeof SoundKit !== 'undefined' && SoundKit.pawnStep) SoundKit.pawnStep(); }catch(e){} };
  tl.fromTo(vig, {opacity: 0}, {opacity: 1, duration: .15}, 0)
    .to(reveal, {strokeDashoffset: 0, duration: .65, ease: 'power1.inOut'}, 0);
  primeAll(prints);
  prints.forEach((pp, i)=>{ tl.fromTo(pp, {scale: .3, opacity: 0, transformOrigin: '50% 50%'}, {scale: 1, opacity: 1, duration: .16, ease: 'back.out(2.5)'}, .08 + i * .085); if(i % 2) tl.call(step, null, .08 + i * .085); });
  tl.to(prints, {opacity: 0, duration: .25, stagger: .03}, .72).to([lit, vig], {opacity: 0, duration: .3}, .85).call(()=> R.remove(), null, BEAT_MS / 1000);
  return true;
}
function route(a, b){
  const A = mapById(a), B = mapById(b), all = maps();
  if(A && B && (B.parent === A.id || A.parent === B.id || (A.sub && B.sub && A.parent === B.parent))) return {kind: 'zoom', dir: 'up'};
  const at = m=> m ? all.indexOf(m.sub && mapById(m.parent) || m) : -1, ia = at(A), ib = at(B);
  return {kind: 'road', dir: ia >= 0 && ib >= 0 && ib < ia ? 'left' : 'right'};
}
const titleDue = ()=>{ try{ return typeof mapTitleHoldUntil !== 'undefined' && mapTitleHoldUntil > Date.now(); }catch(e){ return false; } };
function setSeason(id, o){
  o = o || {}; const host = o.host || layoutEl(); if(!host || !doc) return null;
  css();
  const canvas = o.canvas || canvasOf(host), mapId = typeof id === 'object' && id ? id.id : id;
  const k = isDark(canvas) ? 'deep' : seasonOf(mapId), was = S.kind, m = mode();
  S.kind = k;
  const changing = !!was && was !== k && !o.instant && mode(true) !== 'off' && m !== 'calm' && m !== 'off' && !!G();
  if(!changing) veilSet(host, k);
  const amb = mountAmb(host, k, count(k, m, halveFor(host, mapId, k)), changing);
  if(!changing) return k;
  const own = !o.tl, tl = o.tl || G().timeline(), at = o.at || 0, T = o.T || FADE_MS / 1000;
  change(tl, host, was, k, o.dir || 'right', at, T);
  if(amb && amb.fresh) tl.call(()=> amb.el.classList.remove('is-out'), null, at + T * .45);
  if(own) runBeat(tl);
  return k;
}
function travel(a, b, o){
  o = o || {}; const host = o.host || layoutEl(); if(!host || !doc) return null;
  const A = a && typeof a === 'object' ? a.id : a, B = b && typeof b === 'object' ? b.id : b;
  const canvas = o.canvas || canvasOf(host), m = mode(true);
  if(m === 'off' || m === 'calm' || !G()) return setSeason(B, Object.assign({}, o, {host, canvas, instant: true}));
  finishBeat(); css();
  const plan = o.plan || route(A, B), tl = G().timeline();
  const walked = plan.kind === 'road' && !titleDue() && road(tl, host, canvas, plan.dir);
  const k = setSeason(B, Object.assign({}, o, {host, canvas, dir: plan.dir, tl, at: walked ? .2 : 0, T: walked ? (BEAT_MS / 1000 - .2) : FADE_MS / 1000}));
  if(tl.duration() > 0) runBeat(tl); else tl.kill();
  return k;
}
function arrive(map, host, canvas){
  const id = map && typeof map === 'object' ? map.id : map; host = host || layoutEl(); if(!id || !host || !doc) return null;
  const prev = S.map; S.map = id;
  const moved = prev && prev !== id && !host.querySelector(':scope > .map-veil') && !doc.body.classList.contains('cq-opening');
  if(moved && root.BramblewoodWorld.travelBeat) return travel(prev, id, {host, canvas});
  return setSeason(id, {host, canvas, instant: !moved});
}
function stop(){ finishBeat(); dropAmb(false); S.kind = null; S.map = null; }
root.BramblewoodWorld = {arrive, travel, setSeason, seasonOf, stop, travelBeat: false, KINDS, MAP_SEASON, BIOME_SEASON, BEAT_MS, FADE_MS,
  _lanes: lanes, _kf: kfText, _css: ()=> CSS, _count: count, _route: route, _mode: mode, _state: S};
if(typeof module !== 'undefined' && module.exports) module.exports = root.BramblewoodWorld;
})(typeof window !== 'undefined' ? window : globalThis);
(function(root, factory){ if(typeof module === 'object' && module.exports){ let om = {}; try{ om = require('../canonical/card-obtain-maps.json').maps || {}; }catch(e){} module.exports = factory(require('../bramblewood-budget.js'), om); }
  else root.SkillCosts = factory(root.BramblewoodBudget, typeof SC_OBTAIN_MAPS !== 'undefined' ? SC_OBTAIN_MAPS : (root.SC_OBTAIN_MAPS || {})); })(typeof self !== 'undefined' ? self : this, function(BB, OBTAIN){
  'use strict';
  const LADDER = BB.LADDER;
  const SHIELD_ROW = {all: 'allies', beside: 'adjacent', around: 'surrounding'};
  function groupPriced(t){ if(!t || t.who !== 'ally') return t;
    if(t.do === 'shield' && SHIELD_ROW[t.sub]) return {on: t.on, do: 'grantShield', [SHIELD_ROW[t.sub]]: t.amount, once: t.once};
    if(t.do === 'buff' && t.sub === 'all') return Object.assign({}, t, {do: 'buffAll', sub: undefined});
    return t; }
  const r2 = v=> Math.round(v * 100) / 100;
  const COWER_ARMOR_UPTIME = 0.4;
  const ONE_SHOT = ['onSpawn', 'onDeath', 'onReady', 'onPlay'  ];
  const numOf = v=> typeof v === 'number' ? v : (Array.isArray(v) ? v.reduce((a, b)=> a + (+b || 0), 0) : 0);
  function levelOf(d){ const k = d.source && d.source.kind, qs = k === 'quest' || k === 'errand' || k === 'base';
    return (d.faction || d.id === 'wandering-traveller') ? 1 : ((d.basic || d.rarity === 'starter' || d.tutorial || d.quest || qs) ? 0 : 1); }
  function rankOf(d){ return BB.rankOf(d && d.rarity); }
  const ritualPts = BB.ritualPts;
  function make(table, opts){
    const by = kind=>{ const m = {}; (table[kind] || []).forEach(x=> m[x.id] = x); return m; };
    const SK = by('skills'), TR = by('triggers'), AC = by('actions'), MO = by('modifiers');
    const ALIAS = table.aliases || {}, SH = table.shorthands || {}, B = table.budget || {}, HALF = table.halfMiss || [];
    const ZL = table.zoneLife || null;
    const ZH = table.zeitHome || {};
    const LH = table.lumberHome || {};
    const LHK = new Set([...(BB.LUMBER_MAKER_KEYS || []), ...((table.lumberHomeKeys && table.lumberHomeKeys.keys) || [])]);
    const mod = (id, d)=> MO[id] && typeof MO[id].value === 'number' ? MO[id].value : d;
    const actEntries = {}; (table.actions || []).forEach(a=>{ const base = a.id.split('.')[0]; (actEntries[base] = actEntries[base] || []).push(a); });
    function skillCost(id, v){
      const e = SK[id]; if(!e) return null;
      const n = numOf(v), val = +e.value || 0;
      if(e.logic === 'zeit') return r2(val * (/Hp$/.test(id) ? n : g('attackWeight', (BB.DEFAULTS && BB.DEFAULTS.attackWeight) || 2) * (v === true ? 1 : n)));
      if(e.logic === 'shock') return id === 'shockBolt' ? r2((skillCost('arrow', v) || 0) + BB.shockBoltShockS(0) + (Number(e.arc) || 0)  ) : BB.shockS(v, 0);
      if(id === 'cower' && typeof v === 'number' && v > 0) return r2(val + (skillCost('armor', v) || 0) * COWER_ARMOR_UPTIME);
      if(e.perN != null && typeof v === 'number' && v > 0) return r2(+e.perN * v);
      if(e.scale === 'n'){ const N = Math.max(1, v === true && e.payDefault ? e.payDefault : n); return e.pow != null ? r2(val * Math.pow(N, +e.pow)) : val * N; }
      if(e.scale === 'half') return val * (1 + (n > 1 ? Math.floor(n / 2) : 0));
      if(e.scale === 'mult') return 0;
      if(e.plus && v !== true && n > 0){ const x = skillCost(e.plus, n); return val + (x || 0); }
      return val;
    }
    function actionValue(t, card){
      t = groupPriced(t); let id = ALIAS[t.do] || t.do; if(id === 'exile' && (!t.who || t.who === 'self')) id = 'exileSelf';
      const list = actEntries[id]; if(!list) return {value:1, missing:'action:' + t.do};
      const fields = list.map(a=> a.per).filter(Boolean), has = f=> t[f] != null && t[f] !== '';
      let v = 0;
      list.forEach(a=>{ let x = 1;
        if(a.per){ const raw = t[a.per]; x = raw === 'attack' ? (card && card.attack || 0) : has(a.per) ? (+raw || 0) : (fields.some(f=> f !== a.per && has(f)) ? 0 : 1); }
        v += (+a.value || 0) * x; });
      if(t.who && t.who !== 'self' && t.sub !== 'all' && (t.targets | 0) > 1) v *= Math.min(8, t.targets | 0);
      if(id === 'spawnCard' && t.defId) v *= tokenGrowth(t.defId, card && card.formLevel);
      if(id === 'muster') v *= (t.who === 'enemy' ? mod('musterFoe', -0.42) : 1) * Math.pow(mod('musterFit', 0.65), Object.values(t.fit || {}).filter(x=> !/^>=/.test(x)).length);
      if(t.sub === 'all') v *= mod('subAll', 2);
      if(['arrow', 'missile', 'damage'].includes(id) && t.times > 1) v *= Math.min(8, t.times | 0);
      if(t.everyone) v *= mod('everyone', 1);
      if(t.bramble && (BB.EN6_BRAMBLE_ACTIONS || []).includes(id) && t.sub !== 'all') v *= mod('bramble', BB.EN6_BRAMBLE_MULT || 0.9);
      if((t.withPoison || t.withBleed) && (BB.EN7_TIP_ACTIONS || []).includes(id) && t.sub !== 'all'){ const ce = (card && card.effects) || {}, tip = mod('tip', BB.EN7_TIP_MULT || 0.9);
        if(t.withPoison && actEntries.poison) v += tip * (+actEntries.poison[0].value || 0) * Math.max(1, numOf(ce.poison));
        if(t.withBleed && actEntries.bleed) v += tip * (+actEntries.bleed[0].value || 0) * Math.max(1, numOf(ce.bleed)); }
      return {value:v, missing:null};
    }
    let tokDefs = null;
    function tokenDefOf(id){ if(opts && opts.tokenDef) return opts.tokenDef(id) || null;
      if(tokDefs == null){ tokDefs = {}; try{ if(typeof require === 'function') require('../canonical/cards.json').forEach(d=>{ if(d && d.levelBonus) tokDefs[d.id] = d; }); }catch(e){} }
      return tokDefs[id] || null; }
    function tokenGrowth(id, L){ const d = L > 1 && tokenDefOf(id); if(!d || !d.levelBonus || d.attack == null) return 1;
      const b = BB.levelBonusAt(d, Math.min(10, L), d.baseLevel != null ? +d.baseLevel : 1  ), aw = g('attackWeight', 3), p0 = aw * (+d.attack || 0) + (+d.health || 0);
      return b && p0 > 0 ? r2((p0 + aw * b.attack + b.health) / p0) : 1; }
    function triggerWeight(t){
      const e = TR[t.on]; if(!e) return {w:1, missing:'trigger:' + t.on};
      let w = +e.value || 0;
      if(t.on === 'perTurn' && t.every > 1) w *= t.every == 2 ? mod('every2', 0.5) : 1 / t.every;
      if(t.once && !ONE_SHOT.includes(t.on)) w = Math.min(w, mod('onceCap', 1));
      return {w, missing:null};
    }
    const PAIRS = table.pairs || {};
    function pairMult(t){ t = groupPriced(t); const p = PAIRS[t.on + '>' + (ALIAS[t.do] || t.do)]; return p && typeof p.mult === 'number' ? p.mult : 1; }
    function triggerCost(t, card){ const a = triggerWeight(t), b = actionValue(t, card), pm = pairMult(t);
      return {cost:r2(a.w * b.value * pm), weight:r2(a.w * pm), value:r2(b.value), missing:[a.missing, b.missing].filter(Boolean)}; }
    function cardS(effects, card){
      const own = !!card && effects === card.effects;
      if(BB.XP) effects = BB.XP(effects);
      const parts = [], missing = []; let S = 0;
      const home = card && card.id && ZH[String(card.id).split('@')[0]] || null;
      const lm = BB.lumberHomeMult && card && card.id ? BB.lumberHomeMult(LH[String(card.id).split('@')[0]]) : 1;
      Object.entries(effects || {}).forEach(([k, v])=>{
        if(k === 'triggers'){ (Array.isArray(v) ? v : []).forEach(t=>{ if(!t) return; const c = triggerCost(t, card); missing.push(...c.missing); const lg = BB.lumberGainS ? BB.lumberGainS(skillCost('onReadyGold', 1), t) : null  , c0 = lg != null ? lg : c.cost; const x = lm !== 1 && BB.isLumberTrigger && BB.isLumberTrigger(t) ? r2(c0 * lm) : c0; S += x; parts.push(['trigger', t.on + ' → ' + t.do, x, (lg != null ? 'onReadyGold x ' + (Math.max(1, +t.amount || 1)) + '^' + BB.LUMBER_GAIN_POW : c.weight + ' × ' + c.value) + (x !== c0 ? ' x' + lm + ' at home (BAL12)' : '')]); }); return; }
        if(k === 'arrowCount'){ const one = effects.arrow != null ? {arrow: effects.arrow} : effects.archer != null ? {archer: effects.archer} : null, c = one ? r2(cardS(one, null).S * (Math.min(8, Math.max(1, Math.round(+v || 1))) - 1)) : 0;
          S += c; parts.push(['skill', k, c, 'its arrow, once more each']); return; }
        if(k === 'carrion' && effects.carrionDo && typeof effects.carrionDo === 'object'){ parts.push(['skill', k, 0, 'its braces carry the cost']); return; }
        if(k === 'carrionDo' && v && typeof v === 'object'){ const t = Object.assign({}, v, {on: 'onAnyDeath'}), act = ALIAS[t.do] || t.do, w = triggerWeight(t), a = actionValue(t, card);
          const sh = PAIRS['onAnyDeath>' + act] ? null : Object.values(SH).find(s=> s.trigger === 'onAnyDeath' && s.action === act && typeof s.mult === 'number'), m = sh ? sh.mult : pairMult(t), c = r2(w.w * a.value * m);
          if(w.missing) missing.push(w.missing); if(a.missing) missing.push(a.missing); S += c; parts.push(['trigger', k, c, 'On Any Death ' + w.w + ' × ' + r2(a.value) + (m !== 1 ? ' × ' + m : '')]); return; }
        { const ml = BB.meldS ? BB.meldS(k, v, inner=>{ const r = cardS(inner, card); missing.push(...r.missing); return r.S; }) : null;
          if(ml){ S += ml.S; parts.push(['context', k, ml.S, ml.mult + ' × ' + ml.inner]); return; } }
        { const th = BB.thrS ? BB.thrS(k, v, effects, inner=>{ const r = cardS(inner, card); missing.push(...r.missing); return r.S; }) : null;
          if(th){ S += th.S; parts.push(['context', k, th.S, th.mult + ' × ' + th.inner]); return; } }
        { const zs = BB.zeitS ? BB.zeitS(k, effects, home) : null;
          if(zs){ let c = zs.S; const sightKey = k === 'nocturnal' || (k === 'nocturnalHp' && !effects.nocturnal);
            if(sightKey && !effects.darksight && BB.ZEIT_DARK_SHARE) c = r2(c + BB.ZEIT_DARK_SHARE * (skillCost('darksight', true) || 0));
            S += c; parts.push(['context', k, c, zs.mult ? zs.mult + ' × ' + zs.inner + (c !== zs.S ? ' + dark sight' : '') : (c ? 'dark sight' : 'beside its flag or braces')]); return; } }
        if(k === 'shock' && SK.shock && SK.shock.logic === 'shock'){ const c = BB.shockS(v, card && card.attack); S += c; parts.push(['skill', k, c, '4-round rule']); return; }
        if(k === 'shockBolt' && SK.shockBolt && SK.shockBolt.logic === 'shock'){ const c = r2((skillCost('arrow', v) || 0) + BB.shockBoltShockS(card && card.attack) + (Number(SK.shockBolt.arc) || 0)  ); S += c; parts.push(['skill', k, c, 'Arrow ' + numOf(v) + ' + Shock' + (SK.shockBolt.arc ? ' + arc' : '')]); return; }
        if(BB.contextFlagCovered && BB.contextFlagCovered(k, effects)){ parts.push(['skill', k, 0, 'its braces carry the cost']); return; }
        { const cx = BB.contextS ? BB.contextS(k, v, inner=>{ const r = cardS(inner, card); missing.push(...r.missing); return r.S; }, BB.zeitGrantMult ? BB.zeitGrantMult(k, home) : undefined  ) : null;
          if(cx){ S += cx.S; parts.push(['context', k, cx.S, cx.mult + ' × ' + cx.inner]); return; } }
        if(SH[k]){ const sh = SH[k], N = numOf(v) || 1, w = triggerWeight({on:sh.trigger}), a = actionValue(sh.both ? {do:sh.action, amount:N, amount2:N} : sh.field ? {do:sh.action, [sh.field]:N} : {do:sh.action, amount:N}, card)  , c = r2(w.w * a.value * (typeof sh.mult === 'number' ? sh.mult : 1));
          if(w.missing) missing.push(w.missing); if(a.missing) missing.push(a.missing); S += c; parts.push(['shorthand', k, c, w.w + ' × ' + r2(a.value)]); return; }
        if(BB.EN6_BRAMBLE_SHOTS && BB.EN6_BRAMBLE_SHOTS[k]){ const base = BB.EN6_BRAMBLE_SHOTS[k], sc = v && effects[base] ? (skillCost(base, effects[base]) || 0) : 0, c = r2((mod('bramble', BB.EN6_BRAMBLE_MULT || 0.9) - 1) * sc); S += c; parts.push(['skill', k, c, 'x' + mod('bramble', 0.9) + ' of ' + base]); return; }
        if(BB.EN7_TIP_SHOTS && BB.EN7_TIP_SHOTS[k]){ const [base, st] = BB.EN7_TIP_SHOTS[k], c = v && effects[base] ? r2(mod('tip', BB.EN7_TIP_MULT || 0.9) * (skillCost(st, Math.max(1, numOf(effects[st]))) || 0)) : 0; S += c; parts.push(['skill', k, c, 'x' + mod('tip', 0.9) + ' of ' + st]); return; }
        if((k === 'resist' || k === 'weakness' || k === 'immune') && Array.isArray(v) && v.some(x=> typeof x === 'string' && x.indexOf('status:') === 0)){
          const STR = table.statusResist || {}, col = k === 'immune' ? 'immune' : k === 'resist' ? 'resist' : 'weak';
          const st = v.filter(x=> typeof x === 'string' && x.indexOf('status:') === 0), rest = v.filter(x=> !st.includes(x));
          let c = 0; st.forEach(x=>{ const row = STR[x.slice(7)]; if(row && typeof row[col] === 'number') c += row[col]; else missing.push('status:' + x.slice(7)); });
          if(rest.length){ let b = skillCost(k, rest); if(b == null){ const f = opts && opts.fallback ? opts.fallback(k, rest) : null; b = typeof f === 'number' ? f : 1; } c += b; }
          c = r2(c); S += c; parts.push(['skill', k, c, st.length + ' status entr' + (st.length === 1 ? 'y' : 'ies') + ' (ENG36)']); return; }
        if(k === 'shieldArmor'){ const M = Math.max(0, numOf(v)), N = effects.shield ? (effects.shield === true ? 1 : Math.max(0, numOf(effects.shield))) : 0;
          const share = N > 0 && M > 0 ? Math.min(1, N / Math.max(1, 3 - M) / 4) : 0, c = r2(share * (skillCost('armor', M) || 0)); S += c; parts.push(['skill', k, c, 'Armor ' + M + ' x ' + r2(share) + ' (while its Shield lasts)']); return; }
        if(k === 'shellWhen'){ const m = SK.shellWhen && +SK.shellWhen.afterAttackMult || 0, c = v === 'afterAttack' && effects.shell ? r2(m * (skillCost('shell', effects.shell) || 0)) : 0; S += c; parts.push(['skill', k, c, v === 'afterAttack' ? 'x' + m + ' of shell (after attacking)' : 'default']); return; }
        if((k === 'swarmN' && effects.swarm) || (k === 'swarm' && v && v.n > 1)){ const N = Math.max(1, k === 'swarmN' ? numOf(v) : +v.n), one = skillCost('swarm', true) || 0, c = r2(one * (Math.pow(N, (SK.swarm && +SK.swarm.nPow) || 1) - (k === 'swarmN' ? 1 : 0))); S += c; parts.push(['skill', k, c, 'Swarm x ' + N]); return; }
        if(ZL && /^zone[A-Z]\w*Life$/.test(k)){ const z = k.slice(0, -4), m = v === 'once' ? ZL.once : v === 'fight' ? ZL.fight : Math.min(ZL.fight, (numOf(v) || 3) / 3), c = effects[z] ? r2((m - 1) * (skillCost(z, effects[z]) || 0)) : 0;
          S += c; parts.push(['skill', k, c, 'x' + r2(m) + ' of ' + z]); return; }
        if(k === 'diveUses'){ const c = effects.dive ? r2(Math.max(0, numOf(v) - 1) * (skillCost('dive', effects.dive) || 0)) : 0; S += c; parts.push(['skill', k, c, 'extra dives']); return; }
        if(BB.zeroFree && BB.zeroFree(k, v)){ parts.push(['skill', k, 0, 'v 0: its parameters carry it (ENG40)']); return; }
        { const hs = BB.hoardS && SK.hoard ? BB.hoardS(k, v, effects, skillCost('hoard', 1)) : null; if(hs){ S += hs.S; parts.push(['skill', k, hs.S, 'x' + hs.mult + ' (' + hs.res + ', ENG40)']); return; } }
        if(k === 'onDeathSpawn' && v && v.defId && card && card.formLevel > 1){ const gr = tokenGrowth(v.defId, card.formLevel), c0 = skillCost(k, v); if(gr !== 1 && c0 != null){ const c = r2(c0 * gr); S += c; parts.push(['skill', k, c, 'x' + gr + ' (the token at Level ' + card.formLevel + ', LVL11)']); return; } }
        if(SK[k] && SK[k].byValue && SK[k].byValue[v] != null){ const c = +SK[k].byValue[v]; S += c; parts.push(['skill', k, c, String(v)]); return; }
        let c = skillCost(k, v); if(c == null && BB.SPL && BB.SPL.aliasOf && BB.SPL.aliasOf(k)) c = 0;
        if(c == null){ missing.push('skill:' + k); const f = opts && opts.fallback ? opts.fallback(k, v) : null; c = typeof f === 'number' ? f : 1 + (numOf(v) > 1 ? Math.floor(numOf(v) / 2) : 0); }
        if(lm !== 1 && LHK.has(k) && (!effects.deliveryRes || effects.deliveryRes === 'lumber' || (BB.LUMBER_MAKER_KEYS || []).includes(k))){ c = r2(c * lm); S += c; parts.push(['skill', k, c, 'x' + lm + ' at home (BAL12)']); return; }
        { const zm = BB.zeitDrawbackMult ? BB.zeitDrawbackMult(k, home) : 1; if(zm !== 1){ c = r2(c * zm); S += c; parts.push(['skill', k, c, 'x' + zm + ' at home (BAL11)']); return; } }
        S += c; parts.push(['skill', k, c, '']);
      });
      if(BB.EN7_EXTRA_HIT){ Object.keys(BB.EN7_EXTRA_HIT).forEach(x=>{ if(!effects || !effects[x]) return; let st = 0;
        (BB.EN7_EXTRA_HIT_KEYS || []).forEach(q=>{ if(effects[q]) st += skillCost(q, effects[q]) || 0; });
        if(st > 0){ const c = r2(BB.EN7_EXTRA_HIT[x] * st); S += c; parts.push(['combo', x + '+status', c, BB.EN7_EXTRA_HIT[x] + ' x ' + r2(st)]); } }); }
      if(own && BB.dmgTypeS){ const c = BB.dmgTypeS(card); if(c){ S += c; parts.push(['damage', card.dmgType, c, 'its hits deal ' + card.dmgType]); } }
      if(effects && effects.slow && S > 0 && BB.slowSMultOf){ const sm = BB.slowSMultOf(effects, SK.slow); if(sm !== 1){ const c = r2(S * sm - S); S += c; parts.push(['modifier', 'slow', c, 'x' + sm + ' of ' + r2(S - c)]); } }
      return {S:r2(S), parts, missing};
    }
    const g = (k, d)=> B[k] == null ? d : B[k];
    const withMap = d=> d && d.obtainMap == null && OBTAIN && OBTAIN[d.id] != null ? Object.assign({}, d, {obtainMap: OBTAIN[d.id]}) : d;
    function budgetBase(d){ return BB.baseOf(withMap(d), B); }
    const PARAMS = [...new Set((table.skills || []).filter(s=> /parameter of/.test((s.note || '') + ' ' + (s.measuredWhy || ''))).map(s=> s.id).concat(BB.PARAMS || []))];
    function budgetMult(d, lv){ if(BB.budgetDef && d) d = BB.budgetDef(d, lv == null ? 1 : lv); return BB.nMultOf ? BB.nMultOf((d && d.effects) || {}, B, PARAMS.length ? PARAMS : null) : 1; }
    function budgetN(d, lv){ return r2(BB.nAt(budgetBase(d), lv == null ? levelOf(d) : lv, B) * budgetMult(d, lv)); }
    function budgetV3N(d, lv){ return r2(BB.baseOf(d, Object.assign({}, B, {perMap: 0})) + g('perLevel', 2) * (lv == null ? levelOf(d) : lv)); }
    function budgetV4N(d, lv){ return BB.nV4(BB.baseOf(d, Object.assign({}, B, {perMap: 0})), lv == null ? levelOf(d) : lv); }
    function obtainMapOf(d){ const x = withMap(d); return +(x && x.obtainMap) || 0; }
    function budget(d, opts){
      if(BB.SPL && d) d = BB.SPL.expandDef(d);
      if(BB.budgetDef && d) d = BB.budgetDef(d, opts && opts.level != null ? opts.level : 1);
      const e = d.effects || {}, N = opts && opts.N != null ? opts.N : budgetN(d, opts && opts.level), s = cardS(e, d); let m = 1; HALF.forEach(h=>{ if(e[h]) m *= (BB.missMultFor ? BB.missMultFor(h, Object.assign({missMult: g('missMult', 1.5)}, B)) : g('missMult', 1.5)); });
      if(BB.canopyMultOf) m *= BB.canopyMultOf(e, B);
      const A = (e.archer && !(Number(e.archer) < 0)) ? 0 : (d.attack || 0) * (e.hibernate && BB.EN6_HIBERNATE_UPTIME ? 1 - BB.EN6_HIBERNATE_UPTIME : 1), H = d.health || 0, N2 = r2((BB.cap2Limit ? BB.cap2Limit(N, B) : (N / 3) * (N / 3) * 2) * (BB.tempoCap2Mult ? BB.tempoCap2Mult(d, B) : 1));
      const sc = BB.capScores(A, H, s.S, e, B, {m}), x1 = sc.x1, x2 = sc.x2;
      return {N, S:s.S, x1, x2, N2, ok: x1 <= N && x2 <= N2, wellUnder: x1 <= N && x2 <= N2 && x1 <= N * 0.6, m, f: sc.f, parts:s.parts, missing:s.missing};
    }
    function formAt(d, L, from){ from = from == null ? levelOf(d) : from; let A = d.attack, H = d.health;
      if(L > from && (A != null || H != null)){ const row = BB.forgeCurve(withMap(d), from, L).rows[L]; if(row){ A = row.attack; H = row.health; } }
      else if(L < from){ const r = v=> v == null ? v : Math.max(v > 0 ? 1 : 0, Math.round(v * 0.85)); A = r(A); H = r(H); }
      return Object.assign({}, d, {attack: A, health: H, effects: BB.levelEffectsAt(d, L, null, from), levelSkills: undefined, levelBonus: undefined, formLevel: L  }); }
    function budgetAt(d, L, from){ return budget(formAt(d, L, from), {level: L}); }
    return {skillCost, actionValue, triggerWeight, triggerCost, cardS, budgetBase, budgetN, budgetMult, budgetV3N, budgetV4N, obtainMapOf, budget, formAt, budgetAt};
  }
  const LEGACY = {penance:'-v', bloodTithe:'-v', flying:0, evasive:0, swift:0, shadow:0, blind:0, bounty:0, quick:2, helmet:2, darksight:1, swimmer:1, diurnal:1, nocturnal:1, crepuscular:1, tide:1, molting:1, dynamite:0, leader:0, armor:'v', poison:'v', thorns:'v', heal:'v', regen:'v', rebuild:'v', creative:0, bleed:'v', snipe:'v', arrows:'v', crabClaws:0, relic:2};
  const LEGACY_PAY = {penance:3, bloodTithe:2};
  function legacyS(effects){ let S = 0; Object.entries(effects || {}).forEach(([k, v])=>{ const rule = LEGACY[k], num = numOf(v);
    if(rule === 'v') S += Math.max(1, num); else if(rule === '-v') S -= Math.max(1, v === true ? (LEGACY_PAY[k] || 1) : num); else if(typeof rule === 'number') S += rule; else S += 1 + (num > 1 ? Math.floor(num / 2) : 0); });
    return S; }
  const measured = c=> !c.token && !c.test && !c.hallOfFame && !c.baseId && !c.field;
  return {make, groupPriced, legacyS, levelOf, rankOf, ritualPts, measured, LADDER};
});
}
__bwLateIn.screens=1;
