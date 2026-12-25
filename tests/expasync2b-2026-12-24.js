// 2026-12-24 (package EXPASYNC2B; owner 12-24 16:08 and 16:17; docs/design/expedition-async-2026-12-24.md section 6): the Expedition's v 4 round track in
// bramblewood-rogue.js on the real cards (canonical/cards.json), road (arena_app.js CONQUEST_MAPS) and map lists (canonical/map-pools.json):
//   a leader of 4 (Natural Leaders, Rare to Super Rare) and 3 of 6 Commons onto its starter's 9; 3 hearts, draws free, the 10th win ends the run (Endless or rest);
//   the heal on the 3rd win (never above 3; the every-3rd switch); the CPU boss after round 5 with the day's goals; missions (2 at the start, +1 every 2 fights,
//   cap 3, replaced once met); one activity a round fixed by the day; every card at Level 10 (no levels kept); Merge +1/+1; the day's twist by date;
//   the replay; v 2 saves untouched, v 3 refused; leader mastery in the meta; fightFacts on a real engine fight. Also reads bramblewood-ghosts.js, -budget.js, -engine.js.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const H = require('./lib/harness.js');
const R = require(path.join(ROOT, 'bramblewood-rogue.js'));
const G = require(path.join(ROOT, 'bramblewood-ghosts.js'));
const B = require(path.join(ROOT, 'bramblewood-budget.js'));

let fails = 0, checks = 0;
function ok(cond, msg){ checks++; if(!cond){ fails++; console.log('FAIL ' + msg); } }
function eq(a, b, msg){ ok(JSON.stringify(a) === JSON.stringify(b), msg + ': ' + JSON.stringify(a).slice(0, 200) + ' vs ' + JSON.stringify(b).slice(0, 200)); }
const clone = x=> JSON.parse(JSON.stringify(x));
const core = r=>{ const o = clone(r); delete o.id; delete o.updatedAt; return o; }; // the clock and the run id are not game state

const defs = H.loadCardDefs();
const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
const i0 = app.indexOf('const CONQUEST_MAPS = ['), j0 = app.indexOf('\n];', i0);
const CONQUEST_MAPS = eval(app.slice(i0 + 'const CONQUEST_MAPS = '.length, j0 + 2));
const k0 = app.indexOf('function roadEnderKind('), k1 = app.indexOf('\napplyNodeEdits();', app.indexOf('function applyRoadKinds('));
eval(app.slice(k0, k1) + '\napplyRoadKinds();');
const MAPS = CONQUEST_MAPS.filter(m=> !m.sub);
const POOLS = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/map-pools.json'), 'utf8')).maps;
const poolOf = id=> [...new Set([].concat((POOLS[id] || {}).cards || [], (POOLS[id] || {}).special || []))];
const ctx = {defs, road: R.roadFrom(MAPS, poolOf)};
const V = R.ROUND_V, EX = R.EX, rank = id=> B.rankOf((defs[id] && defs[id].rarity) || 'common');
const prng = s=> G.mulberry32(G.hashStr('expasync2b:' + s));
const FACT = (o)=> Object.assign({turns: 6, alive: 2, lost: 2, kills: 3, firstKill: 2, hqLost: 8, played: 4}, o || {});
const startRun = (seed, day, li, cards)=>{ const run = R.newRun(seed, null, 1, V, day); R.choose(ctx, run, {pick: li || 0}); R.choose(ctx, run, {cards: cards || run.pending.o.slice(0, 3)}); return run; };
// settle the waiting fight, then take the stops until the next fight (or the end); pick: 'skip' passes every card
function settle(run, res, facts){ ok(R.fightDone(ctx, run, res, 0, 2, facts), 'a fight settles (' + JSON.stringify(run.pending).slice(0, 60) + ')'); }
function toFight(run){ for(let g = 0; g < 50 && !run.over && run.pending && run.pending.k !== 'fight' && run.pending.k !== 'end'; g++){ const p = run.pending;
  ok(p.k === 'steps' ? R.choose(ctx, run, {skip: true}) : p.k === 'camp' ? R.choose(ctx, run, {pick: 'rest'}) : R.choose(ctx, run, {leave: true}), 'a stop is passed (' + p.k + ')'); } }
const HEART_COSTS = ['drain', 'reagent', 'bloodPrice'];

// ---- a seeded player: every answer from its own rng; res(r, run, kind) gives a fight's result (else 65% won, 6% drawn); facts on most fights
function walk(seed, day, pr, o){
  o = o || {};
  const run = R.newRun(seed, null, 1, V, day), pick = a=> a[Math.floor(pr() * a.length)], seen = {acts: {}, fights: [], stops: [], offers: []};
  for(let g = 0; !run.over && g < 4000; g++){
    const p = run.pending, now = 10 + g;
    if(o.stopAt && o.stopAt(run)) break;
    if(!['fight', 'leader', 'start'].includes(p.k) && pr() < 0.08){ const twins = Object.keys(run.army).sort().filter(id=> run.army[id] >= 2); if(twins.length) R.choose(ctx, run, {merge: pick(twins)}, now); continue; }
    if(p.k === 'leader') ok(R.choose(ctx, run, {pick: Math.floor(pr() * p.o.length)}, now), 'a leader is picked');
    else if(p.k === 'start'){ const c = []; while(c.length < EX.START.PICK){ const x = pick(p.o); if(!c.includes(x)) c.push(x); } ok(R.choose(ctx, run, {cards: c}, now), 'the starting cards are picked'); }
    else if(p.k === 'fight'){
      ok(p.hp + R.fightMods(run).hp >= EX.RD.HP[0], 'no fight starts with the bramble at or under 0 (at least ' + EX.RD.HP[0] + ')');
      seen.fights.push({r: p.r, kind: p.kind, hp: p.hp, map: p.map, act: run.act, goals: p.goals});
      const x = pr(), res = o.res ? o.res(p.r, run, p.kind) : x < 0.65 ? true : x < 0.71 ? 'draw' : false;
      const facts = pr() < 0.85 ? FACT({alive: Math.floor(pr() * 6), lost: Math.floor(pr() * 4), kills: Math.floor(pr() * 7), firstKill: Math.floor(pr() * 4), hqLost: Math.floor(pr() * 20), turns: 3 + Math.floor(pr() * 9)}) : null;
      ok(R.fightDone(ctx, run, res, 99, now, facts), 'a fight settles');
    } else if(p.k === 'steps'){
      const s = p.steps[0]; if(s.t === 'card') seen.offers.push(s.o.slice());
      if(!R.choose(ctx, run, pr() < 0.2 ? {skip: true} : {pick: Math.floor(pr() * s.o.length)}, now)) ok(R.choose(ctx, run, {skip: true}, now), 'a step can always be skipped');
    } else if(p.k === 'camp'){
      seen.stops.push([run.round, 'camp']); seen.acts[run.round] = 'camp';
      const c0 = pick(p.o), c = pr() < 0.4 ? {pick: 'rest'} : {pick: c0.id, card: pick(R.optTargets(ctx, run, c0, 0).concat(['none']))};
      ok(R.choose(ctx, run, c, now) || R.choose(ctx, run, {pick: 'rest'}, now), 'camp');
    } else if(p.k === 'act'){
      seen.stops.push([run.round, p.a]); seen.acts[run.round] = p.a;
      const opts = p.o.filter(x=> !(o.safe && HEART_COSTS.includes(x.id))), x = opts.length && pr() < 0.85 ? pick(opts) : null, need = x && R.OPT[x.id] ? R.OPT[x.id].need : 0, cards = [];
      for(let i = 0; x && i < need; i++){ const t = R.optTargets(ctx, run, x, i).filter(y=> !cards.includes(y)); if(t.length) cards.push(pick(t)); }
      if(!x || !R.choose(ctx, run, need === 1 ? {pick: p.o.indexOf(x), card: cards[0]} : {pick: p.o.indexOf(x), cards}, now)) ok(R.choose(ctx, run, {leave: true}, now), 'an activity can always be left');
    } else if(p.k === 'shop'){
      seen.stops.push([run.round, 'shop']); seen.acts[run.round] = 'shop';
      for(let i = 0; i < 2; i++) R.choose(ctx, run, {buy: Math.floor(pr() * p.stock.length), card: pick(Object.keys(run.army).sort())}, now);
      ok(R.choose(ctx, run, {leave: true}, now), 'leave the Shop');
    } else if(p.k === 'end') ok(R.choose(ctx, run, {pick: o.endless ? 'endless' : 'rest'}, now), 'the 10th win: rest or walk on');
    else ok(false, 'unknown stop ' + p.k);
    ok(!Object.keys(run.levels).length, 'a v 4 run keeps no levels (' + p.k + ')');
  }
  return {run, seen};
}

