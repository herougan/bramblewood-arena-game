#!/usr/bin/env python3
# 2026-12-14 (package TILES1-FIELDS20, TILESPLAN1 row 2; owner's design session 2026-12-13, MAPS 0-40 fields column; plan section 3):
# the six tile fields of Maps 0-20 and the pool edits, in docs/design/field3-2026-12-01.json (the one source), then tools/field3_apply.py
# writes canonical/map-fields.json. Also the FIELD4 reference rows (docs/design/skdist2-2026-12-03.json field4.refs) of the new fields.
# The orchard trio (Map 11: Windfall, Harvest Moon, Wasp Nest) waits for TILES1-8 / TILES1-9. Safe to run twice.
import json, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'docs/design/field3-2026-12-01.json')
REFS = os.path.join(ROOT, 'docs/design/skdist2-2026-12-03.json')

NEW = {  # the engine's rules (bramblewood-engine.js F20_DEF); "2 slots a side" = TILES1-8 default a
    'gatorChannels': {'name': 'Gator Channels', 'rules': {'gatorChannels': 2}, 'slot': '-', 'built': True},
    'stalactites':   {'name': 'Stalactites', 'rules': {'stalactites': 25}, 'slot': '-', 'built': True},
    'timberfall':    {'name': 'Timberfall', 'rules': {'timberfall': 25}, 'slot': '-', 'built': True},
    'mudFlats':      {'name': 'Mud Flats', 'rules': {'mudFlats': 2, 'tide': True}, 'slot': 'T', 'built': True},
    'highBranches':  {'name': 'High Branches', 'rules': {'highBranches': 2}, 'slot': '-', 'built': True},
    'desertChill':   {'name': 'Desert Chill', 'rules': {'desertChill': True}, 'slot': '-', 'built': True},
}
# what each new field's Environment text names (FIELD4: no field names a skill before its premiere)
NEW_REFS = {'gatorChannels': ['tide', 'flying'], 'stalactites': ['flying'], 'timberfall': ['flying'], 'mudFlats': ['tide', 'swift', 'pounce'],
            'highBranches': [], 'desertChill': [], 'tallGrass': ['stealth', 'pounce']}  # Tall Grass: Backstab moved to its Codex note (Backstab is first on Map 34)

