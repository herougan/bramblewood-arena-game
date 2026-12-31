#!/usr/bin/env bash
# 2026-12-31 (package BALROAD18): one GitHub measure from start to rows: starts the workflow on this branch, waits for it, writes the rows its merge job prints.
#   gh.sh gauntlet <tool> <variants> <games> <seed> <tag> [only]     gh.sh road <games> <seed> <tag> <maxmap> [only] [args]     gh.sh wait <run id> <tag>
# Rows -> docs/balance/balroad18/<tag>.jsonl; run ids are kept in docs/balance/balroad18/runs.txt, so an interrupted wait goes on with "wait".
set -euo pipefail; : "${GH_OUT:=docs/balance/balroad18}"
cd "$(dirname "$0")/../.."; OUT=$GH_OUT; mkdir -p "$OUT"; BR=$(git branch --show-current); CMD=$1; shift
if [ "$CMD" = wait ]; then ID=$1; TAG=$2; else
  exec 7>>/tmp/balroad18-dispatch.lock; flock 7 # one start at a time, so each start finds its own run
  T0=$(date -u +%Y-%m-%dT%H:%M:%SZ); sleep 1
  if [ "$CMD" = gauntlet ]; then WF=gauntlet.yml; TAG=$5; gh workflow run $WF --ref "$BR" -f tool="$1" -f variants="$2" -f games="$3" -f seed="$4" -f tag="$TAG" ${6:+-f only="$6"}
  else WF=road-measure.yml; TAG=$3; gh workflow run $WF --ref "$BR" -f games="$1" -f seed="$2" -f tag="$TAG" -f maxmap="$4" ${5:+-f only="$5"} ${6:+-f args="$6"}; fi
  ID=; for i in $(seq 1 30); do sleep 4; for x in $(gh run list --workflow $WF --branch "$BR" --event workflow_dispatch --created ">=$T0" --json databaseId -q '.[].databaseId'); do grep -q "^$x " $OUT/runs.txt 2>/dev/null || { ID=$x; break; }; done; [ -n "$ID" ] && break; done
  [ -n "$ID" ] || { echo "no run found"; exit 1; }; echo "$ID $TAG $(date +%H:%M)" >> $OUT/runs.txt; echo "run $ID ($TAG)"; flock -u 7; fi
while :; do S=$(gh run view "$ID" --json status,conclusion -q '.status+" "+.conclusion' 2>/dev/null || echo retry); case "$S" in completed*) break;; esac; sleep 15; done
echo "$TAG: $S"; gh run view "$ID" --log 2>/dev/null | sed 's/^[^\t]*\t[^\t]*\t[^ ]* //' | awk '/^BEGIN-ROWS /{on=1; next} /^END-ROWS/{on=0} on' > "$OUT/$TAG.jsonl"; wc -l "$OUT/$TAG.jsonl"