// ---- 1. the start: the day's 4 leaders (Natural Leaders, Rare to Super Rare), 3 hearts, 2 missions; DOM-free
{
  const run = R.newRun('start', null, 5, V, 400), d = R.dayOf(400);
  ok(run.v === V && run.v === 4 && run.round === 1 && run.hearts === 3 && run.wins + run.losses + run.draws === 0 && run.log.length === 0 && run.day === 400, 'a v 4 run: round 1, 3 hearts, 0-0, day 400');
  eq(run.pending, {k: 'leader', o: d.leaders}, 'the leader pick waits, the day\'s four');
  ok(run.pending.o.length === 4 && new Set(run.pending.o).size === 4, 'four different leaders');
  Object.keys(R.LEADERS).forEach(id=>{ const c = defs[id]; ok(c && (c.effects || {}).leader && rank(id) >= 3 && rank(id) <= 5 && !R.offerable(c), id + ' is a Natural Leader, Rare to Super Rare, never a card offer');
    ok(R.STARTERS.some(s=> s.id === R.LEADERS[id]), id + ' has a starter'); });
  ok(Object.keys(R.LEADERS).length >= 5, 'at least 5 leaders, so the day\'s 4 vary');
  ok(run.missions.length === 2 && !!R.MISSIONS[run.missions[0].id].p && !R.MISSIONS[run.missions[1].id].p, 'two missions: one primary, one secondary (' + run.missions.map(m=> m.id) + ')');
  eq(R.newRun('other-seed', null, 9, V, 400).pending, run.pending, 'another run the same day: the same four leaders');
  ok(R.newRun('start', null, 1) === null && R.newRun('start', 'riverbank', 1).v === 2, 'newRun without ROUND_V still starts a v 2 map run from a starter (the app\'s, until EXPASYNC5)');
  const daily = R.newDailyRun(400, 1, V); ok(daily.v === V && daily.daily === 400 && daily.day === 400 && daily.seed === R.dailySeed(400), 'the daily starts a v 4 run on its seed and day');
  const sets = new Set(); for(let day = 300; day < 360; day++) sets.add(R.dayOf(day).leaders.join()); ok(sets.size >= 20, 'the day\'s leaders vary (' + sets.size + ' sets in 60 days)');
  ok(!R.choose(ctx, run, {cards: ['water-vole']}) && !R.fightDone(ctx, run, true, 0, 1), 'only the leader pick now');
  ['x', 4, -1, 1.5, '__proto__'].forEach(bad=> ok(!R.choose(ctx, run, {pick: bad}), 'bad leader pick ' + bad + ' refused'));
  const tampered = clone(run); tampered.pending.o = ['triumvirate', 'water-vole']; ok(!R.choose(ctx, tampered, {pick: 0}) && !R.choose(ctx, tampered, {pick: 1}), 'a tampered leader list (not a leader of the pool) is refused');
  const src = fs.readFileSync(path.join(ROOT, 'bramblewood-rogue.js'), 'utf8');
  ['document', 'localStorage', 'setTimeout', 'Math.random', 'Date.now'].forEach(w=> ok(!src.includes(w), 'bramblewood-rogue.js uses ' + w));
}

