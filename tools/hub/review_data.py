#!/usr/bin/env python3
"""Data for the hub's 🔎 Review tab (2026-12-01, package REVIEW1; owner 00:21: "prepare the master hub, game's card list and skirmish list for my
review tomorrow morning"; 00:23 FACTION2: the faction cards too). build_hub.py imports this and inlines review(ROOT) as RV_DATA; nothing here writes a file.

Read on every hub build, so a proposal that lands later shows up on the next build. Every input may be missing: its section (or column) then says
"pending" instead of failing (tests/review1-2026-12-01.js builds the data with and without them).
  docs/design/cardmap1-2026-11-30.json    CARDMAP1: the Maps 0-40 lists on the MAPORDER2 runs (own list, Special, pack bonus, side maps, Pack 1-6 pools)
  docs/design/newcards3-2026-11-30.json   NEWCARDS3: 13 new cards, 2 edits, their placement
  docs/design/skilldist1-2026-11-30.json  SKILLDIST1: run letters and the simplify swaps (effects now -> proposed when SKILLVAR1 is missing)
  docs/design/skillvar1-2026-12-01.json   SKILLVAR1: the proposed skill line of every Maps 0-40 card (wins over SKILLDIST1)
  docs/design/field3-2026-12-01.json      FIELD3: the fights of Maps 0-40, their fields, the boss picks and tunes
  docs/design/packs2-2026-12-01.json      PACKS2: packs, sizes, extras, skirmish cards vs pack cards
  docs/design/faction2-2026-12-01.json    FACTION2: faction cards per side and era, the predictable track
  canonical/cards.json (stats, effects now), canonical/upgrade-costs.json (forgeStepDust: the EXP of one level step, BOSSLVL1),
  arena_app.js CONQUEST_MAPS (fight names, decks, leaders; evaluated as a literal by node, never run as the game)."""
import json, os, re, subprocess

D = ('docs', 'design')
INPUTS = {'cardmap1': 'cardmap1-2026-11-30.json', 'newcards3': 'newcards3-2026-11-30.json', 'skilldist1': 'skilldist1-2026-11-30.json',
          'skillvar1': 'skillvar1-2026-12-01.json', 'field3': 'field3-2026-12-01.json', 'packs2': 'packs2-2026-12-01.json', 'faction2': 'faction2-2026-12-01.json'}
# magical kinds (MAGIC0: none on Maps 0-40); SKILLVAR1's "MAGICAL" flag is the main source, this is the fallback
MAGIC_SUB = {'mythic', 'fiend', 'elemental', 'spirit', 'ghost', 'undead', 'conjured', 'changeling', 'were', 'glitch'}
RARITY = ['starter', 'common', 'uncommon', 'quest', 'rare', 'veryrare', 'superrare', 'epic', 'heroic', 'unique', 'questunique', 'legendary', 'mythic',
          'ancient', 'divine', 'void', 'daemonic']   # RARITY_TIER_BANDS in arena_app.js (the leader pick's order)
TRIG_LINE = re.compile(r'^(⬆️|💀|⏱️|🃏)|\bOn [A-Z]')
TRIG_KEYS = {'triggers', 'onDeathSpawn', 'harbinger', 'warcry', 'kinRally', 'rendPlay', 'detonate', 'poisonous', 'revive', 'excavate', 'armourer', 'forgedBlade'}
LIGHT = {'flying', 'tide', 'diurnal', 'nocturnal', 'crepuscular', 'swimmer', 'resist', 'resistances'}
ON = {'onSpawn': '⬆️ On Emerge', 'onDeath': '💀 On Perish', 'onReady': '⏱️ On Ready', 'perTurn': '⏱️ each turn', 'onRoundStart': '⏱️ round start'}


def _load(root, *p):
    f = os.path.join(root, *p)
    if not os.path.exists(f): return None
    try: return json.load(open(f, encoding='utf-8'))
    except Exception as e: return {'_error': f'{p[-1]} does not parse: {e}'}


def _words(k):
    return re.sub(r'(?<=[a-z])(?=[A-Z])', ' ', str(k)).capitalize()


