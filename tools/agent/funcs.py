#!/usr/bin/env python3
"""Which functions are about X? One line per function: file:line name (N lines) (AGENTTOOLS1, 2026-12-14).
Usage: python3 tools/agent/funcs.py [--name REGEX] [--body REGEX] [file ...]   (regexes are Rust syntax, add (?i) for case-insensitive)
Needs tools/bin/get-ast-grep.sh run once. Default file: arena_app.js. Replaces a grep that returns 150+ noisy lines
("grep -i pack | grep copies") with the 5-10 function declarations that match both; read the one you want with Read offset/limit."""
import argparse, json, os, subprocess, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
AG = os.environ.get('AST_GREP') or os.path.join(ROOT, 'tools/bin/ast-grep/ast-grep')
ap = argparse.ArgumentParser(); ap.add_argument('--name'); ap.add_argument('--body'); ap.add_argument('files', nargs='*')
a = ap.parse_args()
if not (a.name or a.body): ap.error('give --name and/or --body')
q = lambda s: "'" + s.replace("'", "''") + "'"
rule = 'id: f\nlanguage: js\nrule:\n  kind: function_declaration\n'
if a.name: rule += f'  has:\n    field: name\n    regex: {q(a.name)}\n'
if a.body: rule += f'  regex: {q(a.body)}\n'
with tempfile.NamedTemporaryFile('w', suffix='.yml', delete=False) as t: t.write(rule)
r = subprocess.run([AG, 'scan', '-r', t.name, '--json=stream'] + (a.files or ['arena_app.js']), cwd=ROOT, capture_output=True, text=True)
os.unlink(t.name)
n = 0
for l in r.stdout.splitlines():
    d = json.loads(l); s, e = d['range']['start']['line'], d['range']['end']['line']
    print(f"{d['file']}:{s+1} {d['text'].split('(')[0].replace('async','').replace('function','').strip()} ({e-s+1} lines)"); n += 1
if not n: print('no function declaration matches (methods and arrow functions are not listed; fall back to grep -n)' + (('\n' + r.stderr[:300]) if r.returncode else ''))
