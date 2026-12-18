# FIELDKINDS1: two new kinds of field effect (2026-12-18)

Owner 12-18, after EVAL2 measured that the hazards barely move a fight: "nono, not barely. Just create asymetric symetric effects AND complete asymetric effects like opposing field gets +1 def or somthing. asym sym are like "beavers get 1 lumber on spawn" or etc."

- **Asymmetric-symmetric**: one rule for both players that touches only some cards by what they are (family, biome, keyword, element). It rewards the deck that fits.
- **Complete asymmetric**: one side only: the map's side ("home", the CPU) or the player's ("away").

Status: built as data in the engine, tested, **on no map or fight**. The wording below stays here until a placement package adds the TX keys (12 packs), the Environment card rows, the log line and the look. Decision FIELDKINDS1-1.

**2026-12-18 (FIELDKINDS2): placed.** Placement A (FIELDKINDS2-1) is in `canonical/map-fields.json`; the words are TX `ui.fk-<id>-name` / `ui.fk-<id>` (the drafts below changed in places; the texts file wins), the Environment rows, log lines and look are in `arena_app.js` (FIELDKINDS2 block). Section 2 below is the spec the engine's one-line comment points to; it is updated to the trimmed engine.

## 1. What exists today, by kind

| Kind | Today's effects | EVAL2 reading |
|---|---|---|
| Symmetric hazard / weather (everyone, both sides) | Scorching, Frigid, Freezing, Desert Chill, Hail, Icefall, Thunderstorm, Sulphur Fumes, Ash Rain, Ashy, Lava Spout / Volcano / Wildfire, Swamp Fever, Spore Cloud, Funky Spores, Crushing Depths, Quicksand, Slippery, Tangled Roots / Grasping Briars, Haunted (Echoes, Wolf Howl ...), Mirage, Consternation, Landslide, Stalactites, Timberfall, Mist / Fog / Darkness / Pitch Black, Windy / Gale / Tunnel Wind, the tiles (Gator Channels, High Branches, Mud Flats), Fog of War, Quiet Contemplation, First Blood, the paths | every hazard bites under 8 points; counterplay only in the dark and Sulphur Fumes |
| Symmetric boon (everyone, both sides) | Spring Rain (heal 2), Timber Fair (Lumber every 3 rounds), Leylines | not measured apart |
| **Already asymmetric-symmetric, as an exemption** | Scorching (heat-resistant and Dry units spared), Frigid / Freezing / Icefall (cold-resistant spared), Swamp Fever / Spores (poison-proof spared), Landslide / Icefall / Stalactites / Timberfall (Flyers and Mountain Climbers spared), Sandstorm (Dry attackers spared), Crushing Depths (Swimmers take half), the Tide fields (Tide units ride, gain Armor at Ebb), Darkness (sight skills) | this is the "defanged if you play to it" the owner named (lava with fire-proof units, poison with poison-proof ones): the fitting deck only avoids a small loss. The new kind gives the fitting deck something instead |
| **Already complete asymmetric** | the 12 selfish boons (CPU only, on while half its dealt deck shares a theme; challenge skirmishes), the 11 boss gimmicks (boss side), Frigid's `frostbite` / `frostResist` (side B), `bossSurge` (CPU leader), Wildpath perks and castle passives (player) | selfish boons mostly bite under 8 (Blind Fury 17.5, Venom Glands 11.3, Ember-born 11, Rising Tide 9.1) |

## 2. The engine (data-driven)

A fight lists them in `rules.fieldKinds`: a catalogue id (`'beaverLumber'`), `{id, ...keys}` (that entry with keys changed, e.g. `{id:'homeArmor', armor:2}`), or a whole entry. `bramblewood-engine.js` `FIELD_KINDS` holds the catalogue; `fieldKindEntries`, `fieldKindMatch` are exported.

API in one line: `{side:'both'|'home'|'away', match:{family, biome, keyword, structure, not}, on:'spawn'|'round'|'hit'|'aura', when?, ...}`. (FIELDKINDS2 trimmed what no entry used: `element` / `resist` matches, Stone, `vs` / `of`, `count` / `odds` / `once`, `fog`, every status but Wet: Stun missed `_stunnedJustSet` and Freeze stacked its single counter. The placed kinds play event for event as before the trim.)

