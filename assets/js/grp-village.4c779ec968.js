async function renderVillage(el){
  if(el === 'ages') return villageAges(); if(typeof el === 'string') return vlOpening(el.slice(5), false);
  let S = villageState(); vlFlags(S); const px = innerWidth >= 900 ? 17 : 15, names = Object.keys(S.at).map(k=> vlSignText(k, S)).join(''), fam = getComputedStyle(el.querySelector('.vl-plate')).fontFamily;
  await Promise.race([Promise.resolve(document.fonts && document.fonts.load(`800 ${px}px ${fam}`, names)).catch(()=>{}), new Promise(r=> setTimeout(r, 1200))]);
  if(!el.isConnected || vlRun().end) return;
  S = villageState(); vlShow(el, S, {was: el.vl && el.vl.S}); vlArrive(el, S);
  if(!renderVillage.on){ renderVillage.on = true; let t = 0; addEventListener('resize', ()=>{ clearTimeout(t); t = setTimeout(()=>{ vlSkip(); vlAgain(); }, 150); }); document.addEventListener('click', vlSkip, true); if(window.BramblewoodI18n) BramblewoodI18n.onChange(()=> setTimeout(vlAgain, 0)); }
}
function vlShow(el, S, o){ vlDraw(el, S, o || {}); vlPictures(el, S); el.querySelector('.vl-plate').textContent = TX('ui.vl-age-' + S.stage); }
function vlAgain(){ const el = document.querySelector('#view-home .vl'); if(el && currentTab === 'home' && !matchState) renderVillage(el); }
function vlMark(...names){ const f = loadDialogueFlags(); names.forEach(k=>{ f['vl:' + k] = 1; }); try{ localStorage.setItem(DIALOGUE_FLAGS_KEY, JSON.stringify(f)); }catch(e){} }
function vlFlags(S){
  if(loadDialogueFlags()['vl:on']) return; const add = Object.entries(S.at).flatMap(([k, v])=> k === 'road' || k === 'gate' || v < 2 ? [] : v > 2 ? [k, k + '2'] : [k]); vlRun().first = add.length ? 'old' : 'new';
  vlMark('on', ...add, ...(S.forge ? ['forge'] : []), ...[1, 2, 3, 4].filter(i=> i <= S.stage).map(i=> 'age' + i));
}
function vlSay(S){ return S.won[0] || Object.keys(S.at).find(k=> S.at[k] === 1); }
function vlSignText(k, S){ const place = _t(VL[k].name()); return S.at[k] !== 1 ? place : S.won.includes(k) ? (k === vlSay(S) ? vlT('open', {place}) : place) : k === 'camp' ? vlT('camp-wait', {place, n: S.camp.n, m: S.camp.m}) : vlT('plot', {place, n: S.map[k]}); }
function vlPic(k, S){ return k === 'gate' ? 'gate' : k === 'road' ? 'signpost' : S.at[k] === 1 ? (S.won.includes(k) ? 'plot-b' : 'plot') : k + '-' + (S.at[k] - 1); }
function vlProps(L, S){ const on = n=> n < 5 || (n === 5 ? S.at.camp > 2 : n === 11 ? S.forge : S.stage >= {12: 1, 16: 2, 21: 3, 31: 4}[n]); return Object.keys(L).filter(k=> k.startsWith('map ') && on(+k.slice(4))).flatMap(k=> L[k]).filter(e=> !e[3] || !on(e[3])); }
function vlDraw(el, S, o = {}){
  const kit = vlKit(), view = el.querySelector('.vl-view'), world = el.querySelector('.vl-world'), dock = el.querySelector('.vl-dock'), vr = view.getBoundingClientRect(), dr = dock.getBoundingClientRect(), W = vr.width, H = vr.height, shape = W > H ? 'wide' : 'tall', L = kit.lay[shape], [w, h] = L.size;
  const dpr = devicePixelRatio || 1, cover = Math.max(W / w, H / h), dockTop = dr.top - vr.top, clamp = (v, lo, hi)=> Math.max(lo, Math.min(hi, v));
  let K = Math.ceil(cover * dpr - 1e-6) / dpr; if(W / K < L.need[0] || dockTop / K < L.need[1]) K = cover;
  const left = Math.round(clamp(W / 2 - L.focus * K, W - w * K, 0)), top = Math.round(clamp(dockTop - L.fight * K, H - h * K, 0)), props = vlProps(L, S), places = L.places.filter(p=> S.at[p[0]]);
  world.className = 'vl-world'; world.style.cssText = `--k:${K}px;width:${w * K}px;height:${h * K}px;left:${left}px;top:${top}px`;
  const box = (x, y, bw, bh, z, more)=> `left:${x * K}px;top:${y * K}px;width:${bw * K}px;height:${bh * K}px;z-index:${Math.round(z)};${more || ''}`;
  const pic = (n, x, y, z = y, cls = '', data = '')=>{ const p = kit.pieces[n]; return `<i class="vl-p ${cls}"${data} style="${box(x - p[2], y - p[3], p[0], p[1], z, `background-position:${-p[4] * K}px ${-p[5] * K}px`)}"></i>`; };
  const glow = (x, y, r, cls = '')=> `<i class="vl-glow ${cls}" style="${box(x - r, y - r * .7, r * 2, r * 1.4, 699)}"></i>`, smoke = {'library-1': [-14, -54], forge: [13, -52]};
  const puffs = (n, x, y)=> smoke[n] ? [0, 1, 2].map(i=> `<i class="vl-puff" style="${box(x + smoke[n][0] - 4, y + smoke[n][1] - 7, 7, 6, y + 1, `animation-delay:${-i * 1.5}s`)}"></i>`).join('') : '';
  let t = `<i class="vl-ground"></i><canvas class="vl-under" width="${w}" height="${h}"></canvas>`; const items = [];
  vlLife(shape).glint.forEach(([x, y], i)=>{ t += `<i class="vl-glint" style="${box(x, y, 7 + i % 4, 1, 1, `animation-delay:${-i * .9}s`)}"></i>`; });
  const had = o.was && new Set(vlProps(L, o.was).map(String));
  for(const e of props){ const [n, x, y] = e; items.push([n, x, y]); t += pic(n, x, y, y, kit.pieces[n][6] === 'boat' ? 'vl-bob' : '', ` data-prop="${x},${y}"` + (had && !had.has(String(e)) ? ' data-new' : '')) + puffs(n, x, y);
    if(n === 'campfire-1') t += pic('campfire-2', x, y, y + 1, 'vl-blink') + glow(x, y - 8, 34, 'vl-flick'); if(n === 'lamp-lit' && S.night) t += glow(x + 7, y - 22, 30);
    if(n === 'lighthouse-tall' && S.night) t += `<i class="vl-beam" style="${box(x, y - 100, 190, 36, 697)}"></i>` + glow(x, y - 82, 20);
    if(n === 'statue') t += `<canvas class="vl-face" width="16" height="20" style="${box(x - 8, y - 45, 16, 20, y)}"></canvas>`; }
  const win = [-left / K, -top / K, (W - left) / K, (H - top) / K, (dockTop - top) / K, dr.width < W - 32 ? (dr.left - vr.left - left) / K : -1e6], tags = vlTags(kit, S, places, props, win, K, getComputedStyle(el.querySelector('.vl-plate')).fontFamily);
  places.forEach(([k, x, y])=>{ const n = vlPic(k, S), p = kit.pieces[n], plot = S.at[k] === 1, won = S.won.includes(k), lit = !!S.lit[k], [b, words] = tags[k], name = _t(VL[k].name()), hw = Math.max(p[0], 44 / K)  ; items.push([n, x, y]);
    const staked = o.was && plot && !o.was.at[k]; t += pic(n, x, y, plot ? 1 : y, staked ? 'vl-staked' : '', ` data-pic="${k}"`) + puffs(n, x, y); if(S.night && !plot && k !== 'road') t += glow(x, y - 14, k === 'gate' ? 30 : 42);
    const kind = (plot ? ' is-plot' : '') + (won ? ' is-won' : ''), sign = k === vlSay(S) ? kind : plot && !won ? ' is-hush' + ((villageGo.said || [])[0] === k && villageGo.said[1] > Date.now() ? ' is-shown' : '') : ' is-quiet', x0 = Math.max(x - hw / 2, win[0]), x1 = Math.min(x + hw / 2, win[2]);
    t += `<button type="button" class="vl-hit${kind}" data-vl="${k}" aria-label="${escapeAttr(lit ? vlT('lit', {place: name}) : won ? vlT('open', {place: name}) : words.replace('\n', ' '))}"${plot && !won ? ' aria-disabled="true"' : ''} style="${box(x0, y - p[3], x1 - x0, p[3], 800 + y)}"></button><span class="vl-sg no-i18n${sign}${staked ? ' vl-staked' : ''}" data-vl="${k}" aria-hidden="true" style="${box(b[0], b[1], b[2] - b[0], b[3] - b[1], 800 + y)}"><span>${escapeHtml(words)}${lit ? (o.was && !o.was.lit[k] ? VL_LAMP.replace('vl-lan', 'vl-lan vl-lights') : VL_LAMP) : ''}</span></span>`; });
  if(S.night) vlLife(shape).fly.forEach(([x, y], i)=>{ t += `<i class="vl-fly" style="${box(x, y, 1, 1, 701, `animation-delay:${-i * .8}s`)}"></i>`; });
  world.innerHTML = t + `<div class="vl-dim"></div><canvas class="vl-fx" width="${w}" height="${h}"></canvas>`; el.vl = {S, L, K, places, props, items, pic, box, glow, win}; vlSky(el, !!o.was && JSON.stringify([o.was.at, o.was.stage]) !== JSON.stringify([S.at, S.stage])); vlUnder(world.querySelector('.vl-under'), kit, L, S, items);
  world.onclick = e=>{ vlShoo(el, e.clientX, e.clientY); const b = e.target.closest('[data-vl]'); if(b){ villageGo(b.dataset.vl, world.querySelector(`.vl-sg[data-vl="${b.dataset.vl}"]`)); return; }
    const r = world.getBoundingClientRect(), x = (e.clientX - r.left) / K, y = (e.clientY - r.top) / K, q = props.filter(p=> vlCover(kit, [x - 2, y - 2, x + 2, y + 2], p[0], p[1], p[2]) > 0).sort((a, c)=> c[2] - a[2])[0];
    if(q){ try{ SoundKit.woodKnock(); }catch(e2){} vlOnce(world.querySelector(`[data-prop="${q[1]},${q[2]}"]`), 'vl-hop'); } };
}
function vlPictures(el, S){
  const kit = vlKit(), url = n=> new URL(kit.files[n], document.baseURI).href, night = S.night ? '-night' : '', world = el.querySelector('.vl-world');
  const have = vlPictures.have || (vlPictures.have = new Set()), load = (src, then)=>{ if(have.has(src)){ then(); return; } const im = new Image(); im.onload = ()=>{ have.add(src); then(im); }; im.onerror = ()=> then(im); im.src = src; };
  const g = url('ground-' + (el.vl.L === kit.lay.wide ? 'wide' : 'tall') + night), s = url(S.night ? 'night' : 'day');
  if(have.has(g) && have.has(s)) world.classList.add('is-seen');
  load(g, ()=>{ world.querySelector('.vl-ground').style.backgroundImage = `url("${g}")`; load(s, ()=>{ world.style.setProperty('--sheet', `url("${s}")`); world.classList.add('is-in'); }); });
  const face = world.querySelector('.vl-face'), d = face && getCardDefs()[COS.topOf(COS.stats().cardUse) || 'bear-cub']; if(!d || !d.art) return;
  { const im = new Image(); im.onload = ()=>{ const c = face.getContext('2d'); c.fillStyle = '#2f2013'; c.fillRect(0, 0, 16, 20); try{ c.drawImage(im, 1, 1, 14, 18); if(S.night){ c.fillStyle = 'rgba(16,24,56,.55)'; c.fillRect(0, 0, 16, 20); } }catch(e){} }; im.src = d.art; }
}
function vlLife(shape){ return shape === 'wide' ? {glint: [[96, 60], [108, 84], [126, 62], [98, 230], [120, 214], [96, 248]], fly: [[176, 150], [236, 206], [332, 140], [424, 160], [284, 104], [352, 216]]} : {glint: [[104, 134], [112, 232], [98, 300], [104, 356], [94, 420]], fly: [[180, 220], [230, 290], [150, 360], [276, 330], [220, 430]]}; }
function vlStanding(b){ const t = (b.vl.way.currentTime || 0) / 1000 - b.vl.late, L = b.vl.L; return !!L.up && t > L[4].s && t < L.up; }
function vlUp(b){ [b.vl.way, b.vl.beat].forEach(a=>{ a.currentTime = (b.vl.L.up + .3 + b.vl.late) * 1000; }); }
function vlShoo(el, cx, cy){ el.querySelectorAll('.vl-gull').forEach(b=>{ const r = b.firstChild.getBoundingClientRect(); if(vlStanding(b) && Math.hypot(r.left + r.width / 2 - cx, r.top + r.height / 2 - cy) < 44) vlUp(b); }); }
function vlSky(el, grown){
  const world = el.querySelector('.vl-world'), S = el.vl.S, key = [el.vl.L === vlKit().lay.wide, el.vl.win.map(Math.round)].join(), sky = el.vlSky || (el.vlSky = document.createElement('div')); sky.className = 'vl-sky';
  if(S.night || reducedMotion() || !fxAtLeast('low')){ clearTimeout(sky.t); sky.t = 0; sky.textContent = ''; return; }
  if(sky.key !== key){ sky.key = key; sky.textContent = ''; }
  world.append(sky); if(grown) sky.querySelectorAll('.vl-gull').forEach(b=>{ if(vlStanding(b)) vlUp(b); }); if(!sky.childElementCount && !sky.t) vlGulls(sky, 2);
}
function vlTags(kit, S, places, props, [x0, y0, x1, y1, fight, right], K, fam){
  const big = innerWidth >= 900, pen = document.createElement('canvas').getContext('2d'), wide = (t, px)=>{ pen.font = `800 ${px}px ${fam}`; return pen.measureText(t).width; }, all = places.map(([k, x, y])=> [k, x, y, vlPic(k, S)]).sort((a, b)=> a[2] - b[2]), out = {}, done = [];
  for(const [k, x, y] of all){
    const t = vlSignText(k, S), small = k !== vlSay(S), px = small ? (big ? 14 : 13) : big ? 17 : 15, hh = (big ? 36 : 32) - (small ? 8 : 0), pad = (big ? 30 : 24) - (small ? 10 : 0) + (S.lit[k] ? 22 : 0), cut = [...t].map((c, i)=> c === ' ' ? i : 0).filter(Boolean).sort((a, b)=> Math.abs(a - t.length / 2) - Math.abs(b - t.length / 2))[0]; let best = null;
    for(const lines of cut ? [[t], [t.slice(0, cut), t.slice(cut + 1)]] : [[t]]){ const two = lines.length > 1, w = (Math.max(...lines.map(l=> wide(l, px))) + pad) / K, h = (hh + (two ? 18 : 0)) / K;
      for(const up of [1, -4]) for(let d = 0; d < Math.max(1, w / 2 - 5); d += 2){ const base = d + (two ? 14 : 0) + (up < 0 ? 3 : 0); if(best && best[0] <= base) break;
        for(const dx of d ? [d, -d] : [0]){ const b = [x + dx - w / 2, y + up, x + dx + w / 2, y + up + h], floor = b[2] > right ? fight : y1, over = (a, c)=> Math.max(0, a - c);
          const bad = over(x0 + 1, b[0]) * h + over(b[2], x1 - 1) * h + over(b[3], floor) * w + done.reduce((s, q)=> s + over(Math.min(b[2], q[2] + 1), Math.max(b[0], q[0] - 1)) * over(Math.min(b[3], q[3] + 1), Math.max(b[1], q[1] - 1)), 0) + all.reduce((s, p)=> p[0] === k ? s : s + vlCover(kit, b, p[3], p[1], p[2]), 0);
          const cost = bad * 100 + props.reduce((s, p)=> s + vlCover(kit, b, p[0], p[1], p[2]), 0) * .2 + base; if(!best || cost < best[0] - 1e-6) best = [cost, b, lines.join('\n')]; } } }
    done.push(best[1]); out[k] = [best[1], best[2]]; }
  return out;
}
function vlUnder(c, kit, L, S, items){
  const g = c.getContext('2d'), ell = (cx, cy, rx, ry, f)=>{ for(let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++){ const t = 1 - ((y - cy) / ry) ** 2; if(t > 0){ const w = rx * Math.sqrt(t), a = Math.round(cx - w); f(a, y, Math.round(cx + w) - a + 1); } } }, laid = S.stage > 0;
  const col = (a, n)=> S.night ? n : a, paths = Object.entries(L.paths).filter(([k])=> S.at[k] > 1).map(([, p])=> vlCurve(p)), dot = (x, y, w)=> g.fillRect(x, y, w, 1);
  for(const [dw, dy, a, n] of [[1.6, -.6, '#8f8371', '#3b454d'], [1.2, .8, '#6b6156', '#2e373e'], [0, 0, '#c9985f', '#4e4e53']]){ g.fillStyle = col(a, n); for(const p of paths) p.forEach(([x, y], i)=>{ const r = (laid ? 5.2 : 3.8) + dw + Math.sin(i * 1.7) * .5; ell(x, y + dy, r * 1.25, r * .72, dot); }); }
  if(laid){ g.fillStyle = col('#d8cdb8', '#536470'); for(const p of paths) for(let i = 3; i < p.length - 2; i += 4){ const [x, y] = p[i - 1], [u, v] = p[i + 1], t = Math.hypot(u - x, v - y) || 1; for(const q of [-1, 1]) g.fillRect(Math.round(p[i][0] - (v - y) / t * q * 6.4), Math.round(p[i][1] + (u - x) / t * q * 4.4), 2, 1); } }
  g.fillStyle = 'rgba(24,30,18,.3)'; for(const [n, x, y] of items){ const p = kit.pieces[n]; if(['boat', 'bird', 'port', 'bunting', 'plot', 'bridge'].includes(p[6])) continue; const rx = Math.max(3, p[0] * .36), ry = Math.max(2, rx * .32); ell(x + rx * .3, y - ry * .7, rx, ry, dot); }
}
function vlCurve(p){ const q = [p[0], ...p, p.at(-1)], out = []; for(let i = 1; i < q.length - 2; i++) for(let k = 0; k < 14; k++){ const t = k / 14, [a, b, e, f] = q.slice(i - 1, i + 3); out.push([0, 1].map(j=> .5 * (2 * b[j] + (e[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * e[j] - f[j]) * t * t + (3 * b[j] - a[j] - 3 * e[j] + f[j]) * t ** 3))); } return [...out, p.at(-1)]; }
function vlRun(){ return vlRun.s || (vlRun.s = {}); }
function vlSkip(){ if(vlRun().end) vlRun().end(); }
function vlOnce(e, c){ if(!e) return; e.classList.remove(c); void e.offsetWidth; e.classList.add(c); }
function vlPlay(steps, end){ vlSkip(); const timers = [], fin = ()=>{ timers.forEach(clearTimeout); vlRun().end = null; end(false); const v = document.querySelector('#view-home .vl'); if(v && !v.vl) vlAgain();   }, cue = n=>{ try{ if(n && SoundKit[n] && !document.hidden) SoundKit[n](); }catch(e){} };
  if(reducedMotion() || !fxAtLeast('low') || document.hidden){ steps.forEach(([ms, , c])=>{ if(c) setTimeout(()=> cue(c), ms); }); end(true); return; }
  vlRun().end = fin; steps.forEach(([ms, f, c])=> timers.push(setTimeout(()=>{ cue(c); if(f) f(); }, ms))); timers.push(setTimeout(fin, steps.at(-1)[0])); }
function vlArrive(el, S){
  const first = vlRun().first, seq = tabSwitchSeq, door = villageDoorK; vlRun().first = villageDoorK = '';
  if(S.won.includes(door)){ vlOpening(door, true); return; }
  if(first){ vlRun().seq = seq; if(first === 'new') vlFirst(el, S); else{ vlRun().big = seq; vlWelcome(el, S); } return; }
  if(vlRun().seq === seq || !(S.age > S.stage || S.grow.length)) return;
  if(!lateReady()){ whenLate(()=>{ if(el.isConnected && el.vl && currentTab === 'home') vlArrive(el, villageState()); }); return; }
  if(villageLost === -1) villageLost = seq; if(villageLost === seq) return;
  if(packRevealBusy() || [...document.querySelectorAll('.modal-overlay, .sty-stage')].some(o=> o.getClientRects().length)) return;
  vlRun().seq = seq; if(S.age > S.stage){ vlRun().big = seq; vlComeOfAge(el, S); } else vlGrow(el, S);
}
function vlOpening(k, met){
  const el = document.querySelector('#view-home .vl'), was = villageState(), spot = FEATURE_SPOTS.find(x=> x.key === VL[k].spot); if(!el || !el.vl || !was.won.includes(k)) return;
  const small = vlRun().big === tabSwitchSeq; vlRun().big = vlRun().seq = tabSwitchSeq; vlMark(k); if(!featureUnlocked(spot.key)) unlockFeature(spot.key); if(spot.dialogue) setDialogueFlag('seen:' + spot.dialogue, true);
  const world = el.querySelector('.vl-world'), {L, K, pic, box} = el.vl, [, x, y] = L.places.find(p=> p[0] === k), n = k + '-1', p = vlKit().pieces[n], q = s=> world.querySelector(s); let stands = false, house;
  const stand = ()=>{ stands = true; vlShow(el, villageState(), {was}); nav3Sync(); vlOnce(q(`.vl-sg[data-vl="${k}"]`), 'is-swing'); vlOnce(document.querySelector(`#nav3Tabs [data-n3="${Object.keys(VL_BAR).find(b=> VL_BAR[b] === k)}"]`), 'vl-pop'); };
  const knock = to=> ()=>{ house.style.transform = `translateY(${to}%)`; vlOnce(world, 'vl-bump'); vlDust(x - 22, y - 6, 8, -1); vlDust(x + 22, y - 6, 8, 1); };
  vlPlay(small ? [[0, ()=>{ stand(); vlOnce(q(`[data-pic="${k}"]`), 'vl-settle'); vlDust(x, y - 6, 14, 0); }, 'unlockChime'], [600]] : [
    [0, ()=>{ q(`[data-pic="${k}"]`).classList.add('vl-drop'); q(`.vl-sg[data-vl="${k}"]`).classList.add('is-off'); vlDust(x, y - 14, 12, 0); }, 'lockBreak'],
    [280, ()=>{ q('.vl-dim').insertAdjacentHTML('beforebegin', `<span class="vl-rise" style="${box(x - p[2], y - p[3], p[0], p[1], y)}">${pic(n, p[2], p[3], 1)}</span>`); house = q('.vl-rise > i'); house.style.transform = 'translateY(100%)'; }],
    [330, ()=> knock(62)(), 'markShell'], [650, ()=> knock(30)(), 'markShell'], [970, ()=> knock(0)(), 'markShell'],
    [1250, ()=>{ q('.vl-rise').style.overflow = 'visible'; vlOnce(house, 'vl-settle'); vlBurst(x, y - p[1] * .6, 26); }, 'growthSwell'], [1700, stand, 'unlockChime'],
    [2150, ()=> q('.vl-dim').insertAdjacentHTML('afterend', el.vl.glow(x, y - 14, 44, 'is-now'))], [3200]],
    ()=>{ if(!stands) stand(); const g = q('.vl-glow.is-now'); if(g) g.classList.add('is-gone'); vlGreet(el, k, spot, met); });
}
function vlGreet(el, k, spot, met){
  const world = el.querySelector('.vl-world'), dock = el.querySelector('.vl-dock'), keep = [...dock.childNodes], L = !met && spot.dialogue ? (dialogueScript(spot.dialogue) || {lines: []}).lines : [], line = L.find(l=> l.text), yes = L.find(l=> l.options), who = line && speakerFor(line.who), d = who && who.card && getCardDefs()[who.card], face = who && ['traveller', 'shieldback', 'swiftpaw', 'vesper'].includes(line.who) ? `<img src="${escapeAttr(artUrl('portraits/' + line.who))}" alt="">` : d ? cardIcoHTML(d) : escapeHtml(spot.icon);
  dock.classList.add('vl-greet'); dock.innerHTML = `<span class="vl-foe" aria-hidden="true">${face}</span><p role="status"><small>${escapeHtml(_t(who ? who.name : VL[k].name()))}</small><b>${escapeHtml(line ? _t(line.text) : _t(VL[k].name()))}</b></p><button type="button" class="vl-go">${escapeHtml(yes ? _t(yes.options[0].label) : TX('ui.way-in'))}</button><button type="button" class="vl-x" aria-label="${escapeAttr(_t('Close'))}">✕</button>`;
  const back = ()=>{ dock.classList.remove('vl-greet'); dock.replaceChildren(...keep); el.style.removeProperty('--vl-up'); };
  dock.querySelector('.vl-x').onclick = ()=>{ back(); try{ SoundKit.uiBack(); }catch(e){} };
  dock.querySelector('.vl-go').onclick = ()=>{ back(); VL[k].go(); if(spot.key === 'deck') setTimeout(()=>{ try{ if(releaseHeldPacks()) fxHook('heldPacks', 1); }catch(e){} }, 1200); };
  { const sg = el.querySelector(`.vl-sg[data-vl="${k}"]`), x = world.offsetLeft + sg.offsetLeft, up = x + sg.offsetWidth > dock.offsetLeft && x < dock.offsetLeft + dock.offsetWidth ? Math.min(world.offsetTop + sg.offsetTop + sg.offsetHeight + 8 - dock.offsetTop, dock.offsetWidth > innerWidth - 40 ? 999   : world.offsetTop + world.offsetHeight - el.offsetHeight) : 0; if(up > 0) el.style.setProperty('--vl-up', -up + 'px'); }
  if(!met) dock.querySelector('.vl-go').focus({preventScroll: true});
}
function vlComeOfAge(el, was){
  vlMark(...[1, 2, 3, 4].filter(i=> i <= was.age).map(i=> 'age' + i)); const S = villageState(), world = el.querySelector('.vl-world'), plate = el.querySelector('.vl-plate'), name = TX('ui.vl-age-' + S.stage), line = TX('ui.vl-age-line-' + S.stage);
  const calm = reducedMotion() || !fxAtLeast('low') || document.hidden; vlShow(el, S, {was}); if(!calm) plate.textContent = TX('ui.vl-age-' + was.stage);
  const {L} = el.vl, kit = vlKit(), un = world.querySelector('.vl-under'), news = [...world.querySelectorAll('[data-new]')].map(e=> [e, e.dataset.prop.split(',').map(Number)]).sort((a, b)=> b[1][0] - a[1][0]), homes = [...world.querySelectorAll('[data-pic]')], step = Math.min(320, 1900 / Math.max(1, news.length)), t = 500 + news.length * step;
  const banner = on=>{ let b = el.querySelector('.vl-ban'); if(!on){ if(b) b.remove(); return; } if(!b){ b = document.createElement('div'); b.className = 'vl-ban'; b.setAttribute('role', 'status'); el.appendChild(b); } b.innerHTML = `<div><b>${escapeHtml(name)}</b><small>${escapeHtml(line)}</small></div>`; plate.textContent = name; };
  const gone = vlProps(L, was).filter(e=> !vlProps(L, S).some(x=> String(x) === String(e)));
  let laid = null; if(!calm){ gone.forEach(([n, x, y])=> un.insertAdjacentHTML('afterend', el.vl.pic(n, x, y, y, 'vl-gone') + (n === 'campfire-1' ? el.vl.pic('campfire-2', x, y, y + 1, 'vl-gone vl-blink') + el.vl.glow(x, y - 8, 34, 'vl-gone') : ''))); news.forEach(([e])=>{ e.style.visibility = 'hidden'; }); laid = un.cloneNode(); laid.classList.add('vl-laid'); un.after(laid); vlUnder(laid, kit, L, S, el.vl.items); un.getContext('2d').clearRect(0, 0, un.width, un.height); vlUnder(un, kit, L, was, vlProps(L, was).concat(L.places.filter(p=> S.at[p[0]]).map(([k, x, y])=> [vlPic(k, S), x, y]))); }
  vlPlay([[0, ()=> world.querySelector('.vl-dim').classList.add('is-on'), 'storyLetterbox'], [450, ()=> laid.classList.add('is-on')], ...news.map(([e, [x, y]], i)=> [500 + i * step, ()=>{ e.style.visibility = ''; e.classList.add('vl-pop'); vlDust(x, y - 3, 6, 0); }, 'pawnStep']),
    [t, ()=>{ world.querySelector('.vl-dim').classList.remove('is-on'); world.querySelectorAll('.vl-gone').forEach(x=> x.classList.add('vl-drop')); }], ...homes.map((e, i)=> [t + i * 70, ()=> vlOnce(e, 'vl-hop'), i % 2 ? '' : 'markShell']), [t + 450, ()=>{ banner(true); vlBurst(L.focus, 40, 60, 1); }, 'leaderFanfare'], [t + 1100, ()=> vlBurst(L.focus, 40, 30, 1), 'featherFlutter'], [5300, ()=>{ const b = el.querySelector('.vl-ban'); if(b) b.classList.add('is-off'); }], [5600]],
    still=>{ plate.textContent = name; if(!still){ banner(false); if(laid && laid.isConnected) vlShow(el, S); return; } banner(true); setTimeout(()=> banner(false), 2200); });
}
function vlGrow(el, was){
  const props = JSON.stringify(el.vl.L), k = was.grow.find(g=> g !== 'forge' || props.includes('"forge"')); if(was.grow.includes('forge') && k !== 'forge' && !props.includes('"forge"')) vlMark('forge'); if(!k) return;
  vlMark(k === 'forge' ? 'forge' : k + '2'); const world = el.querySelector('.vl-world'), S = villageState(), at = k === 'forge' ? null : el.vl.L.places.find(p=> p[0] === k); let done = false;
  const grown = ()=>{ done = true; vlShow(el, S, {was}); [world.querySelector(`[data-pic="${k}"]`), ...world.querySelectorAll('[data-new]')].forEach(e=>{ if(!e) return; vlOnce(e, 'vl-pop'); if(e.dataset.prop){ const [x, y] = e.dataset.prop.split(',').map(Number); vlDust(x, y - 4, 14, 0); } }); if(at){ vlDust(at[1] - 18, at[2] - 5, 12, -1); vlDust(at[1] + 18, at[2] - 5, 12, 1); } };
  vlPlay([[0, ()=> vlOnce(world.querySelector(`[data-pic="${k}"]`), 'vl-duck'), 'growthSwell'], [230, grown], [1200]], ()=>{ if(!done) vlShow(el, S); });
}
function vlFirst(el, S){
  const world = el.querySelector('.vl-world'), view = el.querySelector('.vl-view'), K = el.vl.K, fire = [...world.querySelectorAll('.vl-blink:not(.is-b), .vl-flick')].filter(e=> !e.closest('.vl-gull')), w = Math.ceil(view.clientWidth * .62 / K), h = Math.ceil(view.clientHeight / K);
  const half = right=>{ const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = w; c.height = h; c.className = 'vl-leaves' + (right ? ' is-r' : '');
    const edge = y=> w - 8 - 7 * Math.abs(Math.sin(y / 11)) - 5 * Math.abs(Math.sin(y / 4.3)); g.fillStyle = '#3c4a22'; for(let y = 0; y < h; y++) g.fillRect(right ? w - edge(y) + 3 : 0, y, edge(y) - 3, 1);
    for(let i = 0, n = w * h / 9; i < n; i++){ const deep = i / n, y = Math.random() * h | 0, x = Math.random() * edge(y) | 0, a = 3 + (i % 3), X = right ? w - x - a : x; g.fillStyle = ['#2f3a1c', '#3c4a22', '#4d5d2a', '#6e7439', '#8b9249'][Math.min(4, deep * 4 + Math.random() * 1.4 | 0)]; g.fillRect(X, y, a, 2); g.fillRect(X + 1, y - 1, a - 2, 4); }
    return c; };
  const off = ()=>{ el.querySelectorAll('.vl-leaves').forEach(x=> x.remove()); fire.forEach(e=>{ e.style.opacity = ''; }); };
  vlPlay([[0, ()=>{ fire.forEach(e=>{ e.style.opacity = 0; }); view.append(half(0), half(1)); }, 'storyArrive'], [60, ()=> el.querySelectorAll('.vl-leaves').forEach(x=> x.classList.add('is-open'))],
    [760, ()=>{ fire.forEach(e=>{ e.style.opacity = ''; }); const f = el.vl.props.find(p=> p[0] === 'campfire-1'); if(f) vlBurst(f[1], f[2] - 8, 14); }], [1200]], off);
}
function vlAdd(n, f){ if(reducedMotion()) return; const ps = vlRun().ps || (vlRun().ps = []); while(n-- > 0 && ps.length < 90) ps.push(f()); if(!vlRun().raf) vlRun().raf = requestAnimationFrame(vlTick); }
function vlRnd(a, b){ return a + Math.random() * (b - a); }
function vlDust(x, y, n, d){ vlAdd(n, ()=> ({x: x + vlRnd(-6, 6), y: y + vlRnd(-2, 2), vx: vlRnd(-20, 20) + d * 20, vy: vlRnd(-18, -3), g: 22, t: vlRnd(.3, .6), s: Math.random() < .4 ? 1 : 2, c: ['#e8dcb8', '#c9b483', '#c9985f'][Math.random() * 3 | 0]})); }
function vlBurst(x, y, n, rain){ vlAdd(n, ()=> rain ? {x: x + vlRnd(-180, 180), y: vlRnd(-20, 80), vx: vlRnd(-14, 8), vy: vlRnd(26, 54), g: 0, t: vlRnd(1.8, 3), s: Math.random() < .4 ? 2 : 3, w: 1, c: ['#f2c94c', '#e8a04a', '#b84a2e', '#a8b565', '#fff6e4'][Math.random() * 5 | 0]} : {x, y, vx: vlRnd(-66, 66), vy: vlRnd(-80, -12), g: 130, t: vlRnd(.5, 1), s: Math.random() < .6 ? 1 : 2, c: ['#f2c94c', '#fff6e4', '#e8a04a', '#a8b565'][Math.random() * 4 | 0]}); }
function vlTick(t){
  vlRun().raf = 0; const c = document.querySelector('.vl-fx'); if(!c || document.hidden || currentTab !== 'home'){ vlRun().ps = []; return; }
  if(t - (vlRun().last || 0) < 32){ vlRun().raf = requestAnimationFrame(vlTick); return; } const dt = Math.min(.05, (t - (vlRun().last || t)) / 1000), g = c.getContext('2d'); vlRun().last = t; g.clearRect(0, 0, c.width, c.height);
  vlRun().ps = vlRun().ps.filter(p=> (p.t -= dt) > 0); for(const p of vlRun().ps){ p.vy += p.g * dt; p.x += (p.vx + (p.w ? Math.sin(p.t * 5) * 18 : 0)) * dt; p.y += p.vy * dt; g.fillStyle = p.c; if(p.w){ const flat = Math.sin(p.t * 7) > 0; g.fillRect(p.x | 0, p.y | 0, flat ? p.s + 1 : p.s - 1, flat ? p.s - 1 : p.s + 1); }   else g.fillRect(p.x | 0, p.y | 0, p.s, p.s); }
  if(vlRun().ps.length) vlRun().raf = requestAnimationFrame(vlTick); }
function vlWelcome(el, S){
  const world = el.querySelector('.vl-world'), dim = world.querySelector('.vl-dim'), {places, K} = el.vl, doors = places.filter(p=> S.at[p[0]] > 1).sort((a, b)=> b[1] - a[1]), step = 1700 / doors.length, tag = k=> world.querySelector(`.vl-sg[data-vl="${k}"]`), r = 46 * K;
  vlPlay([[0, ()=>{ dim.classList.add('is-on'); doors.forEach(([k])=> tag(k).classList.add('is-off')); }, 'dawnChime'], ...doors.map(([k, x, y], i)=> [450 + i * step, ()=>{ dim.insertAdjacentHTML('afterend', `<i class="vl-glow is-now" style="left:${x * K - r}px;top:${(y - 14) * K - r * .7}px;width:${r * 2}px;height:${r * 1.4}px"></i>`); tag(k).classList.remove('is-off'); tag(k).classList.add('is-swing'); }, i % 2 ? '' : 'pawnStep']), [2250, ()=> dim.classList.remove('is-on')], [2600]],
    ()=>{ dim.classList.remove('is-on'); world.querySelectorAll('.vl-glow.is-now').forEach(x=> x.classList.add('is-gone')); doors.forEach(([k])=> tag(k).classList.remove('is-off')); });
}
function villageAges(){ const now = villageAge();
  bwSheet({title: TX('ui.vl-grows'), body: `<p class="panel-sub">${escapeHtml(TX('ui.vl-grows-sub'))}</p><ol class="vl-ages">${VL_AGES.map((n, i)=>{ if(i > now + 1) return ''; return `<li class="${i === now ? 'is-now' : i > now ? 'is-next' : ''}"${i === now ? ' aria-current="step"' : ''}><span aria-hidden="true">${i > now ? '🔒' : '🏘️'}</span><span><b>${escapeHtml(TX('ui.vl-age-' + i))}</b><small>${escapeHtml(TX('ui.vl-age-line-' + i))}</small></span>${i > now ? `<em>${escapeHtml(TX('ui.vl-after', {n}))}</em>` : ''}</li>`; }).join('')}</ol>`}); }
