'use strict';
// 2026-12-13 (package SKMAP2-CARDS): Maps 0-40 fight decks against the rules this package keeps: copies within the rarity cap, every deck card on
// the map's own list (main list + SPECIAL; reported, not enforced on the older maps), the road's rarity ladder (RARITY_INTRO), and the civilised count
// (faction folk: the Village archetype or a Factions-pack card) per list.   node tools/skmap2/check_2026_12_13.js [--from 21]
const B = require('../lib_bramble.js'), fs = require('fs');
const pools = JSON.parse(fs.readFileSync('canonical/map-pools.json', 'utf8')).maps, cards = JSON.parse(fs.readFileSync('canonical/cards.json', 'utf8')), by = Object.fromEntries(cards.map(c=> [c.id, c]));
const FROM = process.argv.includes('--from') ? +process.argv[process.argv.indexOf('--from') + 1] : 0;
const civ = c=> c && (((c.source || {}).tier == 11) || (c.archetypes || []).includes('Village'));
B.MAPS.forEach(m=>{ const n = B.G.mapNumberOf(m.id); if(n == null || n < FROM || n > 40) return; const p = pools[m.id] || {cards: []}, list = new Set((p.cards || []).concat(p.special || []));
  const out = [];
  (m.nodes || []).forEach(nd=> Object.entries(nd.deck || {}).forEach(([id, k])=>{ const c = by[id]; if(!c){ out.push(`${nd.key}: no card ${id}`); return; }
    const cap = B.G.maxCopiesForRarity(c.rarity); if(k > cap) out.push(`${nd.key}: ${id} x${k} > ${cap} (${c.rarity})`);
    if(!list.has(id)) out.push(`${nd.key}: ${id} not on the list`);
    const intro = B.G.RARITY_INTRO ? B.G.RARITY_INTRO[c.rarity] : null; if(intro != null && intro > n) out.push(`${nd.key}: ${id} ${c.rarity} before Map ${intro}`); }));
  const cv = (p.cards || []).filter(id=> civ(by[id]));
  console.log(`${String(n).padStart(2)} ${m.id.padEnd(4)} list ${String((p.cards || []).length).padStart(2)} civ ${cv.length}${cv.length ? ' (' + cv.join(' ') + ')' : ''}${out.length ? '\n   ' + out.join('\n   ') : ''}`); });
