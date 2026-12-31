// 2026-12-25 (package MAPACT1, owner 15:29: "Our random activites on the map - improve it to our new level of polish."): the wayside scene. Every small stop
// on the road opens in one painted place: the ground of the map you stand on, who or what you met, one line at a time, one bright button, the result there.
// Ships in the lazy group `puzzle` beside bramblewood-puzzle-ui.js (assemble_arena.py); the app calls it with pzCall. Rules, rewards and texts stay in arena_app.js.
// Catalogue: docs/design/mapact1-2026-12-25.md. Each kind has one signature move (WAY_MOVES): under 700 ms, a tap skips it, transform and opacity only.
var WAY_MOVES = { // [keyframes, ms, sound]; the hero's own way in
  hop:    [[{transform:'translateY(0) scale(.7,.5)', opacity:0}, {transform:'translateY(-34px) scale(.96,1.08)', opacity:1, offset:.5}, {transform:'none'}], 460, 'crateThunk'],
  sway:   [[{transform:'rotate(-11deg)'}, {transform:'rotate(8deg)', offset:.4}, {transform:'rotate(-4deg)', offset:.72}, {transform:'none'}], 640, 'branchRustle'],
  glow:   [[{transform:'scale(.94)', opacity:.25}, {transform:'scale(1.04)', opacity:1, offset:.6}, {transform:'none'}], 640, 'crystalTing'],
  sidle:  [[{transform:'translateX(-120px)', opacity:0}, {transform:'translateX(16px)', opacity:1, offset:.6}, {transform:'translateX(-6px)', offset:.8}, {transform:'none'}], 560, 'bushRustle'],
  splash: [[{transform:'translateY(60px) rotate(-10deg)', opacity:0}, {transform:'translateY(-26px) rotate(6deg)', opacity:1, offset:.55}, {transform:'none'}], 600, 'drip'],
  drop:   [[{transform:'translateY(-320px)', opacity:1}, {transform:'translateY(0) scale(1.1,.86)', offset:.62}, {transform:'translateY(-10px) scale(.98,1.03)', offset:.8}, {transform:'none'}], 520, 'crateThunk'],
  flutter:[[{transform:'translate(150px,-240px) rotate(18deg)', opacity:0}, {transform:'translate(-60px,-120px) rotate(-14deg)', opacity:1, offset:.45}, {transform:'translate(26px,-36px) rotate(8deg)', offset:.75}, {transform:'none'}], 680, 'featherFlutter'],
  roll:   [[{transform:'translateX(-75vw) rotate(-3deg)'}, {transform:'translateX(-28vw) translateY(-7px) rotate(2deg)', offset:.45}, {transform:'translateX(-9vw) rotate(-2deg)', offset:.75}, {transform:'none'}], 680, 'merchantBell'],
  peek:   [[{transform:'translateY(70px) scale(.3)', opacity:0}, {transform:'translateY(18px) scale(.6)', opacity:1, offset:.45}, {transform:'translateY(-12px) scale(1.06)', offset:.8}, {transform:'none'}], 640, 'bubble'],
  // 2026-12-25 (MAPS2238): what the octopus shows, the trebuchet's arm, the quarry roof
  bow:    [[{transform:'none'}, {transform:'scale(1.12,.6)', offset:.4}, {transform:'scale(1.12,.6)', offset:.62}, {transform:'none'}], 690, 'bubble'],
  wave:   [[{transform:'none'}, {transform:'rotate(17deg)', offset:.2}, {transform:'rotate(-15deg)', offset:.5}, {transform:'rotate(12deg)', offset:.76}, {transform:'none'}], 690, 'bubble'],
  spin:   [[{transform:'none'}, {transform:'scaleX(-1)', offset:.25}, {transform:'none', offset:.5}, {transform:'scaleX(-1)', offset:.75}, {transform:'none'}], 690, 'bubble'],
  lob:    [[{transform:'none'}, {transform:'rotate(-9deg)', offset:.3}, {transform:'rotate(13deg) translateY(-12px)', offset:.48}, {transform:'rotate(-3deg)', offset:.75}, {transform:'none'}], 640, 'crateThunk'],
  jolt:   [[{transform:'none'}, {transform:'translate(-14px,6px)', offset:.2}, {transform:'translate(12px,-4px)', offset:.45}, {transform:'translate(-7px,3px)', offset:.7}, {transform:'none'}], 520, 'crateThunk'],
  leap:   [[{transform:'translate(85vw,-70px) rotate(24deg) scale(.6)', opacity:1}, {transform:'translate(-14px,0) rotate(-7deg) scale(1.18)', offset:.6}, {transform:'none'}], 420, ''],
};
// who leads and how: a stop with no row here hops up from the grass
var WAY_CURIO = {signpost:'sidle', scarecrow:'sway', beehive:'sway', crab:'sidle', lantern:'glow', ashcairn:'glow', peddler:'roll', echo:'glow', glowpool:'glow', baobab:'sway', icefish:'splash', shell:'glow', wreck:'sway', wisp:'glow',
  anvil:'drop', eyrie:'sway', banner:'sway', kelpknot:'splash', thread:'drop', cartwheel:'roll', wolfsbane:'sidle', glassrose:'glow',
  'open-ocean-hermit-crab':'sidle', 'electric-ray':'glow', 'courier-pigeon':'flutter', pool:'glow', 'ammonite-fossil':'glow', 'snow-owl-sentinel':'flutter', 'octopus-tactician':'peek', 'garden-tiger-moth':'wave', 'slow-loris':'peek', 'trebuchet-crew':'sway', 'snow-ermine':'sidle', 'snow-leopard':'glow'};
