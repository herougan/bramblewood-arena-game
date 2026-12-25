#!/usr/bin/env node
// 2026-12-25 (package EXLOOP1, owner 12-25 10:58): the Expedition's loop 5 (docs/design/exloop1-2026-12-25.md): the order of its steps over many bot runs of
// every skill, the Shop's answers, small Shells, replay and snapshots, v 4 saves untouched, the bots' determinism and that skill shows. No fights: fast.
'use strict';
const path = require('path'), ROOT = path.join(__dirname, '..');
const R = require(path.join(ROOT, 'bramblewood-rogue.js')), S = require(path.join(ROOT, 'tools/rogue/sim.js')), ctx = {defs: S.ctx.defs, road: S.ctx.road, lv10: S.ctx.lv10}, EX = R.EX, V = R.LOOP_V;
let pass = 0, fail = 0; const ok = (c, m)=>{ if(c) pass++; else { fail++; if(fail < 30) console.log('FAIL ' + m); } }, eq = (a, b, m)=> ok(JSON.stringify(a) === JSON.stringify(b), m + ': ' + JSON.stringify(a) + ' vs ' + JSON.stringify(b)), clone = o=> JSON.parse(JSON.stringify(o));
// A run walked by a bot to the first pending that `stop` takes; won: every match won, else 4 of 5 (draws in between).
function walk(seed, day, skill, stop, each){ const run = R.newRun(seed, null, 1, V, day); let g = 0;
  for(; g < 3000 && !run.over; g++){ const p = run.pending; if(stop(run, p)) return run; if(each) each(run, p);
    if(p.k === 'fight'){ const w = (run.fights * 7 + day) % 5 < 4; R.fightDone(ctx, run, w ? true : 'draw', 0, 1, R.botFacts(run, w)); } else if(!R.botAnswer(ctx, run, skill)){ ok(false, 'a bot of skill ' + skill + ' is stuck at ' + p.k); return run; } }
  return run; }
const atShop = (seed, day)=> walk(seed, day || 700, 1, (r, p)=> p.k === 'shop');

// 1. the order: a fight before every reward, a Shop after every fight, never two systems without a fight between, never one before the first fight
{ let shops = 0, systems = 0, bosses = 0; for(let skill = 0; skill < 4; skill++) for(let i = 0; i < 6; i++){ let since = 0, sysSince = 99, prevSys = null, fights = 0, last = null;
    const run = walk('order' + i, 700 + i, skill, r=> r.round > 9, (r, p)=>{ const key = p.k + '|' + r.fights;
      if(p.k === 'fight'){ fights++; if(r.fights) ok(since === 1, 'one Shop between two fights, not ' + since); since = 0; if(p.kind === 'boss'){ bosses++; eq([r.round, r.fights], [EX.BOSS.AFTER, EX.BOSS.AFTER], 'the boss after round 5\'s Shop'); } last = null; return; }
      if(p.k === 'shop' && last !== key){ if(since === 0){ shops++; since = 1; } ok(r.fights > 0, 'no Shop before the first fight'); ok(p.sys === r.sys, 'the Shop names the round\'s system'); ok(!p.path.includes(p.sys) && new Set(p.path).size === p.path.length && p.path.length >= 2, 'two ways out, neither the system just here'); }
      if((p.k === 'act' || p.k === 'camp') && last !== key){ systems++; ok(r.fights > 0 && since === 1, 'a system only from a Shop, after a fight'); ok(prevSys == null || prevSys[1] < r.fights, 'one system a fight'); const s = p.k === 'camp' ? 'camp' : p.a; ok(!prevSys || prevSys[1] < r.fights - 1 || prevSys[0] !== s, 'never the same system twice in a row'); prevSys = [s, r.fights]; ok(p.next && p.next.k === 'shop' && p.next.used, 'the Shop waits behind it'); }
      last = key; });
    ok(run.round > 9, 'the walk goes on (skill ' + skill + ')'); }
  ok(shops > 200 && systems > 100 && bosses === 24, 'walked: ' + [shops, systems, bosses]); }

// 2. the day's pairs: a function of (day, b); no pair shares a system with the one before; every system comes up
{ const seen = {}; for(let d = 700; d < 740; d++){ let prev = []; for(let b = 1; b <= 16; b++){ const p = R.systemsFor(d, b); ok(p.length === 2 && p[0] !== p[1] && !p.some(x=> prev.includes(x)) && p.every(x=> R.SYSTEMS.includes(x)), 'pairs'); prev = p; p.forEach(x=> seen[x] = (seen[x] || 0) + 1); } }
  ok(R.SYSTEMS.every(x=> seen[x] > 180 && seen[x] < 340), 'an even spread ' + JSON.stringify(seen)); ok(R.newRun('a', null, 1, V, 700).sys === R.newRun('b', null, 1, V, 700).sys, 'one route a day'); }

