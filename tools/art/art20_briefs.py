#!/usr/bin/env python3
"""ART20 (2026-12-16): per-map prompts for the three kinds of map art, from the owner's 12-14 15:25 direction.
  map backdrop  = a high-level view, NO road painted through the centre, not "railroaded" (a varied structure per map)
  battle floor  = zoomed in on the ground, wide, seen straight ahead, decorated with the map's own things so creatures look like they stand on it
  battlefield background (scene -bg) = the environment around you; the overall colour grading
Writes docs/art/art20-briefs.md and tools/art/art20_prompts.json (the pilot script reads it). Lints every prompt with tools/art/qa.py's linter.
    python3 tools/art/art20_briefs.py
"""
import json, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
# id: (num, name, ground, floor decor (at ground level), map features (3), landmark, far backdrop features, light and colour grading, accent)
M = {
'm1': (0, 'Bramblewood Outskirts', 'short green grass with bare earth patches', 'clover, small ferns and a mossy stump', 'a tree-line, a meadow, a little stream', 'a ruined stone gatehouse at the top left', 'a tree-line, a castle wall far away, hills', 'fresh morning light, soft green grade', 'red poppies'),
'mf': (1, 'Thistlewood', 'leaf litter and fern fronds', 'thistles, fern, a hedgerow root', 'hedgerows, burrow mounds, a thistle field', 'a giant hollow oak at the right edge', 'big oak trunks, hedgerow, misty glade', 'dappled green gold light', 'purple thistle flowers'),
'mq': (2, 'Clovermead', 'clover turf with daisies', 'daisies, clover and tall grass tufts', 'a clover meadow, a few boulders, a pigeon-loft barn', 'a lone round haystack at the bottom right', 'rolling meadow, a hedge line, a pale sky', 'bright sunny noon, fresh green grade', 'white daisies'),
'mb': (3, 'Pebble Beach', 'damp pale sand with pebbles', 'shells, seaweed strands and small rock pools', 'a rock pool field, sand dunes, a driftwood pile', 'a sea stack near the top edge', 'a calm sea, gulls-free sky, distant headland', 'bright sea light, warm sand grade', 'a coral pink shell'),
'mp': (4, 'Lilypad Reach', 'muddy bank and shallow water', 'lily pads, reeds and a floating log', 'a wide pond, reed beds, a beaver dam', 'a wooden dam crossing the pond', 'a still pond, willows, soft haze', 'soft green dusk haze', 'pink lily flowers'),
'mc': (5, 'Gannet Cliffs', 'pale chalk rock ledge', 'tufted grass, bird-nest twigs and white rock', 'white cliff ledges, sea below, windy grass', 'a sea arch at the bottom left', 'sheer white cliffs, open sea, wide sky', 'bright windy light, cool sea-blue grade', 'a yellow gorse bush'),
'mw': (6, 'Gatorback Swamp', 'dark wet mud and green water', 'floating logs, moss and reed clumps', 'cypress islands, a log chain, green pools', 'a huge half-sunk log near the top', 'cypress trees, hanging moss, green haze', 'warm humid green grade', 'bright green duckweed'),
'm8': (7, 'Sable Swampmire', 'black mud and still water', 'glowing fireflies, cypress knees and moss', 'cypress islands, black water, firefly clouds', 'a twisted dead cypress at the top right', 'cypress silhouettes, a low moon, fog', 'deep blue night grade', 'yellow firefly glow'),
'mu': (8, 'The Morel Hollow', 'dark loam with moss', 'toadstools, spore dust and fallen acorns', 'giant mushrooms, an oak root maze, a mossy dell', 'a tall orange morel tower at the left', 'old oak trunks, mushroom caps, spore haze', 'damp brown green grade', 'an orange mushroom cap'),
'm4': (9, 'Caves & Alcoves', 'wet limestone floor', 'flowstone, small puddles and glow-worm sparks', 'cave alcoves, an underground river, flowstone columns', 'a stalagmite crown at the top', 'limestone walls, hanging stalactites, a dark ceiling', 'cool blue grey grade with warm lamps', 'teal glow-worm sparks'),
'mh': (10, 'Briar Garden', 'trodden garden grass and dirt', 'bramble stems, berries and wildflowers', 'bramble thickets, a sunny glade, a stone bench', 'a rose arch at the top left', 'bramble walls, garden trees, bright sky', 'sunny warm gold grade', 'red briar berries'),
'mtg': (11, 'Windfall Orchard', 'orchard grass with fallen apples', 'fallen apples, leaves and a wooden crate', 'orchard rows, a cider press, a stone wall', 'a gnarled old apple tree at the right', 'rows of apple trees, a barn, golden sky', 'warm autumn gold grade', 'red apples'),
'mr': (12, 'Redwood Giants', 'red needle litter and roots', 'giant roots, ferns and fallen bark', 'huge trunks, a fern floor, shafts of light', 'a hollowed redwood at the left edge', 'enormous red trunks, canopy far above, mist', 'red brown shade grade with light shafts', 'golden light shafts'),
'mk': (13, 'Mangrove Shallows', 'shallow tidal water over sand', 'mangrove roots, seagrass and small crabs-free puddles', 'mangrove islands, seagrass meadows, tidal channels', 'a lantern pole in a channel at the bottom', 'mangrove canopy, tidal flats, soft haze', 'salty teal green grade', 'orange lantern light'),
'm2': (14, 'The Sea Grotto', 'wet blue stone shelf', 'tide puddles, barnacles and glowing algae', 'a flooded cave pool, rock dens, blue crystals', 'a sunken arch at the top centre', 'a sea cave roof, water light ripples, wet walls', 'deep blue light from below', 'cyan water glow'),
'm7': (15, 'Coral Current', 'sandy sea floor with ripples', 'coral heads, sea fans and drifting bubbles', 'coral reefs, strong current ribbons, deep blue water', 'a big brain coral near the corner', 'open blue water, light rays, a far reef', 'clear blue green grade', 'orange coral'),
'ml': (16, 'The Long Grass', 'long dry grass and dirt', 'grass seed heads, a fence post and wheel ruts-free dirt', 'rolling plains, farm fields, a windmill', 'a small windmill at the top right', 'rolling plains, a village far away, wide sky', 'warm afternoon straw gold grade', 'red barn paint'),
'm5': (17, 'Savanna Reaches', 'dry golden grass and red earth', 'acacia shade, termite mounds and dry tufts', 'acacia trees, a watering hole, termite mounds', 'a baobab at the left edge', 'a flat plain, acacia silhouettes, a huge sky', 'hot amber afternoon grade', 'a red sunset band'),
'my': (18, 'The Canopy', 'mossy branch platform and leaves', 'hanging vines, orchids and big leaves', 'tree crowns, hanging vines, a river gap', 'a rope bridge at the top', 'a canopy sea, mist, parrots-free sky', 'humid saturated green grade', 'a pink orchid'),
'md': (19, 'The Singing Dunes', 'rippled golden sand', 'wind ripples, dry grass and sand drifts', 'dune ridges, wind lines, a rock outcrop', 'a tall singing dune crest at the top', 'dune ridges, a heat haze, a pale sky', 'hot gold sand grade', 'a turquoise oasis patch'),
'mpd': (20, 'The Pale Desert', 'white bleached sand', 'bleached rocks, cracked salt and a bone-pale shrub', 'white sand sheets, a glass-sand patch, rock spires', 'a rock arch at the bottom left', 'a flat white desert, a white sun, a faint mirage', 'bleached high-key grade', 'a sky blue shadow'),
'mt': (21, 'The Pinewood Taiga', 'pine needles with thin snow', 'pine cones, snow patches and roots', 'pine stands, a frozen creek, snow drifts', 'a fallen giant pine at the left', 'dark pines, snowfall, a grey sky', 'cold blue green grade', 'a warm cabin window glow'),
'mfs': (22, 'Frostbitten Shore', 'frozen slush and dark sand', 'ice shards, frozen seaweed and slush puddles', 'an icy beach, slush surf, frozen rocks', 'a frozen wave at the top right', 'an icy sea, a pale sun, fog', 'pale cold blue grade', 'an icy white sparkle'),
'mtp': (23, 'The Tide Pools', 'wet rock shelf with pools', 'anemones, mussels and small tide pools', 'a field of rock pools, kelp strands, wet boulders', 'a tall wave-cut rock at the bottom', 'a low tide shore, wet rocks, soft sunset', 'warm pink teal grade', 'a purple anemone'),
'mv': (24, 'The Scout Camp', 'trampled meadow earth', 'tent pegs, rope and a cold fire ring', 'scout tents, a signal fire, a bounty post', 'a tall signal fire platform at the top', 'a high meadow, tents, far mountains', 'crisp bright clear grade', 'a red tent flag'),
'msr': (25, 'Storm Reef', 'wet dark reef rock', 'tide foam, shells and flashes of lightning light', 'reef shelves, rolling surf, a storm sky', 'a leaning lighthouse stump at the right', 'black storm clouds, lightning, rough sea', 'dark teal stormy grade', 'white lightning'),
'mcq': (26, 'Copper Quarry', 'cut stone and green-stained dirt', 'ore chunks, a cart rail and green copper stains', 'quarry terraces, ore carts, a pit lake', 'a crane frame at the top left', 'quarry walls, scaffolds, a dusty sky', 'dusty brown teal grade', 'green copper'),
'mbs': (27, 'The Border Skirmish', 'churned mud and torn grass', 'trampled mud, a broken fence and two torn banners', 'a muddy frontier, a fence line, two banner poles', 'a broken watch post at the top', 'a muddy plain, smoke far off, a grey sky', 'overcast muted grade', 'a blue and a red banner'),
'mpc': (28, 'Painted Canyon', 'red sandstone slab', 'ochre sand, small rocks and a dry bush', 'layered canyon walls, narrow ledges, sand pockets', 'a stone arch at the top right', 'banded red and ochre walls, a thin sky strip', 'warm red ochre grade', 'a turquoise sky strip'),
'mdv': (29, 'Death Valley', 'cracked clay and salt crust', 'salt crystals, clay cracks and a dry bush', 'salt flats, cracked clay, a heat shimmer', 'a salt pan mirror at the bottom', 'flat salt plains, hard mountains, a white sky', 'hot bleached grade', 'a white salt sparkle'),
'mtr': (30, 'The Tar Pits', 'black sticky tar and grey dirt', 'tar bubbles, old bones in the dirt and dry grass', 'tar pools, bone piles, dead trees', 'a huge half-sunk ribcage at the left', 'a tar lake, dead trees, a smoky sky', 'dark brown orange grade', 'orange tar glints'),
'mbc': (31, 'Bone Canyon', 'dry dust with fossil stone', 'fossil ribs in the dirt, a dig rope and small stones', 'a fossil wall, dig scaffolds, dust fans', 'a giant fossil skull in the wall at the top', 'canyon walls of fossils, a dusty sky', 'dusty pale tan grade', 'a red dig flag'),
'mrf': (32, 'The Watchtowers', 'worn flagstones and grass', 'flagstone cracks, banners without writing and a stone step', 'a line of stone towers, a frontier wall, signal fires', 'a tall central watchtower', 'stone towers on a ridge, wide sky, wind clouds', 'clear steel blue grade', 'a red banner'),
'mkf': (33, 'Kelp Forest', 'sandy sea floor with kelp roots', 'kelp stalks, shells and drifting bubbles', 'kelp stands, a sea floor clearing, sun shafts', 'a kelp cathedral at the top', 'tall swaying kelp, green light rays, deep water', 'deep green light grade', 'golden light rays'),
'mdd': (34, 'The Jungle', 'wet jungle floor with roots', 'big leaves, dart-frog-coloured flowers and webs', 'dense jungle, a vine tangle, a stream', 'a huge strangler fig at the right', 'dense jungle walls, dripping leaves, green mist', 'saturated deep green grade', 'a bright blue flower'),
'msf': (35, 'The Cenote', 'wet stone ledge by dark water', 'a pool edge, roots and a beam of sun', 'a round sinkhole pool, hanging roots, a sun beam', 'a round water shaft at the centre top', 'sinkhole walls, roots, a single light shaft', 'dark teal with one gold shaft', 'the golden sun beam'),
'mbk': (36, 'The Broken Siege', 'scorched mud and scrap', 'scrap piles, broken wheels and green acid puddles', 'broken siege frames, scrap piles, acid ditches', 'a wrecked tower frame at the top', 'wrecked engines, smoke, a rust sky', 'murky rust olive grade', 'green acid'),
'mfj': (37, 'The Frozen Fjord', 'frozen water and shattered ice', 'ice cracks, snow dust and frozen reeds', 'a frozen channel, black cliffs, floe plates', 'an ice arch at the top', 'black cliffs, a narrow fjord, whales far under ice', 'cold blue black grade', 'an aurora green glow'),
'm21': (38, 'The Frozen Crown', 'thin snow on high stone', 'snow crust, ice flowers and thin cloud wisps', 'a snowy summit plateau, cloud sea, ice spires', 'a crown of ice spires', 'a sea of clouds, thin bright air, sharp peaks', 'crisp pale blue gold grade', 'a golden sunrise edge'),
'm3': (39, 'Ashen Slopes', 'grey volcanic ash and cinders', 'ash drifts, cinder rocks and glowing cracks', 'ash slopes, cinder cones, glowing fissures', 'a smoking vent at the top right', 'ash slopes, a volcano flank, a smoky red sky', 'dark grey with red grade', 'orange lava cracks'),
'm11': (40, 'The Sundered Peak', 'broken rock and scorched stone', 'rubble, scorched stone and smoke wisps', 'a split mountain crown, lava rivers, rock bridges', 'a sundered peak split in two', 'a split mountain crown, lava glow, dark clouds', 'dark red black grade', 'bright lava orange'),
# side maps
'mif': (43, 'The Ice Floes', 'white pack ice on black water', 'ice plates, slush and dark water gaps', 'floating ice plates, dark leads, a snow bank', 'an iceberg at the top', 'pack ice, a low pale sun, black water', 'pale cold blue grade', 'a dark water gap'),
'mn': (9, 'The Glimmer Depths', 'dark cave floor with crystals', 'crystal shards, glints and small stones', 'crystal veins, cave pockets, glints', 'a big crystal cluster at the top', 'glittering cave walls, a dark ceiling', 'dark violet with sparkle grade', 'violet crystal glints'),
'mjd': (9, 'The Deep Dark', 'black wet cave stone and still water', 'pale crickets-free puddles, wet stone and faint bubbles', 'flooded cave pools, rock islands, black water', 'a pale root hanging from the top', 'black water, a dark ceiling, faint drips', 'near black blue grade', 'a faint pale blue glow'),
'tw': (50, 'The Babel Spire', 'tiled tower floor with dust', 'tile cracks, dust and a carved step', 'a spiral stair, floor rings, tower windows', 'the spire core at the centre top', 'tower stone walls, arched windows, high stairs', 'warm stone gold dusk grade', 'a gold window light'),
'mtut': (0, 'Tutorial', 'short green grass and a dirt track edge', 'clover and a wooden signpost', 'a tutorial clearing, a fence, a gentle hill', 'a wooden gate at the top', 'a gentle meadow, a tree-line, a bright sky', 'bright friendly spring grade', 'a red flag'),
'mg': (3, "Smugglers' Grotto", 'wet cave sand and planks', 'barrels, rope coils and wet planks', 'a sea cave dock, barrels, a rowboat', 'a hanging lantern at the top', 'a cave mouth to the sea, wet walls', 'dark teal with lantern warmth', 'a yellow lantern'),
'mz': (8, 'The Mycelium Deep', 'pale root web and soil', 'white mycelium threads, small caps and roots', 'a root web, spore caves, glowing threads', 'a giant root knot at the top', 'underground roots, glowing caps, dark soil', 'dark purple green grade', 'pale violet glow'),
'mx': (40, 'Volcano Lair', 'black basalt with lava cracks', 'lava cracks, embers and rock shards', 'a lava lake, basalt steps, ember plumes', 'a lava fall at the top', 'a lava cavern, glowing walls, ember sparks', 'dark red orange grade', 'bright lava'),
'ms': (6, 'The Sunken Grove', 'drowned forest floor, shallow water', 'half-sunk trunks, moss and reeds', 'drowned trees, shallow water, moss mats', 'a tree top just above water at the left', 'drowned tree trunks, green haze, low light', 'murky green gold grade', 'a gold light patch'),
'mm': (7, 'Murgle Mayhem', 'bog mud and brown water', 'bog bubbles, roots and floating weed', 'a sinkhole bog, rim roots, a mud shelf', 'a round dark sinkhole in the middle edge', 'a sinkhole rim, reeds, brown fog', 'brown olive murky grade', 'pale bog light'),
'mlb': (9, 'The Long Burrow', 'packed earth tunnel floor', 'roots, bedding straw and small stones', 'a tunnel maze, setts, root ceilings', 'a round sett door at the top', 'earth tunnel walls, roots, a dim lamp', 'warm dark brown grade', 'a warm lamp glow'),
'muc': (46, 'The Undercroft', 'sand and old stone slabs', 'sand drifts, stone slabs and torn banners without writing', 'stone vault rooms, sand pits, arches', 'a great arch door at the top', 'vault arches, pillars, warm torch light', 'warm sandstone gold grade', 'a torch flame'),
}

