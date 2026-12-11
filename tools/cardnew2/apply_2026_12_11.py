#!/usr/bin/env python3
# 2026-12-11 (package CARDNEW2, owner 12-11 22:31: "Add madhatter pillar, shield bug."): appends the two new cards to canonical/cards.json
# (Level 1 printed form; Levels 2-9 come from tools/budget3/fit_2026_12_03.js --fill, run by the caller), puts each on its map's list and Yes
# picks, and re-derives card-obtain-maps.json. Same shape as tools/rd1/apply_2026_12_10.py. Idempotent: a card already there is rewritten.
#   python3 tools/cardnew2/apply_2026_12_11.py
import json, os, subprocess
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
STAMP = '2026-12-11 (CARDNEW2, owner 12-11 22:31 "Add madhatter pillar, shield bug."; SKDIST3 premieres)'
NEW = {
 'mad-hatterpillar': {'name': 'Mad Hatterpillar', 'icon': '\U0001F41B', 'cost': 1, 'wait': 1, 'rarity': 'common', 'attack': 3, 'health': 11,
   'effects': {'helmet': True}, 'species': ['Insect'], 'animal': 'caterpillar', 'archetypes': ['Insect', 'Forest'], 'numericId': 9613,
   'uuid': 'c3a8f1d2-6b94-4e57-8a0c-2d5e7b9f1a34', 'source': {'kind': 'pack', 'tier': 5, 'map': 'mjr'}, 'map': 'mjr',
   'flavor': 'Each molt adds a hat to the stack. It swings the tower at anyone who asks.',
   'why': 'new card (owner asked for the animal): the gum-leaf skeletoniser *Uraba lugens* keeps each molted head capsule stacked on its head and swings the tower at predators: Helmet (the hat), Molting learnt (the stacking molts)'},
 'green-shield-bug': {'name': 'Green Shield Bug', 'icon': '\U0001FAB2', 'cost': 1, 'wait': 1, 'rarity': 'common', 'attack': 3, 'health': 7,
   'effects': {'shield': 2}, 'species': ['Insect'], 'animal': 'shieldbug', 'archetypes': ['Insect', 'Field'], 'numericId': 9614,
   'uuid': 'e7b25c90-1f3d-4a68-b1e4-9c0a6d8f2b57', 'source': {'kind': 'pack', 'tier': 2, 'map': 'mh'}, 'map': 'mh',
   'flavor': 'A green shield over her young, and a smell nobody forgets.',
   'why': 'new card (owner asked for the animal): *Palomena prasina*, the green shield bug of hedges and brambles; the parent guards eggs and nymphs: Shield (it arrives behind its own), Guardian learnt'},
}
cf = os.path.join(ROOT, 'canonical', 'cards.json'); cards = json.load(open(cf)); by = {c['id']: c for c in cards}
assert len({c['numericId'] for c in cards}) == len(cards)
for cid, n in NEW.items():
    c = by.get(cid)
    if c is None:
        assert n['numericId'] not in {x['numericId'] for x in cards} and n['uuid'] not in {x.get('uuid') for x in cards}
        c = {'id': cid}; cards.append(c); by[cid] = c
    c.update({'name': n['name'], 'icon': n['icon'], 'cost': n['cost'], 'wait': n['wait'], 'attack': n['attack'], 'health': n['health'], 'rarity': n['rarity'],
              'species': n['species'], 'animal': n['animal'], 'archetypes': n['archetypes'], 'effects': n['effects'], 'flavor': n['flavor'], 'dmgType': 'physical',
              'resist': [], 'tags': [], 'locked': True, 'test': False, 'numericId': n['numericId'], 'uuid': n['uuid'], 'source': n['source']})
    c.pop('levelSkills', None); c.pop('levelBonus', None)
    c['creatorNote'] = STAMP + ': ' + n['why'] + '.'
open(cf, 'w').write(json.dumps(cards, indent=2) + '\n')
pf = os.path.join(ROOT, 'canonical', 'map-pools.json'); pools = json.load(open(pf))
kf = os.path.join(ROOT, 'canonical', 'map-picks.json'); picks = json.load(open(kf))
NUM = {'mjr': 'Map 36 Jungle River', 'mh': 'Map 9 The Briar Glade'}
for cid, n in NEW.items():
    mid = n['map']; e = pools['maps'][mid]
    if cid not in e['cards']:
        e['cards'].append(cid)
        pools['_changes'].append('2026-12-11 CARDNEW2 %s (%s) cards: + %s (new card, %s; owner 12-11 22:31 "Add madhatter pillar, shield bug.")' % (mid, NUM[mid].split(' ')[0] + ' ' + NUM[mid].split(' ')[1], cid, NUM[mid]))
    pk = picks['maps'].setdefault(mid, {'yes': [], 'no': []})
    if cid not in pk['yes']: pk['yes'].append(cid)
open(pf, 'w').write(json.dumps(pools, indent=1, ensure_ascii=False) + '\n')
ids = lambda a: '[' + ', '.join(json.dumps(x, ensure_ascii=False) for x in a) + ']'
L = ['{', ' "_about": ' + json.dumps(picks['_about'], ensure_ascii=False) + ',', ' "maps": {']
ks = list(picks['maps'])
for i, k in enumerate(ks):
    L.append('  ' + json.dumps(k) + ': {"yes": ' + ids(picks['maps'][k].get('yes', [])) + ', "no": ' + ids(picks['maps'][k].get('no', [])) + '}' + (',' if i < len(ks) - 1 else ''))
L += [' }', '}']
open(kf, 'w').write('\n'.join(L) + '\n')
subprocess.check_call(['node', 'tools/forge_curve_2026_10_19.js', 'maps'], cwd=ROOT)
