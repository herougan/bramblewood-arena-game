#!/usr/bin/env python3
# 2026-12-12 (package SKMAP1-CARDS, owner 12-12 01:56: "assign the cards, redesign, balance, assign to skirmishes"; plan docs/design/skmap-2026-12-12.md,
# canonical/map-skills.json): applies one band's card plan (docs/design/skmap1/plan-<band>.json) to canonical/cards.json and canonical/map-pools.json.
#   cards.<id>: {del: [raw effect keys], set: {raw key: value}, ren: {old key: new key} (level tables), lvlDel: [keys learnt later, dropped],
#                rarity, why}  -> effects edited; a deleted key also leaves levelSkills / levelBonus skills (or is renamed there); a note added
#   lists.<mapId>: {add: [ids], del: [ids]}   -> the map's main list; a card placed from no list loses unattainable / awaitingSource and gets a
#                pack source of that map (tier from the map's other pack cards)
# Stats are re-fit afterwards by tools/budget3 (fit, apply), decks by tools/skmap1/decks_2026_12_12.js.
#   python3 tools/skmap1/apply_2026_12_12.py docs/design/skmap1/plan-0-10.json [--dry]
import json, sys, collections
plan = json.load(open(sys.argv[1], encoding='utf-8')); DRY = '--dry' in sys.argv
STAMP = '2026-12-12 (SKMAP1-CARDS, owner 12-12 01:56)'
cards = json.load(open('canonical/cards.json', encoding='utf-8')); by = {c['id']: c for c in cards}
pools = json.load(open('canonical/map-pools.json', encoding='utf-8'))
log = []
def lvl_drop(c, key, to=None):
    for tab in ('levelSkills',):
        t = c.get(tab) or {}
        for L in list(t):
            if key in t[L]:
                v = t[L].pop(key)
                if to: t[L][to] = v
                if not t[L]: del t[L]
    lb = c.get('levelBonus') or {}
    for L in list(lb):
        sk = lb[L].get('skills') or {}
        if key in sk:
            v = sk.pop(key)
            if to: sk[to] = v
            if not sk: lb[L].pop('skills', None)
            if not lb[L]: del lb[L]
for cid, ch in plan.get('cards', {}).items():
    c = by.get(cid)
    if not c: raise SystemExit('no card ' + cid)
    e = c.setdefault('effects', {}); before = json.dumps(e, sort_keys=True)
    ren = ch.get('ren', {})
    for k in ch.get('del', []):
        if k not in e: raise SystemExit(f'{cid}: no effect {k}')
        del e[k]; lvl_drop(c, k, ren.get(k))
    for k in ch.get('lvlDel', []): lvl_drop(c, k)
    for k, v in ch.get('set', {}).items(): e[k] = v
    if ch.get('rarity'): c['rarity'] = ch['rarity']
    note = f" {STAMP}: {ch.get('why', 'skills for the map plan')} (effects {before} -> {json.dumps(e, sort_keys=True)}{'; rarity ' + ch['rarity'] if ch.get('rarity') else ''})."
    c['creatorNote'] = (c.get('creatorNote') or '').rstrip() + note
    log.append(cid)
def tier_of(mid):
    t = collections.Counter(by[x]['source'].get('tier') for x in pools['maps'][mid]['cards'] if x in by and isinstance(by[x].get('source'), dict) and by[x]['source'].get('kind') == 'pack' and by[x]['source'].get('map') == mid)
    return t.most_common(1)[0][0] if t else 1
for mid, ch in plan.get('lists', {}).items():
    m = pools['maps'][mid]
    for cid in ch.get('del', []):
        if cid in m['cards']: m['cards'].remove(cid)
        else: raise SystemExit(f'{mid}: {cid} not on the list')
    for cid in ch.get('add', []):
        if cid not in by: raise SystemExit('no card ' + cid)
        if cid not in m['cards']: m['cards'].append(cid)
        c = by[cid]
        if c.get('unattainable') or c.get('awaitingSource') or not isinstance(c.get('source'), dict) or (c['source'].get('kind') == 'pack' and not c['source'].get('map')):
            c.pop('unattainable', None); c.pop('awaitingSource', None)
            if not (isinstance(c.get('source'), dict) and c['source'].get('kind') == 'map'):
                c['source'] = {'kind': 'pack', 'tier': tier_of(mid), 'map': mid}
            c['creatorNote'] = (c.get('creatorNote') or '').rstrip() + f' {STAMP}: placed on the {mid} list (a pack card of that map).'
    pools.setdefault('_changes', [])
if not DRY:
    open('canonical/cards.json', 'w').write(json.dumps(cards, indent=2, ensure_ascii=True) + '\n')
    pools['_changes'].append(f"2026-12-12 (SKMAP1-CARDS): owner 12-12 01:56, {sys.argv[1]}: " + '; '.join(f"{k} +{','.join(v.get('add', []))} -{','.join(v.get('del', []))}" for k, v in plan.get('lists', {}).items()))
    open('canonical/map-pools.json', 'w', encoding='utf-8').write(json.dumps(pools, ensure_ascii=False, indent=1) + '\n')
print(('dry: ' if DRY else '') + f"{len(log)} cards edited, lists {sorted(plan.get('lists', {}))}")
