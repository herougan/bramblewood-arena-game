# FIELDKINDS2-M: the field-kinds placement, measured (2026-12-18, proposal: nothing in the game changed)

The owner's two kinds (12-18): both-sides kinds ("beavers get 1 lumber on spawn") and one-sided kinds ("opposing field gets +1 def"), catalogue `FIELD_KINDS` in `bramblewood-engine.js` (FIELDKINDS1). This package placed them on the road and measured them; the catalogue's rules are unchanged.

- **Placement:** `docs/balance/fieldkinds2m/placement.json`, per map the list most of its fights carry, `byFight` for the rest, `from` (which measured option each fight took) and one reason a map. Made by `tools/fieldkinds2m/pick.js` (rules in its header) from the before, the FIELDKINDS1 proposal (`placement-v1.json`) and six trial menus (`trials/r1..r6.json`, Maps 21-40), within `palettes.json`.
- **Apply:** `python3 tools/fieldkinds2m/apply.py` writes it into `canonical/map-fields.json` as each fight's `rules.fieldKinds` (no app change: `fightRules` copies a listed fight's rules); `--check` compares, `--clear` takes it out. `tools/field3_apply.py` rewrites map-fields.json without it, so run apply.py after it.
- **Measures (GitHub, 400 games a fight, Maps 0-40, seeds 7300 / 9100; only `canonical/map-fields.json` differs between them):** before `fk2m-before-*` (runs 50276925348, 50276934264, Fave 50276930003, 50276938130); proposal `fk2m-v1-*` (50277217484, 50277225678, Fave 50277221469, 50277229465); trials `fk2m-t-r1..r6` (50281886149 .. 50282020430, seed 7300); revised `fk2m-v2-*` (50285553349, 50285562611, Fave 50285557878, 50285567962). Full tables: `v1.md`, `v2.md` (`tools/fieldkinds2m/compare.js`).

## Map reference (the headline): in band / within 10 / beyond 20, main road fights, mean of the seeds

| Part | Before | FIELDKINDS1 proposal | Revised placement |
|---|---|---|---|
| Maps 0-20 (142) | 131 / 138 / 0 | 110 / 116 / 8 | **133 / 140 / 0** |
| Maps 21-40 (139) | 66 / 70 / 47 | 56 / 62 / 47 | **110 / 117 / 10** |

Per seed (revised): Maps 0-20 134 / 139 / 0 (7300) and 131 / 140 / 0 (9100); Maps 21-40 115 / 118 / 10 and 108 / 111 / 11. No fight of Maps 0-40 leaves its band on either seed; side fights move under 3 points.

## The too-easy maps (map gap = mean of win - target over its fights)

| Map | Before | Revised | Fights in band |
|---|---|---|---|
| 25 Storm Reef | +13.5 | +1.5 | 3 -> 6 of 7 |
| 30 The Tar Pits | +28.3 | +12.5 | 2 -> 3 of 7 |
| 32 The Watchtowers | +25.6 | +10.6 | 2 -> 5 of 7 |
| 36 The Broken Siege | +27.3 | +9.7 | 2 -> 5 of 7 |
| 26 / 27 / 28 | +18.2 / +15.7 / +15.4 | +6.0 / +5.2 / +1.5 | |
| 35 / 37 / 38 | +16.6 / +14.1 / +22.2 | +3.9 / +5.2 / +1.8 | |
| 39 / 40 | +28.1 / +26.9 | +8.2 / +0.2 | |

Maps 21-40 within 10 of their line: 8 -> 18 of 20. Still out: 30 (+12.5) and 32 (+10.6). No measured kind or pair moves their worst fights enough: the 30-7 boss (86, target 28), 30-1 (93), 32-6 (81, target 42), and on Map 36, 36-2 (87) and 36-3 (100). Those fights need deck work. One overshoot: 28-4 (97 -> 44, target 61, too hard by 17). Its gentler options were each 18-23 too easy (seed 7300). Fights that were too hard before (21-2, 21-4, 22-1, 23-7, 29-3) get no field kinds.

## What worked

- **One-sided kinds do the lifting on Maps 21-40:** homeTithe (CPU lumber every 3rd round), homeArmor, and awayChill (the player's units wait a round) close 10-55 points on a fight. Pairs are the strongest. The proposal's pairs crushed in-band elites (36-4 / 36-6 to 4%, 26-5 to 3%), so the pairs now sit only on fights over 80-90%.
- **Both-sides kinds are mostly flavour on the Map reference:** beaverLumber, crabShell, kelpCover, frogChorus, meadowDash and nightFangs move most fights under 2 points. They are kept where they are harmless; the two exceptions are dropped (meadowDash on the 1-5 boss, 39 -> 30; frogChorus on 4-6, 56 -> 46). The ones that bite (seabirdGust on Map 5; stormFlyers on Map 17; desertHardy on Map 19; thickFur on Maps 22 / 37) favour the CPU's deck on net, cutting 10-30 points, so they are kept only on fights with room. On Maps 2 and 24, stormFlyers brings too-easy fights into band. Dropped: tarStuck (30-5 got easier), rustRain, homeHardy (no measurable effect), homeGuardians / homeNightRaid as a pair (crushed 32-3).

## The Fave set (EVAL2 line, band +/- 8; `fave-line-before-a.json`)

| Part | Before | Revised | Mean gap to its line |
|---|---|---|---|
| Maps 0-20 | 55 / 66 / 28 | 58 / 65 / 32 | +0.2 -> -0.5 |
| Maps 21-40 | 18 / 35 / 73 | 13 / 28 / 91 | -17.6 -> -24.0 |

On Maps 0-20 the Fave set barely moves. On Maps 21-40 it was already under its line (108 of 139 fights over 8 under), and the field kinds take it further (124 under, 2 over). It does feel challenging, always (the owner's ask), but Maps 21-40 read too hard for the Fave set before and after this package. That is the EVAL2 question (the Fave decks against the road's targets), not a field-kinds one.
