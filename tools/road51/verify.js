#!/usr/bin/env node
// 2026-12-03 (package ROAD51): the fresh-seed check of a repick round. Reads the round's fixes and two measures of the same fights on the same
// fresh seeds (before = the road as it was, after = with every fix applied) and keeps a fix only if it closes its fight's gap to the target by 2+
// points there. Also lists every other fight of the after measure that moved out of band (BOSSLVL1: a skirmish's Enemy level moves its map's
// boss unit). Writes the kept fixes to docs/balance/<fixes>-kept.jsonl.
//   node tools/road51/verify.js --fixes=road51-r1-fixes --before=<tag> --after=<tag>
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path');
const BAL = path.resolve(__dirname, '..', '..', 'docs', 'balance');
const argv = process.argv.slice(2), opt = (k, d)=>{ const a = argv.find(x=> x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const rd = f=> fs.readFileSync(path.join(BAL, f), 'utf8').split('\n').filter(Boolean).map(l=> JSON.parse(l));
const byCode = rs=> Object.fromEntries(rs.map(r=> [r.code, r]));
const fixes = rd(opt('fixes') + '.jsonl').filter(x=> x.apply), B = byCode(rd(`skirmish-pass-${opt('before')}.jsonl`)), A = byCode(rd(`skirmish-pass-${opt('after')}.jsonl`));
const kept = [], fixed = new Set(fixes.map(x=> x.code));
for(const x of fixes){ const b = B[x.code], a = A[x.code]; if(!b || !a){ console.log(x.code, 'not measured'); continue; }
  const gb = Math.abs(b.win - b.target), ga = Math.abs(a.win - a.target), keep = ga <= gb - 2;
  console.log(x.code.padEnd(8), (x.name || '').slice(0, 22).padEnd(22), 'target', String(b.target).padEnd(5), 'before', String(b.win).padEnd(5), 'after', String(a.win).padEnd(5), keep ? 'KEEP' : 'revert', a.green);
  if(keep) kept.push(Object.assign({}, x, {note: x.note + `; fresh seeds ${b.win} -> ${a.win} at ${a.games} games`})); }
Object.values(A).filter(a=> !fixed.has(a.code) && B[a.code] && a.curve && a.green !== 'green' && B[a.code].green === 'green').forEach(a=> console.log('  moved out of band (not a fix):', a.code, a.name, B[a.code].win, '->', a.win, 'target', a.target));
fs.writeFileSync(path.join(BAL, opt('fixes') + '-kept.jsonl'), kept.map(x=> JSON.stringify(x)).join('\n') + (kept.length ? '\n' : ''));
console.log(kept.length, 'of', fixes.length, 'fixes kept ->', opt('fixes') + '-kept.jsonl');
