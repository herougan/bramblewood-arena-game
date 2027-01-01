#!/usr/bin/env node
// 2027-01-01 (package ZONES1 + INJURY1, owner 03:41; docs/design/zones1-2027-01-01.md): bramblewood-engine.js, bramblewood-skillparams.js, arena_app.js.
//   1 Injury: a hit on play, from the hand only   2 the three lifetimes, for any kind   3 every zone   4 Teleport   5 Curse   6 Bounty   7 Disarm
//   8 the CPU   9 a saved fight, a replay   10 the zone skills in the tables and the app
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const E = require('../bramblewood-engine.js'), SP = require('../bramblewood-skillparams.js');
let fail = 0, pass = 0; const ok = (c, m)=>{ if(!c){ fail++; console.log('  ✗', m); } else pass++; };
const so = p=> p === 1 ? 'A' : 'B', U = (id, effects, x)=> Object.assign({id, name:id, attack:3, health:20, wait:0, cost:0, rarity:'common', effects:effects || {}}, x), Z = {attack:0};
const defs = {}; const add = (id, e, x)=>{ defs[id] = U(id, e, x); };
add('unit'); add('wall', {}, {attack:0, health:60}); add('big', {}, {attack:40, health:40}); add('small', {}, {health:2, attack:0}); add('flyer', {flying:true}); add('tide', {tide:true}); add('one', {}, {attack:1});
add('hurt', {injured:4}); add('hurtArm', {injured:4, armor:9, shield:3}); add('frail', {injured:9}, {health:3}); add('rage', {injured:11, rage:true}); add('low', {injured:12, triggers:[{on:'onLow', at:50, do:'buff', who:'self', amount:5}]});
add('spawner', {triggers:[{on:'onSpawn', do:'spawnCard', defId:'hurt', count:1}]}); add('muster', {triggers:[{on:'onSpawn', do:'muster'}]});
add('zap', {electricity:1, chainLightning:true}, {dmgType:'shock'}); add('diurnal', {diurnal:2, diurnalHp:3}); add('noct', {nocturnal:2, nocturnalHp:3}); add('rain', {rainrunner:2}); add('arch', {arrow:2}, Z);
add('regen', {}, {health:20}); add('venom', {poison:3}, Z); add('amb', {ambush:4}, {attack:0, health:60}); add('anchor', {anchor:true}, Z);
Object.keys(E.makeSimEngine({}, ()=> 0, {}).ZONE_SKILLS).forEach(k=>{ add(k, {[k]: true}, Z); add(k + 'Once', {[k]: {v:2, life:'once'}}, Z); add(k + 'Fight', {[k]: {life:'fight'}}, Z); });
add('sweeper', {defuse:2}, Z); add('sweeper1', {defuse:true}, Z);
const mk = (seed, o)=>{ const e = E.makeSimEngine(defs, E.mulberry32(seed || 1), Object.assign({recordEvents:true, battleMode:'open', aiAim:true}, o)), P = {1: e.newPlayer(1, {}), 2: e.newPlayer(2, {})}; [1, 2].forEach(p=>{ P[p].lumber = 50; P[p].hq.hp = P[p].hq.maxHp = 500; }); return {e, P, r:0}; };
const put = (g, pid, id, slot, ev)=>{ const s = new Set(g.e.allBoardCards(g.P[pid]).map(c=> c.uid)); if(g.e.legalSlots(g.P[pid]).includes(slot)) g.e.debugSpawnCard(g.P, so, pid, id, slot, {}, ev || []); else { const c = g.e.makeBoardCard(id); c.slot = slot; g.P[pid].row[slot < 0 ? 'left' : slot ? 'right' : 'center'].push(c); g.e.syncSlots(g.P[pid]); g.e.floorScan(g.P, so, {}, ev || []); } /* away from its own units */ return g.e.allBoardCards(g.P[pid]).find(c=> !s.has(c.uid)); };
const play = (g, pid, id, slot, ev)=>{ const uid = 9000 + g.P[pid].hand.length + Math.floor(g.P[pid].cardsPlayedEver || 0) * 10 + pid * 1000, s = new Set(g.e.allBoardCards(g.P[pid]).map(c=> c.uid)); g.P[pid].hand.push({uid, defId:id}); g.P[pid].playedThisTurn = false; g.P[pid].playsThisTurn = 0; g.e.placeCard(g.P, so, pid, uid, slot, {}, ev || [], {freeSlot:true}); return g.e.allBoardCards(g.P[pid]).find(c=> !s.has(c.uid)); };
const lay = (g, pid, slot, kind, n, o)=> g.e.layTile(pid, slot, kind, n, null, so, [], Object.assign({by:pid === 1 ? 2 : 1, rounds:null}, o));
const start = (g, ev)=>{ g.e.roundStart(g.P, ++g.r, so, {}, ev || []); }, fight = (g, ev)=> g.e.resolveCombat(g.P, so, {}, ev || [], 1);
const mv = (g, pid, c, slot)=>{ const r = g.P[pid].row; ['left', 'center', 'right'].forEach(k=>{ r[k] = r[k].filter(x=> x !== c); }); c.slot = slot; r[slot < 0 ? 'left' : slot ? 'right' : 'center'].push(c); g.e.floorScan(g.P, so, {}, []); };
const at = (g, pid, slot)=> g.e.floorAt(pid, slot), seeds = (n, f)=>{ let k = 0; for(let s = 1; s <= n; s++) if(f(s)) k++; return k; };

