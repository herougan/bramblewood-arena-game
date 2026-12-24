#!/usr/bin/env node
// 2026-12-24 (package MAPRM2-CARDS, follow-up of MAPRM2 / MAPRM2-ROAD, decision MAPRM2-ROAD-3's next lever): the data half.
//   1. Snow Petrel and Frostbitten Wolverine get back with numbers the power MAPRM2 took with Frostbite (priced 0.3 points by the budget,
//      worth 3-21 points on the Maps 43-A / 45 fights that field the petrel, about 65 on 37-7 with the Frost Hare).
//   2. Stronger cards from earlier maps join the SPECIAL lists (CPU decks only: no pack, Yes pick or first-map change) of Maps 37, 41, 43
//      (its Ice Floes too) and 45, each one that fits the map's description and carries no skill new there.
//   node docs/balance/maprm2cards/apply.js [--dry] [--wolv=brittle|stats]   (run once on the branch head; the deck half is skirmish_pass apply)
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..', '..'), at = f => path.join(ROOT, f), J = f => JSON.parse(fs.readFileSync(at(f), 'utf8'));
const DRY = process.argv.includes('--dry'), WOLV = ((process.argv.find(a => a.startsWith('--wolv=')) || '').slice(7)) || 'brittle';
const ascii = o => JSON.stringify(o, null, 2).replace(/[\u0080-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')) + '\n';
const STAMP = '2026-12-24 (MAPRM2-CARDS, decision MAPRM2-CARDS-1)';
const bolt = v => ({ v, type: 'ice', form: 'bolt' });

// ---- 1. the two cards (Level 1 stats stay where Map 22 plays them, Lv 4-5; the power comes back where the road measured the loss)
const CARDS = {
  'ice-petrel': { why: 'Frostbite\'s worth back as numbers where the road measured its loss (enemy Lv 6-7 on Maps 43-A / 45; Map 22 plays it at Lv 4-5, where Frostbite moved nothing): Ice Bolt 3 and +2 Health at Level 6, +1 Attack at Level 7, Ice Bolt 4 and +2 Health at Level 10 (Levels 1-5 unchanged)',
    set: { levelBonus: { 3: { attack: 1 }, 6: { health: 2, skills: { arrow: bolt(3) } }, 7: { attack: 1 }, 10: { health: 2, skills: { arrow: bolt(4) } } } } },
  // trial A (+2 Health at every level, 97-104% of N) moved 37-6 by 2 points (35.3 -> 33, seed 7300); Brittle on hit 1 on the old table moved it
  // 16 (35.3 -> 19.3; 41 -> 24.5 on 9100), Frostbite's size: the skill comes back, the stats refit inside N (runs 51494988263 / 51494995800 / 51494999326)
  'frostbitten-wolverine': WOLV === 'stats'
    ? { why: 'Frostbite\'s worth back as numbers: +2 Health at every level (2/10 -> 2/12, Level 10 4/14 -> 4/16)', set: { health: 12 } }
    : { why: 'Frostbite\'s worth back as a Map 37 row skill: its bite leaves the target Fragile (Brittle on hit 1, the frost in Frostbitten), so the second strike of Twin Strike lands harder; Levels 2-10 refit inside N (3 +1 Health, 6 +1 Attack, 7 / 8 / 10 +1 Health: Level 10 4/14 -> 3/14). Trial A (+2 Health at every level) moved 37-6 by 2 points, Brittle on hit by 16 (seed 7300)',
      set: { health: 10, effects: { twinStrike: true, brittle: { v: 1, when: 'hit' } }, levelBonus: { 3: { health: 1 }, 6: { attack: 1 }, 7: { health: 1 }, 8: { health: 1 }, 10: { health: 1 } } } },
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
