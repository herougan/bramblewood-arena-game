#!/usr/bin/env node
// 2026-12-24 (package MAPSK3, owner 12-24 11:51): the arena_app.js deck half of the skill moves (the data half is tools/mapsk3/data_2026_12_24.js,
// the map order tools/mapsk3/order_2026_12_24.js). Idempotent; fails loudly when a line it expects is gone. node docs/balance/mapsk3/apply.js
'use strict';
const fs = require('fs'), path = require('path'), APP = path.join(__dirname, '..', '..', '..', 'arena_app.js');
let lines = fs.readFileSync(APP, 'utf8').split('\n'); const done = [];
const one = (pre, what) => { const at = lines.map((l, i) => l.startsWith(pre) ? i : -1).filter(i => i >= 0); if (at.length !== 1) throw new Error('MAPSK3: ' + what + ' found ' + at.length + ' times'); return at[0]; };
// node -> {out: in}: a card that left a map leaves its CPU decks and leaders there; a card that joined a map shows its premiere in one deck
const NODES = {
  '2-A-1': { 'grass-snake': 'beaver-builder' }, // Lilypad Reach: a Beaver Builder pair for the Grass Snake pair (Thanatosis is Map 49's now; the first fight was under its 90 target)
  '2-A-4': { 'grass-snake': 'lotus-frog' },   // Lilypad Reach: its leader too (the Green Frog, 3/9, the snake's size)
  '3-7': { 'great-skua': 'razorbill' },       // Gannet Cliffs' boss: the Razorbill for the Great Skua (Dogfighter is Map 38's now)
};
// a share of a card's copies: node -> {out: [in, copies]} (The Old Bramble, Map 49: Thanatosis premieres here, so one Grass Snake fights here; 3 of them for
// 49-3's Night Watchmen read 57.3 -> 81.5 against target 52.9 on 7300, run 51513485062; one in 49-1 for a Beetle Grunt read 76 -> 87.5 and put it beside the
// Strangler Fig, the map's other snake-family card (a two-card family shares no fight, tests/skir1 / chk41), so one in 49-2 for one of its two Glow-worms)
const PART = { '0-B-2': { 'glow-worm': ['grass-snake', 1] } };
const WHY = { '2-A-1': 'Thanatosis is reserved for Map 41+', '2-A-4': 'Thanatosis is reserved for Map 41+', '3-7': 'Dogfighter premieres on Map 38', '0-B-2': 'Thanatosis premieres here (the Grass Snake)' };
for (const [key, swaps] of Object.entries(NODES)) {
  const i = one(`      { key:"${key}",`, 'fight ' + key), parts = lines[i].split(/(\/\*.*?\*\/)/), was = []; // the line's live code only: its /* history */ keeps the old decks
  let did = false, deckAt = -1;
  for (let p = 0; p < parts.length; p += 2) {
    parts[p] = parts[p].replace(/\bdeck:(\{[^}]*\})/, (all, d) => { const deck = JSON.parse(d), out = {}; let hit = false;
      for (const [k, n] of Object.entries(deck)) { const to = swaps[k]; if (to) hit = true; const id = to || k; out[id] = (out[id] || 0) + n; }
      if (!hit) return all; did = true; deckAt = p; was.push(d); return 'deck:' + JSON.stringify(out); });
    for (const [o, n] of Object.entries(swaps)) { const t = parts[p].replace(/\b(leaders:\[[^\]]*\]|showcase:"[^"]*"|cardLevels:\{[^}]*\})/g, f => f.split(`"${o}"`).join(`"${n}"`)); if (t !== parts[p]) { parts[p] = t; did = true; } }
  }
  const code = parts.filter((_, k) => !(k % 2)).join(''), left = Object.keys(swaps).filter(o => code.includes(`"${o}"`)), miss = Object.values(swaps).filter(n => !code.includes(`"${n}"`));
  if (left.length || miss.length) throw new Error(`MAPSK3: fight ${key} still holds ${left} / lacks ${miss}`);
  if (did) { const why = ` /* 2026-12-24 (MAPSK3, owner 12-24 11:51: ${WHY[key]}): ${Object.entries(swaps).map(x => x.join(' -> ')).join(', ')}${was.length ? '; deck (was ' + was[0] + ')' : ''} */`;
    const p = deckAt >= 0 ? deckAt : 0; parts[p] = deckAt >= 0 ? parts[p].replace(/\bdeck:\{[^}]*\}/, m => m + why) : parts[p] + why; lines[i] = parts.join(''); done.push(key); }
}
for (const [key, part] of Object.entries(PART)) {
  const i = one(`      { key:"${key}",`, 'fight ' + key), parts = lines[i].split(/(\/\*.*?\*\/)/); let did = false;
  for (let p = 0; p < parts.length; p += 2) parts[p] = parts[p].replace(/\bdeck:(\{[^}]*\})/, (all, d) => { const deck = JSON.parse(d); let hit = false;
    for (const [o, [n, k]] of Object.entries(part)) { if (deck[n] >= k || !(deck[o] >= k)) continue; deck[o] -= k; deck[n] = (deck[n] || 0) + k; hit = true; }
    if (!hit) return all; did = true; return 'deck:' + JSON.stringify(deck) + ` /* 2026-12-24 (MAPSK3, owner 12-24 11:51: ${WHY[key]}): ${Object.entries(part).map(([o, [n, k]]) => o + ' -' + k + ', ' + n + ' +' + k).join('; ')}; deck (was ${d}) */`; });
  if (did) { lines[i] = parts.join(''); done.push(key); } }
// 2-A-1's first clear: the Grass Snake was its skirmish-exclusive card; the Green Frog, a pack card new on the list and in its deck, is its first-clear pack card (GD-5)
if (!lines.some(l => l.startsWith("  'mp:2-A-1': "))) { const i = one("  'mp:2-A-3': ", "the 'mp:2-A-3' first-clear row");
  lines.splice(i, 0, "  'mp:2-A-1': 'lotus-frog', // 2026-12-24 (MAPSK3): Map 4 Lilypad Reach 2-A-1 Lily Hop: the Grass Snake (its skirmish-exclusive card) went to Map 49 with Thanatosis; the Green Frog, a pack card new on the list and in the deck, in its place (GD-5)"); done.push('first clear mp:2-A-1'); }
fs.writeFileSync(APP, lines.join('\n'));
console.log('MAPSK3 apply:', done.join(', ') || 'nothing to do');
