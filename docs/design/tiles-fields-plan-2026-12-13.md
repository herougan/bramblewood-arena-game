# Tiles, tile skills and fields: plan (TILESPLAN1, 2026-12-13)

Input: the owner's design notes of 2026-12-13 (`/home/claude/design-1213.txt`) and his brambles list of 17:26 (`/home/claude/brambles-1213.txt`, section 7). Code read: `/home/claude/rd-scratch` on `redesign-1210` (engine 13,101 lines; `docs/code-map.md` is stale on line counts, grep the names). Read-only pass: nothing in either repo was changed.
His numbers are kept as given. Anything added beyond his notes is marked **(proposal)**.

## 1. Tiles

### What the engine has today
- **Floors** (package EQ, 2026-10-19): `floors[pid + ':s' + slot] = {kind, n, rounds, by, triggers, flyers}`, one per slot, a new one replaces the old. `EQ_KINDS = ['ice','lava','poison','gas','rubble']`, numbers in `EQ_DEF`, triggers in `EQ_HZ_TRIGS`. Entry is seen by `floorScan` (via `slotEntries`, played, spawned or moved); ticks and wear-off in `eqRoundStart`; laid by hazard spells through `placeHazard` / `hazardTargets`. `floorTrigs` runs `{on:'onEnterSlot'|'onRoundStart', do:'damage'|'poison'|'bleed'}`. Events `floorSet / floorTick / floorSlide / floorEnd` already have app log and float branches (`EQ_FLOOR_ICON`, `EQ_FLOOR_TIP`). Five hazard cards use them: frost-slick (ice), magma-vent (lava), bog-seep (poison), miasma (gas), rockfall (rubble).
- **Hazards** (2026-10-16): a second table `hazards[...]` for Trap (`trap`, physical) and Slash & Burn (`scorch`, heat), laid by `layHazard`, sprung by `springHazards` only when a card is **played or spawned** into the slot (not moved).
- **Curses / Exalted ground** (`curses`, `eng30Ground`): side-wide or per cell, Map 70+. Not touched by this plan.
- Statuses the tiles need already exist: Wet (`c.water`), Poison, Bleed, Corrode, Webbed, Pinned (`pinDown`), Fragile (`brittle`), Stench, Confused, Paralysis (stun counters, POWDER1), Freeze (`c.frozen`), Smoke (`c.smoke`, a different rule, see 4.6), Stealth, Encore, Recoil, Thorns. The Ritual rule `inRitual` (out of reach, slot reads empty, swing goes on to the bramble) is the Cage's rule already.

### Each tile kind in his list
27 kinds (Trap I/II/III one kind, River/Minecart one kind). **5 exist** (3 of them under another name), **22 new** (15 of those only put an existing status or rule on a slot; 7 need a new rule: Deep Water, Permafrost, Mud, Tar, Smoke, High Ground, Chaos).