// ---- 1. Injury
{ const g = mk(), ev = [], c = play(g, 1, 'hurt', 0, ev), x = ev.find(y=> y.type === 'injury');
  ok(c.hp === 16 && c.maxHp === 20 && x && x.dmg === 4 && x.hp === 16 && x.uid === c.uid && c._dmgAmt === 4, '1. played, it takes 4; one event with the number; it counts as damage taken');
  ok(ev.findIndex(y=> y.type === 'injury') > ev.findIndex(y=> y.type === 'play'), '1. after it lands');
  ok(play(mk(), 1, 'hurtArm', 0).hp === 16, '1. Armor and a Shield do not stop it'); ok(play(mk(), 1, 'frail', 0).hp === 1, '1. it never kills its own card');
  const r = play(mk(), 1, 'rage', 0); ok(r.hp === 9 && g.e.isRaging(r), '1. Rage answers it');
  ok(play(mk(), 1, 'low', 0).atk === 8, '1. At Half Health answers it');
  ok(put(mk(), 1, 'hurt', 0).hp === 20 && g.e.makeBoardCard('hurt').hp === 20, '1. a unit that is not played is whole'); }
{ const g = mk(); play(g, 1, 'spawner', 0); ok(g.e.allBoardCards(g.P[1]).find(c=> c.defId === 'hurt').hp === 20, '1. a spawned one is whole');
  const m = mk(); m.P[1].hand.push({uid:77, defId:'hurt'}); play(m, 1, 'muster', 0); ok(m.e.allBoardCards(m.P[1]).find(c=> c.defId === 'hurt').hp === 20, '1. a mustered one is whole');
  const p = mk(); p.P[1].hand.push({uid:78, defId:'hurt'}); ok(p.e.previewPlayStats(p.P, 1, 78).hp === 16, '1. the hand shows the Health it will have'); }

// ---- 2. lifetimes: once / rounds / the whole fight, for any kind
{ const g = mk(); lay(g, 1, 0, 'poison', 1, {rounds:undefined}); lay(g, 1, 1, 'poison', 1, {rounds:2}); lay(g, 1, 2, 'poison', 1, {rounds:'fight'}); lay(g, 1, 3, 'poison', 1, {rounds:'once'}); lay(g, 1, 4, 'trap', 5, {rounds:undefined}); lay(g, 1, 5, 'trap', 5);
  ok(at(g, 1, 0).rounds === 3 && !at(g, 1, 0).once && at(g, 1, 1).rounds === 2 && at(g, 1, 2).rounds === null && !at(g, 1, 2).once && at(g, 1, 3).once && at(g, 1, 4).once, '2. three rounds by default, N, the whole fight, once; a Trap is once by default');
  ok(!at(g, 1, 5).once, '2. a Trap for the whole fight is not spent'); put(g, 1, 'wall', 5); const w = put(g, 1, 'wall', 0); void w; ok(at(g, 1, 5) && g.e.allBoardCards(g.P[1]).find(c=> c.slot === 5).hp === 55, '2. it strikes and stays');
  start(g); start(g); ok(!at(g, 1, 1) && at(g, 1, 0), '2. two rounds are over after two'); start(g); start(g); ok(!at(g, 1, 0) && at(g, 1, 2) && at(g, 1, 3), '2. three after three; the lasting and the untouched one-time tile stay');
  const ev = [], c = put(g, 1, 'unit', 3, ev); ok(c.poison === 1 && !at(g, 1, 3) && ev.some(x=> x.type === 'floorEnd' && x.why === 'spent'), '2. a one-time tile is spent by the first unit it acts on'); }
{ const g = mk(); lay(g, 1, 0, 'poison', 1, {rounds:'once'}); put(g, 1, 'flyer', 0); ok(at(g, 1, 0), '2. a flyer above it does not spend it');
  const h = mk(); lay(h, 1, 0, 'healing', 2, {rounds:'once'}); const c = put(h, 1, 'unit', 0); start(h); ok(at(h, 1, 0), '2. a healing tile waits for a wound'); c.hp = 5; start(h); ok(c.hp === 7 && !at(h, 1, 0), '2. then heals once');
  const a = mk(); lay(a, 1, 0, 'armoured', 2, {rounds:'once'}); const u = put(a, 1, 'unit', 0); put(a, 1, 'unit', 1); ok(at(a, 1, 0), '2. a one-time zone you stand on serves one unit'); u.hp = 0; a.e.removeDeadCards(a.P, so, {}, {}, []); const u2 = put(a, 1, 'unit', 0);
  ok(!at(a, 1, 0) && !(defs[u2.defId].effects.armor > 0), '2. and goes when that unit does');
  const m = mk(); lay(m, 1, 0, 'poison', 1, {rounds:'once'}); lay(m, 1, 0, 'poison', 2, {rounds:2}); ok(!at(m, 1, 0).once && at(m, 1, 0).rounds === 2 && at(m, 1, 0).n === 2, '2. the same kind laid again keeps the longer life and the higher number'); lay(m, 1, 0, 'poison', 1, {rounds:'once'}); ok(!at(m, 1, 0).once && at(m, 1, 0).rounds === 2, '2. in either order');
  const w = mk(); lay(w, 1, 0, 'armoured', 1, {rounds:'once'}); ok(!Object.keys(w.e.getHazards()).length, '2. only the Trap kinds are hazards to the board'); }

