# SKILLSURVEY1 (2026-12-06): the skills of Maps 0-40, by category and by band

**Owner, 2026-12-06 03:04 (verbatim, the part that matters):** "What decides it all - why do I keep going back to the drawing board: 1. Skill variety 2. Biome variety 3. Creature variety / (1) This is the most important at the start - What is our skills that exist - which to us are basic. Since biome goes first, and 'decides skills', we decide categorically only, on broad strokes. Than we assign asic skills to basic Maps (0-10, 11-20, …). We make sure we don't make too many - leave some leeway e.g. if there's 8 unique cards to be made, have 6-7 good skill sets we want to put. At the same time, it's not super priority, as 1) combo-skills only come up more often when we unlock most of the skills. 2) common creatures at the start should be quite basic. It's okay if those creature slots are 'wasted' - they're supposed to be plain to highlight the great cards ... For me, skill-setting is important. ... More fun skills generally are higher rarity. Skill in this context is not the raw skill like bleed, but the whole tooling the card has, including its stats and meta (type)."

Docs only: no change to cards, maps, code or tests. The owner designs the skill variants himself (e.g. Nursing on death, Nursing + Armor); those cells are marked ★.

## At a glance

| | Maps 0-10 | 11-20 | 21-30 | 31-40 |
|---|---|---|---|---|
| Biomes | meadow, coast, swamp, autumn woods | moonlit wood, sea, plains to desert | cold lowland, highlands, volcano slopes | volcano top, cave, river run, Deep Jungle |
| New cards | 129 | 90 | 72 | 55 |
| Cards with skills / plain | 116 / 13 | 88 / 2 | 70 / 2 | 54 / 1 |
| Distinct skill sets (used once) | 87 (68) | 82 (76) | 64 (59) | 51 (48) |
| Counted premieres today (cap 2 a map) | **51** (cap 22) | **26** (cap 20) | 20 (cap 20) | 12 + 13 planned (cap 20) |
| After the proposal (section 4) | 30 | 18 | 17 | 19 |

- **The rule "fewer skill sets than cards" fails everywhere:** almost every card has its own set. On Maps 2-10, 2 of 100 new cards are plain.
- **Maps 0-20 introduce 66 skill families and 11 trigger forms** (SKILLDIST1-1 a planned about 50).
- **Maps 21-40 already follow the cap,** apart from five unplanned premieres from the new BIOME2 lists.

**How it is counted**
- **Premiere:** the first road list whose cards carry the skill at any level. A side map counts at the number it opens on; Map 0 includes the tutorial list. This matches `tools/skdist2_premieres.py` and the hub's Skills view (run on today's `canonical/cards.json` and `canonical/map-pools.json`). Map numbers are after MAPORDER3 and BIOME2-B.
- **Counted:** a skill family, or a new trigger form (⬆️ On Play, 💀 On Death, 🎯 On Kill, ✅ On Ready, 🔁, 🃏, 🤝, 🌐).
- **Rides free:** the light flags (Flying, Tide, Diurnal, Nocturnal, Dry, Heat, Frostbite, Mountain Climber, Keen Sense, Hatchling, and the drawbacks), plus a new kind of a family the player already knows (ARROW1).
- **Cap:** 2 counted premieres a map (rules 10-21 RP). SKILLDIST1-1 (a) allowed 2-3 a map on Maps 0-20, about 50 by Map 20.
- **Cards 0-40:** how many distinct cards on Maps 0-40 lists carry the skill at any level.
- **Skill set:** a card's counted skills. The owner's sense also takes in stats and type; this survey counts only the skill part. **Plain** means no counted skill.
- **New cards:** cards whose first list falls in the band.
- **Tags:**
  - BASIC: fits a plain common.
  - CORE: a defining mid skill.
  - FUN: combo or high-rarity tooling.
  - LATE: should wait past Map 40.
  - "→ X kind" means fold it into family X (decision 2).

## 1. The skill catalogue (107 skills on Maps 0-40 lists, 14 planned)

The categories, with counts:

| Category | Skills on 0-40 lists | BASIC | CORE | FUN | LATE | Planned rows, no card on a list (Relict + Revive share one) |
|---|---|---|---|---|---|---|
| Attack shape (how it swings) | 13 | 4 | 3 | 6 | 0 | 0 |
| Shots, reach and shock | 8 | 2 | 4 | 2 | 0 | 0 |
| Armour-breaking and siege | 6 | 1 | 3 | 2 | 0 | 0 |
| Defence | 12 | 4 | 4 | 3 | 1 | 0 |
| Movement / position | 4 | 2 | 2 | 0 | 0 | 1 |
| Tempo / control (Wait, holds, weaken) | 13 | 2 | 8 | 3 | 0 | 0 |
| Resource / economy | 5 | 3 | 1 | 1 | 0 | 0 |
| Sustain / healing | 5 | 2 | 2 | 1 | 0 | 0 |
| Afflictions and marks | 10 | 2 | 5 | 2 | 1 | 5 |
| Board / allies and growth | 11 | 2 | 4 | 4 | 1 | 0 |
| Information / stealth | 6 | 3 | 2 | 1 | 0 | 0 |
| Death / summon | 7 | 1 | 5 | 1 | 0 | 7 |
| Terrain / time (light flags) | 7 | 7 | 0 | 0 | 0 | 0 |
| **All** | **107** | **35** | **43** | **26** | **3** | **13** |

