#!/usr/bin/env python3
"""2026-12-05 (BIOME2-A, owner BIOME2-1/2/3 a): the map / fight / field renames, the rethemed blurbs, MAP_DAYNIGHT 11 night and 13 off,
the Maps 9 / 13 / 14 field swaps (field3 json), the old English rows pruned from the 12 packs. Run once; asserts every edit lands.
Texts come first: python3 tools/i18n_add.py tools/i18n_2026_12_05_biome2a.py --no-export"""
import json, os, re, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
CODES = 'fr de es it pt tl ta id zh-Hans zh-Hant ja ko'.split()

# ---- 1. arena_app.js: exact string literals
APP = open('arena_app.js', encoding='utf-8').read()
def sub(old, new, n=1):
    global APP
    assert APP.count(old) == n, (old, APP.count(old))
    APP = APP.replace(old, new)
for o, n in [('name:"The Briar Maze", icon:"🌹"', 'name:"The Briar Glade", icon:"🌹"'),
             ('name:"The Kelp Mangroves", icon:"🌿"', 'name:"Mangrove Shallows", icon:"🌿"'),
             ('name:"Sunken Hollow", icon:"🌊"', 'name:"The Sea Grotto", icon:"🌊"'),
             ('name:"The Sunken Depths", icon:"⚓"', 'name:"The Open Blue", icon:"⚓"'),
             ('name:"The Glass Dunes", icon:"🏜️"', 'name:"The Singing Dunes", icon:"🏜️"'),
             ('name:"The Aerie Vault", icon:"🪺"', 'name:"Edelweiss Meadow", icon:"🪺"'),
             ('name:"The Rimefire Caldera", icon:"🌨️"', 'name:"Rimefire Springs", icon:"🌨️"'),
             ('name:"Basalt Foundry", icon:"🪨"', 'name:"The Basalt Steps", icon:"🪨"'),
             ('name:"Kelp Curtains", icon:"🌊"', 'name:"Root Curtains", icon:"🌊"'),
             ('name:"The Kelp Witch", icon:"🧜"', 'name:"The Tide Witch", icon:"🧜"'),
             ('name:"The Ferry\'s Last Passenger", icon:"🐙"', 'name:"The Blue-Ringed Guest", icon:"🐙"'),
             ('name:"Crystal Stair", icon:"💎"', 'name:"Flowstone Stair", icon:"💎"'),
             ("name:\"Rook's Row\", editor:'rookrow'", "name:\"Straight Row\", editor:'rookrow'"),
             ("name:\"Bishop's Path\", editor:'bishoppath'", "name:\"Slant Path\", editor:'bishoppath'"),
             ("name:'Glass-storm', editor:'glassstorm'", "name:'Grit-storm', editor:'glassstorm'"),
             ("hint:'Basalt Foundry. Something", "hint:'The Basalt Steps. Something")]:
    sub(o, n)
