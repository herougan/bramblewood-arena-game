# Bramblewood Arena: SMART objectives (canonical)

Owner 12-16 09:26: "build a whole big list of activities w SMART targets and dont relent until your objectives that meet or surpass field benchmarks are completed." Split of work (12-16 08:20): he redesigns cards; Claude owns everything else.

How to use this file:
- Every package brief names the objective IDs it moves.
- Every check-in starts the package for the objective furthest behind its date.
- A row is only ticked with its measure's command or run named in the row.
- "Now" is the last measured value with its date. **TBM** means the value is to be measured first: the B0 and C0 rows build those measures.
- Dates are 2026 unless marked otherwise. The closed playtest date (2027-01-06) is a proposal, not the owner's date.

Benchmarks (sources at the end):
- **Core Web Vitals "good" at the 75th percentile:** LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1.
- **RAIL:** handle input in ≤ 50 ms; produce an animation frame in ≤ 10 ms (60 fps).
- **Crash-free sessions:** 99.95% is the industry median; the top quartile reaches 99.99%.
- **Retention (GameAnalytics 2025 data):** median D1 22%, D7 4%, D30 0.7%. Top 10%: 40 / 12 / 4. A "realistic good" target is 35 / 15 / 5.
- **Tutorial completion:** about 75-80% is typical.
- **WCAG 2.2 AA:** text contrast 4.5:1; targets at least 24×24 CSS px (44×44 is the AAA best practice).

## A. Stability and bugs ("every mechanic, interaction and mode bug free")
| ID | Objective | Measure | Target (benchmark) | Now | By | Package |
|---|---|---|---|---|---|---|
| A1 | No uncaught error in any mode | MODESWEEP1 sweep: console errors across every mode at 390 and 1366 | 0 | **0** (12-19, SWEEP1219: Modesweep runs 50440056893 / 50443603307, 19 fight modes incl. Caged, the Ambush, the Expedition, 35 screens online and offline; layout findings for UIUX1-E2 in action-items) | 12-18 | MODESWEEP1 |
| A2 | Error-free sessions in the field | PERFTEL1 `error` events ÷ sessions | ≥ 99.95% (median), stretch 99.99% | no telemetry | 7 days after PERFTEL1-1 is applied | PERFTEL2 |
| A3 | The engine keeps its invariants | BUGSWEEP1 fuzzer: seeded CPU-vs-CPU games, invariants checked after every action | 0 violations in 100,000 games | **0 in 200,000** (12-19, SWEEP1219: seeds sw1219-a / -b, runs 50440058998 / 50448463530, 100,000 each: the DEATH0 + POWDER2 engine, then with REPRICE1219 and UIUX1-E2 merged) | 12-18 | BUGSWEEP1 |
| A4 | Skill and status pairs behave | BUGSWEEP1 pairwise boards | 100% of meeting pairs scripted, 0 failures | 319 items, 152,801 boards, 0 failures, twice (12-19, SWEEP1219, runs 50440087096 / 50448465419) | 12-19 | BUGSWEEP1, BUGSWEEP2 |
| A5 | No stuck game | MODESWEEP1 stress cases: hidden tab, refresh mid-fight, pass after return, double taps, slow network | 0 states still for over 20 s | **0** (12-19, SWEEP1219: stress 390 + 1366 locally and run 50443603307 at 1366; every fight played to its results at both widths; the first run's stalls were the sweep pressing UIUX1-E's parked Pass / Quit) | 12-18 | MODESWEEP1 |
| A6 | Replays are exact | same seed, same log, over 10,000 seeds | 100% | **100%** (12-19, SWEEP1219: e5det passed; the fuzzer replayed all 200,000 games, 0 nondet) | 12-18 | BUGSWEEP1 |
| A7 | The full test suite is green | GitHub tests.yml failing tests | 0 known failures (−10 a day) | 71 (run 49675812845) | 12-23 | TESTDEBT3+ |
| A8 | Every bug fix carries a test | reviewer check per package | 100% | review practice | ongoing | all |

