#!/usr/bin/env node
// 2026-12-24 (package MAPSK3): two road measures side by side, by map id and fight key (fight codes move when maps do): in band / within 10 /
// beyond 20 for Maps 0-20, 21-40 and 41-49 (main curve fights; side fights apart), and the fights that moved 5+ points or crossed their band.
//   node tools/mapsk3/compare_2026_12_24.js <before.jsonl> <after.jsonl> [--all]
'use strict';
const fs = require('fs');
const rows = f => fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)).filter(r => r.curve);
const [A, B] = process.argv.slice(2, 4).map(rows), key = r => r.map + ':' + r.key, a = Object.fromEntries(A.map(r => [key(r), r]));
const zone = r => { const n = Math.max(r.mapNo, r.unlock || 0); return n <= 20 ? '0-20' : n <= 40 ? '21-40' : n <= 49 ? '41-49' : null; };
const gap = r => r.win - r.target, inb = r => r.win >= r.lo && r.win <= r.hi;
const tally = (rs, side) => { const t = { n: 0, band: 0, w10: 0, b20: 0 }; rs.filter(r => !!r.side === side).forEach(r => { t.n++; if (inb(r)) t.band++; if (Math.abs(gap(r)) <= 10) t.w10++; if (Math.abs(gap(r)) > 20) t.b20++; }); return `${t.band}/${t.w10}/${t.b20} of ${t.n}`; };
for (const z of ['0-20', '21-40', '41-49']) { const ra = A.filter(r => zone(r) === z), rb = B.filter(r => zone(r) === z);
  console.log(`Maps ${z}: main ${tally(ra, false)} -> ${tally(rb, false)}; side ${tally(ra, true)} -> ${tally(rb, true)}`); }
const moved = B.filter(r => a[key(r)] && zone(r)).map(r => ({ r, p: a[key(r)] })).filter(({ r, p }) => process.argv.includes('--all') || Math.abs(r.win - p.win) >= 5 || inb(r) !== inb(p) || r.mapNo !== p.mapNo);
moved.sort((x, y) => x.r.mapNo - y.r.mapNo || x.r.code.localeCompare(y.r.code, undefined, { numeric: true }))
  .forEach(({ r, p }) => console.log(`${(p.code === r.code ? r.code : p.code + '->' + r.code).padEnd(12)} ${r.map}:${r.key} ${p.win} -> ${r.win} (target ${r.target} [${r.lo}-${r.hi}]${p.target !== r.target ? ', was ' + p.target : ''}) ${inb(r) ? 'in' : 'OUT ' + (gap(r) > 0 ? '+' : '') + gap(r).toFixed(1)}`));
const outs = B.filter(r => zone(r) && !r.side && Math.abs(gap(r)) > 10).sort((x, y) => Math.abs(gap(y)) - Math.abs(gap(x)));
console.log('main fights over 10 off:', outs.map(r => `${r.code} ${gap(r) > 0 ? '+' : ''}${gap(r).toFixed(1)}`).join(', '));
