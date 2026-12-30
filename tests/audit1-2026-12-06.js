#!/usr/bin/env node
// 2026-12-06 (package AUDIT1): the cheap static half of tools/audit and the size budget. Checks:
//   1. index.html and the built scripts (app, engine, engine-text) stay within tools/audit/budget.json + 5%
//   2. the static pass runs on a small file set and reports the fields the report needs (file:line, fix, risk)
//   3. the entry, the tools and the budget exist and are listed in the CHANGELOG / run-all.sh
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), rd = f=> (fs.readFileSync.real || fs.readFileSync).call(fs, path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); };
for(const f of ['run.js', 'lib.js', 'static.js', 'coverage.js', 'measure.js', 'bytes.js', 'budget.json']) ok(fs.existsSync(path.join(ROOT, 'tools/audit', f)), 'tools/audit/' + f + ' exists');
// 2026-12-07 (coordinator): later entries push AUDIT1 past the first 6000 characters, so look for its own heading
ok(/^## 2026-12-06 Package AUDIT1 /m.test(rd('docs/CHANGELOG.md')) && /audit1-2026-12-06/.test(rd('tests/run-all.sh')), 'CHANGELOG entry and run-all.sh line');
const B = JSON.parse(rd('tools/audit/budget.json')), tol = 1 + B.tolerance_pct / 100;
let sizes = null; try{ sizes = require('../tools/audit/bytes.js').sizes(); }catch(e){ ok(false, 'bytes.sizes() failed: ' + e.message); }
if(sizes){ for(const k of Object.keys(B.bytes)){ ok(sizes[k] !== undefined, k + ' is built'); if(sizes[k] !== undefined) ok(sizes[k] <= B.bytes[k] * tol, `${k} is ${sizes[k]} bytes; budget ${B.bytes[k]} + ${B.tolerance_pct}% = ${Math.round(B.bytes[k] * tol)}`); } }
// 2026-12-30 (package OPT1, O23): what a start costs and what a release makes a player download again, as ceilings (budget.json "start")
{ const w = require('../tools/perf/weight.js').weigh(ROOT), S = B.start || {};
  for(const [k, name] of [['script', 'script read at start'], ['download', 'first download (brotli)'], ['fix', 'one-line fix download (brotli)']]) ok(S[k] > 0 && w[k] > 0 && w[k] <= S[k], `${name} is ${w[k]} bytes; budget ${S[k]}`); }
try{
  const r = require('../tools/audit/static.js')({files: ['bramblewood-budget.js', 'bramblewood-taxonomy.js', 'bramblewood-autobattle.js', 'bramblewood-ghosts.js'], noDupes: true});
  ok(r.functions_total > 50 && r.files.length === 4, `static pass saw ${r.functions_total} functions in ${r.files.length} files`);
  ok(Array.isArray(r.longest_functions) && r.longest_functions.every(f=> /^[\w.-]+\.js:\d+$/.test(f.where) && f.fix && f.risk), 'findings carry file:line, fix and risk');
  ok(r.timers && typeof r.timers.count === 'number' && r.readability && r.unreferenced, 'timers, readability and unreferenced sections exist');
}catch(e){ ok(false, 'static pass failed: ' + e.message); }
console.log(fail ? `audit1: ${fail} of ${n} checks failed` : `audit1: ${n} checks passed`); process.exit(fail ? 1 : 0);
