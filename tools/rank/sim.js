#!/usr/bin/env node
// 2026-12-24 (package RANK1): a population of players with a true skill and an activity plays months of one PvP kind through the real
// rank module (bramblewood-rank.js + canonical/ranks.json), and measures the RANK1 targets (docs/design/rank1-2026-12-24.md, section 8).
//   node tools/rank/sim.js --kind collection|live|expedition [--players 12000] [--days 180] [--seed 1] [--set path=value ...] [--rate games-a-day] [--out file]
// One kind a process (2 cores: run two kinds side by side, nice -n 10). --set edits the loaded config, e.g. --set kinds.expedition.p0=0.72.
// The targets and the reported numbers: docs/design/rank1-2026-12-24.md, section 8.
// The model (assumptions, not rules): skill s ~ N(0,1); a fight is won with sigma(beta (s_me - s_opp) + edge); a stranger / snapshot is
// played by the CPU, so the human leans by edge (Collection 0.2; the Expedition's EDGE_X 0.6 is the snapshot pilot's level, its own lever).
// Expedition snapshots: a run's strength is s + N(0, RUN_SD); the pool is per tier, per round and record (EXA-6: same wins, then +-1, +-2);
// bot ghosts (tier mean - BOT_GAP) fill an empty slot. Months are 30 days; a soft reset opens each.
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const R = require(path.join(ROOT, 'bramblewood-rank.js'));
const args = process.argv.slice(2), arg = (k, d)=>{ const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const KIND = arg('kind', 'collection'), N = +arg('players', 12000), DAYS = +arg('days', 180), SEED = +arg('seed', 1);
const cfg = JSON.parse(JSON.stringify(R.config()));
args.forEach((a, i)=>{ if(a !== '--set') return; const [p, v] = args[i + 1].split('='); const ks = p.split('.'); let o = cfg;
  ks.slice(0, -1).forEach(k=> o = o[k]); o[ks[ks.length - 1]] = JSON.parse(v); });
R.configure(cfg);
const M = {BETA: +arg('beta', 0.7), EDGE_C: +arg('edge-c', 0.2), EDGE_X: +arg('edge-x', 0.6), RUN_SD: +arg('run-sd', 0.4), BOT_GAP: +arg('bot-gap', 0.3),
  DRAW: 0.03, DRAW_X: 0.04, POOL: 40};

function mulberry32(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rnd = mulberry32(SEED * 7919 + KIND.length);
const gauss = ()=>{ let u = 0, v = 0; while(!u) u = rnd(); while(!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const sig = x=> 1 / (1 + Math.exp(-x));
const lognorm = (med, sd)=> med * Math.exp(sd * gauss());
const poisson = l=>{ let k = 0, p = Math.exp(-l), s = p, u = rnd(); while(u > s && k < 20){ k++; p *= l / k; s += p; } return k; };
const season = d=>{ const m = Math.floor(d / 30); return `${2027 + Math.floor(m / 12)}-${String(m % 12 + 1).padStart(2, '0')}`; };

// ---- Players ----
const P = [];
for(let i = 0; i < N; i++){
  const join = rnd() < 0.4 ? 0 : 1 + Math.floor(rnd() * 120), q = 0.2 + rnd() * 0.75;
  const rate = KIND === 'expedition' ? Math.min(4, lognorm(0.8, 0.6)) : Math.min(KIND === 'live' ? 8 : 10, lognorm(KIND === 'live' ? 2 : 3, 0.7));
  P.push({i, s: gauss(), join, q, rate: +arg('rate', 0) || rate, st: R.newState(KIND, season(join)), recent: [], stay: null, place: null});
}
const theta = t=> R.theta(KIND, t);

// ---- Metrics ----
const met = {games: 0, eloSum: 0, deltaSum: 0, draws: 0, placeGames: 0, placements: [], promoted: {}, demoted: {}, runs: [], demotions: [], reveal: [],
  shownSnap: {}, resetFollow: [], pHist: {}, sByTier: {}};
for(let t = 1; t <= 10; t++){ met.promoted[t] = {n: 0, elo: 0, games: 0}; met.demoted[t] = {n: 0, elo: 0, games: 0}; }
const weekGames = (p, d)=> p.recent.filter(x=> x > d - 7).length;
const ACTIVE = KIND === 'expedition' ? 3 : 10;

// ---- Opponent pools ----
let buckets = [];
function buildBuckets(d){ buckets = Array.from({length: 11}, ()=> []);
  P.forEach(p=>{ if(p.join > d) return;
    if(KIND === 'live'){ if(p.today) buckets[R.tierOf(p.st.pts != null ? p.st.pts : R.placementNext(p.st).pts)].push(p); } // a live queue holds players in placement too
    else if(p.st.pts != null) buckets[R.tierOf(p.st.pts)].push(p); }); }
function pickOpp(me, targetPts){
  const t = R.tierOf(targetPts), C = cfg.match;
  let tier = t; const u = rnd(); if(u >= C.own) tier = t + (u < C.own + C.near / 2 ? -1 : 1);
  tier = Math.max(1, Math.min(10, tier));
  for(let w = 0; w <= 9; w++){
    const cands = []; for(let x = tier - w; x <= tier + w; x++) if(x >= 1 && x <= 10) cands.push(...buckets[x]);
    if(cands.length >= Math.min(cfg.match.minPool, 2)){ for(let k = 0; k < 8; k++){ const o = cands[Math.floor(rnd() * cands.length)]; if(o !== me) return o; } }
  }
  return KIND === 'live' ? null : {s: tierMean[t], st: {pts: targetPts}, bot: true}; // a seeded stranger at that rank (an empty pool)
}
// Expedition snapshot pool: [tier][round][wins] -> ring of {str, pts}
const pool = Array.from({length: 11}, ()=> Array.from({length: 24}, ()=> Array.from({length: 11}, ()=> ({a: [], k: 0}))));
const pushSnap = (t, r, w, snap)=>{ const b = pool[t][Math.min(23, r)][w]; if(b.a.length < M.POOL) b.a.push(snap); else { b.a[b.k] = snap; b.k = (b.k + 1) % M.POOL; } };
const tierMean = new Array(11).fill(0);
function snapFor(t0, r, w){
  const C = cfg.match; let t = Math.max(1, Math.min(10, t0 + R.rampShift(w))); const u = rnd(); if(u >= C.own) t = Math.max(1, Math.min(10, t + (u < C.own + C.near / 2 ? -1 : 1)));
  for(let dw = 0; dw <= 2; dw++) for(const ww of dw ? [w - dw, w + dw] : [w]){
    if(ww < 0 || ww > 10) continue; const b = pool[t][Math.min(23, r)][ww]; if(b.a.length >= 3) return b.a[Math.floor(rnd() * b.a.length)];
  }
  return {str: tierMean[t] - M.BOT_GAP, pts: (t - 1) * 100 + 50, bot: true};
}
met.fightTier = new Array(7).fill(0); // fights by (snapshot tier - your tier), -3..+3, settled-period runs
function playRun(p, refPts){
  const str = p.s + M.RUN_SD * gauss(), t = R.tierOf(refPts), H = cfg.kinds.expedition.run;
  let wins = 0, hearts = H.hearts, r = 0; const opps = [], path = [];
  while(wins < H.winTo && hearts > 0 && r < 40){
    r++; path.push([r, wins]);
    const o = snapFor(t, r, wins); if(!o.bot) opps.push({pts: o.pts});
    if(p.logFights){ const off = Math.max(-3, Math.min(3, R.tierOf(o.pts) - t)); met.fightTier[off + 3]++; }
    if(rnd() < M.DRAW_X) continue;
    if(rnd() < sig(M.BETA * (str - o.str) + M.EDGE_X)){ wins++; if(wins === H.healAtWin) hearts = Math.min(H.hearts, hearts + H.heal); }
    else hearts--;
  }
  path.forEach(([rr, ww])=> pushSnap(t, rr, ww, {str, pts: refPts}));
  return {kind: 'expedition', wins, losses: H.hearts, opponents: opps, wentOutAt: wins, rounds: r, bots: r - opps.length};
}

// ---- One game ----
function play(p, d){
  const st = p.st, inPlacement = st.pts == null, target = inPlacement ? R.placementNext(st).pts : st.pts;
  let rec;
  if(KIND === 'expedition'){ p.logFights = d >= 150 && !inPlacement; rec = playRun(p, target); }
  else {
    const o = pickOpp(p, target); if(!o) return;
    const draw = rnd() < M.DRAW, won = !draw && rnd() < sig(M.BETA * (p.s - o.s) + (KIND === 'live' ? 0 : M.EDGE_C));
    const oPts = o.st.pts != null ? o.st.pts : R.placementNext(o.st).pts;
    rec = {kind: KIND, wins: won ? 1 : 0, losses: draw || won ? 0 : 1, opponents: [{pts: oPts}]};
    if(KIND === 'live' && !draw){ // the opponent is a human too: their side of the same game
      const r2 = R.applyResult(o.st, {kind: KIND, wins: won ? 0 : 1, losses: won ? 1 : 0, opponents: [{pts: st.pts != null ? st.pts : target}]});
      track(o, r2, d, null, true);
    }
  }
  const res = R.applyResult(st, rec);
  track(p, res, d, rec, false);
}
function track(p, res, d, rec, passive){
  const before = p.st; p.st = res.state; p.recent.push(d);
  if(res.placed){
    if(p.place && p.place.trace && !p.firstTrace) p.firstTrace = p.place.trace;
    const pl = before.placement, n = pl.games.length + 1;
    met.placements.push({i: p.i, s: p.s, d, n, est: res.state.est, sd: res.state.estSd, pts: res.state.pts, soft: !!res.state.soft, est3: p.est3 != null ? p.est3 : res.state.est});
    p.place = {d, est: res.state.est, pts: res.state.pts, soft: !!res.state.soft, games: 0, trace: d < 100 && !p.placedOnce ? [res.state.pts] : null}; p.est3 = null; p.placedOnce = true;
    p.stay = {t: R.tierOf(res.state.pts), elo: 0, n: 0};
    return;
  }
  if(before.pts == null){ met.placeGames++; const s = R.placementStatus(res.state); if(s.count === 3) p.est3 = Math.round(s.mean); return; }
  if(res.draw){ met.draws++; return; }
  if(p.day !== d){ p.day = d; p.net = 0; p.high = 0; met.dayOf.push(d); met.dayVal.push(0); p.dayI = met.dayVal.length - 1; } p.net += res.delta; if(p.net > p.high) met.dayVal[p.dayI] = p.high = p.net; // RANK2: a day's running net gain at its highest (the server's dayFlag / dayCap)
  met.games++; met.eloSum += res.elo; met.deltaSum += res.delta; met.monthGames++; met.monthElo += res.elo;
  if(d >= DAYS - 60){ met.l60Games = (met.l60Games || 0) + 1; met.l60Elo = (met.l60Elo || 0) + res.elo; }
  if(d >= 150){ met.lateGames = (met.lateGames || 0) + 1; met.lateElo = (met.lateElo || 0) + res.elo; met.lateMove = (met.lateMove || 0) + res.delta; }
  if(p.place){ p.place.games++; if(p.place.trace && p.place.games <= 120 && p.place.games % 5 === 0) p.place.trace.push(res.state.pts); if(res.reveal){ met.reveal.push({games: p.place.games, down: R.stepIndex(res.state.pts) < R.stepIndex(before.pts)}); } }
  const t0 = R.tierOf(before.pts), t1 = R.tierOf(res.state.pts);
  if(!p.stay || p.stay.t !== t0) p.stay = {t: t0, elo: 0, n: 0};
  p.stay.elo += res.elo; p.stay.n++;
  if(t1 !== t0){ const m = t1 > t0 ? met.promoted[t0] : met.demoted[t0]; m.n++; m.elo += p.stay.elo; m.games += p.stay.n; p.stay = {t: t1, elo: 0, n: 0}; }
  if(d >= 150){
    const stepDown = !res.before.soft && !res.after.soft && (res.after.tier < res.before.tier || res.after.tier === res.before.tier && res.after.step < res.before.step);
    met.demotions.push([p.i, d, res.demoted ? 1 : 0, stepDown ? 1 : 0]);
  }
  if(KIND === 'expedition' && rec && d >= 150) met.runs.push([p.i, d, rec.wentOutAt, before.pts, rec.bots, rec.rounds]);
}

// ---- The weekly refit of the kind's lean (edge / p0) so the population's net per game sits at -tau (what the server would do) ----
const CALIB = !args.includes('--no-calib'); met.monthGames = 0; met.monthElo = 0; met.refits = []; met.dayOf = []; met.dayVal = [];
function refit(){
  const k = cfg.kinds[KIND], err = 0.5 * (met.monthElo / met.monthGames + k.tau); // > 0: results beat E, so E leans too low; half a step (damped)
  if(KIND === 'expedition'){
    const E0 = p=>{ const dist = R.runDist(p); return dist.reduce((a, x, w)=> a + x * R.runScore(w), 0); };
    const lg = Math.log(k.p0 / (1 - k.p0)), h = 0.02, dEdl = (E0(1 / (1 + Math.exp(-(lg + h)))) - E0(1 / (1 + Math.exp(-(lg - h))))) / (2 * h);
    k.p0 = +(1 / (1 + Math.exp(-(lg + err / k.K / dEdl)))).toFixed(4);
  } else if(KIND === 'collection') k.edge = +(k.edge + err / (k.K * 0.25)).toFixed(4);
  R.configure(cfg); met.refits.push({month: met.refits.length + 1, meanElo: +(met.monthElo / met.monthGames).toFixed(3), lean: KIND === 'expedition' ? k.p0 : k.edge});
  met.monthGames = 0; met.monthElo = 0;
}

// ---- Days ----
const order = P.map((_, i)=> i);
const snapDays = [89, 149, 165, 179];
for(let d = 0; d < DAYS; d++){
  const sk = season(d);
  P.forEach(p=>{ p.today = p.join <= d && rnd() < p.q; if(p.join <= d && p.st.season !== sk) p.st = R.ensureSeason(p.st, sk); if(p.recent.length > 40) p.recent = p.recent.filter(x=> x > d - 8); });
  if(d % 30 === 0 && d >= 150 && KIND !== 'expedition'){ // follow the reset: pre-reset shown tier of the actives
    P.forEach(p=>{ if(p.pre && weekGames(p, d) >= ACTIVE) met.resetFollow.push({i: p.i, pre: p.pre, d0: d, back: null, games: 0, g0: p.st.games}); });
  }
  if(d % 7 === 0 && d > 0 && CALIB && met.monthGames > 200) refit(); // weekly, damped, from the week's rated games (the server's job)
  if(d === 149 || d === 179 || d === 119) P.forEach(p=>{ p.pre = p.st.pts != null ? R.shown(p.st).tier : null; p.prePts = p.st.pts; });
  // tier means for bot ghosts
  const sums = new Array(11).fill(0), cnt = new Array(11).fill(0);
  P.forEach(p=>{ if(p.st.pts != null && p.join <= d){ const t = R.tierOf(p.st.pts); sums[t] += p.s; cnt[t]++; } });
  for(let t = 1; t <= 10; t++) tierMean[t] = cnt[t] ? sums[t] / cnt[t] : (t - 5) * 0.4;
  buildBuckets(d);
  for(let i = order.length - 1; i > 0; i--){ const j = Math.floor(rnd() * (i + 1)); const x = order[i]; order[i] = order[j]; order[j] = x; }
  order.forEach(i=>{ const p = P[i]; if(!p.today) return;
    const n = KIND === 'expedition' ? Math.min(args.includes('--rate') ? 20 : 4, poisson(p.rate)) : Math.max(1, Math.round(p.rate * (0.6 + 0.8 * rnd())));
    for(let g = 0; g < n; g++) play(p, d);
  });
  met.resetFollow.forEach(f=>{ if(f.back != null) return; const p = P[f.i]; if(p.st.pts != null && R.shown(p.st).tier >= f.pre - 1 && !R.shown(p.st).soft){ f.back = d - f.d0; f.games = p.st.games - f.g0; } });
  if(snapDays.includes(d)){
    const dist = {}; let act = 0;
    P.forEach(p=>{ if(p.join > d || weekGames(p, d) < ACTIVE) return; act++; const sh = R.shown(p.st);
      const key = sh.placement ? '?' : sh.top ? 'top' : sh.soft ? '1 (plain)' : String(sh.tier); dist[key] = (dist[key] || 0) + 1; });
    Object.keys(dist).forEach(k=> dist[k] = +(dist[k] / act).toFixed(4)); met.shownSnap[d] = {active: act, dist};
  }
}

// ---- Report ----
const pct = (a, q)=>{ if(!a.length) return null; const s = a.slice().sort((x, y)=> x - y); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; };
const out = {kind: KIND, players: N, days: DAYS, seed: SEED, model: M, config: {kinds: cfg.kinds[KIND], climb: cfg.climb, placement: cfg.placement, guards: cfg.guards}};
out.refits = met.refits; out.lean = KIND === 'expedition' ? cfg.kinds.expedition.p0 : cfg.kinds[KIND].edge;
out.netPerGame = {last60DaysElo: +(met.l60Elo / met.l60Games).toFixed(3), lastMonthElo: +(met.lateElo / met.lateGames).toFixed(3), lastMonthShownMove: +(met.lateMove / met.lateGames).toFixed(3), elo: +(met.eloSum / met.games).toFixed(3), shownMove: +(met.deltaSum / met.games).toFixed(3), games: met.games, draws: met.draws, placementGames: met.placeGames};
out.shown = met.shownSnap;
out.climb = {};
for(let t = 1; t <= 10; t++){ const u = met.promoted[t], dn = met.demoted[t];
  out.climb[t] = {theta: +theta(t).toFixed(2), climbedOut: u.n, eloPerGameOfClimbers: u.games ? +(u.elo / u.games).toFixed(2) : null, droppedOut: dn.n, eloPerGameOfDroppers: dn.games ? +(dn.elo / dn.games).toFixed(2) : null}; }
// True rank: the median end points of active players by skill (settled curve); placement error against it
const endActive = P.filter(p=> p.st.pts != null && weekGames(p, DAYS - 1) >= ACTIVE);
const bins = {}; endActive.forEach(p=>{ const b = Math.round(p.s * 4); (bins[b] = bins[b] || []).push(p.st.pts); });
const curve = b=>{ for(let k = 0; k < 8; k++){ for(const bb of [b - k, b + k]) if(bins[bb] && bins[bb].length >= 5) return pct(bins[bb], 0.5); } return null; };
out.trueRankBySkill = {}; [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2].forEach(s=> out.trueRankBySkill[s] = curve(Math.round(s * 4)));
const placeErr = (key)=>{ const xs = met.placements.filter(x=> x.d < 120).map(x=>{ const c = curve(Math.round(x.s * 4)); return c == null ? null : Math.abs(x[key] - c) / 100; }).filter(x=> x != null);
  return {n: xs.length, maeTiers: +(xs.reduce((a, b)=> a + b, 0) / xs.length).toFixed(2), within1Tier: +(xs.filter(x=> x <= 1).length / xs.length).toFixed(3)}; };
const four = met.placements.filter(x=> x.n >= 4);
out.placement = {count: met.placements.length, tookFinal: +(four.length / Math.max(1, met.placements.length)).toFixed(3), soft: +(met.placements.filter(x=> x.soft).length / Math.max(1, met.placements.length)).toFixed(3),
  placedTierShare: (()=>{ const c = {}; met.placements.forEach(x=>{ const t = R.tierOf(x.pts); c[t] = (c[t] || 0) + 1; }); Object.keys(c).forEach(k=> c[k] = +(c[k] / met.placements.length).toFixed(3)); return c; })(),
  estQuantiles: [0.25, 0.45, 0.5, 0.75].map(q=> pct(met.placements.map(x=> x.est), q)),
  errorAt3: placeErr('est3'), errorFinal: placeErr('est'), errorPlaced: placeErr('pts'),
  fourOnly: (()=>{ const xs = four.filter(x=> x.d < 120).map(x=>{ const c = curve(Math.round(x.s * 4)); return c == null ? null : [Math.abs(x.est3 - c), Math.abs(x.est - c)]; }).filter(Boolean);
    return {n: xs.length, maeAt3: +(xs.reduce((a, b)=> a + b[0], 0) / xs.length / 100).toFixed(2), maeAt4: +(xs.reduce((a, b)=> a + b[1], 0) / xs.length / 100).toFixed(2)}; })(),
  corrEstSkill: (()=>{ const xs = met.placements.map(x=> [x.est, x.s]); const n = xs.length, mx = xs.reduce((a, b)=> a + b[0], 0) / n, my = xs.reduce((a, b)=> a + b[1], 0) / n;
    let sxy = 0, sxx = 0, syy = 0; xs.forEach(([x, y])=>{ sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; syy += (y - my) ** 2; }); return +(sxy / Math.sqrt(sxx * syy)).toFixed(3); })()};
out.settleAfterPlacement = (()=>{ const xs = []; P.forEach(p=>{ if(!p.place || !p.place.trace && !p.firstTrace) return; const tr = p.firstTrace || p.place.trace; const c = curve(Math.round(p.s * 4)); if(c == null || tr.length < 2) return;
  let g = null; for(let k = 0; k < tr.length; k++) if(Math.abs(tr[k] - c) <= 100){ g = k * 5; break; } xs.push(g); });
  const ok = xs.filter(x=> x != null); return {n: xs.length, withinOneTierAtPlacement: +(xs.filter(x=> x === 0).length / Math.max(1, xs.length)).toFixed(3), medianGames: pct(ok, 0.5), p75Games: pct(ok, 0.75), by60Games: +(xs.filter(x=> x != null && x <= 60).length / Math.max(1, xs.length)).toFixed(3)}; })();
out.reveal = {n: met.reveal.length, medianGames: pct(met.reveal.map(x=> x.games), 0.5), p90Games: pct(met.reveal.map(x=> x.games), 0.9), wasStepDown: +(met.reveal.filter(x=> x.down).length / Math.max(1, met.reveal.length)).toFixed(3)};
// Demotions per week among active players (days 150-179)
const per = {}; met.demotions.forEach(([i, d, dem, step])=>{ const w = Math.floor((d - 150) / 7); const k = i + ':' + w; const o = per[k] = per[k] || {g: 0, dem: 0, step: 0}; o.g++; o.dem += dem; o.step += step; });
const weeks = Object.values(per).filter(o=> o.g >= ACTIVE);
out.demotionsPerWeek = {activePlayerWeeks: weeks.length, tierDrops: +(weeks.reduce((a, o)=> a + o.dem, 0) / Math.max(1, weeks.length)).toFixed(3),
  stepDrops: +(weeks.reduce((a, o)=> a + o.step, 0) / Math.max(1, weeks.length)).toFixed(2), weeksWithATierDrop: +(weeks.filter(o=> o.dem > 0).length / Math.max(1, weeks.length)).toFixed(3)};
if(KIND !== 'expedition'){
  const f = met.resetFollow.filter(x=> x.pre >= 3), back = f.filter(x=> x.back != null);
  out.resetSettle = {followed: f.length, backWithin1Tier: +(back.length / Math.max(1, f.length)).toFixed(3), medianDays: pct(back.map(x=> x.back), 0.5), p75Days: pct(back.map(x=> x.back), 0.75),
    medianGames: pct(back.map(x=> x.games), 0.5), within14Days: +(f.filter(x=> x.back != null && x.back <= 14).length / Math.max(1, f.length)).toFixed(3),
    byPreTier: (()=>{ const o = {}; f.forEach(x=>{ const k = x.pre >= 8 ? '8-10' : x.pre >= 6 ? '6-7' : '3-5'; const a = o[k] = o[k] || {n: 0, back14: 0, days: []}; a.n++; if(x.back != null && x.back <= 14) a.back14++; if(x.back != null) a.days.push(x.back); });
      Object.keys(o).forEach(k=> o[k] = {n: o[k].n, within14Days: +(o[k].back14 / o[k].n).toFixed(3), medianDays: pct(o[k].days, 0.5)}); return o; })()};
}
if(KIND === 'expedition'){
  const endPts = {}; P.forEach(p=> endPts[p.i] = p.st.pts);
  const startPts = {}; met.runs.forEach(([i, d, w, pts])=>{ if(startPts[i] == null) startPts[i] = pts; });
  const settled = met.runs.filter(([i, d, w, pts])=> Math.abs(endPts[i] - startPts[i]) < 50);
  const sum = rs=> ({runs: rs.length, reach10: +(rs.filter(x=> x[2] >= 10).length / Math.max(1, rs.length)).toFixed(3), under5: +(rs.filter(x=> x[2] < 5).length / Math.max(1, rs.length)).toFixed(3),
    meanWins: +(rs.reduce((a, x)=> a + x[2], 0) / Math.max(1, rs.length)).toFixed(2), botShare: +(rs.reduce((a, x)=> a + x[4], 0) / Math.max(1, rs.reduce((a, x)=> a + x[5], 0))).toFixed(3)});
  out.expedition = {allRuns: sum(met.runs), settledRuns: sum(settled), settledByTier: {}};
  for(let t = 1; t <= 10; t++){ const rs = settled.filter(x=> R.tierOf(x[3]) === t); if(rs.length > 50) out.expedition.settledByTier[t] = sum(rs); }
  out.expedition.winsDist = (()=>{ const c = new Array(11).fill(0); settled.forEach(x=> c[x[2]]++); return c.map(x=> +(x / Math.max(1, settled.length)).toFixed(3)); })();
  out.expedition.meanSatEqual = (()=>{ const rs = met.runs; let s = 0; rs.forEach(x=> s += R.runScore(x[2])); return +(s / Math.max(1, rs.length)).toFixed(4); })();
  out.expedition.parE = +R.expectRun(0, 0).toFixed(4);
  const ft = met.fightTier, ftn = ft.reduce((a, b)=> a + b, 0) || 1;
  out.expedition.fightTier = {'-3': +(ft[0] / ftn).toFixed(3), '-2': +(ft[1] / ftn).toFixed(3), '-1': +(ft[2] / ftn).toFixed(3), own: +(ft[3] / ftn).toFixed(3), '+1': +(ft[4] / ftn).toFixed(3), '+2': +(ft[5] / ftn).toFixed(3), '+3': +(ft[6] / ftn).toFixed(3)};
}
// RANK2 (2026-12-25): the share of honest player-days whose running net passes each level; all days, and the first 3 of a month (after a reset)
out.dayNet = (()=>{ const o = {days: met.dayVal.length}, early = met.dayVal.filter((_, i)=> met.dayOf[i] >= 30 && met.dayOf[i] % 30 < 3); [200, 250, 300, 350, 400, 450, 500, 600].forEach(L=> o[L] = [met.dayVal, early].map(v=> +(100 * v.filter(x=> x > L).length / Math.max(1, v.length)).toFixed(2))); o.max = Math.round(met.dayVal.reduce((a, b)=> Math.max(a, b), 0)); return o; })();
const file = arg('out', null);
const txt = JSON.stringify(out, null, 1);
if(file){ require('fs').mkdirSync(path.dirname(file), {recursive: true}); require('fs').writeFileSync(file, txt); }
if(args.includes('--json')) console.log(txt);
else {
  const sh = out.shown[179].dist, keys = ['?', '1 (plain)', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'top'];
  console.log(`${KIND} W ${cfg.kinds[KIND].W} K ${cfg.kinds[KIND].K} unitK ${cfg.climb.unitK} floors ${cfg.guards.floors} lean ${out.lean} | net elo ${out.netPerGame.lastMonthElo} (60 d ${out.netPerGame.last60DaysElo}) move ${out.netPerGame.lastMonthShownMove}`);
  console.log('  shown d179: ' + keys.filter(k=> sh[k]).map(k=> `${k}:${(sh[k] * 100).toFixed(1)}`).join(' ') + '  (d165: ' + keys.filter(k=> out.shown[165].dist[k]).map(k=> `${k}:${(out.shown[165].dist[k] * 100).toFixed(1)}`).join(' ') + ')');
  console.log('  true rank by skill: ' + Object.keys(out.trueRankBySkill).sort((a, b)=> a - b).map(k=> `${k}:${Math.round(out.trueRankBySkill[k])}`).join(' '));
  console.log('  climb (theta / climbers elo): ' + Object.keys(out.climb).map(t=> `${t}:${out.climb[t].theta}/${out.climb[t].eloPerGameOfClimbers}`).join(' '));
  const pl = out.placement; console.log(`  placement: 4th ${pl.tookFinal} soft ${pl.soft} est q25/45/50/75 ${pl.estQuantiles} err@3 ${pl.errorAt3.maeTiers} (${pl.errorAt3.within1Tier}) final ${pl.errorFinal.maeTiers} (${pl.errorFinal.within1Tier}) placed ${pl.errorPlaced.maeTiers} | 4th-only @3 ${pl.fourOnly.maeAt3} @4 ${pl.fourOnly.maeAt4} | corr ${pl.corrEstSkill} | tiers ${JSON.stringify(pl.placedTierShare)}`);
  console.log(`  reveal: median ${out.reveal.medianGames} games, p90 ${out.reveal.p90Games}, was a step down ${out.reveal.wasStepDown} | demotions/wk: tier ${out.demotionsPerWeek.tierDrops} (weeks with one ${out.demotionsPerWeek.weeksWithATierDrop}) step ${out.demotionsPerWeek.stepDrops}`);
  console.log(`  settle after placement: ${JSON.stringify(out.settleAfterPlacement)}`);
  if(out.resetSettle) console.log(`  reset: back within 1 tier ${out.resetSettle.backWithin1Tier}, median ${out.resetSettle.medianDays} d / ${out.resetSettle.medianGames} games, p75 ${out.resetSettle.p75Days} d, within 14 d ${out.resetSettle.within14Days} ${JSON.stringify(out.resetSettle.byPreTier)}`);
  console.log(`  day net, % of days over [all, first 3 of a month]: ${JSON.stringify(out.dayNet)}`);
  if(out.expedition) console.log(`  fights by tier (snapshot - yours, days 150+): ${JSON.stringify(out.expedition.fightTier)}`);
  if(out.expedition) console.log(`  expedition settled: ${JSON.stringify(out.expedition.settledRuns)} all: ${JSON.stringify(out.expedition.allRuns)} dist ${out.expedition.winsDist} byTier ${Object.keys(out.expedition.settledByTier).map(t=> t + ':' + out.expedition.settledByTier[t].reach10 + '/' + out.expedition.settledByTier[t].under5).join(' ')}`);
}
