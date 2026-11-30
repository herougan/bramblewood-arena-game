// ============================================================================
// Bramblewood Arena 10 / 20 (2026-12-01, package ARENA10; design: docs/design/arena10-2026-12-01.md). DOM-free rules skeleton:
// global `BramblewoodArena10` in the page, require()'d by tests/arena10-2026-12-01.js. No UI yet.
// A lobby of 10 or 20: you plus ghosts (snapshots of real runs at the same round, seeded bots top it up). Everyone starts with the
// same deck; each round a shop (a card, a buff to your bramble / your side of the field / one card, a relic every 10 rounds,
// sacrifice, combine), then a fight against one lobby member. Out after 5 losses; placement by elimination order. One static field.
// Fights are the Autobattler's (simulateFight); edits live on run copies ("base~tag", stars "base*N"), never on the real cards.
// Seeded: the lobby seed, the ghosts and your action log replay the same lobby.
// ============================================================================
(function(root){
'use strict';
function req(name, file){ return root && root[name] || (typeof require === 'function' ? require(file) : null); }
const AB = req('BramblewoodAutobattle', './bramblewood-autobattle.js'), G = req('BramblewoodGhosts', './bramblewood-ghosts.js');
function Bud(){ return root && root.BramblewoodBudget || (typeof require === 'function' ? require('./bramblewood-budget.js') : null); }

const A10 = {
  SIZES:[10, 20], LIVES:5, DECK_MAX:20, DECK_MIN:8, BENCH_MAX:6, ROUND_CAP:60, RELIC_EVERY:10, BAND_ROUNDS:20,
  MAX_STAR:2, STAR_ATK:1, STAR_HP:2, STAR_LEVELS:3,
  // 2026-12-01: the Map 0 Otter starter (arena_app.js WINRATE_REF_DECKS.starter, the deck every new player holds), 18 cards.
  START_DECK:{"duck-paddler":2,"pond-trout":2,"meadow-frog":1,"otter-kit":1,"otter-centurion":1,"fleetfootd":1,"honey-bee":3,"silver-minnow":3,"sparrow-chick":3,"rabbit-kit":1},
  START_CASTLE:'castle',
  FIELDS:['rain', 'fog', 'frozen', 'heatwave'], // engine FIELDS ids; one per lobby, static
  CAPS:{startGold:3, enemyWaitBonus:3},
  // Buffs: one of each kind is offered every round. fx are bramble (character) effects the engine already reads, on your side only.
  SELF_BUFFS:[
    {id:'bramble-health', label:'+4 bramble Health', health:4},
    {id:'start-lumber', label:'Start with +1 Lumber', fx:{startGold:1}},
    {id:'bramble-thorns', label:'Bramble Thorns +1', fx:{castleThorns:1}},
  ],
  FIELD_BUFFS:[
    {id:'field-hp', label:'Your units +1 Health', fx:{unitHpBonus:1}},
    {id:'field-regen', label:'Mend a unit 1 a round', fx:{castleRegen:1}},
    {id:'field-flyers', label:'Your Flyers +1 Attack', fx:{flyerAtkBonus:1}},
    {id:'field-bolt', label:'Bramble bolt 1 a round', fx:{castleBolt:1}},
    {id:'field-wait', label:'Enemy units +1 Wait', fx:{enemyWaitBonus:1}},
    {id:'field-first', label:'First unit +1 Attack', fx:{firstUnitAtkBonus:1}},
  ],
  // Relics (every RELIC_EVERY rounds): bigger, permanent field upgrades.
  RELICS:[
    {id:'whetstone', label:'Whetstone: your units +1 Attack', fx:{unitAtkBonus:1}},
    {id:'mossbed', label:'Mossbed: your units +3 Health', fx:{unitHpBonus:3}},
    {id:'ballista', label:'Ballista: bramble bolt 3 a round', fx:{castleBolt:3}},
    {id:'thornwall', label:'Thornwall: Thorns 3, +5 bramble Health', fx:{castleThorns:3}, health:5},
    {id:'tidewall', label:'Tidewall: mend a unit 3 a round', fx:{castleRegen:3}},
    {id:'logjam', label:'Logjam: enemy units +2 Wait', fx:{enemyWaitBonus:2}},
    {id:'clam-beds', label:'Clam beds: +1 Lumber every 4 rounds (then 3, 2)', fx:{castleLumberEvery:4}},
    {id:'watchtower', label:'Watchtower: first unit +3 Attack', fx:{firstUnitAtkBonus:3}},
  ],
};
const FX_KEYS = new Set([].concat(A10.SELF_BUFFS, A10.FIELD_BUFFS, A10.RELICS).flatMap(b=> Object.keys(b.fx||{})));
const hashStr = AB.hashStr;
function mulberry32(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function rngFor(...parts){ return mulberry32(hashStr(parts.join('|'))); }
function pickN(r, arr, n, exclude){ const ex = new Set(exclude||[]), ok = arr.filter(v=> !ex.has(v)), out = [];
  while(out.length < n && ok.length) out.push(ok.splice(Math.floor(r()*ok.length), 1)[0]); return out; }
const clone = o=> JSON.parse(JSON.stringify(o));
const total = c=> Object.values(c||{}).reduce((a,b)=> a + (b|0), 0);

// 20 s on round 1, 40 s on rounds 2-10, 35 s from round 11, 5 s less every 10 rounds, never under 10 s.
function roundSeconds(r){ return r <= 1 ? 20 : r <= 10 ? 40 : Math.max(10, 35 - 5*Math.floor((r - 11)/10)); }

// ---------------- cards: stars and run copies ----------------
function parseKey(key){ const m = /^(.*)\*(\d+)$/.exec(String(key)); return m ? {base:m[1], star:+m[2]} : {base:String(key), star:0}; }
function keyOf(base, star){ return star ? base + '*' + star : base; }
// A combined card: +STAR_ATK / +STAR_HP a star and its own level table STAR_LEVELS levels on per star (BramblewoodBudget level helpers).
function starDef(defs, key){
  const {base, star} = parseKey(key), d = defs[base]; if(!d || !star) return d || null;
  const B = Bud(), L = 1 + A10.STAR_LEVELS*star, lb = B && B.levelBonusAt(d, L, 1);
  return Object.assign({}, d, {id:key, name: d.name + ' ' + '★'.repeat(star), token:false, a10Star:star,
    attack: d.attack == null ? d.attack : d.attack + star*A10.STAR_ATK + (lb ? lb.attack : 0),
    health: d.health == null ? d.health : d.health + star*A10.STAR_HP + (lb ? lb.health : 0),
    effects: B ? B.levelEffectsAt(d, L, d.effects, 1) : Object.assign({}, d.effects)});
}
function keyPower(defs, p, key){ const d = starDef(defs, key); if(!d) return -99; const pt = p.patches[key] || {};
  return G.cardPower(Object.assign({}, d, {attack:(d.attack||0) + (pt.atk||0), health:(d.health||0) + (pt.hp||0), effects:Object.assign({}, d.effects, pt.add)})); }
function heldKeys(p){ return Object.keys(Object.assign({}, p.deck, p.bench)).sort(); }
function copiesOf(p, key){ return (p.deck[key]|0) + (p.bench[key]|0); }
function baseCounts(p){ const out = {}; heldKeys(p).forEach(k=>{ const b = parseKey(k).base; out[b] = (out[b]||0) + copiesOf(p, k); }); return out; }
function removeCopy(p, key){ const from = p.bench[key] > 0 ? p.bench : p.deck; if(!(from[key] > 0)) return false;
  if(!--from[key]) delete from[key]; if(!copiesOf(p, key)) delete p.patches[key]; return true; }
function addCopy(p, key){ if(total(p.deck) < A10.DECK_MAX) p.deck[key] = (p.deck[key]||0) + 1; else if(total(p.bench) < A10.BENCH_MAX) p.bench[key] = (p.bench[key]||0) + 1; else return false; return true; }
function settle(p){ heldKeys(p).forEach(k=>{ while(p.bench[k] > 0 && total(p.deck) < A10.DECK_MAX){ p.bench[k]--; p.deck[k] = (p.deck[k]||0) + 1; } if(p.bench[k] === 0) delete p.bench[k]; }); }
function patchOf(p, key){ return p.patches[key] = p.patches[key] || {atk:0, hp:0, add:{}}; }
function addFx(castle, fx, health){
  castle.health += health || 0;
  Object.keys(fx||{}).forEach(k=>{ const cur = castle.fx[k] || 0;
    castle.fx[k] = k === 'castleLumberEvery' ? (cur ? Math.max(2, cur - 1) : fx[k]) : Math.min(A10.CAPS[k] || Infinity, cur + fx[k]); });
}
function capped(castle, b){ return Object.keys(b.fx||{}).some(k=> A10.CAPS[k] != null && (castle.fx[k]||0) >= A10.CAPS[k]); }
function castleDef(characters, p, id){ const c = characters[A10.START_CASTLE] || {id:A10.START_CASTLE, health:30, effects:{}};
  return Object.assign({}, c, {id, health:(c.health||30) + p.castle.health, effects:Object.assign({}, c.effects, p.castle.fx)}); }

// ---------------- lobby ----------------
function newPlayer(i, kind, seed, owner, name){
  return {i, kind, seed:seed>>>0, owner, name, greed: 0.35 + 0.5*mulberry32(seed ^ 0x5a17)(), lives:A10.LIVES, wins:0, losses:0, draws:0,
    deck:Object.assign({}, A10.START_DECK), bench:{}, patches:{}, castle:{health:0, fx:{}}, relics:[], out:false, outRound:null, place:null,
    lastOpp:null, lastHpFrac:0, offers:null, turn:null, log:{}, recorded:null};
}
// opts: {size 10|20, seed, field (else seeded from A10.FIELDS), cardPool (ids; else every fieldable card), you (default true), name,
// recorded (ghost snapshots from snapshotOf: real runs; grouped by owner, invalid ones dropped)}.
function createLobby(defs, characters, opts){
  opts = opts || {};
  const size = A10.SIZES.includes(opts.size) ? opts.size : 10, seed = (opts.seed >>> 0), r = rngFor(seed, 'lobby');
  const field = A10.FIELDS.includes(opts.field) ? opts.field : A10.FIELDS[Math.floor(r()*A10.FIELDS.length)];
  const cardPool = (opts.cardPool || G.fieldable(defs)).filter(id=> defs[id] && !defs[id].token && !String(id).includes('~'))
    .sort((a, b)=> G.cardPower(defs[a]) - G.cardPower(defs[b]) || (a < b ? -1 : 1));
  const players = [];
  if(opts.you !== false) players.push(newPlayer(0, 'you', hashStr(`a10you:${seed}`), 'you', opts.name || 'You'));
  const byOwner = {};
  (opts.recorded||[]).forEach(s=>{ if(s && s.owner && s.owner !== 'you' && validSnapshot(defs, s)) (byOwner[s.owner] = byOwner[s.owner] || {})[s.round] = s; });
  pickN(r, Object.keys(byOwner).sort(), size - players.length).forEach(owner=>{
    const rounds = byOwner[owner], first = rounds[Object.keys(rounds)[0]];
    const p = newPlayer(players.length, 'ghost', hashStr(`a10g:${seed}:${owner}`), owner, first.name || owner); p.recorded = rounds; players.push(p); });
  const names = new Set(players.map(p=> p.name));
  for(let k = 0; players.length < size; k++){ const s = hashStr(`a10seed:${seed}:${k}`); let name = G.ghostIdentity(s).name;
    for(let j = 1; names.has(name) && j < 50; j++) name = G.ghostIdentity(hashStr(`a10seed:${seed}:${k}:${j}`)).name; // a re-draw keeps names unique
    names.add(name); players.push(newPlayer(players.length, 'seed', s, `a10seed-${k}`, name)); }
  const lobby = {v:1, seed, size, field, round:1, over:false, cardPool, players, fights:[]};
  startRound(defs, lobby);
  return lobby;
}
// The round's offers, fixed when the round starts (so the order you act in never changes them).
function offersFor(defs, lobby, p){
  const r = rngFor(lobby.seed, 'offer', p.seed, lobby.round), ids = lobby.cardPool, n = ids.length;
  const t = Math.min(1, (lobby.round - 1)/A10.BAND_ROUNDS);
  const band = ids.slice(Math.floor(n*(0.05 + 0.45*t)), Math.ceil(n*(0.5 + 0.5*t)));
  const held = baseCounts(p), B = Bud();
  const blocked = band.filter(id=> (held[id]||0) >= G.capOf(defs[id]) || (B && B.deckRankBlock(held, id, defs, [])));
  const cards = pickN(r, band, 3, blocked);
  const self = pickN(r, A10.SELF_BUFFS.filter(b=> !capped(p.castle, b)), 1)[0];
  const fieldB = pickN(r, A10.FIELD_BUFFS.filter(b=> !capped(p.castle, b)), 1)[0];
  const keys = heldKeys(p), key = keys[Math.floor(r()*keys.length)];
  const passive = AB.AB.BOON_PASSIVES[Math.floor(r()*AB.AB.BOON_PASSIVES.length)], d = starDef(defs, key) || {};
  const cardB = r() < 0.5 || (d.effects && d.effects[passive.key] != null) ? {kind:'card', id:'card-stats', key, atk:1, hp:1, label:'+1/+1'}
    : {kind:'card', id:'card-passive', key, add:{[passive.key]: passive.value}, label:'Add ' + passive.label};
  const buffs = [self && Object.assign({kind:'self'}, self), fieldB && Object.assign({kind:'field'}, fieldB), cardB].filter(Boolean);
  const relics = lobby.round % A10.RELIC_EVERY === 0 ? pickN(r, A10.RELICS.map(x=> x.id).filter(id=> !p.relics.includes(id)), 3) : null;
  return {round:lobby.round, seconds:roundSeconds(lobby.round), cards, buffs, relics};
}
function startRound(defs, lobby){
  lobby.players.forEach(p=>{ if(p.out) return;
    const snap = p.recorded && p.recorded[lobby.round];
    if(snap){ ['deck', 'bench', 'patches', 'castle', 'relics'].forEach(k=> p[k] = clone(snap[k] || (k === 'relics' ? [] : {}))); p.offers = null; p.turn = {card:true, buff:true, relic:true, sac:true, adopted:true}; return; }
    p.offers = offersFor(defs, lobby, p);
    p.turn = {card:false, buff:false, relic:!p.offers.relics, sac:false};
  });
}

// ---------------- shop actions (validated against the round's offers; logged for replay) ----------------
// act: {t:'card', i} | {t:'buff', i} | {t:'relic', i} | {t:'sac', key, target} | {t:'combine', key}
function apply(defs, lobby, p, act){
  if(!act || p.out || lobby.over || !p.turn || p.turn.adopted) return false;
  const o = p.offers, tu = p.turn; let ok = false;
  if(act.t === 'card' && !tu.card && o.cards[act.i]){ ok = addCopy(p, o.cards[act.i]); if(ok) tu.card = true; }
  else if(act.t === 'buff' && !tu.buff && o.buffs[act.i]){ const b = o.buffs[act.i];
    if(b.kind === 'card'){ if(copiesOf(p, b.key)){ const pt = patchOf(p, b.key); pt.atk += b.atk||0; pt.hp += b.hp||0; Object.assign(pt.add, b.add||{}); ok = true; } }
    else { addFx(p.castle, b.fx, b.health); ok = true; }
    if(ok) tu.buff = true; }
  else if(act.t === 'relic' && !tu.relic && o.relics && o.relics[act.i]){ const rl = A10.RELICS.find(x=> x.id === o.relics[act.i]);
    addFx(p.castle, rl.fx, rl.health); p.relics.push(rl.id); tu.relic = ok = true; }
  else if(act.t === 'sac' && !tu.sac && act.key !== act.target && copiesOf(p, act.key) && copiesOf(p, act.target) && total(p.deck) + total(p.bench) > A10.DECK_MIN){
    // Sacrifice: one copy leaves the run; the target card (all its copies) gains +1/+1. Once a round.
    removeCopy(p, act.key); const pt = patchOf(p, act.target); pt.atk += 1; pt.hp += 1; tu.sac = ok = true; }
  else if(act.t === 'combine' && copiesOf(p, act.key) >= 3){ const {base, star} = parseKey(act.key);
    // Combine: 3 copies -> 1 copy a star up (the patch carries over). Any number a round.
    if(star < A10.MAX_STAR){ const pt = p.patches[act.key] ? clone(p.patches[act.key]) : null, up = keyOf(base, star + 1);
      for(let k = 0; k < 3; k++) removeCopy(p, act.key);
      addCopy(p, up); if(pt){ const q = patchOf(p, up); q.atk += pt.atk; q.hp += pt.hp; Object.assign(q.add, pt.add); } ok = true; } }
  if(ok){ settle(p); (p.log[lobby.round] = p.log[lobby.round] || []).push(act); }
  return ok;
}
// Timer ran out: every open choice takes its first offer (the card first, so a full deck still takes it to the bench).
function timeoutFill(defs, lobby, p){
  if(!p.turn || p.turn.adopted) return;
  if(!p.turn.card) apply(defs, lobby, p, {t:'card', i:0});
  if(!p.turn.buff) apply(defs, lobby, p, {t:'buff', i:0});
  if(!p.turn.relic) apply(defs, lobby, p, {t:'relic', i:0});
}
// The seeded ghosts' (and the simulations') shop: greedy by p.greed, combines when it can, sacrifices its weakest copy when nearly full.
function botShop(defs, lobby, p){
  if(!p.turn || p.turn.adopted || p.out || p.turn.bot) return;
  p.turn.bot = true; // once a round, so a second call changes nothing
  const r = rngFor(lobby.seed, 'bot', p.seed, lobby.round), o = p.offers;
  const weakest = ()=> heldKeys(p).sort((a, b)=> keyPower(defs, p, a) - keyPower(defs, p, b) || (a < b ? -1 : 1))[0];
  const strongest = ()=> heldKeys(p).sort((a, b)=> keyPower(defs, p, b) - keyPower(defs, p, a) || (a < b ? -1 : 1))[0];
  if(total(p.deck) + total(p.bench) >= A10.DECK_MAX - 1){ const w = weakest(), s = strongest(); if(w !== s) apply(defs, lobby, p, {t:'sac', key:w, target:s}); }
  const best = o.cards.map((id, i)=> i).sort((a, b)=> G.cardPower(defs[o.cards[b]]) - G.cardPower(defs[o.cards[a]]))[0];
  if(o.cards.length) apply(defs, lobby, p, {t:'card', i: r() < p.greed ? best : Math.floor(r()*o.cards.length)});
  for(let k; (k = heldKeys(p).find(x=> copiesOf(p, x) >= 3 && parseKey(x).star < A10.MAX_STAR)); ) if(!apply(defs, lobby, p, {t:'combine', key:k})) break;
  apply(defs, lobby, p, {t:'buff', i: Math.floor(r()*o.buffs.length)});
  if(o.relics) apply(defs, lobby, p, {t:'relic', i: Math.floor(r()*o.relics.length)});
  timeoutFill(defs, lobby, p);
}

// ---------------- pairing, fights, lives, placement ----------------
function pairUp(lobby){
  const alive = lobby.players.filter(p=> !p.out).map(p=> p.i), r = rngFor(lobby.seed, 'pair', lobby.round);
  const order = pickN(r, alive, alive.length), pairs = [], used = new Set();
  order.forEach((a, k)=>{ if(used.has(a)) return; used.add(a);
    const rest = order.slice(k + 1).filter(b=> !used.has(b)); if(!rest.length) return;
    const j = rest.findIndex(x=> x !== lobby.players[a].lastOpp), b = rest[Math.max(0, j)]; used.add(b); pairs.push([a, b]); });
  const odd = order.find(a=> !pairs.some(pr=> pr.includes(a)));
  if(odd != null){ // the odd one out meets the ghost of the latest player out (else a copy of a random other player)
    const gone = lobby.players.filter(p=> p.out).sort((x, y)=> y.outRound - x.outRound || x.place - y.place)[0];
    const others = alive.filter(x=> x !== odd);
    pairs.push([odd, gone ? gone.i : others[Math.floor(r()*others.length)], 'bye']); }
  return pairs;
}
function fight(Engine, defs, characters, lobby, a, b, seed){
  const fdefs = Object.assign({}, defs);
  [a, b].forEach(p=> heldKeys(p).forEach(k=>{ if(parseKey(k).star) fdefs[k] = starDef(defs, k); }));
  const chars = Object.assign({}, characters, {'castle~a10a': castleDef(characters, a, 'castle~a10a'), 'castle~a10b': castleDef(characters, b, 'castle~a10b')});
  const side = (p, c)=> ({castle:c, deck:p.deck, patches:p.patches, fights:0});
  return AB.simulateFight(Engine, fdefs, chars, side(a, 'castle~a10a'), side(b, 'castle~a10b'), seed, {field:lobby.field, recordEvents:false});
}
// Closes the shops (ghost snapshots, bots, your timeout), fights every pair, takes lives, places who is out, starts the next round.
function endRound(Engine, defs, characters, lobby){
  if(lobby.over) return lobby;
  lobby.players.forEach(p=>{ if(p.out) return; if(p.kind === 'you') timeoutFill(defs, lobby, p); else botShop(defs, lobby, p); });
  const P = lobby.players, alive = P.filter(p=> !p.out);
  pairUp(lobby).forEach(([ia, ib, bye])=>{
    const a = P[ia], b = P[ib], res = fight(Engine, defs, characters, lobby, a, b, hashStr(`a10f:${lobby.seed}:${lobby.round}:${ia}:${ib}`));
    lobby.fights.push({round:lobby.round, a:ia, b:ib, bye:!!bye || undefined, winner: res.winner === 1 ? ia : res.winner === 2 ? ib : null, hp:res.hp, rounds:res.rounds});
    [[a, 1], [b, 2]].forEach(([p, s])=>{ if(s === 2 && bye) return;
      p.lastOpp = s === 1 ? ib : ia; p.lastHpFrac = res.hp[s - 1] / Math.max(1, res.maxHp[s - 1]);
      if(res.winner === s) p.wins++; else if(res.winner === 0) p.draws++; else { p.losses++; p.lives--; } });
  });
  const gone = alive.filter(p=> p.lives <= 0).sort((x, y)=> y.lastHpFrac - x.lastHpFrac || x.i - y.i);
  const left = alive.length - gone.length;
  gone.forEach((p, k)=>{ p.out = true; p.outRound = lobby.round; p.place = Math.max(1, left) + k + (left ? 1 : 0); });
  if(left <= 1){ alive.filter(p=> !p.out).forEach(p=> p.place = 1); lobby.over = true; }
  else if(++lobby.round > A10.ROUND_CAP){ // hard stop: the survivors by lives, then wins
    alive.filter(p=> !p.out).sort((x, y)=> y.lives - x.lives || y.wins - x.wins || x.i - y.i).forEach((p, k)=> p.place = k + 1);
    lobby.round = A10.ROUND_CAP; lobby.over = true; }
  if(!lobby.over) startRound(defs, lobby);
  return lobby;
}
function placements(lobby){ return lobby.players.slice().sort((a, b)=> (a.place||99) - (b.place||99)).map(p=> ({place:p.place, i:p.i, kind:p.kind, name:p.name, outRound:p.outRound, wins:p.wins, losses:p.losses})); }
// Placeholder pay (decision ARENA10-3): the top half is paid, more the higher you place; 1st doubles its Leaves.
function rewardsFor(place, size){ const share = (size - place)/Math.max(1, size - 1), paid = place <= size/2;
  return {leaves: paid ? Math.round((10 + 50*share) * (place === 1 ? 2 : 1)) : 0, dust: paid ? Math.round(1 + 4*share) : 0}; }

// ---------------- async: snapshots, validation, whole lobbies, replay ----------------
function snapshotOf(p, round){ return {owner:p.owner, name:p.name, round, deck:clone(p.deck), bench:clone(p.bench), patches:clone(p.patches), castle:clone(p.castle), relics:p.relics.slice()}; }
// A recorded snapshot comes from outside: every part is checked against what `round` rounds of shops could give.
function validSnapshot(defs, s){
  const r = Number(s && s.round); if(!(r >= 1 && r <= A10.ROUND_CAP) || !s.deck || !s.castle || !s.castle.fx) return false;
  const keysOk = c=> Object.keys(c||{}).every(k=>{ const {base, star} = parseKey(k); return defs[base] && star <= A10.MAX_STAR && Number.isInteger(c[k]) && c[k] > 0; });
  if(!keysOk(s.deck) || !keysOk(s.bench) || total(s.deck) > A10.DECK_MAX || total(s.deck) + total(s.bench) < A10.DECK_MIN || total(s.bench) > A10.BENCH_MAX) return false;
  const held = Object.assign({}, s.deck, s.bench), passives = new Set(AB.AB.BOON_PASSIVES.map(x=> x.key)); let pts = 0, adds = 0;
  for(const k of Object.keys(s.patches||{})){ const pt = s.patches[k]; if(!held[k] || !pt) return false; pts += (+pt.atk||0) + (+pt.hp||0);
    const ad = Object.keys(pt.add||{}); if(ad.some(x=> !passives.has(x))) return false; adds += ad.length; }
  const relics = s.relics || [], relicCap = Math.floor(r/A10.RELIC_EVERY);
  if(pts > 4*r || adds > r || relics.length > relicCap || relics.some(id=> !A10.RELICS.some(x=> x.id === id))) return false;
  if(!(s.castle.health >= 0 && s.castle.health <= 4*r + 5*relicCap)) return false;
  return Object.keys(s.castle.fx).every(k=> FX_KEYS.has(k) && s.castle.fx[k] >= 0 && s.castle.fx[k] <= (A10.CAPS[k] || r + 3*relicCap + 4));
}
// A whole lobby: youPolicy(lobby, you) acts for you each round (none: you time out every round).
function runLobby(Engine, defs, characters, opts, youPolicy){
  const lobby = createLobby(defs, characters, opts), you = lobby.players.find(p=> p.kind === 'you');
  while(!lobby.over){ if(you && !you.out && youPolicy) youPolicy(lobby, you); endRound(Engine, defs, characters, lobby); }
  return lobby;
}
// Replay a lobby from its options and your action log ({round: [act...]}, as p.log): the server's check of a claimed result.
function replay(Engine, defs, characters, opts, log){
  return runLobby(Engine, defs, characters, opts, (lobby, you)=> (log[lobby.round]||[]).forEach(act=> apply(defs, lobby, you, act)));
}

const api = {A10, roundSeconds, parseKey, keyOf, starDef, createLobby, offersFor, startRound, apply, timeoutFill, botShop, pairUp, endRound,
  placements, rewardsFor, snapshotOf, validSnapshot, runLobby, replay, castleDef};
if(typeof module !== 'undefined' && module.exports) module.exports = api;
if(root) root.BramblewoodArena10 = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
