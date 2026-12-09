#!/usr/bin/env python3
# 2026-12-10 (package RD0, owner 12-10 00:23: "redesign, rebalance, reassign ALL the cards (and biomes if they need moving)"): the redesign
# worklist, one row per card on Maps 0-40. Reads the facts (node tools/rd0/facts_2026_12_10.js > /tmp/rd0-facts.json; the game's own
# kind, first map, lists, road decks and the budget pass's band), SKDIST3's spread (docs/design/skdist3-maps-2026-12-09.tsv) and the owner's
# 12-08 design pass (his biome card lists). Map numbers are the SHEET's (SKDIST3); the game ids are given beside them.
#   python3 tools/rd0/worklist_2026_12_10.py /tmp/rd0-facts.json  -> docs/design/redesign-1210/worklist.tsv (+ moves.json for the pool step)
import csv, json, re, sys, collections, os
ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
F = json.load(open(sys.argv[1] if len(sys.argv) > 1 else '/tmp/rd0-facts.json'))
OUT = os.path.join(ROOT, 'docs', 'design', 'redesign-1210')
os.makedirs(OUT, exist_ok=True)
C, MAPS = F['cards'], F['maps']
# game map id -> sheet number (SKDIST3 section "Map numbers are your sheet's"; game 24 is Reserved, 37-40 Reserved)
SHEET = {m['id']: m['num'] for m in MAPS if not m['parent'] and m['num'] <= 27 and not m['id'].startswith('r')}
SHEET.update({'m22': 24, 'mbb': 28, 'm4': 31, 'mwg': 32, 'mjr': 33, 'm3': 37, 'm9': 38, 'me': 39, 'm11': 40})
# side maps by the sheet's label (8a opens after 8, 9a after 9, 14a after 14, 22a with 22); others take their parent's number
SIDE = {'mg': (8, '8a'), 'mz': (9, '9a'), 'ms': (14, '14a'), 'mm': (9, '9b'), 'mif': (22, '22a'), 'mtut': (0, '0a'), 'mtut12': (0, '0a')}
NAME = {m['id']: m['name'] for m in MAPS}
NEWMAPS = {29: 'The Caravan Market (new)', 30: 'The River Fort (new)', 34: 'Deep Jungle: Dusk (new)', 35: 'The Strangler Fig (new)', 36: 'Storm Night (new)'}
SHEETNAME = {v: NAME[k] for k, v in SHEET.items()}; SHEETNAME.update(NEWMAPS)
GAMEID = {v: k for k, v in SHEET.items()}

# ---- skill key -> the sheet map where it is first learnt (SKDIST3 maps TSV: New skills and riders; lights; Specials ride on their map)
P = {}
def put(m, *ks):
    for k in ks: P[k] = m