var WAY_SPOT = {backpack:'flutter', fieldkit:'drop', shop:'roll', shop2:'roll', shop3:'roll', shop4:'roll', shop5:'roll', hamper:'roll', wanderer:'sidle', market:'drop', codex:'flutter', gauntlet:'drop', raid:'sway', nest:'sway', forge:'glow'};
var WAY_SMALL = ['lantern', 'shell', 'beehive', 'wisp', 'thread', 'bottle']; // things you could pick up stay smaller than people
var wayOpenNow = null;

function wayStyle(){
  if(document.getElementById('wayStyle')) return;
  const s = document.createElement('style'); s.id = 'wayStyle';
  s.textContent = `
.way-scene{position:fixed; inset:0; z-index:1200; display:flex; flex-direction:column; align-items:center; justify-content:flex-end; overflow:hidden; background:#140f0a; color:#fff4dc; padding:0;}
.way-scene[hidden]{display:none;} .way-scene:focus{outline:none;}
.way-scene, .pz-screen{--ink:#fff4dc; --ink-muted:#e9dcc0; --ink-soft:#e9dcc0;} /* always a dark ground: shared pieces (skill lines) read the light inks in both themes */
.way-bg{position:absolute; inset:-6%; /* the pictures carry a border of up to 12 of their 256 px: it stays outside the screen */ background:var(--way-bg) center 40% / cover no-repeat #2a2118; image-rendering:pixelated;}
.way-shade{position:absolute; inset:0; background:linear-gradient(180deg, rgba(14,9,5,.42) 0, rgba(14,9,5,0) 16%, rgba(14,9,5,0) 40%, rgba(14,9,5,.8) 66%, rgba(14,9,5,.95) 100%);}
:root[data-theme="dark"] .way-bg{filter:brightness(.72);}
@media (prefers-color-scheme:dark){ :root:not([data-theme="light"]) .way-bg{filter:brightness(.72);} }
.way-x{position:absolute; z-index:3; top:calc(12px + env(safe-area-inset-top, 0px)); left:12px; width:44px; height:44px; padding:0; border:0; border-radius:50%; background:rgba(20,14,9,.78); color:#fff4dc; font:800 18px/1 'Baloo 2',system-ui,sans-serif; cursor:pointer;}
.way-stage{position:relative; z-index:1; flex:0 0 auto; width:100%; height:clamp(170px, 34vh, 330px); display:flex; align-items:flex-end; justify-content:center; pointer-events:none;}
.way-stage > i{position:absolute; left:50%; pointer-events:none;}
.way-under{bottom:-9px; width:210px; height:26px; margin-left:-105px; border-radius:50%; background:radial-gradient(closest-side, rgba(0,0,0,.58), rgba(0,0,0,0));}
.way-light{bottom:-30px; width:380px; height:380px; margin-left:-190px; border-radius:50%; opacity:0; background:radial-gradient(closest-side, rgba(255,226,150,.75), rgba(255,200,100,.28) 45%, rgba(255,190,90,0));}
.way-scene.is-lit .way-light{opacity:.8;}
.way-ring{bottom:-12px; width:170px; height:44px; margin-left:-85px; border-radius:50%; border:3px solid rgba(220,244,255,.85); opacity:0;}
.way-hero{position:relative; height:100%; max-width:min(82vw, 440px); object-fit:contain; object-position:50% 100%; image-rendering:pixelated; transform-origin:50% 100%;}
.way-hero.is-small{height:62%;}
.way-hero.is-word{height:auto; font-size:120px; line-height:1.2;}
.way-foot{position:relative; z-index:2; width:100%; max-width:480px; box-sizing:border-box; display:flex; flex-direction:column; gap:12px; padding:20px 20px calc(24px + env(safe-area-inset-bottom, 0px));}
.way-foot::before, .way-scene .npc-prompt::before{content:''; position:absolute; z-index:-1; top:-16px; bottom:0; left:50%; width:100vw; margin-left:-50vw; pointer-events:none; background:linear-gradient(180deg, rgba(14,9,5,0), rgba(14,9,5,.84) 36px, rgba(14,9,5,.94));} /* the words never sit on the art, whatever their length */
.way-scene.is-ambush .way-foot::before{background:linear-gradient(180deg, rgba(48,6,3,0), rgba(48,6,3,.84) 36px, rgba(30,4,2,.94)); bottom:-50vh;}
.way-foot h2{margin:0; text-align:center; font:800 30px/1.1 'Baloo 2',system-ui,sans-serif; color:#fff4dc; text-shadow:0 2px 6px rgba(0,0,0,.7);}
.way-say{display:flex; align-items:center; gap:12px; min-height:122px;} .way-say.is-plain{justify-content:center; text-align:center; min-height:76px;}
.way-say img{flex:none; width:72px; height:72px; object-fit:contain; object-position:50% 100%; image-rendering:pixelated;}
.way-say img.is-round{width:60px; height:60px; border-radius:50%; object-fit:cover; box-shadow:0 0 0 2px #e0b85a;}
.way-say p{margin:0; font-size:18px; line-height:1.4;} .way-say.is-plain p{text-wrap:balance;}
.way-say b{display:block; font:800 15px/1.3 'Baloo 2',system-ui,sans-serif; color:#ffd56e;}
.way-gift{display:flex; justify-content:center; text-align:center; gap:20px; margin:0; font:800 22px/1.2 'Baloo 2',system-ui,sans-serif; color:#ffd56e;}
.way-acts{display:flex; flex-direction:column; gap:8px;}
.way-go, .way-alt{min-height:52px; padding:8px 18px; border:0; border-radius:16px; font:800 18px/1.2 'Baloo 2',system-ui,sans-serif; cursor:pointer;}
.way-go{background:#f0b93f; color:#2b1a08; box-shadow:0 4px 0 #a06e16;}
.way-go:active{transform:translateY(3px); box-shadow:0 1px 0 #a06e16;}
.way-alt{min-height:44px; background:none; color:#ffe9bd; font-size:15px;}
.way-go:focus-visible, .way-alt:focus-visible, .way-x:focus-visible{outline:3px solid #fff4dc; outline-offset:2px;}
.way-even{min-height:48px; padding:8px 18px; border:0; border-radius:16px; background:rgba(255,233,189,.17); color:#ffe9bd; font:800 17px/1.2 'Baloo 2',system-ui,sans-serif; cursor:pointer;} /* 2026-12-25 (MAPS2238): choices of equal weight, none lit */
.way-even:focus-visible{outline:3px solid #fff4dc; outline-offset:2px;}
.way-stage > .way-strew{bottom:-10px; width:min(94vw, 460px); transform:translateX(-50%); display:flex; justify-content:space-between;} .way-strew svg{display:block; width:34px; height:34px;} .way-strew span:nth-child(odd){transform:translateY(7px) rotate(38deg);} .way-strew span:nth-child(even){transform:rotate(-24deg);}
.way-stage > .way-prop{position:absolute; bottom:0; max-width:none; image-rendering:pixelated;}
.way-scene.is-dim .way-hero{filter:brightness(.42);} .way-scene.is-dim .way-light{opacity:0;}
@media (min-width:900px){ .way-stage{height:min(40vh, 380px);} .way-foot{padding-bottom:40px;} .way-scene::after{content:''; position:absolute; inset:auto 0 0; height:46%; pointer-events:none; background:radial-gradient(ellipse 46% 100% at 50% 100%, rgba(14,9,5,.55), rgba(14,9,5,0));} }
@media (max-height:640px){ .way-stage{height:26vh;} .way-foot{gap:8px; padding-top:12px;} .way-say{min-height:72px;} }
/* the Ambush: no button, no place to rest, straight into the fight */
.way-scene.is-ambush .way-shade{background:linear-gradient(180deg, rgba(70,8,4,.5) 0, rgba(70,8,4,0) 30%, rgba(48,6,3,.86) 58%, rgba(30,4,2,.96) 100%);}
.way-scene.is-ambush{justify-content:center;} .way-scene.is-ambush .way-foot{align-items:center; text-align:center; padding-bottom:12vh;} .way-scene.is-ambush h2{font-size:40px; color:#ffdf8a;}
.way-scene.is-ambush p{margin:0; font-size:18px;} .way-scene.is-ambush small{font-size:15px; color:#ffe9bd;}
.way-scene.is-out{opacity:0; transition:opacity .25s;}
/* the wandering merchant: his barrow is the scene (openWandererDeal keeps its own rows and buttons) */
.way-scene .npc-prompt{position:relative; z-index:2; display:block; width:100%; max-width:480px; box-sizing:border-box; padding:16px 20px calc(24px + env(safe-area-inset-bottom, 0px)); border-radius:0; background:none; color:#fff4dc; box-shadow:none; animation:none;}
.way-scene .npc-name{display:block; text-align:center; font:800 30px/1.1 'Baloo 2',system-ui,sans-serif;} .way-scene .npc-prompt p{margin:8px 0; text-align:center; font-size:18px;}
.way-scene .wd-offer{display:grid; grid-template-columns:1fr auto; gap:2px 12px; align-items:center; margin:0; padding:10px 0; border-radius:0; background:none; border-top:1px solid rgba(255,233,189,.22);}
.way-scene .wd-price{font-size:15px;} .way-scene .wd-offer .btn{grid-column:2; grid-row:1 / span 2; align-self:center; margin:0; min-height:48px;}
.way-scene .wd-offer .btn.primary{background:#f0b93f; color:#2b1a08; border:0; box-shadow:0 4px 0 #a06e16;}
.way-scene .wd-have{text-align:center; margin:4px 0 8px; font-size:14px;} .way-scene .wd-actions{justify-content:center;} .way-scene .wd-actions .btn{min-height:44px; background:none; border:0; box-shadow:none; color:#ffe9bd; font-size:15px;}
`;
  document.head.appendChild(s);
}
function wayBg(mapId){ const m = CONQUEST_MAPS.find(x=> x.id === mapId), pick = [mapId, MAP_ART_ALIAS[mapId], m && m.parent, 'm1'].find(x=> x && ART19_BF.has(x)); return artUrl('battlefields/' + pick); }
function wayHero(art, word){ const src = wayArtUrl(art); return src ? `<img class="way-hero${WAY_SMALL.includes(art) ? ' is-small' : ''}" src="${escapeAttr(src)}" alt="" data-fb="${escapeAttr(word || '')}" onerror="const s=document.createElement('span');s.className='way-hero is-word';s.textContent=this.dataset.fb;this.replaceWith(s)">` : `<span class="way-hero is-word" aria-hidden="true">${escapeHtml(word || '✨')}</span>`; }
function wayStageHTML(art, word){ return `<div class="way-stage" aria-hidden="true"><i class="way-light"></i><i class="way-ring"></i><i class="way-ring"></i><i class="way-under"></i>${wayHero(art, word)}</div>`; }
function wayBackHTML(mapId){ return `<i class="way-bg" style="--way-bg:url('${escapeAttr(wayBg(mapId))}')"></i><i class="way-shade"></i>`; }
// one signature move; returns a function that ends it at once (a tap)
function wayMove(scr, move){
  const m = WAY_MOVES[move] || WAY_MOVES.hop, hero = scr.querySelector('.way-hero'), runs = [];
  if(move === 'glow') scr.classList.add('is-lit');
  try{ if(m[2] && SoundKit[m[2]]) SoundKit[m[2]](); }catch(e){}
  if(pzCalm() || !hero || !hero.animate) return ()=>{};
  runs.push(hero.animate(m[0], {duration:m[1], easing:'cubic-bezier(.3,.7,.3,1)'}));
  if(move === 'glow') runs.push(scr.querySelector('.way-light').animate([{opacity:0, transform:'scale(.3)'}, {opacity:1, transform:'scale(1.1)', offset:.6}, {opacity:.8, transform:'none'}], {duration:m[1]}));
  if(move === 'splash' || move === 'drop' || move === 'hop') scr.querySelectorAll('.way-ring').forEach((r, i)=> runs.push(r.animate([{opacity:0, transform:'scale(.2)'}, {opacity:.9, transform:'scale(.6)', offset:.3}, {opacity:0, transform:'scale(1.7)'}], {duration:420, delay:move === 'splash' ? 40 + i * 130 : 220 + i * 40})));
  if(move === 'leap') runs.push(scr.querySelector('.way-bg').animate([{transform:'none'}, {transform:'translate(-9px,5px) scale(1.03)', offset:.62}, {transform:'translate(6px,-4px) scale(1.03)', offset:.78}, {transform:'none'}], {duration:560}));
  return ()=> runs.forEach(a=>{ try{ a.finish(); }catch(e){} });
}
function wayCount(scr, gifts){ // the reward, shown in the scene: it pops above the button
  const g = scr.querySelector('.way-gift'); if(!g || !gifts || !gifts.length) return;
  g.hidden = false; g.innerHTML = gifts.map(x=> `<span>${x}</span>`).join('');
  if(!pzCalm()) g.querySelectorAll('span').forEach((x, i)=> x.animate([{transform:'translateY(-60px) scale(.3)', opacity:0}, {transform:'translateY(4px) scale(1.25)', opacity:1, offset:.6}, {transform:'none'}], {duration:420, delay:i * 80, fill:'backwards', easing:'cubic-bezier(.3,.7,.3,1)'}));
  try{ SoundKit.coinRegister(); }catch(e){}
}
// open a scene. o: {map, art, word, name, move}. ask(line, choices) shows one line and resolves to the picked choice's index, or -1 when the player leaves.
function wayScene(o){
  wayStyle(); if(wayOpenNow) wayOpenNow.close();
  const scr = document.createElement('div'), back = document.activeElement; let done = null, gone = false;
  scr.className = 'way-scene'; scr.tabIndex = -1; scr.dataset.move = o.move || 'hop'; scr.setAttribute('role', 'dialog'); scr.setAttribute('aria-modal', 'true'); scr.setAttribute('aria-label', o.name);
  scr.innerHTML = `${wayBackHTML(o.map)}<button type="button" class="way-x" aria-label="${escapeAttr(TX('ui.pz-close'))}">✕</button>${wayStageHTML(o.art, o.word)}
    <div class="way-foot"><h2>${escapeHtml(o.name)}</h2><div class="way-say" aria-live="polite" hidden></div><p class="way-gift" hidden></p><div class="way-acts"></div></div>`;
  const tell = k=>{ const d = done; done = null; if(d) d(k); };
  const close = ()=>{ if(gone) return; gone = true; wayOpenNow = null; document.removeEventListener('keydown', onKey, true); clearInterval(watch); scr.remove(); document.body.classList.remove('pz-open'); try{ back && back.isConnected && back.focus({preventScroll:true}); }catch(e){} tell(-1); };
  const onKey = e=>{ if(e.key === 'Escape'){ e.stopPropagation(); close(); } else if((e.key === 'Enter' || e.key === ' ') && document.activeElement === scr){ e.preventDefault(); scr.click(); } else if(e.key === 'Tab'){ const f = [...scr.querySelectorAll('button')], i = f.indexOf(document.activeElement); e.preventDefault(); (f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length] || f[0]).focus(); } };
  const tab0 = currentTab, watch = setInterval(()=>{ if(currentTab !== tab0 || (matchState && !matchState.over)) close(); }, 300); // a fight or another page never stays behind it
  document.body.appendChild(scr); document.body.classList.add('pz-open'); document.addEventListener('keydown', onKey, true);
  scr.querySelector('.way-x').onclick = close;
  let end = wayMove(scr, o.move);
  scr.addEventListener('pointerdown', ()=>{ end(); });
  scr.addEventListener('click', e=>{ if(e.target.closest('button')) return; const only = scr.querySelectorAll('.way-acts button'); if(only.length === 1) only[0].click(); }); // a tap anywhere turns the page while there is nothing to choose
  const S = {scr, close, tell, open: ()=> !gone, gift: g=> wayCount(scr, g), move: m=>{ end = wayMove(scr, m); },
    hero(art, move){ const h = scr.querySelector('.way-hero'); if(h) h.outerHTML = wayHero(art, ''); end = wayMove(scr, move); },
    ask(line, choices){
      if(gone) return Promise.resolve(-1);
      const say = scr.querySelector('.way-say'), acts = scr.querySelector('.way-acts');
      say.hidden = !line; if(line){ say.classList.toggle('is-plain', !line.who); const sp = line.who ? speakerFor(line.who) : null, d = sp && sp.card && getCardDefs()[sp.card], pt = sp && window.StoryUI && StoryUI.portrait ? StoryUI.portrait(line.who, sp.art || (d && d.art)) : null;
        const same = o.art && line.who && wayArtUrl(line.who) === wayArtUrl(o.art); // who speaks already stands there: no second picture
        say.innerHTML = `${pt && pt.src && !same ? `<img class="${pt.cut ? '' : 'is-round'}" src="${escapeAttr(pt.src)}" alt="">` : ''}<p>${sp ? `<b>${escapeHtml(sp.name)}</b>` : ''}<span>${escapeHtml(line.text)}</span></p>`;
        if(!pzCalm() && say.animate) say.animate([{opacity:0, transform:'translateY(8px)'}, {opacity:1, transform:'none'}], {duration:180, easing:'ease-out'}); }
      acts.innerHTML = choices.map((c, i)=> `<button type="button" class="${line.even && choices.length > 1 ? 'way-even' : i ? 'way-alt' : 'way-go'}">${escapeHtml(c)}</button>`).join('');
      const bs = [...acts.children]; bs.forEach((b, i)=> b.onclick = ()=>{ bs.forEach(x=> x.onclick = null); tell(i); }); scr.focus({preventScroll:true});
      return new Promise(r=>{ done = r; });
    }};
  wayOpenNow = S; return S;
}
// a conversation of DIALOGUES, played in the scene. Resolves to {replies, act, left}: the act (a place to go) waits for the caller; left = the player closed it early.
// c (2026-12-25, MAPS2238): the discovery it belongs to, for the fields only its lines use (see cur_mfs_pup in arena_app.js); stay = it is not over yet
async function wayTalk(S, id, last, onReply, c){
  const all = (dialogueScript(id) || {lines:[]}).lines, done = all.findIndex(l=> l.label === '@done'), L = done < 0 ? all : all.slice(0, done), at = {}, replies = [], used = new Set(); let act = null, offered = false, stay = false, i = 0, guard = 0; // offered: a reply could take you there
  L.forEach((l, k)=>{ if(l.label) at[l.label] = k; });
  if(c){ const st = String(loadDialogueFlags()['cur:' + c.key] || ''); i = at['@' + (st[0] === '?' ? (curioIf(st.slice(1)) ? 'ready' : 'wait') : st)] || 0; }
  const after = (l, k)=> l.goto === '__end' ? L.length : l.goto && at[l.goto] != null ? at[l.goto] : k + 1;
  while(i < L.length && guard++ < 200){
    const l = L[i]; if(l.when && !curioIf(l.when)){ i++; continue; }
    if(l.act) act = l.act; stay = !!l.stay; wayKeep(c, l.keep); const endLine = c ? wayLine(S, l, c) : null;
    const ops = l.options && l.options.filter(o=> !used.has(o.label)), n = after(l, i), say = l.text && l.text.includes('{') ? Object.assign({}, l, {text:_t(l.text, {maps:mapsPassed() + 1, fights:(loadConquestProgress().completed || []).length})}) : l;
    const asked = S.ask(say, ops ? ops.map(o=> o.label) : [n < L.length ? 'Next' : offered && !act ? TX('ui.way-back') : last]), stop = endLine && endLine(), pick = await asked, dark = stop && stop();
    if(pick === -2){ i = at[l.wait[1]]; continue; } // nobody tapped
    if(pick < 0) return {replies, act:null, left:true, stay};
    if(ops && c){ const o = ops[pick]; if(o.once) used.add(o.label);
      if(o.cost && !wayCost(S, o.cost)){ i = at[o.poor]; continue; }
      wayKeep(c, o.keep); if(o.done) setDialogueFlag('seen:' + c.dialogue, true); if(dark && o.dark){ i = at[o.dark]; continue; } }
    if(ops){ const o = ops[pick]; offered = offered || ops.some(x=> x.act); replies.push(o.label); if(o.act) act = o.act; if(onReply) onReply(o.label, S); i = o.goto && at[o.goto] != null ? at[o.goto] : i + 1; } else i = n;
  }
  return {replies, act, left:false, stay, declined:offered && !act};
}
// ---- 2026-12-25 (MAPS2238): what a discovery's line does beside being read
function wayKeep(c, v){ if(c && v) setDialogueFlag('cur:' + c.key, v.replace(/wins\+(\d+)/, (m, n)=> 'wins=' + ((loadLifetimeStats().wins || 0) + +n))); }
function wayLook(S, c, l){ const p = c.paint && c.paint[loadDialogueFlags()['cur:' + c.key]], stage = S.scr.querySelector('.way-stage'), old = stage.querySelector('.way-prop'); let h = S.scr.querySelector('.way-hero');
  if(p && h && !String(h.src).includes(p)){ h.outerHTML = wayHero(p, c.icon); h = S.scr.querySelector('.way-hero'); } if(old) old.remove();
  const pr = c.prop && !(c.prop.gone && curioIf(c.prop.gone)) && c.prop; if(pr) stage.insertAdjacentHTML('beforeend', `<img class="way-prop" src="${escapeAttr(wayArtUrl(pr.art))}" alt="" style="${pr.css}">`);
  if(h) h.style.cssText = (pzCalm() ? '' : 'transition:clip-path .5s ease-out, opacity .4s, transform .4s;') + (pr && pr.hero || '') + (l && l.look || ''); return h; } // its paint, the thing beside it, and the line's own look (far off, half uncovered, gone)
