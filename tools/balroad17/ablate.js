#!/usr/bin/env node
// 2026-12-25 (package BALROAD17): the road's fights as `skirmish_pass measure` plays them, with one rule of the fight changed at a time, to see
// which one makes a map too easy or too hard. The engine is patched in memory (no file changes).
//   node tools/balroad17/ablate.js run --variants <file> --games 400 --seed 7300 [--only id,id] [--shard i --of n --workers k --out f]   (gauntlet.yml's CLI)
//   the file: {maps: [lo, hi], fights?: [codes], base: rows file (its codes, targets), sets: [{id, bees?: 0, armorCap?: N, armorFloor?: 1, cards?: {id: {attack, health, effects, cost}}}]}
//   sum rows.jsonl: per set, in band / within 10 / beyond 20 per map range, and the mean gap
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), Module = require('module');
const ROOT = path.resolve(__dirname, '..', '..'), argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
require('../lib/gzfs.js');
const rows = f => fs.readFileSync(path.resolve(ROOT, f), 'utf8').split('\n').filter(l => l.startsWith('{')).map(l => JSON.parse(l));
const at = r => Math.max(r.mapNo, r.unlock || 0), curve = r => r.target != null && r.curve !== false && !r.endless && !['mtut', 'mm', 'muc'].includes(r.map);
function load(set) { // the engine's source with the set's rule, then the game's fight build on it
  const f = path.join(ROOT, 'bramblewood-engine.js'); let s = fs.readFileSync(f, 'utf8'); const rep = (a, b) => { if (!s.includes(a)) throw new Error('engine: no "' + a.slice(0, 60) + '"'); s = s.replace(a, b); };
  if (set.armorCap != null) rep('const cut = Math.min(amount, pl.hqArmor);', `const cut = Math.min(amount, pl.hqArmor, ${set.armorCap});`);
  if (set.armorFloor) rep('const cut = Math.min(amount, pl.hqArmor);', `const cut = Math.min(amount - ${set.armorFloor}, pl.hqArmor);`);
  if (set.bees === 0) rep("ai.loopCards.filter(id=> CARD_DEFS[id]) : ['bee-tank'];", 'ai.loopCards.filter(id=> CARD_DEFS[id]) : [];');
  const m = new Module(f, module); m.filename = f; m.paths = Module._nodeModulePaths(ROOT); m._compile(s, f); m.loaded = true; require.cache[f] = m;
  const B = require('../lib_bramble.js'); Object.entries(set.cards || {}).forEach(([id, d]) => Object.assign(B.CARD_DEFS_BASELINE[id], d)); return B.G;
}
function run() {
  const vf = arg('variants'), V = JSON.parse(fs.readFileSync(path.resolve(ROOT, vf), 'utf8')), games = +arg('games', 400), seed = Number(arg('seed', 7300)) || 7300, only = (arg('only', '') || '').split(',').filter(Boolean);
  const shard = +arg('shard', 0), of = +arg('of', 1), workers = +arg('workers', 1), out = path.resolve(arg('out', 'part.jsonl')); fs.appendFileSync(out, '');
  const sets = V.sets.filter(s => !only.length || only.includes(s.id)), si = arg('set', null);
  if (si === null) { // a process a set: the patched engine is loaded once
    const jobs = sets.map(s => s.id); let live = 0; const next = () => { while (live < workers && jobs.length) { const id = jobs.shift(), o = out + '.' + id; live++;
      cp.spawn(process.execPath, [__filename, 'run', '--variants', vf, '--games', games, '--seed', seed, '--shard', shard, '--of', of, '--set', id, '--out', o].map(String), { stdio: 'inherit' }).on('exit', () => { if (fs.existsSync(o)) { fs.appendFileSync(out, fs.readFileSync(o)); fs.unlinkSync(o); } live--; next(); }); } }; next(); return; }
  const set = sets.find(s => s.id === si), G = load(set), list = rows(V.base).filter(r => curve(r) && at(r) >= V.maps[0] && at(r) <= V.maps[1] && (!V.fights || V.fights.includes(r.code)));
  list.filter((r, i) => i % of === shard).forEach(r => { const m = G.CONQUEST_MAPS.find(x => x.id === r.map), n = m.nodes.find(x => x.key === r.key), t = Date.now(), q = G.simulateReferenceFight(m.id, n, games, { seed0: seed, deck: null, refSet: null });
    const w = Math.round(q.wins / games * 1000) / 10; fs.appendFileSync(out, JSON.stringify({ set: si, map: r.map, key: r.key, code: r.code, name: r.name, mapNo: r.mapNo, unlock: r.unlock, target: r.target, lo: r.lo, hi: r.hi, curve: r.curve, games, seed, win: w, loss: Math.round(q.losses / games * 1000) / 10, rounds: q.avgRounds && Math.round(q.avgRounds * 10) / 10, ms: Date.now() - t }) + '\n'); });
}
function sum(files) {
  const by = {}; files.forEach(f => rows(f).forEach(r => { (by[r.set] = by[r.set] || {})[r.code] = r; }));
  Object.entries(by).forEach(([s, o]) => { const q = Object.values(o), tot = (lo, hi) => { const z = q.filter(r => at(r) >= lo && at(r) <= hi); if (!z.length) return '-'; const g = r => r.win - r.target; return `${z.filter(r => r.lo <= r.win && r.win <= r.hi).length}/${z.filter(r => Math.abs(g(r)) <= 10).length}/${z.filter(r => Math.abs(g(r)) > 20).length} of ${z.length} (mean ${(z.reduce((t, r) => t + g(r), 0) / z.length).toFixed(1)})`; };
    console.log(`${s.padEnd(12)} 0-20 ${tot(0, 20)} | 21-24 ${tot(21, 24)} | 25-30 ${tot(25, 30)} | 31-37 ${tot(31, 37)} | 38-40 ${tot(38, 40)} | 41-49 ${tot(41, 49)} | all 0-40 ${tot(0, 40)}`); });
}
if (argv[0] === 'run') run(); else if (argv[0] === 'sum') sum(argv.slice(1).filter(a => !a.startsWith('--')));
