#!/usr/bin/env node
// 2026-12-25 (package BALROAD17): is a Map reference deck stuck in a weak corner of its search? Every deck built for Maps lo-hi (any record) is cut to what
// the player holds at map m (the PG walk's pool and copies, holes filled from m's own deck) and plays m's curve fights; the best few play again on other seeds.
//   node tools/balroad17/crossref.js --maps 23-31 --out rec.json record.json [record.json ...]
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.resolve(__dirname, '..', '..'); require('../lib/gzfs.js');
const argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const [lo, hi] = arg('maps').split('-').map(Number), recs = argv.filter(a => /\.json(\.gz)?$/.test(a) && a !== arg('out')), G = require('../lib_bramble.js').G, D = require('../lib_bramble.js').CARD_DEFS_BASELINE, R5 = require('../opt/ref5_prog.js');
const pool = m => { const c = {}; for (let k = 1; k <= 10; k++) { const st = R5.walk('bal24-' + k, m, () => null, { pg: true, side: 'otters' }); Object.keys(st.owned).forEach(id => (c[id] = c[id] || []).push(st.unlimited.has(id) ? 99 : st.owned[id])); }
  const o = {}; Object.keys(c).filter(id => D[id] && c[id].length > 5).forEach(id => { o[id] = Math.min(c[id].concat(Array(10 - c[id].length).fill(0)).sort((a, b) => a - b)[4], G.maxCopiesForRarity(D[id].rarity), 5); }); return o; };
const cnt = b => Array.isArray(b.cards) ? Object.fromEntries(b.cards.map(c => [c.id, c.n])) : b, size = d => Object.values(d).reduce((a, b) => a + b, 0), key = d => JSON.stringify(Object.entries(d).sort());
const decks = []; recs.forEach(f => Object.entries(JSON.parse(fs.readFileSync(path.resolve(ROOT, f), 'utf8')).road).forEach(([m, b]) => decks.push({ m: +m, d: cnt(b) })));
const out = {}; for (let m = lo; m <= hi; m++) { const cap = pool(m), own = G.WINRATE_REF_DECKS.road[m], lv = G.referencePlayerLevel(m), seen = new Set([key(own)]), cands = [{ from: 'now', d: own }];
  for (const x of decks) { const d = {}; Object.entries(x.d).forEach(([id, n]) => { const k = Math.min(n, cap[id] || 0); if (k) d[id] = k; }); if (size(d) < 15) continue; for (const [id, n] of Object.entries(own)) { const k = Math.min(n - (d[id] || 0), 20 - size(d)); if (k > 0) d[id] = (d[id] || 0) + k; } if (size(d) !== 20 || seen.has(key(d))) continue; seen.add(key(d)); cands.push({ from: 'map ' + x.m, d }); }
  const fights = []; G.CONQUEST_MAPS.filter(M => !M.sub && !M.endless && G.mapNumberOf(M.id) === m).forEach(M => M.nodes.forEach(n => { if (n.deck && G.roadCurveTarget(M.id, n)) fights.push([M.id, n]); }));
  const score = (d, g, s) => { let w = 0; fights.forEach(([id, n]) => { w += G.simulateReferenceFight(id, n, g, { seed0: s, deck: d, level: lv }).wins; }); return Math.round(w / fights.length / g * 1000) / 10; };
  cands.forEach(c => { c.s = score(c.d, 10, 500000); }); const top = [cands[0]].concat(cands.slice(1).sort((a, b) => b.s - a.s).slice(0, 3)); top.forEach(c => { c.t = score(c.d, 60, 700000); });
  const best = top.slice().sort((a, b) => b.t - a.t)[0], take = best.t >= top[0].t + 4 ? best : top[0]; out[m] = { score: take.t, level: lv, pool: Object.keys(cap).length, generated: '2026-12-25', cards: Object.entries(take.d).map(([id, n]) => ({ id, name: D[id].name, n })) };
  console.log(`Map ${m} (${fights.length} fights, ${cands.length} decks): ` + top.map(c => `${c.from} ${c.s} -> ${c.t}`).join(' | ') + `  => ${take.from}`); }
fs.writeFileSync(path.resolve(ROOT, arg('out')), JSON.stringify({ note: 'BALROAD17: tools/balroad17/crossref.js', road: out }, null, 1) + '\n');
