#!/usr/bin/env node
// 2026-11-04 (package FEEL1, owner 09:23: "We should define "feelings" in master hub. a new tab."): docs/feelings.md exists with its four
// parts and the owner's feelings, every card it names in bold is a real card in canonical/cards.json, the hub's 💭 Feelings tab is wired
// (button, panel, searchable sections, Home link, the Library links the doc to its tab), decision FEEL1-1 is in decisions.json and the
// CLAUDE.md source-of-truth table points at the doc. Static checks only: no hub build, no browser.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
let fail = 0, checks = 0; const ok = (c, m)=>{ checks++; if(!c){ fail++; console.log('  ✗', m); } };
const rd = (...p)=> fs.readFileSync(path.join(ROOT, ...p), 'utf8');

// The doc
const docPath = path.join(ROOT, 'docs', 'feelings.md');
ok(fs.existsSync(docPath), 'docs/feelings.md exists');
const doc = fs.existsSync(docPath) ? rd('docs', 'feelings.md') : '';
ok(/^# /.test(doc), 'feelings.md: starts with a title');
for(const h of ['## 1. The feelings', '## 2. The forecast principle', '## 3. The skirmish feelings recipe', '## 4. Gaps'])
  ok(doc.includes(h), `feelings.md: section "${h}"`);
for(const f of ['The juke', 'The reveal', 'The clutch save', 'The instant surprise', 'The forecast and the planned payoff', 'The comeback', 'The race', 'The swarm snowball', 'The turn of the clock'])
  ok(new RegExp('^### \\d+\\. ' + f, 'm').test(doc), `feelings.md: feeling "${f}"`);
const nFeel = (doc.match(/^### \d+\. /gm) || []).length;
ok(nFeel >= 8 && nFeel <= 10, `feelings.md: 8-10 feelings (has ${nFeel})`);
for(const r of ['F1', 'F2', 'F3', 'F4']) ok(new RegExp('^### ' + r + '\\. ', 'm').test(doc), `feelings.md: forecast rule ${r}`);
ok(/Hearthstone/.test(doc) && /Marvel Snap/.test(doc) && /Inscryption/.test(doc), 'feelings.md: compares with Hearthstone / Marvel Snap / Inscryption');
ok(/Siege Rhino/.test(doc), 'feelings.md: keeps the owner\'s Siege Rhino example');
const setups = (doc.split('### 3d.')[1] || '').split('## 4.')[0].match(/^\d+\. \*\*Map /gm) || [];
ok(setups.length >= 5 && setups.length <= 8, `feelings.md: 5-8 example set-ups (has ${setups.length})`);
const gaps = doc.match(/^\| \*\*G\d+\*\* \|/gm) || [];
ok(gaps.length >= 3, `feelings.md: gap table (has ${gaps.length})`);
ok(doc.includes('FEEL1-1'), 'feelings.md: names decision FEEL1-1');

// Every bolded card name the doc uses is a real card (names checked against cards.json; non-card bold phrases are skipped by a known list)
const C = JSON.parse(rd('canonical', 'cards.json')); const cards = Array.isArray(C) ? C : (C.cards || Object.values(C));
const names = new Set(cards.map(c=> c.name));
const mustBeCards = ['Siege Rhino', 'Cave Bear', 'Mouse Sapper', 'Polar Bear', 'Booming Bittern', 'Owl Nightwatch', 'Muskrat Lodgekeeper', 'Newt Doctor',
  'Phoenix Fledgling', 'Golden Eagle' /* 2026-11-18: renamed from Golden Eagle Diver on main */, 'Caiman Hatchling', 'Ibex Rockcaller', 'Eyrie Warden', 'Cave Warlord', 'Salamander Pyromancer', 'Starfall Owl',
  'Berserker Boar', 'Cinder Skeletons', 'Wolfsbane Alpha', 'Wolf Spider Mother', 'Ant Warrior', 'Woodcock Lookout', 'Dormouse', 'Ant Scout', 'Echo Screecher',
  'Gorge Wyrm', 'Fathom Leviathan', 'Elder Tortoise', 'Amber Cicada', 'Royal Guard', 'Beetle Battering-Ram', 'Sandfish', 'Raven Scout'];
// 2026-12-06 (TESTFIX32): NAME1 renamed these first-sighting cards (ids unchanged); feelings.md keeps the names it was written with, so they are checked by id
const NAME1_IDS = {'Siege Rhino': 'siege-rhino', 'Booming Bittern': 'booming-bittern', 'Newt Doctor': 'newt-doctor', 'Ibex Rockcaller': 'ibex-rockcaller', 'Wolf Spider Mother': 'wolf-spider-mother', 'Amber Cicada': 'amber-cicada'};
for(const n of mustBeCards){ const base = n.replace(/s$/, ''); ok(names.has(n) || names.has(base) || (NAME1_IDS[n] && cards.some(c=> c.id === NAME1_IDS[n])), `cards.json has "${n}"`); ok(doc.includes(n), `feelings.md names "${n}"`); }
const rhino = cards.find(c=> c.id === 'siege-rhino');
// 2026-11-18 (FEEL1 follow-up): the 11-17 redesign made it 5/15 Siege 3 + Sweep 1; the doc's quote must match the card
// 2026-12-12 (SKMAP1-CARDS): its Siege became Bulldoze (Savanna Reaches, Map 17); the quote names the skill the card holds
ok(rhino && doc.includes(`**Siege Rhino** (${rhino.attack}/${rhino.health}, Wait ${rhino.wait}, ` + ((rhino.effects || {}).siege ? `Siege ${rhino.effects.siege}` : `Bulldoze ${(rhino.effects || {}).bulldoze}`)), 'feelings.md quotes the Siege Rhino as the card stands');

// The hub tab
const hub = rd('tools', 'hub', 'build_hub.py');
// 2026-12-06 (HUBTESTS): the owner's hub condensation moved the 💭 Feelings tab into 📖 Docs (HUB5X: CANON_DOCS lists feelings.md, docs() renders it with anchored sections and
// search rows; the old tab id still opens Docs through the ALIAS in hub_app.js). Re-pointed: the tab button, panel, own anchors and search rows become the Docs entry; the Home link is dropped with Home.
const hx = rd('tools', 'hub', 'hub5x_data.py');
// 2026-12-07 (TESTFIX33): HUB7 wraps the rendered markdown in relabel() (game skill names) before anchor(); re-pointed to that call.
ok(/\('feelings\.md', '[^']*feel[^']*'\)/.test(hx) && /'docs\/' \+ f/.test(hx) && /anchor\(relabel\(md\(t\), sn\) if sn else md\(t\), 'doc-' \+ slug\)/.test(hx) && /search\.append\(\['Doc'/.test(hx), 'hub: feelings.md is a Docs entry, rendered with anchored sections in the search');
ok(/feelings: 'docs'/.test(rd('tools', 'hub', 'hub_app.js')) && /HX\.docs\(/.test(hub) && /id="p-docs"/.test(hub), 'hub: the old Feelings tab id opens Docs');
const lib = rd('tools', 'hub', 'library.py');
ok(/'feelings\.md': \('feelings', '💭 Feelings'\)/.test(lib), 'library: feelings.md links to its tab (canonical)');

// Decision, CLAUDE.md, run-all
const decRaw = rd('docs', 'decisions.json'), dec = JSON.parse(decRaw);
const it = dec.items.find(i=> i.id === 'FEEL1-1');
ok(it && ['YET', 'DONE'].includes(it.status) && it.group === 'game', 'decisions.json: FEEL1-1 (YET or DONE, game)'); // 2026-11-11: the owner answered it
ok(decRaw.split('\n').filter(l=> l.includes('"id": "FEEL1-1"')).length === 1, 'decisions.json: FEEL1-1 on one line');
ok(/\| Skirmish feelings \/ the forecast principle \| `docs\/feelings\.md`/.test(rd('CLAUDE.md')), 'CLAUDE.md: source-of-truth row');
ok(/^run node tests\/feel1-2026-11-04\.js/m.test(rd('tests', 'run-all.sh')), 'run-all.sh: registered');
ok(/^## 2026-11-04 Package FEEL1/m.test(rd('docs', 'CHANGELOG.md')), 'CHANGELOG: FEEL1 entry');

console.log(`feel1: ${checks - fail}/${checks} checks passed`);
process.exit(fail ? 1 : 0);
