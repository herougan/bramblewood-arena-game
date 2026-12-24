# PUZZLE-CORE (2026-12-25): the puzzles' data and rules, ready for the screens

Owner 12-25 03:12: "Finish the puzzles too." Design: `docs/design/puzzle1-2026-12-16.md` (PUZZLE1-1..4 DONE). Placements: `docs/design/spread1-puzzles-2026-12-25.json` (today's map order). This package builds everything that does not touch `arena_app.js`, so PUZZLE2-4 only wire screens.

## Files
- `canonical/puzzles.json`: the 43 World 1 puzzles. The canonical source; edit it, not its first writer `tools/puzzle/build_2026_12_25.js` (kept as the record of how the content was made).
- `bramblewood-puzzle.js`: `BramblewoodPuzzle`, pure and DOM-free (Node `require`, page global). The page loads it at the end of the app script with `__PUZZLES__` (`assemble_arena.py`, as `bramblewood-exprogress.js`).
- Texts: 163 TX keys `ui.pz-*` in 12 packs (`tools/i18n_2026_12_25_puzzlecore.py`): each puzzle's title, line and tip, the five kinds' names and how-to lines, the Look closer find labels. Riddle clues reuse the card's own flavour line and skill names.
- Test: `tests/puzzle-core-2026-12-25.js`.

## A puzzle record
`{id: "w1-<mapId>-<kind>", map, mapId, side, kind, after, teaches, reward, rewardRarity, title, line, tip, content}`
- `after`: the fight key on its map whose first clear opens it. That is the fight that premieres what it teaches (for Look closer, the map's first fight).
- `reward`: a pool card id, or `null` (Map 1: no pool card is legal yet; Map 25: Sulfur Vent Crab now pays from Map 45's fight 5). `rewardRarity` gives the face-down rim before the card is paid.
- `content` by kind:
  - **look**: `art`, `glints: [{x, y, card | label + icon, decoy?, alive?}]`. `x` and `y` are in % of the map canvas, the same space as the fights' positions (`canonical/map-layouts.json`, `FEATURE_SPOTS` `pos`). `card` is a portrait sprite; `label` is a TX key with an emoji fallback `icon`. Map 1 has `tipFirst` (the dock tip on the first glint).
  - **who**: `answer`, `clues: ["closeup", "words", "skills"]`, `crop: {x, y, zoom}` (CSS `background-position` % and `background-size` %), `names` (shown order: 4 names to Map 20, 6 after), `mimic` (Map 33: a second lens).
  - **paths**: `skin` (water, light, rails, ice), `w`, `h`, `tiles` (the start; each tile is a letter plus quarter turns: `I` straight, `L` corner, `T` tee, `X` joint, `B` bridge, `O` one-way, `#` rock, `S` source, `G` goal), `solution: [[row, col, turns]]`, `par` (taps from the start to the solution).
  - **next**: `board: {round, A, B: [{id, slot, hp?, wait?, st?}], plays?: {A|B: [{id, slot}]}, hq?: {B: {shield}}, event?}` and `ask: {type: "units" | "number" | "one", side, what: "standing" | "damaged" | "shocked" | "brambleLoss" | "moreHealth", choices?}`. The answer is never stored: `nextAnswer(p, makeEngine)` plays the round on the engine. Map 4's `event` is the storm: the engine's own strike, on the seeds where it lands on `slot`. The test pins the 7 answers like a golden file.
  - **drill**: `foe` (a fight key of the map: its deck, leader, bramble and Shield; show its name from the map data, `CONQUEST_MAPS`, translated as the map shows it), `fields` (that fight's), `deck` (20 cards), `level: "ref"` (the road's reference player level for the map), `cpu`, `seed`, `byRound`, `keep`.

## The API (`BramblewoodPuzzle`)
| Call | Returns |
|---|---|
| `list()`, `byId(id)`, `forMap(mapId)` | records in road order |
| `setData(data)` | the registry from data that arrives later (see LOAD3 below) |
| `isOpen(p, completed, visited?)`, `openIds(completed)` | `completed` = conquest progress `completed` (`"mapId:key"` list), a Set, or `(mapId, key) => bool` |
| `score(p, result)` | `{solved, stars}`. look `{found, decoys}`; who `{answer, clues, wrong}`; paths `{rots, taps}`; next `{picks, answer (engine), tries}`; drill `{won, round, alive}` |
| `nextAnswer(p, makeEngine)` | `{answer, same, setup, seeds}`: one round from the frozen board on the engine. `makeEngine(seed, rules)` returns `makeSimEngine(getCardDefs(), seededRng(seed), {recordEvents: true, battleMode: 'open', rules})`. The round runs like the match loop: `roundStart` (round 2), then the round's `plays`, then `resolveCombat`. This is the one reference for the app and the test |
| `paths.grid / startRots / tap / flow / solved / tapsTo / applyTurns` | the tile engine (flow from every source; a one-way tile lets it in only at its first side) |
| `lookFit(glints, obstacles, views?)` | the 44 px target problems (none = fits) at 390 x 460 and 920 x 518 |
| `KEY` = `bramblewood_puzzles_v1`, `newSave()`, `parse(raw)`, `merge(mine, theirs)`, `mergeKeys` | the synced save `{v, s: {id: {stars, at}}, found: {id: [glint]}, paid: [id]}` and its SYNC3-pattern merge (best stars, earliest first solve, finds and paid joined; mine unchanged when nothing is gained; hostile input dropped) |
| `find(save, id, i)` | a Look closer find kept across visits; returns the finds so far |
| `record(save, id, result, at)` | `{solved, stars, first, better, reward}`. `reward` is the card to pay now, marked paid in the save, so it pays once |
| `codex(save, completed)` | Codex rows `{id, map, mapId, kind, state: locked / open / solved, stars, title, left, rarity, reward}`, with no spoilers (no content, answer or glint; the card only once paid) |
| `counts(save)` | solved / three-star by kind, finds, total (for JUNIOR1) |

## What PUZZLE2-4 still wire (in `arena_app.js`)
- **PUZZLE2 (frame, Look closer, Who goes there?):** register the key on the progress blob (`PROGRESS_KEYS` / `PROGRESS_MERGE_KEYS[BramblewoodPuzzle.KEY] = BramblewoodPuzzle.merge`, beside `expeditionRegisterSave`), plus a reload hook. Then: map stops for the four stop kinds (`after` cleared, `FEATURE_SPOTS`-like); the glints on the map canvas with the `🔍 n/m` chip and Map 1's dock tip; the riddle screen (the portrait crop, the flavour line from `lang/cards`, the skill chips, the names); `record()` then `playRewardReveal` with `reward`; the Home note once; the Codex "Puzzles" page from `codex()`; the reward card's `source.kind: 'puzzle'` (JUNIOR1 for the 17 junior cards).
- **PUZZLE3 (Paths):** the tile screen from `paths.*` (tap to turn, Undo / Reset, the flow animation from `paths.flow().wet`), four skins. `par` is the stored answer's taps. A solver that finds a shorter answer may lower it (the test pins `par` to `tapsTo(solution)` today).
- **PUZZLE4 (Next round, Drill):** the answer comes from `nextAnswer` (it places the board with `debugSpawnCard`, then sets hp / wait / statuses; the test checks that no board fires anything on setup). Show the frozen board, then replay the round for the reveal. Drill: the briefing, then the fight from `foe` with the set `deck`, `seed`, `cpu`, the fight's fields and the stars (`byRound`, `keep`). Balance each drill to a stated win target and record it as a decision.
- **PUZZLE2, the partner save:** read the other device's blob only through `parse()` or `merge()`, never `JSON.parse` alone; both drop junk and prototype keys.
- **LOAD3 (if the data leaves the app script):** the module reads `__PUZZLES__` at load. Data fetched later needs one call when it arrives: `BramblewoodPuzzle.setData(data)`. Every other call reads the registry at call time.

## Answers the engine gives today (pinned in the test)
Map 4: water-vole, raft-spider and lotus-frog (the muskrat is Wet, but the beaver between them is not). Map 11: 1 (the two swings kill the cottontail; the arrow goes on to the bramble). Map 16: the boar (4 to 3). Map 21: both wolves stand (the pack grows the ambushed one). Map 27: 1 (Breach 2 into a Shield of 1). Map 34: the jaguar (the frog's dart poisons the boar before it swings). Map 38: the goose (Endurance).
