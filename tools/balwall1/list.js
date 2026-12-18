#!/usr/bin/env node
// 2026-12-19 (package BALWALL1): Maps 21-40 curve fights off their target on two or more road measures, side by side.
// A fight is listed when it is beyond 20 on any file or more than 10 off on all of them (the brief's step 1).
//   node tools/balwall1/list.js <a.jsonl> <b.jsonl> [...]   (reads <f>.gz when only that is there)
'use strict';
const fs = require('fs'), zlib = require('zlib');
const files = process.argv.slice(2);
const read = f => (fs.existsSync(f) ? (/\.gz$/.test(f) ? zlib.gunzipSync(fs.readFileSync(f)).toString() : fs.readFileSync(f, 'utf8')) : zlib.gunzipSync(fs.readFileSync(f + '.gz')).toString());
const at = r => Math.max(r.mapNo, r.unlock || 0);
const sets = files.map(f => { const by = {}; read(f).split('\n').filter(Boolean).forEach(l => { const r = JSON.parse(l); if (r.target != null && !r.endless && r.curve !== false && at(r) > 20 && at(r) <= 40) by[r.map + ':' + r.key] = r; }); return by; });
const keys = Object.keys(sets[0]);
const out = [];
for (const k of keys) {
  const rs = sets.map(s => s[k]); if (rs.some(r => !r)) continue;
  const g = rs.map(r => r.win - r.target);
  if (g.some(x => Math.abs(x) > 20) || g.every(x => Math.abs(x) > 10)) out.push({ r: rs[0], g, w: rs.map(r => r.win) });
}
out.sort((a, b) => Math.abs(b.g.reduce((s, x) => s + x, 0)) - Math.abs(a.g.reduce((s, x) => s + x, 0)));
console.log('fight | map | side | target (band) | wins | gaps | role');
for (const o of out) console.log(`${o.r.code} ${o.r.name} | ${o.r.mapNo} | ${o.r.side ? 'side' : ''} | ${+o.r.target.toFixed(1)} (${+o.r.lo.toFixed(1)}-${+o.r.hi.toFixed(1)}) | ${o.w.join(' / ')} | ${o.g.map(x => (x > 0 ? '+' : '') + x.toFixed(1)).join(' / ')} | ${o.r.role} ${o.r.pos}/${o.r.of} key=${o.r.key} map=${o.r.map}`);
