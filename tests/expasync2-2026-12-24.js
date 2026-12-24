// 2026-12-24 (package EXPASYNC2; plan docs/design/expedition-async-2026-12-24.md): the Expedition's round track in bramblewood-rogue.js (v 3 runs)
// on the real cards (canonical/cards.json), road (arena_app.js CONQUEST_MAPS) and map lists (canonical/map-pools.json):
//   same seed, same doors (2 different, by weight, the Temple once an act); no re-roll; the payout (stake, half on a draw, Shells won or lost, the pick a band up);
//   a 20-round walk to the end and into Endless's first round (champions, the army's level, doors, Campfires, acts); the Heart falls; the EXA-Q1 switch;
//   Merge; the log replay rebuilds the run and refuses forged answers; a v 2 save loads and plays on its map. Also reads bramblewood-ghosts.js, bramblewood-budget.js.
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
const D = R.EX.RD, V = R.ROUND_V, rank = id=> B.rankOf((defs[id] && defs[id].rarity) || 'common');
const prng = s=> G.mulberry32(G.hashStr('expasync2:' + s));
const HEART_COSTS = ['drain', 'reagent', 'bloodPrice']; // the safe walker leaves these (a 20-round walk must survive by design, not by luck)

// ---- a seeded player: every answer from its own rng; res(r, run) gives a fight's result, else 70% won, 6% drawn
function walk(seed, starter, pr, o){
  o = o || {};
  const run = R.newRun(seed, starter, 1, V), pick = a=> a[Math.floor(pr() * a.length)], seen = {doors: {}, fights: [], stops: []};
  for(let g = 0; !run.over && g < 4000; g++){
    const p = run.pending, now = 10 + g;
    if(o.stopAt && o.stopAt(run)) break;
    if(p.k !== 'fight' && pr() < 0.08){ const twins = Object.keys(run.army).sort().filter(id=> run.army[id] >= 2); if(twins.length) R.choose(ctx, run, {merge: pick(twins)}, now); continue; }
    if(p.k === 'fight'){
      seen.fights.push({r: p.r, kind: p.kind, stake: p.stake, hp: p.hp, map: p.map, act: run.act, foe: p.foe});
      const x = pr(), res = o.res ? o.res(p.r, run) : x < 0.7 ? true : x < 0.76 ? 'draw' : false;
      ok(R.fightDone(ctx, run, res, 99, now), 'a fight settles');
    } else if(p.k === 'steps'){
      const s = p.steps[0];
      if(!R.choose(ctx, run, pr() < 0.2 ? {skip: true} : {pick: Math.floor(pr() * s.o.length)}, now)) ok(R.choose(ctx, run, {skip: true}, now), 'a step can always be skipped');
    } else if(p.k === 'doors'){
      seen.doors[run.round] = p.o.slice(); const d = Math.floor(pr() * 2);
      ok(R.choose(ctx, run, {pick: d}, now), 'a door opens'); seen.stops.push([run.round, p.o[d]]);
    } else if(p.k === 'camp'){
      seen.stops.push([run.round, 'camp']);
      const ids = Object.keys(run.army).sort(), a = pick(ids), b = pick(ids.filter(x=> x !== a)), c0 = pick(p.o);
      const c = run.hp < run.maxHp * 0.6 || pr() < 0.4 ? {pick: 'rest'} : c0.id === 'train' ? {pick: 'train', cards: [a, b]} : {pick: c0.id, card: pick(R.optTargets(ctx, run, c0, 0).concat(['none']))};
      ok(R.choose(ctx, run, c, now) || R.choose(ctx, run, {pick: 'rest'}, now), 'camp');
    } else if(p.k === 'act'){
      const opts = p.o.filter(x=> !(o.safe && HEART_COSTS.includes(x.id))), x = opts.length && pr() < 0.85 ? pick(opts) : null, need = x && R.OPT[x.id] ? R.OPT[x.id].need : 0, cards = [];
      for(let i = 0; x && i < need; i++){ const t = R.optTargets(ctx, run, x, i).filter(y=> !cards.includes(y)); if(t.length) cards.push(pick(t)); }
      if(!x || !R.choose(ctx, run, need === 1 ? {pick: p.o.indexOf(x), card: cards[0]} : {pick: p.o.indexOf(x), cards}, now)) ok(R.choose(ctx, run, {leave: true}, now), 'an activity can always be left');
    } else if(p.k === 'shop'){
      for(let i = 0; i < 2; i++) R.choose(ctx, run, {buy: Math.floor(pr() * p.stock.length), card: pick(Object.keys(run.army).sort())}, now);
      ok(R.choose(ctx, run, {leave: true}, now), 'leave the Shop');
    } else if(p.k === 'end') ok(R.choose(ctx, run, {pick: o.endless ? 'endless' : 'rest'}, now), 'round ' + D.N + ': rest or walk on');
    else ok(false, 'unknown stop ' + p.k);
  }
  return {run, seen};
}

