// 2026-12-23 (package OWNER1223-ROGUE2; owner 12-23 07:37 "Roguelite — Basic System v0.2"; docs/design/rogue2-system-2026-12-23.md):
// the Expedition's artefacts and activities in bramblewood-rogue.js on the real cards, road and map lists.
//   1. artefacts: 100+, per tier T1 30+ / T2 25+ / T3 20+ / T4 15+ / T5 10+, each tier's rarities, a target each, known effects only;
//   2. every artefact applies (it changes the run, a fight's setup, the cards or the perks) and survives a save; gained once;
//   3. drops by tier and act (Act 1 mostly T1, Act 3 higher, a boss one act up), never one held;
//   4. activities: each pool's size, each visit's number (Laboratory 2, Forge 3, Altar 2 from different ways, Temple 3 from different groups,
//      Campfire Rest + 2 of 3, more with `options`), every option does what it says, a bad answer changes nothing; 2026-12-25 (EXRULES1, EXA-CAMP): a v 2
//      Campfire keeps Train, Cook, Kindle; a v 4 one draws 2 of Cook, Kindle, Drill, Tales (4b: Drill and Tales do what they say);
//   5. the Shop's services (3 cards and Trim always, 3 more and Lean Army at random, an artefact), discounts;
//   6. seeded runs reproduce (the same seed and choices, the same run), 500 walks clear, every save under 4 KB; an old save keeps its map and camp;
//   7. the fields on the engine's own hook (FIELDKINDS1): your side and the foe's, Day / no mist / no wind / Tide in the rules.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const H = require('./lib/harness.js');
const R = require(path.join(ROOT, 'bramblewood-rogue.js'));
const G = require(path.join(ROOT, 'bramblewood-ghosts.js'));
const E = require(path.join(ROOT, 'bramblewood-engine.js'));

let fails = 0, checks = 0;
function ok(cond, msg){ checks++; if(!cond){ fails++; console.log('FAIL ' + msg); } }
const J = x=> JSON.stringify(x);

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
const clone = x=> JSON.parse(J(x));
const at = (run, act, row, lane)=> Object.assign(run, {act, row, lane});

// ---- 1. the artefacts
const TIERS = {1: ['starter', 'common', 'uncommon'], 2: ['rare', 'veryrare', 'superrare'], 3: ['epic', 'heroic', 'unique'], 4: ['legendary', 'mythic'], 5: ['ancient', 'divine', 'void', 'daemonic']};
const WANT = {1: 30, 2: 25, 3: 20, 4: 15, 5: 10};
const FX_KEYS = ['hp', 'heal', 'shells', 'floor', 'lvRand', 'lvAll', 'addCard', 'twin', 'picks', 'price', 'winShells', 'winHeal', 'skip', 'rest', 'options', 'scout',
  'arm', 'sh', 'lumber', 'draw', 'foeHp', 'foeHand', 'phase', 'clear', 'calm', 'tide', 'fk', 'army'];
const arts = R.RELICS.map(id=> R.ARTS[id]);
ok(arts.length >= 100 && new Set(R.RELICS).size === arts.length, '100+ artefacts, ids unique (' + arts.length + ')');
Object.keys(WANT).forEach(t=>{ const n = arts.filter(a=> a.t === +t).length; ok(n >= WANT[t], 'T' + t + ' has ' + WANT[t] + '+ (' + n + ')');
  TIERS[t].slice(0, t === '5' ? 1 : 9).forEach(r=> ok(arts.some(a=> a.t === +t && a.r === r), 'T' + t + ' holds ' + r)); });
R.TARGETS.forEach(g=> ok(arts.filter(a=> a.g === g).length >= 8, 'target ' + g + ' has 8+ artefacts'));
arts.forEach(a=>{
  ok(TIERS[a.t] && TIERS[a.t].includes(a.r), a.id + ': rarity ' + a.r + ' sits in T' + a.t);
  ok(R.TARGETS.includes(a.g), a.id + ': a target (' + a.g + ')');
  ok(Object.keys(a.fx).every(k=> FX_KEYS.includes(k)), a.id + ': known effects only (' + Object.keys(a.fx) + ')');
  ok(a.i ? Object.keys(a.fx).length > 0 : !!R.PERK_TOP[a.id], a.id + ': an effect, or a Wildpaths perk');
  [].concat(a.fx.fk || []).forEach(k=> ok(!!R.FK[k], a.id + ': field kind ' + k));
  if(a.fx.army) ok(/^(all|fly|ground|cheap|big|skill:\w+)$/.test(a.fx.army.f), a.id + ': army filter ' + a.fx.army.f); });
['oldMap', 'satchel', 'mossyStone', 'purse'].concat(Object.keys(R.PERK_TOP)).forEach(id=> ok(!!R.ARTS[id], 'the old relic ' + id + ' is an artefact'));

