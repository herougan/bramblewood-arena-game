// 2026-12-25 (package PUZZLE2, owner 12-25 03:12: "Finish the puzzles too."): the puzzle screens (frame, Look closer, Who goes there?).
// NOT part of the app script: assemble_arena.py ships this file with canonical/puzzles.json as the lazy group `puzzle`
// (assets/js/grp-puzzle.<hash>.js), loaded by ensureGroup on the first map, Home or Codex visit. Entry points: pzMapMount, pzHome, pzCodex.
// The rules, scores, save and reward-once are bramblewood-puzzle.js (BramblewoodPuzzle); this file only draws.
var PZ_BUILT = ['look', 'who', 'fight' /* 2027-01-01 (COLLECT1B) */, 'rocks' /* 2027-01-02 (PUZZLE3) */]; // Paths, Next round and Drill stay hidden until PUZZLE3 / PUZZLE4 build their screens
var PZ_ICON = {look: '🔍', who: '🦉', paths: '🧩', next: '🔮', drill: '🎖️', fight: '⚔️', rocks: '🪨'};
var PZ_TRY = {}; // Who goes there?: clues shown and wrong names this visit, so closing and reopening does not give the stars back

// 2027-01-02 (package PUZZLE3, owner 02:48: "they are unnamed ... shiny objects on the map, like a cave with some light in it"): a puzzle on the map is a thing with a
// light where none should be (art/wayside/pz-things.png, tools/art/pz_things_2027_01_02.py): the riddles are eyes in a hollow tree, the fights go by their ground.
var PZ_THINGS = ['glint', 'hollow', 'stone', 'lantern', 'pool', 'cave', 'rocks', 'fire', 'jelly'];
var PZ_GROUND = {mf: 'stone', mb: 'pool', mq: 'glint', mp: 'pool', mc: 'cave', mw: 'lantern', m8: 'stone', mu: 'glint', m4: 'cave', mh: 'lantern'};
// what a full map leaves on the Codex shelf: one 48 px picture a map in art/wayside/pz-keep.png, in this order
var PZ_KEEP = ['mf', 'mb', 'mq', 'mp', 'mc', 'mw', 'm8', 'mu', 'm4', 'mh', 'mr', 'mk', 'm5', 'my', 'mpd', 'mn', 'mfs', 'mv', 'mpc', 'mtr', 'mbc', 'mkf', 'mbk', 'm3', 'm11'];
function pzThing(p){ return p.kind === 'who' ? 'hollow' : p.kind === 'rocks' ? p.content.thing || 'rocks' : p.content.thing || PZ_GROUND[p.mapId] || 'glint'; }
function pzThingHTML(kind, cls){ return `<span class="pz-th is-${kind} ${cls || ''}" style="--k:${PZ_THINGS.indexOf(kind)}; --art:url('${escapeAttr(wayArtUrl('pz-things'))}')" aria-hidden="true"><i></i><i></i></span>`; }
function pzKeepHTML(mapId, have){ const i = PZ_KEEP.indexOf(mapId); return i < 0 ? '' : `<i class="pz-keep${have ? ' on' : ''}" role="img" aria-label="${escapeAttr(have ? TX('ui.pz-keep', {map: pzMapName(mapId)}) : TX('ui.pz-locked'))}" style="background-image:url('${escapeAttr(wayArtUrl('pz-keep'))}'); background-position:${-i * 48}px 0"></i>`; }

function pzLoad(){ try{ return BramblewoodPuzzle.parse(localStorage.getItem(BramblewoodPuzzle.KEY)); }catch(e){ return BramblewoodPuzzle.newSave(); } }
function pzStore(save){ try{ localStorage.setItem(BramblewoodPuzzle.KEY, JSON.stringify(save)); }catch(e){} }
function pzDone(){ return loadConquestProgress().completed || []; }
function pzStars(n){ return `<span class="pz-stars" role="img" aria-label="${escapeAttr(TX('ui.pz-stars', {n}))}">${[1, 2, 3].map(i=> `<i class="${i <= n ? 'on' : ''}" aria-hidden="true">★</i>`).join('')}</span>`; }
function pzRarity(r){ return _t(rarityDef(r || 'common').label); }
function pzMapName(mapId){ const m = CONQUEST_MAPS.find(x=> x.id === mapId); return m ? _t(m.name) : ''; }
function pzCalm(){ return reducedMotion() || !fxAtLeast('low'); }
function pzRewardOf(cardId){ return BramblewoodPuzzle.list().some(p=> PZ_BUILT.includes(p.kind) && p.reward === cardId); }

