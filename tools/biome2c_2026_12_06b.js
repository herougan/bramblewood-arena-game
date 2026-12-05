// 2026-12-06 (BIOME2-C): small data patches after the main run (tools/biome2c_2026_12_06.js).
'use strict';
const fs = require('fs'), STAMP = '2026-12-06 (BIOME2-C)';
const cards = JSON.parse(fs.readFileSync('canonical/cards.json', 'utf8')), by = Object.fromEntries(cards.map(c => [c.id, c]));
// Polypodium: Level 10 form 4/14 (86%) instead of 4/13 (83%): the new-card band is 85-100% at Level 10
by['polypodium-hydriforme'].levelBonus['9'] = { health: 2 };
fs.writeFileSync('canonical/cards.json', JSON.stringify(cards, null, 2).replace(/[\u007f-￿]/g, ch => '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n');
