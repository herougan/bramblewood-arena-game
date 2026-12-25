# CLEANUP1 phase 1: removal audit (2026-12-25)

Read-only audit of `batch-1023e` at 4f9656ecc (owner 12-25 09:56: "Clean up the code, we had a big revision of code."). No game code changed.
Five packages were editing `arena_app.js` during the audit: line numbers are of 4f9656ecc, so re-run the reachability check after they merge.

## Where we stand
- Shipped app script (`assets/js/app.*.js`): **8,983,288 chars**, ceiling 9,000,000 (`tests/perf1205d-2026-12-05.js`): **16.7 K headroom**.
- A phase 2 could take about **2.29 M chars** off it (P1 1.66 M, P2 0.56 M, P3 0.07 M). Nothing here has been built or tested yet.

## Ranked list
| # | Item | Chars off the app script | Risk | Package |
|---|---|---|---|---|
| 1 | `creatorNote` shipped inside `CARD_DEFS_BASELINE` | 1,532,000 | L-M | P1 |
| 2 | Admin / review data tables parsed at boot | ~409,000 | M | P2 |
| 3 | Admin screens' functions not in the lazy `admin` group | 146,900 | M | P2 |
| 4 | Spaces in baked JSON (`", "`, `": "`) | 132,000 | L | P1 |
| 5 | Dead functions and tables in the app script | 69,142 | L-M | P3 |
| 6 | `SPLASH_DEPTH_ART` base64 inside the script (optional, not in the total) | 32,000 | M | P2 |
| 7 | Dead CSS | 64,110 (index.html, not the script) | M | P4 |
| 8 | Stale repo files | 0 shipped | L | P4 |

## P1: slim the baked data (assemble_arena.py; no screen changes)
**1. creatorNote.** 991 of 1,067 live cards carry one, and all 991 hold a date. `arena_app.js:12644` shows a dated note only to an admin, so players see none of them. Card data goes 2,260 K to 728 K (compact).
- Do: leave dated notes out of `card_defs_obj`; write them to a hashed `card-notes` data file (the `bwData` route that `ref-decks` uses), merged before the card detail (admin) and the card editor open.
- Do: add `creatorNote` to `COSMETIC` in `bramblewood-integrity.js`. It is part of the card-data hash today, and `tests/card-pool-2026-10-19.js:115,125` needs the canonical, page and `version.json` hashes equal. The hash changes once.
- Watch: `readEditorFormIntoCard` (`arena_app.js:14839`) writes the textarea back, so the editor must not open before the notes load. `tools/fold_server_overrides_*` already skip `creatorNote`.
- Proof: `tests/integrity.js`, `tests/card-pool-2026-10-19.js`, `tests/lag1-2026-12-15.js`, `tests/perf1205d-2026-12-05.js`, then the full suite.

**2. Compact JSON.** Use `separators=(",", ":")` on every `json.dumps` baked into the app (measured: CARD_DEFS 75.8 K, CARD_POWER 16.7 K, PRO_SKIRMISHES 13.6 K, MAP_REVIEW 5.0 K, CLAUDE_NEW 4.6 K, PACK_PLAN 3.1 K, others).
- Proof: the full suite (a test that greps the page for `"key": value` would fail loudly).

## P2: admin tools load on first use
**3. Functions.** `load_groups.json` has 13 admin seeds; the Map cards review tool (`pk1OpenMapCards`) and others are not among them, so they sit in the boot script. A trial run of `split_groups.js` with these seeds added moved 147 functions, **146,901 chars**:
`pk1OpenMapCards, ui29OpenPackEditor, openSkirmishGallery, openNodeRewardsEditor, openForgeTierEditor, openBrambleEditor, openTutorialRewardsEditor, openAdminUserList, openCharacterEditor, renderSim, openRaidEditor, openCardEditor, openMapCardsEditor`.
- The trial needed one fix: `split_groups.js:39` crashes on a `testCalls` entry with no refs (`r.top` of undefined); use `(r ? r.top : [])`.
- Check before adding a seed that no player can reach it. The trial did not run the page.

**2. Data tables** (the splitter moves functions only). Move each to a hashed data file loaded with the group:

