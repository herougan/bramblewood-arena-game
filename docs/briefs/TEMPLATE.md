# Brief template (2026-12-14, package HOOKS1)

The report contract is adapted from obra/superpowers' subagent-driven development (MIT; `CREDITS.md`): every agent ends with the same short report, so the coordinator merges without re-reading the work. Copy the part below the line into a new brief and fill in the angle-bracket fields.

---

# <PKG-ID>: <one line: what and why> (owner <date time>: "<his words, a few>")

Run `git merge main` first (while the batch is unpushed). Workflow: `docs/workflows/<file>.md`. Branch: `<branch>`. Keep a log at `<log path>`; if resumed, read it first.

## Items
1. <exact item, with the file it changes>
2. ...

## Files you may touch
<list>. Not: CLAUDE.md, `docs/decisions.json`, `docs/action-items.md`, `docs/CHANGELOG.md` (put your entry text in the report).

## Tests
<the package's new test `tests/<pkg>-<date>.js`, listed in `tests/run-all.sh`>; run `node tests/run.js --smoke` and `--only '<regex>'`.

## Report (this format, under 15 lines)
```
STATUS: DONE | DONE_WITH_CONCERNS | NEEDS_CONTEXT | BLOCKED
Branch / commits: <branch> <short shas>
Files: <changed files, one line>
Tests run: <the runner's lines as printed: passed / failed / cached (cached is never "passed")>
Not run: <checks skipped and why>
Concerns or blocker: <one line each; for NEEDS_CONTEXT the exact question>
Open questions for the owner: <one line each, or none>
CHANGELOG entry: <the text>
```
- **DONE**: every item finished and its tests ran.
- **DONE_WITH_CONCERNS**: finished, but something needs a look before merging (name it).
- **NEEDS_CONTEXT**: stopped; one missing answer, asked as a question.
- **BLOCKED**: cannot finish (a tool, an access, a failing test outside the package); say what would unblock it.

The coordinator keeps one ledger line per package (`<PKG-ID>: <STATUS> <date time>`) in its own log, so a restart resumes at the first package that is not DONE.
