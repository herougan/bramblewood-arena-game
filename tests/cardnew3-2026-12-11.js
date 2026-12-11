#!/usr/bin/env node
// Package CARDNEW3 (2026-12-11, owner 22:48: "add a carrion fly w/ bloom (when things die, that are not themselves*. The bloomed unit doesn't have
// bloom!)"; he chose "Give it to the Carrion Fly"):
//   1. Bloom's unit condition 'death' (Another dies): a unit other than this one died, either side, while this unit stood on the board, since its
//      last bloom (c.bloomDeath, set in the death sweep, cleared when it blooms). Structures and cages are no units. Copies have no Bloom.
'use strict';
const fs = require('fs'), path = require('path');
const H = require('./lib/harness.js');
const E = H.Engine, ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } else console.log('  ✓', m); };
const so = id=> id === 1 ? 'A' : 'B';
const U = (id, effects, o)=> Object.assign({id, name:id, attack:0, health:200, wait:0, cost:0, effects: effects || {}}, o || {});
const defs = Object.assign({}, H.loadCardDefs(), {
  'c3-fly':    U('c3-fly', {bloomCopy:{when:['death']}}),
  'c3-frail':  U('c3-frail', {}, {health:1, wait:9}),
  'c3-hit':    U('c3-hit', {}, {attack:9}),
  'c3-wall':   U('c3-wall', {}, {health:5000, wait:9}),
  'c3-struct': U('c3-struct', {}, {health:1, wait:9, archetypes:['Structure']}),
});
const all = pl=> [...pl.row.left, ...pl.row.center, ...pl.row.right];
function mk(seed){ const e = E.makeSimEngine(defs, E.mulberry32(seed || 5), {recordEvents:true, battleMode:'open', rules:{}});
  return {e, P:{1: e.newPlayer(1, {}, {id:'st-hq', health:500, effects:{}}), 2: e.newPlayer(2, {}, {id:'st-hq', health:500, effects:{}})}}; }
function put(e, P, pid, id, slot){ const pl = P[pid]; e.debugSpawnCard(P, so, pid, id, 'left', {}, []);
  const c = all(pl).reduce((a, x)=> (!a || x.uid > a.uid) ? x : a, null); c.slot = slot;
  const cs = all(pl); pl.row.center = cs.filter(x=> x.slot === 0); pl.row.left = cs.filter(x=> x.slot < 0).sort((a, b)=> b.slot - a.slot); pl.row.right = cs.filter(x=> x.slot > 0).sort((a, b)=> a.slot - b.slot);
  e.syncPhaseStats(P, so, []); return c; }
// one round as the game plays it: the round start, then the fight (Bloom's pass opens it, after the Poison ticks: bloomCopyPass)
function play(e, P, r){ const ev = []; e.roundStart(P, r, so, {}, ev); e.resolveCombat(P, so, {}, ev, 1); return {ev}; }
const blooms = (ev, uid)=> ev.filter(x=> x.type === 'bloom' && x.uid === uid && !x.failed).length;
const copiesOf = (P, pid)=> all(P[pid]).filter(x=> x.bloomCopy);

