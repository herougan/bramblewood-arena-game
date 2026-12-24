#!/usr/bin/env node
// 2026-12-24 (package EXPASYNC4-SIM): the Expedition's whole v 4 loop at scale: leagues of bot runs (sim.js league(): the day's seed, botAnswer's picks and
// activities, ranked pools of each other's snapshots, bots to fill) fighting on the real engine (fight.js), to read and tune E2 / E3 (docs/smart-objectives.md).
//   node tools/rogue/async.js run --days 550-553 [--n 24] [--ai 3:2] [--edge] [--variants FILE] [--only ids] --out part.jsonl   (one line a run, + edge lines)
//   node tools/rogue/async.js sum part*.jsonl
// --ai A:B: your side's CPU level and the snapshot's (2:2 the CPU mirror; 3:2 the pilot world: every player beats a CPU-played snapshot by the
// sim AI's edge). --edge: each fight is also played with the levels 3:2 and 2:3 on the same decks (the edge RANK1-6 assumes is 65%). --flip q: a lost or
// drawn match is won with odds q (an assumed pilot edge, e.g. RANK1-6's 65%; the fight's facts stay as fought). --bench: each boss fight is also fought
// against every road boss of Maps 5-14 (Level 10 and road decks), for EX.BOSS.MAPS. --even (EXPLEAD1): run i takes leader i mod 6 (sorted ids), so each
// leader gets n / 6 runs a day (bots still take the day's leaders). --policy (LABDOD1-SIM): the runs answer with tools/rogue/policy.js, not the model's bot.
// Shard by days (one process a block; 2 cores shared: nice -n 10, keep a block under ~10 minutes).
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const R = require(path.join(ROOT, 'bramblewood-rogue.js'));
const F = require('./fight.js'), S = require('./sim.js'), Gh = require(path.join(ROOT, 'bramblewood-ghosts.js'));
// E2's clock (seconds): a fight round at Fast (sim.js SEC), a pick, an activity, the start (leader + 3 of 6), the boss's opener.
const SEC = {round: 18, step: 8, act: 20, start: 30, opener: 6};
const EX0 = JSON.parse(JSON.stringify(R.EX)), GOALS0 = JSON.parse(JSON.stringify(R.GOALS)), MISSIONS0 = JSON.parse(JSON.stringify(R.MISSIONS));
const deep = (a, b)=>{ Object.keys(b || {}).forEach(k=>{ if(b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object') deep(a[k], b[k]); else a[k] = JSON.parse(JSON.stringify(b[k])); }); return a; };
const reset = (T, T0)=>{ Object.keys(T).forEach(k=> delete T[k]); Object.assign(T, JSON.parse(JSON.stringify(T0))); };
// A variant: {id, ex: {deep EX patch}, goals: {id: patch}, missions: {id: patch}, bases: {leader: {card: copies}}, hp: {leader: n}, starters: {leader: starter}
// (EXPLEAD1: R.LEADER_BASE, R.LEADER_HP, R.LEADERS)}; everything back as it was after.
const BASES0 = JSON.parse(JSON.stringify(R.LEADER_BASE)), HP0 = JSON.parse(JSON.stringify(R.LEADER_HP)), LEADERS0 = JSON.parse(JSON.stringify(R.LEADERS));
function withVariant(v, fn){ try{ deep(R.EX, v.ex); deep(R.GOALS, v.goals); deep(R.MISSIONS, v.missions);
    Object.assign(R.LEADER_BASE, JSON.parse(JSON.stringify(v.bases || {}))); Object.assign(R.LEADER_HP, v.hp || {}); Object.assign(R.LEADERS, v.starters || {}); return fn(); }
  finally { reset(R.EX, EX0); reset(R.GOALS, GOALS0); reset(R.MISSIONS, MISSIONS0); reset(R.LEADER_BASE, BASES0); reset(R.LEADER_HP, HP0); reset(R.LEADERS, LEADERS0); } }

// One day's league: n runs; returns a row a run (and the edge rows).
function day(d, n, ai, edge, v, bench, flip, even, policy){
  const cx = {defs: S.ctx.defs, road: S.ctx.road, lv10: S.ctx.lv10}, fights = new Map(), edges = [], benches = []; // a fresh ctx: the model's bot memo is per ctx (a variant changes the bots)
  const fight = (run, x)=>{ const boss = !!(x && x.boss), o = F.fight(cx, run, {aiA: ai[0], aiB: ai[1], boss: v.boss});
    if(flip && !boss && o.res !== true && Gh.mulberry32(Gh.hashStr(run.seed + '|flip|' + run.fights))() < flip) o.res = true; // an assumed pilot edge: a lost or drawn match won with odds flip
    const rec = {r: run.round, kind: boss ? 'boss' : 'fight', res: o.res === true ? 'w' : o.res === false ? 'l' : 'd', rounds: o.rounds, bot: !boss && !!(x && x.bot), hp: o.hpA, foeHp: o.hpB, facts: o.facts};
    if(edge && !boss){ const e = {}; [[3, 2], [2, 3], [2, 2]].forEach(([a, b])=>{ const z = a === ai[0] && b === ai[1] ? o : F.fight(cx, run, {aiA: a, aiB: b}); e[a + ':' + b] = z.res === true ? 1 : z.res === false ? 0 : 0.5; }); edges.push(e); }
    if(bench && boss) for(let m = 5; m <= 14; m++) for(const lv of [F.LEVEL, 'road']){ const node = (cx.road[m] || {nodes: {}}).nodes.boss, c = JSON.parse(JSON.stringify(run)); if(!node || !node.length) continue;
      c.pending.foe = {map: m, id: cx.road[m].id, node: node[0]}; const z = F.fight(cx, c, {aiA: ai[0], aiB: ai[1], boss: {level: lv}});
      benches.push({v: v.id, ai: ai.join(':'), bench: {map: m, lv, res: z.res === true ? 'w' : z.res === false ? 'l' : 'd', facts: z.facts, rounds: z.rounds}}); }
    (fights.get(run) || fights.set(run, []).get(run)).push(rec); return o; };
  const lead = Object.keys(R.LEADERS).sort(), lo = Object.assign(even ? {lead: i=> lead[i % lead.length]} : {}, policy ? {answer: (c, run)=> require('./policy.js').answer(c, run)} : {});
  const L = S.league(cx, d, n, fight, Object.keys(lo).length ? lo : undefined);
  return L.runs.map((run, i)=>{ const fs_ = fights.get(run) || [], steps = run.log.filter(e=> typeof e === 'object' && !e.fight).length;
    const sec = SEC.start + fs_.reduce((t, f)=> t + f.rounds * SEC.round + (f.kind === 'boss' ? SEC.opener : 0), 0) + steps * SEC.step;
    return {v: v.id, ai: ai.join(':') + (flip ? ' flip' + flip : ''), day: d, i, over: run.over, wins: run.wins, losses: run.losses, draws: run.draws, rounds: run.round, mdone: run.mdone, arts: run.relics.length, army: R.armySize(run),
      boss: run.boss, leader: run.leader, fights: fs_, min: +(sec / 60).toFixed(2), acts: Array.from({length: Math.max(0, run.round - 1)}, (_, k)=> R.activityFor(d, k + 1)) /* LABDOD1-SIM: the activities met */, real: L.meets.filter(m=> m.me === 'p' + i && !m.bot).length, met: L.meets.filter(m=> m.me === 'p' + i).length}; }).concat(edges.map(e=> ({v: v.id, edge: e, day: d})), benches);
}
function arg(a, k, d){ const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; }
function cmdRun(a){
  const [d0, d1] = String(arg(a, '--days', '550')).split('-').map(Number), n = +arg(a, '--n', 24), ai = String(arg(a, '--ai', '2:2')).split(':').map(Number), edge = a.includes('--edge'), bench = a.includes('--bench'), flip = +arg(a, '--flip', 0), even = a.includes('--even'), policy = a.includes('--policy');
  const file = arg(a, '--variants', null), only = arg(a, '--only', ''); let vs = file ? JSON.parse(fs.readFileSync(path.resolve(ROOT, file), 'utf8')) : [{id: 'base'}];
  if(only) vs = vs.filter(v=> only.split(',').includes(v.id));
  const out = arg(a, '--out', null), rows = [];
  vs.forEach(v=>{ for(let d = d0; d <= (d1 || d0); d++){ const t = Date.now(), got = withVariant(v, ()=> day(d, n, ai, edge, v, bench, flip, even, policy)); rows.push(...got);
    if(out) fs.appendFileSync(out, got.map(r=> JSON.stringify(r)).join('\n') + '\n'); console.error(v.id + ' day ' + d + ': ' + ((Date.now() - t) / 1000).toFixed(0) + ' s'); } });
  if(!out) console.log(summary(rows));
}
// ---- the summary: E3 (10 wins, under 5, the match win rate, the boss and its goals), E2 (minutes), missions, who was met
const pct = (k, n)=> n ? (100 * k / n).toFixed(0) + '%' : '-', mean = a=> a.length ? a.reduce((x, y)=> x + y, 0) / a.length : 0;
const med = a=>{ if(!a.length) return 0; const s = a.slice().sort((x, y)=> x - y); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
function summary(rows){
  const benchRows = rows.filter(r=> r.bench); rows = rows.filter(r=> !r.bench);
  const by = {}; rows.forEach(r=>{ const k = r.v + (r.ai ? ' ' + r.ai : ''); if(r.edge) (by[r.v + ' edge'] = by[r.v + ' edge'] || []).push(r); else (by[k] = by[k] || []).push(r); });
  const out = ['variant     runs  10wins  under5  wins(mean)  match w/l/d (vs players)   boss won  goal>=1  goals  missions  min run(med/clear)  min/round  fight rounds  real met'];
  Object.keys(by).sort().forEach(k=>{ const rs = by[k];
    if(/ edge$/.test(k)){ const m = key=> mean(rs.map(r=> r.edge[key])); const e = (m('3:2') + 1 - m('2:3')) / 2;
      out.push(k.padEnd(12) + ' fights ' + rs.length + ': level 3 vs 2 wins ' + pct(e * 1000, 1000) + ' (seat A 3:2 ' + pct(m('3:2') * 1000, 1000) + ', 2:3 ' + pct(m('2:3') * 1000, 1000) + ', 2:2 ' + pct(m('2:2') * 1000, 1000) + '; draws half)'); return; }
    const F = rs.flatMap(r=> r.fights), M = F.filter(f=> f.kind === 'fight'), P = M.filter(f=> !f.bot), B = F.filter(f=> f.kind === 'boss'), clears = rs.filter(r=> r.wins >= R.EX.WIN);
    const rate = L=> pct(L.filter(f=> f.res === 'w').length, L.length) + '/' + pct(L.filter(f=> f.res === 'l').length, L.length) + '/' + pct(L.filter(f=> f.res === 'd').length, L.length);
    const perRound = rs.map(r=> r.min / Math.max(1, r.fights.filter(f=> f.kind === 'fight').length));
    out.push([k.padEnd(11), String(rs.length).padStart(5), pct(clears.length, rs.length).padStart(7), pct(rs.filter(r=> r.wins < 5).length, rs.length).padStart(7), mean(rs.map(r=> r.wins)).toFixed(2).padStart(11),
      ('  ' + rate(M) + ' (' + rate(P) + ')').padEnd(28), pct(B.filter(f=> f.res === 'w').length, B.length).padStart(8), pct(rs.filter(r=> r.boss && r.boss.met.length).length, rs.filter(r=> r.boss).length).padStart(8),
      mean(rs.filter(r=> r.boss).map(r=> r.boss.met.length)).toFixed(2).padStart(6), mean(rs.map(r=> r.mdone)).toFixed(2).padStart(9), ('   ' + med(rs.map(r=> r.min)).toFixed(1) + ' / ' + (clears.length ? med(clears.map(r=> r.min)).toFixed(1) : '-')).padEnd(20),
      med(perRound).toFixed(2).padStart(9), mean(M.map(f=> f.rounds)).toFixed(1).padStart(13), pct(rs.reduce((t, r)=> t + r.real, 0), rs.reduce((t, r)=> t + r.met, 0)).padStart(9)].join(' '));
    const hist = Array.from({length: R.EX.WIN + 1}, (_, w)=> rs.filter(r=> Math.min(R.EX.WIN, r.wins) === w).length);
    out.push('   wins: ' + hist.map((c, w)=> w + ':' + pct(c, rs.length)).join(' ') + ' | by round: ' + [1, 2, 3, 4, 5, 6, 8, 10, 12].map(r=>{ const f = M.filter(x=> x.r === r); return 'r' + r + ' ' + pct(f.filter(x=> x.res === 'w').length, f.length); }).join(' '));
    const leaders = {}; rs.forEach(r=>{ const l = leaders[r.leader] = leaders[r.leader] || [0, 0, 0]; l[0]++; l[1] += r.wins; l[2] += r.wins >= R.EX.WIN; }); // EXPLEAD1: + reach 10
    const A = rs.filter(r=> r.acts), K = ['shop', 'forge', 'lab', 'altar', 'camp', 'temple']; // LABDOD1-SIM (2026-12-25): the activities a run met (SPREAD1's measures)
    if(A.length) out.push('   activities: ' + mean(A.map(r=> new Set(r.acts).size)).toFixed(2) + ' of 6 a run, met ' + K.map(k=> k + ' ' + pct(A.filter(r=> r.acts.includes(k)).length, A.length)).join(' ')
      + ' | same twice in a row ' + pct(A.filter(r=> r.acts.some((x, i)=> i && x === r.acts[i - 1])).length, A.length) + ' of runs, the Shop by round 3 ' + pct(A.filter(r=> r.acts.slice(0, 3).includes('shop')).length, A.length));
    out.push('   leaders (runs, mean wins, reach 10): ' + Object.keys(leaders).sort().map(l=> l + ' ' + leaders[l][0] + ' ' + (leaders[l][1] / leaders[l][0]).toFixed(1) + ' ' + pct(leaders[l][2], leaders[l][0])).join(', ') + ' | bramble hp r1 ' + mean(M.filter(f=> f.r === 1).map(f=> f.hp)).toFixed(0) + ', r5 ' + mean(M.filter(f=> f.r === 5).map(f=> f.hp)).toFixed(0) + ', r10 ' + mean(M.filter(f=> f.r === 10).map(f=> f.hp)).toFixed(0));
  });
  if(benchRows.length){ const gk = Object.keys(R.GOALS), C3 = (n)=> n < 3 ? 0 : n * (n - 1) * (n - 2) / 6, cell = {};
    benchRows.forEach(r=>{ const b = r.bench, k = r.v + ' ' + r.ai + ' Map ' + String(b.map).padStart(2) + ' ' + b.lv; const c = cell[k] = cell[k] || {n: 0, w: 0, any3: 0, g: {}};
      const F = Object.assign({won: b.res === 'w' ? 1 : 0}, b.facts), met = gk.filter(g=>{ const G = R.GOALS[g]; return (!G.win || F.won) && F[G.k] >= (G.min == null ? -Infinity : G.min) && F[G.k] <= (G.max == null ? Infinity : G.max); });
      c.n++; c.w += b.res === 'w'; c.any3 += 1 - C3(gk.length - met.length) / C3(gk.length); met.forEach(g=> c.g[g] = (c.g[g] || 0) + 1); });
    out.push('boss bench (each boss fight of the league fought against every road boss of Maps 5-14; goal>=1: the chance 3 random goals of ' + gk.length + ' hold at least one)');
    Object.keys(cell).sort().forEach(k=>{ const c = cell[k]; out.push('   ' + k.padEnd(28) + ' n ' + c.n + ' won ' + pct(c.w, c.n) + ' goal>=1 ' + pct(c.any3 * 1000, c.n * 1000) + ' | ' + gk.map(g=> g + ' ' + pct(c.g[g] || 0, c.n)).join(' ')); }); }
  return out.join('\n');
}
function cmdSum(files){ console.log(summary(files.flatMap(f=> fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l=> JSON.parse(l))))); }
if(require.main === module){ const a = process.argv.slice(2); if(a[0] === 'run') cmdRun(a); else if(a[0] === 'sum') cmdSum(a.slice(1).filter(x=> !x.startsWith('--'))); else console.log('usage: async.js run|sum (see the header)'); }
module.exports = {day, summary, withVariant, SEC};