// ---- 2. every artefact applies and survives a save
// a signature of everything an artefact may touch: the run, the next fight's setup and rules, every card's add-ons, the perks, offers and prices
const SAMPLE = [...new Set(R.STARTERS.flatMap(s=> Object.keys(s.deck)).concat(['eagle-sharpshooter', 'otter-shieldback', 'bog-leech', 'conch-crawler', 'quillguard', 'thornvine-lasher']))].filter(id=> defs[id]);
function sig(run){
  const army = clone(run.army); SAMPLE.forEach(id=>{ if(!army[id]) army[id] = 1; }); const r2 = Object.assign(clone(run), {army});
  const shop = clone(run); at(shop, 1, 2, R.makeMap(shop.seed, shop.v)[0][2].indexOf('peddler')); shop.pending = null; R.enter(ctx, shop, shop.lane, 1);
  const won = clone(run); won.pending = {k: 'fight', kind: 'fight', foe: null}; R.fightDone(ctx, won, true, won.hp, 1);
  return J({run, scout: R.fxSum(run, 'scout'), fm: R.fightMods(run), rules: R.fieldRules({dark: 'dark', misty: true, wind: 2, phase: 'cycle'}, run), cards: SAMPLE.map(id=> R.cardMods(defs, r2, id)),
    ranks: R.relicRanks(run), acts: ['lab', 'forge', 'altar', 'temple'].map(k=> R.actOffers(ctx, run, k).length), shop: shop.pending && shop.pending.stock.map(s=> s.price),
    won: [won.shells, won.hp, won.pending && won.pending.steps[0] && won.pending.steps[0].o.length],
    skip: (()=>{ const s = clone(won); return R.choose(ctx, s, {skip: true}, 1) && s.shells; })(), rest: (()=>{ const c = clone(run); c.hp = 1; c.pending = {k: 'camp', o: []}; R.choose(ctx, c, {pick: 'rest'}, 1); return c.hp; })()});
}
const base = ()=>{ const run = R.newRun('art-base', 'skyward', 1); at(run, 1, 1, 1); run.hp = 30; run.shells = 300; return run; };
const sig0 = sig(base());
arts.forEach(a=>{
  const run = base();
  ok(R.gainArt(ctx, run, a.id) && run.relics.includes(a.id), a.id + ': gained');
  ok(!R.gainArt(ctx, run, a.id) && run.relics.filter(x=> x === a.id).length === 1, a.id + ': once only');
  ok(sig(run) !== sig0.replace('"relics":[]', '"relics":["' + a.id + '"]'), a.id + ': changes something');
  const back = R.parseSave(J({meta: R.newMeta(), run})).run;
  ok(back && J(back) === J(run) && sig(back) === sig(run), a.id + ': survives a save');
});
// the effects as written, on a few
{
  const g = (id, f)=>{ const run = base(); R.gainArt(ctx, run, id); return f(run); };
  ok(g('oakHeart', r=> r.maxHp === R.EX.HP + 10 && r.hp === 40), 'Oak Heart: +10 max Health, healed by it');
  ok(g('waxSeal', r=> r.floor === R.EX.FLOOR - 1) && g('starMap', r=> r.floor === R.EX.FLOOR - 3), 'floor -1, -3');
  ok(g('kingsRansom', r=> r.shells === 500), 'King\'s Ransom: +200 Shells');
  ok(g('alchemistKit', r=> Object.values(r.levels).every(l=> l === 2)), 'Alchemist\'s Kit: every card +1 level');
  ok(g('twinFigurine', r=> R.armySize(r) === 18) && g('seedPouch', r=> R.armySize(r) === 17), 'copies and a new card join');
  ok(g('stoneSkin', r=> R.fightMods(r).arm === 1) && g('aegisWood', r=> R.fightMods(r).arm === 2 && R.fightMods(r).sh === 10), 'Bramble Armour and Shield in a fight');
  ok(g('lionsMane', r=> R.fightMods(r).draw === 1 && R.fightMods(r).lumber === 1), 'opening card and Lumber');
  ok(g('voidLantern', r=> R.fightMods(r).foeHp === 25 && R.fightMods(r).foeHand === 1), 'the foe\'s bramble and hand');
  ok(g('falconHood', r=> R.cardMods(defs, r, 'kittiwake-flock').atk === 1 && R.cardMods(defs, r, 'raft-spider').atk === 0), 'Falconer\'s Hood: Flyers only');
  ok(g('dragonScale', r=> R.mergeEffects(defs['limpet-clinger'].effects, R.cardMods(defs, r, 'limpet-clinger')).armor === (defs['limpet-clinger'].effects.armor || 0) + 1), 'Dragon Scale: +1 Armor on top of a card\'s own');
  const caps = base(); ['voidLantern', 'thunderHorn', 'briarMoat', 'huntersMark', 'eclipseStone'].forEach(id=> R.gainArt(ctx, caps, id));
  ok(R.fightMods(caps).foeHp === R.EX.FOE_HP_CAP && R.fightMods(caps).foeHand === R.EX.FOE_HAND_CAP, 'the foe\'s cuts are capped');
  const both = base(); R.gainArt(ctx, both, 'sunstone'); R.gainArt(ctx, both, 'moonstone'); ok(R.fieldRules({}, both).phase === 'night', 'two phases: the last taken wins');
  const m = R.mergeEffects({speed: {kind: 'swift'}, triggers: [{on: 'onSpawn', do: 'drawCard', count: 1}]}, {add: {speed: 1, armor: 2}, trig: [{on: 'onKill', do: 'buff', amount: 1, amount2: 1, who: 'self'}]});
  ok(J(m.speed) === '{"kind":"swift"}' && m.armor === 2 && m.triggers.length === 2, 'mergeEffects: an object skill keeps its value, triggers join');
}

