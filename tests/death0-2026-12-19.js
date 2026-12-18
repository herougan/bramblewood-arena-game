#!/usr/bin/env node
// DEATH0 (2026-12-19, owner 03:03: "If a creature reaches 0hp or below (e.g. during the simulation), it dying is queued as next 'event'."):
// a unit is dead the moment its Health reaches 0. Each case failed on the engine before DEATH0:
//  - Sap after Thorns: a Sap attacker the Thorns dropped to 0 healed itself back and lived (seen in road fights: Cave Bat Swarm, Cave Flitter);
//  - Health gained between the fall and the death check (a buff, Frostbite, a heal) saved the unit;
//  - a unit a status tick or a shot dropped waited for every other unit's tick (or the rest of the volley) before it died.
// And the skills whose text keeps a unit alive still do, at the fall: Endurance (1 Health, once), Thanatosis (plays dead at 1), Undead (dies, returns).
'use strict';
const H = require('./lib/harness.js'), E = H.Engine;
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const so = id=> id === 1 ? 'A' : 'B';
const U = (id, effects, o)=> Object.assign({id, name: id, attack: 0, health: 10, wait: 0, cost: 0, effects: effects || {}}, o || {});
const defs = Object.assign({}, H.loadCardDefs(), {
  'd0-leech': U('d0-leech', {sap: 3}, {attack: 3, health: 1}),
  'd0-thorny': U('d0-thorny', {thorns: 2}, {health: 30}),
  'd0-dummy': U('d0-dummy', {}, {health: 10}),
  'd0-frail': U('d0-frail', {}, {health: 2}),
  'd0-volley': U('d0-volley', {volley: 3}, {health: 10}),
  'd0-endure': U('d0-endure', {endurance: true}, {health: 4}),
  'd0-possum': U('d0-possum', {thanatosis: true}, {health: 4}),
  'd0-undead': U('d0-undead', {undead: true}, {health: 4}),
});
const all = pl=> [...pl.row.left, ...pl.row.center, ...pl.row.right].filter(c=> c && !c.gap);
function mk(seed){ const e = E.makeSimEngine(defs, E.mulberry32(seed || 7), {recordEvents: true, battleMode: 'open'}); return {e, P: {1: e.newPlayer(1, {}), 2: e.newPlayer(2, {})}}; }
function put(e, P, pid, id, side){ e.debugSpawnCard(P, so, pid, id, side || 'left', {}, []); return all(P[pid]).filter(x=> x.defId === id).reduce((a, x)=> (!a || x.uid > a.uid) ? x : a, null); }
const on = (P, u)=> [1, 2].some(pid=> all(P[pid]).includes(u));
const idx = (ev, f)=> ev.findIndex(f);

// ---- 1. Sap after Thorns: the attacker the Thorns dropped dies; its Sap does not bring it back
{ const {e, P} = mk(); const a = put(e, P, 1, 'd0-leech', 'center'); put(e, P, 2, 'd0-thorny', 'center');
  const ev = []; e.resolveCombat(P, so, {}, ev, 1);
  ok(ev.some(x=> x.type === 'thorns' || (x.type === 'statusFx' && /thorn/i.test(x.kind || ''))) || a.hp <= 0, 'setup: the Thorns struck the attacker');
  ok(!on(P, a), `Sap after Thorns: the attacker at 0 dies (still on the board at ${a.hp} Health: ${on(P, a)})`);
  ok(!ev.some(x=> x.type === 'sap' && x.attUid === a.uid), 'Sap after Thorns: no Sap heal for a unit at 0');
  ok(ev.some(x=> x.type === 'death' && x.uid === a.uid), '... with its death event'); }

// ---- 2. Health gained after the fall does not count (a buff, a heal, Frostbite): the death check takes it
{ const {e, P} = mk(); const u = put(e, P, 1, 'd0-dummy');
  e.damageCardFlat(u, 50, 'true'); ok(u.hp <= 0, 'setup: the blow drops it to 0');
  u.hp += 5; u.maxHp += 5; // a +5/+5 that lands before its death check
  const ev = []; e.removeDeadCards(P, so, {}, {}, ev);
  ok(!on(P, u) && ev.some(x=> x.type === 'death' && x.uid === u.uid), `a unit that fell dies at its death check, Health gained since or not (left at ${u.hp})`); }