def conquest_maps(root):
    """CONQUEST_MAPS from arena_app.js as data (the array literal only, evaluated by node with every free name undefined); [] if that fails."""
    app = os.path.join(root, 'arena_app.js')
    if not os.path.exists(app): return []
    js = r"""const fs=require('fs'),vm=require('vm');const s=fs.readFileSync(process.argv[1],'utf8');const a=s.indexOf('const CONQUEST_MAPS = [');
if(a<0){console.log('[]');process.exit(0);}let body=s.slice(a+'const CONQUEST_MAPS = '.length,s.indexOf('\n];',a)+2);
const sb=new Proxy({},{has:()=>true,get:(t,k)=>k===Symbol.unscopables?undefined:(k in globalThis?globalThis[k]:undefined)});
const M=vm.runInNewContext('with(sb){('+body+')}',{sb});
console.log(JSON.stringify(M.map(m=>({id:m.id,name:m.name,nodes:(m.nodes||[]).map(n=>({key:n.key,name:n.name,kind:n.kind,deck:n.deck||{},leaders:n.leaders||(n.leaderId?[n.leaderId]:null),showcase:n.showcase||null}))}))));"""
    try:
        r = subprocess.run(['node', '-e', js, app], capture_output=True, text=True, timeout=60)
        return json.loads(r.stdout) if r.returncode == 0 else []
    except Exception: return []


def fmt_effects(eff, labels):
    """canonical/cards.json effects -> readable lines (game labels from hub-cards.json; triggers as 'On X: do N')."""
    out = []
    for k, v in (eff or {}).items():
        if k == 'triggers':
            for t in v or []:
                on = ON.get(t.get('on'), _words(re.sub(r'^on', 'On', t.get('on') or '?')))
                bits = [_words(t.get('do') or '?').lower()] + [str(t[x]) for x in ('amount', 'count') if isinstance(t.get(x), (int, float))]
                if t.get('resource'): bits.append(str(t['resource']))
                out.append(f'{on}: ' + ' '.join(bits))
            continue
        if v is False or v is None: continue
        lab = labels.get(k, _words(k))
        if isinstance(v, bool): out.append(lab)
        elif isinstance(v, (int, float)): out.append(f'{lab} {v:g}' if isinstance(v, float) else f'{lab} {v}')
        elif isinstance(v, dict) and isinstance(v.get('v') if 'v' in v else v.get('amount'), (int, float)): out.append(f"{lab} {v.get('v', v.get('amount'))}")
        else: out.append(lab)
    return out


def _lvl(ls, labels):
    return [f'L{lv}: ' + ', '.join(fmt_effects(e, labels)) for lv, e in sorted((ls or {}).items(), key=lambda x: int(x[0])) if e]


def _is_trig(lines, eff=None):
    return any(TRIG_LINE.search(x) for x in lines) or bool(set((eff or {}).keys()) & TRIG_KEYS)


def _kind(combo, lines):
    c = (combo or '').lower().removeprefix('starter, ')
    for k in ('vanilla', 'simple', 'signature'):
        if c.startswith(k): return k
    if c.startswith('unchanged') or not combo:   # no SKILLVAR1 label: count the skills that count (light flags do not)
        n = sum(1 for x in lines if x.split(' ')[0].lower().rstrip(',') not in LIGHT and not x.startswith('L'))
        return 'vanilla' if n == 0 else 'simple' if n == 1 and not _is_trig(lines) else 'combo'
    return 'combo'


def _pack_range(spec):
    m = re.match(r'(\d+)\s*-\s*(\d+)', str(spec or ''))
    return (int(m.group(1)), int(m.group(2))) if m else None


def _ids_in(x, known, acc):
    """Every string in x that is a card id in `known` (lists, dict values and dict keys), in order."""
    if isinstance(x, str):
        if x in known and x not in acc: acc.append(x)
    elif isinstance(x, list):
        for y in x: _ids_in(y, known, acc)
    elif isinstance(x, dict):
        for k, y in x.items():
            if k in known and k not in acc: acc.append(k)
            _ids_in(y, known, acc)
    return acc


def _range(v):
    """[0, 1, ..., 6] -> '0-6' (gaps listed); a string stays."""
    if isinstance(v, list) and v and all(isinstance(x, int) for x in v):
        v = sorted(v); return f'{v[0]}-{v[-1]}' if v == list(range(v[0], v[-1] + 1)) else ', '.join(map(str, v))
    return ', '.join(map(str, v)) if isinstance(v, list) else '' if v is None else str(v)


