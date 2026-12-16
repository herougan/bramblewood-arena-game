#!/usr/bin/env bash
# SAVEFAST1 (2026-12-16): proves supabase/proposed/savefast1-2026-12-16.sql on a throwaway LOCAL Postgres 16 (never the live project), as SECREV2's kit.
# Loads tools/savefast1/mock.sql, runs checks.sql before and after applying the proposal (twice: idempotent), prints the before / after plans and
# request sizes (plans.sql), then the proposal's rollback line. Needs /usr/lib/postgresql/16/bin and a "postgres" OS user.
set -u
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
SQL="$ROOT/supabase/proposed/savefast1-2026-12-16.sql"
BIN=/usr/lib/postgresql/16/bin
DIR="$(mktemp -d /tmp/savefast1-XXXX)"; chown postgres:postgres "$DIR"; chmod 755 "$DIR"
PORT=55438
su postgres -s /bin/bash -c "$BIN/initdb -D $DIR/data -U postgres -A trust >/dev/null && $BIN/pg_ctl -D $DIR/data -o '-p $PORT -k $DIR' -l $DIR/pg.log start >/dev/null"
P="psql -h $DIR -p $PORT -U postgres -X -q"
$P -c "create database bw"
$P -d bw -v ON_ERROR_STOP=1 -f "$ROOT/tools/savefast1/mock.sql" >/dev/null || { echo "mock failed"; exit 1; }
show(){ grep -oE "SAVEFAST1 .*" ; }
echo "== before"; $P -d bw -At -f "$ROOT/tools/savefast1/checks.sql" 2>&1 | show
echo "== apply x2"; $P -d bw -v ON_ERROR_STOP=1 -f "$SQL" 2>&1 | grep -E "ERROR"; $P -d bw -v ON_ERROR_STOP=1 -f "$SQL" >/dev/null 2>&1 && echo "applied twice: ok"
echo "== after"; $P -d bw -At -f "$ROOT/tools/savefast1/checks.sql" 2>&1 | show
echo "== plans"; $P -d bw -At -f "$ROOT/tools/savefast1/plans.sql" 2>&1 | grep -v "^set_config\|^$"
echo "== rollback"; sed -n 's/^-- Rollback: //p' "$SQL" > "$DIR/rollback.sql"
$P -d bw -v ON_ERROR_STOP=1 -f "$DIR/rollback.sql" >/dev/null 2>&1 && echo "rollback ok"
$P -d bw -At -c "select 'left after rollback: ' || count(*) || ' progress_patch_v2' from pg_proc where proname = 'progress_patch_v2'"
su postgres -s /bin/bash -c "$BIN/pg_ctl -D $DIR/data stop >/dev/null"; rm -rf "$DIR"
