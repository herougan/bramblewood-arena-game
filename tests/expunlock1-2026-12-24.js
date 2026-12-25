// 2026-12-24 (package EXPUNLOCK1; docs/design/expunlock1-2026-12-24.md): Expedition progress in bramblewood-exprogress.js and canonical/expedition-progress.json:
//   the data (an item on every Level 2-100, ids and names clear of canonical/cosmetics.json, one default per new look, titles that fit a chip, real leaders
//   and cards); the curve and its pace (a level a week at 3 runs a week, Level 100 in about 5 months at 10 a week); a run's XP and Fresh Tracks once a day;
//   a run counted once; unlocks by task; locked cards never a starter's or an Act 1 card, every act keeps each rarity band; the run record (streaks skip
//   a goals-only boss); achievements; the history; the Trail Tree (marks, branches, crown, month items, rollover); the cloud merge; the save's cleaning.
//   Also reads bramblewood-rogue.js (card pools, starters), bramblewood-ghosts.js, bramblewood-budget.js, canonical/cards.json, canonical/map-pools.json.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const H = require('./lib/harness.js');
const P = require(path.join(ROOT, 'bramblewood-exprogress.js'));
const R = require(path.join(ROOT, 'bramblewood-rogue.js'));
const B = require(path.join(ROOT, 'bramblewood-budget.js'));
const D = P.DATA, COS = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/cosmetics.json'), 'utf8'));

let fails = 0, checks = 0;
function ok(cond, msg){ checks++; if(!cond){ fails++; console.log('FAIL ' + msg); } }
function eq(a, b, msg){ ok(JSON.stringify(a) === JSON.stringify(b), msg + ': ' + JSON.stringify(a).slice(0, 200) + ' vs ' + JSON.stringify(b).slice(0, 200)); }
const clone = x=> JSON.parse(JSON.stringify(x));
const defs = H.loadCardDefs();
const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
const i0 = app.indexOf('const CONQUEST_MAPS = ['), j0 = app.indexOf('\n];', i0);
const CONQUEST_MAPS = eval(app.slice(i0 + 'const CONQUEST_MAPS = '.length, j0 + 2));
const POOLS = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/map-pools.json'), 'utf8')).maps;
const poolOf = id=> [...new Set([].concat((POOLS[id] || {}).cards || [], (POOLS[id] || {}).special || []))];
const ctx = {defs, road: R.roadFrom(CONQUEST_MAPS.filter(m=> !m.sub), poolOf)};
const dayOf = (y, m, d)=> Date.UTC(y, m - 1, d) / 864e5; // the app's dungeonDayIndex for a calendar date
const rank = r=> B.rankOf(r);
// a finished-run record with defaults (the fields recordOf writes)
let nid = 0;
const rec = o=> Object.assign({id: 'r' + (++nid), day: dayOf(2027, 1, 10), at: nid, leader: 'wandering-traveller', twist: 'sunlit', over: 'fell', finished: 1, cleared: 0,
  wins: 0, losses: 3, draws: 0, hearts: 0, bossWon: 0, goals: 0, missions: 0, artefacts: 0, merges: 0, mergeMax: 0, army: 12, commons: 0, streak: 0, opening: 0}, o);

