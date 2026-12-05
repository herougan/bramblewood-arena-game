// 2026-12-05 (BIOME2-B): the Reef Skirmishers (4-1) and the Quill of the Peaks' 21-1 lost their exclusive (it moved to the river maps): a card of
// each map's own list takes the first-clear spot (RW3 5: every main map has a skirmish-exclusive card), the free gold fallback goes.
'use strict';
const fs = require('fs');
const CARDS = 'canonical/cards.json', STAMP = '2026-12-05 (BIOME2-B)';
const cards = JSON.parse(fs.readFileSync(CARDS, 'utf8'));
const set = (id, map, node, from) => { const c = cards.find(x => x.id === id); c.source = { kind: 'map', id: map, node };
  c.creatorNote = (c.creatorNote ? c.creatorNote + ' ' : '') + `${STAMP}: first-clear reward of ${map}:${node} (${from} moved to the river maps; each main map keeps a skirmish-exclusive card). Was ${JSON.stringify(c.sourceWas || 'pack')}.`.replace(/ Was "pack"\./, ''); };
set('conch-crawler', 'm2', '4-1', 'the Muskrat Lodgekeeper');
set('archerfish', 'm21', '21-1', 'the Pearl Mussel Anchorer');
fs.writeFileSync(CARDS, JSON.stringify(cards, null, 2).replace(/[\u007f-￿]/g, ch => '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n');
let app = fs.readFileSync('arena_app.js', 'utf8');
for (const k of ['m2:4-1', 'm21:21-1']) app = app.replace(new RegExp(`  '${k}': \\{kind:'free', id:'gold'\\}, //[^\\n]*\\n`), '');
fs.writeFileSync('arena_app.js', app);
