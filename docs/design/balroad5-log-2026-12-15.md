# BALROAD5 log (2026-12-15)

Brief: /home/claude/briefs/balroad5.md. Worktree /home/claude/b1214, branch balroad5, base fbbcb87cf (RELEASE1215 live).
Road before: price6-3 (GitHub 49509270910): main 98 in band / 106 within 10 / 7 beyond 20 of 142; side 8 / 9 / 6 of 15
(docs/balance/skirmish-pass-price6-3.jsonl). Stop at 105+ in band, or two rounds bring nothing.

## Steps
- [x] 1 Maps 5-7 reference decks: Lucky Hopper slots refreshed (protocol rules), re-measure; fight levers only where not enough
- [x] 2 the other worst fights (3-A-4, 3-A-5, 17-7 too hard; 8-A-5, 10-7, 14-5, 10-6, 1-A-5, 12-2, 12-4 too easy), smallest lever first
- [x] 3 road on GitHub (balroad5-N) until 105+ in band or two rounds bring nothing
- [x] 4 tests (tools/tests_for_cards.sh, skirmish / road, card matrix if decks changed, smoke), CHANGELOG

## Notes
- 18:25 start: fresh (no log). Tree clean at fbbcb87cf. PRICE6 log read. Fight names: the brief mixes keys and codes (6-5/6-6/6-7 = keys of
  Map 7 m8 Venomlord's Coil / Crocodile Run / Adder Gauntlet; 5-6 = key of Cottonmouth Bog, code 6-6; 1-A-5 / 12-2 / 12-4 = keys).
  Also off and on the Lucky Hopper maps: 3-5 Eagle Stoop (code 5-5, -22).
- 18:35 step 1: tools/skirmish_pass.js decks gained --refresh=a,b (with --repair: those cards' slots re-picked as if stale, the card itself a
  candidate) and --repair-games=N. Ran `decks --from=5 --to=7 --repair --refresh=lucky-hopper --repair-games=48` (5.6 min): Map 5 Lucky Hopper
  x4 -> Salvager Hermit Crab x4 (78.3% on its fights at 48 games), Map 6 -> Pond Skater x4 (77.7%), Map 7 -> Mudpuppy x4 (70.1%).
  arena_app.js WINRATE_REF_DECKS + docs/balance/skirmish-pass-decks.json. Local check: measure 200 --only=mc,mw,m8 --tag=balroad5-l1.
- 18:45 local = GitHub (0-1, 10-7, 15-7 at 200 games: same numbers as price6-3), so local checks are exact. balroad5-l1 (Maps 5-7, 200 games,
  seeds 9100): in band 12 -> 11 of 22. Came in 6-6 Cottonmouth Bog 47 -> 57, 7-6 Crocodile Run 48.5 -> 57.5, 7-7 Adder Gauntlet 42.5 -> 52;
  better 5-5 Eagle Stoop 44 -> 52.5, 7-5 Venomlord's Coil 51 -> 56 (still under); left (too easy) 5-3 Rockfall 82 -> 89.5, 5-6 Avalanche Pass
  56 -> 72.5, 6-1 Leech Pools 93 -> 99.5, 7-8 Alligator King 46 -> 56; Map 6's 6-2..6-5 easier still (94.5, 88.5 at +22.5).
- 18:50 curve round 1 (all levers, smallest first: swaps, then Shield, then Health; keep leaders / first / size, pool, distinct; 50 games,
  seeds 7300) on 21 fights: the 11 Maps 5-7 fights out after the refresh + the brief's 10. Before file balroad5-b1 (price6-3 with Maps 5-7 from
  balroad5-l1). Fixes docs/balance/balroad5-fixes1.jsonl. Runner /home/claude/work/balroad5/curve_chain.sh (chunks of 4; resumable).