// ---- 3. drops by tier and act
{
  const mean = (act, src)=>{ const run = R.newRun('drop', 'riverbank', 1); run.act = act; const r = G.mulberry32(act * 7 + (src === 'boss' ? 1 : 0)); let s = 0;
    for(let i = 0; i < 2000; i++) s += R.ARTS[R.artRoll(run, r, src)].t; return s / 2000; };
  const a1 = mean(1, 'act'), a2 = mean(2, 'act'), a3 = mean(3, 'act'), b1 = mean(1, 'boss'), b3 = mean(3, 'boss');
  ok(a1 < 1.6 && a1 < a2 && a2 < a3 && a3 > 2.6, 'tiers rise by act (' + [a1, a2, a3].map(x=> x.toFixed(2)) + ')');
  ok(b1 > a1 && b3 > a3, 'a boss draws one act up (' + b1.toFixed(2) + ', ' + b3.toFixed(2) + ')');
  const full = R.newRun('drop2', 'riverbank', 1); full.relics = R.RELICS.filter(id=> R.ARTS[id].t === 1);
  const r = G.mulberry32(5); ok(Array.from({length: 200}, ()=> R.artRoll(full, r, 'act')).every(id=> id && R.ARTS[id].t !== 1), 'a tier held whole: the nearest tier instead');
  const run = R.newRun('drop3', 'bogland', 1); at(run, 2, 4, 1); const o = R.artOffers(run, 3, 'boss');
  ok(o.length === 3 && new Set(o).size === 3 && J(o) === J(R.artOffers(clone(run), 3, 'boss')), 'a boss offers 3 different artefacts, the same on a reload');
}

