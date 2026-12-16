# FREECARD1 log (2026-12-16)

Brief: /home/claude/briefs/freecard1.md. Worktree /home/claude/wt-free, branch freecard1 (from batch-1023e 15e094cf7).
Question: what is the 0 -> 1 Lumber step worth in stat points on the road's terms (FLY1: a free card beats its Lumber-1 twin with
budget stats by 9-31 points in 5 deck / leader setups)? MEASURE ONLY: no card numbers change (owner card pass coming).

## Steps
- [x] 1 read budget (Lumber term), BUDGETF1-1, tools (gauntlet.yml, bench contrib, pipeline card-contribution)
- [x] 2 pick 12-20 Maps 0-20 cards at Lumber 0 and 1 across roles; twins at the other cost with budget stats
- [x] 3 measure pairs: road decks (GitHub) + pipeline card-contribution test
- [x] 4 fit points per Lumber 0 -> 1 (spread); compare with budget term; what a matching term moves (counts, worst cards)
- [x] 5 decisions.json DONE, backlog line, CHANGELOG, push

## Notes
- start: fresh (no log).
- 08:00 budget now (bramblewood-budget.js DEFAULTS): perLumber 2.5 + perLumber2 0.2 = 2.7 Base points for Lumber 0 -> 1, x scale 1.13 x
  (1 + L/30) (x plainBonus 1.05 on a no-skill card): 3.15 N at Level 1. CARDPOW4 (12-04, bench global b15 k6 L1, 95 Lumber-1 cards, raw
  Lumber - 1 only): 9.6 [8.9, 10.4] x1 points (docs/balance/cardpow4-2026-12-04.md); BUDGETF1-1 c kept the term. Not measured before: twins
  with the budget's stats, and the road's own decks.