def norm_packs2(P, known):
    """PACKS2 -> {packs: [{name, maps, size, nExtras, cards, extras, skirmish, notes}], src: {id: 'pack N' | 'pack N extra' | 'skirmish' | 'Special' | 'starter'},
    skirByMap: {map number: [ids]}, schedule, flags}. Its shape (2026-12-01): packs {N: {maps, sideMaps, size, cards, extras}}, skirmish {map|side id: [ids]},
    mapOnly {map: [ids]} (the Specials), starterOnList, schedule [{pack, fromMap, toMap}], flags. Other shapes: whatever lists of card ids it holds."""
    if not isinstance(P, dict) or P.get('_error'): return None
    packs = P.get('packs')
    items = list(packs.items()) if isinstance(packs, dict) else [(str(i + 1), p) for i, p in enumerate(packs)] if isinstance(packs, list) else \
        [(k, v) for k, v in P.items() if not k.startswith('_') and isinstance(v, dict) and re.match(r'^(pack\s*)?\d+$', k, re.I)]
    out, src, skir = [], {}, {}
    for k, p in items:
        if not isinstance(p, dict): continue
        name = str(p.get('name') or p.get('id') or k); num = re.search(r'\d+', name) or re.search(r'\d+', str(k))
        lab = 'pack ' + (num.group(0) if num else name)
        ex_raw = p.get('extras', p.get('packOnly', p.get('extra', p.get('bonus'))))
        extras = _ids_in(ex_raw, known, []) if not isinstance(ex_raw, (int, float)) else []
        sk_raw = p.get('skirmish', p.get('skirmishCards'))
        skc = _ids_in(sk_raw, known, []) if sk_raw is not None else []
        cl = p.get('cards') if isinstance(p.get('cards'), list) else {kk: vv for kk, vv in p.items() if kk not in ('extras', 'packOnly', 'extra', 'bonus', 'skirmish', 'skirmishCards')}
        cards = [c for c in _ids_in(cl, known, []) if c not in extras and c not in skc]
        for c in cards: src.setdefault(c, lab)
        for c in extras: src.setdefault(c, lab + ' extra')
        for c in skc: src[c] = 'skirmish'
        size = p.get('size') if isinstance(p.get('size'), (int, float)) else len(cards) + len(extras)
        n_ex = ex_raw if isinstance(ex_raw, (int, float)) else len(extras)
        notes = {kk: (_range(vv) if isinstance(vv, list) else vv) for kk, vv in p.items() if kk not in ('name', 'id', 'maps', 'size', 'cards', 'extras', 'skirmish') and (isinstance(vv, (str, int, float)) or (isinstance(vv, list) and vv and all(isinstance(x, (str, int)) for x in vv) and not _ids_in(vv, known, [])))}
        out.append({'name': ('Pack ' + num.group(0)) if num and name == num.group(0) else name, 'maps': _range(p.get('maps', p.get('range'))), 'size': size, 'nExtras': n_ex,
                    'cards': cards, 'extras': extras, 'skirmish': skc, 'notes': notes})
    sk_top = P.get('skirmish', P.get('skirmishCards'))
    if isinstance(sk_top, dict):
        for mk, v in sk_top.items():
            ids = _ids_in(v, known, [])
            for c in ids: src[c] = 'skirmish'
            skir[str(mk)] = ids
    elif isinstance(sk_top, list):
        for c in _ids_in(sk_top, known, []): src[c] = 'skirmish'
    for c in _ids_in(P.get('mapOnly'), known, []): src[c] = 'Special'
    for c in _ids_in(P.get('starterOnList'), known, []): src[c] = 'starter'
    sched = [s for s in P.get('schedule') or [] if isinstance(s, dict)]
    flags = P.get('flags') if isinstance(P.get('flags'), dict) else {}
    return {'packs': out, 'src': src, 'skirByMap': skir, 'parsed': bool(out or src), 'schedule': sched, 'flags': flags,
            'out': {k: v for k, v in (flags.get('outOfPacks') or {}).items()} if isinstance(flags.get('outOfPacks'), dict) else {}}


ERAS = [('0-20', 0, 20), ('21-40', 21, 40), ('41-60', 41, 60)]


