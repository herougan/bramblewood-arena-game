---
name: hub
description: Use when the Bramblewood Master Hub artifact (six tabs: Actions, Cards, Biomes, Art, VFX, Docs) needs rebuilding, checking or republishing after docs, decisions, cards or effects changed. Builds and checks .hub/ with tools/hub/build.py; the coordinator publishes only the changed files. A release publishes it too (release skill).
---

# Rebuild and check the hub

Hub: https://claude.ai/artifact/45sGJuWwy9T6ocC1D4K99J. Details (sizes, lazy files, caches): `docs/workflows/release.md`, "The hub".

## Build and check
```bash
python3 tools/hub/build.py                 # builds .hub/, then checks; exit 0 is ok
python3 tools/hub/build.py --no-shots      # skip the browser check
python3 tools/hub/build.py --check-only    # re-check an existing .hub/
```
The checks (2026-12-06, HUB5X): `index.html` under 1.5 MB (`LIMIT` in `tools/hub/build.py`; the whole `.hub` size is printed), under 495 files (the artifact cap is 511), every view of the six tabs renders text at 1366 px and 390 px, the three framed pages load, a card detail opens, the search finds results, the six tab buttons sit on one row, no page error. Two builds of the same inputs are byte-identical.

## Sources
- The six tabs: 🎯 Actions (open decisions, balancing line, open backlog, last 10 changelog entries), 🎴 Cards (the list; the Skills and costs view), 🗺️ Biomes (Maps 0-40 and side maps, progression and difficulty, feelings pointers), 🎨 Art (queue, Battlefields, Visual Library), ✨ VFX (Effects Lab, VFX Playground, skill animations, Chips & FX), 📖 Docs (canonical and newest design / balance docs, including feelings and the progression plan). Old tab ids still open their new home (`ALIAS` in `tools/hub/hub_app.js`).
- The owner's editors (2026-12-06, HUB5Xb; they write to the hub artifact's database, which the owner's sessions read back): 🎴 Cards → a card → ✏️ Edit (`cardEdits`); 🎴 Cards → Skills and costs → Skill list, 🧮 Cost editor with Apply (`skillCosts`, measured prices from `measuredS`) and Budget constants (`budgetEdits`); 🗺️ Biomes → 👹 Special monsters (`monsterEdits`); 🎨 Art → Battlefields picks (`battlefieldPicks`). The hb and skill-worth tests check they render.
- Dropped by the owner's order (2026-12-06; they stay in the repo): Home, Review, Deck optimizer, Resources, Dialogues, Claude's guide, the Library and its dated history, the full changelog, the old balance dashboards (Balance, Budget, Upgrade costs, Units, Progression, Curves, Difficulty, Decks, Card table, Map cards). Their `*_tab.js` files remain but nothing builds them.
- Code: `tools/hub/build_hub.py` (page), `tools/hub/hub5x_data.py` (the panels' data), `tools/hub/card_data.js` (card data read from the built game, needs `index.html` and Chromium). The tabs read `canonical/`, `docs/` (`decisions.json`, `action-items.md`, `CHANGELOG.md`).
- Two gitignored caches live in the main checkout (`.fxcat` Effects Lab, `.vislib` Visual Library); a worktree finds them there. A missing Visual Library falls back to `tools/hub/library-fallback.html`. There is no Claude's guide tab, no `.guide-src` and no `--refresh-guide` any more.
- Chips and FX view: `node tools/hub/chips_inventory.js` after chips, statuses or card looks changed (`--check` says if stale). Owner marks: `tools/hub/pull_chip_review.md`. Battlefield picks: `tools/hub/pull_battlefield_picks.md`.
- Effects Lab: `python3 tools/effects-lab/build.py` after the game is built (`add-effect` skill).

## Publish (coordinator only)
Artifact tool: `url` of the hub, `root: ".hub"`, `files` as a list of `{path}`. At most 255 files per publish, so send only what changed: usually `index.html`, plus `cards-thumbs.webp` after art changes, `effects.html`, `search-index.json` or the `lazy/*.html` files whose text changed. Files left out are kept. Run `--check-only` before publishing. Supporting HTML pages need their own doctype, charset and viewport (`build_hub.py` adds them).

## Notes
- Chromium over `http://127.0.0.1:<port>/` with `**/gsap.min.js` routed to the repo's `gsap.min.js` (the CDN is blocked here); the build's check does this for you.
- Project docs are nearly full (about 2 MB): write only canonical docs, and prefer replacing over adding.
