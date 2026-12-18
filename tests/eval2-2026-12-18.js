#!/usr/bin/env node
// 2026-12-18 (package EVAL2 review): the Fave decks' fast check (tools/eval2/fave_decks.js check: 8 decks a map, 20 legal cards in the copy caps,
// the leader out of the deck, every prepared variant 20 cards) as a tests/ entry, so tests/run.js and CI run it too, as hooks1 does for check_skills.py
'use strict';
const cp = require('child_process'), path = require('path');
const r = cp.spawnSync(process.execPath, [path.join(__dirname, '..', 'tools', 'eval2', 'fave_decks.js'), 'check'], {encoding: 'utf8'});
process.stdout.write(r.stdout || ''); process.stderr.write(r.stderr || '');
console.log(r.status === 0 ? 'eval2-2026-12-18: 1/1 checks passed' : 'eval2-2026-12-18: 1 of 1 checks FAILED');
process.exit(r.status === 0 ? 0 : 1);
