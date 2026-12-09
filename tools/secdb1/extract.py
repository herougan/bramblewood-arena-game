"""SECDB1 (2026-12-09): print the commented check DO blocks ("checks") or rollback blocks ("rollback") of
supabase/proposed/secdb1-2026-12-09.sql, uncommented, so tools/secdb1/check_local.sh runs exactly the text the owner approves.
Usage: python3 -I tools/secdb1/extract.py checks|rollback <sql file>"""
import re
import sys

mode, path = sys.argv[1], sys.argv[2]
lines = open(path, encoding='utf8').read().split('\n')
out, grab = [], False
for line in lines:
    if mode == 'checks' and re.match(r'^-- Check \((rolled back|writes nothing|creates nothing)', line):
        grab = True
        continue
    if mode == 'rollback' and line.startswith('-- Rollback') and 'per table' not in line and 'none needed' not in line:
        grab = True
        continue
    if grab:
        if not line.startswith('--   '):
            grab = False
            continue
        body = line[5:]
        if body.startswith('find_ranked_match: the body above'):
            continue  # a prose step of #9's rollback
        out.append(body)
        if mode == 'checks' and body.strip() == 'end $$;':
            out.append('')
            grab = False
print('\n'.join(out))
