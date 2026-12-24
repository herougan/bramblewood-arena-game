# NAME2: the basic name back on every first sighting
Owner 12-06 03:04 (verbatim): "Firstly, the first time you see each creature, please use its basic name! Save the advanced names for repeat animals." Rule and tool: docs/design/name1-2026-12-06.md (5 lines), tools/name1_2026_12_06.js, data docs/design/name1-2026-12-06.json.
Matrix row S1 Rules / Texts / Tests: /home/claude/briefs/dod-matrix.md. Evidence: tests/name1-2026-12-06.js fails (12-24 CI list; TESTDEBT5-B8 / TESTDEBT4-B26): 39 first sightings moved with MAPRM2 / MAPSK3 / the map order (field-mouse -> land-tiller, dolphin-knight -> river-dolphin, rock-pool-starfish -> crown-of-thorns-star, common-wasp new ...).
**Agent:** card-data-editor (cheaper model). **Touches arena_app.js:** no (canonical/cards.json, lang/cards/<code>.json x12, lang/<code>.json if a name is a UI key, docs/design/name1-2026-12-06.json). Runs after gd4kit merges (it may touch cards.json); before JUNIOR1-FACTION3. Workflow docs/workflows/card-data.md. Common rules: /home/claude/briefs/_common.md (worktree /home/claude/wt-name2, branch name2).
## Do
1. Re-run the NAME1 pass on today's map lists: the plain name moves to the new first card; the old first card takes its advanced name (or a real species name); owner-set names stay (kept list); names stay unique; ids never change; creatorNote "2026-12-25 (NAME2): first sighting of <creature>; was <old>".
2. Where CARDNAME1's guide (docs/design/cardname1-2026-12-25.md, rule 1: at most two words, 18 letters, animal last) and NAME1 agree, prefer the guide's form for new advanced names; don't rename anything else (CARDNAME1-1 is YET).
3. 12 card-name packs: translate the new names (drafts for tl / ta / ja / ko are fine, say so).
## Tests
name1, i18n-cards, card-pass, skalign / premier checks that read names, smoke.
## Done looks like
name1 passing fresh; the renamed list in docs/design/name1-2026-12-06.json (a NAME2 section); CHANGELOG; TESTDEBT5-B8 ticked.