// ---- 3. each zone
const eff = (g, c)=> (defs[c.defId] || {}).effects || {};
{ const g = mk(); lay(g, 1, 0, 'healing', 3); const c = put(g, 1, 'unit', 0); c.hp = 10; const ev = []; start(g, ev); ok(c.hp === 13 && ev.some(x=> x.type === 'floorTick' && x.heal === 3), '3. Healing 3');
  const h = mk(); lay(h, 1, 0, 'cleansing', 1); const d = put(h, 1, 'unit', 0); d.poison = 4; d.blind = 2; start(h); ok(d.blind === 0 && d.poison === 4, '3. Cleansing takes one whole status'); start(h); ok(!d.poison, '3. the next round the next one'); }
{ const g = mk(); lay(g, 1, 0, 'armoured', 2); const c = put(g, 1, 'wall', 0); put(g, 2, 'unit', 0); fight(g); ok(c.hp === 59, '3. Armor zone 2: a swing of 3 does 1'); ok(eff(g, c).armor === 2, '3. the face shows the Armor');
  mv(g, 1, c, 1); ok(!eff(g, c).armor, '3. off the tile it is gone');
  const s = mk(); lay(s, 1, 0, 'sharpening', 2); put(s, 1, 'unit', 0); const t = put(s, 2, 'wall', 0); fight(s); ok(t.hp === 55, '3. Sharpening 2: 3 becomes 5');
  const w = mk(); lay(w, 1, 0, 'weak', 9); put(w, 1, 'unit', 0); const v = put(w, 2, 'wall', 0); fight(w); ok(v.hp === 59, '3. Weak 9: never below 1');
  const f = mk(); lay(f, 1, 0, 'fragile', 2); const x = put(f, 1, 'wall', 0); put(f, 2, 'unit', 0); x.poison = 1; fight(f); ok(x.hp === 60 - 5 - 1, '3. Fragile 2: a hit does 2 more, a Poison tick does not');
  const y = mk(); lay(y, 1, 0, 'fragile', 2); const z = put(y, 1, 'wall', 0); put(y, 2, 'arch', 0); fight(y); ok(z.hp === 56, '3. a shot too'); }
{ const g = mk(); [['spikes', 'bleed'], ['putrid', 'stench'], ['web', 'webbed'], ['powder', 'stunned']].forEach(([k, st], i)=>{ lay(g, 1, i, k, 1); const c = put(g, 1, 'wall', i); ok(c[st] > 0, `3. ${k}: ${st} on entering`); });
  lay(g, 1, 4, 'acidSlime', 1); defs.arm = U('arm', {armor:2}); const a = put(g, 1, 'arm', 4); ok(a.armorLoss === 1, '3. Acid Slime takes 1 Armor on entering'); start(g); ok(a.armorLoss === 2, '3. and each round');
  const web = g.e.allBoardCards(g.P[1]).find(c=> c.slot === 2), pw = g.e.allBoardCards(g.P[1]).find(c=> c.slot === 3); fight(g); ok(!pw.stunned, '3. Powder: one round'); start(g); ok(web.webbed && !pw.stunned, '3. the Web holds each round, Powder only on entering');
  ['spikes', 'web'].forEach(k=>{ const h = mk(); lay(h, 1, 0, k, 1); const c = put(h, 1, 'flyer', 0); ok(!c.bleed && !c.webbed, `3. a flyer is above ${k}`); }); }
{ const g = mk(); lay(g, 1, 0, 'power', 2); const c = put(g, 1, 'zap', 0); ok(eff(g, c).electricity === 3 && eff(g, c).chainLightning === 4 && !eff(g, c).lightning, '3. Power 2: each electrical skill it has is 2 higher'); const p = mk(); lay(p, 1, 0, 'power', 2); ok(put(p, 1, 'unit', 0).defId === 'unit', '3. nothing electrical, nothing');
  const s = (kind, id)=>{ const h = mk(1, {rules:{phase:'off'}}); lay(h, 1, 0, kind, 1); const a = put(h, 1, id, 0), b = put(h, 1, id, 1); return [a.phaseAtk || 0, a.maxHp, b.phaseAtk || 0]; };
  ok(String(s('sun', 'diurnal')) === '2,23,0' && String(s('shade', 'noct')) === '2,23,0' && String(s('sun', 'noct')) === '0,20,0', '3. Sun is day, Shade is night, for the unit on it alone');
  ok(String(s('puddle', 'rain')) === '2,22,0', '3. a Puddle is rain'); const h = mk(); lay(h, 1, 0, 'puddle', 1); ok(put(h, 1, 'unit', 0).water === 1, '3. and wets'); }
{ const hits = (kind, att, n)=> seeds(120, s=>{ const g = mk(s); if(kind) lay(g, 2, 0, kind, 1); put(g, 1, att, 0); const t = put(g, 2, 'wall', 0); fight(g); return t.hp < 60; });
  const sw = hits('mist', 'unit'), sh = hits('mist', 'arch'), fl = hits('mist', 'flyer'); ok(sw > 65 && sw < 95 && sh > 65 && sh < 95, `3. Mist: swings and shots at it miss about 1 in 3 (${sw}, ${sh} of 120 land)`); ok(fl === 120 && hits(null, 'unit') === 120, '3. a flyer sees over it; without it none miss');
  const g = mk(5); lay(g, 1, 0, 'mist', 1); put(g, 1, 'unit', 0); ok(seeds(60, s=>{ const h = mk(s); lay(h, 1, 0, 'mist', 1); put(h, 1, 'unit', 0); const t = put(h, 2, 'wall', 0); fight(h); return t.hp < 60; }) === 60, '3. the unit in the Mist swings as ever'); }

