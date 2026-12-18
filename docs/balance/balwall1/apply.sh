#!/usr/bin/env bash
# 2026-12-19 (package BALWALL1): applies BALWALL1's 18 Maps 21-40 deck swaps (docs/balance/balwall1/fixes.jsonl, one dated note a fight) via
# tools/skirmish_pass.js apply, rebuilds the page and runs the checks BALWALL1 ran. Nothing else changes: no card numbers, lists, Shields,
# Health or Enemy levels; field kinds as placed.
#   bash docs/balance/balwall1/apply.sh      then commit arena_app.js and index.html (the only files it changes) and run the road measure
#                                            (maxmap 40, A 7300 / B 9100)
# The listed tests bal7 / skir1 / skspread2 / winrate-panel already fail on the base (2026-12-19, a1d3d22d0) with the same lines, but bal7's
# K14 list, 3 fights shorter with the swaps (68-1, 72-1, 72-5); road-rarity and philosophy1 should pass as on the base.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
node tools/skirmish_pass.js apply --fixes=balwall1/fixes
python3 assemble_arena.py && mv bramblewood-arena.html index.html
node tools/road4160/chk41.js 21-40 | tail -1
node tools/philosophy/check.js | tail -3
node tests/run.js --only 'winrate-panel|skir1|skspread2|philosophy1|bal7-|road-rarity' || true
