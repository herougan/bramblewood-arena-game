// 2026-12-24 (package EXPASYNC4-SIM; docs/design/expedition-async-2026-12-24.md section 6): the v 4 Expedition fight, headless (tools/rogue/fight.js),
// on the real engine, cards, road and map lists: the same run, foe and seed give the same fight (result, facts, length), at CPU level 2 and at the sim AI's 3;
// both armies as Level 10 copies with their run add-ons, each leader in reserve and summoned; both brambles at pending.hp + their own Health effects, less the
// other side's "foe bramble weaker"; each side's fields on its own side, Day against Night cancelling (EXA-3); the boss from its road node; a result is
// true / false / 'draw' with fightFacts, and settles into the run; a small league through the whole loop on it (tools/rogue/async.js day()).
// Also reads bramblewood-engine.js, bramblewood-ghosts.js, bramblewood-budget.js, bramblewood-integrity.js, tools/lib_bramble.js, tools/rogue/sim.js, arena_app.js, canonical/cards.json, canonical/map-pools.json.
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const R = require(path.join(ROOT, 'bramblewood-rogue.js'));
const F = require(path.join(ROOT, 'tools/rogue/fight.js'));
const S = require(path.join(ROOT, 'tools/rogue/sim.js'));
const A = require(path.join(ROOT, 'tools/rogue/async.js'));
const B = require(path.join(ROOT, 'tools/lib_bramble.js'));

let fails = 0, checks = 0;
function ok(cond, msg){ checks++; if(!cond){ fails++; console.log('FAIL ' + msg); } }
function eq(a, b, msg){ ok(JSON.stringify(a) === JSON.stringify(b), msg + ': ' + JSON.stringify(a).slice(0, 200) + ' vs ' + JSON.stringify(b).slice(0, 200)); }
const clone = x=> JSON.parse(JSON.stringify(x));
const ctx = S.ctx, V = R.ROUND_V, EX = R.EX;
const same = o=> ({res: o.res, facts: o.facts, rounds: o.rounds, hpA: o.hpA, hpB: o.hpB, led: o.led});
// a bot-walked run at round r's match (the bot policy, results by res), its foe picked from the day's bots
function walk(seed, day, r, res){ const run = R.newRun(seed, null, 1, V, day);
  for(let g = 0; g < 3000 && !run.over; g++){ const p = run.pending;
    if(p.k === 'fight'){ if(p.kind === 'fight' && p.r === r) break; R.fightDone(ctx, run, p.kind === 'boss' ? true : res(p.r), 0, 2, R.botFacts(run, true)); }
    else if(p.k === 'end') R.choose(ctx, run, {pick: 'endless'}); else R.botAnswer(ctx, run); }
  return run; }
const withFoe = run=>{ R.setFoe(run, R.pickFoe(run, R.poolFor(ctx, run, [], 'me'))); return run; };

// ---- 1. deterministic: same run, foe and options, same fight; at level 2 and 3
{
  const run = withFoe(walk('ea4-det', 570, 4, r=> r !== 2)), keep = clone(run);
  const a = F.fight(ctx, run, {}), b = F.fight(ctx, run, {}), c = F.fight(ctx, clone(keep), {aiA: 2, aiB: 2});
  eq(same(a), same(b), 'the same fight twice: the same result, facts and length'); eq(same(a), same(c), 'a copy of the run fights the same (aiA / aiB default to 2)');
  eq(run, keep, 'a fight leaves the run as it was (fightDone settles it)');
  ok([true, false, 'draw'].includes(a.res) && R.FACTS.every(k=> Number.isInteger(a.facts[k])) && a.rounds >= 1, 'a result, its facts and its length (' + JSON.stringify(same(a)) + ')');
  const s3 = F.fight(ctx, run, {aiA: 3}), t3 = F.fight(ctx, run, {aiA: 3});
  eq(same(s3), same(t3), 'level 3 (the sim AI) on your side: the same fight twice'); ok(s3.cpuA === 3 && s3.cpuB === 2 && a.cpuA === 2, 'the levels as asked (3:2), the CPU\'s 2 by default');
  const many = [0, 1, 2, 3, 4, 5].map(k=> F.fight(ctx, run, {seed: k}));
  ok(new Set(many.map(o=> JSON.stringify(same(o)))).size > 1, 'another seed, another fight (' + many.map(o=> o.res + '/' + o.rounds).join(' ') + ')');
}

