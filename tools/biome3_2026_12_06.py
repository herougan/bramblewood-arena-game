#!/usr/bin/env python3
"""2026-12-06 (BIOME3, owner BIOMESURVEY1-3 11:43: "one each map ... there must be 1 unique one at least"): every Maps 0-40 map gets a
field no other map plays. Writes the renamed fields (a built rule under a map's own name: rules.<key>As names the arena_app.js FIELD_AS
entry) into docs/design/field3-2026-12-01.json, the swaps on Maps 4-40 (docs/design/biomesurvey1-2026-12-06.md, "BIOME3 build"), their
FIELD4 reference rows (docs/design/skdist2-2026-12-03.json), then runs tools/field3_apply.py. Run once; asserts every edit lands."""
import json, os, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
F3P, SKP = 'docs/design/field3-2026-12-01.json', 'docs/design/skdist2-2026-12-03.json'
F = json.load(open(F3P, encoding='utf-8'))
S = json.load(open(SKP, encoding='utf-8'))
FL, REFS = F['_fields'], S['field4']['refs']

# ---- 1. the renamed fields: id -> (FIELD3 id it renames or None, rule key, English name). Rules: the base's, plus <key>As = id.
RENAMES = {
    'stillWater': (None, 'permaTide', 'Still Water'),          # Perma-tide without Rapids (built, on no map before)
    'seaSurge': ('rapids', 'permaTide', 'Sea Surge'),
    'cypressKnees': ('tangledRoots', 'tangledRoots', 'Cypress Knees'),
    'mangroveRoots': ('tangledRoots', 'tangledRoots', 'Mangrove Roots'),
    'lianas': ('tangledRoots', 'tangledRoots', 'Lianas'),
    'stranglerFig': ('tangledRoots', 'tangledRoots', 'Strangler Fig'),
    'eyesInWater': ('haunted', 'haunted', 'Eyes in the Water'),
    'owlCalls': ('haunted', 'haunted', 'Owl Calls'),
    'wolfHowl': ('haunted', 'haunted', 'Wolf Howl'),
    'tremors': ('haunted', 'haunted', 'Tremors'),
    'echoes': ('haunted', 'haunted', 'Echoes'),
    'frogChorus': ('haunted', 'haunted', 'Frog Chorus'),
    'fernThicket': ('undergrowth', 'undergrowth', 'Fern Thicket'),
    'prairieGrass': ('undergrowth', 'undergrowth', 'Prairie Grass'),
    'oceanSwell': ('awash', 'awash', 'Ocean Swell'),
    'driftingFloes': ('awash', 'awash', 'Drifting Floes'),
    'thinIce': ('slippery', 'slippery', 'Thin Ice'),
    'geyser': ('lavaSpout', 'lavaSpout', 'Geyser'),
    'caveIn': ('landslide', 'landslide', 'Cave-in'),
    'waterfallSpray': ('misty', 'misty', 'Waterfall Spray'),
    'burrowDust': ('misty', 'misty', 'Burrow Dust'),
    'floodedForest': ('highTide', 'highTide', 'Flooded Forest'),
    'jungleDusk': ('twilight', 'twilight', 'Jungle Dusk'),
    'glowingFungi': ('sporeCloud', 'sporeCloud', 'Glowing Fungi'),
    'puffballs': ('sporeCloud', 'sporeCloud', 'Puffballs'),
    'monsoon': ('thunderstorm', 'thunderstorm', 'Monsoon'),
    'coveTide': ('tide', 'tide', 'Cove Tide'),
    'risingWater': ('tide', 'tide', 'Rising Water'),
    'reflections': ('mirage', 'mirage', 'Reflections'),
    'blackWater': ('crushingDepths', 'crushingDepths', 'Black Water'),
}
for fid, (base, key, name) in RENAMES.items():
    assert fid not in FL, fid
    rules = dict(FL[base]['rules']) if base else {key: True}
    assert key in rules, (fid, key)
    rules[key + 'As'] = fid
    FL[fid] = {'name': name, 'rules': rules, 'slot': FL[base]['slot'] if base else 'T', 'built': True, **({'as': base} if base else {})}
    REFS[fid] = list(REFS[base]) if base else []

# ---- 2. the maps: renames in place, rewrites where a field leaves a map
def rename(num, old, new):
    e = F[str(num)]; hit = 0
    e['pool'] = [new if x == old else x for x in e['pool']]
    for k, ids in e['fights'].items():
        if old in ids: e['fights'][k] = [new if x == old else x for x in ids]; hit += 1
    b = e['boss']
    if old in b['picks']: b['picks'] = [new if x == old else x for x in b['picks']]; hit += 1
    if old in b['tuned']: b['tuned'][new] = b['tuned'].pop(old)
    assert hit and all(old not in v for v in e['fights'].values()) and old not in b['picks'] and old not in b['tuned'] and old not in e['pool'], (num, old)

