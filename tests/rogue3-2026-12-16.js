// 2026-12-16 (package ROGUE3 = ROGUE2 stage 2): the Expedition's run model (bramblewood-rogue.js) on the real cards (canonical/cards.json),
// the real road (arena_app.js CONQUEST_MAPS) and map lists (canonical/map-pools.json): legal starters, the same seed giving the same map,
// offers and fights, no re-roll, the floor, levels, boons, score, the daily, the save merge (guest then signed in, two devices) and
// 1,000 random paths (median 6-7 battles, every save under 4 KB). Also reads bramblewood-ghosts.js, bramblewood-autobattle.js, assemble_arena.py.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const H = require('./lib/harness.js');
const R = require(path.join(ROOT, 'bramblewood-rogue.js'));
const G = require(path.join(ROOT, 'bramblewood-ghosts.js'));
const AB = require(path.join(ROOT, 'bramblewood-autobattle.js'));
const B = require(path.join(ROOT, 'bramblewood-budget.js'));

let fails = 0, checks = 0;
function ok(cond, msg){ checks++; if(!cond){ fails++; console.log('FAIL ' + msg); } }
function eq(a, b, msg){ ok(JSON.stringify(a) === JSON.stringify(b), msg + ': ' + JSON.stringify(a).slice(0, 200) + ' vs ' + JSON.stringify(b).slice(0, 200)); }

const defs = H.loadCardDefs();
const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
const i0 = app.indexOf('const CONQUEST_MAPS = ['), j0 = app.indexOf('\n];', i0);
const CONQUEST_MAPS = eval(app.slice(i0 + 'const CONQUEST_MAPS = '.length, j0 + 2));
// the kinds as the page has them: applyRoadKinds (arena_app.js, run at load) retypes each map's ender: elite on Maps 1-4, boss / miniboss / worldboss after
const k0 = app.indexOf('function roadEnderKind('), k1 = app.indexOf('\napplyNodeEdits();', app.indexOf('function applyRoadKinds('));
eval(app.slice(k0, k1) + '\napplyRoadKinds();');
const MAPS = CONQUEST_MAPS.filter(m=> !m.sub); // mainConquestMaps(): Map 0 first
const POOLS = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/map-pools.json'), 'utf8')).maps;
const poolOf = id=> [...new Set([].concat((POOLS[id] || {}).cards || [], (POOLS[id] || {}).special || []))]; // mapPoolIds of a main map
const ctx = {defs, road: R.roadFrom(MAPS, poolOf)};
const rank = id=> B.rankOf(defs[id].rarity || 'common');
ok(MAPS[20].nodes.some(n=> n.kind === 'worldboss') && MAPS[18].nodes.some(n=> n.kind === 'miniboss') && MAPS[2].nodes.every(n=> n.kind !== 'boss'), 'the road\'s kinds as the page has them');
// every stop finds its foe in its own maps (rows 1-3 by thirds of the act, bosses in the act's top half, the last boss Maps 18-20)
R.EX.ACT_MAPS.forEach(([lo, hi], a)=>{ const span = hi - lo + 1, has = (x, y, k)=> ctx.road.slice(x, y + 1).some(m=> m.nodes[k].length);
  ok(has(a === 2 ? 18 : lo + Math.floor(span / 2), a === 2 ? 20 : hi, 'boss'), 'act ' + (a + 1) + ' has bosses in range');
  R.ROW_STOPS.forEach((stops, r)=> ['fight', 'elite'].filter(k=> stops.includes(k)).forEach(k=> ok(has(lo + Math.floor(span * r / 3), lo + Math.floor(span * (r + 1) / 3) - 1, k), 'act ' + (a + 1) + ' row ' + (r + 1) + ' has ' + k + 's'))); });
const BATTLES = new Set(['fight', 'elite', 'boss']);

// ---- the module is DOM-free and the page loads it
const modSrc = fs.readFileSync(path.join(ROOT, 'bramblewood-rogue.js'), 'utf8');
['document', 'localStorage', 'setTimeout', 'setInterval', 'Math.random', 'Date.now', 'requestAnimationFrame'].forEach(w=> ok(!modSrc.includes(w), 'bramblewood-rogue.js uses ' + w));
ok(/bramblewood-rogue\.js/.test(fs.readFileSync(path.join(ROOT, 'assemble_arena.py'), 'utf8')), 'assemble_arena.py loads bramblewood-rogue.js');

