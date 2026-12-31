#!/usr/bin/env node
// 2026-12-31 (LEADER2, from FOLD11's summary: the reference player wins about 9 points less with a leader): what a leader costs or gives a seat the engine plays, rule by rule, on road fights with paired seeds.
//   node tools/cpu/leader1_2026_12_31.js run --shard K/N [--games 200] [--fights 24] [--leaders wandering-traveller,thistle-baron] [--rules none,now,level] [--seed0 9100] --out <file.json>
//   node tools/cpu/leader1_2026_12_31.js show <file.json> [...]
//        [--engine <file>]     another engine file in place of bramblewood-engine.js (its git version before a change, a trial)
// Rules: none = no leader; now = the leader as the game deals it; level = the leader at the deck's level too; wait=1+attack=3 = now, with these numbers on the leader's card (a trial).
// First run (40 fights, 200 games, patches since removed; docs/balance/leader1/rules-9100.json): Wandering Traveller -7.7 as it was, -8.0 with the planner's slot, +1.4 as one scored option, -2.7 / -6.8 with 3 / 6
// points on top; Thistle Baron +17.6, +19.1 as an option, +0.4 only when nothing else is playable. The enemy's leaders as that option: -1.4 for you, -22.5 in one fight (left at LEAD-4).
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.resolve(__dirname, '..', '..'), argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
// --engine <file>: another engine file stands in for bramblewood-engine.js (its git version before a change, a trial), as LUMBER_ENGINE in tools/cpu/lumber1_2026_12_16.js
function standIn(file) { const f = path.join(ROOT, 'bramblewood-engine.js'), Module = require('module'), m = new Module(f, null); m.filename = f; m.paths = Module._nodeModulePaths(ROOT); m._compile(fs.readFileSync(file, 'utf8'), f); m.loaded = true; require.cache[f] = m; }
if (argv[0] === 'run') {
  if (arg('engine')) standIn(arg('engine')); require('../lib/gzfs.js'); const G = require('../lib_bramble.js').G, [K, N] = arg('shard', '0/1').split('/').map(Number), GAMES = +arg('games', 200), seed0 = +arg('seed0', 9100);
  const leaders = arg('leaders', 'wandering-traveller,thistle-baron').split(','), rules = arg('rules', 'none,now').split(',');
  // the fights: main maps 1-20, the first skirmish, the middle one and the boss in turn, so the sample spreads over the road
  const pool = []; G.CONQUEST_MAPS.filter(m => !m.sub && G.mapNumberOf(m.id) >= 1 && G.mapNumberOf(m.id) <= 20).forEach((m, i) => { const f = (m.nodes || []).filter(n => n.deck && Object.keys(n.deck).length && /^(skirmish|elite|boss|miniboss)$/.test(n.kind || '')); if (f.length < 3) return; [0, f.length >> 1, f.length - 1].forEach((j, k) => pool.push({ m, n: f[j], ord: k * 100 + (i * 7) % 23 })); });
  pool.sort((a, b) => a.ord - b.ord || (a.n.key < b.n.key ? -1 : 1)); const step = Math.max(1, pool.length / +arg('fights', 24)), F = []; for (let i = 0; i < pool.length && F.length < +arg('fights', 24); i += step) F.push(pool[Math.floor(i)]);
  const base = (m, n, leader, lvl) => { G.NODE_MAP_HINT.set(n, m.id); if (!leader) return G.referenceFightSetup(m.id, n, { noLeader: true, seed0 }); if (!lvl) return G.referenceFightSetup(m.id, n, { leader, seed0 });
    const ref = G.referenceDeckFor(m.id, n), d = Object.assign({}, ref.deck); d[leader] = (d[leader] || 0) + 1; const c = G.referenceFightSetup(m.id, n, { deck: d, level: ref.level, noLeader: true, seed0 }), id = Object.keys(c.mine).reverse().find(x => x === leader || x.startsWith(leader + '@')); if (--c.mine[id] <= 0) delete c.mine[id]; c.ref.leader = id; return c; };
  const play = (c) => { let w = 0; const v = []; for (let g = 0; g < GAMES; g++) { const x = G.playReferenceGame(c, g).win ? 1 : 0; w += x; v.push(x); } return { win: Math.round(w / GAMES * 1000) / 10, v: v.join('') }; };
  const rows = [], jobs = []; F.forEach(f => rules.forEach(r => (r === 'none' ? [null] : leaders).forEach(l => jobs.push({ f, r, l })))); const t0 = Date.now();
  jobs.filter((j, i) => i % N === K).forEach(({ f, r, l }) => { const c = base(f.m, f.n, l, r === 'level'); if (l && /=/.test(r)) c.defs[c.ref.leader] = Object.assign({}, c.defs[c.ref.leader], Object.fromEntries(r.split('+').map(p => { const [k, v] = p.split('='); return [k, +v]; }))); const x = play(c); rows.push(Object.assign({ key: f.n.key, map: G.mapNumberOf(f.m.id), kind: f.n.kind, enemyLeader: (c.setup.reserveLeaders || []).join(), rule: r, leader: l, level: c.ref.level, games: GAMES }, x)); });
  fs.mkdirSync(path.dirname(path.resolve(arg('out'))), { recursive: true }); fs.writeFileSync(arg('out'), JSON.stringify(rows) + '\n'); console.log(rows.length, 'rows', Math.round((Date.now() - t0) / 1000) + ' s');
} else {
  const R = [].concat(...argv.slice(1).filter(f => !f.startsWith('--')).map(f => JSON.parse(fs.readFileSync(f, 'utf8')))), none = {}; R.filter(r => r.rule === 'none').forEach(r => { none[r.key] = r; });
  const by = {}; R.forEach(r => { const k = r.rule + (r.leader ? ' ' + r.leader : ''); (by[k] = by[k] || []).push(r); });
  Object.entries(by).forEach(([k, l]) => { const d = l.map(r => r.win - (none[r.key] || r).win), m = d.reduce((a, b) => a + b, 0) / d.length, sd = Math.sqrt(d.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, d.length - 1)); console.log(k.padEnd(28), 'fights', l.length, 'win', (l.reduce((a, r) => a + r.win, 0) / l.length).toFixed(1), 'vs none', (m >= 0 ? '+' : '') + m.toFixed(1), '+-' + (1.96 * sd / Math.sqrt(d.length)).toFixed(1), 'worst', Math.min(...d).toFixed(1), 'best', Math.max(...d).toFixed(1)); });
}