def rewrite(num, pool, fights, picks=None, tuned=None):
    e = F[str(num)]
    assert set(fights) == set(e['fights']), (num, sorted(e['fights']))
    e['pool'], e['fights'] = pool, fights
    if picks is not None: e['boss']['picks'] = picks
    if tuned is not None: e['boss']['tuned'] = tuned

for num, old, new in [(4, 'tide', 'stillWater'), (6, 'tangledRoots', 'cypressKnees'), (7, 'haunted', 'eyesInWater'), (10, 'undergrowth', 'fernThicket'),
                      (12, 'tangledRoots', 'mangroveRoots'), (13, 'rapids', 'seaSurge'), (15, 'awash', 'oceanSwell'), (16, 'undergrowth', 'prairieGrass'),
                      (18, 'tangledRoots', 'lianas'), (21, 'haunted', 'wolfHowl'), (33, 'haunted', 'echoes'), (33, 'landslide', 'caveIn'),
                      (34, 'misty', 'waterfallSpray'), (36, 'tide', 'floodedForest')]:
    rename(num, old, new)
# Mist leaves the Old Bramble (Map 0's own): the old wood plays its moonlit night; Fog where the Mist stood on 0-B-3
rewrite(11, ['tangledRoots', 'owlCalls', 'fog'], {'0-B-1': ['tangledRoots'], '0-B-2': ['owlCalls'], '0-B-3': ['owlCalls', 'fog']}, ['tangledRoots', 'owlCalls'], {'tangledRoots': {'count': 2}})
# Cloudy leaves the Long Grass (Clovermead's own)
F['16']['fights']['15-4'] = ['prairieGrass']; F['16']['pool'] = ['prairieGrass', 'midsummer', 'windy']
# Freezing leaves the Tundra (the Ice Hollow's own); Hail stays the Tundra's
rewrite(22, ['frozen', 'hail', 'windy'], {'17-1': ['frozen', 'hail'], '17-2': ['hail', 'windy'], '17-3': ['frozen'], '17-4': ['hail', 'windy'], '17-5': ['frozen', 'windy'],
                                          '17-6': ['hail'], '17-7': ['frozen', 'hail']}, ['frozen', 'hail', 'windy'])
# Cloudy and Mist leave the Quiet Summit: snow on the summit (Frigid) in their place
rewrite(27, ['frozen', 'midsummer', 'quietContemplation'], {'21-1': ['frozen'], '21-2': ['midsummer'], '21-3': ['frozen', 'midsummer'], '21-4': ['midsummer'],
                                                            '21-5': ['quietContemplation', 'frozen']})
# Rimefire Springs: Lava Spout reads Geyser (the Basalt Steps keep Lava Spout); Hail leaves (the Tundra's own)
rewrite(28, ['frozen', 'geyser', 'sulphurFumes'], {'22-1': ['frozen'], '22-2': ['sulphurFumes', 'geyser'], '22-3': ['frozen', 'sulphurFumes'], '22-4': ['geyser'],
                                                   '22-5': ['frozen', 'geyser'], '22-6': ['sulphurFumes'], '22-7': ['frozen']}, ['frozen', 'geyser'])
# Ash Rain leaves Ashen Spurn and the Eye (the Sundered Peak's own); Ashy leaves the Basalt Steps (Ashen Spurn's own)
rewrite(29, ['heatwave', 'windy', 'ashy'], {'19-1': ['heatwave', 'windy'], '19-2': ['ashy'], '19-3': ['heatwave'], '19-4': ['windy', 'ashy'], '19-5': ['heatwave', 'ashy']})
rewrite(30, ['lavaSpout', 'sulphurFumes', 'heatwave'], {'19-A-1': ['lavaSpout'], '19-A-2': ['lavaSpout', 'sulphurFumes'], '19-A-3': ['heatwave'], '19-A-4': ['sulphurFumes', 'heatwave'],
                                                        '19-A-5': ['lavaSpout'], '19-A-6': ['lavaSpout', 'heatwave'], '19-A-7': ['sulphurFumes'], '19-A-8': ['heatwave', 'lavaSpout'],
                                                        '19-A-9': ['lavaSpout', 'sulphurFumes']}, ['lavaSpout', 'heatwave', 'sulphurFumes'])