// ---- 4. the activities
const P = Object.assign({}, R.POOLS, {camp: R.POOLS.camp.filter(id=> !R.V4_ONLY.includes(id))}); // EXRULES1 (2026-12-25): these v 2 runs' Campfire; Drill and Tales are v 4's (4b)
ok(P.lab.length >= 10 && P.forge.length >= 10 && P.altar.length >= 10 && P.camp.length === 3 && P.temple.length >= 10, 'pools: Laboratory, Forge, Altar 10+, Campfire 3, Temple 10+');
ok(R.POOLS.camp.length === 5 && ['drill', 'tales'].every(id=> R.POOLS.camp.includes(id) && R.V4_ONLY.includes(id)), 'the Campfire pool: Train, Cook, Kindle, and the v 4 Drill and Tales');
['temper', 'hone', 'tech', 'refit', 'strip', 'enhance'].forEach(id=> ok(P.forge.includes(id), 'the Forge has ' + id));
['bestow', 'sacrifice', 'consume'].forEach(c=> ok(P.altar.filter(id=> R.OPT[id].c === c).length >= 3, 'the Altar has 3+ ' + c));
['terrain', 'env', 'buff', 'hazard', 'deploy'].forEach(c=> ok(P.temple.filter(id=> R.TEMPLE[id].c === c).length >= 2, 'the Temple has 2+ ' + c));
const kinds = R.makeMap('acts').flat(2); ['lab', 'forge', 'altar', 'temple'].forEach(k=> ok([0, 1, 2, 3, 4, 5, 6, 7].some(i=> R.makeMap('acts' + i).flat(2).includes(k)), k + ' appears on maps'));
{
  const seen = {lab: new Set(), forge: new Set(), altar: new Set(), temple: new Set(), camp: new Set()};
  for(let i = 0; i < 300; i++){
    const run = R.newRun('act' + i, R.STARTERS[i % 3].id, 1); at(run, 1 + i % 3, 1 + i % 3, i % 3); // states that open different options
    const first = Object.keys(run.army).sort()[i % 5]; if(i % 2) run.army[first]++; if(i % 3 === 1){ run.shells = 100; run.hp = 30; }
    if(i % 4 === 1) run.patches[first] = {atk: 0, hp: 0, add: {}, tech: 'spyglass'}; if(i % 5 === 2) R.gainArt(ctx, run, 'acorn');
    Object.keys(seen).forEach(k=>{ const o = R.actOffers(ctx, run, k), ids = o.map(x=> x.id);
      ok(o.length === R.EX.ACT_N[k], k + ' offers ' + R.EX.ACT_N[k] + ' (' + ids + ')');
      ok(new Set(ids).size === ids.length && ids.every(id=> P[k].includes(id)), k + ': different options from its pool');
      if(k === 'altar') ok(new Set(ids.map(id=> R.OPT[id].c)).size === ids.length, 'the Altar\'s two from different ways (' + ids + ')');
      if(k === 'temple') ok(new Set(ids.map(id=> R.TEMPLE[id].c)).size === ids.length, 'the Temple\'s three from different groups (' + ids + ')');
      ok(J(o) === J(R.actOffers(ctx, clone(run), k)), k + ': the same offer on a reload');
      ids.forEach(id=> seen[k].add(id)); }); }
  Object.keys(seen).forEach(k=> ok(seen[k].size === P[k].length, k + ': every option turns up (' + seen[k].size + '/' + P[k].length + ')'));
  const more = R.newRun('more', 'riverbank', 1); at(more, 1, 1, 0); R.gainArt(ctx, more, 'cartographerSet');
  ok(R.actOffers(ctx, more, 'forge').length === 5 && R.actOffers(ctx, more, 'lab').length === 4 && R.actOffers(ctx, more, 'camp').length === 2, 'options +2: Forge 5, Laboratory 4, the Campfire stays 2');
}
// every option, done once from a state where it can be done: the run changes and saves; a bad pick or a second answer changes nothing
{
  const setup = (id)=>{ const run = R.newRun('opt-' + id, 'riverbank', 1); at(run, 2, 2, 1); run.shells = 200; run.hp = 30;
    const first = Object.keys(run.army).sort()[0]; run.army[first] += 1; // 17 cards: one above the floor
    if(['refit', 'strip'].includes(id)) run.patches[first] = {atk: 0, hp: 0, add: {}, tech: 'barkPlate'};
    if(id === 'meltdown') R.gainArt(ctx, run, 'acorn');
    return run; };
  const roll = (run, id, a)=>{ const r = G.mulberry32(3); let o; for(let k = 0; k < 40; k++){ o = Object.assign({id}, R.OPT[id] && R.OPT[id].roll ? R.OPT[id].roll(ctx, run, r) : {}); if(R.optOk(ctx, run, o)) return o; } return o; };
  Object.keys(P).forEach(a=> P[a].forEach(id=>{
    const run = setup(id), o = roll(run, id, a), need = R.OPT[id] ? R.OPT[id].need : 0;
    ok(R.optOk(ctx, run, o), a + ' ' + id + ': can be done here (' + J(o) + ')');
    run.pending = a === 'camp' ? {k: 'camp', o: [o]} : {k: 'act', a, o: [o]};
    const cards = []; for(let i = 0; i < need; i++) cards.push(R.optTargets(ctx, run, o, i).filter(x=> !cards.includes(x))[0]);
    const c = a === 'camp' ? Object.assign({pick: id}, need === 1 ? {card: cards[0]} : {cards}) : Object.assign({pick: 0}, need === 1 ? {card: cards[0]} : {cards});
    if(need) ok(!R.choose(ctx, clone(run), Object.assign({}, c, need === 1 ? {card: 'no-such-card'} : {cards: cards.slice(0, need - 1)}), 1), a + ' ' + id + ': a bad pick is refused');
    const before = J(Object.assign(clone(run), {pending: null, done: 0, updatedAt: 0}));
    ok(R.choose(ctx, run, c, 2), a + ' ' + id + ': done (' + J(c) + ')');
    ok(!run.pending && run.done === 1, a + ' ' + id + ': the stop ends');
    ok(J(Object.assign(clone(run), {pending: null, done: 0, updatedAt: 0})) !== before || J(R.fieldRules({}, run)) !== '{}' || R.fxList(run).length, a + ' ' + id + ': the run changed');
    ok(J(R.parseSave(J({run})).run) === J(run), a + ' ' + id + ': the run saves');
    ok(!R.choose(ctx, run, c, 3), a + ' ' + id + ': answered once');
  }));
  // what some do, by the numbers
  const go = (id, f, pre)=>{ const run = setup(id); if(pre) pre(run); const o = roll(run, id); run.pending = {k: 'act', a: 'forge', o: [o]};
    const need = R.OPT[id].need, cards = []; for(let i = 0; i < need; i++) cards.push(R.optTargets(ctx, run, o, i).filter(x=> !cards.includes(x))[0]);
    const before = clone(run); R.choose(ctx, run, Object.assign({pick: 0}, need === 1 ? {card: cards[0]} : {cards}), 1); return f(run, before, cards, o); };
  ok(go('hone', (r, b, [id])=> r.patches[id].atk === 1 && r.patches[id].hp === 1), 'Hone: +1/+1');
  ok(go('tech', (r, b, [id], o)=> r.patches[id].tech === o.t && R.mergeEffects(defs[id].effects, R.cardMods(defs, r, id))[Object.keys(R.TECH[o.t])[0]]), 'Fit Tech: the module\'s skill on the card');
  ok(go('strip', (r, b, [id])=> !r.patches[id].tech && r.shells === b.shells + R.EX.ACT.strip), 'Strip Tech: gone, Shells back');
  ok(go('temper', (r, b, c, o)=> o.s === 'hp' ? r.maxHp === b.maxHp + R.BR_UP.hp : R.brOf(r)[o.s] === R.BR_UP[o.s]), 'Temper: one Bramble stat up');
  ok(go('whet', r=> R.cardMods(defs, r, 'water-vole').atk === 1), 'Whetstone: cheap cards +1 Attack');
  ok(go('devour', (r, b, [x, y])=> R.armySize(r) === R.armySize(b) - 1 && r.patches[y].atk === Math.ceil((defs[x].attack || 0) / 2)), 'Devour: one gone, the other fed');
  ok(go('vow', (r, b)=> r.floor === b.floor + 1 && R.fxSum(r, 'picks') === 1), 'Vow: floor +1, picks +1');
  ok(go('meltdown', (r, b, c, o)=> !r.relics.includes(o.lose) && r.relics.includes(o.art) && R.ARTS[o.art].t === R.ARTS[o.lose].t + 1), 'Meltdown: one artefact into a tier higher');
  ok(go('transmute', (r, b, [id])=> R.armySize(r) === R.armySize(b) && Object.keys(r.army).some(k=> !b.army[k])), 'Transmute: a card becomes another');
  // the Temple: a field for every fight to come, once each
  const t = R.newRun('temple', 'bogland', 1); at(t, 1, 2, 0); t.pending = {k: 'act', a: 'temple', o: [{id: 'coldWelcome'}]};
  ok(R.choose(ctx, t, {pick: 0}, 1) && t.field.includes('coldWelcome') && R.fieldRules({}, t).fieldKinds.some(e=> e.id === 'exChill'), 'the Temple lays a field');
  t.pending = {k: 'act', a: 'temple', o: [{id: 'coldWelcome'}]}; ok(!R.choose(ctx, t, {pick: 0}, 2), 'a field is laid once');
  ok(R.choose(ctx, t, {leave: true}, 3) && !t.pending, 'an activity can be left');
}

