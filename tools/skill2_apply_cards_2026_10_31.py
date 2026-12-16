#!/usr/bin/env python3
# 2026-10-31 (package SKILL2): writes docs/balance/skill2-refit-2026-10-31.json (node tools/skill2_refit_2026_10_31.js) into
# canonical/cards.json: each in-play change's Attack / Health (trims, lifts and the named owner edits: BUDGET2-5, DECK1-1, DECK1-5).
# Out-of-play changes stay in the plan only (coordinator 10-31: cards.json edits limited to this package's items while ENG15 adds cards;
# nobody can get those cards, they are ready for when they are placed). The file keeps its format (json.dumps indent 2, ASCII escapes,
# a trailing newline). Running it twice on the same day changes nothing more (2026-12-16, TESTDEBT3: a later day adds its own dated line).
#   python3 tools/skill2_apply_cards_2026_10_31.py [--dry]
import json, os, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
CARDS = os.path.join(ROOT, 'canonical', 'cards.json')
PLAN = os.path.join(ROOT, 'docs', 'balance', 'skill2-refit-2026-10-31.json')
# SPEED1 (2026-10-31, tools/pipeline/refit.js): --plan FILE, --ids a,b (only these cards), --label TEXT (the creatorNote marker, default SKILL2 re-fit)
def opt(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default
PLAN = opt('--plan', PLAN)
CARDS = opt('--cards', CARDS) # 2026-12-16 (TESTDEBT3): another cards file (tests/testdebt3 runs it on a copy)
IDS = set(opt('--ids').split(',')) if opt('--ids') else None
LABEL = opt('--label', 'SKILL2 re-fit')
# 2026-12-16 (TESTDEBT3): the line is dated the day it is written (--date to set it); it was always "2026-10-31", so PRICE6's 12-15 re-fits read as
# October lines and tests/lib/redesign.js (restatedTo) could not see them. A re-run replaces only its own line (same date and label, still the
# note's last); it used to cut the note at the first older line of that label, which would drop every dated line written after it.
import datetime, re
DATE = opt('--date', datetime.date.today().isoformat())
plan = json.load(open(PLAN))
cards = json.load(open(CARDS))
by = {c['id']: c for c in cards}
n = 0
for r in plan['changes']:
    if not r['inPlay'] or (IDS is not None and r['id'] not in IDS):
        continue
    c = by.get(r['id'])
    if c is None:
        print('not in cards.json:', r['id']); continue
    was = '%s/%s' % (c.get('attack'), c.get('health'))
    if r.get('attack') is not None: c['attack'] = r['attack']
    c['health'] = r['health']
    now = '%s/%s' % (c.get('attack'), c.get('health'))
    note = c.get('creatorNote') or ''
    mk = ' %s %s:' % (DATE, LABEL); i = note.rfind(mk)
    if i >= 0 and not re.search(r' 20\d\d-\d\d-\d\d ', note[i + len(mk):]): note = note[:i]
    if True:
        why = r.get('why') or 'the skill re-pricing (BUDGET2-1) pushed it %s' % ('over' if r['kind'] == 'trim' else 'well under')
        c['creatorNote'] = (note + ' ' + DATE + ' ' + LABEL + ': %s -> %s, %s (cap-1 use %s of N before SKILL2, %s with the new skill prices, now %s).' % (r['stats'], r['to'], why, r['old']['use'], r['new']['use'], r['after']['use'])).strip()
    if was != now: n += 1
    print('%-28s %-6s %s -> %s' % (r['id'], r['kind'], was, now))
if '--dry' not in sys.argv:
    open(CARDS, 'w').write(json.dumps(cards, indent=2) + '\n')
    print('wrote %s (%d cards changed)' % (os.path.relpath(CARDS, ROOT), n))
