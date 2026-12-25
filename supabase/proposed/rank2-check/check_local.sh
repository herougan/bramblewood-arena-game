#!/usr/bin/env bash
# LOCAL TEST ONLY, never the live project. RANK2 (2026-12-25): proves supabase/proposed/20261225_rank2.sql on a throwaway local Postgres 16:
# mock.sql (the live parts it touches, fake ids), the proposal twice, parity.js (random careers, SQL against bramblewood-rank.js), checks.sql,
# the rollback. Needs /usr/lib/postgresql/16/bin and a "postgres" OS user (run as root). Prints "RANK2 PASS n/n" or the BAD lines.
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"; SQL="$HERE/../20261225_rank2.sql"; BIN=/usr/lib/postgresql/16/bin
DIR="$(mktemp -d /tmp/rank2-XXXX)"; chown postgres:postgres "$DIR"; PORT=${RANK2_PG_PORT:-55467}
su postgres -s /bin/bash -c "$BIN/initdb -D $DIR/data -U postgres -A trust >/dev/null && $BIN/pg_ctl -D $DIR/data -o '-p $PORT -k $DIR' -l $DIR/pg.log start >/dev/null"
stop(){ su postgres -s /bin/bash -c "$BIN/pg_ctl -D $DIR/data -m immediate stop >/dev/null"; rm -rf "$DIR"; }; trap stop EXIT
P="psql -h $DIR -p $PORT -U postgres -X -q"; O="$DIR/out.txt"
$P -c "create database bw"; P="$P -d bw"
$P -v ON_ERROR_STOP=1 -f "$HERE/mock.sql" >/dev/null || { echo "mock failed"; exit 1; }
{ for i in 1 2; do $P -v ON_ERROR_STOP=1 -f "$SQL" >/dev/null 2>"$DIR/err" && echo "ok  applied ($i)" || { echo "BAD apply $i"; grep ERROR "$DIR/err"; }; done
  $P -At -c "update public.rank_config set limits = limits || '{\"free\":3,\"tuned\":1}'"; $P -v ON_ERROR_STOP=1 -f "$SQL" >/dev/null 2>&1; $P -At -c "select case when limits ? 'tuned' then 'ok  a re-run keeps what was tuned by hand' else 'BAD a re-run undid the tuning' end from public.rank_config"
  node "$HERE/parity.js" sql > "$DIR/steps.sql"; $P -f "$DIR/steps.sql" > "$DIR/par.txt" 2>&1; grep ERROR "$DIR/par.txt" | sed 's/^/BAD /'; node "$HERE/parity.js" cmp "$DIR/par.txt"
  $P -f "$HERE/checks.sql" 2>&1 | grep -oE "(ok |BAD|ERROR:?) .*" | sed 's/^ERROR/BAD ERROR/'
  $P -v ON_ERROR_STOP=1 -f "$HERE/../20261225_rank2-rollback.sql" >/dev/null 2>&1 || echo "BAD rollback"
  $P -At -c "select case when (select count(*) from pg_class where relnamespace = 'public'::regnamespace and relname ~ 'rank') + (select count(*) from pg_proc where pronamespace = 'public'::regnamespace and proname like 'rank%') + (select count(*) from pg_trigger where tgname = 'rank_live_done') = 0 then 'ok  rollback leaves nothing' else 'BAD rollback leaves something' end"
} | tee "$O"
n=$(grep -c '^ok' "$O"); b=$(grep -c '^BAD' "$O"); echo "RANK2 $([ "$b" = 0 ] && echo PASS || echo FAIL) $n/$((n + b))"
