#!/usr/bin/env node
// 2026-12-18 (package REF4160, owner 12-18 13:43, SERIES1-1: "0-20 as is, 21-40 using best decks from 0-20, 40-60 using best decks from
// 21-40 and so on"): the series reference, a small fixed set of the best decks a player can build from every card the game gives before the
// series (packs, rewards, first clears, faction track: BALROAD12-1's "only what the game gives by that map"), measured against every curve
// fight of the series. The method, so Maps 61-80 repeat it from Maps 41-60's cards (--series 61-80 --train 51-60 --level-at 60):
//   1. pool   the cards at least 6 of the 10 BAL24 players hold arriving at the series' first map (tools/opt/ref5_prog.js walk, the game's own
//             economy; skirmish_pass's walkPoolAt rule), each up to the middle player's copies and the game's copy ladder (maxCopiesForRarity).
//             Leader: the strongest card that may lead among them (ref5_prog chooseLeader), kept out of the decks, levelled with them.
//   2. seeds  start decks: the Map reference decks of the previous series' last six maps, a strength fill, a Lumber fill, ten tribe and
//             eight keyword fills, and seeded random fills from the strongest 60 cards (all legal: 20 cards, copy caps, top-rank caps).
//   3. climb  (GitHub, gauntlet.yml) each start deck hill-climbs (swap a card or move a copy; kept only if the mean win rate rises) against
//             the training fights: the curve fights of the previous series' second half, as the game builds them, every card and the leader
//             at the level a player has by the previous series' last map (referencePlayerLevel), 8 games a fight on fixed seeds.
//   4. rank   (GitHub) the start and climbed decks play the same fights on fresh seeds, 64 games a fight; pick keeps the best K (8) that are
//             at least 6 copies apart -> docs/balance/ref4160/series-ref-<prev series>.json.
//   5. measure  tools/skirmish_pass.js measure plays the set (measureFight: each deck ceil(games / K) games a fight on the same seeds, the
//             fight's win rate the decks' mean), as the Fave set does; with the ROAD_CURVE_SERIES patch it does so for the series' maps.
//   node tools/ref4160/series_ref.js pool  [--series 41-60] [--train 31-40] [--level-at 40]    -> docs/balance/ref4160/pool-<from>.json
//   node tools/ref4160/series_ref.js seeds [--series 41-60]                                       -> docs/balance/ref4160/climb-<from>.json
//   node tools/ref4160/series_ref.js run --variants <json> --games G --seed S --shard i --of n --workers k --out f   (gauntlet.yml's CLI)
//   node tools/ref4160/series_ref.js sum rows.jsonl [more]                                         one line a deck, best first
//   node tools/ref4160/series_ref.js rankfile --rows a.jsonl --series 41-60                       -> docs/balance/ref4160/rank-<from>.json
//   node tools/ref4160/series_ref.js pick --rows rank.jsonl [--k 8] [--apart 6] [--series 41-60] -> docs/balance/ref4160/series-ref-<prev>.json
//   node tools/ref4160/series_ref.js tally <rows.jsonl> [--maps 41-49] [--retarget]               a road measure per map
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..'), DIR = path.join(ROOT, 'docs', 'balance', 'ref4160');
const argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const fnv = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = seed => { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const tot = d => Object.values(d).reduce((t, k) => t + k, 0), pc = x => Math.round(x * 1000) / 10;
const range = s => String(s).split('-').map(Number);
const SERIES = range(arg('series', '41-60')), FROM = SERIES[0], LEN = SERIES[1] - SERIES[0] + 1;
const TRAIN = range(arg('train', `${FROM - LEN / 2}-${FROM - 1}`)), LEVEL_AT = +arg('level-at', FROM - 1), WALK_K = 10, SIZE = 20;
const prevTag = `${FROM - LEN}-${FROM - 1}`, OUT_SET = path.join(DIR, `series-ref-${prevTag}.json`);
let _G = null; const lib = () => _G || (_G = require(path.join(ROOT, 'tools', 'lib_bramble.js')));

// ---------------------------------------------------------------- the fights and one game
// The curve fights whose map opens in [lo, hi] (a side map by the map it opens after, as skirmish_pass --maxmap counts it), as the game builds them.
function curveFights(G, lo, hi) {
  const out = [];
  for (const m of G.CONQUEST_MAPS) { if (m.reserved || m.tower || m.endless) continue; const no = G.mapNumberOf(m.id); if (no == null) continue;
    const u = Math.max(no, G.mapUnlockNumberOf(m.id) || 0); if (u < lo || u > hi) continue;
    for (const n of m.nodes || []) { if (!n.deck || !Object.keys(n.deck).length) continue; G.NODE_MAP_HINT.set(n, m.id); const t = G.roadCurveTarget(m.id, n); if (!t) continue;
      out.push({ map: m.id, node: n, key: n.key, code: n.code || n.key, no, u }); } }
  return out;
}
// One fight's setup for a deck and its leader, every copy and the leader at `level` (the leader levelled as FLY1's gauntlet does: dealt as a
// copy of the deck, then taken out and handed to the seat as its leader, playReferenceGame's FIX6 path).
function setup(G, f, deck, leader, level, seed0, node, levelAt) {
  const d = Object.assign({}, deck), no = levelAt || LEVEL_AT; const sight = G.refPreparedSight(f.map, node || f.node, no, d); const dk = sight ? sight.deck : d; // ROAD52's prepared player in Absolute darkness
  const full = Object.assign({}, dk); if (leader) full[leader] = (full[leader] || 0) + 1;
  const ctx = G.referenceFightSetup(f.map, node || f.node, { deck: full, level, seed0, noLeader: true });
  if (leader) { const lid = Object.keys(ctx.mine).find(x => x === leader || x.indexOf(leader + '@p') === 0); if (lid) { if (--ctx.mine[lid] <= 0) delete ctx.mine[lid]; ctx.ref.leader = lid; } }
  return ctx;
}
function play(G, ctx, games) { let w = 0, l = 0, wr = 0, lost = 0; for (let g = 0; g < games; g++) { const r = G.playReferenceGame(ctx, g); if (r.win) { w++; wr += r.rounds; lost += 1 - r.hpLeft; } else { if (r.loss) l++; lost += 1; } } return { w, l, wr, lost, n: games }; }

// ---------------------------------------------------------------- 1. pool
const playable = c => c && !c.token && !c.test && !c.hallOfFame && !c.hero && c.cardType !== 'materia' && c.cardType !== 'equipment' && c.id !== 'wandering-traveller' && c.id !== 'missingno' && !(c.effects || {}).leader && !(c.archetypes || []).includes('Leader') && !(c.source && c.source.kind === 'secret'); // skirmish_pass playableCard
function cmdPool() {
  const B = lib(), G = B.G, R5 = require(path.join(ROOT, 'tools', 'opt', 'ref5_prog.js')), copies = {};
  for (let k = 1; k <= WALK_K; k++) { const st = R5.walk('bal24-' + k, FROM, () => null, { pg: true /* 2026-12-25 (GUESTDECK4): the PG walk, the cards a player really holds (GUESTDECK1-1) */ }); Object.keys(st.owned).forEach(id => (copies[id] = copies[id] || []).push(st.unlimited.has(id) ? 99 : st.owned[id])); }
  const held = {}; Object.keys(copies).filter(id => copies[id].length * 2 > WALK_K).forEach(id => { const c = copies[id].concat(Array(WALK_K - copies[id].length).fill(0)).sort((a, b) => a - b); held[id] = c[WALK_K / 2 - 1]; });
  G.resetOverlay(); const defs = G.getCardDefs(), gm = R5.game();
  const leader = R5.chooseLeader(gm, Object.keys(held), LEVEL_AT, {});
  const pool = {}; Object.keys(held).sort().filter(id => B.CARD_DEFS_BASELINE[id] && playable(defs[id]) && id !== leader).forEach(id => { pool[id] = Math.min(held[id], G.maxCopiesForRarity(B.CARD_DEFS_BASELINE[id].rarity)); });
  const rec = { about: `REF4160: the cards at least ${WALK_K / 2 + 1} of ${WALK_K} BAL24 players hold arriving at Map ${FROM} (everything the game gives through Map ${FROM - 1}), up to the middle player's copies and the copy ladder; the leader kept out.`,
    series: `${FROM}-${SERIES[1]}`, poolAt: FROM, levelAt: LEVEL_AT, level: G.referencePlayerLevel(LEVEL_AT), train: TRAIN, leader, generated: new Date().toISOString().slice(0, 10), pool };
  fs.mkdirSync(DIR, { recursive: true }); const f = path.join(DIR, `pool-${FROM}.json`); fs.writeFileSync(f, JSON.stringify(rec, null, 1) + '\n');
  console.log(`pool ${Object.keys(pool).length} cards, ${tot(pool)} copies; leader ${leader}; level ${rec.level} (Map ${LEVEL_AT}) ->`, path.relative(ROOT, f));
}
const loadPool = () => JSON.parse(fs.readFileSync(path.join(DIR, `pool-${FROM}.json`), 'utf8'));

// ---------------------------------------------------------------- legality and strength
function rules(P) {
  const B = lib(), G = B.G, D = B.CARD_DEFS_BASELINE, BB = require(path.join(ROOT, 'bramblewood-budget.js'));
  const BAL = {}; try { (JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/balance/card-balance.json'), 'utf8')).rows || []).forEach(r => BAL[r.id] = r.winRate); } catch (e) {}
  const strength = id => BAL[id] != null ? BAL[id] : 40 + G.skirmishCardScore(D[id] || {}) * 2; // skirmish_pass's order (the card pass's win rate, else the stat score)
  const ids = Object.keys(P.pool).sort((a, b) => strength(b) - strength(a) || (a < b ? -1 : 1)), cap = id => P.pool[id] || 0;
  const legal = d => tot(d) === SIZE && Object.entries(d).every(([id, k]) => k > 0 && k <= cap(id)) && !BB.deckRankOver(d, D, P.leader ? [P.leader] : []).length;
  const room = (d, id) => { if ((d[id] || 0) >= cap(id)) return false; const t = Object.assign({}, d); t[id] = (t[id] || 0) + 1; return !BB.deckRankOver(t, D, P.leader ? [P.leader] : []).length; };
  const fill = (d, order) => { d = Object.assign({}, d); for (const id of (order || ids)) { while (tot(d) < SIZE && room(d, id)) d[id] = (d[id] || 0) + 1; if (tot(d) >= SIZE) break; } return d; };
  const clamp = d => { const o = {}; Object.entries(d).forEach(([id, k]) => { k = Math.min(k, cap(id)); if (k > 0) o[id] = k; });
    while (tot(o) > SIZE) { const lo = Object.keys(o).sort((a, b) => strength(a) - strength(b))[0]; if (!--o[lo]) delete o[lo]; }
    for (const id of Object.keys(o)) { while (BB.deckRankOver(o, D, P.leader ? [P.leader] : []).length && o[id]) { if (!--o[id]) delete o[id]; } } return fill(o); };
  return { G, D, ids, cap, legal, room, fill, clamp, strength };
}

// ---------------------------------------------------------------- 2. seeds
const LUMBER = d => { const e = d.effects || {}; return !!(e.onSpawnGold || e.onReadyGold || e.bounty || (e.triggers || []).some(t => t && (t.do === 'gainGold' || t.do === 'gainLumber' || (t.do === 'gain' && (t.resource || 'lumber') === 'lumber')))); };
const KEYWORDS = ['flying', 'poison', 'armor', 'guardian', 'swarm', 'pierce', 'regen', 'pounce'];
function cmdSeeds() {
  const P = loadPool(), R = rules(P), { G, D, ids } = R, seeds = [], seen = new Set();
  const add = (id, d, why) => { d = R.clamp(d); if (!R.legal(d)) { console.log('skip', id, '(not legal)'); return; } const k = JSON.stringify(Object.keys(d).sort().map(x => [x, d[x]])); if (seen.has(k)) return; seen.add(k); seeds.push({ id, why, deck: d }); };
  for (let m = FROM - 6; m <= FROM - 1; m++) if (G.WINRATE_REF_DECKS.road[m]) add('mapref-' + m, G.WINRATE_REF_DECKS.road[m], `the Map ${m} reference deck (baked), clamped to the pool`);
  add('strength', {}, 'the strongest cards, all copies');
  const lum = ids.filter(id => LUMBER(D[id])).slice(0, 2); add('lumber', R.fill(Object.fromEntries(lum.map(id => [id, Math.min(3, R.cap(id))]))), 'two Lumber makers x3, then the strongest');
  const tribes = {}; ids.slice(0, 120).forEach(id => [...(D[id].species || []), ...(D[id].archetypes || [])].filter(t => !['Structure', 'Leader', 'Mammal', 'Bird', 'Beast'].includes(t)).forEach(t => tribes[t] = (tribes[t] || 0) + R.cap(id)));
  Object.entries(tribes).filter(([, n]) => n >= 10).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 10).forEach(([t]) => { const th = ids.filter(id => [...(D[id].species || []), ...(D[id].archetypes || [])].includes(t)); add('tribe-' + t.toLowerCase(), R.fill({}, th.concat(ids)), `tribe ${t} first, then the strongest`); });
  KEYWORDS.forEach(kw => { const th = ids.filter(id => (D[id].effects || {})[kw]); if (th.length >= 3) add('kw-' + kw, R.fill({}, th.concat(ids)), `keyword ${kw} first, then the strongest`); });
  const r = rng(fnv('ref4160-seeds-' + FROM)), top = ids.slice(0, 60);
  for (let i = 1; seeds.length < 40 && i < 200; i++) { const o = top.slice().sort(() => r() - 0.5); add('random-' + i, R.fill({}, o), 'a seeded random order of the strongest 60'); }
  const out = { about: `REF4160 climb starts for series ${FROM}-${SERIES[1]} (tools/ref4160/series_ref.js seeds)`, mode: 'climb', series: `${FROM}-${SERIES[1]}`, train: TRAIN, variants: seeds };
  const f = path.join(DIR, `climb-${FROM}.json`); fs.writeFileSync(f, JSON.stringify(out, null, 1) + '\n'); console.log(seeds.length, 'start decks ->', path.relative(ROOT, f));
}

// ---------------------------------------------------------------- 3 / 4. run (climb or rank), gauntlet.yml's CLI
function score(G, fights, deck, leader, level, games, seed0) { let s = 0; const per = {}; for (const f of fights) { const r = play(G, setup(G, f, deck, leader, level, seed0), games); s += r.w / games; per[f.code] = pc(r.w / games); } return { mean: pc(s / fights.length), per }; }
function climb(v, P, R, fights, games, seed0, iters) {
  const level = P.level, t0 = Date.now(); let deck = R.clamp(v.deck), best = score(R.G, fights, deck, P.leader, level, games, seed0), fit0 = best.mean, acc = [];
  const r = rng(fnv('climb|' + v.id)), top = R.ids.slice(0, 60);
  for (let it = 0; it < iters; it++) {
    const cur = Object.keys(deck), out = cur[Math.floor(r() * cur.length)], from = r() < 0.7 ? top : R.ids, inn = from.filter(id => id !== out)[Math.floor(r() * (from.length - 1))];
    let t = Object.assign({}, deck), mv;
    if (r() < 0.5 && !deck[inn]) { const k = t[out]; delete t[out]; t[inn] = Math.min(k, R.cap(inn)); t = R.fill(t); mv = `${out} x${k} -> ${inn}`; }
    else { if (!--t[out]) delete t[out]; if (!R.room(t, inn)) continue; t[inn] = (t[inn] || 0) + 1; mv = `-1 ${out} +1 ${inn}`; }
    if (!R.legal(t)) continue; const sc = score(R.G, fights, t, P.leader, level, games, seed0); if (sc.mean > best.mean) { best = sc; deck = t; acc.push(mv + ' ' + sc.mean); }
  }
  return { mode: 'climb', id: v.id, start: v.deck, deck, leader: P.leader, level, fit0, fit: best.mean, accepted: acc, iters, games, fights: fights.length, ms: Date.now() - t0 };
}
function cmdRun() {
  const V = JSON.parse(fs.readFileSync(path.resolve(ROOT, arg('variants')), 'utf8')), only = (arg('only', '') || '').split(',').filter(Boolean);
  const games = +arg('games', V.mode === 'climb' ? 8 : 64), shard = +arg('shard', 0), of = +arg('of', 1), workers = +arg('workers', 1), out = path.resolve(arg('out', 'part.jsonl'));
  const seed0 = 10000 + fnv(String(arg('seed', V.mode)) + '|' + V.mode) % 50000, list = V.variants.filter(v => !only.length || only.includes(v.id));
  if (workers > 1) { // one child a worker: shard i of n becomes shards i*workers+w of n*workers
    const kids = []; for (let w = 0; w < workers; w++) { const o = out + '.w' + w; kids.push({ o, p: cp.spawn(process.execPath, [__filename, 'run', '--variants', arg('variants'), '--games', String(games), '--seed', String(arg('seed', V.mode)), '--shard', String(shard * workers + w), '--of', String(of * workers), '--workers', '1', '--out', o, '--iters', String(arg('iters', V.iters || 60))].concat(only.length ? ['--only', only.join(',')] : []).concat(V.series ? ['--series', V.series] : []), { stdio: 'inherit' }) }); }
    let left = kids.length; kids.forEach(k => k.p.on('exit', () => { if (--left) return; kids.forEach(x => { if (fs.existsSync(x.o)) { fs.appendFileSync(out, fs.readFileSync(x.o)); fs.unlinkSync(x.o); } }); })); return; }
  const mine = list.filter((v, i) => i % of === shard); if (!mine.length) { fs.appendFileSync(out, ''); return; }
  const P = loadPool(), R = rules(P), fights = curveFights(R.G, P.train[0], P.train[1]);
  for (const v of mine) {
    if (V.mode === 'climb') { const row = climb(v, P, R, fights, games, seed0, +arg('iters', V.iters || 60)); fs.appendFileSync(out, JSON.stringify(row) + '\n'); console.log(v.id, row.fit0, '->', row.fit, row.ms + 'ms'); continue; }
    const t = Date.now(), sc = score(R.G, fights, v.deck, P.leader, P.level, games, seed0);
    fs.appendFileSync(out, JSON.stringify({ mode: 'rank', id: v.id, why: v.why, deck: v.deck, leader: P.leader, level: P.level, games, seed0, fights: fights.length, mean: sc.mean, per: sc.per, ms: Date.now() - t }) + '\n'); console.log(v.id, sc.mean);
  }
}
const readRows = files => [].concat(...files.map(f => fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l))));
function cmdSum(files) {
  const rows = readRows(files);
  rows.filter(r => r.mode === 'climb').sort((a, b) => b.fit - a.fit).forEach(r => console.log(`${r.id.padEnd(22)} climb ${String(r.fit0).padStart(5)} -> ${String(r.fit).padStart(5)}  ${r.accepted.length} moves  ${Math.round(r.ms / 1000)}s`));
  rows.filter(r => r.mode === 'rank').sort((a, b) => b.mean - a.mean).forEach(r => console.log(`${r.id.padEnd(22)} rank ${String(r.mean).padStart(5)}  ${r.fights} fights x ${r.games}`));
}
// the rank variants: every start deck and every climbed deck (a climbed deck that did not move is its start)
function cmdRankFile() {
  const rows = readRows(arg('rows').split(',')), V = JSON.parse(fs.readFileSync(path.join(DIR, `climb-${FROM}.json`), 'utf8')), seen = new Set(), out = [];
  const add = (id, deck, why) => { const k = JSON.stringify(Object.keys(deck).sort().map(x => [x, deck[x]])); if (seen.has(k)) return; seen.add(k); out.push({ id, why, deck }); };
  rows.filter(r => r.mode === 'climb').sort((a, b) => b.fit - a.fit).forEach(r => add('climb-' + r.id, r.deck, `climbed from ${r.id} (${r.fit0} -> ${r.fit} on the training seeds)`));
  V.variants.forEach(v => add(v.id, v.deck, v.why));
  const f = path.join(DIR, `rank-${FROM}.json`); fs.writeFileSync(f, JSON.stringify({ about: `REF4160 rank: start and climbed decks, series ${FROM}-${SERIES[1]}`, mode: 'rank', series: `${FROM}-${SERIES[1]}`, variants: out }, null, 1) + '\n');
  console.log(out.length, 'decks ->', path.relative(ROOT, f));
}
const apart = (a, b) => { let d = 0; new Set(Object.keys(a).concat(Object.keys(b))).forEach(id => d += Math.abs((a[id] || 0) - (b[id] || 0))); return d / 2; };
function cmdPick() {
  const rows = readRows(arg('rows').split(',')).filter(r => r.mode === 'rank').sort((a, b) => b.mean - a.mean), K = +arg('k', 8), A = +arg('apart', 6), P = loadPool(), pick = [];
  for (const r of rows) { if (pick.length >= K) break; if (pick.every(p => apart(p.deck, r.deck) >= A)) pick.push(r); }
  const B = lib(), D = B.CARD_DEFS_BASELINE;
  const set = { id: `series-${prevTag}`, about: `REF4160 (SERIES1-1): the reference for Maps ${FROM}-${SERIES[1]}, the best ${pick.length} decks (at least ${A} copies apart) a player can build from the cards the game gives through Map ${FROM - 1}, ranked by mean win rate over the Maps ${P.train[0]}-${P.train[1]} curve fights (${rows[0] ? rows[0].games : '?'} games a fight, seed0 ${rows[0] ? rows[0].seed0 : '?'}). Leader and every copy at Lv ${P.level} (referencePlayerLevel(${P.levelAt})). Method: tools/ref4160/series_ref.js header.`,
    series: `${FROM}-${SERIES[1]}`, poolAt: P.poolAt, levelAt: P.levelAt, level: P.level, leader: P.leader, train: P.train, generated: new Date().toISOString().slice(0, 10), ranked: rows.length,
    decks: pick.map((r, i) => ({ k: i + 1, id: r.id, why: r.why, gauntlet: r.mean, counts: r.deck, names: Object.entries(r.deck).map(([id, n]) => `${n}x ${(D[id] || {}).name || id}`).join(', ') })) };
  fs.writeFileSync(OUT_SET, JSON.stringify(set, null, 1) + '\n'); console.log(pick.length, 'decks ->', path.relative(ROOT, OUT_SET)); pick.forEach((r, i) => console.log(i + 1, r.id, r.mean));
}

