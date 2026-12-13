#!/usr/bin/env python3
# 2026-12-13 (MAPS3): data files for the twelve new maps: layouts copied from the template neighbour (fight positions), empty map-pools entries, map-fields numbers
# (every row follows its map) and the renamed maps' names. Run once from the repo root after tools/maps3_2026_12_13.js (it wrote /tmp/maps3_*.json).
import json, collections
S = '2026-12-13 MAPS3'
OD = collections.OrderedDict
TPL = {'mfs': 'mt', 'mtp': 'mp', 'msr': 'mc', 'mcq': 'mbb', 'mbs': 'mrf', 'mpc': 'md', 'mdv': 'm3', 'mtr': 'mw', 'mbc': 'ml', 'mkf': 'mk', 'mbk': 'mcm', 'mfj': 'mp'}
NEW = json.load(open('/tmp/maps3_new.json')); NUM = json.load(open('/tmp/maps3_newnum.json')); REN = json.load(open('/tmp/maps3_ren.json'))
def load(p): return json.load(open(p, encoding='utf-8'), object_pairs_hook=OD)
# map-layouts.json: one line a map
p = 'canonical/map-layouts.json'; d = load(p); lines = open(p, encoding='utf-8').read().split('\n'); add = []
for mid, v in NEW.items():
    tpl = [(k, x) for k, x in d['maps'][TPL[mid]].items() if not k.startswith('~') and k != 'ambush'][:7]  # the template's seven fight spots (not the ambush)
    assert len(tpl) == len(v['keys']), mid
    add.append('  "%s": %s,' % (mid, json.dumps(OD((k, tpl[i][1]) for i, k in enumerate(v['keys'])), separators=(',', ':'))))
i = max(j for j, l in enumerate(lines) if l.startswith('  "'))
lines[i] = lines[i] + ','; lines[i + 1:i + 1] = [x.rstrip(',') if k == len(add) - 1 else x for k, x in enumerate(add)]
open(p, 'w', encoding='utf-8').write('\n'.join(lines)); load(p)
# map-pools.json: empty entries for the card package
p = 'canonical/map-pools.json'; d = load(p)
for mid in NEW: d['maps'].setdefault(mid, OD([('cards', []), ('submaps', OD()), ('special', [])]))
d['_changes'].append(f'{S}: twelve new maps with empty lists (Maps 22 mfs, 23 mtp, 25 msr, 26 mcq, 27 mbs, 28 mpc, 29 mdv, 30 mtr, 31 mbc, 33 mkf, 36 mbk, 37 mfj); Maps 21-40 follow the owner table, 13 maps move after Map 40 with their lists')
open(p, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
# map-fields.json: "map" follows each map; new maps pending; renamed names
p = 'canonical/map-fields.json'; d = load(p); out = OD()
for k, v in d['maps'].items():
    if k in NUM: v['map'] = NUM[k]
    if k in REN: v['name'] = REN[k]
    out[k] = v
for mid, v in NEW.items(): out[mid] = OD([('map', NUM[mid]), ('name', v['name']), ('pool', []), ('fights', OD()), ('pending', True)])
d['maps'] = OD(sorted(out.items(), key=lambda kv: (kv[1].get('map', 999), kv[0])))
open(p, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
print('ok', len(NEW))
