# Focused decks: Map 30 The Tar Pits (2027-01-02)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mtr --pool anhinga-spearbird,baby-horned-capybara,banded-sea-krait,barrow-leech-bat,basalt-boar,beetle-battering-ram,bison-bulldozer,carrion-crow,corpse-flower-beetle,dire-wolf-fossil,dune-packrat,fishing-cat,flagellant-vulture,grindstone-boar,mosquito-cloud,prospector-mole,raven-scout,sabretooth-fossil,sandstorm-roc,skull-vulture,squires-mount,stoat-cutthroat,swamp-rabbit,timber-wolf-pack,walrus-icebreaker,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor barrow-leech-bat,basalt-boar,bison-bulldozer,carrion-crow,corpse-flower-beetle,dire-wolf-fossil,dune-packrat,flagellant-vulture,grindstone-boar,raven-scout,sabretooth-fossil,sandstorm-roc,skull-vulture,timber-wolf-pack --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7100 games in 161 s.

- The list (26): Anhinga, Capybara, Sea Krait, Common Vampire Bat, Wild Boar, Beetle Battering-Ram, Bison, Carrion Crow, Burying Beetle, Dire Wolf Bones, Dune Packrat, Fishing Cat, Flagellant Vulture, Grindstone Boar, Mosquito, Prospector Mole, Raven Scout, Sabre-tooth Skull, Vulture, Skull Vulture, Squire's Mount, Stoat, Swamp Rabbit, Grey Wolf, Walrus, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 68-1 skirmish's deck; 68-2 skirmish's deck; 68-3 skirmish's deck; 68-4 skirmish's deck; 68-5 elite's deck; 68-6 elite's deck; 68-7 boss's deck; reference starter deck under 68-1's field; reference deck (Map 30) under 68-2's field; expected player deck (expectedPlayerDeck) under 68-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | big (17 copies at 1+ Lumber, average 0.8); flying x9; evasion x6 | 68% (62%-73%) | 0.85 | 0: 3, 1: 17 | 4x Grindstone Boar, 4x Skull Vulture, 4x Grey Wolf, 3x Carrion Crow, 3x Dune Packrat, 2x Anhinga | 0 |
| 2 | swarm | swarm (14 copies at 0 Lumber); flying x14 | 64% (59%-70%) | 0.3 | 0: 14, 1: 6 | 4x Mosquito, 4x Skull Vulture, 4x Swamp Rabbit, 3x Carrion Crow, 3x Raven Scout, 2x Burying Beetle | 13 |
| 3 | big | big (14 copies at 1+ Lumber, average 0.7); flying x10 | 63% (58%-69%) | 0.7 | 0: 6, 1: 14 | 4x Common Vampire Bat, 4x Grindstone Boar, 3x Carrion Crow, 3x Dune Packrat, 3x Raven Scout, 3x Squire's Mount | 10 |
| 4 | economy | big (14 copies at 1+ Lumber, average 0.7); economy (7 resource makers); flying x7 | 60% (55%-65%) | 0.7 | 0: 6, 1: 14 | 4x Burying Beetle, 4x Flagellant Vulture, 4x Skull Vulture, 3x Carrion Crow, 3x Swamp Rabbit, 2x Walrus | 13 |

## Per opponent

| Deck | fight:68-1 | fight:68-2 | fight:68-3 | fight:68-4 | fight:68-5 | fight:68-6 | fight:68-7 | ref:starter | ref:road30 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 88% | 54% | 88% | 54% | 75% | 75% | 54% | 96% | 29% | 63% |
| 2 swarm | 67% | 75% | 88% | 54% | 71% | 63% | 46% | 96% | 29% | 54% |
| 3 big | 79% | 75% | 88% | 50% | 96% | 58% | 42% | 88% | 21% | 38% |
| 4 economy | 67% | 67% | 96% | 50% | 79% | 67% | 54% | 75% | 0% | 46% |
