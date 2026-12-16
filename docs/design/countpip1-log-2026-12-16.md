# COUNTPIP1 log (2026-12-16)
Owner 22:52: a Carnage pip reads <Meat>-N, N falls as deaths are seen, at 0 it glows like Tide; condition skills follow.

- Engine: `pipProgress(players, pid, c)` (read-only, exported, no rule calls it) -> `{key, have, need, left, on}`; `on` is the rule's own EN5 / EN6 `.on` test, so it cannot drift.
- Pip: `pips2State` -> `cp1Prog / cp1Out` (inline "-N" (`.p2-n`), glow = the existing `.p2-on`, one class for all). Hand cards: `cp1HandPip`. Redraw: `cp1Sig` in the row signature (no timer, no new animation).
- Covered with -N: Carnage (kills seen), Requiem, Dirge, Tally, Almanac, Riled, Muster, Beset, Throng, Timbered (Lumber 3), Bedrock (Stone 2), Forged (Metal 1), Plenty / foePlenty (cards in hand to 4), Scarcity / foeScarcity (cards to play down to 1), Last Stand (bramble Health above a third).
- Dim off / lit on (no number, no clear distance): heat, frost, rain, storm, fog, salt, drought, season, Loyal, Usurper, Liege, Diurnal, Nocturnal off a cycle map (engine's en5On / ctxOn / zeitPhase via zeitLitNow). Nocturnal keeps its night blue.
- Skipped: Swarm, Defiance (a bonus per ally, not a switch), Full Moon (once per fight, a spent-pip case). Day / Night, Rage, Desperado: see the review round (counted).
- Carnage icon is 🥩 (reads on the strip; the first 🍖 did not). The chip no longer repeats N (the pip says it, inline).
- tests/pips2 expectation for Carnage updated (counts down now). pips3 / pips4 fail the same way on the base commit ce709c523 (checked on a clean build): not this package.

## Review round (coordinator)
- Fixed: double ring at 0 (`.p2-pip.p2-on > .ab-sk.zeit-live[data-sk]` beats the ENG25 rule; the test's live stand-in carries en5On); hand pips ask `viewerHandPid`; "-N" now sits inline after the icon (`.p2-n`), Carnage icon back to 🥩 (reads on the strip).
- Added to the count set: Rage and Desperado (Health to lose to the line), Diurnal / Nocturnal (rounds until the phase turns, from phaseStepInfo, cycle maps only; none on fixed day / night, dark or no-cycle fights). pipProgress returns at once for a unit with none of these skills.
- Follow-up: during a replay the count shows the round's end state (the engine runs ahead of the animation), so a -N can drop a beat before the death plays.
- Still skipped: Swarm / Defiance (per-ally bonus), Full Moon (once per fight), crepuscular.
- Second review: Rage uses Wild Rage's 3/4 line; Diurnal / Nocturnal drop their bonus digit beside the count (the tooltip has the bonus); two unused texts removed.