- 08:05 tool tools/freecard1/twins_2026_12_16.js (plan / run / sum; run CLI = FLY1 gauntlet's, so gauntlet.yml plays it: new input `tool`).
  Five paired variants a card: base, raw (other cost, same stats), twin (other cost, budget stats at the card's use; an over-budget card keeps
  its overshoot), a1 (+1 Attack), h3 (+3 Health), on the levelled copies (levelBonus is additive). Contexts: road (skirmish_pass's Maps 0-20
  set, main + side, no dungeons; the card swapped in the Map reference deck = side ref, or in the CPU deck = side cpu; up to 10 fights a side,
  spread) and bench (tools/bench/lib.js global, brambles 15, 6 copies, Level 1 = CARDPOW4's context). W = (free - paid, same stats) /
  (power per x1 of a1 + h3); R = W / the budget's credit at the level played.
- 08:05 plan tools/freecard1/plan-2026-12-16.json, 18 cards (9 + 9; Wait 0-1; no Archer, no 0-Attack, no Lumber maker):
  L0 bee-drone (flyer, owner), river-carp (vanilla), bog-leech, hedgehog-scout (thorns), soldier-ant (vanilla hitter, owner), mosquito-cloud
  (flyer), mudpuppy (wall), sleepless-shrew, duck-paddler; L1 wolf-spider-mother (owner), tunnel-ant (owner), opossum-faker (wall),
  gallery-orb-weaver, dune-jackal (swift), hawthorn-shieldbug (guardian), planarian-splitter, monarch-wingblade (flyer), savanna-cheetah.
  Road units: 120 ref + 76 cpu fights; 200 games a variant (road), 400 (bench). Smoke (4 games, 2 cards) ran clean locally.
- 08:03 g1 (GitHub 49678804572, seed freecard1-a, road 200 / bench 400 games a variant; docs/balance/freecard1/freecard1-g1.jsonl):
  bench W 8.6 x1 [7.1, 10.3] = R 2.7x the budget's credit [2.2, 3.3]; twin gap 15.3 win points (6 copies). Road W 7.1 [5.5, 9.3] = R 2.2x
  [1.7, 3.0] (ref 6.6, cpu 8.2); twin gap 4.0 a fight (~3 copies). Spread over cards (step / pooled yard): bench q25-q75 7.1-11.0 (min 2.7
  hedgehog-scout, max 12.8), road 4.0-8.8. Agrees with CARDPOW4 (9.6). Road per-card yardsticks are noisy (3 cards near 0): g2 at 400 games.
- 08:05 g2 dispatched (GitHub 49680129747, seed freecard1-b, road 400 / bench 800). Impact script (work dir impact.js, budget3 bands, Maps
  0-20 in-play creatures 390: band 350 / over 36 / under 4; fill 85-100% at L1 305): a flat first-Lumber term (+k Base on cost 1+) is the
  usable form; a free-card cut of the same k doubles Map 0 cards' fill (k 5.4: 148 leave band, all over); perLumber + k also moves Lumber 2+.
- 08:09 resumed after a server restart: g2 (49680129747) still running on GitHub (not restarted); work dir /home/claude/work/freecard1 intact.
- 08:20 g2 (GitHub 49680129747, seed freecard1-b, road 400 / bench 800; docs/balance/freecard1/freecard1-g2.jsonl): road W 7.5 [5.7, 9.7]
  R 2.35 (g1 7.1 / 2.23); bench 7.5 R 2.35 (g1 8.6 / 2.71). Replicates.
- 08:25 pooled g1 + g2 (docs/balance/freecard1/freecard1-sum.json; `sum ... json=`): ROAD W 7.35 x1 [5.72, 9.60], R 2.31x [1.77, 3.07] the
  budget's credit at the level played (3.19 x1 = 2.7 Base points); ref side 7.9, cpu side 6.5; twin gap 4.3 win points a fight (~3 copies).
  BENCH 7.83 [6.33, 9.44], R 2.46x [1.97, 3.01]; twin gap 14.7 (6 copies). Spread over cards (step / pooled yard): road q25-q75 3.7-9.9,
  bench 5.6-10.5 (lowest hedgehog-scout 2.4, bog-leech 2.9, river-carp 3.8). Road is flat across groups: Lumber 0 cards 7.2 (R 2.37) vs
  Lumber 1 cards 7.6 (R 2.24); small (x1 16.4) R 2.31 vs big (x1 21.7) R 2.30. The bench grows with size (r 0.85), the road does not.
- 08:30 matching term: first Lumber 2.7 x 2.31 = 6.2 Base, +3.5 over today (95%: +2.1 to +5.6). Impact (tools/freecard1/impact_2026_12_16.js,
  docs/balance/freecard1/impact-k{3.5,2.1,5.6}.json; Maps 0-20 in-play creatures 390, band 350 / over 36 / under 4, fill 85-100% 305):
  lift k 3.5 (flat +3.5 Base on cost 1+): 4 leave band, all under (chipmunk-cavalry owner, collared-lizard-firekeeper, bombardier-beetle,
  conger-eel), 15 enter (over -> band: eagle-diver, echo-screecher, eagle-sharpshooter*, hawk-arrowkeeper*, owl-nightwatch,
  sunspire-choirmother, truce-heron, hercules-beetle, electric-catfish, dust-devil-kestrel, razorbill, anhinga-spearbird*,
  wolf-spider-mother*, glintsnatch-magpie*, burrowing-owl; * owner); fill-band 305 -> 153 (Lumber 1: 150 -> 21 in fill; ~150 under 85% =
  the buff pass). k 2.1: 1 leaves / 15 enter / fill 228; k 5.6: 11 leave / 15 enter / fill 114. perLumber 2.5 -> 6.0 instead: 8 leave
  (adds Lumber 2-3: phoenix-mushrooms, pyroclast-wyrm, swamp-alligator*, fungal-colossus). Free-card cut -3.5: 139 over (Map 0 cards ~150%).
- 08:35 FREECARD1-1 DONE (a: first-Lumber term +3.5 Base, after the owner's card pass; body 97 words), backlog FREECARD1 [x] + FREECARD2,
  CHANGELOG. decisions.md is generated (hub build / merge), not edited here. No game input changed: no road re-measure needed for this package.
- 08:40 tests: smoke 2 passed, 5 cached; decisions-2026-10-18 1 passed. Pushed freecard1 1fcbd846c. Reported. DONE.
