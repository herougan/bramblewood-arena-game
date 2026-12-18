#!/usr/bin/env bash
# 2026-12-19 (package BALWALL1, proposals mode: arena_app.js was held by UIUX1-E): applies BALWALL1's Maps 21-40 deck swaps when arena_app.js
# is free (run on the branch that takes them).
#   1. the deck swaps (docs/balance/balwall1/fixes.jsonl, one dated note a fight) via tools/skirmish_pass.js apply;
#   2. the page rebuilt; 3. the checks BALWALL1 ran on its scratch tree.
# Nothing else changes: no card numbers, lists, Shields, Health or Enemy levels; field kinds as placed.
#   bash docs/balance/balwall1/apply.sh            (then: git add -A; commit; the road measure, maxmap 40, A 7300 / B 9100)
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
node tools/skirmish_pass.js apply --fixes=balwall1/fixes
python3 assemble_arena.py && mv bramblewood-arena.html index.html
node tools/balwall1/chk2140.js | tail -1
node tools/philosophy/check.js | tail -3
node tests/run.js --only 'winrate-panel|skir1|skspread2|philosophy1|bal7-'
