#!/usr/bin/env node
// CPU-LUMBER1 (2026-12-16, from DECKS1 12-15: "dragons led badly in the leader screen (about 50%); the CPU seems to hold Lumber back to summon
// them"): one deck led by each leader (or none) against the PRO-1 decks of Maps 10-20, CPU vs CPU (Smart both, seats swapped), the way DECKS1's
// leader screen played it (every card at Level 6, the leader dealt as the game deals your seat's leader: dealPlayerLeader, leaderPlan). Each
// game also logs the leader seat's Lumber after each of its turns, its pitches, its free-only turns and the round its leader comes down.
//   node tools/cpu/lumber1_2026_12_16.js run --deck <PRO id | file.json> --leaders none,green-dragon,... [--games 200] [--seat plan|cpu]
//        [--seed cpulumber1] [--workers 2] [--out file.json]          (run under bash tools/pipeline/locked.sh)
//   node tools/cpu/lumber1_2026_12_16.js show <file.json> [...]       the table: win %, leader-down round, Lumber held by round
// --seat cpu deals the leader as the CPU's own (reserveLeaders without leaderPlan: LEAD-4's 35% roll, no saving), for comparison.
// LUMBER_ENGINE=<file> plays a variant engine file in place of bramblewood-engine.js (trials; the repo's file is untouched).
'use strict';
const path = require('path'), fs = require('fs');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const ROOT = path.join(__dirname, '..', '..');
if (process.env.LUMBER_ENGINE) { // a variant engine stands in for the real one (require cache), in every worker too
  const Module = require('module'), p = path.join(ROOT, 'bramblewood-engine.js'), m = new Module(p, null);
  m.filename = p; m.paths = Module._nodeModulePaths(ROOT); m._compile(fs.readFileSync(process.env.LUMBER_ENGINE, 'utf8'), p); m.loaded = true; require.cache[p] = m;
}
const O = require(path.join(ROOT, 'tools/opt/deckopt.js')), PS = require(path.join(ROOT, 'tools/opt/pro_skirmishes.js'));
const LEVEL = 6, AI = 1, ROUNDS = 14;
const fnv = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };

