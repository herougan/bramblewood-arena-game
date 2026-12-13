---
name: retro
description: Use when the owner says "retro", or after a finished batch or a long day. Looks back at what shipped, what broke and what the owner had to correct; a correction made twice becomes a test, a tool check or a workflow line. Writes a few lines into docs/action-items.md.
---

# Retro

Idea adapted from gstack's `retro` and pstack's `correct` (see `CREDITS.md`). Short on purpose: facts first, then one change that stops a repeat.

## 1. Facts (from git and files only)
- Shipped: `git log --oneline --since="<last retro or 1 day ago>"`, and the CHANGELOG entries since then (package ids).
- Broke: tests that failed in the batch (`tests/.last-failures.txt`, the runner's lines), reverts, hotfix commits, fixes the next batch had to make.
- Busy files: `git log --since=... --name-only --format= | sort | uniq -c | sort -rn | head`.

## 2. Owner corrections
Look in the owner's messages in `docs/action-items.md` (history), dated owner lines in `CLAUDE.md`, and `docs/decisions.json`. List each correction in one line. Mark any that came **twice** (same kind of mistake, two dates).

## 3. Fix the class, not the instance
For each correction made twice, pick the first that works and name it:
1. a test or a check in a tool (`tests/`, `tools/`) whose message names the fix;
2. a line in a workflow (`docs/workflows/<file>.md`);
3. a line in `CLAUDE.md`, last, and only with the owner's yes (never edit it in a retro).
Say which file, in one line. Do not build it in the retro; add it as an item.

## 4. Output
Add 3-6 lines under the right section of `docs/action-items.md` (`grep -n "^## " docs/action-items.md`), each: `RETRO <date>: <what>, <file or tool to change>`. Nothing else is saved.

Report in CLAUDE.md's layout: the boxed "Top of mind" and "Roadmap" blocks, then at most 10 lines: shipped, broke, corrected twice (with the proposed check), what runs next. End with the balancing status line.

Never: blame a person, rewrite old CHANGELOG entries, change `CLAUDE.md`, or list a "lesson" with no file to change.
