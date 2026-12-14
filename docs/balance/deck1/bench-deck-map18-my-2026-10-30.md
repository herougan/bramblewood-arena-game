# Focused decks: Map 18 The Canopy (2026-12-14)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map my --pool amber-cicada,barkplate-beetle,bolas-spider,camouflage-frog,dhole-matriarch,dhole-runner,diving-bell-spider,dust-hyena,fishing-cat,fungus-gnat-cloud,glasswing-butterfly,gloom-gibbon,hoopoe-herald,howler-monkey,ironback-gorilla,jaguar-stalker,kinkajou-lurker,leopard-slug,mangrove-manatee,marula-monkey,mosquito-cloud,proboscis-monkey,siege-rhino,silverback-brawler,stoat-cutthroat,talon-archer,velvet-worm,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:cleave,open --anchor amber-cicada,bolas-spider,camouflage-frog,dhole-matriarch,dhole-runner,fishing-cat,glasswing-butterfly,gloom-gibbon,howler-monkey,ironback-gorilla,jaguar-stalker,kinkajou-lurker,mosquito-cloud,proboscis-monkey,silverback-brawler,velvet-worm --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 12864 games in 195 s.

- The list (28): Cicada, Bark Beetle, Bolas Spider, Camouflage Frog, Dhole Matriarch, Dhole, Diving Bell Spider, Spotted Hyena, Fishing Cat, Fungus Gnat, Glasswing Butterfly, Gloom Gibbon, Hoopoe, Howler Monkey, Ironback Gorilla, Jaguar, Kinkajou, Leopard Slug, Manatee, Vervet Monkey, Mosquito, Proboscis Monkey, Armoured Rhino, Mountain Gorilla, Stoat, Red-tailed Hawk, Velvet Worm, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 14-A-1 skirmish's deck; 14-A-2 skirmish's deck; 14-A-3 skirmish's deck; 14-A-4 elite's deck; 14-A-5 miniboss's deck; reference starter deck under 14-A-1's field; reference deck (Map 18) under 14-A-2's field; expected player deck (expectedPlayerDeck) under 14-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (12 copies at 1+ Lumber, average 0.6); night x8 | 91% (87%-94%) | 0.6 | 0: 8, 1: 12 | 4x Hoopoe, 4x Howler Monkey, 4x Kinkajou, 3x Glasswing Butterfly, 3x Wolf Spider, 2x Armoured Rhino | 8 |
| 2 | family:cleave | big (9 copies at 1+ Lumber, average 0.5); cleave x9; night x8 | 88% (83%-92%) | 0.45 | 0: 11, 1: 9 | 4x Howler Monkey, 4x Leopard Slug, 3x Spotted Hyena, 3x Fishing Cat, 3x Jaguar, 3x Stoat | 11 |
| 3 | swarm | swarm (15 copies at 0 Lumber); economy (4 resource makers); night x10 | 84% (80%-89%) | 0.25 | 0: 15, 1: 5 | 4x Spotted Hyena, 4x Leopard Slug, 4x Mosquito, 3x Howler Monkey, 3x Kinkajou, 2x Armoured Rhino | 11 |
| 4 | open | big (9 copies at 1+ Lumber, average 0.6); night x8 | 83% (78%-88%) | 0.6 | 0: 11, 1: 6, 2: 3 | 4x Hoopoe, 4x Howler Monkey, 4x Kinkajou, 3x Bark Beetle, 3x Spotted Hyena, 2x Jaguar | 0 |

## Per opponent

| Deck | fight:14-A-1 | fight:14-A-2 | fight:14-A-3 | fight:14-A-4 | fight:14-A-5 | ref:starter | ref:road18 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 big | 96% | 100% | 100% | 96% | 83% | 96% | 58% | 96% |
| 2 family:cleave | 88% | 96% | 88% | 83% | 83% | 100% | 63% | 100% |
| 3 swarm | 92% | 100% | 63% | 96% | 96% | 96% | 50% | 83% |
| 4 open | 79% | 100% | 83% | 79% | 92% | 88% | 54% | 92% |
