# Agent report format (2026-12-16, AGENT2-S2)

One format for every agent's final report to the coordinator. Under 8 lines unless the brief says otherwise.

1. **Verdict line**, first: `SHIP`, `FIX FIRST` or `ASK OWNER` (reviewers) or `DONE` / `PARTIAL` / `FAILED` (builders), then the package id and branch.
2. **What changed**: player-visible first, then tools / docs; file paths, no code unless the exact text matters.
3. **Tests**, one line each: `name: passed N/M`, `failed: <names>`, or `cached` (passed before on identical inputs). Never write "passed" for a run you did not make.
4. **Waits on the owner**: decisions or approvals needed (new owner calls go to `docs/decisions.json`), or `nothing`.

Last line: where the work is (branch, last commit, pushed or not).
