# Agent tools: three small commands on ast-grep (AGENTTOOLS1, 2026-12-14)

One-time per checkout or container: `bash tools/bin/get-ast-grep.sh` (ast-grep, MIT, about 58 MB, into the gitignored `tools/bin/ast-grep/`; nothing in package.json). Measured numbers: `docs/design/agenttools1-2026-12-14.md`.

| You want | Run | Instead of |
|---|---|---|
| The functions about a topic, with their size ("where are pack copies drawn") | `python3 tools/agent/funcs.py --name '(?i)pack' --body '(?i)cop(y\|ies)'` | `grep -i pack \| grep copies` (150+ lines, 5-7k tokens) |
| Who calls F, named by enclosing function and site count | `python3 tools/agent/callers.py F` | grep, then a read per site to find the function |
| Which tests mention or load a topic, ranked, with the run command | `python3 tools/agent/tests_for.py trench` | `grep -rli` over `tests/` (it includes tests not in run-all.sh and gives no order) |

Limits. They list function declarations only: methods, arrow functions and calls through a string or a variable are missed, so a "no match" means "try grep -n". `funcs.py` and `callers.py` take 4-8 s on `arena_app.js` (grep takes 0.05 s); use grep for a plain "where is NAME used" and these when grep is noisy or you need the enclosing function. `tests_for.py` is a text match, not coverage: it can miss a test that reaches the code through another file.

Checked 2026-12-16 (AGENT2-S2): all three run on the cloud box. `/usr/bin/sg` there is the shadow-group command, not ast-grep: the tools call `tools/bin/ast-grep/ast-grep` directly (or `$AST_GREP`). `funcs.py` raises BrokenPipeError when piped into `head`; that is harmless.
