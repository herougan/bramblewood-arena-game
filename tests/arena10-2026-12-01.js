#!/usr/bin/env node
// 2026-12-01 (package ARENA10): the Arena 10 / 20 rules skeleton (bramblewood-arena10.js) with the real engine and cards: timer per round,
// shop rules (combine, sacrifice, relics, buffs on run copies only), whole 10- and 20-player lobbies to a winner (out after 5 losses,
// placement by elimination), recorded ghosts adopted and bad ones dropped, and a replay from the action log giving the same lobby.
'use strict';
const path = require('path');
const H = require('./lib/harness.js');
const X = require(path.join(H.ROOT, 'bramblewood-arena10.js'));
const defs = H.loadCardDefs();
const characters = {}; require(path.join(H.ROOT, 'canonical', 'characters.json')).forEach(c=> characters[c.id] = c);
const obtain = require(path.join(H.ROOT, 'canonical', 'card-obtain-maps.json')).maps;
const cardPool = Object.keys(obtain).filter(id=> obtain[id] <= 20); // the Maps 0-20 pool
const defsBefore = JSON.stringify(defs);
const failures = [];
const check = (ok, msg)=>{ if(!ok) failures.push(msg); };
const A = X.A10;
const total = c=> Object.values(c||{}).reduce((a, b)=> a + b, 0);

// 1. Timer: 20 s, 40 s to round 10, 35 s from 11, -5 s every 10 rounds, 10 s floor
{
  const want = {1:20, 2:40, 10:40, 11:35, 20:35, 21:30, 31:25, 41:20, 51:15, 60:15, 61:10, 99:10};
  Object.keys(want).forEach(r=> check(X.roundSeconds(+r) === want[r], `round ${r}: ${X.roundSeconds(+r)} s, want ${want[r]}`));
}

