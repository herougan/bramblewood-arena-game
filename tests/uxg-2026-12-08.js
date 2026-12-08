#!/usr/bin/env node
// 2026-12-08 (package UXG): static checks for the first-skirmish labels and the way back to the map
'use strict';
const fs = require('fs'), path = require('path'), R = f=> fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const app = R('arena_app.js'), tpl = R('arena_template.html'), tx = R('bramblewood-texts.js'), log = R('docs/CHANGELOG.md');
let fail = 0; const ok = (c, m)=>{ if(!c){ fail++; console.log('  x', m); } };
ok(/\/\* UXF:END \*\/\n\/\* UXG:BEGIN[\s\S]*\/\* UXG:END \*\//.test(tpl), 'UXG block sits right after UXF:END');
ok(/\$\{uxgLegendHTML\(\)\}/.test(app) && /function uxgLegendHTML/.test(app), 'the fight stats carry a legend for the first results screens');
ok(/id="uxgMapBtn"/.test(app) && /getElementById\('uxgMapBtn'\)/.test(app), 'conquest results have a visible Back to the map button');
ok(/get tip\(\)\{ return TX\('ui\.uxg-road-tip'\)/.test(app) && /get tip\(\)\{ return TX\('ui\.uxg-trek-tip'\)/.test(app), 'Road and Trek chips have a tip');
ok(/uxgMapHint\(\)/.test(app) && /uxgSeen\('map'\)/.test(app), 'the map says once what Energy, Road and Trek are');
for(const k of ['stats-legend', 'road-tip', 'trek-tip', 'map-hint']){ ok(tx.includes('"ui.uxg-' + k + '"'), 'text ui.uxg-' + k); }
const fr = JSON.parse(R('lang/fr.json')); ok(fr['Fights cost Energy (1 back every 5 min). Road is your map, Trek a monthly rewards pass.'], 'fr row for the map hint');
ok(/^## 2026-12-08 Package UXG/m.test(log), 'CHANGELOG entry'); // 2026-12-08 (coordinator): by heading; later entries push it past the first 4000 characters
console.log(fail ? fail + ' failed' : 'uxg: all ok'); process.exit(fail ? 1 : 0);
