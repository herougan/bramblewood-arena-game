#!/usr/bin/env node
// Package FG (2026-10-19, owner 23:43, + the owner's 2026-10-21 additions):
//   5. "Extras are defined as cards beyond the max deck limit for that rarity. So for commons, having 5 is not considered 'extra'." —
//      copiesBeyondCap / disenchantableCopies / fuseAllCountFor / meltCardValue: never below the deck limit (Common 10)
//   2. the Fuse tab: fusePreview / fuseCreditReach / fuseCopies (what a fuse gives, the extras only for Fuse all)
//   3. Reinforce: reinforcePreview (current → next, the cost after credit, the gate, the same answer as castleCanTemper)
//   A. (10-21) "forge forges ALL cards of a particular suite" made every copy share the card's level; RW3 (10-23, owner: "go back to
//      card-based") puts each copy's level back (version 3 move: no level lost) and keeps the card's Forge credit
//   B. (10-21) the cost curve: +10% overall, Lv 0→7 a little less than 8→10, the limit break 2× the road
//   C. (10-21) Reset Forge progress: every card to its starting level, tutorial / hatched cards to Level 0, credit and Prestige gone
//   6. the foil-upgrade name is one TX key; 1. the hatch egg sits on its rays' centre; TX keys in all 12 packs
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
const tpl = fs.readFileSync(path.join(ROOT, 'arena_template.html'), 'utf8');
const {TEXT, TX} = require(path.join(ROOT, 'bramblewood-texts.js'));
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const fnSrc = name=>{ let i = src.indexOf(`\nfunction ${name}(`); if(i < 0) i = src.indexOf(`\nasync function ${name}(`); if(i < 0) return '';
  let d = 0, j = src.indexOf('{', src.indexOf(')', i)); for(let k = j; k < src.length; k++){ const ch = src[k]; if(ch === '{') d++; else if(ch === '}'){ d--; if(!d) return src.slice(i, k + 1); } } return ''; };
const between = (a, b)=>{ const i = src.indexOf(a), j = src.indexOf(b, i); return i >= 0 && j > i ? src.slice(i, j + b.length) : ''; };
const fakeStorage = ()=>{ const m = new Map(); return {getItem: k=> m.has(k) ? m.get(k) : null, setItem: (k, v)=> m.set(k, String(v)), removeItem: k=> m.delete(k), _m: m}; };
const MAXC = vm.runInNewContext(between('const RARITY_MAX_COPIES = {', '};') + '; RARITY_MAX_COPIES');
const copyBlock = between('// CARD_COPIES_NF:BEGIN', '// CARD_COPIES_NF:END'), resetBlock = between('// FORGE_RESET_FG:BEGIN', '// FORGE_RESET_FG:END');
const refine = between('const REFINE_LADDER = [', '];') + '\n' + fnSrc('copyRefineRank');
ok(copyBlock.length > 2000 && resetBlock.length > 500, 'the CARD_COPIES_NF and FORGE_RESET_FG blocks are there');
const forgeFns = ['disenchantableCopies', 'disenchantSummary', 'meltCardValue', 'meltCard', 'forgeCreditOf', 'addForgeCredit', 'spareCopyIndex', 'feedDuplicate', 'spendForgeCredit',
  'forgeSetCopyLevel', 'forgeCopyLevel', 'spareDuplicatesTotal', 'fuseAllPlan', 'fuseAllDuplicates', 'fuseSpareCount', 'fuseCreditReach', 'fusePreview', 'fuseCopies', 'levelUpCostRaw', 'forgeSpentOn', 'limitBreakCost'];