// ---- 4. Teleport
{ const tp = (a, b, o)=>{ const g = mk(); if(!lay(g, 1, -1, 'teleport', 1, Object.assign({pair:1}, o))) throw new Error('not laid'); const x = a && put(g, 1, a, -1), y = b && put(g, 1, b, 1), ev = []; put(g, 2, 'wall', 5); fight(g, ev); return {g, x, y, ev, t: ev.filter(z=> z.type === 'teleport')}; };
  { const r = tp('wall'); ok(r.x.slot === 1 && r.t.length === 1 && r.t[0].moves.length === 1, '4. one unit goes over'); fight(r.g); ok(r.x.slot === -1, '4. and back the next round'); }
  { const r = tp('wall', 'unit'); ok(r.x.slot === 1 && r.y.slot === -1 && r.t[0].moves.length === 2, '4. two swap'); }
  { const r = tp('anchor', 'unit'); ok(r.x.slot === -1 && r.y.slot === 1 && !r.t.length, '4. one that cannot be moved holds both'); }
  { const g = mk(); lay(g, 1, -1, 'teleport', 1, {pair:1}); const x = put(g, 1, 'wall', -1); x.webbed = 3; fight(g); ok(x.slot === -1, '4. Webbed stays'); x.webbed = 0; x.bound = 3; fight(g); ok(x.slot === -1, '4. Bound stays'); }
  { const r = tp('wall', null, {rounds:'once'}); ok(r.x.slot === 1 && !at(r.g, 1, 1) && !at(r.g, 1, -1), '4. a one-time pair is spent by one jump, both ends'); }
  { const g = mk(); lay(g, 1, -1, 'teleport', 1, {pair:1}); const x = put(g, 1, 'wall', -1), ev = []; put(g, 2, 'amb', 1); fight(g, ev); ok(ev.some(z=> z.type === 'ambush') && x.hp < 60, '4. Ambush answers the unit that comes through'); }
  { const g = mk(); ok(!g.e.layTile(1, 0, 'teleport', 1, null, so, [], {by:1}), '4. no other end, no tile'); lay(g, 1, -1, 'teleport', 1, {pair:1}); lay(g, 1, 1, 'mud', 1); ok(at(g, 1, 1).kind === 'mud' && !at(g, 1, -1), '4. laid over at one end, the other goes too');
    lay(g, 1, 0, 'teleport', 1, {pair:2}); lay(g, 1, 2, 'teleport', 1, {pair:0}); ok(at(g, 1, 0).pair === '1:s2' && at(g, 1, 2).pair === '1:s0', '4. the same pair laid again stands'); }
  { const g = mk(), c = put(g, 1, 'zoneTeleport', 0); void c; const o = Object.keys(g.e.getFloors()); ok(o.length === 2 && at(g, 1, 0) && Math.abs(Number(at(g, 1, 0).pair.split(':s')[1])) === 2, '4. the skill lays the other end two columns off'); } }