## B. Speed (SLA; owner 08:27: "how long diff pages load, packs load")
| ID | Objective | Measure | Target (benchmark) | Now | By | Package |
|---|---|---|---|---|---|---|
| B0 | Lab measures exist | tools/perf: LCP, INP and CLS per screen at 390, 4× CPU and Fast-4G throttle, median of 5 runs | measure in CI | partial (LAG tools) | 12-18 | PERFLAB1 |
| B1 | First load | LCP p75 (lab B0; field PERFTEL1) | ≤ 2.5 s (CWV good) | TBM | lab 12-20, field +7 days | PERFLAB1, LOADCUT2 |
| B2 | Taps feel instant | INP p75 on: play, pass, pitch, tab switch, open map, open deck | ≤ 200 ms (CWV); handlers ≤ 50 ms (RAIL) | phone lab p75 (12-16, PERF3 same-input pair 49788823916 -> 49788827555): start-fight INP 6.4 s -> 1.7 s (handler 2.1 s -> 0.78 s), select-node 4.3 -> 1.6 s, open-map 3.2 -> 0.95 s, open-world 5.8 -> 1.1 s, quit 2.5 -> 1.5 s, pass 2.2 -> 0.8 s, pitch 1.6 -> 0.9 s; still not met (software-GL runner) | 12-20 | PERFLAB1, PERF2, PERF3 |
| B3 | Packs open fast | tap Open → first card visible | ≤ 200 ms to first feedback; ≤ 1.0 s to all cards | same-input pair, phone lab p75 (base run 49764023001 vs perf2 run 49764041936): first feedback 1.55 s -> 0.69 s, first card 3.2 s -> 1.8 s, all cards 8.5 s -> 5.0 s; not met (software paint) | 12-20 | PERFLAB1, PERF2 |
| B4 | Fights run smooth | frame time during attacks and effects on a mid phone profile | p95 ≤ 16.7 ms (60 fps); script ≤ 10 ms a frame (RAIL); long tasks ≤ 50 ms | partly measured (LAG3) | 12-22 | PERF |
| B5 | No layout jumps | CLS per screen | ≤ 0.1 (CWV) | TBM | 12-20 | PERFLAB1 |
| B6 | Server calls are quick and never block | Supabase edge logs: p95 origin time per path; the UI never waits on a save | p95 ≤ 500 ms; 0 blocking waits | p95 about 1.1 s on most paths (12-16 08:00-12:40 SGT: card_overrides 1.26 s, profiles 1.11 s, player_progress 1.08 s, raid_bosses 1.70 s) | 12-22 | SAVEFAST1 |
| B7 | Few API calls | edge requests per active player-hour; card_overrides and raid_bosses polls | ≤ 60 per player-hour | about 200 calls in the 4.7 h after TESTNET1 went live, from 2 sources (the owner); per player-hour TBM with PERFTEL | 12-20 | NETDIET1 |
| B8 | Player-side timings recorded | perf_events table and client beacon | live in the 📡 hub tab | waits on PERFTEL1-1 | apply + 1 day | PERFTEL2 |

## C. First session and retention (needs telemetry, so measured from the closed playtest)
| ID | Objective | Measure | Target (benchmark) | Now | By | Package |
|---|---|---|---|---|---|---|
| C0 | Funnel events | tutorial step, first fight, first win, first pack, D1/D7 return; no personal data | events flowing | none | PERFTEL1-1 + 2 days | FUNNEL1 |
| C1 | Most players finish the tutorial | completions ÷ starts | ≥ 80% (typical 75-80%) | TBM | closed playtest | TUT3 |
| C2 | Fast to the fun | first load → first fight started | ≤ 60 s; first win ≤ 5 min (value within 5-15 min) | lab TBM | 12-22 (lab) | FTUE1 |
| C3 | Players come back | D1 / D7 / D30 | ≥ 35 / 15 / 5 (realistic good; top 10%: 40 / 12 / 4) | no players | closed playtest + 30 days | all |
| C4 | Expedition is learnt fast | its own tutorial, timed by script | ≤ 60 s (owner) | ROGUE6 2026-12-16: seven lines read in 29 s (medium; 44 s slow, 18 s fast), timed by `tests/rogue6-2026-12-16.js`; MET (script-timed) | 12-21 | ROGUE stage 5 |

