// 2026-12-25 (package LABDOD1-SIM; owner 12-25 03:12 "what is DoD for lab? ... Balance testing. AI"; docs/overnight/plan-2026-12-25.md, criteria Rules,
// AI, Balance): the six Expedition activities in a v 4 run, on the real cards, road and map lists, every card at its Level 10 form (no RPG levels):
//   1. each option of the Laboratory, Forge, Altar, Campfire and Temple does what its text says, read off the army's Level 10 copies (the page's own
//      expeditionArmyDeck), the fight's bramble (fightMods) and the fight's rules (fieldRules); no option moves a level; the level-only options
//      (Train, Catalyst, Anneal, Tithe) are never offered; a bad answer changes nothing; the Shop's buys do what they say;
//   2. the bots' pick policy (tools/rogue/policy.js): it always answers, the same state gives the same answer, it never gives up its best card, takes a
//      strong card over a weak one, keeps Health when it costs a match; a small league through the loop with it;
//   3. the numbers the measures set (EXA-40 to EXA-45; tools/rogue/labdod.js) are the ones in EX.
// Also reads bramblewood-engine.js, bramblewood-ghosts.js, bramblewood-budget.js, bramblewood-integrity.js, tools/lib_bramble.js, tools/rogue/fight.js,
// tools/rogue/sim.js, tools/rogue/policy.js, tools/rogue/labdod.js, tools/rogue/async.js, arena_app.js, canonical/cards.json, canonical/map-pools.json.
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const R = require(path.join(ROOT, 'bramblewood-rogue.js'));
const S = require(path.join(ROOT, 'tools/rogue/sim.js'));
const P = require(path.join(ROOT, 'tools/rogue/policy.js'));
const LD = require(path.join(ROOT, 'tools/rogue/labdod.js'));
const F = require(path.join(ROOT, 'tools/rogue/fight.js'));
const B = require(path.join(ROOT, 'tools/lib_bramble.js')), G = B.G;
const Gh = require(path.join(ROOT, 'bramblewood-ghosts.js'));

let fails = 0, checks = 0;
function ok(cond, msg){ checks++; if(!cond){ fails++; console.log('FAIL ' + msg); } }
function eq(a, b, msg){ ok(JSON.stringify(a) === JSON.stringify(b), msg + ': ' + JSON.stringify(a).slice(0, 200) + ' vs ' + JSON.stringify(b).slice(0, 200)); }
const clone = x=> JSON.parse(JSON.stringify(x));
const ctx = S.ctx, V = R.ROUND_V, EX = R.EX, rank = id=> require(path.join(ROOT, 'bramblewood-budget.js')).rankOf((ctx.defs[id] || {}).rarity || 'common');
// a card's Level 10 copy in this run, as the fight deals it (expeditionArmyDeck: Level 10 stats and skills, patches, artefacts, Forge, Tech)
function l10(run, id){ const tmp = {}; G.expeditionArmyDeck(run, G.referenceBaseDefs(), tmp); return tmp[id + '~rg10'] || null; }
const units = run=> Object.keys(run.army).sort().filter(id=> { const d = ctx.defs[id]; return d && d.attack != null && d.health != null; });
// a v 4 run past its start (leader li, the first 3 Commons), its army filled to `extra` above the floor with second copies, at round r
function at(seed, li, extra, r){
  const run = R.newRun(seed, null, 1, V, 700); R.choose(ctx, run, {pick: li | 0}); R.choose(ctx, run, {cards: run.pending.o.slice(0, 3)});
  for(let k = 0, ids = Object.keys(run.army).sort(); k < (extra | 0); k++){ const id = ids.find(x=> run.army[x] < Gh.capOf(ctx.defs[x])); if(id) run.army[id]++; }
  if(r){ run.round = r; run.act = Math.min(EX.TIER_ODDS.length, Math.ceil(r / EX.RD.ACT)); run.pending = R.roundFight(run); }
  return run; }
// do option o (as the Laboratory / Forge / Altar offers it) on card(s); returns whether the model took it
function doOpt(run, a, o, c){ run.pending = {k: a === 'camp' ? 'camp' : 'act', a, o: [o]}; return R.choose(ctx, run, Object.assign(a === 'camp' ? {pick: o.id} : {pick: 0}, c || {}), 0); }
const roll = (run, id, s)=>{ const r = Gh.mulberry32(Gh.hashStr('labdod1:' + id + ':' + (s || 0))); for(let k = 0; k < 60; k++){ const o = Object.assign({id}, R.OPT[id] && R.OPT[id].roll ? R.OPT[id].roll(ctx, run, r) : {}); if(R.optOk(ctx, run, o)) return o; } return null; };
const fightHp = run=> (R.fightMods(run).hp | 0);