// 2. Lobby shape and the shop rules on run copies
{
  const L = X.createLobby(defs, characters, {size:10, seed:11, cardPool});
  check(L.players.length === 10 && L.players[0].kind === 'you' && L.players.slice(1).every(p=> p.kind === 'seed'), 'a 10 lobby is you + 9 seeded ghosts');
  check(new Set(L.players.map(p=> p.name)).size === 10, 'ghost names are unique');
  check(A.FIELDS.includes(L.field), `static field ${L.field}`);
  check(L.players.every(p=> JSON.stringify(p.deck) === JSON.stringify(A.START_DECK) && p.lives === A.LIVES), 'everyone starts with the same deck and 5 lives');
  check(X.createLobby(defs, characters, {size:20, seed:11, cardPool}).players.length === 20, 'a 20 lobby has 20 players');
  const you = L.players[0], o = you.offers;
  check(o.seconds === 20 && o.cards.length === 3 && o.buffs.map(b=> b.kind).join() === 'self,field,card' && o.relics === null, `round 1 offers ${JSON.stringify(o)}`);
  check(o.cards.every(id=> cardPool.includes(id)), 'card offers come from the pool');
  check(X.apply(defs, L, you, {t:'card', i:0}) && !X.apply(defs, L, you, {t:'card', i:1}), 'one card a round');
  check(total(you.deck) === 19, 'the card joined the deck');
  check(!X.apply(defs, L, you, {t:'relic', i:0}), 'no relic outside every 10th round');
  // combine: 3 copies -> one copy a star up, stats from the star rule, patch carried
  you.deck['honey-bee'] = 3; X.apply(defs, L, you, {t:'sac', key:'pond-trout', target:'honey-bee'});
  check(you.patches['honey-bee'] && you.patches['honey-bee'].atk === 1 && you.deck['pond-trout'] === 1, 'sacrifice: one copy gone, the target +1/+1');
  check(!X.apply(defs, L, you, {t:'sac', key:'pond-trout', target:'honey-bee'}), 'one sacrifice a round');
  check(X.apply(defs, L, you, {t:'combine', key:'honey-bee'}), 'combine 3 Honey Bees');
  check(!you.deck['honey-bee'] && you.deck['honey-bee*1'] === 1 && you.patches['honey-bee*1'].atk === 1 && !you.patches['honey-bee'], `combined: ${JSON.stringify(you.deck)}`);
  const s1 = X.starDef(defs, 'honey-bee*1'), bee = defs['honey-bee'];
  check(s1.id === 'honey-bee*1' && s1.attack >= bee.attack + A.STAR_ATK && s1.health >= bee.health + A.STAR_HP, `star stats ${s1.attack}/${s1.health}`);
  check(!X.apply(defs, L, you, {t:'combine', key:'silver-minnow*1'}), 'combine needs 3 copies');
  you.deck['silver-minnow*2'] = 3; check(!X.apply(defs, L, you, {t:'combine', key:'silver-minnow*2'}), `no star past ${A.MAX_STAR}`); delete you.deck['silver-minnow*2'];
  // buffs: self and field go on your bramble copy only
  const self = o.buffs[0]; check(X.apply(defs, L, you, {t:'buff', i:0}) && !X.apply(defs, L, you, {t:'buff', i:1}), 'one buff a round');
  const c0 = X.castleDef(characters, you, 'castle~t'), c1 = X.castleDef(characters, L.players[1], 'castle~u');
  check(self.health ? c0.health === c1.health + self.health : Object.keys(self.fx).every(k=> c0.effects[k] === self.fx[k] && !c1.effects[k]), 'the self buff is on your bramble only (asymmetric)');
  check(characters.castle.health === 30 && !Object.keys(characters.castle.effects||{}).length, 'the real castle is untouched');
  // relics: round 10 offers 3, one taken
  L.round = 10; X.startRound(defs, L);
  check(you.offers.relics && you.offers.relics.length === 3 && you.offers.seconds === 40, 'round 10 offers 3 relics');
  check(X.apply(defs, L, you, {t:'relic', i:1}) && you.relics.length === 1 && !X.apply(defs, L, you, {t:'relic', i:0}), 'one relic, once');
  const rl = A.RELICS.find(r=> r.id === you.relics[0]);
  check(Object.keys(rl.fx).every(k=> (you.castle.fx[k]||0) > 0), `relic ${rl.id} is on your field`);
  // timeout takes the first offer of each open choice
  const p2 = L.players[2]; X.timeoutFill(defs, L, p2);
  check(p2.turn.card && p2.turn.buff && p2.turn.relic && p2.log[10].map(a=> a.t + a.i).join() === 'card0,buff0,relic0', `timeout fill ${JSON.stringify(p2.log)}`);
  // snapshot validation (data from outside)
  const snap = X.snapshotOf(you, 10);
  check(X.validSnapshot(defs, snap), 'own snapshot is valid');
  check(!X.validSnapshot(defs, Object.assign({}, snap, {deck:{'no-such-card':20}})), 'unknown card rejected');
  check(!X.validSnapshot(defs, Object.assign({}, snap, {patches:{'pond-trout':{atk:99, hp:99, add:{}}}})), 'oversized patch rejected');
  check(!X.validSnapshot(defs, Object.assign({}, snap, {round:2, relics:['whetstone']})), 'a relic before round 10 rejected');
}

