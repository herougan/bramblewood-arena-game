---
name: diagram
description: Use when the owner or a package needs an architecture picture of Bramblewood Arena - services (Vercel, Supabase, GitHub Actions, hub), surfaces (web, desktop, hub, admin, agents), request paths / the API gateway view, use cases (admin vs player), or a workflow / memory diagram. Writes Mermaid in docs/architecture/*.mmd and renders SVG with tools/diagram/render.sh.
---

# Diagrams (IMPROVE-4, 2026-12-14)

## When
A new service, surface, RPC family or workflow changes, or the owner asks "show me how X fits". Not for art or card visuals (art skills) and not for charts of numbers (use the dataviz skill).

## Kinds and the sources of their facts
| Diagram | File | Facts come from |
|---|---|---|
| Services | `docs/architecture/services.mmd` | `vercel.json`, `supabase/migrations/`, `supabase/proposed/functions/`, `.github/workflows/*.yml`, `tools/hub/build.py` |
| Surfaces | `surfaces.mmd` | `electron/`, `arena_template.html` (`view-admin`), `tools/hub/`, `.claude/` |
| Request paths (API gateway) | `request-paths.mmd` | `grep -ohE "\.rpc\('[a-z_0-9]+" arena_app.js`, `.channel(`, auth calls. There is no separate gateway: Supabase REST / RPC + Auth + Realtime play that role |
| Use cases, admin vs player | `use-cases.mmd` | the `.rpc` names, `is_app_admin`, `admin_*` migrations |
| Memory and workflow | `memory-workflow.mmd` | `CLAUDE.md`, `docs/workflows/`, `.claude/skills`, `.claude/agents` |

Say "not found" or mark a box PROPOSED rather than guess (the `verify-fight` Edge Function is proposed, not deployed).

## How
1. Edit or add `docs/architecture/<name>.mmd` (one `%%` line naming the facts' sources at the top).
2. `bash tools/diagram/render.sh [file.mmd]` writes the `.svg` beside it (npx fetches mermaid-cli; uses `/usr/bin/google-chrome` or Playwright's Chromium; no npm dependency is added). Exit 2 = no Chromium: keep the `.mmd` and say so.
3. Look at the SVG (convert with the browser or Read a PNG screenshot) before reporting. Commit both files.

## House style
- Few boxes (about 12 at most); one idea per diagram; split rather than crowd.
- Plain labels, no jargon the owner has not used; two lines at most per box.
- Colours by role, the game's palette: gold `#d9a441` on `#3a2f1e` for ours / player-facing, violet `#8a7fd0` on `#2b2a3a` for outside services, green `#5fb37f` on `#1f3a2b` for GitHub / automation or proposed, red `#d9546e` on `#4a1f2a` for owner gates.
- Dashed arrow = proposed or indirect. Name a key or token, never print one.
