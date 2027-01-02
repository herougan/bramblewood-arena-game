#!/usr/bin/env bash
# 2027-01-02 (PROMAPS1): the whole build of Maps 22, 23, 25-37 after the searches: PRO and BPRO decks into canonical/pro-skirmishes.json, then the weak decks. Safe to start again.
cd "$(dirname "$0")/../.."; export BR_PRO_MAXMAP=60; set -e
bash tools/promaps1/search.sh
IDS=mfs,mtp,msr,mcq,mbs,mpc,mdv,mtr,mbc,mrf,mkf,mdd,msf,mbk,mfj
node tools/opt/deck1_2026_10_30.js apply --maps $IDS; node tools/opt/bpro2_2026_10_31.js apply --maps 22-23,25-37
nice -n 12 node tools/opt/wpro_2026_11_02.js run --maps $IDS; node tools/opt/wpro_2026_11_02.js apply --maps $IDS
