#!/usr/bin/env node
// 2026-12-06 (package FOLD9b, owner 11:30 on FOLD9-1: "b. Save that all my redesigns are gameplay-first, you may rebalance based on your card
// testing. Skill budget is only a guide, not a real gate."): the 9 cards whose live card_overrides rows FOLD9 kept live take the owner's skills
// as he saved them (docs/balance/server-overrides/card-overrides-dump-2026-12-06.json, his 11-23 / 11-24 rows) on today's card (names, stats and
// levels from the file), with the numbers re-fitted from card tests against the peers of their map band.
//   node tools/fold9b_2026_12_06.js [--dry]
// Writes canonical/cards.json (these 9 cards only: attack, health, effects, levelBonus, levelSkills, and a dated creatorNote line); a card that
// already carries the FOLD9b line is rewritten to the same values (idempotent). Format: Python's json.dumps(indent 2, ASCII), as the other tools.
// Tests (tools/card_balance.js --only, Level 1, 200 games a variant, --basic-only): v2 = the default test (day every game), peers = the median
// of the same rarity within 3 maps of the card's obtain map in docs/balance/card-balance.json (the 12-06 full run, 100 games a card); v3 = --v3
// (day / night cycle, fields, Lumber in the filler), peers = 12 cards of the same rarity and map band (9 cost-3 cards for the Blowfly Maggots)
// spread over the v2 range, run with them in this session. Mountain Hare (Map 32) is outside v3's Maps 0-20 scope; Blowfly Maggots (3 Lumber)
// is unplayable in v2 (played 2 of 100 games in the full run), so each has one test.
'use strict';
require('./lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), CARDS = path.join(ROOT, 'canonical', 'cards.json'), DRY = process.argv.includes('--dry');
const asciiJson = o=> JSON.stringify(o, null, 2).replace(/[\u0080-￿]/g, c=> '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')) + '\n';
const TAG = '2026-12-06 (FOLD9b, FOLD9-1 b, owner 11:30: his redesigns are gameplay-first, the budget a guide)';