// ---- 5. Curse
{ const g = mk(); lay(g, 1, 0, 'curse', 2); const c = put(g, 1, 'unit', 0), t = put(g, 2, 'wall', 0); start(g); ok(c.curse === 2, '5. +2 each round'); fight(g); ok(t.hp === 55, '5. it deals 2 more'); start(g); ok(c.curse === 4, '5. and it adds up'); mv(g, 1, c, 3); start(g); ok(c.curse === 4, '5. it stays on the unit that steps off');
  const h = mk(), a = put(h, 1, 'wall', 0); put(h, 2, 'unit', 0); a.curse = 3; fight(h); ok(a.hp === 54, '5. it takes 3 more'); const q = mk(), b = put(q, 1, 'unit', 0); b.curse = 3; const hp = q.P[2].hq.hp; fight(q); ok(hp - q.P[2].hq.hp === 6, '5. at the bramble too'); }
{ const g = mk(), a = put(g, 1, 'small', 0), b = put(g, 1, 'small', 1), c = put(g, 2, 'small', 1), d = put(g, 2, 'wall', 2), k = put(g, 2, 'big', 0); void k; a.curse = 2; b.curse = 5; const ev = []; fight(g, ev);
  const bs = ev.filter(x=> x.type === 'curseBurst'); ok(bs.length === 2 && bs[0].uid === a.uid && bs[0].n === 2 && bs[1].uid === b.uid, '5. a cursed death strikes every other unit; the cursed one it kills goes next'); ok(bs[0].hits.some(x=> x.uid === c.uid) && bs[0].hits.some(x=> x.uid === b.uid) && d.hp === 60 - 7, '5. both sides');
  ok(!g.e.allBoardCards(g.P[1]).length && ev.filter(x=> x.type === 'death').length === 3, '5. the chain ends: each dies once'); }

// ---- 6. Bounty
{ const go = (f, gold)=>{ const g = mk(); if(gold) g.P[1].deck = ['trader']; lay(g, 2, 0, 'bounty', 3); const t = put(g, 2, 'small', 0), ev = []; [1, 2].forEach(p=>{ g.P[p].lumber = 0; }); f(g, t, ev); return [gold ? g.P[1].gold : g.P[1].lumber, gold ? g.P[2].gold : g.P[2].lumber, ev.filter(x=> gold ? x.type === 'gold' && x.why === 'bounty' : x.type === 'bounty' && x.zone).length].join(); };
  add('trader', {barter:true}); ok(go((g, t, ev)=>{ put(g, 1, 'unit', 0); fight(g, ev); }, true) === '3,0,1', '6. Gold for a side with Barter (ZONES2)');
  ok(go((g, t, ev)=>{ put(g, 1, 'unit', 0); fight(g, ev); }) === '3,0,1', '6. a swing that kills there pays the killer\'s side 3 Lumber'); ok(go((g, t, ev)=>{ put(g, 1, 'arch', 0); fight(g, ev); }) === '3,0,1', '6. a shot too');
  ok(go((g, t, ev)=>{ t.poison = 9; fight(g, ev); }) === '0,0,0', '6. Poison pays nobody'); ok(go((g, t, ev)=>{ const m = put(g, 2, 'small', 1); m.curse = 9; m.hp = 0; g.e.removeDeadCards(g.P, so, {}, {}, ev); }) === '0,0,0', '6. nor does its own side');
  ok(go((g, t, ev)=>{ start(g); const m = put(g, 1, 'small', 1); m.curse = 9; m.hp = 0; g.e.removeDeadCards(g.P, so, {}, {}, ev); }) === '3,0,1', '6. a cursed enemy\'s last blow does');
  ok(go((g, t, ev)=>{ mv(g, 2, t, 2); put(g, 1, 'unit', 2); fight(g, ev); }) === '0,0,0', '6. only for a kill on the tile'); }

