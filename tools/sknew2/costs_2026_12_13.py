#!/usr/bin/env python3
# SKNEW2 (2026-12-13): the measured prices into canonical/skill-costs.json (owner 2026-12-06 11:43: measured skill prices apply without asking).
# Reads docs/balance/pipeline/measures.json (global context, bramble 15, the canon's vanilla carriers). One row per item; the old price kept as sknew2Was.
# Dry is a terrain skill (heat fields): priced on its home map, never lowered from the global reading by the tool (PRICEMC1-1's rule), so its row only
# records the readings. Run from the repo root: python3 tools/sknew2/costs_2026_12_13.py
import json, re, sys
P = 'canonical/skill-costs.json'
M = json.load(open('docs/balance/pipeline/measures.json'))['results']
AT = '2026-12-13 (package SKNEW2, owner 2026-12-06 11:43: measured skill prices apply without asking)'
def meas(key):
    r = M[key]; s = r['stages'][-1]; return r, s
def how(key, n, scale):
    r, s = meas(key)
    return (f"2026-12-13 (SKNEW2): tools/pipeline/run.sh measure --skills {key.split('|')[1]} (ad hoc item; the canon's vanilla carriers, bramble 15, "
            f"{'global context' if key.startswith('global') else key.split('|')[0] + ' context'}): worth {s['m']} [{s['lo']}, {s['hi']}] at {s['fights']} fights"
            + ("" if scale == 'fixed' else f"; value = worth / N (N {n})"))
# id -> (measure key, N, scale, extra fields)
ITEMS = {
    'wet':           ('global|wet=1', 1, 'fixed', {}),
    'sweepWide':     ('global|sweepWide=1', 1, 'n', {}),
    'excavate':      ('global|excavate=1', 1, 'n', {}),
    'counterattack': ('global|counterattack=1', 1, 'fixed', {}),
    'blind':         ('global|blind=1', 1, 'n', {'label': 'Blind', 'ownerSet': False}),
    'bludgeon':      ('global|bludgeon=1', 1, 'fixed', {}),
    'immolation':    ('global|immolation=1', 1, 'n', {}),
}
OVERRIDE = json.loads(sys.argv[1]) if len(sys.argv) > 1 else {}   # {"id": {"value": v, "pow": p, "why": "..."}}
s = open(P).read()
def row_of(i):
    m = re.search(r'^  \{"id":"' + re.escape(i) + r'".*$', s, re.M); return m
for i, (key, n, scale, extra) in ITEMS.items():
    m = row_of(i); assert m, i
    line = m.group(0); trail = ',' if line.endswith(',') else ''; r = json.loads(line.rstrip(','))
    _, st = meas(key); val = round(st['m'] / n, 2)
    o = OVERRIDE.get(i, {}); val = o.get('value', val)
    was = {k: r[k] for k in ('scale', 'value', 'pow') if k in r}
    r.update({'scale': scale, 'value': val, 'theoretical': False, 'measuredS': round(st['m'], 2), 'measuredConf': 'high' if (st['hi'] - st['lo']) / 3.92 <= 0.35 else 'low',
              'measuredSE': round((st['hi'] - st['lo']) / 3.92, 2), 'measuredHow': how(key, n, scale) + (('; ' + o['why']) if o.get('why') else ''), 'appliedAt': AT, 'sknew2Was': was})
    if 'pow' in o: r['pow'] = o['pow']
    elif 'pow' in r and scale != 'n': del r['pow']
    r.update(extra)
    s = s.replace(line, '  ' + json.dumps(r, ensure_ascii=False, separators=(',', ':')) + trail)
# Dry: readings recorded, price kept (a terrain skill: its home map's reading)
m = row_of('dry'); line = m.group(0); trail = ',' if line.endswith(',') else ''; r = json.loads(line.rstrip(','))
r['sknew2'] = OVERRIDE.get('dry', {}).get('why', '')
s = s.replace(line, '  ' + json.dumps(r, ensure_ascii=False, separators=(',', ':')) + trail)
open(P, 'w').write(s); json.load(open(P)); print('ok')
