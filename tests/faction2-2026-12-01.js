#!/usr/bin/env node
// Package FACTION2-build (2026-12-01; owner 12-01 00:23, FACTION2-1..3 a; docs/design/faction2-2026-12-01.md + .json): checks that
//   1. the cards: 35 a side (15 / 10 / 10 on Maps 0-20 / 21-40 / 41-60) + 15 Ford folk, as the design lists them; the 30 new cards; the three that join
//      and the four that leave the Factions pool; every pool card on a list; natural animals to Map 40; Level 1 inside the budget at its track map;
//   2. symmetry: the two tracks share their steps, rarity and copies (Commons x2) map by map; the skips on Maps 1, 24, 43; the first Rare on Map 14;
//      finales Very Rare 20, Heroic 40, Unique 60; 21 / 12 / 11 track copies a band;
//   3. the track (the real functions over a stubbed save): the schedule incl. the tutorial's two steps and the maps with nothing due, a 'both' player
//      alternating, an old save resuming at its highest cleared map, a step never given twice;
//   4. the pool never refills: copies leave for good, owned copies count against it, nothing gives more than the deck cap; a random draw never takes
//      what the track still owes; nothing before its release map;
//   5. the faction pack: 2 own + 1 open slot (Ford card or the other side's), the fallbacks; the own slots never hold the other side;
//   6. no fuse / feed / disenchant / melt for faction cards (isFactionPoolDef in every path) and no bonus copy;
//   7. Level 1 kept (FACTION_COPY_LEVEL0 = false) and project-state says so; the texts are TX keys with 12 pack rows; the track view is wired.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const rd = rel=> fs.readFileSync(path.join(ROOT, rel), 'utf8');
let fail = 0, checks = 0; const ok = (c, m)=>{ checks++; if(!c){ fail++; console.log('  ✗', m); } };
const app = rd('arena_app.js');
const B = require(path.join(ROOT, 'tools', 'lib_bramble.js')), G = B.G;
const cards = JSON.parse(rd('canonical/cards.json')), byId = {}; cards.forEach(c=> byId[c.id] = c);
const D = JSON.parse(rd('docs/design/faction2-2026-12-01.json'));
const T = require(path.join(ROOT, 'tools', 'skill_costs.js')).make(JSON.parse(rd('canonical/skill-costs.json')));
const TR = G.FACTION2_TRACK, GEN = G.FACTION2_GENERIC;
const isPool = c=> c && c.source && c.source.kind === 'pack' && +c.source.tier === 11;
const sideOf = c=> c.source.side === 'tribes' ? 'hummingbirds' : c.source.side === 'shared' ? 'generic' : 'otters';

// ---- 1. the cards
const design = {otters: D.sides.otters.cards, hummingbirds: D.sides.hummingbirds.cards, generic: D.generic};
['otters', 'hummingbirds'].forEach(side=>{
  const l = TR[side], band = (a, b)=> l.filter(([s])=> (s === 'T1' || s === 'T2' ? 0 : s) >= a && (s === 'T1' || s === 'T2' ? 0 : s) <= b).length;
  ok(l.length === 35 && band(0, 20) === 15 && band(21, 40) === 10 && band(41, 60) === 10, `1. ${side}: 35 cards, 15 / 10 / 10 on Maps 0-20 / 21-40 / 41-60 (${band(0, 20)} / ${band(21, 40)} / ${band(41, 60)})`);
  ok(JSON.stringify(l.map(([s, id])=> [s, id])) === JSON.stringify(D.sides[side].track.map(t=> [t.at ? t.at.replace('-', '') : t.map, t.card])), `1. ${side}: the track is the design's list, in order`); });
