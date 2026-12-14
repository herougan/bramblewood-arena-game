#!/usr/bin/env python3
# 2026-12-13 (package SKMAP2-CARDS, the owner's Maps 0-40 table docs/design/skmap2-owner-table-2026-12-13.tsv, canonical/map-skills.json):
# tools/skmap1/apply_2026_12_12.py with three additions:
#   new: [{id, name, animal, icon, rarity, attack, health, effects, archetypes, species, flavor, tags, map, like}]  -> appended to canonical/cards.json
#        (uuid from the id, the next free numericId, cost / wait / levelBonus / levelSkills copied from the card `like`, a pack card of `map`)
#   a Factions-pack card (source tier 11) or a skirmish-reward card (source kind map) placed on a list keeps its source (the faction pool, its reward);
#   lists.<mapId>.del also takes the card out of that list only (decks: tools/skmap2/decks_2026_12_13.js).
#   python3 tools/skmap2/apply_2026_12_13.py docs/design/skmap2/plan-<band>.json [--dry] [--stamp '<date> (<pkg>)']
#   2026-12-14 (SKPREM1): cards.<id>.lvlSet {L: {key: value}} adds a skill learnt at Level L (levelSkills)
import json, sys, collections, hashlib, copy
plan = json.load(open(sys.argv[1], encoding='utf-8')); DRY = '--dry' in sys.argv
STAMP = sys.argv[sys.argv.index('--stamp') + 1] if '--stamp' in sys.argv else '2026-12-13 (SKMAP2-CARDS, owner table 12-13)'  # 2026-12-14 (SKPREM1): --stamp for another package's plan
cards = json.load(open('canonical/cards.json', encoding='utf-8')); by = {c['id']: c for c in cards}
pools = json.load(open('canonical/map-pools.json', encoding='utf-8'))
log = []
def lvl_drop(c, key, to=None):
    t = c.get('levelSkills') or {}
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
def tier_of(mid):
    t = collections.Counter(by[x]['source'].get('tier') for x in pools['maps'][mid]['cards'] if x in by and isinstance(by[x].get('source'), dict) and by[x]['source'].get('kind') == 'pack' and by[x]['source'].get('map') == mid and by[x]['source'].get('tier') != 11)
    return t.most_common(1)[0][0] if t else 1
nums = {c.get('numericId') for c in cards}
for n in plan.get('new', []):
    if n['id'] in by: continue  # safe to run twice
    like = by[n['like']]; num = max(x for x in nums if isinstance(x, int)) + 1; nums.add(num)
    h = hashlib.sha1(('skmap2:' + n['id']).encode()).hexdigest()
    c = {'id': n['id'], 'name': n['name'], 'icon': n.get('icon', like.get('icon')), 'cost': like.get('cost', 1), 'wait': like.get('wait', 1),
         'attack': n['attack'], 'health': n['health'], 'rarity': n['rarity'], 'species': n.get('species', like.get('species')), 'animal': n['animal'],
         'archetypes': n['archetypes'], 'effects': n.get('effects', {}), 'levelSkills': copy.deepcopy(n.get('levelSkills')),
         'levelBonus': copy.deepcopy(n['levelBonus']) if 'levelBonus' in n else {L: {k: v for k, v in b.items() if k != 'skills'} for L, b in (like.get('levelBonus') or {}).items() if any(k != 'skills' for k in b)}, 'flavor': n['flavor'], 'dmgType': 'physical', 'resist': [],
         'tags': n.get('tags', []), 'locked': True, 'test': False, 'numericId': num,
         'uuid': f'{h[:8]}-{h[8:12]}-5{h[13:16]}-8{h[17:20]}-{h[20:32]}', 'source': {'kind': 'pack', 'tier': 1, 'map': n['map']},
         'creatorNote': f"{STAMP}: new card, {n.get('why', 'for the map plan')}; level table from {n['like']}."}
    if not c['levelSkills']: c.pop('levelSkills')
    cards.append(c); by[c['id']] = c; log.append('+' + c['id'])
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
    for L, kv in ch.get('lvlSet', {}).items():  # 2026-12-14 (SKPREM1): a skill learnt at Level L (levelSkills)
        t = c.get('levelSkills') or {}; t.setdefault(str(L), {}).update(kv); c['levelSkills'] = t
    for k in ('rarity', 'name', 'archetypes', 'tags', 'flavor'):
        if k in ch: c[k] = ch[k]
    if ch.get('stats'): c['attack'], c['health'] = ch['stats']
    note = f" {STAMP}: {ch.get('why', 'skills for the map plan')} (effects {before} -> {json.dumps(e, sort_keys=True)}{'; rarity ' + ch['rarity'] if ch.get('rarity') else ''})."
    c['creatorNote'] = (c.get('creatorNote') or '').rstrip() + note
    log.append(cid)
for mid, ch in plan.get('lists', {}).items():
    m = pools['maps'][mid]
    for cid in ch.get('del', []):
        if cid in m['cards']: m['cards'].remove(cid)
        else: raise SystemExit(f'{mid}: {cid} not on the list')
    for cid in ch.get('add', []):
        if cid not in by: raise SystemExit('no card ' + cid)
        if cid not in m['cards']: m['cards'].append(cid)
        c = by[cid]; s = c.get('source') if isinstance(c.get('source'), dict) else {}
        keep = s.get('kind') == 'map' or (s.get('kind') == 'pack' and str(s.get('tier')) == '11')
        if keep: continue
        if c.get('unattainable') or c.get('awaitingSource') or not s or (s.get('kind') == 'pack' and not s.get('map')):
            c.pop('unattainable', None); c.pop('awaitingSource', None)
            c['source'] = {'kind': 'pack', 'tier': tier_of(mid), 'map': mid}
            c['creatorNote'] = (c.get('creatorNote') or '').rstrip() + f' {STAMP}: placed on the {mid} list (a pack card of that map).'
if not DRY:
    open('canonical/cards.json', 'w').write(json.dumps(cards, indent=2, ensure_ascii=True) + '\n')
    if plan.get('lists'): pools.setdefault('_changes', []).append(f"{STAMP}: {sys.argv[1]}: " + '; '.join(f"{k} +{','.join(v.get('add', []))} -{','.join(v.get('del', []))}" for k, v in plan.get('lists', {}).items()))
    open('canonical/map-pools.json', 'w', encoding='utf-8').write(json.dumps(pools, ensure_ascii=False, indent=1) + '\n')
print(('dry: ' if DRY else '') + f"{len(log)} cards edited / added, lists {sorted(plan.get('lists', {}))}")
