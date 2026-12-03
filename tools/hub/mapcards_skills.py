"""Skill arrangements along the road for the hub's Map cards tab, Skills mode (2026-12-03, package HUB1203; owner 12-03 00:59: "update the master hub, so
we can see what arrangement of skills have been played around with."). Computed at hub-build time; read only.
Sources: canonical/cards.json (effects, levelSkills, levelBonus skills), canonical/skill-params.json (a skill's family: variants count as one),
the map lists already built by mapcards_data (road order, canonical/map-pools.json) and docs/design/skdesign1-2026-12-02.json (each fight's "mech" line).
Trigger effects fold into their action's family (effects_groups.js tables); variants (trigger icons) are kept per skill."""
import json, os, re, subprocess
from itertools import combinations

TRIG = {'onSpawn': '⬆️', 'onDeath': '💀', 'onAttack': '⚔️', 'onAttacked': '🛡', 'onReady': '✅', 'onKill': '🎯', 'onHealed': '💚', 'onHeal': '🍼', 'onAction': '🔁',
        'perTurn': '🔁', 'onPitch': '🃏', 'onDiscard': '🗑', 'onRoundStart': '⏱️', 'onAllyPlayed': '🤝', 'onCharge': '⚡', 'onHit': '👊'}   # effects_groups.js TRIG
FOLD = {'diurnalGrant': 'diurnal', 'nocturnalGrant': 'nocturnal', 'stormGrant': 'storm', 'tideGrant': 'tide', 'deliveryRes': 'delivery', 'arrowBramble': 'arrow', 'hunterVs': 'hunter'}
LIMIT = 50   # Maps 0-50


def label(k):
    return re.sub(r'([a-z])([A-Z])', r'\1 \2', k).replace('_', ' ').title()


def kit_of(root, canon):
    """{card id: {skill family: set of variants}} for every card (effects, Level skills, levelBonus skills); 2026-12-03 (HUBFX1): shared with skill_anims.py."""
    # 2026-12-03: the Effects tab's own tables (tools/hub/effects_groups.js): an action's family, a member skill's family (Embrittle -> Fragile)
    eg = json.loads(subprocess.run(['node', '-e', "const g=require('./tools/hub/effects_groups.js');console.log(JSON.stringify({a:g.ACTION_FAMILY,s:g.SKILL_FAMILY}))"],
                                   cwd=root, capture_output=True, text=True, check=True).stdout)
    fams = json.load(open(os.path.join(root, 'canonical', 'skill-params.json'), encoding='utf-8'))['families']
    fam = dict(FOLD)
    fam.update({k: v for k, v in eg['s'].items() if v})
    for f, d in fams.items():
        fam[f] = f
        for v in (d.get('params') or {}).values():
            fam.setdefault(v, f)
        for m in (d.get('kinds') or {}).values():
            if isinstance(m, dict):
                for v in m.values():
                    fam.setdefault(v, f)
    # a skill key -> family; sub-keys of a family ({v, poison, ...}) are parts, not skills; a falsy value is no skill
    def toks(eff):
        """{family: set of variants}; a variant is a trigger icon, or '' for the plain skill."""
        out = {}
        for k, v in (eff or {}).items():
            if k == 'triggers':
                for t in v or []:
                    f = eg['a'].get(t.get('do'), t.get('do'))
                    if f is None:
                        f = t.get('do')
                    out.setdefault(fam.get(f, f), set()).add(TRIG.get(t.get('on'), t.get('on')))
            elif v not in (None, False, 0):
                mm = re.match(r'^(.+?)(Play|Death|Around)$', k)   # a shorthand trigger skill (rendPlay): its base skill, with the trigger icon
                if mm and (mm.group(1) in fam or mm.group(1) in fams):
                    out.setdefault(fam.get(mm.group(1), mm.group(1)), set()).add('⬆️' if mm.group(2) == 'Play' else '💀')
                else:
                    out.setdefault(fam.get(k, k), set()).add('')
        return out
    kit = {}
    for c in canon:
        s = toks(c.get('effects'))
        extra = [toks(e) for e in (c.get('levelSkills') or {}).values()] + [toks(lv.get('skills')) for lv in (c.get('levelBonus') or {}).values() if isinstance(lv, dict)]
        for d in extra:
            for t, vs in d.items():
                s.setdefault(t, set()).update(vs)
        kit[c['id']] = s
    return kit


def skills_view(root, canon, lists, cards_dict):
    kit = kit_of(root, canon)
    meta = {}
    def m(t):
        if t not in meta:
            meta[t] = {'l': label(t), 't': 0}
        return meta[t]
    road = [x for x in lists if not x['skipped'] and x['no'] <= LIMIT]
    sk = json.load(open(os.path.join(root, 'docs', 'design', 'skdesign1-2026-12-02.json'), encoding='utf-8'))['maps']
    seen, out, first, last = set(), [], {}, {}
    for i, x in enumerate(road):
        ids = [c['id'] for c in x['cards']]
        car, var = {}, {}
        for cid in ids:
            for t, vs in kit.get(cid, {}).items():
                car.setdefault(t, []).append(cid)
                var.setdefault(t, {})
                for v in vs:
                    var[t][v or 'plain'] = var[t].get(v or 'plain', 0) + 1
                if vs - {''}:
                    m(t)['t'] = 1
                last[t] = i
                first.setdefault(t, i)
        trig_n = sum(1 for cid in ids if any(vs - {''} for vs in kit.get(cid, {}).values()))
        pairs = {}
        for cid in ids:
            for a, b in combinations(sorted(kit.get(cid, {})), 2):
                pairs.setdefault((a, b), []).append(cid)
        for t in car:
            m(t)
        out.append({'key': x['key'], 'sk': {t: [len(v), [cards_dict[c]['n'] for c in v], var[t]] for t, v in car.items()},
                    'new': sorted(t for t in car if t not in seen), 'n': len(ids), 'trig': trig_n,
                    'target': round(min(20, x['no'] * 0.5), 1),
                    'pairs': [[a, b, len(v), [cards_dict[c]['n'] for c in v]] for (a, b), v in sorted(pairs.items(), key=lambda kv: (-len(kv[1]), kv[0]))[:8]],
                    'mech': [[f, (d.get('mech') or '')] for f, d in ((sk.get(x['key']) or {}).get('fights') or {}).items()]})
        seen |= set(car)
    for i, o in enumerate(out):
        o['last'] = sorted(t for t in o['sk'] if last[t] == i and i < len(out) - 1)
        o['thin'] = [t for t in o['new'] if o['sk'][t][0] < 2] if i else []   # the first map introduces everything: no call there
    order = sorted(first, key=lambda t: (first[t], meta[t]['l']))
    return {'maps': out, 'meta': {t: meta[t] for t in order}, 'order': order, 'first': first, 'cols': [[x['key'], x['no'], 1 if x['sub'] else 0] for x in road]}