| Table | Chars (compact) | Read by |
|---|---|---|
| MAP_REVIEW | 88,500 | rv1ReviewOf |
| UI38_PROS | 79,200 | UI38_CONCEPTS (runs at boot: make lazy), ui38Family, ui38Fill, ui41Cap |
| CLAUDE_NEW | 57,400 | ui34ClaudePicks, ui22McClaudeNew, c17McGroups, list1PicksOf, ui37Prospects |
| PACK_PLAN | 45,300 | ui29Plan |
| POOL_CARD_DEFS | 39,000 | adminPoolCardIds, adminPoolGridHTML |
| FXL_SKILL_SETUPS + FXL_FIELDS | 31,900 | fxlScenario, fxlEntries |
| PACKSET_SUG | 18,900 | packsetSugList |
| MAP_PICKS_BASE | 17,900 | ui37FileEntry, ui37Picks |
| UI44_SIDE | 11,700 | ui44Split |
| MAP_INTRO_SUGG | 11,400 | ui30McSugg |
| SKILL_RECS | 7,500 | ui24McRecs |

- `CARD_POWER` (135 K compact, read by `ui28PowerOf`, `ui32PowerChange`) is left out of the total until someone confirms no player screen reads it.
- **SPLASH_DEPTH_ART**: a file instead of a data URI. Under `file://` a WebGL texture from a file is blocked, so keep a fallback or skip.
- Proof: tests that call these from a page must `await ensureGroup('admin')` and be listed in `testCalls`; `tests/perf1205d-2026-12-05.js`, `tests/list1-2026-11-13.js`, `tests/ui44-2026-11-10.js`, `tests/content17-2026-11-07.js`, the full suite.

## P3: dead code
Method: acorn parse of every `bramblewood-*.js`, `arena_app.js` and `tools/skill_costs.js`; reachability from top-level code, `arena_template.html` and `assemble_arena.py`, counting identifiers, member names and words inside strings and templates (so `onclick=""`, `window[...]` literals and lazy stubs keep a name alive). A dead row is unreachable even through other dead code. No `eval` / computed `window[a+b]` call was found. Chars are after `strip_js.js`. Object-literal methods and nested unused keys were **not** audited.

Groups worth deleting whole:
- **FX7 keyword effects** (`fx7Run`, `FX7_C`, seven `*Vfx`): never wired into a fight (`arena_app.js:57221` says so). Retire `tests/fx7-2026-11-12.js` and `tools/effects-lab/manifest/fx7.js` with them.
- **`LIST1_SIDE_FIT`** (23,013): `arena_app.js:39518` says it is no longer read. Edit `tests/list1-2026-11-13.js` and `tools/list1/list1_2026_11_13.js`. Risk L-M.
- **Old deck / tutorial / PvP pickers** (`showTutorialDeckPicker`, `deckPreviewPillsHTML`, `pvpPortentHTML` + `pvpTileHTML`, `battleModePickerHTML`, `characterPickerHTML`).
- Some rows are used by balance **tools**, not the page (`roadRarityCap`, `expectedPlayerDeck`, `gainOfLevel`, `roadStepCap`, `rarityClass`): the tools read them out of the source. Move them into `tools/lib_bramble.js` or keep them; do not just delete.

Proof for each row: the tests in its last column, then `node tests/run.js --smoke` and the full suite. Risk M = a test or tool names it.

