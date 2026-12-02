#!/usr/bin/env node
// 2026-12-02 (REWFIX1): selkie loses its leftover pack source; glowworm-cluster (Ecclesia) waits, off Map 34;
// caldera-wyrm leaves the Volcano Lair (SUBMAP_KEEP keeps fire-drake-hatchling) for the Rimefire Caldera 22-7;
// octopus-tactician moves to Smugglers' Grotto's last node (mg-c2). Map 34's special slot: cave-flitter (map-pools.json, by sed).
const fs = require('fs'), path = require('path'), F = path.join(__dirname, '..', 'canonical', 'cards.json');
const cards = JSON.parse(fs.readFileSync(F, 'utf8')), by = id => cards.find(c => c.id === id);
const note = (c, t) => c.creatorNote = (c.creatorNote ? c.creatorNote + ' ' : '') + '2026-12-02 (REWFIX1): ' + t;
let c = by('selkie-wavebinder'); delete c.source; note(c, 'dropped the leftover pack source (unattainable, awaiting a source).');
c = by('glowworm-cluster'); delete c.source; c.awaitingSource = true; note(c, 'Ecclesia line (from Map 77, no magic on Maps 0-40): off Map 34 and its 8-A-4 reward, awaiting a source; cave-flitter takes the Map 34 slot.');
c = by('caldera-wyrm'); c.source = {kind: 'map', id: 'm22', node: '22-7'}; note(c, 'one unique reward per side map (SUBMAP_KEEP keeps fire-drake-hatchling on 20-B-4): moved to the Rimefire Caldera 22-7.');
c = by('octopus-tactician'); c.source = {kind: 'map', id: 'mg', node: 'mg-c2'}; note(c, "Smugglers' Grotto's unique card onto its last node (was 2-B-4).");
fs.writeFileSync(F, JSON.stringify(cards, null, 2).replace(/[\u007f-￿]/g, ch => '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n');
