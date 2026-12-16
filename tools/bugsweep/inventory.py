#!/usr/bin/env python3
"""BUGSWEEP1 (2026-12-16): the battle engine's inventory, read from the engine itself (not the docs), with each item's test coverage.
Writes docs/design/bugsweep1-inventory-2026-12-16.md. Coverage = the tests in tests/run-all.sh whose text names the item (the
tools/agent/tests_for.py rule: a text match, not line coverage). scenarios.js (A) and card-matrix.js field every card, so every
effect key that sits on a card is exercised there too; the fuzzer's own counts (tools/bugsweep/out/seen.json, when there) add a
"fuzz" column: games in which the item was on the board / fired.
  python3 tools/bugsweep/inventory.py"""
import json, os, re, glob
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
R = lambda p: open(os.path.join(ROOT, p), encoding='utf8', errors='ignore').read()
eng = R('bramblewood-engine.js'); app_lines = R('arena_app.js')
listed = R('tests/run-all.sh')
tests = {}
for f in sorted(glob.glob(os.path.join(ROOT, 'tests', '*.js'))):
    b = os.path.basename(f)
    if b == 'run.js' or f'tests/{b}' not in listed: continue
    tests[b] = open(f, encoding='utf8', errors='ignore').read()
# the JSON scenario cases count as the scenarios test
tests['scenarios.js'] = tests.get('scenarios.js', '') + ''.join(open(f, encoding='utf8').read() for f in glob.glob(os.path.join(ROOT, 'tests/scenarios/*.json')))
seen = {}
sp = os.path.join(ROOT, 'tools/bugsweep/out/seen.json')
if os.path.exists(sp): seen = json.load(open(sp))
def cov(term, kind=None):
    rx = re.compile(r'(?<![A-Za-z0-9_])' + re.escape(term) + r'(?![A-Za-z0-9_])')
    hits = sorted(((len(rx.findall(s)), b) for b, s in tests.items() if rx.search(s)), key=lambda x: (-x[0], x[1]))
    return hits
def cell(term, kind):
    h = cov(term)
    top = ', '.join(b[:-3] for n, b in h[:3])
    fz = (seen.get(kind) or {}).get(term)
    return f'{len(h)}', top, ('' if not seen or kind not in seen else str(fz or 0))
def strlist(src, start_pat):
    m = re.search(start_pat, src)
    return re.findall(r"'([A-Za-z0-9_]+)'", src[m.end(): src.index(']', m.end())]) if m else []
def pushes(pat):
    out = []
    for m in re.finditer(pat, eng):
        out.extend(re.findall(r"'([A-Za-z0-9_]+)'", m.group(1)))
    return out
sections = []
def section(title, items, kind, note=''):
    rows = [f'## {title} ({len(items)})', '']
    if note: rows += [note, '']
    hdr = '| item | tests | top tests |' + (' fuzz games |' if seen else '')
    rows += [hdr, '|' + '---|' * (3 + (1 if seen else 0))]
    zero = 0
    for it in items:
        n, top, fz = cell(it, kind)
        if n == '0': zero += 1
        rows.append(f'| `{it}` | {n} | {top} |' + (f' {fz} |' if seen else ''))
    rows.insert(2, f'Named by no test: {zero}.\n')
    sections.append('\n'.join(rows))
# 1. triggers and actions
trig = strlist(eng, r"const TRIGGER_KEYS = \[") + pushes(r"TRIGGER_KEYS\.push\(([^)]*)\)")
act = strlist(eng, r"const ACTION_KEYS = \[") + pushes(r"ACTION_KEYS\.push\(([^)]*)\)")
sk3 = strlist(eng, r"const SK3_ACTIONS = \[")
section('Triggers (TRIGGER_KEYS)', list(dict.fromkeys(trig)), 'trigger')
section('Actions (ACTION_KEYS + SK3_ACTIONS)', list(dict.fromkeys(act + sk3)), 'action')
# 2. keywords: every effect key on a card in play (effects, levelSkills, levelBonus skills), with how often the engine names it
cards = [c for c in json.loads(R('canonical/cards.json')) if not c.get('pool')]
keys = {}
def fxkeys(fx, c):
    for k in (fx or {}): keys.setdefault(k, set()).add(c['id'])
for c in cards:
    fxkeys(c.get('effects'), c)
    for v in (c.get('levelSkills') or {}).values(): fxkeys(v, c)
    for v in (c.get('levelBonus') or {}).values():
        if isinstance(v, dict): fxkeys(v.get('skills'), c)
unread = [k for k in keys if not re.search(r'(?<![A-Za-z0-9_])' + re.escape(k) + r'(?![A-Za-z0-9_])', eng)]
section('Keywords: effect keys on cards in play', sorted(keys), 'key',
        'Every key on a fieldable card is also played by tests/scenarios.js (A) and tests/card-matrix.js. '
        f'Keys the engine never names (read through skill-params aliases or the app only): {", ".join("`%s`" % k for k in sorted(unread)) or "none"}.')
