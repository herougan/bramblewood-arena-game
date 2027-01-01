#!/usr/bin/env python3
# 2027-01-01 (package ROAD2, decision ZONES3-3): Wellspring from Map 8 to 15, Disarm from Map 9 to 12, Undermine from the Antlion (Maps 19 and 20) to a card of Map 20 alone.
# The three cards that lose a skill go back to what they were before ZONES3. Run once: python3 tools/road2/zones_2027_01_01.py [--dry]
import json, subprocess, sys
P = 'canonical/cards.json'; cards = json.load(open(P, encoding='utf-8')); by = {c['id']: c for c in cards}
old = {c['id']: c for c in json.loads(subprocess.check_output(['git', 'show', '4f089167f:canonical/cards.json']))}; K = ('attack', 'health', 'effects', 'levelBonus', 'levelSkills')
Z = lambda v: {'v': v, 'life': 3}
BACK = {'baby-horned-capybara': 'Wellspring moved to the Clownfish on Map 15', 'guano-beetle': 'Disarm moved to the Redwood Woodpecker on Map 12', 'antlion-pit': 'Undermine moved to the Dune Jackal Scout, which Map 20 alone has'}
NEW = {
  'clownfish-scout': (dict(health=4, effects={'tide': True, 'zoneHealing': Z(2)}), 'Wellspring 2, 3 rounds, for Evade (the Riptide Eel shows it on this map): its anemone shelters and heals'),
  'redwood-woodpecker': (dict(health=12, effects={'keenSense': True, 'defuse': 1}), 'Disarm 1, 1 Health less: it picks things out of the bark'),
  'dune-jackal-scout': (dict(health=6, effects={'dry': True, 'zoneFragile': Z(1)}, levelBonus={'4': {'health': 2}, '7': {'health': 1}, '10': {'health': 2}}), 'Undermine 1, 3 rounds, for Armor: it digs under the wall'),
}
def note(c, was, why): c['creatorNote'] = ((c.get('creatorNote') or '') + f" 2027-01-01 (ROAD2, ZONES3-3): {was} -> {c['attack']}/{c['health']}. {why}.").strip()
for i, why in BACK.items():
  c, was = by[i], f"{by[i]['attack']}/{by[i]['health']}"
  for k in K:
    if old[i].get(k) is None: c.pop(k, None)
    else: c[k] = old[i][k]
  note(c, was, why); print(i, was, '->', c['attack'], c['health'], c['effects'])
for i, (d, why) in NEW.items():
  c, was = by[i], f"{by[i]['attack']}/{by[i]['health']}"; c.update(d); note(c, was, why); print(i, was, '->', c['attack'], c['health'], c['effects'])
p2 = 'canonical/map-skills.json'; raw = open(p2, encoding='utf-8').read(); M = json.loads(raw); W = '2027-01-01 (ROAD2, ZONES3-3): '
for m, skill, off, why in (('mu', 'Wellspring', True, '- Wellspring (to Map 15)'), ('m4', 'Disarm', True, '- Disarm (to Map 12)'), ('m7', 'Wellspring', False, '+ Wellspring (Clownfish)'), ('mr', 'Disarm', False, '+ Disarm (Redwood Woodpecker; before the first bad zone, Map 20)'), ('mpd', None, False, 'Undermine is on the Dune Jackal Scout, no longer on the Antlion of Map 19')):
  e = M['maps'][m]
  if skill:
    for k in ('added', 'featured'): e[k] = [x for x in e[k] if x != skill] + ([] if off else [skill])
  e['why'] += '; ' + W + why
if '--dry' not in sys.argv:
  open(P, 'w', encoding='utf-8').write(json.dumps(cards, indent=2, ensure_ascii=True) + '\n'); l = raw.split('\n')[1]
  open(p2, 'w', encoding='utf-8').write(json.dumps(M, indent=len(l) - len(l.lstrip()), ensure_ascii='\\u' in raw) + ('\n' if raw.endswith('\n') else '')); print('written')
