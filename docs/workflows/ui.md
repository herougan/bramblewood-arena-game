# Workflow: UI and frontend

For screens, layout, the deck editor, Codex, Forge, map, raid UI, filters, animation and CSS.

## Files you need
- `arena_app.js` (UI and meta-game) and `arena_template.html` (CSS). Find the region in `docs/code-map.md` first, then `grep -n`.
- Texts: every player-facing string is a TX key in `bramblewood-texts.js`, translated in `lang/<code>.json`. Literal UI strings in `arena_app.js` go in `lang/ui/<code>.json`. `tests/i18n-ui-2026-10-18.js` fails on stale rows.
- Style: `docs/style-guideline.md`. Effects and perf guardrails: `docs/skills/bramblewood-effect.md`.

## How to work
- Phone (390) and desktop (1366) both matter. Check both with `python3 tools/shot.py --screen <name>` (or `--js "<call that opens it>"`), and view the PNGs.
- Keep edits inside a named, dated block where you can (`// 2026-10-21 (package XX): reason`). Small call-site edits are marked the same way.
- New texts: `python3 tools/i18n_add.py <table>` (TOOLS1, docs/guides/i18n.md). After text edits by hand, run `python3 tools/text/keyify.py && python3 tools/text/export_texts.py`.
  - **Warning (2026-10-21, package AR):** keyify.py deletes TX keys that the game looks up by building their names (e.g. `'ui.tf-' + name`, `'ui.fog-row-' + k`). Always check `git diff bramblewood-texts.js` after running it, and restore any key it dropped.
- Labels leave out what their position already says. Confirmations are on-page (tap twice), never browser dialogs.
- **The map and the UI sit in separate chunks (owner 2026-12-17 20:50).** Owner: "The map is slightly blocked by the UI. I think make it rule to separate both of them in chunks."
- **Icons and the frequent flow, not text-chip walls (owner 2026-12-18 01:11, UIFILTER1-1).** Owner: "when I see our way of filtering etc - which contains lots of bubbles of text - it looks like AI slop ... Maybe iconography is the key, and also knowing the 'flow'. less used flows will be deemphasized from the real estate." Filters, sorts and options: a few icon buttons (aria-label, label on hover / long press), one primary control visible, the rest in a filter sheet; no row of more than 3 text chips. Each screen names its frequent flow, which gets the space; rare flows go behind an overflow or sheet.
  - On the conquest map (and any map-like view), bars and panels own their own bands. The map's playable area starts and ends inside what is left, so no node, path or map label ever sits under a bar, a tab row or a floating button.
  - Check it at 390 and 1366 by listing every node's box against every bar's box; a test does this (MAPUI1).

## How the game says things (owner, 2026-10-22: "dont ever write rank B. it should be an emblem")
- **Ranks are always the hex emblem** (`.rank-hex rank-<R>`: `<span class="rank-hex rank-B"><i></i><b>B</b></span>`), never the words "rank B" or "B+". The rule covers fight panels, rewards, drops, results and tooltips. Screen-reader text may still say it (`aria-label`).
- **Chances are one short line of icons and numbers**, for example `Possible drops: 🥚 2% · 🃏 7%`, with the rank emblem placed after the drop it gates.
- Resources keep their own icons (Maple Leaves, Lumber and so on); cards show as cards, not as name pills.

## Checks
- Run the build and `node --check arena_app.js`, then `node tests/run.js --smoke`.
- Then the area's tests: `node tests/run.js --only '<area>'`, plus that area's e2e script in `tests/e2e/` when interaction changed.
- `tests/game-texts.js` times out when the machine is loaded. If it does, run `python3 tools/text/selftest.py` on its own.

## Done when
**A page passes `tools/ui/polish_check.py <screen>` before it goes to review** (`docs/polish-bar.md`, level 2; POLISHBAR1, 2026-12-25).

Shots at both widths have been viewed, the texts are translated, there is a CHANGELOG entry, and screenshots that are worth keeping are in `docs/screens/<pkg>/` as WebP (`python3 tools/shot.py ... --out docs/screens/<pkg>`; `docs/screens/README.md`).

- 2026-12-14 (UITOOLS1): for any new screen or redesign, follow `.claude/skills/ui-craft/SKILL.md` and run `python3 tools/ui/detect.py` and `python3 tools/ui/squint.py` on the screenshots before showing the owner.
