#!/usr/bin/env node
// 2026-12-23 (package ROAD4160-D): Maps 41-49 curve fights of a road-measure rows file (map or unlock number 41-49): in band / within 10 /
// beyond 20, and the fights beyond 12. With a second file, the Maps 0-40 rows that differ between the two.
//   node tools/road4160d/s41.js rows.jsonl [other rows.jsonl]
'use strict';
const fs = require('fs'), rd = f => (/\.gz$/.test(f) ? require('zlib').gunzipSync(fs.readFileSync(f)).toString() : fs.readFileSync(f, 'utf8')).trim().split('\n').map(l => JSON.parse(l));
const at = x => Math.max(x.mapNo || 0, x.unlock || 0), [f1, f2] = process.argv.slice(2), a = rd(f1);
const c = a.filter(x => x.curve && x.target != null && at(x) >= 41 && at(x) <= 49), gap = x => Math.round((x.win - x.target) * 10) / 10;
console.log(`${f1}: Maps 41-49, ${c.length} curve fights: ${c.filter(x => x.win >= x.lo && x.win <= x.hi).length} in band / ${c.filter(x => Math.abs(gap(x)) <= 10).length} within 10 / ${c.filter(x => Math.abs(gap(x)) > 20).length} beyond 20`);
c.filter(x => Math.abs(gap(x)) > 12).sort((p, q) => Math.abs(gap(q)) - Math.abs(gap(p))).forEach(x => console.log(`  ${x.code.padEnd(7)} ${x.name.padEnd(24)} ${x.win} t ${x.target} (${gap(x) > 0 ? '+' : ''}${gap(x)})`));
if (f2) { const B = Object.fromEntries(rd(f2).map(x => [x.map + ':' + x.key, x])), low = a.filter(x => at(x) <= 40);
  const moved = low.filter(x => { const y = B[x.map + ':' + x.key]; return !y || y.win !== x.win; });
  console.log(`Maps 0-40: ${low.length} rows, ${moved.length} moved` + (moved.length ? ': ' + moved.slice(0, 12).map(x => x.code).join(', ') : '')); }
