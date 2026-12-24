// 2026-12-24 (package EXPASYNC3; plan docs/design/expedition-async-2026-12-24.md section 3, owner 12-24 16:17): the Expedition's async layer in bramblewood-rogue.js
// on the real cards, road and map lists: a snapshot at a match's start; the log-replay check (forged armies, records, logs, versions, sizes and cards refused:
// SMART E7, 0 accepted; key order free); bots at (day, round, wins, i), deterministic and valid; the stage's pool (newest per owner, not mine, not met,
// within 2 wins, topped up with bots to 12); the pick (closest record, a player before a bot, seeded, once); and a league of bot runs fighting each other
// on the real engine (bramblewood-engine.js simulateOneMatch) through the whole loop (league() in tools/rogue/sim.js, which loads tools/lib_bramble.js).
// Also reads bramblewood-ghosts.js, bramblewood-budget.js, bramblewood-integrity.js.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const H = require('./lib/harness.js');
const R = require(path.join(ROOT, 'bramblewood-rogue.js'));
const G = require(path.join(ROOT, 'bramblewood-ghosts.js'));
const S = require(path.join(ROOT, 'tools/rogue/sim.js')); // league()

let fails = 0, checks = 0;
function ok(cond, msg){ checks++; if(!cond){ fails++; console.log('FAIL ' + msg); } }
function eq(a, b, msg){ ok(JSON.stringify(a) === JSON.stringify(b), msg + ': ' + JSON.stringify(a).slice(0, 200) + ' vs ' + JSON.stringify(b).slice(0, 200)); }
const clone = x=> JSON.parse(JSON.stringify(x));
const sortKeys = x=> Array.isArray(x) ? x.map(sortKeys) : x && typeof x === 'object' ? Object.keys(x).sort((a, b)=> a.length - b.length || (a < b ? -1 : 1)).reduce((o, k)=> (o[k] = sortKeys(x[k]), o), {}) : x; // as Postgres jsonb orders keys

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
const V = R.ROUND_V, EX = R.EX;
// a seeded player (the bots' own policy) walked to round r's match, with results res(r)
function walkTo(seed, day, r, res){ const run = R.newRun(seed, null, 1, V, day);
  for(let g = 0; g < 3000 && !run.over; g++){ const p = run.pending;
    if(p.k === 'fight'){ if(p.kind === 'fight' && p.r === r) break; R.fightDone(ctx, run, p.kind === 'boss' ? true : res(p.r), 0, 2, R.botFacts(run, true)); }
    else if(p.k === 'end') R.choose(ctx, run, {pick: 'endless'}); else ok(R.botAnswer(ctx, run), 'the bot policy answers ' + p.k); }
  return run; }

// ---- 1. the snapshot: only at a match's start; (seed, day, log) and the fighting state; small
{
  const run = R.newRun('snap', null, 1, V, 500); ok(R.snapshotOf(run) === null, 'no snapshot before the first match');
  const at6 = walkTo('snap', 500, 6, r=> r % 3 !== 0), s = R.snapshotOf(at6);
  ok(s && s.rv === R.RV && s.seed === 'snap' && s.day === 500 && s.round === 6 && Array.isArray(s.log) && s.log.length === at6.log.length, 'a snapshot at round 6\'s match');
  eq(Object.keys(s).sort(), ['rv', 'seed', 'day', 'unlocked', 'log'].concat(R.SNAP_KEYS).sort(), 'it carries the replay inputs (seed, day, unlocked, log) and the fighting state only');
  ok(!('pending' in s) && !('levels' in s) && !('shells' in s), 'no pending stop, levels or Shells');
  const at5 = walkTo('snap', 500, 5, ()=> true); R.fightDone(ctx, at5, true, 0, 2, R.botFacts(at5, true)); while(at5.pending.k !== 'fight') R.botAnswer(ctx, at5);
  ok(at5.pending.kind === 'boss' && R.snapshotOf(at5) === null, 'no snapshot at the boss (not a match)');
  const rested = clone(at6); rested.rest = 10; const rs = R.snapshotOf(rested); ok(rs.rest === 10, 'a rested run\'s snapshot carries its +10');
  const foeRun = Object.assign(clone(at6), {ranked: true, opps: []}); foeRun.pending.foe = null; ok(R.setFoe(foeRun, {owner: 'g', snap: rs}) && foeRun.pending.foe.rest === 10, 'so its ghost fights with it');
  const late = walkTo('snap-late', 501, 16, r=> r !== 4 && r !== 9), size = JSON.stringify(R.snapshotOf(late)).length;
  ok(late.round === 16 && size < R.SNAP.MAX, 'a round 16 snapshot is under 12 KB (' + size + ' B)');
}

