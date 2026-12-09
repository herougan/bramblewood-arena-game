#!/usr/bin/env bash
# SECDB1 (2026-12-09): proves supabase/proposed/secdb1-2026-12-09.sql on a throwaway LOCAL Postgres 16 (never the live project).
# Loads mock_live_schema.sql (the live tables, policies, grants and function bodies the proposal touches, read 2026-12-09), runs the
# proposal's checks before and after applying it (twice: idempotent), the normal-play script, then the rollback blocks.
# Every check ends in a raised "SECDB1 ..." line: that is its result (and keeps it from committing). Needs /usr/lib/postgresql/16/bin
# and a "postgres" OS user. Usage: bash tools/secdb1/check_local.sh
set -u
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
SQL="$ROOT/supabase/proposed/secdb1-2026-12-09.sql"
BIN=/usr/lib/postgresql/16/bin
DIR="$(mktemp -d /tmp/secdb1-XXXX)"; chown postgres:postgres "$DIR"
PORT=55433
su postgres -s /bin/bash -c "$BIN/initdb -D $DIR/data -U postgres -A trust >/dev/null && $BIN/pg_ctl -D $DIR/data -o '-p $PORT -k $DIR' -l $DIR/pg.log start >/dev/null"
P="psql -h $DIR -p $PORT -U postgres -X -q"
$P -c "create database bw"
$P -d bw -v ON_ERROR_STOP=1 -f "$ROOT/tools/secdb1/mock_live_schema.sql" >/dev/null || { echo "mock failed"; exit 1; }
python3 -I "$ROOT/tools/secdb1/extract.py" checks "$SQL" > "$DIR/checks.sql"
python3 -I "$ROOT/tools/secdb1/extract.py" rollback "$SQL" > "$DIR/rollback.sql"
echo "== before (holes open; #9 has no v2 yet)"; $P -d bw -f "$DIR/checks.sql" 2>&1 | grep -E "ERROR" | sed 's/^psql:[^ ]* //'
echo "== apply x2"; $P -d bw -v ON_ERROR_STOP=1 -f "$SQL" 2>&1 | grep -E "SECDB1|ERROR"; $P -d bw -v ON_ERROR_STOP=1 -f "$SQL" >/dev/null 2>&1 && echo "second run ok"
echo "== after"; $P -d bw -f "$DIR/checks.sql" 2>&1 | grep -E "ERROR" | sed 's/^psql:[^ ]* //'
echo "== normal play"; $P -d bw -f "$ROOT/tools/secdb1/normal_play.sql" 2>&1 | grep -E "ERROR" | sed 's/^psql:[^ ]* //'
echo "== rollback"; $P -d bw -v ON_ERROR_STOP=1 -f "$DIR/rollback.sql" >/dev/null 2>&1 && echo "rollback ok"
$P -d bw -At -c "select 'guards left: ' || count(*) from pg_trigger where tgname in ('guard_raid_attempt','guard_card_unlock_write')"
su postgres -s /bin/bash -c "$BIN/pg_ctl -D $DIR/data stop >/dev/null"; rm -rf "$DIR"
