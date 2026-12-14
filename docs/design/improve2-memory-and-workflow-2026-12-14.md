# IMPROVE-2: memory and a semi-agentic workflow (2026-12-14)

Diagrams (SVG beside each source): [services](../architecture/services.svg), [surfaces](../architecture/surfaces.svg), [request paths / API gateway view](../architecture/request-paths.svg), [use cases admin vs player](../architecture/use-cases.svg), [memory and workflow](../architecture/memory-workflow.svg). The skill: `.claude/skills/diagram/SKILL.md`; render with `bash tools/diagram/render.sh`.

## (a) Memory

**Where each fact lives today**
| Kind | Home | Lasts |
|---|---|---|
| Rules, owner standing permissions | `CLAUDE.md` | permanent, read every session |
| Backlog and status | `docs/action-items.md` | long, edited by hand |
| Owner calls | `docs/decisions.json` (`decisions.md` generated) | permanent |
| Settled rules | `docs/project-state.md` | permanent, can lag the engine |
| What shipped | `docs/CHANGELOG.md`, git history | permanent |
| In-flight work: the brief | `/home/claude/briefs/*.md`, outside the repo | lost if the machine is |
| In-flight work: the log | per-package logs and scratch under `/home/claude` (not found as one convention in the repo) | until cleaned |
| Design docs | `docs/*-2026-10-*.md` snapshots, `docs/design/` | go stale by design |
| Design docs in the claude.ai Project | 95 docs, copies of repo docs | each write clears every chat's cache |

**What matters most (rank)**
1. Owner decisions and standing permissions (`decisions.json`, `CLAUDE.md`): losing one repeats a question or breaks a gate.
2. Live work state: which packages run, on which branch, with what brief.
3. Canonical data (`canonical/cards.json`, engine): already safe in git.
4. Backlog and status.
5. Dated design docs: history only.

**Stale or duplicated**: `MASTER.md` (retired); the Project's doc copies versus the repo; `docs/action-items.md` status versus what git shows merged; dated balance numbers quoted in several docs; briefs and the overnight queue exist only as loose files, so a restart loses "what was running".

**Proposals (all "dumb" automation, no model needed)**
| # | Proposal | File / tool | Cost |
|---|---|---|---|
| 1 | Briefs and queue move into the repo, one row per package with status and log path | `docs/queue.md` (or `.json`) plus a copy of each brief in `docs/briefs/` | small |
| 2 | "Resume from logs": read the queue, check each package's branch and log, print what to restart | `tools/ops/resume.py` | small |
| 3 | A check that every running package has a log and every log a queue row | inside `resume.py` (exit 1 on a gap) | small |
| 4 | Stale-doc check: list docs older than N days that `CLAUDE.md` or the hub link to, and canonical docs older than their source file (`project-state.md` vs `bramblewood-engine.js`) | `tools/ops/stale_docs.py`, run by the hub build | small |
| 5 | Generated "state of the work" page: queue, last 10 CHANGELOG lines, open decisions, failing tests, in one file | `tools/ops/state.py` writes `docs/state.md`, shown in the hub Actions tab | medium |
| 6 | Decision-id checker: every `D-xxx` cited in docs and code comments exists in `decisions.json` | `tools/ops/decision_refs.py` | small |
| 7 | Copy the settled `docs/` list into the Project only when `START-HERE.md` changes (fewer cache clears) | rule in `docs/workflows/release.md` | small |
| 8 | Weekly job on GitHub Actions: runs 4 and 6 and opens an issue on failure | `.github/workflows/memory-check.yml` | medium |

## (b) A semi-agentic workflow

**Today** (see the memory-workflow diagram): the owner speaks, the coordinator chat writes a brief file, a package agent works in a worktree, `package-reviewer` / `interrogate` read it, `merge-and-test` merges on the batch branch, and the owner approves releases. Between steps the coordinator is the only thing that remembers; a server restart or a closed chat drops the thread. The tests also run off-machine (`tests.yml` on every batch-branch push; `road-measure.yml` on main).

**Proposed**
- **Package queue** (proposal 1): the owner's "continue" reads the next queued row, not a chat's memory.
- **Auto-resume after a restart**: on session start the coordinator runs `resume.py` first; it lists packages with a branch but no merge and no live process, and restarts them with the same brief.
- **Scheduled check-ins**: a scheduled task (the platform's scheduled tasks, not cron on the box) runs `resume.py` and `stale_docs.py` each morning and posts a 5-line status; it never merges or releases.
- **Review gates stay automatic**: every finished package goes through `package-reviewer`; engine, balance or text packages also through `interrogate`; the verdict is written into the package log.
- **Review block in the hub**: the existing hub review tab (`tools/hub/review_block.py`) shows each package's diff stat, reviewer verdict and test line, so the owner reads one page.
- **Owner gates unchanged**: releases (push to `main`), owner decisions, and live Supabase writes other than the standing fold / flag permission stay with the owner's "apply it". Nothing here pushes, deploys or writes to Supabase.

## Top 5 to do first
1. Queue file in the repo (1). 2. `resume.py` with the log check (2, 3). 3. Stale-doc check in the hub build (4). 4. Morning scheduled check-in. 5. Hub review block fed from the package log.

## Owner decisions
- Brief and queue files in the repo (public repo: no tokens in them) or kept private outside it?
- Scheduled morning check-in: yes or no?
