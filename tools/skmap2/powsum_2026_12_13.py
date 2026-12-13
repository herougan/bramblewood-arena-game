#!/usr/bin/env python3
# 2026-12-13 (SKMAP2-CARDS): the latest card power read per card over this package's runs (docs/balance/skmap2/cardpow-*.json, in file order given),
# counted by verdict; owner cards and the fossils (intended-weak) listed apart.   python3 tools/skmap2/powsum_2026_12_13.py <out.json> <cardpow.json>...
import json, sys, collections
own = set(json.load(open('tools/pipeline/config.json'))['refit']['ownerCards'])
cards = {c['id']: c for c in json.load(open('canonical/cards.json'))}
last = {}
for f in sys.argv[2:]:
    for r in json.load(open(f))['rows']: last[r['id']] = dict(r, file=f.split('/')[-1])
rows = []
for i, r in last.items():
    c = cards.get(i, {}); stale = (c.get('attack'), c.get('health'), c.get('rarity')) != (r['attack'], r['health'], r['rarity'])
    rows.append({'id': i, 'verdict': r['verdict'], 'win': r['winRate'], 'band': r['band'], 'stats': f"{r['attack']}/{r['health']}", 'rarity': r['rarity'], 'file': r['file'], 'owner': i in own, 'stale': stale})
cnt = collections.Counter(r['verdict'] for r in rows if not r['owner'])
json.dump({'counts': cnt, 'rows': sorted(rows, key=lambda r: (r['verdict'], r['id']))}, open(sys.argv[1], 'w'), indent=1)
print('non-owner:', dict(cnt), '| owner out of band:', [r['id'] for r in rows if r['owner'] and r['verdict'] != 'ok'], '| stale reads:', [r['id'] for r in rows if r['stale']])
for r in sorted(rows, key=lambda r: r['verdict']):
    if r['verdict'] != 'ok' and not r['owner']: print(f"  {r['verdict']:8} {r['id']:26} {r['rarity']:9} {r['stats']:6} {r['win']} {r['band']}")
