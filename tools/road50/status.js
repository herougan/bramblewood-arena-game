#!/usr/bin/env node
// 2026-12-03 (package ROAD50 phase 2b): the road's balancing status from skirmish_pass measure files: road-curve fights in band / within 10 points
// of the target / beyond 20, of all, and the worst maps (mean gap). Rows carry their band from measure time (skirmish_pass bandOf).
//   node tools/road50/status.js <tag> [<tag> ...] [--maxmap=50] [--list]   later tags win per fight (a round's re-measure over the full measure)
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path');
const argv = process.argv.slice(2), tags = argv.filter(a=> !a.startsWith('--')), opt = (k, d)=>{ const a = argv.find(x=> x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const MAXMAP = +opt('maxmap', 50), rows = {};
for(const t of tags) fs.readFileSync(path.join(__dirname, '..', '..', 'docs', 'balance', `skirmish-pass-${t}.jsonl`), 'utf8').split('\n').filter(Boolean).forEach(l=>{ const r = JSON.parse(l); rows[r.map + ':' + r.key] = r; });
const list = Object.values(rows).filter(r=> r.curve && !r.endless && r.mapNo <= MAXMAP), gap = r=> r.win - r.target;
const inBand = list.filter(r=> r.green === 'green').length, w10 = list.filter(r=> Math.abs(gap(r)) <= 10).length, b20 = list.filter(r=> Math.abs(gap(r)) > 20).length;
if(MAXMAP > 20){ const l20 = list.filter(r=> r.mapNo <= 20), p = n=> Math.round(n / Math.max(1, l20.length) * 100), a = l20.filter(r=> r.green === 'green').length, b = l20.filter(r=> Math.abs(gap(r)) <= 10).length, c = l20.filter(r=> Math.abs(gap(r)) > 20).length;
  console.log(`${l20.length} road-curve fights (Maps 0-20): in band ${a} (${p(a)}%), within 10 ${b} (${p(b)}%), beyond 20 ${c} (${p(c)}%)`); } // 2026-12-03: both lines in the round report
const byMap = {}; list.forEach(r=> (byMap[r.map] = byMap[r.map] || []).push(r));
const worst = Object.entries(byMap).map(([m, rs])=> ({m, no: rs[0].mapNo, name: rs[0].mapName, gap: rs.reduce((t, r)=> t + gap(r), 0) / rs.length, abs: rs.reduce((t, r)=> t + Math.abs(gap(r)), 0) / rs.length})).sort((a, b)=> b.abs - a.abs);
const pct = n=> Math.round(n / Math.max(1, list.length) * 100);
console.log(`${list.length} road-curve fights (Maps 0-${MAXMAP}): in band ${inBand} (${pct(inBand)}%), within 10 ${w10} (${pct(w10)}%), beyond 20 ${b20} (${pct(b20)}%)`);
console.log('worst maps: ' + worst.slice(0, 5).map(w=> `${w.name} (Map ${w.no}) ${w.gap > 0 ? '+' : ''}${Math.round(w.gap)}`).join(', '));
if(argv.includes('--list')) list.filter(r=> r.green !== 'green').sort((a, b)=> Math.abs(gap(b)) - Math.abs(gap(a))).forEach(r=> console.log(' ', String(r.code).padEnd(9), String(r.role).padEnd(9), 'target', String(r.target).padEnd(5), 'win', String(r.win).padEnd(5), r.name));