// ---------------------------------------------------------------- tally: a road measure per map (road_summary's counts; it prints Maps 0-40 only)
// node tools/ref4160/series_ref.js tally <rows.jsonl> [--maps 41-49] [--retarget]   --retarget scores the rows against the targets of the checkout
// (skirmishTargetBand: on a branch with ROAD_CURVE_SERIES, the series line). In band = lo <= win <= hi; within 10 / beyond 20 = |win - target|.
const CHALLENGE_DROP = 0.10; // tools/skirmish_pass.js's (DF3-1: a challenge skirmish's target minus 10 points)
function cmdTally(files) {
  const [lo, hi] = range(arg('maps', '41-49')), G = argv.includes('--retarget') ? lib().G : null;
  const rows = readRows(files).filter(r => r.curve !== false && Math.max(r.mapNo, r.unlock || 0) >= lo && Math.max(r.mapNo, r.unlock || 0) <= hi).map(r => { if (!G) return r;
    const m = G.CONQUEST_MAPS.find(x => x.id === r.map), n = m.nodes.find(x => x.key === r.key); G.NODE_MAP_HINT.set(n, m.id); const b = G.skirmishTargetBand(m.id, n);
    // 2026-12-18 (ROAD4160 review): a challenge fight aims 10 lower, as skirmish_pass fightBand (CHALLENGE_DROP, DF3-1), so --retarget scores the rows as the measure did
    const t = n.challenge && b.curve ? Math.max(G.ROAD_CURVE_LINE.floor, b.t - CHALLENGE_DROP) : b.t, blo = t === b.t ? b.lo : Math.max(G.ROAD_CURVE_LINE.floor, t - G.ROAD_CURVE_TOL), bhi = t === b.t ? b.hi : t + G.ROAD_CURVE_TOL;
    return Object.assign({}, r, { target: pc(t), lo: pc(blo), hi: pc(bhi) }); });
  const groups = {}; rows.forEach(r => { const k = (r.side ? 'side ' : '') + Math.max(r.mapNo, r.unlock || 0) + ' ' + r.mapName; (groups[k] = groups[k] || []).push(r); });
  const line = (k, rs) => { const g = rs.map(r => r.win - r.target), m = a => a.reduce((t, x) => t + x, 0) / a.length;
    return `| ${k} | ${rs.length} | ${rs.filter(r => r.lo <= r.win && r.win <= r.hi).length} | ${g.filter(x => Math.abs(x) <= 10).length} | ${g.filter(x => Math.abs(x) > 20).length} | ${(Math.round(m(g) * 10) / 10).toFixed(1)} | ${m(rs.map(r => r.win)).toFixed(1)} | ${m(rs.map(r => r.target)).toFixed(1)} |`; };
  console.log('| map | curve fights | in band | within 10 | beyond 20 | mean gap | mean win | mean target |\n|---|---|---|---|---|---|---|---|');
  Object.keys(groups).sort((a, b) => parseInt(a.replace(/^side /, '')) - parseInt(b.replace(/^side /, '')) || (a < b ? -1 : 1)).forEach(k => console.log(line(k, groups[k])));
  console.log(line('**all**', rows));
}

