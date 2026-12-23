# Roguelite basic system v0.2: artefacts and activities (2026-12-23)

Package OWNER1223-ROGUE2. The owner's spec: "Roguelite — Basic System v0.2" in `owner-picks-2026-12-23.md`. Built in `bramblewood-rogue.js` (ROGUE7 block), shown in the Expedition screens (`arena_app.js` ROGUE2_UI), tested by `tests/rogue2-2026-12-23.js`. Names, wording and the readings below are Claude's (decision ROGUE7-1, DONE, reversible).

## 1. What changed for the player
- **Artefacts** replace relics: 111 in five tiers, each with a rarity colour, a tier and a target. The 24 old relics are among them (same ids, so saves and the Ledger keep them).
- **Six activities.** The Laboratory, Forge, Altar and Temple join the map, the Campfire and the Shop (the Peddler) change.
- **Map:** an act's three event places now hold three different stops out of Event, Laboratory, Forge, Altar and Temple. So the battles a path walks stay as tuned: median 7, range 3-9. A run saved before keeps its old map and camp.

## 2. Where artefacts come from
| Source | How many | Tier odds (T1..T5, %) |
|---|---|---|
| A boss | pick 1 of 3 | the next act's row |
| The Peddler | 1 for sale (80 / 110 / 150 / 200 / 260 Shells by tier) | the act's row |
| Laboratory Reagent, Altar Blessing / Offering | 1 | the act's row |
| Altar Blood Price | 1 | the next act's row |
| Altar Meltdown | one you hold becomes one a tier higher | |

Odds rows: Act 1 62/28/9/1/0 · Act 2 30/40/22/7/1 · Act 3 10/28/35/21/6 · after Act 3 0/15/35/35/15. When a tier runs dry (all held), the nearest tier gives one.

## 3. The effect language (one for artefacts, fields and activity gifts)
| Target | Effects |
|---|---|
| Deck properties | army floor (minimum deck size, 12 at least), card picks, copies, a new card, skip pay |
| Bramble | max Health, heal, Armour (each hit on it smaller, capped at 3), Shield at each fight's start, heal after each win, Rest heals more, Wildpaths bramble perks |
| Cards in the deck | army-wide Attack / Health / skills by filter (every card, Flyers, ground units, free cards (cost 0), costly cards (cost 2+), cards with a skill), levels, Wildpaths unit perks |
| The player | Shells, Peddler prices, Shells after each win, starting Lumber, opening cards, more activity options, the next fight's deck |
| Field effects | Day or Night every fight, no mist or dark, no wind, the Tide always in, field kinds on your side or the foe's (engine FIELDKINDS1, `rules.fieldKinds`), the foe's bramble weaker, the foe's opening hand smaller |

Every effect goes through an existing hook: card patches baked into the run copies (`expeditionArmyDeck`), the fight's rules (`fightRules` + `BramblewoodRogue.fieldRules`), the deal (`expeditionDeal`: `hqArmor`, `hq.shield`, Lumber, draws) and the Wildpaths perks (`applyPerkRanks`). No engine change.