### Attack shape (how it swings) (13)

| Skill | Premiere | Cards 0-40 | Tag | Note |
|---|---|---|---|---|
| Overwhelm | 2 | 15 | BASIC |  |
| Swift | 2 | 18 | BASIC |  |
| Pounce | 4 | 34 | BASIC |  |
| Octolash | 8 | 2 | FUN | sea skill on a woods side map (8) |
| Recoil | 9 | 5 | BASIC | light (drawback) |
| Twin Strike | 10 | 2 | FUN | only on Commons; → 28 beside Frenzy |
| Crab Claws | 12 | 3 | CORE |  |
| Fork | 13 | 1 | FUN | → Cleave kind |
| Cleave | 16 | 6 | CORE |  |
| Ambush | 21 | 6 | CORE |  |
| Backstab | 25 | 1 | FUN | 1 card, a Common |
| Frenzy | 28 | 1 | FUN | 1 card |
| Bloodlust | 36 | 1 | FUN | unplanned premiere |

### Shots, reach and shock (8)

| Skill | Premiere | Cards 0-40 | Tag | Note |
|---|---|---|---|---|
| Reach | 4 | 7 | BASIC |  |
| Arrow | 5 | 17 | BASIC |  |
| Dogfighter | 5 | 3 | CORE | → Arrow kind |
| Deal damage | 11 | 4 | CORE |  |
| Electricity | 12 | 7 | CORE | on 2 bats and a platypus |
| Snipe | 17 | 4 | CORE |  |
| 🌐 Fletcher | 26 | 2 | FUN |  |
| 💀 Landslide | 28 | 1 | FUN | = 💀 Deal damage |

### Armour-breaking and siege (6)

| Skill | Premiere | Cards 0-40 | Tag | Note |
|---|---|---|---|---|
| Pierce | 3 | 25 | BASIC | filler on 10 Commons |
| Siege | 17 | 5 | CORE |  |
| Corrode | 19 | 1 | CORE | 1 card |
| Crack | 26 | 4 | CORE |  |
| Pulverise | 30 | 2 | FUN |  |
| Puncture | 35 | 1 | FUN | → Siege kind |

### Defence (12)

| Skill | Premiere | Cards 0-40 | Tag | Note |
|---|---|---|---|---|
| Guardian | 1 | 38 | BASIC | filler on 20 Commons |
| Thorns | 1 | 15 | BASIC |  |
| Armor | 3 | 28 | BASIC | filler on 19 Commons |
| Shield | 3 | 7 | BASIC |  |
| Rampart | 4 | 1 | FUN | 1 card, a Common |
| Poison Barbs | 8 | 9 | CORE | → Thorns kind |
| Taunt | 8 | 4 | CORE |  |
| Ghost | 18 | 1 | LATE | spirit rule; no magic on 0-40 |
| Sturdy | 18 | 9 | CORE | a x2 token |
| Harden | 22 | 1 | CORE | x2 tokens; 1 card |
| Immunity | 30 | 1 | FUN | 1 card, a Common |
| Shell | 34 | 1 | FUN | unplanned; → Armor kind |

### Movement / position (4 + 1 planned)

| Skill | Premiere | Cards 0-40 | Tag | Note |
|---|---|---|---|---|
| Flying | 0 | 59 | BASIC | light |
| Wave | 14 | 4 | CORE |  |
| Mountain Climber | 25 | 3 | BASIC | light |
| Anchor | 27 | 3 | CORE |  |
| Huge | (32) | 0 | FUN | plan; Special only |

### Tempo / control (Wait, holds, weaken) (13)

| Skill | Premiere | Cards 0-40 | Tag | Note |
|---|---|---|---|---|
| Slow | 1 | 1 | BASIC | light (drawback) |
| Intimidate | 6 | 8 | BASIC |  |
| Strangle | 6 | 6 | CORE |  |
| Sleep Powder | 8 | 2 | CORE | Powders kind |
| Web | 8 | 4 | CORE |  |
| Bulldoze | 9 | 2 | CORE | → one family with ⬆️ Delay |
| Daunt | 12 | 7 | CORE | → Intimidate kind |
| Trap | 19 | 3 | CORE |  |
| Prepare | 21 | 3 | CORE |  |
| Enfeeble | 23 | 1 | CORE | x2 tokens; 1 card |
| ⬆️ Delay | 23 | 1 | FUN | 1 card |
| Paralysis Powder | 25 | 2 | FUN | Powders kind |
| ⬆️ Stun | 32 | 2 | FUN |  |