put(0, 'tide', 'tideGrant', 'flying', 'diurnal', 'hatchling', 'evasive', 'foraging', 'regen', 'swarm', 'draw')
put(1, 'nocturnal', 'crepuscular', 'slow', 'thorns', 'inspiring', 'poison', 'guardian', 'nursing', 'esprit', 'thanatosis')
put(2, 'plunder', 'swift', 'pickpocket', 'speed', 'quick')
put(3, 'pierce', 'armor', 'shield')
put(4, 'reach', 'delivery', 'deliveryEvery', 'rampart')
put(5, 'arrow', 'pounce')
put(6, 'bleed', 'ambush')
put(7, 'parasite', 'strangle', 'constrict', 'tangle')
put(8, 'poisonPowder', 'sleepPowder', 'bloomCopy', 'poisonBarbs', 'octolash')
put(9, 'stealth', 'overwhelm', 'paralysisPowder', 'recoil', 'proliferate')
put(10, 'taunt', 'twinStrike')
put(11, 'illuminate', 'carrion', 'harbinger', 'brood', 'broodkeeper')
put(12, 'electricity', 'keenSense', 'darksight', 'waterBolt', 'shockBolt', 'lightning', 'dogfighter', 'crabClaws')
put(13, 'onDeathSpawn', 'spawnCard', 'fork', 'trident', 'sweepFork')
put(14, 'wave', 'ink', 'herbalist')
put(15, 'cure', 'stunOnHit', 'stun', 'paralyze')
put(16, 'empower', 'sap', 'sweep', 'poisonBolt', 'poisonArrow')
put(17, 'siege', 'exploit', 'mighty', 'carnage', 'snipe', 'sleepDart')
put(18, 'pack', 'sturdy', 'web', 'bulldoze', 'bola', 'packLeader', 'packHowl')
put(19, 'trap', 'intimidate', 'dry')
put(20, 'expose', 'rage', 'desperado', 'fireArrow', 'fireBolt', 'cinder')
put(21, 'prepare', 'freeze', 'serratedArrow')
put(22, 'momentum', 'rend', 'brittle', 'rendPlay', 'harden', 'embolden', 'iceBolt', 'iceArrow', 'frostbite')
put(23, 'delay', 'enfeeble', 'offspring', 'stagger', 'feeble')
put(24, 'wither', 'wound', 'immolation', 'dynamite', 'heat', 'fragile', 'decay')
put(25, 'backstab', 'hibernate', 'blitz', 'mountainClimber')
put(26, 'crack', 'gorge', 'archer', 'twinShot', 'fletcher')
put(27, 'anchor', 'smokeBomb')
put(28, 'devour', 'rainmaker', 'frenzy', 'puncture')
put(29, 'pitchfork', 'bounty')
put(30, 'helmet', 'formation', 'loneWolf', 'hasten', 'bulwark', 'volley')
put(31, 'stem', 'excavate', 'acidBolt', 'purblind')
put(32, 'echolocation', 'masonry', 'shell', 'gash')
put(33, 'mimic', 'boomerang', 'spawner', 'bloodlust')
put(34, 'poisonous', 'sentinel', 'durian')
put(35, 'evolute', 'alpha', 'relict', 'revive')
put(36, 'chrysalis', 'warningColours')
put(37, 'detonate', 'chilli')
put(38, 'immunity', 'omega')
put(39, 'pulverise', 'earthquake', 'petrify', 'spitfire')
put(40, 'fortify', 'loyal', 'huge', 'leader', 'lastStand', 'kingSlayer')
RETIRED = {'corrode': 'Corrode retired (SKDIST3 section 1)', 'magpie': 'Magpie out (owner 12-09)'}
# attack-down kept skills with no SKDIST3 home: proposed to ride with Intimidate (19), the attack-down group's 0-40 premiere
PROPOSED = {'daunt': 19, 'weaken': 19, 'stench': 19, 'hunter': 12}
SPECIAL = {'thanatosis', 'octolash', 'crabClaws', 'brood', 'broodkeeper', 'herbalist', 'fletcher', 'packLeader', 'proliferate', 'bloodlust'}
MERGE = {'snipe': 'Arrow {aim: open}', 'bola': 'Arrow {pin}', 'pickpocket': 'Plunder {gear}', 'fork': 'Cleave {Fork}', 'trident': 'Cleave {Trident}',
         'octolash': 'Cleave {Octolash}', 'bulldoze': 'Cleave {Bulldoze}', 'sweep': 'Cleave', 'wound': 'Wither {1 round}', 'rend': 'Embrittle',
         'rendPlay': 'Embrittle (On Emerge)', 'brittle': 'Embrittle', 'lightning': 'Pounce {shock}', 'darksight': 'Keen Sense {dark}',
         'poisonBarbs': 'Thorns {poison}', 'dynamite': 'Immolation {fuse 3}', 'stagger': 'Feeble token', 'puncture': 'Siege {every hit}',
         'loneWolf': 'Formation {empty slots}', 'nursing': 'Heal {ally}', 'regen': 'Heal {self} (Regenerate)', 'paralysisPowder': 'Powders {stun}',
         'sleepPowder': 'Powders {sleep}', 'overwhelm': 'Stampede', 'sap': 'Leech', 'poison': 'Venomous', 'harden': 'Sturdy (Harden gives it)',
         'embolden': 'Mighty (Embolden gives it)', 'quick': 'Speed', 'hunter': 'Cull', 'bulwark': 'Spawn {Log Wall}', 'rampart': 'Guardian {bramble}',
         'fireArrow': 'Arrow (Flaming)', 'fireBolt': 'Cinder (Arrow kind)', 'iceBolt': 'Ice (Arrow kind)', 'shockBolt': 'Spark (Arrow kind)',
         'waterBolt': 'Water Bolt (Arrow kind)', 'poisonBolt': 'Poison Arrow (Arrow kind)'}
LIGHT = {'tide', 'flying', 'diurnal', 'nocturnal', 'slow', 'recoil', 'dry', 'frostbite', 'heat', 'mountainClimber', 'hatchling', 'leader'}
# trigger forms: the action ('do') decides; On Perish forms open on 13, On Ready heals on 14, On Action on 32, On Pitch on 33
DO = {'drawCard': 0, 'gain': 0, 'heal': 1, 'shield': 3, 'poison': 1, 'bleed': 6, 'damage': 5, 'stun': 15, 'buff': 16, 'spawn': 13, 'weaken': 19,
      'grant': 16, 'armor': 3, 'expose': 20, 'wet': 12, 'freeze': 21, 'burn': 20, 'rend': 22, 'enfeeble': 23}
ON = {'onDeath': 13, 'onAction': 32, 'onPitch': 33}
def trig_p(t):
    d, o = t.get('do'), t.get('on')
    p = DO.get(d)
    if d == 'damage' and o == 'onSpawn': p = 11
    if d == 'damage' and o == 'onDeath': p = 27
    if d == 'heal' and o == 'onReady': p = 14
    if o == 'onDeath':   # SKDIST3: Spawn (On Perish) 13, Venomous (On Perish) 24, Deal damage 27, Draw 31, Poisonous 34, heal 39
        p = {'poison': 34 if t.get('who') == 'killer' else 24, 'damage': 27, 'drawCard': 31, 'heal': 39, 'spawn': 13}.get(d, max(p, 13))
        return p
    if p is None: return None
    return max(p, ON.get(o, 0))
