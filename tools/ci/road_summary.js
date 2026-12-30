#!/usr/bin/env node
// 2026-11-16 (package INFRA1): a road measure's totals as Markdown, for .github/workflows/road-measure.yml's job summary and artifact.
// Rows as SKIR1's totals (tools/skir1/totals_2026_11_11.js): Maps 0-20, a curve target, not endless, not mtut / mm / muc, the last row
// per fight; main and side maps apart; Maps 21-40 (BALROAD10) on their own lines when the file has them. In band = lo <= win <= hi; within 10 / beyond 20 = |win - target|.
//   node tools/ci/road_summary.js docs/balance/skirmish-pass-<tag>.jsonl [worst=8]
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs');
const [file, worstN = 8] = process.argv.slice(2);
if (!file) { console.error('usage: road_summary.js <skirmish-pass-*.jsonl> [worst]'); process.exit(2); }
// 2026-12-15 (AGENT2): old measure files in docs/balance are gzipped; <file> reads <file>.gz when only that is there
const readText = f => /\.gz$/.test(f) || (!fs.existsSync(f) && fs.existsSync(f + '.gz')) ? require('zlib').gunzipSync(fs.readFileSync(/\.gz$/.test(f) ? f : f + '.gz')).toString('utf8') : fs.readFileSync(f, 'utf8');
const by = {};
readText(file).split('\n').filter(Boolean).forEach(l => { const r = JSON.parse(l); by[r.map + ':' + r.key] = r; });
// 2026-12-16 (BALROAD10, owner 12-16 22:50: "this is for Map0-40 completely"): a row counts at max(map number, unlock) as --maxmap does (rows
// before this date carry no unlock: their map number); Maps 0-20 keep their lines unchanged, Maps 21-40 get their own (not tuned yet)
const at = r => Math.max(r.mapNo, r.unlock || 0);
const road = r => r.target != null && !r.endless && !['mtut', 'mm', 'muc'].includes(r.map);
const rows = Object.values(by).filter(r => road(r) && at(r) <= 20);
const rows40 = Object.values(by).filter(r => road(r) && r.curve !== false && at(r) > 20 && at(r) <= 40); // the Volcano Lair keeps older targets (off the curve): listed apart
const offCurve40 = Object.values(by).filter(r => !r.endless && at(r) > 20 && at(r) <= 40 && (r.target == null || r.curve === false));
const gap = r => r.win - r.target;
const sum = rs => `${rs.length} fights: ${rs.filter(r => r.lo <= r.win && r.win <= r.hi).length} in band, ` +
  `${rs.filter(r => Math.abs(gap(r)) <= 10).length} within 10, ${rs.filter(r => Math.abs(gap(r)) > 20).length} beyond 20`;
const worstOf = (rs, n) => rs.slice().sort((a, b) => Math.abs(gap(b)) - Math.abs(gap(a))).slice(0, n);
const worst = worstOf(rows, +worstN);
const table = ws => ['| fight | map | win | target (band) | gap |', '|---|---|---|---|---|',
  ...ws.map(r => `| ${r.code} ${r.name} | ${r.side ? 'side ' : ''}${r.mapNo} ${r.mapName} | ${r.win} | ${+r.target.toFixed(1)} (${+r.lo.toFixed(1)}-${+r.hi.toFixed(1)}) | ${gap(r) > 0 ? '+' : ''}${+gap(r).toFixed(1)} |`)];
const games = [...new Set(rows.concat(rows40).map(r => r.games))].join('/');
// 2026-12-16 (BALROAD9): name the seed set (tune 7300 / accept 9100 / report 11900, docs/evaluation-protocol.md section 4); rows before
// this date carry no seed
const seeds = [...new Set(rows.concat(rows40).map(r => r.seed || 'not recorded'))].join('/');
const out = [`## Road measure: ${file.split('/').pop()}`];
if (rows.length || !rows40.length) out.push(
  `Maps 0-20, curve fights, ${games} games a fight, seeds K + 37g with K = ${seeds}.`, '',
  `- **Main:** ${sum(rows.filter(r => !r.side))}`,
  `- **Side:** ${sum(rows.filter(r => r.side))}`, '',
  `Worst ${worst.length} (win - target; negative = too hard):`, '', ...table(worst));
if (rows40.length) out.push('', // 2026-12-16 (BALROAD10): Maps 21-40 apart (a measure with --maxmap=40), the worst ten, the fights off the curve
  `Maps 21-40, curve fights, ${games} games a fight, seeds K + 37g with K = ${seeds}.`, '',
  `- **Main 21-40:** ${sum(rows40.filter(r => !r.side))}`,
  `- **Side 21-40:** ${sum(rows40.filter(r => r.side))}`,
  `- **No curve target (21-40):** ${offCurve40.length ? offCurve40.map(r => `${r.code} ${r.name}${r.target != null ? ' (older target ' + r.target + ')' : ''}`).join(', ') : 'none'}`, '',
  `Worst ${Math.min(10, rows40.length)} of Maps 21-40:`, '', ...table(worstOf(rows40, 10)));
// 2026-12-25 (BALROAD17, after PLAYTEST1): the first hour with the decks a new guest really plays (docs/balance/ref/beginner.json, tools/balroad17/beginner.js):
// the Map reference read Maps 0-2 in band while the starting deck lost the Thistle Baron 9 times in 10. The beginner should win 60% of each target.
const bg = Object.values(by).filter(r => r.bg && r.target != null).sort((a, b) => (a.code < b.code ? -1 : 1));
if (bg.length) { const sides = Object.keys(bg[0].bg), low = (r, s) => r.bg[s] < 0.6 * r.target;
  out.push('', '**First hour (Maps 0-2), the beginner deck** (the starting deck plus new cards that are plainly stronger; wanted: 60% of each target or more):', '',
    ...sides.map(s => `- ${s}: ${bg.filter(r => !low(r, s)).length} of ${bg.length} fights at 60% of target or more${bg.some(r => low(r, s)) ? '; **WALL** at ' + bg.filter(r => low(r, s)).map(r => r.code).join(', ') : ''}`), '',
    `| fight | target | wanted | ${sides.join(' | ')} | Map reference |`, `|---|---|---|${sides.map(() => '---|').join('')}---|`,
    ...bg.map(r => `| ${r.code} ${r.name} | ${+r.target.toFixed(1)} | ${+(0.6 * r.target).toFixed(1)} | ${sides.map(s => (low(r, s) ? `**${r.bg[s]}**` : r.bg[s])).join(' | ')} | ${r.win} |`)); }
console.log(out.join('\n'));
