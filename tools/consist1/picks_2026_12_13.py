#!/usr/bin/env python3
# 2026-12-13 (package CONSIST1, item 4; owner 12-13 22:34 "make sure to update everything"): canonical/map-picks.json follows the lists again.
# The file is the owner's Map cards picks with the later list moves laid over them (MAPORDER1-A, tools/maporder1a_fold_2026_12_01.js); since then
# MAPEXEC1 / BIOME2 / SKMAP1-2 / MAPS3 / CONSIST1 moved cards without laying them over. Per map with a list (canonical/map-pools.json): yes = the list
# (the old Yes order kept, new list cards after), no = the old No picks that are not on the list; a map without a row (Map 11 and the 12 new maps,
# all lists from the owner's 12-13 table, SKMAP2) gets one. Side maps' rows (their submap lists) the same way. Prints what moved.
#   python3 tools/consist1/picks_2026_12_13.py [--dry]
import json, sys
DRY = '--dry' in sys.argv
P = 'canonical/map-picks.json'
picks = json.load(open(P, encoding='utf-8')); pools = json.load(open('canonical/map-pools.json', encoding='utf-8'))['maps']
lists = {}
for top, e in pools.items():
    lists[top] = list(e.get('cards') or [])
    for sm, l in (e.get('submaps') or {}).items(): lists.setdefault(sm, list(l))
rows = picks['maps']; changed = []
# new rows only for the main maps of Maps 0-40 without one (the audit's 16: Map 11 and Maps 22-37's twelve new maps + the Frozen Fjord etc.)
MS = json.load(open('canonical/map-skills.json', encoding='utf-8'))['maps']
NEW = {mid for mid, r in MS.items() if r.get('number') is not None and r['number'] <= 40}
for mid, l in lists.items():
    r = rows.get(mid)
    if r is None:
        if mid not in NEW: continue
        rows[mid] = {'yes': list(l), 'no': []}; changed.append(f'{mid}: new row, yes = its list ({len(l)})'); continue
    yes0, no0 = list(r.get('yes') or []), list(r.get('no') or [])
    yes = [x for x in yes0 if x in l] + [x for x in l if x not in yes0]
    no = [x for x in no0 if x not in l]
    if yes != yes0 or no != no0:
        out = [x for x in yes0 if x not in l]; add = [x for x in l if x not in yes0]; noOut = [x for x in no0 if x in l]
        changed.append(f'{mid}: yes -{out} +{add}' + (f'; no -{noOut}' if noOut else ''))
        r['yes'], r['no'] = yes, no
picks['_about'] = picks['_about'].rstrip() + ' 2026-12-13 (CONSIST1): the list moves since laid over again (tools/consist1/picks_2026_12_13.py): Yes = the list, No = the No picks off the list; rows for Map 11 and the twelve new maps.'
print(len(changed), 'rows changed'); [print('  ' + c) for c in changed]
if not DRY:
    # the file's layout: one line a map row
    rows_txt = ',\n'.join('  ' + json.dumps(k, ensure_ascii=False) + ': ' + json.dumps(v, ensure_ascii=False) for k, v in rows.items())
    top = ',\n'.join(' ' + json.dumps(k, ensure_ascii=False) + ': ' + json.dumps(v, ensure_ascii=False) for k, v in picks.items() if k != 'maps')
    open(P, 'w', encoding='utf-8').write('{\n' + top + ',\n "maps": {\n' + rows_txt + '\n }\n}\n')
