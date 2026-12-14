#!/usr/bin/env python3
# 2026-12-13 (package SKMAP2-CARDS; tools/skmap2/stats_2026_12_13.py with the SKMAP2 stamp): printed Attack / Health set from the card power test (tools/card_balance.js, the rarity bands), with a note.
#   python3 tools/skmap2/stats_2026_12_13.py <stats.json> [--stamp '<date> (<pkg>)']   {"why": "...", "stats": {"<id>": [A, H], ...}}  (2026-12-14, SKPREM1: --stamp)
import json, sys
STAMP = sys.argv[sys.argv.index('--stamp') + 1] if '--stamp' in sys.argv else '2026-12-13 (SKMAP2-CARDS, card power)'
s = json.load(open(sys.argv[1])); cards = json.load(open('canonical/cards.json')); by = {c['id']: c for c in cards}
for cid, (a, h) in s['stats'].items():
    c = by[cid]
    if (c['attack'], c['health']) == (a, h): continue
    c['creatorNote'] = (c.get('creatorNote') or '').rstrip() + f" {STAMP}: {c['attack']}/{c['health']} -> {a}/{h} ({s.get('why', 'into its rarity band')})."
    c['attack'], c['health'] = a, h
open('canonical/cards.json', 'w').write(json.dumps(cards, indent=2, ensure_ascii=True) + '\n')
print(len(s['stats']), 'cards')
