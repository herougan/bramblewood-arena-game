# SKMAP1-CARDS running log (2026-12-12)

Brief: /home/claude/briefs/skmap1cards.md. Branch redesign-1210 in /home/claude/rd-scratch (start HEAD 72cc493ee).
If resumed after a restart: read this log first, then `git log --oneline -15`.

## Steps
- 13:55 start. A full `node tests/run.js` (orphan, pid 32240, started 13:04, not mine) is running in rd-scratch; sims wait for it.
- 14:10 tools: tools/skmap1/apply_2026_12_12.py (plan -> cards/lists), decks_2026_12_12.js (deck swaps), budget_2026_12_12.js (budget use). Plans in docs/design/skmap1/plan-<band>.json.
- 14:12 GitHub road measure "skmap1-before" at 72cc493ee: run 48940046271 (fetch: bash tools/ci/fetch_measure.sh 48940046271).
- 14:20 band 0-10 plan applied (49 cards, 10 lists, 6 decks); budget fit fixes-skmap1-0-10 applied (13 cards). Next: card power on the band's changed cards.
- 14:24 card power b0-10-a (docs/balance/skmap1/cardpow-b0-10-a.json): 56 cards, 22 ok, 15 strong, 19 weak. A --suggest run was cut by a server restart (~14:30).
- (after restart) committed the band 0-10 data as "SKMAP1-CARDS band 0-10 step 1". Next: tune the out-of-band changed cards (card power), then rebuild, commit, push.
- 15:40 band 0-10 tuned. Rule used (budget vs card power): stats inside the budget band (tests/budget2) AND the card power band where both fit; where they cannot, re-rank (weak -> Common, strong at the floor -> Uncommon) and re-fit; remaining conflicts reported. Owner live edits respected: Slow-worm's Slow, Chipmunk Forager's L1 Foraging, Bittern 2/10, Pond Algae Health 8.
  Card power b0-10 final: docs/balance/skmap1/cardpow-b0-10-final.json + final2 (re-ranks) + r4/r5 (300-game checks). Conflicts left: fungus-gnat-cloud (73, Uncommon floor), cave-flitter 61 / bison 33 (edge).
  bl test floor back to 0.85 (Pond Algae 2/8 at Map 8, 110% <= the test's 1.12 tolerance). Carrion Fly re-fit 1/1 -> 1/2 (budget 67%, power 57, rare band): no owner-card entry needed. Night Algae: budget 75% (in band), power 6.7 (its Bloom {night} never fires in the day-only test; out of play, left).
  Pre-existing budget2 failures fixed by the BUDGET3 fit: reef-manta-glider 2/9, glimmer-spider 2/10, salp 2/7 (power: glimmer 42 weak, salp 73 strong; reported).
  Echolocation (Map 9) has no carrier: the skill is retired into Keen Sense / planned (PLANNED_SKILLS), not built.
- 16:45 band 11-20 applied (plan-11-20.json, 11-20b; 70 cards, 10 lists, Tranquil Glade's 14-card list and 7 fights with leaders), budget fits skmap1-11-20..g, card power tuned with tools/skmap1/autotune_2026_12_12.js (stat steps inside the budget band, else one rarity step). Final b11-20-final + r3: 65/71 in band; conflicts: sand-widow 33.7 (Common floor), howler 44.5 / seed-cache-squirrel 34.7 (edge). Fork (16): no carrier (owner rule: octopi only). Ink (14): not built.
- 16:50 road before (skmap1-before, GitHub run 48940046271): 157 fights Maps 0-20, in band 110, within 10 128, beyond 20 9. Started skmap1-mid (bands 0-20 done) on GitHub.
- 18:05 band 21-30 applied (plan-21-30.json, 21-30b; ~78 cards, 9 lists; the Caravan Market and River Fort lists + 14 fights). Faction (tier 11) and Hamper cards kept off lists. Golden Magpie (needs Prayer) swapped for Raccoon Bandit. Card power b21-30-final(+2,+3): 58/69 in band after two autotune rounds; conflicts at the budget band's edge: mountain-goat-climber 80, porcupine-roller 74, stonedrop-vulture 74, tithe-collector 18 (Barter), goose-sentry 28, trebuchet-crew 28, woodpecker-sapper 29, war-hound 51.5, bowhead (2 plays). autotune now keeps Health >= 3 and >= 2x Attack, and steps a strong card up only Common -> Uncommon.