### Resource / economy (5)

| Skill | Premiere | Cards 0-40 | Tag | Note |
|---|---|---|---|---|
| Draw | 0 | 5 | BASIC |  |
| Foraging | 0 | 16 | BASIC |  |
| Plunder | 2 | 5 | BASIC |  |
| Delivery | 3 | 25 | CORE | 6 trigger forms; filler on 13 Commons |
| ⏱️ Forged Blade | 29 | 2 | FUN |  |

### Sustain / healing (5)

| Skill | Premiere | Cards 0-40 | Tag | Note |
|---|---|---|---|---|
| Regenerate | 0 | 13 | BASIC |  |
| Nursing | 1 | 10 | BASIC | ★ variants: owner |
| Cure | 6 | 3 | CORE |  |
| Leech | 7 | 3 | CORE |  |
| Herbalist | 14 | 3 | FUN | → a Nursing variant |

### Afflictions and marks (10 + 5 planned)

| Skill | Premiere | Cards 0-40 | Tag | Note |
|---|---|---|---|---|
| Venomous | 1 | 23 | BASIC | filler on 12 Commons |
| Bleed | 5 | 13 | BASIC |  |
| Parasite | 7 | 4 | CORE |  |
| Poison Powder | 8 | 3 | CORE | Powders (one family) |
| Proliferate | 9 | 1 | FUN | 1 card, a Common; → Venomous kind |
| Exploit | 11 | 4 | CORE | → x2 tokens, first rung |
| Expose | 17 | 10 | CORE |  |
| Rend | 22 | 3 | CORE | x2 tokens |
| Gash (⬆️ Bleed) | 34 | 1 | FUN | → Bleed ⬆️ form |
| Poison Gas | 36 | 1 | LATE | board-wide; unplanned |
| Wound | (24) | 0 | CORE | plan; Frostfen has no list |
| 💀 Poisonous | (37) | 0 | CORE | plan |
| Wither | (38) | 0 | FUN | plan |
| 💀 Warning Colours | (39) | 0 | FUN | plan |
| 💀 Detonate | (40) | 0 | FUN | plan |

### Board / allies and growth (11)

| Skill | Premiere | Cards 0-40 | Tag | Note |
|---|---|---|---|---|
| Swarm | 0 | 11 | BASIC |  |
| Inspiring | 1 | 7 | BASIC |  |
| Empower | 8 | 11 | CORE | 3 trigger forms |
| Broodkeeper | 11 | 1 | FUN | → Spawn kind |
| Carnage | 17 | 1 | FUN | → Empower kind |
| Mighty | 17 | 4 | CORE | a x2 token |
| Pack | 18 | 3 | CORE |  |
| Pack Leader | 18 | 1 | FUN | → Pack kind |
| Molting | 22 | 1 | LATE | unplanned; 1 card |
| Momentum | 22 | 2 | CORE | = 🎯 Empower |
| 🤝 Grant | 27 | 1 | FUN | 1 card |

### Information / stealth (6)

| Skill | Premiere | Cards 0-40 | Tag | Note |
|---|---|---|---|---|
| Evasive | 0 | 23 | BASIC |  |
| Stealth | 9 | 4 | CORE |  |
| Illuminate | 11 | 5 | CORE |  |
| Invisible | 12 | 1 | FUN | → Evasive kind |
| Keen Sense | 33 | 8 | BASIC | light |
| Purblind | 33 | 1 | BASIC | light (drawback) |

### Death / summon (7 + 7 planned)

| Skill | Premiere | Cards 0-40 | Tag | Note |
|---|---|---|---|---|
| Hatchling | 0 | 5 | BASIC | light; Evomax prep |
| Thanatosis | 1 | 3 | CORE |  |
| Bloom | 4 | 4 | CORE |  |
| Carrion | 8 | 7 | CORE |  |
| 💀 Spawn | 8 | 2 | CORE |  |
| Offspring | 23 | 2 | CORE | = ⬆️ Spawn |
| ⬆️ Spawner | 36 | 1 | FUN | unplanned; = ⬆️ Spawn |
| Stem (Evomax) | (31) | 0 | FUN | plan; first list today is 42 |
| Evolute | (33) | 0 | FUN | plan |
| Excavate (fossils) | (35) | 0 | FUN | plan |
| Alpha | (37) | 0 | FUN | plan |
| Relict + ⬆️ Revive | (38) | 0 | FUN | plan |
| Omega | (39) | 0 | FUN | plan |
| Chrysalis | (40) | 0 | FUN | plan |

### Terrain / time (light flags) (7)

| Skill | Premiere | Cards 0-40 | Tag | Note |
|---|---|---|---|---|
| Diurnal | 0 | 8 | BASIC | light |
| Tide | 0 | 55 | BASIC | light |
| Nocturnal | 1 | 13 | BASIC | light |
| Dry | 19 | 7 | BASIC | light |
| Frostbite | 22 | 5 | BASIC | light |
| Fragile | 28 | 1 | BASIC | light (drawback) |
| Heat | 28 | 2 | BASIC | light |

