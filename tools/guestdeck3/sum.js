#!/usr/bin/env node
// 2026-12-25 (package GUESTDECK3): a road-measure rows file's totals per range, main and side fights together, the road_summary rule (a curve
// target, not endless, not mtut / mm / muc, the last row per fight, a fight at max(map number, unlock)): in band / within 10 / beyond 20 for
// Maps 0-20, 21-40, 41-49 and 0-24, and the fights beyond --worst (20) points.   node tools/guestdeck3/sum.js rows.jsonl [--worst 20]
'use strict';
const fs = require('fs'), argv = process.argv.slice(2), file = argv.find(a => !a.startsWith('--')), worst = argv.includes('--worst') ? +argv[argv.indexOf('--worst') + 1] : 20;
const txt = /\.gz$/.test(file) ? require('zlib').gunzipSync(fs.readFileSync(file)).toString() : fs.readFileSync(file, 'utf8');
const by = {}; txt.split('\n').filter(l => l.startsWith('{')).forEach(l => { const r = JSON.parse(l); if (r.map && r.key) by[r.map + ':' + r.key] = r; });
const at = r => Math.max(r.mapNo, r.unlock || 0), gap = r => r.win - r.target;
const rows = Object.values(by).filter(r => r.target != null && r.curve !== false && !r.endless && !['mtut', 'mm', 'muc'].includes(r.map));
const tot = (lo, hi) => { const rs = rows.filter(r => at(r) >= lo && at(r) <= hi); return `${rs.filter(r => r.lo <= r.win && r.win <= r.hi).length}/${rs.filter(r => Math.abs(gap(r)) <= 10).length}/${rs.filter(r => Math.abs(gap(r)) > 20).length} of ${rs.length}`; };
console.log(`${file.split('/').pop()} (seed ${[...new Set(rows.map(r => r.seed))].join('/')}, ${[...new Set(rows.map(r => r.games))].join('/')} games): in band / within 10 / beyond 20: 0-20 ${tot(0, 20)}; 21-40 ${tot(21, 40)}; 41-49 ${tot(41, 49)}; 0-24 ${tot(0, 24)}`);
rows.filter(r => at(r) <= 49 && Math.abs(gap(r)) > worst).sort((a, b) => Math.abs(gap(b)) - Math.abs(gap(a))).forEach(r => console.log(`  ${r.code.padEnd(7)} ${r.name.padEnd(26)} ${String(r.win).padStart(5)} t ${+r.target.toFixed(1)} (${gap(r) > 0 ? '+' : ''}${gap(r).toFixed(1)})`));
