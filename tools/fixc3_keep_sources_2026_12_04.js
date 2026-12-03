// 2026-12-04 FIXC3 (n221, bal7 K14): four cards the Map 22 / Map 11 / Map 34 skirmishes field at 4 or 2 copies keep their stored source.map (re-pointing them to their
// first list made those decks break the K14 map-unique rule); fixc3_source_maps_2026_12_04.js re-pointed the rest. Run after it.
const fs = require('fs'), path = require('path'), F = path.join(__dirname, '..', 'canonical', 'cards.json'), cards = JSON.parse(fs.readFileSync(F, 'utf8'));
const MAP = {'spitfire-sawfly-grubs': ['m22', 4], 'basalt-boar': ['m11', 5], 'cave-flitter': ['mn', 5], 'cinder-hornet': ['m3', 4]}; // cinder-hornet: its first list, Map 29 (K14's side decks carry it x2)
Object.entries(MAP).forEach(([id, [m, tier]])=>{ cards.find(x=> x.id === id).source = {kind: 'pack', tier, map: m}; });
fs.writeFileSync(F, JSON.stringify(cards, null, 2).replace(/[\u007f-\uffff]/g, ch=> '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n');