// ---- 2. the base and the starting picks: 9 Commons of the starter, then 3 of 6 Commons; 12 cards, all Common; the run's seed draws the offers
{
  R.STARTERS.forEach(s=>{ const b = R.baseOf(ctx, s.id), n = Object.values(b).reduce((a, x)=> a + x, 0);
    ok(n === EX.START.BASE && Object.keys(b).every(id=> defs[id].rarity === 'common' && b[id] <= s.deck[id]), s.id + ': a base of 9 Commons from its own list (' + JSON.stringify(b) + ')'); });
  const run = R.newRun('base', null, 1, V, 401), lead = run.pending.o[1];
  ok(R.choose(ctx, run, {pick: 1}, 2) && run.leader === lead && run.starter === R.LEADERS[lead], 'the leader taken, its starter with it');
  eq(run.army, R.LEADER_BASE[lead] || R.baseOf(ctx, R.LEADERS[lead]), 'the army is the leader\'s base (EXPLEAD1: its own, else its starter\'s)'); ok(!Object.keys(run.army).includes(lead), 'the leader sits beside the 12');
  eq([run.hp, run.maxHp], [EX.HP + (R.LEADER_HP[lead] || 0), EX.HP + (R.LEADER_HP[lead] || 0)], 'the run\'s Health is EX.HP plus the leader\'s (EXPLEAD1)');
  // EXPLEAD1 (2026-12-24): a leader's own base is 9 Commons the Expedition offers (never a locked bundle card, never over a cap); its Health a whole number
  const locked = new Set(require(path.join(ROOT, 'bramblewood-exprogress.js')).lockedCards(require(path.join(ROOT, 'bramblewood-exprogress.js')).newProgress()));
  Object.keys(R.LEADER_BASE).forEach(id=>{ const b = R.LEADER_BASE[id], n = Object.values(b).reduce((a, x)=> a + x, 0);
    ok(R.LEADERS[id] && n === EX.START.BASE && Object.keys(b).every(c=> defs[c] && defs[c].rarity === 'common' && R.offerable(defs[c]) && !locked.has(c) && b[c] >= 1 && b[c] <= G.capOf(defs[c])), id + ': its own base is 9 open Commons (' + JSON.stringify(b) + ')'); });
  ok(Object.keys(R.LEADER_HP).every(id=> R.LEADERS[id] && Number.isInteger(R.LEADER_HP[id]) && Math.abs(R.LEADER_HP[id]) <= 20), 'leader Health offsets are whole numbers within 20');
  const o = run.pending.o; ok(run.pending.k === 'start' && o.length === EX.START.OFFER && new Set(o).size === o.length, 'six different starting cards offered');
  ok(o.every(id=> defs[id].rarity === 'common' && R.offerable(defs[id])), 'every starting offer is a Common (' + o + ')');
  const deck = R.starterArmy(run.starter); ok(o.filter(id=> deck[id]).length >= 1, 'some offers are the starter\'s own copies');
  const bad = [[], [o[0], o[1]], [o[0], o[1], o[2], o[3]], [o[0], o[0], o[1]], [o[0], o[1], 'kitsune'], [o[0], o[1], 'water-vole-x']];
  bad.forEach(c=> ok(!R.choose(ctx, run, {cards: c}), 'bad start ' + JSON.stringify(c) + ' refused'));
  ok(R.choose(ctx, run, {cards: [o[5], o[0], o[3]]}, 3), 'three of the six taken');
  ok(R.armySize(run) === 12 && Object.keys(run.army).every(id=> defs[id].rarity === 'common'), 'a 12-card army, all Commons');
  ok(run.floor === 12 && !Object.keys(run.levels).length, 'the floor is 12; no levels (every card plays at Level 10)');
  eq(run.pending, {k: 'fight', r: 1, kind: 'fight', seed: run.pending.seed, hp: 15, map: 6, foe: null}, 'round 1\'s fight waits: brambles at 15, the CPU at Map 6');
  eq(run.log, [{pick: 1}, {cards: [o[5], o[0], o[3]]}], 'the log holds both picks');
  let differ = 0; const s0 = (seed)=>{ const r = R.newRun(seed, null, 1, V, 401); R.choose(ctx, r, {pick: 0}); return r.pending.o.join(); };
  for(let s = 0; s < 40; s++) if(s0('x' + s) !== s0('y' + s)) differ++;
  ok(differ >= 30, 'the same day, other seeds: other starting cards (' + differ + '/40)');
  ok(s0('same') === s0('same'), 'the same seed and day: the same starting cards');
}

// ---- 3. hearts: a loss costs one, a draw nothing and is no win, 0 hearts ends the run
{
  const run = startRun('hearts', 402);
  settle(run, 'draw', FACT()); ok(run.hearts === 3 && run.draws === 1 && run.wins === 0, 'a draw: no heart lost, no win');
  toFight(run); settle(run, false, FACT()); ok(run.hearts === 2 && run.losses === 1, 'a loss costs one heart');
  toFight(run); settle(run, false); ok(run.hearts === 1, 'a second loss (no facts): one heart left');
  toFight(run); settle(run, 'draw'); ok(run.hearts === 1 && !run.over, 'another draw costs nothing');
  toFight(run); settle(run, false, FACT()); ok(run.hearts === 0 && run.over === 'fell' && !run.pending && run.losses === 3, 'the third loss: no hearts, the run is over');
  ok(!R.fightDone(ctx, run, true, 0) && !R.choose(ctx, run, {pick: 0}) && !R.abandon(run), 'a fallen run takes nothing more');
  const m = R.newMeta(); R.finishRun(m, run, 700); ok(m.n.clears === 0 && !m.pick, 'a fallen run is no clear');
  ok(R.score(run) === 0 + 100 * 0 + 200 * run.mdone, 'its score: wins, goals, missions, hearts (' + R.score(run) + ')');
  ok(run.log.filter(e=> typeof e === 'string' || e.fight).length === 5 && run.log.some(e=> e === 'l') && run.log.some(e=> e.fight === 'd'), 'fights are logged, with their facts when given');
}

// ---- 4. the heal: one heart on the 3rd match win, once, never above 3; the every-3rd switch
{
  const seq = (res, every)=>{ const keep = EX.HEAL_EVERY; EX.HEAL_EVERY = every || 0; const run = startRun('heal', 403), out = [];
    try{ res.forEach(x=>{ if(run.over) return; settle(run, x, FACT({turns: 9})); out.push(run.hearts); toFight(run);
      if(run.pending && run.pending.kind === 'boss'){ settle(run, true, FACT()); toFight(run); } }); } finally { EX.HEAL_EVERY = keep; } return {run, out}; }; // the boss is answered aside
  const a = seq([false, true, true, true]); eq(a.out, [2, 2, 2, 3], 'a loss, then the 3rd win heals one');
  const b = seq([true, true, true, false]); eq(b.out, [3, 3, 3, 2], 'three wins at full hearts heal nothing (never above 3)');
  const c = seq([false, false, true, true, true, true, true, false, true]); eq(c.out, [2, 1, 1, 1, 2, 2, 2, 1, 1], 'once: the 6th win does not heal');
  const d = seq([false, false, true, true, true, true, true, false, true], 3); eq(d.out, [2, 1, 1, 1, 2, 2, 2, 1, 2], 'HEAL_EVERY 3: every 3rd win heals');
  ok(EX.HEAL_AT === 3 && EX.HEAL_EVERY === 0 && EX.HEARTS === 3, 'the default: 3 hearts, the 3rd win heals once');
  ok(c.run.boss && c.run.wins === 6, 'the boss came and went without counting as a match win (' + c.run.wins + ' wins)');
}