B = {
 'Hedges taller than a heron, thorns sharper than a quill — and every turn is a dead end for someone.': 'A sunny glade ringed by bramble thickets — foxes, fawns and a bison who never learned to turn.',
 "Salt water creeps into the swamp — mangrove roots, kelp curtains and smugglers' channels.": "Salt water creeps into the swamp — mangrove roots, seagrass meadows and smugglers' channels.",
 'A flooded lowland — reef-runners and things that never surface first.': 'A flooded sea cave lit blue from below — octopuses in the dens and eels in the cracks.',
 'An otter ferry went down past the reef wall years ago. The current through its hull is faster than anything above.': 'Where the reef wall drops into open sea — sunbeams, barracuda and things much bigger.',
 'Heat so fierce the sand turns to glass — scorpions, jackals and things that wait under the dunes.': 'Wind makes the sand sing here — scorpions, jackals and things that wait under the dunes.',
 'Past the glass the sand turns white as bone, and so does the sun. No water, no shade, and the horizon never stays where you left it.': 'Past the dunes the sand turns white as bone, and so does the sun. No water, no shade, and the horizon never stays where you left it.',
 'The oldest nests on the mountain, built on top of each other for a thousand springs.': 'An alpine meadow in high summer — marmots whistling, flowers everywhere and owls on the stones.',
 'Still above the clouds, the road crosses a crater that never went cold: snow on black glass, steam from every crack, and things that learned to live in both.': 'Hot springs steaming in the snow — things that learned to live in both.',
 'A furnace of cracked black stone — everything here glows from the inside.': 'Black basalt columns stepping down to a lava shore — everything here glows from the inside.',
 'A wide, still pond full of lily pads, beaver dams and very territorial ducks.': 'A still pond where the beach stream widens — lily pads, beaver dams and very territorial ducks.',
 'A second, blacker wetland — everything here bites first and asks later.': 'The same bayou after dark — fireflies in the cypress, and everything that bites comes out to feed.',
 'The thorns around the Outskirts are older than the village. Something waited in them for you to grow strong.': 'The old wood by moonlight — glow-worms in the thorns, owls on the arches, and a path older than the village.',
 "Up in the rainforest roof past the savanna's edge — frogs, sloths, drums and a jaguar's path.": "Rainforest along the savanna's rivers — frogs, gorillas, drums and a jaguar's path.",
 'Frozen ground north of the grassland — the packs here hunt in formation.': 'A frozen sea under a low gold sun — seals, walruses and packs that hunt in formation.',
 'Sheer alpine cliffs above the Foundry’s smoke — the air here belongs to whatever can still fly in it.': 'Sheer alpine crags above the clouds — the air here belongs to whatever can still fly in it.',
 'Scorched high ground — only the toughest hides make it this far up.': "Grey ash slopes on the volcano's flank — only the toughest hides make it this far up.",
 'Down inside the crater, where the dead keep the fire company and the living learned not to need much.': 'Down at the crater rim, where a lava lake lights the dark and the living learned not to need much.',
 'Deep beneath the Peak, where sound carries further than light does.': 'A limestone cave with an underground river — flowstone, glow-worm sparks and sound that carries further than light.',
}
for o, n in B.items(): sub('blurb:"%s"' % o, 'blurb:"%s"' % n)
sub("  mtut:'day',  ", "  mo:'night',                                                  // 2026-12-05 (BIOME2-A): The Old Bramble, the old wood by moonlight (Map 11)\n  m2:'off',                                                    // 2026-12-05 (BIOME2-A): The Sea Grotto, a cave with no sky (Map 13)\n  mtut:'day',  ")
open('arena_app.js', 'w', encoding='utf-8').write(APP)

# ---- 2. names in the data files the game and the hub read (article variants first)
PAIRS = [('The Briar Maze', 'The Briar Glade'), ('the Briar Maze', 'the Briar Glade'), ('Briar Maze', 'Briar Glade'),
         ('The Kelp Mangroves', 'Mangrove Shallows'), ('the Kelp Mangroves', 'Mangrove Shallows'), ('Kelp Mangroves', 'Mangrove Shallows'),
         ('The Sunken Hollow', 'The Sea Grotto'), ('the Sunken Hollow', 'the Sea Grotto'), ('Sunken Hollow', 'The Sea Grotto'),
         ('The Sunken Depths', 'The Open Blue'), ('the Sunken Depths', 'the Open Blue'), ('Sunken Depths', 'The Open Blue'),
         ('The Glass Dunes', 'The Singing Dunes'), ('the Glass Dunes', 'the Singing Dunes'), ('Glass Dunes', 'Singing Dunes'),
         ('The Aerie Vault', 'Edelweiss Meadow'), ('the Aerie Vault', 'Edelweiss Meadow'), ('Aerie Vault', 'Edelweiss Meadow'),
         ('The Rimefire Caldera', 'Rimefire Springs'), ('the Rimefire Caldera', 'Rimefire Springs'), ('Rimefire Caldera', 'Rimefire Springs'),
         ('The Basalt Foundry', 'The Basalt Steps'), ('the Basalt Foundry', 'the Basalt Steps'), ('Basalt Foundry', 'The Basalt Steps'),
         ('Glass-storm', 'Grit-storm'), ('Glass storm', 'Grit storm'), ("Bishop's Path", 'Slant Path'), ('Bishop path', 'Slant path'),
         ("Rook's Row", 'Straight Row'), ('Rook row', 'Straight row'),
         ('Kelp Curtains', 'Root Curtains'), ('The Kelp Witch', 'The Tide Witch'), ('the Kelp Witch', 'the Tide Witch'),
         ("The Ferry's Last Passenger", 'The Blue-Ringed Guest'), ('Crystal Stair', 'Flowstone Stair')]
