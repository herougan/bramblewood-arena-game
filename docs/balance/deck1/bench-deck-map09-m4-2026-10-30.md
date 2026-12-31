# Focused decks: Map 9 Caves & Alcoves (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m4 --pool barkplate-beetle,bee-forager,bombardier-beetle,cave-bat-swarm,cave-cricket,cave-flitter,cave-olm,cave-pseudoscorpion,cinder-gecko,conch-crawler,corpse-flower-beetle,diving-bell-spider,driftwood-crab,echo-screecher,gallery-orb-weaver,gannet-nestweaver,ghost-crayfish,giant-cave-huntsman,glow-worm,glowworm-cluster,grey-seal-bull,guano-beetle,hawthorn-shieldbug,kittiwake-flock,millipede-hauler,mudpuppy,nutria-reedcutter,planarian-splitter,quarry-mole,stalactite-golem,star-nosed-mole,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor cave-bat-swarm,cave-cricket,cave-flitter,cave-olm,cave-pseudoscorpion,cinder-gecko,corpse-flower-beetle,driftwood-crab,echo-screecher,gallery-orb-weaver,ghost-crayfish,giant-cave-huntsman,glow-worm,glowworm-cluster,guano-beetle,hawthorn-shieldbug,quarry-mole,stalactite-golem,star-nosed-mole,wolf-spider-mother --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13948 games in 221 s.

- The list (32): Bark Beetle, Bee Forager, Bombardier Beetle, Cave Bat Swarm, Cave Cricket, Cave Flitter, Cave Olm, Pseudoscorpion, Tokay Gecko, Conch, Burying Beetle, Diving Bell Spider, Driftwood Crab, Echo Screecher, Orb-weaver Spider, Northern Gannet, Cave Crayfish, Huntsman Spider, Glow-worm, Glowworm Cluster, Grey Seal, Guano Beetle, Hawthorn Shieldbug, Kittiwake, Millipede, Mudpuppy, Nutria, Planarian, European Mole, Common Pill Bug, Star-nosed Mole, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 8-1 skirmish's deck; 8-2 skirmish's deck; 8-3 skirmish's deck; 8-4 skirmish's deck; 8-5 skirmish's deck; 8-6 skirmish's deck; 8-7 elite's deck; 8-8 miniboss's deck; reference starter deck under 8-1's field; reference deck (Map 9) under 8-2's field; expected player deck (expectedPlayerDeck) under 8-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (8 copies at 1+ Lumber, average 0.4); economy (4 resource makers) | 98% (96%-100%) | 0.4 | 0: 12, 1: 8 | 4x Pseudoscorpion, 4x Glowworm Cluster, 4x Planarian, 4x European Mole, 3x Guano Beetle, 1x Cave Bat Swarm | 16 |
| 2 | swarm | swarm (15 copies at 0 Lumber); economy (4 resource makers) | 97% (95%-99%) | 0.25 | 0: 15, 1: 5 | 4x Glowworm Cluster, 4x Guano Beetle, 4x Mudpuppy, 3x Pseudoscorpion, 3x Wolf Spider, 2x European Mole | 13 |
| 3 | economy | swarm (14 copies at 0 Lumber); economy (7 resource makers) | 93% (90%-96%) | 0.3 | 0: 14, 1: 6 | 4x Pseudoscorpion, 4x Northern Gannet, 3x Burying Beetle, 3x Driftwood Crab, 3x Glow-worm, 3x Mudpuppy | 20 |
| 4 | open | big (10 copies at 1+ Lumber, average 0.5); economy (4 resource makers); armor x7; guard x7 | 91% (88%-94%) | 0.5 | 0: 10, 1: 10 | 4x Glowworm Cluster, 4x Hawthorn Shieldbug, 4x Nutria, 3x Grey Seal, 3x Wolf Spider, 2x Cave Olm | 0 |

## Per opponent

| Deck | fight:8-1 | fight:8-2 | fight:8-3 | fight:8-4 | fight:8-5 | fight:8-6 | fight:8-7 | fight:8-8 | ref:starter | ref:road9 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 100% | 96% | 100% | 100% | 100% | 100% | 100% | 100% | 100% | 83% | 100% |
| 2 swarm | 100% | 92% | 100% | 100% | 100% | 100% | 100% | 100% | 100% | 79% | 100% |
| 3 economy | 100% | 96% | 100% | 96% | 96% | 92% | 96% | 92% | 88% | 79% | 92% |
| 4 open | 100% | 88% | 100% | 100% | 96% | 92% | 100% | 88% | 100% | 38% | 100% |