// ---- 5. the boss after round 5: the day's road boss and goals; goals pay artefact picks, a win a boon; no heart lost; once a run
{
  const day = 404, d = R.dayOf(day), five = startRun('boss', day);
  for(let r = 1; r <= 5; r++){ settle(five, true, FACT()); if(r < 5) toFight(five); }
  ok(five.pending.k === 'steps' && five.pending.next.k === 'fight' && five.pending.next.kind === 'boss', 'round 5\'s picks lead to the boss');
  toFight(five); const p = five.pending, foe = R.bossFor(ctx, day);
  ok(p.kind === 'boss' && p.r === 5 && five.round === 5, 'the boss waits between rounds 5 and 6');
  eq(p.goals, d.goals, 'the boss\'s goals are the day\'s'); ok(p.goals.length === EX.BOSS.GOALS && p.goals.every(g=> R.GOALS[g]), 'three goals from the list');
  ok(foe && p.foe && p.foe.node === foe.node && p.foe.map >= EX.BOSS.MAPS[0] && p.foe.map <= EX.BOSS.MAPS[1] && ctx.road[p.foe.map].nodes.boss.includes(p.foe.node), 'the day\'s road boss on Maps ' + EX.BOSS.MAPS.join('-') + ' (' + JSON.stringify(p.foe) + ')'); // EXPASYNC4-SIM (EXA-23): the range is EX's
  const bosses = new Set(); for(let x = 0; x < 80; x++) bosses.add(R.bossFor(ctx, x).node); ok(bosses.size >= 3, 'the boss changes with the day (' + [...bosses] + ')');
  eq(R.newRun('other', null, 1, V, day) && R.bossFor(ctx, day), foe, 'every run that day meets the same boss');
  const all = Object.assign({won: 1}, FACT({alive: 5, lost: 0, kills: 6, firstKill: 1, hqLost: 3, turns: 8})), none = FACT({alive: 0, lost: 6, kills: 0, firstKill: 0, hqLost: 30, turns: 2});
  const meetAll = {}; d.goals.forEach(g=>{ const G = R.GOALS[g]; if(G.min != null) meetAll[G.k] = Math.max(meetAll[G.k] || 0, G.min); });
  const hit = FACT(Object.assign({alive: 5, lost: 0, kills: 6, firstKill: 1, hqLost: 3, turns: 8}, {}));
  const won = clone(five), lost = clone(five), bare = clone(five), heart = clone(five), h0 = five.hearts, w0 = five.wins;
  settle(won, true, hit); const met = won.boss.met;
  ok(met.length === d.goals.filter(g=> { const G = R.GOALS[g]; return (!G.win || true) && hit[G.k] >= (G.min == null ? -1 : G.min) && hit[G.k] <= (G.max == null ? 1e9 : G.max); }).length, 'the goals met are read from the fight\'s facts (' + met + ')');
  const st = won.pending.steps.map(s=> s.t); eq(st.filter(t=> t === 'relic').length >= met.length && st.includes('boon'), true, 'a won boss: an artefact pick a goal met, and a boon (' + st + ')');
  const rel = [].concat(...won.pending.steps.filter(s=> s.t === 'relic').map(s=> s.o)); ok(new Set(rel).size === rel.length, 'no artefact offered twice in one set of picks');
  ok(won.wins === w0 && won.hearts === h0 && won.boss.won === true && won.bosses === 1, 'the boss is no match win and costs no heart');
  settle(lost, false, none); ok(lost.hearts === h0 && lost.losses === five.losses && !lost.boss.won && (lost.pending.steps || []).every(s=> s.t !== 'boon'), 'a lost boss costs no heart (EX.BOSS.COUNTS false), pays no boon');
  settle(bare, true); eq(bare.boss.met, [], 'a boss fight without facts meets no goal');
  const keep = EX.BOSS.COUNTS, cw = clone(five); try{ EX.BOSS.COUNTS = true; settle(heart, false, none); ok(heart.hearts === h0 - 1 && heart.losses === five.losses + 1, 'COUNTS true: a lost boss costs a heart like a match');
    settle(cw, true, hit); ok(cw.wins === w0 + 1 && cw.boss.met.length === met.length, 'COUNTS true: a won boss counts toward the 10; its goals pay the same'); } finally { EX.BOSS.COUNTS = keep; }
  ok(EX.BOSS.COUNTS === false, 'the default: the boss is goals only (decided 12-25, EXA-BOSS)');
  // 2026-12-25 (EXRULES1): with COUNTS true a record may hold r wins at round r past the boss; the bot fill makes one (it gave none, so a ranked pool came up empty)
  { const keep2 = EX.BOSS.COUNTS; try{ EX.BOSS.COUNTS = true; const cx = {defs, road: ctx.road}, s7 = R.botSnap(cx, 433, 7, 7, 0), s6 = R.botSnap(cx, 433, 7, 6, 1);
      ok(!!s7 && s7.wins === 7 && s7.round === 7 && !!s6 && s6.wins === 6, 'COUNTS true: bots with 7 wins and 6 wins at round 7 (' + (s7 && s7.wins) + ', ' + (s6 && s6.wins) + ')');
      ok(!R.botSnap(cx, 433, 4, 4, 0), 'COUNTS true: before the boss, still at most r - 1 wins'); } finally { EX.BOSS.COUNTS = keep2; } }
  ok(!R.botSnap({defs, road: ctx.road}, 433, 7, 7, 0), 'goals only: no record of 7 wins at round 7');
  ok(won.pending.next.k === 'open' && won.pending.next.a === R.activityFor(day, 5), 'after the boss: round 5\'s activity');
  toFight(won); ok(won.pending.k === 'fight' && won.pending.kind === 'fight' && won.round === 6, 'then round 6');
  for(let r = 6; r <= 11 && !won.over && won.pending.k === 'fight'; r++){ settle(won, true, FACT()); ok(won.pending.k === 'end' || !(won.pending.next && won.pending.next.kind === 'boss'), 'no second boss (round ' + r + ')'); if(won.pending.k !== 'end') toFight(won); }
}

