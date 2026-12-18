# ROAD4160: python3 pick.py <base A tag> <round,...> <out.json> [prev picks.json]: per fight the A 400 trial closest to target, kept if it closes
# |gap| on A by 2+ against the base A (or the previous pick's A); a pick carries its deck, Shield override and move tag
import json, sys
import os
B = os.environ.get('B', 'docs/balance/'); W = os.environ.get('W', './')  # rows dir, work dir
base = {r['map'] + ':' + r['key']: r for r in map(json.loads, open(B + 'skirmish-pass-%s.jsonl' % sys.argv[1]))}
prev = json.load(open(W + sys.argv[4])) if len(sys.argv) > 4 else {}
rows = []
for rnd in sys.argv[2].split(','): rows += [json.loads(l) for l in open(B + 'road4160-%s.jsonl' % rnd)]
by = {}
for r in rows:
    if r.get('games', 400) >= 400 and r['trial'] != 0: by.setdefault(r['map'] + ':' + r['key'], []).append(r)
out = dict(prev)
for fk, rs in sorted(by.items(), key=lambda kv: kv[1][0]['code']):
    b = base[fk]; t = b['target']; cur = prev.get(fk); a_now = cur['a'] if cur else b['win']
    best = min(rs, key=lambda r: (abs(r['win'] - t), r['trial']))
    keep = abs(best['win'] - t) <= abs(a_now - t) - 2
    print('%-12s %-6s t %5.1f [%4.1f-%4.1f] A now %5.1f -> best %5.1f %s  [%s] (%d trials)' % (fk, b['code'], t, b['lo'], b['hi'], a_now, best['win'], 'KEEP' if keep else 'no', best['move'][:60], len(rs)))
    if keep: out[fk] = {'code': b['code'], 'deck': best['deck'], 'shieldOverride': best.get('ovr'), 'tag': best['move'], 'a0': b['win'], 'a': best['win'], 'target': t, 'lo': b['lo'], 'hi': b['hi'], 'round': best['rnd'], 'trial': best['trial'], 'deck0': cur['deck0'] if cur else b['deck']}
json.dump(out, open(W + sys.argv[3], 'w'), indent=0)
print('picks', len(out))
