// 2026-12-06 (BIOME2-C): four of the design's optional cards (section 3b) are needed after all: the Redwood Deep (10) lost four cards and the Quiet Summit (27)
// three to the moves, and the SKIR1 pool of their fights is too thin for a legal deck (4 cards, 15 copies of 19). Roosevelt Elk and Banana Slug join 10,
// Snowcock and Himalayan Jumping Spider join 27 (the design assigns exactly these cards to those maps).
'use strict';
const fs = require('fs'), crypto = require('crypto'), STAMP = '2026-12-06 (BIOME2-C)';
const J = f => JSON.parse(fs.readFileSync(f, 'utf8')), idsJ = a => '[' + a.map(x => JSON.stringify(x)).join(', ') + ']';
const cards = J('canonical/cards.json'), pools = J('canonical/map-pools.json'), picks = J('canonical/map-picks.json'); let nid = Math.max(...cards.map(c => c.numericId || 0));
const N = [
  { id: 'roosevelt-elk', name: 'Roosevelt Elk', icon: '🦌', cost: 2, wait: 1, attack: 4, health: 12, rarity: 'uncommon', species: ['Cervid'], animal: 'roosevelt elk', archetypes: ['Deer', 'Forest'], effects: { bulldoze: 1, overwhelm: true },
    lb: { '3': { health: 1 }, '5': { health: 1 }, '7': { health: 1, skills: { bulldoze: 2 } }, '10': { attack: 1, health: 1 } }, map: 'mr', tier: 2, real: 'Cervus canadensis roosevelti', flavor: 'The biggest elk alive, bugling under the redwoods until the fog answers.' },
  { id: 'banana-slug', name: 'Banana Slug', icon: '🐌', cost: 0, wait: 1, attack: 2, health: 7, rarity: 'common', species: ['Mollusc'], animal: 'banana slug', archetypes: ['Forest', 'Snail'], effects: { slow: true, carrion: 1 }, ls: { '2': { regen: 1 } },
    lb: { '3': { health: 1 }, '5': { health: 1 }, '7': { health: 1, skills: { carrion: 2 } }, '10': { attack: 1, health: 1 } }, map: 'mr', tier: 2, real: 'Ariolimax', flavor: 'The yellow cleaner of the redwood floor: it eats what fell and is eaten by nothing that has tasted it.' },
  { id: 'snowcock', name: 'Snowcock', icon: '🐦', cost: 1, wait: 1, attack: 3, health: 8, rarity: 'common', species: ['Bird'], animal: 'himalayan snowcock', archetypes: ['Bird', 'Mountain'], effects: { mountainClimber: true }, ls: { '2': { evasive: true } },
    lb: { '3': { health: 1 }, '5': { health: 1 }, '7': { health: 1 }, '10': { attack: 1, health: 1 } }, map: 'm21', tier: 4, real: 'Tetraogallus himalayensis', flavor: 'It runs uphill, because it can glide back down.' },
  { id: 'himalayan-jumping-spider', name: 'Himalayan Jumping Spider', icon: '🕷️', cost: 0, wait: 1, attack: 3, health: 7, rarity: 'common', species: ['Arachnid'], animal: 'jumping spider', archetypes: ['Arachnid', 'Mountain'], effects: { pounce: 1, mountainClimber: true },
    lb: { '3': { health: 1 }, '5': { health: 1 }, '7': { health: 1, skills: { pounce: 2 } }, '10': { attack: 1, health: 1 } }, map: 'm21', tier: 4, real: 'Euophrys omnisuperstes', flavor: 'It lives higher than any other animal, on the insects the wind carries up.' },
];
N.forEach(o => { const c = { id: o.id, name: o.name, icon: o.icon, cost: o.cost, wait: o.wait, attack: o.attack, health: o.health, rarity: o.rarity, species: o.species, animal: o.animal, archetypes: o.archetypes, effects: o.effects, flavor: o.flavor,
  dmgType: 'physical', resist: [], tags: [], locked: true, test: false, numericId: ++nid, uuid: crypto.randomUUID(), levelSkills: o.ls || null, levelBonus: o.lb, source: { kind: 'pack', tier: o.tier, map: o.map },
  creatorNote: `${STAMP}: new card (BIOME2-C section 3b, an optional card of the design, needed to keep ${o.map}'s fights legal after the moves): *${o.real}*.` };
  cards.push(c); pools.maps[o.map].cards.push(o.id); if (picks.maps[o.map] && picks.maps[o.map].yes) picks.maps[o.map].yes.push(o.id); });
pools._changes.push(`${STAMP}: roosevelt-elk and banana-slug join mr, snowcock and himalayan-jumping-spider join m21 (new cards; the lists were thin after the moves).`);
const L = ['{', ' "_about": ' + JSON.stringify(pools._about) + ',', ' "_changes": [', pools._changes.map(c => '  ' + JSON.stringify(c)).join(',\n'), ' ],', ' "maps": {'], P = pools.maps, ks = Object.keys(P);
ks.forEach((k, i) => { const m = P[k], subs = Object.keys(m.submaps || {}); L.push('  ' + JSON.stringify(k) + ': {', '   "cards": ' + idsJ(m.cards) + ',');
  if (!subs.length) L.push('   "submaps": {},'); else { L.push('   "submaps": {'); subs.forEach((x, j) => L.push('    ' + JSON.stringify(x) + ': ' + idsJ(m.submaps[x]) + (j < subs.length - 1 ? ',' : ''))); L.push('   },'); }
  L.push('   "special": ' + idsJ(m.special || []), '  }' + (i < ks.length - 1 ? ',' : '')); });
L.push(' }', '}'); fs.writeFileSync('canonical/map-pools.json', L.join('\n') + '\n');
{ const L2 = ['{', ' "_about": ' + JSON.stringify(picks._about) + ',', ' "maps": {'], k2 = Object.keys(picks.maps);
  k2.forEach((k, i) => L2.push('  ' + JSON.stringify(k) + ': {"yes": ' + idsJ(picks.maps[k].yes || []) + ', "no": ' + idsJ(picks.maps[k].no || []) + '}' + (i < k2.length - 1 ? ',' : ''))); L2.push(' }', '}'); fs.writeFileSync('canonical/map-picks.json', L2.join('\n') + '\n'); }
fs.writeFileSync('canonical/cards.json', JSON.stringify(cards, null, 2).replace(/[\u007f-￿]/g, ch => '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n');
console.log('added', N.map(o => o.id).join(' '));
