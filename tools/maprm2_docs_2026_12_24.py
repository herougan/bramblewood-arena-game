#!/usr/bin/env python3
# 2026-12-24 (package MAPRM2): the plan doc, the decisions and the CHANGELOG entry, written from the data the pass produced. Run once after
# tools/maprm2_data_2026_12_24.js on the base docs.
import json, subprocess
BASE = 'ff1d5686f'
red = json.load(open('docs/balance/maprm2/redesigns.json'))
C = {c['id']: c for c in json.load(open('canonical/cards.json'))}
pools = json.load(open('canonical/map-pools.json'))
before = json.load(open('docs/balance/maprm2/to-remove.json'))['maps']
oldpool = json.loads(subprocess.check_output(['git', 'show', BASE + ':canonical/map-pools.json']))['maps']
num = {m['id']: (m['n'], m['name']) for m in before}
nm = lambda i: C[i]['name']
src = 'MAPRM2 (docs/balance/maprm2/plan-2026-12-24.md)'

def fx(e):
    return ', '.join(k if v is True else f"{k} {'/'.join(str(x) for x in v.values()) if isinstance(v, dict) else v}" for k, v in e.items())

def item(i, title, body, status='DONE', options=('a) as done', 'b) undo'), kind='Decide'):
    assert len(body.split()) < 100, (i, len(body.split()))
    d = {"id": i, "status": status, "kind": kind, "area": "Cards", "group": "game", "asked": "2026-12-24", "source": src, "title": title, "body": body, "options": list(options), "default": "a"}
    if status == 'DONE':
        d.update({"decided": "a", "answer": "2026-12-24: decided by Claude (owner 12-24 02:28: \"Please make the necessary adjustments ... redesign that card\")", "outcome": "Applied."})
    return json.dumps(d, ensure_ascii=False)

items = [item(f"MAPRM2-{n}", f"Redesign: {nm(x['id'])}", f"{x['why']}. {x['from'][0]}/{x['from'][1]} -> {x['to'][0]}/{x['to'][1]}.") for n, x in enumerate(red, 1)]
items += [
 item("MAPRM2-9", "Eagle-Owl Quartermaster moves to Eyrie Heights", "Map 46's Special column has Fletcher. It leaves Maps 24 and 41 (howdah scouts there: Firetail Trickster, Mangrove Kingfisher); first clear moves to 11-2. Skills unchanged."),
 item("MAPRM2-10", "Blue-ringed Octopus premieres in the Sea Grotto", "Map 14's Special column has Octolash. First clear moves to 4-4; 3/8 -> 3/7 for the earlier map. The Tide Pools get a Beluga; the Open Blue keeps the octopus. Octopus Tactician stays in the Kelp Forest."),
 item("MAPRM2-11", "13 cards unplaced: no map row takes a skill of theirs", "Booming Bittern, Box Turtle, Red-billed Chough, Sworn Shieldbearer, Yeti Chieftain, Pack Mule, Static Fennec, Mole-rat Digger, Egyptian Vulture, Piranha Shoal, Mad Hatterpillar, Meerkat Sentry and Frost Hare leave their maps' lists, decks and rewards, skills unchanged. See MAPRM2-HOME."),
 item("MAPRM2-12", "Replacements: same rarity; two first clears left empty", "Each gap gets a same-rarity card without a new skill (plan doc). First clears pass to Saiga (21-6), Voltwing Bat (30-5) and Pangolin Roller (69-3). The Pool Warden (62-7) and the Volcano's 20-A-1 give no card: no rare or epic there is new to that map and safe."),
 item("MAPRM2-13", "Thunder Lizard off Storm Night and the Volcano; 20-1 gets the Fire-chaser Beetle", "Thunder Lizard stays on the Volcano Lair side list (3/22 refit: 7/22 -> 7/21). Pack Mule's copies in Silverback Watch become Fire-chaser Beetles, so the first fight of Map 40 shows one new skill (Refining)."),
 item("MAPRM2-14", "Hedgehog Scout to Windfall Orchard; Hazel Coppice takes its place", "Hedgehog Scout: Map 1 -> Map 11 (pack card). Hazel Coppice is Map 1's Regenerate plant (0 cost 1/6, not a Structure, the Thistle Baron's first clear, new flavour line). This puts Regenerate, your Map 23 pick, on Map 1 too; Map 1's row has 5 skills (P4 says 1-4 premieres)."),
 item("MAPRM2-HOME", "Which map premieres the 8 skills that now have no card in play?", "Archer, Bloodlust, On Hit Embolden, On Hit Enfeeble, Frostbite, Molting, Storm and Unearth: no map row or Special column takes them, so their cards are off the maps. Your 10-16 rule wants one card for every skill. a) name a map for each. b) retire them. c) Special / event cards only.", status='YET', options=('a) name a map each', 'b) retire them', 'c) Special / event cards only')),
]
p = 'docs/decisions.json'
s = open(p).read(); a = '  "items": [\n'; assert a in s
s = s.replace(a, a + ''.join('    ' + i + ',\n' for i in items), 1); json.loads(s); open(p, 'w').write(s)

