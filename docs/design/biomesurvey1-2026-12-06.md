# BIOMESURVEY1 (2026-12-06): biomes, factions, civilised cards and art for Maps 0-40

**Owner, 2026-12-06 03:04 (verbatim, the parts this answers):** "(2) Fun and interesting biomes with unique effects and art. Nothing much to say here. Story somewhat comes into play, but don't focus onto that. I'm also thinking, since we're expanding the "more normal section" from 0-20 to 0-40, … when does Evomax & fossils, Ecclesia, Scrapper, Devilry come? When do sub-factions like cults come? ... (4) Civilization cards. Pepper them throughout Map 0-40, from 50% for 1 per map, up to 0-2.5 per map. At those civilization based maps like war, you have majority civilized units, rhinos with armor (not standing) - again NOTHING ANTHROPOMORPHISED ... Note on Biomes: more scene and floor art please, for me to pick from. No artificial iconography on the floor art, just natural floor art."

Docs only: no code, data or tests change. Map numbers are after MAPORDER3 and BIOME2-A/B.
Read: `biome2-2026-12-05.md` (with BIOME2-A and B), `biome2c-2026-12-06.md`, `canonical/map-fields.json` (FIELD3, the canonical per-fight fields), `MAP_DAYNIGHT` / `CONQUEST_MAPS` / art tables in `arena_app.js`, `canonical/map-pools.json`, `canonical/cards.json`, `lore-bible.md`, `project-state.md`, `roadmap-and-backlog.md` (eras after 40), `packs2-2026-12-01.md`, `skdist2-2026-12-03.json`, `art19-2026-11-30.md`, and the art in `art/battlefields`, `art/grounds`, `art/scenes`, `art/maps` (contact sheets).

## At a glance

- **Repeats:** 12 maps have no field of their own: 4, 6, 10, 11, 12, 18, 24, 26, 32, 34, 35, 36. The unbuilt Deep Jungle pools (37-40) repeat too.
- **Lost identity:** The Long Grass (16) has lost its own field: FIELD3 left Tall Grass on none of its fights.
- **Ghosts on natural maps:** Haunted sits on 5 natural maps (7, 11, 21, 31, 33). Its rule is natural (a unit is frightened and skips its attack); only the name is a ghost.
- **Art:**
  - 11 maps stand on floors that show their old theme: ruins, a shipwreck, glass, a lava ring, crystals, a temple, purple grass.
  - 5 maps borrow another map's floor (34, 35, 36, the Ice Floes and Smugglers' Grotto). Murgle Mayhem has no art at all.
  - Only 4 of 41 maps have a natural top-down ground. Maps 20-40 have one floor shot each.
- **Factions:** Evomax and fossils already have natural premieres planned on 31-40. Scrapper starts at 45 (the Scrap Yard), Devilry at 66 and Ecclesia at 77, all three by your calls. Sub-factions appear as flavour cards now and get side maps on 41-50.
- **Civilised cards:**
  - Today there are 33 list slots: on the curve for Maps 0-20, about 8 short on 21-30 and about 20 short on 31-40.
  - 3 of them are drawn upright with tools in their paws.
  - The plan adds 12 new cards and 7 re-arts, makes the Long Grass a civilised map, and adds three civilised side maps.

## 1. Maps 0-40 and side maps

How to read this table:
- **Fields** are the per-fight fields in `canonical/map-fields.json`, with the share of fights that carry each one.
- **Day/night** comes from `MAP_DAYNIGHT`: cycle (the default), night, off, or mist (no cycle).
- **Own?** has three values:
  - ✓ the map has a field or combination of its own;
  - ~ partly (one thing of its own, the rest shared);
  - ✗ it repeats other maps.
- **Floor** is the creature-height battle floor in `art/battlefields`, with ×1 or ×2 shots:
  - own: the map's own floor and it fits;
  - old theme: the map's own floor, but it shows the map's pre-BIOME2 theme;
  - borrowed: another map's floor.
- **G** = it has a natural top-down ground (`art/grounds`).
- **Scene** = the shared biome scene in `art/scenes` (a fallback).

