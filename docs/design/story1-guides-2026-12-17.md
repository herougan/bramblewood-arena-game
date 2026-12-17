# STORY1-GUIDES: the Wandering Traveller and the Wandering Mage talk along the road (script, 2026-12-17)

Docs only. No code, texts or language packs yet: STORY1-STAGE builds the talking screen, STORY1-LINES wires these lines in and adds TX keys and the 12 packs. Decision BIGITEMS1-8 d: no named plot yet, bosses stay generic. A hint of mystery is fine; no line promises a plot.

Revised the same day: every line rewritten in its guide's voice, and every rule checked again against the game (the Fact check list at the end).

## The guides
**The Wandering Traveller** (card `wandering-traveller`, icon 🧳). Road-folk: no banner, no faction, a walking stick and a full pack.
- Walks Maps 0-20. Warm, practical, a born haggler. Short sentences; now and then a price or a trade slips into the picture ("Cures sell well here", "no refunds on Shield").
- Shows up "exactly when a new adventure needs a guide" (the card's flavour), so every tip is given away free, and the Traveller says so.
- Maps 0-5: one line each at most. The local speakers (design BIGITEMS1 section 1.7, 18 lines) already teach each premiere skill, so the Traveller adds a field, a weather or a second skill. On Map 0 that line plays before the ender, so the first arrival belongs to the locals' Swarm and Foraging.

**The Wandering Mage** (card `wandering-mage`, icon none yet). A cat in a starry hat, with a little fire spirit reading over its shoulder. "It walks the farthest roads, as the Traveller once did."
- Takes the far roads: Maps 21-40, the side map off Map 40, and the 43-56 band (the "50+" maps). Curious, starry, a touch theatrical: questions, exclamations, the odd star.
- The fire spirit chips in with a 2-4 word aside, written `[fire spirit: ...]` at the end of a line: 11 of the Mage's 57 lines, about 1 in 5. It never does the teaching.

**Voice rules**
- Each line is the guide talking about this place: its creatures, its ground, its weather. The rule rides inside that, and few lines open with the skill's name.
- Lines are 22-93 characters, aside included; plain words, no emoji, no pronouns for either guide.
- Teach before test (BIGITEMS1 1.5): an arrival line teaches a premiere skill that the map's cards carry, or a field that the map's fights really have, by its on-screen name. A before-ender line forecasts only what the ender's panel shows: its field rows, its weather, or its leader card. Never the CPU's deck.
- Fair surprise: no line reveals hidden things (Invisible units, fog contents, the CPU's deck or hand, a boss gimmick still shown as "?") and none bluffs. Where the engine and the text disagree on a number, the line gives no number.
- Haggling stays with the Traveller; the Mage's voice is wonder.

**Moments** (triggers the game already has)
- arrival: first visit to a map;
- before ender: before the map's last fight (its `ender` node);
- after ender clear: the first clear of the ender.
- Maps 6-40 get an arrival line plus one before the ender. Maps 0-5 get one line: Map 0's before the ender, Maps 1-5 on arrival. Side maps get one arrival line, only where they teach. The 43-56 band is keyed to map types and biomes, not one line per map.
- Map numbers follow `mapNumberOf` (`canonical/map-skills.json` for the main maps). Fields come from `canonical/map-fields.json` as `fightRules` applies them. Boss names come from the map's `ender` node and its leader card.

**The check column.** Each line was read on 2026-12-17 against what the built page shows: the card skill lines (`describeEffects`, admin view, so no skill is masked) and each fight's field rows (`fieldConditionRows(fightRules(...))`), with `bramblewood-engine.js` where the text was in doubt. A `ui.*`, `toast.*`, `tutorial.*` or `coach.*` key is in `bramblewood-texts.js`. `SKILL_TEXT.x` is the card line in `arena_app.js` (3362 onward, as patched at load); `FIELD_TEXT.x` and the texts marked "row" are in `arena_app.js` (`fieldConditionRows`, `skirmishFieldChips`). "flavour" means no rule is claimed. No line was played in a match.


## Maps 0-20 (the Traveller): 36 lines

| Map | Moment | Speaker | Line | Teaches | Check |
|---|---|---|---|---|---|
| 0 Bramblewood Outskirts | before ender | Traveller | Shrike's Vanguard fights in Spring Rain. Every unit heals 2 a round. Small cuts mend free. | Spring Rain (weather) | FIELD_TEXT.rain |
| 1 Thistlewood | arrival | Traveller | Thistlewood keeps odd hours. Day, night, day, night, then Twilight, and everyone's awake. | Twilight | toast.twilight-day-and-night-creatures-are; Twilight row |
| 2 Clovermead | arrival | Traveller | Lovely clover, terrible sky. From round 2, lightning strikes one unit on each side. | Thunderstorm | ui.fx-thunderstorm |
| 3 Pebble Beach | arrival | Traveller | Every crab here wears its savings. Armor trims swings, arrows and spits. Magic walks past. | Armor | ui.e10-armor |
| 4 Lilypad Reach | arrival | Traveller | Beavers spit Water Bolts here. Wet things take 1 more from lightning, and storms do come. | Water Bolt, Wet | ui.sk-water-bolt, ui.sk-wet, ui.fxx-thunderstorm |
| 5 Gannet Cliffs | arrival | Traveller | Wings everywhere, so skuas and hawks learnt a trade. Dogfighter hits Flyers harder. | Dogfighter | ui.sk-dogfighter |
| 6 Gatorback Swamp | arrival | Traveller | Swamp prices: Venomous adds Poison with every melee hit. A Cure unit pays for itself. | Venomous, Cure | ui.eng33-venomous, ui.sk-cure |
| 6 Gatorback Swamp | before ender | Traveller | Mind your feet at Old Snapjaw's. From round 2, Cypress Knees Web one unit a side. | Cypress Knees (Tangled Roots) | ui.b3-cypress-knees, ui.fx-tangled-roots |
| 7 Sable Swampmire | arrival | Traveller | Swampmire air sells Cures. From round 2, Swamp Fever may give each unit 1 Poison a round. | Swamp Fever | ui.fx-swamp-fever |
| 7 Sable Swampmire | before ender | Traveller | Eyes in the Water at the King's. From round 2, two a side are Frightened and skip attacking. | Eyes in the Water (Haunted) | ui.b3-eyes-in-water, ui.fx-haunted, ui.f3-count |
| 8 The Morel Hollow | arrival | Traveller | Mushroom folk sell powders, not punches: Poison or Sleep, after the arrows, never damage. | Poison Powder, Sleeping Powder | ui.sk-poison-powder, ui.sk-sleep-powder |
| 8 The Morel Hollow | before ender | Traveller | Every 2 rounds the Monarch's Funky Spores leave two a side Asleep, Confused or Poisoned. | Funky Spores | ui.f3-funky, ui.f3-funky-codex |
| 9 Caves & Alcoves | arrival | Traveller | No candles sold down here. Dark-blind units miss 1 in 4, till Illuminate lights your side. | Darkness, Illuminate | ui.field-dark, ui.e11-fxx-dark, SKILL_TEXT.illuminate |
| 9 Caves & Alcoves | before ender | Traveller | Pitch Black at the Warden's. Dark-blind units miss 1 in 2. The dark never fools Echolocation. | Pitch Black, Echolocation | ui.field-pitch, ui.sk-echolocation |
| 10 Briar Garden | arrival | Traveller | Grabby hedges, this garden. From round 2, briars Tangle a unit a side. Half its moves fail. | Grasping Briars | ui.e10-fx-briars, ui.e10-fxx-briars |
| 10 Briar Garden | before ender | Traveller | Mind the Queen's Slant Path. A hit on a unit standing there deals 2 more. Don't park on it. | Slant Path | ui.fx-bishop-path |
| 11 Windfall Orchard | arrival | Traveller | Orchard hares don't queue. Pounce hits the foe facing it the moment it lands. | Pounce | ui.sk-pounce |
| 11 Windfall Orchard | before ender | Traveller | Payday at the Doe Mother's: 1 Lumber a side every 3 rounds. Offspring buys half-size copies. | Lumber every 3 rounds, Offspring | skirmishFieldChips lumberEvery, ui.eng28-offspring |
| 12 Redwood Giants | arrival | Traveller | Shield bugs know: Shield soaks damage before Health, and once spent, there's no refund. | Shield | SKILL_TEXT.shield |
| 12 Redwood Giants | before ender | Traveller | The Stag-Lord's elk Taunts. Yours facing it, or one column over, must hit it. | Taunt | SKILL_TEXT.taunt |
| 13 Mangrove Shallows | arrival | Traveller | Shells are a poor buy in the Mangroves. Pierce's melee hits ignore Armor, some or all of it. | Pierce | SKILL_TEXT.pierce |
| 13 Mangrove Shallows | before ender | Traveller | Each Ebb at the Tide Witch's, two slots a side go to Mud. Wait +1, no Swift, no Pounce. | Mud Flats | ui.tf20-mudflats |
| 14 The Sea Grotto | arrival | Traveller | Bad footing in the Grotto. On Slippery stone, attacks can slip and on-hit tricks can fail. | Slippery | ui.fx-slippery |
| 14 The Sea Grotto | before ender | Traveller | The drowned matriarch Inks when first hit: Smoke for it and its neighbours. Sly old thing. | Ink | ui.sk-ink |
| 15 Coral Current | arrival | Traveller | Reef fish are hard to pin down. Evasive dodges half of all single-target attacks and skills. | Evasive | SKILL_TEXT.evasive |
| 15 Coral Current | before ender | Traveller | Double currents at the Octopus's. Two units a side swept 1 to 3 columns. Crashes hurt both. | Underwater Currents | ui.fx-awash, ui.f3-count |
| 16 The Long Grass | arrival | Traveller | Warhorses graze here, and they're Mighty: every hit deals double. Price that in. | Mighty | SKILL_TEXT.mighty |
| 16 The Long Grass | before ender | Traveller | The Horse-Lord's destrier Pounces for 4 as it lands. This Tall Grass doubles any Pounce. | Pounce, Tall Grass | ui.sk-pounce, ui.tf20-tall-grass |
| 17 Savanna Reaches | arrival | Traveller | Elephants don't haggle. Bulldoze ploughs to the centre, full hit to every enemy in the way. | Bulldoze | ui.sk-bulldoze |
| 17 Savanna Reaches | before ender | Traveller | The Warlord's plain is Scorching and stormy. From round 2, lightning strikes a unit a side. | Thunderstorm | ui.fx-thunderstorm |
| 18 The Canopy | arrival | Traveller | Howlers shout prices down. Intimidate: the foe facing it attacks for less, Ready or not. | Intimidate | ui.sk-intimidate, ui.sk-intimidate-codex |
| 18 The Canopy | before ender | Traveller | High Branches on the Jaguar's Path: two slots a side where shots deal 1 more. Rent one. | High Branches | ui.tf20-branches |
| 19 The Singing Dunes | arrival | Traveller | The dunes sing, then swallow. From round 2, Quicksand takes units that end a round low. | Quicksand | ui.fx-quicksand |
| 19 The Singing Dunes | before ender | Traveller | Pack Dry for the Widow Queen. Half fire damage, no Scorching, and its aim beats Sandstorm. | Dry | SKILL_TEXT.dry; Sandstorm row |
| 20 The Pale Desert | arrival | Traveller | Don't half-kill a camel. Below half Health, Rage doubles Attack, and it takes half damage. | Rage | SKILL_TEXT.rage |
| 20 The Pale Desert | before ender | Traveller | World boss ahead. From round 2, Mirage hands each side a fresh 1/1 Illusion every round. | Mirage | ui.fx-mirage |

## The hand-off (Map 20 to 21): 4 lines

| Map | Moment | Speaker | Line | Teaches | Check |
|---|---|---|---|---|---|
| 20 -> 21 Pale Desert to Pinewood Taiga | after ender clear | Traveller | That's my road's end. My pack's too light for snow, and my boots know it. | scene | flavour |
| 20 -> 21 | after ender clear | Traveller | Ahead, a cat in a starry hat. Won't haggle, but the directions are free. | scene | flavour |
| 20 -> 21 | arrival | Mage | Hello, walker! Starlight on the frost tonight. I walk the far roads, and you look ready. | scene | flavour |
| 20 -> 21 | arrival | Mage | Stay close, then. [fire spirit: Warm company.] Shall we? | scene | flavour |

## Maps 21-40 (the Mage): 40 lines

| Map | Moment | Speaker | Line | Teaches | Check |
|---|---|---|---|---|---|
| 21 The Pinewood Taiga | arrival | Mage | Foxes here fletch with frost! Ice Arrow Freezes its mark, and the Frozen can't act. | Ice Arrow, Frozen | ui.sk-ice-arrow, coach.frozen-this-card-can-t-act |
| 21 The Pinewood Taiga | before ender | Mage | Hear that howl? The Alpha's wolves are a Pack: side by side, +1/+1 each per Pack point. | Pack | ui.sk-pack |
| 22 Frostbitten Shore | arrival | Mage | The bears here Hibernate: 2 rounds asleep, deaf to hits, then healed in full and +1/+1. | Hibernate | ui.sk-hibernate |
| 22 Frostbitten Shore | before ender | Mage | Hail at the Frost Warden's: from round 2, 1 ice a round on everyone. [fire spirit: Hide me.] | Hail | Hail row (FIELD2.hail) |
| 23 The Tide Pools | arrival | Mage | Look, starfish regrowing arms! A Regenerate unit heals itself every upkeep on the board. | Regenerate | SKILL_TEXT.regen |
| 23 The Tide Pools | before ender | Mage | The Pool Warden's Cove Tide breathes! From round 2, Flood lends Tide units Attack, Ebb Armor. | Cove Tide (Tide) | ui.b3-cove-tide, ui.fx-tide |
| 24 The Scout Camp | arrival | Mage | Porcupines with two bows! Twin Shot looses two arrows a round, each at a random enemy. | Twin Shot | SKILL_TEXT.twinShot |
| 24 The Scout Camp | before ender | Mage | A Bounty raccoon leads the Roost Mother's: 2 Lumber to them on play, 2 to you when it dies. | Bounty | ui.sk-bounty |
| 25 Storm Reef | arrival | Mage | Barracudas swell with every catch! Momentum adds Attack per kill. [fire spirit: So hungry.] | Momentum | SKILL_TEXT.momentum |
| 25 Storm Reef | before ender | Mage | What a sky at the Reef Tyrant's! Turning wind, and from round 2, lightning on a unit a side. | Windy, Thunderstorm | ui.fx-windy, ui.fx-thunderstorm |
| 26 Copper Quarry | arrival | Mage | Hear the picks? Mining earns Metal and Quarrying earns Stone, each turn the unit is Ready. | Mining, Quarrying | ui.sk-mining, ui.sk-quarrying |
| 26 Copper Quarry | before ender | Mage | Loose stone over the Quarry Boss: 1 round in 4, a Landslide hits three columns for 3. | Landslide | ui.fx-landslide |
| 27 The Border Skirmish | arrival | Mage | Squires' mounts Hasten a friend: each turn a neighbour gets Haste, Speed 2 while it lasts. | Hasten | ui.sknew1-tok-haste, ui.sknew1-hastened-tip |
| 27 The Border Skirmish | before ender | Mage | Rain and ice at the Marshal's! Every unit heals 2 a round, and Slippery spoils some swings. | Spring Rain, Slippery | FIELD_TEXT.rain, ui.fx-slippery |
| 28 Painted Canyon | arrival | Mage | Goats dance on these ledges! Field and terrain hazards pass a Mountain Climber by. | Mountain Climber | SKILL_TEXT.mountainClimber |
| 28 Painted Canyon | before ender | Mage | Echoes at the Warden's! From round 2, a unit a side is Frightened and skips its attack. | Echoes (Haunted) | ui.b3-echoes, ui.fx-haunted |
| 29 Death Valley | arrival | Mage | Even wolverines limp in here! Injured units arrive hurt, never below 1 Health, and can heal. | Injured | ui.sk-injured |
| 29 Death Valley | before ender | Mage | Sandstorm at the Valley Lord's: attacks at units miss 1 in 4, unless a Dry unit throws them. | Sandstorm | Sandstorm row (fieldConditionRows) |
| 30 The Tar Pits | arrival | Mage | These boars wallow in tar! Corrode's hits strip Armor for good; shells won't stay shells. | Corrode | ui.cards1-corrode |
| 30 The Tar Pits | before ender | Mage | Sulphur Fumes here! From round 2, all deal 1 less, save Dry, Flying and fire-resistant units. | Sulphur Fumes | ui.fx-sulphur-fumes |
| 31 Bone Canyon | arrival | Mage | Bones in every wall! Excavate draws a Fossil from your deck, or a random discard if none. | Excavate | ui.sk-excavate |
| 31 Bone Canyon | before ender | Mage | The Bone Keeper's vulture has Carrion: any other death heals it 2. [fire spirit: How grim.] | Carrion | ui.sk-carrion |
| 32 The Watchtowers | arrival | Mage | Turtles that bring their own walls! Bulwark raises Log Walls in free front-row slots. | Bulwark | ui.sk-bulwark |
| 32 The Watchtowers | before ender | Mage | Not a star at the Tower Warden's! Thick Fog: attacks miss 1 in 3, but Flyers see over it. | Thick Fog | FIELD_TEXT.fog |
| 33 Kelp Forest | arrival | Mage | Cuttlefish wear borrowed faces! Mimic copies a random ally: its skills, and the higher stats. | Mimic | ui.sk-mimic |
| 33 Kelp Forest | before ender | Mage | The Matron's sea turns day, night, day, night, then Twilight, my hour: everyone's awake. | Twilight | Twilight row; toast.twilight-day-and-night-creatures-are |
| 34 The Jungle | arrival | Mage | Tapirs feast now, nap later! Gorge costs no Lumber and no play, but your next turn has none. | Gorge | ui.sk-gorge |
| 34 The Jungle | before ender | Mage | Lianas at the Dusk Queen's! From round 2 they Web a unit a side: no dodging, no moving. | Lianas (Tangled Roots) | ui.b3-lianas, ui.fx-tangled-roots, ui.fxx-tangled-roots |
| 35 The Cenote | arrival | Mage | Wasps and mayflies, so small! Tiny cards use no play: lay as many as your Lumber allows. | Tiny | ui.sk-tiny |
| 35 The Cenote | before ender | Mage | Mind the Cenote Warden's margay! Its prey is Blind for a round and misses half its swings. | Blind | ui.sk-blind |
| 36 The Broken Siege | arrival | Mage | Packrats with fuses! Dynamite burns down each upkeep, then blows fire all around it. | Dynamite | ui.sk-dynamite |
| 36 The Broken Siege | before ender | Mage | Ashy air at the Siege Master's: Flyers are grounded, and attacks at units miss 1 in 5. | Ashy | ui.fx-ashy |
| 37 The Frozen Fjord | arrival | Mage | Glass moths and ice worms make things Fragile here, and anything Fragile takes double. | Fragile, Embrittle | ui.sk-brittle, ui.sknew1-tok-brittle |
| 37 The Frozen Fjord | before ender | Mage | Thin Ice at the Fjord Lord's: attacks at units may slip, and triggers may fail. Step softly! | Thin Ice (Slippery) | ui.b3-thin-ice, ui.fx-slippery |
| 38 The Frozen Crown | arrival | Mage | These goats refuse to fall! Endurance: once a fight, a killing blow leaves it on 1 Health. | Endurance | ui.sk-endurance |
| 38 The Frozen Crown | before ender | Mage | Hush! Up at the Eagle's peak, Quiet Contemplation: nothing doubles, and no extra turns. | Quiet Contemplation | ui.fx-quiet-contemplation, ui.fxx-quiet-contemplation |
| 39 Ashen Slopes | arrival | Mage | Malachite golems, geode scorpions! Petrify's attacks turn the target to stone for a round. | Petrify | ui.sk3-petrify |
| 39 Ashen Slopes | before ender | Mage | Scorching II at the Yak King's: by day, 3 a side take 1 fire. [fire spirit: Ooh, cosy.] | Scorching II | ui.e11-scorching2 |
| 40 The Sundered Peak | arrival | Mage | Apes the size of hills! Huge takes 2 slots, and your next turn's play too. | Huge | ui.sk-huge |
| 40 The Sundered Peak | before ender | Mage | A world boss under Ash Rain! From round 2 both brambles take 1 a round; day bonuses halve. | Ash Rain | ui.fx-ash-rain |

## Side maps: 5 lines

| Map | Moment | Speaker | Line | Teaches | Check |
|---|---|---|---|---|---|
| Glimmer Depths (side, off Map 9) | arrival | Traveller | Static bats in the depths. Electricity's hits arc to a unit beside the target. Spread out. | Electricity | SKILL_TEXT.electricity |
| The Deep Dark (side, off Map 9) | arrival | Traveller | Darkness is the coin down here. Inherent Darkness earns you some every upkeep while Ready. | Inherent Darkness | SKILL_TEXT.inherentDarkness |
| The Mycelium Deep (side, off Map 8) | arrival | Traveller | Beetles spit Cinder here: fire at the foe facing it, every upkeep while Ready. Mind your fur. | Cinder | ui.e10-skn-cinder, SKILL_TEXT.fireBolt |
| The Sunken Grove (side, off Map 6) | arrival | Traveller | Sticky goods in the Grove. Tangleweed's hits Bind the target: it can't attack for a round. | Tangleweed | SKILL_TEXT.tangle |
| Volcano Lair (side, off Map 40) | arrival | Mage | The Lair shakes! Earthquake hits every other non-Flyer, yours too. [fire spirit: Hold on!] | Earthquake | SKILL_TEXT.earthquake |

## Far roads (43-56, the "50+" band): 14 lines

| Map | Moment | Speaker | Line | Teaches | Check |
|---|---|---|---|---|---|
| 43-45 ice maps (Wolfsbane Tundra, Ice Hollow, Rimefire Springs) | arrival | Mage | Frigid lands! Each round, random units a side get +1 Wait; the cold-weak also take 1. | Frigid, Frost | FIELD_TEXT.frozen; Frost row |
| 43, 45 ice maps | before ender | Mage | Here the frost is theirs: each enemy unit it chills gains +1/+1. [fire spirit: How rude.] | Frostbite (field) | Frostbite row (fieldConditionRows) |
| 44 The Ice Hollow | arrival | Mage | No stars under the ice: dark-blind units miss 1 in 4. Bring Illuminate, or Nocturnal eyes. | Darkness | ui.field-dark, ui.e11-fxx-dark |
| 45 Rimefire Springs | arrival | Mage | Fire under frost! From round 2, a Geyser scalds a random column. [fire spirit: Like home!] | Geyser (Lava Spout) | ui.b3-geyser, ui.b3-geyser-text |
| 46 Eyrie Heights | arrival | Mage | Eyrie winds: a Gale every round! Tailwind Flyers get Speed 2. [fire spirit: Wheee, again!] | Gale II | ui.fx-gale |
| 47 Bamboo Forest | arrival | Mage | Bamboo roots run everywhere. From round 2, Tangled Roots Web a unit a side for the round. | Tangled Roots | ui.fx-tangled-roots |
| 48 The Caravan Market | arrival | Mage | A Traveller's kind of place! Barter pays what you lack in Gold: Lumber 1, Stone 2, Metal 4. | Barter | ui.sk-barter |
| 49 The Old Bramble | arrival | Mage | Skunks with smoke! Each round, 1 in 2, a Smoke Bomb hides an ally or Blinds an enemy. | Smoke Bomb | ui.sk-smoke-bomb |
| 51 Waterfall Gorge | arrival | Mage | The river never ebbs here: River Rapids keep the Tide in all match, and nothing turns it. | River Rapids | River Rapids row (fieldConditionRows) |
| 52 Jungle River | arrival | Mage | River storms! From round 2, lightning strikes a unit a side, and a Wet one takes 1 more. | Thunderstorm, Wet | ui.fx-thunderstorm, ui.fxx-thunderstorm |
| 54 The Basalt Steps | arrival | Mage | The Steps boil! From round 2, a Lava Spout burns a random column. [fire spirit: Ahh, warm.] | Lava Spout | ui.fx-lava-spout |
| 55 Eye of the Volcano | arrival | Mage | No true night in the Eye: the volcano's glow keeps it Day, then Night, and around again. | Volcano Glow | ui.fx-volcano-glow |
| 56 The Open Blue | arrival | Mage | Like a sky upside down! From round 2, Crushing Depths deal every unit 1 water a round. | Crushing Depths | ui.fx-crushing-depths |
| far roads, any | after ender clear | Mage | Another road walked! Read the next map's weather before you pack. [fire spirit: And snacks.] | forecast tip | flavour |

Total: 99 lines.

## Open for the owner
- **Mage portrait and voice:** the Mage has a card but no stage portrait or icon yet; STORY1-STAGE needs a cut-out like the Traveller's. Until then the lines can show the card art.
- **Fire spirit as a speaker:** asides are inline, so they need no second portrait. If you want the spirit to have its own name and plate, say so.
- **Where the hand-off plays:** four lines sit between Map 20's ender clear and Map 21's arrival. Map 21 unlocks after the Pale Desert, so it fits, but you may prefer it only on a first play.
- **Maps 43-56 order:** these maps unlock in a chain (43 after Map 24, then 44, 45, 46, 47, 48 ...), not after Map 40, so the Mage may meet them before Maps 25-40. The lines are written order-free; none refers to another map.
- **After-clear lines:** only one is written (the far-roads tip). Boss lines after a clear need the boss story, so they wait for it.

## Fact check
Lines changed for a fact in the revision, with where the fact lives. "Hidden deck": the old before-ender line forecast a skill that the ender has only in its CPU deck, which the panel doesn't show, so the line gave the deck away.

| Line | Source | What was wrong |
|---|---|---|
| 0, Rain (now before ender) | `FIELD_TEXT.rain`; map-fields 0-2..0-4 `field: rain` | Map 0's weather is Spring Rain all fight (every unit heals 2 a round), not passing rain; the old key is a loading tip. "Don't plan around the sky" broke the forecast rule. Moved off arrival, which stays with Swarm and Foraging. |
| 1 arrival, Twilight | Twilight row; `toast.twilight-day-and-night-creatures-are` | Said dusk keeps both awake all the time; Twilight comes only after day, night, day, night. |
| 3 arrival, Armor | `ui.e10-armor` (the card line) | "Every physical hit": the card says every swing, arrow and spit. |
| 7 before ender | `ui.b3-eyes-in-water`, `ui.f3-count` | The King's field is Eyes in the Water II: two units a side, not one, and not named Haunted. |
| 8 arrival | `ui.skn-sleep-powder` | The game names it Sleeping Powder. |
| 8 before ender, Bloom | `ui.bl-short` | "Heals a wounded ally every upkeep" is the retired Bloom; Bloom now grows a clone when its conditions hold. Replaced by Funky Spores II (`ui.f3-funky`). |
| 9 arrival, the dark | `ui.e11-fxx-dark`; engine `sightMiss` | Dark-blind means no Darksight and not Nocturnal; 1 in 4 is Darkness only. |
| 9 before ender | `ui.field-pitch`, `ui.sk-echolocation` | "Echolocation never misses": only the dark, Blind, Smoke and Fog never make it miss. The Warden's field is Pitch Black, 1 in 2. |
| 10 before ender | `FIELD2.bishopPath` name | The game names it Slant Path. |
| 11 before ender, Pounce | Doe Mother's leader card | Hidden deck. Pounce moved to arrival; Lumber every 3 rounds and Offspring forecast instead. |
| 12, Taunt and Shield | Stag-Lord's leader card | Shield's carrier was hidden deck; the elk leader shows Taunt. Swapped. |
| 13 before ender, Tide | Tide Witch rows | Her fight has High Tide, not the plain Tide. Replaced by Mud Flats (`ui.tf20-mudflats`). |
| 14 arrival, Slippery | `ui.fx-slippery`; engine `slipOdds`; map-fields `slippery: 30` | Text says 1 in 2, but the Grotto runs it at 30%: no number now. (Text track: the row should show the fight's odds.) |
| 14 before ender, Ink | `ui.sk-ink` | Left out the trigger: Ink fires when first hit. Echolocation claim dropped. |
| 15, Awash and Evasive | `ui.fx-awash` (row name), `ui.f3-count` | On screen it's Underwater Currents, ×2 at the ender. Evasive was hidden deck; moved to arrival. |
| 16 arrival, Fork | `SKILL_TEXT.fork` | No live card has Fork, and its text is "up to 2 adjacent enemies in front", not "either side". Dropped. |
| 16 before ender, wind | `ui.fx-gale` | The Horse-Lord's fight has Gale II, not Windy. Replaced by the destrier's Pounce 4 and Tall Grass (`ui.tf20-tall-grass`). |
| 18 before ender, Tangle | `SKILL_TEXT.tangle` | The game names it Tangleweed, Bind lasts a round, and no Tangleweed card is in the Jaguar's fight. Replaced by High Branches (`ui.tf20-branches`). |
| 20, Rage | `SKILL_TEXT.rage` | "Half damage" read as dealing half: Rage takes half damage. Rage was hidden deck; moved to arrival. |
| 22 before ender, Expose | `ui.sk-expose` | "Each later hit crits" is overwritten at load: Expose strips hiding (Invisible, Evasive, Smoke, Shadow). No Expose card is in the Frost Warden's fight. Replaced by Hail. |
| 23 before ender, Weaken | Pool Warden rows | Hidden deck. Replaced by Cove Tide. |
| 24, Icefall and Bounty | `ui.f3-icefall`, `ui.sk-bounty` | Icefall is a 25% chance a round, the line made it certain; "Bounty pays Lumber" left out who gets paid. Now the leader's Bounty, both halves. |
| 27 arrival, Hasten | `ui.sknew1-tok-haste`, `ui.sknew1-hastened-tip` | "It and its neighbours swing faster" is Hasten (always on), on no Map 27 card. The cards give a neighbour Haste each turn (Speed 2 while it lasts). |
| 27 before ender, Embolden | `ui.sknew1-tok-embolden`, `ui.sk-embolden` | Only one card's version works on hits; most give Mighty every turn. Also hidden deck. Replaced by Spring Rain and Slippery. |
| 28, 29, 31, 32 before ender | ender rows and leader cards | Daunt, Wither, Harbinger and Counterattack were hidden deck. Replaced by Echoes, Sandstorm, the leader's Carrion (`ui.sk-carrion`) and Thick Fog. |
| 30, Sulphur Fumes | `ui.fx-sulphur-fumes` | Left out fire-resistant units. Corrode (hidden deck) moved to arrival. |
| 34, Gorge | Dusk Queen rows | Gorge was forecast for the ender, which has no Gorge card; moved to arrival, Lianas forecast. |
| 35 before ender, Blind | `ui.sk-blind` (margay) | "For rounds": a round. |
| 37 arrival, Fragile | `ui.sk-brittle`, `ui.sknew1-tok-brittle` | Taught the status as the skill; the cards make targets Fragile (Fragile N, Embrittle). |
| 37 before ender | `ui.b3-thin-ice`; map-fields `slippery: 30` | The field is named Thin Ice, and 1 in 2 is 30% in the engine. No number now. |
| 38, Quiet Contemplation | `ui.fx-quiet-contemplation`, `ui.fxx-quiet-contemplation`; engine `quietStills` | "No extra turns" is right: the engine stills Fast Forward, Tailwind and Quick Attack turns, not only Mighty's ×2. Moved to before ender (only 21-5 and the ender have it). |
| 39, Petrify and Immolation | `ui.sk3-petrify` | Petrify lasts a round, not rounds. No Immolation card is in the Yak King's fight; Scorching II forecast. |
| 40 before ender | `ui.fx-ash-rain` | Added "from round 2". |
| Deep Dark | `mapNumberOf` | Off Map 9 (Caves & Alcoves), not Map 10. |
| Mycelium Deep | `ui.e10-skn-cinder` | The game names Fire Bolt Cinder. |
| Sunken Grove | `SKILL_TEXT.tangle` label | Tangleweed, and its Bind lasts a round. |
| 43-45 arrival | `FIELD_TEXT.frozen`; Frost row | Mixed Frigid (+1 Wait) with Frozen (can't act). |
| 43, 45 before ender | Frostbite row | The field feeds the enemy's units, +1/+1, and says nothing of "for good". |
| 44 arrival | map-fields `slippery` | "Slick ice, 1 in 2": two of the Ice Hollow's three Slippery fights run at 30%. Dropped. |
| 45 arrival | `ui.b3-geyser-text` | The field is Geyser (scalds), not lava. |
| 49 arrival | `ui.sk-echolocation` | "Never misses in Smoke" said more than the text. Dropped. |
| 51 arrival | River Rapids row; Waterfall Spray row | Waterfall Spray is Mist's rule (no day or night), not slick stone; "from the first round" isn't in any text. Now River Rapids. |
| 52-53 arrival | Storm Night rows | Storm Night's fights have no lightning or roots (its map field is Spring Rain). Now Jungle River only. |
| 54 arrival | `ui.fx-sulphur-fumes` | "Sulphur costs all 1 Attack" left out the units that breathe easy. Dropped. |