// ---- 6. missions: 2 at the start, +1 every 2 fights, at most 3; a met one leaves and pays; a refresh brings a primary when none is held
{
  const run = startRun('missions', 405);
  const counts = []; for(let i = 0; i < 6; i++){ settle(run, 'draw'); counts.push(run.missions.length); toFight(run); }
  eq(counts, [2, 3, 3, 3, 3, 3], 'no mission met: 2, then 3 after fight 2, never 4');
  const NONE = FACT({lost: 2, alive: 0, turns: 12, firstKill: 0, hqLost: 30, kills: 0, played: 0}); // meets no one-fight mission
  const m = startRun('missions2', 405); m.missions = [{id: 'flawless', got: 0}, {id: 'wins3', got: 0}];
  const s0 = m.shells; settle(m, true, FACT({lost: 0}));
  ok(m.mdone === 1 && m.missions.map(x=> x.id).join() === 'wins3' && m.owed === 1 && m.shells - s0 === EX.RD.SHELLS + 1 + EX.MISSION.SHELLS, 'a secondary met leaves at once, pays 30 Shells, its slot owed');
  ok(m.missions[0].got === 1, 'a tally counts the win');
  toFight(m); ok(m.missions.length === 2 && m.owed === 0 && !R.MISSIONS[m.missions[1].id].p, 'replaced as the next fight starts (a secondary: a primary is held)');
  settle(m, true, NONE); ok(m.missions.length === 3, 'fight 2: the top-up fills the empty slot (3)');
  toFight(m); settle(m, true, NONE); ok(m.mdone === 2 && !m.missions.some(x=> x.id === 'wins3') && m.missions.length === 2 && m.owed === 1, 'the primary (win 3) met on the third win; its slot owed');
  ok(m.pending.steps.some(s=> s.t === 'relic'), 'a primary pays an artefact pick');
  toFight(m); ok(m.missions.length === 3 && m.missions.some(x=> R.MISSIONS[x.id].p), 'replaced as the next fight starts by a primary (none was held) (' + m.missions.map(x=> x.id) + ')');
  settle(m, 'draw', NONE); ok(m.missions.length + m.owed === 3, 'fight 4: full (held + owed), the top-up adds nothing (' + m.missions.length + ' + ' + m.owed + ')');
  const full = startRun('missions5', 405); full.missions = [{id: 'flawless', got: 0}, {id: 'wins3', got: 2}]; settle(full, 'draw', NONE); toFight(full); settle(full, true, NONE);
  ok(full.missions.length === 2 && full.owed === 1, 'fight 2 meets a mission: the top-up leaves its owed slot alone (' + full.missions.map(x=> x.id) + ')');
  toFight(full); ok(full.missions.length === 3 && full.owed === 0, 'and the next fight fills it: never more than 3');
  const nf = startRun('missions3', 405); nf.missions = [{id: 'flawless', got: 0}, {id: 'kills12', got: 0}]; settle(nf, true);
  ok(nf.missions.length === 2 && nf.mdone === 0, 'a fight without facts meets no one-fight mission');
  const st = startRun('missions4', 405); st.missions = [{id: 'hoard', got: 0}, {id: 'arts4', got: 0}]; st.shells = 95; settle(st, false, FACT());
  ok(st.missions.length === 1 && st.missions[0].id === 'arts4', 'a state mission (hold 100 Shells) is met at the fight\'s end');
  ok(Object.keys(R.MISSIONS).filter(id=> R.MISSIONS[id].p).length >= 4 && Object.keys(R.MISSIONS).filter(id=> !R.MISSIONS[id].p).length >= 4, 'a pool of primaries and secondaries');
}

// ---- 7. one activity a round, fixed by the day (not the run); the six kinds by weight; the Temple once in 5 rounds; nothing that raises levels
{
  const a = walk('acts-a', 406, prng(1), {safe: true, res: ()=> true, endless: true, stopAt: r=> r.round === 14}), b = walk('acts-b', 406, prng(2), {safe: true, res: r=> r !== 4 && r !== 9, endless: true, stopAt: r=> r.round === 14});
  const rounds = Object.keys(a.seen.acts).filter(r=> b.seen.acts[r]);
  ok(rounds.length >= 12, 'both walks met activities (' + rounds.length + ' rounds)');
  rounds.forEach(r=>{ eq(a.seen.acts[r], b.seen.acts[r], 'round ' + r + ': the same activity for both runs'); eq(a.seen.acts[r], R.activityFor(406, +r), 'round ' + r + ': activityFor(day, r)'); });
  ok(a.seen.stops.length === 13 && a.seen.stops.map(s=> s[0]).join() === '1,2,3,4,5,6,7,8,9,10,11,12,13', 'one activity after every round (' + a.seen.stops.map(s=> s[0]) + ')');
  // 2026-12-25 (LABDOD1-SIM, EXA-40): the bag (EX.RD.BAG): never the same twice in a row, all six by round 7; the weights below are checked with it off
  for(let day = 0; day < 300; day++){ const s = Array.from({length: 20}, (_, k)=> R.activityFor(day, k + 1));
    ok(s.every((k, i)=> !i || k !== s[i - 1]), 'day ' + day + ': never the same activity twice in a row (' + s.join(' ') + ')');
    ok(Object.keys(EX.RD.ACTS).every(k=> s.slice(0, 7).includes(k)), 'day ' + day + ': all six by round 7'); }
  const BAG = EX.RD.BAG; EX.RD.BAG = false;
  const count = {}, feat = {}; let differ = 0;
  for(let day = 0; day < 300; day++){ const f = R.dayOf(day).feature; feat[f] = (feat[f] || 0) + 1;
    for(let blk = 0; blk < 4; blk++){ let t = 0; for(let r = blk * 5 + 1; r <= blk * 5 + 5; r++){ const k = R.activityFor(day, r); count[k] = (count[k] || 0) + 1; if(k === 'temple') t++;
      ok(Object.prototype.hasOwnProperty.call(EX.RD.ACTS, k), 'a known activity (' + k + ')'); } ok(t <= 1, 'day ' + day + ' rounds ' + (blk * 5 + 1) + '-' + (blk * 5 + 5) + ': the Temple ' + t + ' times'); }
    if([1, 2, 3, 4, 5, 6].map(r=> R.activityFor(day, r)).join() !== [1, 2, 3, 4, 5, 6].map(r=> R.activityFor(day + 300, r)).join()) differ++; }
  ok(differ >= 280, 'other days, other activities (' + differ + '/300)');
  ok(Object.keys(EX.RD.ACTS).every(k=> count[k] > 0 && feat[k] > 0) && count.shop > count.temple && count.camp > count.temple, 'all six kinds come, by weight (' + JSON.stringify(count) + ')');
  EX.RD.BAG = BAG;
  let lv = 0, la = 0;
  for(let s = 0; s < 40; s++) walk('nolevel' + s, 410 + s, prng('nl' + s), {safe: true, endless: true, stopAt: r=> r.round === 12}); // the walker checks no level is kept, step by step
  for(let s = 0; s < 200; s++){ const run = startRun('lv' + s, 420 + (s % 30)); ['lab', 'forge', 'altar', 'camp'].forEach(k=> R.actOffers(ctx, run, k).forEach(o=>{ if(R.NO_LEVEL.includes(o.id)) lv++; }));
    R.artOffers(run, 5, 'boss', 'lv').forEach(id=>{ if(R.LEVEL_ONLY.has(id)) la++; }); }
  ok(lv === 0, 'no Train, Catalyst, Anneal or Tithe offered in a v 4 run (' + lv + ')');
  // 2026-12-25 (EXRULES1, EXA-CAMP): the v 4 Campfire varies (Rest and 2 of Cook, Kindle, Drill, Tales; it was always Cook + Kindle)
  { const pairs = new Set(); for(let s = 0; s < 50; s++) pairs.add(R.actOffers(ctx, startRun('camp' + s, 430 + (s % 20)), 'camp').map(o=> o.id).sort().join('+'));
    ok(pairs.size >= 3, 'v 4 Campfires vary across seeds: ' + pairs.size + ' different pairs in 50 (' + [...pairs].sort().join(', ') + ')'); } ok(la === 0 && R.LEVEL_ONLY.size >= 4, 'no level-only artefact offered (' + la + '; ' + [...R.LEVEL_ONLY] + ')');
  const v2 = R.newRun('lv', 'riverbank', 1); let v2lv = 0; for(let s = 0; s < 50; s++){ v2.seed = 'lv' + s; ['lab', 'forge', 'altar'].forEach(k=> R.actOffers(ctx, v2, k).forEach(o=>{ if(R.NO_LEVEL.includes(o.id)) v2lv++; })); }
  ok(v2lv > 0, 'a v 2 run still meets them (' + v2lv + ')');
}