| Map | Zone | Fields · day/night | Own? | Art | One improvement |
|---|---|---|---|---|---|
| 0 | Bramblewood Outskirts: forest edge | Mist 4/4, Spring Rain 2, Timber Fair 2 · mist | ✓ Mist (11 copies it) | own ×2 · G | Keep Mist for Map 0 alone (take it off 11) |
| 1 | Thistlewood: hedgerow and brook | Twilight 3/5, Spring Rain 2, Midsummer, Timber Fair · cycle | ~ Twilight is its own | own ×2 | Twilight on every fight as the signature; Timber Fair off (it is 0's and 10's) |
| 2 | Clovermead: clover meadow | Cloudy 3/5, Thunderstorm 2, Spring Rain 2 · cycle | ~ the storm front | own ×2 | Keep Thunderstorm here as the first storm; most later maps drop it (17, 34, 40 keep it) |
| 3 | Pebble Beach: sand and rock pools | Tide 4/5, Thick Fog 2, Midsummer, Tide-spout 1 · cycle | ✓ Tide-spout | own ×2 · G | Art: the ground is flat grey (the weakest of the four); a warm sand ground; mb-2 has stone slabs |
| 4 | Lilypad Reach: lily pond | Tide 4/7, Thick Fog 3, Spring Rain 2, Thunderstorm 2 · cycle | ✗ (Tide = 3, 6, 12, 36) | own ×2 | **Still Water**: Perma-tide without Rapids (built; unused since 10-16), so the pond never ebbs; Tide off. Art: mp-2 is a night swamp |
| 5 | Gannet Cliffs: chalk sea cliffs | Windy 5/7, Thick Fog 4, Landslide (1 in 7) 2 · cycle | ✓ Windy + Landslide | own ×2 | Art: a chalk-ledge ground (none yet) |
| 6 | Gatorback Swamp: cypress swamp by day | Swamp Fever 4/7, Tide 3, Thick Fog 2, Tangled Roots 2 · cycle | ✗ the swamp set (= 7, 12, 24) | own ×2 · scene swamp | Swamp Fever + Tide only; Fog goes to 7, Tangled Roots to 12 |
| 7 | Sable Swampmire: the bayou by night | Swamp Fever 4/8, Thick Fog 3, Tangled Roots 3, Haunted 3 · night | ~ night | old theme ×2 (green wisps; m8-2 is a lava picture) · scene swamp | Haunted → "Eyes in the Water" (same rule). Art: fireflies, not wisps; replace m8-2 |
| 8 | The Morel Hollow: mushroom oak wood | Spore Cloud 3/6, Long Night 3, Swamp Fever (1 in 4) 2, Rain, Funky Spores (new) · cycle | ✓ | own ×2 · G | Build Funky Spores (planned in FIELD3) |
| 9 | The Briar Glade: sunny bramble glade | Grasping Briars 5/7, Slant Path 3, Straight Row 2, Undergrowth 2 · cycle | ✓ | own ×2 | Text: Straight Row / Slant Path → Deer Run / Fox Path (chess leftovers). Art: mh-2 has a purple cast |
| 10 | The Redwood Deep: redwoods in fog | Undergrowth 5/8, Thick Fog 3, Spring Rain 3, Timber Fair 2 · cycle | ✗ (= 0, 1, 16) | own ×2 (mr-2 grey edge) | Thick Fog + Timber Fair as its pair (the loggers' wood); Rain off |
| 11 | The Old Bramble: old wood by moonlight | Mist 3/4, Haunted 3, Tangled Roots 2 · night | ✗ (Mist = 0, Haunted = 4 maps) | old theme ×2 (dark red, not moonlit; mo-2 grey edge) | Mist off; **Fog of War** (built, on no road fight), which the Glow-worm's Illuminate premiere answers; Haunted → "Owl Calls" |
| 12 | Mangrove Shallows: tidal mangroves | Tide 4/7, Tangled Roots 4, Thick Fog 3, Swamp Fever (1 in 4) 2 · cycle | ✗ the swamp set | own ×2 · scene kelp (kelp is out) | Tide + Tangled Roots only (the roots); Fog and Swamp Fever off |
| 13 | The Sea Grotto: sea cave · CAVE | River Rapids 4/5, Darkness 2, Slippery 2, Tide · off | ~ (Rapids + Slippery = 34) | old theme ×2 (drowned ruins, paving) | Art: a sea-cave floor (BIOME2-D); the fields stay (34 drops Slippery) |
| 14 | Coral Current: coral reef | Underwater Currents 5/9, Rapids 3, Tide 3, Thunderstorm 3 · cycle | ~ (Currents = 15) | own ×2 · scene reef | Thunderstorm off (it is underwater) |
| 15 | The Open Blue: reef wall into open sea | Crushing Depths 3/5, Darkness 3, High Tide 3, Underwater Currents 2 · off | ✓ Crushing Depths | old theme ×2 (ferry wreck, wreck deck) · scene reef | Art: a sunlit reef wall over blue water (BIOME2-D) |
| 16 | The Long Grass: prairie and farm country | Undergrowth 4/7, Windy 4, Midsummer 3, Cloudy · cycle | ~ (its Tall Grass is on no fight) | own ×2 (ml shows a fence) | **Tall Grass back on every fight**; the civilised map of Maps 0-20 (section 3). Art: drop the fence |
| 17 | Savanna Reaches | Thunderstorm 5/8, Scorching 4, Windy 3, Wildfire 2 · cycle | ~ (3 of 4 = 32) | own ×2 (m5-2 has a post) | Thunderstorm + Wildfire as its pair (lightning lights the grass); Wildfire leaves 32 |
| 18 | The Canopy: rainforest by the rivers | Undergrowth 3/5, Spring Rain 3, Thunderstorm 2, Tangled Roots · cycle | ✗ (= 36; High Canopy moved past 40) | own ×2 · scene canopy (no floor) | **Restless Sky** (built: the light flips each round, dappled under the leaves) + Rain; Undergrowth and Roots off |
| 19 | The Singing Dunes | Sandstorm 5/7, Quicksand 4, Scorching 4, Grit-storm 1 · cycle | ~ (3 of 4 = 20) | old theme ×2 + G (glass crystals) · scene desert | Grit-storm on every fight (its own); Scorching goes to 20. Art: sand without glass (BIOME2-D) |
| 20 | The Pale Desert: salt flat, act finale | Scorching I 4/9, Mirage 4, Sandstorm 4, Scorching II 3, Quicksand 2 · cycle | ~ Mirage | own ×1 · scene desert | Mirage + Scorching II as its own; Sandstorm and Quicksand go to 19 |
| 21 | The Pinewood Taiga | Frigid 4/7, Long Night 4, Haunted 4, Consternation 3 · night | ✓ Consternation | own ×1 | Haunted → "Wolf Howl" (same rule) |
| 22 | Wolfsbane Tundra | Frigid 5/8, Hail 5, Freezing 4, Windy 3 · cycle | ~ (Hail = 28, Freezing = 23) | own ×1 · scene tundra | Hail as its signature (off 28); Freezing goes to 23 |
| 23 | The Ice Hollow · CAVE | Slippery 4/7, Darkness 4, Frigid 4, Freezing 3 · off | ~ (Slippery + Darkness = 13) | own ×1 · scene tundra | Freezing + Slippery as its pair; Darkness off (the plan lights it cyan through the ice) |
| 24 | Frostfen (no fights yet) | pool: Frigid, Fog, Swamp Fever, Tangled Roots | ✗ the swamp set + Frigid | own ×1 (unused) | When built: Frigid + Thick Fog only (cold kills the fever) |
| 25 | Eyrie Heights | Gale 6/10, Thunderstorm 6, Landslide 5, Thick Fog 4 · cycle | ~ (Gale + Storm = 26) | own ×1 | Gale + Landslide as its pair; Thunderstorm off |
| 26 | Edelweiss Meadow | Thunderstorm 3/4, Icefall (new) 3, Gale 2, Rain · cycle | ✗ (= 25) | old theme ×1 (a stone cave) | Midsummer + **Icefall** (build it); Gale and Storm off. Art: an alpine meadow (BIOME2-D) |
| 27 | The Quiet Summit | Midsummer 3/6, Cloudy 2, Mist 2, Quiet Contemplation 2 · cycle | ✓ Quiet Contemplation | own ×1 | Art: a summit-rock ground (none yet) |
| 28 | Rimefire Springs: hot springs in snow | Frigid 5/8, Hail 5, Lava Spout 4, Sulphur Fumes 3 · cycle | ✓ frost beside heat | old theme ×1 (lava ring) | Text: Lava Spout reads "Geyser" here (same rule). Art: steaming pools in snow |
| 29 | Ashen Spurn: ash slopes | Scorching 4/6, Ashy 4, Windy 3, Ash Rain 2 · cycle | ~ (each shared with 30-32) | own ×1 · scene volcano | Ash Rain as its signature (off 31 and 32) |
| 30 | The Basalt Steps: lava shore | Lava Spout 6/10, Ashy 5, Scorching 5, Sulphur Fumes 4 · cycle | ~ (= 28, 29) | own ×1 (board frame "metal" = old foundry) | Lava Spout as its signature. Art: basalt frame; the staged ground prompt still says "foundry metal" |
| 31 | Eye of the Volcano: crater and lava lake | Volcano (Low) 4/7, Haunted 4, Sulphur Fumes 4, Ash Rain 3 · cycle | ✓ Volcano | own ×1 · scene volcano | Haunted → "Tremors" (same rule) |
| 32 | The Sundered Peak (+ Volcano Lair): world boss | Ash Rain 6/10, Windy 6, Scorching 5, Wildfire 5 · cycle | ✗ (= 17 + 29) | own ×1 · scene volcano | **Volcano (Medium or High)**, the eruption (levels are built) + Gale; Wildfire back to 17 |
| 33 | Caves & Alcoves · CAVE | Darkness 5/8, Landslide 4, Sulphur Fumes 4, Haunted 3 · off | ~ Darkness + Landslide | old theme ×1 (blue crystals) · scene cave | Haunted → "Echoes"; Sulphur Fumes off (limestone). Art: flowstone and glow-worms (BIOME2-D) |
| 34 | Waterfall Gorge | Rapids 4/7, Slippery 4, Thunderstorm 4, Mist 3 · cycle | ✗ (Rapids + Slippery = 13) | borrowed (Lilypad's floor) | River Rapids + Mist (the spray); Slippery off. Art: its own gorge floor |
| 35 | Bamboo Forest | Undergrowth 4/7, Spring Rain 4, Tangled Roots 4, Mist 3 · cycle | ✗ (= 18, 36) | borrowed (Canopy's floor) | **Tall Grass** (bamboo is a giant grass; built) + Mist. Art: its own bamboo floor |
| 36 | Jungle River | Spring Rain 4/7, Tide 4, Thunderstorm 4, Tangled Roots 3 · cycle | ✗ (= 18, 12) | borrowed (Mangrove's floor) | **High Tide** (the flooded forest; built) + Thunderstorm; Tide and Roots off. Art: its own river floor |
| 37 | Deep Jungle I (no fights yet) | pool: Tall Grass, Twilight, Rain, Tangled Roots | ✗ | old theme ×1 (purple grass) | Night mode; Twilight (dusk) + Rain. Art: night teal (BIOME2-D) |
| 38 | Deep Jungle II | pool: Undergrowth, Swamp Fever, Grasping Briars, Fog | ✗ (Briars = 9) | old theme ×1 (purple river) | Night; Long Night + Fog of War. Art: night teal, strangler fig |
| 39 | Deep Jungle III | pool: Haunted, Spore Cloud, Restless, Mirage | ✗ (ghosts, mirage) | own ×1 (night teal) | Night; Long Night + Spore Cloud (glowing fungi); Haunted and Mirage out |
| 40 | Deep Jungle IV | pool: Undergrowth, Rain, Thunderstorm, Swamp Fever | ✗ | old theme ×1 (temple steps) | Night; Long Night + Thunderstorm (lightning as the key light). Art: a giant strangler fig, no temple |
| **Side** | | | | | |
| T (0) | Tutorial | Mist · day | ~ (as Map 0, on purpose) | map painting as floor | none |
| side of 3 (opens after 8) | Smugglers' Grotto | Darkness · off | ✗ (a second sea cave beside the Sea Grotto) | borrows the Caves look | Make it the road-folk smugglers' cove, a civilised side map (section 3), on a wet-shingle cave floor |
| side of 6 (opens after 14) | The Sunken Grove | Swamp Fever + Tide | ✗ (= 6) | map painting as floor | High Tide in place of Tide (trees up to their necks) |
| side of 7 (endless) | Murgle Mayhem | no map field found | ✗ | **missing** (no map art) | A field of its own and its first art |
| side of 8 (opens after 9) | The Mycelium Deep | Darkness + Spore Cloud · off | ~ (Spore Cloud = 8) | map painting as floor | Funky Spores lives here once built |
| side of 22 | The Ice Floes | Frigid + Windy / Hail / Slippery | ~ | borrowed (Tundra's floor) | Its own pack-ice floor |
| side of 33 | The Glimmer Depths | Mirage · off | ✓ | own (purple crystals: fits a shining side cave) | none |
| side of 33 (raid gate) | The Deep Dark | Pitch Black, Crushing Depths, Tide / High Tide · off | ~ (Crushing Depths and High Tide = 15) | raid abyss + own floor (blue crystals) | Keep Pitch Black for the Deep Dark and the 33 boss; take it off the Open Blue's 10-A-5, which then stays Darkness |
| side of 33 (endless) | The Long Burrow | none · cycle | ✗ | derived painting + own floor | Day/night off (it is a burrow) |
| side of 32 | Volcano Lair | Sulphur Fumes · off | ~ (Sulphur on 4 maps) | map painting as floor | Volcano (High) inside the mountain |
| after 36 (Kingdom 41-44) | Goldfeather Siege / Keep | Arrow Slits (+ Slant Path) · cycle | ✓ | paintings, no battle floor | A churned-field floor; these are the first war maps (section 3) |

**After the swaps every map holds a field or pair of its own.** Only built rules are used, plus Icefall and Funky Spores (both already planned in FIELD3). The renames keep each rule and change only its name. Two notes:
- A per-map name for Haunted needs one small name table in code. A single natural name everywhere ("Spooked") is one text row.
- Maps 0-20 need a road re-measure after any field change (BAL17-2).

## 2. When the factions arrive

Your standing calls:
- Maps 0-40 are natural, with no magic.
- Evomax from 31 (slowly) and fossils from 35, about 1 per 3 maps (12-01 00:18).
- After 40 (12-01 00:19): 41-50 expansion, conquest and civil society (the Scrap Yard from 45, the Babel Spire at 50); 51-60 magic; Devilry learnt at 66; Ecclesia at 77.

The rows below fill in the rest.

| Line | Engine today | Cards today | Before Map 40 (natural only) | Its own maps | Still needed |
|---|---|---|---|---|---|
| **Evomax** (growth, metamorphosis) | Hatchling, Stem, Evolute, Alpha, Omega, Chrysalis: all built | 10 in the line; 1 obtainable (Terraumbra, an Easter egg). 20 babies carry Hatchling from Map 0 | Babies read "Hatchling - ?" until 31. Premieres (skdist2): Stem 31 (Slowpoke Sentinel), Evolute 33 (Canopy Sloth Guardian), Alpha 37, Omega 39, Chrysalis 40 (Cocoon). Use natural carriers: Hanging Loafer for Alpha, not Raven Hexcaller; a natural Omega in place of Bone Diviner (both names read as magic) | 45-49: an eggs-and-hatchlings side map ("The Great Nesting Grounds", from the 10-30 world ideas). 51-60: the magic lines (Gale Sprite, Stormcaller are Elementals) | Carriers onto the 31-40 lists (all four are unplaced today); no engine work |
| **Fossils** (Excavate, Relict, Revive) | All three built | Living-fossil Coelacanth (Relict + Revive, unplaced), Naked Mole-rat Digger (Excavate, Long Burrow floor 50), Bamboo Rat (new, BIOME2-C) | Flavour hints on Old Sturgeon (4) and Horseshoe Crab (12). Excavate 35 (Bamboo Rat), Relict + Revive 38. At 38, carry it on the **Velvet Worm** (a jungle living fossil, already on the 37-40 list) and give the Coelacanth a sea map (13 or 15) as a Special | 45-49: a fossil-beds side map ("The Fossil Marches") | Bamboo Rat card (NEWCARDS); the Relict carrier choice |
| **Scrapper** (Exile, Stone, scrap) | Exile cost, Stone and Metal built; its skills Enable, Flux, Overclock named, not built | None playable (Hollow Oath-Keeper is an unobtainable Elemental; a Scrapper Crowbar equipment) | None as a line. Tool-users and Stone hint at it: Gravel Mole, Badger Stonemason (33), the sappers | **The Scrap Yard from 45** (your call), theme maps 45-49 | A card set; the Stone pitch rule ("only Scrapper cards pitch for Stone"); its 3 skills |
| **Devilry** (Dark Points, Sacrifice, Ritual) | Dark Point gain, Devilry cost, Sacrifice, Ritual: built | 15, none obtainable | None (magic). The **Ashen Choir** cult as flavour only on the volcano maps 29-32: moths and beetles that sing to the old fire, no Devilry cost | 61-65: the Ashen Choir's side map (the cult as the way in); learnt at **66** (your call) | Cards for 61-66; the cult's flavour cards first |
| **Ecclesia** (Grace, Prayer) | Grace cost and Prayer: built | 15, none obtainable | None. **Fix:** Glowworm Cluster wears the Ecclesia line (`mechanicLine: grace`) but is a plain glow-worm that BIOME2-C places on 33: clear the line before placing it | 71-76 build-up; learnt at **77** (your call) | Cards for 71-77 |
| **Sub-factions** (lore bible sketch) | No mechanics of their own | Tidefolk: Tidefolk Harpooner (14), Conger Eel (13). Gnawed: Hollow-belly Rat (20); Gnawed Matriarch, Bog Shrew, Mire Rat unplaced. Greenhood: Sergeant Bramblefox (Redwood reward). Hollow Kin: Gravel Mole (flavour). Ashen Choir: Ashmantle Fiend (unobtainable) | Flavour cards on their home maps, natural animals only (already true for Tidefolk, Gnawed and Greenhood). Hollow Kin flavour on 33; Ashen Choir flavour on 29-32 | 41-50 side maps: Greenhood toll roads, Gnawed warrens, Tidefolk wreck, Hollow Kin mines. 61-65: Ashen Choir. The Selkie Wavebinder ("half seal, half song") waits for 51-60 | Side maps and card sets per sub-faction |

**Timeline in one line each:**
- **Evomax:** babies (Hatchling ?) 0-30 → Stem 31, Evolute 33, Alpha 37, Omega 39, Chrysalis 40 (sloths and the cocoon) → nesting-grounds side map 45-49 → magic lines 51-60.
- **Fossils:** living-fossil flavour (4, 12) → Excavate 35, Relict + Revive 38 → Fossil Marches side map 45-49.
- **Scrapper:** tool-user and Stone hints 29-40 (no Scrapper cards) → the Scrap Yard 45 (its maps 45-49).
- **Devilry:** nothing before 40 → Ashen Choir flavour 29-32 → cult side map 61-65 → learnt 66.
- **Ecclesia:** nothing before 40 → build-up 71-76 → learnt 77.
- **Sub-factions:** flavour cards now (Tidefolk 13-14, Gnawed 7 / 19-20, Greenhood 9-10, Hollow Kin 33) → own side maps 41-50 (the Ashen Choir 61-65).

**How the categories relate (PACKS4):**
- **Series 0** = Packs 1-5 (Maps 0-40) + the Super Pack + starter + collectathon cards. Everything natural on 0-40 is Series 0:
  - the civilised cards (section 3);
  - the natural Evomax lines and the fossils;
  - the sub-factions' flavour cards.
- **Faction category** (today's): the two peoples (Rivergate Legion, Sunfeather Tribes) and the Ford folk, through faction packs and the track (FACTION2). Unchanged.
- **Own categories from 41:** each line gets its own category when its maps open: sub-factions (41-50), Scrapper (45), the magic Evomax lines (51-60), Devilry (66), Ecclesia (77). A sub-faction card first seen as Series 0 flavour keeps its Series 0 print; its side map brings the sub-faction set.

## 3. Civilised cards (CIV1)

**What counts as civilised:**
- An animal of a society: the Legion, the Tribes, the road-folk, the supporting folk, dogs and cats, or the Goldfeather Kingdom.
- The card shows it with gear fitted to its body (barding, a helmet or back-plate, a harness, a pack saddle, a collar, a howdah) or a trade (a letter, a plough, a sack).
- Natural anatomy (style guideline section 9): feet on the ground, birds perch or fly, never upright, nothing held in hands. The Siege Rhino is the model.
- Names alone don't count: Grizzly Vanguard, Ladybird Guard, Armadillo Guard and Old Sturgeon are natural animals.

**Today (list slots on Maps 0-36; a card on three maps counts three times):**

| Band | Target (average per map, rising 0.5 → 2.5) | Today | Gap |
|---|---|---|---|
| 0-10 | 0.5-1.0 → about 8 | 9: Farm Dog + House Cat (0), Terrier Pup (1), Courier Pigeon, Land Tiller, Rodent King (2), Riverworks Bastion (4, a beaver fort), Eagle Sharpshooter (5), Trident Caiman (7) | on target; Map 2 holds 3 |
| 11-20 | 1.0-1.5 → about 13 | 11: Farm Dog, Stoat Cutthroat (11), Dolphin Outrider (13, 14), Tidefolk Harpooner (14), Warhorse Charger, Gilded Roadwarden, Border Collie (16), Siege Rhino, Howdah Archers, Stoat Cutthroat (17) | near; 12, 15, 18-20 have none |
| 21-30 | 1.5-2.0 → about 18 | 10: Farm Dog, Siege Rhino, Mallard Halberdier (21), Border Collie, Warhorse Charger, Gilded Roadwarden (22), Eagle Sharpshooter (25), Owl Fletcher, Eagle-Owl Quartermaster (26), Stoat Cutthroat (30) | about 8 short; horses and a rhino on the snow maps |
| 31-40 | 2.0-2.5 → about 23 | 3: Pack Mule, Gilded Roadwarden, Eagle Sharpshooter (32) | about 20 short |

Not counted yet:
- Drawn upright with a tool in their paws: Badger Lumberjack (10, 17, 19), Badger Sapper (35) and Anvilwhisker Otter (29, 30).
- Leaving under BIOME2-C: Balloon Archer (17, 19).
- Past Map 40 (they carry Dynamite, which premieres at 41): Mouse Sapper and Dynamite Packrat.

**Plan per map.** ° = an existing card on no list today · + = a new card · ↻ = re-art (gear strapped on, natural pose) · → = a move.

| Map | Count | Civilised cards |
|---|---|---|
| 0 | 2 | Farm Dog, House Cat (your Map 0 decks: unchanged) |
| 1 | 1 | Terrier Pup |
| 2 | 2 | Courier Pigeon, Rodent King; Land Tiller → 16 |
| 3, 6, 8, 9 | 0 | none |
| 4 | 1 | Riverworks Bastion |
| 5 | 1 | Eagle Sharpshooter |
| 7 | 1 | Trident Caiman |
| 10 | 1 | Badger Lumberjack ↻ (on four feet, a log in a harness) |
| 11 | 2 | Farm Dog, Stoat Cutthroat |
| 12 | 1 | Smuggler Slingrat° (its blurb has "smugglers' channels") |
| 13 | 1 | Dolphin Outrider |
| 14 | 2 | Dolphin Outrider, Tidefolk Harpooner |
| 15 | 0 | none |
| 16 | civilised map: 7 of about 13 | Warhorse Charger, Gilded Roadwarden, Border Collie, Land Tiller (from 2), Armored Mastiff° (its pack source is already this map), War Hound°, + Plough Ox |
| 17 | 3 | Siege Rhino, Howdah Archers ↻ (langurs ride; bows strapped to the howdah, not in hands), Stoat Cutthroat |
| 18 | 1 | Toucan Courier (from the Tutorial list) |
| 19 | 1 | Roadrunner Courier ↻ (a message tube strapped on) |
| 20 | 1 | + Caravan Dromedary (a pack saddle) |
| 21 | 2 | + Sled Dog Team (in place of Farm Dog), Mallard Halberdier; Siege Rhino → the war camp side map |
| 22 | 2 | + Sled Dog Team, + Harness Reindeer; Warhorse Charger, Gilded Roadwarden, Border Collie leave the frozen sea (→ 16 and the war camp) |
| 23 | 0 | none (a cave) |
| 24 | 1 | + Harness Reindeer (when Frostfen gets a list) |
| 25 | 2 | Eagle Sharpshooter, + Garland Ibex (a Tribes beast-bond ibex: flower garland, woven saddle-blanket) |
| 26 | 2 | Owl Fletcher, Eagle-Owl Quartermaster |
| 27 | 1 | + Caravan Yak (a pack saddle on the high pass) |
| 28 | 0 | none |
| 29 | 1 | Anvilwhisker Otter ↻ (on four feet, cracking stones on an anvil rock, as real otters do; no apron) |
| 30 | 2 | Stoat Cutthroat, Anvilwhisker Otter ↻ |
| 31 | 0 | none |
| 32 | 3 | Pack Mule, Gilded Roadwarden, Eagle Sharpshooter |
| 33 | 2 | Gravel Mole° ↻ (a small gravel sack strapped on: the Hollow Kin's trader), + Lantern Mole (a small lantern on a harness) |
| 34 | 2 | + Trout Shield-mate (the Legion's trout with a bronze fin-plate), + Carp Courier (a sealed message tube on a strap) |
| 35 | 1 | Badger Sapper ↻ (a hog badger on four feet with a small digging pack) |
| 36 | 2 | Saddle Tapir ↻ (a woven Tribes saddle-blanket and garland), + War-paint Jaguar (Tribes beast-bond: woven collar, paint) |
| 37-40 | 2, 2, 3, 3 | Tribes beast-bond war-band in the night jungle: War-paint Jaguar, + Garland Peccary, + Collared Harpy Eagle, + Woven-saddle Tapir (names for NEWCARDS) |

**Totals after the plan:**

| Band | Slots | Target | Note |
|---|---|---|---|
| 0-10 | 9 | about 8 | |
| 11-20 | 19 | about 13 | includes the civilised map |
| 21-30 | 13 | about 18 | inside your 0-2.5 range |
| 31-40 | 20 | about 23 | |

New cards: 12 (Plough Ox, Caravan Dromedary, Sled Dog Team, Harness Reindeer, Garland Ibex, Caravan Yak, Lantern Mole, Trout Shield-mate, Carp Courier, War-paint Jaguar, Garland Peccary, Collared Harpy Eagle) and the Woven-saddle Tapir if the Saddle Tapir re-art is not enough. Re-arts: 7 (Badger Lumberjack, Badger Sapper, Anvilwhisker Otter, Howdah Archers, Roadrunner Courier, Saddle Tapir, Gravel Mole).

Two more points:
- Helmet and Pitchfork (the civilised animals' equipment skills; the 11-14 skill proposal put them after Map 20) suit the 21-40 cards. Check each skill's premiere with `tools/skdist2_premieres.py` at NEWCARDS.
- CIV1 cards are Series 0 map cards, not faction cards. Legion and Tribes faction cards can still sit in the enemy decks of the civilised maps.

**Civilised maps (a majority of civilised units):**

| Where | What | When | Main cards |
|---|---|---|---|
| The Long Grass (16), main map | Farm country and village militia (its blurb already says so) | 16 | Warhorse Charger, Gilded Roadwarden, Border Collie, Land Tiller, Armored Mastiff°, War Hound°, + Plough Ox |
| Smugglers' Grotto (side of 3, opens after 8) | The road-folk smugglers' cove; it stops repeating the Sea Grotto | 8-13 | Smuggler Slingrat°, Raccoon Nightcrew (already there), Rodent King, Raccoon Bandit, Hollow-belly Rat (a Gnawed hint) |
| **The Muster Camp** (new side map off Savanna Reaches 17) | War camp: the Magnate's hired army gathering, before Goldfeather | 17-22 | Siege Rhino, Warhorse Charger, Gilded Roadwarden, Howdah Archers ↻, Armored Mastiff°, War Hound°, Border Collie |
| **Rivergate Ford** (new side map off Waterfall Gorge 34; optional) | A Legion river fort; otters and their fish companions | 34-36 | Trout Shield-mate, Carp Courier, Legion faction cards in the enemy decks |
| Goldfeather Siege and Keep | The first full war maps (Kingdom) | 41-44 | War Elephant, Mouse Sapper, Village Miller, Meerkat Sentry, Gilded Swan Knight, Siege Rhino (already civilised) |

**Re-art prompts** (card art; paste the base prompt from `docs/art-style-prompts.md` first, then the line):

### Badger Lumberjack (re-art)
> Full-body character in a small scene, centred, slight low angle: a sturdy black-and-white badger on all four feet hauling a cut log behind it on a leather harness across its shoulders, wood chips on the ground, a sunny redwood forest floor background with ferns and light shafts, one bright amber accent. Natural animal anatomy, not anthropomorphic, no hands, never standing upright like a human, anatomically correct badger: four short legs, a long low body, a short tail.

### Badger Sapper (re-art)
> Full-body character in a small scene, centred, slight low angle: a stocky hog badger with a pale pig-like snout on all four feet, digging into soft earth with its front claws, a small canvas digging pack strapped on its back, fresh soil thrown behind it, misty bamboo forest background with green-gold light, one bright green accent. Natural animal anatomy, not anthropomorphic, no hands, never standing upright like a human, anatomically correct badger: four short legs, a long low body, a short tail.

### Anvilwhisker Otter (re-art)
> Full-body character in a small scene, centred, slight low angle: a sleek brown river otter lying belly-down on a flat dark stone, knocking a smaller river stone against it with both front paws held together as real otters crack shells, small chipped flakes around it, grey ash slope background with a warm orange glow from a crack, one bright orange accent. Natural animal anatomy, not anthropomorphic, never standing upright like a human, no clothing, anatomically correct otter: four short legs with webbed feet, a long body, a thick tapering tail.

## 4. Art to generate for picking (ART24; needs your PixelLab sign-in)

Natural ground only: no paving, tiles, rings, symbols, paths or anything man-made on a floor. Each map gets 3 top-down floors and 1-2 creature-height scenes, lit at its home light from the BIOME2 lighting plan. ★ marks the 17 gap maps (old theme, borrowed or missing): run those first. PixelLab Pro, background removal off: floors at 256×256 (ART21: one image a run), scenes at 128×128 (four variations).

**Floor template** (fill `{GROUND}` and `{ACCENT}` from the table):

> Pokemon-style pixel art, clean dark outlines, rich readable palette, one bright accent, strict top-down view looking straight down at the ground from directly above, very close to the ground, {GROUND} filling the whole frame as one continuous natural ground, a few small plants and pebbles only along the left and right edges, calm open even middle, one bright accent of {ACCENT} only at an edge or corner, natural ground only, nothing man-made, no paving, no tiles, no rings or circles, no symbols, no path, no creatures, a full scenic ground filling the whole frame, no text

**Scene template** (fill `{SCENE}` and `{LIGHT}`):

> Pokemon-style pixel art, clean dark outlines, rich readable palette, one bright accent, a wide natural scene seen from creature height, {SCENE}, {LIGHT}, giant-scale foreground plants and pebbles at the edges, a flat clear natural ground across the middle, nothing man-made, no buildings, no ruins, no fences, no creatures, a full scenic background filling the whole frame, no text

### 4a. Floors (`{GROUND}` — `{ACCENT}`)

| Map | Floor 1 | Floor 2 | Floor 3 |
|---|---|---|---|
| 0 Outskirts | dewy clover and short meadow grass — red poppies | bare forest-edge soil with oak leaves and acorns — a red toadstool | trodden grass with moss and small pebbles — yellow celandine flowers |
| 1 Thistlewood | hedgerow soil with nettle and fern leaves — purple thistle heads | wet brook bank of mud and smooth stones — blue forget-me-nots | mossy hedge-foot leaf litter — red rose hips |
| 2 Clovermead | lush clover leaves with white clover flowers — yellow buttercups | rain-soaked clover with small sky-blue puddles — pink clover flowers | short meadow grass with dandelion clocks — one orange dandelion |
| 3 Pebble Beach | warm golden sand with small shells — a coral-pink shell | rounded beach pebbles and shingle — a white cockle shell | wet rock-pool ledge with limpet shells and green weed — an orange starfish-coloured pebble |
| 4 Lilypad Reach | calm green pond water with floating duckweed — a white water lily | large overlapping lily pads on dark water — a pink lotus bud | reedy pond margin of mud and rushes — yellow flag iris |
| 5 Gannet Cliffs | pale chalk cliff-top turf with short wind-bent grass — pink sea thrift | white chalk rock ledge with lichen streaks — orange lichen | cliff-top grass with scattered white feathers and pebbles — yellow bird's-foot trefoil |
| 6 Gatorback Swamp | green duckweed swamp water with floating leaves — yellow swamp lilies | black swamp mud with cypress knees at the edges — an orange swamp flower | floating mat of moss and reeds — a purple pickerelweed flower |
| ★ 7 Sable Swampmire | black peaty bog mud and dark moss at night — yellow-green firefly glow | still dark bayou water with lily leaves under moonlight — a pale moonlit flower | wet moss over tangled cypress roots — orange bracket fungus |
| 8 Morel Hollow | dark loam with moss and leaf litter — amber mushroom caps | rotting oak bark and moss — a red toadstool cap | damp leaf litter with acorns and puffballs — yellow chanterelles |
| 9 Briar Glade | sunlit glade grass with fallen bramble leaves — red bramble berries | dry thicket floor with bramble stems at the edges — purple blackberries | short grass with clover and fallen hazel leaves — blue cornflowers |
| 10 Redwood Deep | reddish redwood needle litter with bark flakes — green wood sorrel | deep ferns and moss on dark soil — a yellow mushroom | mossy surface of a giant redwood root — a white trillium flower |
| ★ 11 Old Bramble | gnarled roots and dark leaf litter in moonlight — blue-green glow-worm specks | old bramble stems over mossy soil with silver dew — a silver moonlit dewdrop | mossy stones and ivy on the woodland floor — a pale night-scented flower |
| 12 Mangrove Shallows | shallow teal tidal water over rippled mud — a pink conch shell | grey tidal mud with mangrove roots at the edges and small crab holes — small yellow mangrove leaves | seagrass meadow under clear shallow water — a white sand-dollar shell |
| ★ 13 Sea Grotto | wet dark sea-cave rock with small rock pools — electric-blue glow from below | pale sandy sea-cave floor with ripples and shell bits — a purple sea fan | barnacle-crusted black rock with green weed — a pink urchin shell |
| 14 Coral Current | pale sandy seabed with coral rubble and current ripples — bright orange coral | sunlit reef top of brain coral and soft corals — a purple sea fan | seagrass and sand with rippling light patterns — a yellow tube sponge |
| ★ 15 Open Blue | coral and sand ledge at the top of a blue drop-off — a yellow sea fan | deep blue sandy seabed with silt ripples — a pale pink shell | blue rocky reef-wall edge with sponges — an orange sponge |
| 16 Long Grass | trampled golden-green long grass laid in swirls — orange wildflowers | dry prairie soil with short grass tufts and seed heads — blue chicory flowers | farm-edge meadow with clover and plantain leaves — red poppies |
| 17 Savanna Reaches | dry golden savanna grass and red dust — orange wildflowers | cracked red earth by a waterhole with hoof prints — a white egret feather | short grazed grass with fallen acacia pods — yellow acacia blossoms |
| 18 Canopy | rainforest floor of big fallen leaves and roots — a red bromeliad flower | mossy wide branch top with ferns and epiphytes — an orange orchid | wet red-brown rainforest soil with leaf litter and puddles — a blue rainforest flower |
| ★ 19 Singing Dunes | golden rippled dune sand with wind ripples — a small purple desert flower | firm sand with scattered dry grass tufts — yellow desert daisies | dune crest with sand sliding in small waves — an orange desert lily |
| 20 Pale Desert | bleached cracked salt crust — small orange desert flowers | pale bleached sand with dry shrubs at the edges — a red desert berry | hard white clay with wind ripples — a yellow lichen patch |
| 21 Taiga | dark pine needle litter with patches of snow — red lingonberries | fresh snow over moss with pine cones — a red rowan berry cluster | frosted bilberry leaves on frozen forest floor — a yellow birch leaf |
| 22 Tundra | frozen tundra moss and lichen with thin frost — purple saxifrage | wind-packed snow with low ridges — a gold low-sun glint | sea ice with cracks and drifted snow — a blue glow in an ice crack |
| 23 Ice Hollow | smooth pale blue ice with frozen bubbles and frost cracks — a deep cyan glow | packed snow with small icicles — pink dusk light | frozen gravel and ice in a glacier tunnel — a red snow-algae patch |
| 24 Frostfen | frozen fen with ice-crusted mud and flattened reeds — amber reed tips | thin ice over black water with frozen reed stems — white frost flowers | snowy sedge tussocks and frozen puddles — a red cranberry |
| 25 Eyrie Heights | grey alpine rock ledge with lichen and cushion plants — blue gentian | scree of broken grey stone and alpine grass — a yellow alpine poppy | crag-top short turf among rocks — white saxifrage |
| ★ 26 Edelweiss Meadow | dense alpine meadow grass full of small flowers — white edelweiss | meadow soil with stones and clover around a marmot burrow — pink alpine rose | snowmelt stream edge with moss and pebbles — blue forget-me-nots |
| 27 Quiet Summit | snow-dusted summit rock with windswept snow — tiny blue gentian | frost-covered gravel and rime — pink dawn glow | snowfield with soft wind ripples — a gold sunrise glint |
| ★ 28 Rimefire Springs | snow around a steaming hot pool with mineral-crusted edges — turquoise pool water | warm wet rock with orange-yellow mineral streaks and melting snow — a green moss patch | frosted dark stone beside a steaming vent — pink steam |
| 29 Ashen Spurn | grey volcanic ash and cinders — orange embers | ash-covered slope with charred twigs and pumice — a green fern sprout | black cinder gravel with small rocks — a red glow in a crack |
| 30 Basalt Steps | uneven natural tops of black basalt columns with cracks between them — orange lava glow | black lava-shore rock with small tide pools — a red algae patch | rough ropey lava folds — a yellow sulphur crust |
| 31 Eye of the Volcano | scorched dark volcanic rock with cracks — yellow-orange lava | cooled crater-rim crust with ash drifts — a red glow | sulphur-yellow vent rock and grey ash — a white steam plume |
| 32 Sundered Peak | shattered grey granite plates and gravel — yellow lichen | ash-dusted summit crater stone — an orange eruption glow | black volcanic glass chips on scorched ground — a red ember |
| ★ 33 Caves & Alcoves | cream limestone cave floor with flowstone and small puddles — a single sunbeam spot | wet gravel bank of an underground river — blue-green glow-worm specks | smooth flowstone with tiny calcite pools — cyan water |
| ★ 34 Waterfall Gorge | wet mossy river stones in spray — white water foam | limestone gorge ledge with ferns and dripping moss — a bright green fern | river gravel under clear fast water — a yellow-brown leaf |
| ★ 35 Bamboo Forest | bamboo leaf litter on dark soil — green-gold light spots | fallen bamboo leaves and young shoots — a pale green shoot | mossy forest floor with fallen bamboo stems in mist — a pink wild orchid |
| ★ 36 Jungle River | muddy brown river bank with big leaves and puddles — orange orchids | flooded forest floor under shallow brown water with floating leaves — a white water lily | pale river sandbar with drift twigs — a yellow river flower |
| ★ 37 Deep Jungle I | rainforest leaf litter and big roots at dusk — red heliconia | dark mossy ground under giant ferns — a pale moth-white flower | wet red soil with fallen fruit — an orange fruit |
| ★ 38 Deep Jungle II | moonlit mossy rainforest floor in mist — silver-blue moonlight | strangler-fig root mat over dark soil — a pale fig | night puddles reflecting the moon — a white night flower |
| 39 Deep Jungle III | dark leaf litter with tiny glowing fungi — blue-green fungus glow | rotting log bark with glowing mushrooms — teal glow | black wet soil and ferns — yellow-green firefly specks |
| ★ 40 Deep Jungle IV | rain-lashed rainforest floor with puddles and leaves — a white lightning glint | muddy roots in running rainwater — a yellow flower | storm-flattened ferns over dark soil — a red bromeliad |
| ★ Smugglers' Grotto | wet shingle in a sea cave — a sliver of moonlit water | dark rock with weed and small rock pools — pink coralline algae | cave sand with driftwood and kelp — amber driftwood |
| Sunken Grove | drowned forest floor under still brown water with sunken leaves — a green leaf | root islands in black water — a white flower | |
| ★ Murgle Mayhem | frog-bog mud with lily leaves and reeds — a bright green lily leaf | boggy moss and puddles — a yellow marsh marigold | |
| Mycelium Deep | dark earth threaded with white fungal threads — a glowing blue mushroom | root-tangle floor with mushrooms — amber caps | |
| ★ Ice Floes | white pack-ice floe edge over black water — a blue ice glint | cracked sea ice with slush — gold sunlight | |
| Deep Dark | near-black wet stone with pale roots — pale blue cave fungus | black water edge over smooth stone — a faint blue glow | |
| Long Burrow | packed brown burrow earth with thin roots — golden seeds | | |
| Volcano Lair | glowing cracked rock deep inside the mountain — orange light | | |
| Goldfeather Siege (41) | churned muddy field with trampled grass and hoof prints — a red poppy | | |

### 4b. Scenes (`{SCENE}` — `{LIGHT}`)

| Map | Scene 1 | Scene 2 (optional) |
|---|---|---|
| 0 Outskirts | forest edge with the first tall oaks and a bramble hedge — sunrise gold through the tree line | |
| 1 Thistlewood | hedgerow and brook under the first big trees — clear mid-morning, dappled light | |
| 2 Clovermead | wide clover meadow under a storm front — warm afternoon sun under dark clouds | the same meadow in falling rain — grey-green light |
| 3 Pebble Beach | sandy beach with rock pools and driftwood — noon sparkle on the pools | |
| 4 Lilypad Reach | still lily pond behind low dunes — late-morning mirror reflections | |
| 5 Gannet Cliffs | white chalk sea cliffs with nesting ledges — windy afternoon, fast clouds, sea fog below | |
| 6 Gatorback Swamp | cypress swamp with hanging moss — sunset amber god rays | |
| ★ 7 Sable Swampmire | the same bayou by night — deep teal sky, moonlight, ground mist and fireflies | |
| 8 Morel Hollow | damp oak hollow full of tall mushrooms — overcast drizzle, soft green light | |
| 9 Briar Glade | sunny glade ringed by bramble thickets — golden late afternoon | |
| 10 Redwood Deep | giant redwoods in fog — noon light shafts through the fog | |
| ★ 11 Old Bramble | the old oak wood by moonlight — full moon, silver-blue light, glow-worms | |
| 12 Mangrove Shallows | mangrove channels at low tide — hazy hot morning | |
| ★ 13 Sea Grotto | flooded sea cave with sea fans on the walls — no sky, electric-blue light rising from an underwater entrance | |
| 14 Coral Current | coral reef in turquoise water — noon light rippling from above | |
| ★ 15 Open Blue | the reef wall dropping into open sea — afternoon sunbeams fading into blue | |
| 16 Long Grass | rolling golden prairie — golden hour on waving grass | |
| 17 Savanna Reaches | golden savanna with acacia trees — harsh noon, a storm on the horizon | the savanna after a grass fire — smoky orange evening |
| 18 Canopy | rainforest along a savanna river — humid green light, rain-dappled | |
| ★ 19 Singing Dunes | tall singing sand dunes — blazing noon heat shimmer | the same dunes at night — cold blue starlight |
| 20 Pale Desert | white salt flat — a white sun, almost no shadow, a mirage on the horizon | |
| 21 Taiga | snowy pine forest — polar dusk, orange behind black pines | the same forest at night — green aurora |
| 22 Tundra | tundra on the frozen sea — pale low sun, gold on snow | |
| 23 Ice Hollow | glacier ice cave — cyan light through the ice walls | |
| 24 Frostfen | frozen marsh in falling snow — grey overcast, frost on the reeds | |
| 25 Eyrie Heights | alpine crags above a sea of cloud — bright morning | |
| ★ 26 Edelweiss Meadow | alpine meadow in high summer below ice cliffs — summer noon, saturated flowers | |
| 27 Quiet Summit | snowy summit — dawn alpenglow, still air | |
| ★ 28 Rimefire Springs | hot springs steaming in the snow — snowy dusk, steam lit pink by the low sun | |
| 29 Ashen Spurn | grey ash slopes on a volcano's flank — overcast ash-grey day, orange glints | |
| 30 Basalt Steps | basalt columns stepping down to a lava shore — dusk, lava glow under cool blue-grey | |
| 31 Eye of the Volcano | crater rim over a lava lake — night lit red from below | |
| 32 Sundered Peak | the broken summit crater — crimson dusk, eruption glow | |
| ★ 33 Caves & Alcoves | limestone cave with flowstone and an underground river — one sunbeam from a sinkhole, glow-worm pinpoints | |
| ★ 34 Waterfall Gorge | a river dropping through a limestone gorge — misty morning, sunlit spray | |
| ★ 35 Bamboo Forest | bamboo forest — green-gold light through the stems, drifting mist | |
| ★ 36 Jungle River | a wide brown river in the rainforest — hot hazy afternoon, a storm building | |
| ★ 37 Deep Jungle I | rainforest at dusk — teal sky going dark, first fireflies | |
| ★ 38 Deep Jungle II | moonlit rainforest in mist under a giant strangler fig — blue-green moonlight | |
| 39 Deep Jungle III | deep night rainforest — glowing fungi as the light | |
| ★ 40 Deep Jungle IV | rainforest on a storm night with a giant strangler fig — lightning as the key light | |
| ★ Smugglers' Grotto | sea cave under the beach cliffs with a moonlit entrance — dim blue light | |
| Sunken Grove | a drowned old forest, trees up to their necks in water — green dusk light | |
| ★ Murgle Mayhem | a noisy frog bog with reeds and lily leaves — green-gold dusk | |
| Mycelium Deep | a cavern of oak roots and fungi — faint blue fungus glow | |
| ★ Ice Floes | pack ice drifting on black water — pale low sun | |
| Deep Dark | a flooded black cave — one faint distant glow | |

**Count:** 139 floors and 51 scenes (190 runs). The ★ maps alone are 49 floors and 18 scenes.

## 5. Owner decisions (added to `docs/decisions.json`)

- **BIOMESURVEY1-1:** the faction timeline (default a: section 2).
- **BIOMESURVEY1-2:** civilised-card density and civilised maps (default a: section 3).
- **BIOMESURVEY1-3:** a field of its own on every map (default a: the swaps and renames in section 1).

## Checks run

- Read-only Python and Node over `canonical/map-fields.json`, `canonical/map-pools.json`, `canonical/cards.json` and `docs/design/skdist2-2026-12-03.json`:
  - per-fight field counts;
  - list membership and archetype lines;
  - premiere carriers.
- Contact sheets of `art/battlefields`, `art/grounds`, `art/scenes` and 40 civilised-candidate card arts, viewed by eye. The judgements of "old theme" and "upright" come from those sheets.
- The prompt text in section 4 and the re-art prompts were checked for the banned words and weapon words.
- No tests: docs only.

## BIOME3 build (2026-12-06)

Owner 11:43 (BIOMESURVEY1-3): "Each map can share field effects BUT there must be 1 unique one at least." Built: every Maps 0-40 map and side map plays a field no other map plays (`tests/biome3-2026-12-06.js`). A **renamed** field is a built rule under the map's own name (same rule, same events; `rules.<key>As`, `FIELD_AS` in `arena_app.js`). One new rule: **Tunnel Wind** (owner 21:44). No ghosts on Maps 0-40: every Haunted is a natural sound.

| Map | Its own field | How |
|---|---|---|
| 0 Outskirts (+ Tutorial) | Mist | built; off 11, 27, 34, 35 |
| 1 Thistlewood | Twilight | built |
| 2 Clovermead | Cloudy | built; off 16, 27 |
| 3 Pebble Beach | Tide-spout | built |
| 4 Lilypad Reach | Still Water | Perma-tide renamed |
| 5 Gannet Cliffs | Landslide (1 in 7) | built, its own odds |
| 6 Gatorback Swamp | Cypress Knees | Tangled Roots renamed |
| 7 Sable Swampmire | Eyes in the Water | Haunted renamed |
| 8 Morel Hollow | Spore Cloud, Funky Spores | built (FIELD3) |
| 9 Briar Glade | Grasping Briars, Straight Row, Slant Path | built |
| 10 Redwood Deep | Fern Thicket | Undergrowth renamed |
| 11 Old Bramble | Owl Calls | Haunted renamed; Fog for Mist |
| 12 Mangrove Shallows | Mangrove Roots | Tangled Roots renamed |
| 13 Sea Grotto | Sea Surge | River Rapids renamed |
| 14 Coral Current | Underwater Currents | built |
| 15 Open Blue | Crushing Depths, Ocean Swell | built; Underwater Currents renamed |
| 16 Long Grass | Prairie Grass | Undergrowth renamed |
| 17 Savanna Reaches | Wildfire Front | built; off 32 |
| 18 Canopy | Lianas | Tangled Roots renamed |
| 19 Singing Dunes | Grit-storm | built |
| 20 Pale Desert | Mirage | built |
| 21 Pinewood Taiga | Consternation, Wolf Howl | built; Haunted renamed |
| 22 Wolfsbane Tundra | Hail | built; off 28 and the Ice Floes |
| 23 Ice Hollow | Freezing, **Tunnel Wind** | built; new (Frost Tunnel, Glacier Gut) |
| 24 Frostfen (to build) | Thin Ice | Slippery renamed |
| 25 Eyrie Heights | Landslide | built |
| 26 Edelweiss Meadow | Icefall | built (FIELD3) |
| 27 Quiet Summit | Quiet Contemplation | built; Frigid for Cloudy and Mist |
| 28 Rimefire Springs | Geyser | Lava Spout renamed, its own words |
| 29 Ashen Spurn | Ashy | built; off 30 |
| 30 Basalt Steps | Lava Spout | built |
| 31 Eye of the Volcano | Volcano, Tremors | built; Haunted renamed |
| 32 Sundered Peak | Ash Rain | built; off 29 and 31 |
| 33 Caves & Alcoves | Cave-in, Echoes | Landslide and Haunted renamed |
| 34 Waterfall Gorge | Waterfall Spray | Mist renamed |
| 35 Bamboo Forest | Tall Grass | built |
| 36 Jungle River | Flooded Forest | High Tide renamed |
| 37-40 Deep Jungle (to build) | Jungle Dusk, Strangler Fig, Glowing Fungi, Monsoon | Twilight, Tangled Roots, Spore Cloud, Thunderstorm renamed |
| Smugglers' Grotto | Cove Tide | Tide renamed |
| The Sunken Grove | Rising Water | Tide renamed |
| Murgle Mayhem | Frog Chorus | Haunted renamed |
| The Mycelium Deep | Puffballs | Spore Cloud renamed |
| The Ice Floes | Drifting Floes | Underwater Currents renamed |
| The Glimmer Depths | Reflections | Mirage renamed |
| The Deep Dark | Black Water | Crushing Depths renamed |
| The Long Burrow | Burrow Dust | Mist renamed (no day or night underground) |
| Volcano Lair | Scorched Ground | built |

**Tunnel Wind** (owner 21:44): the wind always blows from the enemy's end. Their Flyers have a Tailwind (Quick) every round; yours fly into a Headwind, which now does nothing anywhere. Engine: `rules.tunnelWind` in `rollWind` (no roll).
