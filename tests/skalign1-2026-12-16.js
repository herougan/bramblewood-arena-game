#!/usr/bin/env node
// 2026-12-16 (package SKALIGN1; playwright through tools/skalign/*.js, so run.js takes the browser lock): Maps 0-20 have no sheet skill without a carrier and no skill carried before its premier map (tools/skalign/check.js, the panel's own functions).
'use strict';
const { execFileSync } = require('child_process'), path = require('path');
const res = JSON.parse(execFileSync('node', [path.join(__dirname, '..', 'tools', 'skalign', 'check.js'), '40', '--json'], { encoding: 'utf8', maxBuffer: 1 << 26 }));
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('  x', m); } };
ok(res.length === 41, 'Maps 0-40 read (' + res.length + ')');
res.forEach(r => { ok(!r.miss.length, `Map ${r.n} ${r.id}: sheet skills with no carrier: ${r.miss}`); ok(!r.before.length, `Map ${r.n} ${r.id}: carried before premier: ${r.before}`); });
// the panel lists the premier sheet only: Map 20 has no Suggest New / Suggested tile and its legend names only the categories shown
{ const out = execFileSync('node', [path.join(__dirname, '..', 'tools', 'skalign', 'shot_2026_12_16.js')], { encoding: 'utf8' });
  ok(/SugNew tiles 0 /.test(out), 'Map 20 panel: no Suggest New tile'); ok(!/suggest New|Suggested/.test(out), 'legend: no suggest entries'); ok(/to add/.test(out) && /to remove/.test(out), 'legend: add / remove'); }
res.forEach(r => r.waiting.forEach(w => console.log('  known exception, not a pass: Map ' + r.n + ' ' + w)));
console.log(fail ? 'skalign1: ' + fail + ' failed' : 'skalign1: passed (41 maps)'); process.exit(fail ? 1 : 0);