ok(GEN.length === 15 && JSON.stringify(GEN) === JSON.stringify(D.generic.map(c=> [c.map, c.id])), '1. the Ford folk: 15, the design\'s list');
const all = [].concat(design.otters, design.hummingbirds, design.generic);
const missing = all.filter(r=> !byId[r.id] || !isPool(byId[r.id]) || sideOf(byId[r.id]) !== r.side.replace(/^generic$/, 'generic'));
ok(!missing.length, '1. every design card is in cards.json on its side of the Factions pool: ' + missing.map(r=> r.id).join(', '));
const DEV = {'shell-cracker': [2, 6]}; // the design's 2/7 is the Farm Dog's twin line (tests/content12): 2/6
// 2026-12-03 (TESTFIX25): SHAPE1 (owner 12-03 08:25) reshaped every faction card's Level 1 stats (BUFF1 / BUFF1b, owner 15:18, buffed some again);
// a card's stats may be the ones its last dated line names, cost / Wait / rarity stay the design's
const { shapedTo } = require('./lib/redesign.js');
// 2027-01-01 (FACTIONKIT2-1): the Hummingbirds' two tutorial cards mirror the Otters' (3 Attack and Wait 1; quick), not the design's numbers
const LATER = {'nectar-sipper': {attack: 3, health: 4, wait: 1}, 'sunthroat-courier': {attack: 2, health: 4, wait: 0}, 'nectar-vintner': {attack: 1, health: 2} /* NOTES1 (2027-01-01): its nurse brings Berries */};
const statBad = all.map(r=> Object.assign({}, r, LATER[r.id])).filter(r=> byId[r.id] && (((byId[r.id].attack !== (DEV[r.id] || [r.attack])[0] || byId[r.id].health !== (DEV[r.id] || [0, r.health])[1]) && !shapedTo(byId[r.id])) || byId[r.id].cost !== r.cost || byId[r.id].wait !== r.wait || byId[r.id].rarity !== r.rarity));
ok(!statBad.length, '1. Level 1 stats, cost, Wait and rarity as the design (the refits; one twin-line fix): ' + statBad.map(r=> r.id).join(', '));
const NEW = all.filter(r=> r.new).map(r=> r.id);
ok(NEW.length === 30 && design.otters.filter(r=> r.new).length === 8 && design.hummingbirds.filter(r=> r.new).length === 12 && design.generic.filter(r=> r.new).length === 10, `1. 30 new cards: 8 Otter, 12 Hummingbird, 10 Ford folk (${NEW.length})`);
const nids = cards.map(c=> c.numericId); ok(new Set(nids).size === nids.length, '1. numericId unique');
ok(NEW.every(id=> byId[id].levelBonus && Object.keys(byId[id].levelBonus).length && byId[id].speeches && byId[id].icon && byId[id].flavor && byId[id].animal), '1. each new card has its Level 2-10 growth, an icon (the art stands in), a flavour line and an animal');
const listed = new Set(all.map(r=> r.id)), stray = cards.filter(c=> isPool(c) && !c.test && !listed.has(c.id)).map(c=> c.id);
ok(!stray.length, '1. every Factions-pool card is on a track or the Ford list: ' + stray.join(', '));
['otter-centurion', 'crimson-wing-drumcaller', 'mother-carrier'].forEach(id=> ok(isPool(byId[id]), `1. ${id} joins the pool`));
ok(byId['otter-riverguard'].source && byId['otter-riverguard'].source.kind === 'base', '1. the Otter Riverguard is Base');
['violet-vane-fletcher', 'crimson-wing-duelist-cadet', 'cobalt-talon-skirmisher'].forEach(id=> ok(!isPool(byId[id]) && byId[id].rarity === 'starter', `1. ${id} leaves the pool for the starter set`));
const NATURAL = /ghost|spirit|elemental|undead|construct|fiend|conjured|mythic|plant|fungus/;
ok(all.filter(r=> r.map <= 40).every(r=> !byId[r.id].subtype || !NATURAL.test(byId[r.id].subtype)), '1. every card up to Map 40 is a natural animal (no subtype)');
// 2026-12-13 (package PRICE1): Ford Kingfisher, an owner card Flying's home-map price (x1.38) put over, is held for his call (decision PRICE1-1; owner cards are never re-fit)
const budgetBad = all.filter(r=>{ const c = byId[r.id]; if(!c) return true; if(r.id === 'ford-kingfisher') return false; if(require('./lib/known-out-of-band.js').isKnown(r.id)) return false; /* 2026-12-24 (TESTDEBT5): a known out-of-band card (TESTFIX9's list; Shellwright Apprentice since 11-22, refit SKMEASURE4 (a)) is reported there, not failed */ const b = T.budget(Object.assign({}, c, {obtainMap: r.map}), {level: 1}); return !(b.x1 <= b.N + 0.01 && b.x2 <= b.N2 + 0.01); });
ok(!budgetBad.length, '1. budget() at the card\'s track map, Level 1, inside both caps (FACTION2-3 a): ' + budgetBad.map(r=> r.id).join(', '));
ok(all.every(r=> G.cardObtainMap(byId[r.id]) === r.map), '1. cardObtainMap = the release map (the budget\'s map term)');
const OM = JSON.parse(rd('canonical/card-obtain-maps.json')).maps; ok(all.filter(r=> r.map > 0).every(r=> OM[r.id] === r.map), '1. canonical/card-obtain-maps.json carries the release maps');