// ---- 7. Disarm
{ const g = mk(); g.e.layTile(1, 0, 'trap', 9, null, so, [], {by:2}); const ev = [], c = play(g, 1, 'sweeper1', 0, ev); ok(c.hp === 20 && !at(g, 1, 0) && !ev.some(x=> x.type === 'hazardSprung') && ev.some(x=> x.type === 'floorEnd' && x.why === 'disarm' && x.byUid === c.uid), '7. the Trap under it is cleared and does not spring');
  const h = mk(); lay(h, 1, 0, 'healing', 1, {by:1}); lay(h, 1, 2, 'mud', 1); lay(h, 2, 1, 'armoured', 1, {by:2}); lay(h, 2, 4, 'weak', 1, {by:1}); play(h, 1, 'sweeper', 0); ok(at(h, 1, 0) && !at(h, 1, 2) && !at(h, 2, 1) && at(h, 2, 4), '7. two of the enemy\'s, nearest first; its own good and bad ones stay');
  const o = mk(); lay(o, 1, 0, 'weak', 1, {by:1}); play(o, 1, 'sweeper1', 0); ok(!at(o, 1, 0), '7. a bad one of its own under it goes');
  const t = mk(); lay(t, 1, 1, 'teleport', 1, {pair:3}); lay(t, 1, 5, 'mud', 1); play(t, 1, 'sweeper', 0); ok(!Object.keys(t.e.getFloors()).length, '7. a pair counts as one tile and goes whole');
  const f = mk(1, {rules:{highBranches:2}}); start(f); const n = Object.keys(f.e.getFloors()).length; play(f, 1, 'sweeper', 0); ok(n === 4 && Object.keys(f.e.getFloors()).length === 4, '7. a field\'s good tiles stay'); }

// ---- 8. the CPU
{ const pick = (kind, by, lvl, id)=> seeds(20, s=>{ const g = mk(s, {aiLevel:lvl}); start(g); put(g, 2, 'wall', 0); [-1, 1].forEach(sl=> g.e.layTile(2, sl, sl === 1 ? kind : 'puddle', 2, null, so, [], {by, rounds:null})); return g.e.aiChooseSlot(g.P, 2, id || 'unit') === 1; });
  [0, 2].forEach(l=>{ ok(pick('healing', 2, l) >= 15, `8. level ${l}: it steps onto a healing tile (${pick('healing', 2, l)} of 20)`); ok(pick('weak', 1, l) === 0, `8. level ${l}: and keeps off a bad one`); });
  const g = mk(); put(g, 1, 'big', 0); put(g, 2, 'wall', 0); const base = g.e.aiLayWorth(g.P, 2, 'unit', 0), hex = g.e.aiLayWorth(g.P, 2, 'zoneWeakFight', 0), hex1 = g.e.aiLayWorth(g.P, 2, 'zoneWeakFight', 1); ok(base === 0 && hex > hex1 && hex1 > 0, '8. a bad tile is worth more under a unit than under none');
  ok(g.e.aiLayWorth(g.P, 2, 'sweeper', 0) === 0, '8. Disarm with nothing to clear is worth nothing'); lay(g, 2, 1, 'curse', 2, {by:1}); ok(g.e.aiLayWorth(g.P, 2, 'sweeper', 0) > 0 && g.e.aiLayWorth(g.P, 2, 'zonePower', 0) === 0, '8. with a bad tile there it is; Power for a unit with nothing electrical is not');
  defs.hz = {id:'hz', name:'hz', cardType:'spell', cost:0, rarity:'common', effects:{}, hazard:{kind:'healing', n:2}}; defs.hz2 = Object.assign({}, defs.hz, {id:'hz2', hazard:{kind:'weak', n:2}}); const a = g.e.aiHazardPick(g.P, 2, 'hz'), b = g.e.aiHazardPick(g.P, 2, 'hz2'); ok(a.pid === 2 && b.pid === 1, '8. a good hazard card goes under its own unit, a bad one under yours'); }