// ---- 8. Level 10: no levels, Merge gives +1/+1 (up to 3 a card), logged; a v 4 bramble's Health from the run's Health
{
  const run = startRun('merge', 407), twin = Object.keys(run.army).sort().find(id=> run.army[id] >= 2);
  settle(run, true, FACT()); ok(!R.choose(ctx, run, {merge: twin}), 'no merge at the floor (12 cards)');
  const extra = Object.keys(run.army).sort().find(id=> id !== twin); run.army[extra]++; const log0 = run.log.length, p0 = JSON.stringify(run.pending);
  ok(R.choose(ctx, run, {merge: twin}, 3) && run.army[twin] === 1 && run.patches[twin].atk === 1 && run.patches[twin].hp === 1 && run.patches[twin].merged === 1 && R.armySize(run) === 12, 'a merge: one copy fewer, +1/+1');
  ok(JSON.stringify(run.pending) === p0 && !Object.keys(run.levels).length, 'the stop stays open; still no levels'); eq(run.log.slice(log0), [{merge: twin}], 'the merge is logged');
  run.army[twin] = 5; run.army[extra] += 4; ok(R.choose(ctx, run, {merge: twin}) && R.choose(ctx, run, {merge: twin}) && !R.choose(ctx, run, {merge: twin}) && run.patches[twin].merged === EX.RD.MERGE_MAX, 'at most ' + EX.RD.MERGE_MAX + ' merges a card');
  ok(!R.choose(ctx, run, {merge: Object.keys(run.army).sort().find(id=> run.army[id] === 1)}), 'no merge of a single copy');
  const rest = clone(run); rest.pending = {k: 'camp', o: R.actOffers(ctx, rest, 'camp')}; ok(R.choose(ctx, rest, {pick: 'rest'}) && rest.rest === EX.RD.REST && R.fightMods(rest).hp === EX.RD.REST + rest.hp - EX.HP, 'a Campfire Rest: the next fight\'s bramble +10 Health');
  ok(rest.hearts === run.hearts, 'Rest returns no heart'); settle(rest, true, FACT()); ok(rest.rest === 0, 'the Rest lasts one fight');
  run.hp = run.maxHp = EX.HP; // EXPLEAD1: the leader's own Health (LEADER_HP) aside
  ok(R.fightMods(run).hp === 0, 'a fresh run adds no bramble Health'); run.maxHp += 6; run.hp += 6; ok(R.fightMods(run).hp === 6, 'Health gains add to the fight bramble (EXA-18)');
  run.hp -= 10; ok(R.fightMods(run).hp === -1 && run.round === 1, 'costs lower it until healed, never under 14 at the start (round 1: 15 - 1)');
  const drained = startRun('drain', 409); drained.hp -= 2 * EX.ACT.drain; for(let r = 1; r < 3; r++){ settle(drained, true, FACT()); toFight(drained); }
  ok(drained.round === 3 && drained.pending.hp + R.fightMods(drained).hp === EX.RD.HP[0], 'two Drains: round 3\'s bramble starts at 14, not -7 (' + (drained.pending.hp + R.fightMods(drained).hp) + ')'); ok(!('hp' in R.fightMods(R.newRun('m', 'riverbank', 1))), 'a v 2 run: no such add-on');
}

// ---- 9. the day's twist by date: one a day, the same for every run that day, in the run's effects
{
  const seen = new Set(); for(let day = 0; day < 200; day++){ const t = R.dayOf(day).twist; seen.add(t); ok(Object.prototype.hasOwnProperty.call(R.TWISTS, t), 'a known twist'); }
  ok(seen.size === Object.keys(R.TWISTS).length, 'every twist comes up (' + seen.size + ')');
  const days = d=>{ for(let day = 0; day < 400; day++) if(R.dayOf(day).twist === d) return day; return null; };
  const sun = days('sunlit'), run = R.newRun('tw', null, 1, V, sun), other = R.newRun('tw2', null, 1, V, sun);
  ok(run.twist === 'sunlit' && other.twist === 'sunlit', 'every run that day has the day\'s twist');
  ok(R.fxList(run).some(f=> f.phase === 'day') && R.fieldRules({}, run).phase === 'day', 'a Sunlit day: every fight by day');
  const bounty = R.newRun('tw', null, 1, V, days('bounty')); ok(R.fxSum(bounty, 'winShells') === 8, 'a Bounty day: +8 Shells a win');
  const plenty = startRun('tw', days('plenty')); settle(plenty, true, FACT()); ok(plenty.pending.steps[0].o.length === EX.PICKS + 1, 'a Plenty day: one more card in every pick');
  ok(!('twist' in R.newRun('tw', 'riverbank', 1)) && R.fxList(R.newRun('tw', 'riverbank', 1)).length === 0, 'a v 2 run has no twist');
}