// ---- 4b. EXRULES1 (2026-12-25, EXA-CAMP): the v 4 Campfire. Rest and 2 of Cook, Kindle, Drill, Tales; Drill: its unit(s) +ACT.drill/+ACT.drill for the next
// match only; Tales: every secondary mission for a new one (never the one it was), the primary kept; neither is offered or done in a v 2 run
{
  const v4 = seed=>{ const run = R.newRun(seed, null, 1, R.ROUND_V, 700); R.choose(ctx, run, {pick: 0}, 1); R.choose(ctx, run, {cards: run.pending.o.slice(0, 3)}, 1); return run; };
  const seen = new Set(); for(let i = 0; i < 60; i++) R.actOffers(ctx, v4('camp4-' + i), 'camp').forEach(o=> seen.add(o.id));
  ok(J([...seen].sort()) === J(['cook', 'drill', 'kindle', 'tales']), 'v 4 Campfire: Cook, Kindle, Drill and Tales all turn up, never Train (' + [...seen].sort() + ')');
  const v2 = R.newRun('camp2', 'riverbank', 1); at(v2, 1, 3, 0); ok(!R.optOk(ctx, v2, {id: 'drill'}) && !R.optOk(ctx, v2, {id: 'tales'}), 'v 2: Drill and Tales are closed');
  // Drill
  let run = v4('drill'); const units = Object.keys(run.army).sort().filter(id=> defs[id].attack != null), [a, b] = units, spell = Object.keys(defs).find(id=> defs[id].attack == null && defs[id].health == null);
  run.pending = {k: 'camp', o: [{id: 'drill'}, {id: 'cook'}]}; const need = R.OPT.drill.need, ids = [a, b].slice(0, need), ans = need === 1 ? {pick: 'drill', card: a} : {pick: 'drill', cards: ids};
  ok(!R.choose(ctx, clone(run), {pick: 'drill', card: 'no-such-card'}, 1) && !R.choose(ctx, clone(run), {pick: 'drill', cards: [a, a]}, 1), 'Drill: a bad pick is refused');
  if(spell){ const s2 = clone(run); s2.army[spell] = 1; ok(!R.optTargets(ctx, s2, {id: 'drill'}, 0).includes(spell), 'Drill: a spell is no target'); }
  const m0 = [a, b].map(id=> R.cardMods(defs, run, id));
  ok(R.choose(ctx, run, ans, 2) && run.pending.k === 'fight', 'Drill is taken (' + need + ' card' + (need > 1 ? 's' : '') + '), the next match waits');
  ok([a, b].every((id, i)=>{ const m = R.cardMods(defs, run, id), up = i < need ? R.EX.ACT.drill : 0; return m.atk === m0[i].atk + up && m.hp === m0[i].hp + up; }), 'Drill: its card' + (need > 1 ? 's' : '') + ' +' + R.EX.ACT.drill + '/+' + R.EX.ACT.drill + ' in the match, no other');
  const snap = R.snapshotOf(run); ok(snap && snap.patches[a].drill === R.EX.ACT.drill, 'Drill: the match\'s snapshot carries it');
  R.fightDone(ctx, run, true, 0, 3, null); ok([a, b].every((id, i)=> R.cardMods(defs, run, id).atk === m0[i].atk && R.cardMods(defs, run, id).hp === m0[i].hp), 'Drill: one match only');
  // Tales
  run = v4('tales'); const prim = run.missions.filter(m=> R.MISSIONS[m.id].p), sec = run.missions.filter(m=> !R.MISSIONS[m.id].p).map(m=> m.id);
  run.pending = {k: 'camp', o: [{id: 'tales'}]};
  ok(sec.length >= 1 && R.choose(ctx, run, {pick: 'tales'}, 2) && run.pending.k === 'fight', 'Tales is taken (' + sec + ')');
  const after = run.missions.filter(m=> !R.MISSIONS[m.id].p).map(m=> m.id);
  ok(after.length === sec.length && after.every(id=> !sec.includes(id)), 'Tales: each secondary mission is a new one (' + sec + ' -> ' + after + ')');
  ok(J(run.missions.filter(m=> R.MISSIONS[m.id].p)) === J(prim), 'Tales: the primary stays');
  const none = v4('tales0'); none.missions = none.missions.filter(m=> R.MISSIONS[m.id].p); ok(!R.optOk(ctx, none, {id: 'tales'}), 'Tales: closed with no secondary mission');
  // the bot answers a Drill camp (two cards), and a replay gives the same run
  let n = 0, drilled = 0; for(let k = 0; k < 8; k++){ const c = v4('drill-bot' + k); c.pending = {k: 'camp', o: [{id: 'drill'}, {id: 'tales'}]}; if(R.botAnswer(ctx, c) && c.pending.k === 'fight') n++; if(Object.keys(c.patches).some(id=> c.patches[id].drill)) drilled++; }
  ok(n === 8, 'the model\'s bot answers every Drill / Tales camp (' + n + '/8; ' + drilled + ' drilled)');
}