def norm_faction2(F, known):
    """FACTION2 -> {sides: [{side, pool, eras: {era: [ids]}, track: [[map, id, copies, note]], ids}], generic: [ids], cards: {id: record}, src: {id: side}}.
    Its shape (2026-12-01): sides {side: {poolSide, cards: [{id, name, rarity, map, at, cost, wait, statsNow, attack, health, skills, new, changed, skip}],
    track: [{map, card, copies, at, skip}]}}, generic [card records], leaveThePool, joinThePool, rules. Other shapes: the card ids it holds, by side."""
    if not isinstance(F, dict) or F.get('_error'): return None
    recs = {}
    def take(lst, side):
        ids = []
        for c in lst or []:
            if isinstance(c, dict) and c.get('id'):
                recs[c['id']] = dict(c, side=c.get('side') or side); ids.append(c['id'])
            elif isinstance(c, str): ids.append(c)
        return ids
    sides_raw = F.get('sides')
    if isinstance(sides_raw, list): items = [(str(s.get('side') or s.get('id') or s.get('name') or i), s) for i, s in enumerate(sides_raw) if isinstance(s, dict)]
    elif isinstance(sides_raw, dict): items = list(sides_raw.items())
    else: items = [(k, v) for k, v in F.items() if not k.startswith('_') and isinstance(v, dict) and re.search(r'era|track|cards', json.dumps(v)[:4000])
                   and k.lower() not in ('generic', 'rules', 'decisions')]
    sides, src = [], {}
    for name, sd in items:
        if not isinstance(sd, dict): continue
        ids = take(sd.get('cards'), name) if isinstance(sd.get('cards'), list) else []
        allk = known | set(recs)
        if not ids: ids = _ids_in(sd, allk, [])
        eras = {}
        er = sd.get('eras') if isinstance(sd.get('eras'), dict) else None
        if er: eras = {str(k): _ids_in(v, allk, []) for k, v in er.items()}
        else:
            for lab, lo, hi in ERAS: eras[lab] = [i for i in ids if isinstance((recs.get(i) or {}).get('map'), int) and lo <= recs[i]['map'] <= hi]
        track = []
        tr = sd.get('track', sd.get('predictable'))
        if isinstance(tr, dict): tr = [{'map': k, 'card': v} for k, v in tr.items()]
        for t in tr or []:
            if isinstance(t, dict):
                cid = t.get('card') or t.get('id') or (_ids_in(t, allk, []) or [''])[0]
                note = ', '.join(x for x in (('tutorial ' + t['at']) if t.get('at') else '', 'rarity-up skip' if t.get('skip') else '') if x)
                track.append([t.get('map', t.get('at')), cid, t.get('copies') or '', note])
        for c in ids: src.setdefault(c, str(name))
        sides.append({'side': str(name), 'pool': sd.get('poolSide') or '', 'eras': eras, 'track': track, 'ids': ids})
    gen = F.get('generic', F.get('genericCards'))
    generic = take(gen, 'generic') if isinstance(gen, list) else _ids_in(gen, known, []) if gen is not None else []
    for c in generic: src[c] = 'generic'
    moves = [[m.get('id'), 'leaves: ' + str(m.get('to') or ''), m.get('why') or ''] for m in F.get('leaveThePool') or [] if isinstance(m, dict)] + \
            [[m.get('id'), 'joins', m.get('why') or ''] for m in F.get('joinThePool') or [] if isinstance(m, dict)]
    return {'sides': sides, 'generic': generic, 'src': src, 'cards': recs, 'moves': moves, 'parsed': bool(sides)}


