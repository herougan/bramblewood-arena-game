#!/usr/bin/env node
// 2026-12-24 (package MAPRM2-CARDS, follow-up of MAPRM2 / MAPRM2-ROAD, decision MAPRM2-ROAD-3's next lever): the data half.
//   1. Snow Petrel and Frostbitten Wolverine get back with numbers the power MAPRM2 took with Frostbite (priced 0.3 points by the budget,
//      worth 3-21 points on the Maps 43-A / 45 fights that field the petrel, about 65 on 37-7 with the Frost Hare).
//   2. Stronger cards from earlier maps join the SPECIAL lists (CPU decks only: no pack, Yes pick or first-map change) of Maps 37, 41, 43
//      (its Ice Floes too) and 45, each one that fits the map's description and carries no skill new there.
//   node docs/balance/maprm2cards/apply.js [--dry]   (run once on the branch head; the deck half is skirmish_pass apply)
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..', '..'), at = f => path.join(ROOT, f), J = f => JSON.parse(fs.readFileSync(at(f), 'utf8'));
const DRY = process.argv.includes('--dry');
const ascii = o => JSON.stringify(o, null, 2).replace(/[\u0080-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')) + '\n';
const STAMP = '2026-12-24 (MAPRM2-CARDS, decision MAPRM2-CARDS-1)';
const bolt = v => ({ v, type: 'ice', form: 'bolt' });

// ---- 1. the two cards (Level 1 stats stay where Map 22 plays them, Lv 4-5; the power comes back where the road measured the loss)
const CARDS = {
  'ice-petrel': { why: 'Frostbite\'s worth back as numbers where the road measured its loss (enemy Lv 6-7 on Maps 43-A / 45; Map 22 plays it at Lv 4-5, where Frostbite moved nothing): Ice Bolt 3 and +2 Health at Level 6, +1 Attack at Level 7, Ice Bolt 4 and +2 Health at Level 10 (Levels 1-5 unchanged)',
    set: { levelBonus: { 3: { attack: 1 }, 6: { health: 2, skills: { arrow: bolt(3) } }, 7: { attack: 1 }, 10: { health: 2, skills: { arrow: bolt(4) } } } } },
  // stats only, inside N (review 12-24): Brittle on hit (Map 37 row) moved 37-6 by 16 points in trial but is not used, since the wolverine is a
  // Map 24 card (24-4's first clear), so Fragile would reach players 13 maps before its Map 37 premiere; the owner's Frost-Bite skill
  // (12-24 11:51: physical attacks become ice type) comes in a later engine package. Trial A (+2 Health at every level, over N at Levels 3-10)
  // moved 37-6 by 2 points (runs 51494988263 / 51494991792). This table: the most Level 6 room inside N (Map 37's enemy level), the Level 7
  // Attack step moved to Level 10 to make it.
  'frostbitten-wolverine': { why: 'Frostbite\'s worth back as numbers inside N where Map 37 plays it (Lv 6): 2/10 -> 2/11; Level 3 +1 Attack, 5 +1 Health, 6 +2 Health, 7 +1 Health, 10 +1 Attack (Level 6 3/12 -> 3/14, Level 10 4/14 -> 4/15; the Level 7 Attack step moves to Level 10). Brittle on hit was tried and left out: the wolverine is a Map 24 card, 13 maps before Brittle\'s premiere',
    set: { health: 11, effects: { twinStrike: true }, levelBonus: { 3: { attack: 1 }, 5: { health: 1 }, 6: { health: 2 }, 7: { health: 1 }, 10: { attack: 1 } } } },
};

// ---- 2. special lists (id -> why it fits)
const SPECIAL = {
  mfj: { 'orca-vanguard': 'orcas hunt the fjords', 'humpback-elder': 'humpbacks feed in the fjords (a third whale)' },
  m23: { 'marching-elephant': 'the hired army "has elephants" (a Goldfeather card by source; 41-5 already fields it)', 'trebuchet-crew': 'a siege engine', 'badger-sapper': 'a sapper under the walls (Siege)', 'armored-mastiff': 'a war dog of the camp', 'cataphract-destrier': 'the army\'s heavy horse' },
  m6: { 'orca-vanguard': 'orcas hunt seals off the floes, in formation', 'humpback-elder': 'humpbacks feed in the leads' },
  m22: { 'alpine-avalanche': 'a bear of the snowfields', 'magma-titan': 'a beast of the hot ground', 'eyrie-warden': 'the eagle over the springs' },
};

const cards = J('canonical/cards.json'), by = Object.fromEntries(cards.map(c => [c.id, c]));
for (const [id, x] of Object.entries(CARDS)) {
  const c = by[id]; if (!c) throw new Error('no card ' + id);
  const was = `${c.attack}/${c.health} ${JSON.stringify(c.effects)} levelBonus ${JSON.stringify(c.levelBonus || {})}`;
  Object.assign(c, JSON.parse(JSON.stringify(x.set)));
  const now = `${c.attack}/${c.health} ${JSON.stringify(c.effects)} levelBonus ${JSON.stringify(c.levelBonus || {})}`;
  if (was === now) { console.log(id, 'already applied'); continue; }
  c.creatorNote = (c.creatorNote || '') + ` ${STAMP}: ${x.why} (was ${was}).`;
  console.log(id + ':', was, '->', now);
}
const P = J('canonical/map-pools.json'), pools = P.maps;
for (const [map, add] of Object.entries(SPECIAL)) {
  const e = pools[map]; if (!e) throw new Error('no map ' + map); e.special = e.special || [];
  for (const [id, why] of Object.entries(add)) { if (!by[id]) throw new Error('no card ' + id); if (e.special.includes(id)) continue;
    e.special.push(id); (P._changes = P._changes || []).push(`${STAMP} add ${id} to ${map} special: ${why}`); console.log(map, '+', id); }
}
if (!DRY) { fs.writeFileSync(at('canonical/cards.json'), ascii(cards)); fs.writeFileSync(at('canonical/map-pools.json'), JSON.stringify(P, null, 1)); console.log('written'); }