// ---- 1. a v 3 run starts on round 1's fight; the module stays DOM-free
{
  const run = R.newRun('start', 'riverbank', 5, V);
  ok(run.v === V && run.round === 1 && run.act === 1 && run.hp === R.EX.HP && run.wins + run.losses + run.draws === 0 && Array.isArray(run.log) && !run.log.length, 'a round run starts at round 1, Heart ' + R.EX.HP + ', 0-0');
  eq(run.pending, {k: 'fight', r: 1, kind: 'fight', seed: run.pending.seed, stake: 5, hp: 15, map: 6, foe: null}, 'round 1: stake 5, brambles at 15, the CPU at Map 6, the foe EXPASYNC3\'s');
  eq(R.reachable(run), [], 'a round run has no map');
  ok(!R.enter(ctx, run, 1), 'no map step on a round run');
  eq(R.newRun('start', 'riverbank', 9e12, V).pending, run.pending, 'the wall clock changes no fight');
  ok(R.newRun('start', 'riverbank', 1).v === 2, 'newRun without ROUND_V still starts a v 2 map run (the app\'s, until EXPASYNC5)');
  ok(R.newDailyRun(400, 1, V).v === V && R.newDailyRun(400, 1, V).pending.seed === R.newDailyRun(400, 2, V).pending.seed, 'the daily starts a round run on its seed');
  for(let r = 1; r <= 31; r++){ const a = Math.ceil(r / 5), f = R.roundFight(Object.assign(R.newRun('rf', 'riverbank', 1, V), {round: r}));
    ok(f.kind === (r % 5 ? 'fight' : 'champion'), 'round ' + r + ' kind ' + f.kind);
    ok(f.stake === (r <= 20 ? [5, 8, 11, 14][a - 1] : 14 + 2 * (a - 4)), 'round ' + r + ' stake ' + f.stake);
    ok(f.hp === Math.min(40, 14 + r) && f.map === [6, 13, 20, 20][Math.min(a, 4) - 1], 'round ' + r + ' bramble ' + f.hp + ', map ' + f.map); }
  const src = fs.readFileSync(path.join(ROOT, 'bramblewood-rogue.js'), 'utf8');
  ['document', 'localStorage', 'setTimeout', 'Math.random', 'Date.now'].forEach(w=> ok(!src.includes(w), 'bramblewood-rogue.js uses ' + w));
}