// ================= 1. the rule =================
{ // an ally dies: the next round one copy grows; the copy has no Bloom (a later death blooms the original only)
  const {e, P} = mk(); const fly = put(e, P, 1, 'c3-fly', -2); put(e, P, 1, 'c3-frail', 2); put(e, P, 2, 'c3-hit', 2);
  const r1 = play(e, P, 1); ok(!blooms(r1.ev, fly.uid) && r1.ev.some(x=> x.type === 'death' && x.defId === 'c3-frail'), '1. round 1: the ally dies in the fight, no bloom yet');
  ok(fly.bloomDeath === true, '1. the fly saw it (c.bloomDeath)');
  const r2 = play(e, P, 2); ok(blooms(r2.ev, fly.uid) === 1 && copiesOf(P, 1).length === 1, `1. round 2 start: one copy grows (${copiesOf(P, 1).length})`);
  const cp = copiesOf(P, 1)[0]; ok(cp && cp.token === true && cp.bloomOf === fly.uid, '1. the copy is a token of the fly');
  ok(!fly.bloomDeath, '1. the bloom used the death up (the flag is clear)');
  put(e, P, 1, 'c3-frail', 4); put(e, P, 2, 'c3-hit', 4); if(cp) cp.wait = 0;
  const r3 = play(e, P, 3); ok(r3.ev.some(x=> x.type === 'death' && x.defId === 'c3-frail'), '1. round 3: a second ally dies');
  const r4 = play(e, P, 4), cs = copiesOf(P, 1);
  ok(blooms(r4.ev, fly.uid) === 1 && cs.length === 2 && cs.every(x=> x.bloomOf === fly.uid), `1. round 4: the fly blooms again, the copy does not (${cs.length} copies, all the fly's)`);
  ok(cp && !blooms(r4.ev, cp.uid), '1. a copy has no Bloom (no bloom event of the copy)');
}
{ // an enemy dies: it blooms
  const {e, P} = mk(); const fly = put(e, P, 1, 'c3-fly', -2); put(e, P, 1, 'c3-hit', 2); put(e, P, 2, 'c3-frail', 2);
  play(e, P, 1); const r2 = play(e, P, 2); ok(blooms(r2.ev, fly.uid) === 1, '1. an enemy dies: it blooms the next round');
}
{ // no death: no bloom
  const {e, P} = mk(); const fly = put(e, P, 1, 'c3-fly', 0); put(e, P, 2, 'c3-wall', 0);
  let ev = []; for(let r = 1; r <= 5; r++) ev = ev.concat(play(e, P, r).ev);
  ok(!blooms(ev, fly.uid) && !copiesOf(P, 1).length, '1. no death in 5 rounds: no bloom');
}
{ // two deaths in one round: one copy that round, and none the round after (no stored second death)
  const {e, P} = mk(); const fly = put(e, P, 1, 'c3-fly', 0); put(e, P, 1, 'c3-frail', 2); put(e, P, 1, 'c3-frail', 4); put(e, P, 2, 'c3-hit', 2); put(e, P, 2, 'c3-hit', 4);
  const r1 = play(e, P, 1); ok(r1.ev.filter(x=> x.type === 'death').length === 2, '1. round 1: two allies die');
  const r2 = play(e, P, 2); ok(blooms(r2.ev, fly.uid) === 1 && copiesOf(P, 1).length === 1, `1. round 2: one copy, not two (${copiesOf(P, 1).length})`);
  const r3 = play(e, P, 3); ok(!blooms(r3.ev, fly.uid) && copiesOf(P, 1).length === 1, '1. round 3 (no new death): no copy');
}
{ // no free slot: it waits with the death in hand and blooms once room opens (the room opening is no death)
  const {e, P} = mk(); const fly = put(e, P, 1, 'c3-fly', 0), wl = put(e, P, 1, 'c3-wall', -1); put(e, P, 1, 'c3-wall', 1); put(e, P, 1, 'c3-frail', 3); put(e, P, 2, 'c3-hit', 3);
  play(e, P, 1); const r2 = play(e, P, 2);
  ok(!blooms(r2.ev, fly.uid) && !copiesOf(P, 1).length && fly.bloomDeath === true, '1. hemmed in: no copy, the death is kept');
  P[1].row.left = P[1].row.left.filter(x=> x !== wl); // the wall walks off (no death)
  const r3 = play(e, P, 3); ok(blooms(r3.ev, fly.uid) === 1 && copiesOf(P, 1).length === 1, '1. room opens: it blooms the next round');
}
{ // a Structure is no unit: its fall does not count
  const {e, P} = mk(); const fly = put(e, P, 1, 'c3-fly', -2); put(e, P, 1, 'c3-struct', 2); put(e, P, 2, 'c3-hit', 2);
  const r1 = play(e, P, 1); const r2 = play(e, P, 2);
  ok(r1.ev.some(x=> x.type === 'death' && x.defId === 'c3-struct') && !blooms(r2.ev, fly.uid), '1. a Structure falls: no bloom');
}
{ // a death before the fly is on the board does not count
  const {e, P} = mk(); put(e, P, 1, 'c3-frail', 2); put(e, P, 2, 'c3-hit', 2); play(e, P, 1);
  const fly = put(e, P, 1, 'c3-fly', -2); const r2 = play(e, P, 2); ok(!fly.bloomDeath && !blooms(r2.ev, fly.uid), '1. a death before it arrived: no bloom');
}
const eng = rd('bramblewood-engine.js');
ok(/BLOOM_UNIT_CONDS = \[[^\]]*'death'/.test(eng), '1. the engine lists death among Bloom\'s unit conditions');

console.log(fail ? `cardnew3: ${fail} FAILED of ${n}` : `cardnew3: all ${n} passed`);
process.exit(fail ? 1 : 0);
