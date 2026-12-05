// 2026-12-06 (BIOME2-C): the Orca Vanguard move to the Ice Floes is held back. The Deep Dark (a side map; 3 own cards left after the cave cards joined Caves &
// Alcoves) cannot field its 16-card decks (10-B-1, 10-B-4) without the Orca as its own card: its unique pool is 9 copies and 6 carried copies are the most
// SKIR1 allows. The Orca stays on the Deep Dark's list only, as before; it moves once the Deep Dark has more cave cards of its own (owner call).
'use strict';
const fs = require('fs'), STAMP = '2026-12-06 (BIOME2-C)';
const t = fs.readFileSync('canonical/map-pools.json', 'utf8').split('\n');
const i = t.findIndex(l => l.startsWith('    "mif": [')); if (i < 0) throw new Error('mif line');
t[i] = t[i].replace(', "orca-vanguard"', '');
const j = t.findIndex(l => l.startsWith('    "mjd": [')); if (!t[j].includes('orca-vanguard')) t[j] = t[j].replace(/\]/, ', "orca-vanguard"]');
fs.writeFileSync('canonical/map-pools.json', t.join('\n'));
const cards = JSON.parse(fs.readFileSync('canonical/cards.json', 'utf8')), c = cards.find(x => x.id === 'orca-vanguard');
c.source = { kind: 'pack', tier: 3, map: 'm7' };
c.creatorNote = c.creatorNote.replace(/ 2026-12-06 \(BIOME2-C\): moved:[^]*$/, '') + ` ${STAMP}: the move to the Ice Floes (22) is held back: the Deep Dark's decks (10-B-1, 10-B-4) need it as their own card; it stays on the Deep Dark.`;
fs.writeFileSync('canonical/cards.json', JSON.stringify(cards, null, 2).replace(/[\u007f-￿]/g, ch => '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n');