ICON = {'onSpawn': '⬆️', 'onDeath': '💀', 'onAttack': 'On Strike', 'onAttacked': 'On Struck', 'onKill': 'On Kill', 'onReady': 'On Ready',
        'onPitch': '🃏', 'onAction': 'On Action', 'perTurn': 'each turn', 'onHealed': 'On Healed', 'onAllyPlayed': 'On Ally Played'}
def skills_of(c):
    """[(label, key, premiere or None)] for the card's Level 1 skills and every skill its level table adds"""
    out, seen = [], set()
    def add(e, later):
        for k, v in (e or {}).items():
            if k == 'triggers':
                for t in (v if isinstance(v, list) else []):
                    lab = '%s %s' % (ICON.get(t.get('on'), t.get('on')), t.get('do'))
                    if lab in seen: continue
                    seen.add(lab); out.append((lab + (' (later)' if later else ''), 'trigger:' + str(t.get('do')), trig_p(t)))
                continue
            if k == 'arrow' and isinstance(v, dict):   # the shot's kind (ENG39): type + form name the bolt or the elemental arrow
                t, fm = v.get('type'), v.get('form')
                k = {('fire', None): 'fireArrow', ('ice', None): 'iceArrow', ('fire', 'bolt'): 'fireBolt', ('ice', 'bolt'): 'iceBolt', ('poison', 'bolt'): 'poisonBolt',
                     ('shock', 'bolt'): 'shockBolt', ('water', 'bolt'): 'waterBolt', ('acid', 'bolt'): 'acidBolt'}.get((t, fm), 'archer' if v.get('swings') == 'never' else 'arrow')
                v = v.get('v', True)
            if k in seen or k in ('summonLimit', 'levelLock'): continue
            seen.add(k); p = P.get(k, PROPOSED.get(k))
            n = '' if v is True else (str(v) if isinstance(v, (int, float, str)) else '')
            out.append((k + (' ' + n if n and len(n) < 8 else '') + (' (later)' if later else ''), k, p))
    add(c['effects'], False)
    for L in sorted(c.get('levelSkills') or {}, key=lambda x: int(x) if str(x).isdigit() else 99):
        add((c['levelSkills'] or {}).get(L), True)
    return out
