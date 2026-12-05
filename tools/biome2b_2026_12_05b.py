#!/usr/bin/env python3
# 2026-12-05 (BIOME2-B): the FIELD3 entries of Maps 23 (Ice Hollow, 7 fights) and 34-36 (the river maps), then tools/field3_apply.py; the map layouts.
# Run after tools/biome2b_2026_12_05.js on a clean tree:  python3 tools/biome2b_2026_12_05b.py && python3 tools/field3_apply.py
import json, re
p = 'docs/design/field3-2026-12-01.json'
d = json.load(open(p, encoding='utf-8'))
d['23'] = {"mapId": "mi", "name": "The Ice Hollow", "pool": ["slippery", "dark", "freezing", "frozen"],
 "fights": {"17-A-1": ["slippery", "dark"], "17-A-2": ["freezing", "frozen"], "17-A-3": ["slippery", "freezing"], "17-A-5": ["dark", "frozen"], "17-A-6": ["slippery", "frozen"], "17-A-7": ["dark", "freezing"]},
 "boss": {"node": "17-A-4", "picks": ["slippery", "dark", "frozen"], "tuned": {"slippery": {"slippery": 50}}}}
d['34'] = {"mapId": "mwg", "name": "Waterfall Gorge", "pool": ["rapids", "slippery", "misty", "thunderstorm"],
 "fights": {"34-1": ["rapids", "slippery"], "34-2": ["misty", "thunderstorm"], "34-3": ["rapids", "misty"], "34-4": ["slippery", "thunderstorm"], "34-5": ["rapids", "thunderstorm"], "34-6": ["misty", "slippery"]},
 "boss": {"node": "34-7", "picks": ["rapids", "slippery", "thunderstorm"], "tuned": {"slippery": {"slippery": 50}}}}
d['35'] = {"mapId": "mbb", "name": "Bamboo Forest", "pool": ["undergrowth", "rain", "misty", "tangledRoots"],
 "fights": {"35-1": ["undergrowth", "misty"], "35-2": ["rain", "tangledRoots"], "35-3": ["undergrowth", "rain"], "35-4": ["tangledRoots", "misty"], "35-5": ["undergrowth", "tangledRoots"], "35-6": ["rain", "misty"]},
 "boss": {"node": "35-7", "picks": ["undergrowth", "rain", "tangledRoots"], "tuned": {"tangledRoots": {"count": 2}}}}
d['36'] = {"mapId": "mjr", "name": "Jungle River", "pool": ["rain", "thunderstorm", "tide", "tangledRoots"],
 "fights": {"36-1": ["rain", "tide"], "36-2": ["thunderstorm", "tangledRoots"], "36-3": ["rain", "tangledRoots"], "36-4": ["tide", "thunderstorm"], "36-5": ["rain", "thunderstorm"], "36-6": ["tide", "tangledRoots"]},
 "boss": {"node": "36-7", "picks": ["rain", "thunderstorm", "tide"], "tuned": {"thunderstorm": {"count": 2}}}}
open(p, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1))

p = 'canonical/map-layouts.json'
lines = open(p, encoding='utf-8').read().split('\n')
new = {
 'mwg': {"34-1": {"x": 8, "y": 20}, "34-2": {"x": 30, "y": 12}, "34-3": {"x": 55, "y": 22}, "34-4": {"x": 80, "y": 12}, "34-5": {"x": 92, "y": 45}, "34-6": {"x": 65, "y": 65}, "34-7": {"x": 30, "y": 82}},
 'mbb': {"35-1": {"x": 10, "y": 80}, "35-2": {"x": 28, "y": 55}, "35-3": {"x": 12, "y": 30}, "35-4": {"x": 40, "y": 15}, "35-5": {"x": 62, "y": 35}, "35-6": {"x": 85, "y": 20}, "35-7": {"x": 88, "y": 70}},
 'mjr': {"36-1": {"x": 8, "y": 50}, "36-2": {"x": 25, "y": 25}, "36-3": {"x": 45, "y": 48}, "36-4": {"x": 62, "y": 20}, "36-5": {"x": 80, "y": 42}, "36-6": {"x": 62, "y": 74}, "36-7": {"x": 30, "y": 82}},
 'mif': {"22-A-1": {"x": 15, "y": 70}, "22-A-2": {"x": 35, "y": 42}, "22-A-3": {"x": 55, "y": 66}, "22-A-4": {"x": 75, "y": 38}, "22-A-5": {"x": 88, "y": 70}, "~exit": {"x": 90, "y": 90}},
}
row = lambda k, d: '  ' + json.dumps(k) + ': ' + json.dumps(d, separators=(',', ':'), ensure_ascii=False)
res = []
for l in lines:
    m = re.match(r'  "(\w+)": (\{.*\})(,?)$', l)
    if m:
        k, dd = m.group(1), json.loads(m.group(2))
        if k == 'm4': dd['~sub:mjd'] = {"x": 75, "y": 88, "after": "8-8"}
        if k == 'm6': dd['~sub:mif'] = {"x": 66, "y": 56, "after": "17-1"}
        if k == 'mn':
            for nk, nd in new.items(): res.append((nk, nd))
        res.append((k, dd))
    else: res.append(l)
last = max(i for i, x in enumerate(res) if isinstance(x, tuple))
open(p, 'w', encoding='utf-8').write('\n'.join(row(x[0], x[1]) + (',' if i != last else '') if isinstance(x, tuple) else x for i, x in enumerate(res)))
json.load(open(p, encoding='utf-8'))