// ---------------------------------------------------------------- 5. measure (skirmish_pass)
// The series set's row for one fight: each deck plays ceil(games / K) games on the same seeds; the fight's win rate is the decks' mean.
const SETS = {}; function loadSet(file) { const f = path.resolve(ROOT, file || OUT_SET); return SETS[f] || (SETS[f] = JSON.parse(fs.readFileSync(f, 'utf8'))); }
function measureFight(G, f, node, games, seed0, file) {
  const alt = process.argv.find(x => x.startsWith('--series-file=')); if (alt) file = alt.slice(14); // a probe set in its place (REF4160: the Map 40 road deck)
  const S = loadSet(file), per = Math.max(1, Math.ceil(games / S.decks.length)), ff = { map: f.map, node }, mean = a => a.reduce((t, x) => t + x, 0) / a.length;
  const lead = process.argv.includes('--series-no-leader') ? null : S.leader; // a reading of the leader's share (REF4160)
  const res = S.decks.map(d => { const ctx = setup(G, ff, d.counts, lead, S.level, seed0, node, S.levelAt); return { r: play(G, ctx, per), ctx }; }), c0 = res[0].ctx;
  return { win: pc(mean(res.map(x => x.r.w / per))), loss: pc(mean(res.map(x => x.r.l / per))), rounds: res.some(x => x.r.w) ? Math.round(res.reduce((t, x) => t + x.r.wr, 0) / res.reduce((t, x) => t + x.r.w, 0) * 10) / 10 : null,
    hpLost: pc(mean(res.map(x => x.r.lost / per))), cpu: c0.cpu, stage: 'series ' + S.id.replace(/^series-/, '') + (lead ? '' : ' no leader'), level: S.level, hp: c0.sc.hp, shield: c0.sc.shield, overridden: c0.sc.overridden, perDeck: per,
    series: S.decks.map((d, i) => ({ k: d.k, win: pc(res[i].r.w / per) })) };
}

if (require.main === module) {
  const c = argv[0];
  if (c === 'pool') cmdPool(); else if (c === 'seeds') cmdSeeds(); else if (c === 'run') cmdRun(); else if (c === 'sum') cmdSum(argv.slice(1).filter(x => !x.startsWith('--')));
  else if (c === 'rankfile') cmdRankFile(); else if (c === 'tally') cmdTally(argv.slice(1).filter((x, i, a) => !x.startsWith('--') && !(a[i - 1] || '').startsWith('--maps'))); else if (c === 'pick') cmdPick();
  else { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 24).map(l => l.replace(/^\/\/ ?/, '')).join('\n')); process.exit(1); }
}
module.exports = { curveFights, setup, play, measureFight, loadSet };