| Hook | When | What it can do |
|---|---|---|
| `spawn` | a unit takes the field, played or spawned (`from:'played'`: played only) | `lumber` N, `atk` / `hp` +N, `wait` +N, `grant {skill: N}` (adds to its own), `status {wet}` |
| `round` | each round start from round 2 (not while Field Breaker holds the field) | `dmg` N of `dmgType` (field damage, Resist counts), `heal` N, `atk` / `hp` +N, `status`, `lumber` to the side; `every` K |
| `hit` | a unit's swing, shot or skill damage lands on a unit (not the bramble, not a tick; an area skill gains it on each unit it hits, as measured) | `dmg` +N / -N before Resist and Armor; `as:'attacker'` or `'target'` |
| `aura` | while it stands on the field | `atk` / `hp` (situational, like Nocturnal), `armor`, `speed` |

`when`: Bloom's conditions (tide, ebb, night, day, twilight, wind, wet, dark, heat, frost, rain, sunny, fullmoon) plus `storm` (`fieldKindCanHold(entry, rules, defs)` says whether one can hold in a fight: the Environment card shows a `when` kind only then); `'!wind'` turns one round. `home` is side B (the CPU); `rules.fieldKindsHome: 'A'` flips it. Relicts, cages and the bramble are never touched. Events: `fieldTick {field:'fieldKind', fk, hook, ...}`, and `lumber` events tagged `fieldKind`; an aura's Attack / Health shows through the existing `phaseGrow` / `phaseFade`. With no entry listed, nothing runs and no random number is drawn (the test plays whole fights event for event alike).

Not built: the CPU does not value fitting cards more (placement A was measured without it). Built by FIELDKINDS2: the Environment rows, log lines and look; `fieldKinds` in `canonical/map-fields.json` `keys` (tools/field3_apply.py folds the placement in).

## 3. The catalogue

Power: win-rate points for the player's deck in a fight near 50%, by the 4-round rule (+1 Attack held about 4 rounds on half a deck's units is about 5 points). "Fits" = about half the deck matches. For a both-sides entry the map's CPU usually fits (its decks come from the map's list), so a deck that does not fit loses about what the CPU gains. **Estimates; each is measured when placed.**

### 3a. Asymmetric-symmetric (both sides): 17

| Id | Wording (English, draft) | Engine | Biomes / maps | Fits / does not fit |
|---|---|---|---|---|
| beaverLumber | Beavers get 1 Lumber on spawn. (owner) | spawn, played, family Beaver, lumber 1 | river, woodland: 0, 11, 12, 32 | +4 / 0 |
| stormFlyers | Flyers take 1 lightning each round in the storm. | round, when storm, keyword flying, dmg 1 shock | storm fights: 2, 17, 24, 25 | -5 / 0 |
| tideSwimmers | Aquatic units gain +1 Speed in the tide. | aura, when tide, family Aquatic, speed 1 | sea, shore: 3, 14, 15, 23, 33 | +2 / 0 |
| emberKin | Volcanic units gain +1 Attack. | aura, biome Volcanic, atk 1 | volcano, ash: 36, 39, 40 | +5 / 0 |
| thickFur | Tundra units arrive with +2 Health. | spawn, biome Tundra / Taiga / Frost, hp 2 | frost: 21, 22, 37, 38 | +3 / 0 |
| desertHardy | Desert units heal 1 each round in the heat. | round, when heat, biome Desert, heal 1 | desert: 19, 20, 28, 29 | +4 / 0 |
| caveArmor | Cave units gain +1 Armor. | aura, biome Cave, armor 1 | caves, quarry: 9, 26 | +6 / 0 |
| tunnelers | Burrowers arrive with +1/+1. | spawn, family Rodent / Hedgehog / Rabbit / Mole / Worm / Badger, atk 1 hp 1 | burrows: 10, 26, 31 | +4 / 0 |
| frogChorus | Amphibians heal 1 each round in the rain. | round, when rain, family Amphibian, heal 1 | pond, swamp, jungle: 4, 8, 18, 34 | +3 / 0 |
| crabShell | Crabs gain +1 Armor at low tide. | aura, when ebb, family Crab, armor 1 | shore: 3, 13, 23 | +2 / 0 |
| seabirdGust | Seabirds gain +1 Attack in the wind. | aura, when wind, family Seabird, atk 1 | cliffs: 5 (spare: 22, 25) | +2 / 0 |
| wolfMoon | Wolves gain +1 Attack at night. | aura, when night, family Wolf, atk 1 | taiga: 21 | +3 / 0 |
| tarStuck | The tar holds walkers: non-Flyers arrive with +1 Wait. | spawn, not keyword flying, wait 1 | tar: 30 | -1 / -6 |
| rustRain | Armored units take 1 more damage in the rain. | hit, as target, when rain, keyword armor, dmg 1 | rain fights: 27 | -4 / 0 |
| kelpCover | Fish and squid take 1 less damage in the tide. | hit, as target, when tide, family Fish / Cephalopod, dmg -1 | kelp, reef: 6, 14, 33 | +5 / 0 |
| nightFangs | Snakes and spiders hit 1 harder at night. | hit, when night, family Snake / Spider, dmg 1 | swamp, jungle: 7, 35 | +4 / 0 |
| meadowDash | Rabbits arrive Quick. | spawn, family Rabbit, grant quick | meadow, grass: 1, 16 | +2 / 0 |

