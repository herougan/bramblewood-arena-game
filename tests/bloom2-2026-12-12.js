#!/usr/bin/env node
// Package BLOOM2 (2026-12-12, owner 01:05: "Bloom -> Use the old definition, where under certain conditions stipulated in the parameters, the
// card clones itself (w/ its current health/attack & max health values). The parameters should be easily configurable AND addable/minusable in
// the card editor"):
//   1. the clone: the copy has the unit's current Attack, Health and max Health (stat changes for good: yes; the auras that hold only while
//      something holds, day / night / Pack / Nature's Force ...: no, the clone gains its own; counters and statuses: no). No +N/+N any more
//      (ENG26's escalation is retired). Copies still have no Bloom; conditions, the Lumber and the no-room retry stay.
//   2. the card editor: Bloom's conditions are a list (one select a row, + Add condition, a remove button a row), an and / or toggle and an
//      optional Lumber number; the same {when, mode, lumber} object, an old text value still read.
//   node tests/bloom2-2026-12-12.js
'use strict';
const fs = require('fs'), path = require('path');
const H = require('./lib/harness.js');
const E = H.Engine, ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } else console.log('  ✓', m); };
const so = id=> id === 1 ? 'A' : 'B';
const U = (id, effects, o)=> Object.assign({id, name:id, attack:1, health:7, wait:0, cost:0, effects: effects || {}}, o || {});
const defs = Object.assign({}, H.loadCardDefs(), {
  'b2-kill':  U('b2-kill', {bloomCopy:{when:['kill']}}),
  'b2-day':   U('b2-day', {bloomCopy:{when:['day']}, diurnal:2, diurnalHp:2}), // by day +2/+2 (the map is day all fight by default)
  'b2-lum':   U('b2-lum', {bloomCopy:{when:['kill'], lumber:2}}),
  'b2-para':  U('b2-para', {bloomCopy:{when:['kill']}, parasite:true}),
  'b2-foe':   U('b2-foe', {}, {health:50}),
});
const all = pl=> [...pl.row.left, ...pl.row.center, ...pl.row.right];
function mk(seed){ const e = E.makeSimEngine(defs, E.mulberry32(seed || 12), {recordEvents:true, battleMode:'open', rules:{}});
  return {e, P:{1: e.newPlayer(1, {}, {id:'st-hq', health:500, effects:{}}), 2: e.newPlayer(2, {}, {id:'st-hq', health:500, effects:{}})}}; }
function put(e, P, pid, id, slot){ const pl = P[pid]; e.debugSpawnCard(P, so, pid, id, 'left', {}, []);
  const c = all(pl).reduce((a, x)=> (!a || x.uid > a.uid) ? x : a, null); c.slot = slot;
  const cs = all(pl); pl.row.center = cs.filter(x=> x.slot === 0); pl.row.left = cs.filter(x=> x.slot < 0).sort((a, b)=> b.slot - a.slot); pl.row.right = cs.filter(x=> x.slot > 0).sort((a, b)=> a.slot - b.slot);
  e.syncPhaseStats(P, so, []); return c; }
const stat = c=> c ? `${c.atk}/${c.hp}/${c.maxHp}` : '-';

