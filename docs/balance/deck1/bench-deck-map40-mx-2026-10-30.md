# Focused decks: Map 40 Volcano Lair (2026-12-31)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mx --pool ashwing-ptarmigan,baby-bat,barrow-leech-bat,basalt-boar,beetle-battering-ram,caldera-snow-leopard,caldera-wyrm,cataphract-destrier,cave-centipede,cave-pseudoscorpion,cinder-hornet,eagle-sharpshooter,ember-revenant,giant-cave-huntsman,glass-octopus,glimmer-spider,granite-ox-golem,horned-lizard,komodo-warlord,magma-titan,obsidian-scorpion,quarry-mole,squires-mount,stoat-cutthroat,thunder-lizard,ur-elk,vampire-bat,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 12000 --final-games 24 --seed deck1 --focus big,swarm,family:strike-first,open --anchor barrow-leech-bat,basalt-boar,caldera-wyrm,cataphract-destrier,cave-pseudoscorpion,cinder-hornet,eagle-sharpshooter,ember-revenant,granite-ox-golem,komodo-warlord,magma-titan,obsidian-scorpion,quarry-mole,thunder-lizard,ur-elk,vampire-bat --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 13006 games in 144 s.

- The list (28): Rock Ptarmigan, Baby Bat, Common Vampire Bat, Wild Boar, Beetle Battering-Ram, Snow Leopard, The Caldera Komodo, Barded Horse, Cave Centipede, Pseudoscorpion, European Hornet, Quivered Eagle, Cassowary, Huntsman Spider, Glass Octopus, Glimmer Spider, Gaur, Horned Lizard, Komodo Dragon, Cape Buffalo, Obsidian Scorpion, European Mole, Squire's Mount, Stoat, Thunder Lizard, Ür-Elk, Vampire Bat, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 20-B-1 skirmish's deck; 20-B-2 skirmish's deck; 20-B-3 skirmish's deck; 20-B-4 worldboss's deck; reference starter deck under 20-B-1's field; reference deck (Map 40) under 20-B-2's field; expected player deck (expectedPlayerDeck) under 20-B-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | swarm | swarm (14 copies at 0 Lumber); poison x11; flying x9 | 80% (75%-86%) | 0.45 | 0: 14, 1: 3, 2: 3 | 4x Baby Bat, 4x Cave Centipede, 4x Pseudoscorpion, 3x European Hornet, 3x Obsidian Scorpion, 2x Vampire Bat | 8 |
| 2 | open | poison x10 | 77% (71%-83%) | 0.5 | 0: 10, 1: 10 | 4x Pseudoscorpion, 4x Horned Lizard, 3x Cave Centipede, 3x Glass Octopus, 3x Obsidian Scorpion, 3x Vampire Bat | 0 |
| 3 | family:strike-first | poison x10; strike-first x8 | 77% (71%-83%) | 1.05 | 0: 11, 1: 5, 4: 4 | 4x Barded Horse, 4x Cave Centipede, 4x Pseudoscorpion, 3x Vampire Bat, 3x Wolf Spider, 2x Obsidian Scorpion | 8 |
| 4 | big | big (8 copies at 3+ Lumber, average 1.6); poison x8; bleed x7 | 48% (41%-54%) | 1.65 | 0: 7, 1: 5, 3: 4, 4: 4 | 4x Barded Horse, 4x Pseudoscorpion, 4x Komodo Dragon, 3x Vampire Bat, 3x Wolf Spider, 2x Ür-Elk | 13 |

## Per opponent

| Deck | fight:20-B-1 | fight:20-B-2 | fight:20-B-3 | fight:20-B-4 | ref:starter | ref:road40 | ref:expected |
|---|---|---|---|---|---|---|---|
| 1 swarm | 71% | 100% | 58% | 92% | 100% | 58% | 83% |
| 2 open | 67% | 88% | 63% | 79% | 100% | 63% | 83% |
| 3 family:strike-first | 83% | 75% | 67% | 88% | 100% | 38% | 88% |
| 4 big | 38% | 71% | 42% | 33% | 88% | 17% | 46% |