## D. Balance (Maps 0-20 tuned; 21-40 next)
| ID | Objective | Measure | Target | Now | By | Package |
|---|---|---|---|---|---|---|
| D1 | The road is fair | road-measure.yml, 400 games, on a seed the decks were not tuned on | ≥ 128 / 142 in band (90%), 0 beyond 20 | 128 / 131 / 0 and 126 / 132 / 0 (BALROAD10 2026-12-17: two fresh seeds 8714182 / 8728983, runs 49837857394 / 49837879426, the two put-back Shields at their measured rows; before it live main read 129 / 133 / 0 and 123 / 133 / 0); still out on both: 1-1, 1-2, 2-2, 2-4, 6-2, 6-3 too easy, 4-1, 17-1, 17-7 too hard (no swap or Shield reaches them) | 12-20 | BALROAD10 |
| D2 | Side maps are fair | same | ≥ 13 / 15 in band, 0 beyond 20 | 14 / 14 / 1 on both seeds (same runs; the Oystercatcher on the Grotto list, BALROAD10-2); 3-A-4 The Grotto Keeper 28% (target 67.5) only a lower Health reaches (BALROAD5-3, owner) | 12-20 | BALROAD10 |
| D1b | The road is fair on Maps 21-40 (owner 12-16 22:50: the road is Maps 0-40) | road-measure.yml --maxmap=40, 400 games, on a seed the decks were not tuned on | ≥ 90% of the main fights in band (126 / 139), 0 beyond 20; side the same | main 60 / 65 / 48, side 3 / 4 / 3 (BALLIST1 2026-12-18: fresh seed 18121218, run 50223898639; the base decks on the same seed 58 / 63 / 50, run 50220230200; Storm Reef lists the Leopard Seal and the Narwhal, nine decks re-picked (BALLIST1-1, -2); A 7300 68 / 71 / 46, B 9100 65 / 68 / 49). Fresh map means 25 / 26 / 27 / 30 / 32 / 36: +13.5 / +16.9 / +16.6 / +28.5 / +26.5 / +26.8; Maps 26, 27, 30, 32, 36 accepted as weak (BALROAD16-3, BALLIST1-3: the list lever is spent), as Maps 38 and 40 (BALROAD15-4). Bound by Maps 30, 36, 32, 25, 39, 40. Fave reading alongside (EVAL2 2026-12-18, a second lens, no retune; seed 13100, runs 50222255019 / 50222265088): main 19 / 33 / 79 of 139 on the flat Fave line 54 / 22 / 15 / 10 (Maps 0-20: 49 / 69 / 28 of 142); hardest for it Maps 33, 28, 34, 23, 35, 39, 38, 26, 22, 37 (-23 to -29). | a decision on the Maps 21-40 targets for the walk reference (the owner: late decks get very strong); for the accepted-weak maps, the Fave reading (EVAL2) beside the reference; lists, lifts and swaps are spent there (BALLIST1-3); the new field kinds (FIELDKINDS1); 36-4 sits near its floor (40.3-40.5, band 39.6-55.6) | BALROAD11, BALROAD12, BALROAD13, BALROAD14, BALROAD15, BALROAD16, BALLIST1, EVAL2 |
| D3 | Cards fit the premier sheet | tools/skalign/check.js | Maps 0-40: 0 missing, 0 early | Maps 0-20: 0 / 0 | 12-17 | SKALIGN1 |
| D4 | Cards fit the budget | in band, in-play Maps 0-20 cards | ≥ 95% (owner cards may sit outside) | 350 / 390 (90%) | after his card pass | FREECARD2 |
| D5 | No deck reachable by Map 20 dominates | DECKS1 gauntlet on Maps 0-20-reachable decks | best ≤ 10 points over the median top-10 deck | TBM (Open Skies is a Map 43 deck) | 12-21 | DECKS2 |
| D6 | Skill prices follow measures | pipeline drift per skill | ≤ 10% | per run | ongoing | PRICE |

