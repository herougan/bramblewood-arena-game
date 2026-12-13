#!/usr/bin/env python3
# 2026-12-13 (package CONSIST1, item 5; owner 12-13 22:34 "make sure to update everything, e.g. biomes"): the FIELD3 design file
# (docs/design/field3-2026-12-01.json, keyed by map number) re-keyed to the MAPS3 order with the current names (canonical/map-fields.json had
# followed MAPS2 / MAPS3 by hand, so tools/field3_apply.py no longer reproduced it), the placeholders r18-r22 dropped (MAPS2 built r19-r21 as
# mdd / msf / msn; Frostfen and Deep Jungle 4 were not built), and per-fight fields for the sixteen Maps 0-40 that had none (Map 11 and the
# twelve SKMAP2 maps): a pool of three built fields each (the map's own field first, then two of its biome; none names a skill before the map,
# FIELD4), two at most a fight, no fight the same set as the one before, the last fight all three. The owner's new fields come with TILES1-FIELDS.
# Then: python3 tools/field3_apply.py (writes canonical/map-fields.json).    python3 tools/consist1/fields_2026_12_13.py [--dry]
import json, sys
from collections import OrderedDict
SRC = 'docs/design/field3-2026-12-01.json'
D = json.load(open(SRC, encoding='utf-8'), object_pairs_hook=OrderedDict)
MF = json.load(open('canonical/map-fields.json', encoding='utf-8'))['maps']
NODES = json.load(open(sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else '/tmp/consist1/nodes.json'))
POOLS = {  # mapId: [the map's own field, two of its biome]
 'mtg': ['rain', 'windy', 'timberFair'],          # Windfall Orchard: wind brings the apples down, a windfall of Lumber
 'mfs': ['frozen', 'driftingFloes', 'hail'],      # Frostbitten Shore
 'mtp': ['coveTide', 'slippery', 'midsummer'],    # The Tide Pools: wet rock at low tide
 'msr': ['thunderstorm', 'oceanSwell', 'windy'],  # Storm Reef
 'mcq': ['landslide', 'burrowDust', 'echoes'],    # Copper Quarry
 'mbs': ['slippery', 'rain', 'windy'],            # The Border Skirmish: a muddy, windswept field (rain and fog share the field key; tests/field3)
 'mpc': ['heatwave', 'echoes', 'windy'],          # Painted Canyon: thin shade, echoes that climb
 'mdv': ['heatwave', 'sandstorm', 'mirage'],      # Death Valley
 'mtr': ['quicksand', 'sulphurFumes', 'fog'],     # The Tar Pits
 'mbc': ['burrowDust', 'heatwave', 'tremors'],    # Bone Canyon
 'mrf': ['fog', 'windy', 'longNight'],            # The Watchtowers: the night watch
 'mkf': ['awash', 'tide', 'twilight'],            # Kelp Forest
 'mdd': ['rain', 'lianas', 'jungleDusk'],         # The Jungle
 'msf': ['misty', 'stranglerFig', 'jungleDusk'],  # The Cenote (its day / night is off, so no Long Night; tests/field3)
 'mbk': ['sulphurFumes', 'ashy', 'fog'],          # The Broken Siege
 'mfj': ['frozen', 'thinIce', 'windy'],           # The Frozen Fjord
}
PATTERN = [[0, 1], [2], [0, 2], [1], [0], [1, 2]]  # the six fights before the last (A+B, C, A+C, B, A, B+C), then A+B+C
out = OrderedDict(); dropped = []
for k, v in D.items():
    if not k.isdigit(): out[k] = v; continue
    mid = v['mapId']
    if mid not in MF: dropped.append(f"{k} {mid} {v['name']}"); continue
    v['name'] = MF[mid]['name']; out[str(MF[mid]['map'])] = v
for mid, e in MF.items():
    num = str(e['map'])
    if num in out and out[num]['mapId'] == mid and mid not in POOLS: continue  # a POOLS map is rebuilt from POOLS on every run
    if mid in POOLS:
        keys = NODES[mid]; pool = POOLS[mid]
        fights = OrderedDict((keys[i], [pool[j] for j in PATTERN[i % len(PATTERN)]]) for i in range(len(keys) - 1))
        out[num] = OrderedDict([('mapId', mid), ('name', e['name']), ('pool', pool), ('fights', fights), ('boss', OrderedDict([('node', keys[-1]), ('picks', list(pool)), ('tuned', {})]))])
    else:
        out[num] = OrderedDict([('mapId', mid), ('name', e['name']), ('pool', e.get('pool') or []), ('fights', {}), ('boss', {}), ('pending', True)])
meta = out['_meta']; meta['consist1'] = '2026-12-13 (CONSIST1): keys are the map numbers after MAPS3 (were the FIELD3 order); placeholders r18-r22 dropped; Map 11 and the twelve SKMAP2 maps of 22-37 have pools and fights (tools/consist1/fields_2026_12_13.py)'
nums = sorted((k for k in out if k.isdigit()), key=int)
final = OrderedDict([(k, out[k]) for k in out if not k.isdigit()] + [(k, out[k]) for k in nums])
print('dropped:', dropped); print('maps:', len(nums), 'new pools:', [m for m in POOLS])
if '--dry' not in sys.argv:
    open(SRC, 'w', encoding='utf-8').write(json.dumps(final, ensure_ascii=False, indent=1))
