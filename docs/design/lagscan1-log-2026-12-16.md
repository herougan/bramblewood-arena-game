# LAGSCAN1 log (2026-12-16)
- Start: brief /home/claude/briefs/lagscan1.md; worktree /home/claude/wt-scan, branch lagscan1. Code scan only, no game code changes.
- Decision: parse with acorn (the build already needs it: tools/build/strip_js.js; /opt/npm-tools) in one pass over the AST, not ast-grep (a 32 MB JSON for function nodes alone, and no call-graph / loop context). Heat from a static call graph with name-keyed edges.
- Heat model: first pass chained 3800 of 4776 findings to heat 4-5 through name collisions (go, fit, tick, run) and loop-end callbacks. Fixed: names resolve by scope and only to function declarations / variables (not object keys), per-frame heat reaches 1 call hop, per-tick 2; a rAF callback is a loop only when it reschedules itself. Now 1056 of 3184 at heat 4-5.
- Scan time about 12 s. Test passes; a planted rAF loop in bramblewood-guild.js fails it (3 new ids), reverted.
- Done: tools/perf/lagscan.js, docs/perf/lagscan-2026-12-16.md, docs/perf/lagscan-baseline.json, tests/lagscan1-2026-12-16.js, run-all.sh, CHANGELOG. Not run: smoke (no game code changed; node tests/syntax.js not affected).