// ---- 5. the Shop
{
  let more = 0, lean = 0; const N = 300;
  for(let i = 0; i < N; i++){ const run = R.newRun('shop' + i, R.STARTERS[i % 3].id, 1); at(run, 1, 2, R.makeMap(run.seed, run.v)[0][2].indexOf('peddler')); run.pending = null;
    ok(R.enter(ctx, run, run.lane, 1), 'enter the Peddler'); const s = run.pending.stock, n = s.filter(x=> x.t === 'card').length;
    ok(n === 3 || n === 6, 'cards: 3, or 6 (' + n + ')'); if(n === 6) more++;
    ok(s.some(x=> x.t === 'trim') && s.some(x=> x.t === 'relic' && R.ARTS[x.id]) && s.some(x=> x.t === 'boon'), 'Trim, an artefact and a boon');
    if(s.some(x=> x.t === 'lean')) lean++; }
  ok(more / N > 0.3 && more / N < 0.5, 'another 3 cards about 40% (' + more + '/' + N + ')');
  ok(lean / N > 0.25 && lean / N < 0.45, 'Lean Army about 35% (' + lean + '/' + N + ')');
  const run = R.newRun('shopL', 'riverbank', 1); run.shells = 999; run.pending = {k: 'shop', stock: [{t: 'lean', price: 60}, {t: 'relic', id: 'amberHeart', price: 150}], sold: []};
  ok(R.choose(ctx, run, {buy: 0}, 1) && run.floor === R.EX.FLOOR - 1 && run.shells === 939, 'Lean Army: the floor -1');
  ok(R.choose(ctx, run, {buy: 1}, 2) && run.maxHp === R.EX.HP + 20, 'an artefact bought lands its once-effect');
  const cheap = R.newRun('shopP', 'riverbank', 1); R.gainArt(ctx, cheap, 'tradersScale'); at(cheap, 1, 2, R.makeMap(cheap.seed, cheap.v)[0][2].indexOf('peddler')); cheap.pending = null; R.enter(ctx, cheap, cheap.lane, 1);
  const full = R.newRun('shopP', 'riverbank', 1); at(full, 1, 2, cheap.lane); full.pending = null; R.enter(ctx, full, full.lane, 1);
  ok(cheap.pending.stock.every((x, i)=> x.price === Math.round(full.pending.stock[i].price * 0.8)), 'Trader\'s Scale: prices -20%');
}