// ---- the data
{
  const items = D.items, ids = items.map(it=> it.id), have = new Set(), names = new Set(), cats = new Set(Object.keys(COS.categories).concat(Object.keys(D.categories)));
  Object.keys(COS.categories).forEach(c=> COS.categories[c].items.filter(it=> !ids.includes(it.id)).forEach(it=>{ have.add(it.id); names.add(c + '|' + it.name.toLowerCase()); }));
  eq(ids.length, new Set(ids).size, 'item ids are unique');
  ok(items.every(it=> /^[a-z-]+:[a-z0-9-]+$/.test(it.id) && it.id.split(':')[0] === it.category && cats.has(it.category)), 'ids are category:slug in a known category');
  eq(ids.filter(id=> have.has(id)), [], 'no id taken from the game\'s own cosmetics');
  eq(items.filter(it=> names.has(it.category + '|' + it.name.toLowerCase())).map(it=> it.id), [], 'no name taken from the game\'s own cosmetics');
  const pairs = items.map(it=> it.category + '|' + it.name); eq(pairs.length, new Set(pairs).size, 'names unique within a category');
  ok(items.every(it=> typeof it.look === 'string' && it.look.length > 4 && typeof it.glyph === 'string' && it.glyph && COS.rarityOrder.includes(it.rarity)), 'every item has a look, a glyph and a rarity');
  eq(items.filter(it=> it.category === 'title' && it.name.length > 24).map(it=> it.name), [], 'titles fit a chip (24 characters)');
  ok(items.filter(it=> it.category === 'name-effect').every(it=> it.fx && ['gradient', 'flicker', 'dance', 'jiggle'].includes(it.fx.kind)), 'name effects use the TEXTFX1 kinds');
  Object.keys(D.categories).forEach(c=> eq(items.filter(it=> it.category === c && it.source.kind === 'default').length, 1, c + ' has one default'));
  ok(items.every(it=> it.source.kind === 'default' || (it.source.kind === 'expedition' && ['level', 'achievement', 'tree'].includes(it.source.from))), 'sources are the default or the Expedition');
  const lv = items.filter(it=> it.source.from === 'level').map(it=> it.source.level).sort((a, b)=> a - b);
  eq(lv, Array.from({length: 99}, (_, i)=> i + 2), 'one item on every Level 2-100');
  const byL = {}; items.forEach(it=>{ if(it.source.from === 'level') byL[it.source.level] = it; });
  ok(Object.keys(byL).every(L=> L == 2 || rank(byL[L].rarity) >= rank(byL[L - 1].rarity)), 'Level items never drop in rarity');
  eq(byL[100].rarity, 'unique', 'Level 100 pays the Unique frame');
  ok([10, 20, 30, 40, 50, 60, 70, 80, 90, 100].every(L=> byL[L].category === 'ex-badge-frame'), 'a new Level frame every 10 levels');
  // achievements
  const A = D.achievements, aids = A.map(a=> a.id);
  eq(aids.length, new Set(aids).size, 'achievement ids are unique'); eq(A.length, 31, '31 achievements');
  ok(A.every(a=> [1, 2, 3].includes(a.tier) && a.icon && a.name && a.desc && (!a.item || ids.includes(a.item))), 'achievements have a medal, words and real items');
  ['clear1', 'clear5', 'relics12', 'boons5'].forEach(id=> ok(aids.includes(id) && A.find(a=> a.id === id).item, 'the Ledger milestone ' + id + ' pays an item'));
  const recFields = Object.keys(P.recordOf({id: 'x', over: 'fell', hearts: 0}, defs)).concat(['fresh']);
  const counters = Object.keys(P.newProgress().n).concat(['leaders', 'bundles', 'twists', 'clearLeaders']);
  const ruleOk = r=> r.run ? Object.keys(r.run).every(k=> recFields.includes(k)) : r.mastery ? rank(r.mastery) > 0 : r.ledger ? ['relics', 'boons'].includes(r.ledger) && r.at > 0 : counters.includes(r.n) && r.at > 0;
  ok(A.every(a=> ruleOk(a.rule)), 'achievement rules read known counters and record fields');
  eq(A.find(a=> a.id === 'ex-full-caravan').rule.at, D.leaders.length, 'Full Caravan = every leader');
  eq(A.find(a=> a.id === 'ex-nothing-black').rule.at, D.bundles.length, 'Nothing Left Black = every bundle');
  // leaders: Natural Leaders, Rare to Super Rare; the first is free, the 2nd after one finished run (owner 12-24 17:09)
  const L = D.leaders; eq(L.length, 6, '6 leaders');
  ok(L.every(l=> defs[l.id] && (defs[l.id].effects || {}).leader && rank(defs[l.id].rarity) >= 3 && rank(defs[l.id].rarity) <= 5), 'leaders are Leader cards, Rare to Super Rare');
  ok(L[0].task === null && L.slice(1).every(l=> l.task && ruleOk(l.task)), 'the first leader is free, the rest have tasks');
  eq(L[1].task, {n: 'finished', at: 1}, 'the 2nd leader comes after one finished run');
  if(R.LEADERS) eq(L.map(l=> l.id).sort(), Object.keys(R.LEADERS).sort(), 'the roster is the model\'s leaders');
  // bundles: real cards in the Expedition's pools, never a leader, a starter's card or an Act 1 card (the start offers)
  const cards = [].concat(...D.bundles.map(b=> b.cards)), acts = [1, 2, 3, 4].map(a=> R.cardPool(ctx, a)), all = new Set([].concat(...acts));
  eq(D.bundles.length, 10, '10 bundles'); ok(D.bundles.every(b=> b.cards.length === 3 && b.task && ruleOk(b.task) && b.name && b.line), 'each bundle: 3 cards, a task, a name and a line');
  eq(cards.length, new Set(cards).size, 'no card in two bundles');
  eq(cards.filter(id=> !all.has(id)), [], 'every locked card is in the Expedition\'s pools');
  eq(cards.filter(id=> acts[0].includes(id)), [], 'no locked card is an Act 1 card');
  const starterIds = new Set([].concat(...R.STARTERS.map(s=> Object.keys(s.deck))));
  eq(cards.filter(id=> starterIds.has(id) || (defs[id].effects || {}).leader), [], 'no locked card is a starter card or a leader');
  const locked = P.lockedCards(P.newProgress());
  eq(locked, cards.slice().sort(), 'a new player has all 30 locked');
  acts.forEach((ids, i)=>{ const left = P.filterPool(ids, locked), n = (a, r)=> a.filter(id=> rank(defs[id].rarity) === r).length;
    [1, 2, 3].forEach(r=> ok(n(left, r) >= Math.min(3, n(ids, r)), `act ${i + 1}: the locks leave 3+ cards of rank ${r} (${n(left, r)} of ${n(ids, r)})`)); });
  // the Trail Tree's months and tasks
  for(let m = 1; m <= 12; m++){ const key = '2027-' + String(m).padStart(2, '0'), M = D.tree.months[key];
    ok(M && M.theme && ['trunk4', 'trunk7', 'trunk10', 'crown'].every(k=> ids.includes(M.items[k])), 'the Trail Tree has ' + key + ' with its 4 items'); }
  ok(D.tree.tasks.every(t=> t.rule.sum ? recFields.includes(t.rule.sum) : t.rule.runs ? Object.keys(t.rule.runs).every(k=> recFields.includes(k)) : ['leader', 'twist'].includes(t.rule.distinct)), 'tree tasks read record fields');
  eq(D.tree.trunk.filter(t=> t.item).map(t=> t.item), ['trunk4', 'trunk7', 'trunk10'], 'the trunk pays the month\'s items at nodes 4, 7 and 10');
}

