#!/usr/bin/env python3
# 2026-12-12 (MAPS2): data files for the six new maps: empty map-pools / picks entries, layouts copied from a neighbour (fight positions), map-fields numbers.
import json, collections
S = '2026-12-12 MAPS2'
OD = collections.OrderedDict
NEW = {'mtg': ('Tranquil Glade', 25, 'mh', 11), 'mcm': ('The Caravan Market', 26, 'mjr', 29), 'mrf': ('The River Fort', 27, 'mjr', 30),
       'mdd': ('Deep Jungle: Dusk', 28, 'mjr', 34), 'msf': ('The Strangler Fig', 29, 'mjr', 35), 'msn': ('Storm Night', 30, 'mjr', 36)}
def load(p): return json.load(open(p, encoding='utf-8'), object_pairs_hook=OD)
# map-layouts.json: one line a map; fight positions copied from the neighbour (same count), keys renamed; no ~spot / ~sub rows
p = 'canonical/map-layouts.json'; d = load(p); lines = open(p, encoding='utf-8').read().split('\n')
add = []
for mid, (name, pre, src, n) in NEW.items():
    tpl = [(k, v) for k, v in d['maps'][src].items() if not k.startswith('~')]
    add.append('  "%s": %s,' % (mid, json.dumps(OD(('%s-%d' % (pre, i + 1), v) for i, (k, v) in enumerate(tpl)), separators=(',', ':'))))
i = max(j for j, l in enumerate(lines) if l.startswith('  "tw":'))
lines[i] = lines[i] + ','; lines[i + 1:i + 1] = [x.rstrip(',') if k == len(add) - 1 else x for k, x in enumerate(add)]
t = '\n'.join(lines).replace('are folded', 'are folded', 1)
open(p, 'w', encoding='utf-8').write(t)
json.load(open(p, encoding='utf-8'))
# map-pools.json: empty entries (the next package fills them), a note
p = 'canonical/map-pools.json'; d = load(p)
for mid in NEW: d['maps'].setdefault(mid, OD([('cards', []), ('submaps', OD()), ('special', [])]))
d['_changes'].append(f'{S}: six new maps with empty lists (mtg Map 11 Tranquil Glade, mcm 29, mrf 30, mdd 34, msf 35, msn 36); the Maps 0-40 order, lists travel with their maps')
open(p, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
# map-picks.json: none (a map without a row has no picks)
# map-fields.json: each entry's "map" number follows its map; the three Deep Jungle placeholders (r19 / r20 / r21) become mdd / msf / msn; r22 (Deep Jungle 4) is dropped
NUM = json.load(open('/tmp/newnum.json'))
p = 'canonical/map-fields.json'; d = load(p)
mp = d['maps']; ren = {'r19': 'mdd', 'r20': 'msf', 'r21': 'msn'}
out = OD()
for k, v in mp.items():
    if k in ('r18', 'r22'): continue
    nk = ren.get(k, k)
    if nk in NUM: v['map'] = NUM[nk]
    out[nk] = v
for mid, (name, pre, src, n) in NEW.items():
    if mid not in out: out[mid] = OD([('map', n), ('name', name), ('pool', []), ('fights', OD()), ('pending', True)])
    else: out[mid]['name'] = name
d['maps'] = OD(sorted(out.items(), key=lambda kv: (kv[1].get('map', 999), kv[0])))
open(p, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
print('ok')
