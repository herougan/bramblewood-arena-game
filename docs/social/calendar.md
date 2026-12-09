# Content calendar: 2026-12-14 to 2026-12-27 (package SOCIAL1)

**Owner review is the only gate** (owner 12-09 08:18). For each post: pick a hook (A, B or C; ✅ marks the one a pilot already uses), OK or move the date, and say "approve". Then the copywriter, designer and video editor run without asking (`.claude/skills/social-content/SKILL.md`).

Every post goes to **TikTok and Instagram Reels** as the same 9:16 video, at most 30 s, the same evening (TikTok first, Reels 30 min later). Status: `idea` → `approved` → `scripted` → `cut` → `ready` (files in `/home/claude/social1-out/<id>/`) → `posted` (by the owner). Every claim is checked against the code; the source is in brackets.

| # | Date | Kind | Post | Ties to release | Scene | Status |
|---|---|---|---|---|---|---|
| 1 | Mon 12-14 | Tutorial 01 | Win your first fight | Tutorial T-1 as shipped 12-07 / 12-08 (UXF, UXG) | `tutorial` | **ready** (pilot `p01-first-fight`, 25 s) |
| 2 | Wed 12-16 | Secret 01 | The cave that talks back | The Sea Grotto, now a sky-less cave (BIOME2-A, 12-05) | `secret-cave` | **ready** (pilot `p02-cave-secret`, 19 s) |
| 3 | Fri 12-18 | Tutorial 02 | What Quick does | HASTENUI (12-09): Hasten's Quick shows as boots | `skill` + a Mountain Hare deck | idea: needs a deck option in `capture.js` |
| 4 | Sat 12-19 | Feature | Loot chests that roll | CHEST2 (12-09, live) | `chest` | idea (scene runs) |
| 5 | Mon 12-21 | Secret 02 | The torch in the dark | Caves & Alcoves torch (UI13, live since 11-01) | `secret-torch` | idea (scene runs) |
| 6 | Wed 12-23 | Tutorial 03 | Armor in one fight | evergreen (Armor wording ENG10) | `skill --map 3` | idea |
| 7 | Thu 12-24 | Secret 03 | Tap everything on a dark map | MAPFX1 map taps (live since 10-31) | new scene: map decor taps | idea: needs a scene |
| 8 | Fri 12-25 | Secret 04 | 1 in 2,000 | Mystery Booster's Easter egg roll (RW3) | `pack` with a Mystery Booster | **needs owner OK** (see below) |
| 9 | Sat 12-26 | Tutorial 04 | Your first boss | Boss music (MUSIC3, 12-08: gentler voices) | `boss --map 1` | idea (scene runs) |
| 10 | Sun 12-27 | Feature | Tear a pack open | Pack reveal (OWNER1208b, 12-08; SFX3 pack sounds, 12-07) | `pack` | idea (scene runs) |

Default CTA (end card): **"Play free in your browser"** + `bramblewood-arena.vercel.app` (the game has no payment code). Instagram copy says "link in bio"; TikTok copy ends on a question (a new TikTok account may not show a bio link yet).

---

## 1. Mon 12-14 · Tutorial 01 · Win your first fight
- **Idea:** the whole first fight in 25 s, three rules on screen, ending on VICTORY! and the Tutorial Complete! card.
- **Hooks (first 1.5 s):** A ✅ "First win? **3 rules.**" · B "Cards hit what's **in front**. That's it." · C "Learn this card game in **one fight**"
- **CTA:** Play free in your browser. **Music:** the game's battle theme (Mozart 40).
- **Facts:** the T-1 coach tips, word for word: "Drag a card onto the field", "The enemy Bramble. Break it to win.", "Cards hit the card in front of them. No card in front? They hit the Bramble." (`GUIDED_STEPS`); the fixed seed run wins (`TUTORIAL_SEED`).

## 2. Wed 12-16 · Secret 01 · The cave that talks back
- **Idea:** tap the small cave on Map 13 four times; the dweller talks, then joins you; the card close-up.
- **Hooks:** A ✅ "Tap this cave **4 times**" · B "Something lives in **this cave**" · C "Most players walk **right past this**"
- **CTA:** Find it yourself: play free. **Music:** the map theme (Greensleeves).
- **Facts:** four lines, one per tap, taps under 2.6 s apart ignored; the fourth unlocks the Tiny Cave Dweller (Uncommon, 2 Attack, Armor 2), toast "joined your Nest, gold shell and all" (`CAVE_M2_LINES`, `visitSmallCave`, `canonical/cards.json`).

## 3. Fri 12-18 · Tutorial 02 · What Quick does
- **Idea:** two cards face each other; the Quick one swings first and wins the trade. Show the 👢 boots.
- **Hooks:** A "Why did **that** card hit first?" · B "**Quick** means you swing first" · C "Who hits first? **This skill** decides"
- **CTA:** Play free in your browser.
- **Facts:** Quick "Swings at Speed 2, with the Bolts: before the other swings and Arrows (Speed 0)" (`PASSIVE_DEFS` quick); Mountain Hare is the card with printed Quick (common, Pack 5); HASTENUI's boots show Quick from Hasten too.
- **Needs:** a `--deck` option on the `skill` scene so the Hare is in hand (video editor).

