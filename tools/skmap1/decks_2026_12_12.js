'use strict';
// 2026-12-12 (package SKMAP1-CARDS, owner 12-12 01:56: "assign to skirmishes"): a band plan's deck swaps into arena_app.js.
//   plan.decks.<node key>: {<old card>: <new card>, ...}   every copy of old becomes new (counts add up when new is in the deck already)
//   plan.decksSet.<node key>: {<card>: n, ...}             the whole deck (the six new maps' fights)
// Leaders, Shield and Health are not touched. node tools/skmap1/decks_2026_12_12.js <plan.json> [--dry]
const fs = require('fs'), path = require('path');
const B = require('../lib_bramble.js');
const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), DRY = process.argv.includes('--dry');
const node = k=>{ for(const m of B.MAPS){ const n = (m.nodes || []).find(x=> x.key === k); if(n) return n; } throw new Error('no node ' + k); };
const edits = [];
Object.entries(plan.decks || {}).forEach(([k, sw])=>{ const n = node(k), d = Object.assign({}, n.deck);
  Object.entries(sw).forEach(([a, b])=>{ if(!d[a]) throw new Error(k + ': no ' + a + ' in the deck'); d[b] = (d[b] || 0) + d[a]; delete d[a]; });
  edits.push({key: k, deck: d}); console.log(k, JSON.stringify(n.deck), '->', JSON.stringify(d)); });
Object.entries(plan.decksSet || {}).forEach(([k, d])=>{ const n = node(k); edits.push({key: k, deck: d}); console.log(k, 'set', JSON.stringify(d)); });
const n = B.writeNodeEdits(edits, !DRY);
console.log((DRY ? 'dry: ' : '') + n + ' decks written');