// ---- 9. a saved fight, a replay
const deck = ['zoneHealing', 'unit', 'zoneCurseFight', 'big', 'zoneCurse', 'zoneTeleport', 'hurt', 'zoneMist', 'zoneBounty', 'zap', 'zonePower', 'sweeper', 'zoneFragile', 'unit', 'zoneSpores', 'zoneSlime', 'big', 'zoneArmoured'];
const setUp = seed=>{ const g = mk(seed); [1, 2].forEach(p=>{ g.P[p].deck = deck.concat(deck); }); return g; };
const round = (g, ev)=>{ start(g, ev); [1, 2].forEach(p=>{ g.P[p].playedThisTurn = false; g.e.draw(g.P[p], g.r === 1 ? 3 : 1, so(p), {}, ev); g.e.aiTakeTurn(g.P, so, p, {}, ev); }); return fight(g, ev); };
{ const run = s=>{ const g = setUp(s), ev = []; for(let r = 0; r < 25; r++) if(round(g, ev)) break; return JSON.stringify(ev); }; let kinds = new Set(); ok([1, 2, 3, 4, 5, 6].every(s=>{ const a = run(s); JSON.parse(a).forEach(x=> kinds.add(x.type)); return a === run(s); }), '9. the same seed gives the same fight, event for event');
  ok(['floorSet', 'floorTick', 'floorEnd', 'teleport', 'injury', 'bounty'].every(k=> kinds.has(k)), '9. with the zones at work in it (' + [...kinds].filter(k=> /floor|tele|inj|curse|gold/.test(k)) + ')'); }
{ const g = setUp(7), J = x=> JSON.parse(JSON.stringify(x)); for(let r = 0; r < 4; r++) round(g, []); lay(g, 1, 6, 'poison', 1, {rounds:'once'}); lay(g, 1, -6, 'teleport', 1, {pair:-4, rounds:5});
  const h = mk(99); h.P = J(g.P); h.r = g.r; Object.keys(g.e.derivedDefs || {}).forEach(k=>{ defs[k] = g.e.derivedDefs[k]; }); h.e.resumeAt(h.P, g.r, J(g.e.getFloors()));
  ok(JSON.stringify(h.e.getFloors()) === JSON.stringify(g.e.getFloors()) && Object.keys(h.e.getFloors()).length >= 3, '9. a saved fight comes back with its tiles, pairs and lives'); for(let r = 0; r < 4; r++) round(h, []);
  const f = mk(3, {rules:{gatorChannels:2}}); start(f); const k = mk(8, {rules:{gatorChannels:2}}); k.e.resumeAt(J(f.P), 1, J(f.e.getFloors())); k.r = 1; k.P = J(f.P); start(k); ok(Object.keys(k.e.getFloors()).sort().join() === Object.keys(f.e.getFloors()).sort().join(), '9. a field\'s tiles are not laid twice');
  const old = mk(4); old.e.resumeAt(J(f.P), 3); ok(!Object.keys(old.e.getFloors()).length, '9. an old save without tiles still opens'); }

// ---- 10. the skills in the tables and the app
{ const P = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/skill-params.json'), 'utf8')).families, D = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/skill-delivery.json'), 'utf8')).delivery, g = mk(), app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8'), cut = n=> Function('return ' + app.match(new RegExp('const ' + n + ' = (\\{[\\s\\S]*?\\});\\n'))[1])(), LOOK = cut('ZONE_LOOK');
  const ks = Object.keys(g.e.ZONE_SKILLS); ok(ks.length === 24 && ks.every(k=> P[k] && P[k].params.life === k + 'Life' && D[k] === 'none') && D.defuse === 'none', '10. 24 zone skills, each a family with its life, each delivered');
  ks.forEach(k=>{ const h = mk(2), [kind, where] = h.e.ZONE_SKILLS[k], foe = put(h, 2, 'big', 0), ev = []; void foe; const c = put(h, 1, k + 'Fight', 0, ev); if(where === 'death'){ c.hp = 0; h.e.removeDeadCards(h.P, so, {}, {}, ev); } if(where === 'hit'){ c.atk = 1; fight(h, ev); }
    const f = at(h, where === 'own' ? 1 : 2, 0); ok(f && f.kind === kind && f.rounds === null, `10. ${k} lays ${kind} (${where})`); });
  const o = mk(); put(o, 2, 'big', 0); put(o, 1, 'zoneHealingOnce', 0); ok(at(o, 1, 0).once && at(o, 1, 0).n === 2, '10. {v: 2, life: once}'); ok(JSON.stringify(SP.expand({zoneWeb:{v:2, life:'once'}})) === '{"zoneWeb":2,"zoneWebLife":"once"}', '10. the fused form');
  const kinds = Object.keys(g.e.TILE_KINDS); ok(kinds.filter(k=> g.e.TILE_KINDS[k].zone).every(k=> LOOK[k] && LOOK[k].icon && LOOK[k].c), '10. every zone has its icon and colour in the app');
  ok(JSON.stringify(cut('ZONE_SK')) === JSON.stringify(g.e.ZONE_SKILLS), '10. the app names the same skills, tiles and places as the engine'); ok(kinds.filter(k=> g.e.TILE_KINDS[k].zone).every(k=> (LOOK[k].good === undefined ? -1 : LOOK[k].good) === Math.sign(g.e.TILE_KINDS[k].w)), '10. + and - say what the CPU thinks too');
  const TX = fs.readFileSync(path.join(ROOT, 'bramblewood-texts.js'), 'utf8'); ok(ks.every(k=>{ const t = {acidSlime:'slime', deepWater:'water'}[g.e.ZONE_SKILLS[k][0]] || g.e.ZONE_SKILLS[k][0]; const n = TX.match(new RegExp('"ui.zones2-n-' + t + '": "([^"]*)"')); return n && !/\s/.test(n[1]) && TX.includes('"ui.zones2-r-' + t + '"'); }), '10. one word a name, one rule a kind');
  ok(app.includes("tiles: m.engine && m.engine.getFloors") && app.includes('snap.tiles)'), '10. the page saves and restores the tiles'); ok(E.ACTION_KEYS.includes('defuse') && /\{key:'defuse', get label\(\)/.test(app), '10. Disarm is an action of the editor');
  ok(!/Math\.random/.test(fs.readFileSync(path.join(ROOT, 'bramblewood-engine.js'), 'utf8').match(/ZONES1[\s\S]*/)[0].split('\n').filter(l=> /ZONES1|tele|zone|curse/i.test(l)).join('\n')), '10. no Math.random in it'); }
