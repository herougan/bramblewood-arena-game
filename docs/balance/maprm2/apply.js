#!/usr/bin/env node
// 2026-12-24 (package MAPRM2): the arena_app.js half of the pass, apart so it can be dropped and re-run over another branch's arena_app.js.
// Idempotent; fails loudly when a line it expects is gone. node docs/balance/maprm2/apply.js
'use strict';
const fs = require('fs'), path = require('path'), APP = path.join(__dirname, '..', '..', '..', 'arena_app.js');
let lines = fs.readFileSync(APP, 'utf8').split('\n'), done = [];
const one = (pre, what) => { const at = lines.map((l, i) => l.startsWith(pre) ? i : -1).filter(i => i >= 0); if (at.length !== 1) throw new Error('MAPRM2: ' + what + ' found ' + at.length + ' times'); return at[0]; };
// Map 1's focus row gains Regenerate (canonical/map-skills.json "mf"), or the Hazel Coppice's skill would be To remove there
{ const i = one('const MAP_FOCUS_SKILLS = {', 'MAP_FOCUS_SKILLS'), m = /\b1: \[([^\]]*)\]/.exec(lines[i]); if (!m) throw new Error('MAPRM2: no Map 1 row');
  if (!m[1].includes("'regen'")) { lines[i] = lines[i].replace(m[0], `1: [${m[1]}, 'regen']`); done.push('Map 1 row + regen'); } }
// The Thistle Baron (1-5): Hedgehog Scout's copies become the Hazel Coppice (the live deck: the line's first deck:{...})
{ const i = one('      { key:"1-5", kind:"elite", name:"The Thistle Baron"', 'fight 1-5'), m = /deck:\{[^}]*\}/.exec(lines[i]); if (!m) throw new Error('MAPRM2: 1-5 has no deck');
  if (m[0].includes('"hedgehog-scout"')) { lines[i] = lines[i].replace(m[0], m[0].replace('"hedgehog-scout"', '"hazel-coppice"')); done.push('1-5 deck hedgehog-scout -> hazel-coppice'); }
  else if (!m[0].includes('"hazel-coppice"')) throw new Error('MAPRM2: 1-5 holds neither card'); }
fs.writeFileSync(APP, lines.join('\n'));
console.log('MAPRM2 apply:', done.join('; ') || 'already applied');
