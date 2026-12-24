# LABDOD1-ART: art for the six Expedition activities (~10 candidates each, one picked)
Owner 12-25 03:12: "For examp, what is DoD for lab? Alot indeed. Art, 10~ possible choices." Brief it splits from: /home/claude/briefs/labdod1.md item 4.
Matrix rows X4-X9 Art (and X14 twist, X12 missions icons if time): /home/claude/briefs/dod-matrix.md. Today: emoji only (`EXP_ICON`, `EXP_OPT_ICON` in arena_app.js EXPASYNC5L / ROGUE2_UI region).
**Agent:** art-director (art-scene / art-icon / art-field skills for sizes, prompts and the qa gate). **Touches arena_app.js:** no for the boards; the import (a small `EXP_ART` map + CSS) is a separate small step in the arena_app lane after EXUI1, or folded into EXUI1. Free to run now. Never buy credits: existing art first, new generations only within free / remaining credits; banned prompt words per CLAUDE.md.
## Do
1. Per activity (Laboratory, Forge, Altar, Campfire, Shop / Old Cinder, Temple): ~10 candidates as design-canvas boards (/home/claude/d6canvas/l/, rules in /home/claude/briefs/design5-common.md): a scene band or a header picture plus the activity icon at 48 px, shown on today's activity screen at 390 and 1366. Sources first: art/scenes, art/battlefields, art/fields, art/areas, art/forge/forge.webp, art/npc, art/portraits, card portraits (art/cards/riverside-peddler.png for the Shop).
2. Name your pick per activity and why (palette, legibility at 390, house style docs/style-guideline.md); write the picks into a decision (DONE, <100 words) for the owner to reverse.
3. Any new image passes tools/art/qa.py; list new files and the credits used.
## Done looks like
~60 boards + a boards.json for the coordinator to publish; the picks named; Art cells X4-X9 move to P (D once imported and shown in the game with shots).
