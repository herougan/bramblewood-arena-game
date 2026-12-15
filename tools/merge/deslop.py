#!/usr/bin/env python3
"""Deslop (2026-12-16, AICAP2; the idea from pstack's deslop, see CREDITS.md): list the noise a package branch added, so the merge
removes it before it lands. Advisory: it names candidates, a person or agent decides (docs/workflows/code-quality.md is the rulebook).

    python3 tools/merge/deslop.py <branch>              # what <branch> adds since it left HEAD
    python3 tools/merge/deslop.py --range A..B          # any range, e.g. a merge M: M^1..M
    git diff -U0 A B | python3 tools/merge/deslop.py -  # a diff on stdin

Looks only at added lines of code (.js .py .sh .mjs .cjs; generated files, tests' golden data and docs left out):
  narrate   a comment that says what the next line does ("// loop over the cards", "# now return the result")
  undated   game code: a hunk of 5+ new lines with no dated comment (CLAUDE.md: comments carry a date and the reason)
  dead      commented-out code
  catch     game code and tools: an empty catch / except: pass (it hides the error; fine only around an optional browser feature)
  debug     game code: console.log / debugger left in (tests and tools print on purpose)
  todo      TODO / FIXME / XXX
  unused    a new function nothing else names
  twin      a new function also defined in another file of the same change, in a shared helper module (tests/lib, tools/audit/lib.js,
            tools/lib_bramble.js, tools/pipeline/lib.js) or, for game code, elsewhere in the game: a copy of a helper
Exit 0 always; prints one line per candidate and a count per kind.
"""
import re, subprocess, sys, os, collections

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CODE = re.compile(r'\.(js|mjs|cjs|py|sh)$')
SKIP = re.compile(r'^(index\.html|bramblewood-arena\.html|assets/|docs/|tests/golden/|lang/|canonical/)|\.min\.js$')
SHARED = re.compile(r'^(tests/lib/|tools/audit/lib\.js|tools/lib_bramble\.js|tools/pipeline/lib\.js)')
GAME = lambda f: not re.match(r'(tests|tools|electron|scripts)/', f)
DATE = re.compile(r'20\d\d-\d\d-\d\d')
NARRATE = re.compile(r'^(now |then |first,? |next,? |finally,? |step \d|check (if|whether|that) |get (the|a) |set (the|a) |loop (over|through) |iterate |'
                     r'increment |decrement |return (the|a) |create (the|a|an) |initiali[sz]e |call (the|a) |add (the|a) |update (the|a) |this (function|method|line) )', re.I)
CODEY = re.compile(r'^\s*(const|let|var|if ?\(|for ?\(|while ?\(|return\b|function\b|await\b|import\b|def |print\()|^\s*[\w.$\[\]]+\s*\(.*\)\s*;\s*$|^\s*[\w.$]+\s*=[^=].*;\s*$')
FUNC = re.compile(r'^\s*(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(|^\s*(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>|^\s*def\s+([A-Za-z_]\w*)\s*\(')


def comment_of(line, py):
    s = line.strip()
    if py or s.startswith('#'): return s[1:].strip() if s.startswith('#') and not s.startswith('#!') else None
    if s.startswith('//'): return s[2:].strip()
    if s.startswith('/*') or s.startswith('*'): return s.lstrip('/*').rstrip('*/').strip()
    return None


def added(diff):
    """{file: [(line_no, text, prev_was_comment)]} for added lines"""
    out = collections.defaultdict(list); f = None; n = 0
    for l in diff.splitlines():
        if l.startswith('+++ '): f = l[6:] if l.startswith('+++ b/') else None; continue
        if l.startswith('@@'): n = int(re.search(r'\+(\d+)', l).group(1)); continue
        if f is None or SKIP.search(f) or not CODE.search(f): continue
        if l.startswith('+'): out[f].append((n, l[1:])); n += 1
        elif not l.startswith('-'): n += 1
    return out


def defined_elsewhere(name, rev):   # searched in the tree at rev (works in a sparse worktree): ['file:line', ...]
    r = subprocess.run(['git', '-C', ROOT, 'grep', '-n', '-E', r'(function\s+%s\s*\(|(const|let|var)\s+%s\s*=|def\s+%s\s*\()' % ((re.escape(name),) * 3),
                        rev, '--', '*.js', '*.mjs', '*.cjs', '*.py', ':!index.html', ':!assets/*'], capture_output=True, text=True)
    return [tuple(x.split(':', 3)[1:4]) for x in r.stdout.splitlines()]   # (file, line, text)