// ---- the curve and its pace
{
  eq([P.needOf(1), P.needOf(2), P.needOf(19), P.needOf(20), P.needOf(99)], [200, 250, 1100, 1150, 1940], 'XP per level');
  let total = 0; for(let L = 1; L < 100; L++) total += P.needOf(L);
  eq(total, 135950, 'XP to Level 100');
  eq([P.levelOf(0).level, P.levelOf(199).level, P.levelOf(200).level, P.levelOf(449).level, P.levelOf(450).level], [1, 1, 2, 2, 3], 'levels from XP');
  eq(P.levelOf(total - 1).level, 99, 'one XP short of 100'); eq(P.levelOf(total).level, 100, 'Level 100'); eq(P.levelOf(total * 3).level, 100, 'Level 100 is the cap');
  eq(P.levelOf(total * 3).need, 0, 'nothing to need at the cap');
  // a run's wins under the 16:08 rules (3 hearts, a heart back on the 3rd win, won at 10) at a 50% match win rate; 0.6 boss goals and 3.4 missions a run
  // (60 bot-walked runs on EXPASYNC2B's model at 50%, 2026-12-24; docs/design/expunlock1-2026-12-24.md section 2)
  const wins = p=>{ const memo = new Map(), go = (w, h, hd)=>{ const k = [w, h, hd].join(); if(memo.has(k)) return memo.get(k); let o;
      if(h === 0 || w === 10) o = [[w, 1]]; else { o = []; go(w + 1, (w + 1 === 3 && !hd) ? Math.min(3, h + 1) : h, hd || w + 1 === 3).forEach(([x, q])=> o.push([x, p * q])); go(w, h - 1, hd).forEach(([x, q])=> o.push([x, (1 - p) * q])); }
      memo.set(k, o); return o; };
    return go(0, 3, false); };
  const W = wins(0.5), mean = f=> W.reduce((a, [w, q])=> a + q * f(w), 0);
  const E = mean(w=> P.runXp({finished: 1, cleared: w === 10 ? 1 : 0, wins: w}).total) + 0.6 * D.xp.goal + 3.4 * D.xp.mission, marks = mean(w=> w * D.tree.marks.win + D.tree.marks.finish);
  // a week: the runs plus the Trail Tree trunk nodes a month's marks reach (no task nodes, no achievements: they come on top)
  const trunkXp = runsWeek=> D.tree.trunk.filter(t=> t.at <= runsWeek * 52 / 12 * marks).reduce((a, t)=> a + t.xp, 0) * 12 / 52;
  const casual = 3 * 2 * E + trunkXp(3), regular = 7 * 2 * E + 3 * E + trunkXp(10);
  ok(casual >= P.needOf(99), `3 runs a week (each the day's first) earn a level a week even at Level 99 (${casual.toFixed(0)} >= ${P.needOf(99)})`);
  ok(total / regular <= 26, `10 runs a week reach Level 100 within 26 weeks (${(total / regular).toFixed(1)})`);
  ok(total / casual >= 40 && total / casual <= 70, `3 runs a week reach Level 100 in 40-70 weeks (${(total / casual).toFixed(1)})`);
}

