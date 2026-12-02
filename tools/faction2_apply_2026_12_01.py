#!/usr/bin/env python3
# 2026-12-01 (package FACTION2-build; owner 12-01 00:23, FACTION2-1..3 a): writes the faction cards of docs/design/faction2-2026-12-01.json
# into canonical/cards.json: the refits (Level 1 stats at the card's track map, FACTION2-3 a), the skills the design adds, the 30 new cards
# (8 Otter, 12 Hummingbird, 10 Ford folk; no art yet, the emoji stands in), the three cards that join the Factions pool and the four that leave.
# Mechanics the engine does not have yet use the nearest one it has (the design's own stand-ins):
#   Rivergate Quartermaster  "every ally Armor 1 until the end of the turn"  -> On Ready: Grant Armor 1 to every ally (for the fight)
#   Sunspire Chorister       "every ally +1 Attack until the end of the turn" -> On Ready: +1 Attack to every other ally (Buff all)
#   Sunspire Skyguide        "grant Flying for a round"                       -> On Ally Played: Grant Flying to that ally (for the fight)
# Usage: python3 tools/faction2_apply_2026_12_01.py [--dry]. A re-run changes nothing.
import json, os, sys, uuid

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
CARDS = os.path.join(ROOT, 'canonical', 'cards.json')
DESIGN = json.load(open(os.path.join(ROOT, 'docs', 'design', 'faction2-2026-12-01.json')))
NOTE = '2026-12-01 (package FACTION2-build, owner 12-01 00:23; FACTION2-3 a): '

ADJ = lambda n: {'on': 'onDeath', 'do': 'damage', 'amount': n, 'who': 'enemy', 'sub': 'adjacent', 'dmgType': 'physical'}
# skills the design adds to existing cards (merged into effects / levelSkills)
ADD = {
  'river-warden': {'wave': True},
  'riverstone-slinger': {'snipe': 1},
  'optio-of-the-ford': {'armor': 1},
  'otter-scout': {'keenSense': True, 'momentum': True},
  'pike-lancer': {'loneWolf': [1, 1]},
  'helmeted-otter': {'taunt': True},
  'riverbed-diver': {'ambush': 2},
  'otter-centurion': {'armor': 1},
  'dominion-nestguard': {'triggers': [{'on': 'onSpawn', 'do': 'addWait', 'amount': 1, 'who': 'enemy', 'sub': 'adjacent'}]},
  'hush-wing-spy': {'triggers': [{'on': 'onDeath', 'do': 'drawCard', 'count': 1}]},
  'swordbill-challenger': {'momentum': True},
  'voidfeather-scout': {'keenSense': True},
  'gold-throated-acolyte': {'ambush': 2},
}
ADD_LEVEL = {'sunspire-sky-sovereign': {'4': {'kinship': {'type': 'Hummingbird', 'atk': 1, 'hp': 1}}}}
SIDE = {'otters': '', 'hummingbirds': 'tribes', 'generic': 'shared'}
JOIN = ['otter-centurion', 'crimson-wing-drumcaller', 'mother-carrier']
# the design's 2/7 Shell-Cracker would be the Farm Dog's twin line (tests/content12: no identical lines): 2/6 keeps its shape (88% of N at Map 0)
STATS = {'shell-cracker': (2, 6)}

