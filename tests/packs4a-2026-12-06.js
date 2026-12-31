#!/usr/bin/env node
// 2026-12-06 (package PACKS4-A, PACKS4-1 a): the Super Pack, the Wayfarers' Hamper. Runs the game's own functions (read out of arena_app.js) and checks:
//   1. the shop row: 11 cards in slots (2 from each of Packs 1-5, then 1 Hamper card), 240 Maple Leaves (about 20% under the same cards bought small),
//      2% foil, 10% of a Materia Unit, no Collector pack, last in the table (so it is the wanderer's deal once on sale);
//   2. the contents and odds over 2,000 seeded opens: each slot holds cards of its own pack at that pack's rarity shares, no card twice in a slot,
//      the last card is a Hamper card at the pack weights (Uncommon 3, Rare 1.5 ...);
//   3. the Map 41 gate: the Sutler's Wagon on Map 41 (charted), its dialogue and opening effect; not on sale before it is found, on sale after
//      (the Shop tab, anywhere); a saved pack table without the Hamper gets it; the wanderer's deal becomes the Hamper;
//   4. the 8 Hamper cards come only from the Hamper: pool 98, on no map list, in no pack extras, reward or fight deck, in no other pool; obtain map 41;
//   5. the Codex: Pack 5 cards sit under Pack 5 (was Pack 1), the Hamper cards have their own section; the texts in all 12 packs.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const B = require(path.join(ROOT, 'tools', 'lib_bramble.js')), G = B.G, D = B.CARD_DEFS_BASELINE, src = B.src;
const {TEXT, TX} = require(path.join(ROOT, 'bramblewood-texts.js'));
let fail = 0, checks = 0; const ok = (c, m)=>{ checks++; if(!c){ fail++; console.log('  ✗', m); } };
const seeded = seed=>{ let a = seed >>> 0; return ()=>{ a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const HAMPER = ['lyrebird-mimic', 'migration-leader', 'elder-tortoise', 'shepherds-bark', 'weaver-bird', 'pack-rat-looter', 'chipmunk-stockpiler', 'osprey-plunger'];

const M = Object.create(Math); // Math with a seeded random, so the opens repeat
const ctx = {G, D, out: {}, Object, String, Number, Array, Set, JSON, parseInt, Math: M, TX, unlocked: {}, saved: null, cloudShopPacks: null,
  getCardDefs: ()=> D, cardSourceOf: G.cardSourceOf, basicPackTierOf: G.basicPackTierOf, cardFirstMapList: G.cardFirstMapList, isUnattainable: G.isUnattainable,
  packMapRange: G.packMapRange, isEasterEgg: d=> !!d.easterEgg, isEquipmentDef: d=> d.cardType === 'equipment', hofBlocked: ()=> false, SPELLS_SHELVED: true,
  pitchingUnlocked: ()=> true, adminModeEnabled: false, rarityRevealedForPlayer: ()=> true, trackMapReached: ()=> 99,
  mysteryPacksLeft: ()=> 0, conquestMapCleared: ()=> false, mapIdAt: n=> G.CONQUEST_MAPS.filter(m=> !m.sub)[n].id, switchTab: ()=> 0,
  featureUnlocked: k=> !!ctx.unlocked[k], localStorage: {getItem: ()=> ctx.saved}, copiesOwned: ()=> 0, myUnlockedCardIds: new Set()};
vm.createContext(ctx);
const spotRow = /\n  (\{key:'hamper',[^\n]*\}),[^\n]*\n/.exec(src);
vm.runInContext(['ROAD_RARITY_STEPS', 'ROAD_RARITY_ALIAS', 'roadRarityStep', 'PACK_TIER_FROM_MAP', 'PACK_SCHEDULE', 'PACK_TIER_POOL', 'PACK_NUMBER_OF', 'PACK_COMMON_SHARE', 'PACK_UPPER_SHARE', 'PACK_RARITY_WEIGHT', 'PACK_MATERIA_PCT', 'PACK_SALE_MAP', 'PACK_DEFAULT_CARDS',
  'PACK_FOIL_FINISHES_DEFAULT', 'SHOP_PACKS_DEFAULT', 'SHOP_PACKS_COMING_SOON', 'SHOP_PACKS_OVERRIDE_KEY', 'MYSTERY_PACK_ID', 'BASIC_PACK_POOLS', 'BASIC_PACK_TIERS', 'OBTAIN_MAP_OF',
  'isBasicPackSource', 'packPoolOf', 'packCardReached', 'packCardPool', 'packNumberOf', 'packCommonShare', 'packRarityClass', 'packRarityShares', 'packSlotPack', 'rollPackCards', 'normalizePack', 'getShopPacks',
  'WORLD1_FROM_MAP', 'world1Open', 'packMerchant', 'packMerchantLocked', 'packOnSale', 'wandererDealPack', 'packTierName', 'packPoolSection', 'packSectionOf'].map(B.grab).join('\n') +
  '\nvar FEATURE_SPOTS = [' + (spotRow ? spotRow[1] : '') + '];' +
  '\n{ const raw = packCardPool, memo = {}; packCardPool = (defs, pool, exact, gated)=> (memo[[pool, !!exact, !!gated]] = memo[[pool, !!exact, !!gated]] || raw(defs, pool, exact, gated)).slice(); }' + // the cards never change here
  '\nout.f = {SHOP_PACKS_DEFAULT, PACK_MATERIA_PCT, PACK_SALE_MAP, PACK_RARITY_WEIGHT, OBTAIN_MAP_OF, FEATURE_SPOTS, packCardPool, packRarityShares, packRarityClass, rollPackCards, getShopPacks, packOnSale, wandererDealPack, packSectionOf};', ctx);
const F = ctx.out.f, pack = id=> F.getShopPacks().find(p=> p.id === id), H = pack('hamper');

// ---- 1. the shop row
{ ok(H && H.cards === 11 && JSON.stringify(H.slots) === '[[1,2],[2,2],[3,2],[4,2],[5,2],[98,1]]' && H.slots.reduce((t, s)=> t + s[1], 0) === H.cards, '1. the Hamper: 11 cards, 2 from each of Packs 1-5 then 1 Hamper card: ' + JSON.stringify(H && H.slots));
  ok(H && H.cost.gold === 240 && !H.cost.gems && H.name === 'Wayfarers’ Hamper' && H.icon === '🧺', '1. 240 Maple Leaves, no Gold Leaves; name and icon');
  const small = ['bronze', 'silver', 'gold', 'rimefire', 'gloomroot'].map(id=> pack(id).cost.gold / pack(id).cards), same = small.reduce((t, c)=> t + 2 * c, 0) + Math.max(...small);
  ok(Math.abs(same - 301) < 1 && Math.abs((1 - H.cost.gold / same) - 0.2) < 0.01, `1. 20% under the same 11 cards bought small (${same.toFixed(1)} -> 240)`);
  ok(H.foilChance === 0.02 && F.PACK_MATERIA_PCT.hamper === 10 && !H.collectorCost && !F.PACK_SALE_MAP.hamper && H.pool === 98, '1. 2% foil a card, 10% of a Materia Unit, no Collector pack, pool 98');
  ok(F.SHOP_PACKS_DEFAULT[F.SHOP_PACKS_DEFAULT.length - 1].id === 'hamper', '1. last in the shipped table (the wanderer deals the last pack on sale)'); }

// ---- 2. contents and odds over 2,000 seeded opens
{ M.random = seeded(20261206); const N = 2000, tierOf = id=> G.basicPackTierOf(D[id]), slotOk = [], dup = [], cnt = {1: {}, 2: {}, 3: {}, 4: {}, 5: {}}, last = {};
  for(let i = 0; i < N; i++){ const r = F.rollPackCards(H);
    if(r.length !== 11){ slotOk.push('open ' + i + ': ' + r.length + ' cards'); continue; }
    for(let s = 0; s < 5; s++){ const two = r.slice(2 * s, 2 * s + 2); two.forEach(id=>{ if(tierOf(id) !== s + 1) slotOk.push(`slot ${s + 1}: ${id} (Pack ${tierOf(id)})`); const k = F.packRarityClass(D[id].rarity); cnt[s + 1][k] = (cnt[s + 1][k] || 0) + 1; }); if(two[0] === two[1]) dup.push(two[0]); }
    if(!HAMPER.includes(r[10])) slotOk.push('last: ' + r[10]); last[r[10]] = (last[r[10]] || 0) + 1; }
  ok(!slotOk.length, '2. every open: 11 cards, 2 of each Pack 1-5 in order, then a Hamper card: ' + slotOk.slice(0, 4).join(', '));
  ok(!dup.length, '2. no card twice in one slot: ' + dup.slice(0, 4).join(', '));
  const off = []; for(let t = 1; t <= 5; t++){ const want = F.packRarityShares(pack(F.SHOP_PACKS_DEFAULT.find(p=> p.packNo === t).id), D);
    Object.keys(want).forEach(k=>{ const got = (cnt[t][k] || 0) / (2 * N), w = want[k] / 100; if(Math.abs(got - w) > 0.03) off.push(`Pack ${t} ${k}: ${(got * 100).toFixed(1)}% (want ${want[k].toFixed(1)}%)`); });
    Object.keys(cnt[t]).forEach(k=>{ if(!want[k]) off.push(`Pack ${t} ${k}: none wanted`); }); }
  ok(!off.length, '2. each slot rolls at its own pack\'s rarity shares (commons 50 / 46 / 42 / 40 / 38%): ' + off.slice(0, 4).join(', '));
  const w = id=> F.PACK_RARITY_WEIGHT[D[id].rarity || 'common'], tot = HAMPER.reduce((t, id)=> t + w(id), 0);
  const offH = HAMPER.filter(id=> Math.abs((last[id] || 0) / N - w(id) / tot) > 0.03).map(id=> `${id} ${((last[id] || 0) / N * 100).toFixed(1)}% (want ${(w(id) / tot * 100).toFixed(1)}%)`);
  ok(!offH.length && HAMPER.every(id=> last[id] > 0), '2. the Hamper slot deals all 8 at the pack weights (Uncommon 3, Rare 1.5, Very Rare 1, Super Rare 0.8): ' + offH.join(', ')); }

// ---- 3. the Map 41 gate, the Shop after it, saved tables, the wanderer's deal
{ const sp = F.FEATURE_SPOTS[0], mains = G.CONQUEST_MAPS.filter(m=> !m.sub);
  ok(sp && sp.key === 'hamper' && sp.mapNumber === 41 && sp.merchant && sp.pack === 'hamper' && sp.name === 'Sutler’s Wagon' && sp.after === null && sp.map === mains[41].id && !mains[41].reserved && mains[41].nodes.length,
    `3. the Sutler's Wagon sells it on Map 41 (${mains[41] && mains[41].name}, charted)`);
  ok(sp && new RegExp(`\\n  ${sp.dialogue}: \\{lines:\\[`).test(src) && /hamper:\{icon:'🛞', name:'Sutler’s Wagon', open:'awning'\}/.test(fs.readFileSync(path.join(ROOT, 'bramblewood-fx-e.js'), 'utf8')), '3. its dialogue (unlock_hamper) and its opening effect');
  ctx.unlocked = {}; const before = F.packOnSale(H); ctx.unlocked = {hamper: true}; const after = F.packOnSale(H);
  ok(!before && after, '3. not on sale before the wagon is found; on sale after it, from the Shop tab anywhere');
  ctx.unlocked = {shop: true, shop2: true, shop3: true, shop4: true, shop5: true}; const dealBefore = F.wandererDealPack(); ctx.unlocked.hamper = true; const dealAfter = F.wandererDealPack();
  ok(dealBefore && dealBefore.id === 'gloomroot' && dealAfter && dealAfter.id === 'hamper', `3. the wanderer's deal: the Gloomroot Trunk before Map 41, the Hamper after (${dealBefore && dealBefore.id} -> ${dealAfter && dealAfter.id})`);
  const old = F.SHOP_PACKS_DEFAULT.filter(p=> p.id !== 'hamper').map(p=> Object.assign({}, p, p.id === 'bronze' ? {cost: {gold: 70, gems: 0}} : {}));
  ctx.saved = JSON.stringify(old); const loc = F.getShopPacks(); ctx.saved = null; ctx.cloudShopPacks = old; const cl = F.getShopPacks(); ctx.cloudShopPacks = null;
  ok([loc, cl].every(l=> l.length === F.SHOP_PACKS_DEFAULT.length && l[l.length - 1].id === 'hamper' && l[l.length - 1].slots && l.find(p=> p.id === 'bronze').cost.gold === 70), '3. a saved or published pack table without the Hamper gets it at the end, its own edits kept');
  ok(F.getShopPacks().filter(p=> p.id === 'hamper').length === 1, '3. the shipped table holds it once'); }

// ---- 4. the 8 Hamper cards come only from the Hamper
{ const pools = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'map-pools.json'), 'utf8')), extras = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'pack-extras.json'), 'utf8'));
  // an endless dungeon's list is enemies only (packListSkipped: no pack, reward or drop reads it); The Undercroft's names Lyrebird and Weaver Bird
  const skip = new Set(G.CONQUEST_MAPS.filter(m=> m.endless || m.tower).map(m=> m.id)), live = JSON.parse(JSON.stringify(pools));
  Object.values(live.maps || {}).forEach(e=>{ if(e && e.submaps) Object.keys(e.submaps).forEach(k=>{ if(skip.has(k)) delete e.submaps[k]; }); });
  const om = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'card-obtain-maps.json'), 'utf8')).maps, poolTxt = JSON.stringify(live), extraTxt = JSON.stringify(extras);
  const decks = new Set(), rewards = new Set(); G.CONQUEST_MAPS.forEach(m=> m.nodes.forEach(n=>{ Object.keys(n.deck || {}).forEach(id=> decks.add(id.replace(/~.*$/, ''))); try{ G.nodeRewardCardIds(m.id, n.key).forEach(id=> rewards.add(id)); }catch(e){} }));
  const bad = HAMPER.filter(id=>{ const d = D[id]; return !d || d.source.kind !== 'pack' || d.source.tier !== 98 || G.cardFirstMapList(d) || (G.packIndex().extra || {})[id] || poolTxt.includes(`"${id}"`) || extraTxt.includes(`"${id}"`) || decks.has(id) || rewards.has(id); });
  ok(!bad.length, '4. the 8: source pack 98, on no map list (endless dungeons\' enemy lists aside), in no pack extras, fight deck or reward: ' + bad.join(', '));
  const p98 = F.packCardPool(D, 98).sort(), others = ['basic', 1, 2, 3, 4, 5, 11, 99].map(p=> F.packCardPool(D, p)).flat();
  ok(JSON.stringify(p98) === JSON.stringify(HAMPER.slice().sort()) && !others.some(id=> HAMPER.includes(id)), `4. pool 98 is exactly the 8 and no other pool (Packs 1-5, the basic givers, Factions, Mystery) holds one: ${p98.join(', ')}`);
  ok(F.OBTAIN_MAP_OF.hamper === 41 && HAMPER.every(id=> G.cardObtainMap(D[id]) === 41 && om[id] === 41 && G.cardObtainableFrom(D[id]) === 'pack' && !G.isUnattainable(D[id]) && !D[id].unattainable),
    '4. obtain map 41 (canonical/card-obtain-maps.json), obtainable from the pack, no unattainable flag'); }

