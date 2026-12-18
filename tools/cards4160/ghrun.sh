#!/usr/bin/env bash
# CARDS4160: a trial canonical/cards.json committed off branch cards4160 (a temporary index, no checkout) onto refs/heads/cards4160-try (scratch, never
# merged), then one road-measure dispatch on it.   ghrun.sh <cards.json> <message> <tag> <seed> <games> <maxmap> [only]  -> "<commit> <run id>"
set -eu
WORK=${CARDS4160_WORK:-/tmp/cards4160}; mkdir -p "$WORK"  # 2026-12-18: lock and temporary index outside the checkout
exec 8>"$WORK/dispatch.lock"; flock 8
cd "$(dirname "$0")/../.."
export GIT_INDEX_FILE="$WORK/try.idx"
git read-tree cards4160
cb=$(git hash-object -w "$1"); git update-index --cacheinfo 100644,$cb,canonical/cards.json
tree=$(git write-tree)
git fetch -q origin cards4160-try 2>/dev/null || true
P=$(git rev-parse -q --verify FETCH_HEAD 2>/dev/null || git rev-parse cards4160)  # chained, so an earlier trial commit stays reachable for its run
c=$(git commit-tree $tree -p $P -m "$2")
git push -q origin $c:refs/heads/cards4160-try
unset GIT_INDEX_FILE
gh workflow run road-measure.yml --ref cards4160-try -f games="$5" -f seed="$4" -f tag="$3" -f maxmap="$6" ${7:+-f only="$7"} >/dev/null
rid=''
for _ in $(seq 40); do sleep 5; rid=$(gh run list --workflow road-measure.yml --branch cards4160-try -L 10 --json databaseId,headSha -q ".[] | select(.headSha == \"$c\") | .databaseId" | head -1); [ -n "$rid" ] && break; done
echo "$c $rid"