## E. Expedition (async battle; owner 12-16 08:20, 09:26; 12-24 02:25 item 7; plan docs/design/expedition-async-2026-12-24.md)
| ID | Objective | Measure | Target | Now | By | Package |
|---|---|---|---|---|---|---|
| E1 | Anyone can play after the tutorial | guest e2e: tutorial part 1 → Expedition | works signed out | guest e2e passes (tests/rogue5: tutorial done, signed out: Home note, Front, Starter, Map, a fight, Reward, Map; 12-16, ROGUE5); the full-run timing waits for stage 5 | 12-21 | ROGUE stages 3-4 |
| E2 | Run length (to 10 wins or 3 hearts lost) | tools/rogue/sim.js async mode and the timed e2e | a round median ≤ 2.5 min (with its activity); a run ≤ 40 min (a won run is 10-14 rounds + the boss), saved after every step | the v 4 model saves after every fight and answer (EXPASYNC2B). Sim (EXPASYNC4-SIM, 12-24, 18 s a fight round): a round 3.1 min (fights about 8.6 rounds), a won run 37 min, a median run 21 min. About 2.5 min a round at 14 s a fight round; the timed e2e decides | 12-31 | EXPASYNC4, EXPASYNC5 |
| E3 | Difficulty (10 wins, 3 hearts) | sim: first runs against a matched pool | 20-30% of first runs reach 10 wins; per-match win rate against the pool 45-60%; the boss won 35-55%, at least one boss goal met in ≥ 70% of boss fights | Sim (EXPASYNC4-SIM, 12-24, 240 runs, sim AI 3 against CPU 2 snapshots): 12-15% reach 10 wins, 60-67% end under 5, match won 55%; boss won 45-52%, a goal met in 83-88% (met, after EXA-23). The pilot edge measures 54%, not 65%. At an assumed 65-68% edge: 29% reach 10, 33% under 5. Reach-10 waits on the live edge and RANK1-6's ramp step | 12-31 | EXPASYNC4, RANK1 |
| E4 | Separate economy | test: no currency crosses to the main game except the weekly card pick and Ledger cosmetics | 0 leaks | ECON2B-1 done; Card Collector leak closed (CRIT1-2, tests/exleak2-2026-12-25.js) | 12-21 | ROGUE stage 3 |
| E5 | A guest's run is kept on sign-up | merge test, two devices | 100% | spec | 12-17 | ROGUE3 |
| E6 | Real opponents | share of online fights against real snapshots, once a round has 12 active snapshots | ≥ 70% | spec (needs the `ghost_decks` mode SQL, waiting on "apply it") | after the SQL | EXPASYNC7 |
| E7 | Forged snapshots refused | validator tests (log replay, `rv`, size, ids) | 0 accepted | **met** (EXPASYNC3, 12-24: `checkSnap` refuses 21 of 21 forgeries in tests/expasync3: army, record, hearts, artefacts, stats, log answers and results, seed, day, rules version, size, unknown cards, leader, Health); server-side check waits for EXPASYNC9 | 12-28 | EXPASYNC3 |

## F. Economy (differentiated and not confusing; owner 09:26)
| ID | Objective | Measure | Target | Now | By | Package |
|---|---|---|---|---|---|---|
| F1 | Spare Dust has a use | tools/econ/sim.js, free player on day 30 | idle Dust ≤ 2.5k | 19.9k | 12-20 | FINISH11 |
| F2 | Every currency has a sink | currency table | 100% | Laurels: a 6-item shelf (40-150) built (ECON4) | 12-19 | LAUREL1 |
| F3 | One name means one thing | glossary scan over texts | 0 clashes (Metal → Ore) | 1 | 12-19 | ORE1 |
| F4 | A simple pack line-up | shop | Collector = normal; World 1 featured after Map 41 | in progress | 12-17 | PACKFAC1 |
| F5 | Guests understand sign-in | guest shop names the sign-in reward | 100% of guest walls explained | Guest Shop line names their Leaves (ECON4) | 12-19 | GUESTHOOK |
| F6 | Clan boosters are reachable and inflate nothing (SUBDROP1) | tools/econ/clan_tokens_2027_01_01.js, 1,000 players, Maps 0-20 | first booster within 2 days of the first home map; ≥ 1 a week after; change in Leaves / Dust / Gold Leaves / Metal income: 0 | **met in the simulation**: 1 day; 4.8 boosters by Map 20 (about 2.5 a week from Map 7); 0 by design (no currency in or out, clan cards never melt) | 01-01 | SUBDROP1 |