OT = {'icon': '🦦', 'archetypes': ['River', 'Otter'], 'species': ['Mustelid'], 'animal': 'otter'}
HB = {'icon': '🐦', 'archetypes': ['Hummingbird'], 'species': ['Bird'], 'animal': 'hummingbird'}
FLY = {'flying': True}
NEW = {
  'rivergate-bulwark': (OT, {'bulwark': 1, 'anchor': True}, 'It plants its feet in the riverbed and the current goes around.'),
  'rivergate-toll-keeper': (OT, {'tribute': 1, 'armor': 1}, 'One shell to cross. Two if you argue.'),
  'rivergate-sapper': (OT, {'siege': 1, 'triggers': [ADJ(2)]}, 'It digs under walls and leaves a last surprise.'),
  'rivergate-quartermaster': (OT, {'triggers': [{'on': 'onReady', 'do': 'grant', 'who': 'ally', 'sub': 'all', 'skill': 'armor', 'armor': 1}]}, 'Every otter gets a shell plate. Every plate is counted.'),
  'prefect-of-rivergate': (OT, {'liege': True, 'armor': 2}, 'It keeps the peace by keeping the crown.'),
  'rivergate-admiral': (dict(OT, animal='giant otter'), {'tide': True, 'wave': True, 'kinship': {'type': 'River', 'atk': 1, 'hp': 0}}, 'The river is a road, and it owns every boat on it.'),
  'rivergate-consul': (dict(OT, animal='giant otter'), {'king': True, 'armor': 2}, 'Elected by the bank, crowned by the current.'),
  'imperator-of-rivergate': (dict(OT, animal='giant otter'), {'leader': True, 'king': True, 'inspiring': 2}, 'Every ford from the mountains to the sea answers to one voice.'),
  'andean-hillstar': (HB, dict(FLY, diurnal=True, loneWolf=[1, 1]), 'It sleeps through the frost and fights alone at dawn.'),
  'sunspire-skyguide': (HB, dict(FLY, triggers=[{'on': 'onAllyPlayed', 'do': 'grant', 'who': 'ally', 'sub': 'subject', 'skill': 'flying', 'flying': True}]), 'It shows the young ones where the wind will hold them.'),
  'cobalt-talon-captain': (HB, dict(FLY, loyal=[1, 2], triggers=[{'on': 'onSpawn', 'do': 'grantShield', 'allies': 3}]), 'Blue wings in a ring, and the captain in the middle.'),
  'crimson-wing-duelmaster': (HB, dict(FLY, twinStrike=True, pierce=1), 'Two strikes before the first one lands.'),
  'sunfeather-gatewarden': (HB, dict(FLY, taunt=True), 'It hovers in the gate and dares you to pass.'),
  'long-billed-starthroat': (HB, dict(FLY, boomerang=True), 'Out across the field and back before you blink.'),
  'sunfeather-nectar-steward': (HB, dict(FLY, tribute=1), 'Every flower pays a sip to the tribe.'),
  'green-backed-firecrown': (HB, dict(FLY, siege=1, triggers=[ADJ(2)]), 'It flies at the walls with a spark in its crown.'),
  'sunspire-chorister': (HB, dict(FLY, triggers=[{'on': 'onReady', 'do': 'buffAll', 'amount': 1}]), 'When it sings, every wing beats faster.'),
  'sunfeather-viceroy': (HB, dict(FLY, liege=True, esprit=1), 'It rules in the matriarch\'s name and flies in her colours.'),
  'sunspire-high-cantor': (HB, dict(FLY, kinship={'type': 'Hummingbird', 'atk': 1, 'hp': 0}), 'One note from the spire and the whole tribe sharpens.'),
  'sunfeather-matriarch': (HB, dict(FLY, leader=True, king=True, esprit={'v': 2, 'hp': 2}), 'Every flower on the sunward slopes was planted for her.'),
  'ford-dragonfly': ({'icon': '🪰', 'archetypes': ['Insect', 'River'], 'species': ['Insect'], 'animal': 'dragonfly'}, dict(FLY, speed={'kind': 'swift'}), 'It patrols the ford faster than any boat.'),
  'ford-crayfish': ({'icon': '🦞', 'archetypes': ['River'], 'species': ['Crustacean'], 'animal': 'crayfish'}, {'armor': 1, 'pounce': 1}, 'It backs under a stone and snaps at every toe.'),
  'ford-polecat': ({'icon': '🦡', 'archetypes': ['River', 'Field'], 'species': ['Mustelid'], 'animal': 'polecat'}, {'bleed': 1, 'loneWolf': [1, 1]}, 'It hunts the riverbank alone and leaves a mark.'),
  'ford-pond-turtle': ({'icon': '🐢', 'archetypes': ['Turtle', 'Pond'], 'species': ['Reptile'], 'animal': 'turtle'}, {'armor': 2, 'anchor': True}, 'It sat on that stone before the ford had a name.'),
  'ford-black-stork': ({'icon': '🪶', 'archetypes': ['Bird', 'River'], 'species': ['Bird'], 'animal': 'stork'}, dict(FLY, triggers=[{'on': 'onReady', 'do': 'damage', 'amount': 2, 'who': 'enemy', 'sub': 'adjacent', 'dmgType': 'physical'}]), 'It waits in the shallows, then strikes once.'),
  'ford-wels-catfish': ({'icon': '🐟', 'archetypes': ['Fish', 'River'], 'species': ['Fish'], 'animal': 'catfish'}, {'tide': True, 'darksight': True, 'twinStrike': True}, 'It feels you in the dark water long before it sees you.'),
  'truce-swan': ({'icon': '🦢', 'archetypes': ['Bird', 'River'], 'species': ['Bird'], 'animal': 'swan'}, dict(FLY, guardian=True), 'It spreads its wings over whoever reaches the ford first.'),
  'ford-capybara': ({'icon': '🦫', 'archetypes': ['River', 'Swamp'], 'species': ['Rodent'], 'animal': 'capybara'}, {'taunt': True, 'nursing': 1}, 'Everyone rests against the capybara. It does not mind.'),
  'ford-crane': ({'icon': '🪶', 'archetypes': ['Bird', 'River'], 'species': ['Bird'], 'animal': 'crane'}, dict(FLY, tribute=1, keenSense=True), 'It counts the travellers from above and takes its share.'),
  'ford-giant-salamander': ({'icon': '🦎', 'archetypes': ['River', 'Newt'], 'species': ['Amphibian'], 'animal': 'salamander'}, {'tide': True, 'regen': 2}, 'Older than the willow, and nearly as patient.'),
}
TEMPLATE_KEYS = ['tags', 'test', 'locked', 'resist', 'dmgType', 'exileCost', 'graceCost', 'metalCost', 'stoneCost', 'devilryCost', 'mechanicLine', 'splashEffect']
SPEECH = {k: ['', '', ''] for k in ['idle', 'onHit', 'onDeath', 'onSkill', 'onSpawn', 'onAttack']}