// ---- 2. the same seed gives the same doors, whatever the starter, answers or results; 2 different; the Temple at most once an act
{
  const a = walk('doors', 'riverbank', prng(1), {safe: true, res: ()=> true}), b = walk('doors', 'skyward', prng(2), {safe: true, res: r=> r % 3 !== 0});
  const common = Object.keys(a.seen.doors).filter(r=> b.seen.doors[r]);
  ok(common.length >= 12, 'both walks met doors (' + common.length + ' rounds)');
  common.forEach(r=>{ eq(a.seen.doors[r], b.seen.doors[r], 'round ' + r + ': the same doors'); eq(a.seen.doors[r], R.doorsFor('doors', +r), 'round ' + r + ': doorsFor'); });
  const count = {}, doorRounds = Array.from({length: 24}, (_, i)=> i + 1 + Math.floor(i / 4)); // rounds 1-4, 6-9, ... 26-29 (6 acts, Endless's too)
  const seqOf = seed=> doorRounds.map(r=> R.doorsFor(seed, r).join()).join('|'); let differ = 0;
  for(let s = 0; s < 300; s++){
    for(let act = 1; act <= 6; act++){ let temples = 0;
      for(let r = (act - 1) * 5 + 1; r < act * 5; r++){ const d = R.doorsFor('seed' + s, r);
        ok(d.length === 2 && d[0] !== d[1] && d.every(k=> Object.prototype.hasOwnProperty.call(D.DOORS, k)), 'two different doors (' + d + ')');
        temples += d.filter(k=> k === 'temple').length; d.forEach(k=> count[k] = (count[k] || 0) + 1); }
      ok(temples <= 1, 'seed' + s + ' act ' + act + ': the Temple ' + temples + ' times'); }
    if(seqOf('seed' + s) !== seqOf('seed' + (s + 300))) differ++;
  }
  ok(differ >= 295, 'other seeds give other doors (' + differ + '/300)');
  ok(count.shop > count.forge && count.shop > count.lab && count.shop > count.altar && Math.min(count.forge, count.lab, count.altar) > count.temple && count.temple > 0, 'doors by weight (' + JSON.stringify(count) + ')');
  ok(!a.seen.doors[5] && !a.seen.doors[10] && !a.seen.doors[15], 'no doors after a champion round');
  ok(a.seen.stops.filter(s=> s[1] === 'camp').map(s=> s[0]).join() === '5,10,15', 'a Campfire after rounds 5, 10, 15 (' + a.seen.stops.filter(s=> s[1] === 'camp').map(s=> s[0]) + ')');
}

// ---- 3. the payout: the stake (half on a draw, rounded), Shells 12 + r won or lost (+ the after-a-win artefacts), a pick after every fight, a win one band up
{
  const settle = (res, relic, hp)=>{ const run = R.newRun('pay', 'riverbank', 1, V); if(relic) R.gainArt(ctx, run, relic); if(hp) run.hp = hp;
    const s0 = run.shells, h0 = run.hp; R.fightDone(ctx, run, res, 3, 2); return {run, shells: run.shells - s0, lost: h0 - run.hp}; };
  const w = settle(true), l = settle(false), d = settle('draw'), wp = settle(true, 'purse'), lp = settle(false, 'purse');
  ok(w.lost === 0 && l.lost === 5 && d.lost === 3, 'a win costs nothing, a loss the stake 5, a draw half (3) (' + [w.lost, l.lost, d.lost] + ')');
  ok(w.shells === 13 && l.shells === 13 && d.shells === 13 && wp.shells === 18 && lp.shells === 13, 'Shells 12 + r won or lost, the Purse after a win only (' + [w.shells, l.shells, d.shells, wp.shells, lp.shells] + ')');
  ok([w, l, d].every(x=> x.run.pending.k === 'steps' && x.run.pending.steps[0].t === 'card' && x.run.pending.steps[0].o.length === R.EX.PICKS && x.run.pending.next.k === 'doors'), 'a card pick after every fight, then the doors');
  ok(w.run.wins === 1 && l.run.losses === 1 && d.run.draws === 1, 'the record counts each');
  eq(core(settle(true).run), core(w.run), 'the same fight settled again gives the same run');
  ok(settle(false, 'mossyStone', 30).lost === 5 && settle(true, 'mossyStone', 30).lost === -3, 'the Mossy Stone heals the Heart 3 after a win only');
  ok(settle(false, null, 4).run.over === 'fell' && settle(false, null, 4).run.hp === 0, 'a stake over the Heart left ends the run at 0');
  let wr = 0, lr = 0, n = 0;
  for(let s = 0; s < 60; s++){ const rw = R.newRun('band' + s, 'bogland', 1, V), rl = R.newRun('band' + s, 'bogland', 1, V); R.fightDone(ctx, rw, true, 0, 1); R.fightDone(ctx, rl, false, 0, 1);
    const ow = rw.pending.steps[0].o, ol = rl.pending.steps[0].o; ow.forEach(id=> wr += rank(id)); ol.forEach(id=> lr += rank(id)); n += ow.length;
    ok(ow.every(id=> rank(id) >= 2 && rank(id) <= 3), 'a win\'s pick is Uncommon or Rare (' + ow.map(rank) + ')'); ok(ol.every(id=> rank(id) <= 3), 'a loss\'s pick is Common / Uncommon, now and then Rare'); }
  ok(wr / n > lr / n + 0.5, 'a win picks a band up (mean rank ' + (wr / n).toFixed(2) + ' vs ' + (lr / n).toFixed(2) + ')');
}