**Trigger forms already on Maps 0-40** (count as premieres; in the order they first show):

| Map | Form |
|---|---|
| 0 | Draw ⚔️ |
| 2 | Draw ⬆️ |
| 3 | Delivery 🛡, Delivery ⚔️ |
| 5 | Delivery 💚 |
| 6 | Venomous ⬆️ |
| 7 | Venomous 💀, Delivery ⬆️ |
| 8 | Empower ✅, Shield ✅ |
| 9 | Empower 🎯 |
| 10 | Delivery 🎯 |
| 11 | Deal damage ⬆️, Shield ⬆️ |
| 14 | Nursing ✅ |
| 18 | Empower 🛡 |
| 23 | ⬆️ Delay |
| 27 | 🤝 Grant |
| 29 | ⏱️ Forged Blade |
| 31 | Nursing 💀 |
| 32 | ⬆️ Stun, Deal damage 💀 |
| 33 | Draw 💀 |
| 34 | Deal damage 🔁 |
| 36 | ⬆️ Spawner, Delivery 🃏 |

That is **12 forms on Maps 0-10**. SKILLDIST1 allowed only ⬆️ Draw before Map 20.

**Built but on no card at all:** 29 skill families in `canonical/skill-params.json` (Almanac, Attunement, Dive, Muster, Requiem, Tally, Rainrunner and others). Leave them parked; none is needed on Maps 0-40.

## 2. By band

### Maps 0-10: meadow, coast, swamp, autumn woods

