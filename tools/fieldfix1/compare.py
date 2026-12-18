#!/usr/bin/env python3
# 2026-12-19 (package FIELDFIX1): the trial variants (docs/balance/fieldfix1/trials-*.json) beside the base and the first placement,
# one line a fight a variant touches: band, base win, after1 win, each variant's win and fields.
# Usage: python3 tools/fieldfix1/compare.py <trials.json> <seed> [prefix]
import json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
V = json.load(open(sys.argv[1])); seed = sys.argv[2]; pre = sys.argv[3] if len(sys.argv) > 3 else 'r'
rnd = os.path.basename(sys.argv[1]).split('-')[-1].split('.')[0]  # trials-r3.json -> r3
D = json.load(open(os.path.join(ROOT, 'docs/design/field3-2026-12-01.json')))
def load(t):
    m = {}; f = os.path.join(ROOT, f'docs/balance/skirmish-pass-{t}.jsonl')
    if os.path.exists(f):
        for l in open(f): r = json.loads(l); m[(r['map'], r['key'])] = r
    return m
base = load(f'fieldfix1-base-{seed}'); a1 = load(f'fieldfix1-after1-{seed}'); runs = {v['name']: load(f"fieldfix1-{rnd}{v['name']}-{seed}") for v in V}
keys = set()
for v in V:
    for num, fs in v['set'].items():
        e = D[num]
        for k in fs:
            if k != 'bossTuned': keys.add((e['mapId'], e['boss']['node'] if k == 'boss' else k, num))
def fset(v, num, k):
    fs = v['set'].get(num, {}); e = D[num]; kk = 'boss' if k == e['boss']['node'] else k
    return '+'.join(fs[kk]) if kk in fs else None
for mid, k, num in sorted(keys, key=lambda x: (int(x[2]), x[1])):
    b = base.get((mid, k))
    if not b: continue
    line = f"{num:>2} {mid:4} {k:6} ({b['lo']}-{b['hi']}) base {b['win']:5} a1 {a1.get((mid, k), {}).get('win', '-'):>5}"
    for v in V:
        r = runs[v['name']].get((mid, k)); fsx = fset(v, num, k)
        if r and fsx: line += f" | {v['name']} {r['win']:5} {fsx}"
    print(line)