// ---- 1a. the v 4 pools: no level-only option, every other one offered over 300 visits
const v4pool = k=> R.POOLS[k].filter(id=> !R.NO_LEVEL.includes(id) && !R.V4_OUT.includes(id));
{ const seen = {lab: new Set(), forge: new Set(), altar: new Set(), temple: new Set(), camp: new Set()};
  for(let i = 0; i < 300; i++){ const run = at('pool' + i, i % 4, 3 + i % 3, 2 + i % 12); run.relics.push('acorn'); run.hp = run.maxHp - 5; run.shells = 80; if(i % 3 === 0) run.floor = 13; // (Compress opens only above 12: after a Vow)
    if(i % 2){ const id = units(run)[0]; run.patches[id] = {atk: 0, hp: 0, add: {}, tech: 'barkPlate'}; }
    Object.keys(seen).forEach(k=> R.actOffers(ctx, run, k).forEach(o=>{ seen[k].add(o.id); ok(!R.NO_LEVEL.includes(o.id), k + ': a level-only option is never offered in a v 4 run (' + o.id + ')'); })); }
  Object.keys(seen).forEach(k=> eq([...seen[k]].sort(), v4pool(k).sort(), k + ': every v 4 option turns up'));
  eq(v4pool('camp'), ['cook', 'kindle', 'drill', 'tales'], 'the v 4 Campfire: Rest, and 2 of Cook, Kindle, Drill, Tales (Train is level-only; 2026-12-25 EXRULES1, EXA-CAMP: + Drill, Tales)'); }

