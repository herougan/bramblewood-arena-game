#!/usr/bin/env node
// 2026-12-24 (package GUESTDECK2): the JSON rows of a GitHub run's log (road-measure.yml prints each measured fight; gauntlet.yml prints its rows
// between BEGIN-ROWS / END-ROWS), since artifacts can't be downloaded from the sandbox. One row a line, duplicates (a row printed by a shard
// and again by the merge) dropped.   gh run view <id> --log | node tools/guestdeck2/ghrows.js [--key map] > rows.jsonl
'use strict';
const seen = new Set(), out = [];
const txt = require('fs').readFileSync(0, 'utf8');
for (const line of txt.split('\n')) { const i = line.indexOf('{"'); if (i < 0) continue; const s = line.slice(i).trim();
  let r; try { r = JSON.parse(s); } catch (e) { continue; } if (!r || typeof r !== 'object') continue;
  const k = JSON.stringify(r); if (seen.has(k)) continue; seen.add(k); out.push(k); }
process.stdout.write(out.join('\n') + (out.length ? '\n' : ''));
