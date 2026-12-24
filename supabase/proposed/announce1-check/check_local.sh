#!/usr/bin/env bash
# LOCAL TEST ONLY, never the live project. ANNOUNCE1 (2026-12-24, review fixes ANNOUNCE1B): proves supabase/proposed/20261224_announce1.sql on
# a throwaway local Postgres 16: loads mock.sql (the live definitions read 2026-12-24, anti-cheat tier 1 grants included, fake ids), applies the
# proposal twice, runs checks.sql and compares each line with EXPECT below, re-applies with another default word (and a bad one), then the
# rollback. Needs /usr/lib/postgresql/16/bin and a "postgres" OS user (run as root). Prints "ANNOUNCE1 PASS n/n" or the failing lines.
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
SQL="$HERE/../20261224_announce1.sql"
BIN=/usr/lib/postgresql/16/bin
DIR="$(mktemp -d /tmp/announce1-XXXX)"; chown postgres:postgres "$DIR"
PORT=${ANNOUNCE1_PG_PORT:-55461}
su postgres -s /bin/bash -c "$BIN/initdb -D $DIR/data -U postgres -A trust >/dev/null && $BIN/pg_ctl -D $DIR/data -o '-p $PORT -k $DIR' -l $DIR/pg.log start >/dev/null"
P="psql -h $DIR -p $PORT -U postgres -X -q"
stop(){ su postgres -s /bin/bash -c "$BIN/pg_ctl -D $DIR/data stop >/dev/null"; rm -rf "$DIR"; }
$P -c "create database bw"
$P -d bw -v ON_ERROR_STOP=1 -f "$HERE/mock.sql" >/dev/null || { echo "mock failed"; stop; exit 1; }
echo "== apply x2"
$P -d bw -v ON_ERROR_STOP=1 -f "$SQL" 2>&1 | grep -E "ERROR"; $P -d bw -v ON_ERROR_STOP=1 -f "$SQL" >/dev/null 2>&1 && echo "applied twice: ok"
$P -d bw -At -c "select 'catalog rows ' || count(*) || ', default ' || (select column_default from information_schema.columns where table_name = 'profiles' and column_name = 'announce') from public.announce_catalog"
echo "== checks"
OUT="$DIR/out.txt"; $P -d bw -At -F ' | ' -f "$HERE/checks.sql" > "$OUT" 2>&1
python3 -I - "$OUT" <<'PY'
import re, sys
EXPECT = {  # id: substrings the result must hold ("ERROR..." = the statement after the label must fail that way)
 't00': ['all'], 't01': ['"ok": true', '"scope": "all"'], 't02': ['dup'], 't03': ['unknown'], 't04': ['"old"'], 't05': ['not_yet'],
 't06': ['unknown'], 't06b': ['unknown'], 't07': ['not_yet'], 't08': ['"ok": true'], 't09': ['unknown'], 't10': ['"ok": true'],
 't11': ['rate'], 't12': ['unknown'], 't13': ['unknown'], 't13b': ['unknown'], 't14': ['ERROR:  permission denied'],
 't15': ['ERROR:  permission denied'], 't15b': ['Mossback'], 't15c': ['8'], 't16': ['{"color": "acorn", "title": "newcomer", "character": "otter"}'],
 't17': ['1'], 't17b': ['ERROR:  permission denied'], 't20': ['3'], 't21': ['3'], 't22': ['0'], 't22b': ['0'], 't22c': ['t'], 't23': ['0'],
 't24': ['sign_in'], 't25': ['3'], 't26': ['0'], 't27': ['3'], 't28': ['0'], 't29': ['3'], 't30': ['"off"'], 't31': ['ERROR:  new row for relation "profiles" violates check constraint'],
 't32': ['2'], 't33': ['ERROR:  permission denied'], 't34': ['ERROR:  permission denied'], 't34b': ['ERROR:  permission denied'],
 't35': ['ERROR:  permission denied'], 't36': ['ERROR:  permission denied'], 't40': ['"old"'], 't41': ['not_yet'], 't42': ['held'], 't43': ['unknown'],
 't50': ['0'], 't51': ['"ok": true', '"scope": "friends"'], 't51b': ['Woodland Warrior'], 't52': ['0'], 't53': ['0'], 't54': ['1'],
}
lines = open(sys.argv[1]).read().splitlines(); got = {}
for i, l in enumerate(lines):
    m = re.match(r'^(t\d+[a-z]?) ', l)
    if not m: continue
    res = l.split(' | ', 1)[1].strip() if ' | ' in l else (lines[i + 1] if i + 1 < len(lines) else '')
    got[m.group(1)] = (l.split(' | ', 1)[0].strip(), res)
bad = []
for k, want in EXPECT.items():
    label, res = got.get(k, (k, '(missing)'))
    ok = all(w in res for w in want) and (want[0].startswith('ERROR') or 'ERROR' not in res) and (res.strip() == want[0] if len(want[0]) <= 2 and not want[0].startswith('"') else True)
    print(('ok   ' if ok else 'FAIL ') + label + ' | ' + res[:110])
    if not ok: bad.append(k)
extra = [l for l in lines if 'ERROR' in l and not any(e in got and got[e][1] == l for e in EXPECT)]
for l in extra: print('UNEXPECTED ' + l); bad.append(l)
print('ANNOUNCE1 %s %d/%d' % ('PASS' if not bad else 'FAIL', len(EXPECT) - len([b for b in bad if b in EXPECT]), len(EXPECT)))
PY
echo "== default word: re-run with 'friends', then a bad word"
sed "s/w text := 'all';/w text := 'friends';/" "$SQL" > "$DIR/friends.sql"; sed "s/w text := 'all';/w text := 'loud';/" "$SQL" > "$DIR/bad.sql"
$P -d bw -v ON_ERROR_STOP=1 -f "$DIR/friends.sql" >/dev/null 2>&1 && echo "re-run with friends: ok"
$P -d bw -At -c "select 'default now ' || (select column_default from information_schema.columns where table_name = 'profiles' and column_name = 'announce') || ', existing rows ' || string_agg(distinct announce, ',') from public.profiles"
$P -d bw -v ON_ERROR_STOP=1 -f "$DIR/bad.sql" 2>&1 | grep -oE "ERROR: .*" | head -1
$P -d bw -At -c "select 'after bad word: default ' || (select column_default from information_schema.columns where table_name = 'profiles' and column_name = 'announce')"
echo "== rollback"
sed -n '/^-- Rollback:/,$p' "$SQL" | sed -n 's/^--   //p' > "$DIR/rollback.sql"
$P -d bw -v ON_ERROR_STOP=1 -f "$DIR/rollback.sql" >/dev/null 2>&1 && echo "rollback ok"
$P -d bw -At -c "select 'after rollback: tables ' || (select count(*) from pg_tables where tablename like 'announce%') || ', functions ' || (select count(*) from pg_proc where proname like 'announce%') || ', column ' || (select count(*) from information_schema.columns where table_name = 'profiles' and column_name = 'announce') || ', counters ' || (select count(*) from public.gain_budgets where bucket like 'announce%')"
stop
