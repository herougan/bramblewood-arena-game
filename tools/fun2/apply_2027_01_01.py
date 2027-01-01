#!/usr/bin/env python3
# 2027-01-01 (package FUN2, decision FUN2-1, a PROPOSAL): four existing cards without a list place become the theme card of four older themes, one each on Maps 25, 27, 28 and 29.
#   python3 tools/fun2/apply_2027_01_01.py            shows the changes        --apply   writes canonical/cards.json and canonical/map-pools.json
# Then: node tools/forge_curve_2026_10_19.js maps; node tools/content16_pack_plan_2026_11_07.js; node tools/unit_themes.js; rebuild; node tools/eval2/fave_decks.js build
import json, sys
LB = {"4": {"health": 1}, "7": {"attack": 1}, "10": {"health": 2}}
CARDS = {
  'sperm-whale-elder': ('msr', dict(attack=5, health=15, wait=3, cost=1, effects={'tsunami': 1}, levelBonus={"2": {"health": 1}, "4": {"attack": 1}, "7": {"skills": {"tsunami": 2}}, "10": {"health": 4}}), 'Whales: Huge off (the premiere of Map 40), a smaller body; Tsunami stays'),
  'warren-scout': ('mbs', dict(attack=2, health=10, wait=0, effects={'kinRally': 2}, levelBonus={"4": {"health": 1}, "7": {"skills": {"kinRally": 3}}, "10": {"health": 2}}), 'Rabbits: Keen Eye off, Kin Rally 2: each Rabbit you play after it gets +2/+2'),
  'bramblewood-lynx': ('mpc', dict(attack=3, health=12, wait=1, cost=1, effects={'pounce': 3, 'swarm': ['skill:pounce'], 'swarmN': 3}, levelBonus=LB), 'Pounce: Ambush off, Pounce 3, Swarm 3 (Pounce): +3 Attack for each other ally with Pounce'),
  'swarm-matriarch': ('mdv', dict(attack=2, health=12, wait=1, effects={'flying': True, 'swarm': ['skill:swarm'], 'swarmN': 3}, levelBonus=LB), 'Swarm: Esprit and Offspring off, Swarm 3 (Swarm): +3 Attack for each other ally with Swarm'),
}
cp, pp = 'canonical/cards.json', 'canonical/map-pools.json'; cards = json.load(open(cp, encoding='utf-8')); raw = open(pp, encoding='utf-8').read(); pools = json.loads(raw); by = {c['id']: c for c in cards}
for cid, (m, new, why) in CARDS.items():
  c = by[cid]; old = f"{c['attack']}/{c['health']} Wait {c.get('wait', 0)} {json.dumps(c.get('effects') or {})}"; c.update(new); c.pop('levelSkills', None); c.pop('unattainable', None)
  s = next((by[i]['source'] for i in pools['maps'][m]['cards'] if (by[i].get('source') or {}).get('kind') == 'pack' and by[i]['source'].get('map') == m), None)
  c['source'] = dict(s) if s else {'kind': 'pack', 'tier': 4, 'map': m}
  c['creatorNote'] = ((c.get('creatorNote') or '') + f" 2027-01-01 (FUN2): {old} -> {c['attack']}/{c['health']} Wait {c.get('wait', 0)} {json.dumps(c['effects'])}, on {m}'s list. {why}.").strip()
  if cid not in pools['maps'][m]['cards']: pools['maps'][m]['cards'].append(cid); pools['_changes'].append(f'2027-01-01 FUN2 add {cid} to {m}: {why}')
  print(f"{cid} ({c.get('rarity')}): {old} -> {c['attack']}/{c['health']} Wait {c.get('wait', 0)} {json.dumps(c['effects'])} on {m}, source {c['source']}")
if '--apply' in sys.argv:
  l1 = raw.split('\n')[1]; open(pp, 'w', encoding='utf-8').write(json.dumps(pools, indent=len(l1) - len(l1.lstrip()), ensure_ascii='\\u' in raw) + ('\n' if raw.endswith('\n') else ''))
  open(cp, 'w', encoding='utf-8').write(json.dumps(cards, indent=2, ensure_ascii=True) + '\n'); print('written')
