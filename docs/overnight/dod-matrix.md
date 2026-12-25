# DoD matrix: Expedition + RPG + Style + Spread (DOD1, 2026-12-25 ~03:50)

Built from evidence on `batch-1023e` at c2044f587 (read only; no test or sim run here). The 9 criteria are the plan's (docs/overnight/plan-2026-12-25.md).
**D** done (evidence named) · **P** partial (what is missing named) · **M** missing (no evidence found) · **–** does not apply.
Counting rules: **Tests D** = a unit test and/or e2e step reaches it **and** `.git/bw-test-cache/test-cache.json` holds a pass for it (cached, not re-run fresh tonight). **Review D** = a "<PKG> review" commit and a merge on the batch. **Texts D** = TX keys present in all 12 packs (checked for the 356 `ui.ex-*` keys: 0 missing in every `lang/<code>.json`) and a tip line exists.

**Counts (43 rows x 9 = 387 cells), refreshed 09:27:** done 181 · partial 105 · missing 50 · n/a 51 (03:50: 153 / 96 / 87). By part: Expedition (18 rows) D 85 / P 47 / M 19; RPG (22) D 95 / P 46 / M 31; Style (2) D 0 / P 8 / M 0; Spread (1) D 1 / P 4 / M 0.
**Added counting rules (06:00):** Tests D needs a pass on batch-head inputs (`node tests/run.js --list` shows cached, or a fresh run), not a pass from an older build. Review D needs a package-reviewer SHIP after any FIX FIRST (re-review the fix diff before merging).

## Matrix

| ID | Row | Rules | UI | Art | Balance | AI | Texts | Feel | Tests | Review |
|---|---|---|---|---|---|---|---|---|---|---|
| X1 | Exp: leader pick and mastery | D | D | D | D | P | D | M | D | D |
| X2 | Exp: the 3-of-6 start | D | P | D | M | M | D | – | D | D |
| X3 | Exp: pick or pass of 3 | D | P | D | P | P | D | M | D | D |
| X4 | Exp: Laboratory | D | P | P | D | P | D | M | D | D |
| X5 | Exp: Forge | D | P | P | D | P | D | M | D | D |
| X6 | Exp: Altar | D | P | P | P | P | D | M | D | D |
| X7 | Exp: Campfire | D | P | P | P | P | D | M | D | D |
| X8 | Exp: Shop (Peddler) | D | P | P | D | P | D | M | D | D |
| X9 | Exp: Temple | D | P | P | D | P | D | M | D | D |
| X10 | Exp: artefacts | D | D | P | P | M | D | M | D | D |
| X11 | Exp: boss after round 5 and its goals | D | P | D | P | D | D | M | D | D |
| X12 | Exp: missions | D | P | P | P | P | D | M | D | D |
| X13 | Exp: hearts / heal / 10 wins / Endless | D | D | D | P | – | D | M | D | D |
| X14 | Exp: the day's twist | D | D | P | M | – | D | – | D | D |
| X15 | Exp: XP, Levels, unlocks, badges, Trail Tree, history, profile chip | D | D | P | P | – | D | M | D | P |
| X16 | Exp: tutorial under 1 minute | D | P | D | – | – | D | – | D | D |
| X17 | Exp: ranks (RANK1) and the casual pool | P | M | P | P | – | M | P | D | D |
| X18 | Exp: snapshots (live; needs the server) | P | P | – | P | P | D | – | D | D |
| R1 | RPG: the road (Maps 0-49) and its fights | D | D | P | P | D | D | D | P | D |
| R2 | RPG: keyword / skill families | D | D | D | P | D | D | D | D | D |
| R3 | RPG: fields and weather | D | D | D | D | D | D | P | D | D |
| R4 | RPG: the CPU | D | – | – | D | D | – | – | P | D |
| R5 | RPG: Camp and decks | D | D | D | – | D | D | – | D | D |
| R6 | RPG: Shop and packs | D | P | D | D | – | D | D | P | D |
| R7 | RPG: chests and loot | D | D | P | D | – | D | P | P | D |
| R8 | RPG: Forge | D | D | P | D | – | D | D | P | D |
| R9 | RPG: dungeons / raids / co-op | P | P | D | P | D | D | D | P | D |
| R10 | RPG: Codex | D | D | D | – | – | D | D | D | D |
| R11 | RPG: achievements, notices, quests | D | D | P | – | – | D | D | D | D |
| R12 | Puzzle: 🔍 Look closer | D | P | M | M | – | D | M | P | D |
| R13 | Puzzle: 🦉 Who goes there? | D | P | P | M | – | D | M | P | D |
| R14 | Puzzle: 🧩 Paths | D | P | M | M | – | D | M | P | D |
| R15 | Puzzle: 🔮 Next round | D | P | P | M | – | D | M | P | D |
| R16 | Puzzle: 🎖️ Drill | D | P | M | M | P | D | M | P | D |
| R17 | RPG: JUNIOR1 (21 junior achievements) | M | M | P | P | – | M | P | M | M |
| R18 | RPG: FACTION3 (the stacking rule) | M | M | – | M | – | M | – | M | M |
| R19 | RPG: PvP and ranks | P | P | P | P | D | P | D | P | D |
| R20 | RPG: the tutorial | D | P | D | P | D | D | D | D | D |
| R21 | RPG: alt art | P | M | D | – | – | M | M | M | P |
| R22 | RPG: announcements (needs the server) | P | M | – | – | – | M | M | P | D |
| S1 | Style: how a card name is written | P | – | – | – | – | P | – | P | P |
| S2 | Style: how a card name looks on the card | – | P | P | – | – | – | – | P | P |
| P1 | Spread: where every mechanic / activity appears, how often | P | P | – | P | – | – | – | D | P |

