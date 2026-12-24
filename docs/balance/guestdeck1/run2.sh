#!/bin/bash
# GUESTDECK1 v2: Maps 2-5 again with several starting decks (Map 0 and 1 kept from v1: Map 0's 20 copies are the deck; Map 1 re-run last)
cd /tmp/guestdeck1
for pair in "2 3" "4 5"; do
  for n in $pair; do [ -f map$n.json ] || (nice -n 10 node search.js $n 40 12 100 > map$n.log 2>&1 &) ; done
  sleep 2; while pgrep -f "node search.js" >/dev/null; do sleep 5; done
done
echo ALLDONE
