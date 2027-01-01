#!/usr/bin/env node
// 2027-01-01 (package NOTES1, the owner's skill notes of 21:25): bramblewood-engine.js (the NOTES1 block), bramblewood-skillparams.js, canonical/.
//   1 Revenge   2 On Ally Struck + Nurse   3 Nursing: all, Berries   4 Delivery {Berries}   5 a Deadly Injury   6 the CPU   7 the cards, the tables
'use strict';
const path = require('path'), ROOT = path.join(__dirname, '..');
const E = require('../bramblewood-engine.js'), SP = require('../bramblewood-skillparams.js');
let fail = 0, pass = 0; const ok = (c, m)=>{ if(!c){ fail++; console.log('  ✗', m); } else pass++; };
const so = p=> p === 1 ? 'A' : 'B', defs = {}, add = (id, effects, x)=>{ defs[id] = Object.assign({id, name:id, attack:0, health:20, wait:0, cost:0, rarity:'common', effects:effects || {}}, x); };
add('wall'); add('hitter', {}, {attack:5}); add('killer', {}, {attack:30, health:40}); add('armored', {armor:9});
add('rev', {revenge:true}, {attack:4, health:6}); add('revPoison', {revenge:true, poison:3, pierce:true}, {attack:4, health:6}); add('revFaint', {revenge:true}, {health:6});
add('thorny', {thorns:5, counterattack:true}, {attack:30, health:40}); add('revTwin', {revenge:true}, {attack:30, health:6});
add('struck', {triggers:[{on:'onAllyStruck', do:'heal', amount:3}]}); add('struckWait', {triggers:[{on:'onAllyStruck', do:'heal', amount:3}]}, {wait:3}); add('struck1', {triggers:[{on:'onAllyStruck', do:'heal', amount:3, capPerRound:1}]});
add('loopA', {triggers:[{on:'onAllyStruck', do:'damage', who:'ally', sub:'random', amount:1}]}, {health:60});
add('nurse', {nursing:2}); add('group', {nursing:{v:2, who:'all'}}); add('berry', {nursing:{v:1, berries:2}}); add('berryForage', {nursing:{v:1, berries:1}, foraging:3});
add('parcel', {delivery:{v:4, res:'berry'}}); add('parcelWait', {delivery:{v:4, res:'berry'}}, {wait:1});
add('dead', {injured:{v:8, deadly:true}}, {health:8}); add('deadNova', {injured:{v:8, deadly:true}, nova:3}, {health:8, attack:1}); add('deadPlay', {injured:{v:8, deadly:true}, triggers:[{on:'onSpawn', do:'gain', resource:'stone', amount:5}, {on:'onDeath', do:'gain', resource:'lumber', amount:5}]}, {health:8});
add('hurtNotDead', {injured:{v:3, deadly:true}}, {health:8}); add('deadRev', {injured:{v:8, deadly:true}, revenge:true}, {health:8, attack:4}); add('plain', {injured:9}, {health:8});
const mk = (seed, o)=>{ const e = E.makeSimEngine(defs, E.mulberry32(seed || 1), Object.assign({recordEvents:true, battleMode:'open', aiAim:true}, o)), P = {1: e.newPlayer(1, {}), 2: e.newPlayer(2, {})}; [1, 2].forEach(p=>{ P[p].lumber = 50; P[p].hq.hp = P[p].hq.maxHp = 500; }); e.roundStart(P, 1, so, {}, []); return {e, P, r:1}; };
const all = (g, pid)=> g.e.allBoardCards(g.P[pid]).filter(c=> !c.gap), at = (g, pid, slot)=> all(g, pid).find(c=> c.slot === slot);
const put = (g, pid, id, slot, ev)=>{ g.e.debugSpawnCard(g.P, so, pid, id, slot, {}, ev || []); return at(g, pid, slot); };
const play = (g, pid, id, slot, ev)=>{ const uid = 9000 + (g.n = (g.n || 0) + 1); g.P[pid].hand.push({uid, defId:id}); g.P[pid].playedThisTurn = false; g.P[pid].playsThisTurn = 0; g.e.placeCard(g.P, so, pid, uid, slot, {}, ev || [], {freeSlot:true}); return at(g, pid, slot); };
const start = (g, ev)=> g.e.roundStart(g.P, ++g.r, so, {}, ev || []), fight = (g, ev)=> g.e.resolveCombat(g.P, so, {}, ev || [], 1), of = (ev, type, kind)=> ev.filter(x=> x.type === type && (!kind || x.kind === kind));

