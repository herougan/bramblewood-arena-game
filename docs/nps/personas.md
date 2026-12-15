# NPS1 persona panel (2026-12-09)

**A simulated panel: a screening tool, not real NPS.** Ten written personas rate each player-facing feature 0-10 from a short neutral description (`docs/nps/panel-2026-12-09.json`, `features[].spec`) and what the screens show (`docs/screens/uxf/combat-tip-390.webp`, `docs/screens/chest2/c2-done-390.webp`, `docs/screens/nav3/A-map-390.webp`, `docs/screens/nav3/A-fight-1440.webp`). The closed playtest replaces it (aipipe1 "Feature NPS" item 4). Package NPS1; plan `docs/design/aipipe1-2026-12-09.md`; result `docs/design/nps1-2026-12-09.md`.

## The personas

| Id | Persona | Plays | Wants | Turned off by |
|---|---|---|---|---|
| P1 | **Casual phone player** (Maya, 34) | 5-10 minutes on the bus; Marvel Snap, Pocket | quick fights, clear next step, free rewards | homework, long tips, timers |
| P2 | **Deck-builder veteran** (Ravi, 28) | Slay the Spire, MTG Arena, hundreds of hours | real decisions, synergies, readable threats | luck deciding fights, auto-play with no agency |
| P3 | **Collector** (Jun, 22) | Pocket's daily packs, set completion | packs, foils, a book to complete | nothing to collect, slow drops |
| P4 | **Lapsed Hearthstone player** (Tom, 38) | left Hearthstone over cost and power creep | a fair economy, a familiar board, a fair ladder | power gaps from spending or grinding |
| P5 | **Parent and kid** (Sara, 41, with Leo, 8) | plays together on a tablet | animals, simple words, co-op, no spending traps | strangers, hard words, scary or long fights |
| P6 | **Cozy-game fan** (Ellie, 30) | Stardew Valley, cozy collection games | atmosphere, music, raising and decorating, no pressure | competition, chores, timers |
| P7 | **Speedrunner / optimiser** (Kai, 25) | Balatro at high stakes, routing | speed controls, a deep space to optimise, practice | waiting, unskippable animations, Energy |
| P8 | **Lore reader** (Priya, 45) | reads every Codex page and flavour line | a world, peoples, named places and bosses | systems with no story |
| P9 | **F2P skeptic** (Marco, 31) | burned by gacha games | earned rewards, no paywalls | stamina, loot-box theatre, grind-or-pay |
| P10 | **Accessibility-needs player** (Dana, 52) | low vision, a mild tremor, plays on a tablet | big text, contrast, tap not drag, no timers, reduced motion | tiny icons, overlays, live timers |

## How the panel ran

- **Pass A:** persona by persona, each rating features F01 to F24 in order. **Pass B:** feature by feature, F24 down to F01, personas in the order P10, P3, P7, P1, P9, P5, P2, P8, P6, P4, written without re-reading pass A. Each rating has a one-line why (in the JSON).
- **NPS** per feature = % promoters (9-10) - % detractors (0-6) over all 20 ratings. `node tools/nps/panel.js` recomputes it; `--json` prints the rows.
- **Spread between passes:** 205 of 240 cells identical, 35 one point apart, none two or more; mean NPS difference 2.5 points (largest 20, Pixel-art animals). One model (Claude) wrote both passes, so this agreement says little: it understates how much real players would disagree.
- **The honest error bar** is the persona bootstrap (the 10 personas resampled with replacement, 2000 seeded draws): the 5-95% column below. Only Pixel-art animals at the top and Card levels, PvP and Energy at the bottom stand apart; the middle 20 features are a tie.
- Phase 2 (aipipe1 OmniRoute): run the same specs past two or three other models for genuinely independent passes.

## Results (both passes: A/B per persona)

