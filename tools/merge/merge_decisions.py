#!/usr/bin/env python3
"""docs/decisions.json for merge_pkg.sh (2026-12-25, UISWARM1: every page branch adds decisions, so every merge conflicted here).
With a conflict: ours, plus the branch's new decisions at the top, plus the branch's edits to decisions we did not touch; the same decision edited on
both sides stops the merge (exit 1). Always: a decision filed under "rules" by mistake moves to "items"."""
import json, re, subprocess, sys
P = 'docs/decisions.json'
blob = lambda n: json.loads(subprocess.run(['git', 'show', f':{n}:{P}'], capture_output=True, text=True, check=True).stdout)

def rows(d):  # id -> decision, wherever it was filed
    return {x['id']: x for k in ('items', 'rules') for x in d.get(k, []) if isinstance(x, dict) and 'id' in x}

if subprocess.run(['git', 'ls-files', '-u', '--', P], capture_output=True, text=True).stdout:
    base, d, theirs = (blob(n) for n in (1, 2, 3))
    b, ours = rows(base), rows(d)
    clash = [i for i, x in rows(theirs).items() if i in ours and x != ours[i] and x != b.get(i) and ours[i] != b.get(i)]
    if clash: sys.exit('decided differently on both sides: ' + ', '.join(clash))
    new = [x for i, x in rows(theirs).items() if i not in ours and i not in b]
    for i, x in rows(theirs).items():
        if i in ours and x != ours[i] and x != b.get(i): ours[i].clear(); ours[i].update(x)
    d['items'] = new + d['items']
    d['rules'] += [r for r in theirs['rules'] if r not in base['rules'] and r not in d['rules'] and not (isinstance(r, dict) and 'id' in r)]
else:
    d = json.load(open(P, encoding='utf-8'))
stray = [r for r in d['rules'] if isinstance(r, dict) and 'id' in r]
d['items'] = stray + d['items']; d['rules'] = [r for r in d['rules'] if r not in stray]
one = lambda v: json.dumps({'id': v['id'], **v} if isinstance(v, dict) and 'id' in v else v, ensure_ascii=False)  # id first, one row per line
out = '{\n' + ',\n'.join(f'  {one(k)}: ' + ('[\n' + ',\n'.join('    ' + one(x) for x in v) + '\n  ]' if isinstance(v, list) else one(v)) for k, v in d.items()) + '\n}\n'
if open(P, encoding='utf-8').read() != out: open(P, 'w', encoding='utf-8').write(out)
