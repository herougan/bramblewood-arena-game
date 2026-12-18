#!/usr/bin/env python3
# 2026-12-19 (package FIELDFIX1, TESTDEBT4-B11; decision FIELDFIX1-1): re-places the road fields of Maps 0-40 in
# docs/design/field3-2026-12-01.json under the owner's two rules: every Maps 0-40 map and side map plays a field no other map
# plays (BIOMESURVEY1-3, 12-06 11:43), and no field names a skill before its premiere (12-03 15:18). Existing fields only (no
# arena_app.js change): renamed fields go back to their one map (Mist 0, Cove Tide to Smugglers' Grotto, Drifting Floes to the
# Ice Floes, Burrow Dust to the Long Burrow, Echoes 9, Lianas 18, Jungle Dusk 35, Underwater Currents 15, Twilight 33, Ashy 39);
# the maps left without one take an unused built field as a stand-in until the TILES1 fields of the owner's list are built
# (docs/design/tiles-fields-plan-2026-12-13.md section 3). The replacement fields follow that list where it names a built field.
# Fights keep 1-2 fields, bosses 2-3, no two fights in a row the same set; boss tunes stay unless their field left.
# Usage: python3 tools/fieldfix1/place.py [--check]   then python3 tools/field3_apply.py
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'docs/design/field3-2026-12-01.json')

# Seasons (EN6, built and in 12 packs, on no map): a FIELD3 field so a map can own it (the orchard, until Windfall / Harvest Moon)
NEW_FIELDS = {'seasons': {'rules': {'seasons': True}}}