## Evidence per row
Shots are under `docs/screens/`; tests under `tests/`; code in `bramblewood-rogue.js` (model), `arena_app.js` blocks ROGUE2_UI / EXPASYNC4 / EXPASYNC5L (L37072-37758).

- **X1 leader.** R: EXA-16, EXA-20; `LEADERS`, `LEADER_BASE`, `LEADER_HP`, `chooseLeader`; expasync2b "leader mastery". UI: expasync5/leader-390, leader-1366; 64 boards in /home/claude/d5canvas/a (ex-leader). Art: leader card portraits (art/cards). Bal: EXPLEAD1 mean wins 3.1-4.3 (field 3.66), EXA-35/36, docs/balance/rogue/explead1-league-2026-12-24.txt. **AI P: `botAnswer` picks a random leader** (sims even it out with `opts.lead`). Feel M: no FX or SoundKit call anywhere in L37072-37758 (no unlock / mastery moment). Tests: expasync2b, expasync5 (cached). Review: EXPLEAD1 merge 0cb3a2068, EXPASYNC5L review 924811f5d.
- **X2 3-of-6.** R: EXA-16, `startOffers` (never a card twice), expasync2b. UI P: expasync5/start-390 only (no 1366, no dark); d5canvas/a ex-cards unpicked. Bal M: no measure of what the pick is worth. **AI M: `botAnswer` takes `shuffle(p.o).slice(0, 3)` (random).**
- **X3 pick or pass.** R: EXA-4, `cardOffers` bands (BAND), pass = 10 Shells. UI P: expasync5/steps-card-390 only. Bal P: bands by result, no pick / pass rate measured. AI P: bot takes the highest rank, never passes. Feel M.
- **X4-X9 the six activities (shared).** R: `POOLS` (lab 11, forge 12, altar 12, camp 3, temple fields), `OPT`, `actOffers`, `runOpt`; rogue2 "each option works", expasync2b "one activity a round"; EXA-15 weights Shop 3 / Forge 2 / Lab 2 / Altar 2 / Camp 2 / Temple 1. UI P: built as the plainest board (EXA-27); rogue2/act-{lab,forge,altar,temple}, camp, shop at 390 + 1366 (v0.2 screens); v4 only expasync5/act-lab-390; 42 boards in /home/claude/d5canvas/b (ex-lab ... ex-temple, ~7 each), none picked. **Art M: emoji only (`EXP_ICON`, `EXP_OPT_ICON`); no scene, no candidates.** **Bal M: no per-option value; ROGUE7-2 measured v0.2 aggregates only; EXPASYNC4-SIM used random picks.** **AI M: `botAnswer` takes options in random order with random targets (`pick(optTargets(...))`).** Texts: option names / lines in 12 packs; tip lines exist only for Camp and Shop (`ui.ex-tut-camp`, `ui.ex-tut-shop`); Lab / Forge / Altar / Temple have a sub-line only (`ui.ex-lab-d` "Pick one experiment."). Feel M (no effect on choosing). Tests: rogue2 (v0.2 per option), expasync5 (page). Review: ROGUE2 / EXPASYNC5L reviews. Running: LABDOD1-SIM (03:35).
  - X6 Altar R P: EXA-ALTAR6 YET (a heart for a T3 artefact).
  - **X7 Campfire R P: EXA-CAMP YET, and in v4 the Camp always offers the same two: `POOLS.camp` = train / cook / kindle, `NO_LEVEL` drops train for v4, `ACT_N.camp` = 2, so every Campfire = Rest + Cook + Kindle (new finding).** AI P: bot rests 50%, else random.
  - X8 Shop: Art P (riverside-peddler card portrait exists; Old Cinder has none). Bal M: `EX.PRICE`, `ART_PRICE` unmeasured. AI P: bot buys the cheapest card / relic it can afford.
  - X9 Temple: `TEMPLE` field kinds via the engine's FIELDKINDS1 hook; EXA-3.
