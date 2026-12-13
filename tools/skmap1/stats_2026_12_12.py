#!/usr/bin/env python3
# 2026-12-12 (package SKMAP1-CARDS): printed Attack / Health set from the card power test (tools/card_balance.js, the rarity bands), with a note.
#   python3 tools/skmap1/stats_2026_12_12.py <stats.json>   {"why": "...", "stats": {"<id>": [A, H], ...}}
import json, sys
s = json.load(open(sys.argv[1])); cards = json.load(open('canonical/cards.json')); by = {c['id']: c for c in cards}
for cid, (a, h) in s['stats'].items():
    c = by[cid]
    if (c['attack'], c['health']) == (a, h): continue
    c['creatorNote'] = (c.get('creatorNote') or '').rstrip() + f" 2026-12-12 (SKMAP1-CARDS, card power): {c['attack']}/{c['health']} -> {a}/{h} ({s.get('why', 'into its rarity band')})."
    c['attack'], c['health'] = a, h
open('canonical/cards.json', 'w').write(json.dumps(cards, indent=2, ensure_ascii=True) + '\n')
print(len(s['stats']), 'cards')
