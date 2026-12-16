# BUGSWEEP1 log (2026-12-16)

Brief: /home/claude/briefs/bugsweep1.md. Worktree /home/claude/wt-bug, branch bugsweep1 (from batch-1023e, 9e0166b74).
Read this first if resumed after a restart.

## Steps
- [x] 1 inventory (docs/design/bugsweep1-inventory-2026-12-16.md)
- [x] 2 fuzzer (tools/bugsweep/fuzz.js) + GitHub workflow
- [x] 3 pairwise interactions
- [x] 4 fixes + tests (tests/bugsweep1-2026-12-16.js)
- [x] road on GitHub, card matrix, e5det, engine tests, smoke, CHANGELOG

## Journal
- 12-16: started, fresh worktree, clean.
- step 1: tools/bugsweep/inventory.py writes the inventory (27 s). Only card key the engine never names: `dictator` (an app deck rule, fine).
- step 2: tools/bugsweep/fuzz.js (run / sum / replay / shrink), 82 ms a game locally. Runs on GitHub through gauntlet.yml (tool=tools/bugsweep/fuzz.js).
- BUG-1 found: roundStart has no closing death sweep; a heal that hurts an Undead unit (bramble mend castleRegen, Spring Rain, ENG26) leaves it at 0 Health on the board through both turns. Case: /tmp/case-dob.json (mm 6-MM-44).
- my own false alarms fixed in the fuzzer: turnNo moves in roundStart (round 1 has none); Bleed loses one stack a round (not all).
- BUG-1 fixed: roundStart wrapper sweeps the dead once at its end. Test tests/bugsweep1-2026-12-16.js (red 3 checks before, green after).
- fuzzer false alarms fixed: an On Perish damage action is a 'hit' from the dead unit (legal); a re-applied status is not stuck (units aimed at in the round are skipped).
- GitHub run 49685882672 (seed bs1-a, 20,000 games, the first fuzzer: discount dead-acts after onDeath and bleed stuck).
- run bs1-a (20,000 games): 652 failing; all are BUG-1 (every dead-on-board after roundStart is an Undead unit), the two fuzzer false alarms, or single status-stuck hits (re-applied statuses; refined check).
- BUG-2 found + fixed: 8 engine event types (bleedFade, moon, castleRegen, rally, dampened, kingSlayer, tempSoak, triggerCapped) had no logText branch: the battle log printed the raw type. Lines added (reusing existing wording where there was one); test BUG-2 (static: every engine event type has a branch).
- pairs run 49686520230 (143,376 boards): 41 failing, all accepted mechanics (Nova's On Perish blast; a Counterattack's answer). No engine fault.
- run bs1-b (40,000 games, after BUG-1/2): 285 failing, all Nova (fuzzer refined) + one uncaught Boomerang coming home after its thrower died (written rule). No status-stuck, no dead-on-board, no nondet, no log gap.
- fuzzer now: 3 boards (open / gravity / gladiator), no-def, held-by-dead (Lasso, Parasite), frac (whole numbers, FX2).
- BUG-3 found (fuzzer in gladiator, after my own leader-band slip was fixed) + fixed: canLeadDef let Dragonscale Mail / Terraumbra (equipment) and Dragon Scale (materia) lead on rarity; the picker (getDraftableIds keeps equipment) offered them and the engine fielded the Mail as a 0/11 unit. arena_app.js canLeadDef refuses equipment / materia / spell. Test BUG-3 (evaluates the real canLeadDef). No map node or ghost names one.
- fuzzer: slot-clash check (one unit a slot, Huge tails count); leader bands read from arena_app.js (lib_bramble does not export RARITY_TIER_BANDS: every card had been a leader candidate).
- road before: run 49687951248 (batch-1023e, 400 games, tag bs1-before).
- BUG-3 also: pickGladiatorLeader (Gladiator, not live) pinned the deck's strongest card even if equipment (Dragonscale Mail 0/11) or a spell; now creatures only. Fuzzer gladiator fallback picks a creature. TIMED + pairs statuses widened (Bound, Tangled, Webbed, Pinned, Wound, arrival shields; Petrified, Silenced ...).
- run bs1-c (60,000 games): 243 gladiator non-creature leaders (BUG-3 / my band slip, both fixed since) + 1 new: BUG-4.
- pairs2 (143,376 boards, no-def / slot-clash / frac): 0 failing.
- BUG-4 found + fixed: Endurance, Thanatosis and Undead's return set Health to 1 whatever the max; Irradiation had drained Bar-headed Goose Leader's max to 0, Endurance left it 1 / 0. Each save now lifts max Health to at least 1 (who lives is unchanged). Test BUG-4 (3 checks, red before).
- tests so far (after BUG-3): smoke 7/7; bugsweep1|card-matrix|e5det|keywords|trigger-layers|hn|eng26|eng33: 26/26 (card matrix: no golden change).
- run bs1-d (60,000 games, every check, every game replayed): 0 failing. pairs3 (319 items, 152,801 boards): 0 failing. run bs1-e (40,000 games, coverage): 0 failing.
- road (road-measure.yml, 400 games, seed 9100): before batch-1023e run 49687951248, after bugsweep1 run 49692259227: all 164 fights the same win rate. Main 142: 114 in band / 128 within 10 / 0 beyond 20; Side 15: 11 / 13 / 1. The CPU did not change.
- inventory regenerated with the fuzz column (bs1-e). Never reached by the fuzzer: 16 triggers, 31 actions, 39 event types (mostly paths outside a conquest fight: Wildpath perks, raids; or on no card); 10 keys read 0 only because the fuzzer records the flat keys after the skill-params expansion (speed -> swift). The pairwise sweep plays every key and trigger a card carries.
- local tests after the last engine change: card-matrix, e5det, bugsweep1 3/3; scenarios|two-player|async-raid|raid|keywords|trigger-layers|eng33|eng9-|sknew1|hn|eng26|irrad 46 passed, 1 cached.
- GitHub unit run 49692262963 (bugsweep1) vs 49683673184 (the branch point): 70 vs 69 failing; only mine: fix6 (canLeadDef note broke its 200-char source check: note moved above the function, 74/74) and perf1205c (61 paints / limit 60; passes alone locally); only base: mobile-nav.
- CHANGELOG written. Done.
- review (coordinator): 3 TX keys x 12 packs for the mend / rally / dampener lines (Rally without its timing); roundStart sweeps only when a unit is dead (rowsUnitsOf); one-line notes; canLeadDef's rule rewritten (creatures, the codebase idiom, no list); a saved equipment leader loads as the default (deckLeaderIdOf); an async ghost deals its leader only through canLeadDef; the fuzzer takes the real canLeadDef; BUG-4 test requires the unit back; CHANGELOG names and numbers.
- after review: smoke 7/7; bugsweep1 27/27, fix6, i18n-cards, i18n-templates, game-texts passed (i18n-ui in smoke); card-matrix run directly 0 failures 0 golden diffs (the runner's 600 s limit stopped it once under load 8 on 2 cores); e5det run directly 112/112 with the browser part. GitHub unit tier dispatched on the reviewed build.
