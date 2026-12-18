#!/usr/bin/env node
// 2026-12-19 (package BALWALL1): skir1's deck rules (tools/road50/skir1_rules.js with anyMap(): the reuse line, families, the map's mix,
// K14, caps, kept cards) and SKSPREAD2's okDeck on every Maps 21-40 curve fight as it stands, as ROAD4160's chk41.js does for Maps 41-49.
//   node tools/balwall1/chk2140.js   (on a checkout; prints each fight with a break and the count; compare a base tree with a proposal tree)
'use strict';
const S = require('../road50/skir1_rules.js'), B = require('../lib_bramble.js'), G = B.G, SKS = require('../skspread1_2026_12_06.js');
S.anyMap(); let n = 0, bad = 0;
for(const m of G.CONQUEST_MAPS){ const no = Math.max(G.mapNumberOf(m.id) || 0, (G.mapUnlockNumberOf && G.mapUnlockNumberOf(m.id)) || 0); if(no < 21 || no > 40) continue;
  let fl = []; try{ fl = G.roadCurveFights(m); }catch(e){ continue; }
  for(const f of fl){ n++; const b = S.breaks(m.id, f.key, f.deck), k = SKS.okDeck(m.id, f.key, f.deck); if(b.length || !k){ bad++; console.log(m.id, f.key, b.join('; '), k ? '' : 'SKSPREAD2'); } } }
console.log(n, 'fights,', bad, 'with breaks');
