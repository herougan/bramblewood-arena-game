#!/usr/bin/env node
// 2026-12-25 (package BALROAD17, from PLAYTEST1): the beginner decks, a second reference for the first hour (Maps 0-2, main fights), per fight and faction.
// What a new guest holds before each fight: tools/opt/ref5_prog.js' economy walk (10 players, the cards at least 6 hold, the middle copies) with the real
// 20-card start and first clears at rank B / C (the Map reference's walk assumes A / B, whole maps, and an optimiser builds its deck). What he does with it:
// every new card costing 0-1 Lumber with more Attack + Health than his deck's weakest card takes that card's place. Nothing else is ever moved.
//   build                      -> docs/balance/ref/beginner.json: {decks: {<side>: {<code>: counts}}}; sides otters, hummingbirds (today's live
//                                 tutorial row), hummingbirds-new (FACTIONKIT1-2, waiting), and <side>-start (the starting deck, never touched)
//   measure --games 200 --seed 7300 [--sides a,b] [--fights 1-5,..] [--trial picks.json] [--out rows.jsonl]     the fights against each deck
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.resolve(__dirname, '..', '..'), argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const FILE = path.join(ROOT, 'docs', 'balance', 'ref', 'beginner.json'), B = require('../lib_bramble.js'), G = B.G, D = B.CARD_DEFS_BASELINE, size = d => Object.values(d).reduce((a, b) => a + b, 0);
const LIVE_HB = { 'crimson-wing-duelist-cadet': 'mosswing-laborer', 'cobalt-talon-skirmisher': 'crimson-wing-recruit', 'violet-vane-fletcher': 'cobalt-talon-fledgling' };
const SIDES = { otters: { side: 'otters' }, 'otters-start': { side: 'otters', still: true }, hummingbirds: { side: 'hummingbirds', start: ids => ids.map(id => LIVE_HB[id] || id) }, 'hummingbirds-start': { side: 'hummingbirds', start: ids => ids.map(id => LIVE_HB[id] || id), still: true }, 'hummingbirds-new': { side: 'hummingbirds' } };
function build() {
  const R5 = require('../opt/ref5_prog.js'), out = {}, own = {};
  for (const [name, S] of Object.entries(SIDES)) { const at = {}; // code -> [collection a player]
    for (let k = 1; k <= 10; k++) R5.walk('bal24-' + k, 3, () => null, { pg: true, side: S.side, start: S.start, rank: { skirmish: 'B', elite: 'C' },
      fight: (i, m, n, st, fac) => { if (m.sub || i > 2) return; const c = Object.assign({}, st.owned); fac.forEach(id => { if (--c[id] <= 0) delete c[id]; }); (at[n.code || n.key] = at[n.code || n.key] || []).push(c); } }); // this map's faction cards come after it
    const codes = Object.keys(at).filter(c => at[c].length === 10).sort((a, b) => (a < b ? -1 : 1)), holds = {};
    codes.forEach(c => { const o = {}; new Set([].concat(...at[c].map(Object.keys))).forEach(id => { const v = at[c].map(x => x[id] || 0).sort((a, b) => a - b); if (v[4] > 0) o[id] = Math.min(v[4], G.maxCopiesForRarity(D[id].rarity)); }); holds[c] = o; });
    const pow = id => (D[id].attack || 0) + (D[id].health || 0), deck = Object.assign({}, holds[codes[0]]); while (size(deck) > 20) { const low = Object.keys(deck).sort((a, b) => pow(a) - pow(b) || (a < b ? -1 : 1))[0]; if (!--deck[low]) delete deck[low]; }
    let prev = holds[codes[0]]; out[name] = {}; own[name] = {};
    codes.forEach(c => { const h = holds[c]; if (!S.still) Object.keys(h).sort((a, b) => pow(b) - pow(a) || (a < b ? -1 : 1)).forEach(id => { for (let k = (h[id] || 0) - (prev[id] || 0); k > 0; k--) { const low = Object.keys(deck).sort((a, b) => pow(a) - pow(b) || (a < b ? -1 : 1))[0];
        if ((D[id].cost || 0) > 1 || (D[id].attack == null) || pow(id) <= pow(low)) break; if (!--deck[low]) delete deck[low]; deck[id] = (deck[id] || 0) + 1; } });
      prev = h; out[name][c] = Object.assign({}, deck); own[name][c] = size(h); }); }
  fs.writeFileSync(FILE, JSON.stringify({ id: 'beginner', about: 'BALROAD17: tools/balroad17/beginner.js build. Not a refSet of the game; read by tools/skirmish_pass.js measure (rows\' bg) and tools/ci/road_summary.js.', generated: '2026-12-25', held: own, decks: out }, null, 1) + '\n');
  Object.entries(out).forEach(([s, o]) => Object.entries(o).forEach(([c, d]) => console.log(s.padEnd(17), c, 'holds', own[s][c], 'plays', size(d), 'cost', (Object.entries(d).reduce((t, [id, n]) => t + n * (D[id].cost || 0), 0) / size(d)).toFixed(2), Object.entries(d).map(x => x.join(':')).join(' '))));
}
let _set = null; const set = () => _set || (_set = JSON.parse(fs.readFileSync(FILE, 'utf8')).decks);
const SHOW = ['otters', 'otters-start', 'hummingbirds', 'hummingbirds-start']; // the standing measure's sides
// {side: win%} of a fight for the beginner decks, or null off Maps 0-2's main fights; node may be a trial copy
function beginnerWins(mapId, node, games, seed, sides) { const c = node.code || node.key, o = {}; if (!set().otters[c]) return null;
  (sides || SHOW).forEach(s => { o[s] = Math.round(G.simulateReferenceFight(mapId, node, games, { seed0: seed, deck: set()[s][c], level: 0 }).wins / games * 1000) / 10; }); return o; }
