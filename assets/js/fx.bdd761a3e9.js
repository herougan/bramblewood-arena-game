(function(root){
'use strict';
if(typeof document === 'undefined') return;
const G = ()=> (typeof gsap !== 'undefined' ? gsap : null);
const reduce = ()=> !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const tileOf = el=> (el && el.querySelector && el.querySelector('.card-tile')) || el;
const centre = el=>{ const r = el.getBoundingClientRect(); return {x:r.left + r.width/2, y:r.top + r.height/2, w:r.width, h:r.height, r}; };
const shown = e=>{ try{ Object.defineProperty(e, 'offsetParent', {value: document.body, configurable: true}); }catch(err){} return e; };
const layer = (cls, html)=>{ const e = document.createElement('div'); e.className = 'sfx ' + cls; e.setAttribute('aria-hidden', 'true'); if(html) e.innerHTML = html; document.body.appendChild(e); return shown(e); };
const prime = els=>{ const g = G(); if(g){ els.forEach(e=>{ try{ g.getProperty(e, 'x'); }catch(err){} });
  const op = els.map(e=>{ try{ return e.style.opacity ? null : getComputedStyle(e).opacity; }catch(err){ return null; } }); els.forEach((e, i)=>{ if(op[i] != null) e.style.opacity = op[i]; }); } return els; };
const layers = (n, cls, html)=>{ const out = []; for(let i = 0; i < n; i++) out.push(layer(typeof cls === 'function' ? cls(i) : cls, html)); return prime(out); };
const IMG = {arrow:'', fire:''};
const GREEN_PLUS = '<svg class="sfx-gplus" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" style="display:block; overflow:visible">'
  + '<path d="M9.3 2.6h5.4v6.7h6.7v5.4h-6.7v6.7H9.3v-6.7H2.6V9.3h6.7z" fill="#46d768" stroke="#1d7f37" stroke-width="1.5" stroke-linejoin="round"/>'
  + '<path d="M10.6 4.2h1.6v6.4H5.4" fill="none" stroke="#c9ffd4" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/></svg>';
const later = (fn, ms)=>{ const run = ()=>{ try{ fn && fn(); }catch(e){} }; const g = G(); if(g) g.delayedCall(Math.max(0, ms|0)/1000, run); else setTimeout(run, Math.max(0, ms|0)); };
function aimPoint(target){
  const c = centre(target);
  return {x: c.r.left + c.w*(0.36 + Math.random()*0.28), y: c.r.top + c.h*(0.34 + Math.random()*0.3)};
}
function burst(x, y, ang, kind, n){
  const g = G(); if(!g || reduce()) return;
  const pBatch = layers((n||8), 'sfx-bit sfx-bit-' + kind); for(let i = 0; i < (n||8); i++){
    const p = pBatch[i];
    const a = (ang + 180 + (Math.random()*120 - 60)) * Math.PI/180, d = 18 + Math.random()*34;
    g.set(p, {x:x - 3, y:y - 3, rotation:Math.random()*360, opacity:1, scale:kind==='fire' ? 1.2 : 1});
    g.to(p, {x:`+=${Math.cos(a)*d}`, y:`+=${Math.sin(a)*d + (kind==='fire' ? -16 : 10)}`, rotation:`+=${Math.random()*200-100}`, opacity:0, scale:.3,
      duration:.35 + Math.random()*.25, ease:'power2.out', onComplete:()=> p.remove()});
  }
}
function ring(x, y, cls, size, ms){
  const g = G(); const r = layer('sfx-ring ' + (cls||''));
  if(!g){ later(()=> r.remove(), ms||400); return; }
  g.set(r, {x:x, y:y, xPercent:-50, yPercent:-50, width:8, height:8, opacity:.95});
  g.to(r, {width:size||70, height:size||70, opacity:0, duration:(ms||420)/1000, ease:'power2.out', onComplete:()=> r.remove()});
}
function knock(target, ang, power){
  const g = G(); if(!g || reduce()) return;
  const t = tileOf(target); const k = power||1;
  const dx = Math.cos(ang*Math.PI/180)*8*k, dy = Math.sin(ang*Math.PI/180)*8*k;
  g.timeline().to(t, {x:dx, y:dy, rotation:dx*0.6, scaleX:1 + 0.05*k, scaleY:1 - 0.07*k, duration:.06, ease:'power2.out'})
    .to(t, {x:0, y:0, rotation:0, scaleX:1, scaleY:1, duration:.42, ease:'elastic.out(1, 0.45)', clearProps:'transform'});
}
function bowShot(shooter, target, o){
  o = o || {};
  const draw = o.draw == null ? 240 : o.draw, flight = o.flight == null ? 260 : o.flight;
  const g = G();
  if(!shooter || !target || !g){ later(o.onRelease, draw); later(o.onImpact, draw + flight); return; }
  const s = centre(shooter), aim = aimPoint(target);
  const ang = Math.atan2(aim.y - s.y, aim.x - s.x) * 180/Math.PI, rad = ang*Math.PI/180;
  const ux = Math.cos(rad), uy = Math.sin(rad);
  const W = 53, H = 19;
  const src = o.fire ? (IMG.fire || IMG.arrow) : IMG.arrow;
  const a = layer('sfx-arrow' + (o.fire ? ' is-fire' : ''), src ? `<img src="${src}" alt="">` : '<span class="sfx-arrow-glyph">➶</span>');
  const tile = tileOf(shooter);
  const nockX = s.x + ux*W*0.42 - W/2, nockY = s.y + uy*W*0.42 - H/2;
  g.set(a, {x:nockX, y:nockY, rotation:ang, transformOrigin:'50% 50%', opacity:0, scaleX:.8});
  const tl = g.timeline();
  tl.to(a, {opacity:1, duration:Math.min(.08, draw/1000*0.3)}, 0)
    .to(a, {x:nockX - ux*16, y:nockY - uy*16, scaleX:.92, duration:draw/1000, ease:'power2.out'}, 0);
  if(!reduce()) tl.to(tile, {x:-ux*9, y:-uy*9, rotation:-ux*3, scaleY:.97, duration:draw/1000, ease:'power2.out'}, 0);
  if(o.fire){
    const flame = layer('sfx-tipflame');
    const tipX = ()=> (g.getProperty(a, 'x') + W/2 + ux*W*0.46), tipY = ()=> (g.getProperty(a, 'y') + H/2 + uy*W*0.46);
    const follow = ()=>{ g.set(flame, {x:tipX() - 6.5, y:tipY() - 6.5}); };
    g.ticker.add(follow);
    g.fromTo(flame, {scale:.3, opacity:0}, {scale:1, opacity:1, duration:draw/1000, ease:'power1.out'});
    later(()=>{ g.ticker.remove(follow); flame.remove(); }, draw + 20);
  }
  tl.add(()=>{
    ring(s.x - ux*6, s.y - uy*6, 'sfx-string', 46, 320);
    if(o.onRelease) try{ o.onRelease(); }catch(e){}
  }, draw/1000);
  if(!reduce()) tl.to(tile, {x:ux*7, y:uy*7, rotation:ux*2, scaleY:1.02, duration:.06, ease:'power3.out'}, draw/1000)
    .to(tile, {x:-ux*4, y:-uy*4, rotation:-ux*1, scaleY:1, duration:.09, ease:'power1.inOut'}, draw/1000 + .06)
    .to(tile, {x:0, y:0, rotation:0, duration:.28, ease:'elastic.out(1, 0.5)', clearProps:'transform'}, draw/1000 + .15);
  const endX = aim.x - ux*W*0.36 - W/2, endY = aim.y - uy*W*0.36 - H/2;
  const dist = Math.hypot(aim.x - s.x, aim.y - s.y), lift = Math.min(28, dist*0.08) * (Math.abs(ux) > 0.4 ? 1 : 0.4);
  tl.to(a, {x:endX, duration:flight/1000, ease:'power2.in'}, draw/1000)
    .to(a, {y:endY, duration:flight/1000, ease:'power2.in'}, draw/1000)
    .fromTo(a, {scaleX:1.25}, {scaleX:1.1, duration:flight/1000, ease:'none'}, draw/1000);
  if(lift > 4) tl.to(a, {keyframes:[{marginTop:-lift, duration:flight/2000, ease:'power1.out'}, {marginTop:0, duration:flight/2000, ease:'power1.in'}]}, draw/1000);
  if(o.fire && !reduce()){
    for(let i = 0; i < 8; i++){
      const t = (i + 1) / 9, e = layer('sfx-ember');
      const ex = s.x + (aim.x - s.x)*t*t, ey = s.y + (aim.y - s.y)*t*t;
      g.set(e, {x:ex - 3, y:ey - 3, opacity:0});
      g.to(e, {opacity:1, duration:.04, delay:(draw + flight*Math.sqrt(t))/1000});
      g.to(e, {y:`-=${14 + Math.random()*16}`, x:`+=${Math.random()*10 - 5}`, opacity:0, scale:.25, duration:.5, delay:(draw + flight*Math.sqrt(t))/1000 + .04, ease:'power1.out', onComplete:()=> e.remove()});
    }
  }
  tl.add(()=>{
    knock(target, ang, o.fire ? 1.2 : 1);
    burst(aim.x, aim.y, ang, o.fire ? 'fire' : 'wood', o.fire ? 12 : 7);
    if(o.fire){ ring(aim.x, aim.y, 'sfx-ignite', 90, 520); const t = tileOf(target); t.classList.add('sfx-scorch'); later(()=> t.classList.remove('sfx-scorch'), 900); }
    if(o.light) try{ o.light(aim.x, aim.y, o.fire ? [1, 0.55, 0.18] : [1, 0.88, 0.62], !!o.fire); }catch(e){}
    if(o.onImpact) try{ o.onImpact(); }catch(e){}
  }, (draw + flight)/1000);
  tl.set(a, {scaleX:1}, (draw + flight)/1000)
    .to(a, {keyframes:[{rotation:ang + 7, duration:.05}, {rotation:ang - 5, duration:.06}, {rotation:ang + 2, duration:.07}, {rotation:ang, duration:.08}]}, (draw + flight)/1000)
    .to(a, {opacity:0, duration:.3, ease:'power1.in'}, (draw + flight)/1000 + .45)
    .add(()=> a.remove());
  return tl;
}
function volley(shooter, targets, o){
  o = o || {}; const list = (targets||[]).filter(Boolean); if(!list.length) return;
  list.slice(0, 3).forEach((t, i)=> later(()=> bowShot(shooter, t, Object.assign({}, o, {draw: i ? 90 : (o.draw||240), onRelease: i ? null : o.onRelease, onImpact: ()=> o.onEachImpact && o.onEachImpact(t, i)})), i*120));
}
function pierce(shooter, first, second, o){
  o = o || {};
  bowShot(shooter, first, Object.assign({}, o, {onImpact: ()=>{
    if(o.onFirst) o.onFirst();
    if(second) bowShot(first, second, {draw:0, flight:(o.flight||260)*0.8, fire:o.fire, light:o.light, onImpact:o.onSecond});
  }}));
}
function dart(shooter, target, o){
  o = o || {}; const g = G(); const s = centre(shooter), aim = aimPoint(target);
  const flight = o.flight || 220;
  if(!g){ later(o.onImpact, flight); return; }
  const ang = Math.atan2(aim.y - s.y, aim.x - s.x) * 180/Math.PI;
  const d = layer('sfx-dart'); g.set(d, {x:s.x - 14, y:s.y - 2, rotation:ang, transformOrigin:'90% 50%'});
  g.to(d, {x:aim.x - 26, y:aim.y - 2, duration:flight/1000, ease:'power1.in', onComplete:()=>{
    d.remove(); knock(target, ang, .6); burst(aim.x, aim.y, ang, 'poison', 10); ring(aim.x, aim.y, 'sfx-poison', 60, 500);
    if(o.light) o.light(aim.x, aim.y, [0.5, 1, 0.35], false);
    if(o.onImpact) o.onImpact();
  }});
  const pBatch2 = layers((6) - 1, 'sfx-bit sfx-bit-poison'); for(let i = 1; i < 6; i++){ const p = pBatch2[i - 1]; const t = i/6;
    g.set(p, {x:s.x + (aim.x - s.x)*t, y:s.y + (aim.y - s.y)*t, opacity:0});
    g.to(p, {opacity:.9, duration:.03, delay:flight/1000*t}); g.to(p, {y:'+=18', opacity:0, duration:.45, delay:flight/1000*t + .03, ease:'power1.in', onComplete:()=> p.remove()}); }
}
function frostBolt(shooter, target, o){
  o = o || {}; const g = G(); const s = centre(shooter), aim = aimPoint(target);
  const flight = o.flight || 300;
  if(!g){ later(o.onImpact, flight); return; }
  const b = layer('sfx-shard'); g.set(b, {x:s.x - 12, y:s.y - 12, scale:.4, rotation:0});
  g.to(b, {x:aim.x - 12, y:aim.y - 12, scale:1.1, rotation:540, duration:flight/1000, ease:'power2.in', onComplete:()=>{
    b.remove(); knock(target, Math.atan2(aim.y - s.y, aim.x - s.x)*180/Math.PI, .8);
    burst(aim.x, aim.y, Math.atan2(aim.y - s.y, aim.x - s.x)*180/Math.PI, 'ice', 12); ring(aim.x, aim.y, 'sfx-frost', 96, 600);
    const t = tileOf(target); t.classList.add('sfx-frosted'); later(()=> t.classList.remove('sfx-frosted'), 1400);
    if(o.light) o.light(aim.x, aim.y, [0.45, 0.75, 1], true);
    if(o.onImpact) o.onImpact();
  }});
}
function lightning(shooter, targets, o){
  o = o || {}; const chain = [shooter].concat((targets||[]).filter(Boolean)); if(chain.length < 2) return;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'sfx sfx-bolt' + (o.cls ? ' ' + o.cls : '')); svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('width', innerWidth); svg.setAttribute('height', innerHeight); document.body.appendChild(svg);
  const jag = (a, b)=>{ let d = `M${a.x},${a.y}`; const n = 7; for(let i = 1; i < n; i++){ const t = i/n; const nx = -(b.y - a.y), ny = b.x - a.x, L = Math.hypot(nx, ny)||1;
    const off = (Math.random()*2 - 1) * 16; d += ` L${a.x + (b.x - a.x)*t + nx/L*off},${a.y + (b.y - a.y)*t + ny/L*off}`; } return d + ` L${b.x},${b.y}`; };
  const GAP = 152, g = G();
  chain.slice(1).forEach((t, i)=> later(()=>{
    const A = centre(chain[i]), B = centre(t);
    const grp = document.createElementNS('http://www.w3.org/2000/svg', 'g'); svg.appendChild(grp);
    for(let k = 0; k < 3; k++) later(()=>{ grp.innerHTML = `<path d="${jag(A, B)}" class="glow"/><path d="${jag(A, B)}"/>`; }, k*55);
    if(g) g.fromTo(grp, {opacity:1}, {opacity:0, duration:.34, ease:'power1.in', onComplete:()=> grp.remove()}); else later(()=> grp.remove(), 300);
    later(()=>{ knock(t, Math.atan2(B.y - A.y, B.x - A.x)*180/Math.PI, .7); ring(B.x, B.y, 'sfx-zap', 70, 300); burst(B.x, B.y, 0, 'zap', 8);
      if(o.light) o.light(B.x, B.y, [0.75, 0.85, 1], true); if(o.onEachImpact) o.onEachImpact(t, i); }, 60);
  }, i*GAP));
  later(()=> svg.remove(), chain.length*GAP + 420);
}
function heal(target, o){
  o = o || {}; const g = G(); const c = centre(target);
  ring(c.x, c.y, 'sfx-heal', 110, 700); later(()=> ring(c.x, c.y, 'sfx-heal', 80, 600), 150);
  if(!g){ later(o.onDone, 600); return; }
  const pBatch3 = layers(8, 'sfx-plus', GREEN_PLUS); for(let i = 0; i < 8; i++){ const p = pBatch3[i]  ; g.set(p, {x:c.r.left + c.w*(0.15 + Math.random()*0.7), y:c.r.top + c.h*(0.5 + Math.random()*0.4), opacity:0, scale:.6});
    g.to(p, {y:'-=46', opacity:1, scale:1, duration:.35, delay:i*0.06, ease:'power1.out'}); g.to(p, {opacity:0, duration:.3, delay:i*0.06 + .45, onComplete:()=> p.remove()}); }
  const t = tileOf(target); g.fromTo(t, {filter:'brightness(1)'}, {filter:'brightness(1.35)', duration:.2, yoyo:true, repeat:1, clearProps:'filter', onComplete:o.onDone});
}
function shieldUp(target, o){
  o = o || {}; const g = G(); const c = centre(target);
  const d = layer('sfx-dome'); if(!g){ later(()=> d.remove(), 600); return; }
  g.set(d, {x:c.x, y:c.y, xPercent:-50, yPercent:-50, width:c.w*1.2, height:c.h*1.15, scale:.6, opacity:0});
  g.timeline({onComplete:()=> d.remove()}).to(d, {scale:1.05, opacity:1, duration:.16, ease:'back.out(2)'}).to(d, {scale:1, duration:.12}).to(d, {opacity:0, duration:.45, delay:.35});
  if(o.light) o.light(c.x, c.y, [0.75, 0.85, 1], false);
}
function rally(cards, o){
  o = o || {}; const g = G(); const list = (cards||[]).filter(Boolean); if(!list.length || !g) return;
  const lead = centre(list[0]); const f = layer('sfx-banner', '🚩');
  g.set(f, {x:lead.x - 16, y:lead.r.top - 44, scale:.2, rotation:-20, opacity:0});
  g.timeline({onComplete:()=> f.remove()}).to(f, {scale:1.1, rotation:0, opacity:1, duration:.25, ease:'back.out(3)'}).to(f, {rotation:6, yoyo:true, repeat:3, duration:.12}).to(f, {opacity:0, y:'-=20', duration:.3});
  list.forEach((el, i)=> later(()=>{ const c = centre(el);
    for(let k = 0; k < 3; k++){ const ch = layer('sfx-chevron', '︽'); g.set(ch, {x:c.x - 10, y:c.r.bottom - 16 - k*10, opacity:0});
      g.to(ch, {y:`-=${c.h*0.8}`, opacity:1, duration:.45, delay:k*0.08, ease:'power1.out'}); g.to(ch, {opacity:0, duration:.25, delay:k*0.08 + .4, onComplete:()=> ch.remove()}); }
    const t = tileOf(el); g.fromTo(t, {y:0}, {y:-6, duration:.16, yoyo:true, repeat:1, ease:'power1.out', clearProps:'transform'});
  }, 160 + i*90));
}
const qpt = (a, m, b, t)=> ({x:(1-t)*(1-t)*a.x + 2*(1-t)*t*m.x + t*t*b.x, y:(1-t)*(1-t)*a.y + 2*(1-t)*t*m.y + t*t*b.y});
function feathers(x, y, n){
  const g = G(); if(!g || reduce()) return;
  const fBatch = layers((n||10), 'sfx-feather'); for(let i = 0; i < (n||10); i++){ const f = fBatch[i]; const a = (200 + Math.random()*140)*Math.PI/180, v = 40 + Math.random()*70;
    g.set(f, {x, y, rotation:Math.random()*360, opacity:1});
    g.to(f, {x:`+=${Math.cos(a)*v}`, y:`+=${Math.sin(a)*v*0.6 + 60}`, rotation:`+=${Math.random()*540-270}`, opacity:0, duration:1.1 + Math.random()*.5, ease:'power1.out', onComplete:()=> f.remove()}); }
}
function boomerang(shooter, target, o){
  o = o || {}; const g = G(); const a = centre(shooter), b = centre(target);
  if(!g || reduce()){ o.onImpact && o.onImpact(); return; }
  const bm = layer('sfx-boomerang', '🪃'); const out = (o.flight || 520)/1000, back = out*1.25;
  const m1 = {x:(a.x + b.x)/2 + (b.y - a.y)*0.25, y:Math.max(a.y, b.y) + 30}, m2 = {x:(a.x + b.x)/2 - (b.y - a.y)*0.2, y:Math.min(a.y, b.y) - 80};
  const s = {t:0}; g.set(bm, {x:a.x, y:a.y, xPercent:-50, yPercent:-50});
  const tl = g.timeline({onComplete:()=> bm.remove()});
  tl.to(s, {t:1, duration:out, ease:'power1.in', onUpdate:()=>{ const p = qpt(a, m1, b, s.t); g.set(bm, {x:p.x, y:p.y}); }})
    .to(bm, {rotation:`+=${360*4}`, duration:out + back, ease:'none'}, 0)
    .add(()=>{ feathers(b.x, b.y, 12); knock(target, -60, 1); if(o.light) o.light(b.x, b.y, [1, 0.95, 0.8], false); o.onImpact && o.onImpact(); }, out)
    .add(()=>{ s.t = 0; }, out)
    .to(s, {t:1, duration:back, ease:'power2.out', onUpdate:()=>{ const p = qpt(b, m2, a, s.t); g.set(bm, {x:p.x, y:p.y}); }}, out)
    .to(bm, {scale:.5, opacity:0, duration:.12}, out + back - .12);
}
function boomerangThrow(shooter, target, o){
  o = o || {}; const g = G(); const a = centre(shooter), b = centre(target);
  if(!g || reduce()){ o.onImpact && o.onImpact(); return; }
  const bm = layer('sfx-boomerang', '🪃'); const out = (o.flight || 520)/1000;
  const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, H = innerHeight, W = innerWidth;
  const far = {x: b.x + dx/L * Math.max(W, H), y: b.y + dy/L * Math.max(W, H)};
  const m1 = {x:(a.x + b.x)/2 + dy*0.22, y:(a.y + b.y)/2 - dx*0.22};
  const s = {t:0}; g.set(bm, {x:a.x, y:a.y, xPercent:-50, yPercent:-50});
  boomNote(o.key, {ux:dx/L, uy:dy/L, rx:dx, ry:dy, castle:false});
  const tl = g.timeline({onComplete:()=> bm.remove()});
  tl.to(s, {t:1, duration:out, ease:'power1.in', onUpdate:()=>{ const p = qpt(a, m1, b, s.t); g.set(bm, {x:p.x, y:p.y}); }})
    .to(bm, {rotation:`+=${360*5}`, duration:out + .7, ease:'none'}, 0)
    .add(()=>{ feathers(b.x, b.y, 10); knock(target, dy < 0 ? -60 : 60, 1); if(o.light) o.light(b.x, b.y, [1, 0.95, 0.8], false); o.onImpact && o.onImpact(); }, out)
    .to(bm, {x:far.x, y:far.y, duration:.7, ease:'power1.in'}, out);
}
function boomerangCastle(shooter, castle, o){
  o = o || {}; const g = G(); const a = centre(shooter), b = centre(castle);
  if(!g || reduce()){ o.onImpact && o.onImpact(); return; }
  const bm = layer('sfx-boomerang', '🪃'); const out = (o.flight || 520)/1000;
  const m1 = {x:(a.x + b.x)/2 + 40, y:(a.y + b.y)/2};
  const s = {t:0}; g.set(bm, {x:a.x, y:a.y, xPercent:-50, yPercent:-50});
  boomNote(o.key, {rx:b.x - a.x, ry:b.y - a.y, castle:true});
  g.timeline({onComplete:()=> bm.remove()})
    .to(s, {t:1, duration:out, ease:'power1.in', onUpdate:()=>{ const p = qpt(a, m1, b, s.t); g.set(bm, {x:p.x, y:p.y}); }})
    .to(bm, {rotation:`+=${360*5}`, duration:out + .8, ease:'none'}, 0)
    .add(()=>{ knock(castle, -40, 0.8); ring(b.x, b.y, 'sfx-ring-dust', 60, 420); o.onImpact && o.onImpact(); }, out)
    .to(bm, {x:b.x + 30, y:b.y + 26, duration:.12, ease:'power2.out'}, out)
    .to(bm, {x:b.x + 60, y:-120, duration:.65, ease:'power2.in'}, out + .12);
}
const BOOM_THROWS = {}, BOOM_FLIGHTS = {};
function boomNote(key, v){ if(key == null) return; BOOM_THROWS[String(key)] = Object.assign({at:Date.now()}, v); }
function boomerangInFlight(key){ return key != null && (BOOM_FLIGHTS[String(key)] || 0) > Date.now(); }
function boomerangReturn(thrower, target, o){
  o = o || {}; const g = G(); const key = o.key != null ? String(o.key) : null, th = key ? BOOM_THROWS[key] : null;
  if(!g || reduce() || !thrower){ o.onImpact && o.onImpact(); return; }
  const a = centre(thrower), castle = !!(o.castle || (th && th.castle && !target));
  let b = target ? centre(target) : null;
  if(!b){ const rx = th ? th.rx : 0, ry = th ? th.ry : (a.y > innerHeight/2 ? -a.h*1.4 : a.h*1.4); b = {x:a.x + rx, y:a.y + ry}; }
  const out = (o.flight || 520)/1000, home = out*1.15, inT = castle ? .45 : .5;
  const bm = layer('sfx-boomerang', '🪃'); g.set(bm, {xPercent:-50, yPercent:-50});
  let m1;
  const tl = g.timeline({onComplete:()=>{ bm.remove(); if(key) delete BOOM_FLIGHTS[key]; }});
  if(castle){ m1 = {x:(a.x + b.x)/2 + 40, y:(a.y + b.y)/2};
    g.set(bm, {x:b.x + 60, y:-120}); tl.to(bm, {x:b.x + 30, y:b.y + 26, duration:inT - .1, ease:'power2.out'}).to(bm, {x:b.x, y:b.y, duration:.1, ease:'power1.out'});
  } else {
    const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, ux = th && th.ux != null ? th.ux : dx/L, uy = th && th.uy != null ? th.uy : dy/L;
    m1 = {x:(a.x + b.x)/2 + dy*0.22, y:(a.y + b.y)/2 - dx*0.22};
    const D = Math.max(innerWidth, innerHeight); g.set(bm, {x:b.x + ux*D, y:b.y + uy*D}); tl.to(bm, {x:b.x, y:b.y, duration:inT, ease:'power1.out'});
  }
  if(key) BOOM_FLIGHTS[key] = Date.now() + Math.round((inT + home + .6)*1000);
  const s = {t:0};
  tl.to(bm, {rotation:`+=${360*6}`, duration:inT + home, ease:'none'}, 0)
    .add(()=>{ if(target && !o.whiff){ if(castle){ knock(target, -40, .8); ring(b.x, b.y, 'sfx-ring-dust', 60, 420); } else { feathers(b.x, b.y, 8); knock(target, -40, 0.9); } }
      if(!o.whiff) o.onImpact && o.onImpact(); }, inT)
    .to(s, {t:1, duration:home, ease:'power1.out', onUpdate:()=>{ const p = qpt(b, m1, a, s.t); g.set(bm, {x:p.x, y:p.y}); }}, inT);
  if(o.catch !== false) tl.add(()=>{ ring(a.x, a.y - a.h*.08, 'sfx-ring-catch', 54, 320); knock(thrower, 90, .45); }, inT + home).to(bm, {scale:.55, opacity:0, duration:.16}, inT + home);
  else tl.to(bm, {scale:.5, opacity:0, duration:.12}, inT + home - .12);
}
function shieldDrop(target, o){
  o = o || {}; const g = G(); const c = centre(target);
  const sh = layer('sfx-shield-drop', '🛡️');
  if(!g || reduce()){ later(()=> sh.remove(), 500); return; }
  g.set(sh, {x:c.x, y:c.r.top - 140, xPercent:-50, yPercent:-50, scale:1.4, rotation:-25, opacity:0});
  g.timeline({onComplete:()=> sh.remove()})
    .to(sh, {opacity:1, duration:.08})
    .to(sh, {y:c.y, rotation:0, scale:1, duration:.32, ease:'power3.in'}, 0)
    .add(()=>{ ring(c.x, c.r.bottom - 8, 'sfx-ring-dust', c.w*1.6, 520); knock(target, 90, 0.8); if(o.light) o.light(c.x, c.y, [0.8, 0.9, 1], true); }, .32)
    .to(sh, {scaleY:.82, scaleX:1.12, duration:.07, ease:'power2.out'}, .32).to(sh, {scaleY:1, scaleX:1, duration:.35, ease:'elastic.out(1, .4)'})
    .to(sh, {opacity:0, y:'-=10', duration:.35, delay:.25});
}
function backstab(target, fromLeft, o){
  o = o || {}; const g = G(); const c = centre(target);
  const k = layer('sfx-dagger', '🗡️'), sl = layer('sfx-slash');
  if(!g || reduce()){ later(()=>{ k.remove(); sl.remove(); }, 400); return; }
  const sx = fromLeft ? -1 : 1;
  g.set(k, {x:c.x + sx*c.w*0.9, y:c.y - c.h*0.25, xPercent:-50, yPercent:-50, rotation:fromLeft ? 45 : -135, opacity:0});
  g.set(sl, {x:c.x, y:c.y, xPercent:-50, yPercent:-50, width:c.w*1.1, rotation:fromLeft ? -28 : 28, scaleX:0, opacity:1});
  g.timeline({onComplete:()=>{ k.remove(); sl.remove(); }})
    .to(k, {opacity:1, x:c.x - sx*c.w*0.25, y:c.y + c.h*0.1, duration:.16, ease:'power3.in'})
    .add(()=>{ knock(target, fromLeft ? 0 : 180, 1.1); if(o.light) o.light(c.x, c.y, [1, 0.6, 0.55], false); }, .16)
    .to(sl, {scaleX:1, duration:.09, ease:'power2.out'}, .14)
    .to(k, {opacity:0, duration:.18}, .2).to(sl, {opacity:0, duration:.35}, .35);
}
function elementDeath(target, kind, o){
  o = o || {}; const g = G(); const c = centre(target); const t = tileOf(target);
  if(!g || reduce() || !t){ o.onDone && o.onDone(); return; }
  const col = kind === 'cold' ? 'sfx-bit-ice' : kind === 'poison' ? 'sfx-bit-drip' : 'sfx-bit-ember';
  const pBatch4 = layers(18, 'sfx-bit ' + col); for(let i = 0; i < 18; i++){ const p = pBatch4[i]; const x = c.r.left + Math.random()*c.w, y = c.r.top + Math.random()*c.h;
    g.set(p, {x, y, opacity:1, rotation:Math.random()*360});
    const up = kind === 'heat' ? -(40 + Math.random()*60) : kind === 'cold' ? (Math.random()*80 - 20) : 30 + Math.random()*40;
    g.to(p, {x:`+=${(Math.random()-.5)*(kind === 'cold' ? 120 : 40)}`, y:`+=${up}`, opacity:0, rotation:`+=${Math.random()*180}`, duration:.7 + Math.random()*.5, delay:Math.random()*.35, ease:'power1.out', onComplete:()=> p.remove()}); }
  if(o.particlesOnly){ o.onDone && o.onDone(); return; }
  const v = kind === 'cold' ? {filter:'brightness(1.6) saturate(.2) hue-rotate(160deg)', duration:.18} : kind === 'poison' ? {filter:'hue-rotate(70deg) saturate(1.6)', duration:.25} : {filter:'brightness(1.4) sepia(1) saturate(4) hue-rotate(-20deg)', duration:.2};
  g.timeline({onComplete:()=> o.onDone && o.onDone()}).to(t, v)
    .to(t, kind === 'cold' ? {opacity:0, scale:1.08, duration:.25, ease:'steps(4)'} : kind === 'poison' ? {scaleY:.15, y:c.h*0.4, opacity:0, duration:.55, ease:'power2.in'} : {opacity:0, filter:'brightness(.2) sepia(1)', duration:.55, ease:'power1.in'});
}
const MORE_CSS = `
.sfx-bug{width:8px; height:6px; border-radius:50%; background:radial-gradient(circle at 40% 40%, #5a4630, #1d150c 70%); box-shadow:-3px -3px 0 -1px rgba(230,240,255,.8), 3px -3px 0 -1px rgba(230,240,255,.8), 0 0 2px rgba(0,0,0,.5);}
.sfx-bug.is-gold{background:repeating-linear-gradient(90deg, #f2b62e 0 2px, #2a1c08 2px 4px); box-shadow:-3px -3px 0 -1px rgba(255,255,255,.9), 3px -3px 0 -1px rgba(255,255,255,.9), 0 0 3px rgba(60,40,0,.6);}
.sfx-mote{width:7px; height:7px; border-radius:50%; background:#c9ffb8; box-shadow:0 0 8px 3px rgba(90,230,110,.85);}
.sfx-stitch{overflow:visible;} .sfx-stitch path{fill:none; stroke:#bfffb0; stroke-width:2.5; stroke-linecap:round; stroke-linejoin:round; filter:drop-shadow(0 0 4px rgba(90,230,110,.95));}
.sfx-puff{width:44px; height:44px; border-radius:50%; background:radial-gradient(circle at 45% 40%, rgba(190,255,140,.85), rgba(110,200,60,.55) 45%, rgba(80,160,40,0) 70%); filter:blur(2px);}
.sfx-bubble{width:7px; height:7px; border-radius:50%; border:1.5px solid rgba(190,255,150,.9); background:rgba(150,240,90,.15);}
.sfx-drop{width:9px; height:14px; border-radius:50% 50% 50% 50% / 62% 62% 38% 38%; background:radial-gradient(circle at 40% 65%, #ff8a7a, #c4141c 55%, #7a0810); box-shadow:0 0 4px rgba(200,20,20,.6);}
.sfx-splat{width:14px; height:4px; border-radius:50%; background:#9c0d14; opacity:.8;}
.sfx-thorn{width:9px; height:26px; background:linear-gradient(#e9f2b0, #6f9b2e 45%, #3d5a18); clip-path:polygon(50% 0, 100% 100%, 0 100%); transform-origin:50% 100%; filter:drop-shadow(0 0 3px rgba(40,60,10,.6));}
.sfx-quake{overflow:visible;} .sfx-quake path{fill:none; stroke-linecap:round; stroke-linejoin:round;}
.sfx-quake path.edge{stroke:rgba(255,226,170,.28); stroke-width:7; filter:blur(1px);} .sfx-quake path.gap{stroke:#140d07; stroke-width:3.2;}
/* 2026-10-17: the fissures are filled shapes now (a dark gap, a pale broken edge just outside it), not stroked lines */
.sfx-quake g path.edge{fill:rgba(255,232,186,.55); stroke:rgba(255,232,186,.5); stroke-width:2.4; filter:none;}
.sfx-quake g path.gap{fill:#120b06; stroke:#2a1a0e; stroke-width:.8;}
.sfx-quake g.q-hair path.edge{fill:rgba(255,232,186,.4); stroke-width:1.6;}
.sfx-dust{width:22px; height:22px; border-radius:50%; background:radial-gradient(circle, rgba(214,190,150,.9), rgba(214,190,150,0) 70%);}
.sfx-speed{height:2px; border-radius:2px; background:linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.95));}
.sfx-ghost{opacity:.35; filter:saturate(.4) brightness(1.4) blur(.5px); margin:0 !important;}
.sfx-ghost.is-blue{filter:sepia(1) hue-rotate(160deg) saturate(2) brightness(1.3) blur(.5px);}
.sfx-miss{font:900 15px 'Baloo 2',system-ui,sans-serif; color:#e8fff0; text-shadow:0 0 6px rgba(80,200,120,.9), 0 2px 0 rgba(0,0,0,.45); white-space:nowrap;}
.sfx-leaf{font-size:16px; line-height:1;}
.sfx-arc{overflow:visible;} .sfx-arc path{fill:none; stroke-linecap:round;}
.sfx-arc path.glow{stroke:rgba(255,214,120,.75); stroke-width:16; filter:blur(4px);} .sfx-arc path.core{stroke:#fffaf0; stroke-width:4;}
.sfx-wall{border-radius:10px 10px 4px 4px; border:2px solid rgba(190,220,255,.95); transform-origin:50% 100%;
  background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='28' viewBox='0 0 16 28'%3E%3Cpath fill='none' stroke='%23dbeaff' stroke-opacity='.7' d='M8 0l8 4.6v9.2L8 18.4 0 13.8V4.6z M8 18.4V28'/%3E%3C/svg%3E"), linear-gradient(rgba(170,205,255,.55), rgba(120,160,255,.18));
  box-shadow:0 0 18px rgba(150,190,255,.8), inset 0 0 12px rgba(220,235,255,.7);}
.sfx-dyn{font-size:26px; line-height:1; filter:drop-shadow(0 3px 2px rgba(0,0,0,.4));}
.sfx-spark{width:4px; height:4px; border-radius:50%; background:#fff6b0; box-shadow:0 0 6px 2px rgba(255,190,60,.95);}
.sfx-flash{border-radius:50%; background:radial-gradient(circle, #fffef0 0, rgba(255,240,180,.9) 25%, rgba(255,160,40,.0) 70%);}
.sfx-fireball{border-radius:50%; background:radial-gradient(circle at 50% 55%, #fff4c0 0, #ffb330 30%, #e2531a 55%, rgba(120,40,20,.0) 72%); filter:blur(1px);}
.sfx-smoke{width:40px; height:40px; border-radius:50%; background:radial-gradient(circle, rgba(90,84,78,.75), rgba(90,84,78,0) 70%); filter:blur(2px);}
.sfx-ping{width:30px; height:30px; background:radial-gradient(circle, #fff 0 18%, rgba(255,240,170,.9) 26%, transparent 60%); clip-path:polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%);}
.sfx-helmet{font-size:26px; line-height:1; filter:drop-shadow(0 2px 2px rgba(0,0,0,.45));}
.sfx-chip{width:6px; height:4px; background:#c9ced8; border-radius:1px;}
.sfx-dark{border-radius:14px; background:radial-gradient(ellipse at 50% 42%, rgba(10,6,20,.35), rgba(8,4,16,.9) 70%);}
.sfx-eye{width:15px; height:9px; border-radius:50%; background:radial-gradient(circle at 50% 50%, #12100a 0 26%, #e9ff6a 30%, #9bdc20 65%, rgba(155,220,32,0) 100%); box-shadow:0 0 12px 4px rgba(190,255,60,.7);}
.sfx-revealed{outline:2px solid rgba(200,255,90,.9); outline-offset:3px; box-shadow:0 0 16px rgba(190,255,60,.75) !important;}
.sfx-mist{width:70px; height:34px; border-radius:50%; background:radial-gradient(ellipse, rgba(225,245,255,.85), rgba(170,215,255,.35) 50%, rgba(170,215,255,0) 72%); filter:blur(3px);}
.sfx-flake{color:#eaf6ff; font-size:11px; line-height:1; text-shadow:0 0 5px rgba(150,210,255,.95);}
.sfx-rime{border-radius:12px; box-shadow:inset 0 0 0 2px rgba(220,240,255,.9), inset 0 0 28px 6px rgba(200,232,255,.85);}
.sfx-flamebox{width:14px; height:26px; transform-origin:50% 100%;} .sfx-flamebox > .sfx-flame{display:block;}
.sfx-immo{position:absolute; inset:0; pointer-events:none; z-index:12; border-radius:inherit;}
.sfx-immo-haze{position:absolute; inset:0; border-radius:inherit;}
.sfx-immo-f{position:absolute; bottom:-2px; width:14px; height:26px; transform-origin:50% 100%; display:block;} .sfx-immo-f > .sfx-flame{display:block;}
.sfx-immo-e{position:absolute; bottom:8px; width:5px; height:5px; border-radius:50%; background:#ffc35a; box-shadow:0 0 8px 2px rgba(255,140,40,.8); display:block;}
.sfx-flame{width:14px; height:26px; transform-origin:50% 100%; border-radius:50% 50% 45% 45% / 65% 65% 35% 35%; background:radial-gradient(ellipse at 50% 80%, #fff2b0 0, #ffb62e 35%, #f0521c 65%, rgba(200,40,10,0) 80%); filter:blur(.5px); animation:sfxFlick .14s steps(2) infinite alternate;}
@keyframes sfxFlick{to{transform:scale(1.15, .88) skewX(6deg);}}
/* 2026-10-15 (user: "The heat haze effect is nice - but needs to be redone abit. Looks too much like fax lines... maybe it's too thick,
   or too even, or each line is the same - and completely straight."): the shimmer mask is now two layers of soft wavy ribbons
   (SVG: different thicknesses, irregular gaps, blurred, part-transparent) drifting up at two speeds and swaying a little, so
   no two bands line up; the blur/brightness is gentler. */
.sfx-haze{border-radius:12px; -webkit-backdrop-filter:blur(1.1px) brightness(1.08) saturate(1.2); backdrop-filter:blur(1.1px) brightness(1.08) saturate(1.2);
  -webkit-mask-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 60' preserveAspectRatio='none'%3E%3Cfilter id='b'%3E%3CfeGaussianBlur stdDeviation='.9'/%3E%3C/filter%3E%3Cg filter='url(%23b)' fill='none' stroke='%23000' stroke-linecap='round'%3E%3Cpath d='M-5 6 C15 3 25 9 45 6 S80 2 105 7' stroke-width='1.1' opacity='.9'/%3E%3Cpath d='M-5 17 C20 20 35 13 55 17 S85 21 105 15' stroke-width='2.4' opacity='.55'/%3E%3Cpath d='M-5 25 C10 23 30 28 50 24 S90 22 105 27' stroke-width='.7' opacity='.8'/%3E%3Cpath d='M-5 38 C25 34 40 41 60 37 S88 34 105 39' stroke-width='1.8' opacity='.7'/%3E%3Cpath d='M-5 51 C12 54 32 48 52 52 S82 55 105 50' stroke-width='1.3' opacity='.85'/%3E%3C/g%3E%3C/svg%3E"),
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 44' preserveAspectRatio='none'%3E%3Cfilter id='b'%3E%3CfeGaussianBlur stdDeviation='1.2'/%3E%3C/filter%3E%3Cg filter='url(%23b)' fill='none' stroke='%23000' stroke-linecap='round'%3E%3Cpath d='M-5 10 C18 13 38 7 62 11 S90 14 105 9' stroke-width='1.6' opacity='.5'/%3E%3Cpath d='M-5 31 C22 28 44 34 66 30 S92 27 105 32' stroke-width='.9' opacity='.6'/%3E%3C/g%3E%3C/svg%3E");
          mask-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 60' preserveAspectRatio='none'%3E%3Cfilter id='b'%3E%3CfeGaussianBlur stdDeviation='.9'/%3E%3C/filter%3E%3Cg filter='url(%23b)' fill='none' stroke='%23000' stroke-linecap='round'%3E%3Cpath d='M-5 6 C15 3 25 9 45 6 S80 2 105 7' stroke-width='1.1' opacity='.9'/%3E%3Cpath d='M-5 17 C20 20 35 13 55 17 S85 21 105 15' stroke-width='2.4' opacity='.55'/%3E%3Cpath d='M-5 25 C10 23 30 28 50 24 S90 22 105 27' stroke-width='.7' opacity='.8'/%3E%3Cpath d='M-5 38 C25 34 40 41 60 37 S88 34 105 39' stroke-width='1.8' opacity='.7'/%3E%3Cpath d='M-5 51 C12 54 32 48 52 52 S82 55 105 50' stroke-width='1.3' opacity='.85'/%3E%3C/g%3E%3C/svg%3E"),
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 44' preserveAspectRatio='none'%3E%3Cfilter id='b'%3E%3CfeGaussianBlur stdDeviation='1.2'/%3E%3C/filter%3E%3Cg filter='url(%23b)' fill='none' stroke='%23000' stroke-linecap='round'%3E%3Cpath d='M-5 10 C18 13 38 7 62 11 S90 14 105 9' stroke-width='1.6' opacity='.5'/%3E%3Cpath d='M-5 31 C22 28 44 34 66 30 S92 27 105 32' stroke-width='.9' opacity='.6'/%3E%3C/g%3E%3C/svg%3E");
  -webkit-mask-size:130% 64px, 150% 47px; mask-size:130% 64px, 150% 47px;
  animation:sfxHaze 1.6s linear infinite;}
@keyframes sfxHaze{0%{-webkit-mask-position:0 0, -8px 0; mask-position:0 0, -8px 0;} 50%{-webkit-mask-position:-6px -32px, -2px -47px; mask-position:-6px -32px, -2px -47px;}
  100%{-webkit-mask-position:0 -64px, -8px -94px; mask-position:0 -64px, -8px -94px;}}
.sfx-glowpool{border-radius:50%; background:radial-gradient(circle, rgba(255,226,140,.75), rgba(255,180,70,.35) 35%, rgba(255,160,60,0) 70%); mix-blend-mode:screen;}
.sfx-lantern{font-size:24px; line-height:1; transform-origin:50% -14px; filter:drop-shadow(0 0 8px rgba(255,190,80,.95));}
.sfx-moth{width:4px; height:3px; border-radius:50%; background:#fff3d6; box-shadow:0 0 4px rgba(255,240,200,.9);}
.sfx-wave{border-radius:50%; border:10px solid rgba(255,255,255,.12); -webkit-backdrop-filter:blur(2.5px) brightness(1.3) saturate(1.5); backdrop-filter:blur(2.5px) brightness(1.3) saturate(1.5);
  -webkit-mask-image:radial-gradient(circle, transparent 55%, #000 62%, #000 70%, transparent 76%); mask-image:radial-gradient(circle, transparent 55%, #000 62%, #000 70%, transparent 76%);}
.sfx-chunk{margin:0 !important; overflow:hidden;}
.sfx-rays{border-radius:50%; background:repeating-conic-gradient(rgba(255,226,120,.85) 0deg 7deg, rgba(255,226,120,0) 7deg 22deg); -webkit-mask-image:radial-gradient(circle, #000 18%, transparent 68%); mask-image:radial-gradient(circle, #000 18%, transparent 68%);}
.sfx-ribbon{font:900 17px 'Baloo 2',system-ui,sans-serif; letter-spacing:.04em; color:#3b2400; padding:3px 14px; border-radius:6px; white-space:nowrap;
  background:linear-gradient(#fff3b8, #f2c14a 55%, #c98a1c); box-shadow:0 0 0 2px #7a4a0c, 0 4px 10px rgba(0,0,0,.4), 0 0 18px rgba(255,200,80,.7);}
.sfx-star{color:#ffe07a; font-size:14px; line-height:1; text-shadow:0 0 6px rgba(255,190,60,.95);}
.sfx-twinkle{width:12px; height:12px; background:radial-gradient(circle, #fff 0 1.4px, transparent 2px), linear-gradient(90deg, transparent 42%, #fff 50%, transparent 58%), linear-gradient(0deg, transparent 42%, #fff 50%, transparent 58%); filter:drop-shadow(0 0 3px rgba(255,240,170,.95));}
.sfx-lock{font-size:30px; line-height:1; filter:drop-shadow(0 3px 2px rgba(0,0,0,.5));}
.sfx-shadow{border-radius:50%; background:radial-gradient(ellipse, rgba(0,0,0,.55), rgba(0,0,0,0) 70%);}
@media (prefers-reduced-motion: reduce){ .sfx-flame, .sfx-haze{animation:none;} }
`;
function moreCss(){
  if(document.getElementById('sfx-more-css')) return;
  const s = document.createElement('style'); s.id = 'sfx-more-css'; s.textContent = MORE_CSS; (document.head || document.body).appendChild(s);
}
const rnd = (a, b)=> a + Math.random()*(b - a);
const call = (fn, ...a)=>{ if(fn) try{ fn(...a); }catch(e){} };
function over(el, cls, pad){
  const c = centre(el), p = pad || 0, d = layer(cls);
  G().set(d, {x:c.r.left - p, y:c.r.top - p, width:c.w + p*2, height:c.h + p*2});
  return d;
}
function ghostOf(el, cls){
  const t = tileOf(el), r = t.getBoundingClientRect(), c = t.cloneNode(true);
  c.removeAttribute('id'); c.classList.add('sfx'); (cls||'').split(' ').filter(Boolean).forEach(k=> c.classList.add(k)); c.setAttribute('aria-hidden', 'true');
  c.classList.remove('holo-active', 'holo-tilt');
  ['position:fixed', 'left:0', 'top:0', 'margin:0', 'pointer-events:none', 'z-index:9989', 'animation:none', 'transition:none',
   `width:${r.width}px`, `height:${r.height}px`].forEach(rule=>{ const [k, v] = rule.split(':'); c.style.setProperty(k, v, 'important'); });
  document.body.appendChild(c); G().set(c, {x:r.left, y:r.top, rotation:0, scale:1});
  return c;
}
const shakeEl = (el, amp, dur)=>{ const g = G(); if(!g || !el || reduce()) return;
  const n = Math.max(4, Math.round((dur||.4)/0.045)); const kf = [];
  for(let i = 0; i < n; i++){ const k = 1 - i/n; kf.push({x:rnd(-1, 1)*amp*k, y:rnd(-1, 1)*amp*0.6*k, duration:(dur||.4)/n}); }
  g.to(el, {keyframes:kf.concat([{x:0, y:0, duration:.05}]), clearProps:'transform'}); };
const svgLayer = (cls)=>{ const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'sfx ' + cls); s.setAttribute('aria-hidden', 'true');
  s.setAttribute('width', innerWidth); s.setAttribute('height', innerHeight); s.style.width = innerWidth + 'px'; s.style.height = innerHeight + 'px'; document.body.appendChild(s); return s; };
const drawPath = (svg, d, cls)=>{ const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); if(cls) p.setAttribute('class', cls); svg.appendChild(p);
  const L = p.getTotalLength ? p.getTotalLength() : 400; p.style.strokeDasharray = L; p.style.strokeDashoffset = L; return p; };
const ready = ()=>{ moreCss(); return !!G() && !reduce(); };
function swarm(attacker, target, o){
  o = o || {}; if(!ready() || !attacker || !target){ later(o.onImpact, 400); return; }
  const g = G(), a = centre(attacker), b = centre(target), n = o.count || 26, fly = (o.flight || 520)/1000;
  const bugBatch = layers(n, i=> 'sfx-bug' + (o.gold || i % 5 === 0 ? ' is-gold' : '')); for(let i = 0; i < n; i++){
    const bug = bugBatch[i];
    const p0 = {x:a.x + rnd(-a.w*.4, a.w*.4), y:a.y + rnd(-a.h*.3, a.h*.3)};
    const p1 = {x:b.x + rnd(-b.w*.35, b.w*.35), y:b.y + rnd(-b.h*.35, b.h*.35)};
    const m = {x:(p0.x + p1.x)/2 + rnd(-90, 90), y:(p0.y + p1.y)/2 + rnd(-60, 60)};
    const s = {t:0}, ph = rnd(0, 6.28), d = i*0.018;
    g.set(bug, {x:p0.x, y:p0.y, opacity:0});
    const tl = g.timeline({delay:d, onComplete:()=> bug.remove()});
    tl.to(bug, {opacity:1, duration:.08})
      .to(s, {t:1, duration:fly, ease:'power1.inOut', onUpdate:()=>{ const q = qpt(p0, m, p1, s.t), w = Math.sin(s.t*18 + ph)*5;
        g.set(bug, {x:q.x + w, y:q.y + Math.cos(s.t*16 + ph)*4, rotation:Math.atan2(p1.y - p0.y, p1.x - p0.x)*57.3 + w*6}); }}, 0);
    const jig = []; for(let k = 0; k < 5; k++) jig.push({x:b.x + rnd(-b.w*.5, b.w*.5), y:b.y + rnd(-b.h*.45, b.h*.45), duration:.09, ease:'sine.inOut'});
    tl.to(bug, {keyframes:jig}).to(bug, {x:`+=${rnd(-80, 80)}`, y:`-=${rnd(30, 90)}`, opacity:0, scale:.4, duration:.4, ease:'power1.in'});
  }
  later(()=>{ knock(target, rnd(-120, -60), .7); ring(b.x, b.y, 'sfx-poison', 70, 380); call(o.onImpact); if(o.light) call(o.light, b.x, b.y, [1, .85, .35], false); }, fly*1000 + 120);
  later(()=> knock(target, rnd(60, 120), .45), fly*1000 + 320);
}
function regen(target, o){
  o = o || {}; if(!ready() || !target){ later(o.onDone, 300); return; }
  const SP = 0.6, stg = .035*SP;
  const g = G(), c = centre(target), n = 14, dur = .95*SP, P = 2*(c.w + c.h);
  for(let i = 0; i < n; i++){
    let d = ((i + rnd(.15, .85))/n)*P, ex, ey;
    if(d < c.w){ ex = c.r.left + d; ey = c.r.top; }
    else if(d < c.w + c.h){ ex = c.r.right; ey = c.r.top + (d - c.w); }
    else if(d < 2*c.w + c.h){ ex = c.r.right - (d - c.w - c.h); ey = c.r.bottom; }
    else { ex = c.r.left; ey = c.r.bottom - (d - 2*c.w - c.h); }
    const m = layer('sfx-mote'), dx = ex - c.x, dy = ey - c.y, spin = rnd(.35, .6)*(i % 2 ? 1 : -1), st = {t:0};
    const put = ()=>{ const k = 1 - st.t, a = spin*st.t, cs = Math.cos(a), sn = Math.sin(a);
      g.set(m, {x:c.x + (dx*cs - dy*sn)*k - 3.5, y:c.y + (dx*sn + dy*cs)*k - 3.5, opacity:Math.sin(Math.PI*st.t), scale:1 - .45*st.t}); };
    put();
    g.to(st, {t:1, duration:dur, delay:i*stg, ease:'sine.inOut', onUpdate:put, onComplete:()=> m.remove()});
  }
  later(()=>{
    healPlus(target, {speed:1/SP});
    g.fromTo(tileOf(target), {filter:'brightness(1) saturate(1)'}, {filter:'brightness(1.25) saturate(1.25)', duration:.22*SP, yoyo:true, repeat:1, clearProps:'filter'});
    if(o.light) call(o.light, c.x, c.y, [.5, 1, .55], false);
    call(o.onDone);
  }, Math.round((dur + n*stg)*1000) - 70);
}
function poisonCloud(target, o){
  o = o || {}; if(!ready() || !target){ later(o.onImpact, 300); return; }
  const g = G(), c = centre(target);
  const pBatch5 = layers(8, 'sfx-puff'); for(let i = 0; i < 8; i++){
    const p = pBatch5[i], x = c.r.left + c.w*(i/7), y = c.r.bottom - c.h*rnd(.05, .35);
    g.set(p, {x:x - 22, y:y - 22, scale:.3, opacity:0});
    g.timeline({delay:i*0.05, onComplete:()=> p.remove()})
      .to(p, {opacity:.85, scale:1.1, duration:.35, ease:'power1.out'})
      .to(p, {x:`+=${(i/7 - .5)*50 + rnd(-10, 10)}`, y:`-=${rnd(40, 80)}`, scale:1.8, duration:1.1, ease:'sine.out'}, 0)
      .to(p, {opacity:0, duration:.5}, .85);
  }
  const bbBatch = layers(9, 'sfx-bubble'); for(let i = 0; i < 9; i++){ const bb = bbBatch[i]; g.set(bb, {x:c.r.left + rnd(.15, .85)*c.w, y:c.r.bottom - 6, opacity:0, scale:rnd(.6, 1.3)});
    g.timeline({delay:.15 + i*0.08, onComplete:()=> bb.remove()}).to(bb, {opacity:1, duration:.08}).to(bb, {y:`-=${rnd(40, 90)}`, x:`+=${rnd(-8, 8)}`, duration:.7, ease:'sine.out'}, 0).to(bb, {scale:1.6, opacity:0, duration:.1}); }
  g.fromTo(tileOf(target), {filter:'hue-rotate(0deg) saturate(1) brightness(1)'}, {filter:'hue-rotate(40deg) saturate(1.3) brightness(.94)', duration:.3, delay:.2, yoyo:true, repeat:1, repeatDelay:.35, clearProps:'filter'});
  later(()=>{ if(o.light) call(o.light, c.x, c.y, [.5, 1, .35], false); call(o.onImpact); }, 300);
}
function bleedDrip(target, o){
  o = o || {}; if(!ready() || !target){ later(o.onImpact, 200); return; }
  const g = G(), c = centre(target), sl = layer('sfx-slash');
  g.set(sl, {x:c.x, y:c.y, xPercent:-50, yPercent:-50, width:c.w*.9, rotation:-34, scaleX:0, opacity:1});
  g.timeline({onComplete:()=> sl.remove()}).to(sl, {scaleX:1, duration:.1, ease:'power2.out'}).to(sl, {opacity:0, duration:.4, delay:.15});
  knock(target, 146, .6); later(()=> call(o.onImpact), 100);
  g.fromTo(tileOf(target), {filter:'brightness(1)'}, {filter:'brightness(.85) sepia(.6) saturate(3) hue-rotate(-30deg)', duration:.12, yoyo:true, repeat:1, clearProps:'filter'});
  const dBatch = layers(6, 'sfx-drop'); for(let i = 0; i < 6; i++){
    const d = dBatch[i], x = c.r.left + c.w*(.18 + i*.13 + rnd(-.03, .03)), y0 = c.r.bottom - 8, fall = rnd(30, 60);
    g.set(d, {x:x - 3.5, y:y0 - 4, scaleY:.2, scaleX:.6, transformOrigin:'50% 0%', opacity:0});
    g.timeline({delay:.2 + i*0.12 + rnd(0, .1), onComplete:()=> d.remove()})
      .to(d, {opacity:1, scaleY:1, scaleX:1, duration:.35, ease:'power1.in'})
      .to(d, {scaleY:1.4, y:`+=${fall}`, duration:.32, ease:'power2.in'})
      .add(()=>{ const s = layer('sfx-splat'); g.set(s, {x:x - 7, y:y0 + fall + 6, scaleX:.3, opacity:.9});
        g.timeline({onComplete:()=> s.remove()}).to(s, {scaleX:1.2, duration:.12, ease:'power2.out'}).to(s, {opacity:0, duration:.5, delay:.2}); })
      .set(d, {opacity:0});
  }
}
function thorns(defender, attacker, o){
  o = o || {}; if(!ready() || !defender || !attacker){ later(o.onImpact, 200); return; }
  const g = G(), d = centre(defender), a = centre(attacker);
  const ang = Math.atan2(a.y - d.y, a.x - d.x), deg = ang*57.3;
  const ex = d.x + Math.cos(ang)*d.h*0.42, ey = d.y + Math.sin(ang)*d.h*0.42;
  const tBatch = layers(9, 'sfx-thorn'); for(let i = 0; i < 9; i++){
    const t = tBatch[i], spread = (i - 4)*13 + rnd(-4, 4), len = rnd(.9, 1.5) * (1 - Math.abs(i - 4)*0.08);
    const ox = ex + Math.cos(ang + Math.PI/2)*(i - 4)*d.w*0.09, oy = ey + Math.sin(ang + Math.PI/2)*(i - 4)*d.w*0.09;
    g.set(t, {x:ox - 4.5, y:oy - 26, rotation:deg + 90 + spread, scaleY:0, opacity:1});
    g.timeline({onComplete:()=> t.remove()}).to(t, {scaleY:len*1.25, duration:.09, delay:i%2*0.03, ease:'power4.out'}).to(t, {scaleY:len, duration:.12}).to(t, {scaleY:0, opacity:0, duration:.22, delay:.3, ease:'power2.in'});
  }
  g.fromTo(tileOf(defender), {scale:1}, {scale:1.06, duration:.08, yoyo:true, repeat:1, clearProps:'transform'});
  later(()=>{ knock(attacker, deg, 1.2); burst(a.x, a.y, deg + 180, 'wood', 7); ring(a.x - Math.cos(ang)*a.h*.3, a.y - Math.sin(ang)*a.h*.3, 'sfx-poison', 46, 300);
    g.fromTo(tileOf(attacker), {filter:'brightness(1)'}, {filter:'brightness(1.6) sepia(1) hue-rotate(-40deg) saturate(3)', duration:.08, yoyo:true, repeat:1, clearProps:'filter'});
    call(o.onImpact); }, 110);
}
function quakeJag(x0, y0, x1, y1, amp){
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy/L, ny = dx/L, n = Math.max(3, Math.round(L / 10)), pts = [[x0, y0]];
  for(let k = 1; k < n; k++){ const t = k/n, j = rnd(-amp, amp) * (Math.random() < .2 ? 1.8 : 1); pts.push([x0 + dx*t + nx*j, y0 + dy*t + ny*j]); }
  pts.push([x1, y1]); return pts;
}
function quakeFissure(pts, w, peak){
  const n = pts.length, left = [], right = []; peak = peak == null ? .5 : peak;
  for(let i = 0; i < n; i++){
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    const t = i/(n - 1), d = t < peak ? t/peak : (1 - t)/(1 - peak), hw = (i === 0 || i === n - 1) ? 0 : w * Math.pow(Math.max(0, d), .7) * rnd(.65, 1.15) / 2;
    left.push([pts[i][0] - dy/L*hw, pts[i][1] + dx/L*hw]); right.push([pts[i][0] + dy/L*hw, pts[i][1] - dx/L*hw]);
  }
  const f = p=> p[0].toFixed(1) + ',' + p[1].toFixed(1);
  return 'M' + left.map(f).join(' L') + ' L' + right.reverse().map(f).join(' L') + ' Z';
}
function quakePath(svg, d, cls){ const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); p.setAttribute('class', cls); svg.appendChild(p); return p; }
function earthquake(cards, o){
  o = o || {}; const list = (cards||[]).filter(Boolean); if(!list.length) return;
  if(!ready()){ list.forEach((el, i)=> call(o.onEachImpact, el, i)); return; }
  const g = G(), host = o.host || list[0].closest('.battlefield, .skill-arena, .stage') || list[0].parentElement;
  const sp = Math.max(.5, Math.min(3, Number(o.speed) || 1)), T = ms=> ms / sp, S = s=> s / sp;
  shakeEl(host, 12, S(1.05));
  const sv = svgLayer('sfx-quake');
  const hr = host && host.getBoundingClientRect ? host.getBoundingClientRect() : {left:0, top:0, width:innerWidth, height:innerHeight};
  for(let k = 0; k < 11; k++) later(()=>{
    const x = hr.left + hr.width*rnd(.06, .94), y = hr.top + hr.height*rnd(.1, .92), len = rnd(36, 96), ang = rnd(-.6, .6) + (Math.random() < .5 ? 0 : Math.PI);
    const pts = quakeJag(x, y, x + Math.cos(ang)*len, y + Math.sin(ang)*len, 4.5);
    if(Math.random() < .55){ const m = pts[Math.floor(pts.length/2)], a2 = ang + rnd(.5, 1.1)*(Math.random() < .5 ? -1 : 1), l2 = len*rnd(.25, .45);
      pts.fork = quakeJag(m[0], m[1], m[0] + Math.cos(a2)*l2, m[1] + Math.sin(a2)*l2, 3); }
    const gEl = document.createElementNS('http://www.w3.org/2000/svg', 'g'); gEl.setAttribute('class', 'q-hair'); sv.appendChild(gEl);
    [pts, pts.fork].filter(Boolean).forEach((p, j)=>{ const d = quakeFissure(p, j ? 2.2 : 3.6); quakePath(gEl, d, 'edge'); quakePath(gEl, d, 'gap'); });
    g.fromTo(gEl, {opacity:0, x:rnd(-9, 9), y:rnd(-6, 6)}, {opacity:1, x:rnd(-3, 3), y:rnd(-2, 2), duration:S(.05), ease:'none'});
    g.to(gEl, {opacity:0, x:`+=${rnd(-5, 5)}`, duration:S(.2), delay:S(.06), ease:'power2.in', onComplete:()=> gEl.remove()});
  }, T(rnd(0, 170)));
  list.forEach((el, i)=> later(()=>{
    const c = centre(el), y = c.r.bottom + 4, half = c.w*rnd(.62, .78), x0 = c.x - half, x1 = c.x + half;
    const pts = quakeJag(x0, y + rnd(-4, 4), x1, y + rnd(-4, 4), 6);
    const gEl = document.createElementNS('http://www.w3.org/2000/svg', 'g'); gEl.setAttribute('class', 'q-main'); sv.appendChild(gEl);
    quakePath(gEl, quakeFissure(pts, 9, rnd(.38, .62)), 'edge'); quakePath(gEl, quakeFissure(pts, 9, .5), 'gap');
    const forks = 2 + (Math.random() < .5 ? 1 : 0);
    for(let k = 0; k < forks; k++){
      const at = pts[Math.max(1, Math.min(pts.length - 2, Math.round(pts.length*rnd(.18, .82))))], side = at[0] < c.x ? -1 : 1, up = Math.random() < .5 ? -1 : 1;
      const a = Math.atan2(up*rnd(.45, 1.1), side), l = c.w*rnd(.18, .36), tip = [at[0] + Math.cos(a)*l, at[1] + Math.sin(a)*l];
      const fp = quakeJag(at[0], at[1], tip[0], tip[1], 3.5), d = quakeFissure(fp, 5, .2);
      quakePath(gEl, d, 'edge'); quakePath(gEl, d, 'gap');
    }
    g.set(gEl, {svgOrigin:`${c.x} ${y}`});
    g.timeline().fromTo(gEl, {scaleX:0, scaleY:.3}, {scaleX:1, duration:S(.13), ease:'power3.out'}).to(gEl, {scaleY:1, duration:S(.16), ease:'back.out(3)'}, '<0.05');
    const pBatch6 = layers(6, 'sfx-dust'); for(let k = 0; k < 6; k++){ const p = pBatch6[k]; g.set(p, {x:c.r.left + c.w*k/5 - 11, y:y - 14, scale:.5, opacity:.9});
      g.to(p, {x:`+=${(k/5 - .5)*70}`, y:`-=${rnd(8, 24)}`, scale:2, opacity:0, duration:S(.45), ease:'power2.out', onComplete:()=> p.remove()}); }
    const t = tileOf(el);
    g.timeline().to(t, {y:-16, rotation:rnd(-6, 6), duration:S(.12), ease:'power2.out'}).to(t, {y:0, rotation:0, duration:S(.42), ease:'bounce.out', clearProps:'transform'});
    if(o.light) call(o.light, c.x, y, [1, .8, .55], true);
    call(o.onEachImpact, el, i);
  }, T(170 + i*100)));
  g.to(sv, {opacity:0, duration:S(.3), delay:S(.62 + list.length*0.1), ease:'power1.in', onComplete:()=> sv.remove()});
}
function quickStrike(attacker, target, o){
  o = o || {}; if(!ready() || !attacker || !target){ later(o.onImpact, 150); return; }
  const g = G(), a = centre(attacker), b = centre(target), t = tileOf(attacker);
  const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, ux = dx/L, uy = dy/L, deg = Math.atan2(dy, dx)*57.3;
  const reach = Math.max(0, L - (a.h + b.h)*0.42);
  const sBatch = layers(7, 'sfx-speed'); for(let i = 0; i < 7; i++){ const s = sBatch[i], off = (i - 3)*a.w*0.14, len = rnd(40, 90);
    g.set(s, {x:a.x - ux*len + -uy*off - len/2, y:a.y - uy*len + ux*off, width:len, rotation:deg, transformOrigin:'100% 50%', scaleX:0, opacity:.9});
    g.timeline({delay:.04 + i*0.012, onComplete:()=> s.remove()}).to(s, {scaleX:1, duration:.07}).to(s, {x:`+=${ux*reach*0.6}`, y:`+=${uy*reach*0.6}`, opacity:0, duration:.18, ease:'power1.in'}); }
  [0.28, 0.55, 0.8].forEach((k, i)=> later(()=>{ const gh = ghostOf(attacker, 'sfx-ghost' + (i === 1 ? ' is-blue' : ''));
    g.set(gh, {x:`+=${ux*reach*k}`, y:`+=${uy*reach*k}`}); g.to(gh, {opacity:0, duration:.28, ease:'power1.in', onComplete:()=> gh.remove()}); }, 50 + i*22));
  g.timeline()
    .to(t, {x:-ux*6, y:-uy*6, duration:.05, ease:'power1.out'})
    .to(t, {x:ux*reach, y:uy*reach, skewX:-ux*8, duration:.1, ease:'power3.in'})
    .add(()=>{ knock(target, deg, 1); ring(b.x - ux*b.h*.3, b.y - uy*b.h*.3, 'sfx-string', 56, 260); burst(b.x, b.y, deg, 'zap', 7);
      if(o.light) call(o.light, b.x, b.y, [1, .95, .8], false); call(o.onImpact); })
    .to(t, {x:0, y:0, skewX:0, duration:.26, ease:'power2.out', clearProps:'transform'}, '+=0.04');
}
function evasiveDodge(target, o){
  o = o || {}; if(!ready() || !target){ call(o.onDone); return; }
  const g = G(), c = centre(target), t = tileOf(target), s = o.fromLeft ? 1 : -1;
  const gh = ghostOf(target, 'sfx-ghost is-blue');
  g.timeline({onComplete:()=> gh.remove()}).to(gh, {opacity:.5, duration:.04}).to(gh, {opacity:0, x:`-=${s*8}`, duration:.3, ease:'power1.in'});
  g.timeline({onComplete:()=> call(o.onDone)})
    .to(t, {x:s*c.w*0.55, rotation:s*8, skewX:-s*10, duration:.09, ease:'power3.out'})
    .to(t, {skewX:0, duration:.08})
    .to(t, {x:0, rotation:0, duration:.26, ease:'back.out(1.4)', clearProps:'transform'}, '+=0.04');
  for(let i = 0; i < 4; i++){ const l = layer('sfx-leaf', '🍃'); g.set(l, {x:c.x - 8 + rnd(-10, 10), y:c.y + rnd(-c.h*.3, c.h*.3), rotation:rnd(0, 360), opacity:0});
    g.timeline({delay:.02 + i*0.03, onComplete:()=> l.remove()}).to(l, {opacity:1, duration:.05})
      .to(l, {x:`-=${s*rnd(30, 60)}`, y:`+=${rnd(10, 40)}`, rotation:`+=${rnd(-260, 260)}`, duration:.55, ease:'sine.out'}, 0).to(l, {opacity:0, duration:.22}, .35); }
  if(o.label === false) return;
  const m = layer('sfx-miss', o.label || 'Evaded!'); g.set(m, {x:c.x, y:c.r.top + c.h*.2, xPercent:-50, yPercent:-50, scale:.4, opacity:0});
  g.timeline({onComplete:()=> m.remove()}).to(m, {scale:1.1, opacity:1, y:'-=14', duration:.16, ease:'back.out(3)'}).to(m, {scale:1, duration:.08}).to(m, {opacity:0, y:'-=16', duration:.3, delay:.3});
}
function evasiveDodgeHit(target, o){
  o = o || {}; if(!ready() || !target){ call(o.onDone); return; }
  const g = G(), c = centre(target), t = tileOf(target), s = o.fromLeft ? 1 : -1, lead = .1;
  target.classList.add('sfx-evhit');
  const gh = ghostOf(target, 'sfx-ghost is-blue');
  g.timeline({onComplete:()=> gh.remove()}).to(gh, {opacity:.4, duration:.04}).to(gh, {opacity:0, duration:.22, ease:'power1.in'});
  g.timeline({onComplete:()=>{ target.classList.remove('sfx-evhit'); call(o.onDone); }})
    .to(t, {x:s*c.w*0.32, rotation:s*6, skewX:-s*8, duration:lead, ease:'power3.out'})
    .to(t, {x:-s*c.w*0.08, y:c.h*0.05*(o.away || 1), rotation:-s*9, skewX:s*4, scaleX:1.06, scaleY:.9, duration:.07, ease:'power3.out'})
    .add(()=>{ g.fromTo(t, {filter:'brightness(1.9) saturate(.6)'}, {filter:'brightness(1) saturate(1)', duration:.25, clearProps:'filter'});
      burst(c.x - s*c.w*0.1, c.y, s > 0 ? 180 : 0, 'wood', 5); }, '<')
    .to(t, {x:0, y:0, rotation:0, skewX:0, scaleX:1, scaleY:1, duration:.38, ease:'elastic.out(1, .55)', clearProps:'transform'});
}
const CRESCENT_CSS = `.sfx-crescent{overflow:visible;} .sfx-crescent .cr-glow{fill:rgba(255,214,120,.55);} .sfx-crescent .cr-blade{stroke:rgba(122,74,12,.85); stroke-linejoin:round;}
.sfx-crescent .cr-spark{fill:#fffbe8;}`;
function crescentCss(){ if(document.getElementById('sfx-crescent-css')) return; const s = document.createElement('style'); s.id = 'sfx-crescent-css'; s.textContent = CRESCENT_CSS; (document.head || document.body).appendChild(s); }
function crescentSlash(pts, away, t0, tipEnd, o){
  o = o || {}; crescentCss();
  const g = G(), P = pts.filter(Boolean), first = P[0], last = P[P.length - 1], mid = P[Math.floor(P.length/2)];
  const cw = Math.max(24, Math.min(...P.map(p=> p.w || 60))), ch = Math.max(30, mid.h || cw*1.25);
  const dirX = Math.sign(last.x - first.x) || 1, pitch = Math.abs(last.x - first.x)/Math.max(1, P.length - 1) || cw + 8;
  const lead = pitch*0.42, y0 = mid.y + away*ch*0.08;
  const A = {x:first.x - dirX*lead, y:y0 - away*ch*0.1}, B = {x:last.x + dirX*lead, y:y0 - away*ch*0.1};
  const bow = Math.max(8, Math.min(30, ch*0.24)), thick = Math.max(4, Math.min(14, cw*0.18));
  const mx = (A.x + B.x)/2, outer = {x:mx, y:y0 + away*bow*2}, inner = {x:mx, y:y0 + away*(bow*2 - thick*2)};
  const d = `M${A.x.toFixed(1)},${A.y.toFixed(1)} Q${outer.x.toFixed(1)},${outer.y.toFixed(1)} ${B.x.toFixed(1)},${B.y.toFixed(1)} Q${inner.x.toFixed(1)},${inner.y.toFixed(1)} ${A.x.toFixed(1)},${A.y.toFixed(1)}Z`;
  const sv = svgLayer('sfx-crescent'), NS = 'http://www.w3.org/2000/svg', n = ++crescentSlash.n, id = 'sfxCrClip' + n, gid = 'sfxCrGrad' + n;
  sv.innerHTML = `<defs><linearGradient id="${gid}" x1="0" y1="${away > 0 ? 1 : 0}" x2="0" y2="${away > 0 ? 0 : 1}"><stop offset="0" stop-color="#fffef6"/><stop offset=".55" stop-color="#ffe9a8"/><stop offset="1" stop-color="#f2b443"/></linearGradient>`
    + `<clipPath id="${id}" clipPathUnits="userSpaceOnUse"><rect class="cr-win" x="${A.x}" y="${Math.min(A.y, outer.y) - 40}" width="0" height="${Math.abs(outer.y - A.y) + 80}"/></clipPath></defs>`
    + `<g clip-path="url(#${id})"><path class="cr-glow" d="${d}" style="filter:blur(${Math.max(1.5, thick*0.35).toFixed(1)}px)"/><path class="cr-blade" d="${d}" fill="url(#${gid})" stroke-width="${Math.max(.8, thick*0.12).toFixed(2)}"/></g>`;
  const win = sv.querySelector('.cr-win'), spark = document.createElementNS(NS, 'circle');
  spark.setAttribute('class', 'cr-spark'); spark.setAttribute('r', String(Math.max(2, thick*0.45))); spark.style.opacity = '0'; sv.appendChild(spark);
  const span = Math.abs(B.x - A.x) || 1, trail = Math.min(span, pitch*1.15);
  const st = {p:0}, total = Math.max(.05, tipEnd - t0), tTrail = total*(trail/span);
  const sync = ()=>{ const h = Math.max(0, Math.min(span, st.p)), lo = Math.max(0, Math.min(h, st.p - trail));
    win.setAttribute('x', (dirX > 0 ? A.x + lo : A.x - h).toFixed(1)); win.setAttribute('width', Math.max(0, h - lo).toFixed(1));
    const u = h/span, q = 1 - u; spark.setAttribute('cx', (q*q*A.x + 2*q*u*outer.x + u*u*B.x).toFixed(1)); spark.setAttribute('cy', (q*q*A.y + 2*q*u*outer.y + u*u*B.y - away*thick*0.4).toFixed(1)); };
  sync();
  g.timeline({onComplete:()=> sv.remove()})
    .set(spark, {opacity:1}, t0)
    .to(st, {p:span + trail, duration:total + tTrail, ease:'none', onUpdate:sync}, t0)
    .to(spark, {opacity:0, duration:.08}, t0 + total)
    .to(sv, {opacity:0, duration:Math.max(.1, tTrail*0.8), ease:'power1.in'}, t0 + total + tTrail*0.2);
  return {A, B};
}
crescentSlash.n = 0;
function cleave(attacker, targets, o){
  o = o || {}; const list = (targets||[]).filter(Boolean); if(!list.length) return;
  if(!ready() || !attacker){ list.forEach((el, i)=> call(o.onEachImpact, el, i)); return; }
  const g = G(), a = centre(attacker), all = list.map(el=> ({el, c:centre(el)})).sort((p, q)=> p.c.x - q.c.x);
  const m0 = all[Math.floor(all.length/2)].c, items = all.filter(it=> Math.abs(it.c.y - m0.y) < m0.h*0.5);
  const cs = items.map(it=> it.c), away = Math.sign(m0.y - a.y) || -1, step = .1, t0 = .1;
  const pts = cs.length >= 2 ? cs : [{x:m0.x - (m0.w + 8), y:m0.y, w:m0.w, h:m0.h}, m0, {x:m0.x + (m0.w + 8), y:m0.y, w:m0.w, h:m0.h}];
  const first = pts[0], last = pts[pts.length - 1], pitch = Math.abs(last.x - first.x)/Math.max(1, pts.length - 1) || m0.w + 8;
  const lead = pitch*0.42, perPx = step/pitch, tipEnd = t0 + (Math.abs(last.x - first.x) + 2*lead)*perPx;
  crescentSlash(pts, away, t0, tipEnd);
  const t = tileOf(attacker);
  g.timeline().to(t, {rotation:-8, y:away*-4, duration:.1, ease:'power2.out'}).to(t, {rotation:6, y:away*6, duration:tipEnd - t0, ease:'power2.in'})
    .to(t, {rotation:0, y:0, duration:.3, ease:'elastic.out(1, .5)', clearProps:'transform'});
  all.forEach(({el, c}, i)=>{ const at = t0 + (lead + Math.abs(c.x - first.x))*perPx;
    later(()=>{ knock(el, c.x < m0.x ? 160 : 20, 1); burst(c.x, c.y, c.x < m0.x ? 0 : 180, 'wood', 6); if(o.light) call(o.light, c.x, c.y, [1, .9, .6], false); call(o.onEachImpact, el, i); }, at*1000); });
}
function cleaveSwing(attacker, pts, o){
  o = o || {}; const W = (o.windup || 390)/1000, S = (o.step || 200)/1000;
  if(!ready() || !attacker || !pts || pts.length < 2) return;
  const g = G(), a = centre(attacker), t = tileOf(attacker);
  const P0s = pts.filter(Boolean), m0 = P0s[Math.floor(P0s.length/2)], P = P0s.map(p=> Math.abs(p.y - m0.y) < (m0.h || a.h)*0.5 ? p : Object.assign({}, p, {y:m0.y}));
  const first = P[0], last = P[P.length - 1], mid = P[Math.floor(P.length/2)];
  const away = Math.sign(mid.y - a.y) || -1;
  const dirX = Math.sign(last.x - first.x) || 1;
  const pitch = Math.abs(last.x - first.x) / Math.max(1, P.length - 1) || a.w;
  const lead = pitch*0.42, span = Math.abs(last.x - first.x) + 2*lead, total = S*span/pitch;
  const t0 = Math.max(0, W - S*(lead/pitch));
  crescentSlash(P.map(p=> Object.assign({w:a.w, h:a.h}, p)), away, t0, t0 + total);
  const sw = Math.min(a.w*0.22, 22), fw = Math.min(a.h*0.12, 16);
  g.killTweensOf(t, 'x,y,rotation,scale');
  g.timeline()
    .to(t, {x:-dirX*sw*0.7, y:-away*fw*0.5, rotation:-dirX*10, scale:.96, duration:Math.max(.08, t0 + total*(lead/span)*0.6), ease:'power2.in'})
    .to(t, {keyframes:[{x:-dirX*sw*0.3, y:away*fw*0.7, rotation:-dirX*4, scale:1.04, duration:S*0.5},
                       {x:0, y:away*fw, rotation:dirX*2, scale:1.06, duration:S*0.5},
                       {x:dirX*sw*0.6, y:away*fw*0.6, rotation:dirX*9, scale:1.04, duration:S},
                       {x:dirX*sw*0.8, y:0, rotation:dirX*12, scale:1, duration:S*0.5}], ease:'none'})
    .to(t, {x:0, y:0, rotation:0, scale:1, duration:.3, ease:'elastic.out(1, .6)', clearProps:'transform'});
}
function pounceOnto(attacker, target, o){
  o = o || {}; if(!ready() || !attacker || !target){ later(o.onImpact, o.impact || 400); return; }
  const g = G(), t = tileOf(attacker), a = centre(attacker), b = centre(target), sc = o.scale || 1;
  const dx = (b.x - a.x)/sc, dy = (b.y - a.y)/sc, imp = Math.max(.3, (o.impact || 570)/1000), crouch = Math.min(.24, imp*.42), fly0 = Math.max(.2, imp - .12);
  const dive = Math.max(.06, fly0*(1 - Math.SQRT1_2)*.6), rise = Math.max(.08, imp - crouch - dive);
  const lift = Math.max(40, Math.abs(dy)*0.45 + 30)/sc;
  const st = {p:0}, up = dy < 0 ? -1 : 1, side = dx > 0 ? 1 : -1;
  g.killTweensOf(t, 'x,y,rotation,scale,scaleX,scaleY');
  const at = p=> ({x:dx*p, y:dy*p - lift*4*p*(1 - p)});
  const put = ()=>{ const q = at(st.p), k = Math.sin(st.p*Math.PI), lean = st.p < .5 ? -4*(1 - st.p*2) + 10*st.p*2 : 10 + 8*(st.p - .5)*2;
    g.set(t, {x:q.x, y:q.y, rotation:side*lean*(st.p < .97 ? 1 : 0), scaleX:1 + .1*k, scaleY:1 + .1*k}); };
  g.timeline()
    .to(t, {y:-up*9/sc, x:-side*4/sc, rotation:-side*5, scaleX:1.12, scaleY:.84, duration:crouch, ease:'power1.inOut'})
    .to(st, {p:.5, duration:rise, ease:'power2.out', onUpdate:put})
    .to(st, {p:1, duration:dive, ease:'power2.in', onUpdate:put})
    .add(()=>{ ring(b.x, b.y, 'sfx-string', b.w*1.1, 380); burst(b.x, b.y + b.h*.3, up > 0 ? 90 : -90, 'wood', 6); g.fromTo(tileOf(target), {y:0, scaleY:1}, {y:up*5, scaleY:.94, duration:.08, yoyo:true, repeat:1, ease:'power2.out', clearProps:'transform'}); call(o.onImpact); })
    .to(t, {scaleX:1.1, scaleY:.88, rotation:0, duration:.07, ease:'power2.out'})
    .to(t, {scaleX:1, scaleY:1, duration:.1}, '+=.08')
    .to(st, {p:0, duration:.34, ease:'power2.inOut', onUpdate:()=>{ const q = {x:dx*st.p, y:dy*st.p - lift*0.5*4*st.p*(1 - st.p)}; g.set(t, {x:q.x, y:q.y, rotation:-(dx > 0 ? 1 : -1)*Math.sin(st.p*Math.PI)*8}); }})
    .to(t, {scaleX:1.06, scaleY:.94, duration:.06}).to(t, {x:0, y:0, rotation:0, scaleX:1, scaleY:1, duration:.18, ease:'back.out(2)', clearProps:'transform'});
}
function guardian(target, o){
  o = o || {}; if(!ready() || !target){ call(o.onDone); return; }
  const g = G(), c = centre(target), dir = o.dir || -1;
  const w = layer('sfx-wall'), ww = c.w*1.7, wh = c.h*0.32, wy = dir < 0 ? c.r.top - wh*0.55 : c.r.bottom - wh*0.45;
  g.set(w, {x:c.x - ww/2, y:wy, width:ww, height:wh, scaleY:0, opacity:0, rotationX:dir < 0 ? 0 : 180});
  g.timeline({onComplete:()=>{ w.remove(); call(o.onDone); }})
    .to(w, {scaleY:1, opacity:1, duration:.22, ease:'back.out(2.2)'})
    .add(()=>{ ring(c.x, wy + wh/2, 'sfx-frost', ww*1.1, 520); if(o.light) call(o.light, c.x, wy + wh/2, [.7, .8, 1], false); })
    .to(w, {filter:'brightness(1.8)', duration:.1, yoyo:true, repeat:1})
    .add(()=> ring(c.x, wy + wh/2, 'sfx-frost', ww*1.25, 520), '+=0.15')
    .to(w, {filter:'brightness(1.8)', duration:.1, yoyo:true, repeat:1}, '<')
    .to(w, {opacity:0, scaleY:.6, duration:.35, delay:.35, ease:'power1.in'});
  g.fromTo(tileOf(target), {y:0}, {y:dir*5, duration:.14, yoyo:true, repeat:1, ease:'power1.out', clearProps:'transform'});
}
function dynamite(thrower, target, o){
  o = o || {}; if(!ready() || !thrower || !target){ later(o.onImpact, 700); return; }
  const g = G(), a = centre(thrower), b = centre(target), stick = layer('sfx-dyn', '🧨');
  const m = {x:(a.x + b.x)/2 + rnd(-30, 30), y:Math.min(a.y, b.y) - 90}, s = {t:0}, fly = (o.flight || 480)/1000, fuse = (o.fuse || 380)/1000;
  let tick = 0;
  const spark = ()=>{ if(tick++ % 2) return; const r = stick.getBoundingClientRect(), sp = layer('sfx-spark');
    g.set(sp, {x:r.left + r.width*.75, y:r.top + 2}); g.to(sp, {x:`+=${rnd(-14, 14)}`, y:`+=${rnd(-16, 6)}`, opacity:0, scale:.3, duration:.3, onComplete:()=> sp.remove()}); };
  g.set(stick, {x:a.x, y:a.y, xPercent:-50, yPercent:-50});
  const host = o.host || target.closest('.battlefield, .skill-arena, .stage') || null;
  g.timeline({onComplete:()=> stick.remove()})
    .to(s, {t:1, duration:fly, ease:'power1.in', onUpdate:()=>{ const q = qpt(a, m, b, s.t); g.set(stick, {x:q.x, y:q.y}); spark(); }})
    .to(stick, {rotation:`+=${540}`, duration:fly, ease:'none'}, 0)
    .to(stick, {keyframes:[{scale:1.15, duration:fuse/4}, {scale:.95, duration:fuse/4}, {scale:1.25, duration:fuse/4}, {scale:1, duration:fuse/4}], onUpdate:spark})
    .add(()=>{
      stick.style.opacity = 0;
      const f = layer('sfx-flash'); g.set(f, {x:b.x, y:b.y, xPercent:-50, yPercent:-50, width:40, height:40, opacity:1});
      g.to(f, {width:b.w*3.2, height:b.w*3.2, opacity:0, duration:.35, ease:'power2.out', onComplete:()=> f.remove()});
      const fb = layer('sfx-fireball'); g.set(fb, {x:b.x, y:b.y, xPercent:-50, yPercent:-50, width:20, height:20, opacity:1});
      g.to(fb, {width:b.w*1.5, height:b.w*1.5, duration:.25, ease:'power3.out'}); g.to(fb, {opacity:0, scale:1.2, duration:.35, delay:.2, onComplete:()=> fb.remove()});
      const smBatch = layers(7, 'sfx-smoke'); for(let i = 0; i < 7; i++){ const sm = smBatch[i], ang = i/7*6.28; g.set(sm, {x:b.x - 20, y:b.y - 20, scale:.5, opacity:0});
        g.timeline({delay:.12, onComplete:()=> sm.remove()}).to(sm, {opacity:.85, duration:.1}).to(sm, {x:`+=${Math.cos(ang)*b.w*.6}`, y:`+=${Math.sin(ang)*b.w*.5 - 20}`, scale:2.2, duration:1, ease:'power2.out'}, 0).to(sm, {opacity:0, duration:.5}, .5); }
      ring(b.x, b.y, 'sfx-ignite', b.w*2.4, 520); ring(b.x, b.r.bottom, 'sfx-ring-dust', b.w*2, 640);
      burst(b.x, b.y, -90, 'fire', 14); burst(b.x, b.y, 90, 'wood', 10);
      knock(target, -90, 1.6); if(host) shakeEl(host, 6, .4);
      if(o.light) call(o.light, b.x, b.y, [1, .6, .2], true);
      call(o.onImpact);
    });
}
function helmetDeflect(target, o){
  o = o || {}; if(!ready() || !target){ call(o.onImpact); return; }
  const g = G(), c = centre(target), from = o.from == null ? -90 : o.from, rad = from*Math.PI/180;
  const px = c.x + Math.cos(rad)*c.w*0.3, py = c.y + Math.sin(rad)*c.h*0.38;
  const h = layer('sfx-helmet', '🪖'); g.set(h, {x:c.x, y:c.r.top + c.h*.18, xPercent:-50, yPercent:-50, scale:.4, opacity:0});
  g.timeline({onComplete:()=> h.remove()}).to(h, {scale:1.15, opacity:1, duration:.1, ease:'back.out(3)'}).to(h, {rotation:-12, duration:.06}).to(h, {rotation:8, duration:.07}).to(h, {rotation:0, scale:1, duration:.1}).to(h, {opacity:0, y:'-=10', duration:.3, delay:.25});
  const p = layer('sfx-ping'); g.set(p, {x:px - 15, y:py - 15, scale:.2, rotation:0, opacity:1});
  g.timeline({onComplete:()=> p.remove()}).to(p, {scale:1.6, rotation:45, duration:.1, ease:'power3.out'}).to(p, {scale:.6, opacity:0, rotation:90, duration:.2});
  ring(px, py, 'sfx-string', 40, 260);
  const sBatch2 = layers(7, 'sfx-spark'); for(let i = 0; i < 7; i++){ const s = sBatch2[i], a = (from + 180 + rnd(-70, 70))*Math.PI/180, d = rnd(20, 44);
    g.set(s, {x:px - 2, y:py - 2}); g.to(s, {x:`+=${Math.cos(a)*d}`, y:`+=${Math.sin(a)*d}`, opacity:0, scale:.4, duration:rnd(.2, .35), ease:'power2.out', onComplete:()=> s.remove()}); }
  const ch = layer('sfx-chip'), ra = (from + 180 + (Math.random() < .5 ? 50 : -50))*Math.PI/180;
  g.set(ch, {x:px, y:py}); g.to(ch, {x:`+=${Math.cos(ra)*90}`, y:`+=${Math.sin(ra)*90 + 30}`, rotation:540, opacity:0, duration:.6, ease:'power1.out', onComplete:()=> ch.remove()});
  knock(target, from + 180, .3);
  if(o.light) call(o.light, px, py, [1, 1, .85], false);
  call(o.onImpact);
}
function darksight(target, o){
  o = o || {}; if(!ready() || !target){ call(o.onDone); return; }
  const g = G(), c = centre(tileOf(target)), dk = over(tileOf(target), 'sfx-dark', 4);
  const eyes = [-1, 1].map(s=>{ const e = layer('sfx-eye'); g.set(e, {x:c.x + s*c.w*0.15 - 7.5, y:c.r.top + c.h*.42 - 4.5, scaleY:0, opacity:1}); return e; });
  g.set(dk, {opacity:0});
  const tl = g.timeline({onComplete:()=>{ dk.remove(); eyes.forEach(e=> e.remove()); call(o.onDone); }});
  tl.to(dk, {opacity:1, duration:.25})
    .to(eyes, {scaleY:1, duration:.14, ease:'back.out(3)'})
    .to(eyes, {x:'-=5', duration:.18, ease:'sine.inOut'}, '+=0.12').to(eyes, {x:'+=10', duration:.26, ease:'sine.inOut'}).to(eyes, {x:'-=5', duration:.16})
    .to(eyes, {scaleY:.05, duration:.05, yoyo:true, repeat:1})
    .to([dk].concat(eyes), {opacity:0, duration:.3, delay:.2});
  (o.targets||[]).filter(Boolean).forEach((el, i)=> later(()=>{ const t = tileOf(el), cc = centre(el); t.classList.add('sfx-revealed'); ring(cc.x, cc.y, 'sfx-poison', cc.w*1.2, 480);
    later(()=> t.classList.remove('sfx-revealed'), 700); }, 520 + i*90));
}
function frostChill(target, o){
  o = o || {}; if(!ready() || !target){ call(o.onImpact); return; }
  const g = G(), c = centre(target), s = o.fromLeft === false ? -1 : 1;
  const mBatch = layers(5, 'sfx-mist'); for(let i = 0; i < 5; i++){ const m = mBatch[i]; g.set(m, {x:c.x - s*c.w*1.1 - 35, y:c.y - 17 + (i - 2)*c.h*0.16, scale:.5, opacity:0});
    g.timeline({delay:i*0.05, onComplete:()=> m.remove()}).to(m, {opacity:.85, duration:.15}).to(m, {x:`+=${s*c.w*2}`, scale:1.5, duration:.9, ease:'power1.out'}, 0).to(m, {opacity:0, duration:.4}, .55); }
  const fBatch2 = layers(10, 'sfx-flake', '❄'); for(let i = 0; i < 10; i++){ const f = fBatch2[i]; g.set(f, {x:c.r.left + rnd(0, c.w), y:c.r.top - rnd(0, 20), opacity:0, rotation:rnd(0, 180)});
    g.timeline({delay:.15 + i*0.06, onComplete:()=> f.remove()}).to(f, {opacity:1, duration:.1}).to(f, {y:`+=${c.h*rnd(.5, .9)}`, x:`+=${rnd(-12, 12)}`, rotation:'+=120', duration:1, ease:'sine.in'}, 0).to(f, {opacity:0, duration:.25}, .8); }
  const t = tileOf(target);
  const r = document.createElement('div'); r.className = 'sfx sfx-rime'; r.setAttribute('aria-hidden', 'true');
  Object.assign(r.style, {position:'absolute', inset:'0', left:'0', top:'0', width:'100%', height:'100%', borderRadius:'inherit', pointerEvents:'none', zIndex:'30'});
  if(t && getComputedStyle(t).position === 'static') t.style.position = 'relative';
  (t || target).appendChild(r); g.set(r, {opacity:0});
  g.timeline({delay:.3, onComplete:()=> r.remove()}).to(r, {opacity:1, duration:.4}).to(r, {opacity:0, duration:.6, delay:.5});
  later(()=>{ if(r.isConnected) r.remove(); }, 2600);
  later(()=>{ t.classList.add('sfx-frosted'); ring(c.x, c.y, 'sfx-frost', c.w*1.3, 600); if(o.light) call(o.light, c.x, c.y, [.45, .75, 1], false); call(o.onImpact); }, 350);
  later(()=> t.classList.remove('sfx-frosted'), 1500);
}
function scorch(target, o){
  o = o || {}; if(!ready() || !target){ call(o.onImpact); return; }
  const g = G(), c = centre(target), tl = tileOf(target), hz = over(tl, 'sfx-haze', 0);
  try{ hz.style.borderRadius = getComputedStyle(tl).borderRadius || '10px'; }catch(e){}
  g.set(hz, {opacity:0}); g.timeline({onComplete:()=> hz.remove()}).to(hz, {opacity:1, duration:.2}).to(hz, {opacity:0, duration:.6, delay:.9, ease:'power1.in'});
  setTimeout(()=>{ if(hz.isConnected) hz.remove(); }, 2400);
  const fBatch3 = layers(9, 'sfx-flamebox', '<i class="sfx-flame"></i>'); for(let i = 0; i < 9; i++){ const f = fBatch3[i], x = c.r.left + c.w*(i/8)*.9 + c.w*.05;
    g.set(f, {x:x - 7, y:c.r.bottom - 26 + rnd(-4, 6), scaleY:0, opacity:1});
    g.timeline({delay:i*0.03 + rnd(0, .08), onComplete:()=> f.remove()}).to(f, {scaleY:rnd(1, 1.8), duration:.25, ease:'power2.out'}).to(f, {scaleY:rnd(.8, 1.4), duration:.3, yoyo:true, repeat:1}).to(f, {scaleY:0, opacity:0, duration:.3}); }
  const eBatch = layers(10, 'sfx-bit sfx-bit-ember'); for(let i = 0; i < 10; i++){ const e = eBatch[i]; g.set(e, {x:c.r.left + rnd(.1, .9)*c.w, y:c.r.bottom - 10, opacity:0});
    g.timeline({delay:.15 + i*0.07, onComplete:()=> e.remove()}).to(e, {opacity:1, duration:.05}).to(e, {y:`-=${rnd(50, 100)}`, x:`+=${rnd(-14, 14)}`, opacity:0, duration:.9, ease:'power1.out'}); }
  const t = tileOf(target);
  later(()=>{ t.classList.add('sfx-scorch'); if(o.light) call(o.light, c.x, c.r.bottom, [1, .55, .18], false); call(o.onImpact); }, 250);
  later(()=> t.classList.remove('sfx-scorch'), 1400);
}
function immolate(src, o){
  o = o || {}; const t = tileOf(src); if(!ready() || !t){ call(o.onDone); return; }
  const g = G(), box = document.createElement('div'); box.className = 'sfx-immo'; box.setAttribute('aria-hidden', 'true'); t.appendChild(box);
  const hz = document.createElement('div'); hz.className = 'sfx-haze sfx-immo-haze'; box.appendChild(hz); g.set(hz, {opacity:0});
  g.timeline().to(hz, {opacity:1, duration:.2}).to(hz, {opacity:0, duration:.6, delay:.9, ease:'power1.in'});
  for(let i = 0; i < 8; i++){ const f = document.createElement('i'); f.className = 'sfx-immo-f'; f.innerHTML = '<i class="sfx-flame"></i>';
    f.style.left = (4 + i*(88/7)).toFixed(1) + '%'; box.appendChild(f); g.set(f, {scaleY:0, xPercent:-50});
    g.timeline({delay:i*0.03 + rnd(0, .08)}).to(f, {scaleY:rnd(1.1, 1.9), duration:.25, ease:'power2.out'}).to(f, {scaleY:rnd(.8, 1.4), duration:.3, yoyo:true, repeat:1}).to(f, {scaleY:0, opacity:0, duration:.3}); }
  for(let i = 0; i < 9; i++){ const e = document.createElement('i'); e.className = 'sfx-immo-e'; e.style.left = rnd(10, 90).toFixed(0) + '%'; box.appendChild(e); g.set(e, {opacity:0});
    g.timeline({delay:.15 + i*0.07}).to(e, {opacity:1, duration:.05}).to(e, {y:-rnd(45, 90), x:rnd(-12, 12), opacity:0, duration:.9, ease:'power1.out'}); }
  t.classList.add('sfx-scorch'); src.classList && src.classList.add('immolate-pulse');
  later(()=>{ if(o.light){ const c = centre(t); call(o.light, c.x, c.r.bottom, [1, .55, .18], false); } }, 200);
  later(()=>{ t.classList.remove('sfx-scorch'); src.classList && src.classList.remove('immolate-pulse'); }, 1300);
  later(()=>{ box.remove(); call(o.onDone); }, 1900);
}
function scorchMark(target){ const t = tileOf(target); if(!t) return; t.classList.add('sfx-scorch'); later(()=> t.classList.remove('sfx-scorch'), 900);
  const g = G(); if(g && !reduce()) g.fromTo(t, {filter:'brightness(1) sepia(0)'}, {filter:'brightness(1.45) sepia(.35)', duration:.14, yoyo:true, repeat:1, repeatDelay:.12, ease:'power1.out', clearProps:'filter'}); }
function lanternGlow(target, o){
  o = o || {}; if(!ready() || !target){ call(o.onDone); return; }
  const g = G(), c = centre(target), D = Math.max(c.w, c.h)*3.6, dur = (o.duration || 1800)/1000, PK = .6;
  const pool = layer('sfx-glowpool'); g.set(pool, {x:c.x - D/2, y:c.y - D/2, width:D, height:D, scale:.3, opacity:0});
  { const bf = target.closest && target.closest('#battlefieldEl, .battlefield'); if(bf){ const B = bf.getBoundingClientRect(), L = c.x - D/2, T = c.y - D/2;
    const it = Math.max(0, B.top - T), il = Math.max(0, B.left - L), ib = Math.max(0, T + D - B.bottom), ir = Math.max(0, L + D - B.right);
    if(it || il || ib || ir) pool.style.clipPath = `inset(${it.toFixed(0)}px ${ir.toFixed(0)}px ${ib.toFixed(0)}px ${il.toFixed(0)}px round 14px)`; } }
  const hold = Math.max(1.6, dur + .6);
  g.timeline({onComplete:()=>{ pool.remove(); call(o.onDone); }})
    .to(pool, {scale:1.06, opacity:PK*1.08, duration:1.1, ease:'sine.out'}, 0)
    .to(pool, {scale:1, opacity:PK, duration:.6, ease:'sine.inOut'}, 1.1)
    .to(pool, {opacity:0, duration:.7, ease:'sine.in'}, hold);
  g.fromTo(tileOf(target), {filter:'brightness(1)'}, {filter:'brightness(1.16) sepia(.18)', duration:1.1, ease:'sine.out', yoyo:true, repeat:1, repeatDelay:Math.max(.2, hold - 1.4), clearProps:'filter'});
  (o.cards||[]).filter(Boolean).forEach(el=> g.fromTo(tileOf(el), {filter:'brightness(1)'}, {filter:'brightness(1.08) sepia(.12)', duration:1.1, ease:'sine.out', yoyo:true, repeat:1, repeatDelay:Math.max(.2, hold - 1.4), clearProps:'filter'}));
  if(o.light) call(o.light, c.x, c.y, [1, .8, .45], false);
}
function shockwave(x, y, o){
  if(x && x.getBoundingClientRect){ o = y; const c = centre(x); x = c.x; y = c.y; }
  o = o || {}; if(!ready()){ call(o.onDone); return; }
  const g = G(), R = o.size || 420, dur = (o.duration || 700)/1000;
  const w = layer('sfx-wave'); g.set(w, {x, y, xPercent:-50, yPercent:-50, width:10, height:10, opacity:1});
  g.to(w, {width:R, height:R, duration:dur, ease:'power2.out'}); g.to(w, {opacity:0, duration:dur*0.45, delay:dur*0.55, ease:'power1.in', onComplete:()=>{ w.remove(); call(o.onDone); }});
  ring(x, y, 'sfx-string', R*0.9, dur*1000*0.9);
  later(()=> ring(x, y, '', R*0.55, dur*1000*0.7), 80);
  (o.cards||[]).filter(Boolean).forEach(el=>{ const c = centre(el), d = Math.hypot(c.x - x, c.y - y); if(d > R/2 + c.w/2) return;
    later(()=> knock(el, Math.atan2(c.y - y, c.x - x)*57.3, Math.max(.4, 1.3 - d/R)), Math.min(1, d/(R/2))*dur*0.55*1000); });
  if(o.light) call(o.light, x, y, [1, .9, .7], true);
}
function castleCrumble(castle, o){
  o = o || {}; const v = o.variant || 'collapse'; if(!ready() || !castle){ call(o.onDone); return; }
  const g = G(), t = tileOf(castle), c = centre(t);
  const dust = (n, spread)=>{ for(let k = 0; k < n; k++){ const p = layer('sfx-dust'); g.set(p, {x:c.r.left + c.w*k/(n - 1) - 11, y:c.r.bottom - 16, scale:.6, opacity:.95});
    g.to(p, {x:`+=${(k/(n - 1) - .5)*spread}`, y:`-=${rnd(10, 40)}`, scale:rnd(2, 3.2), opacity:0, duration:rnd(.8, 1.2), ease:'power2.out', onComplete:()=> p.remove()}); } };
  const done = ()=>{ if(o.restore !== false) later(()=>{ g.set(t, {clearProps:'opacity,transform,clipPath,filter,visibility'}); g.fromTo(t, {opacity:0}, {opacity:1, duration:.3}); }, o.restoreAfter || 700); call(o.onDone); };
  const tl = g.timeline({onComplete:done});
  tl.to(t, {keyframes:[{x:-3, duration:.04}, {x:3, duration:.04}, {x:-2, duration:.04}, {x:2, duration:.04}, {x:0, duration:.04}]});
  if(v === 'sink'){
    tl.add(()=> dust(9, 160))
      .fromTo(t, {clipPath:'inset(-20% -20% 0% -20%)'}, {y:c.h*0.95, clipPath:'inset(-20% -20% 95% -20%)', rotation:rnd(-4, 4), duration:1.1, ease:'power2.in'})
      .to(t, {keyframes:[{x:-2, duration:.05}, {x:2, duration:.05}, {x:0, duration:.05}]}, '<0.1')
      .add(()=> dust(6, 90), '-=0.4').set(t, {opacity:0});
  } else if(v === 'topple'){
    const side = Math.random() < .5 ? -1 : 1;
    tl.to(t, {rotation:side*6, transformOrigin:side < 0 ? '0% 100%' : '100% 100%', duration:.25, ease:'power1.out'})
      .to(t, {rotation:side*86, duration:.45, ease:'power3.in'})
      .add(()=>{ burst(c.x + side*c.h*0.7, c.r.bottom - 6, side < 0 ? 0 : 180, 'wood', 14); dust(8, 220); ring(c.x + side*c.h*0.5, c.r.bottom, 'sfx-ring-dust', c.h*1.6, 600); })
      .to(t, {rotation:side*80, duration:.08}).to(t, {rotation:side*86, duration:.12}).to(t, {opacity:0, filter:'blur(2px)', duration:.4, delay:.2});
  } else {
    const bands = [[0, 34], [33, 67], [66, 100]], parts = bands.map(([a, b])=>{ const p = ghostOf(t, 'sfx-chunk'); p.style.opacity = 1; p.style.filter = 'none';
      p.style.clipPath = `polygon(0 ${a + rnd(-3, 3)}%, 100% ${a + rnd(-3, 3)}%, 100% ${b + rnd(-3, 3)}%, 0 ${b + rnd(-3, 3)}%)`; return p; });
    tl.set(t, {opacity:0})
      .add(()=>{ parts.forEach((p, i)=>{ const fall = c.h*(0.9 - i*0.28), sx = rnd(-1, 1);
        g.timeline({delay:(2 - i)*0.08, onComplete:()=> p.remove()})
          .to(p, {y:`+=${fall}`, x:`+=${sx*30}`, rotation:sx*rnd(15, 40), duration:.45 + i*0.05, ease:'power2.in'})
          .add(()=>{ dust(4, 100); burst(c.x + sx*20, c.r.bottom - 8, -90, 'wood', 6); })
          .to(p, {opacity:0, duration:.35, delay:.15}); }); })
      .add(()=>{ ring(c.x, c.r.bottom, 'sfx-ring-dust', c.w*2.4, 700); }, '+=0.42').to({}, {duration:.6});
  }
  if(o.host) later(()=> shakeEl(o.host, 6, .5), v === 'sink' ? 200 : 600);
  if(o.light) later(()=> call(o.light, c.x, c.r.bottom, [1, .8, .55], true), 500);
}
function levelUp(target, o){
  o = o || {}; if(!ready() || !target){ call(o.onDone); return; }
  const g = G(), c = centre(target), t = tileOf(target), D = Math.max(c.w, c.h)*2.2;
  const hole = layer('sfx-rays-hole'), rays = document.createElement('div'); rays.className = 'sfx-rays'; rays.style.cssText = 'position:absolute; inset:0;'; hole.appendChild(rays);
  const hx = (D - c.w)/2/D*100, hy = (D - c.h)/2/D*100;
  hole.style.clipPath = `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${hx}% ${hy}%, ${100 - hx}% ${hy}%, ${100 - hx}% ${100 - hy}%, ${hx}% ${100 - hy}%, ${hx}% ${hy}%)`;
  g.set(hole, {x:c.x - D/2, y:c.y - D/2, width:D, height:D});
  g.set(rays, {scale:.2, opacity:0, rotation:0});
  g.timeline({onComplete:()=> hole.remove()}).to(rays, {scale:1, opacity:1, duration:.3, ease:'back.out(1.6)'}).to(rays, {rotation:60, duration:1.4, ease:'none'}, 0).to(rays, {opacity:0, duration:.4}, 1);
  g.timeline().to(t, {scale:1.14, y:-8, duration:.16, ease:'power2.out'}).to(t, {scale:1, y:0, duration:.5, ease:'elastic.out(1, .4)', clearProps:'transform'});
  g.fromTo(t, {filter:'brightness(1)'}, {filter:'brightness(1.45) saturate(1.3)', duration:.18, yoyo:true, repeat:1, clearProps:'filter'});
  ring(c.x, c.y, 'sfx-string', c.w*1.8, 600); later(()=> ring(c.x, c.y, 'sfx-string', c.w*1.3, 500), 120);
  const rb = layer('sfx-ribbon', o.text || 'LEVEL UP!'); g.set(rb, {x:c.x, y:c.r.top - 8, xPercent:-50, yPercent:-50, scale:2.4, opacity:0, rotation:-8});
  g.timeline({onComplete:()=>{ rb.remove(); call(o.onDone); }}).to(rb, {scale:1, opacity:1, rotation:-3, duration:.22, ease:'power3.in', delay:.12}).to(rb, {y:'-=4', duration:.08, yoyo:true, repeat:1}).to(rb, {opacity:0, y:'-=18', duration:.4, delay:.7});
  const sBatch3 = layers(12, 'sfx-star', '✦'); for(let i = 0; i < 12; i++){ const s = sBatch3[i]; g.set(s, {x:c.r.left + rnd(0, c.w), y:c.r.bottom - rnd(0, c.h*.3), scale:rnd(.6, 1.3), opacity:0});
    g.timeline({delay:.15 + i*0.05, onComplete:()=> s.remove()}).to(s, {opacity:1, duration:.08}).to(s, {y:`-=${rnd(60, 120)}`, x:`+=${rnd(-20, 20)}`, rotation:rnd(-90, 90), duration:.9, ease:'power1.out'}, 0).to(s, {opacity:0, duration:.3}, .65); }
  if(o.light) call(o.light, c.x, c.y, [1, .85, .4], true);
}
function unlockSparkle(target, o){
  o = o || {}; if(!ready() || !target){ call(o.onDone); return; }
  const g = G(), c = centre(target), t = tileOf(target);
  g.set(t, {filter:'grayscale(1) brightness(.55)'});
  const lk = layer('sfx-lock', '🔒'); g.set(lk, {x:c.x, y:c.y, xPercent:-50, yPercent:-50, scale:.6, opacity:0});
  g.timeline({onComplete:()=>{ lk.remove(); call(o.onDone); }})
    .to(lk, {scale:1, opacity:1, duration:.2, ease:'back.out(2)'})
    .to(lk, {keyframes:[{rotation:-14, duration:.06}, {rotation:12, duration:.06}, {rotation:-10, duration:.06}, {rotation:8, duration:.06}, {rotation:0, duration:.06}]}, '+=0.15')
    .to(lk, {keyframes:[{rotation:-16, duration:.05}, {rotation:16, duration:.05}, {rotation:0, duration:.05}]}, '+=0.1')
    .add(()=>{ lk.textContent = '🔓'; ring(c.x, c.y, 'sfx-string', c.w*1.6, 520);
      g.to(t, {filter:'grayscale(0) brightness(1.35)', duration:.35, ease:'power2.out'}); g.to(t, {filter:'grayscale(0) brightness(1)', duration:.5, delay:.35, clearProps:'filter'});
      g.timeline().to(t, {scale:1.08, duration:.12}).to(t, {scale:1, duration:.45, ease:'elastic.out(1, .45)', clearProps:'transform'});
      const sw = document.createElement('span'); sw.className = 'shine-sweep'; sw.setAttribute('aria-hidden', 'true'); if(getComputedStyle(t).position === 'static') t.style.position = 'relative'; t.appendChild(sw); later(()=> sw.remove(), 800);
      const sBatch4 = layers(16, 'sfx-twinkle'); for(let i = 0; i < 16; i++){ const s = sBatch4[i], a = i/16*6.28 + rnd(-.15, .15), d = rnd(.55, 1.05)*Math.max(c.w, c.h)*.75;
        g.set(s, {x:c.x - 6, y:c.y - 6, scale:.2, opacity:1, rotation:0});
        g.timeline({onComplete:()=> s.remove()}).to(s, {x:`+=${Math.cos(a)*d}`, y:`+=${Math.sin(a)*d}`, scale:rnd(.8, 1.5), rotation:90, duration:.55, ease:'power3.out'}).to(s, {scale:0, opacity:0, duration:.3, delay:rnd(0, .25)}); }
      if(o.light) call(o.light, c.x, c.y, [1, .95, .7], false); })
    .to(lk, {y:'-=34', rotation:-20, opacity:0, duration:.45, ease:'power2.in'});
}
function skyDrop(cards, o){
  o = o || {}; const list = (cards||[]).filter(Boolean); if(!list.length) return;
  if(!ready()){ list.forEach((el, i)=> call(o.onEachLand, el, i)); call(o.onDone); return; }
  const g = G(), fall = (o.fall || 520)/1000, gap = (o.stagger || 140)/1000;
  list.forEach((el, i)=>{
    const t = tileOf(el), c = centre(t), from = -(c.r.bottom + 60), sh = layer('sfx-shadow');
    g.set(sh, {x:c.x - c.w*0.55, y:c.r.bottom - 10, width:c.w*1.1, height:18, scale:.25, opacity:0}); sh.style.zIndex = 9980;
    g.set(t, {y:from, rotation:rnd(-14, 14), opacity:1});
    g.timeline({delay:i*gap, onComplete:()=>{ sh.remove(); if(i === list.length - 1) call(o.onDone); }})
      .to(sh, {scale:1, opacity:.85, duration:fall, ease:'power3.in'}, 0)
      .to(t, {y:0, rotation:0, duration:fall, ease:'power3.in'}, 0)
      .add(()=>{ ring(c.x, c.r.bottom - 4, 'sfx-ring-dust', c.w*1.7, 520);
        const pBatch7 = layers(5, 'sfx-dust'); for(let k = 0; k < 5; k++){ const p = pBatch7[k]; g.set(p, {x:c.r.left + c.w*k/4 - 11, y:c.r.bottom - 14, scale:.5, opacity:.9});
          g.to(p, {x:`+=${(k/4 - .5)*60}`, y:`-=${rnd(4, 14)}`, scale:1.8, opacity:0, duration:.55, ease:'power2.out', onComplete:()=> p.remove()}); }
        if(o.light) call(o.light, c.x, c.r.bottom, [1, .9, .7], false); call(o.onEachLand, el, i); })
      .to(t, {scaleY:.8, scaleX:1.12, transformOrigin:'50% 100%', duration:.07, ease:'power2.out'})
      .to(t, {scaleY:1, scaleX:1, duration:.45, ease:'elastic.out(1, .4)', clearProps:'transform'})
      .to(sh, {opacity:.0, duration:.25}, '<');
  });
}
const WIND_CSS = `
.sfx-windfield{position:absolute; inset:0; overflow:hidden; pointer-events:none; z-index:2; border-radius:inherit; opacity:0; transition:opacity .6s ease;}
.sfx-windfield.is-in{opacity:1;} .sfx-windfield.is-out{opacity:0;}
.sfx-windfield i{position:absolute; top:0; width:var(--w,1px); height:var(--len,40px); border-radius:2px; opacity:0;
  background:linear-gradient(180deg, rgba(255,255,255,0), rgba(240,248,255,var(--a,.2)) 45%, rgba(255,255,255,0)); animation:sfxWindN 2s linear infinite;}
.sfx-windfield b{position:absolute; top:0; font-size:15px; line-height:1; font-weight:normal; opacity:0; animation:sfxLeafN 3s linear infinite; filter:drop-shadow(0 1px 1px rgba(0,0,0,.35));}
.sfx-windfield.is-soft b{font-size:12px;}
.sfx-windfield.to-south i{animation-name:sfxWindS;} .sfx-windfield.to-south b{animation-name:sfxLeafS;}
@keyframes sfxWindN{0%{transform:translate(0, 110cqh) rotate(var(--tilt,12deg)); opacity:0;} 15%{opacity:1;} 50%{transform:translate(var(--sway,0px), 45cqh) rotate(var(--tilt,12deg));} 85%{opacity:1;} 100%{transform:translate(0, -30cqh) rotate(var(--tilt,12deg)); opacity:0;}}
@keyframes sfxWindS{0%{transform:translate(0, -30cqh) rotate(var(--tilt,12deg)); opacity:0;} 15%{opacity:1;} 50%{transform:translate(var(--sway,0px), 45cqh) rotate(var(--tilt,12deg));} 85%{opacity:1;} 100%{transform:translate(0, 110cqh) rotate(var(--tilt,12deg)); opacity:0;}}
@keyframes sfxLeafN{0%{transform:translate(0, 105cqh) rotate(0); opacity:0;} 10%{opacity:.9;} 50%{transform:translate(var(--sway,0px), 50cqh) rotate(calc(var(--spin,240deg)*.5));} 90%{opacity:.9;} 100%{transform:translate(calc(var(--sway,0px)*-.4), -10cqh) rotate(var(--spin,240deg)); opacity:0;}}
@keyframes sfxLeafS{0%{transform:translate(0, -10cqh) rotate(0); opacity:0;} 10%{opacity:.9;} 50%{transform:translate(var(--sway,0px), 50cqh) rotate(calc(var(--spin,240deg)*.5));} 90%{opacity:.9;} 100%{transform:translate(calc(var(--sway,0px)*-.4), 105cqh) rotate(var(--spin,240deg)); opacity:0;}}
.sfx-windfield{container-type:size; --tilt:11deg;} .sfx-windfield.is-strong{--tilt:17deg;} /* a slant, so it reads as wind, not rain */
@media (prefers-reduced-motion: reduce){ .sfx-windfield{display:none;} }`;
function windField(host, strength, dir){
  if(!host) return; const cur = host.querySelector(':scope > .sfx-windfield');
  if(!strength || reduce()){ if(cur) windFieldClear(host); return; }
  if(!document.getElementById('sfx-wind-css')){ const s = document.createElement('style'); s.id = 'sfx-wind-css'; s.textContent = WIND_CSS; (document.head || document.body).appendChild(s); }
  const key = strength + ':' + dir; if(cur && cur.dataset.key === key && !cur.classList.contains('is-out')) return; if(cur) windFieldClear(host);
  const strong = strength === 'strong', n = strong ? 24 : 9, f = document.createElement('div');
  f.className = 'sfx-windfield is-' + (strong ? 'strong' : 'soft') + ' to-' + (dir === 'south' ? 'south' : 'north'); f.dataset.key = key; f.setAttribute('aria-hidden', 'true');
  let html = '';
  for(let i = 0; i < n; i++){ const len = strong ? 60 + rnd(0, 90) : 28 + rnd(0, 40), dur = strong ? .55 + rnd(0, .5) : 2.4 + rnd(0, 1.8);
    html += `<i style="left:${rnd(0, 100).toFixed(1)}%; --len:${len.toFixed(0)}px; --w:${(strong ? 1.2 + rnd(0, 1.3) : .8 + rnd(0, .8)).toFixed(1)}px; --a:${(strong ? .35 + rnd(0, .35) : .12 + rnd(0, .14)).toFixed(2)}; --sway:${rnd(-1, 1)*(strong ? 22 : 14)}px; animation-duration:${dur.toFixed(2)}s; animation-delay:${(-rnd(0, dur*2)).toFixed(2)}s"></i>`; }
  const leaves = strong ? 5 : 2;
  for(let i = 0; i < leaves; i++){ const dur = strong ? 1.4 + rnd(0, .9) : 5 + rnd(0, 3);
    html += `<b style="left:${rnd(8, 92).toFixed(1)}%; --sway:${rnd(-1, 1)*(strong ? 60 : 30)}px; --spin:${(Math.random() < .5 ? -1 : 1)*(strong ? 720 : 240)}deg; animation-duration:${dur.toFixed(2)}s; animation-delay:${(-rnd(0, dur)).toFixed(2)}s">${['🍃','🍂','🍃'][i % 3]}</b>`; }
  f.innerHTML = html; if(getComputedStyle(host).position === 'static') host.style.position = 'relative';
  host.appendChild(f); requestAnimationFrame(()=> f.classList.add('is-in'));
  return f;
}
function windFieldClear(host){ if(!host) return; host.querySelectorAll(':scope > .sfx-windfield').forEach(cur=>{ cur.classList.remove('is-in'); cur.classList.add('is-out'); setTimeout(()=> cur.remove(), 700); }); }
function setImages(arrow, fire){ IMG.arrow = arrow || ''; IMG.fire = fire || ''; }
root.SkillFX = {bowShot, volley, pierce, dart, frostBolt, lightning, heal, shieldUp, rally, setImages, knock, burst, ring, boomerang, boomerangThrow, boomerangCastle, boomerangReturn, boomerangInFlight, shieldDrop, backstab, elementDeath, feathers};
Object.assign(root.SkillFX, {swarm, regen, poisonCloud, bleedDrip, thorns, earthquake, quickStrike, evasiveDodge, evasiveDodgeHit, cleave, cleaveSwing, pounceOnto, guardian, dynamite, helmetDeflect, darksight, frostChill, scorch, immolate, scorchMark, lanternGlow,
  shockwave, castleCrumble, levelUp, unlockSparkle, skyDrop, windField, windFieldClear});
const SIXTH_CSS = `
.sfx-fb{width:26px; height:26px; border-radius:50%; background:radial-gradient(circle at 42% 40%, #fffbe0 0, #ffd54a 28%, #ff8a1e 55%, #d8380e 78%, rgba(160,30,0,0) 100%); box-shadow:0 0 14px 6px rgba(255,140,30,.75);}
.sfx-fb-tail{width:10px; height:10px; border-radius:50%; background:radial-gradient(circle, rgba(255,200,80,.95), rgba(255,110,20,.6) 50%, rgba(200,40,0,0) 75%); filter:blur(1px);}
.sfx-meteor{width:34px; height:34px; border-radius:50%; background:radial-gradient(circle at 40% 38%, #fff2c2 0, #ffb04a 25%, #8a3a14 60%, #3a1a0c 100%); box-shadow:0 0 22px 10px rgba(255,120,30,.8);}
.sfx-meteor-trail{height:10px; border-radius:6px; background:linear-gradient(90deg, rgba(255,120,30,0), rgba(255,170,60,.85) 70%, #fff3c4); filter:blur(2px); transform-origin:100% 50%;}
.sfx-crater{border-radius:50%; background:radial-gradient(ellipse, rgba(255,150,40,.85), rgba(200,60,10,.5) 40%, rgba(80,20,0,0) 72%); mix-blend-mode:screen;}
.sfx-banana{font-size:22px; line-height:1; filter:drop-shadow(0 2px 2px rgba(0,0,0,.35));}
`;
function sixthCss(){ if(document.getElementById('sfx-sixth-css')) return; const s = document.createElement('style'); s.id = 'sfx-sixth-css'; s.textContent = SIXTH_CSS; (document.head || document.body).appendChild(s); }
const quiet = ()=>{ try{ return (typeof fxAtLeast === 'function' && !fxAtLeast('low')) || (typeof ui27Away === 'function' && ui27Away()); }catch(e){ return false; } };
function fireball(caster, target, o){
  o = o || {}; if(!ready() || quiet() || !caster || !target){ later(o.onImpact, 500); return; } sixthCss();
  const g = G(), a = centre(caster), b = centre(target), ball = layer('sfx-fb'), m = {x:(a.x + b.x)/2 + rnd(-40, 40), y:Math.min(a.y, b.y) - 110}, s = {t:0}, fly = (o.flight || 520)/1000;
  g.set(ball, {x:a.x - 13, y:a.y - 13, scale:.6}); let k = 0;
  const ember = ()=>{ if(k++ % 2) return; const r = ball.getBoundingClientRect(), e = layer('sfx-fb-tail'); g.set(e, {x:r.left + r.width/2 - 5, y:r.top + r.height/2 - 5, opacity:.95});
    g.to(e, {scale:.2, opacity:0, y:`+=${rnd(-6, 10)}`, duration:.4, ease:'power1.out', onComplete:()=> e.remove()}); };
  g.timeline({onComplete:()=> ball.remove()})
    .to(s, {t:1, duration:fly, ease:'power1.in', onUpdate:()=>{ const q = qpt(a, m, b, s.t); g.set(ball, {x:q.x - 13, y:q.y - 13, scale:.6 + .6*s.t}); ember(); }})
    .add(()=>{
      ball.style.opacity = 0; const span = [target].concat((o.sides||[]).filter(Boolean)).map(centre), x0 = Math.min(...span.map(c=> c.r.left)), x1 = Math.max(...span.map(c=> c.r.right)), W = Math.max(b.w*3, x1 - x0);
      const f = layer('sfx-flash'); g.set(f, {x:b.x, y:b.y, xPercent:-50, yPercent:-50, width:40, height:40, opacity:1});
      g.to(f, {width:W*1.15, height:b.h*1.6, opacity:0, duration:.4, ease:'power2.out', onComplete:()=> f.remove()});
      const fb = layer('sfx-fireball'); g.set(fb, {x:b.x, y:b.y, xPercent:-50, yPercent:-50, width:20, height:20, opacity:1});
      g.to(fb, {width:W*.9, height:b.h*1.1, duration:.25, ease:'power3.out'}); g.to(fb, {opacity:0, duration:.4, delay:.22, onComplete:()=> fb.remove()});
      ring(b.x, b.y, 'sfx-ignite', W, 520); burst(b.x, b.y, -90, 'fire', 16);
      (o.sides||[]).filter(Boolean).forEach(el=>{ const c = centre(el); burst(c.x, c.y, c.x < b.x ? 180 : 0, 'fire', 8); knock(el, c.x < b.x ? 180 : 0, 1.1); });
      knock(target, -90, 1.4); if(o.light) call(o.light, b.x, b.y, [1, .55, .2], true); call(o.onImpact);
    });
}
function meteor(target, o){
  o = o || {}; if(!ready() || quiet() || !target){ later(o.onImpact, 600); return; } sixthCss();
  const g = G(), b = centre(target), rock = layer('sfx-meteor'), trail = layer('sfx-meteor-trail'), fall = (o.fall || 560)/1000;
  const sx = b.x - Math.min(260, window.innerWidth*.3), sy = -60, ang = Math.atan2(b.y - sy, b.x - sx)*57.3, len = Math.hypot(b.x - sx, b.y - sy);
  g.set(rock, {x:sx - 17, y:sy - 17}); g.set(trail, {x:sx - 140, y:sy - 5, width:140, rotation:ang, opacity:.9});
  g.timeline({onComplete:()=>{ rock.remove(); trail.remove(); }})
    .to(rock, {x:b.x - 17, y:b.y - 17, rotation:200, duration:fall, ease:'power2.in'}, 0)
    .to(trail, {x:b.x - 140, y:b.y - 5, width:Math.min(220, len*.5), duration:fall, ease:'power2.in'}, 0)
    .add(()=>{
      rock.style.opacity = 0; trail.style.opacity = 0;
      shockwave(b.x, b.y, {size:Math.max(260, b.w*5), cards:o.sides || [], light:o.light});
      const cr = layer('sfx-crater'); g.set(cr, {x:b.x - b.w*.7, y:b.r.bottom - b.h*.35, width:b.w*1.4, height:b.h*.5, opacity:0});
      g.timeline({onComplete:()=> cr.remove()}).to(cr, {opacity:1, duration:.15}).to(cr, {opacity:.55, duration:.4, yoyo:true, repeat:3}).to(cr, {opacity:0, duration:.6});
      burst(b.x, b.y, -90, 'fire', 18); burst(b.x, b.y, -90, 'wood', 10); ring(b.x, b.r.bottom, 'sfx-ring-dust', b.w*2.6, 700);
      knock(target, -90, 1.8); const host = o.host || null; if(host) shakeEl(host, 8, .5);
      call(o.onImpact);
    }, fall);
}
function bananaThrow(thrower, target, o){
  o = o || {}; if(!ready() || !thrower || !target){ later(o.onImpact, 400); return; } sixthCss();
  const g = G(), a = centre(thrower), b = centre(target), bn = layer('sfx-banana', '🍌'), m = {x:(a.x + b.x)/2, y:Math.min(a.y, b.y) - 80}, s = {t:0};
  g.set(bn, {x:a.x, y:a.y, xPercent:-50, yPercent:-50});
  g.timeline({onComplete:()=> bn.remove()})
    .to(s, {t:1, duration:.45, ease:'power1.in', onUpdate:()=>{ const q = qpt(a, m, b, s.t); g.set(bn, {x:q.x, y:q.y}); }})
    .to(bn, {rotation:720, duration:.45, ease:'none'}, 0)
    .add(()=>{ knock(target, -90, .8); call(o.onImpact); })
    .to(bn, {x:`+=${rnd(-30, 30)}`, y:'+=30', rotation:'+=180', opacity:0, duration:.35, ease:'power1.in'});
}
function munch(target, o){
  o = o || {}; if(!ready() || !target){ call(o.onDone); return; } sixthCss();
  const g = G(), c = centre(target), f = layer('sfx-banana', o.glyph || '🍌');
  g.set(f, {x:c.x, y:c.r.top + c.h*.25, xPercent:-50, yPercent:-50, scale:.4, opacity:0});
  g.timeline({onComplete:()=>{ f.remove(); call(o.onDone); }})
    .to(f, {scale:1.1, opacity:1, duration:.15, ease:'back.out(3)'})
    .to(f, {scaleX:.8, duration:.08, yoyo:true, repeat:1}).to(f, {scale:.7, duration:.1}).to(f, {scale:.45, duration:.1}).to(f, {scale:.1, opacity:0, duration:.12});
  g.fromTo(tileOf(target), {scaleY:1}, {scaleY:.94, duration:.08, yoyo:true, repeat:3, transformOrigin:'50% 100%', clearProps:'transform'});
}
Object.assign(root.SkillFX, {fireball, meteor, bananaThrow, munch});
const SEVENTH_CSS = `
.sfx-smokebomb{width:18px; height:18px; border-radius:50%; background:radial-gradient(circle at 38% 35%, #9aa0a8 0, #3c4148 45%, #15181c 100%); box-shadow:0 0 0 2px rgba(0,0,0,.25);}
.sfx-smokebomb::after{content:''; position:absolute; left:11px; top:-6px; width:3px; height:8px; border-radius:2px; background:linear-gradient(#ffd34a, #c8711e); transform:rotate(25deg);}
.sfx-smoke{width:40px; height:40px; border-radius:50%; background:radial-gradient(circle, rgba(215,218,224,.95) 0, rgba(170,175,184,.75) 45%, rgba(140,146,156,0) 72%); filter:blur(2px);}
.sfx-mind{border-radius:50%; border:3px solid rgba(190,120,255,.9); box-shadow:0 0 12px 2px rgba(160,80,255,.65), inset 0 0 10px rgba(200,140,255,.5);}
.sfx-mind.immune{border-color:rgba(170,170,190,.7); box-shadow:none;}
`;
function seventhCss(){ if(document.getElementById('sfx-seventh-css')) return; const s = document.createElement('style'); s.id = 'sfx-seventh-css'; s.textContent = SEVENTH_CSS; (document.head || document.body).appendChild(s); }
function smokePuff(target){
  const g = G(); if(!g || !target) return; seventhCss(); const c = centre(target);
  const pBatch8 = layers(7, 'sfx-smoke'); for(let k = 0; k < 7; k++){ const p = pBatch8[k]; g.set(p, {x:c.x - 20 + rnd(-c.w*.3, c.w*.3), y:c.y - 20 + rnd(-c.h*.25, c.h*.25), scale:.3, opacity:.95});
    g.to(p, {scale:rnd(1.6, 2.6), opacity:0, x:`+=${rnd(-24, 24)}`, y:`-=${rnd(6, 26)}`, duration:rnd(.8, 1.3), ease:'power1.out', onComplete:()=> p.remove()}); }
}
function smokeBomb(thrower, target, o){
  o = o || {}; if(!ready() || !thrower || !target){ later(o.onImpact, 400); return; } seventhCss();
  const g = G(), a = centre(thrower), b = centre(target), bm = layer('sfx-smokebomb'), m = {x:(a.x + b.x)/2, y:Math.min(a.y, b.y) - 90}, s = {t:0};
  g.set(bm, {x:a.x - 9, y:a.y - 9});
  g.timeline({onComplete:()=> bm.remove()})
    .to(s, {t:1, duration:.5, ease:'power1.in', onUpdate:()=>{ const q = qpt(a, m, b, s.t); g.set(bm, {x:q.x - 9, y:q.y - 9}); }})
    .to(bm, {rotation:540, duration:.5, ease:'none'}, 0)
    .add(()=>{ bm.style.opacity = 0; smokePuff(target); call(o.onImpact); });
}
function mindWave(caster, target, o){
  o = o || {}; if(!ready() || !target){ call(o.onDone); return; } seventhCss();
  const g = G(), b = centre(target), sz = Math.max(b.w, b.h);
  for(let k = 0; k < 3; k++){ const r = layer('sfx-mind' + (o.immune ? ' immune' : '')); g.set(r, {x:b.x, y:b.y, xPercent:-50, yPercent:-50, width:sz*1.5, height:sz*1.5, opacity:0});
    g.to(r, {width:sz*.2, height:sz*.2, opacity:o.immune ? .6 : 1, duration:.42, delay:k*.12, ease:'power2.in', onComplete:()=> r.remove()}); }
  if(!o.immune) g.fromTo(tileOf(target), {filter:'hue-rotate(0deg) saturate(1)'}, {filter:'hue-rotate(250deg) saturate(1.8)', duration:.12, yoyo:true, repeat:3, delay:.4, clearProps:'filter', onComplete:()=> call(o.onDone)});
}
Object.assign(root.SkillFX, {smokeBomb, smokePuff, mindWave});
const EIGHTH_CSS = `
.sfx-swoop{overflow:visible;} .sfx-swoop path{fill:none; stroke-linecap:round;}
.sfx-swoop path.air{stroke:rgba(235,245,255,.7); stroke-width:9; filter:blur(2px);} .sfx-swoop path.core{stroke:#ffffff; stroke-width:2.2;}
.sfx-gust{height:3px; border-radius:3px; background:linear-gradient(90deg, rgba(220,240,255,0), rgba(235,248,255,.95) 60%, rgba(220,240,255,0));}
.sfx-droplet{width:7px; height:10px; border-radius:50% 50% 50% 50% / 62% 62% 38% 38%; background:radial-gradient(circle at 40% 60%, #e8f8ff, #58b6f0 55%, #1f6fb8); box-shadow:0 0 4px rgba(90,180,255,.7);}
.sfx-ring.sfx-water{border:3px solid rgba(120,200,255,.9); box-shadow:0 0 12px rgba(80,170,255,.6), inset 0 0 8px rgba(200,240,255,.7);}
.sfx-ring.sfx-gold{border:3px solid rgba(255,214,90,.95); box-shadow:0 0 14px rgba(255,190,60,.75);}
.sfx-ring.sfx-violet{border:3px solid rgba(190,120,255,.9); box-shadow:0 0 12px rgba(160,80,255,.7);}
.sfx-ring.sfx-red{border:3px solid rgba(255,90,70,.95); box-shadow:0 0 12px rgba(255,60,40,.7);}
.sfx-plate{border-radius:12px; border:3px solid rgba(225,232,244,.95); background:linear-gradient(125deg, rgba(255,255,255,.1) 20%, rgba(255,255,255,.75) 38%, rgba(190,202,220,.3) 46%, rgba(255,255,255,.08) 60%); background-size:260% 100%;
  box-shadow:0 0 16px rgba(200,215,240,.8), inset 0 0 14px rgba(235,242,255,.6);}
.sfx-prong{width:5px; border-radius:3px 3px 1px 1px; background:linear-gradient(#ffffff, #d6dfeb 30%, #7d8aa0); box-shadow:0 0 8px rgba(220,235,255,.9); clip-path:polygon(50% 0, 100% 16%, 100% 100%, 0 100%, 0 16%);}
.sfx-prong.is-half{width:3.5px; opacity:.9;} .sfx-prong.is-air{filter:saturate(.4) brightness(.85);} /* one swing's half and empty lines (2026-10-17) */
.sfx-prong.is-ink{width:8px; background:linear-gradient(#f0c8ff, #9b4fd0 40%, #4a1d6e); box-shadow:0 0 8px rgba(180,90,255,.8); border-radius:8px 8px 3px 3px; clip-path:none;}
.sfx-lance{height:4px; border-radius:2px; background:linear-gradient(90deg, rgba(255,255,255,0), #fff2c8 55%, #ffffff); box-shadow:0 0 10px 2px rgba(255,236,170,.9);}
.sfx-orbit{font-size:15px; line-height:1; color:#ffe27a; text-shadow:0 0 6px rgba(255,220,90,.95), 0 1px 0 rgba(0,0,0,.4);}
.sfx-ice{border-radius:10px; transform-origin:50% 100%; background:linear-gradient(160deg, rgba(240,250,255,.8), rgba(170,215,255,.45) 45%, rgba(220,240,255,.7)); border:2px solid rgba(225,245,255,.95);
  box-shadow:0 0 18px rgba(150,210,255,.85), inset 0 0 14px rgba(255,255,255,.85);}
.sfx-crack{overflow:visible;} .sfx-crack path{fill:none; stroke:rgba(255,255,255,.95); stroke-width:1.6; stroke-linecap:round; filter:drop-shadow(0 0 2px rgba(120,190,255,.9));}
.sfx-zzz{font:900 18px 'Baloo 2',system-ui,sans-serif; color:#dfe7ff; text-shadow:0 0 6px rgba(140,160,255,.95), 0 2px 0 rgba(0,0,0,.35);}
.sfx-dim{border-radius:12px; background:radial-gradient(ellipse at 50% 40%, rgba(40,40,90,.15), rgba(30,30,80,.55));}
.sfx-crackle{overflow:visible;} .sfx-crackle path{fill:none; stroke:#fff7a8; stroke-width:2; stroke-linejoin:round; stroke-linecap:round; filter:drop-shadow(0 0 4px rgba(255,220,60,.95));}
.sfx-acid{width:8px; height:11px; border-radius:50% 50% 50% 50% / 62% 62% 38% 38%; background:radial-gradient(circle at 40% 60%, #f6ffb0, #b6e830 55%, #5f8a10); box-shadow:0 0 6px rgba(190,240,40,.85);}
.sfx-fizz{width:6px; height:6px; border-radius:50%; border:1.5px solid rgba(225,255,120,.95);}
.sfx-mote.is-red{background:#ffd0c8; box-shadow:0 0 8px 3px rgba(230,50,50,.85);}
/* 2026-10-16 (user: "Sap drain particles are 50% too big."): Sap's drops are half the mote's size, glow included */
.sfx-mote.is-red.is-sap{width:3.5px; height:3.5px; box-shadow:0 0 4px 1.5px rgba(230,50,50,.85);}
.sfx-petal{width:10px; height:7px; border-radius:70% 0 70% 0; background:linear-gradient(135deg, #ffe7f1, #f59ac0); box-shadow:0 0 3px rgba(255,170,200,.8);}
.sfx-pollen{width:4px; height:4px; border-radius:50%; background:#fff3a6; box-shadow:0 0 5px 2px rgba(255,220,90,.85);}
.sfx-sweat{font-size:13px; line-height:1;}
.sfx-shiver{border-radius:12px; box-shadow:inset 0 0 24px 7px rgba(120,70,190,.65);}
.sfx-tendril{overflow:visible;} .sfx-tendril path{fill:none; stroke:rgba(60,18,80,.9); stroke-width:3.5; stroke-linecap:round; filter:drop-shadow(0 0 5px rgba(150,60,200,.85));}
.sfx-reticle{border-radius:50%; border:2px solid rgba(255,90,70,.95); box-shadow:0 0 10px rgba(255,80,60,.8), inset 0 0 6px rgba(255,80,60,.5);}
.sfx-reticle::before, .sfx-reticle::after{content:''; position:absolute; left:50%; top:-14%; width:2px; height:128%; margin-left:-1px; background:linear-gradient(rgba(255,90,70,.95) 0 26%, transparent 26% 74%, rgba(255,90,70,.95) 74%);}
.sfx-reticle::after{transform:rotate(90deg);}
.sfx-ink{width:34px; height:34px; border-radius:46% 54% 50% 50%; background:radial-gradient(circle at 45% 45%, rgba(18,12,26,.96), rgba(30,20,45,.88) 52%, rgba(30,20,45,0) 72%);}
.sfx-mirror{border-radius:10px; border:2px solid rgba(225,242,255,.95); background:linear-gradient(115deg, rgba(255,255,255,0) 30%, rgba(255,255,255,.9) 45%, rgba(200,230,255,.6) 50%, rgba(255,255,255,0) 64%); background-size:260% 100%; box-shadow:0 0 14px rgba(180,220,255,.8);}
.sfx-pillar{background:linear-gradient(90deg, rgba(255,240,180,0), rgba(255,248,210,.8) 30%, #fffef4 50%, rgba(255,248,210,.8) 70%, rgba(255,240,180,0)); filter:blur(2px); transform-origin:50% 0;}
.sfx-rune{border-radius:50%; border:2px dashed rgba(170,255,190,.95); box-shadow:0 0 14px rgba(100,240,140,.8), inset 0 0 12px rgba(120,255,160,.6);}
.sfx-loot{font-size:17px; line-height:1; filter:drop-shadow(0 2px 2px rgba(0,0,0,.4));}
.sfx-beam{background:linear-gradient(rgba(255,250,220,0), rgba(255,246,200,.7) 35%, rgba(255,240,170,.3)); filter:blur(3px); transform-origin:50% 0;}
.sfx-chev{width:18px; height:10px; background:#ffd65a; clip-path:polygon(0 100%, 50% 0, 100% 100%, 80% 100%, 50% 38%, 20% 100%); filter:drop-shadow(0 0 4px rgba(255,200,60,.95));}
.sfx-steam{width:22px; height:22px; border-radius:50%; background:radial-gradient(circle, rgba(255,130,110,.8), rgba(255,90,70,0) 70%); filter:blur(1.5px);}
.sfx-vein{font-size:20px; line-height:1; filter:drop-shadow(0 0 4px rgba(255,40,40,.9));}
.sfx-claw{overflow:visible;} .sfx-claw path{fill:none; stroke:#ff5a4a; stroke-width:3.5; stroke-linecap:round; filter:drop-shadow(0 0 4px rgba(255,40,40,.85));}
.sfx-clock{width:44px; height:44px; border-radius:50%; background:radial-gradient(circle, #fffdf3 0 58%, #c9a24a 60% 67%, rgba(0,0,0,0) 68%); box-shadow:0 2px 6px rgba(0,0,0,.35);}
.sfx-clock i{position:absolute; left:50%; top:calc(50% - 14px); width:2.5px; height:14px; margin-left:-1.25px; background:#3a2a10; border-radius:2px; transform-origin:50% 100%;}
.sfx-clock i.min{top:calc(50% - 10px); height:10px; width:3px; background:#8a2414;}
.sfx-clock.is-fast{background:radial-gradient(circle, #fffdf3 0 58%, #7a4a2a 60% 67%, rgba(0,0,0,0) 68%);}
.sfx-blade{font-size:22px; line-height:1; filter:drop-shadow(0 0 6px rgba(255,250,220,.9));}
.sfx-crown{font-size:26px; line-height:1; filter:drop-shadow(0 2px 3px rgba(0,0,0,.45));}
.sfx-shade{border-radius:12px; background:radial-gradient(ellipse, rgba(20,10,35,.8), rgba(20,10,35,.4) 60%, rgba(20,10,35,.1) 85%);}
`;
function eighthCss(){ if(document.getElementById('sfx-eighth-css')) return; const s = document.createElement('style'); s.id = 'sfx-eighth-css'; s.textContent = EIGHTH_CSS; (document.head || document.body).appendChild(s); }
const go = ()=>{ if(!ready()) return false; eighthCss(); return true; };
const angTo = (a, b)=> Math.atan2(b.y - a.y, b.x - a.x);
function swoop(attacker, target, o){
  o = o || {}; if(!go() || !attacker || !target){ later(o.onImpact, o.flight || 300); return; }
  const g = G(), a = centre(attacker), b = centre(target), up = Math.min(a.y, b.y) - Math.max(a.h, b.h)*0.8, fly = Math.min(.5, (o.flight || 320)/1000);
  const sv = svgLayer('sfx-swoop'), d = `M${a.x},${a.y - a.h*.3} C${a.x + (b.x - a.x)*.1},${up} ${b.x - (b.x - a.x)*.1},${up} ${b.x},${b.y}`;
  const air = drawPath(sv, d, 'air'), core = drawPath(sv, d, 'core');
  g.timeline({onComplete:()=> sv.remove()}).to([air, core], {strokeDashoffset:0, duration:fly, ease:'power2.in'}).to(sv, {opacity:0, duration:.3});
  later(()=>{ feathers(b.x, b.y - b.h*.15, 8); ring(b.x, b.y, 'sfx-string', b.w*1.3, 320); knock(target, a.y < b.y ? 90 : -90, .9); call(o.onImpact); }, fly*1000);
}
function flyDescend(el, o){
  o = o || {}; const g = G(), sh = el && el.querySelector && el.querySelector(':scope > .fly-shadow'); if(!g || !sh || reduce()) return;
  const dir = o.dir || 1, lx = o.leanX || 0, wu = (o.windup == null ? 390 : o.windup)/1000, st = (o.strike == null ? 570 : o.strike)/1000;
  g.killTweensOf(sh); g.set(sh, {'--fs-x':'0px', '--fs-y':'0px', '--fs-s':1});
  g.timeline({onComplete:()=>{ ['--fs-x', '--fs-y', '--fs-s'].forEach(k=> sh.style.removeProperty(k)); }})
    .to(sh, {'--fs-x':`${(lx*.35 + 2).toFixed(1)}px`, '--fs-y':`${(dir*9 - 5).toFixed(1)}px`, '--fs-s':.9, duration:wu, ease:'power2.in'})
    .to(sh, {'--fs-x':`${(lx + 4).toFixed(1)}px`, '--fs-y':`${(dir*-15 - 11).toFixed(1)}px`, '--fs-s':.74, duration:st*.55, ease:'back.out(2)'})
    .to(sh, {'--fs-x':'0px', '--fs-y':'0px', '--fs-s':1, duration:st*.45 + .15, ease:'power2.out'});
}
function gust(target, o){
  o = o || {}; if(!go() || !target){ call(o.onDone); return; }
  const g = G(), c = centre(target), s = o.dir || 1, t = tileOf(target);
  const wBatch = layers(6, 'sfx-gust'); for(let i = 0; i < 6; i++){ const w = wBatch[i], len = rnd(50, 90);
    g.set(w, {x:c.x - s*c.w*.9 - len/2, y:c.r.top + c.h*(0.15 + i*0.14), width:len, opacity:0, rotation:rnd(-6, 6)});
    g.timeline({delay:i*0.04, onComplete:()=> w.remove()}).to(w, {opacity:.95, duration:.08}).to(w, {x:`+=${s*c.w*1.8}`, duration:.45, ease:'power1.inOut'}, 0).to(w, {opacity:0, duration:.15}, .32); }
  g.timeline({onComplete:()=> call(o.onDone)}).to(t, {rotation:s*4, x:s*5, duration:.15, ease:'power2.out'}).to(t, {rotation:0, x:0, duration:.45, ease:'elastic.out(1, .5)', clearProps:'transform'});
}
function splash(target, o){
  o = o || {}; if(!go() || !target){ call(o.onDone); return; }
  const g = G(), c = centre(target), y = c.r.bottom - 6;
  ring(c.x, y, 'sfx-water', c.w*1.6, 520); later(()=> ring(c.x, y, 'sfx-water', c.w*1.1, 420), 120);
  const dBatch2 = layers(12, 'sfx-droplet'); for(let i = 0; i < 12; i++){ const d = dBatch2[i], a = rnd(-150, -30)*Math.PI/180, v = rnd(30, 70);
    g.set(d, {x:c.x - 3.5 + rnd(-c.w*.3, c.w*.3), y:y - 10, opacity:1});
    g.to(d, {keyframes:[{x:`+=${Math.cos(a)*v*.6}`, y:`+=${Math.sin(a)*v}`, duration:.28, ease:'power2.out'}, {x:`+=${Math.cos(a)*v*.4}`, y:`+=${v*.9}`, opacity:0, duration:.32, ease:'power2.in'}], onComplete:()=> d.remove()}); }
  g.timeline({onComplete:()=> call(o.onDone)}).to(tileOf(target), {y:-7, duration:.14, ease:'power2.out'}).to(tileOf(target), {y:0, duration:.45, ease:'elastic.out(1, .4)', clearProps:'transform'});
}
function armorBlock(target, o){
  o = o || {}; if(!go() || !target){ call(o.onImpact); return; }
  const g = G(), c = centre(target), from = o.from == null ? -90 : o.from, rad = from*Math.PI/180, k = o.partial ? .6 : 1;
  const pl = over(target, 'sfx-plate', 3); g.set(pl, {opacity:0, scale:1.05, backgroundPosition:'100% 0'});
  g.timeline({onComplete:()=> pl.remove()}).to(pl, {opacity:.95*k, scale:1, duration:.08, ease:'power3.out'}).to(pl, {backgroundPosition:'0% 0', duration:.3, ease:'power1.inOut'}, 0)
    .to(pl, {opacity:0, duration:o.shatter ? .12 : .35, delay:o.shatter ? .05 : .1*k});
  const px = c.x + Math.cos(rad)*c.w*.3, py = c.y + Math.sin(rad)*c.h*.4;
  const sBatch5 = layers(Math.round(9*k), 'sfx-spark'); for(let i = 0; i < Math.round(9*k); i++){ const s = sBatch5[i], a = (from + rnd(-70, 70))*Math.PI/180, d = rnd(18, 44);
    g.set(s, {x:px - 2, y:py - 2}); g.to(s, {x:`+=${Math.cos(a)*d}`, y:`+=${Math.sin(a)*d}`, opacity:0, scale:.4, duration:rnd(.2, .35), ease:'power2.out', onComplete:()=> s.remove()}); }
  if(o.shatter) for(let i = 0; i < 10; i++){ const ch = layer('sfx-chip'); g.set(ch, {x:c.r.left + rnd(.1, .9)*c.w, y:c.r.top + rnd(.1, .7)*c.h, rotation:rnd(0, 90)});
    g.to(ch, {x:`+=${rnd(-30, 30)}`, y:`+=${rnd(40, 80)}`, rotation:'+=360', opacity:0, duration:rnd(.45, .7), ease:'power1.in', delay:.1, onComplete:()=> ch.remove()}); }
  if(!o.partial && !o.shatter){ const h = layer('sfx-helmet', '🛡️'); g.set(h, {x:c.x, y:c.y, xPercent:-50, yPercent:-50, scale:.4, opacity:0});
    g.timeline({onComplete:()=> h.remove()}).to(h, {scale:1.2, opacity:1, duration:.1, ease:'back.out(3)'}).to(h, {scale:1, duration:.1}).to(h, {opacity:0, y:'-=12', duration:.3, delay:.2}); }
  ring(px, py, 'sfx-string', 36 + 24*k, 260); knock(target, from + 180, .35*k);
  if(o.light) call(o.light, px, py, [1, 1, .9], false);
  call(o.onImpact);
}
function forkProngs(attacker, targets, o){
  o = o || {}; const list = (targets||[]).filter(Boolean); if(!list.length) return;
  if(!go()){ list.forEach((el, i)=> call(o.onEachImpact, el, i)); return; }
  const g = G(), a = attacker ? centre(attacker) : null, ink = o.kind === 'octolash', n = o.kind === 'pitchfork' ? 4 : o.kind === 'fork' ? 2 : 3;
  list.forEach((el, i)=> later(()=>{
    const b = centre(el), ang = a ? angTo(a, b) : Math.PI/2, ux = Math.cos(ang), uy = Math.sin(ang), px = -uy, py = ux, L = b.h*.55, deg = ang*57.3;
    const pBatch9 = layers(n, 'sfx-prong' + (ink ? ' is-ink' : '')); for(let k = 0; k < n; k++){ const p = pBatch9[k], off = (k - (n - 1)/2)*b.w*.16;
      const bx = b.x + px*off, by = b.y + py*off;
      g.set(p, {height:L, x:bx - ux*(L + b.h*.7) - 2.5, y:by - uy*(L + b.h*.7) - L, rotation:deg + 90, transformOrigin:'50% 100%', opacity:0});
      g.timeline({delay:k*0.02, onComplete:()=> p.remove()}).to(p, {opacity:1, duration:.05})
        .to(p, {x:bx - ux*L*.55 - 2.5, y:by - uy*L*.55 - L, duration:.12, ease:'power3.in'}, 0)
        .to(p, {x:`-=${ux*30}`, y:`-=${uy*30}`, opacity:0, duration:.25, ease:'power2.in', delay:.12}); }
    later(()=>{ knock(el, deg, .8); burst(b.x, b.y, deg, ink ? 'poison' : 'zap', 6); ring(b.x, b.y, ink ? 'sfx-violet' : 'sfx-string', b.w*1.1, 300); call(o.onEachImpact, el, i); }, 130);
  }, i*70));
}
function forkSwing(attacker, points, o){
  o = o || {}; const list = (points||[]).filter(p=> p && isFinite(p.x) && isFinite(p.y)); if(!list.length) return;
  if(!go()){ list.forEach((p, i)=>{ if(p.struck && p.el) call(o.onEachImpact, p.el, i); }); return; }
  const g = G(), a = attacker ? centre(attacker) : null;
  later(()=>{ list.forEach((p, k)=>{
    const ang = a ? Math.atan2(p.y - a.y, p.x - a.x) : Math.PI/2, ux = Math.cos(ang), uy = Math.sin(ang), deg = ang*57.3;
    const L = (p.el ? centre(p.el).h : (a ? a.h : 90))*.55, el = layer('sfx-prong' + (p.half ? ' is-half' : '') + (p.struck ? '' : ' is-air'));
    g.set(el, {height:L, x:p.x - ux*(L + L*1.25) - 2.5, y:p.y - uy*(L + L*1.25) - L, rotation:deg + 90, transformOrigin:'50% 100%', opacity:0});
    g.timeline({delay:k*0.015, onComplete:()=> el.remove()}).to(el, {opacity: p.struck ? 1 : .55, duration:.05})
      .to(el, {x:p.x - ux*L*.55 - 2.5, y:p.y - uy*L*.55 - L, duration:.12, ease:'power3.in'}, 0)
      .to(el, {x:`-=${ux*30}`, y:`-=${uy*30}`, opacity:0, duration:.25, ease:'power2.in', delay:.12});
    later(()=>{ if(p.struck && p.el){ knock(p.el, deg, p.half ? .5 : .8); burst(p.x, p.y, deg, 'zap', p.half ? 4 : 6); ring(p.x, p.y, 'sfx-string', (p.el ? centre(p.el).w : 60)*(p.half ? .8 : 1.1), 300); call(o.onEachImpact, p.el, k); }
      else ring(p.x, p.y, 'sfx-string', 26, 220); }, 130 + k*15);
  }); }, Math.max(0, o.delay|0));
}
function pierceThrough(target, o){
  o = o || {}; if(!go() || !target){ call(o.onImpact); return; }
  const g = G(), c = centre(target), from = (o.from == null ? -90 : o.from)*Math.PI/180, ux = -Math.cos(from), uy = -Math.sin(from), L = Math.max(c.w, c.h)*2.2;
  const ln = layer('sfx-lance'); g.set(ln, {x:c.x - ux*L*.65, y:c.y - uy*L*.65 - 2, width:L*.6, rotation:Math.atan2(uy, ux)*57.3, transformOrigin:'0 50%', scaleX:.2, opacity:0});
  g.timeline({onComplete:()=> ln.remove()}).to(ln, {opacity:1, scaleX:1, duration:.08}).to(ln, {x:`+=${ux*L*.9}`, y:`+=${uy*L*.9}`, duration:.18, ease:'power2.in'}, .02).to(ln, {opacity:0, duration:.15}, .18);
  later(()=>{ ring(c.x, c.y, 'sfx-string', c.w*.7, 260); burst(c.x + ux*c.h*.45, c.y + uy*c.h*.45, Math.atan2(-uy, -ux)*57.3, 'zap', 8); knock(target, Math.atan2(uy, ux)*57.3, .9);
    g.fromTo(tileOf(target), {filter:'brightness(1)'}, {filter:'brightness(1.6)', duration:.06, yoyo:true, repeat:1, clearProps:'filter'}); call(o.onImpact); }, 110);
}
function stunStars(target, o){
  o = o || {}; if(!go() || !target){ call(o.onDone); return; }
  const g = G(), c = centre(target), n = o.n || 4, st = {a:0}, t = tileOf(target);
  const els = []; for(let i = 0; i < n; i++){ const s = layer('sfx-orbit', o.glyph || '★'); g.set(s, {x:c.x, y:c.r.top, xPercent:-50, yPercent:-50, opacity:0}); els.push(s); }
  const place = ()=> els.forEach((s, i)=>{ const a = st.a + i*6.283/n, z = Math.sin(a); g.set(s, {x:c.x + Math.cos(a)*c.w*.34, y:c.r.top + 6 + z*7, scale:.75 + .35*(z + 1)/2, zIndex:z > 0 ? 9992 : 9990}); });
  g.timeline({onComplete:()=>{ els.forEach(s=> s.remove()); call(o.onDone); }}).to(els, {opacity:1, duration:.12}, 0).to(st, {a:6.283*1.3, duration:.95, ease:'sine.inOut', onUpdate:place}, 0).to(els, {opacity:0, duration:.2}, .78);
  g.to(t, {keyframes:[{rotation:-5, duration:.1}, {rotation:4, duration:.12}, {rotation:-3, duration:.12}, {rotation:2, duration:.12}, {rotation:0, duration:.1}], clearProps:'transform'});
}
function freezeEncase(target, o){
  o = o || {}; if(!go() || !target){ call(o.onDone); return; }
  const g = G(), c = centre(target), ice = over(target, 'sfx-ice', 3); g.set(ice, {scaleY:0, opacity:.95});
  const sv = svgLayer('sfx-crack'), x0 = c.x + rnd(-c.w*.15, c.w*.15), y0 = c.y + rnd(-c.h*.15, c.h*.1); const paths = [];
  for(let k = 0; k < 5; k++){ const a = k/5*6.283 + rnd(-.3, .3); let d = `M${x0},${y0}`, x = x0, y = y0;
    for(let s = 0; s < 3; s++){ x += Math.cos(a + rnd(-.5, .5))*c.w*.14; y += Math.sin(a + rnd(-.5, .5))*c.h*.12; d += ` L${x},${y}`; } paths.push(drawPath(sv, d)); }
  g.timeline({onComplete:()=>{ ice.remove(); sv.remove(); call(o.onDone); }})
    .to(ice, {scaleY:1, duration:.22, ease:'power2.out'})
    .add(()=>{ ring(c.x, c.y, 'sfx-frost', c.w*1.3, 480); burst(c.x, c.r.top + 6, -90, 'ice', 8); })
    .to(paths, {strokeDashoffset:0, duration:.16, ease:'power1.out'})
    .to([ice, sv], {opacity:0, duration:.4, delay:.25});
}
function sleepZzz(target, o){
  o = o || {}; if(!go() || !target){ call(o.onDone); return; }
  const g = G(), c = centre(target), dm = over(target, 'sfx-dim', 0); g.set(dm, {opacity:0});
  g.timeline({onComplete:()=> dm.remove()}).to(dm, {opacity:1, duration:.25}).to(dm, {opacity:0, duration:.35, delay:.4});
  for(let i = 0; i < 3; i++){ const z = layer('sfx-zzz', 'z'); g.set(z, {x:c.x + c.w*.12, y:c.r.top + c.h*.25, xPercent:-50, yPercent:-50, scale:.5 + i*.25, opacity:0});
    g.timeline({delay:i*.18, onComplete:()=> z.remove()}).to(z, {opacity:1, duration:.1}).to(z, {x:`+=${18 + i*8}`, y:`-=${34 + i*10}`, rotation:-14, duration:.6, ease:'sine.out'}, 0).to(z, {opacity:0, duration:.2}, .45); }
  g.timeline({onComplete:()=> call(o.onDone)}).to(tileOf(target), {rotation:-3, y:3, duration:.3, ease:'sine.inOut'}).to(tileOf(target), {rotation:2, duration:.3, ease:'sine.inOut'}).to(tileOf(target), {rotation:0, y:0, duration:.25, clearProps:'transform'});
}
function paralyzeSpark(target, o){
  o = o || {}; if(!go() || !target){ call(o.onDone); return; }
  const g = G(), c = centre(target), sv = svgLayer('sfx-crackle'), r = c.r;
  const side = ()=>{ const e = Math.floor(rnd(0, 4)), t0 = rnd(0, .6), t1 = t0 + rnd(.25, .4);
    const P = t=> e === 0 ? [r.left + r.width*t, r.top] : e === 1 ? [r.right, r.top + r.height*t] : e === 2 ? [r.left + r.width*t, r.bottom] : [r.left, r.top + r.height*t];
    let d = ''; for(let k = 0; k <= 6; k++){ const [x, y] = P(t0 + (t1 - t0)*k/6); d += (k ? ' L' : 'M') + (x + rnd(-6, 6)) + ',' + (y + rnd(-6, 6)); } return d; };
  let n = 0; const flick = ()=>{ while(sv.firstChild) sv.firstChild.remove(); if(n++ >= 6){ sv.remove(); call(o.onDone); return; }
    for(let k = 0; k < 3; k++){ const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', side()); sv.appendChild(p); } later(flick, 75); };
  flick();
  g.to(tileOf(target), {keyframes:[{x:-2, duration:.04}, {x:2, duration:.04}, {x:-1.5, duration:.04}, {x:1.5, duration:.04}, {x:0, duration:.04}], repeat:1, clearProps:'transform'});
  g.fromTo(tileOf(target), {filter:'brightness(1)'}, {filter:'brightness(1.5) saturate(1.4)', duration:.07, yoyo:true, repeat:3, clearProps:'filter'});
}
function acidCorrode(target, o){
  o = o || {}; if(!go() || !target){ call(o.onDone); return; }
  const g = G(), c = centre(target);
  const dBatch3 = layers(5, 'sfx-acid'); for(let i = 0; i < 5; i++){ const d = dBatch3[i], x = c.r.left + c.w*(0.15 + i*0.17) + rnd(-4, 4); g.set(d, {x:x - 4, y:c.r.top - 14, opacity:0, scaleY:.6});
    g.timeline({delay:i*0.06, onComplete:()=> d.remove()}).to(d, {opacity:1, y:c.r.top - 2, duration:.12, ease:'power2.in'}).to(d, {y:`+=${c.h*rnd(.45, .8)}`, scaleY:1.4, duration:.55, ease:'power1.in'}).to(d, {opacity:0, duration:.15}, '-=.15'); }
  const bBatch = layers(8, 'sfx-fizz'); for(let i = 0; i < 8; i++){ const b = bBatch[i]; g.set(b, {x:c.r.left + rnd(.1, .9)*c.w, y:c.r.top + rnd(.1, .8)*c.h, scale:.3, opacity:0});
    g.timeline({delay:.15 + i*0.06, onComplete:()=> b.remove()}).to(b, {opacity:1, scale:1, duration:.12}).to(b, {scale:1.6, opacity:0, y:'-=8', duration:.2}); }
  g.fromTo(tileOf(target), {filter:'hue-rotate(0deg) saturate(1)'}, {filter:'hue-rotate(45deg) saturate(1.6) brightness(.9)', duration:.18, yoyo:true, repeat:1, repeatDelay:.25, clearProps:'filter', onComplete:()=> call(o.onDone)});
}
function lifeDrain(from, to, o){
  o = o || {}; if(!go() || !from || !to){ call(o.onDone); return; }
  const g = G(), a = centre(from), b = centre(to), n = 10;
  const mBatch2 = layers(n, 'sfx-mote is-red is-sap'); for(let i = 0; i < n; i++){ const m = mBatch2[i], s = {t:0}, p0 = {x:a.x + rnd(-a.w*.3, a.w*.3), y:a.y + rnd(-a.h*.3, a.h*.3)}, mid = {x:(a.x + b.x)/2 + rnd(-50, 50), y:(a.y + b.y)/2 + rnd(-30, 30)};
    g.set(m, {x:p0.x, y:p0.y, opacity:0});
    g.timeline({delay:i*0.04, onComplete:()=> m.remove()}).to(m, {opacity:1, duration:.08}).to(s, {t:1, duration:.45, ease:'power2.in', onUpdate:()=>{ const q = qpt(p0, mid, b, s.t); g.set(m, {x:q.x, y:q.y}); }}, 0).to(m, {opacity:0, duration:.1}); }
  g.fromTo(tileOf(from), {filter:'saturate(1)'}, {filter:'saturate(.4) brightness(.85)', duration:.2, yoyo:true, repeat:1, clearProps:'filter'});
  later(()=>{ ring(b.x, b.y, 'sfx-red', b.w*1.2, 380); g.fromTo(tileOf(to), {filter:'brightness(1)'}, {filter:'brightness(1.35) sepia(.3) hue-rotate(-20deg)', duration:.15, yoyo:true, repeat:1, clearProps:'filter'}); call(o.onDone); }, 560);
}
function bloomPollen(src, target, o){
  o = o || {}; if(!go() || !target){ call(o.onDone); return; }
  const g = G(), b = centre(target), a = src ? centre(src) : {x:b.x, y:b.y - 80, w:b.w, h:b.h};
  const pBatch10 = layers(12, i=> i % 3 ? 'sfx-petal' : 'sfx-pollen'); for(let i = 0; i < 12; i++){ const p = pBatch10[i], s = {t:0}, p0 = {x:a.x + rnd(-a.w*.3, a.w*.3), y:a.y + rnd(-a.h*.3, 0)}, mid = {x:(a.x + b.x)/2 + rnd(-30, 30), y:Math.min(a.y, b.y) - rnd(30, 70)}, end = {x:b.x + rnd(-b.w*.3, b.w*.3), y:b.y + rnd(-b.h*.3, b.h*.2)};
    g.set(p, {x:p0.x, y:p0.y, rotation:rnd(0, 360), opacity:0});
    g.timeline({delay:i*0.035, onComplete:()=> p.remove()}).to(p, {opacity:1, duration:.1}).to(s, {t:1, duration:.55, ease:'sine.inOut', onUpdate:()=>{ const q = qpt(p0, mid, end, s.t); g.set(p, {x:q.x, y:q.y}); }}, 0).to(p, {rotation:'+=240', duration:.55}, 0).to(p, {opacity:0, duration:.15}); }
  later(()=>{ ring(b.x, b.y, 'sfx-heal', b.w*1.3, 480); call(o.onDone); }, 600);
}
function fearShiver(target, o){
  o = o || {}; if(!go() || !target){ call(o.onDone); return; }
  const g = G(), c = centre(target), sh = over(target, 'sfx-shiver', 0); g.set(sh, {opacity:0});
  g.timeline({onComplete:()=> sh.remove()}).to(sh, {opacity:1, duration:.15}).to(sh, {opacity:.5, duration:.15, yoyo:true, repeat:1}).to(sh, {opacity:0, duration:.3});
  const kf = []; for(let i = 0; i < 10; i++) kf.push({x:(i % 2 ? 1 : -1)*rnd(1.5, 3), duration:.035}); kf.push({x:0, duration:.05});
  g.to(tileOf(target), {keyframes:kf, scale:.97, clearProps:'transform', onComplete:()=> call(o.onDone)});
  const sw = layer('sfx-sweat', '💧'); g.set(sw, {x:c.x + c.w*.3, y:c.r.top + c.h*.15, opacity:0});
  g.timeline({onComplete:()=> sw.remove()}).to(sw, {opacity:1, duration:.08}).to(sw, {x:'+=18', y:'+=26', rotation:40, duration:.45, ease:'power1.in'}, 0).to(sw, {opacity:0, duration:.15}, .35);
}
function curseDrain(target, o){
  o = o || {}; if(!go() || !target){ call(o.onDone); return; }
  const g = G(), c = centre(target), sv = svgLayer('sfx-tendril'), paths = [];
  for(let k = 0; k < 3; k++){ const x = c.r.left + c.w*(.25 + k*.25); let d = `M${x},${c.r.bottom + 6}`;
    for(let s = 1; s <= 4; s++) d += ` Q${x + (s % 2 ? 1 : -1)*c.w*.14},${c.r.bottom - c.h*(s - .5)*.18} ${x},${c.r.bottom - c.h*s*.18}`; paths.push(drawPath(sv, d)); }
  g.timeline({onComplete:()=>{ sv.remove(); call(o.onDone); }}).to(paths, {strokeDashoffset:0, duration:.35, ease:'power2.out', stagger:.05}).to(sv, {opacity:0, duration:.35, delay:.2});
  g.fromTo(tileOf(target), {filter:'saturate(1) brightness(1)'}, {filter:'saturate(.25) brightness(.75)', duration:.25, yoyo:true, repeat:1, repeatDelay:.2, clearProps:'filter'});
  later(()=> ring(c.x, c.y, 'sfx-violet', c.w*1.1, 380), 250);
}
function targetMark(target, o){
  o = o || {}; if(!go() || !target){ call(o.onDone); return; }
  const g = G(), c = centre(target), D = Math.min(c.w, c.h)*.8, r = layer('sfx-reticle');
  g.set(r, {x:c.x, y:c.y, xPercent:-50, yPercent:-50, width:D, height:D, scale:2.2, rotation:-90, opacity:0});
  g.timeline({onComplete:()=>{ r.remove(); call(o.onDone); }}).to(r, {scale:1, rotation:0, opacity:1, duration:.3, ease:'power3.out'})
    .to(r, {scale:.9, duration:.06, yoyo:true, repeat:3}).to(r, {opacity:0, scale:1.15, duration:.25, delay:.15});
  later(()=> g.fromTo(tileOf(target), {filter:'brightness(1)'}, {filter:'brightness(1.3) sepia(.4) hue-rotate(-30deg)', duration:.08, yoyo:true, repeat:3, clearProps:'filter'}), 300);
}
function blindInk(target, o){
  o = o || {}; if(!go() || !target){ call(o.onDone); return; }
  const g = G(), c = centre(target);
  const kBatch = layers(5, 'sfx-ink'); for(let i = 0; i < 5; i++){ const k = kBatch[i]; g.set(k, {x:c.r.left + c.w*rnd(.15, .85) - 17, y:c.r.top + c.h*rnd(.2, .45) - 17, scale:0, rotation:rnd(0, 360), opacity:.95});
    g.timeline({delay:i*0.04, onComplete:()=> k.remove()}).to(k, {scale:rnd(.9, 1.5), duration:.1, ease:'back.out(3)'}).to(k, {y:'+=14', scaleY:'+=.3', duration:.5, ease:'power1.in'}).to(k, {opacity:0, duration:.3}, '-=.25'); }
  g.fromTo(tileOf(target), {filter:'brightness(1)'}, {filter:'brightness(.6)', duration:.15, yoyo:true, repeat:1, repeatDelay:.35, clearProps:'filter', onComplete:()=> call(o.onDone)});
}
function mirrorFlash(defender, attacker, o){
  o = o || {}; if(!go() || !defender){ call(o.onImpact); return; }
  const g = G(), d = centre(defender), m = over(defender, 'sfx-mirror', 2); g.set(m, {opacity:0, backgroundPosition:'100% 0'});
  g.timeline({onComplete:()=> m.remove()}).to(m, {opacity:1, duration:.08}).to(m, {backgroundPosition:'0% 0', duration:.3, ease:'power1.inOut'}, 0).to(m, {opacity:0, duration:.25});
  if(!attacker){ later(o.onImpact, 250); return; }
  const a = centre(attacker), ang = angTo(d, a), L = Math.hypot(a.x - d.x, a.y - d.y);
  later(()=>{ const ln = layer('sfx-lance'); g.set(ln, {x:d.x, y:d.y - 2, width:L, rotation:ang*57.3, transformOrigin:'0 50%', scaleX:0, opacity:1});
    g.timeline({onComplete:()=> ln.remove()}).to(ln, {scaleX:1, duration:.12, ease:'power3.in'}).to(ln, {opacity:0, duration:.2});
    later(()=>{ knock(attacker, ang*57.3, .9); burst(a.x, a.y, ang*57.3, 'zap', 6); call(o.onImpact); }, 120); }, 200);
}
function reviveRise(target, o){
  o = o || {}; if(!go() || !target){ call(o.onDone); return; }
  const g = G(), c = centre(target), t = tileOf(target), H = c.r.bottom, p = layer('sfx-pillar');
  g.set(p, {x:c.x - c.w*.5, y:0, width:c.w, height:H, scaleY:0, opacity:.95});
  g.timeline({onComplete:()=> p.remove()}).to(p, {scaleY:1, duration:.22, ease:'power2.in'}).to(p, {opacity:0, scaleX:.4, duration:.5, delay:.2});
  g.fromTo(t, {filter:'grayscale(1) brightness(.6)'}, {filter:'grayscale(0) brightness(1.3)', duration:.45, delay:.18, clearProps:'filter'});
  g.timeline({delay:.2, onComplete:()=> call(o.onDone)}).to(t, {y:-10, scale:1.05, duration:.25, ease:'power2.out'}).to(t, {y:0, scale:1, duration:.4, ease:'bounce.out', clearProps:'transform'});
  later(()=> ring(c.x, c.y, 'sfx-heal', c.w*1.5, 520), 220);
  const sBatch6 = layers(8, 'sfx-twinkle'); for(let i = 0; i < 8; i++){ const s = sBatch6[i]; g.set(s, {x:c.r.left + rnd(.1, .9)*c.w, y:c.r.bottom - rnd(0, c.h*.3), opacity:0});
    g.timeline({delay:.25 + i*.05, onComplete:()=> s.remove()}).to(s, {opacity:1, duration:.08}).to(s, {y:`-=${rnd(40, 80)}`, duration:.6, ease:'power1.out'}, 0).to(s, {opacity:0, duration:.2}, .45); }
}
function summonPortal(target, o){
  o = o || {}; if(!go() || !target){ call(o.onDone); return; }
  const g = G(), c = centre(target), D = Math.max(c.w, c.h)*1.1, r = layer('sfx-rune');
  g.set(r, {x:c.x, y:c.y + c.h*.1, xPercent:-50, yPercent:-50, width:D, height:D*.45, scale:.2, rotation:0, opacity:0});
  g.timeline({onComplete:()=> r.remove()}).to(r, {scale:1, opacity:1, duration:.2, ease:'back.out(2)'}).to(r, {rotation:180, duration:.6, ease:'none'}, 0).to(r, {opacity:0, scale:1.2, duration:.25}, .45);
  g.fromTo(tileOf(target), {scale:.7, opacity:.3}, {scale:1, opacity:1, duration:.4, ease:'back.out(2)', delay:.08, clearProps:'transform,opacity', onComplete:()=> call(o.onDone)});
  const mBatch3 = layers(8, 'sfx-mote'); for(let i = 0; i < 8; i++){ const m = mBatch3[i]; g.set(m, {x:c.x + rnd(-D*.4, D*.4), y:c.y + c.h*.15, opacity:0});
    g.timeline({delay:.05 + i*.04, onComplete:()=> m.remove()}).to(m, {opacity:1, duration:.08}).to(m, {y:`-=${rnd(40, 80)}`, duration:.55, ease:'power1.out'}, 0).to(m, {opacity:0, duration:.2}, .4); }
}
function lootArc(from, to, o){
  o = o || {}; if(!go() || !from || !to){ call(o.onDone); return; }
  const g = G(), a = centre(from), b = centre(to), n = Math.max(1, Math.min(5, o.n || 3));
  const lBatch = layers(n, 'sfx-loot', o.glyph || '🪵'); for(let i = 0; i < n; i++){ const l = lBatch[i], s = {t:0}, p0 = {x:a.x + rnd(-10, 10), y:a.y}, mid = {x:(a.x + b.x)/2 + rnd(-40, 40), y:Math.min(a.y, b.y) - rnd(60, 110)};
    g.set(l, {x:p0.x, y:p0.y, xPercent:-50, yPercent:-50, scale:.4, opacity:0});
    g.timeline({delay:i*0.08, onComplete:()=>{ l.remove(); if(i === n - 1){ g.fromTo(tileOf(to), {scale:1}, {scale:1.12, duration:.08, yoyo:true, repeat:1, clearProps:'transform'}); ring(b.x, b.y, 'sfx-gold', Math.max(30, b.w*.8), 320); call(o.onDone); } }})
      .to(l, {opacity:1, scale:1, duration:.1}).to(s, {t:1, duration:.55, ease:'power1.inOut', onUpdate:()=>{ const q = qpt(p0, mid, b, s.t); g.set(l, {x:q.x, y:q.y}); }}, 0).to(l, {rotation:rnd(-200, 200), duration:.55}, 0).to(l, {scale:.5, duration:.1}); }
}
function prayerLight(target, o){
  o = o || {}; if(!go() || !target){ call(o.onDone); return; }
  const g = G(), c = centre(target), bm = layer('sfx-beam'); g.set(bm, {x:c.x - c.w*.4, y:0, width:c.w*.8, height:c.r.bottom, scaleY:0, opacity:1});
  g.timeline({onComplete:()=> bm.remove()}).to(bm, {scaleY:1, duration:.3, ease:'power2.out'}).to(bm, {opacity:0, duration:.45, delay:.2});
  g.fromTo(tileOf(target), {filter:'brightness(1)'}, {filter:'brightness(1.35) sepia(.2)', duration:.25, yoyo:true, repeat:1, delay:.15, clearProps:'filter'});
  const dv = layer('sfx-loot', '🕊️'); g.set(dv, {x:c.x, y:c.y, xPercent:-50, yPercent:-50, scale:.5, opacity:0});
  g.timeline({delay:.2, onComplete:()=>{ dv.remove(); call(o.onDone); }}).to(dv, {opacity:1, scale:1, duration:.15}).to(dv, {y:`-=${c.h*.7}`, x:'+=12', duration:.6, ease:'power1.out'}, 0).to(dv, {opacity:0, duration:.2}, .45);
}
function espritAura(target, o){
  o = o || {}; if(!go() || !target){ call(o.onDone); return; }
  const g = G(), c = centre(target);
  ring(c.x, c.y, 'sfx-gold', c.w*1.4, 520);
  const vBatch = layers(6, 'sfx-chev'); for(let i = 0; i < 6; i++){ const v = vBatch[i]; g.set(v, {x:c.x - 9 + (i % 3 - 1)*c.w*.22, y:c.r.bottom - 10, opacity:0, scale:.8});
    g.timeline({delay:i*0.07, onComplete:()=> v.remove()}).to(v, {opacity:1, duration:.08}).to(v, {y:`-=${c.h*.85}`, duration:.55, ease:'power1.out'}, 0).to(v, {opacity:0, duration:.18}, .4); }
  g.fromTo(tileOf(target), {filter:'brightness(1)'}, {filter:'brightness(1.3) saturate(1.3)', duration:.2, yoyo:true, repeat:1, clearProps:'filter', onComplete:()=> call(o.onDone)});
}
function rageFlare(target, o){
  o = o || {}; if(!go() || !target){ call(o.onDone); return; }
  const g = G(), c = centre(target);
  [-1, 1].forEach(s=>{ for(let i = 0; i < 3; i++){ const p = layer('sfx-steam'); g.set(p, {x:c.x + s*c.w*.42 - 11, y:c.r.top + 4, scale:.4, opacity:.9});
    g.to(p, {x:`+=${s*rnd(14, 26)}`, y:`-=${rnd(20, 40)}`, scale:rnd(1.4, 2), opacity:0, duration:rnd(.5, .7), delay:i*.08, ease:'power1.out', onComplete:()=> p.remove()}); } });
  const v = layer('sfx-vein', '💢'); g.set(v, {x:c.x + c.w*.28, y:c.r.top + c.h*.12, xPercent:-50, yPercent:-50, scale:.3, opacity:0});
  g.timeline({onComplete:()=> v.remove()}).to(v, {scale:1.2, opacity:1, duration:.12, ease:'back.out(3)'}).to(v, {scale:.9, duration:.08, yoyo:true, repeat:3}).to(v, {opacity:0, duration:.2});
  shakeEl(tileOf(target), 3, .35);
  g.fromTo(tileOf(target), {filter:'brightness(1)'}, {filter:'brightness(1.2) sepia(.6) saturate(3) hue-rotate(-30deg)', duration:.15, yoyo:true, repeat:1, clearProps:'filter', onComplete:()=> call(o.onDone)});
}
function scarMark(target, o){
  o = o || {}; if(!go() || !target){ call(o.onDone); return; }
  const g = G(), c = centre(target), s = o.fromLeft === false ? -1 : 1, sv = svgLayer('sfx-claw'), paths = [];
  for(let k = 0; k < 3; k++){ const off = (k - 1)*c.w*.18, x0 = c.x - s*c.w*.3 + off, y0 = c.r.top + c.h*.2, x1 = c.x + s*c.w*.3 + off, y1 = c.r.top + c.h*.8;
    paths.push(drawPath(sv, `M${x0},${y0} Q${(x0 + x1)/2 + s*8},${(y0 + y1)/2 - 6} ${x1},${y1}`)); }
  g.timeline({onComplete:()=>{ sv.remove(); call(o.onDone); }}).to(paths, {strokeDashoffset:0, duration:.14, ease:'power3.in', stagger:.04}).to(sv, {opacity:0, duration:.45, delay:.25});
  later(()=>{ knock(target, s > 0 ? 45 : 135, .6); g.fromTo(tileOf(target), {filter:'brightness(1)'}, {filter:'brightness(1.3) sepia(.5) hue-rotate(-40deg)', duration:.08, yoyo:true, repeat:1, clearProps:'filter'}); }, 150);
}
function clockTick(target, o){
  o = o || {}; if(!go() || !target){ call(o.onDone); return; }
  const g = G(), c = centre(target), fast = (o.dir || 1) < 0, ck = layer('sfx-clock' + (fast ? ' is-fast' : ''), '<i></i><i class="min"></i>');
  g.set(ck, {x:c.x - 22, y:c.r.top + c.h*.3 - 22, scale:.3, opacity:0});
  const hands = ck.querySelectorAll('i');
  g.timeline({onComplete:()=>{ ck.remove(); call(o.onDone); }}).to(ck, {scale:1, opacity:1, duration:.15, ease:'back.out(2.5)'})
    .to(hands[0], {rotation:fast ? 720 : -120, duration:.6, ease:fast ? 'power2.in' : 'steps(4)'}, .1).to(hands[1], {rotation:fast ? 120 : -20, duration:.6, ease:'none'}, .1)
    .to(ck, {opacity:0, y:'-=14', duration:.22});
  g.fromTo(tileOf(target), {filter:'brightness(1)'}, {filter:fast ? 'brightness(1.25) sepia(.4)' : 'brightness(.85) saturate(.6) hue-rotate(180deg)', duration:.2, yoyo:true, repeat:1, repeatDelay:.2, clearProps:'filter'});
}
function parry(defender, attacker, o){
  o = o || {}; if(!go() || !defender || !attacker){ later(o.onImpact, 250); return; }
  const g = G(), d = centre(defender), a = centre(attacker), m = {x:(d.x + a.x)/2, y:(d.y + a.y)/2};
  [[d, 1], [a, -1]].forEach(([p, s])=>{ const b = layer('sfx-blade', '🗡️'); g.set(b, {x:p.x, y:p.y, xPercent:-50, yPercent:-50, rotation:s*45, opacity:0});
    g.timeline({onComplete:()=> b.remove()}).to(b, {opacity:1, duration:.05}).to(b, {x:m.x + s*6, y:m.y, rotation:s*-20, duration:.16, ease:'power3.in'}, 0).to(b, {x:`+=${s*14}`, rotation:s*-50, opacity:0, duration:.25, delay:.05}); });
  later(()=>{ const p = layer('sfx-ping'); g.set(p, {x:m.x - 15, y:m.y - 15, scale:.2, opacity:1});
    g.timeline({onComplete:()=> p.remove()}).to(p, {scale:1.8, rotation:45, duration:.1}).to(p, {scale:.5, opacity:0, rotation:90, duration:.2});
    burst(m.x, m.y, -90, 'zap', 6); knock(attacker, angTo(d, a)*57.3, 1); call(o.onImpact); }, 170);
}
function crownCrack(target, o){
  o = o || {}; if(!go() || !target){ call(o.onDone); return; }
  const g = G(), c = centre(target), y = c.r.top + c.h*.12;
  const halves = [0, 1].map(k=>{ const h = layer('sfx-crown', '👑'); h.style.clipPath = k ? 'inset(0 0 0 50%)' : 'inset(0 50% 0 0)'; g.set(h, {x:c.x, y, xPercent:-50, yPercent:-50, scale:.4, opacity:0}); return h; });
  g.timeline({onComplete:()=>{ halves.forEach(h=> h.remove()); call(o.onDone); }}).to(halves, {scale:1.2, opacity:1, duration:.15, ease:'back.out(3)'})
    .add(()=>{ burst(c.x, y, -90, 'fire', 8); ring(c.x, y, 'sfx-gold', 50, 300); }, '+=.15')
    .to(halves[0], {x:'-=22', y:'+=40', rotation:-35, opacity:0, duration:.5, ease:'power1.in'}, '>').to(halves[1], {x:'+=22', y:'+=40', rotation:35, opacity:0, duration:.5, ease:'power1.in'}, '<');
  later(()=> knock(target, 90, 1), 300);
}
function stealthSlip(attacker, castle, o){
  o = o || {}; if(!go() || !attacker){ call(o.onDone); return; }
  const g = G(), sh = over(attacker, 'sfx-shade', 4); g.set(sh, {opacity:0});
  g.timeline({onComplete:()=> sh.remove()}).to(sh, {opacity:1, duration:.15}).to(sh, {opacity:0, duration:.35, delay:.35});
  if(!castle){ later(o.onDone, 500); return; }
  const a = centre(attacker), b = centre(castle), gh = ghostOf(attacker, 'sfx-ghost');
  g.set(gh, {filter:'brightness(.2) saturate(0) blur(1px)', opacity:0});
  g.timeline({delay:.1, onComplete:()=>{ gh.remove(); call(o.onDone); }}).to(gh, {opacity:.55, duration:.1}).to(gh, {x:`+=${b.x - a.x}`, y:`+=${b.y - a.y}`, scale:.6, duration:.35, ease:'power2.in'}, 0).to(gh, {opacity:0, duration:.15});
}
Object.assign(root.SkillFX, {swoop, flyDescend, gust, splash, armorBlock, forkProngs, forkSwing, pierceThrough, stunStars, freezeEncase, sleepZzz, paralyzeSpark, acidCorrode, lifeDrain, bloomPollen,
  fearShiver, curseDrain, targetMark, blindInk, mirrorFlash, reviveRise, summonPortal, lootArc, prayerLight, espritAura, rageFlare, scarMark, clockTick, parry, crownCrack, stealthSlip});
const BOLT_LOOK = {
  fire:   {core:'#fff2b0', mid:'#ff9a2a', edge:'#d8380e', glow:'255,120,30',  bit:'fire'},
  acid:   {core:'#f6ffb0', mid:'#b6e830', edge:'#5f8a10', glow:'180,240,40',  bit:'poison'},
  poison: {core:'#f0d8ff', mid:'#9a4fd8', edge:'#4a1d6e', glow:'170,80,255',  bit:'poison'},
  ice:    {core:'#ffffff', mid:'#a8dcff', edge:'#3f8fd8', glow:'140,200,255', bit:'ice'},
  shock:  {core:'#ffffff', mid:'#fff36a', edge:'#e0b000', glow:'255,230,60',  bit:'zap'},
  water:  {core:'#ffffff', mid:'#7cc8ff', edge:'#1d5fae', glow:'80,170,255',  bit:'ice'},
};
const NINTH_CSS = `
.sfx-glob{width:22px; height:22px; border-radius:50% 50% 50% 50% / 58% 58% 42% 42%;}
.sfx-glob-drop{width:7px; height:7px; border-radius:50%; filter:blur(.5px);}
.sfx-glob-splat{border-radius:46% 54% 50% 50%; mix-blend-mode:screen;}
.sfx-chilli{font-size:24px; line-height:1; filter:drop-shadow(0 2px 3px rgba(0,0,0,.4));}
.sfx-chilli-flush{border-radius:12px; background:radial-gradient(ellipse at 50% 60%, rgba(255,60,30,.6), rgba(255,40,20,.35) 55%, rgba(255,40,20,.12) 85%); box-shadow:0 0 18px 4px rgba(255,70,30,.55);}
.sfx-chilli-steam{width:30px; height:30px; border-radius:50%; background:radial-gradient(circle, rgba(255,246,240,.95) 0, rgba(255,205,195,.55) 45%, rgba(255,205,195,0) 70%); filter:blur(1.5px);}
`;
function ninthCss(){ if(document.getElementById('sfx-ninth-css')) return; const st = document.createElement('style'); st.id = 'sfx-ninth-css'; st.textContent = NINTH_CSS; (document.head || document.body).appendChild(st); }
function boltGlob(shooter, target, o){
  o = o || {}; const fly = o.flight || 420;
  if(!ready() || !shooter || !target){ later(o.onImpact, fly); return; } ninthCss();
  const L = BOLT_LOOK[o.element] || BOLT_LOOK.fire, g = G(), a = centre(shooter), b = centre(target);
  const m = {x:(a.x + b.x)/2, y:Math.min(a.y, b.y) - Math.max(50, Math.abs(b.x - a.x)*.25)}, st = {t:0};
  const glob = layer('sfx-glob'); glob.style.background = `radial-gradient(circle at 38% 36%, ${L.core} 0, ${L.mid} 45%, ${L.edge} 100%)`; glob.style.boxShadow = `0 0 12px 4px rgba(${L.glow},.75)`;
  const drops = [], more = ()=>{ const add = Array.from({length: 4}, ()=>{ const d = layer('sfx-glob-drop'); d.style.background = L.mid; d.style.opacity = '0'; return d; }); drops.push(...add); return add; };
  prime([glob].concat(more()));
  g.set(glob, {x:a.x - 11, y:a.y - a.h*.15 - 11, scale:.4});
  g.fromTo(tileOf(shooter), {scaleY:1}, {scaleY:.93, duration:.08, yoyo:true, repeat:1, transformOrigin:'50% 100%', clearProps:'transform'});
  let k = 0;
  const drip = (q, t)=>{ if(t * fly < k * 50) return; if(k >= drops.length) prime(more()); const d = drops[k++]; g.set(d, {x:q.x - 3, y:q.y - 3, opacity:.9});
    g.to(d, {y:'+=14', opacity:0, scale:.3, duration:.35, ease:'power1.in', onComplete:()=> d.remove()}); };
  g.timeline({onComplete:()=>{ glob.remove(); drops.slice(k).forEach(d=> d.remove()); }})
    .to(st, {t:1, duration:fly/1000, ease:'power1.in', onUpdate:()=>{ const q = qpt({x:a.x, y:a.y - a.h*.15}, m, b, st.t); g.set(glob, {x:q.x - 11, y:q.y - 11, scale:.6 + .5*st.t, scaleX:1 + .25*Math.sin(st.t*18), rotation:st.t*240}); drip(q, Math.sqrt(st.t)  ); }})
    .add(()=>{
      glob.style.opacity = 0;
      const sp = layer('sfx-glob-splat'); sp.style.background = `radial-gradient(circle, ${L.core} 0, rgba(${L.glow},.85) 35%, rgba(${L.glow},0) 72%)`;
      g.set(sp, {x:b.x, y:b.y, xPercent:-50, yPercent:-50, width:16, height:16, opacity:1});
      g.to(sp, {width:b.w*.9, height:b.w*.75, opacity:0, duration:.42, ease:'power2.out', onComplete:()=> sp.remove()});
      burst(b.x, b.y, -90, L.bit, 10); knock(target, a.y < b.y ? 90 : -90, .7); call(o.onImpact);
    });
}
function chilliHeat(target, o){
  o = o || {}; if(!ready() || !target){ call(o.onDone); return; } ninthCss();
  const g = G(), c = centre(target);
  if(!o.burn){ const f = layer('sfx-chilli', '🌶️'); g.set(f, {x:c.x, y:c.r.top + c.h*.22, xPercent:-50, yPercent:-50, scale:.4, opacity:0, rotation:-20});
    g.timeline({onComplete:()=> f.remove()}).to(f, {scale:1.1, opacity:1, rotation:0, duration:.15, ease:'back.out(3)'})
      .to(f, {scaleX:.8, duration:.07, yoyo:true, repeat:1}).to(f, {scale:.6, duration:.08}).to(f, {scale:.1, opacity:0, duration:.1}); }
  const fl = layer('sfx-chilli-flush'); g.set(fl, {x:c.r.left, y:c.r.top, width:c.w, height:c.h, opacity:0});
  g.timeline({delay:o.burn ? 0 : .35, onComplete:()=>{ fl.remove(); call(o.onDone); }}).to(fl, {opacity:1, duration:.12}).to(fl, {opacity:o.burn ? 0 : .5, duration:.25}).to(fl, {opacity:0, duration:.3});
  const pBatch11 = layers((o.burn ? 3 : 7), 'sfx-chilli-steam'); for(let i = 0; i < (o.burn ? 3 : 7); i++){ const p = pBatch11[i]; g.set(p, {x:c.x - 15 + rnd(-c.w*.3, c.w*.3), y:c.r.top + c.h*.2, scale:.4, opacity:0});
    g.to(p, {opacity:.9, duration:.1, delay:(o.burn ? 0 : .4) + i*.06}); g.to(p, {y:`-=${rnd(26, 48)}`, x:`+=${rnd(-10, 10)}`, scale:rnd(1.4, 2.2), opacity:0, duration:rnd(.6, .9), delay:(o.burn ? .1 : .5) + i*.06, ease:'power1.out', onComplete:()=> p.remove()}); }
  g.fromTo(tileOf(target), {x:0}, {x:2, duration:.05, yoyo:true, repeat:o.burn ? 3 : 7, delay:o.burn ? 0 : .35, clearProps:'transform'});
}
function bloodlustPulse(target, o){
  o = o || {}; if(!ready() || !target){ call(o.onDone); return; }
  if(!document.getElementById('sfx-bloodlust-css')){ const st = document.createElement('style'); st.id = 'sfx-bloodlust-css';
    st.textContent = `.sfx-blood-ring{position:fixed; left:0; top:0; border-radius:14px; border:3px solid rgba(220,30,40,.95); box-shadow:0 0 16px 4px rgba(200,20,30,.7), inset 0 0 14px rgba(200,20,30,.55); pointer-events:none; z-index:60;}
.sfx-blood-flush{position:fixed; left:0; top:0; border-radius:12px; background:radial-gradient(ellipse at 50% 55%, rgba(210,20,30,.55), rgba(140,0,10,.25) 70%, rgba(140,0,10,0)); mix-blend-mode:multiply; pointer-events:none; z-index:59;}`;
    (document.head || document.body).appendChild(st); }
  const g = G(), c = centre(target), beats = o.full ? 1 : 2;
  const fl = layer('sfx-blood-flush'); g.set(fl, {x:c.r.left, y:c.r.top, width:c.w, height:c.h, opacity:0});
  g.timeline({onComplete:()=> fl.remove()}).to(fl, {opacity:1, duration:.1}).to(fl, {opacity:.6, duration:.25}).to(fl, {opacity:0, duration:.35});
  const rBatch = layers(beats, 'sfx-blood-ring'); for(let i = 0; i < beats; i++){ const r = rBatch[i]; g.set(r, {x:c.r.left, y:c.r.top, width:c.w, height:c.h, opacity:0, scale:1});
    g.timeline({delay:i*.28, onComplete:()=>{ r.remove(); if(i === beats - 1) call(o.onDone); }}).to(r, {opacity:1, duration:.06}).to(r, {scale:o.full ? 1.45 : 1.3, opacity:0, duration:.5, ease:'power2.out'}); }
  const t = tileOf(target); for(let i = 0; i < beats; i++) g.fromTo(t, {scale:1}, {scale:1.06, duration:.08, yoyo:true, repeat:1, delay:i*.28, ease:'power2.out', clearProps:'transform'});
}
Object.assign(root.SkillFX, {boltGlob, chilliHeat, bloodlustPulse, BOLT_LOOK});
function w2Css(){
  if(document.getElementById('sfx-w2-css')) return; const st = document.createElement('style'); st.id = 'sfx-w2-css';
  st.textContent = `
.sfx-w2-glyph{font:900 22px 'Baloo 2',system-ui,sans-serif; line-height:1; text-shadow:0 2px 0 rgba(0,0,0,.35);}
.sfx-w2-fang{width:7px; height:16px; border-radius:0 0 50% 50%; background:linear-gradient(180deg,#f6f0ff,#b78bff 70%,#5b2a9a); box-shadow:0 0 6px rgba(160,90,255,.8);}
.sfx-w2-drop{width:6px; height:8px; border-radius:50% 50% 50% 50%/60% 60% 40% 40%; background:radial-gradient(circle at 35% 35%,#e3c6ff,#8a3fd8 60%,#3e1170);}
.sfx-w2-toxring{border-radius:50%; border:3px solid rgba(120,255,60,.9); box-shadow:0 0 14px rgba(80,220,40,.75), inset 0 0 10px rgba(20,60,10,.8);}
.sfx-w2-vine{position:fixed; left:0; top:0; pointer-events:none; z-index:9991; overflow:visible;}
.sfx-w2-gas{width:70px; height:46px; border-radius:50%; background:radial-gradient(ellipse at 50% 55%,rgba(150,220,70,.75),rgba(90,160,40,.45) 55%,rgba(60,120,30,0) 72%); filter:blur(3px);}
.sfx-w2-frost{border-radius:12px; background:radial-gradient(ellipse at 50% 50%,rgba(255,255,255,.95),rgba(170,225,255,.75) 45%,rgba(90,170,255,.2) 75%,rgba(90,170,255,0)); mix-blend-mode:screen;}
.sfx-w2-flake{color:#e6f6ff; font-size:16px; text-shadow:0 0 6px #7cc8ff;}
.sfx-w2-nova{border-radius:50%; border:4px solid rgba(190,120,255,.95); box-shadow:0 0 30px 8px rgba(150,80,255,.7), inset 0 0 26px rgba(220,180,255,.7);}
.sfx-w2-orb{width:14px; height:14px; border-radius:50%; background:radial-gradient(circle,#fff,#c79bff 45%,#6b2fd0 80%); box-shadow:0 0 10px #a46bff;}
.sfx-w2-shard{width:10px; height:16px; clip-path:polygon(50% 0,100% 40%,50% 100%,0 40%); background:linear-gradient(160deg,#f2fbff,#8fd3ff 50%,#6a7cff);}
.sfx-w2-pill{font-size:20px;}
.sfx-w2-jaw{font-size:30px; filter:drop-shadow(0 2px 2px rgba(0,0,0,.5));}
.sfx-w2-ember{width:7px; height:7px; border-radius:50%; background:radial-gradient(circle,#fff6c0,#ff9a2a 55%,#d8380e);}
.sfx-w2-shout{border-radius:50%; border:3px solid rgba(255,214,90,.95); box-shadow:0 0 12px rgba(255,190,60,.6);}
.sfx-w2-plus{font-size:20px; filter:drop-shadow(0 0 6px rgba(90,220,120,.85));}
/* the lasting looks */
.board-card.is-bound .card-tile::after{content:''; position:absolute; inset:-4px; pointer-events:none; z-index:30; mix-blend-mode:normal; opacity:1; animation:none; transform:none; border-radius:inherit; background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 120' preserveAspectRatio='none'%3E%3Cg fill='none' stroke-linecap='round'%3E%3Cpath d='M-4 70 C 20 56, 34 80, 56 64 S 90 50, 104 60' stroke='%23173a0c' stroke-width='9'/%3E%3Cpath d='M-4 70 C 20 56, 34 80, 56 64 S 90 50, 104 60' stroke='%234e9a2a' stroke-width='5'/%3E%3Cpath d='M-4 30 C 18 46, 40 20, 60 36 S 92 48, 104 28' stroke='%23173a0c' stroke-width='8'/%3E%3Cpath d='M-4 30 C 18 46, 40 20, 60 36 S 92 48, 104 28' stroke='%235aa832' stroke-width='4.5'/%3E%3Cpath d='M50 92 C 40 74, 72 70, 74 50 S 66 14, 84 -4' stroke='%23173a0c' stroke-width='7'/%3E%3Cpath d='M50 92 C 40 74, 72 70, 74 50 S 66 14, 84 -4' stroke='%2367b83a' stroke-width='3.8'/%3E%3C/g%3E%3Cg fill='%237cc94a' stroke='%23173a0c' stroke-width='1.2'%3E%3Cellipse cx='30' cy='66' rx='6' ry='3' transform='rotate(-30 30 66)'/%3E%3Cellipse cx='70' cy='58' rx='6' ry='3' transform='rotate(25 70 58)'/%3E%3Cellipse cx='44' cy='30' rx='5.5' ry='2.8' transform='rotate(35 44 30)'/%3E%3Cellipse cx='72' cy='22' rx='5' ry='2.6' transform='rotate(-40 72 22)'/%3E%3C/g%3E%3C/svg%3E") center/100% 100% no-repeat; filter:drop-shadow(0 2px 2px rgba(0,0,0,.55));}
.board-card.is-bound .card-tile{filter:saturate(.8);}
.board-card.is-invisible .card-tile{opacity:.42; filter:saturate(.4) contrast(.9); animation:sfxW2Shimmer 2.4s ease-in-out infinite;}
@keyframes sfxW2Shimmer{0%,100%{opacity:.36;} 50%{opacity:.52;}}
.board-card.is-invincible .card-tile{box-shadow:0 0 0 2px rgba(255,226,120,.95);} /* 2026-12-17 (FXLAYER1): the pulsing glow moved to .fx-under (template) */
@keyframes sfxW2Gold{0%,100%{box-shadow:0 0 12px 3px rgba(255,210,80,.5);} 50%{box-shadow:0 0 20px 6px rgba(255,220,100,.8);}}
.board-card.is-toxic .card-tile{box-shadow:inset 0 0 14px rgba(70,200,30,.65);}
.board-card.is-crystal .card-tile{filter:hue-rotate(170deg) saturate(.6) brightness(1.15); box-shadow:inset 0 0 18px rgba(170,220,255,.9), 0 0 10px rgba(120,190,255,.6);}
.abadge.bound{background:#2e6b28; color:#eaffd8;} .abadge.toxin{background:#1f3a12; color:#b8ff6a;} .abadge.invisible{background:#4a4f63; color:#eef;} .abadge.invincible{background:#a07a10; color:#fff6d0;}
.board-card.empty-slot.w2-hazard{visibility:visible; border-radius:14px; background:radial-gradient(ellipse at 50% 62%, rgba(60,40,24,.55), rgba(60,40,24,.15) 60%, transparent 75%); outline:2px dashed rgba(230,200,150,.45); outline-offset:-6px;}
.board-card.empty-slot.w2-hazard.w2-scorch{background:radial-gradient(ellipse at 50% 70%, rgba(255,120,30,.5), rgba(160,40,10,.3) 55%, transparent 78%); outline-color:rgba(255,150,60,.55); animation:sfxW2Smoulder 1.4s ease-in-out infinite;}
.board-card.empty-slot.w2-hazard .w2-hazard-mark{bottom:auto; top:50%; transform:translate(-50%,-50%); font-size:16px; padding:3px 9px;}
.w2-hazard-mark{position:absolute; left:50%; bottom:8%; transform:translateX(-50%); z-index:6; font:800 13px 'Baloo 2',system-ui,sans-serif; padding:1px 6px; border-radius:999px; white-space:nowrap; pointer-events:auto;
  background:rgba(40,28,18,.82); color:#ffe9c0; box-shadow:0 1px 3px rgba(0,0,0,.4);}
.w2-hazard-mark.scorch{background:rgba(120,30,8,.85); color:#ffd9a0; animation:sfxW2Smoulder 1.4s ease-in-out infinite;}
@keyframes sfxW2Smoulder{0%,100%{box-shadow:0 0 4px rgba(255,120,30,.5);} 50%{box-shadow:0 0 12px rgba(255,140,40,.95);}}
.w2-clouds{position:absolute; inset:0; overflow:hidden; pointer-events:none; z-index:40; border-radius:inherit; mix-blend-mode:multiply;} /* 2026-12-23 (BATTLE2): a faint drift over the cards */
.w2-clouds.is-under{z-index:3; mix-blend-mode:normal;} /* 2026-12-23 (BATTLE2): one blended, blurred cloud layer only */
.w2-clouds i{position:absolute; display:block; border-radius:50%; background:radial-gradient(ellipse at 50% 50%, rgba(30,34,52,.14), rgba(30,34,52,.08) 45%, rgba(30,34,52,0) 70%);
  filter:blur(12px); animation:sfxW2Drift linear infinite; will-change:transform;}
.w2-clouds.is-under i{background:radial-gradient(ellipse at 50% 50%, rgba(30,34,52,.5), rgba(30,34,52,.3) 45%, rgba(30,34,52,0) 70%); filter:none;}
@keyframes sfxW2Drift{from{transform:translateX(-45vw);} to{transform:translateX(145vw);}}
@media (prefers-reduced-motion: reduce){ .w2-clouds i{animation:none;} .board-card.is-invisible .card-tile, .board-card.is-invincible .card-tile, .w2-hazard-mark.scorch{animation:none;} }
`;
  (document.head || document.body).appendChild(st);
}
const w2ready = ()=>{ w2Css(); return !!G() && !reduce(); };
function w2Float(x, y, txt, cls, rise){ const g = G(); const f = layer('sfx-w2-glyph ' + (cls||''), txt); if(!g){ later(()=> f.remove(), 700); return f; }
  g.set(f, {x, y, xPercent:-50, yPercent:-50, opacity:0, scale:.6});
  g.timeline({onComplete:()=> f.remove()}).to(f, {opacity:1, scale:1.1, duration:.14, ease:'back.out(3)'}).to(f, {y:`-=${rise == null ? 26 : rise}`, opacity:0, duration:.55, delay:.25, ease:'power1.in'});
  return f; }
function venomBite(target, o){
  o = o || {}; if(!target || !w2ready()){ call(o.onDone); return; } const g = G(), c = centre(target);
  [-1, 1].forEach(s=>{ const f = layer('sfx-w2-fang'); g.set(f, {x:c.x + s*c.w*.12 - 3, y:c.r.top + c.h*.12, scaleY:.2, opacity:0, rotation:-s*10});
    g.timeline({onComplete:()=> f.remove()}).to(f, {y:`+=${c.h*.18}`, scaleY:1, opacity:1, duration:.12, ease:'power4.in'}).to(f, {opacity:0, duration:.2, delay:.15}); });
  for(let i = 0; i < 4; i++){ const d = layer('sfx-w2-drop'); g.set(d, {x:c.x + rnd(-c.w*.25, c.w*.25), y:c.r.top + c.h*.35, opacity:0});
    g.timeline({delay:.18 + i*.07, onComplete:()=> d.remove()}).to(d, {opacity:1, duration:.06}).to(d, {y:`+=${rnd(c.h*.25, c.h*.45)}`, duration:.5, ease:'power2.in'}, '<').to(d, {opacity:0, duration:.15}); }
  g.fromTo(tileOf(target), {filter:'brightness(1)'}, {filter:'brightness(1.1) sepia(.5) hue-rotate(220deg)', duration:.1, yoyo:true, repeat:1, delay:.12, clearProps:'filter', onComplete:o.onDone});
}
function toxinMark(target, o){
  o = o || {}; if(!target || !w2ready()){ call(o.onDone); return; } const g = G(), c = centre(target);
  const r = layer('sfx-w2-toxring'); g.set(r, {x:c.x, y:c.y, xPercent:-50, yPercent:-50, width:c.w*1.5, height:c.w*1.5, opacity:0});
  g.timeline({onComplete:()=> r.remove()}).to(r, {opacity:1, duration:.1}).to(r, {width:c.w*.5, height:c.w*.5, opacity:0, duration:.5, ease:'power2.in'});
  later(()=> w2Float(c.x, c.y, '☣️', '', 18), 260);
  g.fromTo(tileOf(target), {filter:'brightness(1)'}, {filter:'brightness(.85) sepia(.6) hue-rotate(50deg) saturate(1.8)', duration:.16, yoyo:true, repeat:1, delay:.3, clearProps:'filter', onComplete:o.onDone});
}
function weakenDrain(target, o){
  o = o || {}; if(!target || !w2ready()){ call(o.onDone); return; } const g = G(), c = centre(target);
  const f = layer('sfx-w2-glyph', '⚔️'); g.set(f, {x:c.r.left + c.w*.18, y:c.r.bottom - c.h*.18, xPercent:-50, yPercent:-50, opacity:0, scale:1.3});
  g.timeline({onComplete:()=> f.remove()}).to(f, {opacity:1, duration:.1}).to(f, {rotation:-25, duration:.12}).to(f, {y:'+=26', opacity:0, scale:.7, filter:'grayscale(1)', duration:.45, ease:'power2.in'});
  g.fromTo(tileOf(target), {filter:'brightness(1)'}, {filter:'brightness(.7) saturate(.6)', duration:.18, yoyo:true, repeat:1, clearProps:'filter', onComplete:o.onDone});
}
function wilt(target, o){
  o = o || {}; if(!target || !w2ready()){ call(o.onDone); return; } const g = G(), c = centre(target);
  for(let i = 0; i < 4; i++){ const p = layer('sfx-w2-glyph', i ? '·' : '🥀'); p.style.fontSize = i ? '22px' : '18px'; p.style.color = '#c35a6c';
    g.set(p, {x:c.x + rnd(-c.w*.3, c.w*.3), y:c.r.top + c.h*.2, opacity:0, rotation:rnd(-30, 30)});
    g.timeline({delay:i*.08, onComplete:()=> p.remove()}).to(p, {opacity:1, duration:.08}).to(p, {y:`+=${c.h*.6}`, x:`+=${rnd(-14, 14)}`, rotation:`+=${rnd(-90, 90)}`, duration:.8, ease:'power1.in'}, '<').to(p, {opacity:0, duration:.2}, '-=.2'); }
  g.fromTo(tileOf(target), {scaleY:1, transformOrigin:'50% 100%'}, {scaleY:.95, duration:.18, yoyo:true, repeat:1, clearProps:'transform', onComplete:o.onDone});
}
function bulldozeShove(target, o){
  o = o || {}; if(!target || !w2ready()){ call(o.onDone); return; } const g = G(), c = centre(target), dir = o.fromAbove ? 1 : -1, t = tileOf(target);
  g.timeline({onComplete:()=>{ g.set(t, {clearProps:'transform'}); call(o.onDone); }})
    .to(t, {y:dir*18, rotation:dir*-2, duration:.12, ease:'power3.out'}).to(t, {y:dir*14, duration:.18}).to(t, {y:0, rotation:0, duration:.35, ease:'power2.inOut'});
  const dBatch4 = layers(6, 'sfx-w2-glyph', '•'); for(let i = 0; i < 6; i++){ const d = dBatch4[i]; d.style.color = 'rgba(150,120,90,.85)'; d.style.fontSize = '14px';
    g.set(d, {x:c.x + rnd(-c.w*.4, c.w*.4), y:dir > 0 ? c.r.bottom + 4 : c.r.top - 4, opacity:.9});
    g.to(d, {x:`+=${rnd(-20, 20)}`, y:`+=${dir*rnd(6, 18)}`, opacity:0, scale:1.6, duration:.5, delay:.08, ease:'power2.out', onComplete:()=> d.remove()}); }
}
function vineBind(target, o){
  o = o || {}; if(!target || !w2ready()){ call(o.onDone); return; } const g = G(), c = centre(target);
  const svgNS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(svgNS, 'svg'); svg.setAttribute('class', 'sfx-w2-vine'); svg.setAttribute('width', c.w + 20); svg.setAttribute('height', c.h + 20);
  svg.style.transform = `translate(${c.r.left - 10}px, ${c.r.top - 10}px)`; svg.setAttribute('aria-hidden', 'true');
  const W = c.w + 20, H = c.h + 20, paths = [`M2 ${H*.85} C ${W*.3} ${H*.6}, ${W*.7} ${H*.95}, ${W-2} ${H*.55}`, `M${W-2} ${H*.25} C ${W*.6} ${H*.45}, ${W*.35} ${H*.05}, 2 ${H*.35}`, `M${W*.2} ${H-2} C ${W*.15} ${H*.5}, ${W*.85} ${H*.5}, ${W*.8} 2`];
  paths.forEach((d, i)=>{ const pth = document.createElementNS(svgNS, 'path'); pth.setAttribute('d', d); pth.setAttribute('fill', 'none'); pth.setAttribute('stroke', o.strangle ? '#3f7d1e' : '#4f9a2c'); pth.setAttribute('stroke-width', o.strangle ? '6' : '5'); pth.setAttribute('stroke-linecap', 'round');
    svg.appendChild(pth); const L = pth.getTotalLength ? pth.getTotalLength() : 300; pth.style.strokeDasharray = L; pth.style.strokeDashoffset = L;
    g.to(pth.style, {strokeDashoffset:0, duration:.35, delay:i*.08, ease:'power2.out'}); });
  document.body.appendChild(svg);
  g.to(svg, {opacity:0, duration:.35, delay:.9, onComplete:()=>{ svg.remove(); call(o.onDone); }});
  g.fromTo(tileOf(target), {scale:1}, {scale:.96, duration:.12, yoyo:true, repeat:1, delay:.3, clearProps:'transform'});
}
function squeeze(target, o){
  o = o || {}; if(!target || !w2ready()){ call(o.onDone); return; } const g = G(), t = tileOf(target);
  g.timeline({onComplete:()=>{ g.set(t, {clearProps:'transform'}); call(o.onDone); }}).to(t, {scaleX:.9, duration:.1}).to(t, {scaleX:1, duration:.1}).to(t, {scaleX:.9, duration:.1}).to(t, {scaleX:1, duration:.15});
}
function invincibleBlock(target, o){
  o = o || {}; if(!target || !w2ready()){ call(o.onDone); return; } const c = centre(target);
  ring(c.x, c.y, 'sfx-w2-shout', c.w*1.4, 420); w2Float(c.x, c.r.top + c.h*.3, '🌟', '', 20);
  G().fromTo(tileOf(target), {filter:'brightness(1)'}, {filter:'brightness(1.6) sepia(.4)', duration:.08, yoyo:true, repeat:1, clearProps:'filter', onComplete:o.onDone});
}
function unveil(target, o){
  o = o || {}; if(!target || !w2ready()){ call(o.onDone); return; } const c = centre(target);
  ring(c.x, c.y, 'sfx-heal', c.w*1.2, 380);
  G().fromTo(tileOf(target), {opacity:.3, filter:'blur(2px)'}, {opacity:1, filter:'blur(0px)', duration:.4, clearProps:'opacity,filter', onComplete:o.onDone});
}
function gasCloud(targets, o){
  o = o || {}; const list = (targets||[]).filter(Boolean); if(!list.length || !w2ready()){ call(o.onDone); return; } const g = G();
  list.forEach((el, k)=>{ const c = centre(el); for(let i = 0; i < 3; i++){ const p = layer('sfx-w2-gas'); g.set(p, {x:c.x - 35 + rnd(-c.w*.3, c.w*.3), y:c.r.top - 30, opacity:0, scale:.5});
      g.timeline({delay:k*.08 + i*.1, onComplete:()=> p.remove()}).to(p, {opacity:1, scale:1.2, y:`+=${c.h*.45}`, duration:.5, ease:'power1.out'}).to(p, {opacity:0, scale:1.6, x:`+=${rnd(-20, 20)}`, duration:.6}); }
    g.fromTo(tileOf(el), {filter:'brightness(1)'}, {filter:'brightness(.9) sepia(.5) hue-rotate(50deg)', duration:.2, yoyo:true, repeat:1, delay:.3 + k*.08, clearProps:'filter'}); });
  later(o.onDone, 1100);
}
function absoluteZero(host, targets, o){
  o = o || {}; if(!w2ready()){ call(o.onDone); return; } const g = G(), list = (targets||[]).filter(Boolean);
  if(host){ const hc = centre(host), fl = layer('sfx-w2-frost'); g.set(fl, {x:hc.r.left, y:hc.r.top, width:hc.w, height:hc.h, opacity:0});
    g.timeline({onComplete:()=> fl.remove()}).to(fl, {opacity:.85, duration:.12}).to(fl, {opacity:0, duration:.7}); }
  list.forEach((el, k)=>{ const c = centre(el);
    const fBatch4 = layers(6, 'sfx-w2-flake', '❄'); for(let i = 0; i < 6; i++){ const f = fBatch4[i]; g.set(f, {x:c.x + rnd(-c.w*.4, c.w*.4), y:c.y + rnd(-c.h*.35, c.h*.35), scale:0, rotation:rnd(0, 90)});
      g.timeline({delay:.15 + k*.05 + i*.03, onComplete:()=> f.remove()}).to(f, {scale:1.2, duration:.18, ease:'back.out(3)'}).to(f, {opacity:0, duration:.5, delay:.35}); }
    g.fromTo(tileOf(el), {filter:'brightness(1)'}, {filter:'brightness(1.4) saturate(.3) hue-rotate(180deg)', duration:.2, yoyo:true, repeat:1, delay:.15 + k*.05, clearProps:'filter'}); });
  later(o.onDone, 1100);
}
function trapSet(slotEl, o){
  o = o || {}; if(!slotEl || !w2ready()){ call(o.onDone); return; } const g = G(), c = centre(slotEl), fire = o.kind === 'scorch';
  const f = layer('sfx-w2-jaw', fire ? '🔥' : '🪤'); g.set(f, {x:c.x, y:c.y - 60, xPercent:-50, yPercent:-50, opacity:0, scale:.6});
  g.timeline({onComplete:()=>{ f.remove(); call(o.onDone); }}).to(f, {y:c.y, opacity:1, scale:1, duration:.32, ease:'bounce.out'}).to(f, {opacity:0, duration:.3, delay:.35});
  if(fire) for(let i = 0; i < 6; i++){ const e = layer('sfx-w2-ember'); g.set(e, {x:c.x + rnd(-c.w*.3, c.w*.3), y:c.y + c.h*.2, opacity:0});
    g.timeline({delay:.25 + i*.05, onComplete:()=> e.remove()}).to(e, {opacity:1, duration:.05}).to(e, {y:`-=${rnd(30, 60)}`, opacity:0, duration:.6, ease:'power1.out'}); }
}
function trapSnap(target, o){
  o = o || {}; if(!target || !w2ready()){ call(o.onDone); return; } const g = G(), c = centre(target), fire = o.kind === 'scorch';
  if(fire){ for(let i = 0; i < 9; i++){ const e = layer('sfx-w2-ember'); g.set(e, {x:c.x + rnd(-c.w*.45, c.w*.45), y:c.r.bottom - 6, opacity:0, scale:rnd(.8, 1.6)});
      g.timeline({delay:i*.03, onComplete:()=> e.remove()}).to(e, {opacity:1, duration:.05}).to(e, {y:`-=${rnd(c.h*.4, c.h*.9)}`, opacity:0, duration:.55, ease:'power1.out'}); } }
  else { [-1, 1].forEach(s=>{ const j = layer('sfx-w2-jaw', s < 0 ? '◢' : '◣'); j.style.color = '#8b8f98'; g.set(j, {x:c.x + s*c.w*.6, y:c.r.bottom - c.h*.25, xPercent:-50, yPercent:-50});
      g.timeline({onComplete:()=> j.remove()}).to(j, {x:c.x + s*c.w*.12, duration:.1, ease:'power4.in'}).to(j, {opacity:0, duration:.25, delay:.3}); }); }
  G().fromTo(tileOf(target), {x:0}, {x:3, duration:.04, yoyo:true, repeat:5, delay:.1, clearProps:'transform', onComplete:o.onDone});
}
function nova(src, targets, o){
  o = o || {}; if(!w2ready()){ call(o.onDone); return; } const g = G(), list = (targets||[]).filter(Boolean);
  const c = src ? centre(src) : (list[0] ? centre(list[0]) : null); if(!c){ call(o.onDone); return; }
  const r = layer('sfx-w2-nova'); g.set(r, {x:c.x, y:c.y, xPercent:-50, yPercent:-50, width:20, height:20, opacity:1});
  g.to(r, {width:Math.max(260, c.w*4), height:Math.max(260, c.w*4), opacity:0, duration:.7, ease:'power2.out', onComplete:()=> r.remove()});
  list.forEach((el, k)=>{ const t = centre(el), b = layer('sfx-w2-orb'); g.set(b, {x:c.x - 7, y:c.y - 7});
    g.to(b, {x:t.x - 7, y:t.y - 7, duration:.35, delay:.1 + k*.04, ease:'power2.in', onComplete:()=>{ b.remove(); ring(t.x, t.y, 'sfx-w2-nova', t.w*.9, 300); call(o.onEachImpact, el, k); }}); });
  later(o.onDone, 700);
}
function crystalForm(target, o){
  o = o || {}; if(!target || !w2ready()){ call(o.onDone); return; } const g = G(), c = centre(target);
  const sBatch7 = layers(8, 'sfx-w2-shard'); for(let i = 0; i < 8; i++){ const s = sBatch7[i], a = i/8*Math.PI*2, d = Math.max(c.w, c.h)*.8; g.set(s, {x:c.x + Math.cos(a)*d - 5, y:c.y + Math.sin(a)*d - 8, rotation:a*57.3 + 90, opacity:0});
    g.timeline({delay:i*.03, onComplete:()=> s.remove()}).to(s, {opacity:1, duration:.08}).to(s, {x:c.x - 5, y:c.y - 8, duration:.35, ease:'power2.in'}, '<').to(s, {opacity:0, duration:.1}); }
  later(()=> ring(c.x, c.y, 'sfx-heal', c.w*1.3, 420), 380);
  g.fromTo(tileOf(target), {scale:.8, opacity:.4}, {scale:1, opacity:1, duration:.35, delay:.35, ease:'back.out(2)', clearProps:'transform,opacity', onComplete:o.onDone});
}
function cure(target, o){
  o = o || {}; if(!target || !w2ready()){ call(o.onDone); return; } const g = G(), c = centre(target);
  w2Float(c.x, c.r.top + c.h*.35, '💊', 'sfx-w2-pill', 22);
  const sBatch8 = layers(7, 'sfx-twinkle'); for(let i = 0; i < 7; i++){ const s = sBatch8[i]; g.set(s, {x:c.r.left + rnd(.15, .85)*c.w, y:c.r.top + rnd(.4, .8)*c.h, opacity:0});
    g.timeline({delay:.12 + i*.05, onComplete:()=> s.remove()}).to(s, {opacity:1, duration:.08}).to(s, {y:`-=${rnd(30, 60)}`, duration:.55, ease:'power1.out'}, 0).to(s, {opacity:0, duration:.2}, .4); }
  g.fromTo(tileOf(target), {filter:'brightness(1)'}, {filter:'brightness(1.3) saturate(1.2)', duration:.2, yoyo:true, repeat:1, delay:.15, clearProps:'filter', onComplete:o.onDone});
}
function tauntCall(target, attacker, o){
  o = o || {}; if(!target || !w2ready()){ call(o.onDone); return; } const c = centre(target);
  ring(c.x, c.y, 'sfx-w2-shout', c.w*1.3, 380); later(()=> ring(c.x, c.y, 'sfx-w2-shout', c.w*1.7, 420), 140);
  w2Float(c.x, c.r.top + c.h*.2, '📢', '', 22);
  if(attacker){ const a = centre(attacker); G().fromTo(tileOf(attacker), {rotation:0}, {rotation:(c.x > a.x ? 4 : -4), duration:.12, yoyo:true, repeat:1, clearProps:'transform'}); }
  later(o.onDone, 600);
}
function cloudShadowLayer(host, on, cls){
  if(!host) return; w2Css(); let lay = host.querySelector(':scope > .' + cls.replace(' ', '.') + (cls.includes(' ') ? '' : ':not(.is-under)'));
  if(on === false){ if(lay) lay.remove(); return; } if(lay) return lay;
  lay = document.createElement('div'); lay.className = cls; lay.setAttribute('aria-hidden', 'true');
  const C = [[-.05, .9, .62, 58], [.22, 1.15, .7, 74], [.48, .8, .5, 66], [.7, 1.3, .8, 86], [.05, .7, .45, 92]];
  C.forEach(([top, w, h, dur], i)=>{ const b = document.createElement('i'); b.style.cssText = `top:${(top*100).toFixed(0)}%; left:0; width:${(w*36).toFixed(1)}vw; height:${(h*40).toFixed(1)}%; animation-duration:${dur}s; animation-delay:${-(dur*(i*.23 + .1)).toFixed(1)}s;`; lay.appendChild(b); });
  host.insertBefore(lay, host.firstChild); return lay;
}
function cloudShadows(host, on){ cloudShadowLayer(host, on, 'w2-clouds is-under'); return cloudShadowLayer(host, on, 'w2-clouds'); }
function healPlus(target, o){
  o = o || {}; if(!target || !w2ready()){ call(o.onDone); return; } const g = G(), c = centre(target);
  const k = o.speed > 0 ? 1/o.speed : 1;
  for(let i = 0; i < 4; i++){ const p = layer('sfx-w2-plus', GREEN_PLUS)  ; g.set(p, {x:c.r.left + c.w*rnd(.2, .8), y:c.r.top + c.h*rnd(.45, .8), xPercent:-50, yPercent:-50, opacity:0, scale:.5});
    g.timeline({delay:i*.09*k, onComplete:()=> p.remove()}).to(p, {opacity:1, scale:1, duration:.14*k, ease:'back.out(3)'}).to(p, {y:`-=${rnd(30, 50)}`, opacity:0, duration:.55*k, ease:'power1.in'}); }
  later(o.onDone, Math.round(700*k));
}
root.SkillFX.GREEN_PLUS = GREEN_PLUS;
function poisonPop(target, n, o){
  o = o || {}; n = Math.max(0, n|0); const g = G(), t = tileOf(target); const shown = Math.min(6, n);
  const done = ()=>{ for(let i = 0; i < n; i++) call(o.onEach, i, i === n - 1); };
  if(!g || !t || !n || reduce()){ done(); return; }
  const b = t.querySelector('.abadge.poison'), br = (b || t).getBoundingClientRect();
  let cs = null; try{ cs = b ? getComputedStyle(b) : null; }catch(e){}
  const x0 = b ? br.left + br.width*.3 : br.left + br.width*.2, y0 = b ? br.top + br.height/2 : br.bottom - 14;
  for(let i = 0; i < shown; i++) later(()=>{
    const c = layer('sfx-poisonpop', '☠');
    const bh = Math.max(10, Math.min(26, b ? br.height : 14));
    c.style.cssText += `; display:flex; align-items:center; justify-content:center; line-height:1; font-weight:800; padding:0 2px; height:${bh.toFixed(1)}px; min-width:${bh.toFixed(1)}px; border-radius:${(bh*.32).toFixed(1)}px;
      font-size:${(bh*.72).toFixed(1)}px; color:${cs ? cs.color : '#d8dde2'}; background:${cs && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' ? cs.backgroundColor : 'rgba(120,128,136,.92)'};
      box-shadow:0 1px 2px rgba(0,0,0,.45); z-index:9992;`;
    const side = i % 2 ? 1 : -1, hx = side*rnd(10, 22), hy = -rnd(18, 30);
    g.set(c, {x:x0, y:y0, xPercent:-50, yPercent:-50, scale:.9, opacity:1});
    g.timeline({onComplete:()=> c.remove()})
      .to(c, {x:x0 + hx*.6, y:y0 + hy, rotation:side*rnd(12, 30), scale:1.15, duration:.22, ease:'power2.out'})
      .to(c, {x:x0 + hx, y:y0 + hy*.35, rotation:side*rnd(40, 70), scale:.8, opacity:0, duration:.38, ease:'power1.in'});
    if(i === shown - 1){ for(let k = i; k < n; k++) call(o.onEach, k, k === n - 1); } else call(o.onEach, i, false);
  }, i*110);
}
root.SkillFX.poisonPop = poisonPop;
Object.assign(root.SkillFX, {w2Css, venomBite, toxinMark, weakenDrain, wilt, bulldozeShove, vineBind, squeeze, invincibleBlock, unveil, gasCloud, absoluteZero, trapSet, trapSnap, nova, crystalForm, cure, tauntCall, cloudShadows, healPlus});
function w17Css(){
  if(document.getElementById('sfx-w17-css')) return; const st = document.createElement('style'); st.id = 'sfx-w17-css';
  st.textContent = `
.sfx-ring.sfx-ring-catch{border:3px solid rgba(255,233,168,.95); box-shadow:0 0 10px rgba(255,214,120,.7);}
.sfx-ring.sfx-water17{border:3px solid rgba(140,210,255,.85); box-shadow:0 0 10px rgba(80,170,255,.5), inset 0 0 6px rgba(210,240,255,.6); transform:scaleY(.38);}
.sfx-crest17 svg{display:block; width:100%; height:100%; overflow:visible; filter:drop-shadow(0 2px 3px rgba(10,50,110,.35));}
.sfx-foam17{width:7px; height:7px; border-radius:50%; background:radial-gradient(circle at 40% 40%, #fff, rgba(225,246,255,.85) 55%, rgba(200,236,255,0) 72%);}
.sfx-drop17{width:6px; height:9px; border-radius:50% 50% 50% 50% / 62% 62% 38% 38%; background:radial-gradient(circle at 40% 60%, #f2fbff, #69c2f4 55%, #2273bf);}
`;
  (document.head || document.body).appendChild(st);
}
let CREST17 = 0;
function crest17SVG(){ const id = 'sfxcr' + (++CREST17);
  return `<svg viewBox="0 0 100 50" preserveAspectRatio="none"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ecfbff"/><stop offset=".18" stop-color="#93dcff"/><stop offset=".58" stop-color="#2e95da"/><stop offset="1" stop-color="#1d5ea6" stop-opacity=".15"/></linearGradient></defs>`
    + `<path d="M0,50 C12,46 24,34 40,22 C54,12 68,5 80,7 C91,9 99,17 94,26 C90,20 82,19 77,25 C72,32 75,43 86,50 Z" fill="url(#${id})"/>`
    + `<path d="M30,30 C44,18 60,8 78,7 C90,8 98,16 94,25" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" opacity=".92"/>`
    + `<path d="M12,44 C22,39 30,33 38,27" fill="none" stroke="#e2f7ff" stroke-width="1.6" stroke-linecap="round" opacity=".7"/></svg>`; }
function foam17(x, y, dir){ const g = G(); if(!g) return; const f = layer('sfx-foam17'); const s = rnd(.6, 1.3);
  g.set(f, {x:x + rnd(-4, 4), y:y + rnd(-3, 3), xPercent:-50, yPercent:-50, scale:s, opacity:.9});
  g.to(f, {x:`+=${-dir*rnd(8, 18)}`, y:`+=${rnd(2, 8)}`, scale:s*.3, opacity:0, duration:rnd(.35, .6), ease:'power1.out', onComplete:()=> f.remove()}); }
function spray17(x, y, dir, n){ const g = G(); if(!g) return;
  const dBatch5 = layers((n || 9), 'sfx-drop17'); for(let i = 0; i < (n || 9); i++){ const d = dBatch5[i], a = rnd(25, 80) * Math.PI/180, v = rnd(22, 52), vx = dir*Math.abs(Math.cos(a))*v*.8 + rnd(-6, 6);
    g.set(d, {x, y, xPercent:-50, yPercent:-50, opacity:1, rotation:dir*rnd(10, 40)});
    g.to(d, {keyframes:[{x:`+=${vx*.6}`, y:`+=${-Math.abs(Math.sin(a))*v}`, duration:.24, ease:'power2.out'}, {x:`+=${vx*.4}`, y:`+=${v*.9}`, opacity:0, duration:.3, ease:'power2.in'}], onComplete:()=> d.remove()}); } }
function bob17(el, amp, dir, spd, sc){ const g = G(), t = tileOf(el); if(!g || !t || g.isTweening(t)) return; spd = spd || 1; sc = sc || 1;
  g.timeline().to(t, {y:-amp/sc, rotation:dir*1.5, duration:.2/spd, ease:'sine.out'}).to(t, {y:0, rotation:0, duration:.42/spd, ease:'elastic.out(1, .55)', clearProps:'transform'}); }
function waveRide(el, o){
  o = o || {}; const g = G(), t = tileOf(el);
  if(!g || !el || !t || !o.from || reduce()){ call(o.onDone); return; }
  w17Css();
  const sc = o.scale > 0 ? o.scale : 1, F = o.from, fc = {x:F.left + F.width/2, y:F.top + F.height/2}, W = F.width, H = F.height;
  const spd = Math.max(.6, Math.min(3, o.speed || 1)), dur = .76/spd;
  const live = ()=>{ const r = el.getBoundingClientRect(); return {x:r.left + r.width/2, y:r.top + r.height/2}; };
  const L0 = live(), dir = o.dir === 'left' ? -1 : o.dir === 'right' ? 1 : (L0.x >= fc.x ? 1 : -1);
  g.killTweensOf(t); g.set(t, {x:(fc.x - L0.x)/sc, y:(fc.y - L0.y)/sc, rotation:0});
  const cr = layer('sfx-crest17', crest17SVG());
  g.set(cr, {x:fc.x - dir*W*.32, y:fc.y + H*.5 + 4, width:W*1.45, height:H*.62, xPercent:-50, yPercent:-100, scaleX:dir, scaleY:.3, opacity:0, transformOrigin:'50% 100%'});
  later(()=> cr.remove(), Math.round((dur + 1.2)*1000));
  ring(fc.x, fc.y + H*.48, 'sfx-water17', W*1.15, 420);
  const ease = g.parseEase('sine.inOut'), s = {p:0}; let lastFoam = -1e9;
  const pos = p=>{ const Lc = live(), e = ease(p); return {Lc, x:fc.x + (Lc.x - fc.x)*e, y:fc.y + (Lc.y - fc.y)*e}; };
  const tl = g.timeline({onComplete:()=>{ g.set(t, {clearProps:'transform'}); call(o.onDone); }});
  tl.to(cr, {opacity:1, scaleY:1, duration:.16/spd, ease:'power2.out'}, 0)
    .to(s, {p:1, duration:dur, ease:'none', onUpdate:()=>{
      const p = s.p, q = pos(p), lift = Math.sin(Math.PI*p)*H*.2;
      g.set(t, {x:(q.x - q.Lc.x)/sc, y:(q.y - q.Lc.y - lift)/sc, rotation:dir*6*Math.sin(Math.PI*p)});
      g.set(cr, {x:q.x - dir*W*(.32 - .27*p), y:q.y + H*.5 + 4 - lift*.25});
      const ms = p*dur*1000; if(ms - lastFoam > 55 && p < .9){ lastFoam = ms; foam17(q.x - dir*W*.62, q.y + H*.44, dir); } }}, 0)
    .to(cr, {x:`+=${dir*W*.75}`, scaleY:.22, opacity:0, duration:.34/spd, ease:'power1.in'}, dur)
    .add(()=>{ const q = live(); spray17(q.x + dir*W*.35, q.y + H*.32, dir); ring(q.x, q.y + H*.48, 'sfx-water17', W*1.3, 480); }, dur*.92)
    .to(t, {y:3/sc, rotation:-dir*1.2, duration:.12/spd, ease:'power2.out'}, dur)
    .to(t, {y:0, rotation:0, duration:.38/spd, ease:'elastic.out(1, .5)'}, dur + .12/spd)
    .add(()=> cr.remove(), dur + .42/spd);
  (o.touch || []).forEach(n=>{ if(n && n !== el) later(()=> bob17(n, H*.05, -dir, spd, sc), dur*450); });
}
function waveBob(el, o){
  o = o || {}; const g = G(), t = tileOf(el);
  if(!g || !el || !t || reduce()){ call(o.onDone); return; }
  w17Css();
  const sc = o.scale > 0 ? o.scale : 1, c = centre(el), W = c.w, H = c.h, spd = Math.max(.6, Math.min(3, o.speed || 1)), dur = .95/spd, dir = o.dir === 'left' ? -1 : 1;
  const x0 = c.x - dir*W*1.35, x1 = c.x + dir*W*1.35, cr = layer('sfx-crest17', crest17SVG());
  g.set(cr, {x:x0, y:c.r.bottom + 4, width:W*1.3, height:H*.5, xPercent:-50, yPercent:-100, scaleX:dir, scaleY:.35, opacity:0, transformOrigin:'50% 100%'});
  later(()=> cr.remove(), Math.round((dur + 1)*1000));
  g.timeline({onComplete:()=> cr.remove()})
    .to(cr, {opacity:1, scaleY:1, duration:.15/spd, ease:'power2.out'}, 0)
    .to(cr, {x:x1, duration:dur, ease:'none'}, 0)
    .to(cr, {opacity:0, scaleY:.3, duration:.24/spd, ease:'power1.in'}, dur - .2/spd);
  g.killTweensOf(t);
  g.timeline({onComplete:()=> call(o.onDone)})
    .to(t, {y:-H*.13/sc, rotation:dir*2.5, duration:dur*.4, ease:'sine.out'}, dur*.24)
    .to(t, {y:2/sc, rotation:-dir, duration:dur*.3, ease:'sine.inOut'})
    .to(t, {y:0, rotation:0, duration:.32/spd, ease:'elastic.out(1, .5)', clearProps:'transform'});
  later(()=>{ spray17(c.x + dir*W*.2, c.r.bottom - H*.18, dir, 6); ring(c.x, c.r.bottom - 6, 'sfx-water17', W*1.1, 420); }, dur*480);
  (o.touch || []).forEach(n=>{ if(!n || n === el) return; const k = Math.max(0, Math.min(1, (centre(n).x - x0) / (x1 - x0))); later(()=> bob17(n, H*.05, dir, spd, sc), k*dur*1000); });
}
function tideSway(cards, o){
  o = o || {}; const g = G(), list = (cards || []).filter(Boolean); if(!g || !list.length || reduce()) return;
  const ebb = o.kind === 'ebb', spd = Math.max(.6, Math.min(3, o.speed || 1)), big = o.high ? 1.35 : 1, ys = list.map(el=> centre(el).y);
  const y0 = Math.min(...ys), span = Math.max(1, Math.max(...ys) - y0), sc = o.scale > 0 ? o.scale : 1;
  list.forEach((el, i)=>{ const t = tileOf(el); if(!t || g.isTweening(t) || g.isTweening(el)) return;
    const f = (ys[i] - y0)/span, delay = (ebb ? f : 1 - f)*.5/spd + rnd(0, .06);
    const fl = el.classList.contains('is-floating'), fly = el.classList.contains('is-flying');
    const amp = (fl ? 4 : fly ? .8 : 1.6)*big/sc, rot = (i % 2 ? 1 : -1)*(fl ? 1.3 : fly ? .3 : .7)*big, s = ebb ? -.6 : 1;
    g.to(t, {keyframes:[{y:-amp*s, rotation:rot, x:rot*.8/sc, duration:.42/spd, ease:'sine.out'}, {y:amp*.35*s, rotation:-rot*.6, x:-rot*.5/sc, duration:.46/spd, ease:'sine.inOut'},
      {y:0, rotation:0, x:0, duration:.5/spd, ease:'sine.inOut'}], delay, clearProps:'transform'}); });
}
Object.assign(root.SkillFX, {waveRide, waveBob, tideSway});
function bloomFail(el, o){
  o = o || {}; const g = G(), t = tileOf(el); if(!t){ later(o.onDone, 0); return; }
  if(!g || reduce()){ later(o.onDone, 0); return; }
  const spd = Math.max(.6, Math.min(3, o.speed || 1)), c = centre(t), r = c.r, ghosts = [];
  [-1, 1].forEach(dir=>{ const w = layer('sfx-bloomfail'); const k = t.cloneNode(true);
    Object.assign(w.style, {position:'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', pointerEvents:'none', zIndex:60, opacity:0});
    Object.assign(k.style, {width:'100%', height:'100%', margin:0, transform:'none'}); w.appendChild(k); ghosts.push({w, dir}); });
  const out = r.width * .32;
  ghosts.forEach(({w, dir})=>{
    g.timeline({onComplete:()=> w.remove()})
      .to(w, {opacity:.75, x:dir * out * .55, duration:.32/spd, ease:'power2.out'}, 0)
      .to(w, {filter:'sepia(1) saturate(4) hue-rotate(-38deg) brightness(.95)', duration:.22/spd, ease:'none'}, .14/spd)
      .to(w, {x:dir * out * .62, rotation:dir * 2, duration:.18/spd, ease:'sine.inOut', yoyo:true, repeat:1}, .32/spd)
      .to(w, {x:0, rotation:0, opacity:0, duration:.26/spd, ease:'power2.in'}, .68/spd); });
  later(()=>{ g.fromTo(t, {scale:1}, {scale:1.08, duration:.16/spd, yoyo:true, repeat:1, ease:'sine.out', clearProps:'transform'}); }, 900/spd);
  later(o.onDone, 960/spd);
}
Object.assign(root.SkillFX, {bloomFail});
const F10_KF = (x, y, s, op, more)=> Object.assign({transform:`translate(${x}px, ${y}px) scale(${s})`, opacity:op}, more || {});
function f10Run(el, o, ms, build){
  o = o || {}; if(!el || el.isConnected === false || !el.getBoundingClientRect) return 0;
  const r = o.rect || el.getBoundingClientRect(); if(!(r.width > 0 && r.height > 0)) return 0;
  const sp = Number(o.speed) || 1, calm = !!o.calm || sp >= 4 || reduce(), spd = Math.max(.6, Math.min(3, sp)), T = calm ? (sp >= 4 ? 380 : 700) : Math.round(ms / spd);
  let host = o.host;
  if(!host){ host = document.createElement('div'); host.className = 'fx-float-host'; host.setAttribute('aria-hidden', 'true');
    host.style.cssText = `position:fixed; left:${r.left}px; top:${r.top}px; width:${r.width}px; height:${r.height}px; pointer-events:none; z-index:70;`;
    document.body.appendChild(host); setTimeout(()=> host.remove(), T + 150); }
  const add = (cls, css, frames, a)=>{ a = a || {}; if(calm && !a.still) return null;
    const i = document.createElement('i'); i.className = 'fx10 fx10-' + cls; if(css) i.style.cssText = css; if(a.text) i.textContent = a.text; host.appendChild(i);
    if(i.animate) i.animate(calm ? [{opacity:0}, {opacity:a.peak || .85, offset:.3}, {opacity:0}] : frames,
      {duration: calm ? T : Math.round((a.ms || ms) / spd), delay: calm ? 0 : Math.round((a.delay || 0) / spd), easing: a.ease || 'ease-out', fill:'forwards'});
    return i; };
  build(add, r.width, r.height, r);
  if(o.onDone) later(o.onDone, T);
  return T;
}
function snowBury(el, o){ return f10Run(el, o, 1050, (add, W, H)=>{
  const mw = W*.96, mh = H*.34;
  add('snowcap', `left:${(W - mw)/2}px; top:${-mh*.3}px; width:${mw}px; height:${mh}px;`, [{transform:`translateY(${-H*.55}px) scale(1, .8)`, opacity:0},
    {transform:'translateY(0) scale(1.06, .78)', opacity:1, offset:.2}, {transform:'translateY(0) scale(.97, 1.06)', opacity:1, offset:.3}, {transform:'translateY(0) scale(1, 1)', opacity:1, offset:.4},
    {transform:`translateY(${mh*.12}px) scale(1, .9)`, opacity:.9, offset:.78}, {transform:`translateY(${mh*.25}px) scale(1, .7)`, opacity:0}], {still:true, peak:.9});
  [-1, 1].forEach(s=> [0, 1].forEach(k=> add('powder', `left:${W/2 + s*mw*(.3 + k*.12) - 9}px; top:${mh*.2 - 9 + k*6}px;`,
    [F10_KF(0, 0, .4, 0), F10_KF(s*(14 + k*10), -6 - k*8, 1.2, .9, {offset:.3}), F10_KF(s*(26 + k*16), -2 - k*10, 1.9, 0)], {ms:620, delay:200 + k*40})));
  for(let i = 0; i < 3; i++) add('clump', `left:${W*(.22 + i*.28) - 6}px; top:${mh*.45}px;`, [F10_KF(0, 0, .8, 0), F10_KF(0, 0, 1, 1, {offset:.15}),
    F10_KF((i - 1)*3, H*.45, 1, 1, {offset:.7}), F10_KF((i - 1)*5, H*.78, .7, 0)], {ms:620, delay:280 + i*70, ease:'ease-in'});
}); }
function igniteFlare(el, o){ return f10Run(el, o, 950, (add, W, H)=>{
  add('heatrim', '', [{opacity:0}, {opacity:.95, offset:.3}, {opacity:.55, offset:.6}, {opacity:0}], {still:true, ms:900, peak:.75});
  add('spark', `left:${W/2 - 7}px; top:${H - 12}px;`, [F10_KF(0, -H*.25, .4, 0), F10_KF(0, 0, 1.3, 1, {offset:.25, easing:'ease-in'}), F10_KF(0, 0, .2, 0)], {ms:380});
  for(let i = 0; i < 5; i++){ const k = i - 2, h = 1 - Math.abs(k)*.18;
    add('flame', `left:${W/2 + k*W*.18 - 9}px; top:${H - 30}px;`, [{transform:'translateY(6px) scale(.5, .1)', opacity:0}, {transform:`translateY(0) scale(${h}, ${h*1.25})`, opacity:1, offset:.35},
      {transform:`translateY(-4px) scale(${h*.9}, ${h*1.05})`, opacity:.95, offset:.6}, {transform:'translateY(-10px) scale(.4, .5)', opacity:0}], {ms:620, delay:140 + Math.abs(k)*70}); }
}); }
function burnLick(el, o){ return f10Run(el, o, 850, (add, W, H)=>{
  add('soot', '', [{opacity:0}, {opacity:.85, offset:.25}, {opacity:.5, offset:.6}, {opacity:0}], {still:true, ms:820, peak:.6});
  [.22, .5, .78].forEach((f, i)=> add('flame', `left:${W*f - 7}px; top:${H - 24}px; width:14px; height:24px;`, [{transform:'scale(.4, .2)', opacity:0}, {transform:'scale(1, 1.15)', opacity:1, offset:.3},
    {transform:'scale(.8, .7)', opacity:.9, offset:.5}, {transform:'scale(1, 1.2)', opacity:.9, offset:.7}, {transform:'translateY(-6px) scale(.3, .4)', opacity:0}], {ms:560, delay:i*80}));
  for(let i = 0; i < 4; i++) add('ember', `left:${W*(.2 + i*.2)}px; top:${H - 14}px;`, [F10_KF(0, 0, 1, 0), F10_KF(i % 2 ? 5 : -5, -H*.25, 1, 1, {offset:.35}), F10_KF(i % 2 ? -4 : 8, -H*.6, .5, 0)], {ms:700, delay:120 + i*60});
}); }
function spentPuff(el, o){ o = o || {}; const chip = o.chipRect ? null : o.chip || (el && el.querySelector ? el.querySelector('.badges') : null), cr = o.chipRect || (chip && chip.getBoundingClientRect ? chip.getBoundingClientRect() : null);
  return f10Run(el, o, 800, (add, W, H, r)=>{ let cx = W/2, cy = H - 8; if(cr && cr.width > 0){ cx = cr.left + cr.width/2 - r.left; cy = cr.top + cr.height/2 - r.top; }
    add('spentring', `left:${cx - 18}px; top:${cy - 18}px;`, [F10_KF(0, 0, .4, 1), F10_KF(0, 0, 1, 1, {offset:.3}), F10_KF(0, 0, 1.7, 0)], {still:true, ms:520, peak:.9});
    for(let i = 0; i < 4; i++){ const d = i - 1.5; add('smoke', `left:${cx - 12 + d*8}px; top:${cy - 12}px;`, [F10_KF(0, 0, .4, 0), F10_KF(d*5, -14, 1, .9, {offset:.35}), F10_KF(d*10, -36 - (i % 2)*8, 1.9, 0)], {ms:700, delay:140 + i*50}); }
  }); }
function broodDrop(token, o){ o = o || {}; const m = o.fromRect || (o.from && o.from.getBoundingClientRect ? o.from.getBoundingClientRect() : null);
  return f10Run(token, o, 1000, (add, W, H, r)=>{
    const cx = W/2, cy = H*.42; let dx = 0, dy = -H*.9; if(m && m.width > 0){ dx = m.left + m.width/2 - (r.left + cx); dy = m.top + m.height*.35 - (r.top + cy); }
    const L = Math.max(20, Math.hypot(dx, dy)), ang = (Math.atan2(-dy, -dx)*57.2958).toFixed(1), land = .42;
    add('silk', `left:${cx + dx}px; top:${cy + dy}px; width:${L}px; rotate:${ang}deg;`, [{transform:'scaleX(0)', opacity:.9}, {transform:'scaleX(1)', opacity:.9, offset:.25}, {transform:'scaleX(1)', opacity:.8, offset:.7}, {transform:'scaleX(1)', opacity:0}], {ms:1000, ease:'linear'});
    add('sac', `left:${cx - 9}px; top:${cy - 11}px;`, [F10_KF(dx, dy, .6, 0), F10_KF(dx*.85, dy*.85, .8, 1, {offset:.1}), F10_KF(0, 0, 1, 1, {offset:land, easing:'ease-in'}), {transform:'translate(-2px, 0) rotate(-12deg)', opacity:1, offset:land + .08},
      {transform:'translate(2px, 0) rotate(12deg)', opacity:1, offset:land + .16}, {transform:'translate(0, 0) scale(1.15, .9)', opacity:1, offset:land + .22}, {transform:'translate(0, 0) scale(1.2)', opacity:0, offset:land + .24}, {transform:'translate(0, 0) scale(1.2)', opacity:0}], {still:true, ms:1000, peak:.9});
    [-1, 1].forEach(s=> add('half' + (s > 0 ? ' r' : ''), `left:${cx - 9 + (s > 0 ? 9 : 0)}px; top:${cy - 11}px;`, [{transform:'translate(0, 0) rotate(0deg)', opacity:0}, {transform:'translate(0, 0) rotate(0deg)', opacity:0, offset:.64},
      {transform:'translate(0, 0) rotate(0deg)', opacity:1, offset:.66}, {transform:`translate(${s*16}px, ${H*.3}px) rotate(${s*80}deg)`, opacity:0}], {ms:1000, ease:'ease-in'}));
    [-1, 1].forEach(s=> add('babe', `left:${cx - 3}px; top:${cy - 2}px;`, [F10_KF(0, 0, .5, 0), F10_KF(0, 0, .5, 0, {offset:.66}), F10_KF(s*W*.18, H*.12, 1, 1, {offset:.84}), F10_KF(s*W*.32, H*.2, 1, 0)], {ms:1000}));
  }); }
function confuseSpin(el, o){ return f10Run(el, o, 1100, (add, W, H)=>{
  const rx = W*.48, ry = H*.09, cy = H*.04, G = ['?', '♪', '?', '♫', '?'];
  add('mixring', `left:${W/2 - rx}px; top:${cy - ry}px; width:${rx*2}px; height:${ry*2}px;`, [{transform:'rotate(0deg) scale(.6)', opacity:0}, {transform:'rotate(-120deg) scale(1)', opacity:.8, offset:.3}, {transform:'rotate(-300deg) scale(1.1)', opacity:0}], {still:true, ms:1000, peak:.7});
  G.forEach((g, i)=>{ const kf = [], way = i % 2 ? -1 : 1;
    for(let s = 0; s <= 6; s++){ const a = (i/G.length + way*s/6*.85)*Math.PI*2; kf.push({transform:`translate(${(W/2 - 8 + Math.cos(a)*rx).toFixed(1)}px, ${(cy - 11 + Math.sin(a)*ry).toFixed(1)}px) rotate(${way*s*30}deg) scale(${(.85 + .25*Math.sin(a)).toFixed(2)})`, opacity: s === 0 || s === 6 ? 0 : 1}); }
    add('glyph', '', kf, {text:g, ms:1000, delay:i*25, ease:'linear'}); });
}); }
function carrionFeed(el, o){ o = o || {}; const fr = o.fromRect || (o.from && o.from.getBoundingClientRect ? o.from.getBoundingClientRect() : null);
  return f10Run(el, o, 1000, (add, W, H, r)=>{ let sx = W/2, sy = H + 30; if(fr && fr.width > 0){ sx = fr.left + fr.width/2 - r.left; sy = fr.top + fr.height/2 - r.top; }
    for(let i = 0; i < 4; i++){ const ox = (i - 1.5)*10, mx = (sx + W/2)/2 + (i % 2 ? 24 : -24), my = Math.min(sy, H/2) - 30 - i*6;
      add('wisp', '', [{transform:`translate(${sx + ox - 11}px, ${sy - 11}px) scale(.5)`, opacity:0}, {transform:`translate(${mx - 11}px, ${my - 11}px) scale(1)`, opacity:.9, offset:.45},
        {transform:`translate(${W/2 + ox*.3 - 11}px, ${H*.45 - 11}px) scale(.4)`, opacity:0}], {ms:800, delay:i*60, ease:'ease-in-out'}); }
    add('feedrim', '', [{opacity:0}, {opacity:0, offset:.5}, {opacity:.9, offset:.7}, {opacity:0}], {still:true, peak:.8});
  }); }
function deliveryCrate(el, o){ return f10Run(el, o, 760, (add, W, H)=>{
  const s = Math.min(W, H)*.34, x = W/2 - s/2, y = H*.3, drop = {offset:.3, easing:'cubic-bezier(.5,0,.9,.6)'};
  add('crate', `left:${x}px; top:${y}px; width:${s}px; height:${s*.8}px;`, [F10_KF(0, -H*.6, 1, 0), F10_KF(0, 0, 1, 1, drop), {transform:`translate(0, ${s*.06}px) scale(1.08, .88)`, opacity:1, offset:.38},
    F10_KF(0, -s*.12, 1, 1, {offset:.5}), F10_KF(0, 0, 1, 1, {offset:.6}), F10_KF(0, 0, 1, 1, {offset:.82}), F10_KF(0, s*.1, .9, 0)], {still:true, peak:.9});
  add('lid', `left:${x - s*.06}px; top:${y - s*.14}px; width:${s*1.12}px; height:${s*.2}px;`, [F10_KF(0, -H*.6, 1, 0), F10_KF(0, 0, 1, 1, drop), F10_KF(0, 0, 1, 1, {offset:.6}),
    {transform:`translate(${s*.5}px, ${-s*.9}px) rotate(70deg)`, opacity:1, offset:.78}, {transform:`translate(${s*.8}px, ${-s*.4}px) rotate(140deg)`, opacity:0}], {ease:'linear'});
  for(let i = 0; i < 3; i++) add('straw', `left:${W/2 - 5 + (i - 1)*s*.25}px; top:${y}px;`, [F10_KF(0, 0, .6, 0), F10_KF(0, 0, .6, 0, {offset:.58}), F10_KF((i - 1)*14, -s*.6, 1, 1, {offset:.78}), F10_KF((i - 1)*20, -s*.3, .8, 0)]);
}); }
function skitterDash(el, o){ return f10Run(el, o, 800, (add, W, H)=>{
  [0, 1, 2].forEach(k=> add('dash', `left:${-W*.1}px; top:${H*(.42 + k*.15)}px; width:${W*.55}px;`, [{transform:'translateX(0) scaleX(.3)', opacity:0}, {transform:`translateX(${W*.4}px) scaleX(1)`, opacity:.95, offset:.4},
    {transform:`translateX(${W*.9}px) scaleX(.4)`, opacity:0}], {ms:460, delay:60 + k*80, ease:'ease-in', still:!k, peak:.8}));
  for(let i = 0; i < 5; i++) add('print', `left:${W*(.06 + i*.19)}px; top:${H*.78 + (i % 2 ? -8 : 4)}px; rotate:${i % 2 ? 70 : 110}deg;`,
    [F10_KF(0, 0, .3, 0), F10_KF(0, 0, 1.1, 1, {offset:.2}), F10_KF(0, 0, 1, .85, {offset:.6}), F10_KF(0, 0, .9, 0)], {ms:540, delay:i*60});
}); }
function playDead(el, o){ return f10Run(el, o, 1150, (add, W, H)=>{
  add('hush', '', [{opacity:0}, {opacity:.75, offset:.2}, {opacity:.6, offset:.75}, {opacity:0}], {still:true, ms:1100, peak:.55});
  [-1, 1].forEach(s=> add('xeye', `left:${W/2 + s*W*.17 - 10}px; top:${H*.3}px;`, [F10_KF(0, 0, .2, 0), F10_KF(0, 0, 1.25, 1, {offset:.2}), F10_KF(0, 0, 1, 1, {offset:.3}), F10_KF(0, 0, 1, 1, {offset:.8}), F10_KF(0, 0, .6, 0)], {text:'✕', ms:1050, delay:80}));
  add('ghost', `left:${W/2 - 14}px; top:${H*.32}px;`, [F10_KF(0, 10, .5, 0), F10_KF(0, -H*.32, 1, .9, {offset:.35}), F10_KF(-6, -H*.36, 1, .9, {offset:.5}), F10_KF(6, -H*.36, 1, .9, {offset:.62}), F10_KF(0, 4, .6, 0)], {ms:1080, delay:60, ease:'ease-in-out'});
}); }
Object.assign(root.SkillFX, {snowBury, igniteFlare, burnLick, spentPuff, broodDrop, confuseSpin, carrionFeed, deliveryCrate, skitterDash, playDead});
})(typeof window !== 'undefined' ? window : globalThis);
(function(root){
'use strict';
if(typeof document === 'undefined') return;
const G = ()=> (typeof gsap !== 'undefined' ? gsap : null);
const reduce = ()=> !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const tileOf = el=> (el && el.classList && el.classList.contains('card-tile')) ? el : ((el && el.querySelector && el.querySelector('.card-tile')) || el);
const call = (fn, ...a)=>{ if(fn) try{ fn(...a); }catch(e){} };
const later = (fn, ms)=>{ const run = ()=> call(fn); const g = G(); if(g) g.delayedCall(Math.max(0, ms|0)/1000, run); else setTimeout(run, Math.max(0, ms|0)); };
const clamp = (v, a, b)=> v < a ? a : v > b ? b : v;
const dprOf = ()=> Math.min(2.5, window.devicePixelRatio || 1);
function hashSeed(s){ s = String(s == null ? 'bramble' : s); let h = 2166136261; for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed){ let a = hashSeed(seed); return ()=>{ a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const gauss = r=> (r() + r() + r() - 1.5) * 1.15;
const seedOf = t=> (t && t.dataset && (t.dataset.pfxSeed || t.dataset.uid || t.dataset.defid)) || 'card';
function noise2(r, cells){
  const v = new Float32Array(cells*cells); for(let i = 0; i < v.length; i++) v[i] = r();
  const s = t=> t*t*(3 - 2*t), m = i=> ((i % cells) + cells) % cells;
  return (x, y)=>{ x *= cells; y *= cells; const xf = Math.floor(x), yf = Math.floor(y), fx = s(x - xf), fy = s(y - yf);
    const i0 = m(xf), j0 = m(yf), i1 = m(xf + 1), j1 = m(yf + 1);
    const a = v[j0*cells + i0], b = v[j0*cells + i1], c = v[j1*cells + i0], d = v[j1*cells + i1];
    return a + (b - a)*fx + (c - a)*fy + (a - b - c + d)*fx*fy; };
}
const CSS = `
.pfx-cracks{position:absolute; inset:0; width:100%; height:100%; z-index:2; pointer-events:none; border-radius:inherit;}
.pfx-rim{position:absolute; inset:0; width:100%; height:100%; z-index:2; pointer-events:none;}
.pfx-fixed{position:fixed; left:0; top:0; pointer-events:none; z-index:9990; will-change:transform;}
.pfx-chip{box-shadow:inset 0 0 0 1px rgba(0,0,0,.2);}
.pfx-dust{width:26px; height:26px; border-radius:50%; background:radial-gradient(circle, rgba(196,178,148,.85), rgba(196,178,148,0) 70%); filter:blur(1px);}
.pfx-grit{width:3px; height:3px; border-radius:1px; background:#6b5a46;}
.pfx-flash{border-radius:50%; background:radial-gradient(circle, rgba(255,255,250,.95), rgba(255,240,200,.5) 30%, rgba(255,220,160,0) 70%);}
.pfx-fracture{overflow:visible;} .pfx-fracture path{fill:none; stroke:#fffbe8; stroke-width:1.6; stroke-linejoin:round; filter:drop-shadow(0 0 3px rgba(255,236,170,.95));}
.pfx-shard{margin:0 !important; backface-visibility:visible;}
/* Cards of old: aged paper, foxing and stains (multiply), wear, creases and fading (normal), a soft warm sheen. */
.card-tile.holo-old .ico{filter:sepia(.62) saturate(.68) contrast(.9) brightness(1.04);}
.card-tile.holo-old{border-color:rgba(122,92,52,.7) !important;}
.card-tile.holo-old .costbadge, .card-tile.holo-old .waitbadge, .card-tile.holo-old .badges, .card-tile.holo-old .atk, .card-tile.holo-old .hp{filter:sepia(.4) saturate(.75);}
.card-tile.holo-old > .pfx-old{position:absolute; inset:0; border-radius:inherit; pointer-events:none; z-index:2; background:var(--pfx-stain) center/100% 100% no-repeat; mix-blend-mode:multiply;}
.card-tile.holo-old > .pfx-old::before{content:''; position:absolute; inset:0; border-radius:inherit; opacity:.38;
  background:radial-gradient(circle, rgba(92,58,26,.55) 0 .55px, transparent 1px) 0 0/3px 3px, radial-gradient(circle, rgba(30,70,110,.35) 0 .5px, transparent .9px) 1px 1.5px/3px 3px;}
.card-tile.holo-old > .pfx-old-wear{position:absolute; inset:0; border-radius:inherit; pointer-events:none; z-index:2; background:var(--pfx-wear) center/100% 100% no-repeat;}
.card-tile.holo-old .holo-layer{background-image:radial-gradient(ellipse 70% 55% at var(--hx) var(--hy), rgba(255,236,196,.7), rgba(255,236,196,0) 70%), linear-gradient(115deg, rgba(255,250,230,0) 35%, rgba(255,246,220,.45) 48%, rgba(255,250,230,0) 60%);
  background-size:100% 100%, 300% 300%; background-position:center, var(--hbx) var(--hby); mix-blend-mode:soft-light; opacity:.55; filter:none; -webkit-mask-image:none; mask-image:none;}
.card-tile.holo-old .holo-glare{z-index:8; background:radial-gradient(circle at var(--hx) var(--hy), rgba(255,244,214,.35) 0%, rgba(255,244,214,.08) 25%, transparent 50%);}
.pfx-lantern{position:absolute; inset:0; z-index:20; pointer-events:none; border-radius:inherit; background:rgba(8,6,16,.84);
  -webkit-mask-image:radial-gradient(circle calc(var(--lr) * 1px) at calc(var(--lx) * 1px) calc(var(--ly) * 1px), transparent 0, rgba(0,0,0,.25) 40%, rgba(0,0,0,.7) 75%, #000 100%);
          mask-image:radial-gradient(circle calc(var(--lr) * 1px) at calc(var(--lx) * 1px) calc(var(--ly) * 1px), transparent 0, rgba(0,0,0,.25) 40%, rgba(0,0,0,.7) 75%, #000 100%);}
.pfx-lantern-glow{position:absolute; inset:0; z-index:19; pointer-events:none; border-radius:inherit; mix-blend-mode:screen;
  background:radial-gradient(circle calc(var(--lr) * .9px) at calc(var(--lx) * 1px) calc(var(--ly) * 1px), rgba(255,190,90,.38), rgba(255,150,60,.12) 50%, rgba(255,140,60,0) 100%);}
.pfx-lantern-flame{position:absolute; left:0; top:0; z-index:21; pointer-events:none; width:14px; height:20px; margin:-14px 0 0 -7px; border-radius:50% 50% 45% 45% / 65% 65% 35% 35%;
  background:radial-gradient(ellipse at 50% 75%, #fff6c8 0, #ffc04a 40%, #f0661c 70%, rgba(200,60,10,0) 82%); filter:blur(.4px) drop-shadow(0 0 8px rgba(255,170,60,.95));}
.pfx-forge-glow{position:absolute; inset:0; border-radius:inherit; pointer-events:none; z-index:8; mix-blend-mode:screen; opacity:0;
  background:radial-gradient(ellipse at 50% 60%, rgba(255,220,140,.95), rgba(255,110,30,.7) 45%, rgba(170,20,0,.35) 80%);}
.pfx-forge-cool{background:radial-gradient(ellipse at 50% 60%, rgba(200,235,255,.8), rgba(90,160,255,.5) 50%, rgba(40,80,200,.3) 85%);}
.pfx-forge-flash{position:absolute; inset:-10%; border-radius:50%; pointer-events:none; z-index:9; opacity:0; background:radial-gradient(circle, rgba(255,255,240,.95), rgba(255,220,150,0) 65%);}
.pfx-forge-shine{position:absolute; inset:0; border-radius:inherit; overflow:hidden; pointer-events:none; z-index:9;}
.pfx-forge-shine i{position:absolute; top:-30%; bottom:-30%; width:34%; left:-50%; transform:skewX(-20deg); background:linear-gradient(90deg, transparent, rgba(255,246,200,.9), transparent);}
.pfx-forge-fx{position:absolute; left:0; top:0; width:0; height:0; z-index:10; pointer-events:none; overflow:visible;}
.pfx-spark{position:absolute; width:4px; height:4px; margin:-2px; border-radius:50%; background:#fff4b0; box-shadow:0 0 6px 2px rgba(255,170,50,.95); opacity:0;}
.pfx-steam{position:absolute; width:34px; height:34px; margin:-17px; border-radius:50%; background:radial-gradient(circle, rgba(236,240,246,.85), rgba(236,240,246,0) 70%); filter:blur(2px); opacity:0;}
.pfx-hammer{position:absolute; font-size:30px; line-height:1; opacity:0; transform-origin:85% 85%; filter:drop-shadow(0 3px 2px rgba(0,0,0,.5));}
@media (prefers-reduced-motion: reduce){ .pfx-lantern-flame{filter:none;} }
`;
function css(){
  if(document.getElementById('procfx-css')) return;
  const s = document.createElement('style'); s.id = 'procfx-css'; s.textContent = CSS; (document.head || document.documentElement).appendChild(s);
}
css();
const fixed = (cls)=>{ const e = document.createElement('div'); e.className = 'pfx-fixed ' + cls; e.setAttribute('aria-hidden', 'true'); document.body.appendChild(e);
  try{ Object.defineProperty(e, 'offsetParent', {value: document.body, configurable: true}); }catch(err){}
  return e; };
const STAGE_IMPACTS = [null, {x:.3, y:.22}, {x:.72, y:.5}, {x:.42, y:.74}];
function genStage(seed, k, from, asp){
  const r = rng(seed + ':crack:' + k);
  const base = from || STAGE_IMPACTS[k];
  const ix = clamp(from ? base.x : base.x + (r() - .5)*.22, .04, .96), iy = clamp(from ? base.y : base.y + (r() - .5)*.18, .04, .96)*asp;
  const lines = [], chips = [];
  const budget = {n:4 + k*2};
  function mine(x, y, ang, width, depth, s0, steps){
    const pts = [{x, y, w:width}]; let a = ang, turn = 0; const step = .04 + r()*.02; const kids = [];
    for(let i = 0; i < steps; i++){
      turn = turn*.5 + gauss(r)*.1;
      let kink = 0; if(r() < .3) kink = (r() < .5 ? -1 : 1)*(.3 + r()*.55);
      a += turn + kink; a += (ang - a)*.18;
      const len = step*(.5 + r()*1.1);
      x += Math.cos(a)*len; y += Math.sin(a)*len; width *= .9 - r()*.04;
      pts.push({x, y, w:width});
      if(width > 1.6 && depth === 0 && r() < .08) chips.push(chipAt(x, y, a, width));
      if(x < -.03 || x > 1.03 || y < -.03 || y > asp + .03 || width < .3) break;
      if(depth < 2 && budget.n > 0 && i > 0 && r() < (depth ? .07 : .16)){ budget.n--;
        kids.push({i, x, y, a:a + (r() < .5 ? -1 : 1)*(.45 + r()*.6), w:width*(.5 + r()*.18)}); }
    }
    const L = {pts, depth, s:s0, e:0, stage:k}; lines.push(L);
    const len = pts.length; L.e = s0 + (1 - s0)*Math.min(1, .35 + len/36);
    kids.forEach(c=> mine(c.x, c.y, c.a, c.w, depth + 1, L.s + (L.e - L.s)*(c.i/len), Math.round(3 + r()*6)));
  }
  function chipAt(x, y, a, w){ const n = 4 + (r()*3|0), rad = (.006 + r()*.01)*w/1.6, pts = [];
    const cx = x + Math.cos(a + Math.PI/2)*rad*(r() < .5 ? -1 : 1), cy = y + Math.sin(a + Math.PI/2)*rad;
    for(let j = 0; j < n; j++){ const t = j/n*Math.PI*2; pts.push({x:cx + Math.cos(t)*rad*(.6 + r()*.8), y:cy + Math.sin(t)*rad*(.6 + r()*.8)}); }
    return {pts, s:0, stage:k}; }
  const mains = [0, 2, 2, 3][k] + (r() < .3 ? 1 : 0);
  const a0 = r()*Math.PI*2;
  for(let m = 0; m < mains; m++){
    const ang = a0 + m*(Math.PI*2/mains) + (r() - .5)*.9;
    mine(ix, iy, ang, 2.2 + r()*1 + k*.2, 0, m*.06, Math.round(7 + r()*8));
  }
  let crater = null;
  if(k >= 2 || from){ const n = 9, rr = .03 + k*.008, pts = []; for(let j = 0; j < n; j++){ const t = j/n*Math.PI*2; pts.push({x:ix + Math.cos(t)*rr*(.55 + r()*.6), y:iy + Math.sin(t)*rr*(.55 + r()*.6)}); }
    crater = {pts, x:ix, y:iy, r:rr, stage:k}; }
  return {lines, chips, crater, impact:{x:ix, y:iy/asp}};
}
function crackState(t){
  let st = t.__pfxCracks;
  if(!st){ st = t.__pfxCracks = {seed:null, built:0, lines:[], chips:[], craters:[], froms:{}, grow:1, growStage:0, tw:null, cv:null, ro:null, asp:1.25}; }
  if(!st.cv || st.cv.parentNode !== t){
    const cv = document.createElement('canvas'); cv.className = 'pfx-cracks'; cv.setAttribute('aria-hidden', 'true'); t.appendChild(cv); st.cv = cv;
    if(st.ro) st.ro.disconnect();
    if(typeof ResizeObserver !== 'undefined'){ st.ro = new ResizeObserver(()=> drawCracks(t)); st.ro.observe(t); }
  }
  return st;
}
function drawCracks(t){
  const st = t.__pfxCracks; if(!st || !st.cv) return;
  const W = t.clientWidth, H = t.clientHeight; if(!W || !H) return;
  const dpr = dprOf(), cv = st.cv;
  if(cv.width !== Math.round(W*dpr) || cv.height !== Math.round(H*dpr)){ cv.width = Math.round(W*dpr); cv.height = Math.round(H*dpr); }
  const ctx = cv.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const asp = st.asp, X = x=> x*W, Y = y=> y/asp*H, k = W/110;
  const prog = L=> L.stage === st.growStage ? clamp((st.grow - L.s)/Math.max(.001, L.e - L.s), 0, 1) : 1;
  st.craters.forEach(c=>{ const p = c.stage === st.growStage ? clamp(st.grow*3, 0, 1) : 1; if(!p) return;
    ctx.save(); ctx.globalAlpha = p; ctx.beginPath(); c.pts.forEach((q, i)=> i ? ctx.lineTo(X(q.x), Y(q.y)) : ctx.moveTo(X(q.x), Y(q.y))); ctx.closePath();
    const gr = ctx.createRadialGradient(X(c.x) - 1, Y(c.y) - 1, 0, X(c.x), Y(c.y), c.r*W*1.1); gr.addColorStop(0, 'rgba(14,8,4,.92)'); gr.addColorStop(.6, 'rgba(46,30,16,.75)'); gr.addColorStop(1, 'rgba(90,64,40,.35)');
    ctx.fillStyle = gr; ctx.fill();
    ctx.lineWidth = 1.1*k; ctx.strokeStyle = 'rgba(255,238,206,.5)'; ctx.translate(.8, 1); ctx.stroke(); ctx.translate(-1.6, -2); ctx.strokeStyle = 'rgba(20,12,6,.6)'; ctx.stroke(); ctx.restore(); });
  const strokeLine = (L, f, dx, dy, wMul, wAdd, colour)=>{
    const P = L.pts; if(P.length < 2 || f <= 0) return;
    let total = 0; for(let i = 1; i < P.length; i++) total += Math.hypot(X(P[i].x) - X(P[i-1].x), Y(P[i].y) - Y(P[i-1].y));
    let left = total*f; ctx.strokeStyle = colour; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for(let i = 1; i < P.length && left > 0; i++){
      const ax = X(P[i-1].x), ay = Y(P[i-1].y); let bx = X(P[i].x), by = Y(P[i].y); const seg = Math.hypot(bx - ax, by - ay);
      if(seg > left){ const u = left/seg; bx = ax + (bx - ax)*u; by = ay + (by - ay)*u; }
      left -= seg;
      ctx.lineWidth = Math.max(.35, (P[i].w*wMul + wAdd)*k);
      ctx.beginPath(); ctx.moveTo(ax + dx, ay + dy); ctx.lineTo(bx + dx, by + dy); ctx.stroke();
    }
  };
  const ls = st.lines;
  ls.forEach(L=> strokeLine(L, prog(L), -.4*k, -.4*k, 2.6, .8, 'rgba(20,12,6,.2)'));
  ls.forEach(L=> strokeLine(L, prog(L), .55*k, .8*k, .5, .3, 'rgba(255,238,210,.42)'));
  ls.forEach(L=> strokeLine(L, prog(L), 0, 0, 1, 0, 'rgba(26,15,7,.94)'));
  ls.forEach(L=> strokeLine(L, prog(L), -.25*k, -.3*k, .42, 0, 'rgba(0,0,0,.85)'));
  st.chips.forEach(c=>{ const p = c.stage === st.growStage ? (st.grow > .25 ? 1 : 0) : 1; if(!p) return;
    ctx.beginPath(); c.pts.forEach((q, i)=> i ? ctx.lineTo(X(q.x), Y(q.y)) : ctx.moveTo(X(q.x), Y(q.y))); ctx.closePath();
    ctx.fillStyle = 'rgba(52,34,18,.55)'; ctx.fill(); ctx.lineWidth = .7*k; ctx.strokeStyle = 'rgba(255,236,200,.4)'; ctx.stroke(); });
}
function cracks(el, o){
  o = o || {}; const t = tileOf(el); if(!t || !t.appendChild) return null;
  const st = crackState(t); bgImage(t);
  const seed = o.seed != null ? String(o.seed) : (st.seed || seedOf(t));
  if(st.seed !== seed){ st.seed = seed; st.lines = []; st.chips = []; st.craters = []; st.built = 0; st.froms = {}; }
  const W = t.clientWidth, H = t.clientHeight; if(!st.built && W && H) st.asp = H/W;
  const stage = clamp(o.stage == null ? st.built + 1 : o.stage|0, 0, 3);
  if(stage < st.built){
    st.lines = st.lines.filter(L=> L.stage <= stage); st.chips = st.chips.filter(c=> c.stage <= stage); st.craters = st.craters.filter(c=> c.stage <= stage);
    st.built = stage; st.grow = 1; drawCracks(t); return st;
  }
  if(stage === st.built){ drawCracks(t); return st; }
  let impact = null;
  for(let k = st.built + 1; k <= stage; k++){
    if(o.from && k === stage) st.froms[k] = {x:+o.from.x, y:+o.from.y};
    const gen = genStage(seed, k, st.froms[k], st.asp);
    st.lines.push(...gen.lines); st.chips.push(...gen.chips); if(gen.crater) st.craters.push(gen.crater); impact = gen.impact;
  }
  st.built = stage;
  const g = G();
  if(st.tw){ st.tw.kill(); st.tw = null; }
  if(o.grow && g && !reduce()){
    st.growStage = stage; st.grow = 0; const proxy = {p:0};
    st.tw = g.to(proxy, {p:1, duration:o.duration || .55, ease:'power3.out', onUpdate:()=>{ st.grow = proxy.p; drawCracks(t); }, onComplete:()=>{ st.tw = null; st.grow = 1; drawCracks(t); }});
    if(o.jolt !== false) jolt(t, impact, stage);
  } else { st.grow = 1; drawCracks(t); }
  return st;
}
function jolt(t, imp, stage){
  const g = G(); if(!g) return; const r = t.getBoundingClientRect(); if(!r.width) return;
  const ix = r.left + (imp ? imp.x : .5)*r.width, iy = r.top + (imp ? imp.y : .5)*r.height;
  const dx = ((imp ? imp.x : .5) - .5)*-6;
  g.timeline().to(t, {x:dx, y:-2, rotation:dx*.4, duration:.05, ease:'power2.out'}).to(t, {x:0, y:0, rotation:0, duration:.4, ease:'elastic.out(1, .4)', clearProps:'x,y,rotation'});
  for(let i = 0; i < 4 + stage*3; i++){ const p = fixed('pfx-grit'); const s = .6 + Math.random();
    g.set(p, {x:ix + (Math.random() - .5)*14, y:iy + (Math.random() - .5)*8, scale:s, rotation:Math.random()*90});
    g.to(p, {x:`+=${(Math.random() - .5)*30}`, y:`+=${30 + Math.random()*50}`, rotation:`+=${Math.random()*300}`, opacity:0, duration:.55 + Math.random()*.35, ease:'power2.in', onComplete:()=> p.remove()}); }
  for(let i = 0; i < 2; i++){ const d = fixed('pfx-dust'); g.set(d, {x:ix - 13, y:iy - 13, scale:.4, opacity:.9});
    g.to(d, {x:`+=${(i ? 1 : -1)*(8 + Math.random()*10)}`, y:'+=10', scale:1.7, opacity:0, duration:.7, ease:'power2.out', onComplete:()=> d.remove()}); }
}
function clearCracks(el){
  const t = tileOf(el); const st = t && t.__pfxCracks; if(!st) return;
  if(st.tw) st.tw.kill(); if(st.ro) st.ro.disconnect(); if(st.cv) st.cv.remove(); delete t.__pfxCracks;
}
function castleDamage(el, frac, o){
  o = o || {}; const stage = frac <= .15 ? 3 : frac <= .33 ? 2 : frac <= .66 ? 1 : 0;
  const t = tileOf(el); const st = t && t.__pfxCracks; const prev = st && st.cv && st.cv.parentNode === t ? st.built : 0;
  if(stage === 0 && !prev) return null;
  return cracks(el, Object.assign({}, o, {stage, grow:o.grow !== false && stage > prev}));
}
const STONE = ['#8d7e69', '#7a6b58', '#a39581', '#6c5f50', '#968670', '#b3a58f'];
function sampleColours(t, cols, rows){
  try{
    const c = document.createElement('canvas'); c.width = cols; c.height = rows; const x = c.getContext('2d', {willReadFrequently:true});
    const img = t.querySelector('.ico img'); const bg = bgImage(t);
    x.fillStyle = '#7d6a54'; x.fillRect(0, 0, cols, rows);
    if(bg && bg.complete && bg.naturalWidth){ const s = Math.max(cols/bg.naturalWidth, rows/bg.naturalHeight); x.drawImage(bg, (cols - bg.naturalWidth*s)/2, (rows - bg.naturalHeight*s)/2, bg.naturalWidth*s, bg.naturalHeight*s); }
    if(img && img.complete && img.naturalWidth){
      const s = Math.max(cols/img.naturalWidth, rows/img.naturalHeight), w = img.naturalWidth*s, h = img.naturalHeight*s;
      x.drawImage(img, (cols - w)/2, (rows - h)/2, w, h);
    } else {
      const ico = t.querySelector('.ico'); const txt = ico ? ico.textContent.trim() : '';
      if(txt){ x.font = `${Math.round(rows*.62)}px serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, cols/2, rows*.44); }
    }
    const d = x.getImageData(0, 0, cols, rows).data; const out = [];
    for(let i = 0; i < cols*rows; i++){ const a = d[i*4 + 3]; out.push(a > 100 ? [d[i*4], d[i*4 + 1], d[i*4 + 2]] : null); }
    return out;
  }catch(e){ return null; }
}
const BG = new Map();
function bgImage(t){
  try{ const m = /url\(["']?([^"')]+)["']?\)[^,]*$/.exec(getComputedStyle(t).backgroundImage || ''); if(!m) return null;
    let im = BG.get(m[1]); if(!im){ im = new Image(); im.src = m[1]; BG.set(m[1], im); if(BG.size > 12) BG.delete(BG.keys().next().value); } return im; }catch(e){ return null; }
}
const shade = (c, f)=> `rgb(${clamp(c[0]*f, 0, 255)|0},${clamp(c[1]*f, 0, 255)|0},${clamp(c[2]*f, 0, 255)|0})`;
const hex = h=> [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
function crumble(el, o){
  o = o || {}; const t = tileOf(el); const g = G();
  if(!t || !t.getBoundingClientRect){ call(o.onDone); return null; }
  const restore = ()=>{ t.style.removeProperty('-webkit-mask-image'); t.style.removeProperty('mask-image'); ['-webkit-mask-size', 'mask-size', '-webkit-mask-repeat', 'mask-repeat'].forEach(p=> t.style.removeProperty(p));
    t.querySelectorAll(':scope > .pfx-rim').forEach(n=> n.remove()); if(g){ g.set(t.querySelectorAll('.costbadge, .waitbadge, .badges, .levelbadge'), {clearProps:'transform,opacity'}); g.set(t, {clearProps:'opacity,visibility,x,y,rotation'}); g.fromTo(t, {opacity:0}, {opacity:1, duration:.35}); } else { t.style.opacity = ''; t.style.visibility = ''; } };
  const finish = ()=>{ t.style.visibility = 'hidden'; call(o.onDone); if(o.restore) later(restore, typeof o.restore === 'number' ? o.restore : 900); };
  if(!g || reduce()){ if(g) g.to(t, {opacity:0, duration:.25, onComplete:finish}); else finish(); return null; }
  const r = rng((o.seed != null ? o.seed : seedOf(t)) + ':crumble');
  const rect = t.getBoundingClientRect(), W = t.clientWidth || rect.width, H = t.clientHeight || rect.height; if(!W || !H){ finish(); return null; }
  const sx = rect.width/W, sy = rect.height/H;
  const cs = o.cell || clamp(Math.round(W/13), 5, 14), cols = Math.ceil(W/cs), rows = Math.ceil(H/cs), N = cols*rows;
  const VX = new Float32Array((cols + 1)*(rows + 1)), VY = new Float32Array(VX.length);
  for(let j = 0; j <= rows; j++) for(let i = 0; i <= cols; i++){ const v = j*(cols + 1) + i;
    VX[v] = Math.min(W, i*cs + ((i > 0 && i < cols) ? (r() - .5)*cs*.7 : 0)); VY[v] = Math.min(H, j*cs + ((j > 0 && j < rows) ? (r() - .5)*cs*.7 : 0)); }
  const quad = c=>{ const i = c % cols, j = (c/cols)|0, a = j*(cols + 1) + i; return [a, a + 1, a + cols + 2, a + cols + 1].map(v=> [VX[v], VY[v]]); };
  const wgt = new Float32Array(N); const st = t.__pfxCracks;
  if(st && st.lines) st.lines.forEach(L=> L.pts.forEach(p=>{ const i = clamp((p.x*W/cs)|0, 0, cols - 1), j = clamp((p.y/st.asp*H/cs)|0, 0, rows - 1); wgt[j*cols + i] += p.w*.5; }));
  const alive = new Uint8Array(N).fill(1);
  const from = o.from || (st && st.lines.length ? null : {x:.5, y:0});
  if(from){ const i = clamp((from.x*cols)|0, 0, cols - 1), j = clamp((from.y*rows)|0, 0, rows - 1); alive[j*cols + i] = 0; }
  else { let best = -1, bi = 0; for(let c = 0; c < N; c++) if(wgt[c] > best){ best = wgt[c]; bi = c; } alive[bi] = 0; }
  const colours = sampleColours(t, cols, rows);
  const mk = document.createElement('canvas'); const ms = 1; mk.width = Math.ceil(W*ms); mk.height = Math.ceil(H*ms); const mx = mk.getContext('2d');
  const rim = document.createElement('canvas'); rim.className = 'pfx-rim'; rim.setAttribute('aria-hidden', 'true'); const dpr = dprOf(); rim.width = Math.round(W*dpr); rim.height = Math.round(H*dpr); t.appendChild(rim);
  const rx = rim.getContext('2d'); rx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ['-webkit-mask-size', 'mask-size'].forEach(p=> t.style.setProperty(p, '100% 100%')); ['-webkit-mask-repeat', 'mask-repeat'].forEach(p=> t.style.setProperty(p, 'no-repeat'));
  const at = (i, j)=> (i < 0 || j < 0 || i >= cols || j >= rows) ? -1 : alive[j*cols + i];
  function paint(){
    mx.clearRect(0, 0, mk.width, mk.height); mx.fillStyle = '#000'; mx.beginPath();
    for(let c = 0; c < N; c++) if(alive[c]){ const q = quad(c); mx.moveTo(q[0][0]*ms, q[0][1]*ms); for(let k = 1; k < 4; k++) mx.lineTo(q[k][0]*ms, q[k][1]*ms); mx.closePath(); }
    mx.fill(); const url = `url(${mk.toDataURL()})`; t.style.setProperty('-webkit-mask-image', url); t.style.setProperty('mask-image', url);
    rx.clearRect(0, 0, W, H); rx.lineCap = 'round';
    for(let c = 0; c < N; c++){ if(!alive[c]) continue; const i = c % cols, j = (c/cols)|0, q = quad(c);
      const sides = [[at(i, j - 1), q[0], q[1], 1], [at(i + 1, j), q[1], q[2], 0], [at(i, j + 1), q[2], q[3], 0], [at(i - 1, j), q[3], q[0], 1]];
      sides.forEach(([n, a, b, lit])=>{ if(n !== 0) return;
        rx.strokeStyle = 'rgba(24,14,6,.85)'; rx.lineWidth = 2.4; rx.beginPath(); rx.moveTo(a[0], a[1]); rx.lineTo(b[0], b[1]); rx.stroke();
        if(lit){ rx.strokeStyle = 'rgba(255,238,206,.6)'; rx.lineWidth = 1; rx.beginPath(); rx.moveTo(a[0] + .5, a[1] + 1.2); rx.lineTo(b[0] + .5, b[1] + 1.2); rx.stroke(); } }); }
  }
  const duration = o.duration || 2.2, steps = Math.max(10, Math.round(duration*18)), budget = {n:o.chips || 150};
  const floor = rect.bottom + 4;
  const fromX = rect.left + (from ? from.x : .5)*rect.width;
  function chip(c){
    const q = quad(c); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; q.forEach(([x, y])=>{ x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });
    const w = x1 - x0, h = y1 - y0, col = (colours && colours[c]) || hex(STONE[(r()*STONE.length)|0]);
    const p = fixed('pfx-chip'); p.style.width = w*sx + 'px'; p.style.height = h*sy + 'px';
    p.style.clipPath = 'polygon(' + q.map(([x, y])=> `${((x - x0)/w*100).toFixed(1)}% ${((y - y0)/h*100).toFixed(1)}%`).join(',') + ')';
    p.style.background = `linear-gradient(135deg, ${shade(col, 1.12)}, ${shade(col, .92)} 55%, ${shade(col, .62)})`;
    const px = rect.left + x0*sx, py = rect.top + y0*sy, cx = px + w*sx/2;
    const fall = Math.max(8, floor - py - h*sy*.5 + (r() - .3)*14), T = clamp(Math.sqrt(fall/900), .22, .75);
    const dx = (cx - fromX)*(.25 + r()*.35) + (r() - .5)*30, spin = (r() - .5)*540;
    g.set(p, {x:px, y:py, transformOrigin:'50% 50%'});
    g.timeline({onComplete:()=> p.remove()})
      .to(p, {x:`+=${dx}`, duration:T + .3, ease:'power1.out'}, 0)
      .to(p, {y:`+=${fall}`, duration:T, ease:'power2.in'}, 0)
      .to(p, {rotation:spin, duration:T + .3, ease:'power1.out'}, 0)
      .to(p, {y:`-=${4 + r()*10}`, duration:.12, ease:'power1.out'}, T)
      .to(p, {y:`+=${4 + r()*10}`, duration:.12, ease:'power1.in'}, T + .12)
      .to(p, {opacity:0, duration:.4, ease:'power1.in'}, T + .45);
  }
  function dust(x, y){ const d = fixed('pfx-dust'); g.set(d, {x:x - 13, y:y - 13, scale:.5, opacity:.85});
    g.to(d, {x:`+=${(r() - .5)*40}`, y:`-=${4 + r()*14}`, scale:2 + r()*1.4, opacity:0, duration:.8 + r()*.4, ease:'power2.out', onComplete:()=> d.remove()}); }
  let step = 0;
  function tick(){
    step++; const target = Math.round(N*Math.pow(Math.min(1, step/steps), 1.7)); let gone = 0; for(let c = 0; c < N; c++) if(!alive[c]) gone++;
    const cand = [];
    for(let c = 0; c < N; c++){ if(!alive[c]) continue; const i = c % cols, j = (c/cols)|0; let d = 0;
      for(let dj = -1; dj <= 1; dj++) for(let di = -1; di <= 1; di++){ if(!di && !dj) continue; const n = at(i + di, j + dj); if(n === 0) d++; else if(n === -1) d += .15; }
      if(d < 1 && step < steps) continue;
      const unsupported = at(i, j + 1) === 0 ? 2.5 : 0;
      cand.push([c, (d + unsupported + Math.min(3, wgt[c]))*(.35 + r())]); }
    cand.sort((x, y)=> y[1] - x[1]);
    const kill = cand.slice(0, Math.max(step >= steps ? cand.length : 0, target - gone)).map(x=> x[0]);
    const total = alive.reduce((a, b)=> a + b, 0); const keepRatio = budget.n > 0 ? Math.min(1, budget.n/Math.max(1, total)*2.2) : 0;
    let sx0 = 0, sy0 = 0;
    kill.forEach(c=>{ alive[c] = 0; if(r() < keepRatio && budget.n-- > 0) chip(c); sx0 += c % cols; sy0 += (c/cols)|0; });
    if(kill.length && r() < .55){ dust(rect.left + (sx0/kill.length + .5)*cs*sx, rect.top + (sy0/kill.length + .5)*cs*sy); }
    paint();
    if(!alive.some(Boolean)){ rim.remove(); g.ticker.remove(drive); for(let k = 0; k < 6; k++) dust(rect.left + rect.width*k/5, floor - 8); call(o.onSettle); later(finish, 700); }
  }
  let acc = 0; const dt = duration/steps;
  function drive(time, delta){ acc += delta/1000*g.globalTimeline.timeScale(); while(acc >= dt){ acc -= dt; if(alive.some(Boolean)) tick(); } }
  g.timeline().to(t, {keyframes:[{x:-2.5, duration:.04}, {x:2.5, duration:.04}, {x:-1.5, duration:.04}, {x:1.5, duration:.04}, {x:0, duration:.04}]})
    .to(t, {y:3, duration:duration*.9, ease:'power2.in'}, .2);
  t.querySelectorAll('.costbadge, .waitbadge, .badges, .levelbadge').forEach((b, i)=> g.to(b, {y:`+=${50 + i*10}`, x:`+=${(r() - .5)*30}`, rotation:(r() - .5)*120, opacity:0, duration:.55, delay:.12 + i*.05, ease:'power2.in'}));
  paint(); g.delayedCall(.18, ()=> g.ticker.add(drive));
  return {stop(){ g.ticker.remove(drive); }};
}
const OLD_CACHE = new Map();
function oldCardTexture(seed, w, h, layer){
  w = (w|0) || 240; h = (h|0) || 300; const key = seed + '|' + w + '|' + h;
  let e = OLD_CACHE.get(key);
  if(!e){ e = genOld(String(seed), w, h); OLD_CACHE.set(key, e); if(OLD_CACHE.size > 160) OLD_CACHE.delete(OLD_CACHE.keys().next().value); }
  return layer === 'stain' ? e.stain : e.wear;
}
function genOld(seed, w, h){
  const r = rng(seed + ':old');
  const blot = noise2(r, 4), blot2 = noise2(r, 9), fib = noise2(r, 26), edgeN = noise2(r, 22), fade = noise2(r, 5);
  const cs = 3, gw = Math.ceil(w/cs), gh = Math.ceil(h/cs), GN = gw*gh;
  const stain = new Float32Array(GN), tide = new Float32Array(GN);
  const grow = (seeds, steps, pBase, onAge)=>{
    const age = new Int16Array(GN).fill(-1); let i0 = gw, j0 = gh, i1 = 0, j1 = 0;
    seeds.forEach(c=>{ if(c >= 0 && c < GN){ age[c] = 0; const i = c % gw, j = (c/gw)|0; i0 = Math.min(i0, i); i1 = Math.max(i1, i); j0 = Math.min(j0, j); j1 = Math.max(j1, j); } });
    for(let s = 1; s <= steps; s++){ const born = [];
      i0 = Math.max(0, i0 - 1); j0 = Math.max(0, j0 - 1); i1 = Math.min(gw - 1, i1 + 1); j1 = Math.min(gh - 1, j1 + 1);
      for(let j = j0; j <= j1; j++) for(let i = i0; i <= i1; i++){ const c = j*gw + i; if(age[c] >= 0) continue; let n = 0;
        for(let dj = -1; dj <= 1; dj++) for(let di = -1; di <= 1; di++){ if(!di && !dj) continue; const ii = i + di, jj = j + dj; if(ii < 0 || jj < 0 || ii >= gw || jj >= gh) continue; if(age[jj*gw + ii] >= 0) n++; }
        if(n && r() < pBase*n) born.push(c); }
      born.forEach(c=> age[c] = s); }
    onAge(age);
  };
  if(r() < .75){
    const side = (r()*4)|0, t0 = .15 + r()*.7; const sx = side === 0 ? t0*gw : side === 1 ? gw - 1 : side === 2 ? t0*gw : 0, sy = side === 0 ? 0 : side === 1 ? t0*gh : side === 2 ? gh - 1 : t0*gh;
    const seeds = []; for(let k = 0; k < 5; k++){ const i = clamp((sx + (r() - .5)*6)|0, 0, gw - 1), j = clamp((sy + (r() - .5)*6)|0, 0, gh - 1); seeds.push(j*gw + i); }
    grow(seeds, 16 + (r()*14|0), .085, age=>{ for(let c = 0; c < GN; c++){ if(age[c] < 0) continue; stain[c] += .2;
      const i = c % gw, j = (c/gw)|0; let edge = false; for(let d = 0; d < 4 && !edge; d++){ const ii = i + [1, -1, 0, 0][d], jj = j + [0, 0, 1, -1][d]; if(ii >= 0 && jj >= 0 && ii < gw && jj < gh && age[jj*gw + ii] < 0) edge = true; }
      if(edge) tide[c] += .85 + r()*.3; } });
  }
  const nClusters = 1 + (r()*3|0);
  for(let q = 0; q < nClusters; q++){ const cx = r()*gw, cy = r()*gh, n = 3 + (r()*8|0);
    for(let k = 0; k < n; k++){ const i = clamp((cx + gauss(r)*gw*.12)|0, 0, gw - 1), j = clamp((cy + gauss(r)*gh*.1)|0, 0, gh - 1), steps = 1 + (r()*4|0);
      grow([j*gw + i], steps, .16, age=>{ for(let c = 0; c < GN; c++) if(age[c] >= 0) stain[c] += .9*(1 - age[c]/(steps + 1)) + .15; }); } }
  const S = document.createElement('canvas'); S.width = w; S.height = h; const sx = S.getContext('2d');
  const img = sx.createImageData(w, h), d = img.data;
  const cream = [248, 236, 206], aged = [206, 170, 112], fox = [168, 100, 46], tideC = [132, 82, 38];
  const smp = (f, x, y)=>{ const gx = clamp(x/cs - .5, 0, gw - 1.001), gy = clamp(y/cs - .5, 0, gh - 1.001), i = gx|0, j = gy|0, u = gx - i, v = gy - j;
    const a = f[j*gw + i], b = f[j*gw + i + 1] || 0, c = f[(j + 1)*gw + i] || 0, e = f[(j + 1)*gw + i + 1] || 0; return a*(1 - u)*(1 - v) + b*u*(1 - v) + c*(1 - u)*v + e*u*v; };
  for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){
    const o = (y*w + x)*4, nx = x/w, ny = y/h;
    const edge = Math.min(x, y, w - 1 - x, h - 1 - y)/w, vign = 1 - clamp(edge/.16, 0, 1);
    let a = clamp(.18 + .5*blot(nx, ny) + .25*blot2(nx, ny) - .25 + .62*vign*vign, 0, 1);
    let R = cream[0] + (aged[0] - cream[0])*a, Gc = cream[1] + (aged[1] - cream[1])*a, B = cream[2] + (aged[2] - cream[2])*a;
    const grain = .965 + .05*r() - .045*fib(nx*.4, ny*3.2);
    R *= grain; Gc *= grain; B *= grain;
    const s = clamp(smp(stain, x, y), 0, 1), td = clamp(smp(tide, x, y), 0, 1);
    if(s > 0){ const k = Math.min(.85, s*.9); R += (fox[0] - R)*k; Gc += (fox[1] - Gc)*k; B += (fox[2] - B)*k; }
    if(td > 0){ const k = Math.min(.8, td*.75); R += (tideC[0] - R)*k; Gc += (tideC[1] - Gc)*k; B += (tideC[2] - B)*k; }
    if(r() < .0022){ R *= .62; Gc *= .55; B *= .5; }
    d[o] = R; d[o + 1] = Gc; d[o + 2] = B; d[o + 3] = 255;
  }
  sx.putImageData(img, 0, 0);
  const Wc = document.createElement('canvas'); Wc.width = w; Wc.height = h; const wx = Wc.getContext('2d');
  const wi = wx.createImageData(w, h), wd = wi.data; const rad = w*.11;
  for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){
    const o = (y*w + x)*4, nx = x/w, ny = y/h;
    const qx = Math.max(rad - x, x - (w - 1 - rad), 0), qy = Math.max(rad - y, y - (h - 1 - rad), 0);
    const dist = (qx && qy) ? rad - Math.hypot(qx, qy) : Math.min(x, y, w - 1 - x, h - 1 - y);
    const along = (x < 3 || x > w - 4) ? ny : nx;
    const wearW = 2.5 + 8*edgeN(along, (x < w/2) === (y < h/2) ? .2 : .8) + ((qx && qy) ? 7 : 0);
    let a = .1 + .16*fade(nx, ny);
    let e = clamp(1 - dist/wearW, 0, 1); e = e*e*(.6 + .8*r());
    const cxd = Math.min(x, w - x), cyd = Math.min(y, h - y);
    if(cxd < w*.2 && cyd < w*.2) e = Math.max(e, clamp(1 - Math.sqrt(cxd*cxd + cyd*cyd)/(w*.2), 0, 1)*.5*fib(nx*2, ny*2));
    a = a + (1 - a)*clamp(e, 0, .95);
    if(r() < .0035) a = Math.max(a, .5 + r()*.4);
    wd[o] = 250; wd[o + 1] = 243; wd[o + 2] = 224; wd[o + 3] = clamp(a, 0, 1)*255;
  }
  wx.putImageData(wi, 0, 0);
  wx.lineCap = 'round';
  const walk = (x, y, ang, n, len, jit)=>{ const pts = [[x, y]]; let a = ang, turn = 0;
    for(let i = 0; i < n; i++){ turn = turn*.8 + gauss(r)*jit; a += turn; x += Math.cos(a)*len; y += Math.sin(a)*len; pts.push([x, y]); if(x < -5 || y < -5 || x > w + 5 || y > h + 5) break; } return pts; };
  const path = (ctx, pts, dx, dy)=>{ ctx.beginPath(); pts.forEach(([x, y], i)=> i ? ctx.lineTo(x + dx, y + dy) : ctx.moveTo(x + dx, y + dy)); };
  for(let k = 0; k < 3 + (r()*4|0); k++){ const pts = walk(r()*w, r()*h, r()*Math.PI*2, 6 + (r()*20|0), w*.02, .05);
    wx.strokeStyle = `rgba(255,250,238,${.18 + r()*.22})`; wx.lineWidth = .6 + r()*.8; path(wx, pts, 0, 0); wx.stroke(); }
  const crease = (pts)=>{
    for(let i = 1; i < pts.length; i++){ const [ax, ay] = pts[i - 1], [bx, by] = pts[i], L = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay)/L, ny = (bx - ax)/L;
      sx.strokeStyle = 'rgba(96,66,34,.55)'; sx.lineWidth = 1.3; sx.beginPath(); sx.moveTo(ax - nx, ay - ny); sx.lineTo(bx - nx, by - ny); sx.stroke();
      sx.strokeStyle = 'rgba(150,110,64,.25)'; sx.lineWidth = 4; sx.beginPath(); sx.moveTo(ax - nx*2.5, ay - ny*2.5); sx.lineTo(bx - nx*2.5, by - ny*2.5); sx.stroke();
      wx.strokeStyle = 'rgba(255,251,240,.75)'; wx.lineWidth = 1.1; wx.beginPath(); wx.moveTo(ax + nx*.6, ay + ny*.6); wx.lineTo(bx + nx*.6, by + ny*.6); wx.stroke();
      if(r() < .55){ const t = r(); wx.fillStyle = `rgba(255,252,244,${.6 + r()*.35})`; wx.beginPath(); wx.ellipse(ax + (bx - ax)*t, ay + (by - ay)*t, .8 + r()*2.2, .6 + r()*1.1, Math.atan2(by - ay, bx - ax), 0, Math.PI*2); wx.fill(); } }
  };
  sx.lineCap = 'round';
  const nCreases = r() < .12 ? 0 : r() < .6 ? 1 : 2;
  for(let k = 0; k < nCreases; k++){ const horiz = r() < .6; const x = horiz ? -4 : w*(.2 + r()*.6), y = horiz ? h*(.25 + r()*.5) : -4;
    const ang = (horiz ? 0 : Math.PI/2) + (r() - .5)*.35; crease(walk(x, y, ang, 80, w*.018, .012)); }
  if(r() < .55){ const cx = r() < .5 ? 0 : w, cy = r() < .5 ? 0 : h, s1 = w*(.1 + r()*.1), s2 = w*(.1 + r()*.1);
    const a = [cx === 0 ? s1 : w - s1, cy], b = [cx, cy === 0 ? s2 : h - s2];
    wx.fillStyle = 'rgba(252,246,230,.32)'; wx.beginPath(); wx.moveTo(cx, cy); wx.lineTo(a[0], a[1]); wx.lineTo(b[0], b[1]); wx.closePath(); wx.fill();
    crease(walk(a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), 30, Math.hypot(b[0] - a[0], b[1] - a[1])/24, .02)); }
  return {stain:S.toDataURL('image/png'), wear:Wc.toDataURL('image/png')};
}
const OLD_W = 200, OLD_H = 250, oldQueue = []; let oldPumping = false;
const idle = fn=> (window.requestIdleCallback ? requestIdleCallback(fn, {timeout:120}) : setTimeout(fn, 16));
function applyOld(s, wr, seed){
  s.style.setProperty('--pfx-stain', `url(${oldCardTexture(seed, OLD_W, OLD_H, 'stain')})`);
  wr.style.setProperty('--pfx-wear', `url(${oldCardTexture(seed, OLD_W, OLD_H)})`);
}
function pumpOld(){
  if(oldPumping) return; oldPumping = true;
  idle(function step(){ const job = oldQueue.shift(); if(job && job.s.isConnected) applyOld(job.s, job.wr, job.seed);
    if(oldQueue.length) idle(step); else oldPumping = false; });
}
function decorateOld(root, o){
  o = o || {};
  (root || document).querySelectorAll('.card-tile.holo-old').forEach(t=>{
    if(t.querySelector(':scope > .pfx-old')) return;
    const seed = seedOf(t) + (t.dataset.pfxSeed ? '' : ':' + (t.dataset.print || ''));
    const s = document.createElement('span'); s.className = 'pfx-old'; s.setAttribute('aria-hidden', 'true');
    const wr = document.createElement('span'); wr.className = 'pfx-old-wear'; wr.setAttribute('aria-hidden', 'true');
    const glare = t.querySelector(':scope > .holo-glare');
    if(glare){ t.insertBefore(s, glare); t.insertBefore(wr, glare); } else { t.appendChild(s); t.appendChild(wr); }
    if(o.sync || OLD_CACHE.has(seed + '|' + OLD_W + '|' + OLD_H)) applyOld(s, wr, seed); else { oldQueue.push({s, wr, seed}); pumpOld(); }
  });
}
function observeOld(root){
  root = root || document.body; if(typeof MutationObserver === 'undefined' || !root) return ()=>{};
  let queued = false; const mo = new MutationObserver(()=>{ if(queued) return; queued = true; requestAnimationFrame(()=>{ queued = false; decorateOld(root); }); });
  mo.observe(root, {childList:true, subtree:true}); decorateOld(root); return ()=> mo.disconnect();
}
function ghost(t, cls){
  const r = t.getBoundingClientRect(), c = t.cloneNode(true);
  c.removeAttribute('id'); c.classList.add('pfx-fixed'); (cls||'').split(' ').filter(Boolean).forEach(k=> c.classList.add(k)); c.classList.remove('holo-active', 'holo-tilt'); c.setAttribute('aria-hidden', 'true');
  ['position:fixed', 'left:0', 'top:0', 'margin:0', 'pointer-events:none', 'z-index:9989', 'animation:none', 'transition:none', `width:${r.width}px`, `height:${r.height}px`, 'box-sizing:border-box']
    .forEach(rule=>{ const i = rule.indexOf(':'); c.style.setProperty(rule.slice(0, i), rule.slice(i + 1), 'important'); });
  const src = t.querySelectorAll('canvas'), dst = c.querySelectorAll('canvas'); src.forEach((s, i)=>{ try{ dst[i].getContext('2d').drawImage(s, 0, 0); }catch(e){} });
  document.body.appendChild(c); return c;
}
function voronoi(pts, box){
  return pts.map((p, pi)=>{ let poly = box.slice();
    for(let qi = 0; qi < pts.length && poly.length; qi++){ if(qi === pi) continue; const q = pts[qi], mx = (p[0] + q[0])/2, my = (p[1] + q[1])/2, nx = q[0] - p[0], ny = q[1] - p[1];
      const inside = v=> (v[0] - mx)*nx + (v[1] - my)*ny <= 0, out = [];
      for(let i = 0; i < poly.length; i++){ const a = poly[i], b = poly[(i + 1) % poly.length], ia = inside(a), ib = inside(b);
        if(ia) out.push(a);
        if(ia !== ib){ const da = (a[0] - mx)*nx + (a[1] - my)*ny, db = (b[0] - mx)*nx + (b[1] - my)*ny, u = da/(da - db); out.push([a[0] + (b[0] - a[0])*u, a[1] + (b[1] - a[1])*u]); } }
      poly = out; }
    return poly; });
}
function shatter(el, o){
  o = o || {}; const t = tileOf(el), g = G();
  const done = ()=>{ call(o.onDone); if(o.restore){ later(()=>{ t.style.visibility = ''; if(g) g.fromTo(t, {opacity:0, scale:.9}, {opacity:1, scale:1, duration:.35, ease:'back.out(2)', clearProps:'opacity,scale'}); }, typeof o.restore === 'number' ? o.restore : 700); } };
  if(!t || !g || reduce()){ if(t && g) g.to(t, {opacity:0, duration:.2, onComplete:()=>{ t.style.visibility = 'hidden'; t.style.opacity = ''; done(); }}); else call(o.onDone); return null; }
  const r = rng((o.seed != null ? o.seed : seedOf(t)) + ':shatter:' + (o.seed != null ? '' : Math.random()));
  const rect = t.getBoundingClientRect(), W = rect.width, H = rect.height, pad = 12;
  const from = o.from || {x:.5, y:.45}, fx = from.x*W, fy = from.y*H, power = o.power || 1;
  const pts = [], cols = o.cols || 3, rows = o.rows || 4;
  for(let i = 0; i < cols; i++) for(let j = 0; j < rows; j++) pts.push([(i + .15 + .7*r())*W/cols, (j + .15 + .7*r())*H/rows]);
  for(let k = 0; k < (o.extra || 9); k++){ const a = r()*Math.PI*2, d = (.03 + r()*r()*.3)*W; pts.push([clamp(fx + Math.cos(a)*d, 1, W - 1), clamp(fy + Math.sin(a)*d, 1, H - 1)]); }
  const cells = voronoi(pts, [[-pad, -pad], [W + pad, -pad], [W + pad, H + pad], [-pad, H + pad]]).filter(p=> p.length > 2);
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'pfx-fixed pfx-fracture'); svg.setAttribute('width', W); svg.setAttribute('height', H); svg.style.zIndex = 9991; document.body.appendChild(svg);
  g.set(svg, {x:rect.left, y:rect.top});
  const paths = cells.map(poly=>{ const p = document.createElementNS(NS, 'path'); p.setAttribute('d', 'M' + poly.map(v=> v[0].toFixed(1) + ' ' + v[1].toFixed(1)).join('L') + 'Z'); svg.appendChild(p); const L = p.getTotalLength ? p.getTotalLength() : 200; p.style.strokeDasharray = L; p.style.strokeDashoffset = L; return p; });
  const flash = fixed('pfx-flash'); g.set(flash, {x:rect.left + fx - 40, y:rect.top + fy - 40, width:80, height:80, scale:.2, opacity:1});
  g.to(flash, {scale:2.2, opacity:0, duration:.4, ease:'power2.out', onComplete:()=> flash.remove()});
  g.to(paths, {strokeDashoffset:0, duration:.12, ease:'power2.out', stagger:{each:.004, from:'start'}});
  g.to(svg, {opacity:0, duration:.18, delay:.16, onComplete:()=> svg.remove()});
  const shards = cells.map(poly=>{ const s = ghost(t, 'pfx-shard'); let cx = 0, cy = 0; poly.forEach(v=>{ cx += v[0]; cy += v[1]; }); cx /= poly.length; cy /= poly.length;
    s.style.clipPath = 'polygon(' + poly.map(v=> `${v[0].toFixed(1)}px ${v[1].toFixed(1)}px`).join(',') + ')';
    g.set(s, {x:rect.left, y:rect.top, transformOrigin:`${cx}px ${cy}px`, transformPerspective:600}); return {s, cx, cy, d:Math.hypot(cx - fx, cy - fy)}; });
  t.style.visibility = 'hidden';
  shards.sort((a, b)=> a.d - b.d);
  const delay = gsap.utils.distribute({base:.1, amount:.16, ease:'power1.in'});
  const gravity = 1100*(o.gravity || 1); let left = shards.length;
  shards.forEach((sh, i)=>{
    const dx = sh.cx - fx, dy = sh.cy - fy, dl = Math.hypot(dx, dy) || 1, near = 1/(1 + dl/(W*.35));
    const speed = (90 + 230*near)*power*(.75 + r()*.5), vx = dx/dl*speed, vy = dy/dl*speed*.6 - (90 + 140*r())*power;
    const spin = (r() - .5)*420*near + (r() - .5)*80, tx = (r() - .5)*220, ty = (r() - .5)*220, T = .7 + r()*.35;
    const setX = g.quickSetter(sh.s, 'x', 'px'), setY = g.quickSetter(sh.s, 'y', 'px'), setR = g.quickSetter(sh.s, 'rotation', 'deg'), setRX = g.quickSetter(sh.s, 'rotationX', 'deg'), setRY = g.quickSetter(sh.s, 'rotationY', 'deg');
    const p = {t:0};
    g.to(p, {t:T, duration:T, ease:'none', delay:delay(i, sh.s, shards), onUpdate:()=>{ const k = p.t;
      setX(rect.left + vx*k); setY(rect.top + vy*k + .5*gravity*k*k); setR(spin*k); setRX(tx*k); setRY(ty*k); },
      onComplete:()=>{ sh.s.remove(); if(--left === 0) done(); }});
    g.to(sh.s, {opacity:0, duration:.3, delay:delay(i, sh.s, shards) + T - .3, ease:'power1.in'});
  });
  if(o.light) later(()=> call(o.light, rect.left + fx, rect.top + fy, [1, .92, .75], true), 60);
  return shards.length;
}
function flipShuffle(container, o){
  o = o || {}; const g = G(); if(!container) return null;
  const kids = [...container.children].filter(n=> n.nodeType === 1 && !n.classList.contains('pfx-fixed'));
  if(kids.length < 2){ call(o.onDone); return null; }
  let order = o.order ? o.order.slice() : (G() ? gsap.utils.shuffle(kids.slice()) : kids.slice().reverse());
  if(order.every((k, i)=> k === kids[i])) order = order.slice(1).concat(order[0]);
  const F = typeof Flip !== 'undefined' ? Flip : null;
  if(!g || !F || reduce()){ order.forEach(k=> container.appendChild(k)); call(o.onDone); return null; }
  try{ g.registerPlugin(F); }catch(e){}
  const before = new Map(kids.map((k, i)=> [k, i]));
  kids.forEach(k=>{ k.style.translate = '0 var(--pfx-ly, 0px)'; k.style.rotate = 'var(--pfx-lr, 0deg)'; });
  const state = F.getState(kids);
  order.forEach(k=> container.appendChild(k));
  const tl = g.timeline({onComplete:()=>{ g.set(kids, {clearProps:'transform,scale'}); kids.forEach(k=>{ k.style.translate = ''; k.style.rotate = ''; k.style.removeProperty('--pfx-ly'); k.style.removeProperty('--pfx-lr'); });
    if((o.rounds || 1) > 1) flipShuffle(container, Object.assign({}, o, {rounds:o.rounds - 1, order:null})); else call(o.onDone); }});
  const mid = (kids.length - 1)/2;
  tl.to(kids, {'--pfx-ly':'-10px', '--pfx-lr':(i, k)=> ((before.get(k) - mid)*-2.5) + 'deg', duration:.16, ease:'power2.out'});
  const fl = F.from(state, {duration:.62, ease:'power3.inOut', stagger:{amount:.14, from:'center'}, zIndex:3});
  tl.add(fl, .12);
  order.forEach((k, ni)=>{ const shift = ni - before.get(k), lift = shift > 0 ? -28 - shift*6 : shift < 0 ? 16 - shift*3 : -16;
    tl.to(k, {keyframes:[{'--pfx-ly':lift + 'px', '--pfx-lr':(shift*3) + 'deg', duration:.3, ease:'power2.out'}, {'--pfx-ly':'0px', '--pfx-lr':'0deg', duration:.38, ease:'bounce.out'}]}, .14); });
  if(o.onEach) tl.add(()=> call(o.onEach), .3);
  return tl;
}
function lantern(host, o){
  o = o || {}; const g = G(); if(!host || !g) return {destroy(){}};
  const hs = getComputedStyle(host); const restorePos = hs.position === 'static' ? (host.style.position = 'relative', true) : false;
  const shadeEl = document.createElement('div'); shadeEl.className = 'pfx-lantern'; const glow = document.createElement('div'); glow.className = 'pfx-lantern-glow';
  const flame = document.createElement('div'); flame.className = 'pfx-lantern-flame'; [glow, shadeEl, flame].forEach(e=>{ e.setAttribute('aria-hidden', 'true'); host.appendChild(e); });
  const cards = [...(o.cards || host.querySelectorAll('.card-tile'))];
  const R = o.radius || 120, box = ()=> host.getBoundingClientRect();
  const L = {x:box().width/2, y:box().height*.4, f:1};
  const qx = g.quickTo(L, 'x', {duration:.6, ease:'power3'}), qy = g.quickTo(L, 'y', {duration:.6, ease:'power3'});
  const turn = cards.map(c=> ({ry:g.quickTo(c, 'rotationY', {duration:.5, ease:'power2'}), rx:g.quickTo(c, 'rotationX', {duration:.5, ease:'power2'})}));
  cards.forEach(c=> g.set(c, {transformPerspective:600}));
  const flick = reduce() ? null : g.to(L, {f:'random(0.84, 1.08)', duration:.09, ease:'sine.inOut', repeat:-1, repeatRefresh:true});
  let idle = null; const wander = ()=>{ const b = box(); if(idle) idle.kill(); if(reduce()) return;
    idle = g.timeline({repeat:-1}).to(L, {x:b.width*.25, y:b.height*.35, duration:1.6, ease:'sine.inOut'}).to(L, {x:b.width*.75, y:b.height*.55, duration:1.8, ease:'sine.inOut'}).to(L, {x:b.width*.5, y:b.height*.3, duration:1.4, ease:'sine.inOut'}); };
  const move = e=>{ if(idle){ idle.kill(); idle = null; } const b = box(); qx(e.clientX - b.left); qy(e.clientY - b.top); };
  const leave = ()=> wander();
  host.addEventListener('pointermove', move); host.addEventListener('pointerleave', leave);
  const apply = ()=>{ const b = box(), r = R*L.f;
    [shadeEl, glow].forEach(e=>{ e.style.setProperty('--lx', L.x.toFixed(1)); e.style.setProperty('--ly', L.y.toFixed(1)); e.style.setProperty('--lr', r.toFixed(1)); });
    g.set(flame, {x:L.x, y:L.y, scaleY:.85 + (L.f - .84)*1.4, scaleX:1.1 - (L.f - .84)});
    cards.forEach((c, i)=>{ const cr = c.getBoundingClientRect(), cx = cr.left + cr.width/2 - b.left, cy = cr.top + cr.height/2 - b.top, dx = L.x - cx, dy = L.y - cy, dist = Math.hypot(dx, dy), lit = clamp(1 - dist/(R*2.2), 0, 1);
      turn[i].ry(clamp(dx/8, -22, 22)); turn[i].rx(clamp(-dy/10, -16, 16));
      c.style.filter = `brightness(${(.75 + lit*.55).toFixed(3)}) saturate(${(.8 + lit*.35).toFixed(3)})`;
      const sx = clamp(-dx/12, -14, 14), sy = clamp(-dy/12, -14, 14); c.style.boxShadow = `${sx.toFixed(1)}px ${(sy + 4).toFixed(1)}px ${(10 + dist/12).toFixed(0)}px rgba(0,0,0,${(.25 + lit*.35).toFixed(2)}), 0 0 ${(lit*24).toFixed(0)}px rgba(255,190,90,${(lit*.45).toFixed(2)})`; });
  };
  g.ticker.add(apply); wander();
  return {destroy(){ g.ticker.remove(apply); host.removeEventListener('pointermove', move); host.removeEventListener('pointerleave', leave);
    if(flick) flick.kill(); if(idle) idle.kill(); g.killTweensOf(L); [shadeEl, glow, flame].forEach(e=> e.remove());
    cards.forEach(c=>{ g.killTweensOf(c); g.set(c, {clearProps:'transform,filter,boxShadow'}); }); if(restorePos) host.style.position = ''; }};
}
function forge(el, o){
  o = o || {}; const g = G(), t = tileOf(el); if(!g || !t) return {tl:null, labels:[], destroy(){}};
  const r = rng((o.seed != null ? o.seed : seedOf(t)) + ':forge');
  const W = t.clientWidth, H = t.clientHeight;
  const glow = document.createElement('span'); glow.className = 'pfx-forge-glow';
  const flash = document.createElement('span'); flash.className = 'pfx-forge-flash';
  const shine = document.createElement('span'); shine.className = 'pfx-forge-shine'; shine.innerHTML = '<i></i>';
  const fx = document.createElement('span'); fx.className = 'pfx-forge-fx';
  const cool = document.createElement('span'); cool.className = 'pfx-forge-glow pfx-forge-cool';
  const hammer = document.createElement('span'); hammer.className = 'pfx-hammer'; hammer.textContent = '🔨'; fx.appendChild(hammer);
  [glow, cool, flash, shine, fx].forEach(e=>{ e.setAttribute('aria-hidden', 'true'); t.appendChild(e); });
  const F = (gs, se, sa, hu, br)=> `grayscale(${gs}) sepia(${se}) saturate(${sa}) hue-rotate(${hu}deg) brightness(${br})`;
  const tl = g.timeline({paused:true, defaults:{ease:'power2.inOut'}});
  tl.addLabel('blank', 0).fromTo(t, {filter:F(1, 0, 1, 0, .55), scale:.94}, {filter:F(1, 0, 1, 0, .55), scale:.94, duration:.01}, 0);
  tl.addLabel('heat', .3).to(t, {filter:F(.2, .7, 2.6, -25, 1.25), scale:.97, duration:.9}, 'heat').fromTo(glow, {opacity:0}, {opacity:.85, duration:.9}, 'heat')
    .to(glow, {opacity:.65, duration:.15, yoyo:true, repeat:3, ease:'sine.inOut'}, 'heat+=0.9');
  tl.addLabel('hammer', 1.9);
  for(let s = 0; s < 3; s++){ const at = 1.9 + s*.55, hx = W*(.35 + r()*.3), hy = H*(.3 + r()*.35);
    tl.fromTo(hammer, {x:hx + 6, y:hy - 46, rotation:-55, opacity:0}, {x:hx + 6, y:hy - 46, rotation:-55, opacity:1, duration:.01, immediateRender:false}, at)
      .to(hammer, {rotation:12, y:hy - 30, duration:.14, ease:'power3.in'}, at + .01)
      .to(t, {scaleY:.9, scaleX:1.04, duration:.05, ease:'power2.out'}, at + .15).to(t, {scaleY:.97, scaleX:.97, duration:.3, ease:'elastic.out(1, .4)'}, at + .2)
      .fromTo(flash, {opacity:0, scale:.4, x:hx - W/2, y:hy - H/2}, {opacity:1, scale:1, duration:.06, immediateRender:false}, at + .15).to(flash, {opacity:0, duration:.22}, at + .21)
      .to(hammer, {rotation:-40, y:hy - 50, opacity:0, duration:.28, ease:'power2.out'}, at + .2);
    for(let k = 0; k < 12; k++){ const sp = document.createElement('i'); sp.className = 'pfx-spark'; fx.appendChild(sp);
      const a = -Math.PI*(.05 + r()*.9), v = 30 + r()*70;
      tl.fromTo(sp, {x:hx, y:hy, opacity:1, scale:1}, {x:hx + Math.cos(a)*v*1.4, y:hy + Math.sin(a)*v + 30 + r()*30, opacity:0, scale:.3, duration:.45 + r()*.3, ease:'power1.out', immediateRender:false}, at + .15); }
  }
  tl.addLabel('quench', 3.8).to(t, {filter:F(.55, 0, .8, 0, .85), scale:1, duration:.35}, 'quench').to(glow, {opacity:0, duration:.5}, 'quench')
    .fromTo(cool, {opacity:0}, {opacity:.7, duration:.3, immediateRender:false}, 'quench').to(cool, {opacity:0, duration:.8}, 'quench+=0.5');
  for(let k = 0; k < 8; k++){ const p = document.createElement('i'); p.className = 'pfx-steam'; fx.appendChild(p); const x = W*(.15 + r()*.7);
    tl.fromTo(p, {x, y:H*(.6 + r()*.3), scale:.5}, {x:x + (r() - .5)*30, y:-H*(.05 + r()*.25), scale:2.2, duration:1.1, ease:'power1.out', immediateRender:false}, 3.8 + k*.06)
      .fromTo(p, {opacity:0}, {opacity:.9, duration:.25, ease:'power1.out', immediateRender:false}, 3.8 + k*.06)
      .fromTo(p, {opacity:.9}, {opacity:0, duration:.85, ease:'power1.in', immediateRender:false}, 4.05 + k*.06); }
  tl.addLabel('temper', 4.9).to(t, {filter:F(0, 0, 1, 0, 1), duration:.6}, 'temper')
    .fromTo(shine.firstChild, {left:'-50%'}, {left:'130%', duration:.7, ease:'power2.inOut'}, 'temper+=0.15')
    .fromTo(t, {boxShadow:'0 0 0 0 rgba(255,214,110,0)'}, {boxShadow:'0 0 0 3px rgba(255,214,110,.95), 0 0 26px 6px rgba(255,190,80,.7)', duration:.3, yoyo:true, repeat:1}, 'temper+=0.2');
  tl.addLabel('done', 6);
  const labels = ['blank', 'heat', 'hammer', 'quench', 'temper', 'done'];
  return {tl, labels, destroy(){ tl.kill(); [glow, cool, flash, shine, fx].forEach(e=> e.remove()); g.set(t, {clearProps:'filter,scale,scaleX,scaleY,boxShadow,transform'}); }};
}
function ripple(cards, o){
  o = o || {}; const g = G(); const list = [...(cards || [])].filter(Boolean); if(!list.length){ call(o.onDone); return null; }
  if(!g || reduce()){ call(o.onDone); return null; }
  let from = typeof o.from === 'number' ? o.from : list.indexOf(o.from); if(from < 0) from = 0;
  const delay = gsap.utils.distribute({grid:'auto', from, amount:o.amount || .55, ease:'power1.in'});
  const cs = list.map(c=>{ const r = c.getBoundingClientRect(); return [r.left + r.width/2, r.top + r.height/2]; });
  const far = Math.max(...cs.map(p=> Math.hypot(p[0] - cs[from][0], p[1] - cs[from][1]))) || 1;
  const colour = gsap.utils.interpolate('rgba(255,214,110,.95)', 'rgba(90,200,255,.55)');
  const tilt = gsap.utils.wrap([-4, 3, -2, 4, -3]);
  g.set(list, {transformPerspective:500});
  const tl = g.timeline({onComplete:()=>{ g.set(list, {clearProps:'transform,boxShadow'}); call(o.onDone); }});
  list.forEach((c, i)=>{ const dl = delay(i, c, list), n = Math.hypot(cs[i][0] - cs[from][0], cs[i][1] - cs[from][1])/far, k = 1 - n*.55;
    tl.to(c, {keyframes:[{y:-16*k, scale:1 + .08*k, rotationX:22*k, rotation:tilt(i)*k, duration:.15, ease:'power2.out'}, {y:0, scale:1, rotationX:0, rotation:0, duration:.6, ease:'elastic.out(1, .38)'}]}, dl)
      .fromTo(c, {boxShadow:`0 0 0px 0px ${colour(n)}`}, {boxShadow:`0 0 22px 5px ${colour(n)}`, duration:.16, yoyo:true, repeat:1, ease:'sine.inOut'}, dl); });
  return tl;
}
root.ProcFX = {cracks, clearCracks, castleDamage, crumble, oldCardTexture, decorateOld, observeOld, shatter, flipShuffle, lantern, forge, ripple, rng, css};
})(typeof window !== 'undefined' ? window : globalThis);
(function(){
  const HIT_RULES = [
    [/\b(cat|kitten|fox|wolf|bear|lynx|tiger|lion|panther|cheetah|leopard|jaguar|raccoon|trash panda|badger|wolverine|hyena|eagle|hawk|falcon|owl|griffin|dragon|drake|mole|yeti|macaque|monkey)\b/i, 'claw'],
    [/\b(dog|hound|jackal|croc|crocodile|alligator|shark|snake|serpent|viper|eel|moray|piranha|rat|crab|hippo|turtle)\b/i, 'bite'],
    [/\b(bee|wasp|hornet|scorpion|mosquito|leech|urchin|porcupine|hedgehog|ant|spider)\b/i, 'sting'],
    [/\b(bird|sparrow|robin|toucan|hummingbird|crow|raven|woodpecker|chick|duck|goose|finch|parrot|heron|stork|kiwi|pelican|fledgling|courier)\b/i, 'peck'],
  ];
  function guessHit(def){
    if(!def) return 'blunt';
    const text = [def.name || '', def.id || '', ...(Array.isArray(def.archetypes) ? def.archetypes : [])].join(' ').replace(/-/g, ' ');
    for(const [re, style] of HIT_RULES) if(re.test(text)) return style;
    return 'blunt';
  }
  const SKINS = {
    'acorn-chipmunk:ember': {
      base: 'acorn-chipmunk', name: 'Ember Chipmunk', icon: '🔥',
      blurb: 'A chipmunk who ate one chilli too many. It breathes a jet of fire at whatever it attacks.',
      fx: {attack: 'fireBreath', hit: 'burn', sfx: 'fireBreath'},
      tileClass: 'skin-ember',
    },
  };
  const OWN_KEY = 'bramblewood_skins_owned_v1', EQUIP_KEY = 'bramblewood_skins_equipped_v1';
  const read = (k, d)=>{ try{ return JSON.parse(localStorage.getItem(k) || 'null') || d; }catch(e){ return d; } };
  const write = (k, v)=>{ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} };
  let owned = new Set(read(OWN_KEY, [])), equipped = read(EQUIP_KEY, {});
  function skinsFor(defId){ return Object.keys(SKINS).filter(k=> SKINS[k].base === defId).map(k=> Object.assign({id:k, owned: owned.has(k)}, SKINS[k])); }
  function grantSkin(id){ if(SKINS[id]){ owned.add(id); write(OWN_KEY, [...owned]); } }
  function equipSkin(defId, skinId){
    if(skinId && (!SKINS[skinId] || SKINS[skinId].base !== defId || !owned.has(skinId))) return false;
    if(skinId) equipped[defId] = skinId; else delete equipped[defId];
    write(EQUIP_KEY, equipped); return true;
  }
  function equippedSkin(defId){ const k = equipped[defId]; return k && SKINS[k] && owned.has(k) ? k : null; }
  function resolve(def, mine){
    const out = {hit: guessHit(def), attack: null, sfx: null, skin: null};
    if(def && def.fx) Object.assign(out, def.fx);
    const sk = def && mine ? equippedSkin(def.id) : null;
    if(sk){ Object.assign(out, SKINS[sk].fx || {}); out.skin = sk; }
    return out;
  }
  const NS = 'http://www.w3.org/2000/svg';
  function overlay(target, cls, ms){
    const tile = target && (target.querySelector('.card-tile') || target);
    if(!tile) return null;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 100 130'); svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('class', 'ufx-mark ' + cls); svg.setAttribute('aria-hidden', 'true');
    tile.appendChild(svg);
    setTimeout(()=> svg.remove(), ms || 700);
    return svg;
  }
  function path(svg, d, cls){ const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); if(cls) p.setAttribute('class', cls); svg.appendChild(p); return p; }
  const rnd = (a, b)=> a + Math.random()*(b - a);
  function claw(target){
    const svg = overlay(target, 'ufx-claw', 760); if(!svg) return;
    const tilt = rnd(-14, 14), x0 = rnd(26, 40);
    for(let i = 0; i < 3; i++){
      const x = x0 + i*14, y1 = 26 + i*3 + rnd(-3, 3), y2 = 104 - i*4 + rnd(-3, 3);
      const d = `M${x + tilt*0.6} ${y1} Q ${x + 6} ${(y1 + y2)/2} ${x - tilt*0.6 + 4} ${y2}`;
      path(svg, d, 'ufx-gash-under').style.animationDelay = (i*40) + 'ms';
      path(svg, d, 'ufx-gash').style.animationDelay = (i*40) + 'ms';
    }
  }
  const TOOTH_BANDS = [[0, .3, '#ffeeee', .5], [.3, .55, '#fff3f3', .7], [.55, .8, '#fff9f9', .88], [.8, 1, '#ffffff', 1]];
  function bite(target){
    const svg = overlay(target, 'ufx-bite', 600); if(!svg) return;
    const jaw = (cls, y, dir, x0, n, w, h)=>{
      const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'ufx-jaw ' + cls); svg.appendChild(g);
      const at = (x, f, side)=> [x + (side < 0 ? w/2*f : w - w/2*f), y + dir*h*f];
      TOOTH_BANDS.forEach(([fa, fb, col, op])=>{ let d = '';
        for(let i = 0; i < n; i++){ const x = x0 + i*w, a1 = at(x, fa, -1), a2 = at(x, fa, 1), b2 = at(x, fb, 1), b1 = at(x, fb, -1);
          d += `M${a1[0].toFixed(2)} ${a1[1].toFixed(2)} L${a2[0].toFixed(2)} ${a2[1].toFixed(2)} L${b2[0].toFixed(2)} ${b2[1].toFixed(2)} L${b1[0].toFixed(2)} ${b1[1].toFixed(2)} Z `; }
        const p = path(g, d, 'ufx-tooth-band'); p.style.fill = col; p.style.fillOpacity = op; });
      let e = ''; for(let i = 0; i < n; i++){ const x = x0 + i*w, l = at(x, .4, -1), r = at(x, .4, 1), tip = [x + w/2, y + dir*h]; e += `M${l[0].toFixed(2)} ${l[1].toFixed(2)} L${tip[0]} ${tip[1]} L${r[0].toFixed(2)} ${r[1].toFixed(2)} `; }
      path(g, e, 'ufx-tooth-edge');
      return g;
    };
    jaw('ufx-jaw-top', 52, 1, 17, 6, 11, 17); jaw('ufx-jaw-bot', 78, -1, 22.5, 5, 11, 17);
    const fl = document.createElementNS(NS, 'ellipse'); fl.setAttribute('cx', 50); fl.setAttribute('cy', 65); fl.setAttribute('rx', 34); fl.setAttribute('ry', 10); fl.setAttribute('class', 'ufx-crunch'); svg.appendChild(fl);
  }
  function sting(target){
    const svg = overlay(target, 'ufx-sting', 620); if(!svg) return;
    const cx = rnd(38, 62), cy = rnd(48, 80); let d = '';
    for(let i = 0; i < 8; i++){ const a = i/8*Math.PI*2, r1 = 3, r2 = i % 2 ? 11 : 18; d += `M${cx + Math.cos(a)*r1} ${cy + Math.sin(a)*r1} L${cx + Math.cos(a)*r2} ${cy + Math.sin(a)*r2} `; }
    path(svg, d, 'ufx-star');
    const dot = document.createElementNS(NS, 'circle'); dot.setAttribute('cx', cx); dot.setAttribute('cy', cy); dot.setAttribute('r', 3.2); dot.setAttribute('class', 'ufx-dot'); svg.appendChild(dot);
  }
  function peck(target){
    const svg = overlay(target, 'ufx-peck', 600); if(!svg) return;
    for(let i = 0; i < 3; i++){
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', rnd(30, 70)); c.setAttribute('cy', rnd(40, 95)); c.setAttribute('r', rnd(3, 5));
      c.setAttribute('class', 'ufx-dent'); c.style.animationDelay = (i*70) + 'ms'; svg.appendChild(c);
    }
  }
  function burn(target){
    const svg = overlay(target, 'ufx-burn', 900); if(!svg) return;
    path(svg, `M${rnd(25, 35)} 110 C 30 80, 55 85, 50 55 C 62 75, 78 70, 72 110 Z`, 'ufx-scorch');
  }
  const MARKS = {claw, bite, sting, peck, burn};
  function hitMark(style, target){ const f = MARKS[style]; if(f) f(target); }
  function fireBreath(fromEl, toEl, ms){
    if(!fromEl || !toEl || !document.body.animate) return;
    const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
    const sx = a.left + a.width/2, sy = a.top + a.height*0.38;
    const ex = b.left + b.width/2, ey = b.top + b.height/2;
    const dx = ex - sx, dy = ey - sy, len = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
    const jet = document.createElement('div'); jet.className = 'ufx-jet'; jet.setAttribute('aria-hidden', 'true');
    jet.style.left = sx + 'px'; jet.style.top = sy + 'px'; jet.style.transform = `rotate(${ang}rad)`;
    document.body.appendChild(jet);
    const dur = ms || 520, n = 22;
    for(let i = 0; i < n; i++){
      const p = document.createElement('i'); jet.appendChild(p);
      const spread = rnd(-0.2, 0.2)*Math.min(len, 400)*0.4, size = rnd(26, 46);
      p.style.width = p.style.height = size + 'px'; p.style.left = p.style.top = (-size/2) + 'px';
      p.animate([
        {transform:`translate(0px, 0px) scale(.35)`, opacity:0, filter:'hue-rotate(10deg)'},
        {opacity:1, offset:0.15},
        {transform:`translate(${len*0.55}px, ${spread*0.5}px) scale(1.1)`, opacity:.95, offset:0.55},
        {transform:`translate(${len*1.02}px, ${spread}px) scale(1.9)`, opacity:0, filter:'hue-rotate(-25deg) brightness(.8)'},
      ], {duration: dur*0.75, delay: i/n*dur*0.55, easing:'cubic-bezier(.2,.6,.4,1)', fill:'both'});
    }
    setTimeout(()=> jet.remove(), dur + 120);
  }
  const ATTACKS = {fireBreath};
  function attackFx(kind, fromEl, toEl, ms){ const f = ATTACKS[kind]; if(f) f(fromEl, toEl, ms); }
  window.UnitFX = {guessHit, resolve, hitMark, attackFx, fireBreath, claw, bite, sting, peck, burn,
    SKINS, skinsFor, grantSkin, equipSkin, equippedSkin};
})();
(function(){
  const U = window.UnitFX; if(!U) return;
  const reduced = ()=>{ try{ return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } };
  const spd = o=> Math.max(0.25, Number(o && o.speed) || 1);
  const BANDS = [[0, 26], [26, 52], [52, 77], [77, 100]];
  function guardBreak(el, opts){
    opts = opts || {};
    const gp = el && el.querySelector && el.querySelector('.guard-plates');
    if(!gp || gp.classList.contains('is-broken')) return Promise.resolve();
    const plates = [...gp.querySelectorAll('i')].map(p=>{ const r = p.getBoundingClientRect(), cs = getComputedStyle(p); return {r, bg: cs.backgroundImage, bc: cs.borderColor, left: p.classList.contains('gp-l')}; }).filter(p=> p.r.width > 2);
    gp.classList.add('is-broken');
    if(!plates.length || reduced() || !document.body.animate) return Promise.resolve();
    const host = document.createElement('div'); host.className = 'ufx-guard-shards'; host.setAttribute('aria-hidden', 'true');
    host.style.cssText = 'position:fixed; inset:0; pointer-events:none; z-index:10040; overflow:visible;';
    document.body.appendChild(host);
    const k = 1 / spd(opts); let longest = 0;
    plates.forEach((p, pi)=>{
      BANDS.forEach(([a, b], bi)=>{
        const j = v=> Math.max(0, Math.min(100, v + (Math.random()*8 - 4)));
        const top = bi === 0 ? '0% 0%, 100% 0%' : `0% ${j(a)}%, 35% ${j(a)}%, 62% ${j(a)}%, 100% ${j(a)}%`;
        const bot = bi === BANDS.length - 1 ? '100% 100%, 0% 100%' : `100% ${j(b)}%, 62% ${j(b)}%, 35% ${j(b)}%, 0% ${j(b)}%`;
        const s = document.createElement('i');
        s.style.cssText = `position:absolute; left:${p.r.left}px; top:${p.r.top}px; width:${p.r.width}px; height:${p.r.height}px; border-radius:4px;
          background:${p.bg}; border:1.5px solid ${p.bc}; box-sizing:border-box; clip-path:polygon(${top}, ${bot}); will-change:transform, opacity;`;
        host.appendChild(s);
        const out = (p.left ? -1 : 1), dx = out * (18 + Math.random()*46), dy = 34 + Math.random()*70 + bi*10, rot = out * (25 + Math.random()*110) * (Math.random() < .25 ? -1 : 1);
        const dur = (720 + Math.random()*260) * k, delay = (pi*40 + bi*35) * k; longest = Math.max(longest, dur + delay);
        s.animate([
          {transform:'translate(0,0) rotate(0deg)', filter:'brightness(1)', opacity:1},
          {transform:`translate(${dx*0.12}px, ${-6 - Math.random()*6}px) rotate(${rot*0.1}deg)`, filter:'brightness(1.45)', opacity:1, offset:0.14},
          {transform:`translate(${dx*0.6}px, ${dy*0.35}px) rotate(${rot*0.6}deg)`, filter:'brightness(1.1)', opacity:.95, offset:0.55},
          {transform:`translate(${dx}px, ${dy}px) rotate(${rot}deg)`, filter:'brightness(.8)', opacity:0},
        ], {duration:dur, delay, easing:'cubic-bezier(.25,.1,.55,1)', fill:'both'});
      });
      const f = document.createElement('b');
      f.style.cssText = `position:absolute; left:${p.r.left + p.r.width/2 - 14}px; top:${p.r.top + p.r.height*0.42 - 14}px; width:28px; height:28px; border-radius:50%;
        background:radial-gradient(circle, rgba(255,255,255,.95), rgba(210,225,240,.45) 45%, transparent 70%);`;
      host.appendChild(f);
      f.animate([{transform:'scale(.3)', opacity:0}, {transform:'scale(1.4)', opacity:1, offset:.3}, {transform:'scale(2)', opacity:0}], {duration:380*k, easing:'ease-out', fill:'both'});
    });
    return new Promise(res=> setTimeout(()=>{ host.remove(); res(); }, longest + 60));
  }
  function pitchDump(cardHTML, ground, opts){
    opts = opts || {};
    const land = ()=>{ try{ opts.onLand && opts.onLand(); }catch(e){} };
    if(!ground || reduced() || !document.body.animate){ land(); return Promise.resolve(); }
    const k = 1 / spd(opts), w = opts.w || 64, h = Math.round(w * 1.25), drop = opts.drop != null ? opts.drop : Math.round(h * 0.45);
    const host = document.createElement('div'); host.className = 'ufx-pitch-dump'; host.setAttribute('aria-hidden', 'true');
    const boxH = h + drop + 6;
    host.style.cssText = `position:fixed; left:${ground.x - w}px; top:${ground.y - boxH}px; width:${w*2}px; height:${boxH}px; pointer-events:none; z-index:10040; overflow:hidden;`;
    const card = document.createElement('div');
    card.style.cssText = `position:absolute; left:${w/2}px; top:6px; width:${w}px; height:${h}px; transform-origin:50% 100%; filter:drop-shadow(0 3px 4px rgba(0,0,0,.45));`;
    card.innerHTML = cardHTML || '<div class="card-tile"></div>';
    const tile = card.firstElementChild; if(tile){ tile.style.width = '100%'; tile.style.height = '100%'; tile.style.margin = '0'; tile.style.boxSizing = 'border-box'; }
    host.appendChild(card); document.body.appendChild(host);
    const a = card.animate([
      {transform:'translateY(0) rotate(-5deg) scale(.86)', opacity:0, offset:0},
      {transform:'translateY(-3px) rotate(-3deg) scale(1)', opacity:1, offset:.3},
      {transform:`translateY(${drop}px) rotate(4deg) scale(1)`, opacity:1, offset:.58, easing:'ease-out'},
      {transform:`translateY(${drop + 3}px) rotate(3deg) scaleY(.9) scaleX(1.06)`, opacity:1, offset:.64},
      {transform:`translateY(${drop + h + 6}px) rotate(2deg) scale(.96)`, opacity:.8, offset:1},
    ], {duration:1250*k, easing:'cubic-bezier(.45,0,.55,1)', fill:'both'});
    const landAt = 1250*k*0.6;
    setTimeout(()=>{
      land();
      for(let i = 0; i < 7; i++){
        const d = document.createElement('i'), dx = (i - 3) * (w*0.16) + (Math.random()*6 - 3);
        d.style.cssText = `position:fixed; left:${ground.x + dx - 5}px; top:${ground.y - 8}px; width:10px; height:10px; border-radius:50%; pointer-events:none; z-index:10041;
          background:radial-gradient(circle, rgba(214,190,150,.9), rgba(150,120,80,.35) 60%, transparent 72%);`;
        document.body.appendChild(d);
        d.animate([{transform:'translate(0,0) scale(.5)', opacity:.9}, {transform:`translate(${dx*0.9}px, ${-10 - Math.random()*12}px) scale(${1.6 + Math.random()})`, opacity:0}],
          {duration:560*k, easing:'ease-out', fill:'both'}).onfinish = ()=> d.remove();
      }
    }, landAt);
    return new Promise(res=> a.onfinish = ()=>{ host.remove(); res(); });
  }
  Object.assign(U, {guardBreak, pitchDump});
})();
