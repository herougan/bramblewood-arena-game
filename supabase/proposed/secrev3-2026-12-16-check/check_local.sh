#!/usr/bin/env bash
# LOCAL TEST ONLY, never the live project. SECREV3 (2026-12-16): proves supabase/proposed/secrev3-2026-12-16.sql on a throwaway local
# Postgres 16: loads mock.sql (the live definitions of 2026-12-16, fake ids), runs checks.sql before and after applying the proposal
# (twice: idempotent), honest play, then the rollback file and the checks once more. Every check prints one "SECREV3 ..." line.
# Needs /usr/lib/postgresql/16/bin and a "postgres" OS user (run as root).
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
SQL="$HERE/../secrev3-2026-12-16.sql"; RB="$HERE/../secrev3-2026-12-16-rollback.sql"
BIN=/usr/lib/postgresql/16/bin
DIR="$(mktemp -d /tmp/secrev3-XXXX)"; chown postgres:postgres "$DIR"
PORT=${SECREV3_PG_PORT:-55438}
su postgres -s /bin/bash -c "$BIN/initdb -D $DIR/data -U postgres -A trust >/dev/null && $BIN/pg_ctl -D $DIR/data -o '-p $PORT -k $DIR' -l $DIR/pg.log start >/dev/null"
P="psql -h $DIR -p $PORT -U postgres -X -q"
$P -c "create database bw"
$P -d bw -v ON_ERROR_STOP=1 -f "$HERE/mock.sql" >/dev/null || { echo "mock failed"; su postgres -s /bin/bash -c "$BIN/pg_ctl -D $DIR/data stop >/dev/null"; rm -rf "$DIR"; exit 1; }
show(){ grep -oE "(ERROR|NOTICE): .*" | sed -e 's/^ERROR:  SECREV3/SECREV3/' -e 's/^NOTICE:  /  notice: /'; }
echo "== before"; $P -d bw -f "$HERE/checks.sql" 2>&1 | show
echo "== apply x2"; $P -d bw -v ON_ERROR_STOP=1 -f "$SQL" 2>&1 | grep -E "ERROR"; $P -d bw -v ON_ERROR_STOP=1 -f "$SQL" >/dev/null 2>&1 && echo "applied twice: ok"
echo "== after"; $P -d bw -f "$HERE/checks.sql" 2>&1 | show
echo "== normal play"; $P -d bw -f "$HERE/normal_play.sql" 2>&1 | show
echo "== rollback"
# an active escrow listing first, so the rollback has a copy to hand back
$P -d bw -At -c "set request.jwt.claims = '{\"sub\":\"00000000-0000-0000-0000-000000000001\"}'; select 'listed ' || (public.create_listing_v3('otter-kit', false, 9, 'gold', 'cB')).card_id;
  select 'seller copies before rollback: ' || jsonb_array_length(copies) from public.player_card_unlocks where profile_id = '00000000-0000-0000-0000-000000000001' and card_id = 'otter-kit';" 2>&1
$P -d bw -v ON_ERROR_STOP=1 -f "$RB" >/dev/null 2>&1 && echo "rollback ok"
$P -d bw -At -c "select 'after rollback: seller copies ' || (select jsonb_array_length(copies) from public.player_card_unlocks where profile_id = '00000000-0000-0000-0000-000000000001' and card_id = 'otter-kit')
  || ', escrow column ' || (select count(*) from information_schema.columns where table_name = 'market_listings' and column_name = 'escrow')
  || ', new functions ' || (select count(*) from pg_proc where proname in ('create_listing_v3', 'market_copy_put', 'dispute_live_match'))
  || ', active listings ' || (select count(*) from public.market_listings where status = 'active')"
echo "== after rollback"; $P -d bw -f "$HERE/checks.sql" 2>&1 | show
su postgres -s /bin/bash -c "$BIN/pg_ctl -D $DIR/data stop >/dev/null"; rm -rf "$DIR"