def review(root, skip=()):
    """The tab's data. skip: input names (INPUTS keys) to treat as missing (the test's 'pending' run)."""
    I = {k: (None if k in skip else _load(root, *D, f)) for k, f in INPUTS.items()}
    canon = _load(root, 'canonical', 'cards.json') or []
    by = {c['id']: c for c in canon if isinstance(c, dict) and c.get('id')}
    hc = _load(root, 'docs', 'balance', 'hub-cards.json') or {}
    labels = {s['key']: s.get('label') or s['key'] for s in hc.get('skills', [])}
    CM, NC, SD, SV, F3 = (I[k] if isinstance(I[k], dict) and not I[k].get('_error') else None for k in ('cardmap1', 'newcards3', 'skilldist1', 'skillvar1', 'field3'))
    newc = {c['id']: c for c in (NC or {}).get('cards', [])}
    edits = {e['id']: e for e in (NC or {}).get('edits', [])}
    known = set(by) | set(newc) | set(k for k in (SV or {}) if not k.startswith('_'))
    F2 = norm_faction2(I['faction2'], known); known |= set((F2 or {}).get('cards') or {})
    P2 = norm_packs2(I['packs2'], known)
    status = {k: ('pending' if I[k] is None else 'error: ' + I[k]['_error'] if isinstance(I[k], dict) and I[k].get('_error') else 'ok') for k in INPUTS}
    if status['packs2'] == 'ok' and not (P2 or {}).get('parsed'): status['packs2'] = 'ok (shape not recognised: shown as raw data)'
    if status['faction2'] == 'ok' and not (F2 or {}).get('parsed'): status['faction2'] = 'ok (shape not recognised: shown as raw data)'

    # runs and maps (CARDMAP1 names; SKILLDIST1 letters and ranges)
    runs_sd = (SD or {}).get('runs') or {}
    maps = {}
    for i in range(41):
        m = (CM or {}).get(str(i)) or {}
        f = (F3 or {}).get(str(i)) or {}
        maps[i] = {'n': i, 'id': m.get('mapId') or f.get('mapId') or '', 'name': m.get('name') or f.get('name') or f'Map {i}', 'run': m.get('run') or '',
                   'new': bool(m.get('new')), 'carried': m.get('carried') or []}
    for i, m in maps.items():
        if not m['run']:
            m['run'] = next((f'{k} ({r})' for k, r in runs_sd.items() if k != 'Kit' and _pack_range(r) and _pack_range(r)[0] <= i <= _pack_range(r)[1]), '?')
    run_of_letter = {m['run'].split(' ')[0]: m['run'] for m in maps.values()}
    run_of_letter['Kit'] = 'Kit (starter decks)'

    # pack of a map (CARDMAP1 ranges), pack pools
    packs1 = {k: v for k, v in ((CM or {}).get('packs') or {}).items() if isinstance(v, dict)}
    def pack_for_map(n):
        for k, v in packs1.items():
            r = _pack_range(v.get('maps'))
            if r and r[0] <= n <= r[1]: return k
        return None
    in_pack = {}
    for k, v in packs1.items():
        for kind in ('skills3', 'bonus', 'fromLists'):
            for c in v.get(kind) or []: in_pack.setdefault(c, (k, kind))

    # where each card sits: (map number, placement, side map)
    place = {}
    for i in range(41):
        m = (CM or {}).get(str(i)) or {}
        for kind in ('cards', 'special', 'packBonus'):
            for c in m.get(kind) or []: place.setdefault(c, {'map': i, 'how': kind, 'side': ''})
    for sid, s in ((CM or {}).get('sideMaps') or {}).items():
        if not isinstance(s, dict): continue
        for kind in ('cards', 'special'):
            for c in s.get(kind) or []: place.setdefault(c, {'map': s.get('opensFromMap'), 'how': kind, 'side': s.get('name') or sid})
    for p in (NC or {}).get('placement', []):
        how = p.get('how') or ''
        place.setdefault(p['id'], {'map': p.get('map'), 'how': 'special' if 'Special' in how else 'skirmish' if 'skirmish' in how else 'pack' if 'Pack' in how else 'cards', 'side': '', 'packTier': (p.get('source') or {}).get('tier')})
    for cid, v in (SV or {}).items():
        if cid.startswith('_') or not isinstance(v, dict): continue
        p = place.setdefault(cid, {'map': v.get('map'), 'how': 'kit' if v.get('run') == 'Kit' else 'pack' if cid in in_pack else 'cards', 'side': ''})
        if v.get('run') == 'Kit': p['how'] = 'kit'
        if isinstance(v.get('map'), int): p['map'] = v['map']
    simp = {s['card']: s for s in (SD or {}).get('simplify', [])}

    def source(cid, p, c):
        if F2 and cid in F2['src']: return f"faction ({F2['src'][cid]})"
        if P2 and cid in P2['src']: return P2['src'][cid]
        if P2 and cid in P2['out']: return 'out of packs'
        if P2 and cid in (P2['flags'].get('notUsedPackset1Suggestions') or []): return 'dropped (PACKS2)'
        if p['how'] == 'kit' or (c and (c.get('rarity') == 'starter' or (c.get('source') or {}).get('kind') == 'base' or c.get('basic'))): return 'starter'
        if P2: return 'not in PACKS2'
        if p['how'] == 'special': return 'Special'
        if p['how'] == 'skirmish': return 'skirmish'
        if p.get('packTier'): return f"pack {p['packTier']}"
        if p['how'] == 'packBonus' or (cid in in_pack and in_pack[cid][1] in ('skills3', 'bonus')): return f"pack {in_pack[cid][0] if cid in in_pack else pack_for_map(p['map'] or 0)}"
        if c and (c.get('source') or {}).get('kind') == 'map': return 'skirmish'
        if cid in in_pack: return f'pack {in_pack[cid][0]}'
        return 'map'

    cards = []
    for cid, p in place.items():
        if not isinstance(p.get('map'), int) or not 0 <= p['map'] <= 40: continue
        c = by.get(cid); nc = newc.get(cid); sv = (SV or {}).get(cid) if SV else None; base = c or nc or {}
        now = (sv or {}).get('from') if sv else (fmt_effects(c.get('effects'), labels) + _lvl(c.get('levelSkills'), labels) if c else [])
        if sv:
            to = sv.get('to') or {}
            prop = list(to.get('l1') or []) + [f'L5: {x}' for x in to.get('l5') or []] + [f'L10: {x}' for x in to.get('l10') or []]
            psrc = 'SKILLVAR1'
        elif base.get('name') in simp:
            s = simp[base['name']]; prop = [x.strip() for x in re.split(r'[;·]', s['to']) if x.strip()]; psrc = 'SKILLDIST1'
            if s.get('move'): prop.append('(' + s['move'] + ')')
        elif cid in edits and 'effects' in edits[cid].get('set', {}):
            e = edits[cid]['set']; prop = fmt_effects(e['effects'], labels) + _lvl(e.get('levelSkills'), labels); psrc = 'NEWCARDS3'
        elif nc:
            prop = fmt_effects(nc.get('effects'), labels) + _lvl(nc.get('levelSkills'), labels); psrc = 'NEWCARDS3'
        else: prop = None; psrc = ''
        if nc and not sv: now = []
        lines = prop if prop is not None else now
        flag = (sv or {}).get('flag') or ''
        stat = ''
        if cid in edits:
            s, w = edits[cid].get('set', {}), edits[cid].get('was', {})
            stat = ', '.join(f"{_words(k)} {w.get(k, '?')} → {s[k]}" for k in ('attack', 'health', 'cost', 'wait') if k in s)
        m_b = re.search(r'stats would need ([^()]+)', flag)
        if m_b: stat = (stat + '; ' if stat else '') + m_b.group(1).strip()
        magical = flag.startswith('MAGICAL') or (base.get('subtype') in MAGIC_SUB) or base.get('dmgType') == 'magic'
        fl = [x for x, on in (('magical', magical), ('new', bool(nc) or (not c and not nc)), ('stat', bool(stat)),
                              ('trigger', _is_trig(lines, (sv or {}).get('toEffects') if sv else (nc or c or {}).get('effects') if prop is None or nc else None))) if on]
        mp = maps[p['map']]
        run = run_of_letter.get((sv or {}).get('run'), mp['run']) if sv else ('Kit (starter decks)' if p['how'] == 'kit' else mp['run'])
        cards.append({'id': cid, 'n': base.get('name') or cid, 'r': base.get('rarity') or '', 'a': base.get('attack'), 'h': base.get('health'), 'c': base.get('cost'),
                      'map': p['map'], 'side': p.get('side') or '', 'run': run, 'now': now, 'to': prop, 'ps': psrc, 'src': source(cid, p, c), 'fl': fl, 'stat': stat,
                      'note': '' if flag.startswith(('MAGICAL', 'BUDGET')) else flag, 'kind': _kind((sv or {}).get('combo'), lines), 'combo': (sv or {}).get('combo') or '',
                      'bud': (sv or {}).get('budgetPct')})
    listed = {c['id'] for c in cards}
    for cid, f in ((F2 or {}).get('cards') or {}).items():   # FACTION2: its cards on Maps 0-40, source "faction (side)"
        if cid in listed or not isinstance(f.get('map'), int) or not 0 <= f['map'] <= 40: continue
        c = by.get(cid); sk = str(f.get('skills') or '')
        to = [] if sk.startswith('plain') or not sk else [x.strip() for x in re.split(r',\s*(?![^()]*\))', sk) if x.strip()]
        now = fmt_effects(c.get('effects'), labels) + _lvl(c.get('levelSkills'), labels) if c else []
        sn, sp = str(f.get('statsNow') or ''), f"{f.get('attack')}/{f.get('health')}"
        stat = f'{sn} → {sp}' if sn and f.get('attack') is not None and sn != sp else ''
        fl = [x for x, on in (('new', bool(f.get('new')) or not c), ('stat', bool(stat)), ('trigger', _is_trig(to))) if on]
        cards.append({'id': cid, 'n': f.get('name') or cid, 'r': f.get('rarity') or '', 'a': f.get('attack'), 'h': f.get('health'), 'c': f.get('cost'), 'map': f['map'], 'side': '',
                      'run': maps[f['map']]['run'], 'now': now, 'to': to, 'ps': 'FACTION2', 'src': f"faction ({f.get('side')})", 'fl': fl, 'stat': stat,
                      'note': (f.get('form') or '') + (' · track ' + str(f['at']) if f.get('at') else '') + (' · rarity-up skip' if f.get('skip') else ''),
                      'kind': _kind(None, to), 'combo': '', 'bud': f.get('use')})
    run_order = ['Kit (starter decks)'] + [maps[i]['run'] for i in range(41)]
    cards.sort(key=lambda x: (run_order.index(x['run']) if x['run'] in run_order else 99, x['map'], x['side'], ['Special', 'skirmish'].count(x['src']) * -1, RARITY.index(x['r']) if x['r'] in RARITY else 0, x['n']))

    # skirmish list (FIELD3 fights, CONQUEST_MAPS decks and leaders, BOSSLVL1)
    CQ = {m['id']: m for m in conquest_maps(root)}
    fields = (F3 or {}).get('_fields') or {}
    fname = lambda k: (fields.get(k) or {}).get('name', _words(k)) + ('' if (fields.get(k) or {}).get('built', True) else ' (not built)')
    step = ((_load(root, 'canonical', 'upgrade-costs.json') or {}).get('forgeStepDust')) or []
    nm = lambda i: (by.get(i) or newc.get(i) or ((F2 or {}).get('cards') or {}).get(i) or {}).get('name') or i
    def strongest(deck):
        ids = [i for i in deck if i in by]
        ids.sort(key=lambda i: (-(RARITY.index(by[i].get('rarity') or 'common') if (by[i].get('rarity') or 'common') in RARITY else 1), -((by[i].get('attack') or 0) + (by[i].get('health') or 0) * 0.5)))
        return ids[:1]
    rewards_now = {}
    for c in canon:
        s = c.get('source') or {}
        if s.get('kind') == 'map' and s.get('node'): rewards_now.setdefault((s.get('id'), s['node']), []).append(c.get('name') or c['id'])
    fights = []
    for i in range(41):
        f = (F3 or {}).get(str(i))
        if not isinstance(f, dict): continue
        q = CQ.get(f.get('mapId')) or {}; nodes = {n['key']: n for n in q.get('nodes', [])}
        k = 2 + max(0, (i - 1) // 10)
        boss = f.get('boss') or {}
        def lead(n, isb=False):
            if not n: return [], ''
            if n.get('leaders'): return n['leaders'], 'set'
            if (n.get('kind') or 'skirmish') == 'skirmish' and i < 2 and not isb: return [], 'none'   # SKIRMISH_LEADER_FROM_MAP = 2: a Map 0-1 skirmish has none
            if n.get('showcase') and n['showcase'] in n.get('deck', {}): return [n['showcase']], 'showcase'
            return strongest(n.get('deck', {})), 'auto'
        rows, seen = [], {}
        keys = list((f.get('fights') or {}).keys()) + ([boss['node']] if boss.get('node') else [])
        for key in keys:
            isb = key == boss.get('node'); n = nodes.get(key); ld, how = lead(n, isb)
            fl = boss.get('picks') if isb else (f.get('fights') or {}).get(key)
            tuned = boss.get('tuned') or {} if isb else {}
            row = {'key': key, 'name': (n or {}).get('name') or '', 'kind': (n or {}).get('kind') or '', 'boss': isb, 'size': sum((n or {}).get('deck', {}).values()),
                   'leaders': [nm(x) for x in ld], 'lhow': how, 'fields': [fname(x) + (' ⬆ ' + ', '.join(a if b is True else f'{a} {b}' for a, b in tuned[x].items()) if x in tuned else '') for x in fl or []],
                   'rewardsNow': rewards_now.get((f.get('mapId'), key), []), 'pending': n is None}
            if isb:
                row['k'] = k; row['exp'] = step[k] if k < len(step) else None
                row['reused'] = [kk for kk in seen if set(ld) & seen[kk]] if ld else []
            if n: seen[key] = set(n.get('deck', {}))
            rows.append(row)
        sk2 = ((P2 or {}).get('skirByMap') or {}).get(str(i))
        fights.append({'n': i, 'name': f.get('name') or maps[i]['name'], 'run': maps[i]['run'], 'pending': bool(f.get('pending')), 'pool': [fname(x) for x in f.get('pool') or []],
                       'rows': rows, 'skirmish2': [nm(x) for x in sk2] if sk2 is not None else None})

    # packs: PACKS2, else CARDMAP1's six packs as the fallback (labelled)
    packs_cm = [{'name': f'Pack {k}', 'maps': v.get('maps', ''), 'size': len(v.get('fromLists') or []) + len(v.get('skills3') or []) + len(v.get('bonus') or []),
                 'nExtras': len(v.get('skills3') or []) + len(v.get('bonus') or []), 'cards': v.get('fromLists') or [], 'extras': (v.get('skills3') or []) + (v.get('bonus') or [])}
                for k, v in packs1.items()]
    def named(pl): return [dict(p, cards=[nm(x) for x in p['cards']], extras=[nm(x) for x in p['extras']], skirmish=[nm(x) for x in p.get('skirmish') or []]) for p in pl]
    fac = None
    if F2 and F2['parsed']:
        def fc(i):
            f = F2['cards'].get(i) or {}; return [nm(i), f.get('rarity') or (by.get(i) or {}).get('rarity') or '', f.get('map'), str(f.get('skills') or ''), bool(f.get('new'))]
        fac = {'sides': [dict(s, eras={e: [fc(x) for x in v] for e, v in s['eras'].items()}, track=[[t[0], nm(t[1]), t[2], t[3]] for t in s['track']], ids=[nm(x) for x in s['ids']]) for s in F2['sides']],
               'generic': [fc(x) for x in F2['generic']], 'moves': [[nm(m[0]), m[1], m[2]] for m in F2['moves']]}
    raw = lambda k: {kk: vv for kk, vv in I[k].items()} if isinstance(I[k], dict) and not I[k].get('_error') else None
    return {'status': status, 'files': {k: '/'.join(D) + '/' + f for k, f in INPUTS.items()}, 'cards': cards, 'fights': fights,
            'runs': list(dict.fromkeys(r for r in run_order if r)), 'stepDust': step,
            'packs2': named(P2['packs']) if P2 and P2['packs'] else None,
            'packs2sched': [[x.get('pack'), x.get('fromMap'), x.get('toMap')] for x in P2['schedule']] if P2 else None,
            'packs2flags': {k: ([nm(x) for x in v] if isinstance(v, list) else {nm(a): b for a, b in v.items()} if isinstance(v, dict) else v) for k, v in P2['flags'].items()} if P2 else None, 'packsCM': named(packs_cm) if packs_cm else None,
            'packs2raw': raw('packs2') if status['packs2'].startswith('ok (shape') else None,
            'faction2': fac, 'faction2raw': raw('faction2') if status['faction2'].startswith('ok (shape') else None}


if __name__ == '__main__':
    import sys
    R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
    d = review(R, skip=tuple(sys.argv[1:]))
    print(json.dumps({'status': d['status'], 'cards': len(d['cards']), 'fights': sum(len(f['rows']) for f in d['fights'])}, ensure_ascii=False))
