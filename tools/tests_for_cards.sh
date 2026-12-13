#!/usr/bin/env bash
# 2026-12-11 (RETRO1): list the tests that name the given card ids, to run right after a card change.
# A redesign left 27 tests pinned to old card data that only the 70-minute full run found (RDTEST).
# Usage: bash tools/tests_for_cards.sh <card-id> [<card-id> ...]   -> one test name per line, and a ready --only regex
set -euo pipefail
cd "$(dirname "$0")/.."
[ $# -gt 0 ] || { echo "usage: bash tools/tests_for_cards.sh <card-id> ..." >&2; exit 2; }
pat=$(printf '%s\n' "$@" | sed 's/[.[\*^$]/\\&/g' | paste -sd'|' -)
names=$(grep -l -E "['\"\`](${pat})['\"\`]" tests/*.js 2>/dev/null | xargs -r -n1 basename | sed 's/\.js$//' | sort -u)
[ -n "$names" ] || { echo "no test names these cards"; exit 0; }
echo "$names"
echo "node tests/run.js --only '$(echo "$names" | paste -sd'|' -)'"