// ---- a run's XP, the record, Fresh Tracks, counted once
{
  eq(P.runXp(rec({wins: 0})).total, 100, 'a finished run with no win: 100');
  eq(P.runXp(rec({wins: 10, cleared: 1, over: 'cleared', goals: 2, missions: 3})).total, 100 + 500 + 50 + 45 + 200, 'a won run');
  eq(P.runXp(rec({wins: 3, finished: 0, over: 'left'})).total, 150, 'a left run: its wins only');
  eq(P.runXp(rec({wins: 2, fresh: 1})).total, 400, 'Fresh Tracks doubles the run');
  // the record from a v 4 run: the boss is the fight after round 5; a goals-only boss stays out of the streaks
  const run = {id: 'seed@1', over: 'cleared', hearts: 2, wins: 10, losses: 2, draws: 1, day: 20830, updatedAt: 99, leader: 'wolfsbane-alpha', twist: 'moonlit', mdone: 3,
    relics: ['purse', 'acorn', 'twine'], army: {'water-vole': 2, 'muskrat-reedgatherer': 3, 'beaver-builder': 1}, patches: {'water-vole': {merged: 2}, 'beaver-builder': {merged: 1}},
    boss: {won: false, met: ['keep3', 'wall']}, log: [{pick: 0}, {cards: []}, 'w', 'w', 'd', {pick: 1}, 'w', {fight: 'w', facts: {}}, {fight: 'l', facts: {}}, 'w', 'l', 'w', 'w', 'l', 'w', 'w', 'w']};
  // fights: r1 w, r2 w, r3 d, r4 w, r5 w, the boss l, r6 w, r7 l, r8 w, r9 w, r10 l, r11 w, r12 w, r13 w
  const r = P.recordOf(run, defs);
  eq([r.finished, r.cleared, r.wins, r.hearts, r.goals, r.bossWon, r.missions, r.artefacts, r.merges, r.mergeMax, r.army], [1, 1, 10, 2, 2, 0, 3, 3, 3, 2, 6], 'record fields');
  eq([r.opening, r.streak], [5, 5], 'the opening run and the best streak skip the goals-only boss (6th fight) and draws');
  const r2 = P.recordOf(run, defs, {bossCounts: true}); eq([r2.opening, r2.streak], [4, 4], 'a boss that counts breaks the streak where it lost');
  const run3 = clone(run); run3.log = [{pick: 0}, 'w', 'w', 'd', 'w', 'w', 'l', 'w', 'w', 'w', 'w', 'w', 'w', 'l']; // the boss (6th fight) lost, 10 wins, then a loss in Endless
  eq(P.recordOf(run3, defs).opening, 10, 'ten wins before a loss once the boss is no match');
  eq(P.recordOf(run3, defs, {bossCounts: true}).opening, 4, 'a counted boss loss ends the opening (4 wins before it)');
  eq(r.commons, ['water-vole', 'muskrat-reedgatherer', 'beaver-builder'].every(id=> rank(defs[id].rarity) <= 1) ? 1 : 0, 'commons-only read from the cards');
  ok(P.recordOf(Object.assign(clone(run), {over: null}), defs) === null, 'a run still going has no record');
  ok(P.recordOf({id: 'v2', over: 'fell', hp: 0}, defs) === null, 'a map run (no hearts) has no record');
  // Fresh Tracks: the day's first finished run; a left run never spends it (EXU-1 b)
  const p = P.newProgress(), d1 = dayOf(2027, 1, 10);
  const a1 = P.apply(p, rec({finished: 0, over: 'left', wins: 1}), {day: d1}); ok(!a1.fresh && a1.run.total === 50, 'a left run: no Fresh Tracks, its wins only');
  const a2 = P.apply(p, rec({wins: 2}), {day: d1}); ok(a2.fresh && a2.run.total === 400, 'the first finished run of the day doubles');
  const a3 = P.apply(p, rec({wins: 2}), {day: d1}); ok(!a3.fresh && a3.run.total === 200, 'the second does not');
  const a4 = P.apply(p, rec({wins: 2}), {day: d1 + 1}); ok(a4.fresh, 'the next day doubles again');
  eq(p.n.fresh, 2, 'two Fresh Tracks days counted');
  // a leader id is a key: prototype names never reach Object.prototype or the Object constructor
  const pp = P.newProgress();
  ['__proto__', 'constructor', 'prototype', 'hasOwnProperty', 'toString'].forEach((L, i)=> P.apply(pp, rec({leader: L, wins: 3, over: 'cleared', cleared: 1, day: d1 + i}), {day: d1 + i}));
  ok(({}).runs === undefined && ({}).clears === undefined && Object.runs === undefined && Object.prototype.best === undefined, 'no prototype touched by a leader id');
  ok(!Object.prototype.hasOwnProperty.call(pp.leaders, '__proto__') && Object.getPrototypeOf(pp.leaders) === Object.prototype, '__proto__ is refused as a leader');
  eq(pp.leaders.constructor, {runs: 1, clears: 1, best: 3}, '"constructor" is an own plain entry');
  eq(P.parse(JSON.stringify(pp)).leaders, pp.leaders, 'the leaders survive a save round-trip');
  const zz = P.normProgress(JSON.parse('{"leaders": {"__proto__": {"runs": 5}, "constructor": {"runs": 2}}}'));
  ok(({}).runs === undefined && zz.leaders.constructor.runs === 2 && Object.getPrototypeOf(zz.leaders) === Object.prototype, 'a cloud save with prototype names is cleaned');
  const mm = P.parse(P.mergeProgress(JSON.stringify(pp), JSON.stringify(P.newProgress()))); eq(mm.leaders.constructor.runs, 1, 'the merge keeps a "constructor" entry and touches no prototype');
  // counted once
  const q = P.newProgress(), once = rec({wins: 4}), s1 = P.apply(q, once, {day: d1}), snap = clone(q);
  ok(s1 && P.apply(q, once, {day: d1}) === null, 'a run is counted once'); eq(q, snap, 'counting it again changes nothing');
  // the first run: Level 3, First Steps, the 2nd leader, two items
  eq([s1.xp, s1.nodes, s1.levelFrom, s1.levelTo, s1.ach, s1.leaders], [600 + 100 + 100, ['trunk1'], 1, 4, ['ex-first-steps'], ['gold-throat-elder']],
    'a first run with 4 wins: 600 (Fresh Tracks) + the tree\'s first node + First Steps = Level 4, and Gold-throat Elder');
  eq(s1.items.slice(-3), ['ex-heart:acorn-hearts', 'title:day-tripper', 'ex-tally:pebble-tally'], 'the Level 2, 3 and 4 items');
  eq(q.hist[0].id, once.id, 'the run is the last run'); eq(q.hist[0].xp, s1.xp, 'the history keeps its XP');
}

