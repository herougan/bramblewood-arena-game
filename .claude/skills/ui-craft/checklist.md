# UI craft checklist (UITOOLS1, 2026-12-14)

Our own wording. Sources, all open source: Impeccable's craft floor, layout pass and critique rubric (Apache-2.0), Refactoring UI as distilled by wondelai/skills (MIT), Vercel's Web Interface Guidelines (MIT), Pixelslop's persona lenses (Apache-2.0). Links in `CREDITS.md`.

## The floor (every screen, no announcement)

**Hierarchy**
- One primary element per screen, two or three secondary, the rest quiet. Use size, weight and contrast together only on the primary; secondary gets one lever.
- Labels support values: the number or name is big, its label is small and muted.
- Grey and blur it (squint.py): the primary must still win.

**Type**
- Ladder 12 / 15 / 18 / 22 / 30 / 40 px; adjacent roles at least 1.2x apart. Nothing a player must read under 12 px (card-face text drawn at card scale is the one exception, and it follows the card system).
- Baloo 2 800 for headings and numbers, Nunito for sentences, MedievalSharp only for the wordmark. Tabular numbers for counters and timers (`font-variant-numeric: tabular-nums`).
- Sentence case. No tracked all-caps label above a heading; no little "kicker" words.

**Space**
- Scale 4 / 8 / 12 / 16 / 24 / 32 / 48. Gap inside a group < gap between groups; more space above a heading than below it.
- Nothing flush to the screen edge: 16 px side margin on phones; respect the safe areas (`env(safe-area-inset-*)`).
- No empty half-screens: if the bottom 40% is blank, the layout is wrong, not "airy".

**Touch (phone first)**
- Tap targets 44 x 44 px or more, 8 px apart. The main action sits in the thumb zone (lower half), never only at the top.
- Tap, never hover, for anything that matters; `touch-action: manipulation`; no gesture that fights the browser's own swipe.

**Colour and depth**
- Text contrast 4.5:1 (3:1 for 24 px+ or 19 px bold). On a coloured or wooden surface, tint the secondary text from that surface, not grey.
- One accent for the primary action (lantern gold); red only for danger, damage and raid bosses; green for health and done.
- Shadows have an offset and a soft blur and mean "lifted"; no coloured glows as decoration, no gradient text, no glass blur for its own sake.
- One way to show a container: border or shadow or tint, not all three. No cards inside cards.

**Pictures and icons**
- Real game art before anything drawn in CSS: place sprites (`art/areas`), battle floors (`art/battlefields`), scene backdrops (`art/scenes`), card portraits. Pixel art scales by whole steps with `image-rendering: pixelated`.
- Icons come from one set (the game's Fluent emoji, or the art). Never mix emoji fonts with drawn icons in one row.

**States and copy**
- Show the live state on the control: timers, counts, "ready", progress. Empty states say what to do next.
- Buttons name their action ("Fight", "Claim 2"), and the result toast uses the same word.
- Motion: one moment per screen (the primary breathes, a reward pops); everything else still; all of it off under reduced motion.

## The critique (score 0-4 each; 4 = genuinely excellent)

**Four players** (look at the screen as each):
1. *The bus rider*: one thumb, 30 seconds. Can they start the next fight in one tap without reading?
2. *The first-timer*: day one. Do they know what to do and why it matters?
3. *The collector*: day 30. Can they see what changed (rewards, eggs, raid, new cards) at a glance?
4. *The low-vision player*: zoomed, bright sunlight. Is every word readable and every target hittable?

**Cognitive load**: count visible choices at the main decision point (4 or fewer is good, 8+ is overloaded); is there one obvious next step; is anything the player must remember from another screen?

**Six heuristics** (Nielsen, trimmed for a game menu): status is visible (energy, timers, progress); the game's own words; player control (back, cancel, undo); consistency (same action, same look, everywhere); recognition over recall (show the deck, the reward, the enemy); aesthetic and minimal (every element earns its place).

Report: the four persona scores, the load count, the heuristic scores, the three worst items and their fixes. Then fix, re-look, re-scan, re-score.

## Patterns that work on a game home
- **Continue card**: the next fight as a scene (its battle floor art, enemy, reward, energy cost) with one Fight button.
- **Live tiles**: a tile shows its live state (egg timer, boss health, new pack), and its size follows today's importance.
- **Thumb dock**: five pages in a bottom bar; status at the top; the top of the screen is for reading, the bottom for doing.
- **Place as menu**: the camp drawn with the real place sprites, each a labelled hotspot of 44 px or more.
- **Progress you can see**: the road's next stops, the daily chest, the deck's readiness, each as a bar or a row of stops.
