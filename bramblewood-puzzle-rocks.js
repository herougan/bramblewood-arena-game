// 2027-01-02 (package PUZZLE3, step B; owner 02:48: "moving rocks around so that ... something more interesting than a ball, can find the exit"): the board of "move the stones".
// In the lazy group `puzzle`, after bramblewood-puzzle-ui.js (assemble_arena.py). Rules, solver and stars: BramblewoodPuzzle.rock; boards: canonical/puzzles.json `rocks`; how
// they were found: tools/puzzle/rocks_2027_01_02.js; art: tools/art/pz_rocks_2027_01_02.py. Three beats of "Where did the river go?" (docs/design/puzzle3-log-2027-01-02.md).
var PK_KEY = 'bramblewood_pz_rocks_v1', PK_HINT_MS = 120000, PK_DIR = {ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3, w: 0, d: 1, s: 2, a: 3};
// the unfinished boards, on this device only: {puzzle id: {m: 'URDL' letters, ms: time on the board}}; a reload, a call or a lost connection goes on from here
function pkLoad(){ try{ const o = JSON.parse(localStorage.getItem(PK_KEY)); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; }catch(e){ return {}; } }
function pkStore(id, v){ const o = pkLoad(); if(v) o[id] = v; else delete o[id]; try{ localStorage.setItem(PK_KEY, JSON.stringify(o)); }catch(e){} }
function pkStyle(){
  if(document.getElementById('pkStyle')) return; const s = document.createElement('style'); s.id = 'pkStyle';
  s.textContent = `
.pz-rocks{justify-content:safe center;}
.pz-rocks .way-say{min-height:64px; width:min(460px, 100%); gap:10px;} .pz-rocks .way-say img{width:56px; height:56px;} .pz-rocks .way-say p{font-size:16px; line-height:1.35; text-shadow:0 1px 3px rgba(0,0,0,.9);}
.pz-screen.pz-rocks > .pk-board{position:relative; flex:none; width:calc(var(--t) * var(--w)); max-width:none; height:calc(var(--t) * var(--h)); border-radius:12px; overflow:hidden; touch-action:none; user-select:none; -webkit-user-select:none; cursor:pointer; box-shadow:0 0 0 4px #3a2a1a, 0 0 0 6px #e0b85a, 0 12px 26px rgba(0,0,0,.55);}
.pk-board:focus-visible{outline:3px solid #fff4dc; outline-offset:8px;}
.pk-board canvas{position:absolute; inset:0; width:100%; height:100%; image-rendering:pixelated;}
.pk-s{position:absolute; left:0; top:0; width:var(--t); height:var(--t); transform:translate(calc(var(--x) * var(--t)), calc(var(--y) * var(--t))); transition:transform .13s linear; pointer-events:none;}
.pk-s.is-stone{transition:transform .17s cubic-bezier(.3,.6,.4,1);} .pk-s.is-new{transition:none;}
.pk-i{position:absolute; inset:0; image-rendering:pixelated; background:var(--sheet) calc(var(--t) * -1 * var(--c)) calc(var(--t) * -3) / calc(var(--t) * 10) calc(var(--t) * 17 / 3) no-repeat;}
.pk-s.is-hero{z-index:5;} .pk-s.is-hero .pk-i, .pk-hero{inset:-24% -12% 0; width:auto; height:auto; background-position:calc(var(--u) * -1 * var(--c)) calc(var(--u) * -3); background-size:calc(var(--u) * 7.5) calc(var(--u) * 4.25); --u:calc(var(--t) * 1.24);}
.pk-s.is-hero::before{content:""; position:absolute; inset:-14% -22%; border-radius:50%; background:radial-gradient(closest-side, rgba(255,246,214,.55), rgba(255,246,214,0));} .pk-s.is-hero .pk-i{transform-origin:50% 100%;} .pk-s.is-left .pk-i{scale:-1 1;}
.pk-hero{position:relative; display:block; width:var(--u) !important; height:var(--u) !important; margin:0 auto; background-image:var(--sheet); background-repeat:no-repeat; image-rendering:pixelated; --t:76px;}
.pk-s.is-item .pk-i{animation:pkBob 2.4s ease-in-out infinite;} .pk-s.is-item::before{content:""; position:absolute; inset:-20%; border-radius:50%; background:radial-gradient(closest-side, rgba(255,226,140,.6), rgba(255,214,110,0)); animation:pzLight 2.4s ease-in-out infinite;}
.pk-dark{position:absolute; inset:0; z-index:6; pointer-events:none; transition:opacity .9s; background:radial-gradient(circle at calc((var(--x) + .5) * var(--t)) calc((var(--y) + .5) * var(--t)), rgba(5,7,16,0) 0, rgba(5,7,16,.1) calc(var(--t) * 1.5), rgba(5,7,16,.58) calc(var(--t) * 3.6));} .is-got .pk-dark{opacity:.25;}
.pk-flood{position:absolute; inset:0; pointer-events:none; clip-path:circle(0 at var(--fx) var(--fy)); background:repeating-linear-gradient(174deg, rgba(190,236,240,.5) 0 3px, rgba(190,236,240,0) 3px 17px), rgba(48,128,150,.72);}
.pk-arrow{z-index:7;} .pk-arrow .pk-i{rotate:calc(var(--d) * 90deg); animation:pkPoint 1s ease-in-out infinite;} .pk-ring{position:absolute; inset:2px; border-radius:50%; box-shadow:0 0 0 3px #ffd56e; animation:pzLight 1.2s ease-in-out infinite;}
.pk-line{min-height:42px; margin:0; display:flex; align-items:center; justify-content:center; gap:10px; text-align:center; font-size:15px; line-height:1.35; text-shadow:0 1px 3px rgba(0,0,0,.9);} .pk-line.is-tip{color:#ffd56e; font-weight:800;}
.pk-line button{min-height:44px; padding:6px 10px; border:0; background:none; color:#ffe9bd; font:700 14px/1.2 inherit; text-decoration:underline; cursor:pointer;}
.pk-acts{display:flex; justify-content:center; gap:10px;} .pk-acts button{min-height:48px; min-width:0; flex:1 1 0; padding:6px 10px; border:0; border-radius:14px; background:rgba(255,233,189,.17); color:#ffe9bd; font:800 16px/1.15 'Baloo 2',system-ui,sans-serif; cursor:pointer;} .pk-acts button:disabled{opacity:.4; cursor:default;}
.pk-acts .is-call{background:#f0b93f; color:#2b1a08; position:relative;} .pk-acts .is-call::after{content:''; position:absolute; inset:-5px; border-radius:inherit; border:4px solid rgba(255,213,110,.8); pointer-events:none; animation:pkCall 1s ease-in-out infinite;} .pk-acts button:focus-visible, .pk-line button:focus-visible{outline:3px solid #fff4dc; outline-offset:2px;}
.pz-rw .way-say{min-height:0; margin:0 auto 10px; max-width:420px; text-align:left;} .pz-rw .way-say img{width:56px; height:56px;} .pz-rw .way-say p{font-size:16px; color:#fff4dc;}
@keyframes pkBob{0%,100%{translate:0 0;} 50%{translate:0 -8%;}} @keyframes pkPoint{0%,100%{translate:0 0;} 50%{translate:calc(var(--dx) * 7px) calc(var(--dy) * 7px);}} @keyframes pkCall{0%,100%{opacity:1;} 50%{opacity:0;}}
@media (min-width:900px){ .pz-rocks h2{font-size:26px;} }
@media (max-height:699px){ .pz-screen.pz-rocks{gap:6px; padding-top:8px; padding-bottom:8px;} .pz-screen.pz-rocks > h2{font-size:22px;} .pz-rocks .way-say{min-height:56px;} .pz-rocks .way-say img{width:44px; height:44px;} .pz-rocks .way-say p{font-size:14px; line-height:1.25;} .pk-line{min-height:36px; font-size:14px;} }
@media (prefers-reduced-motion: reduce){ .pk-s, .pk-dark{transition:none;} .pk-i, .pk-ring, .pk-acts .is-call::after, .pk-s.is-item::before{animation:none !important;} } html[data-fx="none"] .pk-s{transition:none;} html[data-fx="none"] :is(.pk-i, .pk-ring){animation:none !important;} html[data-fx="none"] .pk-acts .is-call::after, html[data-fx="none"] .pk-s.is-item::before{animation:none !important;}
`; document.head.appendChild(s);
}
function pkSay(who, text){ // a line with its speaker's face, as in the wayside scenes
  const sp = speakerFor(who), d = sp && sp.card && getCardDefs()[sp.card], pt = sp && window.StoryUI && StoryUI.portrait ? StoryUI.portrait(who, sp.art || (d && d.art)) : null;
  return `<div class="way-say">${pt && pt.src ? `<img class="${pt.cut ? '' : 'is-round'}" src="${escapeAttr(pt.src)}" alt="">` : ''}<p>${sp ? `<b>${escapeHtml(sp.name)}</b>` : ''}<span>${escapeHtml(text)}</span></p></div>`; }
