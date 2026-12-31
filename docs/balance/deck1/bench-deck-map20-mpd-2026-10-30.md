# Focused decks: Map 20 The Pale Desert (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mpd --pool antlion-pit,banded-sea-krait,barrel-cactus,blue-ringed-octopus,caustic-scorpion,cottonmouth-matriarch,dromedary,dune-jackal,dune-jackal-scout,dune-packrat,dust-devil-kestrel,dust-hyena,fennec-fox,field-vole,fire-hawk,frillneck-duelist,hollow-belly-rat,hoopoe-herald,horned-lizard,pale-oryx,pyroclast-wyrm,roadrunner-courier,siege-rhino,spitting-cobra,stoat-cutthroat,wolf-spider-mother,yellow-bellied-sea-snake --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,family:poison,family:ranged,open --anchor antlion-pit,barrel-cactus,caustic-scorpion,dromedary,dune-jackal,dune-jackal-scout,dune-packrat,dust-devil-kestrel,fennec-fox,fire-hawk,hollow-belly-rat,horned-lizard,pale-oryx,pyroclast-wyrm,roadrunner-courier,spitting-cobra --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13296 games in 246 s.

- The list (27): Antlion, Banded Sea Krait, Barrel Cactus, Blue-ringed Octopus, Scorpion, Cottonmouth, Dromedary, Golden Jackal, Dune Jackal Scout, Dune Packrat, Common Kestrel, Spotted Hyena, Fennec Fox, Field Vole, Fire Hawk, Frilled Lizard, Brown Rat, Hoopoe, Horned Lizard, Arabian Oryx, Pyroclast Wyrm, Greater Roadrunner, Armoured Rhino, Spitting Cobra, Stoat, Wolf Spider, Yellow-bellied Sea Snake.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 18-A-1 skirmish's deck; 18-A-2 skirmish's deck; 18-A-3 skirmish's deck; 18-A-4 skirmish's deck; 18-A-5 skirmish's deck; 18-A-6 skirmish's deck; 18-A-7 skirmish's deck; 18-A-8 elite's deck; 18-A-9 worldboss's deck; reference starter deck under 18-A-1's field; reference deck (Map 20) under 18-A-2's field; expected player deck (expectedPlayerDeck) under 18-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | family:poison | poison x10 | 82% (77%-86%) | 1 | 1: 20 | 4x Banded Sea Krait, 4x Brown Rat, 3x Blue-ringed Octopus, 3x Dune Packrat, 3x Greater Roadrunner, 3x Yellow-bellied Sea Snake | 14 |
| 2 | open | midrange (average 0.8 Lumber) | 76% (71%-81%) | 0.8 | 0: 4, 1: 16 | 4x Field Vole, 4x Greater Roadrunner, 3x Barrel Cactus, 3x Dune Jackal Scout, 3x Dune Packrat, 3x Fire Hawk | 0 |
| 3 | family:ranged | ranged x10; poison x6 | 69% (65%-74%) | 1 | 1: 20 | 4x Dromedary, 4x Horned Lizard, 3x Dune Packrat, 3x Fire Hawk, 3x Spitting Cobra, 3x Yellow-bellied Sea Snake | 14 |
| 4 | big | big (8 copies at 2+ Lumber, average 1.3) | 58% (52%-64%) | 1.3 | 0: 6, 1: 6, 2: 4, 3: 4 | 4x Field Vole, 4x Frilled Lizard, 4x Pyroclast Wyrm, 3x Dune Packrat, 3x Brown Rat, 2x Spotted Hyena | 13 |

## Per opponent

| Deck | fight:18-A-1 | fight:18-A-2 | fight:18-A-3 | fight:18-A-4 | fight:18-A-5 | fight:18-A-6 | fight:18-A-7 | fight:18-A-8 | fight:18-A-9 | ref:starter | ref:road20 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 family:poison | 96% | 88% | 67% | 75% | 83% | 88% | 79% | 96% | 75% | 96% | 54% | 83% |
| 2 open | 88% | 71% | 67% | 63% | 92% | 79% | 88% | 71% | 71% | 96% | 46% | 83% |
| 3 family:ranged | 92% | 88% | 58% | 50% | 96% | 92% | 46% | 50% | 75% | 88% | 25% | 75% |
| 4 big | 71% | 71% | 29% | 58% | 67% | 58% | 50% | 67% | 67% | 63% | 42% | 54% |