// ---- 2. the armies: Level 10 copies with their add-ons, each leader in reserve
{
  const run = withFoe(walk('ea4-army', 571, 6, r=> r % 2 === 1)), p = run.pending;
  const id0 = Object.keys(run.army).sort()[0]; run.patches[id0] = {atk: 2, hp: 3, add: {thorns: 2}};
  const f = F.setup(ctx, run, {}), ov = B.G.overlay(), base = B.G.referenceBaseDefs();
  const ten = id=> B.G.statsAtLevel(base[id], 10);
  ok(Object.keys(f.A.deck).every(id=> /~rg10$/.test(id) && ov[id] && ov[id].level === 10), 'your cards: their Level 10 copies (' + Object.keys(f.A.deck).slice(0, 3) + ')');
  eq(Object.keys(f.A.deck).reduce((t, id)=> t + f.A.deck[id], 0), R.armySize(run), 'every card of the army, no more');
  const c0 = ov[id0 + '~rg10']; ok(c0.attack === ten(id0).attack + 2 + R.cardMods(base, run, id0).atk && c0.health === ten(id0).health + 3 + R.cardMods(base, run, id0).hp && c0.effects.thorns >= 2, 'a card\'s run patch on its Level 10 stats (' + c0.attack + '/' + c0.health + ')');
  ok(f.A.leader === run.leader + '~rg10' && !f.A.deck[f.A.leader] && ov[f.A.leader].level === 10, 'your leader: in reserve, at Level 10 (' + f.A.leader + ')');
  ok(Object.keys(f.B.deck).every(id=> /~rg10~fo$/.test(id)) && f.B.leader === p.foe.leader + '~rg10~fo', 'the foe\'s cards and leader: its own copies, never sharing an id with yours');
  eq(Object.keys(f.B.deck).reduce((t, id)=> t + f.B.deck[id], 0), Object.values(p.foe.army).reduce((t, n)=> t + n, 0), 'the foe\'s whole army');
  let out = 0, n = 0; for(let k = 0; k < 6; k++){ const o = F.fight(ctx, run, {seed: k}); n += 2; out += o.led.filter(Boolean).length; }
  ok(out >= n / 2, 'the leaders are summoned (' + out + ' of ' + n + ' side-fights)');
}

// ---- 3. the brambles: pending.hp + each side's Health effects, less the other's "foe bramble weaker"
{
  const run = withFoe(walk('ea4-hp', 572, 3, ()=> true)), p = run.pending;
  run.hp = run.maxHp = R.EX.HP; // EXPLEAD1: the leader's own Health (LEADER_HP) aside
  let f = F.setup(ctx, run, {});
  eq([f.hpA, f.hpB], [p.hp + R.fightMods(run).hp, p.hp + R.fightMods(F.sideOf(p.foe, run.round)).hp], 'both brambles: the round\'s Health + their own Health effects');
  run.rest = 10; f = F.setup(ctx, run, {}); ok(f.hpA === p.hp + R.fightMods(run).hp && R.fightMods(run).hp >= 10, 'a Campfire Rest: +10 for your next fight (' + f.hpA + ')');
  const cut = (hp, fm)=> Math.round(hp * (1 - Math.min(EX.FOE_HP_CAP, fm.foeHp) / 100)), hpB0 = p.hp + R.fightMods(F.sideOf(p.foe, run.round)).hp, hpA0 = p.hp + R.fightMods(run).hp;
  run.relics = run.relics.filter(id=> id !== 'thunderHorn').concat(['thunderHorn']); f = F.setup(ctx, run, {});
  ok(R.fightMods(run).foeHp >= 20 && f.hpB === cut(hpB0, R.fightMods(run)) && f.hpB < hpB0, 'your Thunder Horn: the foe\'s bramble 20% weaker (' + hpB0 + ' -> ' + f.hpB + ')');
  p.foe.relics = (p.foe.relics || []).filter(id=> id !== 'briarMoat').concat(['briarMoat']); f = F.setup(ctx, run, {});
  ok(f.hpA === cut(hpA0, R.fightMods(F.sideOf(p.foe, run.round))) && f.hpA < hpA0, 'their Briar Moat: yours weaker (' + hpA0 + ' -> ' + f.hpA + ')');
  p.foe.relics = p.foe.relics.concat(['stoneSkin', 'pinecone']); f = F.setup(ctx, run, {}); ok(f.fmB.arm >= 1 && f.fmB.sh >= 3, 'their bramble\'s Armour and Shield come with them');
}

// ---- 4. the field: the round's road map, each side's fields on its own side, Day against Night: neither
{
  const run = withFoe(walk('ea4-field', 573, 2, ()=> true)), p = run.pending, road = R.EX.RD.ROAD[0];
  const base = B.G.fightRules(B.MAPS.filter(m=> !m.sub)[road].id, {key: 'expedition', kind: 'skirmish'});
  run.twist = null; p.foe.twist = null; run.field = []; p.foe.field = []; run.relics = run.relics.filter(id=> !(R.ARTS[id].fx.phase || R.ARTS[id].fx.fk)); p.foe.relics = (p.foe.relics || []).filter(id=> !(R.ARTS[id].fx.phase || R.ARTS[id].fx.fk)); run.fx = []; p.foe.fx = [];
  eq(F.setup(ctx, run, {}).rules.phase, base.phase, 'no fields: the road map\'s own phase (Map ' + road + ')');
  run.field = ['sunlit']; eq(F.setup(ctx, run, {}).rules.phase, 'day', 'your Day field: day');
  p.foe.field = ['moonlit']; eq(F.setup(ctx, run, {}).rules.phase, base.phase, 'your Day against their Night: neither (EXA-3)');
  run.field = []; eq(F.setup(ctx, run, {}).rules.phase, 'night', 'their Night alone: night');
  run.field = ['mendingGround']; p.foe.field = ['mendingGround', 'coldWelcome'];
  const fk = F.setup(ctx, run, {}).rules.fieldKinds || [], by = id=> fk.find(e=> e.id === id);
  ok(by('exMend') && by('exMend').side === 'away' && by('exMendFoe') && by('exMendFoe').side === 'home' && by('exChillFoe') && by('exChillFoe').side === 'away',
    'field kinds on their own sides: your Mending on side A, theirs on B, their Cold Welcome on you (' + fk.map(e=> e.id + ':' + e.side) + ')');
  p.foe.field = ['clearSky']; const dark = F.rulesOf(Object.assign({}, base, {dark: true}), F.sideOf(run, 1), F.sideOf(p.foe, 1)); ok(!dark.dark, 'their Clear Sky clears the dark for both');
}

