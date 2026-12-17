# STORY1-GUIDES: the Wandering Traveller and the Wandering Mage talk along the road (script, 2026-12-17)

Docs only. No code, texts or language packs yet: STORY1-STAGE builds the talking screen, STORY1-LINES wires these lines in and adds TX keys and the 12 packs. Decision BIGITEMS1-8 d: no named plot yet, bosses stay generic. A hint of mystery is fine; no line promises a plot.

## The guides
**The Wandering Traveller** (card `wandering-traveller`, icon 🧳). Road-folk: no banner, no faction, a walking stick and a full pack.
- Walks Maps 0-20. Warm, practical, a little mercantile. Short sentences.
- Shows up "exactly when a new adventure needs a guide" (the card's flavour), so every line is a tip with a price of zero.
- Maps 0-5: one line each at most; the local speakers (design BIGITEMS1 section 1.7, 18 lines) already teach each premiere skill, so the Traveller adds a weather or a second skill.

**The Wandering Mage** (card `wandering-mage`, icon none yet). A cat in a starry hat, with a little fire spirit reading over its shoulder. "It walks the farthest roads, as the Traveller once did."
- Takes the far roads: Maps 21-40, the side map off Map 40, and the 43-56 band (the "50+" maps). Curious, starry, a touch theatrical.
- The fire spirit chips in with a 2-4 word aside, written `[fire spirit: ...]` at the end of a line (6 in all). It is never the one who teaches.

**Voice rules**
- Lines are 22-93 characters, plain words, no emoji, no pronouns for either guide.
- Teach before test (BIGITEMS1 1.5): an arrival line names a premiere skill or a field the map really has, exactly as the game names it; a before-ender line forecasts something the ender's field shows. No line claims more than the skill's or field's player text.
- Fair surprise: no line reveals hidden things (Invisible units, fog contents, the CPU's hand) and none bluffs. Boss lines name the boss and the field, never a habit the board does not show.
- Haggling stays with the Traveller's kin; the Mage's voice is wonder.

**Moments** (triggers the game already has)
- arrival: first visit to a map;
- before ender: before the map's last fight (its `ender` node);
- after ender clear: the first clear of the ender.
- Main maps 0-40 get an arrival line plus one more (here: before the ender). Side maps get one arrival line, only where they teach. The 43-56 band is keyed to map types and biomes, not one line per map.
- Map numbers follow `canonical/map-skills.json`. Fields come from `canonical/map-fields.json` (each map's pool and its last fight's rules). Boss names come from the map's `ender` node.

**The check column.** A `ui.*`, `toast.*`, `tutorial.*` or `coach.*` key is in `bramblewood-texts.js`. `SKILL_TEXT.x` is the skill's player text in `arena_app.js` (3362 onward). "flavour" means no rule is claimed. Each line was read against that text; none was run in the game.


## Maps 0-20 (the Traveller): 36 lines

| Map | Moment | Speaker | Line | Teaches | Check |
|---|---|---|---|---|---|
| 0 Bramblewood Outskirts | arrival | Traveller | Rain can roll in mid-battle, then stop again. Don't plan around the sky. | Rain (weather) | tutorial.it-only-rains-about-one-hour |
| 1 Thistlewood | arrival | Traveller | Dusk here keeps day and night creatures both awake. Count who's up. | Twilight | toast.twilight-day-and-night-creatures-are |
| 2 Clovermead | arrival | Traveller | Storms roll over the meadow. From round 2, lightning picks one unit a side. | Thunderstorm | ui.fx-thunderstorm |
| 3 Pebble Beach | arrival | Traveller | Armor shaves every physical hit, never below 0. Magic goes right past it. | Armor | ui.en8-armor |
| 4 Lilypad Reach | arrival | Traveller | Water Bolt leaves its target Wet, and shock hits a Wet unit for +1. Mind it. | Water Bolt, Wet | ui.sk-water-bolt, ui.sk-wet |
| 5 Gannet Cliffs | arrival | Traveller | A Dogfighter hits Flying units harder. The Cliffs are full of wings. | Dogfighter | ui.sk-dogfighter |
| 6 Gatorback Swamp | arrival | Traveller | Venomous bites add Poison on every melee hit. Keep a Cure handy. | Venomous, Cure | ui.eng33-venomous, ui.sk-cure |
| 6 Gatorback Swamp | before ender | Traveller | Old Snapjaw's fight has roots: from round 2 one unit a side is Webbed. | Tangled Roots | ui.fx-tangled-roots |
| 7 Sable Swampmire | arrival | Traveller | Swamp fever: from round 2 any unit may catch 1 Poison a round. Pack a Cure. | Swamp Fever | ui.fx-swamp-fever |
| 7 Sable Swampmire | before ender | Traveller | The Alligator King's fight is haunted: a unit a side skips its swing each round. | Haunted | ui.fx-haunted |
| 8 The Morel Hollow | arrival | Traveller | Powders do no damage, only Poison or Sleep. They land after the arrows. | Poison Powder, Sleep Powder | ui.sk-poison-powder, ui.sk-sleep-powder |
| 8 The Morel Hollow | before ender | Traveller | The Morel Monarch is near. Bloom heals a wounded ally every upkeep. Bring some. | Bloom | SKILL_TEXT.bloom |
| 9 Caves & Alcoves | arrival | Traveller | In the dark, units without Darksight miss 1 in 4. Illuminate lights your side. | Dark, Illuminate | ui.field-dark, SKILL_TEXT.illuminate |
| 9 Caves & Alcoves | before ender | Traveller | The Stalactite Warden fights in the dark. Echolocation never misses there. | Echolocation | ui.sk-echolocation |
| 10 Briar Garden | arrival | Traveller | Briars Tangle a unit a side each round from round 2. Swings fail 1 in 2. | Grasping Briars | ui.e10-fx-briars, ui.e10-fxx-briars |
| 10 Briar Garden | before ender | Traveller | The Briar Queen's garden has a slant: a hit on a unit standing there deals +2. | Bishop Path | ui.fx-bishop-path |
| 11 Windfall Orchard | arrival | Traveller | Offspring pays 1 Lumber for copies at half stats. No Lumber, no copies. | Offspring | ui.eng28-offspring |
| 11 Windfall Orchard | before ender | Traveller | The Doe Mother is near. Pounce strikes the foe facing it the moment it lands. | Pounce | ui.sk-pounce |
| 12 Redwood Giants | arrival | Traveller | Taunt: enemies facing it, or beside that column, must attack it. | Taunt | SKILL_TEXT.taunt |
| 12 Redwood Giants | before ender | Traveller | Shield is temporary Health that soaks damage first. Once spent, it's gone. | Shield | SKILL_TEXT.shield |
| 13 Mangrove Shallows | arrival | Traveller | Pierce hits ignore Armor: some of it, or all. Shelled things hate it. | Pierce | SKILL_TEXT.pierce |
| 13 Mangrove Shallows | before ender | Traveller | The Tide Witch's water floods and ebbs. Flood lifts Tide Attack, Ebb its Armor. | Tide | ui.fx-tide |
| 14 The Sea Grotto | arrival | Traveller | Slick floors: attacks at units miss 1 in 2, and on-hit effects fail as often. | Slippery | ui.fx-slippery |
| 14 The Sea Grotto | before ender | Traveller | Ink hides a unit and its neighbours in Smoke. Echolocation sees through it. | Ink, Echolocation | ui.sk-ink, ui.sk-echolocation |
| 15 Coral Current | arrival | Traveller | From round 2 a Wave carries a random unit 1 to 3 columns. A crash hurts both. | Awash | ui.fx-awash |
| 15 Coral Current | before ender | Traveller | Evasive dodges half of all single-target attacks and skills. Plan for misses. | Evasive | SKILL_TEXT.evasive |
| 16 The Long Grass | arrival | Traveller | Fork hits the two enemies either side. Mighty deals double damage. | Fork, Mighty | ui.sk-fork, SKILL_TEXT.mighty |
| 16 The Long Grass | before ender | Traveller | Wind turns every round: back, face, calm. A tailwind gives Flyers Speed 2. | Windy | ui.fx-windy |
| 17 Savanna Reaches | arrival | Traveller | Bulldoze ploughs on to the centre. Every enemy on the way takes the full hit. | Bulldoze | ui.sk-bulldoze |
| 17 Savanna Reaches | before ender | Traveller | The Warlord's field storms: lightning strikes one unit a side from round 2. | Thunderstorm | ui.fx-thunderstorm |
| 18 The Canopy | arrival | Traveller | Intimidate cuts the attack of the enemy facing it, even while it's still Waiting. | Intimidate | ui.sk-intimidate, ui.sk-intimidate-codex |
| 18 The Canopy | before ender | Traveller | Tangle binds a unit so it can't attack for rounds. Watch for the binder. | Tangle | SKILL_TEXT.tangle |
| 19 The Singing Dunes | arrival | Traveller | Quicksand sinks any unit that ends a round on low Health. Flyers are above it. | Quicksand | ui.fx-quicksand |
| 19 The Singing Dunes | before ender | Traveller | Dry takes half fire damage and shrugs off scorching days. Good in these dunes. | Dry | SKILL_TEXT.dry |
| 20 The Pale Desert | arrival | Traveller | Mirage: each round both sides get a 1/1 Illusion beside one of their units. | Mirage | ui.fx-mirage |
| 20 The Pale Desert | before ender | Traveller | World boss ahead. Rage kicks in below half Health: double Attack, half damage. | Rage | SKILL_TEXT.rage |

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
| 21 The Pinewood Taiga | arrival | Mage | Ice Arrow shoots cold damage and Freezes. A frozen unit can't act. [fire spirit: Brr.] | Ice Arrow, Frozen | ui.sk-ice-arrow, coach.frozen-this-card-can-t-act |
| 21 The Pinewood Taiga | before ender | Mage | Pack units of one type, side by side, grow +1/+1 per Pack point. Line them up. | Pack | ui.sk-pack |
| 22 Frostbitten Shore | arrival | Mage | Hibernate sleeps a unit two rounds, a hit won't wake it. Then, healed in full. | Hibernate | ui.sk-hibernate |
| 22 Frostbitten Shore | before ender | Mage | Expose marks a foe: each later hit on it is a crit, and eats one counter. | Expose | SKILL_TEXT.expose |
| 23 The Tide Pools | arrival | Mage | Regenerate heals a unit every round it stays on the board. Patience pays. | Regenerate | SKILL_TEXT.regen |
| 23 The Tide Pools | before ender | Mage | Weaken takes Attack from whatever it hits, for good. Shield your best hitter. | Weaken | SKILL_TEXT.weaken |
| 24 The Scout Camp | arrival | Mage | Twin Shot looses two arrows a turn, each at a random enemy. Bounty pays Lumber. | Twin Shot, Bounty | SKILL_TEXT.twinShot+ui.sk-bounty |
| 24 The Scout Camp | before ender | Mage | The Roost Mother's ridge drops ice: three columns take 3 cold. Flyers are spared. | Icefall | ui.f3-icefall |
| 25 Storm Reef | arrival | Mage | Momentum adds Attack for every kill. Let it feed early. [fire spirit: Hungry.] | Momentum | SKILL_TEXT.momentum |
| 25 Storm Reef | before ender | Mage | The Reef Tyrant's sky: wind turns each round and lightning strikes a unit a side. | Windy, Thunderstorm | ui.fx-windy, ui.fx-thunderstorm |
| 26 Copper Quarry | arrival | Mage | Mining pays Metal, Quarrying pays Stone, each turn the unit is Ready. | Mining, Quarrying | ui.sk-mining, ui.sk-quarrying |
| 26 Copper Quarry | before ender | Mage | Landslide: from round 2, 1 in 4 rounds rocks hit three columns for 3. Not Flyers. | Landslide | ui.fx-landslide |
| 27 The Border Skirmish | arrival | Mage | Hasten makes a unit and its neighbours swing at higher Speed. Strike first. | Hasten | ui.sk-hasten |
| 27 The Border Skirmish | before ender | Mage | Embolden: its hits make a neighbour Mighty, dealing double, for a few rounds. | Embolden | ui.sk-embolden |
| 28 Painted Canyon | arrival | Mage | Field and terrain hazards pass a Mountain Climber by. Ledges are its home. | Mountain Climber | SKILL_TEXT.mountainClimber |
| 28 Painted Canyon | before ender | Mage | Daunt: each swing leaves its target weaker next round, and it stacks. | Daunt | ui.ui31-daunt |
| 29 Death Valley | arrival | Mage | Injured units enter already hurt, with at least 1 Health left. Heal them up. | Injured | ui.sk-injured |
| 29 Death Valley | before ender | Mage | Wither saps max Health three rounds, and nothing heals through it. [fire spirit: Ouch.] | Wither | SKILL_TEXT.wither |
| 30 The Tar Pits | arrival | Mage | Sulphur fumes: from round 2 everything deals 1 less. Dry and Flying units breathe easy. | Sulphur Fumes | ui.fx-sulphur-fumes |
| 30 The Tar Pits | before ender | Mage | Corrode strips Armor for good, hit by hit. Armoured fronts won't stay armoured. | Corrode | ui.cards1-corrode |
| 31 Bone Canyon | arrival | Mage | Excavate draws Fossil cards from your deck, or your discard if there are none. | Excavate | ui.sk-excavate |
| 31 Bone Canyon | before ender | Mage | Harbinger grows whenever any other unit dies, on either side. Deaths feed it. | Harbinger | ui.sk3-harbinger |
| 32 The Watchtowers | arrival | Mage | Bulwark raises Log Walls in free front-row slots as it arrives. Hide behind them. | Bulwark | ui.sk-bulwark |
| 32 The Watchtowers | before ender | Mage | Counterattack hits a melee attacker back once a round, if it survives the blow. | Counterattack | ui.sk-counterattack |
| 33 Kelp Forest | arrival | Mage | Mimic copies a random ally's skills and higher stats when it enters play. | Mimic | ui.sk-mimic |
| 33 Kelp Forest | before ender | Mage | Twilight keeps day and night creatures both awake. The Matron's fight has it. | Twilight | toast.twilight-day-and-night-creatures-are |
| 34 The Jungle | arrival | Mage | Web hits leave the target Webbed for a round or more. Plan round the stuck unit. | Web | SKILL_TEXT.web |
| 34 The Jungle | before ender | Mage | Gorge costs no Lumber and no play, but your next turn has no play. Time it. | Gorge | ui.sk-gorge |
| 35 The Cenote | arrival | Mage | Tiny cards use no play. Spend the Lumber and put down as many as it pays for. | Tiny | ui.sk-tiny |
| 35 The Cenote | before ender | Mage | Blind makes its target miss half its swings for rounds. Keep your best hitter clear. | Blind | ui.sk-blind |
| 36 The Broken Siege | arrival | Mage | Dynamite has a fuse. At 0 it blows, fire damage on every unit around it. | Dynamite | ui.sk-dynamite |
| 36 The Broken Siege | before ender | Mage | Ash grounds Flying units and one attack in five misses. Plan the siege on foot. | Ashy | ui.fx-ashy |
| 37 The Frozen Fjord | arrival | Mage | Fragile takes double damage. Guard what's fragile, and strike what is. | Fragile | SKILL_TEXT.fragile |
| 37 The Frozen Fjord | before ender | Mage | Slick ice: attacks at units miss 1 in 2, and on-hit effects fail as often. | Slippery | ui.fx-slippery |
| 38 The Frozen Crown | arrival | Mage | Stillness on the Crown: nothing happens twice. No doubling, no extra turns. | Quiet Contemplation | ui.fx-quiet-contemplation |
| 38 The Frozen Crown | before ender | Mage | Endurance saves a unit once a fight: a killing blow leaves it on 1 Health. | Endurance | ui.sk-endurance |
| 39 Ashen Slopes | arrival | Mage | Petrify turns its target to stone for rounds. Watch your front line. | Petrify | ui.sk3-petrify |
| 39 Ashen Slopes | before ender | Mage | Immolation burns neighbours and the enemy facing it every upkeep. Space them out. | Immolation | SKILL_TEXT.immolation |
| 40 The Sundered Peak | arrival | Mage | Huge takes 2 slots and your next turn's play. One big unit, one big turn. | Huge | ui.sk-huge |
| 40 The Sundered Peak | before ender | Mage | A world boss ahead. Ash rain: both brambles take 1 a round, day bonuses halve. | Ash Rain | ui.fx-ash-rain |

## Side maps: 5 lines

| Map | Moment | Speaker | Line | Teaches | Check |
|---|---|---|---|---|---|
| Glimmer Depths (side, off Map 9) | arrival | Traveller | Electricity arcs: its hits spark one enemy beside the target. Spread your line. | Electricity | SKILL_TEXT.electricity |
| The Deep Dark (side, off Map 10) | arrival | Traveller | Inherent Darkness gains you Darkness each upkeep while the unit is Ready. | Inherent Darkness | SKILL_TEXT.inherentDarkness |
| The Mycelium Deep (side, off Map 8) | arrival | Traveller | Fire Bolt spits fire at the foe facing it every upkeep while Ready. Mind the heat. | Fire Bolt | SKILL_TEXT.fireBolt |
| The Sunken Grove (side, off Map 6) | arrival | Traveller | Tangle binds a unit so it can't attack. Old roots in here know the trick. | Tangle | SKILL_TEXT.tangle |
| Volcano Lair (side, off Map 40) | arrival | Mage | Earthquake hits every other unit without Flying, yours too. Choose when. [fire spirit: Eek.] | Earthquake | SKILL_TEXT.earthquake |

## Far roads (43-56, the "50+" band): 14 lines

| Map | Moment | Speaker | Line | Teaches | Check |
|---|---|---|---|---|---|
| 43-45 ice maps (Wolfsbane Tundra, Ice Hollow, Rimefire Springs) | arrival | Mage | Frost out here bites. Frozen units can't act, and their Wait stalls till they thaw. | Frozen | coach.frozen-this-card-can-t-act |
| 43, 45 ice maps | before ender | Mage | Frostbitten things grow: each chill gives a Frostbite unit +N/+N for good. | Frostbite | SKILL_TEXT.frostbite |
| 44 The Ice Hollow | arrival | Mage | Dark meets ice: units without Darksight miss 1 in 4, and slick ice, 1 in 2. | Dark, Slippery | ui.field-dark, ui.fx-slippery |
| 45 Rimefire Springs | arrival | Mage | Springs under the frost: lava bursts in a random column and burns both sides. | Lava Spout | ui.fx-lava-spout |
| 46 Eyrie Heights | arrival | Mage | Gales every round, back or face. Tailwind Flyers have Speed 2. [fire spirit: Whee.] | Gale | ui.fx-gale |
| 47 Bamboo Forest | arrival | Mage | Roots grab a random unit a side from round 2: Webbed for the round. | Tangled Roots | ui.fx-tangled-roots |
| 48 The Caravan Market | arrival | Mage | A Traveller's kind of place! Barter pays what you lack in Gold: Lumber 1, Stone 2. | Barter | ui.sk-barter |
| 49 The Old Bramble | arrival | Mage | Smoke hides allies and Blinds enemies. Echolocation never misses in Smoke. | Smoke Bomb, Echolocation | ui.sk-smoke-bomb, ui.sk-echolocation |
| 51 Waterfall Gorge | arrival | Mage | Spray makes the stone slick: attacks at units miss 1 in 2, from the very first round. | Slippery | ui.fx-slippery |
| 52-53 Jungle River, Storm Night | arrival | Mage | Jungle storms: lightning hits one unit a side. By the river, roots may Web another. | Thunderstorm, Tangled Roots | ui.fx-thunderstorm, ui.fx-tangled-roots |
| 54 The Basalt Steps | arrival | Mage | Lava bursts in a random column, burning both sides. Sulphur costs all 1 Attack. | Lava Spout, Sulphur Fumes | ui.fx-lava-spout, ui.fx-sulphur-fumes |
| 55 Eye of the Volcano | arrival | Mage | No true night at the crater: the volcano's glow keeps Day, then Night, and again. | Volcano Glow | ui.fx-volcano-glow |
| 56 The Open Blue | arrival | Mage | Crushing depths: from round 2 every unit takes 1 water damage a round. | Crushing Depths | ui.fx-crushing-depths |
| far roads, any | after ender clear | Mage | Another road walked. Read each map's weather before you pack your deck. | forecast tip | flavour |

Total: 99 lines.

## Open for the owner
- **Mage portrait and voice:** the Mage has a card but no stage portrait or icon yet; STORY1-STAGE needs a cut-out like the Traveller's. Until then the lines can show the card art.
- **Fire spirit as a speaker:** asides are inline, so they need no second portrait. If you want the spirit to have its own name and plate, say so.
- **Where the hand-off plays:** four lines sit between Map 20's ender clear and Map 21's arrival. Map 21 unlocks after the Pale Desert, so it fits, but you may prefer it only on a first play.
- **Maps 43-56 order:** these maps unlock in a chain (43 after Map 24, then 44, 45, 46, 47, 48 ...), not after Map 40, so the Mage may meet them before Maps 25-40. The lines are written order-free; none refers to another map.
- **After-clear lines:** only one is written (the far-roads tip). Boss lines after a clear need the boss story, so they wait for it.
