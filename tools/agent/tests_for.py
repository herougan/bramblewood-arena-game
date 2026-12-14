#!/usr/bin/env python3
"""Which tests cover X? (AGENTTOOLS1, 2026-12-14). Static, no test is run.
Usage: python3 tools/agent/tests_for.py TERM     (a symbol, a word like trench, or a source file name like bramblewood-trench.js)
Lists tests that (a) mention TERM, or (b) name a source file that defines TERM, only those listed in tests/run-all.sh,
with mention count and last run time, most mentions first, then the exact command to run them."""
import json, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
term = sys.argv[1]; rx = re.compile(re.escape(term), re.I)
listed = open(os.path.join(ROOT, 'tests/run-all.sh')).read()
try: tm = json.load(open(os.path.join(ROOT, 'tests/out/test-timings.json')))
except Exception: tm = {}
defs = set()
if os.path.exists(os.path.join(ROOT, term)): defs.add(term)
else:
    r = subprocess.run(['rg', '-l', '-i', rf'function\s+\w*{re.escape(term)}\w*\s*\(', '--glob', '*.js', '--glob', '!tests/**', '--glob', '!tools/**', '.'], cwd=ROOT, capture_output=True, text=True)
    defs = {os.path.basename(x) for x in r.stdout.split() if not re.search(r'\.[0-9a-f]{10}\.js$', x)}
rows = []
for f in sorted(os.listdir(os.path.join(ROOT, 'tests'))):
    if not f.endswith('.js') or f in ('run.js',) or f'tests/{f}' not in listed: continue
    src = open(os.path.join(ROOT, 'tests', f), errors='ignore').read()
    n = len(rx.findall(src)); named = [d for d in defs if d in src and d != 'arena_app.js']
    if n or named: rows.append((n, f, named, tm.get(f[:-3], 0)))
rows.sort(key=lambda r: (-r[0], r[1]))
print(f'defined in: {", ".join(sorted(defs)) or "(no function named like this)"}')
for n, f, named, t in rows[:15]: print(f'{n:3d} mentions  {f}' + (f'  (names {",".join(named)})' if named and not n else '') + (f'  last {t:.0f}s' if t else ''))
if len(rows) > 15: print(f'... {len(rows)-15} more with fewer mentions')
top = [r[1][:-3] for r in rows if r[0]][:6]
if top: print(f"run: node tests/run.js --only '^({'|'.join(top)})$'   (check names with --list first)")
