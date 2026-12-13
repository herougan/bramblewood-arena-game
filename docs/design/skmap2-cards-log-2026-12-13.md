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