// ---- 1b. every option does what its text says, on the Level 10 copies
const before = (run, id)=> clone(l10(run, id) || {});
{ // Laboratory
  let run = at('lab-mutate', 0, 2);
  Object.keys(R.MUTATE).forEach(k=>{ const x = clone(run), o = {id: 'mutate', k, v: R.MUTATE[k]}, id = R.optTargets(ctx, x, o, 0).find(t=> !(l10(x, t).effects || {})[k]);
    if(!id){ ok(false, 'Mutate ' + k + ': a card without it'); return; }
    ok(doOpt(x, 'lab', o, {card: id}), 'Mutate ' + k + ' is taken'); const e = l10(x, id).effects || {};
    ok(R.MUTATE[k] === true ? e[k] === true : e[k] === R.MUTATE[k], 'Mutate: the Level 10 copy gains ' + k + ' (' + JSON.stringify(e[k]) + ')'); eq(x.levels, {}, 'Mutate moves no level'); });
  run = at('lab-transmute', 1, 2); { const o = roll(run, 'transmute'), from = units(run).find(t=> R.optTargets(ctx, run, o, 0).includes(t) && rank(t) <= 1), n = R.armySize(run), c0 = run.army[from], was = clone(run.army);
    ok(doOpt(run, 'lab', o, {card: from}), 'Transmute is taken'); const to = Object.keys(run.army).find(t=> t !== from && run.army[t] > (was[t] || 0));
    ok(R.armySize(run) === n && (run.army[from] || 0) === c0 - 1, 'Transmute: one copy leaves, one card comes'); ok(!!to && rank(to) > rank(from), 'Transmute: a rarer card (' + from + ' ' + rank(from) + ' -> ' + to + ' ' + rank(to) + ')');
    ok(R.cardPool(ctx, run.act, run).includes(to), 'Transmute: the card is from this act\'s lists'); eq(run.levels, {}, 'Transmute moves no level'); }
  run = at('lab-clone', 2, 0); { const id = units(run)[0], n = run.army[id]; ok(doOpt(run, 'lab', {id: 'clone'}, {card: id}) && run.army[id] === n + 1, 'Clone: one more copy'); }
  run = at('lab-splice', 0, 2); { const id = Object.keys(run.army).sort().find(t=> run.army[t] >= 2 && units(run).includes(t)), b = before(run, id), n = run.army[id];
    ok(doOpt(run, 'lab', {id: 'splice'}, {card: id}), 'Splice is taken'); const a = l10(run, id); ok(run.army[id] === n - 1 && a.attack === b.attack + 2 && a.health === b.health + 2, 'Splice: two copies become one at +2/+2 (Level 10: ' + b.attack + '/' + b.health + ' -> ' + a.attack + '/' + a.health + ')'); }
  run = at('lab-distil', 1, 1); { const id = units(run)[0], n = R.armySize(run), s = run.shells; ok(doOpt(run, 'lab', {id: 'distil'}, {card: id}) && R.armySize(run) === n - 1 && run.shells === s + EX.ACT.distil, 'Distil: a card leaves for ' + EX.ACT.distil + ' Shells');
    ok(!doOpt(run, 'lab', {id: 'distil'}, {card: units(run)[0]}), 'Distil: never below the floor'); }
  run = at('lab-stim', 2, 0); { const id = units(run).find(t=> (l10(run, t).health | 0) >= 2), b = before(run, id); ok(doOpt(run, 'lab', {id: 'stimulant'}, {card: id}), 'Stimulant is taken'); const a = l10(run, id);
    ok(a.attack === b.attack + 2 && a.health === b.health - 1, 'Stimulant: +2 Attack, -1 Health on the Level 10 copy'); }
  run = at('lab-compress', 0, 0); run.floor = 13; ok(doOpt(run, 'lab', {id: 'compress'}) && run.floor === 12, 'Compress: the floor drops by 1'); ok(!doOpt(run, 'lab', {id: 'compress'}), 'Compress: never under 12');
  run = at('lab-culture', 1, 0); { const o = roll(run, 'culture'), n = run.army[o.card] || 0; ok(rank(o.card) <= 2 && doOpt(run, 'lab', o) && run.army[o.card] === Math.min(n + 2, Gh.capOf(ctx.defs[o.card])), 'Culture: two copies of ' + o.card + ' join'); }
  run = at('lab-reagent', 2, 0, 8); { const o = Object.assign(roll(run, 'reagent'), {art: 'wolfTooth'}) /* EXBAL2: one that brings no Health of its own */, hp = run.hp, f = fightHp(run); ok(doOpt(run, 'lab', o) && run.hp === hp - EX.ACT.reagent && run.relics.includes(o.art), 'Reagent: the artefact for ' + EX.ACT.reagent + ' Health');
    ok(fightHp(run) === Math.max(EX.RD.HP[0] - Math.min(EX.RD.HP[1], EX.RD.HP[0] + run.round), f - EX.ACT.reagent), 'Reagent: the fight\'s bramble starts that much lower (never under 14)'); }
  run = at('lab-stab', 0, 0); { const id = units(run).find(t=> !(l10(run, t).effects || {}).endurance); ok(doOpt(run, 'lab', {id: 'stabilise'}, {card: id}) && l10(run, id).effects.endurance === true, 'Stabilise: Endurance on the Level 10 copy'); }
}
{ // Forge
  Object.keys(R.BR_UP).forEach(s=>{ const run = at('forge-temper-' + s, 1, 0, 6), m = clone(R.fightMods(run)), hp = run.maxHp; ok(doOpt(run, 'forge', {id: 'temper', s}), 'Temper ' + s + ' is taken'); const m2 = R.fightMods(run);
    if(s === 'hp') ok(run.maxHp === hp + R.BR_UP.hp && m2.hp === m.hp + R.BR_UP.hp, 'Temper: +' + R.BR_UP.hp + ' max Health, the fight\'s bramble too');
    if(s === 'sh') ok(m2.sh === m.sh + R.BR_UP.sh, 'Temper: +' + R.BR_UP.sh + ' Shield each fight'); if(s === 'arm') ok(m2.arm === m.arm + R.BR_UP.arm, 'Temper: Armour +1');
    if(s === 'mend') ok(R.brOf(run).mend === R.BR_UP.mend, 'Temper: +' + R.BR_UP.mend + ' heal after a win'); });
  [['hone', 1, 1], ['reinforce', 0, 3], ['sharpen', 2, 0]].forEach(([id0, da, dh])=>{ const run = at('forge-' + id0, 2, 0), id = units(run)[1], b = before(run, id); ok(doOpt(run, 'forge', {id: id0}, {card: id}), id0 + ' is taken');
    const a = l10(run, id); ok(a.attack === b.attack + da && a.health === b.health + dh, id0 + ': +' + da + '/+' + dh + ' on the Level 10 copy'); });
  Object.keys(R.TECH).forEach(t=>{ const run = at('forge-tech-' + t, 0, 1), k = Object.keys(R.TECH[t])[0], id = units(run).find(x=> !(l10(run, x).effects || {})[k]); ok(doOpt(run, 'forge', {id: 'tech', t}, {card: id}), 'Fit Tech ' + t);
    const e = l10(run, id).effects; ok(R.TECH[t][k] === true ? e[k] === true : e[k] === R.TECH[t][k], 'Fit Tech ' + t + ': the copy gains ' + k);
    ok(!doOpt(run, 'forge', {id: 'tech', t}, {card: id}), 'Fit Tech: one module a card');
    const t2 = Object.keys(R.TECH).find(x=> x !== t), k2 = Object.keys(R.TECH[t2])[0]; ok(doOpt(run, 'forge', {id: 'refit', t: t2}, {card: id}) && run.patches[id].tech === t2 && !!l10(run, id).effects[k2], 'Refit: ' + t + ' swapped for ' + t2);
    const s = run.shells; ok(doOpt(run, 'forge', {id: 'strip'}, {card: id}) && !run.patches[id].tech && run.shells === s + EX.ACT.strip, 'Strip Tech: off for ' + EX.ACT.strip + ' Shells'); });
  Object.keys(R.ENHANCE).forEach(k=>{ const run = at('forge-enh-' + k, 1, 0), id = units(run).find(x=> typeof (l10(run, x).effects || {})[k] !== 'object'), v0 = Number((l10(run, id).effects || {})[k]) || 0;
    ok(doOpt(run, 'forge', {id: 'enhance', k, v: R.ENHANCE[k]}, {card: id}) && doOpt(run, 'forge', {id: 'enhance', k, v: R.ENHANCE[k]}, {card: id}), 'Enhance ' + k + ' twice');
    ok(l10(run, id).effects[k] === v0 + 2 * R.ENHANCE[k], 'Enhance: ' + k + ' stacks (' + v0 + ' -> ' + l10(run, id).effects[k] + ')'); });
  { const run = at('forge-plating', 2, 0, 9), h = run.hp, hp = run.maxHp; ok(doOpt(run, 'forge', {id: 'plating'}) && run.maxHp === hp + EX.ACT.plating && fightHp(run) === Math.max(-9, h + EX.ACT.plating - EX.HP), 'Plating: +' + EX.ACT.plating + ' max Health, the fight\'s bramble too'); }
  { const run = at('forge-fletch', 0, 0), id = units(run).find(x=> !(l10(run, x).effects || {}).reach && !(l10(run, x).effects || {}).flying); ok(doOpt(run, 'forge', {id: 'fletch'}, {card: id}) && l10(run, id).effects.reach === true, 'Fletch: Reach'); }
  { const run = at('forge-whet', 1, 0), cheap = units(run).filter(x=> !(Number(ctx.defs[x].cost) > 0)), dear = units(run).filter(x=> Number(ctx.defs[x].cost) > 0), b = {}; units(run).forEach(x=> b[x] = l10(run, x).attack);
    ok(doOpt(run, 'forge', {id: 'whet'}), 'Whetstone is taken'); cheap.forEach(x=> ok(l10(run, x).attack === b[x] + 1, 'Whetstone: a free card +1 Attack (' + x + ')')); dear.forEach(x=> ok(l10(run, x).attack === b[x], 'Whetstone: a card that costs stays (' + x + ')'));
    ok(EX.ACT.whet === 1 && !R.optOk(ctx, run, {id: 'whet'}) && !doOpt(run, 'forge', {id: 'whet'}), 'Whetstone: once a run (EXA-43)'); }
}
{ // Altar
  let run = at('altar-blessing', 0, 0); { const o = roll(run, 'blessing'); ok(doOpt(run, 'altar', o) && run.relics.includes(o.art), 'Blessing: the artefact'); }
  run = at('altar-anoint', 1, 0); { const id = units(run).find(x=> !(l10(run, x).effects || {}).shield); ok(doOpt(run, 'altar', {id: 'anoint'}, {card: id}) && l10(run, id).effects.shield === 3, 'Anoint: Shield 3'); }
  run = at('altar-vigil', 2, 0); { const id = units(run)[0]; ok(doOpt(run, 'altar', {id: 'vigil'}, {card: id}), 'Vigil is taken'); const t = (l10(run, id).effects.triggers || []).find(x=> x.on === 'onKill' && x.do === 'buff');
    ok(!!t && t.amount === 1 && t.amount2 === 1 && t.who === 'self', 'Vigil: +1/+1 on each kill (its Level 10 copy\'s trigger)'); ok(!doOpt(run, 'altar', {id: 'vigil'}, {card: id}), 'Vigil: once a card'); }
  run = at('altar-grace', 0, 0); ok(!R.optOk(ctx, run, {id: 'grace'}), 'Grace: closed at full Health'); run.hp = run.maxHp - 30; { const h = run.hp; ok(doOpt(run, 'altar', {id: 'grace'}) && run.hp === Math.min(run.maxHp, h + Math.round(run.maxHp * EX.ACT.grace)), 'Grace: heals half the max Health'); }
  run = at('altar-blood', 1, 0); { const o = roll(run, 'bloodPrice'), m = run.maxHp; ok(doOpt(run, 'altar', o) && run.maxHp === m - EX.ACT.bloodPrice && run.relics.includes(o.art), 'Blood Price: -' + EX.ACT.bloodPrice + ' max Health for the artefact');
    ok(R.ARTS[o.art].t >= 1, 'Blood Price: a next-act artefact'); }
  run = at('altar-offering', 2, 1); { const o = roll(run, 'offering'), id = units(run)[0], n = R.armySize(run); ok(doOpt(run, 'altar', o, {card: id}) && R.armySize(run) === n - 1 && run.relics.includes(o.art), 'Offering: a card for the artefact'); }
  run = at('altar-vow', 0, 1); { const f = run.floor; ok(doOpt(run, 'altar', {id: 'vow'}) && run.floor === f + 1 && R.fxSum(run, 'picks') === 1, 'Vow: floor +1, picks +1'); R.fightDone(ctx, run, true, 0, 1, null);
    ok(run.pending.k === 'steps' && run.pending.steps[0].o.length === EX.PICKS + 1, 'Vow: the next card pick shows ' + (EX.PICKS + 1)); }
  // 2026-12-25 (EXRULES1): Devour halves the given-up card as its tile shows it (its Level 10 copy); it read the Level 1 stats before (the pin's old reading)
  run = at('altar-devour', 1, 1); { const a = units(run).find(t=> { const x = l10(run, t); return x.attack !== ctx.defs[t].attack || x.health !== ctx.defs[t].health; }), b = units(run).find(t=> t !== a);
    const da = before(run, a), s = before(run, b), n = R.armySize(run), L1 = ctx.defs[a];
    ok(!!a && (Math.floor(da.attack / 2) !== Math.floor(L1.attack / 2) || Math.floor(da.health / 2) !== Math.floor(L1.health / 2)), 'Devour: a card whose Level 10 half differs from its Level 1 half (' + a + ' ' + L1.attack + '/' + L1.health + ' -> ' + da.attack + '/' + da.health + ')');
    ok(doOpt(run, 'altar', {id: 'devour'}, {cards: [a, b]}), 'Devour is taken'); const z = l10(run, b);
    ok(R.armySize(run) === n - 1 && z.attack === s.attack + Math.floor(da.attack / 2) && z.health === s.health + Math.floor(da.health / 2), 'Devour: one card leaves, another gains half the Attack and Health its Level 10 tile shows, rounded down (EXA-44; EXRULES1)'); }
  run = at('altar-drain', 2, 0, 9); { const id = units(run)[0], b = before(run, id), h = run.hp; ok(doOpt(run, 'altar', {id: 'drain'}, {card: id}) && run.hp === h - EX.ACT.drain && l10(run, id).attack === b.attack + 3, 'Drain: -' + EX.ACT.drain + ' Health, +3 Attack'); }
  run = at('altar-essence', 0, 1); { const n = R.armySize(run), m = run.maxHp; ok(doOpt(run, 'altar', {id: 'essence'}, {card: units(run)[0]}) && R.armySize(run) === n - 1 && run.maxHp === m + EX.ACT.essence, 'Essence: a card for +' + EX.ACT.essence + ' max Health'); }
  run = at('altar-melt', 1, 0); R.gainArt(ctx, run, 'oldMap'); { const o = roll(run, 'meltdown'); ok(doOpt(run, 'altar', o) && !run.relics.includes(o.lose) && run.relics.includes(o.art) && R.ARTS[o.art].t === R.ARTS[o.lose].t + 1, 'Meltdown: ' + o.lose + ' into a tier higher'); }
}
{ // Campfire (v 4: Rest is the next match's bramble, EXA-18)
  let run = at('camp-rest', 1, 0, 7); { const f0 = fightHp(run); run.pending = {k: 'camp', o: R.actOffers(ctx, run, 'camp')}; ok(R.choose(ctx, run, {pick: 'rest'}, 0) && run.pending.k === 'fight', 'Rest is taken, the next match waits');
    const f = fightHp(run), low = EX.RD.HP[0] - Math.min(EX.RD.HP[1], EX.RD.HP[0] + run.round); ok(run.rest === EX.RD.REST && f === Math.max(low, run.hp - EX.HP + EX.RD.REST), 'Rest: +' + EX.RD.REST + ' Health for the next match (' + f0 + ' -> ' + f + ')');
    R.fightDone(ctx, run, true, 0, 1, null); ok(run.rest === 0, 'Rest: one match only'); }
  run = at('camp-cook', 2, 0, 9); { const m = run.maxHp, f = fightHp(run); ok(doOpt(run, 'camp', {id: 'cook'}) && run.maxHp === m + EX.ACT.cook && fightHp(run) >= f, 'Cook: +' + EX.ACT.cook + ' max Health'); }
  // 2026-12-25 (EXRULES1, EXA-CAMP): Drill, +ACT.drill/+ACT.drill on its card(s) for the next match only; Tales, the secondary missions swapped
  run = at('camp-drill', 1, 0, 6); { const need = R.OPT.drill.need, ids = units(run).slice(0, need), b = ids.map(id=> before(run, id));
    ok(doOpt(run, 'camp', {id: 'drill'}, need === 1 ? {card: ids[0]} : {cards: ids}), 'Drill is taken (' + need + ' card' + (need > 1 ? 's' : '') + ')');
    ok(ids.every((id, i)=>{ const x = l10(run, id); return x.attack === b[i].attack + EX.ACT.drill && x.health === b[i].health + EX.ACT.drill; }), 'Drill: +' + EX.ACT.drill + '/+' + EX.ACT.drill + ' on the Level 10 copy for the match');
    R.fightDone(ctx, run, true, 0, 1, null); ok(ids.every((id, i)=> l10(run, id).attack === b[i].attack && l10(run, id).health === b[i].health), 'Drill: one match only'); eq(run.levels, {}, 'Drill moves no level'); }
  run = at('camp-tales', 2, 0, 4); { const sec = run.missions.filter(m=> !R.MISSIONS[m.id].p).map(m=> m.id), prim = run.missions.filter(m=> R.MISSIONS[m.id].p).map(m=> m.id);
    ok(doOpt(run, 'camp', {id: 'tales'}), 'Tales is taken'); const now = run.missions.filter(m=> !R.MISSIONS[m.id].p).map(m=> m.id);
    ok(now.length === sec.length && now.every(id=> !sec.includes(id)) && JSON.stringify(run.missions.filter(m=> R.MISSIONS[m.id].p).map(m=> m.id)) === JSON.stringify(prim), 'Tales: new secondary missions, the primary kept (' + sec + ' -> ' + now + ')'); }
  run = at('camp-kindle', 0, 1); { const n = R.armySize(run); ok(doOpt(run, 'camp', {id: 'kindle'}, {card: units(run)[0]}) && R.armySize(run) === n - 1, 'Kindle: a card leaves'); ok(!doOpt(run, 'camp', {id: 'kindle'}, {card: units(run)[0]}), 'Kindle: never below the floor'); }
}
{ // Temple: each field once, for every fight, on the right side
  Object.keys(R.TEMPLE).forEach(id=>{ const run = at('temple-' + id, 1, 0, 4), m0 = clone(R.fightMods(run)); run.pending = {k: 'act', a: 'temple', o: [{id}]};
    ok(R.choose(ctx, run, {pick: 0}, 0) && run.field.includes(id), id + ': laid'); const fx = R.TEMPLE[id].fx, rules = R.fieldRules({fieldKindsHome: 'B'}, run), m = R.fightMods(run);
    if(fx.phase) ok(rules.phase === fx.phase, id + ': every fight is ' + fx.phase); if(fx.tide) ok(rules.permaTide === true, id + ': the Tide is in');
    if(fx.clear) ok(!R.fieldRules({dark: true, misty: true}, run).dark, id + ': no darkness'); if(fx.calm) ok(!R.fieldRules({wind: 2}, run).wind, id + ': no wind');
    if(fx.fk){ const k = (rules.fieldKinds || []).find(e=> e.id === R.fkId(fx.fk)); ok(!!k && k.side === (R.FK[fx.fk].me ? 'away' : 'home'), id + ': ' + fx.fk + ' on ' + (R.FK[fx.fk].me ? 'your' : 'the foe\'s') + ' side'); }
    ['foeHp', 'draw', 'lumber', 'foeHand'].forEach(k=>{ if(fx[k]) ok(m[k] === m0[k] + fx[k], id + ': ' + k + ' +' + fx[k] + ' each fight'); });
    run.pending = {k: 'act', a: 'temple', o: [{id}]}; ok(!R.choose(ctx, run, {pick: 0}, 0), id + ': once a run'); });
}
{ // no option moves a level, a bad answer changes nothing
  const run = at('bad', 0, 1); run.pending = {k: 'act', a: 'lab', o: [{id: 'clone'}]}; const b = JSON.stringify(run);
  ok(!R.choose(ctx, run, {pick: 0, card: 'not-a-card'}, 0) && !R.choose(ctx, run, {pick: 3}, 0) && !R.choose(ctx, run, {pick: 0}, 0) && JSON.stringify(run) === b, 'a bad pick changes nothing');
  eq(run.levels, {}, 'a v 4 run keeps no levels'); }
{ // the Shop: its buys
  const run = at('shop', 1, 1, 3); run.shells = 999; run.pending = null; run.pending = {k: 'shop', stock: [{t: 'card', id: R.cardPool(ctx, 1, run).find(x=> R.cardPool(ctx, 1, run) && !(x in run.army)), price: 40}, {t: 'relic', id: 'acorn', price: 80}, {t: 'trim', price: 50}, {t: 'lean', price: 60}], sold: []};
  const n = R.armySize(run), id = run.pending.stock[0].id; ok(R.choose(ctx, run, {buy: 0}, 0) && run.army[id] === 1 && run.shells === 959, 'Shop: a card for its price');
  ok(R.choose(ctx, run, {buy: 1}, 0) && run.relics.includes('acorn') && run.shells === 959 - 80 + 40, 'Shop: an artefact (the Acorn pays 40 at once)');
  ok(R.choose(ctx, run, {buy: 2, card: units(run)[0]}, 0) && R.armySize(run) === n, 'Shop: Trim removes a card'); ok(!R.choose(ctx, run, {buy: 2, card: units(run)[0]}, 0), 'Shop: each item once');
  run.floor = 13; ok(R.choose(ctx, run, {buy: 3}, 0) && run.floor === 12, 'Shop: Lean Army, the floor -1'); }

