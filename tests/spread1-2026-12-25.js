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
// 2026-12-25 (SPREAD1-RULES): no new clump (6+ new things on a map other than 0) and no 9-map stretch without a new place. Two named, dated lists
// hold what is known. SPREAD1_APP is cleared by SPREAD1-APP's move (Stomping Grounds 23, Test Lab 28): an entry that no longer reproduces fails, so
// the package has to empty it. CLUMPS_2026_12_25 is the card and field clumps a place move cannot clear (SPREAD1-2 / -3 YET): a cap per map.
const SPREAD1_APP = { places: { 21: 6 }, gaps: ['22-30'] };
// 2027-01-01 (decision ZONES3-3): Maps 8 / 9 / 10 / 18 / 19 each gain one new skill (Wellspring, Disarm, Injury, Haze, Undermine; a zone counts once, as its skill). Real, not a double
// count: no fight there shows more than 2 and a first fight shows 1, so they stay for this release. 2027-01-01 (ROAD2): Wellspring and Disarm moved to Maps 15 and 12 (4 new things each before), Undermine off Map 19: 8 and 9 one lower, 19 off the list.
// 27: 6 (ROAD2, FUN2-1): Kin Rally with the Warren Scout; Map 26 before it has no room either.
// 17: 7 (2027-01-01, NOTES1-1): Revenge on the War Panther, the map's one card with no skill; it meets the player only in its own fights.
const CLUMPS_2026_12_25 = { 1: 10 /* 2026-12-31 (FOLD11): the owner's own list */, 3: 7, 4: 6, 6: 7, 7: 8, 8: 11, 9: 8, 10: 9, 11: 9, 13: 6, 16: 6, 17: 7, 18: 6, 21: 12, 27: 6, 32: 6, 35: 6, 40: 7 };
const log = console.log; console.log = () => {}; let S; try { S = require(path.join(ROOT, 'tools/spread1/spread_2026_12_25.js')); } finally { console.log = log; }
const over = S.newAt.filter(r => r.n && r.total >= 6 && r.total > (CLUMPS_2026_12_25[r.n] || 0)).map(r => 'Map ' + r.n + ': ' + r.total);
ok(!over.length, 'no new or larger clump of 6+ new things' + (over.length ? ': ' + over.join(', ') : ''));
const gone = Object.keys(CLUMPS_2026_12_25).filter(n => S.newAt.find(r => r.n === +n).total < 6);
ok(!gone.length, 'every listed clump still is one (else delete its entry)' + (gone.length ? ': Maps ' + gone.join(', ') : ''));
const long = S.gaps.places.filter(([a, b]) => b - a + 1 >= 9).map(g => g.join('-'));
ok(long.every(g => SPREAD1_APP.gaps.includes(g)), 'no 9-map stretch without a new place (' + (long.join(', ') || 'none') + ')');
const stale = SPREAD1_APP.gaps.filter(g => !long.includes(g)).concat(Object.entries(SPREAD1_APP.places).filter(([n, k]) => S.newAt.find(r => r.n === +n).places.length < k).map(([n]) => 'Map ' + n + ' places'));
ok(!stale.length, 'SPREAD1_APP entries still reproduce (SPREAD1-APP deletes them)' + (stale.length ? ': ' + stale.join(', ') : ''));
console.log(fails ? fails + ' failed' : 'all passed'); process.exit(fails ? 1 : 0);
