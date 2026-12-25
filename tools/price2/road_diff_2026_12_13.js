#!/usr/bin/env node
// 2026-12-13 (package PRICE2): two road measures (docs/balance/skirmish-pass-<tag>.jsonl) side by side: fights that moved more than
// --min points (default 10), the in band / within 10 / beyond 20 counts of each, and the named cards' fights (--cards a,b: their deck holds one).
//   node tools/price2/road_diff_2026_12_13.js <tagA> <tagB> [--min 10] [--cards a,b]
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..', '..');
const [ta, tb] = process.argv.slice(2), arg = k => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : null; };
const min = +(arg('min') || 10), cards = (arg('cards') || '').split(',').filter(Boolean);
const load = t => fs.readFileSync(path.join(ROOT, 'docs', 'balance', `skirmish-pass-${t}.jsonl`), 'utf8').trim().split('\n').map(l => JSON.parse(l)).filter(r => r.curve !== false && r.mapNo <= 20);
const A = load(ta), B = load(tb), byA = Object.fromEntries(A.map(r => [r.key, r]));
const counts = rows => { const c = (s) => { const rs = rows.filter(r => !!r.side === s), g = rs.map(r => Math.abs(r.win - r.target)); return `${rs.filter(r => r.lo <= r.win && r.win <= r.hi).length} in band / ${g.filter(x => x <= 10).length} within 10 / ${g.filter(x => x > 20).length} beyond 20 of ${g.length}`; }; // tools/ci/road_summary.js's counts
  return `main ${c(false)}; side ${c(true)}`; };
console.log(`${ta}: ${counts(A)}\n${tb}: ${counts(B)}`);
const moved = B.filter(r => byA[r.key] && Math.abs(r.win - byA[r.key].win) > min).sort((x, y) => Math.abs(y.win - byA[y.key].win) - Math.abs(x.win - byA[x.key].win));
console.log(`moved more than ${min} points: ${moved.length}`);
moved.forEach(r => console.log(`  ${r.code} (${r.key}) ${r.name}: ${byA[r.key].win} -> ${r.win} (target ${r.target}, gap ${(byA[r.key].win - r.target).toFixed(1)} -> ${(r.win - r.target).toFixed(1)})`));
if (cards.length) { console.log(`fights holding ${cards.join(', ')}:`);
  B.filter(r => Object.keys(r.deck || {}).some(id => cards.includes(id))).forEach(r => console.log(`  ${r.code} (${r.key}) ${r.name}: ${byA[r.key] ? byA[r.key].win : '-'} -> ${r.win} (target ${r.target}) ${Object.keys(r.deck).filter(id => cards.includes(id)).map(id => id + ' x' + r.deck[id]).join(' ')}`)); }
