# Focused decks: Map 45 Rimefire Springs (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m22 --pool arctic-tern,ashwing-ptarmigan,badger-berserker,battlement-heron,caldera-snow-leopard,cinder-gecko,cinder-stoker,dust-hyena,ember-jackal,ember-revenant,frost-thistle-lynx,frostmoon-howler,glacier-wolf-pack,glass-octopus,grave-grin-hyena,ice-petrel,lava-lizard,lone-grey-wolf,marmot-stonecutter,mountain-hare,permafrost-mammoth,polar-bear,pumice-beetle,scree-goat,snow-leopard,snowcock,squires-mount,stoat-cutthroat,sulfur-vent-crab,tardigrade,ur-elk,wolf-spider-mother,woodland-brawler --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor ashwing-ptarmigan,caldera-snow-leopard,cinder-gecko,cinder-stoker,dust-hyena,ember-jackal,frost-thistle-lynx,glacier-wolf-pack,grave-grin-hyena,ice-petrel,lava-lizard,marmot-stonecutter,mountain-hare,permafrost-mammoth,pumice-beetle,scree-goat,snowcock,sulfur-vent-crab,tardigrade,ur-elk,woodland-brawler --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13464 games in 332 s.

- The list (33): Arctic Tern, Rock Ptarmigan, Badger, Grey Heron, Snow Leopard, Tokay Gecko, Cinder Stoker, Spotted Hyena, Ember Jackal, Cassowary, Frost Thistle Lynx, Frostmoon Howler, Glacier Wolf Pack, Glass Octopus, Grave-Grin Hyena, Snow Petrel, Lava Lizard, Lone Grey Wolf, Marmot Stonecutter, Mountain Hare, Permafrost Mammoth, Polar Bear, Pumice Beetle, Mountain Goat, Highland Snow Leopard, Snowcock, Squire's Mount, Stoat, Sulfur Vent Crab, Tardigrade, Ür-Elk, Wolf Spider, Woodland Brawler.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 22-1 skirmish's deck; 22-2 skirmish's deck; 22-3 skirmish's deck; 22-4 skirmish's deck; 22-5 skirmish's deck; 22-6 elite's deck; 22-7 elite's deck; 22-8 boss's deck; reference starter deck under 22-1's field; reference deck (Map 45) under 22-2's field; expected player deck (expectedPlayerDeck) under 22-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | economy | economy (7 resource makers) | 81% (78%-85%) | 0.65 | 0: 7, 1: 13 | 4x Cinder Stoker, 4x Pumice Beetle, 4x Snowcock, 3x Spotted Hyena, 3x Wolf Spider, 2x Highland Snow Leopard | 11 |
| 2 | swarm | swarm (15 copies at 0 Lumber); strike-first x7 | 73% (69%-77%) | 0.25 | 0: 15, 1: 5 | 4x Arctic Tern, 4x Tokay Gecko, 4x Sulfur Vent Crab, 3x Grey Heron, 3x Mountain Hare, 2x Highland Snow Leopard | 14 |
| 3 | open | swarm (14 copies at 0 Lumber); economy (4 resource makers) | 73% (69%-77%) | 0.3 | 0: 14, 1: 6 | 4x Cinder Stoker, 4x Spotted Hyena, 4x Mountain Goat, 4x Sulfur Vent Crab, 2x Marmot Stonecutter, 2x Highland Snow Leopard | 0 |
| 4 | big | big (8 copies at 2+ Lumber, average 1.0); economy (4 resource makers); bleed x8; spite x8 | 59% (54%-65%) | 1 | 0: 8, 1: 4, 2: 8 | 4x Spotted Hyena, 4x Frost Thistle Lynx, 4x Glacier Wolf Pack, 4x Sulfur Vent Crab, 2x Polar Bear, 2x Highland Snow Leopard | 10 |

## Per opponent

| Deck | fight:22-1 | fight:22-2 | fight:22-3 | fight:22-4 | fight:22-5 | fight:22-6 | fight:22-7 | fight:22-8 | ref:starter | ref:road45 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 economy | 79% | 96% | 96% | 83% | 88% | 92% | 92% | 88% | 100% | 13% | 71% |
| 2 swarm | 67% | 100% | 96% | 63% | 71% | 92% | 79% | 79% | 100% | 4% | 54% |
| 3 open | 79% | 96% | 92% | 46% | 67% | 96% | 83% | 75% | 100% | 0% | 71% |
| 4 big | 54% | 79% | 83% | 54% | 46% | 88% | 54% | 63% | 92% | 4% | 38% |