forgeFns.forEach(f=> ok(fnSrc(f), `arena_app.js has ${f}`));
const STEP = 'const UPGRADE_COSTS = ' + fs.readFileSync(path.join(ROOT, 'canonical', 'upgrade-costs.json'), 'utf8') + ';\n' + between('const FORGE_STEP_DUST = ', ';') + '\n' + between('const LIMIT_BREAK_COST_MULT = ', ';');
function make(o){
  o = o || {};
  const BASE = Object.assign({
    c: {id:'c', name:'Common C', attack:10, health:10, rarity:'common'}, u: {id:'u', name:'Uncommon U', attack:5, health:5, rarity:'uncommon'},
    r: {id:'r', name:'Rare R', attack:5, health:5, rarity:'rare'}, l: {id:'l', name:'Legend L', attack:9, health:9, rarity:'legendary'},
    b: {id:'b', name:'Base B', attack:4, health:6, rarity:'common', src:'base', base:1}, t: {id:'t', name:'Tut T', attack:4, health:6, rarity:'common'},
  }, o.defs || {});
  const ctx = {localStorage: fakeStorage(), Date, Math, JSON, Number, String, Object, Array, Set, Map, TX, console,
    CARD_DEFS_BASELINE: BASE, liveCards: {}, LIMIT_BREAK_LEVEL: 11, HERO_ID: 'hero', standardMatchActive: false, MATERIA_MOTE: {dust: 15, gold: 10},
    myCardCopies: o.copies || {}, myCardLevels: o.levels || {}, myForgeCredit: o.credit || {}, myDecks: [], myDeckCounts: {}, myCardPrestige: o.prestige || {},
    myCurrencies: {dust: 0, gold: 0}, matchDefsOverlay: {}, toasts: [], hatch: new Set(),
    setTimeout: (f)=>{ try{ f(); }catch(e){} return 0; }, showToast: (m)=> ctx.toasts.push(m), saveCardCopies: ()=>{}, saveCardLevels: ()=>{}, saveForgeCredit: ()=>{}, saveCardPrestige: ()=>{}, saveHatchlings: ()=>{}, invalidateCardDefs: ()=>{},
    hatchlingIds: ()=> ctx.hatch, cardBaseLevel: d=> d ? (d.base != null ? d.base : 1) : 1, cardSourceOf: d=> ({kind: d.src || 'pack'}), statsAtLevel: (d, L)=> ({attack: d.attack + L, health: d.health + L}),
    getCardLevel: id=> { if(ctx.hatch.has(id) && !(ctx.myCardLevels[id] > 0)) return 0; const d = BASE[id]; const b = d ? (d.base != null ? d.base : 1) : 1; return Math.max(b, Math.min(11, ctx.myCardLevels[id] || 0)); },
    forgeBaseDef: id=> BASE[id], noteDuplicateFed: ()=>{}, maxCopiesForRarity: r=> MAXC[r || 'common'] || 10, levelCostMult: ()=> 1, levelUpMats: ()=> ({}),
    canDisenchantCard: d=> !!d && d.src !== 'base', isFactionPoolDef: d=> !!(d && d.factionPool) /* 2026-12-01 (FACTION2) */, disenchantValue: ()=> 7, grantCurrency: (k, v)=>{ ctx.myCurrencies[k] += v; }, saveCurrencies: ()=>{},
    cardRarityTier: d=> (d && d.rarity) || 'common', DUPLICATE_DIVISOR: {common: 18.75, uncommon: 18.75, rare: 18.75, legendary: 15}};
  ctx.getCardDefs = ()=>{ const out = {}; Object.keys(BASE).forEach(id=>{ out[id] = Object.assign({}, BASE[id], {level: ctx.getCardLevel(id)}); }); return out; };
  ctx.duplicateValue = id=>{ const full = ctx.F.forgeSpentOn(id, 10), k = ctx.DUPLICATE_DIVISOR[(BASE[id] || {}).rarity] || 18.75; return {dust: Math.round(full.dust / k), gold: Math.round(full.gold / k)}; };
  ctx.localStorage.setItem('bramblewood_card_copy_model_v', o.version != null ? String(o.version) : '3'); // before the block's own 0 ms move (3 since RW3: per-copy levels again)
  vm.createContext(ctx);
  vm.runInContext(refine + '\n' + STEP + '\n' + copyBlock + '\n' + resetBlock + '\n' + forgeFns.map(fnSrc).join('\n') +
    '\nthis.F = {ensureCopyModel, copyModelSync, copyLevel, copyOrder, bestCopyIdx, copySpareIdx, setCopyLevel, cloudCopiesOf, cloudApplyCopyLevels, copiesBeyondCap, fuseAllCountFor, resetForgeProgress, FORGE_STEP_DUST, LIMIT_BREAK_COST_MULT, ' + forgeFns.join(', ') + '};', ctx);
  return ctx;
}
const plain = (k, L, extra)=> Array.from({length: k}, (_, i)=> Object.assign({uid: 'p' + i + Math.random().toString(36).slice(2, 6), level: L == null ? 1 : L, foil: false}, extra || {}));

// ======================= 5. extras: beyond the deck limit =======================
console.log(`  the deck limits (RARITY_MAX_COPIES): Common ${MAXC.common}, Uncommon ${MAXC.uncommon}, Rare ${MAXC.rare}, Very Rare ${MAXC.veryrare}, Epic ${MAXC.epic}, Legendary ${MAXC.legendary}`);
// 2026-10-23 (package PG, owner item 9: "commons-ancient: 5/4/3/2/1/1/1/1"): the ladder is Common 5, Uncommon 4, Rare 3, Very Rare 2, higher 1 (was 10 / 5 / 4 / 3);
// the expected extras below follow it.
ok(MAXC.common === 5 && MAXC.uncommon === 4 && MAXC.rare === 3 && MAXC.veryrare === 2 && MAXC.legendary === 1, '5. the limits the owner asked for (PG): a Common deck holds 5, so 5 Commons are not extras');
{ const F = make().F;
  ok(F.copiesBeyondCap(5, 10) === 0 && F.copiesBeyondCap(10, 10) === 0 && F.copiesBeyondCap(11, 10) === 1 && F.copiesBeyondCap(13, 10) === 3, '5. copiesBeyondCap: 5 / 10 / 11 / 13 Commons → 0 / 0 / 1 / 3 extras');
  ok(F.copiesBeyondCap(5, 5) === 0 && F.copiesBeyondCap(6, 5) === 1 && F.copiesBeyondCap(2, 1) === 1 && F.copiesBeyondCap(1, 0) === 0, '5. … Uncommons at 5 / 6 → 0 / 1; a one-of keeps 1'); }
{ const ctx = make({copies: {c: plain(5), u: plain(6), r: plain(4), l: plain(3), b: plain(14)}}), F = ctx.F; F.ensureCopyModel();
  ok(F.disenchantableCopies('c').length === 0, '5. 5 Commons: nothing to disenchant (the limit is 5)');
  ok(F.disenchantableCopies('u').length === 2 && F.disenchantableCopies('r').length === 1 && F.disenchantableCopies('l').length === 2, '5. 6 Uncommons → 2, 4 Rares → 1, 3 Legendaries → 2');
  ok(F.disenchantableCopies('b').length === 0, '5. Base cards never melt, however many');
  const sum = F.disenchantSummary(); ok(sum.copies === 5 && sum.per.length === 3, `5. Disenchant extras: 5 copies of 3 cards (${JSON.stringify(sum.per)})`);
  ok(F.fuseAllPlan().copies === 14 && F.spareDuplicatesTotal() === 14, `5. Fuse all extras: the same rule (2 + 1 + 2, and the Base card\'s 9 beyond 5, which fuse but never melt) (${F.fuseAllPlan().copies})`);
  ctx.myCardCopies.c.push(...plain(8)); // 13 Commons
  ok(F.disenchantableCopies('c').length === 8 && F.fuseAllCountFor('c', MAXC.common) === 8, '5. 13 Commons: 8 extras for both');
  ctx.myCardCopies.c[1].foil = true; ctx.myCardCopies.c[2].shiny = true;
  ok(F.disenchantableCopies('c').length === 8, '5. foil and Shiny copies are kept; still 8 plain extras melt');
  const mv = F.meltCardValue('c', null); ok(mv && mv.copies === 8, `5. melting the card melts its 8 extras, no more (${mv && mv.copies})`); }
