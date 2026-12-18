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
- [ ] 1. Candidates per map: biome-true, skills already on the map's list (or none / light), road rarity, budget at the card's new obtain map
- [ ] 2. Trial lists + legal decks (100 games on A, survivors 400), pick, B 9100 accept
- [ ] 3. Fresh seed read, Maps 0-20 hold, checks (philosophy, skalign, card-obtain-maps, budget), proposals JSON, CHANGELOG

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