# ---- substitutes by role (the first one learnt by the card's map wins)
SUB = {
 'fireArrow': ['fireArrow', 'poisonBarbs', 'arrow'], 'fireBolt': ['fireBolt', 'arrow'], 'corrode': ['intimidate', 'poison', 'pierce'],
 'daunt': ['intimidate', 'ink', 'thorns'], 'weaken': ['intimidate', 'thorns'], 'stench': ['intimidate', 'thorns'], 'enfeeble': ['enfeeble', 'intimidate', 'thorns'],
 'stagger': ['enfeeble', 'intimidate', 'thorns'], 'rend': ['rend', 'exploit', 'pierce'], 'brittle': ['brittle', 'exploit', 'pierce'],
 'rendPlay': ['rendPlay', 'exploit', 'pierce'], 'sturdy': ['sturdy', 'armor'], 'harden': ['harden', 'sturdy', 'armor'], 'mighty': ['mighty', 'inspiring'],
 'embolden': ['embolden', 'mighty', 'inspiring'], 'keenSense': ['keenSense', 'illuminate', 'evasive'], 'darksight': ['darksight', 'illuminate', 'evasive'],
 'sap': ['sap', 'regen'], 'sweep': ['sweep', 'fork', 'overwhelm', 'pierce'], 'bulldoze': ['bulldoze', 'fork', 'overwhelm'], 'fork': ['fork', 'overwhelm'],
 'trident': ['trident', 'overwhelm'], 'siege': ['siege', 'overwhelm', 'pierce'], 'puncture': ['puncture', 'siege', 'overwhelm'], 'expose': ['expose', 'illuminate'],
 'trap': ['trap', 'ambush'], 'web': ['web', 'strangle'], 'electricity': ['electricity', 'arrow', 'pounce'], 'shockBolt': ['shockBolt', 'arrow'],
 'waterBolt': ['waterBolt', 'arrow'], 'stealth': ['stealth', 'evasive'], 'taunt': ['taunt', 'guardian'], 'carrion': ['carrion', 'regen'],
 'illuminate': ['illuminate', 'evasive'], 'cure': ['cure', 'nursing'], 'wave': ['wave', 'reach'], 'pack': ['pack', 'swarm'], 'packHowl': ['pack', 'swarm'],
 'exploit': ['exploit', 'pierce'], 'snipe': ['snipe', 'arrow'], 'twinStrike': ['twinStrike', 'overwhelm'], 'frenzy': ['frenzy', 'twinStrike'],
 'prepare': ['prepare', 'swift'], 'momentum': ['momentum', 'overwhelm'], 'delay': ['delay', 'paralysisPowder'], 'backstab': ['backstab', 'ambush'],
 'crack': ['crack', 'pierce'], 'anchor': ['anchor', 'armor'], 'smokeBomb': ['smokeBomb', 'evasive'], 'immunity': ['immunity', 'cure'],
 'excavate': ['excavate', 'foraging'], 'pulverise': ['pulverise', 'siege', 'pierce'], 'gash': ['gash', 'bleed'], 'shell': ['shell', 'armor'],
 'mountainClimber': ['mountainClimber', 'evasive'], 'heat': ['heat', 'dry'], 'frostbite': ['frostbite', 'slow'], 'wound': ['wound', 'bleed'],
 'offspring': ['offspring', 'onDeathSpawn', 'hatchling'], 'loneWolf': ['loneWolf', 'ambush'], 'volley': ['volley', 'arrow'], 'bulwark': ['bulwark', 'guardian'],
 'bounty': ['bounty', 'delivery'], 'dynamite': ['dynamite', 'pounce'], 'spawner': ['spawner', 'onDeathSpawn'], 'onDeathSpawn': ['onDeathSpawn', 'hatchling'],
 'iceBolt': ['iceBolt', 'arrow'], 'iceArrow': ['iceArrow', 'arrow'], 'poisonBolt': ['poisonBolt', 'poison'], 'dogfighter': ['dogfighter', 'pierce'],
 'keen': ['keenSense', 'evasive'], 'strangle': ['strangle', 'slow'], 'tangle': ['tangle', 'slow'], 'parasite': ['parasite', 'sap', 'regen'],
 'bleed': ['bleed', 'poison'], 'ambush': ['ambush', 'thorns'], 'overwhelm': ['overwhelm', 'pierce'], 'poisonPowder': ['poisonPowder', 'poison'],
 'sleepPowder': ['sleepPowder', 'slow'], 'paralysisPowder': ['paralysisPowder', 'slow'], 'bloomCopy': ['bloomCopy', 'hatchling'], 'reach': ['reach', 'arrow'],
 'delivery': ['delivery', 'foraging'], 'arrow': ['arrow', 'reach'], 'pounce': ['pounce', 'swift'], 'pierce': ['pierce'], 'armor': ['armor', 'shield'],
 'shield': ['shield', 'armor'], 'plunder': ['plunder', 'foraging'], 'swift': ['swift'], 'intimidate': ['intimidate', 'thorns'], 'rage': ['rage', 'inspiring'],
 'freeze': ['freeze', 'slow'], 'hunter': ['dogfighter', 'pierce'], 'enfeeb': ['intimidate'], 'herbalist': ['herbalist', 'nursing'],
 'leader': ['leader', 'inspiring'], 'heavyMetal': ['armor'], 'encore': ['twinStrike', 'swift'], 'fastForward': ['swift'], 'confuse': ['paralysisPowder', 'slow'],
 'landslide': ['pounce'], 'counterattack': ['thorns'], 'throng': ['swarm'], 'molting': ['regen'], 'invisible': ['stealth', 'evasive'], 'ghost': ['evasive'],
 'storm': ['electricity'], 'trigger:buff': ['inspiring'], 'trigger:poison': ['poison'], 'trigger:stun': ['paralysisPowder'],
 'trigger:damage': ['pounce'], 'trigger:heal': ['nursing'], 'trigger:spawn': ['hatchling'], 'trigger:drawCard': ['foraging'], 'plenty': ['delivery'], 'purblind': ['purblind'], 'decay': ['wound', 'bleed'],
}
def sub_for(k, M, have=()):
    for s in SUB.get(k, []):
        p = P.get(s, PROPOSED.get(s))
        if p is not None and p <= M and s not in have and MERGE.get(s, s) not in have: return s
    return None
def role_of(c, keys):
    a, h = c.get('atk') or 0, c.get('hp') or 0
    K = set(keys)
    if K & {'delivery', 'foraging', 'trigger:drawCard', 'trigger:gain', 'hatchling', 'bloomCopy', 'onDeathSpawn', 'spawnCard', 'prepare', 'offspring', 'excavate', 'bounty'}: return 'engine'
    if K & {'inspiring', 'nursing', 'cure', 'herbalist', 'trigger:buff', 'trigger:heal', 'leader', 'embolden', 'harden', 'esprit'}: return 'support'
    if K & {'guardian', 'taunt', 'rampart', 'bulwark', 'anchor'} or (a == 0 and h > 0) or (a and h / max(a, 1) >= 4.5): return 'wall'
    if K & {'intimidate', 'daunt', 'weaken', 'web', 'strangle', 'poisonPowder', 'paralysisPowder', 'sleepPowder', 'stunOnHit', 'trigger:stun', 'enfeeble', 'freeze', 'tangle', 'wave', 'trap'}: return 'control'
    if K & {'pounce', 'arrow', 'overwhelm', 'siege', 'bleed', 'poison', 'pierce', 'twinStrike', 'sweep', 'fork', 'bulldoze', 'ambush', 'fireArrow', 'fireBolt', 'electricity', 'exploit', 'rage', 'snipe', 'backstab', 'crack'} or (a and h / max(a, 1) <= 2.2): return 'pressure'
    return 'value'

