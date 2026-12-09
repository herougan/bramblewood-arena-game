#!/usr/bin/env python3
# 2026-12-10 (package RD2, owner 12-10 00:23 "reassign ALL the cards"): the Maps 11-20 list changes of RD2, by the steps of
# tools/rd0/pools_2026_12_10.py: each card joins its map's MAP tier (canonical/map-pools.json) and Yes picks (canonical/map-picks.json),
# loses `unattainable`, and card-obtain-maps.json is re-derived (node tools/forge_curve_2026_10_19.js maps).
#   python3 tools/rd2/pools_2026_12_10.py [--write]
import json, os, sys, subprocess
ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
WRITE = '--write' in sys.argv
# [game map id, card id, why]
ADDS = [
    ['mj', 'salp', 'your sheet\'s The Open Blue: Salp (on no list before; over band with no source, RD0); a basic-pack card of the map'],
    ['ml', 'grass-tick', 'new card, Map 16\'s Leech carrier (worklist NEW-16-sap)'],
    ['ml', 'burrowing-owl', 'new card, your sheet\'s "+ Burrowing Owl"'],
    ['md', 'sand-cat', 'new card, your sheet\'s "+ Sand Cat"'],
]
# a card with no source becomes a basic-pack card of its map, as its neighbours on that list
SOURCE = {}
SKIP = set(a for a in sys.argv[1:] if not a.startswith('--'))   # ids to leave out (e.g. a budget check failed)
pf = os.path.join(ROOT, 'canonical', 'map-pools.json'); pools = json.load(open(pf))
kf = os.path.join(ROOT, 'canonical', 'map-picks.json'); picks = json.load(open(kf))
done = []
for mid, cid, why in ADDS:
    if cid in SKIP: continue
    e = pools['maps'][mid]
    if cid in e['cards']: continue
    e['cards'].append(cid); done.append((mid, cid, why))
    pk = picks['maps'].setdefault(mid, {'yes': [], 'no': []})
    if cid not in pk['yes']: pk['yes'].append(cid)
    if cid in pk.get('no', []): pk['no'].remove(cid)
for mid, cid, why in done:
    pools['_changes'].append('2026-12-10 RD2 %s cards: + %s (%s; owner 12-10 00:23 "reassign ALL the cards")' % (mid, cid, why))
print('\n'.join('+ %s on %s: %s' % (c, m, w) for m, c, w in done) or 'nothing to add')
if WRITE and done:
    open(pf, 'w').write(json.dumps(pools, indent=1, ensure_ascii=False) + '\n')
    ids = lambda a: '[' + ', '.join(json.dumps(x, ensure_ascii=False) for x in a) + ']'
    L = ['{', ' "_about": ' + json.dumps(picks['_about'], ensure_ascii=False) + ',', ' "maps": {']
    ks = list(picks['maps'])
    for i, k in enumerate(ks):
        L.append('  ' + json.dumps(k) + ': {"yes": ' + ids(picks['maps'][k].get('yes', [])) + ', "no": ' + ids(picks['maps'][k].get('no', [])) + '}' + (',' if i < len(ks) - 1 else ''))
    L += [' }', '}']
    open(kf, 'w').write('\n'.join(L) + '\n')
    # the unattainable flag goes where the game now gives the card out (LIST1's rule, as tools/cardmap1_apply_2026_12_01.js flags)
    cf = os.path.join(ROOT, 'canonical', 'cards.json'); cards = json.load(open(cf))
    added = {c for _, c, _ in done}
    for c in cards:
        if c['id'] in added and c.get('unattainable'): del c['unattainable']
        if c['id'] in added and not c.get('source') and c['id'] in SOURCE: c['source'] = SOURCE[c['id']]
    open(cf, 'w').write(json.dumps(cards, indent=2) + '\n')
    subprocess.check_call(['node', 'tools/forge_curve_2026_10_19.js', 'maps'], cwd=ROOT)
