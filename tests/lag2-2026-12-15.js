#!/usr/bin/env node
// 2026-12-15 (package LAG2): source checks for the speed stage: the mote loop sleeps on list screens (a timer, not a frame) and still draws on Home / Play,
// the map's sway tick reads rects only on the Play tab, the snap guard asks the document once for running animations (pseudo-element animations ignored).
'use strict';
const fs = require('fs'), path = require('path'); const A = fs.readFileSync(path.join(__dirname, '..', 'arena_app.js'), 'utf8');
let fail = 0; const ok = (c, m)=>{ if(!c){ fail++; console.log('  x', m); } };
const m = /const LIST_TABS = \{([^}]*)\};/.exec(A); ok(m, 'LIST_TABS exists');
const tabs = m ? m[1].split(',').map(s=> s.split(':')[0].trim()).sort().join() : '';
ok(tabs === 'codex,deck,nest,profile,shop', 'list tabs are deck, codex, shop, nest, profile: ' + tabs);
ok(!/LIST_TABS = \{[^}]*(home|play)/.test(A), 'Home and Play keep the motes');
ok(/const nap = \(\)=>\{ atmoWait = setTimeout\(\(\)=> frame\(performance\.now\(\)\), 250\); \};/.test(A) && /LIST_TABS\[document\.body\.dataset\.tab\]\)\{[^\n]*return nap\(\); \}/.test(A), 'a list screen waits on a timer instead of a frame'); // 2026-12-31 (LAG4): and the timer asks for no frame
ok(/clearTimeout\(atmoWait\)/.test(A), 'setAtmosphere clears the wait');
ok(/dataset\.tab !== 'play'\) return; \/\/ 2026-12-15 \(package LAG2\)/.test(A), 'sway tick skips off the Play tab');
ok(!/document\.getAnimations\(\)/.test(A.slice(A.indexOf('(function boardSnapGuard(){'), A.indexOf('function settleStrayBoardCards'))), 'snap guard: no document.getAnimations per frame (2026-12-31, LAG4: only a tile that moved is asked)');
console.log(fail ? fail + ' failed' : 'lag2: all passed'); process.exit(fail ? 1 : 0);