// ---- 2. symmetry and the schedule
const rarOf = id=> byId[id].rarity, copiesOf = id=> rarOf(id) === 'common' ? 2 : 1;
const sym = TR.otters.every(([s, o], i)=>{ const h = TR.hummingbirds[i]; return h && h[0] === s && rarOf(o) === rarOf(h[1]); });
ok(sym, '2. the two tracks share every step, map by map, with the same rarity');
const copies = (side, a, b)=> TR[side].filter(([s])=>{ const m = typeof s === 'number' ? s : 0; return m >= a && m <= b; }).reduce((t, [, id])=> t + copiesOf(id), 0);
['otters', 'hummingbirds'].forEach(side=> ok(copies(side, 0, 20) === 21 && copies(side, 21, 40) === 12 && copies(side, 41, 60) === 11, `2. ${side}: track copies 21 / 12 / 11 a band`));
const R = ['common', 'uncommon', 'rare', 'veryrare', 'superrare', 'epic', 'heroic', 'unique'], rank = id=> R.indexOf(rarOf(id));
['otters', 'hummingbirds'].forEach(side=>{ const l = TR[side];
  const skips = []; [[0, 20], [21, 40], [41, 60]].forEach(([a, b])=>{ const band = l.filter(([s])=>{ const m = typeof s === 'number' ? s : 0; return m >= a && m <= b; });
    band.forEach(([s, id], i)=>{ if(i && rank(id) < rank(band[i - 1][1])) skips.push(band[i - 1][0]); }); });
  ok(JSON.stringify(skips) === '[1,24,43]', `2. ${side}: rarity rises in each band but for the one early card on Maps 1, 24, 43 (${skips.join(', ')})`);
  ok(l.filter(([, id])=> rank(id) >= 2)[0][0] === 14, `2. ${side}: the first Rare is on Map 14`);
  ok(rarOf(l.find(([s])=> s === 20)[1]) === 'veryrare' && rarOf(l.find(([s])=> s === 40)[1]) === 'heroic' && rarOf(l.find(([s])=> s === 60)[1]) === 'unique', `2. ${side}: finales Very Rare on 20, Heroic on 40, Unique on 60`); });
ok(all.filter(r=> rank(r.id) >= 2).every(r=> r.map >= 14), '2. no faction Rare (or higher) released before Map 14, on either side or among the Ford folk');
ok(TR.otters.filter(([s])=> typeof s === 'number' && s <= 20).length === 13 && [3, 7, 10, 12, 13, 15, 17, 19].every(m=> !TR.otters.some(([s])=> s === m)), '2. Maps 0-20: 13 maps with a step, 8 with none');

// ---- 3-5: the real functions over a stubbed save
const slice = (a, b)=>{ const i = app.indexOf(a), j = app.indexOf(b, i); if(i < 0 || j < 0) throw new Error('no block ' + a); return app.slice(i, j); };
const defs = {}; cards.filter(c=> !c.pool).forEach(c=> defs[c.id] = c);
const env = {store: {}, owned: {}, choice: 'otters', progress: {completed: []}, tut: [false, false], granted: []};
const MAINS = G.CONQUEST_MAPS.filter(m=> !m.sub), enderKey = m=> (m.nodes.find(n=> n.ender) || m.nodes[m.nodes.length - 1] || {}).key;
const reached = ()=> Math.max(0, ...MAINS.map((m, i)=> env.progress.completed.some(id=> id.startsWith(m.id + ':')) ? i : 0));
const clearMap = n=>{ const m = MAINS[n]; MAINS.slice(0, n + 1).forEach(mm=>{ const id = mm.id + ':' + enderKey(mm); if(!env.progress.completed.includes(id)) env.progress.completed.push(id); }); };
const names = ['FACTION2_TRACK', 'FACTION2_GENERIC', 'FACTION2_MAP', 'faction2MapOf', 'OBTAIN_MAP_OF', 'factionCardsOfMine', 'factionPoolCardIds', 'factionPoolCopiesOf', 'faction2SideIds', 'faction2OwnSides',
  'FACTION_POOL_KEY', 'loadFactionPool', 'saveFactionPool', 'factionTakeOut', 'faction2Drawable', 'faction2Draw', 'faction2OwnDraw', 'factionReward', 'factionGrowth', 'grantOne', 'FACTION_PACKS', 'FACTION_PACK_OWN',
  'REWARD_NEW_FIRST', 'isFactionPoolDef', 'rollFactionPackCards', 'factionPackPool', 'TUT_FACTION_RW_KEY', 'maxCopiesForRarity', 'RARITY_MAX_COPIES'];
