# Focused decks: Map 18 The Canopy (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map my --pool amber-cicada,barkplate-beetle,blue-ringed-octopus,bolas-spider,camouflage-frog,dhole-matriarch,dhole-runner,diving-bell-spider,dust-hyena,fishing-cat,fungus-gnat-cloud,glasswing-butterfly,gloom-gibbon,hoopoe-herald,howler-monkey,ironback-gorilla,jaguar-stalker,kinkajou-lurker,leopard-slug,mangrove-manatee,marula-monkey,mosquito-cloud,proboscis-monkey,siege-rhino,silverback-brawler,stoat-cutthroat,velvet-worm,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:cleave,open --anchor amber-cicada,bolas-spider,camouflage-frog,dhole-matriarch,dhole-runner,fishing-cat,glasswing-butterfly,gloom-gibbon,howler-monkey,ironback-gorilla,jaguar-stalker,kinkajou-lurker,mosquito-cloud,proboscis-monkey,silverback-brawler,velvet-worm --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 12960 games in 136 s.

- The list (28): Cicada, Bark Beetle, Blue-ringed Octopus, Bolas Spider, Camouflage Frog, Dhole Matriarch, Dhole, Diving Bell Spider, Spotted Hyena, Fishing Cat, Fungus Gnat, Glasswing Butterfly, Gloom Gibbon, Hoopoe, Howler Monkey, Ironback Gorilla, Jaguar, Kinkajou, Leopard Slug, Manatee, Vervet Monkey, Mosquito, Proboscis Monkey, Armoured Rhino, Mountain Gorilla, Stoat, Velvet Worm, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 14-A-1 skirmish's deck; 14-A-2 skirmish's deck; 14-A-3 skirmish's deck; 14-A-4 elite's deck; 14-A-5 miniboss's deck; reference starter deck under 14-A-1's field; reference deck (Map 18) under 14-A-2's field; expected player deck (expectedPlayerDeck) under 14-A-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (14 copies at 0 Lumber); economy (4 resource makers); evasion x6; night x6 | 92% (88%-95%) | 0.3 | 0: 14, 1: 6 | 4x Spotted Hyena, 4x Hoopoe, 4x Howler Monkey, 3x Glasswing Butterfly, 3x Jaguar, 2x Leopard Slug | 10 |
| 2 | open | big (12 copies at 1+ Lumber, average 0.6); economy (4 resource makers); night x8 | 83% (78%-88%) | 0.6 | 0: 8, 1: 12 | 4x Camouflage Frog, 4x Spotted Hyena, 4x Howler Monkey, 4x Kinkajou, 2x Dhole, 2x Jaguar | 0 |
| 3 | family:cleave | big (16 copies at 1+ Lumber, average 0.8); cleave x8; night x8 | 76% (70%-82%) | 0.8 | 0: 4, 1: 16 | 4x Camouflage Frog, 4x Howler Monkey, 4x Kinkajou, 3x Fishing Cat, 3x Jaguar, 2x Stoat | 6 |
| 4 | big | big (17 copies at 1+ Lumber, average 0.8) | 75% (69%-81%) | 0.85 | 0: 3, 1: 17 | 4x Vervet Monkey, 4x Velvet Worm, 3x Blue-ringed Octopus, 3x Howler Monkey, 3x Jaguar, 3x Manatee | 15 |

## Per opponent

| Deck | fight:14-A-1 | fight:14-A-2 | fight:14-A-3 | fight:14-A-4 | fight:14-A-5 | ref:starter | ref:road18 | ref:expected |
|---|---|---|---|---|---|---|---|---|
| 1 swarm | 92% | 96% | 92% | 79% | 96% | 100% | 83% | 96% |
| 2 open | 100% | 88% | 79% | 92% | 83% | 96% | 54% | 75% |
| 3 family:cleave | 92% | 79% | 79% | 83% | 75% | 96% | 50% | 54% |
| 4 big | 88% | 83% | 75% | 54% | 79% | 92% | 50% | 79% |