def rename(s):
    for o, n in PAIRS: s = s.replace(o, n)
    return s
JSONS = ['canonical/cosmetics.json', 'canonical/map-fields.json', 'canonical/unit-themes.json', 'canonical/pro-skirmishes.json', 'canonical/special-monsters.json',
         'docs/design/field3-2026-12-01.json', 'docs/design/skdist2-2026-12-03.json']
for f in JSONS:
    t = rename(open(f, encoding='utf-8').read()); json.loads(t); open(f, 'w', encoding='utf-8').write(t)

# ---- 3. the field swaps (field3 json, the one source; tools/field3_apply.py writes canonical/map-fields.json)
F = json.load(open('docs/design/field3-2026-12-01.json', encoding='utf-8'))
F['13'].update(pool=['rapids', 'tide', 'dark', 'slippery'], fights={'4-1': ['rapids'], '4-2': ['tide', 'dark'], '4-3': ['rapids', 'slippery'], '4-4': ['rapids', 'dark']},
               boss={'node': '4-5', 'picks': ['rapids', 'slippery'], 'tuned': {}})
F['14'].update(pool=['awash', 'tide', 'thunderstorm', 'rapids'],
               fights={'10-1': ['awash'], '10-2': ['rapids'], '10-3': ['tide'], '10-4': ['awash', 'tide'], '10-5': ['rapids', 'thunderstorm'], '10-6': ['awash', 'thunderstorm'], '10-7': ['thunderstorm'], '10-8': ['awash', 'rapids']},
               boss={'node': '10-9', 'picks': ['awash', 'tide'], 'tuned': {'awash': {'count': 2}}})
F['9']['pool'] = ['graspingBriars', 'rookRow', 'bishopPath', 'undergrowth']
F['9']['fights'].update({'12-5': ['bishopPath', 'undergrowth'], '12-6': ['graspingBriars', 'undergrowth']})
open('docs/design/field3-2026-12-01.json', 'w', encoding='utf-8').write(json.dumps(F, indent=1, ensure_ascii=False))
subprocess.check_call(['python3', 'tools/field3_apply.py'])

# ---- 4. prune the old English rows from the 12 packs
OLD_PACK = ['The Briar Maze', 'The Kelp Mangroves', 'Sunken Hollow', 'The Sunken Depths', 'The Glass Dunes', 'The Aerie Vault', 'The Rimefire Caldera', 'Basalt Foundry']
OLD_UI = ['Kelp Curtains', 'The Kelp Witch', "The Ferry's Last Passenger", 'Crystal Stair', "Rook's Row", "Bishop's Path", 'Glass-storm',
          'Basalt Foundry. Something in the fire would not melt. Ask the thing that lives in it.'] + list(B)
for c in CODES:
    for path, olds in (('lang/%s.json' % c, OLD_PACK), ('lang/ui/%s.json' % c, OLD_UI)):
        raw = open(path, encoding='utf-8').read(); d = json.loads(raw)
        for k in olds: d.pop(k, None)
        open(path, 'w', encoding='utf-8').write(json.dumps(d, indent=1, ensure_ascii=False) + ('\n' if raw.endswith('\n') else ''))
