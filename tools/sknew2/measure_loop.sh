#!/usr/bin/env bash
# SKNEW2 (2026-12-13): measure the new / changed skills one item a call (each call a few minutes; a restart loses one item). Skips an item already
# stored since SINCE (measures.json measuredAt), so re-running after a restart goes on where it stopped. As tools/sknew1/measure_loop.sh.
cd "$(dirname "$0")/../.."
SINCE="${SINCE:-2026-12-13T00:00}"
ITEMS="${*:-wet=1 sweepWide=1 excavate=1 counterattack=1 blind=1 blind=2 bludgeon=1 immolation=1 dry=1}"
for it in $ITEMS; do
  done_=$(node -e "const m=require('./docs/balance/pipeline/measures.json').results['global|$it']; process.stdout.write(m && m.measuredAt >= '$SINCE' ? 'y' : 'n')" 2>/dev/null)
  if [[ "$done_" == "y" ]]; then echo "skip $it"; continue; fi
  echo "== $it $(date +%H:%M:%S)"
  tools/pipeline/run.sh --wait 900 measure --skills "$it" --fights 200,400 --force 2>&1 | tail -3
done
echo "LOOP DONE $(date +%H:%M:%S)"
