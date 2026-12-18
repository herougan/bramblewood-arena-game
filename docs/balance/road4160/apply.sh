#!/usr/bin/env bash
# 2026-12-18 (package ROAD4160, owner SERIES1-1): applies ROAD4160's proposals when arena_app.js is free (run on the branch that takes them).
#   1. REF4160's series line for Maps 41-60 (docs/balance/ref4160/series-line-41-60.patch), skipped when it is already in;
#   2. the Maps 41-49 deck and Shield fixes (docs/balance/road4160/fixes.jsonl, one dated note a fight) via tools/skirmish_pass.js apply;
#   3. the page rebuilt; 4. the checks ROAD4160 ran on its scratch branch.
# No series-wide lever (ROAD4160-1): nothing else in arena_app.js changes.
#   bash docs/balance/road4160/apply.sh            (then: git add -A; commit; the road measure, maxmap 49, A 7300 / B 9100)
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
P=docs/balance/ref4160/series-line-41-60.patch
if grep -q '^const ROAD_CURVE_SERIES' arena_app.js; then echo "series line: already in arena_app.js"
elif git apply --check "$P" 2>/dev/null; then git apply "$P"; echo "series line: applied"
else echo "series line: $P does not apply; apply it by hand first"; exit 1; fi
node tools/skirmish_pass.js apply --fixes=road4160/fixes
python3 assemble_arena.py && mv bramblewood-arena.html index.html
node tests/run.js --only 'winrate-panel|skir1|skspread2|philosophy1'
