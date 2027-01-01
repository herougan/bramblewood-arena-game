#!/usr/bin/env node
// 2026-12-25 (package EXLOOP1): the Expedition's loop 5 at scale, for the bots (fit, league) and the balance reads (picks). Same run / sum CLI as
// gauntlet.yml takes, so large runs go to GitHub:
//   gh workflow run gauntlet.yml --ref exloop1 -f tool=tools/rogue/loop5.js -f variants=tools/rogue/variants-loop5-2026-12-25.json -f only=fit -f games=400 -f seed=a -f tag=fit-a
//   node tools/rogue/loop5.js run --variants FILE --only ids --games N --seed S [--shard i --of n --workers w] --out rows.jsonl     node tools/rogue/loop5.js sum rows.jsonl [--fit out.json]
// A variant: {id, mode: 'fit'} games = pairs of bot armies of random skills walked to the same rounds and fought: rows of feature and card differences with
//   the result; sum fits BOT.W (ridge logistic) and prints it.
//   {id, mode: 'league', who: [{n: name, skill, bot: {BOT patch}}], runs: 24, ex: {EX patch}} games = days; every player type walks the same seeds and they meet each other
//   (then bots); rows: a run a line with its matches, purchases and offers. ex patches R.EX.
// 2026-12-25 (package EXBAL2): solo: true on a league: as live play today, a casual run against stage bots only (the number that counts); without it the types meet each other.
//   coin: true on a league: no fights, results by COIN's chances a skill (the picks alone, in seconds); {id, mode: 'boss', skills, sets: [{n, ex}]}:
//   {mode: 'probe'}: each Forge, Temple and Altar option's true worth in a fight beside the bot's; boss:
//   bot armies walked to the day's boss, the same armies against every set. run --secs S stops handing out days after S seconds and a day already in --out is skipped,
//   so a long measure goes in short turns on the shared machine.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const R = require(path.join(ROOT, 'bramblewood-rogue.js')), Gh = require(path.join(ROOT, 'bramblewood-ghosts.js')), S = require('./sim.js'), F = require('./fight.js');
const clone = o=> JSON.parse(JSON.stringify(o)), EX0 = clone(R.EX), BOT0 = clone(R.BOT);
const deep = (a, b)=>{ Object.keys(b || {}).forEach(k=>{ if(b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object') deep(a[k], b[k]); else a[k] = clone(b[k]); }); };
const reset = (T, T0)=>{ Object.keys(T).forEach(k=> delete T[k]); Object.assign(T, clone(T0)); };
const r3 = x=> +x.toFixed(3), mean = a=> a.length ? a.reduce((x, y)=> x + y, 0) / a.length : 0, pct = (k, n)=> n ? (100 * k / n).toFixed(0) + '%' : '-';
const COIN = [0.36, 0.42, 0.55, 0.62], FACT = ['turns', 'alive', 'lost', 'kills', 'firstKill', 'hqLost', 'played'];
const fresh = ()=> ({defs: S.ctx.defs, road: S.ctx.road, lv10: S.ctx.lv10});

// ---- fit: two armies of random skills at the same round
function walker(cx, seed, day, skill, rnd){ const run = R.newRun(seed, null, 0, R.LOOP_V, day), w = 0.2 + 0.7 * rnd();
  return r=>{ for(let g = 0; g < 4000 && !run.over; g++){ const p = run.pending;
      if(p.k !== 'fight'){ if(!R.botAnswer(cx, run, skill)) return null; continue; }
      if(p.kind === 'fight' && p.r === r) return run;
      const won = rnd() < w; if(!R.fightDone(cx, run, won ? true : 'draw', 0, 0, R.botFacts(run, won))) return null; } return null; }; }
const share = run=>{ const n = R.armySize(run), o = {}; Object.keys(run.army).forEach(id=> o[id] = run.army[id] / n); return o; };
const diff = (a, b)=>{ const o = {}; [...new Set(Object.keys(a).concat(Object.keys(b)))].sort().forEach(k=>{ const d = r3((a[k] || 0) - (b[k] || 0)); if(d) o[k] = d; }); return o; };
function fitJob(seed, skills){
  const rnd = Gh.mulberry32(Gh.hashStr('fit|' + seed)), day = 900 + Math.floor(rnd() * 400), cx = fresh(), S5 = skills || [0, 0, 1, 2, 3], sk = ()=> S5[Math.floor(rnd() * S5.length)], a = walker(cx, 'fa|' + seed, day, sk(), rnd), b = walker(cx, 'fb|' + seed, day, sk(), rnd), out = [];
  let r = 1 + Math.floor(rnd() * 3); for(let k = 0; k < 4 && r <= 15; k++, r += 2 + Math.floor(rnd() * 3)){
    const A = a(r), B = b(r); if(!A || !B) break; const x = {run: clone(A)}; if(!R.setFoe(x.run, {owner: 'b', bot: true, snap: R.snapshotOf(B)})) break;
    const o = F.fight(cx, x.run); out.push({m: 'fit', r, y: o.res === true ? 1 : o.res === false ? 0 : 0.5, x: diff(R.feats(cx, A), R.feats(cx, B)), c: diff(share(A), share(B)), a: o.led[0] ? 1 : 0}); }
  return out; }

// ---- league: the same seeds for every player type
function leagueJob(v, day){
  const cx = fresh(), who = v.who, T = who.length, n = (v.runs || 24), seen = new Map(), fights = new Map();
  const patched = (w, fn)=>{ if(!w.bot) return fn(); deep(R.BOT, w.bot); try{ return fn(); } finally { reset(R.BOT, BOT0); } };
  const of = run=> seen.get(run) || seen.set(run, []).get(run);
  const note = (run, was, c)=>{ const p = was.pending, r = was.fights, N = of(run); // [kind, id, taken, fights before]
    if(p.k === 'steps'){ const s = p.steps[0]; s.o.forEach((x, i)=> N.push([s.t, s.t === 'boon' ? x.b : x, c.pick === i ? 1 : 0, r])); if(s.t === 'card') N.push(['cash', 'cash', c.skip ? 1 : 0, r]); }
    else if(p.k === 'act') p.o.forEach((x, i)=> N.push([p.a, x.id, c.pick === i ? 1 : 0, r]));
    else if(p.k === 'camp') ['rest'].concat(p.o.map(x=> x.id)).forEach(x=> N.push(['camp', x, c.pick === x ? 1 : 0, r]));
    else if(p.k === 'leader') p.o.forEach((x, i)=> N.push(['leader', x, c.pick === i ? 1 : 0, r])); else if(p.k === 'start') p.o.forEach(x=> N.push(['start', x, c.cards.includes(x) ? 1 : 0, r]));
    else if(p.k === 'shop'){ if(c.leave){ p.stock.forEach((x, i)=> N.push(['shop-' + x.t, x.t === 'boon' ? x.o.b : x.id || x.t, p.sold.includes(i) ? 1 : 0, r])); p.path.forEach((x, i)=> N.push(['path', x, c.path === i ? 1 : 0, r])); N.push(['shop', 'enter', p.used ? 1 : 0, r], ['shop', 'reroll', p.rolls ? 1 : 0, r], ['shop', 'hold', p.held != null ? 1 : 0, r], ['shells', was.shells, 1, r]); } }
    if(c.merge) N.push(['merge', c.merge, 1, r]); };
  const answer = (c, run, i)=>{ const w = who[i % T], was = clone(Object.assign({}, run, {log: [], opps: []})), k = run.log.length; if(run.pending.k === 'end') return R.choose(c, run, {pick: 'rest'}, 0);
    const ok = patched(w, ()=> R.botAnswer(c, run, w.skill)); if(ok && run.log.length > k) note(run, was, run.log[k]); return ok; };
  const flip = run=>{ const w = Gh.mulberry32(Gh.hashStr('coin|' + run.seed + '|' + run.fights))() < COIN[who[runs.indexOf(run) % T].skill]; return {res: w, facts: R.botFacts(run, w), rounds: 7}; }, runs = [];
  const fight = (run, x)=>{ if(!runs.includes(run)) runs.push(run); const o = v.coin ? flip(run) : F.fight(cx, run), boss = !!(x && x.boss); (fights.get(run) || fights.set(run, []).get(run)).push([run.round, boss ? 'boss' : x.bot ? 'bot' : who[+x.owner.slice(1) % T].n, o.res === true ? 1 : o.res === false ? 0 : 0.5, o.rounds, FACT.map(k=> o.facts[k] | 0)]); return o; };
  const L = S.league(cx, day, n * T, fight, {v: R.LOOP_V, solo: !!v.solo, ranked: !v.solo, seed: i=> 'l5|' + day + '|' + Math.floor(i / T), answer, lead: v.even ? i=> Object.keys(R.LEADERS).sort()[Math.floor(i / T) % 6] : undefined}); // even: each leader as often
  return L.runs.map((run, i)=> ({m: 'league', who: who[i % T].n, day, i: Math.floor(i / T), wins: run.wins, losses: run.losses, draws: run.draws, rounds: run.round, boss: run.boss, leader: run.leader, army: run.army, n: R.armySize(run), relics: run.relics, field: run.field, shells: run.shells, mdone: run.mdone,
    f: fights.get(run) || [], o: seen.get(run) || [], log: JSON.stringify(run.log).length})); }

// ---- boss: bot armies at the day's boss, fought under every set of EX numbers
function bossJob(v, day){ const out = []; (v.skills || [3, 2, 1, 0]).forEach(skill=>{ for(let i = 0; i < (v.runs || 1); i++){
    const cx = fresh(), run = R.newRun('boss|' + day + '|' + i, null, 0, R.LOOP_V, day), rnd = Gh.mulberry32(Gh.hashStr('boss|' + day + '|' + skill + '|' + i));
    for(let g = 0; g < 4000 && !run.over; g++){ const p = run.pending; if(p.k === 'fight' && p.kind === 'boss') break;
      if(p.k !== 'fight'){ R.botAnswer(cx, run, skill); continue; } const w = rnd() < COIN[skill]; R.fightDone(cx, run, w ? true : 'draw', 0, 0, R.botFacts(run, w)); }
    if(!run.pending || run.pending.kind !== 'boss') continue;
    v.sets.forEach(s=>{ const keep = clone(R.EX); deep(R.EX, s.ex); try{ const x = clone(run); x.pending = Object.assign(R.bossFight(cx, x), {live: undefined}); const o = F.fight(cx, x);
      out.push({m: 'boss', day, i, skill, set: s.n, foe: x.pending.foe.map + ':' + x.pending.foe.node, y: o.res === true ? 1 : o.res === false ? 0 : 0.5, rounds: o.rounds, met: R.dayOf(day).goals.filter(k=> R.meets(R.GOALS[k], Object.assign({won: o.res === true ? 1 : 0}, o.facts))).length}); }
      finally { reset(R.EX, keep); } }); } }); return out; }
function sumBoss(rows){ const L = [], sets = [...new Set(rows.map(r=> r.set))], sk = [3, 2, 1, 0];
  sets.forEach(s=>{ L.push('set ' + s + ': ' + sk.map(k=>{ const x = rows.filter(r=> r.set === s && r.skill === k); return x.length ? ['random', 'plain', 'good', 'strong'][k] + ' won ' + pct(x.reduce((t, r)=> t + r.y, 0), x.length) + '/' + x.length + ' goal ' + pct(x.filter(r=> r.met).length, x.length) + ' rounds ' + mean(x.map(r=> r.rounds)).toFixed(1) : ''; }).filter(Boolean).join(' | ')); });
  const by = {}; rows.filter(r=> r.set === sets[0]).forEach(r=> (by[r.foe] = by[r.foe] || []).push(r.y)); L.push('by boss (' + sets[0] + ', all skills): ' + Object.keys(by).sort((a, b)=> mean(by[b]) - mean(by[a])).map(k=> k + ' ' + pct(mean(by[k]) * by[k].length, by[k].length) + '/' + by[k].length).join(', ')); return L.join('\n'); }

// ---- probe (EXBAL2): what an option is truly worth: the same two armies fought without it and with it (on the card the bot would choose), beside what the bot thinks
const PROBE = () => [['none', null]].concat(['stabilise', 'sharpen', 'stimulant', 'hone', 'reinforce', 'anoint', 'vigil', 'drain', 'clone', 'plating', 'cook', 'lupusDebt', 'lupusGaunt' /* EXLUPUS1 */].map(id=> [id, {id}]), Object.keys(R.ENHANCE).map(k=> ['enhance-' + k, {id: 'enhance', k, v: R.ENHANCE[k]}]), Object.keys(R.TECH).map(t=> ['tech-' + t, {id: 'tech', t}]),
  Object.keys(R.TEMPLE).filter(id=> !R.LOOP_OUT.includes(id) && !R.V4_OUT.includes(id)).map(id=> [id, {id}]));
function probeJob(seed, only){ // only (EXLUPUS1): these options alone
  const rnd = Gh.mulberry32(Gh.hashStr('probe|' + seed)), day = 900 + Math.floor(rnd() * 400), cx = fresh(), sk = ()=> 2 + Math.floor(rnd() * 2), r = 3 + Math.floor(rnd() * 8), A = walker(cx, 'pa|' + seed, day, sk(), rnd)(r), B = walker(cx, 'pb|' + seed, day, sk(), rnd)(r), out = []; if(!A || !B) return out;
  A.relics = A.relics.slice(); A.field = []; if(!R.setFoe(A, {owner: 'b', bot: true, snap: R.snapshotOf(B)})) return out;
  PROBE().filter(x=> !only || !x[1] || only.includes(x[0])).forEach(([n, o])=>{ let X = clone(A), g = 0; if(o){ const v0 = R.worth(cx, A), need = R.OPT[o.id] ? R.OPT[o.id].need : 0, at = card=>{ const x = clone(A); x.pending = {k: 'act', a: 'forge', o: [o], next: clone(A.pending)}; return R.choose(cx, x, need ? {pick: 0, card} : {pick: 0}, 0) ? [x, R.worth(cx, x) - v0] : null; };
      const b = (need ? R.optTargets(cx, A, o, 0).map(at) : [at()]).filter(Boolean).sort((x, y)=> y[1] - x[1])[0]; if(!b) return; X = b[0]; g = b[1]; }
    const f = F.fight(cx, X); out.push({m: 'probe', seed, n, g: r3(g), y: f.res === true ? 1 : f.res === false ? 0 : 0.5}); }); return out; }
function sumProbe(rows){ const base = {}, by = {}; rows.forEach(r=>{ if(r.n === 'none') base[r.seed] = r.y; }); rows.forEach(r=>{ if(r.n !== 'none' && base[r.seed] != null) (by[r.n] = by[r.n] || []).push([r.y - base[r.seed], r.g]); });
  const b = Object.values(base), sdv = a=>{ const m = mean(a); return Math.sqrt(mean(a.map(x=> (x - m) ** 2))); }; return 'base won ' + pct(b.reduce((t, x)=> t + x, 0), b.length) + '/' + b.length + '\n' + Object.keys(by).map(n=> [n, mean(by[n].map(x=> x[0])), sdv(by[n].map(x=> x[0])) / Math.sqrt(by[n].length), mean(by[n].map(x=> x[1])), by[n].length]).sort((x, y)=> y[1] - x[1]).map(x=> x[0].padEnd(20) + ' +' + (100 * x[1]).toFixed(1) + ' points (se ' + (100 * x[2]).toFixed(1) + ', n ' + x[4] + '), the bot thinks +' + (25 * x[3]).toFixed(1)).join('\n'); }

// ---- sums
function solve(A, b){ const n = b.length; for(let i = 0; i < n; i++){ let p = i; for(let j = i + 1; j < n; j++) if(Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j; [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]];
    for(let j = i + 1; j < n; j++){ const f = A[j][i] / A[i][i]; if(!f) continue; for(let k = i; k < n; k++) A[j][k] -= f * A[i][k]; b[j] -= f * b[i]; } }
  for(let i = n - 1; i >= 0; i--){ for(let k = i + 1; k < n; k++) b[i] -= A[i][k] * b[k]; b[i] /= A[i][i]; } return b; }
// Ridge logistic by Newton steps; each feature's penalty is on its standardised weight (lam a feature, lamC a card).
function fit(rows, lam, lamC, cards){
  const keys = [...new Set(rows.flatMap(r=> Object.keys(r.x)))].sort(), ck = cards ? [...new Set(rows.flatMap(r=> Object.keys(r.c)))].sort() : [], all = keys.concat(ck.map(k=> 'c:' + k)), ix = {}; all.forEach((k, i)=> ix[k] = i);
  const n = all.length, X = rows.map(r=> Object.keys(r.x).map(k=> [ix[k], r.x[k]]).concat(cards ? Object.keys(r.c).map(k=> [ix['c:' + k], r.c[k]]) : [])), sd = new Array(n).fill(0); X.forEach(x=> x.forEach(([i, v])=> sd[i] += v * v)); for(let i = 0; i < n; i++) sd[i] = Math.sqrt(sd[i] / rows.length) || 1;
  X.forEach(x=> x.forEach(e=> e[1] /= sd[e[0]])); let w = new Array(n).fill(0);
  for(let it = 0; it < 8; it++){ const H = Array.from({length: n}, ()=> new Array(n).fill(0)), g = new Array(n).fill(0);
    X.forEach((x, j)=>{ let z = 0; x.forEach(([i, v])=> z += w[i] * v); const p = 1 / (1 + Math.exp(-z)), q = p * (1 - p), e = rows[j].y - p; x.forEach(([i, v])=>{ g[i] += e * v; const h = H[i], qv = q * v; x.forEach(([k, u])=> h[k] += qv * u); }); });
    for(let i = 0; i < n; i++){ const l = i < keys.length ? lam : lamC; H[i][i] += l; g[i] -= l * w[i]; } const d = solve(H, g); w = w.map((v, i)=> v + d[i]); }
  const W = {}, Z = {}; all.forEach((k, i)=>{ W[k] = w[i] / sd[i]; Z[k] = w[i]; }); return {W, Z}; }
const score = (rows, W)=>{ let ll = 0, ok = 0, n = 0; rows.forEach(r=>{ let z = 0; Object.keys(r.x).forEach(k=> z += (W[k] || 0) * r.x[k]); Object.keys(r.c).forEach(k=> z += (W['c:' + k] || 0) * r.c[k]); const p = 1 / (1 + Math.exp(-z)); ll += r.y * Math.log(p + 1e-9) + (1 - r.y) * Math.log(1 - p + 1e-9); if(r.y !== 0.5){ n++; ok += (z > 0) === (r.y === 1); } }); return {ll: +(ll / rows.length).toFixed(4), acc: +(ok / n).toFixed(3), n}; };
function sumFit(rows, out){ const L = [], tr = rows.filter((r, i)=> i % 5), te = rows.filter((r, i)=> !(i % 5));
  L.push('fit rows ' + rows.length + ', draws ' + pct(rows.filter(r=> r.y === 0.5).length, rows.length) + ', seat A wins ' + pct(rows.filter(r=> r.y === 1).length, rows.length) + '; hand weights held out ' + JSON.stringify(score(te, R.BOT.W)));
  let best = null; [[5, 0], [20, 0], [20, 30], [20, 100], [20, 300]].forEach(([a, c])=>{ const f = fit(tr, a, c, c > 0), s = score(te, f.W); L.push('ridge ' + a + ' cards ' + (c || 'no') + ': held out ' + JSON.stringify(s)); if(!best || s.ll > best.s.ll) best = {a, c, s}; });
  const f = fit(rows, best.a, best.c, best.c > 0), ks = Object.keys(f.W).sort((a, b)=> f.Z[b] - f.Z[a]); L.push('kept ridge ' + best.a + ' cards ' + best.c);
  L.push('features (weight; standardised): ' + ks.filter(k=> !/^c:/.test(k)).map(k=> k + ' ' + f.W[k].toFixed(2) + ' (' + f.Z[k].toFixed(2) + ')').join(', '));
  const c = ks.filter(k=> /^c:/.test(k)); if(c.length) L.push('cards best: ' + c.slice(0, 25).map(k=> k.slice(2) + ' ' + f.W[k].toFixed(2)).join(', ') + '\ncards worst: ' + c.slice(-25).map(k=> k.slice(2) + ' ' + f.W[k].toFixed(2)).join(', '));
  if(out) fs.writeFileSync(out, JSON.stringify(f.W)); return L.join('\n'); }
function sumLeague(rows, full){ const L = [], names = [...new Set(rows.map(r=> r.who))].sort(), sd = a=>{ const m = mean(a); return Math.sqrt(mean(a.map(x=> (x - m) ** 2))); };
  names.forEach(w=>{ const rs = rows.filter(r=> r.who === w), f = rs.flatMap(r=> r.f.filter(x=> x[1] !== 'boss')), b = rs.flatMap(r=> r.f.filter(x=> x[1] === 'boss')), hist = Array.from({length: 11}, (_, k)=> rs.filter(r=> Math.min(10, r.wins) === k).length);
    L.push(w.padEnd(12) + ' runs ' + rs.length + ' wins ' + mean(rs.map(r=> r.wins)).toFixed(2) + ' (sd ' + sd(rs.map(r=> r.wins)).toFixed(2) + ', se ' + (sd(rs.map(r=> r.wins)) / Math.sqrt(rs.length)).toFixed(2) + ') 10 wins ' + pct(rs.filter(r=> r.wins >= 10).length, rs.length) + ' under 5 ' + pct(rs.filter(r=> r.wins < 5).length, rs.length)
      + ' match ' + pct(f.reduce((t, x)=> t + x[2], 0), f.length) + ' boss ' + pct(b.reduce((t, x)=> t + x[2], 0), b.length) + ' goals ' + mean(rs.filter(r=> r.boss).map(r=> r.boss.met.length)).toFixed(2) + ' army ' + mean(rs.map(r=> r.n)).toFixed(1) + ' artefacts ' + mean(rs.map(r=> r.relics.length)).toFixed(1) + ' Shells left ' + mean(rs.map(r=> r.shells)).toFixed(1) + ' log ' + Math.max(...rs.map(r=> r.log)) + ' rounds/match ' + mean(f.map(x=> x[3])).toFixed(1));
    L.push('   wins ' + hist.map((c, k)=> k + ':' + pct(c, rs.length)).join(' ') + ' | meets ' + names.concat(['bot']).map(o=>{ const g = f.filter(x=> x[1] === o); return o + ' ' + pct(g.reduce((t, x)=> t + x[2], 0), g.length) + '/' + g.length; }).join(' ')); });
  if(names.length > 1){ const by = {}; rows.forEach(r=>{ (by[r.day + '|' + r.i] = by[r.day + '|' + r.i] || {})[r.who] = r.wins; }); names.forEach((a, i)=> names.slice(i + 1).forEach(b=>{ const d = Object.values(by).filter(x=> x[a] != null && x[b] != null).map(x=> x[a] - x[b]); L.push('same seeds ' + a + ' - ' + b + ': ' + mean(d).toFixed(2) + ' wins (se ' + (sd(d) / Math.sqrt(d.length)).toFixed(2) + ', n ' + d.length + ')'); })); }
  if(full){ // each option: offered, taken, and the share of the next 3 matches won when taken against passed (same player type)
    names.forEach(w=>{ const rs = rows.filter(r=> r.who === w), cell = {}, sh = {}; rs.forEach(r=>{ const f = r.f; r.o.forEach(([k, id, took, at])=>{ if(k === 'shells'){ (sh[Math.min(15, at)] = sh[Math.min(15, at)] || []).push(id); return; }
          const nx = f.slice(at, at + 3).filter(x=> x[1] !== 'boss').map(x=> x[2]), c = cell[k + ':' + id] = cell[k + ':' + id] || {n: 0, t: 0, a: [], b: []}; c.n++; c.t += took; if(nx.length) c[took ? 'a' : 'b'].push(mean(nx)); }); });
      L.push('== options of ' + w + ' (taken/offered; next 3 matches won when taken / passed)');
      const kinds = [...new Set(Object.keys(cell).map(k=> k.split(':')[0]))].sort(); kinds.forEach(k=>{ const es = Object.keys(cell).filter(x=> x.split(':')[0] === k).map(x=> [x.slice(k.length + 1), cell[x]]).filter(([, c])=> c.n >= (k === 'card' || /^shop-|start|relic|merge/.test(k) ? 12 : 1)).sort((x, y)=> y[1].t / y[1].n - x[1].t / x[1].n), all = Object.keys(cell).filter(x=> x.split(':')[0] === k).map(x=> cell[x]);
        L.push(' ' + k + ' (all ' + pct(all.reduce((t, c)=> t + c.t, 0), all.reduce((t, c)=> t + c.n, 0)) + '): ' + es.map(([id, c])=> id + ' ' + pct(c.t, c.n) + '/' + c.n + ' ' + (100 * mean(c.a)).toFixed(0) + '/' + (100 * mean(c.b)).toFixed(0)).join(', ')); });
      L.push(' Shells when leaving the Shop, by fight: ' + Object.keys(sh).map(k=> k + ':' + mean(sh[k]).toFixed(1)).join(' '));
      const win = rs.filter(r=> r.wins >= 10), jac = (a, b)=>{ const A = Object.keys(a), B = Object.keys(b), s = A.filter(x=> b[x]).length; return s / (A.length + B.length - s); }, js = []; for(let i = 0; i < win.length; i++) for(let j = i + 1; j < win.length && js.length < 20000; j++) js.push(jac(win[i].army, win[j].army));
      const use = {}; win.forEach(r=> Object.keys(r.army).forEach(id=> use[id] = (use[id] || 0) + 1)); const lead = {}; win.forEach(r=> lead[r.leader] = (lead[r.leader] || 0) + 1);
      if(win.length) L.push(' winning armies: ' + win.length + ', shared cards of a pair ' + (100 * mean(js)).toFixed(0) + '%, different cards seen ' + Object.keys(use).length + ', most used ' + Object.keys(use).sort((a, b)=> use[b] - use[a]).slice(0, 12).map(k=> k + ' ' + pct(use[k], win.length)).join(', ') + ' | leaders ' + Object.keys(lead).sort().map(k=> k + ' ' + lead[k]).join(', '));
    }); }
  return L.join('\n'); }
function summary(rows, out){ const L = []; const fitRows = rows.filter(r=> r.m === 'fit'); if(fitRows.length) L.push(sumFit(fitRows, out));
  const pr = rows.filter(r=> r.m === 'probe'); if(pr.length) L.push(sumProbe(pr));
  [...new Set(rows.filter(r=> r.m === 'boss').map(r=> r.v))].forEach(v=> L.push('=== ' + v, sumBoss(rows.filter(r=> r.m === 'boss' && r.v === v))));
  [...new Set(rows.filter(r=> r.m === 'league').map(r=> r.v))].forEach(v=>{ L.push('=== ' + v); L.push(sumLeague(rows.filter(r=> r.m === 'league' && r.v === v), true)); }); return L.join('\n'); }

function playJob(j){ const v = j.v; deep(R.EX, v.ex); try{ return (v.mode === 'fit' ? fitJob(j.seed, v.skills) : v.mode === 'boss' ? bossJob(v, j.day) : v.mode === 'probe' ? probeJob(j.seed, v.only) : leagueJob(v, j.day)).map(r=> Object.assign({v: v.id}, r)); } finally { reset(R.EX, EX0); } }
const arg = (a, k, d)=>{ const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
async function cmdRun(a){
  const only = arg(a, '--only', ''), vs = JSON.parse(fs.readFileSync(path.resolve(ROOT, arg(a, '--variants', 'tools/rogue/variants-loop5-2026-12-25.json')), 'utf8')).filter(v=> only ? only.split(',').includes(v.id) : !v.off);
  let done = 0; const games = +arg(a, '--games', 1), seed = String(arg(a, '--seed', 'a')), shard = +arg(a, '--shard', 0), of = +arg(a, '--of', 1), workers = +arg(a, '--workers', 1), out = arg(a, '--out', null), d0 = 1000 + Gh.hashStr(seed) % 5000, jobs = [];
  vs.forEach(v=>{ for(let g = 0; g < games; g++) jobs.push({v, seed: seed + '|' + g, day: d0 + g}); }); const had = new Set(out && fs.existsSync(out) ? fs.readFileSync(out, 'utf8').split('\n').filter(Boolean).map(l=> JSON.parse(l)).map(r=> r.v + '|' + (r.day == null ? r.seed : r.day)) : []), mine = jobs.filter((j, i)=> i % of === shard && !had.has(j.v.id + '|' + j.day) && !had.has(j.v.id + '|' + j.seed)), rows = [], end = Date.now() + 1000 * +arg(a, '--secs', 1e6), add = rs=>{ done++; if(out) fs.appendFileSync(out, rs.map(r=> JSON.stringify(r) + '\n').join('')); else rows.push(...rs); };
  if(workers < 2) mine.forEach(j=>{ if(Date.now() < end) add(playJob(j)); });
  else { const { fork } = require('child_process'); let next = 0; await Promise.all(Array.from({length: workers}, ()=> new Promise((res, rej)=>{ const w = fork(__filename, ['work5'], {stdio: ['ignore', 'inherit', 'inherit', 'ipc']}), feed = ()=> w.send(next < mine.length && Date.now() < end ? {job: mine[next++]} : {done: true}); w.on('message', m=>{ add(m); feed(); }); w.on('exit', c=> c ? rej(new Error('worker exit ' + c)) : res()); feed(); }))); }
  if(!out) console.log(summary(rows)); else console.log('days left: ' + (mine.length - done)); }
if(require.main === module){ const a = process.argv.slice(2);
  if(a[0] === 'work5') process.on('message', m=>{ if(m.done) process.exit(0); process.send(playJob(m.job)); });
  else if(a[0] === 'run') cmdRun(a).catch(e=>{ console.error(e); process.exit(1); });
  else if(a[0] === 'sum') console.log(summary(a.slice(1).filter((x, i, l)=> !x.startsWith('--') && l[i - 1] !== '--fit').flatMap(f=> fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l=> JSON.parse(l))), arg(a, '--fit', null)));
  else console.log('usage: loop5.js run|sum (see the header)'); }
module.exports = {fitJob, leagueJob, summary, fit, score};
