#!/usr/bin/env node
// 2026-12-09 (package NPS1): estimated NPS per feature from the simulated persona panel (docs/nps/panel-2026-12-09.json).
// NPS = % promoters (9-10) - % detractors (0-6) over every rating (10 personas x 2 passes). The spread between the two passes is
// reported per feature (NPS of pass A - pass B, and the mean absolute score difference) and overall. A screening tool, not real NPS.
//   node tools/nps/panel.js [--json]   (prints a markdown table; --json prints the rows)
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const P = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'nps', 'panel-2026-12-09.json'), 'utf8'));
const ids = P.personas.map(p=> p.id);
const scoreA = (f, i, p)=> P.A[p][i][0], scoreB = (f, p)=> P.B[f.id][p][0];
const nps = a=> Math.round((a.filter(x=> x >= 9).length - a.filter(x=> x <= 6).length) / a.length * 100);
const mean = a=> a.reduce((x, y)=> x + y, 0) / a.length;
// shape checks: every persona rates every feature once per pass, 0-10
P.features.forEach((f, i)=> ids.forEach(p=>{ const a = scoreA(f, i, p), b = scoreB(f, p);
  if(!(a >= 0 && a <= 10 && b >= 0 && b <= 10)) throw new Error('bad score ' + f.id + ' ' + p); }));
ids.forEach(p=>{ if(P.A[p].length !== P.features.length) throw new Error('pass A ' + p + ' has ' + P.A[p].length + ' ratings'); });
const rows = P.features.map((f, i)=>{
  const A = ids.map(p=> scoreA(f, i, p)), B = ids.map(p=> scoreB(f, p)), all = A.concat(B);
  return {id: f.id, name: f.name, nps: nps(all), npsA: nps(A), npsB: nps(B), spread: Math.abs(nps(A) - nps(B)), mean: Math.round(mean(all) * 10) / 10,
    mad: Math.round(mean(A.map((x, k)=> Math.abs(x - B[k]))) * 100) / 100, promoters: all.filter(x=> x >= 9).length, detractors: all.filter(x=> x <= 6).length,
    byPersona: Object.fromEntries(ids.map((p, k)=> [p, [A[k], B[k]]]))};
}).sort((a, b)=> b.nps - a.nps || b.mean - a.mean);
// Panel sensitivity: resample the 10 personas with replacement (seeded, 2000 draws) and read each feature's 5-95% NPS and rank range.
// The two passes share one author, so this, not the A / B spread, is the honest error bar on the ranking.
{ let s = 12091; const rnd = ()=>{ s = (s * 1103515245 + 12345) >>> 0; return s / 4294967296; };
  const draws = rows.map(()=> []), ranks = rows.map(()=> []);
  for(let d = 0; d < 2000; d++){
    const pick = ids.map(()=> ids[Math.floor(rnd() * ids.length)]);
    const v = rows.map(r=> nps([].concat(...pick.map(p=> r.byPersona[p]))));
    const order = v.map((x, k)=> [x, k]).sort((a, b)=> b[0] - a[0]);
    v.forEach((x, k)=> draws[k].push(x)); order.forEach(([, k], i)=> ranks[k].push(i + 1));
  }
  const q = (a, p)=>{ const t = a.slice().sort((x, y)=> x - y); return t[Math.min(t.length - 1, Math.floor(p * t.length))]; };
  rows.forEach((r, k)=>{ r.npsLo = q(draws[k], 0.05); r.npsHi = q(draws[k], 0.95); r.rankLo = q(ranks[k], 0.05); r.rankHi = q(ranks[k], 0.95); }); }
const cells = rows.length * ids.length, diffs = [].concat(...rows.map(r=> ids.map(p=> Math.abs(r.byPersona[p][0] - r.byPersona[p][1]))));
const summary = {features: rows.length, ratings: cells * 2, sameCells: diffs.filter(d=> d === 0).length, off1: diffs.filter(d=> d === 1).length, off2plus: diffs.filter(d=> d >= 2).length,
  meanAbsDiff: Math.round(mean(diffs) * 100) / 100, meanSpreadNps: Math.round(mean(rows.map(r=> r.spread)) * 10) / 10, maxSpreadNps: Math.max(...rows.map(r=> r.spread))};
if(process.argv.includes('--json')){ console.log(JSON.stringify({summary, rows}, null, 1)); process.exit(0); }
console.log('| # | Feature | NPS | A / B | 5-95% (rank) | Mean | ' + ids.join(' | ') + ' |');
console.log('|---|---|---|---|---|---|' + ids.map(()=> '---').join('|') + '|');
rows.forEach((r, k)=> console.log(`| ${k + 1} | ${r.id} ${r.name} | ${r.nps} | ${r.npsA} / ${r.npsB} | ${r.npsLo}..${r.npsHi} (${r.rankLo}-${r.rankHi}) | ${r.mean} | ` + ids.map(p=> r.byPersona[p].join('/')).join(' | ') + ' |'));
console.log('\n' + JSON.stringify(summary));
