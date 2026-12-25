/* ============================================================
   The effects reel (2026-12-25, package VFXREEL1; owner 15:54: "For admins only, on the site, can you show a rapid vfx feature of our foil
   treatments, rarity treatments, all our effects etc that is real dynamic and accessible from the main menu").
   window.BwVfxReel.open() / close(). Admin only: adminReelBtn / adminReelOpen (arena_app.js) fetch this script on the tap and check again.
   It plays the Effects Lab's own demos (window.FXLAB: inventory, stages, manifest/*.js, bundled by tools/build/vfxreel.py) with the running
   game's functions, plus the items built from the game's own lists below (finishes, rarities, skins, backs, number styles, weathers).
   Nothing here is an effect: a new one goes in the game and the lab (add-effect skill) and shows up by itself.
   Admin texts are plain English, not translated (translate="no"), as on the Admin page.
   ============================================================ */
(function(W){
'use strict';
const L = W.FXLAB, D = document, $ = (s, r)=> (r || D).querySelector(s), $$ = (s, r)=> [...(r || D).querySelectorAll(s)];
const BEAT = 500, FLAG_KEY = 'bramblewood_vfxreel_flags_v1', BEST = 14; // ms a beat; items a chapter gets in the Best of tour
const CHAPTERS = [
  {k:'foils', name:'Foils and finishes', chip:'✨ Foils', areas:['foil', 'card-treatment'], floors:['m11', 'm7', 'mr'], beats:3},
  {k:'rarities', name:'Rarities', chip:'💎 Rarities', areas:['pack-card-open'], floors:['mu', 'mk', 'm3'], beats:3},
  {k:'skills', name:'Skills', chip:'⚔️ Skills', areas:['combat-attack', 'combat-skill', 'status', 'skill', 'fx7', 'fx10'], floors:['m1', 'mf', 'mq', 'mw', 'mt', 'm2'], beats:3},
  {k:'fields', name:'Fields and weather', chip:'🌧️ Fields', areas:['field', 'weather-time', 'darkness-light', 'world-ambience'], floors:['m6', 'md', 'mb', 'm5', 'm7', 'mw'], beats:3},
  {k:'big', name:'Big moments', chip:'👑 Big', areas:[], floors:['m3', 'mh', 'm8', 'm11'], beats:5}, // and every area no other chapter names
  {k:'units', name:'Skins and unit effects', chip:'🦊 Units', areas:['death', 'summon-spawn', 'summon', 'creature'], floors:['mc', 'mo', 'my', 'mp'], beats:3},
  {k:'text', name:'Text effects', chip:'🔤 Text', areas:['ui-feedback', 'tutorial-dialogue'], floors:['ml', 'm4', 'mj'], beats:3},
];
const chapterOf = (id, area)=> /^(map-title-|fun-vfx[cd]-text|fun-text)/.test(id) ? 'text' : /^p3-/.test(id) ? 'units' : (CHAPTERS.find(c=> c.areas.includes(area)) || CHAPTERS[4]).k;
const failed = new Map(); // id -> message: an effect that threw is skipped and listed, the reel goes on
const fail = (id, e)=>{ if(!failed.has(id)) failed.set(id, String((e && e.message) || e).slice(0, 160)); };
const esc = s=> String(s == null ? '' : s).replace(/[&<>"]/g, c=> ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const defs = ()=> getCardDefs();

// ---------------- the items the game's own lists give (the lab has no row for each) ----------------
let pool = []; // real unit cards with a picture, for the stages
function cardOf(rarity, i){ const l = Object.values(defs()).filter(d=> d.art && !d.test && !d.token && d.rarity === rarity); return l.length ? l[(i || 0) % l.length] : null; }
let stars = []; const heroes = ()=> stars; // the big, rare cards: the foils' models
const plain = d=> Object.assign({}, d, {locked:false});
// one big card in the middle of the stage, or n in a grid
function cardsOn(ctx, tiles, cls){
  const root = ctx.root; root.innerHTML = `<div class="vr-cards ${cls || (tiles.length > 1 ? 'is-grid' : 'is-one')}">${tiles.map((h, i)=> `<div class="board-card vr-slot" data-uid="vr${i}">${h}</div>`).join('')}</div>`;
  try{ decorateHolo(root); }catch(e){} return $$('.vr-slot', root); }
const foilTile = (d, fin)=> cardTileHTML(plain(d), {editable:false, size:'detail', extraClass:'is-holo ' + fin + (fin === 'holo-cosmos' ? ' holo-starlight' : '')});
// tilted as if by hand: the light sweeps over it (the lab's ctx.tilt sets the pointer's own variables) until the reel moves on
async function hand(ctx, tiles, ms){ const go = t=> ctx.tilt(t, ms || 1500); await Promise.all(tiles.map((t, i)=> ctx.wait(i*60).then(()=> go(t)))); }
const finName = f=> (typeof CI_FINISH_NAMES !== 'undefined' && CI_FINISH_NAMES[f]) || f.replace(/^holo-/, '').replace(/^./, c=> c.toUpperCase());
function own(id, name, chapter, play, extra){ // an item of the reel's own: an inventory row first (register() wants one), always live: it is drawn from the running game
  if(!L.byId.has(id)){ const e = Object.assign({id, area:'reel', name, status:'live', priority:1, reel:chapter}, extra || {}); L.inventory.push(e); L.byId.set(id, e); }
  L.register({id, stage:(extra && extra.stage) || 'screen', variants:[{key:'A', play}]}); }
const lists = {
  finishes: ()=> [...new Set(CI_FINISHES)],
  rarities: ()=> RARITY_DEFS.filter(r=> !r.derived).map(r=> r.key),
};
const TEASE = {rare:'tease-rare', veryrare:'tease-rare', superrare:'tease-rare', epic:'tease-epic', heroic:'tease-epic', unique:'tease-epic', legendary:'tease-legend', mythic:'tease-legend', ancient:'tease-legend', divine:'tease-legend', void:'tease-legend', daemonic:'tease-legend'};
function rarityShow(r){ return async ctx=>{ // the pack moment: this rarity's own back glow, flip and reveal, on a real card of it
  const X = W.FX.D, as = r.as || r.key, d = cardOf(r.key) || cardOf(as) || pool[0]; ctx.pack.deal(); const c = ctx.pack.cards[0];
  ctx.pack.cards.slice(1).forEach(x=> x.remove()); ctx.root.classList.add('is-solo');
  const col = r.color; c.style.setProperty('--rarity-a', col); c.style.setProperty('--rarity-b', col);
  c.classList.remove('tease-rare', 'tease-epic', 'tease-legend', 'is-new'); if(TEASE[as]) c.classList.add(TEASE[as]);
  const f = $('.po2-front', c); f.innerHTML = cardTileHTML(plain(Object.assign({}, d, {rarity:r.key})), {editable:false, size:'detail'});
  $$('.po2-rar', c).forEach(x=>{ x.textContent = r.label; }); if(['mythic', 'ancient', 'divine', 'void', 'daemonic'].includes(as)) X.packTease(c, as);
  await ctx.wait(380); ctx.pack.flip(0); try{ SoundKit.cardFlip(); SoundKit.packReveal(RARITY_TIER_BANDS.indexOf(as)); }catch(e){}
  const more = as === 'heroic' ? X.revealHeroic : as === 'legendary' ? X.revealLegendary : ['mythic', 'ancient', 'divine', 'void', 'daemonic'].includes(as) ? e=> X.revealTop(e, as, 'A') : null;
  if(more) await more(c); await ctx.wait(900); }; }
const NUMBERS = [['', '-3', 'Damage'], ['crit', '-9', 'Critical'], ['heavy', '-14', 'Heavy hit'], ['heal', '+4', 'Heal'], ['bleed', '-2', 'Bleed'], ['heat', '-3', 'Burn'], ['cold', '-2', 'Cold'], ['poison', '-2', 'Poison'], ['shock', '-4', 'Shock'],
  ['psychic', '-3', 'Psychic'], ['grace', '-5', 'Grace'], ['devilry', '-6', 'Devilry'], ['stone', '-2', 'Stone'], ['blocked', 'Blocked', 'Blocked'], ['evaded', 'Miss', 'Evaded'], ['stat', '+2 ⚔', 'Stat up'], ['stat-down', '-2 ⚔', 'Stat down'], ['lumber', '+1 🪵', 'Lumber'], ['gold', '+5', 'Gold'], ['quick', 'Quick!', 'Quick strike']];
const num = (el, n)=> floatText(el, n[1], n[0] === 'heavy' ? '' : n[0], n[0] === 'heavy' ? {heavy:true, slam:1} : {});
const SKIES = ['dawn', 'day', 'gold', 'dusk', 'night', 'misty', 'soft'];
const SHADERS = [[0, 'Leaves and light'], [1, 'Water light'], [2, 'Ash and embers'], [3, 'Cave lamp'], [4, 'Warm haze'], [5, 'Snowfall'], [6, 'Under the sea'], [7, 'Swamp fog'], [8, 'Foundry sparks'], [9, 'High wind'], [10, 'Volcano'], [12, 'Rain']];
const RIMS = ['bubbles', 'dew', 'glow', 'leaves', 'lines', 'mist', 'moon', 'moonrise', 'sand', 'snow', 'storm'];
const BACKS = ['aurora-pines', 'bramble-knot', 'caravan-canvas', 'clover-patch', 'coral-lace', 'driftwood', 'faction-crest-otters-hummingbirds', 'feather-quilt', 'five-lanterns', 'folded-map', 'night-caravan', 'obsidian-seal', 'pale-sun-seal', 'starwood-crest'];
const words = k=> k.replace(/-/g, ' ').replace(/^./, c=> c.toUpperCase());
const unitTile = (d, cls)=> cardTileHTML(plain(d), {editable:false, size:'detail', extraClass:cls || ''});
const pick = (l, n, from)=> Array.from({length:Math.min(n, l.length)}, (_, i)=> l[(i + (from || 0)) % l.length]);
function floorTiles(list, inner){ return ctx=>{ ctx.root.innerHTML = `<div class="vr-cards is-grid is-floors">${list.map((x, i)=> `<div class="battlefield map-${x[0]}${art19Cls(x[0])} vr-mini has-floor-art"><div class="sky-fx tone-${x[1]}"></div><div class="board-card vr-slot" data-uid="vr${i}">${unitTile(pool[(i*3 + 1) % pool.length])}</div></div>`).join('')}</div>`; return inner(ctx); }; }

// the grid finale: 6 to 9 at once on one stage. Each cell gets its own effect with the lab's play(ctx), the cell standing in for every target.
function gridOf(ids){ return async ctx=>{
  const slots = cardsOn(ctx, ids.map((_, i)=> unitTile(pool[(i*5 + 2) % pool.length])));
  await Promise.all(ids.map((id, i)=>{ const rec = L.get(id), me = slots[i], from = slots[(i + 1) % slots.length]; if(!rec) return null;
    const mine = [from, from, from], foe = [me, me, me], c = Object.create(ctx, {board:{value:{mine, foe, el:ctx.root, castleMine:from, castleFoe:me, field:me, hand:[], hud:me}}, cards:{value:[$('.card-tile', me)]}, reelGrid:{value:true}});
    return ctx.wait(i*70).then(()=> liveLook(rec).raw(c)).catch(e=> console.warn('[reel grid] ' + id, e.message)); })); }; }
const GRID = {
  skills: ['st-poison-apply', 'st-freeze-apply', 'sk-heal-generic', 'st-shock-apply', 'sk-fireball', 'sk-bloom', 'st-bleed-apply', 'sk-shield-up', 'st-petrified-apply'],
  big: ['death-burn', 'death-cold', 'death-lightning', 'death-poison', 'death-explode', 'death-petrified', 'death-psychic', 'death-water', 'death-leader'],
};
function buildOwn(){
  lists.finishes().forEach((f, i)=> own('reel-fin-' + f, finName(f) + ' foil', 'foils', async ctx=>{ const h = heroes(), s = cardsOn(ctx, [foilTile(h[(i*7) % h.length], f)]); try{ SoundKit.gold && i % 4 === 0 && SoundKit.gold(); }catch(e){} await hand(ctx, s.map(x=> $('.card-tile', x))); }));
  own('reel-grid-foils', 'Nine finishes in one hand', 'foils', async ctx=>{ const h = heroes(), s = cardsOn(ctx, pick(lists.finishes(), 9, 3).map((f, i)=> foilTile(h[(i*5) % h.length], f))); await hand(ctx, s.map(x=> $('.card-tile', x)), 2400); }, {grid:true});
  RARITY_DEFS.filter(r=> !r.derived).forEach(r=> own('reel-rar-' + r.key, r.label, 'rarities', rarityShow(r), {stage:'pack'}));
  own('reel-grid-rarities', 'Common to the top', 'rarities', async ctx=>{ const keys = ['common', 'rare', 'epic', 'heroic', 'legendary', 'mythic', 'ancient', 'divine', 'daemonic'], s = cardsOn(ctx, keys.map(k=> detailCardHTML(plain(cardOf(k) || pool[0]), {face:'back', focus:false})));
    for(let i = 0; i < s.length; i++){ await ctx.wait(130); if(!s[i].isConnected) return; dcSetFace(s[i], 'front'); try{ SoundKit.packReveal(i + 1); }catch(e){} } await ctx.wait(1200); }, {grid:true});
  NUMBERS.forEach(n=> own('reel-num-' + (n[0] || 'plain'), n[2] + ' number', 'text', async ctx=>{ const s = cardsOn(ctx, [unitTile(pool[(n[2].length*3) % pool.length])]); await ctx.wait(120); num(s[0], n); await ctx.wait(1100); }));
  own('reel-grid-text', 'Nine numbers at once', 'text', async ctx=>{ const s = cardsOn(ctx, pick(pool, 9, 4).map(d=> unitTile(d))); for(let k = 0; k < 2; k++) for(let i = 0; i < s.length; i++){ num(s[i], NUMBERS[(i + k*9) % NUMBERS.length]); await ctx.wait(90); } await ctx.wait(900); }, {grid:true});
  SKIES.forEach(t=> own('reel-sky-' + t, words(t) + ' sky', 'fields', async ctx=>{ const f = $('.sky-fx', ctx.board.el); if(f) f.className = 'sky-fx tone-' + t; await ctx.wait(1400); }, {stage:'board'}));
  SHADERS.forEach(([k, n])=> own('reel-wx-' + k, n, 'fields', async ctx=>{ const S = W.BramblewoodShaders; if(S && S.isSupported()) S.mount(ctx.board.el, {preset:'map', kind:k, prepend:true, intensity:.9, className:'bw-shader-battle', felt:2}); await ctx.wait(1500); }, {stage:'board'}));
  own('reel-grid-fields', 'Nine floors, seven skies', 'fields', floorTiles([['m1', 'day'], ['m6', 'dawn'], ['md', 'gold'], ['m7', 'misty'], ['mw', 'dusk'], ['m3', 'night'], ['mt', 'soft'], ['mu', 'misty'], ['mc', 'day']], async ctx=>{ for(const s of $$('.vr-mini', ctx.root)){ ctx.gsap.from(s, {scale:.4, opacity:0, duration:.35, ease:'back.out(1.8)'}); await ctx.wait(80); } await ctx.wait(1500); }), {grid:true});
  Object.keys(UnitFX.SKINS).forEach(id=>{ const S = UnitFX.SKINS[id]; own('reel-skin-' + id.replace(/\W/g, '-'), S.name + ' (skin)', 'units', async ctx=>{ const s = cardsOn(ctx, [unitTile(defs()[S.base], 'has-skin ' + (S.tileClass || ''))]); await hand(ctx, [$('.card-tile', s[0])]); }); });
  RIMS.forEach((r, i)=> own('reel-rim-' + r, words(r) + ' skin', 'units', async ctx=>{ const s = cardsOn(ctx, [unitTile(pool[(i*4) % pool.length], 'p3s p3s-' + r + ' p3s-move')]), t = $('.card-tile', s[0]); if(!$('.p3s-fx', t)) t.insertAdjacentHTML('beforeend', '<span class="p3s-fx" aria-hidden="true"></span>'); await hand(ctx, [t]); }));
  BACKS.forEach(b=> own('reel-back-' + b, words(b) + ' back', 'units', async ctx=>{ const d = pool[b.length % pool.length], s = cardsOn(ctx, [detailCardHTML(plain(d), {back:'bw-back bk-unit p3b p3b-' + b, focus:false})]); await ctx.wait(100); dcSetFace(s[0], 'back'); await ctx.wait(1000); dcSetFace(s[0], 'front'); await ctx.wait(500); }));
  const V = W.FX.V, arr = V.ARRIVALS || [], far = V.FAREWELLS || [];
  arr.forEach(k=> own('reel-arr-' + k, words(k) + ' arrival', 'units', async ctx=>{ const s = cardsOn(ctx, [unitTile(pool[k.length % pool.length])]); await V.cardArrival(s[0], k); await ctx.wait(500); }));
  far.forEach(k=> own('reel-far-' + k, words(k) + ' farewell', 'units', async ctx=>{ const s = cardsOn(ctx, [unitTile(pool[(k.length*2) % pool.length])]); await V.cardFarewell(s[0], k); await ctx.wait(500); }));
  own('reel-grid-units', 'Nine arrivals', 'units', async ctx=>{ const s = cardsOn(ctx, pick(pool, 9, 9).map(d=> unitTile(d))); s.forEach((x, i)=>{ ctx.gsap.from(x, {y:-160, opacity:0, duration:.35, delay:i*.07, ease:'power3.in'}); ctx.wait(i*70 + 350).then(()=> V.cardArrival(x, arr[i % arr.length])); }); await ctx.wait(2200); }, {grid:true});
  own('reel-grid-skills', 'Nine skills at once', 'skills', gridOf(GRID.skills), {grid:true});
  own('reel-grid-big', 'Nine falls at once', 'big', gridOf(GRID.big), {grid:true});
}

// ---------------- the list ----------------
// The look that plays: the one the game shows (its label says live / now), else the first that is not an old or cut-down take.
function liveLook(rec){ const v = rec.variants, bad = /\b(old|before|retired|effects low|reduced motion|proposal|lab only)\b/i;
  return v.find(x=> /\b(live|now)\b/i.test(x.label) && !bad.test(x.label)) || v.find(x=> !bad.test(x.label)) || v[0]; }
// Live or lab only, as the lab has it: the inventory's status, or for a demo without a row there, whether its registration names where the game plays it.
const inGame = r=> r.entry.status ? r.entry.status === 'live' : !!r.inGameHook && !/not hooked/i.test(r.inGameHook);
let ITEMS = [], noDemo = [];
function buildList(){
  const covered = new Set(lists.finishes().map(f=> f.replace('holo-', 'foil-'))); // the lab's small copy of a finish: the reel's own big card shows it
  ITEMS = L.list().filter(r=> r.entry.status !== 'retired' && !covered.has(r.id)).map(r=>{ const e = r.entry, own = e.area === 'reel';
    return {id:r.id, name:e.name, chapter:own ? e.reel : chapterOf(r.id, e.area), lab:!inGame(r), pr:own ? 0 : e.priority || 2, grid:!!e.grid, own, rec:r}; });
  const at = k=> CHAPTERS.findIndex(c=> c.k === k);
  ITEMS.sort((a, b)=> at(a.chapter) - at(b.chapter) || a.grid - b.grid || b.own - a.own || a.lab - b.lab || a.pr - b.pr);
  noDemo = L.inventory.filter(e=> e.status === 'live' && !L.get(e.id)).map(e=> ({id:e.id, name:e.name}));
}
// The Best of tour: a spread of each chapter, its finale last. Every item is in the chapter's own run (its chip) and in search.
function bestOf(){ return CHAPTERS.flatMap(c=>{ const l = ITEMS.filter(i=> i.chapter === c.k && !failed.has(i.id)), g = l.filter(i=> i.grid), r = l.filter(i=> !i.grid), a = r.filter(i=> i.own), b = r.filter(i=> !i.own && !i.lab);
  const spread = (x, n)=> x.length <= n ? x : Array.from({length:n}, (_, i)=> x[Math.floor(i*x.length/n)]); const na = Math.min(a.length, b.length ? Math.ceil(BEST*.6) : BEST);
  return spread(a, na).concat(spread(b, BEST - na), g); }); }

// ---------------- the running game stands still while the reel is open ----------------
let S = null; // the open reel, null when closed
const NOOPS = ['renderBoard', 'renderHand', 'renderMatchUI', 'renderHUD', 'saveResumeSnapshot', 'clearResumeSnapshot', 'updateHqHpDisplay', 'displayHqDamage', 'updateCardHpDisplay', 'updateCardStatusDisplay', 'updateCardAtkDisplay', 'updateCardWaitDisplay', 'markFieldRow'];
function hold(){
  const h = {match:matchState, fns:{}, html:D.documentElement.className, body:D.body.className, bodyStyle:D.body.getAttribute('style'), htmlStyle:D.documentElement.getAttribute('style'), fx:D.documentElement.dataset.fx, st:W.setTimeout, si:W.setInterval, ears:[], tweens:new Set(gsap.globalTimeline.getChildren(true, true, true)), scale:gsap.globalTimeline.timeScale(), timers:new Set(), ivs:new Set(), zone:0, focus:D.activeElement, scroll:W.scrollY};
  matchState = null;
  NOOPS.concat('fxLevel').forEach(k=>{ if(typeof W[k] === 'function'){ h.fns[k] = W[k]; W[k] = ()=> undefined; } });
  W.fxLevel = ()=> 'high'; D.documentElement.dataset.fx = 'high'; // the reel shows the full look whatever this device's Effects level is
  // Timers an effect starts (from its play, from another of its timers, or from a GSAP step) are the reel's: they follow the speed and stop with the item. The game's own keep running.
  const zoned = (fn, set, box)=> function(){ if(set && box.id != null) set.delete(box.id); h.zone++; try{ return fn.apply(this, arguments); }finally{ h.zone--; } };
  W.setTimeout = function(fn, ms, ...a){ if(!(h.zone || h.gs) || typeof fn !== 'function') return h.st.call(W, fn, ms, ...a); const b = {}; b.id = h.st.call(W, zoned(fn, h.timers, b), (ms || 0)/L.speed, ...a); h.timers.add(b.id); return b.id; };
  W.setInterval = function(fn, ms, ...a){ if(!(h.zone || h.gs) || typeof fn !== 'function') return h.si.call(W, fn, ms, ...a); const id = h.si.call(W, zoned(fn), (ms || 0)/L.speed, ...a); h.ivs.add(id); return id; };
  // key and pointer listeners a modal effect (a chest, a boss scene) puts on the page: gone with it
  [D, W].forEach(t=>{ t.addEventListener = function(type, fn, o){ if(h.zone || h.gs) h.ears.push([t, type, fn, o]); return EventTarget.prototype.addEventListener.call(t, type, fn, o); }; });
  h.t0 = ()=>{ h.gs = 1; }; h.t1 = ()=>{ h.gs = 0; }; gsap.ticker.add(h.t0, false, true); gsap.ticker.add(h.t1);
  try{ W.BramblewoodShaders.destroyAll(); }catch(e){} // Home's scene canvas: the reel's own weather is the one canvas while it is open
  return h;
}
function sweep(h){ // between two items and at the end: every timer, listener, tween, overlay and canvas the last effect left (frame loops end by themselves: they check that their element is on the page, and the shared ones must not be cut)
  try{ W.FX.V.chestStop(); }catch(e){}
  h.timers.forEach(clearTimeout); h.ivs.forEach(clearInterval); h.timers.clear(); h.ivs.clear(); h.ears.splice(0).forEach(([t, k, f, o])=> t.removeEventListener(k, f, o));
  gsap.globalTimeline.getChildren(true, true, true).forEach(t=>{ if(!h.tweens.has(t)) t.kill(); }); gsap.globalTimeline.timeScale(L.speed);
  L.stop(); $('#vrFrame').innerHTML = ''; try{ W.BramblewoodShaders.destroyAll(); }catch(e){} try{ W.BramblewoodPlaces && BramblewoodPlaces.stop(); }catch(e){}
  matchState = null; D.documentElement.className = h.html; D.body.className = h.body + ' vfxreel-on'; h.bodyStyle == null ? D.body.removeAttribute('style') : D.body.setAttribute('style', h.bodyStyle);
}
function release(h){
  sweep(h); gsap.ticker.remove(h.t0); gsap.ticker.remove(h.t1); W.setTimeout = h.st; W.setInterval = h.si; delete D.addEventListener; delete W.addEventListener;
  Object.keys(h.fns).forEach(k=>{ W[k] = h.fns[k]; }); matchState = h.match; gsap.globalTimeline.timeScale(h.scale || 1);
  D.body.className = h.body; D.documentElement.dataset.fx = h.fx || ''; h.htmlStyle == null ? D.documentElement.removeAttribute('style') : D.documentElement.setAttribute('style', h.htmlStyle);
}

// ---------------- sound ----------------
const cues = {};
function sound(on){ // off: this reel's cues and the page's music, both only until it closes; the saved sliders are not touched
  if(typeof SoundKit === 'undefined') return;
  Object.keys(SoundKit).forEach(k=>{ if(typeof SoundKit[k] !== 'function' || /Volume|Muted/.test(k)) return; if(!on && !cues[k]){ cues[k] = SoundKit[k]; SoundKit[k] = ()=> undefined; } else if(on && cues[k]){ SoundKit[k] = cues[k]; delete cues[k]; } });
  try{ Ambience.setVolume(on ? SoundKit.getMusicVolume() : 0); }catch(e){}
}

// ---------------- the flags: keep / change / kill, on this device ----------------
function flags(){ try{ return JSON.parse(localStorage.getItem(FLAG_KEY) || '{}') || {}; }catch(e){ return {}; } }
function setFlag(id, v){ const f = flags(); if(f[id] === v) delete f[id]; else f[id] = v; try{ localStorage.setItem(FLAG_KEY, JSON.stringify(f)); }catch(e){} }
function flagText(){ const f = flags(), out = ['keep', 'change', 'kill'].map(v=>{ const l = Object.keys(f).filter(id=> f[id] === v); return l.length ? v.toUpperCase() + '\n' + l.map(id=>{ const e = L.byId.get(id); return '- ' + (e ? e.name : id) + ' (' + id + ')'; }).join('\n') : ''; }).filter(Boolean); return out.join('\n\n'); }

// ---------------- the page ----------------
const CSS = `
[data-vr-off]{display:none !important;} body.vfxreel-on{overflow:hidden !important;}
#vfxReel{position:fixed; inset:0; z-index:1; background:#0b0d0a; overflow:hidden; contain:layout paint;}
.vr-floor{position:absolute; inset:-6%; background:center/cover no-repeat; opacity:0; image-rendering:pixelated; animation:vrPan 14s linear infinite alternate; transition:opacity .35s;} .vr-floor.is-on{opacity:.62;}
@keyframes vrPan{from{transform:scale(1.02) translate(-1.5%, -1%);} to{transform:scale(1.12) translate(1.5%, 1.5%);}}
.vr-shade{position:absolute; inset:0; background:radial-gradient(ellipse at 50% 42%, rgba(8,10,6,.12), rgba(8,10,6,.86) 78%);}
#vrFrame{position:absolute; left:0; right:0; top:calc(62px + env(safe-area-inset-top, 0px)); bottom:calc(132px + env(safe-area-inset-bottom, 0px)); display:grid; align-items:center; overflow:visible; --vrh:calc(100dvh - 194px); max-height:var(--vrh);}
#vrFrame.is-cut{animation:vrCut .16s cubic-bezier(.2,.9,.3,1);} @keyframes vrCut{from{transform:scale(1.07); opacity:.2;} to{transform:none; opacity:1;}}
#vrFrame .fxl-stage{background:none; overflow:visible; min-height:0; width:100%;}
#vrFrame .fxl-stage-cards .fxl-cardrow{zoom:var(--vrz, 1.5); max-width:320px; margin:0 auto;} #vrFrame .fxl-stage-ui{overflow:hidden;} #vrFrame .fxl-ui{background:none; zoom:var(--vru, 1.1);}
#vrFrame .fxl-screen{background:none; height:var(--vrh); display:grid;} #vrFrame .fxl-screen-cap{display:none;} #vrFrame .fxl-stage-screen{height:var(--vrh);}
#vrFrame .fxl-stage-board{align-self:start;} #vrFrame .fxl-app, #vrFrame .fxl-maplayout, #vrFrame .fxl-packwrap{margin-left:auto !important; margin-right:auto !important;} #vrFrame .fxl-packwrap{overflow:visible;} #vrFrame .fxl-po{background:none !important; overflow:visible !important;} #vrFrame .fxl-po .po2-hint, #vrFrame .fxl-po .po2-top, #vrFrame .is-solo .po2-got, #vrFrame .is-solo .po2-tally, #vrFrame .is-close .top-play-row, #vrFrame .is-close .bottom-play-row{visibility:hidden;}
#vrFrame .fxl-app .top-play-row, #vrFrame .fxl-app .battlefield{box-shadow:0 10px 40px rgba(0,0,0,.55);}
.vr-cards{height:var(--vrh); display:grid; place-content:center; perspective:1100px;} .vr-cards .vr-slot{position:relative; height:auto !important; aspect-ratio:4/5;}
.vr-cards.is-one .vr-slot{--card-detail-w:min(270px, 66vw, 44vh); width:var(--card-detail-w);} .vr-cards .card-tile{width:100% !important; height:auto !important; aspect-ratio:4/5; margin:0;} .vr-cards .dc{--dc-w:100%; aspect-ratio:4/5;}
.vr-cards.is-one::before{content:''; position:absolute; left:50%; top:50%; width:min(150vw, 900px); height:min(150vw, 900px); transform:translate(-50%, -50%); background:radial-gradient(circle, rgba(255,226,150,.34), rgba(255,200,110,.1) 38%, transparent 62%); pointer-events:none;}
.vr-cards.is-grid{grid-template-columns:repeat(3, minmax(0, 1fr)); gap:clamp(8px, 1.6vh, 18px); width:min(100% - 24px, calc(var(--vrh)*.84)); margin:0 auto; align-content:center;} .vr-cards.is-grid .vr-slot{--card-detail-w:100%; width:100%; max-width:calc((var(--vrh) - 70px)/3*.8); margin:0 auto;}
.vr-cards.is-floors{width:min(100% - 24px, calc(var(--vrh)*1.1));} .vr-mini{position:relative; min-height:0 !important; height:auto !important; padding:8px !important; margin:0 !important; border-radius:12px; overflow:hidden; display:grid;} .vr-cards.is-floors .vr-slot{max-width:calc((var(--vrh) - 150px)/3*.72);}
#vfxReelUi{position:fixed; inset:0; z-index:2147483000; pointer-events:none; color:#f6efdb; font:700 14px 'Baloo 2', system-ui, sans-serif; user-select:none; -webkit-user-select:none;}
#vfxReelUi button{all:unset; box-sizing:border-box; cursor:pointer; pointer-events:auto; text-align:center; -webkit-tap-highlight-color:transparent;} #vfxReelUi button:focus-visible{outline:2px solid #ffd56e; outline-offset:2px;}
.vr-hit{position:absolute; inset:62px 0 132px; pointer-events:auto; touch-action:none;}
.vr-top{position:absolute; left:0; right:0; top:0; padding:calc(8px + env(safe-area-inset-top, 0px)) 60px 14px 14px; background:linear-gradient(rgba(6,8,4,.86), rgba(6,8,4,0)); min-height:58px;}
.vr-ch{font-size:12px; letter-spacing:.06em; color:#d9c993;} .vr-name{font-size:18px; line-height:1.15; font-weight:800; text-shadow:0 2px 6px #000; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;}
.vr-st{font-size:12px; padding:0 7px; margin-left:6px; border-radius:99px; background:#2f7d3a; color:#fff;} .vr-st.is-lab{background:#8a5a12;}
#vfxReelUi .vr-x{position:absolute; right:8px; top:calc(8px + env(safe-area-inset-top, 0px)); width:44px; height:44px; border-radius:50%; background:rgba(20,24,14,.82); font-size:18px; line-height:44px;}
.vr-bar{position:absolute; left:0; right:0; top:0; height:3px; background:rgba(255,255,255,.14);} .vr-bar i{display:block; height:100%; background:#ffd56e; transform-origin:0 50%; transform:scaleX(0);}
.vr-bot{position:absolute; left:0; right:0; bottom:0; padding:12px 8px calc(8px + env(safe-area-inset-bottom, 0px)); background:linear-gradient(rgba(6,8,4,0), rgba(6,8,4,.9) 34%); display:flex; flex-direction:column; gap:8px; align-items:center;}
.vr-chips{display:flex; gap:6px; overflow-x:auto; max-width:100%; pointer-events:auto; scrollbar-width:none; padding:2px;} .vr-chips::-webkit-scrollbar{display:none;}
#vfxReelUi .vr-chip{flex:none; min-height:44px; padding:0 14px; border-radius:99px; background:rgba(38,44,28,.9); font-size:14px; line-height:44px; white-space:nowrap;} #vfxReelUi .vr-chip[aria-pressed=true]{background:#ffd56e; color:#241c06;}
.vr-ctl{display:flex; gap:1px; align-items:center; max-width:100%;} #vfxReelUi .vr-b{width:44px; height:48px; border-radius:12px; font-size:19px; line-height:48px;} #vfxReelUi .vr-b[aria-pressed=true]{background:rgba(255,213,110,.26); box-shadow:inset 0 0 0 1.5px #ffd56e;} #vfxReelUi .vr-play{width:54px; background:#ffd56e; color:#241c06; border-radius:50%; height:54px; line-height:54px; font-size:21px;} #vfxReelUi .vr-spd{font-size:14px; font-weight:800;}
.vr-sheet{position:absolute; left:0; right:0; bottom:0; margin:0 auto; max-width:560px; height:min(72vh, 620px); pointer-events:auto; background:#171b10; border-radius:18px 18px 0 0; box-shadow:0 -8px 40px rgba(0,0,0,.7); padding:12px; box-sizing:border-box; display:flex; flex-direction:column; gap:8px; user-select:text; -webkit-user-select:text;} .vr-sheet[hidden]{display:none;}
.vr-shead{display:flex; gap:8px; align-items:center;} .vr-shead input{flex:1; min-width:0; height:44px; box-sizing:border-box; border-radius:12px; border:1px solid #58603f; background:#0e1109; color:#f6efdb; font:600 16px 'Baloo 2', system-ui, sans-serif; padding:0 12px;} .vr-shead b{flex:1; font-size:18px;}
#vfxReelUi .vr-sb{min-width:44px; min-height:44px; padding:0 12px; line-height:44px; border-radius:12px; background:#2a3020;} #vfxReelUi .vr-sb[aria-pressed=true]{background:#ffd56e; color:#241c06;}
.vr-list{flex:1; overflow:auto; overscroll-behavior:contain;} #vfxReelUi .vr-row{display:flex; width:100%; gap:8px; align-items:center; min-height:44px; padding:4px 8px; border-radius:10px; text-align:left; font-weight:600;} #vfxReelUi .vr-row:hover{background:#262c1b;} .vr-row span:first-child{flex:1; min-width:0;} .vr-row small{font-size:12px; color:#c3b98f;} .vr-list p{margin:8px; font-size:14px; font-weight:600; color:#c3b98f;}
#vfxReelUi .vr-look{position:relative; font-size:12px; margin-left:8px; padding:0 8px; border-radius:99px; background:rgba(255,255,255,.16); color:#f6efdb;} #vfxReelUi .vr-look::after{content:''; position:absolute; inset:-14px -6px;} #vfxReelUi .vr-copy{flex:none;}
.vr-three{display:flex; gap:8px;} .vr-three button{flex:1;}
@media (min-width:760px){ #vrFrame{--vrh:calc(100dvh - 200px);} #vfxReelUi{--n:0;} .vr-name{font-size:22px;} #vrFrame .fxl-stage-cards .fxl-cardrow{--vrz:2.1; max-width:none;} #vrFrame .fxl-ui{--vru:1.5;} .vr-cards.is-one .vr-slot{--card-detail-w:min(330px, 44vh);} .vr-ctl{gap:8px;} }
@media (prefers-reduced-motion:reduce){ .vr-floor{animation:none; transition:none;} #vrFrame.is-cut{animation:none;} }
`;
const BTN = (id, ico, label, cls, pressed)=> `<button type="button" id="${id}" class="${cls || 'vr-b'}" aria-label="${label}" title="${label}"${pressed == null ? '' : ` aria-pressed="${pressed}"`}>${ico}</button>`;
function draw(){
  if(!$('#vrCss')){ const s = D.createElement('style'); s.id = 'vrCss'; s.textContent = W.BWREEL_CSS + CSS; D.head.appendChild(s); }
  const st = D.createElement('div'); st.id = 'vfxReel'; st.setAttribute('data-fxl-keep', ''); st.setAttribute('aria-hidden', 'true');
  st.innerHTML = '<div class="vr-floor"></div><div class="vr-floor"></div><div class="vr-shade"></div><div id="vrFrame"></div>';
  const ui = D.createElement('div'); ui.id = 'vfxReelUi'; ui.className = 'no-i18n'; ui.setAttribute('data-fxl-keep', ''); ui.setAttribute('translate', 'no'); ui.setAttribute('role', 'dialog'); ui.setAttribute('aria-modal', 'true'); ui.setAttribute('aria-label', 'Effects reel');
  ui.innerHTML = `<div class="vr-hit" id="vrHit"></div><div class="vr-top"><div class="vr-bar"><i id="vrBar"></i></div><div class="vr-ch" id="vrCh"></div><div class="vr-name" id="vrName"></div></div>${BTN('vrClose', '✕', 'Close the reel', 'vr-x')}
    <div class="vr-bot"><div class="vr-chips" id="vrChips" role="group" aria-label="Chapters"><button type="button" class="vr-chip" data-ch="best">🎬 Best of</button>${CHAPTERS.map(c=> `<button type="button" class="vr-chip" data-ch="${c.k}">${c.chip}</button>`).join('')}</div>
    <div class="vr-ctl">${BTN('vrLoop', '🔁', 'Loop this one', 'vr-b', false)}${BTN('vrPrev', '⏮', 'Previous')}${BTN('vrPlay', '⏸', 'Pause', 'vr-b vr-play')}${BTN('vrNext', '⏭', 'Next')}${BTN('vrSpeed', '1x', 'Speed', 'vr-b vr-spd')}${BTN('vrSnd', '🔊', 'Sound', 'vr-b', true)}${BTN('vrFind', '🔍', 'Find an effect')}${BTN('vrFlag', '🚩', 'Keep, change or kill')}</div></div>
    <div class="vr-sheet" id="vrSheet" hidden></div>`;
  $$(':scope > *', D.body).forEach(e=>{ if(!/^(SCRIPT|STYLE|LINK)$/.test(e.tagName)) e.setAttribute('data-vr-off', ''); });
  D.body.prepend(st); D.body.append(ui); L.rebase();
}
function floor(ch){ const c = CHAPTERS.find(x=> x.k === ch), id = c.floors[Math.floor(S.n/4) % c.floors.length]; if(S.floor === id) return id; S.floor = id;
  const [a, b] = $$('.vr-floor'), on = a.classList.contains('is-on') ? b : a; on.style.backgroundImage = `url(${artUrl('battlefields/' + id)})`; $$('.vr-floor').forEach(f=> f.classList.toggle('is-on', f === on)); return id; }
// real cards on the lab's stages: another picture, name and numbers from the live card list each time, and the chapter's floor under the board
function dress(ctx, id){
  const l = ctx.stage === 'board' ? ctx.cards.slice() : ctx.stage === 'cards' ? ctx.cards.filter(t=> !t.classList.contains('is-holo')) : [];
  l.forEach((t, i)=>{ const fly = !!t.closest('.is-flying'), from = pool.filter(d=> !!(d.effects && d.effects.flying) === fly), d = from[(S.n*5 + i*3) % from.length]; if(!d) return;
    const x = D.createElement('div'); x.innerHTML = cardTileHTML(plain(d), {editable:false, inPlay:true}); const n = x.firstElementChild;
    ['.ico', '.nm', '.stats'].forEach(s=>{ const a = $(':scope > ' + s, t), b = $(':scope > ' + s, n); if(a && b) a.innerHTML = b.innerHTML; });
    ['--rarity-a', '--rarity-b'].forEach(v=> t.style.setProperty(v, n.style.getPropertyValue(v))); });
  if(ctx.stage === 'board' && ctx.board.el){ ctx.board.el.className = 'battlefield map-' + id + ' has-floor-art' + art19Cls(id); place(ctx, S.playing.rec);
    if(S.playing.chapter !== 'fields' || S.playing.own){ $$('.field-fx, .mist-pill', ctx.board.el).forEach(x=> x.remove()); const k = $('.sky-fx', ctx.board.el); if(k) k.className = 'sky-fx tone-day'; } } // the capture's own rain and mist only where weather is the subject
}
// The board in the middle of the screen, and close up on a phone unless the look reaches for the castles, the hand or the HUD (then the whole board is in view)
function place(ctx, rec){
  const app = ctx.board.app, st = ctx.root, fr = $('#vrFrame'), W0 = fr.clientWidth, H0 = fr.clientHeight, z0 = parseFloat(app.style.zoom) || 1, close = !WIDE.test(rec.variants.map(v=> v.raw).join(' '));
  st.classList.toggle('is-close', close); if(close){ const z = z0*(W0 < 760 ? 1.42 : Math.max(1, Math.min(1.8, (H0 - 24)/ctx.board.el.getBoundingClientRect().height))); app.style.zoom = z.toFixed(4); app.style.setProperty('margin-left', (-(app.offsetWidth*z - W0)/2/z).toFixed(1) + 'px', 'important'); }
  const rows = close ? [ctx.board.el] : [ctx.board.el, ...$$('.top-play-row, .bottom-play-row', app)], box = rows.map(x=> x.getBoundingClientRect()).filter(x=> x.height), top = st.getBoundingClientRect().top, a = Math.min(...box.map(x=> x.top)), h = Math.max(...box.map(x=> x.bottom)) - a;
  st.style.marginTop = ((H0 - h)/2 - (a - top)).toFixed(1) + 'px';
}
const WIDE = /castle|hand\b|hud|leader|pills|hqTile|\.field|deck|grave|LabGame\.pill|raid|screen/i;

// ---------------- playing ----------------
const cur = ()=> S.list[S.i];
function label(it){
  const c = CHAPTERS.find(x=> x.k === it.chapter), l = S.list, of = l.filter(x=> x.chapter === it.chapter), v = it.rec.variants, k = S.look || liveLook(it.rec);
  $('#vrCh').innerHTML = `${esc(c.name)} · ${of.indexOf(it) + 1} of ${of.length}<span class="vr-st${it.lab ? ' is-lab' : ''}">${it.lab ? 'lab only' : 'live'}</span>${v.length > 1 ? `<button type="button" class="vr-look" id="vrLook" aria-label="Next look of this effect">Look ${v.indexOf(k) + 1} of ${v.length} ▸</button>` : ''}`; $('#vrName').textContent = it.name;
  $$('.vr-chip').forEach(b=>{ const on = b.dataset.ch === S.run; b.setAttribute('aria-pressed', on); if(on && S.chip !== S.run){ S.chip = S.run; b.scrollIntoView({block:'nearest', inline:'center'}); } });
}
function paint(){ const p = $('#vrPlay'); p.textContent = S.on ? '⏸' : '▶'; p.setAttribute('aria-label', S.on ? 'Pause' : 'Play'); $('#vrLoop').setAttribute('aria-pressed', !!S.loop); $('#vrSpeed').textContent = L.speed + 'x'; const n = $('#vrSnd'); n.textContent = S.sound ? '🔊' : '🔇'; n.setAttribute('aria-pressed', S.sound); }
function next(ms){ clearTimeout(S.t); S.t = S.h.st.call(W, ()=> step(1), ms); }
async function show(){ // the item under the cursor: sweep the last one away, cut, play; on() moves along by itself on the beat, hold / loop let it finish
  const me = ++S.tok, it = cur(), h = S.h; clearTimeout(S.t); S.n++;
  sweep(h); const id = floor(it.chapter); S.floorId = id; label(it); S.playing = it;
  const fr = $('#vrFrame'); fr.classList.remove('is-cut'); void fr.offsetWidth; fr.classList.add('is-cut');
  const beats = it.grid ? 5 : CHAPTERS.find(c=> c.k === it.chapter).beats, cap = beats*BEAT/L.speed, t0 = performance.now(), bar = $('#vrBar'), auto = S.on && !S.loop;
  if(S.bar) S.bar.cancel(); S.bar = auto ? bar.animate([{transform:'scaleX(0)'}, {transform:'scaleX(1)'}], {duration:cap, fill:'forwards'}) : null;
  if(auto) next(cap);
  await L.play(it.id, (S.look || liveLook(it.rec)).key);
  if(!S || me !== S.tok) return;
  if(failed.has(it.id) && S.on){ step(1); return; } // skipped at once, listed under Search
  if(S.on && S.loop) S.t = h.st.call(W, show, 350);
  else if(auto){ const gone = performance.now() - t0, beat = BEAT/L.speed, at = Math.max(2*beat, Math.ceil(gone/beat)*beat); if(at < cap - 30) next(Math.max(0, at - gone)); } // done early: on at the next beat, never under two
}
function step(d){ if(!S) return; S.look = null; let n = S.list.length, i = S.i; do{ i = (i + d + S.list.length) % S.list.length; }while(failed.has(S.list[i].id) && --n > 0); S.i = i; if(S.on || !S.reduce) show(); else still(); }
function still(){ sweep(S.h); floor(cur().chapter); label(cur()); S.tok++; S.playing = null; clearTimeout(S.t); try{ L.build(cur().rec.stage); }catch(e){} } // reduced motion: the stage waits for a tap
function play(on){ S.on = on; if(on) S.loop = false; paint(); if(on) show(); else { clearTimeout(S.t); if(S.bar) S.bar.pause(); } }
function run(k, id){ S.run = k; S.look = null; S.list = k === 'best' ? bestOf() : ITEMS.filter(i=> i.chapter === k); S.i = Math.max(0, id ? S.list.findIndex(i=> i.id === id) : 0); if(S.on || !S.reduce || id) show(); else still(); }
function speed(){ const s = [1, 2, .5]; L.setSpeed(s[(s.indexOf(L.speed) + 1) % 3]); paint(); if(S.on) show(); }

// ---------------- the sheet: search, or the flags ----------------
function sheet(mode){
  const s = $('#vrSheet'), it = cur(), f = flags(), flag = mode === 'flag'; if(s.hidden) S.was = S.on; if(S.on) play(false); $('#vfxReelUi').classList.add('has-sheet');
  s.hidden = false; s.innerHTML = `<div class="vr-shead">${flag ? `<b>${esc(it.name)}</b>` : '<input id="vrQ" type="search" placeholder="Find an effect" aria-label="Find an effect" autocomplete="off">'}${BTN('vrShut', '✕', 'Back to the reel', 'vr-sb')}</div>`
    + (flag ? `<div class="vr-three" role="group" aria-label="Flag this effect">${[['keep', '💚 Keep'], ['change', '✏️ Change'], ['kill', '🗑️ Kill']].map(([k, n])=> `<button type="button" class="vr-sb" data-flag="${k}" aria-pressed="${f[it.id] === k}">${n}</button>`).join('')}</div>` : '')
    + '<div class="vr-list" id="vrList"></div>' + (flag ? `<button type="button" class="vr-sb vr-copy" id="vrCopy">📋 Copy the list (${Object.keys(f).length})</button>` : '');
  const q = $('#vrQ'); if(q){ q.addEventListener('input', ()=> rows(q.value, false)); q.focus({preventScroll:true}); } rows('', flag);
}
function rows(q, flag){ q = q.trim().toLowerCase(); const f = flags(), hit = flag ? ITEMS.filter(i=> f[i.id]) : q ? ITEMS.filter(i=> (i.name + ' ' + i.id).toLowerCase().includes(q)) : [], row = i=> `<button type="button" class="vr-row" data-go="${esc(i.id)}"><span>${esc(i.name)}</span><small>${esc([f[i.id], i.lab ? 'lab only' : '', CHAPTERS.find(c=> c.k === i.chapter).name].filter(Boolean).join(' · '))}</small></button>`;
  $('#vrList').innerHTML = hit.slice(0, 80).map(row).join('') + (hit.length ? '' : `<p>${flag ? 'Nothing flagged yet.' : q ? 'Nothing by that name.' : ITEMS.length + ' effects in the reel.'}</p>`)
    + (!flag && !q && failed.size ? `<p>Skipped, they did not play here (${failed.size}):</p>` + [...failed].map(([id, m])=> `<p>${esc((L.byId.get(id) || {}).name || id)}: ${esc(m)}</p>`).join('') : ''); }
function shut(){ $('#vrSheet').hidden = true; $('#vfxReelUi').classList.remove('has-sheet'); }

function onClick(e){ const b = e.target.closest('button'); if(!b || !S) return; const id = b.id;
  if(b.dataset.ch){ S.loop = false; S.on = !S.reduce; paint(); run(b.dataset.ch); }
  else if(b.dataset.go){ const it = ITEMS.find(i=> i.id === b.dataset.go); shut(); S.on = false; S.loop = false; failed.delete(it.id); paint(); run(it.chapter, it.id); }
  else if(b.dataset.flag){ setFlag(cur().id, b.dataset.flag); if(S.was){ shut(); S.on = true; paint(); step(1); } else sheet('flag'); } // flagged while it played: on with the reel
  else if(id === 'vrClose') close(); else if(id === 'vrPlay') play(!S.on); else if(id === 'vrPrev') step(-1); else if(id === 'vrNext') step(1);
  else if(id === 'vrLoop'){ S.loop = !S.loop; if(S.loop) S.on = true; paint(); show(); } else if(id === 'vrSpeed') speed(); else if(id === 'vrFind') sheet('find'); else if(id === 'vrFlag') sheet('flag'); else if(id === 'vrShut'){ shut(); if(S.was) play(true); }
  else if(id === 'vrLook'){ const v = cur().rec.variants; if(v.length > 1){ S.look = v[(v.indexOf(S.look || liveLook(cur().rec)) + 1) % v.length]; S.on = false; paint(); show(); } }
  else if(id === 'vrSnd'){ S.sound = !S.sound; sound(S.sound); paint(); }
  else if(id === 'vrCopy'){ const t = flagText(), done = ok=>{ const c = $('#vrCopy'); if(c) c.textContent = ok ? 'Copied' : 'Copy failed'; }; if(!t){ done(false); return; } try{ navigator.clipboard.writeText(t).then(()=> done(true), ()=> done(false)); }catch(err){ done(false); } } }
function onKey(e){ if(!S) return; const typing = e.target && e.target.id === 'vrQ', open = !$('#vrSheet').hidden;
  if(e.key === 'Escape'){ open ? $('#vrShut').click() : close(); } else if(typing || e.key === 'Tab' || ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('#vfxReelUi button'))){ e.stopImmediatePropagation(); return; }
  else if(e.key === 'ArrowRight') step(1); else if(e.key === 'ArrowLeft') step(-1); else if(e.key === ' ') play(!S.on); else return;
  e.preventDefault(); e.stopImmediatePropagation(); }
function onErr(e){ if(S && S.playing){ fail(S.playing.id, e.error || e.reason || e.message); e.preventDefault(); } } // a late throw, from one of the effect's own timers
function wireHit(){ const el = $('#vrHit'); let p = null; el.addEventListener('pointerdown', e=>{ p = {x:e.clientX, y:e.clientY}; });
  el.addEventListener('pointerup', e=>{ if(!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p = null; if(Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1); else if(Math.abs(dx) < 12 && Math.abs(dy) < 12){ S.on = false; S.loop = false; paint(); show(); } }); }

let ready = false;
const kept = []; // the stage's pictures, asked for as the reel opens, so a card is never an empty frame for its one second
function preload(){ if(kept.length) return; pool.concat(pick(stars, 24)).map(d=> d.art).concat(CHAPTERS.flatMap(c=> c.floors.map(f=> artUrl('battlefields/' + f)))).forEach(u=>{ const i = new Image(); i.src = u; kept.push(i); }); }
function prepare(){ if(ready) return; ready = true;
  const all = Object.values(defs()).filter(d=> d.art && !d.test && !d.token && d.name && (d.cardType || 'unit') === 'unit' && !isEasterEgg(d) && !d.isCastle).sort((a, b)=> hashStr(a.id) - hashStr(b.id)); pool = all.slice(0, 40);
  stars = all.filter(d=> ['epic', 'heroic', 'unique', 'legendary', 'mythic', 'ancient', 'divine'].includes(d.rarity)); if(!stars.length) stars = pool;
  if(W.LabGame){ const m0 = LabGame.match; LabGame.match = (ctx, x)=>{ const m = m0(ctx, Object.assign({}, x || {}, {fxLib:true})); if(S) matchState = m; return m; }; } // the game's own `matchState`, for the functions that read it
  buildOwn();
  L.list().forEach(r=> r.variants.forEach(v=>{ const p = v.raw = v.play; v.play = ctx=>{ const h = S && S.h; if(!h) return; h.zone++; try{ if(!r.entry.reel || r.stage === 'board') dress(ctx, S.floorId); const x = p(ctx); return x && x.then ? x.then(null, e=>{ fail(r.id, e); }) : x; }catch(e){ fail(r.id, e); }finally{ h.zone--; } }; }));
  buildList(); }
function open(){
  if(S || !adminModeEnabled) return; // Admin only, checked here too
  const reduce = reducedMotion(); prepare(); L.setSpeed(1);
  S = {h:hold(), n:0, tok:0, i:0, list:[], run:'best', on:!reduce, reduce, loop:false, sound:true, look:null};
  draw(); L.setFrame($('#vrFrame')); $('#vfxReelUi').addEventListener('click', onClick); wireHit(); W.addEventListener('keydown', onKey, true); W.addEventListener('error', onErr); W.addEventListener('unhandledrejection', onErr);
  preload(); paint(); run('best'); $('#vrPlay').focus({preventScroll:true});
}
function close(){ if(!S) return; const h = S.h; clearTimeout(S.t); if(S.bar) S.bar.cancel(); S.tok++; S.playing = null; release(h); sound(true); S = null; L.setSpeed(1); gsap.globalTimeline.timeScale(1);
  W.removeEventListener('keydown', onKey, true); W.removeEventListener('error', onErr); W.removeEventListener('unhandledrejection', onErr);
  $('#vfxReel').remove(); $('#vfxReelUi').remove(); $$('[data-vr-off]').forEach(e=> e.removeAttribute('data-vr-off'));
  try{ switchTab('home'); const b = $('#adminReelBtn'); if(b) b.focus({preventScroll:true}); }catch(e){} }

W.BwVfxReel = {open, close, get isOpen(){ return !!S; }, get state(){ return S; }, items:()=> ITEMS, failed:()=> [...failed], noDemo:()=> noDemo, chapters:()=> CHAPTERS.map(c=> c.k), run, step, play, go:id=>{ const it = ITEMS.find(i=> i.id === id); if(it){ S.on = false; run(it.chapter, id); } }, bestOf, lists};
})(window);