function pzStyle(){
  if(document.getElementById('pzStyle')) return;
  const s = document.createElement('style'); s.id = 'pzStyle';
  s.textContent = `
.pz-glint{position:absolute; transform:translate(-50%,-50%); z-index:7; width:44px; height:44px; padding:0; border:0; background:none; cursor:pointer; display:flex; align-items:center; justify-content:center;}
.pz-glint::before{content:""; position:absolute; inset:0; border-radius:50%; background:radial-gradient(circle, rgba(255,244,190,.85), rgba(255,215,110,0) 70%); animation:pzTwinkle 2.8s ease-in-out infinite; animation-delay:var(--d, 0s);}
.pz-glint img, .pz-glint span{position:relative; width:30px; height:30px; border-radius:50%; object-fit:cover; font-size:22px; line-height:30px; text-align:center;}
.pz-glint.is-found img{box-shadow:0 0 0 2px rgba(255,236,180,.85);}
/* PUZZLE3: a thing on the map. Two layers of one sheet (30 x 34 a cell, --s times as large): the thing, and its light, which alone moves (opacity: no repaint) */
.pz-th{--s:1.5; position:relative; display:block; flex:none; width:calc(30px * var(--s)); height:calc(34px * var(--s));}
.pz-th i{position:absolute; inset:0; image-rendering:pixelated; background:var(--art) calc(-30px * var(--s) * var(--k)) 0 / calc(270px * var(--s)) calc(68px * var(--s)) no-repeat;}
.pz-th i + i{background-position-y:calc(-34px * var(--s)); animation:pzLight 3.6s ease-in-out infinite;}
.pz-th::before{content:""; position:absolute; inset:-14%; border-radius:50%; background:radial-gradient(closest-side, rgba(255,226,140,.75), rgba(255,214,110,0)); animation:pzLight 3.6s ease-in-out infinite;}
.pz-th.is-stone::before, .pz-th.is-pool::before{background:radial-gradient(closest-side, rgba(140,214,240,.7), rgba(120,200,230,0));}
.pz-th:is(.is-hollow, .is-rocks) i + i{animation:pzBlink 4.8s linear infinite;} .pz-th:is(.is-cave, .is-fire) i + i, .pz-th.is-lantern i + i{animation:pzFlame 2.9s linear infinite;}
.pz-thing{position:absolute; transform:translate(-50%,-50%); z-index:6; padding:0; border:0; background:none; cursor:pointer; display:flex; flex-direction:column; align-items:center; min-width:45px;}
.pz-thing .pz-th{filter:drop-shadow(0 3px 3px rgba(0,0,0,.45));}
.pz-thing:hover .pz-th, .pz-thing:focus-visible .pz-th{translate:0 -3px;} .pz-thing:focus-visible{outline:3px solid #fff4dc; outline-offset:3px; border-radius:12px;}
.pz-thing.is-solved .pz-th i + i, .pz-thing.is-solved .pz-th::before{animation:none; opacity:.8;} .pz-thing.is-solved .pz-th::before{opacity:.35;}
.pz-thing.is-solved .map-spot-name{font-size:11px; font-weight:800; color:#fff8e6; text-shadow:0 1px 3px rgba(0,0,0,.9); max-width:86px; line-height:1.1; text-align:center;}
.pz-glint .pz-th{--s:1.2; background:none; width:36px; height:40.8px;} .pz-glint .pz-th i:first-child{display:none;}
@keyframes pzLight{0%,100%{opacity:.3;} 50%{opacity:1;}}
@keyframes pzBlink{0%,8%,46%,52%,100%{opacity:1;} 10%,13%,48.5%{opacity:0;}}
@keyframes pzFlame{0%,100%{opacity:.75;} 18%{opacity:1;} 30%{opacity:.6;} 46%{opacity:.95;} 64%{opacity:.7;} 82%{opacity:1;}}
@media (min-width:900px){ .pz-thing .pz-th{--s:2;} }
.pz-screen .pz-hero{display:flex; justify-content:center;} .pz-hero .pz-th{--s:4;}
/* the end of a puzzle wears the won fight's own card (.winloss-card) */
.pz-rw.pass-overlay{z-index:1205; overflow-y:auto;} .pz-rw .winloss-card{max-height:calc(100dvh - 40px); overflow-y:auto;}
.pz-rw .pz-big i{display:inline-block; font-size:46px; line-height:1; text-shadow:0 3px 0 rgba(0,0,0,.28);} .pz-rw .pz-big{display:block; margin:2px 0 10px;}
.pz-rw .pz-goals{text-align:left; width:max-content; max-width:100%; margin:0 auto 10px; text-shadow:none;} .pz-rw .way-finds{padding:0 0 6px; gap:10px; flex-wrap:wrap;} .pz-rw .way-finds img{width:58px; height:58px; box-shadow:0 0 0 3px #f0b93f;} .pz-rw .way-finds span{width:auto; font-size:40px; line-height:1.2;}
.pz-rw .winloss-card .winloss-reason{color:#f3e6ff; opacity:.9;} .pz-rw .winloss-card .pz-line{color:#fff4dc; margin:0 auto 10px; max-width:34ch; font-size:15px; line-height:1.4;}
.pz-got-keep{display:flex; align-items:center; justify-content:center; gap:12px; margin:0 auto 12px; text-align:left; font-weight:800;} .pz-got-keep small{display:block; font-weight:600; opacity:.85;}
.pz-keep{display:inline-block; flex:none; width:48px; height:48px; background-size:1200px 48px; image-rendering:pixelated; filter:brightness(0); opacity:.22;} .pz-keep.on{filter:none; opacity:1;}
#nav3FightBar:has(#n3fAgain:not([hidden])) #n3fLog{display:none;} /* seven buttons do not fit a phone: a puzzle needs Try again more than the log */
.pz-shelf{display:flex; flex-wrap:wrap; justify-content:center; gap:6px 10px; margin:2px 0 6px; padding:8px; border-radius:14px; background:var(--surface); border:1px solid var(--surface-border);}
.pz-shelf .pz-keep{zoom:.75;}
.pz-book h3{display:flex; justify-content:space-between; gap:10px;} .pz-book h3 small{font-size:13px; white-space:nowrap;}
.pz-glint.is-small img, .pz-glint.is-small span{width:22px; height:22px; font-size:16px; line-height:22px; opacity:.85;}
.pz-glint.is-found{pointer-events:none;}
.pz-glint.is-found::before{animation:none; background:none;}
.pz-glint.is-found img, .pz-glint.is-found span{width:32px; height:32px; line-height:32px; font-size:23px; opacity:1;}
.pz-glint.is-pop{animation:pzPop .5s ease-out;}
.pz-glint.is-shake{animation:pzShake .35s;}
@keyframes pzTwinkle{0%,100%{opacity:.25; transform:scale(.7);} 50%{opacity:1; transform:scale(1.15);}}
@keyframes pzPop{0%{scale:1;} 45%{scale:1.55;} 100%{scale:1;}}
@keyframes pzShake{0%,100%{translate:0;} 25%{translate:-5px;} 75%{translate:5px;}}
.pz-chip{pointer-events:auto; align-self:flex-end; display:flex; align-items:center; gap:6px; min-height:36px; padding:4px 14px; border-radius:999px; border:1px solid var(--surface-border); background:var(--surface); color:var(--ink); font-weight:800; font-size:14px; cursor:pointer;}
.pz-chip b{letter-spacing:2px; color:var(--accent);}
.pz-screen{position:fixed; inset:0; z-index:1200; overflow-y:auto; overscroll-behavior:contain; background:#140f0a; color:#fff4dc; display:flex; flex-direction:column; align-items:center; justify-content:safe flex-end; gap:12px; padding:calc(12px + env(safe-area-inset-top, 0px)) 16px calc(20px + env(safe-area-inset-bottom, 0px)); box-sizing:border-box;}
.pz-screen:focus{outline:none;}
.pz-screen > .way-bg, .pz-screen > .way-shade{position:fixed;} .pz-screen > .way-shade{background:linear-gradient(180deg, rgba(14,9,5,.5) 0, rgba(14,9,5,.36) 32%, rgba(14,9,5,.86) 54%, rgba(14,9,5,.95) 100%);}
.pz-text ul{margin:0; padding:0; list-style:none;} .pz-text .kw-gloss{color:#e9dcc0; font-size:13px;}
.pz-won{margin:0; text-align:center; font:800 22px/1.25 'Baloo 2',system-ui,sans-serif; color:#ffd56e;}
.pz-screen.pz-screen > h2{width:auto; padding:4px 20px; border-radius:999px; background:rgba(14,9,5,.74);}
.pz-screen > :not(i){position:relative; z-index:1; width:100%; max-width:460px; flex:none;}
.pz-screen > .pz-x{position:fixed; z-index:3; top:calc(12px + env(safe-area-inset-top, 0px)); left:12px; width:44px;}
.pz-x{height:44px; padding:0; border-radius:50%; border:0; background:rgba(20,14,9,.78); color:#fff4dc; font:800 18px/1 'Baloo 2',system-ui,sans-serif; cursor:pointer;}
.pz-screen h2{margin:0; text-align:center; font:800 30px/1.1 'Baloo 2',system-ui,sans-serif; text-shadow:0 2px 6px rgba(0,0,0,.7);}
.pz-watch{position:relative; display:flex; justify-content:center; align-items:flex-end;}
.pz-watch .way-hero{position:absolute; left:max(-8px, calc(50% - 215px)); bottom:-6px; height:132px; width:auto; z-index:2;}
.pz-watch .way-light{position:absolute; left:50%; bottom:-60px; pointer-events:none;}
.pz-lenses{display:flex; justify-content:center; gap:12px;}
.pz-lens{width:min(290px, 64vw, 36vh); aspect-ratio:1; border-radius:50%; border:5px solid #f0b93f; background-color:#2a2118; background-repeat:no-repeat; image-rendering:pixelated; box-shadow:0 10px 26px rgba(0,0,0,.5), inset 0 0 30px rgba(0,0,0,.5);}
.pz-lenses.is-two .pz-lens{width:min(170px, 40vw, 26vh);}
.pz-lens.is-out{transition:background-size .65s ease-out, background-position .65s ease-out; background-size:100% auto !important; background-position:50% 50% !important;}
.pz-text{text-align:center; font-size:15px; line-height:1.45; text-shadow:0 1px 3px rgba(0,0,0,.8);}
.pz-text q{font-style:italic; font-size:18px;}
.pz-bar{display:flex; justify-content:center; align-items:center; gap:16px; min-height:44px; font:800 18px/1.2 'Baloo 2',system-ui,sans-serif;}
.pz-stars i{font-style:normal; color:rgba(255,244,220,.28); font-size:22px;}
.pz-stars i.on{color:#ffd56e;}
.pz-book .pz-stars i{color:var(--surface-border); font-size:17px;} .pz-book .pz-stars i.on{color:var(--accent);}
.pz-screen .pz-more{min-height:44px; padding:6px 16px; border:0; border-radius:14px; background:#f0b93f; color:#2b1a08; font:800 16px/1.2 'Baloo 2',system-ui,sans-serif; box-shadow:0 3px 0 #a06e16; cursor:pointer;}
.pz-names{display:grid; grid-template-columns:1fr 1fr; gap:8px;}
.pz-name{min-height:54px; padding:6px 10px; display:flex; align-items:center; justify-content:center; text-align:center; border-radius:14px; border:0; background:rgba(255,244,220,.94); color:#2b1a08; font:800 15px/1.2 'Baloo 2',system-ui,sans-serif; cursor:pointer;}
.pz-name:disabled{opacity:.4; cursor:default; text-decoration:line-through;}
.pz-name:focus-visible, .pz-screen .pz-more:focus-visible, .pz-x:focus-visible{outline:3px solid #fff4dc; outline-offset:2px;}
.way-finds{position:relative; z-index:1; display:flex; justify-content:center; align-items:flex-end; gap:14px; padding-bottom:12px;}
.way-finds img{width:104px; height:104px; border-radius:50%; object-fit:cover; image-rendering:pixelated; box-shadow:0 0 0 4px #f0b93f, 0 8px 18px rgba(0,0,0,.5);}
.way-finds span{width:104px; font-size:76px; line-height:104px; text-align:center;}
.pz-book{display:flex; flex-direction:column; gap:6px; max-width:760px; margin:0 auto;}
.pz-book h3{margin:12px 0 0; font-size:14px; color:var(--page-ink);}
.pz-count{text-align:center; font-weight:800; margin:0; color:var(--page-ink);}
.pz-row{display:flex; align-items:center; gap:10px; min-height:56px; padding:8px 12px; border-radius:14px; background:var(--surface); border:1px solid var(--surface-border); color:var(--ink);}
.pz-row > i{font-style:normal; font-size:22px;}
.pz-row > span{flex:1; min-width:0;} .pz-row b{display:block;} .pz-row small{color:var(--ink-muted);}
.pz-row.is-locked{opacity:.6;}
.pz-more{min-height:44px;}
.pz-hand{display:flex; justify-content:center; gap:8px; flex-wrap:wrap;}
.pz-goals{margin:0; padding:0; list-style:none; display:grid; gap:4px; justify-content:center; font-size:15px; text-shadow:0 1px 3px rgba(0,0,0,.8);} .pz-goals i{font-style:normal; color:rgba(255,244,220,.28);} .pz-goals .on i{color:#ffd56e;}
body.pz-open .toast-host{z-index:1210;}
@media (prefers-reduced-motion: reduce){ .pz-th i + i, .pz-th::before, .pz-glint::before, .pz-glint.is-pop, .pz-glint.is-shake{animation:none;} .pz-lens.is-out{transition:none;} }
html[data-fx="none"] .pz-th i + i, html[data-fx="none"] .pz-th::before, html[data-fx="none"] .pz-glint::before, html[data-fx="none"] .pz-glint.is-pop, html[data-fx="none"] .pz-glint.is-shake{animation:none;} html[data-fx="none"] .pz-lens.is-out{transition:none;}
`;
  document.head.appendChild(s);
}