| | |
|---|---|
| Biomes | 0-2 meadow and woodland edge · 3-5 coast · 6-7 swamp by day and by night · 8-10 autumn woods (side maps: Smugglers' Grotto 8, Mycelium Deep 9) |
| Categories the animals call for | Board / allies (ants, bees) · Resource (chipmunks, crows) · Sustain (worms, bees) · Defence (hedgehogs, shells) · Shots (plunge-divers) · Afflictions (gators, leeches) · Control (gators, spores) · Death (slugs, fungi) · Stealth (fox, fawn) |
| Basic skills that belong | Swarm, Foraging, Regenerate, Evasive, Draw · Guardian, Thorns, Nursing, Inspiring, Venomous · Swift, Overwhelm, Plunder · Armor, Shield, Pierce, Delivery · Reach, Pounce, Bloom · Arrow, Bleed · Strangle, Intimidate · Parasite · Carrion, Powders, Taunt · Stealth (29) |
| Unique cards vs skill sets | 129 new · 116 with skills, 13 plain (11 on Maps 0-1: 7 starters, 4 commons) · 87 distinct sets, 68 used once · **Maps 2-10: 2 of 100 new cards plain** |
| Over-crowded | **51 counted premieres against a cap of 22:** Map 8 has 10, Map 1 has 6, Map 0 has 5, Maps 2-7 and 9 have 4 each · 8 trigger forms counted · filler skills on Commons: Guardian 20, Armor 19, Delivery 13, Venomous 12, Pierce 10 |
| Missing | Plain commons (the owner's "wasted" slots). No basic category is missing. |

### Maps 11-20: moonlit wood, sea, plains to desert

| | |
|---|---|
| Biomes | 11 moonlit old wood · 12-15 sea (Mangrove Shallows, Sea Grotto cave, Coral Current, Open Blue; side map: Sunken Grove 14) · 16-20 Long Grass, Savanna, Canopy, Singing Dunes, Pale Desert |
| Categories the animals call for | Information (glow-worms, moths) · Shots and shock (rays, eels, cobras) · Movement (currents) · Attack shape (crabs, octopus, big cats) · Armour-breaking (rhinos, monkeys) · Marks (cobra, jackals) · Board (dholes, elephants) · Control (antlions) |
| Skills that belong | Illuminate, Deal damage, x2 tokens (Exploit first) · Electricity, Crab Claws, Wave · Cleave · Siege, Snipe, Expose, Pack · Trap, Corrode (13). The proposal adds five from Maps 0-10: Thanatosis, Cure, Web, 💀 Spawn, Empower |
| Unique cards vs skill sets | 90 new (129 on the lists) · 88 with skills, 2 plain · 82 distinct sets, 76 used once · 54 families in use |
| Over-crowded | Maps 11, 17 and 18 have 5 each, Map 12 has 4, Map 14 has 3 · 7 skills with one card: Broodkeeper, Invisible, Fork, Carnage, Ghost, Pack Leader, Corrode |
| Missing | Nothing basic. Maps 13, 15, 16 and 20 have 6 free premiere slots between them, enough for the five skills moved up from Maps 0-10. |

### Maps 21-30: cold lowland, highlands, volcano slopes

| | |
|---|---|
| Biomes | 21-24 Taiga, Tundra (side map: Ice Floes), Ice Hollow cave, Frostfen (not built) · 25-28 Eyrie Heights, Edelweiss Meadow, Quiet Summit, Rimefire Springs · 29-30 Ashen Spurn, Basalt Steps |
| Categories the animals call for | Board and tokens (seals huddle, wolves) · Growth (ermine) · Tempo (the owl's watch, the yak) · Death (lemmings) · Afflictions (Wound: the harrier) · Control (moths) · Shots (owls) · Armour-breaking (the bone-dropping vulture, bears) · Movement (goats) · Resource (the tool-using finch and otter) · Defence (honey badger) |
| Skills that belong | No new basics: this band is for new forms, as the SKDIST2 plan already says (applied by SKDIST3) · Prepare, Ambush · Momentum, x2 token rungs · ⬆️ Delay, Offspring · Wound · Paralysis Powder, Backstab · Fletcher, Crack · Grant, Anchor · 💀 Landslide, Frenzy · Forged Blade, ⬆️ Rend · Immunity, Pulverise |
| Unique cards vs skill sets | 72 new (118 on the lists; Frostfen has none) · 70 with skills, 2 plain · 64 distinct sets, 59 used once · 51 families in use |
| Over-crowded | Map 22 has 4 (Molting is unplanned, from the Ice Floes) · Map 23 has 3 (the plan lets Enfeeble ride free) |
| Missing | Map 24's list (Wound's premiere) · a second card for Harden, ⬆️ Delay, Enfeeble, Grant, Backstab, Frenzy, Landslide and Immunity |

### Maps 31-40: volcano top, cave, river run, Deep Jungle

| | |
|---|---|
| Biomes | 31-32 Eye of the Volcano, Sundered Peak (side map: Volcano Lair) · 33 Caves & Alcoves (side maps: Glimmer Depths, Deep Dark) · 34-36 Waterfall Gorge, Bamboo Forest, Jungle River · 37-40 Deep Jungle at night (not built) |
| Categories the animals call for | Death (Evomax; fossils: the bamboo rat) · Sustain (beetle) · Movement (Huge: the sloth) · Control (condor) · Information (cave senses) · Shots (fruit bat) · Afflictions (whip spider, jungle frogs) · Armour-breaking (badger) · Resource (swiftlet) |
| Skills that belong | No new basics: rare tooling · Stem, 💀 heal · Huge, ⬆️ Stun · Evolute, 💀 Draw · 🔁 Deal damage, ⬆️ Bleed · Excavate, Puncture · 🃏 On Pitch gain · 37-40: the jungle poisons, the Evomax steps and the fossils |
| Unique cards vs skill sets | 55 new (92 on the lists; Maps 37-40 have none) · 54 with skills, 1 plain · 51 distinct sets, 48 used once · 48 families in use |
| Over-crowded | Map 34 has 3 (Shell is unplanned) · Map 36 has 4 (Poison Gas, Bloodlust and ⬆️ Spawner are unplanned) |
| Missing | **13 planned skills with no card on a list:** Stem (its first list today is Map 42), Huge, Evolute, Excavate, and the nine Map 37-40 skills (eight premiere slots). Wound (24) makes 14. |

## 3. Problems in today's data

**3a. Too many premieres a map (cap 2):** 19 of the 36 map numbers with a list go over (appendix).
- Maps 0-10: 51 against a cap of 22.
- Maps 11-20: 26 against a cap of 20.
- The worst:
  - Map 8 has 10: Morel Hollow 7, Smugglers' Grotto 2, and one form.
  - Map 1 has 6.
  - Maps 0, 11, 17 and 18 have 5 each.

**3b. Premiering too early.**
- 12 trigger forms on Maps 0-10: the Delivery forms 🛡 ⚔️ 💚 ⬆️ 🎯, Venomous ⬆️ and 💀, Shield ✅, Empower ✅ and 🎯, Draw ⚔️ and ⬆️.
- Sea skills in the autumn-woods band: Octolash and Poison Barbs premiere on Smugglers' Grotto (8), four maps before the sea run.
- Skills above basic in the basic band: Rampart (4, one card), Twin Strike (10), Proliferate (9), Thanatosis (1).

**3c. Early commons carry too much.**
- 42 of the 88 commons and starters first seen on Maps 0-10 carry two counted skills or a trigger.
- Three Commons carry three:
  - Riverworks Bastion (4): Guardian, Armor, Rampart
  - Swamp Alligator (6): Armor, Bleed, Intimidate
  - Bog Behemoth (8): Guardian, Taunt, Empower ✅
- Plain cards after Map 1: only the Compost Grub (8) and the Bear Cub (10, Uncommon).

**3d. FUN skills on Commons** (owner: "More fun skills generally are higher rarity"). In each case the only card, or one of two, is a Common:
- Twin Strike (Grizzly Vanguard, Berserker Boar)
- Fork (Giant Pacific Octopus)
- Rampart (Riverworks Bastion)
- Proliferate (Plague Gnat Cloud)
- Backstab (Nightshade Moth)
- Harden (Ringed Seal)
- Molting (Harp Seal Pup)
- ⬆️ Delay (Glacier Yak)
- Immunity (Honey Badger Fury)
- Pulverise (Cave Bear)
- Shell (Box Turtle)
- Puncture (Badger Sapper)

**3e. Skills that don't fit the animal or the biome.**
- **Electricity on bats** (Arc Bat 23, Static Bat 33): bats don't shock.
- **Electricity on the Platypus** (34): it senses electric fields, which is Keen Sense. Its Venomous spur already fits.
- **Ghost on the Glasswing Butterfly** (18, learnt at Level 5): "normal hits pass through" is a spirit rule, and Maps 0-40 have no magic. Its Evasive already says glass wings.
- **Herbalist premieres with the Newt Doctor on the Sunken Grove** (14, a reef side map). BIOME2 homes the newt in the swamp (6).
- **Thorns on the Baby Horned Capybara** (8): no capybara has horns or spines.
- **Body skills that the animal doesn't suggest:** Armor on the Dune Jackal Scout (20); Guardian on the Puffin Diver (5, Level 2) and the Giant Pacific Octopus (13).
- **Strangle on the Black Caiman and the Crocodile Ambusher** (6) reads as a constrictor's squeeze. It fits if its text reads as a death roll. Otherwise the swamp leads with Bleed and Intimidate, and Strangle waits for the Anaconda (36).

**3f. Near-duplicates that could merge.** Keep the family; the others become kinds or forms that ride free, as the arrows do. The engine rules stay.

| Family | Folds in | Why |
|---|---|---|
| Bleed | Gash | Gash is ⬆️ Bleed |
| Thorns | Poison Barbs | "Thorns that deal poison" |
| Cleave | Fork | both hit the units beside the target |
| Pack | Pack Leader | Pack's chain link (one card) |
| Siege | Puncture | both add damage to the bramble |
| Empower 🎯 | Momentum, Carnage | +Attack on kills or on deaths it sees |
| 💀 Spawn | Offspring, Spawner, Broodkeeper | all make tokens; only the trigger differs |
| x2 tokens | Exploit, Rend, Harden, Enfeeble, Mighty, Sturdy | one ladder (SKILLS3-10); Exploit is a weak Rend |
| Powders | Sleep Powder, Paralysis Powder, Poison Gas | POWDER1 already treats them as one family |
| Armor | Shell | Armor that comes up when hit |
| Evasive | Invisible | both can't be found; Evasive is the camouflage kind |
| Intimidate | Daunt | both cut the foe's Attack |
| Venomous | Proliferate | poison that spreads |
| Bulldoze | ⬆️ Delay | both add Wait to foes |
| Twin Strike | Frenzy | strikes twice; Frenzy only while it has a status |
| Nursing | Herbalist | a heal aura: a Nursing variant ★ |

**3g. Skills nobody carries.**
- **One card on Maps 0-40 (24 skills):**
  - Maps 4-19: Rampart, Proliferate, Broodkeeper, Invisible, Fork, Carnage, Ghost, Pack Leader, Corrode
  - Maps 22-30: Harden, Molting, ⬆️ Delay, Enfeeble, Backstab, Grant, Frenzy, Landslide, Immunity
  - Maps 34-36: Gash, Shell, Puncture, Bloodlust, Poison Gas, Spawner
- **Planned premieres with no card on a list (14):** Wound, Stem, Huge, Evolute, Excavate, 💀 Poisonous, Alpha, Wither, Relict, Revive, Warning Colours, Omega, Chrysalis, 💀 Detonate.
- **Unplanned premieres from the BIOME2-B lists:** Molting (22), Shell (34), Poison Gas, Bloodlust and ⬆️ Spawner (36).

## 4. Proposed skill-setting per band (broad strokes)

The rules this setting follows:
- **Commons on Maps 0-10:** at most one counted skill, and 2-3 plain commons a map.
- **FUN skills:** on Rare and up.
- **Counting:** kinds ride free (3f). Trigger forms wait until after Map 20, except ⬆️ Draw.

Legend:
- plain text: settled (it premieres there today and fits the biome)
- → : moves or folds (decisions 1 and 2)
- ★ : waits for the owner's skill design

| Category | 0-10: basic (Commons: 0-1 skill) | 11-20: signature | 21-30: new forms | 31-40: rare tooling |
|---|---|---|---|---|
| Attack shape | Swift, Overwhelm, Pounce | Cleave (Fork as a kind), Crab Claws | Ambush, Backstab; → Twin Strike at 28 (Frenzy as its kind) | Bloodlust as an Empower 🎯 kind |
| Shots, reach, shock | Arrow (Dogfighter as a kind), Reach | Electricity, Snipe, ⬆️ Deal damage | 🌐 Fletcher, 💀 Deal damage (Landslide); Ice Arrow rides free | 🔁 Deal damage; Arrow (Flaming) and Fire Bolt ride free |
| Armour-breaking, siege | Pierce | Siege, Corrode | Crack, Pulverise | Puncture as a Siege kind |
| Defence | Guardian, Thorns (Poison Barbs as a kind), Armor, Shield, Taunt | Sturdy (a x2 token) | Immunity; Harden (a x2 token) | Shell as an Armor kind; ★ combo walls (e.g. Guardian + Armor tooling) |
| Movement / position | Flying (light) | Wave | Anchor | Huge |
| Tempo / control | Strangle, Intimidate, Powders (Poison, Sleep) | → Web; Trap; Daunt as an Intimidate kind | Prepare; → Bulldoze joins ⬆️ Delay at 23; Paralysis Powder rides free | ⬆️ Stun |
| Resource / economy | Foraging, Draw (+ ⬆️ Draw), Plunder, Delivery (plain, On Ready) | - | ⏱️ Forged Blade; ★ Delivery forms (💚 ⬆️ 🎯 🛡 ⚔️) | 🃏 On Pitch gain, 💀 Draw |
| Sustain / healing | Regenerate, Nursing (plain) | → Cure; ★ Nursing ✅ and Herbalist as Nursing variants | ★ Nursing variants (on death, combos, + Armor); Wound (24) as the counter | ★ 💀 heal (31); → Leech (36, with the bats) |
| Afflictions, marks | Venomous (Proliferate as a kind), Bleed, Parasite | Expose; Exploit (the x2 tokens' first rung) | Wound; Rend, Enfeeble, ⬆️ Rend (x2 tokens); ★ Venomous ⬆️ and 💀 | ⬆️ Bleed (Gash); 💀 Poisonous, Warning Colours, Detonate, Wither |
| Board / allies, growth | Swarm, Inspiring | → Empower ✅ (Carnage as a kind), Pack (Pack Leader as a kind), Mighty (a x2 token) | 🤝 Grant; Empower 🎯 (Momentum) | - |
| Information / stealth | Evasive, Stealth | Illuminate; Invisible as an Evasive kind | - | Keen Sense, Darksight (light) |
| Death / summon | Carrion, Bloom | → Thanatosis; → 💀 Spawn (Broodkeeper as a kind) | ⬆️ Spawn (Offspring; Spawner later as a kind) | Evomax: Stem 31, Evolute 33, Alpha 37, Omega 39, Chrysalis 40 · Fossils: Excavate 35, Relict + Revive 38 |
| Past Map 40 | → Rampart (with the walls), → Octolash (or a Rare top kind of Cleave) | → Ghost | → Molting | → Poison Gas (or a Powders kind) |

**What it gives**

| Band | Counted premieres today | After | Cap: 2 a map / SKILLDIST1's 2-3 | Note |
|---|---|---|---|---|
| 0-10 | 51 (43 families + 8 forms) | 30 | 22 / 33 | Maps 0-1 stay the starter kit (10 basics, the owner's own picks such as the drummer's Inspire); inside the band the card-data step spreads the rest to 2-3 a map |
| 11-20 | 26 | 18 | 20 / 30 | fits; Maps 13, 15, 16 and 20 take the five moved up |
| 21-30 | 20 | 17 | 20 | every map 2 or fewer; 3 slots left for ★ variants |
| 31-40 | 12 + 13 planned | 19 | 20 | every map 2 or fewer once 37-40 are built |
| By Map 20 | 77 | 48 | 42 / 63 | SKILLDIST1-1 (a): about 50 |

**Settled and open**
- **Settled:** the 21-40 premieres (SKDIST2, applied by SKDIST3) and the biome lineup (BIOME2-1 a).
- **Open, for the owner's skill design (★):**
  - the Nursing variants (✅, 💀, combos, + Armor), and Herbalist as one of them
  - the Delivery forms
  - the Venomous ⬆️ and 💀 forms ahead of the jungle trio
  - combo walls (Guardian + Armor tooling)
  - which of Octolash and Twin Strike stays a Rare signature
- **Card work this implies** (a later card-data package, after the decisions):
  - strip the second skill from about 40 early Commons, and the first from 2-3 per map
  - move the FUN skills in 3d to Rare+ cards
  - fix the 3e misfits
  - home the unplanned premieres

## 5. Owner decisions (added to `docs/decisions.json`)

- **SKILLSURVEY1-1: basic skills for Maps 0-10.** a) the split in section 4 (default) · b) the same, but keep today's trigger forms · c) keep today's premieres.
- **SKILLSURVEY1-2: fold near-duplicates into families.** a) fold all 16 rows of 3f (default) · b) fold only the one-card skills · c) keep them separate.
- **SKILLSURVEY1-3: plain commons and FUN rarity.** a) Commons on Maps 0-10 get at most one skill, with 2-3 plain a map, and FUN skills go on Rare and up (default) · b) plain commons on Maps 0-3 only · c) leave the cards as they are.

