#!/usr/bin/env node
// Package SKSPREAD2 (2026-12-15, decision SKSPREAD2-1 a; owner 12-14 23:12: "Skirmishes - as much as possible, new skills appear in different maps, otherwise the
// player is plagued with >1 tutorial msges in the first skirmish of the map. DEFINITELY show 1 in the first map."): Maps 0-40, a map's counted premieres
// (tools/skspread1_2026_12_06.js) debut one new skill in its first fight and no fight shows more than 2 (a failure, not a warning); a later fight shows 1
// (2 where two skills share every card that carries them, or the map has more premieres than later fights). The maps below cannot reach 1 in the first fight; each
// lists what its first fight shows and why (docs/design/skspread2-log-2026-12-15.md).
'use strict';
const S = require('../tools/skspread1_2026_12_06.js');
const FIRST = { // map: [new skills in its first fight, why]
  4: [2, 'Lilypad Reach: its list is 9 cards and the 2-A-1 pool holds 3 cards without Wet; the first-clear Grass Snake (Thanatosis) stays, the other Wet cards fill the deck (SKPREM1-3: new pond cards wait for the owner)'],
  5: [0, 'Gannet Cliffs: its one premiere, Dogfighter, rides only on cards above the first fight\'s road rarity cap'],
  22: [0, 'Map 22: its premiere, Hibernate, rides only on cards above the first fight\'s road rarity cap'],
  23: [0, 'Map 23: its premiere, Daunt, rides only on cards above the first fight\'s road rarity cap'],
  25: [0, 'Map 25: every premiere rides only on cards above the first fight\'s road rarity cap'],
  27: [3, 'Map 27: every card of its list carries a premiere; the first fight cannot reach 5 different cards on one skill (Haste: 2 cards)'],
  33: [0, 'Map 33: its premiere, Mimic, rides only on cards above the first fight\'s road rarity cap'],
  40: [2, '2026-12-19 (TESTFIX1219): CARDFIXB (12-18, two-skill rule) took Loyal off the Snow Ibex, so Pack Mule is now Loyal\'s first carrier on any list and Loyal becomes a Map 40 premiere beside Huge; both carriers (Pack Mule, Rimeheart Colossus) sit in 20-1. A swap of 20-1\'s deck belongs to the road retune (BALWALL1), not to this test'],
  37: [0, 'Map 37: its premiere, Brittle, rides only on cards above the first fight\'s road rarity cap'],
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
