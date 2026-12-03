"""Skill animations on Maps 0-40 for the Effects Lab's "Skills on Maps 0-40" view (2026-12-03, package HUBFX1; owner 12-03 15:18: "view every
single unique animation for skills used so far from map 0-40 (in hub)"). Read only; tools/effects-lab/build.py inlines the result.
A skill counts from the first road list (Map 0 first) whose cards, fight decks (docs/balance/decks.json) or Skirmish rewards (cards whose source is
that map) carry it, Level skills included; variants fold into one family (mapcards_skills.kit_of). skill_anims.json says which Lab entry plays each
family; skills that share an entry share one animation; a family it leaves out is listed as having none."""
import json, os
import mapcards_data as MCD
import mapcards_skills as MS

LIMIT = 40


def build(root):
    L = lambda *p: json.load(open(os.path.join(root, *p), encoding='utf-8'))
    canon = L('canonical', 'cards.json')
    data = MCD.mapcards(root, canon)
    kit = MS.kit_of(root, canon)
    decks = {m['id']: [c['id'] for n in m['nodes'] for c in n['deck']] for m in L('docs', 'balance', 'decks.json')['maps']}
    rewards = {}
    for c in canon:
        s = c.get('source') or {}
        if s.get('kind') == 'map':
            rewards.setdefault(s.get('id'), []).append(c['id'])
    first = {}
    for i, x in enumerate(l for l in data['lists'] if not l['skipped'] and l['no'] <= LIMIT):
        for cid in {c['id'] for c in x['cards']} | set(decks.get(x['map'], [])) | set(rewards.get(x['map'], [])):
            for t in kit.get(cid, {}):
                first.setdefault(t, (i, x['no']))
    anims, used = [], set()
    for a in L('tools', 'hub', 'skill_anims.json')['anims']:
        ks = [k for k in a['skills'] if k in first]   # a family no Maps 0-40 card carries is left out
        if ks:
            used.update(ks)
            anims.append({'id': a['id'], 'name': a.get('name', ''), 'skills': [{'k': k, 'l': MS.label(k)} for k in sorted(ks, key=lambda k: first[k])], 'map': min(first[k][1] for k in ks), 'at': min(first[k][0] for k in ks)})
    anims.sort(key=lambda a: (a['at'], a['skills'][0]['l']))
    none = sorted((k for k in first if k not in used), key=lambda k: (first[k][0], MS.label(k)))
    return {'anims': anims, 'none': [{'k': k, 'l': MS.label(k), 'map': first[k][1]} for k in none], 'nSkills': len(first)}


if __name__ == '__main__':
    root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
    d = build(root)
    print(len(d['anims']), 'animations,', d['nSkills'], 'skills,', len(d['none']), 'without')
    for a in d['anims']:
        print(a['map'], a['id'], [s['k'] for s in a['skills']])
    print('none:', [(s['k'], s['map']) for s in d['none']])
