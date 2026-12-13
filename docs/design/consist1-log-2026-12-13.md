# CONSIST1 log (2026-12-13)

Brief: /home/claude/briefs/consist1.md. Audit: /home/claude/plans/audit1-2026-12-13.md (read-only, at 956bee84f).
Branch redesign-1210 in /home/claude/rd-scratch, start HEAD 42e22e579. Commit small, push after each, no force.

## Resume here
Next step: item 1 card power of the moved cards (bash tools/skmap2/cardpow_2026_12_13.sh consist1-moved <ids>), then items 3-9.

## Steps
- [x] 1 rewards / obtain maps: applied (plan docs/design/consist1/plan-rewards.json, tool tools/consist1/apply_2026_12_13.js), obtain maps regenerated, 5 budget fits (fixes-consist1); card power pending
- [x] 2 pond-algae on 2-A-3 -> muskrat-reedgatherer (+ plan-rewards-b.json: mk:9-2 pack card to 9-5, m6:17-1 / mi:17-A-1 off-list rows)
- [x] 3 pro-skirmishes.json re-keyed (tools/consist1/pro_rekey_2026_12_13.js: map / name / side, deck ids by the PRO tool's rule, idWas, later; 10 entries beyond Map 40 flagged, none dropped); assemble's PRO marks join (map id, id | idWas); tests/pro pins for Gannet Cliffs re-pointed (MC = its key). tests/pro: 774 failing before -> 480 after (all left: stale decks on the SKMAP lists, rebake needed: consist1.offList, 35 maps)
- [x] 4 packs: map-picks laid over the lists (tools/consist1/picks_2026_12_13.py: 53 rows, 16 new for Maps 11 / 22-37); pack-bonus-suggestions regenerated for Maps 0-40 (tools/packset1_suggest.js, range 24 -> 40; 0 stale numbers); pack-plan regenerated (zones = CONTENT16's 11-07 proposal, noted stale in _about.consist1)
- [ ] 5 biome data (map-fields, intro suggestions, layouts Map 2, MAP_MUSIC m21)
- [x] 6 skills: hedgerow-shrew on Map 0's list (plan-skills.json; same pack, obtain map 0, no fight changed); Fork left (SKMAP1-2 open)
- [ ] 7 balance data (card-balance / card-power rows)
- [ ] 8 old names in player text
- [ ] 9 hub Biomes tab
- [ ] checks, road measure, CHANGELOG, report

## Notes
- start: GitHub road measure "consist1-before" (200 games, Maps 0-20) at 42e22e579: run 49125264239 (fetch: bash tools/ci/fetch_measure.sh 49125264239).
- survey before (featured-skill carriers, in-page): /tmp/consist1/survey-before.txt (tools/skmap2/survey_2026_12_13.js). gd2 test before: 2 failing (GD-5 off-pool m6:17-1 snow-ermine, mp:2-A-3 pond-algae, mi:17-A-1 arc-bat; mk:9-2 exclusive + pack card).
- item 1 decisions: house pattern of the 7-fight maps of 0-21 = skirmishes pay a pack card (P) or an exclusive (X), the last fight X, elites mostly nothing; >= 2 X a map. The 32 late cards re-pointed to a fight of their first 0-40 list map (27 of them) or left the early list (quarry-mole off 9/10, blind-cave-fish / cave-centipede off 9, sparrow-chick / ibex-rockcaller / chamois-leaper off 24, naked-mole-rat off 9 special); 12 pack cards made exclusives where a map had < 2 X (sea-cucumber, quarry-troll, golden-pheasant, fumarole-ibex, flagellant-vulture, selkie-wavebinder, leopard-seal, inkcoat-jaguar, margay, stag-beetle, arctic-fox-raider, bowhead-whale); 56 first-clear pack cards (incl. Map 11 25-1..4, Map 38 21-3, Map 39 m3-c1); 18 moved-map fights (41+) left empty got the season's free pack (gloomroot). Late deck cards / leaders / showcases on 0-40 swapped for list cards (33 fights; renames: 5-6 Cottonmouth Bog, 13-4 Bear Wallow, 10-9 The Reef Admiral, 14-6 Serval Run, 18-6 Frillneck Wallow). Kept: 1-5 The Thistle Baron (owner's SKDESIGN1 namesake, Heroic Star Path card, obtainable Map 21): owner call. Re-check: pool late 0, deck late 1 (the Baron). Out of the audit's scope, noted: side maps mg 2-B-3 moon-jelly (13 > 8), mjd 10-B-3 cuttlefish (32 > 21), mx 20-B-3 / 20-B-4, and the Tutorial's preview decks.
- budget after the moves (tools/skmap1/budget_2026_12_12.js): 33 of 39 in band; fitted (tools/budget3/fit --ids --tag consist1): voltaic-eel 3/10 -> 2/9, anvilwhisker-otter 4/15 -> 4/14, naked-mole-rat-digger 3/10 -> 2/8, land-iguana 4/19 -> 4/17, kamchatka-bear 5/14 -> 5/13; flagged: eagle-owl-quartermaster (owner card, 103% at Map 24), not retuned.
- gd2 test after: pond-algae fixed; the 3 old GD-5 rows fixed by plan-rewards-b (re-run pending in the package test set).
- 23:27 card power of the 39 moved cards started (bash tools/skmap2/cardpow_2026_12_13.sh consist1-moved <ids>, log /tmp/consist1/cardpow-moved.log -> docs/balance/skmap2/cardpow-consist1-moved.json). If lost on a restart: re-run the same command.
- reward follow-up (plan-rewards-c.json): Margay, Leopard Seal, Stag Beetle are the owner's pack picks (pack-extras) -> back to pack cards; the second exclusives are Cuttlefish Illusionist (70-2), Selkie Wavebinder (70-7), Chained Binturong (29-7), Whip Spider (71-7); Slow Loris is 29-3's pack card. Pre-existing: boar-rampager / talon-archer / muntjac-barker are skirmish rewards and pack extras at once (owner picks): flag.
