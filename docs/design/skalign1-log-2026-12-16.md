# SKALIGN1 log (2026-12-16)
## Checker
`node tools/skalign/check.js [maxMap] [--json]` (tools/skalign/check.js): in the built page, per main map: sheet = the panel's mapTableSet; carried = ui19McSkillRows + ui28SkillMeet; premier = mapskPremiere(defs, ok).plan (the panel's own, reads mapFocusCfg); MISSING = sheet skills no card of the list carries; BEFORE PREMIER = carried here, premiere later; WAITING = known exceptions (owner call pending). Test: tests/skalign1-2026-12-16.js (Maps 0-40).
## Result (Maps 0-40)
Maps 0-40: 0 missing, 0 carried before premier, except one: Map 16 (The Long Grass) Fork, WAITING on decision SKALIGN1-1. Pronghorn Racer + Fork was built and measured (road unchanged, Swift stays its Level 1 skill) and then reverted: Fork is octopus-only (owner 11-23, CARDS1) and SKMAP1-2 a (12-14) left Map 16 without a Fork carrier on purpose. Options a) Pronghorn, b) an octopus on the Long Grass list, c) Fork off Map 16's sheet row (default). No card changed in this package.
Per map (sheet | missing | before premier):
- Map 0 m1 (Bramblewood Outskirts): sheet [swarm foraging] | MISSING [] | BEFORE PREMIER []
- Map 1 mf (Thistlewood): sheet [thorns inspiring diurnal slow] | MISSING [] | BEFORE PREMIER []
- Map 2 mq (Clovermead): sheet [guardian swift nursing] | MISSING [] | BEFORE PREMIER []
- Map 3 mb (Pebble Beach): sheet [tide armor crabClaws] | MISSING [] | BEFORE PREMIER []
- Map 4 mp (Lilypad Reach): sheet [delivery waterBolt wet thanatosis] | MISSING [] | BEFORE PREMIER []
- Map 5 mc (Gannet Cliffs): sheet [arrow flying dogfighter] | MISSING [] | BEFORE PREMIER []
- Map 6 mw (Gatorback Swamp): sheet [poison ambush strangle cure] | MISSING [] | BEFORE PREMIER []
- Map 7 m8 (Sable Swampmire): sheet [parasite bleed nocturnal] | MISSING [] | BEFORE PREMIER []
- Map 8 mu (The Morel Hollow): sheet [poisonPowder sleepPowder bloomCopy] | MISSING [] | BEFORE PREMIER []
- Map 9 m4 (Caves & Alcoves): sheet [illuminate sap sonar] | MISSING [] | BEFORE PREMIER []
- Map 10 mh (Briar Garden): sheet [plunder paralysisPowder stealth] | MISSING [] | BEFORE PREMIER []
- Map 11 mtg (Windfall Orchard): sheet [twinStrike pounce offspring] | MISSING [] | BEFORE PREMIER []
- Map 12 mr (Redwood Giants): sheet [taunt shield keenSense] | MISSING [] | BEFORE PREMIER []
- Map 13 mk (Mangrove Shallows): sheet [shockBolt pierce sweep sweepWide] | MISSING [] | BEFORE PREMIER []
- Map 14 m2 (The Sea Grotto): sheet [wave ink stunOnHit poisonBarbs] | MISSING [] | BEFORE PREMIER [] | TO REMOVE [leader]
- Map 15 m7 (Coral Current): sheet [evasive poisonArrow spawner] | MISSING [] | BEFORE PREMIER []
- Map 16 ml (The Long Grass): sheet [mighty dart fork recoil] | MISSING [] | BEFORE PREMIER [] | WAITING [fork (waiting on SKALIGN1-1)]
- Map 17 m5 (Savanna Reaches): sheet [bulldoze carnage overwhelm] | MISSING [] | BEFORE PREMIER [] | TO REMOVE [siege]
- Map 18 my (The Canopy): sheet [intimidate tangle pickpocket] | MISSING [] | BEFORE PREMIER [] | TO REMOVE [packLeader]
- Map 19 md (The Singing Dunes): sheet [fireBolt desperado exploit dry] | MISSING [] | BEFORE PREMIER []
- Map 20 mpd (The Pale Desert): sheet [rage fireArrow poisonBolt] | MISSING [] | BEFORE PREMIER []
- Map 21 mt (The Pinewood Taiga): sheet [forestry pack iceArrow expose prepare] | MISSING [] | BEFORE PREMIER []
- Map 22 mfs (Frostbitten Shore): sheet [iceBolt hibernate] | MISSING [] | BEFORE PREMIER [] | TO REMOVE [frostbite]
- Map 23 mtp (The Tide Pools): sheet [regen weaken] | MISSING [] | BEFORE PREMIER [] | TO REMOVE [octolash]
- Map 24 mv (The Scout Camp): sheet [twinShot serratedArrow smokeBomb bounty daunt] | MISSING [] | BEFORE PREMIER [] | TO REMOVE [fletcher]
- Map 25 msr (Storm Reef): sheet [shockBlast momentum devour] | MISSING [] | BEFORE PREMIER []
- Map 26 mcq (Copper Quarry): sheet [mining quarrying prospecting barter] | MISSING [] | BEFORE PREMIER []
- Map 27 mbs (The Border Skirmish): sheet [haste puncture embolden bludgeon] | MISSING [] | BEFORE PREMIER [] | TO REMOVE [emboldenHit]
- Map 28 mpc (Painted Canyon): sheet [mountainClimber enfeeble masonry] | MISSING [] | BEFORE PREMIER [] | TO REMOVE [loyal]
- Map 29 mdv (Death Valley): sheet [fireDart serratedDart injured wither] | MISSING [] | BEFORE PREMIER []
- Map 30 mtr (The Tar Pits): sheet [scavenge corrode] | MISSING [] | BEFORE PREMIER [] | TO REMOVE [enfeebleHit]
- Map 31 mbc (Bone Canyon): sheet [excavate harbinger carrion] | MISSING [] | BEFORE PREMIER [] | TO REMOVE [unearth]
- Map 32 mrf (The Watchtowers): sheet [bulwark fortify sharpen counterattack] | MISSING [] | BEFORE PREMIER []
- Map 33 mkf (Kelp Forest): sheet [mimic waterBlast] | MISSING [] | BEFORE PREMIER []
- Map 34 mdd (The Jungle): sheet [poisonDart web gorge] | MISSING [] | BEFORE PREMIER []
- Map 35 msf (The Cenote): sheet [tiny blind chained inherentDarkness] | MISSING [] | BEFORE PREMIER []
- Map 36 mbk (The Broken Siege): sheet [salvage dynamite poisonBlast acidBolt] | MISSING [] | BEFORE PREMIER []
- Map 37 mfj (The Frozen Fjord): sheet [iceDart brittle brittleHit] | MISSING [] | BEFORE PREMIER []
- Map 38 m21 (The Frozen Crown): sheet [blast endurance] | MISSING [] | BEFORE PREMIER [] | TO REMOVE [herbalist archer]
- Map 39 m3 (Ashen Slopes): sheet [pulverise petrify harden immolation] | MISSING [] | BEFORE PREMIER []
## To-remove tiles
The panel's own to-remove (red / black) tiles on Maps 0-20: Map 14 Leader, Map 18 Pack Leader (carried here, on no sheet row, not a Special skill). The checker's rm list also shows Map 17 Siege (a Special-column skill, not a tile). Maps 21-40: 22 Frostbite, 23 Octolash, 24 Fletcher, 27 Embolden Hit, 28 Loyal, 30 Enfeeble Hit, 31 Unearth, 38 Archer and Herbalist. The coordinator's "25 tiles on 12 maps" did not reproduce on this build.
## The Map cards panel
On a map with a sheet row the main list is the premier sheet only (NEW!, to add, to remove, carried; legend of 4). The old SKILL_RECS recommendations, Counters, Codex picks, Claude picks, keyword intros and Suggest-Lord tiles sit in a closed section under it, "Ideas, not on the premier sheet (n)" (TX ui.skalign1-ideas, 12 packs). The owner's 12-16 09:16 screenshot's nine "Suggest New" tiles were those recommendations. Live card_overrides carry no map-focus or skill-rec config (coordinator checked), so the panel is canonical.
## Road and tests
Road, GitHub run 49694656261 (200 games, with Fork on Pronghorn; Pronghorn is reverted, so the base measure holds): main 142 fights, 132 in band, 132 within 10, 0 beyond 20; side 15 fights: 11 / 13 / 1 beyond 20.
Card matrix: reverted to base golden (no card change). level-curve (3), budget2 (1), skir1 (15), mapskill CSS regex (1) fail identically on base a30a5bdb3.
