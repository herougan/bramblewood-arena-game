'use strict';
// 2026-12-13 (package SKMAP2-CARDS; tools/skmap1/autotune_2026_12_12.js with the SKMAP2 stamp): the next step for cards the card power test (tools/card_balance.js) puts outside their rarity band, kept
// inside the budget band (tools/budget3 reading at the start level, Levels 1 and 3: the tests' band). A weak card gains the most it can
// (Attack +1 counted as 3 Health), a strong one loses toward the budget floor; a card with no room left steps one rarity (weak: down, strong:
// up, the road's rarity ladder allowing) and is re-fit to the budget's middle. Writes a stats file for tools/skmap2/stats_2026_12_13.py and a
// rarity plan for tools/skmap2/apply_2026_12_13.py.  node tools/skmap2/autotune_2026_12_13.js <cardpow.json> <out-prefix> [--only a,b]
const fs = require('fs'), L = require('../budget3/lib_2026_12_03.js');
const ctx = L.load(), cards = L.J('canonical/cards.json'), by = Object.fromEntries(cards.map(c=> [c.id, c]));
const pow = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), OUT = process.argv[3];
const only = process.argv.includes('--only') ? new Set(process.argv[process.argv.indexOf('--only') + 1].split(',')) : null;
const RANKS = ['common', 'uncommon', 'rare', 'veryrare', 'superrare'];
const okAt = c=>{ const d = ctx.LB.CARD_DEFS_BASELINE[c.id] || c, from = ctx.G.cardBaseLevel(d); const lv = from === 0 ? ['start', 1, 3] : [1, 3];
  const rows = lv.map(x=> L.at(ctx, c, x, from)); return {ok: rows.every(r=> r.ok && r.band), u: Math.max(...rows.map(r=> r.u1))}; };
const stats = {}, rar = {};
pow.rows.filter(r=> r.verdict === 'strong' || r.verdict === 'weak').filter(r=> !only || only.has(r.id)).forEach(r=>{
  const c = by[r.id]; if(!c) return; const dir = r.verdict === 'weak' ? 1 : -1, [lo, hi] = r.band, gap = dir > 0 ? lo + 4 - r.winRate : r.winRate - (hi - 4);
  const want = Math.max(1, Math.round(gap / 4)); // about 4 points of win rate per Health point, 3 Health per Attack (a rough slope)
  let best = null;
  for(let da = -2; da <= 2; da++) for(let dh = -8; dh <= 8; dh++){ if(Math.sign(3 * da + dh) !== dir && (da || dh)) continue; const a = c.attack + da, h = c.health + dh; if(h < 1 || (c.attack >= 1 && a < 1) || (c.attack === 0 && a !== 0)) continue; if(dir < 0 && h < Math.max(3, Math.min(c.health, 2 * a))) continue; // no glass cannons: Health at least 3 and twice Attack (owner ATKHP1's 1 : 2.5-4 shape, loosely)
    const t = Object.assign({}, c, {attack: a, health: h}), k = okAt(t); if(!k.ok) continue; const step = Math.abs(3 * da + dh), sc = -Math.abs(step - want) - 0.1 * Math.abs(da);
    if(!best || sc > best.sc) best = {a, h, sc, step}; }
  if(best && best.step > 0){ stats[r.id] = [best.a, best.h]; console.log(r.id.padEnd(24), r.verdict, r.winRate, `${c.attack}/${c.health} -> ${best.a}/${best.h}`); return; }
  const i = RANKS.indexOf(c.rarity), j = i + (dir > 0 ? -1 : 1), map = ctx.G.cardObtainMap(ctx.LB.CARD_DEFS_BASELINE[c.id] || c);
  // a strong card steps up only Common -> Uncommon (the decks' copy caps 5 -> 4 hold; Rare 3 and Very Rare 2 would break decks built on it)
  if(i < 0 || j < 0 || j >= RANKS.length || (dir < 0 && (i > 0 || ctx.G.rarityIntroMap(RANKS[j]) > Math.max(map, 0)))){ console.log(r.id.padEnd(24), r.verdict, r.winRate, 'no room, no rank step: conflict'); return; }
  rar[r.id] = {rarity: RANKS[j], why: `card power ${r.winRate} (${c.rarity} band ${lo}-${hi}) with no room inside the budget band: re-ranked ${RANKS[j]}`};
  console.log(r.id.padEnd(24), r.verdict, r.winRate, `${c.rarity} -> ${RANKS[j]}`); });
fs.writeFileSync(OUT + '-stats.json', JSON.stringify({why: 'into its rarity band (card power) inside the budget band', stats}, null, 1));
fs.writeFileSync(OUT + '-rank.json', JSON.stringify({_about: 'SKMAP2-CARDS re-ranks (tools/skmap2/autotune_2026_12_13.js)', cards: rar}, null, 1));
console.log(Object.keys(stats).length, 'stat steps,', Object.keys(rar).length, 're-ranks');
