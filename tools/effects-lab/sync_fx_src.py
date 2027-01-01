#!/usr/bin/env python3
"""Refresh .fxcat/fx-src.js from arena_app.js: every top-level `function name(` / `const name =`
block in fx-src is replaced by the current block of the same name in the game, found by brace
matching (strings, template literals and comments are skipped). Prints what changed.
    python3 tools/effects-lab/sync_fx_src.py [--add fnA,fnB]"""
import re, os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
app = open(os.path.join(ROOT, 'arena_app.js'), encoding='utf-8').read()
fxp = os.path.join(ROOT, '.fxcat', 'fx-src.js')
# 2026-10-17: a fresh checkout has no .fxcat yet; start empty (the --add list fills it)
os.makedirs(os.path.dirname(fxp), exist_ok=True); fx = open(fxp, encoding='utf-8').read() if os.path.exists(fxp) else ''

def block_end(src, i):
    """Index just past the declaration starting at i: its first '{' matched, plus a trailing
    `)();` or `;` for const IIFEs/objects. Skips strings, template literals (with nested ${}) and comments."""
    nl = src.find('\n', i)
    # 2026-10-21 (package LAB2): a table opened with [ on its first line (const HATCH_CRACKS = [ ... ];) is matched on its brackets
    op, cl = '{', '}'
    if '{' not in src[i:nl]:
        # 2026-12-07 (coordinator, lab-errors): or any first line that leaves a [ open (const VFXC_WORDS = [[/poison/i, '#7bd35a'], ... over two lines);
        # cutting it at the newline left fx-src.js a syntax error, so every lifted function went missing in the Lab
        if src[i:nl].rstrip().endswith('[') or src[i:nl].count('[') > src[i:nl].count(']'): op, cl = '[', ']'
        else: return nl  # one-line declaration (e.g. const f = ()=> expr;)
    k = src.index(op, i); stack = []  # 'b' = brace, 't' = inside template-literal text
    while k < len(src):
        c = src[k]
        if stack and stack[-1] == 't':
            if c == '\\': k += 2; continue
            if c == '`': stack.pop()
            elif src.startswith('${', k): stack.append('b'); k += 1
            k += 1; continue
        if c in '"\'':
            k += 1
            while src[k] != c: k += 2 if src[k] == '\\' else 1
        elif c == '`': stack.append('t')
        elif src.startswith('//', k): k = src.index('\n', k)
        elif src.startswith('/*', k): k = src.index('*/', k) + 1
        elif c == op: stack.append('b')
        elif c == cl:
            stack.pop()
            if not stack:
                e = k + 1
                if src.startswith('const', i):
                    m = re.match(r'\)+(?:\(\))?\s*;?|;', src[e:])  # 2027-01-01: + `});` (const bossDropOpts = ()=> ({...}); was cut before its bracket)
                    if m: e += m.end()
                return e
        k += 1
    raise ValueError('unbalanced')

# 2026-12-07 (coordinator, lab-errors): every top-level const (tables, new Map() ...), so a const the game changed is refreshed too
# (VFXD turned `const vfxcLanes = new WeakMap()` into a Map and the Lab kept the WeakMap)
decl = re.compile(r'^(?:function\s+(\w+)\s*\(|const\s+(\w+)\s*=|async function\s+(\w+)\s*\()', re.M)
changed = []
for m in list(decl.finditer(fx))[::-1]:
    name = m.group(1) or m.group(2) or m.group(3)
    try: fe = block_end(fx, m.start())
    except Exception: continue
    am = re.search(r'^(?:async\s+)?(?:function\s+' + name + r'\s*\(|const\s+' + name + r'\s*=)', app, re.M)
    if not am: continue
    try: ae = block_end(app, am.start())
    except Exception as e: print('skip', name, e); continue
    new = app[am.start():ae]
    if new != fx[m.start():fe]:
        fx = fx[:m.start()] + new + fx[fe:]; changed.append(name)
# --add name1,name2: append game functions the lab doesn't have yet.
if '--add' in sys.argv:
    for name in sys.argv[sys.argv.index('--add') + 1].split(','):
        if re.search(r'^(?:async\s+)?(?:function\s+' + name + r'\s*\(|const\s+' + name + r'\s*=)', fx, re.M): continue  # 2026-10-21 (package LAB2): + async (forgeCentreStage was appended again on every build)
        am = re.search(r'^(?:async\s+)?(?:function\s+' + name + r'\s*\(|const\s+' + name + r'\s*=)', app, re.M)
        if not am: print('not found:', name); continue
        fx += '\n' + app[am.start():block_end(app, am.start())] + '\n'; changed.append('+' + name)
open(fxp, 'w', encoding='utf-8').write(fx)
print('updated:', ', '.join(changed[::-1]) or 'nothing')
