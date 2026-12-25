// ============================================================================
// Bramblewood ranks (2026-12-24, package RANK1; design: docs/design/rank1-2026-12-24.md; constants: canonical/ranks.json, tuned by
// tools/rank/sim.js). One rank system for the three PvP kinds: Collection PvP (async strangers), Live Ranked and the Expedition (runs).
// Pure and DOM-free: global `BramblewoodRank` in a page, require()'d in Node. Not loaded by the page yet (DESIGN6B draws the screens).
// Every call returns a new state; nothing here reads a clock or Math.random (casualPick takes the caller's seeded rnd).
//   Points: 10 a step, 100 a tier; Tier 10 tops out at 1000, above which the top N show as the leaderboard band.
//   Result ("Elo") formula: elo = K (S - E) - tau, E from your points and the opponents' only (the Expedition: S from the wins you went
//   out at). A climb drift by tier rides on top (owner 12-24 17:09 item 3), then the guards (floors, shield, hold, streak, reset bonus).
// ============================================================================
(function(root){
'use strict';
let CFG = null;
try{ if(typeof require === 'function') CFG = require('./canonical/ranks.json'); }catch(e){ CFG = null; }
if(!CFG && root && root.BRAMBLEWOOD_RANKS) CFG = root.BRAMBLEWOOD_RANKS;
const cache = {dist: new Map(), exp: new Map()};
function configure(cfg){ CFG = cfg; cache.dist.clear(); cache.exp.clear(); return api; }
function config(){ return CFG; }

const LN10 = Math.log(10), sig = x=> 1 / (1 + Math.exp(-x)), logit = p=> Math.log(p / (1 - p));
const clamp = (x, a, b)=> Math.max(a, Math.min(b, x));
const kindOf = kind=>{ const k = CFG.kinds[kind]; if(!k) throw new Error('unknown rank kind: ' + kind); return k; };
const stepPts = ()=> CFG.ladder.stepPts, tierPts = ()=> CFG.ladder.steps * CFG.ladder.stepPts, topPts = ()=> CFG.ladder.tiers * tierPts();

// ---- The ladder ----
function rankOf(pts){
  const p = Math.max(0, Number(pts) || 0);
  if(p >= topPts()) return {tier: CFG.ladder.tiers, step: CFG.ladder.steps, top: true};
  return {tier: Math.floor(p / tierPts()) + 1, step: Math.floor((p % tierPts()) / stepPts()) + 1, top: false};
}
const tierOf = pts=> rankOf(pts).tier;
const stepIndex = pts=> Math.floor(clamp(Number(pts) || 0, 0, topPts() - 1) / stepPts()); // 0..99
const tierFloor = tier=> (tier - 1) * tierPts();
// An opponent given as {tier, step} sits mid-step; {pts} (a leaderboard player) is used as is.
function ptsOf(r){ if(r && Number.isFinite(r.pts)) return r.pts; if(!r || !Number.isFinite(r.tier) || !Number.isFinite(r.step)) return NaN;
  return tierFloor(r.tier) + (r.step - 1) * stepPts() + stepPts() / 2; }
function oppMean(opps, fallback){ const xs = (opps || []).filter(Boolean).map(ptsOf).filter(Number.isFinite); return xs.length ? xs.reduce((a, b)=> a + b, 0) / xs.length : fallback; }

// ---- The result formula ----
// The climb drift (item 3): theta[tier] is the average result per game (in the owner's units, K = unitK) a player needs to climb out of
// that tier; theta = K (w - 1/2) with w the win share needed against your own tier: 0, 10, 25, 40, 50, 55, 55, 55, 60, 60 %.
// A kind may set thetaScale (owner units -> its points) instead of K / unitK (the Expedition: a run is not a 1v1 game).
function theta(kind, tier){ const k = kindOf(kind); return CFG.climb.theta[clamp(tier, 1, CFG.ladder.tiers) - 1] * (k.thetaScale != null ? k.thetaScale : k.K / CFG.climb.unitK); }
// 1v1: the chance to win against that rank; `edge` is the kind's measured lean (a human against a CPU-played stranger deck wins more).
function expect1v1(kind, me, opp){ const k = kindOf(kind); return sig(LN10 * (me - opp) / k.W + (k.edge || 0)); }
// The Expedition: a run's wins with a fixed chance p a fight (3 hearts, a heart back on the 3rd win, done at 10; draws count for nothing).
function runDist(p0){
  const key = Math.round(clamp(p0, 0, 1) * 1e4); if(cache.dist.has(key)) return cache.dist.get(key);
  const p = key / 1e4; // RANK1 review (12-24): computed from the key, so a result never depends on which call warmed the cache
  const R = CFG.kinds.expedition.run, H = R.hearts, N = R.winTo, out = new Array(N + 1).fill(0);
  let cur = [{w: 0, h: H, pr: 1}];
  while(cur.length){
    const nxt = new Map();
    const add = (w, h, pr)=>{ const k = w * 16 + h; nxt.set(k, (nxt.get(k) || 0) + pr); };
    cur.forEach(s=>{
      const w2 = s.w + 1, h2 = w2 === R.healAtWin ? Math.min(H, s.h + R.heal) : s.h;
      if(w2 >= N) out[N] += s.pr * p; else add(w2, h2, s.pr * p);
      if(s.h - 1 <= 0) out[s.w] += s.pr * (1 - p); else add(s.w, s.h - 1, s.pr * (1 - p));
    });
    cur = [...nxt.keys()].sort((a, b)=> a - b).map(k=> ({w: k >> 4, h: k & 15, pr: nxt.get(k)}));
  }
  cache.dist.set(key, out); return out;
}
function runScore(wins){ const X = CFG.kinds.expedition, N = X.run.winTo, w = clamp(Math.round(Number(wins) || 0), 0, N);
  return Array.isArray(X.score) ? X.score[w] : Math.pow(w / N, X.scoreGamma || 1); }
// A fight against a snapshot of rank x: p = sigma(logit p0 + ln10 (me - x) / W); p0 = the par fight (equal ranks).
function fightChance(me, opp){ const X = CFG.kinds.expedition; return sig(logit(X.p0) + LN10 * (me - opp) / X.W); }
function expectRun(me, opp){
  const d = Math.round(me - opp); if(cache.exp.has(d)) return cache.exp.get(d);
  const dist = runDist(fightChance(d, 0)); let e = 0; dist.forEach((pr, w)=> e += pr * runScore(w));
  cache.exp.set(d, e); return e;
}
// The result of one rated event, from ranks only: {elo, S, E}. A 1v1 draw (no wins, no losses) is null: it moves nothing.
function resultDelta(kind, myPts, rec){
  const k = kindOf(kind), opp = oppMean(rec.opponents, myPts);
  if(kind === 'expedition'){
    const wins = Number.isFinite(rec.wentOutAt) ? rec.wentOutAt : rec.wins, S = runScore(wins), E = expectRun(myPts, opp);
    return {elo: k.K * (S - E) - k.tau, S, E}; // the loss cap acts on the whole move (applyResult)
  }
  if(!(rec.wins > 0) && !(rec.losses > 0)) return null;
  const S = rec.wins > 0 ? 1 : 0, E = expect1v1(kind, myPts, opp);
  return {elo: k.K * (S - E) - k.tau, S, E};
}

// ---- State ----
function newState(kind, season){ kindOf(kind);
  return {v: 1, kind, season: season || null, pts: null, placement: {games: [], prior: Object.assign({}, CFG.placement.prior)},
    soft: null, held: 1, floor: 0, shield: 0, streak: 0, bonusUntil: 0, games: 0, peak: 0, best: 0}; }
const copy = st=> Object.assign({}, st, {placement: st.placement ? {games: st.placement.games.slice(), prior: Object.assign({}, st.placement.prior)} : null,
  soft: st.soft ? Object.assign({}, st.soft) : null});

// ---- Placement: a grid posterior over points; 3 games, a 4th "final" game when the posterior is still wide ----
function posterior(kind, pl){
  const G = CFG.placement.grid, pr = pl.prior, xs = [], lp = [];
  for(let x = G.lo; x <= G.hi; x += G.step){
    let l = -0.5 * Math.pow((x - pr.mu) / pr.sd, 2);
    pl.games.forEach(g=>{
      if(kind === 'expedition') l += Math.log(Math.max(1e-12, runDist(fightChance(x, g.opp))[clamp(g.wins, 0, CFG.kinds.expedition.run.winTo)]));
      else { const p = expect1v1(kind, x, g.opp); l += Math.log(Math.max(1e-12, g.s ? p : 1 - p)); }
    });
    xs.push(x); lp.push(l);
  }
  const m = Math.max(...lp), w = lp.map(l=> Math.exp(l - m)), z = w.reduce((a, b)=> a + b, 0);
  const mean = xs.reduce((a, x, i)=> a + x * w[i], 0) / z, sd = Math.sqrt(xs.reduce((a, x, i)=> a + (x - mean) * (x - mean) * w[i], 0) / z);
  return {mean, sd};
}
// The 3 disagree (owner item 2) -> a 4th, final game. 1v1: the 2nd and 3rd results split (WWL, WLW, LWL, LLW: the estimate is still
// swinging). The Expedition: the three runs' wins are finalSpread or more apart (e.g. 8, 2, 6).
function disagree(kind, games){
  const g = games.slice(0, CFG.placement.games); if(g.length < CFG.placement.games) return false;
  if(kind === 'expedition'){ const w = g.map(x=> x.wins); return Math.max(...w) - Math.min(...w) >= CFG.placement.finalSpread; }
  return g[g.length - 1].s !== g[g.length - 2].s;
}
function placementStatus(st){
  if(st.pts != null || !st.placement) return {done: true, count: 0, need: 0};
  const P = CFG.placement, n = st.placement.games.length, post = posterior(st.kind, st.placement);
  const need = disagree(st.kind, st.placement.games) ? P.finalGames : P.games;
  return {done: false, count: n, need, final: n >= P.games && need > n, mean: post.mean, sd: post.sd};
}
// The next placement opponent (a staircase): the posterior mean, to the nearest step middle, kept inside the placement band.
function placementNext(st){
  const P = CFG.placement, s = placementStatus(st); if(s.done) return null;
  const x = clamp(Math.floor(s.mean / stepPts()) * stepPts() + stepPts() / 2, P.oppLo, P.oppHi);
  return Object.assign({pts: x}, rankOf(x));
}
function place(st){
  const P = CFG.placement, post = posterior(st.kind, st.placement), pts = clamp(Math.round(post.mean), 0, P.cap);
  st.pts = pts; st.placement = null; st.est = Math.round(post.mean); st.estSd = Math.round(post.sd);
  const cut = kindOf(st.kind).softBelow != null ? kindOf(st.kind).softBelow : P.softBelow;
  st.soft = post.mean < cut ? {step: stepIndex(pts)} : null; // item 2: the bottom ~45% of placements (cut = their 45th percentile) show plain Tier 1
  st.held = tierOf(pts); st.floor = reachedFloor(0, pts); st.shield = 0; st.streak = 0;
  return st;
}
const reachedFloor = (floor, pts)=> CFG.guards.floors.reduce((f, x)=> pts >= x ? Math.max(f, x) : f, floor);

// ---- Shown rank ----
// pts null: in placement ("?"). Soft: plain Tier 1, no step, until the hidden step moves. Hold: after a drop under a tier's floor the shown
// tier stays (at step 1) until the points are holdMargin under it. Top: Tier 10 full; the leaderboard place comes from the server.
function shown(st, opts){
  const names = CFG.ladder.names;
  if(st.pts == null){ const s = placementStatus(st); return {placement: true, count: s.count, need: s.need, final: !!s.final, label: '?'}; }
  if(st.soft && stepIndex(st.pts) === st.soft.step) return {tier: 1, step: null, soft: true, name: names[0], label: names[0]};
  const r = rankOf(st.pts), tier = Math.max(r.tier, st.held || 1), step = tier > r.tier ? 1 : r.step;
  if(r.top){ const T = CFG.ladder.top, place = opts && opts.place; return {tier, step, top: true, place: place || null, name: T.name, label: place ? `${T.name} #${place}` : T.name}; }
  return {tier, step, name: names[tier - 1], label: `${names[tier - 1]} ${step}`};
}
const shownLevel = sh=> sh.placement ? 0 : sh.top ? CFG.ladder.tiers + 1 : sh.tier;

// ---- One result ----
// rec: {kind, wins, losses, opponents: [{tier, step} | {pts}], wentOutAt}. 1v1: wins 1 or losses 1 (both 0 = a draw: nothing moves).
// The Expedition: wentOutAt = the wins the run ended on (10 = finished); in placement, opponents' ranks stand in for the staircase pick.
function applyResult(st0, rec){
  const st = copy(st0), kind = st.kind, k = kindOf(kind), before = shown(st0), out = {elo: 0, drift: 0, bonus: 0, delta: 0, reveal: false, placed: false, promoted: false, demoted: false};
  if(st.pts == null){
    const next = placementNext(st), opp = oppMean(rec.opponents, next.pts);
    if(kind === 'expedition') st.placement.games.push({opp, wins: Number.isFinite(rec.wentOutAt) ? rec.wentOutAt : rec.wins || 0});
    else if(rec.wins > 0 || rec.losses > 0) st.placement.games.push({opp, s: rec.wins > 0 ? 1 : 0});
    const s = placementStatus(st);
    if(s.count >= s.need){ place(st); out.placed = true; }
    return Object.assign(out, {state: st, before, after: shown(st)});
  }
  const res = resultDelta(kind, st.pts, rec);
  if(!res) return Object.assign(out, {state: st, before, after: before, draw: true});
  const G = CFG.guards, t0 = tierOf(st.pts), won = kind === 'expedition' ? res.S >= runScore(k.run.winTo) * 0.5 : res.S === 1;
  let gain = res.elo - theta(kind, t0), bonus = 0;
  if(kind !== 'expedition' && res.S === 1){
    st.streak++;
    if(k.streak && st.streak >= G.streak.from && t0 < G.streak.belowTier) bonus += G.streak.bonusK * k.K; // item 2: Hearthstone's streak
  } else if(kind !== 'expedition') st.streak = 0;
  if(st.bonusUntil && st.pts < st.bonusUntil && gain > 0 && won) { bonus += gain * (G.resetBonus.mult - 1); }
  if(k.lossCap > 0) gain = Math.max(gain, -k.lossCap); // a run never moves you down more than lossCap, drift included
  let pts = st.pts + gain + bonus;
  if(rec.room != null) pts = Math.min(pts, st.pts + Math.max(0, rec.room)); // RANK2 (2026-12-25): the server's day cap: what may still be gained today
  if(st.shield > 0){ pts = Math.max(pts, tierFloor(t0)); st.shield--; }
  pts = Math.max(0, st.floor, pts);
  const t1 = tierOf(pts);
  if(t1 > t0) st.shield = G.shieldGames;
  st.floor = reachedFloor(st.floor, pts);
  if(st.soft && stepIndex(pts) !== st.soft.step){ st.soft = null; out.reveal = true; } // item 2: the step shows the first time it moves
  if(t1 >= st.held) st.held = t1; else if(pts < tierFloor(st.held) - G.holdMargin) st.held = t1;
  if(st.bonusUntil && pts >= st.bonusUntil) st.bonusUntil = 0;
  out.elo = res.elo; out.drift = -theta(kind, t0); out.bonus = bonus; out.delta = pts - st.pts; out.S = res.S; out.E = res.E;
  st.pts = pts; st.games++;
  const after = shown(st), lv0 = shownLevel(before), lv1 = shownLevel(after);
  out.promoted = !before.soft && lv1 > lv0 || before.soft && out.reveal && lv1 > 1; out.demoted = !before.soft && lv1 < lv0;
  st.peak = Math.max(st.peak, lv1); st.best = Math.max(st.best, lv1);
  return Object.assign(out, {state: st, before, after});
}

// ---- The monthly soft reset (Collection PvP and Live Ranked; the Expedition never resets) ----
const monthIndex = key=>{ const m = /^(\d{4})-(\d{2})$/.exec(String(key || '')); return m ? Number(m[1]) * 12 + Number(m[2]) - 1 : null; };
function resetOnce(st){
  if(st.pts == null) return st;
  const map = CFG.reset.map, r = rankOf(st.pts), to = map[r.tier - 1], old = st.pts;
  if(!to){ // Tiers 1-2: placement again, from where you were
    return Object.assign(st, {pts: null, placement: {games: [], prior: {mu: old, sd: CFG.placement.returnSd}}, soft: null, held: 1, floor: 0, shield: 0, streak: 0, bonusUntil: 0, peak: 0});
  }
  const band = []; map.forEach((m, i)=> { if(m === to) band.push(i + 1); });
  const idx = r.top ? band.length * CFG.ladder.steps - 1 : (r.tier - band[0]) * CFG.ladder.steps + (r.step - 1);
  const step = Math.floor(idx * CFG.ladder.steps / (band.length * CFG.ladder.steps)) + 1;
  const pts = tierFloor(to) + (step - 1) * stepPts() + stepPts() / 2, behind = old - CFG.guards.resetBonus.behindTiers * tierPts();
  return Object.assign(st, {pts, soft: null, held: to, floor: reachedFloor(0, pts), shield: 0, streak: 0, bonusUntil: behind > pts ? behind : 0, peak: to});
}
function softReset(st0){ const st = copy(st0); return kindOf(st.kind).resets ? resetOnce(st) : st; }
// Call before each rated game with the month ('YYYY-MM', UTC): one reset per month missed, at most maxMonths.
function ensureSeason(st0, season){
  const st = copy(st0), a = monthIndex(st.season), b = monthIndex(season);
  if(a == null || b == null || b <= a){ if(a == null) st.season = season; return st; }
  st.lastPeak = {season: st.season, peak: st.peak, end: shownLevel(shown(st))}; // end: the tier the month closed on (RANK2: "New month: Heartwood to Thicket") // the month-end payout reads this (the reset below starts a new peak)
  if(kindOf(st.kind).resets) for(let i = 0; i < Math.min(b - a, CFG.reset.maxMonths); i++) resetOnce(st);
  else st.peak = st.pts == null ? 0 : shownLevel(shown(st));
  st.season = season; return st;
}

// ---- Matchmaking: mostly inside your tier ----
// Async pools (Collection strangers, Expedition snapshots): own tier at weight `own`, the tiers either side at `near`; widen a tier at a
// time while the pool holds fewer than minPool. Live: own tier, then +-1, +-2 as the wait passes widenSec; a stranger ghost after ghostAfterSec.
// The Expedition's record ramp: a run's early fights (wins 0..upTo of the first row) are drawn from the tier below, then your own
// (inside it, EXA-6's record rule still picks the snapshot). expRamp: [[upToWins, tierShift], ...].
function rampShift(wins){ const r = (CFG.match.expRamp || []).find(x=> wins <= x[0]); return r ? r[1] : 0; }
function matchBand(st, opts){
  const M = CFG.match, o = opts || {}, pts = st.pts != null ? st.pts : (placementNext(st) || {pts: 0}).pts;
  const t = clamp(tierOf(pts) + (st.kind === 'expedition' ? rampShift(o.wins || 0) : 0), 1, CFG.ladder.tiers);
  const widen = st.kind === 'live' ? M.widenSec.filter(s=> (o.waitSec || 0) >= s).length : 1 + (o.widen || 0);
  return {tier: t, pts, lo: Math.max(1, t - widen), hi: Math.min(CFG.ladder.tiers, t + widen), own: M.own, near: M.near,
    ghost: st.kind === 'live' && (o.waitSec || 0) >= M.ghostAfterSec};
}

// ---- The casual pool: its own hidden rating (plain Elo, never shown); the casual Expedition fights a random recent run of the stage ----
function casualUpdate(rating, oppRating, s){ const C = CFG.casual, r = Number.isFinite(rating) ? rating : C.start;
  return r + C.K * (s - 1 / (1 + Math.pow(10, ((Number.isFinite(oppRating) ? oppRating : C.start) - r) / 400))); }
// pool: [{stage, at (ms), ...}]; the same stage (else the nearest), weighted 1/2 per halfLifeDays of age. rnd: the caller's seeded random.
function casualPick(pool, stage, rnd, now){
  const list = (pool || []).filter(e=> e && Number.isFinite(e.stage)); if(!list.length) return null;
  const best = Math.min(...list.map(e=> Math.abs(e.stage - stage))), cands = list.filter(e=> Math.abs(e.stage - stage) === best);
  const hl = CFG.casual.halfLifeDays * 864e5, w = cands.map(e=> Math.pow(0.5, Math.max(0, (now - (e.at || 0))) / hl)), z = w.reduce((a, b)=> a + b, 0);
  let x = rnd() * z; for(let i = 0; i < cands.length; i++){ x -= w[i]; if(x < 0) return cands[i]; }
  return cands[cands.length - 1];
}

const api = {configure, config, disagree, rankOf, tierOf, stepIndex, ptsOf, theta, expect1v1, runDist, runScore, fightChance, expectRun, resultDelta,
  newState, placementStatus, placementNext, applyResult, shown, softReset, ensureSeason, rampShift, matchBand, casualUpdate, casualPick};
if(typeof module !== 'undefined' && module.exports) module.exports = api;
if(root) root.BramblewoodRank = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
