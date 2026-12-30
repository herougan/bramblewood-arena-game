#!/usr/bin/env node
// 2026-12-16 (package ROGUE4): whole first Expedition runs on the real engine (the page's own fight setup via lib_bramble), to tune EX against the spec's targets.
//   node tools/rogue/sim.js local [--games N] [--variants FILE] [--only ids] [--seed S]   |   run ... --shard i --of n --workers w --out part.jsonl (gauntlet.yml)   |   sum rows.jsonl
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const R = require(path.join(ROOT, 'bramblewood-rogue.js')), Gh = require(path.join(ROOT, 'bramblewood-ghosts.js'));
globalThis.BramblewoodBudget = globalThis.BramblewoodBudget || require(path.join(ROOT, 'bramblewood-budget.js')); // 2026-12-25 (EXLOOP1): the page's global too: ghosts' require on every rank check was a fifth of a bot's walk
globalThis.BramblewoodRogue = R; globalThis.BramblewoodGhosts = Gh; // the page's globals, read by expeditionFightSetup inside lib_bramble
if(typeof globalThis.TX !== 'function') globalThis.TX = require(path.join(ROOT, 'bramblewood-texts.js')).TX; // 2026-12-23 (OWNER1223-ROGUE2): a rival's node names itself with TX (expeditionFoeNode); lib_bramble has none
const B = require(path.join(ROOT, 'tools/lib_bramble.js')), G = B.G, E = B.E;

const EX0 = JSON.parse(JSON.stringify(R.EX));
const POOLS = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/map-pools.json'), 'utf8')).maps;
const poolOf = id=> [...new Set([].concat((POOLS[id] || {}).cards || [], (POOLS[id] || {}).special || []))]; // mapPoolIds of a main map
const ctx = {defs: B.CARD_DEFS_BASELINE, road: R.roadFrom(G.CONQUEST_MAPS.filter(m=> !m.sub), poolOf),
  lv10: id=>{ const b = ctx.defs[id]; return b ? G.statsBeyondLevel(b, Math.max(G.cardBaseLevel(b), 10)) : null; }}; // EXRULES1 (2026-12-25): a card's Level 10 stats, as the page's expeditionCtx gives them (Devour)
const PLAYER_AI = 1; // the road measure's reference player (playReferenceGame)
// ROGUE4 (2026-12-16): minutes at about 18 s a round (qa2-2026-11-03: 5-8 rounds took 60-130 s on CPU Auto), other stops as the spec reckons them.
const SEC = {round: 18, opener: 6, camp: 20, peddler: 30, event: 20, step: 8, start: 30};
const power = id=> Gh.cardPower(ctx.defs[id] || {});