# map number -> {pool, fights {node: [fields]}, boss picks (tuned kept for the fields still picked)}
PLAN = {
    # Map 1 Thistlewood: Twilight names Nocturnal (Map 7): Restless Sky, the other sky field, is its own
    '1': {'pool': ['restless', 'midsummer', 'rain'],
          'fights': {'1-1': ['restless'], '1-2': ['midsummer'], '1-3': ['rain'], '1-4': ['restless', 'rain']}, 'boss': ['restless']},
    # Map 9 Caves & Alcoves: Sulphur Fumes names Dry (Map 19) and leaves (the owner's list keeps Stalactites, Darkness, Echoes); 8-3 takes Echoes,
    # 8-6 a cave mist (Thick Fog), measured back in band
    '9': {'pool': ['dark', 'stalactites', 'echoes', 'fog'],
          'fights': {'8-1': ['echoes'], '8-2': ['stalactites', 'echoes'], '8-3': ['dark', 'echoes'], '8-4': ['dark', 'stalactites'],
                     '8-5': ['dark', 'echoes'], '8-6': ['dark', 'fog'], '8-7': ['stalactites']}, 'boss': ['dark', 'stalactites']},
    # Map 10 Briar Garden: Undergrowth names Pounce (11) and Evasive (15) and leaves; the owner's three fields stay; 12-3 takes Midsummer (the sunny glade)
    '10': {'pool': ['graspingBriars', 'rookRow', 'bishopPath', 'midsummer'],
           'fights': {'12-1': ['graspingBriars'], '12-2': ['rookRow'], '12-3': ['bishopPath', 'midsummer'], '12-4': ['graspingBriars', 'bishopPath'],
                      '12-5': ['bishopPath'], '12-6': ['graspingBriars']}, 'boss': ['graspingBriars', 'bishopPath']},
    # Map 11 Windfall Orchard: Seasons of its own (until the owner's orchard trio is built)
    '11': {'pool': ['rain', 'windy', 'timberFair', 'seasons'],
           'fights': {'25-1': ['rain', 'windy'], '25-2': ['timberFair', 'seasons'], '25-3': ['rain', 'timberFair'], '25-4': ['windy'],
                      '25-5': ['rain', 'seasons'], '25-6': ['windy', 'timberFair']}, 'boss': ['rain', 'windy', 'timberFair']},
    # Map 12 Redwood Giants: Fern Thicket names Evasive (15) and leaves; Rain and Timber Fair (its own pool) take its fights
    '12': {'pool': ['timberfall', 'fog', 'rain', 'timberFair'],
           'fights': {'13-1': ['rain'], '13-2': ['timberfall', 'fog'], '13-3': ['timberfall', 'timberFair'], '13-4': ['timberfall', 'rain'],
                      '13-5': ['timberfall', 'fog'], '13-6': ['timberfall', 'timberFair'], '13-7': ['fog', 'timberFair']}, 'boss': ['timberfall', 'fog']},
    # Map 21 Pinewood Taiga: Wolf Howl goes to the Border Skirmish; Consternation (the owner's signature here) stays
    '21': {'pool': ['frozen', 'longNight', 'consternation'],
           'fights': {'16-1': ['frozen', 'longNight'], '16-2': ['consternation'], '16-3': ['frozen'], '16-4': ['longNight', 'consternation'],
                      '16-5': ['frozen', 'consternation'], '16-6': ['longNight']}, 'boss': ['frozen', 'longNight', 'consternation']},
    # Map 22 Frostbitten Shore: Drifting Floes is the Ice Floes' own; the polar night (Long Night) and the icy shore (Slippery) take its fights
    # (Tide, the owner's list, measured 10-15 points too hard)
    '22': {'pool': ['frozen', 'hail', 'slippery', 'longNight'],
           'fights': {'61-1': ['frozen', 'longNight'], '61-2': ['hail'], '61-3': ['frozen', 'hail'], '61-4': ['slippery'], '61-5': ['frozen'],
                      '61-6': ['slippery', 'hail']}, 'boss': ['frozen', 'longNight', 'hail']},
    # Map 23 The Tide Pools: Cove Tide is Smugglers' Grotto's own; plain Tide (same rule) here, and Sea Surge of its own (until Rock Pools)
    '23': {'pool': ['tide', 'slippery', 'midsummer', 'seaSurge'],
           'fights': {'62-1': ['seaSurge', 'slippery'], '62-2': ['midsummer'], '62-3': ['tide', 'midsummer'], '62-4': ['slippery'], '62-5': ['tide'],
                      '62-6': ['slippery', 'midsummer']}, 'boss': ['tide', 'slippery', 'midsummer']},
    # Map 24 The Scout Camp: Icefall names Mountain Climber (28) and leaves; Prairie Grass (the high meadow) of its own
    '24': {'pool': ['thunderstorm', 'gale', 'prairieGrass', 'rain'],
           'fights': {'11-A-1': ['thunderstorm', 'gale'], '11-A-2': ['prairieGrass', 'rain'], '11-A-3': ['thunderstorm', 'prairieGrass']},
           'boss': ['thunderstorm', 'prairieGrass', 'rain']},
    # Map 26 Copper Quarry: Burrow Dust (the Long Burrow's) and Echoes (Map 9's) leave; Midsummer (the owner's list) for the dust, the pit's
    # dust (Thick Fog) and wind for the echoes
    '26': {'pool': ['landslide', 'midsummer', 'fog', 'windy'],
           'fights': {'64-1': ['landslide', 'midsummer'], '64-2': ['fog'], '64-3': ['landslide', 'fog'], '64-4': ['midsummer'], '64-5': ['landslide'],
                      '64-6': ['midsummer', 'windy']}, 'boss': ['landslide', 'midsummer', 'windy']},
    # Map 27 The Border Skirmish: Wolf Howl of its own (until Reinforcements)
    '27': {'pool': ['slippery', 'rain', 'windy', 'wolfHowl'],
           'fights': {'65-1': ['slippery', 'rain'], '65-2': ['windy'], '65-3': ['windy', 'wolfHowl'], '65-4': ['rain'],
                      '65-5': ['slippery'], '65-6': ['rain', 'windy']}, 'boss': ['slippery', 'rain', 'windy']},
    # Map 28 Painted Canyon: Echoes is Map 9's; Tunnel Wind (the canyon funnels the wind from their end) of its own (until Flash Flood)
    '28': {'pool': ['heatwave', 'windy', 'tunnelWind'],
           'fights': {'66-1': ['heatwave', 'tunnelWind'], '66-2': ['windy'], '66-3': ['heatwave', 'windy'], '66-4': ['tunnelWind'], '66-5': ['heatwave'],
                      '66-6': ['tunnelWind']}, 'boss': ['heatwave', 'tunnelWind']},
    # Map 29 Death Valley: Monsoon of its own (until Sunbaked Stones)
    '29': {'pool': ['heatwave', 'sandstorm', 'mirage', 'monsoon'],
           'fights': {'67-1': ['heatwave', 'sandstorm'], '67-2': ['mirage', 'monsoon'], '67-3': ['heatwave', 'mirage'], '67-4': ['sandstorm'],
                      '67-5': ['heatwave'], '67-6': ['sandstorm', 'mirage']}, 'boss': ['heatwave', 'sandstorm', 'mirage']},
    # Map 30 The Tar Pits: Geyser (the pits bubble) of its own (until Tar Seep)
    '30': {'pool': ['quicksand', 'sulphurFumes', 'fog', 'geyser'],
           'fights': {'68-1': ['quicksand', 'sulphurFumes'], '68-2': ['fog', 'geyser'], '68-3': ['quicksand', 'fog'], '68-4': ['sulphurFumes'],
                      '68-5': ['quicksand', 'geyser'], '68-6': ['sulphurFumes', 'fog']}, 'boss': ['quicksand', 'sulphurFumes', 'fog']},
    # Map 31 Bone Canyon: Burrow Dust is the Long Burrow's; Gale (the owner's list) takes its fights
    '31': {'pool': ['gale', 'heatwave', 'tremors'],
           'fights': {'69-1': ['gale', 'heatwave'], '69-2': ['tremors'], '69-3': ['gale', 'tremors'], '69-4': ['heatwave'], '69-5': ['gale'],
                      '69-6': ['heatwave', 'tremors']}, 'boss': ['gale', 'heatwave', 'tremors']},
    # Map 32 The Watchtowers: Owl Calls (the night watch) of its own (until Entrenched / Fortified Bramble)
    '32': {'pool': ['fog', 'windy', 'longNight', 'owlCalls'],
           'fights': {'27-1': ['fog', 'windy'], '27-2': ['longNight'], '27-3': ['longNight', 'owlCalls'], '27-4': ['windy'],
                      '27-5': ['fog'], '27-6': ['windy', 'longNight']}, 'boss': ['fog', 'windy', 'longNight']},
    # Map 33 Kelp Forest: Underwater Currents is Map 15's; Darkness (the owner's list) takes its fights; Twilight is its own
    '33': {'pool': ['dark', 'tide', 'twilight'],
           'fights': {'70-1': ['dark', 'tide'], '70-2': ['twilight'], '70-3': ['dark', 'twilight'], '70-4': ['tide'], '70-5': ['dark'],
                      '70-6': ['tide', 'twilight']}, 'boss': ['dark', 'tide', 'twilight']},
    # Map 34 The Jungle: Lianas is the Canopy's (plain Tangled Roots, same rule, here); Jungle Dusk is the Cenote's; High Canopy of its own
    '34': {'pool': ['rain', 'tangledRoots', 'canopy'],
           'fights': {'28-1': ['rain', 'tangledRoots'], '28-2': ['canopy'], '28-3': ['rain', 'canopy'], '28-4': ['tangledRoots'], '28-5': ['rain'],
                      '28-6': ['tangledRoots']}, 'boss': ['rain', 'tangledRoots']},
    # Map 35 The Cenote: Mist is Map 0's; Midsummer (the sun falls in one beam) takes its fights, measured the same as the Mist
    '35': {'pool': ['midsummer', 'stranglerFig', 'jungleDusk'],
           'fights': {'29-1': ['midsummer', 'stranglerFig'], '29-2': ['jungleDusk'], '29-3': ['midsummer', 'jungleDusk'], '29-4': ['stranglerFig'], '29-5': ['midsummer'],
                      '29-6': ['stranglerFig', 'jungleDusk']}, 'boss': ['midsummer', 'stranglerFig', 'jungleDusk']},
    # Map 36 The Broken Siege: Ashy is Map 39's; Glowing Fungi (rot in the abandoned works) of its own (until Bog)
    '36': {'pool': ['sulphurFumes', 'glowingFungi', 'fog'],
           'fights': {'71-1': ['sulphurFumes', 'glowingFungi'], '71-2': ['fog'], '71-3': ['sulphurFumes', 'fog'], '71-4': ['glowingFungi'],
                      '71-5': ['sulphurFumes'], '71-6': ['glowingFungi', 'fog']}, 'boss': ['sulphurFumes', 'glowingFungi', 'fog']},
}


