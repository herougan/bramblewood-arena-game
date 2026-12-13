cd /home/claude/rd-scratch || exit 1
CAR=soldier-ant,glass-golem,blessed-avatar,rivergate-recruit,riverwing-envoy,otter-shieldback
echo "== $(date +%H:%M) tiny 2000"; bash tools/pipeline/run.sh --wait measure --map 35 --only-file docs/balance/price1/items-tiny.json --fights 200,400,700,1000,2000 --carriers "$CAR" 2>&1 | grep -E '^pipeline measure|^counts|worth|wide' | cut -c1-260
echo "== $(date +%H:%M) done"