// ---- unlocks by task, pools
{
  const p = P.newProgress(), open = ()=> P.leaderRoster(p).filter(l=> l.unlocked).map(l=> l.id);
  eq(open(), ['wandering-traveller'], 'a new player: the Wandering Traveller only');
  ok(P.leaderRoster(p).every(l=> l.unlocked || (l.need > 0 && l.have === 0)), 'locked leaders show their task and 0 progress');
  let day = dayOf(2027, 2, 1);
  const s = P.apply(p, rec({wins: 7, day}), {day}); eq(s.leaders.sort(), ['gold-throat-elder', 'legate-of-rivergate'], '7 wins in a finished run: Gold-throat Elder and the Legate');
  ok(s.bundles.includes('now-you-see-me') && s.bundles.includes('ink-and-echo'), '7 wins open the 6-win and the 5-wins-in-a-run bundles');
  const bit = P.lockedCards(p); ok(!bit.includes('fawn-scout') && bit.includes('siege-rhino'), 'opened cards leave the locked list');
  eq(P.filterPool(['fawn-scout', 'siege-rhino', 'water-vole'], bit), ['fawn-scout', 'water-vole'], 'the pool drops only locked cards');
  for(let i = 0; i < 12; i++){ day++; P.apply(p, rec({wins: 10, cleared: 1, over: 'cleared', hearts: 1, goals: 3, missions: 2, day}), {day}); }
  eq(open().length, 6, 'every leader opens'); eq(P.lockedCards(p), [], 'every card opens');
  eq(P.bundlesView(p).filter(b=> b.unlocked).length, 10, 'the bundles view agrees');
  eq(P.unlockedFor(p, ['a', 'b']), {}, 'everything open: the model gets no lists (all of each kind)');
}

