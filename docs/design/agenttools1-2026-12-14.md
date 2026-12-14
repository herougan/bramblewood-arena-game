# AGENTTOOLS1: open-source tools for our agents (2026-12-14)

Pain points: `arena_app.js` (71k lines, wrong-region reads), restarts, re-derived context, 2 cores. Hooks, skill checks, queue and resume are in improve1b / improve2 and not repeated. Versions and licences from the registry pages (GitHub API was not reachable from this session). Tokens = characters / 4 of what the agent would read.

## Candidates
| Tool | Licence, updated | Result |
|---|---|---|
| ast-grep (`@ast-grep/cli` 0.51.4) | MIT, 2026-12-12 | Installed, 3 tools built on it. Adopted. |
| c8 12.0.0 (V8 coverage) | ISC, 2026-07-16 | Ran on `tests/trench.js`: 92 s against 28 s plain (3x). Whole suite is 11,148 s of tests, so a per-test coverage map is about 9 hours of 2 cores. Not adopted; fine for one test. |
| code-index-mcp 2.17.1 (MCP server, tree-sitter) | MIT, 2026-07-27 | Installed and driven over MCP. Rejected (below). |
| Serena 2.1.0 (LSP MCP) | GPL-3.0, 2026-10-19 | Not run: needs a JS language server, GPL. |
| jCodeMunch 1.108 | custom "dual-use" licence | Not run: licence is not plain open source. |
| universal-ctags | | Not installable here (apt has no package). |
| claude-mem (npm 17.4.1) | Apache-2.0, 2026-12-13 | Not run: persistent memory overlaps `resume.py` (improve2); the PyPI "claude-mem" is a different project. |
| pytest-testmon | MIT | Python only; our tests are node. Skipped. |

code-index-mcp, as run: indexes 8,964 files; deep index 49 s per session; its schema costs about 2.5k tokens of context; `get_symbol_body` did not find `rollPackCards` or `setDeckSyncState` in `arena_app.js`; line numbers are off by one; search is ripgrep with JSON wrapping (setDeckSyncState: 3,330 chars against 827 for grep). No win over grep, so no MCP config is recommended.

## Measured (my runs, 2026-12-14, one command each)
| Task | Baseline | Tokens | Tool | Tokens | Time (tool) |
|---|---|---|---|---|---|
| A. where pack-opening copies are drawn | `grep -i copies \| grep -i pack`: 153 lines | 7,006 | `funcs.py --name pack --body copies`: 7 functions with sizes (answer: `rollPackCards`, 31 lines) | 82 | 4.6 s |
| A. same | `grep 'function .*Pack'`: 196 lines | 5,118 | same | 82 | |
| B. callers of setDeckSyncState | `grep -n`: 11 sites, no function names | 206 | `callers.py`: cloudPushDecks x1, deckSyncFlush x3, deckSyncPull x5, one top-level site | 62 | 5.6 s |
| B. same | grep + awk "last `function` line": | 104 | same | 62 | |
| C. tests covering the trench | `grep -rli trench tests`: 8+ files, unordered, includes unlisted tests | 71 | `tests_for.py trench`: ranked, only tests in run-all.sh, last run time, run command | 174 | 0.3 s |

Read: A is a real win (60-85x fewer tokens, one call instead of grep plus filtering). B is small (a good awk one-liner nearly ties; the tool is also right for nested functions, and 50x slower in seconds). C costs more tokens than grep; its value is the ranking, the filter to listed tests and the command, not size. Honest limits: function declarations only; text match, not coverage. `arena_app.js` is edited by other agents while I measured (line numbers moved by 13), so compare sizes, not line numbers. `trench.js` failed one check ("right overwhelmed 37%") under c8; unrelated to this package, not investigated.

## Adopted
`tools/bin/get-ast-grep.sh`, `tools/agent/{funcs,callers,tests_for}.py`, guide `docs/guides/agent-tools.md`, pointer line in `token-savings.md`, `CREDITS.md`. No settings change, no MCP.

Sources: npmjs.com/package/@ast-grep/cli, c8, claude-mem, typescript-language-server; pypi.org/project/code-index-mcp, serena-agent, jcodemunch-mcp, pytest-testmon; github.com/ast-grep/ast-grep.
