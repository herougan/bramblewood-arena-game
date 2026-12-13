#!/usr/bin/env python3
# 2026-12-13 (package CONSIST1, item 5; owner 12-13 22:34 "make sure to update everything"): canonical/map-intro-suggestions.json (UI30) for the
# MAPS3 order. The 21 Maps 0-40 without a row get one from the owner's Maps 0-40 table (canonical/map-skills.json featured, SKMAP1-1 / SKMAP2):
# each featured skill not suggested on an earlier map, by its card key (the carrier survey's key, tools/skmap2/survey_2026_12_13.js), with the
# map's list carriers counted; a row's "Map N" follows the map's current number (the old rows kept their FIELD3-era numbers).
#   python3 tools/consist1/intro_2026_12_13.py <survey.json> [--dry]
import json, re, sys
S = json.load(open(sys.argv[1])); DRY = '--dry' in sys.argv
P = 'canonical/map-intro-suggestions.json'; d = json.load(open(P, encoding='utf-8')); sug = d['suggestions']
MS = json.load(open('canonical/map-skills.json', encoding='utf-8'))['maps']
num = {mid: r['number'] for mid, r in MS.items() if r.get('number') is not None}
name = {mid: r['name'] for mid, r in MS.items()}
feats = {m['id']: m['feats'] for m in S['maps']}
# old rows: the "Map N" at the start of each why follows the map's number now
fixed = 0
for mid, rows in sug.items():
    if mid not in num: continue
    for r in rows:
        w = re.sub(r'^Map \d+, [^:]+:', 'Map %d, %s:' % (num[mid], name[mid]), r['why']); w = re.sub(r'^Map \d+(?=:)', 'Map %d' % num[mid], w)
        if w != r['why']: r['why'] = w; fixed += 1
# 2026-12-14 (CONSIST1, tests/ui30 #16): a rerun drops this script's own rows first, and a skill on any row (an earlier or a later map) or the
# map's own intro keyword is never picked again
for mid in [m for m, rows in sug.items() if rows and all('featured in the owner' in r['why'] for r in rows) or (not rows and m in num)]: del sug[mid]
kw = json.load(open('canonical/map-keywords.json', encoding='utf-8'))['keywords']
seen = {}
for mid in sorted(sug, key=lambda m: num.get(m, 999)):
    for r in sug[mid]: seen.setdefault(r['skill'], num.get(mid, 999))
added = []
for mid in sorted((m for m in num if num[m] <= 40), key=lambda m: num[m]):
    if mid in sug: continue
    rows = []
    for f in feats.get(mid, []):
        if not f['keys']: continue
        k = f['keys'][0]
        if k in seen or k == kw.get(mid): continue
        n = len(f['list']); rows.append({'skill': k, 'why': f"Map {num[mid]}, {name[mid]}: {f['name']}, featured in the owner's Maps 0-40 table ({n} card{'s' if n != 1 else ''} on the list)"})
        seen[k] = num[mid]
    sug[mid] = rows; added.append(f"{mid} ({num[mid]}): {', '.join(r['skill'] for r in rows) or 'none new'}")
ordered = dict(sorted(sug.items(), key=lambda kv: num.get(kv[0], 999)))
d['suggestions'] = ordered
if 'CONSIST1' not in d['_about']: d['_about'] = d['_about'].rstrip() + ' 2026-12-13 (CONSIST1): rows for the 21 Maps 0-40 that had none, from the owner\'s featured skills (canonical/map-skills.json); "Map N" follows MAPS3 (tools/consist1/intro_2026_12_13.py).'
print('why numbers fixed', fixed); print('\n'.join(added))
if not DRY:
    raw = open(P, encoding='utf-8').read()
    for ind in (1, 2):
        for asc in (False, True):
            if json.dumps(json.load(open(P, encoding='utf-8')), indent=ind, ensure_ascii=asc) + '\n' == raw:
                open(P, 'w', encoding='utf-8').write(json.dumps(d, indent=ind, ensure_ascii=asc) + '\n'); print('written'); sys.exit(0)
    open(P, 'w', encoding='utf-8').write(json.dumps(d, indent=1, ensure_ascii=False) + '\n'); print('written (indent 1)')