| Name | Where | Chars | Risk | Named by |
|---|---|---|---|---|
| `deckRiffleFx` | arena_app.js:51126 | 2,327 | L | none names it |
| `showTutorialDeckPicker` | arena_app.js:36117 | 1,826 | L | none names it |
| `noticeQuestListHTML` | arena_app.js:26353 | 1,745 | M | tests/ui1-2026-10-29.js |
| `battleRecommendation` | arena_app.js:30422 | 1,736 | L | none names it |
| `expectedPlayerDeck` | arena_app.js:23086 | 1,360 | M | tests/winrate-panel-2026-10-19.js, tools/autotune_map.js +3 |
| `pvpPortentHTML` | arena_app.js:43351 | 1,182 | L | none names it |
| `raidPartBR` | arena_app.js:34626 | 1,103 | L | none names it |
| `rockSolidVfx` | arena_app.js:57244 | 856 | M | tests/fx7-2026-11-12.js, tools/effects-lab/manifest/fx7.js |
| `deckPreviewPillsHTML` | arena_app.js:19795 | 843 | L | none names it |
| `roadRarityCap` | arena_app.js:2969 | 819 | M | tests/bal2-2026-10-24.js, tests/bal3-2026-10-24.js +26 |
| `trueSightVfx` | arena_app.js:57256 | 805 | M | tests/fx7-2026-11-12.js, tools/effects-lab/manifest/fx7.js |
| `sbNMultLine` | arena_app.js:40208 | 792 | M | tests/bf5-2026-10-21.js, tests/ui27-2026-11-07.js |
| `fx7Run` | arena_app.js:57224 | 740 | M | tests/fx7-2026-11-12.js |
| `findXrefFight` | arena_app.js:29757 | 738 | L | none names it |
| `pvpTileHTML` | arena_app.js:26865 | 706 | L | none names it |
| `spiteBristleVfx` | arena_app.js:57239 | 686 | M | tests/fx7-2026-11-12.js, tools/effects-lab/manifest/fx7.js |
| `sbContextLine` | arena_app.js:40216 | 664 | M | tests/ui19-2026-11-03.js |
| `envCardHTML` | arena_app.js:43393 | 661 | L | none names it |
| `tutorialPlainDeckStripped` | arena_app.js:35944 | 640 | L | none names it |
| `deckHeroHalfHTML` | arena_app.js:18778 | 590 | L | none names it |
| `oreClangVfx` | arena_app.js:57261 | 583 | M | tests/fx7-2026-11-12.js, tools/effects-lab/manifest/fx7.js |
| `battleModePickerHTML` | arena_app.js:36566 | 582 | L | none names it |
| `rabidFrothVfx` | arena_app.js:57235 | 578 | M | tests/fx7-2026-11-12.js, tools/effects-lab/manifest/fx7.js |
| `raidPartBRLine` | arena_app.js:34638 | 573 | M | tests/raid-br-2026-10-19.js, tests/raid2-2026-11-05.js |
| `forgeCostChipsHTML` | arena_app.js:64061 | 572 | L | none names it |
| `hasteStreakVfx` | arena_app.js:57252 | 569 | M | tests/fx7-2026-11-12.js, tools/effects-lab/manifest/fx7.js |
| `deckCardsStripHTML` | arena_app.js:19754 | 531 | M | tests/cs-b-2026-10-30.js |
| `TRIGGER_GLYPH` | arena_app.js:58534 | 515 | M | tests/skills3b-2026-11-27.js |
| `dungeonKeyBtnHTML` | arena_app.js:30944 | 507 | L | none names it |
| `ironWillVfx` | arena_app.js:57249 | 504 | M | tests/fx7-2026-11-12.js, tools/effects-lab/manifest/fx7.js |
| `phaseTipLines` | arena_app.js:52946 | 502 | M | tools/text/keyify.py |
| `factionPackForNode` | arena_app.js:68816 | 487 | L | none names it |
| `costChipsHTML` | arena_app.js:64795 | 480 | L | none names it |
| `stoneOnEitherBoard` | arena_app.js:15037 | 478 | L | none names it |
| `refineOnEitherBoard` | arena_app.js:15019 | 476 | L | none names it |
| `pitchValueStatDisplay` | arena_app.js:49314 | 469 | L | none names it |
| `mechLineOnEitherBoard` | arena_app.js:14996 | 465 | L | none names it |
| `asyncRunSummaryHTML` | arena_app.js:20736 | 441 | L | none names it |
| `copyGroupsOf` | arena_app.js:42914 | 437 | L | none names it |
| `arenaRuleCardsHTML` | arena_app.js:43398 | 417 | L | none names it |
| `toughestEnemyCard` | arena_app.js:53783 | 417 | L | none names it |
| `ADMIN_RESET_LOCAL_KEYS` | arena_app.js:41835 | 414 | M | tests/ui17-2026-11-03.js |
| `skirmishOwnDropShare` | arena_app.js:64656 | 398 | M | tests/bal2-2026-10-24.js, tests/gd-2026-10-22.js +2 |
| `characterPickerHTML` | arena_app.js:18957 | 378 | L | none names it |
| `lockedCardChipsHTML` | arena_app.js:55490 | 362 | M | tests/rw6-2026-10-24.js |
| `armourLayersOf` | arena_app.js:22974 | 343 | M | tests/shields-2026-10-18.js |
| `PEOPLES` | arena_app.js:37832 | 343 | M | tools/text/textlib.py |
| `playRowsSelectHTML` | arena_app.js:56885 | 340 | L | none names it |
| `FUTURE_MAPS` | arena_app.js:59092 | 334 | M | tests/keywords-2026-10-14e.js |

