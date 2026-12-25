#!/usr/bin/env node
// 2026-12-03 (package ROAD50 phase 2b): bakes Map reference deck records (tools/skirmish_pass.js decks --out, e.g. tools/road50/ref_decks.sh decks)
// into the game: arena_app.js WINRATE_REF_DECKS.road[map] and docs/balance/skirmish-pass-decks.json (the report the winrate-panel test compares).
//   node tools/road50/bake_ref_decks.js docs/balance/road50/ref-decks-<stamp>.json [more records ...]
// Rebuild index.html afterwards. Only the maps in the records change.
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..'), APP = path.join(ROOT, 'arena_app.js'), REP = path.join(ROOT, 'docs', 'balance', 'skirmish-pass-decks.json');
const G = require('../lib_bramble.js').G, road = JSON.parse(JSON.stringify(G.WINRATE_REF_DECKS.road));
const rep = JSON.parse(fs.readFileSync(REP, 'utf8')); rep.road = rep.road || {};
const files = process.argv.slice(2); if(!files.length){ console.log('usage: node tools/road50/bake_ref_decks.js <record.json> ...'); process.exit(2); }
// 2026-12-24 (GUESTDECK2): a record's Map 0 deck is the Map 0 reference (WINRATE_REF_DECKS.starter: referenceDeckFor deals it on Map 0)
let starter = G.WINRATE_REF_DECKS.starter;
for(const f of files){ const rec = JSON.parse(fs.readFileSync(path.resolve(ROOT, f), 'utf8'));
  for(const [no, built] of Object.entries(rec.road || {})){ const deck = Object.fromEntries(built.cards.map(c=> [c.id, c.n])); if(+no === 0) starter = deck; else road[no] = deck; rep.road[no] = Object.assign({}, built, {from: path.relative(ROOT, path.resolve(ROOT, f))}); console.log('Map', no, JSON.stringify(deck)); } }
const app = fs.readFileSync(APP, 'utf8'), line = 'const WINRATE_REF_DECKS = ' + JSON.stringify({starter, road}) + ';';
if(!/^const WINRATE_REF_DECKS = .*;$/m.test(app)) throw new Error('arena_app.js: no WINRATE_REF_DECKS line');
fs.writeFileSync(APP, app.replace(/^const WINRATE_REF_DECKS = .*;$/m, ()=> line));
fs.writeFileSync(REP, JSON.stringify(rep, null, 1) + '\n');
console.log('baked', Object.keys(road).length, 'road decks into arena_app.js and', path.relative(ROOT, REP));
