# PREMIER2 log, 2026-12-16

Package PREMIER2: every map on Maps 0-40 (main and side) premieres at least one skill; none overloaded; at most 3 skill suggestions. Measure and propose only (no game code, no card data, no live data). Brief: /home/claude/briefs/premier2.md. Branch premier2 in /home/claude/wt-prem2 (from batch-1023e, SKALIGN1 merged).

Deliverables (tick as done):
- [ ] docs/design/premier2-2026-12-16.md (before / after, moves with reasons, 3 suggestions)
- [ ] canonical/map-skills.premier2-proposal.json (proposed sheet; canonical/map-skills.json untouched)
- [ ] docs/decisions.json PREMIER2-1, PREMIER2-2

## Steps
- Read: brief, canonical/map-skills.json, the premiere code (arena_app.js mapskPremiere 37332, ui19McEarlierSkillKeys 37008, ui28SkillMeet 37105, mapTableSet 11478, mapUnlockNumberOf 5203), tools/skalign/check.js, the hub's skill_premieres (tools/hub/hub5x_data.py), the SKALIGN1 log, decisions SKALIGN1-1/2, SKPREM1-1..3, the PUZZLE1 brief and its scratch pool (/home/claude/puzzle1-scratch/u_ids.json).
- Measure script (scratch, outside the repo): /home/claude/premier2-scratch/extract.js reads the built index.html in Chrome with the game's own functions.
- Measured (page.json from the built index.html of cf6452d20; measure.py): main maps by number, side maps at the number they open after (mapUnlockNumberOf), just after that map. A premiere = a skill a list card carries at its base level there (ui28SkillMeet), met on no earlier list. Main 0-40: none at 0; sheet 2-5 (21 and 24 at 5); panel NEW! tiles up to 6 (24) with the SKALIGN1-2 off-sheet skills. Side maps opening in 0-40 (7): Smugglers' Grotto 8, Mycelium Deep 10, Murgle Mayhem 10 (endless), Sunken Grove 15, Glimmer Depths 21, Deep Dark 21, Volcano Lair 40: no sheet rows, so 0 planned premieres each; first sightings: Grotto Octolash (Signature), Mycelium Poison Barbs + Fire Bolt (both planned later), Glimmer Electricity; the other four none.
- Found: Bombardier Beetle on the Mycelium Deep list shows Fire Bolt (Cinder) at 10, before its Map 19 premiere (side lists are outside tools/skalign/check.js).
- Found: DARK_MAPS (arena_app.js 23341) marks the Grotto, Caves & Alcoves and the Mycelium Deep dark; The Deep Dark's fights are pitch dark. The Sunken Grove's fights all run Swamp Fever 25 (Immunity blocks it: poisonProof, engine 2886).
- Owner table ride-along column (skmap2-owner-table): Earthquake rides along on Map 40, Octolash on 33, Frostbite on 22, Fletcher on 24, Temper on 32.
