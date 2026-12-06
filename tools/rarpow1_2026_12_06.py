#!/usr/bin/env python3
# 2026-12-06 (RARPOW1, owner 12:20 / 12:26, decision RARPOW1-1): measure the Maps 0-40 cards against the owner's power targets.
# Target (0-100, 50 = average): rarity centre (Super Rare 50, 2.5 a step) + map offset (-10 at Map 0 to +10 at Map 100, 0.2 a map)
# - 5 for starter cards; band = target +/- 5. Measured power = docs/balance/card-balance.json's basic win rate (k copies + filler vs
# filler, played games only), shifted so its median over these cards equals the targets' median (the owner's 50 is the whole game's
# average, Maps 0-100; these cards sit at Maps 0-40). Creatures only. Measure and report only: no card changes. A card's basic win
# rate is good to about +/-10 points at 100 games (95%), so a deviation under ~10 is not yet a finding.
#   python3 tools/rarpow1_2026_12_06.py   -> docs/balance/rarpow1-2026-12-06.json (+ prints the summary)
import json, os, statistics as st
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
ORDER = ['common', 'uncommon', 'rare', 'veryrare', 'superrare', 'epic', 'heroic', 'unique', 'legendary', 'mythic']
CENTRE = {r: 50 + 2.5 * (i - ORDER.index('superrare')) for i, r in enumerate(ORDER)}
CENTRE['quest'] = CENTRE['uncommon']; CENTRE['questunique'] = CENTRE['unique']
cb = json.load(open('docs/balance/card-balance.json')); om = json.load(open('canonical/card-obtain-maps.json'))['maps']
cards = {c['id']: c for c in json.load(open('canonical/cards.json'))}
rows = []
for r in cb['rows']:
    c = cards.get(r['id']); rar = (c or {}).get('rarity') or r.get('rarity')
    if not c or r.get('winRate') is None or r.get('lowSample') or r['id'].startswith('test-'): continue
    if not c.get('animal'): continue  # creatures only: eggs, bundles, spells and gear are not on the rarity ladder this way
    starter = rar == 'starter' or (c.get('source') or {}).get('kind') == 'base' and rar in ('starter', 'common')
    base_rar = 'common' if rar == 'starter' else rar
    if base_rar not in CENTRE: continue
    m = om.get(r['id'], 0)
    if m > 40: continue
    tgt = CENTRE[base_rar] + (-10 + 0.2 * m) - (5 if starter else 0)
    rows.append({'id': r['id'], 'name': c.get('name'), 'rarity': rar, 'map': m, 'starter': bool(starter), 'winRate': r['winRate'], 'target': round(tgt, 1)})
shift = st.median(x['target'] for x in rows) - st.median(x['winRate'] for x in rows)
for x in rows:
    x['score'] = round(x['winRate'] + shift, 1); x['dev'] = round(x['score'] - x['target'], 1)
    x['verdict'] = 'in band' if abs(x['dev']) <= 5 else ('too strong' if x['dev'] > 0 else 'too weak')
    x['clear'] = abs(x['dev']) > 15  # outside the band by more than the measure's noise
cnt = {v: sum(1 for x in rows if x['verdict'] == v) for v in ('in band', 'too strong', 'too weak')}
cnt['clearly off (>15)'] = sum(1 for x in rows if x['clear'])
by = {}
for x in rows:
    b = by.setdefault(x['rarity'], {'n': 0, 'in band': 0, 'too strong': 0, 'too weak': 0, 'median dev': []}); b['n'] += 1; b[x['verdict']] += 1; b['median dev'].append(x['dev'])
for b in by.values(): b['median dev'] = round(st.median(b['median dev']), 1)
out = {'_about': 'RARPOW1 (2026-12-06): Maps 0-40 cards against the owner\'s power targets (RARPOW1-1). See the header of tools/rarpow1_2026_12_06.py.',
       'shift': round(shift, 1), 'cards': len(rows), 'counts': cnt, 'byRarity': by,
       'spread': {'score_sd': round(st.pstdev(x['score'] for x in rows), 1), 'target_sd': round(st.pstdev(x['target'] for x in rows), 1)},
       'tooStrong': sorted([x for x in rows if x['verdict'] == 'too strong'], key=lambda x: -x['dev'])[:25],
       'tooWeak': sorted([x for x in rows if x['verdict'] == 'too weak'], key=lambda x: x['dev'])[:25], 'rows': sorted(rows, key=lambda x: (x['map'], x['id']))}
json.dump(out, open('docs/balance/rarpow1-2026-12-06.json', 'w'), indent=1, ensure_ascii=False)
print('cards', len(rows), 'shift', out['shift'], cnt, out['spread'])
for k, b in sorted(by.items(), key=lambda kv: ORDER.index(kv[0]) if kv[0] in ORDER else -1): print(' ', k, b)
print('too strong:', [(x['name'], x['rarity'], x['map'], x['dev']) for x in out['tooStrong'][:12]])
print('too weak:', [(x['name'], x['rarity'], x['map'], x['dev']) for x in out['tooWeak'][:12]])
