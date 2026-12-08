#!/usr/bin/env node
// Package UXH (2026-12-08): node-panel bubbles, coach dock over the hand, panel labels, no setInterval for the sub-nav fades.
'use strict';
const fs = require('fs'), path = require('path'); const R = f=> fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const app = R('arena_app.js'), tpl = R('arena_template.html'), tx = R('bramblewood-texts.js'), log = R('docs/CHANGELOG.md');
let fail = 0; const ok = (c, m)=>{ if(!c){ fail++; console.log('  x', m); } };
const blk = (tpl.match(/\/\* UXH:BEGIN[\s\S]*?UXH:END \*\//) || [''])[0];
ok(blk && tpl.indexOf('/* UXG:END */') < tpl.indexOf('/* UXH:BEGIN'), 'UXH block sits after UXG:END');
ok(/cq-node-focus:not\(\.pg-in-match\) \.dialogue-dock\{top:124px/.test(blk), 'bubbles dock under the top bar while a node panel is open');
ok(/y \+ bh > hr\.top \+ 2/.test(app), 'a coach tip over the hand / Pass docks above the hand (UXE dock)');
ok(/TX\('ui\.uxh-field-q'\)/.test(app) && /TX\('ui\.rw-drops'\)/.test(app), 'Mist ? tip and the drops label use the new texts');
for(const k of ['field-q']) ok(tx.includes('"ui.uxh-' + k + '"'), 'text ui.uxh-' + k);
ok(tx.includes('"ui.rw-drops": "Drop chance per win:"'), 'drops label says per win');
const fades = (app.match(/function ux1207TabFades[\s\S]*?UX1207:END/) || [''])[0].replace(/\/\/.*$/gm, '');
ok(fades && !/setInterval\(/.test(fades), 'ux1207TabFades has no setInterval');
ok(/^## 2026-12-08 Package UXH/m.test(log), 'CHANGELOG entry'); // 2026-12-08 (coordinator): by heading; later entries push it past the first 4000 characters
console.log(fail ? fail + ' failed' : 'uxh: all ok'); process.exit(fail ? 1 : 0);