# 3. statuses: ENG36_STATUS and the board unit's counters (makeBoardCard)
st = re.findall(r"^\s*([a-z][A-Za-z]*): \{", eng[eng.index('const ENG36_STATUS = {'): eng.index('};', eng.index('const ENG36_STATUS = {'))], re.M)
st = re.findall(r"([a-z][A-Za-z]*): \{(?:dot|icon)", eng[eng.index('const ENG36_STATUS = {'): eng.index('};', eng.index('const ENG36_STATUS = {'))])
mb = eng[eng.index('function makeBoardCard(defId){'):]; mb = mb[:mb.index('\n  }\n')]
ctr = sorted(set(re.findall(r"(?<![A-Za-z_.])([a-z][A-Za-z]*):0[,} ]", mb)) | set(re.findall(r"board\.([a-z][A-Za-z]*) = 0", mb)))
section('Statuses (ENG36_STATUS)', st, 'status')
section('Unit counters (makeBoardCard numeric fields at 0)', ctr, 'counter')
# 4. fields, weather, tiles, terrain: the rules keys the engine reads, the FIELDS table, TILE_KINDS
rk = sorted(set(re.findall(r"rules\.([A-Za-z0-9_]+)", eng)))
section('Field / weather / map rules (rules.<key> read by the engine)', rk, 'rule')
fl = re.findall(r"^    ([a-z][A-Za-z]*): *\{name:", eng[eng.index('const FIELDS = {'):eng.index('const FIELDS = {') + 4000], re.M)
section('Field cards (FIELDS)', fl, 'field')
tk = eng[eng.index('const TILE_KINDS = {'):]; tk = tk[:tk.index('const TILE_ALIAS')]
section('Tiles (TILE_KINDS)', re.findall(r"(?:^|[{,]\s*)([a-zA-Z]+): \{", tk[len('const TILE_KINDS = '):]), 'tile')
bg = re.findall(r"^  ([a-zA-Z]+): +\{icon:", eng[eng.index('const BOSS_GIMMICKS'):eng.index('const BOSS_GIMMICKS') + 3000], re.M)
bn = re.findall(r"^  ([a-zA-Z]+): +\{icon:", eng[eng.index('const SELFISH_BOONS'):eng.index('const SELFISH_BOONS') + 3000], re.M)
section('Boss gimmicks (BOSS_GIMMICKS)', bg, 'gimmick'); section('Selfish boons (SELFISH_BOONS)', bn, 'boon')
# 5. rule paths by function name: leaders, Lumber / pitch, death / summon / copy / transform
fns = re.findall(r"^\s*function ([A-Za-z0-9_]+)\(", eng, re.M)
def fgroup(rx): return sorted(set(f for f in fns if re.search(rx, f)))
section('Leader rules (functions)', fgroup(r'(?i)leader|crown|king'), 'fn')
section('Lumber / pitch / resources (functions)', fgroup(r'(?i)lumber|pitch|cost|pay|addOre|addGold|stone|metal|pearl|hoard|resource'), 'fn')
section('Death / summon / copy / transform paths (functions)', fgroup(r'(?i)dead|death|perish|kill|summon|spawn|copy|clone|dup|transform|evol|revive|resurrect|meiosis|bloom|mimic|illusion|egg|hatch|grave|exile|sacrific|devour'), 'fn')
# 6. events the engine pushes (what the log and the effects read)
ev = sorted(set(re.findall(r"events\.push\(\{type: ?'([A-Za-z0-9_]+)'", eng)) | set(re.findall(r"\{type: ?'([A-Za-z0-9_]+)'", eng)))
section('Event types the engine emits', ev, 'event', 'The fuzzer checks each event type it sees against the battle log (logText) and the effects (renderVfxForEvent).')
head = ['# BUGSWEEP1 inventory (2026-12-16)', '',
        'Generated by `python3 tools/bugsweep/inventory.py` from `bramblewood-engine.js` and `canonical/cards.json` (the engine, not the docs).',
        '"tests" = how many tests in `tests/run-all.sh` name the item (the `tools/agent/tests_for.py` rule: a text match, not line coverage); "top tests" = the three that name it most.'
        + (' "fuzz games" = games of the BUGSWEEP1 fuzzer in which the item was played / fired / on the map (`tools/bugsweep/out/seen.json`, from GitHub run bs1-e: 40,000 games). Blank for kinds the fuzzer does not record (functions, tiles); every effect key and status is also in the pairwise sweep (`tools/bugsweep/pairs.js`, 319 items, 152,801 boards).' if seen else ''), '',
        'Sweeps (BUGSWEEP1): fuzz runs bs1-a..e, 220,000 games, and three pairwise passes; bugs found and fixed: `docs/design/bugsweep1-log-2026-12-16.md`.', '']
open(os.path.join(ROOT, 'docs/design/bugsweep1-inventory-2026-12-16.md'), 'w').write('\n'.join(head) + '\n' + '\n\n'.join(sections) + '\n')
print('\n'.join(s.split('\n')[0] + ' / ' + s.split('\n')[2] for s in sections))