// ---- the model's input (EXPASYNC3 newRun {unlocked: {leaders, cards}}), the 4 columns, XP from outside a run
{
  const pool = [...new Set([].concat(...[1, 2, 3, 4].map(a=> R.cardPool(ctx, a))))], fresh = P.newProgress(), u = P.unlockedFor(fresh, pool);
  eq(u.leaders, ['wandering-traveller'], 'a new player offers the Wandering Traveller only');
  eq(u.cards.length, pool.length - 30, 'the pool less the 30 locked cards'); ok(u.cards.every(id=> !P.lockedCards(fresh).includes(id)), 'no locked card in the allow-list');
  ok(JSON.stringify(u.cards) === JSON.stringify(u.cards.slice().sort()), 'sorted, as the model keeps it');
  const bytes = JSON.stringify(u).length; ok(bytes < 6000, `the allow-list a snapshot carries stays under 6,000 bytes (${bytes}; SNAP.MAX is 12,000)`);
  if(R.unlockedOf) eq(R.unlockedOf(u), u, 'the model keeps the input as given');
  if(R.newRun && R.ROUND_V >= 4 && R.unlockedOf){ const run = R.newRun('s', null, 0, R.ROUND_V, dayOf(2027, 1, 10), {unlocked: u}); eq(run.pending.o, ['wandering-traveller'], 'the model offers only the open leader'); }
  // the pick's 4 columns: the offer (unlocked, the day's order), then black locked leaders in unlock order
  const cols = (prog, offer)=> offer.concat(P.leaderRoster(prog).filter(l=> !l.unlocked).map(l=> l.id)).slice(0, 4);
  eq(cols(fresh, u.leaders), ['wandering-traveller', 'gold-throat-elder', 'wolfsbane-alpha', 'wandering-mage'], 'a new player: 1 open column and 3 black');
  // XP from outside a run (the Expedition rank's rewards)
  const q = P.newProgress(), g = P.addXp(q, 450); eq([g.levelFrom, g.levelTo, g.items], [1, 3, ['ex-heart:acorn-hearts', 'title:day-tripper']], 'addXp: Level 3 and its items');
  eq(P.addXp(q, -50).xp, 0, 'no negative XP');
}

// ---- achievements
{
  const p = P.newProgress(), day = dayOf(2027, 3, 3);
  const s = P.apply(p, rec({over: 'cleared', cleared: 1, wins: 10, losses: 0, hearts: 3, opening: 10, goals: 3, bossWon: 1, commons: 1}), {day, mastery: {'wandering-traveller': 'rare'}, ledger: {relics: 12, boons: 2}});
  ['ex-first-steps', 'clear1', 'ex-not-a-scratch', 'ex-ten-for-ten', 'ex-hat-trick', 'ex-boss-toppler', 'ex-commoner', 'ex-fond', 'relics12'].forEach(id=> ok(s.ach.includes(id), 'earned ' + id));
  ['ex-by-a-whisker', 'ex-wandering-one', 'boons5', 'ex-full-caravan'].forEach(id=> ok(!s.ach.includes(id), 'not yet ' + id));
  ['title:homecomer', 'name-effect:perfect-ten', 'board-frame:curio-cabinet'].forEach(id=> ok(s.items.includes(id), 'the achievement item ' + id));
  const medals = s.ach.reduce((a, id)=> a + D.xp.medal[D.achievements.find(x=> x.id === id).tier], 0);
  const nodeXp = s.nodes.reduce((a, id)=> a + D.tree.trunk[Number(id.slice(5)) - 1].xp, 0); eq(s.nodes, ['trunk1'], '12 marks reach the first node');
  eq(s.xp, s.run.total + medals + nodeXp, 'achievements pay their medal XP on top of the run and the tree');
  const s2 = P.apply(p, rec({over: 'cleared', cleared: 1, wins: 10, hearts: 1}), {day, mastery: {'gold-throat-elder': 'unique'}, ledger: {relics: 12, boons: 5}});
  ['ex-by-a-whisker', 'ex-wandering-one', 'boons5'].forEach(id=> ok(s2.ach.includes(id), 'then ' + id));
  ok(!s2.ach.includes('clear1'), 'an achievement is earned once');
  const v = P.achievementsView(p, {}); eq(v.find(a=> a.id === 'ex-runs-10').have, 2, 'the view counts toward Well-Worn Boots'); ok(v.find(a=> a.id === 'clear1').done, 'the view marks done');
  ok(P.itemsEarned(p).includes('title:the-wandering-one') && P.itemsEarned(p).includes('ex-heart:acorn-hearts'), 'items earned: achievements and levels');
}