## 4. The artefacts (111: T1 33, T2 27, T3 22, T4 17, T5 12)
| # | Artefact | Tier | Rarity | Target | Effect |
|---|---|---|---|---|---|
| 1 | Traveller's Purse | T1 | starter | player | +5 Shells a fight. |
| 2 | Lucky Acorn | T1 | starter | player | +40 Shells now |
| 3 | Garden Twine | T1 | starter | bramble | Bramble +4 max Health |
| 4 | Smooth Pebble | T1 | starter | deck | Skipping a card pays 10 more |
| 5 | Tin Kettle | T1 | starter | bramble | Rest heals 5 more |
| 6 | Seed Pouch | T1 | starter | deck | A random card from this act joins |
| 7 | Old Map | T1 | common | player | See the next fight's deck. |
| 8 | Mossy Stone | T1 | common | bramble | Heal 3 after each fight. |
| 9 | Bark Skin (Wildpaths perk, rank 1) | T1 | common | cards | First unit each fight: Armor 1. |
| 10 | Thornbite (Wildpaths perk, rank 1) | T1 | common | cards | Bleed hits add +1 Bleed. |
| 11 | Wolf Tooth | T1 | common | cards | Free cards: +1 Health |
| 12 | Feather Charm | T1 | common | cards | Flyers: +1 Health |
| 13 | Bark Cup | T1 | common | bramble | Heal 15 now |
| 14 | Warm Ember | T1 | common | cards | +1 level to 2 random cards |
| 15 | Shell Necklace | T1 | common | player | Peddler prices −10% |
| 16 | Root Staff | T1 | common | cards | Ground units: +1 Health |
| 17 | Pinecone Charm | T1 | common | bramble | Your bramble starts each fight with 3 Shield |
| 18 | Dewdrop Vial | T1 | common | bramble | Heal 6 now; Heal 2 after each win |
| 19 | Hornbeam Club | T1 | common | cards | Guardians: +2 Health |
| 20 | Prickly Bur | T1 | common | cards | Cards with Thorns: gain Thorns 1 |
| 21 | Deep Foundations (Wildpaths perk, rank 3) | T1 | uncommon | bramble | Bramble starts with +2 Health per rank. |
| 22 | Light Feet (Wildpaths perk, rank 1) | T1 | uncommon | cards | First Speed 2 unit ignores its Wait. |
| 23 | Bramble Storm (Wildpaths perk, rank 1) | T1 | uncommon | cards | Cleave side hits: +1. |
| 24 | Pollen Drift (Wildpaths perk, rank 2) | T1 | uncommon | cards | Nursing heals 1 more. |
| 25 | Spare Satchel | T1 | uncommon | deck | Card picks show 4. |
| 26 | Venom Gland | T1 | uncommon | cards | Venomous cards: gain Venomous 1 |
| 27 | Sling | T1 | uncommon | cards | Archers: +1 Attack |
| 28 | Iron Shell | T1 | uncommon | cards | Cards with Armor: gain Armor 1 |
| 29 | Wax Seal | T1 | uncommon | deck | Army floor −1 |
| 30 | Honeycomb | T1 | uncommon | bramble | Bramble +7 max Health |
| 31 | Glow-worm Jar | T1 | uncommon | field | No mist or darkness in your fights |
| 32 | Wind Vane | T1 | uncommon | field | No wind in your fights |
| 33 | Bleeding Moss | T1 | uncommon | cards | Cards with Bleed: gain Bleed 1 |
| 34 | Sap Mending (Wildpaths perk, rank 1) | T2 | rare | bramble | Repair Bramble 1 every third round. |
| 35 | Hedge Wall (Wildpaths perk, rank 2) | T2 | rare | cards | Guardians: +2 Health per rank. |
| 36 | Unmoving (Wildpaths perk, rank 1) | T2 | rare | bramble | First hit on your bramble deals 0. |
| 37 | Second Pitch (Wildpaths perk, rank 1) | T2 | rare | player | Once a fight, pitch twice in a turn. |
| 38 | Copper Bell | T2 | rare | player | +1 starting Lumber |
| 39 | Oak Heart | T2 | rare | bramble | Bramble +10 max Health |
| 40 | Trader’s Scale | T2 | rare | player | Peddler prices −20% |
| 41 | Bramble Bark | T2 | rare | bramble | Your bramble starts each fight with 6 Shield |
| 42 | Scout’s Compass | T2 | rare | player | Activities show 1 more options |
| 43 | Herb Pouch | T2 | rare | bramble | Heal 4 after each win |
| 44 | Old Growth (Wildpaths perk, rank 1) | T2 | veryrare | cards | Wait 2+ units get +1/+2. |
| 45 | Fletcher’s Eye (Wildpaths perk, rank 1) | T2 | veryrare | cards | Arrows: +1 damage. |
| 46 | Whetstone | T2 | veryrare | cards | Free cards: +1 Attack |
| 47 | Falconer’s Hood | T2 | veryrare | cards | Flyers: +1 Attack |
| 48 | Tortoise Comb | T2 | veryrare | cards | Costly cards: +3 Health |
| 49 | Sunstone | T2 | veryrare | field | Every fight is Day |
| 50 | Moonstone | T2 | veryrare | field | Every fight is Night |
| 51 | River Pearl | T2 | veryrare | field | The Tide is always in |
| 52 | Golden Thread | T2 | veryrare | cards | +1 level to 4 random cards |
| 53 | Weak Spots (Wildpaths perk, rank 2) | T2 | superrare | cards | +1 damage to units under half Health. |
| 54 | Keen Eye (Wildpaths perk, rank 1) | T2 | superrare | player | Start with 4 cards, not 3. |
| 55 | Drumskin | T2 | superrare | cards | Every card: +1 Health |
| 56 | Thorn Mail | T2 | superrare | cards | Every card: gain Thorns 1 |
| 57 | Rain Stick | T2 | superrare | field | Your units heal 1 each round. |
| 58 | Bounty Ledger | T2 | superrare | player | +12 Shells after each win |
| 59 | Briar Moat | T2 | superrare | field | Enemy brambles start 10% weaker |
| 60 | Twin Figurine | T2 | superrare | deck | Copy 2 random cards |
| 61 | Sharpened Briars (Wildpaths perk, rank 2) | T3 | epic | cards | +1 Attack to units with 3 or less. |
| 62 | Echoing Wood (Wildpaths perk, rank 1) | T3 | epic | cards | First token each fight is doubled. |
| 63 | Stone Skin | T3 | epic | bramble | Hits on your bramble deal 1 less |
| 64 | Mud Boots | T3 | epic | cards | Ground units: gain Armor 1 |
| 65 | Elder Bark | T3 | epic | bramble | Bramble +15 max Health; Your bramble starts each fight with 3 Shield |
| 66 | Herald’s Horn | T3 | epic | field | You get 1 Lumber every 3 rounds. |
| 67 | Frost Charm | T3 | epic | field | Enemy units arrive with +1 Wait. |
| 68 | Alchemist’s Kit | T3 | epic | cards | Every card +1 level |
| 69 | Forager (Wildpaths perk, rank 2) | T3 | heroic | player | +1 starting Lumber. |
| 70 | Serpent Fang | T3 | heroic | cards | Every card: gain Venomous 1 |
| 71 | Hunter’s Mark | T3 | heroic | field | Enemies start with 1 card fewer |
| 72 | Raven Quill | T3 | heroic | deck | Card picks show 1 more; Skipping a card pays 15 more |
| 73 | Hearthstone | T3 | heroic | bramble | Heal 6 after each win |
| 74 | Royal Charter | T3 | heroic | player | +50 Shells now; Peddler prices −30% |
| 75 | Guardian Idol | T3 | heroic | field | Your Guardians gain +1 Armor; Guardians: +2 Health |
| 76 | Mirror Shard | T3 | unique | deck | +1 level to 2 random cards; Copy 2 random cards |
| 77 | Storm Glass | T3 | unique | field | Every 2nd round, enemy units take 1 damage. |
| 78 | Antler Crown | T3 | unique | cards | Costly cards: +2 Attack |
| 79 | Swift Ribbon | T3 | unique | cards | Flyers: gain Evasive |
| 80 | Cartographer’s Set | T3 | unique | player | Activities show 2 more options |
| 81 | Amber Heart | T3 | unique | bramble | Bramble +20 max Health |
| 82 | Vine Whip | T3 | unique | cards | Free cards: +1 Attack, +1 Health |
| 83 | Heart of the Wood (Wildpaths perk, rank 1) | T4 | legendary | bramble | Repair Bramble 1 each round it isn't hit. |
| 84 | Crown of Thorns (Wildpaths perk, rank 1) | T4 | legendary | cards | A unit that kills gains +1 Attack. |
| 85 | War Banner | T4 | legendary | cards | Every card: +1 Attack |
| 86 | Iron Roots | T4 | legendary | bramble | Hits on your bramble deal 1 less; Your bramble starts each fight with 8 Shield |
| 87 | Lion’s Mane | T4 | legendary | player | +1 starting Lumber; +1 card in your opening hand |
| 88 | Ancient Map | T4 | legendary | deck | Army floor −2; Card picks show 1 more |
| 89 | Spirit Drum | T4 | legendary | field | Your units gain +1 Armor. |
| 90 | Golden Acorn | T4 | legendary | cards | Every card +2 level |
| 91 | Thunder Horn | T4 | legendary | field | Enemy brambles start 20% weaker |
| 92 | Queen’s Jelly | T4 | legendary | cards | Every card: +2 Health |
| 93 | Everbloom (Wildpaths perk, rank 1) | T4 | mythic | player | Every 5th round: draw 1, +1 Lumber. |
| 94 | Dragon Scale | T4 | mythic | cards | Every card: gain Armor 1 |
| 95 | Hydra Blood | T4 | mythic | cards | Every card: gain Regenerate 1 |
| 96 | World Seed | T4 | mythic | bramble | Bramble +25 max Health; Heal 5 after each win |
| 97 | Trickster’s Dice | T4 | mythic | player | Card picks show 1 more; Peddler prices −40%; Activities show 1 more options |
| 98 | King’s Ransom | T4 | mythic | player | +200 Shells now |
| 99 | Eclipse Stone | T4 | mythic | field | Enemies start with 1 card fewer; Enemy units arrive with +1 Wait. |
| 100 | Heart of the First Oak | T5 | ancient | bramble | Bramble +30 max Health; Hits on your bramble deal 1 less |
| 101 | Crown of Ages | T5 | ancient | cards | Every card: +1 Attack, +1 Health |
| 102 | Elder Rune | T5 | ancient | cards | Every card +3 level |
| 103 | Horn of the Wild Hunt | T5 | ancient | cards | Flyers: gain Twin Strike |
| 104 | Crown of Tides | T5 | ancient | field | The Tide is always in; Tide cards: +1 Attack, +1 Health |
| 105 | Star Map | T5 | ancient | deck | Army floor −3; Activities show 2 more options; See the next fight's deck. |
| 106 | Void Lantern | T5 | ancient | field | Enemy brambles start 25% weaker; Enemies start with 1 card fewer |
| 107 | Everspring | T5 | ancient | bramble | Heal 10 after each win; Rest heals 20 more |
| 108 | Sun Crown | T5 | divine | cards | Every card: +1 Attack, +2 Health |
| 109 | Seed of the World Tree | T5 | divine | bramble | Bramble +40 max Health; Every card +1 level |
| 110 | Aegis of the Wood | T5 | divine | bramble | Hits on your bramble deal 2 less; Your bramble starts each fight with 10 Shield |
| 111 | Genesis Spark | T5 | divine | field | +1 card in your opening hand; Your units arrive with +1 Health; Your units gain +1 Armor. |