const S = new Function('getCardDefs', 'isEquipmentDef', 'isEasterEgg', 'isUnattainable', 'copiesOwned', 'trackMapReached', 'conquestMapCleared', 'cardSourceOf', 'myFactionPackId', 'loadFactionChoice', 'localStorage',
  'unlockCardForPlayer', 'loadPitchHeld', 'loadConquestProgress', 'mainConquestMaps', 'mapRewardNodeKey', 'conquestNodeId', 'loadTutorialDone', 'loadTutorial2Done', 'packCardPool', 'packPoolOf', 'legendaryHeldBack',
  'PACK_RARITY_WEIGHT', 'peopleOfCard', 'RARITY_DEFS', 'RARITY_TIER_BANDS',
  slice('// ROAD_RARITY:BEGIN', '// ROAD_RARITY:END') + names.map(n=> B.grab(n)).join('\n') + '\n' + slice('// FACTION_REWARD_TRACK:BEGIN', '// FACTION_REWARD_TRACK:END') +
  '\nreturn {' + names.join(', ') + ', faction2TrackAt, faction2TrackAhead, faction2TrackStep, faction2TrackGrant, faction2TrackNext, faction2Owed, faction2Reached, factionRarityOpen};')(
  ()=> defs, d=> d && d.cardType === 'equipment', d=> !!(d && d.easterEgg), d=> G.isUnattainable(d), id=> env.owned[id] || 0, reached, ()=> true /* every side map cleared */, d=> G.cardSourceOf(d),
  ()=> env.choice === 'hummingbirds' ? 'hummingbird' : 'otter', ()=> env.choice,
  {getItem: k=> env.store[k] == null ? null : env.store[k], setItem: (k, v)=>{ env.store[k] = String(v); }, removeItem: k=>{ delete env.store[k]; }},
  (id)=>{ env.owned[id] = (env.owned[id] || 0) + 1; env.granted.push(id); }, ()=> [], ()=> env.progress, ()=> MAINS, enderKey, (m, k)=> m + ':' + k, ()=> env.tut[0], ()=> env.tut[1],
  ()=> ['pond-duck', 'duckling'], ()=> 1, ()=> false, {common: 100}, ()=> new Set(), [], ['starter', 'common', 'uncommon', 'rare', 'veryrare', 'superrare', 'epic', 'heroic', 'unique', 'legendary']);
