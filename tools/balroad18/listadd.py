#!/usr/bin/env python3
# 2026-12-31 (package BALROAD18): cards from no list join a map's own list (canonical/map-pools.json), with the reason in _changes; the card is in play again (no `unattainable`).
#   python3 tools/balroad18/listadd.py <map id>:<card id>[,...] "<why>"
import json, sys
p = 'canonical/map-pools.json'; raw = open(p).read(); d = json.loads(raw); cp = 'canonical/cards.json'; cards = json.load(open(cp)); by = {c['id']: c for c in cards}
for x in sys.argv[1].split(','):
    m, i = x.split(':'); l = d['maps'][m]['cards']; assert i in by and i not in l, x; l.append(i); d['_changes'].append(f"2026-12-31 BALROAD18 add {i} to {m}: {sys.argv[2]}"); by[i].pop('unattainable', None); print(m, i, len(l), 'cards')
ind = len(raw.split('\n')[1]) - len(raw.split('\n')[1].lstrip()); out = json.dumps(d, indent=ind, ensure_ascii='\\u' in raw)
open(p, 'w').write(out + ('\n' if raw.endswith('\n') else '')); open(cp, 'w').write(json.dumps(cards, indent=2, ensure_ascii=True) + '\n')
