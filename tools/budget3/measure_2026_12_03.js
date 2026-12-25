#!/usr/bin/env node
// 2026-12-03 (package BUDGET3): every measured card's budget use at Levels 1, 3 and 10 (and Level 0 for base-0 cards), in or out of the band
// (tools/budget3/lib_2026_12_03.js), counted by scope: Maps 0-50 creatures in play, Maps 51+, out of play (unplaced), not creatures.
//   node tools/budget3/measure_2026_12_03.js [--out docs/balance/budget3/<name>.json]
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path'), L = require('./lib_2026_12_03.js');
const args = process.argv.slice(2), out = args.includes('--out') ? path.resolve(args[args.indexOf('--out') + 1]) : null;
const ctx = L.load(), cards = L.J('canonical/cards.json'), rows = L.measure(ctx, cards), counts = L.counts(rows);
const u80 = rows.filter(r=> r.scope === 'm0-50' && r.rows.some(x=> x.ok && x.u1 < 0.8)).length;
console.log('BUDGET3 measure (band: both caps, cap 1 above ' + L.FLOOR * 100 + '% of N; Levels ' + L.LEVELS.join(', ') + ' + Level 0 for base-0 cards)');
Object.keys(counts).sort().forEach(k=>{ const c = counts[k]; console.log(`  ${k.padEnd(22)} ${String(c.all).padStart(4)}: over ${c.over}, in band ${c.band}, under ${c.under}`); });
console.log(`  Maps 0-50 creatures with any level under 80% of N (inside the caps): ${u80}`);
if(out){ fs.mkdirSync(path.dirname(out), {recursive: true});
  const slim = rows.map(r=> ({id: r.id, scope: r.scope, map: r.map, from: r.from, owner: r.owner, status: r.status, over: r.over, under: r.under, rows: r.rows.map(x=> ({L: x.L, x1: x.x1, N: x.N, x2: x.x2, N2: x.N2, u1: x.u1, u2: x.u2, S: x.S}))}));
  fs.writeFileSync(out, JSON.stringify({tool: 'tools/budget3/measure_2026_12_03.js', floor: L.FLOOR, levels: L.LEVELS, counts, under80: u80, rows: slim}) + '\n'); console.log('-> ' + path.relative(L.ROOT, out)); }