# map number -> pool, fights {node: [field ids]}, boss {picks, tuned}; only the maps that change
MAPS = {
    '1': dict(pool=['twilight', 'midsummer', 'rain'],                       # - Timber Fair
              boss={'picks': ['twilight'], 'tuned': {}}),
    '6': dict(pool=['gatorChannels', 'cypressKnees', 'fog', 'tide'],        # + Gator Channels*, - Swamp Fever (Map 7's own)
              fights={'5-1': ['gatorChannels'], '5-2': ['fog'], '5-3': ['cypressKnees', 'gatorChannels'], '5-4': ['tide'],
                      '5-5': ['gatorChannels', 'tide'], '5-6': ['fog', 'cypressKnees']},
              boss={'picks': ['gatorChannels', 'cypressKnees', 'tide'], 'tuned': {}}),
    '8': dict(pool=['sporeCloud', 'funkySpores', 'longNight', 'rain'],      # + Funky Spores, - Swamp Fever (1 in 4)
              fights={'7-1': ['sporeCloud'], '7-2': ['funkySpores'], '7-3': ['sporeCloud', 'rain'], '7-4': ['longNight', 'sporeCloud'],
                      '7-5': ['funkySpores', 'rain']}),
    '9': dict(pool=['dark', 'stalactites', 'sulphurFumes', 'echoes'],       # Stalactites* replaces Cave-in
              fights={'8-1': ['dark', 'stalactites'], '8-2': ['stalactites', 'echoes'], '8-3': ['sulphurFumes', 'dark'], '8-4': ['dark', 'echoes'],
                      '8-5': ['sulphurFumes', 'stalactites'], '8-6': ['echoes', 'sulphurFumes'], '8-7': ['dark', 'sulphurFumes']},
              boss={'picks': ['dark', 'stalactites'], 'tuned': {'dark': {'dark': 'pitch'}, 'stalactites': {'stalactites': 50}}}),
    '10': dict(name='Briar Garden'),                                        # MAPS3 renamed the map (was The Briar Glade)
    '12': dict(pool=['timberfall', 'fernThicket', 'fog', 'rain', 'timberFair'],  # + Timberfall*
               fights={'13-1': ['fernThicket'], '13-2': ['timberfall', 'fog'], '13-3': ['fernThicket', 'timberFair'], '13-4': ['timberfall', 'rain'],
                       '13-5': ['fernThicket', 'fog'], '13-6': ['rain', 'timberFair'], '13-7': ['timberfall', 'fernThicket']},
               boss={'picks': ['timberfall', 'fog'], 'tuned': {'fog': {'fogOdds': 50}}}),
    '13': dict(pool=['mudFlats', 'tide', 'mangroveRoots', 'fog'],           # + Mud Flats*, - Swamp Fever (1 in 4)
               fights={'9-1': ['mudFlats'], '9-2': ['mangroveRoots'], '9-3': ['tide', 'fog'], '9-4': ['mudFlats', 'mangroveRoots'],
                       '9-5': ['mangroveRoots', 'fog'], '9-6': ['mudFlats', 'fog']},
               boss={'picks': ['tide', 'mudFlats', 'mangroveRoots'], 'tuned': {'tide': {'highTide': True}}}),
    '14': dict(pool=['slippery', 'tide', 'dark'],                            # - Sea Surge
               fights={'4-1': ['slippery'], '4-2': ['tide', 'dark'], '4-3': ['slippery', 'tide'], '4-4': ['slippery', 'dark']},
               boss={'picks': ['slippery', 'tide', 'dark'], 'tuned': {}}),
    '15': dict(pool=['awash', 'tide', 'thunderstorm'],                       # - River Rapids
               fights={'10-1': ['awash'], '10-2': ['thunderstorm'], '10-3': ['tide'], '10-4': ['awash', 'tide'], '10-5': ['tide', 'thunderstorm'],
                       '10-6': ['awash', 'thunderstorm'], '10-7': ['thunderstorm'], '10-8': ['awash']}),
    '16': dict(pool=['tallGrass', 'midsummer', 'windy'],                     # + Tall Grass*, - Prairie Grass
               fights={'15-1': ['tallGrass'], '15-2': ['windy'], '15-3': ['midsummer'], '15-4': ['tallGrass', 'midsummer'], '15-5': ['windy', 'midsummer'],
                       '15-6': ['tallGrass', 'windy']},
               boss={'picks': ['tallGrass', 'midsummer', 'windy'], 'tuned': {'windy': {'wind': 'gale'}}}),
    '18': dict(pool=['highBranches', 'undergrowth', 'lianas', 'rain'],      # + High Branches*, - Thunderstorm
               fights={'14-A-1': ['highBranches'], '14-A-2': ['lianas', 'rain'], '14-A-3': ['rain'], '14-A-4': ['highBranches', 'undergrowth']},
               boss={'picks': ['highBranches', 'undergrowth', 'rain'], 'tuned': {}}),
    '20': dict(pool=['mirage', 'desertChill', 'heatwave2', 'quicksand'],    # + Desert Chill*, Scorching II, - Sandstorm
               fights={'18-A-1': ['desertChill'], '18-A-2': ['heatwave2', 'mirage'], '18-A-3': ['desertChill', 'mirage'], '18-A-4': ['heatwave2', 'desertChill'],
                       '18-A-5': ['heatwave2'], '18-A-6': ['heatwave2', 'mirage'], '18-A-7': ['desertChill', 'quicksand'], '18-A-8': ['heatwave2', 'quicksand']},
               boss={'picks': ['heatwave2', 'quicksand', 'mirage'], 'tuned': {'heatwave2': {'heatLevel': 3}, 'quicksand': {'quicksand': 3}}}),
}


def main():
    d = json.load(open(SRC, encoding='utf-8'))
    F = d['_fields']
    for k, v in NEW.items(): F[k] = v
    F.pop('caveIn', None)  # the owner's 12-13 list: Cave-in leaves Maps 0-40 (it played on Map 9 only)
    F['funkySpores']['name'] = 'Funky Spores'; F['funkySpores']['slot'] = '-'; F['funkySpores']['built'] = True  # built since FIELD3
    F['heatwave']['name'] = 'Scorching'  # the owner's grades: the base has no numeral
    for num, e in MAPS.items():
        m = d[num]
        if 'name' in e: m['name'] = e['name']
        if 'pool' in e: m['pool'] = e['pool']
        if 'fights' in e:
            assert set(e['fights']) == set(m['fights']), (num, sorted(m['fights']))
            m['fights'] = e['fights']
        if 'boss' in e: m['boss'] = dict(m['boss'], **e['boss'])
    d['_meta']['tiles1f20'] = ('2026-12-14 (TILES1-FIELDS20, owner design session 12-13): Gator Channels (6), Stalactites (9, was Cave-in), Timberfall (12), '
                               'Mud Flats (13), High Branches (18), Desert Chill (20); pools of Maps 1, 6, 8, 13-16, 18, 20 as his list; Scorching II on Map 20; '
                               'tools/tiles1f20_fields_2026_12_14.py. The orchard trio (Map 11) waits for TILES1-8 / -9.')
    open(SRC, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
    r = json.load(open(REFS, encoding='utf-8'))
    for k, v in NEW_REFS.items(): r['field4']['refs'][k] = v
    open(REFS, 'w', encoding='utf-8').write(json.dumps(r, ensure_ascii=False, indent=1) + '\n')
    subprocess.check_call([sys.executable, os.path.join(ROOT, 'tools/field3_apply.py')])


if __name__ == '__main__':
    main()
