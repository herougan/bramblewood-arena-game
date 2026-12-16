#!/usr/bin/env node
// 2026-12-16 (package SKALIGN1): Maps 0-20 have no sheet skill without a carrier and no skill carried before its premier map (tools/skalign/check.js, the panel's own functions).
'use strict';
const { execFileSync } = require('child_process'), path = require('path');
const res = JSON.parse(execFileSync('node', [path.join(__dirname, '..', 'tools', 'skalign', 'check.js'), '20', '--json'], { encoding: 'utf8', maxBuffer: 1 << 26 }));
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('  x', m); } };
ok(res.length === 21, 'Maps 0-20 read (' + res.length + ')');
res.forEach(r => { ok(!r.miss.length, `Map ${r.n} ${r.id}: sheet skills with no carrier: ${r.miss}`); ok(!r.before.length, `Map ${r.n} ${r.id}: carried before premier: ${r.before}`); });
console.log(fail ? 'skalign1: ' + fail + ' failed' : 'skalign1: passed (21 maps)'); process.exit(fail ? 1 : 0);
