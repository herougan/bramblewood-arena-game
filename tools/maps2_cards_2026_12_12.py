#!/usr/bin/env python3
# 2026-12-12 (MAPS2): the two Caves & Alcoves Rares go to Uncommon (Caves is Map 9 now: Rare in skirmishes is from Map 10, was Map 33); then tools/refit_pass_2026_10_21.js re-fits them and the six cards the move put over budget.
import json
p = 'canonical/cards.json'; d = json.load(open(p, encoding='utf-8'))
for c in d:
    if c['id'] in ('echo-screecher', 'corpse-flower-beetle') and c['rarity'] == 'rare':
        c['rarity'] = 'uncommon'
        c['creatorNote'] = (c.get('creatorNote') or '') + ' 2026-12-12 (MAPS2): Rare -> Uncommon: Caves & Alcoves is Map 9 now (Rare in skirmishes from Map 10); re-fit by formula after.'
open(p, 'w', encoding='utf-8').write(json.dumps(d, indent=2, ensure_ascii=True) + '\n')
