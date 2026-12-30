#!/usr/bin/env python3
# 2026-12-31 (package TESTDEBT9): three card changes (decisions TESTDEBT9-1..3; TESTDEBT5-4 a for the bat). Run once.
import json
F = 'canonical/cards.json'
cards = json.load(open(F)); by = {c['id']: c for c in cards}
def note(c, t): c['creatorNote'] = ((c.get('creatorNote') or '') + ' 2026-12-31 (TESTDEBT9): ' + t).strip()
c = by['barrow-leech-bat']; del c['effects']['nocturnal']; c['health'] = 6
note(c, 'TESTDEBT5-4 a, two skills: Nocturnal 1 dropped (Flying, Parasite, Leech stay); 2/5 -> 2/6.')
c = by['slow-worm']; c['attack'], c['health'] = 2, 11
note(c, 'no two cards share a line (it matched the Rivergate Recruit): 3/8 -> 2/11.')
c = by['cave-centipede']; c['source'] = {'kind': 'pack', 'tier': 4, 'map': 'mjd'}
note(c, 'one exclusive a side map (the Deep Dark keeps the Blind Cave Fish): a pack card; 10-B-2 still pays it on the first clear.')
open(F, 'w').write(json.dumps(cards, indent=2) + '\n')