function wayCost(S, cost){ const ks = Object.keys(cost); if(ks.some(k=> (myCurrencies[k] || 0) < cost[k])) return false; ks.forEach(k=> myCurrencies[k] -= cost[k]); saveCurrencies(); S.gift(ks.map(k=> `${CURRENCY_META[k].glyph} −${cost[k]}`)); return true; }
// the picture, the gift (once: the talk only plays while it is unseen, and paying marks it seen); returns the start of the line's clock, which returns its stop (true = it stopped in the dark)
function wayLine(S, l, c){
  if(l.hero) S.hero(l.hero, l.move || 'hop'); else if(l.move) S.move(l.move);
  const h = wayLook(S, c, l), stage = S.scr.querySelector('.way-stage'), old = stage.querySelector('.way-strew'); if(old) old.remove();
  if(l.strew) stage.insertAdjacentHTML('beforeend', `<i class="way-strew">${`<span>${CURRENCY_META.gold.glyph}</span>`.repeat(l.strew)}</i>`);
  if(l.gift && !S.paid){ S.paid = true; setDialogueFlag('seen:' + c.dialogue, true); Object.keys(l.gift).forEach(k=> grantCurrency(k, l.gift[k])); S.gift(Object.keys(l.gift).map(k=> `${CURRENCY_META[k].glyph} +${l.gift[k]}`)); }
  if(!l.wait && !l.blink) return null;
  return ()=>{ let t = 0, dark = false;
    if(l.wait){ t = setTimeout(()=> S.tell(-2), l.wait[0]); if(h && !pzCalm()) h.animate([{transform:'scale(.45)'}, {transform:'scale(.45)', offset:.2}, {transform:'none'}], {duration:l.wait[0], easing:'steps(9)'}); } // it comes nearer, a hop at a time
    if(l.blink){ S.scr.classList.add('is-lit'); t = setInterval(()=>{ dark = !dark; S.scr.classList.toggle('is-lit', !dark); S.scr.classList.toggle('is-dim', dark); const p = S.scr.querySelector('.way-say span'); if(p) p.textContent = _t(dark ? l.dark : l.text); }, l.blink); }
    return ()=>{ clearTimeout(t); clearInterval(t); S.scr.classList.remove('is-dim'); if(h) h.getAnimations().forEach(a=> a.cancel()); return dark; }; };
}

