#!/usr/bin/env node
// 2026-12-04 (package ROAD53; owner BAL2-1, 2026-10-24 12:02: "use our agreed philosophy and schedule, not my balancing"): ROAD50 phase 2b,
// ROAD51 and ROAD52 gave road fights their own Enemy level (node.enemyLevel) as a tuning lever. This drops every one of them: a fight that had no
// level before ROAD50 (67d8faede, the commit before ROAD50 phase 2b round 1) loses it; a fight that had an owner-approved one then gets that one
// back (ROADFIX8-2 a's lower levels, SIDE2-4 e's Pale Desert finale, DF3-2's challenge one-up), except 13-4, no longer a challenge since FIELD4.
// BOSSLVL1's boss-unit Forge step is not a node level and is untouched.
//   node tools/road53/drop_levels.js [--dry]
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..'), APP = path.join(ROOT, 'arena_app.js'), PRE = '67d8faede';
const levels = src=>{ const out = {}; src.split('\n').forEach(l=>{ const m = l.match(/\{ key:"([^"]+)".*?enemyLevel: ?([0-9.]+)/); if(m) out[m[1]] = +m[2]; }); return out; };
const pre = levels(cp.execSync(`git show ${PRE}:arena_app.js`, {cwd: ROOT, maxBuffer: 1 << 30}).toString());
const NOT_CHALLENGE = new Set(['13-4']); // FIELD4 (2026-12-03) took its challenge flag, so DF3-2's one-up no longer applies
let s = fs.readFileSync(APP, 'utf8'); const lines = s.split('\n'); let dropped = [], restored = [], kept = [];
lines.forEach((l, i)=>{ const m = l.match(/^(\s*\{ key:"([^"]+)".*?)enemyLevel: ?([0-9.]+), ?/); if(!m) return; const key = m[2], now = +m[3];
  const back = pre[key] != null && !NOT_CHALLENGE.has(key) ? pre[key] : null;
  if(back === now){ kept.push(key); return; }
  let nl = back == null ? l.replace(/enemyLevel: ?[0-9.]+, ?/, '') : l.replace(/enemyLevel: ?[0-9.]+/, 'enemyLevel:' + back);
  const note = back == null ? `2026-12-04 (ROAD53, BAL2-1: "use our agreed philosophy and schedule"): the per-fight Enemy level ${now} (ROAD50-52) dropped; the fight plays at its schedule level`
    : `2026-12-04 (ROAD53, BAL2-1): the per-fight Enemy level ${now} (ROAD50-52) back to its owner-approved ${back}`;
  nl = nl.replace(/(deck:\{[^}]*\})/, d=> `${d} /* ${note} */`);
  lines[i] = nl; (back == null ? dropped : restored).push(`${key} ${now}${back == null ? '' : ' -> ' + back}`); });
console.log(`dropped ${dropped.length}: ${dropped.join(', ')}`); console.log(`restored ${restored.length}: ${restored.join(', ')}`); console.log(`kept ${kept.length}: ${kept.join(', ')}`);
if(!process.argv.includes('--dry')) fs.writeFileSync(APP, lines.join('\n'));