function pkPaint(cv, L, look){ // ground, walls and ditches, once, in the sheet's own pixels
  const im = new Image(); im.onload = ()=>{ const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    for(let y = 0; y < L.h; y += 2) for(let x = 0; x < L.w; x += 2){ const fx = x % 4 ? -1 : 1, fy = y % 4 ? -1 : 1; g.setTransform(fx, 0, 0, fy, x * 24 + (fx < 0 ? 48 : 0), y * 24 + (fy < 0 ? 48 : 0)); g.drawImage(im, look * 48, 0, 48, 48, 0, 0, 48, 48); }
    g.setTransform(1, 0, 0, 1, 0, 0); const put = (i, sx, sy)=> g.drawImage(im, sx, sy, 24, 24, i % L.w * 24, Math.floor(i / L.w) * 24, 24, 24);
    for(let i = 0; i < L.w * L.h; i++){ const x = i % L.w, y = Math.floor(i / L.w); if(!look && !L.wall.has(i) && (x * 5 + y * 3) % 7 === 0){ g.fillStyle = '#7f9446'; g.fillRect(x * 24 + 5, y * 24 + 15, 1, 3); g.fillRect(x * 24 + 7, y * 24 + 14, 1, 4); }
      if(L.ditch.has(i)) put(i, 24, 72); else if(L.wall.has(i)){ g.fillStyle = 'rgba(20,12,6,.28)'; g.fillRect(x * 24 + 1, y * 24 + 19, 22, 5); put(i, (look * 3 + (x * 7 + y * 5) % 3) * 24, 48); } } };
  im.src = wayArtUrl('pz-rocks'); }