| Tile | Group | Status | Engine thing today / what is new |
|---|---|---|---|
| Deep Water | Elemental | new | Non-Tide units take N water a round (n 1, **proposal**); standing in it counts as in the water (`inTheWater`), so Wet and Burn out come free. Flyers above it. |
| Hot Coal | Elemental | rename | EQ `lava` (N heat each round start; Flyers and Mountain Climbers immune). Slash & Burn's `scorch` becomes Hot Coal `once` (**proposal**). |
| Ice Slick | Elemental | rename + new rule | EQ `ice` slides units; his rule is "attacks from and at it miss 1 in 2" (the Slippery field's roll `slips`, per slot). The slide moves to the Ice Floes field (section 3, **proposal**). |
| Permafrost | Elemental | new | +1 Freeze counter every 2nd round start to the unit on it (**proposal**: his "over time" has no number). |
| Mud | Elemental | new | On entering +1 Wait (`addWait`); while on it no Quick, Swift or Pounce (a masked def, like `sk1Unhide`). |
| Poison Pool | Status | rename | EQ `poison` (Poison N on entering and each round). EQ `gas` (Toxic Gas, Flyers too) stays as its flyers-too form. |
| Paralysis Powder | Status | new (status exists) | Paralysis 1 on entering (POWDER1's stun counters). |
| Confusion Spores | Status | new (status exists) | Confused 1 round on entering and each round start. |
| Spikes (Bleed) | Status | new (action exists) | Data only: `floorTrigs` already does `bleed`. |
| Acid Slime | Status | new (status exists) | Corrode 1 on entering and each round start. |
| Web | Status | new (status exists) | Webbed while on it (`webbed`, `stuckFast`). |
| Unstable Ground | Status | new (status exists) | Fragile while on it (Embrittle's `brittle`). |
| Putrid Remains | Status | new (status exists) | Stench 1 on entering (`SK3_STATUS.stench`). |
| Tar | Status | new | New status Sticky: held like Webbed (**proposal**) and fire on it burns double (his). |
| Smoke | Status | new | His rule: can't be targeted by shots; its own attacks miss 1 in 2. Today's Smoke status is the opposite rule (attacks at it miss 1 in 2): see 4.6 and TILES1-4. |
| Trap I / II / III | Physical | exists | `hazards` `trap`, Trap N (default 5 = Trap I). II / III = N 8 / 11: data only. Change: springs on any entry (his "the next card that enters"; today played only). |
| Snare | Physical | new (status exists) | `once`: Pinned (Bola's `pinDown`) to the next unit that enters. |
| Rubble | Control | exists | EQ `rubble` (that side can't play into the slot). |
| Quicksand | Control | new (rule exists) | The Quicksand field's sink (`quicksandTick`) on one slot. |
| High Ground | Control | new | Shots from it +1 (beside Weapon Master's `eqArrowBonus`), and it ignores fog misses. |
| Camouflage | Control | new (Stealth exists) | Stealth until its first attack (`SK1_HIDING` already reserves the name). |
| Cage | Control | new (rule exists) | `inRitual`'s rule: not there for the enemy, the swing goes on to the bramble, takes no turn; passives still work. Not the Caged Fight `__cage` unit. |
| Stage | Control | new (skill exists) | Grants Encore while it stands there. |
| River / Minecart | Control | new (push exists) | At each round start the unit moves one slot right to left (`washPush`, fixed way); River also wets. |
| Cramped | Control | new (skill exists) | Grants Recoil 1. |
| Thorn Bloom | Event | new (skill exists) | Grants Thorns 5. |
| Chaos | Event | new | On play into it the unit's skills are swapped for random ones. Parked (no map 0-40 uses it). |

Brambles lay tiles too (section 7): High Ground, Camouflage, Stage, Ice Slick, Deep Water, Trap, Urchin Mine and Cramped at the fight's start, and Mammoth Mire gives Tar's Sticky. So Camouflage and Stage are needed on Maps 15 and 19, Cramped on 34.

### Data model (extend EQ floors, no new system)
- **One table.** A tile is a floor. `EQ_KINDS` / `EQ_DEF` / `EQ_HZ_TRIGS` become one `TILE_KINDS` row per kind: `{n, triggers, flyers, grant, wind, melt, burnsTo}`. The app keeps the event names (`floorSet` ...) so old replays and VFX branches still work; players read "tile".
- **Fields:** `rounds: null` = the whole fight (field tiles); skill tiles last `EQ_DEF.hazardRounds` 3 (**proposal**, TILES1-1).
- **Flags:** `once` (spent by the first unit that enters: Trap, Snare), `hidden` (Ambush Lines: only its owner sees it).
- **One placer** `layTile(pid, slot, kind, n, src, opts)` for hazard cards, skills (a new action `layTile {kind, n, who, sub, row}` in `ACTION_KEYS`, so each tile skill is a keyword shorthand like `sk1Trigs`) and fields.
- **One new trigger action** in `floorTrigs`: `status {status, n}` through the existing setters (`SK3_STATUS`, `webUnit`, pin, brittle, corrode, confused, paralysis, water).
- **Grants while standing** (Stage, Cramped, Thorn Bloom, High Ground, Camouflage, Mud's mask): one hook where `effectsOf` already composes situational grants (as `tideGrant`), reading `floorAt(owner, c.slot)`.
- **Fold `hazards` in:** Trap becomes kind `trap` `{once, onEnterSlot, damage physical}`, so it springs through `floorScan` on any entry. The `hazards` table and `springHazards` go; `hazardSet` / `hazardSprung` stay as the trap's own events (VIS5 pip, UI9 snap).
- Old keys `lava`, `poison`, `ice` read as aliases, so the five hazard cards and saved fights keep working.

### His interactions
| Interaction | Where it hooks |
|---|---|
| Fire on Tar or Web becomes Hot Coal (Tar: N doubled) | The fire-hit branch that dries Wet or lights Burn (`en20Elements`): a fire hit on a unit standing on Tar or Web turns the tile into Hot Coal. |
| Fire on ice melts it | The same branch: Ice Slick and Permafrost under the unit are removed (`floorEnd {melted}`). |
| Deep Water puts out fire | Comes free: standing in Deep Water is "in the water", Wet puts Burn out (SKILLS3-7). Hot Coal can't be laid on Deep Water (**proposal**). |
| Wind clears Smoke and Powder | On a strong-wind round (`windNow`, `en20WindRoll`): Smoke and Paralysis Powder tiles are removed; Confusion Spores too (**proposal**: spores are airborne). |

## 2. Tile-making skills (his "new skills to build")
His rules for these: "Only Trap, status and elemental tiles can be made by skills. Most skills make 1 tile; specials can make a row of 1-3." When and where each lays its tile is not in his notes: the timing column is a **proposal** (TILES1-1). Skill tiles last 3 rounds unless said; N = 1 unless said.

| Skill | Map | Tile | One-line rule (timing = proposal) | Status |
|---|---|---|---|---|
| Spore Burst | 8 | Confusion Spores | On Death: Confusion Spores on the enemy slot facing it. | new |
| Mudslinger | 17 | Mud | On Action: Mud on the slot of the enemy facing it (a Speed 0 shot, like the Powders). | new |
| Trap (Trap I) | 19 | Trap 5 | On Play: Trap 5 on the empty enemy slot facing it (W2 `trap`, default 5). | exists |
| Snare | 21 | Snare | On Play: Snare on the empty enemy slot facing it; the next unit that enters is Pinned. | new |
| Frost Slick | 22 | Ice Slick | On Hit: Ice Slick under the unit it hits. (A hazard card frost-slick exists: it becomes this tile too.) | new skill |
| Slime Trail | 23 | Acid Slime | On Hit: Acid Slime under the unit it hits (a trail on its own side would corrode its own units). | new |
| Smoke Bomb (rework) | 24 | Smoke | Kept: 1 in 2 each round, at a random ally or enemy (`throwSmokeBomb`); now it lays a 1-round Smoke tile on that slot instead of Smoke / Blind. | rework |
| Flood | 25 | Deep Water | On Play: Deep Water on the enemy slot facing it. | new |
| Urchin Mine | 25 | Urchin Mine (Spikes with Poison) | His: "poison thorns to enemies in that column". On Play, on its own slot: every enemy swing down that column gives the swinger Poison 1 (Poison Barbs' rule). | new |
| Undermine | 26 | Unstable Ground | On Play: Unstable Ground under the enemy facing it. | new |
| Caltrops | 27 | Spikes | On Play: Spikes on the enemy slot facing it (Bleed 1 on entering and each round). | new |
| Firebrand | 29 | Hot Coal | On Hit: Hot Coal 1 under the unit it hits. | new |
| Tar Spit | 30 | Tar | A spit (ranged, Speed 0): Tar under the enemy facing it. | new |
| Putrid | 31 | Putrid Remains | On Death: Putrid Remains on the enemy slot facing it. | new |
| Trap II | 32 | Trap 8 | Trap N with N 8 (his number): data, a grade name. | exists (data) |
| Web Weaver | 34 | Web | On Play: Web on the enemy slot facing it. | new |
| Powder Patch | 35 | Paralysis Powder | On Play: Paralysis Powder on the enemy slot facing it. | new |
| Venom Pool | 36 | Poison Pool | On Play: Poison Pool 1 on the enemy slot facing it. | new |
| Trap III | 36 | Trap 11 | Trap N with N 11 (his number). | exists (data) |
| Permafrost | 38 | Permafrost | On Play: Permafrost on the enemy slot facing it. | new |
| Wall of Fire (special) | 39 | Hot Coal row | On Play: Hot Coal 1 on the 3 enemy slots facing it and beside it (his "row of 1-3"). | new |

Already built, no tile: Bludgeon, Excavate (SKNEW2), Immolation. Totals: **21 rows (his 20 + Trap I from Map 19's column): 1 exists (Trap), 2 data-only grades (Trap II, III), 1 rework (Smoke Bomb), 17 new.** 15 of the 17 are one keyword each over one action (`layTile`): a `skill-params` family entry plus a `skill-delivery` line, no new engine rule. Wall of Fire (the row) and Urchin Mine (the column rule) need a few engine lines each. Suggested family: `layTile` with kinds by tile (`{"v":1, "tile":"mud", "on":"action"}`), one price row per kind.

## 3. Fields, Maps 0-40
Source today: `canonical/map-fields.json` (written by `tools/field3_apply.py` from `docs/design/field3-2026-12-01.json`; edit the design JSON, rerun the tool). Built rules: the engine's `fieldEffects2Tick`, the field upkeep (`field`: Rain / Frigid / Scorching / Fog, one a fight), `quicksandTick`, the volcano; names in the app's `FIELD_EFFECTS`, `FIELD2`, `FIELD_AS` (a built rule under a map's own name). * = his own field for that map.
Key: **E** exists (same rule; a `FIELD_AS` name counts) · **G** grade of a built rule · **N** new rule · pool +/- = edits to the map's pool and fights.

| Map | His fields | Work |
|---|---|---|
| 0 Outskirts | Mist*, Spring Rain, Timber Fair | all E |
| 1 Thistlewood | Twilight*, Midsummer, Spring Rain | all E; pool -timberFair |
| 2 Clovermead | Cloudy*, Thunderstorm, Spring Rain | all E |
| 3 Pebble Beach | Tide-spout*, Tide, Midsummer, Thick Fog | all E |
| 4 Lilypad Reach | Still Water*, Spring Rain, Thick Fog, Thunderstorm | all E |
| 5 Gannet Cliffs | Landslide*, Windy, Thick Fog | all E |
| 6 Gatorback Swamp | **Gator Channels*** N, Cypress Knees, Thick Fog, Tide | N: 2 slots a side Deep Water; pool -swampFever |
| 7 Sable Swampmire | Swamp Fever*, Eyes in the Water, Tangled Roots, Thick Fog | all E |
| 8 Morel Hollow | Spore Cloud*, Funky Spores*, Long Night, Spring Rain | all E; pool +funkySpores (one fight has it already), -swampFever25 |
| 9 Caves & Alcoves | **Stalactites*** N, Darkness, Sulphur Fumes, Echoes | N replaces caveIn: a slot takes 2 and becomes Rubble |
| 10 Briar Garden | Grasping Briars*, Straight Row*, Slant Path*, Undergrowth | all E; map name "The Briar Glade" -> "Briar Garden" |
| 11 Windfall Orchard | **Windfall***, **Harvest Moon***, **Wasp Nest*** | 3 N; map has 0 fights yet |
| 12 Redwood Giants | **Timberfall*** N, Fern Thicket, Thick Fog, Spring Rain, Timber Fair | N: a column takes 4, leaves Rubble |
| 13 Mangrove Shallows | **Mud Flats*** N, Tide, Mangrove Roots, Thick Fog | N: at Ebb 2 slots turn to Mud; pool -swampFever25 |
| 14 Sea Grotto | Slippery*, Tide, Darkness | all E; pool -seaSurge |
| 15 Coral Current | Underwater Currents* (Awash), Tide, Thunderstorm | all E; pool -rapids |
| 16 Long Grass | Tall Grass*, Midsummer, Windy | all E; pool +tallGrass, -prairieGrass |
| 17 Savanna Reaches | Wildfire Front*, Scorching, Thunderstorm, Windy | all E |
| 18 The Canopy | **High Branches*** N, Undergrowth, Lianas, Spring Rain | N: 2 slots a side High Ground; pool -thunderstorm |
| 19 Singing Dunes | Grit-storm*, Sandstorm, Quicksand, Scorching | all E |
| 20 Pale Desert | Mirage*, **Desert Chill*** N, Scorching II (G, built `heatLevel` 2), Quicksand | N: Frigid by night; pool -sandstorm |
| 21 Pinewood Taiga | Consternation*, Frigid, Long Night, Wolf Howl | all E |
| 22 Frostbitten Shore | **Ice Floes*** N, Frigid, Hail, Tide | 0 fights yet |
| 23 Tide Pools | **Rock Pools*** N, Tide, Midsummer | N: at Ebb 2 slots Deep Water, Tide units +1/+1 there; 0 fights |
| 24 Scout Camp | Fog of War*, **Ambush Lines*** N (CPU side), Thick Fog | N: 2 hidden Trap I on your side; pool today is an old map's (thunderstorm, gale, icefall, rain): replace |
| 25 Storm Reef | **Lightning on Water*** N, Thunderstorm II (G), Awash II (G) | N: lightning x2 vs Wet / Deep Water; 0 fights |
| 26 Copper Quarry | Leylines* (I), **Unstable Shafts*** N, Midsummer | 0 fights |
| 27 Border Skirmish | First Blood*, **Reinforcements*** N (CPU side), Windy | N: CPU gets a 1/1 every 3 rounds; 0 fights |
| 28 Painted Canyon | **Flash Flood*** N, Gale, Scorching | N: every 4 rounds a River runs along the bottom row; 0 fights |
| 29 Death Valley | **Sunbaked Stones*** N, Scorching II (G), Sandstorm II (G) | N: by day 2 slots Hot Coal; 0 fights |
| 30 Tar Pits | **Tar Seep*** N, Sulphur Fumes, Midsummer | 0 fights |
| 31 Bone Canyon | **Fossil Beds*** N, Gale, Midsummer | N: a dying unit may come back to hand as a Fossil; 0 fights |
| 32 Watchtowers | **Entrenched***, **Fortified Bramble*** (both N, CPU side), Windy | 0 fights |
| 33 Kelp Forest | **Urchin Barrens*** N, Awash II (G), Darkness | 0 fights |
| 34 The Jungle | **Humid*** N, Tangled Roots II (G), Spring Rain II (G), Thunderstorm II (G) | N: all units Wet from round 2; pool -jungleDusk; 0 fights |
| 35 The Cenote | **Sinkhole Pool***, **Light Shafts*** (both N), Darkness II (G) | pool -stranglerFig, -fog, -longNight; 0 fights |
| 36 Broken Siege | **Bog*** N, Thick Fog II (G) | N: 2 slots Poison Pool; 0 fights. Haunted removed (his 17:26 change: ghosts wait for Maps 65+); map-fields.json has none there, nothing to undo |
| 37 Frozen Fjord | Freezing*, Frigid II (G), Hail II (G) | 0 fights |
| 38 Frozen Crown | Icefall*, Quiet Contemplation*, Frigid II (G), Gale | pool -midsummer, +icefall, +gale |
| 39 Ashen Slopes | Ashy*, Lava Spout* (E, changed), Sulphur Fumes II (G) | Lava Spout now leaves Hot Coal; pool +lavaSpout, -heatwave, -windy |
| 40 Sundered Peak | Volcano*, Ash Rain*, Tremors (Fright II, G), Scorching III (G, built `heatLevel` 3) | pool +volcano, +tremors, -windy |

**Totals.** 141 map-field entries, 93 distinct fields. Maps 0-20: 49 distinct, **39 exist, 9 new, 1 grade (built)**. Maps 21-40: 53 distinct, 22 exist, **17 new**, 13 grade forms, 1 changed (Lava Spout). All 0-40: **53 exist, 26 new, 13 grade forms, 1 changed.** Map 11 and 15 of Maps 21-40 (22, 23, 25-37) have no fights yet (the SKMAP2-CARDS content step), so their fields wait for those fights.

### Grades (his: base has no numeral; II, III ... are stronger)
All but one are a parameter the engine reads already; the app's field row only needs to print the numeral.
| Grade | Built parameter |
|---|---|
| Scorching II / III | `heatLevel` 2 / 3 (built as `scorching2` / `scorching3`) |
| Thunderstorm II | `thunderstormCount` 2 (two units a side) |
| Awash (Underwater Currents) II | `awashCount` 2 |
| Sandstorm II | `sandstorm: 'blind'` (the blinding Sandstorm) |
| Tangled Roots II | `tangledRootsCount` 2 |
| Darkness II | `dark: 'pitch'` (shown today as Pitch Black: a rename) |
| Thick Fog II | `fogOdds` 50 (the Stag-Lord's) |
| Frigid II | `frostCount` 2 |
| Sulphur Fumes II | `sulphurFumes` 2 (-2 Attack) |
| Fright II (Tremors) | `hauntedCount` 2 |
| Hail II | `hail` 2: two damage to every unit, over the FX1 cap of 1 a unit a round (TILES1-7) |
| Spring Rain II | **new parameter** `rainHeal` 3 (**proposal**; the Rain heal is a fixed 2 in the field upkeep) |
| Wind: Windy / Gale II / Heavy Wind III | `wind: 'windy'` / `'gale'` / `heavyWind` (all built) |

### New field rules (his where given, else **proposal**; type A tile / B whole map / C CPU side / D economy)
Placement for "N slots a side": the same columns on both sides, picked at the fight's start with its seed (**proposal**).
- **Gator Channels** (A, 6): 2 slots a side Deep Water, all fight.
- **Stalactites** (A, 9): a slot takes 2 and becomes Rubble; 1 in 4 a round like Cave-in (**proposal** odds).
- **Windfall** (B, 11, **proposal**): from round 2 a random unit a side eats fallen fruit: heals 2; 1 in 3 is fermented: Tipsy for the round. The name is taken by a built rule (EN8: Lumber after a storm round): TILES1-9.
- **Harvest Moon** (B, 11, **proposal**): every night is a Full Moon (the Full Moon skills' condition).
- **Wasp Nest** (B, 11): his Wasp Cottage bramble's line gives the rule: each round 2 damage to a random unit, either side (a single-target hazard: inside FX1's 2).
- **Timberfall** (A, 12): a column takes 4 (both sides), Rubble on both slots; 1 in 4 a round, Landslide's `columnBurst` (**proposal** odds).
- **Mud Flats** (A, 13): at Ebb 2 slots a side are Mud while the Ebb lasts (**proposal**: a side, how long).
- **High Branches** (A, 18): 2 slots a side High Ground, all fight.
- **Desert Chill** (B, 20): the Frigid tick by night only; its own rule key, since a fight holds one `field` (Scorching II by day).
- **Ice Floes** (A, 22, **proposal**): 2 slots a side are floes: today's EQ ice slide (kept here when Ice Slick takes the ice name).
- **Rock Pools** (A, 23): at Ebb 2 slots a side Deep Water; Tide units +1/+1 standing there (a tile grant).
- **Ambush Lines** (C, 24): 2 hidden Trap I (5) on your side at the start.
- **Lightning on Water** (B, 25): shock hits (Thunderstorm, Electric skills, Chain Lightning) deal x2 to a Wet unit or one on Deep Water.
- **Unstable Shafts** (A, 26, **proposal**): from round 2, 1 in 4 a round a random slot becomes Unstable Ground for 3 rounds.
- **Reinforcements** (C, 27): CPU side, a 1/1 token every 3 rounds in its nearest free slot.
- **Flash Flood** (A, 28): every 4 rounds a River runs along the bottom row for 1 round (**proposal**: 1 round; "bottom row" read as both front rows unless he meant the player's only: TILES1-8).
- **Sunbaked Stones** (A, 29): by day 2 slots a side are Hot Coal 1.
- **Tar Seep** (A, 30, **proposal**): from round 2 a random empty slot a side becomes Tar, up to 2 a side.
- **Fossil Beds** (B, 31): a dying unit comes back to hand as a Fossil 1 in 4 (**proposal** odds; Unearth's Fossil token rule).
- **Entrenched** (C, 32, **proposal**): CPU units +1 Armor while they have not moved.
- **Fortified Bramble** (C, 32, **proposal**): the CPU bramble has Fortify (Armor 1) (ENG27's Fortify, built).
- **Urchin Barrens** (A, 33, **proposal**): 2 slots a side are Urchin Mines (Spikes with Poison 1).
- **Humid** (B, 34): every unit Wet from round 2 (`wetOnArrive` with the field on).
- **Sinkhole Pool** (A, 35, **proposal**): the centre slot of each side is Deep Water.
- **Light Shafts** (B, 35, **proposal**): each round one random column is lit: swings and shots in it ignore Darkness.
- **Bog** (A, 36): 2 slots a side Poison Pool 1.
- **Lava Spout** (39, changed): its burst column keeps Hot Coal 1 on both sides for 2 rounds (**proposal** rounds).

## 4. Rule reworks in his skill notes

### 4.1 Counterattack (Map 32)
- **Today:** `counterStrike`: once a round (`card.counterRound`), when a Ready unit survives an enemy **melee swing**, it strikes the attacker back with its Attack (a Guardian may take it, `redirectToGuardian`; melee riders via `eng34MeleeHit`). Called from `resolveCombatInner` with the attacker only for a melee swing. `counterHolds` (SKN1): no turn of its own while an enemy faces it, but **with none facing it, it swings at the bramble** (both in `resolveCombatInner`).
- **Change:** (1) it never swings on its own: drop SKN1's bramble swing (`counterHolds` always holds). (2) Without a ranged attack it returns only melee swings from an adjacent attacker (facing, or one column beside it). (3) With a ranged attack (Arrow family, Bolts, spits) it returns fire with that shot at the attacker (`fireShotsOf` aimed at the attacker instead of `arrowTargetOf`); with several, the first in the card's skill order. (4) Shots then call `counterStrike` too. Open: round cap and what ranged return answers (TILES1-2).
- **Tests and goldens that move:** `skn1-2026-11-16.js` (the bramble swing), `sknew2-2026-12-13.js`, `keywords-2026-10-11.js`, `eng9-2026-10-26.js` (Guardian takes the counter), `eng34-2026-11-07.js`, `fz-2026-10-19.js`, `en-2026-10-23.js`, `bal7-2026-10-28.js`, `raid-thorns-rows-2026-10-19.js`. Golden: thornwood-palisade's duels (the one carrier). CPU worth line in `aiGiWorth`. No carrier on Maps 0-20, so the road should not move; re-measure the price.

### 4.2 Cleave (passive) and Sweep N (action) (Map 13)
- **Today:** Cleave N is key `sweep`: its swing also hits the units left and right of the target for N each (`swingExtras` part 'cleave', `sweepStrike` in `resolveCombatInner`; each side rolls its own miss and dodge and carries the melee riders, ENG9). Sweep N is key `sweepWide` (SKNEW2, built today): a passive, its swing also deals N to every other enemy in the target's row. 19 cards carry Cleave.
- **Change:** Cleave becomes a passive with no number that **replaces** the normal swing: the target and both neighbours each take a hit from the swing (how much: TILES1-3). Sweep N becomes an action, `sweepRow {amount}` in `ACTION_KEYS` (not `sweep`, which stays Cleave's data key for saves), so any trigger can use it; the Map 13 keyword "Sweep N" = On Attack: Sweep N, the same hits as today's `sweepWide` (**proposal**: keeps SKNEW2's built behaviour as the keyword). `skill-params` family `sweep` drops its number; both prices re-measured.
- **Tests and goldens that move:** `eng9-2026-10-26.js`, `engprev2-2026-12-08.js` (swing preview), `sknew2-2026-12-13.js`, `eng34-2026-11-07.js`, `inspire2-2026-11-26.js` (Inspiration on side hits), `keywords-2026-10-11.js`, `keywords-2026-10-15p1.js`, `keywords-2026-10-15r.js`, `raid-thorns-rows-2026-10-19.js`, `raid-row-parity-2026-10-19.js`, `scenarios.js`. Golden: the duels of all 19 Cleave carriers (silverback-brawler, gorge-wyrm, boar-rampager, alpha-howler, elderhorn-monarch, fox-warchief ...). **The CPU and the road move** (the CPU's aim preview reads `swingExtras`; Cleave cards are on Maps 0-20): balance-analyst runs the road check.

### 4.3 Statuses as permanent passives (Wet 4, Mighty 16, Dry 19, Blind 35, Fragile 37)
- **Today:** Mighty, Sturdy, Feeble and Fragile are passives that act like their status for good (`attackerDamageFactor`, `defenderDamageFactor`, `fragileNow`) and show as skill chips, not status pips. Dry is a passive (heat Resist built in, no sand blinding, no Sulphur choke). Wet and Blind exist only as statuses (`c.water`, `c.blind`) and, since SKNEW2 today, as **on-hit** skills under the keys `wet` and `blind` (on no card). SKNEW2 also read "Fragile" as Embrittle {when: hit} and renamed the self passive "Frail".
- **Change:** a status passive puts its status on the unit at arrival and it can't be taken off: one `locked` check in the removers (a fire hit and dry weather for Wet, `en20Elements`, `en20DryWeather`; the upkeep tick for Blind; Cleanse, `SK1_CLEANSE`; Shed). Wet passive: always Wet (shock +1 and the Wet chain; Burn never lights). Blind passive: always Blind (a drawback, negative price). Dry passive: as today, plus it can't be Wet (**proposal**). Fragile: the self passive is "Fragile" again (his Map 37 lists Embrittle beside it, so "Fragile (status)" is the self one). The app shows these as pips with a lock look. The names of the on-hit forms: TILES1-5.
- **Tests and goldens that move:** `sknew2-2026-12-13.js` (Wet / Blind on hit), `dec20-skills-2026-11-19.js` (Fragile naming), `skills3b-2026-11-27.js` (tokens beside passives), `scenarios.js` part A for the new keys. Golden: the 10 Dry carriers move only through the "can't be Wet" proposal; Wet and Blind passives have no carrier yet.

### 4.4 Vulnerable and Fragile linear, like Exploit but not used up
- **Today:** Exploit N tokens: +1 a hit, one used per hit (`sk1ExploitUse`, before Armor). Vulnerable tokens (Rend): every hit x2 while any remain, hits spend none, one off per upkeep, cap 3 (`eng50VulnUse`, SKILLS3-9). Fragile passive and Embrittle's Fragile: x2 (`defenderDamageFactor` via `fragileNow`, never x4). Desperado's "2x damage" uses `fragileNow`. All in `computeHitDamage` and `damageCardFlat`.
- **Change:** both become additive at Exploit's place (before Armor, not on Poison / Bleed / Burn ticks): Vulnerable = +1 per token on each hit, tokens not spent by hits (upkeep wear and cap 3 kept, **proposal**); Fragile N = +N on each hit, for good; Embrittle N's Fragile = +1 for N rounds (**proposal**). They stack with each other and with Exploit. Desperado keeps its own x2 (his DESP1-1 rule), taken out of `fragileNow` (**proposal**). Fragile's price leaves the caps (`fragileUse` 0.7 in `bramblewood-budget.js`): an owner call by the project rules (TILES1-6).
- **Tests and goldens that move:** `eng50-2026-11-17.js`, `skills3b-2026-11-27.js`, `dec20-skills-2026-11-19.js`, `engsk1208-2026-12-08.js`, `dn2-2026-10-22.js` (damage mods), `content13-2026-11-18.js`, `bf5-2026-10-21.js`, budget tests that read `fragileUse`. Golden: Rend (2 cards), Embrittle (4), Desperado (3, only if not kept at x2), Vulnerable (1). Rend / Enfeeble are off Maps 0-20, so the road should not move.

### 4.5 Kinship, Esprit, Kin Rally (Maps 13, 24, 19)
- **Today, all three match his lines:** Kinship <Type> X/Y, an always-on aura for one chosen Type (`computeRallyBonuses`, stacks per source); Esprit, +A/+H to itself whenever a Kin ally arrives, played or spawned (`espritFrom`, `espritForArrival`; `espritWho` any); Kin Rally N, the Kin ally that is played gets +N/+N (`trigsOf`: On Ally Played, `filterKin`).
- **Change:** only one gap: Kin Rally fires on played allies, Esprit also on spawned ones. His word for both is "enters", so Kin Rally also fires On Ally Spawn (**proposal**; one more trigger line in `trigsOf`).
- **Tests and goldens that move:** `gi-2026-10-19.js` (Kin Rally), `kin-target-2026-10-18.js`; golden: wolf-pack-runner and rivergate-drummer, only in fights that spawn Kin.

### 4.6 Smoke Bomb lays Smoke (Map 24)
- **Today:** `throwSmokeBomb`: 1 in 2 each round, after the swing order, at a random ally (Smoke status: attacks at it miss 1 in 2, `c.smoke`, the dodge roll in the hit check) or a random enemy (Blind 1 round; Keen Sense and Echolocation shrug it off). Ink and Smoke Screen give the same Smoke status.
- **Change:** same roll and target pool; it lays a 1-round Smoke tile on that slot (`layTile`). The Smoke tile is his rule (can't be targeted by shots; its own attacks miss 1 in 2), cleared by strong wind. Whether the old Smoke status (Ink, Smoke Screen) takes his rule too: TILES1-4.
- **Tests and goldens that move:** `keywords-2026-10-14g.js`, `keywords-2026-10-15c.js`, `bv-2026-10-24.js`; with one Smoke rule also `echo1-2026-12-12.js` (Ink) and `skills-sk3-2026-10-19.js` (Smoke Screen). Golden: smoke-raccoon, skunk-gasser, sea-hare.

### Already settled
- Echolocation: ECHO1 (2026-12-12) made it live again at Map 9 (key `sonar`), so his "decide which" is answered. Sharpen (special or not) is outside this plan.

## 5. Package split (in order; Maps 0-20 first)
All touch `bramblewood-engine.js` and most touch `arena_app.js` and the 12 language packs, so they run one after another (CLAUDE.md). Every package: `docs/workflows/engine.md` checks, a CHANGELOG entry, the full unit tier, a `renderVfxForEvent` / `vfxKindOf` branch for every new event. Sizes: S < 150 lines, M 150-400, L > 400 (engine + app, texts not counted).

| # | Package | Scope | Files | Tests | Size | Texts (12 packs) | Visuals |
|---|---|---|---|---|---|---|---|
| 1 | **TILES1-CORE** | The tile table over EQ floors (`TILE_KINDS`, `layTile` placer and action, fight-long tiles, `once` / `hidden`, the `status` trigger action, the standing-grant hook, Trap folded in and sprung on any entry, wind clears, lava / poison names as aliases). Tiles for Maps 0-20: Deep Water, Hot Coal, Rubble, Mud, High Ground, Confusion Spores, Trap, and Camouflage and Stage (the Map 15 and 19 brambles). | engine; `arena_app.js` (`EQ_FLOOR_ICON`, `EQ_KIND_NAME`, `EQ_FLOOR_TIP`, log lines, board tile marks) | new `tests/tiles1-core-<date>.js`; `equipment-hazards-2026-10-19.js`, `eq2-2026-10-24.js`, `skills-sk2b-2026-10-19.js`; card-matrix (the 3 Trap carriers move: moved units now spring traps) | L | 9 tiles: names, tips, log lines (Hot Coal renamed; Rubble and Trap reworded) | a slot overlay per new tile (art workflow: 7 pictures; Rubble and Trap have looks); clear / convert puffs |
| 2 | **TILES1-FIELDS20** | Gator Channels, Stalactites (caveIn goes), Timberfall, Mud Flats, High Branches, Desert Chill; the orchard trio once TILES1-8 / -9 are answered; pool edits on Maps 1, 6, 8, 13-16, 18, 20; "Briar Garden"; the grade numeral on field rows | engine (`fieldEffects2Tick` branches calling `layTile`; the frost tick by night); `docs/design/field3-2026-12-01.json` then `tools/field3_apply.py`; `arena_app.js` (`FIELD2`, `FIELD_AS`, field art map) | new `tests/tiles1-fields20-<date>.js`; `field3-2026-12-01.js`, `field4-2026-12-03.js`, `biome3-2026-12-06.js`, `maps3-2026-12-13.js`, `field-effects-2026-10-16.js` | M | 6-9 fields: name, short, text, Codex | 6-9 field pictures; one `fieldTick` look each |
| 3 | **TILES1-CLEAVE** | 4.2: Cleave replaces the swing, Sweep N the action | engine (`swingExtras`, `sweepStrike`, `ACTION_KEYS`, CPU worth); `skill-params.json`, `skill-costs.json` (re-measure), `skill-delivery.json`; `arena_app.js` registry | the 4.2 list; card-matrix golden (19 carriers, explained); **road check** (the CPU moves) | M | Cleave, Sweep: label, description, Codex | none new (side hits and `sweepWide` exist) |
| 4 | **TILES1-STATUS** | 4.3 status passives with locked pips (Wet, Dry, Mighty now; Blind and Fragile ride the same lock); 4.5 Kin Rally on spawns; tile skills Spore Burst (8) and Mudslinger (17); **Lure** (owner 12-13 17:45, Map 14: a Taunt kind limited to the enemy facing it, lit in Darkness; docs/design/nature-pass-2026-12-13.md) | engine; `skill-params.json` (the `layTile` family; Wet / Blind kinds), `skill-costs.json`, `skill-delivery.json`; `arena_app.js` (registry, `SKILL_ICON`, status pips near `STATUS_CHIP_SLOTS`) | new `tests/tiles1-status-<date>.js`; the 4.3 and 4.5 lists; `scenarios.js` part A | M | 2 skills + 5 passives: label, description, Codex | lock look on pips; one "lay a tile" throw shared by every tile skill |
| 5 | **TILES1-TILES40** | Ice Slick (new rule; the slide kept for Ice Floes), Permafrost, Paralysis Powder, Spikes / Urchin Mine, Acid Slime, Web, Unstable Ground, Putrid Remains, Tar + Sticky, Smoke, Snare, River, Cramped (Map 34 bramble); fire turns Tar / Web to Hot Coal, fire melts ice | engine; `arena_app.js` | new `tests/tiles1-tiles40-<date>.js`; `equipment-hazards-2026-10-19.js` (the frost-slick card's ice changes rule); card-matrix | L | 13 tiles + Sticky | 13 tile overlays; melt and catch-fire looks |
| 6 | **TILES1-SKILLS40** | Tile skills of Maps 21-40 (Snare, Frost Slick, Slime Trail, Flood, Urchin Mine, Undermine, Caltrops, Firebrand, Tar Spit, Putrid, Web Weaver, Powder Patch, Venom Pool, Permafrost, Wall of Fire; Trap II / III as data); 4.6 Smoke Bomb | `skill-params.json`, `skill-costs.json` (4-round rule, then the pipeline's measures), `skill-delivery.json`; engine (Smoke Bomb, Wall of Fire's row); `arena_app.js` registry and icons | new `tests/tiles1-skills40-<date>.js`; the 4.6 list; card-matrix | M (mostly data) | 15 skills (+ Trap II / III names): label, description, Codex | the shared throw, tinted per tile |
| 7 | **TILES1-REWORK40** | 4.1 Counterattack; 4.4 linear Vulnerable / Fragile (after TILES1-2 and TILES1-6) | engine; `bramblewood-budget.js` (`fragileUse`, only with the owner's call); `skill-costs.json`; `arena_app.js` texts | the 4.1 and 4.4 lists; card-matrix golden | M | Counterattack, Vulnerable, Fragile, Embrittle | a return-fire shot look (the counter look exists) |
| 8 | **TILES1-FIELDS40** | The 17 new fields of Maps 21-40, Lava Spout leaves Hot Coal, the grades (Spring Rain II's new parameter, "Darkness II" for Pitch Black, Hail II after TILES1-7), pool edits; only maps that have fights (the rest wait for SKMAP2-CARDS) | as package 2 | new `tests/tiles1-fields40-<date>.js`; as package 2 | L | 17 fields + grade names | 17 field pictures; `fieldTick` looks |
| 9-10 | TILES1-BRAMBLE20, TILES1-BRAMBLE40 | The brambles: section 7.3 | | | | | |
| - | TILES1-EVENT (parked) | Quicksand tile, Cage, Thorn Bloom, Chaos, Minecart: no Map 0-40 field, skill or bramble makes them | | | | | |

Maps 0-20 are complete after packages 1-4. Gates: package 1 uses TILES1-1's default; 2 needs TILES1-8 / -9 for the orchard only; 3 needs TILES1-3; 4 needs TILES1-5; 6 needs TILES1-1 and -4; 7 needs TILES1-2 and -6; 8 needs TILES1-7 and -8. Packages 2, 3 and 8 move the road (balance-analyst's road check); 1 and 4 may (Trap, Wet on wet maps).

## 6. Decisions (only where his notes leave a real choice)
Shape of `docs/decisions.json` items. Not written to `decisions.json`. Already answered elsewhere: Echolocation (ECHO1). Bramble choices (TILES1-10, -11) come from section 7.

```json
[
{"id": "TILES1-1", "status": "YET", "kind": "Decide", "area": "Skills", "group": "game", "asked": "2026-12-13", "source": "TILESPLAN1", "title": "Tile skills: when, where, how long", "body": "Your notes say what each tile does and that most skills make 1 tile (specials a row of 1-3), but not when a skill lays it, on which slot, or for how long.", "options": ["a) The plan's table: On Play, On Hit or On Death, mostly on the enemy slot facing it; skill tiles last 3 rounds, field tiles all fight.", "b) All on play, on the enemy slot facing it, 3 rounds.", "c) Another rule (tell me)."], "default": "a"},
{"id": "TILES1-2", "status": "YET", "kind": "Decide", "area": "Battle rules", "group": "game", "asked": "2026-12-13", "source": "TILESPLAN1", "title": "Counterattack: round cap and return fire", "body": "New Counterattack never swings on its own and returns attacks. Open: how often, and what its ranged return answers.", "options": ["a) Once a round. No ranged attack: it answers an adjacent melee swing with its swing. With one: it answers any swing or shot that hits it with its first ranged attack.", "b) As a, but every attack (no round cap).", "c) As a, but the ranged return answers shots only; melee swings still get its swing."], "default": "a"},
{"id": "TILES1-3", "status": "YET", "kind": "Decide", "area": "Skills", "group": "game", "asked": "2026-12-13", "source": "TILESPLAN1", "title": "Cleave: how hard the side hits are", "body": "Cleave becomes the passive that replaces the normal swing: it hits the target and both neighbours. 19 cards carry Cleave; their prices and the road move either way.", "options": ["a) Full Attack on each of the three.", "b) Full Attack on the target, half (rounded once) on each side.", "c) Another split (tell me)."], "default": "a"},
{"id": "TILES1-4", "status": "YET", "kind": "Decide", "area": "Battle rules", "group": "game", "asked": "2026-12-13", "source": "TILESPLAN1", "title": "Smoke: one rule or two", "body": "Your Smoke tile: can't be targeted by shots, its own attacks miss 1 in 2. Today's Smoke status (Ink, Smoke Screen) is the opposite: attacks at it miss 1 in 2.", "options": ["a) Two rules: the tile is Smoke; the old status keeps its rule under a new name (Haze).", "b) One Smoke: Ink and Smoke Screen take the tile's rule too (Ink loses most of its use against melee)."], "default": "a"},
{"id": "TILES1-5", "status": "YET", "kind": "Decide", "area": "Skills", "group": "game", "asked": "2026-12-13", "source": "TILESPLAN1", "title": "Wet, Blind, Fragile: the bare name is the permanent status", "body": "Your notes make Wet, Dry, Blind, Fragile and Mighty permanent status passives. Today's package SKNEW2 built Wet and Blind N as on-hit skills (on no card) and called the self Fragile 'Frail'.", "options": ["a) The bare names are the permanent passives; the on-hit forms stay as kinds named Soaking N and Blinding N; Embrittle stays the on-hit Fragile.", "b) The bare names are the passives; the on-hit Wet and Blind are retired."], "default": "a"},
{"id": "TILES1-6", "status": "YET", "kind": "Decide", "area": "Balance", "group": "game", "asked": "2026-12-13", "source": "TILESPLAN1", "title": "Fragile's price once it is linear", "body": "Fragile becomes +N damage on each hit taken (was x2). Its price sits in the budget formula (fragileUse 0.7 on the caps), and budget constants change only with your call.", "options": ["a) Price Fragile as a measured (negative) skill and retire fragileUse.", "b) Keep fragileUse 0.7 on the caps."], "default": "a"},
{"id": "TILES1-7", "status": "YET", "kind": "Decide", "area": "Maps", "group": "game", "asked": "2026-12-13", "source": "TILESPLAN1", "title": "Field grades and the damage cap", "body": "Grades (II, III) are stronger forms. The settled cap: a field that hits every unit deals 1 a unit a round. Most grades already raise reach (more units, higher odds). Hail II is the one that would need 2.", "options": ["a) A grade raises reach, never the per-unit tick: Hail II = Hail plus 1 Freeze counter on one unit a side each round.", "b) A grade may raise the tick: Hail II = 2 to every unit."], "default": "a"},
{"id": "TILES1-8", "status": "YET", "kind": "Decide", "area": "Maps", "group": "game", "asked": "2026-12-13", "source": "TILESPLAN1", "title": "Field rules your notes leave open", "body": "No rule given for: Windfall, Harvest Moon, Ice Floes, Unstable Shafts, Tar Seep, Entrenched, Fortified Bramble, Urchin Barrens, Sinkhole Pool, Light Shafts; the odds of Stalactites, Timberfall, Fossil Beds; whether '2 slots' means a side; Flash Flood's 'bottom row'.", "options": ["a) The plan's proposals (section 3): '2 slots' = 2 a side on mirrored columns; Flash Flood on both front rows.", "b) You write them; the fields wait."], "default": "a"},
{"id": "TILES1-9", "status": "YET", "kind": "Decide", "area": "Maps", "group": "game", "asked": "2026-12-13", "source": "TILESPLAN1", "title": "Windfall: the name is taken", "body": "A built rule is already called Windfall (both sides +1 Lumber after a storm round, on the windy maps up to Map 20). Your orchard field (Map 11) uses the name.", "options": ["a) The orchard field is Windfall; the old rule becomes Storm Harvest.", "b) The orchard field is Fallen Fruit; the old rule keeps Windfall."], "default": "a"},
{"id": "TILES1-10", "status": "YET", "kind": "Decide", "area": "Battle rules", "group": "game", "asked": "2026-12-13", "source": "TILESPLAN1", "title": "Which slots face a bramble", "body": "Several brambles act on 'the unit facing it', 'the slot in front', '2 slots in front' or 'your 2 middle slots'. A bramble has no slot of its own.", "options": ["a) The centre slot (0) faces it; its 2 front slots are 0 and +1.", "b) Its 2 front slots are -1 and +1 (the centre's neighbours).", "c) The centre slot and one beside it, picked by the fight's seed."], "default": "a"},
{"id": "TILES1-11", "status": "YET", "kind": "Decide", "area": "Cards", "group": "game", "asked": "2026-12-13", "source": "TILESPLAN1", "title": "Bramble rules your list leaves open", "body": "Open: Hardy N on a bramble; Leech, Echolocation and Kin Rally on a bramble; when Bone Pit's Excavate digs; two different effects both named Toll.", "options": ["a) The plan's proposals (section 7): Hardy N = N Shield at the start; Excavate on round 1; Toll Bridge's reads Bridge Toll; Leech, Echolocation and Kin Rally as written there.", "b) You write them; those brambles wait."], "default": "a"}
]
```


## 7. Brambles (his list of 17:26, design step 5 in progress)
Input: `/home/claude/brambles-1213.txt`. Brambles are the castles in `canonical/characters.json` (48, plain Bramble = `castle`). His Health numbers are kept as given (his rule: plain Bramble 30 = all Health; effects cost Health, drawbacks add it). ! = drawback, ~ = strong effect with a cost, R = reward bramble (not placed on a map). BACK entries are not repeated.
Engine column: **E** a built bramble effect (`newPlayer` reads `chEffects`; `castleRoundActions`), data only · **E+** the rule is built (a Fortify / Unfortify part, ENG27) and the bramble needs one key to switch it on · **S** a built unit skill, run by the bramble through one shared hook (below) · **T** lays a tile at the start (needs `layTile`, package 1) · **F** a built field rule, for its own side only · **N** a new rule. "Its front" = which slots face the bramble: TILES1-10.

### 7.1 Every bramble
| Map | Bramble | Exists or new | His Health | His effect | Engine | Relies on |
|---|---|---|---|---|---|---|
| 0 | Bramble | exists | 30 | (none) | E: none | - |
| 0 | Village Green | exists | 22 | Hardy 2 | N: Hardy for a bramble (rule not given; proposal: N Shield at the start, Fortify's shield part) | - |
| 0 | Outskirts Watchtower | exists | 24 | First Strike 3 | E: `firstUnitAtkBonus` 3 | - |
| 1 | Thorn Cage | exists | 26 | Thorns 3 | E: `castleThorns` | - |
| 1 | Hedgerow Burrow | exists | 24 | Hardy 1 + Thorns 1 | N: Hardy (as Village Green) + `castleThorns` | - |
| 2 | Herb Garden | new | 24 | Regenerate 3 | E: `castleRegen` | - |
| 2 | Herb Refinery | exists | 20 | each round heal 3 / deal 2 / +1 Lumber | E: `herbRefinery` {3, 2, 1} (today 5 / 4 / 3) | - |
| 3 | Shell Fort | new | 24 | Armor 1 | E+: `hqArmor` (Fortify's Armor part) | - |
| 3 | Lighthouse | exists | 22 | Arrow 2 + Illuminate | S: `castleBolt` 2 + Illuminate | Illuminate; Darkness |
| 3 | Driftwood Shack | exists | 24 | Starting Lumber 3 | E: `startGold` 3 | - |
| 4 | Reed Raft | exists | 24 | Tide (Tide units +1/+0 at Flood) | N: an aura on Tide units at Flood | Tide field |
| 4 | Willow Hut | exists | 22 | Slow Enemy 2 | E: `enemyWaitBonus` | - |
| 5 | Gull Rookery | exists | 24 | Flyer Boost 2 | E: `flyerAtkBonus` | - |
| 5 | Archer's Roost | new | 21 | Arrow 3 | E: `castleBolt` 3 | - |
| 6 | Mudbank Den | exists | 24 | Ambush 3 | S: Ambush from the bramble | Ambush; its front (TILES1-10) |
| 6 | Bog Stilt-House | exists | 22 | Regenerate 2 + Poisonous 1 | S: `castleRegen` + Poisonous (Poison Barbs on its hitters) | Poisonous |
| 7 | Leech Pit | exists | 22 | Thorns 2 + Leech | S: `castleThorns` + Leech (bramble rule not given) | Leech |
| 7 | Sunken Chapel | exists | 24 | Night Watch (+1/+0 at night) | N: +1/+0 to your units at night | day / night |
| 8 | Mushroom Ring | exists | 23 | Spore Burst every 2 rounds | S: Spore Burst every 2 rounds | Spore Burst; Confusion Spores |
| 8 | Spore Tower | exists | 22 | Sleep Powder every 3 rounds | S: Sleep Powder every 3 rounds | Sleep Powder |
| 8 | Rotting Stump ! | new | 40 | Decay (-1 HP a round) | N: the bramble loses 1 a round (drawback) | - |
| 9 | Bat Roost | exists | 23 | Echolocation | S: Echolocation (bramble rule not given) | Echolocation; Darkness |
| 9 | Crystal Grotto | exists | 20 | Prism Arrow 2 (target + one beside) | N: `castleBolt` 2 that also hits one beside | - |
| 10 | Bramble Den | exists | 22 | Tangle (unit facing it Bound each round) | S: Bound on the unit facing it each round | Strangle {hold: bind}; its front |
| 10 | The Gnawed Larder | exists | 18 | Feed x3 | E: `feed` 3 | - |
| 11 | Farmstead | exists | 22 | +1 Lumber every 2 rounds | E: `castleLumberEvery` 2, amount 1 (today 3) | - |
| 11 | Wasp Tree | new | 22 | Poison Dart 1 each round | S: Poison Dart 1 each round | Poison Dart |
| 11 | Wasp Cottage ~ | new | 32 | Wasp Nest (2 to a random unit, either side) | N: 2 to a random unit, either side, each round | Wasp Nest field (same rule) |
| 12 | The Logjam | exists | 20 | Slow Enemy 3 | E: `enemyWaitBonus` 3 | - |
| 12 | Redwood Lookout | new | 23 | High Ground (2 slots in front) | T: High Ground on its 2 front slots | High Ground; its front |
| 13 | Mangrove Stilts | exists | 22 | Regenerate 2 + Tide | N: `castleRegen` + the Tide aura (Reed Raft) | Tide field |
| 13 | Otter Holt | exists | 23 | Kinship 1 (Otters) | S: Kinship 1 (Otter) from the bramble | Kinship |
| 14 | Pearl Grotto | new | 22 | Pearl Bed | S: Pearl Bed | Pearl Bed |
| 14 | Drowned Bellhouse | exists | 23 | Toll (every 3 rounds, units facing it Frightened) | S: Frightened on the units facing it every 3 rounds | Fright; its front |
| 15 | Hidden Nest | exists | 22 | Spawn (two 1/1 Hatchlings round 2, then every 4) | E: `castleSpawn` {2, 4, count 2} (today 3) | Spawn |
| 15 | Coral Spire | exists | 22 | Herbalist + Regenerate 1 | S: Herbalist + `castleRegen` 1 | Herbalist |
| 15 | Reef Shelf | exists | 24 | Camouflage (2 slots in front) | T: Camouflage on its 2 front slots | Camouflage; its front |
| 16 | Plains Terrace | exists | 23 | Tall Grass (your Stealth units first, Pounce +2) | F: Tall Grass for your side only | Tall Grass field |
| 16 | Hunter's Blind | new | 22 | Sleep Dart 1 every 2 rounds | S: Sleep Dart 1 every 2 rounds | Sleep Dart |
| 17 | Acacia Kraal | exists | 22 | Starting Lumber 1 + First Strike 3 | E: `startGold` 1 + `firstUnitAtkBonus` 3 (as today) | - |
| 17 | Ant Hill | new | 20 | Swarm (1/1 Ant each round, max 4) | E+: `castleSpawn` every round + a cap of 4 (new param) | Swarm |
| 18 | Canopy Bower | exists | 22 | Habitat Bonus (Rainforest/Savanna +1/+2) | E: `habitatBonus` (as today) | - |
| 18 | Bola Perch | new | 22 | Bola | S: Bola | Bola |
| 19 | Trapper's Hut | new | 24 | Trap (2x Trap I at start) | T: 2 Trap I on the enemy's empty slots at the start | Trap |
| 19 | Kin Lodge | new | 22 | Kin Rally | S: Kin Rally (bramble rule: proposal +1/+1 to a played unit that shares a Type with one on your field) | Kin Rally |
| 19 | The Stage | new | 22 | Stage (slot in front gives Encore) | T: Stage on its front slot | Stage; its front |
| 20 | The Last Oasis | exists | 24 | Oasis (ignore Scorching and Sandstorm) | N: your units are spared by Scorching and Sandstorm | Scorching; Sandstorm |
| 20 | Mirage Spire | new | 22 | Mirage (1/1 Illusion each round) | F: Mirage for your side only | Mirage field |
| 21 | Wolf Den | new | 19 | Spawner (2/2 Wolf with Pack every 3 rounds) | E: `castleSpawn` a 2/2 Wolf with Pack every 3 (a new token) | Pack |
| 21 | Wolfsbane Lodge | exists | 22 | Pack Howl + Regenerate 1 | S: Pack Howl + `castleRegen` 1 | Pack Howl |
| 22 | Frost Cairn | new | 22 | Ice Bolt 1 | S: Ice Bolt 1 | Ice Bolt |
| 22 | Ice Shelf | new | 24 | Frost Slick (2 slots in front) | T: Ice Slick on its 2 front slots | Ice Slick; Frost Slick; its front |
| 23 | Tidewall Fort | exists | 24 | Tide Armor (Tide units +1 Armor) | N: Tide units +1 Armor | Tide |
| 23 | Flooded Cellar ! | new | 40 | your 2 middle slots are Deep Water | T: Deep Water on your 2 middle slots (drawback) | Deep Water; its front |
| 24 | Smokehouse | new | 24 | Smoke Bomb | S: Smoke Bomb | Smoke Bomb rework; Smoke tile |
| 24 | Scout Tent | new | 24 | Spotter | S: Spotter | Spotter |
| 24 | Open Gate ! | new | 42 | your first unit each round +1 Wait | N: your first unit each round +1 Wait (drawback) | - |
| 25 | Storm Spire | new | 21 | Electric Bolt 2 (double in Thunderstorm) | S: Shock Bolt 2, x2 in a Thunderstorm | Electric Bolt; Thunderstorm |
| 25 | Wrecked Ferry | exists | 24 | +2 Lumber every 3 rounds | E: `castleLumberEvery` 3, amount 2 (today 3) | - |
| 26 | Collapsed Mine | exists | 24 | Mining (+1 Stone every 2 rounds) | E+: the Lumber tick paying Stone, every 2 | Mining |
| 26 | Whetstone Rise | exists | 20 | Sharpen 1 | E: `unitAtkBonus` 1, shown as Sharpen 1 | Sharpen |
| 26 | Powder Store ! | new | 40 | Volatile (double fire damage; explodes for 3 on your units below half HP) | N: x2 fire damage; bursts for 3 on your units below half Health (drawback) | fire damage |
| 27 | War Drum | new | 22 | Hasten | S: Hasten | Hasten |
| 27 | Banner Knoll | exists | 23 | Leader Boon | E: `leaderBoon` | - |
| 27 | Volley Wall | new | 18 | Volley 1 | S: Volley 1 | Volley |
| 28 | Cliff Dwelling | new | 22 | Build (0/4 Wall every 3 rounds) | E: `castleSpawn` a 0/4 Wall every 3 (Build's Palisade) | Build |
| 28 | Wind Arch | new | 23 | Tailwind (your Flyers always Quick) | N: your Flyers always Quick | Quick |
| 29 | Ember Kiln | new | 21 | Fire Bolt 2 | S: Fire Bolt 2 | Fire Bolt |
| 29 | Chilli Brazier ~ | new | 30 | Fire Bolt 3, takes 1 each upkeep | S: Fire Bolt 3 + the bramble loses 1 a round | Fire Bolt |
| 30 | Tar Cauldron | new | 22 | Tar Spit | S: Tar Spit | Tar Spit; Tar |
| 30 | Mammoth Mire ! | new | 38 | Mired (your front units Sticky) | N: your front units Sticky (drawback) | Tar's Sticky |
| 31 | Bone Pit | new | 24 | Excavate | S: Excavate (when: proposal round 1) | Excavate |
| 31 | Vulture Roost | new | 22 | Carrion (any death: your newest Flyer +1/+1) | S: Carrion for your newest Flyer | Carrion |
| 32 | Ballista Keep | exists | 18 | Arrow 2 + Aimed Bolt 6 | E: `castleBolt` 2 (today 4) + `aimedBolt` 6 | - |
| 32 | Watchtower | new | 23 | Counterattack (Arrow 2) | N: returns fire with Arrow 2 at a unit that hits it | Counterattack rework (4.1) |
| 32 | Beacon Fire ! | new | 42 | enemy units deal +1 to it | E+: `hqVulnerable` 1 (Unfortify's part) | - |
| 33 | Urchin Garden | new | 24 | Urchin Mine x2 | T: 2 Urchin Mines at the start | Urchin Mine |
| 33 | Kelp Bed | new | 23 | Roots (unit facing it Webbed each round) | S: Webbed on the unit facing it each round | Web; its front |
| 34 | Spider Hollow | new | 24 | Web Weaver | S: Web Weaver | Web Weaver; Web |
| 34 | Overgrown Ruin ! | new | 38 | Cramped (your front units Recoil 1) | T: Cramped on your front slots (drawback) | Cramped |
| 35 | Sinkhole Shrine | new | 24 | Light Shaft | F: Light Shafts for your side (proposal) | Light Shafts field |
| 35 | Nursery Pool | new | 22 | Spawn (1/1 Baby every 3 rounds) | E: `castleSpawn` a 1/1 Baby every 3 | Baby (placeholder) |
| 36 | Trojan Horse | exists | 20 | Spawn (three 2/1 Raiders round 3) | E: `castleSpawn` (as today) | - |
| 36 | Moat | new | 23 | Flood | S: Flood | Flood; Deep Water |
| 37 | Glacier Bastion | new | 24 | Armor 1 + Chill (attackers gain a freeze counter) | N: `hqArmor` 1 + Chill: its attackers get a Freeze counter | Freeze |
| 38 | Avalanche Ledge | new | 20 | Avalanche 2 on round 4 | S: Avalanche 2 on round 4 | Avalanche |
| 38 | Silent Summit ! | new | 40 | Quiet (your units can't double) | F: Quiet Contemplation for your side only (drawback) | Quiet Contemplation |
| 39 | Brazier Wall | new | 20 | Wall of Fire round 3 | S: Wall of Fire on round 3 | Wall of Fire; Hot Coal |
| 39 | Ashen Bastion | exists | 22 | Immolation 1 | S: Immolation 1 | Immolation |
| 40 | Caldera Fortress | new | 20 | Spitfire | S: Spitfire | Spitfire |
| 40 | Warlord's Banner | new | 20 | War Banner + Leader Boon | N: War Banner (Map 27 special, not built) + `leaderBoon` | War Banner |
| R | Gannet Ledge | exists | 22 | Dive (Flyers' first attack each fight +2) | N: your Flyers' first attack each fight +2 | Dive |
| R | Lantern Warren | exists | 22 | Illuminate + Flyer Boost 1 | S: Illuminate + `flyerAtkBonus` 1 | Illuminate |
| R | Mossy Stump | exists | 26 | Moss (the bramble heals 1 each round) | N: Repair 1 a round (a bramble is never healed, EN8) | Rebuild |
| R | Mossbed Hollow | exists | 22 | Soft Landing (first killing hit on your first unit leaves it at 1) | N: the first killing hit on your first unit leaves it at 1 | - |
| R | Crab Burrow | exists | 24 | Pinch 2 (attacker takes 2, -1 Attack for the round) | E+: `castleThorns` 2 + Daunt 1 on the attacker | Daunt |
| R | Clam Farm | exists | 20 | Pearl Bed + Armor 1 | S: Pearl Bed + `hqArmor` 1 | Pearl Bed |
| R | Otter Dam (Otter faction) | new | 22 | Dam (2 enemy slots facing it are Deep Water; your Otters swim) | T: Deep Water on 2 enemy slots facing it; your Otters are Swimmers | Deep Water; its front |
| R | Hummingbird Bower (Hummingbird faction) | new | 22 | Nectar (most wounded Flyer heals 2 and is Quick each round) | N: your most wounded Flyer heals 2 and is Quick each round | Quick |
| R | Bandit Hideout (Bandits 15+) | new | 22 | Pickpocket (steal 1 Lumber every 3 rounds) | S: Pickpocket 1 every 3 rounds | Pickpocket |
| R | Toll Bridge (Bandits 15+) | new | 20 | Toll (enemy's first card each round costs 1 more) | N: the enemy's first card each round costs 1 more | - |
| R | Apiary | new | 22 | Swarm (1/1 Flying Bee every 3 rounds) | E: `castleSpawn` the Bee Swarmling every 3 | Swarm |
| R | Scarecrow Field | new | 26 | Scare (enemy Flyers facing it Frightened every 2 rounds) | S: Frightened on enemy Flyers facing it every 2 rounds | Scare; its front |
| R | Ancient Monolith | new | 20 | Amplifier (units next to the middle slot +1 on each skill number) | S: Amplifier for the units beside the middle slot | Amplifier; its front |
| R | Gambler's Den ~ | new | 30 | Gamble (each round, 1 in 2 chance of +1 Lumber, otherwise -1 HP) | N: 1 in 2 a round: +1 Lumber, else the bramble loses 1 | - |
| R | Paper Lantern Fort ! | new | 44 | Flammable (double fire damage; fire tiles spread onto your slots) | N: x2 fire damage; fire tiles spread onto your slots (drawback) | Hot Coal |

### 7.2 Totals
- **106 brambles** in his list: **48 exist** (all 48 of `characters.json`; each gets his Health and effect) and **58 new**. On Maps 0-40: 91 (Maps 0-20: 48 = 33 exist + 15 new; Maps 21-40: 43 = 9 exist + 34 new). Reward-only: 15 (6 exist + 9 new, 4 of them faction: Otter Dam, Hummingbird Bower, Bandit Hideout, Toll Bridge). The coordinator's count (56 new: 46 + 14) differs: his file gives 49 new on maps and 9 new rewards; plain Bramble is marked NEW at Map 0 but exists (`castle`).
- **Effects:** E 24, E+ 5, S 40, T 9, F 4, N 24. Maps 0-20 alone: E 15, E+ 2, S 16, T 4, F 2, N 9.
- **The new rules (N), grouped:** Hardy (2 brambles; rule not given), the Tide aura (Reed Raft, Mangrove Stilts, Tidewall Fort), Night Watch, a self-damage tick (Rotting Stump, Chilli Brazier, Gambler's Den), Prism Arrow, Wasp Nest (same rule as the field), Oasis, Open Gate, x2 fire (Powder Store, Paper Lantern Fort), Flyers Quick (Wind Arch, Hummingbird Bower), Mired, the bramble's return fire (Watchtower), Chill, War Banner, the Flyers' first-hit bonus (Gannet Ledge), Moss (as Repair: a bramble is never healed, EN8), Soft Landing, Toll Bridge's card tax.
- **Health:** 37 of the 48 existing brambles change Health against `characters.json`. Several of his effect numbers are the values from before ENG24's +2 (Herb Refinery 3 / 2 / 1 was ENG24's 5 / 4 / 3; Farmstead +1 Lumber; Hidden Nest 2 Hatchlings): kept as given; card-data should confirm he means them.
- Two different effects are both named Toll (Drowned Bellhouse: Fright; Toll Bridge: a card tax): TILES1-11.

- **Addendum 12-13 17:42 (5 weak starter brambles, Maps 0-8):** Twig Pile 12 (none), Hollow Log 14 Thorns 1, Sandcastle 10 Armor 1 (new rule: -2 HP each time the Tide floods), Bird's Nest 10 Spawn (one 1/1 Chick on round 3), Toadstool Patch 10 Poison Bolt 1 at a random enemy each round. All new; 4 effects exist (Thorns, Armor, the S hook's Spawn and Poison Bolt), 1 new rule. Totals now **111 brambles, 63 new** (54 on maps). They go in TILES1-BRAMBLE20.

### 7.3 How the brambles fit the package split
- **One shared hook first** (in TILES1-BRAMBLE20): `chEffects.skills = [{skill, n, first, every}]`, run at the round start from a stand-in that never touches the board (the pattern `fireOnSacrifice` already uses: "actions that hit enemies or pay resources work"), aimed from its front. It carries all 40 S rows, so most brambles become data in `characters.json` plus texts. Start tiles (T) call `layTile` once at the fight's start; F rows set the field rule for one side.
- **TILES1-BRAMBLE20** (after packages 1-4; card-data workflow for `characters.json`, engine for the hook and the 9 Maps 0-20 N rules): the 48 Maps 0-20 brambles. Needs Camouflage and Stage (moved into package 1), High Ground, Trap, Spore Burst (package 4). Size M; texts: about 31 new effect lines (the S, T, F and N rows; E rows reuse built lines with new numbers) in 12 packs (`brambleEffectText` in the app); art: 15 new bramble pictures (art workflow).
- **TILES1-BRAMBLE40** (after packages 5-8): the 43 Maps 21-40 brambles and the 15 rewards (rewards wait for their grant places: factions, Bandits from Map 15). Needs Ice Slick, Deep Water, Tar / Sticky, Urchin Mine, Cramped, the tile skills of package 6, the Counterattack rework (Watchtower) and the Light Shafts field. Size M-L; about 46 new effect lines; 43 new pictures.
- New bramble Health and effects change every road fight that uses those brambles: balance-analyst runs the road check after each bramble package.