// ---- the stops
async function wayCurio(c, el){
  const flag = k=> loadDialogueFlags()[k + c[k === 'seen:' ? 'dialogue' : 'key']], isSeen = ()=> !!flag('seen:'), seen = isSeen(), was = flag('cur:'), S = wayScene({map:c.map, art:curioArt(c), word:c.icon, name:_t(c.name), move:WAY_CURIO[c.key]}); wayLook(S, c);
  if(seen){ const own = (dialogueScript(c.dialogue) || {lines:[]}).lines.find(l=> l.label === '@done' && curioIf(l.when)); if(own) wayLine(S, own, c); // MAPS2238: it remembers you
    await S.ask(own || {text:_t(CURIO_AFTER[Math.floor(Math.random() * CURIO_AFTER.length)])}, [TX('ui.way-back')]); return S.close(); }
  const r = await wayTalk(S, c.dialogue, TX('ui.way-back'), null, c); S.close(); if((c.then || c.at || c.paint || r.stay) && (isSeen() || flag('cur:') !== was) && currentTab === 'play' && !(matchState && !matchState.over)) renderPlay(); // it stands there as you left it
  if(!isSeen() && (r.left || r.stay)) return;
  setDialogueFlag('seen:' + c.dialogue, true); if(el && el.isConnected){ fadeNewBang(el); el.classList.add('is-done'); }
  if(r.act) return performDialogueAct(r.act);
  if(HIDDEN_SKIRMISHES.some(h=> (h.reveal || {}).curiosity === c.dialogue)) renderPlay(); // the fight it reveals lands on the map now, not on the next visit
}
async function wayWell(el){
  const S = wayScene({map:'m1', art:'well', word:'🪣', name:TX('ui.fix3-old-well'), move:'splash'});
  if(loadDialogueFlags()['seen:well_m1']){ await S.ask({text:TX('toast.the-water-is-still-something-down')}, [TX('ui.way-back')]); return S.close(); }
  let paid = false;
  const r = await wayTalk(S, 'well_m1', TX('ui.way-back'), label=>{ if(label !== 'Toss in a leaf.' || paid) return; paid = true; setDialogueFlag('seen:well_m1', true); // paid once, so the flag is written with it
    grantCurrency('gold', 25); saveCurrencies(); S.gift([mapleLeafIconHTML() + ' +25']); wayMove(S.scr, 'splash'); });
  S.close(); if(r.left && !paid) return;
  setDialogueFlag('seen:well_m1', true); if(el && el.isConnected){ fadeNewBang(el); el.classList.add('is-done'); }
}
async function waySmallCave(el){
  const S = wayScene({map:'m2', art:'cave', word:'🕳️', name:_t('A small cave'), move:'glow'}), n = ()=> Number(loadDialogueFlags()['cave_m2_talks'] || 0);
  if(n() >= CAVE_M2_LINES.length){ S.hero('dweller', 'peek'); await S.ask({text:_t('The cave dweller waves its little shell at you.')}, [TX('ui.way-back')]); return S.close(); }
  while(S.open()){ // each look counts as one visit, as each tap on the cave did
    const k = n(), last = k + 1 === CAVE_M2_LINES.length; setDialogueFlag('cave_m2_talks', k + 1); if(el && el.isConnected) fadeNewBang(el);
    if(last){ unlockCardForPlayer('tiny-cave-dweller', 'secret'); if(el && el.isConnected){ el.classList.remove('is-new'); el.classList.add('is-done'); } S.hero('dweller', 'peek'); S.gift([TX('toast.tiny-cave-dweller-joined-your-nest')]); }
    const pick = await S.ask({text:_t(CAVE_M2_LINES[k])}, last ? [TX('ui.way-back')] : [TX('ui.way-closer'), TX('ui.way-back')]);
    if(last || pick !== 0) break; try{ SoundKit.drip(); }catch(e){}
  }
  S.close();
}
async function wayCourier(id, mapId, el){
  const pack = getShopPacks().find(p=> p.id === id) || {};
  const S = wayScene({map:mapId, art:'courier', word:'🐭', name:_t(pack.name || ''), move:'drop'});
  const pick = await S.ask({who:'mouse', text:TX('ui.way-delivery')}, [TX('ui.way-open')]); S.close();
  if(pick === 0 && openFreePack(id) && el && el.isConnected) el.remove();
}
// a place that opens on the road, the note, the kit, a merchant's first hello: its conversation, then the place
async function waySpot(sp, gifts){
  const S = wayScene({map:sp.map, art:sp.key, word:sp.icon, name:_t(sp.name), move:WAY_SPOT[sp.key]});
  if(gifts) S.gift(gifts);
  const r = DIALOGUES[sp.dialogue] ? await wayTalk(S, sp.dialogue, TX('ui.way-in')) : {left:(await S.ask(null, [TX('ui.way-in')])) < 0};
  S.close(); if(sp.dialogue) setDialogueFlag('seen:' + sp.dialogue, true);
  if(!r.left && !r.declined && !villageDoor(sp)) sp.go(); // "Later." stays on the road; 2026-12-31 (VILLAGE2): a place of the village goes up there first
}
// somebody with a favour to ask stands by your pawn until you answer (the offer itself is on the Quest Board either way)
function wayGiver(map, canvas){
  if(!errandsOpen()) return; const e = loadErrands(), o = e.active.length < ERRANDS_MAX && e.offers.find(x=> !x.met) /* full: nobody asks, the offer waits on the Quest Board */, t = o && ERRAND_TEMPLATES.find(x=> x.id === o.tid); if(!t) return;
  const pawn = canvas.querySelector('.map-pawn'), sp = speakerFor(t.who), b = document.createElement('button');
  b.type = 'button'; b.className = 'map-spot pz-stop way-giver is-new'; b.setAttribute('aria-label', _t(sp.name));
  b.style.left = Math.max(10, Math.min(90, (pawn ? parseFloat(pawn.style.left) || 50 : 50) + 12)) + '%'; b.style.top = Math.max(12, Math.min(88, pawn ? parseFloat(pawn.style.top) || 50 : 50)) + '%';
  b.innerHTML = `<span class="map-spot-ico">${waySpriteHTML(t.who, sp.icon)}</span><span class="map-spot-new">!</span>`;
  b.onclick = ev=>{ ev.stopPropagation(); if(conquestLayoutEdit || conquestLinkEdit || mapTileBlocked(b)) return; wayErrand(t, map.id).then(ok=>{ if(ok && b.isConnected) b.remove(); }); };
  canvas.appendChild(b);
}
async function wayErrand(t, mapId){
  errandScript(t);
  const S = wayScene({map:mapId, art:t.who, word:speakerFor(t.who).icon, name:_t(t.title), move:'sidle'}), rw = errandReward(t);
  if(loadErrands().active.length >= ERRANDS_MAX){ await S.ask({text:`You have ${ERRANDS_MAX} quests already`}, [TX('ui.way-back')]); S.close(); return true; } // filled up on the Quest Board while they stood here
  S.gift([`✨ ${rw.dust}`, `${mapleLeafIconHTML()} ${rw.gold}`].concat(t.shard ? [escapeHtml(_t((getCardDefs()['iron-shard'] || {}).name || ''))] : []));
  const r = await wayTalk(S, 'errand:' + t.id, TX('ui.way-back'), label=>{ if(label === 'I’ll do it.' && acceptErrand(t.id)) wayMove(S.scr, 'hop'); });
  S.close(); if(!r.replies.length) return false;
  const e = loadErrands(); e.offers.forEach(x=>{ if(x.tid === t.id) x.met = true; }); saveErrands(e); return true;
}
// the merchant's own window (openWandererDeal) takes the scene's place and barrow
function wayBarrow(ov, w){
  wayStyle(); ov.classList.add('way-scene'); ov.querySelectorAll('.way-bg, .way-shade, .way-stage, .way-x').forEach(x=> x.remove());
  const face = ov.querySelector('.npc-face'); if(face) face.remove();
  ov.insertAdjacentHTML('afterbegin', `${wayBackHTML(w.mapId)}<button type="button" class="way-x" aria-label="${escapeAttr(TX('ui.pz-close'))}">✕</button>${wayStageHTML(w.id, w.icon)}`);
  const bye = ()=> ov.querySelector('[data-wd-close]').click(); ov.querySelector('.way-x').onclick = bye; ov.tabIndex = -1;
  ov.onkeydown = e=>{ if(e.key === 'Escape' && !ov.hidden && ov.querySelector('[data-wd-close]')){ e.preventDefault(); e.stopPropagation(); bye(); } }; // and the phone's Back (ui51Back)
  wayMove(ov, 'roll');
}
// the Ambush's pop-up: the raider leaps out over the place you stood; runAmbush starts the fight as before
function wayAmbush(el, hb, mapId){
  wayStyle(); if(!el.isConnected) return; const card = el.querySelector('.ambush-pop-card'); el.classList.add('way-scene', 'is-ambush');
  el.innerHTML = `${wayBackHTML(mapId)}${wayStageHTML(hb ? 'raider-bird' : 'raider-otter', hb ? '🐦' : '🦦')}<div class="way-foot">${card ? [...card.children].filter(x=> !x.classList.contains('ambush-pop-ico')).map(x=> x.outerHTML.replace(/^<h3>(.*)<\/h3>$/, '<h2>$1</h2>')).join('') : ''}</div>`;
  wayMove(el, 'leap');
}
// Look closer, solved: what you found, together on the map's ground, then the reward card
async function wayFinds(p, stars){
  const glints = p.content.glints.filter(g=> !g.decoy), S = wayScene({map:p.mapId, art:'', word:'', name:TX(p.title), move:'hop'}), stage = S.scr.querySelector('.way-stage');
  stage.querySelector('.way-hero').remove(); S.scr.classList.add('is-lit');
  stage.insertAdjacentHTML('beforeend', `<div class="way-finds">${glints.map(pzGlintArt).join('')}</div>`);
  if(!pzCalm()) stage.querySelectorAll('.way-finds > *').forEach((x, i)=> x.animate([{transform:`translate(${(i - 1) * 150}px,-220px) scale(.4)`, opacity:0}, {transform:'translateY(6px) scale(1.12)', opacity:1, offset:.7}, {transform:'none'}], {duration:420, delay:i * 90, fill:'backwards', easing:'cubic-bezier(.3,.7,.3,1)'}));
  try{ SoundKit.crystalTing(); }catch(e){}
  S.gift([pzStars(stars)]);
  await S.ask({text:TX('ui.pz-solved')}, [p.reward ? TX('ui.way-take') : TX('ui.way-back')]); S.close();
}
