#!/usr/bin/env bash
# 2027-01-02 (PROMAPS1): the strong decks of Maps 22, 23 and 25-37, one search at a time. Goes on where it stopped: a map's run file is its mark (bpro / pro).
cd "$(dirname "$0")/../.."; export BR_PRO_MAXMAP=60
for x in 22-mfs 23-mtp 25-msr 26-mcq 27-mbs 28-mpc 29-mdv 30-mtr 31-mbc 32-mrf 33-mkf 34-mdd 35-msf 36-mbk 37-mfj; do m=${x#*-}; t=$(date +%s)
  ls docs/balance/deck1/bench-deck-map$x-*.json* >/dev/null 2>&1 || nice -n 12 node tools/opt/deck1_2026_10_30.js run --map $m --force --budget ${1:-6000} || exit 1
  ls docs/balance/bpro2/bench-deck-map$x-*.json* >/dev/null 2>&1 || nice -n 12 node tools/opt/bpro2_2026_10_31.js run --map $m --force --budget ${1:-6000} || exit 1
  echo "$m $(( $(date +%s)-t )) s"; done