// ---- 10. a run to the 10th win: rest or Endless; the clear, the unlocks, the score, the leader's mastery
{
  const win = walk('ten', 408, prng(10), {safe: true, res: (r, run, k)=> k === 'boss' ? false : ![2, 7].includes(r), stopAt: r=> r.pending && r.pending.k === 'end'});
  const run = win.run; ok(run.pending.k === 'end' && run.wins === 10 && run.losses === 2 && run.round === 12 && !run.over, 'the 10th win (round 12, 10-2): rest or walk on');
  ok(!R.choose(ctx, run, {pick: 'x'}) && !R.choose(ctx, run, {pick: 0}), 'only rest or endless');
  const rest = clone(run); ok(R.choose(ctx, rest, {pick: 'rest'}, 9) && rest.over === 'cleared' && !rest.pending, 'Rest here: the run is cleared');
  const meta = R.newMeta(); ok(R.finishRun(meta, rest, 700) && meta.n.clears === 1 && meta.pick && meta.pick.o.length === 3, 'a cleared run counts a clear and the week\'s pick');
  eq(meta.unlocks, ['act1', 'act2', 'clear'], 'the boss, 5 wins and 10 wins unlock act1, act2, clear');
  ok(R.score(rest) === 1000 * 10 + 300 * rest.boss.met.length + 200 * rest.mdone + 100 * rest.hearts, 'the score: 1,000 a win, 300 a goal, 200 a mission, 100 a heart (' + R.score(rest) + ')');
  eq(meta.leaders, {[rest.leader]: {runs: 1, medals: 1}}, 'the leader\'s record: a run and a medal');
  const ms = R.mastery(meta, rest.leader); ok(ms.rarity === 'uncommon' && ms.pts === 4, 'mastery: 1 run + 3 a medal = 4, Uncommon (' + JSON.stringify(ms) + ')');
  eq(R.mastery(R.newMeta(), 'wandering-traveller').rarity, 'common', 'an untried leader shows Common');
  eq(R.mastery({leaders: {'wandering-traveller': {runs: 10, medals: 10}}}, 'wandering-traveller').rarity, 'unique', '10 runs won: Unique, a mastered leader');
  ok(defs['wandering-traveller'].rarity === 'rare', 'the card\'s own rarity is untouched');
  const endless = clone(run); ok(R.choose(ctx, endless, {pick: 'endless'}, 9) && (endless.pending.k === 'steps' || endless.pending.k === 'act' || endless.pending.k === 'shop' || endless.pending.k === 'camp'), 'Endless: the round\'s picks and activity');
  toFight(endless); ok(endless.pending.k === 'fight' && endless.round === 13 && !endless.over, 'Endless: round 13');
  settle(endless, true, FACT()); ok(endless.pending.k !== 'end', 'the 11th win asks nothing'); toFight(endless);
  const quit = clone(endless); ok(R.abandon(quit, 9) && quit.over === 'cleared', 'leaving Endless keeps the clear');
  for(let i = 0; i < 3 && !endless.over; i++){ settle(endless, false, FACT()); toFight(endless); }
  ok(endless.over === 'cleared' && endless.hearts === 0, 'a fall in Endless keeps the clear');
}

// ---- 10b. 2026-12-24 (TESTFIX1224): a leader id from a save never writes onto a shared object
for(const bad of ['__proto__', 'constructor', 'Bad Id']){
  const run = R.newRun('bad', null, 1, R.ROUND_V, 430), meta = R.newMeta(); run.leader = bad; run.over = 'cleared'; R.finishRun(meta, run, 700);
  ok(!('runs' in Object.prototype) && !('runs' in Object) && !('medals' in Object), bad + ': no shared object written');
  eq(Object.keys(meta.leaders), bad === 'constructor' ? [bad] : [], bad + ': only a well-formed id gets a record, its own');
}

// ---- 11. the replay: (seed, day, log) rebuilds the run, part-way or whole; a forged entry is refused
{
  let n = 0; const runs = [];
  for(let s = 0; s < 60; s++){
    const day = 430 + (s % 7), cut = s % 4 === 0 ? 3 + s % 9 : null;
    const {run} = walk('log' + s, day, prng('log' + s), {endless: s % 2 === 0, safe: s % 3 === 0, stopAt: cut ? r=> r.round === cut : r=> r.round === 16});
    runs.push({s, day, run});
    const back = R.replay(ctx, 'log' + s, day, run.log);
    if(back && JSON.stringify(core(back)) === JSON.stringify(core(run))) n++; else eq(core(back), core(run), 'log' + s + ': the replay rebuilds the run');
  }
  ok(n === 60, 'the replay rebuilt ' + n + '/60 runs (whole, part-way, fallen, Endless)');
  ok(runs.some(x=> x.run.over === 'fell') && runs.some(x=> x.run.wins >= 10) && runs.some(x=> x.run.boss), 'the walks include falls, wins and bosses');
  const {run, day} = runs.find(x=> x.run.boss && x.run.log.length > 20), log = run.log, seed = run.seed;
  ok(R.replay(ctx, seed, day + 1, log) === null || JSON.stringify(core(R.replay(ctx, seed, day + 1, log))) !== JSON.stringify(core(run)), 'another day does not give this run');
  const forge = fn=>{ const l = clone(log); fn(l); return R.replay(ctx, seed, day, l); };
  ok(forge(l=> l[0] = {pick: 9}) === null, 'a leader the day never offered is refused');
  ok(forge(l=> l[1] = {cards: ['water-vole', 'water-vole', 'water-vole']}) === null, 'starting cards never offered are refused');
  const firstPick = log.findIndex((e, i)=> i > 1 && e && typeof e === 'object' && Number.isInteger(e.pick));
  ok(forge(l=> l[firstPick].pick = 7) === null, 'a pick the model never offered is refused');
  ok(forge(l=> l.splice(2, 0, {merge: Object.keys(run.army)[0]})) === null, 'a merge before the first fight is refused');
  ok(forge(l=> l.splice(3, 0, 'w')) === null, 'a fight result where no fight waits is refused');
  ok(forge(l=> l[2] = 'x') === null && forge(l=> l[2] = 5) === null && forge(l=> l[2] = {fight: 'q'}) === null, 'an unknown entry is refused');
  const fi = log.findIndex(e=> isObjE(e) && e.fight); function isObjE(e){ return e && typeof e === 'object' && !Array.isArray(e); }
  const big = R.fightFacts([], 'A', {alive: 5000, hqLost: -3}); ok(big.alive === 999 && big.hqLost === 0, 'facts are clamped to 0-999');
  const more = forge(l=> l[fi].facts.kills = 999); ok(more === null || JSON.stringify(core(more)) !== JSON.stringify(core(run)) || run.log[fi].facts.kills === 999, 'forged facts never give the same end state');
  const junk = forge(l=> l[fi].facts.junk = 'x'); ok(junk && !JSON.stringify(junk.log).includes('junk'), 'facts carry only their own keys');
  ok(R.replay(ctx, seed, day, 'not a log') === null, 'no log: null');
  eq(core(walk('twin', 440, prng(9)).run), core(walk('twin', 440, prng(9)).run), 'the same seed, day and answers give the same run');
}

