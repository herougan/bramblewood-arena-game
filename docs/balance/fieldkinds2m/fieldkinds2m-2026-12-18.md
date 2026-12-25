# FIELDKINDS2-M: the field-kinds placement, measured: two variants for the owner (2026-12-18, proposal: nothing in the game changed)

The owner asked for two kinds (12-18): both-sides kinds ("beavers get 1 lumber on spawn") and one-sided kinds ("opposing field gets +1 def"). Their catalogue is `FIELD_KINDS` in `bramblewood-engine.js` (FIELDKINDS1). This package placed them on the road and measured them; the catalogue's rules are unchanged. There are two variants for the owner to choose from:

- **A, revised** (`placement.json`): it moves Maps 21-40 the most on the Map reference. It also turns most of Maps 21-40 into walls for the Fave set.
- **B, gentle** (`placement-b.json`): one-sided kinds only where the Fave set stays within 10 of its line. The Fave set ends where it started, and the trivial maps stay trivial.

**A departs from FIELDKINDS1 section 4.** Section 4 put home buffs (one-sided kinds) only on maps where the Fave set was at or above its line (25, 30, 32, 36), and gave 26 and 38, where the Fave set was far below, both-sides kinds only. A puts one-sided kinds on 23, 24, 26-28 and 30-40, 26 and 38 included. It was picked on the Map reference alone. B is close to section 4's rule, applied per fight.

