# Owner design session, 2026-12-13 (steps 1-4 of 8)

Pasted by the owner 12-13 17:11 ("Claude design sesh, step 1-3 out of 7"), verbatim below. Map names and featured skills match canonical/map-skills.json (MAPS3); tiles, tile skills, fields and the skill-note reworks are planned in TILESPLAN1 (docs/design/tiles-fields-plan-2026-12-13.md when done).

```text
BRAMBLEWOOD – DESIGN DECISIONS (13 Dec 2026)

STEPS
1. Tile kinds – DONE
2. Skills that create tiles – DONE
3+4. Field effects and which map gets which – DONE
5. Bramble effects – IN PROGRESS (draft list made)
6. Skill variety in maps 30-40
7. Subfactions: bandits from map 15 on; otter and hummingbird card pools
8. The village: unlocks with the first estate; grows by upgrades or buying a new town; needs refund rules so upgrading houses isn't unfair

FRAMES
- Naming: maps 0-20 are everyday Earth places with plain names; no "forbidden"/"deep"/"abyss" power-creep names. 21-40 explore the dangerous Earth (peaks, ice, volcano), ending in a big world battle at 40.
- Every 20 maps has at least one ocean/water map.
- Civilization arc: 0-20 a glimpse of civilization (incl. faction cards); 20-40 antagonists and parties with their own goals, maybe subfactions; 40-60 siege and war happen but you only see the outer-rim raids; 60+ you take part in the real castle raid.
- Civilized cards: most maps have 0-1 civilized cards out of 5-12 new cards. Civilized maps in 0-20 have 1-3: 0 Outskirts, 11 Windfall Orchard, 13 Mangrove Shallows (otter village on stilts); 19 Singing Dunes has a lizard tribe (2-3 cards).
- Factions: main pools Otters and Hummingbirds. Both can be earned, but mainline quest rewards come from your own pool. Bandit faction from map 15+.
- Fossils: from map 30; 6-8 fossil cards across 30-40; they have the Fossil skill and are effectively useless (everything is a card).
- Evolution archetype from 35. Scrap archetype from 35 (Broken Siege, 36). Advanced scrapper in the technology age (maps 50-80) with Tesla tiles.
- Maps 40-50: post-boss, poignant, surreal, ancient (Elden Ring feel): dragon lightning, a tower to a dragon god, ruins of Atlantis.
- Map 50+: map trios; each map's fields build on the previous map's; bosses get the stronger grade.

MAPS 0-40 (skills | special/lord skills | tile skills | fields; * = field only on this map)
0 Bramblewood Outskirts – forest edge, starter; civilized | Swarm, Foraging | – | Mist*, Spring Rain, Timber Fair
1 Thistlewood – thistle heath | Thorns, Inspire, Diurnal | – | Twilight*, Midsummer, Spring Rain
2 Clovermead – clover meadow, first storm | Guardian, Swift, Nursing | – | Cloudy*, Thunderstorm, Spring Rain
3 Pebble Beach | Tide, Armor, Crab Claw | – | Tide-spout*, Tide, Midsummer, Thick Fog
4 Lilypad Reach | Delivery, Water Bolt, Wet (status) | – | Still Water*, Spring Rain, Thick Fog, Thunderstorm
5 Gannet Cliffs | Arrow, Flying, Dogfighter | – | Landslide*, Windy, Thick Fog
6 Gatorback Swamp | Venomous, Ambush, Constrict, Cure | – | Gator Channels* (NEW: 2 slots a side Deep Water), Cypress Knees (Roots), Thick Fog, Tide
7 Sable Swampmire | Parasite, Bleed, Nocturnal | Venom Master | Swamp Fever*, Eyes in the Water (Fright), Tangled Roots (Roots), Thick Fog
8 The Morel Hollow | Poison Powder, Sleep Powder, Bloom | – | tile: Spore Burst | Spore Cloud*, Funky Spores*, Long Night, Spring Rain
9 Caves & Alcoves (moved from 30s) | Illuminate, Leech, Echolocation | Amplifier | Stalactites* (NEW, replaces Cave-in: a slot takes 2 and becomes Rubble), Darkness, Sulphur Fumes, Echoes (Fright)
10 Briar Garden (rename of The Briar Glade) | Plunder, Paralysis Powder, Stealth | – | Grasping Briars*, Straight Row*, Slant Path*, Undergrowth (Cover)
11 Windfall Orchard (NEW, replaces Tranquil Glade: autumn orchard, fermenting fruit, wasps, hedgehogs; civilized) | Twin Strike, Pounce, Offspring | Herbalist, Hive Mind | Windfall*, Harvest Moon*, Wasp Nest* (all NEW)
12 Redwood Giants (rename of Redwood Deeps) | Taunt, Shield, Keen Sense | Shield Call | Timberfall* (NEW: a redwood falls on a column for 4, leaves Rubble), Fern Thicket (Cover), Thick Fog, Spring Rain, Timber Fair
13 Mangrove Shallows – otter village on stilts; civilized | Electric Bolt, Pierce, Cleave (passive) + Sweep (action) | Kinship, Chain Lightning | Mud Flats* (NEW: at Ebb, 2 slots turn to Mud), Tide, Mangrove Roots (Roots), Thick Fog
14 The Sea Grotto | Wave, Ink, Stun; Pearl rides along | Pearl Bed | Slippery*, Tide, Darkness
15 Coral Current – shallow reef | Evasive, Poison Arrow, Spawn | Broodmother | Underwater Currents* (Awash), Tide, Thunderstorm
16 The Long Grass | Mighty, Sleep Dart, Fork, Recoil | – | Tall Grass*, Midsummer, Windy
17 Savanna Reaches | Bulldoze, Carnage, Stampede | – | tile: Mudslinger | Wildfire Front*, Scorching, Thunderstorm, Windy
18 The Canopy | Intimidate, Tangle, Pickpocket | Bola, Coffee | High Branches* (NEW: 2 slots a side High Ground), Undergrowth (Cover), Lianas (Roots), Spring Rain
19 The Singing Dunes – lizard tribe | Fire Bolt, Desperado, Exploit, Dry (status) | Encore, Kin Rally | tile: Trap (Trap I) | Grit-storm*, Sandstorm, Quicksand, Scorching
20 The Pale Desert – salt flat finale; sunny but frigid, leads into the cold | Rage, Fire Arrow, Poison Bolt | – | Mirage*, Desert Chill* (NEW: Frigid by night), Scorching II, Quicksand
21 Pinewood Taiga – snowy pine forest, cold intro | Forestry, Pack, Ice Arrow | Pack Leader | tile: Snare | Consternation*, Frigid, Long Night, Wolf Howl (Fright)
22 Frostbitten Shore – icy coast, seals, sea ice | Ice Bolt, Hibernate | Frostbite | tile: Frost Slick | Ice Floes* (NEW), Frigid, Hail, Tide
23 The Tide Pools | Regenerate, Weaken | Coconut, Supreme Tide | tile: Slime Trail | Rock Pools* (NEW: at Ebb, 2 slots become Deep Water pools; Tide units +1/+1 there), Tide, Midsummer
24 The Scout Camp – WAR 1: rival scouts | Twin Shot, Serrated Arrow, Smoke Bomb (rework: lays Smoke), Bounty | Fletcher, Esprit, Spotter | Fog of War*, Ambush Lines* (NEW, CPU side: 2 hidden Trap I on your side), Thick Fog
25 Storm Reef | Electric Blast, Momentum, Devour | Trident, Tsunami | tiles: Flood, Urchin Mine | Lightning on Water* (NEW: lightning double vs Wet / Deep Water), Thunderstorm II, Awash II
26 Copper Quarry – ore dig, unstable tunnels | Mining, Quarrying, Prospecting, Barter | Heavy Metal | tile: Undermine | Leylines*, Unstable Shafts* (NEW), Midsummer
27 The Border Skirmish – WAR 2 | Hasten, Puncture, Embolden, Bludgeon | Hemorrhage, War Banner | tile: Caltrops | First Blood*, Reinforcements* (NEW, CPU side: a 1/1 every 3 rounds), Windy
28 Painted Canyon – wind-carved striped rock (Antelope Canyon / The Wave) | Mountain Climber, Enfeeble, Masonry (cliff dwellings) | Boomerang | Flash Flood* (NEW: every 4 rounds a River runs along the bottom row), Gale, Scorching
29 Death Valley | Fire Dart, Serrated Dart, Injured, Wither | Deadly Poison | tile: Firebrand | Sunbaked Stones* (NEW: by day 2 slots are Hot Coal), Scorching II, Sandstorm II
30 The Tar Pits – fossils start | Fossil, Scavenger, Corrode | Lingering | tile: Tar Spit | Tar Seep* (NEW), Sulphur Fumes, Midsummer
31 Bone Canyon | Fossil, Excavate, Harbinger, Carrion | – | tile: Putrid | Fossil Beds* (NEW: a dying unit may return to hand as a Fossil), Gale, Midsummer
32 The Watchtowers – WAR 3: antagonists' plans show | Bulwark, Fortify, Sharpen, Counterattack | Temper, Weapon Master | tile: Trap II | Entrenched*, Fortified Bramble* (both NEW, CPU side), Windy
33 Kelp Forest | Mimic, Water Blast | Octolash | Urchin Barrens* (NEW), Awash II, Darkness
34 The Jungle | Poison Dart, Web, Gorge | Banana, Bananarang, Durian | tile: Web Weaver | Humid* (NEW: all units Wet from round 2), Tangled Roots II, Spring Rain II, Thunderstorm II
35 The Cenote – sinkhole pool under the jungle; evolution starts | Tiny, Hatchling, Baby, Evolution (placeholders), Blind (status) | Hydra | tile: Powder Patch | Sinkhole Pool*, Light Shafts* (both NEW), Darkness II
36 The Broken Siege – siege wasteland (Dead Marshes feel); scrap starts | Salvager, Dynamite, Poison Blast, Acid | Miasma | tiles: Venom Pool, Trap III | Haunted*, Bog* (NEW: 2 slots are Poison Pools), Thick Fog II
37 The Frozen Fjord | Ice Dart, Embrittle, Fragile (status) | Absolute Zero | – | Freezing*, Frigid II, Hail II
38 The Frozen Crown – deadly ice peak | Ice Blast, Endurance | Avalanche, Shatter | tile: Permafrost | Icefall*, Quiet Contemplation*, Frigid II, Gale
39 Ashen Slopes – ash climb up the volcano | Pulverise, Petrify, Harden, Immolation | Chilli, Wall of Fire | – | Ashy*, Lava Spout* (now leaves Hot Coal), Sulphur Fumes II
40 The Sundered Peak – volcano summit, world-battle finale | Huge, Fire Blast, Refinement; Regenerable placeholder | Loyal, Natural Leader, Earthquake | – | Volcano*, Ash Rain*, Tremors (Fright II), Scorching III
   Submap: Heart of the Volcano – fight the first non-natural creature.
Open Blue: moved to after map 40.
Cut from 21-40: Glacier Pass, Geyser Basin, Impact Crater. Wreck Field became The Broken Siege.

SKILL NOTES
- Special/lord skills = skills that improve existing skills, or are very specific. Maps 0-6 have none on purpose.
- Kept for 40+ (siege/castle arc): King, Liege, King Slayer, Dictator.
- Statuses can be permanent passives (the pip can't be removed): Dry, Fragile, Mighty, Wet, Blind, etc.
- Sweep N is the action; Cleave is the passive that replaces the normal attack. (The game's Cleave today adds 1 damage beside the target, so it needs a rework.)
- Counterattack (new design): doesn't attack; returns attacks (adjacent only, without a ranged attack). With a ranged attack, it uses that for return fire; with several, top-down priority. (The game's Counterattack still attacks on its own today, so it needs a rework.)
- Kinship = always-on aura for a chosen type; Esprit = grows itself when a Kin enters; Kin Rally = buffs the Kin that enters.
- Vulnerable/Fragile: linear like Exploit, but not used up.
- Echolocation: the 12-12 work log folded it into Keen Sense, but the tabling sheet keeps it at map 9. Decide which.
- Open: should Sharpen be special like Temper?
- Unplaced game skills: Reach, Sturdy (could be a status passive), Crack, Expose, Daunt, Prepare, Thanatosis.
- New skills to build: Firebrand, Mudslinger, Frost Slick, Permafrost, Wall of Fire (special), Flood, Urchin Mine (poison thorns to enemies in that column), Venom Pool, Spore Burst, Powder Patch, Caltrops, Slime Trail, Web Weaver, Undermine, Putrid, Tar Spit, Snare, Trap II, Trap III, Smoke Bomb rework, Bludgeon/Excavate/Immolation already exist.
- Maps 40-50 skill idea: Treacherous Ground (your side's ground; enemies attacking down that column are at a disadvantage).

TILES (a tile sits on one slot and affects whoever stands there)
Elemental: Deep Water (non-Tide units take water damage), Hot Coal (N fire damage), Ice Slick (attacks from/at miss 50%), Permafrost (freeze counters over time), Mud (+1 Wait on arrival, loses Quick/Swift, no Pounce from it). Electric parked for the tech age.
Status: Poison Pool, Paralysis Powder, Confusion Spores, Spikes (Bleed), Acid Slime (Corroded), Web, Unstable Ground (Fragile), Putrid Remains (Stench), Tar (Sticky; burns double), Smoke (can't be targeted by shots; its own attacks miss 1 in 2).
Physical: Trap I/II/III (5/8/11 to the next card that enters), Snare (Pinned).
Control: Rubble (blocks the slot), Quicksand, High Ground (shots +1, ignore fog), Camouflage (Stealth until it attacks), Cage (can't act or be hit; enemy ignores it and hits the bramble; skills still work), Stage (Encore), River/Minecart (moves right to left; River makes Wet), Cramped (Recoil 1).
Event tiles (weird event maps): Thorn Bloom (+5 Thorns), Chaos (skills swapped for random ones on play).
Interactions: fire on Tar/Web -> Hot Coal (Tar double); fire on ice -> melts; Deep Water puts out fire; wind clears Smoke and Powder.
Only Trap, status and elemental tiles can be made by skills. Most skills make 1 tile; specials can make a row of 1-3.

FIELDS
- Grades: the base level has no numeral (Spring Rain); stronger versions are II, III, IV and up, with no limit.
- Field types: (A) tile fields that make or change tiles; (B) whole-map fields; (C) fields that favour the CPU side in skirmishes; (D) economy/rules fields.
- Every map has at least one field of its own (* above); fields shared across maps use grades.
- Shared families: Spring Rain, Thunderstorm, Thick Fog, Wind (Windy / Gale II / Heavy Wind III), Tide, Scorching, Frigid, Hail, Darkness, Sulphur Fumes, Sandstorm, Awash, Roots (Cypress Knees, Tangled Roots, Mangrove Roots, Lianas), Fright (Eyes in the Water, Echoes, Wolf Howl, Tremors), Cover (Undergrowth, Fern Thicket), Midsummer, Long Night, Quicksand, Timber Fair.
- Removed from 0-40: Cave-in, Sea Surge, River Rapids, Prairie Grass, Swamp Fever 25%, Owl Calls, Glowing Fungi, Jungle Dusk, Strangler Fig, Waterfall Spray, Flooded Forest, Geyser. Kept for later: Crushing Depths, High Tide, Ocean Swell (Open Blue / Atlantis), Tunnel Wind, Crosswind (CPU fields / Wind III).
- More field ideas: Ember Rain, Rising Water, Glacier Creep, The River, Dry Season, Damp, Home Turf, Bandit Toll, Rich Vein, Market Day, Bounty Board, Stage Night, Fertile Soil.

PARKED
- Tesla tiles (tech age, maps 50-80): power works when both tiles are on (a creature on the activator, or an electrified creature on the power tile).
- Religious tiles, good vs evil (Sacred and Cursed ground exist).
- Themed floor tiles: glass, laser-focusing tiles, tesla coils, swinging axes, runes that buff different things, a sacrificial pit.
```
