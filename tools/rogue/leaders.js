#!/usr/bin/env node
// 2026-12-24 (package EXPLEAD1): the leaders' duels, a fast read before a league (async.js --even). Each leader's run is grown as a bot grows one
// (botAnswer's picks and activities, planned results: about half won) to round r, then fights every leader's run of the same round on the real engine
// (fight.js), each ordered pair once (seat A plays first, at the --ai levels). A leader's score: its fights won, draws half. A variant is async.js's
// (bases: R.LEADER_BASE patches) plus focus: [leaders] to play only their fights (the rest of the field as it is).
//   node tools/rogue/leaders.js run --rounds 1,5,9 --k 6 [--ai 3:2] [--day 600] [--variants FILE] [--only ids] [--shard i --of n] --out part.jsonl
//   node tools/rogue/leaders.js sum part*.jsonl
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const R = require(path.join(ROOT, 'bramblewood-rogue.js')), Gh = require(path.join(ROOT, 'bramblewood-ghosts.js'));
const F = require('./fight.js'), S = require('./sim.js'), A = require('./async.js');
const LEADS = Object.keys(R.LEADERS).sort();

// A run of leader L at round r's match (null if it fell first): the bot's answers, results planned as botSnap plans them.
function grow(cx, L, day, r, k){
  const seed = ['lead', L, day, r, k].join('|'), rnd = Gh.mulberry32(Gh.hashStr(seed + '|plan')), run = R.newRun(seed, null, 0, R.ROUND_V, day, {unlocked: {leaders: [L]}});
  const order = Array.from({length: r - 1}, (_, j)=> j + 1).sort(()=> rnd() - 0.5), wins = new Set(order.slice(0, Math.floor((r - 1) / 2))); let lost = 0;
  for(let g = 0; g < 3000 && !run.over; g++){ const p = run.pending;
    if(p.k !== 'fight'){ if(!R.botAnswer(cx, run)) break; continue; }
    if(p.kind === 'fight' && p.r === r) return run;
    const res = p.kind === 'boss' ? rnd() < 0.45 : wins.has(p.r) ? true : lost < 2 ? (lost++, false) : 'draw';
    if(!R.fightDone(cx, run, res, 0, 0, R.botFacts(run, res === true))) break; }
  return null;
}
function cmdRun(a){
  const arg = (k, d)=>{ const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
  const rounds = String(arg('--rounds', '1,5,9')).split(',').map(Number), K = +arg('--k', 6), ai = String(arg('--ai', '3:2')).split(':').map(Number), day = +arg('--day', 600);
  const shard = +arg('--shard', 0), of = +arg('--of', 1), out = arg('--out', null), file = arg('--variants', null), only = arg('--only', '');
  let vs = file ? JSON.parse(fs.readFileSync(path.resolve(ROOT, file), 'utf8')) : [{id: 'base'}]; if(only) vs = vs.filter(v=> only.split(',').includes(v.id));
  let job = 0;
  vs.forEach(v=> A.withVariant(v, ()=>{ const cx = {defs: S.ctx.defs, road: S.ctx.road, lv10: S.ctx.lv10}, runs = {};
    rounds.forEach(r=>{ for(let k = 0; k < K; k++) LEADS.forEach(L1=> LEADS.forEach(L2=>{ if(job++ % of !== shard) return;
      if(v.focus && !v.focus.includes(L1) && !v.focus.includes(L2)) return; // a variant's focus: only its leaders' fights
      const key = L=> L + '|' + r + '|' + k, get = L=> key(L) in runs ? runs[key(L)] : (runs[key(L)] = grow(cx, L, day, r, k));
      const x = get(L1), y = get(L2); if(!x || !y) return;
      const me = JSON.parse(JSON.stringify(x)); R.setFoe(me, {owner: 'duel' + k, snap: R.snapshotOf(y)});
      const o = F.fight(cx, me, {aiA: ai[0], aiB: ai[1]}), row = {v: v.id, r, k, a: L1, b: L2, res: o.res === true ? 1 : o.res === false ? 0 : 0.5, rounds: o.rounds};
      if(out) fs.appendFileSync(out, JSON.stringify(row) + '\n'); }));
      console.error(v.id + ' round ' + r + ' done'); }); }));
}
function cmdSum(files){
  const rows = files.flatMap(f=> fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l=> JSON.parse(l))), by = {};
  rows.forEach(x=>{ (by[x.v] = by[x.v] || []).push(x); });
  Object.keys(by).forEach(v=>{ const rs = by[v], rounds = [...new Set(rs.map(x=> x.r))].sort((p, q)=> p - q);
    const sc = (L, f)=>{ let s = 0, n = 0; rs.filter(f).forEach(x=>{ if(x.a === L){ s += x.res; n++; } if(x.b === L){ s += 1 - x.res; n++; } }); return n ? (100 * s / n).toFixed(0).padStart(4) + '%' : '    -'; };
    console.log(v + ' (' + rs.length + ' fights; score vs the 6 leaders, both seats, draws half; seat A wins ' + (100 * rs.reduce((t, x)=> t + x.res, 0) / rs.length).toFixed(0) + '%)');
    console.log('   leader                all  ' + rounds.map(r=> ('r' + r).padStart(5)).join(' ') + '  | vs ' + LEADS.map(l=> l.split('-').map(w=> w[0]).join('')).join('   '));
    LEADS.forEach(L=> console.log('   ' + L.padEnd(20) + sc(L, ()=> true) + ' ' + rounds.map(r=> sc(L, x=> x.r === r)).join(' ') + '  | ' + LEADS.map(M=> sc(L, x=> (x.a === L && x.b === M) || (x.b === L && x.a === M))).join(' ')));
  });
}
if(require.main === module){ const a = process.argv.slice(2); if(a[0] === 'run') cmdRun(a); else if(a[0] === 'sum') cmdSum(a.slice(1).filter(x=> !x.startsWith('--'))); else console.log('usage: leaders.js run|sum (see the header)'); }
module.exports = {grow};