// ---- 3. a status tick: the unit its tick drops dies straight after that tick, before the next unit's tick (was: after every tick)
{ const {e, P} = mk(); const a = put(e, P, 1, 'd0-frail', 'left'), b = put(e, P, 1, 'd0-dummy', 'right'); put(e, P, 2, 'd0-dummy', 'center');
  a.poison = 5; b.poison = 1; a.wait = b.wait = 9; // no swings: the ticks alone
  const ev = []; e.resolveCombat(P, so, {}, ev, 1);
  const tA = idx(ev, x=> x.type === 'poisonTick' && x.uid === a.uid), tB = idx(ev, x=> x.type === 'poisonTick' && x.uid === b.uid), dA = idx(ev, x=> x.type === 'death' && x.uid === a.uid);
  ok(tA >= 0 && tB >= 0 && dA > tA, 'setup: both tick, the frail one dies');
  ok(!ev.slice(tA + 1, dA).some(x=> /Tick$/.test(x.type)), `poison: its death (event ${dA}) comes before any other tick after its own (${tA}); the other unit ticked at ${tB}`); }

// ---- 4. a volley: the unit the first arrow drops dies before the next arrow flies (was: after the volley)
{ const {e, P} = mk(); const s = put(e, P, 1, 'd0-volley', 'center'); const f = put(e, P, 2, 'd0-frail', 'left'), g = put(e, P, 2, 'd0-dummy', 'right');
  const ev = []; e.resolveCombat(P, so, {}, ev, 1);
  const deaths = ev.map((x, i)=> x.type === 'death' && x.uid === f.uid ? i : -1).filter(i=> i >= 0);
  const hitF = idx(ev, x=> x.type === 'hit' && x.targetUid === f.uid && x.ranged !== false);
  ok(deaths.length === 1 && hitF >= 0, 'setup: the volley drops the frail unit');
  ok(!ev.slice(hitF + 1, deaths[0]).some(x=> x.type === 'arrow' || x.type === 'bolt'), `volley: no shot between the blow (event ${hitF}) and its death (event ${deaths[0]})`); }

// ---- 5. the skills that keep a unit alive act at the fall, as their text says
{ const {e, P} = mk(); const u = put(e, P, 1, 'd0-endure');
  e.damageCardFlat(u, 50, 'true'); u.hp += 3; const ev = []; e.removeDeadCards(P, so, {}, {}, ev);
  ok(on(P, u) && u.hp === 1 && ev.some(x=> x.type === 'statusFx' && x.kind === 'endurance'), `Endurance: it stays at 1 Health (the gain after the fall does not count): ${u.hp}`);
  e.damageCardFlat(u, 50, 'true'); e.removeDeadCards(P, so, {}, {}, []);
  ok(!on(P, u), 'Endurance: once a fight; the next fall is a death'); }
{ const {e, P} = mk(); const u = put(e, P, 1, 'd0-possum');
  e.damageCardFlat(u, 50, 'true'); const ev = []; e.removeDeadCards(P, so, {}, {}, ev);
  ok(on(P, u) && u.hp === 1 && !ev.some(x=> x.type === 'death' && x.uid === u.uid) && ev.some(x=> x.kind === 'thanatosis'), 'Thanatosis: it plays dead at 1 Health, no death'); }
{ const {e, P} = mk(); const u = put(e, P, 1, 'd0-undead');
  e.damageCardFlat(u, 50, 'true'); const ev = []; e.removeDeadCards(P, so, {}, {}, ev);
  const back = all(P[1]).find(c=> c.uid === u.uid);
  ok(ev.some(x=> x.type === 'death' && x.uid === u.uid) && ev.some(x=> x.type === 'revive' && x.uid === u.uid) && back && back.hp === 1 && !back.fell, 'Undead: it dies, then returns at 1 Health as a token');
  e.damageCardFlat(back, 50, 'true'); back.hp += 2; e.removeDeadCards(P, so, {}, {}, []);
  ok(!on(P, back), 'Undead: its second fall is final, Health gained since or not'); }

// ---- 6. the same in the simulator: a seeded AI fight never leaves a unit at 0 between calls, nor brings one back from 0 without a death
{ const defs0 = H.loadCardDefs(), ids = H.fieldableIds(defs0); let rest = 0, games = 0;
  for(let m = 0; m < 6; m++){ const r = E.mulberry32(900 + m), pick = ()=> ids[Math.floor(r() * ids.length)], deck = ()=>{ const d = {}; for(let i = 0; i < 12; i++){ const id = pick(); d[id] = (d[id] || 0) + 1; } return d; };
    const res = E.simulateOneMatch(defs0, deck(), deck(), {rnd: E.mulberry32(77 + m), maxRounds: 30}); games++;
    [1, 2].forEach(pid=> all(res.players[pid]).forEach(c=>{ if(c.hp <= 0 || c.fell) rest++; })); }
  ok(rest === 0, `simulator: no unit left at 0 Health or fallen at the end of ${games} seeded fights (${rest})`); }

console.log(`death0: ${n - fail}/${n} passed`);
process.exit(fail ? 1 : 0);
