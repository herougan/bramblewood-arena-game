#!/usr/bin/env python3
"""ECON2 (2026-12-16, owner 12-16 08:20: "You focus on EVERYTHING else, including economy design ... generate 10 examples, leaving for me
to review"): add the ECON2B-n items to docs/decisions.json, one item a line, at the top of items. ECON2-1..12 are the 11-03 package's ids,
so this package uses ECON2B. Re-running replaces the ECON2B items it wrote before (after a merge conflict in decisions.json: take main's
file and run this again). Text: docs/design/econ2-2026-12-16.md sections 4 and 7; numbers: tools/econ/sim.js."""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = os.path.join(ROOT, 'docs', 'decisions.json')
SRC = 'ECON2 (docs/design/econ2-2026-12-16.md; sim: tools/econ/sim.js)'
def item(n, title, body, options, default, decided=None, answer=None):
    o = {'id': f'ECON2B-{n}', 'status': 'DONE' if decided else 'YET', 'kind': 'Decide', 'area': 'Economy', 'group': 'game', 'asked': '2026-12-16',
         'source': SRC, 'title': title, 'body': body, 'options': options, 'default': default}
    if decided: o.update({'decided': decided, 'answer': answer})
    return o
ITEMS = [
 item(1, 'What an Expedition run pays into the main game',
  'Shells, run cards and boons stay in the run (ROGUE2). Guests can play it, so any Leaves, Dust or cards would be a farm. My pick: the day\'s first finished run gives 20 Trek points (40 for a full clear; at most 8 tiers a month, about 120 Leaves, 120 Dust, 1-2 packs), and Ledger milestones give card backs, frames and titles.',
  ['a) A title for the first full clear only', 'b) Trek points for the day\'s first run + Ledger cosmetics', 'c) Leaves by score, capped', 'd) Dust by score, capped',
   'e) One card from the final army a day (signed in)', 'f) A pack for a weekly full clear (signed in)', 'g) A cosmetic-only Expedition shop', 'h) A Wildpaths perk rank per milestone',
   'i) Gold Leaves for the daily board\'s top 10%', 'j) A road starter deck per Ledger starter'], 'b'),
 item(2, 'Idle Dust: a player who keeps one deck holds 19.9k spare on day 30',
  'Sim, free casual player: 19.9k Dust idle on day 30 against a 12.2k Forge bill; a player who rebuilds every map needs all of it (22.6k). Nothing but levels spends Dust before Map 24. My pick: Foil and Hex finishes open with the Forge (Map 11) at 400 Dust + 200 Leaves and 600 + 300 (was 220 + 550 and 330 + 825, Map 24): idle Dust 19.9k -> 2.0k, pace and cover unchanged.',
  ['a) Nothing: it banks for Maps 21-30', 'b) Foil and Hex from Map 11, priced in Dust', 'c) Half the first-clear Dust before Map 11 paid as Leaves', 'd) Duplicate protection in packs (changes DV4)',
   'e) Melt extra copies at half', 'f) Levels 7-8 from Map 21', 'g) Max Energy without Materia', 'h) Craft a chosen pack card for Dust', 'i) Mastery stars: Dust past the gate buys a cosmetic star',
   'j) Every Forge step +50%'], 'b'),
 item(3, 'The wallet\'s Metal shares its name with the in-fight Metal',
  'Wallet Metal (Forge tiers, 15 in all) and the fight resource Metal (Lumber, Stone, Metal) are two things with one name and the same word on cards and the Forge. A rename is a label and its 12 translations; nothing else changes.',
  ['a) Forge Iron', 'b) Ore', 'c) Keep "Metal"'], 'c'),
 item(4, 'Packs on sale from the first map of their series; the Tidemire Chest pays no Metal',
  'Leaves banked 2,262 before the first pack (the Cart is on Map 5), then 40 packs went in one day; Pack 2\'s series starts on Map 7 but the Chest was sold from Map 8. The Chest\'s 1 Metal made Metal pile up (71 against 15 of sinks).',
  ['a) Pouch from Map 3, Chest from Map 7, Chest Metal 0', 'b) As built'], 'a', 'a',
  '2026-12-16: decided by Claude under the owner\'s 12-16 08:20 split (economy is Claude\'s): a. Sim: bank 2,262 -> 993 Leaves, biggest day 40 -> 20 packs, BPRO cover 47 -> 48%, Metal 71 -> 24. Builds: SALEMAP, CHESTMETAL.'),
 item(5, 'Laurels get their first sink; the guest Shop names the sign-in reward',
  'Laurels (PvP) have no spend site in the code. A guest cannot buy packs and on day 30 holds 12,455 Leaves with nothing saying so.',
  ['a) A Laurel shelf (6 cosmetics, 40-150 Laurels, earned only) and a guest Shop line "Sign in to spend your N Leaves"', 'b) As built'], 'a', 'a',
  '2026-12-16: decided by Claude under the owner\'s 12-16 08:20 split: a. Builds: LAUREL1, GUESTHOOK.'),
]
d = json.load(open(P, encoding='utf-8'))
d['items'] = [x for x in d['items'] if not str(x.get('id', '')).startswith('ECON2B-')]
d['items'] = ITEMS + d['items']
d['updated'] = '2026-12-16'
# the file's own layout: one item a line
lines = ['{', f'  "updated": {json.dumps(d["updated"])},', f'  "note": {json.dumps(d["note"], ensure_ascii=False)},', '  "items": [']
lines += ['    ' + json.dumps(x, ensure_ascii=False) + (',' if i < len(d['items']) - 1 else '') for i, x in enumerate(d['items'])]
lines += ['  ],', '  "rules": [']
lines += ['    ' + json.dumps(x, ensure_ascii=False) + (',' if i < len(d['rules']) - 1 else '') for i, x in enumerate(d['rules'])]
lines += ['  ]', '}']
extra = [k for k in d if k not in ('updated', 'note', 'items', 'rules')]
assert not extra, extra
open(P, 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
json.load(open(P, encoding='utf-8'))
for x in ITEMS:
    n = len((x['body'] + ' ' + ' '.join(x['options'])).split()); assert n <= 200, (x['id'], n); print(x['id'], x['status'], n, 'words')
print('ECON2B items:', len(ITEMS), '| total', len(d['items']))
