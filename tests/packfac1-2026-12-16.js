#!/usr/bin/env node
// 2026-12-16 (package PACKFAC1, owner 09:16): (A) the Pack editor's faction skills panel; (B) Collector packs are off the shelf; World 1 = the union of Packs 1-5 plus the Hamper's 8, sold and featured once Map 41 is cleared.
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
  mysteryPacksLeft: ()=> 0, escapeHtml: x=> String(x), cleared41: false, conquestMapCleared: id=> ctx.cleared41 && id === ctx.mapIdAt(41), mapIdAt: n=> G.CONQUEST_MAPS.filter(m=> !m.sub)[n].id, switchTab: ()=> 0,
  featureUnlocked: k=> !!ctx.unlocked[k], localStorage: {getItem: ()=> ctx.saved}, copiesOwned: ()=> 0, myUnlockedCardIds: new Set()};
vm.createContext(ctx);
const spotRow = /\n  (\{key:'hamper',[^\n]*\}),[^\n]*\n/.exec(src);
vm.runInContext(['ROAD_RARITY_STEPS', 'ROAD_RARITY_ALIAS', 'roadRarityStep', 'PACK_TIER_FROM_MAP', 'PACK_SCHEDULE', 'PACK_TIER_POOL', 'PACK_NUMBER_OF', 'PACK_COMMON_SHARE', 'PACK_UPPER_SHARE', 'PACK_RARITY_WEIGHT', 'PACK_MATERIA_PCT', 'PACK_SALE_MAP', 'PACK_DEFAULT_CARDS', 'WORLD1_FROM_MAP', 'WORLD1_POOL', 'packPoolOptionsHTML',
  'PACK_FOIL_FINISHES_DEFAULT', 'SHOP_PACKS_DEFAULT', 'SHOP_PACKS_COMING_SOON', 'SHOP_PACKS_OVERRIDE_KEY', 'MYSTERY_PACK_ID', 'BASIC_PACK_POOLS', 'BASIC_PACK_TIERS', 'OBTAIN_MAP_OF',
  'isBasicPackSource', 'packPoolOf', 'packCardReached', 'packCardPool', 'packNumberOf', 'packCommonShare', 'packRarityClass', 'packRarityShares', 'rollPackCards', 'normalizePack', 'getShopPacks',
  'packMerchant', 'packMerchantLocked', 'packOnSale', 'world1Open', 'shopFeaturedFirst', 'wandererDealPack', 'packTierName', 'packPoolSection', 'packSectionOf'].map(B.grab).join('\n') +
  '\nvar FEATURE_SPOTS = [' + (spotRow ? spotRow[1] : '') + '];' +
  '\n{ const raw = packCardPool, memo = {}; packCardPool = (defs, pool, exact, gated)=> (memo[[pool, !!exact, !!gated]] = memo[[pool, !!exact, !!gated]] || raw(defs, pool, exact, gated)).slice(); }' + // the cards never change here
  '\nout.f = {packPoolOptionsHTML, normalizePack, WORLD1_POOL, world1Open, shopFeaturedFirst, SHOP_PACKS_DEFAULT, PACK_MATERIA_PCT, PACK_SALE_MAP, PACK_RARITY_WEIGHT, OBTAIN_MAP_OF, FEATURE_SPOTS, packCardPool, packRarityShares, packRarityClass, rollPackCards, getShopPacks, packOnSale, wandererDealPack, packSectionOf};', ctx);
const F = ctx.out.f, pack = id=> F.getShopPacks().find(p=> p.id === id), H = pack('hamper');