## 5. The activities
| Activity | A visit | Pool |
|---|---|---|
| Laboratory | 2 options (more with artefacts) | 11: Mutate (a card gains a random skill), Transmute (into a rarer card of the act), Clone, Splice (2 copies into one +2/+2), Distil (remove a card, +40 Shells), Catalyst (+1 level to 3 random cards), Stimulant (+2 Attack, -1 Health), Compress (floor -1), Culture (2 copies of a common card join), Reagent (an artefact for 8 Health), Stabilise (Endurance) |
| Forge | 3 options | 12: Temper (a random Bramble stat: +6 max Health, +4 Shield, Armour +1 or +2 heal after wins), Hone (+1/+1), Reinforce (+3 Health), Sharpen (+2 Attack), Fit Tech, Refit (replace Tech), Strip Tech (+25 Shells), Enhance (a stacking skill), Anneal (+1 level), Plating (+8 max Health), Fletch (Reach), Whetstone (free cards +1 Attack) |
| Altar | 2 options from different ways | 12. Bestow: Blessing (an artefact), Anoint (Shield 3), Vigil (+1/+1 on each kill), Grace (heal 50%). Sacrifice: Blood Price (-8 max Health for a next-act artefact), Offering (a card for an artefact), Tithe (60 Shells: every card +1 level), Vow (floor +1, picks +1). Consume: Devour (a card feeds another half its stats), Drain (12 Health for +3 Attack), Essence (a card for +8 max Health), Meltdown (an artefact into one a tier higher) |
| Campfire | Rest (always; heals 30%) + 2 of 3 | Train (+1 level to 2 cards), Cook (+5 max Health), Kindle (remove a card) |
| Shop (Peddler) | 3 cards, Trim and an artefact always; 3 more cards (40%), Lean Army: floor -1 for 60 Shells (35%); a boon | |
| Temple (Field Enhancer) | 3 fields from different groups | 17, below |

