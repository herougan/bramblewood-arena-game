# The cheap-card hint (ROAD5-4 a): built (HINT1, 2027-01-02)

**HINT1 changed two things** (HINT1-1). The card order is now the game's `HINT1_CARDS`: Pseudoscorpion, Pike Lancer, Newt Doctor, Snail Mail, Cone-cutter Squirrel, then the rest as below. "Not now" keeps every fight's hint away for a day. Measured with the incoming card at its own level (never forged) and the deck at the fight's level, `docs/balance/road6/hint1-own.jsonl.gz`:

| Deck | First order | Game's order |
|---|---|---|
| Map 21, player 2 | +11.2 | +11.2 (Pseudoscorpion) |
| Map 31, player 3 | +5.5 | +7.9 (Pike Lancer) |
| Map 36, player 8 | +2.0 | +6.3 (Pseudoscorpion) |

Four decks not used to pick the order (one seed, 200 games a fight): +15.9, +8.7, +7.9, +3.6. The numbers further down are the first order's, at the fight's level.

A player who loses a fight twice with a deck of costly cards is shown one free card he already owns and can put three copies in with one tap. Rule and numbers: `tools/road6/hint.js` (`hint()`, `HINT_CARDS`). Rows: `docs/balance/road6/hint-*.jsonl`.

## When it shows (all must hold)
1. A road fight (`m.mode === 'conquest'`) on Map 21 or later, its side maps too; not a tower, dungeon, raid, puzzle, duel, run, tutorial or admin test.
2. Lost (`m.winner === 2`), and it is at least the second loss in a row to this fight. Counter per fight on the device (`conquestNodeId` -> losses); a win clears it, a draw leaves it.
3. The deck played costs more than **0.5 Lumber a card**: sum of (Lumber cost x copies) / cards, the leader not counted.
4. The Camp is open (`eng24DefeatAdviceOk`) and the deck played is still the active deck, unchanged, with no unsaved draft.
5. A card qualifies (below), and this fight's hint was not turned down before.

It takes the place of the tip in `lossTipHTML` (one tip on the screen, never two). "Rework my deck" stays.

## Which card comes in
The first card of this list with room for three: min(copies held, `deckCopyLimit`) - copies in the deck >= 3, not the leader, still 0 Lumber, allowed for his side, inside the top-rank limits (`deckRankBlockFor`). None: the usual tip.

`owl-fletcher, royal-flush-sea-slug, cave-pseudoscorpion, newt-doctor, cone-cutter-squirrel, snail-mail, field-mouse, pike-lancer, bee-drone, night-watchman, field-crow`

They are the free cards that lifted fun decks most on Maps 31-40 (+12 to +17 points each, three copies, 1,152 games a card, seed 9100, `docs/balance/road4/fun2-9100.jsonl`, cached). **It has to be a measured list.** Of 144 free cards, the five with the best game score (`skirmishCardScore`) gave +6 on average, the five best measured +15 (288 games a card, seed 7300, cached). Measure the list again when one of its cards changes.

## Which three go out
One copy at a time, three times: the card with the highest Lumber cost, of cards the deck holds two or more of; equal cost: the lower `skirmishCardScore`, then the id. So every card of his keeps one copy. Only if no card has two copies may a single one go.

## The screen (words are suggestions, 12 languages when built)
- Card picture at tile size, then: "Your cards cost a lot of Lumber, so they wait in your hand. You own 4 Royal Flush Sea Slugs. They cost nothing." Then the three going out as small tiles.
- **Put 3 in** (main) · **Not now** (quiet; this fight does not ask again).
- After the tap, same place: "Done. Your deck has 3 Royal Flush Sea Slugs." and **Undo**. Undo brings back the exact deck, copy picks included, until he leaves the results screen. "Try again" plays the new deck.
- No percentage is promised, nothing is sold, no Energy or reward changes.
- Build note: `deckSwapApply` already swaps one card for one and returns its undo; it needs a list of cards and counts, not a second code path. It edits the active deck, so check 4 comes first.

## What it gains (three sample decks, every fight of their own map)
400 games a fight (200 on each of two seeds, 550501 and 1810013), 2,800 games a cell; +/- is the 95% range over the fights.

| Deck (player, theme, Lumber a card) | As built | With the hint | Gain | In | Out |
|---|---|---|---|---|---|
| Map 21, player 2, Pounce, 1.45 | 17.1% | 31.1% | +14.0 +/- 4.1 | 3 Pseudoscorpion | 1 Barded Horse, 1 Giraffe, 1 Moray Eel |
| Map 31, player 3, Forest, 0.90 | 6.9% | 32.8% | +25.9 +/- 6.6 | 3 Royal Flush Sea Slug | 3 Elk |
| Map 36, player 8, the Marshal, 1.00 | 5.2% | 16.1% | +11.0 +/- 5.0 | 3 Royal Flush Sea Slug | 2 Badger Sapper, 1 Birdlime Dauber |

Other rules on the same games:
- **Weakest card out** instead of dearest: +14.7, +25.0, +11.4. No difference, so the rule that leaves one copy of each card is kept.
- **Always Bee Drone:** +15.4, +17.3, +9.6. Worse on one deck of three.
- **Best game score** among his free cards: +14.0, +5.1, +10.3. Much worse on one.

## Limits of these numbers
- CPU plays both sides, and every card plays at the fight's reference level. A player's free cards may be at a lower level than his favourites: then the gain is smaller. Check `getCardLevel` on a real late save before building.
- The three decks are built by rule (`tools/eval2/fave_decks.js`), not by people. No deck under 0.9 Lumber a card was tried, so the 0.5 line is ROAD5-4's, not measured.
- Two of the three decks still lose two fights in three, the third five in six: it helps, it does not solve the map.

## Tests when built
The rule on the three decks above gives the table's In and Out; one loss, a win in between, Map 20, or a cheap deck shows nothing; Undo gives back the same deck; every listed card exists and costs 0; 390 and 1366 px.