const turn = (g, ev)=>{ fight(g, ev); start(g, ev); }; // a round: the upkeep runs at the end of the combat

// ---- 1. Revenge
{ const g = mk(), ev = []; put(g, 1, 'rev', 0); const k = put(g, 2, 'killer', 0); k.atk = 30; start(g); fight(g, ev); const r = of(ev, 'revenge');
  ok(!at(g, 1, 0) && r.length === 1 && r[0].dmg === 4 && r[0].targetUid === k.uid && k.hp === 32, '1. it swings (4), dies, and strikes its killer once more (4): ' + k.hp);
  ok(ev.findIndex(x=> x.type === 'revenge') > ev.findIndex(x=> x.type === 'death'), '1. after its death'); }
{ const g = mk(); put(g, 1, 'revPoison', 0); const a = put(g, 2, 'armored', 0); a.hp = a.maxHp = 40; const c = at(g, 1, 0); c.hp = 0; g.e.removeDeadCards(g.P, so, {}, {}, []); ok(a.hp === 36 && a.poison === 3, '1. nobody killed it: the unit facing it; its Pierce and Poison count: ' + a.hp + ' ' + a.poison); }
{ const g = mk(), ev = []; put(g, 1, 'rev', 0); put(g, 2, 'wall', 2); const c = at(g, 1, 0), hq = g.P[2].hq.hp; c.hp = 0; g.e.removeDeadCards(g.P, so, {}, {}, ev); ok(!of(ev, 'revenge').length && g.P[2].hq.hp === hq, '1. nobody facing it: nothing, never the bramble'); }
{ const g = mk(), ev = []; put(g, 1, 'revFaint', 0); put(g, 2, 'wall', 0); at(g, 1, 0).hp = 0; g.e.removeDeadCards(g.P, so, {}, {}, ev); ok(!of(ev, 'revenge').length, '1. 0 Attack: nothing'); }
{ const g = mk(), ev = []; put(g, 1, 'rev', 0); put(g, 1, 'wall', -1); const t = put(g, 2, 'thorny', 0); start(g); const n0 = of(ev, 'thorns').length; fight(g, ev); const i = ev.findIndex(x=> x.type === 'revenge'); ok(i >= 0 && !ev.slice(i).some(x=> x.type === 'thorns' || x.counter), '1. nothing answers it (Thorns, Counterattack)'); void n0; void t; }
{ const g = mk(), ev = []; put(g, 1, 'revTwin', 0); const b = put(g, 2, 'revTwin', 0); at(g, 1, 0).hp = 0; g.e.removeDeadCards(g.P, so, {}, {}, ev); ok(of(ev, 'revenge').length === 1 && !at(g, 2, 0) && b.hp <= 0, '1. two of them: one answers, the other finds nobody left, and it ends'); }
{ const g = mk(); put(g, 1, 'rev', 0); const k = put(g, 2, 'wall', 0), c = at(g, 1, 0); k.hp = 3; c.hp = 0; const st = {}; g.e.removeDeadCards(g.P, so, {}, st, []); ok(!at(g, 2, 0) && Object.keys(st).some(x=> /rev/.test(x) && st[x].kills === 1), '1. what it kills is its kill'); }

