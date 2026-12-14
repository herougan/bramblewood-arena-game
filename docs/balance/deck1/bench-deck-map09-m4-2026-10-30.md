# Focused decks: Map 9 Caves & Alcoves (2026-12-13)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m4 --pool barkplate-beetle,bee-forager,bombardier-beetle,cave-bat-swarm,cave-cricket,cave-flitter,cave-olm,cave-pseudoscorpion,cinder-gecko,corpse-flower-beetle,diving-bell-spider,driftwood-crab,echo-screecher,gallery-orb-weaver,gannet-nestweaver,ghost-crayfish,giant-cave-huntsman,glow-worm,glowworm-cluster,guano-beetle,hawthorn-shieldbug,hedgehog-scout,kittiwake-flock,millipede-hauler,mudpuppy,nutria-reedcutter,planarian-splitter,quarry-mole,stalactite-golem,star-nosed-mole,vampire-bat,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus economy,big,swarm,open --anchor cave-bat-swarm,cave-cricket,cave-flitter,cave-olm,cave-pseudoscorpion,cinder-gecko,corpse-flower-beetle,driftwood-crab,echo-screecher,gallery-orb-weaver,ghost-crayfish,giant-cave-huntsman,glow-worm,glowworm-cluster,guano-beetle,hawthorn-shieldbug,quarry-mole,stalactite-golem,star-nosed-mole,wolf-spider-mother --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13288 games in 198 s.

- The list (32): Bark Beetle, Bee Forager, Bombardier Beetle, Cave Bat Swarm, Cave Cricket, Cave Flitter, Cave Olm, Pseudoscorpion, Tokay Gecko, Burying Beetle, Diving Bell Spider, Driftwood Crab, Echo Screecher, Orb-weaver Spider, Northern Gannet, Cave Crayfish, Huntsman Spider, Glow-worm, Glowworm Cluster, Guano Beetle, Hawthorn Shieldbug, Hedgehog Scout, Kittiwake, Millipede, Mudpuppy, Nutria, Planarian, European Mole, Common Pill Bug, Star-nosed Mole, Vampire Bat, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 8-1 skirmish's deck; 8-2 skirmish's deck; 8-3 skirmish's deck; 8-4 skirmish's deck; 8-5 skirmish's deck; 8-6 skirmish's deck; 8-7 elite's deck; 8-8 miniboss's deck; reference starter deck under 8-1's field; reference deck (Map 9) under 8-2's field; expected player deck (expectedPlayerDeck) under 8-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | big (8 copies at 1+ Lumber, average 0.4); flying x8 | 94% (92%-97%) | 0.4 | 0: 12, 1: 8 | 4x Bee Forager, 4x Bombardier Beetle, 4x Cave Flitter, 4x Pseudoscorpion, 3x Wolf Spider, 1x Hawthorn Shieldbug | 0 |
| 2 | swarm | swarm (18 copies at 0 Lumber); flying x10 | 94% (91%-97%) | 0.1 | 0: 18, 1: 2 | 4x Cave Flitter, 4x Pseudoscorpion, 4x Star-nosed Mole, 3x Cave Bat Swarm, 3x Vampire Bat, 2x Bombardier Beetle | 10 |
| 3 | big | big (11 copies at 1+ Lumber, average 0.6); flying x7 | 93% (90%-96%) | 0.55 | 0: 9, 1: 11 | 4x Echo Screecher, 4x Orb-weaver Spider, 3x Pseudoscorpion, 3x Northern Gannet, 3x Guano Beetle, 3x Wolf Spider | 14 |
| 4 | economy | swarm (20 copies at 0 Lumber); economy (8 resource makers); flying x8 | 92% (90%-95%) | 0 | 0: 20 | 4x Pseudoscorpion, 4x Northern Gannet, 4x Glowworm Cluster, 4x Mudpuppy, 3x Cave Bat Swarm, 1x Cave Flitter | 15 |

## Per opponent

| Deck | fight:8-1 | fight:8-2 | fight:8-3 | fight:8-4 | fight:8-5 | fight:8-6 | fight:8-7 | fight:8-8 | ref:starter | ref:road9 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 92% | 96% | 100% | 100% | 96% | 100% | 100% | 92% | 92% | 75% | 96% |
| 2 swarm | 88% | 100% | 100% | 100% | 100% | 100% | 96% | 100% | 92% | 67% | 92% |
| 3 big | 88% | 92% | 100% | 100% | 92% | 100% | 100% | 100% | 88% | 71% | 96% |
| 4 economy | 96% | 96% | 100% | 100% | 63% | 100% | 96% | 100% | 96% | 75% | 96% |