// ---- one fight: the page's setup, the reference loop (playReferenceGame's), and the 16-card checks
function playFight(run){
  G.resetOverlay();
  const f = G.expeditionFightSetup(run); if(!f) throw new Error('no fight for ' + JSON.stringify(run.pending));
  const defs = G.getCardDefs(), engine = E.makeSimEngine(defs, Gh.mulberry32(f.seed), {recordEvents: false, battleMode: f.mode, rules: f.rules, aiAim: true, aiLevel: f.cpu});
  const sideOf = id=> id === 1 ? 'A' : 'B', stats = {}, P = G.expeditionDeal(engine, f, run, stats, null);
  let r = 1, over = false, lastSig = null, stalled = 0, deckOut = 0, dry = 0, stuck = 0, turns = 0;
  for(; r <= E.DRAW_ROUND_CAP && !over; r++){
    engine.setSuddenDeath(r >= E.SUDDEN_DEATH_ROUND, r >= E.SUDDEN_DEATH_CASTLE_ROUND ? 2 : 1);
    [1, 2].forEach(p=>{ P[p].playedThisTurn = false; P[p].discardUsedThisTurn = false; });
    if(r > 1) engine.roundStart(P, r, sideOf, stats, null);
    if(!deckOut && !P[1].deck.length) deckOut = r;
    if(!dry && !P[1].deck.length && !P[1].hand.length) dry = r;
    engine.setAiLevel(PLAYER_AI); engine.aiTakeTurn(P, sideOf, 1, stats, null);
    turns++; if(P[1].hand.some(h=> engine.costOfCard(h.defId) > (P[1].lumber || 0))) stuck++; // a card held for want of Lumber
    engine.setAiLevel(f.cpu); engine.aiTakeTurn(P, sideOf, 2, stats, null);
    over = engine.resolveCombat(P, sideOf, stats, null, r % 2 === 0 ? 1 : 2); if(over) break;
    const sig = E.boardSignature(P); stalled = (sig === lastSig && E.noActionsLeft(P)) ? stalled + 1 : 0; lastSig = sig; if(stalled >= 2 && r >= E.STALL_DRAW_FROM_ROUND) break;
    engine.draw(P[1], 1, 'A', stats, null); engine.draw(P[2], 1, 'B', stats, null);
  }
  const a = P[1].hq.hp <= 0, b = P[2].hq.hp <= 0;
  return {win: !!(over && b && !a), end: over && b && !a ? 'win' : over && a ? 'loss' : 'draw', foeLeft: +(Math.max(0, P[2].hq.hp + (P[2].hq.shield || 0)) / Math.max(1, f.sc.total)).toFixed(2),
    rounds: Math.min(r, E.DRAW_ROUND_CAP), hp: Math.max(0, P[1].hq.hp), deckOut, dry, stuck, turns, map: f.mapId, cpu: f.cpu};
}

// ---- the first-run player's choices
function pick(arr, rnd){ return arr[Math.floor(rnd() * arr.length)]; }
function chooseStop(run, rnd){
  const opts = R.reachable(run), low = run.hp / run.maxHp;
  if(low < 0.45){ const c = opts.find(o=> o.kind === 'camp'); if(c) return c; }
  if(run.shells >= R.EX.PRICE.boon){ const c = opts.find(o=> o.kind === 'peddler'); if(c) return c; } // Shells to spend: the Peddler
  const safe = opts.filter(o=> !(low < 0.5 && o.kind === 'elite'));
  return pick(safe.length ? safe : opts, rnd);
}
const weakest = run=> Object.keys(run.army).sort((x, y)=> power(x) - power(y) || (x < y ? -1 : 1))[0];
const mostCopied = run=> Object.keys(run.army).sort((x, y)=> run.army[y] - run.army[x] || power(y) - power(x) || (x < y ? -1 : 1));
function answerStep(run, s){
  if(s.t === 'card'){ const best = s.o.map((id, i)=> [power(id), i]).sort((x, y)=> y[0] - x[0])[0]; return best ? {pick: best[1]} : {skip: true}; }
  if(s.t === 'boon'){ const i = s.o.map((o, k)=> [run.army[o.card] || 0, k]).sort((x, y)=> y[0] - x[0])[0][1]; return {pick: i}; }
  if(s.t === 'relic') return {pick: 0};
  if(s.t === 'shape'){ const order = ['prime', 'twin', 'trim', 'lean'], k = order.find(x=> s.o.includes(x)), i = s.o.indexOf(k);
    const card = k === 'trim' ? weakest(run) : k === 'prime' ? mostCopied(run).find(id=> run.army[id] >= 2) : mostCopied(run)[0];
    return {pick: i, card}; }
  return {skip: true};
}
function answerShop(run, p){
  const order = ['relic', 'boon', 'card', 'trim'];
  for(const t of order) for(let i = 0; i < p.stock.length; i++){ const it = p.stock[i];
    if(it.t !== t || p.sold.includes(i) || run.shells < it.price) continue;
    if(t === 'card' && R.armySize(run) >= run.floor + 6) continue; // a first-run player stops buying bodies at about 22
    return {buy: i, card: t === 'trim' ? weakest(run) : undefined}; }
  return {leave: true};
}
function answerEvent(run, p){
  const low = run.hp / run.maxHp;
  if(p.id === 'toll') return {pick: run.shells >= 30 && low < 0.6 ? 0 : 1};
  if(p.id === 'rival') return {pick: low >= 0.5 ? 0 : 1};
  if(p.id === 'spring') return {pick: low < 0.75 ? 0 : 1};
  return {pick: 1};
}

