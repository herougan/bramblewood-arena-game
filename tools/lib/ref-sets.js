// 2027-01-01 (APPSIZE1): REF_DECK_SETS left arena_app.js (the 10 MB file limit). It lives in canonical/ref-deck-sets.json, written by
// tools/opt/ref_decks.js --apply; the build puts it in assets/js/ref-decks.<hash>.js. Node tools and tests read it here.
'use strict';
const fs = require('fs'), path = require('path');
const FILE = path.join(__dirname, '..', '..', 'canonical', 'ref-deck-sets.json');
const text = ()=> fs.readFileSync(FILE, 'utf8').trim();
module.exports = {FILE, text, sets: ()=> JSON.parse(text())};
