#!/usr/bin/env python3
# 2026-12-05 (MAPORDER3, owner 12-05 12:06): the design records keyed by road number follow their maps to the new numbers
# (Long Grass 3 -> 16, Pebble Beach 4 -> 3, Lilypad Reach 6 -> 4, Maps 7-16 one earlier; Gannet Cliffs stays 5). mapId inside each entry is unchanged.
import json, os, re, collections
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MV = {3: 16, 4: 3, 6: 4, 7: 6, 8: 7, 9: 8, 10: 9, 11: 10, 12: 11, 13: 12, 14: 13, 15: 14, 16: 15}
def rk(d):
    out = collections.OrderedDict()
    items = [(MV.get(int(k), int(k)) if k.isdigit() else k, v) for k, v in d.items()]
    nums = sorted([(n, v) for n, v in items if isinstance(n, int)], key=lambda x: x[0])
    other = [(k, v) for k, v in items if not isinstance(k, int)]
    for k, v in other:
        if k.startswith('_') or k in ('mapId',): out[k] = v
    for n, v in nums: out[str(n)] = v
    for k, v in other:
        if k not in out: out[k] = v
    return out
def dump(p, d, **kw):
    open(os.path.join(ROOT, p), 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, **kw) + '\n')
def load(p): return json.load(open(os.path.join(ROOT, p), encoding='utf-8'), object_pairs_hook=collections.OrderedDict)
import sys
for p, sub in (('docs/design/field3-2026-12-01.json', None), ('docs/design/cardmap1-2026-11-30.json', None), ('docs/design/packs2-2026-12-01.json', ['skirmish', 'mapOnly'])):
    raw = open(os.path.join(ROOT, p), encoding='utf-8').read(); d = load(p)
    if sub is None: d = rk(d)
    else:
        for s in sub: d[s] = rk(d[s])
    print(p, 'indent' , raw[:3].replace('\n', '\\n'))
    open(os.path.join(ROOT, p + '.new'), 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=(1 if raw.startswith('{\n ') else None)) + '\n')
