#!/usr/bin/env node
// 2026-12-31 (BALROAD18): the progression decks keep each card's level at the time they were built; a card whose base level moved since is set back to today's map level
// (ref5_prog mapLevelOf). Decks unchanged. Then: node tools/opt/ref_decks.js --apply
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..', '..'), F = path.join(ROOT, 'docs/balance/ref/ref5-prog.json');
const raw = fs.readFileSync(F, 'utf8'), set = JSON.parse(raw), R5 = require(path.join(ROOT, 'tools/opt/ref5_prog.js')), gm = R5.game(); let n = 0;
Object.keys(set.decks).forEach(m => set.decks[m].forEach(e => (e.parts || []).forEach(p => { const L = R5.mapLevelOf(gm, p[0], +m); if (p[2] !== L && !(p[0] === 'worker-ant' && p[2] === 1 && L === 0)) { console.log(`${m}/${e.seed} ${p[0]} Lv ${p[2]} -> ${L}`); p[2] = L; n++; } })));
const ind = /^\{\n( *)/.exec(raw); fs.writeFileSync(F, JSON.stringify(set, null, ind ? ind[1].length : 0) + (raw.endsWith('\n') ? '\n' : '')); console.log(n + ' levels set');
