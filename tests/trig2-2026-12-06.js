#!/usr/bin/env node
// 2026-12-06 (package TRIG2, owner 21:44 item 8): the trigger names players see are On Perish (was On Death), On Strike (was On Attack),
// On Struck (was On Attacked), On Emerge (was On Play / On Spawn). Engine keys (onDeath, onAttack, onAttacked, onSpawn) stay. Checks:
//   1. no old name in the TEXT table, in the labels and strings of arena_app.js, or in the English keys of the 12 packs and lang/ui;
//   2. the trigger labels read the new names and the engine keys are still there;
//   3. each pack has the four new names, translated (not English, all different).
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const read = rel=> fs.readFileSync(path.join(ROOT, rel), 'utf8');
let fail = 0, checks = 0; const ok = (c, m)=>{ checks++; if(!c){ fail++; console.log('  ✗', m); } };
const OLD = /\bOn (Death|Attack|Attacked|Play|Spawn|play|death)\b|A drawback: on play/;
const NEW = ['On Perish', 'On Strike', 'On Struck', 'On Emerge'];

const texts = read('bramblewood-texts.js');
const bad = texts.split('\n').map((l, i)=> [i + 1, l]).filter(([n, l])=> /^\s*"ui\.[^"]+":/.test(l) && OLD.test(l));
ok(!bad.length, 'TEXT table has no old trigger name: lines ' + bad.map(b=> b[0]).slice(0, 8).join(','));

const app = read('arena_app.js');
const labels = app.match(/(?:label|name):\s*['"]On (?:Death|Attack|Attacked|Play|Spawn|play|death)\b[^'"]*['"]/g) || [];
ok(!labels.length, 'arena_app.js labels use no old trigger name: ' + labels.slice(0, 5).join(' | '));
const code = app.replace(/\/\*[\s\S]*?\*\//g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');   // comments are history and may keep the old names
const lead = code.match(/['"`]On (?:Death|Attack|Attacked|Play|Spawn|play|death)\b/g) || [];
ok(!lead.length, 'no arena_app.js string starts with an old trigger name: ' + lead.length);
ok(/key:'onDeath', label:'On Perish'/.test(app) && /key:'onAttack', label:'On Strike'/.test(app) && /key:'onAttacked', label:'On Struck'/.test(app) && /key:'onSpawn', label:'On Emerge'/.test(app), 'trigger labels read the new names');
ok(/key:'onAllySpawn', label:'On Ally Spawn'/.test(app), 'On Ally Spawn keeps its name (a different trigger)');
const eng = read('bramblewood-engine.js');
ok(['onDeath', 'onAttack', 'onAttacked', 'onSpawn'].every(k=> eng.includes(k)), 'engine data keys stay');

const CODES = ['de', 'es', 'fr', 'id', 'it', 'ja', 'ko', 'pt', 'ta', 'tl', 'zh-Hans', 'zh-Hant'];
for(const c of CODES){
  for(const rel of [`lang/${c}.json`, `lang/ui/${c}.json`]){
    const d = JSON.parse(read(rel)); const olds = Object.keys(d).filter(k=> OLD.test(k));
    ok(!olds.length, `${rel}: no old trigger name in its keys: ${olds.slice(0, 3).join(' | ')}`);
  }
  const d = JSON.parse(read(`lang/${c}.json`)); const vals = NEW.map(k=> d[k]);
  ok(vals.every(v=> v && v !== NEW[vals.indexOf(v)]), `${c}: the four new names are translated: ${vals.join(' / ')}`);
  ok(new Set(vals).size === 4, `${c}: the four translations differ`);
}
console.log(`trig2: ${checks - fail}/${checks} checks`);
process.exit(fail ? 1 : 0);
