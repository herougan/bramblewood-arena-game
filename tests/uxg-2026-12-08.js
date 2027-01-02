#!/usr/bin/env node
// 2026-12-08 (package UXG): static checks for the first-skirmish labels and the way back to the map
'use strict';
const fs = require('fs'), path = require('path'), R = f=> fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const app = R('arena_app.js'), tpl = R('arena_template.html'), tx = R('bramblewood-texts.js'), log = R('docs/CHANGELOG.md');
let fail = 0; const ok = (c, m)=>{ if(!c){ fail++; console.log('  x', m); } };
ok(/\/\* UXF:END \*\/\n\/\* UXG:BEGIN[\s\S]*\/\* UXG:END \*\//.test(tpl), 'UXG block sits right after UXF:END');
ok(/\$\{m\.hint1 \? '' : uxgLegendHTML\(\)/.test(app) && /function uxgLegendHTML/.test(app), 'the fight stats carry a legend for the first results screens');
ok(/id="uxgMapBtn"/.test(app) && /\['uxgMapBtn', 'wlNextMapBtn'\]\.forEach/.test(app), 'conquest results have a visible Back to the map button');
ok(/trek\.title = TX\('ui\.uxg-trek-tip'\)/.test(app), 'the Trek icon has a tip'); // 2026-12-30 (NAVMAP2): no Road chip any more
ok(!/uxgMapHint/.test(app) && /rel2_map0_hint/.test(app) && /Each fight costs ⚡ Energy/.test(tx), 'the first road visit has one hint, which names Energy'); // 2026-12-31 (FIRSTHOUR2): it had two at once, the second about the Trek
for(const k of ['stats-legend', 'trek-tip']){ ok(tx.includes('"ui.uxg-' + k + '"'), 'text ui.uxg-' + k); }
ok(/^## 2026-12-08 Package UXG/m.test(log), 'CHANGELOG entry'); // 2026-12-08 (coordinator): by heading; later entries push it past the first 4000 characters
console.log(fail ? fail + ' failed' : 'uxg: all ok'); process.exit(fail ? 1 : 0);
