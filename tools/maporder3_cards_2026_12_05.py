#!/usr/bin/env python3
# 2026-12-05 (MAPORDER3, owner 12-05 12:06 road reorder): the stat re-fits the new map positions need, and the one source move.
#  - Mangrove Monitor and Sergeant Bramblefox: tools/refit_pass_2026_10_21.js (3/8 -> 3/7, formula line, note dated by the tool).
#  - Marsh-mallow Hare: Gatorback Swamp is Map 6 now, inside Pack 1 (Maps 0-6), so it is a Map 0 card for the budget: 3/8 -> 3/7 (99% of N, Level 1 and its start level).
#  - Mallard Marauder: source map mp -> ml (it moved back to the Long Grass; tools/fixc1_tiers_2026_12_03.js re-derived the tiers).
import json, re
p = 'canonical/cards.json'; d = json.load(open(p, encoding='utf-8'))
for c in d:
    if c['id'] == 'marsh-mallow-hare' and c['health'] == 8:
        c['health'] = 7
        c['creatorNote'] = (c.get('creatorNote') or '') + ' 2026-12-05 (MAPORDER3, owner 12-05 12:06 road reorder): Gatorback Swamp is Map 6 now, inside Pack 1, so it is budgeted at Map 0: 3/8 -> 3/7 (99% of N at Level 1 and its start level).'
    if c['id'] == 'mallard-marauder':
        c['source']['map'] = 'ml'
        c['creatorNote'] = (c.get('creatorNote') or '') + ' 2026-12-05 (MAPORDER3): Rare is over the Map 5 floor at Lilypad Reach (now Map 4); back on the Long Grass list (Map 16), source map ml.'
open(p, 'w', encoding='utf-8').write(json.dumps(d, indent=2, ensure_ascii=True) + '\n')