// his: what he saved (the dump); kept: what this line keeps of it; set: the card's fields after the re-fit; test: the numbers behind it
const FIX = {
  'camouflage-frog': {his: '3/5 Tide, Poison 2 (11-24)', kept: 'Tide and Poison 2 as printed (Evasive and the On Kill buff gone)',
    set: {attack: 3, health: 8, effects: {tide: true, poison: 2}, levelBonus: {3: {health: 1}, 5: {health: 1}, 7: {health: 1, skills: {tide: 2, poison: 3}}, 9: {health: 1}}, levelSkills: null},
    test: 'today\'s 3/8 kept: v2 46.5 (peers 46), v3 41.5 (peers 41.4)'},
  'dormouse': {his: '2/5 Foraging 1, Nocturnal 1 (+2 Health at night) (11-23)', kept: 'Foraging 1 and Nocturnal 1 with +2 Health at night; Foraging 2 at Level 7 (his Level 8)',
    set: {attack: 1, health: 5, effects: {foraging: 1, nocturnal: {v: 1, hp: 2}}, levelBonus: {7: {skills: {foraging: 2}}, 10: {attack: 1}}, levelSkills: null},
    test: '2/5 -> 1/5 (2/7 at night): v2 62 -> 32 (peers 50.5; v2 is day only, so Nocturnal never fires), v3 67 -> 44.5 (peers 38.8)'},
  'mountain-hare': {his: '2/4 Quick, Evasive (11-24)', kept: 'Quick and Evasive (Frostbite gone)',
    set: {attack: 2, health: 8, effects: {quick: true, evasive: true}, levelBonus: {4: {health: 1}, 6: {attack: 1}, 8: {health: 1}}, levelSkills: null},
    test: '3/8 -> 2/8: v2 100 -> 97.5 (Map 32 peers 95; Maps 21-40 sit over the RARPOW1 slope, RARPOW1-2)'},
  'lamprey': {his: '2/5 Sap (11-23)', kept: 'Sap (Parasite gone)',
    set: {attack: 2, health: 8, effects: {sap: true}, levelBonus: {3: {health: 1}, 7: {health: 2}, 10: {attack: 1}}, levelSkills: null},
    test: '3/8 -> 2/8: v2 60.5 -> 41.7 (peers 56.5), v3 67.8 -> 37.8 (peers 50.5), under its peers for the road: without Parasite it holds a lane, and 6-5 Venomlord\'s Coil (4 copies) reads 62 at 2/9, 67 at 2/8 (79 before FOLD9b; 2/6 69 but 33.3 / 32.3 on the card test); 2/9 tests 48.7 / 52, 3/7 52.8 / 57'},
  'grass-viper': {his: '2/6 Ambush 2, Strangle 2; Level 7 Ambush 3 (11-23)', kept: 'Ambush 2 and his Level 7 Ambush 3; Strangle 1, 2 at Level 7',
    set: {attack: 1, health: 4, effects: {ambush: 2, strangle: 1}, levelBonus: {4: {health: 1}, 6: {attack: 1}, 7: {skills: {ambush: 3, strangle: 2}}, 8: {health: 1}}, levelSkills: null},
    test: '2/6 Ambush 2 Strangle 2 -> 1/4 Ambush 2 Strangle 1: v2 99 -> 55.5 (peers 53), v3 94 -> 46 (peers 52.3); tried 2/4 (2, 2) 90.5 / 82, 2/5 (1, 1) 95.5 / 84.5, 1/6 (2, 1) 85.5 / 75.8, 1/5 (1, 1) 74.5 / 58.5'},
  'cypress-root-lurker': {his: '2/10 Guardian, Strangle 4 (11-24)', kept: 'Guardian, and his Strangle 4 from Level 7 (3 before)',
    set: {attack: 3, health: 11, effects: {guardian: true, strangle: 3}, levelBonus: {4: {health: 1}, 7: {health: 1, skills: {strangle: 4}}, 10: {health: 1}}, levelSkills: null},
    test: 'today\'s 3/11 with Strangle 4 -> 3: v2 39 -> 36.5 (peers 50.5), v3 43.5 -> 37.5 (peers 38.8); for the road: 5-3 Cypress Roots 54 -> 60, 6-4 Root Snare 68 -> 76, 5-7 Old Snapjaw 28 -> 31 (66 / 84 / 33 before FOLD9b); 2/11 Strangle 4 tests 35 / 34 but puts 5-7 at 19, his 2/10 29 / 29; Levels 1-4 over its band (owner card)'},
  'rot-swollen-carcass': {his: '2/10 Spawner (Maggot Swarmling); Level 3 On Death spawn 3 (11-24)', kept: 'Spawner and his Level 3 On Death spawn 3, at his 2/10',
    set: {attack: 2, health: 10, effects: {spawner: 'maggot-swarmling'}, levelSkills: {3: {onDeathSpawn: {count: 3, defId: 'maggot-swarmling'}}}, levelBonus: {2: {health: 1}, 10: {attack: 1}}},
    test: '5/15 -> 2/10: v3 44.2 -> 26.8 (played 71 of 200; cost-3 peers 29.9); v2 cannot play it (3 Lumber). Road: no Maggots number brings back 6-8 The Alligator King or 6-3 Toad Chorus (any Maggots without Parasite holds a lane: 3-8% / 60-66 even at 1/1 or On Death spawn 2), so they wait for a swap pass'},
  'water-shrew': {his: '1/6 Nocturnal 2; Level 2 Pounce 1, Level 3 Poison 1 (11-23)', kept: 'Nocturnal (1, 2 at Level 10) and his Level 2 Pounce 1 / Level 3 Poison 1',
    set: {attack: 1, health: 5, effects: {nocturnal: 1}, levelSkills: {2: {pounce: 1}, 3: {poison: 1}}, levelBonus: {7: {health: 1}, 10: {skills: {nocturnal: 2}}}},
    test: '1/5: Level 1 v2 16.5 / v3 20.5, its Level 3 form (Pounce 1, Poison 1) 60 / 60.5 (peers 50.5 / 38.8); 2/5 reads 43 / 45 at Level 1 but 87 / 83.5 at Level 3, so the line is set for Levels 3-10; Level 3-4 over its band (owner card)'},
  'booming-bittern': {his: '2/10 Scare 1, Enfeeble 1, Nocturnal 2; Level 7 Scare 2 (11-23)', kept: 'Intimidate 2 (DAUNT2 11-24 turned his Scare 1 into Intimidate 2, Level 7: 3), Enfeeble 1, Nocturnal 2',
    set: {attack: 2, health: 6, effects: {intimidate: 2, enfeeble: 1, nocturnal: 2}, levelBonus: {4: {health: 2}, 7: {health: 1, skills: {intimidate: 3}}, 10: {attack: 1}}, levelSkills: null},
    test: '3/9 -> 2/6: v2 87.5 -> 39.5 (peers 49), v3 90.5 -> 46.5 (peers 46.9); tried 2/7 61 / 69.5, 2/7 Nocturnal 1 61 / 63.5, 2/8 Intimidate 1 31 / 38.5'},
};

const cards = JSON.parse(fs.readFileSync(CARDS, 'utf8'));
const SC = require(path.join(ROOT, 'tools', 'skill_costs.js')), T = SC.make(JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'skill-costs.json'), 'utf8')));
const use = (c, L)=>{ const b = T.budgetAt(c, L, 1); return Math.round(b.x1 / b.N * 100) + '%'; };
const statsAt = (c, L)=>{ let a = c.attack, h = c.health; Object.keys(c.levelBonus || {}).forEach(k=>{ if(+k <= L){ a += c.levelBonus[k].attack || 0; h += c.levelBonus[k].health || 0; } }); return a + '/' + h; };
const out = [];
Object.entries(FIX).forEach(([id, f])=>{
  const c = cards.find(x=> x.id === id); if(!c) throw new Error('no card ' + id);
  Object.entries(f.set).forEach(([k, v])=>{ if(v === null) delete c[k]; else c[k] = JSON.parse(JSON.stringify(v)); });
  const line = `${TAG}: his ${f.his}; kept ${f.kept}; numbers from card tests (tools/card_balance.js, Level 1, 200 games): ${f.test}. Level 1 ${statsAt(c, 1)}, Level 10 ${statsAt(c, 10)}; budget use L1 ${use(c, 1)} L3 ${use(c, 3)} L10 ${use(c, 10)}.`;
  const note = (c.creatorNote || '').replace(/ ?2026-12-06 \(FOLD9b,[^]*$/, ''); c.creatorNote = (note ? note + ' ' : '') + line;
  out.push(id + ': ' + line.slice(TAG.length + 2));
});
out.forEach(s=> console.log(s));
if(!DRY){ fs.writeFileSync(CARDS, asciiJson(cards)); console.log('-> canonical/cards.json (' + Object.keys(FIX).length + ' cards)'); }
