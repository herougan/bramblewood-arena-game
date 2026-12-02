#!/usr/bin/env node
// 2026-12-02 (package NEWCARDS4-apply): appends docs/design/newcards4-2026-12-02.json's six cards to canonical/cards.json (uuid, no art yet), then
//   BA_JSON=docs/design/newcards4-2026-12-02.json BA_REC=newcards4.json PKG_STAMP='2026-12-02 (NEWCARDS4)' node tools/bioaudit1_apply_2026_12_02.js swaps --apply   (then `flags --apply`)
// does the list / reward / pack / deck swaps. Run this step first.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..'), FILE = path.join(ROOT, 'canonical', 'cards.json');
const cards = JSON.parse(fs.readFileSync(FILE, 'utf8')), D = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/design/newcards4-2026-12-02.json'), 'utf8'));
const ids = new Set(cards.map(c => c.id)), nums = new Set(cards.map(c => c.numericId));
D.cards.forEach(c => { if (ids.has(c.id) || nums.has(c.numericId)) throw new Error('collision ' + c.id);
  const h = crypto.createHash('sha1').update('newcards4:' + c.id).digest('hex');
  cards.push(Object.assign({}, c, { uuid: `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}` })); });
fs.writeFileSync(FILE, JSON.stringify(cards, null, 2).replace(/[\u007f-￿]/g, ch => '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n');
console.log('appended', D.cards.length);
