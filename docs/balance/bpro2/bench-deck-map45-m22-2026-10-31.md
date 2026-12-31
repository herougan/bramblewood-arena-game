# Focused decks: Map 45 Rimefire Springs (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m22 --pool ashwing-ptarmigan,caldera-snow-leopard,cinder-gecko,cinder-stoker,dust-hyena,ember-jackal,frost-thistle-lynx,glacier-wolf-pack,grave-grin-hyena,ice-petrel,lava-lizard,marmot-stonecutter,mountain-hare,permafrost-mammoth,pumice-beetle,scree-goat,snowcock,sulfur-vent-crab,tardigrade,ur-elk,woodland-brawler --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus economy,big,swarm,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7194 games in 115 s.

- The list (21): Rock Ptarmigan, Snow Leopard, Tokay Gecko, Cinder Stoker, Spotted Hyena, Ember Jackal, Frost Thistle Lynx, Glacier Wolf Pack, Grave-Grin Hyena, Snow Petrel, Lava Lizard, Marmot Stonecutter, Mountain Hare, Permafrost Mammoth, Pumice Beetle, Mountain Goat, Snowcock, Sulfur Vent Crab, Tardigrade, Ür-Elk, Woodland Brawler.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 22-1 skirmish's deck; 22-2 skirmish's deck; 22-3 skirmish's deck; 22-4 skirmish's deck; 22-5 skirmish's deck; 22-6 elite's deck; 22-7 elite's deck; 22-8 boss's deck; reference starter deck under 22-1's field; reference deck (Map 45) under 22-2's field; expected player deck (expectedPlayerDeck) under 22-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | economy | economy (8 resource makers) | 73% (69%-78%) | 0.45 | 0: 11, 1: 9 | 4x Cinder Stoker, 4x Spotted Hyena, 4x Pumice Beetle, 3x Rock Ptarmigan, 3x Tokay Gecko, 2x Snow Leopard | 14 |
| 2 | swarm | swarm (15 copies at 0 Lumber); economy (4 resource makers); strike-first x7 | 73% (69%-78%) | 0.25 | 0: 15, 1: 5 | 4x Cinder Stoker, 4x Spotted Hyena, 4x Grave-Grin Hyena, 4x Mountain Goat, 3x Mountain Hare, 1x Ember Jackal | 15 |
| 3 | open | midrange (average 0.6 Lumber) | 72% (67%-76%) | 0.6 | 0: 8, 1: 12 | 4x Grave-Grin Hyena, 4x Sulfur Vent Crab, 3x Rock Ptarmigan, 3x Ember Jackal, 3x Snow Petrel, 3x Pumice Beetle | 0 |
| 4 | big | big (8 copies at 2+ Lumber, average 1.2); bleed x8 | 60% (55%-65%) | 1.2 | 0: 4, 1: 8, 2: 8 | 4x Cinder Stoker, 4x Frost Thistle Lynx, 4x Glacier Wolf Pack, 4x Snowcock, 2x Snow Leopard, 2x Ember Jackal | 18 |

## Per opponent

| Deck | fight:22-1 | fight:22-2 | fight:22-3 | fight:22-4 | fight:22-5 | fight:22-6 | fight:22-7 | fight:22-8 | ref:starter | ref:road45 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 economy | 67% | 100% | 100% | 71% | 67% | 88% | 92% | 54% | 96% | 0% | 75% |
| 2 swarm | 83% | 100% | 96% | 58% | 63% | 79% | 71% | 67% | 100% | 8% | 83% |
| 3 open | 63% | 100% | 100% | 71% | 46% | 79% | 67% | 54% | 100% | 21% | 88% |
| 4 big | 75% | 88% | 79% | 58% | 38% | 79% | 60% | 54% | 75% | 8% | 46% |
