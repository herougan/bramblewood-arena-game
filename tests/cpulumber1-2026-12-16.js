// CPU-LUMBER1 (2026-12-16, from DECKS1's leader screen): a seat the engine plays for you (leaderPlan: Auto-play, the sims' reference player,
// a PvP ghost) pitches for its leader only when that pitch pays for it this turn, and no longer keeps its Lumber for it (FIX6's hold of up
// to AI_PLAN_TURNS turns of free cards only is gone). Before, a 4-Lumber dragon 3 short held its play back and was still not paid; its deck
// won 13% where the same deck with no leader won 44% (tools/cpu/lumber1_2026_12_16.js). The CPU's own leaders keep LEAD-4.
'use strict';
const path = require('path'), fs = require('fs');
const H = require('./lib/harness.js'), D = H.loadCardDefs(), E = H.Engine;
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✓ ' + m); } else { fail++; console.log('  ✗ ' + m); } };

// One turn of seat 1 (Smart CPU, the game's aim on) with this hand, Lumber and leader; seat 2 has an empty board.
function turn(hand, lumber, leader, plan, seed, hqPct) {
  const eng = E.makeSimEngine(D, H.seededRng(seed || 11), { recordEvents: true, battleMode: 'open', aiAim: true, aiLevel: 1 });
  const P = { 1: eng.newPlayer(1, { 'river-carp': 10 }, null), 2: eng.newPlayer(2, { 'river-carp': 10 }, null) };
  P[1].hand = hand.map((id, i) => ({ uid: 'h' + i, defId: id })); P[1].lumber = lumber; P[1].loopCards = []; P[2].loopCards = [];
  if (leader) { P[1].reserveLeaders = [leader]; if (plan) P[1].leaderPlan = true; }
  if (hqPct != null) P[1].hq.hp = Math.floor(P[1].hq.maxHp * hqPct);
  [1, 2].forEach(p => { P[p].playedThisTurn = false; P[p].discardUsedThisTurn = false; });
  const ev = []; eng.aiTakeTurn(P, H.sideOf, 1, {}, ev);
  const plays = ev.filter(e => e.type === 'play' && e.side === 'A');
  return { P, plays, leaderOut: plays.some(e => e.leader), handPlayed: plays.filter(e => !e.leader).map(e => e.defId), pitched: !!P[1].discardUsedThisTurn, lumber: P[1].lumber };
}
const cost = id => D[id].cost || 0;
console.log('cpulumber1: the leaderPlan seat and its leader');
ok(cost('green-dragon') === 4 && cost('thistle-baron') === 1 && cost('savanna-cheetah') === 1 && cost('millipede-hauler') === 1, 'cards: Green Dragon 4 Lumber, Thistle Baron / Savanna Cheetah / Millipede Hauler 1');

// a) the reported case: a 4-Lumber leader 3 short, a hand of 1-Lumber cards: it spends (plays a card), no pitch for the dragon, no hold
{ const t = turn(['savanna-cheetah', 'millipede-hauler'], 1, 'green-dragon', true);
  ok(t.handPlayed.length === 1 && !t.leaderOut, `a 4-Lumber leader 3 short: it plays a hand card this turn (was: held for the dragon, nothing played) [${t.handPlayed}]`);
  ok(!t.pitched, 'and pitches nothing for a leader one pitch cannot pay'); }
// b) 1 short: the pitch pays for it, so it pitches and the leader comes down this turn (FIX6's point, kept)
{ const t = turn(['savanna-cheetah', 'millipede-hauler', 'river-carp'], 3, 'green-dragon', true);
  ok(t.pitched && t.leaderOut, `a 4-Lumber leader 1 short: it pitches and the leader comes down this turn (Lumber left ${t.lumber})`); }
// c) a cost-1 leader with no Lumber: pitched for and out on the first turn, as before (the Drowned Matriarch case)
{ const t = turn(['savanna-cheetah', 'millipede-hauler', 'river-carp'], 0, 'thistle-baron', true);
  ok(t.pitched && t.leaderOut, 'a cost-1 leader with no Lumber: pitched for and summoned this turn'); }
// c2) the board gate: one pitch short, but its bramble under 40% (aiLosingBadly): no pitch for the leader; at full Health the same turn pitches for it
{ const free = ['river-carp', 'bee-drone', 'raven-scout'], low = turn(free, 0, 'thistle-baron', true, 11, 0.3), full = turn(free, 0, 'thistle-baron', true, 11, 1);
  ok(low.P[1].hq.hp / low.P[1].hq.maxHp < 0.4 && !low.pitched && !low.leaderOut && low.handPlayed.length === 1, `losing badly (bramble ${low.P[1].hq.hp}/${low.P[1].hq.maxHp}), 1 short: no pitch for the leader, it plays a hand card [${low.handPlayed}]`);
  ok(full.pitched && full.leaderOut, 'the same turn at full Health: it pitches and the leader comes down'); }
// d) payable at the start of the turn: out at once (unchanged)
{ const t = turn(['savanna-cheetah', 'millipede-hauler'], 4, 'green-dragon', true);
  ok(t.leaderOut && !t.handPlayed.length, 'a leader it can pay for comes out as the turn\'s play'); }
// e) the CPU's own leader (no leaderPlan): LEAD-4's rule, never pitched for
{ const t = turn(['savanna-cheetah', 'millipede-hauler', 'river-carp'], 0, 'thistle-baron', false);
  ok(!t.leaderOut, 'the CPU\'s own leader (no leaderPlan) is not pitched for (LEAD-4)'); }
// f) the same seed gives the same turn
{ const a = turn(['savanna-cheetah', 'millipede-hauler', 'river-carp'], 1, 'green-dragon', true, 5), b = turn(['savanna-cheetah', 'millipede-hauler', 'river-carp'], 1, 'green-dragon', true, 5);
  ok(JSON.stringify(a.plays) === JSON.stringify(b.plays) && a.lumber === b.lumber, 'deterministic for a seed'); }

// g) the code: the gather reads 1 short and the board; the hold is gone
{ const eng = fs.readFileSync(path.join(H.ROOT, 'bramblewood-engine.js'), 'utf8');
  ok(/aiResourceGap\(ai, id\) <= 1 && !aiLosingBadly\(players, aiId\)\) \|\| null;/.test(eng), 'aiLeaderToGather: 1 short, not while losing the board badly');
  ok(!/_leadHold/.test(eng), 'no Lumber kept for a leader (FIX6\'s _leadHold is gone)');
  ok(fs.existsSync(path.join(H.ROOT, 'tools/cpu/lumber1_2026_12_16.js')), 'the measuring tool is in the repo');
  ok(/CPU-LUMBER1/.test(fs.readFileSync(path.join(H.ROOT, 'docs/CHANGELOG.md'), 'utf8')), 'CHANGELOG entry'); }

console.log(`\n${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
