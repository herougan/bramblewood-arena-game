#!/usr/bin/env node
// 2026-12-24 (package RANK1, owner 12-24 17:09 items 1-5): the rank module (bramblewood-rank.js + canonical/ranks.json): the ladder,
// the result formula (1v1 zero-sum, the Expedition's run score), the climb drift's signs, placement (3 games, the 4th when the 3
// disagree, the Tier 5 cap), the soft display and its reveal, the monthly reset map (the Expedition never resets), the guards,
// matchmaking bands and the record ramp, the casual pick, determinism and purity.
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..');
const R = require(path.join(ROOT, 'bramblewood-rank.js'));
const CFG = require(path.join(ROOT, 'canonical', 'ranks.json'));
const failures = [];
const check = (ok, msg)=>{ if(!ok) failures.push(msg); };
const near = (a, b, e)=> Math.abs(a - b) <= (e || 1e-9);
const win = (opp)=> ({kind: 'x', wins: 1, losses: 0, opponents: [opp]}), loss = (opp)=> ({kind: 'x', wins: 0, losses: 1, opponents: [opp]});
const placed = (kind, pts, extra)=> Object.assign(R.newState(kind, '2027-01'), {pts, placement: null, held: R.tierOf(pts), floor: 0}, extra || {});
function mulberry32(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// 1. The ladder: 10 tiers x 10 steps, the six RANK_TIERS names kept in order, the leaderboard band above Tier 10
{
  const L = CFG.ladder;
  check(L.tiers === 10 && L.steps === 10 && L.names.length === 10, 'ladder is 10 x 10 with 10 names');
  const old = ['Sprout', 'Sapling', 'Thicket', 'Heartwood', 'Elderwood', 'Starwood'], idx = old.map(n=> L.names.indexOf(n));
  check(idx.every((x, i)=> x >= 0 && (i === 0 || x > idx[i - 1])), `the six RANK_TIERS names stay, in order: ${idx}`);
  check(L.names[9] === 'Starwood', 'Starwood stays the top tier');
  const r = R.rankOf(455); check(r.tier === 5 && r.step === 6 && !r.top, `455 -> Tier 5 step 6 (${JSON.stringify(r)})`);
  check(R.rankOf(0).tier === 1 && R.rankOf(0).step === 1 && R.rankOf(999).tier === 10 && R.rankOf(999).step === 10, '0 and 999 are the ends');
  check(R.rankOf(1000).top && R.rankOf(1250).top, '1000+ is the leaderboard band');
  check(R.ptsOf({tier: 5, step: 6}) === 455 && R.ptsOf({pts: 1080}) === 1080, 'opponent ranks read mid-step; leaderboard points as is');
  const top = R.shown(placed('collection', 1080), {place: 7}); check(top.top && top.label === `${L.top.name} #7`, `top N label: ${top.label}`);
}

// 2. The result formula and the climb drift
{
  const th = CFG.climb.theta;
  check(JSON.stringify(th) === JSON.stringify([-10, -8, -5, -2, 0, 1, 1, 1, 2, 2]), 'climb drift is the owner\'s list');
  const signs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(t=> Math.sign(R.theta('collection', t)));
  check(JSON.stringify(signs) === JSON.stringify([-1, -1, -1, -1, 0, 1, 1, 1, 1, 1]), `break-even signs follow item 3: ${signs}`);
  const K = CFG.kinds.live.K, tau = CFG.kinds.live.tau;
  check(near(R.theta('live', 1), -10 * K / CFG.climb.unitK), 'theta scales with K / unitK');
  // Live is zero-sum (before the tax): E(a, b) + E(b, a) = 1; the two players' results sum to -2 tau
  [[400, 400], [300, 520], [800, 610]].forEach(([a, b])=>{
    check(near(R.expect1v1('live', a, b) + R.expect1v1('live', b, a), 1), `E symmetric at ${a} / ${b}`);
    const A = R.resultDelta('live', a, win({pts: b})), B = R.resultDelta('live', b, loss({pts: a}));
    check(near(A.elo + B.elo, -2 * tau, 1e-9), `live ${a} beats ${b}: ${A.elo.toFixed(3)} + ${B.elo.toFixed(3)} = -2 tau`);
  });
  check(R.resultDelta('live', 400, {wins: 0, losses: 0, opponents: [{pts: 400}]}) === null, 'a draw moves nothing');
  const c = CFG.kinds.collection, wEq = R.resultDelta('collection', 400, win({pts: 400}));
  check(near(wEq.elo, c.K * (1 - 1 / (1 + Math.exp(-c.edge))) - c.tau, 1e-9), 'a Collection win at equal rank = K (1 - sigma(edge)) - tau');
  check(R.resultDelta('collection', 400, win({pts: 600})).elo > R.resultDelta('collection', 400, win({pts: 300})).elo, 'beating a higher rank is worth more');
  // The Expedition: the run model, the score, E from ranks
  const d = R.runDist(0.5); check(near(d.reduce((a, b)=> a + b, 0), 1, 1e-9) && d.length === 11, 'run outcome distribution sums to 1 over 0-10 wins');
  check(near(R.runDist(1)[10], 1, 1e-9) && near(R.runDist(1e-9)[0], 1, 1e-6), 'p = 1 always reaches 10; p = 0 goes out at 0');
  check(R.runDist(0.7)[10] > R.runDist(0.6)[10] && R.runDist(0.6)[10] > R.runDist(0.5)[10], 'reach-10 rises with the fight chance');
  check([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].every(w=> R.runScore(w + 1) > R.runScore(w)) && R.runScore(0) === 0 && R.runScore(10) === 1, 'run score rises with every win, 0 to 1');
  const x10 = R.resultDelta('expedition', 500, {wentOutAt: 10, opponents: [{tier: 6, step: 1}]}), x0 = R.resultDelta('expedition', 500, {wentOutAt: 0, opponents: [{tier: 6, step: 1}]});
  check(x10.elo > 0 && x0.elo < 0, `a 10-win run gains, a 0-win run loses (${x10.elo.toFixed(1)}, ${x0.elo.toFixed(1)})`);
  check(R.expectRun(500, 700) < R.expectRun(500, 500) && R.expectRun(500, 500) < R.expectRun(500, 300), 'E falls as the opponents\' rank rises');
  check(near(R.expectRun(400, 400), R.runDist(CFG.kinds.expedition.p0).reduce((a, x, w)=> a + x * R.runScore(w), 0), 1e-9), 'E at equal ranks is the par run (p0)');
}

// 3. Placement: 3 games, a 4th when the 3 disagree, the Tier 5 cap, the soft display
{
  const play = (kind, seq)=>{ let s = R.newState(kind, '2027-01'); const log = [];
    for(const x of seq){ const nx = R.placementNext(s); if(!nx) break; log.push(nx.pts);
      const rec = kind === 'expedition' ? {wentOutAt: x, opponents: []} : (x ? win({pts: nx.pts}) : loss({pts: nx.pts}));
      s = R.applyResult(s, rec).state; }
    return {s, log}; };
  ['WWW', 'LWW', 'WLL', 'LLL'].forEach(p=>{ const {s} = play('collection', [...p].map(c=> c === 'W' ? 1 : 0)); check(s.pts != null, `${p}: placed after 3`); });
  ['WWL', 'WLW', 'LWL', 'LLW'].forEach(p=>{ const a = play('collection', [...p].map(c=> c === 'W' ? 1 : 0));
    check(a.s.pts == null && R.placementStatus(a.s).final && R.shown(a.s).need === 4, `${p}: the 2nd and 3rd split -> a 4th, final game`);
    const b = play('collection', [...p, 'W'].map(c=> c === 'W' ? 1 : 0)); check(b.s.pts != null, `${p}W: placed after the 4th`); });
  const st = play('collection', [1, 1]).log; check(st[1] > st[0], 'the staircase raises the next opponent after a win');
  check(play('expedition', [6, 6, 6]).s.pts != null && play('expedition', [6, 5, 7]).s.pts != null, 'Expedition: close runs place after 3');
  const x = play('expedition', [9, 2, 6]); check(x.s.pts == null && R.placementStatus(x.s).final, 'Expedition: 9, 2, 6 (spread 5+) -> a 4th run');
  check(play('expedition', [9, 2, 6, 6]).s.pts != null, 'Expedition: placed after the 4th run');
  const best = play('collection', [1, 1, 1]).s, bestX = play('expedition', [10, 10, 10]).s;
  check(best.pts <= CFG.placement.cap && R.tierOf(best.pts) <= 5 && R.tierOf(bestX.pts) <= 5, `no one places above Tier 5 (${best.pts}, ${bestX.pts})`);
  const low = play('collection', [0, 0, 0]).s, sh = R.shown(low);
  check(!!low.soft && sh.soft && sh.tier === 1 && sh.step === null && sh.label === CFG.ladder.names[0], `the bottom placement shows plain Tier 1: ${JSON.stringify(sh)}`);
  check(!best.soft && R.shown(best).step != null, 'a high placement shows its tier and step');
  // The reveal: the step shows the first time it moves, even when the move is down
  const soft = Object.assign(placed('collection', 335, {floor: 300}), {soft: {step: R.stepIndex(335)}});
  const down = R.applyResult(soft, loss({pts: 380})); // Tier 4: theta -2.5 x; a loss moves the step down
  check(R.stepIndex(down.state.pts) < R.stepIndex(335) && down.reveal && !down.state.soft && R.shown(down.state).step != null, 'a step down reveals the step (reads as gaining one)');
  check(!down.demoted, 'a reveal is never shown as a demotion');
  const flat = Object.assign(placed('collection', 300, {floor: 300}), {soft: {step: R.stepIndex(300)}}), f2 = R.applyResult(flat, loss({pts: 400}));
  check(f2.state.pts === 300 && !f2.reveal && R.shown(f2.state).soft, 'no step move (held at the floor): still plain Tier 1');
}

// 4. The monthly soft reset: 8-10 -> 5, 6-7 -> 4, 5 -> 3, 4 -> 2, 3 -> 1, 1-2 -> placement; the Expedition never resets
{
  const want = {10: 5, 9: 5, 8: 5, 7: 4, 6: 4, 5: 3, 4: 2, 3: 1};
  Object.keys(want).forEach(t=>{ [1, 5, 10].forEach(step=>{
    const s = R.softReset(placed('collection', R.ptsOf({tier: +t, step}))); check(R.tierOf(s.pts) === want[t], `reset: Tier ${t} step ${step} -> Tier ${R.tierOf(s.pts)}, want ${want[t]}`); }); });
  [1, 2].forEach(t=>{ const s = R.softReset(placed('live', R.ptsOf({tier: t, step: 5}))); check(s.pts == null && s.placement && s.placement.games.length === 0, `reset: Tier ${t} -> placement`); });
  const topR = R.softReset(placed('collection', 1100)); check(R.rankOf(topR.pts).tier === 5 && R.rankOf(topR.pts).step === 10, 'reset: the top band -> Tier 5 step 10');
  const order = [1, 5, 10].map(step=> R.softReset(placed('collection', R.ptsOf({tier: 9, step}))).pts); check(order[0] < order[1] && order[1] < order[2], 'reset keeps the order inside a band');
  const r8 = R.softReset(placed('collection', 850)); check(r8.bonusUntil === 750, `reset bonus runs until one tier under where you were (${r8.bonusUntil})`);
  const ex = placed('expedition', 850), exR = R.ensureSeason(Object.assign(ex, {season: '2027-01'}), '2027-04'); check(exR.pts === 850, 'the Expedition never resets');
  const c = Object.assign(placed('collection', 950), {season: '2027-01'});
  check(R.ensureSeason(c, '2027-01').pts === 950, 'same month: no reset');
  check(R.tierOf(R.ensureSeason(c, '2027-02').pts) === 5, 'next month: one reset (10 -> 5)');
  check(R.tierOf(R.ensureSeason(c, '2027-04').pts) === 1, 'three months away: three resets (10 -> 5 -> 3 -> 1)');
  check(R.ensureSeason(c, '2027-05').pts == null, 'four months away: placement');
}

// 5. Guards: floors, the shield after a promotion, the hold, the streak and the reset bonus
{
  const f = R.applyResult(placed('collection', 302, {floor: 300}), loss({pts: 450})); check(f.state.pts === 300, `the Tier 4 floor holds (${f.state.pts})`);
  const sh = R.applyResult(placed('collection', 498), win({pts: 498})); check(R.tierOf(sh.state.pts) === 6 && sh.state.shield === CFG.guards.shieldGames && sh.promoted, 'a promotion starts the shield');
  const s2 = R.applyResult(Object.assign(placed('collection', 503), {shield: 2}), loss({pts: 700})); check(s2.state.pts === 500 && s2.state.shield === 1, 'the shield keeps you in the tier');
  const hold = R.applyResult(Object.assign(placed('collection', 505), {held: 6}), loss({pts: 505}));
  check(hold.state.pts < 500 && R.shown(hold.state).tier === 6 && R.shown(hold.state).step === 1 && !hold.demoted, 'just under the floor the shown tier holds at step 1');
  const drop = R.applyResult(Object.assign(placed('collection', 500 - CFG.guards.holdMargin + 2), {held: 6}), loss({pts: 520}));
  check(R.shown(drop.state).tier === 5 && drop.demoted, 'past the hold margin the drop shows');
  let st = placed('collection', 520); const gains = [];
  for(let i = 0; i < 3; i++){ const r = R.applyResult(st, win({pts: st.pts})); gains.push(r.bonus); st = r.state; }
  check(gains[0] === 0 && gains[1] === 0 && near(gains[2], CFG.guards.streak.bonusK * CFG.kinds.collection.K), `the 3rd win in a row adds the streak bonus (${gains})`);
  const hi = Object.assign(placed('collection', 750), {streak: 5}); check(R.applyResult(hi, win({pts: 750})).bonus === 0, 'no streak bonus from Tier 8');
  const rb = R.applyResult(Object.assign(placed('collection', 450), {bonusUntil: 700}), win({pts: 450})), plain = R.applyResult(placed('collection', 450), win({pts: 450}));
  check(near(rb.delta, plain.delta * CFG.guards.resetBonus.mult), 'after a reset a win counts double until you are back');
  const lossRb = R.applyResult(Object.assign(placed('collection', 450), {bonusUntil: 700}), loss({pts: 450})), lossPlain = R.applyResult(placed('collection', 450), loss({pts: 450}));
  check(near(lossRb.delta, lossPlain.delta), 'the reset bonus never touches losses');
}

// 6. Matchmaking bands: mostly your tier; Live widens with the wait; the Expedition's record ramp
{
  const s = placed('live', 555);
  const b0 = R.matchBand(s, {waitSec: 0}), b1 = R.matchBand(s, {waitSec: 20}), b3 = R.matchBand(s, {waitSec: 50});
  check(b0.lo === 6 && b0.hi === 6 && !b0.ghost, 'live: own tier first');
  check(b1.lo === 5 && b1.hi === 7 && b3.ghost, 'live: widens with the wait; a stranger ghost after 45 s');
  const a = R.matchBand(placed('collection', 555)); check(a.own > a.near && a.lo === 5 && a.hi === 7, 'async: own tier weighted, neighbours by near');
  const x = placed('expedition', 555); const tiers = [0, 2, 3, 4, 5, 9].map(w=> R.matchBand(x, {wins: w}).tier);
  check(JSON.stringify(tiers) === JSON.stringify([4, 4, 5, 5, 6, 6]), `Expedition ramp (wins 0-2: 2 below, 3-4: 1 below, then own): ${tiers}`);
  check(R.matchBand(placed('expedition', 50), {wins: 0}).tier === 1, 'the ramp stops at Tier 1');
}

// 7. The casual pool: own hidden rating; a random recent run of the stage, newer more often, seeded
{
  check(near(R.casualUpdate(1500, 1500, 1), 1500 + CFG.casual.K / 2), 'casual rating: plain Elo');
  const day = 864e5, now = 100 * day, pool = [{id: 'old', stage: 4, at: now - 20 * day}, {id: 'mid', stage: 4, at: now - 3 * day}, {id: 'new', stage: 4, at: now}, {id: 's5', stage: 5, at: now}];
  const pick = seed=>{ const r = mulberry32(seed), c = {}; for(let i = 0; i < 4000; i++){ const e = R.casualPick(pool, 4, r, now); c[e.id] = (c[e.id] || 0) + 1; } return c; };
  const c1 = pick(9), c2 = pick(9);
  check(JSON.stringify(c1) === JSON.stringify(c2), 'casual pick is deterministic for a seed');
  check(!c1.s5 && c1.new > c1.mid && c1.mid > c1.old && c1.old > 0, `casual pick: the stage only, recency-biased (${JSON.stringify(c1)})`);
  check(R.casualPick(pool, 7, mulberry32(1), now).stage === 5, 'no run at that stage: the nearest stage');
  check(R.casualPick([], 4, mulberry32(1), now) === null, 'an empty pool picks nothing');
}

// 8. Determinism and purity: the same results give the same states; inputs are never changed
{
  const runSeq = seed=>{ const r = mulberry32(seed); let s = R.newState('collection', '2027-01'), x = R.newState('expedition', '2027-01'); const trail = [];
    for(let i = 0; i < 300; i++){
      const opp = {pts: Math.floor(r() * 900)}, u = r();
      if(i % 60 === 59) s = R.ensureSeason(s, `2027-0${2 + Math.floor(i / 60)}`);
      const before = JSON.stringify(s), res = R.applyResult(s, u < 0.03 ? {wins: 0, losses: 0, opponents: [opp]} : u < 0.55 ? win(opp) : loss(opp));
      check(JSON.stringify(s) === before, 'applyResult never changes its input state'); s = res.state;
      if(i % 10 === 0){ const xr = R.applyResult(x, {wentOutAt: Math.floor(r() * 11), opponents: [{pts: Math.floor(r() * 900)}]}); x = xr.state; }
      trail.push(s.pts, x.pts);
    }
    return JSON.stringify({s, x, trail}); };
  check(runSeq(42) === runSeq(42), 'the same seed and results replay to the same states');
  check(runSeq(42) !== runSeq(43), 'a different seed differs');
  const src = require('fs').readFileSync(path.join(ROOT, 'bramblewood-rank.js'), 'utf8');
  const code = src.split('\n').filter(l=> !/^\s*\/\//.test(l)).join('\n'); // comments aside
  check(!/Math\.random|Date\.now|new Date|document\.|window\.|setTimeout|setInterval/.test(code), 'the module reads no clock, no Math.random and no DOM');
}

// 9. RANK1 review (12-24): the run cache never depends on call order; bad opponent records can't make points NaN; the loss cap
//    acts after the drift; last month's peak survives the reset for the payout; per-kind soft cuts
{
  const fresh = (p)=>{ delete require.cache[require.resolve(path.join(ROOT, 'bramblewood-rank.js'))]; return require(path.join(ROOT, 'bramblewood-rank.js')); };
  const A = fresh(); const a1 = JSON.stringify(A.runDist(0.71226)); A.runDist(0.71234);
  const B = fresh(); B.runDist(0.71234); const b1 = JSON.stringify(B.runDist(0.71226));
  check(a1 === b1 && a1 === JSON.stringify(A.runDist(0.71226)), 'runDist gives the same answer in either call order');
  const C = fresh(); let s1 = C.newState('expedition', '2027-01'); [6, 5, 7].forEach(w=> s1 = C.applyResult(s1, {wentOutAt: w, opponents: [{pts: 333.3}]}).state);
  const D = fresh(); for(let x = 0; x <= 1200; x += 7) D.runDist(D.fightChance(x + 3.7, 333.3));
  let s2 = D.newState('expedition', '2027-01'); [6, 5, 7].forEach(w=> s2 = D.applyResult(s2, {wentOutAt: w, opponents: [{pts: 333.3}]}).state);
  check(s1.pts === s2.pts && s1.est === s2.est, `placement does not depend on the cache's history (${s1.est} / ${s2.est})`);
  const Rr = fresh();
  const bad = [{tier: 'x', step: 2}, null, {pts: 'abc'}, {}, {tier: 6, step: 1}];
  const r = Rr.resultDelta('collection', 450, {wins: 1, losses: 0, opponents: bad});
  check(Number.isFinite(r.elo) && near(r.elo, Rr.resultDelta('collection', 450, win({tier: 6, step: 1})).elo), 'bad opponent ranks are dropped, the good one counts');
  const allBad = Rr.applyResult(placed('collection', 450), {wins: 1, losses: 0, opponents: [{tier: NaN, step: 1}, {}]});
  check(Number.isFinite(allBad.state.pts), 'only bad opponent ranks: your own points stand in (no NaN)');
  const xr = Rr.applyResult(placed('expedition', 850), {wentOutAt: 0, opponents: [{pts: 850}]});
  check(near(xr.delta, -CFG.kinds.expedition.lossCap) && xr.elo < -CFG.kinds.expedition.lossCap, `a 0-win run at Tier 9 moves exactly -lossCap, drift included (${xr.delta.toFixed(1)}; result ${xr.elo.toFixed(1)})`);
  const pk = Object.assign(placed('collection', 750), {season: '2027-01', peak: 9}), nx = Rr.ensureSeason(pk, '2027-02');
  check(nx.lastPeak && nx.lastPeak.season === '2027-01' && nx.lastPeak.peak === 9 && nx.peak === 5, 'the reset keeps last month\'s peak for the payout');
  const xp = Rr.ensureSeason(Object.assign(placed('expedition', 650), {season: '2027-01', peak: 8}), '2027-02');
  check(xp.lastPeak.peak === 8 && xp.peak === 7 && xp.pts === 650, 'the Expedition: a new month starts a new peak, points unchanged');
  const placeAt = (kind, mu)=>{ let st = R.newState(kind, '2027-01'); st.placement.prior = {mu, sd: 1}; // a tight prior: the estimate stays at mu
    for(let i = 0; i < 3; i++) st = R.applyResult(st, win({pts: R.placementNext(st).pts})).state; return st; };
  const lv = placeAt('live', 419), cl = placeAt('collection', 419);
  check(lv.pts != null && cl.pts != null && lv.est >= CFG.kinds.collection.softBelow && lv.est < CFG.kinds.live.softBelow && !!lv.soft && !cl.soft, `soft-display cuts are per kind (Live ${CFG.kinds.live.softBelow}: soft; Collection ${CFG.kinds.collection.softBelow}: not)`);
}

if(failures.length){ console.log(`rank1: ${failures.length} failure(s)`); failures.forEach(f=> console.log('  - ' + f)); process.exit(1); }
console.log('rank1: all checks passed');
