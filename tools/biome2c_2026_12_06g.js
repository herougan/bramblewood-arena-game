// 2026-12-06 (BIOME2-C): the Glowworm Cluster stays unplaced. It carries the Grace mechanic (an archetype card), and tests/content10 holds Maps 20+ lists free of
// archetype cards, so the design's Map 33 placement does not stand (owner call: place it anyway, or drop the Grace line).
'use strict';
require('./lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), STAMP = '2026-12-06 (BIOME2-C)';
let t = fs.readFileSync('canonical/map-pools.json', 'utf8'); const n = t.split('"glowworm-cluster", ').length - 1 + t.split(', "glowworm-cluster"').length - 1;
t = t.replace(', "glowworm-cluster"', ''); fs.writeFileSync('canonical/map-pools.json', t);
let p = JSON.parse(fs.readFileSync('canonical/map-picks.json', 'utf8')); // picks follow the lists
if (p.maps.m4 && p.maps.m4.yes) p.maps.m4.yes = p.maps.m4.yes.filter(x => x !== 'glowworm-cluster');
const idsJ = a => '[' + a.map(x => JSON.stringify(x)).join(', ') + ']', L2 = ['{', ' "_about": ' + JSON.stringify(p._about) + ',', ' "maps": {'], k2 = Object.keys(p.maps);
k2.forEach((k, i) => L2.push('  ' + JSON.stringify(k) + ': {"yes": ' + idsJ(p.maps[k].yes || []) + ', "no": ' + idsJ(p.maps[k].no || []) + '}' + (i < k2.length - 1 ? ',' : ''))); L2.push(' }', '}'); fs.writeFileSync('canonical/map-picks.json', L2.join('\n') + '\n');
const cards = JSON.parse(fs.readFileSync('canonical/cards.json', 'utf8')), c = cards.find(x => x.id === 'glowworm-cluster');
c.unattainable = true; delete c.source; c.creatorNote = c.creatorNote.replace(/ 2026-12-06 \(BIOME2-C\): placed on Caves & Alcoves \(33\)\.?/, '') + ` ${STAMP}: stays unplaced: the Grace mechanic makes it an archetype card, kept off Maps 20+ lists (tests/content10).`;
fs.writeFileSync('canonical/cards.json', JSON.stringify(cards, null, 2).replace(/[\u007f-￿]/g, ch => '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n');
const o = JSON.parse(fs.readFileSync('docs/balance/biome2c/list-ops-2026-12-06.json', 'utf8')); o.ops = o.ops.filter(x => x.id !== 'glowworm-cluster'); fs.writeFileSync('docs/balance/biome2c/list-ops-2026-12-06.json', JSON.stringify(o, null, 1));
console.log('removed from lists:', n);
