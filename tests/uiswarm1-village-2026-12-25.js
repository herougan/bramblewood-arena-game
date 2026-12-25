#!/usr/bin/env node
// 2026-12-25 (package UISWARM1-VILLAGE): the Village page's wiring (docs/design/uiswarm1/village.md). villageStage is run; the rest is read from the sources.
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const A = rd('arena_app.js'), V = rd('bramblewood-village.js'), T = rd('arena_template.html');
const src = A.match(/^function villageStage\(\).*$/m)[0];
const stage = upto=> new Function('mainConquestMaps', 'conquestMapCleared', src + '; return villageStage();')(()=> [...Array(25).keys()].map(id=> ({id})), id=> id <= upto);
ok([10, 11, 12, 13, 15, 19, 20, 24].map(stage).join() === '0,1,1,2,3,3,4,4', 'stages at Maps 11, 13, 15 and 20');
ok(/key:'village'[^\n]*open:\(\)=> villageStage\(\) > 0/.test(A), 'the Camp row shows it only after Map 11');
ok(/id="view-village"/.test(T) && /tab==='village'\) safeRender\('Village', renderVillage\)/.test(A), 'the view and its renderer');
ok(JSON.parse(rd('tools/build/load_groups.json')).groups.village.includes('renderVillage') && /bramblewood-village\.js/.test(rd('assemble_arena.py')), 'it loads as its own group');
for(const f of V.match(/art\/village\/\w+\.webp/g)) ok(fs.existsSync(path.join(ROOT, f)), f + ' exists');
console.log(fail ? `FAIL ${fail}/${n}` : `ok ${n} checks`); process.exit(fail ? 1 : 0);
