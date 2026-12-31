# Focused decks: Map 9 Caves & Alcoves (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m4 --pool barkplate-beetle,bee-forager,bombardier-beetle,cave-bat-swarm,cave-cricket,cave-flitter,cave-olm,cave-pseudoscorpion,cinder-gecko,conch-crawler,corpse-flower-beetle,driftwood-crab,echo-screecher,gallery-orb-weaver,gannet-nestweaver,ghost-crayfish,giant-cave-huntsman,glow-worm,glowworm-cluster,grey-seal-bull,guano-beetle,hawthorn-shieldbug,kittiwake-flock,limpet-clinger,millipede-hauler,mudpuppy,nutria-reedcutter,planarian-splitter,quarry-mole,stalactite-golem,star-nosed-mole,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor cave-bat-swarm,cave-cricket,cave-flitter,cave-olm,cave-pseudoscorpion,cinder-gecko,corpse-flower-beetle,driftwood-crab,echo-screecher,gallery-orb-weaver,ghost-crayfish,giant-cave-huntsman,glow-worm,glowworm-cluster,guano-beetle,hawthorn-shieldbug,quarry-mole,stalactite-golem,star-nosed-mole,wolf-spider-mother --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13442 games in 180 s.

- The list (32): Bark Beetle, Bee Forager, Bombardier Beetle, Cave Bat Swarm, Cave Cricket, Cave Flitter, Cave Olm, Pseudoscorpion, Tokay Gecko, Conch, Burying Beetle, Driftwood Crab, Echo Screecher, Orb-weaver Spider, Northern Gannet, Cave Crayfish, Huntsman Spider, Glow-worm, Glowworm Cluster, Grey Seal, Guano Beetle, Hawthorn Shieldbug, Kittiwake, Limpet, Millipede, Mudpuppy, Nutria, Planarian, European Mole, Common Pill Bug, Star-nosed Mole, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 8-1 skirmish's deck; 8-2 skirmish's deck; 8-3 skirmish's deck; 8-4 skirmish's deck; 8-5 skirmish's deck; 8-6 skirmish's deck; 8-7 elite's deck; 8-8 miniboss's deck; reference starter deck under 8-1's field; reference deck (Map 9) under 8-2's field; expected player deck (expectedPlayerDeck) under 8-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | economy | swarm (15 copies at 0 Lumber); economy (8 resource makers); flying x11; night x8 | 96% (93%-98%) | 0.25 | 0: 15, 1: 5 | 4x Pseudoscorpion, 4x Echo Screecher, 4x Northern Gannet, 4x Glowworm Cluster, 3x Cave Bat Swarm, 1x Cave Crayfish | 15 |
| 2 | open | swarm (17 copies at 0 Lumber) | 95% (93%-98%) | 0.15 | 0: 17, 1: 3 | 4x Cave Cricket, 4x Pseudoscorpion, 4x Glow-worm, 4x Guano Beetle, 3x Wolf Spider, 1x Cave Bat Swarm | 0 |
| 3 | big | big (10 copies at 1+ Lumber, average 0.5); flying x7; night x7 | 94% (92%-97%) | 0.5 | 0: 10, 1: 10 | 4x Pseudoscorpion, 4x Burying Beetle, 4x Echo Screecher, 3x Cave Bat Swarm, 3x Glowworm Cluster, 2x Wolf Spider | 13 |
| 4 | swarm | swarm (14 copies at 0 Lumber); swarm x7; flying x7 | 91% (87%-94%) | 0.3 | 0: 14, 1: 6 | 4x Pseudoscorpion, 4x Kittiwake, 3x Cave Bat Swarm, 3x Tokay Gecko, 3x Cave Crayfish, 3x Millipede | 15 |

## Per opponent

| Deck | fight:8-1 | fight:8-2 | fight:8-3 | fight:8-4 | fight:8-5 | fight:8-6 | fight:8-7 | fight:8-8 | ref:starter | ref:road9 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 economy | 100% | 88% | 100% | 100% | 100% | 92% | 100% | 92% | 100% | 88% | 96% |
| 2 open | 100% | 88% | 100% | 100% | 96% | 96% | 100% | 96% | 100% | 75% | 96% |
| 3 big | 100% | 92% | 92% | 100% | 100% | 96% | 100% | 92% | 100% | 71% | 96% |
| 4 swarm | 100% | 96% | 92% | 92% | 100% | 100% | 88% | 79% | 79% | 92% | 79% |
