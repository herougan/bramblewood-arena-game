#!/usr/bin/env node
// Package SKSPREAD1 (2026-12-06, owner 21:44 item 7, rule in docs/design/lord1-2026-12-06.md section 7): a Maps 0-20 map with 3 or more counted
// premieres never shows all of them in one fight (tools/skspread1_2026_12_06.js). More than 2 debuts in one fight is a warning (kept showcase / first-clear
// cards bind some maps). Also CIV2: The Briar Glade lists Terrier Pup and Land Tiller and fields each in a fight.
'use strict';
const S = require('../tools/skspread1_2026_12_06.js'), L = require('../tools/skir1/lib_fight_2026_11_11.js');
let fail = 0, pass = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  ✗ ' + m); } };
S.analyse().maps.forEach(o => {
  const shown = o.premieres.filter(f => o.debut[f]), by = {}; shown.forEach(f => (by[o.debut[f]] = by[o.debut[f]] || []).push(f));
  if (o.premieres.length >= 3) ok(Object.keys(by).length >= 2 || shown.length < 3, `Map ${o.map}: its ${o.premieres.length} premieres (${o.premieres.join(', ')}) are not all in one fight (${Object.keys(by)[0]})`);
  Object.entries(by).filter(([, l]) => l.length > 2).forEach(([k, l]) => console.log(`  warn: Map ${o.map} ${k} debuts ${l.length} (${l.join(', ')})`));
});
const pools = require('../canonical/map-pools.json').maps, mh = L.maps().find(m => m.id === 'mh');
['terrier-pup', 'land-tiller'].forEach(id => { ok(pools.mh.cards.includes(id), `${id} is on The Briar Glade's list`); ok(L.fightsOf(mh).some(n => n.deck[id]), `${id} is in one of its fights`); });
console.log(`skspread1: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