// ---- one whole run
function playRun(seed, starter){
  const run = R.newRun(seed, starter, 1), rnd = Gh.mulberry32(Gh.hashStr(seed + '|walk')), out = {seed, starter, fights: [], stops: 0, sec: SEC.start, steps: 0, bought: 0};
  for(let guard = 0; !run.over && guard < 300; guard++){
    const p = run.pending;
    if(!p){ const s = chooseStop(run, rnd); if(!R.enter(ctx, run, s.lane, 1)) throw new Error('enter failed'); out.stops++; continue; }
    if(p.k === 'fight'){
      const hp0 = run.hp, x = playFight(run);
      out.fights.push({act: run.act, row: run.row, kind: p.kind, map: x.map, cpu: x.cpu, win: x.win, end: x.end, foeLeft: x.foeLeft, rounds: x.rounds, hp0, hp1: x.win ? Math.min(run.maxHp, x.hp) : 0, deckOut: x.deckOut, dry: x.dry, stuck: x.stuck, turns: x.turns, army: R.armySize(run)});
      out.sec += x.rounds * SEC.round + (p.kind === 'elite' || p.kind === 'boss' ? SEC.opener : 0);
      R.fightDone(ctx, run, x.win, x.hp, 1); continue;
    }
    if(p.k === 'steps'){ out.steps++; out.sec += SEC.step; const c = answerStep(run, p.steps[0]); if(!R.choose(ctx, run, c, 1) && !R.choose(ctx, run, {skip: true}, 1)) throw new Error('step stuck'); continue; }
    if(p.k === 'camp'){ out.sec += SEC.camp; const ids = mostCopied(run); if(!R.choose(ctx, run, run.hp / run.maxHp < 0.7 ? {pick: 'rest'} : {pick: 'train', cards: ids.slice(0, 2)}, 1)) R.choose(ctx, run, {pick: 'rest'}, 1); continue; }
    if(p.k === 'event'){ out.sec += SEC.event; if(!R.choose(ctx, run, answerEvent(run, p), 1)) R.choose(ctx, run, {pick: 1}, 1); continue; }
    if(p.k === 'shop'){ if(!p.sold.length){ out.sec += SEC.peddler; out.shops = (out.shops || 0) + 1; out.shellsAtShop = (out.shellsAtShop || 0) + run.shells; }
      const c = answerShop(run, p); if(c.leave) R.choose(ctx, run, c, 1); else if(R.choose(ctx, run, c, 1)){ out.bought++; const t = p.stock[c.buy].t; (out.buys = out.buys || {})[t] = (out.buys[t] || 0) + 1; } else R.choose(ctx, run, {leave: true}, 1); continue; }
    // 2026-12-23 (OWNER1223-ROGUE2): an activity: the first option it can do, its cards the most copied ones it may take, else walk on
    if(p.k === 'act'){ out.sec += SEC.event; out.acts = (out.acts || 0) + 1; let done = false;
      for(let i = 0; i < p.o.length && !done; i++){ const o = p.o[i], need = R.OPT[o.id] ? R.OPT[o.id].need : 0, cards = [];
        for(let j = 0; j < need; j++){ const t = R.optTargets(ctx, run, o, j).filter(x=> !cards.includes(x)).sort((a, b)=> (run.army[b] || 0) - (run.army[a] || 0)); if(t.length) cards.push(t[0]); }
        done = R.choose(ctx, run, need === 1 ? {pick: i, card: cards[0]} : {pick: i, cards}, 1); }
      if(!done) R.choose(ctx, run, {leave: true}, 1); continue; }
    throw new Error('unknown pending ' + p.k);
  }
  return Object.assign(out, {over: run.over, bosses: run.bosses, act: run.act, hp: run.hp, shells: run.shells, army: R.armySize(run), relics: run.relics.length, boons: run.boons.length, min: +(out.sec / 60).toFixed(2)});
}

