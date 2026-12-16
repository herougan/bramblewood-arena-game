# SAVEFAST1 log (2026-12-16)

Objective B6 (docs/smart-objectives.md): server calls p95 <= 500 ms, no UI wait on a save.
Brief: /home/claude/briefs/savefast1.md. Branch savefast1 (from batch-1023e), worktree /home/claude/wt-save.
Read-only on live data; SQL goes to supabase/proposed/ and waits for the owner's "apply it".

## Steps
- [ ] 1. Find why (RLS, functions, indexes, request shapes, cold starts)
- [ ] 2. Client fixes (no UI wait on save, batch / debounce reads, cache card_overrides, columns)
- [ ] 3. SQL proposal tested on a local Postgres, before / after plans
- [ ] Tests, CHANGELOG, report

## Notes