// ---- 6. seeded runs reproduce; whole runs clear and save small; old saves
const prng = s=> G.mulberry32(G.hashStr('walker2:' + s));
function walk(seed, starter, pr){
  const run = R.newRun(seed, starter, 1), pick = a=> a[Math.floor(pr() * a.length)], acts = {};
  for(let guard = 0; !run.over && guard < 500; guard++){ const p = run.pending;
    if(!p){ const s = pick(R.reachable(run)); R.enter(ctx, run, s.lane, 1); }
    else if(p.k === 'fight') R.fightDone(ctx, run, true, Math.max(1, run.hp - Math.floor(pr() * 9)), 1);
    else if(p.k === 'steps'){ const s = p.steps[0]; if(!R.choose(ctx, run, {pick: Math.floor(pr() * s.o.length), card: pick(Object.keys(run.army).sort())}, 1)) R.choose(ctx, run, {skip: true}, 1); }
    else if(p.k === 'event'){ if(!R.choose(ctx, run, {pick: pr() < 0.5 ? 0 : 1}, 1)) R.choose(ctx, run, {pick: 1}, 1); }
    else if(p.k === 'shop'){ R.choose(ctx, run, {buy: Math.floor(pr() * p.stock.length), card: pick(Object.keys(run.army).sort())}, 1); R.choose(ctx, run, {leave: true}, 1); }
    else if(p.k === 'camp' || p.k === 'act'){ const o = pick(p.o), need = R.OPT[o.id] ? R.OPT[o.id].need : 0, cards = [];
      for(let i = 0; i < need; i++){ const t = R.optTargets(ctx, run, o, i).filter(x=> !cards.includes(x)); if(t.length) cards.push(pick(t)); }
      const c = Object.assign({pick: p.k === 'camp' ? o.id : p.o.indexOf(o)}, need === 1 ? {card: cards[0]} : {cards});
      if(R.choose(ctx, run, c, 1)) acts[p.a || 'camp'] = (acts[p.a || 'camp'] || 0) + 1; else R.choose(ctx, run, p.k === 'camp' ? {pick: 'rest'} : {leave: true}, 1); }
  }
  return {run, acts};
}
{
  const a = walk('repro', 'riverbank', prng(1)), b = walk('repro', 'riverbank', prng(1));
  ok(J(a.run) === J(b.run), 'the same seed and choices: the same run');
  ok(J(walk('repro2', 'riverbank', prng(1)).run) !== J(a.run), 'another seed: another run');
  let cleared = 0, maxSave = 0, arts = 0; const acts = {};
  for(let i = 0; i < 500; i++){ const w = walk('w' + i, R.STARTERS[i % 3].id, prng(100 + i)); if(w.run.over === 'cleared') cleared++;
    maxSave = Math.max(maxSave, J({meta: R.newMeta(), run: w.run}).length); arts += w.run.relics.length; Object.keys(w.acts).forEach(k=> acts[k] = (acts[k] || 0) + w.acts[k]); }
  console.log('500 walks: cleared ' + cleared + ', artefacts a run ' + (arts / 500).toFixed(2) + ', largest save ' + maxSave + ' B, activities done ' + J(acts));
  ok(cleared === 500, 'every won-out walk reaches the end (' + cleared + ')');
  ok(maxSave < 4096, 'every save under 4 KB (' + maxSave + ')');
  ['lab', 'forge', 'altar', 'temple', 'camp'].forEach(k=> ok((acts[k] || 0) > 50, k + ' visited and used (' + (acts[k] || 0) + ')'));
  // an old save (v 1): its map keeps the old stops; its camp offers Train as before
  const old = R.newRun('old-save', 'riverbank', 1); old.v = 1; delete old.field; delete old.fx; delete old.br;
  ok(R.makeMap(old.seed, 1).flat(2).every(k=> !['lab', 'forge', 'altar', 'temple'].includes(k)), 'v1: no new stops on an old map');
  old.pending = {k: 'camp'}; const ids = Object.keys(old.army).sort();
  ok(R.choose(ctx, old, {pick: 'train', cards: [ids[0], ids[1]]}, 1) && old.levels[ids[0]] === 2, 'v1: an old camp trains');
  ok(J(R.fightMods(old)) === J({arm: 0, sh: 0, lumber: 0, draw: 0, foeHp: 0, foeHand: 0}) && J(R.fieldRules({phase: 'cycle'}, old)) === '{"phase":"cycle"}', 'v1: no add-ons where none were');
}

