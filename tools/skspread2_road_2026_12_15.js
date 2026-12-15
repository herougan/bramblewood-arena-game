#!/usr/bin/env node
// Package SKSPREAD2 (2026-12-15): the road re-tune of the fights the spread moved out of their band (400 games, seeds 7300 / 5100, G.simulateReferenceFight):
// 14-1 Zebra Stampede enemy bramble Health 8 -> 4 (75.0 -> 86.2, band 82-98, target 90), 14-3 Howler Canopy 16 -> 8 (62.9 -> 80.4, band 72-88, target 80),
// 25-2 Common Wasp x2 for Cottontail x2 (95.9 -> inside the band 76-92).   node tools/skspread2_road_2026_12_15.js
'use strict';
const fs = require('fs'), path = require('path'), APP = path.join(__dirname, '..', 'arena_app.js');
let src = fs.readFileSync(APP, 'utf8');
const edit = (key, fn) => { const re = new RegExp('^.*\\{ ?key:\\s*"' + key.replace(/-/g, '\\-') + '",.*$', 'mg'), m = src.match(re); if (!m || m.length !== 1) throw new Error(key); src = src.replace(m[0], () => fn(m[0])); };
const hq = (key, to, why) => edit(key, l => { const cm = [...l.matchAll(/\/\*[\s\S]*?\*\//g)].map(x => [x.index, x.index + x[0].length]), ms = [...l.matchAll(/hqHp:(\d+)/g)].filter(x => !cm.some(([a, b]) => x.index >= a && x.index < b)); if (ms.length !== 1) throw new Error('hqHp ' + key + ' ' + ms.length); const x = ms[0]; return l.slice(0, x.index) + 'hqHp:' + to + ' /* 2026-12-15 (SKSPREAD2 road check): enemy bramble Health ' + x[1] + ' -> ' + to + ': ' + why + ' */' + l.slice(x.index + x[0].length); });
hq('14-1', 4, 'the spread took the Marula Elephant and Monkey out of this fight: 75.0 -> 86.2 at 400 games on seeds 7300 / 5100 (band 82-98, target 90)');
hq('14-3', 8, 'the spread took the Marula Elephant out of this fight: 62.9 -> 80.4 at 400 games on seeds 7300 / 5100 (band 72-88, target 80)');
edit('25-2', l => l.replace(/deck:\{[^}]*\}/, d => { const o = JSON.parse(d.slice(5)); o.cottontail -= 2; if (!o.cottontail) delete o.cottontail; o['common-wasp'] = (o['common-wasp'] || 0) + 2; const s = JSON.stringify(Object.fromEntries(Object.keys(o).sort().map(k => [k, o[k]]))); return 'deck:' + s + ' /* 2026-12-15 (SKSPREAD2 road check): Cottontail x2 -> Common Wasp x2, 95.9 -> 91.5 at 200 games on seed 7300 (band 76-92, target 84) */'; }));
fs.writeFileSync(APP, src); console.log('ok');
