#!/usr/bin/env python3
# 2026-12-13 (package PRICE2): the Tiny carriers re-fit to the new Tiny price (4.17, measured on 0-cost carriers) and Honey Bee's 0-Attack
# stalemate fix, with one dated creatorNote line each; cards.json keeps its format (indent 2, ASCII escapes), as tools/price1/apply_refit_2026_12_13.py.
#   python3 tools/price2/apply_2026_12_13.py [--dry]
import json, sys, os
CARDS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'canonical', 'cards.json')
TODO = {
  'paper-wasp': ('3/4', '2/3', 'PRICE2 re-fit, SKMAP1-3 c: Tiny 0.43 -> 4.17, measured on 0-cost carriers): 3/4 -> 2/3, the budget band\'s floor (cap-1 use 0.80 with the new price -> 0.61); '
                 'card power 78.2 at 1,000 games (uncommon band 45-68; 89.3 at 3/4, 75.7 at 3/2): still strong at the floor, a smaller conflict (decision PRICE2-2)'),
  'mayfly-dancer': ('1/7', '1/4', 'PRICE2 re-fit, SKMAP1-3 c: Tiny 0.43 -> 4.17, measured on 0-cost carriers): 1/7 -> 1/4, the budget band\'s floor (cap-1 use 0.83 with the new price -> 0.64), '
                    'back to a balanced body (it was 2/6 - 2/7 before SKMAP1); card power 71.9 at 1,000 games (uncommon band 45-68; 92.7 at 1/7, 86 at 1/6): still strong at the floor, a smaller conflict (decision PRICE2-2)'),
  'honey-bee': ('0/5', '1/2', 'PRICE2, card-matrix stalemates): 0/5 -> 1/2, the one 1-Attack line in its budget (the same 3A + H; Level 1 use 0.99 with Flying and the owner\'s Diurnal 1): '
                'its 6 duel stalemates of 1,956 (Garden Snail, Limpet Clinger, Riverworks Bastion, both seats) are gone; card power 19.6 at 1,000 games, at the starter band\'s floor (20-48; 37 at 0/5)'),
}
cards = json.load(open(CARDS)); by = {c['id']: c for c in cards}
for cid, (was, to, why) in TODO.items():
    c = by[cid]; now = '%s/%s' % (c.get('attack'), c.get('health'))
    if now != was: print('stats moved, skipped:', cid, now, 'expected', was); continue
    c['attack'], c['health'] = [int(x) for x in to.split('/')]
    c['creatorNote'] = ((c.get('creatorNote') or '') + ' 2026-12-13 (' + why + '.').strip()
    print('%-16s %s -> %s' % (cid, was, to))
if '--dry' not in sys.argv:
    open(CARDS, 'w').write(json.dumps(cards, indent=2) + '\n'); print('wrote canonical/cards.json')