module.exports = { beginnerWins, set, SIDES };
if (require.main === module) { if (argv[0] === 'build') build(); else if (argv[0] === 'measure') {
  const games = +arg('games', 200), seed = +arg('seed', 7300), sides = (arg('sides', '') || Object.keys(SIDES).join(',')).split(','), only = (arg('fights', '') || '').split(',').filter(Boolean), trial = arg('trial', null) ? JSON.parse(fs.readFileSync(arg('trial'), 'utf8')) : {}, tr = require('../road4160c/trials.js').trialNode;
  console.log('fight  target  60%   Map ref  ' + sides.join('  '));
  G.CONQUEST_MAPS.filter(m => !m.sub && !m.endless && !m.tower && G.mapNumberOf(m.id) <= 2 && m.id !== 'mtut').forEach(m => m.nodes.forEach(n0 => { const c = n0.code || n0.key; if (!set().otters[c] || (only.length && !only.includes(c))) return; const n = tr(n0, trial[m.id + ':' + n0.key] || {}); G.NODE_MAP_HINT.set(n, m.id); const t = G.roadCurveTarget(m.id, n0), q = G.simulateReferenceFight(m.id, n, games, { seed0: seed, deck: null, refSet: null });
    const T = Math.round(t.t * 1000) / 10, row = { code: c, map: m.id, key: n0.key, name: n0.name, target: T, games, seed, win: Math.round(q.wins / games * 1000) / 10, bg: beginnerWins(m.id, n, games, seed, sides) }; console.log(c.padEnd(6), String(T).padStart(5), String(Math.round(T * 6) / 10).padStart(6), String(row.win).padStart(8), '  ', sides.map(s => String(row.bg[s]).padStart(6) + (row.bg[s] < 0.6 * T ? '!' : ' ')).join('     ')); if (arg('out')) fs.appendFileSync(arg('out'), JSON.stringify(row) + '\n'); })); } }
