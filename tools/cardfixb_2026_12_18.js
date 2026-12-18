#!/usr/bin/env node
// 2026-12-18 (package CARDFIXB, TESTDEBT4-B10 / B23): level tables whose skill number fell or stayed (strictly rising is the lvl10 rule), and the
// third skill off fifteen non-owner cards (HB2-1 two-skill rule, BAL34-2 a allows 2.5: a light skill stays beside two). Stats are re-fitted after
// by tools/budget3/fit_2026_12_03.js --ids ... --tag cardfixb (apply_2026_12_03.js). node tools/cardfixb_2026_12_18.js
const fs = require('fs'), path = require('path'), F = path.join(__dirname, '..', 'canonical', 'cards.json');
const cards = JSON.parse(fs.readFileSync(F, 'utf8')), by = Object.fromEntries(cards.map(c=> [c.id, c])), N = ' CARDFIXB (2026-12-18): ';
const note = (c, t)=> { c.creatorNote = (c.creatorNote ? c.creatorNote + ' ' : '') + '2026-12-18 (CARDFIXB): ' + t; };
// B23
{ const c = by['adder-ambusher']; c.attack = 2; c.health = 7; c.effects.poison = 2; c.levelBonus = {'4': {health: 1}, '7': {skills: {poison: 3, ambush: 2}}, '10': {attack: 1}};
  note(c, 'Poison 2 -> 3 at Level 7 (was 3 -> 2), 3/11 -> 2/7 (Level 1 was 131% of N), all levels inside both caps.'); }
{ const c = by['mole-cricket-megaphone']; c.levelBonus['8'].skills = {inspiring: 3}; note(c, 'Level 8 Inspiring 2 -> 3 (a skill number only rises).'); }
{ const c = by['common-eider']; c.levelBonus['7'] = {health: 1}; note(c, 'Level 7 step: Shield for 3 neighbours (a trigger number the table cannot grow) -> +1 Health.'); }
// B10: [id, key to drop]
const drop = {'great-horned-owl': 'nocturnal', 'eagle-diver': 'diurnal', 'golden-eagle-diver': 'diurnal', 'nightshade-moth': 'nocturnal', 'talon-archer': 'diurnal', 'ash-moth': 'nocturnal', 'static-bat': 'nocturnal',
  'tundra-musk-ox': 'thorns', 'arctic-fox-raider': 'evasive', 'oilbird': 'evasive', 'dromedary': 'triggers', 'fumarole-ibex': 'loyal', 'cottonmouth-matriarch': 'triggers', 'pale-oryx': 'desperado', 'giant-water-bug': ['tide', 'pounce']};
Object.entries(drop).forEach(([id, ks])=>{ const c = by[id]; [].concat(ks).forEach(k=>{ delete c.effects[k];
  Object.values(c.levelBonus || {}).forEach(o=> { if(o.skills){ delete o.skills[k]; if(!Object.keys(o.skills).length) delete o.skills; } });
  Object.keys(c.levelBonus || {}).forEach(L=> { if(!Object.keys(c.levelBonus[L]).length) delete c.levelBonus[L]; }); });
  note(c, 'third skill off (two-skill rule): ' + [].concat(ks).join(', ') + '.'); });
fs.writeFileSync(F, JSON.stringify(cards, null, 2).replace(/[\u007f-\uffff]/g, ch=> '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n');
