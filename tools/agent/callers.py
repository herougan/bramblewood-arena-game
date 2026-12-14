#!/usr/bin/env python3
"""Who calls NAME? Compact answer: the innermost enclosing function of every call site (AGENTTOOLS1, 2026-12-14).
Uses ast-grep (tools/bin/get-ast-grep.sh installs it). Usage: python3 tools/agent/callers.py NAME [file ...]
Default files: arena_app.js bramblewood-*.js. Output: one line per calling function with its call-site count, then
top-level sites. A site inside a nested arrow/anonymous function is credited to the nearest named function declaration."""
import json, subprocess, sys, os, glob, collections
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
AG = os.environ.get('AST_GREP') or next((p for p in [os.path.join(ROOT, 'tools/bin/ast-grep/ast-grep')] if os.path.exists(p)), 'ast-grep')
name = sys.argv[1]
files = sys.argv[2:] or [os.path.join(ROOT, f) for f in ['arena_app.js'] + sorted(glob.glob(os.path.join(ROOT, 'bramblewood-*.js')))]
files = [os.path.relpath(f, ROOT) if os.path.isabs(f) else f for f in files]
files = [f for f in files if name in open(os.path.join(ROOT, f), errors='ignore').read()]  # only files that mention it
if not files: print('no file mentions', name); sys.exit(0)
def run(args):
    r = subprocess.run([AG] + args + files, cwd=ROOT, capture_output=True, text=True)
    return [json.loads(l) for l in r.stdout.splitlines() if l.strip()]
sites = run(['run', '-l', 'js', '-p', name + '($$$)', '--json=stream'])
rule = 'id: f\nlanguage: js\nrule:\n  kind: function_declaration\n  has:\n    pattern: ' + name + '($$$)\n    stopBy: end\n'
funcs = run(['scan', '--inline-rules', rule, '--json=stream'])
byfile = collections.defaultdict(list)
for f in funcs:
    n = f['text'].split('(')[0].replace('async', '').replace('function', '').replace('*', '').strip()
    byfile[f['file']].append((f['range']['start']['line'], f['range']['end']['line'], n))
out = collections.OrderedDict(); top = []
for s in sites:
    L = s['range']['start']['line']
    c = [x for x in byfile[s['file']] if x[0] <= L <= x[1]]
    if c:
        x = min(c, key=lambda x: x[1] - x[0]); out.setdefault((s['file'], x[0] + 1, x[2]), []).append(L + 1)
    else: top.append((s['file'], L + 1))
for (f, l, n), ls in out.items(): print(f'{f}:{l} {n}  x{len(ls)} (lines {",".join(map(str, ls))})')
for f, l in top: print(f'{f}:{l} (top level / not in a function declaration)')
if not sites: print('no call sites found (also try: rg -n NAME; it may be called as a method, by string, or in HTML)')
