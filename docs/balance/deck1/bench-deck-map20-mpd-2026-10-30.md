# Focused decks: Map 20 The Pale Desert (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mpd --pool antlion-pit,banded-sea-krait,barrel-cactus,caustic-scorpion,dromedary,dune-jackal,dune-jackal-scout,dune-packrat,dust-devil-kestrel,dust-hyena,fennec-fox,field-vole,fire-hawk,frillneck-duelist,hollow-belly-rat,hoopoe-herald,horned-lizard,pale-oryx,peregrine-stooper,pyroclast-wyrm,roadrunner-courier,siege-rhino,skull-vulture,spitting-cobra,stoat-cutthroat,talon-archer,wolf-spider-mother,yellow-bellied-sea-snake --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,family:ranged,family:strike-first,open --anchor antlion-pit,barrel-cactus,caustic-scorpion,dromedary,dune-jackal,dune-jackal-scout,dune-packrat,dust-devil-kestrel,fennec-fox,fire-hawk,hollow-belly-rat,horned-lizard,pale-oryx,pyroclast-wyrm,roadrunner-courier,spitting-cobra --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13200 games in 182 s.

- The list (28): Antlion, Banded Sea Krait, Barrel Cactus, Scorpion, Dromedary, Golden Jackal, Dune Jackal Scout, Dune Packrat, Common Kestrel, Spotted Hyena, Fennec Fox, Field Vole, Fire Hawk, Frilled Lizard, Brown Rat, Hoopoe, Horned Lizard, Arabian Oryx, Peregrine Falcon, Pyroclast Wyrm, Greater Roadrunner, Armoured Rhino, Skull Vulture, Spitting Cobra, Stoat, Red-tailed Hawk, Wolf Spider, Yellow-bellied Sea Snake.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 18-A-1 skirmish's deck; 18-A-2 skirmish's deck; 18-A-3 skirmish's deck; 18-A-4 skirmish's deck; 18-A-5 skirmish's deck; 18-A-6 skirmish's deck; 18-A-7 skirmish's deck; 18-A-8 elite's deck; 18-A-9 worldboss's deck; reference starter deck under 18-A-1's field; reference deck (Map 20) under 18-A-2's field; expected player deck (expectedPlayerDeck) under 18-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:strike-first | economy (4 resource makers); strike-first x8 | 76% (72%-81%) | 0.8 | 0: 4, 1: 16 | 4x Spotted Hyena, 4x Peregrine Falcon, 4x Greater Roadrunner, 3x Antlion, 3x Dune Packrat, 2x Barrel Cactus | 9 |
| 2 | open | economy (4 resource makers); poison x6 | 71% (66%-75%) | 0.65 | 0: 7, 1: 13 | 4x Spotted Hyena, 4x Greater Roadrunner, 3x Dune Packrat, 3x Hoopoe, 3x Spitting Cobra, 3x Yellow-bellied Sea Snake | 0 |
| 3 | family:ranged | economy (4 resource makers); ranged x10 | 69% (64%-74%) | 0.8 | 0: 4, 1: 16 | 4x Spotted Hyena, 4x Horned Lizard, 3x Dune Packrat, 3x Fire Hawk, 3x Spitting Cobra, 3x Stoat | 10 |
| 4 | big | big (8 copies at 2+ Lumber, average 1.4); ranged x9; strike-first x6 | 57% (51%-62%) | 1.4 | 0: 4, 1: 8, 2: 4, 3: 4 | 4x Frilled Lizard, 4x Hoopoe, 4x Pyroclast Wyrm, 3x Dune Packrat, 3x Spitting Cobra, 2x Common Kestrel | 11 |

## Per opponent

| Deck | fight:18-A-1 | fight:18-A-2 | fight:18-A-3 | fight:18-A-4 | fight:18-A-5 | fight:18-A-6 | fight:18-A-7 | fight:18-A-8 | fight:18-A-9 | ref:starter | ref:road20 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 family:strike-first | 83% | 100% | 88% | 63% | 79% | 79% | 83% | 46% | 79% | 88% | 54% | 75% |
| 2 open | 100% | 100% | 67% | 58% | 100% | 75% | 79% | 54% | 58% | 83% | 25% | 50% |
| 3 family:ranged | 88% | 88% | 54% | 71% | 96% | 71% | 83% | 54% | 58% | 83% | 25% | 54% |
| 4 big | 79% | 75% | 71% | 54% | 79% | 67% | 54% | 42% | 58% | 58% | 17% | 25% |
