#!/usr/bin/env bash
# SKNEW1 (2026-12-12): measure the new skills one item a call (each call a few minutes; a restart loses one item). Skips an item already stored
# today (measures.json measuredAt >= SINCE), so re-running after a restart goes on where it stopped.
cd "$(dirname "$0")/../.."
SINCE="${SINCE:-2026-12-12T00:00}"
ITEMS="${*:-dart=2 poisonDart=3 iceDart=1 fireDart=3 serratedDart=3 blast=1 fireBlast=1 waterBlast=1 poisonBlast=1 shockBlast=1 serratedArrow=2 poisonArrow=2 endurance=1 temper=2 sharpen=2 hibernate=1 gorge=1 harden=1 embolden=1 enfeeble=1 brittle=1 haste=1 acidBolt=2 corrode=1 leader=1}"
for it in $ITEMS; do
  done_=$(node -e "const m=require('./docs/balance/pipeline/measures.json').results['global|$it']; process.stdout.write(m && m.measuredAt >= '$SINCE' ? 'y' : 'n')" 2>/dev/null)
  if [[ "$done_" == "y" ]]; then echo "skip $it"; continue; fi
  echo "== $it $(date +%H:%M:%S)"
  tools/pipeline/run.sh --wait 900 measure --skills "$it" --fights 200,400 --force 2>&1 | tail -3
done
echo "LOOP DONE $(date +%H:%M:%S)"