- 18:48 curve round 1 done (6 min). Shield moves: the curve's own ladder (swaps, Shield, Health); Shield capped by --shieldcap=4
  (max(40, 4x the rule): the cap road round 2 used) where the free search went past it (8-A-5 133 -> 114, 10-2 47 -> 35, 10-4 52 -> 36 + a
  swap; docs/balance/balroad5-fixes1b.jsonl). Verified on the road seeds (9100, 200 games, tag balroad5-v1): 18 of 20 closed 2+ and kept
  (docs/balance/balroad5-fixes1-kept.jsonl, applied with dated notes); dropped 6-2 Toad Hollow (99.5 -> 98) and 6-5 Gator Slide (88.5 -> 87.5).
  Main fights among them in band 0 -> 15. Kept: 2-5 Old Hare 56 -> 46.5 (Shield 17), 5-3 Rockfall 89.5 -> 74 (swap), 5-6 Avalanche Pass
  72.5 -> 61.5 (swap), 6-1 Leech Pools 99.5 -> 93 (Shield 39), 6-3 Cypress Roots 81.5 -> 67.5 (Shield 28), 6-4 Snapping Reeds 94.5 -> 76
  (swap + Shield 38), 7-4 Root Snare 66 -> 69.5 (swap), 7-5 Venomlord's Coil 56 -> 65.5 (swap), 7-8 Alligator King 56 -> 32.5 (swap),
  10-2 Quill Path 96 -> 89 (Shield 35), 10-4 Thornvine Arch 88.5 -> 74.5 (swap + Shield 36), 10-6 Rodent Court 87.5 -> 53.5 (3 swaps +
  Shield 49), 10-7 Briar Queen 82 -> 43.5 (Shield 17 -> 115), 14-5 Drowned Colossus 72.5 -> 32.5 (Shield 3 -> 25, under its rule 28),
  17-7 Cheetah Matriarch 37.5 -> 62.5 (hqHp 10 -> 6), side 3-A-4 Grotto Keeper 16.5 -> 46.5 (hqHp 6), 3-A-5 Bubble Beast 34 -> 61 (Shield 0,
  hqHp 18), 8-A-5 Mycelium Mind 80 -> 53.5 (Shield 114). tools/skirmish_pass.js apply: a Shield / Health fix writes its note too.
