#!/usr/bin/env node
// 2027-01-01 (package EXMODES): whole Wilds runs on the real engine by the model's own bots (skill 0 random, 1 plain, 2 good, 3 strong), every fight as the page plays it
// (tools/rogue/fight.js), your seat on the road measure's pilot (CPU 2, as a rival's; --ai 1 the weaker one). The same seeds for every skill.
//   node tools/rogue/wilds.js run --runs N [--skills 1,2,3] [--step K] [--seed S] [--shard i --of n] [--set JSON (a patch on R.WILDS)] [--secs S] --out rows.jsonl
//   node tools/rogue/wilds.js sum rows.jsonl [--picks]          a run already in --out is skipped, so a long measure goes in short turns under tools/pipeline/locked.sh --class sim
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..', '..');
const R = require(path.join(ROOT, 'bramblewood-rogue.js')), S = require('./sim.js'), F = require('./fight.js');
const NAMES = ['random', 'plain', 'good', 'strong'], clone = o=> JSON.parse(JSON.stringify(o)), pct = (k, n)=> n ? (100 * k / n).toFixed(0) + '%' : '-', mean = a=> a.length ? a.reduce((x, y)=> x + y, 0) / a.length : 0;
// Minutes (sim.js): 18 s a round, 6 s an opener or coin, 8 s a pick, 25 s a power, an event or a Peddler, 30 s the start, 4 s a look at the map.
const SEC = {round: 18, coin: 6, steps: 8, act: 25, camp: 20, event: 20, shop: 30, map: 4, start: 30};
const deep = (a, b)=>{ Object.keys(b || {}).forEach(k=>{ if(b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k]) deep(a[k], b[k]); else a[k] = clone(b[k]); }); };
function play(seed, skill, step, ai){
  const cx = {defs: S.ctx.defs, road: S.ctx.road, lv10: S.ctx.lv10}, run = R.newRun(seed, null, 0, R.LOOP_V, 0, {mode: 'wilds', step}), out = {seed, skill, step, f: [], o: [], stops: []}; let sec = SEC.start, shop = -1;
  for(let g = 0; g < 4000 && !run.over; g++){ const p = run.pending;
    if(p.k === 'fight'){ const hp0 = run.hp, w = +R.worth(cx, run).toFixed(2), x = F.fight(cx, run, {aiA: ai}); sec += SEC.coin + x.rounds * SEC.round; out.f.push([run.act, run.row, p.kind, p.foe.wild, x.res === true ? 1 : 0, hp0, x.hp, x.rounds, run.maxHp, w]); if(!R.fightDone(cx, run, x.res, x.hp, 0, x.facts)) throw new Error('fightDone'); continue; }
    const was = run.log.length, q = clone(p), at = run.done; if(!R.botAnswer(cx, run, skill)) throw new Error('stuck at ' + p.k + ' ' + seed); const c = run.log[was];
    if(p.k === 'shop'){ if(shop !== at){ shop = at; sec += SEC.shop; } } else sec += SEC[p.k] || 0;
    if(p.k === 'map') out.stops.push(R.mapOf(run)[run.act - 1][run.row - 1] ? R.mapOf(run)[run.act - 1][run.row - 1][run.lane] : 'boss');
    if(c && c.merge == null && c.twin == null){ if(p.k === 'steps') q.steps[0].o.forEach((x, i)=> out.o.push([q.steps[0].t, q.steps[0].t === 'boon' ? x.b : x, c.pick === i ? 1 : 0])); else if(p.k === 'act') q.o.forEach((x, i)=> out.o.push([q.a, x.id, c.pick === i ? 1 : 0]));
      else if(p.k === 'camp') ['rest'].concat(q.o.map(x=> x.id)).forEach(x=> out.o.push(['camp', x, c.pick === x ? 1 : 0])); else if(p.k === 'event') out.o.push(['event', q.id, c.pick === 0 ? 1 : 0]);
      else if(p.k === 'leader') q.o.forEach((x, i)=> out.o.push(['leader', x, c.pick === i ? 1 : 0])); else if(p.k === 'shop' && c.leave) q.stock.forEach((x, i)=> out.o.push(['shop-' + x.t, x.t === 'boon' ? x.o.b : x.id || x.t, q.sold.includes(i) ? 1 : 0])); } }
  return Object.assign(out, {over: run.over, act: run.act, row: run.row, bosses: run.bosses, wins: run.wins, leader: run.leader, n: R.armySize(run), relics: run.relics, shells: run.shells, log: JSON.stringify(run.log).length, min: +(sec / 60).toFixed(1)}); }
