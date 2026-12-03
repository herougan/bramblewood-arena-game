#!/usr/bin/env node
// 2026-12-04 (package ENG1204):
//   1. The Goliath's Shadow (36-4) stall is the fight's field, not an engine bug: in Absolute darkness a swing without sight misses
//      every time, the bramble too (D67); Darksight lands. (The fight's tuned Absolute darkness and two decks with no sight: CHANGELOG.)
//   2. Anchor "move refused": an Anchored (or Huge) unit that a push, pull, swap or slide meets says so ({type:'anchorHold', how});
//      the refusal itself is unchanged, the same with events off; FX.V's chain clank listens to it (no more stand-in on landing).
'use strict';
const fs = require('fs'), path = require('path');
const H = require('./lib/harness.js');
const E = H.Engine;
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const so = id=> id===1 ? 'A' : 'B';
const U = (id, effects, o)=> Object.assign({id, name:id, attack:0, health:50, wait:0, cost:0, effects: effects || {}}, o || {});
const defs = Object.assign({}, H.loadCardDefs(), {
  'e14-dummy': U('e14-dummy', {}, {wait:9}), 'e14-anchor': U('e14-anchor', {anchor:true}, {wait:9}), 'e14-huge': U('e14-huge', {huge:true}, {wait:9}),
  'e14-wave': U('e14-wave', {wave:'right'}, {attack:1}), 'e14-converge': U('e14-converge', {converge:true}),
  'e14-mc': U('e14-mc', {triggers:[{on:'onSpawn', do:'mindControl'}]}), 'e14-scurry': U('e14-scurry', {triggers:[{on:'onSpawn', do:'swapPositions'}]}),
  'e14-tornado': U('e14-tornado', {tornado:3}), 'e14-restless': U('e14-restless', {restless:true}),
  'e14-blind': U('e14-blind', {}, {attack:3}), 'e14-sees': U('e14-sees', {darksight:true}, {attack:3}),
});
const all = pl=> [...pl.row.left, ...pl.row.center, ...pl.row.right];
function mk(seed, o){ const e = E.makeSimEngine(defs, E.mulberry32(seed || 7), Object.assign({recordEvents:true, battleMode:'open'}, o || {}));
  return {e, P:{1:e.newPlayer(1, {}, {health:500}), 2:e.newPlayer(2, {}, {health:500})}}; }
const spawn = (e, P, pid, id, side, ev)=>{ const before = new Set(all(P[pid])); const okd = e.debugSpawnCard(P, so, pid, id, side, {}, ev || []); return okd ? all(P[pid]).find(c=> !before.has(c) && c.defId === id) || null : null; };
const moveTo = (P, pid, c, slot)=>{ c.slot = slot; const pl = P[pid], cs = all(pl); pl.row.center = cs.filter(x=> x.slot === 0); pl.row.left = cs.filter(x=> x.slot < 0).sort((a, b)=> b.slot - a.slot); pl.row.right = cs.filter(x=> x.slot > 0).sort((a, b)=> a.slot - b.slot); return c; };
const holds = (ev, how)=> ev.filter(x=> x.type === 'anchorHold' && (!how || x.how === how));

// ================= 1. Absolute darkness (the stall's cause) =================
for(const [id, want] of [['e14-blind', false], ['e14-sees', true]]){ const {e, P} = mk(3, {rules:{dark:'absolute'}}); spawn(e, P, 1, id, 0).wait = 0;
  const ev = []; e.resolveCombat(P, so, {}, ev, 1); const hq = ev.some(x=> x.type === 'hitHQ' && x.side === 'A'), miss = ev.some(x=> x.type === 'blindMiss' && x.targetKind === 'hq');
  ok(want ? hq && !miss : !hq && miss, `1. Absolute darkness: ${want ? 'Darksight lands on the bramble' : 'no sight misses the bramble'} (hitHQ ${hq}, miss ${miss})`); }

// ================= 2. anchorHold =================
// Wave push: an Anchor and a Huge unit stay, each says so; a plain unit is pushed with no anchorHold
for(const id of ['e14-anchor', 'e14-huge']){ const {e, P} = mk(); const t = spawn(e, P, 2, id, 0), s0 = t.slot; spawn(e, P, 1, 'e14-wave', 0).wait = 0;
  const ev = []; e.resolveCombat(P, so, {}, ev, 1); const h = holds(ev, 'push');
  ok(t.slot === s0 && h.length === 1 && h[0].uid === t.uid && h[0].side === 'B' && h[0].defId === id && !ev.some(x=> x.type === 'wave'), `2. Wave on ${id.slice(4)}: it stays (slot ${t.slot}) and one anchorHold push names it (${h.length})`); }
{ const {e, P} = mk(); const t = spawn(e, P, 2, 'e14-dummy', 0); spawn(e, P, 1, 'e14-wave', 0).wait = 0;
  const ev = []; e.resolveCombat(P, so, {}, ev, 1); ok(t.slot !== 0 && !holds(ev).length, `2. Wave on a plain unit: pushed (slot ${t.slot}), no anchorHold`); }
