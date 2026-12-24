#!/usr/bin/env node
// 2026-12-24 (package GUESTDECK2): Maps 0-24's road totals from measure rows (the rule of tools/ci/road_summary.js: a curve target, not endless,
// not mtut / mm / muc, the last row per fight, a row at max(map number, unlock)); in band = lo <= win <= hi, within 10 / beyond 20 = |win - target|.
//   node tools/guestdeck2/sum.js <rows.jsonl> [maxmap=24] [worst=12] [--json]
'use strict';
const fs = require('fs');
const [file, maxmap = 24, worstN = 12] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const by = {}; fs.readFileSync(file, 'utf8').split('\n').filter(l => l.startsWith('{')).forEach(l => { const r = JSON.parse(l); by[r.map + ':' + r.key] = r; });
const at = r => Math.max(r.mapNo, r.unlock || 0);
const rows = Object.values(by).filter(r => r.target != null && r.curve !== false && !r.endless && !['mtut', 'mm', 'muc'].includes(r.map) && at(r) <= +maxmap);
const gap = r => r.win - r.target;
const tot = rs => ({fights: rs.length, band: rs.filter(r => r.lo <= r.win && r.win <= r.hi).length, w10: rs.filter(r => Math.abs(gap(r)) <= 10).length, b20: rs.filter(r => Math.abs(gap(r)) > 20).length});
const t = tot(rows), t20 = tot(rows.filter(r => at(r) <= 20));
if (process.argv.includes('--json')) { console.log(JSON.stringify({all: t, upTo20: t20, rows: rows.map(r => ({code: r.code, name: r.name, win: r.win, target: r.target, gap: +gap(r).toFixed(1)}))})); process.exit(0); }
console.log(`${file.split('/').pop()}: Maps 0-${maxmap} ${t.fights} fights: ${t.band} in band / ${t.w10} within 10 / ${t.b20} beyond 20 (Maps 0-20: ${t20.band}/${t20.w10}/${t20.b20} of ${t20.fights}); seed ${[...new Set(rows.map(r => r.seed))].join('/')}, games ${[...new Set(rows.map(r => r.games))].join('/')}`);
rows.slice().sort((a, b) => Math.abs(gap(b)) - Math.abs(gap(a))).slice(0, +worstN).forEach(r => console.log(`  ${r.code} ${r.name}: ${r.win} vs ${+r.target.toFixed(1)} (${gap(r) > 0 ? '+' : ''}${gap(r).toFixed(1)})`));
