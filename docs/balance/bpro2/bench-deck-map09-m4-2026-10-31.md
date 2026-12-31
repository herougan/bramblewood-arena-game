# Focused decks: Map 9 Caves & Alcoves (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map m4 --pool cave-bat-swarm,cave-cricket,cave-flitter,cave-olm,cave-pseudoscorpion,cinder-gecko,corpse-flower-beetle,driftwood-crab,echo-screecher,gallery-orb-weaver,ghost-crayfish,giant-cave-huntsman,glow-worm,glowworm-cluster,guano-beetle,hawthorn-shieldbug,quarry-mole,stalactite-golem,star-nosed-mole,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus economy,big,swarm,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7304 games in 88 s.

- The list (20): Cave Bat Swarm, Cave Cricket, Cave Flitter, Cave Olm, Pseudoscorpion, Tokay Gecko, Burying Beetle, Driftwood Crab, Echo Screecher, Orb-weaver Spider, Cave Crayfish, Huntsman Spider, Glow-worm, Glowworm Cluster, Guano Beetle, Hawthorn Shieldbug, European Mole, Common Pill Bug, Star-nosed Mole, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 8-1 skirmish's deck; 8-2 skirmish's deck; 8-3 skirmish's deck; 8-4 skirmish's deck; 8-5 skirmish's deck; 8-6 skirmish's deck; 8-7 elite's deck; 8-8 miniboss's deck; reference starter deck under 8-1's field; reference deck (Map 9) under 8-2's field; expected player deck (expectedPlayerDeck) under 8-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | swarm (17 copies at 0 Lumber); economy (4 resource makers); swarm x6; night x6 | 97% (94%-99%) | 0.15 | 0: 17, 1: 3 | 4x Pseudoscorpion, 4x Glowworm Cluster, 4x Star-nosed Mole, 3x Cave Bat Swarm, 3x Wolf Spider, 2x Cave Olm | 0 |
| 2 | swarm | swarm (15 copies at 0 Lumber) | 95% (93%-98%) | 0.25 | 0: 15, 1: 5 | 4x Cave Olm, 4x Pseudoscorpion, 4x Tokay Gecko, 4x Orb-weaver Spider, 3x Cave Bat Swarm, 1x Hawthorn Shieldbug | 11 |
| 3 | economy | big (9 copies at 1+ Lumber, average 0.5); economy (8 resource makers) | 93% (90%-96%) | 0.45 | 0: 11, 1: 9 | 4x Driftwood Crab, 4x Glow-worm, 4x Glowworm Cluster, 4x European Mole, 3x Cave Bat Swarm, 1x Echo Screecher | 13 |
| 4 | big | big (9 copies at 1+ Lumber, average 0.5); economy (4 resource makers); night x8 | 92% (89%-95%) | 0.45 | 0: 11, 1: 9 | 4x Cave Olm, 4x Glowworm Cluster, 4x European Mole, 3x Cave Bat Swarm, 3x Huntsman Spider, 2x Hawthorn Shieldbug | 11 |

## Per opponent

| Deck | fight:8-1 | fight:8-2 | fight:8-3 | fight:8-4 | fight:8-5 | fight:8-6 | fight:8-7 | fight:8-8 | ref:starter | ref:road9 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 100% | 96% | 100% | 100% | 96% | 100% | 96% | 96% | 96% | 83% | 100% |
| 2 swarm | 100% | 100% | 100% | 100% | 96% | 100% | 100% | 92% | 96% | 71% | 96% |
| 3 economy | 100% | 88% | 100% | 100% | 79% | 96% | 100% | 92% | 100% | 71% | 100% |
| 4 big | 100% | 92% | 100% | 96% | 83% | 100% | 92% | 88% | 100% | 63% | 100% |
