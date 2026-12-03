#!/usr/bin/env python3
"""Skill premieres on the road, Maps 0-50 (2026-12-03, packages SKDIST2 / FIELD4; owner 12-03 15:18: "rebuild your list of skills from Map 0-20" and
"There shouldnt be field effects with effects that reference a skill that hasnt premiered yet.").

The computation is the hub's Skills view (tools/hub/mapcards_skills.py over tools/hub/mapcards_data.py's road lists): a skill premieres on the first
road list whose cards carry it at any level (a side map counts at the number it opens on; the tutorial and the endless dungeons are left out; a map's
Specials are not counted, as in the hub). On top of the hub's families this adds:
  - kinds the engine reads apart (canonical/skill-params.json "kinds": Swift, Darksight, Arrow (Flaming) ...; a Speed with no kind is Quick);
  - trigger forms ("arrow 💀", "rend ⬆️"), as the hub's variant counts.
Prints JSON {families: {fam: n}, kinds: {kind: n}, forms: {"fam icon": n}, carriers: {fam: [names on its first list]}, maps: [[key, n, sub]]}. Read only.
  python3 tools/skdist2_premieres.py"""
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'hub'))
import mapcards_data as MD   # noqa: E402  (the hub's own builder; it calls mapcards_skills)


def kit_values(c):
    """Every (key, value) a card carries at any level: effects, levelSkills, levelBonus skills."""
    out = list((c.get('effects') or {}).items())
    for e in (c.get('levelSkills') or {}).values():
        out += list((e or {}).items())
    for lv in (c.get('levelBonus') or {}).values():
        if isinstance(lv, dict):
            out += list((lv.get('skills') or {}).items())
    return [(k, v) for k, v in out if k != 'triggers' and v not in (None, False, 0)]


def premieres(root=ROOT):
    canon = json.load(open(os.path.join(root, 'canonical', 'cards.json'), encoding='utf-8'))
    by = {c['id']: c for c in canon}
    d = MD.mapcards(root, canon)
    S = d['skills']
    cols = S['cols']
    fams = {f: cols[i][1] for f, i in S['first'].items()}
    carriers = {f: S['maps'][i]['sk'][f][1] for f, i in S['first'].items()}
    forms = {}
    for i, m in enumerate(S['maps']):
        for f, (_, _, var) in m['sk'].items():
            for v in var:
                if v != 'plain':
                    forms.setdefault(f + ' ' + v, cols[i][1])
    # kinds: the same road lists and card kits, one level finer than the family
    kinds_tab = {f: dd.get('kinds') or {} for f, dd in json.load(open(os.path.join(root, 'canonical', 'skill-params.json'), encoding='utf-8'))['families'].items()}
    old_keys = {v: f for f, ks in kinds_tab.items() for m in ks.values() if isinstance(m, dict) for v in m.values()}
    kinds = {}
    road = [x for x in d['lists'] if not x['skipped'] and x['no'] <= MD.MS.LIMIT]
    for x in road:
        for cc in x['cards']:
            for k, v in kit_values(by[cc['id']]):
                names = []
                if k in old_keys:
                    names.append(k)                      # an old key read as its kind (swift, darksight, fireArrow ...)
                if k in kinds_tab and isinstance(v, dict):
                    for sel, m in kinds_tab[k].items():
                        if isinstance(m, dict) and str(v.get(sel)).lower() in {str(a).lower() for a in m}:
                            names.append(m[next(a for a in m if str(a).lower() == str(v.get(sel)).lower())])
                if k == 'speed' and not (isinstance(v, dict) and v.get('kind')):
                    names.append('quick')                # a plain Speed N is Quick (skill-params: "Quick stays its own skill (the Speed 2 name)")
                if k == 'quick':
                    names.append('quick')
                for nm in names:
                    kinds.setdefault(nm, x['no'])
    return {'families': fams, 'kinds': kinds, 'forms': forms, 'carriers': carriers, 'maps': cols}


if __name__ == '__main__':
    json.dump(premieres(), sys.stdout, ensure_ascii=False)