// 2026-12-15 (package FREELV1, owner 17:59 + 19:17): a copy above its starting level is enhanced, inherited levels (free) included: never an extra; a melt refunds its levels
{ const mk = (uid, level, extra)=> Object.assign({uid, level, foil: false}, extra || {});
  const ctx = make({copies: {c: [mk('t1', 10), mk('t2', 10, {free: 10}), mk('t3', 10, {free: 10}), mk('two', 2, {free: 2}), mk('o1', 1), mk('o2', 1), mk('z', 0, {hatch: 1})]}, levels: {c: 10}}), F = ctx.F; F.ensureCopyModel();
  const uids = idx=> idx.map(i=> ctx.myCardCopies.c[i].uid).sort().join(','), mv = F.meltCardValue('c', null);
  ok(uids(F.disenchantableCopies('c')) === 'o2,z' && F.fuseAllCountFor('c', MAXC.common) === 2 && mv && mv.copies === 2, `5. FREELV1 the owner's example (limit 5; 3 Lv 10 + 1 Lv 2 + 3 Lv 1/0, three inherited): only 2 of the Lv 1/0 copies go (${uids(F.disenchantableCopies('c'))})`);
  const spent = F.forgeSpentOn('c', 10), mi = F.meltCardValue('c', 't2');
  ok(mi && mi.level === 10 && mi.dust === mi.copies * 7 + Math.round(spent.dust * 0.97) && mi.gold === Math.round(spent.gold * 0.97), `5. FREELV1 an inherited Lv 10 copy melts for its levels (97%): ✨${mi && mi.dust} 🍁${mi && mi.gold}, ${mi && mi.copies} extras (Lv 1→10 cost ✨${spent.dust} 🍁${spent.gold})`);
  F.fuseAllDuplicates(); ok(uids(ctx.myCardCopies.c.map((x, i)=> i)) === 'o1,t1,t2,t3,two', `5. FREELV1 Fuse all extras keeps every enhanced copy (${uids(ctx.myCardCopies.c.map((x, i)=> i))})`);
  const c2 = make({copies: {c: [mk('p', 4)].concat([1, 2, 3, 4, 5, 6].map(k=> mk('i' + k, 3, {free: 3})))}, levels: {c: 4}}), F2 = c2.F; F2.ensureCopyModel(); const m2 = F2.meltCardValue('c', null);
  ok(F2.copySpareIdx('c').length === 0 && F2.disenchantableCopies('c').length === 0 && F2.fuseAllCountFor('c', MAXC.common) === 0 && F2.fuseAllPlan().copies === 0 && m2 && m2.copies === 0, '5. FREELV1 7 enhanced copies (6 inherited) over a limit of 5: none go');
  // SYNC2's first sync lifts one of this device's own copies to another device's (no uid in common): it takes that copy's uid (its gem and
  // deck pick move with it), so a melt on either device lowers it on the other and its levels refund once, in either order
  const c3 = make({copies: {c: [mk('b', 3)]}, levels: {c: 3}}), F3 = c3.F; F3.ensureCopyModel(); const b = c3.myCardCopies.c[0];
  const looks = {'~picks': {c: ['b']}}; Object.assign(c3, {myCardSockets: {c: {b: 'fire'}}, saveCardSockets: ()=>{}, deckLooksAll: ()=> looks, saveDeckLooks: ()=>{}});
  F3.cloudApplyCopyLevels([{card_id: 'c', copies: [{u: 'a', l: 10, v: 1}]}], null); const lifted = b.level;
  ok(lifted === 10 && b.uid === 'a' && c3.myCardSockets.c.a === 'fire' && !('b' in c3.myCardSockets.c) && looks['~picks'].c.join() === 'a', `5. FREELV1 the lift takes the cloud copy's uid, with its gem and deck pick (${b.uid}, ${JSON.stringify(c3.myCardSockets.c)}, ${looks['~picks'].c})`);
  F3.cloudApplyCopyLevels([{card_id: 'c', copies: [{u: 'a', l: 1, v: 1}]}], {c: {a: 10}});
  ok(c3.myCardCopies.c.length === 1 && b.level === 1 && !F3.meltCardValue('c', b.uid), `5. FREELV1 the other device melts first: this copy follows it down (Lv ${lifted} → ${b.level}), no second refund`);
  // the other order (review): B's lift went up first ([b@10]), then A melted a offline and read B's push
  const A4 = make({copies: {c: [mk('a', 10)]}, levels: {c: 10}}), B4 = make({copies: {c: [mk('b', 3)]}, levels: {c: 3}}); A4.F.ensureCopyModel(); B4.F.ensureCopyModel();
  B4.F.cloudApplyCopyLevels([{card_id: 'c', copies: [{u: 'a', l: 10, v: 1}]}], null); const pushB = B4.F.cloudCopiesOf('c');
  const r1 = A4.F.meltCard('c', 'a'); A4.F.cloudApplyCopyLevels([{card_id: 'c', copies: pushB}], {c: {a: 10}}); const r2 = A4.F.meltCardValue('c', (A4.myCardCopies.c[0] || {}).uid);
  B4.F.cloudApplyCopyLevels([{card_id: 'c', copies: A4.F.cloudCopiesOf('c')}], {c: {a: 10}}); const r3 = B4.F.meltCardValue('c', (B4.myCardCopies.c[0] || {}).uid);
  ok(r1 && r1.dust === 722 && !r2 && !r3 && A4.myCardCopies.c.length === 1 && B4.myCardCopies.c.length === 1, `5. FREELV1 A's order: B's lift up first, A melts offline, then each reads the other: one refund (${r1 && r1.dust}, then ${r2 && r2.dust} on A, ${r3 && r3.dust} on B)`); }
