# Focused decks: Map 18 The Canopy (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map my --pool amber-cicada,barkplate-beetle,blue-ringed-octopus,bolas-spider,camouflage-frog,dhole-matriarch,dhole-runner,diving-bell-spider,dust-hyena,fishing-cat,fungus-gnat-cloud,glasswing-butterfly,gloom-gibbon,hoopoe-herald,howler-monkey,ironback-gorilla,jaguar-stalker,kinkajou-lurker,leopard-slug,mangrove-manatee,marula-monkey,mosquito-cloud,proboscis-monkey,siege-rhino,silverback-brawler,stoat-cutthroat,velvet-worm,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:cleave,open --anchor amber-cicada,bolas-spider,camouflage-frog,dhole-matriarch,dhole-runner,fishing-cat,glasswing-butterfly,gloom-gibbon,howler-monkey,ironback-gorilla,jaguar-stalker,kinkajou-lurker,mosquito-cloud,proboscis-monkey,silverback-brawler,velvet-worm --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13008 games in 183 s.

- The list (28): Cicada, Bark Beetle, Blue-ringed Octopus, Bolas Spider, Camouflage Frog, Dhole Matriarch, Dhole, Diving Bell Spider, Spotted Hyena, Fishing Cat, Fungus Gnat, Glasswing Butterfly, Gloom Gibbon, Hoopoe, Howler Monkey, Ironback Gorilla, Jaguar, Kinkajou, Leopard Slug, Manatee, Vervet Monkey, Mosquito, Proboscis Monkey, Armoured Rhino, Mountain Gorilla, Stoat, Velvet Worm, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 14-A-1 skirmish's deck; 14-A-2 skirmish's deck; 14-A-3 skirmish's deck; 14-A-4 elite's deck; 14-A-5 miniboss's deck; reference starter deck under 14-A-1's field; reference deck (Map 18) under 14-A-2's field; expected player deck (expectedPlayerDeck) under 14-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (10 copies at 1+ Lumber, average 0.5); night x7 | 91% (88%-95%) | 0.5 | 0: 10, 1: 10 | 4x Hoopoe, 4x Kinkajou, 3x Spotted Hyena, 3x Glasswing Butterfly, 3x Howler Monkey, 3x Wolf Spider | 7 |
| 2 | swarm | swarm (15 copies at 0 Lumber); night x8 | 89% (84%-93%) | 0.25 | 0: 15, 1: 5 | 4x Hoopoe, 4x Howler Monkey, 4x Kinkajou, 4x Mosquito, 3x Spotted Hyena, 1x Jaguar | 9 |
| 3 | open | big (10 copies at 1+ Lumber, average 0.5); flying x7 | 88% (84%-92%) | 0.5 | 0: 10, 1: 10 | 4x Kinkajou, 4x Mosquito, 3x Fungus Gnat, 3x Glasswing Butterfly, 3x Hoopoe, 3x Wolf Spider | 0 |
| 4 | family:cleave | big (12 copies at 1+ Lumber, average 0.6); cleave x9 | 85% (81%-90%) | 0.6 | 0: 8, 1: 12 | 4x Hoopoe, 4x Howler Monkey, 3x Fishing Cat, 3x Jaguar, 3x Stoat, 3x Wolf Spider | 14 |

## Per opponent

| Deck | fight:14-A-1 | fight:14-A-2 | fight:14-A-3 | fight:14-A-4 | fight:14-A-5 | ref:starter | ref:road18 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 big | 100% | 100% | 88% | 100% | 92% | 96% | 58% | 96% |
| 2 swarm | 96% | 96% | 92% | 88% | 88% | 100% | 67% | 83% |
| 3 open | 88% | 100% | 100% | 96% | 88% | 83% | 71% | 79% |
| 4 family:cleave | 92% | 92% | 79% | 100% | 88% | 96% | 58% | 79% |
