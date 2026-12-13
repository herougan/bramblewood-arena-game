#!/usr/bin/env node
// 2026-12-13 (package SUBFAC1; owner 17:55 "Thoughts only. Can create skeleton but don't dedicate yet"): one card per subfaction (not obtainable:
// awaitingSource + unattainable, on no list), fitted to the budget at its first map (the map is passed to the budget, not stored), and the
// `subfaction` field on the 8 existing cards the design names. Safe to run twice (skips what exists).   node tools/subfac1_2026_12_13.js [apply]
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..'), FILE = path.join(ROOT, 'canonical', 'cards.json');
const SC = require('./skill_costs.js'), T = SC.make(JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'skill-costs.json'), 'utf8')));
const cards = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const NOTE = '2026-12-13 (SUBFAC1, owner 17:55: skeleton, not dedicated): one card for its subfaction, on no map, pack, reward or skirmish; budget-fit at Map ';
const NEW = [
  {id: 'raccoon-burglar', name: 'Raccoon Burglar', icon: '🦝', subfaction: 'thieves-guild', map: 15, rarity: 'uncommon', cost: 1, wait: 1, animal: 'raccoon', species: ['Procyonid'], archetypes: ['Raccoon'], effects: {pickpocket: true}, shape: [1, 3],
    flavor: 'The Guild never takes the whole purse. Only the part you will not miss until supper.'},
  {id: 'firehawk', name: 'Firehawk', icon: '🔥', subfaction: 'kindlers', map: 17, rarity: 'uncommon', cost: 1, wait: 1, animal: 'hawk', species: ['Bird'], archetypes: ['Eagle', 'Volcanic'], effects: {flying: true, arrow: {v: 1, type: 'fire', form: 'bolt'}}, shape: [1, 3],
    flavor: 'It carries a coal in its talons and drops it wherever the grass looks dry.'},
  {id: 'owl-scholar', name: 'Owl Scholar', icon: '🦉', subfaction: 'lantern-athenaeum', map: 20, rarity: 'rare', cost: 1, wait: 1, animal: 'owl', species: ['Bird'], archetypes: ['Owl'], effects: {illuminate: true}, shape: [1, 3],
    flavor: 'The Athenaeum keeps one lamp lit for every question nobody has answered yet.'},
  {id: 'tithe-taker', name: 'Tithe-Taker', icon: '😈', subfaction: 'hollow-tithe', map: 30, rarity: 'rare', cost: 1, wait: 1, animal: 'tasmanian devil', species: ['Marsupial'], archetypes: ['Devil'], effects: {bleed: 1}, shape: [1, 3],
    flavor: 'It never asks twice. It writes your name in the ledger and comes back at dusk.'},
  {id: 'barking-gecko-elder', name: 'Barking Gecko Elder', icon: '🦎', subfaction: 'dune-chorus', map: 19, rarity: 'uncommon', cost: 1, wait: 1, animal: 'gecko', species: ['Reptile'], archetypes: ['Desert', 'Reptile'], effects: {dry: true}, shape: [1, 3],
    flavor: 'When it barks at dusk, the whole dune answers, and the caravans know to stop.'},
];
const JOIN = {'hollow-tithe': ['dread-bell', 'hollow-oath-keeper', 'bone-diviner', 'tithe-collector', 'puppeteer-imp'], 'dune-chorus': ['chuckwalla-waterbearer', 'collared-lizard-firekeeper', 'horned-lizard']};
const ids = new Set(cards.map(c=> c.id)); let nid = Math.max(...cards.map(c=> c.numericId)) + 1; const nums = new Set(cards.map(c=> c.numericId));
function fit(c){ let best = null; const lv = SC.levelOf(c);
  for(let k = 0.3; k <= 6; k += 0.05){ const A = Math.max(1, Math.round(c.shape[0] * k)), H = Math.max(1, Math.round(c.shape[1] * k));
    const d = Object.assign({}, c, {attack: A, health: H, obtainMap: c.map}), b1 = T.budget(d, {level: 1}), bs = lv === 1 ? b1 : T.budget(d, {level: lv});
    if(b1.ok && bs.ok && b1.x1 / b1.N <= 1){ const u = b1.x1 / b1.N; if(!best || u > best.u + 1e-9 || (Math.abs(u - best.u) < 1e-9 && A + H > best.A + best.H)) best = {A, H, u}; } }
  return best; }
const out = [];
for(const n of NEW){
  if(ids.has(n.id)){ console.log('exists', n.id); continue; }
  const f = fit(n); if(!f) throw new Error('no fit ' + n.id);
  while(nums.has(nid)) nid++; nums.add(nid);
  const h = crypto.createHash('sha1').update('subfac1:' + n.id).digest('hex');
  const c = {id: n.id, name: n.name, icon: n.icon, cost: n.cost, wait: n.wait, attack: f.A, health: f.H, rarity: n.rarity, locked: true, species: n.species, animal: n.animal, archetypes: n.archetypes, effects: n.effects, dmgType: n.id === 'firehawk' ? 'heat' : 'physical', flavor: n.flavor, subfaction: n.subfaction,
    numericId: nid, uuid: `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`, creatorNote: NOTE + n.map + ` (cap-1 use ${(f.u * 100).toFixed(0)}% of N).`, unattainable: true, awaitingSource: true};
  out.push(c); console.log(n.id, `${f.A}/${f.H}`, (f.u * 100).toFixed(0) + '%', 'numericId', nid);
}
if(process.argv.includes('apply')){
  const by = Object.fromEntries(cards.map(c=> [c.id, c]));
  Object.entries(JOIN).forEach(([s, l])=> l.forEach(id=>{ if(!by[id]) throw new Error('missing ' + id); by[id].subfaction = s; }));
  cards.push(...out);
  fs.writeFileSync(FILE, JSON.stringify(cards, null, 2).replace(/[\u007f-￿]/g, ch=> '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n'); console.log('applied');
}
