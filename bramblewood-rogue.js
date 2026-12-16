// ============================================================================
// Bramblewood Expedition: the roguelite run model (2026-12-16, package ROGUE3 = ROGUE2 stage 2; docs/design/rogue2-spec-2026-12-16.md).
// DOM-free: inlined into the game page (global `BramblewoodRogue`) and require()'d by tests/rogue3-2026-12-16.js.
// A run: a 16-card army walks 3 acts of 4 rows (rows 1-3: 3 stops in 3 lanes, row 4 the boss), each step to the same or a neighbouring
// lane; the bramble's Health carries between fights. Every offer is seeded by (run seed, act, row, lane, what) and kept in run.pending
// once made, so a reload never re-rolls it. The app plays the fights (stage 3): a fight stop names its road node, the app hands back
// fightDone(won, hp). Callers pass ctx = {defs, road}: the card defs and roadFrom(main maps, map lists). Boons play as the run copies
// `id~rg` (BramblewoodAutobattle.sideDefs(defs, 'rg', run.patches)); perk relics reach the engine through relicRanks.
// ============================================================================
(function(root){
'use strict';

function Gh(){ return root && root.BramblewoodGhosts || (typeof require === 'function' ? require('./bramblewood-ghosts.js') : null); }
function Bud(){ return root && root.BramblewoodBudget || (typeof require === 'function' ? require('./bramblewood-budget.js') : null); }

const KEY = 'bramblewood_expedition_v1';
const EX = {ACTS:3, ROWS:4, LANES:3, FLOOR:16, MIN_FLOOR:12, HP:40, REST:0.3, PICKS:3, SKIP_SHELLS:10, TRAIN:2, MOSS:3, PURSE:5,
  SHELLS:{fight:[10,20], rival:[10,20], elite:[25,35], boss:[40,60]}, PRICE:{card:[40,55,70,90], boon:70, relic:120, trim:50},
  SCORE:{act:1000, stop:100}, ACT_MAPS:[[1,6],[7,13],[14,20]], LAST_BOSS:[18,20], RIVAL_STAGE:[1,3,5], DAILY_KEEP:30};

// ROGUE2-1 (Claude's pick, the owner may change it): lanes. The spec's table (Act 1 row 1 three fights, row 3 "event or elite") walked a
// median of 8 battles over 1,000 random paths; these rows walk 7, with 3 at least and 9 at most (the spec's own bounds).
const ROW_STOPS = [['fight','fight','event'], ['elite','event','fight'], ['camp','peddler','event']];
function makeMap(seed){ return [1, 2, 3].map(act=> ROW_STOPS.map((stops, i)=> shuffle(stops, rngFor(seed, act, i + 1, 'map')))); }

// ROGUE2-2 (Claude's pick): three themed starters, 16 cards each from the Maps 1-6 lists, Level 1, no Leader. Stage 6 tunes them (Act 1's
// first fight won 85-90%) and adds the three unlocked by clearing Act 1, Act 2 and the run (`unlock`: 'act1' / 'act2' / 'clear').
const STARTERS = [
  {id:'riverbank', icon:'🦦', deck:{'water-vole':3, 'muskrat-reedgatherer':2, 'beaver-builder':2, 'limpet-clinger':2, 'conch-crawler':2, 'raft-spider':2, 'grass-snake':1, 'lodge-engineer':1, 'river-dolphin':1}},
  {id:'skyward', icon:'🪶', deck:{'kittiwake-flock':3, 'shell-drop-gull':2, 'cormorant':2, 'gannet-nestweaver':2, 'skylark':2, 'great-skua':2, 'hawk-arrowkeeper':1, 'razorbill':1, 'eagle-sharpshooter':1}},
  {id:'bogland', icon:'🐸', deck:{'springtail-hopper':3, 'cricket-drummer':2, 'caiman-hatchling':2, 'mudpuppy':2, 'bog-leech':2, 'fire-ant-raft':2, 'soldier-ant':1, 'cottonmouth-matriarch':1, 'lotus-frog':1}},
];
function starters(meta){ const u = (meta && meta.unlocks) || []; return STARTERS.filter(s=> !s.unlock || u.includes(s.unlock)); }
function starterArmy(id){ const s = STARTERS.find(x=> x.id === id); return s ? Object.assign({}, s.deck) : null; }

// Relics: the Wildpaths perks at their top rank (arena_app.js WILDPATH_TREES) less Prospector (b3 pays Iron Shards into the main game) and the
// card marks, plus the run's own four (the app shows oldMap's deck; the model runs the other three).
const PERK_TOP = {r1:3, r2:1, r3:1, r4:2, r5:1, r6:1, r7:1, t1:2, t2:1, t3:1, t4:2, t5:1, t6:1, t7:1, b1:2, b2:1, b4:1, b5:2, b6:1, b7:1};
const RELICS = Object.keys(PERK_TOP).concat(['oldMap', 'satchel', 'mossyStone', 'purse']);
// Boons (BOON1): run-only patches on a card id (all its copies). Hardened adds on top of what the card has. Awakening comes in stage 6.
const BOONS = {hearty:{atk:2, hp:2}, armor:{key:'armor', v:2}, thorns:{key:'thorns', v:2}, flying:{key:'flying', v:true}, poison:{key:'poison', v:1}};
// Events, two choices each: placeholders for every outcome kind the model runs; stage 6 writes the 8-10 with their speakers.
const EVENTS = [{id:'toll', a:{shells:-30}, b:{hp:-6}}, {id:'rival', a:{fight:'rival'}, b:{}}, {id:'spring', a:{hp:8}, b:{shells:25}}];

function rngFor(...parts){ return Gh().mulberry32(Gh().hashStr(parts.join('|'))); }
function shuffle(a, r){ a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const own = (o, k)=> !!o && typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
const item = (list, i)=> Number.isInteger(i) && i >= 0 && i < list.length ? list[i] : undefined;
const here = run=> [run.act, run.row, run.lane];
const has = (run, relic)=> run.relics.includes(relic);
const rk = (ctx, id)=> Bud().rankOf((ctx.defs[id] && ctx.defs[id].rarity) || 'common');

// The road by map number (Map 0 first): {id, nodes:{fight, elite, boss}, cards}. mainMaps: CONQUEST_MAPS less submaps, with the kinds the
// page gives them (applyRoadKinds: a map's ender is elite on Maps 1-4, else miniboss / boss / worldboss); poolOf: mapPoolIds. The boss tier
// (arena_app.js ROAD_CURVE_BOSSY) are the run's bosses.
const KIND_OF = {skirmish:'fight', elite:'elite', boss:'boss', miniboss:'boss', subboss:'boss', finalboss:'boss', worldboss:'boss'};
function roadFrom(mainMaps, poolOf){
  return mainMaps.map(m=>{ const nodes = {fight:[], elite:[], boss:[]};
    (m.nodes || []).forEach(n=>{ const k = KIND_OF[n.kind]; if(k) nodes[k].push(n.key); });
    return {id: m.id, nodes, cards: (poolOf(m.id) || []).slice().sort()}; });
}
// The road node a fight stop plays: rows 1-3 take the act's maps by thirds, the boss the act's top half (the last boss Maps 18-20); with
// none of that kind there, any in the act.
function foeFor(ctx, run, kind, row, lane){
  const [lo, hi] = EX.ACT_MAPS[run.act - 1], span = hi - lo + 1;
  const range = kind === 'boss' ? (run.act === EX.ACTS ? EX.LAST_BOSS : [lo + Math.floor(span / 2), hi]) : [lo + Math.floor(span * (row - 1) / 3), lo + Math.floor(span * row / 3) - 1];
  const list = ([a, b])=>{ const out = []; for(let n = a; n <= b; n++){ const m = ctx.road[n]; if(m) (m.nodes[kind] || []).forEach(node=> out.push({map: n, id: m.id, node})); } return out; };
  const opts = list(range).length ? list(range) : list([lo, hi]);
  return opts.length ? opts[Math.floor(rngFor(run.seed, run.act, row, lane, 'foe')() * opts.length)] : null;
}
// Card offers come from the act's map lists: never tokens, test, Easter-egg, hero, raid or Leader cards, nor one over its copy or rank cap.
function cardPool(ctx, act){
  const [lo, hi] = EX.ACT_MAPS[act - 1], out = new Set();
  for(let n = lo; n <= hi; n++) ((ctx.road[n] || {}).cards || []).forEach(id=>{ const d = ctx.defs[id];
    if(d && !d.token && !d.test && !d.hallOfFame && !d.pool && !d.easterEgg && !d.hero && !d.raid && !d.hidden && !(d.effects || {}).leader) out.add(id); });
  return [...out].sort();
}
function canAdd(ctx, run, id){ const G = Gh(), d = ctx.defs[id]; return !!d && (run.army[id] || 0) < G.capOf(d) && !G.rankBlocks(ctx.defs, run.army, id, run.leader ? [run.leader] : []); }
// Rarity by stop (spec 4a): fights Common / Uncommon with each slot 10% Rare, elites Rare or better, bosses Rare to Epic; when the band runs
// dry, the nearest rarity.
const BAND = {fight:[0,2], rival:[0,2], shop:[0,2], elite:[3,99], boss:[3,6]};
function cardOffers(ctx, run, kind, n){
  const r = rngFor(run.seed, ...here(run), 'card:' + kind), ids = cardPool(ctx, run.act).filter(id=> canAdd(ctx, run, id)), out = [];
  for(let i = 0; i < n; i++){
    let [lo, hi] = BAND[kind]; if(hi === 2 && r() < 0.1) lo = hi = 3;
    const left = ids.filter(id=> !out.includes(id)); if(!left.length) break;
    const gap = id=> Math.max(0, lo - rk(ctx, id), rk(ctx, id) - hi), best = Math.min(...left.map(gap)), band = left.filter(id=> gap(id) === best);
    out.push(band[Math.floor(r() * band.length)]);
  }
  return out;
}
const fx = (ctx, run, id)=> Object.assign({}, ctx.defs[id].effects || {}, (run.patches[id] || {}).add || {});
function boonOffers(ctx, run, n, tag){
  const r = rngFor(run.seed, ...here(run), tag), ids = Object.keys(run.army).sort();
  return ids.length ? shuffle(Object.keys(BOONS), r).slice(0, n).map(b=>{ const fit = ids.filter(id=> !(b === 'flying' && fx(ctx, run, id).flying)), pool = fit.length ? fit : ids;
    return {b, card: pool[Math.floor(r() * pool.length)]}; }) : [];
}
function applyBoon(ctx, run, o){
  const B = o && BOONS[o.b]; if(!B || !own(run.army, o.card)) return false;
  const p = run.patches[o.card] = run.patches[o.card] || {atk:0, hp:0, add:{}};
  if(B.atk){ p.atk += B.atk; p.hp += B.hp; } else p.add[B.key] = B.v === true ? true : (Number(fx(ctx, run, o.card)[B.key]) || 0) + B.v;
  if(!run.boons.includes(o.b)) run.boons.push(o.b);
  return true;
}
function relicOffers(run, n, tag){ return shuffle(RELICS.filter(id=> !has(run, id)), rngFor(run.seed, ...here(run), tag)).slice(0, n); }
// Deck shape after a boss (spec 4e): Lean Army (floor -1, to 12), Trim, Twin, Prime (one copy goes, the card gains a level). Recruit a
// Leader waits for the Leader pool (stage 8).
function shapeOffers(ctx, run){
  const ids = Object.keys(run.army), size = armySize(run);
  const ok = {lean: run.floor > EX.MIN_FLOOR, trim: size > run.floor, twin: ids.some(id=> canAdd(ctx, run, id)), prime: size > run.floor && ids.some(id=> run.army[id] >= 2)};
  return shuffle(Object.keys(ok).filter(k=> ok[k]), rngFor(run.seed, ...here(run), 'shape')).slice(0, 3);
}
function applyShape(ctx, run, kind, id){
  if(kind === 'lean'){ if(run.floor <= EX.MIN_FLOOR) return false; run.floor--; return true; }
  if(!own(run.army, id)) return false;
  if(kind === 'trim') return removeCard(run, id);
  if(kind === 'twin'){ if(!canAdd(ctx, run, id)) return false; run.army[id]++; return true; }
  if(kind === 'prime' && run.army[id] >= 2 && armySize(run) > run.floor){ run.army[id]--; run.levels[id]++; return true; }
  return false;
}
function addCard(run, id){ run.army[id] = (run.army[id] || 0) + 1; run.levels[id] = Math.max(run.levels[id] || 0, armyLevel(run)); }
function removeCard(run, id){ if(!own(run.army, id) || armySize(run) <= run.floor) return false; if(!--run.army[id]){ delete run.army[id]; delete run.levels[id]; delete run.patches[id]; } return true; }
function armySize(run){ return Object.values(run.army).reduce((a, b)=> a + b, 0); }
function armyLevel(run){ return 1 + run.bosses; }
function relicRanks(run){ const out = {}; run.relics.forEach(id=>{ if(PERK_TOP[id]) out[id] = PERK_TOP[id]; }); return out; }
function score(run){ return EX.SCORE.act * run.bosses + EX.SCORE.stop * run.done + Math.max(0, run.hp); }

function newRun(seed, starter, now){
  const army = starterArmy(starter); if(!army) return null;
  const levels = {}; Object.keys(army).forEach(id=> levels[id] = 1);
  return {v:1, seed: String(seed), starter, army, floor: EX.FLOOR, levels, patches:{}, boons:[], leader:null, relics:[], shells:0, hp: EX.HP, maxHp: EX.HP,
    act:1, row:0, lane:-1, path:'', bosses:0, done:0, pending:null, over:null, daily:null, counted:false, updatedAt: Number(now) || 0};
}
function touch(run, now){ run.updatedAt = Math.max(Number(now) || 0, (run.updatedAt || 0) + 1); return true; }
// The stops the next step may take: any lane on row 1, the same or a neighbouring one after, the boss alone on row 4.
function reachable(run){
  if(run.over || run.pending) return [];
  const row = run.row + 1, map = makeMap(run.seed)[run.act - 1];
  if(row === EX.ROWS) return [{row, lane: 1, kind: 'boss'}];
  const lanes = row === 1 ? [0, 1, 2] : [run.lane - 1, run.lane, run.lane + 1].filter(l=> l >= 0 && l < EX.LANES);
  return lanes.map(lane=> ({row, lane, kind: map[row - 1][lane]}));
}
function fightPending(ctx, run, kind){
  return {k:'fight', kind, seed: Gh().hashStr([run.seed, ...here(run), 'fight', kind].join('|')), foe: kind === 'rival' ? {ghost: EX.RIVAL_STAGE[run.act - 1]} : foeFor(ctx, run, kind, run.row, run.lane)};
}
function enter(ctx, run, lane, now){
  const s = reachable(run).find(x=> x.lane === lane); if(!s) return false;
  run.row = s.row; run.lane = lane; run.path += lane;
  if(s.kind === 'camp') run.pending = {k:'camp'};
  else if(s.kind === 'event') run.pending = {k:'event', id: EVENTS[Math.floor(rngFor(run.seed, ...here(run), 'event')() * EVENTS.length)].id};
  else if(s.kind === 'peddler'){
    const stock = cardOffers(ctx, run, 'shop', 3).map(id=> ({t:'card', id, price: EX.PRICE.card[Math.min(3, Math.max(0, rk(ctx, id) - 1))]}));
    boonOffers(ctx, run, 1, 'shopboon').forEach(o=> stock.push({t:'boon', o, price: EX.PRICE.boon}));
    relicOffers(run, 1, 'relic').forEach(id=> stock.push({t:'relic', id, price: EX.PRICE.relic}));
    run.pending = {k:'shop', stock: stock.concat([{t:'trim', price: EX.PRICE.trim}]), sold:[]};
  } else run.pending = fightPending(ctx, run, s.kind);
  return touch(run, now);
}
// A fight's end: Health as the fight left it; a win pays Shells and lines up the stop's picks (made now, all at once); a boss lifts the army.
function fightDone(ctx, run, won, hp, now){
  const p = run.pending; if(run.over || !p || p.k !== 'fight') return false;
  run.hp = Math.max(0, Math.min(run.maxHp, Math.round(Number(hp) || 0)));
  if(!won || !run.hp){ run.hp = 0; run.pending = null; run.over = 'fell'; return touch(run, now); }
  const [lo, hi] = EX.SHELLS[p.kind];
  run.shells += lo + Math.floor(rngFor(run.seed, ...here(run), 'shells')() * (hi - lo + 1)) + (has(run, 'purse') ? EX.PURSE : 0);
  if(has(run, 'mossyStone')) run.hp = Math.min(run.maxHp, run.hp + EX.MOSS);
  if(p.kind === 'boss'){ run.bosses++; Object.keys(run.levels).forEach(id=> run.levels[id]++); }
  const steps = [], push = (t, o)=>{ if(o.length) steps.push({t, o}); };
  if(p.kind !== 'rival') push('card', cardOffers(ctx, run, p.kind, EX.PICKS + (has(run, 'satchel') ? 1 : 0)));
  if(p.kind === 'elite' || p.kind === 'rival') push('boon', boonOffers(ctx, run, 3, 'boon'));
  if(p.kind === 'boss'){ push('relic', relicOffers(run, 3, 'relic')); push('shape', shapeOffers(ctx, run)); }
  run.pending = {k:'steps', steps};
  if(!steps.length) stopDone(run);
  return touch(run, now);
}
function stopDone(run){
  run.pending = null; run.done++;
  if(run.row < EX.ROWS) return;
  run.row = 0; run.lane = -1;
  if(run.act >= EX.ACTS) run.over = 'cleared'; else run.act++;
}
// The player's answer to run.pending: {pick: i} (an offer; a shape also names {card}), {skip: true} (a card skip pays Shells), camp
// {pick:'rest'} or {pick:'train', cards:[a, b]}, event {pick: 0 | 1}, Peddler {buy: i} (Trim names {card}) or {leave: true}.
function choose(ctx, run, c, now){
  const p = run.pending; if(run.over || !p || !c || typeof c !== 'object') return false;
  const ok = p.k === 'steps' ? chooseStep(ctx, run, p, c) : p.k === 'camp' ? chooseCamp(run, c) : p.k === 'event' ? chooseEvent(ctx, run, c) : p.k === 'shop' ? chooseShop(ctx, run, p, c) : false;
  return ok && touch(run, now);
}
function chooseStep(ctx, run, p, c){
  const s = p.steps[0], o = item(s.o, c.pick);
  if(c.skip){ if(s.t === 'card') run.shells += EX.SKIP_SHELLS; }
  else if(o === undefined) return false;
  else if(s.t === 'card'){ if(!canAdd(ctx, run, o)) return false; addCard(run, o); }
  else if(s.t === 'boon'){ if(!applyBoon(ctx, run, o)) return false; }
  else if(s.t === 'relic'){ if(has(run, o)) return false; run.relics.push(o); }
  else if(s.t === 'shape'){ if(!applyShape(ctx, run, o, c.card)) return false; }
  p.steps.shift(); if(!p.steps.length) stopDone(run);
  return true;
}
function chooseCamp(run, c){
  if(c.pick === 'rest') run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * EX.REST));
  else if(c.pick === 'train'){ const ids = [...new Set(Array.isArray(c.cards) ? c.cards : [])].filter(id=> own(run.army, id));
    if(ids.length !== Math.min(EX.TRAIN, Object.keys(run.army).length) || ids.length !== (c.cards || []).length) return false; ids.forEach(id=> run.levels[id]++); }
  else return false;
  stopDone(run); return true;
}
function chooseEvent(ctx, run, c){
  const e = EVENTS.find(x=> x.id === run.pending.id), o = e && (c.pick === 0 ? e.a : c.pick === 1 ? e.b : null);
  if(!o || run.shells + (o.shells || 0) < 0) return false;
  if(o.fight){ run.pending = fightPending(ctx, run, o.fight); return true; }
  run.shells += o.shells || 0;
  run.hp = Math.max(1, Math.min(run.maxHp, run.hp + (o.hp || 0))); // an event never ends the run
  stopDone(run); return true;
}
function chooseShop(ctx, run, p, c){
  if(c.leave){ stopDone(run); return true; }
  const it = item(p.stock, c.buy); if(!it || p.sold.includes(c.buy) || run.shells < it.price) return false;
  if(it.t === 'card'){ if(!canAdd(ctx, run, it.id)) return false; addCard(run, it.id); }
  else if(it.t === 'boon'){ if(!applyBoon(ctx, run, it.o)) return false; }
  else if(it.t === 'relic'){ if(has(run, it.id)) return false; run.relics.push(it.id); }
  else if(it.t === 'trim'){ if(!removeCard(run, c.card)) return false; }
  run.shells -= it.price; p.sold.push(c.buy); return true;
}
function abandon(run, now){ if(run.over) return false; run.over = 'left'; run.pending = null; return touch(run, now); }

// The daily (spec 6): one seed a day for everyone from the app's dungeonDayIndex, the starter from that seed too.
function dailySeed(day){ return String(Gh().hashStr('expedition-daily:' + day)); }
function newDailyRun(day, now){ const seed = dailySeed(day), base = STARTERS.filter(s=> !s.unlock), run = newRun(seed, base[Number(seed) % base.length].id, now); run.daily = day; return run; }

// ECON2B-1 (owner 12-16 09:26): a run gives the main game only the week's first full clear (one collection card, 1 of 3 from the army
// that cleared) and the Ledger's milestones (cosmetics; the app grants the item of each id). Shells, boons and relics stay in the run.
const MILESTONES = [{id:'clear1', kind:'title', n:'clears', at:1}, {id:'clear5', kind:'card-back', n:'clears', at:5},
  {id:'relics12', kind:'board-frame', ledger:'relics', at:12}, {id:'boons5', kind:'title', ledger:'boons', at:5}];
function milestones(meta){ return MILESTONES.filter(m=> (m.n ? meta.n[m.n] : meta.ledger[m.ledger].length) >= m.at).map(m=> m.id); }
function weekOf(day){ return Math.floor((day + 3) / 7); } // weeks from Monday (day 0 of dungeonDayIndex is a Thursday)
function takePick(meta, i){ const p = meta.pick, id = p && item(p.o, i); if(!id) return null; meta.n.pickWeek = Math.max(meta.n.pickWeek, p.week); meta.pick = null; return id; }

// The save (spec 7): {meta, run} under KEY, a guest's as well. meta.n are counters (the larger wins on a merge, lastDay and the weeks too).
function newMeta(){ return {v:1, unlocks:[], ledger:{boons:[], relics:[]}, n:{runs:0, clears:0, best:0, streak:0, lastDay:0, clearWeek:0, pickWeek:0}, daily:{}, pick:null}; }
// A run's end, counted once: counters, the unlocks (Act 1, Act 2, the whole run), the Ledger, the week's card pick, the daily's first
// finished try and its streak. day: the app's dungeonDayIndex.
function finishRun(meta, run, day){
  if(!run || !run.over || run.counted) return false;
  if(day == null) day = run.daily;
  run.counted = true; const n = meta.n, s = score(run), week = weekOf(Number(day) || 0);
  n.runs++; n.best = Math.max(n.best, s); if(run.over === 'cleared') n.clears++;
  if(run.over === 'cleared' && day != null && week > n.clearWeek){ n.clearWeek = week; meta.pick = {week, o: shuffle(Object.keys(run.army).sort(), rngFor(run.seed, 'keep', week)).slice(0, 3)}; }
  ['act1', 'act2', 'clear'].slice(0, run.bosses).forEach(u=>{ if(!meta.unlocks.includes(u)) meta.unlocks.push(u); });
  run.boons.forEach(b=>{ if(!meta.ledger.boons.includes(b)) meta.ledger.boons.push(b); });
  run.relics.forEach(r=>{ if(!meta.ledger.relics.includes(r)) meta.ledger.relics.push(r); });
  if(run.daily != null && !meta.daily[run.daily]){
    meta.daily[run.daily] = {s, at: run.updatedAt};
    n.streak = n.lastDay === run.daily - 1 ? n.streak + 1 : 1; n.lastDay = Math.max(n.lastDay, run.daily);
    Object.keys(meta.daily).map(Number).sort((a, b)=> b - a).slice(EX.DAILY_KEEP).forEach(d=> delete meta.daily[d]);
  }
  return true;
}
function normMeta(m){
  const z = newMeta(), strs = a=> Array.isArray(a) ? a.filter(x=> typeof x === 'string') : [];
  if(!m || typeof m !== 'object') return z;
  z.unlocks = strs(m.unlocks); z.ledger.boons = strs(m.ledger && m.ledger.boons); z.ledger.relics = strs(m.ledger && m.ledger.relics);
  Object.keys(z.n).forEach(k=> z.n[k] = Math.max(0, Number(m.n && m.n[k]) || 0));
  Object.keys((m.daily && typeof m.daily === 'object') ? m.daily : {}).forEach(d=>{ const e = m.daily[d]; if(/^\d+$/.test(d) && e && typeof e === 'object') z.daily[d] = {s: Number(e.s) || 0, at: Number(e.at) || 0}; });
  const p = m.pick; if(isObj(p) && Number.isFinite(p.week) && p.week > z.n.pickWeek && strs(p.o).length) z.pick = {week: p.week, o: strs(p.o).slice(0, 3)};
  return z;
}
const isObj = o=> !!o && typeof o === 'object' && !Array.isArray(o);
function okRun(r){ return isObj(r) && typeof r.seed === 'string' && typeof r.path === 'string' && [r.army, r.levels, r.patches].every(isObj) && [r.relics, r.boons].every(Array.isArray)
  && ['act', 'row', 'lane', 'hp', 'maxHp', 'shells', 'floor', 'bosses', 'done'].every(k=> Number.isFinite(r[k])) && (r.pending === null || isObj(r.pending)); }
function parseSave(x){ let o = null; try{ o = typeof x === 'string' ? JSON.parse(x) : x; }catch(e){} o = isObj(o) ? o : {};
  return {meta: normMeta(o.meta), run: okRun(o.run) ? o.run : null}; }
// Sign-up and devices (PROGRESS_MERGE_KEYS, string in, string out): unlocks and the Ledger joined, counters the larger, a day's daily score
// the first finished, the run with the later updatedAt (a finished run stays in the save, so an older device never brings it back).
function mergeSave(a, b){
  const A = parseSave(a), B = parseSave(b), m = newMeta(), u = (x, y)=> [...new Set(x.concat(y))].sort();
  m.unlocks = u(A.meta.unlocks, B.meta.unlocks); m.ledger.boons = u(A.meta.ledger.boons, B.meta.ledger.boons); m.ledger.relics = u(A.meta.ledger.relics, B.meta.ledger.relics);
  Object.keys(m.n).forEach(k=> m.n[k] = Math.max(A.meta.n[k], B.meta.n[k]));
  m.daily = Object.assign({}, B.meta.daily); Object.keys(A.meta.daily).forEach(d=>{ if(!m.daily[d] || A.meta.daily[d].at <= m.daily[d].at) m.daily[d] = A.meta.daily[d]; });
  m.pick = [A.meta.pick, B.meta.pick].filter(p=> p && p.week > m.n.pickWeek).sort((x, y)=> x.week - y.week)[0] || null; // a week claimed on either device is gone
  const run = !A.run ? B.run : !B.run ? A.run : ((B.run.updatedAt || 0) > (A.run.updatedAt || 0) ? B.run : A.run);
  return JSON.stringify({meta: m, run});
}

const api = {KEY, EX, ROW_STOPS, STARTERS, PERK_TOP, RELICS, BOONS, EVENTS, makeMap, starters, starterArmy, roadFrom, foeFor, cardPool, cardOffers, boonOffers,
  newRun, reachable, enter, fightDone, choose, abandon, armySize, armyLevel, relicRanks, score, dailySeed, newDailyRun, newMeta, finishRun,
  MILESTONES, milestones, weekOf, takePick, parseSave, mergeSave, merge: {[KEY]: mergeSave}};
if(typeof module !== 'undefined' && module.exports) module.exports = api;
if(root) root.BramblewoodRogue = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