function loadAll() { const gm = O.loadGame(ROOT); gm.pro = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/pro-skirmishes.json'), 'utf8')); return gm; }
function proEntry(gm, id) { for (const mid of Object.keys(gm.pro.maps)) { const ent = gm.pro.maps[mid]; for (const k of ['pro', 'bpro', 'wpro']) for (const e of ent[k] || []) if (e.id === id) return { mid, ent, e }; } throw new Error('no PRO ' + id); }
// the game's own levelled deck (referenceFightSetup at LEVEL); the leader rides along as one copy and is taken out again (DECKS1's way)
function levelled(gm, mapId, node, deck, leader) {
  const d = Object.assign({}, deck); if (leader) d[leader] = (d[leader] || 0) + 1;
  const c = gm.G.referenceFightSetup(mapId, node, { deck: d, level: LEVEL, noLeader: true });
  const mine = Object.assign({}, c.mine); let lid = null;
  if (leader) { lid = Object.keys(mine).find(x => x === leader || x.indexOf(leader + '@p') === 0); if (--mine[lid] <= 0) delete mine[lid]; }
  return { c, mine, lid };
}
function opponents(gm) { // PRO-1 of main Maps 10-20, under its own PRO field
  const out = [];
  for (let n = 10; n <= 20; n++) { const map = O.resolveMap(gm, n), ent = gm.pro.maps[map.id]; const e = ent && (ent.pro || [])[0]; if (!e) continue;
    const probe = PS.proNode(gm, map, { id: 'probe-' + e.id, name: 'probe', deck: {}, level: LEVEL, leaders: [] }, ent.field || {});
    const L = levelled(gm, map.id, probe, e.deck, (e.leaders || [])[0]);
    const defs = {}; Object.keys(L.mine).concat(L.lid ? [L.lid] : []).forEach(id => { if (id.indexOf('@') > 0) defs[id] = L.c.defs[id]; });
    out.push({ id: e.id, mapId: map.id, node: probe, rules: L.c.rules, mode: L.c.mode, castle: L.c.myCastle, mine: L.mine, lid: L.lid, defs }); }
  return out;
}
function deckOf(gm, spec) {
  if (/\.json$/.test(spec)) { const j = JSON.parse(fs.readFileSync(spec, 'utf8')); return j.deck ? (typeof j.deck === 'string' ? O.deckFromKey(j.deck) : j.deck) : j; }
  if (/^ref:\d+$/.test(spec)) { const map = O.resolveMap(gm, +spec.slice(4)), node = O.fightsOf(map)[0]; return Object.assign({}, gm.G.referenceDeckFor(map.id, node).deck); } // the Map reference deck
  if (spec.indexOf(':') > 0) return O.deckFromKey(spec);
  return proEntry(gm, spec).e.deck;
}
// one game; the leader seat's log: lumber[r] after its turn, pitch[r], hold[r] (a free-only turn for its leader), down (round), win
function playOne(gm, opp, mine, lid, defs, g, seed0, seat, trace) {
  const E = gm.E, G = gm.G, seed = (seed0 + Math.imul(g + 1, 2654435761)) >>> 0, aFirst = g % 2 === 0;
  const engine = E.makeSimEngine(defs, gm.seededRng(seed), { recordEvents: false, battleMode: opp.mode, rules: opp.rules, aiAim: true, aiLevel: AI });
  const sideOf = id => id === 1 ? 'A' : 'B', st = {}, me = aFirst ? 1 : 2, foe = 3 - me;
  const P = {}; P[me] = engine.newPlayer(me, mine, opp.castle); P[foe] = engine.newPlayer(foe, opp.mine, opp.castle);
  P[1].loopCards = []; P[2].loopCards = [];
  if (lid) { if (seat === 'cpu') P[me].reserveLeaders = [lid]; else G.dealPlayerLeader(P[me], lid, defs); }
  if (opp.lid) G.dealPlayerLeader(P[foe], opp.lid, defs);
  engine.draw(P[1], 3, 'A', st, null); engine.draw(P[2], 3, 'B', st, null);
  const log = { lumber: [], pitch: [], hold: [], play: [], down: 0 };
  let r = 1, over = false, lastSig = null, stalled = 0;
  for (; r <= E.DRAW_ROUND_CAP && !over; r++) {
    engine.setSuddenDeath(r >= E.SUDDEN_DEATH_ROUND, r >= E.SUDDEN_DEATH_CASTLE_ROUND ? 2 : 1);
    [1, 2].forEach(p => { P[p].playedThisTurn = false; P[p].discardUsedThisTurn = false; });
    if (r > 1) engine.roundStart(P, r, sideOf, st, null);
    for (const p of [1, 2]) {
      const h0 = P[p]._leadHold ? P[p]._leadHold.turns : 0, res0 = (P[p].reserveLeaders || []).length;
      const hand0 = trace && p === me ? P[p].hand.map(h => h.defId.split('@')[0] + '(' + ((defs[h.defId] || {}).cost || 0) + ')').join(' ') : '', l0 = P[p].lumber || 0, b0 = trace && p === me ? P[p].graveyard.length : 0;
      engine.aiTakeTurn(P, sideOf, p, st, null);
      if (trace && p === me) { const L = P[me];
        trace(`r${r} lumber ${l0}->${L.lumber || 0} pitch ${L.discardUsedThisTurn ? 1 : 0} plays ${L.playsThisTurn || 0} hold ${(L._leadHold || {}).turns || 0} reserve ${(L.reserveLeaders || []).join(',')} | hand before: ${hand0} | after: ${L.hand.map(h => h.defId.split('@')[0]).join(' ')} | bramble ${L.hq.hp} vs ${P[foe].hq.hp}`); }
      if (p === me && r <= ROUNDS) { const L = P[me];
        log.lumber.push(L.lumber || 0); log.pitch.push(L.discardUsedThisTurn ? 1 : 0); log.hold.push((L._leadHold ? L._leadHold.turns : 0) > h0 ? 1 : 0); log.play.push(L.playsThisTurn || 0);
        if (lid && !log.down && res0 && !(L.reserveLeaders || []).length) log.down = r; }
    }
    over = engine.resolveCombat(P, sideOf, st, null, r % 2 === 0 ? 1 : 2); if (over) break;
    const sig = E.boardSignature(P); stalled = (sig === lastSig && E.noActionsLeft(P)) ? stalled + 1 : 0; lastSig = sig; if (stalled >= 2 && r >= E.STALL_DRAW_FROM_ROUND) break;
    engine.draw(P[1], 1, 'A', st, null); engine.draw(P[2], 1, 'B', st, null);
  }
  const meDead = P[me].hq.hp <= 0, foeDead = P[foe].hq.hp <= 0;
  log.w = over && foeDead && !meDead ? 1 : 0; log.l = meDead && !foeDead ? 1 : 0; log.r = r;
  return log;
}
// jobs: [leader, oppIndex, g0, g1] -> per job the summed log
function runJob(gm, opps, deck, job, seedTag, seat, cache) {
  const [leader, oi, g0, g1] = job, opp = opps[oi], key = oi + '|' + leader;
  let m = cache.get(key);
  if (!m) { const L = levelled(gm, opp.mapId, opp.node, deck, leader === 'none' ? null : leader); m = { mine: L.mine, lid: L.lid, defs: Object.assign({}, L.c.defs, opp.defs) }; cache.set(key, m); }
  const acc = { n: 0, w: 0, l: 0, rounds: 0, down: 0, downN: 0, lumber: Array(ROUNDS).fill(0), pitch: Array(ROUNDS).fill(0), hold: Array(ROUNDS).fill(0), play: Array(ROUNDS).fill(0), alive: Array(ROUNDS).fill(0), downAt: Array(ROUNDS + 1).fill(0) };
  const seed0 = fnv(seedTag + '|' + opp.id + '|' + leader);
  for (let g = g0; g < g1; g++) {
    const x = playOne(gm, opp, m.mine, m.lid, m.defs, g, seed0, seat);
    acc.n++; acc.w += x.w; acc.l += x.l; acc.rounds += x.r; if (x.down) { acc.down += x.down; acc.downN++; } acc.downAt[Math.min(ROUNDS, x.down)]++;
    x.lumber.forEach((v, i) => { acc.lumber[i] += v; acc.pitch[i] += x.pitch[i]; acc.hold[i] += x.hold[i]; acc.play[i] += x.play[i]; acc.alive[i]++; });
  }
  return { leader, opp: opp.id, acc };
}
if (!isMainThread) {
  const gm = loadAll(), opps = opponents(gm), deck = deckOf(gm, workerData.deck), cache = new Map();
  parentPort.on('message', m => { if (m.type === 'job') parentPort.postMessage({ type: 'res', res: runJob(gm, opps, deck, m.job, workerData.seed, workerData.seat, cache) }); });
  parentPort.postMessage({ type: 'ready' });
  return;
}
function merge(a, b) { if (!a) return JSON.parse(JSON.stringify(b)); ['n', 'w', 'l', 'rounds', 'down', 'downN'].forEach(k => a[k] += b[k]); ['lumber', 'pitch', 'hold', 'play', 'alive', 'downAt'].forEach(k => b[k].forEach((v, i) => a[k][i] += v)); return a; }
async function cmdRun() {
  const deckSpec = arg('deck', '20-PRO-1'), leaders = arg('leaders', 'none').split(','), games = +arg('games', 200), seed = arg('seed', 'cpulumber1'), seat = arg('seat', 'plan');
  const workers = +arg('workers', 2), out = arg('out', null), chunk = +arg('chunk', 50);
  const gm = loadAll(), opps = opponents(gm); deckOf(gm, deckSpec);
  const jobs = []; leaders.forEach(L => opps.forEach((o, oi) => { for (let g = 0; g < games; g += chunk) jobs.push([L, oi, g, Math.min(games, g + chunk)]); }));
  const res = {}, t0 = Date.now(); let done = 0;
  await new Promise((resolve, reject) => {
    let live = 0; const next = w => { const j = jobs.shift(); if (!j) { w.terminate(); if (--live === 0) resolve(); return; } w.postMessage({ type: 'job', job: j }); };
    for (let i = 0; i < workers; i++) { live++; const w = new Worker(__filename, { workerData: { deck: deckSpec, seed, seat }, env: process.env });
      w.on('message', m => { if (m.type === 'ready') return next(w); const r = m.res; res[r.leader] = res[r.leader] || {}; res[r.leader][r.opp] = merge(res[r.leader][r.opp], r.acc); done++;
        if (done % 20 === 0) process.stderr.write(`  ${done} jobs, ${Math.round((Date.now() - t0) / 1000)}s\n`); next(w); });
      w.on('error', reject); }
  });
  const file = { tool: 'tools/cpu/lumber1_2026_12_16.js', deck: deckSpec, seat, seed, games, level: LEVEL, ai: AI, engine: process.env.LUMBER_ENGINE || 'bramblewood-engine.js', secs: Math.round((Date.now() - t0) / 1000), opps: opps.map(o => o.id), res };
  if (out) { const prev = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : null; if (prev && prev.deck === deckSpec && prev.seat === seat && prev.seed === seed) file.res = Object.assign(prev.res, res); fs.writeFileSync(out, JSON.stringify(file)); }
  show([file]);
}
function show(files) {
  const pct = (a, b) => b ? (100 * a / b).toFixed(1) : '-';
  files.forEach(f => {
    console.log(`\n${f.deck} | seat ${f.seat} | seed ${f.seed} | ${f.engine} | Level ${f.level}`);
    console.log('leader'.padEnd(26) + ' games  win%  (W/L/D)       down@  down%  ' + 'Lumber after its turn, rounds 1..8'.padEnd(44) + ' pitches r1-8  free-only turns');
    Object.keys(f.res).forEach(L => { let t = null; Object.values(f.res[L]).forEach(a => { t = merge(t, a); });
      const score = (t.w + 0.5 * (t.n - t.w - t.l)) / t.n;
      const lum = t.lumber.slice(0, 8).map((v, i) => (v / Math.max(1, t.alive[i])).toFixed(1)).join(' ');
      const pit = t.pitch.slice(0, 8).reduce((a, v, i) => a + v / Math.max(1, t.alive[i]), 0).toFixed(2);
      const hold = t.hold.reduce((a, v) => a + v, 0) / t.n;
      console.log(L.padEnd(26) + ` ${String(t.n).padStart(5)} ${(100 * score).toFixed(1).padStart(5)}  (${t.w}/${t.l}/${t.n - t.w - t.l})`.padEnd(26) + ` ${t.downN ? (t.down / t.downN).toFixed(1) : '-'}`.padStart(6) + `  ${pct(t.downN, t.n).padStart(5)}  ${lum.padEnd(44)} ${pit.padStart(6)}  ${hold.toFixed(2)}`);
    });
  });
}
function cmdTrace() { // one game, round by round, for the leader seat
  const gm = loadAll(), opps = opponents(gm), deck = deckOf(gm, arg('deck', '20-PRO-1')), leader = arg('leaders', 'none'), oi = +arg('opp', 0), g = +arg('g', 0), seat = arg('seat', 'plan');
  const opp = opps[oi], L = levelled(gm, opp.mapId, opp.node, deck, leader === 'none' ? null : leader), defs = Object.assign({}, L.c.defs, opp.defs);
  const x = playOne(gm, opp, L.mine, L.lid, defs, g, fnv(arg('seed', 'cpulumber1') + '|' + opp.id + '|' + leader), seat, s => console.log(s));
  console.log(`vs ${opp.id} game ${g}: ${x.w ? 'win' : x.l ? 'loss' : 'draw'} in ${x.r} rounds; leader down round ${x.down || '-'}`);
}
const cmd = process.argv[2];
if (cmd === 'run') cmdRun().catch(e => { console.error(e); process.exit(1); });
else if (cmd === 'trace') cmdTrace();
else if (cmd === 'show') show(process.argv.slice(3).filter(a => !a.startsWith('--')).map(p => JSON.parse(fs.readFileSync(p, 'utf8'))));
else console.log('usage: run --deck <PRO id|file> --leaders a,b [--games 200] [--seat plan|cpu] [--out f] | show <f...>');
