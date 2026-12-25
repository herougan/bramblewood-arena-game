#!/usr/bin/env node
// 2026-12-25 (package TESTDEBT7): most docs/balance measures are .gz. A node tool that reads them without tools/lib/gzfs.js sees a missing
// file, and many catch that and measure on other data. So every node tool that names docs/balance and reads files loads gzfs itself; the
// shell scripts that test for a measure file accept the .gz. --fix adds the line.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), FIX = process.argv.includes('--fix');
const files = cp.execFileSync('git', ['ls-files', '-z', 'tools'], {cwd: ROOT, encoding: 'utf8'}).split('\0').filter(f=> f.endsWith('.js') && f !== 'tools/lib/gzfs.js');
const bad = files.filter(f=>{ const s = fs.readFileSync(path.join(ROOT, f), 'utf8');
  return /docs\/balance|['"]docs['"],\s*['"]balance/.test(s) && /require\(['"](node:)?fs['"]\)/.test(s) && !/require\([^\n]*gzfs/.test(s); });
if (FIX) bad.forEach(f=>{ const p = path.join(ROOT, f), L = fs.readFileSync(p, 'utf8').split('\n');
  let i = L.slice(0, 80).findIndex(l=> /^\s*['"]use strict['"]/.test(l)); i = i >= 0 ? i + 1 : L[0].startsWith('#!') ? 1 : 0;
  let rel = path.relative(path.dirname(f), 'tools/lib/gzfs.js'); if (!rel.startsWith('.')) rel = './' + rel;
  L.splice(i, 0, `require('${rel}'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz`); fs.writeFileSync(p, L.join('\n')); });
let fail = 0;
if (bad.length && !FIX) { fail++; console.log('  x', bad.length, 'tools read docs/balance without gzfs (node tests/gzfs-tools-2026-12-25.js --fix):', bad.slice(0, 8).join(', ')); }
if (!/\$f\.gz/.test(fs.readFileSync(path.join(ROOT, 'tools/pipeline/mapctx.sh'), 'utf8'))) { fail++; console.log('  x mapctx.sh skips a .gz key file'); }
console.log(FIX ? `gzfs-tools: fixed ${bad.length}` : `gzfs-tools: ${2 - fail}/2 passed (${files.length} tools)`); process.exit(fail && !FIX ? 1 : 0);