// ---- 4. no re-roll: offers made once and kept; a reload, a second post or a bad answer changes nothing
{
  const run = R.newRun('reroll3', 'bogland', 1, V);
  ok(!R.choose(ctx, run, {pick: 0}) && !R.choose(ctx, run, {merge: 'water-vole'}) && !R.choose(ctx, run, {skip: true}), 'no answer while the fight waits');
  const before = JSON.stringify(run);
  ok(R.fightDone(ctx, run, true, 0, 2) && !R.fightDone(ctx, run, false, 0, 3), 'a fight is settled once');
  const again = JSON.parse(before); R.fightDone(ctx, again, true, 0, 2); eq(again.pending, run.pending, 'settled again: the same offers');
  const saved = JSON.stringify(run), back = R.parseSave(JSON.stringify({run: JSON.parse(saved)})).run;
  eq(back.pending, run.pending, 'a reload keeps the offers');
  ['5', -1, 3, 1.5, '__proto__', 'length', null].forEach(bad=> ok(!R.choose(ctx, back, {pick: bad}), 'bad pick ' + bad + ' refused'));
  ok(!R.choose(ctx, back, {merge: 'nope'}) && !R.choose(ctx, back, {merge: 'mudpuppy'}), 'a merge of a card not held, or at the floor, refused');
  eq(JSON.stringify(back), saved, 'bad answers change nothing, not even the log');
  ok(R.choose(ctx, run, {skip: true, junk: {big: 'x'.repeat(500)}, card: {id: 1}}) && run.pending.k === 'doors', 'the skip (its extras dropped), then the doors');
  eq(run.pending.o, R.doorsFor('reroll3', 1), 'the doors are doorsFor(seed, 1)');
  ['x', 2, -1, 'rest', 'endless'].forEach(bad=> ok(!R.choose(ctx, run, {pick: bad}), 'bad door ' + bad + ' refused'));
  const tampered = clone(run); tampered.pending.o = ['fight', 'camp']; ok(!R.choose(ctx, tampered, {pick: 0}) && !R.choose(ctx, tampered, {pick: 1}), 'a tampered saved door (fight, camp) is refused');
  const door = JSON.parse(JSON.stringify(run)), d0 = run.pending.o[0]; ok(R.choose(ctx, run, {pick: 0}) && R.choose(ctx, door, {pick: 0}), 'a door opens');
  ok(d0 === 'shop' ? run.pending.k === 'shop' : run.pending.k === 'act' && run.pending.a === d0, 'the door\'s stop (' + d0 + ') replaces the doors');
  eq(run.pending, door.pending, 'the same door opens the same offers');
  eq(R.parseSave(JSON.stringify({run})).run.pending, run.pending, 'a reload keeps the stop\'s offers');
  ok(R.choose(ctx, run, {leave: true}) && run.pending.k === 'fight' && run.round === 2 && run.pending.r === 2, 'leaving the stop starts round 2');
  eq(run.log, ['w', {skip: true}, {pick: 0}, {leave: true}], 'the log holds the result and the three answers, nothing refused');
}

