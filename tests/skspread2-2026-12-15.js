#!/usr/bin/env node
// Package SKSPREAD2 (2026-12-15, decision SKSPREAD2-1 a; owner 12-14 23:12: "Skirmishes - as much as possible, new skills appear in different maps, otherwise the
// player is plagued with >1 tutorial msges in the first skirmish of the map. DEFINITELY show 1 in the first map."): Maps 0-40, a map's counted premieres
// (tools/skspread1_2026_12_06.js) debut one new skill in its first fight and no fight shows more than 2 (a failure, not a warning); a later fight shows 1
// (2 where two skills share every card that carries them, or the map has more premieres than later fights). The maps below cannot reach 1 in the first fight; each
// lists what its first fight shows and why (docs/design/skspread2-log-2026-12-15.md).
'use strict';
const S = require('../tools/skspread1_2026_12_06.js');
const FIRST = { // map: [new skills in its first fight, why]
  4: [2, 'Lilypad Reach: its list is 8 cards (FOLD11: the owner took the Water Vole off); 2-A-1 gives the Lotus Frog (Wet) and fields the Beaver Builder (Water Bolt), and the cards with neither are too strong for a first fight'],
  5: [0, 'Gannet Cliffs: its one premiere, Dogfighter, rides only on cards above the first fight\'s road rarity cap'],
  22: [0, 'Map 22: its premiere, Hibernate, rides only on cards above the first fight\'s road rarity cap'],
  25: [0, 'Map 25: every premiere rides only on cards above the first fight\'s road rarity cap'],
  31: [2, 'Fossil Wall (2027-01-01, decision ZONEROAD-1): the Pangolin Roller brings Excavate and Burrow on one card (ZONES3); without it 31-1 breaks an owner rule, one copy of a carried card or a quarter Rare'],
  // 27: back to 1 (2026-12-31, FOLD11): the Trebuchet Crew's fight 65-1 shows Puncture alone
  // 23, 33: back to 1 (2026-12-31, BALROAD18b): 62-1 fields the Sea Hare (Common, Daunt) and 70-1 the Glass Octopus (Rare since the Rare share, Mimic)
  // 40: back to 1 (2026-12-19, REPRICE1219): 20-1's Rimeheart Colossus (Huge) swapped for a Snow Owl Sentinel (no new skill), so Loyal (Pack Mule) is its one new skill
  // 37: back to 1 (2026-12-24, MAPRM2-ROAD): 72-1 Ice Floe fields two Glasswing Moths (Common, Brittle) for two Ice Crawlers, so Brittle is its one new skill
};
let fail = 0, pass = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  ✗ ' + m); } };
S.analyse().maps.forEach(o => {
  const P = o.premieres.filter(f => o.debut[f]); if (!P.length) return;
  const keys = o.fights.map(f => f[0]), by = {}; P.forEach(f => (by[o.debut[f]] = by[o.debut[f]] || []).push(f));
  const cnt = keys.map(k => (by[k] || []).length), want = FIRST[o.map] || [1];
  ok(cnt[0] === want[0], `Map ${o.map}: its first fight ${keys[0]} shows ${cnt[0]} new skills (${(by[keys[0]] || []).join(', ')}), want ${want[0]}${want[1] ? ' (' + want[1] + ')' : ''}`);
  cnt.forEach((c, i) => ok(c <= 2 || (i === 0 && FIRST[o.map]), `Map ${o.map}: ${keys[i]} shows ${c} new skills (${(by[keys[i]] || []).join(', ')}), at most 2`));
  cnt.slice(1).forEach((c, i) => { if (c > 1) console.log(`  note: Map ${o.map} ${keys[i + 1]} debuts ${c} (${by[keys[i + 1]].join(', ')})`); });
});
console.log(`skspread2: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