// ---- variants, jobs, workers
function withVariant(v, fn){ const keep = JSON.parse(JSON.stringify(R.EX)); Object.keys(EX0).forEach(k=> R.EX[k] = JSON.parse(JSON.stringify(EX0[k]))); Object.assign(R.EX, JSON.parse(JSON.stringify((v && v.ex) || {})));
  try{ return fn(); } finally { Object.keys(keep).forEach(k=> R.EX[k] = keep[k]); } }
const STARTERS = R.STARTERS.filter(s=> !s.unlock).map(s=> s.id);
function jobs(variants, games, seed){ const out = []; variants.forEach(v=> STARTERS.forEach(st=>{ for(let g = 0; g < games; g++) out.push({v: v.id, starter: st, seed: seed + '|' + st + '|' + g}); })); return out; }
function playJob(j, variants){ const v = variants.find(x=> x.id === j.v); return Object.assign({v: j.v}, withVariant(v, ()=> playRun(j.seed, j.starter))); }
function arg(a, k, d){ const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; }
function loadVariants(a){ const file = arg(a, '--variants', null); let vs = file ? JSON.parse(fs.readFileSync(path.resolve(ROOT, file), 'utf8')) : [{id: 'base', ex: {}}]; if(!Array.isArray(vs)) vs = vs.variants;
  const only = arg(a, '--only', ''); return only ? vs.filter(v=> only.split(',').includes(v.id)) : vs; }

async function cmdRun(a, local){
  const variants = loadVariants(a), games = +arg(a, '--games', 20), seed = arg(a, '--seed', 'rogue4'), shard = +arg(a, '--shard', 0), of = +arg(a, '--of', 1);
  const workers = Math.max(1, +arg(a, '--workers', 1)), outFile = arg(a, '--out', null);
  const mine = jobs(variants, games, seed).filter((j, i)=> i % of === shard), rows = [];
  if(workers === 1) mine.forEach(j=>{ rows.push(playJob(j, variants)); });
  else { const { fork } = require('child_process'); let next = 0;
    await Promise.all(Array.from({length: workers}, ()=> new Promise((res, rej)=>{ const w = fork(__filename, ['worker'], {stdio: ['ignore', 'inherit', 'inherit', 'ipc']});
      const feed = ()=>{ if(next >= mine.length){ w.send({done: true}); return; } w.send({job: mine[next++], variants}); };
      w.on('message', m=>{ rows.push(m); feed(); }); w.on('exit', c=> c ? rej(new Error('worker exit ' + c)) : res()); feed(); }))); }
  if(outFile) fs.writeFileSync(outFile, rows.map(r=> JSON.stringify(r)).join('\n') + (rows.length ? '\n' : ''));
  if(local) console.log(summary(rows));
  return rows;
}
if(process.argv[2] === 'worker') process.on('message', m=>{ if(m.done) process.exit(0); process.send(playJob(m.job, m.variants)); });