Under 300 chars each (104 names, 11,815 chars):
`cardMapUsage`, `raidShieldLineHTML`, `speedLockedHints`*, `roadSkirmishCap`*, `gainTableAt`*, `arenaRulesetPillHTML`, `raidShieldNow`*, `xrefVsFor`*, `roadRevealedCap`*, `TAG_SUGGESTIONS`, `cellCls`, `setXrefVs`*, `FACTION_TIER_ODDS`, `cpuAiPillHTML`*, `DISENCHANT_PCT`, `ambushLinks`*, `MATCH_HISTORY_MODE_LABEL`, `tierTxt`*, `ambushPending`*, `setUiFlag`, `formatRaidPointCountdown`, `validDeck`, `formatEnergyCountdown`, `mapTravelMs`, `sbRitualPts`*, `poisonTagHTML`*, `nav4Page`, `socketedCopies`*, `roadStepCap`*, `playFactionWarning`*, `roadRarityOk`*, `rarityClass`*, `forgeGainShift`*, `factionTier`, `packTierCardIds`*, `TIDE_TIPS`*, `setDangerFrom`, `canAffordPack`, `dungeonRunOpen`, `ui23Owned`, `levelStatMultiplier`, `TIDE_TIPS_HIDDEN`*, `factionOpenRarities`*, `electricityImpactMs`*, `SPAWN_ONLY_TOOLTIP`, `playRowsOf`*, `playRowsNoteText`, `pl2CoopPaneOn`, `NURTURE_COST_TEXT`, `isFireDef`*, `splashEffectDef`, `pl2StackAttrs`, `FX7_C`*, `SKIRMISH_OWN_DROP_BY_RARITY`*, `tideTipLines`*, `mapParRating`, `enchantCard`*, `FACTION_POOL_COPIES`*, `keepOf`*, `eng35AliasOf`, `cfApply`, `standardDeckOk`, `PACK_SALE_MAP`*, `legacyGainOfLevel`*, `sbBudget`, `nav1InCamp`, `DAILY_DUNGEON_WEEK`*, `deckPoolFilters`, `goHome`*, `gainOfLevel`*, `NIGHT_MAPS`, `PP3_LEVEL1_BASE`*, `pvpOpponentPool`, `MAP2_CAPSULE_KEY`*, `duplicatesFed`, `roadBossCap`*, `dangerLevel`, `UI35_MINOR_SKILLS`*, `LEVEL_STEP_GAIN`*, `XREF_VS_KEY`*, `TIER_NUMERAL`, `XREF_KEY_RE`, `LOOP_UNITS`, `FACTION_TIER_AT`, `FACTION_PACK_REPEAT_CHANCE`, `PACK_BUNDLES`, `conquestDeckShowOverride`, `tutorialPickerSelected`, `RAID_TICKET_ITEM_PRICE`*, `SKIRMISH_OWN_DROP_MULT`*, `PLAY_ROWS_DEFAULT`, `BAL2_FIRST_RARE_MAP`*, `DIALOGUE_LINE_MS`*, `raidBRCache`, `RAID_ROW_DECK_SIZE`*, `STARTER_BASE_SIZE`, `_mapUsageCache`, `packRecentPulls`, `SKY_CREEP_MS`, `SKY_CREEP_PEAK`, `SSS_FAST_ROUND`, `UI34_BLUE_MAX`, `TIDE_RISE_SKEW`*, `TIDE_BASE_SKEW`*
(`*` = a test or tool names it)

Engine-side scripts (separate 3.4 M ceiling, not counted): `fireArrowVolley` (engine.js:8866, 464), `findNextLiveCardBeyond` (engine.js:5221, 439), `useExposed` (engine.js:10799, 419*), `boxIn` (fx-g.js:72, 305), `sentryCanAct` (engine.js:6784, 213), `toScreen` (fx-e.js:889, 132), `CARD_DEFS_GLOBAL` (engine.js:121, 87), `en6HibernateN` (engine.js:3338, 83*), `cfgOf` (budget.js:299, 59*).