### 3b. Complete asymmetric (one side): 12

- **CPU fights only** (review 12-18): one-sided kinds go on conquest fights and raids (side B is the CPU or the boss), never in `ARENA_RULESETS`: there side B is another player's ghost deck, so "home" would favour a player.

| Id | Wording (English, draft) | Engine | Biomes / maps | Player's deck |
|---|---|---|---|---|
| homeArmor | Enemy units gain +1 Armor. (owner: "opposing field gets +1 def") | aura, home, every unit, armor 1 | fortified, reef: 25, 36 | -12 |
| awayWet | Your units arrive Wet. | spawn, away, status wet 1 | storm, sea: 25 | -2 (-4 with lightning) |
| homeGuardians | Enemy Guardians gain +1 Armor. | aura, home, keyword guardian, armor 1 | forts: 32 | -4 |
| homeHardy | Enemy units arrive with +1 Health. | spawn, home, hp 1 | any: 27 | -5 |
| homeNightRaid | Enemy units hit 1 harder at night. | hit, home, when night, dmg 1 | night fights: 32 | -7 |
| homeTithe | The enemy gets 1 Lumber every 3 rounds. | round, home, every 3, lumber 1 | camps, sieges: 36 | -4 |
| awayChill | Your units arrive with +1 Wait. | spawn, away, wait 1 | frost (spare: 37, 38) | -8 |
| homeMend | Enemy units heal 1 each round. | round, home, heal 1 | spare (raids, side maps) | -7 |
| homeWalls | Enemy Structures arrive with +4 Health. | spawn, home, structure, hp 4 | spare (sieges with Structures) | -3 |
| homeRaptors | Enemy Flyers gain +1 Attack. | aura, home, keyword flying, atk 1 | tar, cliffs: 30 | -5 |
| awayUndertow | Your units take 1 more damage in the tide. | hit, away, as target, when tide, dmg 1 | spare (sea fights) | -9 |
| homeReef | Enemy sea creatures gain +1 Attack in the tide. | aura, home, when tide, family Aquatic, atk 1 | spare (tide fights) | -7 |

## 4. Proposed first placement (Maps 0-40, 1-2 a map; for review)