// a tampered save (a prototype key as an id) is refused, never thrown on
{
  const bad = R.newRun('bad', 'riverbank', 1); bad.relics = ['constructor', '__proto__']; bad.field = ['toString']; bad.patches[Object.keys(bad.army)[0]] = {atk: 0, hp: 0, add: {}, tech: 'constructor', enh: 5};
  let threw = false; try{ R.fxList(bad); R.fightMods(bad); R.fieldRules({}, bad); Object.keys(bad.army).forEach(id=> R.cardMods(defs, bad, id)); }catch(e){ threw = e; }
  ok(!threw && R.fxList(bad).length === 0, 'unknown artefact, field and Tech ids are skipped (' + threw + ')');
  bad.pending = {k: 'act', a: 'lab', o: [{id: 'constructor'}, {id: 'hasOwnProperty'}, null]};
  ok(!R.choose(ctx, bad, {pick: 0}, 1) && !R.choose(ctx, bad, {pick: 1}, 1) && !R.choose(ctx, bad, {pick: 2}, 1) && !R.gainArt(ctx, bad, 'toString'), 'prototype-key options and artefacts are refused');
}

// ---- 7. the fields on the engine's hook (FIELDKINDS1): your side and the foe's
{
  const run = R.newRun('fields', 'riverbank', 1); run.field = ['hardyGround', 'coldWelcome', 'sunlit', 'clearSky', 'stillAir', 'highWater'];
  const rules = R.fieldRules({phase: 'cycle', dark: 'dark', misty: true, wind: 3, heavyWind: 0.25}, run);
  ok(rules.phase === 'day' && !rules.dark && !rules.misty && !rules.wind && !rules.heavyWind && rules.permaTide, 'Day, no dark or mist, no wind, the Tide in');
  ok(rules.fieldKinds.find(e=> e.id === 'exHardy').side === 'away' && rules.fieldKinds.find(e=> e.id === 'exChill').side === 'home', 'yours on the visitor\'s side (the map is home), the foe\'s on its own');
  const flip = R.fieldRules({fieldKindsHome: 'A'}, run); ok(flip.fieldKinds.find(e=> e.id === 'exHardy').side === 'home', 'where you are home, yours is home');
  const keep = R.fieldRules({fieldKinds: ['homeArmor']}, run); ok(keep.fieldKinds[0] === 'homeArmor' && keep.fieldKinds.length === 3, 'a map\'s own field kinds stay');
  const e = E.makeSimEngine(defs, E.mulberry32(1), {recordEvents: true, rules}), Pl = {1: e.newPlayer(1, {}), 2: e.newPlayer(2, {})}, stats = {}, events = [];
  const sideOf = id=> id === 1 ? 'A' : 'B', put = pid=>{ e.debugSpawnCard(Pl, sideOf, pid, 'water-vole', 'left', stats, events); return H.boardCards(Pl[pid])[0]; };
  const a = put(1), b = put(2), base = defs['water-vole'];
  const ticks = events.filter(ev=> ev.type === 'fieldTick' && ev.field === 'fieldKind');
  ok(a.maxHp === base.health + 1 && ticks.some(t=> t.fk === 'exHardy' && t.side === 'A'), 'Hardy Ground: your unit arrives +1 Health');
  ok(b.maxHp === base.health && (b.wait || 0) === (base.wait || 0) + 1 && ticks.some(t=> t.fk === 'exChill' && t.side === 'B'), 'Cold Welcome: the foe\'s unit arrives +1 Wait');
  ok(!ticks.some(t=> t.fk === 'exHardy' && t.side === 'B') && !ticks.some(t=> t.fk === 'exChill' && t.side === 'A'), 'neither touches the other side');
}

// ---- the module stays DOM-free
const src = fs.readFileSync(path.join(ROOT, 'bramblewood-rogue.js'), 'utf8');
['document', 'localStorage', 'setTimeout', 'Math.random', 'Date.now'].forEach(w=> ok(!src.includes(w), 'bramblewood-rogue.js uses ' + w));

console.log(`rogue2-2026-12-23: ${checks - fails}/${checks} checks passed`);
if(fails) process.exit(1);