// ---- the starters: 16 cards from the Maps 1-6 lists, legal (Ghosts.validateDeck less its 20-card size), no Leader, Level 1
const early = new Set(MAPS.slice(1, 7).flatMap(m=> poolOf(m.id)));
ok(R.starters(R.newMeta()).length === 3, 'three starters open at first');
R.STARTERS.forEach(s=>{
  const deck = R.starterArmy(s.id), n = Object.values(deck).reduce((a, b)=> a + b, 0);
  ok(n === R.EX.FLOOR, s.id + ' has ' + n + ' cards');
  eq(G.validateDeck(defs, deck).filter(e=> !/^deck has \d+ cards/.test(e)), [], s.id + ' is legal');
  Object.keys(deck).forEach(id=>{ ok(early.has(id), s.id + ': ' + id + ' is not on a Maps 1-6 list'); ok(defs[id] && !(defs[id].effects || {}).leader, s.id + ': ' + id + ' is a Leader'); });
  const run = R.newRun('x', s.id, 1);
  ok(Object.values(run.levels).every(l=> l === 1) && run.leader === null && run.hp === R.EX.HP && run.maxHp === R.EX.HP, s.id + ' starts at Level 1, no Leader, the run\'s Health'); // ROGUE4 (2026-12-16): Health tuned 40 -> 50
});