const fresh = (choice)=>{ env.store = {}; env.owned = {}; env.choice = choice || 'otters'; env.progress = {completed: []}; env.tut = [false, false]; env.granted = []; };
let seed = 7; const rnd = ()=>{ seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

// 3. the track schedule
fresh('otters');
{ const st = S.loadFactionPool(), t1 = S.faction2TrackStep(st, 'T1'); S.saveFactionPool(st);
  ok(JSON.stringify(t1) === '["rivergate-recruit","rivergate-recruit"]', '3. the tutorial\'s first window: the Rivergate Recruit x2 (' + t1 + ')');
  ok(!S.faction2TrackAt(3).length && !S.faction2TrackAt(7).length && S.faction2TrackAt(1)[0].id === 'otter-shieldback', '3. Map 3 and Map 7 give no track card; Map 1 the early Uncommon (the skip)'); }
fresh('otters'); env.tut = [true, true];
// 2026-12-16 (TESTDEBT3): the main chain now ends in Reserved slots (r23-r28, Maps 57-62: reserved, no fights, "Not charted yet"); the last built map is
// the last main map that is not one (Map 56), so the track's next card past it is Map 60's
{ const last = MAINS.reduce((a, m, i)=> m.reserved ? a : i, 0), got = []; for(let m = 0; m <= last; m++){ clearMap(m); got.push(...S.faction2TrackGrant(m)); }
  const want = []; TR.otters.forEach(([s, id])=>{ if(typeof s === 'number' && s <= last) for(let k = 0; k < copiesOf(id); k++) want.push(id); });
  ok(JSON.stringify(got) === JSON.stringify(want), `3. Maps 0-${last} hand out the Otter list in order, Commons twice (${got.length} copies, want ${want.length})`);
  const nx = S.faction2TrackNext(); ok(nx && nx.id === TR.otters.find(([s])=> typeof s === 'number' && s > last)[1], '3. past the last built map the track view names the next card (Maps 51-60 are not built yet)');
  ok(!S.faction2TrackGrant(20).length, '3. a step is never given twice'); }
fresh('otters'); env.tut = [true, true]; clearMap(39);
{ const st = S.loadFactionPool(); st.trackTo = 39; S.saveFactionPool(st); clearMap(41);
  const got = S.faction2TrackGrant(41); ok(JSON.stringify(got) === '["rivergate-tribune","helmeted-otter","helmeted-otter"]', '3. a map with no fight (Map 40 is reserved) gives its step with the next first clear: ' + got.join(', ')); }
fresh('otters'); env.tut = [true, true];
{ const ids = []; for(let m = 0; m <= 20; m++){ clearMap(m); ids.push(...S.faction2TrackGrant(m)); }
  const hb = []; fresh('hummingbirds'); env.tut = [true, true]; for(let m = 0; m <= 20; m++){ clearMap(m); hb.push(...S.faction2TrackGrant(m)); }
  ok(ids.length === hb.length && ids.length === 17 && ids.every((id, i)=> rarOf(id) === rarOf(hb[i])), `3. symmetric sides: the same copies and rarities on the same maps (Maps 0-20 after the tutorial: ${ids.length} / ${hb.length})`); }
fresh('hummingbirds'); env.tut = [true, true]; clearMap(13);
{ const nx = S.faction2TrackNext(); ok(nx && nx.id === 'gold-throat-elder' && nx.step === 14 && nx.copies === 1, '3. the track view: a Hummingbird past Map 13 waits for the Gold-throat Elder on Map 14'); }
fresh('both');
{ const steps = TR.otters.map(([s])=> s), got = steps.map(s=> S.faction2TrackAt(s).map(e=> e.side + ':' + e.id)[0]);
  ok(got[0] === 'otters:rivergate-recruit' && got[1] === 'hummingbirds:nectar-sipper' && got[2] === 'otters:shell-cracker' && got[3] === 'hummingbirds:sunthroat-courier', '3. both sides: Otter on even steps, Hummingbird on odd, each list in order (' + got.slice(0, 4).join(', ') + ')');
  ok(got.filter(x=> x.startsWith('otters:')).length === 18 && got.filter(x=> x.startsWith('hummingbirds:')).length === 17, '3. both sides: 18 Otter and 17 Hummingbird steps'); }
// an old save: cleared up to Map 9, the tutorial done; the track resumes at Map 10 without granting anything
fresh('otters'); env.tut = [true, true]; clearMap(9);
{ const r = S.faction2Reached(); ok(r.hi === 9 && r.tut === 2, '3. an old save reads as reached up to its highest cleared map (' + JSON.stringify(r) + ')');
  ok(S.faction2TrackNext().id === 'otter-lantern-bearer' && S.faction2TrackNext().step === 11, '3. an old save resumes the track at Map 11\'s card (nothing on Map 10)');
  const before = env.granted.length; S.loadFactionPool(); ok(env.granted.length === before, '3. loading an old save grants nothing'); }

// 4. the pool never refills
fresh('otters'); env.owned = {'otter-angler': 2, 'rivergate-recruit': 5};
{ const st = S.loadFactionPool();
  ok(st.left['otter-angler'] === 3 && st.left['rivergate-recruit'] === 0, '4. copies you own count against the pool (5 - 2 = 3; 5 - 5 = 0)');
  ok(Object.keys(st.left).length === S.factionPoolCardIds().length && S.factionPoolCardIds().every(id=> isPool(defs[id])), '4. the pool holds the Factions-pool cards only (no Base card)');
  ok(S.faction2TrackStep(st, 'T1').length === 0, '4. a track step for a card whose copies are all owned gives nothing'); }
fresh('otters'); clearMap(60); env.tut = [true, true];
{ let n = 0; const st = S.loadFactionPool(); const cap = {}; S.factionPoolCardIds().forEach(id=> cap[id] = S.factionPoolCopiesOf(defs[id]));
  for(let i = 0; i < 2000; i++){ const id = S.faction2Draw(st, S.factionPoolCardIds(), rnd, 60, {}); if(!id) break; n++; env.owned[id] = (env.owned[id] || 0) + 1; }
  const total = Object.values(cap).reduce((t, v)=> t + v, 0);
  ok(n === total && Object.values(st.left).every(v=> v === 0), `4. draws empty the pool exactly: ${n} copies out of ${total}, then nothing`);
  ok(Object.keys(cap).every(id=> (env.owned[id] || 0) <= cap[id]), '4. no card past its deck cap');
  S.saveFactionPool(st); const again = S.loadFactionPool(); ok(Object.values(again.left).every(v=> v === 0), '4. the pool never refills (a reload keeps it empty)'); }
fresh('otters'); env.tut = [true, true];
{ const st = S.loadFactionPool(), owed = S.faction2Owed(st);
  ok(owed['otter-ferryman'] === 2 && owed['otter-shieldback'] === 1 && owed['otter-angler'] === 2 && !owed['rivergate-recruit'] && !owed['nectar-sipper'], '4. the track reserve: what is still ahead on your side only (Map 0 Ferryman 2, Map 1 Shieldback 1, Map 2 Angler 2)');
  const seen = new Set(); for(let i = 0; i < 400; i++){ const id = S.faction2Draw(st, S.faction2SideIds('otters'), rnd, 0, owed); if(!id) break; seen.add(id); }
  ok([...seen].every(id=> G.faction2MapOf(id) <= 0), '4. nothing before its release map (Map 0 reached: Map 0 cards only): ' + [...seen].join(', '));
  ok(st.left['otter-ferryman'] === 2, '4. a random draw leaves the copies the track owes (the Ferryman: 5 - 3 drawn = 2 kept for the track)'); }

// 5. the faction pack
fresh('otters'); env.tut = [true, true]; clearMap(20);
{ const rolls = []; for(let i = 0; i < 12; i++) rolls.push(S.rollFactionPackCards(S.FACTION_PACKS.otter, rnd).pulls);
  ok(rolls.every(p=> p.length === 3), '5. a faction pack is 3 cards');
  const first = rolls.slice(0, 4);
  ok(first.every(p=> p.slice(0, 2).every(x=> x.from === 'own' && sideOf(defs[x.id]) === 'otters') && p[2].from === 'open' && ['generic', 'hummingbirds'].includes(sideOf(defs[p[2].id]))), '5. 2 cards of your side, then the open slot: a Ford card or the other side\'s');
  ok(rolls.every(p=> p.filter(x=> x.from === 'own').every(x=> sideOf(defs[x.id]) === 'otters')), '5. the own slots never hold the other side');
  const opens = []; for(let i = 0; i < 30; i++){ const p = S.rollFactionPackCards(S.FACTION_PACKS.hummingbird, rnd).pulls; opens.push(...p.filter(x=> x.from === 'open')); }
  ok(opens.some(x=> sideOf(defs[x.id]) === 'generic') && opens.some(x=> sideOf(defs[x.id]) === 'otters'), '5. the open slot gives both kinds (half and half)');
  const late = rolls.flat().filter(x=> x.from === 'general'); ok(late.every(x=> !isPool(defs[x.id])), '5. a pool run dry falls back to a basic-pack card'); }
fresh('otters'); env.tut = [true, true];
{ const st = S.loadFactionPool(); Object.keys(st.left).forEach(id=> st.left[id] = 0); S.saveFactionPool(st);
  const p = S.rollFactionPackCards(S.FACTION_PACKS.otter, rnd).pulls; ok(p.length === 3 && p.every(x=> x.from === 'general'), '5. every pool empty: three basic-pack cards'); }
ok(/rollBonusCopy\(r, source\)\{\n  const d = r && getCardDefs\(\)\[r\.id\]; if\(!d \|\| isFactionPoolDef\(d\)/.test(app), '5. no bonus copy of a faction card (rollBonusCopy)');

// ---- 6. no fuse / feed / disenchant / melt
const fn = n=> B.grab(n);
ok(/isFactionPoolDef\(d\)/.test(fn('canDisenchantCard')) && /canDisenchantCard\(d\)/.test(fn('disenchantableCopies')) && /canDisenchantCard\(d\)/.test(fn('meltCardValue')), '6. canDisenchantCard refuses a faction card: Disenchant extras, disenchanting and melting (levels too) all ask it');
ok(/isFactionPoolDef\(defs\[id\]\)/.test(fn('fuseCandidates')), '6. the Blacksmith\'s Fuse up skips faction cards');
ok(/isFactionPoolDef\(getCardDefs\(\)\[id\]\)\) return 0/.test(fn('fuseAllCountFor')) && /fuseAllCountFor\(/.test(fn('spareDuplicatesTotal')) && /fuseAllCountFor\(/.test(fn('fuseAllPlan')) && /fuseAllCountFor\(/.test(fn('fuseAllDuplicates')), '6. Fuse all extras counts no faction copy');
ok(/isFactionPoolDef\(getCardDefs\(\)\[id\]\)/.test(fn('fuseSpareCount')) && /fuseSpareCount\(id\)/.test(fn('fusePreview')), '6. the Fuse tab finds no spare faction copy');
ok(/isFactionPoolDef\(d\)/.test(fn('feedDuplicate')) && /feedDuplicate\(id, null\)/.test(fn('fuseCopies')), '6. feeding a duplicate refuses a faction card (fuseCopies goes through it)');
{ const iso = new Function('cardSourceOf', B.grab('isFactionPoolDef') + '\nreturn isFactionPoolDef;')(d=> G.cardSourceOf(d));
  ok(iso(byId['rivergate-bulwark']) && iso(byId['ford-capybara']) && iso(byId['nectar-sipper']) && !iso(byId['otter-riverguard']) && !iso(byId['pond-duck']), '6. isFactionPoolDef: both sides and the Ford folk, not Base or pack cards'); }
ok((app.match(/'ui\.fx2-limited'/g) || []).length === 2, '6. the Forge says why (Fuse tab and the card\'s duplicate row)');

// ---- 7. Level, docs, texts, wiring
ok(/^const FACTION_COPY_LEVEL0 = false;/m.test(app), '7. faction copies keep Level 1 (FACTION_COPY_LEVEL0 = false)');
ok(/faction cards come at Level 1/.test(rd('docs/project-state.md')) && !/faction cards come at Level 0/.test(rd('docs/project-state.md')), '7. project-state.md says Level 1');
ok(/faction2TrackStep\(st, stage === 2 \? 'T2' : 'T1'\)/.test(fn('tutorialFactionRewards')) && /faction2OwnDraw\(st, null, ids\)/.test(fn('tutorialFactionRewards')), '7. the tutorial windows: the track step topped up with own-side draws');
ok(/factionMilestone\(node\)\)\{ const m = mapOfNode\(node\); out\.cards = \(out\.cards \|\| \[\]\)\.concat\(faction2TrackGrant\(/.test(fn('rollConquestPackDrops')), '7. a main map\'s first clear grants its track step');
ok(/run:\(\)=> factionReward\(\)/.test(app) && /const id = factionReward\(\); return id \? \[id\] : \[\];/.test(app), '7. the 🎁 token and every 8th first clear are own-side draws');
ok(/faction2TrackLineHTML\(map\.id, selectedNode\)/.test(app) && /faction2TrackNext\(\)/.test(fn('faction2TrackLineHTML')), '7. the fight panel shows the track view on a main map\'s last fight');
const tx = rd('bramblewood-texts.js'), CODES = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'];
['ui.fx2-track', 'ui.fx2-track-tip', 'ui.fx2-limited'].forEach(k=>{ const m = new RegExp('"' + k.replace(/[.]/g, '\\.') + '": "([^"]+)"').exec(tx); ok(!!m, `7. TX key ${k}`);
  if(m) ok(CODES.every(c=> JSON.parse(rd('lang/' + c + '.json'))[m[1]]), `7. ${k} has a row in all 12 packs`); });
const cardPacks = CODES.map(c=> JSON.parse(rd('lang/cards/' + c + '.json')));
ok(NEW.every(id=> cardPacks.every(p=> p[byId[id].name])), '7. the 30 new card names are in all 12 card packs');

console.log(`${fail ? 'FAIL' : 'ok'} faction2-2026-12-01 (${checks - fail}/${checks})`);
process.exit(fail ? 1 : 0);
