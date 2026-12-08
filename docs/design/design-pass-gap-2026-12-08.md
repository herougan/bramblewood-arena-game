# Design-pass gap report (2026-12-08)

Source: `docs/design/owner-design-pass-2026-12-07.tsv` (WIP) against engine, texts, `canonical/skill-costs.json`, `canonical/cards.json`, `docs/effects-catalogue.md`. Docs only; nothing built or changed.

## At a glance

- **166** distinct skills / trigger forms named in New Skills, My Pick, Carried Focus.
- **Built: 156** · **Not built: 10** (Sleep Dart, Serrated Arrow, Eviscerate, Lacerate, Triple Strike, Scrapper line / Stone pitch rule, Enable, Flux, Overclock; First Blood is a field rule only).
- **Priced: 156** of 156 built (trigger forms priced as trigger x action).
- **Built with a catalogue look: 122** (strong mention); **no look at all: 3** (Poison Arrow, Wound, Omega); **with a SoundKit cue: 40**.
- **Built but on no card: 12** (Swift, Water Bolt, Constrict, Harbinger, Bolt family, Shock Bolt, Poison Arrow, Blitz, Fire Arrow, Poison Bolt, Fire Bolt, Rend On Perish).

**Top 10 gaps**

1. Five picks are not built: Sleep Dart (17), Serrated Arrow (21), Eviscerate and Lacerate (22; the sheet spells it Lascerate), Triple Strike (28). Nearest: Sleeping Powder, Arrow - bleed, Bleed / Hemorrhage, Twin Strike.
2. Map 45a Scrapper line, Stone pitch rule, Enable, Flux, Overclock: none exist (the sheet says 'named, not built').
3. First Blood (49) exists only as a map-field rule (`rules.firstBlood`), not a skill, and on no card; the sheet wants a Quick card with it.
4. Bolt: there is no plain Bolt, only kinds, and every kind is on no card. Picks put Bolt on 3, Water Bolt on 4, Electric Bolt on 12, Fire Bolt on 20, but the sheet premieres Bolt on 12 and Fire Bolt on 38.
5. Built, priced, on no card: Swift, Constrict, Harbinger, Blitz, Poison Arrow, Fire Arrow, Rend (On Perish). Picks on 2, 6, 11, 16, 25, 28 have no carrier to premiere on.
6. Pick vs premiere conflicts: Leech (pick 7, sheet 33), Ambush (6 vs 21), Paralysis Powder (9 vs 25), Twin Strike (10 vs 28), Cure (7 vs 15), Rage (22 vs 45), Fire Bolt (20 vs 38).
7. Illuminate: premieres on Map 11 today (Glow-worm, Garden Tiger Moth); owner: 'the cave and illuminate row should be contained within 0-20'. The Cave pick (31) and Keen Sense / Purblind (31, today 25) sit outside it.
8. Many sheet premieres are later than the first card today: Thorns, Stampede (0 today, 9), Stun (0, 15), Empower (0, 16), Corrode (0, 19), Delivery forms (0, past 20), Venomous On Perish (0).
9. Some are earlier than any card today: Stem (31 vs 42), Excavate and Puncture (28 vs 35), Shell (32 vs 34), On Pitch gain (33 vs 36), Pitchfork (29 vs 41).
10. Sound: only 40 of 156 built have a SoundKit cue or a cue-sheet row; Wound, Poison Arrow and Omega have no look at all.

**Reading the table**

- Cards = non-test cards carrying it (effects, level lines or triggers). First map = lowest main map whose pool holds a carrier (`canonical/map-pools.json`, side-map lists count under their parent, numbers as in the map table). `card-obtain-maps.json` is on another numbering (Glow-worm 7, not 11), so it is not used for map numbers.
- Look: ✓ catalogue entry, ~ passing mention only, – none, W = a wired battle look in `arena_app.js` (VFXC). Sound: cue = a SoundKit method, sheet = in `docs/sfx-cue-sheet.md`, – none. Name matching is by text, so treat as a guide.
- Sheet map in brackets: 'from N' = moved here, 'pick N' = only in My Pick, 'carried N' = Carried Focus. Table sorted by the map where the skill premieres today or in the sheet, matching the sort used by the sheet.

