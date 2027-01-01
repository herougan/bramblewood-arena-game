#!/usr/bin/env python3
# 2027-01-01 (package SUBDROP1): 16 cards nobody could get become the first clan boosters' own cards (docs/design/subdrop1-2027-01-01.md). Runs once; a second run changes nothing.
import json, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); P = os.path.join(ROOT, 'canonical', 'cards.json')
SETS = {'gnawed': ['mire-rat', 'bog-shrew', 'rabid-jackal', 'smuggler-slingrat', 'naked-mole-rat-digger'],
        'tidefolk': ['barnacle-fortress', 'parrotfish', 'pyrenean-desman', 'sunfish', 'tide-spirit', 'colossal-squid'],
        'dune-chorus': ['sandfish', 'sand-flinger-antlion', 'monitor-rambler', 'stonecracker-vulture', 'wound-reaver']}
cards = json.load(open(P, encoding='utf8')); by = {c['id']: c for c in cards}; n = 0
for clan, ids in SETS.items():
    for i in ids:
        c = by[i]; src = {'kind': 'clan', 'id': clan}
        if c.get('source') == src: continue
        was = json.dumps(c.get('source')) if c.get('source') else 'none'
        c['source'] = src; c['subfaction'] = clan; c.pop('unattainable', None); c.pop('awaitingSource', None); n += 1
        c['creatorNote'] = ((c.get('creatorNote') or '') + f" 2027-01-01 (SUBDROP1): a {clan} booster's own card (5 clan tokens); source was {was}.").strip()
json.dump(cards, open(P, 'w', encoding='utf8'), ensure_ascii=True, indent=2); open(P, 'a').write('\n'); print(n, 'cards')
