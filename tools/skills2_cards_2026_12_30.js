#!/usr/bin/env node
// 2026-12-30 (package SKILLS2, owner items 23, 24): canonical/cards.json's old trigger and action keys -> their survivors, by the one table
// (bramblewood-skillparams.js trigNow). Text edits on the trigger lines only, so the file's layout stays. node tools/skills2_cards_2026_12_30.js [--write]
'use strict';
const fs = require('fs'), path = require('path'), SP = require('../bramblewood-skillparams.js');
const F = path.join(__dirname, '..', 'canonical', 'cards.json'), raw = fs.readFileSync(F, 'utf8'), cards = JSON.parse(raw);
const changed = [];
const fix = (id, o)=>{ if(!o || !Array.isArray(o.triggers)) return; const now = [].concat(...o.triggers.map(SP.trigNow));
  if(JSON.stringify(now) !== JSON.stringify(o.triggers)){ changed.push(id + ': ' + JSON.stringify(o.triggers) + ' -> ' + JSON.stringify(now)); o.triggers = now; } };
Object.values(cards).forEach(c=>{ fix(c.id, c.effects); Object.values(c.levelSkills || {}).forEach(l=> fix(c.id, l)); });
console.log(changed.join('\n')); console.log(changed.length, 'trigger lists');
const text = o=> JSON.stringify(o, null, 2).replace(/[^\x00-\x7e]/g, ch=> '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n'; // the file's own layout (ASCII, 2 spaces)
if(process.argv.includes('--write')){ if(text(JSON.parse(raw)) !== raw) throw new Error('cards.json has another layout: a rewrite would touch every line'); fs.writeFileSync(F, text(cards)); }
