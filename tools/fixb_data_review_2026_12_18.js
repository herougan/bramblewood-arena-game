// 2026-12-18 FIXB-DATA review fixes: Cottontail back on mtg's list (road decks 25-1 / 25-2 field it; no source = in no pack), Caiman Hatchling unattainable (LISTFIX1), notes worded right.
const fs = require('fs'), path = require('path'), P = f=> path.join(__dirname, '..', 'canonical', f), rd = f=> JSON.parse(fs.readFileSync(P(f), 'utf8'));
const pools = rd('map-pools.json'), mtg = pools.maps.mtg.cards, i = mtg.indexOf('moonlit-hare');
if(i >= 0){ mtg[i] = 'cottontail'; pools._changes = pools._changes.filter(x=> !/FIXB-DATA \(TESTDEBT4-B37\)/.test(x)); fs.writeFileSync(P('map-pools.json'), JSON.stringify(pools, null, 1)); }
const cs = rd('cards.json'), by = {}; cs.forEach(c=> by[c.id] = c);
by.cottontail.creatorNote = by.cottontail.creatorNote.replace(/ 2026-12-18 \(FIXB-DATA, TESTDEBT4-B37\):.*$/, ' 2026-12-18 (FIXB-DATA, TESTDEBT4-B37): its pack source (SKMAP1-CARDS 12-12) removed: a T-1 / T-2 base card is in no pack (REWARD3; it dropped from Pack 1 via Map 0\'s list). It stays on mtg\'s list (road decks 25-1 / 25-2 field it).');
const h = by['caiman-hatchling']; h.unattainable = true;
h.creatorNote = h.creatorNote.replace(/ 2026-12-18 \(FIXB-DATA, TESTDEBT4-B22\):.*$/, ' 2026-12-18 (FIXB-DATA, TESTDEBT4-B22): off Gatorback Swamp (the owner 11-01 cut, TESTDEBT1-1); on no list, unattainable as a pack card (LISTFIX1). A Baby card, it is still a REWARD3 General drop.');
const e = by['ember-revenant']; e.creatorNote = e.creatorNote.replace(/ 2026-12-18 \(FIXB-DATA, TESTDEBT4-B15\):.*$/, ' 2026-12-18 (FIXB-DATA, TESTDEBT4-B15): on the lists of m3 (Map 39), m11 and mx since BALROAD14, so already in Pack 5 (the game ignored the flag): the NEWCARDS4 unattainable flag is cleared and it gets its pack source (m3, Pack 5).');
fs.writeFileSync(P('cards.json'), JSON.stringify(cs, null, 2).replace(/[\u007f-￿]/g, ch=> '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n');
