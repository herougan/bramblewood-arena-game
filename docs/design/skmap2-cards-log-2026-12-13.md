# SKMAP2-CARDS running log (2026-12-13)

Brief: /home/claude/briefs/skmap2cards.md (same rules as SKMAP1-CARDS: /home/claude/briefs/skmap1cards.md, docs/design/skmap1-cards-log-2026-12-12.md).
Plan: the owner's table docs/design/skmap2-owner-table-2026-12-13.tsv (+ docs/design/skmap2-2026-12-13.md on batch-1023e), canonical/map-skills.json (MAPS3).
Branch redesign-1210 in /home/claude/rd-scratch (start HEAD 29762c5c4). Plans in docs/design/skmap2/plan-<band>.json, applied with the SKMAP1 tools (tools/skmap1/*).
If resumed after a restart: read this log first, then `git log --oneline -15`.

## Steps
- 17:11 start. GitHub road measure "skmap2-before" (200 games) at 29762c5c4: run 49091201551 (fetch: bash tools/ci/fetch_measure.sh 49091201551).
- 17:25 owner rules from the design session (12-13 17:11, via the coordinator), folded into the lists:
  1. each map adds 5-12 new cards; 2. civilized cards (faction folk: villagers, tribe members) 0-1 a map, except Map 0 Outskirts, 11 Windfall Orchard,
  13 Mangrove Shallows (an otter village on stilts): 1-3 each, and 19 The Singing Dunes: a lizard tribe of 2-3; the main faction pools are Otters and
  Hummingbirds; no invented bandit cards (subfactions later); 3. Maps 30-40 hold 6-8 fossil cards in total, each with the "Fossil" card tag (Excavate
  draws it; engine isFossilDef), deliberately weak, no budget fit: on the owner-card list as intended-weak (not a test skip); Evolution, Hatchling,
  Baby, Scrap, Regenerable stay placeholders; 4. Map 0-20 card and fight names plain and everyday (no "forbidden", "deep", "abyss").
- 17:20 survey tool tools/skmap2/survey_2026_12_13.js (in-page, carriers per featured skill); before: docs/design/skmap2/survey-before.json.
- 18:15 civilised = faction folk (the Village archetype or the Factions pack, tier 11), the coordinator's words; by that count Maps 0-20 sit inside the cap (Map 0: 2),
  over it: Map 21 (Mallard Halberdier, Farm Dog) and Map 32 (Shieldbearer Hound, Goose Sentry). Faction cards placed on a list keep their Factions-pack source (faction2 test).
  A card moved from a map after 40 is added to the new list and stays on its old list (old maps keep their fights).
- 18:20 band 0-20 applied (plan docs/design/skmap2/plan-0-20.json; tools/skmap2/apply_2026_12_13.py, decks_2026_12_13.js, try_2026_12_13.js what-if budget):
  Wet: Green Frog, Water Vole (Tide -> Wet); Sweep: Sawfish (Cleave 2 -> Sweep 2), Otter Netmender (Armor -> Sweep); Cleave keeps Water Monitor + Fiddler Crab (Armor -> Cleave;
  the Alligator Gar holds an owner live edit, left); Recoil: Elderhorn Monarch (Cleave -> Recoil), Warhorse Charger (Pounce -> Recoil); Stampede: Plains Zebra, African Elephant
  (Guardian -> Stampede); new: Common Wasp (11, Twin Strike 1/2), Chuckwalla Waterbearer (19, Dry + Nursing), Collared Lizard Firekeeper (19, Fire Bolt 1/5); lists +Fruit Bat,
  Nectar Vintner (11), Otter Netmender, Otter Ferryman (13); 8 deck swaps. Budget fit skmap2-0-20 (2 cards). All 15 in the budget band. Next: card power.
- 18:50 band 0-20 card power (docs/balance/skmap2/cardpow-b0-20-*.json): first 6 ok / 5 strong / 4 weak; tuned (tools/skmap2/autotune_2026_12_13.js, stats_2026_12_13.py):
  Fruit Bat 3/10 -> 2/8 (65 at 300 games, strong at the budget floor: conflict), Otter Ferryman 3/7 -> 2/6, Otter Netmender 2/4 -> 1/3 (41 at 300), Plains Zebra 2/7 -> 1/6,
  Sawfish 2/9 -> 2/7, Green Frog 3/8 -> 3/9, Warhorse Charger 3/13 -> 3/18 (Recoil's price is negative), Common Wasp Twin Strike 1/2 (18) -> Pounce 2/5,
  Chuckwalla Waterbearer -> Common, Dry + Nursing 2/6 (34.7 at 300, the band edge; Dry is priced on its home map and idles in the card test). Next: band 21-40 plan.
- 19:45 band 21-40 applied (plan docs/design/skmap2/plan-21-40.json from gen-plan-21-40.py, + plan-21-40b.json): the twelve new maps' lists (11-14 cards, 6-12 new each)
  and 7 fights (decks from their own lists, leaders / showcase from the list); carriers on 21 (Pack, Ice Arrow), 24 (Serrated Arrow, Smoke Bomb, Bounty), 32 (Sharpen,
  Counterattack), 34 (Gorge), 35 (Blind), 39 (Pulverise, Petrify, Harden, Immolation), 40 (Fire Blast, Refinement); 9 new cards (Cliff Swallow, Mud Dauber, 7 fossils:
  Sabre-tooth Skull, Dire Wolf Bones, Trilobite, Ammonite, Raptor Skeleton, Megalodon Tooth, Frozen Mammoth Calf; on refit.ownerCards as intended-weak);
  off-biome cards out: Taiga (Farm Dog, Armoured Rhino), Frozen Crown (Clownfish, Strangler Fig Sapling), Ashen Slopes (Polar Bear, Golden Jackal); civilised trimmed to 1:
  Taiga, Watchtowers (Goose Sentry -> The Border Skirmish); Watchtowers 27-2/4/5/6/7 and Cenote 29-4/6/7 renamed (no more fort / fig names).
  Budget fits skmap2-21-40 (29 cards; Pincushion Urchin an owner card, flagged) and -21-40b (Meerkat Sentry). tools/skmap2/check_2026_12_13.js: copies, list, ladder OK on
  the new maps. Survey after: every featured skill on 0-40 has 2+ list carriers in a fight except Map 0 Foraging (1; starters stay vanilla), Map 16 Fork (SKMAP1-2,
  octopi only), Fossil (a tag, no skill). Not done: Scout Camp has 4 fights, Frozen Crown 6 (adding fights un-clears saved maps; owner call). Next: card power.
- 20:45 card power, Maps 21-40 (162 cards listed there, 100 games: docs/balance/skmap2/cardpow-b21-40-a.json): 104 ok / 31 strong / 25 weak / 2 unplayed.
  Tuned in 3 rounds (autotune r1, round 2 midpoints where 100 games flipped across the band, round 3; 300-game reads r2/r3); re-ranks skipped where Uncommon would read
  under the budget and the fit up makes it stronger (Gravel Mole, Harp Seal back to Common). Cards first obtained on Maps 0-20 (Moray Eel, Grey Seal, Giant Clam,
  Limpet, American Bison) and owner cards (Moon Jelly, Pincushion Urchin, Common Starfish) not retuned (road / owner rule).
  Summary (latest read per card, tools/skmap2/powsum_2026_12_13.py -> docs/balance/skmap2/cardpow-summary-2026-12-13.json): 175 non-owner cards: 138 ok / 18 strong /
  17 weak / 2 unplayed (Dynamite Packrat, Malachite Golem; Bowhead Whale plays 6 of 300). Most of the rest sit at the budget's floor or cap (conflicts, as SKMAP1's).
  Tiny carriers (300 games): Paper Wasp 89, Mayfly Dancer 93, both at the budget floor (62% / 66%): no stat room; cost and Wait raise N too. Owner call needed (Tiny's price).
- 21:05 texts: tools/skmap2/i18n_2026_12_13.py (12 card names, 12 flavour lines, the 8 renamed fights; 12 packs; game-texts.xlsx regenerated). Art list: 12 new cards
  in /home/claude/briefs/art29-cards.json (every other card on a Maps 0-40 list has art). MAP_FOCUS_SKILLS re-derived (tools/mapfocus_from_skills_2026_12_13.js --apply):
  22 + Ice Bolt, 30 + Scavenger, 36 + Salvager, 40 + Refinement; 37 Fragile -> brittleHit (the carriers' key); 31 Excavate still unmatched (no alias in the tool), Fossil a tag.
  Road mid (GitHub 49093253183, bands 0-20 only): main 142: 74 in band / 86 within 10 / 14 beyond 20 (before 82 / 90 / 13): The Long Grass easier (Recoil's self-damage:
  15-3 70 -> 92, 15-5 66 -> 85, 15-7 38.5 -> 61.5), Windfall 25-6 44 -> 66.5, Lilypad 2-A-5 73.5 -> 56, Mangrove 9-3 83 -> 66.5. Report only (owner 12-12 01:56).
- 21:25 stalemates: Courier Pigeon 0/3 -> 1/2 (64 at 300 games, in band), Fungus Gnat Cloud 0/5 -> 1/2 (59, in band), Ammonite 0/6 -> 1/5 (no 0-Attack fossil). Card matrix (before --update): 0 failures, 72,776 golden diffs (duel pairs follow the card list: 12 new + placed cards reshuffle the pairing), 72 stalemates (golden 67): structural 0-Attack walls / field cards; Clinging Leech's and the Nudibranch's lasting Weaken can take a 1-Attack card to 0 (an engine rule: Weaken floor; reported). GitHub road measure skmap2-after (200 games) at 699ab7c7c: run 49097362758.
- 21:35 CI tests dispatched: base 29762c5c4 (temp branch skmap2-base) run 49097434801; HEAD f7f158e1f run 49097437279 (compare failure lists). 127 tests name the changed cards (/tmp list; tools/tests_for_cards.sh from batch-1023e).
- 22:20 obtain maps refreshed (node tools/forge_curve_2026_10_19.js maps): cards listed earlier read over the budget there; budget fit skmap2-final (16 cards) + card power
  (cardpow-final-fit.json). Meerkat Sentry back to its when-hit Embolden (SKNEW1 example), the Ur-Elk is The Border Skirmish's 2nd ally Embolden carrier (65-6).
  Fossils: species of the real animal (unit themes need a family); animal_tags.py names three of them. Unit themes, animal tags, swap suggestions regenerated; mapswap1
  re-pointed to 1 To add item (Fork). Road after (GitHub 49097362758 at 699ab7c7c, 200 games): main 142: 78 in band / 90 within 10 / 12 beyond 20 (before 82 / 90 / 13);
  map means 57-86%, no map under 10% (only the Tutorial's T-4, 5.5%): no boost, no band break. Big moves: The Long Grass easier (15-5 66 -> 84.5, 15-7 38.5 -> 62.5,
  15-3 70 -> 91.5), 25-6 44 -> 66.5, 2-A-5 73.5 -> 56, 9-3 83 -> 66.5. Card power summary (latest read per card): 178 non-owner: 135 ok / 20 strong / 21 weak / 2 unplayed
  (first reads: 110 / 36 / 29 / 2). CHANGELOG entry. Local tests: smoke 7 passed; package set: 6 fail (skspread1 Map 0, level-curve, budget2 (cinder-stoker, alpine-marmot,
  voltwing-bat, glass-frog, red-panda, salp: not this package's cards), faction2 track view, forge-curve FORGE_MEAN_GAIN) pending the CI baseline compare.
- 23:10 tests. CI full unit tier: base 29762c5c4 (run 49097434801) 83 failing; HEAD f7f158e1f (run 49097437279) 103: 22 new, all worked through:
  re-generated (animal-tags, unit-themes, tx taxonomy, obtain maps, swap suggestions), mapswap1 re-pointed (1 To add item), card-matrix golden updated, cardpow1 (12 new cards
  rated with the v3 test + budget fill), bal3 (3 decks to 5+ different cards), content12 (fossil lines distinct: Megalodon 2/1, Mammoth 1/6), and the test-pinned designs
  kept (plan-fixes.json): Nudibranch (CONTENT11), Cape Buffalo (CONTENT13; re-fit 5/16 at Map 27), Fiddler Crab (EN2), Fruit-bat Familiar (FX1206), Sandfish (PALE-DESERT),
  Nautiloid (CONTENT7 unlisted); their roles moved: Weaken -> Sea Hare, Bludgeon -> Armored Mastiff, Cleave -> Fishing Cat, Blind -> Margay; Dung Beetle (Decay, a
  word-only look) off the Tar Pits for the Burying Beetle. Still failing and new: vfxc (Bludgeon on Maps 0-40 has no look yet: a VFX item). Failing as on the base:
  skspread1 (Map 0), level-curve, budget2 (cinder-stoker, alpine-marmot, voltwing-bat, glass-frog, red-panda, salp: unchanged cards), faction2 (track view), forge-curve (gain).
  v3 card power of the new cards: Common Wasp 50.7, Firekeeper 48 ok; Chuckwalla 31.9, Cliff Swallow 28, Mud Dauber 23.1 weak at the budget cap (Masonry idles in the test).
- 23:15 final GitHub runs at 5bba3a529: road measure skmap2-final (200 games) run 49102573130; CI tests run 49102575225.
- 23:25 The Border Skirmish trimmed to 12 new cards (plan-fixes-b.json: Meerkat off its list). New-card counts on 21-40 (cards first listed there / list): 21 14/19, 22 12/14, 23 7/11, 24 19/26, 25 9/13, 26 8/12, 27 12/12, 28 6/11, 29 9/13, 30 6/12, 31 9/14, 32 10/16, 33 9/12, 34 15/15, 35 9/13, 36 10/13, 37 10/14, 38 10/20, 39 13/26, 40 11/27: Maps 21, 24, 34, 39 (SKMAP1's lists + carriers) are over 12 (owner call: trim).
- 23:40 road final (GitHub 49102573130 at 5bba3a529, 200 games): main 142: 79 in band / 90 within 10 / 12 beyond 20 (before 82 / 90 / 13); map means 57-86%; no map under 10% (Tutorial T-4 6%): no boost. Worst maps by mean gap: 9 Caves & Alcoves, 2 Clovermead, 1 Thistlewood, 17 Savanna Reaches.
- 00:30 CI at 5bba3a529 (run 49102575225): 85 failing vs 83 at the base; new: unit-themes (regenerated after, f5c9d03e4), card-matrix (the test-driven fixes changed 13 cards
  after the golden update), fx1207 (passes locally at HEAD: 91/91, a CI timing flake), vfxc (Bludgeon has no look yet). Fixed vs base: tut2, trench.
  Card matrix re-run: 0 failures, 648 diffs (the shown ones all hold one of the 13 cards changed since 11da81d0a), 66 stalemates; golden updated (final; the 11da81d0a
  update is superseded). Left: temp branch skmap2-base on origin (deleting it was refused through the proxy).
- 00:40 card power of the fix cards (cardpow-fixes.json): 6 ok, Sea Hare 63 strong (edge), Margay 44 weak. Summary (latest read per card, 182 non-owner; Nudibranch / Sandfish reads stale, both back to their base design): 138 ok / 21 strong / 21 weak / 2 unplayed (first reads 110 / 36 / 29 / 2). DONE.