// ---- 2. On Ally Struck: Nurse heals the one that was hit
{ const g = mk(), ev = []; put(g, 1, 'wall', 0); put(g, 1, 'struck', 1); const far = put(g, 1, 'wall', -1); far.hp = 5; put(g, 2, 'hitter', 0); start(g); fight(g, ev); const w = at(g, 1, 0);
  ok(w.hp === 18 && far.hp === 5, '2. hit for 5, healed 3; the other hurt ally is left alone: ' + w.hp + ' ' + far.hp); ok(of(ev, 'heal').length === 1 && of(ev, 'heal')[0].cause === 'nurse', '2. one heal event'); }
{ const g = mk(); put(g, 1, 'wall', 0); put(g, 1, 'struck', 1); put(g, 1, 'wall', -1); put(g, 1, 'wall', -2); [0, -1, -2].forEach(s=> put(g, 2, 'hitter', s)); start(g); fight(g); ok([0, -1, -2].map(s=> at(g, 1, s).hp).sort().join() === '15,18,18', '2. at most 2 a round'); start(g); fight(g); ok([0, -1, -2].reduce((t, s)=> t + at(g, 1, s).hp, 0) === 60 - 30 + 12, '2. and 2 again the next round'); }
{ const g = mk(); put(g, 1, 'wall', 0); put(g, 1, 'struck1', 1); put(g, 1, 'wall', -1); [0, -1].forEach(s=> put(g, 2, 'hitter', s)); start(g); fight(g); ok(at(g, 1, 0).hp + at(g, 1, -1).hp === 33, '2. a line may set its own limit'); }
{ const g = mk(); put(g, 1, 'wall', 0); put(g, 1, 'struckWait', 1); put(g, 2, 'hitter', 0); start(g); fight(g); ok(at(g, 1, 0).hp === 15, '2. silent while it waits'); }
{ const g = mk(); put(g, 1, 'struck', 0); put(g, 2, 'hitter', 0); start(g); fight(g); ok(at(g, 1, 0).hp === 15, '2. not when it is hit itself'); }
{ const g = mk(); put(g, 1, 'loopA', 0); put(g, 1, 'loopA', 1); put(g, 1, 'loopA', -1); put(g, 2, 'hitter', 0); start(g); const ev = []; fight(g, ev); ok(of(ev, 'triggerFired').length <= 6, '2. three of them that hit each other still end: ' + of(ev, 'triggerFired').length); }

// ---- 3. Nursing
{ const g = mk(); [0, 1, -1].forEach(s=>{ put(g, 1, 'wall', s).hp = 10; }); const n = put(g, 1, 'group', 2); n.hp = 10; put(g, 1, 'wall', -2); turn(g); ok([0, 1, -1].every(s=> at(g, 1, s).hp === 12) && n.hp === 10 && at(g, 1, -2).hp === 20, '3. all: every hurt ally, never itself'); }
{ const g = mk(); [0, 1].forEach(s=>{ put(g, 1, 'wall', s).hp = 10; }); put(g, 1, 'nurse', 2); turn(g); ok(at(g, 1, 0).hp + at(g, 1, 1).hp === 22, '3. the plain one: one ally'); }
{ const g = mk(), ev = []; const w = put(g, 1, 'wall', 0), n = put(g, 1, 'berry', 1); ok(n.sk2Berries === 2, '3. it arrives with its Berries'); turn(g, ev); ok(n.sk2Berries === 2, '3. nobody hurt: none used'); w.hp = 1; const h = [1, 2, 3].map(()=>{ const x = w.hp; turn(g, ev); return w.hp - x; }); ok(h.join() === '3,3,1' && n.sk2Berries === 0, '3. 1 + 2, 1 + 2, then 1: ' + h); ok(of(ev, 'statusFx', 'n1Berry').length === 2, '3. each Berry is seen'); }
{ const g = mk(); const w = put(g, 1, 'wall', 0), n = put(g, 1, 'berryForage', 1); w.hp = 1; turn(g); ok(n.sk2Berries > 0 && w.hp === 4, '3. Foraging fills its basket, it does not eat it: ' + n.sk2Berries + ' ' + w.hp); }

// ---- 4. Delivery {Berries}
{ const g = mk(), ev = []; const a = put(g, 1, 'wall', 0), b = put(g, 1, 'wall', 1); a.hp = 10; b.hp = 15; play(g, 1, 'parcel', 2, ev); ok(a.hp === 14 && b.hp === 15 && of(ev, 'statusFx', 'n1Parcel').length === 1, '4. the most hurt ally eats them: ' + a.hp); turn(g); ok(a.hp === 14, '4. once'); }
{ const g = mk(); const a = put(g, 1, 'wall', 0), c = play(g, 1, 'parcel', 1); ok(c.sk2Berries === 4, '4. nobody hurt: it holds them'); turn(g); a.hp = 10; turn(g); ok(a.hp === 14 && c.sk2Berries === 0, '4. until someone is'); }
{ const g = mk(); const a = put(g, 1, 'wall', 0); a.hp = 10; play(g, 1, 'parcelWait', 1); ok(a.hp === 10, '4. it waits first'); turn(g); turn(g); ok(a.hp === 14, '4. then delivers'); }

