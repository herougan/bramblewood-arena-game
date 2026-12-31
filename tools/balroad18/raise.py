#!/usr/bin/env python3
# 2026-12-31 (package BALROAD18, decision BALROAD18-1): cards that measure in or over the Rare band (docs/balance/balroad18/power-a.jsonl, 200 games a card) become Rare,
# where a map of 26-40 had too few Rare cards for the owner's quarter. Stats and skills stay. python3 tools/balroad18/raise.py <id,id,...>
import json, sys
W = {}; [W.update({r['id']: r['win']}) for r in map(json.loads, open('docs/balance/balroad18/power-a.jsonl'))]
OWN = set(json.load(open('tools/pipeline/config.json'))['refit']['ownerCards']); cards = json.load(open('canonical/cards.json')); by = {c['id']: c for c in cards}
for i in sys.argv[1].split(','):
    c = by[i]; assert i not in OWN, i + ' is the owner\'s'; assert W[i] >= 52, i
    if c['rarity'] == 'rare': continue
    c['creatorNote'] = (c.get('creatorNote') or '').rstrip() + f" 2026-12-31 (BALROAD18): {c['rarity']} -> rare: its card power reads {W[i]} (Rare 52-75), and its map was short of Rare cards."
    print(i, c['rarity'], '-> rare', W[i]); c['rarity'] = 'rare'
open('canonical/cards.json', 'w').write(json.dumps(cards, indent=2, ensure_ascii=True) + '\n')
