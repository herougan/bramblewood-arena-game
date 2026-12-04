#!/usr/bin/env node
// 2026-12-04 (package CARDPOW4): how big a trim each budget option needs. Reads a dry fit (tools/budget3/fit_2026_12_03.js --dry --costs <t>
// > file) and sorts its fitted cards by size: level table only (printed Attack / Health kept), 1-2 printed points (|dA| + |dH|), 3 or more;
// the flagged ones are held (owner cards, no stat line fits). Read-only.
//   node tools/cardpow4/trim_2026_12_04.js <fit-dry.txt> [...]
'use strict';
const fs = require('fs');
process.argv.slice(2).forEach(f=>{ const lines = fs.readFileSync(f, 'utf8').split('\n'), head = lines[0], n = {table: 0, small: 0, big: 0, held: 0, owner: 0};
  lines.slice(1).forEach(l=>{ if(/^\s*FLAG /.test(l)){ n.held++; if(/owner/.test(l)) n.owner++; return; }
    const m = /; (\d+)\/(\d+) -> (\d+)\/(\d+)/.exec(l); if(!m) return; const d = Math.abs(m[3] - m[1]) + Math.abs(m[4] - m[2]);
    if(d === 0) n.table++; else if(d <= 2) n.small++; else n.big++; });
  console.log(`${f}: ${head.replace(/^BUDGET3 fit: /, '')} | level table only ${n.table}, 1-2 points ${n.small}, 3+ points ${n.big}, held ${n.held} (${n.owner} owner)`); });