rewrite(31, ['volcano', 'sulphurFumes', 'tremors'], {'20-A-1': ['volcano', 'tremors'], '20-A-2': ['sulphurFumes', 'tremors'], '20-A-3': ['volcano'], '20-A-5': ['sulphurFumes'],
                                                     '20-A-6': ['tremors'], '20-A-7': ['volcano', 'sulphurFumes']}, ['volcano', 'sulphurFumes', 'tremors'])
# Wildfire Front leaves the Sundered Peak (Savanna Reaches' own)
rewrite(32, ['heatwave', 'windy', 'ashRain'], {'20-1': ['heatwave', 'windy'], '20-2': ['ashRain'], '20-3': ['heatwave', 'ashRain'], '20-4': ['windy'], '20-5': ['heatwave', 'windy'],
                                               '20-6': ['ashRain'], '20-7': ['heatwave', 'ashRain'], '20-8': ['windy'], '20-9': ['windy', 'ashRain']})
# Bamboo Forest: Tall Grass (bamboo is a giant grass; Backstab premieres on 25) for Undergrowth; Mist leaves (Map 0's own)
rewrite(35, ['tallGrass', 'rain', 'tangledRoots'], {'35-1': ['tallGrass'], '35-2': ['rain', 'tangledRoots'], '35-3': ['tallGrass', 'rain'], '35-4': ['tangledRoots'],
                                                    '35-5': ['tallGrass', 'tangledRoots'], '35-6': ['rain']}, ['tallGrass', 'rain', 'tangledRoots'])
# the maps still to build (pools; their fights are placeholders)
for num, pool, fights, picks, tuned in [
        (24, ['frozen', 'fog', 'thinIce'], {'24-1': ['frozen', 'thinIce'], '24-2': ['fog'], '24-3': ['frozen', 'fog'], '24-4': ['thinIce', 'fog'], '24-5': ['frozen']},
         ['frozen', 'fog', 'thinIce'], {'frozen': {'frostCount': 2}}),
        (37, ['jungleDusk', 'rain', 'tangledRoots'], {'37-1': ['jungleDusk'], '37-2': ['rain', 'tangledRoots'], '37-3': ['jungleDusk', 'rain'], '37-4': ['tangledRoots'],
                                                      '37-5': ['jungleDusk', 'tangledRoots']}, ['jungleDusk', 'rain', 'tangledRoots'], {'tangledRoots': {'count': 2}}),
        (38, ['longNight', 'fog', 'stranglerFig'], {'38-1': ['longNight', 'stranglerFig'], '38-2': ['fog'], '38-3': ['stranglerFig', 'fog'], '38-4': ['longNight'],
                                                    '38-5': ['longNight', 'fog']}, ['longNight', 'fog', 'stranglerFig'], {'stranglerFig': {'count': 2}}),
        (39, ['longNight', 'glowingFungi', 'rain'], {'39-1': ['longNight', 'glowingFungi'], '39-2': ['rain'], '39-3': ['glowingFungi', 'rain'], '39-4': ['longNight'],
                                                     '39-5': ['longNight', 'rain']}, ['longNight', 'glowingFungi', 'rain'], {'glowingFungi': {'count': 2}}),
        (40, ['longNight', 'monsoon', 'rain'], {'40-1': ['longNight', 'monsoon'], '40-2': ['rain'], '40-3': ['monsoon', 'rain'], '40-4': ['longNight'],
                                                '40-5': ['longNight', 'rain']}, ['longNight', 'monsoon', 'rain'], {'monsoon': {'count': 2}})]:
    assert F[str(num)].get('pending'), num
    rewrite(num, pool, fights, picks, tuned)

# every id a map names is a field; every fight keeps one at least
for num in (str(i) for i in range(41)):
    e = F[num]
    for k, v in list(e['fights'].items()) + [('boss', e['boss']['picks'])]:
        assert v and all(x in FL for x in v), (num, k, v)
    assert set(e['boss']['tuned']) <= set(e['boss']['picks']), (num, e['boss']['tuned'])

F['_meta']['biome3'] = ('2026-12-06 (BIOME3, owner BIOMESURVEY1-3): every map holds a field no other map plays (tests/biome3-2026-12-06.js). A renamed field is a built '
                        'rule under the map\'s own name: its rules carry <key>As = its id (arena_app.js FIELD_AS gives the name, icon and art) and "as" names the FIELD3 id it renames.')
open(F3P, 'w', encoding='utf-8').write(json.dumps(F, indent=1, ensure_ascii=False))
open(SKP, 'w', encoding='utf-8').write(json.dumps(S, indent=1, ensure_ascii=False) + '\n')
subprocess.check_call(['python3', 'tools/field3_apply.py'])