| # | Feature | NPS | A / B | 5-95% (rank) | Mean | P1 | P2 | P3 | P4 | P5 | P6 | P7 | P8 | P9 | P10 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | F21 Pixel-art real animals | 35 | 40 / 30 | -5..70 (1-3) | 8.1 | 9/9 | 7/7 | 9/9 | 7/7 | 10/10 | 10/10 | 6/6 | 9/9 | 7/7 | 7/6 |
| 2 | F12 The Codex | 0 | 0 / 0 | -40..40 (2-13) | 7.6 | 6/6 | 8/8 | 10/10 | 6/6 | 8/8 | 9/9 | 7/7 | 9/9 | 7/7 | 6/6 |
| 3 | F01 The road of maps | 0 | 0 / 0 | 0..0 (2-7) | 7.4 | 8/8 | 7/7 | 7/7 | 7/7 | 8/8 | 8/8 | 7/7 | 8/8 | 7/7 | 7/7 |
| 4 | F24 Secrets and Easter eggs | -5 | 0 / -10 | -45..35 (2-14) | 7.2 | 7/7 | 6/5 | 9/9 | 6/6 | 8/9 | 9/9 | 7/6 | 9/8 | 7/7 | 5/5 |
| 5 | F09 Packs and shop | -10 | -10 / -10 | -50..30 (2-14) | 7.4 | 9/9 | 6/6 | 9/10 | 8/8 | 8/8 | 8/8 | 5/5 | 6/6 | 7/7 | 7/7 |
| 6 | F23 Game speed and Auto-play | -10 | -10 / -10 | -40..20 (1-14) | 7.4 | 9/9 | 8/8 | 7/7 | 7/8 | 6/6 | 6/5 | 10/10 | 5/5 | 8/8 | 8/8 |
| 7 | F05 Fields, weather, day and night | -10 | -10 / -10 | -40..20 (3-13) | 7.2 | 7/7 | 8/8 | 7/7 | 6/6 | 7/7 | 9/9 | 8/8 | 8/8 | 7/7 | 5/5 |
| 8 | F10 Loot chests | -10 | -10 / -10 | -50..40 (2-17) | 7 | 9/9 | 5/5 | 9/9 | 7/7 | 9/9 | 8/8 | 4/4 | 6/6 | 6/6 | 7/7 |
| 9 | F18 Cosmetics and profile card | -10 | -10 / -10 | -50..40 (2-16) | 6.8 | 7/7 | 4/4 | 9/9 | 8/7 | 7/8 | 9/9 | 3/3 | 6/6 | 9/9 | 6/6 |
| 10 | F17 Tutorial and coach tips | -20 | -20 / -20 | -40..0 (6-14) | 6.7 | 8/8 | 6/5 | 7/7 | 7/7 | 8/7 | 7/7 | 4/4 | 7/7 | 7/7 | 7/7 |
| 11 | F13 Factions | -30 | -30 / -30 | -60..0 (6-20) | 7 | 7/7 | 6/6 | 8/8 | 6/6 | 8/8 | 7/7 | 5/5 | 9/9 | 8/8 | 6/6 |
| 12 | F20 Effects and sound | -35 | -40 / -30 | -65..-5 (8-20) | 6.8 | 8/8 | 6/6 | 8/8 | 7/7 | 8/9 | 7/7 | 4/5 | 6/6 | 7/7 | 6/6 |
| 13 | F02 Lane combat | -40 | -40 / -40 | -70..-10 (9-21) | 6.8 | 8/8 | 6/6 | 7/7 | 7/7 | 8/8 | 6/6 | 6/6 | 6/6 | 7/7 | 7/7 |
| 14 | F07 Leaders | -40 | -40 / -40 | -70..-20 (8-20) | 6.8 | 7/7 | 7/7 | 8/8 | 7/7 | 7/7 | 6/6 | 6/6 | 8/8 | 6/6 | 6/6 |
| 15 | F04 Skills and keywords | -40 | -50 / -30 | -70..-10 (6-18) | 6.2 | 5/4 | 8/8 | 7/7 | 7/7 | 4/4 | 5/5 | 8/9 | 6/7 | 7/7 | 4/4 |
| 16 | F03 Wait clock and planned payoffs | -50 | -50 / -50 | -80..-10 (6-21) | 6.6 | 6/6 | 9/9 | 6/6 | 7/7 | 6/6 | 6/6 | 8/8 | 6/6 | 7/7 | 5/5 |
| 17 | F08 Deck editor | -50 | -50 / -50 | -80..-20 (10-20) | 6.4 | 6/5 | 8/8 | 7/7 | 7/7 | 5/5 | 6/6 | 8/8 | 5/5 | 7/7 | 5/5 |
| 18 | F15 Dungeons | -50 | -50 / -50 | -80..-20 (10-21) | 6.3 | 6/6 | 7/7 | 7/7 | 6/6 | 7/8 | 5/5 | 7/7 | 7/7 | 6/5 | 5/5 |
| 19 | F14 Raids | -50 | -50 / -50 | -80..-20 (10-21) | 6.1 | 6/5 | 7/7 | 7/7 | 7/7 | 5/5 | 4/4 | 7/8 | 7/7 | 6/6 | 5/5 |
| 20 | F06 Lumber and pitching | -60 | -60 / -60 | -80..-30 (13-22) | 6.2 | 6/5 | 8/8 | 6/6 | 7/7 | 5/5 | 5/5 | 8/8 | 5/5 | 7/7 | 6/5 |
| 21 | F19 Music | -60 | -60 / -60 | -90..-30 (12-23) | 6 | 6/5 | 5/5 | 6/6 | 5/5 | 7/7 | 8/7 | 4/4 | 7/7 | 6/6 | 7/7 |
| 22 | F11 Card levels, Forge and Nest | -70 | -70 / -70 | -90..-50 (16-24) | 6.1 | 7/7 | 6/6 | 8/8 | 5/5 | 6/6 | 7/8 | 6/6 | 6/6 | 4/4 | 6/5 |
| 23 | F16 PvP arena | -75 | -80 / -70 | -95..-55 (19-24) | 4.8 | 5/5 | 7/7 | 5/4 | 6/7 | 3/3 | 2/2 | 7/8 | 4/4 | 5/5 | 3/3 |
| 24 | F22 Energy | -90 | -90 / -90 | -100..-70 (22-24) | 4.4 | 6/5 | 3/3 | 6/5 | 4/3 | 7/7 | 5/4 | 2/2 | 5/5 | 2/2 | 6/6 |

Persona columns: P1 casual, P2 veteran, P3 collector, P4 lapsed HS, P5 parent and kid, P6 cozy, P7 speedrunner, P8 lore, P9 F2P skeptic, P10 accessibility.