// 2026-12-15 (package FREELV1, owner 17:59 "Never destroy enhanced copies"): the Blacksmith / castle costs and the market take only copies at their starting level
{ const mk = (uid, level, extra)=> Object.assign({uid, level, foil: false}, extra || {});
  const ctx = make({copies: {c: [mk('t10', 10), mk('t9', 9), mk('two', 2), mk('o1', 1), mk('z', 0, {hatch: 1})], r: [mk('r5', 5), mk('r3', 3)], u: [mk('u1', 1), mk('u4', 4), mk('uf', 0, {foil: true, hatch: 1}), mk('u1b', 1)], m: [mk('m1', 4), mk('m2', 4)]}, levels: {c: 10, r: 5, u: 4}, defs: {m: {id: 'm', name: 'Iron M', cardType: 'materia', rarity: 'common'}}}); ctx.F.ensureCopyModel();
  Object.assign(ctx, {Registry: {card: id=> ({name: id})}});
  vm.runInContext(['ownedCount', 'spendableCopyIdx', 'spendableCount', 'spendCopies', 'marketSellIdx', 'ownedForSale'].map(fnSrc).join('\n') + '\nthis.S = {spendCopies, ownedForSale, marketSellIdx: typeof marketSellIdx === "function" ? marketSellIdx : null};', ctx);
  const left = id=> ctx.myCardCopies[id].map(x=> x.uid).sort().join(',');
  ok(ctx.S.spendCopies('c', 2) === true && left('c') === 't10,t9,two', `5. FREELV1 spendCopies takes the Lv 0 / Lv 1 copies, not the oldest (Lv 10) (${left('c')})`);
  ok(ctx.S.spendCopies('c', 1) === false && left('c') === 't10,t9,two', `5. FREELV1 only enhanced copies left: the cost is refused and nothing is taken (${left('c')})`);
  ok(ctx.S.spendCopies('m', 2) === true && !ctx.myCardCopies.m.length, '5. FREELV1 materia (materials) are always spent, whatever their level field: a cost never completes unpaid');
  ok(/if\(!ok \|\| !spendCopies\(id, FUSE_COPIES\)\) return;/.test(src), '5. FREELV1 the Blacksmith Fuse gives no card when its copies can no longer be spent (changed while the dialog was open)');
  ok(/spendableCount\(id\) >= n/.test(fnSrc('recipeReady')) && /spendableCount\(id\) >= FUSE_COPIES/.test(fnSrc('fuseCandidates')) && /spendableCount\(id\) < FUSE_COPIES/.test(src), '5. FREELV1 a recipe and the Blacksmith Fuse count only the copies they may take');
  const mi = ctx.S.marketSellIdx; ok(mi && ctx.myCardCopies.u[mi('u')].uid === 'u1' && mi('r') === -1 && ctx.S.ownedForSale().join() === 'u', `5. FREELV1 the market lists a plain copy first (u1, not the foil Lv 0), never one above its starting level (c, r: only enhanced copies left) (${ctx.S.ownedForSale()})`);
  ok(/const idx = marketSellIdx\(id\); if\(idx < 0\) return; const uid = copies\[idx\]\.uid/.test(src) && /c\.uid !== uid/.test(src) && !/copies\.splice\(idx, 1\)/.test(src) && !/copies\.findIndex\(c=>!c\.foil\)/.test(src), '5. FREELV1 the sell form lists marketSellIdx\'s copy and removes it by uid after the awaits');
  ok(!/melting them gives nothing back/.test(src) && /spent = forgeSpentOn\(id, L\)/.test(fnSrc('meltCardValue')), '5. FREELV1 the copy note says inherited levels are the copy\'s own; a melt refunds forgeSpentOn(id, L)'); }