## 4. Sat 12-19 · Feature · Loot chests that roll
- **Idea:** a chest's slots sit face-down, the plain ones flip fast, the rarest rolls last and slowest.
- **Hooks:** A "The rarest slot flips **last**" · B "Don't skip the **last slot**" · C "New: loot chests that **roll**"
- **CTA:** Play free in your browser.
- **Facts:** slots tinted by tier, plain ones about 140 ms apart, the rarest last (1.2-1.6 s); only daily dungeon floors, the group dungeon and five fights on Maps 25, 31 and 32 open one (CHEST2, `chest1Play`).

## 5. Mon 12-21 · Secret 02 · The torch in the dark
- **Idea:** on Map 33 the fire pit lights once its fight is won; the torch beside it lights too; one tap and it's yours.
- **Hooks:** A "Light the fire. **Grab the torch.**" · B "This map hides a **free torch**" · C "Dark map? **Look beside the fire**"
- **CTA:** Find it yourself: play free.
- **Facts:** Caves & Alcoves (Map 33), the lowest fire pit; the bracket is disabled until that pit burns; a tap gives the Torch (common equipment: its creature gets Illuminate), once per save; toast "Torch joined your collection!" (`ui13MountTorch`, `canonical/cards.json` torch).

## 6. Wed 12-23 · Tutorial 03 · Armor in one fight
- **Idea:** an Armor card takes a hit and loses less; then a magic hit goes straight through.
- **Hooks:** A "Why did my card take **less damage**?" · B "Armor stops every hit... **except magic**" · C "**2 less** from every swing"
- **CTA:** Play free in your browser.
- **Facts:** Armor N "Takes N less damage from every swing, arrow and spit but magic (never below 0). Magic goes past it." (`ui.e10-armor`); Map 3 lists Armor among its focus skills (`MAP_FOCUS_SKILLS`).

## 7. Thu 12-24 · Secret 03 · Tap everything on a dark map
- **Idea:** on a dark map, tap a campfire and it goes out ("fsst"), crystals ting, water plops, bushes rustle.
- **Hooks:** A "Everything on this map is **tappable**" · B "Tap the fire. **Fsst.**" · C "Put the **lights out**"
- **CTA:** Play free in your browser. **Sound:** these are sounds; the in-game cues are not in the capture, so a trending sound goes on in the app.
- **Facts:** MAPFX1 map decor taps (`fireOut`, the crystal ting, water plop, bush rustle in SoundKit). A pit put out darkens its torch until it is lit again.
- **Needs:** a map-decor scene in `capture.js`.

## 8. Fri 12-25 · Secret 04 · 1 in 2,000 (**owner OK needed**)
- **Idea:** the Codex hides 9 cards as 🥚 "???" tiles; a Mystery Booster from the wandering trader has a 1 in 2,000 chance to hold one.
- **Hooks:** A "**9 cards** hide behind ???" · B "Odds: **1 in 2,000**" · C "What's behind the **???**"
- **CTA:** Play free in your browser.
- **Facts:** `EASTER_EGG_IDS` (9 cards), masked in the Codex until seen; the Mystery Booster (Wanderer's Camp, 5 a visit) rolls one at 0.05% (RW3, `EASTER_EGG_GRANT_SOURCES` mysteryEgg). The cards' inspirations stay internal (`docs/easter-eggs.md`).
- **Owner:** you called Easter eggs "ungettable atm" (10-19); RW3 later added the 1-in-2,000 roll. OK to advertise the odds?

## 9. Sat 12-26 · Tutorial 04 · Your first boss
- **Idea:** the VS screen, the boss's line, a hard-won fight.
- **Hooks:** A "Your first **boss** fight" · B "This queen **talks back**" · C "She's only listening for **the crunch**"
- **CTA:** Play free in your browser. **Music:** the game's boss theme (In the Hall of the Mountain King).
- **Facts:** the first boss from Map 1 on is The Gannet Queen (3-7, Gannet Cliffs), VS line "Talk all you like. I'm only listening for the crunch." (seen in the `boss` capture, 12-09). Win or loss depends on the seed: pick a winning one.

## 10. Sun 12-27 · Feature · Tear a pack open
- **Idea:** drag across the top to tear, then each card turns to face you.
- **Hooks:** A "Tear it. **Flip it.**" · B "Every pack opens **by hand**" · C "What's in a **Hedgerow Pouch**?"
- **CTA:** Play free in your browser.
- **Facts:** "Drag across the top to tear it open", "Tap the card — or swipe across it" (pack reveal); the Bronze pack is the Hedgerow Pouch, 5 cards; card text hidden until it faces you (OWNER1208b).
