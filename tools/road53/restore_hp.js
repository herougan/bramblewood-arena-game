#!/usr/bin/env node
// 2026-12-04 (package ROAD53): ROAD50 phase 2b's Health lever (skirmish_pass hpRound) lowered 56 road brambles' hqHp with the search in the
// wrong scale (hqHp searched up to the played Health, which the game halves again: every cut played at 20-47% of the bramble, under
// level-curve's 60% floor), and the owner's rule leaves Health off the road levers past Map 1 (owner 11-04, BAL19-1; 11-22's reading).
// This puts back each fight's pre-ROAD50 hqHp (67d8faede) where ROAD50-52 changed it.   node tools/road53/restore_hp.js [--dry]
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..'), APP = path.join(ROOT, 'arena_app.js'), PRE = '67d8faede';
const hps = src=>{ const out = {}; src.split('\n').forEach(l=>{ const m = l.match(/^\s*\{ key:"([^"]+)"/); if(!m) return; const h = l.match(/[,{ ]hqHp: ?(\d+)/); out[m[1]] = h ? +h[1] : null; }); return out; };
const pre = hps(cp.execSync(`git show ${PRE}:arena_app.js`, {cwd: ROOT, maxBuffer: 1 << 30}).toString());
const lines = fs.readFileSync(APP, 'utf8').split('\n'), done = [];
lines.forEach((l, i)=>{ const m = l.match(/^\s*\{ key:"([^"]+)"/); if(!m || !(m[1] in pre)) return; const key = m[1], h = l.match(/([,{ ])hqHp: ?(\d+)(, ?)?/), now = h ? +h[2] : null, back = pre[key];
  if(now === back) return;
  let nl = back == null ? l.replace(/([,{ ])hqHp: ?\d+, ?/, '$1') : now == null ? l.replace(/deck:/, `hqHp:${back}, deck:`) : l.replace(/([,{ ])hqHp: ?\d+/, `$1hqHp:${back}`);
  nl = nl.replace(/(deck:\{[^}]*\})/, d=> `${d} /* 2026-12-04 (ROAD53): ROAD50's bramble Health cut (hqHp ${now}, played at half: its search ran in the wrong scale; no Health lever past Map 1, owner 11-04 / BAL19-1) ${back == null ? 'dropped' : 'back to hqHp ' + back} */`);
  lines[i] = nl; done.push(`${key} ${now} -> ${back == null ? 'own' : back}`); });
console.log(`restored ${done.length}: ${done.join(', ')}`);
if(!process.argv.includes('--dry')) fs.writeFileSync(APP, lines.join('\n'));
