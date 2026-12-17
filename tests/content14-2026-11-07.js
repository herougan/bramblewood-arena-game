#!/usr/bin/env node
// 2026-11-07 (package CONTENT14, owner 07:40: "we have to make 2 new leader cards, one each for the factions. With natural leader. I'd imagine
// it takes up the first rare slot."; decision LEAD-NAT-1): the two natural leaders exist (Rare, Natural Leader, faction pool, in budget at
// Level 1, names and flavour in 12 packs, art prompts), and each is its side's first Rare step on the faction track (Map 14; FACTION2 2026-12-01
// retired the pattern's leader slot and its hold).
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const rd = rel=> fs.readFileSync(path.join(ROOT, rel), 'utf8');
let fail = 0, checks = 0; const ok = (c, m)=>{ checks++; if(!c){ fail++; console.log('  ✗', m); } };
const app = rd('arena_app.js');
const B = require(path.join(ROOT, 'tools', 'lib_bramble.js'));
const cards = JSON.parse(rd('canonical/cards.json')), byId = {}; cards.forEach(c=> byId[c.id] = c);
const SC = require(path.join(ROOT, 'tools', 'skill_costs.js'));
const T = SC.make(JSON.parse(rd('canonical/skill-costs.json')));
const LEAD = {otters: 'legate-of-rivergate', hummingbirds: 'gold-throat-elder'};

// ---- 1. the cards
Object.entries(LEAD).forEach(([side, id])=>{
  const c = byId[id];
  ok(!!c, `1. ${id} exists`); if(!c) return;
  ok(c.rarity === 'rare', `1. ${id} is Rare`);
  ok(c.effects && c.effects.leader === true, `1. ${id} has Natural Leader`);
  const skills = Object.keys(c.effects).filter(k=> k !== 'leader' && k !== 'flying');
  ok(skills.length >= 1 && skills.length <= 2, `1. ${id}: Natural Leader + one or two skills (${skills.join(', ')})`);
  ok(c.source && c.source.kind === 'pack' && c.source.tier === 11 && (c.source.side || '') === (side === 'hummingbirds' ? 'tribes' : ''), `1. ${id} is in the faction pool, ${side} side`);
  ok(!c.awaitingSource && !c.unattainable && !c.token && !c.test, `1. ${id} is in play`);
  ok(c.animal === (side === 'otters' ? 'otter' : 'hummingbird') && (c.archetypes || []).includes(side === 'otters' ? 'Otter' : 'Hummingbird'), `1. ${id}: animal and faction tag`);
  ok(c.flavor && c.name && c.species && c.species.length, `1. ${id}: name, species, flavour`);
  const b = T.budget(c, {}); const use = b && b.N > 0 ? b.x1 / b.N : 0;
  ok(b && b.ok && !b.wellUnder, `1. ${id} inside the budget band at Level 1 (${Math.round(100 * use)}% of N ${b && b.N})`);
  ok(!c.art || ((a)=>/^art\/cards\/[\w-]+\.png$/.test(a||'')&&require('fs').existsSync(require('path').join(__dirname,'..',a)))(c.art), `1. ${id}: no art yet, or its drawn art`); // 2026-11-18 (TESTFIX): the art was drawn since
  ok(new RegExp('### ' + c.name + '\\n> ').test(rd('docs/art-style-prompts.md')), `1. ${id}: an art prompt`);
});
const nids = cards.map(c=> c.numericId).filter(n=> n != null); ok(new Set(nids).size === nids.length, '1. numericIds are unique');
const prompts = rd('docs/art-style-prompts.md'), p14 = prompts.slice(prompts.indexOf('package CONTENT14'));
ok(!/no clothes|spiked|studded|monitor|sperm|corpse|sword|spear|blade|dagger|weapon|lance|\baxe\b|\bbow\b/i.test(p14) && /background/.test(p14), '1. the prompts name a background and avoid the forbidden words');
['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'].forEach(code=>{
  const cn = JSON.parse(rd(`lang/cards/${code}.json`)), ui = JSON.parse(rd(`lang/ui/${code}.json`));
  Object.values(LEAD).forEach(id=>{ const c = byId[id]; if(!c) return; ok(!!cn[c.name] && !!ui[c.flavor], `1. ${id}: name and flavour in ${code}`); });
});

// ---- 2. the first Rare step (2026-12-01, FACTION2-2 a: the standard pattern and its leader slot are retired; each leader is its side's first Rare step
// on the predictable track, Map 14, which is also the map it enters the pool, so nothing can hand it out earlier and no hold is needed)
const TR = B.G.FACTION2_TRACK;
Object.entries(LEAD).forEach(([side, id])=>{ const l = TR[side], i = l.findIndex(([, x])=> byId[x] && byId[x].rarity === 'rare');
  ok(i >= 0 && l[i][1] === id && l[i][0] === 14, `2. ${id} is the ${side} track's first Rare step, on Map 14`);
  ok(B.G.faction2MapOf(id) === 14 && B.G.cardObtainMap(byId[id]) === 14, `2. ${id} enters the faction pool on Map 14 (its budget map too)`); });
ok(!/function factionLeaderHeld\(|const FACTION_LEADERS = /.test(app), '2. the pattern\'s leader slot and its hold are retired (FACTION2)');

// ---- 3. docs
const dec = JSON.parse(rd('docs/decisions.json')).items;
ok(['CONTENT14-1', 'CONTENT14-2'].every(id=> { const x = dec.find(d=> d.id === id); return x && x.body.split(/\s+/).length < 100; }), '3. CONTENT14-1/2 in decisions.json, under 100 words');
ok((dec.find(d=> d.id === 'LEAD-NAT-1') || {}).built === true, '3. LEAD-NAT-1 marked built');
ok(/^## 2026-11-07 Package CONTENT14/m.test(rd('docs/CHANGELOG.md')), '3. CHANGELOG entry');

console.log(`content14-2026-11-07: ${checks - fail}/${checks} checks passed`);
process.exit(fail ? 1 : 0);