// ======================= A. per-copy levels again (RW3, 2026-10-23) =======================
// FG (10-21) made every copy share the card's level; RW3 (owner, 10-23 item 25: "Maybe we should go back to card-based since everything is
// based on that") puts each copy's level back (NF's model) and keeps FG's card-level Forge credit. The move, version 3.
{ // the move from a version-2 save (FG: one level for every copy): every copy keeps it; only the best copy counts as paid for
  const copies = {c: [{uid:'a', level:5, foil:false}, {uid:'b', level:5, foil:true, finish:'hex'}, {uid:'d', level:5, foil:false}],
    u: [{uid:'e', level:2, foil:false}, {uid:'f', level:2, foil:false}], t: [{uid:'g', level:0, hatch:1, tut:1, foil:false}]};
  const ctx = make({copies, levels: {c: 5, u: 2}, credit: {c: {dust: 47, gold: 14}}, version: 2}), F = ctx.F;
  ok(F.ensureCopyModel() === true && ctx.localStorage.getItem('bramblewood_card_copy_model_v') === '3', 'A. the move runs once and sets version 3');
  ok(ctx.myCardCopies.c.every(x=> x.level === 5), 'A. no level is lost: every copy keeps the card\'s Lv 5');
  const best = ctx.myCardCopies.c[F.bestCopyIdx('c')];
  ok(best.uid === 'b' && !best.free && ctx.myCardCopies.c.filter(x=> x !== best).every(x=> x.free === 5), 'A. the best copy (the Hex foil) counts as paid for; the others\' levels are inherited (free)');
  ok(ctx.myForgeCredit.c.dust === 47 && ctx.myForgeCredit.c.gold === 14 && !ctx.myCardCopies.c.some(x=> x.cr), 'A. the Forge credit stays on the card');
  ok(ctx.myCardCopies.t[0].level === 0 && ctx.myCardCopies.t[0].hatch === 1, 'A. a Level 0 hatchling stays Level 0');
  ok(ctx.toasts.length === 1 && /own level again/.test(ctx.toasts[0]), 'A. a save with levelled spare copies hears about it once');
  // forging moves one copy
  F.forgeSetCopyLevel('c', 'd', 6); ok(ctx.myCardCopies.c.find(x=> x.uid === 'd').level === 6 && ctx.myCardCopies.c.filter(x=> x.uid !== 'd').every(x=> x.level === 5) && ctx.myCardLevels.c === 6, 'A. tempering one copy raises only that copy (6; the others stay 5); the card shows its best copy');
  ok(F.forgeCopyLevel('c', 'b') === 5 && F.forgeCopyLevel('c', null) === 6, 'A. the Forge reads the picked copy\'s level (the best by default)');
  ok(F.forgeCreditOf('c', 'b').dust === 47 && F.forgeCreditOf('c', null).dust === 47, 'A. the credit is the card\'s, whichever copy is asked');
  // spares: 2026-12-15 (package FREELV1): a copy above its starting level is never a spare, inherited levels (a's) included
  const before = ctx.myCardCopies.c.length; ctx.myCardCopies.c.push({uid:'n1', level:1, foil:false}, {uid:'n2', level:1, foil:false});
  ok(F.copySpareIdx('c').map(i=> ctx.myCardCopies.c[i].uid).sort().join(',') === 'n1,n2', 'A. spares: the plain Lv 1 copies (n1, n2), not a (inherited Lv 5) nor d (Lv 6) nor the best');
  const v = F.feedDuplicate('c', null); ok(v && ctx.myCardCopies.c.length === before + 1 && ctx.myForgeCredit.c.dust === 47 + v.dust, 'A. Feed a duplicate banks on the card');
  // a sync lifts only the best copy to myCardLevels (a reward that levels a card)
  ctx.myCardLevels.u = 4; F.copyModelSync('u'); ok(ctx.myCardCopies.u.filter(x=> x.level === 4).length === 1 && ctx.myCardCopies.u.filter(x=> x.level === 2).length === 1, 'A. a reward that levels the card lifts its best copy only');
  // the cloud row round-trips per copy
  const row = F.cloudCopiesOf('c'); ok(row.length === ctx.myCardCopies.c.length && row[0].l === 6 && row.some(x=> x.l === 1), 'A. the cloud row: each copy\'s own level, best first');
  F.cloudApplyCopyLevels([{card_id:'c', level: 3, copies: row.map(x=> ({u: x.u, l: Math.min(3, x.l)}))}]); ok(ctx.myCardCopies.c.find(x=> x.uid === 'd').level === 6, 'A. a lower pulled level never lowers a copy');
  // 2026-12-15 (package FREELV1): the pairing takes a spare (Lv 1) first; the inherited Lv 5 copy a is enhanced, not a spare
  F.cloudApplyCopyLevels([{card_id:'c', level: 6, copies: [{u: 'other-device', l: 8}]}]); ok(ctx.myCardCopies.c.filter(x=> x.level === 8).length === 1 && ctx.myCardLevels.c === 8 && (ctx.myCardCopies.c.find(x=> x.uid === 'a') || {}).level === 5, 'A. another device\'s Lv 8 copy lifts one copy here (a spare), not all');
  F.cloudApplyCopyLevels([{card_id:'u', level: 7, copies: null}]); ok(ctx.myCardCopies.u.filter(x=> x.level === 7).length === 1, 'A. a row with no copies (the column missing) lifts the best copy by its level');
  ctx.myCardCopies.c.push(...plain(230, 1)); ok(F.cloudCopiesOf('c').length === 200, 'A. at most 200 copies a row (the column\'s check)');
  // melting: one copy's levels, the card's credit, and the extras. 2026-12-15 (package FREELV1): the 11 inherited Lv 4 copies are enhanced: no extras, and each refunds its levels
  const mctx = make({copies: {c: plain(12, 4)}, levels: {c: 4}, credit: {c: {dust: 20, gold: 0}}, version: 2}); mctx.F.ensureCopyModel();
  const mv = mctx.F.meltCardValue('c', null), spent = mctx.F.forgeSpentOn('c', 4);
  ok(mv && mv.copies === 0 && mv.dust === Math.round((spent.dust + 20) * 0.97), `A. melting the best copy refunds its levels (97%) + the card's credit; the inherited Lv 4 copies are no extras (${JSON.stringify(mv)})`);
  mctx.F.meltCard('c', null); ok(mctx.myCardCopies.c.length === 12 && mctx.myCardCopies.c.filter(x=> x.level === 1).length === 1 && mctx.myCardCopies.c.filter(x=> x.level === 4).length === 11 && !mctx.myForgeCredit.c, 'A. after the melt: 12 copies, the melted one at Lv 1, the others keep Lv 4, no credit');
  const mv2 = mctx.F.meltCardValue('c', mctx.myCardCopies.c.find(x=> x.level === 4 && x.free === 4).uid);
  ok(mv2 && mv2.copies === 1 && mv2.dust === 7 + Math.round(spent.dust * 0.97) && mv2.gold === Math.round(spent.gold * 0.97), `A. a copy whose levels were inherited refunds them (97%), with the one Lv 1 extra (${JSON.stringify(mv2)})`); }
{ // an older save (one level per card): every copy at that level, the card keeps its credit
  const ctx = make({copies: {c: [{foil:false}, {foil:true}]}, levels: {c: 3}, credit: {c: {dust: 9, gold: 1}}, version: 0}); ctx.F.ensureCopyModel();
  ok(ctx.myCardCopies.c.every(x=> x.level === 3 && x.uid) && ctx.myForgeCredit.c.dust === 9, 'A. a pre-copy save: every copy at the card\'s Lv 3, its credit stays on the card'); }
{ // a version-1 save (NF per-copy levels): its levels stand; per-copy credit goes onto the card
  const ctx = make({copies: {c: [{uid:'a', level:5, foil:false, cr:{dust:30, gold:10}}, {uid:'b', level:3, foil:true, finish:'hex', free:3, cr:{dust:12, gold:4}}, {uid:'d', level:1, foil:false}]}, levels: {c: 5}, credit: {c: {dust: 5, gold: 0}}, version: 1}); ctx.F.ensureCopyModel();
  ok(ctx.myCardCopies.c.map(x=> x.level).join(',') === '5,3,1' && ctx.myCardCopies.c[1].free === 3 && !ctx.myCardCopies.c.some(x=> x.cr) && ctx.myForgeCredit.c.dust === 47, 'A. a version-1 save: per-copy levels stand, inherited marks stay, the copies\' credit adds onto the card (47)'); }
{ const nf = fnSrc('finishNurture'), gc = fnSrc('grantCardCopy');
  ok(/a\[i\]\.level = 1/.test(nf) && !/setCopyLevel\(e\.cardId, null, 1\)/.test(nf), 'A. the Nest trains one Level-0 copy to Level 1 (not the whole card)');
  ok(/copy\.level = copyBaseLevelOf\(id\)/.test(gc), 'A. a new copy comes at the card\'s starting level');
  ok(/\(forgeMode === 'upgrade' \|\| forgeMode === 'refine'( \|\| forgeMode === 'enchant')?\) && copyModelOn\(\)/.test(fnSrc('forgeCopiesWorthASheet')), 'A. the copies window opens in Upgrade and Refine (the modes that work on one copy; + Socket, 2026-10-24 package H1)'); }