**Tech augmentation** (the owner's "to define"): one Tech module a card, which the Forge fits, swaps or strips: Bark Plate (Armor 2), Briar Coil (Thorns 3), Spyglass (Reach), Glider Wings (Flying), Venom Needle (Venomous 2), Saw Edge (Bleed 2), Clockwork Heart (Endurance), Mirror Cloak (Evasive), Twin Gears (Twin Strike). **Conventional enhancement** (Enhance, Mutate, Anoint) stacks and never comes off.

Options are rolled with the visit and saved, so a reload never re-rolls. An option that can't be done now is not offered (the Campfire shows it closed). Every activity can be left with Walk on.

### Temple fields (each once, for every fight to come)
| Field | Group | Effect |
|---|---|---|
| Sunlit Glade | terrain | Every fight is Day |
| Moonlit Glade | terrain | Every fight is Night |
| Clear Skies | terrain | No mist or darkness in your fights |
| Still Air | terrain | No wind in your fights |
| High Water | env | The Tide is always in |
| Mending Ground | env | Your units heal 1 each round. |
| Sea Spray | env | Enemy units arrive Wet. |
| Hardy Ground | buff | Your units arrive with +1 Health. |
| Raptor Roost | buff | Your Flyers gain +1 Attack. |
| Bulwarks | buff | Your Guardians gain +1 Armor. |
| Cold Welcome | hazard | Enemy units arrive with +1 Wait. |
| Nettles | hazard | Every 2nd round, enemy units take 1 damage. |
| Deep Moat | hazard | Enemy brambles start 10% weaker |
| Vanguard | deploy | +1 card in your opening hand |
| Supply Cache | deploy | +1 starting Lumber |
| Ambush Ground | deploy | Enemies start with 1 card fewer |
| War Chest | deploy | You get 1 Lumber every 3 rounds. |

## 6. Readings made (ROGUE7-1, reversible)
- **Campfire:** "2 of 3 + guaranteed healing" means Rest is always one of the three choices, not a free heal on top.
- **Shop "Purchase at least 3 cards":** 3 cards always, 3 more at random; the artefact and the boon stay on sale.
- **Temple** = the Field Enhancer: one field a visit, kept for the run.
- **Tiers 5:** Ancient and Divine (Void and Daemonic stay unused).

## 7. Balance and what's next
The activities add power (they replace two thirds of the old events). Tier odds and prices are first numbers.
- Measured: `tools/rogue/sim.js local --games 50 --seed rogue7`, 150 first runs on the real engine. The sim now takes an activity's first doable option.
- Result: Act 1 75%, full clear 36% (Riverbank 18%, Skyward 36%, Bogland 54%), 7 fights, 22 min for a clear.
- ROGUE4-1 tuned for 66% and 26% (the spec band is 60-70% and 20-30%), so a clear now comes about 10 points too often.
- Re-tuned (ROGUE7-2, same day). 1,350 runs on three seeds read Act 1 67%, clear 33%: Act 1 was in band, Acts 2-3 too easy (Act 3 boss won 90%, elites 94-100%).
- FOE now (fight / elite / boss by act): [.8 .8 .84] / [.72 .77 .8] / [.78 .74 .78], rival .75. Fresh seeds r7e, r7f (450 runs each): Act 1 69% / 66%, clear 26% / 26%; boss wins by act 77 / 79 / 83%.
- A share crossing .75 is a step, not a slope (a 2 stays 2 at .75, drops to 1 below): the Act 2 boss at .75 won 63%, at .74 84%. The grid is in `tools/rogue/variants-2026-12-23.json`.