SIDE = {'mif', 'mn', 'mjd', 'tw', 'mtut', 'mg', 'mz', 'mx', 'ms', 'mm', 'mlb', 'muc'}
PRE = 'Pokemon-style pixel art, clean dark outlines, rich readable palette, one bright accent, '
def p_map(m):
    _, name, g, fd, feats, lm, far, light, acc = m
    return (PRE + f'wide high-level top-down-three-quarter map painting of {name.lower()}, {feats}, {lm}, one bright accent of {acc}, soft light from the upper left, '
            'a calm open middle band with a varied natural layout, no painted road or path through the middle, details along the top and bottom edges and corners, no creatures, no people, a full scenic background filling the whole frame, no text')
def p_floor(m):
    _, name, g, fd, feats, lm, far, light, acc = m
    return (f'Pixel art battle floor, zoomed in on the ground of {name.lower()}, seen straight ahead at low creature height and wide, {g} filling the lower two thirds as a flat calm strip, '
            f'{fd} placed along the ground so creatures look like they stand on it, soft light from the upper left, clean dark outlines, rich readable palette, warm slightly muted colours, one bright accent of {acc}, '
            'no creatures, no people, a full scenic background filling the whole frame, no text')
def p_bg(m):
    _, name, g, fd, feats, lm, far, light, acc = m
    return (PRE + f'battle backdrop of the environment around {name.lower()}, {far}, horizon in the lower middle, {light}, soft light from the upper left, '
            'eye level straight on, detail in the lower half, sky or ceiling above, no creatures, no people, a full scenic background filling the whole frame, no text')

