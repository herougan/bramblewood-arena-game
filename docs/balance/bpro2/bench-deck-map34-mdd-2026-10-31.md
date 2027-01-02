# Focused decks: Map 34 The Jungle (2027-01-02)

Package TOOLS1 (T3). `node tools/bench/bench.js deck --map mdd --pool boar-rampager,goliath-birdeater,inkcoat-jaguar,kakapo,leaf-chameleon,mirrorhide-mutant,nightgrazer-tapir,poison-dart-frog,spectral-tarsier,tapir,trapdoor-spider,webspire-sentinel --max-unique 6 --max-copies 4 --budget 6000 --final-games 24 --seed bpro2 --focus big,family:night,family:evasion,open --level 1 --mode map-true` (tools/bench/bench.js deck 1.0.0 (2026-10-28, TOOLS1)), 7100 games in 192 s.

- The list (12): Boar Rampager, Birdeater Spider, Inkcoat Jaguar, Mossback Kakapo, Leaf Chameleon, Mirrorhide Mutant, Nightgrazer Tapir, Poison Dart Frog, Spectral Tarsier, Tapir, Trapdoor Spider, Webspire Sentinel.
- The rule: at most 6 different cards, at most 4 copies (never above a rarity's cap), 20 cards. Level 1.
- The gauntlet (deckopt's, a fair mirror under each fight's field, seats swapped): 28-1 skirmish's deck; 28-2 skirmish's deck; 28-3 skirmish's deck; 28-4 elite's deck; 28-5 skirmish's deck; 28-6 elite's deck; 28-7 miniboss's deck; reference starter deck under 28-1's field; reference deck (Map 34) under 28-2's field; expected player deck (expectedPlayerDeck) under 28-3's field.
- Score: the mean win rate over the gauntlet, 24 games an entry, 95% interval.

| Deck | Focus | Labels | Win rate (95%) | Avg Lumber | Curve (Lumber: copies) | Cards | Apart from open |
|---|---|---|---|---|---|---|---|
| 1 | big | big (17 copies at 1+ Lumber, average 0.8) | 78% (74%-83%) | 0.85 | 0: 3, 1: 17 | 4x Leaf Chameleon, 4x Nightgrazer Tapir, 3x Boar Rampager, 3x Birdeater Spider, 3x Mirrorhide Mutant, 3x Poison Dart Frog | 7 |
| 2 | open | big (20 copies at 1+ Lumber, average 1.0); night x6 | 76% (71%-80%) | 1 | 1: 20 | 4x Nightgrazer Tapir, 4x Tapir, 3x Boar Rampager, 3x Birdeater Spider, 3x Mossback Kakapo, 3x Leaf Chameleon | 0 |
| 3 | family:night | big (17 copies at 1+ Lumber, average 0.8); night x10 | 74% (69%-79%) | 0.85 | 0: 3, 1: 17 | 4x Nightgrazer Tapir, 4x Spectral Tarsier, 3x Boar Rampager, 3x Birdeater Spider, 3x Mossback Kakapo, 3x Mirrorhide Mutant | 7 |
| 4 | family:evasion | big (18 copies at 1+ Lumber, average 0.9); evasion x8; night x7 | 70% (66%-75%) | 0.9 | 0: 2, 1: 18 | 4x Leaf Chameleon, 4x Spectral Tarsier, 4x Tapir, 3x Boar Rampager, 3x Birdeater Spider, 2x Trapdoor Spider | 7 |

## Per opponent

| Deck | fight:28-1 | fight:28-2 | fight:28-3 | fight:28-4 | fight:28-5 | fight:28-6 | fight:28-7 | ref:starter | ref:road34 | ref:expected |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 big | 83% | 71% | 79% | 79% | 96% | 67% | 88% | 100% | 38% | 83% |
| 2 open | 75% | 83% | 79% | 83% | 92% | 54% | 79% | 100% | 13% | 100% |
| 3 family:night | 58% | 79% | 83% | 67% | 100% | 50% | 75% | 96% | 46% | 88% |
| 4 family:evasion | 67% | 88% | 88% | 79% | 67% | 58% | 63% | 100% | 4% | 92% |
