cd /home/claude/rd-scratch || exit 1
CAR=soldier-ant,glass-golem,blessed-avatar,rivergate-recruit,riverwing-envoy,otter-shieldback
run(){ echo "== $(date +%H:%M) $*"; bash tools/pipeline/run.sh --wait measure "$@" --carriers "$CAR" 2>&1 | grep -E '^pipeline measure|^counts|worth|wide|no reading|priced|error' | cut -c1-260; }
for F in 200,400 200,400,700; do
  run --map 11 --only-file docs/balance/price1/items-offspring.json --fights $F
  run --map 35 --only-file docs/balance/price1/items-tiny.json --fights $F
done
run --only-file docs/balance/price1/items-flying.json --fights 200,400 --ctx-tag price1
echo "== $(date +%H:%M) done"
