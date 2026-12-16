#!/usr/bin/env node
// Package ECON3 (2026-12-16; ECON2B-2/3/4, SMART F1 + F3): 1. the shop opens earlier (Cart Map 3, Peddler Map 7), the Tidemire Chest pays no Metal;
// 2. the wallet's Metal reads Ore in player text (key `metal` and the in-fight resource Metal stay); 3. Foil / Hex finishes from Map 11 in Dust.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
const {TEXT} = require(path.join(ROOT, 'bramblewood-texts.js'));
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };

// ---------- 1. SALEMAP + CHESTMETAL ----------
ok(/^const PACK_SALE_MAP = \{bronze:3, silver:7, gold:13, rimefire:21, gloomroot:32\};/m.test(src), '1. PACK_SALE_MAP: bronze 3, silver 7, the rest as before');
ok(/\{key:'shop', [^\n]*mapNumber:3, get map\(\)\{ return mapIdAt\(3\); \}[^\n]*pack:'bronze'/.test(src), '1. the Traveller\'s Cart is on Map 3');
ok(/\{key:'shop2', [^\n]*mapNumber:7, get map\(\)\{ return mapIdAt\(7\); \}[^\n]*pack:'silver'/.test(src), '1. the Ember Peddler is on Map 7');
ok(/\{id:'silver', packNo:2, name:'Tidemire Chest'[^\n]*dust:0, metal:0\b/.test(src), '1. the Tidemire Chest pays no Metal');

ok(/const OBTAIN_MAP_OF = \{pack: 3\b/.test(src), '1. the packs\' obtain map follows the Cart (3)');

// ---------- 2. ORE1: the wallet's Metal reads Ore ----------
ok(/metal: \{glyph:'🔶', label:'Ore'\}/.test(src), '2. CURRENCY_META.metal label is Ore');
ok(TEXT['results.metal'] === '🔶 {v1} Ore' && TEXT['ui.econ3-metal'] === 'Ore' && /pays out Ore$/.test(TEXT['results.defeating-a-named-conquest-leader-boss']), '2. results / Forge text keys say Ore');
ok(TEXT['ui.ore1-plus'] === '🔶 +{n} Ore' && TEXT['ui.ore1-n'] === '🔶 {n} Ore' && /^Ore, /.test(TEXT['ui.ore1-forge-tip']), '2. the new Ore keys exist');
// no wallet "Metal" left in player text: a literal "🔩 ... Metal" or a wallet title in the source
const left = src.split('\n').map((l, i)=> [i + 1, l]).filter(([, l])=> /🔩[^`'"\n]{0,24}\bMetal\b/.test(l.replace(/\/\/.*$/, '')) && !/hudMetalPill|short\(d\.metalCost|brought up|Metal: some cards/.test(l));
ok(left.length === 0, '2. no wallet "🔩 ... Metal" left in player text: ' + left.map(x=> x[0]).join(','));
ok(!/title="Metal, from defeating/.test(src) && !/\+\$\{[a-zA-Z.]*metal\} Metal/.test(src), '2. no wallet title / pack bit says Metal');
for(const c of ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko']){ const L = JSON.parse(fs.readFileSync(path.join(ROOT, 'lang', c + '.json'), 'utf8')); ok(L['Ore'] && L['+{n} Ore'] && L['Ore, from defeating Conquest leaders'], `2. ${c} has the Ore rows`); }
// the in-fight resource keeps its name
ok(TEXT['ui.tx-agg-metal'] === 'Metal' && TEXT['ui.e22-res-metal'] === 'Metal' && /\{n\} Metal/.test(TEXT['ui.sk-mining']), '2. the in-fight Metal keeps its name');
ok((src.match(/🔶/g) || []).length === 3 && Object.keys(TEXT).filter(k=> /🔶/.test(TEXT[k])).length === 3, '2. the wallet Ore icon is used only by the wallet (currency, admin label, Forge coin; 3 texts)');
ok(/grantCurrency\('metal'/.test(src), '2. the internal key stays metal');

// ---------- 3. FINISH11 ----------
{ const a = src.indexOf('const REFINE_LADDER = ['), b = src.indexOf('function copyRefineRank'); const L = new Function('res3ForgeTabOpen', src.slice(a, b) + '\nreturn {L: REFINE_LADDER, open: refineStepOpen};');
  const mk = reach=> L((k, m)=> reach >= (m != null ? m : 11));
  const R = mk(11), by = k=> R.L.find(x=> x.key === k);
  ok(by('auto').cost.dust === 400 && by('auto').cost.gold === 200 && by('hex').cost.dust === 430 && by('hex').cost.gold === 300, '3. Foil 400 Dust + 200 Leaves, Hex 430 + 300 (REFINE_COST_MULT included)');
  ok(by('auto').map === 11 && by('hex').map === 11 && ['etched', 'ice', 'reverse', 'prism', 'gold'].every(k=> by(k).map === 24), '3. Foil and Hex open on Map 11, the rest on Map 24');
  ok(by('etched').cost.dust === 440 && by('etched').cost.gold === 1100, '3. the rest keep their price (Etched 440 + 1100)');
  const dust = R.L.slice(1).map(x=> x.cost.dust); ok(dust.every((d, i)=> !i || d > dust[i - 1]), '3. the Dust price rises up the ladder: ' + dust.join(' < '));
  ok(R.open(by('auto')) && R.open(by('hex')) && !R.open(by('etched')), '3. at Map 11: Foil and Hex open, Etched shut');
  ok(!mk(10).open(by('auto')) && mk(24).open(by('etched')), '3. below Map 11 nothing opens; Map 24 opens the rest');
  ok(/function refineStepOpen\(st\)\{ return !!st && res3ForgeTabOpen\('refine', st\.map\); \}/.test(src), '3. refineStepOpen reuses the Forge tab check (admin / dev / reach)'); }
ok(/refine:11\b/.test(src), '3. RES3_FORGE_TAB_MAP.refine is 11');
ok(/if\(!next \|\| !refineStepOpen\(next\) \|\| !canAffordCost\(next\.cost\)\) return null;/.test(src), '3. refineCard refuses a shut step');
ok(TEXT['ui.finish11-locked'] === '{finish} opens on Map {n}.', '3. the locked-step text exists');
for(const c of ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko']){ const L = JSON.parse(fs.readFileSync(path.join(ROOT, 'lang', c + '.json'), 'utf8')); ok(L['{finish} opens on Map {n}.'], `3. ${c} has the locked-step row`); }

console.log(fail ? `econ3-2026-12-16: ${fail} of ${n} checks failed` : `econ3-2026-12-16: ${n} checks passed`); process.exit(fail ? 1 : 0);
