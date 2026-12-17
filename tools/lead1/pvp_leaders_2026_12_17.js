#!/usr/bin/env node
// 2026-12-17 (package LEAD1, decision LEAD1-1): 8 PvP test decks led with The Old Shell or the Reef Admiral, which lost the Natural Leader
// passive, so their leader sat out in PvP / Async (arena_app.js deals a ghost's leader only when canLeadDef allows it). Each gets a valid PvP
// leader (tools/pvp1/lib.js leaders(), validate()) of its theme. No theme leader exists for Desert or Arachnid, so those take the nearest one:
// the deck's hummingbirds, and Volcanic for the Obsidian Scorpion. The deck code is re-encoded with the new leader. The gauntlet and field win
// rates were measured with the old leader and are marked so. Then: node tools/pvp1/pvp1.js apply && node tools/pvp1/pvp1.js check, rebuild.
//   node tools/lead1/pvp_leaders_2026_12_17.js [--apply]
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..', '..'), F = path.join(ROOT, 'canonical', 'pvp-test-decks.json');
const L = require(path.join(ROOT, 'tools', 'pvp1', 'lib.js'));
const PICK = { 'pvp1-02': ['wolfsbane-alpha', 'Fox: the one Canid leader'], 'pvp1-15': ['sunspire-sky-sovereign', 'Desert: no desert leader; the deck\'s hummingbirds (Hush-wing Spy)'],
  'pvp1-17': ['legate-of-rivergate', 'Village: the Ford town\'s legate'], 'pvp1-18': ['goliath-broodmother', 'Coral Reef: an ocean octopus beside its Blue-ringed Octopuses'],
  'pvp1-19': ['caldera-wyrm', 'Arachnid: no arachnid leader; Volcanic, as its Obsidian Scorpion'], 'pvp1-26': ['gold-throat-elder', 'Duck: a bird leader'],
  'pvp1-27': ['yeti-chieftain', 'Mammal: the mammal leader'], 'pvp1-30': ['old-willow-of-the-ford', 'Forest: the tree'] };
const j = JSON.parse(fs.readFileSync(F, 'utf8')), valid = new Set(L.leaders()), bad = [];
for (const d of j.decks) { const p = PICK[d.id]; if (!p) continue;
  if (!['old-shell', 'reef-admiral'].includes(d.leader) && d.leader !== p[0]) { bad.push(d.id + ': leader is ' + d.leader); continue; }
  const [to, why] = p, v = L.validate(d.cards, to); if (!valid.has(to) || d.cards[to] || v.length) { bad.push(d.id + ' ' + to + ': ' + (v.join('; ') || 'not a valid leader')); continue; }
  if (d.leader === to) continue;
  const code = JSON.parse(Buffer.from(d.code.slice(5), 'base64').toString('utf8')); code.l = to;
  console.log(d.id.padEnd(8) + ' ' + d.tribe.padEnd(11) + ' ' + d.leader + ' -> ' + to + ' (' + why + ')');
  d.lead1 = '2026-12-17 (LEAD1-1): leader ' + d.leader + ' -> ' + to + ' (' + why + '); gauntletWin / fieldWin measured with the old leader';
  d.leader = to; d.code = 'BWD1:' + Buffer.from(JSON.stringify(code), 'utf8').toString('base64'); }
if (bad.length) { console.error('problems: ' + bad.join(' | ')); process.exit(1); }
if (process.argv.includes('--apply')) { fs.writeFileSync(F, JSON.stringify(j, null, 1) + '\n'); console.log('written ' + path.relative(ROOT, F)); }