# ---- where each card is today (sheet numbers): main list, side list, special, deck only
# argv[2]: the lists before RD0's own list changes (git show HEAD~:canonical/map-pools.json), so the rows keep the move; the file is the after
pools = json.load(open(sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, 'canonical', 'map-pools.json')))['maps']
AFTER = json.load(open(os.path.join(ROOT, 'canonical', 'map-pools.json')))['maps']
where = collections.defaultdict(list)     # id -> [(sheet num, label, tier)]
deckmap = collections.defaultdict(set)    # id -> sheet maps whose road decks use it
mapcards = collections.defaultdict(set)   # sheet num -> ids on its main list (game list today)
for mid, p in pools.items():
    if mid not in SHEET: continue
    n = SHEET[mid]
    if n > 40: continue
    for x in p.get('cards', []): where[x].append((n, str(n), 'list')); mapcards[n].add(x)
    for sk, lst in (p.get('submaps') or {}).items():
        sn, lab = SIDE.get(sk, (n, '%s/%s' % (n, sk)))
        for x in (lst if isinstance(lst, list) else (lst or {}).get('cards', [])): where[x].append((sn, lab, 'side'))
    for x in p.get('special', []): where[x].append((n, str(n) + '*', 'special'))
for m in MAPS:
    base = m['parent'] or m['id']
    n = SIDE[m['id']][0] if m['id'] in SIDE else SHEET.get(base)
    if n is None or n > 40: continue
    for nd in m['nodes']:
        for x in nd['deck']: deckmap[x].add(SIDE[m['id']][1] if m['id'] in SIDE else n)

# ---- the owner's 12-08 design pass: his card list per map (by name)
byname = collections.defaultdict(list)
for cid, c in C.items():
    if c['test'] or c['token']: continue
    byname[c['name'].lower()].append(cid)
    if c['animal']: byname['~' + c['animal'].lower()].append(cid)
sheetcards = {}     # sheet label -> [(name, [ids], plus)]
rows = list(csv.reader(open(os.path.join(ROOT, 'docs', 'design', 'owner-design-pass-2026-12-08.tsv')), delimiter='\t'))
for r in rows[1:]:
    if len(r) < 9: continue
    mm = re.match(r'(\d+)(a|b)?\s', r[1])
    if not mm: continue
    num = int(mm.group(1))
    if num > 40: continue
    lab = mm.group(1) + (mm.group(2) or '')
    txt = r[8].split(' · ', 1)[1] if ' · ' in r[8] else ''
    items = []
    for nm in [s.strip() for s in txt.split(',') if s.strip()]:
        plus = nm.startswith('+'); nm = nm.lstrip('+ ').strip()
        nm = re.sub(r'\s*\(.*?\)\s*', ' ', nm).strip()
        ids = byname.get(nm.lower(), [])
        how = 'name'
        if not ids:
            ids = byname.get('~' + nm.lower(), []); how = 'animal'
        items.append((nm, ids, plus, how))
    sheetcards[lab] = (num, items)

# ---- SKDIST3's new skills per sheet map (for coverage)
NEWSK = {}
for r in list(csv.reader(open(os.path.join(ROOT, 'docs', 'design', 'skdist3-maps-2026-12-09.tsv')), delimiter='\t'))[1:]:
    NEWSK[int(r[0].split()[0])] = r[2]
NEWKEYS = collections.defaultdict(list)
for k, m in P.items():
    NEWKEYS[m].append(k)

# ---- the rows
scope = set(where) | set(deckmap)
sheet_named = {}   # id -> (sheet label, num) where the owner's sheet names it
for lab, (num, items) in sheetcards.items():
    for nm, ids, plus, how in items:
        if len(ids) == 1 or (how == 'name' and ids):
            for i in ids[:1]:
                sheet_named.setdefault(i, (lab, num, how))