BANNED = re.compile(r'\b(no clothes|weapon|sword|blade|dagger|knife|spear|lance|javelin|trident|axe|halberd|mace|bow|crossbow|arrow|gun|rifle|pistol|cannon|bomb|katana|scimitar|sabre|flail|whip|spiked|studded|monitor|sperm|corpse)s?\b', re.I)
def lint(kind, prompt):
    bad = BANNED.findall(prompt)
    r = subprocess.run([sys.executable, os.path.join(ROOT, 'tools/art/qa.py'), '--type', kind, '--prompt', prompt], capture_output=True, text=True, cwd=ROOT)
    out = (r.stdout + r.stderr).strip()
    return ('fail: ' + out[:160].replace('\n', ' | ')) if bad or 'pass' not in out else 'pass'

def main():
    rows, js, fails = [], {}, 0
    for mid, m in M.items():
        ps = {'map': p_map(m), 'floor': p_floor(m), 'bg': p_bg(m)}
        res = {'map': lint('map', ps['map']), 'floor': lint('battlefield', ps['floor']), 'bg': lint('battlefield', ps['bg'])}
        fails += sum(1 for v in res.values() if v != 'pass')
        js[mid] = {'num': m[0], 'name': m[1], 'prompts': ps, 'lint': res}
        rows.append((mid, m, ps, res))
    json.dump(js, open(os.path.join(ROOT, 'tools/art/art20_prompts.json'), 'w'), indent=1, ensure_ascii=False)
    n = len(M); pics = n * 4  # map + floor + floor-2 + bg
    L = ['# ART20 briefs: map, battle floor and battlefield background prompts (2026-12-16)', '',
         'Owner 12-14 15:25 (docs/action-items.md, "Owner 12-14 15:25") and 12-16 12:43: update all the map, battlefield and battlefield background art; the profile art stays. The three kinds:', '',
         '- **Map art** (`art/maps/<id>.png`, 256 x 144): a high-level view; no road painted down the centre; each map a different structure (islands, terraces, rings, a river bend, a crater), not the same railroad; sharper than the old stand-ins. He likes Map 32 The Watchtowers, Map 36 The Broken Siege, Map 33 Kelp Forest, The Jungle: keep their feel.',
         '- **Battle floor** (`art/battlefields/<id>.png` and `<id>-2.png`, 256 x 256): zoomed in on the ground, like Art - Grounds but wider, seen straight ahead; decorated with the map\'s own things so creatures look like they stand on it. Skill: art-battlefield.',
         '- **Battlefield background** (`art/scenes/<slug>-bg.png`, 128 x 128): the environment around you and the overall colour grading. Skill: art-scene (a scene is shared by biome; a map with its own look gets its own slug).', '',
         '## Credits', '',
         f'- {n} maps ({sum(1 for k in M if not k in SIDE)} main maps, play order 0-40, and {len(SIDE)} side maps). Pictures: map 1 + floor 2 (shot 1 and -2) + background 1 = 4 per map = **{pics} pictures** for one pick each.',
         f'- NightCafe at 0.75 credit a picture: 1 variation each = **{pics * 0.75:.0f} credits**; 4 variations each = **{pics * 4 * 0.75:.0f} credits**; the pilot (3 maps x 3 kinds x 10 variations) = **{3 * 3 * 10 * 0.75:.1f} credits**.',
         '- PixelLab is at its monthly limit (PIXELLAB-1): the same prompts work there once it resets (128 px, 4 variations a sheet).', '',
         '## Rules every prompt follows', '',
         '- A background in every prompt; no creatures, people, text; no weapon words (a banner is "without writing", a siege frame is "frame"). Linted with tools/art/qa.py --prompt: ' + ('all pass.' if not fails else f'{fails} FAIL, see the table.'),
         '- Floor 2 (`-2`) uses the floor prompt with a different decor: change "placed along the ground" props to the second prop list when you run it (the pilot notes the pairing).', '',
         'Generated by `python3 tools/art/art20_briefs.py`; the prompts are also in `tools/art/art20_prompts.json`.', '']
    for mid, m, ps, res in rows:
        L += [f'## {mid}: Map {m[0]} {m[1]}', '', f'- **Map:** {ps["map"]}  \n  _lint: {res["map"]}_', f'- **Floor:** {ps["floor"]}  \n  _lint: {res["floor"]}_', f'- **Background:** {ps["bg"]}  \n  _lint: {res["bg"]}_', '']
    open(os.path.join(ROOT, 'docs/art/art20-briefs.md'), 'w', encoding='utf-8').write('\n'.join(L))
    print(n, 'maps', pics, 'pictures', fails, 'lint fails')
main()