// ---- the history
{
  const p = P.newProgress(); let day = dayOf(2027, 4, 1);
  for(let i = 0; i < 35; i++) P.apply(p, rec({wins: i % 9, day: day + i}), {day: day + i});
  eq(p.hist.length, D.history.keep, 'the history keeps 30 runs'); eq(p.hist[0].wins, 34 % 9, 'newest first');
  eq(p.n.bestWins, 8, 'the best wins in a run'); eq(p.leaders['wandering-traveller'].runs, 35, 'the leader\'s runs');
}

// ---- the Trail Tree
{
  eq([P.monthOf(dayOf(2027, 1, 1)), P.monthOf(dayOf(2027, 1, 31)), P.monthOf(dayOf(2027, 2, 1)), P.monthOf(dayOf(2028, 12, 31))], ['2027-01', '2027-01', '2027-02', '2028-12'], 'months from day indexes');
  const t1 = P.tasksOf('2027-05').map(t=> t.id); eq(t1, P.tasksOf('2027-05').map(t=> t.id), 'a month\'s tasks are fixed'); eq(new Set(t1).size, 6, '6 different tasks a month');
  for(let m = 1; m <= 24; m++){ const k = x=> (2027 + Math.floor((x - 1) / 12)) + '-' + String((x - 1) % 12 + 1).padStart(2, '0'), a = P.tasksOf(k(m)).map(t=> t.id), b = P.tasksOf(k(m + 1)).map(t=> t.id);
    ok(!a.some(id=> b.includes(id)), k(m) + ' and the next month share no task'); }
  const seen = {}; for(let m = 0; m < 7; m++) P.tasksOf('2027-' + String(m + 1).padStart(2, '0')).forEach(t=> seen[t.id] = (seen[t.id] || 0) + 1);
  eq(Object.values(seen).sort(), Array(D.tree.tasks.length).fill(3), 'over 7 months every task comes 3 times');
  const p = P.newProgress(), key = '2027-05', d0 = dayOf(2027, 5, 2), tasks = P.tasksOf(key);
  // marks: 1 a win, 2 a finished run
  P.apply(p, rec({wins: 4, day: d0}), {day: d0}); eq(p.month.marks, 6, '4 wins + a finished run = 6 marks'); ok(p.month.nodes.includes('trunk1'), 'trunk node 1 at 6 marks');
  // a record meeting one task (fresh off: its own sum is the task's need)
  const meet = t=>{ const r = t.rule;
    if(r.sum === 'fresh') return Array.from({length: r.n}, (_, i)=> rec({day: d0 + 10 + i})); // Fresh Tracks comes from new days, not from the record
    if(r.sum) return [rec({[r.sum]: r.n, day: d0})];
    if(r.runs) return Array.from({length: r.n}, ()=> rec(Object.assign({day: d0}, ...Object.keys(r.runs).map(k=> ({[k]: r.runs[k][0] || (r.runs[k][1] != null ? r.runs[k][1] : 0)}))))) ;
    return Array.from({length: r.n}, (_, i)=> rec({[r.distinct]: r.distinct + '-' + i, day: d0})); };
  const t5 = tasks[4]; meet(t5).forEach(x=> P.apply(p, x, {day: x.day}));
  ok(!p.month.nodes.includes('task:' + t5.id) && P.treeView(p, d0).tasks[4].have >= t5.rule.n, 'a task met on a closed branch waits');
  for(let i = 0; i < 6 && !p.month.nodes.includes('trunk6'); i++) P.apply(p, rec({wins: 30, over: 'cleared', cleared: 1, hearts: 1, day: d0}), {day: d0});
  ok(p.month.nodes.includes('trunk6') && p.month.nodes.includes('task:' + t5.id), 'the branch opens at trunk 6 and its met task completes');
  tasks.forEach(t=> meet(t).forEach(x=> P.apply(p, x, {day: x.day})));
  ok(tasks.every(t=> p.month.nodes.includes('task:' + t.id)), 'every task node done');
  for(let i = 0; i < 6 && !p.month.nodes.includes('trunk10'); i++) P.apply(p, rec({wins: 30, over: 'cleared', cleared: 1, hearts: 1, day: d0}), {day: d0});
  ok(p.month.nodes.includes('crown'), 'the crown after trunk 10 and 4+ tasks');
  const M = D.tree.months[key].items; ok(['trunk4', 'trunk7', 'trunk10', 'crown'].every(k=> p.treeItems.includes(M[k])), 'the month\'s 4 items earned');
  const v = P.treeView(p, d0); ok(v.theme === 'Mayfly Dance' && v.trunk.every(n=> n.done) && v.crown.done, 'the view shows the full tree');
  // a late record from a past month never reopens it; a new month starts empty
  const before = clone(p.month); P.apply(p, rec({wins: 5, day: dayOf(2027, 4, 30)}), {day: dayOf(2027, 4, 30)}); eq(p.month, before, 'a past month\'s run leaves the tree');
  P.apply(p, rec({wins: 1, day: dayOf(2027, 6, 1)}), {day: dayOf(2027, 6, 1)}); eq([p.month.key, p.month.marks, p.month.nodes], ['2027-06', 3, []], 'June starts empty');
  ok(p.treeItems.includes(M.crown), 'May\'s items stay earned');
  // 2026-12-25 (CRIT1-9): a month with no set of its own reuses the same month of the latest year
  const q = P.newProgress(); for(let i = 0; i < 6; i++) P.apply(q, rec({wins: 40, over: 'cleared', cleared: 1, hearts: 1, day: dayOf(2031, 3, 3)}), {day: dayOf(2031, 3, 3)});
  ok(q.month.nodes.includes('trunk10') && q.treeItems.includes(D.tree.months['2027-03'].items.trunk10), 'March 2031 pays March 2027\'s items');
  // every month from 2026-12 to 24 months on shows a theme and 4 items that exist
  const ids = new Set(D.items.map(it=> it.id));
  for(let i = 0; i <= 24; i++){ const v = P.treeView(P.newProgress(), dayOf(2026, 12 + i, 1));
    ok(v.theme && ['trunk4', 'trunk7', 'trunk10', 'crown'].every(k=> ids.has(v.items[k])), v.key + ' resolves a theme and 4 items'); }
}