scope |= set(sheet_named)
rowsout, moves = [], []
for cid in sorted(scope):
    c = C.get(cid)
    if not c or c['test']: continue
    if c['token'] and cid not in where: continue
    W = where.get(cid, [])
    lists = sorted({(w[0], w[1]) for w in W if w[2] != 'special'}, key=lambda t: (t[0], t[1]))
    # the first map: a main list first, else a side list; the tutorial's showcase list (0a) is not a home
    cur_first = min([w[0] for w in W if w[2] == 'list'], default=None)
    if cur_first is None: cur_first = min([w[0] for w in W if w[2] == 'side' and w[1] != '0a'], default=None)
    sheet = sheet_named.get(cid)
    notes = []
    kind = c['kind']
    sk = skills_of(c)
    keys = [k for _, k, _ in sk]
    if kind == 'base' and (set(keys) & SPECIAL): kind = 'special'
    if not W or all(w[2] == 'special' for w in W):
        kind = 'enemy-only' if kind in ('base', 'special') and deckmap.get(cid) else kind
    if c['outOfPlay'] and deckmap.get(cid) and kind == 'base': kind = 'enemy-only'
    # new map: the owner's sheet wins where it names the card on another map; else its first list today
    new = cur_first
    action = 'keep'
    if sheet:
        lab, num, how = sheet
        if cur_first is None or (num != cur_first and str(lab) not in {l for _, l in lists}):
            new = num
            action = 'move'
            notes.append('your 12-08 sheet lists it on %s (matched by %s)' % (lab, how))
    if new is None:
        dm = sorted([d for d in deckmap.get(cid, []) if str(d) != '0a'], key=lambda v: int(re.match(r'\d+', str(v)).group()))
        new = int(re.match(r'\d+', str(dm[0])).group()) if dm else None
    if new is None: continue
    newlab = sheet[0] if (sheet and action == 'move') else (str(new))
    # skills against the map's learnt set
    target, bad = [], []
    tkeys = {k for _, k, p in sk if p is not None and p <= new and k not in RETIRED}
    legal = [k for _, k, p in sk if k not in LIGHT and p is not None and p <= new and k not in RETIRED]
    def repl(k):   # 2+ learnt skills left: drop it (its points to stats or the others' numbers); else the first learnt substitute
        if len(legal) >= 2: return 'drop ' + MERGE.get(k, k)
        sb = sub_for(k, new, set(keys) | set(target))
        if sb: tkeys.add(sb)
        return (sb and MERGE.get(sb, sb)) or '(replace)'
    for lab, k, p in sk:
        if k == 'leader' and kind in ('enemy-only', 'boss'):
            target.append('leader (fight leader flag)'); continue
        base = re.sub(r' \(later\)$', '', lab)
        if k in RETIRED:
            bad.append(k); target.append(repl(k)); notes.append(RETIRED[k]); continue
        if p is None:
            if k.startswith('trigger:'):
                target.append(base); notes.append('%s: trigger form, check its action' % base); continue
            bad.append(k); target.append(repl(k))
            notes.append('%s has no SKDIST3 home on 0-40' % k); continue
        if k in PROPOSED and k not in P:
            if p <= new: target.append(base + ' [Daunt home: proposal rides 19]' if k != 'hunter' else MERGE.get(k, k)); notes.append('%s: no SKDIST3 home; proposal %d' % (k, p))
            else:
                bad.append(k); target.append(repl(k)); notes.append('Daunt has no SKDIST3 home (RD0-1)' if k != 'hunter' else 'Cull rides from 12')
            continue
        if p <= new or (k in SPECIAL and kind == 'special' and p <= new + 2):
            target.append(MERGE.get(k, base) if k in MERGE else base)
        else:
            if c['owner']:
                target.append(base + ' [owner skill; premieres %d]' % p); bad.append(k)
                notes.append('owner skill %s premieres on %d: move the card to %d+ or ask' % (k, p, p)); continue
            bad.append(k); target.append(repl(k))
            notes.append('%s premieres on %d (card on %s)' % (MERGE.get(k, k), p, newlab))
    if sum(1 for lab, k, p in sk if k not in LIGHT) > 3: notes.append('%d skills with its level table (3 at most)' % sum(1 for lab, k, p in sk if k not in LIGHT))
    if bad and action == 'keep': action = 'redesign'
    elif bad and action == 'move': action = 'move + redesign'
    if action == 'keep' and c['budget'] in ('over', 'under'): action = 'retune'; notes.append('budget: %s band' % c['budget'])
    elif c['budget'] in ('over', 'under'): notes.append('budget: %s band' % c['budget'])
    if action == 'keep' and any(k in MERGE and MERGE[k] != k for k in keys if k not in ('regen', 'nursing', 'poison', 'sap', 'overwhelm')): notes.append('family rename only (SKDIST3-1)')
    if c['owner']:
        if 'redesign' in action: action = action.replace('redesign', 'retune (owner: flag)')
        notes.insert(0, 'owner card: his skills stay, numbers only')
    if kind == 'enemy-only' and action == 'keep': notes.append('road decks only')
    biome = 'your sheet' if sheet and sheet[1] == new else ('list (BIOME2 / CARDMAP1)' if W else 'deck only')
    if 'fireArrow' in keys and new < 20: biome = 'skill off-biome (fire starts 20)'
    cur = ', '.join(l for _, l in lists) or '-'
    sp = sorted({w[1] for w in W if w[2] == 'special'})
    if sp: cur += (' · special ' + ', '.join(sp))
    dk = sorted(deckmap.get(cid, []), key=lambda v: (int(re.match(r'\d+', str(v)).group()), str(v)))
    if dk: cur += ' · decks ' + ', '.join(str(x) for x in dk)
    if action.startswith('move') and cid in deckmap and any(str(d) == str(cur_first) for d in dk):
        notes.append('in Map %s road decks: the list move waits for the deck swap (decks stay in RD0)' % cur_first)
    elif action.startswith('move') and cur_first is not None:
        moves.append({'id': cid, 'from': cur_first, 'to': new, 'toLabel': newlab})
    if action.startswith('move') and new in GAMEID and cid in AFTER.get(GAMEID[new], {}).get('cards', []) and cid not in pools.get(GAMEID[new], {}).get('cards', []):
        notes.append('list updated in RD0 (map-pools / map-picks)')
    elif action.startswith('move') and new in NEWMAPS:
        notes.append('waits for the new map (RD3 / RD4)')
    gid = GAMEID.get(new, '')
    rowsout.append([cid, c['name'], c['animal'], kind, 'y' if c['owner'] else 'n', cur,
                    '%s%s' % (newlab, (' (%s)' % gid) if gid else (' (new map)' if new in NEWMAPS else '')), biome,
                    '; '.join(l for l, _, _ in sk) or 'vanilla', '; '.join(target) or 'vanilla', role_of(c, keys), action, ' · '.join(dict.fromkeys(notes)),
                    tkeys, c['owner'], new])

