#!/usr/bin/env node
// Package PHIL1 (2026-12-16, owner 12-16 23:47: "you must be clear on my card design philosophy ... card selection philosophy, skirmish deck(s)
// philosophy"): tools/philosophy/check.js, the owner's design rules (docs/project-state.md "Design philosophy") as checks. The rules on made-up
// cases (each flags what it should and passes what it should), then one run over Maps 0-40 that must finish and return every check.
'use strict';
const P = require('../tools/philosophy/check.js');
const cards = require('../canonical/cards.json'), byId = {}; (Array.isArray(cards) ? cards : Object.values(cards)).forEach(c => { byId[c.id] = c; });
let fail = 0, pass = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  ✗ ' + m); } };
// P1: Tide and Natural Leader count 0 (owner 23:47: "Tide and Natural leader don't count for much")
ok(P.skillCount({effects: {thorns: 2}}) === 1, 'P1: one skill counts 1');
ok(P.skillCount({effects: {thorns: 2, tide: 1, leader: true}}) === 1, 'P1: Tide and Natural Leader add nothing');
ok(P.skillCount({effects: {thorns: 2, armor: 1, guardian: true, swift: true}}) > P.MAX_SKILLS, 'P1: four skills are over the cap');
// P2: the War Elephants (owner 23:47: "why are there two war elephants on the war map!"): two special elephants flag, a plain pair does not
ok(P.animalRepeats(['war-elephant', 'marshal-tuskwell'], byId).some(r => r.animal === 'elephant' && r.special.length === 2), 'P2: War Elephant + Marshal Tuskwell flag');
ok(!P.animalRepeats(['elephant', 'marula-elephant'], byId).length, 'P2: two plain elephants on one list pass');
ok(P.animalRepeats(['elephant', 'marula-elephant'], byId, new Set(['elephant', 'marula-elephant'])).length === 1, 'P2: two shown leaders of one animal flag');
// P3: one leader on most of a set (owner 23:47: "most of them use the same leader - the thistle baron")
ok(P.leaderShare(['thistle-baron', 'thistle-baron', 'thistle-baron', 'a', 'b', 'thistle-baron']).over, 'P3: 4 of 6 is over');
ok(!P.leaderShare(['a', 'b', 'c', 'a', 'd']).over, 'P3: 2 of 5 passes');
ok(!P.leaderShare(['a', 'a']).over, 'P3: a set under 5 decks is not judged');
// P4: at least one premiere a map, not all at once (owner 23:07)
ok(!P.premiereOk(0) && P.premiereOk(1) && P.premiereOk(P.PREMIERE_MAX) && !P.premiereOk(P.PREMIERE_MAX + 1), 'P4: 1 to 4 premieres a map');
// the run over Maps 0-40
const t0 = Date.now(), out = P.run({maxmap: 40});
ok(['P1', 'P2', 'P3', 'P4'].every(k => Array.isArray(out[k])), 'run: every check returns a list');
ok(out.P3.length >= 2, 'run: PRO and ladder leader sets read');
ok(Date.now() - t0 < 60000, 'run: under a minute');
console.log(`philosophy1: ${pass} passed, ${fail} failed (today: P1 ${out.P1.length}, P2 ${out.P2.length}, P4 ${out.P4.length})`); process.exit(fail ? 1 : 0);
