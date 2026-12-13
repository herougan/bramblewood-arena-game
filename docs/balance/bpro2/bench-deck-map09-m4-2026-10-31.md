# Focused decks: Map 9 Caves & Alcoves (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m4 --pool cave-bat-swarm,cave-cricket,cave-flitter,cave-olm,cave-pseudoscorpion,cinder-gecko,corpse-flower-beetle,driftwood-crab,echo-screecher,gallery-orb-weaver,ghost-crayfish,giant-cave-huntsman,glow-worm,glowworm-cluster,guano-beetle,hawthorn-shieldbug,quarry-mole,stalactite-golem,star-nosed-mole,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus economy,big,swarm,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7238 games in 97 s.

- The list (20): Cave Bat Swarm, Cave Cricket, Cave Flitter, Cave Olm, Pseudoscorpion, Tokay Gecko, Burying Beetle, Driftwood Crab, Echo Screecher, Orb-weaver Spider, Cave Crayfish, Huntsman Spider, Glow-worm, Glowworm Cluster, Guano Beetle, Hawthorn Shieldbug, European Mole, Common Pill Bug, Star-nosed Mole, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 8-1 skirmish's deck; 8-2 skirmish's deck; 8-3 skirmish's deck; 8-4 skirmish's deck; 8-5 skirmish's deck; 8-6 skirmish's deck; 8-7 elite's deck; 8-8 miniboss's deck; reference starter deck under 8-1's field; reference deck (Map 9) under 8-2's field; expected player deck (expectedPlayerDeck) under 8-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (16 copies at 0 Lumber) | 95% (93%-98%) | 0.2 | 0: 16, 1: 4 | 4x Pseudoscorpion, 4x Guano Beetle, 4x European Mole, 4x Star-nosed Mole, 3x Cave Bat Swarm, 1x Glowworm Cluster | 16 |
| 2 | big | big (12 copies at 1+ Lumber, average 0.6); economy (4 resource makers); flying x8 | 92% (89%-95%) | 0.6 | 0: 8, 1: 12 | 4x Cave Flitter, 4x Pseudoscorpion, 4x Driftwood Crab, 4x Echo Screecher, 3x Wolf Spider, 1x Hawthorn Shieldbug | 16 |
| 3 | economy | big (9 copies at 1+ Lumber, average 0.5); economy (8 resource makers); swarm x6; strike-first x6 | 90% (87%-93%) | 0.45 | 0: 11, 1: 9 | 4x Tokay Gecko, 4x Driftwood Crab, 4x Glowworm Cluster, 3x Cave Bat Swarm, 3x Wolf Spider, 2x Huntsman Spider | 13 |
| 4 | open | swarm (16 copies at 0 Lumber); flying x7 | 83% (79%-87%) | 0.2 | 0: 16, 1: 4 | 4x Cave Cricket, 4x Cave Flitter, 4x Tokay Gecko, 4x Cave Crayfish, 3x Cave Bat Swarm, 1x Star-nosed Mole | 0 |

## Per opponent

| Deck | fight:8-1 | fight:8-2 | fight:8-3 | fight:8-4 | fight:8-5 | fight:8-6 | fight:8-7 | fight:8-8 | ref:starter | ref:road9 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 swarm | 100% | 100% | 100% | 100% | 92% | 100% | 100% | 88% | 96% | 79% | 92% |
| 2 big | 96% | 88% | 100% | 100% | 88% | 100% | 96% | 92% | 92% | 67% | 96% |
| 3 economy | 83% | 96% | 100% | 100% | 83% | 100% | 96% | 100% | 83% | 46% | 100% |
| 4 open | 83% | 92% | 100% | 100% | 83% | 100% | 96% | 75% | 67% | 21% | 96% |
