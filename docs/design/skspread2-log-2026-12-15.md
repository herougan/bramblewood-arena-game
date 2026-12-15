# SKSPREAD2 log (2026-12-15)

Brief: /home/claude/briefs/skspread2.md. Worktree /home/claude/b1214, branch batch-1215, start HEAD 0bde0a0f6 (RULES2 done).
If resumed after a restart: read this log, then `git log --oneline -8`; the plan tool is tools/skspread2_2026_12_15.js (dry run prints the swaps).
Decision SKSPREAD2-1 is already DONE (owner's answer a); this package builds it and adds the outcome.

## Steps
- 12-15 start. Existing check: tools/skspread1_2026_12_06.js (analyse(): per map, counted premieres = skdist2_premieres families of that map, light flags
  left out, carried by a card of the map's list; debut = first road fight (step, index) whose deck holds a card with the skill) + tests/skspread1-2026-12-06.js.
  Extended analyse() to Maps 0-40 (it stopped at 20).
- Tool tools/skspread2_2026_12_15.js (plan + --write): per map the debut order of the premieres over the fights (first fight: 1 skill; later: 1, or 2 where
  two skills share every card that carries them), each fight repaired inside tests/skir1's deck rules (leader, first-clear card, test floors kept; the
  showcase may change: record docs/design/skdesign1-2026-12-02.json `show` follows), fewest changed copies wins. Usage line +1/+2 on 5 maps
  (docs/balance/skspread2/slack-2026-12-15.json, read by tests/skir1). Applied 12-15: 40 fights (docs/balance/skspread2/plan-2026-12-15.json = each card moved).
- Test tests/skspread2-2026-12-15.js (fails when a first fight shows 0 or 2+ new skills, or any fight more than 2), 322 checks. Exceptions (first fight):
  Map 4 shows 2 (9-card pond list, 3 cards without Wet), Map 27 shows 3 (every card of its list carries a premiere),
  Maps 5 / 22 / 23 / 25 / 33 / 37 show 0 (their premieres ride only on cards over the first fight's road rarity cap).
- Road before (400 games, seeds 7300 / 5100, current deck, /home/claude/work/sks2/road-before.txt) taken before the write.
- Re-planned by the game's card score (cost counts strength moved; a first plan took the Honey Bees and Ant Scouts out of 0-2: 67.9 -> 100). Road check
  (400 games, seeds 7300 / 5100, G.simulateReferenceFight as tools/probe; /home/claude/work/sks2/road-*.txt) of the 18 moved fights of Maps 0-20:
  14-1 86.4 -> 75.0 and 14-3 79.9 -> 62.9 (Marula Elephant / Monkey out): enemy bramble Health 8 -> 4 and 16 -> 8 (tools/skspread2_road_2026_12_15.js) = 86.2 / 80.4;
  Map 9 8-3 (cave-flitter out: 89.9 -> 99.2, no legal swap or lever helps) kept: Sap + Sonar debut together there (FORCE m4 in the tool), 8-1 only changes;
  25-2 Cottontail x2 -> Common Wasp x2 (95.7, was 93.7: band 76-92, pre-existing high). After (final plan, after6): 13 of 18 in band; the 5 outside: 1-1 100, 1-A-1 98.9, 5-2 95.9, 25-2 95.7 were outside before too, 25-1 99.8
  (97.0 before, band edge 98: squirrel -> dormouse, no swap or lever moves it).
- Maps 21-40: deck legality (tests/skir1 rules inside the tool) and the spread test only.
- Moved cards (map fight: out / in; docs/balance/skspread2/plan-2026-12-15.json holds the decks):
  - Map 0 0-1: out {'duck-paddler': 4, 'honey-bee': 3} in {'cottontail': 4, 'chipmunk-forager': 3}; showcase duck-paddler -> earthworm
  - Map 1 1-1: out {'hedgehog-scout': 4} in {'slow-worm': 4}; showcase hedgehog-scout -> cricket-drummer
  - Map 2 1-A-1: out {'chipmunk-cavalry': 1} in {'meadow-rabbit': 1}; showcase chipmunk-cavalry -> jay-pilferer
  - Map 3 2-1: out {'open-ocean-hermit-crab': 4, 'fiddler-crab-swarm': 4} in {'anvil-thrush': 4, 'collector-urchin': 4}; showcase fiddler-crab-swarm -> limpet-clinger
  - Map 6 5-1: out {'swamp-alligator': 3} in {'bog-leech': 3}
  - Map 6 5-2: out {'cypress-root-lurker': 1} in {'planarian-splitter': 1}
  - Map 7 6-1: out {'crocodile-ambusher': 1, 'mosquito-cloud': 1} in {'swamp-alligator': 1, 'barrow-leech-bat': 1}
  - Map 9 8-1: out {'cave-flitter': 1} in {'cave-cricket': 1}; showcase cave-flitter -> cave-cricket
  - Map 10 12-1: out {'clover-butterfly': 2} in {'fawn-scout': 2}
  - Map 10 12-2: out {'clover-butterfly': 2} in {'robin-redbreast': 2}
  - Map 11 25-1: out {'seed-cache-squirrel': 4} in {'dormouse': 4}
  - Map 11 25-2: out {'seed-cache-squirrel': 4} in {'cottontail': 4}
  - Map 11 25-3: out {'seed-cache-squirrel': 3} in {'bee-sentry': 3}
  - Map 13 9-1: out {'horseshoe-crab': 4} in {'sawfish': 4}; showcase horseshoe-crab -> mangrove-monitor
  - Map 14 4-1: out {'nurse-shark': 2} in {'grotto-lobster': 2}; showcase nurse-shark -> grotto-lobster
  - Map 17 14-1: out {'marula-elephant': 4, 'marula-monkey': 4} in {'stoat-cutthroat': 1, 'hoopoe-herald': 4, 'howdah-archers': 3}; showcase marula-elephant -> acacia-giraffe
  - Map 17 14-3: out {'marula-elephant': 4} in {'skull-vulture': 4}
  - Map 19 18-1: out {'antlion-pit': 3} in {'sand-cat': 3}
  - Map 21 16-1: out {'owl-sentinel': 4} in {'cone-cutter-squirrel': 4}
  - Map 26 64-1: out {'gravel-mole': 4} in {'badger-stonemason': 4}; showcase gravel-mole -> pika-hoarder
  - Map 27 65-1: out {'goose-sentry': 3} in {'trebuchet-crew': 3}
  - Map 28 66-1: out {'apollo-butterfly': 3} in {'scree-goat': 3}
  - Map 30 68-1: out {'basalt-boar': 4} in {'booming-bittern': 4}; showcase basalt-boar -> bison-bulldozer
  - Map 32 27-1: out {'moat-snapper': 4} in {'turtle-bastion': 1, 'trebuchet-crew': 3}; showcase moat-snapper -> trebuchet-crew
  - Map 35 29-1: out {'paper-wasp': 4} in {'bullet-ant-sentry': 4}; showcase paper-wasp -> aye-aye-prowler
  - Map 35 29-2: out {'fruit-bat-familiar': 4, 'cave-swiftlet': 4} in {'hooded-pitohui': 4, 'bullet-ant-sentry': 4}
  - Map 35 29-5: out {'margay': 2} in {'aye-aye-prowler': 2}
  - Map 38 21-1: out {'glacier-yak': 4} in {'eyrie-warden': 4}
  - Map 39 19-1: out {'pumice-beetle': 1} in {'deep-cave-troll': 1}
  - Map 40 20-1: out {'pumice-beetle': 1} in {'rimeheart-colossus': 1}
- Rules added to the plan after tests/lead and tests/skir1 showed 2 new failures (6-1's leader x1, 2-1's two-card urchin family): a two-card family never shares a fight,
  a named leader sits 3+ times or not at all. Final plan = 30 fights (the list above is the first plan; docs/balance/skspread2/plan-2026-12-15.json is the final one).
  canonical/unit-themes.json regenerated (tools/unit_themes.js).
- Tests: smoke 7 passed; the package set (skir1 / skspread / skprem / skdesign / lead / reward / card-pass / card-pool / i18n-cards / easter / integrity ...) 11 passed, 4 failed
  (reward3 1, lead 15, rewards-pass 19, skir1 24: the same fights and lines as on the base 0bde0a0f6, skir1 two fewer); skspread2 322/322; card-matrix 0 failures, 0 diffs.
