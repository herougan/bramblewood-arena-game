# Subfactions (design step 7, rebuilt), 2026-12-13

Owner 12-13 17:55: his step 7 text (kept in the chat; summary below) and "Thoughts only. Can create skeleton but don't dedicate yet. (Create one card per clan, and create a grouping per clan, like faction)".

## His design, short
- Rules: subfactions are rare, mostly societies; 6-12 cards each; rarely more than 1-2 of a subfaction's cards on one map; they mix archetypes (or none). Archetypes are separate.
- 2 main factions (Otters, Hummingbirds) + subfactions across Maps 0-100. Removed: Boar Clans, Beaver Guild, Corvid Conclave, Stoat Host, the Hive.
- **Thieves' Guild** (raccoons, magpies, rats, ferrets): pickpocket 15, hideouts 16-19, loots war maps 24, 27, 36, guildhall in the village; brambles Bandit Hideout, Toll Bridge. Mostly no archetype, a little Scrap later.
- **The Kindlers** (firehawks, fire salamanders, bombardier beetles, fire ants; Cinder / Ash Imp summons): wildfire 17, Death Valley 29, volcano 39-40, wake the Heart of the Volcano; fire tiles; proposed 20-40 antagonists raiding war maps 24, 27, 32, 36.
- **The Lantern Athenaeum** (owls, moths, fireflies, chameleons, cuttlefish, axolotls): Magic, Spellward, Nullify; glimpses 20, 26, 35; main 40-50. Neutral.
- **The Hollow Tithe** (Tasmanian devils, coach-horse beetles, devil rays, aye-ayes, vampire bats, imps): Devilry + Exile; existing Dread Bell, Hollow Oath-Keeper, Bone Diviner, Tithe Collector, Puppeteer Imp; hints 30-36, revealed in the Heart of the Volcano, main 40-60, ghosts 65+. The real enemy behind the Kindlers.
- **The Dune Chorus** (renamed lizard tribe; alt Saltsong Caravan, Sunscale Nomads): barking geckos, sandfish skinks, horned lizards, collared lizards, web-footed geckos; Dry, Shedding, Fire Bolt; Maps 19, 20, 29. Neutral traders.
- Archetypes timeline: Devilry, Exile, Grace (no cards), Fossil 30, Evolution 35, Scrap 35 -> Tesla 50-80, Ghosts 65+, proposed **Chimera** 85-100 (two set creatures fuse into a Myth-pile hybrid; alt Ascension, Xyz-like).
- Next: step 8 village; step 9 main factions + the full list of faction cards.

## Claude's thoughts (12-13 18:15)
1. **Count:** "2 main + 4 subfactions" but 5 are listed. Is the Dune Chorus the 5th, or is one of them not a subfaction (the Hollow Tithe is the big enemy)?
2. **Thieves' Guild = the "Bandits 15+"** of the brambles list (Bandit Hideout, Toll Bridge) and of step 7 in the design session: one name for both.
3. **War maps 24 and 27** get both the Kindlers (raid) and the Guild (loot): at 1-2 cards each that is up to 4 subfaction cards on one map. Fine for war maps; name one of them the headline per map.
4. **Firehawk** (the nature pass's TBC special skill: a new fire tile spreads one slot) is the Kindlers' signature: make it Kindler-only.
5. **Grace and the religious tiles:** the engine already has Exalted ground (Consecration) and Cursed ground (Desecration), ENG30, Maps 70+. Grace fits Exalted; the Hollow Tithe fits Cursed.
6. **Lantern Athenaeum:** Spellward exists; Magic and Nullify are new. Illuminate (9) and Lure (14) fit its lantern-keepers.
7. **Dune Chorus:** today's card pass already made its first members on Map 19 (Chuckwalla Waterbearer, Collared Lizard Firekeeper; Horned Lizard fits). "Dune Chorus" beats the alternatives: it echoes The Singing Dunes.
8. **Chimera over Ascension:** it completes the nature -> mystical -> tech -> myth arc and reads at a glance (griffin, manticore). Both need a new zone (a Myth pile or stacked cards); decide around Map 80. The Heart of the Volcano's non-natural creature can be the first hybrid.

## Skeleton (SUBFAC1, not dedicated)
- A grouping per clan, like a faction: a SUBFACTIONS registry (id, name, icon, blurb) and a card field `subfaction`, shown as a Codex group / filter. Separate from `faction`, so faction packs and tracks never pick these cards up.
- One new card per clan, on no map, pack or reward (not obtainable yet), budget-fit at its first map: Thieves' Guild raccoon burglar (15), Kindlers firehawk (17), Lantern Athenaeum owl scholar (20), Hollow Tithe Tasmanian devil (30), Dune Chorus barking gecko elder (19).
- Existing cards join their group: the 5 Hollow Tithe cards he named; the Map 19 lizard cards in the Dune Chorus.
- When: after the held release (cards.json is busy with SKMAP2-CARDS).
