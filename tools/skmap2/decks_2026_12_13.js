'use strict';
// 2026-12-13 (package SKMAP2-CARDS): tools/skmap1/decks_2026_12_12.js for the owner's 12-13 table; a plan's deck swaps / whole decks into arena_app.js.
//   plan.decks.<node key>: {<old card>: <new card>, ...}   every copy of old becomes new (counts add up when new is in the deck already)
//   plan.decksSet.<node key>: {deck, leaders, showcase, name, icon, note}   the whole deck (the twelve new maps' fights); name / icon rename the fight
//   plan.rename.<node key>: {name, icon, showcase, leaders}                the fight line only
// Shield and Health are not touched. Node keys repeat across maps (e.g. "61-1"), so a key may be written "<mapId>:<key>".
//   node tools/skmap2/decks_2026_12_13.js <plan.json> [--dry]
const fs = require('fs'), path = require('path');
const B = require('../lib_bramble.js');
const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), DRY = process.argv.includes('--dry');
const find = k => { const [mid, key] = k.includes(':') ? k.split(':') : [null, k]; const hits = [];
  B.MAPS.forEach(m => { if (mid && m.id !== mid) return; (m.nodes || []).forEach(x => { if (x.key === key) hits.push({m, n: x}); }); });
  if (hits.length !== 1) throw new Error(k + ': ' + hits.length + ' nodes'); return hits[0]; };
const edits = [];
Object.entries(plan.decks || {}).forEach(([k, sw]) => { const {n} = find(k), d = Object.assign({}, n.deck);
  Object.entries(sw).forEach(([a, b]) => { if (!d[a]) throw new Error(k + ': no ' + a + ' in the deck'); d[b] = (d[b] || 0) + d[a]; delete d[a]; });
  edits.push({key: n.key, deck: d}); console.log(k, JSON.stringify(n.deck), '->', JSON.stringify(d)); });
const lines = [];
Object.entries(plan.decksSet || {}).forEach(([k, v]) => { const {m, n} = find(k); edits.push({key: n.key, deck: v.deck}); lines.push([m.id, n.key, v]); console.log(k, 'set', JSON.stringify(v)); });
// plan.rename.<node key>: {name, icon, showcase, leaders}   the fight line only (no deck change)
Object.entries(plan.rename || {}).forEach(([k, v]) => { const {m, n} = find(k); lines.push([m.id, n.key, v]); console.log(k, 'rename', JSON.stringify(v)); });
// writeNodeEdits matches by key: refuse a key that repeats among the edited maps' nodes
const n = B.writeNodeEdits(edits, !DRY);
if (!DRY && lines.length) { const APP = path.join(__dirname, '..', '..', 'arena_app.js'); let s = fs.readFileSync(APP, 'utf8');
  lines.forEach(([mid, k, v]) => { const at = s.indexOf(`{ id:"${mid}",`); if (at < 0) throw new Error('no map ' + mid);
    const re = new RegExp(`(\\{ ?key:\\s*['"]${k.replace(/-/g, '\\-')}['"],[^\\n]*)`, 'g'); re.lastIndex = at; const m = re.exec(s); if (!m) throw new Error('no line ' + k);
    let line = m[1];
    if (v.leaders) line = line.replace(/leaders:\[[^\]]*\]/, 'leaders:' + JSON.stringify(v.leaders));
    if (v.showcase) line = line.replace(/showcase:"[^"]*"/, 'showcase:' + JSON.stringify(v.showcase));
    if (v.name) line = line.replace(/name:"[^"]*"/, 'name:' + JSON.stringify(v.name));
    if (v.icon) line = line.replace(/icon:"[^"]*"/, 'icon:' + JSON.stringify(v.icon));
    if (v.note) line = line.replace(/\/\* 2026-12-1[23] \((MAPS[23])[^*]*\*\//, '/* ' + v.note + ' */');
    s = s.slice(0, m.index) + line + s.slice(m.index + m[1].length); });
  fs.writeFileSync(APP, s); console.log(lines.length + ' fight lines written (leaders / showcase / name)'); }
console.log((DRY ? 'dry: ' : '') + n + ' decks written');