- **Files:** `placement.json` (A) and `placement-b.json` (B). Each gives per map the list most of its fights carry, `byFight` for the rest, `from` (which measured option each fight took) and one reason a map. Both are made by `tools/fieldkinds2m/pick.js` (rules in its header; B adds `--gentle`). Inputs are the before, the FIELDKINDS1 proposal (`placement-v1.json`), the trial menus `trials/r1..r6.json` (Maps 21-40) and `trials/f1..f3.json` (28-4 and 30-4), within `palettes.json` (B: `palettes-b.json`, the same palettes with B's reasons). `placement-v2-measured.json` is A as its full run measured it, before the 28-4 / 30-4 fix.
- **Apply:** `python3 tools/fieldkinds2m/apply.py [--placement=<file>]` writes a placement into `canonical/map-fields.json` as each fight's `rules.fieldKinds`. No app change is needed: `fightRules` copies a listed fight's rules. `--check` compares, `--clear` takes it out. `tools/field3_apply.py` rewrites map-fields.json without it, so run apply.py after it.
- **Measures:** GitHub, 400 games a fight, Maps 0-40, seeds 7300 / 9100. Between runs only `canonical/map-fields.json` differs, and each fight is played alone on fixed seeds, so a fight's rows do not depend on the other fights.
  - Before `fk2m-before-*`: runs 50276925348 and 50276934264; Fave 50276930003 and 50276938130.
  - FIELDKINDS1 proposal `fk2m-v1-*`: 50277217484 and 50277225678; Fave 50277221469 and 50277229465.
  - Trials `fk2m-t-r1..r6` (seed 7300): 50281886149 .. 50282020430.
  - A `fk2m-v2-*`: 50285553349 and 50285562611; Fave 50285557878 and 50285567962.
  - One-fight trials `fk2m-f1..f3-*` (28-4 and 30-4): 50299559794 .. 50299664917.
  - B `fk2m-b-*`: 50299486117 and 50299494960; Fave 50299489886 and 50299499021.
- **A's tables** (`v2.md` / `v2.json`) use `fk2m-v2f-*`: A's rows with f1's rows for 28-4 and 30-4. B's tables are in `b.md` / `b.json` (`tools/fieldkinds2m/compare.js`).

## The two variants side by side (in band / within 10 / beyond 20, main road fights, mean of the seeds)

| | Before | FIELDKINDS1 proposal | **A revised** | **B gentle** |
|---|---|---|---|---|
| Map ref, Maps 0-20 (142) | 131 / 138 / 0 | 110 / 116 / 8 | 133 / 140 / 0 | 133 / 140 / 0 |
| Map ref, Maps 21-40 (139) | 66 / 70 / 47 | 56 / 62 / 47 | **112 / 118 / 10** | 83 / 89 / 36 |
| Maps 21-40 maps within 10 of their line | 8 of 20 | | 18 | 10 |
| Fave, Maps 0-20 | 55 / 66 / 28 | 54 / 62 / 33 | 58 / 65 / 32 | 58 / 65 / 32 |
| Fave, Maps 21-40 | 18 / 35 / 73 | 19 / 33 / 82 | 13 / 28 / **91** | 21 / 38 / 75 |
| Fave mean gap to its line, Maps 21-40 | -17.6 | | **-24.0** | -18.7 |

Map ref per seed, Maps 21-40: A 116 / 119 / 10 (seed 7300) and 110 / 113 / 11 (seed 9100); B 85 / 91 / 35 and 81 / 85 / 36. In both variants, no fight in Maps 0-40 leaves its band on either seed. Since the 28-4 / 30-4 fix, no fight crosses from above its band to below it. Side fights move under 3 points. Maps 0-20 are the same in A and B.

## FIELDKINDS2: A in the game, and the held-out seed C (2026-12-18)

The owner picked A (FIELDKINDS2-1). `tools/field3_apply.py` folds `placement.json` into `canonical/map-fields.json` (`tools/fieldkinds2m/apply.py --check` in `tests/fieldkinds2-2026-12-18.js`).

- **Kinds that fit no card, taken off (24 fights):** a both-sides kind with no matching card in the fight's CPU deck, the Map reference or the map's 8 Fave decks: beaverLumber on Map 0 (0-1..0-4), kelpCover on Map 6 (all 7), crabShell on 2-1, 2-2, 9-3, 9-7, 62-2, 62-4, frogChorus on 2-A-2, 2-A-4, 28-1, 28-2, 28-3, 28-6, 28-7 (each map's `fieldkinds2` note in `placement.json`). The same 40 games before and after on both lenses (seed 7300, win / loss / rounds identical on all 24): `nofit/`.
- **The engine trims** (FIELDKINDS1 review) play the placed kinds event for event as before (200 whole fights compared, each kind with and without its weather).
- **Seed C** (held out, K = 131071, 400 games a fight, Map reference, run 50323767653 on `fieldkinds2-try`, tag `fk2-c`): main road fights, in band / within 10 / beyond 20.

| | A, seed 7300 | A, seed 9100 | **A, seed C** |
|---|---|---|---|
| Maps 0-20 (142) | 134 / 139 / 0 | 131 / 140 / 0 | **129 / 135 / 0** |
| Maps 21-40 (139) | 116 / 119 / 10 | 110 / 113 / 11 | **105 / 110 / 10** |

  Seed C reads 2-5 fights lower on Maps 0-20 and 5-11 lower on Maps 21-40 than A's two seeds (about the push-to-push noise of 400 games, plus C not being a seed A was picked on). Worst on C: 30-7 +55, 36-3 +47, 39-7 +43.5, 32-6 +43 (the deck-work fights named below), 21-4 -30, 21-2 -27. Rows: `docs/balance/skirmish-pass-fk2-c.jsonl` and its summary.
- **What players see:** an Environment card per kind (Map 25: `docs/screens/fieldkinds2/fk2-m25-env-1366.webp`, `fk2-m25-env-390.webp`, dark: `fk2-m25-env-1366-dark.webp`, `fk2-m25-env-390-dark.webp`). (2026-12-25, TESTDEBT7: these four shots were removed to save repo space; `git log --all -- docs/screens/fieldkinds2` finds them.)

## The too-easy maps (Map ref gap = mean of win - target over the map's fights; Fave gap = mean of win - its line)

| Map | Map ref: before / A / B | Fights in band: before / A / B | Fave gap: before / A / B |
|---|---|---|---|
| 25 Storm Reef | +13.5 / **+1.5** / +8.2 | 3 / 6 / 4 of 7 | +0.3 / -10.2 / -2.6 |
| 30 The Tar Pits | +28.3 / +14.2 / +24.2 | 2 / 4 / 3 of 7 | -9.9 / -22.4 / -15.1 |
| 32 The Watchtowers | +25.6 / +10.6 / +25.6 | 2 / 5 / 2 of 7 | +5.4 / -16.0 / +5.4 |
| 36 The Broken Siege | +27.3 / **+9.7** / +23.6 | 2 / 5 / 3 of 7 | +1.2 / -14.9 / +0.8 |
| 26 Copper Quarry | +18.2 / +6.0 / +6.6 | 2 / 6 / 6 of 7 | -23.9 / -29.4 / -27.2 |
| 27 The Border Skirmish | +15.7 / +5.2 / +14.3 | 3 / 5 / 3 of 7 | -10.1 / -21.0 / -10.3 |
| 28 Painted Canyon | +15.4 / +4.1 / +13.2 | 2 / 5 / 3 of 7 | -29.0 / -32.1 / -29.0 |
| 35 The Cenote | +16.6 / +3.9 / +11.5 | 4 / 6 / 4 of 7 | -25.5 / -29.5 / -28.5 |
| 37 The Frozen Fjord | +14.1 / +5.2 / +11.4 | 4 / 5 / 5 of 7 | -23.0 / -28.7 / -24.2 |
| 38 The Frozen Crown | +22.2 / +1.8 / +12.8 | 0 / 4 / 1 of 6 | -23.5 / -26.7 / -23.8 |
| 39 Ashen Slopes | +28.1 / +8.2 / +13.3 | 0 / 5 / 3 of 7 | -24.3 / -29.5 / -27.4 |
| 40 The Sundered Peak | +26.9 / +0.2 / +15.3 | 2 / 9 / 4 of 10 | -17.1 / -27.4 / -19.5 |

In A, Maps 30 (+14.2) and 32 (+10.6) are still more than 10 over their line. No measured kind or pair moves their worst fights enough: the 30-7 boss (86 against a target of 28), 30-1 (93), 32-6 (81 against 42), and on Map 36, 36-2 (87) and 36-3 (100). Those fights need deck work. In B, Map 32 gets no field kind at all, because every one-sided option measured there left the Fave set 12-30 points under its line.

## The Fave set (EVAL2 line, band +/- 8; `fave-line-before-a.json`): A reads as walls for decks built for fun

- **The six worst Fave maps** (Fave mean win %, before / A / B):

  | Map | Before | A | B |
  |---|---|---|---|
  | 26 | 10.1 | 4.6 | 6.8 |
  | 28 | 5.1 | 1.9 | 5.1 |
  | 35 | 8.5 | 4.5 | 5.5 |
  | 37 | 11.0 | 5.3 | 9.8 |
  | 39 | 9.7 | 4.5 | 6.6 |
  | 40 | 15.9 | 5.6 | 13.4 |

  These read as walls for decks built for fun.
- **The four trivial maps (25 / 30 / 32 / 36):** before the change the Fave set was on its line there (+0.3 / -9.9 / +5.4 / +1.2). In A it ends -10 / -22 / -16 / -15; in B, -3 / -15 / +5 / +1.
- **Maps 0-20** (the same in A and B): Fave fights more than 20 from its line go from 28 to 32. Under the line: 9-3 31 -> 19, 9-6 9 -> 5, 20-2 32 -> 25, 20-6 12 -> 8. Above it: 1-2 60 -> 66. One fight leaves the list: 7-4 16 -> 20. All of these come from the both-sides kinds (caveArmor, desertHardy, nightFangs, meadowDash), which the Map reference barely feels.
- **Summary:** the Fave set was already under its line on most of Maps 21-40 (108 of 139 fights more than 8 under). A takes it to 124, with mean Fave wins of 2-6% on six maps; B leaves it at 110.

## The two overshoots, and the one-fight trials (28-4, 30-4; win %, seed 7300 / 9100)

| Fight (target, band; Fave line) | None (before) | A as first measured | f1 | f2 | f3 |
|---|---|---|---|---|---|
| 28-4 (61, 53-69; 35) | 97 / 96 | homeArmor + homeTithe 46 / 43 | **homeArmor + homeMend 64 / 60** | awayChill + homeMend 54 / 55 | homeTithe 81 / 74 |
| 30-4 (58, 50-66; 35) | 89 / 88 | homeRaptors 50 / 46 | **homeMend 60 / 60** | homeTithe 68 / 66 | awayChill 70 / 68 |

As first measured, A took both fights from far above their band to under it: 28-4 to 44 (too hard by 17), and 30-4 to 48 (46 on seed 9100). A now takes f1's option on both fights (pick.js, nearest to target on seed 7300), and f1 holds on seed 9100: 28-4 lands at 62, 30-4 at 60. The Fave set stays low on both fights (2 / 9, against a line of 35).

## What worked

- **One-sided kinds do the lifting on Maps 21-40.** homeTithe (CPU lumber every 3rd round), homeArmor, homeMend and awayChill (the player's units wait a round) close 10-55 points on a fight. Pairs are the strongest, and they hit the Fave set about as hard as the Map reference. The proposal's pairs crushed in-band elites (36-4 and 36-6 to 4%, 26-5 to 3%), so in A the pairs sit only on fights over 80-90%.
- **Both-sides kinds are mostly flavour on the Map reference.** beaverLumber, crabShell, kelpCover, frogChorus, meadowDash and nightFangs move most fights under 2 points. They are kept where they are harmless. Two exceptions are dropped: meadowDash on the 1-5 boss (39 -> 30) and frogChorus on 4-6 (56 -> 46).
- **Some both-sides kinds bite.** seabirdGust on Map 5, stormFlyers on Map 17, desertHardy on Map 19 and thickFur on Maps 22 / 37 favour the CPU's deck on net, cutting 10-30 points, so they are kept only on fights with room. On Maps 2 and 24, stormFlyers brings too-easy fights into band. tunnelers on 31-1 lifts the Fave set (42 -> 52) while it lowers the Map reference (90 -> 84).
- **Dropped:** tarStuck (30-5 got easier); rustRain and homeHardy (no measurable effect); homeGuardians + homeNightRaid as a pair (crushed 32-3).