// ---- the relics: the Wildpaths perks at their top rank, as arena_app.js WILDPATH_TREES has them (less Prospector and the card marks)
const wp = app.slice(app.indexOf('const WILDPATH_TREES = ['), app.indexOf('let wildpathSel'));
const perks = {}; wp.split('\n').forEach(l=>{ const m = l.match(/\{id:'([rtb]\d)'/); if(m && !/card:'/.test(l) && m[1] !== 'b3'){ const r = l.match(/ranks:(\d)/); perks[m[1]] = r ? +r[1] : 1; } });
eq(R.PERK_TOP, perks, 'relic ranks follow WILDPATH_TREES');

// ---- a random player: every choice from its own seeded rng; fights always won here (the path's shape is under test, not the fights)
function walk(seed, starter, pr, opts){
  opts = opts || {};
  const run = R.newRun(seed, starter, 1), trace = {battles: 0, rivals: 0, kinds: [], maxSave: 0, offers: []};
  const pick = a=> a[Math.floor(pr() * a.length)];
  for(let guard = 0; !run.over && guard < 400; guard++){
    const p = run.pending;
    if(!p){ const s = pick(R.reachable(run)); trace.kinds.push(s.kind); if(BATTLES.has(s.kind)) trace.battles++; ok(R.enter(ctx, run, s.lane), 'enter a reachable stop'); }
    else if(p.k === 'fight'){
      if(p.kind === 'rival') trace.rivals++;
      if(opts.onFight) opts.onFight(run, p);
      R.fightDone(ctx, run, true, Math.max(1, run.hp - Math.floor(pr() * 9)));
    } else if(p.k === 'steps'){
      const s = p.steps[0]; trace.offers.push([run.act, s.t, s.o.slice()]);
      if(opts.onStep) opts.onStep(run, s);
      const c = pr() < 0.2 ? {skip: true} : {pick: Math.floor(pr() * s.o.length), card: pick(Object.keys(run.army).sort())};
      if(!R.choose(ctx, run, c)) ok(R.choose(ctx, run, {skip: true}), 'a step can always be skipped');
    } else if(p.k === 'camp'){ // ROGUE7 (2026-12-23): Rest, or one of the two the camp offers (Train, Cook, Kindle)
      const ids = Object.keys(run.army).sort(), a = pick(ids), b = pick(ids.filter(x=> x !== a)), o = pick(p.o || [{id: 'train'}]);
      const c = pr() < 0.5 ? {pick: 'rest'} : o.id === 'train' ? {pick: 'train', cards: [a, b]} : {pick: o.id, card: pick(R.optTargets(ctx, run, o, 0).concat(['none']))};
      ok(R.choose(ctx, run, c) || R.choose(ctx, run, {pick: 'rest'}), 'camp');
    } else if(p.k === 'act'){ // ROGUE7 (2026-12-23): an activity: a random option with legal picks, else walk on
      const o = p.o.length && pr() < 0.85 ? pick(p.o) : null, need = o && R.OPT[o.id] ? R.OPT[o.id].need : 0, cards = [];
      for(let i = 0; o && i < need; i++){ const t = R.optTargets(ctx, run, o, i).filter(x=> !cards.includes(x)); if(t.length) cards.push(pick(t)); }
      if(!o || !R.choose(ctx, run, need === 1 ? {pick: p.o.indexOf(o), card: cards[0]} : {pick: p.o.indexOf(o), cards})) ok(R.choose(ctx, run, {leave: true}), 'an activity can always be left');
    } else if(p.k === 'event'){ if(!R.choose(ctx, run, {pick: pr() < 0.5 ? 0 : 1})) ok(R.choose(ctx, run, {pick: 1}), 'an event\'s second choice is always open'); }
    else if(p.k === 'shop'){ const i = Math.floor(pr() * p.stock.length); R.choose(ctx, run, {buy: i, card: pick(Object.keys(run.army).sort())}); ok(R.choose(ctx, run, {leave: true}), 'leave the Peddler'); }
    const size = JSON.stringify({meta: R.newMeta(), run}).length; if(size > trace.maxSave) trace.maxSave = size;
  }
  return {run, trace};
}
const prng = s=> G.mulberry32(G.hashStr('walker:' + s));

// ---- the same seed: the same map, offers, fights and end; another seed: another map
const w1 = walk('same-seed', 'riverbank', prng(1)), w2 = walk('same-seed', 'riverbank', prng(1));
eq(w1.run, w2.run, 'same seed and choices give the same run');
eq(w1.trace, w2.trace, 'same seed and choices give the same offers');
eq(R.makeMap('same-seed'), R.makeMap('same-seed'), 'same seed, same map');
let differ = 0; for(let i = 0; i < 50; i++) if(JSON.stringify(R.makeMap('s' + i)) !== JSON.stringify(R.makeMap('s' + (i + 50)))) differ++;
ok(differ >= 45, 'other seeds give other maps (' + differ + '/50)');
// ROGUE7 (2026-12-23): an act's three 'event' places hold three different stops of R.SLOTS; a run saved before (v 1) keeps the old map
for(let i = 0; i < 20; i++) R.makeMap('m' + i).forEach(rows=>{ rows.forEach((row, r)=> eq(row.map(k=> R.SLOTS.includes(k) ? 'event' : k).sort(), R.ROW_STOPS[r].slice().sort(), 'row ' + (r + 1) + ' holds its stops'));
  const slots = rows.flat().filter(k=> R.SLOTS.includes(k)); ok(slots.length === 3 && new Set(slots).size === 3, 'three different activity stops an act (' + slots + ')'); });
for(let i = 0; i < 5; i++) R.makeMap('m' + i, 1).forEach(rows=> rows.forEach((row, r)=> eq(row.slice().sort(), R.ROW_STOPS[r].slice().sort(), 'v1: row ' + (r + 1) + ' holds its old stops')));
// a fight's seed and foe follow the run seed and the stop: the same on another device, whatever the clock
const f1 = R.newRun('clock', 'skyward', 5), f2 = R.newRun('clock', 'skyward', 9e12);
const lane0 = R.reachable(f1).find(s=> s.kind === 'fight').lane; R.enter(ctx, f1, lane0, 6); R.enter(ctx, f2, lane0, 9e12 + 1);
eq(f1.pending, f2.pending, 'the wall clock changes no fight');

// ---- no re-roll: offers made once and kept; a reload, a second post or a bad answer changes nothing
{
  const run = R.newRun('reroll', 'bogland', 1);
  const fl = R.reachable(run).find(s=> s.kind === 'fight');
  ok(R.enter(ctx, run, fl.lane), 'enter a fight');
  ok(!R.enter(ctx, run, fl.lane) && !R.enter(ctx, run, (fl.lane + 1) % 3), 'no second stop while one is open');
  ok(!R.choose(ctx, run, {pick: 0}), 'no pick before the fight ends');
  const beforeFight = JSON.stringify(run);
  ok(R.fightDone(ctx, run, true, 33), 'fight won');
  ok(!R.fightDone(ctx, run, true, 40), 'a fight is settled once');
  const again = JSON.parse(beforeFight); R.fightDone(ctx, again, true, 33);
  eq(again.pending, run.pending, 'the same fight settled again offers the same cards');
  const saved = JSON.stringify(run), reloaded = R.parseSave(JSON.stringify({run: JSON.parse(saved)})).run;
  eq(reloaded.pending, run.pending, 'a reload keeps the offers');
  ['5', -1, 3, 1.5, '__proto__', 'length', null].forEach(bad=> ok(!R.choose(ctx, reloaded, {pick: bad}), 'bad pick ' + bad + ' refused'));
  eq(JSON.stringify(reloaded), saved, 'bad answers change nothing');
  const shells = run.shells; ok(R.choose(ctx, run, {skip: true}) && run.shells === shells + R.EX.SKIP_SHELLS, 'a skip pays 10 Shells');
  ok(!R.choose(ctx, run, {pick: 0}) && !run.pending, 'nothing left to pick after the skip');
  ok(!R.fightDone(ctx, run, true, 40), 'no fight to settle after it');
  // the Peddler: each item once, only with the Shells, Trim never under the floor
  const shop = R.newRun('shop', 'riverbank', 1), lane = R.makeMap('shop')[0][2].indexOf('peddler');
  shop.shells = 1000; shop.row = 2; shop.lane = lane; // stood on row 2 in the Peddler's lane
  ok(R.enter(ctx, shop, lane), 'enter the Peddler');
  const p = shop.pending; ok(p && p.k === 'shop' && p.stock.length >= 5, 'the Peddler has cards, a boon, a relic and Trim');
  const trimAt = p.stock.findIndex(x=> x.t === 'trim'), anyCard = Object.keys(shop.army)[0];
  ok(!R.choose(ctx, shop, {buy: trimAt, card: anyCard}), 'no Trim at the 16-card floor');
  const cardAt = p.stock.findIndex(x=> x.t === 'card');
  ok(R.choose(ctx, shop, {buy: cardAt}) && !R.choose(ctx, shop, {buy: cardAt}), 'a card is sold once');
  ok(R.choose(ctx, shop, {buy: trimAt, card: anyCard}) && R.armySize(shop) === 16, 'Trim above the floor');
  shop.shells = 0; const relicAt = p.stock.findIndex(x=> x.t === 'relic');
  ok(!R.choose(ctx, shop, {buy: relicAt}), 'no relic without the Shells');
}

// ---- floor, levels, boons, score
{
  const run = R.newRun('shape', 'skyward', 1), id = Object.keys(run.army).sort()[0];
  const steps = sh=> ({k: 'steps', steps: [{t: 'shape', o: [sh]}]});
  run.pending = steps('trim'); ok(!R.choose(ctx, run, {pick: 0, card: id}), 'no Trim at the floor');
  run.pending = steps('prime'); ok(!R.choose(ctx, run, {pick: 0, card: id}), 'no Prime at the floor');
  run.pending = steps('twin'); ok(R.choose(ctx, run, {pick: 0, card: id}) && R.armySize(run) === 17, 'Twin adds a copy');
  run.row = 1; run.pending = steps('prime'); const two = Object.keys(run.army).find(k=> run.army[k] >= 2);
  ok(R.choose(ctx, run, {pick: 0, card: two}) && R.armySize(run) === 16 && run.levels[two] === 2, 'Prime: two copies become one a level higher');
  for(let i = 0; i < 6; i++){ run.row = 1; run.pending = steps('lean'); R.choose(ctx, run, {pick: 0}); }
  ok(run.floor === R.EX.MIN_FLOOR, 'Lean Army stops at 12 (' + run.floor + ')');
  run.row = 1; run.pending = steps('trim'); ok(R.choose(ctx, run, {pick: 0, card: id}) && R.armySize(run) === 15, 'Trim under the old floor once it is lower');
  // boons are run copies: Hearty +2/+2 and Hardened on top of what the card has (BramblewoodAutobattle.sideDefs 'rg')
  const armoured = R.newRun('boon', 'riverbank', 1), lim = 'limpet-clinger', base = defs[lim];
  armoured.pending = {k: 'steps', steps: [{t: 'boon', o: [{b: 'hearty', card: lim}]}, {t: 'boon', o: [{b: 'armor', card: lim}]}]};
  ok(R.choose(ctx, armoured, {pick: 0}) && R.choose(ctx, armoured, {pick: 0}), 'two boons taken');
  const side = AB.sideDefs(defs, 'rg', armoured.patches), copy = side.extra[side.idFor(lim)];
  ok(copy && copy.id === lim + '~rg' && copy.attack === base.attack + 2 && copy.health === base.health + 2, 'Hearty: +2/+2 on the run copy');
  ok(copy.effects.armor === (base.effects.armor || 0) + 2, 'Hardened: Armor 2 on top (' + copy.effects.armor + ')');
  ok(defs[lim].attack === base.attack && !defs[lim + '~rg'], 'the card itself is untouched');
  // a boss lifts the army; a pick joins at the army's level; the score
  const lv = R.newRun('levels', 'bogland', 1); lv.row = 3;
  ok(R.enter(ctx, lv, 1) && lv.pending.kind === 'boss', 'row 4 is the boss');
  ok(R.fightDone(ctx, lv, true, 30) && lv.bosses === 1 && R.armyLevel(lv) === 2, 'a boss win: the army Level 2');
  ok(Object.values(lv.levels).every(l=> l === 2), 'every card +1 level');
  // boss cards Rare to Epic; Act 1's lists hold one Rare, so it is offered and the rest are the nearest rarity (Uncommon)
  const card = lv.pending.steps[0], inBand = R.cardPool(ctx, 1).filter(id=> rank(id) >= 3 && rank(id) <= 6);
  ok(card.t === 'card' && card.o.length === 3 && inBand.every(id=> card.o.includes(id)) && card.o.every(id=> inBand.includes(id) || rank(id) === 2), 'boss cards: Rare to Epic, else the nearest (' + card.o + ')');
  ok(R.choose(ctx, lv, {pick: 0}) && lv.levels[card.o[0]] === 2, 'a picked card joins at the army level');
  while(lv.pending) R.choose(ctx, lv, {skip: true});
  ok(lv.act === 2 && lv.row === 0 && lv.done === 1, 'the boss opens Act 2');
  ok(R.score(lv) === 1000 + 100 + lv.hp, 'score: 1,000 an act, 100 a stop, the Health left');
  const fell = R.newRun('fall', 'bogland', 1); R.enter(ctx, fell, R.reachable(fell).find(s=> s.kind === 'fight').lane); R.fightDone(ctx, fell, false, 12);
  ok(fell.over === 'fell' && fell.hp === 0 && !R.reachable(fell).length, 'a lost fight ends the run');
}

// ---- the daily: one seed, starter and map a day; the first finished try scored, then practice; the streak
{
  const d = 20500, a = R.newDailyRun(d, 1), b = R.newDailyRun(d, 99);
  ok(a.seed === b.seed && a.starter === b.starter && a.daily === d, 'the same daily for everyone');
  eq(R.makeMap(a.seed), R.makeMap(b.seed), 'the same daily map');
  ok(R.dailySeed(d) !== R.dailySeed(d + 1), 'another day, another seed');
  const meta = R.newMeta();
  R.abandon(a, 5); ok(R.finishRun(meta, a) && meta.daily[d] && meta.n.streak === 1, 'the first finished try is scored');
  ok(!R.finishRun(meta, a), 'a run is counted once');
  const practice = R.newDailyRun(d, 6); practice.hp = 1; practice.bosses = 3; practice.over = 'cleared';
  R.finishRun(meta, practice); ok(meta.daily[d].s === R.score(a), 'a later try the same day is practice');
  ok(meta.unlocks.join() === 'act1,act2,clear' && meta.n.clears === 1 && meta.n.runs === 2, 'clears unlock the three starters');
  const next = R.newDailyRun(d + 1, 7); R.abandon(next, 8); R.finishRun(meta, next); ok(meta.n.streak === 2, 'the streak grows a day at a time');
  const gap = R.newDailyRun(d + 3, 9); R.abandon(gap, 10); R.finishRun(meta, gap); ok(meta.n.streak === 1, 'a missed day restarts the streak');
}

// ---- the save merge: guest then signed in, two devices
{
  const save = (meta, run)=> JSON.stringify({meta, run});
  // a guest walks a while, then signs in to an account that has an older run and other unlocks
  const gw = walk('guest', 'riverbank', prng(7)), guestMeta = R.newMeta();
  guestMeta.unlocks = ['act1']; guestMeta.ledger.relics = ['r1']; guestMeta.n.runs = 2; guestMeta.n.best = 900;
  const guestRun = R.newRun('guest-now', 'skyward', 5000); R.enter(ctx, guestRun, 0, 5001);
  const cloudMeta = R.newMeta(); cloudMeta.unlocks = ['act2']; cloudMeta.ledger.relics = ['t5']; cloudMeta.n.runs = 5; cloudMeta.n.best = 400;
  const cloudRun = R.newRun('old', 'bogland', 100);
  const m = R.parseSave(R.mergeSave(save(guestMeta, guestRun), save(cloudMeta, cloudRun)));
  eq(m.run, guestRun, 'the guest\'s later run is kept at sign-in');
  eq([m.meta.unlocks, m.meta.ledger.relics, m.meta.n.runs, m.meta.n.best], [['act1', 'act2'], ['r1', 't5'], 5, 900], 'unlocks and the Ledger joined, counters the larger');
  eq(R.parseSave(R.mergeSave(save(cloudMeta, cloudRun), save(guestMeta, guestRun))), m, 'the same either way round');
  ok(R.merge[R.KEY] === R.mergeSave, 'the merge is keyed for PROGRESS_MERGE_KEYS');
  ok(gw.run.over === 'cleared' && JSON.stringify({run: gw.run}).length < 4096, 'a whole run saves under 4 KB');
  // two devices: B finishes the run A still holds open; A never brings it back. A newer run on A wins after.
  const runA = R.newRun('two', 'riverbank', 200), runB = JSON.parse(JSON.stringify(runA)); R.abandon(runB, 300);
  const metaB = R.newMeta(); R.finishRun(metaB, runB);
  let both = R.parseSave(R.mergeSave(save(R.newMeta(), runA), save(metaB, runB)));
  ok(both.run.over === 'left' && both.run.counted && both.meta.n.runs === 1, 'the finished run wins over the older open copy');
  // a lost run never comes back: A falls and counts it; B, with the older living copy, steps on offline later by the clock
  const live = R.newRun('lost', 'riverbank', 1000); R.enter(ctx, live, R.reachable(live).find(s=> s.kind === 'fight').lane, 1001);
  const devA = JSON.parse(JSON.stringify(live)), devB = JSON.parse(JSON.stringify(live)), metaA = R.newMeta();
  R.fightDone(ctx, devA, false, 0, 1002); R.finishRun(metaA, devA, 20500); R.fightDone(ctx, devB, true, 30, 9e12);
  [[save(metaA, devA), save(R.newMeta(), devB)], [save(R.newMeta(), devB), save(metaA, devA)]].forEach(([x, y], k)=>{
    const g = R.parseSave(R.mergeSave(x, y));
    ok(g.run.over === 'fell' && g.run.counted && g.meta.n.runs === 1 && !R.finishRun(g.meta, g.run) && g.meta.n.runs === 1, 'the fallen run stays over, counted once (order ' + k + ')'); });
  const tieOpen = Object.assign(JSON.parse(JSON.stringify(devA)), {counted: false});
  ok(R.parseSave(R.mergeSave(save(R.newMeta(), tieOpen), save(metaA, devA))).run.counted, 'a tie keeps the counted copy');
  ok(devA.updatedAt > 1002, 'counting a run stamps it');
  const runA2 = R.newRun('two-later', 'skyward', 400);
  both = R.parseSave(R.mergeSave(save(R.newMeta(), runA2), JSON.stringify(both)));
  ok(both.run.seed === 'two-later' && both.meta.n.runs === 1, 'a newer run on the other device wins');
  // the daily: each day keeps its first finished try
  const dA = R.newMeta(), dB = R.newMeta(); dA.daily[20500] = {s: 1500, at: 100}; dB.daily[20500] = {s: 900, at: 90}; dB.daily[20501] = {s: 50, at: 200};
  eq(R.parseSave(R.mergeSave(save(dA, null), save(dB, null))).meta.daily, {20500: {s: 900, at: 90}, 20501: {s: 50, at: 200}}, 'a day\'s first finished try wins');
  // bad input never throws and never brings in a broken run
  eq(R.parseSave(R.mergeSave('not json', null)), {meta: R.newMeta(), run: null}, 'garbage merges to an empty save');
  eq(R.parseSave(R.mergeSave(JSON.stringify({meta: {unlocks: 5, n: {runs: 'x'}, daily: {abc: 1}}, run: {seed: 1}}), '')), {meta: R.newMeta(), run: null}, 'a broken save is cleaned');
}

// ---- ECON2B-1 (owner 12-16 09:26): only the week's first full clear (one collection card, 1 of 3) and the Ledger's milestones leave a run
{
  const meta = R.newMeta(), day = 20500, week = R.weekOf(day), save = m=> JSON.stringify({meta: m, run: null});
  ok(R.weekOf(day + 6) === week && R.weekOf(day + 7) === week + 1 && new Date(day * 864e5).getUTCDay() === 1, 'weeks run Monday to Sunday');
  const cl = walk('econ', 'riverbank', prng(3)).run;
  ok(R.finishRun(meta, cl, day) && meta.pick && meta.pick.week === week && new Set(meta.pick.o).size === 3 && meta.pick.o.every(id=> cl.army[id]), 'the week\'s first clear offers 3 of its army\'s cards');
  const offers = meta.pick.o.slice();
  R.finishRun(meta, walk('econ2', 'skyward', prng(4)).run, day + 2); eq(meta.pick.o, offers, 'a second clear the same week offers nothing more');
  const other = R.newMeta(); other.n.pickWeek = week;
  ok(R.parseSave(R.mergeSave(save(meta), save(other))).meta.pick === null, 'a week claimed on another device is gone');
  eq(R.parseSave(R.mergeSave(save(meta), '')).meta.pick, meta.pick, 'a guest\'s unclaimed card survives sign-in');
  R.finishRun(meta, walk('econ5', 'riverbank', prng(6)).run, day + 7); eq(meta.pick.o, offers, 'an unclaimed pick is kept: one at a time, the earliest (as the merge keeps)');
  ok(R.takePick(meta, 5) === null && meta.pick, 'a bad pick takes nothing');
  ok(R.takePick(meta, 1) === offers[1] && meta.pick === null && meta.n.pickWeek === week && R.takePick(meta, 0) === null, 'one card, once');
  R.finishRun(meta, walk('econ3', 'bogland', prng(5)).run, day + 7); ok(meta.pick && meta.pick.week === week + 1, 'next week, another pick');
  const fell = R.newRun('econ4', 'bogland', 1); R.abandon(fell, 2); const before = meta.pick; R.finishRun(meta, fell, day + 8); ok(meta.pick === before, 'no card without a full clear');
  eq(R.milestones(R.newMeta()), [], 'no milestone at first');
  ok(R.milestones(meta).includes('clear1') && R.MILESTONES.every(m=> ['title', 'card-back', 'board-frame'].includes(m.kind)), 'milestones are cosmetics; the first full clear a title');
  eq(Object.keys(meta).sort(), ['best', 'daily', 'leaders', 'ledger', 'modes', 'n', 'pick', 'unlocks', 'v'], 'the save holds no currency for the main game'); // 2026-12-24 (EXPASYNC2B): + leaders, each leader's runs and medals (its mastery); 2027-01-01 (EXMODES): + modes, each mode's tallies
  ok(!/trek|leaves|dust|coins|gems/i.test(modSrc.replace(/\/\/.*$/gm, '').replace(/'[a-z]+(-[a-z]+)+'/g, '') /* EXMODES: card ids (dust-hyena) are no currency */), 'the model pays no main-game currency');
}

// ---- 1,000 random paths: median 6-7 battles; every stop, foe and offer well-formed; every save under 4 KB
{
  const counts = [], fightIn = (run, p)=>{
    if(p.kind === 'rival'){ ok(p.foe && p.foe.ghost === R.EX.RIVAL_STAGE[run.act - 1], 'a rival is a ghost deck'); return; }
    const [lo, hi] = R.EX.ACT_MAPS[run.act - 1], m = p.foe && ctx.road[p.foe.map];
    ok(m && p.foe.map >= lo && p.foe.map <= hi && m.nodes[p.kind].includes(p.foe.node), 'act ' + run.act + ' ' + p.kind + ' from its maps: ' + JSON.stringify(p.foe));
    if(p.kind === 'boss' && run.act === 3) ok(p.foe.map >= 18, 'the last boss comes from Maps 18-20');
  };
  const pools = [1, 2, 3].map(a=> new Set(R.cardPool(ctx, a)));
  const stepIn = (run, s)=>{
    if(s.t === 'card'){ s.o.forEach(id=>{ const d = defs[id]; ok(pools[run.act - 1].has(id) && !d.token && !d.easterEgg && !(d.effects || {}).leader, 'offer ' + id + ' from the act\'s lists'); });
      ok(new Set(s.o).size === s.o.length, 'three different cards'); }
    if(s.t === 'boon') s.o.forEach(o=> ok(run.army[o.card] && !(o.b === 'flying' && (defs[o.card].effects || {}).flying), 'boon ' + o.b + ' on ' + o.card));
  };
  let maxSave = 0, rivals = 0, cleared = 0, elite = [0, 0], fight = [0, 0];
  for(let i = 0; i < 1000; i++){
    const w = walk('path-' + i, R.STARTERS[i % 3].id, prng(1000 + i), {onFight: fightIn, onStep: stepIn});
    counts.push(w.trace.battles); maxSave = Math.max(maxSave, w.trace.maxSave); rivals += w.trace.rivals; if(w.run.over === 'cleared') cleared++;
  }
  counts.sort((a, b)=> a - b);
  const median = counts[500], mean = counts.reduce((a, b)=> a + b, 0) / counts.length;
  console.log(`1,000 paths: battles median ${median}, mean ${mean.toFixed(2)}, ${counts[0]}-${counts[counts.length - 1]}; rival fights ${rivals}; largest save ${maxSave} B`);
  ok(median >= 6 && median <= 7, 'median battles 6-7 (' + median + ')');
  ok(counts[0] >= 3 && counts[counts.length - 1] <= 9, 'battles 3-9 a run');
  ok(cleared === 1000, 'every won-out path reaches the end (' + cleared + ')');
  ok(maxSave < 4096, 'every save under 4 KB (' + maxSave + ')');
}
// ---- rarity by stop over many offers: fights at most Rare (about 10% a slot), elites Rare or better where the act has them
{
  let rare = 0, slots = 0;
  for(let i = 0; i < 300; i++){ const run = R.newRun('rar' + i, 'riverbank', 1); run.act = 1 + (i % 3); run.row = 1; run.lane = 1;
    R.cardOffers(ctx, run, 'fight', 3).forEach(id=>{ slots++; ok(rank(id) <= 3, 'a fight offers at most Rare (' + id + ')'); if(rank(id) === 3) rare++; });
    const pool = R.cardPool(ctx, run.act).filter(id=> rank(id) >= 3);
    if(pool.length >= 3) R.cardOffers(ctx, run, 'elite', 3).forEach(id=> ok(rank(id) >= 3, 'an elite offers Rare or better (' + id + ')')); }
  ok(rare / slots > 0.05 && rare / slots < 0.16, 'about 10% of fight slots are Rare (' + (100 * rare / slots).toFixed(1) + '%)');
}

console.log(`rogue3: ${checks - fails}/${checks} checks passed`);
if(fails) process.exit(1);
