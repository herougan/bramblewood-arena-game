# Focused decks: Map 34 The Jungle (2027-01-02)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mdd --pool beetle-battering-ram,boar-rampager,dhole-matriarch,giant-cave-huntsman,glass-octopus,glasswing-butterfly,glimmer-spider,goliath-birdeater,inkcoat-jaguar,kakapo,kinkajou-lurker,leaf-chameleon,leafcutter-gardener,mirrorhide-mutant,nightgrazer-tapir,poison-dart-frog,prospector-mole,spectral-tarsier,squires-mount,stoat-cutthroat,tapir,trapdoor-spider,webspire-sentinel,wolf-spider-mother --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed deck1 --focus big,family:night,family:evasion,open --anchor boar-rampager,goliath-birdeater,inkcoat-jaguar,kakapo,leaf-chameleon,mirrorhide-mutant,nightgrazer-tapir,poison-dart-frog,spectral-tarsier,tapir,trapdoor-spider,webspire-sentinel --anchor-min 10 --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7320 games in 210 s.

- The list (24): Beetle Battering-Ram, Boar Rampager, Dhole Matriarch, Huntsman Spider, Glass Octopus, Glasswing Butterfly, Glimmer Spider, Birdeater Spider, Inkcoat Jaguar, Mossback Kakapo, Kinkajou, Leaf Chameleon, Leafcutter Gardener, Mirrorhide Mutant, Nightgrazer Tapir, Poison Dart Frog, Prospector Mole, Spectral Tarsier, Squire's Mount, Stoat, Tapir, Trapdoor Spider, Webspire Sentinel, Wolf Spider.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 28-1 skirmish's deck; 28-2 skirmish's deck; 28-3 skirmish's deck; 28-4 elite's deck; 28-5 skirmish's deck; 28-6 elite's deck; 28-7 miniboss's deck; reference starter deck under 28-1's field; reference deck (Map 34) under 28-2's field; expected player deck (expectedPlayerDeck) under 28-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | open | big (13 copies at 1+ Lumber, average 0.7) | 85% (81%-88%) | 0.65 | 0: 7, 1: 13 | 4x Leafcutter Gardener, 4x Tapir, 3x Glimmer Spider, 3x Birdeater Spider, 3x Mirrorhide Mutant, 3x Wolf Spider | 0 |
| 2 | big | big (14 copies at 1+ Lumber, average 0.7); poison x6 | 82% (77%-86%) | 0.7 | 0: 6, 1: 14 | 4x Leafcutter Gardener, 4x Nightgrazer Tapir, 4x Poison Dart Frog, 3x Birdeater Spider, 3x Wolf Spider, 2x Trapdoor Spider | 10 |
| 3 | family:night | big (13 copies at 1+ Lumber, average 0.7); night x13; evasion x6 | 79% (75%-84%) | 0.65 | 0: 7, 1: 13 | 4x Kinkajou, 4x Leafcutter Gardener, 4x Spectral Tarsier, 3x Birdeater Spider, 3x Mirrorhide Mutant, 2x Inkcoat Jaguar | 10 |
| 4 | family:evasion | big (13 copies at 1+ Lumber, average 0.7); evasion x10; night x6 | 76% (71%-81%) | 0.65 | 0: 7, 1: 13 | 4x Leaf Chameleon, 4x Leafcutter Gardener, 3x Glasswing Butterfly, 3x Birdeater Spider, 3x Mirrorhide Mutant, 3x Spectral Tarsier | 10 |

## Per opponent

| Deck | fight:28-1 | fight:28-2 | fight:28-3 | fight:28-4 | fight:28-5 | fight:28-6 | fight:28-7 | ref:starter | ref:road34 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 open | 92% | 83% | 96% | 71% | 100% | 83% | 92% | 100% | 29% | 100% |
| 2 big | 71% | 96% | 88% | 92% | 96% | 67% | 83% | 100% | 33% | 92% |
| 3 family:night | 79% | 100% | 75% | 75% | 88% | 67% | 88% | 100% | 29% | 92% |
| 4 family:evasion | 88% | 79% | 75% | 75% | 92% | 50% | 79% | 100% | 25% | 96% |
