#!/usr/bin/env python3
# 2026-12-01 (package FIELD3-B, owner FIELD3-1..3 "a"): writes canonical/map-fields.json, the one source for which fields run on which fight,
# from docs/design/field3-2026-12-01.json (by map id). Each listed fight gets its fields' rules (the boss's tuned numbers on top) and an
# explicit false for every map-table default it leaves out (Mist, darkness, wind, River Rapids, the automatic High Tide, the Tide-spout,
# the Taiga's night, the volcano maps' Scorched Ground). arena_app.js fightRules clears the "keys" below from the node and mapField, then applies the fight's
# rules; fights the file does not list (side maps, pending maps) keep mapField and their own rules.
# Usage: python3 tools/field3_apply.py [--check]   (--check: exit 1 if the file on disk differs)
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'docs/design/field3-2026-12-01.json')
OUT = os.path.join(ROOT, 'canonical/map-fields.json')

# a boss tune's generic "count" lands on the field's own key (the engine's f3Count); Funky Spores' "every" on funkySporesEvery
COUNT_KEY = {'sporeCloud': 'sporeCloudCount', 'tangledRoots': 'tangledRootsCount', 'graspingBriars': 'graspingBriarsCount',
             'haunted': 'hauntedCount', 'thunderstorm': 'thunderstormCount', 'awash': 'awashCount'}
# the map tables fightRules fills in (arena_app.js MISTY_MAPS, DARK_MAPS, WINDY_MAPS, RAPIDS_MAPS, TIDESPOUT_NODES, the water maps' High Tide)
TABLE_OFF = ['misty', 'dark', 'wind', 'permaTide', 'rapids', 'highTide', 'tideSpout']
BACKDROP = {'md': {'wind'}}          # the Glass Dunes keep their Windy (the design's backdrop, not a pool slot); Sable Swampmire's night is MAP_DAYNIGHT's
CYCLE_UNLESS_NIGHT = {'mt'}          # the Pinewood Taiga: fights without The Long Night run the day / night cycle
VOLCANO_MAPS = {'m11', 'me', 'm22'}  # arena_app.js VOLCANO_MAPS: without the Volcano field a fight's Scorched Ground is off (eruption 0; one ground fire a fight, FX3)
# rule keys a tune or the engine reads beside the fields' own (cleared from a listed fight's node too)
EXTRA_KEYS = ['heatLevel', 'phaseLen', 'canopy', 'leylines3', 'frostCount', 'frostWait', 'frostbite', 'heavyWind', 'crosswind', 'fogOdds',
              'funkySporesEvery', 'landslideDmg'] + list(COUNT_KEY.values())


def rules_of(fid, fields, tuned):
    r = dict(fields[fid]['rules'])
    for k, v in (tuned or {}).items():
        if k == 'count': r[COUNT_KEY[fields[fid].get('as', fid)]] = v  # BIOME3 (2026-12-06): a renamed field counts on its base's key
        elif k == 'every' and fid == 'funkySpores': r['funkySporesEvery'] = v
        else: r[k] = v
    return r


def fight_rules(mid, ids, fields, tuned=None):
    r = {}
    for fid in ids:
        if fid not in fields: raise SystemExit(f'{mid}: unknown field {fid}')
        r.update(rules_of(fid, fields, (tuned or {}).get(fid)))
    for k in TABLE_OFF:
        if k not in r and k not in BACKDROP.get(mid, ()): r[k] = False
    if mid in CYCLE_UNLESS_NIGHT and 'phase' not in r: r['phase'] = 'cycle'
    if mid in VOLCANO_MAPS and 'volcano' not in r: r['eruption'] = 0
    return r


def build():
    d = json.load(open(SRC, encoding='utf-8'))
    fields = d['_fields']
    keys = set(EXTRA_KEYS)
    for f in fields.values(): keys.update(f['rules'].keys())
    keys.discard('eruption')
    out = {'_meta': {'source': 'docs/design/field3-2026-12-01.json (FIELD3, owner 2026-12-01 07:48 FIELD3-1..3 "a"); written by tools/field3_apply.py, do not edit by hand',
                     'schema': '{keys:[rule keys a listed fight clears from its node and mapField], maps:{mapId:{map, pool, fights:{nodeKey:{fields, rules, tuned?}}}}}'},
           'keys': sorted(keys), 'maps': {}}
    for num in sorted((k for k in d if k.isdigit()), key=int):
        e = d[num]; mid = e['mapId']
        m = {'map': int(num), 'name': e['name'], 'pool': e['pool'], 'fights': {}}
        if e.get('pending'): m['pending'] = True; out['maps'][mid] = m; continue
        for key, ids in e['fights'].items(): m['fights'][key] = {'fields': ids, 'rules': fight_rules(mid, ids, fields)}
        b = e['boss']
        m['fights'][b['node']] = {'fields': b['picks'], 'tuned': sorted(b['tuned']), 'rules': fight_rules(mid, b['picks'], fields, b['tuned'])}
        out['maps'][mid] = m
    return out


def with_field_kinds(d):
    # 2026-12-18 (package FIELDKINDS2, owner picked A, FIELDKINDS2-1): the field-kinds placement (docs/balance/fieldkinds2m/placement.json) as
    # each listed fight's rules.fieldKinds, 'fieldKinds' among the keys; tools/fieldkinds2m/apply.py place() does it
    sys.path.insert(0, os.path.join(ROOT, 'tools', 'fieldkinds2m')); import apply as fk
    return fk.place(d, json.load(open(fk.PLACEMENT, encoding='utf-8')))


if __name__ == '__main__':
    text = json.dumps(with_field_kinds(build()), ensure_ascii=False, indent=1) + '\n'
    if '--check' in sys.argv:
        same = os.path.exists(OUT) and open(OUT, encoding='utf-8').read() == text
        print('map-fields.json ' + ('up to date' if same else 'differs')); sys.exit(0 if same else 1)
    open(OUT, 'w', encoding='utf-8').write(text)
    print('wrote', os.path.relpath(OUT, ROOT))
