// 2026-12-18 FIXB-DATA (TESTDEBT4-B16): re-derive every basic pack card's source.map / source.tier after MAPS3 renumbered the maps.
// source.map stays when that map's list still holds the card, else it is the main map whose list first holds it (cardFirstMapList);
// source.tier is the game's pack of that map (PACK_SCHEDULE via packTierOfMapNumber). Data only; cards on no list keep their source.
const fs = require('fs'), path = require('path'), F = path.join(__dirname, '..', 'canonical', 'cards.json');
const G = require('./lib_bramble.js').G, cards = JSON.parse(fs.readFileSync(F, 'utf8')), P = require('../canonical/map-pools.json').maps;
const mapById = {}; G.CONQUEST_MAPS.forEach(m=> mapById[m.id] = m);
const unlock = id=>{ const m = mapById[id]; if(!m) return null; if(!m.sub) return G.mapNumberOf(id); const a = m.entry && m.entry.afterMapCleared; return Math.max(G.mapNumberOf(id) || 0, a ? unlock(a) || 0 : 0); };
const MOVE = new Set(['marmot-stonecutter', 'carrion-crow']); // the cards en8 / n221 name: their list moved since MAPS3; the rest keep their source.map (THEME2's place)
let nm = 0, nt = 0;
cards.forEach(c=>{ const s = c.source; if(!s || s.kind !== 'pack' || !s.map || c.pool || c.token || c.test || c.awaitingSource || c.easterEgg) return;
  const e = P[s.map] || {}; let m = s.map;
  if(MOVE.has(c.id) && (!mapById[m] || !((e.cards || []).includes(c.id) || (e.special || []).includes(c.id)))){ const f = G.cardFirstMapList(c), fm = f && mapById[f.loc];
    if(!fm || fm.sub || !(P[f.loc].cards || []).includes(c.id)){ console.log('no main list:', c.id, s.map); return; } m = f.loc; }
  const u = unlock(m), want = G.packTierOfMapNumber(u); if(!want) return;
  if(m !== s.map){ s.map = m; nm++; } if(+s.tier !== want){ s.tier = want; nt++; } });
fs.writeFileSync(F, JSON.stringify(cards, null, 2).replace(/[\u007f-￿]/g, ch=> '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n');
console.log('maps fixed:', nm, 'tiers fixed:', nt);