// ---- 2. the policy
{ // always answers, deterministic, a whole run with seeded results
  for(let s = 0; s < 6; s++){ const run = R.newRun('pol' + s, null, 1, V, 700 + s), twin = R.newRun('pol' + s, null, 1, V, 700 + s); let stuck = 0;
    for(let g = 0; g < 900 && !run.over; g++){ const p = run.pending;
      if(p.k === 'fight'){ const res = Gh.mulberry32(Gh.hashStr('pol' + s + '|' + g))() < 0.6; R.fightDone(ctx, run, res, 0, 1, R.botFacts(run, res)); R.fightDone(ctx, twin, res, 0, 1, R.botFacts(twin, res)); continue; }
      if(p.k === 'end'){ R.choose(ctx, run, {pick: 'endless'}, 0); R.choose(ctx, twin, {pick: 'endless'}, 0); continue; }
      const a = P.answer(ctx, run), b = P.answer(ctx, twin); if(!a) stuck++; }
    ok(stuck === 0 && run.over, 'the policy answers every step of a whole run (seed ' + s + ', ' + run.over + ' at round ' + run.round + ')'); eq(run.log, twin.log, 'the same run, the same answers (seed ' + s + ')'); } }
{ // sensible: a strong card over a weak one; removes its weakest; never Reagent's Health for a small artefact when Health is short
  const run = at('pol-card', 0, 0, 3), weak = 'springtail-hopper', strong = R.cardPool(ctx, 2, run).filter(x=> rank(x) >= 2 && R.OPT.clone.can(ctx, run, {}, x) !== false).sort((x, y)=> P.power(run, y) - P.power(run, x))[0];
  run.pending = {k: 'steps', steps: [{t: 'card', o: [weak, strong]}], next: {k: 'open', a: 'shop'}}; const c = P.choices(ctx, run)[0].c; ok(c.pick === 1, 'the policy takes ' + strong + ' over ' + weak + ' (' + JSON.stringify(c) + ')');
  const r2 = at('pol-thin', 1, 2, 4); r2.pending = {k: 'act', a: 'lab', o: [{id: 'distil'}]}; const pw = Object.keys(r2.army).sort().map(id=> [id, P.power(r2, id)]).sort((x, y)=> x[1] - y[1]);
  const d = P.choices(ctx, r2)[0].c; ok(d.card === pw[0][0], 'Distil gives up the weakest card (' + d.card + ', weakest ' + pw[0][0] + ')');
  const r3 = at('pol-hp', 2, 0, 9); r3.hp = r3.maxHp = EX.HP; r3.pending = {k: 'act', a: 'lab', o: [{id: 'reagent', art: 'pebble'}]};
  ok(P.choices(ctx, r3)[0].c.leave === true, 'Reagent: ' + EX.ACT.reagent + ' Health in every match is worth more than the Pebble (+10 Shells a pass)');
  r3.pending = {k: 'act', a: 'lab', o: [{id: 'reagent', art: 'stoneSkin'}]}; ok(P.choices(ctx, r3)[0].c.pick === 0, 'Reagent: but not more than Stone Skin (Armour 1 for the bramble)'); }
{ // a small mixed league through the loop (both answerers run, the counts come back)
  const rows = LD.aiDay(705, 4, false, {id: 'test'}), ai = rows.filter(r=> r.kind === 'ai');
  ok(ai.length === 8 && ai.filter(r=> r.pol).length === 4 && ai.every(r=> r.over || r.round >= 1), 'a 4-run league twice (policy on even, then odd runs): ' + ai.map(r=> (r.pol ? 'p' : 'r') + r.wins).join(' '));
  ok(ai.filter(r=> r.pol).every(r=> Object.keys(r.picks).length > 0), 'the policy\'s answers are counted'); }

