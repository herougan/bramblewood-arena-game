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
const lead = [];
Object.entries(plan.decksSet || {}).forEach(([k, v])=>{ const n = node(k), d = v.deck || v; edits.push({key: k, deck: d}); if(v.deck) lead.push([k, v]); console.log(k, 'set', JSON.stringify(v)); });
const n = B.writeNodeEdits(edits, !DRY);
// decksSet.<key>: {deck, leaders, showcase}: the new maps' fights also get their leader and showcase from the map's own list
if(!DRY && lead.length){ const APP = path.join(__dirname, '..', '..', 'arena_app.js'); let s = fs.readFileSync(APP, 'utf8');
  lead.forEach(([k, v])=>{ const re = new RegExp(`(\\{ ?key:\\s*['"]${k.replace(/-/g, '\\-')}['"],[^\\n]*)`), m = s.match(re); if(!m) throw new Error('no line ' + k); let line = m[1];
    if(v.leaders) line = line.replace(/leaders:\[[^\]]*\]/, 'leaders:' + JSON.stringify(v.leaders));
    if(v.showcase) line = line.replace(/showcase:"[^"]*"/, 'showcase:' + JSON.stringify(v.showcase));
    if(v.note) line = line.replace(/\/\* 2026-12-12 \(MAPS2[^*]*\*\//, '/* ' + v.note + ' */');
    s = s.replace(m[1], line); });
  fs.writeFileSync(APP, s); console.log(lead.length + ' leaders / showcases written'); }
console.log((DRY ? 'dry: ' : '') + n + ' decks written');
