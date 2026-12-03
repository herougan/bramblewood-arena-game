#!/usr/bin/env bash
# 2026-12-03 (package ROAD50 phase 2a; coordinator 12-03: "rebuild the map reference decks for Maps 25-50 before the re-pick ... make it a
# re-runnable tool: SHAPE1 is reshaping every card"): the Map reference decks for Maps 25-50 and BAL24's 10-player ladder there, as records.
# Nothing is baked: arena_app.js WINRATE_REF_DECKS and docs/balance/ref/ref-ladder.json stay as they are until a package wires them in.
#   bash tools/road50/ref_decks.sh decks  [stamp]   skirmish_pass decks --pool=walk (Maps 0-24's search on the cards the BAL24 players hold:
#                                                   packs, rewards, faction track; levels referencePlayerLevel) -> docs/balance/road50/ref-decks-walk-<stamp>.json
#                                                   (about 45 min on one core; one map after another, each starts from the deck before)
#   bash tools/road50/ref_decks.sh ladder [stamp]   tools/bal24/ladder_sim_2026_11_07.js pools / opt (2 shards) / measure for Maps 25-50
#                                                   -> docs/balance/road50/ladder-<stamp>/ (about 1.5 h on 2 idle cores: 130 optimiser runs of ~70 s)
set -euo pipefail
cd "$(dirname "$0")/../.."
what=${1:-decks}; stamp=${2:-$(date +%F)}
case "$what" in
  decks) node tools/skirmish_pass.js decks --from=25 --to=50 --pool=walk --out="docs/balance/road50/ref-decks-walk-$stamp.json" ;;
  ladder)
    export BAL24_POOL_DIR="$PWD/docs/balance/road50/ladder-$stamp/pools" BAL24_SIM_DIR="$PWD/docs/balance/road50/ladder-$stamp/sim"
    export BAL24_OPT_DIR="$HOME/bench-cache-road50/opt-$stamp" BAL24_CKPT_DIR="$HOME/bench-cache-road50/ckpt-$stamp"
    L=tools/bal24/ladder_sim_2026_11_07.js
    node $L pools --maps 25-50
    node $L opt --maps 25-50 --shard 0/2 & p=$!; node $L opt --maps 25-50 --shard 1/2; wait $p
    node $L measure --maps 25-50 ;;
  *) echo "usage: bash tools/road50/ref_decks.sh decks|ladder [stamp]"; exit 2 ;;
esac