// ---- 5. the Codex sections and the texts
{ const sec = t=> F.packSectionOf({kind: 'pack', tier: t}, 'b');
  ok(sec(5).label === 'Pack 5 · Gloomroot Trunk' && sec(4).label === 'Pack 4 · Rimefire Coffer' && sec(1).label === 'Pack 1 · Hedgerow Pouch' && /Maps 32-40/.test(sec(5).tip) && /Maps 7-12/.test(sec(2).tip), `5. Codex: Pack 4 and 5 cards under their own packs (was Pack 1), Maps from PACK_SCHEDULE: ${sec(5).label}, ${sec(5).tip}`);
  ok(sec(98).label === 'Hamper cards' && sec(7).label === 'Later packs' && sec(99).label === 'Mystery Booster' && sec(98).order[1] < sec(99).order[1] && sec(5).order[1] < sec(98).order[1], '5. the Hamper cards have their own section, before the Mystery Booster; a pack no shop sells is Later packs');
  ok(/if\(src\.kind==='pack' && Number\(src\.tier\)===98\) return TX\('ui\.packs4a-where-hamper'\)/.test(src), '5. a Hamper card says where it comes from');
  const keys = ['ui.packs4a-cx-hamper', 'ui.packs4a-cx-hamper-tip', 'ui.packs4a-where-hamper', 'ui.packs4a-shelf-from'], lit = ['Wayfarers’ Hamper', 'Sutler’s Wagon', 'And one creature from the road, packed on top.'];
  const codes = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'], J = f=> JSON.parse(fs.readFileSync(path.join(ROOT, 'lang', f), 'utf8'));
  ok(keys.every(k=> TEXT[k] && new RegExp(`TX\\('${k}'`).test(src)) && codes.every(c=>{ const m = J(c + '.json'), u = J('ui/' + c + '.json'); return keys.every(k=> m[TEXT[k]]) && lit.every(t=> u[t]); }), '5. the texts in all 12 language packs'); }

console.log(fail ? `packs4a: ${fail} of ${checks} checks failed` : `packs4a: all ${checks} checks passed`);
process.exit(fail ? 1 : 0);