// 3. A full 10-player lobby to a winner, snapshots recorded each round (the async ghosts of section 4)
const opts10 = {size:10, seed:2026, cardPool};
const recorded = [];
const L10 = (()=>{
  const L = X.createLobby(defs, characters, opts10), you = L.players[0];
  while(!L.over){
    L.players.forEach(p=>{ if(!p.out) X.botShop(defs, L, p); });
    L.players.forEach(p=>{ if(!p.out && p.kind !== 'you') recorded.push(Object.assign(X.snapshotOf(p, L.round), {owner:'rec-' + p.i})); });
    X.endRound(H.Engine, defs, characters, L);
  }
  check(you.log[1] && you.log[1].length >= 3, 'your actions are logged');
  return L;
})();
function lobbyChecks(L, label){
  const places = L.players.map(p=> p.place).sort((a, b)=> a - b);
  check(L.over && JSON.stringify(places) === JSON.stringify(L.players.map((p, i)=> i + 1)), `${label}: places 1..${L.size}, got ${places}`);
  const win = L.players.find(p=> p.place === 1);
  check(win && !win.out && win.lives > 0 && L.round < A.ROUND_CAP, `${label}: one survivor before the round cap (round ${L.round})`);
  L.players.filter(p=> p.out).forEach(p=> check(p.losses === A.LIVES && p.lives === 0, `${label}: ${p.name} out with ${p.losses} losses`));
  const byPlace = L.players.slice().sort((a, b)=> a.place - b.place);
  for(let k = 2; k < byPlace.length; k++) check(byPlace[k].outRound <= byPlace[k - 1].outRound, `${label}: place ${k + 1} went out after place ${k}`);
  L.players.forEach(p=> check(total(p.deck) <= A.DECK_MAX && total(p.deck) + total(p.bench) >= A.DECK_MIN && total(p.bench) <= A.BENCH_MAX, `${label}: ${p.name} deck ${total(p.deck)} bench ${total(p.bench)}`));
  const starred = L.players.filter(p=> Object.keys(Object.assign({}, p.deck, p.bench)).some(k=> /\*\d$/.test(k))).length;
  check(starred > 0, `${label}: nobody combined a card`);
  check(L.round < 10 || L.players.some(p=> p.relics.length), `${label}: no relic taken by round ${L.round}`);
  console.log(`${label}: ${L.round} rounds, ${L.fights.length} fights, field ${L.field}, winner ${win && win.name} (${win && win.wins}-${win && win.losses}), ${starred} players combined`);
}
lobbyChecks(L10, '10 players');

// 4. A 20-player lobby with recorded ghosts (the 10 lobby's 9 others, plus one bad snapshot)
{
  const bad = {owner:'cheater', name:'Cheater', round:1, deck:{'otter-centurion':20}, bench:{}, patches:{'otter-centurion':{atk:50, hp:50, add:{}}}, castle:{health:0, fx:{}}, relics:[]};
  const L = X.createLobby(defs, characters, {size:20, seed:99, cardPool, recorded: recorded.concat([bad])});
  const ghosts = L.players.filter(p=> p.kind === 'ghost');
  check(ghosts.length === 9 && !ghosts.some(p=> p.owner === 'cheater') && L.players.filter(p=> p.kind === 'seed').length === 10, `20 lobby: 9 recorded ghosts + 10 seeded (got ${ghosts.length})`);
  const g = ghosts[0], snap1 = recorded.find(s=> s.owner === g.owner && s.round === 1);
  check(JSON.stringify(g.deck) === JSON.stringify(snap1.deck) && g.turn.adopted, 'a recorded ghost plays its round-1 snapshot');
  while(!L.over){ X.botShop(defs, L, L.players[0]); X.endRound(H.Engine, defs, characters, L); }
  lobbyChecks(L, '20 players');
}

// 5. Replay: the same options and your action log give the same lobby
{
  const R = X.replay(H.Engine, defs, characters, opts10, L10.players[0].log);
  const noTurn = (k, v)=> k === 'turn' ? undefined : v; // turn.bot marks who shopped by the bot policy, the only expected difference
  check(JSON.stringify(R, noTurn) === JSON.stringify(L10, noTurn), 'replay from the action log differs from the played lobby');
  const L = X.createLobby(defs, characters, opts10), you = L.players[0];
  const refused = [{t:'card', i:7}, {t:'relic', i:0}, {t:'combine', key:'otter-centurion'}, {t:'sac', key:'honey-bee', target:'honey-bee'}].filter(a=> X.apply(defs, L, you, a));
  X.timeoutFill(defs, L, you);
  check(!refused.length && JSON.stringify(you.log[1]) === JSON.stringify([{t:'card', i:0}, {t:'buff', i:0}]), `illegal actions are refused, the timeout fills in: ${JSON.stringify(you.log[1])}`);
}

check(JSON.stringify(defs) === defsBefore, 'the real card defs were changed');
check(X.rewardsFor(1, 10).leaves > X.rewardsFor(5, 10).leaves && X.rewardsFor(6, 10).leaves === 0 && X.rewardsFor(10, 20).leaves > 0, 'rewards: the top half is paid, more for a higher place');

if(failures.length){ console.error('FAIL arena10:\n  ' + failures.slice(0, 30).join('\n  ')); process.exit(1); }
console.log('PASS arena10: timer, shop rules, 10 + 20 player lobbies to a winner, recorded ghosts, replay');
