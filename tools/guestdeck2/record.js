#!/usr/bin/env node
// 2026-12-24 (package GUESTDECK2): gauntlet.yml / gh_refdecks rows (one {map, built} a line) -> a reference-deck record {road: {map: built}} for
// tools/road50/bake_ref_decks.js and skirmish_pass decks --seed-rec; with more inputs (rows or records) each map keeps the deck that scored best
// on its own fights (the decks search's score: 12 games a fight on seeds 4100, so two builds of one map compare on the same games).
//   node tools/guestdeck2/record.js <out.json> <rows.jsonl | record.json> ...
'use strict';
const fs = require('fs'), [out, ...ins] = process.argv.slice(2), road = {}, from = {};
for (const f of ins) { const t = fs.readFileSync(f, 'utf8').trim(), items = t.startsWith('{"map"') ? t.split('\n').map(l => JSON.parse(l)).map(r => [r.map, r.built]) : Object.entries(JSON.parse(t).road || {});
  for (const [m, b] of items) { if (!road[m] || b.score > road[m].score) { road[m] = b; from[m] = f; } } }
const size = b => b.cards.reduce((t, c) => t + c.n, 0);
Object.keys(road).sort((a, b) => a - b).forEach(m => console.log(`Map ${m}: ${road[m].score}% (${size(road[m])} cards) from ${from[m].split('/').pop()}`));
fs.writeFileSync(out, JSON.stringify({ note: 'GUESTDECK2 reference decks (tools/guestdeck2/record.js): ' + ins.map(f => f.split('/').pop()).join(' + '), road }, null, 1) + '\n');
