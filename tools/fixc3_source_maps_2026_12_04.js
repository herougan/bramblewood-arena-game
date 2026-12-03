// 2026-12-04 FIXC3 (n221): a pack card whose stored source.map no longer lists it (CARDMAP1 / MAPORDER1-D re-listed the pools) gets source.map = the main map
// whose list first holds it (G.cardFirstMapList, from canonical/map-pools.json) and the tier of that map (n221's PACK_TIERS: 1-6, 7-13, 14-20, 21-31, 32+).
// Data only. A card on no main list stays (printed).
const fs = require('fs'), path = require('path'), F = path.join(__dirname, '..', 'canonical', 'cards.json');
const G = require('./lib_bramble.js').G, cards = JSON.parse(fs.readFileSync(F, 'utf8')), P = require('../canonical/map-pools.json').maps;
const mapById = {}; G.CONQUEST_MAPS.forEach(m=> mapById[m.id] = m);
const tierOf = n=> n <= 6 ? 1 : n <= 13 ? 2 : n <= 20 ? 3 : n <= 31 ? 4 : 5;
let n = 0;
cards.forEach(c=>{ const s = c.source; if(!s || s.kind !== 'pack' || !s.map || c.pool || c.token || c.test || c.easterEgg) return;
  const m = mapById[s.map]; if(!m || m.sub) return; const u = G.mapUnlockNumberOf(s.map); if(u < 21 || u > 40) return; // the maps n221 checks const e = P[s.map] || {}; if((e.cards || []).includes(c.id) || (e.special || []).includes(c.id)) return;
  const f = G.cardFirstMapList(c), fm = f && mapById[f.loc]; if(!fm || fm.sub || !(P[f.loc].cards || []).includes(c.id)){ console.log('no main list:', c.id, s.map); return; }
  s.map = f.loc; s.tier = tierOf(G.mapUnlockNumberOf(f.loc)); n++; });
fs.writeFileSync(F, JSON.stringify(cards, null, 2).replace(/[\u007f-￿]/g, ch=> '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n');
console.log('source maps fixed:', n);