function pzRocks(p, onClose){
  pzStyle(); wayStyle(); pkStyle(); document.getElementById('pzScreen')?.remove();
  const R = BramblewoodPuzzle.rock, c = p.content, L = R.board(p), N = 'URDL', kept = pkLoad()[p.id] || {}, back = document.activeElement, T = k=> TX(p[k]) /* in, need, out */;
  let moves = [...String(kept.m || '')].map(k=> N.indexOf(k)), ms = Math.max(0, +kept.ms || 0), s = R.play(L, moves), over = false, stuck = false, queue = [], timer = 0, left = false;
  if(!s || R.done(L, s)){ moves = []; s = L.start; } // an odd save starts again
  const scr = document.createElement('div'); scr.id = 'pzScreen'; scr.className = 'pz-screen pz-rocks'; scr.tabIndex = -1; scr.setAttribute('role', 'dialog'); scr.setAttribute('aria-modal', 'true'); scr.setAttribute('aria-label', TX(p.title));
  scr.innerHTML = `${wayBackHTML(p.mapId)}<button type="button" class="pz-x" aria-label="${escapeAttr(TX('ui.pz-close'))}">✕</button><h2>${escapeHtml(TX(p.title))}</h2>${pkSay(c.who, T('in'))}
    <div class="pk-board" tabindex="0" role="application" aria-label="${escapeAttr(TX('ui.pk-aria'))}" style="--w:${L.w}; --h:${L.h}; --sheet:url('${escapeAttr(wayArtUrl('pz-rocks'))}')"><canvas width="${L.w * 24}" height="${L.h * 24}" aria-hidden="true"></canvas></div>
    <p class="pk-line" aria-live="polite"></p><div class="pk-acts"><button type="button" data-k="undo">${escapeHtml(TX('ui.pk-undo-b'))}</button><button type="button" data-k="again">${escapeHtml(TX('ui.pk-again-b'))}</button><button type="button" data-k="hint" hidden>${escapeHtml(TX('ui.pk-hint-b'))}</button></div>
    <button type="button" class="way-alt" data-k="skip">${escapeHtml(TX('ui.pk-skip'))}</button>`;
  const bd = scr.querySelector('.pk-board'), line = scr.querySelector('.pk-line'), act = k=> scr.querySelector(`[data-k="${k}"]`), xy = (el, i)=>{ el.style.setProperty('--x', i % L.w); el.style.setProperty('--y', Math.floor(i / L.w)); };
  const sprite = (cls, cell, i)=>{ const e = document.createElement('span'); e.className = 'pk-s is-new ' + cls; e.innerHTML = `<i class="pk-i" style="--c:${cell}"></i>`; xy(e, i); bd.appendChild(e); return e; };
  const exit = sprite('is-exit', c.exit === 'mother' ? 1 : c.exit === 'door' ? 5 : 7, L.b); if(c.exit === 'mother') exit.classList.add('is-hero', 'is-left');
  const item = L.a >= 0 ? sprite('is-item', c.item, L.a) : null, stones = L.start.st.map(i=> ({i, el: sprite('is-stone', 0, i)})), steps = [], hero = sprite('is-hero', c.hero[0], L.start.at), face = hero.firstChild, cell = (e, k)=> e.firstChild.style.setProperty('--c', k);
  const dark = c.exit === 'door' ? bd.appendChild(Object.assign(document.createElement('i'), {className: 'pk-dark'})) : null;
  const fit = ()=>{ const dpr = devicePixelRatio || 1, w = Math.min(innerWidth - 24, 620) / L.w, h = (innerHeight - (innerHeight < 700 ? 286 : 330)) / L.h, m = Math.min(w, h); bd.style.setProperty('--t', Math.max(36, Math.min(96, Math.floor(m * dpr / 24) * 24 / dpr || 0) >= 44 ? Math.min(96, Math.floor(m * dpr / 24) * 24 / dpr) : m) + 'px'); }; // whole multiples of the 24 px art in the screen's own pixels, where that leaves a finger's width
  const say = (t, tip)=>{ line.classList.toggle('is-tip', !!tip); line.textContent = t || ''; }, sfx = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} };
  const save = ()=> pkStore(p.id, {m: moves.map(d=> N[d]).join(''), ms});
  const arrowOff = ()=> bd.querySelectorAll('.pk-arrow').forEach(e=> e.remove()), arrow = (i, d)=>{ arrowOff(); const e = sprite('pk-arrow', 9, i); e.style.setProperty('--d', d); e.style.setProperty('--dx', [0, 1, 0, -1][d]); e.style.setProperty('--dy', [-1, 0, 1, 0][d]); e.insertAdjacentHTML('beforeend', '<i class="pk-ring"></i>'); };
  // the pointers: three the first time a board opens, one more at the first ditch; each goes when it is done, all with one tap
  const TIPS = [['pz-walk', 'ui.pk-walk', ()=> moves.length > 0], ['pz-push', 'ui.pk-push', ()=> s.n > 0], ...(L.ditch.size ? [['pz-ditch', 'ui.pk-ditch', ()=> s.dry.length > 0]] : []), ['pz-back', 'ui.pk-back', ()=> undone || s.n > 1]]; let undone = false;
  const tip = ()=> TIPS.find(t=> !coachSeen.has(t[0]));
  const tell = ()=>{ if(over) return; TIPS.forEach(t=>{ if(!coachSeen.has(t[0]) && t[2]()) markCoachSeen(t[0]); }); const t = tip(); act('undo').classList.toggle('is-call', stuck || (!!t && t[0] === 'pz-back')); arrowOff();
    if(stuck) return say(TX('ui.pk-stuck'), true); if(!t) return say(TX('ui.pk-count', {n: s.n, m: c.par}));
    say(TX(t[1]), true); const b = document.createElement('button'); b.type = 'button'; b.textContent = _t('Skip'); b.onclick = ()=>{ TIPS.forEach(x=> markCoachSeen(x[0])); tell(); bd.focus({preventScroll: true}); }; line.appendChild(b);
    if(t[0] === 'pz-walk' || t[0] === 'pz-push'){ const go = R.solve(L, s), q = go && nextPush(go.path); if(t[0] === 'pz-walk' && go) arrow(R.next(L, s.at, go.path[0]), go.path[0]); else if(q) arrow(q.at, q.d); } };
  const nextPush = path=>{ let z = s; for(const d of path){ const n = R.move(L, z, d); if(n.n > z.n) return {at: n.at, d}; z = n; } return null; };
  function draw(jump){ // the sprites go to the state's places; jump: no glide
    const want = s.st.slice(), free = []; stones.forEach(x=>{ x.el.classList.toggle('is-new', !!jump); const k = want.indexOf(x.i); if(k >= 0) want.splice(k, 1); else free.push(x); });
    free.forEach(x=>{ const k = want.shift(); x.i = k == null ? -1 : k; x.el.hidden = k == null; if(k != null) xy(x.el, k); });
    steps.splice(0).forEach(e=> e.remove()); s.dry.forEach(i=>{ const e = sprite('is-dry', 2, i); steps.push(e); bd.insertBefore(e, hero); });
    hero.classList.toggle('is-new', !!jump); xy(hero, s.at); cell(hero, c.hero[s.got && L.a >= 0 ? 1 : 0]); if(item) item.hidden = s.got; if(c.exit === 'door') cell(exit, s.got ? 6 : 5); bd.classList.toggle('is-got', s.got && L.a >= 0); if(dark) xy(dark, s.at);
    act('undo').disabled = act('again').disabled = !moves.length; }
  const hop = (k)=>{ if(!pzCalm()) face.animate(k, {duration: 150, easing: 'ease-out'}); };
  function step(d){ const was = s, n = R.move(L, s, d); if(d === 1 || d === 3) hero.classList.toggle('is-left', d === 3);
    if(!n){ queue = []; const to = R.next(L, s.at, d); hop([{translate: '0 0'}, {translate: `${[0, 12, 0, -12][d]}% ${[-12, 0, 12, 0][d]}%`}, {translate: '0 0'}]); if(s.st.includes(to)) sfx('dullTap'); return false; }
    s = n; moves.push(d); const pushed = n.n > was.n;
    if(pushed){ const from = n.at, to = R.next(L, from, d), x = stones.find(z=> z.i === from); if(x){ x.i = to; x.el.classList.remove('is-new'); xy(x.el, to); if(n.dry.length > was.dry.length){ setTimeout(()=>{ if(!left){ draw(); sfx('dullTap'); } }, 170); } } sfx('crateThunk'); stuck = !R.solve(L, s); }
    hero.classList.remove('is-new'); xy(hero, s.at); if(dark) xy(dark, s.at); hop([{transform: 'none'}, {transform: pushed ? 'scale(1.1,.9)' : 'translateY(-16%) scale(.96,1.05)', offset: .5}, {transform: 'none'}]);
    if(n.got && !was.got){ sfx('crystalTing'); draw(); }
    act('undo').disabled = act('again').disabled = false; if(stuck) queue = []; save(); if(R.done(L, s)) return win(), false;
    if(s.at === L.b && !s.got){ say(T('need'), true); queue = []; return false; } tell(); return true; }
  const pump = ()=>{ timer = 0; if(over || left || !queue.length) return; if(step(queue.shift()) !== false && queue.length) timer = setTimeout(pump, pzCalm() ? 0 : 135); else if(queue.length) queue = []; };
  const go = ds=>{ if(over) return; queue = ds; if(!timer) pump(); };
  const walk = to=>{ const seen = new Map([[s.at, []]]), q = [s.at]; while(q.length){ const at = q.shift(); if(at === to) return seen.get(at); for(let d = 0; d < 4; d++){ const n = R.next(L, at, d); if(n < 0 || seen.has(n) || s.st.includes(n)) continue; const t = R.move(L, Object.assign({}, s, {at}), d); if(t){ seen.set(n, seen.get(at).concat([d])); q.push(n); } } } return null; };
  const tapAt = i=>{ const d = [0, 1, 2, 3].find(k=> R.next(L, s.at, k) === i); if(d != null) return go([d]); const w = walk(i); if(w) return go(w); // a place to go, or the stone beside you; a far stone: walk up to it
    if(s.st.includes(i)){ const best = [0, 1, 2, 3].map(k=> walk(R.next(L, i, k))).filter(Boolean).sort((a, b)=> a.length - b.length)[0]; if(best && best.length) go(best); } };
  const undo = all=>{ if(over || !moves.length) return; queue = []; let k = 0, z = L.start; if(!all) moves.forEach((d, i)=>{ const n = R.move(L, z, d); if(n.n > z.n) k = i; z = n; }); // to just before the last push: one tap undoes a dead end
    moves = moves.slice(0, k); s = R.play(L, moves); stuck = s.n > 0 && !R.solve(L, s); undone = true; draw(); save(); tell(); sfx('uiClick'); };
  const hint = ()=>{ if(stuck) return tell(); const a = R.solve(L, s), q = a && nextPush(a.path); if(q){ tell(); arrow(q.at, q.d); say(TX('ui.pk-hint'), true); } else if(a) say(TX('ui.pk-hint-go'), true); };
  async function win(){ over = true; arrowOff(); clearInterval(clock); const n = s.n, before = pzLoad().s[p.id], x0 = loadXp().xp; draw(); say(''); scr.querySelectorAll('.pk-acts button, [data-k="skip"]').forEach(b=> b.disabled = true);
    const paid = pzSolve(p, {won: true, pushes: n}); pkStore(p.id); // saved before anything moves: closing now loses nothing
    if(!pzCalm()){ await sleep(150); if(c.exit === 'mother') [hero, exit].forEach((e, k)=> e.firstChild.animate([{transform: 'none'}, {transform: 'translateY(-26%) scale(.95,1.06)'}, {transform: 'none'}, {transform: 'translateY(-16%)'}, {transform: 'none'}], {duration: 620, delay: k * 120, easing: 'ease-in-out'}));
      if(c.exit === 'door'){ sfx('crystalTing'); face.animate([{opacity: 1, transform: 'none'}, {opacity: 0, transform: 'translateY(-20%) scale(.7)'}], {duration: 520, fill: 'forwards'}); }
      if(c.exit === 'spring') await pkFlood(bd, L, exit, hero); else await sleep(700); }
    const out = await paid, xp = (before ? 0 : 50) + (out.stars >= 3 && !(before && before.stars >= 3) ? 25 : 0); soonCheckMilestones(); if(left) return;
    pzEnd(p, {won: true, out, xp, finds: `<i class="pk-hero" aria-hidden="true" style="--c:${c.hero[1]}; --sheet:url('${escapeAttr(wayArtUrl('pz-rocks'))}')"></i>`, rows: pkSay(c.who, T('out')), line: TX('ui.pk-count', {n, m: c.par}), retry: out.stars < 3 || n > c.par ? ()=> { close(true); pzRocks(p, onClose); } : null,
      leave: ()=>{ close(); pl1NoteXpForMap({mode: 'puzzle', winner: 1, xpBefore: x0}); }}); }
  const skip = async ()=>{ close(true); const S = wayScene({map: p.mapId, art: c.art, word: '🪨', name: TX(p.title), move: 'hop'}); await S.ask({who: c.who, text: T('out')}, [TX('ui.way-back')]); S.close(); if(onClose) onClose(); }; // the story goes on; the stones wait on the map
  const close = quiet=>{ if(left) return; left = true; clearInterval(clock); clearTimeout(timer); if(!over) save(); scr.remove(); document.body.classList.remove('pz-open'); document.removeEventListener('keydown', key, true); removeEventListener('resize', fit); if(!quiet){ try{ back && back.isConnected && back.focus({preventScroll: true}); }catch(e){} if(onClose) onClose(); } };
  const key = e=>{ if(document.querySelector('.pz-rw, .rr-stage') || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, d = PK_DIR[k];
    if(k === 'Escape'){ e.stopPropagation(); close(); } else if(d != null){ e.preventDefault(); e.stopPropagation(); go([d]); } else if(k === 'z' || k === 'Backspace' || k === 'u'){ e.preventDefault(); undo(); }
    else if(k === 'Tab'){ const f = [bd, ...scr.querySelectorAll('button:not(:disabled):not([hidden])')], i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } };
  let down = null; const where = e=>{ const r = bd.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * L.w), y = Math.floor((e.clientY - r.top) / r.height * L.h); return x < 0 || y < 0 || x >= L.w || y >= L.h ? -1 : y * L.w + x; };
  bd.addEventListener('pointerdown', e=>{ down = [e.clientX, e.clientY]; try{ bd.setPointerCapture(e.pointerId); }catch(_){} });
  bd.addEventListener('pointermove', e=>{ if(!down) return; const dx = e.clientX - down[0], dy = e.clientY - down[1]; if(Math.max(Math.abs(dx), Math.abs(dy)) < 26) return; down = [e.clientX, e.clientY]; down.slid = true; go([Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 1 : 3 : dy > 0 ? 2 : 0]); }); // a long swipe walks on, a place at a time
  bd.addEventListener('pointerup', e=>{ const d = down; down = null; if(d && !d.slid){ const i = where(e); if(i >= 0) tapAt(i); } }); bd.addEventListener('pointercancel', ()=>{ down = null; });
  scr.addEventListener('click', e=>{ if(e.target.closest('.pz-x')) return close(); const b = e.target.closest('[data-k]'); if(!b || over) return; ({undo: ()=> undo(), again: ()=> undo(true), hint, skip})[b.dataset.k](); });
  const clock = setInterval(()=>{ if(!scr.isConnected || document.hidden || over) return; ms += 1000; if(ms >= PK_HINT_MS) act('hint').hidden = false; if(ms % 10000 === 0) save(); }, 1000);
  document.body.appendChild(scr); document.body.classList.add('pz-open'); document.addEventListener('keydown', key, true); addEventListener('resize', fit); fit(); pkPaint(bd.querySelector('canvas'), L, c.look);
  stuck = s.n > 0 && !R.solve(L, s); act('hint').hidden = ms < PK_HINT_MS; draw(true); tell(); bd.focus({preventScroll: true}); requestAnimationFrame(()=> bd.querySelectorAll('.is-new').forEach(e=> e.classList.remove('is-new')));
}
// the spring wakes: water runs over the whole dry bed, lifts the mat, turns, and goes back under the ground
async function pkFlood(bd, L, exit, hero){
  const f = document.createElement('i'), x = (L.b % L.w + .5) / L.w * 100 + '%', y = (Math.floor(L.b / L.w) + .5) / L.h * 100 + '%'; f.className = 'pk-flood'; f.style.setProperty('--fx', x); f.style.setProperty('--fy', y); bd.insertBefore(f, bd.children[1]); exit.firstChild.style.setProperty('--c', 8);
  try{ SoundKit.drip && SoundKit.drip(); SoundKit.splash && SoundKit.splash(); }catch(e){} const at = r=> `circle(${r}% at ${x} ${y})`;
  f.animate([{clipPath: at(0), backgroundPosition: '0 0'}, {clipPath: at(140), backgroundPosition: '40px 26px', offset: .42}, {clipPath: at(140), backgroundPosition: '60px 40px', offset: .62}, {clipPath: at(0), backgroundPosition: '20px 14px'}], {duration: 2300, easing: 'ease-in-out'});
  hero.firstChild.animate([{transform: 'none'}, {transform: 'translateY(-14%) rotate(-5deg)'}, {transform: 'translateY(-4%) rotate(5deg)'}, {transform: 'translateY(-14%) rotate(-4deg)'}, {transform: 'none'}], {duration: 2000}); await sleep(2250); exit.firstChild.style.setProperty('--c', 7);
}
// one line on the map, once, by whoever is behind the stones (Story scenes: All lines)
async function pkCall(p, canvas){
  const id = 'pzcall:' + p.id; if(loadDialogueFlags()[id] || storyScenesMode() !== 'full' || !loadTutorialDone()) return; await sleep(2600);
  const map = CONQUEST_MAPS.find(m=> m.id === p.mapId); if(!canvas.isConnected || !(await s1lWhenFree(map, storyTwoHold)) || !canvas.isConnected || loadDialogueFlags()[id] || document.getElementById('pzScreen')) return; // else the next visit
  DIALOGUES[id] = {lines: [{who: p.content.who, text: TX(p.line)}]}; setDialogueFlag(id, true); playDialogue(id, {force: true});
}
