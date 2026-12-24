// 2026-12-25 (package SPREAD1, owner 12-25 03:12: "Spread ALL mechanics and activities well for me."): the puzzle placement of record
// (docs/design/spread1-puzzles-2026-12-25.json, PUZZLE1-2 a) still matches today's map order and keeps PUZZLE1's spacing rules: 43 puzzles,
// each map id at the number it has now (a map reorder fails here: rerun tools/spread1/spread_2026_12_25.js --write), Map 0 none, at most 2 a map
// (only the finales 20 and 40 hold 2), no kind on neighbouring main maps, every kind first met one map at a time.
'use strict';
const path = require('path'), ROOT = path.join(__dirname, '..');
const B = require(path.join(ROOT, 'tools/lib_bramble.js')), G = B.G;
const P = require(path.join(ROOT, 'docs/design/spread1-puzzles-2026-12-25.json')).puzzles;
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok', m); };
const numOf = id => { const m = G.CONQUEST_MAPS.find(x => x.id === id); if (!m) return null; try { return m.sub ? G.mapUnlockNumberOf(id) : G.mapNumberOf(id); } catch (e) { return G.mapNumberOf(id); } };
ok(P.length === 43, '43 World 1 puzzles (' + P.length + ')');
const off = P.filter(p => numOf(p.id) !== p.map).map(p => p.name + ' file ' + p.map + ' game ' + numOf(p.id));
ok(!off.length, 'every puzzle sits at its map\'s number today' + (off.length ? ': ' + off.join('; ') : ''));
const main = P.filter(p => !p.side), per = {}; main.forEach(p => { per[p.map] = (per[p.map] || 0) + 1; });
ok(!per[0], 'Map 0 holds none');
const two = Object.keys(per).filter(n => per[n] > 1).map(Number);
ok(Object.values(per).every(k => k <= 2) && two.every(n => n === 20 || n === 40), 'at most 2 a map, only Maps 20 / 40 hold 2 (' + two.join(', ') + ')');
const near = []; ['look', 'who', 'paths', 'next', 'drill'].forEach(k => { const at = main.filter(p => p.kind === k).map(p => p.map).sort((a, b) => a - b); at.forEach((n, i) => { if (i && n - at[i - 1] <= 1) near.push(k + ' ' + at[i - 1] + '/' + n); }); });
ok(!near.length, 'no kind on neighbouring maps' + (near.length ? ': ' + near.join(', ') : ''));
const firsts = ['look', 'who', 'paths', 'next', 'drill'].map(k => Math.min(...main.filter(p => p.kind === k).map(p => p.map))).sort((a, b) => a - b);
ok(new Set(firsts).size === 5, 'each kind first met on its own map (' + firsts.join(', ') + ')');
ok(P.every(p => p.reward || p.note), 'a puzzle without a reward card says why');
console.log(fails ? fails + ' failed' : 'all passed'); process.exit(fails ? 1 : 0);
