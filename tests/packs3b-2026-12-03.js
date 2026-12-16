#!/usr/bin/env node
// 2026-12-03 (package PACKS3b, PACKS3-1 a / PACKS3-2 a): Packs 4 and 5 pay out. Runs the game's own functions (read out of arena_app.js) and checks:
//   1. the map ends: a Map 25 clear pays Pack 4 (the Rimefire Coffer), a Map 35 clear pays Pack 5 (the Gloomroot Trunk); Maps 0-20 keep
//      Packs 1-3 (0-6, 7-12, 13-20); a shop table without the new packs steps down to the highest it has;
//   2. the shop: both packs sit on the price ladder (x1.25 a pack), pay their own pool, and each has a merchant on its first map (21, 32) with a dialogue;
//   3. the drops: a drop on Map 35 comes from Pack 5 and one on Map 25 from Pack 4 (seeded rolls), Maps 0-20 keep every pack tier;
//      a pack extra on no map list waits for the map that first pays its pack;
//   4. the budget map: PACK_TIER_FROM_MAP pays Pack 4 from Map 21 and Pack 5 from Map 32 (DF-1), and the Pack 5 cards read Map 32.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const B = require(path.join(ROOT, 'tools', 'lib_bramble.js')), G = B.G, D = B.CARD_DEFS_BASELINE;
const src = B.src;
let fail = 0, checks = 0; const ok = (c, m)=>{ checks++; if(!c){ fail++; console.log('  ✗', m); } };
const seeded = seed=>{ let a = seed >>> 0; return ()=>{ a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

const KIND_BASE = {champion: 'elite', miniboss: 'elite', subboss: 'boss', dungeon: 'elite'};
const ctx = {G, D, reach: 0, shopIds: null, Object, String, Number, Array, Set, Math, JSON, parseInt, out: {},
  RARITY_DEFS: ['starter', 'common', 'uncommon', 'rare', 'veryrare', 'superrare', 'epic', 'heroic', 'unique', 'legendary', 'mythic'].map(key=> ({key})),
  getCardDefs: ()=> D, cardSourceOf: G.cardSourceOf, basicPackTierOf: G.basicPackTierOf, cardFirstMapList: G.cardFirstMapList, isUnattainable: G.isUnattainable,
  packMapRange: G.packMapRange, packTierOfMapNumber: G.packTierOfMapNumber, mapNumberOf: G.mapNumberOf, mainConquestMaps: ()=> G.CONQUEST_MAPS.filter(m=> !m.sub),
  baseKind: k=> KIND_BASE[k] || k, isEasterEgg: d=> !!d.easterEgg, isEquipmentDef: d=> d.cardType === 'equipment', hofBlocked: ()=> false, SPELLS_SHELVED: true,
  pitchingUnlocked: ()=> true, adminModeEnabled: false, rarityRevealedForPlayer: ()=> true};
ctx.trackMapReached = ()=> ctx.reach;
vm.createContext(ctx);
vm.runInContext(['PACK_TIER_FROM_MAP', 'PACK_TIER_POOL', 'PACK_NUMBER_OF', 'PACK_MATERIA_PCT', 'PACK_SALE_MAP', 'SHOP_PACKS_DEFAULT', 'MAP_END_PACKS', 'BASIC_PACK_POOLS', 'BASIC_PACK_TIERS',
  'SKIRMISH_DROP_RARITY', 'SKIRMISH_DROP_SHIFT', 'isBasicPackSource', 'packPoolOf', 'packCardReached', 'packCardPool', 'mapRewardNodeKey', 'mapEndPackId', 'mapEndPackRefs',
  'skirmishDropRarityRoll', 'skirmishDropPick', 'skirmishDropRoll'].map(B.grab).join('\n') +
  '\nfunction getShopPacks(){ return SHOP_PACKS_DEFAULT.filter(p=> !shopIds || shopIds.includes(p.id)); }' +
  '\nout.f = {PACK_TIER_FROM_MAP, PACK_TIER_POOL, PACK_NUMBER_OF, PACK_MATERIA_PCT, PACK_SALE_MAP, SHOP_PACKS_DEFAULT, BASIC_PACK_TIERS, packCardPool, packCardReached, mapEndPackId, mapEndPackRefs, skirmishDropRoll};', ctx);
const F = ctx.out.f, mains = G.CONQUEST_MAPS.filter(m=> !m.sub), pack = id=> F.SHOP_PACKS_DEFAULT.find(p=> p.id === id);
vm.runInContext('out.k = mapRewardNodeKey;', ctx);
const endRefs = n=>{ const m = mains[n]; return F.mapEndPackRefs(m.id, m.nodes.find(x=> x.key === ctx.out.k(m))); }; // the map's last fight, first clear

// ---- 1. the map ends
{ const r25 = endRefs(25), r35 = endRefs(35);
  // 2026-12-16 (TESTDEBT3): MAPS2 / MAPS3 (owner's Maps 0-40 order, 12-12 / 12-13) made Map 25 Storm Reef (msr; Eyrie Heights is Map 46) and Map 35 The Cenote
  // (msf; the Bamboo Forest is Map 47): the rule is by map number, so the map is the one the game numbers 25 / 35
  ok(G.mapNumberOf(mains[25].id) === 25 && r25.length && r25[0].kind === 'end' && r25[0].id === 'rimefire' && pack(r25[0].id).pool === 4, `1. a Map 25 clear (${mains[25].name}) pays Pack 4, the Rimefire Coffer: ${JSON.stringify(r25)}`);
  ok(G.mapNumberOf(mains[35].id) === 35 /* 2026-12-05 (BIOME2-B): Map 35 is the Bamboo Forest (was the Long Burrow); 2026-12-16 (TESTDEBT3): The Cenote since MAPS2 / MAPS3 */ && r35.length && r35[0].id === 'gloomroot' && pack(r35[0].id).pool === 5, `1. a Map 35 clear (${mains[35].name}) pays Pack 5, the Gloomroot Trunk: ${JSON.stringify(r35)}`);
  const want = n=> n <= 6 ? 'bronze' : n <= 12 ? 'silver' : n <= 20 ? 'gold' : n <= 31 ? 'rimefire' : 'gloomroot';
  const off = []; for(let n = 0; n <= 60; n++) if(F.mapEndPackId(n) !== want(n)) off.push(`${n}: ${F.mapEndPackId(n)}`);
  ok(!off.length, '1. map ends: Packs 1-3 on Maps 0-20 as before, Pack 4 on 21-31, Pack 5 on 32 on: ' + off.slice(0, 6).join(', '));
  ctx.shopIds = ['bronze', 'silver', 'mystery', 'gold']; ok(F.mapEndPackId(35) === 'gold' && F.mapEndPackId(25) === 'gold', '1. a shop table without Packs 4-5 (an old admin edit) still pays its highest pack'); ctx.shopIds = null; }

// ---- 2. the shop packs
{ const ladder = ['bronze', 'silver', 'gold', 'rimefire', 'gloomroot'].map(id=> pack(id).cost.gold);
  ok(ladder.join() === '80,100,125,155,195' && ladder.slice(1).every((c, i)=> Math.abs(c / ladder[i] - 1.25) < 0.03), '2. prices on the ladder (x1.25 a pack): ' + ladder.join(', '));
  ok(['rimefire', 'gloomroot'].every((id, i)=> pack(id).packNo === 4 + i && pack(id).pool === 4 + i && F.PACK_TIER_POOL[id] === 4 + i && F.PACK_NUMBER_OF[id] === 4 + i && F.PACK_MATERIA_PCT[id] > F.PACK_MATERIA_PCT.gold && pack(id).cards === 5 && !pack(id).collectorCost && !pack(id).cost.gems),
    '2. Packs 4 and 5: pack numbers 4 / 5, their own pools, 5 cards, Maple Leaves only, the Collector pack at the 6x rule, Materia going on up');
  ok(F.PACK_SALE_MAP.rimefire === 21 && F.PACK_SALE_MAP.gloomroot === 32, '2. their Collector packs open 25 maps past their first sale (21, 32)');
  ok(F.packCardPool(D, 4).length >= 40 && F.packCardPool(D, 5).length >= 40, `2. each pool deals: Pack 4 ${F.packCardPool(D, 4).length} cards, Pack 5 ${F.packCardPool(D, 5).length}`);
  const spots = id=> new RegExp(`\\{key:'shop[45]', icon:'[^']+', name:'[^']+', mapNumber:(\\d+), get map\\(\\)\\{ return mapIdAt\\(\\1\\); \\}, after:null, dialogue:'(unlock_shop[45])', tabs:\\[\\], merchant:true, pack:'${id}'`).exec(src);
  const s4 = spots('rimefire'), s5 = spots('gloomroot');
  ok(s4 && s4[1] === '21' && s5 && s5[1] === '32', '2. a merchant sells each: the Frost Peddler on Map 21, the Mossback Trader on Map 32');
  ok(s4 && s5 && [s4[2], s5[2]].every(k=> new RegExp(`\\n  ${k}: \\{lines:\\[`).test(src)) && /shop4:\{icon:'[^']+', name:'Frost Peddler', open:'awning'\}, shop5:/.test(fs.readFileSync(path.join(ROOT, 'bramblewood-fx-e.js'), 'utf8')), '2. each merchant has its dialogue and its opening effect');
  const ui = JSON.parse(fs.readFileSync(path.join(ROOT, 'lang', 'ui', 'fr.json'), 'utf8')), names = ['Rimefire Coffer', 'Gloomroot Trunk', 'Frost Peddler', 'Mossback Trader', 'Open the warm ones first.'];
  ok(['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'].every(c=>{ const p = JSON.parse(fs.readFileSync(path.join(ROOT, 'lang', 'ui', c + '.json'), 'utf8')); return names.every(n=> p[n]); }) && ui['Rimefire Coffer'], '2. names and lines in all 12 language packs'); }

// ---- 3. the drops
{ const node = {key: 'x', kind: 'skirmish', deck: {}}, roll = (mapId, n, seed)=>{ const rng = seeded(seed), out = []; for(let i = 0; i < n; i++) out.push(F.skirmishDropRoll(node, mapId, rng).id); return out; };
  ctx.reach = 40;
  const d35 = roll(mains[35].id, 400, 1203), d25 = roll(mains[25].id, 400, 1204), d5 = roll(mains[5].id, 400, 1205); // 2026-12-16 (TESTDEBT3): by number (was 'mbb' / 'm10', Maps 47 / 46 since MAPS2)
  ok(d35.length && d35.every(id=> id && G.basicPackTierOf(D[id]) === 5), '3. a drop on Map 35 comes from Pack 5: ' + d35.filter(id=> !id || G.basicPackTierOf(D[id]) !== 5).slice(0, 4).join(', '));
  ok(d25.every(id=> id && G.basicPackTierOf(D[id]) === 4), '3. a drop on Map 25 comes from Pack 4: ' + d25.filter(id=> !id || G.basicPackTierOf(D[id]) !== 4).slice(0, 4).join(', '));
  ok(new Set(d5.map(id=> G.basicPackTierOf(D[id]))).size >= 3, '3. a drop on Maps 0-20 still deals from every pack tier reached (RW5)');
  ok(F.BASIC_PACK_TIERS.join() === '1,2,3,4,5', '3. the base track and the Maps 0-20 drops read Packs 1-5');
  const extra = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'pack-extras.json'), 'utf8'))['5'].find(id=> D[id] && !G.cardFirstMapList(D[id]));
  ok(extra && !F.packCardReached(D[extra], 31) && F.packCardReached(D[extra], 32), `3. a Pack 5 extra on no map list (${extra}) waits for Map 32`);
  ctx.reach = 0; }

// ---- 4. the budget map (DF-1)
{ ok(F.PACK_TIER_FROM_MAP[4] === 21 && F.PACK_TIER_FROM_MAP[5] === 32, '4. Pack 4 pays from Map 21, Pack 5 from Map 32 (map ends and shop)');
  const maps = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'card-obtain-maps.json'), 'utf8')), M = maps.maps || maps;
  const p5 = G.packTierCardIds(5, D), off = p5.filter(id=> M[id] !== Math.max(32, G.rarityIntroMap(D[id].rarity)));
  ok(p5.length >= 60 && !off.length, `4. the ${p5.length} Pack 5 cards read Map 32 in canonical/card-obtain-maps.json: ` + off.slice(0, 5).join(', ')); }

console.log(fail ? `packs3b: ${fail} of ${checks} checks failed` : `packs3b: all ${checks} checks passed`);
process.exit(fail ? 1 : 0);