// ================= 1. the clone =================
{ // stat changes for good come along, the damage too; nothing on top (no +1/+1)
  const {e, P} = mk(); const b = put(e, P, 1, 'b2-kill', 0); b.bloomKill = true;
  b.atk += 3; b.baseAtk += 3; b.maxHp += 4; b.hp += 4; // +3/+4 for good (as Remember, Momentum, Frostbite write it): 4/11
  b.hp -= 5;                                            // 5 damage taken: 4/6 of 11
  const ev = []; e.bloomCopyPass(P, so, {}, ev); const cp = all(P[1]).find(x=> x.bloomCopy);
  ok(cp && cp.atk === 4 && cp.maxHp === 11 && cp.hp === 6, `1. the clone of a 4/6 (of 11) is 4/6 (of 11) (${stat(cp)})`);
  ok(cp && cp.baseAtk === b.baseAtk, `1. its base Attack is the unit's too (${cp && cp.baseAtk} / ${b.baseAtk})`);
  ok(stat(b) === '4/6/11', `1. the unit itself is unchanged (${stat(b)})`);
  const bl = ev.find(x=> x.type === 'bloom' && x.uid === b.uid);
  ok(bl && bl.clone === true && bl.copyAtk === 0 && bl.copyHp === 0 && bl.step == null, '1. its event: clone, no +N/+N, no step');
  // a second bloom: a clone again, no escalation (ENG26's +2/+2 is retired)
  b.hp = 11; const ev2 = []; e.bloomCopyPass(P, so, {}, ev2); const cp2 = all(P[1]).filter(x=> x.bloomCopy).find(x=> x !== cp);
  ok(cp2 && stat(cp2) === '4/11/11', `1. the next clone is the unit as it stands again, no +2/+2 (${stat(cp2)})`);
  ok(P[1].eng26Blooms == null, '1. no escalation count is kept');
}
{ // a day bonus (an aura) is not copied: the clone gains its own; with it, the clone reads as the unit does
  const {e, P} = mk(); const b = put(e, P, 1, 'b2-day', 0);
  ok(b.phaseAtk === 2 && b.maxHp === 9, `1. by day the 1/7 carries +2/+2 (phaseAtk ${b.phaseAtk}, max ${b.maxHp})`);
  b.hp -= 3; // 6 of 9
  e.bloomCopyPass(P, so, {}, []); const cp = all(P[1]).find(x=> x.bloomCopy);
  ok(cp && cp.atk === 1 && cp.phaseAtk === 2 && cp.maxHp === 9 && cp.hp === 6 && cp.phaseHp === 2, `1. the clone: 1 Attack +2 by day, 6 of 9 (the day's +2 its own) (${stat(cp)}, phase ${cp && cp.phaseAtk}/${cp && cp.phaseHp})`);
}
{ // counters and statuses stay behind
  const {e, P} = mk(); const b = put(e, P, 1, 'b2-kill', 0); b.bloomKill = true; b.poison = 2; b.bleed = 1; b.shield = 3; b.exposed = 1;
  e.bloomCopyPass(P, so, {}, []); const cp = all(P[1]).find(x=> x.bloomCopy);
  ok(cp && !cp.poison && !cp.bleed && !cp.shield && !cp.exposed, '1. no Poison, Bleed, Shield or Exposed on the clone');
  ok(cp && cp.token === true && cp.wait === 0 && cp.bloomOf === b.uid, '1. a token of the unit, with its printed Wait');
}
{ // copies have no Bloom; the Lumber is paid; no room: it waits
  const {e, P} = mk(); const b = put(e, P, 1, 'b2-lum', 0); b.bloomKill = true; P[1].lumber = 1;
  const ev0 = []; e.bloomCopyPass(P, so, {}, ev0); ok(!ev0.some(x=> x.type === 'bloom'), '1. 1 Lumber of 2: no bloom');
  P[1].lumber = 3; const ev1 = []; e.bloomCopyPass(P, so, {}, ev1); const cp = all(P[1]).find(x=> x.bloomCopy);
  ok(cp && P[1].lumber === 1, `1. 2 Lumber paid as it blooms (${P[1].lumber} left)`);
  if(cp){ cp.bloomKill = true; } P[1].lumber = 9; const ev2 = []; e.bloomCopyPass(P, so, {}, ev2);
  ok(cp && !ev2.some(x=> x.type === 'bloom' && x.uid === cp.uid), '1. the clone does not bloom (no Bloom on a copy)');
  // fill both sides: no room, it waits (no bloom, no Lumber paid)
  const full = all(P[1]).length; const lum = P[1].lumber; const ev3 = [];
  ['b2-foe', 'b2-foe'].forEach((id, k)=>{ const free = [-1, 1].find(s=> !all(P[1]).some(x=> x.slot === s)); if(free != null) put(e, P, 1, id, free); });
  const L0 = P[1].lumber; e.bloomCopyPass(P, so, {}, ev3);
  ok(!ev3.some(x=> x.type === 'bloom' && x.uid === b.uid) && P[1].lumber === L0, `1. no free slot beside it: it waits, no Lumber paid (${full}, ${lum} -> ${P[1].lumber})`);
}
{ // a Parasite's bloom: the copy that hooks onto an enemy is a clone too
  const {e, P} = mk(); const foe = put(e, P, 2, 'b2-foe', 0); const b = put(e, P, 1, 'b2-para', 1); b.bloomKill = true;
  b.atk += 2; b.baseAtk += 2; b.hp -= 2;
  const ev = []; e.bloomCopyPass(P, so, {}, ev); const att = ev.find(x=> x.type === 'parasiteAttach' && x.bloom);
  ok(att && att.atk === 3 && att.hp === 5 && att.maxHp === 7, `1. the Parasite's clone: 3/5 of 7, as the unit (${att && att.atk + '/' + att.hp + '/' + att.maxHp})`);
}
{ // the text says so
  const T = require(path.join(ROOT, 'bramblewood-texts.js')).TEXT;
  ok(/clone/i.test(T['ui.bl-desc']) && /current/i.test(T['ui.bl-desc']) && !/\+1\/\+1/.test(T['ui.bl-desc']), '1. the Bloom text: a clone with its current stats');
  ok(/clone/i.test(T['ui.bl-desc-lumber']) && !/\+1\/\+1/.test(T['ui.bl-desc-lumber']), '1. the Lumber form too');
  ok(!/\+1\/\+1/.test(T['ui.bl-short']) && !/\+1\/\+1/.test(T['ui.bl-log']), '1. the short line and the log: no +1/+1');
}

console.log(`\nbloom2: ${n - fail}/${n} passed`);
process.exit(fail ? 1 : 0);