// ---- solve: score, save, pay once (the card, and the keepsake of a map now full), then the card's reveal
function pzSolve(p, result){
  const save = pzLoad(), out = BramblewoodPuzzle.record(save, p.id, result, Date.now());
  if(!out.solved) return Promise.resolve(out);
  out.keep = BramblewoodPuzzle.keep(save, PZ_BUILT).includes(p.mapId); pzStore(save);
  try{ livePushProgress(false); }catch(e){}
  if(!out.reward) return Promise.resolve(out);
  try{ unlockCardForPlayer(out.reward, 'puzzle'); }catch(e){ console.error('[puzzle]', e); } // paid first: closing a window never loses the card
  return Promise.resolve(playRewardReveal({rewardCardIds: [out.reward]})).then(()=> out);
}
// 2027-01-02 (PUZZLE3, owner 02:48: "on win, a proper clear screen ... using same language as the skirmish win screens"): every puzzle ends on the fight's own card:
// the same words, rays, First Clear ribbon and rewards block. o: {won, out (pzSolve's), title (a fight's round picks Victory! or Hurrah!), rows, finds, xp, line, retry, leave}
function pzEnd(p, o){
  pzStyle(); wayStyle(); document.querySelectorAll('.pz-rw').forEach(e=> e.remove());
  const out = o.out || {}, c = BramblewoodPuzzle.ofMap(pzLoad(), p.mapId, PZ_BUILT), title = _t(o.won ? winTitle(o) : 'Defeat!'), ov = document.createElement('div'), back = document.activeElement; let cards = '';
  try{ if(out.reward) cards = rewardsPanelHTML({rewardCardIds: [out.reward], discoveredThisMatch: [out.reward]}); }catch(e){}
  const xp = o.xp ? `<div class="rw-panel winloss-conquest-rewards"><div class="rw-sec rw-cheer rw-rewards"><div class="rw-head">${TX('results.rewards')}</div><div class="rw-row rw-cur-row"><span class="hud-pill cur-pill rw-cur">✨ ${rewardCountSpan(o.xp)}<span class="cur-label">XP</span></span></div></div></div>` : '';
  try{ hideCardPop(); }catch(e){} ov.className = 'pass-overlay winloss-overlay pz-rw'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', title);
  ov.innerHTML = `<div class="pass-card winloss-card ${o.won ? 'is-glory' : 'is-fallen'}">${o.won ? '<div class="wl-rays-clip" aria-hidden="true"><div class="wl-rays"></div></div>' : ''}
    ${o.finds || `<div class="pass-ico" aria-hidden="true">${o.won ? '🎉' : '💀'}</div>`}<h2 class="wl-title">${escapeHtml(title)}</h2>
    ${o.won ? pzStars(out.stars).replace('pz-stars', 'pz-stars pz-big') : ''}${out.first ? `<div class="wl-glory"><span class="wl-firstclear"><span>${TX('results.first-clear')}</span></span></div>` : ''}
    <p class="winloss-reason">${escapeHtml(TX(p.title))} · ${escapeHtml(pzMapName(p.mapId))} · ${escapeHtml(TX('ui.pz-chip-aria', {n: c.found, m: c.of}))}</p>
    ${o.rows || ''}${o.line ? `<p class="pz-line">${escapeHtml(o.line)}</p>` : ''}${out.keep ? `<div class="pz-got-keep" role="status">${pzKeepHTML(p.mapId, true)}<span>${escapeHtml(TX('ui.pz-keep', {map: pzMapName(p.mapId)}))}<small>${escapeHtml(TX('ui.pz-keep-tip'))}</small></span></div>` : ''}${cards}${xp}
    <div class="winloss-actions">${o.won ? `<button type="button" class="btn primary big" data-pz="leave">${escapeHtml(_t('Next'))}</button>` : ''}${o.retry ? `<button type="button" class="btn ${o.won ? '' : 'primary'} big" data-pz="retry">↻ ${escapeHtml(TX('ui.pz-f-retry'))}</button>` : ''}${o.won ? '' : `<button type="button" class="btn ghost" data-pz="leave">${escapeHtml(_t('Back to the map'))}</button>`}</div></div>`;
  const shut = fn=>{ if(!ov.isConnected) return; ov.remove(); document.removeEventListener('keydown', key, true); if(!document.querySelector('.pz-screen')) document.body.classList.remove('pz-open'); if(fn) fn(); else try{ back && back.isConnected && back.focus({preventScroll: true}); }catch(e){} };
  const key = e=>{ if(e.key === 'Escape' && !document.querySelector('.rr-stage')){ e.stopPropagation(); e.preventDefault(); shut(o.leave); }
    else if(e.key === 'Tab'){ const f = [...ov.querySelectorAll('button')], k = f.indexOf(document.activeElement); e.preventDefault(); e.stopPropagation(); f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } };
  document.addEventListener('keydown', key, true);
  ov.addEventListener('click', e=>{ const b = e.target.closest('[data-pz]'); if(b) return shut(b.dataset.pz === 'retry' ? o.retry : o.leave); if(e.target.closest('#wlToDeckBtn')) shut(()=>{ if(o.leave) o.leave(); deckOpenBuilderOnce = true; deckShowList = false; deckEditingId = null; switchTab('deck'); }); });
  document.body.appendChild(ov); document.body.classList.add('pz-open'); ov.querySelector('.btn.primary').focus({preventScroll: true});
  if(pzCalm()){ try{ wireWinLossRewardAnim(); }catch(e){} return ov; }
  const pop = (x, d, from)=> x.animate([{transform: from || 'scale(.2) rotate(-30deg)', opacity: 0}, {transform: 'scale(1.28) rotate(6deg)', opacity: 1, offset: .62}, {transform: 'none'}], {duration: 380, delay: d, fill: 'backwards', easing: 'cubic-bezier(.3,.7,.3,1)'});
  ov.firstElementChild.animate([{transform: 'translateY(26px) scale(.94)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)'});
  [...ov.querySelectorAll('.pz-big .on')].forEach((x, i)=>{ pop(x, 260 + i * 210); setTimeout(()=>{ if(ov.isConnected) try{ SoundKit.crystalTing(); }catch(e){} }, 320 + i * 210); });
  ov.querySelectorAll('.way-finds > *').forEach((x, i)=> pop(x, 80 + i * 90, 'translateY(-90px) scale(.4)')); { const k = ov.querySelector('.pz-got-keep'); if(k) pop(k, 1000, 'translateY(-60px) scale(.4)'); }
  try{ wireWinLossRewardAnim(); if(o.won && window.starFallVfx) starFallVfx.celebrate(null, 5); }catch(e){}
  return ov;
}

// ---- the map: a stop for a riddle, glints for a Look closer
function pzMapMount(map, canvas, body){
  if(!map || !canvas || !canvas.isConnected) return;
  pzStyle();
  canvas.querySelectorAll('.pz-glint, .pz-stop').forEach(e=> e.remove());
  const row = canvas.closest('#conquestLayout') || document; row.querySelectorAll('.pz-chip').forEach(e=> e.remove());
  const done = pzDone(), save = pzLoad(); if(BramblewoodPuzzle.keep(save, PZ_BUILT).length) pzStore(save); // PUZZLE3: maps filled before there were keepsakes
  const here = BramblewoodPuzzle.forMap(map.id).filter(p=> PZ_BUILT.includes(p.kind) && BramblewoodPuzzle.isOpen(p, done));
  here.forEach(p=> p.kind === 'look' ? pzGlints(p, canvas, save) : pzStop(p, canvas, save, body));
  wayGiver(map, canvas); // 2026-12-25 (MAPACT1): somebody with a favour to ask
  if(canvas.querySelector('.pz-stop, .pz-glint')) [1100, 3200].forEach(ms=> setTimeout(()=>{ if(canvas.isConnected) pzClear(canvas); }, ms)); // after the map's own stops have settled, and again for a late sign-in banner
}
function pzStop(p, canvas, save, body){
  const at = canvas.querySelector(`.map-node[data-lkey="${CSS.escape(p.after || '')}"]`);
  const x0 = at ? parseFloat(at.style.left) || 50 : 50, y0 = at ? parseFloat(at.style.top) || 50 : 50;
  const solved = !!save.s[p.id], b = document.createElement('button'), kind = pzThing(p);
  b.type = 'button'; b.className = 'pz-stop pz-thing ' + (solved ? 'is-solved' : 'is-new'); // PUZZLE3: a thing in the picture; its name is for screen readers until it is solved
  const f = p.kind === 'fight' ? -1 : 1; // COLLECT1B: on the fight's other side, so two stops that one fight opens stand apart
  b.style.left = Math.max(8, Math.min(92, x0 + f * (x0 > 50 ? -14 : 14))) + '%'; b.style.top = Math.max(10, Math.min(90, y0 - f * 12)) + '%';
  b.dataset.pz = p.id; b.setAttribute('aria-label', TX('ui.pz-th-' + kind) + (solved ? ' · ' + TX(p.title) + ' · ' + TX('ui.pz-solved') : ''));
  b.innerHTML = pzThingHTML(kind) + (solved ? `<span class="map-spot-name" aria-hidden="true">${escapeHtml(TX(p.title))}</span>` : '');
  b.addEventListener('click', e=>{ e.stopPropagation(); if(conquestLayoutEdit || conquestLinkEdit) return; if(mapTileBlocked(b)) return; ({fight: pzFightBrief, rocks: pzRocks}[p.kind] || pzRiddle)(p, ()=> pzMapMount(CONQUEST_MAPS.find(m=> m.id === p.mapId), canvas, body)); });
  canvas.appendChild(b); if(p.kind === 'rocks' && !solved) pkCall(p, canvas);
}
// a glint or stop never lies under a fight, another stop, the map pill or the fight sheet: it moves to the nearest free place
function pzClear(canvas){
  const C = canvas.getBoundingClientRect(); if(!C.width) return;
  const layout = canvas.closest('#conquestLayout') || document;
  // a stop counts with its name under it (COLLECT1B: two stops on one map wrote over each other)
  const rect = e=>{ const r = e.getBoundingClientRect(), n = e.classList.contains('pz-stop') && e.querySelector('.map-spot-name'); if(!n) return r; const q = n.getBoundingClientRect(), left = Math.min(r.left, q.left), right = Math.max(r.right, q.right), bottom = Math.max(r.bottom, q.bottom); return {left, right, top: r.top, bottom, width: right - left, height: bottom - r.top}; };
  const taken = [...canvas.querySelectorAll('.map-node, .map-node-code, .map-spot:not(.pz-stop):not(.ui6-map-hidden), .map-subcave, .map-fog-tag'), ...layout.querySelectorAll('.map-dock, .cq-pill, .cq-note, .pz-chip'), ...document.querySelectorAll('.topbar-wrap, #dialogueDock .dlg-line, #signInBanner, .tabbar')]
    .filter(e=> e.offsetParent || getComputedStyle(e).position === 'fixed').map(rect).filter(r=> r.width);
  const bottom = Math.min(C.bottom, innerHeight);
  canvas.querySelectorAll('.pz-stop, .pz-glint').forEach(e=>{
    const r = rect(e), w = r.width / 2, h = r.height / 2, cx = r.left + w, cy = r.top + h;
    const free = (x, y)=> x - w >= C.left && x + w <= C.right && y - h >= C.top && y + h <= bottom && !taken.some(t=> x - w < t.right - 3 && x + w > t.left + 3 && y - h < t.bottom - 3 && y + h > t.top + 3);
    let to = free(cx, cy) ? [cx, cy] : null;
    for(let d = 16; !to && d < 420; d += 16) for(let k = 0; k < 16 && !to; k++){ const x = cx + d * Math.cos(k * Math.PI / 8), y = cy + d * Math.sin(k * Math.PI / 8); if(free(x, y)) to = [x, y]; }
    if(to && (to[0] !== cx || to[1] !== cy)){ e.style.left = (parseFloat(e.style.left) + (to[0] - cx) / C.width * 100) + '%'; e.style.top = (parseFloat(e.style.top) + (to[1] - cy) / C.height * 100) + '%'; }
    const now = rect(e); taken.push(now);
  });
}
function pzGlintArt(g){
  const d = g.card && getCardDefs()[g.card];
  return d && d.art ? `<img src="${escapeAttr(d.art)}" alt="" loading="lazy" data-fb="${escapeAttr(d.icon || '✨')}" onerror="this.outerHTML='<span>'+this.dataset.fb+'</span>'">` : `<span>${escapeHtml(g.icon || (d && d.icon) || '✨')}</span>`;
}
function pzGlints(p, canvas, save){
  if(save.s[p.id]) return;
  const glints = p.content.glints, finds = glints.filter(g=> !g.decoy).length, bare = finds === glints.length; // PUZZLE3: bare = only its light until you touch it; with decoys about, a thing shows what it is
  const found = ()=> (pzLoad().found[p.id] || []).filter(i=> !(glints[i] || {}).decoy);
  const decoys = ()=> (PZ_TRY[p.id] || (PZ_TRY[p.id] = {})).decoys || 0;
  const layout = canvas.closest('#conquestLayout');
  let chip = null;
  const paintChip = ()=>{ const n = found().length; if(!chip) return; chip.setAttribute('aria-label', TX('ui.pz-chip-aria', {n, m: finds}));
    chip.innerHTML = `🔍 ${n}/${finds} <b aria-hidden="true">${Array.from({length: finds}, (x, i)=> i < n ? '●' : '○').join('')}</b>`; };
  if(layout){
    let row = layout.querySelector('.cq-pill-row');
    chip = document.createElement('button'); chip.type = 'button'; chip.className = 'pz-chip';
    chip.addEventListener('click', ()=> showToast(TX(p.line) + ' ' + TX(p.tip), 'info'));
    if(row && getComputedStyle(row).display !== 'none') row.appendChild(chip);
    else{ chip.style.cssText = 'position:absolute; z-index:11; right:10px; top:' + (canvas.getBoundingClientRect().top - layout.getBoundingClientRect().top + 8) + 'px'; layout.appendChild(chip); }
    chip.hidden = !found().length; paintChip(); // PUZZLE3: the count comes with the first find
  }
  glints.forEach((g, i)=>{
    const have = (save.found[p.id] || []).includes(i);
    const b = document.createElement('button'); b.type = 'button';
    b.className = 'pz-glint' + (p.map >= 11 ? ' is-small' : '') + (have ? ' is-found' : '');
    b.style.left = g.x + '%'; b.style.top = g.y + '%'; b.style.setProperty('--d', -(i * .7) + 's');
    b.dataset.glint = i; b.setAttribute('aria-label', TX('ui.pz-glint'));
    b.innerHTML = bare && !have ? pzThingHTML('glint') : pzGlintArt(g);
    b.addEventListener('click', e=>{
      e.stopPropagation(); if(conquestLayoutEdit || conquestLinkEdit) return; if(mapTileBlocked(b)) return;
      if(g.decoy){ (PZ_TRY[p.id] || (PZ_TRY[p.id] = {})).decoys = decoys() + 1; if(!pzCalm()){ b.classList.remove('is-shake'); void b.offsetWidth; b.classList.add('is-shake'); }
        showToast(TX('ui.pz-decoy', {name: g.label ? TX(g.label) : ''}), 'info'); return; }
      const first = !found().length, save2 = pzLoad(); BramblewoodPuzzle.find(save2, p.id, i); pzStore(save2);
      b.innerHTML = pzGlintArt(g); b.classList.add('is-found'); if(!pzCalm()) b.classList.add('is-pop'); if(chip) chip.hidden = false;
      try{ SoundKit.unlock && SoundKit.unlock(); }catch(err){}
      paintChip();
      const n = found().length, card = g.card && getCardDefs()[g.card], what = g.label ? TX(g.label) : card ? _t(card.name) : '';
      if(n < finds){
        showSpeechBubble(b, TX('ui.pz-found', {what, n, m: finds}) + (first && p.content.tipFirst ? ' ' + TX(p.tip) : ''), '', {hold: first && p.content.tipFirst ? 4 : 1.6});
        return;
      }
      canvas.querySelectorAll('.pz-glint:not(.is-found)').forEach(x=> x.remove()); // the decoys go out
      setTimeout(()=> pzSolve(p, {found: pzLoad().found[p.id], decoys: decoys()}).then(out=> pzEnd(p, {won: true, out, finds: `<div class="way-finds" aria-hidden="true">${glints.filter(g=> !g.decoy).map(pzGlintArt).join('')}</div>`, leave: ()=>{ canvas.querySelectorAll('.pz-glint').forEach(x=> x.remove()); if(chip) chip.remove(); }})), pzCalm() ? 0 : 650); // the last find is seen first
    });
    canvas.appendChild(b);
  });
}

// ---- Who goes there?
function pzRiddle(p, onClose){
  pzStyle(); document.getElementById('pzScreen')?.remove();
  const c = p.content, defs = getCardDefs(), answer = defs[c.answer]; if(!answer) return;
  const t = PZ_TRY[p.id] || (PZ_TRY[p.id] = {}); t.clues = t.clues || 1; t.wrong = t.wrong || [];
  let solved = !!pzLoad().s[p.id], won = false;
  const scr = document.createElement('div'); scr.id = 'pzScreen'; scr.className = 'pz-screen'; scr.tabIndex = -1; wayStyle(); scr.setAttribute('role', 'dialog'); scr.setAttribute('aria-modal', 'true'); scr.setAttribute('aria-label', TX('ui.pz-kind-who'));
  const back = document.activeElement;
  const close = ()=>{ if(!scr.isConnected) return; scr.remove(); document.body.classList.remove('pz-open'); document.removeEventListener('keydown', onKey, true); try{ back && back.focus && back.focus({preventScroll: true}); }catch(e){} if(onClose) onClose(); };
  const onKey = e=>{ if(e.key === 'Escape' && !document.querySelector('.rr-stage, .pz-rw, #packOpenOverlay:not([hidden])')){ e.stopPropagation(); close(); } };
  document.addEventListener('keydown', onKey, true); // 2026-12-25 (MAPACT1): capture, as the wayside scene: another window's handler cannot swallow Escape or the phone's Back
  const lens = (d, cr, out)=> `<div class="pz-lens${out ? ' is-out' : ''}" role="img" aria-label="${escapeAttr(TX('ui.pz-clue-closeup'))}" style="background-image:url('${escapeAttr(d.art || '')}'); background-size:${cr.zoom}% auto; background-position:${cr.x}% ${cr.y}%;"></div>`;
  const lenses = out=>{ const real = lens(answer, c.crop, out), m = c.mimic && defs[c.mimic.card]; return `<div class="pz-lenses${m ? ' is-two' : ''}">${m ? lens(m, c.mimic.crop, false) : ''}${real}</div>`; };
  const clueText = k=>{
    if(k === 'words') return answer.flavor ? `<div class="pz-text"><q>${escapeHtml(_t(answer.flavor))}</q></div>` : '';
    let lines = []; try{ lines = describeEffects(answer, null, {terse: true}); }catch(e){}
    return `<div class="pz-text">${lines.length ? abilityListHTML(lines) : escapeHtml(TX('ui.pz-no-skills'))}</div>`;
  };
  const focusNext = ()=>{ const el = scr.querySelector('.pz-more') || scr.querySelector('.way-go') || scr.querySelector('.pz-name:not(:disabled)') || scr.querySelector('.pz-x'); if(el) el.focus({preventScroll: true}); };
  const draw = ()=>{
    const left = Math.max(1, 4 - t.clues - t.wrong.length), saved = pzLoad(), entry = saved.s[p.id];
    scr.innerHTML = `${wayBackHTML(p.mapId)}<button type="button" class="pz-x" aria-label="${escapeAttr(TX('ui.pz-close'))}">✕</button>
      <h2>${escapeHtml(solved ? TX('ui.pz-solved') : TX('ui.pz-kind-who'))}</h2>
      <div class="pz-watch"><i class="way-light" aria-hidden="true"></i>${wayHero('owl', '')}${lenses(solved)}</div>
      ${t.clues < 2 && !solved ? `<p class="pz-text">${escapeHtml(TX(p.line))}</p>` : ''}
      ${c.clues.slice(1, solved ? c.clues.length : t.clues).map(clueText).join('')}
      <div class="pz-bar">${pzStars(solved ? (entry ? entry.stars : 1) : left)}${!solved && t.clues < c.clues.length ? `<button type="button" class="pz-more">${escapeHtml(TX('ui.pz-next-clue'))}</button>` : ''}</div>
      ${solved ? `<p class="pz-won" role="status">${escapeHtml(won ? TX('ui.pz-got', {name: _t(answer.name)}) : _t(answer.name))}</p>` : `<div class="pz-names">${c.names.map(id=>{ const d = defs[id]; if(!d) return '';
        return `<button type="button" class="pz-name" data-name="${escapeAttr(id)}"${t.wrong.includes(id) ? ' disabled' : ''}>${escapeHtml(_t(d.name))}</button>`; }).join('')}</div>`}`;
    if(solved){ scr.insertAdjacentHTML('beforeend', `<button type="button" class="way-go">${escapeHtml(TX('ui.way-back'))}</button>`); scr.querySelector('.way-go').onclick = close; }
    scr.querySelector('.pz-x').onclick = close;
    const more = scr.querySelector('.pz-more'); if(more) more.onclick = ()=>{ t.clues++; draw(); };
    scr.querySelectorAll('[data-name]').forEach(b=> b.onclick = ()=>{
      const id = b.dataset.name;
      if(id !== c.answer){ t.wrong.push(id); draw(); showToast(TX('ui.pz-wrong', {name: _t(defs[id].name)}), 'info'); return; }
      solved = true; const clues = t.clues, wrong = t.wrong.length; draw();
      // the zoom-out: draw() starts it zoomed out already, so set the crop back for one frame and let it travel
      const out = scr.querySelectorAll('.pz-lens.is-out'); out.forEach(el=> el.classList.remove('is-out')); void scr.offsetWidth; out.forEach(el=> el.classList.add('is-out'));
      wayMove(scr, 'glow'); // the owl's stone lights up
      setTimeout(()=> pzSolve(p, {answer: id, clues, wrong}).then(out=>{ won = !!out.reward; pzEnd(p, {won: true, out, line: won ? '' : _t(answer.name), leave: close}); if(scr.isConnected) draw(); }), pzCalm() ? 0 : 1500); // the whole picture is seen first
    });
    focusNext();
  };
  draw(); document.body.appendChild(scr); document.body.classList.add('pz-open'); focusNext();
}

// ---- Puzzle fights (2027-01-01, package COLLECT1B): a set board, a set hand, one goal. The rules, the stars and the solver are BramblewoodPuzzle.fight;
// the page plays the same round on the same engine, seed and frozen cards, so the stored solution wins here as it does in the test.
function pzFightGoal(p){ const g = p.content.goal; return TX('ui.pz-f-goal-' + g.type, {n: g.round}); }
function pzFightChip(m){ const p = BramblewoodPuzzle.byId(m.puzzle); return p ? pzFightGoal(p) + ' · ' + TX('ui.pz-f-round', {r: m.round, n: p.content.goal.round}) : ''; }
function pzFightFrame(p, html, acts){ // the briefing; acts: [[text, fn, second?]], the last is also Escape and the ✕
  pzStyle(); wayStyle(); document.getElementById('pzScreen')?.remove();
  const scr = document.createElement('div'); scr.id = 'pzScreen'; scr.className = 'pz-screen pz-fight'; scr.tabIndex = -1; scr.setAttribute('role', 'dialog'); scr.setAttribute('aria-modal', 'true'); scr.setAttribute('aria-label', TX(p.title));
  scr.innerHTML = `${wayBackHTML(p.mapId)}<button type="button" class="pz-x" aria-label="${escapeAttr(TX('ui.pz-close'))}">✕</button>${html}` + acts.map((a, i)=> `<button type="button" class="${a[2] ? 'way-alt' : 'way-go'}" data-act="${i}">${escapeHtml(a[0])}</button>`).join('');
  const shut = fn=>{ scr.remove(); document.body.classList.remove('pz-open'); document.removeEventListener('keydown', key, true); if(fn) fn(); }, last = acts[acts.length - 1][1];
  const key = e=>{ if(e.key === 'Escape'){ e.stopPropagation(); shut(last); } };
  document.addEventListener('keydown', key, true);
  scr.querySelector('.pz-x').onclick = ()=> shut(last); scr.querySelectorAll('[data-act]').forEach(b=> b.onclick = ()=> shut(acts[b.dataset.act][1]));
  document.body.appendChild(scr); document.body.classList.add('pz-open'); scr.querySelector('.way-go').focus({preventScroll: true}); return scr;
}
function pzFightStarsHTML(p, got){ const c = p.content; // got: null on the briefing, {plays, whole} after a win
  const rows = [[TX('ui.pz-solved').replace(/!$/, ''), got], [TX('ui.pz-f-star-par', {n: c.par}), got && got.plays <= c.par], [c.keep != null ? TX('ui.pz-f-star-keep', {n: c.keep}) : TX('ui.pz-f-star-whole'), got && got.whole]];
  return `<ul class="pz-goals">${rows.map(r=> `<li class="${r[1] ? 'on' : ''}"><i aria-hidden="true">★</i> ${escapeHtml(r[0])}</li>`).join('')}</ul>`; }
function pzFightBrief(p, onClose){
  const c = p.content, defs = Object.assign({}, getCardDefs(), BramblewoodPuzzle.fight.defs(p, getCardDefs())), e = pzLoad().s[p.id];
  pzFightFrame(p, `<div class="pz-hero">${pzThingHTML(pzThing(p))}</div><h2>${escapeHtml(TX(p.title))}</h2><p class="pz-text">${escapeHtml(TX(p.line))}</p><p class="pz-won">${escapeHtml(pzFightGoal(p))}</p>
    <div class="pz-hand">${c.hand.map(id=> cardChipHTML(defs[id + BramblewoodPuzzle.fight.PZ])).join('')}</div>
    <p class="pz-text">${escapeHtml(TX('ui.pz-f-rule') + (c.lumber ? ' ' + TX('ui.pz-f-lumber', {n: c.lumber}) : ''))}</p>${pzFightStarsHTML(p, e ? {plays: e.stars >= 2 ? c.par : 99, whole: e.stars >= 3} : null)}`,
    [[TX('ui.pz-f-start'), ()=> pzFightStart(p.id)], [TX('ui.way-back'), onClose, true]]);
}
function pzFightStart(id){
  const p = BramblewoodPuzzle.byId(id), F = BramblewoodPuzzle.fight; if(!p || (matchState && matchState.resolving)) return;
  if(expeditionGuardStart(()=> pzFightStart(id))) return;
  if(matchState && matchState.puzzle){ hideCoachTip(); battleNoticeClear(); SoundKit.stopAll(); pl1NoteXpForMap(matchState); document.body.classList.remove('match-ended'); syncFightTimeScale(null); matchState = null; } // PUZZLE3: straight onto the new board; endMatch drew the map in between
  else if(matchState) endMatch();
  forcedNextSeed = p.content.seed; matchDefsOverlay = F.defs(p, getCardDefs()); invalidateCardDefs(true);
  const engine = makeSimEngine(getCardDefs(), nextMatchRng(), {recordEvents: true, battleMode: 'open', rules: p.content.rules || {}}), stats = {}, players = F.start(p, engine, stats, []);
  storyBeforeFight();
  matchState = {engine, players, sideOf: x=> x === 1 ? 'A' : 'B', stats, over: false, winner: 0, selectedUid: null, log: [], round: 1, resolving: false, mode: 'puzzle', puzzle: p.id, bfMapId: p.mapId /* the board's ground */, battleMode: 'open', opponentName: TX(p.title),
    active: 1, turnDone: {1: false, 2: false}, awaitingPass: false, deckTotals: {1: p.content.hand.length, 2: 0}, speedMult: 1, leaderDefId: null, leaderUid: null, puzzleHand: p.content.hand.length};
  lastBoardSig = {1: null, 2: null}; knownBoardUids = new Set(); switchTab('play'); pzLesson(matchState);
}
async function pzFightEnd(m){
  if(matchState !== m) return; const p = BramblewoodPuzzle.byId(m.puzzle), won = m.puzzleEnd === 'won', F = BramblewoodPuzzle.fight, got = {won, plays: m.puzzleHand - m.players[1].hand.length, whole: F.whole(p, m.players)};
  const fell = won ? 'B' : 'A'; if(m.players[won ? 2 : 1].hq.hp <= 0 && won && !pzCalm()) await Promise.race([castleCrumble(hqTileEl(fell)).catch(()=>{}), sleep(900)]); else await sleep(pzCalm() ? 100 : 500);
  if(matchState !== m) return;
  const t = PZ_TRY[p.id] || (PZ_TRY[p.id] = {}), before = pzLoad().s[p.id], leave = ()=> endMatch(), retry = ()=> pzFightStart(p.id);
  m.over = true; m.winner = won ? 1 : 2; m.winModalDismissed = true; m.resolving = false; // PUZZLE3: the board stays behind the card until a button is pressed, as after a fight; the fight's own results never open over it
  if(!won){ t.lost = (t.lost || 0) + 1; pzEnd(p, {won, line: pzFightGoal(p) + '. ' + (t.lost >= 2 ? TX(p.tip) : ''), retry, leave}); return; } // the hint after two tries
  m.xpBefore = loadXp().xp; // the bar fills on the map, as after every won fight (pl1NoteXpForMap)
  const out = await pzSolve(p, got), xp = (before ? 0 : 50) + (out.stars >= 3 && !(before && before.stars >= 3) ? 25 : 0); soonCheckMilestones();
  if(matchState !== m) return;
  pzEnd(p, {won, round: m.round, out, rows: pzFightStarsHTML(p, got), xp, line: TX(p.tip), retry: got.plays <= p.content.par && got.whole ? null : retry, leave});
}
// 2027-01-02 (PUZZLE3): the first puzzle fight teaches itself: three pointers on the board, each gone when it is done, Skip on every one; once (coachSeen)
function pzTips(tips, on){ // tips: [{id, text, at(), when(), done()}]; on(): still the same puzzle
  const left = ()=> tips.filter(t=> !coachSeen.has(t.id)); if(!left().length) return;
  const tick = setInterval(()=>{ if(!on()){ clearInterval(tick); if(coachOpen && /^pz-/.test(coachOpen.tip.id)) hideCoachTip(); return; } if(coachOpen) return;
    const t = left()[0]; if(!t){ clearInterval(tick); return; } const el = (!t.when || t.when()) && t.at(); if(!el) return;
    if(t.done && t.done()){ markCoachSeen(t.id); return; } showCoachTip({id: t.id, text: TX(t.text), anchor: t.at, next: !t.done && left().length > 1, action: !!t.done, done: t.done}, el); if(!coachOpen || left().length < 2) return;
    const sk = document.createElement('button'); sk.type = 'button'; sk.className = 'btn small ghost coach-skip-lesson'; sk.textContent = _t('Skip'); sk.onclick = ()=>{ tips.forEach(x=> markCoachSeen(x.id)); hideCoachTip(); }; coachOpen.el.appendChild(sk); }, 400);
}
function pzLesson(m){ const n = m.players[1].hand.length, free = ()=> !m.resolving;
  pzTips([{id: 'pz-goal', text: 'ui.pz-l-goal', at: ()=> document.getElementById('dungeonChip'), when: free}, {id: 'pz-play', text: 'ui.pz-l-play', at: ()=> document.querySelector('#handStrip [data-handuid]'), when: free, done: ()=> m.players[1].hand.length < n},
    {id: 'pz-again', text: 'ui.pz-l-again', at: ()=> [...document.querySelectorAll('#n3fAgain, #pzRetryBtn')].find(e=>{ const r = e.getBoundingClientRect(); return r.width && r.left >= 0; }) /* layouts A and C park the real one off the screen */, when: ()=> free() && m.round > 1}], ()=> matchState === m && !m.over); }

// ---- Home: one note for each newly opened puzzle, once
function pzHome(){
  if(!loadTutorialDone() || currentTab !== 'home') return;
  const done = pzDone(), save = pzLoad();
  const seen = loadDialogueFlags(); // the synced dialogue flags: once on any device
  const fresh = BramblewoodPuzzle.list().concat(BramblewoodPuzzle.fights(), BramblewoodPuzzle.rocks()).filter(p=> PZ_BUILT.includes(p.kind) && !save.s[p.id] && !seen['pz:' + p.id] && BramblewoodPuzzle.isOpen(p, done));
  if(!fresh.length) return;
  fresh.forEach(p=> setDialogueFlag('pz:' + p.id, true));
  showToast(TX('ui.pz-home', {map: pzMapName(fresh[fresh.length - 1].mapId)}), 'info');
}

// ---- Codex: the Puzzles page. BramblewoodPuzzle.codex() gives no spoilers: no answer, no glint place, no card before it is paid.
function pzCodex(body){
  if(!body || !body.isConnected) return;
  pzStyle();
  const done = pzDone(), rows = BramblewoodPuzzle.codex(pzLoad(), done).concat(BramblewoodPuzzle.codexFights(pzLoad(), done), BramblewoodPuzzle.codexRocks(pzLoad(), done)).filter(r=> PZ_BUILT.includes(r.kind)).sort((a, b)=> a.map - b.map), defs = getCardDefs();
  let last = null;
  const save = pzLoad(); if(BramblewoodPuzzle.keep(save, PZ_BUILT).length) pzStore(save);
  body.innerHTML = `<div class="pz-book"><p class="pz-count">${escapeHtml(TX('ui.pz-count', {n: rows.filter(r=> r.state === 'solved').length, m: rows.length}))}</p><div class="pz-shelf">${PZ_KEEP.map(id=> pzKeepHTML(id, save.kept.includes(id))).join('')}</div>${rows.map(r=>{
    const head = r.mapId !== last ? `<h3>${escapeHtml(TX('ui.pz-map-head', {n: r.map, name: pzMapName(r.mapId)}))}<small>${escapeHtml(TX('ui.pz-chip-aria', (c=> ({n: c.found, m: c.of}))(BramblewoodPuzzle.ofMap(save, r.mapId, PZ_BUILT))))}</small></h3>` : ''; last = r.mapId;
    const kind = TX('ui.pz-kind-' + r.kind), card = r.reward && defs[r.reward];
    const sub = r.state === 'locked' ? TX('ui.pz-locked') : [kind, r.left && r.state === 'open' ? TX('ui.pz-chip-aria', {n: r.left.found, m: r.left.of}) : '', card ? _t(card.name) : r.rarity && r.kind !== 'who' ? TX('ui.pz-reward', {rarity: pzRarity(r.rarity)}) : ''].filter(Boolean).join(' · ');
    return `${head}<div class="pz-row is-${r.state}" data-row="${escapeAttr(r.id)}"><i aria-hidden="true">${r.state === 'locked' ? '🔒' : PZ_ICON[r.kind]}</i><span><b>${escapeHtml(r.title ? TX(r.title) : kind)}</b><small>${escapeHtml(sub)}</small></span>${r.state === 'solved' ? pzStars(r.stars) : r.state === 'open' ? `<button type="button" class="btn small" data-go="${escapeAttr(r.mapId)}">${escapeHtml(TX('ui.pz-go'))}</button>` : ''}</div>`;
  }).join('')}</div>`;
  body.querySelectorAll('[data-go]').forEach(b=> b.addEventListener('click', ()=>{ playSubTab = 'conquest'; conquestWorldView = false; conquestSelectedMap = b.dataset.go; conquestSelectedNodeKey = null; switchTab('play'); }));
}