// ---- 2. the check: real snapshots replay to themselves (key order free); forged ones are refused (E7: 0 accepted)
{
  let good = 0, n = 0;
  for(let s = 0; s < 40; s++){ const r = 2 + s % 13, run = walkTo('chk' + s, 510 + s % 5, r, x=> (x + s) % 4 !== 0), snap = R.snapshotOf(run); if(!snap) continue; n++;
    const back = R.checkSnap(ctx, snap), viaDb = R.checkSnap(ctx, sortKeys(clone(snap)));
    if(back && viaDb && back.round === r && back.wins === run.wins) good++; else ok(false, 'chk' + s + ': a real snapshot checks (' + !!back + ', ' + !!viaDb + ')'); }
  ok(n >= 38 && good === n, 'real snapshots check, as uploaded and after a database\'s key order (' + good + '/' + n + ')');
  const base = R.snapshotOf(walkTo('forge', 520, 9, r=> r !== 3)), army = Object.keys(base.army).sort();
  const forged = {
    'one more copy': s=> s.army[army[0]]++, 'a card swapped': s=>{ delete s.army[army[0]]; s.army['water-vole'] = (s.army['water-vole'] || 0) + 1; }, 'a win more': s=> s.wins++,
    'a heart more': s=> s.hearts = s.hearts % 3 + 1, 'an artefact added': s=> s.relics.push('kingsRansom'), 'stats on a card': s=> s.patches[army[1]] = {atk: 9, hp: 9, add: {}},
    'a log answer changed': s=>{ const i = s.log.findIndex((e, k)=> k > 1 && e && Number.isInteger(e.pick)); s.log[i].pick = 9; }, 'a loss turned to a win': s=>{ const i = s.log.findIndex(e=> e === 'l' || (e && e.fight === 'l')); s.log[i] = typeof s.log[i] === 'string' ? 'w' : Object.assign(s.log[i], {fight: 'w'}); },
    'a log cut short': s=> s.log.pop(), 'another seed': s=> s.seed = 'forge2', 'another day': s=> s.day = 521, 'old rules': s=> s.rv = R.RV - 1, 'new rules': s=> s.rv = R.RV + 1,
    'oversized': s=> s.pad = 'x'.repeat(R.SNAP.MAX), 'an unknown card': s=> s.army['no-such-card'] = 1, 'no log': s=> delete s.log, 'a string day': s=> s.day = '520',
    'a bad leader': s=> s.leader = 'triumvirate', 'more Health': s=>{ s.maxHp += 20; s.hp += 20; }, 'another round': s=> s.round = 10, 'a log entry of junk': s=> s.log.splice(3, 0, {pick: {x: 1}}),
  };
  let accepted = 0; Object.keys(forged).forEach(k=>{ const s = clone(base); forged[k](s); const r = R.checkSnap(ctx, s); if(r) accepted++; ok(r === null, 'forged (' + k + ') refused'); });
  ok(accepted === 0, 'E7: 0 of ' + Object.keys(forged).length + ' forged snapshots accepted');
  ok(R.checkSnap(ctx, base) !== null && R.checkSnap(ctx, null) === null && R.checkSnap(ctx, 'x') === null && R.checkSnap(ctx, []) === null, 'the base checks; not-objects do not');
  const throws = clone(base); throws.log = [{get pick(){ throw new Error('x'); }}]; ok(R.checkSnap(ctx, throws) === null, 'a snapshot that throws is refused');
}