// ---- 5. a Deadly Injury
{ const g = mk(), ev = []; play(g, 1, 'dead', 0, ev); ok(!at(g, 1, 0) && of(ev, 'injury')[0].deadly && of(ev, 'death').length === 1, '5. it dies as it lands'); ok(g.P[1].graveyard.some(x=> x.defId === 'dead'), '5. into the graveyard'); }
{ const g = mk(); [0, 1].forEach(s=> put(g, 2, 'wall', s)); play(g, 1, 'deadNova', 0); ok([0, 1].every(s=> at(g, 2, s).hp === 17), '5. its death skill goes off'); }
{ const g = mk(), L = g.P[1].lumber; play(g, 1, 'deadPlay', 0); ok(!(g.P[1].stone > 0) && g.P[1].lumber === L + 5, '5. its play skills do not, its On Death ones do'); }
{ const g = mk(); ok(play(g, 1, 'hurtNotDead', 0).hp === 5, '5. a smaller one just hurts'); ok(play(g, 1, 'plain', 1).hp === 1, '5. a plain Injury still keeps 1'); ok(put(g, 1, 'dead', 2).hp === 8, '5. a unit that is not played is whole'); }
{ const g = mk(); const w = put(g, 2, 'wall', 0); play(g, 1, 'deadRev', 0); ok(w.hp === 16, '5. with Revenge: it strikes the unit facing it'); }
{ const g = mk(); g.P[1].hand.push({uid:78, defId:'dead'}); ok(g.e.previewPlayStats(g.P, 1, 78).hp === 0, '5. the hand shows 0 Health before it is played'); }

// ---- 6. the CPU: holds a Deadly Injury card with nothing to burst, plays it into a full enemy row; every level
[0, 1, 2].forEach(aiLevel=>{ const cpu = n=>{ const g = mk(5, {aiLevel}); for(let s = 0; s < n; s++){ const w = put(g, 2, 'hitter', s); w.hp = 3; } g.P[1].hand = [{uid:501, defId:'deadNova'}]; g.P[1].deck = []; start(g); g.P[1].hand = g.P[1].hand.filter(h=> h.defId === 'deadNova'); g.e.aiTakeTurn(g.P, so, 1, {}, []); return n ? all(g, 2).filter(c=> c.hp > 0).length : g.P[1].graveyard.filter(x=> x.defId === 'deadNova').length + all(g, 1).length; };
  ok(cpu(3) === 0, '6. level ' + aiLevel + ': into three weak enemies it is played'); });
{ let held = 0; [0, 1, 2].forEach(aiLevel=>{ const g = mk(5, {aiLevel}), ev = []; start(g); g.P[1].hand = [{uid:501, defId:'deadNova'}, {uid:502, defId:'wall'}]; g.P[1].playedThisTurn = false; g.e.aiTakeTurn(g.P, so, 1, {}, ev); if(!of(ev, 'play').some(x=> x.defId === 'deadNova')) held++; }); ok(held === 3, '6. into an empty row it is not: ' + held + ' of 3 levels'); }

// ---- 7. the tables
{ const x = SP.expand({nursing:{v:2, who:'all'}, injured:{v:3, deadly:true}, delivery:{v:4, res:'berry'}}); ok(x.nursing === 2 && x.nursingWho === 'all' && x.injured === 3 && x.injuredDeadly === true && x.deliveryRes === 'berry' && JSON.stringify(SP.fuse(x)) === JSON.stringify({nursing:{v:2, who:'all'}, injured:{v:3, deadly:true}, delivery:{v:4, res:'berry'}}), '7. the parameters fold both ways');
  ok(E.TRIGGER_KEYS.includes('onAllyStruck') && E.skillDeliveryOf('revenge') === 'melee', '7. the trigger and the delivery are listed'); }
void ROOT;
console.log(fail ? `notes1-2027-01-01: ${fail} failed, ${pass} passed` : `notes1-2027-01-01: ${pass} passed`); process.exit(fail ? 1 : 0);
