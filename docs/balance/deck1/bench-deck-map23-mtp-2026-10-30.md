# Focused decks: Map 23 The Tide Pools (2027-01-02)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mtp --pool beluga,blue-ringed-octopus,cleaner-wrasse,crown-of-thorns-star,dust-hyena,giant-clam,grey-seal-bull,krill-swarm,limpet-clinger,moon-jelly,pincushion-urchin,rock-pool-starfish,sea-cucumber,sea-hare,shingle-urchin,siege-rhino,stoat-cutthroat,swordfish-spearman,tide-pool-crab,tidepool-trapper-crab,walrus-icebreaker,whale-shark,wolf-spider-mother,yellow-bellied-sea-snake --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed deck1 --focus big,swarm,family:tide,open --anchor beluga,cleaner-wrasse,giant-clam,limpet-clinger,moon-jelly,pincushion-urchin,rock-pool-starfish,sea-cucumber,sea-hare,shingle-urchin,tide-pool-crab,tidepool-trapper-crab --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 6860 games in 587 s.

- The list (24): Beluga, Blue-ringed Octopus, Cleaner Wrasse, Crown-of-thorns Star, Spotted Hyena, Giant Clam, Grey Seal, Krill, Limpet, Moon Jelly, Pincushion Urchin, Common Starfish, Sea Cucumber, Sea Hare, Shingle Urchin, Armoured Rhino, Stoat, Swordfish, Tide Pool Crab, Tidepool Trapper Crab, Walrus, Whale Shark, Wolf Spider, Sea Snake.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 62-1 skirmish's deck; 62-2 skirmish's deck; 62-3 skirmish's deck; 62-4 skirmish's deck; 62-5 elite's deck; 62-6 elite's deck; 62-7 miniboss's deck; reference starter deck under 62-1's field; reference deck (Map 23) under 62-2's field; expected player deck (expectedPlayerDeck) under 62-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (8 copies at 1 Lumber, average 0.4); tide x17 | 85% (81%-88%) | 0.4 | 0: 12, 1: 8 | 4x Giant Clam, 4x Krill, 4x Moon Jelly, 4x Sea Cucumber, 3x Spotted Hyena, 1x Tide Pool Crab | 6 |
| 2 | swarm | swarm (14 copies at 0 Lumber); tide x13; armor x11 | 84% (80%-88%) | 0.3 | 0: 14, 1: 6 | 4x Tide Pool Crab, 4x Tidepool Trapper Crab, 3x Giant Clam, 3x Krill, 3x Moon Jelly, 3x Wolf Spider | 12 |
| 3 | family:tide | swarm (14 copies at 0 Lumber); economy (4 resource makers); tide x13 | 83% (79%-87%) | 0.3 | 0: 14, 1: 6 | 4x Spotted Hyena, 4x Krill, 4x Moon Jelly, 3x Cleaner Wrasse, 3x Giant Clam, 2x Limpet | 9 |
| 4 | open | big (10 copies at 1 Lumber, average 0.5); tide x18; armor x8 | 82% (78%-86%) | 0.5 | 0: 10, 1: 10 | 4x Giant Clam, 4x Krill, 4x Limpet, 4x Sea Cucumber, 2x Moon Jelly, 2x Armoured Rhino | 0 |

## Per opponent

| Deck | fight:62-1 | fight:62-2 | fight:62-3 | fight:62-4 | fight:62-5 | fight:62-6 | fight:62-7 | ref:starter | ref:road23 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 96% | 83% | 100% | 79% | 100% | 79% | 88% | 100% | 29% | 92% |
| 2 swarm | 96% | 88% | 100% | 79% | 100% | 67% | 88% | 100% | 29% | 92% |
| 3 family:tide | 96% | 92% | 88% | 92% | 92% | 83% | 92% | 96% | 21% | 83% |
| 4 open | 96% | 79% | 100% | 92% | 100% | 75% | 92% | 96% | 21% | 67% |