// ---- 11. the first carriers and the prices (ZONES3)
{ const J = f=> JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')), cards = J('canonical/cards.json').filter(c=> !c.test), own = new Set(J('tools/pipeline/config.json').refit.ownerCards), M = J('canonical/map-skills.json').maps, pools = J('canonical/map-pools.json').maps, SK = {}, T = J('canonical/skill-costs.json');
  T.skills.forEach(x=> SK[x.id] = x); const Z = Object.keys(mk().e.ZONE_SKILLS).concat('defuse'), keys = c=> Object.keys(Object.assign({}, c.effects, ...Object.values(c.levelSkills || {}), ...Object.values(c.levelBonus || {}).map(b=> b.skills || {}))), on = k=> cards.filter(c=> keys(c).includes(k)), carriers = cards.filter(c=> keys(c).some(k=> Z.includes(k)));
  const mapsOf = c=> Object.keys(M).filter(m=> M[m].number != null && M[m].number <= 40 && pools[m] && pools[m].cards.includes(c.id)).map(m=> M[m].number).sort((x, y)=> x - y);
  ok(Z.every(k=> SK[k] && SK[k].measuredHow) && T.zoneLife.once < 1 && T.zoneLife.fight > 1, '11. every zone skill and Disarm has a measured price, and a life factor');
  ok(carriers.length >= 9 && carriers.every(c=> !own.has(c.id) && keys(c).length <= 2 && mapsOf(c).every(n=> n > 3)), '11. carriers: not the owner\'s cards, two skills at most, past Map 3: ' + carriers.map(c=> c.id));
  ok(carriers.every(c=> Z.every(k=>{ const v = (c.effects || {})[k]; return !v || k === 'defuse' || v.life === 3 || v.life === 'once'; })), '11. no card lays a zone for the whole fight yet');
  ok(['zoneWeb', 'zoneSlime', 'zoneCleansing', 'zoneSun', 'zoneShade', 'zonePuddle', 'zonePower', 'zoneCurse', 'zoneBounty'].every(k=> !on(k).length), '11. the skills that measured as nothing are on no card');
  const first = k=> Math.min(...on(k).flatMap(mapsOf)); ok(first('defuse') < Math.min(...Z.filter(k=> mk().e.ZONE_SKILLS[k] && mk().e.ZONE_SKILLS[k][1] === 'foe').map(first)), '11. Disarm comes before the first bad zone'); ok([[4, 10], [11, 20], [21, 30], [31, 40]].every(([a, b])=> on('injured').some(c=> mapsOf(c).some(n=> n >= a && n <= b))), '11. Injury in every stretch of ten maps');
  const { T: PT } = require(path.join(ROOT, 'tools/bench/lib.js')).costs(), S = e=> PT.budget({id:'x', attack:2, health:6, wait:1, cost:1, rarity:'common', effects:e}, {level:1}).S, s3 = S({zoneHealing:{v:2, life:3}});
  ok(S({zoneHealing:{v:2, life:'once'}}) < s3 && S({zoneHealing:{v:2, life:'fight'}}) > s3 && S({zoneHealing:{v:2}}) === s3 && S({zoneHealing:{v:3, life:3}}) > s3, `11. the price follows N and the life (3 rounds ${s3})`); }
console.log(`zones1: ${pass}/${pass + fail} checks passed`); process.exit(fail ? 1 : 0);