function sum(rows, picks){ const L = [];
  [...new Set(rows.map(r=> r.v + '|' + r.step + '|' + r.skill))].sort().forEach(k=>{ const rs = rows.filter(r=> r.v + '|' + r.step + '|' + r.skill === k), f = rs.flatMap(r=> r.f), won = rs.filter(r=> r.over === 'cleared'), se = 100 * Math.sqrt(Math.max(0.0001, won.length / rs.length * (1 - won.length / rs.length)) / rs.length);
    L.push(`${rs[0].v} step ${rs[0].step} ${NAMES[rs[0].skill]}: runs ${rs.length}, act 2 ${pct(rs.filter(r=> r.bosses > 0).length, rs.length)}, act 3 ${pct(rs.filter(r=> r.bosses > 1).length, rs.length)}, won ${pct(won.length, rs.length)} (se ${se.toFixed(1)}); fights ${mean(rs.map(r=> r.f.length)).toFixed(1)} (won runs ${mean(won.map(r=> r.f.length)).toFixed(1)}), minutes ${mean(rs.map(r=> r.min)).toFixed(0)} (won ${mean(won.map(r=> r.min)).toFixed(0)}); army ${mean(rs.map(r=> r.n)).toFixed(1)}, artefacts ${mean(rs.map(r=> r.relics.length)).toFixed(1)}, Shells left ${mean(rs.map(r=> r.shells)).toFixed(0)}, log ${Math.max(...rs.map(r=> r.log))}`);
    [1, 2, 3].forEach(a=>{ const g = f.filter(x=> x[0] === a); if(g.length) L.push(`   act ${a}: ` + ['fight', 'elite', 'boss'].map(q=>{ const y = g.filter(x=> x[2] === q), w = y.filter(x=> x[4]); return `${q} won ${pct(w.length, y.length)}/${y.length}, lost ${mean(w.map(x=> x[5] - x[6])).toFixed(0)} Health, ${mean(y.map(x=> x[7])).toFixed(1)} rounds`; }).join(' | ') + ` | Health at the boss ${mean(g.filter(x=> x[2] === 'boss').map(x=> x[5])).toFixed(0)} of ${mean(g.filter(x=> x[2] === 'boss').map(x=> x[8])).toFixed(0)}`); });
    const by = {}; f.forEach(x=>{ const c = by[x[0] + ' ' + x[2] + ' ' + x[3]] = by[x[0] + ' ' + x[2] + ' ' + x[3]] || [0, 0, 0]; c[0]++; c[1] += x[4]; c[2] += x[5] - x[6]; }); L.push('   foes (won, Health lost): ' + Object.keys(by).sort().map(q=> `${q} ${pct(by[q][1], by[q][0])}/${by[q][0]} ${(by[q][2] / by[q][0]).toFixed(0)}`).join(', '));
    const ld = {}; rs.forEach(r=>{ const c = ld[r.leader] = ld[r.leader] || [0, 0, 0]; c[0]++; c[1] += r.over === 'cleared' ? 1 : 0; c[2] += r.wins; }); L.push('   leaders (won, fights won a run): ' + Object.keys(ld).sort().map(q=> `${q} ${pct(ld[q][1], ld[q][0])}/${ld[q][0]} ${(ld[q][2] / ld[q][0]).toFixed(1)}`).join(', '));
    const st = {}; rs.forEach(r=> r.stops.forEach(x=> st[x] = (st[x] || 0) + 1)); L.push('   stops a run: ' + Object.keys(st).sort().map(q=> `${q} ${(st[q] / rs.length).toFixed(1)}`).join(', '));
    if(picks){ const cell = {}; rs.forEach(r=> r.o.forEach(([q, id, t])=>{ const c = (cell[q] = cell[q] || {})[id] = cell[q][id] || [0, 0]; c[0]++; c[1] += t; })); Object.keys(cell).sort().forEach(q=>{ const ids = Object.keys(cell[q]), all = ids.reduce((t, x)=> [t[0] + cell[q][x][0], t[1] + cell[q][x][1]], [0, 0]); L.push(`   ${q} (all ${pct(all[1], all[0])}): ` + ids.filter(x=> cell[q][x][0] >= (/card|relic/.test(q) ? 12 : 3)).sort((a, b)=> cell[q][b][1] / cell[q][b][0] - cell[q][a][1] / cell[q][a][0]).map(x=> `${x} ${pct(cell[q][x][1], cell[q][x][0])}/${cell[q][x][0]}`).join(', ')); }); } });
  return L.join('\n'); }
const arg = (k, d)=>{ const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
if(require.main === module){
  if(process.argv[2] === 'run'){ const n = +arg('runs', 20), out = arg('out', null), v = arg('v', 'base'), step = +arg('step', 0), seed = arg('seed', 'w'), ai = +arg('ai', 2), sh = +arg('shard', 0), of = +arg('of', 1), end = Date.now() + 1000 * +arg('secs', 1e6), rows = [], had = new Set(); deep(R.WILDS, JSON.parse(arg('set', '{}')));
    if(out && fs.existsSync(out)) fs.readFileSync(out, 'utf8').split('\n').filter(Boolean).map(l=> JSON.parse(l)).forEach(r=> had.add([r.v, r.step, r.skill, r.seed].join('|'))); let left = 0;
    for(let i = sh; i < n; i += of) for(const k of arg('skills', '1,2,3').split(',').map(Number)){ const sd = seed + i; if(had.has([v, step, k, sd].join('|'))) continue; if(Date.now() > end){ left++; continue; } const r = Object.assign({v}, play(sd, k, step, ai)); if(out) fs.appendFileSync(out, JSON.stringify(r) + '\n'); else rows.push(r); }
    console.log(out ? 'runs left: ' + left : sum(rows, false)); }
  else if(process.argv[2] === 'sum') console.log(sum(process.argv.slice(3).filter(x=> !x.startsWith('--')).flatMap(f=> fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l=> JSON.parse(l))), process.argv.includes('--picks')));
  else console.log('usage: wilds.js run|sum (see the header)'); }
module.exports = {play, sum};