// ---- 3. bots at (day, round, wins, i): the record asked, never fallen, valid, deterministic; different i, days and records differ
{
  let n = 0, valid = 0;
  for(let r = 1; r <= 14; r++) for(const w of [0, Math.floor((r - 1) / 2), r - 1]){ const s = R.botSnap(ctx, 530, r, w, 0); n++;
    if(s && s.round === r && s.wins === w && s.hearts >= 1 && s.bot === true && R.checkSnap(ctx, Object.assign(clone(s), {bot: undefined}))) valid++; else ok(false, 'bot (530, ' + r + ', ' + w + ') ' + JSON.stringify(s && [s.round, s.wins, s.hearts])); }
  ok(valid === n, 'bots at every round and record, valid through the check (' + valid + '/' + n + ')');
  ok(R.botSnap(ctx, 530, 5, 5, 0) === null && R.botSnap(ctx, 530, 0, 0, 0) === null, 'no bot with more wins than rounds fought');
  eq(R.botSnap(ctx, 531, 8, 4, 2), R.botSnap({defs, road: ctx.road}, 531, 8, 4, 2), 'the same bot from a fresh context: identical');
  const army = i=> JSON.stringify(R.botSnap(ctx, 532, 9, 4, i).army); ok(new Set([0, 1, 2, 3, 4, 5].map(army)).size === 6, 'six bots at one stage: six armies');
  ok(army(0) !== JSON.stringify(R.botSnap(ctx, 533, 9, 4, 0).army), 'another day, another bot');
  const tw = R.botSnap(ctx, 534, 6, 3, 0); ok(tw.twist === R.dayOf(534).twist && R.LEADERS[tw.leader] && R.dayOf(534).leaders.includes(tw.leader), 'a bot plays the day\'s twist and one of its leaders');
  const ten = R.botSnap(ctx, 535, 13, 10, 0); ok(ten && ten.wins === 10 && ten.round === 13, 'a bot past its 10th win walks on in Endless');
}

// ---- 4. the pool: rows at the stage, newest per owner, not mine, not met, within 2 wins, checked; bots fill to 12
{
  const me = Object.assign(walkTo('pool-me', 540, 7, r=> r !== 2 && r !== 5), {ranked: true}), w = me.wins;
  const row = (owner, seed, wins, at)=>{ const s = R.snapshotOf(walkTo(seed, 540, 7, r=> r <= wins ? true : 'draw')); return {owner, at, snap: s}; };
  const rows = [row('ann', 'a1', w, 5), row('ann', 'a2', w, 9), row('bob', 'b1', w - 1, 3), row('cat', 'c1', Math.max(0, w - 3), 4), row('me', 'm1', w, 6), row('dan', 'd1', w, 2)];
  rows.push({owner: 'eve', at: 7, snap: Object.assign(clone(rows[5].snap), {wins: w + 1})}); // forged
  rows.push({owner: 'fay', at: 7, snap: R.snapshotOf(walkTo('f1', 540, 6, ()=> true))}); // another stage
  rows.forEach(x=> ok(!x.snap || x.snap.round, 'row ' + x.owner));
  me.opps = [{owner: 'dan', snapshotId: null, tier: null, step: null}];
  const pool = R.poolFor(ctx, me, rows, 'me'), real = pool.filter(x=> !x.bot);
  ok(real.map(x=> x.owner).sort().join() === (Math.abs(rows[2].snap.wins - w) <= 2 ? 'ann,bob' : 'ann'), 'players: newest per owner, within 2 wins, not mine, not met, checked, this stage (' + real.map(x=> x.owner + ':' + x.snap.wins) + ')');
  ok(real.find(x=> x.owner === 'ann').snap.seed === 'a2', 'ann\'s newest row');
  ok(pool.length === R.SNAP.POOL && pool.filter(x=> x.bot).every(x=> x.snap.wins === w && x.snap.round === 7), 'bots at my round and wins fill the pool to 12 (' + pool.length + ')');
  ok(R.poolFor(ctx, me, rows, 'me', 10 + R.SNAP.DAYS * 864e5).filter(x=> !x.bot).length === 0, 'rows older than 14 days drop out');
  const many = Array.from({length: 14}, (_, i)=> ({owner: 'p' + i, at: i, snap: R.snapshotOf(walkTo('many' + i, 540, 7, r=> r !== 2 && r !== 5))}));
  const full = R.poolFor(ctx, me, many, 'me'); ok(full.length === 14 && !full.some(x=> x.bot), '12+ players in reach: no bots (' + full.length + ')');
  ok(R.poolFor(ctx, me, 'junk', 'me').length === R.SNAP.POOL && R.poolFor(ctx, me, [null, {owner: 5}, {owner: 'x', snap: 'y'}], 'me').every(x=> x.bot), 'junk rows: bots only');
}

