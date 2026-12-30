#!/usr/bin/env bash
# LOCAL TEST ONLY, never the live project. OPT2 (2026-12-30): proves supabase/proposed/20261230_opt2_start_up.sql on a throwaway local Postgres 16:
# mock.sql (the live tables and row rules it reads, fake rows), the proposal twice, parity.js (versions, SQL against bramblewood-start.js), checks.sql,
# the rollback. Needs /usr/lib/postgresql/16/bin and a "postgres" OS user (run as root). Prints "OPT2 PASS n/n" or the BAD lines.
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"; SQL="$HERE/../20261230_opt2_start_up.sql"; BIN=/usr/lib/postgresql/16/bin
DIR="$(mktemp -d /tmp/opt2-XXXX)"; chown postgres:postgres "$DIR"; PORT=${OPT2_PG_PORT:-55471}
su postgres -s /bin/bash -c "$BIN/initdb -D $DIR/data -U postgres -A trust >/dev/null && $BIN/pg_ctl -D $DIR/data -o '-p $PORT -k $DIR' -l $DIR/pg.log start >/dev/null"
stop(){ su postgres -s /bin/bash -c "$BIN/pg_ctl -D $DIR/data -m immediate stop >/dev/null"; rm -rf "$DIR"; }; trap stop EXIT
P="psql -h $DIR -p $PORT -U postgres -X -q"; O="$DIR/out.txt"
$P -c "create database bw"; P="$P -d bw"
$P -v ON_ERROR_STOP=1 -f "$HERE/mock.sql" >/dev/null || { echo "mock failed"; exit 1; }
{ for i in 1 2; do $P -v ON_ERROR_STOP=1 -f "$SQL" >/dev/null 2>"$DIR/err" && echo "ok  applied ($i)" || { echo "BAD apply $i"; grep ERROR "$DIR/err"; }; done
  $P -f "$HERE/checks.sql" 2>&1 | grep -oE "(ok |BAD|ERROR:?) .*" | sed 's/^ERROR/BAD ERROR/'
  node "$HERE/parity.js" sql > "$DIR/steps.sql"; $P -At -f "$DIR/steps.sql" > "$DIR/par.txt" 2>&1; grep ERROR "$DIR/par.txt" | sed 's/^/BAD /'; node "$HERE/parity.js" cmp "$DIR/par.txt"
  $P -v ON_ERROR_STOP=1 -f "$HERE/../20261230_opt2_start_up-rollback.sql" >/dev/null 2>&1 || echo "BAD rollback"
  $P -At -c "select case when count(*) = 0 then 'ok  rollback leaves nothing' else 'BAD rollback leaves the function' end from pg_proc where proname like 'start_up%'"
} | tee "$O"
n=$(grep -c '^ok' "$O"); b=$(grep -c '^BAD' "$O"); echo "OPT2 $([ "$b" = 0 ] && echo PASS || echo FAIL) $n/$((n + b))"
