#!/usr/bin/env node
// 2026-12-25 (package LABDOD1-SIM; owner 12-25 03:12 "what is DoD for lab? ... Balance testing. AI"; docs/overnight/plan-2026-12-25.md): the six
// Expedition activities' AI and balance measures on the real engine (tools/rogue/fight.js, CPU level 2 both sides).
//   node tools/rogue/labdod.js ai --days 700-704 [--n 24] [--ranked] [--variants FILE --only id] --out ai.jsonl
//     The AI measure: each day's league twice on the same seeds, the policy (tools/rogue/policy.js) on the even runs, then on the odd ones, the model's
//     bot (R.botAnswer: random options and cards, the best-ranked card, the cheapest buys) on the others; casual pools unless --ranked.
//     --a / --b: the two answerers (default policy / random; 'policy:{"D":11}' is the policy with other weights).
//   node tools/rogue/labdod.js probe --acts lab,forge,altar,camp,temple,shop --days 710-711 [--n 12] [--every 2] [--panel 10] [--horizon 0] --out probe.jsonl
//     The balance measure: a policy league; at every --every-th round's activity of each run, that state is copied and each named activity is
//     opened there (the Shop too: its stock as the model makes it there; 'altar:devour+anoint' opens those options); each option it offers is taken (on the card the policy would pick), and Walk on (the
//     Campfire: Rest). Each copy's next match is fought against a panel of --panel foes: the same league's snapshots at that round (a first pass
//     of the day keeps them; nearest in wins first), else the day's bots; the same foes and seeds for every option. An option's worth is its share
//     won less Walk on's, in points of a match. --horizon h also plays each copy on under
//     the policy against the bots for up to h rounds (wins less Walk on's; far noisier: a 3.4-win spread a visit at h 8).
//   node tools/rogue/labdod.js sum FILE... [--rolls]   (both kinds of rows; --rolls: each option also by its roll: Mutate's skill, Tech's module, Temper's stat, an artefact's tier)
// Shard by days (2 cores shared: nice -n 10, a block under ~10 minutes; one sim at a time, under bash tools/pipeline/locked.sh --class sim).
// The 2026-12-25 measures (EXA-40 to EXA-47): docs/balance/rogue/labdod1-results-2026-12-25.txt.
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const R = require(path.join(ROOT, 'bramblewood-rogue.js'));
const F = require('./fight.js'), S = require('./sim.js'), P = require('./policy.js'), A = require('./async.js'), Gh = require(path.join(ROOT, 'bramblewood-ghosts.js'));
const arg = (a, k, d)=>{ const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
const clone = x=> JSON.parse(JSON.stringify(x));
const days = a=>{ const [d0, d1] = String(arg(a, '--days', '700')).split('-').map(Number); const out = []; for(let d = d0; d <= (d1 || d0); d++) out.push(d); return out; };
const variants = a=>{ const file = arg(a, '--variants', null), only = arg(a, '--only', ''); let vs = file ? JSON.parse(fs.readFileSync(path.resolve(ROOT, file), 'utf8')) : [{id: 'base'}];
  return only ? vs.filter(v=> only.split(',').includes(v.id)) : vs; };
const resOf = o=> o.res === true ? 'w' : o.res === false ? 'l' : 'd';

// What an answer was, for the pick rates: the pending before it and the logged answer after it.
function tag(p, c){
  if(c.merge != null) return 'merge';
  if(p.k === 'steps'){ const s = p.steps[0]; return s.t + ':' + (c.skip ? 'skip' : 'take'); }
  if(p.k === 'act') return p.a + ':' + (c.leave ? 'leave' : (p.o[c.pick] || {}).id);
  if(p.k === 'camp') return 'camp:' + c.pick;
  if(p.k === 'shop') return 'shop:' + (c.leave ? 'leave' : (p.stock[c.buy] || {}).t);
  return p.k; }
function counted(fn){ const seen = new Map(); const ans = (cx, run, i)=>{ const p = clone(run.pending), n = run.log.length, ok = fn(cx, run, i);
    if(ok && run.log.length > n){ const t = tag(p, run.log[run.log.length - 1]), m = seen.get(run) || seen.set(run, {}).get(run); m[t] = (m[t] || 0) + 1; } return ok; };
  ans.seen = seen; return ans; }

// ---- the AI measure
// An answerer: 'random' (the model's bot), 'policy', or 'policy:{W patch}' (the policy with other weights, for A / B checks of the policy itself).
function arm(spec){ if(!spec || spec === 'random') return (c, run)=> R.botAnswer(c, run); const w = spec.startsWith('policy:') ? JSON.parse(spec.slice(7)) : {};
  return (c, run)=>{ const keep = Object.assign({}, P.W); Object.assign(P.W, w); try{ return P.answer(c, run); } finally { Object.assign(P.W, keep); } }; }
function aiDay(d, n, ranked, v, arms){
  const rows = [], [fa, fb] = (arms || ['policy', 'random']).map(arm);
  [0, 1].forEach(swap=>{ const cx = {defs: S.ctx.defs, road: S.ctx.road, lv10: S.ctx.lv10}, pol = i=> (i + swap) % 2 === 0, meets = [];
    const ans = counted((c, run, i)=> pol(i) ? fa(c, run) : fb(c, run)), idx = new Map();
    const fight = (run, x)=>{ const o = F.fight(cx, run, {aiA: 2, aiB: 2}); if(!(x && x.boss)){ const j = x && !x.bot ? +String(x.owner).slice(1) : null;
        meets.push({me: pol(idx.get(run)), foe: j == null ? 'bot' : pol(j), res: resOf(o), r: run.round}); } return o; };
    const L = S.league(cx, d, n, fight, {answer: (c, run, i)=>{ idx.set(run, i); return ans(c, run, i); }, ranked}); // (each run answers its leader before its first fight)
    L.runs.forEach((run, i)=> rows.push({v: v.id, kind: 'ai', day: d, swap, i, pol: pol(i), arm: (arms || ['policy', 'random'])[pol(i) ? 0 : 1], ranked, wins: run.wins, losses: run.losses, rounds: run.round, over: run.over, leader: run.leader,
      army: R.armySize(run), arts: run.relics.length, shells: run.shells, boss: run.boss, picks: ans.seen.get(run) || {}}));
    rows.push({v: v.id, kind: 'meets', day: d, swap, meets}); });
  return rows; }
function cmdAi(a){
  const n = +arg(a, '--n', 24), ranked = a.includes('--ranked'), out = arg(a, '--out', null), all = [], arms = [arg(a, '--a', 'policy'), arg(a, '--b', 'random')];
  variants(a).forEach(v=> days(a).forEach(d=>{ const t = Date.now(), rows = A.withVariant(v, ()=> aiDay(d, n, ranked, Object.assign({}, v, {id: v.id + (arms.join() === 'policy,random' ? '' : ' ' + arms.join(' vs '))}), arms)); all.push(...rows);
    if(out) fs.appendFileSync(out, rows.map(r=> JSON.stringify(r)).join('\n') + '\n'); console.error('ai ' + v.id + ' day ' + d + ': ' + ((Date.now() - t) / 1000).toFixed(0) + ' s'); }));
  if(!out) console.log(summary(all)); }

// ---- the balance measure
// Play a copy on under the policy against the day's bots (the stage's pool with no players) for up to h rounds past r0; returns its results.
function rollout(cx, run, r0, h){
  const res = [];
  for(let g = 0; g < 400 && !run.over; g++){ const p = run.pending;
    if(p.k === 'fight'){ if(p.kind === 'fight' && p.r > r0 + h) break;
      if(p.kind === 'fight' && !p.foe) R.setFoe(run, R.pickFoe(run, R.poolFor(cx, run, [], 'probe')));
      const o = F.fight(cx, run, {aiA: 2, aiB: 2}); if(p.kind === 'fight') res.push(resOf(o)); if(!R.fightDone(cx, run, o.res, 0, 0, o.facts)) break; continue; }
    if(p.k === 'end'){ R.choose(cx, run, {pick: 'rest'}, 0); continue; }
    if(!P.answer(cx, run)) break; }
  return res; }
const wins = res=> res.filter(x=> x === 'w').length;
// The options of an open activity: each one it offers on the policy's card (its best answer with that pick), and Walk on / Rest.
function candidates(cx, run){
  const p = run.pending, ch = P.choices(cx, run), out = [], seen = new Set();
  ch.forEach(x=>{ const c = x.c, id = c.leave ? 'leave' : p.k === 'shop' ? (p.stock[c.buy] || {}).t : p.k === 'camp' ? c.pick : (p.o[c.pick] || {}).id;
    const key = p.k === 'shop' && c.buy != null ? 'buy' + c.buy : id; if(seen.has(key)) return; seen.add(key); out.push({id, c, v: x.v}); });
  // (a Shop's options are its items, each bought once on its best card; the first is the policy's)
  return {out, pol: ch.length ? out[0].id : null}; }
// The copy at its next match against a panel of k foes (foes(c): the league's own snapshots at that round, nearest in wins first, else the day's
// bots; the same foes and seeds for every option): the share won, a draw half. A Shop is left first (its buy made).
function panel(cx, run, k, d, foes){
  const c = clone(run); for(let g = 0; g < 20 && !c.over && c.pending && c.pending.k !== 'fight'; g++) if(!R.choose(cx, c, {leave: true}, 0) && !R.choose(cx, c, {skip: true}, 0)) break;
  const p = c.pending; if(!p || p.k !== 'fight' || p.kind !== 'fight') return null; let s = 0, n = 0;
  const list = foes(c).slice(0, k); for(let j = 0; list.length < k && j < 3 * k; j++){ const snap = R.botSnap(cx, d, p.r, c.wins, j); if(snap) list.push({owner: 'bot:' + j, bot: true, snap}); }
  list.forEach(f=>{ const x = clone(c); R.setFoe(x, f); const o = F.fight(cx, x, {aiA: 2, aiB: 2}); s += o.res === true ? 1 : o.res === false ? 0 : 0.5; n++; });
  return n ? s / n : null; }
function probeAt(cx, run, kinds, h, k, d, i, foes){
  const rows = [], p0 = run.pending;
  kinds.forEach(K=>{
    const base = clone(run);
    if(K === 'shop'){ if(p0.k !== 'shop' || p0.sold.length) base.pending = R.openStop(cx, base, 'shop'); } // the day's own Shop, else one opened here
    else if(K.includes(':')){ const [a, ids] = K.split(':'), rr = Gh.mulberry32(Gh.hashStr(base.seed + '|' + base.round + '|' + K)); // 'altar:devour+anoint': these options there
      base.pending = {k: 'act', a, o: ids.split('+').map(id=> Object.assign({id}, R.OPT[id] && R.OPT[id].roll ? R.OPT[id].roll(cx, base, rr) : {})).filter(o=> R.optOk(cx, base, o))}; }
    else base.pending = K === 'camp' ? {k: 'camp', o: R.actOffers(cx, base, 'camp')} : {k: 'act', a: K, o: R.actOffers(cx, base, K)};
    const {out, pol} = candidates(cx, base); if(out.length < 2) return;
    const cand = out.map(x=>{ const c = clone(base); if(!R.choose(cx, c, x.c, 0)) return null; const rate = k ? panel(cx, c, k, d, foes) : null, res = h ? rollout(cx, c, run.round, h) : [];
      const o = base.pending.k === 'act' && Number.isInteger(x.c.pick) ? base.pending.o[x.c.pick] : null, roll = o ? (o.k || o.t || (typeof o.s === 'string' ? o.s : '') || (o.art && R.ARTS[o.art] ? 'T' + R.ARTS[o.art].t : '')) : ''; // (Transmute's s is a seed)
      return {id: x.id, roll, c: x.c, v: +x.v.toFixed(2), rate: rate == null ? null : +rate.toFixed(3), gain: wins(res), res: res.join(''), over: c.over || null}; }).filter(Boolean);
    rows.push({kind: 'probe', act: K, day: d, i, r: run.round, w: run.wins, hearts: run.hearts, leader: run.leader, offered: K === 'shop' ? null : base.pending.o.map(o=> o.id), pol, k, h, cand}); });
  return rows; }
function probeDay(d, n, kinds, every, h, k, v){
  // pass 1: the day's policy league, keeping every match's snapshot (the stage's pool each run meets); pass 2: the same league (same seeds, so the same
  // runs), probed at its activities against the next round's snapshots of the others
  const snaps = [], cx1 = {defs: S.ctx.defs, road: S.ctx.road, lv10: S.ctx.lv10};
  S.league(cx1, d, n, (run, x)=>{ if(!(x && x.boss)){ const s = R.snapshotOf(run); if(s) snaps.push({seed: run.seed, snap: s}); } return F.fight(cx1, run, {aiA: 2, aiB: 2}); }, {answer: (c, run)=> P.answer(c, run), ranked: false});
  const foes = c=> snaps.filter(x=> x.seed !== c.seed && x.snap.round === c.round).sort((a, b)=> Math.abs(a.snap.wins - c.wins) - Math.abs(b.snap.wins - c.wins) || (a.seed < b.seed ? -1 : 1))
    .map(x=> ({owner: x.seed, snap: x.snap}));
  const cx = {defs: S.ctx.defs, road: S.ctx.road, lv10: S.ctx.lv10}, rows = [], done = new Set();
  const ans = (c, run, i)=>{ const p = run.pending, key = i + '|' + run.round;
    if((p.k === 'act' || p.k === 'camp' || p.k === 'shop') && !done.has(key) && run.round % every === (i % every)){ done.add(key); rows.push(...probeAt(c, run, kinds, h, k, d, i, foes).map(r=> Object.assign({v: v.id}, r))); }
    return P.answer(c, run); };
  S.league(cx, d, n, (run, x)=> F.fight(cx, run, {aiA: 2, aiB: 2}), {answer: ans, ranked: false});
  return rows; }
function cmdProbe(a){
  const n = +arg(a, '--n', 12), kinds = String(arg(a, '--acts', 'lab')).split(','), every = +arg(a, '--every', 2), h = +arg(a, '--horizon', 0), k = +arg(a, '--panel', 10), out = arg(a, '--out', null), all = [];
  variants(a).forEach(v=> days(a).forEach(d=>{ const t = Date.now(), rows = A.withVariant(v, ()=> probeDay(d, n, kinds, every, h, k, v)); all.push(...rows);
    if(out && rows.length) fs.appendFileSync(out, rows.map(r=> JSON.stringify(r)).join('\n') + '\n'); console.error('probe ' + v.id + ' day ' + d + ': ' + rows.length + ' visits, ' + ((Date.now() - t) / 1000).toFixed(0) + ' s'); }));
  if(!out) console.log(summary(all)); }

// ---- the summary
const mean = a=> a.length ? a.reduce((x, y)=> x + y, 0) / a.length : 0;
const se = a=>{ if(a.length < 2) return 0; const m = mean(a); return Math.sqrt(a.reduce((t, x)=> t + (x - m) * (x - m), 0) / (a.length - 1) / a.length); };
const pct = (k, n)=> n ? (100 * k / n).toFixed(0) + '%' : '-';
function summary(rows, a_rolls){
  const out = [];
  const ai = rows.filter(r=> r.kind === 'ai'), meets = rows.filter(r=> r.kind === 'meets').flatMap(r=> r.meets);
  [...new Set(ai.map(r=> r.v + (r.ranked ? ' ranked' : ' casual')))].sort().forEach(k=>{ const rs = ai.filter(r=> r.v + (r.ranked ? ' ranked' : ' casual') === k);
    out.push('AI ' + k + ': runs ' + rs.length);
    [true, false].forEach(pol=>{ const g = rs.filter(r=> r.pol === pol), w = g.map(r=> r.wins), pk = {}; g.forEach(r=> Object.keys(r.picks).forEach(t=> pk[t] = (pk[t] || 0) + r.picks[t]));
      out.push('  ' + ((g[0] && g[0].arm) || (pol ? 'policy' : 'random')) + ' n ' + g.length + ' mean wins ' + mean(w).toFixed(2) + ' (se ' + se(w).toFixed(2) + ') reach 10 ' + pct(g.filter(r=> r.wins >= R.EX.WIN).length, g.length)
        + ' under 3 ' + pct(g.filter(r=> r.wins < 3).length, g.length) + ' | army ' + mean(g.map(r=> r.army)).toFixed(1) + ' arts ' + mean(g.map(r=> r.arts)).toFixed(1) + ' shells left ' + mean(g.map(r=> r.shells)).toFixed(0)
        + ' boss won ' + pct(g.filter(r=> r.boss && r.boss.won).length, g.filter(r=> r.boss).length));
      out.push('     per run: ' + Object.keys(pk).sort().map(t=> t + ' ' + (pk[t] / g.length).toFixed(2)).join(', ')); });
    const pair = new Map(); rs.forEach(r=>{ const key = r.day + '|' + r.i; const x = pair.get(key) || pair.set(key, {}).get(key); x[r.pol ? 'p' : 'q'] = r.wins; });
    const diffs = [...pair.values()].filter(x=> x.p != null && x.q != null).map(x=> x.p - x.q);
    out.push('  same seed, A less B: ' + mean(diffs).toFixed(2) + ' wins (se ' + se(diffs).toFixed(2) + ', ' + diffs.length + ' seeds; policy ahead ' + pct(diffs.filter(x=> x > 0).length, diffs.length) + ', behind ' + pct(diffs.filter(x=> x < 0).length, diffs.length) + ')'); });
  if(meets.length){ const h = meets.filter(m=> m.me === true && m.foe === false), b = meets.filter(m=> m.foe === 'bot');
    out.push('  head to head, A vs B: ' + h.length + ' matches, A won ' + pct(h.filter(m=> m.res === 'w').length, h.length) + ', lost ' + pct(h.filter(m=> m.res === 'l').length, h.length)
      + ' | vs bots: A won ' + pct(b.filter(m=> m.me === true && m.res === 'w').length, b.filter(m=> m.me === true).length) + ', B ' + pct(b.filter(m=> m.me === false && m.res === 'w').length, b.filter(m=> m.me === false).length)); }
  const pr = rows.filter(r=> r.kind === 'probe');
  [...new Set(pr.map(r=> r.v + ' ' + r.act))].sort().forEach(k=>{ const rs = pr.filter(r=> r.v + ' ' + r.act === k), act = rs[0].act, baseId = act === 'camp' ? 'rest' : 'leave', ids = {};
    rs.forEach(r=>{ const b = r.cand.find(c=> c.id === baseId); if(!b) return;
      const key = c=> c.rate != null ? c.rate : c.gain, top = Math.max(...r.cand.map(key));
      r.cand.forEach(c=>{ if(c.id === baseId) return; const x = ids[c.id] = ids[c.id] || {d: [], dr: [], best: 0, pol: 0, n: 0, val: []};
        x.n++; if(r.h) x.d.push(c.gain - b.gain); if(c.rate != null && b.rate != null) x.dr.push(100 * (c.rate - b.rate)); x.best += key(c) === top ? 1 / r.cand.filter(z=> key(z) === top).length : 0; x.pol += r.pol === c.id; x.val.push(c.v - b.v); }); });
    const L = rs.filter(r=> r.cand.some(c=> c.id === baseId)), lb = L.map(r=> r.cand.find(c=> c.id === baseId)), polBase = L.filter(r=> r.pol === baseId).length;
    out.push('PROBE ' + k + ': ' + rs.length + ' visits (mean round ' + mean(rs.map(r=> r.r)).toFixed(1) + '); ' + baseId + ' wins its next match ' + pct(mean(lb.filter(c=> c.rate != null).map(c=> c.rate)) * 1000, 1000)
      + (rs[0].h ? ', ' + mean(lb.map(c=> c.gain)).toFixed(2) + ' wins in ' + rs[0].h + ' rounds' : '') + '; the policy takes ' + baseId + ' ' + pct(polBase, L.length));
    out.push('   option        offered   d match pts (se)   best of visit  policy picks  policy value d' + (rs[0].h ? '   d wins (se)' : ''));
    const sig = x=> mean(x.dr) - 2 * se(x.dr) > 0 ? ' +' : mean(x.dr) + 2 * se(x.dr) < 0 ? ' -' : '  ';
    if(a_rolls) rs.forEach(r=>{ const b = r.cand.find(c=> c.id === baseId); if(!b) return; r.cand.forEach(c=>{ if(!c.roll || /^\d+$/.test(c.roll) || c.rate == null || b.rate == null) return; const x = ids[c.id + '/' + c.roll] = ids[c.id + '/' + c.roll] || {d: [], dr: [], best: 0, pol: 0, n: 0, val: [], sub: true};
      x.n++; x.dr.push(100 * (c.rate - b.rate)); x.pol += r.pol === c.id; x.val.push(c.v - b.v); }); });
    Object.keys(ids).sort((a, b)=> mean(ids[b].dr) - mean(ids[a].dr)).forEach(id=>{ const x = ids[id], f = v=> (v >= 0 ? '+' : '') + v.toFixed(1);
      out.push('   ' + id.padEnd(14) + String(x.n).padStart(6) + ('    ' + f(mean(x.dr)) + ' (' + se(x.dr).toFixed(1) + ')' + sig(x)).padEnd(20) + pct(x.best, x.n).padStart(13) + pct(x.pol, x.n).padStart(13) + f(mean(x.val)).padStart(14)
        + (x.d.length ? ('   ' + f(mean(x.d)) + ' (' + se(x.d).toFixed(2) + ')') : '')); }); });
  return out.join('\n'); }
function cmdSum(files, rolls){ console.log(summary(files.flatMap(f=> fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l=> JSON.parse(l))), rolls)); }
if(require.main === module){ const a = process.argv.slice(2);
  if(a[0] === 'ai') cmdAi(a); else if(a[0] === 'probe') cmdProbe(a); else if(a[0] === 'sum') cmdSum(a.slice(1).filter(x=> !x.startsWith('--')), a.includes('--rolls')); else console.log('usage: labdod.js ai|probe|sum (see the header)'); }
module.exports = {aiDay, probeDay, probeAt, rollout, candidates, summary, tag};
