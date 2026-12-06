#!/usr/bin/env node
// 2026-12-06 (TESTFIX32): two FOLD9 folds broke a rule that came after / beside them.
//  amber-cicada: the owner's 11-24 live edit (Lumber, Guardian) put Forestry on a Maps 0-40 card; the owner's 12-05 rule is no Forestry before Map 41
//    (econsk1) -> back to the file's Sleep Powder 1 (its levelBonus still raises Sleep Powder).
//  red-backed-salamander: the folded base Nursing 2 left a stale levelSkills 2 {nursing 1} (a Level 2 line below its own base) -> dropped.
'use strict';
const fs = require('fs'), path = require('path');
const CARDS = path.join(__dirname, '..', 'canonical', 'cards.json'), cards = JSON.parse(fs.readFileSync(CARDS, 'utf8'));
const by = id=> cards.find(c=> c.id === id);
const cic = by('amber-cicada'); cic.effects = {sleepPowder: 1};
cic.creatorNote += ' 2026-12-06 (TESTFIX32): effects back to {"sleepPowder":1}: the folded Forestry stood on a Maps 0-40 card (owner 12-05: no Forestry before Map 41).';
const sal = by('red-backed-salamander'); delete sal.levelSkills;
sal.creatorNote += ' 2026-12-06 (TESTFIX32): the stale levelSkills 2 {nursing 1} dropped (base Nursing is 2 since the fold).';
fs.writeFileSync(CARDS, JSON.stringify(cards, null, 2).replace(/[\u007f-￿]/g, ch=> '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n');
