#!/usr/bin/env python3
# 2027-01-01 (package ZONES3, owner 01-01 03:41: Injury back on Maps 0-40; skills that lay zones): the first carriers. None is one of the owner's
# own redesigns, on Maps 0-3 or in a faction's starting deck. A card-laid zone lasts 3 rounds. Run once: python3 tools/zones3_cards_2027_01_01.py [--dry]
import json, sys
P = 'canonical/cards.json'; d = json.load(open(P, encoding='utf-8')); by = {c['id']: c for c in d}
Z = lambda v, life=3: {'v': v, 'life': life}
# id: (stat deltas on the printed card, effects added, {level: skills}, why)
CH = json.load(open(sys.argv[sys.argv.index('--table') + 1])) if '--table' in sys.argv else {}
for cid, r in CH.items():
    c = by[cid]; old = f"{c['attack']}/{c['health']}"
    c['attack'] += r.get('attack', 0); c['health'] += r.get('health', 0)
    e = c.get('effects') or {}
    for k in r.get('drop', []): e.pop(k, None)
    e.update(r['effects']); c['effects'] = e
    if 'levelBonus' in r: c['levelBonus'] = r['levelBonus']
    if 'levelSkills' in r: c.pop('levelSkills', None) if r['levelSkills'] is None else c.update(levelSkills=r['levelSkills'])
    c['creatorNote'] = ((c.get('creatorNote') or '') + ' ' + f"2027-01-01 (ZONES3): {old} -> {c['attack']}/{c['health']}, + {r['say']}. {r['why']}").strip()
if '--dry' in sys.argv: json.dump(d, open('/tmp/z3/cards.json', 'w'))
else: open(P, 'w', encoding='utf-8').write(json.dumps(d, indent=2, ensure_ascii=True) + '\n')
print('changed', len(CH))