// ---- B. Collector packs, World 1
const W = pack('world1'), POOLS = [1, 2, 3, 4, 5, 98];
{ const keep = Object.assign({}, JSON.parse(JSON.stringify(W)), {name: 'World 1'}); /* what the Pack editor's Save / Publish hands back: a plain row, pool read as a number */
  ok(F.WORLD1_POOL === 97 && W.pool === 97 && F.normalizePack(keep).pool === 97 && /type="number" min="1" data-k="pool"/.test(src) && /Math\.max\(1, Math\.round\(v\|\|1\)\)/.test(src), 'B2. World 1 has one pool number (97): an editor Save / Publish round trip keeps it');
  const opts = F.packPoolOptionsHTML(1); ok(!/NaN|,/.test(opts.replace(/Pool 11: [^<]*/, '').replace(/: [^<]*</g, '<')) && !/Pool 97/.test(opts), 'B2. the card editor pool menu has no World 1 / NaN row'); }
{ ok(/function advancedPacksOpen\(\)\{ return \[\]; \}/.test(src), 'B1. no Collector pack is offered in the shop');
  const union = new Set(); POOLS.forEach(n=> F.packCardPool(D, n, true).forEach(id=> union.add(id)));
  const got = F.packCardPool(D, W.pool, false);
  ok(W && W.cards === 5 && W.pool === 97 && W.cost.gold === 135 && !W.cost.gems && W.foilChance === 0.02 && W.packNo === 6, 'B2. World 1: 5 cards, 135 Leaves, 2% foil, pool 97');
  ok(got.length === union.size && got.every(id=> union.has(id)) && union.size > 400, `B2. the pool is the union of Packs 1-5 and the 8 Hamper cards (${got.length} of ${union.size})`);
  ok([1, 2, 3, 4, 5].every(n=> F.packCardPool(D, n, true).every(id=> got.includes(id))) && F.packCardPool(D, 98, true).length === 8, 'B2. every card of Packs 1-5 and all 8 Hamper cards are in it');
  const sh = F.packRarityShares(W, D); ok(sh && sh.common === 36, 'B2. odds: Pack 6 shares, 36% commons: ' + JSON.stringify(sh));
  M.random = seeded(1216); let bad = 0; for(let i = 0; i < 400; i++){ const r = F.rollPackCards(W); if(r.length !== 5 || r.some(id=> !union.has(id))) bad++; } ok(!bad, 'B2. an open gives 5 cards, all from the union');
  ok(F.SHOP_PACKS_DEFAULT[F.SHOP_PACKS_DEFAULT.length - 1].id === 'hamper', 'B2. the Hamper stays last in the table (the wanderer deals it)');
  ok(['bronze', 'silver', 'gold', 'rimefire', 'gloomroot', 'hamper', 'mystery'].every(id=> pack(id)), 'B2. the older packs stay in the table');
  ctx.cleared41 = false; ok(!F.packOnSale(W) && !F.world1Open(), 'B3. World 1 is not on sale before Map 41 is cleared');
  const list = [pack('bronze'), pack('silver'), W, pack('hamper')];
  ok(F.shopFeaturedFirst(list)[0].id === 'bronze', 'B3. before Map 41, today\'s packs stay first');
  ctx.cleared41 = true; ok(F.packOnSale(W) && F.world1Open(), 'B3. on sale once Map 41 is cleared');
  ok(F.shopFeaturedFirst(list).map(p=> p.id).join() === 'world1,bronze,silver,hamper', 'B3. featured first once Map 41 is cleared, the older packs after it');
  ctx.unlocked.hamper = true; ctx.cleared41 = false; ok(F.packOnSale(pack('hamper')), 'B4. before Map 41 is cleared the Hamper is on sale as before (wagon found)');
  ctx.cleared41 = true; ok(!F.packOnSale(pack('hamper')) && F.packOnSale(W) && !!pack('hamper'), 'B4. once World 1 is on sale the Hamper is off the shelf but still in the table'); }
