#!/usr/bin/env bash
# MAPCTX (2026-11-21): skill measures on each map's own context (pool, fields, level), maps in the order given, within one time budget.
# Late maps' pools hold no vanilla card, so every map uses the global carriers (skill_canon anchors at bramble 15), played at the map's level.
# Usage: bash tools/pipeline/mapctx.sh <minutes> <map> [<map> ...]   keys: docs/balance/pipeline/state/mapctx-NN.json
# 2026-11-21 (MAPCTX confirm): MAPCTX_SET=mapctx-confirm reads mapctx-confirm-NN.json; MAPCTX_ARGS adds measure flags (e.g. "--fights 1000 --force").
cd "$(dirname "$0")/../.." || exit 1
end=$(( $(date +%s) + $1 * 60 )); shift
for m in "$@"; do
  left=$(( (end - $(date +%s)) / 60 )); [ "$left" -lt 5 ] && { echo "mapctx: out of time before map $m"; break; }
  f=$(printf "docs/balance/pipeline/state/${MAPCTX_SET:-mapctx}-%02d.json" "$m"); [ -f "$f" ] || [ -f "$f.gz" ] || continue  # 2026-12-25 (TESTDEBT7): run.js reads the .gz through gzfs
  echo "== map $m ($left min left)"
  bash tools/pipeline/run.sh measure --map "$m" --only-file "$f" --carriers soldier-ant,glass-golem,blessed-avatar,stable-colt,rivergate-recruit,lucky-hopper --minutes "$left" $MAPCTX_ARGS --wait 2>&1 | grep -E '^pipeline|^counts|over-priced|under-priced|no reading'
done
