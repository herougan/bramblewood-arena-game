"""Skill arrangements along the road for the hub's Map cards tab, Skills mode (2026-12-03, package HUB1203; owner 12-03 00:59: "update the master hub, so
we can see what arrangement of skills have been played around with."). Computed at hub-build time; read only.
Sources: canonical/cards.json (effects, levelSkills, levelBonus skills), canonical/skill-params.json (a skill's family: variants count as one),
the map lists already built by mapcards_data (road order, canonical/map-pools.json) and docs/design/skdesign1-2026-12-02.json (each fight's "mech" line).
A trigger entry (effects.triggers) is its own skill "<action family> <trigger icon>", as in the Effects tab's forms."""
import json, os, re
from itertools import combinations

TRIG = {'onSpawn': '⬆️', 'onDeath': '💀', 'onAttack': '⚔️', 'onAttacked': '🛡', 'onReady': '✅', 'onKill': '🎯', 'onHealed': '💚', 'onHeal': '🍼', 'onAction': '🔁',
        'perTurn': '🔁', 'onPitch': '🃏', 'onDiscard': '🗑', 'onRoundStart': '⏱️', 'onAllyPlayed': '🤝', 'onCharge': '⚡', 'onHit': '👊'}   # effects_groups.js TRIG
ACTION_FAMILY = {'heal': 'nursing', 'drawCard': 'draw', 'grantShield': 'shield', 'gain': 'delivery', 'missile': 'skyfall', 'forage': 'foraging', 'poisonTick': 'venomPulse',
                 'pulse': 'venomPulse', 'cleanse': 'cure', 'spawnCard': 'spawner', 'swapPositions': 'scurry'}   # effects_groups.js ACTION_FAMILY
FOLD = {'diurnalGrant': 'diurnal', 'nocturnalGrant': 'nocturnal', 'stormGrant': 'storm', 'tideGrant': 'tide', 'deliveryRes': 'delivery', 'arrowBramble': 'arrow', 'hunterVs': 'hunter'}
LIMIT = 50   # Maps 0-50


def label(k):
    return re.sub(r'([a-z])([A-Z])', r'\1 \2', k).replace('_', ' ').title()


def skills_view(root, canon, lists, cards_dict):
    fams = json.load(open(os.path.join(root, 'canonical', 'skill-params.json'), encoding='utf-8'))['families']
    fam = dict(FOLD)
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
        out = set()
        for k, v in (eff or {}).items():
            if k == 'triggers':
                for t in v or []:
                    f = ACTION_FAMILY.get(t.get('do'), t.get('do'))
                    out.add('%s@%s' % (fam.get(f, f), t.get('on')))
            elif v not in (None, False, 0):
                out.add(fam.get(k, k))
        return out
    kit = {}
    for c in canon:
        s = toks(c.get('effects'))
        for e in (c.get('levelSkills') or {}).values():
            s |= toks(e)
        for lv in (c.get('levelBonus') or {}).values():
            if isinstance(lv, dict):
                s |= toks(lv.get('skills'))
        kit[c['id']] = s
    meta = {}
    def m(t):
        if t not in meta:
            f, _, on = t.partition('@')
            meta[t] = {'l': label(f) + (' ' + TRIG.get(on, on) if on else ''), 't': 1 if on else 0}
        return meta[t]
    road = [x for x in lists if not x['skipped'] and x['no'] <= LIMIT]
    sk = json.load(open(os.path.join(root, 'docs', 'design', 'skdesign1-2026-12-02.json'), encoding='utf-8'))['maps']
    seen, out, first, last = set(), [], {}, {}
    for i, x in enumerate(road):
        ids = [c['id'] for c in x['cards']]
        car = {}
        for cid in ids:
            for t in kit.get(cid, ()):
                car.setdefault(t, []).append(cid)
                last[t] = i
                first.setdefault(t, i)
        trig_n = sum(1 for cid in ids if any(m(t)['t'] for t in kit.get(cid, ())))
        pairs = {}
        for cid in ids:
            for a, b in combinations(sorted(kit.get(cid, ())), 2):
                pairs.setdefault((a, b), []).append(cid)
        for t in car:
            m(t)
        out.append({'key': x['key'], 'sk': {t: [len(v), [cards_dict[c]['n'] for c in v]] for t, v in car.items()},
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