- 18:59 road balroad5-1 (GitHub 49522537095, 200 games, at e91fc988c): main 112 in band / 118 within 10 / 2 beyond 20 (before
  98 / 106 / 7), side 9 / 10 / 4 (8 / 9 / 6). 15 came in, none left. Local rows = GitHub rows. Stop rule met (105+): no round 2.
  Still beyond 20: main 6-5 Gator Slide +22.5 (no swap closes it: 88.5 -> 87.5), 2-4 Harvest Mice +21; side 3-A-4 Grotto Keeper -21
  (Health at the tool's floor, hqHp 6; next lever: its deck from its own list, skirmish_pass weak), 8-A-2 / 8-A-3 / 8-A-4 too easy.
- 18:59 step 4: named tests (72: card-named, reference-deck / Shield / road tests, balance set): 54 passed, 17 failed, 1 cached
  (/home/claude/work/balroad5/tests1.log). Base comparison running on /tmp/br5base (fbbcb87cf).
- 19:06 base comparison (/tmp/br5base at fbbcb87cf): the same 17 tests fail there; only level-curve's check 3 differs (new: 8 Shield
  overrides over 2x the rule: 1-A-5, 5-1, 5-3, 12-2, 12-4, 12-6, 12-7, 7-A-5; Health under 60%: 2-B-4, 14-7; 40 lower-Health fights, was 38).
  The rules behind it: owner 2026-11-04 22:34 "Don't lower bramble health anymore" (exceptions only by the owner, REFIT2-2) and the road's
  "no Shield over 2x the rule" (BF 10-19, level-curve check 3; BAL19-1). A coordinator brief does not lift an owner rule: round 1's Health cuts
  come out, Shields go back under 2x the rule. Redo (round 2): arena_app.js from 05bac43e7 (refreshed decks, no fixes), the 6 rule-clean
  fixes re-applied (5-3, 5-6, 7-4, 7-5, 7-8 swaps; 14-5 Shield 25, under its rule 28); curve --shieldx=2 --hpfloor=1 (no Health) on the other
  12; too-hard ones swaps cannot reach: skirmish_pass weak (a weaker deck from the fight's own list).
- 19:15 round 2 (rule-clean): curve --shieldx=2 --hpfloor=1 on the 12 (docs/balance/balroad5-fixes2.jsonl) and weak for the three
  too-hard ones (balroad5-weak2.jsonl: weakest legal decks 22 / 22 / 22-44 on seeds 7300: no deck of their lists reaches the band). Verified
  at 200 games, seeds 9100 (tag balroad5-v2): kept 7 (balroad5-fixes2-kept.jsonl): 10-6 Rodent Court 87.5 -> 63 (3 swaps + Shield 28), 10-7
  Briar Queen 82 -> 62.5 (Shield 59), 10-2 Quill Path 96 -> 92.5 (Shield 15), 2-5 Old Hare 56 -> 50 (Shield 3, its rule), 17-7 Cheetah
  Matriarch 37.5 -> 44 (weak deck: Siege Rhino, Stoat -> Skull Vulture, Grizzly Vanguard), 3-A-4 Grotto Keeper 16.5 -> 21.5 (weak deck),
  3-A-5 Bubble Beast 34 -> 40.5 (Shield 7 -> 0); dropped 6-3 (Shield 8: 81.5 -> 81.5), 8-A-5 (80 -> 80.5). Projected (balroad5-p2):
  main 104 / 113 / 4. Round 3 next: the other main fights out (rule-clean levers).
- 19:27 round 3 (rule-clean, the 28 other main fights out; balroad5-fixes3.jsonl, 9 min): verified at 200 games on seeds 9100
  (balroad5-v3): kept 11 (balroad5-fixes3-kept.jsonl): 14-4 Kraken's Maw 85.5 -> 74 (Shield 10), 19-4 Sandstorm 79.5 -> 66.5 (2 swaps +
  Shield 35), 4-6 The Lodge 47.5 -> 53 (Shield 3 -> 1), 8-6 Morel Monarch 28 -> 33 (Shield 2 -> 0), 9-4 Echo Chamber 88 -> 77 (2 swaps),
  13-5 Moray Den 78 -> 67.5 (swap), 14-3 Cetacean Pod 85.5 -> 82.5 (swap + Shield 2), 10-3 Warren Run 79 -> 71 (swap + Shield 18), 12-1
  Cub Clearing 99.5 -> 92.5 (swap), 18-2 Strangler Arch 89.5 -> 81 (swap + Shield 29), 16-1 Colt Meadow 100 -> 97.5 (swap + Shield 26);
  dropped 1-2, 2-2, 2-4, 9-6, 11-2, 19-5 (under 2 points). Rebuilt; road balroad5-2 on GitHub next.
- 19:32 road balroad5-2 (GitHub 49529451129, 200 games, at 891804fd3): main 115 in band / 121 within 10 / 4 beyond 20 (price6-3:
  98 / 106 / 7), side 8 / 9 / 5 (8 / 9 / 6). Every row = the local expectation (p2 + v3). Left the band against price6-3: 6-1 Leech Pools
  93 -> 99.5 (Map 6's refreshed deck). Beyond 20: main 6-4 Snapping Reeds +22.5, 6-5 Gator Slide +22.5, 10-7 Briar Queen +22.5 (Shield at
  2x its rule), 2-4 Harvest Mice +21; side 3-A-4 -46 (BALROAD5-3), 8-A-5 +40, 8-A-2 / 8-A-3 / 8-A-4. Stop rule met.
- 19:48 named tests again (tests2.log): 52 passed, 17 failed, 3 cached; the same 17 fail on the base, the same checks but skir1's
  "2-B-4: pincushion-urchin / limpet-clinger x5 within its cap 4" (the weak deck on 3-A-4): taken out (its base deck back; 16.5 at 200 games,
  tag balroad5-g4, = price6-3); skir1 then fails exactly the base's 24 checks. level-curve check 3 = the base's. Card matrix: 0 failures,
  0 golden diffs, 61 stalemates (= before). Smoke: 4 passed, 0 failed, 3 cached. Decisions BALROAD5-1 / -2 DONE, BALROAD5-3 YET (owner).
