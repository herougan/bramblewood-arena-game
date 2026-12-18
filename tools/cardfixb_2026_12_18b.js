#!/usr/bin/env node
// 2026-12-18 (package CARDFIXB, after the GitHub road measure of the first pass): three cards go back to the batch's version (git HEAD~2 at the
// time) and are changed another way: the Cave Pseudoscorpion keeps its 3/9 (Maps 8-9 and 36-40 decks are tuned around it: a road lift), the
// Cottonmouth Matriarch loses Poison 1 (not the Spawn poison that makes Gatorback's fights), the Arctic Fox Raider loses Pounce (not Evasive / Brittle).
const fs = require('fs'), cp = require('child_process'), path = require('path'), F = path.join(__dirname, '..', 'canonical', 'cards.json');
const cards = JSON.parse(fs.readFileSync(F, 'utf8')), old = JSON.parse(cp.execSync('git show ' + (process.argv[2] || 'HEAD~2') + ':canonical/cards.json', {cwd: path.join(__dirname, '..'), maxBuffer: 1e9}));
const by = Object.fromEntries(cards.map((c, i)=> [c.id, i])), ob = Object.fromEntries(old.map(c=> [c.id, c]));
['cave-pseudoscorpion', 'cottonmouth-matriarch', 'arctic-fox-raider'].forEach(id=> { cards[by[id]] = JSON.parse(JSON.stringify(ob[id])); });
const drop = {'cottonmouth-matriarch': 'poison', 'arctic-fox-raider': 'pounce'};
Object.entries(drop).forEach(([id, k])=> { const c = cards[by[id]]; delete c.effects[k];
  Object.values(c.levelBonus || {}).forEach(o=> { if(o.skills){ delete o.skills[k]; if(!Object.keys(o.skills).length) delete o.skills; } });
  Object.keys(c.levelBonus || {}).forEach(L=> { if(!Object.keys(c.levelBonus[L]).length) delete c.levelBonus[L]; });
  c.creatorNote = (c.creatorNote ? c.creatorNote + ' ' : '') + '2026-12-18 (CARDFIXB): third skill off (two-skill rule): ' + k + '.'; });
fs.writeFileSync(F, JSON.stringify(cards, null, 2).replace(/[\u007f-\uffff]/g, ch=> '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n');
