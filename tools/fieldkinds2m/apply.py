#!/usr/bin/env python3
# 2026-12-18 (package FIELDKINDS2-M, owner 12-18 "asymetric symetric effects AND complete asymetric effects"): writes a field-kinds placement
# (docs/balance/fieldkinds2m/placement.json: per map the catalogue ids of bramblewood-engine.js FIELD_KINDS and its fights) into
# canonical/map-fields.json as each listed fight's rules.fieldKinds, and adds 'fieldKinds' to the file's keys (a listed fight clears it from its
# node). arena_app.js fightRules already copies a listed fight's rules, so no app change is needed. Fights the file does not list (challenge
# skirmishes m2-c1 / m3-c1, side maps) get none.
# 2026-12-18 (package FIELDKINDS2, owner picked A, FIELDKINDS2-1): tools/field3_apply.py calls place() as its last step, so the placement is part of
# map-fields.json; this file's --check (tests/fieldkinds2-2026-12-18.js) says the live file carries placement.json exactly.
# An entry's byFight {nodeKey: [ids]} gives those fights their own list (after the map's). A map may also have several entries: they apply in order, so a later entry naming fights overrides those fights (fieldKinds [] = none there).
# Usage: python3 tools/fieldkinds2m/apply.py [--placement=<file>] [--clear] [--check]
#   --clear: take every fieldKinds out; --check: exit 1 if the file on disk differs from the placement applied.
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'canonical/map-fields.json')
ENGINE = os.path.join(ROOT, 'bramblewood-engine.js')
PLACEMENT = os.path.join(ROOT, 'docs/balance/fieldkinds2m/placement.json')
arg = lambda k, d=None: next((a.split('=', 1)[1] for a in sys.argv[1:] if a.startswith(k + '=')), d)


def catalogue():
    src = open(ENGINE, encoding='utf-8').read(); i = src.index('const FIELD_KINDS = Object.freeze({'); j = src.index('});', i)
    return {l.split(':', 1)[0].strip() for l in src[i:j].split('\n')[1:] if ':' in l and not l.strip().startswith('//')}


def place(d, placement):
    """map-fields dict d -> d with every fight's fieldKinds from placement (None: taken out)"""
    for m in d['maps'].values():
        for f in m['fights'].values(): f['rules'].pop('fieldKinds', None)
    if placement is None:
        d['keys'] = [k for k in d['keys'] if k != 'fieldKinds']; return d
    if 'fieldKinds' not in d['keys']: d['keys'] = sorted(d['keys'] + ['fieldKinds'])
    known = catalogue()
    def ids_ok(where, l):
        for x in l:
            if (x if isinstance(x, str) else x.get('id')) not in known: raise SystemExit(f"{where}: unknown field kind {x}")
    for e in placement['maps']:
        m = d['maps'].get(e['id'])
        if not m or m['map'] != e['map']: raise SystemExit(f"{e['id']}: not Map {e['map']} in map-fields.json")
        fk = e.get('fieldKinds') or []; ids_ok(f"Map {e['map']}", fk)
        lists = {k: fk for k in (list(m['fights']) if e.get('fights', 'all') == 'all' else e['fights'])}
        lists.update(e.get('byFight') or {})  # a fight's own list, over the map's (fieldKinds [] = none there)
        for k, l in lists.items():
            if k not in m['fights']: raise SystemExit(f"Map {e['map']}: no fight {k}")
            ids_ok(f"Map {e['map']} {k}", l)
            if l: m['fights'][k]['rules']['fieldKinds'] = l
            else: m['fights'][k]['rules'].pop('fieldKinds', None)
    return d


if __name__ == '__main__':
    clear = '--clear' in sys.argv
    d = place(json.load(open(OUT, encoding='utf-8')), None if clear else json.load(open(arg('--placement', PLACEMENT), encoding='utf-8')))
    text = json.dumps(d, ensure_ascii=False, indent=1) + '\n'
    if '--check' in sys.argv:
        same = open(OUT, encoding='utf-8').read() == text
        print('map-fields.json ' + ('matches' if same else 'differs')); sys.exit(0 if same else 1)
    open(OUT, 'w', encoding='utf-8').write(text); print('wrote', os.path.relpath(OUT, ROOT))