json.dump({'moves': moves}, open('/tmp/rd0-moves.json', 'w'), indent=1)

# sheet names with no card (the owner's "+ X" and names no card holds)
missing = []
for lab, (num, items) in sorted(sheetcards.items(), key=lambda t: t[1][0]):
    for nm, ids, plus, how in items:
        if not ids: missing.append((lab, num, nm, plus))
json.dump(missing, open('/tmp/rd0-missing.json', 'w'), indent=1)
NEWS = {0: ['swarm', 'regen', 'evasive', 'foraging', 'trigger:drawCard'], 1: ['thorns', 'inspiring', 'poison', 'guardian'], 2: ['plunder', 'swift'],
 3: ['pierce', 'armor', 'shield'], 4: ['reach', 'delivery'], 5: ['arrow', 'pounce'], 6: ['bleed', 'ambush'], 7: ['parasite', 'strangle'],
 8: ['poisonPowder', 'bloomCopy'], 9: ['stealth', 'overwhelm'], 10: ['taunt', 'twinStrike'], 11: ['illuminate', 'carrion'], 12: ['electricity', 'keenSense'],
 13: ['onDeathSpawn', 'fork'], 14: ['wave', 'ink'], 15: ['cure', 'stunOnHit'], 16: ['trigger:buff', 'sap'], 17: ['siege', 'exploit', 'mighty'],
 18: ['pack', 'sturdy', 'web'], 19: ['trap', 'intimidate'], 20: ['expose', 'rage'], 21: ['prepare', 'freeze'], 22: ['momentum', 'rend'], 23: ['delay', 'enfeeble'],
 24: ['wither', 'immolation'], 25: ['backstab'], 26: ['crack', 'gorge'], 27: ['anchor', 'smokeBomb'], 28: ['devour', 'rainmaker'], 29: ['pitchfork'],
 30: ['helmet', 'formation'], 31: ['stem', 'excavate'], 32: ['echolocation', 'masonry'], 33: ['mimic', 'boomerang'], 34: ['poisonous', 'sentinel'],
 35: ['evolute', 'relict'], 36: ['chrysalis', 'warningColours'], 37: ['detonate', 'chilli'], 38: ['immunity', 'omega'], 39: ['pulverise', 'earthquake'], 40: ['fortify', 'loyal']}
ALIAS = {'rend': {'rend', 'brittle', 'rendPlay'}, 'onDeathSpawn': {'onDeathSpawn', 'trigger:spawn', 'spawnCard'}, 'fork': {'fork', 'sweep', 'trident'},
         'wither': {'wither', 'wound'}, 'immolation': {'immolation', 'dynamite'}, 'stunOnHit': {'stunOnHit', 'trigger:stun'}, 'strangle': {'strangle', 'tangle', 'constrict'},
         'poisonous': {'poisonous', 'trigger:poison'}, 'regen': {'regen', 'nursing'}, 'keenSense': {'keenSense', 'darksight'}, 'evolute': {'evolute', 'evoluteAlpha', 'alpha'}}
uncovered, newneed = [], []
for n, ks in NEWS.items():
    rs = [r for r in rowsout if r[15] == n]
    for k in ks:
        want = ALIAS.get(k, {k})
        if any(r[13] & want for r in rs): continue
        name = MERGE.get(k, k).replace('trigger:buff', 'Empower').replace('trigger:drawCard', 'Draw (On Emerge)')
        # a redesigned card of this map with a free slot takes it; else a non-owner card with one learnt skill or none
        cand = [r for r in rs if 'redesign' in r[11] and ('drop ' in r[9] or '(replace)' in r[9]) and not r[14] and r[3] != 'enemy-only']
        if not cand: cand = sorted([r for r in rs if not r[14] and r[3] in ('base', 'special') and len([t for t in r[13] if t not in LIGHT]) <= 1], key=lambda r: len(r[13]))
        if cand:
            r = cand[0]; r[13].add(k)
            r[9] = (r[9].replace('(replace)', name, 1) if '(replace)' in r[9] else (r[9] + '; ' + name if r[9] != 'vanilla' else name))
            r[11] = 'redesign' if r[11] in ('keep', 'retune') else r[11]
            r[12] = ((r[12] + ' · ') if r[12] else '') + 'carries Map %d\'s premiere %s (SKDIST3)' % (n, name)
        else:
            uncovered.append((n, k))
