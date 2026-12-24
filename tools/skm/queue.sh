#!/usr/bin/env bash
# 2026-11-20 (package SKM1, owner 00:40: "We cannot stop. We need to keep using CPU. Once it stabilises, we use a NEW kind of experiment"):
# the measurement queue, niced (other agents share the 2 cores). The designs in the order below (each resumes where it stopped), then the
# stabilising passes (--refine N: the skills whose 95% half-width is still over 10% of the estimate get up to N paired fights), then the summary.
#   bash tools/skm/queue.sh            (re-run it after a stop: finished work is skipped)
set -u
cd "$(dirname "$0")/../.."
ORDER='V1-*,H1-*,R1-*,E1-*,E2-*,E17-*,DK-*,AD-*,E18-*,E3-*,E4-*,E5-*,C1-*,V12-*,E9-*,P1-*,C2-*,E8-*,D1-*,C3-*,E10-*,E6-*,E7-*,E19-*,E20-*,E21-*,C4-*,C5-*,H2-*,E11-*,E12-*,E13-*,E14-*,E15-*,E16-*,R2-*,R3-*'
nice -n 10 node -r ./tools/lib/gzfs.js tools/skm/run.js --methods "$ORDER"  # 2026-12-24 (TESTDEBT5): its older results are .jsonl.gz now
for N in 120 200 320 480; do nice -n 10 node -r ./tools/lib/gzfs.js tools/skm/run.js --methods "$ORDER" --refine "$N"; done
nice -n 15 node -r ./tools/lib/gzfs.js tools/skm/summary.js
