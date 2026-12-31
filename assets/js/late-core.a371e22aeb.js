if(!__bwLateIn.core){
(function(root){
'use strict';
const AB = {
  START_HP:5, WIN_GOAL:10, HARD_STOP:100, EARLY_FIGHTS:3, EARLY_LOSS:1, LATE_LOSS:2,
  PICKS:10, COPIES_PER_PICK:1, DECK_SIZE:10, BENCH_SIZE:6, CASTLE_GROWTH:0.10, SUB_LEADER_ROUND:4, FIGHT_ROUND_CAP:60, SUDDEN_DEATH_ROUND:20,
  MIN_ACTIVE_PER_STAGE:12, ACTIVE_DAYS:14,
  BOON_PASSIVES: [
    {key:'armor', value:2, label:'Armor 2'}, {key:'thorns', value:2, label:'Thorns 2'},
    {key:'poison', value:1, label:'Poison 1'}, {key:'flying', value:true, label:'Flying'},
    {key:'regen', value:2, label:'Regeneration 2'}, {key:'bleed', value:1, label:'Bleed 1'},
    {key:'quick', value:true, label:'Speed 2'}, {key:'guardian', value:true, label:'Guardian'},
    {key:'crit', value:true, label:'Critical hits'}, {key:'rage', value:true, label:'Rage'},
  ],
};
const DAY = 24*3600*1000;
const RARITY_LEVEL_WEIGHT = {starter:1, common:1, uncommon:2, quest:2, rare:3, veryrare:4, superrare:5, epic:6, heroic:7, unique:8, questunique:8, legendary:8, mythic:9, ancient:10, special:3, devlegendary:8, devancient:10, eventlegendary:8, eventrare:3};
function rarityWeight(d){ return RARITY_LEVEL_WEIGHT[(d && d.rarity) || 'common'] || 1; }
function deckLevelOf(defs, counts, levelOf, leaders){
  let total = 0;
  Object.keys(counts||{}).forEach(id=>{ const d = defs[baseId(id)]; if(d) total += (counts[id]||0) * rarityWeight(d) * Math.max(1, levelOf(baseId(id))||1); });
  (leaders||[]).forEach(id=>{ const d = defs[baseId(id)]; if(d) total += 2 * rarityWeight(d) * Math.max(1, levelOf(baseId(id))||1); });
  return total;
}
function deckTotal(counts){ return Object.values(counts||{}).reduce((a,b)=> a+(b|0), 0); }
const NAMES = ['Moss','Briony','Pip','Thistle','Rook','Fern','Juniper','Wren','Hazel','Sorrel','Bracken','Tansy','Nettle','Clover','Sedge','Rowan','Teasel','Willow','Aster','Quill','Hollis','Marlow','Pebble','Kestrel'];
const AV_CHARS = ['otter','hummingbird','mouse'], AV_COLORS = ['acorn','berry','river','moss','violet','sun','blossom','frost','night'];
function mulberry32(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function hashStr(s){ let h = 2166136261; for(let i=0;i<s.length;i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h>>>0; }
function rngFor(...parts){ return mulberry32(hashStr(parts.join('|'))); }
function power(d){ const fx = Object.keys(d.effects||{}).length; return ((d.attack||0) + (d.health||0)*0.45 + fx*1.5) / (1 + 0.3*(d.wait||0)) - 0.6*(d.cost||0); }
function pool(defs){ const pw = {};   const ids = Object.keys(defs).filter(id=> defs[id] && !defs[id].token && !defs[id].test && !defs[id].hallOfFame && !defs[id].pool   &&!String(id).includes('~')); ids.forEach(id=> pw[id] = power(defs[id])); return ids.sort((a,b)=> pw[a]-pw[b] || (a<b?-1:1)); }
function pickN(r, arr, n, exclude){ const ex = new Set(exclude||[]); const out = []; let guard = 0; while(out.length<n && guard++<500){ const v = arr[Math.floor(r()*arr.length)]; if(!ex.has(v) && !out.includes(v)) out.push(v); } return out; }
function baseId(id){ return String(id).split('~')[0]; }
function Bud(){ return root && root.BramblewoodBudget || (typeof require === 'function' ? require('./bramblewood-budget.js') : null); }
function deckHeld(run){ const held = {}; Object.keys(run.deck||{}).forEach(id=>{ held[baseId(id)] = (held[baseId(id)]||0) + (run.deck[id]|0); }); return held; }
function rankBlocked(defs, run, id){ const B = Bud(); if(!B || !defs) return false; return !!B.deckRankBlock(deckHeld(run), baseId(id), defs, [run.leader, run.subLeader].filter(Boolean)); }
function rankBlockedIds(defs, run){ const B = Bud(); if(!B) return [];
  const held = deckHeld(run), leaders = [run.leader, run.subLeader].filter(Boolean);
  return Object.keys(defs).filter(id=> defs[id] && B.deckRankCapOf(defs[id].rarity) && B.deckRankBlock(held, id, defs, leaders)); }
function newRun(seed, now){
  return {id:'ab'+(seed>>>0).toString(36), seed:seed>>>0, startedAt:now||0, phase:'draft', step:0,
    hp:AB.START_HP, wins:0, losses:0, fights:0, castle:null, leader:null, subLeader:null,
    deck:{}, bench:{}, levels:{}, patches:{}, endless:false, over:false, overReason:null, subSwappedAt:-1, history:[], pendingBoons:null};
}
const DRAFT_STEPS = 3 + AB.PICKS;
function draftStepKind(step){ return step===0 ? 'castle' : step===1 ? 'leader' : step===2 ? 'subLeader' : 'card'; }
function draftOffers(defs, characters, run){
  const kind = draftStepKind(run.step);
  const r = rngFor(run.seed, 'draft', run.step);
  if(kind==='castle') return {kind, options: pickN(r, Object.keys(characters).sort(), Math.min(3, Object.keys(characters).length))};
  const ids = pool(defs);
  if(kind==='leader' || kind==='subLeader'){
    const top = ids.slice(Math.floor(ids.length*0.6));
    return {kind, options: pickN(r, top, 3, [run.leader].concat(rankBlockedIds(defs, run)))};
  }
  const i = run.step - 3, t = i / Math.max(1, AB.PICKS-1);
  const band = ids.slice(Math.floor(ids.length*(0.05 + 0.35*t)), Math.ceil(ids.length*(0.55 + 0.4*t)));
  return {kind, options: pickN(r, band, 3, [run.leader, run.subLeader].concat(rankBlockedIds(defs, run)))};
}
function applyDraftPick(run, choice){
  const kind = draftStepKind(run.step);
  if(kind==='castle') run.castle = choice;
  else if(kind==='leader') run.leader = choice;
  else if(kind==='subLeader') run.subLeader = choice;
  else { if(deckTotal(run.deck) < AB.DECK_SIZE) run.deck[choice] = (run.deck[choice]||0) + AB.COPIES_PER_PICK; else run.bench[choice] = (run.bench[choice]||0) + AB.COPIES_PER_PICK; }
  run.step++;
  if(run.step >= DRAFT_STEPS) run.phase = 'prep';
  return run;
}
function lossPenalty(fightNumber){ return fightNumber <= AB.EARLY_FIGHTS ? AB.EARLY_LOSS : AB.LATE_LOSS; }
function boonOffers(defs, run){
  const r = rngFor(run.seed, 'boon', run.fights);
  const cards = Object.keys(run.deck).concat(Object.keys(run.bench||{})).map(baseId).filter((v,i,a)=> a.indexOf(v)===i);
  const targets = cards.concat([run.leader, run.subLeader].filter(Boolean));
  const pickCard = ()=> targets[Math.floor(r()*targets.length)];
  const dupTarget = cards[Math.floor(r()*cards.length)];
  const passive = AB.BOON_PASSIVES[Math.floor(r()*AB.BOON_PASSIVES.length)];
  let passiveTarget = pickCard(), guard = 0;
  while(guard++<10 && defs[passiveTarget] && defs[passiveTarget].effects && defs[passiveTarget].effects[passive.key]!=null) passiveTarget = pickCard();
  return [
    {type:'dup', card: dupTarget, label:'Duplicate a card'},
    {type:'buff', card: pickCard(), atk:1, hp:1, label:'+1/+1'},
    {type:'passive', card: passiveTarget, key: passive.key, value: passive.value, label:'Add ' + passive.label},
  ];
}
function applyBoon(run, boon, defs){
  if(!boon) return run;
  const p = run.patches[boon.card] = run.patches[boon.card] || {atk:0, hp:0, add:{}};
  run.bench = run.bench || {}; run.levels = run.levels || {};
  if(boon.type==='dup'){
    if(deckTotal(run.deck) < AB.DECK_SIZE && !rankBlocked(defs, run, boon.card)) run.deck[boon.card] = (run.deck[boon.card]||0) + 1;
    else if(deckTotal(run.bench) < AB.BENCH_SIZE) run.bench[boon.card] = (run.bench[boon.card]||0) + 1;
  }
  else if(boon.type==='buff'){ p.atk += boon.atk; p.hp += boon.hp; run.levels[boon.card] = (run.levels[boon.card]||1) + 1; }
  else if(boon.type==='passive'){ p.add[boon.key] = boon.value; run.levels[boon.card] = (run.levels[boon.card]||1) + 1; }
  if(!p.atk && !p.hp && !Object.keys(p.add).length) delete run.patches[boon.card];
  run.pendingBoons = null;
  return run;
}
function moveToBench(run, id){ run.bench = run.bench||{}; if(!(run.deck[id]>0) || deckTotal(run.bench) >= AB.BENCH_SIZE) return false; run.deck[id]--; if(!run.deck[id]) delete run.deck[id]; run.bench[id] = (run.bench[id]||0) + 1; return true; }
function moveToDeck(run, id, defs){ run.bench = run.bench||{}; if(!(run.bench[id]>0) || deckTotal(run.deck) >= AB.DECK_SIZE || rankBlocked(defs, run, id)) return false; run.bench[id]--; if(!run.bench[id]) delete run.bench[id]; run.deck[id] = (run.deck[id]||0) + 1; return true; }
function runDeckLevel(defs, run){ return deckLevelOf(defs, run.deck, id=> (run.levels||{})[id]||1, [run.leader, run.subLeader].filter(Boolean)); }
function castleHealthFor(baseHealth, fightsPlayed){ return Math.round(baseHealth * (1 + AB.CASTLE_GROWTH * (fightsPlayed||0))); }
function subLeaderOffers(defs, run){
  const ids = pool(defs);
  const top = ids.slice(Math.floor(ids.length*0.55));
  return pickN(rngFor(run.seed, 'sub', run.fights), top, 2, [run.leader, run.subLeader]);
}
function canSwapSubLeader(run){ return run.phase==='prep' && run.subSwappedAt !== run.fights; }
function swapSubLeader(run, id){ if(!canSwapSubLeader(run)) return false; run.subLeader = id; run.subSwappedAt = run.fights; return true; }
function sideDefs(baseDefs, tag, patches){
  const extra = {}, map = {};
  Object.keys(patches||{}).forEach(b=>{
    const d = baseDefs[b]; if(!d) return;
    const p = patches[b], id = b + '~' + tag;
    extra[id] = Object.assign({}, d, {id, attack:(d.attack||0)+(p.atk||0), health:(d.health||0)+(p.hp||0),
      effects: Object.assign({}, d.effects||{}, p.add||{}), name: d.name + (p.atk||p.hp ? ` +${p.atk}/+${p.hp}` : '') + (Object.keys(p.add||{}).length ? ' ✦' : ''), token:false, abDerived:true});
    map[b] = id;
  });
  return {extra, idFor: b=> map[b] || b};
}
function snapshotSide(s){ return {castle:s.castle, leader:s.leader, subLeader:s.subLeader, deck:Object.assign({}, s.deck), bench:Object.assign({}, s.bench||{}), levels:Object.assign({}, s.levels||{}), fights: s.fights||0, patches: JSON.parse(JSON.stringify(s.patches||{}))}; }
function simulateFight(Engine, baseDefs, characters, me, opp, seed, engineOpts){
  const A = sideDefs(baseDefs, 'a', me.patches), B = sideDefs(baseDefs, 'b', opp.patches);
  const defs = Object.assign({}, baseDefs, A.extra, B.extra);
  const deckOf = (s, side)=>{ const out = {}; Object.keys(s.deck||{}).forEach(b=>{ out[side.idFor(baseId(b))] = (out[side.idFor(baseId(b))]||0) + s.deck[b]; }); return out; };
  const rnd = mulberry32(seed>>>0);
  const engine = Engine.makeSimEngine(defs, rnd, Object.assign({recordEvents:true}, engineOpts));
  const sideOf = id=> id===1 ? 'A' : 'B';
  const ch = (id, fights)=>{ const c = characters[id] || characters.castle || {id:'castle', health:30, effects:{}}; return Object.assign({}, c, {health: castleHealthFor(c.health||30, fights)}); };
  const players = {1: engine.newPlayer(1, deckOf(me, A), ch(me.castle, me.fights)), 2: engine.newPlayer(2, deckOf(opp, B), ch(opp.castle, opp.fights))};
  players[1].loopCards = []; players[2].loopCards = [];
  const stats = {}, events = [];
  const frames = [];
  const colsOf = pl=>{ const out = []; const put = (c, col)=> out.push(c.gap ? {col, gap:true} : {col, uid:c.uid, id:baseId(c.defId), hp:c.hp, maxHp:c.maxHp, atk:c.atk, wait:c.wait||0});
    pl.row.center.forEach(c=> put(c, 0)); pl.row.left.forEach((c,i)=> put(c, -(i+1))); pl.row.right.forEach((c,i)=> put(c, i+1)); return out.filter(x=> !x.gap); };
  const frame = (round, phase)=> frames.push({round, phase, hq:[players[1].hq.hp, players[2].hq.hp], sides:[colsOf(players[1]), colsOf(players[2])]});
  engine.draw(players[1], 3, 'A', stats, events); engine.draw(players[2], 3, 'B', stats, events);
  if(me.leader && defs[A.idFor(me.leader)]) engine.debugSpawnCard(players, sideOf, 1, A.idFor(me.leader), 'left', stats, events);
  if(opp.leader && defs[B.idFor(opp.leader)]) engine.debugSpawnCard(players, sideOf, 2, B.idFor(opp.leader), 'left', stats, events);
  let round = 1, over = false, lastSig = null, stalled = 0;
  for(; round<=AB.FIGHT_ROUND_CAP && !over; round++){
    if(engine.setSuddenDeath) engine.setSuddenDeath(round >= AB.SUDDEN_DEATH_ROUND);
    [1,2].forEach(p=>{ players[p].playedThisTurn = false; players[p].discardUsedThisTurn = false; });
    if(round===AB.SUB_LEADER_ROUND){
      if(me.subLeader && defs[A.idFor(me.subLeader)]) engine.debugSpawnCard(players, sideOf, 1, A.idFor(me.subLeader), 'right', stats, events);
      if(opp.subLeader && defs[B.idFor(opp.subLeader)]) engine.debugSpawnCard(players, sideOf, 2, B.idFor(opp.subLeader), 'right', stats, events);
    }
    events.push({type:'roundStart', round});
    engine.aiTakeTurn(players, sideOf, 1, stats, events);
    engine.aiTakeTurn(players, sideOf, 2, stats, events);
    frame(round, 'play');
    over = engine.resolveCombat(players, sideOf, stats, events, round%2===0 ? 1 : 2);
    frame(round, 'combat');
    if(over) break;
    if(Engine.boardSignature){ const sig = Engine.boardSignature(players); stalled = (sig===lastSig && Engine.noActionsLeft(players)) ? stalled+1 : 0; lastSig = sig; if(stalled>=2) break; }
    engine.draw(players[1], 1, 'A', stats, events); engine.draw(players[2], 1, 'B', stats, events);
  }
  const a = players[1].hq.hp<=0, b = players[2].hq.hp<=0;
  let winner = over ? (a&&b ? 0 : a ? 2 : 1) : 0;
  if(winner===0 && !(a&&b)){ const h1 = players[1].hq.hp/players[1].hq.maxHp, h2 = players[2].hq.hp/players[2].hq.maxHp; winner = h1===h2 ? 0 : (h1>h2 ? 1 : 2); }
  const dmgBy = {};
  events.forEach(e=>{ if((e.type==='hit' || e.type==='hitHQ') && e.side==='A' && e.attDefId){ const k = baseId(e.attDefId); dmgBy[k] = (dmgBy[k]||0) + (e.dmg||e.amount||0); } });
  const mvp = Object.keys(dmgBy).sort((x,y)=> dmgBy[y]-dmgBy[x])[0] || null;
  return {winner, rounds: Math.min(round, AB.FIGHT_ROUND_CAP), hp:[Math.max(0,players[1].hq.hp), Math.max(0,players[2].hq.hp)], maxHp:[players[1].hq.maxHp, players[2].hq.maxHp], mvp, mvpDamage: mvp ? dmgBy[mvp] : 0, events, frames, stats};
}
function afterFight(run, result, oppName){
  run.fights++;
  const won = result.winner===1;
  if(won) run.wins++; else if(result.winner===2){ run.losses++; run.hp -= lossPenalty(run.fights); }
  run.history.push({n: run.fights, won, draw: result.winner===0, opp: oppName||'', rounds: result.rounds});
  if(run.hp <= 0){ run.hp = 0; run.over = true; run.overReason = 'out-of-health'; run.phase = 'over'; }
  else if(run.fights >= AB.HARD_STOP){ run.over = true; run.overReason = 'hard-stop'; run.phase = 'over'; }
  else if(run.wins >= AB.WIN_GOAL && !run.endless){ run.phase = 'goal'; }
  else run.phase = 'boon';
  return run;
}
function goEndless(run){ run.endless = true; run.phase = 'boon'; return run; }
function cashOut(run){ run.over = true; run.overReason = 'cashed-out'; run.phase = 'over'; return run; }
function runRewards(run){
  const w = run.wins;
  return {gold: 8*w + (w>=AB.WIN_GOAL ? 120 : 0), dust: w + (w>=AB.WIN_GOAL ? 10 : 0), metal: w>=AB.WIN_GOAL ? 2 : 0};
}
function ghostIdentity(seed){ const r = mulberry32(seed ^ 0x51ed); return {name: NAMES[Math.floor(r()*NAMES.length)] + ' ' + String.fromCharCode(65+Math.floor(r()*26)) + '.', avatar:{character:AV_CHARS[Math.floor(r()*3)], color:AV_COLORS[Math.floor(r()*AV_COLORS.length)], title:'newcomer'}}; }
function snapshotOf(run, owner, name, avatar, now){ return Object.assign(snapshotSide(run), {owner, name, avatar, stage: run.wins, at: now||0, source:'player'}); }
function seedGhost(defs, characters, stage, i, epoch){
  const seed = hashStr(`abghost:${epoch}:${stage}:${i}`);
  const run = newRun(seed, 0);
  const r = mulberry32(seed ^ 0x777);
  while(run.phase==='draft'){
    const off = draftOffers(defs, characters, run);
    const greedy = r() < Math.min(0.9, 0.25 + stage*0.08);
    const choice = greedy && off.kind!=='castle' ? off.options.slice().sort((a,b)=> power(defs[b])-power(defs[a]))[0] : off.options[Math.floor(r()*off.options.length)];
    applyDraftPick(run, choice);
  }
  const boons = stage + Math.floor(stage/3);
  for(let k=0;k<boons;k++){ run.fights = k; const offs = boonOffers(defs, run); applyBoon(run, offs[Math.floor(r()*offs.length)], defs); }
  run.fights = boons;
  const who = ghostIdentity(seed);
  return Object.assign(snapshotSide(run), {owner:`abseed-${stage}-${i}`, name: who.name, avatar: who.avatar, stage, source:'seed'});
}
function validSnapshot(defs, characters, g){
  if(!g || !g.deck || !characters[g.castle] || !defs[g.leader] || !defs[g.subLeader]) return false;
  const ids = Object.keys(g.deck); if(!ids.length || deckTotal(g.deck) > AB.DECK_SIZE + 2) return false;
  { const B = Bud(); if(B && B.deckRankOver(deckHeld(g), defs, [g.leader, g.subLeader].filter(Boolean)).length) return false; }
  return ids.every(id=> defs[baseId(id)]) && Object.keys(g.patches||{}).every(id=> defs[id]);
}
function opponentPool(defs, characters, stage, recorded, now){
  const cutoff = now - AB.ACTIVE_DAYS*DAY, latest = {};
  (recorded||[]).forEach(g=>{ if(!g || g.stage!==stage || !(g.at>=cutoff) || !validSnapshot(defs, characters, g)) return; if(!latest[g.owner] || latest[g.owner].at < g.at) latest[g.owner] = g; });
  const real = Object.values(latest);
  const epoch = Math.floor(now / (7*DAY));
  const seeded = [];
  for(let i=0; real.length + seeded.length < AB.MIN_ACTIVE_PER_STAGE; i++) seeded.push(seedGhost(defs, characters, stage, i, epoch));
  return {stage, decks: real.concat(seeded), real: real.length, seeded: seeded.length};
}
function pickOpponent(poolObj, seed, excludeOwners){
  const ex = new Set(excludeOwners||[]);
  const list = poolObj.decks.filter(g=> !ex.has(g.owner));
  const from = list.length ? list : poolObj.decks;
  return from[Math.floor(mulberry32(seed>>>0)()*from.length)] || null;
}
function recordGhost(recorded, entry, keep){
  const list = (recorded||[]).filter(g=> !(g.owner===entry.owner && g.stage===entry.stage));
  list.push(entry);
  return list.sort((a,b)=> b.at - a.at).slice(0, keep || 300);
}
const api = {RARITY_LEVEL_WEIGHT, rarityWeight, deckLevelOf, deckTotal, moveToBench, moveToDeck, runDeckLevel, castleHealthFor, AB, DRAFT_STEPS, newRun, draftStepKind, draftOffers, applyDraftPick, lossPenalty, boonOffers, applyBoon, subLeaderOffers, canSwapSubLeader, swapSubLeader,
  sideDefs, simulateFight, afterFight, goEndless, cashOut, runRewards, snapshotOf, seedGhost, validSnapshot, opponentPool, pickOpponent, recordGhost, baseId, power, hashStr};
if(typeof module !== 'undefined' && module.exports) module.exports = api;
if(root) root.BramblewoodAutobattle = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
(function(root){
'use strict';
const ROW_NAMES = ['Front', 'Middle', 'Back'];
const DEFAULTS = {wallHp: 45, rounds: 12};
function mulberry32(seed){ let a = seed >>> 0; return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function trenchConfig(def, part, stage){
  const base = Object.assign({}, DEFAULTS, def.trench || {});
  const own = (part && part.trench) || {};
  const cfg = Object.assign({}, base, own);
  cfg.attacks = (own.attacks || base.attacks || []).map(a=> Object.assign({}, a));
  cfg.entities = (own.entities || []).map(e=> Object.assign({}, e));
  cfg.rules = Object.assign({}, base.rules || {}, own.rules || {});
  cfg.rounds = (part && part.fight && part.fight.rounds) || def.fightRounds || cfg.rounds;
  cfg.castleHp = own.castleHp || (part && part.fight && part.fight.castleHp) || 200;
  cfg.deck = Object.assign({}, (part && part.fight && part.fight.deck) || {});
  cfg.strip = !!(stage && (stage.rules||[]).some(r=> r.stripAbilities));
  if(cfg.strip){ cfg.rules = {}; cfg.entities.forEach(e=>{ e.aura = 0; }); cfg.shieldWhileEntities = false; }
  return cfg;
}
function createTrench(opts){
  const cfg = opts.cfg, rnd = mulberry32(opts.seed >>> 0);
  const defs = Object.assign({}, opts.defs);
  const illusory = cfg.rules.illusory || 0, waitDelta = cfg.rules.waitDelta || 0;
  const myRow = opts.myRow != null ? opts.myRow : -1;
  const bossDeck = {};
  Object.keys(cfg.deck).forEach(id=>{
    if(!defs[id]) return;
    if(!cfg.strip && !illusory){ bossDeck[id] = cfg.deck[id]; return; }
    const nid = id + (cfg.strip ? '~exposed' : '~illusory');
    const fx = cfg.strip ? {} : Object.assign({}, defs[id].effects || {}, {illusory});
    defs[nid] = Object.assign({}, defs[id], {id:nid, effects:fx});
    bossDeck[nid] = cfg.deck[id];
  });
  const entIds = cfg.entities.map((e,i)=>{
    const id = 'trench-ent-' + (e.id || i);
    const fx = {armor: e.armor || 0}; if(illusory) fx.illusory = illusory;
    defs[id] = {id, name: e.name || 'Entity', icon: e.icon || '🦑', attack: e.attack || 0, health: e.health || 20, wait: 0, cost: 0, token: true, effects: fx, rarity: 'common'};
    return id;
  });
  const engine = opts.makeSimEngine(defs, rnd, {recordEvents:false, battleMode:'open', suddenDeathCastles:false});
  const sideOf = id=> id===2 ? 'B' : 'A';
  const stats = {};
  const rows = opts.rows.map(r=>{ const pl = engine.newPlayer(1, r.deck, {id:'trench', name: r.name, health: cfg.wallHp, effects:{}}); pl.loopCards = []; return pl; });
  rows.forEach(pl=>{ pl.hq = rows[0].hq; });
  const wall = rows[0].hq;
  const boss = engine.newPlayer(2, bossDeck, {id:'raid-part', name: opts.bossName || 'Boss', health: cfg.castleHp, effects:{}});
  boss.loopCards = [];
  const pair = i=> ({1: rows[i], 2: boss});
  const log = [];
  let roundNotes = [];
  const order = [0, -1, 1, -2, 2, -3, 3];
  entIds.forEach((id, i)=> engine.debugSpawnCard(pair(0), sideOf, 2, id, order[i], stats, null));
  const entityAlive = ()=> engine.allBoardCards(boss).some(c=> c.hp>0 && entIds.includes(c.defId));
  if(cfg.shieldWhileEntities && entIds.length) boss.onHqHit = ()=> entityAlive() ? 0 : undefined;
  rows[0].onHqHit = (amount, att)=>{
    if(!att || att.slot==null) return undefined;
    for(let i=1;i<rows.length;i++){
      const c = engine.allBoardCards(rows[i]).find(x=> x.hp>0 && x.slot===att.slot);
      if(c){ const r = engine.damageCard(c, amount, (defs[att.defId]||{}).dmgType || 'physical', att); roundNotes.push({kind:'roll', row:i, slot:att.slot, dmg:r.dmg, defId:c.defId}); return r.dmg; }
    }
    return undefined;
  };
  [...rows, boss].forEach(pl=> engine.draw(pl, 3, pl===boss?'B':'A', stats, null));
  const cardView = c=> ({uid:c.uid, defId:c.defId, slot:c.slot, hp:Math.max(0,c.hp), maxHp:c.maxHp, atk:c.atk, wait:c.wait, entity: entIds.includes(c.defId)});
  const pending = {};
  const pickColumn = ()=>{
    const occ = new Set(); rows.forEach(pl=> engine.allBoardCards(pl).forEach(c=>{ if(c.hp>0) occ.add(c.slot); }));
    const cols = occ.size ? Array.from(occ) : [-1, 0, 1];
    return cols[Math.floor(rnd()*cols.length)];
  };
  const removeDead = ()=> rows.forEach((pl,i)=> engine.removeDeadCards(pair(i), sideOf, {}, stats, null));
  const T = {cfg, defs, entityIds: entIds, rows, boss, wall, round: 1, over: false, overwhelmed: false, phase: 'play', myRow};
  T.telegraphCols = ()=> cfg.attacks.filter(a=> a.pattern==='column' && T.round % Math.max(1, a.every||1) === 0 && pending[a.id]!=null).map(a=> pending[a.id]);
  T.frontRowHit = ()=> cfg.attacks.some(a=> a.pattern==='frontRow' && T.round % Math.max(1, a.every||1) === 0);
  T.view = (phase)=> ({round: T.round, phase: phase || T.phase, telegraph: T.telegraphCols()[0] != null ? T.telegraphCols()[0] : null, telegraphCols: T.telegraphCols(), frontRowHit: T.frontRowHit(),
    wall:{hp:wall.hp, max:wall.maxHp}, castle:{hp:boss.hq.hp, max:boss.hq.maxHp},
    rows: rows.map(pl=> engine.allBoardCards(pl).filter(c=> c.hp>0).map(cardView)),
    boss: engine.allBoardCards(boss).filter(c=> c.hp>0).map(cardView), notes: roundNotes.slice(),
    hand: myRow>=0 ? rows[myRow].hand.map(h=> ({uid:h.uid, defId:h.defId})) : [], lumber: myRow>=0 ? (rows[myRow].lumber||0) : 0, played: myRow>=0 ? !!rows[myRow].playedThisTurn : false});
  const withWaitDelta = (pl, fn)=>{ const before = new Set(engine.allBoardCards(pl).map(c=> c.uid)); fn(); if(waitDelta) engine.allBoardCards(pl).forEach(c=>{ if(!before.has(c.uid)) c.wait = (c.wait||0) + waitDelta; }); };
  function startTurn(){
    roundNotes = [];
    engine.setSuddenDeath(false);
    [...rows, boss].forEach(pl=>{ pl.playedThisTurn = false; pl.discardUsedThisTurn = false; });
    rows.forEach((pl, i)=>{ if(i===myRow) return; withWaitDelta(pl, ()=> engine.aiTakeTurn(pair(i), sideOf, 1, stats, null)); });
    engine.aiTakeTurn(pair(0), sideOf, 2, stats, null);
    cfg.attacks.forEach(a=>{ if(a.pattern==='column' && T.round % Math.max(1, a.every||1) === 0 && pending[a.id]==null) pending[a.id] = pickColumn(); });
    T.phase = 'play';
  }
  T.myHand = ()=> myRow>=0 ? rows[myRow].hand.slice() : [];
  T.canPlayMine = uid=>{ if(myRow<0) return false; const pl = rows[myRow]; const h = pl.hand.find(x=> x.uid===uid); return !!h && !pl.playedThisTurn && engine.canPlay(pl, h.defId, h.uid); };
  T.myLegalSlots = ()=> myRow>=0 ? engine.legalSlots(rows[myRow]) : [];
  T.playMine = (uid, slot)=>{
    if(!T.canPlayMine(uid)) return false;
    const pl = rows[myRow]; let ok = false;
    withWaitDelta(pl, ()=>{ ok = engine.placeCard(pair(myRow), sideOf, 1, uid, slot, stats, null) !== false; });
    return ok;
  };
  T.discardMine = uid=>{
    if(myRow<0) return false; const pl = rows[myRow];
    if(pl.discardUsedThisTurn) return false;
    const idx = pl.hand.findIndex(x=> x.uid===uid); if(idx<0) return false;
    const [dc] = pl.hand.splice(idx, 1); pl.graveyard.push({defId: dc.defId}); pl.lumber = (pl.lumber||0) + 1; pl.discardUsedThisTurn = true;
    return true;
  };
  T.endTurn = ()=>{
    if(T.over) return [];
    const out = [];
    const round = T.round;
    cfg.attacks.forEach(a0=>{
      const a = a0.trenchDmg != null ? Object.assign({}, a0, {dmg: a0.trenchDmg}) : a0;
      const every = Math.max(1, a.every||1);
      if(round % every !== 0) return;
      if(a.pattern === 'column'){
        const col = pending[a.id] != null ? pending[a.id] : pickColumn();
        let hitAny = false;
        rows.forEach((pl, i)=>{ engine.allBoardCards(pl).forEach(c=>{ if(c.hp>0 && c.slot===col){ engine.damageCardFlat(c, a.dmg||0, 'physical', null); hitAny = true; roundNotes.push({kind:'smack', attack:a.name, row:i, slot:col, dmg:a.dmg, defId:c.defId}); } }); });
        if(!hitAny){ wall.hp = Math.max(0, wall.hp - (a.dmg||0)); roundNotes.push({kind:'smack', attack:a.name, row:-1, slot:col, dmg:a.dmg}); }
        delete pending[a.id];
      } else if(a.pattern === 'frontRow'){
        engine.allBoardCards(rows[0]).forEach(c=>{ if(c.hp>0){ engine.damageCardFlat(c, a.dmg||0, 'physical', null); roundNotes.push({kind:'sweep', attack:a.name, row:0, slot:c.slot, dmg:a.dmg, defId:c.defId}); } });
      }
    });
    removeDead();
    out.push(T.view('specials'));
    if(entIds.length){
      const alive = engine.allBoardCards(boss).filter(c=> c.hp>0 && entIds.includes(c.defId)).length;
      cfg.entities.forEach((e,i)=>{ defs[entIds[i]].effects.armor = (e.armor||0) + (e.aura||0) * Math.max(0, alive-1); });
    }
    const castleBefore = boss.hq.hp, wallBefore = wall.hp;
    engine.resolveCombat(pair(0), sideOf, stats, null, round%2===0 ? 1 : 2);
    removeDead();
    for(let i=1;i<rows.length;i++) engine.resolveCombat(pair(i), sideOf, stats, null, 1, {upkeepIds:[1], attackerIds:[1]});
    roundNotes.push({kind:'round', castleDmg: castleBefore - boss.hq.hp, wallDmg: wallBefore - wall.hp});
    cfg.attacks.forEach(a=>{ if(a.pattern==='column' && (round+1) % Math.max(1, a.every||1) === 0) pending[a.id] = pickColumn(); });
    T.phase = 'combat';
    out.push(T.view('combat'));
    log.push({round, castle: boss.hq.hp, wall: wall.hp});
    if(boss.hq.hp <= 0){ T.overwhelmed = true; T.over = true; }
    else if(wall.hp <= 0 || round >= cfg.rounds){ T.over = true; }
    if(!T.over){
      rows.forEach(pl=> engine.draw(pl, 1, 'A', stats, null));
      engine.draw(boss, 1, 'B', stats, null);
      T.round = round + 1;
      startTurn();
    }
    return out;
  };
  T.result = ()=>{
    const entHp = {}; engine.allBoardCards(boss).forEach(c=>{ if(entIds.includes(c.defId)) entHp[c.defId] = Math.max(0, c.hp); });
    const entityDealt = entIds.reduce((t,id)=> t + (defs[id].health - (entHp[id]!=null ? entHp[id] : 0)), 0);
    const castleDealt = Math.max(0, cfg.castleHp - Math.max(0, boss.hq.hp));
    return {dealt: castleDealt + entityDealt, castleDealt, entityDealt, overwhelmed: T.overwhelmed, wallBroken: wall.hp <= 0, rounds: Math.min(T.round, cfg.rounds), log, entityIds: entIds, defs};
  };
  T.start = ()=>{ T.startSnap = T.view('start'); startTurn(); return T; };
  return T;
}
function runTrench(opts){
  const T = createTrench(Object.assign({}, opts, {myRow: -1})).start();
  const snapshots = [T.startSnap];
  let guard = 0;
  while(!T.over && guard++ < 200) T.endTurn().forEach(s=>{ if(s.phase==='combat') snapshots.push(s); });
  return Object.assign({snapshots}, T.result());
}
const api = {ROW_NAMES, DEFAULTS, trenchConfig, createTrench, runTrench};
if(typeof module !== 'undefined' && module.exports) module.exports = api;
if(root) root.BramblewoodTrench = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
}
__bwLateIn.core=1;