## Table

| Skill | Sheet map | Built (or real name) | Priced | Cards (first map today) | Look / sound | Note |
|---|---|---|---|---|---|---|
| Swarm | 0 | built | yes | 20 (map 0) | ✓ / sheet | pick 0 |
| Regenerate | 0 (carried 21) | built | yes | 27 (map 0) | ~ / – |  |
| Evasive | 0 (pick 16) | built | yes | 52 (map 0) | ✓ / – |  |
| Foraging / Forage | 0 | Foraging (pick "Forage" = same) | yes | 25 (map 0) | ✓ / sheet |  |
| Draw | 0 | action Draw (any trigger); no plain passive | yes (trigger x action) | 12 (map 0) | ✓ / cue | plain Draw = a trigger action |
| Flying | 0 (light; pick 5) | built | yes | 174 (map 0) | ✓ / – |  |
| Tide | 0 (light; pick 3) | built | yes | 128 (map 0) | ✓ / sheet |  |
| Diurnal | 0 (light; pick 1) | built | yes | 21 (map 0) | ✓ / – |  |
| Hatchling | 0 (light) | built | yes | 20 (map 0) | ✓ / sheet |  |
| Thorns | 1 | built | yes | 32 (map 0) | ✓ / cue | sheet later than today (0) |
| Guardian | 1 (pick 2) | built | yes | 62 (map 1) | ✓ / – |  |
| Inspiring | 1 | built | yes | 19 (map 1) | ✓ / sheet |  |
| Nursing | 1 | built | yes | 13 (map 1) | ✓ / – |  |
| Venomous | 1 (pick 7) | Venomous = effect key poison (N) | yes | 40 (map 1) | ✓ / cue | old key venomous is legacy |
| Nocturnal | 1 (light) | built | yes | 48 (map 0) | ✓ / – | sheet later than today (0) |
| Slow (drawback) | 1 (light) | built | yes | 7 (map 1) | ✓ / sheet |  |
| Plunder | 2 (pick 9) | built | yes | 8 (map 2) | ✓ / – |  |
| Swift | 2 | built | yes | 0 | ✓ / sheet | on no card |
| Draw (On Emerge) | 2 | trigger On Emerge + Draw | yes (trigger x action) | 7 (map 2) | ✓ / cue |  |
| Pierce | 3 (pick 11) | built | yes | 40 (map 3) | ✓ / cue |  |
| Armor | 3 | built | yes | 77 (map 3) | ✓ / – |  |
| Shield | 3 (pick 29) | built | yes | 5 (map 3) | ✓ / cue |  |
| Crab Claws | 3 (pick) | Crab Claws | yes | 7 (map 12) | ✓ / sheet | sheet earlier than today (12) |
| Water Bolt | pick 4 | built | yes | 0 | ✓ / – | pick 4 is before Bolt premieres (12); on no card |
| Reach | 4 (carried 21) | built | yes | 18 (map 4) | ✓ / sheet |  |
| Delivery | 4 | built | yes | 20 (map 0) | ✓ / sheet | sheet later than today (0) |
| Pounce | 5 (from 4; picks 10, 16) | built | yes | 57 (map 0) | ✓ / – | sheet later than today (0) |
| Arrow | 5 | built | yes | 43 (map 0) | ✓ / cue | sheet later than today (0) |
| Bleed | 6 (from 5) | built | yes | 29 (map 5) | ✓ / cue | sheet later than today (5) |
| Intimidate | 6 (pick 19) | built | yes | 15 (map 6) | ✓ / – |  |
| Constrict | pick 6 | built | yes | 0 | ✓ / – | on no card |
| Strangle | 7 (from 6) | built | yes | 10 (map 6) | ✓ / cue | sheet later than today (6) |
| Parasite | 7 | built | yes | 8 (map 7) | ✓ / sheet |  |
| Bloom | 8 (from 4; pick 8) | Bloom (key bloomCopy) | yes | 5 (map 4) | ✓ / cue | sheet later than today (4) |
| Poison Powder | 8 | built | yes | 4 (map 8) | ~ / sheet |  |
| Sleep Powder | 8 (kind) | Sleeping Powder | yes | 2 (map 8) | ~ / – |  |
| Poison Barbs | 8 (rides Thorns) | built | yes | 11 (map 3) | ✓ / – | sheet later than today (3) |
| Stampede | 9 (from 2) | built as Stampede (key overwhelm) | yes | 23 (map 0) | ✓ / cue | old docs say Overwhelm; look W; sheet later than today (0) |
| Stealth | 9 | built | yes | 10 (map 9) | ✓ / cue |  |
| Carrion | 10 (from 8; carried 21) | built | yes | 11 (map 8) | ✓ / cue | sheet later than today (8) |
| Taunt | 10 (from 8; carried 21) | built | yes | 12 (map 8) | ✓ / cue | sheet later than today (8) |
| Illuminate | 11 (pick 31) | built | yes | 13 (map 11) | ✓ / – | owner: keep Cave/Illuminate row within 0-20 |
| Deal damage (On Emerge) | 11 | trigger On Emerge + Deal damage | yes (trigger x action) | 1 (map 11) | ~ / – |  |
| Harbinger | pick 11 | built | yes | 0 | ✓ / – | on no card |
| Bolt (family) | 12 (pick 3) | Bolt family; no plain Bolt key, kinds only | yes | 0 | ✓ / sheet | pick puts Bolt on 3, sheet on 12; on no card |
| Dogfighter | 12a (from 5; carried 21) | Dogfighter (a Cull kind) | yes | 4 (map 5) | ~ / – | sheet later than today (5) |
| Electricity | 12 | built | yes | 8 (map 12) | ✓ / – |  |
| Daunt | 12 (rides free) | built | yes | 17 (map 0) | ✓ / – | sheet later than today (0) |
| Invisible | 12 (rides free) | built | yes | 7 (map 12) | ~ / – |  |
| Spawn (On Perish) | 13 (from 8) | trigger On Perish + Spawn | yes | 5 (map 7) | ✓ / sheet | pick 13; sheet later than today (7) |
| Electric Bolt | pick 12 (Shock Bolt on 13) | Shock Bolt | yes | 0 | ~ / – | name differs; on no card |
| Fork | 13 (Cleave kind) | built | yes | 3 (map 13) | ✓ / – |  |
| Wave | 14 | built | yes | 9 (map 14) | ✓ / sheet |  |
| Nursing (On Ready) | 14 (your variant) | trigger On Ready + Heal | yes (trigger x action) | 4 (map 14) | ✓ / – |  |
| Weaken | pick 14 | built | yes | 1 (map 12) | ✓ / cue | sheet later than today (12) |
| Cure | 15 (from 6) | built | yes | 8 (map 6) | ~ / – | pick 7 is before 15; sheet later than today (6) |
| Stun | pick 15 | Stun (key stunOnHit) | yes | 3 (map 0) | ✓ / cue | sheet later than today (0) |
| Empower | 16 (from 8) | Empower = the buff action (key buff) | yes (trigger x action) | 17 (map 0) | ✓ / – | sheet later than today (0) |
| Cleave | 16 | Cleave (key sweep) | yes | 15 (map 16) | ✓ / cue | Fork on 13 precedes its family |
| Poison Arrow | pick 16 | Arrow - poison | yes | 0 | – / – | on no card |
| Exploit | 17 (from 11) | built | yes | 5 (map 11) | ✓ / – | sheet later than today (11) |
| Siege | 17 | built | yes | 10 (map 17) | ✓W / cue |  |
| Mighty | 17 | built | yes | 6 (map 17) | ✓ / sheet |  |
| Carnage | 17 (Empower kind) | built | yes | 3 (map 17) | ✓ / – |  |
| Sleep Dart | pick 17 | not built (nearest: Sleeping Powder) | – | 0 | – / – |  |
| Web | 18 (from 8) | built | yes | 6 (map 8) | ✓ / sheet | sheet later than today (8) |
| Pack | 18 (carried 21) | built | yes | 13 (map 18) | ✓ / cue |  |
| Sturdy | 18 | built | yes | 17 (map 18) | ✓ / sheet |  |
| Trap | 19 | built | yes | 7 (map 19) | ~ / – |  |
| Corrode | 19 | built | yes | 3 (map 0) | ✓ / cue | sheet later than today (0) |
| Dry | 19 (light) | built | yes | 10 (map 19) | ✓ / sheet |  |
| Snipe | 20 (from 17) | built | yes | 6 (map 17) | ✓ / – | sheet later than today (17) |
| Expose | 20 (from 17) | built | yes | 14 (map 17) | ✓ / cue | sheet later than today (17) |
| Venomous (On Emerge) | after 20 | trigger On Emerge + Poison | yes (trigger x action) | 1 (map 6) | ✓ / – | sheet later than today (6) |
| Delivery (On Emerge) | after 20 | trigger On Emerge + Deliver | yes (trigger x action) | 8 (map 0) | ✓ / sheet | sheet later than today (0) |
| Delivery (On Kill) | after 20 | trigger On Kill + Deliver | yes (trigger x action) | 13 (map 10) | ✓ / sheet | sheet later than today (10) |
| Shield (On Emerge) | after 20 | trigger On Emerge + Shield | yes (trigger x action) | 5 (map 6) | ✓ / cue | sheet later than today (6) |
| Ambush | 21 (pick 6) | built | yes | 24 (map 6) | ✓W / cue | pick 6 vs premiere 21; sheet later than today (6) |
| Empower (On Kill) | 21-30 | trigger On Kill + Empower | yes (trigger x action) | 4 (map 9) | ✓ / – | sheet later than today (9) |
| Empower (On Struck) | 21-30 | trigger On Struck + Empower | yes (trigger x action) | 4 (map 0) | ✓ / – | sheet later than today (0) |
| Prepare (On Emerge) | 21 | built | yes | 5 (map 21) | ✓ / – |  |
| Serrated Arrow | pick 21 | not built (nearest: Arrow - bleed) | – | 0 | – / – |  |
| Recoil | carried 21 | built | yes | 6 (map 9) | ✓ / cue | sheet later than today (9) |
| Momentum | 22 | built | yes | 7 (map 22) | ✓ / cue |  |
| Rend | 22 | built | yes | 4 (map 22) | ✓ / cue |  |
| Harden | 22 | built | yes | 3 (map 22) | ✓ / – |  |
| Frostbite | 22 (light) | built | yes | 9 (map 22) | ✓ / – |  |
| Eviscerate | carried 22 | not built (nearest: Bleed / Hemorrhage) | – | 0 | – / – |  |
| Lacerate (sheet: Lascerate) | carried 22 | not built (nearest: Bleed) | – | 0 | – / – | typo in sheet |
| Bulldoze | 23 (pick 18) | built | yes | 6 (map 9) | ~ / – | pick 18; sheet later than today (9) |
| Delay (On Emerge) | 23 (from 9) | Increase Wait action (trigger On Emerge) | yes (trigger x action) | 3 (map 23) | ~ / – |  |
| Spawn (On Emerge) | 23 | trigger On Emerge + Spawn | yes (trigger x action) | 3 (map 25) | ✓ / sheet | sheet earlier than today (25) |
| Enfeeble | 23 | built | yes | 3 (map 7) | ✓ / cue | sheet later than today (7) |
| Venomous (On Perish) | after 20; 24 (your form) | trigger On Perish + Poison | yes (trigger x action) | 7 (map 0) | ✓ / – | sheet later than today (0) |
| Wound | 24 | built | yes | 3 (none placed) | – / – |  |
| Embrittle | 24 | Embrittle (key brittle) | yes | 2 (map 25) | ✓ / – | sheet earlier than today (25) |
| Heat | 24 (light) | built | yes | 4 (map 25) | ✓ / sheet | sheet earlier than today (25) |
| Fragile | 24 (light) | built | yes | 1 (none placed) | ✓ / – |  |
| Paralysis Powder | 25 (kind; pick 9) | built | yes | 2 (map 25) | ✓ / – | pick 9 vs sheet 25 |
| Backstab | 25 | built | yes | 7 (map 25) | ✓ / cue |  |
| Mountain Climber | 25 (light) | built | yes | 9 (map 25) | ✓ / – |  |
| Blitz | pick 25 | built | yes | 0 | ✓ / – | priced, on no card; on no card |
| Crack | 26 | built | yes | 4 (map 26) | ~ / sheet |  |
| Anchor | 27 | built | yes | 6 (map 27) | ~ / – |  |
| Deal damage (On Perish) | 27 | trigger On Perish + Deal damage | yes (trigger x action) | 4 (map 30) | ~ / – | sheet earlier than today (30) |
| Smoke Bomb | pick 27 | built | yes | 3 (map 7) | ~ / – | sheet later than today (7) |
| Twin Strike | 28 (from 10; pick 10) | built | yes | 8 (map 10) | ~ / sheet | sheet later than today (10) |
| Frenzy | 28 (Twin Strike kind) | built | yes | 2 (map 28) | ✓ / cue |  |
| Excavate | 28; 44a | built | yes | 2 (map 35) | ~ / – | sheet earlier than today (35) |
| Puncture | 28 (Siege kind) | built | yes | 3 (map 35) | ✓ / – | sheet earlier than today (35) |
| Fire Arrow | pick 28 | Arrow (Flaming) | yes | 0 | ✓ / sheet | sheet 37 rides Arrow (Flaming); on no card |
| Triple Strike | pick 28 | not built (Twin Strike exists) | – | 0 | ~ / – |  |
| Delivery forms (On Strike, On Struck) | 29 (your design) | triggers + Deliver | yes (trigger x action) | 4 (map 0) | ✓ / sheet | On Emerge, On Kill rows above; sheet later than today (0) |
| Pitchfork | 29 optional; 48 | built | yes | 1 (map 41) | ✓ / – | sheet earlier than today (41) |
| Helmet | 30 optional; 48 | built | yes | 2 (none placed) | ✓ / – |  |
| Stem | 31 | built | yes | 2 (map 42) | ~ / – | sheet earlier than today (42) |
| Draw (On Perish) | 31 | trigger On Perish + Draw | yes (trigger x action) | 4 (map 33) | ✓ / cue | sheet earlier than today (33) |
| Keen Sense | 31 (light) | built | yes | 23 (map 25) | ✓ / – | sheet later than today (25) |
| Purblind | 31 (light) | built | yes | 1 (map 25) | ✓W / – | sheet later than today (25) |
| Poison Bolt | 31a (rides) | built | yes | 0 | ✓ / sheet | on no card |
| Deal damage (On Action) | 32 | trigger On Action + Deal damage | yes (trigger x action) | 2 (map 34) | ~ / – | sheet earlier than today (34) |
| Bleed (On Emerge) | 32 (Gash) | Gash / trigger + Bleed | yes | 4 (map 25) | ✓ / cue | sheet later than today (25) |
| Shell | 32 (Armor kind) | built | yes | 2 (map 34) | ✓ / cue | sheet earlier than today (34) |
| Leech | 33 (from 7; pick 7) | Leech (key sap) | yes | 10 (map 7) | ~ / cue | pick 7 vs sheet 33; sheet later than today (7) |
| On Pitch gain | 33 | trigger On Pitch + Deliver (Scavenge) | yes (trigger x action) | 1 (map 36) | ✓ / – | sheet earlier than today (36) |
| Spawner | 33 (Spawn kind) | built | yes | 1 (map 7) | ~ / – | sheet later than today (7) |
| Poisonous (On Perish) | 34 | built | yes | 2 (none placed) | ✓ / – |  |
| Alpha (Evolute Alpha) | 34 | built | yes | 3 (none placed) | ~ / – |  |
| Evolute | 35 | built | yes | 3 (none placed) | ~ / sheet |  |
| Relict | 35 | built | yes | 1 (none placed) | ✓ / – |  |
| Revive (On Emerge) | 35 | built | yes | 1 (none placed) | ✓ / – |  |
| Chrysalis | 36 | built | yes | 1 (none placed) | ~ / – |  |
| Warning Colours (On Perish) | 36 | built | yes | 1 (none placed) | ~ / – |  |
| Rend (On Emerge) | 37 | trigger On Emerge + Rend | yes (trigger x action) | 1 (none placed) | ✓ / cue |  |
| Detonate (On Perish) | 37 | built | yes | 2 (none placed) | ✓ / – |  |
| Fire Bolt | 20 (pick); rides 38 | built | yes | 0 | ~ / sheet | pick 20 vs sheet 38; on no card |
| Immunity | 38 | built | yes | 3 (map 30) | ✓ / – | sheet later than today (30) |
| Omega (Evolute Omega) | 38 | built | yes | 1 (none placed) | – / – |  |
| Heal (On Perish) / Nursing (On Perish) | 39 | trigger On Perish + Heal | yes (trigger x action) | 1 (map 31) | ✓ / cue | sheet later than today (31) |
| Pulverise | 39 (from 38) | built | yes | 2 (map 30) | ✓ / – | sheet later than today (30) |
| Huge | 40 | built | yes | 1 (none placed) | ✓ / – |  |
| Stun (On Emerge) | 40 | trigger On Emerge + Stun | yes (trigger x action) | 2 (map 0) | ✓ / cue | sheet later than today (0) |
| Ghost | past 40 | built | yes | 1 (map 18) | ✓ / – | sheet later than today (18) |
| Hunter | 41 | Hunter (label Cull) | yes | 5 (map 25) | ~ / – | name differs; sheet later than today (25) |
| Lone Wolf | 41 | built | yes | 7 (map 25) | ~ / – | sheet later than today (25) |
| Molting | 42 (from 22) | built | yes | 1 (map 22) | ✓W / – | sheet later than today (22) |
| Last Stand | 42 | built | yes | 1 (map 41) | ✓ / – | sheet later than today (41) |
| Wither | 43 | built | yes | 1 (none placed) | ✓ / – |  |
| Grow (On Strike) | 43 | read as On Strike + Empower (unclear) | yes (trigger x action) | 1 (map 25) | ~ / cue | confirm meaning; sheet later than today (25) |
| Rend (On Perish) | 44 | trigger On Perish + Rend | yes (trigger x action) | 0 | ✓ / cue | on no card |
| Bounty | 44 | built | yes | 4 (map 25) | ~ / – | sheet later than today (25) |
| Rage | 45 (pick 22) | built | yes | 3 (map 25) | ✓ / – | pick 22 vs sheet 45; sheet later than today (25) |
| Loyal | 45 | built | yes | 5 (map 41) | ✓ / – | sheet later than today (41) |
| Scrapper line / Stone pitch rule | 45a | not built | – | 0 | – / – |  |
| Enable | 45a (named) | not built | – | 0 | – / – |  |
| Flux | 45a (named) | not built | – | 0 | – / – |  |
| Overclock | 45a (named) | not built | – | 0 | – / – |  |
| Rampart | past 40 (46) | built | yes | 2 (map 4) | ✓ / – | sheet later than today (4) |
| Dynamite | 46 | built | yes | 4 (map 0) | ✓ / – | sheet later than today (0) |
| Bulwark | 46 | built | yes | 2 (none placed) | ✓W / cue |  |
| Armourer | 47 | built | yes | 1 (none placed) | ~ / – |  |
| Hoard | 47 (if not 29) | built | yes | 5 (map 42) | ✓ / – | sheet later than today (42) |
| Heavy Metal | 47 (light) | built | yes | 1 (map 33) | ✓ / – | sheet later than today (33) |
| Encore | 48 | built | yes | 1 (map 41) | ✓ / – | sheet later than today (41) |
| First Blood | 49 | field rule (rules.firstBlood), not a skill | – | 0 | ~ / – |  |
| Quick | 49 | built | yes | 1 (map 32) | ✓ / cue | sheet later than today (32) |