// ======================= B. the cost curve =======================
{ const F = make().F, step = L=> F.levelUpCostRaw(L, 'c');
  const sum = (a, b)=> { let d = 0, g = 0; for(let L = a; L < b; L++){ const c = step(L); d += c.dust; g += c.gold; } return {d, g}; };
  const low = sum(0, 7), high = sum(7, 10), road = sum(1, 10), lb = F.limitBreakCost('c', null).raw;
  console.log(`  Common road: 0→7 ✨${low.d} / 🍁${low.g}, 7→10 ✨${high.d} / 🍁${high.g}, 1→10 ✨${road.d} / 🍁${road.g}, limit break ✨${lb.dust} / 🍁${lb.gold}`);
  ok(Math.abs(road.d / 675 - 1.1) < 0.01 && Math.abs(road.g / 450 - 1.1) < 0.01, `B. +10% overall: Lv 1→10 is 1.1 Materia Units (✨${road.d} of 675, 🍁${road.g} of 450)`);
  ok(low.d < high.d && low.d > high.d * 0.85, `B. Lv 0→7 (✨${low.d}) is a little less than 8→10 (✨${high.d})`);
  ok([1, 2, 3, 4, 5, 6, 7, 8].every(L=> step(L + 1).dust > step(L).dust), 'B. every step costs more than the one before');
  ok(lb.dust === 2 * F.forgeSpentOn('c', 10).dust && lb.dust > 10 * step(9).dust, `B. the limit break is 2× the road (✨${lb.dust}), over 10× the 9→10 step`);
  ok(F.forgeSpentOn('c', 11).dust === F.forgeSpentOn('c', 10).dust * 3, 'B. what a limit-broken card cost in all: the road + 2× the road'); }