## G. UI / UX
| ID | Objective | Measure | Target (benchmark) | Now | By | Package |
|---|---|---|---|---|---|---|
| G1 | Nothing overlaps or overflows | tools/ui/detect.py on every screen at 390 and 1366, light and dark | 0 | the CONQ2 tips | 12-19 | UISWEEP4 |
| G2 | Text is readable | contrast scan | ≥ 4.5:1 (WCAG 2.2 AA) | 12-17 (A11Y2): `tools/ui/a11y.js` first full pass 193 findings in 248 states, final pass 4 (3 fixed), 1 left | 12-20 | A11Y2 |
| G3 | Easy to tap | target scan | ≥ 24×24 CSS px (AA); main game buttons ≥ 44 | 12-17 (A11Y2): main `.btn` 42 -> 44 px, deck minus 22 -> 40 px hit area, "Other sign-in" 85x23 -> 98x40 | 12-20 | A11Y2 |
| G4 | Owner-facing panels show one truth | the map / pack skill panels read the sheet only | 0 stale suggestion tiles | SKILL_RECS still shown | 12-17 | SKALIGN1 |
| G5 | Unclear UI gets 10 options | design canvas per open screen question | 10 options for each | per item | ongoing | UI |
| G6 | Translated | i18n tests: 12 packs | 100% keys | passing | ongoing | add-texts |

## H. Data, security and process
| ID | Objective | Measure | Target | Now | By | Package |
|---|---|---|---|---|---|---|
| H1 | The 📡 Live tab works for the owner | his first open | all cards show data within 10 s | published 12-16 | his first open | LIVEHUB1 |
| H2 | Security highs closed | SECREV reports | 0 open highs; SECREV2-1 applied | 1 waiting (his apply) | his call | SECREV2 |
| H3 | Security mediums closed | M2 market listing, M3 ranked claim, M4 currency writes | 0 open | 3 proposed, waiting for his apply (SECREV3-1: escrow, shard budget, dispute; client on the branch) | 12-23 | SECREV3 |
| H4 | Releases are safe | canary per release | 100% PASS; 0 rollbacks | 4 of 4 today | ongoing | release |
| H5 | Packages reviewed before merge | queue.json review field | 100% | 100% today | ongoing | all |

## Order of work (from today)
1. **Running now:** BUGSWEEP1 (A3, A4, A6), MODESWEEP1 (A1, A5), ROGUE3 (E5), SKALIGN1 (D3, G4), PACKFAC1 (F4).
2. **Next:**
   - PERFLAB1 (B0, B1, B2, B3, B5);
   - NETDIET1 (B7);
   - SAVEFAST1 (B6);
   - TESTDEBT3 (A7);
   - BALROAD9, BALROAD10 (D1, D2); BALROAD11 (Maps 21-40, owner 12-16 22:50; plan in docs/design/balroad10-log-2026-12-16.md);
   - the ECON2 packages (F1, F2, F3, F5);
   - ROGUE stages 3-5 (E1-E4, C4);
   - UISWEEP4 and A11Y2 (G1-G3);
   - SECREV3 (H3);
   - DECKS2 (D5).
3. **After the owner's calls:** PERFTEL2 and FUNNEL1 (A2, B8, C0) once PERFTEL1-1 is applied; FREECARD2 (D4) after his card pass.

## Sources
- web.dev, "How the Core Web Vitals metrics thresholds were defined" and "Web Vitals" (LCP 2.5 s, INP 200 ms, CLS 0.1 at the 75th percentile).
- web.dev, "Measure performance with the RAIL model" (50 ms input handling, 10 ms per frame).
- Luciq / Instabug, "Mobile App Stability Outlook 2025" (median crash-free sessions 99.95%; top quartile 99.99%).
- GameAnalytics 2026 Mobile & PC Benchmarks (2025 data, 16k+ games), via investgame.net and gamigion.com summaries (D1 / D7 / D30 medians and top deciles; "35 / 15 / 5").
- devtodev / Game Developer, "How to optimize the tutorial for your game" (75% pass example); "Effective testing of free-to-play games" (about 80% tutorial completion).
- W3C, WCAG 2.2 SC 2.5.8 Target Size (Minimum); WCAG contrast minimum 4.5:1.
