# BALLIST1 log (2026-12-18)

Brief: /home/claude/briefs/ballist1.md. Branch ballist1 (batch-1023e at 7ad20c354, RELEASE1218C), worktree /home/claude/wt-ballist1, work dir
/home/claude/work/ballist1 (BALROAD16's scan tools repointed; cand.js / mapview.js new). **Mode: proposals.** Trials are commits on the scratch
branch `ballist1-try` (never merged), measured by road-measure.yml on GitHub (maxmap 40); list trials edit canonical/map-pools.json in the
scratch worktree /home/claude/wt-bl1-try (obtain maps regenerated there). ballist1 holds only the proposals
(docs/design/ballist1-lists-2026-12-18.json), this log, the measures and one CHANGELOG line.
Lever 3 (docs/workflows/balance.md "Road levers, in order"): list changes on Maps 25, 26, 27, 30, 32, 36 (worst first: 30, 36, 32, 25, 26, 27),
then decks rebuilt from the new lists under the skirmish choice rules. Not used: Enemy levels (BAL2-1), Shields above the rule (B10), lifts.

## Steps
- [x] 0. A0 / B0 on this head (Maps 0-40, 400 games)
- [x] 1. Candidates per map: biome-true, skills already on the map's list (or none / light), road rarity, budget at the card's new obtain map
- [x] 2. Trial lists + legal decks (100 games on A, survivors 400), pick, B 9100 accept
- [x] 3. Fresh seed read, Maps 0-20 hold, checks (philosophy, skalign, card-obtain-maps, budget), proposals JSON, CHANGELOG

## Entries
- A0 / B0 (runs 50213438324 / 50213458529 on 7ad20c354 = this head; tags ballist1-a0 / -b0): row for row BALROAD16's applied reads but
  Map 35 (its review re-spread, as balroad16-review-*). Maps 21-40 main A 66 / 69 / 49, B 63 / 66 / 51; Maps 0-20 main A 132 / 137 / 0.
  Map means (pooled A0 / B0 gap): 25 +25.6, 26 +19.2, 27 +15.7, 30 +28.3, 32 +26.7, 36 +27.2; 30 fights of these maps out of band (all too easy).
- Why lists, and what they can give: the six maps' decks are mostly their own cards already (63-4, 63-7, 64-3, 65-1/2/4, 27-2/4/7 hold no
  Maps 0-20 card) and still win 20-70 over target; Maps 25-31 are Pack 1, so a card first listed there is obtained (and budgeted) from Map 21,
  Maps 32-40 Pack 2 from Map 32 (arena_app.js cardObtainMap). A card moved from Maps 33-40 to 32 / 36 keeps its budget; one moved to 25-30
  gains Map 21's N (use of N must stay inside BALROAD16's road scale 1 + 0.004 x (map - 20), else it is out).