Rule of thumb from EVAL2 (Fave = player-like decks, Map ref = the road's reference): where the Map reference finds a map trivial **and** Fave decks are at or above their line, a home buff (complete asymmetric); where Fave decks are far below (26, 38), only a both-sides effect, so a player who builds for the map gets the help the CPU gets. Everywhere else one both-sides effect, biome-true, on the map's fights whose fields make its `when` hold.

**Headline: the trivial maps get the two-kind treatment first: 25 Storm Reef homeArmor + awayWet, 30 Tar Pits tarStuck + homeRaptors, 32 The Watchtowers homeGuardians + homeNightRaid, 36 The Broken Siege homeArmor + homeTithe; 26 Copper Quarry caveArmor + tunnelers (both sides, its Fave decks are already 24 under).**

| Map | Fave gap / Map ref gap | Proposed |
|---|---|---|
| 0 Bramblewood Outskirts | +30 / -4 | beaverLumber |
| 1 Thistlewood | +6 / +4 | meadowDash |
| 2 Clovermead | +14 / +9 | stormFlyers |
| 3 Pebble Beach | -13 / +3 | crabShell |
| 4 Lilypad Reach | +6 / -3 | frogChorus |
| 5 Gannet Cliffs | +4 / 0 | seabirdGust |
| 6 Gatorback Swamp | -10 / +7 | kelpCover |
| 7 Sable Swampmire | +2 / 0 | nightFangs |
| 8 The Morel Hollow | +6 / -1 | frogChorus |
| 9 Caves & Alcoves | -6 / +1 | caveArmor |
| 10 Briar Garden | +10 / 0 | tunnelers |
| 11 Windfall Orchard | +3 / +2 | beaverLumber |
| 12 Redwood Giants | 0 / +1 | beaverLumber |
| 13 Mangrove Shallows | +8 / 0 | crabShell |
| 14 The Sea Grotto | -8 / 0 | kelpCover |
| 15 Coral Current | +12 / +1 | tideSwimmers |
| 16 The Long Grass | -6 / +3 | meadowDash |
| 17 Savanna Reaches | -9 / -4 | stormFlyers |
| 18 The Canopy | -11 / -1 | frogChorus |
| 19 The Singing Dunes | -11 / -1 | desertHardy |
| 20 The Pale Desert | -19 / +1 | desertHardy |
| 21 The Pinewood Taiga | -18 / -6 | wolfMoon, thickFur |
| 22 Frostbitten Shore | -23 / +1 | thickFur |
| 23 The Tide Pools | -27 / -1 | crabShell |
| 24 The Scout Camp | -21 / +5 | stormFlyers |
| **25 Storm Reef** | +23 / +25 | **homeArmor, awayWet** |
| **26 Copper Quarry** | -24 / +20 | **caveArmor, tunnelers** |
| 27 The Border Skirmish | -10 / +15 | rustRain, homeHardy |
| 28 Painted Canyon | -28 / +16 | desertHardy |
| 29 Death Valley | -21 / -6 | desertHardy |
| **30 The Tar Pits** | -12 / +29 | **tarStuck, homeRaptors** |
| 31 Bone Canyon | -10 / +5 | tunnelers |
| **32 The Watchtowers** | +8 / +27 | **homeGuardians, homeNightRaid** |
| 33 Kelp Forest | -29 / -1 | kelpCover |
| 34 The Jungle | -27 / +3 | frogChorus |
| 35 The Cenote | -26 / +16 | nightFangs |
| **36 The Broken Siege** | +1 / +28 | **homeArmor, homeTithe** |
| 37 The Frozen Fjord | -23 / +15 | thickFur |
| 38 The Frozen Crown | -24 / +25 | thickFur |
| 39 Ashen Slopes | -26 / +30 | emberKin |
| 40 The Sundered Peak | -18 / +28 | emberKin |

Why these: the five trivial maps' CPU decks (road decks, `arena_app.js`) are 100% Aquatic with Tide on 87% (25), 54% Cave with Mole / Badger (26), 55% Bird with Flying on 35% (30), 27% Guardian with Beavers and Turtles (32), Rodents with Siege on 20% (36). Spares (awayChill, homeMend, homeWalls, awayUndertow, homeReef, seabirdGust on 22 / 25) are for side maps, raids and the next pass.

Next (a later package, after the owner's review): TX keys in 12 packs, Environment rows, log and look for `field:'fieldKind'`, the CPU valuing fitting cards, `fieldKinds` in `canonical/map-fields.json`, then a road measure on both lenses (Map reference and Fave) before and after.