// ---- 5. a 20-round walk to the end, then Endless's first round; and a run that rests after round 20
const rounds = {3: false, 9: 'draw', 12: false}; // 5 + 4 + 11 of the Heart; the rest won
const W20 = walk('twenty', 'riverbank', prng(20), {safe: true, endless: true, res: r=> r in rounds ? rounds[r] : true, stopAt: run=> run.round === D.N + 1});
{
  const {run, seen} = W20;
  ok(!run.over && run.round === 21 && run.pending.k === 'fight' && run.pending.r === 21, 'into Endless: round 21\'s fight waits');
  eq(seen.fights.map(f=> f.r), Array.from({length: 20}, (_, i)=> i + 1), 'rounds 1-20 fought once each');
  seen.fights.forEach(f=>{ const a = Math.ceil(f.r / 5);
    ok(f.act === a && f.kind === (f.r % 5 ? 'fight' : 'champion') && f.stake === [5, 8, 11, 14][a - 1] && f.hp === Math.min(40, 14 + f.r) && f.map === [6, 13, 20, 20][a - 1], 'round ' + f.r + ': ' + JSON.stringify(f)); });
  ok(run.wins === 17 && run.losses === 2 && run.draws === 1 && R.survived(run) === 20, 'the record 17-2-1, 20 rounds survived');
  eq(run.pending.stake, 16, 'Endless: the stake +2 for rounds 21-25'); ok(run.act === 4 && run.pending.hp === 35 && run.pending.map === 20 && run.pending.kind === 'fight', 'Endless: act 4, the CPU at Map 20');
  ok(run.bosses === 4, 'the army +1 level at each champion (5, 10, 15, and 20 on walking on): ' + run.bosses);
  ok(seen.stops.filter(s=> s[1] === 'camp').map(s=> s[0]).join() === '5,10,15,20', 'a Campfire after rounds 5, 10, 15 and before Endless');
  ok(seen.stops.filter(s=> s[1] !== 'camp').length === 16, '16 door stops in 20 rounds (' + seen.stops.filter(s=> s[1] !== 'camp').length + ')');
  const size = JSON.stringify({meta: R.newMeta(), run}).length; ok(size < 12000, 'the save after 20 rounds is under 12 KB (' + size + ' B)');
  // the champion's stops: the level, the prize (an artefact a band up after a win) and a boon, then the Campfire
  const at5 = walk('twenty', 'riverbank', prng(20), {safe: true, res: r=> r in rounds ? rounds[r] : true, stopAt: run=> run.round === 5}).run;
  const lv = clone(at5.levels); ok(R.fightDone(ctx, at5, false, 0, 1), 'the round 5 champion lost');
  ok(Object.keys(lv).every(id=> at5.levels[id] === lv[id] + 1) && at5.bosses === 1, 'a champion lost still lifts every card a level');
  eq(at5.pending.steps.map(s=> s.t), ['card', 'relic', 'boon'], 'the pick, the champion\'s prize and a boon'); ok(at5.pending.next.k === 'camp' && at5.pending.next.o.length === 2, 'then the Campfire');
  // after round 20: Rest here ends a cleared run; the week's pick, the unlocks and the score count it
  const end = walk('twenty', 'riverbank', prng(20), {safe: true, res: r=> r in rounds ? rounds[r] : true, stopAt: run=> run.pending && run.pending.k === 'end'}).run;
  ok(end.pending.k === 'end' && end.round === 20 && !end.over, 'round 20 survived: rest or walk on');
  ok(!R.choose(ctx, end, {pick: 'x'}) && !R.choose(ctx, end, {pick: 0}), 'only rest or endless');
  const rest = clone(end); ok(R.choose(ctx, rest, {pick: 'rest'}, 9) && rest.over === 'cleared' && !rest.pending, 'Rest here: the run is cleared');
  const meta = R.newMeta(); ok(R.finishRun(meta, rest, 700) && meta.n.clears === 1 && meta.pick && meta.pick.o.length === 3, 'a cleared round run counts a clear and the week\'s pick');
  eq(meta.unlocks, ['act1', 'act2', 'clear'], 'rounds 5, 10, 20 survived unlock act1, act2, clear');
  ok(R.score(rest) === 1000 * 20 + 100 * 17 + rest.hp, 'the score: 1,000 a round survived, 100 a win, the Heart left (' + R.score(rest) + ')');
  const quit = clone(W20.run); ok(R.abandon(quit, 9) && quit.over === 'cleared', 'leaving Endless keeps the clear');
}

// ---- 6. the Heart falls; the EXA-Q1 switch (R.EX.LOSS_LIMIT) ends a run on its Nth loss instead
{
  const {run, seen} = walk('fall', 'skyward', prng(6), {res: ()=> false});
  ok(run.over === 'fell' && run.hp === 0 && !run.pending && R.survived(run) === seen.fights.length - 1 && run.losses === seen.fights.length, 'every fight lost: the Heart falls (' + seen.fights.length + ' fights)');
  ok(!R.fightDone(ctx, run, true, 0) && !R.choose(ctx, run, {pick: 0}) && !R.abandon(run), 'a fallen run takes nothing more');
  const m = R.newMeta(); R.finishRun(m, run, 700); ok(m.n.clears === 0 && !m.pick, 'a fallen run is no clear');
  ok(R.score(run) === 1000 * R.survived(run) + Math.max(0, run.hp), 'its score');
  const keep = R.EX.LOSS_LIMIT;
  try{
    R.EX.LOSS_LIMIT = 1; const b = walk('rule-b', 'bogland', prng(7), {safe: true, res: r=> r !== 2}).run;
    ok(b.over === 'fell' && b.hp === R.EX.HP - 5 && b.losses === 1 && b.wins === 1, 'reading b: the first loss ends the run, the Heart left (' + b.hp + ')');
    R.EX.LOSS_LIMIT = 3; const c = walk('rule-c', 'bogland', prng(8), {safe: true, res: r=> ![2, 4, 7].includes(r)}).run;
    ok(c.over === 'fell' && c.losses === 3 && c.wins + c.draws === 4, 'reading c: the third loss ends it');
  } finally { R.EX.LOSS_LIMIT = keep; }
  ok(R.EX.LOSS_LIMIT === 0, 'the default reading a: only the Heart ends a run');
}

