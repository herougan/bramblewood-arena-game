#!/usr/bin/env bash
# 2026-12-05 (package PRICE3b): the context measures, one context after another (the pool and items of each: docs/balance/price3b/).
# Each context = a home map's fields and level, a pool from tools/price3b/pools_2026_12_05.js, the global test's 4 vanilla carriers, 1,000
# paired fights; stored apart in docs/balance/pipeline/measures.json as "map<M>@p3b-<name>|<item>". Resumes from the bench cache.
#   bash tools/price3b/run_2026_12_05.sh [name ...]     names: shield heal stone uranium (default all, in that order)
cd "$(dirname "$0")/../.." || exit 1
CARRIERS=hollow-oath-keeper,riverwing-envoy,rivergate-recruit,antler-skirmisher
declare -A MAP=([shield]=26 [heal]=33 [stone]=32 [uranium]=13)
for n in "${@:-shield heal stone uranium}"; do for name in $n; do
  echo "== $name (map ${MAP[$name]}) $(date +%H:%M:%S)"
  bash tools/pipeline/run.sh --wait measure --map "${MAP[$name]}" --pool-file "docs/balance/price3b/pool-$name.json" --only-file "docs/balance/price3b/items-$name.json" \
    --carriers "$CARRIERS" --ctx-tag "p3b-$name" --fights "${P3B_FIGHTS:-1000}" ${P3B_ARGS:-} 2>&1 | tail -20
done; done