per = {}
add = lambda n, line: per.setdefault(n, []).append(line)
for m in before:
    ids = {c['id'] for r in m['remove'] for c in r['cards']}
    stale = [i for i in ids if i not in oldpool[m['id']]['cards']]
    if stale: add(m['n'], 'Picks only (already off the list): ' + ', '.join(sorted(nm(i) for i in stale)) + ' out of Yes; Yes = the list again')
for c in pools['_changes']:
    if not c.startswith('2026-12-24 MAPRM2 '): continue
    mid, rest = c[len('2026-12-24 MAPRM2 '):].split(':', 1)
    mid = mid.split()[0]
    for i in sorted(C, key=len, reverse=True):
        if i in rest: rest = rest.replace(i, nm(i))
    add(num[mid][0], rest.strip() + (' (Special list)' if ' special' in c.split(':')[0] else ''))
for x in red:
    if x['id'] == 'hazel-coppice': continue
    ms = [num[m][0] for m, e in pools['maps'].items() if x['id'] in e['cards'] and m in num]
    add(min(ms) if ms else 0, f"Redesign {nm(x['id'])}: {x['why']}; {x['from'][0]}/{x['from'][1]} [{fx(x['from'][2])}] -> {x['to'][0]}/{x['to'][1]} [{fx(x['to'][2])}]")
out = ['# MAPRM2: To remove tiles, map by map (2026-12-24, second pass)', '',
 "Rule: the game's own To remove tile (`tools/maprm2_list_2026_12_24.js`; `to-remove.json` = the owner's Admin view, `to-remove-player-view.json` = the lists).",
 'Before: 49 tiles on 23 maps (Admin view), 21 on 14 (lists). After: **0 and 0**.',
 'Count: 7 cards redesigned plus Hazel Coppice; 16 cards taken off a flagged map (2 to a map that takes the skill, 13 unplaced, Thunder Lizard to its side list); Special moves left: 0; Hedgehog Scout moved; the rest stale Yes picks.',
 'Deck and reward swaps: `apply.js` (node by node). No card in play for: Archer, Bloodlust, On Hit Embolden, On Hit Enfeeble, Frostbite, Molting, Storm, Unearth (MAPRM2-HOME).', '']
for n in sorted(per):
    name = next(v[1] for v in num.values() if v[0] == n)
    out.append(f'## Map {n} {name}'); out += ['- ' + l for l in per[n]]; out.append('')
out += ['## Live rows', '`__cfg:map-picks:m1` (12-04, older than the 12-13 picks) still overrides Map 0 in the Admin view. Proposed clear: `supabase/proposed/20261224_maprm2_clear_map_picks_m1.sql` (not run).']
open('docs/balance/maprm2/plan-2026-12-24.md', 'w').write('\n'.join(out) + '\n')

p = 'docs/CHANGELOG.md'; cl = open(p).read()
open(p, 'w').write("""## 2026-12-24 Package MAPRM2: no "To remove" skills left on the maps
- **Players:** a card whose skill no map row takes leaves that map (list, CPU decks, first clear) for a same-rarity card, or loses / changes the skill (stats refit): 7 redesigned (%s). Eagle-Owl Quartermaster moves to Map 46, Blue-ringed Octopus to Map 14, 13 cards are unplaced for now. Hedgehog Scout moves to Map 11; Hazel Coppice (Regenerate, new flavour line) takes its place on Map 1 and in The Thistle Baron. At Level 1 the redesigns use within 2 points of their old share of the budget; Hazel Coppice 94%% -> 88%%.
- **Admin view:** Map cards picks match the lists again (To remove tiles 49 -> 0).
- **Files:** `tools/maprm2_data_2026_12_24.js`, `docs/balance/maprm2/` (plan, apply.js for the arena_app.js half).
""" % ', '.join(nm(x['id']) for x in red if x['id'] != 'hazel-coppice') + cl)
p = 'docs/action-items.md'; t = open(p).read().split('\n')
i = next(i for i, l in enumerate(t) if l.startswith('- [x] MAPRM2'))
a = t[i].index('done 12-24:')
t[i] = t[i][:a] + 'done 12-24: To remove tiles 49 -> 0; Hedgehog Scout on Map 11, Hazel Coppice on Map 1; 13 cards unplaced, 8 skills without a card (decision MAPRM2-HOME) (docs/balance/maprm2/plan-2026-12-24.md; road measure after the merge; proposed clear of `__cfg:map-picks:m1`).'
open(p, 'w').write('\n'.join(t))
