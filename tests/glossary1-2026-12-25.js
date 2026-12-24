// 2026-12-25 (CRIT1-7, decision CRITC1-1): one player word for the main mode. Its fights and map are the "road" (Exploration is only the home
// box's title); "skirmish" means only a map's side fight (<N>-SK). Scans the English values of bramblewood-texts.js, never the keys.
// Not covered: the literals still written in arena_app.js (CRITC1 could not edit it).
'use strict';
const path = require('path');
const {execFileSync} = require('child_process');
const root = path.join(__dirname, '..');
const tx = JSON.parse(execFileSync('python3', ['-c', 'import sys, json; sys.path.insert(0, "tools/text"); import textlib as T; print(json.dumps(T.load_table(".")))'], {cwd: root, maxBuffer: 1 << 25}));
const shown = v=> v.replace(/\{\w+\}/g, ''); // a placeholder's name is an internal id
// "skirmish" allowed: the SK side fight; admin screens (their buttons say "skirmish" in arena_app.js); the owner's "Skirmish Leader" label
const SKIRMISH_OK = ['ui.pref-toggle-sub', 'ui.pro-admin-sub', 'ui.pro-none', 'ui.mp-admin-sub', 'ui.mp-special-tip', 'ui.admin-pool-slot-skirmish',
  'dialog.delete-the-added-skirmish', 'ui.tu2-te-hp-tip', 'ui.sklead1-tag', 'ui.sklead1-tip'];
const bad = [];
Object.entries(tx).forEach(([k, v])=>{
  if(/conquest/i.test(shown(v))) bad.push('Conquest: ' + k + ' = ' + v);
  if(/skirmish/i.test(shown(v)) && !SKIRMISH_OK.includes(k)) bad.push('skirmish: ' + k + ' = ' + v);
  if(/S is the rarest/.test(v)) bad.push('SS and SSS are rarer than S: ' + k);
});
if(!/<N>-SK/.test(tx['ui.pref-toggle-sub'] || '')) bad.push('ui.pref-toggle-sub no longer names the SK fight; drop it from the allow-list');
if(bad.length){ console.error(bad.join('\n')); console.error('glossary1: ' + bad.length + ' failed'); process.exit(1); }
console.log('glossary1: ' + Object.keys(tx).length + ' texts, 0 clashes');
