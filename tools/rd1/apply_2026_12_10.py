#!/usr/bin/env python3
# 2026-12-10 (package RD1, owner 12-10 00:23 "can you redesign, rebalance, reassign ALL the cards"): applies the Maps 0-10 redesign to
# canonical/cards.json (stats, skills, level tables, a dated history line per card), adds the two new cards of the owner's 12-08 sheet
# (Skylark, Map 2; Roe Deer, Map 9) and the list moves (Purple Sea Urchin -> Map 3, Myxozoan -> Map 7, the new cards) to
# canonical/map-pools.json and map-picks.json; card-obtain-maps.json is re-derived. Designs and budget readings: tools/rd1/designs_2026_12_10.json.
#   python3 tools/rd1/apply_2026_12_10.py
import json, os, subprocess
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
D = json.load(open(os.path.join(ROOT, 'tools', 'rd1', 'designs_2026_12_10.json')))
STAMP = '2026-12-10 (RD1, owner 12-10 00:23: "redesign, rebalance, reassign ALL the cards"; SKDIST3 premieres)'
NEW = {
 'skylark': {'name': 'Skylark', 'icon': '\U0001F426', 'species': ['Bird'], 'animal': 'bird', 'archetypes': ['Bird', 'Field'], 'numericId': 9611,
             'uuid': '5b0e7f3a-2c41-4d8e-9a6b-1f7c3e2d9a11', 'source': {'kind': 'pack', 'tier': 1, 'map': 'mq'},
             'flavor': 'It sings all the way up, until it is a dot over the clover.',
             'why': 'new card (your 12-08 sheet: "+ Skylark" on Clovermead, Map 2): *Alauda arvensis*, Flying, Swift from Level 2 (Map 2\'s premiere)'},
 'roe-deer': {'name': 'Roe Deer', 'icon': '\U0001F98C', 'species': ['Cervid'], 'animal': 'deer', 'archetypes': ['Deer', 'Forest'], 'numericId': 9612,
              'uuid': '8d3c2a91-6f5e-4b07-b2d4-7e9a1c5f3b12', 'source': {'kind': 'pack', 'tier': 2, 'map': 'mh'},
              'flavor': 'A bark in the hazel, a flash of white, and the glade is empty again.',
              'why': 'new card (your 12-08 sheet: "+ Roe Deer" on the Briar Glade, Map 9): *Capreolus capreolus*, Stealth (Map 9\'s premiere), Evasive from Level 2'},
}
SOURCE = {'purple-sea-urchin': {'kind': 'pack', 'tier': 1, 'map': 'mb'}, 'myxozoan': {'kind': 'pack', 'tier': 2, 'map': 'm8'}}  # a basic pack of its map, as its list neighbours
LISTS = [['mb', 'purple-sea-urchin', 'your sheet\'s Pebble Beach (Map 3)'], ['m8', 'myxozoan', 'your sheet\'s Sable Swampmire (Map 7)'],
         ['mq', 'skylark', 'new card, your sheet\'s "+ Skylark" (Map 2)'], ['mh', 'roe-deer', 'new card, your sheet\'s "+ Roe Deer" (Map 9)']]
cf = os.path.join(ROOT, 'canonical', 'cards.json'); cards = json.load(open(cf)); by = {c['id']: c for c in cards}
use = lambda r: ' '.join('L%s %s%%' % (k[1:], r[k]) for k in ('L0', 'L1', 'L3', 'L10') if k in r)
for cid, d in D['cards'].items():
    c = by.get(cid)
    if c is None:
        n = NEW[cid]; c = {'id': cid, 'name': n['name'], 'icon': n['icon']}
        for k in ('cost', 'wait', 'attack', 'health', 'rarity'): c[k] = d['patch'][k]
        c.update({'species': n['species'], 'animal': n['animal'], 'archetypes': n['archetypes'], 'effects': {}, 'flavor': n['flavor'], 'dmgType': 'physical',
                  'resist': [], 'tags': [], 'locked': True, 'test': False, 'numericId': n['numericId'], 'uuid': n['uuid'], 'levelSkills': None, 'levelBonus': None,
                  'source': n['source'], 'creatorNote': ''})
        cards.append(c); by[cid] = c; note = n['why']
    else:
        note = d['note']
    for k, v in d['patch'].items():
        if k == 'name': continue
        if v is None: c.pop(k, None)
        else: c[k] = v
    r = d['readings']
    line = '%s: %s; use %s%s.' % (STAMP, note, (use(r['before']) + ' -> ') if r.get('before') else '', use(r['after']))
    c['creatorNote'] = ((c.get('creatorNote') or '') + ' ' + line).strip()
# the lists (RD0's pools tool, same shape)
pf = os.path.join(ROOT, 'canonical', 'map-pools.json'); pools = json.load(open(pf))
kf = os.path.join(ROOT, 'canonical', 'map-picks.json'); picks = json.load(open(kf))
for mid, cid, why in LISTS:
    e = pools['maps'][mid]
    if cid not in e['cards']:
        e['cards'].append(cid); pools['_changes'].append('2026-12-10 RD1 %s cards: + %s (%s; owner 12-10 00:23 "reassign ALL the cards")' % (mid, cid, why))
    pk = picks['maps'].setdefault(mid, {'yes': [], 'no': []})
    if cid not in pk['yes']: pk['yes'].append(cid)
    if cid in pk.get('no', []): pk['no'].remove(cid)
    c = by[cid]; c.pop('unattainable', None); c.pop('awaitingSource', None)  # placed by the owner's sheet, now given out
    if not c.get('source') and cid in SOURCE: c['source'] = SOURCE[cid]
open(cf, 'w').write(json.dumps(cards, indent=2) + '\n')
open(pf, 'w').write(json.dumps(pools, indent=1, ensure_ascii=False) + '\n')
ids = lambda a: '[' + ', '.join(json.dumps(x, ensure_ascii=False) for x in a) + ']'
L = ['{', ' "_about": ' + json.dumps(picks['_about'], ensure_ascii=False) + ',', ' "maps": {']
ks = list(picks['maps'])
for i, k in enumerate(ks):
    L.append('  ' + json.dumps(k) + ': {"yes": ' + ids(picks['maps'][k].get('yes', [])) + ', "no": ' + ids(picks['maps'][k].get('no', [])) + '}' + (',' if i < len(ks) - 1 else ''))
L += [' }', '}']
open(kf, 'w').write('\n'.join(L) + '\n')
subprocess.check_call(['node', 'tools/forge_curve_2026_10_19.js', 'maps'], cwd=ROOT)
print('applied', len(D['cards']), 'cards')