// ---- 12. saves: a v 2 save loads and plays on its map; a v 4 save round-trips; a v 3 save loads as no run; the meta's leaders merge
{
  const v2 = R.newRun('old-save', 'riverbank', 1), pr = prng('old'), pick = a=> a[Math.floor(pr() * a.length)];
  for(let i = 0; i < 4 && !v2.over; i++){ const p = v2.pending; if(!p) R.enter(ctx, v2, pick(R.reachable(v2)).lane); else if(p.k === 'fight') R.fightDone(ctx, v2, true, v2.hp); else R.choose(ctx, v2, p.k === 'act' || p.k === 'shop' ? {leave: true} : p.k === 'camp' ? {pick: 'rest'} : p.k === 'event' ? {pick: 1} : {skip: true}); }
  const raw = JSON.stringify({meta: R.newMeta(), run: v2}), loaded = R.parseSave(raw).run;
  ok(loaded && loaded.v === 2 && !('log' in loaded) && !('round' in loaded) && !('hearts' in loaded), 'a v 2 save loads as a v 2 run');
  eq(R.parseSave(R.mergeSave(raw, null)).run, loaded, 'a v 2 save survives the cloud merge');
  let steps = 0;
  for(; !loaded.over && steps < 400; steps++){ const p = loaded.pending;
    if(!p){ const s = R.reachable(loaded); ok(s.length > 0, 'a map step is open'); R.enter(ctx, loaded, pick(s).lane); }
    else if(p.k === 'fight') R.fightDone(ctx, loaded, true, Math.max(1, loaded.hp - 3));
    else if(p.k === 'steps'){ if(!R.choose(ctx, loaded, {pick: 0, card: Object.keys(loaded.army).sort()[0]})) R.choose(ctx, loaded, {skip: true}); }
    else if(p.k === 'camp') R.choose(ctx, loaded, {pick: 'rest'});
    else if(p.k === 'event'){ if(!R.choose(ctx, loaded, {pick: 0})) R.choose(ctx, loaded, {pick: 1}); }
    else R.choose(ctx, loaded, {leave: true}); }
  ok(loaded.over === 'cleared' && loaded.act === 3 && loaded.bosses === 3 && loaded.path.length === 12, 'the v 2 run plays on its map to its end (' + loaded.over + ', path ' + loaded.path + ')');
  ok(!('log' in loaded) && Object.keys(loaded.levels).length > 0, 'a v 2 run keeps no log and keeps its levels');
  const v4 = walk('save4', 450, prng('s4'), {stopAt: r=> r.round === 8}).run, again = R.parseSave(JSON.stringify({meta: R.newMeta(), run: v4})).run; eq(again, v4, 'a v 4 save round-trips');
  eq(R.parseSave(R.mergeSave(JSON.stringify({meta: R.newMeta(), run: v4}), JSON.stringify({meta: R.newMeta(), run: null}))).run, v4, 'a v 4 save survives the cloud merge');
  const size = JSON.stringify({meta: R.newMeta(), run: v4}).length; ok(size < 12000, 'the save after 8 rounds is under 12 KB (' + size + ' B)');
  ['log', 'missions', 'hearts'].forEach(k=>{ const b = clone(v4); delete b[k]; ok(R.parseSave(JSON.stringify({run: b})).run === null, 'a v 4 save without ' + k + ' is refused'); });
  const b2 = clone(v4); b2.boss = 'x'; ok(R.parseSave(JSON.stringify({run: b2})).run === null, 'a v 4 save with a bad boss is refused');
  const v3 = Object.assign(clone(v4), {v: 3}); ok(R.parseSave(JSON.stringify({meta: R.newMeta(), run: v3})).run === null, 'an EXPASYNC2 v 3 save loads as no run');
  const old = JSON.parse(raw); delete old.meta.leaders; eq(R.parseSave(JSON.stringify(old)).meta.leaders, {}, 'a meta saved before has no leader records');
  const mA = R.newMeta(), mB = R.newMeta(); mA.leaders = {'wandering-mage': {runs: 4, medals: 1}, 'yeti-chieftain': {runs: 1, medals: 0}}; mB.leaders = {'wandering-mage': {runs: 2, medals: 2}};
  eq(R.parseSave(R.mergeSave(JSON.stringify({meta: mA}), JSON.stringify({meta: mB}))).meta.leaders, {'wandering-mage': {runs: 4, medals: 2}, 'yeti-chieftain': {runs: 1, medals: 0}}, 'leader records merge: each counter the larger');
  eq(R.mergeSave(JSON.stringify({meta: mA}), JSON.stringify({meta: mB})), R.mergeSave(JSON.stringify({meta: mB}), JSON.stringify({meta: mA})), 'the merge does not depend on the order');
}

// ---- 13. fightFacts on a real engine fight (the events the app records)
{
  const res = H.Engine.simulateOneMatch(defs, R.starterArmy('riverbank'), R.starterArmy('bogland'), {rnd: H.seededRng(77), recordEvents: true});
  const ev = res.events, alive = H.boardCards(res.players[1]).length, hq = res.players[1].hq;
  const f = R.fightFacts(ev, 'A', {alive, hqLost: hq.maxHp - Math.max(0, hq.hp)}), dA = ev.filter(e=> e.type === 'death' && !e.revives && e.side === 'A').length, dB = ev.filter(e=> e.type === 'death' && !e.revives && e.side === 'B').length;
  ok(f.turns === res.rounds || f.turns === res.rounds - 1 || f.turns === Math.min(res.rounds, ev.filter(e=> e.type === 'roundStart').length), 'turns: the rounds fought (' + f.turns + ' of ' + res.rounds + ')');
  ok(f.lost === dA && f.kills === dB && f.played === ev.filter(e=> e.type === 'play' && e.side === 'A').length && f.alive === alive, 'deaths, kills, plays and units alive (' + JSON.stringify(f) + ')');
  ok(f.kills === 0 ? f.firstKill === 0 : f.firstKill >= 1 && f.firstKill <= f.turns, 'the first kill\'s round');
  eq(Object.keys(f).sort(), R.FACTS.slice().sort(), 'facts carry the listed keys only');
  const g = R.fightFacts(ev, 'B', {alive: 0, hqLost: 0}); ok(g.kills === f.lost && g.lost === f.kills, 'side B sees the mirror');
}

console.log(`expasync2b-2026-12-24: ${checks - fails}/${checks} checks passed`);
if(fails) process.exit(1);