- Candidates (work cand.js: playable, not a fight reward, not faction / Hamper / mystery / Easter egg, road rarity ok, on no road list or first
  listed on a later map, every skill met before the map or on its sheet and premiered by it; SKMAP = skills already on the map's list or light):
  the pool is thin. Trial 1 lists (moved cards stay on their later lists, so no later fight changes): 30 + Eyrie Warden (38; golden eagles are
  La Brea's commonest bird), War Panther (unplaced), Woodland Brawler (47; a short-faced bear); 36 + Egyptian Vulture (stonedrop-vulture, 38;
  drops stones), Alpha Howler (40); 32 + Snow Owl Sentinel (38), Quillback Elder (39); 25 + Narwhal (43 side), Leopard Seal (33, Ambush new to
  the map), Colossal Squid (unplaced, Sweep new to the map); 27 + Musk Ox Matriarch (38); 26 + Tunnel Wyrm (unplaced, Overwhelm new to the map).
  Philosophy check on the trial lists: identical to base.
- Deck rule for the trial: the skirmish choice rules as BALROAD16 (leaders, first-clear, showcase, size, distinct, K14, caps, skspread2, fossils,
  variety), and "no skill new to the fight" for every card but the trial's new list cards (their skills come in with them; all are skills of
  the map's list except the three marked). cands5 GREEDY 10 / RANDOM 20 / SALT bl1 on the 30 fights: 307 fight-trials, 14 trials, 100 games A.
- Scan t1 (100 games A 7300, 14 runs listed in work t1-runs.txt, rows docs/balance/ballist1-t1.jsonl.gz): Map 25 moves (Leopard Seal x3:
  25-1 95.5 -> 83, 25-6 80 -> 62, 25-5 99 -> 79 with a Narwhal), 26-4 96.5 -> 80, 36-7 52 -> 31 (Egyptian Vulture x4); Maps 30, 32, 36's worst
  fights do not move: 30-7 98-100 with Woodland Brawler / Carrion Crow, 30-6 94-98 (Eyrie Warden x2 96), 36-5 93-100 even with Egyptian Vulture
  x4 + Alpha Howler x4, 32-6 93-99. The Map 10 yardstick (BALROAD16) reads them 24-52 over target too: a matchup the list cannot reach.
- Server restart (about 11:30): runs on GitHub finished meanwhile; rows collected, the round went on.
- Survivors (surv.py; futile ones out: 30-1/3/6/7, 36-2/3/5, 27-5, 26-7, 27-2; 12 fights, 35 trials, 400 games A, rows ballist1-t1s.jsonl):
  25-1 95.5 -> 78.8, 25-2 99.8 -> 91.5, 25-3 100 -> 91.5, 25-5 99 -> 82, 25-6 80 -> 55, 25-7 73 -> 63.8, 26-4 96.5 -> 86.5 (an old-list swap;
  Tunnel Wyrm x4 84), 27-7 49 -> 46, 30-4 88.8 -> 85.5, 32-1 98.3 -> 93.3, 32-6 99.3 -> 94.5, 36-7 52 -> 34. One pick a fight went to B 9100.
- B accept (run 50218074094, 9100, rows ballist1-t1b.jsonl): kept (2+ closer) 25-1 96.5 -> 79.8, 25-2 99.8 -> 93.3, 25-3 100 -> 93, 25-5 99 ->
  81.8, 25-6 84 -> 56, 25-7 80.3 -> 70.8, 26-4 95 -> 85.3, 32-1 97.5 -> 95.5, 32-6 98.3 -> 94.8, 36-7 51.8 -> 30.8; dropped 27-7 52.3 -> 54,
  30-4 88.3 -> 87.3. Unused list cards out: Eyrie Warden, War Panther, Woodland Brawler, Alpha Howler, Quillback Elder, Colossal Squid, Musk Ox
  Matriarch, Tunnel Wyrm (26-4 keeps an old-list swap that read 86.5 against the Wyrm's 84).
- Final reads (lists + 10 decks; runs 50219712565 A 7300, 50220191271 B 9100, 50220210213 fresh K 18121218, base on the fresh seed 50220230200;
  a first dispatch ran on the wrong commit (relative path in ghtry): its runs 50218409147 / 50218889431 / 50219379437 were cancelled or ignored).
  Row for row: only the changed decks' rows move (305 of 315 identical to base on every seed).
- K14 check (work k14cmp.js, every road fight): moving the Egyptian Vulture's first list to Map 36 makes it non-unique on Map 38, where 38-1/3/4/6
  hold it x2-x4: four new K14 breaks. 36-7 (B 51.8 -> 30.8, fresh 49 -> 35) dropped with it; final2 = the final reads with 36-7's base row from
  the base run on the same seed (exact, as above). With it out: K14 identical to base on every fight.
- **Final2: Maps 21-40 main A 66 / 69 / 49 -> 68 / 71 / 46, B 63 / 66 / 51 -> 65 / 68 / 49, fresh 58 / 63 / 50 -> 60 / 65 / 48. Maps 0-20 main
  row for row unchanged (A 132 / 137 / 0, B 129 / 138 / 0, fresh 128 / 135 / 0).** Map 25 mean gap +24.6 / +26.5 / +25.6 -> +12.5 / +14.4 /
  +13.5; 26 -1.3 to -1.4; 32 -0.5 to -1.4; 27, 30, 36 unchanged.
- Checks on the proposal tree (/home/claude/wt-bl1-try: lists, obtain maps, 9 decks, page rebuilt; not committed): philosophy/check.js and
  skalign/check.js 40 identical to base; card-obtain-maps current (leopard-seal 32 -> 21, narwhal-lancer 43 -> 21); budget use of N at the new
  obtain map: Leopard Seal 97 / 90 / 95% (L1 / L3 / L10), Narwhal 90 / 87 / 92%, Snow Owl Sentinel unchanged; tests level-curve|bal3|card-pass|
  budget2|bal2-|pack1|skir1|bal7-|philosophy1|road-rarity|mapswap1|mapexec1|skspread2|card-pool --no-cache: 17 passed / 5 failed on base and on
  the proposal tree, failing lines identical.
- Proposals: docs/design/ballist1-lists-2026-12-18.json; apply input docs/balance/ballist1-fixes.jsonl (skirmish_pass apply, 9 decks); decisions
  BALLIST1-1..3 in the proposals (to record on apply).
- Apply dry run (scratch tree only): `node tools/skirmish_pass.js apply --fixes=ballist1-fixes` applied 9 fixes, decks read back 9 / 9 as measured.

## Applied (coordinator 12-18: "Apply it now on ballist1"; rule bend allowed: BALLIST1-4)
- Merged batch-1023e (ffa6b368c: docs/action-items.md, tools/report/roadmap_png.py only). Lists: Storm Reef + Leopard Seal, Narwhal; The
  Watchtowers + Snowy Owl (snow-owl-sentinel: no cost elsewhere: same pack, budget unchanged, K14 identical, Map 38 keeps 15 first-met cards);
  map-pools.json equals the measured file; forge maps (leopard-seal 32 -> 21, narwhal-lancer 43 -> 21), --check current; `skirmish_pass apply
  --fixes=ballist1-fixes` 9 / 9 read back; page rebuilt (00105e4a4).
- Re-measure of the applied tree (trial commits with the tree of 00105e4a4; runs 50223852070 A 7300, 50223875938 B 9100, 50223898639 fresh
  18121218; tags ballist1-applied-*): row for row the proposal reads (315 / 315 on each seed). Maps 0-20 main A 132 / 137 / 0, B 129 / 138 / 0,
  fresh 128 / 135 / 0 (side 14 / 14 / 1, 14 / 14 / 1, 13 / 14 / 1); Maps 21-40 main A 68 / 71 / 46, B 65 / 68 / 49, fresh 60 / 65 / 48 (side
  3 / 3 / 3, 3 / 3 / 3, 3 / 4 / 3).
- Checks on the applied tree: philosophy/check.js, skalign/check.js 40 and K14 (every fight) identical to base; card-pass passes; budget2 fails
  its base line (cinder-stoker, glass-frog, red-panda, salp, sabretooth-fossil, dire-wolf-fossil: same 6 cards as base); smoke 6 passed + 1
  cached. Decisions BALLIST1-1..4 recorded; CHANGELOG with the cards' names; D1b row updated.