def uses(name, rev):
    r = subprocess.run(['git', '-C', ROOT, 'grep', '-c', '-w', name, rev, '--', '*.js', '*.mjs', '*.cjs', '*.py', '*.html', '*.sh', ':!index.html', ':!assets/*'], capture_output=True, text=True)
    return sum(int(x.rsplit(':', 1)[1]) for x in r.stdout.splitlines() if ':' in x)


def scan(diff, rev='HEAD'):
    found = []; add = added(diff); files = set(add)
    for f, lines in add.items():
        py = f.endswith('.py') or f.endswith('.sh'); prev = -9; hunk = []
        def close_hunk():
            if GAME(f) and len(hunk) >= 5 and not any(DATE.search(t) for _, t in hunk): found.append(('undated', f, hunk[0][0], hunk[0][1]))
        for n, t in lines:
            if n != prev + 1: close_hunk(); hunk = []
            hunk.append((n, t)); prev = n
            c = comment_of(t, py)
            if c:
                if NARRATE.search(c) and not DATE.search(c) and len(c) < 70: found.append(('narrate', f, n, t))
                elif CODEY.search(c) and not DATE.search(c): found.append(('dead', f, n, t))
            elif '//' in t and not py and not re.search(r'https?://|\'[^\']*//|"[^"]*//|`[^`]*//', t):
                tail = t.split('//', 1)[1].strip()
                if NARRATE.search(tail) and not DATE.search(tail) and len(tail) < 60: found.append(('narrate', f, n, t))
            if not f.startswith('tests/') and (re.search(r'catch\s*(\(\s*\w*\s*\))?\s*\{\s*\}', t) or re.search(r'except[^:]*:\s*pass\s*$', t)): found.append(('catch', f, n, t))
            if GAME(f) and re.search(r'\bconsole\.log\(|\bdebugger\s*;', t): found.append(('debug', f, n, t))
            if re.search(r'\b(TODO|FIXME|XXX)\b', t): found.append(('todo', f, n, t))
            m = FUNC.match(t)
            if m:
                name = next(g for g in m.groups() if g)
                if len(name) > 3 and name != 'main':   # every Python tool has a main()
                    defs = [d for d in defined_elsewhere(name, rev) if (d[0], d[1]) != (f, str(n))]
                    top = lambda d: re.match(r'(async\s+)?function\s', d[2])   # a top-level function of the one-page game: a second one clashes
                    twin = ['%s:%s' % d[:2] for d in defs if any(str(k) == d[1] for k, _ in add.get(d[0], [])) or SHARED.match(d[0])
                            or (GAME(f) and GAME(d[0]) and top(d) and re.match(r'(async\s+)?function\s', t))]
                    if twin: found.append(('twin', f, n, t.strip()[:80] + '   <- also ' + '; '.join(twin)[:120]))
                    elif not defs and uses(name, rev) <= 1: found.append(('unused', f, n, t))
        close_hunk()
    return found


def main():
    a = sys.argv[1:]
    if not a: sys.exit(__doc__)
    rev = 'HEAD'
    if a[0] == '-': diff = sys.stdin.read()
    elif a[0] == '--range': x, rev = a[1].split('..'); diff = subprocess.run(['git', '-C', ROOT, 'diff', '-U0', x, rev], capture_output=True, text=True).stdout
    else: rev = a[0]; diff = subprocess.run(['git', '-C', ROOT, 'diff', '-U0', 'HEAD...' + rev], capture_output=True, text=True).stdout
    found = scan(diff, rev); kinds = collections.Counter(k for k, *_ in found)
    for k, f, n, t in sorted(found, key=lambda x: (x[0], x[1], x[2])): print('%-8s %s:%d  %s' % (k, f, n, t.strip()[:150]))
    print('deslop: %d candidates%s' % (len(found), (' (' + ', '.join('%s %d' % kv for kv in sorted(kinds.items())) + ')') if found else ''))


if __name__ == '__main__':
    main()
