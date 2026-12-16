#!/usr/bin/env node
// FREECARD1 (2026-12-16, from FLY1: a free card beat its Lumber-1 twin with the budget's stats by 9-31 points in every FLY1 deck): what the
// 0 -> 1 Lumber step is worth in stat points, measured on chosen Maps 0-20 cards at Lumber 0 and 1. Measure only: no card changes.
// Each card plays five variants on the same games (paired): base; raw (the other cost, same stats); twin (the other cost with the budget's
// stats: tools/skill_costs.js budget, the card's budget use kept, the A:H share kept); a1 (+1 Attack); h3 (+3 Health). Variants are applied
// to the levelled copies (levelBonus is additive, so the twin's printed change carries to every level). Two contexts:
//   road   the road's decks as tools/skirmish_pass.js measure plays them (G.referenceFightSetup + G.playReferenceGame): the card swapped in
//          the Map reference deck (side 'ref', the card's power = + the reference's win) or in the CPU's deck (side 'cpu', power = - it);
//          up to plan.fights fights a side, spread over Maps 0-20 and their side maps;
//   bench  the pipeline's card-contribution test (tools/bench/lib.js, global context, both brambles 15, 6 copies, Level 1; CARDPOW4's).
// Worth of the step in x1 points = (free - paid at the same stats) / (power per x1 point of a1 + h3); a twin's gap read the same way.
//   node tools/freecard1/twins_2026_12_16.js plan --cards a,b,... [--fights 10] [--games 200] [--bench-games 400] --out <plan.json>
//   node tools/freecard1/twins_2026_12_16.js run --variants <plan.json> [--only a,b] [--games N] [--seed s] [--shard i --of n] [--workers k] [--out f.jsonl]
//   node tools/freecard1/twins_2026_12_16.js sum <rows.jsonl> [more.jsonl]       the per-card and pooled readings
// The run's CLI is the FLY1 gauntlet's, so .github/workflows/gauntlet.yml plays it (input tool).
'use strict';
const path = require('path'), fs = require('fs');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const ROOT = path.join(__dirname, '..', '..');
const O = require(path.join(ROOT, 'tools/opt/deckopt.js'));
const VARS = ['base', 'raw', 'twin', 'a1', 'h3'];
const fnv = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const arg = (a, k, d) => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : d; };
const r3 = v => v == null || !isFinite(v) ? null : Math.round(v * 1000) / 1000;
let SCT = null;
function T() { if (!SCT) { const SC = require(path.join(ROOT, 'tools/skill_costs.js')); SCT = SC.make(JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/skill-costs.json'), 'utf8'))); } return SCT; }

// ---------------------------------------------------------------- the fights (skirmish_pass's Maps 0-20 set) and the twin's stats
function roadFights(G) {
  const MAPS = G.CONQUEST_MAPS, out = [];
  for (const m of MAPS) { if (m.reserved || m.tower || m.endless) continue; const no = G.mapNumberOf(m.id); if (no == null) continue;
    if (Math.max(no, G.mapUnlockNumberOf ? (G.mapUnlockNumberOf(m.id) || 0) : 0) > 20) continue;
    const sibs = MAPS.filter(x => x.sub && x.parent === m.parent && !x.endless);
    m.nodes.forEach((n, i) => { if (!n.deck || !Object.keys(n.deck).length) return; const k = n.kind || 'skirmish'; if (k === 'tutorial' || k === 'raidboss') return;
      out.push({ map: m.id, key: n.key, code: n.code || (m.sub ? `${no}-${String.fromCharCode(65 + Math.max(0, sibs.indexOf(m)))}-${i + 1}` : `${no}-${i + 1}`), no, n }); }); }
  return out;
}
const rootOf = (defs, id) => { const d = defs[id]; return (d && d.derivedFrom) || String(id).split('@')[0]; };
const levelOfCopy = (defs, id, G) => { const d = defs[id]; return d && d.level != null ? +d.level : G.cardBaseLevel(d || {}); };
function setupOf(G, f) { G.NODE_MAP_HINT.set(f.n, f.map); return G.referenceFightSetup(f.map, f.n, {}); }
// the twin at `cost`: the stats closest to the card's budget use, within both caps; ties: the Attack share of 3A + H kept, then the smaller change
function twinLine(base, cost) {
  const t = T(), b0 = t.budget(base, {}), use0 = b0.x1 / b0.N, A0 = +base.attack || 0, H0 = +base.health || 0, e = base.effects || {};
  const lockA = A0 === 0 || !!(e.archer && !(Number(e.archer) < 0)), sh = (A, H) => 3 * A / Math.max(1, 3 * A + H), c = [];
  const k1 = Math.max(1, use0), k2 = Math.max(1, b0.x2 / b0.N2); // a card over its budget keeps its overshoot (the twin is the budget's step, not a trim)
  for (const dA of lockA ? [0] : [-2, -1, 0, 1, 2, 3]) for (let dH = -12; dH <= 30; dH++) { const A = A0 + dA, H = H0 + dH; if (A < (lockA ? 0 : 1) || H < 1) continue;
    const b = t.budget(Object.assign({}, base, { cost, attack: A, health: H }), {}); if (!(b.x1 <= b.N * k1 + 1e-9 && b.x2 <= b.N2 * k2 + 1e-9)) continue;
    c.push({ A, H, use: b.x1 / b.N, x1: b.x1, N: b.N, sh: Math.abs(sh(A, H) - sh(A0, H0)), d: Math.abs(dA) + Math.abs(dH) }); }
  c.sort((a, b) => Math.abs(a.use - use0) - Math.abs(b.use - use0) || a.sh - b.sh || a.d - b.d);
  return { cost, attack: c[0].A, health: c[0].H, use0: r3(use0), use: r3(c[0].use), x1: b0.x1, N: b0.N, x1Twin: c[0].x1, NTwin: c[0].N };
}

function cmdPlan(a) {
  const gm = O.loadGame(ROOT), G = gm.G, ids = arg(a, 'cards').split(','), K = +arg(a, 'fights', 10), all = roadFights(G), hit = {};
  ids.forEach(id => { hit[id] = { ref: [], cpu: [] }; });
  for (const f of all) { let c; try { c = setupOf(G, f); } catch (e) { continue; }
    for (const [side, deck] of [['ref', c.mine], ['cpu', c.enemyDeck]]) { const k = {}; Object.keys(deck).forEach(id => { const r = rootOf(c.defs, id); if (hit[r]) k[r] = (k[r] || 0) + deck[id]; });
      Object.keys(k).forEach(r => hit[r][side].push({ code: f.code, map: f.map, key: f.key, copies: k[r] })); } }
  const spread = l => l.length <= K ? l : Array.from({ length: K }, (_, i) => l[Math.round(i * (l.length - 1) / (K - 1))]);
  const cards = ids.map(id => { const d = gm.D[id]; if (!d) throw new Error('no card ' + id); if (+d.cost > 1) throw new Error(id + ' costs ' + d.cost);
    return { id, cost: +d.cost || 0, wait: +d.wait || 0, attack: d.attack, health: d.health, rarity: d.rarity, twin: twinLine(d, (+d.cost || 0) ? 0 : 1),
      road: spread(hit[id].ref).map(x => Object.assign({ side: 'ref' }, x)).concat(spread(hit[id].cpu).map(x => Object.assign({ side: 'cpu' }, x))) }; });
  const plan = { package: 'FREECARD1 (2026-12-16)', about: 'tools/freecard1/twins_2026_12_16.js', fights: K, games: +arg(a, 'games', 200), benchGames: +arg(a, 'bench-games', 400),
    bench: { kind: 'global', seed: 'freecard1', k: 6, level: 1, bramble: 15 }, cards };
  fs.writeFileSync(arg(a, 'out'), JSON.stringify(plan, null, 1) + '\n');
  cards.forEach(c => console.log(`${c.id.padEnd(22)} L${c.cost} ${c.attack}/${c.health} -> L${c.twin.cost} ${c.twin.attack}/${c.twin.health} (use ${c.twin.use0} -> ${c.twin.use})  ref ${c.road.filter(x => x.side === 'ref').length}/${hit[c.id].ref.length} cpu ${c.road.filter(x => x.side === 'cpu').length}/${hit[c.id].cpu.length}`));
}

// ---------------------------------------------------------------- one variant of a levelled copy
function variantDef(d, card, v) {
  const o = Object.assign({}, d), free = !card.cost;
  if (v === 'raw' || v === 'twin') o.cost = card.twin.cost;
  if (v === 'twin') { o.attack = (d.attack || 0) + card.twin.attack - card.attack; o.health = (d.health || 0) + card.twin.health - card.health; }
  if (v === 'a1') o.attack = (d.attack || 0) + 1; if (v === 'h3') o.health = (d.health || 0) + 3;
  return o;
}
// x1 at the level played (the budget's own), and the budget's 0 -> 1 Lumber credit there in N points
function x1At(d, root, L) { return T().budget(Object.assign({}, d, { id: root, levelSkills: undefined, levelBonus: undefined }), { level: L }).x1; }
function stepNAt(d, root, L) { const n = c => T().budgetN(Object.assign({}, d, { id: root, cost: c, levelSkills: undefined, levelBonus: undefined }), L); return n(1) - n(0); }
// the deck with the card's copies renamed (order kept) and their variant defs; info: copies, mean dx1, mean step credit, mean level
function swapDeck(G, defs, deck, card, v, D2) {
  const out = {}; let k = 0, dx = 0, st = 0, lv = 0;
  Object.keys(deck).forEach(id => { if (rootOf(defs, id) !== card.id) { out[id] = deck[id]; return; }
    const d = defs[id], L = levelOfCopy(defs, id, G), nid = id + '~f' + v, o = Object.assign(variantDef(d, card, v), { id: nid, derivedFrom: card.id });
    D2[nid] = o; out[nid] = deck[id]; const n = deck[id]; k += n; dx += n * (x1At(o, card.id, L) - x1At(d, card.id, L)); st += n * stepNAt(d, card.id, L); lv += n * L; });
  return { deck: out, info: { copies: k, dx1: k ? dx / k : 0, stepN: k ? st / k : 0, level: k ? lv / k : 0 } };
}

// ---------------------------------------------------------------- jobs
function jobsOf(plan, only) {
  const J = []; plan.cards.filter(c => !only || only.includes(c.id)).forEach(c => {
    VARS.forEach(v => J.push({ card: c.id, kind: 'bench', v }));
    c.road.forEach(r => VARS.forEach(v => J.push({ card: c.id, kind: 'road', v, side: r.side, code: r.code, map: r.map, key: r.key }))); });
  return J;
}
function worker() {
  const gm = O.loadGame(ROOT), G = gm.G, plan = workerData.plan, byId = Object.fromEntries(plan.cards.map(c => [c.id, c])), fights = roadFights(G), setups = new Map();
  let BL = null, X = null, play = null;
  parentPort.on('message', ({ i, job, games, seed }) => { try {
    const card = byId[job.card]; let g = '', info;
    if (job.kind === 'bench') {
      if (!BL) { BL = require(path.join(ROOT, 'tools/bench/lib.js')); X = BL.contextOf(gm, plan.bench); play = BL.makeGame(gm, X); }
      const defs = gm.G.referenceBaseDefs(), lid = Object.keys(BL.slotMine(gm, defs, { base: card.id }, X.level, X.k))[0], d = defs[lid] || gm.D[card.id], L = levelOfCopy(defs, lid, G) || X.level;
      const o = variantDef(d, card, job.v), v = { base: card.id };
      if (o.cost !== d.cost) v.dC = o.cost - (d.cost || 0); if (o.attack !== d.attack) v.dA = o.attack - d.attack; if (o.health !== d.health) v.dH = o.health - d.health;
      const S = BL.fnv(seed) % 100000; for (let n = 0; n < games; n++) { const c = play(S + n, v, card.id); g += c === '1' ? '1' : c === '0' ? '0' : 'h'; }
      info = { copies: X.k, dx1: x1At(o, card.id, X.level) - x1At(d, card.id, X.level), stepN: stepNAt(d, card.id, X.level), level: X.level };
    } else {
      let c = setups.get(job.code); if (!c) { const f = fights.find(x => x.code === job.code && x.map === job.map); c = setupOf(G, f); setups.set(job.code, c); }
      const D2 = Object.assign({}, c.defs), sw = swapDeck(G, c.defs, job.side === 'ref' ? c.mine : c.enemyDeck, card, job.v, D2);
      const ctx = Object.assign({}, c, { defs: D2, seed0: (fnv(seed + '|' + job.code + '|' + job.side) % 900000) + 1000 }, job.side === 'ref' ? { mine: sw.deck } : { enemyDeck: sw.deck });
      for (let n = 0; n < games; n++) { const r = G.playReferenceGame(ctx, n); g += r.win ? '1' : r.loss ? '0' : 'h'; }
      info = sw.info;
    }
    parentPort.postMessage({ i, g, info });
  } catch (e) { parentPort.postMessage({ i, err: String(e && e.stack || e) }); } });
  parentPort.postMessage({ ready: true });
}
if (!isMainThread && workerData && workerData.freecard1) worker();

async function cmdRun(a) {
  const plan = JSON.parse(fs.readFileSync(arg(a, 'variants'), 'utf8')), seed = arg(a, 'seed', 'freecard1-a'), shard = +arg(a, 'shard', 0), of = +arg(a, 'of', 1), nw = +arg(a, 'workers', 2);
  const games = +arg(a, 'games', plan.games), only = arg(a, 'only', '') ? arg(a, 'only').split(',') : null, outF = arg(a, 'out', null);
  const jobs = jobsOf(plan, only).map((j, i) => Object.assign({ i }, j)).filter(j => j.i % of === shard), rows = [], ws = [], t0 = Date.now();
  await new Promise((done, fail) => { let next = 0, live = 0;
    const feed = w => { if (next < jobs.length) { live++; const j = jobs[next++]; w.postMessage({ i: j.i, job: j, games: j.kind === 'bench' ? Math.round(games * plan.benchGames / plan.games) : games, seed }); } else if (!live) done(); };
    for (let k = 0; k < Math.min(nw, jobs.length || 1); k++) { const w = new Worker(__filename, { workerData: { freecard1: true, plan } }); ws.push(w);
      w.on('message', m => { if (m.err) return fail(new Error(m.err)); if (m.ready) return feed(w); live--; const j = jobs.find(x => x.i === m.i);
        rows.push({ card: j.card, kind: j.kind, side: j.side || 'bench', code: j.code || 'bench', v: j.v, n: m.g.length, g: m.g, copies: m.info.copies, dx1: r3(m.info.dx1), stepN: r3(m.info.stepN), level: r3(m.info.level), seed });
        feed(w); if (!live && next >= jobs.length) done(); });
      w.on('error', fail); } });
  ws.forEach(w => w.terminate());
  const txt = rows.map(r => JSON.stringify(r)).join('\n') + (rows.length ? '\n' : '');
  if (outF) fs.appendFileSync(outF, txt); else process.stdout.write(txt);
  console.error(`freecard1: shard ${shard}/${of}, ${jobs.length} jobs, ${rows.reduce((s, r) => s + r.n, 0)} games in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}

// ---------------------------------------------------------------- the readings
// units: (card, context, side, code, seed) with all five variants; power = the card owner's score (cpu side: 1 - the reference's)
function units(rows) {
  const U = new Map();
  rows.forEach(r => { const k = [r.card, r.kind, r.side, r.code, r.seed].join('|'); const u = U.get(k) || { card: r.card, kind: r.kind, side: r.side, code: r.code, seed: r.seed, v: {} }; u.v[r.v] = r; U.set(k, u); });
  const sc = c => c === '1' ? 1 : c === '0' ? 0 : 0.5, out = [];
  for (const u of U.values()) { if (!VARS.every(v => u.v[v])) continue; const n = Math.min(...VARS.map(v => u.v[v].n)), sgn = u.side === 'cpu' ? -1 : 1;
    const d = v => { let s = 0; for (let i = 0; i < n; i++) s += sc(u.v[v].g[i]) - sc(u.v.base.g[i]); return sgn * s / n; };
    const x = { card: u.card, kind: u.kind, side: u.side, code: u.code, n, copies: u.v.base.copies, level: u.v.base.level, stepN: u.v.base.stepN,
      dRaw: d('raw'), dTwin: d('twin'), dA: d('a1'), dH: d('h3'), xA: u.v.a1.dx1, xH: u.v.h3.dx1, credit: u.v.twin.dx1 };
    out.push(x); }
  return out;
}
// pooled over units (games-weighted): yard = power per x1 point; step = free - paid at the same stats (power); W = step / yard (x1 points);
// gap = free - paid twin (power); Wt = mean credit + gap / yard; R = step / (yard x the budget's credit at the level played): times the budget's term
function pool(us) {
  let w = 0, st = 0, gp = 0, yd = 0, ys = 0, cr = 0, sn = 0;
  us.forEach(u => { const k = u.n; w += k; st += k * u.step; gp += k * u.gap; yd += k * (u.dA + u.dH); ys += k * (u.xA + u.xH); cr += k * Math.abs(u.credit); sn += k * u.yard1 * u.stepN; });
  const yard = yd / ys, W = (st / w) / yard;
  return { units: us.length, games: w, yard: r3(yard * 100), step: r3(st / w * 100), W: r3(W), gap: r3(gp / w * 100), credit: r3(cr / w), Wt: r3(cr / w + (gp / w) / yard), stepN: r3(sn / w / yard), R: r3((st / w) / (sn / w)) };
}
function readings(rows, cards) {
  const cost = Object.fromEntries(cards.map(c => [c.id, c.cost])), us = units(rows);
  us.forEach(u => { const free = !cost[u.card]; u.step = free ? -u.dRaw : u.dRaw; u.gap = free ? -u.dTwin : u.dTwin; u.card = { id: u.card, cost: cost[u.card] }; u.yard1 = (u.dA + u.dH) / (u.xA + u.xH); });
  return us;
}
function boot(us, f, B, seed) { const ids = [...new Set(us.map(u => u.card.id))], by = {}; us.forEach(u => (by[u.card.id] = by[u.card.id] || []).push(u));
  let s = fnv(seed) || 1; const rnd = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }, out = [];
  for (let b = 0; b < B; b++) { const pick = []; ids.forEach(() => pick.push(...by[ids[Math.floor(rnd() * ids.length)]])); const v = f(pick); if (isFinite(v)) out.push(v); }
  out.sort((a, b) => a - b); return [r3(out[Math.floor(out.length * 0.025)]), r3(out[Math.floor(out.length * 0.975) - 1])]; }
function cmdSum(files, opts) {
  opts = opts || {}; const rows = [].concat(...files.map(f => fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(JSON.parse)));
  const planF = opts.plan || path.join(ROOT, 'tools/freecard1/plan-2026-12-16.json'), plan = JSON.parse(fs.readFileSync(planF, 'utf8'));
  const us = readings(rows, plan.cards), groups = { bench: us.filter(u => u.kind === 'bench'), road: us.filter(u => u.kind === 'road'), 'road-ref': us.filter(u => u.side === 'ref'), 'road-cpu': us.filter(u => u.side === 'cpu') };
  const out = { pooled: {}, cards: {} };
  console.log('context    units games  yard/x1  step  W(x1) [95%]        twin gap  credit  Wt(x1)  budget credit  R (x the term) [95%]');
  Object.keys(groups).forEach(k => { const g = groups[k]; if (!g.length) return; const p = pool(g), ci = boot(g, s => pool(s).W, 1000, k), cr = boot(g, s => pool(s).R, 1000, k + 'R'); Object.assign(p, { Wci: ci, Rci: cr }); out.pooled[k] = p;
    console.log(`${k.padEnd(10)} ${String(p.units).padStart(5)} ${String(p.games).padStart(6)}  ${p.yard.toFixed(2).padStart(6)} ${p.step.toFixed(1).padStart(6)} ${String(p.W).padStart(6)} [${ci.join(', ')}]  ${p.gap.toFixed(1).padStart(7)} ${p.credit.toFixed(2).padStart(7)} ${String(p.Wt).padStart(7)} ${String(p.stepN).padStart(8)}  ${p.R} [${cr.join(', ')}]`); });
  // the spread over cards: each card's step over its context's pooled yardstick (a card's own yardstick is too noisy on the road)
  ['bench', 'road'].forEach(k => { const p = out.pooled[k]; if (!p) return; const ws = plan.cards.map(c => { const g = groups[k].filter(u => u.card.id === c.id); return g.length ? pool(g).step / p.yard : null; }).filter(v => v != null).sort((a, b) => a - b);
    const q = f => r3(ws[Math.min(ws.length - 1, Math.floor(f * ws.length))]); p.spread = { n: ws.length, min: r3(ws[0]), q25: q(0.25), median: q(0.5), q75: q(0.75), max: r3(ws[ws.length - 1]) };
    console.log(`${k} spread over cards (step / pooled yard, x1): min ${p.spread.min}  q25 ${p.spread.q25}  median ${p.spread.median}  q75 ${p.spread.q75}  max ${p.spread.max}`); });
  console.log('per card (W x1 points: bench | road; twin gap win points: bench | road)');
  plan.cards.forEach(c => { const b = groups.bench.filter(u => u.card.id === c.id), r = groups.road.filter(u => u.card.id === c.id), pb = b.length ? pool(b) : null, pr = r.length ? pool(r) : null;
    out.cards[c.id] = { cost: c.cost, twin: c.twin, bench: pb, road: pr };
    const f = (p, k) => p ? String(p[k]).padStart(6) : '     -';
    console.log(`${c.id.padEnd(22)} L${c.cost} ${c.attack}/${c.health}->${c.twin.attack}/${c.twin.health}  W ${f(pb, 'W')} | ${f(pr, 'W')}   gap ${f(pb, 'gap')} | ${f(pr, 'gap')}   yard ${f(pb, 'yard')} | ${f(pr, 'yard')}  road units ${r.length}`); });
  if (opts.json) fs.writeFileSync(opts.json, JSON.stringify(out, null, 1) + '\n');
  return out;
}
if (isMainThread && require.main === module) {
  const a = process.argv.slice(2);
  (a[0] === 'plan' ? Promise.resolve(cmdPlan(a)) : a[0] === 'run' ? cmdRun(a) : a[0] === 'sum' ? Promise.resolve(cmdSum(a.slice(1).filter(x => !x.startsWith('--') && !/^(plan|json)=/.test(x)), { plan: (a.find(x => x.startsWith('plan=')) || '').slice(5) || null, json: (a.find(x => x.startsWith('json=')) || '').slice(5) || null }))
    : Promise.reject(new Error('usage: plan | run | sum'))).catch(e => { console.error(e && e.stack || e); process.exit(1); });
}
module.exports = { roadFights, twinLine, variantDef, units, readings, pool, cmdSum };