// ---- the save: cleaning and the cloud merge
{
  const junk = {xp: '50', n: {wins: -3, finished: 'x'}, leaders: {'__proto__': {runs: 9}, 'Bad Id': {runs: 1}, 'gold-throat-elder': {runs: 2, clears: 1}}, ach: {nope: 1, clear1: 5},
    hist: [{id: 'a', wins: 3}, {wins: 2}, 'x'], twists: ['sunlit', 3, 'sunlit'], month: {key: '2027-1', marks: 9}, freshDay: 'y'};
  const z = P.normProgress(junk);
  eq([z.xp, z.n.wins, z.n.finished, z.freshDay, Object.keys(z.leaders), Object.keys(z.ach), z.hist.length, z.twists, z.month], [50, 0, 0, -1, ['gold-throat-elder'], ['clear1'], 1, ['sunlit'], null], 'a bad save is cleaned');
  eq(P.parse('not json'), P.newProgress(), 'unreadable text is a new save');
  const a = P.newProgress(), b = P.newProgress(), d0 = dayOf(2027, 7, 3);
  P.apply(a, rec({id: 'A1', wins: 5, day: d0}), {day: d0}); P.apply(b, rec({id: 'B1', wins: 2, day: d0, leader: 'gold-throat-elder'}), {day: d0}); P.apply(b, rec({id: 'B2', wins: 1, day: d0 + 1}), {day: d0 + 1});
  const m = P.parse(P.mergeProgress(JSON.stringify(a), JSON.stringify(b)));
  eq([m.xp, m.n.wins, m.n.finished, m.freshDay], [Math.max(a.xp, b.xp), 5, 2, d0 + 1], 'counters the larger');
  eq(m.hist.map(r=> r.id).sort(), ['A1', 'B1', 'B2'], 'histories joined by run id'); eq(Object.keys(m.leaders).sort(), ['gold-throat-elder', 'wandering-traveller'], 'leaders joined');
  eq(m.month.marks, Math.max(a.month.marks, b.month.marks), 'the same month: marks the larger');
  const c = P.newProgress(); P.apply(c, rec({id: 'C1', wins: 1, day: dayOf(2027, 8, 1)}), {day: dayOf(2027, 8, 1)});
  eq(P.parse(P.mergeProgress(JSON.stringify(a), JSON.stringify(c))).month.key, '2027-08', 'different months: the later');
  eq(P.parse(P.mergeProgress(JSON.stringify(a), JSON.stringify(a))), P.parse(JSON.stringify(a)), 'a save merged with itself is unchanged');
  eq(typeof P.merge[P.KEY], 'function', 'the merge is keyed for the progress sync');
  const legacy = P.catchUp(P.newProgress(), {n: {runs: 3, clears: 1}}); eq([legacy.n.finished, legacy.n.clears, legacy.xp], [3, 1, 0], 'earlier runs count for tasks, with no XP');
  eq(P.leaderRoster(legacy).filter(l=> l.unlocked).length, 3, 'a player who already walked keeps the 2nd leader (and the clear\'s)');
}

console.log(`expunlock1-2026-12-24: ${checks - fails}/${checks} checks passed`);
if(fails) process.exit(1);