def apply(d):
    d['_fields'].update({k: v for k, v in NEW_FIELDS.items() if k not in d['_fields']})
    for num, p in PLAN.items():
        e = d[num]
        e['pool'] = p['pool']; e['fights'] = p['fights']
        b = e['boss']; b['picks'] = p['boss']
        b['tuned'] = {f: t for f, t in b['tuned'].items() if f in p['boss']}
    d['_meta']['fieldfix1'] = ('2026-12-19 (FIELDFIX1, TESTDEBT4-B11, decision FIELDFIX1-1): every Maps 0-40 map and side map has a field of its own '
                               'and no field names a skill before its premiere; renamed fields back on one map each; stand-ins (Restless Sky 1, Seasons 11, '
                               'Prairie Grass 24, Sea Surge 23, Tunnel Wind 28, Monsoon 29, Geyser 30, Owl Calls 32, High Canopy 34, Glowing Fungi 36, '
                               'Wolf Howl 27) until the TILES1 fields are built (tools/fieldfix1/place.py)')
    return d


if __name__ == '__main__':
    s = open(SRC, encoding='utf-8').read()
    text = json.dumps(apply(json.loads(s)), ensure_ascii=False, indent=1) + '\n'
    if '--check' in sys.argv:
        print('field3 design ' + ('has the FIELDFIX1 placement' if text == s else 'differs')); sys.exit(0 if text == s else 1)
    open(SRC, 'w', encoding='utf-8').write(text); print('wrote', os.path.relpath(SRC, ROOT))
