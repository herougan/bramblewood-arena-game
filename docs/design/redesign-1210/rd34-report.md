# RD34 (2026-12-10): Maps 21-40 redesign
Owner 12-10 00:23: "can you redesign, rebalance, reassign ALL the cards". Branch `rd34` (from `redesign-1210`). Basis: SKDIST3 (sheet map numbers), the worklist's 21-40 rows. **35 cards changed**: 27 redesigns, 8 premiere carriers picked by name (Thunder Lizard, Rockslide Ram, Fumarole Ibex, Cave Olm, Prospector Mole, Chilli Parrot, Rainmaker Frog + Scree Goat); 3 list moves. Levels 2-9 filled by `fit_2026_12_03.js --fill` from each Level 1 / Level 10; every card inside the band at Levels 1, 3 and 10 (cards out of play read at their intended map's term). Each card's note carries a dated RD34 line.
## Changed cards (skills, Level 1 stats, budget use at Levels 1 and 10)
- Armored Mastiff (armored-mastiff): vanilla → helmet, formation 1; 6/19 → 5/16; L1 83%, L10 77% (at Map 33's term, out of play)
- Lynx (bramblewood-lynx): loneWolf, ambush 5, twinStrike L10 → ambush 5, twinStrike L3; 3/7 → 3/8; L1 77%, L10 93% (at Map 25's term, out of play)
- Tusked Vanguard (tusked-vanguard): vanilla → devour {"attack":2,"health":2}; 4/10 → 4/8; L1 97%, L10 96%
- Bighorn Sheep (rockslide-ram): pounce 2, overwhelm → pounce 1, fortify {"armor":1}; 4/12 → 3/8; L1 97%, L10 99%
- Taiga Lynx (taiga-lynx): loneWolf [1,1], pierce 3, reach L5 → pierce 3, reach L2; 2/8 → 3/10; L1 83%, L10 95%
- Wolverine (ravenous-wolverine): onAttack>buff, throng 10 L9 → onAttack>buff, carrion 1 L2; 3/8 → 3/8; L1 96%, L10 91%
- Ember Jackal (ember-jackal): frenzy → twinStrike; 4/11 → 3/8; L1 99%, L10 96%
- Cinder Stoker (cinder-stoker): heat → heat, immolation 1; 3/6 → 3/6; L1 91%, L10 97%
- Ore-Smelter Mole (ore-smelter-mole): heavyMetal, delivery {"v":1,"res":"metal"} → armor 1, delivery {"v":1,"res":"metal"}; 4/14 → 4/12; L1 95%, L10 95%
- Rainmaker Frog (rainmaker-frog): rainmaker 3, tide → rainmaker 3, tide; 3/9 → 4/12; L1 86%, L10 82%
- Frostbitten Wolverine (frostbitten-wolverine): frostbite 2, frenzy → frostbite 2, twinStrike; 4/12 → 3/10; L1 100%, L10 95%
- Lone Grey Wolf (lone-grey-wolf): loneWolf [1,1] → ambush 2; 4/11 → 5/12; L1 86%, L10 91%
- Mountain Goat (scree-goat): landslide 2 → pounce 2, smokeBomb; 4/13 → 4/12; L1 92%, L10 90%
- Cave Olm (cave-olm): keenSense {"sees":"dark"}, regen 2, sturdy → keenSense {"sees":"dark"}, regen 2, stem; 3/8 → 3/8; L1 91%, L10 93%
- Colossal Squid (colossal-squid): fork, tide, gash 3 L3 → sweep 1, tide, bleed 1 L2; 6/19 → 6/22; L1 87%, L10 98% (at Map 25's term, out of play)
- Aye-aye Prowler (aye-aye-prowler): sunshy, expose 1, backstab 1 → backstab 1, expose 1, relict L2; 2/7 → 3/8; L1 84%, L10 98%
- Grey Squirrel (seed-cache-squirrel): plenty, onSpawn>spawnCard → onSpawn>spawnCard, foraging 1 L2; 2/5 → 2/7; L1 79%, L10 93% (at Map 25's term, out of play)
- Swift Fox (swift-fox): fastForward 1 → speed {"kind":"swift"}, nocturnal; 2/6 → 3/6; L1 92%, L10 94% (at Map 25's term, out of play)
- Short-beaked Echidna (echidna-quillshot): volley 2 → thorns 2, foraging 1 L2; 4/10 → 4/12; L1 87%, L10 91%
- Thunder Lizard (thunder-lizard): electricity 2, overwhelm → electricity 2, earthquake 2; 7/20 → 7/20; L1 92%, L10 92%
- Red-bellied Piranha (piranha-shoal): bloodlust → bloodlust, mimic; 4/11 → 3/9; L1 93%, L10 92%
- Chilli Parrot (chilli-parrot): chilli 2 → chilli 2; 3/8 → 3/8; L1 81%, L10 79%
- Leaf Chameleon (leaf-chameleon): invisible 1, reach → stealth, reach; 3/8 → 3/8; L1 87%, L10 85%
- Fumarole Ibex (fumarole-ibex): pounce 2, mountainClimber → pounce 2, mountainClimber, loyal [1,2]; 3/10 → 3/10; L1 96%, L10 96%
- Harp Seal (harp-seal-pup): molting 1, molting 1 L1, hatchling L1 → regen 1 L1, hatchling L1; 2/7 → 2/7; L1 86%, L10 92%
- Musk Ox Matriarch (musk-ox-matriarch): shoreUp, armor 1 → guardian, armor 1; 4/14 → 4/14; L1 83%, L10 82% (at Map 22's term, out of play)
- Prospector Mole (prospector-mole): onKill>gain → excavate 1, onKill>gain; 3/12 → 3/10; L1 94%, L10 93%
- Hoatzin (hoatzin): flying, intimidate 1 → flying, intimidate 1, boomerang; 3/9 → 3/8; L1 94%, L10 93%
- Red Crossbill (pinecone-crossbill): flying, arrow 2 → flying, arrow 2, freeze {"chance":50,"duration":1}; 2/5 → 2/4; L1 97%, L10 99%
- Secretary Bird Stomper (secretary-bird-stomper): encore → twinStrike; 5/17 → 4/13; L1 93%, L10 94%
- Ventplume Tube Worm (giant-tube-worm): dry, throng 10 L9 → dry, swarm L2; 6/17 → 6/17; L1 92%, L10 90%
- Bullet Ant Sentry (bullet-ant-sentry): detonate 2, poison 1 L4 → poison 1, guardian; 3/10 → 2/10; L1 92%, L10 91%
- Spectral Tarsier (spectral-tarsier): sunshy, nocturnal [2,1], ambush 1, backstab 1, keenSense {"sees":"dark"} L2 → nocturnal [2,1], ambush 1, keenSense {"sees":"dark"} L2; 3/10 → 3/10; L1 96%, L10 98%
- Kamchatka Bear (kamchatka-bear): pounce 2, pulverise → pounce 2, siege 1; 4/16 → 4/16; L1 94%, L10 99%
- Bamboo Rat (bamboo-rat): excavate 1, evasive L3 → foraging 1, evasive L2; 4/11 → 4/11; L1 87%, L10 93%

## Lists (`map-pools.json`, `map-picks.json`, `card-obtain-maps.json` regenerated)
- Mountain Goat (scree-goat) joins The Quiet Summit (m21, your sheet's 27, Yes pick); it stays on Rimefire Springs' list and decks (sheet 24, Smoke Bomb early there) until RD3's deck swap. Rainmaker Frog joins Bamboo Forest (mbb) and Chilli Parrot joins Ashen Spurn (m3): both were on no list (pack sources set, `unattainable` cleared).

## Intended maps (not built, RD0-3): the card stays where it is, designed for its target
Armored Mastiff 30 (River Fort) · Leaf Chameleon 34 · Aye-aye Prowler, Spectral Tarsier 35 · Bullet Ant Sentry 36 · Kamchatka Bear 24 (stays on 38 and its decks: deck swap). The other move rows (Alley Cat, Brown Rat, Pack Mule, Raccoon, Courier Pigeon 29; Barded Horse, Mallard Halberdier, War Hound, Warhorse Charger 30; Night Monkey, Poison Dart Frog, Slow Loris 34; Sloth Guardian, Hanging Loafer, Strangler Fig, Velvet Worm 35; Cocoon, Hooded Pitohui 36; Horseshoe Crab 31b; Komodo Hatchling 40a; Boreal Elk 24) keep their skills: they are legal at the target, the map or the deck swap waits.

## Premieres with no carrier (for you)
- **Gorge 26, Echolocation 32, Sentinel 34:** not built (Codex names only, no engine key); Alpine Marmot and Fruit Bat unchanged. **Delay 23** is already carried: Glacier Yak's On Emerge +Wait is Delay (On Emerge), so the Badger keeps its skills.
- **Omega 38:** an Omega card is played only onto an Evolute Alpha of a shared type, and Map 38 has no Evolute line (Lava Lizard in its decks would be dead). Proposal: Ancient Sloth Titan as the sloth line's Omega (Canopy Sloth Guardian, Hanging Loafer) once 35 is built.
- **Masonry 32:** Muskrat Lodgekeeper fits but is your card. Proposal: a new Caddisfly Larva (Masonry, builds its stone case); not made this pass.
- **Detonate 37:** its rule cashes in Poison; Anvilwhisker Otter doesn't fit. Proposal: Obsidian Scorpion once its Map 19 / 25 deck slots settle. **Pitchfork 29:** map not built (Village Miller carries it).

## Kept, with why
- Retune rows in band at their intended map's term (out of play, the over reading was Map 0's): Alpha Howler, Hollow Oath-Keeper, Quill Volley, Gila Monster, War Hound, Bonebreaker. Frost Hare Sprinter: tests/budget2 pins its BUDGET2 stats at its own term, so no change.
- Your cards untouched (no card testing run): Pincushion Urchin (L10 111%), Ant Warrior, Fulmar Spitter (Storm, no home), House Sparrow (Level 0 48%).
- Obtained on game map 41+, so the 41+ rule: Raccoon Bandit (Bounty stays, plan), Superb Lyrebird (Confuse). Hanging Loafer: Evolute + Alpha premiere on 35, legal. Maps 41+ cards whose skill SKDIST3 merges (listed, unchanged): Mouse Sapper (Dynamite → Immolation {fuse 3}), Beetle Battering Ram (Puncture → Siege {every hit}).

## Checks
`node tests/run.js --only 'card-pass|card-pool|budget|lvl|skdist|i18n-cards|integrity|easter'`: 7 of 8 pass; lvl10-2026-11-18 fails 3 checks (Adder Ambusher, Limpet Clinger, Crocodile Ambusher ...), the same on redesign-1210's cards. Smoke 7/7. `node tests/card-matrix.js`: 0 failures, 2257 golden diffs (not updated), 62 stalemates to review.
