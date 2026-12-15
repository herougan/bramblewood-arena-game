#!/usr/bin/env node
'use strict';
// 2026-12-16 (package LAGSCAN1): the code-scan guard. Runs tools/perf/lagscan.js and fails when a finding of the top two heat classes (per frame = 5, per tick = 4)
// appears whose stable id (kind | file | function | text | n) is not in docs/perf/lagscan-baseline.json, so new lag shows up in review. Also checks the scanner is not silent (it must report every category, and raf / thrash / CSS findings at heat 4-5) and that the baseline has not gone stale by more than a third.
// To accept a reviewed finding: node tools/perf/lagscan.js --write-baseline (and say why in the commit); to shrink after a fix: the same command.
const fs = require('fs'), path = require('path'), assert = require('assert');
const ROOT = path.join(__dirname, '..'), S = require('../tools/perf/lagscan.js');
let fails = 0; const ok = (c, m)=>{ if(c) console.log('ok   ' + m); else { fails++; console.log('FAIL ' + m); } };
const base = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/perf/lagscan-baseline.json'), 'utf8')), known = new Set(base.ids);
const res = S.scan(), hot = res.findings.filter(S.hot);
ok(res.errors.length === 0, 'every scanned file parses (' + res.stats.files + ' files, ' + res.stats.functions + ' functions)');
ok(res.findings.length > 2000, 'the scanner finds things at all (' + res.findings.length + ' findings)');
const cats = new Set(res.findings.map(f=> f.cat)); ok(['layout', 'rate', 'churn', 'heavy', 'css'].every(c=> cats.has(c)), 'every category reports (' + [...cats].join(', ') + ')');
ok(hot.some(f=> f.kind === 'raf-loop') && hot.some(f=> f.kind === 'layout-thrash') && hot.some(f=> /^css-anim/.test(f.kind)), 'raf loops, layout thrash and CSS animation findings are all present at heat 4-5');
const fresh = hot.filter(f=> !known.has(f.id));
ok(fresh.length === 0, 'no new per-frame / per-tick finding outside the reviewed baseline (' + hot.length + ' at heat 4-5, ' + known.size + ' reviewed)');
fresh.slice(0, 25).forEach(f=> console.log('   NEW ' + f.kind + ' heat ' + f.heat + ' ' + f.file + ':' + f.line + ' ' + f.fn + '  ' + f.text));
if(fresh.length > 25) console.log('   ... and ' + (fresh.length - 25) + ' more');
if(fresh.length) console.log('   Fix it, or review it and run: node tools/perf/lagscan.js --write-baseline');
const gone = [...known].filter(id=> !hot.some(f=> f.id === id)).length;
ok(gone < known.size / 3, 'baseline is not stale (' + gone + ' of ' + known.size + ' ids no longer found; rewrite it after fixes)');
console.log(fails ? fails + ' failed' : 'all passed'); process.exit(fails ? 1 : 0);