// 3. the Shop's answers
{ const run = atShop('shop1'), p = run.pending, v = R.shopView(ctx, run); eq(v.items.map(x=> x.t), ['card', 'card', 'card', 'relic', 'boon', 'trim'], 'the goods'); ok(v.items.every(x=> Number.isInteger(x.price) && x.price >= 1 && x.price <= 14), 'small whole prices');
  run.shells = 50; const a = clone(run);
  ok(!R.choose(ctx, a, {leave: true}, 1) && !R.choose(ctx, a, {leave: true, path: 9}, 1) && !R.choose(ctx, a, {buy: 9}, 1) && !R.choose(ctx, a, {hold: 5}, 1), 'leave needs a way; no such good; Trim is not held'); eq(a, run, 'a refused answer changes nothing');
  ok(R.choose(ctx, a, {buy: 0}, 1) && a.shells === 50 - v.items[0].price && a.army[p.stock[0].id] === (run.army[p.stock[0].id] || 0) + 1, 'a card bought'); ok(!R.choose(ctx, a, {buy: 0}, 1), 'sold once');
  ok(R.choose(ctx, a, {hold: 3}, 1) && a.pending.held === 3 && R.choose(ctx, a, {hold: 1}, 1) && a.pending.held === 1, 'one hold at a time'); const st = clone(a.pending.stock), sh = a.shells;
  ok(R.choose(ctx, a, {reroll: true}, 1) && a.shells === sh - EX.L5.REROLL, 'a reroll costs its Shell'); eq([a.pending.stock[0], a.pending.stock[1], a.pending.stock[5]], [st[0], st[1], st[5]], 'the sold, the held and Trim stay'); ok(JSON.stringify(a.pending.stock[2]) !== JSON.stringify(st[2]) || JSON.stringify(a.pending.stock[3]) !== JSON.stringify(st[3]), 'the rest is new');
  const sys = a.pending.sys; ok(R.choose(ctx, a, {enter: true}, 1) && (a.pending.a || a.pending.k) === sys, 'the system opens'); ok(!!R.shopView(ctx, a), 'the Shop can be drawn behind it');
  ok(R.botAnswer(ctx, a, 2) && a.pending.k === 'shop' && a.pending.used, 'and gives the Shop back'); ok(!R.choose(ctx, a, {enter: true}, 1), 'once a Shop'); const way = a.pending.path[1], held = a.pending.stock[1];
  ok(R.choose(ctx, a, {leave: true, path: 1}, 1) && a.pending.k === 'fight' && a.sys === way && a.round === 2, 'out by the second way'); R.fightDone(ctx, a, true, 0, 1, null); R.choose(ctx, a, {skip: true}, 1); while(a.pending.k === 'steps') R.choose(ctx, a, {skip: true}, 1);
  eq([a.pending.sys, a.pending.stock[0], a.pending.held], [way, held, 0], 'the chosen system, and the held card first in the next Shop');
  ok(R.choose(ctx, a, {hold: 0}, 1) && a.pending.held === null, 'let go'); const big = clone(a); big.army = {'water-vole': big.floor}; big.shells = 9; ok(!R.choose(ctx, big, {buy: 5, card: 'water-vole'}, 1), 'Trim keeps the army floor'); }

// 4. Shells: the income, the cash-out, artefacts in small numbers
{ const run = R.newRun('cash', null, 1, V, 703); while(run.pending.k !== 'fight') R.botAnswer(ctx, run, 1); run.twist = 'sunlit'; run.relics = []; const s0 = run.shells; R.fightDone(ctx, run, false, 0, 1, null); eq(run.shells - s0, EX.L5.INCOME[0], 'a lost fight pays the same'); eq(run.hearts, EX.HEARTS - 1, 'a loss costs a heart');
  eq(R.cashOut(run), 1, 'cash out for 1'); const s1 = run.shells, n = R.armySize(run); ok(R.choose(ctx, run, {skip: true}, 1) && run.shells === s1 + 1 && R.armySize(run) === n, 'the cash-out');
  const f = x=> R.fxOf(run, R.ARTS[x].fx); eq([f('purse').winShells, f('acorn').shells, f('pebble').skip, f('shellNecklace').off, f('royalCharter').off, f('kingsRansom').shells], [1, 2, 1, 1, 3, 20], 'artefacts in small Shells (EXBAL2: the Acorn 2 and Health)'); ok(f('shellNecklace').price === undefined && R.ARTS.purse.fx.winShells === 5, 'the shared data is untouched');
  eq(R.missionOf(run, 'hoard').n, EX.L5.HOARD, 'Hoard\'s own target'); run.relics = ['tradersScale']; const shop = R.openStop(ctx, run, 'shop'); run.pending = shop; run.shells = 30; const v = R.shopView(ctx, run).items; eq([shop.off, v[3].price], [2, Math.max(1, v[3].full - 2)], '2 Shells off'); R.choose(ctx, run, {buy: 3}, 1); eq(R.shopView(ctx, run).items[4].price, v[4].full, 'spent on the first good'); }