// ---- 5. the pick: the closest record, a player before a bot, seeded; kept once in the fight
{
  const me = Object.assign(walkTo('pick-me', 541, 6, r=> r % 2 === 1), {ranked: true}), w = me.wins;
  const bot = i=> ({owner: 'bot:6:' + w + ':' + i, bot: true, snap: {wins: w}}), pl = (o, d)=> ({owner: o, snap: {wins: w + d}});
  eq(R.pickFoe(me, [bot(0), pl('far', 2), pl('near', 1), bot(1)]).bot, true, 'a bot at my record beats a player 1 win away');
  eq(R.pickFoe(me, [bot(0), pl('same', 0), bot(1)]).owner, 'same', 'a player at my record beats the bots');
  eq(R.pickFoe(me, [pl('a', 1), pl('b', -1), pl('c', 2)]).owner === 'a' || R.pickFoe(me, [pl('a', 1), pl('b', -1), pl('c', 2)]).owner === 'b', true, 'the closest group');
  const pool = R.poolFor(ctx, me, [], 'me'), x = R.pickFoe(me, pool); eq(R.pickFoe(clone(me), clone(pool)).owner, x.owner, 'the same run and pool: the same pick');
  ok(R.pickFoe(me, []) === null && R.pickFoe(me, null) === null, 'no pool, no foe');
  const before = R.snapshotOf(me), replayed = R.replay(ctx, me.seed, me.day, me.log);
  ok(R.setFoe(me, x) && me.pending.foe.owner === x.owner && me.pending.foe.army && !('log' in me.pending.foe) && me.opps.some(o=> o.owner === x.owner), 'the foe kept in the fight (its fighting state, no log); met');
  ok(!R.setFoe(me, pool[1]) && me.pending.foe.owner === x.owner, 'never a second pick');
  eq(R.snapshotOf(me), before, 'the foe is not part of the snapshot'); ok(R.checkSnap(ctx, R.snapshotOf(me)) !== null && replayed.round === me.round, 'the run still checks');
  ok(JSON.stringify(R.parseSave(JSON.stringify({run: me})).run.pending.foe) === JSON.stringify(me.pending.foe), 'a reload keeps the foe');
  R.fightDone(ctx, me, true, 0, 3, R.botFacts(me, true)); while(me.pending && me.pending.k !== 'fight') R.botAnswer(ctx, me);
  ok(me.pending.foe === null && !R.poolFor(ctx, me, [{owner: x.owner, at: 1, snap: R.snapshotOf(walkTo('x', 541, me.round, ()=> true))}], 'me').some(y=> y.owner === x.owner), 'next round: a new pick, never one already met');
}

