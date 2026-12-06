---
name: hub
description: Use when the Bramblewood Master Hub artifact (five tabs: Actions, Cards, Biomes with Art, VFX, Docs) needs rebuilding, checking or republishing after docs, decisions, cards or effects changed. Builds and checks .hub/ with tools/hub/build.py; the coordinator publishes only the changed files. A release publishes it too (release skill).
---

# Rebuild and check the hub

Hub: https://claude.ai/artifact/45sGJuWwy9T6ocC1D4K99J. Details (sizes, lazy files, caches): `docs/workflows/release.md`, "The hub".

## Build and check
```bash
python3 tools/hub/build.py                 # builds .hub/, then checks; exit 0 is ok
python3 tools/hub/build.py --no-shots      # skip the browser check
python3 tools/hub/build.py --check-only    # re-check an existing .hub/
```
The checks (2026-12-06, HUB5X, HUB6, HUB6b): `index.html` under 1.5 MB (`LIMIT` in `tools/hub/build.py`; the whole `.hub` size is printed), under 495 files (the artifact cap is 511), every view of the five tabs renders text at 1366 px and 390 px, the two framed pages (Effects Lab, VFX Playground) load, the VFX page lists effects and its status filter narrows them, a card detail opens, the search finds results, the five tab buttons sit on one row, the art queue's thumbs are each card's own art and the art-flag hide rule holds (`art-flags-check.json`), no page error. Two builds of the same inputs are byte-identical.

## Sources
- The five tabs, each trimmed in HUB6 (2026-12-06, owner: "a human can only keep track of the most important 1-2 items"): 🎯 Actions (open decisions in Game / Other, the balancing line, the open backlog), 🎴 Cards (the list with search, Map and Skill; Skills and costs: Skill list and Costs and budget), 🗺️ Biomes (rows with first-time skills and road balance; 🌦️ Field premieres, from the game's own map pools and field texts via `card_data.js`; Special monsters; and, fused in by HUB6b (owner 12:27: "Art page and biomes page can be fused"), 🎨 Art queue (your flags and the redo list) and 🏞️ Battlefields picks), ✨ VFX (one page, below), 📖 Docs (project-state, evaluation-protocol, the skill survey, the newest design doc; a doc shows its first two sections, `DOC_KEEP` in `tools/hub/hub5x_data.py` names the two for a doc the owner reads). Old tab ids still open their new home (`ALIAS` in `tools/hub/hub_app.js`).
- ✨ VFX page (HUB6): one list of every effect with three tags and filters on them. Status: existing (in the game), proposed (designed, Lab only, or a moment with no look yet), previous (retired). Type: atmosphere, battlefield, skill effect, attack / hit, creature VFX, text VFX, status effect, field / weather, card look, chip / UI, boss / raid. Date added: the inventory's `added`, else the batch date, else "unknown". Rows come from `tools/hub/vfx_data.py` (effects inventory, chips inventory, Lab idea tabs, FX45, and `docs/design/vfx-proposals-2026-12-06.json`, where new proposals are added: id, name, type, map, one-line note, cost, status, date) and are written to `lazy/vfx.json`. The Effects Lab and VFX Playground open as framed pages from buttons on the page.
- The owner's editors (2026-12-06, HUB5Xb; they write to the hub artifact's database, which the owner's sessions read back): 🎴 Cards → a card → ✏️ Edit (`cardEdits`); 🎴 Cards → Skills and costs → Skill list, 🧮 Cost editor with Apply (`skillCosts`, measured prices from `measuredS`) and Budget constants (`budgetEdits`); 🗺️ Biomes → 👹 Special monsters (`monsterEdits`); 🗺️ Biomes → 🏞️ Battlefields picks (`battlefieldPicks`). The hb and skill-worth tests check they render.
- Dropped by the owner's order (2026-12-06; they stay in the repo): the Visual Library, Skill animations and Chips & FX views, Home, Review, Deck optimizer, Resources, Dialogues, Claude's guide, the Library and its dated history, the full changelog, the old balance dashboards (Balance, Budget, Upgrade costs, Units, Progression, Curves, Difficulty, Decks, Card table, Map cards). Their `*_tab.js` files remain but nothing builds them.
- Lord / Signature (HUB6b): each Biomes row has a "Lord / Signature" entry from `docs/design/skill-classes-2026-12-06.json` (map = the last "Map N" in the skill's `why`); those skills are not in First-time skills.
- Art flags (HUB6b): read from `canonical/cards.json` (`artReview` with an art stamp) plus any row of `tools/hub/live_flags.json` not folded yet; a stamped flag hides once the card's art differs from its stamp, compared with the game's own `artSig` (`as` in `card_data.js`). The redo list is the unstamped rejected cards. A redo card shows its current art, which is still the old creature until it is redone.
- Code: `tools/hub/build_hub.py` (page), `tools/hub/hub5x_data.py` (the panels' data), `tools/hub/card_data.js` (card data read from the built game, needs `index.html` and Chromium). The tabs read `canonical/`, `docs/` (`decisions.json`, `action-items.md`, `CHANGELOG.md`).
- The gitignored `.fxcat` (Effects Lab) cache lives in the main checkout; a worktree finds it there. The Visual Library (`.vislib`) is no longer built into the hub (HUB6). There is no Claude's guide tab, no `.guide-src` and no `--refresh-guide` any more.
- Chips and statuses on the VFX page: `node tools/hub/chips_inventory.js` after chips, statuses or card looks changed (`--check` says if stale); the chip review marks view left the build. Battlefield picks: `tools/hub/pull_battlefield_picks.md`.
- Effects Lab: `python3 tools/effects-lab/build.py` after the game is built (`add-effect` skill).

## Publish (coordinator only)
Artifact tool: `url` of the hub, `root: ".hub"`, `files` as a list of `{path}`. At most 255 files per publish, so send only what changed: usually `index.html`, plus `cards-thumbs.webp` after art changes, `effects.html`, `search-index.json` or the `lazy/*.html` files whose text changed. Files left out are kept. Run `--check-only` before publishing. Supporting HTML pages need their own doctype, charset and viewport (`build_hub.py` adds them).

## Notes
- Chromium over `http://127.0.0.1:<port>/` with `**/gsap.min.js` routed to the repo's `gsap.min.js` (the CDN is blocked here); the build's check does this for you.
- Project docs are nearly full (about 2 MB): write only canonical docs, and prefer replacing over adding.
