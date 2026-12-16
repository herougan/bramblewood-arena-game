# FREECARD1 log (2026-12-16)

Brief: /home/claude/briefs/freecard1.md. Worktree /home/claude/wt-free, branch freecard1 (from batch-1023e 15e094cf7).
Question: what is the 0 -> 1 Lumber step worth in stat points on the road's terms (FLY1: a free card beats its Lumber-1 twin with
budget stats by 9-31 points in 5 deck / leader setups)? MEASURE ONLY: no card numbers change (owner card pass coming).

## Steps
- [x] 1 read budget (Lumber term), BUDGETF1-1, tools (gauntlet.yml, bench contrib, pipeline card-contribution)
- [x] 2 pick 12-20 Maps 0-20 cards at Lumber 0 and 1 across roles; twins at the other cost with budget stats
- [~] 3 measure pairs: road decks (GitHub) + pipeline card-contribution test
- [ ] 4 fit points per Lumber 0 -> 1 (spread); compare with budget term; what a matching term moves (counts, worst cards)
- [ ] 5 decisions.json DONE, backlog line, CHANGELOG, push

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
- 08:20 g1 (GitHub 49678804572, seed freecard1-a, road 200 / bench 400 games a variant; docs/balance/freecard1/freecard1-g1.jsonl):
  bench W 8.6 x1 [7.1, 10.3] = R 2.7x the budget's credit [2.2, 3.3]; twin gap 15.3 win points (6 copies). Road W 7.1 [5.5, 9.3] = R 2.2x
  [1.7, 3.0] (ref 6.6, cpu 8.2); twin gap 4.0 a fight (~3 copies). Spread over cards (step / pooled yard): bench q25-q75 7.1-11.0 (min 2.7
  hedgehog-scout, max 12.8), road 4.0-8.8. Agrees with CARDPOW4 (9.6). Road per-card yardsticks are noisy (3 cards near 0): g2 at 400 games.
- 08:25 g2 dispatched (GitHub 49680129747, seed freecard1-b, road 400 / bench 800). Impact script (work dir impact.js, budget3 bands, Maps
  0-20 in-play creatures 390: band 350 / over 36 / under 4; fill 85-100% at L1 305): a flat first-Lumber term (+k Base on cost 1+) is the
  usable form; a free-card cut of the same k doubles Map 0 cards' fill (k 5.4: 148 leave band, all over); perLumber + k also moves Lumber 2+.
