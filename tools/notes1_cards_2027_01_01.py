#!/usr/bin/env python3
# 2027-01-01 (package NOTES1, the owner's skill notes of 21:25): each new skill on one plain card that exists, none of them his design
# (checked against tools/pipeline/config.json refit.ownerCards and every live-edit dump). Run twice: nothing new. docs/design/notes1-2027-01-01.md
import json
P = 'canonical/cards.json'
CARDS = {
 'war-panther': ({'health': 17, 'effects': {'revenge': True}}, "Revenge: a big plain cat that goes down fighting"),
 'bear-cub': ({'health': 5, 'effects': {'delivery': {'v': 3, 'res': 'berry'}}}, "Delivery {Berries}: the cub was plain; bears bring berries"),
 'chuckwalla-waterbearer': ({'attack': 1, 'health': 5, 'effects': {'dry': True, 'nursing': {'v': 1, 'who': 'all'}}}, "Nursing for every hurt ally: its gourd goes round the whole tribe"),
 'nectar-vintner': ({'health': 2, 'effects': {'flying': True, 'nursing': {'v': 1, 'berries': 2}}}, "Nursing with Berries: it pours two strong rounds, then plain nectar"),
 'ringed-seal': ({'attack': 3, 'health': 9, 'effects': {'tide': True, 'triggers': [{'on': 'onAllyStruck', 'do': 'heal', 'amount': 2}]}}, "On Ally Struck: it nurses whoever was hit"),
 'woodland-caribou': ({'health': 12, 'effects': {'guardian': True, 'nursing': 1}, 'levelBonus': {'3': {'attack': 1}, '7': {'health': 1, 'skills': {'nursing': 2}}, '10': {'health': 3}}}, "the tanky nurse: Guardian and Nursing on one wall"),
 'supernova-jelly': ({'attack': 1, 'health': 4, 'effects': {'injured': {'v': 4, 'deadly': True}, 'nova': 5}, 'levelBonus': {'4': {'attack': 1}, '7': {'skills': {'nova': 6}}, '10': {'skills': {'nova': 7}}}}, "a Deadly Injury: played for its Nova; a booster card of Maps 14 to 20"),
}
L = json.load(open(P))
for c in L:
    if c['id'] not in CARDS or 'NOTES1' in c.get('creatorNote', ''): continue
    new, why = CARDS[c['id']]; was = f"{c['attack']}/{c['health']} {json.dumps(c.get('effects') or {}, separators=(',', ':'))}"
    c.update(new); c['creatorNote'] = c.get('creatorNote', '') + f" 2027-01-01 (NOTES1, owner 21:25): {why}; was {was}."
open(P, 'w').write(json.dumps(L, indent=2, ensure_ascii=True) + '\n')
