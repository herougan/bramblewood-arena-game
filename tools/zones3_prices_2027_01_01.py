#!/usr/bin/env python3
# 2027-01-01 (package ZONES3): prices of the 24 zone skills and Disarm in canonical/skill-costs.json, from docs/balance/zones3/measures.json (the pipeline's
# measure, global context, brambles 15, 3 rounds unless the key says so). Not above 0 for sure = the 4-round floor named in FLOOR. One skill a line, in place.
#   python3 tools/zones3_prices_2027_01_01.py
import json, re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); P = os.path.join(R, 'canonical/skill-costs.json')
M = json.load(open(os.path.join(R, 'docs/balance/zones3/measures.json')))
CFG = json.load(open(os.path.join(R, 'docs/balance/zones3/prices.json')))  # {id: {scale, value, pow?, key, why}}
src = open(P, encoding='utf-8').read(); d = json.loads(src); have = {s['id'] for s in d['skills']}
rows = []
for i, r in CFG['skills'].items():
    m = M[r['key']]; o = {'id': i, 'scale': r['scale'], 'value': r['value']}
    if r.get('pow'): o['pow'] = r['pow']
    o.update(measuredS=round(m['m'], 2), measuredConf='high' if m['converged'] else 'low', measuredSE=round((m['hi'] - m['lo']) / 3.92, 2),
      measuredHow=f"2027-01-01 (ZONES3): tools/pipeline/run.sh measure --only-file docs/balance/zones3/items.json: {r['key']} {m['m']:.2f} [{m['lo']:.2f}, {m['hi']:.2f}] ({m['fights']} fights)", note=r['why'])
    rows.append('  ' + json.dumps(o, ensure_ascii=False, separators=(',', ':')))
    if i in have: src = re.sub(r'^  \{"id":"%s",.*?\}(,?)\n' % i, '', src, flags=re.M)
i = src.index('"skills": [') if '"skills": [' in src else src.index('"skills":['); j = src.index('[', i) + 1
src = src[:j] + '\n' + ',\n'.join(rows) + ',' + src[j:]
z = '"zoneLife": ' + json.dumps(CFG['zoneLife'], ensure_ascii=False)
src = re.sub(r'"zoneLife": \{.*?\},\n ', '', src); k = src.index('"skills"', 0); src = src[:k] + z + ',\n ' + src[k:]
json.loads(src); open(P, 'w', encoding='utf-8').write(src); print(len(rows), 'rows')
