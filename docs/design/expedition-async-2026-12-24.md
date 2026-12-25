# The Expedition as an async battle mode (plan, 2026-12-24)

Package EXPASYNC1, plan only: no code, data or SQL changed.

> **2026-12-24, owner rules 12-24 16:08 and 16:17:** section 6 replaces the Heart of 50, the stakes, the 20 rounds, the champions and the doors below (sections 1a-1e, 4). Sections 2 (combos) and 3 (opponents) still hold, with section 6's changes.

**Owner, 12-24 02:25, item 7 (verbatim):** "My mistake on the extra mode (expedition): It's not roguelite. It's async battle. But it plays like a roguelite I guess, it's not just super auto pets/auto-chess upgrades but it's combining and doing super combos like slay the spire. Btw use the "codex" context we pasted previously to understand what im expecting between 'rounds'. If you 'win', beat 20 rounds, you can go endless mode."

**Inputs:**
- "Codex" context: his "Roguelite — Basic System v0.2" (`owner-picks-2026-12-23.md` line 73).
- Built today: `rogue2-system-2026-12-23.md`, `rogue2-spec-2026-12-16.md`, `bramblewood-rogue.js`, the `ROGUE2_FIGHT` and `ROGUE2_UI` blocks in `arena_app.js`.
- Rules in force: ECON2B-1 and `smart-objectives.md` section E.

The decisions below are Claude's, under the owner's 12-16 08:20 split ("modes, economy, UI are Claude's"). EXPASYNC2 records them in `decisions.json` as DONE (EXA-1 to EXA-9), and each can be reversed. Section 5 holds the owner's calls.

## 1. The loop

### 1a. A run
| Step | What happens | Built from |
|---|---|---|
| Start | Pick a starter: 3, plus 3 to unlock. 16 cards at Level 1, a floor of 16, a Heart of 50 | `STARTERS`, `newRun` |
| Round r = 1..20 | **Forecast**, then **Fight**, then **Payout**, then **Stop** (1b-1d) | |
| Acts | 4 acts of 5 rounds (act = ceil(r / 5)). The act sets the card lists, the artefact odds row and the CPU level | `ACT_MAPS`, `TIER_ODDS` rows 1-4 |
| Champion rounds | Rounds 5, 10, 15 and 20: the opponent is the pool's best record at that round | replaces elites and bosses |
| Win | **The Heart is above 0 after round 20** (EXA-1; owner question Q1). The record ("20 rounds, 15-5") is kept | |
| Loss | The Heart reaches 0 | |
| Then | **Endless** or **Rest here** (1e) | |

### 1b. A round, in order
| # | Step | Rule (first numbers; EXPASYNC4's sim sets them) |
|---|---|---|
| 1 | **Forecast** (`feelings.md` F1: show the stakes) | The opponent's name, record (W-L), starter, artefacts and Temple fields, and **the stake**. Old Map also shows their deck |
| 2 | **Fight** | You play your army. Their snapshot is played by the CPU at the act's road level (Maps 6 / 13 / 20 / 20). Both brambles start fresh at FIGHT_HP(r) = 14 + r (capped at 40), then each side's own Shield, Armour and the other side's "foe bramble weaker". The field is the act's road field plus both sides' Temple fields; a Day field against a Night field cancels out (EXA-3). Fast speed by default; Auto-play is allowed (`autoplayAllowed` gains `rogue`) |
| 3 | **Payout** | A loss costs the Heart the stake; a draw costs half; a win costs nothing. Shells are paid the same on a win or a loss (12 + r), plus the "after each win" artefacts. Card pick 1 of 3 (or Skip +10) after **every** fight; a win draws from the next band up (EXA-4: matched pools pull everyone towards 50%, so a loss must not start a spiral) |
| 4 | **Stop** | See 1c |

**Stake by round** (the Heart is 50): rounds 1-5: 5 · 6-10: 8 · 11-15: 11 · 16-20: 14 · Endless: 14 + 2 per 5 rounds.

**Why the Heart, not the fight's Health, carries over (EXA-2):**
- A snapshot can't come in hurt, so both brambles must start fresh for the fight to be fair.
- The Heart keeps every bramble effect that exists today working, unchanged: max Health, heals, Rest, Cook, Plating, Essence, Blood Price, Drain, Reagent and Grace all already act on `run.hp` / `run.maxHp`.
- Shield, Armour and "hits deal 1 less" go on acting on the fight's bramble (`fightMods`).

### 1c. Between rounds (the v0.2 activities)
| After round | Stop | Options per visit (as built) |
|---|---|---|
| 1-4, 6-9, 11-14, 16-19 | **Pick 1 of 2 doors**, drawn by weight: Shop 3, Forge 2, Laboratory 2, Altar 2, Temple 1. The two doors are never the same activity, and the Temple comes at most once an act | Shop: 3 cards always, 3 more (40%), Destroy (Trim), Lean Army (35%), an artefact, a boon. Forge 3 of 12. Laboratory 2 of 11 (+ Graft, section 2). Altar 2 of 12, one from each of 2 ways. Temple 3 fields from different groups |
| 5, 10, 15 | **Champion's prize**, then the **Campfire**. The army gains +1 level (whether the champion fight was won or lost) | Prize: artefact 1 of 3 (a win draws from the next act's row, a loss from this act's) plus a boon. Campfire: Rest always (30%) + 2 of Train / Cook / Kindle |
| 20 | The win screen. Before Endless: a Campfire | |
| Any stop | **Merge** (section 2, A) is always on the stop screen | |