// ---- the summary: the spec's targets per variant
const pct = (n, d)=> d ? (100 * n / d).toFixed(0) + '%' : '-';
const med = a=>{ if(!a.length) return null; const s = a.slice().sort((x, y)=> x - y); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
const mean = a=> a.length ? a.reduce((x, y)=> x + y, 0) / a.length : null;
function summary(rows){
  const by = {}; rows.forEach(r=>{ (by[r.v] = by[r.v] || []).push(r); });
  const lines = ['variant  runs  act1   act2   clear  fights(med all/clear)  min(med all/clear)  deckout dry  stuck  | win by kind (fight elite boss rival) | boss by act'];
  Object.keys(by).forEach(v=>{ const rs = by[v], F = rs.flatMap(r=> r.fights), clears = rs.filter(r=> r.over === 'cleared');
    const kinds = ['fight', 'elite', 'boss', 'rival'].map(k=>{ const f = F.filter(x=> x.kind === k); return pct(f.filter(x=> x.win).length, f.length) + '/' + f.length; }).join(' ');
    const bossAct = [1, 2, 3].map(a=>{ const f = F.filter(x=> x.kind === 'boss' && x.act === a); return pct(f.filter(x=> x.win).length, f.length); }).join(' ');
    lines.push([v.padEnd(8), String(rs.length).padStart(4), pct(rs.filter(r=> r.bosses >= 1).length, rs.length).padStart(6), pct(rs.filter(r=> r.bosses >= 2).length, rs.length).padStart(6), pct(clears.length, rs.length).padStart(6),
      ('   ' + med(rs.map(r=> r.fights.length)) + ' / ' + (med(clears.map(r=> r.fights.length)) ?? '-')).padEnd(22), (' ' + (med(rs.map(r=> r.min)) || 0).toFixed(1) + ' / ' + (clears.length ? med(clears.map(r=> r.min)).toFixed(1) : '-')).padEnd(20),
      pct(F.filter(x=> x.deckOut).length, F.length).padStart(6), pct(F.filter(x=> x.dry).length, F.length).padStart(4), pct(F.reduce((t, x)=> t + x.stuck, 0), F.reduce((t, x)=> t + x.turns, 0)).padStart(6), ' | ' + kinds + ' | ' + bossAct].join(' '));
    STARTERS.forEach(st=>{ const s = rs.filter(r=> r.starter === st); if(s.length) lines.push('   ' + st.padEnd(10) + ' act1 ' + pct(s.filter(r=> r.bosses >= 1).length, s.length) + ', clear ' + pct(s.filter(r=> r.over === 'cleared').length, s.length) +
      ', first fight ' + pct(s.filter(r=> r.fights[0] && r.fights[0].win).length, s.length) + ', mean rounds ' + (mean(s.flatMap(r=> r.fights.map(x=> x.rounds))) || 0).toFixed(1) + ', shells left ' + (mean(s.map(r=> r.shells)) || 0).toFixed(0)); });
    const dk = F.filter(x=> x.deckOut), nd = F.filter(x=> !x.deckOut), shopRuns = rs.filter(r=> r.shops), buys = {}; rs.forEach(r=> Object.entries(r.buys || {}).forEach(([k, n])=> buys[k] = (buys[k] || 0) + n));
    lines.push('   deck ran out: ' + pct(dk.length, F.length) + ' of fights (won ' + pct(dk.filter(x=> x.win).length, dk.length) + ' of those, ' + pct(nd.filter(x=> x.win).length, nd.length) + ' of the rest; out at round ' + (med(dk.map(x=> x.deckOut)) || '-') + '); short of Lumber ' + pct(F.reduce((t, x)=> t + x.stuck, 0), F.reduce((t, x)=> t + x.turns, 0)) + ' of turns');
    lines.push('   Peddler: ' + (mean(rs.map(r=> r.shops || 0)) || 0).toFixed(2) + ' visits a run, ' + (shopRuns.length ? (mean(shopRuns.map(r=> r.shellsAtShop / r.shops)) || 0).toFixed(0) : '-') + ' Shells on arrival, buys a run ' + Object.entries(buys).map(([k, n])=> k + ' ' + (n / rs.length).toFixed(2)).join(', ') + '; Shells at the end ' + (mean(rs.map(r=> r.shells)) || 0).toFixed(0) + ' (clears ' + (clears.length ? mean(clears.map(r=> r.shells)).toFixed(0) : '-') + ')');
    const fallen = rs.filter(r=> r.over === 'fell'), where = {}; fallen.forEach(r=>{ const f = r.fights[r.fights.length - 1]; const k = 'A' + f.act + ' ' + f.kind; where[k] = (where[k] || 0) + 1; });
    lines.push('   runs end at: ' + Object.entries(where).sort((x, y)=> y[1] - x[1]).map(([k, n])=> k + ' ' + pct(n, rs.length)).join(', '));
  });
  return lines.join('\n');
}
function cmdSum(files){ const rows = files.flatMap(f=> fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l=> JSON.parse(l))); console.log(summary(rows)); }

