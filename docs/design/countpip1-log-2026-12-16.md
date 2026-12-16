# COUNTPIP1 log (2026-12-16)
Owner 22:52: a Carnage pip reads <Meat>-N, N falls as deaths are seen, at 0 it glows like Tide; condition skills follow.

- Engine: `pipProgress(players, pid, c)` (read-only, exported, no rule calls it) -> `{key, have, need, left, on}`; `on` is the rule's own EN5 / EN6 `.on` test, so it cannot drift.
- Pip: `pips2State` -> `cp1Prog / cp1Out` (corner "-N" via the existing `data-p2n`, glow = the existing `.p2-on`, one class for all). Hand cards: `cp1HandPip`. Redraw: `cp1Sig` in the row signature (no timer, no new animation).
- Covered with -N: Carnage (kills seen), Requiem, Dirge, Tally, Almanac, Riled, Muster, Beset, Throng, Timbered (Lumber 3), Bedrock (Stone 2), Forged (Metal 1), Plenty / foePlenty (cards in hand to 4), Scarcity / foeScarcity (cards to play down to 1), Last Stand (bramble Health above a third).
- Dim off / lit on (no number, no clear distance): heat, frost, rain, storm, fog, salt, drought, season, Loyal, Usurper, Liege, Diurnal, Nocturnal (engine's en5On / ctxOn / zeitPhase via zeitLitNow). Nocturnal keeps its night blue.
- Skipped: Swarm, Defiance (a bonus per ally, not a switch), Full Moon (once per fight, a spent-pip case), Day / Night timer in rounds (the phase length is a setting per map; left for a follow-up).
- Carnage icon is 🍖 (already in tools/emoji/used.json). The chip no longer repeats N (the corner says it).
- tests/pips2 expectation for Carnage updated (counts down now). pips3 / pips4 fail the same way on the base commit ce709c523 (checked on a clean build): not this package.