// ======================= 2. the Fuse tab =======================
// 2026-12-15 (package FREELV1): 13 Commons a save from FG left at Lv 3 (12 inherited) are all enhanced: Fuse takes none; the tab's numbers run on 1 Lv 3 + 12 Lv 1
{ const old = make({copies: {c: plain(13, 3)}, levels: {c: 3}, version: 2}); old.F.ensureCopyModel(); const p0 = old.F.fusePreview('c', null);
  ok(p0.spares === 0 && p0.extras === 0 && p0.n === 0 && old.F.fuseCopies('c', 1) === null && old.myCardCopies.c.length === 13, `2. 13 inherited Lv 3 Commons: no spares, no extras, Fuse takes none (${JSON.stringify({s: p0.spares, e: p0.extras})})`); }
{ const ctx = make({copies: {c: [{uid: 'top', level: 3, foil: false}].concat(plain(12, 1))}, levels: {c: 3}}), F = ctx.F; F.ensureCopyModel();
  const one = F.fusePreview('c', 1), all = F.fusePreview('c', null), dv = ctx.duplicateValue('c');
  ok(one.spares === 12 && all.extras === 8 && all.n === 8 && one.n === 1 && all.cap === 5, `2. 13 Commons: 12 spares, 8 extras; Fuse all takes 8 (${JSON.stringify({s: one.spares, e: all.extras})})`);
  ok(one.creditAfter.dust === dv.dust && all.creditAfter.dust === 8 * dv.dust && all.level === 3 && all.keeps === 5, '2. the preview: the credit each adds, the level kept, 5 copies left');
  const reach = F.fuseCreditReach('c', 3, {dust: 53 + 62 + 10, gold: 35 + 41 + 5}); ok(reach.to === 5 && reach.pct > 0 && reach.pct < 1, `2. credit for two steps and a bit: Lv 3 → 5 and part of 6 (${JSON.stringify(reach)})`);
  ok(F.fuseCreditReach('c', 0, {dust: 9999, gold: 9999}).to === 0, '2. a Level 0 card is the Nest\'s: credit doesn\'t level it');
  const r = F.fuseCopies('c', all.n); ok(r && r.n === 8 && ctx.myCardCopies.c.length === 5 && ctx.myForgeCredit.c.dust === 8 * dv.dust, '2. Fuse all: 8 go, 5 stay, the credit lands on the card');
  ok(F.fusePreview('c', null).extras === 0 && F.fusePreview('c', 1).spares === 4, '2. after it: no extras, 4 spares a Fuse 1 may still take'); }
{ const anvil = fnSrc('fuseAnvilHTML'), rf = fnSrc('renderForge'), modes = between('const FORGE_MODES = {', '};');
  ok(/fuse:\s+\{icon:'🧩', get label\(\)\{ return TX\('ui\.fg-fuse-tab'\)/.test(modes) && /forgeMode==='fuse' \? fuseAnvilHTML/.test(rf), '2. Fuse is its own Forge tab with its own anvil');
  ok(/forgeCopyPickerHTML\(id\)/.test(anvil) && /fgFuseOneBtn/.test(anvil) && /fgFuseAllBtn/.test(anvil) && /ui\.fg-fuse-result/.test(anvil), '2. it shows the copies window, the result and Fuse / Fuse all');
  ok(/forgeCentreStage\(\(\)=> fuseStageAnimation/.test(fnSrc('forgeFuse')), '2. fusing plays on the centre stage');
  ok(/forgeMode==='fuse' \? `<button type="button" class="btn small" id="forgeFuseAllBtn"/.test(fnSrc('forgeToolbarHTML')) && /forgeToolbarHTML\(/.test(rf), /* 2026-12-25 (UISWARM1-FORGE): the toolbar is its own function */ '2. the global Fuse all extras moved to the Fuse tab');
  ok(!/forgeFeedDupBtn/.test(src) && /forgeGoFuseBtn/.test(fnSrc('forgeDupMeltHTML')), '2. the Upgrade anvil sends you to Fuse instead of feeding there'); }

// ======================= 3. Reinforce =======================
{ const block = between('// FORGE_FG:BEGIN', '// FORGE_FG:END');
  const CH = {castle: {id:'castle', name:'Bramble', health:30, rarity:'common'}, mine: {id:'mine', name:'Mine', health:20, rarity:'common'}};
  const cs = {levels: {castle: 3, mine: 20}, credit: {castle: {dust: 10, gold: 0}}, dups: {castle: 2}};
  const ctx = {CHARACTER_DEFS: CH, myCurrencies: {dust: 200, gold: 200}, CASTLE_MAX_LEVEL: 20, CASTLE_LIMIT_MAX: 25, LIMIT_BREAK_LEVEL: 11, Math, Object, Number, gate: 50,
    castleLevelOf: id=> cs.levels[id] | 0, castleLeveled: (b, L)=> Object.assign({}, b, {health: b.health + L, level: L}), castleDupsOf: id=> cs.dups[id] | 0,
    levelGateNeed: ()=> ctx.gate, ownedCount: ()=> 0,
    castleLevelUpCost: (L)=> ({dust: 15 + L * 12, gold: 10 + L * 8, mats: L >= 20 ? {'ember-core': 1} : undefined}),
    castleCreditOf: id=> cs.credit[id] || {dust: 0, gold: 0}};
  vm.createContext(ctx);
  vm.runInContext(['castleNetCost', 'castleCanTemper'].map(fnSrc).join('\n') + '\n' + block.slice(block.indexOf('function reinforcePreview('), block.indexOf('function reinforcePickId(')) + '\nthis.R = {reinforcePreview, castleCanTemper};', ctx);
  const p = ctx.R.reinforcePreview('castle');
  ok(p.L === 3 && p.health.now === 33 && p.health.next === 34 && p.cap === 20 && !p.atMax && !p.breaking, '3. Bramble Lv 3: 33 → 34 starting Health, of 20');
  ok(p.cost.dust === 15 + 36 - 10 && p.credit.dust === 10 && p.ok === true && p.ok === ctx.R.castleCanTemper('castle'), `3. the cost after its credit (✨${p.cost.dust}) and Reinforce is on, as castleCanTemper says`);
  ctx.myCurrencies.dust = 5; const q = ctx.R.reinforcePreview('castle');
  ok(!q.ok && q.short.some(s=> s.kind === 'dust' && s.need === 41 && s.have === 5) && q.ok === ctx.R.castleCanTemper('castle'), '3. short of Dust: off, and it says by how much');
  const m = ctx.R.reinforcePreview('mine'); ok(m.breaking && m.cap === 25 && m.gate === 50 && !m.ok && m.ok === ctx.R.castleCanTemper('mine'), '3. Lv 20: a limit break, waiting for Map 50');
  ctx.gate = 0; ctx.myCurrencies.dust = 9999; ctx.myCurrencies.gold = 9999; const m2 = ctx.R.reinforcePreview('mine');
  ok(!m2.ok && m2.short.some(s=> s.kind === 'ember-core') && m2.ok === ctx.R.castleCanTemper('mine'), '3. … and an Ember Core it doesn\'t have');
  cs.levels.castle = 25; ok(ctx.R.reinforcePreview('castle').atMax && ctx.R.reinforcePreview('castle').cost === null, '3. Lv 25: fully reinforced');
  ok(ctx.R.reinforcePreview('nope') === null, '3. an unknown bramble: null');
  const modes = between('const FORGE_MODES = {', '};'), rh = fnSrc('forgeReinforceHTML');
  ok(/castles: \{icon:'🏰', get label\(\)\{ return TX\('ui\.fg-reinforce-tab'\)/.test(modes) && TEXT['ui.fg-reinforce-tab'] === 'Reinforce', '3. the Brambles tab is "Reinforce" (TX key)');
  ok(/forgeReinforceHTML\(\)/.test(fnSrc('forgeCastlesHTML')) && /fg-rf-grid/.test(rh) && /id="rfStage"/.test(rh) && /fgReinforceBtn/.test(rh) && /→/.test(rh), '3. its own screen: the big preview, current → next, Reinforce, the grid');
  ok(/\.fg-rf\{[^}]*url\("data:image\/svg\+xml/.test(tpl), '3. a stonework background');
  ok(/forgeCentreStage\(\(\)=> reinforceStageAnimation/.test(fnSrc('forgeReinforce')), '3. Reinforce plays on the centre stage');
  ok(/data-lp-reinforce/.test(src) && /ui\.fg-rf-go-forge/.test(src), '3. the deck builder\'s bramble picker links to it'); }

// ======================= C. Reset Forge =======================
{ const copies = {c: plain(3, 6), t: [{uid:'t1', level:1, tut:1, foil:false}], u: [{uid:'u1', level:1, lv0:1, foil:true}], b: plain(2, 4)};
  const ctx = make({copies, levels: {c: 6, t: 1, u: 1, b: 4}, credit: {c: {dust: 50, gold: 5}}, prestige: {c: 2}}), F = ctx.F; F.ensureCopyModel();
  const r = F.resetForgeProgress();
  ok(ctx.myCardCopies.c.every(x=> x.level === 1) && ctx.getCardLevel('c') === 1 && !ctx.myForgeCredit.c && !ctx.myCardPrestige.c, 'C. a Lv 6 card goes back to its starting level, credit and Prestige gone');
  ok(ctx.myCardCopies.t[0].level === 0 && ctx.myCardCopies.t[0].hatch === 1 && ctx.hatch.has('t') && ctx.getCardLevel('t') === 0, 'C. a tutorial copy trained to Lv 1 is Level 0 again (a hatchling)');
  ok(ctx.myCardCopies.u[0].level === 0 && ctx.hatch.has('u') && ctx.myCardCopies.u[0].foil, 'C. a hatched card too, and its foil stays');
  ok(r.cards === 4 && r.zero === 2, `C. it reports the cards it moved (${JSON.stringify(r)})`);
  const pr = fnSrc('adminProfileToolsHTML'), w = fnSrc('wireAdminProfileTools');
  ok(/pfResetForge/.test(pr) && /arm\(document\.getElementById\('pfResetForge'\)/.test(w) && !/confirm\(/.test(w.replace(/\/\/[^\n]*/g, '')), 'C. Admin → Profile has Reset Forge, with the two-tap in-page confirm (no confirm())');
  ok(/c\.lv0 = 1/.test(fnSrc('hatchEgg')), 'C. a hatched copy is marked lv0 so the reset finds it'); }

// ======================= 6, 4, 1 and the texts =======================
{ const modes = between('const FORGE_MODES = {', '};');
  ok(/refine:\s+\{icon:'✨', get label\(\)\{ return TX\('ui\.fg-refine-name'\); \}/.test(modes) && TEXT['ui.fg-refine-name'] === 'Refine', '6. the foil upgrade\'s name is one key (ui.fg-refine-name), still "Refine"');
  ok((src.match(/TX\('ui\.fg-refine-name'\)/g) || []).length >= 2 && !/'Refine to \{finish\}'/.test(src) && !/'Refines your only copy\.'/.test(src), '6. the tab and the button read it; no other "Refine" text in the Forge');
  const rh = fnSrc('forgeRaidHTML'), wv = fnSrc('wireRaidViewer');
  ok(/raidCardRevealed\(id, d\)/.test(rh) && /id="raidViewer"/.test(rh) && /fg-recipe/.test(rh) && /fg-rstrip/.test(rh) && /data-rc-craft/.test(rh) && /fg-owned/.test(rh), '4. the raid tab: the strip, the big card, the recipe, Craft, the owned copies; the seen rule kept');
  ok(/pointermove/.test(wv) && /pointerdown/.test(wv) && /reducedMotion\(\)/.test(wv) && /ArrowLeft/.test(wv) && !/deviceorientation/.test(wv), '4. it tilts and turns with the pointer and a drag (no gyro), keys too, and respects reduced motion');
  ok(/\.fg-rv\{[^}]*touch-action:pan-y/.test(tpl) && /@media \(max-width:899px\)\{ \.fg-raid-main\{grid-template-columns:1fr;\}/.test(tpl), '4. a touch drag turns it; phones stack the card over the recipe');
  ok(/\.hatch-egg\{position:absolute; left:50%; top:42%; translate:-50% -54%;\}/.test(tpl) && /\.hatch-rays\{[^}]*top:42%/.test(tpl), '1. the hatch egg sits at the rays\' centre (42%), a few % higher than before');
  const LEAD = /^[^\p{L}\p{N}{(\[+]+/u, packs = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'].map(c=> [c, JSON.parse(fs.readFileSync(path.join(ROOT, 'lang', c + '.json'), 'utf8'))]);
  const keys = Object.keys(TEXT).filter(k=> /^(ui|toast)\.fg-/.test(k)); const miss = [];
  keys.forEach(k=>{ const en = TEXT[k].replace(LEAD, ''); packs.forEach(([c, p])=>{ if(!(en in p)) miss.push(c + ':' + k); }); });
  ok(keys.length >= 60 && !miss.length, `every FG text (${keys.length}) is in all 12 packs (${miss.slice(0, 6).join(', ')})`);
  const used = new Set([...src.matchAll(/\bTX\(\s*'([^']+)'/g)].map(m=> m[1])); ok(keys.every(k=> used.has(k)), 'every FG text is used'); }

console.log(`fg-2026-10-19: ${n - fail}/${n} ${fail ? fail + ' failure(s)' : 'all passed'}`);
process.exit(fail ? 1 : 0);
