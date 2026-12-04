#!/usr/bin/env bash
# 2026-12-04 (package CARDPOW4): the road-like power test of the heavy cards and the light controls (docs/balance/cardpow4/ids.txt, from
# select_2026_12_04.js): tools/bench/bench.js contrib in the pipeline's global context, both brambles at the road's 15 Health, 6 copies of
# every card (the bench's slot, the pipeline's standard), Level 1 and Level 10; contribution = 6 copies minus 6 Blanks on the same fights.
# Resumable: the games are cached by the game's fingerprint in docs/balance/cardpow4/bench-cache, so after a restart re-run the same
# command and only the missing games are played.
#   bash tools/cardpow4/run_2026_12_04.sh [stage ...]
# Stages (default L1-200 L10-200):
#   L<lv>-<M>       the main test at Level lv, M fights a card
#   k3-L<lv>-<M>    the same with 3 copies (does the per-copy drawback depend on the copy count?)
#   eco-L<lv>-<M>   the same with the rests and opponents drawn only from Lumber 0-1 cards (docs/balance/cardpow4/pool-lumber01.json): a deck
#                   Lumber demand of 0.55 a card, near the Map reference decks' 0.4 (the full pool's is 0.87)
#   dw-L<lv>-<M>    the paired drawback test (drawback_2026_12_04.js: Wait - 1, Lumber - 1, +1 Attack, +3 Health on each card)
set -u
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"; cd "$ROOT"
IDS="$(tr -d '\n' < docs/balance/cardpow4/ids.txt)"
STAGES="${*:-L1-200 L10-200}"
for s in $STAGES; do
  m="${s##*-}"; rest="${s%-*}"; lv="${rest##*L}"; kind="${rest%L*}"; extra=(--copies 6)
  case "$kind" in k3-) extra=(--copies 3);; eco-) extra=(--copies 6 --pool "$(node -e "process.stdout.write(require('./docs/balance/cardpow4/pool-lumber01.json').join(','))")");; esac
  echo "== $s (Level $lv, $m fights) $(date +%H:%M:%S)"
  if [ "$kind" = "dw-" ]; then
    bash tools/pipeline/locked.sh node tools/cardpow4/drawback_2026_12_04.js --games "$m" --level "$lv" > "docs/balance/cardpow4/.log-$s.txt" 2>&1 || { echo "stage $s failed"; exit 1; }
    tail -12 "docs/balance/cardpow4/.log-$s.txt"; continue
  fi
  bash tools/pipeline/locked.sh node tools/bench/bench.js contrib --cards "$IDS" --games "$m" --bramble 15 "${extra[@]}" --level "$lv" \
    --cache-dir docs/balance/cardpow4/bench-cache --workers 2 --save --out docs/balance/cardpow4 --tag "$s" > "docs/balance/cardpow4/.log-$s.txt" 2>&1 \
    || { echo "stage $s failed (see docs/balance/cardpow4/.log-$s.txt)"; exit 1; }
  grep -E 'played|fair line|->' "docs/balance/cardpow4/.log-$s.txt" | tail -3
done
echo "== done $(date +%H:%M:%S)"
