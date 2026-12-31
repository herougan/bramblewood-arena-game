#!/usr/bin/env bash
# 2026-11-02 (package BAL11): run any simulation command under the pipeline's machine-wide lock (the same flock as run.sh's heavy steps),
# waiting for it, so a hand-run tool (skirmish_pass.js measure, bench.js, deck1) never plays beside another agent's sims on the 2 cores.
# 2026-12-15 (package AGENT2): browser and timing tests take the same lock (--class ui; tests/run.js does it for each browser test), so
# two packages never run e2e at once; it refuses below 3 GB free (BW_DISK_MIN_GB) and runs tools/hooks/guard.py on the command.
# 2026-12-31 (LAG4): two lanes. "test" takes either one, so two behaviour tests run side by side (they mostly wait on animations: five jobs queued while the machine stood at load 0.7);
# "ui" takes both and runs alone: anything that times frames, loading or the main thread. An older copy of this file knows only the first lane, and still never overlaps with "ui".
#   bash tools/pipeline/locked.sh [--class sim|ui|test] <command> [args...]
set -u
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
CLASS=sim
if [[ "${1:-}" == "--class" ]]; then CLASS="${2:?--class sim|ui|test}"; shift 2; fi
python3 "$ROOT/tools/agent/disk.py" --need "${BW_DISK_MIN_GB:-3}" >&2 || exit 75
python3 "$ROOT/tools/hooks/guard.py" --bash "$*" || exit 2
if [[ -n "${PIPELINE_LOCK_HELD:-}" ]]; then echo "locked.sh: holding the lock [already held]" >&2; exec "$@"; fi # a second flock here would wait on itself
cd "$ROOT"
COMMON="$(git rev-parse --git-common-dir 2>/dev/null || echo "$ROOT/.git")"
case "$COMMON" in /*) ;; *) COMMON="$ROOT/$COMMON" ;; esac
LOCK="${PIPELINE_LOCK:-$COMMON/bramble-pipeline.lock}"
# 2026-12-25 (coordinator): simulations wait on their own lock and run niced, beside one browser: 11 browser jobs had queued behind one balance run
if [[ "$CLASS" == sim && -z "${PIPELINE_LOCK:-}" ]]; then LOCK="$COMMON/bramble-sim.lock"; renice -n 10 -p $$ >/dev/null 2>&1; fi
exec 9>>"$LOCK"
echo "locked.sh: waiting for the lock ($(tr '\n' ' ' < "$LOCK" | tail -c 120))..." >&2
LANE2="${LOCK%.lock}-2.lock"
case "$CLASS" in
  test) exec 8>>"$LANE2"; W=-n # the first free lane, else in the queue of each in turn (a poll lost every race)
    while :; do
      if flock $W 9; then exec 8>&-; break; elif flock $W 8; then exec 9>&-; LOCK="$LANE2"; break; fi
      W="-w 3"
    done ;;
  ui) exec 8>>"$LANE2"; TRY=45 GIVEN=0 # both lanes; three times it gives the first one back when the other is busy for long (2026-12-31: a 13 minute test kept both lanes shut), then it waits holding it
    until flock 9 && flock -w $TRY 8; do flock -u 9; sleep 4; [ $((++GIVEN)) -ge 3 ] && TRY=86400; done ;;
  *) flock 9 ;;
esac
: > "$LOCK"; echo "locked [$CLASS] '$*' pid $$ since $(date +%H:%M:%S) in $ROOT" >> "$LOCK"
echo "locked.sh: holding the lock [$CLASS]" >&2 # tests/run.js starts a test's time limit at this line
export PIPELINE_LOCK_HELD=1 PIPELINE_LOCK_CLASS="$CLASS"
if [[ "$CLASS" != sim || -n "${PIPELINE_LOCK:-}" ]]; then "$@"; exit $?; fi
# 2026-12-31: a simulation stands still while something is timed (class ui holds the browser line): with the other core busy a fight's script time read twice what it is
LINE="$COMMON/bramble-pipeline.lock"; set -m; "$@" & KID=$!; set +m; trap 'kill -CONT -$KID 2>/dev/null; kill -TERM -$KID 2>/dev/null' TERM INT HUP; STILL=
while kill -0 $KID 2>/dev/null; do
  if head -c 13 "$LINE" 2>/dev/null | grep -q '^locked \[ui\]' && ! flock -n "$LINE" true; then [[ -n "$STILL" ]] || { kill -STOP -$KID; STILL=1; }
  elif [[ -n "$STILL" ]]; then kill -CONT -$KID; STILL=; fi
  sleep 2 & wait $!
done 2>/dev/null
wait $KID; exit $?
