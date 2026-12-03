// 2026-12-03 FIXC1 (item 12): a basic-pack card's source.tier is its map's pack (tests/rw5 1: 0-6 / 7-13 / 14-20 / later = 4), stale since MAPORDER1-B / CARDMAP1
// moved the first maps. Data only: the game deals a basic pack from the card's first map list. Maps 28+ stay at 4 (BASIC_PACK_TIERS is 1-4; n221's tier 5 / 6 is not live).
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), F = path.join(ROOT, 'canonical', 'cards.json');
const G = require('./lib_bramble.js').G, cards = JSON.parse(fs.readFileSync(F, 'utf8')), mapById = {}; G.CONQUEST_MAPS.forEach(m=> mapById[m.id] = m);
const unlock = id=>{ const m = mapById[id]; if(!m) return null; if(!m.sub) return G.mapNumberOf(id); const a = m.entry && m.entry.afterMapCleared; return Math.max(G.mapNumberOf(id) || 0, a ? unlock(a) || 0 : 0); };
const tierOf = n=> n <= 6 ? 1 : n <= 13 ? 2 : n <= 20 ? 3 : 4;
let n = 0;
cards.forEach(c=>{ const s = c.source; if(!s || s.kind !== 'pack' || !s.map || c.pool || c.token || c.test || c.unattainable || c.awaitingSource || c.easterEgg) return;
  const t = +s.tier; if(!(t >= 1 && t <= 6)) return; const u = unlock(s.map); if(u == null) return; const want = tierOf(u); if(want !== t){ s.tier = want; n++; } });
cards.find(c=> c.id === 'petrified-tree').source.tier = 4; // n221's own lines want Pack 4 for it (tier 5 is not live)
fs.writeFileSync(F, JSON.stringify(cards, null, 2).replace(/[\u007f-￿]/g, ch=> '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n');
console.log('tiers fixed:', n);
