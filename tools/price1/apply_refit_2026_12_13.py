#!/usr/bin/env python3
# 2026-12-13 (package PRICE1, SKMAP1-3 c): writes the re-fit of the cards the new prices (Flying x1.38, Tiny 0.43, Barter 0.47, Spawner x1.03,
# Offspring 0.03 a copy) pushed out of their budget band: the refit step's rule-clean rows (docs/balance/pipeline/state/refit-plan.json, the ids in
# its summary's `changed`) and the shape-keeping fits of its flagged rows (docs/balance/price1/refit-flagged-choices.json, tools/price1/fit_flagged_2026_12_13.js).
# Owner cards are never written. Each card's creatorNote gets one dated line. cards.json keeps its format (indent 2, ASCII escapes).
#   python3 tools/price1/apply_refit_2026_12_13.py <refit summary json> [--dry]
import json, sys, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
CARDS = os.path.join(ROOT, 'canonical', 'cards.json')
summ = json.load(open(sys.argv[1]))
plan = {r['id']: r for r in json.load(open(os.path.join(ROOT, 'docs', 'balance', 'pipeline', 'state', 'refit-plan.json')))['changes']}
owner = set(json.load(open(os.path.join(ROOT, 'tools', 'pipeline', 'config.json')))['refit']['ownerCards'])
picks = json.load(open(os.path.join(ROOT, 'docs', 'balance', 'price1', 'refit-flagged-choices.json')))
todo = {c['id']: (c['new'], 'the refit rule') for c in summ['changed']}
todo.update({k: (v, 'the refit rule\'s nearest fit that keeps the card\'s body shape (its proposal %s was flagged)' % plan[k]['to']) for k, v in picks.items()})
cards = json.load(open(CARDS)); by = {c['id']: c for c in cards}; n = 0
for cid, (to, how) in sorted(todo.items()):
    if cid in owner: print('owner card, skipped:', cid); continue
    c = by[cid]; r = plan[cid]; a, h = [int(x) for x in to.split('/')]; was = '%s/%s' % (c.get('attack'), c.get('health'))
    if was != r['stats']: print('stats moved since the plan, skipped:', cid, was, r['stats']); continue
    c['attack'], c['health'] = a, h; n += 1
    e = c.get('effects') or {}
    why = ' and '.join([t for k, t in (('flying', 'Flying x1.19 -> 1.38'), ('tiny', 'Tiny 2.44 -> 0.43'), ('barter', 'Barter 1 -> 0.47'), ('spawner', 'Spawner x1.03'), ('offspring', 'Offspring 0.02 -> 0.03 a copy')) if e.get(k)]) or 'the PRICE1 prices'
    c['creatorNote'] = ((c.get('creatorNote') or '') + ' 2026-12-13 (PRICE1 re-fit, SKMAP1-3 c: %s, measured on its home map): %s -> %s by %s (cap-1 use %s before, %s with the new prices, now within the band).' % (why, was, to, how, r['old']['use'], r['new']['use'])).strip()
    print('%-28s %-5s %s -> %s' % (cid, r['kind'], was, to))
if '--dry' not in sys.argv:
    open(CARDS, 'w').write(json.dumps(cards, indent=2) + '\n'); print('wrote canonical/cards.json (%d cards)' % n)
