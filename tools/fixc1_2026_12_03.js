// 2026-12-03 FIXC1: card data fixes from docs/test-triage-2026-12-03.md section C (items 1, 3, 12, 16).
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), F = path.join(ROOT, 'canonical', 'cards.json');
const cards = JSON.parse(fs.readFileSync(F, 'utf8')), by = Object.fromEntries(cards.map(c=> [c.id, c]));
const note = (c, t)=>{ c.creatorNote = (c.creatorNote ? c.creatorNote + ' ' : '') + '2026-12-03 (FIXC1): ' + t; };
// 1: ENG25 Hatchling only at Level 1 and up (the Baby cards' levelSkills "1")
const eb = by['egg-bug']; delete eb.effects.hatchling; eb.levelSkills = {'1': {hatchling: true}};
note(eb, 'Hatchling back in levelSkills 1 (ENG25: none at Level 0); SKILLVAR1 had put it in plain effects.');
// 3: out of play carries the flag (LISTFIX1)
by['glowworm-cluster'].unattainable = true; note(by['glowworm-cluster'], 'unattainable: true (awaiting a source, LISTFIX1 rule).');
// 12: stale source.tier values: tools/fixc1_tiers_2026_12_03.js (every one rw5 names)
// 16: the Dormouse sleeps by day (CONTENT11-1 / CONTENT12 / FOLD5: nocturnal; 2/5 takes Nocturnal 1, Nocturnal 2 is over its budget) so it no longer shares the Shrew's Foraging 1 line
const dm = by['dormouse']; dm.effects = {nocturnal: 1}; dm.levelBonus['8'] = {skills: {nocturnal: 2}};
note(dm, 'Foraging 1 -> Nocturnal 1 (Level 8: 2; 2/5 at 12.61 of N 13.18): the Hedgerow Shrew keeps Foraging 1 (CONTENT11-1 rule, content12).');
// 5: rabbit-kit (Map 0 list, no source) is a basic-pack card of the map now: it replaces the starter top-up Farm Dog as 0-3's first-clear card
by['rabbit-kit'].source = {kind: 'pack', tier: 1, map: 'm1'}; note(by['rabbit-kit'], 'source pack Map 0: pays 0-3 on its first clear in place of farm-dog (EB rule 1, GD-5).');
fs.writeFileSync(F, JSON.stringify(cards, null, 2).replace(/[\u007f-￿]/g, ch=> '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n');