// Converge: the Anchor holds the board still (pull)
{ const {e, P} = mk(); const a = moveTo(P, 2, spawn(e, P, 2, 'e14-anchor', 0), -2), d = moveTo(P, 2, spawn(e, P, 2, 'e14-dummy', 'right'), 3);
  const ev = []; spawn(e, P, 1, 'e14-converge', 0, ev); const h = holds(ev, 'pull');
  ok(a.slot === -2 && d.slot === 3 && h.length >= 1 && h.every(x=> x.uid === a.uid), `2. Converge: the enemy board held still (slots ${a.slot}, ${d.slot}), anchorHold pull (${h.length})`); }
// Mind Control: an Anchor can't be dragged across (pull)
{ const {e, P} = mk(); const a = spawn(e, P, 2, 'e14-anchor', 0); const ev = []; spawn(e, P, 1, 'e14-mc', 0, ev);
  ok(all(P[2]).includes(a) && holds(ev, 'pull').length === 1 && !ev.some(x=> x.type === 'mindControl'), '2. Mind Control: the Anchor stays its side, anchorHold pull'); }
// Scurry: the Anchor is left out of the swap (swap); the two plain units still swap
{ const {e, P} = mk(); const a = spawn(e, P, 2, 'e14-anchor', 0), x = spawn(e, P, 2, 'e14-dummy', 'left'), y = spawn(e, P, 2, 'e14-dummy', 'right'); const s = [a.slot, x.slot, y.slot];
  const ev = []; spawn(e, P, 1, 'e14-scurry', 0, ev); const h = holds(ev, 'swap');
  ok(a.slot === s[0] && h.length === 1 && h[0].uid === a.uid, `2. Scurry: the Anchor keeps slot ${a.slot}, anchorHold swap (${h.length})`); }
// Tornado: the Anchor is not thrown (swap)
{ const {e, P} = mk(); const a = spawn(e, P, 2, 'e14-anchor', 0); spawn(e, P, 2, 'e14-dummy', 'left'); const s0 = a.slot;
  const ev = []; spawn(e, P, 1, 'e14-tornado', 0, ev); ok(a.slot === s0 && holds(ev, 'swap').some(h=> h.uid === a.uid), '2. Tornado: the Anchor is not thrown, anchorHold swap'); }
// Restless: it won't swap with an Anchored ally in its way (swap)
{ const {e, P} = mk(); const r = spawn(e, P, 1, 'e14-restless', 0), a = moveTo(P, 1, spawn(e, P, 1, 'e14-anchor', 'right'), 1); moveTo(P, 2, spawn(e, P, 2, 'e14-dummy', 0), 3);
  const ev = []; e.roundStart(P, 2, so, {}, ev); ok(r.slot === 0 && a.slot === 1 && holds(ev, 'swap').length === 1, `2. Restless: no swap with the Anchored ally (slots ${r.slot}, ${a.slot}), anchorHold swap`); }
// the same refusal with events off, and the same board: the event is the only change
{ const run = rec=>{ const e = E.makeSimEngine(defs, E.mulberry32(11), {recordEvents:rec, battleMode:'open'}), P = {1:e.newPlayer(1, {}, {health:500}), 2:e.newPlayer(2, {}, {health:500})};
    spawn(e, P, 2, 'e14-anchor', 0); spawn(e, P, 2, 'e14-dummy', 'left'); spawn(e, P, 1, 'e14-wave', 0).wait = 0; spawn(e, P, 1, 'e14-tornado', 'left');
    for(let r = 1; r <= 3; r++) e.resolveCombat(P, so, {}, rec ? [] : null, r % 2 ? 1 : 2);
    return E.boardSignature(P) + '|' + all(P[2]).map(c=> c.slot).join(); };
  ok(run(true) === run(false), '2. events on or off: the same board after 3 rounds'); }
// the look and the log
{ const V = rd('bramblewood-fx-v.js'), app = rd('arena_app.js');
  ok(/T === 'anchorHold' && env\.once\('fxv-anchor'/.test(V) && !/T === 'play' && fx\(ev\.defId\)\.anchor/.test(V), '2. FX.V: the chain clank plays on anchorHold, the on-landing stand-in is gone');
  ok(/case 'anchorHold': return null;/.test(app), '2. the battle log prints no raw "anchorHold" line');
  ok(/Package ENG1204/.test(rd('docs/CHANGELOG.md')) && /tests\/eng1204-2026-12-04\.js/.test(rd('tests/run-all.sh')), 'CHANGELOG entry and run-all.sh'); }

console.log(`eng1204-2026-12-04: ${n - fail}/${n} ok`); process.exit(fail ? 1 : 0);
