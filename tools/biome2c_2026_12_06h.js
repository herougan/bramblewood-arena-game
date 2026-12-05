// 2026-12-06 (BIOME2-C): the Glowworm Cluster goes back to awaitingSource (its placement was held back, tools/biome2c_2026_12_06g.js).
'use strict';
const fs = require('fs'), cards = JSON.parse(fs.readFileSync('canonical/cards.json', 'utf8'));
cards.find(x => x.id === 'glowworm-cluster').awaitingSource = true;
fs.writeFileSync('canonical/cards.json', JSON.stringify(cards, null, 2).replace(/[\u007f-￿]/g, ch => '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n');
