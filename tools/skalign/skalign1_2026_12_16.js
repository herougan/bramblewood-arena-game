#!/usr/bin/env node
// 2026-12-16 (package SKALIGN1): gives the sheet's featured skills to cards of their premier map. Map 16 Fork: Pronghorn (forked horns) 2 skills, Swift + Fork.
'use strict';
const fs = require('fs'), F = 'canonical/cards.json', cards = JSON.parse(fs.readFileSync(F, 'utf8'));
const GIVE = {'pronghorn-racer': {fork: true}};
for (const c of cards) if (GIVE[c.id]) { Object.assign(c.effects, GIVE[c.id]); c.creatorNote += ' 2026-12-16 (SKALIGN1, owner 09:16: premier skills of Map 16): + Fork (the sheet features Fork on Map 16 and no card carried it).'; }
fs.writeFileSync(F, JSON.stringify(cards, null, 2).replace(/[\u007f-￿]/g, ch => '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n');