// ---- A. the faction skills panel (the game's own functions, a stub for the rest)
{ const keys = ['ui.packfac1-only-n', 'ui.packfac1-leg-only', 'ui.packfac1-leg-also', 'ui.packfac1-also', 'ui.packfac1-also-tip', 'ui.packfac1-shelf-from'];
  const codes = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'], J = f=> JSON.parse(fs.readFileSync(path.join(ROOT, 'lang', f), 'utf8'));
  ok(keys.every(k=> TEXT[k] && src.includes("TX('" + k + "'")) && codes.every(c=> { const m = J(c + '.json'); return keys.every(k=> m[TEXT[k]]); }), 'A. the six texts are in code and in all 12 packs');
  ok(/data-ui29-sec="skills"/.test(src) && /l\.kind === 'faction' \? packfac1SkillsHTML/.test(src), 'A. the panel sits in the faction lists only');
  const SK = {};
  const c2 = {D, escapeHtml: s=> String(s), escapeAttr: s=> String(s), TX: (k, a)=> k + JSON.stringify(a || {}), SKILL_ICON: {}, adminModeEnabled: true, isEasterEgg: ()=> false, cardSourceOf: G.cardSourceOf,
    skillDefOf: G.skillDefOf || (k=> ({label: k})), ui19McSkillText: r=> r.key, eng35TileAttrs: (k)=> 'data-k="' + k + '"', ui29Ok: null, Object, String, Number, Array, Set, Map, JSON, UI18_NOT_SKILL: new Set(['hatchling', 'fodder']), ux8CardSkillKeys: null, out: {}};
  vm.createContext(c2);
  vm.runInContext(['skillValOn', 'ui18CardSkillKeys', 'ui19McSkillRows', 'ui29Ok', 'packfac1Outside', 'packfac1SkillsHTML'].map(B.grab).join('\n') + '\nout.f = {packfac1SkillsHTML, packfac1Outside, ui19McSkillRows};', c2);
  const f = c2.out.f, side = {otters: '', hummingbirds: 'tribes', shared: 'shared'}, outside = new Set(f.packfac1Outside(D));
  ok(outside.size > 500 && !Object.keys(D).some(id=> outside.has(id) && G.cardSourceOf(D[id]).kind === 'pack' && Number(G.cardSourceOf(D[id]).tier) === 11), 'A. the outside set holds no faction-pool card');
  const lines = [];
  Object.keys(side).forEach(k=>{ const live = Object.keys(D).filter(id=>{ const d = D[id]; if(!d || d.token || d.test || d.derivedFrom || /@(lv|p)\d/.test(id) || G.isUnattainable(d)) return false; const s = G.cardSourceOf(d); if(s.kind !== 'pack' || Number(s.tier) !== 11) return false; return (s.side === 'tribes' || s.side === 'shared' ? s.side : '') === side[k]; });
    const html = f.packfac1SkillsHTML({key: k, kind: 'faction'}, live, D), rows = f.ui19McSkillRows(live, D), out = f.ui19McSkillRows([...outside], D), outKeys = new Set(out.map(r=> r.key));
    const only = rows.filter(r=> !outKeys.has(r.key)).map(r=> r.key), tiles = (html.match(/<li class="ui19-sk/g) || []).length, red = (html.match(/data-packfac1="only"/g) || []).length;
    ok(live.length > 5 && tiles === rows.length && red === only.length && /data-ui29-sec="skills"/.test(html), `A. ${k}: ${live.length} cards, ${rows.length} skills listed, ${only.length} faction-only in red`);
    ['esprit', 'loyal', 'boomerang'].forEach(s=>{ const r = rows.find(x=> x.key === s); if(r) ok(new RegExp(`data-ui19-skill="${s}" data-packfac1="(only|carried)"`).test(html), `A. ${k}: ${s} is a tile`); });
    lines.push(`${k}: ${rows.length} skills, faction-only ${only.join(' ')}; shared with outside: ${['esprit', 'loyal', 'boomerang'].filter(s=> rows.some(r=> r.key === s) && outKeys.has(s)).map(s=> s + ' x' + out.find(r=> r.key === s).ids.length).join(', ') || '-'}`); });
  console.log(lines.join('\n')); }

console.log(fail ? `packfac1: ${fail} of ${checks} checks failed` : `packfac1: all ${checks} checks passed`);
process.exit(fail ? 1 : 0);