// ---- 6. the league: bot runs through the whole loop, fighting each other's snapshots on the real engine
{
  const nodeDeck = f=>{ const m = f && CONQUEST_MAPS.find(x=> x.id === f.id), n = m && (m.nodes || []).find(x=> x.key === f.node); return (n && n.deck) || {'water-vole': 4}; };
  let fights = 0, bossFights = 0;
  const fight = (run, x)=>{ fights++; if(x && x.boss) bossFights++;
    const theirs = x && x.boss ? nodeDeck(x.boss) : x.snap.army, res = H.Engine.simulateOneMatch(defs, run.army, theirs, {rnd: H.seededRng(run.pending.seed ^ G.hashStr(x && x.owner || 'boss')), recordEvents: true});
    const hq = res.players[1].hq; return {res: res.winner === 1 ? true : res.winner === 2 ? false : 'draw', facts: R.fightFacts(res.events, 'A', {alive: H.boardCards(res.players[1]).length, hqLost: hq.maxHp - Math.max(0, hq.hp)})}; };
  const t0 = Date.now(), L = S.league(ctx, 550, 12, fight), ms = Date.now() - t0;
  ok(L.runs.length === 12 && L.runs.every(r=> r.ranked) && L.runs.every(r=> r.over === 'fell' || r.over === 'cleared'), 'every league run ends, fallen or won (' + L.runs.map(r=> r.over) + ')');
  ok(L.runs.every(r=> r.wins >= 10 ? r.over === 'cleared' : r.over === 'fell' && r.hearts === 0), 'won at 10 wins, else out of hearts');
  ok(L.runs.every(r=>{ const back = R.replay(ctx, r.seed, r.day, r.log); return back && back.over === r.over && R.SNAP_KEYS.every(k=> JSON.stringify(back[k]) === JSON.stringify(r[k])); }), 'every league run\'s log replays to its end state');
  const real = L.meets.filter(m=> !m.bot).length, byRound = {};
  L.meets.forEach(m=>{ byRound[m.round] = (byRound[m.round] || 0) + 1; });
  ok(L.meets.length >= 12 * 3 && real >= L.meets.length / 2, 'the runs mostly meet each other (' + real + ' of ' + L.meets.length + ' meetings), bots fill the rest');
  ok(L.meets.every(m=> m.foe !== m.me) && L.runs.every(r=> new Set(r.opps.map(o=> o.owner)).size === r.opps.length), 'never yourself, never the same foe twice');
  ok(bossFights >= 1 && bossFights === L.runs.filter(r=> r.boss).length && L.runs.filter(r=> r.boss).every(r=> Array.isArray(r.boss.met)), 'boss fights fought (' + bossFights + '), goals read from the engine\'s facts (' + L.runs.filter(r=> r.boss).map(r=> r.boss.met.length) + ')');
  const wins = L.runs.reduce((a, r)=> a + r.wins, 0), losses = L.runs.reduce((a, r)=> a + r.losses, 0);
  ok(wins > 0 && losses > 0, 'wins and losses both happen (' + wins + '-' + losses + ')');
  const again = S.league(ctx, 550, 12, fight); eq(again.runs.map(r=> [r.wins, r.losses, r.draws, r.round]), L.runs.map(r=> [r.wins, r.losses, r.draws, r.round]), 'the same day and fights: the same league');
  console.log('league (day 550, 12 runs, ' + fights + ' fights, ' + (ms / 1000).toFixed(1) + ' s): records ' + L.runs.map(r=> r.wins + '-' + r.losses + (r.draws ? '-' + r.draws : '')).join(' ') + '; meetings ' + real + ' players / ' + (L.meets.length - real) + ' bots; won ' + L.runs.filter(r=> r.over === 'cleared').length);
}