- **X10 artefacts.** R: 111 in `ART_ROWS`, rogue2 "each applies and saves; drops by tier and act"; ROGUE7-1. UI: rogue2/steps-relic 390, 1366, 390-dark. Art P: one emoji each (`a.i`). Bal P: `TIER_ODDS`, ROGUE7-2 aggregate only. **AI M: bot picks a random artefact in steps; the Shop bot buys by price.** Feel M (no item moment; DOPA1 `FX.V.itemGet` exists but is not wired here).
- **X11 boss + goals.** R P: EXA-BOSS YET (model builds b, `EX.BOSS.COUNTS` false). UI P: expasync5/boss-390 only. Art: road node portrait. Bal P: boss won 45-52%, a goal met 83-88% (E3 met) but goals skewed: First Blood 6%, Keep 3 99% (EXPASYNC4-SIM findings, not acted on). AI: CPU 2 at Level 10 (EXA-22/23). Feel M: the road's `SoundKit.bossRumble` / `fxHook('bossArrive')` (L37884-37894) are outside the Expedition.
- **X12 missions.** R: EXA-14, `MISSIONS`, expasync2b "missions 2 / +1 per 2 fights / cap 3". UI P: HUD chips; d5canvas/c ex-missions unpicked. Bal P: 3.3 a run measured, no target. AI P: bot facts are random (`botFacts`). Feel M.
- **X13 hearts / 10 / Endless.** R: EXA-10/11/12, expasync2b. UI: expasync5/ten-1366, end-390, end-won-1366. **Bal P: E3 wants 20-30% of first runs at 10 wins; EXPASYNC4-SIM 12-15%, after EXPLEAD1 3-8% (field 6%)** (docs/smart-objectives.md E3; RANK1-5 YET). Feel M (heart lost, heart back on the 3rd win, the 10th win).
- **X14 twist.** R: `TWISTS`, EXA-17, expasync2b. UI: expasync5/home-390, home-1366. Art P: emoji. Bal M: no per-twist measure.
- **X15 progress.** R: `bramblewood-exprogress.js`, canonical/expedition-progress.json, expunlock1. UI P: expasync5/history-390; Trail Tree page, unlocks page and profile chip missing (`treeView`, `bundlesView`, `achievementsView` have no caller in arena_app.js). Art P: items not in canonical/cosmetics.json, not granted. Bal P: curve pace "68%, retune once RANK1 / E3 land" (e2ece1f6a). Texts P: 31 badge names + 159 items English via `_t`. Feel M: Expedition Level-up not routed to DOPA2 `FX.V.levelGift`. Tests P: model only. Running: EXPASYNC5L-2.
- **X16 tutorial.** R: rogue6 (7 lines ≤ 60 s, one tap, Skip, heard once). UI P: rogue6 shots are the v2 screens; v4 lines retold (CHANGELOG 12-24); d5canvas/a ex-tutorial unpicked. Art: art/portraits/traveller.png. Texts: `ui.ex-tut-1..7`, camp / shop / event.
- **X17 ranks.** R P: `bramblewood-rank.js` + canonical/ranks.json, rank1 test, casual pick (EXA-25); the page never loads it. UI M. Art P: emblems for 6 old tiers; Acorn / Grove / Ironbark / Moonwood / Evergreen none. Bal P: tools/rank/sim.js (12,000 players); RANK1-5 YET; edge 54% not 65%. Texts M: RANK1-N YET. Feel P: DOPA1 `rankUp` exists for the main ladder. Review: 9b11a152f, 56d2d7493.
- **X18 snapshots.** R P: `snapshotOf`, `checkSnap` (21 forgeries refused, E7 met), `poolFor`, `pickFoe`; the server mode SQL waits (E6, EXPASYNC7). UI P: every foe is "A Wanderer" (EXA-25). AI: `botSnap` seeded fill. Review: 06a209c0d.
- **R1 road.** R: engine; A3 0 violations in 200,000 games (SWEEP1219). UI: conq1, mapui1, worldmap1 (390 / 1366, light / dark). Art P: art/maps 66, battlefields 92; owner 12-16 12:43 asked all map / battlefield art redone (open). Bal P: GUESTDECK3 Maps 0-24 177/181/0 and 164/174/1 of 190; still out 19-1, 9-7, 2-A-4; Maps 21-40 3 beyond 20; Maps 41-49 4 / 7 beyond 20; Maps 25-49 still on the legacy reference (E2E-RPG-3; GUESTDECK4 running). Tests P: tests/e2e/rpg_flow_2026_12_24.py (no cache entry); road-rarity, winrate-panel failed the 12-24 CI. Review: GUESTDECK3 c7f12ab67.
- **R2 skill families.** R: engine; A4 152,801 pair boards, 0 failures. Texts: SKTEXT1, CODEX3. Bal P: D4 350 / 390 in band (90%, target 95%); SKMEASURE4 open. Tests: skspread1 / 2, sktext1 (cached).
- **R3 fields / weather.** R: FIELDKINDS1 / 2, field3; Art: art/fields 89; UI: fieldkinds2 shots; Bal: GUESTDECK3-1 field swaps measured. Feel P: rain reported three times (RETRO 12-17), RAINFX1 test added.
- **R4 CPU.** `aiTakeTurn` family; AI2 level 3 off by default (AI2-1: for prices and the optimizer); level 3 beats 2 54%. Tests P: ai2 cached, ai3 no pass on record.
- **R5 Camp and decks.** deck2 shots 390 / 1366; deck-sync, pg tests; swap suggestions (`SWAP_*`).
- **R6 Shop and packs.** rw5, shop1, econ4 (cached); packfac1, econ4 shots. **UI P: E2E-RPG-5, the NPC dialogue dock stays bright and tappable over the guest's "Sign in to buy packs" window at 390 and 1366** (/home/claude/out/e2erpg/*-dock-over-sign-in-window.png). Tests P: rw5 left (tier re-derive, TESTDEBT5).
- **R7 chests / loot.** chest1-4, chestlab; LOOT1-1 measured; chest4 shots 390 / 1366 / 844x390. Art P: `chest4Face` is a placeholder for DESIGN4 (materia looks open). Feel P: SNDHOP1 (FX.V `snd()` loses cues from timers). Tests P: CHEST4-FLAKE.
- **R8 Forge.** fg, forge-curve, h1; uiux1a/forge-390, forge-1366; DOPA2 statCount. Art P: DESIGN4 crafting page (Maps 45-50) not designed. Tests P: fg-2026-10-19 has no pass on record.
- **R9 dungeons / raids / co-op.** Raid tests (raid-* many), coop-dungeon / coop-lobby (mock relay). R P: TESTDEBT5-1 YET (endless dungeon fight codes). UI P: guardz1 at 390, the reserve-row deck widget paints over the neighbour card (TESTDEBT5-B11). Bal P: raid numbers from 10-19 / 10-21 docs, no current measure. Tests P: guardz1, nv in the 12-24 CI fails.
- **R10 Codex.** codex2 / codex3 / codex-book (cached); codex3 shots incl. dark. Puzzles page waits on PUZZLE2.
- **R11 achievements.** achv2 (cached), achv2 shots incl. 390-dark; DOPA1 achvPop, DOPA2 achvStamp / sealCrack; Quest Board (map-2026-10-24).
- **R12-R16 puzzles.** Design only: docs/design/puzzle1-2026-12-16.md (43 placements, ramp, reuse), PUZZLE1-1..4 DONE, mockups docs/design/puzzle1-mock/*-390 / -1366 (one look per kind, not 10). No code: no puzzle registry, save key, map stop or Codex page (grep `puzzle` in arena_app.js: none). Art P for Who goes there? / Next round (they reuse portraits / card tiles); Look closer needs map sprites, Paths four tile skins. Drill AI P: CPU levels exist.
- **R17 JUNIOR1.** Design section 5 (21 achievements, 17 pay a pool card, 4 wait on his card ideas). `claimAchievement` cannot grant a fixed card (design section 5). Feel P: achvPop exists.
- **R18 FACTION3.** PUZZLE1-4 DONE; code still skips a dry draw (`factionReward` returns null; design section 6).
- **R19 PvP.** e2e live_two_player; pvp1 fixed in TESTDEBT5; FIX3-4 stranger levelled; ranks as X17.
- **R20 tutorial.** tutorial-2026-10-18, t-2026-10-19 (scripted CPU), tut1204 / onboard2 shots (390 only). Bal P: FACTIONKIT1, the Hummingbirds read 17 points under the Otters on Maps 0-4 (Map 0 39% vs 69%) (GUESTDECK2-2; running in gd4kit).
- **R21 alt art.** ALTART1-1 / -2 DONE; art/alt 16 files; docs/review/altart1-sheet.webp. No code (ALTART1-CODE queued).
- **R22 announcements.** supabase/proposed/20261224_announce1.sql PROPOSED, NOT RUN (local proof 53/53); ANNOUNCE1-6 YET; ANNOUNCE2 waits on "apply it". Review: b51acea0c.
- **S1 names written.** NAME1 rule (docs/design/name1-2026-12-06.md, 182 renamed); **name1 test failing: 39 first sightings moved (TESTDEBT5-B8, NAME2)**. Guide proposed in docs/design/cardname1-2026-12-25.md (3 rules, 10 example renames), CARDNAME1-1 YET. Texts P: 277 of 1009 names have a German entry (CARDNAME1 survey; i18n-cards checks visible cards only).
- **S2 name look.** Today Baloo 2 700 13 px (docs/style-guideline.md L58). 10 looks on the canvas (CARDNAME1, recommended 2 "foot scroll"). **UI P: at 390 in the Codex / deck 308 of 1009 names fall under 8 px; Irradiated Couatl 2.7 px (pips squeeze the scroll)** → CARDNAME1-FIX queued. Art P: looks drawn on boards, none imported. Tests P: cs-b / uiux1b touch the name, none pins a minimum size.
- **P1 spread.** R P: PREMDENSITY-1, SKSPREAD2-1, PREMIER2-1/2 recorded; skspread2 test (Maps 0-40 first fight 1 new skill, none over 2). No chart covering fields, activities, puzzles, Expedition rounds. Brief ready: /home/claude/briefs/spread1.md.

## New findings (not in action-items before tonight)
1. `botAnswer` (bramblewood-rogue.js L627) chooses leader, 3 of 6, every activity option and target, artefact picks at random; every Expedition foe today is a bot walk (EXA-25), so players fight randomly built armies and every Expedition balance number rests on random picks. LABDOD1-SIM covers activities only.
2. The v4 Campfire never varies: Rest + Cook + Kindle every time (Train dropped by `NO_LEVEL`, `ACT_N.camp` 2).
3. No FX or sound call in the Expedition's blocks (L37072-37758): no artefact, heart, 10th-win, mission, boss, Level-up or unlock moment; DOPA1 / DOPA2 looks are not wired in.
4. Lab, Forge, Altar and Temple have no tip line.
5. E3 reach-10 is 3-8% after EXPLEAD1 (target 20-30%); goals First Blood 6% / Keep 3 99%.
6. v4 shots at 1366 / dark are missing for the start, pick or pass, boss, activities, army and history screens.

## The 20 weakest cells, ranked by player impact
Broken before ugly; what a player meets first and most; Expedition and the early RPG first. Brief files in /home/claude/briefs/dod-briefs/. "Pointer" = already running or briefed; the file adds the DoD check.

| # | Brief | Cells it closes | Why this rank |
|---|---|---|---|
| 1 | LABDOD1-SIM (pointer, running) | X4-X9 AI + Balance | every foe and every Expedition number rests on random activity picks |
| 2 | FACTIONKIT1 (pointer, running in gd4kit) | R20 Balance | half of new players start 17-30 points harder on Maps 0-4 |
| 3 | CARDNAME1-FIX | S2 UI | 308 names under 8 px at 390 in the Codex / deck; on every screen |
| 4 | E2E-RPG-5 | R6 UI | a live, tappable dock over a modal on the guest's early Shop path |
| 5 | EXFEEL1 | X1, X3-X13, X15 Feel | the Expedition has no moment at all |
| 6 | EXAI2 | X1, X2, X3, X10, X12 AI | the other half of the random bot (leader, start, pick, artefacts, facts) |
| 7 | EXRULES1 | X7, X6, X11 Rules | every Campfire is the same; three rules still YET |
| 8 | EXBAL2 | X13, X11, X12 Balance | E3 reach-10 3-8% vs 20-30%; goal skew |
| 9 | PUZZLE2 | R12, R13 (all), R10 UI | owner: "Finish the puzzles"; Maps 1-2 |
| 10 | EXPASYNC5L-2 (pointer, running) | X15 UI / Art / Texts / Tests | rewards earned but not visible or wearable |
| 11 | NAME2 | S1 Rules, Texts, Tests | the basic-name rule broken on 39 first sightings |
| 12 | EXUI1 | X2-X12 UI, player-choice AI | the run screens are the plainest board; no Auto for choices |
| 13 | LABDOD1-ART | X4-X9, X14 Art | emoji-only activities |
| 14 | CARDNAME2 | S2 UI / Art / Review | the name look default built |
| 15 | PUZZLE3 | R14 (all) | Paths |
| 16 | PUZZLE4 | R15, R16 (all) | Next round + Drill |
| 17 | SPREAD1 (pointer, briefed) | P1 (all) | owner: "Spread ALL mechanics and activities" |
| 18 | JUNIOR1-FACTION3 | R17, R18 (all) | the puzzles' and achievements' rewards |
| 19 | GUARDZ1-FIX | R9 UI, Tests | raid reserve row overlap at 390 |
| 20 | RANK2 | X17 UI / Texts, R19 UI | ranks designed but invisible |
Next below the line: ALTART1-CODE (R21), EXPASYNC7 (X18, waits on "apply it"), CHEST4-FLAKE (R7 Tests), DESIGN4 (R7 / R8 Art), ANNOUNCE2 (R22, waits on "apply it").

## Conflicts: what must run in sequence
- **arena_app.js UI lane (one at a time, plan rule):** EXPASYNC5L-2 (running) → CARDNAME1-FIX → E2E-RPG-5 (CSS + dock; small) → EXFEEL1 → PUZZLE2 → EXUI1 → CARDNAME2 → PUZZLE3 → PUZZLE4 → JUNIOR1-FACTION3 → GUARDZ1-FIX → RANK2. EXFEEL1 and EXUI1 both edit the EXPASYNC5L block (after EXPASYNC5L-2). CARDNAME1-FIX and CARDNAME2 both edit `cardTileHTML` / the name CSS in arena_template.html (FIX first). PUZZLE2/3/4 share the puzzle registry they create (in order). JUNIOR1 edits `claimAchievement` and the achievements block (after PUZZLE2 adds the counters).
- **bramblewood-rogue.js lane:** LABDOD1-SIM (running) → EXRULES1 → EXAI2 → EXBAL2. All edit `botAnswer` / `EX`; EXBAL2 measures last on settled rules and policy. EXUI1's Auto choose calls `botAnswer`, so EXUI1 after EXAI2.
- **canonical/cards.json + lang/cards:** gd4kit (FACTIONKIT1 may touch tutorial faction cards / the start deck in arena_app.js `TUTORIAL_CFG_DEFAULT`) and NAME2 (names) and JUNIOR1 (card sources): NAME2 after gd4kit merges, JUNIOR1 last.
- **Road data (arena_app.js CONQUEST_MAPS via skirmish_pass):** gd4kit only; SPREAD1's placement fixes go through the same tools, so after gd4kit.
- **Language packs:** every texts package touches the 12 packs; merge_pkg resolves them, no ordering needed beyond the lanes above.
- **Free to run alongside anything:** LABDOD1-ART (canvas boards, d6canvas), SPREAD1 chart (tools / docs), EXRULES1 decisions part.

## Refresh 04:50
- X15: UI, Art, Texts, Tests -> D (EXPASYNC5L-2 merged f22c028f2: Trail Tree + Unlocks reached from the Level bar, 159 earned items in canonical/cosmetics.json and wearable, Level + badges on the profile card; expasync5 / expunlock1 / personal2 / personal3 fresh in its worktree). Balance P (curve pace), Feel M (level-up not routed to DOPA2) stay.
- P1: Rules, UI, Tests -> D (SPREAD1 merged: chart, doc, tests/spread1 fresh); Balance P (activity bag measured in LABDOD1-SIM, not built); Review P (docs / tools package, merged without package-reviewer).

## Correction 06:00 (self-check /home/claude/briefs/selfcheck-0535.md)
- X15 Art -> P: earned items are emoji only, 27 items marked `artTodo` (EXART1). X15 Texts -> P: no tip line for the Level bar that opens the Trail Tree (TREETIP in EXRULES1). X15 Review -> P: the fix diff merged without a re-review SHIP.
- X18 AI -> P: Expedition bots still pick at random (LABDOD1-SIM / EXAI2).
- P1 Rules / UI / Tests -> P: SPREAD1 does not check PREMDENSITY-1 or SKSPREAD2-1, and SPREAD1-1's Test Lab target (Map 27) is a clump on its own list (SPREAD1-RULES).

## Refresh 06:20
- R12-R16 (the five puzzle kinds): Rules, Texts, Tests, Review -> D (PUZZLE-CORE merged a096dac7b: canonical/puzzles.json 43 puzzles, BramblewoodPuzzle with pinned Next round answers; 163 ui.pz-* keys in 12 packs with one tip each; tests/puzzle-core fresh after the merge; re-review SHIP). UI / Feel stay M until PUZZLE2-4 wire the screens (after LANESPLIT).
- P1: Rules, Tests -> D (SPREAD1-RULES merged: PREMDENSITY-1 and SKSPREAD2-1 checks, a test that fails on new clumps and 9-map gaps; spread1 fresh at 06:15). Review stays P (coordinator review only).
- Not moved: X10 / X14 / X15 Art (EXART1 boards are choices; D needs the owner's pick and the import). LABDOD1-SIM in review (X5-X9 Balance / AI move at its merge).

## Refresh 07:06
- X4-X9 Balance -> D (LABDOD1-SIM merged: every option measured against Walk on over 147-579 visits each, docs/balance/rogue/labdod1-results-2026-12-25.txt; Reagent, Whetstone, Enhance, Fletch, Devour, Cook, Cold Welcome, the Moat retuned; the bag; labdod1 fresh; re-review SHIP).
- X4 / X5 / X6 / X9 AI -> P: the sim bots pick one step ahead (tools/rogue/policy.js, 3.85 vs 2.13 wins); the game's own bots still pick at random (EXAI2).
- X4-X7 / X9 Art -> P: ~10 choices each on the round-4 canvas (LABDOD1-ART-1 YET; D needs the owner's pick and the import).

## Correction 08:02 (self-check 2, /home/claude/briefs/selfcheck-0750.md)
- X6 Balance -> P: Devour still reads +14.0 and is picked 98% after the round-down (EXBAL2).
- X7 Balance -> P: Cook +3 set by arithmetic, not re-measured (EXBAL2).
- R12-R16 Tests -> P: the plan's Tests cell needs an e2e step; no puzzle screen exists yet (PUZZLE2-4).
- P1 Rules -> P: PREMDENSITY-1 is broken on Maps 40-49 with no fix item (SPREAD1-PREM queued).

## Refresh 09:27
- X6 / X7 / X11 Rules -> D (EXRULES1 merged: EXA-ALTAR6, EXA-CAMP, EXA-BOSS decided from 288-seed measures; v4 Campfire Rest + 2 of Cook / Kindle / Drill / Tales; Devour at Level 10, RV 4; rogue2 / labdod1 / expasync2b / 3 / 4 / rogue6 fresh on the batch).
- X4 / X5 / X6 / X9 / X15 Texts -> D (first-visit tips for the Lab, Forge, Altar, Temple via expTutMoment4; the Trail Tree tip; Unlocks task texts; 12 packs).
