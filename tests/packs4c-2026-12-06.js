#!/usr/bin/env node
// 2026-12-06 (package PACKS4-C, PACKS4-3 a): Series 0 and Factions. Runs the game's own functions (read out of arena_app.js) and checks:
//   1. cardSeriesOf on known cards of each kind; the owner's `series` field wins; no set for eggs, tokens, materia, heroes and unplaced cards;
//   2. every obtainable card has exactly one set (Series 0, Factions or none), Factions = the Factions pool (85), counts printed;
//   3. the Kind chip: Faction = the Factions pool (Honey Bee, a 'base' starter, is Base; a pool card is Faction);
//   4. the Codex Series select (All, Series 0, Factions) and its filter counts; the detail chip; Pack 5 under Pack 5 in the bands view;
//   5. the 7 texts in all 12 packs.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const B = require(path.join(ROOT, 'tools', 'lib_bramble.js')), G = B.G, D = B.CARD_DEFS_BASELINE, src = B.src;
const {TX} = require(path.join(ROOT, 'bramblewood-texts.js'));
let fail = 0, checks = 0; const ok = (c, m)=>{ checks++; if(!c){ fail++; console.log('  ✗', m); } };
const ctx = {G, D, out: {}, Object, String, Number, Array, Set, JSON, parseInt, RegExp, TX, escapeHtml: s=> String(s), escapeAttr: s=> String(s),
  cardSourceOf: G.cardSourceOf, cardObtainMap: G.cardObtainMap, isUnattainable: G.isUnattainable, isEasterEgg: G.isEasterEgg || (d=> !!d.easterEgg)};
vm.createContext(ctx);
vm.runInContext(['isFactionPoolDef', 'cardKindOf', 'cardSeriesOf', 'cardSeriesLabel', 'cardSeriesChipHTML'].map(B.grab).join('\n') + '\nout.f = {cardKindOf, cardSeriesOf, cardSeriesChipHTML};', ctx);
const F = ctx.out.f, ids = Object.keys(D);

// ---- 1. the rule on known cards
const firstOf = (pred)=> ids.map(i=> D[i]).find(pred);
const pool = ids.filter(i=> D[i].source && D[i].source.kind === 'pack' && Number(D[i].source.tier) === 11);
{ ok(F.cardSeriesOf(D['honey-bee']) === 'series0', '1. Honey Bee (starter) is Series 0: ' + F.cardSeriesOf(D['honey-bee']));
  ok(pool.length && pool.every(i=> F.cardSeriesOf(D[i]) === 'factions'), '1. every Factions-pool card is Factions');
  ok(F.cardSeriesOf(Object.assign({}, D['honey-bee'], {subfaction: 'kindlers'})) === 'series0', '1. a subfaction card is not Factions (SUBFAC1 2026-12-13: separate from faction)');
  ok(F.cardSeriesOf(Object.assign({}, pool.length ? D[pool[0]] : {}, {series: 0})) === 'series0', '1. the owner series field wins over the Factions pool');
  ok(F.cardSeriesOf(Object.assign({}, D['honey-bee'], {series: 1})) === 'series1', '1. series 1 reads series1');
  const pk = ids.map(i=> D[i]).filter(d=> d.source && d.source.kind === 'pack' && [1, 2, 3, 4, 5, 98, 99].includes(Number(d.source.tier)) && F.cardSeriesOf(d));
  ok(pk.length > 300 && pk.every(d=> F.cardSeriesOf(d) === 'series0'), '1. pack cards with a set are Series 0: ' + pk.length);
  const egg = firstOf(d=> d.easterEgg), tok = firstOf(d=> d.token), mat = firstOf(d=> d.cardType === 'materia');
  ok(egg && F.cardSeriesOf(egg) === '' && tok && F.cardSeriesOf(tok) === '' && mat && F.cardSeriesOf(mat) === '', '1. Easter egg, token and materia have no set');
  ok(F.cardSeriesOf(null) === '' && F.cardSeriesChipHTML(egg) === '', '1. no card, no chip'); }