// ---- 5. the boss: its road node (deck at Level 10, its gimmick and field), facts for the goals; the result settles
{
  const run = withFoe(walk('ea4-boss', 574, EX.BOSS.AFTER, ()=> true)); // round 5's match, won; its stops; then the boss
  R.fightDone(ctx, run, true, 0, 2, R.botFacts(run, true)); for(let g = 0; g < 50 && run.pending && run.pending.k !== 'fight'; g++) R.botAnswer(ctx, run);
  ok(run.pending && run.pending.kind === 'boss' && run.pending.foe, 'a run reaches the boss');
  if(run.pending && run.pending.kind === 'boss'){
    const f = F.setup(ctx, run, {}), node = f.node;
    ok(node && node.key === run.pending.foe.node && Object.keys(f.B.deck).every(id=> /~boss$/.test(id)), 'the boss: the day\'s road node, its deck at Level 10 (' + node.key + ')');
    ok(!node.rules || !node.rules.bossGimmick || f.rules.bossGimmick === node.rules.bossGimmick, 'its own field and gimmick');
    const roadLv = F.setup(ctx, run, {boss: {level: 'road'}}); ok(Object.keys(roadLv.B.deck).every(id=> !/~boss$/.test(id)), 'boss level "road": its road deck as the road plays it');
    const o = F.fight(ctx, run, {}), o2 = F.fight(ctx, run, {}); eq(same(o), same(o2), 'the boss fight is deterministic too');
    const steps0 = R.dayOf(run.day).goals.filter(k=> { const G0 = R.GOALS[k], v = Object.assign({won: o.res === true ? 1 : 0}, o.facts)[G0.k]; return (!G0.win || o.res === true) && v >= (G0.min == null ? -Infinity : G0.min) && v <= (G0.max == null ? Infinity : G0.max); });
    ok(R.fightDone(ctx, run, o.res, 0, 3, o.facts) && run.boss && JSON.stringify(run.boss.met) === JSON.stringify(steps0), 'the boss\'s goals read from the fight\'s facts (' + run.boss.met + ')');
  }
}

// ---- 6. results settle: a draw passed as 'draw' (no win, no heart), a loss costs a heart
{
  const a = withFoe(walk('ea4-set', 575, 2, ()=> true)), b = clone(a);
  const h = a.hearts, w = a.wins; R.fightDone(ctx, a, 'draw', 0, 3, R.botFacts(a, false)); R.fightDone(ctx, b, false, 0, 3, R.botFacts(b, false));
  ok(a.hearts === h && a.wins === w && a.draws === 1 && b.hearts === h - 1, 'a draw costs nothing and is no win; a loss costs a heart');
}

// ---- 7. a small league through the whole loop on the real fight (async.js): runs end, logs replay, the same day plays the same
{
  const t0 = Date.now(), rows = A.withVariant({id: 't'}, ()=> A.day(576, 6, [2, 2], false, {id: 't'})), ms = Date.now() - t0;
  ok(rows.length === 6 && rows.every(r=> r.over === 'fell' || r.over === 'cleared') && rows.every(r=> r.fights.length >= 3), 'six runs, each ends, fallen or won (' + rows.map(r=> r.wins + '-' + r.losses + (r.draws ? '-' + r.draws : '')).join(' ') + ')');
  ok(rows.every(r=> r.fights.every(f=> ['w', 'l', 'd'].includes(f.res) && f.rounds >= 1)) && rows.every(r=> r.min > 0), 'every fight has a result and a length; every run a time');
  const again = A.withVariant({id: 't'}, ()=> A.day(576, 6, [2, 2], false, {id: 't'}));
  eq(again.map(r=> [r.wins, r.losses, r.draws, r.fights.map(f=> f.res + f.rounds).join('')]), rows.map(r=> [r.wins, r.losses, r.draws, r.fights.map(f=> f.res + f.rounds).join('')]), 'the same day: the same league');
  console.log('league (day 576, 6 runs, ' + (ms / 1000).toFixed(1) + ' s): ' + rows.map(r=> r.wins + '-' + r.losses + (r.draws ? '-' + r.draws : '')).join(' ') + '\n' + A.summary(rows).split('\n').slice(0, 2).join('\n'));
}

console.log(`expasync4-2026-12-24: ${checks - fails}/${checks} checks passed`);
if(fails) process.exit(1);
