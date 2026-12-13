#!/usr/bin/env bash
# PRICE1 (2026-12-13): home-map measures, one pipeline call per item and stage (each under ~10 min; fights cached, so a cut run resumes)
cd /home/claude/rd-scratch || exit 1
CAR=soldier-ant,glass-golem,blessed-avatar,rivergate-recruit,riverwing-envoy,otter-shieldback
for F in ${STAGES:-200 200,400}; do
  for pair in 5:flying 11:offspring 15:spawner 29:barter 35:tiny; do
    m=${pair%%:*}; s=${pair##*:}
    echo "== $(date +%H:%M) map $m $s fights $F"
    bash tools/pipeline/run.sh --wait measure --map "$m" --only-file "docs/balance/price1/items-$s.json" --carriers "$CAR" --fights "$F" 2>&1 | grep -E '^pipeline|^counts|^changed|worth|wide|no reading|priced|error|fail' | cut -c1-260
  done
done
echo "== $(date +%H:%M) done"