// ---- 7. Merge: at any stop, a copy onto its twin, every copy +1 level, above the floor, up to Level 10; logged; never in a fight or on a v 2 run
{
  const run = R.newRun('merge', 'riverbank', 1, V); R.fightDone(ctx, run, true, 0, 1);
  ok(!R.choose(ctx, run, {merge: 'water-vole'}), 'no merge at the floor (16 cards)');
  run.army['beaver-builder']++; const p0 = JSON.stringify(run.pending), log0 = run.log.length;
  ok(R.choose(ctx, run, {merge: 'water-vole'}, 2) && run.army['water-vole'] === 2 && run.levels['water-vole'] === 2 && R.armySize(run) === 16, 'a merge: 3 copies -> 2 at Level 2');
  ok(JSON.stringify(run.pending) === p0, 'the stop stays open');
  eq(run.log.slice(log0), [{merge: 'water-vole'}], 'the merge is logged');
  run.army['beaver-builder']++; ok(R.armySize(run) > run.floor, 'above the floor again (each refusal below has one cause)');
  ok(!R.choose(ctx, run, {merge: 'river-dolphin'}), 'no merge of a single copy');
  run.levels['water-vole'] = D.MERGE_MAX; ok(!R.choose(ctx, run, {merge: 'water-vole'}), 'no merge at Level ' + D.MERGE_MAX);
  const v2 = R.newRun('merge', 'riverbank', 1), kinds = new Set(); v2.army['beaver-builder']++; v2.shells = 500;
  for(let i = 0; i < 60 && !v2.over; i++){ const p = v2.pending;
    if(!p){ R.enter(ctx, v2, R.reachable(v2)[i % R.reachable(v2).length].lane); continue; }
    const s2 = JSON.stringify(v2); kinds.add(p.k); ok(!R.choose(ctx, v2, {merge: 'water-vole'}) && JSON.stringify(v2) === s2, 'a v 2 run has no Merge (' + p.k + ')');
    if(p.k === 'fight') R.fightDone(ctx, v2, true, v2.hp); else if(!R.choose(ctx, v2, p.k === 'camp' ? {pick: 'rest'} : p.k === 'event' ? {pick: 1} : p.k === 'steps' ? {skip: true} : {leave: true})) R.choose(ctx, v2, {pick: 0, card: 'water-vole'}); }
  ok(kinds.size >= 4, 'tried at ' + [...kinds]);
}

