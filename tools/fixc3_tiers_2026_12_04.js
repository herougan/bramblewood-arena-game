// 2026-12-04 FIXC3 (n221): Map 32+ pack cards store source.tier 5, as PACKS3b made them Pack 5 (n221's PACK_TIERS: Pack 4 Maps 21-31, Pack 5 from Map 32).
// Data only (the game reads basicPackTierOf). Unattainable cards too (n221 checks them); Maps 21+ only.
const fs = require('fs'), path = require('path'), F = path.join(__dirname, '..', 'canonical', 'cards.json');
const G = require('./lib_bramble.js').G, cards = JSON.parse(fs.readFileSync(F, 'utf8')), mapById = {}; G.CONQUEST_MAPS.forEach(m=> mapById[m.id] = m);
let n = 0;
cards.forEach(c=>{ const s = c.source; if(!s || s.kind !== 'pack' || !s.map || c.pool || c.token || c.test || c.awaitingSource || c.easterEgg) return;
  const m = mapById[s.map]; if(!m || m.sub) return; const no = G.mapUnlockNumberOf(s.map), want = no >= 32 ? 5 : no >= 21 ? 4 : null; if(want && +s.tier !== want){ s.tier = want; n++; } });
fs.writeFileSync(F, JSON.stringify(cards, null, 2).replace(/[\u007f-￿]/g, ch=> '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n');
console.log('tiers fixed:', n);
