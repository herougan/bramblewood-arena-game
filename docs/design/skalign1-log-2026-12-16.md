# SKALIGN1 log (2026-12-16)
- Checker tools/skalign/check.js: per main map, sheet = mapTableSet (MAP_FOCUS_SKILLS, derived from canonical/map-skills.json featured), carried = ui19McSkillRows + ui28SkillMeet, premier = first map whose sheet row has the skill.
- Result before: Maps 0-20 all complete except Map 16: Fork (no carrier; only test-skill-swipe). Skills carried before their premier map: none.
- Fix: Pronghorn (pronghorn-racer, Map 16 list, not an owner card) + Fork; refit 2/8 -> 1/6 (84% of N), level table regenerated (tools/lvl10): 1/8 at Level 1, Swift unlocks at Level 4.
- Note: the owner's screenshot "Suggest New" tiles (Embolden, Pack, Petrify...) on a map are SKILL_RECS recommendations (ui24McRecs), not sheet skills; the sheet is complete on Maps 0-20. If his live panel shows "to add" tiles, live mapFocusCfg / card_overrides differ from canonical (not readable here).
- After: checker 0 missing, 0 before (21 maps).
