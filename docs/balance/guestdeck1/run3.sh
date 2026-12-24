#!/bin/bash
# GUESTDECK1 v2b: Maps 4-5 with a smaller search (machine load ~15 on 2 cores): 24 trials, 10 games a fight, 60 measure games
cd /tmp/guestdeck1
[ -f map4.json ] || (nice -n 10 node search.js 4 24 10 60 > map4.log 2>&1 &)
sleep 2; while pgrep -f "node search.js 2 " >/dev/null; do sleep 5; done
[ -f map5.json ] || (nice -n 10 node search.js 5 24 10 60 > map5.log 2>&1 &)
sleep 2; while pgrep -f "node search.js" >/dev/null; do sleep 5; done
echo ALLDONE