- DONE. Final: 23 fights re-tuned + Maps 5-7 reference decks. Road balroad5-2 main 115 / 121 / 4 (3-A-4's side row now 16.5: side 8 / 9 / 5).

## Coordinator item (after the report): 14-1 / 14-3
- 19:50 SKSPREAD2 (a3c987aeb) cut the enemy bramble Health of 14-1 Zebra Stampede (hqHp 8 -> 4) and 14-3 Howler Canopy (16 -> 8)
  after its swaps, against the owner's 11-04 rule. Both put back (hqHp 8, 16), then re-tuned with the allowed levers only (curve --strict:
  swaps from the fight's own list, Shield within 2x its rule, no Health; the weaker-deck rule), kept only if 2+ points closer on the road seeds.
- 19:59 Health back (200 games, seeds 9100, tag balroad5-m5a): 17-1 88.5 -> 79.5 (band 82-98), 17-3 76 -> 59.5 (72-88). Curve
  --strict --shieldx=2 --hpfloor=1 (balroad5-fixes4.jsonl): 17-3 Skull Vulture x4 -> African Elephant x4 (7300: 64 -> 78; 9100: 59.5 -> 75,
  kept, balroad5-fixes4-kept.jsonl, tests/skspread2 322/322); 17-1 Howdah Archers -> Marula Monkey (-> Elephant) reached 84.5 but breaks
  tests/skspread2 (Map 17's first fight would show bulldoze + siege / overwhelm; SKSPREAD2-1); its other moves only remove cards; the
  weaker-deck rule (balroad5-weak4.jsonl) reaches 74 on 7300 with Monkey x5: 17-1 left at 79.5. BALROAD5-2's answer says why.
- 20:04 road balroad5-3 (GitHub 49534976575, 200 games, at bfae6bc60): main 114 in band / 120 within 10 / 4 beyond 20, side 8 / 9 / 5;
  against balroad5-2 only 17-1 88.5 -> 79.5, 17-3 76 -> 75 and 3-A-4 21.5 -> 16.5 (its weak deck out) moved, as expected.
- 20:23 resumed after a server restart (20:19). Named tests (tests3.log, the set + skspread2): 53 passed, 17 failed, 3 cached; the same
  17 as the base, the same checks but level-curve check 3's under-60% list now shorter (17-1 4 of 14, was 2; 17-3 gone). skspread2 322/322.
  Smoke: 3 passed, 0 failed, 4 cached. DONE.
- 20:55 review fixes (coordinator): 17-3's stacked "(BALROAD5, coordinator)" Health comment dropped (the deck note says it);
  skirmish_pass apply: one plain note line after the enemyLevel block; --refresh comment on one line. 17-3's African Elephant brings
  Overwhelm (17-3 shows Siege + Overwhelm, 17-4 loses Overwhelm's debut): every whole swap from 17-3's own list without Overwhelm plays 48-64
  on seeds 7300 (from 64; /home/claude/work/balroad5/try173.js, skir1-legal ones), none near the 72-88 band: the Elephant stays, said in the
  fight's note and BALROAD5-2 (answer trimmed to 98 words). Also: round 3's 10-3 Warren Run swap (Clover Butterfly x1 -> Land Tiller x1)
  takes Map 10's first Paralysis Powder out of 10-3; it now first shows in the boss fight 10-7 (Clover Butterfly x4). No deck changed here.
- 20:59 tests for the tool / fight (bal27, card-pool, content11, content2, en8, lab1, pale-desert, pref, winrate-panel, skspread2,
  skir1, level-curve; tests4.log): 5 passed, 7 failed; the 7 fail on base fbbcb87cf too, same checks (en8 / content2 diffed in full).
  skspread2 322/322. Smoke below. No GitHub road (no deck changed). DONE.
