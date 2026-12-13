#!/usr/bin/env node
// 2026-12-11 (package ENG1211, ENGHASTE1): Hasten's Quick lasts only while the Hasten unit lives. A death recomputes who is Quick at once
// (removeDeadCards -> computeSpeeds): a Hasten unit killed in the play phase leaves its neighbour without Quick before combat; one dying to its Poison
// tick as combat starts leaves that neighbour swinging at Speed 0; a living Hasten keeps its neighbours Quick.
//   node tests/enghaste1-2026-12-11.js
// Reads: bramblewood-engine.js, canonical/cards.json, bramblewood-budget.js
'use strict';
const H = require('./lib/harness.js');
const E = H.Engine, defs = Object.assign({}, H.loadCardDefs());
// no card carries Hasten (effects.haste) today: two test units (an Acorn Chipmunk's body)
const base = defs['acorn-chipmunk'];
defs['test-hasten'] = Object.assign({}, base, {id: 'test-hasten', effects: {hasteAura: true}}); // 2026-12-12 (SKNEW1, TOKSK1): the always-on Hasten is the {when: aura} kind
defs['test-quick'] = Object.assign({}, base, {id: 'test-quick', effects: {quick: true}}); // the control's Quick foe
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };

// a slot board (open mode): cards at exact slots, Ready (Wait 0); o.atk / o.hp override
function board(A, B, seed){
  const eng = E.makeSimEngine(defs, E.mulberry32(seed || 7), {recordEvents: true, battleMode: 'open'});
  const players = {1: eng.newPlayer(1, {}), 2: eng.newPlayer(2, {})};
  const put = (pid, list)=> list.forEach(o=>{ const c = eng.makeBoardCard(o.id); c.wait = 0; c.slot = o.slot;
    if(o.atk != null){ c.atk = c.baseAtk = o.atk; } if(o.hp != null){ c.hp = c.maxHp = o.hp; }
    players[pid].row[o.slot < 0 ? 'left' : o.slot > 0 ? 'right' : 'center'].push(c); });
  put(1, A); put(2, B); eng.syncSlots(players[1]); eng.syncSlots(players[2]);
  eng.syncPhaseStats(players, H.sideOf, []); // round start: Speed and Quick worked out
  const at = (pid, sl)=> eng.allBoardCards(players[pid]).find(c=> c.slot === sl);
  return {eng, players, at};
}

// ---- 1. play phase: the Hasten unit dies (a spell, a hazard), its neighbour is no longer Quick before combat
{ const b = board([{id: 'test-hasten', slot: 0}, {id: 'acorn-chipmunk', slot: 1}, {id: 'acorn-chipmunk', slot: 3}], [{id: 'acorn-chipmunk', slot: 0}]);
  const h = b.at(1, 0), nb = b.at(1, 1), far = b.at(1, 3);
  ok(h._hasteQuick && nb._hasteQuick && !far._hasteQuick, 'round start: the Hasten unit and its neighbour are Quick, the unit two slots off is not');
  ok(b.eng.swingSpeedOf(nb) === 2, 'the neighbour swings at Speed 2 (' + b.eng.swingSpeedOf(nb) + ')');
  h.hp = 0; b.eng.removeDeadCards(b.players, H.sideOf, {}, {}, []);
  ok(!b.eng.allBoardCards(b.players[1]).includes(h), 'the Hasten unit is gone');
  ok(!nb._hasteQuick && b.eng.swingSpeedOf(nb) === 0, 'after its death, before combat: the neighbour is not Quick (Speed ' + b.eng.swingSpeedOf(nb) + ')'); }

// ---- 2. a living Hasten keeps its neighbours Quick when another unit dies
{ const b = board([{id: 'acorn-chipmunk', slot: -2}, {id: 'test-hasten', slot: 0}, {id: 'acorn-chipmunk', slot: 1}], [{id: 'acorn-chipmunk', slot: 0}]);
  const h = b.at(1, 0), nb = b.at(1, 1), other = b.at(1, -2);
  other.hp = 0; b.eng.removeDeadCards(b.players, H.sideOf, {}, {}, []);
  ok(h._hasteQuick && nb._hasteQuick && b.eng.swingSpeedOf(nb) === 2, 'a living Hasten: it and its neighbour stay Quick after another unit dies'); }

// ---- 3. round start: the Hasten unit dies to its Poison tick (after combat's own sync); its neighbour then swings at Speed 0, after a foe
// further left. (A Quick foe killing it in a duel was already right: Championed re-syncs; a tick, a shot or a side hit did not.)
{ const order = seed=>{ const b = board([{id: 'test-hasten', slot: 0, hp: 1}, {id: 'acorn-chipmunk', slot: 1, hp: 30}], [{id: 'acorn-chipmunk', slot: -1, hp: 30}], seed);
    const h = b.at(1, 0), nb = b.at(1, 1), plain = b.at(2, -1), ev = []; h.poison = 3;
    b.eng.resolveCombat(b.players, H.sideOf, {}, ev, 2);
    const first = uid=> ev.findIndex(e=> e.attUid === uid && (e.type === 'hit' || e.type === 'hitHQ'));
    return {died: ev.some(e=> e.type === 'death' && e.uid === h.uid), plain: first(plain.uid), nb: first(nb.uid)}; };
  let good = 0, seen = []; for(let s = 1; s <= 8; s++){ const o = order(100 + s); seen.push(o.plain + '<' + o.nb); if(o.died && o.plain >= 0 && o.nb > o.plain) good++; }
  ok(good === 8, 'the Hasten unit dies to Poison as combat starts; its neighbour swings after the plain foe to its left (8 of 8 seeds: ' + good + '; ' + seen.slice(0, 3).join(' ') + ')'); }

// ---- 4. control: with the Hasten unit alive through the round, the neighbour swings before the plain foe (Quick, Speed 2)
{ const b = board([{id: 'test-hasten', slot: 0, hp: 30, atk: 1}, {id: 'acorn-chipmunk', slot: 1, hp: 30}], [{id: 'test-quick', slot: 0, atk: 1, hp: 30}, {id: 'acorn-chipmunk', slot: -1, hp: 30}], 101);
  const nb = b.at(1, 1), plain = b.at(2, -1), ev = [];
  b.eng.resolveCombat(b.players, H.sideOf, {}, ev, 2);
  const first = uid=> ev.findIndex(e=> e.attUid === uid && (e.type === 'hit' || e.type === 'hitHQ'));
  ok(first(nb.uid) >= 0 && first(nb.uid) < first(plain.uid), 'control: the Hasten unit lives, so its neighbour (Quick) swings before the plain foe (' + first(nb.uid) + ' < ' + first(plain.uid) + ')'); }

console.log(`enghaste1: ${n - fail}/${n} checks passed`);
process.exit(fail ? 1 : 0);
