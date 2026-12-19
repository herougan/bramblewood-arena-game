#!/usr/bin/env python3
# 2026-12-19 (package FIELDFIX1): writes one trial variant (docs/balance/fieldfix1/trials-*.json, by name) over the design file and
# rebuilds canonical/map-fields.json, for a measure on the scratch branch (never committed to the package branch).
# Usage: python3 tools/fieldfix1/variant.py <trials.json> <name>
import json, os, sys, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'docs/design/field3-2026-12-01.json')
v = next(x for x in json.load(open(sys.argv[1])) if x['name'] == sys.argv[2])
d = json.load(open(SRC, encoding='utf-8'))
for num, fs in v['set'].items():
    e = d[num]
    for k, ids in fs.items():
        if k == 'bossTuned': e['boss']['tuned'] = ids; continue  # a boss's tunes, set outright ({} = none)
        if k == 'boss': e['boss']['picks'] = ids; e['boss']['tuned'] = {f: t for f, t in e['boss']['tuned'].items() if f in ids}
        else: e['fights'][k] = ids
        e['pool'] += [f for f in ids if f not in e['pool']]
open(SRC, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
subprocess.check_call(['python3', os.path.join(ROOT, 'tools/field3_apply.py')])