// ---- 8. the choice log: replay from (seed, starter) rebuilds the run, part-way or whole; a forged entry is refused
{
  let n = 0;
  for(let s = 0; s < 60; s++){
    const st = R.STARTERS[s % 3].id, cut = s % 4 === 0 ? 7 + s % 9 : null;
    const {run} = walk('log' + s, st, prng('log' + s), {endless: s % 2 === 0, safe: s % 3 === 0, stopAt: cut ? r=> r.round === cut : r=> r.round === 24});
    const back = R.replay(ctx, 'log' + s, st, run.log);
    if(back && JSON.stringify(core(back)) === JSON.stringify(core(run))) n++; else eq(core(back), core(run), 'log' + s + ': the replay rebuilds the run');
  }
  ok(n === 60, 'the replay rebuilt ' + n + '/60 runs (whole, part-way, fallen, Endless)');
  const {run} = W20, log = run.log;
  eq(core(R.replay(ctx, 'twenty', 'riverbank', log)), core(run), 'the 20-round walk replays');
  ok(R.replay(ctx, 'twenty', 'skyward', log) === null || JSON.stringify(core(R.replay(ctx, 'twenty', 'skyward', log))) !== JSON.stringify(core(run)), 'another starter does not give this run');
  const forge = (fn)=>{ const l = clone(log); fn(l); return R.replay(ctx, 'twenty', 'riverbank', l); };
  const firstPick = log.findIndex(e=> e && typeof e === 'object' && Number.isInteger(e.pick));
  ok(forge(l=> l[firstPick].pick = 7) === null, 'a pick the model never offered is refused');
  ok(forge(l=> l.splice(1, 0, {merge: 'water-vole'})) === null, 'a merge at the floor is refused');
  // a single-copy merge where every other rule would allow one: the army above the floor, a stop open, the card under Level 10
  let above = null;
  for(let k = 1; k <= log.length && !above; k++){ const r = R.replay(ctx, 'twenty', 'riverbank', log.slice(0, k));
    const one = r && r.pending && r.pending.k !== 'fight' && R.armySize(r) > r.floor ? Object.keys(r.army).sort().find(id=> r.army[id] === 1 && r.levels[id] < D.MERGE_MAX) : null;
    if(one) above = {k, one}; }
  ok(above && forge(l=> l.splice(above.k, 0, {merge: above.one})) === null, 'a merge of a single copy above the floor is refused (' + JSON.stringify(above) + ')');
  ok(forge(l=> l.splice(1, 0, 'w')) === null, 'a fight result where no fight waits is refused');
  ok(forge(l=> l[0] = 'x') === null && forge(l=> l[0] = 5) === null, 'an unknown entry is refused');
  ok(R.replay(ctx, 'twenty', 'riverbank', 'not a log') === null && R.replay(ctx, 'twenty', 'nobody', []) === null, 'no log or no starter: null');
  const fakeWin = forge(l=> l[2] = 'w'); ok(!fakeWin || JSON.stringify(core(fakeWin)) !== JSON.stringify(core(run)), 'a changed result never gives the same end state');
  // the same seed and answers give the same run and the same log
  eq(core(walk('twin', 'bogland', prng(9)).run), core(walk('twin', 'bogland', prng(9)).run), 'the same seed and answers give the same run');
}

// ---- 9. saves: a v 2 save loads and plays on its map to its end; a v 3 save round-trips; a broken v 3 save is refused
{
  const v2 = R.newRun('old-save', 'riverbank', 1), pr = prng('old'), pick = a=> a[Math.floor(pr() * a.length)];
  for(let i = 0; i < 4 && !v2.over; i++){ const p = v2.pending; if(!p) R.enter(ctx, v2, pick(R.reachable(v2)).lane); else if(p.k === 'fight') R.fightDone(ctx, v2, true, v2.hp); else R.choose(ctx, v2, p.k === 'act' || p.k === 'shop' ? {leave: true} : p.k === 'camp' ? {pick: 'rest'} : p.k === 'event' ? {pick: 1} : {skip: true}); }
  const raw = JSON.stringify({meta: R.newMeta(), run: v2}), loaded = R.parseSave(raw).run;
  ok(loaded && loaded.v === 2 && !('log' in loaded) && !('round' in loaded), 'a v 2 save loads as a v 2 run');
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
  ok(!('log' in loaded), 'a v 2 run keeps no log');
  const v3 = W20.run, again = R.parseSave(JSON.stringify({meta: R.newMeta(), run: v3})).run; eq(again, v3, 'a v 3 save round-trips');
  eq(R.parseSave(R.mergeSave(JSON.stringify({meta: R.newMeta(), run: v3}), JSON.stringify({meta: R.newMeta(), run: null}))).run, v3, 'a v 3 save survives the cloud merge');
  const broken = clone(v3); delete broken.log; ok(R.parseSave(JSON.stringify({run: broken})).run === null, 'a v 3 save without its log is refused');
  const broken2 = clone(v3); broken2.round = 'x'; ok(R.parseSave(JSON.stringify({run: broken2})).run === null, 'a v 3 save with a bad round is refused');
}

console.log(`expasync2-2026-12-24: ${checks - fails}/${checks} checks passed`);
if(fails) process.exit(1);