// 5. replay, snapshots, saves
{ for(let k = 0; k < 4; k++){ const run = walk('rep' + k, 710 + k, k, (r, p)=> r.round === 7 && p.k === 'fight'), s = clone(R.snapshotOf(run)), b = R.replay(ctx, run.seed, run.day, run.log, null, V); ok(b && JSON.stringify(R.snapshotOf(b)) === JSON.stringify(R.snapshotOf(run)), 'replayed from its log');
    ok(s.rv === R.RV && JSON.stringify(s).length < R.SNAP.MAX, 'snapshot rules ' + R.RV); ok(R.checkSnap(ctx, s) !== null, 'the snapshot checks'); [x=> x.wins++, x=> x.relics.push('kingsRansom'), x=> x.rv = 4, x=> x.log.pop()].forEach((f, i)=>{ const y = clone(s); f(y); ok(R.checkSnap(ctx, y) === null, 'a forged one is refused ' + i); });
    const back = R.parseSave(JSON.stringify({meta: R.newMeta(), run})).run; eq(back, run, 'the save round-trips'); }
  const mid = atShop('mid'); R.choose(ctx, mid, {enter: true}, 1); const m2 = R.parseSave(JSON.stringify({run: mid})).run; while(m2 && m2.pending.k !== 'shop' && R.botAnswer(ctx, m2, 3)); ok(m2 && m2.pending.k === 'shop', 'a save inside a system goes on');
  const bad = clone(mid); bad.sys = '__proto__'; ok(R.parseSave(JSON.stringify({run: bad})).run === null, 'a broken loop save loads as none'); }

// 6. a saved v 4 run (no loop): loads, keeps the old order and prices, and finishes
{ const old = R.newRun('old', null, 1, R.ROUND_V, 700); ok(!('loop' in old) && !('sys' in old), 'v 4 as it was'); let shop = false; const go = r=>{ for(let g = 0; g < 2000 && !r.over; g++){ const p = r.pending; if(p.k === 'end'){ R.choose(ctx, r, {pick: 'rest'}, 1); continue; } if(p.k === 'fight') R.fightDone(ctx, r, true, 0, 1, null); else { if(p.k === 'shop'){ shop = true; ok(p.path === undefined && p.stock.every(x=> x.price > 14 || r.twist === 'bargains'), 'the old Shop'); } R.botAnswer(ctx, r); } if(r.round === 4 && r.pending && r.pending.k === 'fight') r = R.parseSave(JSON.stringify({run: r})).run; } return r; };
  const end = go(old); eq([end.over, end.wins, shop], ['cleared', 10, true], 'finished by the old rules'); ok(R.finishRun(R.newMeta(), end, 700), 'and counted');
  const v4 = R.newRun('p4', null, 1, R.ROUND_V, 700); while(v4.pending.k !== 'fight') R.botAnswer(ctx, v4); const five = walk('p5', 700, 1, (r, p)=> p.k === 'fight'); const rows = [{owner: 'x', at: 1, snap: R.snapshotOf(five)}, {owner: 'y', at: 1, snap: R.snapshotOf(v4)}];
  eq([R.poolFor(ctx, v4, rows, 'me').some(x=> x.owner === 'x'), R.poolFor(ctx, five, rows, 'me').filter(x=> !x.bot).map(x=> x.owner)], [false, ['x']], 'each meets its own rules'); }

// 7. the bots: the same answer twice, a mixed pool, better choices with skill
{ for(let k = 0; k < 4; k++){ const a = walk('det', 720, k, r=> r.round > 5), b = walk('det', 720, k, r=> r.round > 5); eq(a.log, b.log, 'skill ' + k + ' answers the same twice'); }
  const run = walk('foe', 721, 1, (r, p)=> r.round === 6 && p.k === 'fight'), pool = R.poolFor(ctx, run, [], 'me'), foe = R.pickFoe(run, pool); eq(pool.length, EX.L5.BOTS, 'the stage\'s bots'); ok(foe && foe.snap.round === 6 && foe.snap.wins === run.wins && R.checkSnap(ctx, Object.assign({}, foe.snap)) !== null, 'a foe of the same record'); ok(R.setFoe(run, foe), 'met');
  const mean = k=>{ let t = 0; for(let i = 0; i < 10; i++){ const r = walk('w' + i, 730 + i, k, x=> x.round > 7); t += R.worth(ctx, r) / 10; } return t; }, w = [0, 1, 2, 3].map(mean); ok(w[3] > w[1] && w[2] > w[1] && w[2] > w[0], 'the armies grow with skill ' + w.map(x=> x.toFixed(2))); }
console.log((fail ? 'FAILED ' : 'ok ') + 'exloop1: ' + pass + ' checks passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
