---
name: continue
description: Use when the owner says "continue" (or "keep going"): the default Bramblewood Arena work plan, background CPU use, the roadmap step and the short report format.
---

# "Continue": the default plan (owner 2026-11-28 12:20)

"Every time I say continue, it's to make the game better and keep you not idle while I design."

## Why now
We are redesigning cards so they are much more **strategic, diverse and fun**. Maps 0-20 exist to explore the whole design space we created, give players the options they imagine in a card game, and show what is lacking.

## Roadmap step (name it in every report)
Prototype → **Balance (now)** → Content and polish → Closed playtest → Post on user-testing forums → Open beta → Launch.

## Default work, one code agent at a time (docs-only and tools-only agents may run beside it)
Each track works in layers: a strategy pass first (a short design doc + owner decisions), then agents dig deeper and build.
1. **Effects (VFX):** skill, trigger, field and boss effects; card art (living art); GIFs for the owner.
2. **Skills (gameplay):** the ladder, On Death, reactive "protect this turn" answers, archetypes and the roles cards fill (engines, value over time, immediate pressure).
3. **Personalisation:** foil treatments, special animations, skins (static / moving lines / animated), tribe flourishes (a Swarm of Ants makes this, a Swarm of birds makes that).
4. **Card design passes:** cards that are dull, duplicate, or a glass cannon / wall only by stat fit.
5. **Also:** CPU play quality, onboarding and tutorial clarity, performance, test robustness, accessibility and translations, new species (art through the `pixellab-pull` skill), open owner decisions waiting on a build.
Never: purchases; live database writes without "apply it". (The 11-27 11:22 pause on map-list, pack, Special and reward changes was lifted 2026-12-17 08:22: "27 Nov - no pause -> continue".)

## Research first (owner 2026-12-30 17:40)
"Always seek assistance online and not trust the pure LLM results ... bolster their repository of specific knowledge/context before attempting the given task." Every package starts with its file in `docs/knowledge/` (README there: sources with links, what failed for others, what it means for us). No file, no build. The brief names it. The owner also said: search the register for the greater items, don't let them go, and make the calls.

## Always: one look at the game's visuals and one at a page (owner 2026-12-30 15:23)
"When continuing, by default, always consider possible gameplay visual improvements and overall UI improvements (of any page) ... develop and improve skills, then always show that you refer to (a) best-in-bred examples and (b) top principles, explicitly labelled with names."
- **Each "continue"** picks one gameplay visual (hits, spawns, fields, bosses, card looks) and one page that has waited longest since its last look, and puts them in the work list beside the current packages. Small ones are built at once, big ones become a package.
- **Judge with evidence:** `tools/shot.py` pictures at 390 and 1366, `tools/ui/squint.py`, `tools/ui/detect.py`, `tools/ui/polish_check.py`, a frame-rate check for effects. Score before and after with the ui-craft rubric.
- **Name the references:** `.claude/skills/ui-craft/references.md`. Every such change carries `Refers to: (a) <game> · (b) <principle>` in its brief, CHANGELOG line and report.
- **Improve the skill** that was used: one dated lesson or a new reference row per package.

## When everything is clear: bigger items, and items that waited on the owner (owner 2026-12-16 23:51)
"if everything's clear, start working on bigger items, or items you thought needed me, but after processing, you decide, can be worked on, on you alone. I can make certain decisions or calls, or even do "apply its". But actually, you can change almost everything. It will go by me in the end anyway. For example, the cards - i will reject the art, or I will redesign a card to suit my tastes, or change out a card if I really dont like a card. (something about the name or the art for example)"
- **Clear** means: no stale queue row, no owner ask left unstarted, a free slot. Then don't idle on small items. Take a bigger item (story and talking characters, sound and music, VFX / 3D, the Village, new modes) or an item marked as waiting on the owner: YET rows in `docs/decisions.json`, "waiting on you" lines in `docs/action-items.md`.
- **Process each waiting item, then decide whether you can do it alone.** Most items qualify: card designs and card choices, art, names, skills and their wording, texts, UI, economy, modes. He reviews at the end; he can reject the art, redesign a card or swap it out.
- **Record each call** in `docs/decisions.json` as DONE: "Claude decided (owner 12-16 23:51)", plus the reason. List it in the next report under **Decided for you**, one line each, so he can reverse it.
- **Keep it easy to undo:** work on a branch, go through the usual review, merge and release, and keep the old version in git. His rejection is then a one-step revert.
- **Still his**, whatever this section says:
  - CLAUDE.md's hard rules: purchases; accounts, passwords and tokens; his email; live database writes beyond the standing clears, folds and flags (schema, RLS / auth, player data, currencies and rewards still wait for his "apply it");
  - releases outside his window;
  - any step that cannot be undone, such as deleting his files.

## Background CPU when otherwise idle (one job at a time, sharded, commit progress)
- A full road measure after any rule or card change (25 min; docs/workflows/balance.md).
- Skill and card simulations: card power ratings (tools/card_balance.js --resume), skill worth.
- The resource-skill bench (RESBENCH): test decks A-0 ... A-n.
- New robust tests for anything a package changed.

## Report format (short)
- One line per finished thing, player-visible first.
- Interruptions in one line ("Server stopped 5 hours ago."), no list of what is left.
- **Where we are:** roadmap step + the road in one line (e.g. "Balance: road 180/208 in band").
- Questions only when the owner must decide.

## Start of a turn, check-ins and restarts (2026-12-15, AGENT2)
The queue, not a chat's memory, says what runs: `docs/queue.json` (main checkout), edited with `tools/agent/queue.py` (add / start / done / review / status).
1. `python3 tools/agent/resume.py`: every `running` row whose log has not moved for 15 min and has no process in its worktree, with the text to resume it; send that text with SendMessage to the row's agent (no agent id: start a new agent with it, then `queue.py start <ID> --agent <id>`). Exit 1 = a running row without a log.
2. `python3 tools/agent/queue.py status`: what is queued and running; start the next queued row if nothing of its kind runs.
3. `python3 tools/agent/disk.py --need 3`; below it, `disk.py` (report) and `disk.py --clean`.
Every new package: `queue.py add <ID> --branch <b> --worktree <dir> --brief <brief outside the repo> --log docs/design/<id>-log-<date>.md`, then `start` when its agent starts, `review` with the reviewer's verdict, `done` after the merge.
The 2-hour check-in (send_later) carries no hand-written list; its message is:
> Check-in: run `python3 tools/agent/resume.py` and `python3 tools/agent/queue.py status`; resume every stale row with the text resume.py prints, start the next queued row if its slot is free, run `python3 tools/agent/disk.py --need 3`, then continue (the continue skill). Never merge, release or write live data from a check-in. Schedule the next check-in in 2 hours with this same message.