// ---- 2. one set a card, the counts
const cnt = {}; ids.forEach(i=>{ const k = F.cardSeriesOf(D[i]) || 'none'; cnt[k] = (cnt[k] || 0) + 1; });
{ ok(Object.keys(cnt).every(k=> ['series0', 'factions', 'none'].includes(k)), '2. only Series 0, Factions or none today: ' + JSON.stringify(cnt));
  ok(cnt.factions === pool.length && pool.length >= 80, '2. Factions = the pool: ' + cnt.factions + ' / ' + pool.length);
  ok(cnt.series0 > 450, '2. Series 0 holds most cards: ' + cnt.series0);
  ok(ids.every(i=> !(F.cardSeriesOf(D[i]) === 'factions' && !pool.includes(i))), '2. no non-pool card is Factions');
  console.log('  Series 0', cnt.series0, '· Factions', cnt.factions, '· no set', cnt.none, '· total', ids.length); }

// ---- 3. the Kind chip
{ const bee = D['honey-bee'];
  ok(bee.faction === 'base' && F.cardKindOf(bee) === 'base', '3. Honey Bee (faction: base) reads Base');
  ok(pool.every(i=> F.cardKindOf(D[i]) === 'faction' || D[i].kind === 'baby'), '3. every Factions-pool card reads Faction (or Baby)');
  ok(ids.every(i=> D[i].kind === 'baby' || F.cardKindOf(D[i]) === (pool.includes(i) ? 'faction' : 'base')), '3. Faction kind = the pool, nothing else'); }

// ---- 4. the Codex select, the filter, the chip, the bands view
{ const sel = /<select id="cxSeries"[^\n]*\n/.exec(src);
  ok(sel && /'series0'/.test(sel[0]) && /'factions'/.test(sel[0]) && /packs4c-all-series/.test(sel[0]), '4. the Series select: All, Series 0, Factions');
  ok(/codexFilter\.series\) ids = ids\.filter\(id=> cardSeriesOf\(defs\[id\]\) === codexFilter\.series\)/.test(src), '4. renderCodexGrid filters on codexFilter.series');
  ok(/rarity:'', series:''/.test(src) && /'rarity', 'series'/.test(src), '4. the tab-change reset clears series');
  const f = k=> ids.filter(i=> F.cardSeriesOf(D[i]) === k).length;
  ok(f('series0') === cnt.series0 && f('factions') === cnt.factions && f('series0') + f('factions') + (cnt.none || 0) === ids.length, '4. the filter counts add up to every card');
  ok(/class="cd-chip cd-series"/.test(F.cardSeriesChipHTML(D['honey-bee'])) && /Series 0/.test(F.cardSeriesChipHTML(D['honey-bee'])), '4. the detail chip names the set');
  ok(/Factions/.test(F.cardSeriesChipHTML(D[pool[0]])), '4. a pool card chip reads Factions');
  ok((src.match(/cardSeriesChipHTML\(d\)/g) || []).length >= 2, '4. the chip is in both card details');
  // Pack 5 cards under Pack 5 (PACKS4-A fixed the clamp; pinned here too)
  const sec = G.packSectionOf ? G.packSectionOf({tier: 5}, 'x') : null;
  ok(!sec || /pk-5$/.test(sec.key), '4. a Pack 5 card sits in section pk-5: ' + (sec && sec.key)); }

// ---- 5. the texts
{ const keys = ['ui.packs4c-factions', 'ui.packs4c-series', 'ui.packs4c-series-0', 'ui.packs4c-series-n', 'ui.packs4c-all-series', 'ui.packs4c-series-tip', 'ui.packs4c-chip-tip'];
  const en = keys.map(k=> TX(k)); ok(en.every((t, i)=> t && t !== keys[i]), '5. the 7 English texts exist');
  ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'].forEach(l=>{ const p = JSON.parse(fs.readFileSync(path.join(ROOT, 'lang', l + '.json'), 'utf8'));
    ok(en.every(t=> p[t]), '5. ' + l + ' has all 7 rows'); }); }

console.log(fail ? '✗ packs4c: ' + fail + ' of ' + checks + ' checks failed' : '✓ packs4c: ' + checks + ' checks passed');
process.exit(fail ? 1 : 0);
