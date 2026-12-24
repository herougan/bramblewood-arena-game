#!/bin/bash
# GUESTDECK1: maps in pairs (2 cores), each map its own file (skipped when present)
cd /tmp/guestdeck1
for pair in "1 2" "3 0" "4 5"; do
  for n in $pair; do [ -f map$n.json ] || (nice -n 10 node search.js $n 40 12 100 > map$n.log 2>&1 &) ; done
  sleep 2; while pgrep -f "node search.js" >/dev/null; do sleep 5; done
done
echo ALLDONE