That makes 16 door stops, 3 Campfires and 4 champion prizes a run. "Activities show N more" artefacts still add options inside a visit.

### 1d. Time (E2 changes)
| Part | Estimate |
|---|---|
| A fight | about 6 rounds × 18 s at Fast (`tools/rogue/sim.js` SEC); short early (13 Health), longer late (34 Health) |
| A pick + a stop | about 35 s |
| A round | about 2.3 min. An act (5 rounds) is about 12 min, a phone sitting |
| A run | about 45-50 min, saved after every step (the old 20-24 min target was for 7 fights) |

### 1e. Endless
| | Rule |
|---|---|
| Opens | After a won run (round 20 survived): "Keep walking" or "Rest here" |
| What scales | The stake (+2 every 5 rounds); FIGHT_HP is capped at 40. Bot ghosts get FOE 1 + 0.03 × (r − 20), so every walk ends. Opponents are endless snapshots at that round. Champions come every 5th round, with act 4 artefact odds. Card picks are Rare+ from round 25, still from the Maps 1-20 lists (Maps 21-40 are not tuned, D1b) |
| Stops | As in 1c; a Campfire every 5 rounds |
| Hard stop | Round 100 (the autobattler's `HARD_STOP`; `ghost_decks.stage` ≤ 200) |
| What is recorded | The best round, wins, the final army (a share code) and the date. Ledger cosmetics at rounds 30 / 50 / 75 / 100. A weekly board for signed-in players comes in EXPASYNC8 (its SQL waits for "apply it"). Nothing else crosses into the main game (ECON2B-1, E4) |

**Daily run (EXA-5):** the same seed, starter, doors and **bot** opponents for everyone, so the daily scores compare fairly. Normal runs meet real snapshots. A share seed is played against bots and is unscored.

## 2. Combining and super combos

**What exists:**
- **Copies:** Prime, the boss shape (2 copies become 1, +1 level), and Splice (2 copies become 1 at +2/+2).
- **Fusion:** Devour (half of one card's stats feed another).
- **Skills:** Mutate, Enhance, Tech, Vigil and Awakening.
- **Artefacts:** army filters (`skill:<key>`, Flyers, ground units, free cards, costly cards).
- **In-fight stacking:** Evolute (Evomax).
- **Measured pairs** (`docs/skill-combos-2026-10-19.md`): freeze + rage +28.9, evasive + freeze +11.9, freeze + quick +10.2, arrow + supreme +7.0, flying + venomous +5.8, onDeathSpawn + revive +5.5, poison + proliferate +4.9, arrow + flying +4.0. Anti-pairs to avoid: guardian + thorns, guardian + rage.

**Three mechanics, no new engine rule:**

| | Mechanic | Player sees | Built on | New code |
|---|---|---|---|---|
| A | **Merge** (the auto-chess floor the owner wants to go beyond) | On any stop: drop a copy onto its twin. It leaves, and the card gains +1 level, which every copy shares. Higher levels open its own `levelSkills` | Prime (`applyShape`), `run.levels`, `effectsAtLevel` | Prime becomes an action at every stop, above the floor, up to Level 10. Model only |
| B | **Graft** (fusing, the Slay the Spire "make the combo" step) | Laboratory, or the Altar's Consume way: card A takes card B's best skill family, and B leaves. Both must share a type (as Evolute does). One Graft per card. A Graft that completes a measured pair gets a **Combo** stamp | `patches[id].add` + `mergeEffects` (as Mutate), `TAXONOMY.typeSet` (`evoShares` reads it) | One `OPT` entry, and a short table of the measured pairs (≥ +4, high confidence). Model only |
| C | **Bonds + catalyst artefacts** (the scaling engine) | The army's counts light up thresholds, auto-chess style: Venom 3 (Poison cards +1 Poison), Venom 6 (+ Proliferate); Sky 3 (Flyers +1 Attack), Sky 6 (Flyers with Arrow gain Supreme); Swarm 4 / 8 (free cards +1 Health / +1 Attack); a tribe 3 (+1/+1). **Catalyst artefacts** are weak alone and strong with a build: Plague Bell (Poison cards gain Proliferate), Hunter's Quiver (Arrow cards gain Flying), Gilded Wing (Flyers gain Venomous), Frost Ember (Freeze cards gain Rage, T5 only: +28.9) | The artefacts' `army:{f, add}` language (`cardMods`, baked into `expeditionArmyDeck`) | A `min` count on the `army` filter (model). The catalysts are 4 artefact rows |

**Engine rules needed: none.**
- Every skill above is in the engine already, and the CPU plays patched copies already (ROGUE7).
- The clash of Temple fields (EXA-3) is a model rule in `fieldRules`.
- Evolute starters (Hatchlings and Evolutes) are a later unlock: Evomax comes in at Map 20.

## 3. Opponents

### 3a. Where opponents come from
| Source | When | How |
|---|---|---|
| **Player snapshots** | Online, with any session (anonymous ones too) | Your run state is uploaded as each fight starts, at stage = r: army, levels, patches, artefacts, fields, bramble stats, floor, starter, W-L, seed, the choice log, and `rv` (the model's rules version). Other clients rebuild the deck with `expeditionArmyDeck` |
| **Bot ghosts** (fallback) | Offline, guests without a session, fewer than 12 valid snapshots, the daily, share seeds | A seeded bot walks the run model to round r at record w: seed hash(week, r, w, i), with sim.js's choice policy. The result is a snapshot of the same shape, so there is one code path. Names come from `GHOST_NAMES`, labelled honestly as "a Wanderer" (EXA-6) |

### 3b. Matchmaking
1. **Pool:** mode `expedition`, stage = r, the last 14 days, the same `rv`, not you, not faced this run, newest row per owner (`buildStagePool`).
2. **Rank:** records within 0 wins of yours first, then within 1, then within 2. A seeded pick from the closest group (`pickOpponent`, seed hash(run.seed, r)).
3. **Fill:** fewer than 12 within 2 wins: the pool is topped up with bot ghosts at (r, your wins).
4. **Champion rounds:** the highest record in the pool (ties: the newest). A bot champion gets FOE 1.1.
5. **Saved:** the picked snapshot is stored in `run.pending`, so a reload never picks again and the fight replays offline.

### 3c. Anti-cheat
**What exists:**
- `fight_sessions` + `start_fight` (single-use server seeds) are live.
- **No server replay yet, for raids or anything else:** the `verify-fight` Edge Function is proposed, not deployed (`REPLAY_READY = false`). The match loop still lives in `arena_app.js`; `bramblewood-match.js` (step S5) is not built.

| Layer | Check | Package |
|---|---|---|
| Design | Shells and card picks are the same on a win or a loss, so a faked win buys almost no power (only the champion artefact tier, the "after a win" artefacts and the record) | EXPASYNC2 |
| Every client, on read | Size ≤ 12 KB, `rv` matches, every id exists. **Replay the log** through the model from (seed, starter): every choice must be one the model offered (offers are seeded), and the end state must equal the snapshot. A forged row fails and is dropped. Card stats always come from the reader's own data | EXPASYNC3 |
| Server, now | One row per owner per round (the unique key), payload < 20,000 bytes (existing check), writes only as yourself (RLS) | live |
| Server, later | An Edge Function runs the same log replay on insert, needed for the board (Deno imports the DOM-free model). Fight replay waits for S5 | EXPASYNC9 (blocked) |

**2026-12-24 (EXPASYNC3 review): what the replay check cannot catch.**
- Fight results and fight facts are self-reported, and boss goals and missions now pay artefact picks. A log rewritten consistently from the start (a seed of the writer's choosing, chosen results and facts, a narrower `unlocked` list) replays cleanly, so `checkSnap` accepts it.
- So EXPASYNC4 / EXPASYNC9 must bind the run's seed server-side (issued like `start_fight`'s single-use seeds) and check the `unlocked` list against the player's record; fight facts stay claims until the fight replay (S5).
- A change to card data or map pools changes the offers, so honest old snapshots stop replaying. Pin each snapshot to a data version (`cardDataHash`, bramblewood-integrity.js) beside `RV`, or re-check old rows leniently. No code for either yet.

### 3d. Schema (proposal only; waits for the owner's "apply it")
Phase 1 reuses the live `ghost_decks` table (least code: `liveRefreshGhosts` / `livePushGhost` already read and write it). Read-only SQL confirms the constraint's name first.
```sql
-- supabase/proposed/expasync-<date>.sql (EXPASYNC7): allow the Expedition's snapshots in ghost_decks
alter table public.ghost_decks drop constraint if exists ghost_decks_mode_check;
alter table public.ghost_decks add constraint ghost_decks_mode_check check (mode in ('pvp','autobattle','async','expedition'));
```
- **Until it is applied:** the insert is refused, the client treats that as "unavailable" (as `liveTableMissing` does), and the mode runs on bot ghosts. The code can ship first.
- **Calls:** 1 fetch a round (cached 3 min, up to 200 rows) + 1 upsert a fight, about 45 a run (B7: ≤ 60 per player-hour).
- **Phase 3 (EXPASYNC8, proposal):** an `expedition_board` table (owner, week, best_round, wins, seed, log, status `claimed` or `checked`). Its rows are shown only after EXPASYNC9's check.

## 4. What changes from today's build

| Part (today) | Call | Becomes |
|---|---|---|
| 3 acts × 4 rows × 3 lanes map (`makeMap`, `expMapHTML`) | **Change** | A 20-round track: 4 acts of 5 rounds, champions at 5 / 10 / 15 / 20, 2 doors after each fight. A run saved on the old map finishes on it (as ROGUE7 kept v1) |
| Fights against road nodes at an FOE share | **Change** | Against snapshots. The road gives only the field and the CPU level per act. FOE stays for bot ghosts |
| Elites, bosses | **Drop / change** | Champions. The boss's +1 army level comes at each act's end |
| Events (toll, rival, spring) | **Drop** | Rival is every fight now. They are not in his v0.2 list |
| Run Health carried through fights | **Change** | The Heart, lost by the stake. Fights start fresh (EXA-2) |
| The Peddler | **Change (name)** | **Shop** (his word); Old Cinder keeps the stall; services unchanged |
| Campfire | **Keep** | Fixed after rounds 5 / 10 / 15 / 20 |
| Laboratory, Forge, Altar, Temple | **Keep** | As doors. The Laboratory and the Altar gain Graft |
| Card pick after a won fight | **Change** | After every fight; a win draws a band higher |
| Shells by kind of stop | **Change** | 12 + r a round, win or lose |
| 111 artefacts, Tech, boons | **Keep** | + 4 catalyst artefacts. Bramble effects act on the Heart (health) or the fight bramble (Shield, Armour); text only |
| Prime (boss deck shape) | **Change** | Merge, at every stop |
| Score (1,000 an act, 100 a stop) | **Change** | Rounds survived, wins, the Heart left; Endless: best round |
| Daily, share seed, Ledger, weekly card pick (ECON2B-1), guest save + merge, resume | **Keep** | The daily and share seeds play bots. A "clear" = 20 rounds survived |
| Tutorial (7 lines, ≤ 60 s) | **Change** | Lines 3-5 retold: the round track, the Heart and the stake, and opponents being other players' walks |
| Home note ("Act 2, stop 3 · ❤ 27/40") | **Change** | "Round 7 · ❤ 31/50 · 5-1" |
| `tools/rogue/sim.js` | **Change** | An async mode: a pool of bots that meet one another round by round |

### Build order (one agent each)
| Package | What | Files | Test | SMART |
|---|---|---|---|---|
| EXPASYNC2 | Model: rounds, acts of 5, doors, stake, Heart, champions, payouts, the choice log, Merge (Prime at every stop); an old run keeps its map; decisions EXA-1 to EXA-9; E2 and E3 rows retargeted, rows E6 and E7 added | `bramblewood-rogue.js`, `docs/smart-objectives.md`, `decisions.json` | `tests/expasync2-<date>.js`: same seed, same doors; no re-roll; a 20-round walk; the log replay rebuilds the run; a v2 save loads | E2, E3, A6 |
| EXPASYNC3 | Snapshot format, validator (log replay), bot ghosts per (r, w, week), pool and pick on `buildStagePool` | `bramblewood-rogue.js` | `tests/expasync3-<date>.js`: a deterministic bot; forged army, wrong `rv` and oversized rows refused; the pool tops up to 12 | E7 (new), A6 |
| EXPASYNC4 | The fight against a snapshot: ghost deck, fresh brambles, mirrored fields and `fightMods`, CPU level per act, payouts. sim.js async mode tunes HP, stake, FIGHT_HP and bot FOE | `arena_app.js` (`ROGUE2_FIGHT`), `tools/rogue/sim.js` | `tests/expasync4-<date>.js`: settles win / loss / draw; the stake shown = the stake taken; the ghost's field acts on its side; clashing phases cancel; 0 currency leaks | E3, E2, E4 |
| EXPASYNC5 | Screens: round track, forecast, doors, Merge, champion prize, end and Endless prompt, Home note, tutorial lines; texts, then 12 packs | `arena_app.js` (`ROGUE2_UI`), `bramblewood-texts.js`, `lang/*.json` | `tests/expasync5-<date>.js`; rogue5 guest e2e updated; shots at 390 / 1366; `tools/ui/detect.py` | E1, C4, G1, G6, A1 |
| EXPASYNC6 | Graft, Bonds (`min`), 4 catalyst artefacts, the Combo stamp | `bramblewood-rogue.js`, `arena_app.js` (offer lines), texts | `tests/expasync6-<date>.js`: each changes a fight against a dummy; Graft needs a shared type; thresholds hold; a catalyst does nothing without its build | E3, A4 |
| EXPASYNC7 | Live snapshots: push at fight start, fetch per round, `rv` and record filter, fallback on refusal; the SQL in `supabase/proposed/` | `arena_app.js` (LiveData), `supabase/proposed/expasync-<date>.sql` | `tests/expasync7-<date>.js` (a fake client): push and fetch, refusal → bots, own rows left out | E6 (new), B7 |
| EXPASYNC8 | Endless: rounds 21-100, scaling, best round, Ledger cosmetics, board SQL (proposal) | `bramblewood-rogue.js`, `arena_app.js`, `supabase/proposed/` | `tests/expasync8-<date>.js`: stake and FOE growth; the hard stop; ECON leak 0 | E3, E4 |
| EXPASYNC9 (blocked) | Server log replay on insert; fight replay after S5 | Edge Function | replay parity with the client | H3 |

- **Order:** EXPASYNC2 and 3 change only the model, but share `bramblewood-rogue.js`, so they run one after the other. 4 to 8 touch `arena_app.js`, so they run one after the other as well.
- **Engine and CPU:** untouched by every package, so the road does not move.

**New SMART rows (added by EXPASYNC2):**

| Row | Target |
|---|---|
| E2 | A round median ≤ 2.5 min; a run ≤ 50 min, saved after every step |
| E3 | First runs (sim): 20-30% survive 20 rounds; the per-round win rate against the matched pool 45-60% |
| E6 | ≥ 70% of online fights meet real snapshots once a round has 12 active snapshots |
| E7 | 0 forged snapshots accepted in the validator tests |

## 5. Owner questions (his calls only)
| # | Question (default if no answer) |
|---|---|
| Q1 | "Beat 20 rounds": I read it as "play all 20 rounds with Health left; losses allowed". The other reading is "win 20 fights". Which? (Default: the first.) |
| Q2 | Names: the run-long Health that losses cost (working name "Heart"), and the round 5 / 10 / 15 / 20 opponents (working name "Champion"). Keep or rename? |
| Q3 | The mode's name: "Expedition" inside the Ascend box, or call the mode itself Ascend? (Default: Expedition, unchanged.) |
| Q4 | The USD 9.99 unlock (MENUFRAME-1): what stays free? Default: 20-round runs free for everyone (E1). The paid unlock adds Endless and the three extra starters. |
| Q5 | Names and one-line wording for Merge, Graft, Bonds and the four catalyst artefacts (Plague Bell, Hunter's Quiver, Gilded Wing, Frost Ember). Keep the working names? |

## 6. Owner rules 12-24 16:08 and 16:17 (EXPASYNC2B, built; supersedes 1a-1e and the Heart / stake / 20-round parts of 4)

**Owner 12-24 16:08 (verbatim):** "Rules: 3 hearts, win at least 10 matches. Draws don't count. You heal 1 heart on the 3rd match win. between round 5 and 6, there's a cpu boss to fight, with more rewards if you accomplish certain goals inside - winning it is not easy, but very possible - but the main point is to accomplish this certain goals. There will be overarching goals throughout also, refreshing everytime you complete it. It refreshes one mission per 2 fights, and starts with 2 (1 primary, 1 secondary). If you already have 3, it will not top up to 4. Max 3. Prepare all the activities. I think they come randomly between rounds, every round. What do they start with? they select a starting leader "character", between 4 slots ... Then you can select some starting cards - but majority of the base (9 of 12 cards thick) is base. Everyday is different."

**Owner 12-24 16:17 (verbatim):** "Random seed per day, choices are fixed, options and cards you see are random. Ah yes, you should also see choice of 3 cards after every round - pick or pass. You start with all commons btw (except your leader which is a Natural Leader - Rare to Super Rare). Im wondering if rarity of your starting character should be based on your experience and medals rather than the card itself. Like a unique wandering traveller would mean you mastered this character. DO NOT show RPG related mechanics in the expedition card details such as card level etc. All cards are their lvl 10 forms btw."

### 6a. A run (v 4 in `bramblewood-rogue.js`; constants in `EX`)
| Step | Rule | Decision |
|---|---|---|
| Start | Pick 1 of the day's 4 leaders (Natural Leaders, Rare to Super Rare: Legate of Rivergate, Wandering Traveller, Gold-throat Elder, Yeti Chieftain, Wolfsbane Alpha, Wandering Mage). The leader brings its starter's 9 Commons (the fixed base). Then take 3 of 6 Commons. 12 cards, floor 12 | EXA-16 |
| Hearts | 3. A lost match costs 1, a draw nothing (and is no win), 0 ends the run | EXA-10 |
| Win | 10 match wins: Rest here (cleared) or Endless (same hearts; round 100 stops it). A fall after the 10th win keeps the clear | EXA-11 |
| Heal | 1 heart back on the 3rd match win, once, never above 3 (`EX.HEAL_EVERY = 3`: every 3rd win; measured 12-25, not adopted: EXA-47) | EXA-12, EXA-47 |
| Campfire | Rest: +10 Health for your bramble in the next fight (no heart), and 2 of Cook (+3 max Health), Kindle (a card leaves), Drill (a card +1/+1 for the next fight) and Tales (your secondary missions swapped for new ones). Since 12-25 (EXRULES1); before, always Cook and Kindle | EXA-18, EXA-CAMP |
| A round | The fight (both brambles at 14 + round, cap 40, plus each side's Health effects), Shells 12 + round won or lost, a card pick (1 of 3 or pass for 10 Shells; a win one band up), the missions, then one activity | EXA-4, EXA-15, EXA-18 |
| The boss | After round 5's pick: the day's road boss (Maps 8-13 since EXA-23, played at Level 10) with 3 of 7 goals. Each goal met: an artefact pick a band up, won or lost; a win: a boon. Goals only: a loss costs no heart, a win does not count toward the 10 (`EX.BOSS.COUNTS = true` makes it a match; decided 12-25, EXA-BOSS) | EXA-13, EXA-BOSS |
| Missions | 2 at the start (1 primary, 1 secondary); a met one leaves at once, pays (primary: an artefact pick; secondary: 30 Shells) and is replaced as the next fight starts; every 2 fights (the boss counts) a top-up fills a slot neither held nor owed, so at most 3; a new one is a primary when none is held | EXA-14 |
| Activities | One after every round: Shop 3, Forge 2, Laboratory 2, Altar 2, Campfire 2, Temple 1 by weight, the day's featured one double, the Temple at most once in 5 rounds (since 12-25 a bag of the six and the featured one, never twice in a row: EXA-40) | EXA-15, EXA-40 |
| Cards | Every card plays at its Level 10 form: no levels in a run; Train, Catalyst, Anneal, Tithe and the level-only artefacts are not offered; Merge gives +1/+1 (3 a card) | EXA-19 |
| The day | Fixes the structure for every run that day: the twist (one of 10: 6 fields, 4 rule tweaks), the 4 leaders, the activity after each round, the boss and its goals. The run's seed draws what each pick shows | EXA-17 |
| Leader rarity | Shown from your mastery (runs + 3 x medals; Common 0 ... Unique 40), kept in the save's meta per leader; the card plays the same | EXA-20 |
| Score | 1,000 a win, 300 a boss goal, 200 a mission, 100 a heart left | EXA-11 |

### 6b. Fight facts (what EXPASYNC4 passes)
`fightDone(ctx, run, res, hp, now, facts)`: `res` is `true`, `false` or `'draw'` (a draw must be passed as `'draw'`, not `false`); `facts = fightFacts(events, 'A', {alive, hqLost})` from the fight's engine events (`roundStart`, `death`, `play`) and the board at the end. Without facts only the result counts (no goal, no one-fight mission). Facts are logged with the result, so the replay meets the same goals.

### 6c. What the next packages need
| Package | Change from section 4's plan |
|---|---|
| EXPASYNC3 | Built 12-24 (EXA-21): `snapshotOf`, `checkSnap` (log replay, key order free), `botSnap` seeded by (day, round, wins, slot), `poolFor` / `pickFoe` / `setFoe` (ranked: tier band and record; casual: the stage, newest likeliest), `league()` for the async sim; `newRun` takes `{unlocked, ranked}`; `finishRun` returns the run record for the rank and progress modules |
| EXPASYNC4 | The fight: your 12 cards at Level 10, the leader beside them (summoned as a Leader), both brambles at `pending.hp` (+ `fightMods(run).hp` on your side), the boss from `pending.foe`; pass `'draw'` and `fightFacts`. Built headless 12-24 (EXPASYNC4-SIM, 6d: `tools/rogue/fight.js`); the page's copy comes with EXPASYNC5L |
| EXPASYNC5 | Screens: the leader pick (4 columns), the 3-of-6 pick, hearts, the missions panel, the boss with its goals, the activity of the round; no level or XP on Expedition cards; the leader's mastery rarity on its frame |
| EXPASYNC8 | Endless on hearts (no stakes) |

### 6d. EXPASYNC4-SIM: the whole loop on the real engine (2026-12-24)
**The fight** (`tools/rogue/fight.js`, EXA-22; the screens copy it into `ROGUE2_FIGHT`):
- Both armies as their Level 10 copies with every run add-on (`expeditionArmyDeck`), each side's ids its own. Each leader waits in reserve beside them and comes out when it can be paid for (`reserveLeaders`, `leaderPlan`).
- Both brambles: `pending.hp` + that side's `fightMods(...).hp`, less the other side's "foe bramble weaker". Each side brings its own Shield, Armour, Lumber, opening cards and perk artefacts; the other side's hand is smaller by its `foeHand`.
- The field: the round's road map (`EX.RD.ROAD` by act), plus both sides' Clear, Calm and Tide, and each side's field kinds on its own side. A Day field against a Night field: neither.
- The boss: its road node (gimmick, field, Shield, leaders), its deck at Level 10. The road-level deck was won 96% (Maps 5-8).
- The engine's CPU plays both sides, level 2 (the game's CPU); 3 (the sim AI) on your side measures a pilot edge. Battle mode `open`. The result is `true` / `false` / `'draw'`, with `fightFacts`.

**The league** (`tools/rogue/async.js`): 24 bot runs a day (botAnswer's picks), ranked pools of each other's snapshots (bots fill), the whole loop to 10 wins or 0 hearts. Shards by day. E2's clock: 18 s a fight round, 8 s a pick, 30 s for the start.

| World (days 600-604, 120 runs each) | Reach 10 | Under 5 | Mean wins | Match won | Boss won | Goal ≥ 1 | Missions | Min a round / run (won) |
|---|---|---|---|---|---|---|---|---|
| CPU mirror, 2:2 (72 runs) | 8% | 78% | 2.9 | 48% | 50% | 89% | 2.3 | 3.2 / 37 |
| **Pilot world, 3:2, before** (boss Maps 5-8) | 15% | 60% | 4.1 | 56% | 57% | 94% | 3.2 | 3.2 / 39 |
| **Pilot world, 3:2, after** (boss Maps 8-13) | 15% | 65% | 4.1 | 56% | 45% | 88% | 3.0 | 3.2 / 37 |
| After, days 600-609 (240 runs) | 12% | 67% | 3.8 | 55% | 52% | 83% | 3.3 | 3.1 / 37 |
| Snapshots at CPU level 1, 3:1 | 8% | 65% | 3.7 | 53% | 60% | 94% | 3.1 | 3.1 / 37 |
| An assumed 65% edge (2:2, a lost match won 33% of the time) | 29% | 33% | 6.1 | 68% | 49% | 93% | 4.3 | 3.3 / 38 |

- **The edge:** level 3 beats level 2 **54%** on the same decks, both seats (440 fights; AI2's bench: 54.1%). The rank design assumes 65% (RANK1-6). Side A, which plays first, wins 48% of mirror fights.
- **E3:** the clear share follows the edge, not the economy. Every run has the same offers, and matched pools pull each fight toward even. At the sim AI's edge, 12-15% reach 10. At 65-68%, 29% do. Snapshots played at CPU level 1 were no easier (53% won). A richer economy (4 card picks, Shells 16 + round, secondary missions 45) gave 12% and 65% under 5, against 15% and 65% (not adopted). So RANK1-6 a applies: the ramp takes its step down, and the real edge is read from live play (EXPASYNC7).
- **Bramble Health** (EXA-24, kept at 14 + round): at 10 / 12 / 18 fights lasted 7.9 / 8.2 / 9.1 rounds (8.6 at 14), but 12% / 10% / 13% of runs reached 10 (15% at 14).
- **The boss** (EXA-23): at Level 10, Maps 5-8 were won 64%, so the range is Maps 8-13 (51% in the boss bench, 45-52% in leagues). Per boss: Map 8 19%, 9 89%, 10 18%, 11 90%, 12 58%, 13 67%. Goals over Maps 8-13 (228 fights):

| keep3 | noLoss | firstBlood | slayer | wall | hold | swift |
|---|---|---|---|---|---|---|
| 99% | 23% | 6% | 26% | 31% | 69% | 23% |

  First Blood (a kill by round 2) is near impossible; a kill by round 4 would hold in 47%. Keep 3 always holds. The goal numbers are unchanged (they enter the replay).
- **The leaders decide most runs** (mean wins, pilot world, 240 runs):

| Gold-throat Elder | Yeti Chieftain | Wolfsbane Alpha | Legate of Rivergate | Wandering Mage | Wandering Traveller |
|---|---|---|---|---|---|
| 6.7 | 4.5 | 3.9 | 2.9 | 1.8 | 0.9 |

  The Riverbank base and the two Wandering leaders hold most of "under 5". Evening them out is card data (a follow-up), not EX.
  EXPLEAD1 (EXA-35, EXA-36) evened them with each leader's own 9 Commons and two Health offsets: 3.1-4.3 mean wins a leader (field 3.66), reach 10 3-8%, 120 runs each (`async.js --even`, days 600-609).
- **E2:** a fight lasts about 8.6 rounds. At 18 s a round, a round takes 3.1 min with its stops (target 2.5), a won run 37 min (target 40). At 14 s a fight round (the midpoint of qa2's measure) a round takes about 2.5 min. EXPASYNC5L's timed e2e settles it.
- **Bots at high records** have unearned wins: winners beat them 70-88% at rounds 10-12. The more real snapshots a round has, the harder a deep run gets.


### 6e. LABDOD1-SIM: the activities' AI and balance per option (2026-12-25)
Owner 12-25 03:12: "what is DoD for lab? ... Balance testing. AI". The Rules, AI and Balance cells of the six activities (`docs/overnight/plan-2026-12-25.md`); art and screens are LABDOD1-ART's.

**The bots' policy** (`tools/rogue/policy.js`, EXA-46): every answer a run may give now (a card or pass, an artefact, a boon, each option on each card it may take, Walk on, Rest, a Shop buy, a Merge) is tried on a copy, and the best state value wins. The value reads the run as a match will: the army's Level 10 copies with every add-on (the page's `expeditionArmyDeck`), the bramble's Health above or below 50 (never under 14 + round), the per-match effects, the run-long ones and Shells. Its weights won head-to-head leagues (`labdod.js ai --a / --b`): a thin army of the best cards (D 11) over counting every card (55% of 149 matches), Attack + 0.45 Health over a product body (55% of 229), Health at 0.35 over 1.0 (57% of 218).

| Days 700-704, casual, the same 120 seeds played by both | Mean wins | Reach 10 | Under 3 | Boss won | Army | Head to head |
|---|---|---|---|---|---|---|
| **Policy** | **3.85** | **21%** | 53% | 71% | 12.1 | **59%** of 352 |
| The model's bot (`R.botAnswer`: random options, best-ranked card, cheapest buys) | 2.13 | 1% | 66% | 54% | 17.0 | 41% |

**The measure** (`tools/rogue/labdod.js probe`): a policy league is played twice on the same seeds; the second time, at each round's activity, that state is copied, an activity is opened there, and each option it offers (on the policy's card) and Walk on (the Campfire: Rest) is fought against the next round's snapshots of the same league (10 foes, same seeds). An option's worth is its share won less Walk on's, in points of a match; "best" is how often it was the best of its visit. Shells and picks are not in a match (Distil's 40, Strip's 25, Vow).

| Activity (visits) | Worth, points of a match (se) | Always / never right | Change |
|---|---|---|---|
| Laboratory (579) | Stabilise +5.5 (1.0), Splice +4.8 (2.4), Stimulant +4.5 (1.0), Clone +4.4 (1.5), Distil +1.8, Mutate +1.1, Transmute 0.0, Culture -0.4, Reagent -1.4 (0.9; Tier 1 -3.2) | none above 48% best; Reagent at 8 below Walk on (437 visits: -1.8, Tier 1 -4.0) | **Reagent 8 -> 4 Health** (EXA-42): 0.0 (31 visits) |
| Forge (221 + 138 after) | Whetstone +12.6 (best 57%, taken 98%), Sharpen +6.9, Hone +6.1, Tech +5.1, Temper +4.1 (Mend 0.0), Plating +3.4, Reinforce +3.3, Enhance +0.1 (best 19%), Fletch -2.5 | Whetstone always; Enhance, Fletch, Mend never | **v 4: Whetstone once a run, Temper never Mend, no Fletch; every run: Enhance x2 (Shield 3, Armour 1)** (EXA-43). After: Enhance +7.3, Whetstone +10.0 (best 43%) |
| Altar (348) | Devour +16.5 (best 65%), Grace +6.7, Offering +5.0, Drain +4.1, Anoint +2.6, Blessing +2.0, Essence +1.5, Vigil +0.5, Meltdown +0.5, Vow 0.0, Blood Price -0.9 | Devour near always | **Devour's half rounds down** in v 4 (EXA-44): +16.2 -> +14.0, best 62% -> 53% on the same 45 visits |
| Campfire (348) | Cook against Rest (+10 one match): -2.2 at Cook 5 (67), -4.6 at Cook 3 (423); Kindle -7.0 | Rest never right from the 2nd match on | **Cook 5 -> 3** (EXA-44): a point of Health is worth about 0.6 points of a match (0.45 at Cook 5, 0.65 at Cook 3), so +3 for the 3-4 matches left is about Rest |
| Temple (165 + 102 after) | Cold Welcome +25.8 (best 86%), Raptor Roost +12.8, Nettles +12.1, Mending +9.7, War Chest +8.3, Hardy +8.2, Supply +7.7, Bulwarks +5.9, Vanguard +5.0, Ambush +3.4, Sunlit +2.4, Moonlit +0.3, Sea Spray / Clear Skies / Still Air 0.0, High Water -0.5, Moat -0.8 | Cold Welcome always; the terrain fields and the Moat never | **No Cold Welcome in v 4 Temples** (Frost Charm and Eclipse Stone keep it); **Moat 10 -> 20%**, every run (EXA-45). After: Moat +5.3, no field the best more than 56% |
| Shop (173) | a boon +2.4, an artefact +1.5, Trim -0.4, a card -0.5 | none | none |

**The activity bag** (SPREAD1-EX, EXA-40): the activity after each round is the first one left in a shuffled bag of the six and the day's featured one that is not the one just met; an empty bag refills. Same seeds (days 740-744, 120 policy runs a world): reach 10 21% / 20%, mean wins 3.78 / 3.91, boss won 72% / 71% (bag / weights); 4.4 / 3.6 activities a run, a repeat in 0% / 27% of runs. Cards a map a round (EXA-41) read 18% and 3.81 alone, 17% and 3.57 with the bag: left out (the switch was removed after the measure).

**Rules** (`tests/labdod1-2026-12-25.js`): every option and Shop buy does what its text says on the Level 10 copies, the bramble and the field; no level moves; Train, Catalyst, Anneal and Tithe never come. Found: **Devour halves the card's Level 1 stats**, not the Level 10 ones the player sees (EXRULES1: the Level 10 stats in the model, one line in the page's `expeditionCtx`, RV 4 and a retune; the test pins Level 1 today). **Compress** opens only after a Vow (a v 4 floor starts at 12). The terrain fields read 0 on the round maps (6, 13, 20), which have no mist or wind.

**Runs after these changes** (policy world, same seeds, days 740-749, 240 runs each): 10 wins 19% -> 13%, mean wins 3.66 -> 3.44, boss won 63% -> 65%. Most of the drop is Cold Welcome: with it back (days 740-744) 23% and 4.23; Whetstone twice changed nothing (13%, 3.44). Summaries of every run: `docs/balance/rogue/labdod1-results-2026-12-25.txt`.

**A lift measured, not adopted** (EXA-47): a heart back on every 3rd win gave 19% reach 10 and mean wins 3.60 (days 740-749), but it is a silent rule and touches the owner's open call EXA-CAMP.

**Still open (EXBAL2):** E3 in the policy world (13%, band 20-30%) at CPU 2:2; with sensible picks the boss is won 67-72% (E3: 35-55%; EXPASYNC4's 45-52% was with random picks); the game's bot ghosts still pick at random (`R.botAnswer`): moving them to the policy needs a DOM-free Level 10 reader and makes the bot fill harder.

### 6f. EXRULES1: the Campfire's choices, the open rules, Devour at Level 10 (2026-12-25)
**Campfire (EXA-CAMP a):** Rest (+10 Health for your bramble next match) and 2 of Cook (+3 max Health), Kindle (a card leaves), Drill (a card +1/+1 for the next match) and Tales (every secondary mission for a new one, the primary kept). Was always Cook and Kindle (Train is level-only); now 6 different pairs in 50 seeds. Next match against Rest (`labdod.js probe --acts camp`, 271 visits, points of a match): Drill -0.9 (best of its visit 44%), Cook -4.8, Tales -8.0, Kindle -10.8; Drill on two cards read +4.6 (325 visits) and pushed Rest out. Scout (DESIGN5) is left out: v 4 already shows the next foe's army and the boss's goals before each fight.

**Open rules (policy world, `async.js --policy`, days 840-851, the same 288 seeds each):**

| World | 10 wins | Mean wins | Under 5 | Boss won |
|---|---|---|---|---|
| As shipped (boss goals only, 3 hearts) | 17% | 3.66 | 73% | 58% |
| The boss counts as a match (EXA-BOSS a) | 14% | 3.55 | 68% | 58% |
| 2 hearts from the start (a heart's worth, EXA-ALTAR6) | 10% | 2.50 | 84% | 57% |

EXA-BOSS b (goals only) and EXA-ALTAR6 b (no heart for a Tier 3 artefact: a heart is worth about one win, an artefact a few points of a match). With `EX.BOSS.COUNTS` the bot fill had no record of r wins at round r (a ranked pool came up empty: "no foe waits"); `botSnap` now plans the boss's result first, so a stays a one-line switch.

**Devour** halves the given-up card as its tile shows it (its Level 10 form with its add-ons; the model reads `ctx.lv10`, which the page's `expeditionCtx` and `tools/rogue/sim.js` give). Forced Altar visits, days 810-811: Devour +22.8 (se 4.0, best of its visit 80%, 29 visits) against +14.0 at Level 1. The owner's "half" stays; its strength goes to EXBAL2. Rules version RV 4.
