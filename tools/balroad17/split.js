#!/usr/bin/env node
// 2026-12-31 (package BALROAD17 part 2; coordinator: "in band" must not come from the yardstick alone): per map, how far its fights' mean win rate moved
// because the reference deck (and Fortify's cap, the free bees) changed, and how far because the fights did.
//   node tools/balroad17/split.js --before live.jsonl --yardstick a.jsonl[,b] --after c.jsonl[,d] [--maps 9-40]
'use strict';
require('../lib/gzfs.js'); const fs = require('fs'), argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; }, [lo, hi] = arg('maps', '0-40').split('-').map(Number);
const rd = fs_ => { const o = {}; fs_.split(',').forEach(f => fs.readFileSync(f, 'utf8').split('\n').filter(l => l[0] === '{').map(l => JSON.parse(l)).forEach(r => { if (r.target == null || r.curve === false || r.endless || r.side || ['mtut', 'mm', 'muc'].includes(r.map)) return; const k = r.map + ':' + r.key, z = o[k] = o[k] || Object.assign({}, r, { w: [] }); z.w.push(r.win); })); Object.values(o).forEach(z => { z.win = z.w.reduce((a, b) => a + b, 0) / z.w.length; }); return o; };
const A = rd(arg('before')), Y = rd(arg('yardstick')), Z = rd(arg('after')), by = {}; Object.keys(Z).filter(k => A[k] && Y[k]).forEach(k => (by[Math.max(Z[k].mapNo, Z[k].unlock || 0)] = by[Math.max(Z[k].mapNo, Z[k].unlock || 0)] || []).push(k));
const s = x => (x > 0 ? '+' : '') + x.toFixed(0), mean = (ks, f) => ks.reduce((t, k) => t + f(k), 0) / ks.length, band = (o, ks) => ks.filter(k => o[k].win >= Z[k].lo && o[k].win <= Z[k].hi).length;
Object.keys(by).map(Number).filter(m => m >= lo && m <= hi).sort((a, b) => a - b).forEach(m => { const ks = by[m]; console.log(`Map ${m}: gap ${s(mean(ks, k => A[k].win - A[k].target))} -> ${s(mean(ks, k => Z[k].win - Z[k].target))}; the yardstick ${s(mean(ks, k => Y[k].win - A[k].win))}, the fights ${s(mean(ks, k => Z[k].win - Y[k].win))}; in band ${band(A, ks)} -> ${band(Y, ks)} -> ${band(Z, ks)} of ${ks.length}`); });