// ---- 7. the plug-ins (owner 17:09, for the rank / progress modules and EXPUNLOCK1): unlocked leaders and cards, ranked tier bands, casual recency, the run record
{
  const all = R.newRun('unl', null, 1, V, 560), d = R.dayOf(560);
  eq(all.pending.o, d.leaders, 'nothing given: everything unlocked, the day\'s four'); ok(all.unlocked === null && all.ranked === false, 'unlocked null, casual by default');
  const one = R.newRun('unl', null, 1, V, 560, {unlocked: {leaders: ['wandering-traveller']}}); eq(one.pending.o, ['wandering-traveller'], 'one leader unlocked: the pick offers it alone');
  const two = R.newRun('unl', null, 1, V, 560, {unlocked: {leaders: d.order.slice(-2).reverse()}}); eq(two.pending.o, d.order.slice(-2), 'two unlocked: in the day\'s order');
  const five = R.newRun('unl', null, 1, V, 560, {unlocked: {leaders: d.order.slice(0, 5)}}); eq(five.pending.o, d.order.slice(0, 4), 'five unlocked: the day\'s first four of them');
  ok(!R.choose(ctx, one, {pick: 1}) && R.choose(ctx, one, {pick: 0}) && one.leader === 'wandering-traveller', 'only an offered (unlocked) leader can be taken');
  const pool1 = R.cardPool(ctx, 1), allow = pool1.filter((id, i)=> i % 3 !== 0), u = {cards: allow};
  const run = R.newRun('unl2', null, 1, V, 561, {unlocked: u}); R.choose(ctx, run, {pick: 0});
  ok(R.cardPool(ctx, 1, run).every(id=> allow.includes(id)) && R.cardPool(ctx, 1, run).length === allow.length, 'the card pool holds only unlocked cards');
  const deck = R.starterArmy(run.starter);
  ok(run.pending.o.every(id=> allow.includes(id) || deck[id]), 'starting offers: the starter\'s own Commons, or unlocked cards (' + run.pending.o + ')');
  let seen = 0, bad = 0;
  const lw = (()=>{ const r0 = R.newRun('unl3', null, 1, V, 562, {unlocked: u}); for(let g = 0; g < 3000 && !r0.over; g++){ const p = r0.pending;
      if(p.k === 'fight'){ if(p.kind === 'fight' && p.r === 12) break; R.fightDone(ctx, r0, p.kind === 'boss' ? true : (p.r !== 3 && p.r !== 8), 0, 2, R.botFacts(r0, true)); }
      else { if(p.k === 'steps' && p.steps[0].t === 'card') p.steps[0].o.forEach(id=>{ seen++; if(!allow.includes(id) && (R.cardPool(ctx, r0.act).includes(id) && !R.cardPool(ctx, r0.act, r0).includes(id))) bad++; });
        if(p.k === 'shop') p.stock.filter(x=> x.t === 'card').forEach(x=>{ seen++; if(!R.cardPool(ctx, r0.act, r0).includes(x.id)) bad++; });
        if(p.k === 'end') R.choose(ctx, r0, {pick: 'endless'}); else R.botAnswer(ctx, r0); } } return r0; })();
  ok(seen > 20 && bad === 0, 'a run with locked cards never offers one (' + seen + ' offers, ' + bad + ' locked)');
  const snap = R.snapshotOf(lw); ok(snap && R.checkSnap(ctx, snap) !== null, 'its snapshot (unlocked inside) checks');
  const forgedU = clone(snap); forgedU.unlocked = null; ok(R.checkSnap(ctx, forgedU) === null, 'a snapshot whose unlocked list was dropped does not replay');
  eq(R.unlockedOf({leaders: ['b', 'a', 'a', 3]}), {leaders: ['a', 'b']}, 'unlocked lists: strings, once, sorted'); ok(R.unlockedOf({}) === null && R.unlockedOf('x') === null, 'nothing given: null (all)');
  ok(R.newRun('rk', null, 1, V, 560, {ranked: true}).ranked === true, 'a ranked run');
  // ranked: rows within the tier band (when tiers are known); casual: the whole stage, the newest likeliest
  const me = Object.assign(walkTo('band-me', 563, 6, r=> r !== 2), {ranked: true}), wins = me.wins, cas = Object.assign(clone(me), {ranked: false});
  const row = (o, seed, tier, at, wn)=> ({owner: o, at, id: 'snap-' + o, tier, step: 2, snap: R.snapshotOf(walkTo(seed, 563, 6, r=> r <= (wn == null ? wins : wn) ? true : 'draw'))});
  const rows = [row('t3', 'b1', 3, 5), row('t4', 'b2', 4, 6), row('t5', 'b3', 5, 7), row('t7', 'b4', 7, 8), row('tn', 'b5', null, 9), row('far', 'b6', 4, 10, 0)];
  const ranked = R.poolFor(ctx, me, rows, 'me', undefined, {tier: 4}).filter(x=> !x.bot).map(x=> x.owner).sort();
  eq(ranked, Math.abs(rows[5].snap.wins - wins) <= 2 ? ['far', 't3', 't4', 't5', 'tn'] : ['t3', 't4', 't5', 'tn'], 'ranked, tier 4: tiers 3-5 and rows without a tier, within 2 wins');
  const casualPool = R.poolFor(ctx, cas, rows, 'me', undefined, {tier: 4}).filter(x=> !x.bot);
  eq(casualPool.map(x=> x.owner).sort(), ['far', 't3', 't4', 't5', 't7', 'tn'], 'casual: the whole stage, any tier or record');
  const cnt = {}; for(let k = 0; k < 400; k++){ const r2 = Object.assign(clone(cas), {seed: 'casual' + k}), x = R.pickFoe(r2, casualPool); cnt[x.owner] = (cnt[x.owner] || 0) + 1; }
  ok(cnt.far > cnt.t7 && cnt.t7 > cnt.t3 && Object.keys(cnt).length === 6, 'casual picks lean to the newest (' + JSON.stringify(cnt) + ')');
  ok(R.pickFoe(cas, R.poolFor(ctx, cas, [], 'me')).bot, 'casual with no players: a bot');
  ok(R.newRun('m', null, 1, V, 563).ranked === false && R.newRun('m', null, 1, V, 563, {ranked: true}).ranked === true, 'the mode comes from the run (casual unless started ranked)');
  const x = R.pickFoe(me, R.poolFor(ctx, me, rows, 'me', undefined, {tier: 4})); ok(R.setFoe(me, x) && me.opps[me.opps.length - 1].snapshotId === x.id && me.opps[me.opps.length - 1].tier === x.tier, 'the foe\'s snapshot id and tier kept for the record');
  // the run record
  const rec = R.newRun('rec', null, 1, V, 564, {ranked: true}); R.choose(ctx, rec, {pick: 0}); R.choose(ctx, rec, {cards: rec.pending.o.slice(0, 3)});
  for(let k = 0; k < 4 && !rec.over; k++){ R.setFoe(rec, k === 1 ? {owner: 'bot:x', bot: true, snap: R.botSnap(ctx, 564, rec.round, rec.wins, 0)} : {owner: 'p' + k, id: 'id' + k, tier: 2 + k, step: k, snap: {wins: 0}}); R.fightDone(ctx, rec, k === 0, 0, 2, R.botFacts(rec, k === 0)); while(rec.pending && rec.pending.k !== 'fight') R.botAnswer(ctx, rec); }
  const meta = R.newMeta(), out = R.finishRun(meta, rec, 600);
  eq(out, {kind: 'expedition', ranked: true, wins: 1, losses: 3, opponents: [{snapshotId: 'id0', tier: 2, step: 0}, {snapshotId: null, tier: null, step: null}, {snapshotId: 'id2', tier: 4, step: 2}, {snapshotId: 'id3', tier: 5, step: 3}], wentOutAt: 4, leader: rec.leader, firstPlayOfDay: true}, 'the run record');
  const rec2 = Object.assign(clone(rec), {counted: false}); ok(R.finishRun(meta, rec2, 600).firstPlayOfDay === false && R.finishRun(R.newMeta(), Object.assign(clone(rec), {counted: false}), 601).firstPlayOfDay === true, 'first play of the day: once a day');
  ok(R.finishRun(R.newMeta(), Object.assign(R.newRun('v2', 'riverbank', 1), {over: 'left'}), 600) === true, 'a v 2 run still returns true');
}

console.log(`expasync3-2026-12-24: ${checks - fails}/${checks} checks passed`);
if(fails) process.exit(1);
