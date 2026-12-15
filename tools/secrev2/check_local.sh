#!/usr/bin/env bash
# SECREV2 (2026-12-16): proves supabase/proposed/secrev2-2026-12-16.sql on a throwaway LOCAL Postgres 16 (never the live project).
# Loads tools/secrev2/mock.sql, runs tools/secrev2/checks.sql before and after applying the proposal (twice: idempotent), honest play,
# then the proposal's rollback lines. Every check prints one "SECREV2 ..." line. Needs /usr/lib/postgresql/16/bin and a "postgres" OS user.
set -u
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
SQL="$ROOT/supabase/proposed/secrev2-2026-12-16.sql"
BIN=/usr/lib/postgresql/16/bin
DIR="$(mktemp -d /tmp/secrev2-XXXX)"; chown postgres:postgres "$DIR"
PORT=55437
su postgres -s /bin/bash -c "$BIN/initdb -D $DIR/data -U postgres -A trust >/dev/null && $BIN/pg_ctl -D $DIR/data -o '-p $PORT -k $DIR' -l $DIR/pg.log start >/dev/null"
P="psql -h $DIR -p $PORT -U postgres -X -q"
$P -c "create database bw"
$P -d bw -v ON_ERROR_STOP=1 -f "$ROOT/tools/secrev2/mock.sql" >/dev/null || { echo "mock failed"; exit 1; }
show(){ grep -oE "(ERROR|NOTICE): .*" | sed -e 's/^ERROR:  SECREV2/SECREV2/' -e 's/^NOTICE:  /  notice: /'; }
echo "== before"; $P -d bw -f "$ROOT/tools/secrev2/checks.sql" 2>&1 | show
echo "== apply x2"; $P -d bw -v ON_ERROR_STOP=1 -f "$SQL" 2>&1 | grep -E "ERROR" ; $P -d bw -v ON_ERROR_STOP=1 -f "$SQL" >/dev/null 2>&1 && echo "applied twice: ok"
echo "== after"; $P -d bw -f "$ROOT/tools/secrev2/checks.sql" 2>&1 | show
echo "== normal play"; $P -d bw -f "$ROOT/tools/secrev2/normal_play.sql" 2>&1 | show
echo "== rollback"; sed -n '/^-- Rollback/,/^-- =====/p' "$SQL" | grep -E '^--   ' | sed 's/^--   //' > "$DIR/rollback.sql"
sed -n 's/^-- Rollback: //p' "$SQL" >> "$DIR/rollback.sql"
$P -d bw -v ON_ERROR_STOP=1 -f "$DIR/rollback.sql" >/dev/null 2>&1 && echo "rollback ok"
$P -d bw -At -c "select 'left after rollback: ' || (select count(*) from pg_trigger where tgname like 'secrev2_%') || ' triggers, ' || (select count(*) from pg_constraint where conname in ('profiles_display_name_len','match_history_log_size','player_decks_counts_size','raid_attempts_sizes','live_queue_sizes')) || ' checks, ' || (select count(*) from pg_policies where schemaname = 'realtime' and policyname like '%topic%') || ' topic policies'"
su postgres -s /bin/bash -c "$BIN/pg_ctl -D $DIR/data stop >/dev/null"; rm -rf "$DIR"
