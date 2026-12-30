#!/usr/bin/env bash
# LOCAL TEST ONLY, never the live project. OPT2 (2026-12-31): proves supabase/proposed/20261231_opt2_wallet_ops.sql on a throwaway local Postgres 16:
# mock.sql (the live wallet table, its row rules and guards, fake rows), the proposal twice, checks.sql, four connections at once,
# the rollback. Needs /usr/lib/postgresql/16/bin and a "postgres" OS user (run as root). Prints "OPT2W PASS n/n" or the BAD lines.
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"; SQL="$HERE/../20261231_opt2_wallet_ops.sql"; BIN=/usr/lib/postgresql/16/bin
DIR="$(mktemp -d /tmp/opt2-XXXX)"; chown postgres:postgres "$DIR"; PORT=${OPT2_PG_PORT:-55472}
su postgres -s /bin/bash -c "$BIN/initdb -D $DIR/data -U postgres -A trust >/dev/null && $BIN/pg_ctl -D $DIR/data -o '-p $PORT -k $DIR' -l $DIR/pg.log start >/dev/null"
stop(){ su postgres -s /bin/bash -c "$BIN/pg_ctl -D $DIR/data -m immediate stop >/dev/null"; rm -rf "$DIR"; }; trap stop EXIT
P="psql -h $DIR -p $PORT -U postgres -X -q"; O="$DIR/out.txt"
$P -c "create database bw"; P="$P -d bw"
$P -v ON_ERROR_STOP=1 -f "$HERE/mock.sql" >/dev/null || { echo "mock failed"; exit 1; }
{ for i in 1 2; do $P -v ON_ERROR_STOP=1 -f "$SQL" >/dev/null 2>"$DIR/err" && echo "ok  applied ($i)" || { echo "BAD apply $i"; grep ERROR "$DIR/err"; }; done
  $P -f "$HERE/checks.sql" 2>&1 | grep -oE "(ok |BAD|ERROR:?) .*" | sed 's/^ERROR/BAD ERROR/'
  # two connections with 20 changes of their own, two more that both send the same 20, all at the same time
  $P -c "update public.player_currencies set gold = 0, wallet_epoch = 0 where profile_id = public.u(2); delete from public.gain_budgets"
  for k in 1 2 3 4; do ( for i in $(seq 1 20); do echo "begin; select set_config('request.jwt.claims', '{\"sub\":\"00000000-0000-0000-0000-000000000002\"}', true); set local role authenticated; select public.wallet_change_v1(('bbbbbbbb-0000-4000-800$(( k > 2 ? 0 : k ))-' || lpad('$i', 12, '0'))::uuid, '{\"gold\": 1}'); commit;"; done | $P -At >/dev/null 2>&1 ) & done; wait
  $P -At -c "select case when gold = 60 then 'ok  four connections at once: 60 different changes, 60 Leaves (20 were sent twice)' else 'BAD four connections at once: ' || gold end from public.player_currencies where profile_id = public.u(2)"
  $P -v ON_ERROR_STOP=1 -f "$HERE/../20261231_opt2_wallet_ops-rollback.sql" >/dev/null 2>&1 || echo "BAD rollback"
  $P -At -c "select case when count(*) = 0 then 'ok  rollback leaves nothing' else 'BAD rollback leaves the function' end from pg_proc where proname like 'wallet_change%'"
} | tee "$O"
n=$(grep -c '^ok' "$O"); b=$(grep -c '^BAD' "$O"); echo "OPT2W $([ "$b" = 0 ] && echo PASS || echo FAIL) $n/$((n + b))"