### Flags, old paths, comments
- `BOARD_MINI_FLAG = false` (`arena_app.js:44373`): Mini board is off unless a localStorage key is set. Small; removing it is the owner's EE4 call reversed, so ask or record a decision.
- Expedition: every new run is v 4 (`arena_app.js:37537`), but saved v 1 / v 2 runs still draw `expMapHTML` (~2 K) and v 2 rules in `bramblewood-rogue.js`. Removing needs a save migration; do it only after EXSHELL1 / EXRULES1 merge and v 2 saves are judged gone. Not counted.
- Stale comment: `bramblewood-rogue.js:428` says "a v 2 map run, as the app starts today"; the app starts v 4.
- `CLAUDE.md` says `arena_app.js` is about 66k lines; it is 74 k.
- `TODO` / `FIXME` in the app and `bramblewood-*.js`: none found.
- Card-name scaling: CARDNAME1-FIX is CSS plus `--nm-w` / `--nm-lw`; no superseded JS scaler was found (searched by name only).

## P4: CSS and repo hygiene (no app-script chars)
**Dead CSS:** about 64,110 chars, 343 class / id names that appear nowhere in the code, template body or canonical JSON (dynamic prefixes excluded). Name-based, so check each group with screenshots; risk M. Largest families:
- `home-` (9,165): home-acct-badge, home-menu-row, home-sub, home-tutorial-btn, home-settings-wrap …
- `cnp-` (3,547): cnp-card-rewards-row, cnp-card-rewards, cnp-card-rewards-label, cnp-field-k, cnp-cleared …
- `vs-` (3,367): vs-allies, vs-ally, vs-sub, vs-leaders, vs-leader-face …
- `ds3-` (2,182): ds3, ds3-head, ds3-rows, ds3-row, ds3-side …
- `ar2-` (1,987): ar2-hero, ar2-hero-row, ar2-title, ar2-crest, ar2-stats …
- `po-` (1,635): po-ico, po-name, po-inner, po-back, po-front …
- `nest-` (1,634): nest-view-btn, nest-empty, nest-empty-actions, nest-actions, nest-keeper …
- `qs-` (1,514): qs-section, qs-reset, qs-tier, qs-tier-head, qs-quest …
- `pl2-` (1,436): pl2-coop-panel, pl2-sk, pl2-stack-n, pl2-rw-n
- `dungeon-` (1,384): dungeon-panel, dungeon-node-row, dungeon-node, dungeon-node-connector, dungeon-status-line …
- `ll-` (1,237): ll-box, ll-row, ll-card, ll-cost, ll-say …
- `arena-` (1,214): arena-mode-grid, arena-group, arena-group-h, arena-today, arena-today-k …
- `fcp-` (1,179): fcp-head, fcp-row, fcp-chip, fcp-deck, fcp-cr
- `fc-` (1,130): fc-trig, fc-ico, fc-name, fc-tile, fc-body …
Proof: `tools/shot.py` at 390 px and desktop on each touched screen, plus the full suite.

**Repo files** (risk L):
- Five junk files tracked at the root, shell-redirect accidents: `buff`, `buff,T:onExile`, `damage,T:onAllyDie`, `gain,onSpawn`, `spawnCard,T:onSpawn`.
- `tools/`: 853 of 1,469 scripts are named by no workflow, skill, guide, test, CI file or another live tool (about 8 MB, mostly dated one-offs). Some are cited by dated docs or `decisions.json`; archive or delete by folder.
- `docs/screens/` is 71 MB (951 files) and `docs/balance/` 128 MB: drop screens of retired packages; check which tests read `docs/balance` records before touching any.
- Seven tests are not in `tests/run-all.sh`: `arena10ui-2026-12-01`, `av1cine-perf-2026-12-17`, `baldec1-2026-12-15`, `codex3-2026-12-01`, `en2-cpu-side-sim-2026-10-23`, `en2-gannet-sim-2026-10-23`, `maps2-2026-12-12`. Add or delete each (check for a deliberate exclusion first).

## Order
P1 first (frees the ceiling at once), then P2, P3, P4. One at a time, after the current UI wave merges.