## Appendix: per map (new cards, distinct skill sets among them, plain cards, counted premieres; ⚠ over 2)

| Map | Lists | New cards | Skill sets | Plain | Premieres (counted) |
|---|---|---|---|---|---|
| 0 | Bramblewood Outskirts, tutorial (side) | 15 | 5 | 9 | 5 ⚠: Swarm, Regenerate, Evasive, Foraging, Draw |
| 1 | Thistlewood | 14 | 10 | 2 | 6 ⚠: Thorns, Guardian, Inspiring, Thanatosis, Nursing, Venomous |
| 2 | Clovermead | 10 | 9 | 0 | 4 ⚠: Overwhelm, Plunder, Swift, Draw ⬆️ |
| 3 | Pebble Beach | 11 | 8 | 0 | 4 ⚠: Pierce, Armor, Shield, Delivery |
| 4 | Lilypad Reach | 10 | 9 | 0 | 4 ⚠: Bloom, Reach, Rampart, Pounce |
| 5 | Gannet Cliffs | 11 | 10 | 0 | 4 ⚠: Arrow, Dogfighter, Bleed, Delivery 💚 |
| 6 | Gatorback Swamp | 9 | 9 | 0 | 4 ⚠: Strangle, Cure, Intimidate, Venomous ⬆️ |
| 7 | Sable Swampmire | 10 | 10 | 0 | 4 ⚠: Parasite, Leech, Venomous 💀, Delivery ⬆️ |
| 8 | The Morel Hollow, Smugglers' Grotto (side) | 14 | 13 | 1 | 10 ⚠: Empower, Taunt, Poison Powder, Web, Carrion, Sleep Powder, 💀 Spawn, Poison Barbs, Octolash, Shield ✅ |
| 9 | The Briar Glade, The Mycelium Deep (side) | 14 | 14 | 0 | 4 ⚠: Bulldoze, Stealth, Proliferate, Empower 🎯 |
| 10 | The Redwood Deep | 11 | 10 | 1 | 2: Twin Strike, Delivery 🎯 |
| 11 | The Old Bramble | 11 | 11 | 0 | 5 ⚠: Illuminate, Deal damage, Exploit, Broodkeeper, Shield ⬆️ |
| 12 | Mangrove Shallows | 8 | 8 | 0 | 4 ⚠: Electricity, Daunt, Crab Claws, Invisible |
| 13 | The Sea Grotto | 7 | 7 | 0 | 1: Fork |
| 14 | Coral Current, The Sunken Grove (side) | 12 | 11 | 1 | 3 ⚠: Wave, Herbalist, Nursing ✅ |
| 15 | The Open Blue | 8 | 8 | 0 | 0: - |
| 16 | The Long Grass | 10 | 10 | 0 | 1: Cleave |
| 17 | Savanna Reaches | 9 | 9 | 0 | 5 ⚠: Mighty, Carnage, Siege, Snipe, Expose |
| 18 | The Canopy | 9 | 8 | 1 | 5 ⚠: Pack, Ghost, Sturdy, Pack Leader, Empower 🛡 |
| 19 | The Singing Dunes | 8 | 8 | 0 | 2: Trap, Corrode |
| 20 | The Pale Desert | 8 | 8 | 0 | 0: - |
| 21 | The Pinewood Taiga | 7 | 7 | 0 | 2: Prepare, Ambush |
| 22 | Wolfsbane Tundra, Ice Floes (side) | 12 | 10 | 1 | 4 ⚠: Harden, Momentum, Rend, Molting |
| 23 | The Ice Hollow | 7 | 7 | 0 | 3 ⚠: ⬆️ Delay, Offspring, Enfeeble |
| 25 | Eyrie Heights | 7 | 7 | 0 | 2: Paralysis Powder, Backstab |
| 26 | Edelweiss Meadow | 9 | 8 | 0 | 2: 🌐 Fletcher, Crack |
| 27 | The Quiet Summit | 7 | 7 | 0 | 2: 🤝 Grant, Anchor |
| 28 | Rimefire Springs | 8 | 6 | 1 | 2: 💀 Landslide, Frenzy |
| 29 | Ashen Spurn | 7 | 7 | 0 | 1: ⏱️ Forged Blade |
| 30 | The Basalt Steps | 8 | 8 | 0 | 2: Immunity, Pulverise |
| 31 | Eye of the Volcano | 6 | 6 | 0 | 1: Nursing 💀 |
| 32 | The Sundered Peak, Volcano Lair (side) | 10 | 9 | 0 | 2: ⬆️ Stun, Deal damage 💀 |
| 33 | Caves & Alcoves, The Glimmer Depths (side), The Deep Dark (side) | 16 | 16 | 0 | 1: Draw 💀 |
| 34 | Waterfall Gorge | 10 | 10 | 0 | 3 ⚠: Shell, Gash (⬆️ Bleed), Deal damage 🔁 |
| 35 | Bamboo Forest | 6 | 5 | 1 | 1: Puncture |
| 36 | Jungle River | 7 | 7 | 0 | 4 ⚠: Poison Gas, Bloodlust, ⬆️ Spawner, Delivery 🃏 |