// 2026-12-24 (EXPASYNC3, moved here from the game bundle by its review): the Expedition's whole async loop without a server. n bot runs start on the day
// (ranked unless opts.ranked === false); each round every run at its match uploads its snapshot, then meets one from the stage's pool (the others' newest,
// then bots) and fights it with fight(run, foe) -> {res, facts} (foe: a pool entry, or {boss: node} for the boss), then walks its stops (resting at the
// 10th win). Returns the runs and who met whom.
function league(cx, day, n, fight, opts){
  const runs = [], rows = [], meets = [], ranked = !(opts && opts.ranked === false);
  // 2026-12-25 (LABDOD1-SIM): opts.answer(cx, run, i) answers run i's picks (tools/rogue/policy.js), else the model's bot (R.botAnswer)
  const ans = (run, i)=> opts && opts.answer ? opts.answer(cx, run, i) : R.botAnswer(cx, run);
  // 2026-12-25 (EXLOOP1): opts.v the run version (R.LOOP_V), opts.seed(i) run i's seed
  // 2026-12-25 (EXBAL2): opts.solo: no run meets another, every foe is a stage bot, as in live play until snapshots are uploaded
  // 2026-12-24 (EXPLEAD1): opts.lead(i) gives run i that leader (as if only it were unlocked), for even leader counts
  for(let i = 0; i < n; i++){ const run = R.newRun(opts && opts.seed ? opts.seed(i) : 'league|' + day + '|' + i, null, 0, (opts && opts.v) || R.ROUND_V, day, {ranked, unlocked: opts && opts.lead ? {leaders: [opts.lead(i)]} : undefined}); while(run.pending && run.pending.k !== 'fight' && ans(run, i)); runs.push(run); }
  const walk = (run, i)=>{ for(let g = 0; g < 500 && !run.over && run.pending && run.pending.k !== 'fight'; g++) if(run.pending.k === 'end' ? !R.choose(cx, run, {pick: 'rest'}, 0) : !ans(run, i)) break; };
  for(let round = 1; round <= R.EX.RD.STOP && runs.some(r=> !r.over); round++){
    runs.forEach((run, i)=>{ if(!run.over && run.round === round){ const s = R.snapshotOf(run); if(s) rows.push({owner: 'p' + i, at: round, snap: s}); } });
    runs.forEach((run, i)=>{ if(run.over || run.round !== round || !run.pending || run.pending.kind !== 'fight') return;
      const x = R.pickFoe(run, R.poolFor(cx, run, opts && opts.solo ? [] : rows, 'p' + i)); R.setFoe(run, x); meets.push({round, me: 'p' + i, foe: x ? x.owner : null, bot: !!(x && x.bot)});
      let out = fight(run, x); if(!R.fightDone(cx, run, out.res, 0, 0, out.facts)) return; walk(run, i);
      if(run.pending && run.pending.kind === 'boss'){ out = fight(run, {boss: run.pending.foe}); R.fightDone(cx, run, out.res, 0, 0, out.facts); walk(run, i); } });
  }
  return {runs, meets};
}

if(require.main === module && process.argv[2] !== 'worker'){
  const a = process.argv.slice(2);
  if(a[0] === 'run') cmdRun(a).catch(e=>{ console.error(e); process.exit(1); });
  else if(a[0] === 'local') cmdRun(a, true).catch(e=>{ console.error(e); process.exit(1); });
  else if(a[0] === 'sum') cmdSum(a.slice(1).filter(x=> !x.startsWith('--')));
  else console.log('usage: sim.js local|run|sum (see the header)');
}
module.exports = {playRun, playFight, summary, ctx, league};