for n, k in uncovered:
    name = MERGE.get(k, k)
    rowsout.append(['NEW-%d-%s' % (n, k), '(new card)', '', 'base', 'n', '-', '%d%s' % (n, (' (%s)' % GAMEID[n]) if n in GAMEID else ' (new map)'), 'to design',
                    '-', name, '', 'new-needed', 'Map %d premieres %s and no card of its list carries it' % (n, name), {k}, False, n])
for lab, num, nm, plus in json.load(open('/tmp/rd0-missing.json')):
    rowsout.append(['NEW-%s-%s' % (lab, re.sub(r'[^a-z]+', '-', nm.lower()).strip('-')), nm, nm.lower(), 'base', 'n', '-',
                    '%s%s' % (lab, (' (%s)' % GAMEID[num]) if num in GAMEID and lab == str(num) else (' (new map)' if num in NEWMAPS else ' (new side map)' if lab.endswith('a') and num == 12 else '')),
                    'your sheet', '-', '(by the map\'s learnt skills)', '', 'new-needed', 'your 12-08 sheet names "+ %s" on %s' % (nm, lab), set(), False, num])
CONCEPT = {  # one line each (the RD packages design them by the card-level-design skill)
 'stunOnHit': 'or redesign the Mantis Shrimp on 15: its club punch stuns (Stun On Hit 1); Paralyze = On Hit Stun',
 'sap': 'Grass Tick: Leech 1 + Evasive, latches on in the long grass (the owner\'s Lamprey / Mosquito keep Leech: flagged)',
 'rage': 'Fat-tailed Scorpion: Rage {25%} (Desperado), strikes hardest when cornered on the salt flat',
 'excavate': 'Gravel Mole (Hollow Kin flavour, the sheet): Excavate, digs a card back from the deck',
 'masonry': 'Caddisfly Larva: Masonry, builds a stone case in the gorge stream',
 'sentinel': 'give it to the Night Monkey Lookout (named on 34): Sentinel, it watches the dusk',
 'omega': 'Lava Lizard (named on 38): Omega, the last of its brood on the basalt (an Evomax line)',
 'skylark': 'Flying + Swift; sings rising over the clover (optional on your sheet)', 'roe-deer': 'Stealth + Evasive; slips through the glade',
 'magnificent-frigatebird': 'Flying + Plunder; steals catches in flight', 'red-footed-booby': 'Flying + Pounce; plunge-dives',
 'red-billed-tropicbird': 'Flying + Swift', 'brown-pelican': '👑 Slipstream (your sheet): your other flyers fly as Mach',
 'burrowing-owl': 'Flying + Ambush from its burrow; Diurnal (it hunts by day)', 'sand-cat': 'Trap + Nocturnal; the dune night hunter',
 'capercaillie': 'Prepare 1; its lek display readies the flock', 'whooper-swan': 'Flying + Guardian; winters in the hot springs',
 'caravan-yak': '👑 Provisioner (your sheet): your Delivery and Foraging bring 1 more', 'trout-shield-mate': 'Helmet + Guardian; Legion infantry',
 'carp-courier': 'Delivery + Swift; the Legion\'s river courier', 'dipper': 'Tide + Pounce; walks under the waterfall',
 'collared-harpy-eagle': 'Flying + Pounce, Tribes beast-bond (Esprit)', 'garland-peccary': 'Stampede + Esprit, Tribes beast-bond',
 'sally-lightfoot-crab': 'Swift + Evasive on the lava shore'}
for r in rowsout:
    if r[11] == 'new-needed':
        k = r[0].split('-', 2)[2] if r[0].count('-') >= 2 else ''
        if k in CONCEPT: r[12] = r[12] + ' · concept: ' + CONCEPT[k]
json.dump([list(x) for x in uncovered], open('/tmp/rd0-uncovered.json', 'w'))
rowsout = [r[:13] for r in rowsout]
rowsout.sort(key=lambda r: (int(re.match(r'\d+', r[6]).group()), r[6], r[0]))
hdr = ['Card id', 'Name', 'Animal', 'Kind', 'Owner card', 'Current map(s)', 'New map', 'Biome fit', 'Current skills', 'Target skills', 'Role', 'Action', 'Notes']
with open(os.path.join(OUT, 'worklist.tsv'), 'w', newline='') as fh:
    w = csv.writer(fh, delimiter='\t', lineterminator='\n'); w.writerow(hdr); w.writerows(rowsout)
print(len(rowsout), 'rows;', collections.Counter(r[11] for r in rowsout))
print('moves', len(moves), 'missing sheet names', len(missing))
