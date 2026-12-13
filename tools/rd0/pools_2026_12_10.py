#!/usr/bin/env python3
# 2026-12-10 (package RD0, owner 12-10 00:23 "reassign ALL the cards"): the map-list changes RD0 is sure of. Only cards the owner's 12-08
# design pass names by their exact card name on an existing map, that sit on no list there today and are in no road deck that would need a
# swap (skirmish decks stay in RD0). Each joins that map's MAP tier (canonical/map-pools.json), its Yes picks (canonical/map-picks.json,
# the picks follow the lists), loses the `unattainable` flag when the game now gives it out, and card-obtain-maps.json is re-derived
# (node tools/forge_curve_2026_10_19.js maps). Map ids are the game's; the sheet numbers are in the worklist.
#   python3 tools/rd0/pools_2026_12_10.py [--write]
import json, os, sys, subprocess
ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
WRITE = '--write' in sys.argv
# [game map id, card id, why]
ADDS = [
    ['m22', 'bramblewood-macaque', 'your sheet\'s Rimefire Springs: Bramblewood Macaque, the snow monkey (was on its special tier only)'],
    ['m22', 'wolfsbane-harrier', 'your sheet\'s Rimefire Springs: Wolfsbane Harrier (was Map 22\'s special tier only)'],
]
# not added (2026-12-10): Myxozoan (7) and Salp (15), also on the sheet, are over their band and have no source: they wait for RD1 / RD2's retune
# Musk Ox Matriarch (22) waits: PACKSET1 / LIST1 keep it off every list (tests/packset1, list1, content17) until its Ring of Horns lands;
# Boreal Elk (Rimefire) waits: its pack source names Map 21 (mt), whose pool lacks it (tests/n221): RD3 moves source and list together
# Purple Sea Urchin (3) waits too: its Tide is an open "To remove tide" item on Map 3 (canonical/map-swap-suggestions.json, tests/mapswap1)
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
    pools['_changes'].append('2026-12-10 RD0 %s cards: + %s (%s; owner 12-10 00:23 "reassign ALL the cards")' % (mid, cid, why))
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
