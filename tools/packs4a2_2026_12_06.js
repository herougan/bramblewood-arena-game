#!/usr/bin/env node
// 2026-12-06 (PACKS4-A2, docs/design/packs4-2026-12-06.md section 2): the 8 Hamper cards take the doc's new rarity and a Level 1 fit at Map 41 (their budget map).
// Levels 2-9 are then filled by tools/budget3/fit_2026_12_03.js --fill (LVLFILL1). Usage: node tools/packs4a2_2026_12_06.js
const fs = require('fs'), p = require('path').join(__dirname, '..', 'canonical', 'cards.json');
const raw = fs.readFileSync(p, 'utf8'), cards = JSON.parse(raw), by = Object.fromEntries(cards.map(c=> [c.id, c]));
const T = {
  'lyrebird-mimic': ['superrare', 4, 11, {confuse: {chance: 50, duration: 2}}, 'Uncommon -> Super Rare (the Hamper chase card)'],
  'migration-leader': ['veryrare', 3, 10, {flying: true, inspiring: 1}, 'Common -> Very Rare; Inspiring added (leads the flock)'],
  'elder-tortoise': ['rare', 5, 15, null, 'Common -> Rare'],
  'shepherds-bark': ['rare', 4, 14, null, 'Common -> Rare'],
  'weaver-bird': ['uncommon', 3, 10, null, 'Common -> Uncommon'],
  'pack-rat-looter': ['uncommon', 3, 11, null, 'Common -> Uncommon'],
  'chipmunk-stockpiler': ['uncommon', 3, 9, null, 'Common -> Uncommon'],
  'osprey-plunger': ['uncommon', 3, 11, null, 'Uncommon -> Uncommon']};
Object.entries(T).forEach(([id, [r, a, h, e, why]])=>{ const c = by[id], old = `${c.rarity} ${c.attack}/${c.health}`;
  c.rarity = r; c.attack = a; c.health = h; if(e) c.effects = e; delete c.levelBonus; delete c.levelSkills;
  c.creatorNote = (c.creatorNote ? c.creatorNote + ' ' : '') + `2026-12-06 (PACKS4-A2, packs4 doc section 2): ${why}; Hamper pool 98, re-fit at Map 41 (budget map): was ${old}, now Level 1 ${a}/${h} (1 : ${(h / a).toFixed(1)}); Levels 2-10 filled (LVLFILL1).`; });
fs.writeFileSync(p, JSON.stringify(cards, null, 2).replace(/[\u007f-\uffff]/g, ch=> '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n');
