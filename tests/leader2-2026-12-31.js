#!/usr/bin/env node
// 2026-12-31 (LEADER2, LEADER2-1): a seat the engine plays for a person (leaderPlan: Auto-play, the sims' reference player, a PvP ghost) weighs its leader with its hand: one more option of the turn's
// one play. Before, a payable leader always came out first, so the free Wandering Traveller took turn 1 from a better card and cost its deck about 8 points (docs/balance/leader1/).
'use strict';
const H = require('./lib/harness.js'), D = Object.assign({}, H.loadCardDefs()), E = H.Engine; let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  x ' + m); } };
const unit = (id, attack, health, cost, wait) => { D[id] = { id, name: id, attack, health, cost, wait, rarity: 'rare', effects: {} }; return id; };
const big = unit('t-big', 6, 20, 0, 0), small = unit('t-small', 1, 1, 0, 0), lead = unit('t-lead', 2, 8, 0, 2), boss = unit('t-boss', 5, 16, 0, 0), dear = unit('t-dear', 6, 20, 3, 0);
function turn(hand, leader, level, plan, seed) {
  const eng = E.makeSimEngine(D, H.seededRng(seed), { recordEvents: true, battleMode: 'open', aiAim: true, aiLevel: level }), P = { 1: eng.newPlayer(1, { [small]: 10 }, null), 2: eng.newPlayer(2, { [small]: 10 }, null) };
  P[1].hand = hand.map((id, i) => ({ uid: 'h' + i, defId: id })); P[1].loopCards = []; P[2].loopCards = []; P[1].reserveLeaders = [leader]; if (plan) P[1].leaderPlan = true;
  [1, 2].forEach(p => { P[p].playedThisTurn = false; P[p].discardUsedThisTurn = false; }); const ev = []; eng.aiTakeTurn(P, H.sideOf, 1, {}, ev);
  const plays = ev.filter(e => e.type === 'play' && e.side === 'A'); return { led: plays.some(e => e.leader), ids: plays.map(e => e.defId), left: P[1].reserveLeaders.length, sig: JSON.stringify(ev) };
}
const S = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], n = (...a) => S.filter(s => turn(...a, s).led).length;
for (const lv of [0, 1, 2, 3]) {
  ok(n([big, small], lead, lv, true) === 0, `level ${lv}: a 6/20 in hand goes before a free 2/8 leader with Wait 2`);
  ok(n([small, small], boss, lv, true) === 10, `level ${lv}: a 5/16 leader goes before a hand of 1/1s`);
  ok(n([dear], lead, lv, true) === 10, `level ${lv}: with nothing payable in hand the leader comes out`);
}
{ const t = turn([small], boss, 1, true, 3); ok(t.ids.length === 1 && t.left === 0, 'it takes the turn\'s play and leaves the reserve'); ok(turn([small], boss, 1, true, 3).sig === t.sig, 'the same seed plays the same turn'); }
{ const k = Array.from({ length: 200 }, (_, i) => turn([big, small], lead, 1, false, 100 + i).led).filter(Boolean).length; ok(k > 40 && k < 100, `the CPU's own leader keeps LEAD-4's 35% roll (${k} of 200)`); }
console.log(`leader2: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