// ---- 3. the measured numbers (EXA-40 to EXA-45; tools/rogue/labdod.js, docs/design/expedition-async-2026-12-24.md section 6e)
eq([EX.RD.BAG, R.RV], [true, 10], 'the activity bag on, snapshot rules 10 (EXLUPUS1: the sixth power, skies, road, wild good; 9 was SKILLS2\'s triggers, Inspire and three cards; 8 was loop 5, EXLOOK2; a run without a loop 6: EXA-40; 2026-12-25 EXRULES1: Devour at Level 10, the Campfire\'s Drill and Tales)');
eq([EX.ACT.reagent, EX.ACT.cook, EX.RD.REST, EX.HEAL_EVERY], [4, 3, 10, 0], 'Reagent 4 Health (EXA-42), Cook +3 (EXA-44), Rest +10 (EXA-18), the 3rd-win heal once (EXA-47 not adopted)');
eq(R.ENHANCE, {armor: 1, thorns: 2, poison: 2, bleed: 2, regen: 2, shield: 3}, 'Enhance\'s skills (EXA-43)');
eq([R.V4_OUT, R.TEMPLE.moat.fx.foeHp], [['coldWelcome', 'fletch'], 30], 'no Cold Welcome or Fletch in a v 4 run, the Moat 30% (EXA-45, EXA-43; EXBAL2)');
{ const run = at('cw-old', 0, 0, 4); run.field = ['coldWelcome']; ok(R.fieldRules({}, run).fieldKinds.some(e=> e.id === R.fkId('chill')), 'a run that laid Cold Welcome keeps it'); }
{ let mend = 0; for(let i = 0; i < 200; i++){ const run = at('temper' + i, i % 4, 0); mend += R.OPT.temper.roll(ctx, run, Gh.mulberry32(i)).s === 'mend' ? 1 : 0; }
  ok(mend === 0, 'Temper never rolls Mend in a v 4 run (EXA-43)'); }

console.log(`labdod1: ${checks - fails}/${checks} checks passed`);
process.exit(fails ? 1 : 0);