def main():
  dry = '--dry' in sys.argv
  raw = open(CARDS).read(); cards = json.loads(raw); by = {c['id']: c for c in cards}
  tpl = by['legate-of-rivergate']; nid = max(c.get('numericId') or 0 for c in cards)
  changed = []
  rows = [(c, 'otters') for c in DESIGN['sides']['otters']['cards']] + [(c, 'hummingbirds') for c in DESIGN['sides']['hummingbirds']['cards']] + [(c, 'generic') for c in DESIGN['generic']]
  for row, side in rows:
    cid = row['id']; c = by.get(cid)
    if c is None:
      look, eff, flavor = NEW[cid]; nid += 1
      c = {k: json.loads(json.dumps(tpl[k])) for k in TEMPLATE_KEYS}
      c.update({'id': cid, 'cost': row['cost'], 'icon': look['icon'], 'name': row['name'], 'uuid': str(uuid.uuid5(uuid.NAMESPACE_URL, 'bramblewood/' + cid)),
        'wait': row['wait'], 'attack': row['attack'], 'health': row['health'], 'flavor': flavor, 'rarity': row['rarity'], 'effects': eff,
        'species': look['species'], 'animal': look['animal'], 'archetypes': look['archetypes'], 'source': {'kind': 'pack', 'tier': 11, 'side': SIDE[side]} if SIDE[side] else {'kind': 'pack', 'tier': 11},
        'speeches': json.loads(json.dumps(SPEECH)), 'numericId': nid,
        'creatorNote': NOTE + 'new %s card, Map %d of the faction track (%s). No art yet: the emoji stands in.' % ({'otters': 'Otter', 'hummingbirds': 'Hummingbird', 'generic': 'Ford folk'}[side], row['map'], row['form'])})
      cards.append(c); by[cid] = c; changed.append(cid + ' (new)'); continue
    before = json.dumps(c, sort_keys=True)
    c['attack'], c['health'] = STATS.get(cid, (row['attack'], row['health']))
    for k, v in ADD.get(cid, {}).items():
      e = c.setdefault('effects', {})
      if k == 'triggers':
        have = e.setdefault('triggers', [])
        for t in v:
          if t not in have: have.append(t)
      else: e[k] = v
    for lv, sk in ADD_LEVEL.get(cid, {}).items(): c.setdefault('levelSkills', {}).setdefault(lv, {}).update(sk)
    if cid in JOIN: c['source'] = {'kind': 'pack', 'tier': 11, 'side': SIDE[side]} if SIDE[side] else {'kind': 'pack', 'tier': 11}
    if cid in JOIN: c.pop('basic', None); c.pop('basicSet', None); c.pop('awaitingSource', None) # a placed pool card: not an Otter basic (Base level, the Level 4 cap), not waiting
    if json.dumps(c, sort_keys=True) != before:
      if NOTE not in (c.get('creatorNote') or ''): c['creatorNote'] = ((c.get('creatorNote') or '') + ' ' + NOTE + 'Map %d of the faction track; Level 1 %s -> %d/%d%s.' % (row['map'], row['statsNow'], row['attack'], row['health'], (', + ' + ', '.join(sorted(list(ADD.get(cid, {}).keys()) + list(ADD_LEVEL.get(cid, {}).keys())))) if (cid in ADD or cid in ADD_LEVEL) else '')).strip()
      changed.append(cid)
  # leaving the pool: the Otter Riverguard is Base (the Otter starter top-up); the three Starter-rarity Hummingbirds join the starter set
  for cid, src in [('otter-riverguard', {'kind': 'base'}), ('violet-vane-fletcher', None), ('crimson-wing-duelist-cadet', None), ('cobalt-talon-skirmisher', None)]:
    c = by[cid]; before = json.dumps(c.get('source'))
    if src is None: c.pop('source', None)
    else: c['source'] = src
    if json.dumps(c.get('source')) != before:
      c['creatorNote'] = ((c.get('creatorNote') or '') + ' ' + NOTE + 'out of the Factions pool (%s).' % ('Base, the Otter starter top-up' if src else 'the starter set')).strip(); changed.append(cid + ' (leaves the pool)')
  ids = [c.get('numericId') for c in cards]; assert len(ids) == len(set(ids)), 'numericId collision'
  print(len(changed), 'cards changed:', ', '.join(changed))
  out = json.dumps(cards, indent=2) + '\n'
  if not dry and out != raw: open(CARDS, 'w').write(out)

if __name__ == '__main__': main()
