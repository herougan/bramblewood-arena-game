(function(){
'use strict';
const W = window, G = ()=> W.gsap, ORDER = ['none', 'low', 'med', 'high'];
const CUT_LEAD = 1, CUT_SPEED = 1.6;
const rnd = (a, b)=> a + Math.random() * (b - a), pick = a=> a[Math.floor(Math.random() * a.length)];
const ACTIVE = new Map();
const SND = (()=>{
  let nb = null;
  const A = ()=>{ try{ const k = W.SoundKit; if(!k || !k.audioContext) return null; const v = k.getSfxVolume ? k.getSfxVolume() : 1; if(v <= 0) return null;
    const c = k.audioContext(); if(!c) return null; if(c.state === 'suspended' && c.resume) c.resume(); return {c, v, out: (k.dest && k.dest('fx')) || c.destination}; }catch(e){ return null; } };
  const env = (a, g, t, att, dur, peak)=>{ g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(Math.max(0.0002, peak * a.v), t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); };
  const osc = (a, f0, f1, dur, type, peak, delay, att)=>{ const t = a.c.currentTime + (delay || 0), o = a.c.createOscillator(), g = a.c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur); env(a, g, t, att || .01, dur, peak);
    o.connect(g); g.connect(a.out); o.start(t); o.stop(t + dur + .05); return o; };
  const nz = (a, dur, peak, f0, f1, type, delay, att, q)=>{ const c = a.c, t = c.currentTime + (delay || 0);
    if(!nb || nb.sampleRate !== c.sampleRate){ nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = nb.getChannelData(0); for(let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = nb; s.loop = true; f.type = type || 'lowpass'; f.Q.value = q || .8;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); env(a, g, t, att || .01, dur, peak);
    s.connect(f); f.connect(g); g.connect(a.out); s.start(t); s.stop(t + dur + .05); };
  const wrap = fn=> (...args)=>{ try{ const a = A(); if(a) fn(a, ...args); }catch(e){} };
  return {
    rumble: wrap((a, d = 2, g = .22)=>{ nz(a, d, g, 140, 70, 'lowpass', 0, d * .45); osc(a, 46, 34, d, 'sine', g * .8, 0, d * .4); }),
    boom: wrap(a=>{ osc(a, 130, 26, .95, 'sine', .55); nz(a, .8, .45, 1200, 90, 'lowpass', 0, .005); osc(a, 60, 20, 1.3, 'triangle', .3); }),
    thunder: wrap(a=>{ nz(a, 1.7, .5, 700, 60, 'lowpass', 0, .09); osc(a, 58, 28, 1.6, 'sine', .35, 0, .08); }),
    whoosh: wrap((a, d = .6)=>{ nz(a, d, .26, 300, 2400, 'bandpass', 0, d * .75, 1.2); }),
    crack: wrap(a=>{ nz(a, .2, .4, 2400, 700, 'highpass', 0, .002); osc(a, 220, 60, .12, 'square', .12); }),
    chime: wrap((a, fs = [523, 659, 784, 1047])=>{ fs.forEach((f, i)=>{ osc(a, f, f, 1.5, 'sine', .11, i * .1, .015); osc(a, f * 2, f * 2, .9, 'sine', .035, i * .1, .015); }); }),
    drone: wrap((a, d = 2.2)=>{ osc(a, 82, 82, d, 'triangle', .1, 0, d * .6); osc(a, 83.2, 83.2, d, 'triangle', .1, 0, d * .6); osc(a, 123, 123, d, 'sine', .05, 0, d * .6); }),
    buzz: wrap((a, d = 2)=>{ const o = osc(a, 150, 150, d, 'sawtooth', .07, 0, d * .4), l = a.c.createOscillator(), lg = a.c.createGain(); l.frequency.value = 27; lg.gain.value = 22;
      l.connect(lg); lg.connect(o.frequency); l.start(); l.stop(a.c.currentTime + d + .1); nz(a, d, .06, 2400, 2800, 'bandpass', 0, d * .4, 4); }),
    wind: wrap((a, d = 2.2)=>{ nz(a, d, .24, 380, 950, 'bandpass', 0, d * .55, .7); }),
    rain: wrap((a, d = 3)=>{ nz(a, d, .07, 3800, 3600, 'highpass', 0, .7); }),
    slam: wrap(a=>{ nz(a, .95, .5, 2600, 200, 'lowpass', 0, .01); osc(a, 95, 30, .8, 'sine', .45); }),
    roar: wrap((a, d = 2)=>{ nz(a, d, .26, 800, 280, 'lowpass', 0, d * .5, .6); osc(a, 70, 52, d, 'sawtooth', .05, 0, d * .5); }),
    hooves: wrap((a, n = 12)=>{ for(let i = 0; i < n; i++) osc(a, 88, 40, .12, 'sine', .14 + i * .012, i * (.2 - i * .008), .004); }),
  };
})();
function css(){
  if(document.getElementById('cn-style')) return;
  const s = document.createElement('style'); s.id = 'cn-style';
  s.textContent = '.cn-root{position:absolute;inset:0;overflow:hidden;pointer-events:auto;z-index:50;border-radius:inherit;contain:layout paint;touch-action:manipulation}'
    + '.cn-l{position:absolute;inset:0;pointer-events:none;will-change:opacity}.cn-e{position:absolute;pointer-events:none}'
    + '.cn-cv{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.cn-top{position:absolute;inset:0;pointer-events:none}';
  document.head.appendChild(s);
}
const levelOf = o=>{ if(o && o.level && ORDER.includes(o.level)) return o.level;
  try{ if(typeof W.fxLevel === 'function') return W.fxLevel(); }catch(e){} const d = document.documentElement.dataset.fx; return ORDER.includes(d) ? d : 'high'; };
const reducedOf = o=> (o && o.reduced != null) ? !!o.reduced : !!(W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
function run(name, host, opts, build){
  opts = opts || {}; const g = G();
  host = host || document.getElementById('battlefieldEl') || document.body;
  const prev = ACTIVE.get(host); if(prev) prev.stop();
  let resolve; const promise = new Promise(r=> resolve = r);
  if(!g || !host){ resolve(); return promise; }
  css();
  const lvl = levelOf(opts), still = reducedOf(opts) || lvl === 'none', low = lvl === 'low', rich = !still && !low;
  const w = Math.max(120, host.clientWidth || host.offsetWidth || 390), h = Math.max(120, host.clientHeight || host.offsetHeight || 500);
  const U = Math.max(.7, Math.min(2, Math.sqrt(w * h) / 360));
  const posFix = getComputedStyle(host).position === 'static'; if(posFix) host.style.position = 'relative'; if(rich) host.style.willChange = 'translate';
  const root = document.createElement('div'); root.className = 'cn-root'; root.dataset.cine = name; root.setAttribute('aria-hidden', 'true');
  const top = document.createElement('div'); top.className = 'cn-top'; root.appendChild(top); host.appendChild(root);
  const tl = g.timeline({paused: true, onUpdate(){ if(!root.isConnected) end(); }, onComplete: ()=> end()});
  const P = []; let cv = null, cx = null, ck = 1, lastT = 0, ended = false, tickOn = false, skipped = false, impacted = false;
  const MAXP = rich ? 150 : 0;
  const impact = ()=>{ if(impacted) return; impacted = true; try{ if(opts.onImpact) opts.onImpact(); }catch(e){} };
  const mk = (cls, style, html)=>{ const d = document.createElement('div'); d.className = cls; d.style.cssText = style || ''; if(html) d.innerHTML = html; root.insertBefore(d, top); return d; };
  const add = o=>{ if(!o || P.length >= MAXP) return; P.push(Object.assign({x: 0, y: 0, vx: 0, vy: 0, gy: 0, drag: 0, life: 1, age: 0, s: 3, s1: null, a: 1, c: '255,255,255', k: 'dot', add: false, io: false, ph: Math.random() * 6.28}, o)); if(o.s1 == null) P[P.length - 1].s1 = P[P.length - 1].s; };
  const needCv = ()=>{ if(cv || !rich) return !!cv; cv = document.createElement('canvas'); cv.className = 'cn-cv'; ck = Math.min(W.devicePixelRatio || 1, 1.25);
    cv.width = Math.round(w * ck); cv.height = Math.round(h * ck); cx = cv.getContext('2d'); if(!cx){ cv = null; return false; } cx.setTransform(ck, 0, 0, ck, 0, 0); top.appendChild(cv);
    if(!tickOn){ tickOn = true; g.ticker.add(tick); } return true; };
  function tick(){
    if(ended) return; if(!root.isConnected){ end(); return; }
    const t = tl.time(); const dt = Math.min(.05, Math.max(0, t - lastT)); lastT = t;
    for(let i = P.length - 1; i >= 0; i--){ const p = P[i]; p.age += dt; if(p.age >= p.life){ P.splice(i, 1); continue; }
      if(p.upd) p.upd(p, dt); else { p.vy += p.gy * dt; if(p.drag){ const d = Math.max(0, 1 - p.drag * dt); p.vx *= d; p.vy *= d; } p.x += p.vx * dt; p.y += p.vy * dt; } }
    cx.clearRect(0, 0, w, h);
    let comp = '';
    for(const p of P){ const f = p.age / p.life, a = p.a * (p.io ? Math.sin(Math.PI * f) : 1 - f); if(a <= .01) continue; const sz = (p.s + (p.s1 - p.s) * f) * U;
      const c = p.add ? 'lighter' : 'source-over'; if(c !== comp){ cx.globalCompositeOperation = c; comp = c; }
      cx.globalAlpha = a;
      if(p.k === 'streak'){ cx.strokeStyle = 'rgb(' + p.c + ')'; cx.lineWidth = sz; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx * .028, p.y - p.vy * .028); cx.stroke(); }
      else if(p.k === 'wing'){ const fl = Math.sin(p.age * 38 + p.ph) * sz; cx.strokeStyle = 'rgb(' + p.c + ')'; cx.lineWidth = Math.max(1, sz * .45); cx.beginPath(); cx.moveTo(p.x - sz, p.y - fl); cx.lineTo(p.x, p.y); cx.lineTo(p.x + sz, p.y - fl); cx.stroke(); }
      else { cx.fillStyle = 'rgb(' + p.c + ')'; cx.beginPath(); cx.arc(p.x, p.y, sz, 0, 6.2832); cx.fill(); } }
    cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
  }
  const S = {g, w, h, U, tl, low, rich, host, root, P, add,
    L: (style, html)=> mk('cn-l', style, html),
    el: (style, html)=> mk('cn-e', style, html),
    set: (el, v)=> g.set(el, v),
    label: (n, at)=> tl.addLabel(n, at),
    cue: (n, at, ...args)=>{ if(!still) tl.call(()=> SND[n] && SND[n](...args), null, at); },
    flash(color, peak, down, at, up){ const d = document.createElement('div'); d.className = 'cn-l'; d.style.cssText = 'background:' + color + ';opacity:0'; top.appendChild(d);
      tl.to(d, {opacity: peak, duration: up || .05, ease: 'power1.out'}, at).to(d, {opacity: 0, duration: down, ease: 'power2.out'}, at + (up || .05)); return d; },
    ring(x, y, R, color, at, dur, bw){ const d = document.createElement('div'); d.className = 'cn-e'; d.style.cssText = 'left:0;top:0;width:' + 2 * R + 'px;height:' + 2 * R + 'px;border-radius:50%;border:' + (bw || 4) * U + 'px solid ' + color + ';box-sizing:border-box;opacity:0';
      root.insertBefore(d, top); g.set(d, {xPercent: -50, yPercent: -50, x, y, scale: .05});
      tl.to(d, {opacity: 1, duration: .04}, at).to(d, {scale: 1, duration: dur || .9, ease: 'power2.out'}, at).to(d, {opacity: 0, duration: (dur || .9) * .7, ease: 'power1.in'}, at + (dur || .9) * .3); return d; },
    shake(at, dur, a0, a1, ease){ if(!rich) return; const o = {a: a0 * U}; tl.to(o, {a: a1 * U, duration: dur, ease: ease || 'none', onUpdate(){ const a = o.a; host.style.translate = (Math.random() - .5) * 2 * a + 'px ' + (Math.random() - .5) * 1.4 * a + 'px'; }}, at);
      tl.call(()=>{ host.style.translate = ''; }, null, at + dur + .01); },
    burst(at, n, f){ if(!needCv()) return; tl.call(()=>{ for(let i = 0; i < n; i++) add(f(i, n)); }, null, at); },
    stream(at, dur, rate, f){ if(!needCv()) return; const st = {p: 0, acc: 0, last: 0};
      tl.to(st, {p: 1, duration: dur, ease: 'none', onUpdate(){ const t = this.time(), dt = Math.min(.08, t - st.last); st.last = t; if(dt <= 0) return;
        st.acc += (typeof rate === 'function' ? rate(st.p) : rate) * dt; while(st.acc >= 1){ st.acc--; add(f(0, st.p)); } }}, at); },
    end(at){ tl.to(root, {opacity: 0, duration: .35, ease: 'sine.in'}, at); tl.call(()=> end(), null, at + .36); tl.addLabel('end', at + .36);   },
    svg(style, inner){ return mk('cn-l', style, '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" style="position:absolute;inset:0;overflow:visible">' + inner + '</svg>'); },
  };
  function end(){
    if(ended) return; ended = true; ACTIVE.delete(host);
    try{ tl.kill(); g.killTweensOf(root); g.killTweensOf(root.querySelectorAll('*')); if(tickOn) g.ticker.remove(tick); }catch(e){}
    host.style.translate = ''; host.style.willChange = ''; if(posFix) host.style.position = '';
    root.removeEventListener('pointerdown', onTap); root.remove(); P.length = 0; cv = cx = null;
    impact(); try{ if(opts.onDone) opts.onDone(); }catch(e){}
    resolve();
  }
  function skip(){ if(ended) return; const at = tl.labels.after; if(still || at == null || tl.time() >= at){ end(); return; } skipped = true; P.length = 0; tl.seek('after'); impact(); tl.timeScale(Math.max(1, tl.timeScale())); }
  function onTap(e){ e.preventDefault(); e.stopPropagation(); skip(); }
  if(opts.passive) root.style.pointerEvents = 'none'; else root.addEventListener('pointerdown', onTap);
  promise.skip = skip; promise.stop = end; promise.timeline = tl; promise.root = root; promise.sim = ()=> P.length;
  ACTIVE.set(host, {stop: end});
  try{ build(S); }catch(err){ if(W.__fxDebug) console.warn('[cinematic] ' + name, err); end(); return promise; }
  if(tl.labels.climax != null) tl.call(impact, null, 'climax');
  const cut = !!opts.cut && !still && tl.labels.climax != null;
  tl.timeScale((opts.speed || 1) * (low ? 1.6 : 1) * (cut ? CUT_SPEED : 1)); root.dataset.cut = cut ? '1' : '';
  if(still){ const T = tl.labels.after != null ? tl.labels.after + .1 : tl.duration() * .6; tl.time(T, true); impact(); g.to(root, {opacity: 0, duration: .45, delay: 1.2, ease: 'sine.in', onComplete: end}); }
  else if(opts.paused){   }
  else if(cut){ tl.time(Math.max(0, tl.labels.climax - CUT_LEAD), true); tl.play(); } else tl.play(0);
  return promise;
}
function meteor(S){
  const {w, h, tl, g, U} = S, sx = w * .8, sy = h * .07, ix = w * .4, iy = h * .62, R = Math.max(24, w * .05), ang = Math.atan2(iy - sy, ix - sx) * 180 / Math.PI;
  const dark = S.L('background:#06051a;opacity:0'), vig = S.L('background:radial-gradient(ellipse at 50% 50%,rgba(0,0,0,0) 24%,rgba(3,1,12,.94) 100%);opacity:0;transform:scale(1.8)');
  const cw = w * .26, crater = S.el('left:0;top:0;width:' + cw + 'px;height:' + cw * .36 + 'px;opacity:0',
    '<i style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(ellipse,#1a0d08 30%,#3a1f12 62%,rgba(40,24,14,0) 72%)"></i><i class="hot" style="position:absolute;inset:6%;border-radius:50%;background:radial-gradient(ellipse,#fff3b8 0,#ffa43a 34%,#c4400e 62%,rgba(120,30,8,0) 74%);box-shadow:0 0 ' + 34 * U + 'px ' + 10 * U + 'px rgba(255,120,30,.55)"></i>');
  g.set(crater, {xPercent: -50, yPercent: -50, x: ix, y: iy + R * .25, scale: .15});
  const warm = S.el('left:0;top:0;width:' + w * 1.7 + 'px;height:' + w * 1.7 + 'px;border-radius:50%;background:radial-gradient(circle,rgba(255,206,120,.9),rgba(255,120,36,.32) 36%,rgba(255,90,20,0) 66%);opacity:0');
  g.set(warm, {xPercent: -50, yPercent: -50, x: sx, y: sy});
  const mover = S.el('left:0;top:0;width:0;height:0;opacity:0',
    '<i class="t" style="position:absolute;left:' + -h * .55 + 'px;top:' + -R * .42 + 'px;width:' + h * .55 + 'px;height:' + R * .84 + 'px;border-radius:60% 0 0 60%;background:linear-gradient(to left,rgba(255,236,176,.95),rgba(255,126,34,.55) 34%,rgba(255,60,10,0));transform-origin:100% 50%"></i>'
    + '<i class="b" style="position:absolute;left:' + -R + 'px;top:' + -R + 'px;width:' + 2 * R + 'px;height:' + 2 * R + 'px;border-radius:50%;background:radial-gradient(circle,#fff 0 22%,#ffe9a8 34%,#ff9a2e 58%,rgba(255,70,10,0) 72%);box-shadow:0 0 ' + R + 'px rgba(255,140,40,.7)"></i>');
  const tail = mover.querySelector('.t'), ball = mover.querySelector('.b');
  g.set(mover, {x: sx, y: sy, rotation: ang, scale: .14}); g.set(tail, {scaleX: 0});
  tl.to(mover, {opacity: 1, duration: .9, ease: 'sine.out'}, .25).to(ball, {opacity: .55, duration: .16, repeat: 5, yoyo: true, ease: 'sine.inOut'}, .9);
  tl.to(dark, {opacity: .42, duration: 1.5, ease: 'sine.inOut'}, .35);
  tl.to(mover, {scale: .32, x: sx - (sx - ix) * .1, y: sy + (iy - sy) * .1, duration: 2.2, ease: 'sine.inOut'}, .9).to(warm, {x: sx - (sx - ix) * .1, y: sy + (iy - sy) * .1, duration: 2.2, ease: 'sine.inOut'}, .9);
  tl.to(dark, {opacity: .76, duration: 1.8, ease: 'sine.in'}, 1.3).to(vig, {opacity: 1, scale: 1, duration: 2.0, ease: 'sine.inOut'}, 1.2);
  S.cue('drone', .9, 2.4); S.cue('rumble', 1.8, 2.0, .2);
  tl.addLabel('strike', 3.1);
  tl.to(warm, {opacity: 1, duration: .1, ease: 'power2.out'}, 3.1).to(dark, {opacity: .16, duration: .12, ease: 'power2.out'}, 3.1).to(vig, {opacity: .3, duration: .2}, 3.1);
  tl.to(tail, {scaleX: 1, duration: .22, ease: 'power2.out'}, 3.1).to(ball, {opacity: 1, duration: .05}, 3.1);
  tl.to(mover, {x: ix, y: iy, scale: 1.7, duration: .55, ease: 'power3.in'}, 3.1).to(warm, {x: ix, y: iy, duration: .55, ease: 'power3.in'}, 3.1);
  S.cue('whoosh', 3.1, .6);
  tl.addLabel('climax', 3.65);
  tl.to(mover, {opacity: 0, duration: .1}, 3.62);
  S.flash('#fff8e6', 1, .75, 3.65, .04); S.ring(ix, iy, w * .62, 'rgba(255,248,220,.95)', 3.65, .95, 5); S.ring(ix, iy, w * .5, 'rgba(255,150,60,.8)', 3.75, .95, 3);
  S.shake(3.65, .5, 13, 0, 'power2.out'); S.cue('boom', 3.65);
  tl.to(crater, {opacity: 1, scale: 1, duration: .3, ease: 'power3.out'}, 3.65);
  S.burst(3.65, 40, i=>{ const a = -Math.PI * rnd(.06, .94), v = rnd(220, 640) * U; return {x: ix, y: iy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, gy: 900 * U, life: rnd(.8, 1.6), s: rnd(1.5, 4), s1: 1, c: pick(['255,170,60', '255,110,30', '70,44,28', '30,20,16']), add: i % 3 === 0}; });
  S.burst(3.68, 9, ()=>({x: ix + rnd(-30, 30), y: iy, vx: rnd(-90, 90) * U, vy: rnd(-90, -20) * U, drag: .9, life: rnd(1.2, 1.9), s: rnd(14, 24), s1: rnd(46, 70), a: .32, c: '70,56,48'}));
  S.stream(3.8, 1.4, 14, ()=>({x: ix + rnd(-cw * .3, cw * .3), y: iy, vx: rnd(-14, 14), vy: rnd(-110, -40) * U, life: rnd(.7, 1.2), s: 2, s1: .6, c: '255,150,50', add: true}));
  tl.addLabel('after', 3.95);
  tl.to(warm, {opacity: 0, duration: .7, ease: 'sine.out'}, 3.7).to(dark, {opacity: 0, duration: 1.7, ease: 'sine.inOut'}, 3.9).to(vig, {opacity: 0, duration: 1.5, ease: 'sine.inOut'}, 3.9);
  tl.to(crater.querySelector('.hot'), {opacity: 0, duration: 2.0, ease: 'sine.in'}, 3.9).to(crater, {opacity: 0, duration: .8}, 5.1);
  S.end(5.7);
}
function eclipse(S){
  const {w, h, tl, g, U} = S, cx = w * .5, cy = h * .26, R = Math.max(30, Math.min(w, h) * .11);
  const centre = (el, x, y)=> g.set(el, {xPercent: -50, yPercent: -50, x, y});
  const dim = S.L('background:#0a0d24;opacity:0'), gold = S.L('background:linear-gradient(to bottom,rgba(255,214,120,.5),rgba(255,190,90,.15) 60%,rgba(255,190,90,0));opacity:0');
  const stars = []; for(let i = 0; i < 12; i++){ const s = S.el('left:0;top:0;width:' + 2.6 * U + 'px;height:' + 2.6 * U + 'px;border-radius:50%;background:#fff;box-shadow:0 0 6px #cfe0ff;opacity:0'); g.set(s, {x: rnd(.06, .94) * w, y: rnd(.05, .75) * h}); stars.push(s); }
  const sun = S.el('left:0;top:0;width:' + 2 * R + 'px;height:' + 2 * R + 'px;border-radius:50%;background:radial-gradient(circle,#fffbe6 0,#fff0b0 70%,#ffe08a 100%);box-shadow:0 0 ' + 40 * U + 'px ' + 12 * U + 'px rgba(255,226,140,.7);opacity:0'); centre(sun, cx, cy);
  const rays = S.el('left:0;top:0;width:' + 6.4 * R + 'px;height:' + 6.4 * R + 'px;border-radius:50%;background:repeating-conic-gradient(from 0deg,rgba(255,255,255,.7) 0 2.4deg,rgba(255,255,255,0) 2.4deg 11deg);-webkit-mask-image:radial-gradient(circle,transparent 24%,#000 34%,transparent 70%);mask-image:radial-gradient(circle,transparent 24%,#000 34%,transparent 70%);opacity:0'); centre(rays, cx, cy);
  const corona = S.el('left:0;top:0;width:' + 4.2 * R + 'px;height:' + 4.2 * R + 'px;border-radius:50%;background:radial-gradient(circle,rgba(0,0,0,0) 46%,rgba(255,246,222,.98) 50%,rgba(196,204,255,.5) 62%,rgba(150,150,255,0) 100%);opacity:0'); centre(corona, cx, cy);
  const moon = S.el('left:0;top:0;width:' + 2.06 * R + 'px;height:' + 2.06 * R + 'px;border-radius:50%;background:radial-gradient(circle at 40% 36%,#10131f,#04050b 70%);opacity:0'); centre(moon, cx - 3.4 * R, cy + 1.3 * R);
  const gem = S.el('left:0;top:0;width:' + 1.1 * R + 'px;height:' + 1.1 * R + 'px;border-radius:50%;background:radial-gradient(circle,#fff 0,rgba(255,250,220,.85) 30%,rgba(255,240,180,0) 70%);opacity:0'); centre(gem, cx - R * .9, cy + R * .45);
  const gem2 = gem.cloneNode(); gem2.style.opacity = 0; moon.parentNode.insertBefore(gem2, moon.nextSibling); centre(gem2, cx + R * .85, cy - R * .5);
  tl.to(sun, {opacity: 1, duration: .8}, 0).to(dim, {opacity: .16, duration: 1.0, ease: 'sine.inOut'}, .2).to(moon, {opacity: 1, duration: .3}, 1.0);
  tl.to(moon, {x: cx, y: cy, duration: 2.25, ease: 'sine.inOut'}, 1.1).to(dim, {opacity: .8, duration: 2.1, ease: 'power2.in'}, 1.3);
  tl.to(sun, {scale: .96, duration: 2.2, ease: 'none'}, 1.1);
  S.cue('drone', .5, 3);
  tl.to(gem, {opacity: 1, duration: .14, ease: 'power2.out'}, 3.08).to(gem, {opacity: 0, duration: .22}, 3.22);
  tl.addLabel('climax', 3.3);
  tl.to(sun, {opacity: 0, duration: .08}, 3.3).to(corona, {opacity: 1, scale: 1.1, duration: .35, ease: 'power2.out'}, 3.3).fromTo(corona, {scale: .85}, {scale: 1.1, duration: .35, ease: 'power2.out', immediateRender: false}, 3.3);
  tl.to(rays, {opacity: .85, duration: .6, ease: 'power2.out'}, 3.35).to(rays, {rotation: 14, duration: 2.4, ease: 'none'}, 3.3);
  tl.to(stars, {opacity: .9, duration: .5, stagger: .04}, 3.35);
  S.cue('chime', 3.4, [196, 294, 392]);
  tl.to(corona, {scale: 1.2, duration: 1.0, ease: 'sine.inOut'}, 3.65);
  tl.addLabel('after', 4.3);
  tl.to(moon, {x: cx + 3.4 * R, y: cy - 1.3 * R, duration: 1.4, ease: 'sine.inOut'}, 4.3);
  tl.to(sun, {opacity: 1, duration: .2}, 4.35).to(gem2, {opacity: 1, duration: .1}, 4.28).to(gem2, {opacity: 0, duration: .5}, 4.4).to(gem2, {scale: 2.4, duration: .5}, 4.28);
  S.flash('#fff6d6', .55, .8, 4.3, .06); S.cue('chime', 4.3, [523, 784, 1047, 1568]);
  tl.to(corona, {opacity: 0, duration: .5}, 4.3).to(rays, {opacity: 0, duration: .6}, 4.3).to(stars, {opacity: 0, duration: .8, stagger: .03}, 4.4);
  tl.to(dim, {opacity: 0, duration: 1.3, ease: 'sine.out'}, 4.4).to(gold, {opacity: 1, duration: .5}, 4.3).to(gold, {opacity: 0, duration: 1.2, ease: 'sine.in'}, 4.9);
  tl.to([sun, moon], {opacity: 0, duration: .5}, 5.5);
  S.end(5.85);
}
function lightning(S){
  const {w, h, tl, g, U} = S, tx = w * rnd(.4, .6), ty = h * .6;
  const dark = S.L('background:#050812;opacity:0'), cloud = S.L('background:linear-gradient(to bottom,#0a0e1b,rgba(20,26,44,.9) 38%,rgba(20,26,44,0) 80%);opacity:0');
  const drift = S.el('left:0;top:0;width:' + w * 2 + 'px;height:' + h * .42 + 'px;background:radial-gradient(ellipse at 15% 40%,rgba(60,70,98,.65),rgba(60,70,98,0) 28%),radial-gradient(ellipse at 45% 60%,rgba(52,62,90,.7),rgba(52,62,90,0) 30%),radial-gradient(ellipse at 78% 35%,rgba(64,74,104,.6),rgba(64,74,104,0) 28%);opacity:0');
  const scorch = S.el('left:0;top:0;width:' + w * .2 + 'px;height:' + w * .07 + 'px;border-radius:50%;background:radial-gradient(ellipse,rgba(0,0,0,.8),rgba(0,0,0,0) 70%);opacity:0'); g.set(scorch, {xPercent: -50, yPercent: -50, x: tx, y: ty});
  const seg = (x0, y0, x1, y1, n, j)=>{ let p = 'M' + x0 + ' ' + y0; for(let i = 1; i < n; i++){ const t = i / n; p += 'L' + (x0 + (x1 - x0) * t + rnd(-j, j)).toFixed(1) + ' ' + (y0 + (y1 - y0) * t + rnd(-j * .2, j * .2)).toFixed(1); } return p + 'L' + x1 + ' ' + y1; };
  const bx = tx + rnd(-w * .12, w * .12), main = seg(bx, -6, tx, ty, 16, 22 * U);
  let br = ''; for(let i = 0; i < 3; i++){ const t = rnd(.25, .6); br += '<path d="' + seg(bx + (tx - bx) * t, ty * t, bx + (tx - bx) * t + rnd(-1, 1) * w * .22, ty * t + h * rnd(.12, .22), 7, 12 * U) + '" />'; }
  const bolt = S.svg('opacity:0', '<g fill="none" stroke-linejoin="round" stroke-linecap="round"><g stroke="rgba(150,190,255,.65)" stroke-width="' + 11 * U + '"><path d="' + main + '"/></g><g stroke="#fff" stroke-width="' + 3.2 * U + '"><path class="m" d="' + main + '"/>' + br.replace(/<path /g, '<path stroke-width="' + 1.6 * U + '" ') + '</g></g>');
  const paths = [...bolt.querySelectorAll('path')]; paths.forEach(p=>{ const L = p.getTotalLength(); g.set(p, {strokeDasharray: L, strokeDashoffset: L}); });
  tl.to(cloud, {opacity: 1, duration: 1.4, ease: 'sine.inOut'}, 0).to(drift, {opacity: 1, duration: 1.6}, .2).to(drift, {x: -w * .7, duration: 5.4, ease: 'none'}, 0).to(dark, {opacity: .5, duration: 1.6, ease: 'sine.inOut'}, .2);
  S.stream(.7, 3.6, p=> 14 + 150 * Math.min(1, p * 1.6), ()=>({x: rnd(-.15, 1.1) * w, y: -10, vx: -90 * U, vy: rnd(820, 1100) * U, life: .55, s: 1.1, c: '190,214,255', a: .55, k: 'streak'}));
  S.cue('rain', .7, 3.6); S.cue('wind', .3, 1.6);
  S.flash('rgba(176,204,255,1)', .22, .35, 1.5); S.flash('rgba(176,204,255,1)', .32, .3, 2.2); S.flash('rgba(176,204,255,1)', .26, .1, 2.85); S.flash('rgba(190,214,255,1)', .5, .35, 2.95);
  S.cue('thunder', 1.8); S.cue('rumble', 2.4, 1.2, .12);
  tl.to(dark, {opacity: .72, duration: .5, ease: 'sine.in'}, 2.9);
  tl.addLabel('climax', 3.55);
  tl.set(bolt, {opacity: 1}, 3.55).to(paths, {strokeDashoffset: 0, duration: .09, ease: 'none', stagger: .018}, 3.55);
  S.flash('#eef4ff', 1, .5, 3.56, .03); S.flash('#dbe8ff', .6, .35, 3.7, .02);
  tl.to(dark, {opacity: .12, duration: .06}, 3.56);
  S.ring(tx, ty, w * .3, 'rgba(210,228,255,.9)', 3.6, .55, 3); S.shake(3.58, .38, 8, 0, 'power2.out'); S.cue('crack', 3.56); S.cue('thunder', 3.78);
  S.burst(3.6, 26, ()=>{ const a = -Math.PI * rnd(.05, .95), v = rnd(160, 520) * U; return {x: tx, y: ty, vx: Math.cos(a) * v, vy: Math.sin(a) * v, gy: 700 * U, life: rnd(.4, .9), s: rnd(1.2, 3), s1: .6, c: pick(['235,244,255', '150,190,255']), add: true}; });
  tl.to(scorch, {opacity: 1, duration: .2}, 3.6);
  tl.addLabel('after', 3.85);
  tl.to(bolt, {opacity: 0, duration: .9, ease: 'power2.in'}, 3.9);
  S.stream(3.9, 1.3, 9, ()=>({x: tx + rnd(-w * .05, w * .05), y: ty, vx: rnd(-14, 14), vy: rnd(-70, -30) * U, drag: .2, life: 1.3, s: 7, s1: 20, a: .25, c: '110,116,130'}));
  tl.to(cloud, {opacity: 0, duration: 1.4, ease: 'sine.inOut'}, 4.2).to(drift, {opacity: 0, duration: 1.2}, 4.3).to(dark, {opacity: 0, duration: 1.4, ease: 'sine.inOut'}, 4.1).to(scorch, {opacity: 0, duration: .9}, 4.8);
  S.end(5.5);
}
function tidalWave(S){
  const {w, h, tl, g, U} = S;
  const tint = S.L('background:rgba(150,196,190,.55);opacity:0'), shade = S.L('background:linear-gradient(to top,rgba(2,24,36,.9),rgba(4,36,52,.45) 60%,rgba(4,36,52,0));opacity:0');
  const wall = S.el('left:0;top:0;width:100%;height:' + h * 1.3 + 'px;background:linear-gradient(to bottom,rgba(244,255,255,0) 0,rgba(236,255,255,.96) 3%,rgba(150,226,236,.88) 9%,rgba(32,128,158,.86) 22%,rgba(8,64,104,.9) 100%)');
  const foam = S.el('left:' + -w * .1 + 'px;top:0;width:' + w * 1.4 + 'px;height:' + 14 * U + 'px;background:radial-gradient(circle at 10px 0,#fff 0 9px,rgba(255,255,255,0) 10px) 0 0/' + 20 * U + 'px ' + 14 * U + 'px repeat-x');
  const foam2 = S.el('left:' + -w * .1 + 'px;top:0;width:' + w * 1.4 + 'px;height:' + 22 * U + 'px;background:radial-gradient(circle at 14px 0,rgba(230,255,255,.9) 0 13px,rgba(255,255,255,0) 14px) 0 0/' + 28 * U + 'px ' + 22 * U + 'px repeat-x;opacity:.7');
  wall.appendChild(foam); wall.appendChild(foam2); foam.style.top = foam2.style.top = -10 * U + 'px'; foam.style.position = foam2.style.position = 'absolute';
  const wet = S.L('background:linear-gradient(to bottom,rgba(180,236,244,.28),rgba(120,200,220,.12));opacity:0');
  g.set(wall, {y: h * 1.02});
  tl.to(tint, {opacity: .45, duration: 1.0, ease: 'sine.inOut'}, 0).to(wall, {y: h * .93, duration: 1.1, ease: 'sine.out'}, .1);
  tl.to(foam, {x: -w * .05, duration: 1.2, repeat: 3, yoyo: true, ease: 'sine.inOut'}, 0).to(foam2, {x: w * .05, duration: 1.4, repeat: 3, yoyo: true, ease: 'sine.inOut'}, 0);
  S.cue('wind', .2, 1.6); S.cue('rumble', .9, 2.2, .2);
  tl.to(shade, {opacity: 1, duration: 2.0, ease: 'power2.in'}, 1.1).to(wall, {y: h * .5, duration: 1.1, ease: 'power1.in'}, 1.2).to(wall, {y: -h * .08, duration: 1.0, ease: 'power3.in'}, 2.3);
  S.stream(1.8, 1.5, p=> 20 + 60 * p, ()=>{ const y = gsap.getProperty(wall, 'y'); return {x: rnd(0, w), y: y + rnd(-8, 8), vx: rnd(-40, 40), vy: rnd(-180, -60) * U, gy: 500 * U, life: rnd(.4, .8), s: rnd(1.5, 3.5), s1: .8, c: '236,255,255'}; });
  tl.addLabel('climax', 3.3);
  S.flash('#f2ffff', .6, .7, 3.3, .05); S.shake(3.3, .55, 11, 0, 'power2.out'); S.cue('slam', 3.3);
  S.burst(3.3, 56, ()=>({x: rnd(0, w), y: rnd(-4, h * .1), vx: rnd(-120, 120) * U, vy: rnd(60, 420) * U, gy: 700 * U, life: rnd(.6, 1.2), s: rnd(1.5, 4), s1: 1, c: pick(['255,255,255', '200,244,250', '120,200,226'])}));
  tl.to(wet, {opacity: 1, duration: .3}, 3.3);
  tl.addLabel('after', 3.55);
  tl.to(wall, {y: h * 1.08, duration: 1.7, ease: 'power2.inOut'}, 3.6).to(shade, {opacity: 0, duration: 1.4}, 3.7).to(tint, {opacity: 0, duration: 1.2}, 3.7);
  S.stream(3.7, 1.0, 40, ()=>({x: rnd(0, w), y: gsap.getProperty(wall, 'y') + rnd(0, 10), vx: rnd(-30, 30), vy: rnd(40, 160) * U, gy: 400 * U, life: .6, s: 2, s1: .6, c: '230,252,255'}));
  S.cue('whoosh', 3.7, 1.4);
  tl.to(wet, {opacity: 0, duration: 1.3, ease: 'sine.in'}, 4.1);
  S.end(5.5);
}
function earthquake(S){
  const {w, h, tl, g, U} = S, cx = w * rnd(.45, .55);
  const dim = S.L('background:rgba(54,36,22,.8);opacity:0');
  const pts = []; const n = 14; for(let i = 0; i <= n; i++){ const t = i / n; pts.push([cx + (i && i < n ? rnd(-1, 1) * 22 * U : 0) + Math.sin(t * 5) * w * .03, h * (.1 + .85 * t)]); }
  const spine = 'M' + pts.map(p=> p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
  const wide = (k)=> 'M' + pts.map((p, i)=> (p[0] - (i === 0 || i === n ? 1 : (5 + 13 * Math.sin(Math.PI * i / n) + rnd(0, 7)) * k * U)).toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'L' + pts.slice().reverse().map((p, i, a)=> (p[0] + ((i === 0 || i === n) ? 1 : (5 + 13 * Math.sin(Math.PI * (n - i) / n) + rnd(0, 7)) * k * U)).toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z';
  let br = ''; for(let i = 0; i < 4; i++){ const k = Math.floor(rnd(3, 11)), p = pts[k], sgn = i % 2 ? 1 : -1; br += '<path d="M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + 'L' + (p[0] + sgn * w * rnd(.08, .2)).toFixed(1) + ' ' + (p[1] + rnd(-20, 40)).toFixed(1) + 'L' + (p[0] + sgn * w * rnd(.2, .34)).toFixed(1) + ' ' + (p[1] + rnd(10, 70)).toFixed(1) + '"/>'; }
  const cracks = S.svg('opacity:1', '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="rgba(255,150,60,.55)" stroke-width="' + 8 * U + '"><path d="' + spine + '"/>' + br + '</g><g stroke="#0a0604" stroke-width="' + 3 * U + '"><path d="' + spine + '"/>' + br + '</g></g>');
  const cp = [...cracks.querySelectorAll('path')]; cp.forEach(p=>{ const L = p.getTotalLength(); g.set(p, {strokeDasharray: L, strokeDashoffset: L}); });
  const chasm = S.svg('opacity:0', '<g class="c"><path d="' + wide(1) + '" fill="#060304" stroke="rgba(255,176,74,.85)" stroke-width="' + 2.4 * U + '"/><path d="' + wide(.45) + '" fill="rgba(255,120,30,.55)"/></g>');
  const cg = chasm.querySelector('.c'); g.set(cg, {svgOrigin: cx + ' ' + h * .5, scaleX: .04});
  tl.to(dim, {opacity: .3, duration: 2.6, ease: 'sine.in'}, .2);
  S.shake(.3, 1.6, .6, 2.4); S.cue('rumble', .3, 3.0, .22);
  S.stream(.5, 2.7, p=> 12 + 50 * p, ()=>({x: rnd(0, w), y: -6, vx: rnd(-10, 10), vy: rnd(40, 130) * U, life: rnd(1, 1.8), s: rnd(1, 2.4), s1: 1.4, a: .6, c: '150,120,90'}));
  tl.to(cp, {strokeDashoffset: 0, duration: 1.1, ease: 'power1.in', stagger: .22}, 1.9);
  S.shake(1.9, 1.5, 2.4, 8); S.cue('crack', 2.2); S.cue('crack', 2.9);
  S.burst(2.8, 14, ()=>({x: rnd(cx - 60, cx + 60), y: rnd(h * .3, h * .8), vx: rnd(-30, 30), vy: rnd(-90, -20) * U, life: rnd(.8, 1.4), s: rnd(2, 5), s1: 8, a: .4, c: '130,104,82'}));
  tl.addLabel('climax', 3.4);
  tl.to(chasm, {opacity: 1, duration: .08}, 3.4).to(cg, {scaleX: 1, duration: .45, ease: 'power3.out'}, 3.4).to(cracks, {opacity: 0, duration: .3}, 3.5);
  S.shake(3.4, 1.0, 19, 0, 'power2.out'); S.flash('rgba(255,210,150,1)', .3, .4, 3.4, .04); S.cue('boom', 3.4); S.cue('rumble', 3.4, 1.8, .3);
  S.burst(3.4, 22, ()=>({x: cx + rnd(-20, 20), y: rnd(h * .3, h * .85), vx: rnd(-80, 80) * U, vy: rnd(-60, -20) * U, drag: 1, life: rnd(1.3, 2), s: rnd(16, 30), s1: rnd(50, 90), a: .34, c: '118,96,78'}));
  S.burst(3.42, 24, ()=>{ const a = -Math.PI * rnd(.1, .9), v = rnd(180, 520) * U; return {x: cx + rnd(-14, 14), y: rnd(h * .4, h * .8), vx: Math.cos(a) * v, vy: Math.sin(a) * v, gy: 900 * U, life: rnd(.8, 1.4), s: rnd(2, 5), s1: 1.5, c: '58,48,42'}; });
  tl.addLabel('after', 3.7);
  tl.to(cg, {scaleX: .3, duration: 1.4, ease: 'sine.inOut'}, 3.9).to(chasm, {opacity: 0, duration: 1.0, ease: 'sine.in'}, 4.4).to(dim, {opacity: 0, duration: 1.5, ease: 'sine.out'}, 3.9);
  S.end(5.4);
}
function eruption(S){
  const {w, h, tl, g, U} = S, vx0 = w * .5, vy0 = h * 1.01;
  const sky = S.L('background:radial-gradient(ellipse at 50% 100%,rgba(255,84,20,.55),rgba(120,24,10,.2) 55%,rgba(40,8,6,0) 80%);opacity:0'), dim = S.L('background:#1a0a08;opacity:0');
  const column = S.el('left:0;top:0;width:' + w * .3 + 'px;height:' + h * 1.05 + 'px;-webkit-mask-image:linear-gradient(90deg,transparent,#000 38%,#000 62%,transparent);mask-image:linear-gradient(90deg,transparent,#000 38%,#000 62%,transparent);background:linear-gradient(to top,rgba(255,170,70,.9),rgba(255,106,24,.38) 55%,rgba(255,80,10,0));opacity:0;transform-origin:50% 100%'); g.set(column, {xPercent: -50, x: vx0, y: 0, scaleY: 0, transformOrigin: '50% 100%'}); column.style.top = '0';
  const smoke = S.L('background:linear-gradient(to bottom,rgba(40,24,20,.96),rgba(58,34,26,.82) 55%,rgba(58,34,26,0));opacity:0'); g.set(smoke, {yPercent: 55});
  const glow = S.el('left:0;top:0;width:' + w * 1.2 + 'px;height:' + h * .5 + 'px;background:radial-gradient(ellipse at 50% 100%,rgba(255,170,60,.95),rgba(255,90,20,.45) 40%,rgba(255,60,10,0) 70%);opacity:0'); g.set(glow, {xPercent: -50, x: vx0, y: h * .52});
  tl.to(sky, {opacity: .5, duration: 1.4, ease: 'sine.inOut'}, .2).to(glow, {opacity: .45, duration: 1.2}, .5);
  S.stream(.2, 1.4, 12, ()=>({x: vx0 + rnd(-30, 30), y: vy0, vx: rnd(-20, 20), vy: rnd(-90, -40) * U, drag: .1, life: rnd(1.4, 2), s: 8, s1: 30, a: .3, c: '110,100,96'}));
  S.shake(.4, 1.4, .4, 2); S.cue('rumble', .3, 2.8, .24);
  tl.to(dim, {opacity: .5, duration: 1.9, ease: 'sine.in'}, 1.2).to(glow, {opacity: .9, duration: .45, repeat: 3, yoyo: true, ease: 'sine.inOut'}, 1.3).to(sky, {opacity: .9, duration: 1.8}, 1.3);
  S.shake(1.4, 1.8, 2, 6); S.stream(1.3, 1.9, 22, ()=>({x: rnd(0, w), y: -6, vx: rnd(-20, 20), vy: rnd(50, 130) * U, life: rnd(1.6, 2.4), s: rnd(1, 2.4), s1: 1.2, a: .6, c: '120,114,110'}));
  S.stream(1.7, 1.5, p=> 6 + 20 * p, ()=>({x: vx0 + rnd(-16, 16), y: vy0, vx: rnd(-90, 90) * U, vy: rnd(-520, -240) * U, gy: 900 * U, life: rnd(.7, 1.2), s: 2, s1: 1, c: '255,170,60', add: true}));
  tl.addLabel('climax', 3.2);
  S.flash('#ffd8a0', .85, .6, 3.2, .05); S.shake(3.2, 1.2, 15, 2, 'power2.out'); S.cue('boom', 3.2); S.cue('roar', 3.25, 2.4);
  tl.to(column, {opacity: 1, scaleY: 1, duration: .22, ease: 'power3.out'}, 3.2).to(column, {opacity: 0, duration: .9, ease: 'sine.in'}, 3.5);
  tl.to(smoke, {opacity: .72, yPercent: -8, duration: 1.5, ease: 'power2.out'}, 3.25).to(glow, {opacity: 1, duration: .15}, 3.2);
  S.stream(3.2, 1.2, p=> 110 * (1 - p * .5), ()=>{ const a = -Math.PI / 2 + rnd(-.26, .26), v = rnd(640, 1180) * U; return {x: vx0 + rnd(-14, 14), y: vy0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, gy: 1150 * U, life: rnd(1, 1.7), s: rnd(2.5, 6), s1: 1.2, c: pick(['255,230,120', '255,160,50', '255,96,28']), add: true}; });
  tl.addLabel('after', 4.3);
  S.stream(4.3, 1.0, 22, ()=>({x: vx0 + rnd(-w * .3, w * .3), y: rnd(-6, h * .3), vx: rnd(-20, 20), vy: rnd(40, 160) * U, gy: 300 * U, life: rnd(.8, 1.4), s: rnd(1.5, 3.5), s1: 1, c: '255,120,40', add: true}));
  tl.to(smoke, {opacity: 0, duration: 1.2, ease: 'sine.in'}, 4.5).to(dim, {opacity: 0, duration: 1.3, ease: 'sine.inOut'}, 4.4).to(sky, {opacity: 0, duration: 1.4}, 4.5).to(glow, {opacity: 0, duration: 1.3}, 4.4);
  S.end(5.8);
}
function blizzard(S){
  const {w, h, tl, g, U} = S;
  const cold = S.L('background:#9cc4ea;opacity:0'), white = S.L('background:#f2f8ff;opacity:0');
  const fog = [0, 1, 2].map(i=>{ const e = S.el('left:0;top:0;width:' + w * 2.2 + 'px;height:' + h * .6 + 'px;background:radial-gradient(ellipse at 50% 50%,rgba(240,248,255,.95),rgba(240,248,255,.7) 45%,rgba(240,248,255,0) 72%);opacity:0'); g.set(e, {x: w * (.3 - i * .5), y: h * (-.1 + i * .3)}); return e; });
  const frost = S.L('background:radial-gradient(ellipse at 50% 50%,rgba(210,238,255,0) 52%,rgba(190,228,255,.55) 80%,rgba(240,250,255,.9) 100%);opacity:0;transform:scale(1.25)');
  tl.to(cold, {opacity: .32, duration: 1.1, ease: 'sine.inOut'}, 0);
  S.stream(.2, 4.1, p=> p < .22 ? 8 + 40 * p : (p < .75 ? 30 + 190 * (p - .22) / .53 : 20), ()=>({x: rnd(.1, 1.3) * w, y: rnd(-.1, .9) * h, vx: rnd(-720, -380) * U, vy: rnd(60, 220) * U, life: rnd(.6, 1.1), s: rnd(1, 2.6), s1: 1, c: '255,255,255', a: .9}));
  S.cue('wind', .3, 3.4);
  tl.to(fog, {opacity: 1, duration: 1.0, stagger: .3, ease: 'sine.inOut'}, 1.0).to(fog, {x: '-=' + w * 1.1, duration: 2.6, ease: 'none', stagger: .15}, 1.0);
  tl.to(white, {opacity: .9, duration: 2.1, ease: 'power2.in'}, 1.3).to(cold, {opacity: .5, duration: 1.8}, 1.2);
  tl.addLabel('climax', 3.4);
  tl.to(white, {opacity: .93, duration: .15, ease: 'power2.out'}, 3.4); S.flash('#ffffff', .4, .5, 3.4, .06); S.shake(3.4, .3, 4, 0, 'power1.out');
  tl.addLabel('after', 3.9);
  tl.to(white, {opacity: 0, duration: 1.5, ease: 'sine.inOut'}, 3.8).to(fog, {opacity: 0, duration: 1.1, stagger: .1}, 3.8).to(cold, {opacity: 0, duration: 1.6}, 4.0);
  tl.to(frost, {opacity: 1, scale: 1, duration: .9, ease: 'power2.out'}, 3.7).to(frost, {opacity: 0, duration: .9, ease: 'sine.in'}, 5.0);
  S.burst(4.2, 34, ()=>({x: rnd(0, w), y: rnd(0, h), life: rnd(.5, 1.0), s: rnd(1.4, 3.2), s1: .6, io: true, add: true, c: pick(['255,255,255', '190,230,255']), a: .95}));
  S.cue('chime', 4.2, [1319, 1568, 1976]);
  S.end(5.7);
}
function aurora(S){
  const {w, h, tl, g, U} = S;
  const night = S.L('background:#050a22;opacity:0'), stars = []; for(let i = 0; i < 16; i++){ const s = S.el('left:0;top:0;width:' + 2.4 * U + 'px;height:' + 2.4 * U + 'px;border-radius:50%;background:#fff;box-shadow:0 0 6px #cfe6ff;opacity:0'); g.set(s, {x: rnd(.04, .96) * w, y: rnd(.03, .8) * h}); stars.push(s); }
  const mask = 'repeating-linear-gradient(90deg,#000 0,rgba(0,0,0,.35) 7%,#000 15%,rgba(0,0,0,.55) 22%)';
  const cur = [['rgba(70,255,170,.62)', 'rgba(90,200,255,.34)'], ['rgba(120,255,210,.5)', 'rgba(150,120,255,.3)'], ['rgba(100,230,255,.5)', 'rgba(190,100,255,.34)']].map((c, i)=>{
    const e = S.el('left:' + -w * .1 + 'px;top:' + -h * .05 + 'px;width:' + w * 1.2 + 'px;height:' + h * .78 + 'px;background:linear-gradient(to bottom,rgba(0,0,0,0),' + c[0] + ' 34%,' + c[1] + ' 72%,rgba(150,90,255,0));-webkit-mask-image:' + mask + ';mask-image:' + mask + ';opacity:0;transform-origin:50% 0'); g.set(e, {scaleY: .3, skewX: -6 + i * 6, x: (i - 1) * w * .06}); return e; });
  const flare = S.L('background:radial-gradient(ellipse at 50% 0,rgba(196,255,224,.95),rgba(80,255,170,.3) 40%,rgba(80,255,170,0) 66%);opacity:0'), gold = S.L('background:linear-gradient(to bottom,rgba(255,236,160,.0),rgba(255,230,150,.3));opacity:0');
  tl.to(night, {opacity: .62, duration: 1.4, ease: 'sine.inOut'}, 0).to(stars, {opacity: .9, duration: .7, stagger: .05}, .4);
  tl.to(stars, {opacity: .35, duration: .8, repeat: 5, yoyo: true, ease: 'sine.inOut', stagger: .11}, 1.3);
  S.cue('drone', .2, 2.6);
  tl.to(cur, {opacity: .85, scaleY: 1, duration: 1.7, ease: 'sine.out', stagger: .3}, 1.1);
  cur.forEach((e, i)=> tl.to(e, {skewX: '+=7', x: '+=' + (i % 2 ? -1 : 1) * w * .08, duration: 1.5, repeat: 3, yoyo: true, ease: 'sine.inOut'}, 1.2 + i * .2));
  tl.addLabel('climax', 3.0);
  tl.to(flare, {opacity: 1, duration: .35, ease: 'power2.out'}, 3.0).to(flare, {opacity: .35, duration: 1.3, ease: 'sine.inOut'}, 3.35);
  tl.to(cur, {opacity: 1, scaleY: 1.22, duration: .8, ease: 'power2.out'}, 3.0).to(gold, {opacity: 1, duration: .8}, 3.1);
  S.ring(w / 2, h * .2, w * .75, 'rgba(206,255,226,.75)', 3.05, 1.5, 4); S.cue('chime', 3.0, [392, 523, 659, 784, 1047]);
  S.stream(3.0, 1.7, 80, ()=>({x: rnd(0, w), y: rnd(h * .05, h * .45), vx: rnd(-14, 14), vy: rnd(36, 100) * U, life: rnd(1.1, 1.8), s: rnd(1.6, 3.6), s1: .8, io: true, add: true, c: pick(['190,255,214', '255,236,160', '150,230,255']), a: .95}));
  tl.addLabel('after', 4.2);
  tl.to(cur, {opacity: 0, duration: 1.2, ease: 'sine.in', stagger: .15}, 4.2).to(flare, {opacity: 0, duration: 1.0}, 4.3).to(gold, {opacity: 0, duration: 1.3}, 4.5);
  tl.to(night, {opacity: 0, duration: 1.4, ease: 'sine.inOut'}, 4.3).to(stars, {opacity: 0, duration: .7, stagger: .03}, 4.6);
  S.end(5.8);
}
function wildfire(S){
  const {w, h, tl, g, U} = S, fw = w * .6, sw = w + fw * .5;
  const haze = S.L('background:linear-gradient(to bottom,rgba(150,70,24,.6),rgba(110,50,20,.5));opacity:0'), smoke = S.L('background:#1c0e06;opacity:0');
  const scorch = S.el('left:0;top:0;width:' + sw + 'px;height:' + h + 'px;background:linear-gradient(90deg,rgba(12,7,4,.82) 0,rgba(12,7,4,.82) 86%,rgba(12,7,4,0));opacity:1'); g.set(scorch, {x: -sw});
  const front = S.el('left:0;top:0;width:' + fw + 'px;height:' + h + 'px;background:linear-gradient(90deg,rgba(60,14,0,0),rgba(255,90,10,.22) 45%,rgba(255,170,60,.55) 85%,rgba(255,230,150,0));opacity:0'); g.set(front, {x: -fw});
  const fx = ()=> gsap.getProperty(front, 'x') + fw * .82;
  tl.to(haze, {opacity: .55, duration: 1.3, ease: 'sine.inOut'}, 0).to(smoke, {opacity: .4, duration: 2.6, ease: 'sine.in'}, .6);
  S.stream(.1, 2.6, 16, ()=>({x: -6, y: rnd(.05, .95) * h, vx: rnd(200, 420) * U, vy: rnd(-40, 30), life: rnd(1.4, 2.2), s: rnd(1.2, 2.6), s1: .8, add: true, c: '255,150,50', a: .9}));
  S.cue('wind', .2, 1.6); S.cue('roar', 1.3, 2.4);
  tl.to(front, {opacity: 1, duration: .3}, 1.2).to(front, {x: w, duration: 2.7, ease: 'power1.in'}, 1.3).to(scorch, {x: 0, duration: 2.7, ease: 'power1.in'}, 1.3);
  S.stream(1.3, 2.7, p=> 80 + 90 * p, ()=>{ const x = fx(); return {x: x + rnd(-fw * .45, fw * .08), y: rnd(.1, 1) * h, vx: rnd(-30, 60), vy: rnd(-380, -140) * U, life: rnd(.35, .75), s: rnd(3, 8), s1: 1, add: true, c: pick(['255,170,50', '255,120,30', '255,214,100']), a: .8}; });
  S.shake(1.6, 2.4, .8, 3.6); tl.addLabel('mid', 2.7); S.flash('rgba(255,150,50,1)', .22, .5, 2.6);
  tl.addLabel('climax', 3.7);
  S.flash('#ffe2a8', .5, .6, 3.75, .05); S.cue('boom', 3.8);
  S.burst(3.75, 36, ()=>({x: w * rnd(.78, 1), y: rnd(.1, 1) * h, vx: rnd(-80, 80) * U, vy: rnd(-540, -160) * U, gy: 360 * U, life: rnd(.7, 1.3), s: rnd(2, 5), s1: 1, add: true, c: pick(['255,200,80', '255,140,40'])}));
  tl.to(front, {opacity: 0, duration: .4}, 4.0);
  tl.addLabel('after', 4.05);
  S.stream(4.0, 1.3, 26, ()=>({x: rnd(0, w), y: rnd(.4, 1) * h, vx: rnd(-10, 10), vy: rnd(-90, -40) * U, life: rnd(1, 1.5), s: 10, s1: 30, a: .22, c: '90,84,80'}));
  S.stream(4.0, 1.2, 30, ()=>({x: rnd(0, w * .9), y: rnd(.1, 1) * h, life: rnd(.7, 1.3), s: rnd(1.4, 2.8), s1: 1, io: true, add: true, c: '255,130,40', a: .95}));
  tl.to(haze, {opacity: 0, duration: 1.3}, 4.1).to(smoke, {opacity: 0, duration: 1.3}, 4.1).to(scorch, {opacity: 0, duration: 1.0, ease: 'sine.in'}, 4.6);
  S.end(5.5);
}
function swarm(S){
  const {w, h, tl, g, U} = S, sun = S.L('background:radial-gradient(circle at 76% 14%,rgba(255,246,176,.9),rgba(255,214,110,.4) 24%,rgba(255,200,100,0) 56%);opacity:0'), dark = S.L('background:#130e04;opacity:0');
  const sw = {cx: -w * .15, cy: h * .13, sp: .02};
  tl.to(sun, {opacity: 1, duration: .7}, 0);
  const N = 120;
  S.stream(.25, 2.6, p=> 8 + 44 * p, ()=>{ const r = Math.random(), a = rnd(0, 6.28); return {life: 8, s: rnd(2.2, 3.4), a: .92, c: '22,14,6', k: 'wing', ox: Math.cos(a) * Math.sqrt(r), oy: Math.sin(a) * Math.sqrt(r) * .7, f1: rnd(1.5, 3.2), wob: rnd(10, 40), x: -100, y: -100,
    upd(p, dt){ p.age += 0; const t = p.age; p.x = sw.cx + p.ox * sw.sp * w + Math.sin(t * p.f1 + p.ph) * p.wob * U; p.y = sw.cy + p.oy * sw.sp * w + Math.cos(t * p.f1 * 1.3 + p.ph) * p.wob * .6 * U; }}; });
  S.cue('buzz', .8, 4.2);
  tl.to(sw, {cx: w * .76, cy: h * .15, sp: .2, duration: 2.5, ease: 'sine.inOut'}, .4);
  tl.to(sun, {opacity: .12, duration: 1.8, ease: 'sine.in'}, 1.4).to(dark, {opacity: .4, duration: 1.8, ease: 'sine.in'}, 1.2);
  tl.addLabel('climax', 3.0);
  tl.to(sw, {cx: w * .5, cy: h * .5, sp: .34, duration: 1.0, ease: 'power2.inOut'}, 3.0).to(dark, {opacity: .78, duration: .6, ease: 'power2.out'}, 3.0);
  tl.addLabel('after', 4.0);
  tl.to(sw, {cx: w * 1.5, cy: h * .3, sp: .12, duration: 1.4, ease: 'power2.in'}, 4.0).to(dark, {opacity: 0, duration: 1.3, ease: 'sine.inOut'}, 4.1).to(sun, {opacity: 1, duration: 1.2, ease: 'sine.out'}, 4.3);
  tl.to(sun, {opacity: 0, duration: .6}, 5.2);
  S.end(5.5);
}
function stampede(S){
  const {w, h, tl, g, U} = S, fs = Math.max(38, Math.min(w * .17, h * .22)), kinds = ['🦌', '🐐', '🐃', '🦌', '🐏', '🐐', '🦌', '🐃', '🐏', '🦌', '🐐', '🐃', '🦌', '🐏'];
  const haze = S.L('background:linear-gradient(to left,rgba(170,128,84,.85),rgba(170,128,84,.35) 45%,rgba(170,128,84,0));opacity:0'), dim = S.L('background:#2a1a0c;opacity:0');
  const herd = S.L('filter:brightness(0);opacity:.86');
  const runners = kinds.map((k, i)=>{ const e = document.createElement('div'); e.className = 'cn-e'; e.style.cssText = 'left:0;top:0;line-height:1;white-space:nowrap;font-size:' + fs * rnd(.85, 1.15) + 'px'; e.textContent = k; herd.appendChild(e);
    g.set(e, {x: w + 2 * fs, y: h * (.1 + .8 * ((i * 5) % 14) / 13) - fs / 2, display: 'none'}); return e; });
  tl.to(haze, {opacity: .5, duration: 1.4, ease: 'sine.inOut'}, .1).to(dim, {opacity: .3, duration: 2.4, ease: 'sine.in'}, .6);
  S.shake(.3, 1.4, .5, 2.4); S.cue('rumble', .2, 2.8, .2);
  S.stream(.3, 2.2, 14, ()=>({x: w + 6, y: rnd(.25, .95) * h, vx: rnd(-90, -30) * U, vy: rnd(-40, 10), life: rnd(1.2, 1.8), s: rnd(10, 18), s1: rnd(30, 50), a: .24, c: '168,130,92'}));
  tl.addLabel('climax', 3.1);
  runners.forEach((e, i)=>{ const t0 = 2.2 + i * .1 + rnd(0, .08), d = rnd(1.25, 1.5);
    tl.set(e, {display: 'block'}, t0).to(e, {x: -2.2 * fs, duration: d, ease: 'none'}, t0).to(e, {y: '+=' + fs * .14, duration: .17, repeat: Math.round(d / .17), yoyo: true, ease: 'sine.inOut'}, t0); });
  S.stream(2.3, 2.6, 60, ()=>{ const e = runners[Math.floor(rnd(0, runners.length))], x = gsap.getProperty(e, 'x'); if(x > w || x < -fs) return null; return {x: x + fs * rnd(.5, 1), y: gsap.getProperty(e, 'y') + fs * rnd(.7, 1), vx: rnd(30, 120) * U, vy: rnd(-70, -10) * U, drag: .8, life: rnd(.6, 1.1), s: rnd(6, 11), s1: rnd(18, 28), a: .26, c: '170,134,96'}; });
  S.shake(2.4, 2.4, 5, 9); S.cue('hooves', 2.2, 13); S.cue('roar', 2.3, 2.4);
  tl.to(haze, {opacity: 1, duration: 1.2, ease: 'sine.in'}, 2.5); S.flash('rgba(214,176,128,1)', .4, .8, 3.1, .2);
  tl.addLabel('after', 4.4);
  tl.to(haze, {opacity: 0, duration: 1.3, ease: 'sine.inOut'}, 4.6).to(dim, {opacity: 0, duration: 1.3}, 4.6);
  S.end(5.9);
}
const OMEN = {
  meteor:     ['radial-gradient(circle at 82% 7%,rgba(255,168,80,.6),rgba(255,120,40,.18) 9%,rgba(255,110,30,0) 20%)', '8,6,30', 'drone', [1.8]],
  eclipse:    ['radial-gradient(circle at 70% 9%,rgba(255,246,200,.5),rgba(255,240,190,0) 11%)', '10,14,40', 'drone', [1.8]],
  lightning:  ['linear-gradient(to bottom,rgba(200,220,255,.12),rgba(200,220,255,0) 22%)', '38,46,62', 'rumble', [1.6, .12]],
  tidalWave:  ['linear-gradient(to top,rgba(40,120,110,.3),rgba(40,120,110,0) 30%)', '20,56,58', 'rumble', [1.6, .12]],
  earthquake: ['linear-gradient(to top,rgba(150,96,40,.28),rgba(150,96,40,0) 26%)', '46,32,20', 'rumble', [1.6, .14]],
  eruption:   ['linear-gradient(to top,rgba(255,90,30,.3),rgba(255,90,30,0) 28%)', '40,18,12', 'rumble', [1.6, .14]],
  blizzard:   ['linear-gradient(to bottom,rgba(235,245,255,.32),rgba(235,245,255,0) 30%)', '96,120,150', 'wind', [1.6]],
  aurora:     ['linear-gradient(to bottom,rgba(80,255,170,.22),rgba(150,110,255,.12) 16%,rgba(120,90,255,0) 34%)', '8,14,36', 'chime', [[392, 494, 587]]],
  wildfire:   ['linear-gradient(to right,rgba(255,120,40,.3),rgba(255,120,40,0) 30%)', '60,36,24', 'wind', [1.4]],
  swarm:      ['radial-gradient(circle at 76% 10%,rgba(255,236,160,.42),rgba(255,220,120,0) 16%)', '30,22,8', 'buzz', [1.2]],
  stampede:   ['linear-gradient(to left,rgba(190,150,100,.32),rgba(190,150,100,0) 34%)', '52,36,20', 'rumble', [1.8, .12]],
};
function omenCss(){
  if(document.getElementById('cn-omen-style')) return;
  const s = document.createElement('style'); s.id = 'cn-omen-style';
  s.textContent = '.cn-omen{position:absolute;inset:0;z-index:-1;pointer-events:none;border-radius:inherit;opacity:0;animation:cn-omen-in 1.2s ease-out forwards}'
    + '.cn-omen.is-held{animation:none;opacity:1}.cn-omen.breathe{animation:cn-omen-in 1.2s ease-out forwards,cn-omen-b 2.8s 1.2s ease-in-out infinite alternate}'
    + '.cn-omen.is-held.breathe{animation:cn-omen-b 2.8s ease-in-out infinite alternate}'
    + '@keyframes cn-omen-in{to{opacity:1}}@keyframes cn-omen-b{from{opacity:1}to{opacity:.68}}';
  document.head.appendChild(s);
}
function omen(name, host, opts){
  opts = opts || {}; const o = OMEN[name]; host = host || document.getElementById('battlefieldEl');
  const lvl = levelOf(opts); if(!o || !host || lvl === 'none') return null;
  omenCss();
  host.querySelectorAll(':scope > .cn-omen').forEach(x=> x.remove());
  const el = document.createElement('div'); el.className = 'cn-omen' + (opts.held ? ' is-held' : '') + (lvl !== 'low' && !reducedOf(opts) ? ' breathe' : '');
  el.dataset.cine = name; el.setAttribute('aria-hidden', 'true');
  el.style.background = o[0] + ',linear-gradient(to bottom,rgba(' + o[1] + ',.66) 0%,rgba(' + o[1] + ',.3) 26%,rgba(' + o[1] + ',0) 52%)';
  host.insertBefore(el, host.firstChild);
  if(!opts.quiet && SND[o[2]]) SND[o[2]](...o[3]);
  return {el, stop: ()=> omenEnd(host)};
}
function omenEnd(host){
  const el = (host || document).querySelector(host ? ':scope > .cn-omen' : '#battlefieldEl > .cn-omen'); if(!el || el.dataset.out) return; el.dataset.out = '1';
  const a = +getComputedStyle(el).opacity || 0; el.style.animation = 'none'; el.style.opacity = a;
  try{ el.animate([{opacity: a}, {opacity: 0}], {duration: 450, easing: 'ease-in', fill: 'forwards'}); }catch(e){} setTimeout(()=> el.remove(), 470);
}
const API = {
  meteor: (el, o)=> run('meteor', el, o, meteor), eclipse: (el, o)=> run('eclipse', el, o, eclipse), lightning: (el, o)=> run('lightning', el, o, lightning),
  tidalWave: (el, o)=> run('tidalWave', el, o, tidalWave), earthquake: (el, o)=> run('earthquake', el, o, earthquake), eruption: (el, o)=> run('eruption', el, o, eruption),
  blizzard: (el, o)=> run('blizzard', el, o, blizzard), aurora: (el, o)=> run('aurora', el, o, aurora), wildfire: (el, o)=> run('wildfire', el, o, wildfire),
  swarm: (el, o)=> run('swarm', el, o, swarm), stampede: (el, o)=> run('stampede', el, o, stampede),
};
API.names = Object.keys(API).slice();
API.play = (name, el, o)=> API[name] ? API[name](el, o) : Promise.resolve();
API.running = ()=> ACTIVE.size;
API.omen = omen; API.omenEnd = omenEnd; API.omenNames = Object.keys(OMEN);
W.BramblewoodCinematic = API;
})();
(function(root){
'use strict';
if(typeof document === 'undefined') return;
const FX = root.FX = root.FX || {};
const M = FX.V = FX.V || {};
const TAG = 'v';
const G = ()=> (typeof gsap !== 'undefined' ? gsap : null);
const tileOf = el=> (el && el.querySelector && el.querySelector('.card-tile')) || el;
const centre = el=>{ const r = el.getBoundingClientRect(); return {x:r.left + r.width/2, y:r.top + r.height/2, w:r.width, h:r.height, r}; };
const rnd = (a, b)=> a + Math.random()*(b - a);
const call = fn=>{ try{ fn && fn(); }catch(e){} };
const later = (fn, ms)=>{ const g = G(), run = ()=> call(fn); if(g) g.delayedCall(Math.max(0, ms|0)/1000, run); else setTimeout(run, Math.max(0, ms|0)); };
const wait = ms=> new Promise(res=> later(res, ms));
const cssDone = new Set(); let cssEl = null, cssQ = [`.fx${TAG}{position:fixed; left:0; top:0; pointer-events:none; z-index:1200;}\n`];
function cssAdd(text){ const s = document.createElement('style'); s.textContent = text; if(cssEl) cssEl.after(s); else{ s.id = 'fx-' + TAG + '-style'; document.head.appendChild(s); } cssEl = s; }
function css(key, text){ if(cssDone.has(key)) return; cssDone.add(key); text = '\n/* ' + key + ' */\n' + text; if(cssQ) cssQ.push(text); else cssAdd(text); }
Promise.resolve().then(()=>{ const q = cssQ; cssQ = null; cssAdd(q.join('')); });
function layer(cls, html, host){
  const e = document.createElement('div'); e.className = 'fx' + TAG + ' ' + (cls || ''); e.setAttribute('aria-hidden', 'true');
  if(html) e.innerHTML = html; if(host) e.style.position = 'absolute'; (host || document.body).appendChild(e);
  if(!host) try{ Object.defineProperty(e, 'offsetParent', {value: document.body, configurable: true}); }catch(err){}
  return e;
}
Object.assign(M, {css, layer, later, wait, centre, tileOf, rnd});
M.hooks = M.hooks || {};
const RM = ()=>{ try{ return !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); }catch(e){ return false; } };
const speedOf = o=> Math.max(.5, Math.min(3, (o && o.speed) || 1));
const lowOf = o=> !!(o && o.level === 'low');
css('base', `.fxv-px{position:fixed; background:transparent; will-change:transform, opacity; contain:layout style;}
.fxv-box{position:fixed; will-change:transform, opacity; contain:layout style;}`);
const SPR_CACHE = new Map();
function sprite(name, px){
  const key = name + '|' + px; if(SPR_CACHE.has(key)) return SPR_CACHE.get(key);
  const d = SPRITES[name], rows = d.rows, pal = d.pal, sh = [];
  rows.forEach((r, y)=>{ for(let x = 0; x < r.length; x++){ const c = pal[r[x]]; if(c) sh.push(`${(x + 1)*px}px ${(y + 1)*px}px 0 ${c}`); } });
  const s = {sh: sh.join(','), w: rows[0].length*px, h: rows.length*px, px}; SPR_CACHE.set(key, s); return s;
}
const pxFor = w=> Math.max(2, Math.min(4, Math.round((w || 96) / 30)));
function pix(name, x, y, px, extra){
  const s = sprite(name, px), e = document.createElement('i'); e.className = 'fxv fxv-px'; e.setAttribute('aria-hidden', 'true');
  e.style.cssText = `width:${px}px; height:${px}px; box-shadow:${s.sh}; left:${(x - s.w/2 - px).toFixed(1)}px; top:${(y - s.h/2 - px).toFixed(1)}px; transform-origin:${px + s.w/2}px ${px + s.h/2}px;${extra || ''}`;
  document.body.appendChild(e); return e;
}
function play(el, kf, ms, o){
  o = o || {}; const d = Math.max(0, o.delay || 0); let a = null;
  try{ a = el.animate(kf, {duration: Math.max(16, ms), delay: d, easing: o.ease || 'linear', fill: 'both'}); }catch(e){}
  return new Promise(res=>{ let done = false; const end = ()=>{ if(done) return; done = true; if(!o.keep) el.remove(); else if(a) try{ a.cancel(); }catch(e){} res(); };
    if(a) a.onfinish = end; setTimeout(end, ms + d + 400); });
}
const steps = n=> `steps(${n}, end)`;
const all = ps=> Promise.all(ps).then(()=> undefined);
const SPRITES = {
  streak:  {pal:{w:'rgba(255,255,255,.95)', c:'rgba(170,230,255,.85)', b:'rgba(120,190,255,.55)'}, rows:[
    'w...w...w', 'w...w...w', 'c...w...c', 'c...c...c', 'b...c...b', '....c....', '....b....', 'w.......w', 'c...w...c', 'b...c...b', '....b....', '....b....']},
  dust:    {pal:{d:'#e8dcc0', e:'#b8a888'}, rows:['.d...d.', 'ded.ded', '.e...e.']},
  crest:   {pal:{w:'#ffffff', l:'#bfe8ff', b:'#5fb4ec', B:'#2f7fc4'}, rows:[
    '....ww....ww....', '..wwllw..wwllww.', '.wllbbllwllbbllw', 'wlbbbbbbbbbbbbbl', 'bbbBBBbbbbBBBbbb', 'BBBBBBBBBBBBBBBB']},
  sword:   {pal:{s:'#eef4ff', g:'#9aa7bd', h:'#ffcf4a', k:'#7a4a1e'}, rows:['......s', '.....ss', '....ss.', 'h..ss..', '.hss...', '.kh....', 'k.h....']},
  shield:  {pal:{o:'#1d4f86', b:'#4f9ae0', l:'#bfe0ff'}, rows:['.ooooo.', 'oblllbo', 'obbbbbo', 'obblbbo', '.obbbo.', '..obo..', '...o...']},
  shellL:  {pal:{s:'#fff7e6', e:'#e3cfa6', o:'#8a6a3a'}, rows:['o.o.o.', 'sosoxs', 'ssssss', 'esssss', '.eesss', '..eeee'].map(r=> r.replace(/x/g, 's'))},
  shellR:  {pal:{s:'#fff7e6', e:'#e3cfa6', o:'#8a6a3a'}, rows:['.o.o.o', 'ssosos', 'ssssss', 'sssse.', 'ssse..', 'eeee..']},
  spark:   {pal:{y:'#fff2a0', o:'#ffc23a'}, rows:['.y.', 'yoy', '.y.']},
  plus:    {pal:{g:'#7cf08a', d:'#2c8a3c'}, rows:['.dgd.', 'dgggd', 'ggggg', 'dgggd', '.dgd.'].map(r=> r)},
  dot:     {pal:{r:'#ffe066', o:'#c27a12'}, rows:['ro', 'oo']},
  cross:   {pal:{r:'#ff4d4d', d:'#8a1414', w:'#ffffff'}, rows:['...r...', '...r...', '.......', 'rr.w.rr', '.......', '...r...', '...r...']},
  ring:    {pal:{w:'#fff6d0', y:'#ffc23a'}, rows:[
    '..wwwwwwwww..', '.y.........y.', 'w...........w', 'w...........w', 'w...........w', 'w...........w', 'w...........w', 'w...........w', 'w...........w', 'w...........w', 'w...........w', '.y.........y.', '..wwwwwwwww..']},
  x2:      {pal:{r:'#ff6b3d', y:'#ffd166', d:'#4a0a02'}, rows:[
    'rr..rr.yyyy.', '.rrrr.....yy', '..rr....yyy.', '.rrrr..yy...', 'rr..rr.yyyyy', 'dd..dd.ddddd']},
  chip:    {pal:{a:'#8b7b6a', b:'#5a4c40'}, rows:['ab', 'bb']},
  berry:   {pal:{l:'#5cc65c', p:'#7a3fc4', h:'#c79bff', d:'#3c1f6e'}, rows:['..l.', '.ll.', 'pphp', 'pppp', 'dppd', '.dd.']},
  pip1:    {pal:{p:'#7a3fc4', o:'rgba(255,255,255,.35)'}, rows:['pp.oo.oo', 'pp.oo.oo']},
  pip2:    {pal:{p:'#7a3fc4', o:'rgba(255,255,255,.35)'}, rows:['pp.pp.oo', 'pp.pp.oo']},
  pip3:    {pal:{p:'#7a3fc4', o:'rgba(255,255,255,.35)'}, rows:['pp.pp.pp', 'pp.pp.pp']},
  heart:   {pal:{r:'#ff6b8b', w:'#ffd0dc', d:'#8a1c3a'}, rows:['.rr.rr.', 'rwrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...d...']},
  bracket: {pal:{s:'#c9c2b6', d:'#6d655a', h:'#efe9de'}, rows:['hssss', 'sdddd', 'sd...', 'sd...', 'sd...']},
  half:    {pal:{w:'#efe9de', d:'#4d463e'}, rows:['dw...d', '.w..d.', '.w.d..', '..d...', '.d.ww.', 'd...w.', '...w..', '...ww.']},
  blade:   {pal:{w:'#ffffff', s:'#cfe0ff', g:'#7f8ba3'}, rows:[
    'w.........', '.ws.......', '..ws......', '...ws.....', '....ws....', '.....ws...', '......ws..', '.......wsg', '........gg']},
  flash:   {pal:{w:'#ffffff', y:'#fff2a0'}, rows:['..w..', '.yw y'.replace(' ', 'y'), 'wwwww', 'yywyy'.replace(/./g, (c, i)=> i === 2 ? 'w' : 'y'), '..w..']},
  lock:    {pal:{g:'#ffcf4a', d:'#7a4a10', k:'#3a2208'}, rows:['.ddd.', 'd...d', 'd...d', 'ggggg', 'ggkgg', 'ggkgg', 'ggggg']},
  vine:    {pal:{g:'#3f9a3a', l:'#7cd06a', t:'#8a4a22'}, rows:['.g.', 'tg.', '.gl', '.g.', 'lgt', '.g.', '.g.', 'tgl', '.g.', '.g.']},
  bone:    {pal:{w:'#f2ead8', s:'#b9ae96'}, rows:['ww.....ww', 'wwwwwwwww', 'ss.....ss']},
  skull:   {pal:{w:'#f2ead8', s:'#b9ae96', k:'#1c1410'}, rows:['.wwwww.', 'wwwwwww', 'wkkwkkw', 'wkkwkkw', 'wwwkwww', '.wswsw.', '.s.s.s.']},
  eyes:    {pal:{r:'#ff3a2a'}, rows:['.rr.rr.', '.rr.rr.']},
  rune1:   {pal:{v:'#c99bff', c:'#7ef0ff'}, rows:['v.v.v', '.vcv.', 'vcccv', '.vcv.', 'v.v.v']},
  rune2:   {pal:{v:'#c99bff', c:'#7ef0ff'}, rows:['vvvvv', '..c..', '.ccc.', '..c..', 'vvvvv']},
  rune3:   {pal:{v:'#c99bff', c:'#7ef0ff'}, rows:['v...v', '.c.c.', '..v..', '.c.c.', 'v...v']},
  rune4:   {pal:{v:'#c99bff', c:'#7ef0ff'}, rows:['..v..', '.vcv.', 'vc.cv', '.vcv.', '..v..']},
  orb:     {pal:{w:'#ffffff', c:'#9ff6ff', v:'#b17cff'}, rows:['.vvv.', 'vcwcv', 'vwwwv', 'vcwcv', '.vvv.']},
  wave:    {pal:{w:'#ffffff', l:'#bfe8ff', b:'#4aa0e0'}, rows:['..www..', '.wlllw.', 'wllbllw', 'lbbbbbl']},
};
Object.assign(SPRITES, {
  gash:    {pal:{r:'#e0233a', w:'#fff4f4'}, rows:['........rw', '.......rwr', '......rwr.', '.....rwr..', '....rwr...', '...rwr....', '..rwr.....', '.rwr......', 'rwr.......', 'wr........']},
  drop:    {pal:{r:'#d81b2a', h:'#ff8a8a', d:'#7a0a14'}, rows:['.r.', 'rhr', 'rrr', '.d.']},
  hoof:    {pal:{b:'#5a3c20', l:'#8a6440'}, rows:['.b.b.', 'bl.lb', 'bb.bb', '.b.b.']},
  plate:   {pal:{s:'#4d5460', h:'#eef2f8', m:'#aab3c0', d:'#7c8594'}, rows:['.sssssss.', 'shhhhhhds', 'shmmmmmds', 'shmmmmmds', 'shmmmmmds', '.sdddddd.', '..sssss..']},
  shard:   {pal:{h:'#eef2f8', m:'#aab3c0', d:'#5d6470'}, rows:['hm..', 'mmm.', 'mmdd', '.dd.']},
  crack:   {pal:{w:'#2a2420'}, rows:['....w....', '...w.....', '...ww....', '....w....', '.ww.ww...', 'w....w...', '.....ww..', '......w..', '.....w.ww', '....w....']},
  crackB:  {pal:{w:'#eaf8ff', c:'#7fc8ff'}, rows:['....w....', '...wc....', '...ww....', '....wc...', '.wwcww...', 'w....w..c', '.....ww..', '...c..w..', '.....wcww', '....w....']},
  claw:    {pal:{r:'#c8102e', w:'#ffd0d0'}, rows:['..r..r..r', '..r..r..r', '.rw.rw.rw', '.rw.rw.rw', '.r..r..r.', 'rw.rw.rw.', 'r..r..r..', 'r..r..r..']},
  coil:    {pal:{g:'#5fae3a', y:'#e8d24a', G:'#3c7f24', d:'#244d16'}, rows:['..gg....gg....gg', '.gyyg..gyyg..gyy', 'gGGGGggGGGGggGGG', 'dddddddddddddddd']},
  web:     {pal:{w:'rgba(242,242,255,.95)'}, rows:['w....w....w', '.w..www..w.', '..ww.w.ww..', '.w.w.w.w.w.', '.w..www..w.', 'wwwww.wwwww', '.w..www..w.', '.w.w.w.w.w.', '..ww.w.ww..', '.w..www..w.', 'w....w....w']},
  tack:    {pal:{w:'rgba(242,242,255,.95)'}, rows:['ww', 'ww']},
  glare:   {pal:{k:'#1c1410', y:'#ffe066', r:'#e0301e'}, rows:['k.......k', '.kk...kk.', '.yrk.kry.', '.yy...yy.']},
  sweat:   {pal:{b:'#8fd4ff', w:'#ffffff'}, rows:['.b.', 'bwb', 'bbb', '.b.']},
  rot:     {pal:{g:'#b4f04a', G:'#6fc02a', d:'#2f5a14'}, rows:['..gg..', '.gGGg.', 'gGddGg', '.gGGgg', '..g.g.']},
  spore:   {pal:{s:'#e2ff9a'}, rows:['ss', 'ss']},
  corner:  {pal:{r:'#ff4d4d', d:'#8a1414'}, rows:['rrrr', 'rddd', 'rd..', 'rd..']},
  weak:    {pal:{r:'#ff2a2a', w:'#ffd0d0'}, rows:['..r..', '.rwr.', 'rwwwr', '.rwr.', '..r..']},
  glint:   {pal:{w:'#ffffff', c:'#bfeaff'}, rows:['.w.', 'wcw', '.w.']},
  feather: {pal:{k:'#1a1626', g:'#3d3a5c', s:'#8a7f9e'}, rows:['...k', '..kg', '.kgk', 'kgk.', 'gk..', 's...']},
  beak:    {pal:{k:'#3a2e2a', w:'#ffffff', o:'#f0b030'}, rows:['.kkk.', 'kkwkk', 'kkkkk', '.kok.', '..o..', '..o..']},
  moon:    {pal:{r:'#d4232f', R:'#8a0f1a', h:'#ff7a6a'}, rows:['..rrrrr..', '.rhhrrrr.', 'rhRRrrrrr', 'rrrrrrRrr', 'rrrrrRRrr', 'rRrrrrrrr', 'rRRrrrrRr', '.rrrrrrr.', '..rrrrr..']},
  flame:   {pal:{y:'#fff2a0', o:'#ff9a2a', r:'#e8461e', R:'#a0200e'}, rows:['..y..', '..yo.', '.yoo.', '.oroo', 'orrro', 'orRro', '.oRo.']},
  grub:    {pal:{g:'#efe0b8', h:'#7a5a2a'}, rows:['.ggh', 'ggg.']},
  quill:   {pal:{k:'#2e8f8a', g:'#d9fbf7', s:'#9a8a5a'}, rows:['...k', '..kg', '.kgk', 'kgk.', 'gk..', 's...']},
  leaf:    {pal:{g:'#4fae4a', l:'#a6e07a', d:'#6b4a1e'}, rows:['..gl', '.ggl', 'ggl.', 'd...']},
  arc:     {pal:{w:'rgba(225,238,255,.95)', b:'rgba(150,180,230,.8)'}, rows:['..wwwwwww..', '.b.......b.', 'w.........w']},
  dotW:    {pal:{w:'#f2e8d0'}, rows:['ww', 'ww']},
  paw:     {pal:{p:'#f2e8d0', d:'#8a7a5a'}, rows:['.p.p.', 'p...p', '.ppp.', 'ppppp', '.ddd.']},
  hammer:  {pal:{h:'#8a96a8', H:'#dfe6ee', w:'#8a5a2a', d:'#5a3a1a'}, rows:['hhhhh', 'hHHHh', 'hhhhh', '..w..', '..w..', '..w..', '..d..']},
});
Object.assign(SPRITES, {
  uparrow: {pal:{w:'#ffffff', y:'#ffe066', o:'#ffb02e'}, rows:['..w..', '.wyw.', 'wyyyw', '..y..', '..y..', '..o..']},
  skullS:  {pal:{w:'#efe8ff', k:'#2a1a3a'}, rows:['.www.', 'wwwww', 'wkwkw', 'wwwww', '.w.w.']},
  wisp:    {pal:{v:'rgba(200,170,255,.85)'}, rows:['.v.', 'v..', '.v.', '..v', '.v.', 'v..']},
  check:   {pal:{g:'#5ce87a', d:'#1f7a36'}, rows:['......g', '.....gd', 'g...gd.', 'gd.gd..', '.ggd...', '..d....']},
  bolt:    {pal:{w:'#fffbd0', c:'#8fe8ff', b:'rgba(120,200,255,.6)'}, rows:['.c....cc....', 'cwc..cwwc..c', 'w.wccw..wccw', 'b..wwb...ww.', '....b.....b.']},
  warn:    {pal:{y:'#ffd23a', k:'#1a1208', o:'#c98a10'}, rows:['....y....', '...yky...', '...yky...', '..yykyy..', '..yykyy..', '.yyyyyyy.', '.yyykyyy.', 'ooooooooo']},
  bang:    {pal:{k:'#ffd23a', d:'#7a4a08'}, rows:['kk', 'kk', 'kd', '..', 'kk']},
  shardR:  {pal:{r:'#ff5a6a', R:'#9a1020'}, rows:['.r.', 'rRr', '.R.']},
  heartX:  {pal:{r:'#ff4d6d', w:'#ffd0dc', k:'#3a0a14', d:'#8a1c3a'}, rows:['.rr.rr.', 'rwrkrrr', 'rrrkrrr', '.rrkrr.', '..rkr..', '...d...']},
  minus1:  {pal:{w:'#ffe066', k:'#3a2a08'}, rows:['....w.', '...ww.', 'ww..w.', 'kk..w.', '...www']},
});
SPRITES.ringG = {pal:{w:'#c8ffd4', y:'#2fbf5a'}, rows:SPRITES.ring.rows};
SPRITES.ringY = {pal:{w:'#ffe066', y:'#1a1208'}, rows:SPRITES.ring.rows};
SPRITES.ringR = {pal:{w:'#ff7a7a', y:'#b0101e'}, rows:SPRITES.ring.rows};
SPRITES.podL = {pal:{s:'#a8b86a', e:'#6f7f3a', o:'#3f4a1e'}, rows:SPRITES.shellL.rows};
SPRITES.podR = {pal:{s:'#a8b86a', e:'#6f7f3a', o:'#3f4a1e'}, rows:SPRITES.shellR.rows};
Object.assign(SPRITES, {
  nose:    {pal:{k:'#3a2420', p:'#e88a9a', h:'#ffd0d8'}, rows:['.kkkkk.', 'kpphppk', 'kpppppk', 'pkkpkkp', '.ppppp.']},
  ram:     {pal:{w:'#b07a3e', d:'#7a4e22', k:'#3e2610', i:'#8d939c', I:'#d6dbe2'}, rows:['.kkkkkkkkkkkk...', 'kwwwwdwwwwwdwkII', 'kwdwwwwwdwwwwkiI', 'kwwwdwwwwwdwwkiI', 'kddddddddddddkII', '.kkkkkkkkkkkk...']},
  brick:   {pal:{r:'#c4622e', d:'#7a3412'}, rows:['rrrd', 'rrrd', 'dddd']},
  splint:  {pal:{w:'#c8935a', d:'#6e4520'}, rows:['w..', '.wd', '..d']},
  stake:   {pal:{w:'#c08a4a', b:'#8a5a2a', k:'#4a2e14'}, rows:['..k..', '.kwk.', 'kwwbk', 'kwbbk', 'kwwbk', 'kwbbk', 'kwwbk', 'kbbbk', 'kkkkk']},
  lash:    {pal:{r:'#d9c08a', d:'#8a7040'}, rows:['rdrdrdrdrdrdrdr']},
  wolf:    {pal:{k:'#2e3440', g:'#8b95a5', l:'#c9d0db', y:'#ffd23a', w:'#f2f2f2'}, rows:['k.....k', 'kk...kk', 'kgkkkgk', 'kgggggk', 'kgykygk', '.kglgk.', '..kwk..', '...k...']},
  crowd:   {pal:{o:'#e8a04a', b:'#8a5226'}, rows:['.bb..oo..bb.', '.bb..oo..bb.', '....oooo....', 'bbbboooobbbb', 'bbbboooobbbb', 'bbbboooobbbb']},
  cardB:   {pal:{k:'#3a2a14', b:'#6a4ac4', y:'#ffd23a'}, rows:['kkkkk', 'kbbbk', 'kbybk', 'kbbbk', 'kbybk', 'kbbbk', 'kkkkk']},
});
SPRITES.scent = {pal:{v:'rgba(255,214,140,.95)'}, rows:SPRITES.wisp.rows};
SPRITES.crown = {pal:{y:'#ffd23a', o:'#c98a10', w:'#fff6d0', r:'#e0301e', b:'#3f7fe0'}, rows:['w....y....w', 'y...yyy...y', 'yy.yyyyy.yy', 'yyyyyryyyyy', 'ywyyyyyyywy', 'obooorooobo', 'ooooooooooo']};
SPRITES.mote = {pal:{c:'#9ff6ff', v:'#c99bff'}, rows:['.c.', 'cvc', '.c.']};
const CUES = {
  swiftZip(P){ P.fnoise(0.16, 0.06, {type:'bandpass', freq:900, freqEnd:5200, q:1.4, attack:0.004}); P.sweep(500, 1900, 0.09, 'triangle', 0.035, 0.01); },
  tideLap(P){ P.fnoise(0.32, 0.05, {type:'lowpass', freq:1400, freqEnd:380, attack:0.05}); P.sweep(380, 760, 0.07, 'sine', 0.04, 0.16); },
  shellCrack(P){ P.fnoise(0.03, 0.12, {type:'highpass', freq:2600, attack:0.001}); P.tone(1250, 0.03, 'square', 0.02, 0.025); P.sweep(1800, 2600, 0.08, 'sine', 0.04, 0.09); },
  reachCreak(P){ P.sweep(220, 520, 0.18, 'sawtooth', 0.018); P.tone(2400, 0.02, 'square', 0.025, 0.19); },
  mightyThud(P){ P.sweep(150, 45, 0.22, 'sine', 0.16); P.fnoise(0.12, 0.08, {type:'lowpass', freq:900, freqEnd:200, attack:0.002, crackle:0.04}); },
  berryPlip(P){ P.sweep(700, 1300, 0.06, 'sine', 0.05); P.tone(1560, 0.05, 'sine', 0.02, 0.05); },
  berryMunch(P){ [0, 0.09, 0.18].forEach(d=> P.fnoise(0.04, 0.05, {type:'bandpass', freq:1800, q:2, attack:0.002, delay:d})); P.tone(990, 0.12, 'sine', 0.03, 0.26); },
  sturdyThunk(P){ P.tone(180, 0.09, 'square', 0.05); P.fnoise(0.06, 0.07, {type:'bandpass', freq:600, q:1.2, attack:0.001}); P.tone(120, 0.12, 'triangle', 0.07, 0.02); },
  twinShing(P){ P.fnoise(0.09, 0.05, {type:'highpass', freq:4200, attack:0.002}); P.sweep(2200, 3400, 0.08, 'triangle', 0.025, 0.005);
    P.fnoise(0.09, 0.05, {type:'highpass', freq:5200, attack:0.002, delay:0.1}); P.sweep(2800, 4200, 0.08, 'triangle', 0.025, 0.105); },
  cageSlam(P){ P.tone(95, 0.25, 'square', 0.07); P.fnoise(0.18, 0.1, {type:'lowpass', freq:1600, freqEnd:300, attack:0.001});
    [0.16, 0.21, 0.27, 0.34].forEach((d, i)=> P.tone(1800 + i*230, 0.03, 'square', 0.018, d)); },
  boneClatter(P){ for(let i = 0; i < 7; i++) P.fnoise(0.025, 0.06, {type:'bandpass', freq:1400 + (i % 3)*600, q:3, attack:0.001, delay:i*0.07 + Math.random()*0.03});
    P.sweep(90, 60, 0.6, 'sine', 0.07, 0.55); },
  runeHum(P){ P.sweep(160, 640, 0.9, 'triangle', 0.035); P.sweep(320, 1280, 0.9, 'sine', 0.02); P.fnoise(0.25, 0.08, {type:'bandpass', freq:2400, freqEnd:600, q:0.8, attack:0.004, delay:0.95}); P.tone(1320, 0.3, 'sine', 0.03, 0.95); },
  candleCatch(P){ P.fnoise(0.14, 0.05, {type:'bandpass', freq:700, freqEnd:2600, q:1.1, attack:0.01}); P.tone(1760, 0.06, 'sine', 0.02, 0.1); },
  riteLift(P){ [523, 784, 1046].forEach((f, i)=> P.tone(f, 0.35, 'sine', 0.03, i*0.08)); P.fnoise(0.4, 0.03, {type:'highpass', freq:3000, freqEnd:6000, attack:0.1}); },
  seaSurge(P){ P.fnoise(1.1, 0.08, {type:'lowpass', freq:500, freqEnd:1600, attack:0.4}); P.sweep(70, 110, 1.0, 'sine', 0.08); P.fnoise(0.5, 0.06, {type:'bandpass', freq:900, freqEnd:300, q:0.7, attack:0.05, delay:1.0}); },
};
Object.assign(CUES, {
  gashRip(P){ P.fnoise(0.1, 0.09, {type:'highpass', freq:2400, freqEnd:900, attack:0.002}); [0.12, 0.2, 0.27].forEach(d=> P.tone(420 - d*500, 0.04, 'sine', 0.03, d)); },
  stampRumble(P){ for(let i = 0; i < 5; i++) P.fnoise(0.05, 0.06, {type:'lowpass', freq:500, attack:0.003, delay:i*0.04}); P.sweep(110, 50, 0.2, 'sine', 0.12, 0.2); },
  plateShatter(P){ P.tone(1900, 0.05, 'square', 0.03); P.fnoise(0.16, 0.09, {type:'highpass', freq:3000, attack:0.001, delay:0.1, crackle:0.05}); P.tone(2600, 0.08, 'triangle', 0.025, 0.12); },
  cullRake(P){ [0, 0.05, 0.1].forEach((d, i)=> P.fnoise(0.05, 0.06, {type:'bandpass', freq:2200 + i*500, q:2, attack:0.002, delay:d})); },
  coilSqueeze(P){ P.sweep(260, 150, 0.3, 'sawtooth', 0.018); P.fnoise(0.22, 0.04, {type:'bandpass', freq:700, q:3, attack:0.03}); },
  webSpin(P){ P.sweep(1400, 2400, 0.16, 'sine', 0.025); P.fnoise(0.25, 0.03, {type:'highpass', freq:4500, attack:0.02, delay:0.05}); P.tone(980, 0.08, 'triangle', 0.02, 0.24); },
  glareGrowl(P){ P.sweep(120, 85, 0.32, 'sawtooth', 0.04); P.fnoise(0.3, 0.04, {type:'lowpass', freq:400, attack:0.04, crackle:0.03}); },
  rotCreep(P){ P.fnoise(0.34, 0.05, {type:'bandpass', freq:500, freqEnd:240, q:1.5, attack:0.06}); P.sweep(300, 180, 0.3, 'triangle', 0.02, 0.05); },
  lockOn(P){ P.tone(1700, 0.03, 'square', 0.02); P.tone(1700, 0.03, 'square', 0.02, 0.07); P.tone(2400, 0.09, 'sine', 0.03, 0.15); },
  crowCaw(P){ P.sweep(900, 620, 0.12, 'sawtooth', 0.025); P.sweep(860, 600, 0.12, 'sawtooth', 0.02, 0.16); P.fnoise(0.2, 0.03, {type:'bandpass', freq:1800, q:1, attack:0.01, delay:0.05}); },
  peck(P){ [0, 0.09, 0.18].forEach(d=> { P.tone(1500, 0.02, 'square', 0.025, d); P.fnoise(0.02, 0.04, {type:'highpass', freq:3000, attack:0.001, delay:d}); }); P.tone(880, 0.1, 'sine', 0.025, 0.28); },
  moonPulse(P){ P.tone(110, 0.5, 'sine', 0.08); P.tone(165, 0.5, 'triangle', 0.03, 0.02); P.sweep(220, 330, 0.35, 'sine', 0.025, 0.2); },
  flameUp(P){ P.fnoise(0.3, 0.06, {type:'bandpass', freq:600, freqEnd:2200, q:0.8, attack:0.03, crackle:0.04}); P.sweep(300, 600, 0.25, 'triangle', 0.025); },
  broodPop(P){ [0, 0.05, 0.1, 0.14].forEach((d, i)=> P.sweep(500 + i*120, 900 + i*150, 0.04, 'sine', 0.03, d)); P.fnoise(0.12, 0.05, {type:'bandpass', freq:1200, q:1.5, attack:0.002}); },
  quillGlint(P){ P.fnoise(0.1, 0.03, {type:'highpass', freq:5000, attack:0.01}); P.tone(2640, 0.12, 'sine', 0.025, 0.08); P.tone(3520, 0.1, 'sine', 0.015, 0.12); },
  leafSwirl(P){ P.fnoise(0.4, 0.04, {type:'bandpass', freq:1500, freqEnd:3500, q:1.2, attack:0.08}); P.sweep(660, 990, 0.3, 'sine', 0.02, 0.1); },
  howlRing(P){ P.sweep(320, 620, 0.35, 'sine', 0.05); P.sweep(620, 520, 0.3, 'sine', 0.04, 0.35); P.sweep(480, 920, 0.3, 'triangle', 0.015, 0.05); },
  hammerTink(P){ [0, 0.2].forEach(d=>{ P.tone(1800, 0.05, 'square', 0.03, d); P.tone(2700, 0.08, 'sine', 0.025, d + 0.005); P.fnoise(0.04, 0.05, {type:'highpass', freq:4000, attack:0.001, delay:d}); }); },
  trigRise(P){ P.sweep(520, 1560, 0.16, 'triangle', 0.035); P.tone(1560, 0.06, 'sine', 0.02, 0.15); },
  trigWisp(P){ P.sweep(700, 300, 0.2, 'sine', 0.03); P.fnoise(0.2, 0.025, {type:'bandpass', freq:900, freqEnd:400, q:2, attack:0.04}); },
  trigClash(P){ P.fnoise(0.06, 0.07, {type:'highpass', freq:3800, attack:0.001}); P.tone(2100, 0.07, 'square', 0.02, 0.01); P.tone(1400, 0.1, 'triangle', 0.025, 0.03); },
  trigCheck(P){ P.tone(880, 0.06, 'sine', 0.035); P.tone(1320, 0.12, 'sine', 0.035, 0.07); },
  trigStruck(P){ P.fnoise(0.05, 0.06, {type:'lowpass', freq:900, freqEnd:300, attack:0.002}); P.tone(262, 0.07, 'triangle', 0.035); P.tone(587, 0.06, 'triangle', 0.028, 0.06); P.tone(880, 0.1, 'sine', 0.022, 0.11); },
  wetZap(P){ P.fnoise(0.08, 0.07, {type:'highpass', freq:3000, attack:0.001, crackle:0.06}); [0.07, 0.14, 0.21].forEach(d=> P.fnoise(0.05, 0.05, {type:'bandpass', freq:2400, q:2, attack:0.001, delay:d})); P.tone(140, 0.2, 'sawtooth', 0.02); },
  warnPulse(P){ [0, 0.12].forEach(d=> P.tone(1240, 0.08, 'square', 0.03, d)); P.sweep(900, 600, 0.2, 'triangle', 0.02, 0.24); },
  rendBurst(P){ P.fnoise(0.18, 0.09, {type:'bandpass', freq:1600, freqEnd:500, q:1, attack:0.002}); P.sweep(600, 200, 0.22, 'sawtooth', 0.025, 0.02); },
  tokenTock(P){ P.tone(1100, 0.03, 'square', 0.02); P.tone(740, 0.06, 'sine', 0.025, 0.04); },
  iceCrack(P){ P.fnoise(0.04, 0.1, {type:'highpass', freq:3500, attack:0.001}); P.fnoise(0.05, 0.07, {type:'highpass', freq:2800, attack:0.001, delay:0.08}); P.tone(3200, 0.12, 'sine', 0.02, 0.12); },
});
Object.assign(CUES, {
  sniff(P){ [0, 0.13].forEach(d=> P.fnoise(0.07, 0.05, {type:'bandpass', freq:2200, freqEnd:3400, q:1.6, attack:0.01, delay:d})); P.tone(1480, 0.08, 'sine', 0.025, 0.27); },
  countTick(P, n){ n = Math.max(1, Math.min(10, n | 0 || 4)); for(let i = 0; i < n; i++) P.tone(880 + i*70, 0.025, 'square', 0.016, i*0.045);
    P.tone(1320, 0.14, 'sine', 0.03, n*0.045 + 0.02); P.tone(1760, 0.12, 'sine', 0.02, n*0.045 + 0.07); },
});
Object.assign(CUES, {
  crownClang(P){ P.tone(660, 0.18, 'triangle', 0.05); P.tone(990, 0.24, 'sine', 0.03, 0.02); P.fnoise(0.08, 0.06, {type:'highpass', freq:3500, attack:0.001}); },
  sigilChime(P){ P.sweep(440, 880, 0.2, 'sine', 0.03); [1320, 1760].forEach((f, i)=> P.tone(f, 0.14, 'sine', 0.02, 0.12 + i*0.07)); },
});
Object.assign(CUES, {
  sporeWarp(P){ P.sweep(330, 250, 0.45, 'sine', 0.03); P.sweep(250, 370, 0.45, 'sine', 0.025, 0.45); P.fnoise(0.8, 0.025, {type:'bandpass', freq:900, freqEnd:400, q:3, attack:0.2}); },
  sporePop(P){ P.sweep(620, 1240, 0.06, 'sine', 0.03); P.fnoise(0.09, 0.04, {type:'bandpass', freq:1600, q:1.4, attack:0.003, delay:0.04}); },
  iceFall(P){ P.fnoise(0.12, 0.08, {type:'highpass', freq:3200, attack:0.001}); [0.1, 0.19].forEach((d, i)=> P.tone(2600 - i*500, 0.08, 'sine', 0.025, d)); P.sweep(140, 60, 0.25, 'sine', 0.08, 0.08); },
});
M.CUES = Object.keys(CUES);
function soundKit(){
  const S = (typeof SoundKit !== 'undefined') ? SoundKit : null; if(!S || !S.prim) return null;
  if(!S.__fxv){ Object.keys(CUES).forEach(k=>{ if(typeof S[k] !== 'function') S[k] = (...a)=>{ try{ CUES[k](S.prim, ...a); }catch(e){} }; }); S.__fxv = true; }
  return S;
}
const snd = (name, ...a)=> later(()=>{ const S = soundKit(); if(S && typeof S[name] === 'function') S[name](...a); }, 0);
M.sound = snd;
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', soundKit); else later(soundKit, 0);
M.swiftDash = function(att, o){
  o = o || {}; if(!att || RM()) return Promise.resolve(); const c = centre(tileOf(att)); if(!c.w) return Promise.resolve();
  const px = pxFor(c.w) + 1, up = o.up !== false, sp = speedOf(o), dy = up ? 1 : -1;
  const st = pix('streak', c.x, c.y + dy*c.h*.42, px, up ? '' : 'rotate:180deg;');
  const ps = [play(st, [{transform:'translateY(0) scaleY(.4)', opacity:0}, {transform:`translateY(${(dy*c.h*.18).toFixed(0)}px) scaleY(1.15)`, opacity:1, offset:.35},
    {transform:`translateY(${(dy*c.h*.5).toFixed(0)}px) scaleY(1.3)`, opacity:0}], 320/sp, {ease:steps(6)})];
  if(!lowOf(o)){ const du = pix('dust', c.x, c.y + dy*c.h*.5, px);
    ps.push(play(du, [{transform:'scale(.5)', opacity:.9}, {transform:'scale(1.6)', opacity:0}], 280/sp, {ease:steps(4)})); }
  return all(ps);
};
M.tideCrest = function(el, o){
  o = o || {}; if(!el || RM()) return Promise.resolve(); const c = centre(tileOf(el)); if(!c.w) return Promise.resolve();
  const px = pxFor(c.w), sp = speedOf(o), ebb = o.kind === 'ebb', ps = [];
  if(!lowOf(o)){ const cr = pix('crest', c.x, c.y + c.h*.42, px), h = sprite('crest', px).h;
    ps.push(play(cr, [{transform:`translateY(${h}px)`, opacity:0}, {transform:'translateY(0)', opacity:1, offset:.4}, {transform:'translateY(0)', opacity:1, offset:.7},
      {transform:`translateY(${h}px)`, opacity:0}], 360/sp, {ease:steps(6)})); }
  if(o.icon === false) return all(ps);
  const ic = pix(ebb ? 'shield' : 'sword', c.x + c.w*.3, c.y - c.h*.36, px);
  ps.push(play(ic, [{transform:'scale(0)', opacity:0}, {transform:'scale(1.3)', opacity:1, offset:.3}, {transform:'translateY(0) scale(1)', opacity:1, offset:.6},
    {transform:`translateY(${-c.h*.12}px) scale(1)`, opacity:0}], 360/sp, {ease:steps(6), delay:60/sp}));
  return all(ps);
};
M.hatchPop = function(el, o){
  o = o || {}; if(!el || RM()) return Promise.resolve(); const c = centre(tileOf(el)); if(!c.w) return Promise.resolve();
  const px = pxFor(c.w), sp = speedOf(o), y = c.y - c.h*.3, ps = [];
  [['shellL', -1], ['shellR', 1]].forEach(([n, s])=>{ const e = pix(n, c.x + s*sprite(n, px).w*.5, y, px);
    ps.push(play(e, [{transform:'translate(0,0) rotate(0deg)', opacity:1}, {transform:`translate(${s*c.w*.32}px, ${-c.h*.16}px) rotate(${s*50}deg)`, opacity:1, offset:.6},
      {transform:`translate(${s*c.w*.42}px, ${-c.h*.02}px) rotate(${s*80}deg)`, opacity:0}], 380/sp, {ease:steps(7)})); });
  if(!lowOf(o)) for(let i = 0; i < 4; i++){ const a = -Math.PI*(.15 + .7*i/3), e = pix('spark', c.x, y, px);
    ps.push(play(e, [{transform:'translate(0,0) scale(.6)', opacity:1}, {transform:`translate(${Math.cos(a)*c.w*.42}px, ${Math.sin(a)*c.h*.3}px) scale(1.2)`, opacity:0}], 300/sp, {ease:steps(5), delay:40/sp})); }
  const pl = pix('plus', c.x, c.y, px);
  ps.push(play(pl, [{transform:'translateY(0) scale(.4)', opacity:0}, {transform:`translateY(${-c.h*.1}px) scale(1.2)`, opacity:1, offset:.4}, {transform:`translateY(${-c.h*.26}px) scale(1)`, opacity:0}], 360/sp, {ease:steps(6), delay:20/sp}));
  return all(ps);
};
M.reachArc = function(att, tgt, o){
  o = o || {}; if(!tgt || RM()) return Promise.resolve(); const b = centre(tileOf(tgt)); if(!b.w) return Promise.resolve();
  const a = att ? centre(tileOf(att)) : null, px = pxFor(b.w) + 1, sp = speedOf(o), ps = [];
  if(a && a.w && !lowOf(o)){ const n = 6, mx = (a.x + b.x)/2, my = Math.min(a.y, b.y) - Math.abs(a.x - b.x)*.35 - 12;
    for(let i = 1; i <= n; i++){ const t = i/(n + 1), x = (1 - t)*(1 - t)*a.x + 2*(1 - t)*t*mx + t*t*b.x, y = (1 - t)*(1 - t)*a.y + 2*(1 - t)*t*my + t*t*b.y, d = pix('dot', x, y, px);
      ps.push(play(d, [{opacity:0}, {opacity:1, offset:.2}, {opacity:1, offset:.7}, {opacity:0}], 300/sp, {ease:steps(3), delay:(i*25)/sp})); } }
  const x = pix('cross', b.x, b.y, px);
  ps.push(play(x, [{transform:'scale(1.8) rotate(45deg)', opacity:0}, {transform:'scale(1) rotate(0deg)', opacity:1, offset:.45}, {transform:'scale(1)', opacity:1, offset:.8}, {transform:'scale(1.1)', opacity:0}], 380/sp, {ease:steps(5), delay:60/sp}));
  return all(ps);
};
M.mightySlam = function(tgt, o){
  o = o || {}; if(!tgt || RM()) return Promise.resolve(); const c = centre(tileOf(tgt)); if(!c.w) return Promise.resolve();
  const px = pxFor(c.w), sp = speedOf(o), ps = [];
  const rg = pix('ring', c.x, c.y, px);
  ps.push(play(rg, [{transform:'scale(.4)', opacity:1}, {transform:'scale(1.6)', opacity:.9, offset:.5}, {transform:'scale(2.3)', opacity:0}], 340/sp, {ease:steps(5)}));
  const st = pix('x2', c.x + c.w*.18, c.y - c.h*.2, px + 1);
  ps.push(play(st, [{transform:'scale(2.2) rotate(-12deg)', opacity:0}, {transform:'scale(1) rotate(-8deg)', opacity:1, offset:.3}, {transform:'scale(1) rotate(-8deg)', opacity:1, offset:.8}, {transform:'scale(1.05) rotate(-8deg)', opacity:0}], 380/sp, {ease:steps(4)}));
  if(!lowOf(o)) for(let i = 0; i < 4; i++){ const ang = Math.PI*(1.1 + i*.27), e = pix('chip', c.x, c.y + c.h*.3, px);
    ps.push(play(e, [{transform:'translate(0,0)', opacity:1}, {transform:`translate(${Math.cos(ang)*c.w*.5}px, ${Math.sin(ang)*c.h*.32}px)`, opacity:1, offset:.6}, {transform:`translate(${Math.cos(ang)*c.w*.6}px, ${c.h*.05}px)`, opacity:0}], 340/sp, {ease:steps(5)})); }
  return all(ps);
};
M.berryPop = function(el, o){
  o = o || {}; if(!el || RM()) return Promise.resolve(); const c = centre(tileOf(el)); if(!c.w) return Promise.resolve();
  const px = pxFor(c.w), sp = speedOf(o), n = Math.max(1, Math.min(3, o.total | 0 || 1)), ps = [];
  const b = pix('berry', c.x, c.y - c.h*.3, px);
  ps.push(play(b, [{transform:'translateY(0) scale(.3)', opacity:0}, {transform:`translateY(${-c.h*.16}px) scale(1.2)`, opacity:1, offset:.35}, {transform:`translateY(${-c.h*.08}px) scale(1)`, opacity:1, offset:.6},
    {transform:`translateY(${-c.h*.1}px) scale(.9)`, opacity:0}], 360/sp, {ease:steps(6)}));
  if(!lowOf(o)){ const p = pix('pip' + n, c.x, c.y - c.h*.5, px);
    ps.push(play(p, [{opacity:0}, {opacity:1, offset:.3}, {opacity:1, offset:.8}, {opacity:0}], 360/sp, {ease:steps(3), delay:80/sp})); }
  return all(ps);
};
M.berryEat = function(el, to, o){
  o = o || {}; if(!el || RM()) return Promise.resolve(); const a = centre(tileOf(el)); if(!a.w) return Promise.resolve();
  const b = to ? centre(tileOf(to)) : a, px = pxFor(a.w), sp = speedOf(o), ps = [], k = lowOf(o) ? 1 : Math.max(1, Math.min(5, o.n || 3));
  for(let i = 0; i < k; i++){ const e = pix('berry', a.x + (i - 1)*a.w*.16, a.y - a.h*.3, px), dx = b.x - a.x - (i - 1)*a.w*.16, dy = (b.y - b.h*.1) - (a.y - a.h*.3);
    ps.push(play(e, [{transform:'translate(0,0)', opacity:1}, {transform:`translate(${dx*.5}px, ${dy*.5 - 30}px)`, opacity:1, offset:.5}, {transform:`translate(${dx}px, ${dy}px) scale(.6)`, opacity:0}], 320/sp, {ease:steps(6), delay:(i*50)/sp})); }
  const h = pix('heart', b.x, b.y - b.h*.1, px);
  ps.push(play(h, [{transform:'scale(.3)', opacity:0}, {transform:'scale(1.3)', opacity:1, offset:.4}, {transform:`translateY(${-b.h*.15}px) scale(1)`, opacity:0}], 260/sp, {ease:steps(5), delay:300/sp}));
  return all(ps);
};
M.sturdyBrace = function(tgt, o){
  o = o || {}; if(!tgt || RM()) return Promise.resolve(); const c = centre(tileOf(tgt)); if(!c.w) return Promise.resolve();
  const px = pxFor(c.w), sp = speedOf(o), s = sprite('bracket', px), ps = [], hw = c.w/2 - s.w/2 + px, hh = c.h/2 - s.h/2 + px;
  [[-1, -1, 0], [1, -1, 90], [1, 1, 180], [-1, 1, 270]].forEach(([sx, sy, rot])=>{ const e = pix('bracket', c.x + sx*hw, c.y + sy*hh, px, `rotate:${rot}deg;`);
    ps.push(play(e, [{transform:`translate(${sx*c.w*.18}px, ${sy*c.h*.14}px)`, opacity:0}, {transform:'translate(0,0)', opacity:1, offset:.35},
      {transform:`translate(${-sx*px}px, 0)`, opacity:1, offset:.5}, {transform:'translate(0,0)', opacity:1, offset:.75}, {transform:'translate(0,0)', opacity:0}], 380/sp, {ease:steps(6)})); });
  if(!lowOf(o)){ const h = pix('half', c.x, c.y, px);
    ps.push(play(h, [{transform:'scale(1.8)', opacity:0}, {transform:'scale(1)', opacity:1, offset:.35}, {transform:'scale(1)', opacity:1, offset:.8}, {opacity:0}], 360/sp, {ease:steps(4), delay:40/sp})); }
  return all(ps);
};
M.twinSlash = function(att, o){
  o = o || {}; if(!att || RM()) return Promise.resolve(); const c = centre(tileOf(att)); if(!c.w) return Promise.resolve();
  const px = pxFor(c.w) + 1, sp = speedOf(o), ps = [], d = c.w*.42;
  [[1, 0], [-1, 90]].slice(0, lowOf(o) ? 1 : 2).forEach(([s, delay])=>{ const e = pix('blade', c.x, c.y, px, s < 0 ? 'scale:-1 1;' : '');
    ps.push(play(e, [{transform:`translate(${-s*d}px, ${-d}px)`, opacity:0}, {transform:'translate(0,0)', opacity:1, offset:.45}, {transform:`translate(${s*d*.6}px, ${d*.6}px)`, opacity:0}], 260/sp, {ease:steps(5), delay:delay/sp})); });
  const f = pix('flash', c.x, c.y, px);
  ps.push(play(f, [{transform:'scale(.4)', opacity:0}, {transform:'scale(1.6)', opacity:1, offset:.4}, {transform:'scale(2)', opacity:0}], 200/sp, {ease:steps(4), delay:150/sp}));
  return all(ps);
};
css('field', `.fxv-field{position:absolute; inset:0; z-index:-1; pointer-events:none; overflow:hidden; border-radius:inherit; contain:strict;}
.fxv-field > i{position:absolute; display:block;}
.fxv-field .fxv-glow{inset:0;}
.fxv-field .fxv-c{top:-12%; width:2px; height:112%; will-change:transform;}
.fxv-field .fxv-c::before{content:''; position:absolute; left:0; top:0; width:2px;}
.fxv-field .fxv-r{left:0; width:100%; height:2px; will-change:transform;}
.fxv-field .fxv-r::before{content:''; position:absolute; right:0; top:0; height:1px;}
.fxv-f-storm .fxv-c::before{height:10px; background:rgba(205,225,255,.6);}
.fxv-f-storm .fxv-c{animation-name:fxvFall; rotate:12deg; top:-20%; height:125%;} /* 2026-12-17 (RAINFX1): 12deg, the one rain angle (.field-rain) */
.fxv-f-frost .fxv-c::before{width:3px; height:3px; background:rgba(255,255,255,.88);} .fxv-f-frost .fxv-c.s::before{width:2px; height:2px; background:rgba(230,240,255,.65);} .fxv-f-frost .fxv-c{animation-name:fxvSway;}
.fxv-f-ash .fxv-c::before{width:2px; height:2px; background:rgba(170,165,160,.8);} .fxv-f-ash .fxv-c.s::before{background:rgba(255,140,60,.95);} .fxv-f-ash .fxv-c{animation-name:fxvSway;}
.fxv-f-heat .fxv-c{top:0; height:100%;} .fxv-f-heat .fxv-c::before{top:auto; bottom:0; height:2px; background:rgba(255,196,90,.8);} .fxv-f-heat .fxv-c.s::before{background:rgba(255,240,170,.9);} .fxv-f-heat .fxv-c{animation-name:fxvRise;}
.fxv-f-sand .fxv-r::before{width:8px; background:rgba(236,206,150,.7);} .fxv-f-sand .fxv-r.s::before{width:4px; background:rgba(210,175,120,.5);} .fxv-f-sand .fxv-r{animation-name:fxvBlow;}
.fxv-f-spore .fxv-c{top:0; height:100%; animation-name:fxvRise;} .fxv-f-spore .fxv-c::before{top:auto; bottom:0; width:3px; height:3px; background:rgba(214,255,140,.75);} .fxv-f-spore .fxv-c.s::before{width:2px; height:2px; background:rgba(150,220,90,.6);}
.fxv-f-funky .fxv-c{top:0; height:100%; animation-name:fxvRise;} .fxv-f-funky .fxv-c::before{top:auto; bottom:0; width:3px; height:3px; background:rgba(140,200,255,.8);} .fxv-f-funky .fxv-c.s::before{background:rgba(255,140,215,.8);} .fxv-f-funky .fxv-c:nth-child(3n)::before{background:rgba(160,235,100,.8);}
.fxv-f-funky .fxv-glow{background:radial-gradient(ellipse 30% 30% at 20% 80%, rgba(120,190,255,.16), transparent 70%), radial-gradient(ellipse 30% 30% at 50% 70%, rgba(255,120,210,.15), transparent 70%), radial-gradient(ellipse 30% 30% at 80% 85%, rgba(150,230,90,.15), transparent 70%); background-size:200% 100%; animation:fxvFunk 12s steps(120) infinite alternate;}
@keyframes fxvFunk{from{background-position:0% 0%;} to{background-position:100% 0%;}}
.fxv-f-leaf .fxv-c{animation-name:fxvSway;} .fxv-f-leaf .fxv-c::before{width:4px; height:2px; background:rgba(120,190,80,.8);} .fxv-f-leaf .fxv-c.s::before{width:3px; height:2px; background:rgba(200,170,70,.75);}
.fxv-field .fxv-c, .fxv-field .fxv-r{animation-iteration-count:infinite;}
@keyframes fxvFall{from{transform:translateY(0);} to{transform:translateY(100%);}}
@keyframes fxvSway{from{transform:translate(0, 0);} 50%{transform:translate(9px, 50%);} to{transform:translate(0, 100%);}}
@keyframes fxvRise{from{transform:translateY(0); opacity:1;} 85%{opacity:1;} to{transform:translateY(-100%); opacity:0;}}
@keyframes fxvBlow{from{transform:translateX(0);} to{transform:translateX(-100%);}}
.fxv-f-heat .fxv-glow{background:linear-gradient(0deg, rgba(255,120,30,.16), transparent 45%), radial-gradient(ellipse 80% 40% at 50% 0%, rgba(255,230,160,.12), transparent 70%), repeating-linear-gradient(0deg, transparent 0 5px, rgba(255,220,170,.05) 5px 7px) 0 58% / 100% 22% no-repeat;}
.fxv-f-frost .fxv-glow{background:radial-gradient(ellipse 120% 100% at 50% 50%, transparent 55%, rgba(200,230,255,.2) 100%);}
.fxv-f-sand .fxv-glow{background:linear-gradient(90deg, rgba(220,180,110,.14), rgba(220,180,110,.04) 60%, rgba(220,180,110,.12));}
.fxv-f-ash .fxv-glow{background:linear-gradient(0deg, rgba(255,90,20,.14), transparent 40%);}
.fxv-f-spore .fxv-glow{background:linear-gradient(0deg, rgba(150,210,70,.13), transparent 35%);}
.fxv-f-leaf .fxv-glow{background:radial-gradient(ellipse 60% 40% at 0% 0%, rgba(40,90,30,.22), transparent 70%), radial-gradient(ellipse 60% 40% at 100% 0%, rgba(40,90,30,.18), transparent 70%);}
.fxv-f-storm .fxv-glow{background:radial-gradient(ellipse 30% 22% at 18% 0%, rgba(20,24,40,.5), transparent 70%), radial-gradient(ellipse 34% 24% at 62% 0%, rgba(20,24,40,.5), transparent 70%), linear-gradient(180deg, rgba(20,24,40,.4), transparent 40%);}
.fxv-f-storm .fxv-flash{inset:0; background:#e8f0ff; opacity:0; animation:fxvFlash 11s steps(1, end) infinite;}
@keyframes fxvFlash{0%, 91%{opacity:0;} 92%{opacity:.14;} 93%{opacity:0;} 94%{opacity:.1;} 95%, 100%{opacity:0;}}
.fxv-field.is-paused *{animation-play-state:paused;}
.fxv-field.no-cols .fxv-c{display:none;}
html[data-fx="low"] .fxv-field, html[data-fx="none"] .fxv-field{display:none;}
@media (prefers-reduced-motion: reduce){ .fxv-field{display:none;} }`);
const FIELD = {storm:[40, 'c', .32, .5, 0], heat:[14, 'c', 4, 7, .35], frost:[22, 'c', 7, 12, .4], sand:[18, 'r', .9, 1.6, .4], ash:[18, 'c', 8, 13, .15],
  spore:[16, 'c', 6, 10, .4], leaf:[12, 'c', 9, 15, .35], funky:[18, 'c', 6, 10, .34]};
const seeded = (n, seed, fn)=>{ let x = seed; const r = ()=> (x = (x * 9301 + 49297) % 233280) / 233280; return Array.from({length:n}, (_, i)=> fn(r, i)); };
const fieldHTML = (k, full)=>{ const [n0, kind, lo, hi, share] = FIELD[k], n = full ? n0 : Math.round(n0 * .6);
  return '<i class="fxv-glow"></i>' + seeded(n, k.length * 7 + 3, (r, i)=>{ const d = lo + r()*(hi - lo), at = (r()*100).toFixed(1), sec = i < n*share ? ' s' : '';
    return `<i class="fxv-${kind}${sec}" style="${kind === 'c' ? 'left' : 'top'}:${at}%; animation-duration:${d.toFixed(2)}s; animation-delay:${(-r()*d).toFixed(2)}s; animation-timing-function:steps(${Math.max(2, Math.round(d*30))})"></i>`; }).join('')
    + (k === 'storm' ? '<i class="fxv-flash"></i>' : ''); };
M.FIELD_KINDS = Object.keys(FIELD);
M.fieldAmbient = function(host, kind, full){
  host = host || document.getElementById('battlefieldEl'); if(!host) return null;
  let l = host.querySelector(':scope > .fxv-field'); const want = FIELD[kind] ? kind : null;
  const fl = String(full !== false); if(l && l.dataset.kind === want && l.dataset.full === fl) return l; if(l){ l.remove(); l = null; } if(!want) return null;
  l = document.createElement('div'); l.className = 'fxv-field fxv-f-' + want; l.dataset.kind = want; l.dataset.full = fl; l.setAttribute('aria-hidden', 'true'); l.innerHTML = fieldHTML(want, full !== false);
  host.insertBefore(l, host.firstChild); return l;
};
const rulesOf = m=>{ try{ return (typeof matchFieldRules === 'function' && matchFieldRules(m)) || (m && m.rules) || {}; }catch(e){ return {}; } };
const fieldOf = m=>{ try{ const f = m && m.engine && m.engine.getField ? m.engine.getField() : null; return f ? (f.id || f) : null; }catch(e){ return null; } };
const shaderRain = ()=>{ try{ return typeof battleWeather !== 'undefined' && battleWeather && battleWeather.kindId === 11; }catch(e){ return false; } };
M.fieldKind = function(m){
  if(!m || m.over) return null; const r = rulesOf(m), f = fieldOf(m) || r.field;
  if(r.thunderstorm) return 'storm';
  if(f === 'rain' || (typeof matchIsRainy === 'function' && (()=>{ try{ return matchIsRainy(m); }catch(e){ return false; } })())) return null;
  if(f === 'frozen' || r.freezing || r.frostbite || r.hail || r.frostCount) return 'frost';
  if(r.sandstorm) return 'sand';
  if(r.ashRain || r.volcano) return 'ash';
  if(f === 'heatwave' || (Number(r.heatLevel) || 0) > 0 || r.wildfire) return 'heat';
  if(r.funkySpores) return 'funky';
  if(r.sporeCloud || r.swampFever) return 'spore';
  if(r.undergrowth || r.canopy || r.tallGrass) return 'leaf';
  return null;
};
M.rain = function(bf, on, paused){
  let e = bf.querySelector(':scope > .field-rain');
  if(!on){ if(e) e.remove(); return null; }
  if(!e){ e = document.createElement('div'); e.className = 'field-fx field-rain'; e.setAttribute('aria-hidden', 'true'); e.appendChild(document.createElement('i')); bf.appendChild(e); }
  e.classList.toggle('is-paused', !!paused); return e;
};
const cssDraws = m=>{ const f = fieldOf(m); return f === 'frozen' || f === 'heatwave'; };
const fieldSync = (m, env)=>{ const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  const l = M.fieldAmbient(bf, m && env.fxAtLeast('med') ? M.fieldKind(m) : null, env.fxAtLeast('high')); if(l){ l.classList.toggle('is-paused', !!(m && m.resolving)); l.classList.toggle('no-cols', shaderRain() || (cssDraws(m) && l.dataset.kind !== 'storm')); } };
css('cage', `.fxv-bars{border-top:4px solid #4a3220; border-bottom:4px solid #4a3220; box-sizing:border-box; image-rendering:pixelated;
  background:repeating-linear-gradient(90deg, transparent 0 9%, #3a2614 9% 13%, #7a5432 13% 15%, transparent 15% 20%);}`);
M.cageClose = function(card, o){
  o = o || {}; if(!card || RM()) return Promise.resolve(); const c = centre(tileOf(card)); if(!c.w) return Promise.resolve();
  const px = pxFor(c.w), sp = speedOf(o), ps = [], own = card.querySelector && card.querySelector('.cage-bars');
  const bars = own || layer('fxv-box fxv-bars'); if(!own) Object.assign(bars.style, {left:(c.r.left) + 'px', top:(c.r.top) + 'px', width:c.w + 'px', height:c.h + 'px'});
  ps.push(play(bars, [{translate:`0 ${-c.h*1.1}px`, opacity:1}, {translate:'0 0', opacity:1, offset:.32}, {translate:`0 ${-c.h*.05}px`, opacity:1, offset:.4},
    {translate:'0 0', opacity:1, offset:.5}, {translate:'0 0', opacity:1, offset:own ? 1 : .85}].concat(own ? [] : [{translate:'0 0', opacity:0}]), 720/sp, {ease:steps(10), keep:!!own}));
  later(()=> snd('cageSlam'), 200/sp);
  const lk = pix('lock', c.x, c.y - c.h*.05, px + 1);
  ps.push(play(lk, [{transform:'scale(0)', opacity:0}, {transform:'scale(1.3)', opacity:1, offset:.35}, {transform:'scale(1)', opacity:1, offset:.7}, {transform:'scale(1)', opacity:0}], 460/sp, {ease:steps(5), delay:260/sp}));
  if(!lowOf(o)){
    [-1, 1].forEach(s=>{ const v = pix('vine', c.x + s*c.w*.46, c.y + c.h*.1, px, s > 0 ? 'scale:-1 1;' : '');
      ps.push(play(v, [{transform:'scaleY(0)', opacity:1}, {transform:'scaleY(1)', opacity:1, offset:.5}, {transform:'scaleY(1)', opacity:1, offset:.85}, {transform:'scaleY(1)', opacity:0}], 520/sp, {ease:steps(6), delay:240/sp})); });
    for(let i = 0; i < 5; i++){ const s = i % 2 ? 1 : -1, e = pix('dust', c.x + s*c.w*.2, c.r.bottom - 2, px);
      ps.push(play(e, [{transform:'translate(0,0) scale(.6)', opacity:.9}, {transform:`translate(${s*c.w*(.25 + i*.06)}px, ${-c.h*.06}px) scale(1.3)`, opacity:0}], 340/sp, {ease:steps(4), delay:230/sp})); }
  }
  return all(ps);
};
M.skeletonRise = function(anchor, o){
  o = o || {}; if(!anchor || RM()) return Promise.resolve(); const c = centre(tileOf(anchor)); if(!c.w) return Promise.resolve();
  const px = Math.max(3, pxFor(c.w) + 1), sp = speedOf(o), ps = [], cy = c.y + c.h*.05;
  snd('boneClatter');
  if(!lowOf(o)){ const spots = [[-1, .1, 30], [1, .1, -30], [-1, .45, 60], [1, .45, -60], [0, .32, 90], [0, .62, 90]];
    spots.forEach(([sx, sy, rot], i)=>{ const tx = c.x + sx*sprite('bone', px).w*.55, ty = cy + sy*c.h*.5, a = rnd(0, Math.PI*2), R = Math.max(c.w, 90)*1.4, e = pix('bone', tx, ty, px, `rotate:${rot}deg;`);
      ps.push(play(e, [{transform:`translate(${Math.cos(a)*R}px, ${Math.sin(a)*R}px) rotate(${rnd(-300, 300)}deg)`, opacity:0}, {opacity:1, offset:.15},
        {transform:'translate(0,0) rotate(0deg)', opacity:1, offset:.45}, {transform:'translate(0,0) rotate(0deg)', opacity:1, offset:.85}, {transform:'translate(0, 4px)', opacity:0}], 1500/sp, {ease:steps(14), delay:(i*60)/sp})); }); }
  const sk = pix('skull', c.x, cy - c.h*.08, px + 1);
  ps.push(play(sk, [{transform:`translateY(${-c.h*.9}px)`, opacity:0}, {transform:`translateY(${-c.h*.9}px)`, opacity:1, offset:.35}, {transform:'translateY(0)', opacity:1, offset:.5},
    {transform:'translateY(-4px)', opacity:1, offset:.55}, {transform:'translateY(0)', opacity:1, offset:.6}, {transform:'translateY(0)', opacity:1, offset:.88}, {transform:'translateY(0)', opacity:0}], 1600/sp, {ease:steps(16)}));
  const ey = pix('eyes', c.x, cy - c.h*.08 - sprite('skull', px + 1).h*.5 + 3.5*(px + 1), px + 1);
  ps.push(play(ey, [{opacity:0}, {opacity:0, offset:.58}, {opacity:1, offset:.62}, {opacity:.4, offset:.72}, {opacity:1, offset:.8}, {opacity:0}], 1600/sp, {ease:steps(10)}));
  for(let i = 0; i < 6; i++){ const s = i % 2 ? 1 : -1, e = pix('dust', c.x + s*12, cy + c.h*.42, px);
    ps.push(play(e, [{transform:'translate(0,0) scale(.6)', opacity:0}, {transform:'translate(0,0) scale(.6)', opacity:.9, offset:.5}, {transform:`translate(${s*(30 + i*12)}px, -8px) scale(1.6)`, opacity:0}], 1100/sp, {ease:steps(8), delay:240/sp})); }
  return all(ps);
};
css('mage', `.fxv-runes{position:fixed; width:0; height:0; will-change:transform, opacity;} .fxv-runes > .fxv-px{position:absolute;}`);
const runeRing = (x, y, R, px, n)=>{ const ring = layer('fxv-runes'); Object.assign(ring.style, {left:x + 'px', top:y + 'px'});
  for(let i = 0; i < n; i++){ const a = i/n*Math.PI*2, s = sprite('rune' + (1 + i % 4), px), e = document.createElement('i');
    e.className = 'fxv-px'; e.style.cssText = `width:${px}px; height:${px}px; box-shadow:${s.sh}; left:${(Math.cos(a)*R - s.w/2 - px).toFixed(1)}px; top:${(Math.sin(a)*R - s.h/2 - px).toFixed(1)}px;`; ring.appendChild(e); }
  return ring; };
M.mageCast = function(anchor, o){
  o = o || {}; if(!anchor || RM()) return Promise.resolve(); const c = centre(tileOf(anchor)); if(!c.w) return Promise.resolve();
  const px = Math.max(3, pxFor(c.w)), sp = speedOf(o), R = Math.max(c.w, c.h)*.62, ps = [];
  snd('runeHum');
  const ring = runeRing(c.x, c.y, R, px, 8);
  ps.push(play(ring, [{transform:'rotate(0deg) scale(.3)', opacity:0}, {transform:'rotate(90deg) scale(1)', opacity:1, offset:.25}, {transform:'rotate(300deg) scale(.55)', opacity:1, offset:.7},
    {transform:'rotate(330deg) scale(1.9)', opacity:0}], 1400/sp, {ease:steps(18)}));
  const orb = pix('orb', c.x, c.y, px + 1);
  ps.push(play(orb, [{transform:'scale(0)', opacity:0}, {transform:'scale(.8)', opacity:1, offset:.3}, {transform:'scale(1.6)', opacity:1, offset:.68}, {transform:'scale(3)', opacity:0}], 1400/sp, {ease:steps(14)}));
  if(!lowOf(o)){ const burst = pix('ring', c.x, c.y, px + 1);
    ps.push(play(burst, [{transform:'scale(.5)', opacity:0}, {transform:'scale(.5)', opacity:1, offset:.68}, {transform:'scale(4)', opacity:0}], 1400/sp, {ease:steps(14)})); }
  return all(ps);
};
const tile = (w, h, rects)=> `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' shape-rendering='crispEdges'>${rects}</svg>`)}")`;
const rectsOf = (list, fill)=> list.map(([x, y, w, h])=> `<rect x='${x}' y='${y}' width='${w}' height='${h}' fill='${fill}'/>`).join('');
css('sea', `.fxv-water{border-radius:0 0 12px 12px; image-rendering:pixelated;
  background:${tile(32, 8, rectsOf([[0, 4, 32, 4], [2, 3, 6, 1], [12, 2, 8, 2], [24, 3, 6, 1]], 'rgba(120,200,255,.75)') + rectsOf([[13, 2, 6, 1], [3, 3, 4, 1]], 'rgba(255,255,255,.9)'))} 0 0 / 64px 16px repeat-x,
    linear-gradient(180deg, transparent 0 14px, rgba(50,130,210,.55) 14px, rgba(20,70,150,.72));}`);
M.seaRise = function(host, o){
  o = o || {}; host = host || document.getElementById('battlefieldEl'); if(!host || RM()) return Promise.resolve();
  const r = host.getBoundingClientRect(); if(!r.width) return Promise.resolve(); const sp = speedOf(o), ps = [], h = Math.round(r.height*.34);
  snd('seaSurge');
  const w = layer('fxv-box fxv-water'); Object.assign(w.style, {left:r.left + 'px', top:(r.bottom - h) + 'px', width:r.width + 'px', height:h + 'px'});
  ps.push(play(w, [{transform:`translateY(${h}px)`}, {transform:'translateY(0)', offset:.35}, {transform:`translateY(${h*.12}px)`, offset:.5}, {transform:'translateY(0)', offset:.65}, {transform:`translateY(${h}px)`}], 1800/sp, {ease:steps(18)}));
  if(!lowOf(o)){ const px = pxFor(r.width/5);
    [.17, .5, .83].forEach((fx, i)=>{ const e = pix('wave', r.left + r.width*fx, r.top + 10, px + 1);
      ps.push(play(e, [{transform:'translateY(0) scale(.6)', opacity:0}, {transform:`translateY(${r.height*.2}px) scale(1)`, opacity:1, offset:.2}, {transform:`translateY(${r.height*.85}px) scale(1.3)`, opacity:0}], 1100/sp, {ease:steps(12), delay:(250 + i*140)/sp})); }); }
  return all(ps);
};
const BONE = /\b(bone|skelet|ossu|lich|ghoul|grave|crypt|undead|wraith|revenant|barrow|skull)/i, MAGE = /\b(witch|mage|shaman|sage|oracle|sorcer|wizard|seer|druid|hex|rune|warlock|mystic)/i,
  SEA = /\b(drown|tide|sea|kelp|reef|abyss|kraken|leviathan|whale|orca|squid|octop|coral|goliath|ocean|brine)/i;
M.bossKind = function(o){ if(!o) return null; const t = [o.name, o.id, o.icon].filter(Boolean).join(' ');
  return BONE.test(t) ? 'skeleton' : MAGE.test(t) ? 'mage' : SEA.test(t) ? 'sea' : null; };
const FAMILY = {cage:'0-B-4 5-A-4 6-5 7-A-3 12-7 18-7 18-A-9 20-6', skeleton:'8-7 11-R 13-J 17-A-4 20-A-1 20-A-2 20-A-3', mage:'4-H 7-5 7-A-5 9-7 14-A-4 14-H 20-7',
  sea:'2-5 2-B-3 2-B-4 3-7 4-3 4-4 4-5 9-5 9-6 10-6 10-7 10-8 10-9 10-A-4 10-A-5 10-B-2 10-B-3 10-H'}, FAM_OF = new Map();
Object.keys(FAMILY).forEach(f=> FAMILY[f].split(' ').forEach(k=> FAM_OF.set(k, f)));
M.bossFamily = function(node){ return node ? FAM_OF.get(node.key || node.nodeId) || M.bossKind(node) : null; };
M.bossLook = function(kind, o){ o = o || {}; const castle = (()=>{ try{ return typeof hqTileEl === 'function' ? hqTileEl('B') : null; }catch(e){ return null; } })(), bf = document.getElementById('battlefieldEl');
  if(kind === 'cage') return M.cageClose(castle || bf, o);
  if(kind === 'skeleton') return M.skeletonRise(castle || bf, o); if(kind === 'mage') return M.mageCast(castle || bf, o); if(kind === 'sea') return M.seaRise(bf, o); return Promise.resolve(); };
const NONE = ()=> Promise.resolve();
const fly = (name, x, y, px, kf, ms, o)=> play(pix(name, x, y, px, o && o.extra), kf, ms, o);
const POP = (s0, y1)=> [{transform:`translateY(0) scale(${s0 == null ? .4 : s0})`, opacity:0}, {transform:'translateY(0) scale(1.15)', opacity:1, offset:.3},
  {transform:'translateY(0) scale(1)', opacity:1, offset:.72}, {transform:`translateY(${y1 || 0}px) scale(1)`, opacity:0}];
const nudge = (el, kf, ms, delay)=>{ try{ tileOf(el).animate(kf, {duration:Math.max(16, ms), delay:delay || 0, easing:steps(5)}); }catch(e){} };
const begin = el=>{ if(!el || RM()) return null; const c = centre(tileOf(el)); return c.w ? c : null; };
M.gashBleed = function(t, o){ o = o || {}; const c = begin(t); if(!c) return NONE(); const px = pxFor(c.w), sp = speedOf(o), s = sprite('gash', px), ps = [];
  ps.push(fly('gash', c.x, c.y, px, [{transform:'scale(.2) rotate(-8deg)', opacity:0}, {transform:'scale(1.15) rotate(0deg)', opacity:1, offset:.25}, {transform:'scale(1)', opacity:1, offset:.7}, {transform:'scale(1)', opacity:0}], 360/sp, {ease:steps(5)}));
  if(!lowOf(o)) [-.25, 0, .25].forEach((f, i)=> ps.push(fly('drop', c.x + f*s.w, c.y - f*s.h + 4, px, [{transform:'translateY(0)', opacity:0}, {transform:'translateY(0)', opacity:1, offset:.2}, {transform:`translateY(${c.h*.26}px)`, opacity:0}], 260/sp, {ease:steps(5), delay:(80 + i*30)/sp})));
  return all(ps); };
M.stampedeRun = function(from, castle, o){ o = o || {}; if(!castle || RM()) return NONE(); const b = centre(tileOf(castle)); if(!b.w) return NONE();
  const f = from && from.isConnected ? centre(tileOf(from)) : null, a = f && f.w ? f : {x:b.x, y:b.y + b.h*1.6, w:b.w}, px = pxFor(a.w), sp = speedOf(o), ps = [], n = lowOf(o) ? 3 : 6;
  for(let i = 0; i < n; i++){ const t = (i + 1)/(n + 1); ps.push(fly('dust', a.x + (b.x - a.x)*t + (i % 2 ? 7 : -7), a.y + (b.y - a.y)*t, px + 1, [{transform:'scale(.4)', opacity:0}, {transform:'scale(1)', opacity:.95, offset:.25}, {transform:'translateY(-4px) scale(1.8)', opacity:0}], 260/sp, {ease:steps(4), delay:(i*28)/sp})); }
  ps.push(fly('hoof', b.x, b.y + b.h*.12, px + 1, POP(1.8), 230/sp, {ease:steps(4), delay:(n*28)/sp}));
  if(!lowOf(o)) for(let i = 0; i < 4; i++){ const ang = Math.PI*(1.1 + i*.27); ps.push(fly('chip', b.x, b.y + b.h*.2, px, [{transform:'translate(0,0)', opacity:0}, {transform:'translate(0,0)', opacity:1, offset:.1}, {transform:`translate(${Math.cos(ang)*b.w*.5}px, ${Math.sin(ang)*b.h*.3}px)`, opacity:0}], 220/sp, {ease:steps(4), delay:(n*28 + 30)/sp})); }
  return all(ps); };
M.pulveriseShatter = function(t, o){ o = o || {}; const c = begin(t); if(!c) return NONE(); const px = pxFor(c.w) + 1, sp = speedOf(o), ps = [];
  ps.push(fly('plate', c.x, c.y, px, [{transform:'scale(1.3)', opacity:0}, {transform:'scale(1)', opacity:1, offset:.2}, {transform:'scale(1)', opacity:1, offset:.45}, {transform:'scale(1.05)', opacity:0, offset:.55}, {opacity:0}], 380/sp, {ease:steps(5)}));
  ps.push(fly('crack', c.x, c.y, px - 1, [{opacity:0}, {opacity:0, offset:.25}, {opacity:1, offset:.3}, {opacity:1, offset:.5}, {opacity:0, offset:.56}, {opacity:0}], 380/sp, {ease:steps(5)}));
  for(let i = 0; i < (lowOf(o) ? 2 : 4); i++){ const sx = i % 2 ? 1 : -1, sy = i < 2 ? -1 : 1;
    ps.push(fly('shard', c.x + sx*c.w*.08, c.y + sy*c.h*.06, px, [{transform:'translate(0,0) rotate(0deg)', opacity:0}, {transform:'translate(0,0) rotate(0deg)', opacity:1, offset:.5},
      {transform:`translate(${sx*c.w*.45}px, ${sy*c.h*.3 + c.h*.12}px) rotate(${sx*120}deg)`, opacity:0}], 380/sp, {ease:steps(7), extra: sx > 0 ? 'scale:-1 1;' : ''})); }
  return all(ps); };
M.cullClaw = function(t, o){ o = o || {}; const c = begin(t); if(!c) return NONE(); const px = pxFor(c.w), sp = speedOf(o), s = sprite('claw', px), ps = [];
  ps.push(fly('claw', c.x, c.y, px, [{transform:`translate(${-c.w*.12}px, ${-c.h*.12}px) scale(.6)`, opacity:0}, {transform:'translate(0,0) scale(1)', opacity:1, offset:.3}, {transform:'translate(0,0) scale(1)', opacity:1, offset:.75}, {transform:'translate(0,0) scale(1)', opacity:0}], 340/sp, {ease:steps(5)}));
  if(!lowOf(o)) [-1, 1].forEach((k, i)=> ps.push(fly('drop', c.x + k*s.w*.3, c.y + s.h*.5, px, [{transform:'translateY(0)', opacity:0}, {transform:'translateY(0)', opacity:1, offset:.2}, {transform:`translateY(${c.h*.16}px)`, opacity:0}], 220/sp, {ease:steps(4), delay:(110 + i*30)/sp})));
  return all(ps); };
M.constrictCoil = function(t, o){ o = o || {}; const c = begin(t); if(!c) return NONE(); const px = pxFor(c.w), sp = speedOf(o), k = (c.w*1.04)/sprite('coil', px).w;
  return all((lowOf(o) ? [0] : [-.28, 0, .28]).map((f, i)=> fly('coil', c.x, c.y + f*c.h, px, [{transform:`scale(${k*1.5}, 1)`, opacity:0}, {transform:`scale(${k}, 1)`, opacity:1, offset:.35},
    {transform:`scale(${k*.9}, 1.25)`, opacity:1, offset:.55}, {transform:`scale(${k}, 1)`, opacity:1, offset:.8}, {transform:`scale(${k}, 1)`, opacity:0}], 380/sp, {ease:steps(6), delay:(i*40)/sp}))); };
M.webNet = function(t, o){ o = o || {}; const c = begin(t); if(!c) return NONE(); const px = pxFor(c.w) + 1, sp = speedOf(o), ps = [];
  ps.push(fly('web', c.x, c.y, px, [{transform:'scale(.15) rotate(-60deg)', opacity:0}, {transform:'scale(1.15) rotate(6deg)', opacity:1, offset:.4}, {transform:'translateY(3px) scale(1) rotate(0deg)', opacity:1, offset:.6},
    {transform:'translateY(0) scale(1)', opacity:1, offset:.85}, {transform:'translateY(0) scale(1)', opacity:0}], 400/sp, {ease:steps(7)}));
  if(!lowOf(o)) [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy])=> ps.push(fly('tack', c.x + sx*c.w*.4, c.y + sy*c.h*.4, px - 1, [{opacity:0}, {opacity:0, offset:.45}, {opacity:1, offset:.5}, {opacity:1, offset:.85}, {opacity:0}], 400/sp, {ease:steps(5)})));
  return all(ps); };
M.intimidateGlare = function(src, foe, o){ o = o || {}; const c = begin(src); if(!c) return NONE(); const px = pxFor(c.w) + 1, sp = speedOf(o), ps = [];
  const f = foe && foe.isConnected ? centre(tileOf(foe)) : null, dy = f && f.w ? (Math.sign(f.y - c.y) || -1) : -1;
  ps.push(fly('glare', c.x, c.y + dy*c.h*.2, px, [{transform:'scaleY(0)', opacity:0}, {transform:'scaleY(1.2)', opacity:1, offset:.25}, {transform:'scaleY(1)', opacity:1, offset:.7}, {transform:'scaleY(.2)', opacity:0}], 380/sp, {ease:steps(5)}));
  if(f && f.w && !lowOf(o)){ nudge(foe, [{translate:'0 0', scale:'1'}, {translate:`0 ${dy*6}px`, scale:'.93', offset:.4}, {translate:`0 ${dy*4}px`, scale:'.95', offset:.7}, {translate:'0 0', scale:'1'}], 300/sp, 80/sp);
    ps.push(fly('sweat', f.x + f.w*.3, f.y - f.h*.3, px, [{transform:'translateY(0)', opacity:0}, {transform:'translateY(0)', opacity:1, offset:.35}, {transform:`translateY(${f.h*.12}px)`, opacity:0}], 300/sp, {ease:steps(5), delay:80/sp})); }
  return all(ps); };
M.decayRot = function(el, o){ o = o || {}; const c = begin(el); if(!c) return NONE(); const px = pxFor(c.w), sp = speedOf(o), ps = [];
  (lowOf(o) ? [0] : [-.28, .05, .3]).forEach((f, i)=> ps.push(fly('rot', c.x + f*c.w, c.y + c.h*.36, px, [{transform:'translateY(0) scale(.4)', opacity:0}, {transform:`translateY(${-c.h*.16}px) scale(1)`, opacity:1, offset:.45},
    {transform:`translateY(${-c.h*.34}px) scale(1.15)`, opacity:0}], 340/sp, {ease:steps(6), delay:(i*40)/sp})));
  if(!lowOf(o)) for(let i = 0; i < 3; i++) ps.push(fly('spore', c.x + (i - 1)*c.w*.22, c.y, px, [{transform:'translateY(0)', opacity:0}, {transform:`translateY(${-c.h*.1}px)`, opacity:1, offset:.4}, {transform:`translateY(${-c.h*.3}px)`, opacity:0}], 300/sp, {ease:steps(5), delay:(100 + i*30)/sp}));
  return all(ps); };
M.exploitLock = function(t, o){ o = o || {}; const c = begin(t); if(!c) return NONE(); const px = pxFor(c.w), sp = speedOf(o), ps = [], r = sprite('corner', px).w*.9, x0 = c.x + c.w*.12, y0 = c.y - c.h*.1;
  [[-1, -1, 0], [1, -1, 90], [1, 1, 180], [-1, 1, 270]].forEach(([sx, sy, rot])=> ps.push(fly('corner', x0 + sx*r, y0 + sy*r, px, [{transform:`translate(${sx*c.w*.3}px, ${sy*c.h*.25}px)`, opacity:0}, {transform:'translate(0,0)', opacity:1, offset:.4},
    {transform:`translate(${-sx*px}px, ${-sy*px}px)`, opacity:1, offset:.5}, {transform:'translate(0,0)', opacity:1, offset:.8}, {transform:'translate(0,0)', opacity:0}], 380/sp, {ease:steps(6), extra:`rotate:${rot}deg;`})));
  if(!lowOf(o)) ps.push(fly('weak', x0, y0, px, [{opacity:0}, {opacity:0, offset:.4}, {opacity:1, offset:.45}, {opacity:.2, offset:.6}, {opacity:1, offset:.7}, {opacity:0}], 380/sp, {ease:steps(8)}));
  return all(ps); };
M.embrittleCrack = function(t, o){ o = o || {}; const c = begin(t); if(!c) return NONE(); const px = pxFor(c.w) + 1, sp = speedOf(o), ps = [];
  ps.push(fly('crackB', c.x, c.y, px, [{transform:'scale(.15)', opacity:0}, {transform:'scale(.7)', opacity:1, offset:.25}, {transform:'scale(1.1)', opacity:1, offset:.5}, {transform:'scale(1.1)', opacity:1, offset:.8}, {transform:'scale(1.1)', opacity:0}], 380/sp, {ease:steps(5)}));
  if(!lowOf(o)) [[-.3, -.3], [.28, .32]].forEach(([fx, fy], i)=> ps.push(fly('glint', c.x + fx*c.w, c.y + fy*c.h, px, POP(.3), 240/sp, {ease:steps(4), delay:(120 + i*40)/sp})));
  return all(ps); };
M.harbingerFeathers = function(el, o){ o = o || {}; const c = begin(el); if(!c) return NONE(); const px = pxFor(c.w), sp = speedOf(o), ps = [], n = lowOf(o) ? 2 : 5, R = Math.max(c.w, c.h)*.62;
  for(let i = 0; i < n; i++){ const a = -Math.PI/2 + (i - (n - 1)/2)*.7, dx = Math.cos(a)*R, dy = Math.sin(a)*R;
    ps.push(fly('feather', c.x, c.y, px, [{transform:`translate(${dx}px, ${dy}px) rotate(${-40 + i*20}deg)`, opacity:0}, {transform:`translate(${dx*.7}px, ${dy*.7}px) rotate(${i*15}deg)`, opacity:1, offset:.3},
      {transform:'translate(0,0) rotate(0deg) scale(.6)', opacity:1, offset:.8}, {transform:'translate(0,0) scale(.3)', opacity:0}], 360/sp, {ease:steps(7), delay:(i*15)/sp})); }
  if(!lowOf(o)) ps.push(fly('plus', c.x, c.y, px, POP(.3, -c.h*.15), 200/sp, {ease:steps(4), delay:220/sp}));
  return all(ps); };
M.carrionPeck = function(el, o){ o = o || {}; const c = begin(el); if(!c) return NONE(); const px = pxFor(c.w) + 1, sp = speedOf(o), ps = [], k = lowOf(o) ? 1 : 3;
  const kf = [{transform:'translateY(0)', opacity:0}, {transform:'translateY(0)', opacity:1, offset:.08}];
  for(let i = 0; i < k; i++){ const t0 = .12 + i*.24; kf.push({transform:`translateY(${c.h*.12}px)`, opacity:1, offset:t0 + .08}, {transform:'translateY(0)', opacity:1, offset:t0 + .2}); }
  kf.push({transform:'translateY(-4px)', opacity:0});
  ps.push(fly('beak', c.x + c.w*.18, c.y - c.h*.42, px, kf, 380/sp, {ease:steps(10)}));
  if(!lowOf(o)) ps.push(fly('plus', c.x - c.w*.15, c.y, px - 1, POP(.3, -c.h*.15), 240/sp, {ease:steps(4), delay:140/sp}));
  return all(ps); };
M.carnageMoon = function(el, o){ o = o || {}; const c = begin(el); if(!c) return NONE(); const px = pxFor(c.w) + 1, sp = speedOf(o), ps = [], y = c.y - c.h*.3;
  ps.push(fly('moon', c.x, y, px, [{transform:`translateY(${c.h*.25}px) scale(.5)`, opacity:0}, {transform:'translateY(0) scale(1)', opacity:1, offset:.35}, {transform:'translateY(0) scale(1.08)', opacity:1, offset:.55},
    {transform:'translateY(0) scale(1)', opacity:1, offset:.8}, {transform:'translateY(-4px) scale(1)', opacity:0}], 600/sp, {ease:steps(9)}));
  if(!lowOf(o)) [0, 1].forEach(i=> ps.push(fly('ringR', c.x, y, px - 1, [{transform:'scale(.5)', opacity:0}, {transform:'scale(.6)', opacity:1, offset:.1}, {transform:'scale(2.4)', opacity:0}], 300/sp, {ease:steps(6), delay:(200 + i*100)/sp})));
  return all(ps); };
M.momentumFlame = function(el, o){ o = o || {}; const c = begin(el); if(!c) return NONE(); const px = pxFor(c.w) + 1, sp = speedOf(o), n = Math.max(1, Math.min(3, o.stacks | 0 || 1)), s1 = .7 + .2*n, x = c.x - c.w*.3, y = c.y - c.h*.34, ps = [];
  ps.push(fly('flame', x, y, px, [{transform:'translateY(4px) scale(.3)', opacity:0}, {transform:`translateY(0) scale(${s1*.8})`, opacity:1, offset:.3}, {transform:`translateY(-2px) scale(${s1})`, opacity:1, offset:.6},
    {transform:`translateY(-6px) scale(${s1*1.05})`, opacity:0}], 400/sp, {ease:steps(6)}));
  if(!lowOf(o)) ps.push(fly('flame', x, y - 2, px, [{transform:`scale(${s1*.9})`, opacity:0}, {transform:`scale(${s1*.9})`, opacity:0, offset:.3}, {transform:`scale(${s1*.95})`, opacity:.85, offset:.4}, {transform:`scale(${s1})`, opacity:0, offset:.5},
    {transform:`scale(${s1})`, opacity:.85, offset:.62}, {transform:`scale(${s1})`, opacity:0}], 400/sp, {ease:steps(6), extra:'scale:-1 1;'}));
  return all(ps); };
M.broodBurst = function(el, o){ o = o || {}; const c = begin(el); if(!c) return NONE(); const px = pxFor(c.w), sp = speedOf(o), ps = [], y = c.y + c.h*.1;
  [['podL', -1], ['podR', 1]].forEach(([nm, s])=> ps.push(fly(nm, c.x + s*sprite(nm, px).w*.5, y, px, [{transform:'translate(0,0) rotate(0deg)', opacity:1}, {transform:`translate(${s*c.w*.36}px, ${-c.h*.1}px) rotate(${s*70}deg)`, opacity:1, offset:.55},
    {transform:`translate(${s*c.w*.46}px, ${c.h*.12}px) rotate(${s*110}deg)`, opacity:0}], 360/sp, {ease:steps(6)})));
  if(!lowOf(o)) for(let i = 0; i < 4; i++){ const a = -Math.PI*(.1 + .8*i/3);
    ps.push(fly('grub', c.x, y, px, [{transform:'translate(0,0) scale(.5)', opacity:0}, {transform:`translate(${Math.cos(a)*c.w*.25}px, ${Math.sin(a)*c.h*.2}px) scale(1)`, opacity:1, offset:.45},
      {transform:`translate(${Math.cos(a)*c.w*.34}px, ${Math.sin(a)*c.h*.12 + c.h*.08}px) scale(1)`, opacity:0}], 320/sp, {ease:steps(6), delay:40/sp, extra: Math.cos(a) < 0 ? 'scale:-1 1;' : ''})); }
  return all(ps); };
M.fletcherGlint = function(t, o){ o = o || {}; const c = begin(t); if(!c) return NONE(); const px = pxFor(c.w) + 1, sp = speedOf(o), ps = [], x = c.x + c.w*.22, y = c.y - c.h*.22;
  if(!lowOf(o)) ps.push(fly('quill', x, y, px, [{transform:`translate(${-c.w*.2}px, ${-c.h*.25}px) rotate(-50deg)`, opacity:0}, {transform:'translate(0,0) rotate(0deg)', opacity:1, offset:.45},
    {transform:`translate(${c.w*.05}px, ${c.h*.12}px) rotate(25deg)`, opacity:0}], 360/sp, {ease:steps(6)}));
  ps.push(fly('glint', x, y, px, [{transform:'scale(.2) rotate(0deg)', opacity:0}, {transform:'scale(1.4) rotate(45deg)', opacity:1, offset:.4}, {transform:'scale(.6) rotate(90deg)', opacity:0}], 240/sp, {ease:steps(5), delay:120/sp}));
  return all(ps); };
M.herbLeaves = function(el, o){ o = o || {}; const c = begin(el); if(!c) return NONE(); const px = pxFor(c.w), sp = speedOf(o), n = lowOf(o) ? 2 : 5, R = c.w*.42, ps = [];
  for(let i = 0; i < n; i++){ const a0 = i/n*Math.PI*2, kf = [];
    for(let k = 0; k <= 4; k++){ const a = a0 + k*.55, r = R*(1 - k*.15); kf.push({transform:`translate(${(Math.cos(a)*r).toFixed(1)}px, ${(Math.sin(a)*r*.8 - k*c.h*.06).toFixed(1)}px) rotate(${k*60}deg)`, opacity: k === 0 || k === 4 ? 0 : 1, offset:k/4}); }
    ps.push(fly('leaf', c.x, c.y, px, kf, 380/sp, {ease:steps(8), delay:(i*15)/sp})); }
  return all(ps); };
M.packHowlRings = function(lead, mates, o){ o = o || {}; const c = begin(lead); if(!c) return NONE(); const px = pxFor(c.w), sp = speedOf(o), ps = [], y = c.y - c.h*.4;
  for(let i = 0; i < 3; i++) ps.push(fly('arc', c.x, y, px, [{transform:'scale(.5)', opacity:0}, {transform:'scale(.7)', opacity:1, offset:.15}, {transform:`translateY(-3px) scale(${1.8 + i*.3})`, opacity:0}], 340/sp, {ease:steps(6), delay:(i*80)/sp}));
  if(!lowOf(o)) (mates || []).filter(m=> m && m !== lead && m.isConnected).slice(0, 4).forEach((m, j)=>{ const d = centre(tileOf(m)); if(!d.w) return;
    for(let k = 1; k <= 3; k++){ const t = k/4; ps.push(fly('dotW', c.x + (d.x - c.x)*t, c.y + (d.y - c.y)*t, px, [{opacity:0}, {opacity:1, offset:.3}, {opacity:0}], 220/sp, {ease:steps(3), delay:(120 + j*40 + k*30)/sp})); }
    ps.push(fly('paw', d.x, d.y - d.h*.3, px, POP(.3, -d.h*.1), 240/sp, {ease:steps(4), delay:(220 + j*40)/sp})); });
  return all(ps); };
M.repairSparks = function(el, o){ o = o || {}; const c = begin(el); if(!c) return NONE(); const px = pxFor(c.w) + 1, sp = speedOf(o), ps = [], s = sprite('hammer', px), k = lowOf(o) ? 1 : 2;
  const hx = c.x + s.h*.8, hy = c.y - s.h*.3, ix = hx - s.h*.82, iy = hy + s.h*.36, kf = [{transform:'rotate(20deg)', opacity:0}];
  for(let i = 0; i < k; i++){ const t0 = i/k; kf.push({transform:'rotate(20deg)', opacity:1, offset:t0 + .05}, {transform:'rotate(-80deg)', opacity:1, offset:t0 + .5/k}); }
  kf.push({transform:'rotate(-60deg)', opacity:0});
  ps.push(fly('hammer', hx, hy, px, kf, 400/sp, {ease:steps(8), extra:`transform-origin:${px + s.w/2}px ${px + s.h}px;`}));
  if(!lowOf(o)) for(let i = 0; i < k; i++) for(let j = 0; j < 3; j++){ const a = -Math.PI*(.15 + .35*j);
    ps.push(fly('spark', ix, iy, px - 1, [{transform:'translate(0,0)', opacity:0}, {transform:'translate(0,0)', opacity:1, offset:.1}, {transform:`translate(${(Math.cos(a)*c.w*.25).toFixed(1)}px, ${(Math.sin(a)*c.h*.18).toFixed(1)}px)`, opacity:0}], 180/sp, {ease:steps(4), delay:(i*200 + 90)/sp})); }
  return all(ps); };
const TRIG = {onSpawn:'trigRise', onDeath:'trigWisp', onAttack:'trigClash', onReady:'trigCheck'};
M.TRIG_HOOKS = Object.keys(TRIG);
const TRIG_SND = Object.assign({onAttacked:'trigStruck'}, TRIG);
const hookNow = name=>{ const S = soundKit(); if(S && S.hookCue) S.hookCue(name); };
M.trigLook = function(el, hook, o){ o = o || {}; const c = begin(el); if(!c || !TRIG[hook]) return NONE(); const px = pxFor(c.w) + 1, sp = speedOf(o), ps = [], lo = lowOf(o);
  if(hook === 'onSpawn'){ (lo ? [0] : [-.25, 0, .25]).forEach((f, i)=> ps.push(fly('uparrow', c.x + f*c.w, c.y + c.h*.3, px, [{transform:'translateY(0)', opacity:0}, {transform:`translateY(${-c.h*.3}px)`, opacity:1, offset:.35},
      {transform:`translateY(${-c.h*.75}px)`, opacity:0}], 280/sp, {ease:steps(6), delay:(f ? 40 : 0)/sp})));
    if(!lo) ps.push(fly('ring', c.x, c.y + c.h*.42, px - 1, [{transform:'scale(.3, .15)', opacity:1}, {transform:'scale(1.6, .5)', opacity:0}], 240/sp, {ease:steps(4)})); }
  else if(hook === 'onDeath'){ ps.push(fly('skullS', c.x, c.y - c.h*.1, px, [{transform:'translateY(0) scale(.5)', opacity:0}, {transform:`translateY(${-c.h*.2}px) scale(1)`, opacity:1, offset:.35}, {transform:`translateY(${-c.h*.45}px) scale(1)`, opacity:0}], 300/sp, {ease:steps(6)}));
    if(!lo) ps.push(fly('wisp', c.x, c.y + c.h*.06, px - 1, [{transform:'translateY(0) scaleY(.4)', opacity:0}, {transform:`translateY(${-c.h*.16}px) scaleY(1)`, opacity:.9, offset:.35}, {transform:`translateY(${-c.h*.42}px) scaleY(1.2)`, opacity:0}], 300/sp, {ease:steps(6), delay:20/sp})); }
  else if(hook === 'onAttack'){ [[1, ''], [-1, 'scale:-1 1;']].slice(0, lo ? 1 : 2).forEach(([s, ex])=> ps.push(fly('sword', c.x, c.y - c.h*.2, px, [{transform:`translate(${-s*c.w*.25}px, 0) rotate(${-s*30}deg)`, opacity:0},
      {transform:'translate(0,0) rotate(0deg)', opacity:1, offset:.4}, {transform:'translate(0,0) rotate(0deg) scale(1.1)', opacity:1, offset:.7}, {transform:'translate(0,0) scale(1)', opacity:0}], 300/sp, {ease:steps(5), extra:ex})));
    if(!lo) ps.push(fly('flash', c.x, c.y - c.h*.2, px, [{transform:'scale(.4)', opacity:0}, {transform:'scale(1.5)', opacity:1, offset:.5}, {transform:'scale(1.8)', opacity:0}], 160/sp, {ease:steps(4), delay:110/sp})); }
  else { ps.push(fly('check', c.x, c.y - c.h*.15, px, [{transform:'scale(1.9)', opacity:0}, {transform:'scale(1)', opacity:1, offset:.3}, {transform:'scale(1)', opacity:1, offset:.75}, {transform:'scale(1)', opacity:0}], 300/sp, {ease:steps(5)}));
    if(!lo) ps.push(fly('ringG', c.x, c.y - c.h*.15, px - 1, [{transform:'scale(.5)', opacity:0}, {transform:'scale(.6)', opacity:1, offset:.2}, {transform:'scale(1.8)', opacity:0}], 260/sp, {ease:steps(5), delay:60/sp})); }
  return all(ps); };
M.shockHop = function(from, tos, o){ o = o || {}; if(!from || RM()) return NONE();
  const pts = [from].concat(tos || []).filter(e=> e && e.isConnected).slice(0, 6).map(e=> centre(tileOf(e))).filter(p=> p.w); if(pts.length < 2) return NONE();
  const px = pxFor(pts[0].w), sp = speedOf(o), s = sprite('bolt', px), ps = [];
  for(let i = 0; i < pts.length - 1; i++){ const a = pts[i], b = pts[i + 1], L = Math.hypot(b.x - a.x, b.y - a.y), ang = (Math.atan2(b.y - a.y, b.x - a.x)*180/Math.PI).toFixed(1), k = (L / s.w).toFixed(3);
    ps.push(fly('bolt', (a.x + b.x)/2, (a.y + b.y)/2, px, [{transform:`rotate(${ang}deg) scale(${k*.2}, 1)`, opacity:0}, {transform:`rotate(${ang}deg) scale(${k}, 1)`, opacity:1, offset:.3},
      {transform:`rotate(${ang}deg) scale(${k}, -1)`, opacity:1, offset:.55}, {transform:`rotate(${ang}deg) scale(${k}, 1)`, opacity:0}], 200/sp, {ease:steps(4), delay:(i*70)/sp}));
    if(!lowOf(o)) ps.push(fly('flash', b.x, b.y, px + 1, [{transform:'scale(.4)', opacity:0}, {transform:'scale(1.4)', opacity:1, offset:.4}, {transform:'scale(1.8)', opacity:0}], 180/sp, {ease:steps(4), delay:(i*70 + 60)/sp})); }
  return all(ps); };
M.warningPulse = function(src, saw, o){ o = o || {}; if(RM()) return NONE(); const eyes = (saw || []).filter(e=> e && e.isConnected).slice(0, 5), s0 = src && src.isConnected ? centre(tileOf(src)) : null;
  const c = s0 && s0.w ? s0 : (eyes[0] ? centre(tileOf(eyes[0])) : null); if(!c || !c.w) return NONE(); const px = pxFor(c.w) + 1, sp = speedOf(o), ps = [];
  ps.push(fly('warn', c.x, c.y, px, [{transform:'scale(.3)', opacity:0}, {transform:'scale(1.25)', opacity:1, offset:.2}, {transform:'scale(1)', opacity:1, offset:.35}, {transform:'scale(1.15)', opacity:1, offset:.5},
    {transform:'scale(1)', opacity:1, offset:.75}, {transform:'scale(1)', opacity:0}], 400/sp, {ease:steps(6)}));
  if(!lowOf(o)){ [0, 1].forEach(i=> ps.push(fly('ringY', c.x, c.y, px - 1, [{transform:'scale(.5)', opacity:0}, {transform:'scale(.6)', opacity:1, offset:.1}, {transform:'scale(2.6)', opacity:0}], 300/sp, {ease:steps(6), delay:(i*90)/sp})));
    eyes.forEach((e, i)=>{ const d = centre(tileOf(e)); if(!d.w) return; const dy = Math.sign(d.y - c.y) || 1;
      nudge(e, [{translate:'0 0'}, {translate:`0 ${dy*7}px`, offset:.35}, {translate:`0 ${dy*3}px`, offset:.65}, {translate:'0 0'}], 300/sp, (90 + i*25)/sp);
      ps.push(fly('bang', d.x + d.w*.32, d.y - d.h*.34, px, POP(.3, -6), 280/sp, {ease:steps(4), delay:(90 + i*25)/sp})); }); }
  return all(ps); };
M.rendAround = function(src, o){ o = o || {}; const c = src && src.x != null ? (RM() ? null : src) : begin(src); if(!c || !c.w) return NONE(); const px = pxFor(c.w) + 1, sp = speedOf(o), ps = [], n = lowOf(o) ? 4 : 8;
  for(let i = 0; i < n; i++){ const a = i/n*Math.PI*2 + .2; ps.push(fly('shardR', c.x, c.y, px, [{transform:'translate(0,0) scale(.5)', opacity:0}, {transform:`translate(${(Math.cos(a)*c.w*.35).toFixed(1)}px, ${(Math.sin(a)*c.h*.3).toFixed(1)}px) scale(1.1)`, opacity:1, offset:.35},
    {transform:`translate(${(Math.cos(a)*c.w*.9).toFixed(1)}px, ${(Math.sin(a)*c.h*.75).toFixed(1)}px) scale(.8)`, opacity:0}], 360/sp, {ease:steps(6)})); }
  if(!lowOf(o)) ps.push(fly('ringR', c.x, c.y, px - 1, [{transform:'scale(.4)', opacity:0}, {transform:'scale(.5)', opacity:1, offset:.1}, {transform:'scale(2.2)', opacity:0}], 300/sp, {ease:steps(6)}));
  return all(ps); };
M.rendMark = function(t, o){ o = o || {}; const c = begin(t); if(!c) return NONE(); const px = pxFor(c.w) + 1, sp = speedOf(o), ps = [];
  ps.push(fly('heartX', c.x, c.y - c.h*.12, px, POP(1.6, -c.h*.1), 340/sp, {ease:steps(5)}));
  if(!lowOf(o)) [-1, 1].forEach(s=> ps.push(fly('shardR', c.x + s*c.w*.12, c.y - c.h*.12, px - 1, [{transform:'translate(0,0)', opacity:0}, {transform:'translate(0,0)', opacity:1, offset:.3}, {transform:`translate(${s*c.w*.25}px, ${c.h*.15}px)`, opacity:0}], 280/sp, {ease:steps(4), delay:80/sp})));
  return all(ps); };
M.tokenTick = function(badge, o){ o = o || {}; if(!badge || RM()) return NONE(); const r = badge.getBoundingClientRect(); if(!r.width) return NONE(); const sp = speedOf(o), ps = [], x = r.left + r.width/2;
  nudge(badge, [{scale:'1'}, {scale:'.7', offset:.3}, {scale:'1.15', offset:.6}, {scale:'1'}], 320/sp);
  ps.push(fly('minus1', x, r.top - 2, 2, [{transform:'translateY(0)', opacity:0}, {transform:'translateY(-4px)', opacity:1, offset:.3}, {transform:'translateY(-14px)', opacity:0}], 340/sp, {ease:steps(5)}));
  if(!lowOf(o)) ps.push(fly('spark', x, r.top + r.height/2, 2, [{transform:'scale(.5)', opacity:0}, {transform:'scale(1.4)', opacity:1, offset:.4}, {transform:'scale(1.8)', opacity:0}], 200/sp, {ease:steps(4)}));
  return all(ps); };
css('aura', `.fxv-aura{position:absolute; inset:-12px; z-index:-1; pointer-events:none; border-radius:14px; contain:layout style;}
.fxv-aura > i{position:absolute; display:block; width:5px; height:5px; will-change:transform, opacity;}
.fxv-au-ember{box-shadow:0 0 0 2px rgba(255,150,60,.55), 0 0 14px 5px rgba(255,110,30,.7), 0 0 30px 10px rgba(255,60,10,.3);}
.fxv-au-ember > i{background:#ffd27a; box-shadow:0 0 0 1px #c2380e, 0 3px 0 #e8461e;}
.fxv-au-frost{box-shadow:0 0 0 2px rgba(190,230,255,.6), 0 0 14px 5px rgba(120,195,255,.7), 0 0 30px 10px rgba(80,160,255,.3);}
.fxv-au-frost > i{width:7px; height:5px; background:rgba(245,252,255,.95); box-shadow:0 0 0 1px rgba(70,140,210,.8), 3px -3px 0 rgba(200,232,255,.8);}
.fxv-au-sparkle{box-shadow:0 0 0 2px rgba(255,240,170,.6), 0 0 14px 5px rgba(255,220,100,.65), 0 0 28px 9px rgba(255,190,60,.28);}
.fxv-au-sparkle > i{width:3px; height:3px; background:#fff; box-shadow:3px 0 #ffd23a, -3px 0 #ffd23a, 0 3px #ffd23a, 0 -3px #ffd23a, 0 0 0 4px rgba(150,100,10,.25);}
.fxv-aura.is-moving.fxv-au-ember > i{animation:fxvEmberUp 1.6s steps(12, end) infinite;}
.fxv-aura.is-moving.fxv-au-frost > i{animation:fxvBreath 2.2s steps(16, end) infinite;}
.fxv-aura.is-moving.fxv-au-sparkle > i{animation:fxvTwinkle 1.4s steps(10, end) infinite;}
@keyframes fxvEmberUp{from{transform:translateY(0); opacity:0;} 20%{opacity:1;} to{transform:translateY(-34px); opacity:0;}}
@keyframes fxvBreath{from{transform:translate(0, 0) scale(.6); opacity:0;} 30%{opacity:.9;} to{transform:translate(var(--dx, 10px), -6px) scale(1.6); opacity:0;}}
@keyframes fxvTwinkle{0%, 100%{transform:scale(.3); opacity:0;} 50%{transform:scale(1.2); opacity:1;}}
.fxv-aura.is-low > i:nth-child(n+5), html[data-fx="low"] .fxv-aura > i:nth-child(n+5), html[data-fx="none"] .fxv-aura > i{display:none;}
@media (prefers-reduced-motion: reduce){ .fxv-aura > i{animation:none !important;} }`);
const AURAS = ['ember', 'frost', 'sparkle'];
M.AURAS = AURAS;
const auraHTML = k=> seeded(8, k.length*11 + 5, (r, i)=>{ const e = i % 4, a = (8 + r()*84).toFixed(0), d = (-r()*2).toFixed(2), dx = (e === 1 ? 10 : e === 3 ? -10 : (r() - .5)*12).toFixed(0);
  const pos = e === 0 ? `left:${a}%; bottom:-2px;` : e === 1 ? `right:-2px; top:${a}%;` : e === 2 ? `left:${a}%; top:-2px;` : `left:-2px; top:${a}%;`;
  return `<i style="${pos} animation-delay:${d}s; --dx:${dx}px"></i>`; }).join('');
M.skinAura = function(card, kind, o){ o = o || {}; if(!card) return null; const old = card.querySelector(':scope > .fxv-aura'); if(old) old.remove(); if(!AURAS.includes(kind)) return null;
  if(getComputedStyle(card).position === 'static') card.style.position = 'relative';
  const l = document.createElement('div'); l.className = `fxv-aura fxv-au-${kind}${o.moving && !RM() ? ' is-moving' : ''}${lowOf(o) ? ' is-low' : ''}`; l.setAttribute('aria-hidden', 'true'); l.innerHTML = auraHTML(kind);
  card.insertBefore(l, card.firstChild); return l; };
M.keenSniff = function(att, tgt, o){ o = o || {}; const b = begin(tgt); if(!b) return NONE(); const a = att && att.isConnected ? centre(tileOf(att)) : null, px = pxFor(b.w) + 1, sp = speedOf(o), ps = [];
  const has = !!(a && a.w), dy = has ? (Math.sign(b.y - a.y) || -1) : -1, n = has ? a : b;
  if(has && !lowOf(o)) for(let i = 0; i < 3; i++){ const f = (i - 1)*.22, x0 = b.x + f*b.w, y0 = b.y, dx = a.x + f*a.w*.5 - x0, dyy = a.y + dy*a.h*.3 - y0;
    ps.push(fly('scent', x0, y0, px - 1, [{transform:'translate(0,0) scaleY(.5)', opacity:0}, {transform:`translate(${(dx*.35).toFixed(1)}px, ${(dyy*.35).toFixed(1)}px) scaleY(1)`, opacity:.95, offset:.35},
      {transform:`translate(${(dx*.8).toFixed(1)}px, ${(dyy*.8).toFixed(1)}px) scaleY(1.2)`, opacity:0}], 340/sp, {ease:steps(6), delay:(i*30)/sp})); }
  ps.push(fly('nose', n.x, n.y + dy*n.h*.32, px, [{transform:'scale(.3)', opacity:0}, {transform:'scale(1.1)', opacity:1, offset:.3}, {transform:'scale(.9, 1.1)', opacity:1, offset:.45},
    {transform:'scale(1.1, .9)', opacity:1, offset:.6}, {transform:'scale(1)', opacity:1, offset:.8}, {transform:'scale(1)', opacity:0}], 380/sp, {ease:steps(7)}));
  ps.push(fly('glint', b.x, b.y - b.h*.1, px, [{transform:'scale(.2) rotate(0deg)', opacity:0}, {transform:'scale(1.5) rotate(45deg)', opacity:1, offset:.5}, {transform:'scale(.6) rotate(90deg)', opacity:0}], 220/sp, {ease:steps(5), delay:160/sp}));
  return all(ps); };
M.siegeBatter = function(t, o){ o = o || {}; const c = begin(t); if(!c) return NONE(); const px = pxFor(c.w) + 2, sp = speedOf(o), dir = o.fromBelow === false ? -1 : 1, s = sprite('ram', px), ps = [];
  const rot = `rotate(${dir > 0 ? -90 : 90}deg)`, y = c.y + dir*(c.h*.5 + s.w*.5 + 4), Y = v=> `translateY(${v.toFixed(1)}px) ${rot}`, edge = c.y + dir*c.h*.42;
  ps.push(fly('ram', c.x, y, px, [{transform:Y(dir*s.w*.5), opacity:0}, {transform:Y(dir*s.w*.35), opacity:1, offset:.25}, {transform:Y(-dir*(6 + c.h*.08)), opacity:1, offset:.45},
    {transform:Y(dir*8), opacity:1, offset:.62}, {transform:Y(dir*20), opacity:0}], 420/sp, {ease:steps(8)}));
  nudge(t, [{translate:'0 0'}, {translate:`0 ${-dir*6}px`, offset:.3}, {translate:`0 ${dir*2}px`, offset:.6}, {translate:'0 0'}], 260/sp, 190/sp);
  ps.push(fly('flash', c.x, edge, px, [{transform:'scale(.4)', opacity:0}, {transform:'scale(1.6)', opacity:1, offset:.4}, {transform:'scale(2)', opacity:0}], 160/sp, {ease:steps(4), delay:180/sp}));
  if(!lowOf(o)) for(let i = 0; i < 6; i++){ const a = -Math.PI/2*dir + (i - 2.5)*.45, R = c.w*(.35 + (i % 3)*.12);
    ps.push(fly(i % 2 ? 'brick' : 'splint', c.x + (i - 2.5)*c.w*.06, edge, px, [{transform:'translate(0,0) rotate(0deg)', opacity:0}, {transform:'translate(0,0) rotate(0deg)', opacity:1, offset:.1},
      {transform:`translate(${(Math.cos(a)*R).toFixed(1)}px, ${(Math.sin(a)*R*.7 + c.h*.1).toFixed(1)}px) rotate(${(i % 2 ? 1 : -1)*160}deg)`, opacity:0}], 300/sp, {ease:steps(6), delay:190/sp})); }
  return all(ps); };
M.bulwarkPalisade = function(wall, o){ o = o || {}; const c = begin(wall); if(!c) return NONE(); const px = pxFor(c.w) + 1, sp = speedOf(o), s = sprite('stake', px), foot = c.r.bottom - s.h*.5 - 2, ps = [], beats = [0, 120, 250];
  [-.3, 0, .3].forEach((f, i)=>{ const x = c.x + f*c.w;
    ps.push(fly('stake', x, foot, px, [{transform:`translateY(${s.h}px) scaleY(.2)`, opacity:0}, {transform:'translateY(-3px) scaleY(1.1)', opacity:1, offset:.3}, {transform:'translateY(0) scaleY(1)', opacity:1, offset:.45},
      {transform:'translateY(0) scaleY(1)', opacity:1, offset:.85}, {transform:'translateY(0) scaleY(1)', opacity:0}], 320/sp, {ease:steps(6), delay:beats[i]/sp}));
    if(!lowOf(o)) ps.push(fly('dust', x, c.r.bottom - 2, px - 1, [{transform:'scale(.5)', opacity:0}, {transform:'scale(.7)', opacity:.9, offset:.2}, {transform:`translate(${f*20}px, -6px) scale(1.5)`, opacity:0}], 300/sp, {ease:steps(4), delay:beats[i]/sp})); });
  if(!lowOf(o)){ const k = (c.w*.75)/sprite('lash', px).w;
    ps.push(fly('lash', c.x, foot - s.h*.15, px, [{transform:'scale(0, 1)', opacity:0}, {transform:'scale(0, 1)', opacity:1, offset:.6}, {transform:`scale(${k.toFixed(3)}, 1)`, opacity:1, offset:.75}, {transform:`scale(${k.toFixed(3)}, 1)`, opacity:0}], 520/sp, {ease:steps(6)})); }
  return all(ps); };
const COUNT = {loneWolf:'wolf', throng:'crowd', plenty:'cardB'};
M.COUNT_KINDS = Object.keys(COUNT);
M.countUp = function(el, o){ o = o || {}; const c = begin(el); if(!c) return NONE(); const kind = COUNT[o.kind] ? o.kind : 'throng', px = pxFor(c.w), sp = speedOf(o), ps = [], lo = lowOf(o);
  const n = Math.max(1, Math.min(10, o.n | 0 || 1)), gap = Math.min(px*3, (c.w*.9)/n), y = c.y - c.h*.42, T0 = lo ? 0 : n*45, total = T0 + 320, sy = c.y - c.h*.12, d = T0/sp;
  if(!lo) for(let i = 0; i < n; i++){ const x = c.x + (i - (n - 1)/2)*gap, t = (i*45)/total;
    ps.push(fly('dot', x, y, Math.max(2, px - 1), [{transform:'scale(0)', opacity:0, offset:0}, {transform:'scale(0)', opacity:0, offset:t}, {transform:'scale(1.4)', opacity:1, offset:t + .04},
      {transform:'scale(1)', opacity:1, offset:T0/total}, {transform:`translate(${(c.x - x).toFixed(1)}px, ${(sy - y).toFixed(1)}px) scale(.4)`, opacity:0}], total/sp, {ease:steps(10)})); }
  if(kind === 'plenty') [-1, 0, 1].forEach(k=> ps.push(fly('cardB', c.x + k*px*3, sy, px + 1, [{transform:'rotate(0deg) scale(.3)', opacity:0}, {transform:`rotate(${k*22}deg) translateY(${-px*2}px) scale(1.1)`, opacity:1, offset:.35},
    {transform:`rotate(${k*22}deg) translateY(${-px*2}px) scale(1)`, opacity:1, offset:.75}, {transform:`rotate(${k*22}deg) translateY(${-px*4}px) scale(1)`, opacity:0}], 320/sp, {ease:steps(6), delay:d})));
  else ps.push(fly(COUNT[kind], c.x, sy, kind === 'throng' ? px : px + 1, POP(.3, -c.h*.1), 320/sp, {ease:steps(6), delay:d}));
  if(!lo) ps.push(fly('ring', c.x, sy, px, [{transform:'scale(.4)', opacity:0}, {transform:'scale(.5)', opacity:1, offset:.1}, {transform:'scale(2.2)', opacity:0}], 300/sp, {ease:steps(6), delay:d}));
  return all(ps); };
const defsNow = ()=>{ try{ return typeof getCardDefs === 'function' ? getCardDefs() : {}; }catch(e){ return {}; } };
const fxIn = (defs, id)=> ((defs && defs[id]) || {}).effects || {};
const structural = d=> !!d && ((d.archetypes || []).includes('Structure') || d.type === 'Structure');
const siegeHit = (ev, defs)=>{ if(ev.type === 'hitHQ') return !!ev.siege; if(ev.type !== 'hit' || !((ev.dmg || 0) > 0)) return false;
  const af = fxIn(defs, ev.attDefId); return !!(af.siege || Number(af.demolisher) > 0) && structural(defs[ev.targetDefId]); };
const keenHit = (ev, defs, m)=>{ if(ev.type !== 'hit' || ev.friendly || ev.targetUid == null) return false; const af = fxIn(defs, ev.attDefId), tf = fxIn(defs, ev.targetDefId);
  if(!af.keenSense || tf.flying) return false; const r = rulesOf(m), f = fieldOf(m);
  return !!(tf.evasive || (r.dark && !af.darksight) || r.fog || r.misty || f === 'fog' || r.sandstorm === 'blind'); };
M.bossCrown = function(anchor, o){
  o = o || {}; const c = begin(anchor); if(!c) return NONE(); const sp = speedOf(o), big = !!o.big, px = Math.max(3, pxFor(c.w) + (big ? 2 : 1)), ps = [], top = c.r.top + sprite('crown', px).h*.5 + 4;
  later(()=> snd('crownClang'), 360/sp);
  ps.push(fly('crown', c.x, top, px, [{transform:`translateY(${-c.h*.9}px)`, opacity:0}, {transform:`translateY(${-c.h*.9}px)`, opacity:1, offset:.1}, {transform:'translateY(0) scale(1.15, .8)', opacity:1, offset:.38},
    {transform:'translateY(-6px) scale(.95, 1.08)', opacity:1, offset:.48}, {transform:'translateY(0) scale(1)', opacity:1, offset:.58}, {transform:'translateY(0) scale(1)', opacity:1, offset:.88}, {transform:'translateY(-4px) scale(1)', opacity:0}], 1000/sp, {ease:steps(14)}));
  if(!lowOf(o)){
    (big ? [0, 1] : [0]).forEach(i=> ps.push(fly('ringY', c.x, c.y, px, [{transform:'scale(.4)', opacity:0}, {transform:'scale(.5)', opacity:1, offset:.1}, {transform:`scale(${3 + i*1.5})`, opacity:0}], 520/sp, {ease:steps(8), delay:(380 + i*120)/sp})));
    for(let i = 0; i < 6; i++){ const s = i % 2 ? 1 : -1; ps.push(fly('dust', c.x + s*c.w*.2, c.r.bottom - 2, px - 1, [{transform:'translate(0,0) scale(.6)', opacity:.9}, {transform:`translate(${s*c.w*(.3 + i*.07)}px, ${-c.h*.08}px) scale(1.4)`, opacity:0}], 420/sp, {ease:steps(5), delay:380/sp})); }
    [-1, 1].forEach(s=> ps.push(fly('spark', c.x + s*sprite('crown', px).w*.6, top - px*2, px, POP(.3, -6), 300/sp, {ease:steps(4), delay:420/sp})));
  }
  return all(ps);
};
M.cageSnap = function(target, o){
  o = o || {}; const c = begin(target); if(!c) return NONE(); const sp = speedOf(o), px = pxFor(c.w), ps = [];
  snd('cageSlam');
  [-1, 1].forEach(s=>{ const b = layer('fxv-box fxv-bars'); Object.assign(b.style, {left:(s < 0 ? c.r.left : c.x) + 'px', top:c.r.top + 'px', width:(c.w/2) + 'px', height:c.h + 'px'});
    ps.push(play(b, [{translate:`${s*c.w*.6}px 0`, opacity:0}, {translate:`${s*c.w*.6}px 0`, opacity:1, offset:.05}, {translate:'0 0', opacity:1, offset:.35}, {translate:`${s*3}px 0`, opacity:1, offset:.42},
      {translate:'0 0', opacity:1, offset:.5}, {translate:'0 0', opacity:1, offset:.82}, {translate:'0 0', opacity:0}], 520/sp, {ease:steps(8)})); });
  ps.push(fly('lock', c.x, c.y, px + 1, [{transform:'scale(0)', opacity:0}, {transform:'scale(0)', opacity:0, offset:.3}, {transform:'scale(1.3)', opacity:1, offset:.5}, {transform:'scale(1)', opacity:1, offset:.78}, {transform:'scale(1)', opacity:0}], 520/sp, {ease:steps(6)}));
  if(!lowOf(o)) [-1, 1].forEach(s=> ps.push(fly('vine', c.x + s*c.w*.3, c.r.bottom - sprite('vine', px).h*.5, px, [{transform:'scaleY(0)', opacity:1}, {transform:'scaleY(1)', opacity:1, offset:.5}, {transform:'scaleY(1)', opacity:0}],
    420/sp, {ease:steps(5), delay:120/sp, extra: s > 0 ? 'scale:-1 1;' : ''})));
  return all(ps);
};
M.boneRattle = function(target, o){
  o = o || {}; const c = begin(target); if(!c) return NONE(); const sp = speedOf(o), px = pxFor(c.w) + 1, ps = [], y = c.r.top + c.h*.28;
  snd('boneClatter');
  ps.push(fly('skull', c.x, y, px, [{transform:'translateY(12px) scale(.4)', opacity:0}, {transform:'translateY(0) scale(1.1)', opacity:1, offset:.25}, {transform:'rotate(-8deg)', opacity:1, offset:.38},
    {transform:'rotate(8deg)', opacity:1, offset:.5}, {transform:'rotate(0deg)', opacity:1, offset:.62}, {transform:'rotate(0deg)', opacity:1, offset:.92}, {transform:'translateY(-8px)', opacity:0}], 480/sp, {ease:steps(8)}));
  ps.push(fly('eyes', c.x, y - sprite('skull', px).h*.5 + 3.5*px, px, [{opacity:0}, {opacity:0, offset:.62}, {opacity:1, offset:.66}, {opacity:.3, offset:.76}, {opacity:1, offset:.84}, {opacity:0}], 480/sp, {ease:steps(8)}));
  if(!lowOf(o)) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy], i)=> ps.push(fly('bone', c.x, c.y, px - 1, [{transform:'translate(0,0) rotate(0deg) scale(.5)', opacity:0},
    {transform:`translate(${sx*c.w*.2}px, ${sy*c.h*.12}px) rotate(${sx*90}deg) scale(1)`, opacity:1, offset:.3}, {transform:`translate(${sx*c.w*.55}px, ${sy*c.h*.3 + 10}px) rotate(${sx*240}deg) scale(1)`, opacity:0}],
    420/sp, {ease:steps(7), delay:(40 + i*25)/sp})));
  return all(ps);
};
M.mageSigil = function(target, o){
  o = o || {}; const c = begin(target); if(!c) return NONE(); const sp = speedOf(o), px = pxFor(c.w), ps = [], R = c.w*.5, fy = c.r.bottom - c.h*.12;
  snd('sigilChime');
  ps.push(play(runeRing(c.x, fy, R, px, lowOf(o) ? 4 : 8), [{transform:'scale(.3, .12) rotate(0deg)', opacity:0}, {transform:'scale(1, .38) rotate(60deg)', opacity:1, offset:.3},
    {transform:'scale(1, .38) rotate(160deg)', opacity:1, offset:.8}, {transform:'scale(1.3, .5) rotate(200deg)', opacity:0}], 620/sp, {ease:steps(12)}));
  if(!lowOf(o)) for(let i = 0; i < 6; i++){ const a = i/6*Math.PI*2, x = c.x + Math.cos(a)*R*.8, y = fy + Math.sin(a)*R*.3;
    ps.push(fly('mote', x, y, px, [{transform:'translateY(0) scale(.5)', opacity:0}, {transform:`translateY(${-c.h*.2}px) scale(1)`, opacity:1, offset:.4}, {transform:`translateY(${-c.h*(.5 + (i % 3)*.1)}px) scale(.6)`, opacity:0}],
      520/sp, {ease:steps(8), delay:(120 + i*40)/sp})); }
  return all(ps);
};
M.seaSwell = function(target, o){
  o = o || {}; const c = begin(target); if(!c) return NONE(); const sp = speedOf(o), px = pxFor(c.w) + 1, ps = [], foot = c.r.bottom - 4, lo = lowOf(o);
  snd('tideLap');
  nudge(target, [{translate:'0 0'}, {translate:`0 ${-c.h*.06}px`, offset:.4}, {translate:`0 ${c.h*.02}px`, offset:.7}, {translate:'0 0'}], 460/sp, 60/sp);
  (lo ? [0] : [-1, 0, 1]).forEach((k, i)=> ps.push(fly('wave', c.x + k*c.w*.32, foot, px, [{transform:'translateY(6px) scale(.6, 0)', opacity:0}, {transform:`translateY(${-c.h*.1}px) scale(1, 1.2)`, opacity:1, offset:.4},
    {transform:`translateY(${-c.h*.06}px) scale(1.1, 1)`, opacity:1, offset:.7}, {transform:'translateY(8px) scale(1.2, .3)', opacity:0}], 480/sp, {ease:steps(8), delay:(i*50)/sp})));
  if(!lo) for(let i = 0; i < 6; i++){ const dx = (i - 2.5)*c.w*.14, up = c.h*(.3 + (i % 3)*.08);
    ps.push(fly('sweat', c.x + dx*.4, foot - c.h*.1, px - 1, [{transform:'translate(0,0)', opacity:0}, {transform:`translate(${(dx*.6).toFixed(1)}px, ${-up}px)`, opacity:1, offset:.45}, {transform:`translate(${dx.toFixed(1)}px, ${-up*.4}px)`, opacity:0}],
      460/sp, {ease:steps(8), delay:(140 + i*20)/sp})); }
  return all(ps);
};
const SMALL = {cage:'cageSnap', skeleton:'boneRattle', mage:'mageSigil', sea:'seaSwell'};
M.bossAct = function(family, target, o){ const f = SMALL[family]; return f && target ? M[f](target, o) : NONE(); };
const fightNode = m=>{ const c = m && m.conquestNode; if(!c) return null; try{ const f = typeof findConquestNode === 'function' ? findConquestNode(c.mapId, c.nodeId) : null; return f ? f.node : c; }catch(e){ return c; } };
Object.assign(SPRITES, {
  zap:   {pal:{w:'#fffbd0', y:'#ffe066', o:'#c98a10'}, rows:['.....ww', '....wy.', '...wy..', '..wy...', '.wwwwww', '....wy.', '...wy..', '..wy...', '.wy....', 'wo.....']},
  flake: {pal:{w:'#ffffff', c:'#9fd8ff'}, rows:['.w.w.', 'w.c.w', '.ccc.', 'w.c.w', '.w.w.']},
});
SPRITES.dropG = {pal:{r:'#5fd35a', h:'#d0ffb8', d:'#2a6a1e'}, rows:SPRITES.drop.rows};
SPRITES.puffY = {pal:{v:'rgba(240,226,120,.95)'}, rows:SPRITES.wisp.rows};
SPRITES.ringO = {pal:{w:'#ffc070', y:'#c0400e'}, rows:SPRITES.ring.rows};
SPRITES.ringB = {pal:{w:'#d8f2ff', y:'#3f8ad0'}, rows:SPRITES.ring.rows};
const FK = {shock:{s:'zap', ring:'ringY', chip:'spark'}, heat:{s:'flame', ring:'ringO', chip:'spark'}, cold:{s:'flake', ring:'ringB', chip:'glint'},
  poison:{s:'dropG', ring:'ringG', chip:'spore'}, fumes:{s:'puffY', ring:'ringY', chip:'spore'}};
M.FIELD_ACT_KINDS = Object.keys(FK);
const envSpark = (from, c, px, sp, lo)=>{ if(lo || !from || !from.isConnected) return 0; const r = from.getBoundingClientRect(); if(!r.width) return 0;
  const x0 = r.left + r.width/2, y0 = r.top + r.height/2, dx = (c.x - x0).toFixed(1), dy = (c.r.top + c.h*.3 - y0).toFixed(1), ms = 230/sp;
  [0, 1].forEach(i=> fly('spark', x0, y0, px + 2 - i, [{transform:'translate(0,0) scale(.6)', opacity:0}, {transform:'translate(0,0) scale(1.3)', opacity:1, offset:.15},
    {transform:`translate(${dx}px, ${dy}px) scale(1)`, opacity:1, offset:.9}, {transform:`translate(${dx}px, ${dy}px) scale(.5)`, opacity:0}], ms, {ease:steps(9), delay:i*45/sp}));
  return ms*.85; };
M.fieldHit = function(target, o){
  o = o || {}; const c = begin(target); if(!c) return NONE(); const k = FK[o.kind] || FK.shock, sp = speedOf(o), px = pxFor(c.w) + 1, lo = lowOf(o), ps = [];
  const d = envSpark(o.from, c, px - 1, sp, lo), top = c.r.top + c.h*.32;
  ps.push(fly(k.s, c.x, top, px + 1, [{transform:`translateY(${(-c.h*.7).toFixed(1)}px) scale(.8)`, opacity:0}, {transform:`translateY(${(-c.h*.7).toFixed(1)}px) scale(.8)`, opacity:1, offset:.08},
    {transform:'translateY(0) scale(1.2)', opacity:1, offset:.4}, {transform:'translateY(0) scale(1)', opacity:1, offset:.72}, {transform:'translateY(4px) scale(1)', opacity:0}], 420/sp, {ease:steps(8), delay:d}));
  if(!lo){
    ps.push(fly(k.ring, c.x, top, px - 1, [{transform:'scale(.4)', opacity:0}, {transform:'scale(.7)', opacity:1, offset:.15}, {transform:'scale(3)', opacity:0}], 400/sp, {ease:steps(7), delay:d + 160/sp}));
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy], i)=> ps.push(fly(k.chip, c.x, top, px - 1, [{transform:'translate(0,0)', opacity:1},
      {transform:`translate(${(sx*c.w*.38).toFixed(1)}px, ${(sy*c.h*.2 + 8).toFixed(1)}px)`, opacity:0}], 340/sp, {ease:steps(6), delay:d + (170 + i*15)/sp})));
  }
  return all(ps);
};
M.fieldMark = function(target, o){
  o = o || {}; const c = begin(target); if(!c) return NONE(); const k = FK[o.kind] || FK.poison, sp = speedOf(o), px = pxFor(c.w), lo = lowOf(o), ps = [];
  const d = envSpark(o.from, c, px, sp, lo);
  ps.push(fly(k.ring, c.x, c.y, px, [{transform:'scale(3)', opacity:0}, {transform:'scale(2.2)', opacity:1, offset:.25}, {transform:'scale(1)', opacity:1, offset:.62}, {transform:'scale(.9)', opacity:0}], 440/sp, {ease:steps(7), delay:d}));
  if(!lo){ const y = c.r.top + c.h*.24;
    ps.push(fly(k.s, c.x, y, px + 2, [{transform:'translateY(-10px) scale(.4)', opacity:0}, {transform:'translateY(-14px) scale(1.25)', opacity:1, offset:.35},
      {transform:'translateY(0) scale(1)', opacity:1, offset:.7}, {transform:'translateY(6px) scale(.8)', opacity:0}], 480/sp, {ease:steps(8), delay:d + 80/sp}));
    [-1, 1].forEach((s, i)=> ps.push(fly(k.chip, c.x + s*c.w*.3, c.y, px, [{transform:'translateY(0) scale(.6)', opacity:0}, {transform:`translateY(${(-c.h*.18).toFixed(1)}px) scale(1)`, opacity:1, offset:.4},
      {transform:`translateY(${(-c.h*.32).toFixed(1)}px) scale(.6)`, opacity:0}], 380/sp, {ease:steps(6), delay:d + (200 + i*40)/sp})));
  }
  return all(ps);
};
const envCardOf = row=> row ? document.querySelector('#fieldCondCard .env-card[data-fieldhover="cond:' + row + '"]') : document.querySelector('.field-weather.env-card');
function vfx5Plan(ev, m){
  const T = ev.type;
  if(T === 'fieldTick'){ const f = ev.field;
    if(f === 'thunderHit' && !ev.atheist) return ['fieldHit', 'shock', 'thunderstorm', 'shockTone', 0];
    if(f === 'heatwave' && (ev.dmg || 0) > 0) return ['fieldHit', 'heat', null, 'fireIgnite', 0];
    if(f === 'swampFever') return ['fieldMark', 'poison', 'swampFever', null, 0];
    if(f === 'freezing') return ['fieldMark', 'cold', 'freezing', null, 380];
    return null; }
  if(T === 'statusFx' && ev.kind === 'choking') return ['fieldMark', 'fumes', 'sulphurFumes', null, 0];
  if(T === 'statusFx' && ev.kind === 'frostbite' && rulesOf(m).frostbite && !isMine(ev.side)) return ['fieldMark', 'cold', 'frostbite', null, 120];
  return null;
}
function vfx5Event(ev, env, o){
  const p = vfx5Plan(ev, env.match); if(!p) return; const t = env.el(ev.uid != null ? ev.uid : ev.targetUid); if(!t) return;
  env.at(p[4], ()=>{ if(!t.isConnected) return; if(p[3] && env.once('fxv5-' + p[3])) snd(p[3]); M[p[0]](t, Object.assign({kind:p[1], from:envCardOf(p[2])}, o)); });
}
Object.assign(SPRITES, {
  sporeB: {pal:{s:'#7cc4ff', w:'#eaf6ff'}, rows:['.ss.', 'swws', 'swws', '.ss.']},
  sporeP: {pal:{s:'#ff7ccf', w:'#ffeaf7'}, rows:['.ss.', 'swws', 'swws', '.ss.']},
  sporeG: {pal:{s:'#8fdc4a', w:'#f0ffe0'}, rows:['.ss.', 'swws', 'swws', '.ss.']},
});
SPRITES.puffB = {pal:{v:'rgba(140,200,255,.95)'}, rows:SPRITES.wisp.rows};
SPRITES.puffP = {pal:{v:'rgba(255,150,220,.95)'}, rows:SPRITES.wisp.rows};
SPRITES.puffG = {pal:{v:'rgba(170,235,110,.95)'}, rows:SPRITES.wisp.rows};
SPRITES.ringP = {pal:{w:'#ffd8f2', y:'#d04aa0'}, rows:SPRITES.ring.rows};
const SPORE = {blue:{s:'sporeB', puff:'puffB', ring:'ringB'}, pink:{s:'sporeP', puff:'puffP', ring:'ringP'}, green:{s:'sporeG', puff:'puffG', ring:'ringG'}};
M.SPORE_COLOURS = Object.keys(SPORE);
M.FUNKY_WARP_MS = 900; M.SPORE_ARC_MS = 520;
css('funky', `.fxv-funky-tint{pointer-events:none; border-radius:12px; opacity:0;
  background:radial-gradient(ellipse 60% 50% at 20% 30%, rgba(120,190,255,.55), transparent 70%), radial-gradient(ellipse 60% 50% at 80% 40%, rgba(255,120,210,.55), transparent 70%), radial-gradient(ellipse 70% 50% at 50% 85%, rgba(150,230,90,.55), transparent 70%);}
@media (prefers-reduced-motion: reduce){ .fxv-funky-tint{display:none;} }`);
M.funkyTint = function(host, o){
  o = o || {}; host = host || document.getElementById('battlefieldEl'); if(!host || RM() || lowOf(o)) return NONE();
  const r = host.getBoundingClientRect(); if(!r.width) return NONE(); const t = layer('fxv-funky-tint');
  Object.assign(t.style, {left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px'});
  return play(t, [{opacity:0}, {opacity:.4, offset:.25}, {opacity:.12, offset:.5}, {opacity:.34, offset:.72}, {opacity:0}], M.FUNKY_WARP_MS/speedOf(o), {ease:'ease-in-out'});
};
M.capsSwell = function(el, o){ if(!el || RM()) return NONE(); return play(el, [{scale:'1'}, {scale:'1.12', offset:.4}, {scale:'.97', offset:.7}, {scale:'1'}], 600/speedOf(o), {ease:'ease-in-out', keep:true}); };
M.sporeVolley = function(from, target, o){
  o = o || {}; const c = begin(target); if(!c) return NONE(); const k = SPORE[o.colour] || SPORE.green, sp = speedOf(o), px = pxFor(c.w) + 1, lo = lowOf(o), ps = [];
  let d = Math.max(0, o.delay || 0); const r = from && from.isConnected ? from.getBoundingClientRect() : null;
  if(r && r.width){ const x0 = r.left + r.width/2, y0 = r.top + r.height/2, dx = c.x - x0, dy = c.y - y0, lift = -Math.max(40, Math.abs(dx)*.35), ms = M.SPORE_ARC_MS/sp;
    ps.push(fly(k.s, x0, y0, px, [0, .2, .4, .6, .8, 1].map(t=> ({transform:`translate(${(dx*t).toFixed(1)}px, ${(dy*t + lift*4*t*(1 - t)).toFixed(1)}px) scale(${(.7 + .5*Math.sin(t*Math.PI)).toFixed(2)})`, opacity: t ? 1 : 0, offset:t})), ms, {ease:steps(12), delay:d}));
    d += ms*.95; }
  if(!lo){
    ps.push(fly(k.puff, c.x, c.y, px + 1, [{transform:'scale(.4)', opacity:0}, {transform:'scale(1.4)', opacity:1, offset:.3}, {transform:'scale(2.2)', opacity:0}], 420/sp, {ease:steps(7), delay:d}));
    ps.push(fly(k.ring, c.x, c.y, px - 1, [{transform:'scale(.5)', opacity:0}, {transform:'scale(.8)', opacity:1, offset:.2}, {transform:'scale(2.6)', opacity:0}], 380/sp, {ease:steps(6), delay:d + 60/sp})); }
  return all(ps);
};
function field3Event(ev, env, o){
  if(ev.type !== 'fieldTick' || ev.field !== 'funkySpores' || ev.uid != null) return;
  const caps = hq('B'), bf = document.getElementById('battlefieldEl'), sp = speedOf(o);
  tick(()=>{ snd('sporeWarp'); M.funkyTint(bf, o); M.capsSwell(caps, o); });
  (ev._funky || []).forEach((x, i)=> env.at((M.FUNKY_WARP_MS + i*90)/sp, ()=>{ const t = env.el(x.uid); if(!t || !t.isConnected) return; if(!i || !lowOf(o)) snd('sporePop'); M.sporeVolley(caps, t, Object.assign({colour:x.colour}, o)); }));
}
const CHEST_PAL = {k:'#2b1709', d:'#6b3d1c', w:'#9c6230', W:'#c98d4e', h:'#ecc07e', I:'#9aa4b3', L:'#d7dee8', i:'#4a505c', g:'#ffd04a', G:'#b8801a', n:'#1a0d05', m:'#3a1f0c'};
Object.assign(SPRITES, {
  chestLid:  {pal:CHEST_PAL, rows:['....kkkkkkkkkkkkkkkk....', '..kkhLIhhhhhhhhhhILhkk..', '.khWWLIWWWWWWWWWWILWWhk.', 'kWWWWLIWWWWWWWWWWILWWWWk', 'kwwwwLIwwwwwwwwwwILwwwwk',
    'kwwwwLIwwwgGGgwwwILwwwwk', 'kddddLIdddgGGgdddILddddk', 'kkkkkkkkkkgGGgkkkkkkkkkk']},
  chestOpen: {pal:CHEST_PAL, rows:['....kkkkkkgGGgkkkkkk....', '..kkhWWWWWgGGgWWWWWhkk..', '.kddddddddddddddddddddk.', '.kmmmmmmmmmmmmmmmmmmmmk.', 'kddddddddddddddddddddddk',
    'kmmmmmmmmmmmmmmmmmmmmmmk', 'knnnnnnnnnnnnnnnnnnnnnnk', 'kmnnnnnnnnnnnnnnnnnnnnmk']},
  chestBody: {pal:CHEST_PAL, rows:['kddddLIdddgkkgdddILddddk', 'kWWWWLIWWggggggWWILWWWWk', 'kwwwwLIwwgGkkGgwwILwwwwk', 'kwwwwLIwwgGkkGgwwILwwwwk', 'kwwwwLIwwggggggwwILwwwwk',
    'kddddLIddddddddddILddddk', 'kWWWWLIWWWWWWWWWWILWWWWk', 'kIwwwLIwwwwwwwwwwILwwwIk', 'kLIwwLIwwwwwwwwwwILwwILk', 'kddddLIddddddddddILddddk', 'kkkkkkkkkkkkkkkkkkkkkkkk', '.kkk................kkk.']},
});
Object.assign(CUES, {
  chestThud(P){ P.sweep(150, 42, 0.28, 'sine', 0.2); P.fnoise(0.14, 0.1, {type:'lowpass', freq:700, freqEnd:160, attack:0.002}); P.fnoise(0.03, 0.06, {type:'bandpass', freq:1800, q:2, attack:0.001, delay:0.01}); P.tone(196, 0.06, 'square', 0.03, 0.012); },
  chestRattle(P, j){ j = j | 0; [0, 0.06, 0.12].forEach((d, i)=> P.fnoise(0.03, 0.06, {type:'bandpass', freq:900 + i*250 + j*120, q:3, attack:0.001, delay:d})); P.tone(1200 + j*180, 0.04, 'square', 0.015, 0.15); },
  chestBurst(P, t){ t = t | 0; P.fnoise(0.4, 0.08, {type:'highpass', freq:900, freqEnd:5200, attack:0.01}); P.sweep(220, 660, 0.18, 'triangle', 0.05);
    [523, 659, 784, 1046].slice(0, 2 + Math.min(2, t)).forEach((f, i)=> P.tone(f*(1 + t*0.06), 0.42, 'sine', 0.035, 0.08 + i*0.05)); },
  chestCrackle(P, t){ t = t | 0; [0, 0.035, 0.09].forEach((d, i)=> P.fnoise(0.035, 0.09, {type:'bandpass', freq:2600 - i*600, q:1.6, attack:0.001, delay:d})); P.sweep(180 - t*18, 90, 0.2 + t*.05, 'sawtooth', 0.03); },
  lootPop(P, i){ i = i | 0; P.sweep(420 + i*40, 980 + i*60, 0.07, 'sine', 0.05); P.fnoise(0.05, 0.05, {type:'bandpass', freq:1500, q:1.4, attack:0.002}); P.tone(1320 + i*90, 0.1, 'sine', 0.025, 0.06); },
});
css('chest', `.fxv-chest{position:fixed; inset:0; z-index:12000; display:flex; align-items:center; justify-content:center; overflow:hidden; outline:none; cursor:pointer;
  background:radial-gradient(ellipse 80% 60% at 50% 58%, rgba(28,58,58,.88), rgba(6,12,14,.95)); touch-action:manipulation; -webkit-tap-highlight-color:transparent; user-select:none;}
.fxv-chest-col{position:relative; display:flex; flex-direction:column; align-items:center; gap:calc(var(--px)*3); width:100%; padding:16px 12px max(16px, env(safe-area-inset-bottom)); box-sizing:border-box;}
.fxv-chest-loot{position:relative; z-index:3; display:flex; flex-wrap:wrap; justify-content:center; align-content:flex-end; gap:18px 12px; max-width:min(94vw, 620px); min-height:var(--ts);}
.fxv-chest-tok{position:relative; width:var(--ts); height:var(--ts); display:grid; place-items:center; border-radius:6px; font-size:calc(var(--ts)*.5); line-height:1; color:#fff6d0;
  background:radial-gradient(circle at 50% 30%, #4a3220, #1f140b 75%); box-shadow:0 0 0 2px var(--c), 0 0 0 4px #2b1709, 0 6px 0 3px rgba(0,0,0,.35);}
.fxv-chest-tok.is-top{box-shadow:0 0 0 2px var(--c), 0 0 0 4px #2b1709, 0 0 18px 5px var(--c), 0 6px 0 3px rgba(0,0,0,.35);}
.fxv-chest-art{position:absolute; inset:4px; border-radius:3px; overflow:hidden; display:grid; place-items:center;}
.fxv-chest-art img{width:100%; height:100%; object-fit:cover; display:block;}
.fxv-chest-art .coin-ico{width:1.35em; height:1.35em; vertical-align:0;}
.fxv-chest-art .cos2-sw{width:70%; height:70%; display:block; border-radius:3px;}
.fxv-chest-shine{position:absolute; top:0; bottom:0; left:0; width:45%; background:linear-gradient(100deg, transparent, rgba(255,255,255,.75), transparent); translate:-120% 0; pointer-events:none;}
.fxv-chest-n{position:absolute; left:50%; bottom:-10px; translate:-50% 0; padding:2px 6px; border-radius:5px; background:#2b1709; border:1px solid var(--c); font-size:12px; font-weight:800; line-height:1.1; white-space:nowrap; color:#fff6d0;}
.fxv-chest-box{position:relative; z-index:2; width:calc(var(--px)*24); height:calc(var(--px)*20); flex:none;}
.fxv-chest-rig{position:absolute; inset:0;}
.fxv-chest-spr{position:absolute; width:var(--px); height:var(--px); background:transparent;}
.fxv-chest-seam{position:absolute; left:var(--px); width:calc(var(--px)*22); top:calc(var(--px)*7); height:var(--px); opacity:0;
  background:linear-gradient(90deg, transparent, var(--c) 14%, #fff 50%, var(--c) 86%, transparent); box-shadow:0 0 calc(var(--px)*2) var(--px) var(--c);}
.fxv-chest-beam{position:absolute; top:calc(var(--px)*1); width:var(--px); height:calc(var(--px)*6); opacity:0; transform-origin:50% 100%; background:linear-gradient(to top, var(--c), transparent);}
.fxv-chest-glow{position:absolute; left:50%; top:calc(var(--px)*7); width:calc(var(--px)*30); height:calc(var(--px)*16); translate:-50% -50%; opacity:0; pointer-events:none;
  background:radial-gradient(ellipse 50% 50% at 50% 55%, #fff 0, var(--c) 34%, transparent 72%);}
.fxv-chest-rays{position:absolute; z-index:-1; left:50%; top:calc(var(--px)*7); width:min(150vmin, 980px); aspect-ratio:1; translate:-50% -50%; border-radius:50%; opacity:0; pointer-events:none;
  background:repeating-conic-gradient(from 0deg, var(--c) 0deg 7deg, transparent 7deg 21deg);
  -webkit-mask:radial-gradient(circle, #000 6%, rgba(0,0,0,.55) 28%, transparent 62%); mask:radial-gradient(circle, #000 6%, rgba(0,0,0,.55) 28%, transparent 62%);}
.fxv-chest-flash{position:absolute; z-index:4; left:50%; top:calc(var(--px)*7); width:calc(var(--px)*40); aspect-ratio:1; translate:-50% -50%; border-radius:50%; opacity:0; pointer-events:none;
  background:radial-gradient(circle, #fff 0, rgba(255,255,255,.85) 18%, var(--c) 42%, transparent 68%);}
.fxv-chest-bit{position:absolute; z-index:4; left:0; top:0; opacity:0; pointer-events:none;}
.fxv-chest-foot{position:relative; z-index:3; height:56px; display:grid; place-items:center;}
.fxv-chest-hint{grid-area:1/1; font-size:13px; font-weight:600; color:rgba(255,246,220,.82);}
.fxv-chest-tap{grid-area:1/1; display:grid; justify-items:center; gap:5px; font:800 18px/1.1 'Baloo 2',system-ui,sans-serif; color:#fff6d0; text-align:center;}
.fxv-chest-tap small{font:600 12px/1.2 'Nunito',system-ui,sans-serif; color:rgba(255,246,220,.82);}
.fxv-chest-pips{display:flex; gap:7px;} .fxv-chest-pips i{width:11px; height:11px; border-radius:3px; rotate:45deg; background:#2b1709; box-shadow:0 0 0 2px #fff6d0;}
.fxv-chest[data-beat="1"] .fxv-chest-pips i:nth-child(1), .fxv-chest[data-beat="2"] .fxv-chest-pips i:nth-child(-n+2), .fxv-chest[data-beat="3"] .fxv-chest-pips i{background:var(--c); box-shadow:0 0 0 2px #fff6d0, 0 0 10px 2px var(--c);}
.fxv-hold{position:fixed; z-index:12050; left:50%; bottom:max(14px, env(safe-area-inset-bottom)); width:160px; height:6px; margin-left:-80px; border-radius:3px; background:rgba(255,246,220,.25); overflow:hidden; pointer-events:none;}
.fxv-hold::after{content:''; position:absolute; inset:0; border-radius:3px; background:#ffd04a; transform-origin:0 50%; animation:fxvHold .65s linear both;} @keyframes fxvHold{0%, 22%{transform:scaleX(0);} 100%{transform:scaleX(1);}}
.fxv-chest.is-handoff .fxv-chest-loot{visibility:hidden;}
.fxv-chest-go{grid-area:1/1; opacity:0; pointer-events:none;}
.fxv-chest.is-settled .fxv-chest-go{pointer-events:auto;}
.fxv-chest-tok[data-card]{cursor:pointer;} .fxv-chest-tok[data-card]:focus-visible{outline:3px solid #fff; outline-offset:4px;}
.fxv-chest-cap{position:absolute; z-index:2; left:50%; top:calc(100% + 6px); translate:-50% 0; width:max-content; max-width:var(--capw); box-sizing:border-box; padding:1px 3px; border-radius:4px; background:var(--capbg); box-shadow:0 0 0 1px #1a0d05; overflow-wrap:anywhere;}
.fxv-chest-cap b{display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; overflow:hidden; font:700 10px/12px 'Baloo 2',system-ui,sans-serif; text-align:center; color:var(--capink);}
.fxv-chest-new{position:absolute; z-index:3; left:50%; bottom:-3px; translate:-50% 0; padding:0 4px; border-radius:4px; background:#c22b1f; box-shadow:0 0 0 1px #fff6d0; color:#fff; font:800 10px/13px system-ui,sans-serif; white-space:nowrap;}
.fxv-chest-loot.has-cap{gap:40px 40px; padding-bottom:var(--cap); --capw:calc(var(--ts) + 38px);}
.fxv-chest2 .c3-grid.has-cap{grid-template-columns:repeat(var(--cols), var(--cw)); column-gap:6px; padding-bottom:10px; --capw:calc(var(--cw) + 4px);}
@media (max-width:420px){.fxv-chest2 .c3-grid.has-cap .fxv-chest-cap b{letter-spacing:-.4px;}} /* 2027-01-01 (TESTDEBT18): six card names ("Rivergate Quartermaster") were cut off on a 360 px phone */
.c3-grid.has-cap .c3-cell{width:var(--cw); height:calc(var(--ts) + var(--cap));} .c3-grid.has-cap .c4-slot{margin:0 auto;}`);
function chestTrack(el, prop, pts, total){
  const kf = [], off = t=> Math.max(0, Math.min(1, t/total)); let last = 0;
  if(pts[0][0] > 0) kf.push({offset:0, [prop]:pts[0][1]});
  pts.forEach(([t, v, e])=>{ const o = Math.max(last, off(t)); last = o; const k = {offset:o, [prop]:v}; if(e) k.easing = e; kf.push(k); });
  if(last < 1) kf.push({offset:1, [prop]:pts[pts.length - 1][1]});
  try{ return el.animate(kf, {duration:total, fill:'both'}); }catch(e){ return null; }
}
const CHEST_LEVELS = ['reduced', 'low', 'med', 'high'];
const chestPaint = (rows, pts)=> rows.map((r, y)=> pts.reduce((s, [py, x, ch])=> py === y ? s.slice(0, x) + ch + s.slice(x + 1) : s, r));
const CHEST_KINDS = [
  {id:'wood', rows:1, cols:3, scale:.75, ink:'#f0cf94', pal:Object.assign({}, CHEST_PAL, {d:'#7a4a22', w:'#b07a40', W:'#d6a060', h:'#f0cf94', L:'#9a6430', I:'#5c3816', g:'#d9b25e', G:'#8a6a2a'})},
  {id:'iron', rows:2, cols:3, scale:.88, ink:'#d7dee8', pal:CHEST_PAL},
  {id:'gilded', rows:3, cols:4, scale:1, ink:'#fff0a0', pal:Object.assign({}, CHEST_PAL, {d:'#5e1c12', w:'#8a3020', W:'#b2442e', h:'#e2806a', L:'#fff0a0', I:'#e0a92a', m:'#4a1408', n:'#22070a'})},
  {id:'bramble', rows:4, cols:4, scale:1.15, ink:'#b8f08a', pal:Object.assign({}, CHEST_PAL, {d:'#1f3322', w:'#2e4630', W:'#3f5a3a', h:'#6f8f5a', L:'#9fdc6a', I:'#4f8a3a', g:'#d8a8ff', G:'#7a3fd0', m:'#2a1240', n:'#12061e', t:'#e9f5c0', r:'#e0507a'}),
    marks:{chestLid:[[2, 4, 't'], [2, 19, 't'], [4, 7, 't'], [4, 16, 't'], [3, 2, 'r'], [5, 21, 'r']],
      chestBody:[[1, 4, 't'], [3, 7, 't'], [6, 4, 't'], [8, 7, 't'], [1, 19, 't'], [3, 16, 't'], [6, 19, 't'], [8, 16, 't'], [2, 2, 'r'], [2, 3, 'r'], [4, 21, 'r'], [7, 20, 'r']]}},
];
CHEST_KINDS.forEach(k=> ['chestLid', 'chestOpen', 'chestBody'].forEach(s=>{ SPRITES[s + '.' + k.id] = {pal:k.pal, rows: k.marks && k.marks[s] ? chestPaint(SPRITES[s].rows, k.marks[s]) : SPRITES[s].rows}; }));
const chestKindIx = (o, n, top)=>{ const f = typeof o.kind === 'number' ? o.kind : CHEST_KINDS.findIndex(k=> k.id === o.kind); if(CHEST_KINDS[f] && CHEST_KINDS[f].rows*CHEST_KINDS[f].cols >= n) return f;
  const fit = CHEST_KINDS.findIndex(k=> k.rows*k.cols >= n); return Math.min(CHEST_KINDS.length - 1, (fit < 0 ? CHEST_KINDS.length - 1 : fit) + (o.moment || top >= 3 ? 1 : 0)); };
const C4_EPIC = 5, C4_LEG = 8, C4_FX = 2, C4_STOP = 220, C4_GAP = [10, 14];
const C4_LADDER = [['Common', '#8a8f98'], ['Uncommon', '#3fb950'], ['Rare', '#2f6fe0'], ['Very Rare', '#60b4ff'], ['Super Rare', '#14b8a6'], ['Epic', '#9333ea'], ['Heroic', '#f97316'],
  ['Unique', '#f59e0b'], ['Legendary', '#facc15'], ['Mythic', '#dc2626'], ['Ancient', '#1e3a8a'], ['Divine', '#f8fafc'], ['Void', '#7c6f8f'], ['Daemonic', '#111111']];
const C4_TIER_RANK = [0, 2, 5, 8];
const c4Rank = it=> typeof it.rank === 'number' && isFinite(it.rank) ? Math.max(0, Math.min(13, Math.round(it.rank))) : C4_TIER_RANK[Math.max(0, Math.min(3, it.tier | 0))];
const c4Hex = c=> /^#[0-9a-f]{6}$/i.test(c || '');
const c4Lum = c=>{ const v = parseInt(c.slice(1), 16); return (.2126*(v >> 16) + .7152*((v >> 8) & 255) + .0722*(v & 255))/255; };
const c4Mix = (a, b, t)=> '#' + [1, 3, 5].map(i=>{ const x = parseInt(a.slice(i, i + 2), 16), y = parseInt(b.slice(i, i + 2), 16); return Math.round(x + (y - x)*t).toString(16).padStart(2, '0'); }).join('');
const c4Wear = c=> !c4Hex(c) ? (c || '#ffd04a') : c4Lum(c) < .08 ? '#e0163c' : c4Lum(c) < .3 ? c4Mix(c, '#ffffff', .45) : c;
const c4Rng = seed=>{ if(typeof seed !== 'number' || !isFinite(seed)) return Math.random; let a = (seed >>> 0) || 0x9e3779b9;
  return ()=>{ a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0)/4294967296; }; };
M.chestPitch = (rank, streak)=> Math.pow(2, (Math.max(0, rank | 0) + .25*Math.min(12, Math.max(0, streak | 0)))/12);
M.chestClimb = function(rank, rnd, red){
  const k = Math.max(0, Math.min(13, rank | 0)); rnd = rnd || Math.random;
  if(red){ const len = 150 + 30*k; return {pings: Array.from({length: k}, (_, j)=> Math.round(len*(j + 1)/k)), len, tease: 'none', hold: 0}; }
  const D = k < C4_EPIC ? 500 + 125*k : k < C4_LEG ? 1850 + 150*(k - C4_EPIC) : Math.min(4300, 3800 + 125*(k - C4_LEG)), hi = k >= C4_EPIC, p = rnd();
  const tease = k < 2 ? 'none' : hi ? (p < .3 ? 'burst' : p < .55 ? 'last' : p < .75 ? 'second' : 'none') : (p < .12 ? 'last' : p < .22 ? 'second' : 'none');
  const hold = tease === 'none' ? 0 : hi ? Math.round(D*(tease === 'burst' ? .32 : tease === 'last' ? .28 : .22)) : 300, len = hi ? D : D + hold;
  const m = tease === 'burst' ? Math.min(4, k - 1) : 0, n = k - m, span = len - hold - 50*m, r = k <= 3 ? 1.3 : 1.22;
  const w = Array.from({length: n}, (_, j)=> Math.pow(r, j)), sw = w.reduce((a, b)=> a + b, 0) || 1, iv = w.map(x=> span*x/sw);
  if(tease === 'second') iv[1] += hold; else if(tease === 'last') iv[n - 1] += hold;
  const pings = []; let t = 0; iv.forEach(x=>{ t += x; pings.push(Math.round(t)); });
  if(m){ t += hold; for(let j = 0; j < m; j++){ t += 50; pings.push(Math.round(t)); } }
  return {pings, len: k ? pings[k - 1] : len, tease, hold};
};
function c4Plan(ranks, o){
  const n = ranks.length, red = o.red, rnd = o.rnd, hiN = ranks.filter(r=> r >= C4_EPIC).length, start = ranks.map((r, i)=> i);
  if(!red && hiN > 1){ const p = start.slice(0, hiN); for(let i = hiN - 1; i > 0; i--){ const j = Math.floor(rnd()*(i + 1)), x = p[i]; p[i] = p[j]; p[j] = x; } p.forEach((c, i)=> start[i] = c); }
  const byCell = []; start.forEach((c, i)=> byCell[c] = i);
  let gaps = byCell.map((_, c)=> red ? 30 : Math.min(140, 70 + 10*c)); const gs = gaps.slice(1).reduce((a, b)=> a + b, 0); if(!red && gs > 1000) gaps = gaps.map(g=> g*1000/gs);
  const app = []; let t = red ? 150 : o.burst + (o.lo ? 260 : 300); byCell.forEach((i, c)=>{ if(c) t += gaps[c]; app[i] = Math.round(t); });
  const P0 = t + (red ? 40 : 280), climbs = ranks.map(r=> M.chestClimb(r, rnd, red)), s = start.map(c=> Math.round(P0 + (red ? 0 : 30*c))), land = climbs.map((c, i)=> s[i] + c.len);
  const moved = start.some((c, i)=> c !== i), allLand = Math.max(...land), sortAt = allLand + (moved ? 250 : 0), sortMs = moved ? 380 : 0;
  const great = !red && ranks[0] >= C4_LEG, rev = [], streak = [], pitch = []; let r0 = sortAt + sortMs + (moved ? 150 : red ? 60 : 260), run = 0, hit = 0;
  for(let i = n - 1; i >= 0; i--){ const r = ranks[i]; if(!i && great){ hit = Math.round(r0 + 380); r0 = hit + C4_STOP; }
    rev[i] = Math.round(r0); streak[i] = run; pitch[i] = M.chestPitch(r, run); run = r >= C4_FX ? run + 1 : 0; r0 += red ? 30 : r >= C4_EPIC ? 150 : r >= C4_FX ? 110 : 60; }
  return {start, app, climbs, s, land, moved, sortAt, sortMs, rev, streak, pitch, great, hit, settle: Math.round(rev[0] + (red ? 200 : great ? 720 : ranks[0] >= C4_FX ? 380 : 240))};
}
const CHEST_CAP = 30;
const chestFit = (k, px0, cap)=>{ const W = innerWidth, H = innerHeight, short = H < 560, tsMax = W >= 600 ? 76 : 60;
  const px = Math.max(3, Math.min(Math.round(px0*k.scale), Math.floor((H - 150)/24))), rim = Math.ceil(2.5*px), lid = (short ? 4 : 6)*px;
  const ts = Math.floor(Math.min(tsMax, (Math.min(W*.94, 640) - 2*rim - 20 - (k.cols - 1)*C4_GAP[0])/k.cols, (H - lid - 2*rim - 24 - (k.rows - 1)*C4_GAP[1] - 3*px - 56 - 36)/k.rows - cap));
  const t = Math.max(short ? 26 : 36, ts);
  return {px, rim, lid, ts: t, cw: Math.max(t, Math.floor(Math.min(96, (Math.min(W*.94, 640) - 2*rim - 20 - (k.cols - 1)*6)/k.cols)))}; };
SPRITES.c4gem = {pal:{k:'#1a0d05', h:'currentColor', H:'rgba(255,255,255,.75)', d:'rgba(0,0,0,.4)'}, rows:['...kkk...', '..kHHhk..', '.kHhhhhk.', 'kHhhhhhhk', 'khhhhhhdk', '.khhhhdk.', '..khhdk..', '...kdk...', '....k....']};
Object.assign(CUES, {
  chestPing(P, r){ const f = Math.round(660*Math.pow(2, Math.max(0, Math.min(13, r | 0))/12)); P.tone(f, 0.03, 'square', 0.012); P.tone(f*2, 0.05, 'sine', 0.012, 0.004); },
  chestReveal(P, r, mult){ r = r | 0; const f = x=> Math.round(x*(mult > 0 ? mult : 1)); P.tone(f(392), 0.16, 'triangle', 0.045);
    if(r >= C4_FX) P.tone(f(587), 0.22, 'sine', 0.03, 0.05);
    if(r >= C4_EPIC){ P.tone(f(784), 0.28, 'sine', 0.025, 0.1); P.fnoise(0.3, 0.02, {type:'highpass', freq:4200, freqEnd:7600, q:0.7, attack:0.08}); }
    if(r >= C4_LEG) P.tone(f(1175), 0.45, 'sine', 0.02, 0.16); },
});
let chestCur = null;
const HOLD = 650;
M.holdAnywhere = function(root, held){
  let t = 0, bar = null; const off = ()=>{ clearTimeout(t); t = 0; if(bar){ bar.remove(); bar = null; } };
  const on = ()=>{ off(); bar = document.createElement('i'); bar.className = 'fxv-hold'; bar.setAttribute('aria-hidden', 'true'); root.appendChild(bar); t = setTimeout(()=>{ off(); held(); }, HOLD); };
  const dn = e=>{ if(!e.button) on(); }, lost = e=>{ if(e.target === window) off(); }  , key = e=>{ if((e.key === 'Enter' || e.key === ' ') && !e.repeat) on(); }, menu = e=> e.preventDefault();
  root.addEventListener('pointerdown', dn); document.addEventListener('keydown', key, true); root.addEventListener('contextmenu', menu);
  ['pointerup', 'pointercancel', 'keyup'].forEach(k=> window.addEventListener(k, off, true)); window.addEventListener('blur', lost);
  return ()=>{ off(); root.removeEventListener('pointerdown', dn); document.removeEventListener('keydown', key, true); root.removeEventListener('contextmenu', menu);
    ['pointerup', 'pointercancel', 'keyup'].forEach(k=> window.removeEventListener(k, off, true)); window.removeEventListener('blur', lost); };
};
M.track = (el, prop, pts, total)=> chestTrack(el, prop, pts, total);
const TAP_WAIT = [1700, 500, 500], TAP_WAIT_HAND = 2600;
SPRITES.chestCrack = {pal:{c:'currentColor', w:'#ffffff'}, rows:['........................', '......c.................', '......cw.........c......', '.......c........cw......', '.......wc.......c.......', '........c......wc.......',
  '........cw....cc........', '.......cc......c........', '......wc.......cw.......', '......c..........c......', '.....c...........c......']};
M.chestOpen = function(items, o){
  o = o || {}; const level = CHEST_LEVELS.includes(o.level) ? o.level : (o.level === 'none' ? 'none' : (RM() ? 'reduced' : 'high')), slots = !!o.slots;
  items = (items || []).filter(it=> it && it.html != null).slice(0, slots ? 16 : 8);
  if(level === 'none' || !items.length || typeof document.body.animate !== 'function') return Promise.resolve({skipped:false, shown:false});
  if(chestCur) chestCur.close(true);
  items = slots ? items.map((it, i)=> ({it, i, r: c4Rank(it)})).sort((a, b)=> (b.r - a.r) || a.i - b.i).map(x=> Object.assign({}, x.it, {rank: x.r}))
    : items.map((it, i)=> ({it, i})).sort((a, b)=> ((a.it.tier | 0) - (b.it.tier | 0)) || a.i - b.i).map(x=> x.it);
  const L = o.labels || {}, red = level === 'reduced', taps = !!o.taps && !red, lo = level === 'low', hi = level === 'high', n = items.length, tiers = items.map(it=> Math.max(0, Math.min(3, it.tier | 0)));
  const tier = Math.max(...tiers), top = slots ? items[0] : items[n - 1], rnd = c4Rng(o.seed);
  const ki = slots ? chestKindIx(o, n, tier) : -1, kind = CHEST_KINDS[ki] || null, heat = kind ? ki : tier, kname = kind && L.kinds ? L.kinds[kind.id] || '' : '';
  const col = kind ? kind.ink : top.color || '#ffd04a';
  const px0 = Math.max(5, Math.min(10, Math.round(Math.min(innerWidth, innerHeight*.9) / 56))), cap = items.some(it=> it.card) ? CHEST_CAP : 0, fit = kind ? chestFit(kind, px0, cap) : null;
  const px = fit ? fit.px : px0, ts = fit ? fit.ts : innerWidth >= 600 ? 64 : 52;
  const ladder = Array.isArray(L.ladder) && L.ladder.length >= 14 ? C4_LADDER.map((d, i)=> [(L.ladder[i] && L.ladder[i].name) || d[0], (L.ladder[i] && L.ladder[i].color) || d[1]]) : C4_LADDER;
  const ranks = items.map(c4Rank), wear = q=> c4Wear(ladder[Math.max(0, Math.min(13, q))][1]);
  const wob = red ? 0 : taps ? 2 : kind ? (lo ? [1, 1, 1, 2] : [1, 1, 2, 3])[ki] : lo ? (tier >= 2 ? 2 : 1) : 1 + tier, dropMs = lo ? 320 : 380, land = 120 + dropMs, wob0 = land + (lo ? 260 : 380), wobMs = 300, wobGap = 90;
  const burst = red ? 0 : wob0 + wob*(wobMs + wobGap) + (lo ? 60 : 160), gap = lo ? 210 : 300, rise = lo ? 380 : 520, first = burst + (lo ? 160 : 260);
  const itemAt = i=> red ? 150 : first + i*gap;
  const C4 = kind ? c4Plan(ranks, {red, lo, burst, rnd}) : null;
  const gates = taps ? [wob0, wob0 + wobMs + wobGap, wob0 + 2*(wobMs + wobGap) - 30] : [];
  const settle = o.handoff ? burst + 420 : kind ? C4.settle : red ? 450 : itemAt(n - 1) + rise + 140, total = settle + (red ? 250 : kind ? 300 : 650);
  const sparks = red ? 0 : lo ? 6 : hi ? Math.min(40, 22 + 6*heat) : 16;
  const plan = {level, tier, wobbles: wob, land, burst, settle, total, sparks, color: col, items: n, gates};
  if(kind) Object.assign(plan, {kind: kind.id, rows: kind.rows, cols: kind.cols, cells: kind.rows*kind.cols, tiers, ranks, start: C4.start, ins: C4.app, s: C4.s, lands: C4.land,
    climbs: C4.climbs.map(c=> ({pings: c.pings, len: c.len, tease: c.tease, hold: c.hold})), moved: C4.moved, sortAt: C4.sortAt, sortMs: C4.sortMs, flips: C4.rev, streak: C4.streak, pitch: C4.pitch, great: C4.great, hit: C4.hit});
  const root = document.createElement('div'); root.className = 'fxv-chest' + (kind ? ' fxv-chest2 c3-' + kind.id : '') + (o.handoff ? ' is-handoff' : '') + ' is-' + level; root.tabIndex = -1;
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); if(kname || L.aria) root.setAttribute('aria-label', kname || L.aria);
  root.dataset.level = level; root.dataset.wobbles = String(wob); root.dataset.tier = String(tier); if(kind){ root.dataset.kind = kind.id; root.dataset.tiers = tiers.join(''); root.dataset.ranks = ranks.join(','); }
  root.style.setProperty('--px', px + 'px'); root.style.setProperty('--ts', ts + 'px'); root.style.setProperty('--cap', cap + 'px'); if(fit) root.style.setProperty('--cw', fit.cw + 'px'); root.style.setProperty('--c', col);
  if(kind){ const p = kind.pal; [['--c3-tray', p.d], ['--c3-rim', p.L], ['--c3-ink', kind.ink], ['--c3-n', p.n], ['--c4-w', p.w], ['--c4-W', p.W], ['--c4-h', p.h], ['--c4-k', p.k], ['--c4-g', p.g], ['--c4-G', p.G], ['--c4-m', p.m], ['--c4-I', p.I],
    ['--c4-rim', fit.rim + 'px'], ['--c4-lid', fit.lid + 'px']].forEach(([k, v])=> root.style.setProperty(k, v)); }
  const sfx = kind ? '.' + kind.id : '';
  const spr = (name, cls, row)=>{ const s = sprite(name + sfx, px), e = document.createElement('i'); e.className = 'fxv-chest-spr ' + cls; e.setAttribute('aria-hidden', 'true');
    e.style.cssText = `left:${-px}px; top:${row*px - px}px; box-shadow:${s.sh}; transform-origin:${px + s.w/2}px ${px + s.h}px;`; return e; };
  const spr0 = (name, cls, row)=>{ const s = sprite(name, px), e = document.createElement('i'); e.className = 'fxv-chest-spr ' + cls; e.setAttribute('aria-hidden', 'true'); e.style.cssText = `left:${-px}px; top:${row*px - px}px; box-shadow:${s.sh};`; return e; };
  const esc = s=> String(s == null ? '' : s).replace(/[&<>"]/g, c=> ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'})[c]);
  const badge = it=> it.n ? `<b class="fxv-chest-n" aria-hidden="true">${it.n > 0 ? '+' : ''}${esc(it.n)}</b>` : '';
  const NEW = typeof TX === 'function' ? TX('results.new') : 'NEW!';
  const capInk = h=>{ const v = parseInt(String(h).replace('#', ''), 16), L = [v >> 16, v >> 8 & 255, v & 255].map(c=> (c /= 255) <= .04045 ? c/12.92 : Math.pow((c + .055)/1.055, 2.4)); return .2126*L[0] + .7152*L[1] + .0722*L[2] > .179 ? '#000' : '#fff'; };
  const cardAttr = it=> it.card ? ` role="button" tabindex="0" data-card="${esc(it.card)}" aria-label="${esc(it.label + (it.isNew ? ', ' + NEW : ''))}"` : ` role="img" aria-label="${esc(it.label)}"`;
  const capHTML = (it, i)=> it.card ? `${it.isNew ? `<b class="fxv-chest-new">${esc(NEW)}</b>` : ''}<span class="fxv-chest-cap" style="--capbg:${wear(ranks[i])}; --capink:${capInk(wear(ranks[i]))}"><b>${esc(it.label)}</b></span>` : '';
  const boxHTML = `<div class="fxv-chest-box"><i class="fxv-chest-rays" aria-hidden="true"></i><div class="fxv-chest-rig"></div><i class="fxv-chest-flash" aria-hidden="true"></i></div>`;
  const foot = `<div class="fxv-chest-foot"><span class="fxv-chest-hint">${esc(L.skip || '')}</span>${taps ? `<span class="fxv-chest-tap"><span class="fxv-chest-pips" aria-hidden="true"><i></i><i></i><i></i></span>${esc(L.tap || '')}<small>${esc(L.hold || '')}</small></span>` : ''}<button type="button" class="btn primary big fxv-chest-go">${esc(L.collect || 'OK')}</button></div>`;
  let body;
  if(kind){
    const g = Math.max(2, Math.round(ts/18)), gem = sprite('c4gem', g);
    const cell = (it, i)=>{ const r = ranks[i], tags = r >= C4_EPIC ? ladder.slice(C4_EPIC, r + 1).map(d=> `<b>${esc(d[0])}</b>`).join('') : '';
      return `<li class="c3-cell"><div class="fxv-chest-tok c4-slot${C4.start[i] !== i ? ' is-moving' : ''}" data-rank="${r}"${cardAttr(it)} style="color:${wear(r)}"><i class="c2-glow" aria-hidden="true"></i><i class="c4-ring" aria-hidden="true"></i>`
        + `<span class="c2-back" aria-hidden="true"><i class="c4-gem" style="width:${g}px; height:${g}px; box-shadow:${gem.sh}; left:calc(50% - ${gem.w/2 + g}px); top:calc(50% - ${gem.h/2 + g}px)"></i></span>`
        + `<span class="c2-front" aria-hidden="true"><span class="fxv-chest-art">${it.html}</span>${badge(it)}${capHTML(it, i)}</span>${tags ? `<span class="c4-tags" aria-hidden="true">${tags}</span>` : ''}</div></li>`; };
    body = `<div class="c4-stage">${boxHTML}<div class="c4-box"><i class="c4-lid" aria-hidden="true">${kname ? `<b class="c3-name">${esc(kname)}</b>` : ''}</i><ul class="fxv-chest-loot c3-grid${cap ? ' has-cap' : ''}" role="list" style="--cols:${kind.cols}">`
      + items.map(cell).join('') + '<li class="c3-cell is-empty" aria-hidden="true"></li>'.repeat(kind.rows*kind.cols - n) + `</ul><i class="c4-hasp" aria-hidden="true"></i></div></div><p class="c2-sr" role="status"></p>`;
  } else body = `<div class="fxv-chest-loot${cap ? ' has-cap' : ''}">${items.map((it, i)=> `<div class="fxv-chest-tok${tier > 0 && (it.tier | 0) === tier ? ' is-top' : ''}"${cardAttr(it)} style="--c:${esc(it.color || col)}"><span class="fxv-chest-art" aria-hidden="true">${it.html}<i class="fxv-chest-shine"></i></span>${badge(it)}${capHTML(it, i)}</div>`).join('')}</div>${boxHTML}`;
  root.innerHTML = `<div class="fxv-chest-col">${body}${foot}</div>` + (kind && C4.great ? `<i class="c4-wave" aria-hidden="true" style="color:${wear(ranks[0])}"></i><i class="c4-impact" aria-hidden="true"><i class="c4-sil"></i></i><i class="c4-flash" aria-hidden="true"></i>` : '');
  const col0 = root.firstElementChild, box = root.querySelector('.fxv-chest-box'), rig = root.querySelector('.fxv-chest-rig'), rays = root.querySelector('.fxv-chest-rays'), flash = root.querySelector('.fxv-chest-flash');
  const grid = root.querySelector('.c3-grid'), sr = root.querySelector('.c2-sr'), frame = root.querySelector('.c4-box');
  const lidOpen = spr('chestOpen', 'fxv-chest-lidopen', 0), glow = document.createElement('i'), body0 = spr('chestBody', 'fxv-chest-body', 8), lid = spr('chestLid', 'fxv-chest-lid', 0), seam = document.createElement('i');
  glow.className = 'fxv-chest-glow'; seam.className = 'fxv-chest-seam'; [glow, seam].forEach(e=> e.setAttribute('aria-hidden', 'true'));
  const beams = hi ? [3, 11.5, 20].map(x=>{ const b = document.createElement('i'); b.className = 'fxv-chest-beam'; b.setAttribute('aria-hidden', 'true'); b.style.left = (x*px) + 'px'; return b; }) : [];
  [lidOpen, glow, body0, lid, seam, ...beams].forEach(e=> rig.appendChild(e));
  const hint = root.querySelector('.fxv-chest-hint'), go = root.querySelector('.fxv-chest-go'), tokEls = [...root.querySelectorAll('.fxv-chest-tok')];
  document.body.appendChild(root);
  try{ o.onMount && o.onMount(root); }catch(e){}
  const br = box.getBoundingClientRect(), mx = br.left + 12*px, my = br.top + 7*px;
  const slot = kind ? [] : tokEls.map(t=>{ const r = t.getBoundingClientRect(); return {dx: mx - (r.left + r.width/2), dy: my - (r.top + r.height/2)}; });
  const tokR0 = kind ? tokEls[0].getBoundingClientRect() : null, cellR = kind ? [...grid.children].map(c=> c.getBoundingClientRect()) : null, frR = frame ? frame.getBoundingClientRect() : null;
  const A = [], T = (el, prop, pts)=>{ const a = chestTrack(el, prop, pts, total); if(a) A.push(a); return a; };
  const KF = (el, kf)=>{ try{ const a = el.animate(kf, {duration:total, fill:'both'}); A.push(a); }catch(e){} };
  const at = t=> Math.max(0, Math.min(1, t/total));
  T(root, 'opacity', [[0, 0], [red ? 200 : 220, 1]]);
  if(red){
    T(lid, 'opacity', [[0, 0]]); T(lidOpen, 'opacity', [[0, 1]]); T(glow, 'opacity', [[0, .8]]); T(rays, 'opacity', [[0, .3]]);
    if(kind){ T(rig, 'opacity', [[0, 0]]); T(frame, 'opacity', [[0, 1]]); }
    else tokEls.forEach(t=> T(t, 'opacity', [[0, 0], [150, 0], [450, 1]]));
  } else {
    T(rig, 'translate', [[0, `0px ${-Math.round(innerHeight*.75)}px`], [120, `0px ${-Math.round(innerHeight*.75)}px`, 'cubic-bezier(.55,0,1,.45)'], [land, '0px 0px', 'cubic-bezier(.2,.8,.4,1)'], [land + 110, `0px ${-px*2}px`, 'cubic-bezier(.6,0,1,.6)'], [land + 220, '0px 0px']]);
    rig.style.transformOrigin = '50% 100%';
    const sq = lo ? [[land, '1 1']] : [[land, '1 1'], [land + 70, '1.14 .86'], [land + 160, '.96 1.05'], [land + 240, '1 1']];
    T(rig, 'scale', sq.concat([[burst - 180, '1 1', 'ease-out'], [burst - 20, '1.07 .9', 'ease-in'], [burst + 90, '.95 1.08', kind ? 'ease-in' : 'ease-out']],
      kind ? [[burst + 280, '1.9 1.9']] : [[burst + 260, '1 1'], [settle - 220, '1 1'], [settle - 120, '1.03 .97'], [settle, '1 1']]));
    const rot = [[wob0, '0deg']], sea = [[wob0 - 120, 0]];
    for(let j = 0; j < wob; j++){ const t0 = wob0 + j*(wobMs + wobGap), amp = 4 + 2*j + (kind ? ki : tier), peak = .3 + .6*(j + 1)/wob;
      rot.push([t0, '0deg', 'ease-out'], [t0 + wobMs*.25, -amp + 'deg', 'ease-in-out'], [t0 + wobMs*.6, amp*.8 + 'deg', 'ease-in-out'], [t0 + wobMs*.85, -amp*.35 + 'deg', 'ease-out'], [t0 + wobMs, '0deg']);
      sea.push([t0, .18 + .1*j], [t0 + wobMs*.5, peak], [t0 + wobMs + wobGap*.6, .2 + .12*j]);
      beams.forEach((b, k)=>{ if(!b._pts) b._pts = {o:[[0, 0]], s:[[0, '1 .3']]}; const s0 = t0 + k*40; b._pts.o.push([s0, 0], [s0 + 110, .5 + .4*(j + 1)/wob], [s0 + 260, 0]); b._pts.s.push([s0, '1 .3'], [s0 + 140, '1 1'], [s0 + 260, '1 .6']); }); }
    T(rig, 'rotate', rot);
    T(seam, 'opacity', sea.concat([[burst - 40, 1], [burst + 120, 0]]));
    beams.forEach(b=>{ b._pts.o.push([burst - 60, .9], [burst + 100, 0]); T(b, 'opacity', b._pts.o); T(b, 'scale', b._pts.s.concat([[burst - 60, '1 1.4'], [burst + 100, '1 1']])); });
    const lid0 = taps ? [[gates[0], '0px 0px', 'ease-out'], [gates[0] + 90, `0px ${-px}px`, 'ease-in'], [gates[0] + 210, '0px 0px'], [gates[1], '0px 0px', 'ease-out'], [gates[1] + 90, `0px ${-px*2}px`, 'ease-in'], [gates[1] + 230, `0px ${-px*.7}px`]] : [];
    if(taps){ const ck = spr0('chestCrack', 'fxv-chest-crack', 8); ck.style.color = col; rig.appendChild(ck); T(ck, 'opacity', [[gates[1] + 60, 0, 'step-end'], [gates[1] + 61, 1], [gates[1] + 200, .75], [burst, 1], [burst + 110, 0]]); }
    T(lid, 'translate', [...lid0, [burst, lid0.length ? `0px ${-px*.7}px` : '0px 0px', 'cubic-bezier(.2,.9,.4,1)'], [burst + 110, `0px ${-px*5}px`]]);
    T(lid, 'rotate', [[burst, '0deg'], [burst + 110, '-9deg']]);
    T(lid, 'opacity', [[burst + 70, 1], [burst + 110, 0]]);
    T(lidOpen, 'opacity', [[burst + 90, 0], [burst + 100, 1]]);
    if(!lo) T(lidOpen, 'scale', [[burst + 90, '1 .45', 'cubic-bezier(.2,.9,.4,1)'], [burst + 210, '1 1.18', 'ease-in-out'], [burst + 330, '1 1']]);
    T(glow, 'opacity', [[burst + 90, 0], [burst + 180, 1], [settle, .8]]);
    T(flash, 'opacity', [[burst, 0], [burst + 60, lo ? .7 : .95, 'ease-out'], [burst + 420, 0]]);
    T(flash, 'scale', [[burst, '.3'], [burst + 420, lo ? '1.2' : '1.8']]);
    T(rays, 'opacity', [[burst + 60, 0], [burst + 360, lo ? .45 : .9], [settle, lo ? .45 : .9], [total, lo ? .4 : .55]]);
    if(!lo){ T(rays, 'scale', [[burst + 60, '.4', 'cubic-bezier(.2,.9,.4,1)'], [burst + 500, '1']]); T(rays, 'rotate', [[burst, '0deg'], [total, ((total - burst)*.015).toFixed(1) + 'deg']]); }
    if(kind){ const s0 = Math.max(.25, Math.min(.9, 24*px/Math.max(1, frR.width)));
      T(rig, 'opacity', [[burst + 60, 1], [burst + 280, 0]]);
      T(frame, 'opacity', [[burst + 40, 0], [burst + 160, 1]]); T(frame, 'scale', [[burst + 40, s0.toFixed(3), 'cubic-bezier(.2,.9,.3,1.25)'], [burst + 340, '1']]); }
    if(hi){ const sh = [[land, '0px 0px'], [land + 40, `0px ${px}px`], [land + 90, `0px ${-px*.5}px`], [land + 150, '0px 0px']];
      if(taps) [1, 2].forEach(k=>{ const g = gates[k], a = px*(k === 2 ? .6 : .25)*(1 + heat); sh.push([g, '0px 0px'], [g + 40, `${a.toFixed(1)}px 0px`], [g + 90, `${(-a*.7).toFixed(1)}px 0px`], [g + 150, '0px 0px']); });
      if(C4 && C4.great){ const t0 = C4.rev[0]; [[0, 9, 5], [35, -8, -4], [70, 6, 4], [105, -5, -2], [140, 3, 2], [175, -2, -1]].forEach(([d, x, y])=> sh.push([t0 + d, `${x}px ${y}px`])); sh.push([t0 + 215, '0px 0px']); }
      T(col0, 'translate', sh); }
    const bit = (x, y, sz, c, kf)=>{ const e = document.createElement('i'); e.className = 'fxv-chest-bit'; e.setAttribute('aria-hidden', 'true');
      e.style.cssText = `left:${(x - sz/2).toFixed(1)}px; top:${(y - sz/2).toFixed(1)}px; width:${sz}px; height:${sz}px; background:${c};`; box.appendChild(e); KF(e, kf); };
    if(!lo) [-1, 1].forEach(sd=>{ for(let k = 0; k < 5; k++){ const dx = sd*px*(3 + k*1.6 + Math.random()*2), dy = -px*(.6 + Math.random()*2.2), d = 380 + k*40;
      bit(sd < 0 ? px*3 : px*21, px*19.5, Math.max(3, Math.round(px*(k % 2 ? .9 : 1.4))), k % 2 ? '#b8a888' : '#e8dcc0',
        [{offset:0, opacity:0, translate:'0px 0px'}, {offset:at(land), opacity:0, translate:'0px 0px'}, {offset:at(land + 20), opacity:.95, translate:'0px 0px', easing:'cubic-bezier(.2,.8,.4,1)'}, {offset:at(land + d), opacity:0, translate:`${dx.toFixed(1)}px ${dy.toFixed(1)}px`}, {offset:1, opacity:0, translate:`${dx.toFixed(1)}px ${dy.toFixed(1)}px`}]); } });
    if(taps && !lo) [0, 1].forEach(j=>{ const nc = (j ? 5 : 2) + 2*heat; for(let k = 0; k < nc; k++){ const sd = k % 2 ? 1 : -1, t0 = gates[j] + 70 + k*8, dx = sd*px*(4 + Math.random()*7), up = -px*(3 + Math.random()*5), P = kind ? kind.pal : CHEST_PAL;
      bit(px*12 + sd*px*(5 + Math.random()*5), px*(9 + Math.random()*4), Math.max(3, Math.round(px*(k % 3 ? .8 : 1.3))), j && k % 3 === 0 ? col : k % 2 ? P.W : P.d,
        [{offset:0, opacity:0, translate:'0px 0px'}, {offset:at(t0), opacity:0, translate:'0px 0px'}, {offset:at(t0 + 16), opacity:1, translate:'0px 0px', easing:'cubic-bezier(.2,.8,.4,1)'}, {offset:at(t0 + 110), opacity:1, translate:`${(dx*.6).toFixed(1)}px ${up.toFixed(1)}px`, easing:'ease-in'}, {offset:at(t0 + 210), opacity:0, translate:`${dx.toFixed(1)}px ${(px*5).toFixed(1)}px`}, {offset:1, opacity:0, translate:`${dx.toFixed(1)}px ${(px*5).toFixed(1)}px`}]); } });
    const palette = [col, '#ffffff', col, '#ffd04a'];
    for(let k = 0; k < sparks; k++){ const t0 = burst + Math.random()*90, d = 650 + Math.random()*450, dx = (Math.random()*2 - 1)*px*16, dy = -px*(8 + Math.random()*12), fall = px*(4 + Math.random()*6);
      bit(px*12 + (Math.random()*2 - 1)*px*4, px*7, Math.max(3, Math.round(px*(k % 3 ? 1 : 1.6))), palette[k % 4],
        [{offset:0, opacity:0, translate:'0px 0px'}, {offset:at(t0), opacity:0, translate:'0px 0px'}, {offset:at(t0 + 30), opacity:1, translate:'0px 0px', easing:'cubic-bezier(.2,.8,.4,1)'}, {offset:at(t0 + d*.45), opacity:1, translate:`${(dx*.6).toFixed(1)}px ${dy.toFixed(1)}px`, easing:'cubic-bezier(.5,0,.8,.5)'},
          {offset:at(t0 + d), opacity:0, translate:`${dx.toFixed(1)}px ${(dy + fall).toFixed(1)}px`}, {offset:1, opacity:0, translate:`${dx.toFixed(1)}px ${(dy + fall).toFixed(1)}px`}]); }
    if(!kind) tokEls.forEach((t, i)=>{ const t0 = itemAt(i), s = slot[i], big = t.classList.contains('is-top');
      T(t, 'opacity', [[t0, 0], [t0 + 60, 1]]);
      T(t, 'translate', [[t0, `${s.dx.toFixed(1)}px ${s.dy.toFixed(1)}px`, 'cubic-bezier(.2,.75,.45,1)'], [t0 + rise*.55, `${(s.dx*.12).toFixed(1)}px ${(-ts*.55).toFixed(1)}px`, 'cubic-bezier(.5,0,.75,.4)'], [t0 + rise, '0px 0px']]);
      T(t, 'scale', [[t0, '.25'], [t0 + rise*.55, big ? '1.3' : '1.12'], [t0 + rise, '1 1'], [t0 + rise + 70, '1.14 .86'], [t0 + rise + 170, '1 1']]);
      const sh = t.querySelector('.fxv-chest-shine'); if(sh && !lo) T(sh, 'translate', [[settle - 120 + i*60, '-120% 0'], [settle + 300 + i*60, '320% 0']]); });
  }
  let greatRays = null;
  if(kind){ let sparkN = 0; const sil = root.querySelector('.c4-sil'), impact = root.querySelector('.c4-impact'), flashW = root.querySelector('.c4-flash'), wave = root.querySelector('.c4-wave');
    tokEls.forEach((t, i)=>{ const r = ranks[i], c = C4.climbs[i], a = C4.app[i], s = C4.s[i], ld = C4.land[i], rv = C4.rev[i], q = t.querySelector.bind(t), fade = red ? 120 : 90, top0 = C4.great && !i;
      T(t, 'color', [[0, wear(0), 'step-end']].concat(c.pings.map((pt, j)=> [s + pt, wear(j + 1), 'step-end'])));
      const op = [[a, 0], [a + (red ? 120 : 60), 1]]; if(C4.great && i) op.push([C4.hit - 380, 1], [C4.hit - 260, .4], [C4.rev[0] + 200, .4], [C4.rev[0] + 420, 1]);
      T(t, 'opacity', op);
      T(q('.c2-back'), 'opacity', [[rv, 1], [rv + fade, 0]]); T(q('.c2-front'), 'opacity', [[rv, 0], [rv + fade, 1]]);
      const tg = q('.c4-tags'); if(tg) [...tg.children].forEach((b, j)=>{ const qr = C4_EPIC + j, on = s + c.pings[qr - 1], pts = [[on - 1, 0, 'step-end'], [on, 1, 'step-end']]; if(qr < r) pts.push([s + c.pings[qr], 0]); T(b, 'opacity', pts); });
      if(r >= C4_FX) T(q('.c2-glow'), 'opacity', [[ld, 0], [ld + 160, r >= C4_LEG ? .95 : r >= C4_EPIC ? .7 : .45]]);
      if(red) return;
      const sc = [[a, '.3', 'cubic-bezier(.2,.9,.4,1.4)'], [a + 150, '1.15'], [a + 240, '1']];
      c.pings.forEach((pt, j)=>{ const nx = j + 1 < c.pings.length ? c.pings[j + 1] - pt : 0; if(nx >= 110) sc.push([s + pt, '1', 'ease-out'], [s + pt + 45, (1.06 + .01*j).toFixed(2)], [s + pt + 110, '1']); });
      sc.push([ld, '1', 'ease-out'], [ld + 80, r >= C4_EPIC ? '1.24' : r >= C4_FX ? '1.14' : '1.06'], [ld + 220, '1']);
      if(C4.start[i] !== i) sc.push([C4.sortAt, '1', 'ease-in-out'], [C4.sortAt + C4.sortMs/2, '1.12'], [C4.sortAt + C4.sortMs, '1']);
      if(top0) sc.push([C4.hit - 380, '1'], [C4.hit, '1.12'], [rv, '1.12', 'cubic-bezier(.2,.9,.4,1.3)'], [rv + 120, '1.5'], [rv + 380, '1']);
      else sc.push([rv, '1', 'ease-out'], [rv + 90, r >= C4_FX ? '1.22' : '1.1'], [rv + 240, '1']);
      T(t, 'scale', sc);
      const ox = cellR[C4.start[i]].left - cellR[i].left, oy = cellR[C4.start[i]].top - cellR[i].top, off = `${ox.toFixed(1)}px ${oy.toFixed(1)}px`;
      const tr = [[a, `${ox.toFixed(1)}px ${(oy - ts*.3).toFixed(1)}px`, 'cubic-bezier(.3,1.4,.5,1)'], [a + 200, off]];
      if(C4.start[i] !== i) tr.push([C4.sortAt, off, 'cubic-bezier(.5,0,.3,1)'], [C4.sortAt + C4.sortMs, '0px 0px']);
      if(top0){ tr.push([C4.hit - 380, '0px 0px']); for(let k = 0; k < 8; k++) tr.push([C4.hit - 360 + k*45, `${k % 2 ? 2 : -2}px ${k % 3 - 1}px`]); tr.push([C4.hit, '0px 0px']); }
      T(t, 'translate', tr);
      if(r >= C4_FX){ const ring = q('.c4-ring'); T(ring, 'opacity', [[ld, 0, 'step-end'], [ld + 1, .9], [ld + 380, 0], [rv, 0, 'step-end'], [rv + 1, .9], [rv + 440, 0]]);
        T(ring, 'scale', [[ld, '.85'], [ld + 380, '1.8', 'step-end'], [rv, '.85'], [rv + 440, r >= C4_EPIC ? '2.4' : '1.9']]); }
      const nsp = Math.floor((r < C4_FX ? 0 : top0 ? (hi ? 22 : 12) : r >= C4_LEG ? 12 : r >= C4_EPIC ? 8 : 4)*(lo ? .5 : 1));
      for(let k = 0; k < nsp && sparkN < 90; k++, sparkN++){ const e = document.createElement('i'), sz = Math.max(3, Math.round(ts*(k % 3 ? .07 : .11))); e.className = 'fxv-chest-bit c4-bit'; e.setAttribute('aria-hidden', 'true');
        e.style.cssText = `left:calc(50% - ${sz/2}px); top:calc(50% - ${sz/2}px); width:${sz}px; height:${sz}px; background:${k % 3 === 1 ? '#ffffff' : k % 3 === 2 ? '#ffd04a' : 'currentColor'};`; t.appendChild(e);
        const ang = k/nsp*Math.PI*2 + rnd()*.6, d = ts*(.55 + rnd()*.75)*(top0 ? 1.8 : 1), dx = Math.cos(ang)*d, dy = Math.sin(ang)*d - ts*.2, t0 = rv + rnd()*40, du = 420 + rnd()*260;
        KF(e, [{offset:0, opacity:0, translate:'0px 0px'}, {offset:at(t0), opacity:0, translate:'0px 0px'}, {offset:at(t0 + 20), opacity:1, translate:'0px 0px', easing:'cubic-bezier(.2,.8,.4,1)'}, {offset:at(t0 + du*.6), opacity:1, translate:`${dx.toFixed(1)}px ${dy.toFixed(1)}px`, easing:'ease-in'},
          {offset:at(t0 + du), opacity:0, translate:`${dx.toFixed(1)}px ${(dy + ts*.35).toFixed(1)}px`}, {offset:1, opacity:0, translate:`${dx.toFixed(1)}px ${(dy + ts*.35).toFixed(1)}px`}]); }
      if(top0){ greatRays = document.createElement('i'); greatRays.className = 'c4-rays'; greatRays.setAttribute('aria-hidden', 'true'); t.insertBefore(greatRays, t.firstChild);
        T(greatRays, 'opacity', [[rv, 0], [rv + 220, .9]]); T(greatRays, 'scale', [[rv, '.4', 'cubic-bezier(.2,.9,.4,1)'], [rv + 500, '1']]); T(greatRays, 'rotate', [[rv, '0deg'], [total, ((total - rv)*.03).toFixed(1) + 'deg']]); } });
    if(C4.great){ const r0 = tokR0, cx0 = r0.left + r0.width/2, cy0 = r0.top + r0.height/2, t0 = C4.rev[0];
      if(!lo){ impact.style.setProperty('--ix', cx0.toFixed(0) + 'px'); impact.style.setProperty('--iy', cy0.toFixed(0) + 'px');
        sil.style.cssText = `left:${(r0.left - 4).toFixed(0)}px; top:${(r0.top - 4).toFixed(0)}px; width:${(r0.width + 8).toFixed(0)}px; height:${(r0.height + 8).toFixed(0)}px;`;
        T(impact, 'opacity', [[C4.hit, 0, 'step-end'], [C4.hit + 1, 1, 'step-end'], [C4.hit + 80, 0]]); }
      T(flashW, 'opacity', [[C4.hit + (lo ? 0 : 80), 0, 'step-end'], [C4.hit + (lo ? 1 : 81), lo ? .6 : .85, 'ease-out'], [t0 + 180, 0]]);
      wave.style.cssText += `left:${cx0.toFixed(0)}px; top:${cy0.toFixed(0)}px; width:${(r0.width*1.2).toFixed(0)}px; height:${(r0.width*1.2).toFixed(0)}px;`;
      T(wave, 'opacity', [[t0, 0, 'step-end'], [t0 + 1, 1], [t0 + 650, 0]]); T(wave, 'scale', [[t0, '.4', 'cubic-bezier(.1,.7,.3,1)'], [t0 + 650, '7']]); }
  }
  T(hint, 'opacity', taps ? [[0, 0], [burst + 200, 0], [burst + 300, 1], [Math.max(burst + 301, settle - 200), 1], [settle, 0]] : [[0, red ? 0 : 1], [Math.max(0, settle - 200), red ? 0 : 1], [settle, 0]]);
  { const tp = root.querySelector('.fxv-chest-tap'); if(tp) T(tp, 'opacity', [[land, 0], [land + 160, 1], [burst - 100, 1], [burst + 60, 0]]); }
  T(go, 'opacity', [[settle, 0], [settle + 220, 1]]); if(!red) T(go, 'translate', [[settle, '0px 8px', 'ease-out'], [settle + 220, '0px 0px']]);
  const timers = new Set(); let sched = taps ? [] : null;
  const timer = (ms, fn)=>{ if(sched) return sched.push([ms, fn]); const id = setTimeout(()=>{ timers.delete(id); try{ fn(); }catch(e){} }, ms); timers.add(id); return id; };
  const S = (ms, name, ...a)=> timer(ms, ()=>{ const K = soundKit(); if(K && typeof K[name] === 'function') K[name](...a); });
  const kit = (ms, name, ...a)=> timer(ms, ()=>{ try{ const K = typeof SoundKit !== 'undefined' ? SoundKit : null; if(K && typeof K[name] === 'function') K[name](...a); }catch(e){} });
  if(red) S(80, 'chestBurst', heat);
  else { S(land, 'chestThud'); for(let j = 0; j < wob; j++) S(wob0 + j*(wobMs + wobGap), 'chestRattle', j); if(taps){ S(gates[0] + 40, 'lootPop', 0); S(gates[1] + 60, 'chestCrackle', heat); } if(heat >= 2 && !lo) kit(taps ? gates[1] : wob0, 'rareRise', heat >= 3);
    S(burst, 'chestBurst', heat); if(!kind) items.forEach((it, i)=>{ if((it.tier | 0) >= 1) kit(itemAt(i) + rise*.5, 'unlockChime'); else S(itemAt(i) + rise*.5, 'lootPop', i % 8); }); }
  if(kind){
    let lastPing = -1e9, rise6 = Infinity; const leg = ranks[0] >= C4_LEG;
    tokEls.forEach((t, i)=>{ const c = C4.climbs[i], s = C4.s[i], r = ranks[i];
      if(!red){ S(C4.app[i] + 20, 'lootPop', Math.min(7, C4.start[i]));
        c.pings.forEach((pt, j)=> timer(s + pt, ()=>{ const now = performance.now(), K = soundKit(); if(now - lastPing < 38 && j < r - 1) return; lastPing = now; if(K && K.chestPing) K.chestPing(j + 1); }));
        if(c.hold >= 400){ const after = c.tease === 'second' ? c.pings[0] : c.tease === 'last' ? c.pings[r - 2] : c.pings[r - Math.min(4, r - 1) - 1]; kit(s + after + 150, 'heartbeat', false); if(c.hold > 1000) kit(s + after + 650, 'heartbeat', true); }
        if(r >= 6) rise6 = Math.min(rise6, s + c.pings[5]); }
      if(r >= C4_FX) kit(C4.land[i], 'packReveal', r >= C4_LEG ? 11 : r >= C4_EPIC ? 7 : 4);
      S(C4.rev[i] + 10, 'chestReveal', r, C4.pitch[i]); });
    if(isFinite(rise6) && !lo) kit(rise6, 'rareRise', leg);
    if(C4.moved && !red) S(C4.sortAt, 'swiftZip');
    if(C4.great){ kit(C4.hit - 380, 'heartbeat', true); kit(C4.rev[0], 'leaderSlam'); kit(C4.rev[0] + 30, 'packReveal', 12); } }
  let settled = false, closing = false, skipped = false, idle = null, idle2 = null, settledAt = 0, resolve = null;
  const done = new Promise(r=> resolve = r);
  const onSettle = ()=>{ if(settled || closing) return; settled = true; settledAt = performance.now(); root.classList.add('is-settled');
    if(o.handoff){ resolve({skipped, shown:true}); close(); return; }
    if(sr) sr.textContent = items.map(it=> it.label).filter(Boolean).join(', ');
    try{ go.focus({preventScroll:true}); }catch(e){}
    if(!red && !lo) try{ const a0 = (total - burst)*.015; idle = rays.animate([{rotate:a0 + 'deg'}, {rotate:(a0 + 360) + 'deg'}], {duration:24000, iterations:Infinity}); }catch(e){}
    if(greatRays) try{ const a0 = (total - C4.rev[0])*.03; idle2 = greatRays.animate([{rotate:a0 + 'deg'}, {rotate:(a0 + 360) + 'deg'}], {duration:12000, iterations:Infinity}); }catch(e){}
    const dwell = o.dwell != null ? o.dwell : kind ? 6000 : red ? 2000 : lo ? 2200 : 2600; if(dwell > 0 && !looked) timer(dwell, ()=> close()); };
  let looked = false, unPop = null;
  const openCard = t=>{ if(closing || unPop || !settled || performance.now() - settledAt < 250) return;
    const show = o.onCard || (typeof openCardDetail === 'function' ? openCardDetail : null); if(!show) return;
    show(t.dataset.card); const ov = document.getElementById('cardDetailOverlay'); if(!ov || ov.hidden) return;
    looked = true; timers.forEach(clearTimeout); timers.clear();
    const was = ov.inert; ov.inert = false; ov.style.zIndex = '12100'; root.inert = true;
    const mo = new MutationObserver(()=>{ if(!ov.hidden) return; unPop(); try{ t.focus({preventScroll:true}); }catch(e){} });
    unPop = ()=>{ mo.disconnect(); ov.style.zIndex = ''; ov.inert = was; root.inert = false; unPop = null; };
    mo.observe(ov, {attributes:true, attributeFilter:['hidden']}); };
  const skip = ()=>{ if(settled || closing) return; const late = A.length && A[0].currentTime != null && A[0].currentTime >= settle; skipped = !late;
    timers.forEach(clearTimeout); timers.clear(); calm(); gate = gates.length; A.forEach(a=>{ try{ a.finish(); }catch(e){} });
    if(skipped) snd('lootPop', 3); onSettle(); };
  let gate = taps ? -1 : gates.length, waiting = false, byHand = false, idleA = null, unHold = null, ev = [];
  const calm = ()=>{ waiting = false; if(idleA){ idleA.cancel(); idleA = null; } };
  const stretch = from=>{ const to = gate + 1 < gates.length ? gates[gate + 1] : Infinity; timers.forEach(clearTimeout); timers.clear(); A.forEach(a=>{ a.currentTime = from; a.play(); });
    ev.forEach(([ms, fn])=>{ if(ms >= from && ms < to) timer(ms - from, fn); }); if(to < Infinity) timer(to - from, wait); };
  const wait = ()=>{ if(closing || settled) return; waiting = true; const t = gates[gate + 1]; A.forEach(a=>{ a.pause(); a.currentTime = t; });
    if(!lo) try{ idleA = box.animate([{scale:'1 1'}, {scale:'1.03 .97', offset:.5}, {scale:'1 1'}], {duration: 760 - 160*(gate + 1), iterations: Infinity, easing:'ease-in-out'}); }catch(e){}
    timer(byHand ? TAP_WAIT_HAND : TAP_WAIT[gate + 1], strike); };
  const strike = ()=>{ if(closing || settled) return; calm(); gate++; root.dataset.beat = String(gate + 1); try{ if(byHand && navigator.vibrate && !lo) navigator.vibrate(8 + 8*gate); }catch(e){} stretch(gates[gate]); };
  const tap = ()=>{ byHand = true; if(gate + 1 < gates.length) strike(); else if(!(taps && A.length && A[0].currentTime < burst + 60)) skip(); };
  const end = ()=>{ if(unHold) unHold(); calm(); if(unPop) unPop(); timers.forEach(clearTimeout); timers.clear(); document.removeEventListener('keydown', onKey, true);
    A.concat(idle ? [idle] : [], idle2 ? [idle2] : []).forEach(a=>{ try{ a.cancel(); }catch(e){} }); root.remove(); if(chestCur === api) chestCur = null; resolve({skipped, shown:true}); };
  const close = now=>{ if(closing) return; closing = true; timers.forEach(clearTimeout); timers.clear(); root.style.pointerEvents = 'none';
    if(now || red) return end(); let f = null; try{ f = root.animate([{opacity:1}, {opacity:0}], {duration:180, fill:'forwards'}); }catch(e){}
    let gone = false; const fin = ()=>{ if(gone) return; gone = true; try{ f && f.cancel(); }catch(e){} end(); };
    if(f) f.onfinish = fin; setTimeout(fin, 420); };
  const onKey = e=>{ if(closing || unPop) return; const k = e.key, onCard = k !== 'Escape' && settled && root.contains(document.activeElement) && document.activeElement.closest('[data-card]');
    if(k === 'Enter' || k === ' ' || k === 'Escape'){ e.preventDefault(); e.stopPropagation(); if(e.repeat) return; if(onCard) openCard(onCard); else if(settled) close(); else if(k === 'Escape') skip(); else tap(); }
    else if(k === 'Tab'){ e.preventDefault(); const f = [...root.querySelectorAll('[data-card]'), go];
      try{ (settled ? f[(f.indexOf(document.activeElement) + (e.shiftKey ? f.length - 1 : 1)) % f.length] || go : root).focus({preventScroll:true}); }catch(err){} } };
  root.addEventListener('click', e=>{ const t = e.target.closest('[data-card]'); if(t) openCard(t); });
  root.addEventListener('pointerdown', e=>{ if(closing || e.target.closest('.fxv-chest-go') || (settled && e.target.closest('[data-card]'))) return; if(!settled) tap(); else if(performance.now() - settledAt > 250) close(); });
  go.addEventListener('click', e=>{ e.stopPropagation(); close(); });
  document.addEventListener('keydown', onKey, true);
  timer(settle, onSettle);
  if(taps){ ev = sched; sched = null; stretch(0); unHold = M.holdAnywhere(root, ()=>{ if(!settled) skip(); }); }
  try{ root.focus({preventScroll:true}); }catch(e){}
  const api = {root, plan, close, skip, timers, anims: A};
  chestCur = api;
  if(document.hidden) skip();
  return done;
};
M.chestSlots = function(items, o){ return M.chestOpen(items, Object.assign({}, o, {slots:true})); };
M.chestStop = function(){ if(chestCur) chestCur.close(true); };
M.chestState = function(){ const c = chestCur; return c ? {open:true, plan:c.plan, timers:c.timers.size, anims:c.anims} : {open:false, plan:null, timers:0, anims:[]}; };
const DOPA_TIERS = [{icon:'🌰', c:'#d8b07a', d:'#6a4420'}, {icon:'🌱', c:'#a6e07a', d:'#3f7a2a'}, {icon:'🪴', c:'#58d0a8', d:'#1f6a55'}, {icon:'🌿', c:'#b48ae6', d:'#4f2a86'},
  {icon:'🌳', c:'#ff9d7a', d:'#8a2f1a'}, {icon:'🪵', c:'#f0b25a', d:'#8a4a12'}, {icon:'🌲', c:'#9ccbf4', d:'#2a5288'}, {icon:'🛡️', c:'#c4ccd4', d:'#4a525c'},
  {icon:'🌙', c:'#c8c4ff', d:'#3a3a86'}, {icon:'🌟', c:'#ffe27a', d:'#b07a10'}, {icon:'👑', c:'#8affc0', d:'#0f6a48'}];
M.rankTiers = DOPA_TIERS;
const DOPA_METAL = ['#e0a06a', '#e0a06a', '#dfe6ee', '#ffd56e', '#b9f3ff'];
const dopaEsc = s=> String(s == null ? '' : s).replace(/[&<>"]/g, ch=> ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'})[ch]);
const dopaLevel = o=> (o && (CHEST_LEVELS.includes(o.level) || o.level === 'none')) ? o.level : (RM() ? 'reduced' : 'high');
css('dopa', `.fxv-dp{position:fixed; inset:0; z-index:11990; pointer-events:none; overflow:hidden; font-family:'Baloo 2',system-ui,sans-serif; color:#fff8e6;}
.fxv-dp.is-modal{pointer-events:auto; cursor:pointer; touch-action:manipulation; -webkit-tap-highlight-color:transparent; user-select:none; outline:none;}
.fxv-dp i, .fxv-dp b, .fxv-dp span{font-style:normal;}
.fxv-dp-sr{position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap;}
.fxv-dp-dim{position:absolute; inset:0; opacity:0; background:radial-gradient(ellipse 80% 60% at 50% 42%, rgba(24,40,34,.9), rgba(4,8,8,.96));}
.fxv-dp-at{position:absolute; left:50%; top:40%; width:0; height:0;}
.fxv-dp-rays{position:absolute; left:calc(var(--R)*-.5); top:calc(var(--R)*-.5); width:var(--R); height:var(--R); border-radius:50%; opacity:0;
  background:repeating-conic-gradient(from 0deg, var(--c) 0deg 7deg, transparent 7deg 21deg);
  -webkit-mask:radial-gradient(circle, #000 7%, rgba(0,0,0,.5) 28%, transparent 62%); mask:radial-gradient(circle, #000 7%, rgba(0,0,0,.5) 28%, transparent 62%);}
.fxv-dp-flash{position:absolute; left:calc(var(--W)*-1); top:calc(var(--W)*-1); width:calc(var(--W)*2); height:calc(var(--W)*2); border-radius:50%; opacity:0;
  background:radial-gradient(circle, #fff 0, rgba(255,255,255,.85) 20%, var(--c) 44%, transparent 68%);}
.fxv-dp-crest{position:absolute; left:calc(var(--W)*-.5); top:calc(var(--W)*-.56); width:var(--W); height:calc(var(--W)*1.12);}
.fxv-dp-crest > i{position:absolute; clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);}
.fxv-dp-crest > .o{inset:0; background:linear-gradient(180deg, #fff3c4, #2b1709 14%, #2b1709 86%, #000);}
.fxv-dp-crest > .i{inset:calc(var(--W)*.05); overflow:hidden; background:radial-gradient(circle at 50% 30%, #fffbe8 0, var(--c) 34%, var(--d) 100%);}
.fxv-dp-crest > .i > b{position:absolute; top:0; bottom:0; left:0; width:40%; background:linear-gradient(100deg, transparent, rgba(255,255,255,.8), transparent); translate:-140% 0;}
.fxv-dp-crest > span{position:absolute; inset:0; display:grid; place-items:center; font-size:calc(var(--W)*.46); line-height:1; text-shadow:0 3px 0 rgba(0,0,0,.25);}
.fxv-dp-half{position:absolute; left:calc(var(--W)*-.5); top:calc(var(--W)*-.56); width:var(--W); height:calc(var(--W)*1.12);}
.fxv-dp-half.l{clip-path:polygon(0 0, 55.5% 0, 45.5% 38%, 57.5% 62%, 47.5% 100%, 0 100%);} .fxv-dp-half.r{clip-path:polygon(54% 0, 100% 0, 100% 100%, 46% 100%, 56% 62%, 44% 38%);}
.fxv-dp-half > .fxv-dp-crest{left:0; top:0;}
.fxv-dp-txt{position:absolute; left:0; width:min(92vw, 560px); margin-left:calc(min(92vw, 560px) / -2); text-align:center;}
.fxv-dp-head{top:calc(var(--W)*.66); font-weight:800; font-size:clamp(14px, 3.8vw, 18px); letter-spacing:.14em; text-transform:uppercase; color:var(--c); opacity:0;}
.fxv-dp-name{top:calc(var(--W)*.66 + 22px); font-weight:900; font-size:clamp(34px, 10vw, 58px); line-height:1.05; color:#fff8e6; opacity:0;
  text-shadow:0 3px 0 var(--d), 0 0 18px var(--c), 0 6px 14px rgba(0,0,0,.6);}
.fxv-dp-pips{position:absolute; left:0; top:calc(var(--W)*.66 + 22px + clamp(42px, 12vw, 70px)); display:flex; gap:8px; translate:-50% 0; opacity:0;}
.fxv-dp-pip{position:relative; width:22px; height:25px; clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%); background:rgba(255,248,230,.22);}
.fxv-dp-pip > i{position:absolute; inset:3px; clip-path:inherit; background:var(--c); scale:0;} .fxv-dp-pip.on > i{scale:1;}
.fxv-dp-bit{position:absolute; left:0; top:0; opacity:0;}
.fxv-dp-hint{position:absolute; left:0; right:0; bottom:max(28px, env(safe-area-inset-bottom)); text-align:center; font:600 13px/1 system-ui,sans-serif; color:rgba(255,246,220,.8); opacity:0;}
.fxv-dp-card{position:absolute; left:50%; top:max(62px, calc(env(safe-area-inset-top) + 54px)); width:max-content; max-width:min(92vw, 420px); translate:-50% 0;
  display:flex; align-items:center; gap:12px; padding:10px 18px 10px 12px; border-radius:16px; opacity:0;
  background:linear-gradient(135deg, #3b3024, #1a140e); box-shadow:0 0 0 2px var(--c), 0 12px 28px rgba(0,0,0,.5);}
.fxv-dp-card.is-tap{pointer-events:auto; cursor:pointer;}
.fxv-dp-card .t{display:flex; flex-direction:column; min-width:0;}
.fxv-dp-card .t > b{font-size:12px; font-weight:800; letter-spacing:.08em; text-transform:uppercase; color:var(--c); line-height:1.2;}
.fxv-dp-card .t > b + span{position:relative; font-size:17px; font-weight:800; line-height:1.2; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;}
.fxv-dp-card .t > .sw{display:grid;} .fxv-dp-card .t > .sw > em{grid-area:1/1; font-style:normal;}
.fxv-dp-card .fxv-dp-pips{position:relative; left:auto; top:auto; translate:none; opacity:1; gap:5px; margin-top:3px;}
.fxv-dp-card .fxv-dp-pip{width:12px; height:13px;} .fxv-dp-card .fxv-dp-pip > i{inset:2px;}
.fxv-dp-card .fxv-dp-crest{position:relative; left:auto; top:auto; flex:none;}
.fxv-dp-ring{position:absolute; left:-14px; top:-14px; width:28px; height:28px; border-radius:50%; box-shadow:0 0 0 2px var(--c); opacity:0;}
.fxv-dp-medal{position:relative; flex:none; width:46px; height:62px; margin-top:-26px; transform-origin:50% 0;}
.fxv-dp-medal > .rib{position:absolute; left:15px; top:0; width:16px; height:34px; background:linear-gradient(90deg, #c8322a 0 33%, #f4efdc 33% 66%, #2a6fb0 66%); clip-path:polygon(0 0,100% 0,100% 100%,50% 86%,0 100%);}
.fxv-dp-medal > .disc{position:absolute; left:0; bottom:0; width:46px; height:46px; border-radius:50%; overflow:hidden; display:grid; place-items:center; font-size:24px; line-height:1;
  background:radial-gradient(circle at 35% 30%, #fff, var(--m) 45%, color-mix(in srgb, var(--m) 55%, #000) 100%); box-shadow:0 0 0 2px #2b1709, 0 4px 8px rgba(0,0,0,.45);}
.fxv-dp-medal > .sp{position:absolute; left:23px; top:39px; width:0; height:0;}
.fxv-dp-medal > .disc > b{position:absolute; top:0; bottom:0; left:0; width:45%; background:linear-gradient(100deg, transparent, rgba(255,255,255,.85), transparent); translate:-140% 0;}
.fxv-dp-item{position:absolute; left:-40px; top:-40px; width:80px; height:80px; opacity:0;}
.fxv-dp-item > i{position:absolute; inset:0; border-radius:50%; background:radial-gradient(circle, var(--c) 0, color-mix(in srgb, var(--c) 40%, transparent) 42%, transparent 70%); opacity:.85;}
.fxv-dp-item > span{position:absolute; inset:0; display:grid; place-items:center; font-size:48px; line-height:1; text-shadow:0 3px 0 rgba(0,0,0,.3);}
.fxv-dp-item > b{position:absolute; left:50%; top:80px; translate:-50% 0; padding:2px 8px; border-radius:8px; white-space:nowrap; font:800 12px/1.3 'Baloo 2',system-ui,sans-serif;
  background:rgba(26,20,14,.9); box-shadow:0 0 0 1px var(--c);}
.fxv-dp-pack{position:absolute; left:-30px; top:-30px; width:60px; height:60px; display:grid; place-items:center; font-size:46px; line-height:1; opacity:0; transform-origin:50% 90%; text-shadow:0 4px 0 rgba(0,0,0,.25);}`);
let dopaCur = null;
function dopaRun(kind, root, total, settle, o, build){
  if(dopaCur) dopaCur.close(true);
  const A = [], timers = new Set(), modal = !!o.modal;
  const T = (el, prop, pts)=>{ if(!el) return; const a = chestTrack(el, prop, pts, total); if(a) A.push(a); };
  const timer = (ms, fn)=>{ const id = setTimeout(()=>{ timers.delete(id); try{ fn(); }catch(e){} }, ms); timers.add(id); return id; };
  const S = (ms, name, ...a)=> timer(ms, ()=>{ const K = soundKit() || (typeof SoundKit !== 'undefined' ? SoundKit : null); if(K && typeof K[name] === 'function') K[name](...a); });
  document.body.appendChild(root); build(T, S);
  let settled = false, closing = false, skipped = false, hit = false, resolve = null; const done = new Promise(r=> resolve = r);
  const impact = ()=>{ if(hit) return; hit = true; try{ o.onImpact && o.onImpact(); }catch(e){} };
  const onSettle = ()=>{ if(settled || closing) return; settled = true; root.classList.add('is-settled'); impact(); if(modal && o.dwell > 0) timer(o.dwell, ()=> close()); };
  const end = ()=>{ timers.forEach(clearTimeout); timers.clear(); document.removeEventListener('keydown', onKey, true); document.removeEventListener('pointerdown', onAny, true);
    A.forEach(a=>{ try{ a.cancel(); }catch(e){} }); root.remove(); if(dopaCur === api) dopaCur = null; impact(); try{ o.onDone && o.onDone(); }catch(e){} resolve({skipped, shown:true}); };
  const close = now=>{ if(closing) return; closing = true; timers.forEach(clearTimeout); timers.clear(); root.style.pointerEvents = 'none';
    if(now || !modal) return end(); let f = null; try{ f = root.animate([{opacity:1}, {opacity:0}], {duration:180, fill:'forwards'}); }catch(e){}
    let gone = false; const fin = ()=>{ if(gone) return; gone = true; end(); }; if(f) f.onfinish = fin; setTimeout(fin, 420); };
  const skip = ()=>{ if(settled || closing) return; skipped = true; timers.forEach(clearTimeout); timers.clear(); A.forEach(a=>{ try{ a.currentTime = settle; if(modal) a.pause(); }catch(e){} });
    if(!modal) timer(Math.max(0, total - settle), ()=> close(true)); onSettle(); };
  const onKey = e=>{ if(closing || !modal) return; const k = e.key; if(k === 'Enter' || k === ' ' || k === 'Escape'){ e.preventDefault(); e.stopPropagation(); if(settled) close(); else skip(); } };
  const onAny = e=>{ if(closing) return; if(o.tap === 'skip'){ if(settled) close(true); else skip(); return; }
    if(o.tapEl){ if(o.tapEl.contains(e.target)){ skipped = true; try{ o.onTap && o.onTap(); }catch(err){} close(true); } return; } skipped = true; close(true); };
  if(modal){ root.addEventListener('pointerdown', ()=>{ if(closing) return; if(!settled) skip(); else close(); }); document.addEventListener('keydown', onKey, true); try{ root.focus({preventScroll:true}); }catch(e){} }
  else document.addEventListener('pointerdown', onAny, true);
  timer(settle, onSettle); if(!modal) timer(total, ()=> close(true));
  const api = {kind, root, plan:{total, settle, modal}, close, skip, timers, anims:A, done};
  dopaCur = api;
  if(document.hidden) modal ? skip() : close(true);
  return done;
}
function dopaRoot(cls, html, sr, modal){
  const r = document.createElement('div'); r.className = 'fxv-dp ' + cls + (modal ? ' is-modal' : '');
  if(modal){ r.setAttribute('role', 'dialog'); r.setAttribute('aria-modal', 'true'); r.setAttribute('aria-label', sr); r.tabIndex = -1; }
  r.innerHTML = `<span class="fxv-dp-sr" role="status">${dopaEsc(sr)}</span><div class="fxv-dp-look" aria-hidden="true">${html}</div>`;
  return r;
}
const dopaCrest = (t, W, cls)=> `<div class="fxv-dp-crest${cls ? ' ' + cls : ''}" style="--W:${W}px; --c:${t.c}; --d:${t.d}"><i class="o"></i><i class="i"><b></b></i><span>${t.icon}</span></div>`;
const dopaPips = (on, c, n)=> `<span class="fxv-dp-pips" style="--c:${c}">${Array.from({length: n || 5}, (_, i)=> i + 1).map(k=> `<span class="fxv-dp-pip${k < on ? ' on' : ''}" data-k="${k}"><i></i></span>`).join('')}</span>`;
function dopaBits(T, host, n, cols, t0, reach, sz){
  for(let k = 0; k < n; k++){ const e = document.createElement('i'), a = (k/n)*Math.PI*2 + Math.random()*.5, d = reach*(.55 + Math.random()*.6), s = Math.max(3, Math.round(sz*(k % 3 ? .7 : 1.2))), d0 = t0 + Math.random()*60, dur = 520 + Math.random()*380;
    e.className = 'fxv-dp-bit'; e.style.cssText = `width:${s}px; height:${s}px; margin:${-s/2}px 0 0 ${-s/2}px; background:${cols[k % cols.length]};`; host.appendChild(e);
    T(e, 'opacity', [[d0, 0], [d0 + 20, 1], [d0 + dur*.7, 1], [d0 + dur, 0]]);
    T(e, 'translate', [[d0, '0px 0px', 'cubic-bezier(.15,.8,.35,1)'], [d0 + dur, `${(Math.cos(a)*d).toFixed(1)}px ${(Math.sin(a)*d + reach*.25).toFixed(1)}px`]]); }
}
M.rankUp = function(o){
  o = o || {}; const level = dopaLevel(o), L = o.labels || {};
  if(level === 'none' || !o.to || typeof document.body.animate !== 'function') return Promise.resolve({skipped:false, shown:false});
  const to = o.to, from = o.from || to, tt = DOPA_TIERS[Math.max(0, Math.min(10, to.tierIndex | 0))], ft = DOPA_TIERS[Math.max(0, Math.min(10, from.tierIndex | 0))];
  const red = level === 'reduced', lo = level === 'low', hi = level === 'high', sr = (L.title || 'Rank up') + ': ' + (to.label || '');
  if(!o.big){
    const W = 46, html = `<div class="fxv-dp-card" style="--c:${tt.c}">${dopaCrest(tt, W)}<span class="t"><b>${dopaEsc(L.title || 'Rank up!')}</b><span class="sw"><em>${dopaEsc(from.label || '')}</em><em>${dopaEsc(to.label || '')}</em></span>${dopaPips(to.sub, tt.c, to.subs)}</span></div>`;
    const root = dopaRoot('fxv-dp-rank is-small', html, sr, false), total = red ? 2600 : 2900, P = red ? 120 : 520;
    return dopaRun('rankUp', root, total, red ? 300 : 900, {tapEl: null}, (T, S)=>{
      const card = root.querySelector('.fxv-dp-card'), crest = card.querySelector('.fxv-dp-crest'), ems = card.querySelectorAll('.sw > em'), pip = card.querySelector(`.fxv-dp-pip[data-k="${to.sub}"]`);
      card.classList.add('is-tap'); T(card, 'opacity', [[0, 0], [red ? 200 : 160, 1], [total - 300, 1], [total, 0]]);
      if(!red) T(card, 'translate', [[0, '-50% -26px', 'cubic-bezier(.2,.9,.4,1.3)'], [300, '-50% 0px'], [total - 300, '-50% 0px', 'ease-in'], [total, '-50% -18px']]);
      if(!red) T(crest, 'scale', [[100, '.6', 'cubic-bezier(.2,.9,.4,1.5)'], [340, '1']]);
      T(ems[0], 'opacity', [[P, 1], [P + 120, 0]]); T(ems[1], 'opacity', [[P + 40, 0], [P + 160, 1]]);
      if(!red){ T(ems[0], 'translate', [[P, '0px 0px'], [P + 120, '0px -14px']]); T(ems[1], 'translate', [[P + 40, '0px 14px', 'cubic-bezier(.2,.9,.4,1.4)'], [P + 200, '0px 0px']]); }
      if(pip){ const i = pip.querySelector('i'); if(red){ T(i, 'scale', [[0, '1']]); T(i, 'opacity', [[P, 0], [P + 160, 1]]); } else T(i, 'scale', [[P, '0', 'cubic-bezier(.2,.9,.4,1.6)'], [P + 140, '1.5'], [P + 300, '1']]);
        if(!red){ const ring = document.createElement('i'); ring.className = 'fxv-dp-ring'; pip.parentNode.style.position = 'relative';
          const box = document.createElement('i'); box.style.cssText = `position:absolute; left:${pip.offsetLeft + 6}px; top:${pip.offsetTop + 6}px; width:0; height:0`; box.appendChild(ring); pip.parentNode.appendChild(box);
          T(ring, 'opacity', [[P, .95], [P + 420, 0]]); T(ring, 'scale', [[P, '.4', 'ease-out'], [P + 420, '2.2']]); if(!lo) dopaBits(T, box, 6, [tt.c, '#ffffff'], P, 26, 4); } }
      S(P, 'unlockChime');
    });
  }
  const W = Math.round(Math.max(120, Math.min(190, Math.min(innerWidth*.42, innerHeight*.26)))), R = Math.round(Math.min(Math.max(innerWidth, innerHeight)*1.3, 1100));
  const html = `<div class="fxv-dp-dim"></div><div class="fxv-dp-at" style="--W:${W}px; --R:${R}px; --c:${tt.c}; --d:${tt.d}"><i class="fxv-dp-rays"></i>
    <div class="fxv-dp-shake"><div class="fxv-dp-old"><div class="fxv-dp-half l" style="--W:${W}px">${dopaCrest(ft, W)}</div><div class="fxv-dp-half r" style="--W:${W}px">${dopaCrest(ft, W)}</div></div>
    ${dopaCrest(tt, W, 'is-new')}<i class="fxv-dp-flash"></i><i class="fxv-dp-sparks"></i>
    <div class="fxv-dp-txt fxv-dp-head">${dopaEsc(L.tierUp || 'New tier!')}</div><div class="fxv-dp-txt fxv-dp-name">${dopaEsc(to.tier || to.label || '')}</div>${dopaPips(to.sub, tt.c, to.subs)}</div></div>
    <div class="fxv-dp-hint">${dopaEsc(L.skip || 'Tap to skip')}</div>`;
  const root = dopaRoot('fxv-dp-rank is-big', html, sr, true), C = red ? 0 : 1100, settle = red ? 520 : C + 1300, total = settle;
  return dopaRun('rankUp', root, total, settle, {modal:true, dwell:o.dwell != null ? o.dwell : (red ? 2400 : 2600)}, (T, S)=>{
    const q = s=> root.querySelector(s), halves = root.querySelectorAll('.fxv-dp-half'), nw = q('.is-new'), pip = q(`.fxv-dp-pip[data-k="${to.sub}"] > i`);
    T(q('.fxv-dp-dim'), 'opacity', [[0, 0], [red ? 160 : 220, .94]]);
    if(red){ T(q('.fxv-dp-old'), 'opacity', [[0, 0]]); T(nw, 'opacity', [[60, 0], [260, 1]]); T(q('.fxv-dp-rays'), 'opacity', [[60, 0], [300, .55]]);
      [q('.fxv-dp-head'), q('.fxv-dp-name'), q('.fxv-dp-pips')].forEach(e=> T(e, 'opacity', [[160, 0], [400, 1]])); if(pip) T(pip, 'scale', [[0, '1']]); S(100, 'heroLevel'); return; }
    T(q('.fxv-dp-old'), 'opacity', [[80, 0], [200, 1]]); T(q('.fxv-dp-old'), 'scale', [[80, '.6', 'cubic-bezier(.2,.9,.4,1.4)'], [320, '1']]);
    if(!lo){ const rot = [[420, '0deg']]; for(let k = 0, t = 460; t < C - 20; k++, t += 70) rot.push([t, ((k % 2 ? -1 : 1)*(1.2 + 4*(t - 420)/(C - 420))).toFixed(2) + 'deg']); rot.push([C, '0deg']); T(q('.fxv-dp-old'), 'rotate', rot); }
    T(q('.fxv-dp-rays'), 'opacity', [[420, 0], [C - 20, lo ? .2 : .38], [C + 260, lo ? .55 : .95], [total, lo ? .5 : .8]]);
    T(q('.fxv-dp-rays'), 'scale', [[420, '.45'], [C - 20, '.62', 'cubic-bezier(.2,.9,.4,1)'], [C + 520, '1.04']]); if(!lo) T(q('.fxv-dp-rays'), 'rotate', [[420, '0deg'], [total, '26deg']]);
    halves.forEach((h, i)=>{ const s = i ? 1 : -1; T(h, 'translate', [[C, '0px 0px', 'cubic-bezier(.2,.7,.4,1)'], [C + 440, `${(s*W*.62).toFixed(0)}px ${(W*.34).toFixed(0)}px`]]);
      T(h, 'rotate', [[C, '0deg'], [C + 440, (s*26) + 'deg']]); T(h, 'opacity', [[C + 140, 1], [C + 440, 0]]); });
    T(q('.fxv-dp-flash'), 'opacity', [[C, 0], [C + 50, lo ? .7 : .95, 'ease-out'], [C + 440, 0]]); T(q('.fxv-dp-flash'), 'scale', [[C, '.3'], [C + 440, lo ? '1.1' : '1.7']]);
    T(nw, 'opacity', [[C + 30, 0], [C + 70, 1]]);
    T(nw, 'scale', [[C + 30, '2.3', 'cubic-bezier(.55,0,.9,.4)'], [C + 230, '.9', 'ease-out'], [C + 330, '1.06', 'ease-in-out'], [C + 440, '1']]);
    if(hi) T(q('.fxv-dp-shake'), 'translate', [[C + 230, '0px 0px'], [C + 260, '0px 7px'], [C + 300, '-5px -3px'], [C + 340, '3px 2px'], [C + 400, '0px 0px']]);
    dopaBits(T, q('.fxv-dp-sparks'), lo ? 6 : 16, [tt.c, '#ffffff', tt.c, '#ffd04a'], C + 230, W*1.25, Math.max(4, W/22));
    T(q('.is-new .i > b'), 'translate', [[C + 700, '-140% 0'], [C + 1120, '320% 0']]);
    T(q('.fxv-dp-head'), 'opacity', [[C + 420, 0], [C + 560, 1]]); T(q('.fxv-dp-head'), 'translate', [[C + 420, '0px 12px', 'ease-out'], [C + 560, '0px 0px']]);
    T(q('.fxv-dp-name'), 'opacity', [[C + 380, 0], [C + 500, 1]]); T(q('.fxv-dp-name'), 'scale', [[C + 380, '.55', 'cubic-bezier(.2,.9,.4,1.5)'], [C + 540, '1.1'], [C + 680, '1']]);
    T(q('.fxv-dp-pips'), 'opacity', [[C + 620, 0], [C + 740, 1]]);
    if(pip) T(pip, 'scale', [[C + 820, '0', 'cubic-bezier(.2,.9,.4,1.6)'], [C + 960, '1.6'], [C + 1120, '1']]);
    T(q('.fxv-dp-hint'), 'opacity', [[300, 0], [500, .8], [settle - 200, .8], [settle, 0]]);
    S(420, 'rareRise', true); S(C, 'leaderSlam'); S(C + 420, 'heroLevel'); S(C + 820, 'unlockChime');
  });
};
M.achvPop = function(list, o){
  o = o || {}; const level = dopaLevel(o), L = o.labels || {}; list = (list || []).filter(a=> a && a.title);
  if(level === 'none' || !list.length || typeof document.body.animate !== 'function') return Promise.resolve({skipped:false, shown:false});
  const top = list.reduce((a, b)=> ((b.tier | 0) > (a.tier | 0) ? b : a), list[0]), m = DOPA_METAL[Math.max(0, Math.min(4, top.tier | 0))], red = level === 'reduced', lo = level === 'low';
  const title = top.title + (list.length > 1 ? ` +${list.length - 1}` : ''), head = L.head || 'Achievement unlocked';
  const root = dopaRoot('fxv-dp-achv', `<div class="fxv-dp-card" style="--c:#ffd56e"><span class="fxv-dp-medal" style="--m:${m}"><i class="rib"></i><span class="disc">${dopaEsc(top.icon || '🏅')}<b></b></span><em class="sp"></em></span><span class="t"><b>${dopaEsc(head)}</b><span>${dopaEsc(title)}</span></span></div>`,
    head + ': ' + list.map(a=> a.title).join(', '), false);
  const total = red ? 3000 : 3320;
  const card = root.querySelector('.fxv-dp-card'); card.classList.add('is-tap');
  return dopaRun('achvPop', root, total, red ? 300 : 1100, {tapEl: card, onTap: o.onOpen}, (T, S)=>{
    const q = s=> root.querySelector(s), medal = q('.fxv-dp-medal'), txt = root.querySelectorAll('.t > *');
    if(red){ T(card, 'opacity', [[0, 0], [220, 1], [total - 220, 1], [total, 0]]); S(80, 'achievement'); return; }
    T(card, 'opacity', [[0, 0], [120, 1], [total - 320, 1], [total, 0]]);
    T(card, 'translate', [[0, '-50% -140%', 'cubic-bezier(.2,.9,.4,1.25)'], [360, '-50% 6px', 'ease-in-out'], [460, '-50% 0px'], [total - 320, '-50% 0px', 'ease-in'], [total, '-50% -140%']]);
    T(medal, 'translate', [[120, '0px -90px', 'cubic-bezier(.3,1.5,.6,1)'], [460, '0px 0px']]);
    if(!lo) T(medal, 'rotate', [[120, '18deg', 'ease-in-out'], [600, '-12deg', 'ease-in-out'], [800, '7deg', 'ease-in-out'], [960, '-3deg', 'ease-in-out'], [1100, '0deg']]);
    T(q('.fxv-dp-medal .disc > b'), 'translate', [[620, '-140% 0'], [1000, '320% 0']]);
    txt.forEach((e, i)=>{ T(e, 'opacity', [[180 + i*80, 0], [330 + i*80, 1]]); T(e, 'translate', [[180 + i*80, '0px 8px', 'ease-out'], [330 + i*80, '0px 0px']]); });
    if(!lo) dopaBits(T, q('.fxv-dp-medal > .sp'), 8, ['#fff6c8', m, '#ffd56e'], 520, 34, 4);
    S(400, 'achievement');
  });
};
M.itemGet = function(items, o){
  o = o || {}; const level = dopaLevel(o); items = (items || []).filter(it=> it && it.icon).slice(0, 3);
  if(level === 'none' || !items.length || typeof document.body.animate !== 'function') return Promise.resolve({skipped:false, shown:false});
  const red = level === 'reduced', lo = level === 'low', n = items.length, gx = innerWidth >= 600 ? 112 : 96, rise = 112;
  let x = innerWidth/2, y = innerHeight*.58; const a = o.at; if(a){ const r = a.getBoundingClientRect ? a.getBoundingClientRect() : a; if(r.width != null && r.left != null){ x = r.left + r.width/2; y = r.top + r.height/2; } else if(r.x != null){ x = r.x; y = r.y; } }
  x = Math.max(gx*(n - 1)/2 + 46, Math.min(innerWidth - gx*(n - 1)/2 - 46, x)); y = Math.max(rise + 70, Math.min(innerHeight - 50, y));
  const html = `<div class="fxv-dp-at" style="left:${x.toFixed(0)}px; top:${y.toFixed(0)}px">${items.map(it=> `<div class="fxv-dp-item" style="--c:${it.color || '#ffd56e'}"><i></i><span>${dopaEsc(it.icon)}</span><b>${dopaEsc(it.name || '')}</b></div>`).join('')}<div class="fxv-dp-pack">🎒</div></div>`;
  const root = dopaRoot('fxv-dp-item-get', html, items.map(it=> it.icon + ' ' + (it.name || '')).join(', '), false);
  const t0 = i=> red ? 120 : 600 + i*150, hold = red ? 2000 : t0(n - 1) + 380 + 900, land = i=> hold + i*90 + 260, total = red ? 2300 : land(n - 1) + 420;
  return dopaRun('itemGet', root, total, red ? 300 : t0(n - 1) + 380, {}, (T, S)=>{
    const pack = root.querySelector('.fxv-dp-pack'), els = root.querySelectorAll('.fxv-dp-item');
    const at = i=> `${((i - (n - 1)/2)*gx).toFixed(0)}px ${-rise}px`;
    if(red){ T(pack, 'opacity', [[0, 0], [200, 1], [total - 300, 1], [total, 0]]);
      els.forEach((e, i)=>{ T(e, 'translate', [[0, at(i)]]); T(e, 'opacity', [[100, 0], [300, 1], [total - 300, 1], [total, 0]]); }); S(100, 'pickup'); return; }
    T(pack, 'opacity', [[0, 0], [80, 1], [land(n - 1) + 200, 1], [total, 0]]);
    T(pack, 'scale', [[0, '0', 'cubic-bezier(.2,.9,.4,1.5)'], [220, '1.18'], [320, '1']].concat(items.map((_, i)=> [[land(i), '1.22 .8', 'ease-out'], [land(i) + 140, '1 1']]).flat(), [[land(n - 1) + 200, '1', 'ease-in'], [total, '.2']]));
    if(!lo) T(pack, 'rotate', [[320, '0deg'], [400, '-10deg'], [480, '8deg'], [540, '-4deg'], [600, '0deg']]);
    els.forEach((e, i)=>{ const s = t0(i), [dx] = at(i).split(' ').map(parseFloat);
      T(e, 'opacity', [[s, 0], [s + 60, 1], [land(i) - 120, 1], [land(i), 0]]);
      T(e, 'translate', [[s, '0px 0px', 'cubic-bezier(.2,.75,.45,1)'], [s + 220, `${(dx*.6).toFixed(0)}px ${-rise - 34}px`, 'cubic-bezier(.5,0,.75,.4)'], [s + 380, at(i)], [hold + i*90, at(i), 'cubic-bezier(.5,0,.9,.5)'], [land(i), '0px 0px']]);
      T(e, 'scale', [[s, '.3'], [s + 220, '1.3'], [s + 380, '1'], [s + 460, '1.12 .9'], [s + 560, '1'], [hold + i*90, '1'], [land(i), '.3']]);
      T(e.querySelector('i'), 'scale', [[s + 160, '.5', 'ease-out'], [s + 300, '1.6'], [s + 520, '1.05']]);
      T(e.querySelector('b'), 'opacity', [[s + 300, 0], [s + 420, 1], [hold + i*90, 1], [hold + i*90 + 120, 0]]);
      S(s + 150, 'lootPop', i); if(i < 2) S(land(i), 'pickup'); });
    if(!lo) dopaBits(T, root.querySelector('.fxv-dp-at'), 8, ['#fff6c8', '#ffd56e'], 560, 46, 4);
    S(0, 'shelfPick');
  });
};
M.dopaStop = function(){ if(dopaCur) dopaCur.close(true); };
M.dopaState = function(){ const c = dopaCur; return c ? {open:true, kind:c.kind, plan:c.plan, timers:c.timers.size, anims:c.anims, freeze:()=>{ c.timers.forEach(clearTimeout); c.timers.clear(); }} : {open:false, kind:null, plan:null, timers:0, anims:[], freeze:()=>{}}; };
const DOPA_RANK_FILL = {A:'#d9a62a', S:'linear-gradient(135deg,#ff6fc8,#7a6bff)', SS:'linear-gradient(135deg,#ffcf4a,#ff7a3a)', SSS:'linear-gradient(135deg,#ff4f7b,#ffd36e,#ff8a3a)'};
const dopaRect = a=>{ const r = a && a.getBoundingClientRect ? a.getBoundingClientRect() : a; return r && r.width != null ? {x: r.left + r.width/2, y: r.top + r.height/2, w: r.width, h: r.height, top: r.top, bottom: r.top + r.height} : null; };
const dopaSeen = r=> !!(r && r.w > 0 && r.bottom > 0 && r.top < innerHeight);
css('dopa2', `@property --fxv-n{syntax:'<integer>'; inherits:false; initial-value:0;}
.fxv-dp-star{position:relative; flex:none; width:52px; height:52px; display:grid; place-items:center;}
.fxv-dp-star > i{position:absolute; inset:0; display:grid; place-items:center; font-size:48px; line-height:1; text-shadow:0 3px 0 rgba(0,0,0,.25);}
.fxv-dp-star > b{position:relative; padding-top:5px; font:900 17px/1 'Baloo 2',system-ui,sans-serif; color:#4a2a06; text-shadow:0 1px 0 rgba(255,255,255,.6);}
.fxv-dp-gifts{display:flex; flex-wrap:wrap; gap:4px 12px; margin-top:4px; max-width:min(70vw, 330px);}
.fxv-dp-gift{position:relative; display:inline-flex; align-items:center; gap:6px; font-size:15px; font-weight:800; line-height:1.25; opacity:0; transform-origin:12px 50%;}
.fxv-dp-gift > i{font-size:22px; line-height:1;} .fxv-dp-gift > .sp{position:absolute; left:11px; top:50%; width:0; height:0;}
.fxv-dp-gift.is-go::after{content:'\\203A'; margin-left:1px; font-size:22px; line-height:.8; color:var(--c);}
.fxv-dp-stamp, .fxv-dp-stat, .fxv-dp-sealat, .fxv-dp-sealw, .fxv-dp-stamp > .sp, .fxv-dp-sealat > .sp{position:absolute; left:0; top:0; width:0; height:0;}
.fxv-dp-stamp > .m{position:absolute; left:calc(var(--w)*-.5); top:calc(var(--w)*-.5); width:var(--w); height:var(--w); border-radius:50%; display:grid; place-items:center; opacity:0;
  font-size:calc(var(--w)*.46); line-height:1; background:var(--mg); box-shadow:0 0 0 2px rgba(43,23,9,.85), 0 calc(var(--w)*.22) calc(var(--w)*.3) rgba(0,0,0,.35);}
.fxv-dp-stamp > .ok{position:absolute; left:calc(var(--w)*.5 - 18px); top:calc(var(--w)*.5 - 18px); width:22px; height:22px; border-radius:50%; display:grid; place-items:center; scale:0;
  background:#3f8a3a; color:#fff; font:900 13px/1 system-ui,sans-serif; box-shadow:0 0 0 2px #fff8e6;}
.fxv-dp-stamp > .fxv-dp-ring, .fxv-dp-sealat > .fxv-dp-ring{left:calc(var(--w)*-.5); top:calc(var(--w)*-.5); width:var(--w); height:var(--w); box-shadow:0 0 0 3px var(--c);}
.fxv-dp-stat > .p{position:absolute; left:0; top:0; translate:-50% -50%; display:inline-flex; align-items:center; gap:3px; padding:2px 9px 2px 7px; border-radius:999px; white-space:nowrap; opacity:0;
  font:900 var(--fs)/1.15 'Baloo 2',system-ui,sans-serif; color:#fff8e6; background:linear-gradient(180deg, #3b3024, #1a140e); box-shadow:0 0 0 2px var(--c), 0 6px 14px rgba(0,0,0,.45);}
.fxv-dp-num{font-variant-numeric:tabular-nums; counter-reset:fxvn var(--fxv-n);} .fxv-dp-num::before{content:counter(fxvn);}
.fxv-dp-stat > .up{position:absolute; left:0; top:calc(var(--fs)*-1.6); translate:-50% 0; white-space:nowrap; opacity:0;
  font:900 calc(var(--fs)*.85)/1 'Baloo 2',system-ui,sans-serif; color:#8cf59a; text-shadow:0 2px 0 #1d4a22, 0 0 8px rgba(124,240,138,.6);}
.fxv-dp-seal{position:absolute; left:calc(var(--S)*-.5); top:calc(var(--S)*-.5); width:var(--S); height:var(--S);}
.fxv-dp-seal > .w{position:absolute; inset:0; border-radius:50%; background:radial-gradient(circle at 36% 30%, #ff8a7a, #c0392b 46%, #6e140d 100%);
  box-shadow:inset 0 0 0 calc(var(--S)*.07) rgba(0,0,0,.16), inset 0 0 0 calc(var(--S)*.12) rgba(255,255,255,.12), 0 3px 0 rgba(60,10,6,.4);}
.fxv-dp-seal > .hx{position:absolute; left:23%; top:21%; width:54%; height:58%; display:grid; place-items:center; background:var(--rk); clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);}
.fxv-dp-seal > .hx > b{font:900 calc(var(--S)*.27)/1 'Baloo 2',system-ui,sans-serif; color:#fff; text-shadow:0 2px 0 rgba(0,0,0,.35);}
.fxv-dp-seal > .ic{position:absolute; inset:0; display:grid; place-items:center; font-size:calc(var(--S)*.42); line-height:1; text-shadow:0 2px 0 rgba(60,10,6,.45);}
.fxv-dp-sealh{position:absolute; left:calc(var(--S)*-.5); top:calc(var(--S)*-.5); width:var(--S); height:var(--S);}
.fxv-dp-sealh.l{clip-path:polygon(0 0, 55% 0, 45% 36%, 59% 60%, 47% 100%, 0 100%);} .fxv-dp-sealh.r{clip-path:polygon(53% 0, 100% 0, 100% 100%, 45% 100%, 57% 60%, 43% 36%);}
.fxv-dp-sealh > .fxv-dp-seal{left:0; top:0;}`);
M.levelGift = function(o){
  o = o || {}; const level = dopaLevel(o), L = o.labels || {}, gifts = (o.gifts || []).filter(g=> g && g.icon).slice(0, 3), opens = (o.opens || []).filter(g=> g && g.icon).slice(0, 1);
  if(level === 'none' || !(gifts.length + opens.length) || typeof document.body.animate !== 'function') return Promise.resolve({skipped:false, shown:false});
  const red = level === 'reduced', lo = level === 'low', all = gifts.concat(opens), go = !!(opens.length && o.onOpen), head = L.head || ('Level ' + (o.n | 0));
  const chip = (g, i)=> `<span class="fxv-dp-gift${i >= gifts.length && go ? ' is-go' : ''}"><i>${dopaEsc(g.icon)}</i><span>${dopaEsc(g.name || '')}</span><em class="sp"></em></span>`;
  const root = dopaRoot('fxv-dp-level', `<div class="fxv-dp-card" style="--c:#ffd56e"><span class="fxv-dp-star"><i>⭐</i><b>${o.n | 0}</b></span><span class="t"><b>${dopaEsc(head)}</b><div class="fxv-dp-gifts">${all.map(chip).join('')}</div></span></div>`,
    head + ': ' + all.map(g=> g.name).join(', '), false);
  const card = root.querySelector('.fxv-dp-card'), P = i=> 420 + i*170, total = red ? 3000 : 3400;
  if(go) card.classList.add('is-tap');
  return dopaRun('levelGift', root, total, red ? 300 : P(all.length - 1) + 300, go ? {tapEl: card, onTap: o.onOpen} : {}, (T, S)=>{
    const els = root.querySelectorAll('.fxv-dp-gift'), star = root.querySelector('.fxv-dp-star'), hd = root.querySelector('.t > b');
    if(red){ T(card, 'opacity', [[0, 0], [220, 1], [total - 220, 1], [total, 0]]); els.forEach(e=> T(e, 'opacity', [[0, 1]])); S(80, 'lootPop', 0); return; }
    T(card, 'opacity', [[0, 0], [120, 1], [total - 320, 1], [total, 0]]);
    T(card, 'translate', [[0, '-50% -140%', 'cubic-bezier(.2,.9,.4,1.25)'], [360, '-50% 6px', 'ease-in-out'], [460, '-50% 0px'], [total - 320, '-50% 0px', 'ease-in'], [total, '-50% -140%']]);
    T(star, 'scale', [[120, '.4', 'cubic-bezier(.2,.9,.4,1.5)'], [380, '1.2'], [480, '1']]); if(!lo) T(star, 'rotate', [[120, '-25deg', 'ease-out'], [460, '0deg']]);
    T(hd, 'opacity', [[180, 0], [330, 1]]);
    els.forEach((e, i)=>{ const p = P(i);
      T(e, 'opacity', [[p, 0], [p + 60, 1]]); T(e, 'scale', [[p, '.3', 'cubic-bezier(.2,.9,.4,1.5)'], [p + 160, '1.25'], [p + 280, '1']]);
      if(!lo) dopaBits(T, e.querySelector('.sp'), 6, ['#fff6c8', '#ffd56e', '#ffffff'], p + 90, 30, 4);
      S(p, i >= gifts.length ? 'unlockChime' : 'lootPop', i); });
  });
};
M.achvStamp = function(rows, o){
  o = o || {}; const level = dopaLevel(o); if(level === 'none' || typeof document.body.animate !== 'function') return Promise.resolve({skipped:false, shown:false});
  const list = (rows || []).filter(r=> r && r.el).map(r=>{ const b = dopaRect(r.el); let mg = ''; try{ const cs = getComputedStyle(r.el), a = cs.getPropertyValue('--m-a').trim(), z = cs.getPropertyValue('--m-b').trim(); if(a && z) mg = `radial-gradient(circle at 35% 30%, ${a}, ${z})`; }catch(e){}
    return Object.assign({}, r, {b, mg, m: DOPA_METAL[Math.max(0, Math.min(4, r.tier | 0))]}); }).filter(r=> dopaSeen(r.b)).slice(0, 8);
  const red = level === 'reduced', lo = level === 'low', hi = level === 'high', D = red ? 0 : 110, I = red ? 200 : 260, n = list.length;
  const settle = n ? (n - 1)*D + I : 0, total = n ? (red ? 900 : settle + 520) : 60;
  const root = dopaRoot('fxv-dp-achv-stamp', list.map(r=>{ const m = r.m;
    return `<div class="fxv-dp-stamp" style="left:${r.b.x.toFixed(0)}px; top:${r.b.y.toFixed(0)}px; --w:${Math.round(r.b.w)}px; --c:${m}; --mg:${r.mg || `radial-gradient(circle at 35% 30%, #fff, ${m} 45%, color-mix(in srgb, ${m} 55%, #000) 100%)`}"><i class="fxv-dp-ring"></i><span class="m">${dopaEsc(r.icon || '🏅')}</span><b class="ok">✓</b><em class="sp"></em></div>`; }).join(''), o.sr || '', false);
  return dopaRun('achvStamp', root, total, settle, {tap: 'skip', onImpact: o.onImpact, onDone: o.onDone}, (T, S)=>{
    root.querySelectorAll('.fxv-dp-stamp').forEach((st, i)=>{ const d = i*D, m = st.querySelector('.m'), ok = st.querySelector('.ok'), row = list[i];
      if(red){ T(m, 'opacity', [[0, 0], [200, 1], [700, 1], [900, 0]]); T(ok, 'scale', [[0, '1']]); T(ok, 'opacity', [[0, 0], [200, 1]]); return; }
      T(m, 'opacity', [[d, 0], [d + 70, 1], [d + I + 260, 1], [d + I + 420, 0]]);
      T(m, 'scale', [[d, '2.4', 'cubic-bezier(.55,0,.9,.45)'], [d + I, '.88', 'ease-out'], [d + I + 110, '1.06', 'ease-in-out'], [d + I + 200, '1']]);
      T(m, 'translate', [[d, '0px -22px', 'cubic-bezier(.55,0,.9,.45)'], [d + I, '0px 0px']]); if(!lo) T(m, 'rotate', [[d, '-16deg', 'cubic-bezier(.55,0,.9,.45)'], [d + I, '0deg']]);
      T(st.querySelector('.fxv-dp-ring'), 'opacity', [[d + I, .95], [d + I + 420, 0]]); T(st.querySelector('.fxv-dp-ring'), 'scale', [[d + I, '.7', 'ease-out'], [d + I + 420, '2.3']]);
      T(ok, 'scale', [[d + I + 40, '0', 'cubic-bezier(.2,.9,.4,1.6)'], [d + I + 180, '1.4'], [d + I + 300, '1']]);
      T(row.el, 'scale', [[d + I, '1'], [d + I + 60, '.86', 'ease-out'], [d + I + 200, '1.08', 'ease-in-out'], [d + I + 320, '1']]);
      if(hi && row.tile) T(row.tile, 'translate', [[d + I, '0px 0px'], [d + I + 40, '0px 3px'], [d + I + 100, '0px -1px'], [d + I + 160, '0px 0px']]);
      if(!lo) dopaBits(T, st.querySelector('.sp'), 8, [row.m, '#ffffff', '#fff6c8'], d + I, row.b.w*.9, 4);
      if(i < 3) S(d + I, 'woodKnock'); });
    if(n) S(red ? 80 : I + 30, 'achievement');
  });
};
M.statCount = function(card, stats, o){
  o = o || {}; const level = dopaLevel(o); stats = (stats || []).filter(s=> s && s.to > s.from).slice(0, 3);
  const cr = dopaRect(card); if(level === 'none' || !stats.length || !cr || !cr.w || typeof document.body.animate !== 'function') return Promise.resolve({skipped:false, shown:false});
  const red = level === 'reduced', n = stats.length, G = n > 1 ? Math.min(200, 380/(n - 1)) : 0, COL = {atk:'#ff9a5a', hp:'#ff6b8b'};
  const at = stats.map((s, i)=>{ const pl = card.querySelector && card.querySelector(`.stats .${s.k}`), r = dopaRect(pl);
    const fs = r && r.w ? Math.max(14, Math.min(22, r.h*.85)) : 18;
    return r && r.w ? {x: r.x + (r.x < cr.x ? -1 : 1)*fs*.8, y: r.y, fs} : {x: cr.x + (i - (n - 1)/2)*64, y: cr.bottom + 22, fs}; });
  const t0 = i=> 40 + i*G, steps = s=> Math.max(1, Math.min(4, s.to - s.from)), c1 = i=> t0(i) + 110 + steps(stats[i])*45;
  const settle = red ? 200 : c1(n - 1) + 150, total = red ? 1400 : settle + 200;
  const root = dopaRoot('fxv-dp-stats', stats.map((s, i)=> `<div class="fxv-dp-stat" style="left:${at[i].x.toFixed(0)}px; top:${at[i].y.toFixed(0)}px; --fs:${at[i].fs.toFixed(0)}px; --c:${COL[s.k] || '#ffd56e'}"><span class="p"><i>${dopaEsc(s.icon || '')}</i><b class="fxv-dp-num" style="--fxv-n:${s.to | 0}"></b></span><b class="up">+${(s.to - s.from) | 0}</b></div>`).join(''),
    stats.map(s=> `${s.icon} ${s.from} → ${s.to}`).join(', '), false);
  return dopaRun('statCount', root, total, settle, {tap: 'skip'}, (T, S)=>{
    root.querySelectorAll('.fxv-dp-stat').forEach((e, i)=>{ const p = e.querySelector('.p'), up = e.querySelector('.up'), s = stats[i];
      if(red){ T(p, 'opacity', [[0, 0], [200, 1], [total - 250, 1], [total, 0]]); T(up, 'opacity', [[0, 0], [200, 1], [total - 250, 1], [total, 0]]); return; }
      const a = t0(i), b = c1(i), end = Math.min(total, b + 360);
      T(p, 'opacity', [[a, 0], [a + 60, 1], [total - 200, 1], [total, 0]]);
      const rest = i < n - 1 ? '1.15' : '1.5';
      T(p, 'scale', [[a, '.6', 'cubic-bezier(.2,.9,.4,1.5)'], [a + 110, '1.5'], [b, '1.5', 'ease-out'], [b + 70, '1.75', 'ease-in-out'], [b + 150, '1.5', 'ease-in-out'], [b + 270, rest], [total - 200, rest, 'ease-in'], [total, '1']]);
      T(p.querySelector('.fxv-dp-num'), '--fxv-n', [[a + 110, String(s.from | 0)], [b, String(s.to | 0)]]);
      T(up, 'opacity', [[b - 30, 0], [b + 40, 1], [end - 120, 1], [end, 0]]); T(up, 'translate', [[b - 30, '-50% 6px', 'ease-out'], [end, '-50% -22px']]);
      S(a + 110, 'countTick', steps(s)); });
  });
};
M.sealCrack = function(at, o){
  o = o || {}; const level = dopaLevel(o), r = dopaRect(at); if(level === 'none' || !r || !r.w || typeof document.body.animate !== 'function') return Promise.resolve({skipped:false, shown:false});
  const red = level === 'reduced', lo = level === 'low', hi = level === 'high', S0 = Math.round(Math.max(54, Math.min(84, r.w*.42))), rk = DOPA_RANK_FILL[o.rank] ? o.rank : null;
  const seal = `<div class="fxv-dp-seal"><i class="w"></i>${rk ? `<span class="hx" style="--rk:${DOPA_RANK_FILL[rk]}"><b>${dopaEsc(rk)}</b></span>` : `<span class="ic">${dopaEsc(o.icon || '📜')}</span>`}</div>`;
  const y = Math.max(r.top + S0*.6, Math.min(r.bottom - S0*.6, r.y)), C = red ? 300 : 480, total = red ? 600 : 820;
  const root = dopaRoot('fxv-dp-seal-crack', `<div class="fxv-dp-sealat" style="left:${r.x.toFixed(0)}px; top:${y.toFixed(0)}px; --S:${S0}px; --w:${S0}px; --c:#ffd56e"><i class="fxv-dp-ring"></i><div class="fxv-dp-sealw"><div class="fxv-dp-sealh l">${seal}</div><div class="fxv-dp-sealh r">${seal}</div></div><em class="sp"></em></div>`, o.sr || '', false);
  return dopaRun('sealCrack', root, total, C, {tap: 'skip', onImpact: o.onImpact, onDone: o.onDone}, (T, S)=>{
    const q = s=> root.querySelector(s), w = q('.fxv-dp-sealw'), halves = root.querySelectorAll('.fxv-dp-sealh');
    if(red){ T(w, 'opacity', [[0, 0], [160, 1], [C, 1], [total, 0]]); S(C, 'lockBreak'); return; }
    T(w, 'opacity', [[0, 0], [70, 1]]);
    T(w, 'scale', [[0, '2.3', 'cubic-bezier(.55,0,.9,.45)'], [220, '.9', 'ease-out'], [300, '1.06', 'ease-in-out'], [360, '1']]);
    T(w, 'rotate', lo ? [[0, '-18deg', 'cubic-bezier(.55,0,.9,.45)'], [220, '0deg']] : [[0, '-18deg', 'cubic-bezier(.55,0,.9,.45)'], [220, '0deg'], [370, '0deg'], [395, '4deg'], [420, '-4deg'], [445, '3deg'], [470, '0deg']]);
    T(q('.fxv-dp-ring'), 'opacity', [[220, .9], [560, 0]]); T(q('.fxv-dp-ring'), 'scale', [[220, '.8', 'ease-out'], [560, '2.1']]);
    if(hi && o.paper) T(o.paper, 'scale', [[220, '1'], [260, '.97'], [360, '1']]);
    halves.forEach((h, i)=>{ const s = i ? 1 : -1; T(h, 'translate', [[C, '0px 0px', 'cubic-bezier(.2,.7,.4,1)'], [C + 320, `${(s*S0*.7).toFixed(0)}px ${(S0*.4).toFixed(0)}px`]]);
      T(h, 'rotate', [[C, '0deg'], [C + 320, (s*28) + 'deg']]); T(h, 'opacity', [[C + 120, 1], [C + 320, 0]]); });
    if(!lo) dopaBits(T, q('.sp'), 10, ['#e0504a', '#9e1f1a', '#ffd56e', '#fff6c8'], C, S0*1.1, 5);
    S(220, 'woodKnock'); S(C, 'lockBreak');
  });
};
const lvOK = ()=>{ try{ return typeof fxAtLeast !== 'function' || fxAtLeast('low'); }catch(e){ return true; } };
M.owns = function(ev){
  if(!ev || RM() || !lvOK()) return false; const T = ev.type;
  if(T === 'triggerFired') return !!TRIG[ev.hook];
  if(T === 'gash' || T === 'overwhelmHQ' || T === 'decayTick') return true;
  if(T === 'spawn') return (ev.cause === 'onDeathSpawn' && ev.kind !== 'meiosis') || ev.kind === 'offspring' || ev.kind === 'spawner';
  if(T === 'hit' || T === 'hitHQ'){ const d = defsNow(); return siegeHit(ev, d) || keenHit(ev, d, typeof matchState !== 'undefined' ? matchState : null); }
  if(T === 'statusFx' && ev.kind === 'stateSkill') return !!(ev.on && COUNT[ev.name]);
  return T === 'statusFx' && ['constrict', 'webbed', 'momentum', 'wetChain'].includes(ev.kind);
};
const isMine = side=>{ try{ return typeof matchState !== 'undefined' && matchState && matchState.sideOf ? side === matchState.sideOf(1) : side === 'A'; }catch(e){ return side === 'A'; } };
const boardCards = ()=> [...document.querySelectorAll('#battlefieldEl .board-card[data-defid]')];
const tick = fn=> later(()=> fn(), 0);
const hq = side=>{ try{ return typeof hqTileEl === 'function' ? hqTileEl(side) : null; }catch(e){ return null; } };
const rowCards = mine=> [...document.querySelectorAll((mine ? '#rowMine' : '#rowEnemy') + ' .board-card[data-uid]')];
const sideCards = side=> rowCards(isMine(side));
const sideHas = (side, key, env)=> sideCards(side).some(c=> env.fxOf(c.getAttribute('data-defid'))[key]);
const facing = (el, side)=>{ const a = centre(tileOf(el)); let best = null, d0 = Infinity;
  rowCards(!isMine(side)).forEach(c=>{ const d = Math.abs(centre(tileOf(c)).x - a.x); if(d < d0){ d0 = d; best = c; } });
  return best && d0 < a.w*.6 ? best : null; };
const MEMO = new WeakMap();
const memo = m=>{ const k = m || M; let s = MEMO.get(k); if(!s){ s = {mom:new Map(), rend:new Map(), tok:new Map()}; MEMO.set(k, s); } return s; };
function vfx2Event(ev, env, o){
  const T = ev.type, el = env.el, K = ev.kind, now = (name, fn)=> tick(()=>{ snd(name); fn(); });
  if(T === 'hit'){ const af = env.fxOf(ev.attDefId);
    if(af.hunter && (ev.dmg || 0) > 0 && !ev.source && env.once('fxv-cull' + ev.attUid)){ let on = false;
      try{ const b = typeof ui14HitBonus === 'function' ? ui14HitBonus(ev) : null, R = env.match && env.match.replayCards, a = R && R[ev.attUid], d = R && R[ev.targetUid];
        on = b ? b.kind === 'hunter' : ((af.hunterVs || af.hunter.vs) === 'weaker' && !!(a && d && d.hp > 0 && (d.atk || 0) < (a.atk || 0))); }catch(e){}
      const t = on ? el(ev.targetUid) : null; if(t) env.at(env.hitAtMs(ev) + 200, ()=>{ if(t.isConnected){ snd('cullRake'); M.cullClaw(t, o); } }); }
    return; }
  if(T === 'gash'){ const t = el(ev.targetUid); if(t) now('gashRip', ()=> M.gashBleed(t, o)); return; }
  if(T === 'overwhelmHQ'){ const c = hq(ev.targetSide), a = el(ev.attUid); if(c) now('stampRumble', ()=> M.stampedeRun(a, c, o)); return; }
  if(T === 'decayTick'){ const t = el(ev.uid); if(t && env.once('fxv-decay' + ev.uid)) now('rotCreep', ()=> M.decayRot(t, o)); return; }
  if(T === 'play'){ const f = env.fxOf(ev.defId);
    if(f.intimidate) env.at(260, ()=>{ const s = el(ev.uid); if(s && s.isConnected){ snd('glareGrowl'); M.intimidateGlare(s, facing(s, ev.side), o); } });
    if(f.packLeader) env.at(300, ()=>{ const s = el(ev.uid); if(s && s.isConnected){ snd('howlRing'); M.packHowlRings(s, sideCards(ev.side).filter(c=> c !== s && env.fxOf(c.getAttribute('data-defid')).pack), o); } });
    return; }
  if(T === 'spawn' && M.owns(ev)){ const uids = (ev.uids || (ev.placements || []).map(p=> p.uid)).slice(0, 4); if(uids.length) env.at(120, ()=> snd('broodPop'));
    uids.forEach((u, i)=> env.at(120 + i*60, ()=>{ const t = el(u); if(t && t.isConnected) M.broodBurst(t, o); })); return; }
  if(T === 'arrow' && ev.targetUid != null && sideHas(ev.side, 'fletcher', env) && env.once('fxv-fletch' + ev.uid)){ const t = el(ev.targetUid);
    if(t) env.at(env.hitAtMs(ev), ()=>{ if(t.isConnected){ snd('quillGlint'); M.fletcherGlint(t, o); } }); return; }
  if(T === 'heal' && (ev.amount || 0) > 0 && ev.targetUid != null){ const t = el(ev.targetUid); if(!t) return;
    if(ev.cause === 'repair') now('hammerTink', ()=> M.repairSparks(t, o));
    else if(sideHas(ev.side, 'herbalist', env) && env.once('fxv-herb' + ev.targetUid)) now('leafSwirl', ()=> M.herbLeaves(t, o));
    return; }
  if(T === 'rebuild' && ev.repair && (ev.amount || 0) > 0){ const c = hq(ev.side); if(c) now('hammerTink', ()=> M.repairSparks(c, o)); return; }
  if(T === 'triggerFired' && ev.hook === 'onAttacked'){ hookNow(TRIG_SND.onAttacked); return; }
  if(T === 'triggerFired' && TRIG[ev.hook]){ const t = el(ev.uid); if(!t) return;
    if(ev.hook === 'onDeath' && ev.action === 'rend' && env.fxOf(ev.defId).rendAround){ const c0 = centre(tileOf(t)); if(c0.w){ memo(env.match).rend.set(String(ev.uid), c0); env.at(240, ()=>{ snd('rendBurst'); M.rendAround(c0, o); }); } }
    now(TRIG[ev.hook], ()=> M.trigLook(t, ev.hook, o)); return; }
  if(T === 'triggerFired' && ev.hook === 'onAnyDeath' && (f => f.harbinger || (f.carrion && f.carrionDo && f.carrionDo.do === 'buff'))(env.fxOf(ev.defId))){ const t = el(ev.uid); if(t && env.once('fxv-harb' + ev.uid)) now('crowCaw', ()=> M.harbingerFeathers(t, o)); return; }
  if(T !== 'statusFx') return;
  const t = el(ev.targetUid);
  if(K === 'pulverise' && t) now('plateShatter', ()=> M.pulveriseShatter(t, o));
  else if(K === 'constrict' && t) now('coilSqueeze', ()=> M.constrictCoil(t, o));
  else if(K === 'webbed' && t) now('webSpin', ()=> M.webNet(t, o));
  else if(K === 'exploit' && t) now('lockOn', ()=> M.exploitLock(t, o));
  else if(K === 'brittle' && t) now('iceCrack', ()=> M.embrittleCrack(t, o));
  else if(K === 'carrion' && t) now('peck', ()=> M.carrionPeck(t, o));
  else if(K === 'wetChain'){ const f = el(ev.fromUid); if(f) now('wetZap', ()=> M.shockHop(f, (ev.uids || []).map(u=> el(u)), o)); }
  else if(K === 'warningColours') now('warnPulse', ()=> M.warningPulse(el(ev.attUid), (ev.uids || []).map(u=> el(u)), o));
  else if(K === 'rend' && t && memo(env.match).rend.has(String(ev.attUid))) env.at(380, ()=>{ if(t.isConnected) M.rendMark(t, o); });
  else if(K === 'stateSkill' && ev.name === 'carnage' && ev.on){ const a = el(ev.attUid); if(a) now('moonPulse', ()=> M.carnageMoon(a, o)); }
  else if(K === 'momentum'){ const a = el(ev.attUid), mm = memo(env.match).mom, k = String(ev.attUid), n = (mm.get(k) || 0) + 1; mm.set(k, n);
    if(a) now('flameUp', ()=> M.momentumFlame(a, Object.assign({stacks:n}, o))); }
}
function vfx3Event(ev, env, o){
  const T = ev.type, el = env.el, d = env.defs || defsNow();
  if((T === 'hit' || T === 'hitHQ') && siegeHit(ev, d)){ const castle = T === 'hitHQ' ? hq(ev.targetSide) : null, t = castle || el(ev.targetUid), a = el(ev.attUid);
    if(t && env.once('fxv-siege' + ev.attUid + ':' + (castle ? 'hq' : ev.targetUid))) env.at(Math.max(0, env.hitAtMs(ev) - 110), ()=>{ if(!t.isConnected) return;
      const below = a && a.isConnected ? centre(tileOf(a)).y > centre(tileOf(t)).y : ev.targetSide === 'B';
      if(!castle) snd('siegeTone');   M.siegeBatter(t, Object.assign({fromBelow:below}, o)); }); }
  if(T === 'hit' && keenHit(ev, d, env.match) && env.once('fxv-keen' + ev.attUid)){ const a = el(ev.attUid), t = el(ev.targetUid);
    if(t) env.at(Math.max(0, env.hitAtMs(ev) - 200), ()=>{ if(t.isConnected){ snd('sniff'); M.keenSniff(a, t, o); } }); }
  if(T === 'spawn' && ev.kind === 'bulwark') (ev.uids || []).slice(0, 4).forEach((u, i)=> env.at(160 + i*80, ()=>{ const w = el(u); if(w && w.isConnected) M.bulwarkPalisade(w, o); }));
  if(T === 'statusFx' && ev.kind === 'stateSkill' && ev.on && COUNT[ev.name]){ const t = el(ev.targetUid);
    if(t) tick(()=>{ const n = ev.name === 'plenty' ? 4 : Math.min(10, boardCards().length); snd('countTick', n); M.countUp(t, Object.assign({kind:ev.name, n}, o)); }); }
}
function loneSync(root, env){ const m = env.match; if(!m || !root || !root.querySelectorAll) return; const s = memo(m), seen = s.lone || (s.lone = new Map()), ups = [];
  (root.matches && root.matches('.board-card[data-uid]') ? [root] : [...root.querySelectorAll('.board-card[data-uid]')]).forEach(card=>{ const lw = env.fxOf(card.getAttribute('data-defid')).loneWolf; if(!lw) return;
    const uid = card.getAttribute('data-uid'), live = typeof eqLiveUnit === 'function' ? (eqLiveUnit(m, Number(uid)) || eqLiveUnit(m, uid)) : null, rc = (m.resolving && m.replayCards && m.replayCards[uid]) || live || (m.replayCards && m.replayCards[uid]);
    if(!rc) return; const a = Math.max(1, Number(Array.isArray(lw) ? lw[0] : lw) || 1), v = Math.round((rc.packBonus || 0)/a), was = seen.get(uid); seen.set(uid, v); if(v > (was || 0)) ups.push([card, v]); });
  if(ups.length) later(()=> ups.slice(0, 3).forEach(([c, n])=>{ if(c.isConnected){ snd('countTick', n); M.countUp(c, {kind:'loneWolf', n, level:env.level}); } }), 0); }
function vfx4Event(ev, env, o){
  const T = ev.type; if(T !== 'bossGimmick' && T !== 'play') return; const m = env.match, node = fightNode(m), fam = M.bossFamily(node); if(!fam) return;
  if(T === 'bossGimmick'){ const t = ev.hq ? (ev.shield ? hq(ev.side) : null) : env.el(ev.uid); if(t) tick(()=> M.bossAct(fam, t, o)); return; }
  const n = node || {}, lead = (n.leaders || []).concat(n.showcase || []);
  if(isMine(ev.side) || (n.rules && n.rules.bossGimmick) || !lead.includes(ev.defId)) return;
  const s = memo(m), seen = s.lead || (s.lead = new Set()); if(seen.has(ev.uid)) return; seen.add(ev.uid);
  env.at(300, ()=>{ const t = env.el(ev.uid); if(t && t.isConnected) M.bossAct(fam, t, o); });
}
Object.assign(SPRITES, {
  clock:   {pal:{o:'#3a2a18', f:'#fff6dc'}, rows:['.ooooo.', 'offfffo', 'offfffo', 'offfffo', 'offfffo', 'offfffo', '.ooooo.']},
  hand:    {pal:{r:'#e0301e'}, rows:['r', 'r', 'r', 'r', '.', '.', '.']},
  chev:    {pal:{y:'#ffe066', o:'#c27a12'}, rows:['y..y..', '.y..y.', '..y..y', '.y..y.', 'y..y..']},
  zz:      {pal:{b:'#9ad0ff'}, rows:['bbb', '..b', '.b.', 'b..', 'bbb']},
  cardBk:  {pal:{o:'#2a1a4a', b:'#5a3a8a', l:'#b39ae0'}, rows:['ooooo', 'obbbo', 'oblbo', 'obbbo', 'oblbo', 'obbbo', 'ooooo']},
  chain:   {pal:{g:'#c4cddd', d:'#4d5460'}, rows:['.gg.', 'g..d', 'g..d', 'g..d', '.dd.']},
});
Object.assign(CUES, {
  cardFlick(P){ P.fnoise(0.1, 0.05, {type:'highpass', freq:3200, freqEnd:5200, attack:0.005}); P.sweep(500, 900, 0.08, 'triangle', 0.02, 0.06); },
  clockDrag(P){ [0, 0.15, 0.34].forEach(d=> P.tone(620, 0.04, 'square', 0.02, d)); P.sweep(300, 170, 0.35, 'sine', 0.03, 0.1); },
  clockRewind(P){ for(let i = 0; i < 6; i++) P.tone(1700 - i*130, 0.02, 'square', 0.016, i*0.04); P.tone(990, 0.1, 'sine', 0.03, 0.26); },
  shimmerBounce(P){ [1760, 2349, 2960].forEach((f, i)=> P.tone(f, 0.12, 'sine', 0.02, i*0.05)); P.fnoise(0.12, 0.03, {type:'highpass', freq:5200, attack:0.01}); },
  blastBoom(P){ P.fnoise(0.3, 0.12, {type:'lowpass', freq:1800, freqEnd:200, attack:0.002}); P.sweep(140, 45, 0.3, 'sine', 0.12); P.tone(2400, 0.04, 'square', 0.03); },
  burrowScratch(P){ [0, 0.07, 0.14, 0.21].forEach(d=> P.fnoise(0.05, 0.05, {type:'bandpass', freq:900, q:2, attack:0.002, delay:d})); P.sweep(240, 140, 0.18, 'sawtooth', 0.015, 0.22); },
  armourSplit(P){ P.tone(260, 0.06, 'square', 0.04); P.fnoise(0.14, 0.09, {type:'highpass', freq:2600, attack:0.001, delay:0.05, crackle:0.06}); P.tone(1500, 0.08, 'triangle', 0.02, 0.08); },
  hardenClang(P){ P.tone(520, 0.2, 'triangle', 0.05); P.tone(780, 0.24, 'sine', 0.03, 0.01); P.fnoise(0.06, 0.05, {type:'highpass', freq:3500, attack:0.001}); },
  emboldenRise(P){ P.sweep(260, 520, 0.22, 'sawtooth', 0.03); P.sweep(390, 780, 0.22, 'triangle', 0.02, 0.04); P.tone(1040, 0.12, 'sine', 0.03, 0.22); },
  sparkZap(P){ P.fnoise(0.06, 0.08, {type:'highpass', freq:3800, attack:0.001}); P.tone(1900, 0.05, 'square', 0.025); P.tone(1200, 0.07, 'triangle', 0.02, 0.03); },
  chainClank(P){ P.tone(180, 0.1, 'square', 0.05); [0.05, 0.1, 0.17].forEach((d, i)=> P.tone(1900 + i*260, 0.03, 'square', 0.02, d)); P.fnoise(0.12, 0.06, {type:'bandpass', freq:2400, q:2, attack:0.001, delay:0.04}); },
  exileWhoosh(P){ P.sweep(900, 200, 0.35, 'sine', 0.035); P.fnoise(0.35, 0.04, {type:'bandpass', freq:1800, freqEnd:400, q:1.4, attack:0.04}); },
  echoGather(P){ [0, 0.08, 0.16].forEach((d, i)=> P.sweep(300 + i*90, 560 + i*140, 0.2, 'sine', 0.02, d)); P.tone(1320, 0.2, 'sine', 0.03, 0.34); },
  seedPop(P){ P.sweep(400, 1000, 0.07, 'sine', 0.03); P.fnoise(0.1, 0.04, {type:'bandpass', freq:1800, q:1.4, attack:0.002, delay:0.05}); P.tone(1320, 0.1, 'sine', 0.025, 0.12); },
  hopPlip(P){ [0, 0.1, 0.2].forEach((d, i)=> P.sweep(700 + i*80, 1200 + i*80, 0.05, 'sine', 0.025, d)); },
  heatKindle(P){ P.fnoise(0.3, 0.06, {type:'bandpass', freq:500, freqEnd:2000, q:0.8, attack:0.04, crackle:0.05}); P.sweep(200, 420, 0.3, 'triangle', 0.02); },
  boneKnit(P){ [0, 0.08, 0.16].forEach(d=> P.fnoise(0.03, 0.06, {type:'bandpass', freq:1500, q:3, attack:0.001, delay:d})); P.tone(880, 0.12, 'sine', 0.03, 0.26); },
  featherSnap(P){ P.fnoise(0.08, 0.05, {type:'highpass', freq:4200, attack:0.001}); P.sweep(1800, 900, 0.12, 'triangle', 0.02, 0.02); },
});
M.CUES = Object.keys(CUES);
const L6 = (el, o, fn)=>{ const c = begin(el); if(!c) return NONE(); return all(fn(c, pxFor(c.w) + 1, speedOf(o), lowOf(o), o).filter(Boolean)); };
const swell = (x, y, px, sp, s1, ms, delay)=> fly('arc', x, y, px, [{transform:'scale(.4)', opacity:0}, {transform:'scale(.7)', opacity:1, offset:.2}, {transform:`scale(${s1})`, opacity:0}], ms/sp, {ease:steps(6), delay:(delay || 0)/sp});
const popAt = (name, x, y, px, sp, ms, up, delay, s0)=> fly(name, x, y, px, POP(s0, up), ms/sp, {ease:steps(5), delay:(delay || 0)/sp});
const clockOn = (c, px, sp, turns, ms)=>{ const y = c.y - c.h*.4;
  return [popAt('clock', c.x, y, px, sp, ms, -3, 0, .4), fly('hand', c.x, y, px, [{transform:'rotate(0deg) scale(.4)', opacity:0}, {transform:'rotate(0deg) scale(1)', opacity:1, offset:.15},
    {transform:`rotate(${turns*360}deg) scale(1)`, opacity:1, offset:.85}, {transform:`rotate(${turns*360}deg) scale(1)`, opacity:0}], ms/sp, {ease:steps(12)})]; };
const burst = (c, px, sp, names, n, R, ms, delay, x, y)=> Array.from({length:n}, (_, i)=>{ const a = -Math.PI/2 + (i - (n - 1)/2)*(Math.PI*1.3/Math.max(1, n - 1)), r = R*(.75 + (i % 3)*.15);
  return fly(names[i % names.length], x == null ? c.x : x, y == null ? c.y : y, px - 1, [{transform:'translate(0,0) scale(.5)', opacity:0}, {transform:'translate(0,0) scale(1)', opacity:1, offset:.15},
    {transform:`translate(${(Math.cos(a)*r).toFixed(1)}px, ${(Math.sin(a)*r).toFixed(1)}px) scale(.7)`, opacity:0}], ms/sp, {ease:steps(6), delay:((delay || 0) + i*15)/sp}); });
M.slowClock = (el, o)=> L6(el, o, (c, px, sp, lo)=> clockOn(c, px, sp, .3, 480).concat(lo ? [] : [fly('zz', c.x + c.w*.25, c.y - c.h*.3, px - 1, [{transform:'translateY(0) scale(.5)', opacity:0}, {transform:'translateY(-4px) scale(1)', opacity:1, offset:.4}, {transform:`translateY(${(-c.h*.22).toFixed(0)}px) scale(1)`, opacity:0}], 480/sp, {ease:steps(6)})]));
M.prepareClock = (el, o)=> L6(el, o, (c, px, sp, lo)=> clockOn(c, px, sp, -1.5, 440).concat([popAt('minus1', c.x + c.w*.3, c.y - c.h*.4, px, sp, 360, -5, 120, .3)]));
M.drawFlick = function(deck, hand, o){ o = o || {}; const a = begin(deck), r = hand && hand.getBoundingClientRect && hand.getBoundingClientRect(); if(!a || !r || !r.width) return NONE();
  const px = pxFor(a.w), sp = speedOf(o), dx = r.left + Math.min(r.width*.3, 60) - a.x, dy = r.top + r.height*.5 - a.y, T = (x, y, rot, s)=> `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px) rotate(${rot}deg) scale(${s})`;
  const ps = [fly('cardBk', a.x, a.y, px, [{transform:T(0, 0, 0, .6), opacity:0}, {transform:T(dx*.15, dy*.15 - 14, -12, 1), opacity:1, offset:.2}, {transform:T(dx*.7, dy*.7 - 10, 160, 1), opacity:1, offset:.7}, {transform:T(dx, dy, 180, .8), opacity:0}], 360/sp, {ease:steps(8)})];
  if(!lowOf(o)) ps.push(popAt('glint', a.x + dx, a.y + dy, px, sp, 240, 0, 260, .3)); return all(ps); };
M.immunityShimmer = (el, o)=> L6(el, o, (c, px, sp, lo)=> [swell(c.x, c.y, px, sp, 2.2, 380), popAt('shield', c.x, c.y, px, sp, 400, -4, 0, .5)].concat(lo ? [] : [-1, 0, 1].map((k, i)=> fly('spore', c.x + k*c.w*.2, c.y, px, [{transform:'translate(0,0)', opacity:0}, {transform:'translate(0,0)', opacity:1, offset:.2}, {transform:`translate(${k*c.w*.55}px, ${(-c.h*.35).toFixed(0)}px)`, opacity:0}], 340/sp, {ease:steps(6), delay:(100 + i*30)/sp}))));
M.detonateBlast = (el, o)=> L6(el, o, (c, px, sp, lo)=>{ nudge(el, [{translate:'0 0'}, {translate:'4px -3px', offset:.25}, {translate:'-3px 2px', offset:.55}, {translate:'0 0'}], 280/sp, 60/sp);
  return [popAt('flash', c.x, c.y, px + 1, sp, 300, 0, 0, .4), popAt('flame', c.x, c.y, px + 1, sp, 420, -6, 40, .4)].concat(lo ? [] : burst(c, px, sp, ['chip', 'rot', 'spark'], 6, c.w*.55, 380, 60)); });
M.parasiteBurrow = (el, o)=> L6(el, o, (c, px, sp, lo)=> [fly('grub', c.x, c.y - c.h*.55, px + 1, [{transform:'translateY(0) scale(1)', opacity:0}, {transform:'translateY(0) scale(1)', opacity:1, offset:.15}, {transform:`translateY(${(c.h*.5).toFixed(0)}px) scale(1)`, opacity:1, offset:.6}, {transform:`translateY(${(c.h*.55).toFixed(0)}px) scale(.2)`, opacity:0}], 380/sp, {ease:steps(7)}),
  popAt('rot', c.x, c.y, px + 1, sp, 340, 0, 220, .3)].concat(lo ? [] : [-1, 1].map((k, i)=> fly('dust', c.x + k*c.w*.15, c.y, px, [{transform:'scale(.5)', opacity:0}, {transform:'scale(.8)', opacity:.9, offset:.2}, {transform:`translate(${k*14}px, -6px) scale(1.4)`, opacity:0}], 300/sp, {ease:steps(4), delay:(200 + i*30)/sp}))));
M.crackSplit = (el, o)=> L6(el, o, (c, px, sp, lo)=> [fly('crack', c.x, c.y, px + 1, [{transform:'scale(.2)', opacity:0}, {transform:'scale(1)', opacity:1, offset:.3}, {transform:'scale(1.1)', opacity:1, offset:.7}, {transform:'scale(1.1)', opacity:0}], 380/sp, {ease:steps(5)})]
  .concat(lo ? [] : [-1, 1].map((k, i)=> fly('shard', c.x + k*px*2, c.y, px + 1, [{transform:'translate(0,0) rotate(0deg)', opacity:0}, {transform:'translate(0,0) rotate(0deg)', opacity:1, offset:.3}, {transform:`translate(${k*c.w*.3}px, ${(c.h*.18).toFixed(0)}px) rotate(${k*70}deg)`, opacity:0}], 340/sp, {ease:steps(5), delay:120/sp}))));
const glow = (el, o, name, sparks)=> L6(el, o, (c, px, sp, lo)=> [swell(c.x, c.y, px, sp, 2, 360), popAt(name, c.x, c.y, px + 1, sp, 400, -6, 0, .4)].concat(lo ? [] : burst(c, px, sp, sparks, 4, c.w*.45, 340, 80, c.x, c.y)));
M.hardenGlow = (el, o)=> glow(el, o, 'shield', ['glint']);
M.emboldenGlow = (el, o)=> glow(el, o, 'sword', ['spark']);
M.packHowlWave = (el, o)=> L6(el, o, (c, px, sp, lo)=> [0, 1, 2].slice(0, lo ? 1 : 3).map(i=> swell(c.x, c.y - c.h*.3, px, sp, 2 + i*.5, 340, i*90)).concat([popAt('wolf', c.x, c.y - c.h*.1, px, sp, 400, -4, 60, .4)]));
M.damageSpark = (el, o)=> L6(el, o, (c, px, sp, lo)=> [popAt('flash', c.x, c.y, px, sp, 220, 0, 0, .3), popAt('spark', c.x, c.y, px + 1, sp, 300, 0, 40, .4)].concat(lo ? [] : burst(c, px, sp, ['spark'], 4, c.w*.4, 260, 40)));
M.anchorClank = (el, o)=> L6(el, o, (c, px, sp, lo)=> { nudge(el, [{translate:'0 0'}, {translate:'0 4px', offset:.3}, {translate:'0 -1px', offset:.6}, {translate:'0 0'}], 260/sp, 150/sp);
  return [-1, 1].slice(0, lo ? 1 : 2).map((k, i)=> fly('chain', c.x + k*c.w*.18, c.y, px + 1, [{transform:`translateY(${(-c.h*.7).toFixed(0)}px)`, opacity:0}, {transform:`translateY(${(-c.h*.3).toFixed(0)}px)`, opacity:1, offset:.25}, {transform:'translateY(2px)', opacity:1, offset:.5}, {transform:'translateY(0)', opacity:1, offset:.8}, {transform:'translateY(0)', opacity:0}], 420/sp, {ease:steps(7), delay:(i*60)/sp}))
    .concat([popAt('flash', c.x, c.y, px, sp, 200, 0, 170, .3)]); });
M.exilePuff = (el, o)=> L6(el, o, (c, px, sp, lo)=> [fly('ring', c.x, c.y, px, [{transform:'scale(1.4)', opacity:0}, {transform:'scale(1.2)', opacity:1, offset:.2}, {transform:'scale(.1)', opacity:0}], 440/sp, {ease:steps(7)})].concat(burst(c, px, sp, ['wisp'], lo ? 2 : 5, c.h*.5, 440, 0)));
M.rememberEcho = (el, o)=> L6(el, o, (c, px, sp, lo)=> [0, 1, 2, 3].slice(0, lo ? 2 : 4).map(i=>{ const a = i*Math.PI/2 + .6, R = c.w*.8; return fly('orb', c.x + Math.cos(a)*R, c.y + Math.sin(a)*R*.8, px, [{transform:'translate(0,0) scale(.6)', opacity:0}, {transform:'translate(0,0) scale(1)', opacity:1, offset:.2}, {transform:`translate(${(-Math.cos(a)*R).toFixed(0)}px, ${(-Math.sin(a)*R*.8).toFixed(0)}px) scale(.4)`, opacity:0}], 360/sp, {ease:steps(7), delay:(i*40)/sp}); })
  .concat([popAt('glint', c.x, c.y, px + 1, sp, 300, 0, 320, .3)]));
M.bloomSeed = (el, o)=> L6(el, o, (c, px, sp, lo)=> [popAt('plus', c.x, c.y, px, sp, 400, -6, 0, .3)].concat(burst(c, px, sp, ['leaf'], lo ? 2 : 5, c.w*.5, 380, 40)));
M.proliferateHop = function(from, to, o){ o = o || {}; const a = begin(from), b = begin(to); if(!b) return NONE(); const px = pxFor(b.w) + 1, sp = speedOf(o), ps = [];
  if(a) for(let i = 0; i < (lowOf(o) ? 1 : 3); i++){ const dx = b.x - a.x, dy = b.y - a.y;
    ps.push(fly('drop', a.x, a.y, px, [{transform:'translate(0,0)', opacity:0}, {transform:`translate(${(dx*.5).toFixed(0)}px, ${(dy*.5 - 26).toFixed(0)}px)`, opacity:1, offset:.45}, {transform:`translate(${dx.toFixed(0)}px, ${dy.toFixed(0)}px)`, opacity:1, offset:.9}, {transform:`translate(${dx.toFixed(0)}px, ${dy.toFixed(0)}px)`, opacity:0}], 360/sp, {ease:steps(8), delay:(i*70)/sp})); }
  ps.push(popAt('rot', b.x, b.y, px, sp, 320, 0, a ? 280 : 0, .3)); return all(ps); };
M.heatFlare = (el, o)=> L6(el, o, (c, px, sp, lo)=> [popAt('flame', c.x, c.y - c.h*.1, px + 1, sp, 440, -8, 0, .4)].concat(lo ? [] : burst(c, px, sp, ['ember', 'spark'], 5, c.h*.5, 400, 60)));
M.undeadMend = (el, o)=> L6(el, o, (c, px, sp, lo)=> [-1, 0, 1].slice(0, lo ? 1 : 3).map((k, i)=> fly('bone', c.x + k*c.w*.4, c.y + (k ? c.h*.2 : -c.h*.3), px, [{transform:`translate(${k*10}px, -8px) rotate(${k*40}deg) scale(.6)`, opacity:0}, {transform:`translate(${k*6}px, -4px) rotate(${k*20}deg) scale(1)`, opacity:1, offset:.25}, {transform:'translate(0,0) rotate(0deg) scale(1)', opacity:1, offset:.7}, {transform:'translate(0,0) scale(1)', opacity:0}], 360/sp, {ease:steps(6), delay:(i*60)/sp}))
  .concat([popAt('plus', c.x, c.y, px, sp, 300, -5, 250, .3)]));
M.dogfighterClip = (el, o)=> L6(el, o, (c, px, sp, lo)=> [popAt('glint', c.x, c.y, px + 1, sp, 260, 0, 0, .3)].concat(burst(c, px, sp, ['feather'], lo ? 2 : 5, c.w*.55, 400, 30)));
function vfx6Event(ev, env, o){
  const T = ev.type, el = env.el, fx = env.fxOf, K = ev.kind, s = memo(env.match), now = (name, fn)=> tick(()=>{ snd(name); fn(); });
  if(T !== 'draw' && T !== 'triggerFired') s.drawSide = null;
  if(T === 'hit' && ev.attUid != null && !ev.source){ const af = fx(ev.attDefId), a = el(ev.attUid);
    if(a && af.slow && env.once('fxv-slow' + ev.attUid)) now('clockDrag', ()=> M.slowClock(a, o));
    if(af.dogfighter && fx(ev.targetDefId).flying && (ev.dmg || 0) > 0 && env.once('fxv-dog' + ev.attUid)){ const t = el(ev.targetUid); if(t) env.at(env.hitAtMs(ev), ()=>{ if(t.isConnected){ snd('featherSnap'); M.dogfighterClip(t, o); } }); }
    if(s.dmgUid === ev.attUid){ s.dmgUid = null; const t = el(ev.targetUid); if(t) env.at(env.hitAtMs(ev), ()=>{ if(t.isConnected){ snd('sparkZap'); M.damageSpark(t, o); } }); }
    return; }
  if(T === 'triggerFired'){ const a = ev.action;
    s.dmgUid = a === 'damage' ? ev.uid : null; s.drawSide = a === 'drawCard' ? ev.side : null;
    if(a === 'exile' && ev.self && ev.hook === 'onDeath'){ const t = el(ev.uid); if(t) now('exileWhoosh', ()=> M.exilePuff(t, o)); }
    if(ev.hook === 'onAllyPlayed' && fx(ev.defId).packHowl && env.once('fxv-howl' + ev.uid)){ const t = el(ev.uid); if(t) now('howlRing', ()=> M.packHowlWave(t, o)); }
    return; }
  if(T === 'draw'){ if(s.drawSide !== ev.side || !isMine(ev.side) || !env.once('fxv-draw' + ev.uid)) return;
    const deck = document.getElementById('deckWidgetBottom'), hand = document.getElementById('handStrip'); if(deck && hand) now('cardFlick', ()=> M.drawFlick(deck, hand, o)); return; }
  if(T === 'anchorHold' && env.once('fxv-anchor' + ev.uid)){ const t = el(ev.uid); if(t) now('chainClank', ()=> M.anchorClank(t, o)); return; }
  if(T === 'shieldSoak' && ev.crack){ const t = el(ev.uid); if(t && env.once('fxv-crack' + ev.uid)) env.at(env.hitAtMs(ev), ()=>{ if(t.isConnected){ snd('armourSplit'); M.crackSplit(t, o); } }); return; }
  if(T === 'parasiteAttach'){ const t = el(ev.targetUid); if(t) env.at(200, ()=>{ if(t.isConnected){ snd('burrowScratch'); M.parasiteBurrow(t, o); } }); return; }
  if(T === 'remember' && ev.uid != null){ env.at(350, ()=>{ const t = el(ev.uid); if(t && t.isConnected){ snd('echoGather'); M.rememberEcho(t, o); } }); return; }
  if(T === 'bloom' && !ev.failed && ev.copyUid != null && !ev.parasite){ env.at(260, ()=>{ const t = el(ev.copyUid); if(t && t.isConnected){ snd('seedPop'); M.bloomSeed(t, o); } }); return; }
  if(T === 'undeadHeal' && env.once('fxv-undead' + ev.uid)){ const t = el(ev.uid); if(t) now('boneKnit', ()=> M.undeadMend(t, o)); return; }
  if(T !== 'statusFx') return;
  const t = el(ev.targetUid);
  if(K === 'eng36Resist' && ev.immune && t && fx(ev.targetDefId).immunity && env.once('fxv-imm' + ev.targetUid)) now('shimmerBounce', ()=> M.immunityShimmer(t, o));
  else if(K === 'detonate' && t) now('blastBoom', ()=> M.detonateBlast(t, o));
  else if(K === 'harden' && t) now('hardenClang', ()=> M.hardenGlow(t, o));
  else if(K === 'embolden' && t) now('emboldenRise', ()=> M.emboldenGlow(t, o));
  else if(K === 'prepare' && t) now('clockRewind', ()=> M.prepareClock(t, o));
  else if(K === 'proliferate' && t) now('hopPlip', ()=> M.proliferateHop(el(ev.fromUid), t, o));
  else if(K === 'stateSkill' && ev.name === 'heat' && ev.on){ const a = el(ev.attUid); if(a && env.once('fxv-heat' + ev.attUid)) now('heatKindle', ()=> M.heatFlare(a, o)); }
}
Object.assign(SPRITES, {
  sun:     {pal:{y:'#ffe066', o:'#f5a623', w:'#fff8d0'}, rows:['...y...', '.y.y.y.', '..ooo..', 'yyowoyy', '..ooo..', '.y.y.y.', '...y...']},
  seqMote: {pal:{v:'#c79bff', w:'#ffffff', d:'#6b3fb0'}, rows:['.vv.', 'vwwv', 'vwwv', '.dd.']},
  glintG:  {pal:{w:'#fff6d0', y:'#ffc23a'}, rows:['.y.', 'ywy', '.y.']},
  moonS:   {pal:{w:'#f4f7ff', s:'#b9c6e4'}, rows:['.ww.', 'ws..', 'ws..', 'ws..', '.ww.']},
});
const outlined = (s, ink)=>{ const W = s.rows[0].length + 2, H = s.rows.length + 2, at = (x, y)=> (s.rows[y - 1] || '')[x - 1] || '.', on = (x, y)=> s.pal[at(x, y)] != null;
  const rows = Array.from({length:H}, (_, y)=> Array.from({length:W}, (_, x)=> on(x, y) ? at(x, y) : [[-1, 0], [1, 0], [0, -1], [0, 1]].some(([dx, dy])=> on(x + dx, y + dy)) ? 'K' : '.').join(''));
  return {pal:Object.assign({K:ink || '#1a1208'}, s.pal), rows}; };
SPRITES.halfK = outlined({pal:{w:'#ffffff', g:'#d8d2c4'}, rows:['w....w.', 'w...w..', 'w..w...', '..w.ww.', '.w....g', 'w....g.', '....www']});
SPRITES.sunK = outlined(SPRITES.sun, '#5a3a00');
SPRITES.seqMoteK = outlined(SPRITES.seqMote, '#2a1050');
SPRITES.ringS = {pal:{w:'#ffffff', y:'#9fb0d8'}, rows:SPRITES.ring.rows};
SPRITES.ringT = {pal:{w:'#d8fff6', y:'#2fb8a0'}, rows:SPRITES.ring.rows};
SPRITES.ringV = {pal:{w:'#efe0ff', y:'#7a3fc4'}, rows:SPRITES.ring.rows};
Object.assign(CUES, {
  crownTaDa(P){ [784, 1047, 1568].forEach((f, i)=> P.tone(f, i < 2 ? 0.07 : 0.2, 'triangle', 0.03, i*0.08)); P.fnoise(0.18, 0.025, {type:'highpass', freq:5200, attack:0.02, delay:0.16}); },
  featherHalf(P){ P.sweep(880, 440, 0.16, 'sine', 0.035); P.fnoise(0.12, 0.03, {type:'lowpass', freq:1600, freqEnd:500, attack:0.01}); },
  sunBlink(P){ P.tone(2093, 0.05, 'sine', 0.03); P.tone(2093, 0.05, 'sine', 0.025, 0.11); P.sweep(400, 260, 0.14, 'triangle', 0.025, 0.2); },
  stormHum(P){ P.sweep(90, 140, 0.4, 'sawtooth', 0.02); P.fnoise(0.3, 0.04, {type:'bandpass', freq:2400, q:2, attack:0.02, crackle:0.06}); P.tone(1760, 0.06, 'square', 0.015, 0.3); },
  moonChime(P){ [1319, 1760, 2637].forEach((f, i)=> P.tone(f, 0.3, 'sine', 0.022, i*0.09)); P.sweep(330, 495, 0.4, 'sine', 0.02); },
  meldPlink(P){ [0, 0.12].forEach((d, i)=> P.sweep(500 + i*200, 1000 + i*300, 0.06, 'sine', 0.03, d)); P.tone(1500, 0.14, 'sine', 0.025, 0.24); },
  seqSnatch(P){ P.fnoise(0.12, 0.05, {type:'bandpass', freq:1400, freqEnd:3200, q:1.2, attack:0.005}); P.tone(1200, 0.04, 'square', 0.02, 0.1); P.sweep(600, 1100, 0.18, 'triangle', 0.025, 0.2); P.tone(1650, 0.1, 'sine', 0.025, 0.4); },
});
M.CUES = Object.keys(CUES);
const F12 = {
  leader:   {keys:['leader'], c:'#ffd23a', ring:'ring', bit:'glintG', cue:'crownTaDa'},
  feeble:   {keys:['feeble'], c:'#efe9de', ring:'ringS', mark:'halfK', cue:'featherHalf'},
  sunshy:   {keys:['sunshy', '.ab-blindnow'], c:'#ffe066', ring:'ringY', mark:'sunK', cue:'sunBlink'},
  storm:    {keys:['storm', 'stormGrant'], c:'#9fd4ff', ring:'ringB', bit:'zap', cue:'stormHum'},
  moon:     {keys:['fullMoon', 'fullMoonGrant'], c:'#e6ecff', ring:'ringS', bit:'moonS', cue:'moonChime'},
  meld:     {keys:['meld'], c:'#9ff0e0', ring:'ringT', bit:'bubble', cue:'meldPlink'},
  seq:      {keys:['sequestration'], c:'#c79bff', ring:'ringV', cue:'seqSnatch', cueAt:480},
};
M.F12_KINDS = Object.keys(F12);
css('f12', `.fxv-f12-thread{height:2px; border-radius:2px; transform-origin:0 50%; background:linear-gradient(90deg, rgba(159,240,224,0), #9ff0e0 20%, #e8fff9 50%, #9ff0e0 80%, rgba(159,240,224,0)); box-shadow:0 0 6px rgba(159,240,224,.8);}
.fxv-f12-flash{box-shadow:0 0 0 2px var(--f12c), 0 0 10px 3px var(--f12c) !important; background-color:var(--f12c) !important;}`);
const pipOf = (el, kind)=>{ if(!el || !el.querySelector) return null;
  for(const k of F12[kind].keys){ const p = el.querySelector(k[0] === '.' ? k : `[data-sk="${k}"]`); if(p) return p.closest('.abadge') || p; } return null; };
const stripOf = el=> (el && el.querySelector && el.querySelector('.badges:not(.only-bounty)')) || null;
const anchorOf = (el, pip)=>{ const box = pip || stripOf(el), r = (box || tileOf(el)).getBoundingClientRect();
  return box && r.width ? {x:r.left + r.width/2, y:r.top + r.height/2} : {x:r.left + r.width/2, y:r.bottom - r.height*.14}; };
const fly12 = (name, x, y, px, kf, ms, o)=>{ const e = pix(name, x, y, px, o && o.extra); e.classList.add('fxv-f12'); return play(e, kf, ms, o); };
const pop12 = (name, x, y, px, sp, ms, up, delay)=> fly12(name, x, y, px, POP(.4, up), ms/sp, {ease:steps(5), delay:(delay || 0)/sp});
const PIP_ANIM = new WeakMap();
const squash = (pip, sp)=>{ if(!pip || !pip.animate) return; try{ const was = PIP_ANIM.get(pip); if(was) was.cancel();
  PIP_ANIM.set(pip, pip.animate([{scale:'1'}, {scale:'1.6 .7', offset:.22}, {scale:'.8 1.35', offset:.48}, {scale:'1.15 .92', offset:.74}, {scale:'1'}], {duration:440/sp, easing:'cubic-bezier(.5,1.75,.75,1.25)'})); }catch(e){} };
const groundRing = (name, c, px, sp, ms, delay, s1)=>{ s1 = s1 || 2.4;
  return fly12(name, c.x, c.y + c.h*.5, px, [{transform:'scale(.5, .13)', opacity:0}, {transform:'scale(1.3, .34)', opacity:1, offset:.25}, {transform:`scale(${s1}, ${(s1*.26).toFixed(2)})`, opacity:0}], ms/sp, {ease:steps(7), delay:(delay || 0)/sp}); };
const riseBits = (name, c, px, sp, n, ms, delay)=> Array.from({length:n}, (_, i)=> fly12(name, c.x + ((i + .5)/n - .5)*c.w*.8, c.y + c.h*.38, px,
  [{transform:'translateY(0) scale(.5)', opacity:0}, {transform:`translateY(${(-c.h*.2).toFixed(0)}px) scale(1)`, opacity:1, offset:.35}, {transform:`translateY(${(-c.h*.55).toFixed(0)}px) scale(.8)`, opacity:0}], ms/sp, {ease:steps(7), delay:((delay || 0) + i*50)/sp}));
const thread12 = (a, b, sp)=>{ const dx = b.x - a.x, dy = b.y - a.y, ang = (Math.atan2(dy, dx)*180/Math.PI).toFixed(1), e = layer('fxv-box fxv-f12-thread fxv-f12');
  Object.assign(e.style, {left:a.x + 'px', top:(a.y - 1) + 'px', width:Math.hypot(dx, dy).toFixed(0) + 'px'});
  return play(e, [{transform:`rotate(${ang}deg) scaleX(0)`, opacity:1}, {transform:`rotate(${ang}deg) scaleX(1)`, opacity:1, offset:.45}, {transform:`rotate(${ang}deg) scaleX(1)`, opacity:0}], 520/sp, {ease:'ease-out'}); };
M.pipPulse = function(el, kind, o){ o = o || {}; const f = F12[kind], c = begin(el); if(!f || !c) return NONE();
  const pip = pipOf(el, kind), a = anchorOf(el, pip), px = pxFor(c.w), sp = speedOf(o), lo = lowOf(o), my = a.y - Math.max(14, c.h*.22), ps = [];
  squash(pip, sp);
  if(!lo || !f.mark) ps.push(fly12(f.ring, a.x, a.y, Math.max(2, px - 1), [{transform:'scale(.3)', opacity:0}, {transform:'scale(.8)', opacity:1, offset:.25}, {transform:'scale(1.7)', opacity:0}], 380/sp, {ease:steps(6)}));
  const up = Math.max(14, c.h*.2), T = (y, s)=> `translateY(${y.toFixed(0)}px) scale(${s})`;
  if(f.mark === 'sunK') ps.push(fly12('sunK', a.x, my, px + 1, [{transform:T(6, .4), opacity:0}, {transform:T(0, 1.15), opacity:1, offset:.16}, {transform:T(-up*.2, 1), opacity:.15, offset:.32},
    {transform:T(-up*.35, 1), opacity:1, offset:.48}, {transform:T(-up*.5, 1), opacity:.15, offset:.64}, {transform:T(-up*.65, 1), opacity:1, offset:.8}, {transform:T(-up, .9), opacity:0}], 560/sp, {ease:steps(10)}));
  else if(f.mark) ps.push(fly12(f.mark, a.x, my, px + 1, [{transform:T(6, .4), opacity:0}, {transform:T(0, 1.2), opacity:1, offset:.22}, {transform:T(-up*.3, 1), opacity:1, offset:.6}, {transform:T(-up, .9), opacity:0}], 520/sp, {ease:steps(8)}));
  return all(ps); };
M.condBloom = function(el, kind, o){ o = o || {}; const f = F12[kind], c = begin(el); if(!f || !c) return NONE();
  const px = pxFor(c.w), sp = speedOf(o), lo = lowOf(o), ps = [groundRing(f.ring, c, px, sp, 520, 0)];
  squash(pipOf(el, kind), sp);
  if(!lo) ps.push(groundRing(f.ring, c, px, sp, 520, 140, 1.8), ...riseBits(f.bit, c, px, sp, 3, 520, 80));
  if(kind === 'meld') (o.others || []).slice(0, 3).forEach(t=>{ const b = t && t.isConnected && begin(t); if(!b) return;
    ps.push(thread12({x:c.x, y:c.y + c.h*.3}, {x:b.x, y:b.y + b.h*.3}, sp)); squash(pipOf(t, 'meld'), sp); if(!lo) ps.push(pop12('bubble', b.x, b.y + b.h*.3, px, sp, 380, -5, 230)); });
  return all(ps); };
M.leaderCrown = function(el, o){ o = o || {}; const c = begin(el); if(!c) return NONE(); const px = pxFor(c.w), sp = speedOf(o), lo = lowOf(o);
  squash(pipOf(el, 'leader'), sp);
  const ps = [groundRing('ring', c, px, sp, 560, 0, 2.6)];
  if(!lo) ps.push(groundRing('ring', c, px, sp, 560, 150, 1.9), ...riseBits('glintG', c, px, sp, 4, 560, 120));
  if(o.crown) ps.push(pop12('crown', c.x, c.y - c.h*.42, px, sp, 520, -8, 60));
  return all(ps); };
M.seqSnatch = function(thief, target, o){ o = o || {}; const b = begin(target); if(!b) return NONE();
  const a = thief && thief.isConnected ? begin(thief) : null, px = pxFor(b.w), sp = speedOf(o), lo = lowOf(o), n = lo ? 1 : Math.max(1, Math.min(3, o.n || 2));
  const ps = [fly12('paw', b.x, b.y - b.h*.05, px + 2, [{transform:'translateY(-10px) scale(.6)', opacity:0}, {transform:'translateY(0) scale(1.1)', opacity:1, offset:.25}, {transform:'translateY(2px) scale(.9)', opacity:1, offset:.5}, {transform:'translateY(-8px) scale(.7)', opacity:0}], 380/sp, {ease:steps(7)})];
  for(let i = 0; i < n; i++){ const k = (i - (n - 1)/2)*16, dx = a ? a.x - b.x : k, dy = a ? a.y - b.y : -b.h*.6;
    ps.push(fly12('seqMoteK', b.x + k*.5, b.y, px + 1, [{transform:'translate(0,0) scale(.5)', opacity:0}, {transform:'translate(0,-6px) scale(1)', opacity:1, offset:.2},
      {transform:`translate(${(dx*.5 + k).toFixed(0)}px, ${(dy*.5 - 28).toFixed(0)}px)`, opacity:1, offset:.6}, {transform:`translate(${dx.toFixed(0)}px, ${dy.toFixed(0)}px) scale(.8)`, opacity:0}], 420/sp, {ease:steps(9), delay:(150 + i*60)/sp})); }
  if(a){ ps.push(fly12('ringV', a.x, a.y, px, [{transform:'scale(.3)', opacity:0}, {transform:'scale(.9)', opacity:1, offset:.3}, {transform:'scale(1.8)', opacity:0}], 360/sp, {ease:steps(6), delay:(480 + (n - 1)*60)/sp}));
    later(()=>{ if(thief.isConnected) squash(pipOf(thief, 'seq'), sp); }, (480 + (n - 1)*60)/sp); }
  return all(ps); };
M.pipFlash = function(el, kind){ const f = F12[kind]; if(!f || !el) return; const t = pipOf(el, kind) || stripOf(el) || tileOf(el); if(!t || !t.classList) return;
  t.style.setProperty('--f12c', f.c); t.classList.add('fxv-f12-flash'); later(()=>{ t.classList.remove('fxv-f12-flash'); t.style.removeProperty('--f12c'); }, 250); };
const fxLv = ()=>{ try{ return typeof fxLevel === 'function' ? fxLevel() : 'high'; }catch(e){ return 'high'; } };
const curMatch = ()=>{ try{ return typeof matchState !== 'undefined' ? matchState : null; }catch(e){ return null; } };
M.leaderArrive = function(uid, opts){ opts = opts || {}; if(!lvOK()) return false;
  const el0 = uid && uid.nodeType ? uid : null, key = String(el0 ? el0.getAttribute('data-uid') : uid), defId = opts.defId || (el0 && el0.getAttribute('data-defid'));
  if(!((defsNow()[defId] || {}).effects || {}).leader) return false;
  const m = curMatch(), s = memo(m), seen = s.f12lead || (s.f12lead = new Set()); if(seen.has(key)) return false; seen.add(key);
  later(()=>{ const t = (typeof boardCardEl === 'function' && boardCardEl(key)) || el0; if(!t || !t.isConnected) return; snd('crownTaDa');
    if(RM()) M.pipFlash(t, 'leader'); else M.leaderCrown(t, {level:fxLv(), speed:Math.max(1, (m && m.speedMult) || 1), crown:!!opts.crown}); }, opts.at || 0);
  return true; };
const F12_SEEN = new WeakSet();
function fx1205Event(ev, env, o, rm){
  if(!ev || F12_SEEN.has(ev)) return; const T = ev.type, K = ev.kind, el = env.el, fx = env.fxOf, s = memo(env.match);
  const show = (kind, get, ms, run)=>{ F12_SEEN.add(ev); env.at(ms || 0, ()=>{ const t = get(); if(!t || !t.isConnected) return; const f = F12[kind]; if(f.cue) later(()=> snd(f.cue), (f.cueAt || 0)/((o && o.speed) || 1)); if(rm) M.pipFlash(t, kind); else run(t); }); };
  if((T === 'hit' || T === 'hitHQ') && (ev.dmg || 0) > 0){
    if(ev.attUid != null && fx(ev.attDefId).feeble) show('feeble', ()=> el(ev.attUid), env.hitAtMs(ev), t=> M.pipPulse(t, 'feeble', o));
    return; }
  if(T === 'blindMiss' && !ev.night && ev.attUid != null && fx(ev.attDefId).sunshy){
    let ph = 'day'; try{ ph = env.match.engine.getPhase(); }catch(e){} if(ph === 'night') return;
    show('sunshy', ()=> el(ev.attUid), env.hitAtMs(ev), t=> M.pipPulse(t, 'sunshy', o)); return; }
  if(T === 'play' && ev.uid != null && !ev.reserve){ const f = fx(ev.defId);
    if(f.leader && !ev.leader){ F12_SEEN.add(ev); M.leaderArrive(ev.uid, {defId:ev.defId, at:340, crown:true}); }
    if(f.meld){ const seen = s.f12meld || (s.f12meld = new Set()), others = ()=> sideCards(ev.side).filter(c=> c.getAttribute('data-uid') !== String(ev.uid) && fx(c.getAttribute('data-defid')).meld);
      if(!seen.has(String(ev.uid)) && others().length){ seen.add(String(ev.uid)); show('meld', ()=> others().length ? el(ev.uid) : null, 360, t=> M.condBloom(t, 'meld', Object.assign({others:others()}, o))); } }
    return; }
  if(T !== 'statusFx') return;
  if(K === 'stateSkill' && ev.name === 'storm' && ev.attUid != null){ const on = s.f12storm || (s.f12storm = new Set()), k = String(ev.attUid);
    if(!ev.on){ on.delete(k); return; } if(on.has(k)) return; on.add(k); show('storm', ()=> el(ev.attUid), 0, t=> M.condBloom(t, 'storm', o)); return; }
  if(K === 'fullMoon' && ev.attUid != null && (fx(ev.attDefId).fullMoon || fx(ev.attDefId).fullMoonGrant)){ const seen = s.f12moon || (s.f12moon = new Set()), k = String(ev.attUid);
    if(seen.has(k)) return; seen.add(k); show('moon', ()=> el(ev.attUid), 260, t=> M.condBloom(t, 'moon', o)); return; }
  if(K === 'sequester' && ev.targetUid != null) show('seq', ()=> el(ev.attUid) || el(ev.targetUid), 0, ()=> M.seqSnatch(el(ev.attUid), el(ev.targetUid), Object.assign({n:(ev.skills || []).length}, o)));
}
Object.assign(CUES, {
  witherTone(P){ P.sweep(330, 140, 0.26, 'sawtooth', 0.032); P.fnoise(0.24, 0.045, {type:'bandpass', freq:1400, freqEnd:500, q:1.2, crackle:0.08, attack:0.03}); P.tone(110, 0.2, 'sine', 0.05, 0.05); },
  witherTickTone(P){ P.sweep(220, 130, 0.16, 'triangle', 0.055); P.fnoise(0.14, 0.04, {type:'bandpass', freq:900, freqEnd:400, q:1.2, crackle:0.06, attack:0.02}); },
  frightTone(P){ [0, 0.05, 0.1].forEach((d, i)=> P.tone(494 - i*30, 0.05, 'triangle', 0.045, d)); P.sweep(300, 180, 0.18, 'sine', 0.05, 0.12); },
  chokeTone(P){ P.fnoise(0.06, 0.1, {type:'lowpass', freq:1200, freqEnd:400, attack:0.003}); P.fnoise(0.07, 0.08, {type:'lowpass', freq:1000, freqEnd:350, attack:0.003, delay:0.12}); P.sweep(180, 120, 0.12, 'sawtooth', 0.035, 0.02); },
  wakeTone(P){ P.sweep(660, 1320, 0.08, 'sine', 0.05); P.tone(1760, 0.1, 'sine', 0.045, 0.08); },
  douseTone(P){ P.fnoise(0.22, 0.055, {type:'highpass', freq:3000, freqEnd:1500, attack:0.01}); P.sweep(1200, 1800, 0.06, 'sine', 0.045, 0.12); },
  rollTone(P){ [0, 0.09].forEach(d=> P.fnoise(0.05, 0.08, {type:'lowpass', freq:600, attack:0.003, delay:d})); P.tone(1320, 0.08, 'triangle', 0.045, 0.18); },
  resistTone(P){ P.tone(1568, 0.12, 'sine', 0.045); P.tone(2349, 0.1, 'sine', 0.03, 0.04); P.fnoise(0.06, 0.04, {type:'highpass', freq:4500, attack:0.002}); },
  flySwoop(P){ P.fnoise(0.22, 0.06, {type:'bandpass', freq:2600, freqEnd:700, q:1.2, attack:0.07}); P.sweep(900, 420, 0.18, 'sine', 0.025, 0.02); P.fnoise(0.06, 0.04, {type:'bandpass', freq:1500, q:2, attack:0.01, delay:0.17}); },
  windGust(P, k){ if(k === 'cross'){ [0, 0.16].forEach(d=> P.fnoise(0.18, 0.06, {type:'bandpass', freq:700, freqEnd:1300, q:0.9, attack:0.06, delay:d})); return; } const up = k === 'tail';
    P.fnoise(0.34, 0.07, {type:'bandpass', freq:up ? 400 : 1600, freqEnd:up ? 1600 : 450, q:0.8, attack:0.12}); P.sweep(up ? 900 : 1400, up ? 1400 : 800, 0.28, 'sine', 0.008, 0.04); },
  bulldozeRumble(P){ P.fnoise(0.3, 0.1, {type:'lowpass', freq:260, freqEnd:120, attack:0.04}); P.sweep(72, 46, 0.3, 'sine', 0.09);
    [0.05, 0.13, 0.21].forEach(d=> P.fnoise(0.04, 0.05, {type:'bandpass', freq:900, q:1.5, crackle:0.08, attack:0.003, delay:d})); P.fnoise(0.06, 0.08, {type:'lowpass', freq:500, attack:0.003, delay:0.28}); },
  volley(P){ [0, 0.06, 0.12, 0.18].forEach((d, i)=>{ P.sweep(360 - i*15, 170, 0.08, 'triangle', 0.05, d); P.fnoise(0.1, 0.04, {type:'bandpass', freq:2600, freqEnd:900, q:1.3, attack:0.01, delay:d + 0.01}); }); },
  swarmBuzz(P, fam){
    if(fam === 'bees'){ for(let i = 0; i < 9; i++) P.fnoise(0.03, 0.12, {type:'bandpass', freq:i % 2 ? 3500 : 2800, q:6, attack:0.003, delay:i*0.022}); P.tone(640, 0.18, 'sawtooth', 0.01); P.tone(690, 0.14, 'triangle', 0.016, 0.05); return; }
    if(fam === 'birds'){ [0, 0.07, 0.14].forEach((d, i)=> P.sweep(3200 + i*300, 4600 + i*300, 0.045, 'sine', 0.035, d)); return; }
    if(fam === 'fish'){ [0, 0.06, 0.12, 0.18].forEach((d, i)=> P.sweep(320 + i*90, 900 + i*150, 0.045, 'sine', 0.04, d)); P.fnoise(0.3, 0.04, {type:'bandpass', freq:500, freqEnd:1400, q:2, attack:0.08}); return; }
    if(fam === 'rodents'){ for(let i = 0; i < 7; i++) P.fnoise(0.025, 0.1, {type:'lowpass', freq:900, attack:0.002, delay:i*0.035}); P.tone(1900, 0.05, 'sine', 0.02, 0.26); return; }
    if(fam === 'canines'){ P.sweep(380, 620, 0.16, 'triangle', 0.03); P.sweep(620, 470, 0.16, 'triangle', 0.025, 0.16); P.fnoise(0.05, 0.06, {type:'highpass', freq:3000, freqEnd:1500, attack:0.003, delay:0.02}); return; }
    if(fam === 'reptiles'){ [0, 0.1].forEach(d=> P.fnoise(0.05, 0.1, {type:'lowpass', freq:420, attack:0.003, delay:d})); P.sweep(520, 220, 0.06, 'sine', 0.04, 0.2); P.fnoise(0.14, 0.06, {type:'highpass', freq:2600, freqEnd:1800, attack:0.005, delay:0.22}); return; }
    for(let i = 0; i < 8; i++) P.fnoise(0.03, 0.13, {type:'bandpass', freq:i % 2 ? 2900 : 2300, q:5, attack:0.004, delay:i*0.026}); P.tone(520, 0.2, 'triangle', 0.025); P.tone(560, 0.16, 'triangle', 0.018, 0.05); },
});
M.CUES = Object.keys(CUES);
const sndAt = (where, name, ...a)=> later(()=>{ const S = soundKit(); if(!S || typeof S[name] !== 'function') return; if(where && where.isConnected && S.at) S.at(where, ()=> S[name](...a)); else S[name](...a); }, 0);
const SFX2_FIELD = {Wind:['tunnelWind', 'prairieGrass', 'lianas', 'stranglerFig', 'fernThicket', 'owlCalls', 'map2', 'map11', 'map17', 'map26', 'map35'],
  Water:['stillWater', 'seaSurge', 'cypressKnees', 'mangroveRoots', 'eyesInWater', 'frogChorus', 'oceanSwell', 'waterfallSpray', 'floodedForest', 'monsoon', 'coveTide', 'risingWater', 'reflections', 'blackWater', 'map5', 'map34'],
  Heat:['geyser', 'jungleDusk', 'map20', 'map28', 'map30'], Cold:['driftingFloes', 'thinIce', 'wolfHowl', 'map21', 'map23', 'map24'], Spores:['glowingFungi', 'puffballs', 'map36'], Stone:['tremors', 'echoes', 'caveIn', 'burrowDust']};
const SFX2_FAM = {}; Object.keys(SFX2_FIELD).forEach(f=> SFX2_FIELD[f].forEach(id=> SFX2_FAM[id] = f));
M.SFX2_FAM = SFX2_FAM;
const SFX2_STATUS = {wither:'witherTone', frightened:'frightTone', choking:'chokeTone', wakeful:'wakeTone', en20Douse:'douseTone', en20Roll:'rollTone'};
function sfx2Event(ev, env, rm){
  const T = ev.type, K = ev.kind, el = env.el, fx = env.fxOf;
  if(T === 'statusFx'){ const u = ev.targetUid != null ? ev.targetUid : ev.attUid;
    const c = SFX2_STATUS[K] || (K === 'eng36Resist' && (rm || !(ev.immune && fx(ev.targetDefId).immunity)) ? 'resistTone' : null);
    if(K === 'barrage'){ if(env.once('sfx2-volley' + ev.attUid)) sndAt(el(ev.attUid), 'volley'); return; }
    if(c && env.once('sfx2-' + K + ':' + u)) sndAt(el(u), c);
    return; }
  if(T === 'roundStart'){ const m = env.match, s = memo(m); if(!m || m.over || s.sfx2Field) return; s.sfx2Field = true; let ids = [];
    try{ ids = typeof vfx7LooksFor === 'function' ? vfx7LooksFor(m) : []; }catch(e){}
    [...new Set(ids.map(i=> SFX2_FAM[i]).filter(Boolean))].slice(0, 2).forEach((f, i)=> env.at(300 + i*700, ()=> sndAt(null, 'field' + f))); return; }
  if(T === 'witherTick'){ if(env.once('sfx2-wither')) sndAt(el(ev.uid), 'witherTickTone'); return; }
  if(T === 'wind'){ const s = memo(env.match), k = !ev.windy ? null : (ev.kind === 'cross' || ev.kind === 'heavyCross') ? 'cross' : isMine(ev.from) ? 'tail' : 'head', was = s.sfx2Wind;
    s.sfx2Wind = k; if(k && k !== was) sndAt(null, 'windGust', k); return; }
  if(T !== 'hit' && T !== 'evaded') return;
  const af = fx(ev.attDefId);
  if(af.flying && !ev.ranged && !ev.source && ev.attUid != null && env.once('sfx2-fly' + ev.attUid)) env.at(Math.max(0, env.hitAtMs(ev) - 170), ()=> sndAt(el(ev.attUid), 'flySwoop'));
  if(T !== 'hit') return;
  if(ev.prong === 'bulldoze' && ev.attUid != null && env.once('sfx2-bull' + ev.attUid)) env.at(Math.max(0, env.hitAtMs(ev) - 80), ()=> sndAt(el(ev.targetUid), 'bulldozeRumble'));
  if(af.swarm && (ev.dmg || 0) > 0 && !ev.source && ev.attUid != null && swarmOf(ev.attUid) > 0 && env.once('sfx2-swarm' + ev.attUid)) env.at(Math.max(0, env.hitAtMs(ev) - 120), ()=> sndAt(el(ev.attUid), 'swarmBuzz', swarmFam(ev.attDefId)));
}
const swarmFam = defId=>{ try{ return typeof vfxfFamily === 'function' ? vfxfFamily(defId) : null; }catch(e){ return null; } };
const swarmOf = (uid, defId)=>{ try{ return typeof liveSwarmBonus === 'function' ? liveSwarmBonus(defId ? {uid, defId} : {uid}) || 0 : 0; }catch(e){ return 0; } };
function swarmSync(root, env){ const m = env.match; if(!m || !root || !root.querySelectorAll) return; const seen = memo(m).swarm || (memo(m).swarm = new Map()); let up = null;
  (root.matches && root.matches('.board-card[data-uid]') ? [root] : [...root.querySelectorAll('.board-card[data-uid]')]).forEach(card=>{ const id = card.getAttribute('data-defid'); if(!env.fxOf(id).swarm) return;
    const uid = card.getAttribute('data-uid'), v = swarmOf(Number(uid), id), was = seen.get(uid); seen.set(uid, v); if(was != null && v > was && !up) up = card; });
  if(up) sndAt(up, 'swarmBuzz', swarmFam(up.getAttribute('data-defid'))); }
const SFX4_STATUS = {daunt:'dauntShiver', cure:'cureRinse', frostbite:'frostNip'};
const SFX4_RES = new Set(['lumber', 'stone', 'metal', 'pearl', 'uranium', 'gold']);
function sfx4Event(ev, env){
  const S = soundKit(); if(!S || !S.skillCue) return;
  const T = ev.type, el = env.el, fx = env.fxOf, play = (where, name)=>{ if(where && where.isConnected && S.at) S.at(where, ()=> S.skillCue(name)); else S.skillCue(name); };
  if(T === 'statusFx'){ const c = SFX4_STATUS[ev.kind]; if(c && env.once('sfx4-' + ev.kind + ':' + ev.targetUid)) play(el(ev.targetUid), c);
    else if(ev.kind === 'pack' && env.once('sfx4-pack' + ev.attUid)) env.at(420, ()=> play(el(ev.attUid), 'packYip'));
    return; }
  if(T === 'pounce'){ if(env.once('sfx4-pounce' + ev.uid)) play(el(ev.uid), 'pounceLeap'); return; }
  if(T === 'arrow' && ev.snipe){ play(el(ev.uid), 'snipeShot'); return; }
  if(T === 'electricity'){ if(env.once('sfx4-arc' + ev.attUid)){ if(ev.arcUid == null) play(el(ev.targetUid), 'arcZap'); else sndAt(el(ev.targetUid), 'arcZap'); } return; }
  if(T === 'wave' && !ev.awash && ev.attUid != null){ if(env.once('sfx4-wave' + ev.attUid)) play(el(ev.targetUid), 'waveSurge'); return; }
  if(T === 'heal' && (ev.amount || 0) > 0 && ev.targetUid != null){
    if(ev.cause === 'nursing' || ev.cause === 'nurse'){ if(env.once('sfx4-nurse' + ev.attUid)) play(el(ev.targetUid), 'nurseMend'); }
    else if(!ev.cause && ev.attUid != null && String(ev.attUid) === String(ev.targetUid) && fx(ev.attDefId).regen && env.once('sfx4-regen' + ev.targetUid)) play(el(ev.targetUid), 'regenPulse');
    return; }
  if(T === 'earthquake' && ev.landslide){ play(el(ev.uid), 'landslideRumble'); return; }
  if(T === 'spawn' && ev.kind === 'revive' && ev.fossil){ play(el((ev.uids || [])[0]), 'excavateDig'); return; }
  if(T === 'thorns' && fx(ev.fromDefId).poisonBarbs && !fx(ev.fromDefId).thorns){ play(el(ev.fromUid), 'barbsSting'); return; }
  if(SFX4_RES.has(T) && ev.defId && fx(ev.defId).delivery && !ev.cause && (!ev.why || ev.why === 'delivery')){ play(el(ev.uid), 'deliveryDrop'); return; }
  if(T !== 'hit' || ev.targetUid == null) return;
  if(ev.guardianRedirect && env.once('sfx4-guard' + ev.targetUid)){ const t = el(ev.targetUid); env.at(Math.max(0, env.hitAtMs(ev) - 40), ()=> sndAt(t, 'guardianBlock')); return; }
  if(!ev.ranged && !ev.source && fx(ev.targetDefId).intimidate && env.once('sfx4-intim' + ev.targetUid)){ const t = el(ev.targetUid); env.at(Math.max(0, env.hitAtMs(ev) - 160), ()=> sndAt(t, 'intimidateGlare')); }
}
M.rmEvent = function(ev, env){ if(!ev || !env || !RM()) return; try{ if(ev.type === 'triggerFired' && TRIG_SND[ev.hook]) hookNow(TRIG_SND[ev.hook]);   try{ sfx2Event(ev, env, true); }catch(e){} try{ sfx4Event(ev, env); }catch(e){}   try{ exfxEvent(ev, env, {level:'low'}, true); }catch(e){}   try{ vfxgEvent(ev, env, {level:'low'}, true); }catch(e){}   try{ vfxhEvent(ev, env, {level:'low'}, true); }catch(e){}   fx1205Event(ev, env, {level:'low'}, true); }catch(e){ if(root.__fxDebug) console.warn('FX.V.rmEvent', e); } };
M.onEvent = function(ev, env){
  if(!ev || !env || !env.fxAtLeast('low')) return;
  const T = ev.type, el = env.el, o = {level:env.level, speed:Math.max(1, (env.match && env.match.speedMult) || 1)};
  try{ sfx2Event(ev, env, false); }catch(e){}
  try{ sfx4Event(ev, env); }catch(e){}
  try{ exfxEvent(ev, env, o, false); }catch(e){ if(root.__fxDebug) console.warn('FX.V.exfxEvent', e); }
  vfx2Event(ev, env, o); vfx3Event(ev, env, o); vfx4Event(ev, env, o); vfx5Event(ev, env, o); field3Event(ev, env, o); vfx6Event(ev, env, o); fx1205Event(ev, env, o, false);
  if(vfxgEvent(ev, env, o, false)) return;
  if(vfxhEvent(ev, env, o, false)) return;
  if(T === 'hit' || T === 'evaded'){
    const af = env.fxOf(ev.attDefId);
    if(af.swift && !ev.ranged && ev.attUid != null && env.once('fxv-swift' + ev.attUid)){ const a = el(ev.attUid), up = isMine(ev.side); if(a) tick(()=> M.swiftDash(a, Object.assign({up}, o))); }
    if(T !== 'hit' || ev.targetUid == null) return;
    if(af.mighty && (ev.dmg || 0) > 0 && env.once('fxv-mighty' + ev.attUid)){ const t = el(ev.targetUid); if(t) env.at(env.hitAtMs(ev), ()=>{ if(t.isConnected) M.mightySlam(t, o); }); }
    else if((ev.mods || []).includes('sturdy') && env.once('fxv-sturdy' + ev.targetUid)){ const t = el(ev.targetUid); if(t) env.at(env.hitAtMs(ev), ()=>{ if(t.isConnected) M.sturdyBrace(t, o); }); }
    return; }
  if(T === 'tide' && !ev.moonpull && env.once('fxv-tide')){
    const defs = env.defs || {}, fx = c=> (defs[c.getAttribute('data-defid')] || {}).effects || {}, carriers = boardCards().filter(c=> fx(c).tide || fx(c).tideGrant).slice(0, 6);
    if(carriers.length){ env.at(380, ()=> snd('tideLap')); carriers.forEach((c, i)=> env.at(400 + i*70, ()=>{ if(c.isConnected) M.tideCrest(c, Object.assign({kind:ev.tide, icon: !(fx(c).tideGrant && !fx(c).tide)}, o)); })); }
    return; }
  if(T === 'evolve' && ev.stem && ((ev.stem.attack || 0) > 0 || (ev.stem.health || 0) > 0)){ env.at(120, ()=>{ const t = el(ev.uid); if(t){ snd('shellCrack'); M.hatchPop(t, o); } }); return; }
  if(T === 'frenzy' && ev.twin){ const a = el(ev.attUid); if(a) tick(()=> M.twinSlash(a, o)); return; }
  if(T === 'statusFx'){
    if(ev.kind === 'reachAim'){ const t = el(ev.targetUid), a = el(ev.attUid); if(t){ snd('reachCreak'); tick(()=> M.reachArc(a, t, o)); } }
    else if(ev.kind === 'sk2Berry'){ const t = el(ev.attUid); if(t){ snd('berryPlip'); tick(()=> M.berryPop(t, Object.assign({total:ev.total}, o))); } }
    else if(ev.kind === 'n1Berry' || ev.kind === 'n1Parcel'){ const t = el(ev.attUid), to = el(ev.targetUid); if(t){ snd('berryMunch'); tick(()=> M.berryEat(t, to, Object.assign({n: ev.amount}, o))); } }
    else if(ev.kind === 'sk2BerryEat'){ const t = el(ev.attUid), to = el(ev.targetUid); if(t){ snd('berryMunch'); tick(()=> M.berryEat(t, to, o)); } }
  }
};
const vr2Ground = m=>{ if(m && m._vr2Wait > performance.now()) return; const h = document.getElementById('battlefieldEl'); if(h && M.fieldGround && (h.querySelector(':scope > .vr2-ground') || (m && m._vr2Field))) M.fieldGround(h, m && m._vr2Field && fieldOf(m) === m._vr2Field ? m._vr2Field : null); };
M.hooks.matchUI = (m, env)=>{ vr2Ground(m); return fieldSync(m, env); };
const CAGED = new WeakSet();
M.hooks.boardRendered = (m, env)=>{
  vr2Ground(m); fieldSync(m, env); tokenSync(document.getElementById('battlefieldEl'), env); loneSync(document.getElementById('battlefieldEl'), env); swarmSync(document.getElementById('battlefieldEl'), env);
  if(m && m.caged && !CAGED.has(m) && !document.querySelector('.vs-screen')){
    const cages = [...document.querySelectorAll('#battlefieldEl .board-card .cage-bars')].map(b=> b.closest('.board-card')).filter(Boolean);
    if(cages.length){ CAGED.add(m); later(()=> cages.forEach((c, i)=> later(()=>{ if(c.isConnected) M.cageClose(c, {level:env.level}); }, i*180)), 350); }
  }
};
M.hooks.resultsShown = ()=>{ const bf = document.getElementById('battlefieldEl'); if(bf) M.rain(bf, false); return M.fieldAmbient(bf, null); };
const TOKS = ['vulnerable', 'feeble', 'hardened', 'emboldened'];
function tokenSync(root, env){ const m = env.match; if(!m || !root || !root.querySelectorAll) return; const seen = memo(m).tok, ticks = [];
  (root.matches && root.matches('.board-card[data-uid]') ? [root] : [...root.querySelectorAll('.board-card[data-uid]')]).forEach(card=>{ const uid = card.getAttribute('data-uid');
    TOKS.forEach(f=>{ const b = card.querySelector('.abadge.' + f), key = uid + ':' + f; if(!b){ seen.delete(key); return; }
      const v = parseInt(String(b.textContent).replace(/\D+/g, ''), 10) || 0, was = seen.get(key); seen.set(key, v); if(was > v) ticks.push(b); }); });
  if(ticks.length) later(()=>{ snd('tokenTock'); ticks.slice(0, 6).forEach(b=>{ if(b.isConnected) M.tokenTick(b, {level:env.level}); }); }, 0); }
M.hooks.cardStatusShown = (el, c, env)=>{ tokenSync(el, env); loneSync(el, env); swarmSync(el, env); };
M.hooks.bossEntrance = (node, lair, env)=>{ const k = M.bossFamily(node); if(k === 'sea' && performance.now() - (M.splashAt || -1e9) < 1500) return;   if(k) later(()=> M.bossLook(k, {level: node.kind === 'miniboss' ? 'low'   : env.level}), 750); };
M.hooks.bossArrive = (node, lair, env)=>{ M.bossCrown(hq('B'), {level: node && node.kind === 'miniboss' ? 'low'   : env.level, big: !!lair || /world|final|raid|mega/.test((node && node.kind) || '')}); };
M.hooks.eliteEntrance = (node, env)=>{ const k = node && FAM_OF.get(node.key); if(k) M.bossLook(k, {level:'low'}); };
M.hooks.raidEntrance = (def, env)=>{ let k = M.bossKind(def);
  if(!k) try{ if(typeof raidGroundOf === 'function' && typeof matchState !== 'undefined' && raidGroundOf(matchState) === 'mabyss') k = 'sea'; }catch(e){}
  if(k) M.bossLook(k, {level:env.level}); };
Object.assign(SPRITES, {
  featherW: {pal:{w:'#ffffff', g:'#d8dee8', s:'#9aa6b8'}, rows:['...w', '..wg', '.wgw', 'wgw.', 'gw..', 's...']},
  firefly: {pal:{y:'#f6ff8a', g:'#9be15d'}, rows:['.g.', 'gyg', '.g.']},
  bubble: {pal:{b:'#bfeaff', w:'#ffffff'}, rows:['.bb.', 'bw.b', 'b..b', '.bb.']},
  flake: {pal:{w:'#ffffff', c:'#cfeeff'}, rows:['c.c', '.w.', 'c.c']},
  petal: {pal:{p:'#ffb3cf', h:'#ffe0ec'}, rows:['.h', 'pp', 'p.']},
  mud: {pal:{m:'#7a5230', d:'#4e321a'}, rows:['.mm.', 'mmmd', '.dd.']},
  ink: {pal:{k:'#1c1a3a', v:'#3b2f6e'}, rows:['.kk.', 'kvvk', 'kvkk', '.kk.']},
  ash: {pal:{a:'#9a9590', d:'#5f5a55'}, rows:['ad', 'd.']},
  mote: {pal:{c:'#7ff3ff', b:'#3aa8ff'}, rows:['.b.', 'bcb', '.b.']},
  dew: {pal:{b:'#7cc8ff', w:'#e6f6ff', d:'#3a86c8'}, rows:['.b.', 'bwb', 'bbb', '.d.']},
  sandP: {pal:{s:'#f0d79a', d:'#c8a060'}, rows:['sd', 'd.']},
  ember: {pal:{y:'#fff2a0', o:'#ff9a2a', r:'#e8461e'}, rows:['.y.', 'yor', '.r.']},
});
const P3_ARRIVE = {'leaf-swirl': ['leaf', 4, 'ring'], 'dust-puff': ['dust', 6, 'puff'], 'puddle-splash': ['dew', 6, 'splash'], 'feather-drift': ['featherW', 3, 'fall'],
  'firefly-ring': ['firefly', 6, 'ring'], 'bubble-rise': ['bubble', 7, 'rise'], 'sandburst': ['sandP', 10, 'splash'], 'snow-flurry': ['flake', 9, 'swirl'],
  'ember-rise': ['ember', 9, 'rise'], 'crystal-chime': ['glint', 6, 'burst']};
const P3_FAREWELL = {'petal-scatter': ['petal', 9, 'blow'], 'leaf-fall': ['leaf', 6, 'fall'], 'feather-puff': ['featherW', 7, 'burst'], 'mud-sink': ['mud', 6, 'puff'],
  'spore-puff': ['spore', 10, 'burst'], 'ink-cloud': ['ink', 7, 'bloom'], 'frost-shatter': ['shard', 9, 'burst'], 'ash-drift': ['ash', 10, 'drift'], 'glow-moss-motes': ['mote', 9, 'drift']};
const T3 = (x, y, s, r)=> `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)` + (s != null ? ` scale(${s})` : '') + (r ? ` rotate(${r}deg)` : '');
const KF3 = (a, b, c, mid)=> [{transform: a, opacity: 0}, {transform: b, opacity: 1, offset: mid || .35}, {transform: c, opacity: 0}];
const P3_PATH = {
  ring: (c, i, n)=>{ const R = Math.max(c.w, c.h)*.55, a0 = i / n * Math.PI*2;
    return {x: c.x, y: c.y, ms: 720, kf: [0, .25, .5, .75, 1].map((f, k)=>{ const a = a0 + f*Math.PI*1.5; return {transform: T3(Math.cos(a)*R, Math.sin(a)*R*.8, k ? 1 : .4), opacity: k && k < 4 ? 1 : 0, offset: f}; })}; },
  swirl: (c, i, n)=>{ const a0 = i / n * Math.PI*2;
    return {x: c.x, y: c.y, ms: 820, kf: [0, .3, .65, 1].map(f=>{ const a = a0 + f*Math.PI*2, R = Math.max(c.w, c.h)*(.6 - f*.25); return {transform: T3(Math.cos(a)*R, Math.sin(a)*R*.8), opacity: f && f < 1 ? 1 : 0, offset: f}; })}; },
  fall: (c, i, n)=>{ const s = (i % 2 ? 1 : -1)*c.w*.12; return {x: c.x + ((i + .5) / n - .5)*c.w*.8, y: c.y - c.h*.62, ms: 950, d: i*60, kf: KF3(T3(0, 0), T3(s, c.h*.4, 1, 20), T3(-s, c.h*.95, 1, -15), .4)}; },
  rise: (c, i, n)=> ({x: c.x + ((i + .5) / n - .5)*c.w*.85, y: c.y + c.h*.42, ms: 820, d: i*50, kf: KF3(T3(0, 0, .6), T3(rnd(-6, 6), -c.h*.4), T3(rnd(-10, 10), -c.h*.9, .8))}),
  puff: (c, i, n)=>{ const f = (i + .5) / n - .5; return {x: c.x + f*c.w*.9, y: c.y + c.h*.46, ms: 520, kf: KF3(T3(0, 0, .4), T3(f*c.w*.25, -6, 1.1), T3(f*c.w*.45, -12, 1.3))}; },
  splash: (c, i, n)=>{ const f = (i + .5) / n - .5; return {x: c.x + f*c.w*.3, y: c.y + c.h*.4, ms: 640, kf: KF3(T3(0, 0, .5), T3(f*c.w*.5, -c.h*.38), T3(f*c.w*.9, -c.h*.08), .45)}; },
  burst: (c, i, n)=>{ const a = i / n * Math.PI*2 + rnd(-.2, .2), R = Math.max(c.w, c.h)*.62;
    return {x: c.x, y: c.y, ms: 580, kf: KF3(T3(0, 0, .5), T3(Math.cos(a)*R*.5, Math.sin(a)*R*.5, 1.1, 45), T3(Math.cos(a)*R, Math.sin(a)*R, .8, 120), .3)}; },
  blow: (c, i, n)=> ({x: c.x + rnd(-.4, .4)*c.w, y: c.y + rnd(-.4, .4)*c.h, ms: 920, d: i*40, kf: KF3(T3(0, 0), T3(c.w*.35, rnd(-14, 6), 1, 90), T3(c.w*.9, rnd(-30, -6), 1, 220), .3)}),
  bloom: (c, i, n)=>{ const a = i / n * Math.PI*2, R = c.w*.22;
    return {x: c.x + Math.cos(a)*R*.3, y: c.y + Math.sin(a)*R*.3, ms: 760, kf: KF3(T3(0, 0, .6), T3(Math.cos(a)*R, Math.sin(a)*R, 2), T3(Math.cos(a)*R*1.6, Math.sin(a)*R*1.6, 2.6))}; },
  drift: (c, i, n)=> ({x: c.x + rnd(-.42, .42)*c.w, y: c.y + rnd(-.3, .45)*c.h, ms: 1050, d: i*45, kf: KF3(T3(0, 0, .6), T3(rnd(2, 10), -c.h*.25), T3(rnd(8, 22), -c.h*.6, .7))}),
};
function p3Burst(spec, el, o){ o = o || {}; if(!spec) return NONE(); const c = el && el.x != null ? (RM() ? null : el) : begin(el); if(!c || !c.w) return NONE();
  const name = spec[0], n = lowOf(o) ? Math.min(4, Math.ceil(spec[1] / 3)) : Math.min(12, spec[1]), px = pxFor(c.w), sp = speedOf(o), ps = [];
  for(let i = 0; i < n; i++){ const m = P3_PATH[spec[2]](c, i, n); ps.push(fly(name, m.x, m.y, px, m.kf, m.ms / sp, {ease: steps(8), delay: (m.d || 0) / sp})); }
  return all(ps); }
M.cardArrival = (el, kind, o)=> p3Burst(P3_ARRIVE[kind], el, o);
M.cardFarewell = (el, kind, o)=> p3Burst(P3_FAREWELL[kind], el, o);
M.ARRIVALS = Object.keys(P3_ARRIVE); M.FAREWELLS = Object.keys(P3_FAREWELL);
Object.assign(SPRITES, {
  hat:  {pal:{k:'#2e1808', b:'#c98a4a', l:'#ecc086', r:'#c8102e'}, rows:['....kkkk....', '...kllbbk...', '...klbbbk...', '..krrrrrrk..', 'kkbbbbbbbbkk', '.kkkkkkkkkk.']},
  gust: {pal:{w:'#ffffff', c:'#bfefff', b:'#7fc8e8'}, rows:['......bcw', '...bccw..', 'bccw.....', '.........', '....bccw.', '.bccw....']},
  boot: {pal:{b:'#a0622d', l:'#dc9a5e', k:'#3a200c', w:'#ffffff'}, rows:['.w.kk..', 'w..lb..', '.w.lb..', '...lbbk', '..lbbbb', '..kkkkk']},
  haze: {pal:{g:'#c2e69a', G:'#86bd5a', p:'#a07ad6'}, rows:['..gggg..', '.gGGGGg.', 'gGGppGGg', 'gGpppGGg', '.gGGGGg.', '..gg.g..']},
});
SPRITES.ringC = {pal:{w:'#ffffff', y:'#7fd0f0'}, rows:SPRITES.ring.rows};
Object.assign(CUES, {
  lastStand(P){ P.sweep(82, 48, 0.1, 'sine', 0.14); P.sweep(82, 48, 0.1, 'sine', 0.11, 0.15); P.sweep(523, 784, 0.18, 'triangle', 0.03, 0.27); P.tone(784, 0.12, 'triangle', 0.022, 0.42); P.fnoise(0.05, 0.03, {type:'highpass', freq:3800, attack:0.002, delay:0.27}); },
  hasteGust(P){ [0, 0.08].forEach((d, i)=> P.fnoise(0.12, 0.05, {type:'bandpass', freq:1200 + i*600, freqEnd:3600 + i*800, q:1.1, attack:0.02, delay:d})); P.tone(1980, 0.05, 'sine', 0.025, 0.22); },
  miasmaWaft(P){ P.fnoise(0.4, 0.05, {type:'lowpass', freq:700, freqEnd:280, attack:0.14}); P.sweep(196, 165, 0.34, 'sine', 0.03, 0.04); P.sweep(208, 175, 0.34, 'sine', 0.02, 0.06); },
});
M.CUES = Object.keys(CUES);
css('vfxg', `.fxv-g-flash{box-shadow:0 0 0 2px var(--vgc), 0 0 10px 3px var(--vgc) !important; background-color:var(--vgc) !important;}`);
const tierOf = o=> !o || !o.level || o.level === 'high' ? 3 : o.level === 'med' ? 2 : 1;
const flyG = (name, x, y, px, kf, ms, o)=>{ const e = pix(name, x, y, px, o && o.extra); e.classList.add('fxv-g'); return play(e, kf, ms, o); };
const ringG = (name, x, y, px, sp, s1, ms, delay)=> flyG(name, x, y, px, [{transform:'scale(.4)', opacity:0}, {transform:`scale(${(s1*.45).toFixed(2)})`, opacity:1, offset:.25}, {transform:`scale(${s1})`, opacity:0}], ms/sp, {ease:steps(6), delay:(delay || 0)/sp});
const liveOf = el=>{ const u = el && el.getAttribute && el.getAttribute('data-uid'); if(u == null) return null; try{ return typeof currentCardByUidSafe === 'function' ? currentCardByUidSafe(/^\d+$/.test(u) ? +u : u) : null; }catch(e){ return null; } };
const VG_TOKENS = ['poison', 'bleed', 'burn', 'decay', 'corrode', 'frozen', 'exploit', 'vulnerable', 'feeble'];
const tokenPips = el=> [...el.querySelectorAll(VG_TOKENS.map(k=> '.abadge.' + k).join(', '))].slice(0, 3);
const bootPip = el=>{ const p = el && el.querySelector && el.querySelector('.ab-quick'); return p ? (p.closest('.abadge') || p) : null; };
const despPip = el=>{ const p = el && el.querySelector && el.querySelector('[data-sk="desperado"]'); return p ? (p.closest('.abadge') || p) : null; };
M.vfxgFlash = function(els, colour){ (els || []).filter(t=> t && t.classList).slice(0, 6).forEach(t=>{ t.style.setProperty('--vgc', colour); t.classList.add('fxv-g-flash');
  later(()=>{ t.classList.remove('fxv-g-flash'); t.style.removeProperty('--vgc'); }, 250); }); };
M.lastStand = function(el, o){ o = o || {}; const c = begin(el); if(!c) return NONE(); const px = pxFor(c.w), sp = speedOf(o), t = tierOf(o), ps = [];
  [0, 150].slice(0, t > 1 ? 2 : 1).forEach((d, i)=> ps.push(ringG('ringR', c.x, c.y, px, sp, i ? 2.1 : 1.7, 300, d)));
  const hy = c.y - c.h*.5 - px*2, T = (y, s, r)=> `translateY(${y}px) scale(${s}) rotate(${r}deg)`;
  ps.push(flyG('hat', c.x, hy, px + (t > 1 ? 1 : 0), [{transform:T(8, .4, 0), opacity:0}, {transform:T(0, 1.15, -4), opacity:1, offset:.22}, {transform:T(-2, 1, -16), opacity:1, offset:.48},
    {transform:T(-2, 1, 6), opacity:1, offset:.72}, {transform:T(-9, .95, 0), opacity:0}], 520/sp, {ease:steps(9), delay:40/sp}));
  if(t > 1) [-1, 1].forEach((k, i)=> ps.push(flyG('dust', c.x + k*c.w*.28, c.y + c.h*.46, px, [{transform:'translate(0px,0px) scale(.5)', opacity:0}, {transform:`translate(${k*4}px,-3px) scale(1)`, opacity:.95, offset:.25},
    {transform:`translate(${(k*c.w*.22).toFixed(0)}px,-10px) scale(1.4)`, opacity:0}], 380/sp, {ease:steps(5), delay:(40 + i*20)/sp})));
  if(t > 2) [-1, 1].forEach(k=> ps.push(flyG('glintG', c.x + k*px*7, hy - px, px, POP(.3, -4), 260/sp, {ease:steps(5), delay:250/sp})));
  return all(ps); };
M.hasteGust = function(src, targets, o){ o = o || {}; const a = begin(src); if(!a) return NONE(); const px = pxFor(a.w), sp = speedOf(o), t = tierOf(o);
  const ps = [flyG('ringC', a.x, a.y + a.h*.5, px, [{transform:'scale(.5, .13)', opacity:0}, {transform:'scale(1.3, .34)', opacity:1, offset:.25}, {transform:'scale(2.4, .62)', opacity:0}], 420/sp, {ease:steps(7)})], n = t > 2 ? 3 : t > 1 ? 2 : 1;
  (targets || []).filter(x=> x && x.isConnected).slice(0, 4).forEach((el, j)=>{ const b = centre(tileOf(el)); if(!b.w) return;
    const dx = b.x - a.x, dy = b.y - a.y, f = dx < 0 ? ' scaleX(-1)' : '', P = (k, s)=> `translate(${(dx*k).toFixed(0)}px, ${(dy*k - (k > 0 && k < 1 ? 6 : 0)).toFixed(0)}px)${f} scale(${s})`;
    for(let i = 0; i < n; i++) ps.push(flyG('gust', a.x, a.y + (i - (n - 1)/2)*a.h*.2, px, [{transform:P(0, .6), opacity:0}, {transform:P(.25, 1), opacity:1, offset:.25}, {transform:P(.8, 1), opacity:1, offset:.75}, {transform:P(1, .7), opacity:0}],
      380/sp, {ease:steps(8), delay:(j*60 + i*45)/sp}));
    later(()=>{ if(el.isConnected) squash(bootPip(el), sp); }, (300 + j*60)/sp);
    if(t > 1) ps.push(flyG('boot', b.x, b.y - b.h*.36, px, POP(.3, -6), 360/sp, {ease:steps(6), delay:(280 + j*60)/sp})); });
  return all(ps); };
M.miasmaHaze = function(targets, o){ o = o || {}; if(RM()) return NONE(); const sp = speedOf(o), t = tierOf(o), dir = o.dir < 0 ? -1 : 1, ps = [], n = t > 2 ? 3 : t > 1 ? 2 : 1;
  (targets || []).filter(x=> x && x.isConnected).slice(0, 6).map(el=> [el, centre(tileOf(el))]).filter(([, c])=> c.w).sort((p, q)=> dir*(p[1].x - q[1].x)).forEach(([el, c], j)=>{
    const px = pxFor(c.w), run = dir*c.w*1.1, d0 = j*90;
    for(let i = 0; i < n; i++){ const bob = (i % 2 ? 1 : -1)*4, T = (k, y, s)=> `translate(${(run*k).toFixed(0)}px, ${y}px) scale(${s})`;
      ps.push(flyG('haze', c.x - dir*c.w*.55, c.y + (i - (n - 1)/2)*c.h*.24, px + (i === 1 ? 1 : 0), [{transform:T(0, 0, .6), opacity:0}, {transform:T(.3, bob, 1.1), opacity:.8, offset:.3}, {transform:T(.7, -bob, 1.25), opacity:.7, offset:.65}, {transform:T(1, 0, 1.4), opacity:0}],
        480/sp, {ease:steps(8), delay:(d0 + i*50)/sp})); }
    later(()=>{ if(el.isConnected) tokenPips(el).forEach(p=> squash(p, sp)); }, (d0 + 220)/sp); });
  return all(ps); };
M.hasteSync = function(env){ const m = env && env.match; if(!m || m.over || !env.fxOf) return 0;
  const cards = boardCards().filter(c=> !c.classList.contains('ghost-preview') && !c.classList.contains('is-fogged')), src = cards.filter(c=> env.fxOf(c.getAttribute('data-defid')).hasteAura);
  if(!src.length) return 0;
  const made = cards.filter(c=>{ const e = env.fxOf(c.getAttribute('data-defid')); if(e.hasteAura || e.quick) return false; const lc = liveOf(c); return !!(lc && lc._hasteQuick && lc.hp > 0 && lc.diveAloft == null); });
  const s = memo(m), seen = s.haste || (s.haste = new Set()), K = c=> c.getAttribute('data-uid'), mk = new Set(made.map(K));
  [...seen].forEach(k=>{ if(k[0] !== 'h' && !mk.has(k)) seen.delete(k); });
  const newSrc = src.filter(c=> !seen.has('h' + K(c))), newMade = made.filter(c=> !seen.has(K(c)));
  newSrc.forEach(c=> seen.add('h' + K(c))); newMade.forEach(c=> seen.add(K(c)));
  if(!newSrc.length && !newMade.length) return 0;
  const rm = RM(), o = {level:env.level, speed:Math.max(1, m.speedMult || 1)}, ids = l=> l.map(K);
  const srcU = ids(src), madeU = ids(made), newSrcU = ids(newSrc), newMadeU = ids(newMade);
  tick(()=>{ const E = u=> document.querySelector(`#battlefieldEl .board-card[data-uid="${u}"]`), still = u=>{ const c = E(u), lc = c && liveOf(c); return lc && lc._hasteQuick && lc.hp > 0 ? c : null; };
    const S = srcU.map(E).filter(Boolean), Mq = madeU.map(still).filter(Boolean), nS = newSrcU.map(E).filter(Boolean), nM = newMadeU.map(still).filter(Boolean);
    const pid = c=> c.closest('#rowMine, [data-respid="1"]') ? 1 : 2, X = new Map(), x = c=>{ if(!X.has(c)) X.set(c, centre(tileOf(c)).x); return X.get(c); };
    const near = u=>{ let best = null, d0 = Infinity; S.forEach(c=>{ if(pid(c) === pid(u)){ const d = Math.abs(x(c) - x(u)); if(d < d0){ d0 = d; best = c; } } }); return best; };
    const plan = new Map(); nS.forEach(c=> plan.set(c, Mq.filter(u=> near(u) === c)));
    nM.forEach(u=>{ const c = near(u); if(!c) return; if(!plan.has(c)) plan.set(c, []); if(!plan.get(c).includes(u)) plan.get(c).push(u); });
    if(!plan.size) return; snd('hasteGust');
    [...plan].slice(0, 3).forEach(([c, ts], i)=> later(()=>{ if(!c.isConnected) return; if(rm) M.vfxgFlash(ts.length ? ts.map(u=> bootPip(u) || stripOf(u) || tileOf(u)) : [stripOf(c) || tileOf(c)], '#bfefff'); else M.hasteGust(c, ts, o); }, i*120)); });
  return newSrc.length + newMade.length; };
function vfxgEvent(ev, env, o, rm){
  const T = ev.type, el = env.el;
  if(T === 'frenzy' && ev.desperado && ev.attUid != null){ const a = el(ev.attUid); if(a){ if(rm) M.vfxgFlash([despPip(a) || stripOf(a) || tileOf(a)], '#ff7a4a'); else tick(()=> M.lastStand(a, o)); } return true; }
  if(T === 'statusFx' && ev.kind === 'miasma' && ev.attUid != null && env.once('fxv-miasma' + ev.attUid)){
    const hit = String(ev.targetUid), ts = sideCards(ev.targetSide).filter(c=>{ const lc = liveOf(c); return c.getAttribute('data-uid') === hit || (lc ? VG_TOKENS.some(k=> (Number(lc[k]) || 0) > 0) : tokenPips(c).length > 0); });
    if(!ts.length) return false; snd('miasmaWaft');
    if(rm) M.vfxgFlash(ts.map(c=> tokenPips(c)[0] || stripOf(c) || tileOf(c)), '#b6e08a');
    else tick(()=>{ const a = el(ev.attUid), ax = a && a.isConnected ? centre(tileOf(a)).x : null, mid = ts.reduce((t, c)=> t + centre(tileOf(c)).x, 0)/ts.length;
      M.miasmaHaze(ts, Object.assign({dir: ax == null || mid >= ax ? 1 : -1}, o)); }); }
  return false;
}
Object.assign(SPRITES, {
  barb:  {pal:{k:'#3a2a14', w:'#efe2c4', g:'#7be35a', G:'#2f8a2a'}, rows:['kk......', '.wwwwwgG', 'kk......']},
  cup:   {pal:{k:'#3a2416', c:'#fff4e0', b:'#7a4a24'}, rows:['kkkkkk..', 'kbbbbk..', 'kcccckkk', 'kcccck.k', 'kcccckkk', '.kcck...', 'kkkkkkk.']},
  zig:   {pal:{y:'#ffe066', w:'#ffffff'}, rows:['y..', '.y.', '..w', '.y.', 'y..', '.y.', '..y']},
  purse: {pal:{g:'#ffcf4a', p:'#c060b0', P:'#e48ad6', d:'#6a2a60'}, rows:['..gggg..', '.g....g.', 'pppppppp', 'pPPppppp', 'pPpppppp', 'pppppppd', '.dddddd.']},
  broom: {pal:{k:'#8a5a2a', y:'#e8c060', Y:'#b08a30', t:'#c0402a'}, rows:['.......k', '......k.', '.....k..', '....k...', '...tt...', '..yyy...', '.yyYy...', 'yyYy....']},
  pause: {pal:{k:'#24324a', w:'#ffffff'}, rows:['kkk.kkk', 'kwk.kwk', 'kwk.kwk', 'kwk.kwk', 'kwk.kwk', 'kkk.kkk']},
});
SPRITES.steam = {pal:{v:'rgba(255,255,255,.85)'}, rows:SPRITES.wisp.rows};
Object.assign(CUES, {
  pocketSnatch(P){ P.fnoise(0.09, 0.05, {type:'bandpass', freq:1400, freqEnd:3200, q:1.2, attack:0.01}); P.tone(2093, 0.06, 'triangle', 0.03, 0.12); P.tone(2637, 0.08, 'triangle', 0.025, 0.18); },
  fieldSnap(P){ [0, 0.07].forEach(d=> P.fnoise(0.08, 0.05, {type:'highpass', freq:2200, freqEnd:1200, attack:0.01, delay:d})); P.tone(1760, 0.05, 'triangle', 0.02, 0.16); P.sweep(1200, 400, 0.12, 'triangle', 0.03, 0.17); },
  broodTend(P){ P.sweep(600, 1400, 0.12, 'sine', 0.025); P.tone(1047, 0.14, 'sine', 0.03, 0.1); P.tone(1319, 0.12, 'sine', 0.02, 0.16); },
});
M.CUES = Object.keys(CUES);
css('vfxh', `.fxv-h-silk{background:linear-gradient(90deg, rgba(242,242,255,0), #f2f2ff 20%, #ffffff 50%, #f2f2ff 80%, rgba(242,242,255,0)); box-shadow:0 0 5px rgba(255,255,255,.8);}`);
const flyH = (name, x, y, px, kf, ms, o)=>{ const e = pix(name, x, y, px, o && o.extra); e.classList.add('fxv-h'); return play(e, kf, ms, o); };
const pipH = (el, ...keys)=>{ if(!el || !el.querySelector) return null; for(const k of keys){ const p = el.querySelector(`[data-sk="${k}"]`) || el.querySelector(`[data-ik="${k.toLowerCase()}"]`); if(p) return p.closest('.abadge') || p; } return null; };
const stillH = (el, ...keys)=> pipH(el, ...keys) || stripOf(el) || tileOf(el);
M.barbsPrick = function(src, target, o){ o = o || {}; const b = begin(target); if(!b) return NONE(); const px = pxFor(b.w), sp = speedOf(o), t = tierOf(o), ps = [];
  const a = src && src.isConnected ? centre(tileOf(src)) : {x:b.x, y:b.y - b.h*1.1}, dx0 = b.x - a.x, dy0 = b.y - a.y, d = Math.hypot(dx0, dy0) || 1, ux = dx0/d, uy = dy0/d;
  const sx = a.x + ux*a.h*.38, sy = a.y + uy*a.h*.38, ex = b.x - ux*b.h*.2, ey = b.y - uy*b.h*.2, ang = Math.atan2(uy, ux)*180/Math.PI, n = t > 2 ? 3 : t > 1 ? 2 : 1;
  squash(pipH(src, 'poisonBarbs'), sp);
  for(let i = 0; i < n; i++){ const k = (i - (n - 1)/2), ox = -uy*k*9, oy = ux*k*9, r = (ang + k*10).toFixed(0), X = ex - sx + ox*.4, Y = ey - sy + oy*.4;
    ps.push(flyH('barb', sx + ox, sy + oy, px, [{transform:`translate(0px, 0px) rotate(${r}deg) scale(.6)`, opacity:0}, {transform:`translate(${(X*.2).toFixed(0)}px, ${(Y*.2).toFixed(0)}px) rotate(${r}deg) scale(1)`, opacity:1, offset:.2},
      {transform:`translate(${X.toFixed(0)}px, ${Y.toFixed(0)}px) rotate(${r}deg) scale(1)`, opacity:1, offset:.85}, {transform:`translate(${X.toFixed(0)}px, ${Y.toFixed(0)}px) rotate(${r}deg) scale(.7)`, opacity:0}], 240/sp, {ease:steps(6), delay:i*30/sp})); }
  if(t > 1) ps.push(flyH('ringG', ex, ey, Math.max(2, px - 1), [{transform:'scale(.3)', opacity:0}, {transform:'scale(.8)', opacity:1, offset:.3}, {transform:'scale(1.4)', opacity:0}], 260/sp, {ease:steps(6), delay:200/sp}));
  if(t > 2) [-1, 1].forEach((s, i)=> ps.push(flyH('dropG', b.x + s*b.w*.18, b.y - b.h*.05, px, [{transform:'translateY(0px) scale(.6)', opacity:0}, {transform:'translateY(4px) scale(1)', opacity:1, offset:.25},
    {transform:`translateY(${(b.h*.3).toFixed(0)}px) scale(.8)`, opacity:0}], 300/sp, {ease:steps(6), delay:(230 + i*50)/sp})));
  return all(ps); };
M.pocketSnatch = function(thief, from, o){ o = o || {}; const c = begin(thief); if(!c) return NONE(); const px = pxFor(c.w), sp = speedOf(o), t = tierOf(o), ps = [];
  const f = from && from.nodeType ? (from.isConnected ? centre(tileOf(from)) : null) : from; const fx = f && f.x != null ? f.x : c.x, fy = f && f.y != null ? f.y : c.y - c.h*1.1;
  if(t > 1) ps.push(flyH('paw', fx, fy - 4, px + 2, [{transform:'translateY(-10px) scale(.6)', opacity:0}, {transform:'translateY(0px) scale(1.1)', opacity:1, offset:.3}, {transform:'translateY(3px) scale(.9)', opacity:1, offset:.55}, {transform:'translateY(-8px) scale(.7)', opacity:0}], 320/sp, {ease:steps(7)}));
  const dx = c.x - fx, dy = c.y - c.h*.3 - fy, lift = Math.min(70, 26 + Math.abs(dx)*.25), P = (k, r, s)=> `translate(${(dx*k).toFixed(0)}px, ${(dy*k - lift*Math.sin(Math.PI*k)).toFixed(0)}px) rotate(${r}deg) scale(${s})`;
  ps.push(flyH('sword', fx, fy, px + 1, [{transform:P(0, 0, .6), opacity:0}, {transform:P(.1, -20, 1), opacity:1, offset:.12}, {transform:P(.5, 60, 1), opacity:1, offset:.5}, {transform:P(.9, 160, 1), opacity:1, offset:.88}, {transform:P(1, 180, .7), opacity:0}],
    380/sp, {ease:steps(10), delay:100/sp}));
  const py = c.y - c.h*.5 - px*3;
  if(t > 1) ps.push(flyH('purse', c.x, py, px + 1, POP(.3, -6), 300/sp, {ease:steps(6), delay:420/sp}));
  if(t > 2) [-1, 1].forEach((s, i)=> ps.push(flyH('dot', c.x + s*px*7, py - px*2, px, POP(.3, -10), 280/sp, {ease:steps(5), delay:(460 + i*40)/sp})));
  later(()=>{ if(thief.isConnected) squash(pipH(thief, 'pickpocket', 'disarm'), sp); }, 440/sp);
  return all(ps); };
M.coffeeJolt = function(el, o){ o = o || {}; const c = begin(el); if(!c) return NONE(); const px = pxFor(c.w), sp = speedOf(o), t = tierOf(o), ps = [];
  const cy = c.y - c.h*.5 - px*3, T = (y, s, r)=> `translateY(${y}px) scale(${s}) rotate(${r}deg)`;
  squash(pipH(el, 'coffee'), sp);
  ps.push(flyH('cup', c.x, cy, px + (t > 1 ? 1 : 0), [{transform:T(6, .4, 0), opacity:0}, {transform:T(0, 1.15, -8), opacity:1, offset:.2}, {transform:T(0, 1, 8), opacity:1, offset:.35}, {transform:T(0, 1, -8), opacity:1, offset:.5},
    {transform:T(0, 1, 6), opacity:1, offset:.65}, {transform:T(-4, 1, 0), opacity:1, offset:.8}, {transform:T(-10, .9, 0), opacity:0}], 560/sp, {ease:steps(10)}));
  for(let i = 0; i < (t > 2 ? 2 : t > 1 ? 1 : 0); i++) ps.push(flyH('steam', c.x + (i ? 1 : -1)*px*2, cy - px*4, px, [{transform:'translateY(0px) scale(.6)', opacity:0}, {transform:`translateY(${(-c.h*.1).toFixed(0)}px) scale(1)`, opacity:.9, offset:.35},
    {transform:`translateY(${(-c.h*.28).toFixed(0)}px) scale(1.2)`, opacity:0}], 460/sp, {ease:steps(7), delay:(140 + i*90)/sp}));
  if(t > 1) [-1, 1].forEach(s=> ps.push(flyH('zig', c.x + s*c.w*.56, c.y, px + 1, [{transform:`scaleX(${s}) scale(.6)`, opacity:0}, {transform:`scaleX(${s}) scale(1)`, opacity:1, offset:.2}, {transform:`translateX(${s*3}px) scaleX(${s})`, opacity:.35, offset:.45},
    {transform:`translateX(0px) scaleX(${s})`, opacity:1, offset:.7}, {transform:`scaleX(${s}) scale(.8)`, opacity:0}], 420/sp, {ease:steps(6), delay:80/sp})));
  return all(ps); };
M.fieldSnap = function(el, envs, o){ o = o || {}; const c = begin(el); if(!c) return NONE(); const px = pxFor(c.w), sp = speedOf(o), t = tierOf(o), ps = [];
  squash(pipH(el, 'fieldBreaker'), sp);
  const S = (k, r)=> `translate(${(c.w*.3*k).toFixed(0)}px, ${(-Math.abs(k)*4).toFixed(0)}px) rotate(${r}deg)`;
  ps.push(flyH('broom', c.x, c.y - c.h*.1, px + 2, [{transform:S(-1, -50), opacity:0}, {transform:S(-.8, -40), opacity:1, offset:.15}, {transform:S(.8, 35), opacity:1, offset:.8}, {transform:S(1, 45), opacity:0}], 380/sp, {ease:steps(8)}));
  for(let i = 0; i < (t > 2 ? 2 : t > 1 ? 1 : 0); i++) ps.push(flyH('dust', c.x + c.w*.3, c.y + c.h*(.05 + i*.18), px, [{transform:'translate(0px, 0px) scale(.5)', opacity:0}, {transform:'translate(5px, -2px) scale(1)', opacity:.95, offset:.3},
    {transform:`translate(${(c.w*.3).toFixed(0)}px, -8px) scale(1.4)`, opacity:0}], 360/sp, {ease:steps(6), delay:(220 + i*40)/sp}));
  if(t < 2) return all(ps);
  const marks = (envs || []).filter(e=> e && e.isConnected).slice(0, t > 2 ? 3 : 2).map(e=> centre(e)).filter(b=> b.w);
  if(!marks.length) marks.push({x:c.x, y:c.y - c.h*.5 - px*4, w:0, unit:true});
  marks.forEach((b, i)=>{ ps.push(flyH('pause', b.x, b.y, px + 1, POP(.3, -6), 440/sp, {ease:steps(7), delay:(200 + i*80)/sp}));
    if(t > 2 && !b.unit) ps.push(flyH('crack', b.x, b.y, px, [{transform:'scale(.6)', opacity:0}, {transform:'scale(1.1)', opacity:.9, offset:.3}, {transform:'scale(1)', opacity:0}], 360/sp, {ease:steps(5), delay:(240 + i*80)/sp})); });
  return all(ps); };
M.broodTend = function(keeper, newborn, o){ o = o || {}; const b = begin(newborn); if(!b) return NONE(); const px = pxFor(b.w), sp = speedOf(o), t = tierOf(o), ps = [];
  const a = keeper && keeper.isConnected && keeper !== newborn ? centre(tileOf(keeper)) : null; let d0 = 0;
  squash(pipH(keeper, 'broodkeeper'), sp);
  if(t > 1 && a && a.w){ const dx = b.x - a.x, dy = b.y - a.y, ang = (Math.atan2(dy, dx)*180/Math.PI).toFixed(1), e = layer('fxv-box fxv-f12-thread fxv-h-silk fxv-h'); d0 = 200;
    e.style.setProperty('left', a.x + 'px'); e.style.setProperty('top', (a.y - 1) + 'px'); e.style.setProperty('width', Math.hypot(dx, dy).toFixed(0) + 'px');
    ps.push(play(e, [{transform:`rotate(${ang}deg) scaleX(0)`, opacity:1}, {transform:`rotate(${ang}deg) scaleX(1)`, opacity:1, offset:.45}, {transform:`rotate(${ang}deg) scaleX(1)`, opacity:0}], 460/sp, {ease:'ease-out'})); }
  ps.push(flyH('web', b.x, b.y + b.h*.1, px, [{transform:'scale(.3) rotate(-20deg)', opacity:0}, {transform:'scale(1.15) rotate(0deg)', opacity:.95, offset:.35}, {transform:'scale(1) rotate(5deg)', opacity:.85, offset:.7}, {transform:'scale(1.3) rotate(8deg)', opacity:0}], 480/sp, {ease:steps(8), delay:d0/sp}));
  if(t > 2) [-1, 1].forEach((s, i)=> ps.push(flyH('glintG', b.x + s*b.w*.28, b.y - b.h*.15, px, POP(.3, -6), 280/sp, {ease:steps(5), delay:(d0 + 160 + i*50)/sp})));
  return all(ps); };
const H_SEEN = new WeakSet();
function vfxhEvent(ev, env, o, rm){
  if(!ev || H_SEEN.has(ev)) return false; const T = ev.type, el = env.el;
  if(T === 'statusFx' && ev.kind === 'poison' && ev.via === 'barbs' && ev.targetUid != null){ H_SEEN.add(ev); const s = el(ev.attUid), t = el(ev.targetUid); if(!t) return false;
    if(rm) M.vfxgFlash([s ? stillH(s, 'poisonBarbs') : tileOf(t)], '#7be35a'); else tick(()=> M.barbsPrick(s, t, o)); return false; }
  if(T === 'sk2' && ev.kind === 'disarm' && ev.uid != null){ H_SEEN.add(ev); const th = el(ev.uid); if(!th) return false;
    if(rm){ M.vfxgFlash([stillH(th, 'pickpocket', 'disarm')], '#ffcf4a'); return false; }
    let from = ev.targetUid != null ? el(ev.targetUid) : null;
    if(!from && ev.slot != null){ const pid = isMine(ev.targetSide) ? 1 : 2; from = document.querySelector(`#battlefieldEl [data-w2cell="${pid}:s${ev.slot}"]`); }
    tick(()=> M.pocketSnatch(th, from, o)); return false; }
  if((T === 'statusFx' && ev.kind === 'coffee' && ev.twice) || (T === 'frenzy' && ev.coffee)){ H_SEEN.add(ev); const u = ev.attUid, a = u != null ? el(u) : null;
    if(a && env.once('fxv-coffee' + u)){ if(rm) M.vfxgFlash([stillH(a, 'coffee')], '#c8925a'); else tick(()=> M.coffeeJolt(a, o)); }
    return T === 'frenzy'; }
  if(T === 'fieldBreak' && ev.uid != null){ H_SEEN.add(ev);
    env.at(rm ? 0 : 340, ()=>{ const u = el(ev.uid); if(!u || !u.isConnected) return; if(rm){ M.vfxgFlash([stillH(u, 'fieldBreaker')], '#bfe0ff'); return; }
      M.fieldSnap(u, [...document.querySelectorAll('#fieldCondCard .env-card, .field-weather.env-card')], o); }); return false; }
  if(T === 'namedBuff' && ev.broodkeeper && ev.targetUid != null){ H_SEEN.add(ev);
    env.at(rm ? 0 : 320, ()=>{ const t = el(ev.targetUid); if(!t || !t.isConnected) return; const k = el(ev.attUid);
      if(rm) M.vfxgFlash([k ? stillH(k, 'broodkeeper') : tileOf(t)], '#f2f2ff'); else M.broodTend(k, t, o); }); return false; }
  return false;
}
const band = (f, e, q)=> ({type:'bandpass', freq:f, freqEnd:e, q:q || 1, attack:.01}), low = (f, e)=> ({type:'lowpass', freq:f, freqEnd:e, attack:.002}), hiss = (f, d)=> ({type:'highpass', freq:f, attack:.001, delay:d || 0});
Object.assign(CUES, {
  coin(P){ P.tone(1976, .05, 'square', .018); P.tone(2637, .16, 'sine', .035, .05); }, tap(P){ P.tone(1200, .03, 'triangle', .03); }, tick(P){ P.tone(1800, .02, 'square', .018); },
  thud(P){ P.sweep(140, 55, .16, 'sine', .12); P.fnoise(.07, .08, low(700, 200)); }, whoosh(P){ P.fnoise(.24, .07, band(600, 2400)); }, pop(P){ P.sweep(420, 980, .06, 'sine', .05); P.fnoise(.02, .03, hiss(3000)); },
  puff(P){ P.fnoise(.18, .07, band(1100, 420, .8)); }, thunder(P){ P.fnoise(.05, .12, hiss(2200)); P.fnoise(.38, .12, Object.assign(low(420, 90), {crackle:.05, delay:.03})); P.sweep(80, 40, .34, 'sine', .1, .03); },
  anvil(P){ P.tone(1320, .2, 'triangle', .045); P.tone(2093, .26, 'sine', .025); P.fnoise(.04, .08, hiss(3600)); }, drum(P){ P.sweep(150, 70, .18, 'sine', .13); P.fnoise(.04, .06, low(900, 300)); },
  horn(P){ [[196, 0, .16], [294, .14, .24]].forEach(([f, d, l])=>{ P.tone(f, l, 'sawtooth', .022, d); P.tone(f * 2, l, 'triangle', .022, d); }); }, brass(P){ [262, 330, 392].forEach(f=> P.tone(f, .34, 'sawtooth', .014)); P.tone(131, .34, 'triangle', .04); },
  celesta(P){ [1047, 1568, 2093].forEach((f, i)=> P.tone(f, .3, 'sine', .028, i * .06)); }, glitch(P){ [0, .05, .09, .15].forEach((d, i)=> P.tone([880, 220, 1320, 330][i], .035, 'square', .022, d)); P.fnoise(.16, .04, band(2400, 700, 3)); },
  rageRoar(P){ P.sweep(150, 90, .34, 'sawtooth', .05); P.fnoise(.32, .08, Object.assign(band(700, 280, .8), {attack:.05, crackle:.03})); }, win(P){ [523, 659, 784, 1047].forEach((f, i)=> P.tone(f, .24, 'triangle', .035, i * .07)); }, reward(P){ [784, 988, 1319].forEach((f, i)=> P.tone(f, .2, 'sine', .035, i * .06)); P.tone(196, .1, 'sine', .05); },
  leechSip(P){ P.sweep(260, 620, .09, 'sine', .045); P.sweep(300, 760, .08, 'sine', .035, .1); P.fnoise(.06, .04, Object.assign(band(900, 1600, 3), {delay:.02})); }, leechDrop(P){ P.sweep(520, 170, .12, 'sine', .045); P.fnoise(.05, .06, Object.assign(low(800, 250), {delay:.1})); },
  crabSnip(P){ [0, .08].forEach(d=>{ P.tone(1480, .025, 'square', .024, d); P.fnoise(.03, .07, hiss(2800, d)); }); P.tone(620, .05, 'triangle', .03, .09); }, wetPlip(P){ P.sweep(680, 1240, .05, 'sine', .04); P.sweep(560, 1060, .05, 'sine', .03, .09); },
  dryOff(P){ P.fnoise(.16, .04, band(2600, 4200)); P.sweep(500, 760, .1, 'sine', .02); }, wallSet(P){ P.tone(130, .1, 'triangle', .08); P.fnoise(.07, .08, band(700, 380, 1.4)); P.tone(196, .1, 'triangle', .05, .1); P.fnoise(.05, .05, Object.assign(band(900, 500, 1.4), {delay:.1})); },
  phaseSigh(P){ P.sweep(520, 330, .3, 'sine', .026); P.fnoise(.28, .02, band(1500, 600)); }, hauntMoan(P){ P.sweep(233, 277, .2, 'triangle', .035); P.sweep(277, 185, .24, 'triangle', .035, .18); P.fnoise(.36, .018, Object.assign(band(1800, 900, 3), {attack:.12})); },
  turnTick(P){ P.tone(1240, .025, 'square', .022); P.tone(930, .03, 'square', .02, .11); P.tone(1397, .12, 'sine', .028, .13); }, hitAnswer(P){ P.tone(440, .05, 'triangle', .04); P.tone(740, .12, 'triangle', .035, .05); }, healAnswer(P){ P.tone(659, .1, 'sine', .035); P.tone(880, .16, 'sine', .03, .08); }, allyCall(P){ P.tone(392, .06, 'triangle', .045); P.tone(392, .05, 'triangle', .03, .09); P.tone(587, .14, 'triangle', .035, .15); },
  inspireSpent(P){ P.sweep(587, 392, .12, 'triangle', .035); P.fnoise(.05, .03, band(1500, 800)); }, scabClose(P){ P.fnoise(.1, .03, band(900, 500, 2)); P.tone(330, .12, 'sine', .025, .06); }, rainPatter(P){ for(let i = 0; i < 9; i++) P.fnoise(.014, .05, hiss(2400 + (i % 3) * 700, i * .032)); P.sweep(700, 1100, .05, 'sine', .02, .2); },
  fuseHiss(P){ P.fnoise(.3, .05, Object.assign(hiss(3000), {crackle:.08, attack:.02})); P.tone(1568, .03, 'square', .02, .28); }, fizzPop(P){ [0, .07, .14].forEach((d, i)=> P.sweep(700 - i * 120, 520 - i * 120, .06, 'triangle', .03, d)); P.fnoise(.05, .05, Object.assign(band(1200, 600), {delay:.2})); },
  magnetHum(P){ P.sweep(82, 164, .28, 'sawtooth', .02); P.sweep(164, 330, .26, 'triangle', .025); P.tone(2100, .04, 'square', .02, .27); }, crossPuff(P){ P.fnoise(.2, .05, band(900, 2600, .9)); P.sweep(780, 1170, .16, 'sine', .018, .04); }, gimmickSting(P){ P.tone(110, .3, 'sawtooth', .03); P.tone(116.5, .3, 'sawtooth', .024); P.sweep(120, 60, .16, 'sine', .1); }, boonTwist(P){ P.tone(740, .14, 'triangle', .035); P.tone(698, .2, 'triangle', .032, .09); },
  sandSink(P){ P.fnoise(.32, .07, Object.assign(band(1300, 380, 1.1), {attack:.05})); P.sweep(200, 90, .26, 'sine', .04); }, tileSet(P){ [0, .07, .13].forEach((d, i)=>{ P.sweep(210 - i * 30, 90, .07, 'triangle', .06, d); P.fnoise(.03, .06, Object.assign(band(1000 - i * 160, 500, 1.6), {delay:d})); }); }, tileCrumble(P){ P.fnoise(.24, .05, Object.assign(band(900, 260, 1.2), {crackle:.12})); },
  heatWobble(P){ P.sweep(392, 440, .16, 'sine', .03); P.sweep(440, 370, .2, 'sine', .028, .15); P.fnoise(.3, .02, Object.assign(band(1600, 2600, 2), {attack:.1})); }, slipSqueak(P){ P.sweep(1500, 820, .09, 'sine', .03); P.fnoise(.1, .03, Object.assign(band(2600, 1400, 2), {delay:.04})); }, dozeOff(P){ P.sweep(330, 196, .32, 'sine', .04); P.fnoise(.26, .02, band(500, 260)); }, inkPuff(P){ P.fnoise(.2, .07, low(900, 260)); P.sweep(300, 140, .14, 'sine', .04); },
  stoneThump(P){ P.fnoise(.09, .1, low(900, 200)); P.sweep(130, 60, .12, 'sine', .08); P.fnoise(.03, .04, Object.assign(band(1500, 900, 2), {delay:.07})); }, seaCrush(P){ P.fnoise(.26, .08, low(700, 180)); P.sweep(240, 90, .2, 'sine', .05); }, iceTick(P){ [0, .04, .09].forEach((d, i)=>{ P.tone(2637 + i * 300, .03, 'triangle', .024, d); P.fnoise(.015, .05, hiss(3800, d)); }); }, emberPat(P){ P.fnoise(.18, .05, Object.assign(band(1700, 700, 1), {crackle:.14})); P.sweep(260, 160, .12, 'triangle', .025); }, timberThud(P){ P.sweep(190, 80, .12, 'triangle', .09); P.fnoise(.08, .07, band(600, 300, 1.5)); P.tone(420, .04, 'square', .016, .02); }, bonk(P){ P.sweep(520, 260, .09, 'triangle', .07); P.fnoise(.03, .06, low(1400, 500)); },
});
M.CUES = Object.keys(CUES);
Object.assign(SPRITES, {
  dropB: {pal:{b:'#7fd0ff', h:'#ffffff', d:'#2f7fc4'}, rows:['.b.', 'bhb', 'bbb', '.d.']}, leech: {pal:{k:'#2a1420', r:'#8a2f4a', h:'#d8708a'}, rows:['.kkkk..', 'krhhrk.', 'krrrrrk', '.kkrrrk', '...kkk.']}, steam: {pal:{w:'rgba(240,248,255,.85)'}, rows:['.ww.', 'wwww', '.ww.']},
  ghost: {pal:{v:'rgba(214,226,255,.9)', k:'#2a2a4a', d:'rgba(150,170,230,.7)'}, rows:['..vvvv..', '.vvvvvv.', '.vkvvkv.', '.vvvvvv.', 'dvvvvvvd', '.vvvvvv.', '.vdvvdv.', '.d.dd.d.']}, magnet: {pal:{r:'#e0453a', w:'#eef4ff', k:'#5a1010'}, rows:['ww...ww', 'rr...rr', 'rr...rr', 'rrr.rrr', '.rrrrr.', '..kkk..']}, stoneB: {pal:{s:'#a9a294', h:'#d8d2c4', d:'#5d564a'}, rows:['.hhh.', 'hsssd', 'sssdd', '.ddd.']},
  mudB: {pal:{s:'#8a5f38', h:'#b98a58', d:'#4a2f18'}, rows:['.hhh.', 'hsssd', 'sssdd', '.ddd.']}, ink: {pal:{k:'rgba(24,18,38,.92)', v:'rgba(70,56,110,.85)'}, rows:['..kk..', '.kkvk.', 'kkkkkk', 'kvkkkk', '.kkkv.', '..kk..']}, noX: {pal:{r:'#ff5a4a', d:'#7a140c'}, rows:['r...r', 'rr.rr', '.rrr.', 'rr.rr', 'd...d']}, wind: {pal:{w:'rgba(236,246,255,.95)', c:'rgba(170,210,240,.8)'}, rows:['..wwwwwww.', '.......w.w', 'cccccc...w', '......c.w.', '.wwwwww...']},
});
const rise = (dx, dy, a)=> [{transform:'translate(0,0)', opacity:0}, {transform:`translate(${(dx || 0) * .3}px, ${dy * .3}px)`, opacity:a || 1, offset:.25}, {transform:`translate(${dx || 0}px, ${dy}px)`, opacity:0}];
M.leechSip = function(t, o){ const c = begin(t); if(!c) return NONE(); const px = pxFor(c.w), sp = speedOf(o), x = c.x + c.w * .3, y = c.y - c.h * .3;
  return all([fly('leech', x, y, px, [{transform:'scale(.8)', opacity:0}, {transform:'scale(1)', opacity:1, offset:.2}, {transform:'scale(1.35, 1.15)', opacity:1, offset:.7}, {transform:'scale(1)', opacity:0}], 420/sp, {ease:steps(6)})].concat((lowOf(o) ? [0] : [0, 1, 2]).map(i=> fly('drop', c.x - c.w * .1 + i * 4, c.y + c.h * .12, px, [{transform:'translate(0,0)', opacity:0}, {transform:'translate(0,0)', opacity:1, offset:.15}, {transform:`translate(${x - c.x + c.w * .1}px, ${y - c.y - c.h * .12}px) scale(.6)`, opacity:0}], 240/sp, {ease:steps(5), delay:i * 60/sp})))); };
M.leechDrop = function(t, o){ const c = begin(t); if(!c) return NONE(); const px = pxFor(c.w), sp = speedOf(o), y = c.y - c.h * .3; return all([fly('leech', c.x + c.w * .3, y, px, [{transform:'rotate(0)', opacity:1}, {transform:`translate(${c.w * .12}px, ${-c.h * .06}px) rotate(60deg)`, opacity:1, offset:.25}, {transform:`translate(${c.w * .24}px, ${c.h * .72}px) rotate(200deg)`, opacity:1, offset:.85}, {transform:`translate(${c.w * .24}px, ${c.h * .72}px) rotate(200deg)`, opacity:0}], 420/sp, {ease:'cubic-bezier(.4,0,.9,.7)'}), fly('dust', c.x + c.w * .54, y + c.h * .74, px, [{transform:'scale(.4)', opacity:0}, {transform:'scale(1.3)', opacity:1, offset:.4}, {transform:'scale(1.6)', opacity:0}], 200/sp, {delay:330/sp, ease:steps(4)})]); };
M.wetDrip = function(t, o){ const c = begin(t); if(!c) return NONE(); const px = pxFor(c.w), sp = speedOf(o); return all((lowOf(o) ? [0] : [-.3, .02, .28]).map((f, i)=> fly('dropB', c.x + f * c.w, c.y - c.h * .32, px, [{transform:'translateY(0)', opacity:0}, {transform:'translateY(2px)', opacity:1, offset:.2}, {transform:`translateY(${c.h * (.5 + i * .08)}px)`, opacity:1, offset:.9}, {transform:`translateY(${c.h * (.5 + i * .08)}px) scale(1.6,.4)`, opacity:0}], 380/sp, {ease:'cubic-bezier(.5,0,.9,.6)', delay:i * 55/sp}))); };
M.dryPuff = function(t, o){ const c = begin(t); if(!c) return NONE(); const px = pxFor(c.w), sp = speedOf(o); return all((lowOf(o) ? [0] : [-.22, .1, .3]).map((f, i)=> fly('steam', c.x + f * c.w, c.y - c.h * .1, px, rise(f * 14, -c.h * .5), 420/sp, {ease:steps(7), delay:i * 60/sp}))); };
M.hauntDrift = function(host, o){ const r = host && !RM() ? host.getBoundingClientRect() : null; if(!r || !r.width) return NONE(); const px = r.width < 600 ? 3 : 5, sp = speedOf(o); return all((lowOf(o) ? [0] : [0, 1, 2]).map(i=>{ const right = i % 2, x = r.left + r.width * (right ? .82 - i * .1 : .14 + i * .12), y = r.top + r.height * (.32 + i * .18); return fly('ghost', x, y, px, [{transform:'translate(0,0)', opacity:0}, {transform:`translate(${(right ? -1 : 1) * r.width * .08}px, -10px)`, opacity:.9, offset:.3}, {transform:`translate(${(right ? -1 : 1) * r.width * .17}px, 6px)`, opacity:.75, offset:.7}, {transform:`translate(${(right ? -1 : 1) * r.width * .26}px, -12px)`, opacity:0}], 760/sp, {ease:steps(14), delay:i * 90/sp}); })); };
M.tideWash = function(host, ebb, o){ const r = host && !RM() ? host.getBoundingClientRect() : null; if(!r || !r.width) return NONE(); const px = r.width < 600 ? 3 : 5, sp = speedOf(o), n = lowOf(o) ? 1 : r.width < 600 ? 5 : 7, y = r.top + r.height * .5; return all(Array.from({length:n}, (_, i)=> fly('crest', r.left + r.width * (i + .5) / n, y, px, ebb ? [{transform:'translateY(0)', opacity:0}, {transform:'translateY(0)', opacity:.95, offset:.25}, {transform:`translateY(${r.height * .3}px) scaleY(.4)`, opacity:0}] : [{transform:`translateY(${r.height * .34}px) scaleY(.4)`, opacity:0}, {transform:'translateY(0) scaleY(1.2)', opacity:.95, offset:.55}, {transform:'translateY(6px)', opacity:0}], 560/sp, {ease:steps(9), delay:i * 35/sp}))); };
M.slipSkid = function(t, o){ const c = begin(t); if(!c) return NONE(); const px = pxFor(c.w), sp = speedOf(o); nudge(t, [{translate:'0 0', rotate:'0deg'}, {translate:'9px 0', rotate:'5deg', offset:.35}, {translate:'-4px 0', rotate:'-2deg', offset:.7}, {translate:'0 0', rotate:'0deg'}], 340/sp); return fly('wind', c.x - c.w * .1, c.y + c.h * .46, px, [{transform:'translateX(0) scaleX(.3)', opacity:0}, {transform:'translateX(6px) scaleX(1)', opacity:1, offset:.3}, {transform:`translateX(${c.w * .3}px)`, opacity:0}], 320/sp, {ease:steps(6)}); };
M.magnetTug = function(t, o){ const c = begin(t); if(!c) return NONE(); const px = pxFor(c.w), sp = speedOf(o), ps = [fly('magnet', c.x, c.y - c.h * .28, px + 1, [{transform:'translateY(-8px) scale(.6)', opacity:0}, {transform:'translateY(0) scale(1)', opacity:1, offset:.3}, {transform:'translateY(3px)', opacity:1, offset:.75}, {transform:'translateY(0)', opacity:0}], 440/sp, {ease:steps(6)})]; if(!lowOf(o)) [[-1, .5], [1, .5], [-1, .1], [1, .1]].forEach(([s, f], i)=> ps.push(fly('glint', c.x + s * c.w * .55, c.y + f * c.h, px, [{transform:'translate(0,0)', opacity:0}, {transform:'translate(0,0)', opacity:1, offset:.2}, {transform:`translate(${-s * c.w * .45}px, ${-(f + .22) * c.h}px) scale(.5)`, opacity:0}], 260/sp, {delay:(80 + i * 30)/sp, ease:steps(6)}))); return all(ps); };
M.crossGust = function(t, o){ const c = begin(t); if(!c) return NONE(); const px = pxFor(c.w), sp = speedOf(o); return all((lowOf(o) ? [1] : [1, -1]).map((s, i)=> fly('wind', c.x - s * c.w * .3, c.y + (i ? .06 : -.2) * c.h, px, [{transform:`scaleX(${s}) translateX(0)`, opacity:0}, {transform:`scaleX(${s}) translateX(${c.w * .2}px)`, opacity:1, offset:.35}, {transform:`scaleX(${s}) translateX(${c.w * .62}px)`, opacity:0}], 340/sp, {ease:steps(7), delay:i * 90/sp}))); };
const TILE_BIT = {rubble:'stoneB', highGround:'stoneB', ice:'glint', mud:'mudB', deepWater:'dropB', lava:'flame', scorch:'flame', poison:'rot', gas:'steam', spores:'spore', camouflage:'leaf', trap:'splint', stage:'spark'}, TILE_CUE = {mud:'mudSplat', deepWater:'waterPlop', lava:'fireIgnite', scorch:'fireIgnite', camouflage:'bushRustle', spores:'sporePuff', ice:'iceCrack'};
M.tileLay = function(t, kind, o){ const c = t && !RM() ? centre(t) : null; if(!c || !c.w) return NONE(); const px = pxFor(c.w) + 1, sp = speedOf(o), b = TILE_BIT[kind] || 'stoneB'; return all((lowOf(o) ? [0] : [-.3, 0, .3, -.14, .16]).map((f, i)=> fly(b, c.x + f * c.w, c.y + c.h * (i > 2 ? .44 : .5), px, [{transform:`translateY(${-c.h * .8}px) rotate(${f * 120}deg)`, opacity:0}, {transform:`translateY(${-c.h * .5}px)`, opacity:1, offset:.2}, {transform:'translateY(0) rotate(0) scale(1.2,.7)', opacity:1, offset:.62}, {transform:'translateY(0) scale(1)', opacity:1, offset:.85}, {transform:'none', opacity:0}], 420/sp, {ease:'cubic-bezier(.5,0,.8,.6)', delay:i * 45/sp}))); };
M.tileCrumble = function(t, kind, o){ const c = t && !RM() ? centre(t) : null; if(!c || !c.w) return NONE(); const px = pxFor(c.w), sp = speedOf(o), b = TILE_BIT[kind] || 'stoneB'; return all((lowOf(o) ? [0] : [-.28, 0, .26]).map((f, i)=> fly(b, c.x + f * c.w, c.y + c.h * .34, px, [{transform:'none', opacity:1}, {transform:`translate(${f * 50}px, ${c.h * .2}px) rotate(${f * 260}deg) scale(.4)`, opacity:0}], 320/sp, {ease:steps(6), delay:i * 40/sp}))); };
M.noPay = function(t, o){ const c = begin(t); if(!c) return NONE(); const sp = speedOf(o); nudge(t, [{translate:'0 0'}, {translate:'-6px 0', offset:.2}, {translate:'6px 0', offset:.45}, {translate:'-4px 0', offset:.7}, {translate:'0 0'}], 300/sp); return fly('noX', c.x, c.y, pxFor(c.w) + 1, [{transform:'scale(1.7)', opacity:0}, {transform:'scale(1)', opacity:1, offset:.3}, {transform:'scale(1)', opacity:1, offset:.75}, {transform:'scale(.9)', opacity:0}], 380/sp, {ease:steps(6)}); };
M.inkCloud = function(t, o){ const c = begin(t); if(!c) return NONE(); const px = pxFor(c.w) + 1, sp = speedOf(o); return all((lowOf(o) ? [0] : [-.26, .24, -.04, .1]).map((f, i)=> fly('ink', c.x + f * c.w, c.y + (i % 2 ? .12 : -.1) * c.h, px, [{transform:'scale(.2)', opacity:0}, {transform:'scale(1.3)', opacity:.95, offset:.4}, {transform:`translateY(${-c.h * .14}px) scale(1.8)`, opacity:0}], 460/sp, {ease:steps(7), delay:i * 50/sp}))); };
M.fallOn = function(t, sprite, o){ const c = begin(t); if(!c) return NONE(); const px = pxFor(c.w) + 1, sp = speedOf(o); return all((lowOf(o) ? [0] : [-.2, .18, 0]).map((f, i)=> fly(sprite, c.x + f * c.w, c.y - c.h * .1, px, [{transform:`translateY(${-c.h * .7}px)`, opacity:0}, {transform:`translateY(${-c.h * .4}px)`, opacity:1, offset:.25}, {transform:'translateY(0) scale(1.15,.8)', opacity:1, offset:.7}, {transform:`translate(${f * 90}px, ${c.h * .24}px) rotate(${f * 300}deg)`, opacity:0}], 360/sp, {ease:'cubic-bezier(.4,0,.9,.7)', delay:i * 40/sp}))); };
M.stamp = function(t, sprite, o){ const c = begin(t); if(!c) return NONE(); return fly(sprite, c.x, c.y - c.h * .16, pxFor(c.w) + 1, [{transform:'translateY(10px) scale(.4)', opacity:0}, {transform:'translateY(-4px) scale(1.25)', opacity:1, offset:.35}, {transform:'translateY(0) scale(1)', opacity:1, offset:.75}, {transform:'translateY(4px) scale(.9)', opacity:0}], 400/speedOf(o), {ease:steps(7)}); };
M.droop = function(t, o){ const c = begin(t); if(!c) return NONE(); return fly('sword', c.x, c.y - c.h * .14, pxFor(c.w) + 1, [{transform:'rotate(-45deg)', opacity:0}, {transform:'rotate(-45deg)', opacity:1, offset:.25}, {transform:'rotate(80deg)', opacity:1, offset:.65}, {transform:`translateY(${c.h * .2}px) rotate(95deg)`, opacity:0}], 440/speedOf(o), {ease:steps(8)}); };
M.fieldDrift = function(host, sprite, dir, o){ const r = host && !RM() ? host.getBoundingClientRect() : null; if(!r || !r.width) return NONE(); const px = r.width < 600 ? 3 : 4, sp = speedOf(o), n = lowOf(o) ? 2 : 6; return all(Array.from({length:n}, (_, i)=> fly(sprite, r.left + r.width * (.1 + i * .8 / Math.max(1, n - 1)), r.top + r.height * (.35 + (i % 3) * .16), px, [{transform:`translateY(${-dir * 16}px) scale(.6)`, opacity:0}, {transform:'translateY(0) scale(1)', opacity:.95, offset:.4}, {transform:`translateY(${dir * 30}px) scale(${dir > 0 ? .5 : 1.1})`, opacity:0}], 560/sp, {ease:steps(9), delay:(i % 3) * 60/sp}))); };
const EXFX_STATUS = {en20Soak:['wetPlip', 'wetDrip'], en20Dry:['dryOff', 'dryPuff'], magnet:['magnetHum', 'magnetTug'], crosswind:['crossPuff', 'crossGust'], phaseFade:['phaseSigh'], inspiredSpent:['inspireSpent'], smokeScreen:['inkPuff', 'inkCloud'], bludgeon:['bonk'],
  enfeeble:[null, 'droop'], haste:[null, 'crossGust'], excavate:[null, 'stamp', 'bone'], exploitHit:['lockOn', 'stamp', 'cross'], bulwark:['stoneThump'], endurance:[null, 'stamp', 'shield'], sharpen:[null, 'stamp', 'blade'], temper:[null, 'stamp', 'hammer'], permafrost:[null, 'fallOn', 'glint'], petrify:['stoneThump', 'fallOn', 'stoneB'], octolash:['whoosh', 'crossGust'], hugeLock:['deny'], counter:['trigClash'], sweepWide:[null, 'stamp', 'arc'], en20Thaw:['wetPlip', 'wetDrip']};
const EXFX_HIT = {landslideHit:['stoneThump', 'stoneB'], stalactiteHit:['stoneThump', 'stoneB'], timberfallHit:['timberThud', 'splint'], crushingHit:['seaCrush', 'dropB'], hailHit:['iceTick', 'glint'], ashRainCastle:['emberPat', 'flame'], glassHit:['iceTick', 'glint'], petrify:['stoneThump', 'stoneB'], comet:['stoneThump', 'flame'], lavaSpoutHit:['emberPat', 'flame'], immolation:['emberPat', 'flame']};
const EXFX_AIR = {rain:'rainPatter', mirage:'heatWobble', quicksandSink:'sandSink', quicksand:null, lavaSpout:null, sporeCloud:null, deepWater:null, graspingBriars:null, highGround:null, consternation:'boonTwist', cometRain:'whoosh', eruptionReset:'tileCrumble', wildfire:'flameUp'}, EXFX_DRIFT = {quicksand:['dust', 1], sporeCloud:['spore', -1], deepWater:['dropB', -1], graspingBriars:['vine', -1], consternation:['bang', -1], highGround:['stoneB', -1], lavaSpout:['flame', -1]}, EXFX_TRIG = {perTurn:'turnTick', onHit:'hitAnswer', onHealed:'healAnswer', onHeal:'healAnswer', onAllyPlayed:'allyCall', onAllyStruck:'allyCall'  , onAction:'hitAnswer', onPitch:'allyCall'};
function exfxEvent(ev, env, o, rm){ const T = ev.type, K = ev.kind, el = env.el, bf = ()=> document.getElementById('battlefieldEl'), look = (at, f)=>{ if(!rm && f) env.at(at, f); }, on = (u, ms, cue, f, key)=>{ const t = el(u); if(!env.once('exfx-' + key + (u == null ? '' : ':' + u))) return; if(cue && env.once('exfx-snd-' + key)) env.at(ms, ()=> sndAt(t, cue)); if(t && f) look(ms, ()=>{ if(t.isConnected) typeof f === 'string' ? M[f](t, o) : f(t); }); };
  if(T === 'statusFx'){ const r = EXFX_STATUS[K]; if(r) on(ev.targetUid != null ? ev.targetUid : ev.attUid, 0, r[0], r[2] ? t=> M[r[1]](t, r[2], o) : r[1], K); else if(K === 'hibernate' && ev.on) on(ev.targetUid, 0, 'dozeOff', null, K); return; }
  if(T === 'triggerFired'){ if(EXFX_TRIG[ev.hook] && !(ev.hook === 'onAllyPlayed' && env.fxOf(ev.defId).packHowl)) hookNow(EXFX_TRIG[ev.hook]); return; }
  if(T === 'fieldTick'){ const F = ev.field, h = EXFX_HIT[F]; if(h && /Castle$/.test(F)){ if(env.once('exfx-' + F)){ const c = hq(ev.side); sndAt(c, h[0]); if(c) look(0, ()=> M.fallOn(c, h[1], o)); } return; } if(h) return on(ev.uid != null ? ev.uid : ev.targetUid, 0, h[0], ev.uid != null || ev.targetUid != null ? t=> M.fallOn(t, h[1], o) : null, F);
    if(F === 'haunted'){ if(env.once('exfx-haunt')){ sndAt(null, 'hauntMoan'); look(0, ()=> M.hauntDrift(bf(), o)); } return; } if(!(F in EXFX_AIR) || !env.once('exfx-' + F)) return; if(EXFX_AIR[F]) sndAt(null, EXFX_AIR[F]); const d = EXFX_DRIFT[F]; if(d) look(0, ()=> M.fieldDrift(bf(), d[0], d[1], o)); return; }
  if(T === 'season'){ if(env.once('exfx-season')){ sndAt(null, 'leafSwirl'); look(0, ()=> M.fieldDrift(bf(), 'leaf', 1, o)); } return; } if(T === 'lumber' && ev.field){ look(0, ()=> M.fieldDrift(bf(), 'splint', 1, o)); return; } if(T === 'devilry'){ const t = el(ev.uid) || hq(ev.side); if(t && env.once('exfx-dev' + ev.uid)) look(0, ()=> M.stamp(t, 'flame', o)); return; }
  if((ZN_ART[K] && /^floor(Set|Tick|End)$/.test(T)) || T === 'teleport' || T === 'curseBurst') return;
  if(T === 'devour') return on(ev.uid != null ? ev.uid : ev.attUid, 0, 'berryMunch', null, T); if(T === 'darkCast') return on(ev.uid, 0, 'nightSwell', t=> M.stamp(t, 'moon', o), T); if(T === 'floorTick' && !['mud', 'ice', 'lava', 'poison', 'gas'].includes(K)) return on(ev.uid, 0, TILE_CUE[K] || 'tileSet', t=> M.fallOn(t, TILE_BIT[K] || 'stoneB', o), 'tick' + K);
  if(T === 'injury') return on(ev.uid, 520, null, t=> M.stamp(t, 'shardR', o), T);
  if(T === 'parasiteDrain') return on(ev.targetUid, 0, 'leechSip', 'leechSip', T); if(T === 'parasiteDrop') return on(ev.hostUid != null ? ev.hostUid : ev.targetUid, 120, 'leechDrop', 'leechDrop', T);
  if(T === 'crabClaw') return on(ev.attUid, 60, 'crabSnip', null, T); if(T === 'bleedFade') return on(ev.uid != null ? ev.uid : ev.targetUid, 0, 'scabClose', null, T); if(T === 'fuse') return on(ev.uid, 0, 'fuseHiss', null, T);
  if(T === 'confusedWhiff') return on(ev.uid, 0, 'fizzPop', null, T); if(T === 'slipFizzle') return on(ev.uid, 0, 'slipSqueak', 'slipSkid', T); if(T === 'boonFire') return on(ev.uid, 0, 'boonTwist', null, T); if(T === 'sk2' && K === 'cantPay') return on(ev.uid, 0, 'deny', 'noPay', K);
  if(T === 'fortify'){ if(!ev.neg && env.once('exfx-fort' + ev.side)) sndAt(null, 'wallSet'); return; } if(T === 'bossGimmick'){ if(env.once('exfx-gim')) sndAt(null, 'gimmickSting'); return; }
  if(T === 'tide' && !ev.moonpull && env.once('exfx-tide')){ const ebb = ev.tide === 'ebb'; env.at(380, ()=> snd('tideLap')); if(!lowOf(o) || !boardCards().some(c=>{ const f = env.fxOf(c.getAttribute('data-defid')); return f.tide || f.tideGrant; })) look(200, ()=> M.tideWash(bf(), ebb, o)); return; }
  if((T === 'floorSet' || T === 'floorEnd') && !(ev.hidden && typeof tiles1Hidden === 'function' && tiles1Hidden(ev.side === 'B' ? 2 : 1))){ if(T === 'floorEnd' && ev.why === 'wind') return; const t = typeof w2CellEl === 'function' && (w2CellEl(ev.pid, ev.slot) || el((tiles1UnitAt(ev.pid, ev.slot) || {}).uid)) || el(ev.uid), set = T === 'floorSet'; if(env.once('exfx-' + T + K)) sndAt(t, set ? TILE_CUE[K] || 'tileSet' : 'tileCrumble'); if(t && env.once('exfx-' + T + ev.pid + ':' + ev.slot)) look(0, ()=> M[set ? 'tileLay' : 'tileCrumble'](t, K, o)); }
}
M.exfxEvent = exfxEvent;
CUES.lastBlow = P=>{ P.sweep(190, 120, .2, 'triangle', .05); P.fnoise(.14, .06, band(500, 2600)); P.tone(196, .1, 'triangle', .05, .3); P.fnoise(.05, .12, Object.assign(hiss(2600), {delay:.3})); P.sweep(260, 70, .14, 'sine', .11, .31); };
M.lastBlow = function(t, o){ const b = begin(t), r = o && o.from; if(!b || !r || !r.width) return 0; const sp = speedOf(o), px = pxFor(b.w) + 2, x = r.left + r.width / 2, y = r.top + r.height / 2, dx = b.x - x, dy = b.y - y, tilt = (dy > 0 ? 135 : -45) + Math.max(-40, Math.min(40, dx / 8));
  const stroke = (k, op)=> flyG('sword', x, y, px, [{transform:`translateY(${r.height * .2}px) rotate(-45deg) scale(.3)`, opacity:0}, {transform:`translateY(${-r.height * .16}px) rotate(${tilt - 30}deg) scale(1.3)`, opacity:op, offset:.4}, {transform:`translateY(${-r.height * .18}px) rotate(${tilt - 38}deg) scale(1.3)`, opacity:op, offset:.62}, {transform:`translate(${dx}px, ${dy}px) rotate(${tilt + 20}deg) scale(1.1)`, opacity:op, offset:.9}, {transform:`translate(${dx}px, ${dy}px) rotate(${tilt + 20}deg) scale(1.1)`, opacity:0}], 420/sp, {delay:k * 26/sp});
  stroke(0, 1); if(!lowOf(o)){ stroke(1, .45); stroke(2, .2); } return Math.round(375/sp); };
css('vr1', `.fxv-film{position:absolute; display:block; visibility:visible; overflow:hidden; pointer-events:none; contain:strict; z-index:25;} .fxv-film > canvas{display:block;} .fxv-film ~ .dmg-float .df-burst{visibility:hidden;}`);
const VR_C = {curse: ['#f0dcff', '#a855f7', '#4c1d95'], bleed: ['#ffe3dc', '#ff4638', '#96101e'], physical: ['#ffffff', '#ffe08a', '#f08a2c'], heat: ['#fff6c0', '#ffb02e', '#e23a16'], cold: ['#ffffff', '#bdeaff', '#3f9fe8'], shock: ['#ffffff', '#fff06a', '#f5a800'], poison: ['#f0ffb8', '#93e34c', '#35851f'],
  acid: ['#fbffc0', '#d4ee3a', '#7d9a12'], decay: ['#e8d8c0', '#a08060', '#54402e'], water: ['#ffffff', '#9fdcff', '#2f86d6'], magic: ['#ffffff', '#e0b0ff', '#9546ff'], steel: ['#ffffff', '#d3dfec', '#7f90a8'], crit: ['#ffffff', '#ffe45c', '#ff5a1f'], bark: ['#f3e2bd', '#b98a54', '#6a4526'], dust: ['#fff6e2', '#e6d3ab', '#b39a70']};
const VR_RIM = '#2a140c';
function vrPaint(kind, k, up, n, s){
  const C = VR_C[kind] || VR_C.physical, R = Math.ceil(13*k), N = 2*R + 1, out = []; let q = s*7919 + 17; const rn = ()=> (q = (q*1103515245 + 12345) & 0x7fffffff)/0x7fffffff;
  const S = v=> v*k, bits = Array.from({length: n}, (_, i)=>{ const rise = kind === 'heat' ? -1 : kind === 'acid' || kind === 'decay' ? 1 : up, a = (i + .5)/n*Math.PI + (rn() - .5)*.5;
    return {x: Math.cos(a)*S(3), y: 0, vx: Math.cos(a)*S(3.2 + rn()*2.4), vy: rise*Math.sin(a)*S(2.4 + rn()*2.6), c: C[1 + (i%2)], w: k > 1.2 && i%3 === 0 ? 2 : 1}; }), g = S(kind === 'poison' ? -.5 : kind === 'heat' ? -.35 : 1.05);
  for(let f = 0; f < 6; f++){ const a = new Array(N*N).fill(0), p = (x, y, c)=>{ x = Math.round(x) + R; y = Math.round(y) + R; if(x >= 0 && y >= 0 && x < N && y < N) a[y*N + x] = c; };
    const disc = (x0, y0, r, c)=>{ for(let y = -r; y <= r; y++) for(let x = -r; x <= r; x++) if(Math.abs(x) + Math.abs(y) <= r) p(x0 + x, y0 + y, c); };
    const ring = (x0, y0, r)=>{ for(let y = -r; y <= r; y++) for(let x = -r; x <= r; x++){ const d = Math.hypot(x, y); if(d <= r + .3) p(x0 + x, y0 + y, d > r - .9 ? C[2] : C[1]); } p(x0 - r*.4, y0 - r*.4, C[0]); };
    const ray = (t, r0, r1, w, o)=>{ const cx = Math.cos(t), cy = Math.sin(t); if(cy > .5) r1 *= k > 1.3 ? .5 : .62;   for(let r = r0; r <= r1; r += .4){ const u = (r - r0)/Math.max(1, r1 - r0), h = Math.max(.5, w*(1 - u)/2), z = o && o.zig ? (Math.floor(r/S(2.2))%2 ? 1 : -1)*S(.9) : 0, b = o && o.bend ? r*r/S(o.bend) : 0;
      for(let j = -h; j <= h; j += .5) p(cx*r - cy*(j + z), cy*r + cx*(j + z) + b, C[u < .4 ? 0 : u < .75 ? 1 : 2]); } };
    const gash = (o, x0, x1, w)=>{ for(let x = x0; x <= x1; x += .4){ const m = 1 - Math.abs((x - (x0 + x1)/2)/((x1 - x0)/2)); for(let j = 0; j <= w*m; j += .5) p(S(x), S(x*.62*-up + o) + j, C[m > .6 ? 0 : m > .3 ? 1 : 2]); } };
    const grow = f === 1 ? 1 : 1.12, from = f === 1 ? 1.5 : 6;
    if(f === 0){ disc(0, 0, Math.round(S(2.6)), C[1]); for(let i = 0; i < 4; i++) ray(Math.PI/4 + i*Math.PI/2, S(1), S(6), S(2.4)); disc(0, 0, Math.round(S(1.4)), C[0]); }
    else if(f < 3){
      if(kind === 'poison' || kind === 'acid' || kind === 'decay') [[-4, 1, 2.2], [3.5, -2, 3], [1.5, 4.5, 1.6], [-2, -5, 1.6], [6, 3, 1.2]].forEach(([x, y, r])=> ring(S(x*(f === 1 ? .85 : 1.35)), S(y*(f === 1 ? .85 : 1.35) + (kind === 'poison' ? -1 : 1)*(f - 1)*2), Math.max(1, Math.round(S(r*(f === 1 ? 1 : .8))))));
      else if(kind === 'heat') for(let i = 0; i < 5; i++) ray(-Math.PI/2 + (i - 2)*.48, S(from), S([7, 9, 11, 9, 7][i]*grow), S(3.4));
      else if(kind === 'water') for(let i = 0; i < 5; i++){ const t = -Math.PI/2 + (i - 2)*.55, r = S([8, 8, 9, 8, 8][i]*grow); ray(t, S(from), r, S(1.6), {bend: 34}); disc(Math.cos(t)*r, Math.sin(t)*r + r*r/S(34), Math.max(1, Math.round(S(.9))), C[1]); }
      else if(kind === 'cold') for(let i = 0; i < 6; i++){ const t = Math.PI/6 + i*Math.PI/3; ray(t, S(from), S(9.5*grow), S(1.5)); [1, -1].forEach(d=>{ const r = S(5.6*grow); for(let j = 0; j <= S(2.8); j += .5) p(Math.cos(t)*r + Math.cos(t + d*1.05)*j, Math.sin(t)*r + Math.sin(t + d*1.05)*j, C[1]); }); }
      else if(kind === 'shock') for(let i = 0; i < 4; i++) ray(-Math.PI/2 + .4 + i*Math.PI/2, S(from), S(11*grow), S(1.9), {zig: 1});
      else if(kind === 'bleed'){ [-2.8, 2.8].forEach(o=> f === 1 ? gash(o, -9, 9, S(2.6)) : (gash(o, -10, -4, S(1.4)), gash(o, 4, 10, S(1.4)))); }
      else for(let i = 0; i < 8; i++){ const long = i%2 === 0; ray(i*Math.PI/4 + (kind === 'magic' ? Math.PI/8 : 0), S(from), S((long ? 11.5 : kind === 'steel' ? 4 : 7)*grow), S(long ? 3 : 2.2)); }
      if(f === 1 && kind !== 'poison' && kind !== 'acid' && kind !== 'decay' && kind !== 'bleed') disc(0, 0, Math.round(S(2.4)), C[0]); }
    if(f > 1 && f < 6) bits.forEach(b=>{ const t = f - 1, x = b.x + b.vx*t*(1 - t*.07), y = b.y + b.vy*t + g*t*t*.5; if(f === 5 && b.w === 1 && b.c === C[2]) return; for(let i = 0; i < b.w; i++) for(let j = 0; j < b.w; j++) p(x + i, y + j, b.c); });
    const o = a.slice(); for(let y = 0; y < N; y++) for(let x = 0; x < N; x++) if(!a[y*N + x] && ((x && a[y*N + x - 1]) || (x < N - 1 && a[y*N + x + 1]) || (y && a[(y - 1)*N + x]) || (y < N - 1 && a[(y + 1)*N + x]))) o[y*N + x] = VR_RIM;
    out.push(o); }
  return {N, f: out};
}
const VR_FILMS = new Map(), VR_COLS = new Map(), vrRGBA = c=>{ let q = VR_COLS.get(c); if(!q){ const n = c[0] === '#' ? [1, 3, 5].map(i=> parseInt(c.slice(i, i + 2), 16)).concat(1) : c.match(/[\d.]+/g).map(Number); q = [n[0], n[1], n[2], Math.round((n[3] == null ? 1 : n[3])*255)]; VR_COLS.set(c, q); } return q; };
function vrFilm(key, paint){ let f = VR_FILMS.get(key); if(f) return f; const d = paint(), c = document.createElement('canvas'), g = c.getContext('2d'), W = d.W || d.N, H = d.H || d.N; c.width = W*d.f.length; c.height = H;
  const im = g.createImageData(c.width, H), px = im.data; d.f.forEach((a, i)=> a.forEach((col, j)=>{ if(!col) return; const q = vrRGBA(col), k = (((j/W) | 0)*c.width + i*W + j%W)*4; px[k] = q[0]; px[k + 1] = q[1]; px[k + 2] = q[2]; px[k + 3] = q[3]; })); g.putImageData(im, 0, 0);   f = {c, W, H, ax: d.ax == null ? W/2 : d.ax, ay: d.ay == null ? H/2 : d.ay, n: d.f.length}; VR_FILMS.set(key, f); return f; }
function vrRun(host, f, px, x, y, ms, hold){
  const b = document.createElement('i'), c = document.createElement('canvas'), W = f.W*px, H = f.H*px, T = ms.reduce((a, v)=> a + v, 0); let at = 0; b.className = 'fxv-film'; b.setAttribute('aria-hidden', 'true');
  c.width = f.c.width; c.height = f.H; c.getContext('2d').drawImage(f.c, 0, 0); c.style.cssText = `width:${W*f.n}px; height:${H}px; image-rendering:pixelated;`;
  b.style.cssText = `width:${W}px; height:${H}px; left:${x}; top:${y}; margin:${-f.ay*px}px 0 0 ${-f.ax*px}px;${host === document.body ? ' position:fixed; z-index:1190;' : ''}`; b.append(c); host.append(b);
  const kf = ms.map((v, i)=>{ const k = {transform: `translateX(${-i*W}px)`, offset: at/T, easing: 'step-end'}; at += v; return k; }).concat({transform: `translateX(${-(ms.length - 1)*W}px)`, offset: 1});
  const a = c.animate(kf, {duration: T, fill: 'forwards'}), end = ()=> b.remove(); a.oncancel = end; a.onfinish = ()=> hold ? setTimeout(end, hold) : end();
  let more = 2; const sweep = ()=>{ if(b.isConnected && a.playState === 'running' && !document.hidden && more--) setTimeout(sweep, 600); else end(); }; setTimeout(sweep, T + (hold || 0) + 600);   return b; }
const VR_SIZE = d=> d >= 13 ? 2 : d >= 8 ? 1.7 : d >= 4 ? 1.2 : .85, VR_BITS = d=> d >= 8 ? 13 : d >= 4 ? 8 : 5;
let vrN = 0;
M.contact = function(el, o){ o = o || {}; const d = o.dmg || 0, sp = speedOf(o), low = o.level === 'low';
  const kind = o.blocked ? 'steel' : VR_C[o.type] && o.type !== 'physical' ? o.type : o.crit ? 'crit' : 'physical', k = o.blocked ? 1 : Math.min(2.2, VR_SIZE(d) + (o.kill ? .25 : 0) + (o.crit ? .3 : 0)), n = Math.round((VR_BITS(d) + (o.kill ? 7 : 0))*(o.level === 'high' ? 1 : .6));
  const v = vrN++ % 3, up = o.up ? -1 : 1, f = vrFilm(['hit', kind, k.toFixed(2), up, n, v].join(), ()=> vrPaint(kind, k, up, n, v)), ms = [34, Math.max(34, o.stop || 50), 50, 55, 55, 60].map(t=> t/sp);
  vrRun(el, f, o.px || 4, (50 + (d < 8 ? [-7, 6, 0][v] : 0)) + '%', o.y || (d < 8 ? '33%' : '30%'), low ? ms.slice(0, 3) : ms); return 1; };
const VR_GROUND = {dust: ['#fff6e2', '#e6d3ab', '#b0946a', '#6f5636'], snow: ['#ffffff', '#e6f2fb', '#b4cfe4', '#6d8fae'], water: ['#ffffff', '#b8e4ff', '#5fb0e8', '#23618f']};
function vrDust(ground, half, k, o, s){
  const C = VR_GROUND[ground] || VR_GROUND.dust, reach = Math.ceil(half + 12*k), up = o.glint ? o.h + 8 : Math.ceil(8*k) + 2, W = 2*reach + 1, H = up + Math.ceil(6*k) + 3, f = []; let q = s*7919 + 5; const rn = ()=> (q = (q*1103515245 + 12345) & 0x7fffffff)/0x7fffffff;
  const cl = [-1, 1].flatMap(d=> [0, 1, 2].map(i=> ({d, x: half - 2 - i*2.5*k, v: (2.6 - i*.6)*k*(.85 + rn()*.3), y: i*1.1*k, r: (1 - i*.2)*(.85 + rn()*.3)}))), cr = o.crack ? [.18, .55, 2.55, 2.95, 1.3].map(t=> ({t: t + (rn() - .5)*.2, L: (7 + rn()*4)*k})) : [];
  for(let i = 0; i < 6; i++){ const a = new Array(W*H).fill(0), p = (x, y, c)=>{ x = Math.round(x) + reach; y = Math.round(y) + up; if(x >= 0 && y >= 0 && x < W && y < H) a[y*W + x] = c; }, t = i + 1;
    if(i < 5) cr.forEach(({t: g, L}, n)=>{ for(let r = 0; r < Math.min(L, L*(i + 1)/2); r += .5){ if(i === 4 && Math.round(r) % 3) continue; const j = (Math.floor(r/2.2) + n) % 2 ? .8 : -.8, x = Math.cos(g)*r*1.5 + j, y = Math.sin(g)*r*.45 + 1; p(x, y, '#2a180c'); p(x, y + 1, C[2]); } });
    cl.forEach(b=>{ const r = [2.2, 3.1, 3, 2.3, 1.5, .7][i]*k*b.r, X = b.d*(b.x + b.v*t*(1 - t*.06)), Y = -b.y - t*.45*k; for(let y = -r - 1; y <= r + 1; y++) for(let x = -r - 1; x <= r + 1; x++){ const d = Math.hypot(x, y*1.15); if(d <= r + .9 && Y + y < 2.5*k) p(X + x, Y + y, d > r ? C[3] : y < -r*.25 ? C[0] : y < r*.45 ? C[1] : C[2]); } });
    if(o.glint && i < 4) [-1, 1].forEach(d=> [[1, .55], [.45, 1]].forEach(([vx, vy])=>{ const a0 = [0, 1.5, 4, 6.5][i], a1 = [2.5, 5.5, 7.5, 8][i]; for(let r = a0; r <= a1; r += .5) p(d*(half + vx*r), -o.h - vy*r*.8, r > a1 - 1.6 ? '#ffb52e' : '#fff0a8'); }));
    f.push(a); }
  return {W, H, ax: reach + .5, ay: up + .5, f}; }
const VR_LAND = [.55, .85, 1.1, 1.4], VR_FALL_MS = [40, 50, 55, 60, 60, 70];
M.land = function(el, o){ o = o || {}; const w = Math.max(0, Math.min(3, o.w | 0)), low = o.level === 'low', glint = !low, f = vrFilm(['land', o.ground, w, glint, vrN % 2].join(), ()=> vrDust(o.ground, 12, VR_LAND[w], {crack: w > 1, glint, h: 29}, vrN % 2)), sp = speedOf(o); vrN++;
  vrRun(el, f, 4, '50%', w > 1 ? '110%' : '97%'  , (low ? VR_FALL_MS.slice(0, 3) : VR_FALL_MS).map(t=> t/sp)); return 1; };
M.fell = function(el, o){ o = o || {}; const r = tileOf(el).getBoundingClientRect(), low = o.level === 'low', px = Math.max(.75, r.width/24), sp = speedOf(o); if(!r.width) return 0;
  vrRun(document.body, vrFilm(['fell', o.ground].join(), ()=> vrDust(o.ground, 7, .9, {}, 1)), px, (r.left + r.width/2).toFixed(1) + 'px', (r.bottom - 3).toFixed(1) + 'px', (low ? VR_FALL_MS.slice(0, 3) : VR_FALL_MS).map(t=> t/sp)); return 1; };
function vrCracks(W, H, s){ const f = []; let q = s*7919 + 11; const rn = ()=> (q = (q*1103515245 + 12345) & 0x7fffffff)/0x7fffffff, x0 = W*.52, y0 = H*.36, pts = [];
  const run = (x, y, t, L, g)=>{ for(let r = 0; r < L; r++){ if(rn() < .3) t += (rn() - .5)*1.5; x += Math.cos(t); y += Math.sin(t); pts.push([Math.round(x), Math.round(y), g + r]); if(L > 9 && rn() < .13) run(x, y, t + (rn() < .5 ? -.9 : .9), L*.45, g + r); } };
  for(let i = 0; i < 6; i++) run(x0, y0, i*Math.PI/3 + rn()*.7, W*(.5 + rn()*.35), 0);
  [4, 10, 99].forEach(n=>{ const a = new Array(W*H).fill(0), p = (x, y, c)=>{ if(x >= 0 && y >= 0 && x < W && y < H) a[y*W + x] = c; }; pts.forEach(([x, y, g])=>{ if(g < n) p(x + 1, y + 1, '#f6dfae'); }); pts.forEach(([x, y, g])=>{ if(g < n){ p(x, y, '#1c0f0a'); if(g < 5) p(x + 1, y, '#1c0f0a'); } }); f.push(a); });
  return {W, H, ax: 0, ay: 0, f}; }
M.shatter = function(el, o){ o = o || {}; const t = tileOf(el), w = t.offsetWidth, h = t.offsetHeight; if(!w || !h) return 0; const px = Math.max(1.5, w/30), W = Math.round(w/px), H = Math.round(h/px);
  vrRun(t, vrFilm(['shatter', W, H].join(), ()=> vrCracks(W, H, 3)), px, '0px', '0px', [50, 60, 60], 2600); return 1; };
const ZN_ART = {
  healing:   ['....111....|....111....|....111....|....111....|11111w11111|1111www1111|11111w11111|....111....|....111....|....111....|....111....', '..1..|..1..|11111|..1..|..1..'],
  cleansing: ['...1111....|..1....1...|.1.w....1..|.1......1..|.1......1..|.1......1..|..1....1.11|...1111.1..|.11.....1..|1w.1.....11|.11........', '.11..|1w.1.|1..1.|.11.1|...1w'],
  armoured:  ['.1...1...1.|112.112.112|112.112.112|33333333333|112.112.112|112.112.112|112.112.112|33333333333|112.112.112|112.112.112|112.112.112', '.1.1.|12121|33333|12121|12121'],
  sharpening:['.....w.....|....w12....|....w12....|....w12....|....w12....|....w12....|....w12....|.333333333.|....323....|....323....|....333....', '..1..|.111.|11.11|1...1|.....'],
  power:     ['.......11..|......11...|.....11....|....11.....|...111111..|..111111...|.....11....|....11.....|...11......|..11.......|.1.........', '...1.|..1..|.111.|..1..|.1...'],
  mist:      ['...........|..1111.....|.111111.11.|11111111111|...........|.....222...|.22.222222.|22222222222|...........|..1111.111.|11111111111', '.11..|1..11|.....|11..1|..11.'],
  fragile:   ['..1111..11.|.1111..1111|1111..11111|111..111111|1111..11111|11111..1111|111111..111|11111..1111|1111..11111|.111.11111.|..1..1111..', '1..1.|.11..|..111|.1..1|1....'],
  weak:      ['...11111...|...11111...|...11111...|...11111...|...11111...|11111111111|.111111111.|..1111111..|...11111...|....111....|.....1.....', '1...1|11.11|.111.|..1..|.....'],
  spikes:    ['.....w.....|.w...1...w.|.1..112..1.|.1..112..1.|112.112.112|112.112.112|112.112.112|11211121112|11211121112|33333333333|...........', '.....|1...1|1.1.1|12121|12121'],
  acidSlime: ['..1111111..|.11w111111.|11w11111111|11111111111|11211111211|11.111.1111|.1.111..11.|...11....1.|....1......|.1.......1.|....1......', '11111|11211|.1.11|.1..1|...1.'],
  web:       ['1....1....1|.1...1...1.|..1111111..|..11.1.11..|..1.1w1.1..|11111111111|..1.1w1.1..|..11.1.11..|..1111111..|.1...1...1.|1....1....1', '1.1.1|.111.|11111|.111.|1.1.1'],
  powder:    ['..1.....1..|.....w.....|1..1...1..1|.....1.....|..1.111.1..|....111....|...11111...|..1111111..|.111111111.|11121112111|33333333333', '1...1|..1..|.1.1.|..1..|1...1'],
  putrid:    ['..1...1...1|.1...1...1.|1...1...1..|.1...1...1.|..1...1...1|...........|...22222...|.222222222.|22322232222|22222222222|.222222222.', '.1..1|1..1.|.1..1|22222|23232'],
  bounty:    ['...11111...|..1222221..|.122212221.|12221112221|12111111121|12211111221|12221112221|12211211221|.121222121.|..1222221..|...11111...', '.111.|1.w.1|1www1|1.w.1|.111.'],
  curse:     ['...........|...11111...|.11.....11.|1...www...1|1..w333w..1|1..w333w..1|1...www...1|.11.....11.|...11111...|...1.1.1...|..1..1..1..', '.111.|1.w.1|1w3w1|1.w.1|.1.1.'],
  sun:       ['.....1.....|.1...1...1.|..1.....1..|....111....|...1www1...|11.1www1.11|...1www1...|....111....|..1.....1..|.1...1...1.|.....1.....', '1.1.1|.www.|1www1|.www.|1.1.1'],
  shade:     ['...111.....|..11.....w.|.11........|.11.....w..|111........|111........|111.......1|.111....11.|.111111111.|...11111...|...........', '.11..|11..w|11...|111.1|.111.'],
  puddle:    ['.....1.....|.....1.....|....111....|...11111...|...1w111...|....111....|...........|..2222222..|22.......22|...22222...|...........', '..1..|.111.|.1w1.|.....|11111'],
  teleport:  ['...1.......|..11.......|.1111111111|.1111111111|..11.......|...1...1...|.......11..|1111111111.|1111111111.|.......11..|.......1...', '.1...|1111.|.....|.1111|...1.']};
const ZN_TEX = {
  healing: [['#9ec0b2', '#8bb3a8', '#83aaa1', '#7ba79f', '#799e97', '#6c9692', '#648a85', '#4c6a69'], '4576666523333322236666626435751126433332564554667146066654665423254163112676061754565664225500540112671467523652244246566521356750763226521234456534666677616555520133232101122410276665566531133341011251100665535634651233411113534226663651003730312311251256656455100125601015345422233450511133046112033433332322512032114761410433332156633662121667653102344205624634766777762521112431075247417776661242313224011776673215631366331122021041777512255666424113332331131541315211134301433233221113453320032000133554234321133443333443333461064233333333555532331005200462333332344200533431156246523111233331002611123166663330111022014465111321454133321011342056644453122500432312116653741400044014552202414566632002100462255320451666656600465125026500326566666667241026560052540436666666677200053466552515067666667714000640064241451577666776014357504500601556777777641046215565263024566777764302633546336201145005666553106641215334200360046453207036000005545404565652111271064000154006552453141321270176664022016530011665504645510150452652125235452477777777777777777777777777'],
  armoured: [['#af8d60', '#a9885b', '#a68058', '#9a7b53', '#8f6f4e', '#7f6245', '#6b5039', '#4e3827'], '6441111043242331143111134664531213543422434441112546725313143514314342411134377465310465142243455343466776654456663322345676545667757766676634223356766566677565554566452223466555566776633314664323345665555667766566566643212257644346676441322354321002154132144661143133222320121112232106644433333222102024444444466345555554000000464454555773333334630000205633234336744444445500002057777777777777777775010001266666666764555455410000000120012106602222000000000001113203266212320110100000000043142650110000100000000000000216602310002300000000000013166021110001000002202000120661222221100000000000211216602122210000001100001201166344333221200000022013210674444544530201200223334547644332336500012204555544477555555565120020165443433677777777730221003544445567603333232122122136777667676344144242223212144443232564534343552221223431343456714334142533223344545334377453333555230131455133565776664456664323325665445667757655576633223346776566677666555665242223466555366776621215661422334662114667777666667614422447666666676341110143041023054111144677777777777777777777777777'],
  fragile: [['#946f50', '#8e6a4c', '#8b6749', '#856145', '#7c5a40', '#6c4c35', '#543927', '#3c271b'], '6312211135021111114512113631201211450212112152112244120540115441103304402124312156761145441342145001222104756750251465112145543111215767411354311342433404420201650125111111211333313346520410551311122112224204466235345032441331111027660212406722334223332121576621121066012303433421206656233152275101432145312557761144640570353104504266224611144640655300451205700432123055467750245000474047501115630057666764347401252112552210077777766772024111125512110577767777655423211110011206766776674045433260256000477677766754225220656767667776776776650420140430025776777666666400057610332007667766666677547652425214357666666676267761014441440576666666720045012223023120766666666022043111202222047766662065013420067432115775267302063243346675120574300675120364204666504356300306353042560575561354520240550351560755766643044021254302644216505767113511135254234453046414445031343421254210431056423060312441110550213521014354740153226512621143422121557245010576245314303411131552765021424513432414324312546741221161132132213333217641000001600000000000100277777777777777777777777777'],
};
const znMix = (a, b, t)=>{ const h = c=> [1, 3, 5].map(i=> parseInt(c.slice(i, i + 2), 16)), x = h(a), y = h(b); return '#' + x.map((v, i)=> Math.round(v + (y[i] - v)*t).toString(16).padStart(2, '0')).join(''); };
const znPal = c=> ({w: '#ffffff', 1: znMix(c, '#fffbe8', .68), 2: znMix(c, '#ffffff', .18), 3: znMix(c, '#140c08', .62)});
const ZN_DONE = new Set();
M.zoneGround = function(kind, c, good){
  if(ZN_DONE.has(kind)) return 1; if(!ZN_ART[kind] || typeof document === 'undefined') return 0;
  const W = 26, H = 41, cv = document.createElement('canvas'), g = cv.getContext('2d'), pal = znPal(c), bad = good !== 1 && good !== 0; if(!g) return 0; cv.width = W; cv.height = H;
  const soil = znMix(c, bad ? '#1c1216' : '#5a4a34', bad ? .55 : .3), soil2 = znMix(soil, bad ? '#000000' : '#ffffff', .14), J = [0, 1, 2, 3, 2, 1], cut = [4, 2, 1, 1];
  const inside = (x, y)=>{ if(x < 0 || y < 0 || x >= W || y >= H) return false; const X = Math.min(x, W - 1 - x), Y = Math.min(y, H - 1 - y); return bad ? X >= Math.min(2, J[y % 6]) && Y >= J[(x + 2) % 6] : good === 1 ? !(Y < 4 && X < cut[Y]) : true; };
  const put = (x, y, col)=>{ if(col){ const land = col === soil || col === soil2, tx = land && ZN_TEX[kind]; g.globalAlpha = tx ? .94 : land ? .8 : 1; g.clearRect(x, y, 1, 1); g.fillStyle = tx ? znMix(tx[0][tx[1][y*W + x]], soil, .42) : col; g.fillRect(x, y, 1, 1); } }, deep = (x, y, n)=>{ for(let dy = -n; dy <= n; dy++) for(let dx = -n; dx <= n; dx++) if(Math.abs(dx) + Math.abs(dy) <= n && !inside(x + dx, y + dy)) return false; return true; };
  for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){ if(!inside(x, y)) continue; const e1 = !deep(x, y, 1), e2 = !e1 && !deep(x, y, 2);
    put(x, y, good === 0 ? (e1 ? ((x + y) % 6 < 4 ? pal[1] : null) : (x*7 + y*13) % 17 === 0 ? soil2 : soil) : e1 ? (bad ? '#160b0d' : pal[3]) : e2 ? (bad ? pal[2] : '#ffeebc') : (x*7 + y*13) % 17 === 0 ? soil2 : soil); }
  const draw = (art, x0, y0, rim)=>{ const r = art.split('|'), at = (x, y)=> r[y] && r[y][x] && r[y][x] !== '.' ? r[y][x] : 0; for(let y = -1; y <= r.length; y++) for(let x = -1; x <= r[0].length; x++){ const v = at(x, y); if(v) put(x0 + x, y0 + y, pal[v]); else if(rim && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) put(x0 + x, y0 + y, pal[3]); } };
  draw(ZN_ART[kind][0], 7, 11, true); [2, 8, 13, 19].forEach(x=> draw(ZN_ART[kind][1], x, 34, false));
  let u = ''; try{ u = cv.toDataURL('image/png'); }catch(e){ return 0; } css('zg-' + kind, `.zn-g-${kind}{background-image:url(${u});}`); ZN_DONE.add(kind); return 1; };
const ZN_SIGNS = new Set();
M.zoneSign = function(kind, c, good){
  if(ZN_SIGNS.has(kind)) return 1; if(!ZN_ART[kind] || typeof document === 'undefined') return 0;
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), pal = znPal(c), bad = good !== 1 && good !== 0, art = ZN_ART[kind][0].split('|'); if(!g) return 0; cv.width = cv.height = 13; g.fillStyle = znMix(c, '#0c0806', .66);
  for(let y = 0; y < 13; y++) for(let x = 0; x < 13; x++){ const X = Math.min(x, 12 - x), Y = Math.min(y, 12 - y); if(good === 1 ? X + Y < 2 : bad ? (!X || !Y) && (x + y) % 2 : false) continue; g.fillRect(x, y, 1, 1); }
  art.forEach((r, y)=> [...r].forEach((v, x)=>{ if(v !== '.'){ g.fillStyle = v === '3' ? znMix(c, '#ffffff', .05) : pal[v]; g.fillRect(x + 1, y + 1, 1, 1); } }));
  let u = ''; try{ u = cv.toDataURL('image/png'); }catch(e){ return 0; }
  css('zsign', `.zn-sg.on{display:inline-block; flex:none; width:calc(13*var(--zs, 1.5px)); height:calc(13*var(--zs, 1.5px)); background-size:100% 100%; background-repeat:no-repeat; image-rendering:pixelated !important; vertical-align:middle; font-size:0; font-style:normal;} .zn-sg.on > *{display:none;} .bk-ico .zn-sg.on{--zs:2px;}`);
  css('zs-' + kind, `.zs-${kind}{background-image:url(${u});}`); ZN_SIGNS.add(kind); return 1; };
M.ZONE_KINDS = Object.keys(ZN_ART);
function znPaint(kind, c, good, m){
  const bad = good !== 1 && good !== 0, pal = znPal(c), big = m === 'burst', R = big ? 16 : 14, N = 2*R + 1, art = ZN_ART[kind][0].split('|'), out = [];
  for(let f = 0; f < 6; f++){ const a = new Array(N*N).fill(0), p = (x, y, col)=>{ x = Math.round(x) + R; y = Math.round(y) + R; if(x >= 0 && y >= 0 && x < N && y < N) a[y*N + x] = col; };
    const pic = (dy, thin, apart, flat)=>{ for(let y = 0; y < 11; y++) for(let x = 0; x < 11; x++){ const v = art[y][x]; if(!v || v === '.' || (thin && (x + y) % 2)) continue; p(x - 5 + (x < 5 ? -1 : 1)*(apart || 0), (flat ? Math.round((y - 5)/2) + 3 : y - 5) + dy + (y < 5 ? -1 : 1)*(apart ? apart*.6 : 0), pal[v]); } };
    const ring = (r, col, gap)=>{ const n = Math.ceil(r*9); for(let i = 0; i < n; i++){ const t = i/n*Math.PI*2, k = bad ? r*(Math.floor(i/n*24) % 2 ? .8 : 1) : r; if(gap && Math.floor(i/n*16) % 2) continue; p(Math.cos(t)*k, Math.sin(t)*k, col); } };
    const bits = (t, up)=>{ for(let i = 0; i < 8; i++){ const s = (i % 2 ? 1 : -1), x = s*(3 + i), y = up*(t*(1.6 + (i*37 % 5)*.3)) + (i*53 % 7) - 3; p(x, y, pal[1 + i % 2]); if(i % 3 === 0 && f < 5) p(x, y + 1, pal[2]); } };
    const go = good === 1 ? -1 : bad ? 1 : 0;
    if(m === 'lay'){ if(f === 0) ring(3, pal.w); else if(f === 1){ pic(0, 0, 0, 1); ring(7, pal[1]); } else if(f === 2){ pic(0); ring(11, pal[1]); } else if(f === 3){ pic(0); ring(13, pal[2], 1); } else if(f === 4){ pic(0, 1); bits(2, go || -1); } else bits(4, go || -1); }
    else if(m === 'act'){ const Y = (good === 1 ? [6, 3, 0, -1, -2] : bad ? [-6, -3, 0, 1, 1] : [2, 0, 0, 0, 0])[f]; if(f < 4) pic(Y, 0, 0, f === 0); else if(f === 4) pic(Y, 1); if(f > 1) bits(f - 1, go || -1); if(f === 2) ring(9, pal[1], 1); }
    else if(m === 'end'){ if(f === 0) pic(0); else if(f < 4) pic(f*f*.5, f === 3, f); if(f > 2) bits(f - 1, 1); }
    else { if(f < 5) pic(0, f === 4); [[6], [10, 6], [13, 9], [14, 12], [14], []][f].forEach((r, i)=> ring(r, i ? pal[2] : f < 2 ? pal.w : pal[1], f > 3)); if(f > 2) bits(f, -1); }
    const o = a.slice(); for(let y = 0; y < N; y++) for(let x = 0; x < N; x++) if(!a[y*N + x] && ((x && a[y*N + x - 1]) || (x < N - 1 && a[y*N + x + 1]) || (y && a[(y - 1)*N + x]) || (y < N - 1 && a[(y + 1)*N + x]))) o[y*N + x] = VR_RIM; out.push(o); }
  return {W: N, H: N, ax: R + .5, ay: R + .5, f: out}; }
M.zoneFilm = function(el, o){ if(!(el || o.at) || !ZN_ART[o.kind]) return 0; const r = o.at || tileOf(el).getBoundingClientRect(), low = o.level === 'low', sp = speedOf(o), ms = o.m === 'burst' ? [40, 60, 70, 80, 80, 70] : [40, 60, 90, 80, 60, 50]; if(!r.width) return 0;
  vrRun(document.body, vrFilm(['zone', o.kind, o.m].join(), ()=> znPaint(o.kind, o.c, o.good, o.m)), Math.max(2, Math.round(r.width/25)), (r.left + r.width/2).toFixed(1) + 'px', (r.top + r.height*(o.m === 'act' ? .32 : .42)).toFixed(1) + 'px', (low ? ms.slice(0, 4) : ms).map(t=> t/sp)); return 1; };
M.zoneCoins = function(from, to, o){ if(!from || !to || !from.width || !to.width) return 0; const n = o.level === 'low' ? 1 : Math.min(6, 2 + (o.n || 1)), sp = speedOf(o), f = vrFilm('zcoin', ()=>{ const pal = znPal('#c98a10'), a = new Array(81).fill(0); '...111...|..12221..|.1222w21.|.12w1w21.|.1221w21.|.12w1w21.|.1222w21.|..12221..|...111...'.split('|').forEach((r, y)=> [...r].forEach((v, x)=>{ if(v !== '.') a[y*9 + x] = v === '1' ? '#7a4a08' : v === 'w' ? '#fff2b8' : '#ffc93c'; })); return {W: 9, H: 9, ax: 4.5, ay: 4.5, f: [a]}; });
  const px = Math.max(2, Math.round(from.width/38)), x0 = from.left + from.width/2, y0 = from.top + from.height*.45, dx = to.left + to.width/2 - x0, dy = to.top + to.height/2 - y0;
  for(let i = 0; i < n; i++){ const b = vrRun(document.body, f, px, x0.toFixed(1) + 'px', y0.toFixed(1) + 'px', [560/sp], 0), s = (i - (n - 1)/2)*from.width*.22, up = -from.height*(.35 + .08*(i % 2)); if(!b) continue;
    b.animate([{transform: 'translate(0px, 0px)', opacity: 1, easing: 'cubic-bezier(.2,.7,.4,1)'}, {transform: `translate(${s.toFixed(1)}px, ${up.toFixed(1)}px)`, opacity: 1, offset: .32, easing: 'cubic-bezier(.6,0,.9,.6)'}, {transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`, opacity: 1, offset: .96}, {transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`, opacity: 0}], {duration: (420 + i*24)/sp, fill: 'forwards'}); }
  return n; };
M.zoneCue = k=>{ const S = soundKit(); if(S && typeof S[k] === 'function') S[k](); };
Object.assign(CUES, {
  signPost(P){ [0, .17].forEach((d, i)=>{ P.fnoise(.05, .13 - i*.03, {type:'lowpass', freq:1500, freqEnd:400, attack:.001, delay:d}); P.sweep(210 - i*20, 90, .12, 'sine', .13 - i*.02, d); P.tone(430 - i*40, .05, 'triangle', .05, d); }); [.3, .36, .41].forEach((d, i)=> P.fnoise(.025, .05 - i*.012, {type:'bandpass', freq:900, q:3, attack:.001, delay:d})); },
  clawRake(P){ [0, .055, .11, .165].forEach((d, i)=> P.fnoise(.2, .07 - i*.008, {type:'bandpass', freq:2600 - i*260, freqEnd:800, q:2.2, attack:.004, crackle:.05, delay:d})); P.sweep(140, 70, .3, 'sawtooth', .03, .02); },
  buoyBell(P){ [[0, .07], [.42, .045]].forEach(([d, v])=> [523, 1254, 1880, 2790].forEach((f, i)=> P.tone(f*(d ? .94 : 1), .9 - i*.18, 'sine', v/(1 + i*.8), d))); P.fnoise(.7, .04, {type:'lowpass', freq:900, freqEnd:300, attack:.25, delay:.05}); } });
Object.assign(CUES, {
  zoneGood(P){ P.tone(523, 0.12, 'triangle', 0.035); P.tone(784, 0.18, 'sine', 0.03, 0.07); P.fnoise(0.1, 0.02, {type:'highpass', freq:3200, attack:0.02}); },
  zoneBad(P){ P.sweep(300, 130, 0.18, 'triangle', 0.05); P.fnoise(0.12, 0.05, {type:'bandpass', freq:700, freqEnd:260, q:1.2, attack:0.004}); },
  zoneMove(P){ P.fnoise(0.22, 0.05, {type:'bandpass', freq:500, freqEnd:2400, q:1.2, attack:0.03}); P.sweep(260, 620, 0.16, 'sine', 0.035, 0.05); },
  zoneCurse(P){ P.sweep(220, 70, 0.4, 'sawtooth', 0.03); P.tone(311, 0.3, 'sine', 0.03, 0.04); P.fnoise(0.3, 0.07, {type:'lowpass', freq:900, freqEnd:200, attack:0.004}); },
  zoneBounty(P){ [0, 0.07, 0.14].forEach((d, i)=>{ P.tone(1568 + i*220, 0.07, 'square', 0.014, d); P.tone(2093 + i*220, 0.12, 'sine', 0.025, d + 0.02); }); },
});
M.CUES = Object.keys(CUES);
css('vr2', `.ico > .fxv-film{z-index:2;} .vr2-front{position:absolute; inset:0; z-index:0; overflow:hidden; pointer-events:none; contain:strict;} .vr2-ground{position:absolute; inset:0; z-index:0; pointer-events:none; background-size:100% 100%; image-rendering:pixelated !important; transition:opacity .45s;}`);
const vrRnd = s=>{ let q = s*7919 + 23; return ()=> (q = (q*1103515245 + 12345) & 0x7fffffff)/0x7fffffff; };
function vrPoison(W, H, s){ const f = [], rn = vrRnd(s), B = Array.from({length: 7}, (_, i)=> ({x: 2 + (i + .2 + rn()*.6)*(W - 4)/7, d: rn()*1.6, r: 1 + (i*5 % 3)*.55, v: 2.6 + rn()*1.6})), L = [.16, .34, .46, .48, .36, .2, .07];
  for(let t = 0; t < 7; t++){ const a = new Array(W*H).fill(0), p = (x, y, c)=>{ x = Math.round(x); y = Math.round(y); if(x >= 0 && y >= 0 && x < W && y < H) a[y*W + x] = c; }, top = x=> H - L[t]*H + Math.round(Math.sin(x*.7 + t*1.9)*.9);
    for(let x = 0; x < W; x++){ const y0 = Math.round(top(x)); for(let y = y0; y < H; y++) if(y === y0) p(x, y, '#e6ff9a'); else if(y === y0 + 1) p(x, y, '#8fd63c'); else if((x + y) % 2 || t > 1 && t < 4 && (x*3 + y) % 4) p(x, y, '#4a8f22'); }
    B.forEach(b=>{ const k = t - b.d; if(k < 0) return; const y = H - L[t]*H*.5 - k*b.v*H/22, R = b.r; if(y < H*.08 + b.d*3){ [[-2, 0], [2, 0], [0, -2], [0, 2]].forEach(([dx, dy])=>{ if(t < 6) p(b.x + dx, y + dy, '#c8f56a'); }); return; }
      for(let dy = -R - 1; dy <= R + 1; dy++) for(let dx = -R - 1; dx <= R + 1; dx++){ const d = Math.hypot(dx, dy); if(d <= R + .4) p(b.x + dx, y + dy, d > R - .5 ? '#2c5c12' : '#b6f25a'); } p(b.x - R*.35, y - R*.35, '#ffffff'); });
    f.push(a); }
  return {W, H, ax: 0, ay: 0, f}; }
function vrHeal(W, H, s, n){ const f = [], rn = vrRnd(s), cx = Math.round(W/2), Y = [.92, .62, .5, .46, .44, .42], k = n >= 6 ? 3 : n >= 3 ? 2 : 1, S = Array.from({length: 4 + k*2}, (_, i)=> ({x: (i % 2 ? W*.72 : W*.06) + rn()*W*.2, y: H*(.75 + rn()*.3), v: 1.8 + rn()*1.6, d: (i >> 1)*.5, b: i % 3 === 0}));
  for(let t = 0; t < 6; t++){ const a = new Array(W*H).fill(0), p = (x, y, c)=>{ x = Math.round(x); y = Math.round(y); if(x >= 0 && y >= 0 && x < W && y < H) a[y*W + x] = c; };
    if(t < 3) for(let x = 0; x < W; x++) for(let y = H - 1 - (t + 1)*2; y < H; y++) if((x + y + t) % 2) p(x, y, '#4fe07a');
    S.forEach(q=>{ const u = t - q.d; if(u < 0) return; const y = q.y - u*q.v*H/22; if(t === 5 && !q.b) return; p(q.x, y, '#eaffe0'); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy])=> p(q.x + dx, y + dy, '#57d66f')); });
    const y0 = Math.round(Y[t]*H), A = 3 + k, w = 1 + (k > 1 ? 1 : 0), thin = t === 5;
    for(let y = -A - 1; y <= A + 1; y++) for(let x = -A - 1; x <= A + 1; x++){ const inn = Math.abs(x) <= w && Math.abs(y) <= A || Math.abs(y) <= w && Math.abs(x) <= A, rim = !inn && (Math.abs(x) <= w + 1 && Math.abs(y) <= A + 1 || Math.abs(y) <= w + 1 && Math.abs(x) <= A + 1); if(thin && (x + y) % 2) continue;
      if(inn) p(cx + x, y0 + y, t < 2 || Math.abs(x) + Math.abs(y) < 2 ? '#ffffff' : x + y < 0 ? '#b9ffb0' : '#3fce5c'); else if(rim) p(cx + x, y0 + y, '#0f5a26'); }
    f.push(a); }
  return {W, H, ax: 0, ay: 0, f}; }
const artFilm = (el, o, key, paint, ms)=>{ const b = el && el.querySelector && el.querySelector('.card-tile > .ico'), w = b && b.offsetWidth, h = b && b.offsetHeight; if(!w || !h) return 0; b.querySelectorAll(':scope > .fxv-film').forEach(x=> x.remove()); const px = Math.max(2, Math.round(w/22)), W = Math.ceil(w/px), H = Math.ceil(h/px), v = vrN++ % 3, sp = speedOf(o);
  vrRun(b, vrFilm([key, W, H, v].join(), ()=> paint(W, H, v + 1)), px, '0px', '0px', (o.level === 'low' ? ms.filter((_, i)=> i % 2 === 0) : ms).map(t=> t/sp)); return 1; };
M.poisonBite = (el, o)=> artFilm(el, o || {}, 'poi', vrPoison, [40, 60, 80, 80, 70, 60, 50]);
M.healWell = (el, o)=>{ o = o || {}; const n = o.n || 3, k = n >= 6 ? 3 : n >= 3 ? 2 : 1; return artFilm(el, o, 'heal' + k, (W, H, s)=> vrHeal(W, H, s, n), [40, 60, 80, 90, 80, 60]); };
function vrLead(enemy){ const C = enemy ? ['#ffe0c8', '#ff6a5a', '#8c1224'] : ['#fffbe0', '#ffd24a', '#b0741a'], R = 27, N = 2*R + 1, f = []; for(let t = 0; t < 6; t++){ const a = new Array(N*N).fill(0), p = (x, y, c)=>{ x = Math.round(x) + R; y = Math.round(y) + R; if(x >= 0 && y >= 0 && x < N && y < N) a[y*N + x] = c; };
    const r = [12, 17, 21, 24, 26, 27][t], n = 28; for(let i = 0; i < n; i++){ const g = i/n*Math.PI*2; if(t > 2 && i % 2) continue; const q = t < 2 ? 2 : 1, x = Math.cos(g)*r, y = Math.sin(g)*r*.92; for(let dx = 0; dx <= q; dx++) for(let dy = 0; dy <= q; dy++) p(x + dx, y + dy, dx + dy === 0 ? C[0] : t < 3 ? C[1] : C[2]); }
    if(t < 3) for(let i = 0; i < 8; i++){ const g = i*Math.PI/4 + Math.PI/8; for(let d = r - 5 + t*2; d < r - 1; d++) p(Math.cos(g)*d, Math.sin(g)*d*.92, C[1]); } f.push(a); }
  return {W: N, H: N, ax: R + .5, ay: R + .5, f}; }
M.leaderRing = function(el, o){ o = o || {}; const r = tileOf(el).getBoundingClientRect(), sp = speedOf(o), ms = [40, 60, 70, 70, 60, 50]; if(!r.width) return 0;
  vrRun(document.body, vrFilm('lead' + !!o.enemy, ()=> vrLead(o.enemy)), Math.max(2, Math.round(r.width/24)), (r.left + r.width/2).toFixed(1) + 'px', (r.top + r.height/2).toFixed(1) + 'px', (o.level === 'low' ? ms.slice(0, 3) : ms).map(t=> t/sp)); return 1; };
M.crownHTML = enemy=>{ const s = sprite('crown', 3); return `<i style="display:block; position:relative; width:${s.w}px; height:${s.h}px;${enemy ? ' filter:hue-rotate(-32deg) saturate(1.5);' : ''}"><i style="position:absolute; left:-3px; top:-3px; width:3px; height:3px; box-shadow:${s.sh};"></i></i>`; };
const VR_FIELD = {frozen: ['#ffffff', '#d6f0ff', '#8cc6ea', '#5b93bd'], heatwave: ['#fff6c8', '#ffb43a', '#e0601c', '#7a2c10'], rain: ['#e8f7ff', '#86c4ee', '#3f7fc0', '#1f4f86'], fog: ['#ffffff', '#e2e9ee', '#b4c0ca', '#8794a0'], moon: ['#ffffff', '#cdd6ff', '#6f7ad0', '#353c86'], leaf: ['#fff8d0', '#ffd75a', '#86b03c', '#4d7224'],
  dangersign: ['#fff3b0', '#ffd23a', '#d99a1a', '#2a2320'], clawmarks: ['#ffe6bd', '#e0a86a', '#7c4a28', '#3c2416'], bellbuoy: ['#f2fdff', '#8fd8e0', '#2f8fa0', '#c8342c']  };
const vrRGB = c=> [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)], vrField = k=> VR_FIELD[k] || VR_FIELD.leaf;
function vrSheet(W, H, n, at){ const c = document.createElement('canvas'); c.width = W*n; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W*n, H), d = im.data; for(let f = 0; f < n; f++) for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){ const v = at(f, x, y); if(!v) continue; const i = (y*W*n + f*W + x)*4; d[i] = v[0]; d[i + 1] = v[1]; d[i + 2] = v[2]; d[i + 3] = v[3] == null ? 255 : v[3]; } g.putImageData(im, 0, 0); return c; }
const vrNoise = (x, y)=> { let h = (x*374761393 + y*668265263) | 0; h = (h ^ (h >>> 13))*1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
M.fieldFront = function(host, o){ o = o || {}; if(!host) return 0; const r = host.getBoundingClientRect(), sc = host.offsetWidth ? r.width/host.offsetWidth : 1, w = host.offsetWidth, h = host.offsetHeight; if(!w || !h) return 0; const px = w < 600 ? 11 : 16, W = Math.ceil(w/px), H = Math.ceil(h/px), n = 9, C = vrField(o.field).map(vrRGB), low = o.level === 'low', sp = speedOf(o); void sc;
  host.querySelectorAll(':scope > .vr2-front').forEach(x=> x.remove());
  const c = vrSheet(W, H, n, (f, x, y)=>{ const u = (o.up ? H - 1 - y : y)/H, z = vrNoise(x, y), a = f - u*5.2 - vrNoise(x >> 1, 7)*1.5; if(a < 0) return 0; if(a < .8) return C[0]; if(a < 1.5) return C[1]; if(a < 2.2) return z < .7 ? C[2] : 0; return z < .2 - (a - 2.2)*.05 ? C[1 + (x + y) % 2] : 0; });
  const b = document.createElement('i'); b.className = 'vr2-front'; b.setAttribute('aria-hidden', 'true'); c.style.cssText = `display:block; width:${W*px*n}px; height:${H*px}px; image-rendering:pixelated;`; b.append(c); host.insertBefore(b, host.firstChild);
  const a = c.animate(Array.from({length: n}, (_, i)=> ({transform: `translateX(${-i*W*px}px)`, offset: i/n, easing: 'step-end'})).concat({transform: `translateX(${-(n - 1)*W*px}px)`, offset: 1}), {duration: (low ? 360 : 560)/sp, fill: 'forwards'}), end = ()=> b.remove(); a.onfinish = a.oncancel = end; setTimeout(end, 1400); M.fieldGround(host, o.field, 1); return 1; };
const vrPatch = (W, H, k)=>{ const C = vrField(k).map(vrRGB), rn = vrRnd(k.length*7 + 3), m = new Map(), put = (x, y, c, al)=>{ x = Math.round(x); y = Math.round(y); if(x >= 0 && y >= 0 && x < W && y < H) m.set(y*W + x, c.concat(al)); }, n = Math.round((W + H)/3.2);
  for(let i = 0; i < n; i++){ const e = i % 4, t = rn(), d = rn()*rn(), x = e === 0 ? d*W*.16 : e === 1 ? W - d*W*.16 : t*W, y = e === 2 ? d*H*.12 : e === 3 ? H - 1 - d*H*.12 : t*H;
    if(k === 'heatwave'){ let cx = x, cy = y, g = Math.atan2(H/2 - y, W/2 - x); for(let s = 0; s < 4 + rn()*5; s++){ put(cx, cy, C[3], 235); put(cx, cy + 1, C[s < 2 ? 1 : 2], 200); cx += Math.cos(g); cy += Math.sin(g); g += (rn() - .5)*1.6; } continue; }
    if(k === 'moon'){ put(x, y, C[0], 230); if(i % 3 === 0) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b])=> put(x + a, y + b, C[1], 130)); continue; }
    if(k === 'dangersign'){ const s = rn() < .5 ? 1 : -1, n = 5 + rn()*4; for(let a = 0; a < n; a++) for(let b = 0; b < 2; b++) put(x + a, y + Math.round(a*.35)*s + b, C[((a + b) >> 1) % 2 ? 3 : 1], 235); continue; }
    if(k === 'clawmarks'){ const n = 4 + rn()*4; if(i % 2) continue; for(let q = 0; q < 3; q++) for(let a = 0; a < n - (q === 1 ? 0 : 1); a++){ put(x + q*3 + a*.45, y + a, C[a < n*.7 ? 0 : 1], 235); put(x + q*3 + a*.45 + 1, y + a, C[3], 200); } continue; }
    if(k === 'bellbuoy'){ const r = 2.5 + rn()*3.5; if(i % 2) continue; for(let g = 0; g < 26; g++){ const q = g/26*Math.PI*2; put(x + Math.cos(q)*r, y + Math.sin(q)*r*.45, C[g % 9 < 6 ? 0 : 1], 210); } put(x, y, C[1], 230); continue; }
    const R = 1.4 + rn()*(k === 'fog' ? 4.2 : 2.8), q = k === 'rain' ? .38 : k === 'fog' ? .3 : .5, al = k === 'fog' ? 120 : k === 'rain' ? 190 : 225; for(let b = -Math.ceil(R*q); b <= Math.ceil(R*q); b++) for(let a = -Math.ceil(R); a <= R; a++){ const dd = Math.hypot(a, b/q)/R; if(dd <= 1) put(x + a, y + b, b < 0 && dd > .35 ? C[0] : dd > .8 ? C[3] : k === 'rain' ? C[2] : C[1], al); } }
  return m; };
M.fieldGround = function(host, k, fade){ if(!host) return 0; const old = host.querySelector(':scope > .vr2-ground'); if(old && old.dataset.k === k) return 1; if(old){ old.style.opacity = '0'; old.dataset.k = ''; old.classList.add('is-gone'); setTimeout(()=> old.remove(), 500); } if(!k) return 0; const w = host.offsetWidth, h = host.offsetHeight; if(!w || !h) return 0;
  const px = w < 600 ? 5 : 7, W = Math.ceil(w/px), H = Math.ceil(h/px), m = vrPatch(W, H, VR_FIELD[k] ? k : 'leaf'), c = vrSheet(W, H, 1, (f, x, y)=> m.get(y*W + x)), i = document.createElement('i'); i.className = 'vr2-ground'; i.dataset.k = k; i.setAttribute('aria-hidden', 'true'); try{ i.style.backgroundImage = `url(${c.toDataURL('image/png')})`; }catch(e){ return 0; }
  if(fade){ i.style.opacity = '0'; setTimeout(()=>{ i.style.opacity = '1'; }, 300); } host.insertBefore(i, host.firstChild); return 1; };
function vrSign(W, H, k, on, s){ const C = vrField(k), f = [], rn = vrRnd(s*9 + k.length), cx = W/2 - .5, B = Array.from({length: 14}, ()=> ({x: rn()*W, y: rn()*H*.5, v: 2 + rn()*3, c: C[1 + (rn()*3 | 0)]})), R = Array.from({length: 4}, (_, i)=> ({x: W*(.14 + i*.2), y: H*(i % 3 ? .1 : .2), l: H*(i % 3 ? .74 : .58)}));
  for(let t = 0; t < 6; t++){ const a = new Array(W*H).fill(0), p = (x, y, c)=>{ x = Math.round(x); y = Math.round(y); if(x >= 0 && y >= 0 && x < W && y < H) a[y*W + x] = c; };
    if(!on){ B.forEach(b=>{ const y = b.y + b.v*t*H/26 + t*t*.35; p(b.x, y, b.c); p(b.x + 1, y, b.c); p(b.x, y + 1, C[3]); }); }
    else if(k === 'dangersign'){ const h = H*[.5, .92, .78, .78, .78, .78][t], y1 = H*.94, lit = t % 2 === 0, gone = t === 5; for(let y = 0; y < h; y++){ const w = (y/h)*W*.47, yy = y1 - h + y, rim = y > h - 3; for(let x = -w; x <= w; x++){ const e = rim || Math.abs(x) > w - 2; if(gone && (Math.round(x) + y) % 2) continue; p(cx + x, yy, e ? C[3] : lit ? C[0] : C[1]); } }
      if(!gone) for(let y = h*.38; y < h - 4; y++) if(y < h*.66 || y > h*.74) for(let x = -1; x <= 1; x++) p(cx + x, y1 - h + y, C[3]); }
    else if(k === 'clawmarks'){ R.forEach((r, i)=>{ const u = Math.max(0, Math.min(1, (t + 1 - (i % 3 ? 0 : .5))/2.4)), n = r.l*u; for(let y = 0; y < n; y++){ const q = y/r.l, w = q < .08 || q > .9 ? 0 : 1, x = r.x + q*W*.2; if(t >= 4 && (Math.round(x) + y + t) % (t === 4 ? 3 : 2) === 0) continue; for(let d = -w - 1; d <= w + 1; d++) p(x + d, r.y + y, Math.abs(d) > w ? C[3] : t < 3 && y > n - 4 ? '#ffffff' : d < 0 ? C[1] : C[0]); } }); }
    else { const cy = H*.5; [0, 2].forEach(d=>{ const u = t - d; if(u < 0) return; const r = 3 + u*W*.13; for(let g = 0; g < 60; g++){ if(u > 2 && g % 2) continue; const q = g/60*Math.PI*2; p(cx + Math.cos(q)*r, cy + Math.sin(q)*r, u < 2 ? C[0] : C[1]); p(cx + Math.cos(q)*(r - 1), cy + Math.sin(q)*(r - 1), C[2]); } });
      const sw = [0, 2, 0, -2, 0, 1][t]; if(t < 5) for(let y = -4; y <= 4; y++){ const w = y < -2 ? 1 : y < 2 ? 2 : y < 4 ? 3 : 4; for(let x = -w; x <= w; x++) p(cx + x + sw*(y + 4)/8, cy + y, Math.abs(x) === w || y === 4 ? '#7a4c12' : x < 0 ? '#ffe89a' : '#eab03a'); } if(t < 5) p(cx - sw*.6, cy + 5, '#7a4c12'); }
    f.push(a); }
  return {W, H, ax: 0, ay: 0, f}; }
M.signLeader = function(el, o){ o = o || {}; if(!el || !VR_FIELD[o.field]) return 0; const on = o.on !== false, sp = speedOf(o), r = artFilm(el, o, 'sign' + o.field + on, (W, H, s)=> vrSign(W, H, o.field, on, s), on ? [60, 90, 110, 120, 110, 90] : [50, 60, 60, 60, 60, 50]);
  if(on && o.level !== 'low' && el.animate) try{ el.animate([{transform: 'scale(1.16)', opacity: 0}, {transform: 'scale(.97)', opacity: 1, offset: .55}, {transform: 'scale(1)', opacity: 1}], {duration: 360/sp, easing: 'steps(6, end)', pseudoElement: '::before'}); }catch(e){} return r; };
M.handWake = function(cards, o){ const sp = speedOf(o || {}), L = [...cards].slice(0, 10); L.forEach((c, i)=> c.animate([{translate: '0 0', easing: 'cubic-bezier(.2,.8,.4,1)'}, {translate: '0 -15px', offset: .42, easing: 'cubic-bezier(.6,0,.8,.4)'}, {translate: '0 3px', offset: .78}, {translate: '0 0'}], {duration: 280/sp, delay: i*45/sp})); return L.length; };
M.splashStyle = 'smooth';
css('bg', `.bg-l{position:absolute; left:50%; bottom:100%; width:0; height:0; pointer-events:none;} .bg-l > canvas, .bg-l > i{position:absolute; display:block;} .bg-l.px canvas{image-rendering:pixelated !important;}`);
const BG_PAL = {water: ['#ffffff', '#8fe0ff', '#3fa9ea', '#123f63'], swamp: ['#f4ffd0', '#b6dc62', '#7ba63a', '#2c3d12'], sand: ['#fffbe6', '#f6dd9c', '#dcae62', '#6b4520'], snow: ['#ffffff', '#eaf6ff', '#b9d9ef', '#48708f'], lava: ['#fff6b8', '#ffb02e', '#f0551f', '#5c1408'], leaves: ['#f3ffc0', '#9bd552', '#5b9a35', '#26431a'], rock: ['#f3ece0', '#b9a993', '#857460', '#372b21'], dust: ['#fffaf0', '#e9dcc4', '#c6b394', '#5d4a35']};
const BG_O = 3, bgDo = (g, C, path, hi)=>{ g.beginPath(); path(g); g.closePath(); g.fillStyle = C[1]; g.fill(); if(hi){ g.save(); g.clip(); hi(g); g.restore(); } g.beginPath(); path(g); g.closePath(); g.lineWidth = BG_O; g.lineJoin = 'round'; g.strokeStyle = C[3]; g.stroke(); }, bgBall = (g, x, y, r, c)=>{ g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); };
const BG_SHAPE = {
  tongue: [62, 88, 27, 78, (g, C)=>{ bgDo(g, C, g=>{ g.moveTo(-18, 4); g.bezierCurveTo(-8, -12, -10, -28, -7, -43); g.bezierCurveTo(-5, -62, 5, -73, 15, -71); g.bezierCurveTo(29, -68, 28, -48, 14, -47); g.bezierCurveTo(5, -46, 6, -30, 8, -18); g.bezierCurveTo(10, -8, 13, 0, 18, 4); }, g=>{ g.fillStyle = C[2]; g.beginPath(); g.moveTo(20, 6); g.bezierCurveTo(8, -6, 1, -22, 1, -36); g.bezierCurveTo(4, -50, 20, -46, 28, -58); g.lineTo(32, -40); g.lineTo(12, -36); g.lineTo(24, 6); g.fill(); bgBall(g, 11, -62, 4.2, C[0]); g.fillStyle = C[0]; g.beginPath(); g.ellipse(-3.5, -38, 2.3, 9, .05, 0, 7); g.fill(); }); }],
  bowl: [236, 96, 118, 84, (g, C)=>{ bgDo(g, C, g=>{ g.moveTo(-84, 4); g.bezierCurveTo(-92, -18, -96, -38, -110, -58); g.bezierCurveTo(-116, -70, -100, -76, -95, -62); g.bezierCurveTo(-88, -44, -74, -34, -64, -38); g.bezierCurveTo(-56, -46, -58, -62, -50, -66); g.bezierCurveTo(-40, -68, -42, -48, -32, -38); g.bezierCurveTo(-22, -30, -14, -34, -8, -42); g.bezierCurveTo(-2, -50, 8, -48, 10, -40); g.bezierCurveTo(14, -32, 26, -28, 34, -38); g.bezierCurveTo(42, -50, 40, -70, 51, -68); g.bezierCurveTo(60, -64, 56, -46, 65, -38); g.bezierCurveTo(74, -32, 88, -42, 95, -60); g.bezierCurveTo(100, -76, 116, -70, 110, -58); g.bezierCurveTo(96, -38, 92, -18, 84, 4); g.bezierCurveTo(50, 12, -50, 12, -84, 4); }, g=>{ g.fillStyle = C[2]; g.beginPath(); g.moveTo(-100, 10); g.bezierCurveTo(-70, -22, -30, -12, 0, -18); g.bezierCurveTo(30, -12, 70, -22, 100, 10); g.lineTo(100, 20); g.lineTo(-100, 20); g.fill(); g.strokeStyle = C[0]; g.lineWidth = 4; g.lineCap = 'round'; [[-102, -58, -88, -34], [-50, -56, -46, -42], [51, -58, 49, -42], [103, -58, 90, -34]].forEach(([a, b, c, d])=>{ g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }); }); }],
  drop: [30, 38, 15, 15, (g, C)=>{ bgDo(g, C, g=>{ g.moveTo(0, 19); g.bezierCurveTo(-4, 10, -10, 7, -10, -1); g.bezierCurveTo(-10, -14, 10, -14, 10, -1); g.bezierCurveTo(10, 7, 4, 10, 0, 19); }, g=>{ g.fillStyle = C[2]; g.beginPath(); g.arc(5, 4, 9, 0, 7); g.fill(); bgBall(g, -1, 0, 8, C[1]); bgBall(g, -4, -5, 2.8, C[0]); }); }],
  ball: [26, 26, 13, 13, (g, C)=>{ bgDo(g, C, g=> g.arc(0, 0, 9, 0, 7), g=>{ bgBall(g, 4, 5, 9, C[2]); bgBall(g, -1, -1, 7.5, C[1]); bgBall(g, -3.5, -4, 2.6, C[0]); }); }],
  foam: [60, 34, 30, 24, (g, C)=>{ bgDo(g, [C[0], C[0], C[1], C[3]], g=>{ g.moveTo(-26, 6); g.bezierCurveTo(-31, -8, -18, -14, -13, -8); g.bezierCurveTo(-10, -22, 9, -22, 11, -9); g.bezierCurveTo(17, -15, 31, -8, 26, 6); }, g=>{ g.fillStyle = C[1]; g.fillRect(-30, 0, 60, 10); }); }],
  ring: [200, 52, 100, 26, (g, C)=>{ const e = (rx, ry, w, c)=>{ g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.lineWidth = w; g.strokeStyle = c; g.stroke(); }; e(92, 19, 9, C[3]); e(92, 19, 4, C[0]); }],
  puff: [66, 56, 33, 28, (g, C)=>{ bgDo(g, C, g=>{ g.moveTo(-22, 17); g.bezierCurveTo(-34, 12, -30, -7, -18, -6); g.bezierCurveTo(-16, -25, 10, -26, 13, -11); g.bezierCurveTo(27, -14, 33, 7, 21, 13); g.bezierCurveTo(16, 23, -14, 23, -22, 17); }, g=>{ g.fillStyle = C[2]; g.beginPath(); g.ellipse(4, 20, 30, 11, 0, 0, 7); g.fill(); bgBall(g, -7, -9, 6, C[0]); bgBall(g, 6, -10, 3, C[0]); }); }],
  leaf: [34, 24, 17, 12, (g, C)=>{ bgDo(g, C, g=>{ g.moveTo(-13, 3); g.bezierCurveTo(-8, -12, 8, -11, 14, -3); g.bezierCurveTo(9, 10, -5, 11, -13, 3); }, g=>{ g.fillStyle = C[2]; g.beginPath(); g.moveTo(-14, 4); g.lineTo(15, -3); g.lineTo(12, 14); g.lineTo(-10, 14); g.fill(); bgBall(g, -2, -5, 2.2, C[0]); }); }],
  stone: [32, 28, 16, 14, (g, C)=>{ bgDo(g, C, g=>{ g.moveTo(-11, 5); g.bezierCurveTo(-15, -5, -5, -11, 1, -10); g.bezierCurveTo(11, -11, 15, 1, 11, 7); g.bezierCurveTo(5, 12, -7, 12, -11, 5); }, g=>{ g.fillStyle = C[2]; g.beginPath(); g.ellipse(3, 9, 16, 7, -.1, 0, 7); g.fill(); bgBall(g, -4, -4, 3, C[0]); }); }],
  drip: [24, 34, 12, 11, (g, C)=>{ bgDo(g, C, g=>{ g.moveTo(-8, 0); g.bezierCurveTo(-9, -11, 9, -11, 8, 0); g.bezierCurveTo(8, 6, 4, 6, 4, 13); g.bezierCurveTo(4, 19, -4, 19, -4, 13); g.bezierCurveTo(-4, 6, -8, 6, -8, 0); }, g=>{ bgBall(g, 5, 4, 5, C[2]); bgBall(g, -3, -3, 2.4, C[0]); }); }]};
const BG_OUT = u=> 1 - Math.pow(1 - u, 3), BG_BACK = u=>{ const q = u - 1; return 1 + 2.7*q*q*q + 1.7*q*q; }, BG_C = u=> Math.max(0, Math.min(1, u));
function bgScene(ground, low){
  const L = [], rn = vrRnd(ground.length*3 + 1), add = (n, back, w0, w1, k, at)=> L.push({n, back, w0, w1, k, at}), wet = ground === 'water' || ground === 'swamp' || ground === 'lava';
  const tongue = (x, h, lean, back, d)=> add('tongue', back, d, .74 + d, 1, u=>{ const a = u < .3 ? BG_BACK(u/.3) : u < .46 ? 1 + Math.sin((u - .3)/.16*Math.PI)*.05 : 1 - Math.pow((u - .46)/.54, 2); return [x*(1 + .2*BG_OUT(u)), 4, lean*(.5 + .55*u), (x < 0 ? -1 : 1)*(1 + (1 - a)*.3), Math.max(.02, a*h), BG_C((1 - u)/.14)]; });
  const thrown = (n, x0, vx, up, fall, d, e, k, spin)=> add(n, false, d, e, k, u=>{ const y = -4*up*u*(1 - u) + fall*u*u, vy = -4*up*(1 - 2*u) + 2*fall*u, f = Math.min(1, Math.abs(vy)/240), r = spin == null ? Math.atan2(vx, -vy)*57.3 : spin*u; return [x0 + vx*u, y - 4, r, 1 - .2*f, 1 + .32*f, BG_C((1 - u)/.16)*BG_C(u/.05)]; });
  const puff = (x, vx, up, d, e, k)=> add('puff', rn() < .35, d, e, k, u=>{ const o = BG_OUT(u); return [x + vx*o, 2 - up*o, vx*.16*o, (.35 + .8*o)*(1 + .1*Math.sin(u*9)), (.3 + .78*o)*(1 - .1*Math.sin(u*9)), u < .5 ? 1 : BG_C((1 - u)/.5)]; });
  const ring = (d, e, k)=> add('ring', true, d, e, k, u=>{ const o = BG_OUT(u); return [0, 1, 0, .35 + 1*o, .35 + .95*o, BG_C((1 - u)/.55)]; });
  if(wet){ ring(0, .72, 1); if(!low) ring(.14, .95, 1.15);
    const bowl = (back, h, d, k)=> add('bowl', back, d, .8 + d, k, u=>{ const a = u < .26 ? BG_BACK(u/.26) : u < .42 ? 1 + Math.sin((u - .26)/.16*Math.PI)*.06 : 1 - Math.pow((u - .42)/.58, 1.7), o = BG_OUT(u); return [0, back ? 2 : 5, 0, (.5 + .55*o)*(1 + (1 - a)*.12), Math.max(.02, a*h), BG_C((1 - u)/.16)]; });
    bowl(true, 1.5, 0, 1); [[-34, 1.3, -6, 1, .03], [36, 1.22, 8, 1, .06], [-66, 1.3, -16, 1, .01], [66, 1.38, 15, 1, .04], [-90, .95, -34, 0, .05], [92, .98, 33, 0, .02]].slice(0, low ? 2 : 6).forEach(([x, h, l, b, d])=> tongue(x, h, l, !!b, d)); bowl(false, .72, .04, 1.02);
    if(!low) [[-46, .2], [-6, .3], [38, .24]].forEach(([x, d], i)=> add('drop', false, d, d + .32, .62 + (i % 2)*.14, u=> [x + 4*u, -30 + 34*u*u, 0, .9, 1 + .35*u, BG_C(u/.2)*BG_C((1 - u)/.1)]));
    const q = ground === 'lava' ? 'ball' : 'drop'; [[-70, -62, 120, 84], [72, 66, 132, 80], [-40, -96, 92, 70], [42, 92, 98, 74], [-20, -38, 168, 60], [22, 34, 176, 62], [-84, -58, 66, 60], [86, 60, 70, 58], [-8, -14, 142, 50], [56, 30, 150, 60]].slice(0, low ? 4 : 10).forEach(([x, v, u, f], i)=> thrown(q, x, v, u, f, .03 + (i % 4)*.03, .74 + (i % 3)*.08, .62 + (i*7 % 5)*.11));
    [-72, -36, 2, 38, 74].forEach((x, i)=> add('foam', false, .02 + (i % 2)*.05, .94, .8 + (i % 2)*.14, u=>{ const a = u < .22 ? BG_BACK(u/.22) : 1 - .25*Math.pow((u - .22)/.78, 2); return [x*(1 + .28*BG_OUT(u)), -1 + 4*u, 0, a*(1 + .06*Math.sin(u*14 + i)), a*(1 - .1*Math.sin(u*14 + i)), BG_C((1 - u)/.35)]; })); }
  else { const dusty = ground === 'leaves' || ground === 'rock', A = [[-34, -62, 10], [34, 62, 12], [-58, -52, 26], [58, 50, 24], [-14, -28, 20], [16, 30, 22], [-76, -38, 8], [76, 40, 8]].slice(0, low ? 4 : dusty ? 6 : 8); A.forEach(([x, v, up], i)=> puff(x, v, up, (i >> 1)*.035, .78 + (i % 3)*.08, (dusty ? .78 : 1) + (i % 3)*.12));
    const nm = {sand: 'ball', snow: 'ball', leaves: 'leaf', rock: 'stone', dust: 'ball'}[ground] || 'ball', B = [[-52, -74, 104, 60], [54, 78, 110, 58], [-26, -52, 142, 54], [28, 50, 136, 56], [-72, -50, 70, 50], [72, 54, 74, 50], [-10, -22, 168, 50], [12, 26, 160, 48], [-40, -104, 84, 62], [42, 106, 88, 60]].slice(0, low ? 4 : 10);
    B.forEach(([x, v, up, f], i)=>{ const k = (ground === 'sand' ? .42 : ground === 'snow' ? .72 : 1) + (i*7 % 5)*.07, d = .02 + (i % 4)*.03;
      if(ground === 'leaves') add('leaf', i % 3 === 0, d, 1, k, u=>{ const h = BG_OUT(BG_C(u/.42)), dn = BG_C((u - .42)/.58); return [x + v*BG_OUT(u) + Math.sin(u*9 + i)*9*dn, -h*up*.92 + dn*dn*up*.62, (i % 2 ? 1 : -1)*(40 + 250*u), .75 + .3*Math.cos(u*11 + i), 1, BG_C((1 - u)/.22)*BG_C(u/.05)]; });
      else thrown(nm, x, v, up*(ground === 'rock' ? .85 : 1), f, d, .78 + (i % 3)*.07, k, (i % 2 ? 1 : -1)*(ground === 'rock' ? 300 : 90)); }); }
  return L; }
const bgPal = (ground, n)=> BG_PAL[n === 'puff' && (ground === 'leaves' || ground === 'rock') ? 'dust' : ground] || BG_PAL.dust, BG_SPR = new Map(), BG_CELL = 3, BG_W = 340, BG_H = 280, BG_Y = 190;
function bgHard(c, pals){ const g = c.getContext('2d'), im = g.getImageData(0, 0, c.width, c.height), d = im.data, P = pals.flat().map(vrRGB); for(let i = 0; i < d.length; i += 4){ if(d[i + 3] < 118){ d[i + 3] = 0; continue; } let b = 1e9, q = P[0]; for(const p of P){ const e = (d[i] - p[0])**2 + (d[i + 1] - p[1])**2 + (d[i + 2] - p[2])**2; if(e < b){ b = e; q = p; } } d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; d[i + 3] = 255; } g.putImageData(im, 0, 0); return c; }
const bgCanvas = (w, h, rd)=>{ const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return [c, c.getContext('2d', rd ? {willReadFrequently: true} : undefined)]; };
function bgSprite(n, ground, k, px){ const key = [n, ground, k.toFixed(2), px].join(); let s = BG_SPR.get(key); if(s) return s; const [w, h, ox, oy, draw] = BG_SHAPE[n], q = px ? 1/BG_CELL : Math.min(2, window.devicePixelRatio || 1), [c, g] = bgCanvas(w*k*q + 2, h*k*q + 2, px), C = bgPal(ground, n); g.scale(q, q); g.translate(ox*k, oy*k); g.scale(k, k); draw(g, C); if(px) bgHard(c, [C]); s = {c, w: c.width/q, h: c.height/q, ox: ox*k, oy: oy*k}; BG_SPR.set(key, s); return s; }
function bgFilm(ground, back, low, size){ const key = ['film', ground, back, low, size].join(); let s = BG_SPR.get(key); if(s) return s; const N = 12, W = Math.ceil(BG_W*size/BG_CELL), H = Math.ceil(BG_H*size/BG_CELL), [c, g] = bgCanvas(W*N, H, true), L = bgScene(ground, low).filter(p=> p.back === back), pals = [...new Set(L.map(p=> bgPal(ground, p.n)))];
  for(let f = 0; f < N; f++) L.forEach(p=>{ const t = (f + .6)/N, u = (t - p.w0)/(p.w1 - p.w0); if(u <= 0 || u >= 1) return; const [x, y, r, sx, sy, a] = p.at(u), q = size/BG_CELL; if(a < .4) return; g.save(); g.beginPath(); g.rect(f*W, 0, W, H); g.clip(); g.translate(f*W + W/2, BG_Y*size/BG_CELL); g.scale(q, q); g.translate(x, y); g.rotate(r/57.3); g.scale(sx*p.k, sy*p.k); BG_SHAPE[p.n][4](g, bgPal(ground, p.n)); g.restore(); });
  s = {c: bgHard(c, pals), W, H, n: N}; BG_SPR.set(key, s); return s; }
const bgOpts = o=>{ o = o || {}; return {ground: BG_PAL[o.ground] ? o.ground : 'dust', style: o.style || M.splashStyle, low: !!o.low || o.level === 'low', size: o.size || 1, ms: o.ms || 760, speed: o.speed}; };
M.bossPrep = function(o){ o = bgOpts(o); try{ if(o.style === 'pixel') [true, false].forEach(b=> bgFilm(o.ground, b, o.low, o.size)); else bgScene(o.ground, o.low).forEach(p=> bgSprite(p.n, o.ground, p.k*o.size, o.style === 'mix')); if(/water|swamp/.test(o.ground)) bgSprite('drip', o.ground, o.size, o.style !== 'smooth'); }catch(e){} return 1; };
M.bossGround = function(host, o){ o = bgOpts(o); if(!host) return 0; const sp = speedOf(o), T = o.ms/sp, pic = host.querySelector('.bt-pic'), lay = back=>{ const l = document.createElement('span'); l.className = 'bg-l' + (o.style === 'smooth' ? '' : ' px'); l.dataset.style = o.style; l.setAttribute('aria-hidden', 'true'); if(back && pic) host.insertBefore(l, pic); else if(pic) pic.after(l); else host.append(l); setTimeout(()=> l.remove(), T + 60); return l; }, A = lay(true), B = lay(false);
  if(o.style === 'pixel'){ [[A, true], [B, false]].forEach(([l, b])=>{ const f = bgFilm(o.ground, b, o.low, o.size), w = f.W*BG_CELL, h = f.H*BG_CELL, i = document.createElement('i'), [c, g] = bgCanvas(f.c.width, f.c.height); g.drawImage(f.c, 0, 0); i.style.cssText = `left:${-w/2}px; top:${-BG_Y*o.size}px; width:${w}px; height:${h}px; overflow:hidden;`; c.style.cssText = `width:${w*f.n}px; height:${h}px;`; i.append(c); l.append(i); l.dataset.n = f.n; c.animate(Array.from({length: f.n}, (_, k)=> ({transform: `translateX(${-k*w}px)`, offset: k/f.n, easing: 'step-end'})).concat({transform: `translateX(${-(f.n - 1)*w}px)`, offset: 1}), {duration: T, fill: 'forwards'}); }); return 1; }
  const q = Math.min(2, window.devicePixelRatio || 1), w = BG_W*o.size, h = BG_H*o.size, mix = o.style === 'mix', P = bgScene(o.ground, o.low).map(p=> [p, bgSprite(p.n, o.ground, p.k*o.size, mix)]), D = [[A, true], [B, false]].map(([l, back])=>{ const [c, g] = bgCanvas(w*q, h*q); c.style.cssText = `left:${-w/2}px; top:${-BG_Y*o.size}px; width:${w}px; height:${h}px;`; g.imageSmoothingEnabled = !mix; l.dataset.n = P.filter(([p])=> p.back === back).length; l.append(c); return [g, back]; }), clock = A.firstChild.animate([{opacity: 1}, {opacity: 1}], {duration: T, fill: 'forwards'});
  const draw = ()=>{ if(!A.isConnected) return; const t = Math.min(1, (Number(clock.currentTime) || 0)/T); D.forEach(([g, back])=>{ g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w*q + 1, h*q + 1); P.forEach(([p, z])=>{ if(p.back !== back) return; const u = (t - p.w0)/(p.w1 - p.w0); if(u <= 0 || u >= 1) return; const [x, y, r, sx, sy, a] = p.at(u), an = r/57.3, co = Math.cos(an), si = Math.sin(an); if(a < .02) return; g.globalAlpha = a; g.setTransform(q*co*sx, q*si*sx, -q*si*sy, q*co*sy, q*(w/2 + x*o.size), q*(BG_Y + y)*o.size); g.drawImage(z.c, -z.ox, -z.oy, z.w, z.h); }); g.globalAlpha = 1; }); if(t < 1) requestAnimationFrame(draw); }; draw();
  return 1; };
const bgFrame = (S, m, [t, r, b, l], R)=>{ const a = m, z = S - m, c = S/2, f = v=> v.toFixed(1); return `path('M${f(a + R)} ${f(a)}Q${f(c)} ${f(a - 2*t)} ${f(z - R)} ${f(a)}Q${f(z)} ${f(a)} ${f(z)} ${f(a + R)}Q${f(z + 2*r)} ${f(c)} ${f(z)} ${f(z - R)}Q${f(z)} ${f(z)} ${f(z - R)} ${f(z)}Q${f(c)} ${f(z + 2*b)} ${f(a + R)} ${f(z)}Q${f(a)} ${f(z)} ${f(a)} ${f(z - R)}Q${f(a - 2*l)} ${f(c)} ${f(a)} ${f(a + R)}Q${f(a)} ${f(a)} ${f(a + R)} ${f(a)}Z')`; };
const BG_M = 14, BG_INS = [0, 3, 9];
M.bossPic = function(pic){ const S = pic.offsetWidth; if(!S) return 0; [...pic.querySelectorAll('.bt-o, .bt-t, .bt-a')].forEach((e, i)=>{ e.style.clipPath = bgFrame(S, BG_M + BG_INS[i], [0, 0, 0, 0], 16 - BG_INS[i]); }); return S; };
M.bossLands = 300;
M.bossDrop = function(card, o){ o = bgOpts(o); const pic = card.querySelector('.bt-pic'); if(!pic || !pic.animate) return 0; const S = M.bossPic(pic), q = S/176, sp = speedOf(o), at = M.bossLands/sp; if(!S) return 0; if(/water|swamp/.test(o.ground)) M.splashAt = performance.now();
  const P = [[0, -235, .8, 1.24, -6, [7, -5, 8, -5]], [210, 0, .85, 1.22, -3, [5, -5, 7, -5]], [262, 0, 1.24, .74, 0, [-15, -9, 1, -9]], [312, 0, 1.2, .78, 0, [-11, -4, 0, -4]], [435, -30, .93, 1.12, 7, [6, 5, 5, 5]], [548, 0, 1.09, .9, 3, [-6, -2, 0, -2]], [635, -4, .975, 1.035, -1.5, [3, 1, 1, 1]], [740, 0, 1, 1, 0, [0, 0, 0, 0]]], E = ['cubic-bezier(.5,0,.95,.55)', 'ease-out', 'linear', 'cubic-bezier(.2,.7,.4,1)', 'cubic-bezier(.5,0,.8,.5)', 'ease-out', 'ease-in-out', 'linear'], T = 740, d = at - 210/sp;
  pic.animate(P.map(([t, y, sx, sy, r], i)=> ({transform: `translateY(${(y*q).toFixed(1)}px) rotate(${r}deg) scale(${sx}, ${sy})`, opacity: i ? 1 : 0, offset: t/T, easing: E[i]})), {duration: T/sp, delay: d, fill: 'backwards'}); pic.animate([{opacity: 0}, {opacity: 1, offset: .5}, {opacity: 1}], {duration: 120/sp, delay: d, fill: 'backwards'});
  [...pic.querySelectorAll('.bt-o, .bt-t, .bt-a')].forEach((e, i)=> e.animate(P.map(([t, , , , , b], k)=> ({clipPath: bgFrame(S, BG_M + BG_INS[i], b.map(v=> v*q), 16 - BG_INS[i]), offset: t/T, easing: E[k]})), {duration: T/sp, delay: d, fill: 'backwards'}));
  { const [c, g] = bgCanvas(150*q*2, 120*q*2); g.scale(2*q, 2*q); g.lineCap = 'round'; [[16, 40, 96], [34, 8, 84], [58, 44, 78], [88, 30, 78], [114, 4, 84], [134, 46, 98]].forEach(([x, a, b])=>{ g.beginPath(); g.moveTo(x, a); g.lineTo(x, b); g.lineWidth = 7; g.strokeStyle = 'rgba(30,20,14,.55)'; g.stroke(); g.lineWidth = 3.4; g.strokeStyle = '#ffffff'; g.stroke(); });
    c.className = 'bt-wind'; c.style.cssText = `position:absolute; left:calc(50% - ${75*q}px); bottom:calc(100% + ${S - 60*q}px); width:${150*q}px; height:${120*q}px;`; card.append(c); c.animate([{transform: `translateY(${-235*q}px)`, opacity: 0}, {transform: `translateY(${-150*q}px)`, opacity: .95, offset: .4}, {transform: 'translateY(0)', opacity: .95, offset: .6, easing: 'ease-in'}, {transform: `translateY(${34*q}px) scaleY(.35)`, opacity: 0}], {duration: 340/sp, delay: d, fill: 'both'}).onfinish = ()=> c.remove(); setTimeout(()=> c.remove(), 900); }
  const J = {duration: 420/sp, delay: at}; card.animate([{translate: '0 0', easing: 'ease-out'}, {translate: '0 11px', offset: .14, easing: 'ease-in-out'}, {translate: '0 -6px', offset: .42, easing: 'ease-in-out'}, {translate: '0 2px', offset: .7}, {translate: '0 0'}], J); const nm = card.querySelector('.bt-name'); if(nm) nm.animate([{scale: '1 1'}, {scale: '1.12 .78', offset: .16}, {scale: '.95 1.12', offset: .42}, {scale: '1.03 .97', offset: .7}, {scale: '1 1'}], J);
  setTimeout(()=>{ if(card.isConnected) M.bossGround(card, o); }, at);
  if(/water|swamp/.test(o.ground) && !o.low) [[.2, .6, .8], [.72, .42, .62], [.86, .74, .9]].forEach(([x, y, k], i)=>{ const s = bgSprite('drip', o.ground, o.size, o.style !== 'smooth'), [c, g] = bgCanvas(s.c.width, s.c.height); g.drawImage(s.c, 0, 0); c.className = 'bt-drip'; c.style.cssText = `position:absolute; left:${(x*S - s.ox).toFixed(1)}px; top:${(y*S - s.oy).toFixed(1)}px; width:${s.w}px; height:${s.h}px; transform-origin:${s.ox}px ${s.oy}px;${o.style === 'smooth' ? '' : ' image-rendering:pixelated !important;'}`; pic.append(c);
    c.animate([{transform: 'scale(0)', opacity: 1, easing: 'cubic-bezier(.2,1.6,.5,1)'}, {transform: `scale(${k})`, opacity: 1, offset: .25, easing: 'ease-in'}, {transform: `translateY(${(13 + i*5)*q}px) scale(${k*.94}, ${k*1.1})`, opacity: 1, offset: .75}, {transform: `translateY(${(22 + i*7)*q}px) scale(${k*.8})`, opacity: 0}], {duration: 620/sp, delay: at + (90 + i*55)/sp, fill: 'both'}).onfinish = ()=> c.remove(); });
  return 1; };
const IDL_CAP = 11  , IDL_PACE = [30, 42, 54], IDL_KIND = new Map(), IDL = {t: 0, last: null, al: 0};
const IDL_BEAT = {}; Object.entries({flick: 'Canid Felid Cervid Equid Bovine Mammal Elephant Megafauna Hyaenid', hop: 'Bird Amphibian Lagomorph Marsupial', sniff: 'Rodent Mustelid Ursid Suid Erinaceid Procyonid Bear Herpestid Xenarthran',
  scuttle: 'Insect Arachnid Crustacean Myriapod', slither: 'Reptile Annelid Mollusc Fish Cephalopod Cetacean Pinniped Cnidaria Echinoderm Dragon Tunicate', rustle: 'Plant Fungi', swell: 'Elemental', creak: 'Undead'}).forEach(([b, l])=> l.split(' ').forEach(k=>{ IDL_BEAT[k] = b; }));
const IDL_MS = {flick: 900, hop: 760, sniff: 1000, scuttle: 700, slither: 1500, rustle: 1100, swell: 1400, creak: 1300, flap: 800, look: 1800};
css('idle1', `.ico.idl{transform-origin:50% 100%; animation:var(--idl, none) var(--idl-t, 4.2s) step-end var(--idl-d, 0s) infinite;}
.ico.idl > :is(.card-art-img, .ico-emoji-fallback){transform-origin:50% 100%; animation:var(--idl-b, none) var(--idl-ms, 1s) ease-in-out;} /* the beat moves the painting inside its box: a hop on the box itself stood 5 px over the frame */
html[data-fx-style="pixel"] .ico.idl > *{animation-timing-function:steps(4);}
${IDL_PACE.map(n=>{ const at = f=> Array.from({length: n}, (_, i)=> `${(i/n*100).toFixed(3)}%{${f(i/n)}}`).join(' '), half = u=> .5 - .5*Math.cos(Math.PI*u), air = u=> u < .4 ? half(u/.4) : u < .52 ? 1 : half((1 - u)/.48);
  return `@keyframes idlBreath${n}{${at(u=> `scale:${(1 + .01*air(u)).toFixed(4)} ${(1 + .022*air(u)).toFixed(4)};`)}} @keyframes idlSway${n}{${at(u=> `rotate:${(-.6*Math.cos(2*Math.PI*u)).toFixed(3)}deg;`)}}`; }).join('\n')}
@keyframes idlFlick{0%,30%,56%,100%{transform:none;} 9%,64%{transform:scale(1.04) skewX(calc(var(--idl-s, 1)*-2.4deg));} 18%,74%{transform:scale(1.03) skewX(calc(var(--idl-s, 1)*1.4deg));}}
@keyframes idlHop{0%,100%{transform:none;} 20%{transform:scale(1.04, .95);} 46%{transform:translateY(-5px) scale(1.01, 1.05);} 70%{transform:scale(1.035, .96);}}
@keyframes idlSniff{0%,46%,100%{transform:none;} 12%,32%,62%{transform:translateY(-1.5px) rotate(calc(var(--idl-s, 1)*1.4deg));} 22%{transform:translateY(0) rotate(calc(var(--idl-s, 1)*.5deg));}}
@keyframes idlScuttle{0%,100%{transform:none;} 16%,56%{transform:translate(-2px, -1px);} 36%,76%{transform:translate(2px, -1px);}}
@keyframes idlSlither{0%,100%{transform:none;} 25%{transform:scale(1.04) skewX(-2.2deg);} 55%{transform:scale(1.04) skewX(2.2deg);} 80%{transform:scale(1.02) skewX(-1deg);}}
@keyframes idlRustle{0%,100%{transform:none;} 15%,55%{transform:scale(1.03) rotate(-1.4deg);} 35%,75%{transform:scale(1.03) rotate(1.2deg);}}
@keyframes idlSwell{0%,100%{transform:none;} 45%{transform:scale(1.05);}}
@keyframes idlCreak{0%,100%{transform:none; animation-timing-function:steps(2);} 18%,58%{transform:scale(1.04) rotate(calc(var(--idl-s, 1)*2deg)); animation-timing-function:steps(2);} 72%{transform:rotate(calc(var(--idl-s, 1)*-.8deg)); animation-timing-function:steps(1);}}
@keyframes idlFlap{0%,100%{transform:none;} 14%,46%,78%{transform:scale(1.04, .97);} 30%,62%{transform:scale(1, 1.05);}}
@keyframes idlLook{0%,100%{transform:none;} 33%,62%{transform:scale(1.03) translateX(calc(var(--idl-s, 1)*1.6px)) rotate(calc(var(--idl-s, 1)*1.5deg));}}
.board-card:is(.is-frozen, .is-stunned, .is-paralyzed, .is-fogged, .ghost-preview) .ico.idl{--idl:none !important; --idl-b:none !important;}
:is(html.bw-resolving, body.bw-holding) .ico.idl{animation-play-state:paused; --idl-b:none !important;}
:is(html[data-fx="low"], html[data-fx="none"]) :is(.ico.idl, .ico.idl > *){animation:none;} @media (prefers-reduced-motion: reduce){ .ico.idl, .ico.idl > *{animation:none;} }`);
function idlKind(id, d){ if(IDL_KIND.has(id)) return IDL_KIND.get(id); const s = (d && d.species) || [], dead = s.includes('Undead') || (d && d.subtype === 'undead'), plant = s.includes('Plant') || s.includes('Fungi');
  const k = !s.length || (d.archetypes || []).includes('Structure') ? null : [dead ? 'none' : plant ? 'idlSway' : 'idlBreath', IDL_PACE[(d.health || 1) <= 5 ? 0 : d.health <= 11 ? 1 : 2], dead ? 'creak' : IDL_BEAT[s[0]] || 'look']; IDL_KIND.set(id, k); return k; }
const thrifty = ()=>{ try{ return !!(navigator.connection && navigator.connection.saveData); }catch(e){ return false; } };
M.idleSync = function(env){ if(!document.timeline) return 0;   if(!IDL.al) IDL.al = setTimeout(idlAlign, 400); if(!env.fxAtLeast('med') || RM() || thrifty()) return 0; const now = Math.round(document.timeline.currentTime/100); let n = document.querySelectorAll('.board-row .ico.idl.is-on').length;
  [...rowCards(true), ...rowCards(false)].forEach(c=>{ const ico = c.querySelector('.card-tile > .ico'); if(!ico || ico.classList.contains('idl')) return; const id = c.getAttribute('data-defid'), k = idlKind(id, env.defs[id]); if(!k) return;
    const on = k[0] !== 'none' && n < IDL_CAP && !c.matches('.is-flying, .is-floating'), T = k[1]; if(on) n++; ico.classList.add('idl'); ico.classList.toggle('is-on', on);
    if(on){ const z = ico.style; z.setProperty('--idl', k[0] + T); z.setProperty('--idl-t', T/10 + 's'); z.setProperty('--idl-d', -((now + Math.round(T*((Number(c.getAttribute('data-uid')) || 0)*.618 % 1))) % T)/10 + 's'); } });
  if(!IDL.t) IDL.t = setTimeout(idlTick, 4000 + Math.random()*4000); return n; };
function idlAlign(){ IDL.al = 0; document.querySelectorAll('#rowMine :is(.ico.idl.is-on, .fly-body, .fly-shadow), #rowEnemy :is(.ico.idl.is-on, .fly-body, .fly-shadow)').forEach(e=>{ const fly = !e.matches('.ico'); e.getAnimations().forEach(a=>{ const t = a.effect && a.effect.getTiming(); if(!t || t.iterations !== Infinity || a.playState !== 'running' || a.startTime == null) return;
  const w = `steps(${Math.round(t.duration*.03)})`, g = Math.round(a.startTime/100)*100; if(fly && t.easing !== w) a.effect.updateTiming({easing: w}); if(Math.abs(g - a.startTime) > .5) a.startTime = g; }); }); }
M.idleBeat = function(c, name){ const ico = c && c.querySelector('.card-tile > .ico'); if(!ico) return 0; const k = IDL_KIND.get(c.getAttribute('data-defid')); name = name || (c.matches('.is-flying') ? 'flap' : (k && k[2]) || 'look'); const ms = IDL_MS[name], z = ico.style; if(!ms) return 0;
  ico.classList.add('idl'); z.setProperty('--idl-s', Math.random() < .5 ? -1 : 1); z.setProperty('--idl-ms', ms + 'ms'); z.setProperty('--idl-b', 'idl' + name[0].toUpperCase() + name.slice(1)); setTimeout(()=> z.removeProperty('--idl-b'), ms + 60); return ms; };
function idlTick(){ IDL.t = 0; const m = typeof matchState !== 'undefined' ? matchState : null; if(!m || m.over) return; idlAlign();
  const busy = m.resolving || document.hidden || RM() || !fxAtLeast('med') || document.body.classList.contains('bw-holding') || document.querySelector('.vfxd-host, #handStrip .dragging, #leaderWidget.dragging');
  const L = busy ? [] : [...rowCards(true), ...rowCards(false)].filter(c=> c !== IDL.last && idlKind(c.getAttribute('data-defid')) && !c.matches('.is-frozen, .is-stunned, .is-asleep, .is-paralyzed, .is-fogged, .is-caged, .ghost-preview')); if(L.length) M.idleBeat(IDL.last = L[Math.floor(Math.random()*L.length)]);
  IDL.t = setTimeout(idlTick, 8000 + Math.random()*7000); }
{ const was = M.hooks.boardRendered; M.hooks.boardRendered = (m, env)=>{ was(m, env); M.idleSync(env); }; }
css('vr3', `.dmg-float.v3sh{--g1:#ffffff; --g2:#a9dcff; --edge:#0b2444;} .dmg-float:is(.v3sh, .v3up) .df-burst{display:none;}`);
const v3K = n=> n >= 6 ? 3 : n >= 3 ? 2 : 1;
const v3Film = (W, H, n, paint)=> ({W, H, ax: 0, ay: 0, f: Array.from({length: n}, (_, t)=>{ const a = new Array(W*H).fill(0); paint(t, (x, y, c)=>{ x = Math.round(x); y = Math.round(y); if(x >= 0 && y >= 0 && x < W && y < H) a[y*W + x] = c; }); return a; })});
const v3Crest = k=>{ const o = [], h = k + 2; for(let y = -k; y <= h; y++){ const u = (y + k)/(h + k), w = u < .45 ? k : k*(1 - Math.pow((u - .45)/.55, 1.7)); for(let x = -k; x <= k; x++){ if(Math.abs(x) > w + .3) continue; const edge = Math.abs(x) > w - .7 || y === -k || y === h;
  o.push([x, y, edge ? '#173a63' : Math.abs(x) < .6 || y === -Math.round(k*.3) ? '#f4fbff' : x < 0 ? '#8fd0ff' : '#4b94dc']); } } return o; };
function v3Shield(W, H, s, k, how){
  const C = v3Crest(6 + k), cx = W >> 1, cy = Math.round(H*.38), T = k + 1, rn = vrRnd(s), P = W + H - 2, off = Array.from({length: 2*P}, ()=> [rn(), rn()]);
  const plate = (p, part, pal, fall)=>{ for(let d = 0; d < T; d++) for(let i = 0; i < 2*P; i++){ const top = i < W, bot = i >= P && i < P + W, j = top ? i : bot ? i - P : i < P ? i - W : i - P - W, L = top || bot ? W : H - 2; if(j >= L || Math.min(j, L - 1 - j) > part*L/2 || (j + 3) % 7 === 0) continue;
      const q = Math.floor(j/7), r = off[(q*5 + (top ? 0 : bot ? 9 : i < P ? 17 : 29)) % off.length], dy = fall ? fall*fall*(.5 + r[0]*.5) : 0, dx = fall ? (r[1] - .5)*fall*2.2 : 0; if(fall > 3 && (i + d) % 2) continue;
      p((top || bot ? j : i < P ? W - 1 - d : d) + dx, (top ? d : bot ? H - 1 - d : j + 1) + dy, pal[d === 0 ? 0 : d === T - 1 ? 2 : 1]); } };
  const B = ['#dff3ff', '#6db4ee', '#2c62a2'], L = ['#ffffff', '#ffffff', '#bfe6ff'], D = ['#9fc4e0', '#4b7fae', '#204a78'], crest = (p, f, dy, z)=> C.forEach(([x, y, c], i)=>{ if(z && (x + y + i) % 2) return; p(cx + x, cy + y + (dy || 0), f || c); });
  if(how === 'up') return v3Film(W, H, 7, (t, p)=>{ if(t < 6) plate(p, [.15, .4, .8, 1, 1, 1][t], t === 2 ? L : B); else plate(p, .45, D); if(t < 5) crest(p, t === 1 ? '#ffffff' : 0, [-4, 0, 1, 0, 0][t]); else if(t === 5) crest(p, 0, 0, 1);
    if(t === 3 || t === 4) for(let y = 0; y < H; y++) for(let d = 0; d < 2; d++) if((y + d) % 3) p(W*(t === 3 ? .28 : .72) + (H/2 - y)*.35 + d, y, '#ffffff'); });
  if(how === 'hit') return v3Film(W, H, 4, (t, p)=>{ plate(p, [1, 1, .8, .4][t], t ? t < 3 ? B : D : L); if(t < 3) crest(p, t ? 0 : '#ffffff', t === 1 ? 1 : 0, t === 2); });
  const g = (x, y)=> (x < (y % 4 < 2 ? 0 : 1) ? 0 : 1) + (y < (x % 3 ? 0 : 1) ? 0 : 2);
  return v3Film(W, H, 7, (t, p)=>{ if(t < 2){ plate(p, 1, t ? B : L); crest(p, t ? 0 : '#ffffff'); if(t) C.forEach(([x, y])=>{ if(g(x + 1, y) !== g(x, y) || g(x, y + 1) !== g(x, y)) p(cx + x, cy + y, '#0d2440'); }); return; }
    const u = t - 1; plate(p, 1, u < 3 ? B : D, u); C.forEach(([x, y, c], i)=>{ const q = g(x, y); if(u > 3 && (i + u) % 2) return; p(cx + x + (q % 2 ? 1 : -1)*u*1.7, cy + y + (q > 1 ? 1 : -.6)*u + u*u*.45, c); }); });
}
const V3_SH = {up: [40, 50, 60, 80, 80, 70, 60], hit: [60, 70, 70, 60], break: [50, 70, 60, 60, 60, 60, 60]};
M.shieldPix = (el, o)=>{ o = o || {}; const how = V3_SH[o.how] ? o.how : 'up', k = v3K(o.n || 1); return artFilm(el, o, 'sh' + how + k, (W, H, s)=> v3Shield(W, H, s, k, how), V3_SH[how]); };
function v3Ice(W, H, s, how){ const rn = vrRnd(s), I = []; for(let x = -1, i = 0; x < W; i++){ const w = 6 + Math.round(rn()*2); I.push({x, w, L: H*(i % 2 ? .28 : .52)*(.85 + rn()*.35), up: 0, d: rn()}); x += w - 1; } for(let x = -2, i = 0; x < W; i++){ const w = 7 + Math.round(rn()*2); I.push({x, w, L: H*(i % 2 ? .3 : .42)*(.85 + rn()*.3), up: 1, d: rn()}); x += w - 1; }
  const cicle = (p, z, L, a, b, dy, thin)=>{ for(let r = Math.floor(a*L); r < b*L; r++){ const h = z.w*(1 - r/Math.max(1, L)), x0 = Math.round(z.x + (z.w - h)/2), x1 = Math.round(z.x + (z.w + h)/2), y = (z.up ? H - 1 - r : r) + dy; if(thin && (r + dy) % 2) continue; for(let x = x0; x <= x1; x++) p(x, y, x === x1 && x1 > x0 ? '#3c86c6' : x === x0 ? '#ffffff' : '#c3e8fb'); } };
  const tint = (p, a)=>{ for(let y = 0; y < H; y++) for(let x = 0; x < W; x++) p(x, y, `rgba(150,212,255,${a})`); };
  if(how === 'in') return v3Film(W, H, 7, (t, p)=>{ tint(p, [.3, .55, .5, .42, .36, .28, .15][t]); I.forEach(z=> cicle(p, z, z.L*[.25, .6, 1.12, 1, 1, 1, 1][t], 0, 1, 0, t === 6)); if(t === 3 || t === 4) for(let y = 0; y < H; y++) for(let d = 0; d < 2; d++) p(W*(t === 3 ? .25 : .78) + (H/2 - y)*.4 + d, y, '#ffffff'); });
  const few = how === 'drip'; return v3Film(W, H, few ? 4 : 6, (t, p)=>{ if(t < 4) tint(p, few ? .2 : [.3, .24, .16, .08][t]); I.forEach((z, i)=>{ if(few && i % 3 || t > 4 && z.up) return; const cut = .35 + z.d*.25, u = Math.max(0, t - 1 - z.d), v = Math.max(0, t - 2.4 - z.d); cicle(p, z, z.L, 0, cut, z.up ? v*1.5 : v*v*1.6, t > 4); cicle(p, z, z.L, cut + (t ? 1.2/z.L : 0), 1, z.up ? u*1.6 : u*u*1.9, t > 3); });
    if(t > 0) for(let i = 0; i < 6; i++){ const y = H*(.3 + (i*37 % 5)*.07) + t*t*1.1; p(W*(.1 + i*.16), y, '#ffffff'); p(W*(.1 + i*.16), y + 1, '#7cc4ee'); } }); }
M.iceIn = (el, o)=> artFilm(el, o || {}, 'icein', (W, H, s)=> v3Ice(W, H, s, 'in'), [40, 50, 60, 80, 80, 80, 70]);
M.iceOut = (el, o)=>{ o = o || {}; const few = o.left > 0; return artFilm(el, o, few ? 'icedrip' : 'iceout', (W, H, s)=> v3Ice(W, H, s, few ? 'drip' : 'out'), few ? [60, 70, 70, 60] : [50, 70, 60, 60, 60, 60]); };
function v3Buff(W, H, s, a, h){ const L = [a && [a, h ? .27 : .5, ['#fffbe0', '#ffc02e', '#b8600c']], h && [h, a ? .73 : .5, ['#ffe9e4', '#ff5f5f', '#a3162a']]].filter(Boolean), two = L.length > 1; void s;
  return v3Film(W, H, 7, (t, p)=> L.forEach(([n, x, col])=>{ const A = two ? 4 : 5 + n, th = two ? 3 : 2 + n, gap = th + 4, cx = W*x - .5;
    if(t < 3) for(let i = 0; i < W*(two ? .5 : 1); i++) for(let j = 0; j < 4 - t; j++) p((x > .6 ? W/2 : 0) + i, H - 1 - j, `rgba(${col === L[0][2] && a ? '255,192,46' : '255,95,95'},${.9 - j*.22})`);
    for(let c = 0; c < n; c++){ const y = H*[.86, .66, .46, .3, .18, .08, 0][t] + c*gap; for(let i = -A - 1; i <= A + 1; i++){ const d = Math.abs(i), rim = d > A, y0 = Math.round(y + d*.8); for(let q = -1; q <= th; q++){ if(t > 4 && (i + q + t) % (t > 5 ? 3 : 2)) continue; p(cx + i, y0 + q, rim || q < 0 || q === th ? VR_RIM : col[q === 0 ? 0 : q === th - 1 ? 2 : 1]); } } } })); }
M.statUp = (el, o)=>{ o = o || {}; const a = o.atk > 0 ? v3K(o.atk) : 0, h = o.hp > 0 ? v3K(o.hp) : 0; return a || h ? artFilm(el, o, 'up' + a + h, (W, H, s)=> v3Buff(W, H, s, a, h), [40, 50, 60, 80, 90, 70, 60]) : 0; };
function v3Arise(W, H, s){ const rn = vrRnd(s), E = ['#1a100c', '#2c1c12', '#3a2617'], M0 = Array.from({length: 9}, ()=> ({x: rn()*W, d: rn()*2, v: 2 + rn()*2})), ey = Math.round(H*.34), ex = Math.round(W*.14);
  return v3Film(W, H, 8, (t, p)=>{ const top = [H + 2, H + 2, H + 2, H*.72, H*.4, H*.08, -3, -3][t];
    for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){ const z = vrNoise(x, y), e = top + Math.round(Math.sin(x*.9 + t*2)*1.2); if(y < e - 3) p(x, y, E[z < .5 ? 0 : z < .85 ? 1 : 2]); else if(y < e) p(x, y, '#ffb52e'); else if(y < e + 2) p(x, y, '#fffbe0'); else if(t > 2 && t < 6 && (x + y) % 2 && y < e + 7) p(x, y, '#ffe38a'); }
    if(t < 5) [-1, 1].forEach(d=>{ const X = (W >> 1) + d*ex; for(let i = -1; i <= 1; i++) for(let j = 0; j < (t === 1 || t > 2 ? 2 : t === 2 ? 1 : 1); j++) if(t) p(X + i, ey + j, i ? '#ffd24a' : '#ffffff'); });
    if(t > 2) M0.forEach((m, i)=>{ const y = H - (t - 2 - m.d*.4)*m.v*H/12; if(t === 7 && i % 2) return; p(m.x, y, '#fffbe0'); p(m.x, y + 1, '#ffc93c'); }); }); }
M.arise = (el, o)=>{ o = o || {}; const sp = speedOf(o), ms = [50, 90, 50, 60, 60, 60, 70, 60]; if(!artFilm(el, o, 'arise', v3Arise, ms)) return 0; const t = tileOf(el), lift = 5 + 3*(o.w || 0);
  if(t.animate) t.animate([{translate: '0 0', scale: '1 1'}, {translate: '0 2px', scale: '1.05 .93', offset: .38, easing: 'cubic-bezier(.2,.8,.4,1)'}, {translate: `0 ${-lift}px`, scale: '.97 1.05', offset: .68, easing: 'cubic-bezier(.6,0,.9,.5)'}, {translate: '0 0', scale: '1.05 .95', offset: .88}, {translate: '0 0', scale: '1 1'}], {duration: 560/sp});
  if(!o.lands) later(()=>{ if(el.isConnected) M.land(el, {w: o.w, ground: o.ground, level: 'low', speed: o.speed}); }, 490/sp); return 1; };
const V3_STAR = ['..w..', 'wyyyy', '.yyy.', '.y.y.'];
function v3Stars(W, H, n){ const R = W*.36, cy = H*.24; return v3Film(W, H, 8, (t, p)=> Array.from({length: n}, (_, i)=> (i/n + t*.17)*Math.PI*2).sort((a, b)=> Math.sin(a) - Math.sin(b)).forEach(g=>{ const x = Math.round(W/2 + Math.cos(g)*R), y = Math.round(cy + Math.sin(g)*H*.1), front = Math.sin(g) > -.2; if(t === 7 && !front) return;
    if(!front){ [[0, 0], [1, 0], [-1, 0], [0, -1], [0, 1]].forEach(([a, b])=> p(x + a, y + b, a || b ? '#c98a14' : '#ffe27a')); return; }
    for(let b = -1; b <= 4; b++) for(let a = -1; a <= 5; a++){ const at = (q, r)=> V3_STAR[r] && V3_STAR[r][q] && V3_STAR[r][q] !== '.'; if(at(a, b)) p(x + a - 2, y + b - 2, V3_STAR[b][a] === 'w' ? '#ffffff' : '#ffd23c'); else if(at(a - 1, b) || at(a + 1, b) || at(a, b - 1) || at(a, b + 1)) p(x + a - 2, y + b - 2, '#5a2f08'); } })); }
M.stunPix = function(el, o){ o = o || {}; const b = el && el.querySelector && el.querySelector('.card-tile > .ico'), w = b && b.offsetWidth, sp = speedOf(o), low = o.level === 'low', hit = low ? 0 : 135/sp, t = tileOf(el); if(!w) return 0;
  if(!low){ const s = document.createElement('i'), q = document.createElement('i'), ms = [40, 45, 50, 75, 55, 55], T = ms.reduce((a, v)=> a + v, 0), L = w*.92; let at = 0; s.className = 'fxv-film v3-star'; s.setAttribute('aria-hidden', 'true'); s.style.cssText = `width:${L}px; height:${L}px; left:${(w - L)/2}px; top:${-L*.24}px;`; q.className = 'an36'; q.style.cssText = `--an:${L}px; width:${L*10}px; height:${L*3}px;`; s.append(q); b.append(s);
    const a = q.animate(ms.map((v, i)=>{ const k = {transform: `translate(${-i*L}px, ${-L}px)`, offset: at/T, easing: 'step-end'}; at += v; return k; }).concat({transform: `translate(${-5*L}px, ${-L}px)`, offset: 1}), {duration: T/sp, fill: 'forwards'}); a.onfinish = a.oncancel = ()=> s.remove(); setTimeout(()=> s.remove(), 1200); }
  if(t.animate) t.animate([{rotate: '0deg', scale: '1 1'}, {rotate: '0deg', scale: '1.06 .9', offset: .14}, {rotate: '-5deg', scale: '1 1', offset: .36}, {rotate: '4deg', offset: .58}, {rotate: '-2.5deg', offset: .8}, {rotate: '0deg', scale: '1 1'}], {duration: 480/sp, delay: hit});
  later(()=>{ if(!el.isConnected) return; snd('woodKnock'); const n = 2 + Math.min(3, Math.max(1, o.n || 1)), W = b.offsetWidth, px = Math.max(2, Math.round(W/22)), gw = Math.ceil(W/px), gh = Math.ceil(b.offsetHeight/px), ms = Array(8).fill(58/sp); vrRun(b, vrFilm(['stun', gw, gh, n].join(), ()=> v3Stars(gw, gh, n)), px, '0px', '0px', low ? ms.slice(0, 4) : ms); }, hit); return 1; };
{ const seen = new Set(), was = M.hooks.boardRendered; let got = 0; M.hooks.boardRendered = (m, env)=>{ was(m, env); if(got || !env.fxAtLeast('med') || RM()) return; [...rowCards(true), ...rowCards(false)].forEach(c=>{ const id = c.getAttribute('data-defid'), d = env.defs[id]; if(got || seen.has(id)) return; seen.add(id); if(!d || d.dmgType !== 'water' && !/stun|water|tsunami|wash|spout/i.test(JSON.stringify(d.effects || {}))  ) return; got = 1;
  const i = document.createElement('i'); i.className = 'an36'; i.style.cssText = '--an:2px; position:fixed; left:0; top:0; opacity:.01;'; document.body.append(i); const u = (/url\("?([^")]+)/.exec(getComputedStyle(i).backgroundImage) || [])[1]; i.remove(); if(u) new Image().src = u; }); }; }
function v3Empty(W, H, dir, s){ const rn = vrRnd(s), L = Array.from({length: 7}, ()=> ({x: W*(.25 + rn()*.5), y: H*(.1 + rn()*.45), vx: -dir*(1.2 + rn()*2), vy: 1 + rn()*1.4, c: rn() < .5 ? '#6fd06a' : '#3f9a4a'})), S = [.16, .3, .47, .63, .8].map(y=> [Math.round(H*y), .5 + rn()*.5]);
  return v3Film(W, H, 7, (t, p)=>{ const gap = t < 5 ? 3 : 1, P = 2*(W + H) - 4; if(t < 6) for(let i = 0; i < P; i++){ if((i + t*2) % 6 >= gap) continue; const [x, y] = i < W ? [i, 0] : i < W + H - 1 ? [W - 1, i - W + 1] : i < 2*W + H - 2 ? [2*W + H - 3 - i, H - 1] : [0, P - i]; p(x, y, t < 2 ? '#ffffff' : '#cfe9ff'); }
    if(t < 4) S.forEach(([y, k], i)=>{ const len = W*k*[.7, 1, .7, .35][t], x0 = dir > 0 ? W*(.1 + t*.2) : W*(.9 - t*.2); for(let j = 0; j < len; j++){ const x = x0 + dir*j; p(x, y, j > len*.6 ? '#ffffff' : '#a9d4f5'); if(i % 2 && j > len*.3) p(x, y + 1, '#6aa6d8'); } });
    L.forEach((l, i)=>{ if(t < 1 || t === 6 && i % 2) return; const x = l.x + l.vx*t, y = l.y + l.vy*t + t*t*.25; p(x, y, '#c9f59a'); p(x + 1, y, l.c); p(x, y + 1, l.c); if(i % 2) p(x + 1, y + 1, '#1f5a30'); }); }); }
M.sidestep = function(el, o){ o = o || {}; const t = tileOf(el), w = t && t.offsetWidth, h = t && t.offsetHeight, sp = speedOf(o), dir = o.fromLeft ? 1 : -1; if(!w || !h || !t.animate) return 0; const px = Math.max(2, Math.round(w/24)), W = Math.ceil(w/px), H = Math.ceil(h/px), v = vrN++ % 3, ms = [50, 60, 60, 60, 60, 60, 60];
  const b = vrRun(el, vrFilm(['dodge', W, H, dir, v].join(), ()=> v3Empty(W, H, dir, v + 1)), px, t.offsetLeft + 'px', t.offsetTop + 'px', (o.level === 'low' ? ms.slice(0, 3) : ms).map(x=> x/sp)); b.style.zIndex = '0'; el.prepend(b);
  const x = Math.round(w*.58)*dir; t.animate([{translate: '0 0', rotate: '0deg', scale: '1 1'}, {translate: '0 3px', rotate: '0deg', scale: '1.06 .9', offset: .1, easing: 'cubic-bezier(.1,.9,.3,1)'}, {translate: `${x}px -4px`, rotate: `${dir*9}deg`, scale: '.94 1.04', offset: .3}, {translate: `${x}px -4px`, rotate: `${dir*7}deg`, scale: '1 1', offset: .56, easing: 'cubic-bezier(.3,0,.3,1)'}, {translate: `${-dir*3}px 0`, rotate: '0deg', scale: '1.03 .97', offset: .88}, {translate: '0 0', rotate: '0deg', scale: '1 1'}], {duration: 470/sp}); return 1; };
css('vr4', `.dmg-float.v4sp{--g1:#ffffff; --g2:#ffd694; --edge:#3a1f0e; margin-top:-22px;} .dmg-float.v4sp .df-burst{display:none;} .board-card.v4-dying > :not(.card-tile):not(.dmg-float){display:none !important;}`);
const v4At = (fn, ms)=> setTimeout(()=> call(fn), Math.max(0, ms || 0));
const V4_LOG = ['.kkkkkkkkk.', 'kbhbbbbkyyk', 'kbbbBbbkyok', 'kBbbbBbkyyk', '.kkkkkkkkk.'], V4_PAL = {k: '#3a1f0e', h: '#d99a52', b: '#b4712f', B: '#7f4a1b', y: '#f7dca0', o: '#a8692c'};
const v4Log = (p, x, y, a, part, flat)=>{ const c = Math.cos(a || 0), s = Math.sin(a || 0); for(let v = -7; v <= 7; v++) for(let u = -7; u <= 7; u++){ const i = Math.round(u*c + v*s) + 5, j = Math.round(v*c - u*s) + 2, k = V4_LOG[j] && V4_LOG[j][i]; if(!k || k === '.' || part && (i < 6 ? -1 : 1) !== part) continue; p(x + u, y + v, flat || V4_PAL[k]); } };
const v4Rim = (d, col)=>{ d.f = d.f.map(a=> a.map((c, i)=>{ if(c) return c; const x = i % d.W; return x && a[i - 1] || x < d.W - 1 && a[i + 1] || a[i - d.W] || a[i + d.W] ? col || '#ffe9bd' : 0; })); return d; };
const V4_DIGIT = {'-': [0, 0, 0, 14, 0, 0, 0], 0: [14, 17, 17, 17, 17, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14], 2: [14, 17, 1, 2, 4, 8, 31], 3: [31, 2, 4, 2, 1, 17, 14], 4: [2, 6, 10, 18, 31, 2, 2], 5: [31, 16, 30, 1, 1, 17, 14], 6: [6, 8, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8], 8: [14, 17, 17, 14, 17, 17, 14], 9: [14, 17, 17, 15, 1, 2, 12]};
const v4Num = (d, txt, x, y)=>{ const L = [...String(txt)], on = new Set(); L.forEach((c, i)=> (V4_DIGIT[c] || []).forEach((b, r)=>{ for(let j = 0; j < 5; j++) if(b >> (4 - j) & 1) on.add((i*6 + j) + ',' + r); })); const x0 = Math.round(x - L.length*3);
  d.f.forEach((a, t)=>{ const put = (i, j, c)=>{ const X = x0 + i, Y = y(t) + j; if(X >= 0 && Y >= 0 && X < d.W && Y < d.H) a[Y*d.W + X] = c; }; const P = [...on].map(k=> k.split(',').map(Number)); P.forEach(([i, j])=>{ for(let u = -1; u < 2; u++) for(let v = -1; v < 3; v++) put(i + u, j + v, '#3a1f0e'); }); P.forEach(([i, j])=> put(i, j, j < 4 ? '#ffffff' : '#ffd694')); }); return d; };
function v4Chop(k, s, n){ const W = 40, up = 13, H = 34 + up, mid = 15 + up, rn = vrRnd(s), Y = i=> mid - (k - 1)*2.5 + i*5, C = Array.from({length: 5 + k*3}, (_, i)=> ({y: Y(i % k), vx: (rn() - .5)*7, vy: -1.5 - rn()*2.5, c: ['#f7dca0', '#d99a52', '#b4712f'][i % 3]}));
  return v4Num(v4Rim({W, H, ax: W/2, ay: mid, f: v3Film(W, H, 9, (t, p)=>{ const cx = W/2; if(t === 8) return;
    if(t < 2) for(let i = k - 1; i >= 0; i--) v4Log(p, cx, Y(i) + (t ? 0 : 5), 0, 0, t ? 0 : '#fff6e2');
    else if(t === 2){ for(let i = k - 1; i >= 0; i--) v4Log(p, cx, Y(i) + 1, 0); for(let y = Y(0) - 5; y < Y(k - 1) + 6; y++){ p(cx, y, '#ffffff'); p(cx + 1, y, '#ffffff'); p(cx - 1, y, '#bfe0ff'); } }
    else { const u = t - 2; for(let i = k - 1; i >= 0; i--) [-1, 1].forEach(d=>{ if(t === 7 && (i + d) % 2) return; v4Log(p, cx + d*(u*2.6 - .5), Y(i) + u*u*.8 - u*1.4, 0, d); }); C.forEach((b, i)=>{ if(t > 5 && i % 2) return; const x = cx + b.vx*u*.8, y = b.y + b.vy*u + u*u*.8; p(x, y, b.c); if(i % 3 === 0) p(x + 1, y, b.c); }); } }).f}), '-' + n, W/2, t=> [5, 3, 2, 1, 1, 1, 1, 1, 1][t]); }
const v4Pile = mine=> document.getElementById(mine ? 'deckWidgetBottom' : 'deckWidgetTop'), v4PilePx = r=> Math.max(2, Math.round(r.width/26*2)/2);
const v4Hop = (el, k, sp)=> el.animate && el.animate([{translate: '0 0', scale: '1 1'}, {translate: '0 2px', scale: `${1 + .03*k} ${1 - .035*k}`, offset: .3}, {translate: '0 -1px', scale: '.99 1.015', offset: .65}, {translate: '0 0', scale: '1 1'}], {duration: 190/sp, easing: 'ease-out'});
M.lumberPaid = function(pile, o){ o = o || {}; const r = pile && pile.getBoundingClientRect(), k = Math.min(3, Math.max(1, o.n || 1)), sp = speedOf(o), ms = [40, 50, 50, 55, 55, 60, 60, 60, 20], n = Math.min(99, o.n || 1); if(!r || !r.width) return 0;
  vrRun(document.body, vrFilm('chop' + n, ()=> v4Chop(k, k, n)), v4PilePx(r), (r.left + r.width/2).toFixed(1) + 'px', (r.top + r.height*.5).toFixed(1) + 'px', ms.map(t=> t/sp), 380/sp); v4At(()=>{ if(pile.isConnected) v4Hop(pile, k, sp); }, 90/sp); snd('logChop', k); return 1; };
const v4Turn = ()=>{ const N = 15; return v4Rim({W: N, H: N, f: v3Film(N, N, 4, (t, p)=> v4Log(p, 7, 7, t*Math.PI/4)).f}); };
const V4_STACK = [[0, 0], [11, 0], [5, -5], [-11, 0]];
function v4Stack(k){ const W = 40, H = 24, cx = W/2, f = v3Film(W, H, k + 3, (t, p)=>{ const n = Math.min(k, t + 1), d = t > k - 1 ? t - k + 1 : 0, off = k === 1 ? 0 : k === 4 ? 0 : -5; for(let i = 0; i < n; i++){ if(d === 3 && i % 2) continue; const last = i === t, [x, y] = V4_STACK[i]; v4Log(p, cx + x + off, 17 + y, 0, 0, last ? '#fff6e2' : 0); }
  if(t < k) [-1, 1].forEach(s=>{ const [x, y] = V4_STACK[t]; p(cx + off + x + s*8, 19 + y, '#e6d3ab'); p(cx + off + x + s*9, 18 + y, '#b39a70'); }); }).f; return v4Rim({W, H, ax: W/2, ay: 17, f}); }
const V4_FLY = 340, V4_GAP = 75;
M.lumberGained = function(pile, o){ o = o || {}; const from = o.from, r = pile && pile.getBoundingClientRect(), a = from && (from.getBoundingClientRect ? from.getBoundingClientRect() : from), sp = speedOf(o), k = Math.min(4, Math.max(1, o.n || 1)), low = o.level === 'low'; if(!r || !r.width) return 0;
  const px = v4PilePx(r), x = r.left + r.width/2, y = r.top + r.height*.5, src = a && a.width && Math.hypot(a.left + a.width/2 - x, a.top + a.height/2 - y) > 30 ? a : {left: x - 20, top: y - 110, width: 40, height: 20}, dx = src.left + src.width/2 - x, dy = src.top + src.height/2 - y, lift = Math.min(70, 26 + Math.hypot(dx, dy)*.16);
  for(let i = 0; i < k; i++){ const at = ((o.wait || 0) + i*V4_GAP)/sp; v4At(()=>{ const b = vrRun(document.body, vrFilm('logturn', v4Turn), px, x.toFixed(1) + 'px', y.toFixed(1) + 'px', Array.from({length: 4}, ()=> V4_FLY/4/sp)), sx = (i - (k - 1)/2)*7;
      b.animate(Array.from({length: 9}, (_, j)=>{ const t = j/8, e = t*t*(3 - 2*t)*.55 + t*.45; return {transform: `translate(${((dx + sx)*(1 - e)).toFixed(1)}px, ${(dy*(1 - e) - 4*lift*e*(1 - e)).toFixed(1)}px)`, offset: t}; }), {duration: V4_FLY/sp, fill: 'both'}); }, at);
    v4At(()=>{ if(pile.isConnected) v4Hop(pile, 1, sp); snd('logLand', i); call(()=> o.land && o.land(i, k)); }, at + V4_FLY/sp); }
  if(!low) v4At(()=>{ const q = pile.isConnected ? pile.getBoundingClientRect() : r; if(q.width) vrRun(document.body, vrFilm('logstack' + k, ()=> v4Stack(k)), px, (q.left + q.width/2).toFixed(1) + 'px', (q.top + q.height*.52).toFixed(1) + 'px', Array.from({length: k + 3}, (_, i)=> (i < k - 1 ? V4_GAP : i === k - 1 ? 90 : i === k ? 130 : 55)/sp)); }, ((o.wait || 0) + V4_FLY)/sp); return 1; };
{ const was = M.hooks.fieldRes, seen = new Map(); M.hooks.fieldRes = (m, pid, p, mine, env)=>{ if(was) was(m, pid, p, mine, env); if(!m || !p) return; const now = Math.max(0, p.lumber | 0), last = seen.get(pid); seen.set(pid, {m, now}); if(!mine || !last || last.m !== m || m.over || m.resolving || !(last.now > now)) return;
  const n = last.now - now; v4At(()=>{ const pile = v4Pile(1); if(pile) M.lumberPaid(pile, {n, level: env.level, speed: m.speedMult || 1}); }, 30); }; }
M.pileOf = v4Pile;
const V4_DIE = {poison: {ms: [60, 60, 60, 60, 60, 60, 80, 90, 90], D: [0, .1, .28, .5, .72, .92, 1, 1, 1]}, burn: {ms: [50, 60, 60, 60, 60, 60, 70, 90, 110], D: [0, .1, .3, .52, .74, .93, 1, 1, 1]}, water: {ms: [50, 60, 60, 60, 60, 60, 60, 90, 90], D: [0, 0, 0, .12, .38, .7, 1, 1, 1]}};
function v4Die(W, H, s, how, dry){ const rn = vrRnd(s), mx = 2, up = 5, TW = W + 2*mx, TH = up + H + 4, D = V4_DIE[how].D, foot = up + H, E = Array.from({length: 16}, (_, i)=> ({x: mx + 1 + rn()*(W - 2), y: rn(), v: .6 + rn(), d: (rn()*5) | 0, r: 1 + (i % 3)*.5})), J = Array.from({length: TW}, ()=> rn());
  const heap = (p, half, h, C)=>{ for(let x = -half; x <= half; x++){ const y = Math.round(h*(1 - (x/half)*(x/half))); for(let j = 0; j <= y; j++) p(TW/2 + x, foot + 1 - j, j === y ? C[0] : j > y - 2 ? C[1] : C[2]); p(TW/2 + x, foot + 2, C[3]); } };
  return {W: TW, H: TH, ax: mx, ay: up, f: v3Film(TW, TH, 9, (t, p)=>{ const d = D[t];
    if(how === 'poison'){ const top = up + d*H;
      if(t < 7){ for(let x = mx; x < mx + W; x++){ const z = Math.abs(x - TW/2 + .5)/(W/2), y1 = top + (d ? z*z*z*H*.22 + Math.sin(x*.8 + t)*1.1 : 0)  , e = y1 + J[x]*4 + (x % 5 === 0 ? 3 + t*.6 : 0); for(let y = Math.floor(top) - 1; y < foot; y++) if(y < y1 && y >= 0) continue; else if(y < y1 + 1) p(x, y, '#e6ff9a'); else if(y < e - 1) p(x, y, '#8fd63c'); else if(y < e) p(x, y, '#2c5c12'); else if((x + y) % 2 && y < top + H*.5) p(x, y, '#4a8f22'); } }
      if(t > 1) heap(p, Math.min(TW/2 - 1, W*(.2 + d*.34)) | 0, t > 6 ? 2 : 1 + d*2, ['#e6ff9a', '#8fd63c', '#4a8f22', '#2c5c12']);
      E.slice(0, 7).forEach((b, i)=>{ const u = t - b.d*.9; if(u < 0 || t > 7) return; const y = foot - 2 - u*b.v*2.4, R = b.r, X = Math.min(mx + W - 4, Math.max(mx + 3, b.x)); if(u > 4) return; for(let j = -2; j <= 2; j++) for(let q = -2; q <= 2; q++){ const z = Math.hypot(q, j); if(z <= R + .4) p(X + q, y + j, z > R - .5 ? '#2c5c12' : '#c8f56a'); } p(X - .5, y - .5, '#ffffff'); });
      if(t > 5) for(let j = -1; j < 8; j++) for(let i = -1; i < 8; i++){ const at = (a, b)=> (SPRITES.skull.rows[b] || '')[a], k = at(i, j), on = k && k !== '.'; if(t === 8 && (i + j) % 2) continue;   const x = TW/2 - 4 + i, y = foot - 11 - (t - 6)*4 + j; if(on) p(x, y, k === 'w' ? '#f4ffd6' : k === 's' ? '#a9d85a' : '#1f3d0e'); else if([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b])=>{ const q = at(i + a, j + b); return q && q !== '.'; })) p(x, y, '#2c5c12'); } }
    else if(how === 'burn'){ const e0 = foot - d*H;
      if(t < 7) for(let x = mx - 1; x <= mx + W; x++){ if(t > 4 && (t === 6 ? x % 6 > 1 : x % 5 > 2)) continue;   const h = (3 + J[(x + t*3) % TW]*6 + (d > 0 && d < 1 ? 2 : 0))*(t > 4 ? .7 : 1), e = e0 + J[(x*3 + t) % TW]*2; if(x >= mx && x < mx + W) for(let y = Math.floor(e0 - h - 6); y < e0 - h; y++) if(y >= up && (x + y) % 2) p(x, y, '#2a140c'); for(let y = Math.floor(e0 - h); y <= e + 1; y++) if(y < foot + 1) p(x, y, y < e0 - h + 1.5 ? '#e23a16' : y < e0 - h*.45 ? '#ff8a1e' : y < e ? '#ffd23c' : '#fff6c0'); }
      if(t > 1) heap(p, Math.min(TW/2 - 2, W*(.16 + d*.26)) | 0, 1 + d*3, ['#b9b0a6', '#857b72', '#564c45', '#2a211c']);
      if(t > 2 && t < 8) [-.22, .05, .25].forEach((q, i)=> p(TW/2 + q*W, foot - (i === 1 ? 1 : 0), (t + i) % 2 ? '#ffb02e' : '#e23a16'));
      E.forEach((b, i)=>{ const u = t - b.d; if(u < 0) return; const y = foot - 2 - b.y*H*.5 - u*b.v*3.2; if(t === 8 && i % 2) return; p(b.x + Math.sin(u*1.7 + i)*1.3, y, i % 3 ? (u < 2 ? '#ffd23c' : '#e23a16') : '#8d837a'); }); }
    else { const L = [.3, .62, .92, .96, .96, .96, .5, .2, 0][t], top = foot - L*H*(1 - (t > 2 ? d*.55 : 0)); if(t < 7) for(let x = mx; x < mx + W; x++){ const y0 = Math.round(top + Math.sin(x*.7 + t*1.8)); for(let y = y0; y < foot + 1; y++) p(x, y, y === y0 ? '#ffffff' : y === y0 + 1 ? '#b8e4ff' : `rgba(47,134,214,${(.42 + Math.min(.24, (y - y0)*.012)).toFixed(2)})`); }
      E.slice(0, 9).forEach((b, i)=>{ const y = foot - 2 - ((t*b.v*3 + b.y*H) % (H*.9)); if(t < 7 && y > top + 2){ p(b.x, y, '#ffffff'); p(b.x + 1, y, '#d6f0ff'); if(i % 2){ p(b.x, y + 1, '#d6f0ff'); p(b.x + 1, y + 1, '#8cc6ea'); } } });
      if(t > 5 && !dry) [1, .7].forEach((k, i)=>{ const R = W*(.3 + (t - 6)*.12)*k; for(let g = 0; g < 40; g++){ if(t === 8 && g % 2) continue; p(TW/2 + Math.cos(g*.157)*R, foot + Math.sin(g*.157)*2.2, i ? '#8cc6ea' : '#ffffff'); } }); } }).f}; }
M.deathBy = function(el, o){ o = o || {}; const how = o.how, P = V4_DIE[how], t = tileOf(el), e0 = el.getBoundingClientRect(), z = el.offsetWidth ? e0.width/el.offsetWidth : 0, sp = speedOf(o), splash = how === 'water' && o.level !== 'low'; if(!P || !z || !t.offsetWidth || !t.animate) return 0;
  const r = {left: e0.left + t.offsetLeft*z, top: e0.top + t.offsetTop*z, width: t.offsetWidth*z, height: t.offsetHeight*z}; r.bottom = r.top + r.height;
  const px = Math.max(1, r.width/24), W = 24, H = Math.round(r.height/px), v = vrN++ % 2, T = P.ms.reduce((a, b)=> a + b, 0); let at = 0;
  const cut = d=> how === 'poison' ? {clipPath: `inset(${(d*100).toFixed(1)}% -5% -5% -5%)`} : how === 'burn' ? {clipPath: `inset(-5% -5% ${(d*100).toFixed(1)}% -5%)`} : {clipPath: `inset(-5% -5% ${(d*100).toFixed(1)}% -5%)`, translate: `0 ${(d*100).toFixed(1)}%`}, gone = d=> Object.assign(cut(d), {opacity: d < 1 ? 1 : 0});
  const kf = P.ms.map((m, i)=>{ const k = Object.assign(gone(P.D[i]), {offset: at/T, easing: 'step-end'}); at += m; return k; }).concat(Object.assign(gone(1), {offset: 1}));
  el.classList.add('falling', 'v4-dying'); t.animate(kf, {id: 'v4die', duration: T/sp, fill: 'forwards'});
  vrRun(document.body, vrFilm(['die', how, H, v, splash].join(), ()=> v4Die(W, H, v + 1, how, splash)), px, r.left.toFixed(1) + 'px', r.top.toFixed(1) + 'px', P.ms.map(m=> m/sp));
  if(splash) v4At(()=>{ const L = r.width*1.3, ms = [35, 35, 35, 45, 60, 60, 55, 50, 50, 50], a = ms.reduce((x, y)=> x + y, 0); let q0 = 0; const s = document.createElement('i'), q = document.createElement('i'); s.className = 'fxv-film v4-splash'; s.setAttribute('aria-hidden', 'true'); s.style.cssText = `position:fixed; z-index:1191; width:${L}px; height:${L}px; left:${r.left + r.width/2 - L/2}px; top:${r.bottom - L*.82}px;`;
    q.className = 'an36'; q.style.cssText = `--an:${L}px; width:${L*10}px; height:${L*3}px;`; s.append(q); document.body.append(s); const n = q.animate(ms.map((m, i)=>{ const k = {transform: `translate(${-i*L}px, ${-2*L}px)`, offset: q0/a, easing: 'step-end'}; q0 += m; return k; }).concat({transform: `translate(${-9*L}px, ${-2*L}px)`, offset: 1}), {duration: a/sp, fill: 'forwards'}); n.onfinish = n.oncancel = ()=> s.remove(); setTimeout(()=> s.remove(), 1400); }, 330/sp);
  return 1; };
css('vr4f', `.ico > .v4-fire{position:absolute; z-index:2; overflow:hidden; pointer-events:none; contain:strict;} .v4-fire > canvas{display:block;} @media (prefers-reduced-motion: reduce){ .v4-fire{display:none;} } html[data-fx="none"] .v4-fire{display:none;}`);
function v4Fire(W, H, k){ const L = k > 1 ? [[.2, .5, .55], [.38, .42, .9], [.58, .5, .72], [.74, .56, .45]] : [[.42, .46, .5], [.55, .5, .36]], foot = H*(k > 1 ? .62 : .58);
  return {W, H, f: v3Film(W, H, 6, (t, p)=>{ for(let i = 0; i < 5; i++){ const u = (t/6 + i*.2) % 1, y = foot*(1 - u) - 3, x = W*(.42 + .05*i) + Math.sin(u*5 + i)*2; if(y < 0) continue; const R = 1 + u*(k > 1 ? 2 : 1.4); for(let b = -R; b <= R; b++) for(let a = -R; a <= R; a++) if(Math.hypot(a, b) <= R && (u < .55 || (Math.round(x + a) + Math.round(y + b)) % 2)) p(x + a, y + b, u < .5 ? '#4a403a' : '#6f655d'); }
    L.forEach(([x, w, h], i)=>{ const hh = H*h*.6*(.82 + .18*Math.sin(t*Math.PI/3*2 + i*2)), ww = W*w*(k > 1 ? .3 : .24), lean = Math.sin(t*Math.PI/3 + i)*1.4; for(let r = 0; r < hh; r++){ const u = r/hh, half = ww*.5*Math.pow(1 - u, .8)*(u < .18 ? .75 + u : 1), cx = W*x + lean*u*u*2; for(let a = -half - .6; a <= half + .6; a++){ const q = Math.abs(a)/Math.max(.6, half); p(cx + a, foot - r, q > .92 || u > .86 ? '#c02f12' : q > .6 || u > .62 ? '#f0641a' : q > .28 || u > .34 ? '#ffb52e' : '#fff3b0'); } } }); }).f}; }
M.brambleFire = function(el, o){ o = o || {}; const t = tileOf(el), b = t && t.querySelector(':scope > .ico'), f = o.f, k = !(f > 0) || f > .33 ? 0 : f > .15 ? 1 : 2; if(!b) return 0; const was = b.querySelector(':scope > .v4-fire'); if(was){ if(+was.dataset.k === k) return 1; was.remove(); } if(!k) return 0;
  const w = b.offsetWidth, h = b.offsetHeight; if(!w || !h) return 0; const px = Math.max(1.5, Math.round(w/26*2)/2), W = Math.ceil(w/px), H = Math.ceil(h/px), F = vrFilm(['fire', W, H, k].join(), ()=> v4Fire(W, H, k)), i = document.createElement('i'), c = document.createElement('canvas');
  i.className = 'v4-fire'; i.dataset.k = k; i.setAttribute('aria-hidden', 'true'); i.style.cssText = `left:0; top:0; width:${W*px}px; height:${H*px}px;`; c.width = F.c.width; c.height = F.H; c.getContext('2d').drawImage(F.c, 0, 0); c.style.cssText = `width:${W*px*F.n}px; height:${H*px}px; image-rendering:pixelated;`; i.append(c); b.append(i);
  c.animate(Array.from({length: F.n}, (_, j)=> ({transform: `translateX(${-j*W*px}px)`, offset: j/F.n, easing: 'step-end'})).concat({transform: `translateX(${-(F.n - 1)*W*px}px)`, offset: 1}), {duration: 960, iterations: Infinity}); return 1; };
{ const was = M.hooks.matchUI; M.hooks.matchUI = (m, env)=>{ const r = was(m, env); if(m && m.players && !m.over) ['A', 'B'].forEach((s, i)=>{ const h = m.players[i + 1] && m.players[i + 1].hq, e = h && h.maxHp > 0 && hq(s); if(e) M.brambleFire(e, {f: (m.resolving && m.displayHqHp && m.displayHqHp[s] != null ? m.displayHqHp[s] : h.hp)/h.maxHp}); }); return r; }; }
function v4Blocks(W, H, s, n){ const rn = vrRnd(s), B = Array.from({length: n}, (_, i)=> ({x: W*(.16 + rn()*.24), y: H*(.3 + rn()*.16), vx: (i % 2 ? -1 : 1)*(.4 + rn()*1.1) - .35, vy: -1.2 - rn()*2.2, w: i % 3 === 0 ? 3 : 2, d: (rn()*2) | 0})), g = H - 4;
  return v4Rim({W, H, ax: 0, ay: 0, f: v3Film(W, H, 9, (t, p)=> B.forEach((b, i)=>{ const u = t - b.d; if(u < 0 || t === 8 && i % 2) return; const q = b.y + b.vy*u*1.2 + u*u*1.05, over = q - g, y = over > 0 ? g - Math.max(0, 2.4 - Math.abs(over*.28 - 2.4)) : q, x = Math.min(W*.4,   Math.max(1, b.x + b.vx*Math.min(u, 6)*1.6));
    for(let c = 0; c <= b.w; c++) for(let a = 0; a <= b.w; a++) p(x + a, y - b.w + c, c === 0 ? '#e4ddd0' : a === b.w || c === b.w ? '#5a5148' : '#a0968a'); if(over > 0 && over < 5){ p(x - 2, g + 1, '#e6d3ab'); p(x + b.w + 2, g + 1, '#b39a70'); } })).f}, '#2a211c'); }
M.brambleCrumble = function(el, o){ o = o || {}; const t = tileOf(el), w = t && t.offsetWidth, h = t && t.offsetHeight, sp = speedOf(o); if(!w || !h) return 0; const px = Math.max(1.5, Math.round(w/26*2)/2), W = Math.ceil(w/px), H = Math.ceil(h/px) + 4, n = Math.min(9, 4 + Math.ceil((o.dmg || 1)/2)), v = vrN++ % 2, ms = [40, 50, 50, 50, 55, 55, 60, 90, 90];
  vrRun(t, vrFilm(['blocks', W, H, n, v].join(), ()=> v4Blocks(W, H, v + 1, n)), px, '0px', '0px', (o.level === 'low' ? ms.slice(0, 5) : ms).map(x=> x/sp)); snd('brickFall'); return 1; };
const v4Mix = (c, d, k)=>{ const a = vrRGBA(c), b = vrRGBA(d); return '#' + [0, 1, 2].map(i=> Math.round(a[i] + (b[i] - a[i])*k).toString(16).padStart(2, '0')).join(''); };
const V4_M = 6;
function v4Glint(W, H, col, k){ const C = ['#ffffff', v4Mix(col, '#ffffff', .35), col, v4Mix(col, '#1a0f08', .45)], TW = W + 2*V4_M, TH = H + 2*V4_M, half = Math.round(W/2) + H + Math.round(W/2), tail = k ? 16 : 9, T = [.18, .42, .68, 1, 1.12, 1.25, 1.4];
  const at = i=> i < W/2 ? [W/2 - i, H - 1] : i < W/2 + H ? [0, H - 1 - (i - W/2)] : [i - W/2 - H, 0];
  return {W: TW, H: TH, ax: TW/2, ay: TH/2, f: v3Film(TW, TH, k > 1 ? 7 : 6, (t, p)=>{ const head = T[t]*half*(k ? 1 : .55); for(let i = 0; i < tail; i++){ const q = Math.round(head - i); if(q < 0 || q > half || !k && t > 3) continue; const [x, y] = at(q), c = C[i < 3 ? 0 : i < 7 ? 1 : i < 12 ? 2 : 3]; [x, W - 1 - x].forEach(z=>{ p(V4_M + z, V4_M + y, c); if(k){ const o = q < W/2 ? [0, 1] : q < W/2 + H ? [z ? 1 : -1, 0] : [0, -1]; p(V4_M + z + o[0], V4_M + y + o[1], i < 7 ? C[1] : C[3]); } }); }
    if(k > 1 && (t === 3 || t === 4)) for(let q = 0; q <= half; q++){ if(t === 4 && q % 3 === 0) continue; const [x, y] = at(q); [x, W - 1 - x].forEach(z=> p(V4_M + z, V4_M + y, C[t === 3 ? 1 : 2])); }
    if(k && t > 2){ const u = t - 3, n = k === 1 ? 3 : k === 2 ? 7 : 9, cx = TW/2 - .5; for(let i = 0; i < n; i++){ const g = -Math.PI*(.1 + .8*(i + .5)/n), r = 1.5 + u*(k > 1 ? 2.6 : 1.8); if(t > 5 && i % 2) continue; p(cx + Math.cos(g)*r*1.7, V4_M + Math.sin(g)*Math.min(r, 5.5), C[u < 1 ? 0 : 1 + i % 2]); if(k > 1 && t < 6){ const X = cx + Math.cos(g)*r*1.7, Y = V4_M + Math.sin(g)*Math.min(r, 5.5); p(X + 1, Y, C[1]); p(X, Y + 1, C[2]); p(X + 1, Y + 1, C[2]); } }
      if(k > 2 && u < 3){ const R = [4, 6, 5][u]; for(let i = -R; i <= R; i++){ const w = Math.abs(i) < 2 ? 1 : 0; for(let j = -w; j <= w; j++){ p(cx + i, V4_M + j, Math.abs(i) < 2 ? C[0] : C[1]); p(cx + j, V4_M + i, Math.abs(i) < 2 ? C[0] : C[1]); } } } } }).f}; }
M.drawLeaves = function(pile, o){ o = o || {}; if(pile && !o.look) v4Hop(pile, 1, speedOf(o)); return 1; };
M.drawGlint = function(el, o){ o = o || {}; const w = el.offsetWidth, h = el.offsetHeight, sp = speedOf(o), k = Math.max(0, Math.min(3, o.step | 0)), low = o.level === 'low'; if(!w || !h) return 0; const px = Math.max(2, Math.round(w/25*2)/2), W = Math.round(w/px), H = Math.round(h/px), col = k ? o.col || '#3b82f6' : '#fff2cf', ms = k ? [45, 55, 60, 65, 70, 75, 85].slice(0, k > 1 ? 7 : 6) : [35, 40, 45, 50, 55, 55], r = el.getBoundingClientRect(), turn = getComputedStyle(el).rotate;
  const b = vrRun(document.body, vrFilm(['glint', W, H, col, k].join(), ()=> v4Glint(W, H, col, k)), px, (r.left + r.width/2).toFixed(1) + 'px', (r.top + r.height/2).toFixed(1) + 'px', (low ? ms.slice(0, 4) : ms).map(t=> t/sp)); b.style.rotate = turn;
  const hand = el.parentElement, h0 = hand && hand.getBoundingClientRect(), ride = ()=>{ if(!b.isConnected || !hand.isConnected) return; const h = hand.getBoundingClientRect(); b.style.translate = `${(h.left - h0.left).toFixed(1)}px ${(h.top - h0.top).toFixed(1)}px`; requestAnimationFrame(ride); }; if(hand) requestAnimationFrame(ride);
  if(el.animate) el.animate([{scale: '1 1'}, {scale: '1.07 .92', offset: .35}, {scale: '.985 1.02', offset: .7}, {scale: '1 1'}], {duration: 190/sp}); if(k) snd('drawGlint', k); return 1; };
Object.assign(CUES, {
  drawGlint(P, k){ const n = [0, 2, 3, 5][k] || 2; for(let i = 0; i < n; i++) P.tone([1318, 1568, 2093, 2637, 3136][i], 0.14 + .05*k, 'sine', 0.022 + .004*k, i*0.045); if(k > 2) P.fnoise(0.35, 0.02, {type:'highpass', freq:5200, attack:0.08, delay:0.12}); },
  brickFall(P){ [0.14, 0.22, 0.27, 0.36].forEach((d, i)=>{ P.fnoise(0.04, 0.07 - i*0.01, {type:'lowpass', freq:900 - i*120, attack:0.001, delay:d}); P.tone(130 - i*12, 0.06, 'triangle', 0.05, d); }); },
  logChop(P, k){ P.fnoise(0.03, 0.12, {type:'highpass', freq:1800, attack:0.001, delay:0.09}); P.tone(310, 0.05, 'square', 0.03, 0.09); P.tone(150, 0.12, 'triangle', 0.09 + .015*(k || 1), 0.1); P.fnoise(0.05, 0.05, {type:'bandpass', freq:900, q:2, attack:0.002, delay:0.25}); },
  logLand(P, i){ const f = 190 + (i || 0)*26; P.tone(f, 0.07, 'triangle', 0.08); P.fnoise(0.03, 0.06, {type:'bandpass', freq:1100, q:1.5, attack:0.001}); P.tone(f*2.4, 0.03, 'sine', 0.02); },
});
M.CUES = Object.keys(CUES);
})(typeof window !== 'undefined' ? window : globalThis);
window.BWArrive = (function(){
'use strict';
const ART = {"board-frame:wood":"boardframes/wood","board-frame:brick":"boardframes/brick","board-frame:sandy-beach":"boardframes/sandy-beach","board-frame:feather":"boardframes/feather","board-frame:thorn":"boardframes/thorn","board-frame:coral":"boardframes/coral","board-frame:bone":"boardframes/bone","board-frame:pine-bark":"boardframes/pine-bark","board-frame:ice":"boardframes/ice","board-frame:obsidian":"boardframes/obsidian","board-frame:glow-moss":"boardframes/glow-moss","board-frame:gold":"boardframes/gold","battlefield:outskirts-meadow":"battlefields/m1","battlefield:storm-clover":"battlefields/mq-2","battlefield:rock-pool":"battlefields/mb-2","battlefield:thorn-corridor":"battlefields/mh-2","battlefield:coral-shelf":"battlefields/m7-2","battlefield:glass-sand":"battlefields/md-2","battlefield:wolfsbane-snowfield":"battlefields/m6","battlefield:eyrie-ledge":"battlefields/m10","battlefield:eye-of-the-volcano":"battlefields/me","battlefield:the-deep-dark":"battlefields/mjd","battlefield:temple-steps":"battlefields/mj4"};
const W = 320, H = 236, MANY = 3;
const V = ()=> window.FX && window.FX.V, slug = it=> it.id.split(':')[1];
const kit = (name, ...a)=>{ try{ if(typeof SoundKit[name] === 'function') SoundKit[name](...a); }catch(e){} };
const glyph = it=> cos2GlyphHTML(it), big = (it, cls, st)=> `<span class="arv-big ${cls || ''}" style="${st || ''}">${glyph(it)}</span>`;
const IN = 'cubic-bezier(.55,0,1,.5)', OUT = 'cubic-bezier(.2,.8,.4,1)', POP = 'cubic-bezier(.3,1.5,.5,1)';
function avWith(it){ const c = JSON.parse(JSON.stringify(COS.load())); c.owned[it.id] = c.owned[it.id] || {at: 1}; c.worn[cos2SlotFor(it, cos2Ctx())] = it.id; return Object.assign({}, loadAvatar(), COS.avatarPatch(c)); }
const myName = ()=> (typeof myProfile !== 'undefined' && myProfile && myProfile.name) || 'Guest';
const pcard = (av, cls, o)=> `<div class="arv-pc ${cls || ''}">${ui16PlayerCardHTML(av, myName(), Object.assign({size: 64}, o))}</div>`;
function favourite(){ const D = getCardDefs(), own = ownedCardIds(D); return [COS.topOf(COS.stats().cardUse), COS.profile().showcaseCard, myLeaderId, ...Object.keys(myDeckCounts || {}), ...own].find(id=> id && D[id] && D[id].name) || Object.keys(D)[0]; }
const tile = (id, cls, extraClass = '')=> `<div class="arv-cd ${cls || ''}">${cardTileHTML(getCardDefs()[id], {size: 'full', inPlay: true, extraClass})}</div>`;
function board(img, inner){ const D = getCardDefs(), ids = [...new Set([favourite(), ...Object.keys(myDeckCounts || {}), ...ownedCardIds(D), ...Object.keys(D)])].filter(id=> D[id] && D[id].art).slice(0, 6);
  const row = a=> `<div class="arv-row">${a.map(id=> `<i style="background-image:url(${escapeAttr(D[id].art)})"></i>`).join('')}</div>`;
  return `<div class="arv-bd"><div class="arv-bg" style="background-image:url(${img})"></div>${inner || ''}${row(ids.slice(0, 3))}<div class="arv-mid"></div>${row(ids.slice(3, 6))}</div>`; }
const MEADOW = ()=> artUrl('battlefields/m1');
const lookUp = (a, el, t0, t1, deg)=>{ a.T(el, 'rotate', [[t0, '0deg', OUT], [t0 + 130, (deg || -16) + 'deg'], [t1, (deg || -16) + 'deg', 'ease-in-out'], [t1 + 160, '0deg']]); };
const SCENES = {
  decor(it){ const av = avWith(it), n = COS2_DECOR.indexOf(cos2SlotFor(it, cos2Ctx())) + 1;
    return {html: pcard(av) + big(it, 'is-tok'), ms: 1750, play(a){ const head = a.$('.ui16-pcard-av > *'), own = a.$('.cos2-deco.is-d' + n), b = a.$('.is-tok'), p = a.box(head), q = own ? a.box(own) : p, y = p.y - p.h*.72;
      b.style.left = p.x + 'px'; b.style.top = y + 'px';
      a.T(b, 'translate', [[0, `0px ${-y - 70}px`, IN], [400, '0px 0px', OUT], [520, '0px -20px', IN], [640, '0px 0px'], [1150, '0px 0px', OUT], [1330, `${((q.x - p.x)*.5).toFixed(1)}px ${Math.min(-26, q.y - y - 26).toFixed(1)}px`, IN], [1520, `${(q.x - p.x).toFixed(1)}px ${(q.y - y).toFixed(1)}px`]]);
      a.T(b, 'rotate', [[0, '-40deg'], [400, '0deg'], [520, '10deg'], [640, '0deg'], [1150, '0deg'], [1520, '360deg']]); a.T(b, 'scale', [[1150, '1'], [1520, (Math.max(.25, Math.min(1, q.h/56))).toFixed(2)]]); a.T(b, 'opacity', [[1519, 1, 'step-end'], [1520, own ? 0 : 1]]);
      if(own){ a.T(own, 'opacity', [[0, 0, 'step-end'], [1520, 1]]); a.T(own, 'scale', [[1520, '1.5', OUT], [1700, '1']]); }
      a.T(head, 'scale', [[390, '1 1'], [440, '1.18 .78', OUT], [560, '.95 1.06'], [660, '1 1']]); lookUp(a, head, 700, 1180); a.bits(p.x, p.y - p.h*.4, 7, 400, '#fff6d0'); if(own) a.bits(q.x, q.y, 9, 1520);
      a.S(400, 'chestThud'); a.S(1160, 'lootPop', 2); a.S(1520, 'lootPop', 5); }}; },
  pet(it){ return {html: pcard(avWith(it)) + big(it, 'is-tok'), ms: 1900, play(a){ const own = a.$('.cos2-deco.is-pet'), b = a.$('.is-tok'), q = own ? a.box(own) : {x: W*.8, y: H*.7, h: 28}, head = a.$('.ui16-pcard-av > *'), tr = [], sc = [];
      b.style.left = q.x + 'px'; b.style.top = (q.y - 14) + 'px'; const X = [150, 96, 46, 0];
      X.forEach((x, k)=>{ const t = 80 + k*330, x0 = k ? X[k - 1] : 210; tr.push([t, `${x0}px 0px`, OUT], [t + 140, `${(x0 + x)/2}px -32px`, IN], [t + 280, `${x}px 0px`]); sc.push([t, '1 1'], [t + 140, '.94 1.08'], [t + 280, '1 1'], [t + 300, '1.12 .86'], [t + 329, '1 1']); a.S(t + 280, 'tokenTock'); });
      a.T(b, 'translate', tr); a.T(b, 'scale', sc.concat([[1420, '1 1'], [1560, (q.h/56).toFixed(2)]])); a.T(b, 'opacity', [[1559, 1, 'step-end'], [1560, own ? 0 : 1]]);
      if(own){ a.T(own, 'opacity', [[0, 0, 'step-end'], [1560, 1]]); a.T(own, 'scale', [[1560, '1.35', OUT], [1740, '1']]); }
      lookUp(a, head, 420, 1500, 14); const h = a.$('.arv-heart'); h.style.left = q.x + 'px'; h.style.top = (q.y - 20) + 'px'; a.T(h, 'opacity', [[1560, 0], [1640, 1], [1899, 0]]); a.T(h, 'translate', [[1560, '0px 0px', OUT], [1900, '0px -26px']]); a.S(1560, 'lootPop', 6); }, extra: '<span class="arv-heart">❤</span>'}; },
  avatar(it){ return {html: `<div class="arv-coin"><span>${avatarHTML(loadAvatar(), 132)}</span><span>${avatarHTML(avWith(it), 132)}</span></div>`, ms: 1350, play(a){ const c = a.$('.arv-coin');
      a.T(c, 'rotate', [[150, 'y 0deg', 'cubic-bezier(.3,0,.2,1)'], [1050, 'y 900deg']]); a.T(c, 'translate', [[150, '0px 0px', OUT], [560, '0px -34px', IN], [1050, '0px 0px']]); a.T(c, 'scale', [[1050, '1 1'], [1110, '1.12 .9'], [1260, '1 1']]);
      a.bits(W/2, H/2, 14, 1050); a.S(150, 'swiftZip'); a.S(1050, 'lootPop', 5); }}; },
  banner(it){ const av = avWith(it); return {html: pcard(loadAvatar(), 'is-old') + pcard(av, 'is-new') + '<i class="arv-roll"></i>', ms: 1350, play(a){ const n = a.$('.is-new'), r = a.$('.arv-roll'), p = a.box(a.$('.is-new .ui16-pcard')); r.style.height = (p.h + 14) + 'px'; r.style.top = p.y + 'px'; r.style.left = (p.x - p.w/2) + 'px';
      const L = (p.x - p.w/2 + 0)/W*100, R = 100 - (p.x + p.w/2)/W*100; a.T(n, 'clipPath', [[250, `inset(0 ${(100 - L).toFixed(1)}% 0 0)`, 'cubic-bezier(.5,0,.3,1)'], [1050, `inset(0 ${R.toFixed(1)}% 0 0)`], [1051, 'inset(0 0% 0 0)']]);
      a.T(r, 'translate', [[0, '-8px -130px', IN], [220, '-8px 0px'], [250, '-8px 0px', 'cubic-bezier(.5,0,.3,1)'], [1050, `${p.w - 8}px 0px`]]); a.T(r, 'scale', [[250, '1.5 1'], [1050, '.6 1']]); a.T(r, 'opacity', [[1050, 1], [1200, 0]]); a.S(220, 'chestThud'); a.S(300, 'swiftZip'); a.S(1050, 'lootPop', 4); a.bits(p.x + p.w/2, p.y, 8, 1050); }}; },
  border(it){ return {html: pcard(loadAvatar(), 'is-old') + pcard(avWith(it), 'is-new is-sweep'), ms: 1450, play(a){ const n = a.$('.is-new'), p = a.box(a.$('.is-new .ui16-pcard')), c = [[1, -1, 380], [1, 1, 620], [-1, 1, 900], [-1, -1, 1140]];
      a.T(n, '--arvp', [[200, 0, 'ease-in-out'], [1150, 1]]); c.forEach(([x, y, t], k)=>{ a.bits(p.x + x*p.w/2, p.y + y*p.h/2, 5, t); a.S(t, 'chestPing', 2 + k*2); }); a.T(n, 'scale', [[1150, '1'], [1220, '1.05'], [1380, '1']]); a.S(1160, 'lootPop', 5); }}; },
  title(it){ const av = avWith(it); return {html: pcard(av, '', {noTitle: true}), ms: 700 + Math.min(900, 70*_t(it.name).length), pen: true, play(a){ const head = a.$('.ui16-pcard-av > *'); lookUp(a, head, a.ms - 260, a.ms, -10); a.T(a.$('.ui16-pcard'), 'scale', [[a.ms - 200, '1', OUT], [a.ms - 120, '1.05'], [a.ms, '1']]); }}; },
  'name-effect'(it){ const av = avWith(it), nm = myName(); return {html: `<div class="arv-nm is-old">${[...nm].map(c=> `<b>${escapeHtml(c === ' ' ? '\u00a0' : c)}</b>`).join('')}</div><div class="arv-nm is-new">${cos2NameFxHTML(av, nm)}</div><i class="arv-glint"></i>`, ms: 1400, play(a){
      const L = a.$$('.is-old b'), st = Math.min(70, 600/Math.max(1, L.length)); L.forEach((b, k)=> a.T(b, 'translate', [[200 + k*st, '0px 0px', OUT], [290 + k*st, '0px -16px', IN], [400 + k*st, '0px 0px']]));
      const end = 300 + L.length*st; a.T(a.$('.is-new'), 'clipPath', [[260, 'inset(-20% 100% -20% 0)'], [end, 'inset(-20% 0% -20% 0)']]); a.T(a.$('.is-old'), 'clipPath', [[260, 'inset(-30% 0 -20% 0%)'], [end, 'inset(-30% 0 -20% 100%)']]);
      a.T(a.$('.arv-glint'), 'translate', [[200, '0px 0px'], [end, W - 26 + 'px 0px']]); a.T(a.$('.arv-glint'), 'opacity', [[200, 0], [300, 1], [end - 80, 1], [end, 0]]); L.forEach((b, k)=>{ if(k < 9) a.S(260 + k*st, 'chestPing', k); }); a.bits(W/2, H/2, 14, end); }}; },
  foil(it){ const id = favourite(); return {html: tile(id, 'is-old') + tile(id, 'is-new') + '<i class="arv-sweep"></i>', ms: 1500, mount(st){ const t = st.querySelector('.is-new .card-tile'); [...t.classList].filter(c=> /^(is-holo|holo-|p3-sheen)/.test(c)).forEach(c=> t.classList.remove(c)); t.querySelectorAll('.p3-sheen-layer').forEach(e=> e.remove()); t.classList.add('is-holo', 'holo-tilt', 'holo-' + it.finish); try{ decorateHolo(st); }catch(e){} },
      play(a){ const p = a.box(a.$('.is-new .card-tile')), x = d=> ((p.x - p.w/2 + d*p.w)/W*100).toFixed(1); a.T(a.$('.is-new'), 'clipPath', [[250, `polygon(0 0, ${x(-.1)}% 0, ${x(-.45)}% 100%, 0 100%)`, 'ease-in-out'], [1050, `polygon(0 0, ${x(1.45)}% 0, ${x(1.1)}% 100%, 0 100%)`]]);
      const w = a.$('.arv-sweep'); w.style.height = (p.h + 30) + 'px'; a.T(w, 'translate', [[250, `${p.x - p.w*.78}px 0px`, 'ease-in-out'], [1050, `${p.x + p.w*.78}px 0px`]]); a.T(w, 'opacity', [[200, 0], [330, 1], [950, 1], [1080, 0]]); [0, .35, .7].forEach((f, k)=> a.bits(p.x - p.w*.3 + f*p.w, p.y - p.h*.3 + k*p.h*.25, 5, 420 + k*230));
      a.T(a.$('.is-new .card-tile'), 'scale', [[1050, '1', OUT], [1150, '1.06'], [1400, '1']]); a.S(250, 'rareRise'); a.S(1050, 'chestReveal', 5, 1.1); }}; },
  'card-skin'(it){ const id = getCardDefs()[it.card] ? it.card : favourite(); return {html: tile(id, 'is-old') + tile(id, 'is-new', it.art ? ' p3a-' + p3Slug(it) : '')  , ms: 1350, mount(st){ const t = st.querySelector('.is-new .card-tile'); if(!t.querySelector('.p3s-fx')) t.insertAdjacentHTML('beforeend', P3_FX_HTML); t.classList.add('p3s', 'p3s-' + it.fx); if(it.tier !== 'S1' && fxAtLeast('med')) t.classList.add('p3s-move'); },
      play(a){ a.T(a.$('.is-new'), 'clipPath', [[300, 'circle(0% at 50% 50%)', OUT], [950, 'circle(75% at 50% 50%)']]); a.$$('.card-tile').forEach(t=> a.T(t, 'scale', [[120, '1'], [300, '.92', POP], [560, '1.06'], [900, '1']])); a.bits(W/2, H/2, 16, 320); a.S(300, 'chestReveal', 4, 1); }}; },
  arrival(it){ return {html: tile(favourite(), 'is-new'), ms: 2300, play(a){ const c = a.$('.card-tile'), t = [60, 1180]; a.T(c, 'translate', t.flatMap(x=> [[x, '0px -230px', IN], [x + 300, '0px 0px'], [x + 960, '0px 0px', 'step-end']]).slice(0, -1)); a.T(c, 'scale', t.flatMap(x=> [[x + 300, '1 1'], [x + 350, '1.08 .93'], [x + 470, '1 1']]));
      t.forEach(x=>{ a.at(x + 300, ()=>{ kit('chestThud'); try{ V().cardArrival(c, slug(it), {}); }catch(e){} }); }); }}; },
  farewell(it){ return {html: tile(favourite(), 'is-new'), ms: 2100, play(a){ const c = a.$('.card-tile'); a.T(c, 'opacity', [[420, 1], [900, 0], [1600, 0], [1850, 1]]); a.T(c, 'scale', [[420, '1'], [900, '.86'], [1600, '.86', POP], [1850, '1']]); a.T(c, 'translate', [[300, '0px 0px'], [420, '-4px 0px'], [480, '4px 0px'], [540, '0px 0px']]);
      a.at(420, ()=>{ kit('lootPop', 1); try{ V().cardFarewell(c, slug(it), {}); }catch(e){} }); a.S(1620, 'lootPop', 5); }}; },
  'card-back'(it){ const b = `<i class="bw-back bk-unit${p3BackCls({back: it})}"></i>`; return {html: `<div class="arv-fan is-l">${b}</div><div class="arv-fan is-r">${b}</div><div class="arv-flip"><span>${tile(favourite())}</span><span>${b}</span></div>`, ms: 1500, play(a){
      a.T(a.$('.arv-flip'), 'rotate', [[200, 'y 0deg', 'cubic-bezier(.5,0,.3,1)'], [760, 'y 180deg']]); a.T(a.$('.arv-flip'), 'translate', [[200, '0px 0px', OUT], [480, '0px -18px', IN], [760, '0px 0px']]);
      [['.is-l', -1], ['.is-r', 1]].forEach(([s, d])=>{ a.T(a.$(s), 'opacity', [[780, 0, 'step-end'], [781, 1]]); a.T(a.$(s), 'rotate', [[800, '0deg', POP], [1150, 14*d + 'deg']]); a.T(a.$(s), 'translate', [[800, '0px 0px', POP], [1150, 44*d + 'px 10px']]); });
      a.S(220, 'swiftZip'); a.S(800, 'lootPop', 3); a.S(900, 'lootPop', 5); a.bits(W/2, H/2, 12, 800); }}; },
  'board-frame'(it){ const img = ART[it.id] ? artUrl(ART[it.id]) : ''; return {html: board(MEADOW(), ['t', 'r', 'b', 'l'].map(s=> `<i class="arv-fr is-${s}${img ? '' : ' is-plain'}" style="${img ? `background-image:url(${img})` : ''}"></i>`).join('')) + (img ? '' : big(it, 'is-crest')), ms: 1600, play(a){ const bd = a.$('.arv-bd'), sh = [];
      [['.is-t', 0, -150, 50, 6], ['.is-r', 190, 0, 94, 50], ['.is-b', 0, 150, 50, 94], ['.is-l', -190, 0, 6, 50]].forEach(([s, x, y, bx, by], k)=>{ const t = 120 + k*290, e = a.$('.arv-fr' + s); a.T(e, 'translate', [[t, `${x}px ${y}px`, IN], [t + 230, '0px 0px']]); a.T(e, 'opacity', [[t, 0], [t + 60, 1]]); sh.push([t + 230, '0px 0px'], [t + 262, `${-Math.sign(x)*4}px ${-Math.sign(y)*4}px`], [t + 300, '0px 0px']);
        const p = a.box(bd); a.bits(p.x - p.w/2 + bx/100*p.w, p.y - p.h/2 + by/100*p.h, 6, t + 230, '#e8dcc0'); a.S(t + 230, 'chestThud'); });
      a.T(bd, 'translate', sh); a.T(bd, 'scale', [[1290, '1', OUT], [1370, '1.05'], [1540, '1']]); a.S(1300, 'lootPop', 6); const c = a.$('.is-crest'); if(c) a.T(c, 'scale', [[1200, '0', POP], [1450, '1']]); }}; },
  battlefield(it){ return {html: board(MEADOW(), ART[it.id] ? `<div class="arv-bg is-new" style="background-image:url(${artUrl(ART[it.id])})"></div>` : `<div class="arv-bg is-new is-plain">${glyph(it)}</div>`), ms: 1350, play(a){ a.T(a.$('.arv-bg.is-new'), 'clipPath', [[250, 'circle(0% at 50% 50%)', 'ease-in-out'], [1000, 'circle(75% at 50% 50%)']]);
      a.$$('.arv-row i').forEach((e, k)=>{ const t = 400 + (k % 3)*70 + (k > 2 ? 40 : 0); a.T(e, 'translate', [[t, '0px 0px', OUT], [t + 120, '0px -9px', IN], [t + 250, '0px 0px']]); }); a.S(250, 'swiftZip'); a.S(1000, 'lootPop', 4); }}; },
  'lane-pip'(it){ return {html: board(MEADOW(), [22, 50, 78].map(x=> big(it, 'is-pip', `left:${x}%;top:50%`)).join('')), ms: 1250, play(a){ a.$$('.is-pip').forEach((e, k)=>{ const t = 150 + k*240; a.T(e, 'translate', [[t, '0px -170px', IN], [t + 260, '0px 0px', OUT], [t + 340, '0px -12px', IN], [t + 430, '0px 0px']]); a.S(t + 260, 'lootPop', 2 + k*2); }); }}; },
  'bramble-look'(it){ const P = [[4, 92], [3, 66], [5, 38], [4, 12], [30, 4], [96, 92], [97, 64], [95, 36], [96, 10], [70, 4]]; return {html: board(MEADOW(), P.map(([x, y])=> big(it, 'is-vine', `left:${x}%;top:${y}%`)).join('')), ms: 1350, play(a){ a.$$('.is-vine').forEach((e, k)=>{ const t = 150 + (k % 5)*170; a.T(e, 'scale', [[t, '0', POP], [t + 330, '1']]); a.T(e, 'rotate', [[t, '-50deg'], [t + 330, `${(k % 3 - 1)*14}deg`]]); if(k < 5) a.S(t, 'lootPop', k); }); }}; },
  'trigger-plate'(it){ return {html: board(MEADOW(), big(it, 'is-plate', 'left:50%;top:74%')), ms: 1250, play(a){ const e = a.$('.is-plate'); a.T(e, 'scale', [[200, '3', IN], [520, '1'], [570, '1.2 .8'], [700, '1 1']]); a.T(e, 'opacity', [[200, 0], [280, 1]]); a.T(e, 'rotate', [[200, 'y 0deg'], [520, 'y 360deg']]); a.bits(W/2, H*.68, 10, 520); a.S(520, 'chestThud'); a.S(560, 'lootPop', 4); }}; },
  'tribe-flourish'(it){ return {html: board(MEADOW(), [0, 1, 2, 3, 4, 5].map(()=> big(it, 'is-orb', 'left:50%;top:76%')).join('')), ms: 1700, play(a){ a.$$('.is-orb').forEach((e, k)=>{ const pts = []; for(let j = 0; j <= 12; j++){ const g = k/6*Math.PI*2 + j/12*Math.PI*3; pts.push([150 + j*115, `${(Math.cos(g)*92).toFixed(1)}px ${(Math.sin(g)*34).toFixed(1)}px`]); } a.T(e, 'translate', pts); a.T(e, 'opacity', [[150, 0], [300, 1], [1400, 1], [1600, k ? 0 : 1]]); });
      a.$$('.arv-row:last-child i').forEach((e, k)=> a.T(e, 'translate', [[500 + k*90, '0px 0px', OUT], [620 + k*90, '0px -14px', IN], [760 + k*90, '0px 0px']])); a.S(150, 'swiftZip'); a.S(600, 'lootPop', 3); a.S(900, 'lootPop', 5); }}; },
  emote(it){ return {html: `<div class="arv-me">${avatarHTML(loadAvatar(), 92)}</div><div class="arv-say">${big(it)}</div>`, ms: 1800, play(a){ const s = a.$('.arv-say'), g = a.$('.arv-say .arv-big'), m = a.$('.arv-me'); a.T(s, 'scale', [[250, '0', POP], [560, '1']]); a.T(m, 'translate', [[120, '0px 0px', OUT], [230, '0px -18px', IN], [340, '0px 0px']]); a.T(m, 'scale', [[340, '1 1'], [390, '1.1 .88'], [480, '1 1']]);
      const tr = [], ro = []; [620, 1140].forEach(t=>{ tr.push([t, '0px 0px', OUT], [t + 130, '0px -16px', IN], [t + 260, '0px 0px']); ro.push([t, '0deg'], [t + 90, '-14deg'], [t + 230, '14deg'], [t + 380, '0deg']); a.S(t, 'lootPop', t > 1000 ? 6 : 3); }); a.T(g, 'translate', tr); a.T(g, 'rotate', ro); a.S(260, 'swiftZip'); }}; },
  'map-marker'(it){ return {html: road(it, [[72, 34]], 'is-pin'), ms: 1200, play(a){ const e = a.$('.is-pin'), r = a.$('.arv-ring'), p = a.box(e); a.T(e, 'translate', [[120, '0px -190px', IN], [440, '0px 0px', OUT], [550, '0px -22px', IN], [680, '0px 0px']]); r.style.left = '72%'; r.style.top = '40%'; a.T(r, 'opacity', [[440, 0, 'step-end'], [441, 1], [1000, 0]]); a.T(r, 'scale', [[440, '.3', OUT], [1000, '2.6']]); a.bits(p.x, p.y + 14, 8, 440, '#e8dcc0'); a.S(440, 'chestThud'); a.S(680, 'lootPop', 4); }}; },
  trail(it){ return {html: road(it, ROAD, 'is-step') + `<span class="arv-walker">${avatarHTML(loadAvatar(), 46)}</span>`, ms: 1800, play(a){ const w = a.$('.arv-walker'), n = ROAD.length, pos = ([x, y])=> `${(x/100*300).toFixed(1)}px ${(y/100*190 - 26).toFixed(1)}px`; a.T(w, 'translate', ROAD.flatMap((p, k)=>{ const t = 120 + k*230, q = ROAD[k + 1]; return q ? [[t, pos(p), OUT], [t + 110, pos([(p[0] + q[0])/2, (p[1] + q[1])/2 - 6]), IN]] : [[t, pos(p)]]; }));
      a.$$('.is-step').forEach((e, k)=>{ const t = 120 + k*230 + 120; if(k === n - 1){ a.T(e, 'opacity', [[0, 0]]); return; } a.T(e, 'scale', [[t, '0', POP], [t + 220, '1']]); a.S(t, 'tokenTock'); }); }}; },
  'victory-sting'(it){ return {html: `<div class="arv-horn">${big(it)}</div>` + [0, 1, 2, 3, 4, 5].map(k=> `<span class="arv-note">${k % 2 ? '♪' : '♫'}</span>`).join(''), ms: 1700, play(a){ const h = a.$('.arv-horn'); a.T(h, 'rotate', [[150, '0deg'], [350, '-16deg'], [1200, '-16deg'], [1400, '0deg']]); const sc = [[200, '1']]; [300, 520, 740, 960].forEach((t, k)=>{ sc.push([t, '1'], [t + 60, k === 3 ? '1.3' : '1.14'], [t + 180, '1']); a.S(t, 'chestReveal', k === 3 ? 5 : 0, [1, 1.26, 1.5, 2][k]); }); a.T(h, 'scale', sc);
      a.$$('.arv-note').forEach((e, k)=>{ const t = 300 + k*130, g = -1.35 + k*.42; a.T(e, 'translate', [[t, '0px 0px', OUT], [t + 620, `${(Math.cos(g - .6)*120).toFixed(0)}px ${(-58 - (k % 3)*22)}px`]]); a.T(e, 'opacity', [[t, 0], [t + 80, 1], [t + 420, 1], [t + 620, 0]]); }); }}; },
  'codex-cover'(it){ return {html: `<div class="arv-book"><i class="arv-page"></i><div class="arv-cover"><span>${glyph(it)}</span></div></div>`, ms: 1250, play(a){ const c = a.$('.arv-cover'), b = a.$('.arv-book'); a.T(c, 'rotate', [[200, 'y -168deg', IN], [760, 'y 0deg']]); a.T(b, 'translate', [[200, '55px 0px', IN], [760, '0px 0px']]); a.T(b, 'scale', [[760, '1 1'], [820, '1.07 .95'], [960, '1 1']]); a.bits(W/2, H/2 + 60, 10, 760, '#e8dcc0'); a.S(260, 'swiftZip'); a.S(760, 'chestThud'); }}; },
  'ex-heart'(it){ return {html: `<div class="arv-line">${big(it).repeat(3)}</div>`, ms: 1400, play(a){ a.$$('.arv-big').forEach((e, k)=>{ const t = 150 + k*220; a.T(e, 'scale', [[t, '0', POP], [t + 260, '1'], [960, '1', OUT], [1040, '1.25'], [1120, '1'], [1180, '1.16'], [1300, '1']]); a.S(t, 'lootPop', 2 + k); }); a.S(960, 'heartbeat', false); }}; },
  'ex-tally'(it){ return {html: `<div class="arv-line is-small">${big(it).repeat(5)}</div>`, ms: 1400, play(a){ a.$$('.arv-big').forEach((e, k)=>{ const t = 150 + k*190; a.T(e, 'translate', [[t, '0px -130px', IN], [t + 220, '0px 0px', OUT], [t + 290, '0px -9px', IN], [t + 360, '0px 0px']]); a.T(e, 'opacity', [[t, 0], [t + 60, 1]]); a.S(t + 220, 'chestPing', k*2); }); }}; },
  'ex-stamp'(it){ return {html: `<div class="arv-paper"><i></i><i></i><i></i>${big(it)}</div>`, ms: 1200, play(a){ const e = a.$('.arv-big'), p = a.$('.arv-paper'); a.T(e, 'scale', [[250, '3.4', IN], [520, '1']]); a.T(e, 'opacity', [[250, 0], [400, 1]]); a.T(p, 'translate', [[520, '0px 0px'], [550, '0px 7px'], [600, '0px -4px'], [680, '0px 0px']]); a.bits(W/2, H/2, 12, 520, '#e8dcc0'); a.S(520, 'chestThud'); }}; },
  'ex-badge-frame'(it){ return {html: `<div class="arv-badge is-sweep">${glyph(it)}</div>`, ms: 1300, play(a){ const b = a.$('.arv-badge'); a.T(b, '--arvp', [[200, 0, 'ease-in-out'], [950, 1]]); a.T(b, 'scale', [[950, '1', OUT], [1040, '1.12'], [1200, '1']]); [2, 5, 8].forEach((r, k)=> a.S(260 + k*240, 'chestPing', r)); a.bits(W/2, H/2, 14, 950); }}; },
};
const ROAD = [[8, 86], [24, 66], [42, 74], [58, 50], [74, 58], [90, 30]];
function road(it, pts, cls){ return `<div class="arv-map"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M8 86 L24 66 L42 74 L58 50 L74 58 L90 30"/></svg><i class="arv-ring"></i>${pts.map(([x, y])=> big(it, cls, `left:${x}%;top:${y}%`)).join('')}</div>`; }
const plain = it=> ({html: big(it, 'is-solo'), ms: 900, play(a){ a.T(a.$('.is-solo'), 'scale', [[100, '.2', POP], [480, '1']]); a.bits(W/2, H/2, 12, 380); a.S(300, 'lootPop', 4); }});
const sceneOf = it=>{ try{ return (SCENES[it.category] || plain)(it); }catch(e){ console.warn('arrive', it.id, e); return plain(it); } };
function run(stage, sc, it, still, name){
  const A = [], timers = new Set(), Z = stage.offsetWidth ? stage.getBoundingClientRect().width/W : 1, col = cos2RarColor(it.rarity), tier = chest1Tier(it.rarity); let over = false;
  stage.innerHTML = sc.html + (sc.extra || ''); stage.dataset.scene = it.category; if(sc.mount) try{ sc.mount(stage); }catch(e){}
  stage.querySelectorAll('.arv-cd').forEach(e=>{ const t = e.firstElementChild, r = t && t.getBoundingClientRect(); if(r && r.height) t.style.zoom = String(Math.min(1.4, 214/(r.height/Z))); });
  if(still) return {finish(){}, stop(){}, done: Promise.resolve()};
  const a = {ms: sc.ms, $: s=> stage.querySelector(s), $$: s=> [...stage.querySelectorAll(s)], T(el, prop, pts){ if(!el) return; const x = V().track(el, prop, pts, sc.ms); if(x) A.push(x); },
    at(ms, fn){ const id = setTimeout(()=>{ timers.delete(id); fn(); }, ms); timers.add(id); }, S(ms, ...s){ a.at(ms, ()=> kit(...s)); },
    box(el){ const s = stage.getBoundingClientRect(), r = el.getBoundingClientRect(); return {x: (r.left - s.left + r.width/2)/Z, y: (r.top - s.top + r.height/2)/Z, w: r.width/Z, h: r.height/Z}; },
    bits(x, y, n, ms, c){ if(!fxAtLeast('med')) n = Math.ceil(n/3); n = Math.round(n*(1 + tier*.25)); for(let k = 0; k < n; k++){ const e = document.createElement('i'), g = k/n*Math.PI*2 + Math.random()*.7, d = 20 + Math.random()*(26 + tier*10), z = k % 3 ? 4 : 6; e.className = 'arv-bit'; e.style.cssText = `left:${x - z/2}px;top:${y - z/2}px;width:${z}px;height:${z}px;background:${c || (k % 2 ? col : '#fff6d0')}`; stage.appendChild(e);
      a.T(e, 'translate', [[ms, '0px 0px', OUT], [Math.min(sc.ms, ms + 420), `${(Math.cos(g)*d).toFixed(1)}px ${(Math.sin(g)*d).toFixed(1)}px`]]); a.T(e, 'opacity', [[ms, 0, 'step-end'], [ms + 1, 1], [Math.min(sc.ms, ms + 420), 0]]); } }};
  sc.play(a);
  const t0 = sc.pen ? 120 : Math.max(0, sc.ms - 480), txt = name.querySelector('b'), pen = name.querySelector('.arv-pen'); a.T(name, 'clipPath', [[t0, 'inset(-30px 50% -10px 50%)', OUT], [t0 + 260, 'inset(-30px -20px -10px -20px)']]);
  if(sc.pen && pen){ const w = txt.getBoundingClientRect().width/Z, e0 = t0 + 260, e1 = sc.ms - 280; a.T(txt, 'clipPath', [[e0, 'inset(0 100% 0 0)'], [e1, 'inset(0 0% 0 0)']]); const pts = []; for(let k = 0; k <= 12; k++) pts.push([e0 + (e1 - e0)*k/12, `${(w*k/12).toFixed(1)}px ${k % 2 ? -5 : 2}px`]); a.T(pen, 'translate', pts); a.T(pen, 'opacity', [[e0 - 60, 0], [e0, 1], [e1, 1], [e1 + 160, 0]]); for(let t = e0; t < e1; t += 130) a.S(t, 'tokenTock'); a.S(e1, 'lootPop', 5); }
  if(tier >= 2) a.S(sc.ms - 120, 'packReveal', tier >= 3 ? 11 : 7);
  let ok; const done = new Promise(r=> ok = r); const end = ()=>{ if(over) return; over = true; timers.forEach(clearTimeout); timers.clear(); A.forEach(x=>{ try{ x.finish(); }catch(e){} }); stage.querySelectorAll('.arv-bit').forEach(e=> e.remove()); ok(); };
  const last = setTimeout(end, sc.ms); if(document.hidden) end();
  return {finish(){ clearTimeout(last); const was = over; end(); return !was; }, stop(){ clearTimeout(last); end(); A.forEach(x=>{ try{ x.cancel(); }catch(e){} }); }, done};
}
const KICK = {art: ['🖼️', 'ui.bb1-won'], drop: ['✨', 'ui.cos2-drop'], pack: ['🎁', 'ui.cos2-pack']};
let cur = null;
function show(list){
  if(cur) cur.close();
  const rank = it=> (cos2Shows(it) ? 100 : 0) + COS.rank(it.rarity);
  const all = list.filter(x=> x && x.it).sort((a, b)=> rank(a.it) - rank(b.it)); if(!all.length) return Promise.resolve();
  const packs = all.filter(x=> x.kind === 'pack'), rest = all.filter(x=> x.kind !== 'pack'), many = all.length > MANY, turn = many ? (packs.length ? packs : rest.slice(-1)) : packs.concat(rest), still = !fxAtLeast('low') || reducedMotion() || !V() || !V().track, back = document.activeElement;
  const ov = document.createElement('div'); ov.className = 'modal-overlay cos2-reveal arv' + (still ? ' is-still' : ''); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); document.body.appendChild(ov);
  const unInert = bwInertOthers(ov); let i = -1, shelved = false, scene = null, unHold = null, gone = false, tm = 0, resolve; const done = new Promise(r=> resolve = r);
  const close = ()=>{ if(gone) return; gone = true; clearTimeout(tm); if(scene) scene.stop(); if(unHold) unHold(); document.removeEventListener('keydown', onKey, true); unInert(); ov.remove(); if(cur === api) cur = null; try{ if(back && back.isConnected && back !== document.body) back.focus({preventScroll: true}); }catch(e){} resolve(); };
  const onKey = e=>{ if(e.key !== 'Escape') return; e.preventDefault(); e.stopPropagation(); close(); };
  const focus = s=> setTimeout(()=>{ const b = !gone && ov.querySelector(s); if(b) b.focus({preventScroll: true}); }, 30);
  const next = ()=>{ clearTimeout(tm); if(shelved) close(); else if(i + 1 < turn.length) step(); else if(many) shelf(); else close(); };
  function step(){ if(scene) scene.stop(); const x = turn[++i], it = x.it, k = KICK[x.kind] || ['🎨', COS2_CAT_TX[it.category]], more = i + 1 < turn.length || many, tier = chest1Tier(it.rarity), later = !cos2Shows(it);
    ov.style.setProperty('--cos-r', cos2RarColor(it.rarity)); ov.dataset.tier = tier; ov.setAttribute('aria-label', TX(k[1]) + ': ' + _t(it.name));
    ov.innerHTML = `<i class="arv-rays" aria-hidden="true"></i><div class="modal arv-col"><div class="cos2-reveal-kick">${k[0]} ${escapeHtml(TX(k[1]))}${turn.length > 1 ? ` <span class="arv-of">${i + 1}/${turn.length}</span>` : ''}</div>
      <div class="arv-view"><div class="arv-stage" aria-hidden="true"></div></div>
      <div class="arv-txt"><div class="arv-name${_t(it.name).length > 20 ? ' is-long' : ''}"><b>${escapeHtml(_t(it.name))}</b><i class="arv-pen" aria-hidden="true">🪶</i></div><small>${escapeHtml(rarityLabelOf(it.rarity))} · ${escapeHtml(TX(COS2_CAT_TX[it.category]))}</small>${later ? `<small class="arv-later">${escapeHtml(TX('ui.cos2-later'))}</small>` : ''}
      <div class="cos2-reveal-btns"><button type="button" class="btn primary" data-act="wear">${escapeHtml(TX('ui.cos2-wear-it'))}</button><button type="button" class="btn" data-act="ok">${escapeHtml(more ? TX('ui.deck2-next') : _t('Continue'))}</button></div>${all.length > 1 ? `<small class="arv-hint">${escapeHtml(TX('ui.open1-hold', {n: all.length}))}</small>` : ''}</div></div>`;
    scene = run(ov.querySelector('.arv-stage'), sceneOf(it), it, still, ov.querySelector('.arv-name')); if(still) kit('lootPop', 4); focus('[data-act="wear"]'); }
  function shelf(){ if(gone) return; clearTimeout(tm); if(scene){ scene.stop(); scene = null; } if(unHold){ unHold(); unHold = null; } shelved = true; const top = all[all.length - 1].it; ov.style.setProperty('--cos-r', cos2RarColor(top.rarity)); const t = TX('ui.cos2-toast-new-n', {n: all.length}); ov.setAttribute('aria-label', t);
    ov.innerHTML = `<i class="arv-rays" aria-hidden="true"></i><div class="modal arv-col is-shelf"><div class="cos2-reveal-kick">${escapeHtml(t)}</div><div class="cos2-grid">${all.slice().reverse().map(({it}, k)=> `<button type="button" class="cos2-tile" data-arv-id="${escapeAttr(it.id)}" style="--cos-r:${cos2RarColor(it.rarity)};--k:${k}"><span class="cos2-glyph" aria-hidden="true">${glyph(it)}</span><span class="cos2-nm">${escapeHtml(_t(it.name))}</span><small></small></button>`).join('')}</div>
      <div class="cos2-reveal-btns"><button type="button" class="btn primary" data-act="ok">${escapeHtml(_t('Continue'))}</button></div></div>`; paint(); if(!still) all.slice(0, 8).forEach((x, k)=> setTimeout(()=>{ if(!gone) kit('lootPop', k); }, 60*k)); focus('[data-act="ok"]'); }
  const paint = ()=>{ const c = COS.load(); ov.querySelectorAll('[data-arv-id]').forEach(b=>{ const it = COS.item(b.dataset.arvId), on = Object.values(c.worn).includes(it.id); b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); b.querySelector('small').textContent = on ? '✓ ' + TX('ui.cos2-worn') : TX('ui.cos2-wear-it'); }); };
  ov.addEventListener('click', e=>{ const b = e.target.closest('button'); if(!b){ if(scene) scene.finish(); return; }
    if(b.dataset.arvId){ cos2WearNow(COS.item(b.dataset.arvId)); kit('lootPop', 5); paint(); return; }
    if(b.dataset.act === 'wear'){ if(b.classList.contains('is-on')) return next(); cos2WearNow(turn[i].it); if(scene) scene.finish(); b.classList.add('is-on'); b.textContent = '✓ ' + TX('ui.cos2-worn'); kit('chestReveal', 3, 1.2); if(!still) try{ ov.querySelector('.arv-stage').animate([{translate: '0px 0px'}, {translate: '0px -12px', offset: .35, easing: 'ease-in'}, {translate: '0px 0px'}], {duration: 320, easing: 'ease-out'}); }catch(x){} tm = setTimeout(next, still ? 300 : 620); return; }
    next(); });
  document.addEventListener('keydown', onKey, true);
  const api = {ov, close, get i(){ return i; }, get scene(){ return scene; }}; cur = api;
  if(all.length > 1 && V() && V().holdAnywhere) unHold = V().holdAnywhere(ov, shelf);
  step(); return done;
}
return {show, stop(){ if(cur) cur.close(); }, state: ()=> cur, scenes: ()=> Object.keys(SCENES)};
})();
