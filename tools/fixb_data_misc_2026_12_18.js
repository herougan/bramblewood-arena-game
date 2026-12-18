// 2026-12-18 FIXB-DATA (TESTDEBT4-B15): Ember Revenant is a list card (m3 = Map 39 first, m11, mx): its pack source, flag cleared.
const fs = require('fs'), F = require('path').join(__dirname, '..', 'canonical', 'cards.json');
const cards = JSON.parse(fs.readFileSync(F, 'utf8')), c = cards.find(x=> x.id === 'ember-revenant');
if(c.unattainable){ delete c.unattainable; c.source = {kind: 'pack', tier: 5, map: 'm3'};
c.creatorNote += ' 2026-12-18 (FIXB-DATA, TESTDEBT4-B15): on the lists of m3 (Map 39, Pack 5), m11 and mx since BALROAD14, so a list card: the NEWCARDS4 unattainable flag is cleared and it gets its pack source (m3, Pack 5).';
fs.writeFileSync(F, JSON.stringify(cards, null, 2).replace(/[\u007f-￿]/g, ch=> '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n'); }
// 2026-12-18 FIXB-DATA: B37 (Cottontail off Windfall Orchard's list, Moonlit Hare in), B22 (statusWhy for the re-added cuts; Caiman Hatchling back off Gatorback Swamp)
const rd = f=> JSON.parse(fs.readFileSync(f, 'utf8')), P = path => require('path').join(__dirname, '..', 'canonical', path);
const pools = rd(P('map-pools.json')), mtg = pools.maps.mtg.cards, ci = mtg.indexOf('cottontail');
if(ci >= 0){ mtg[ci] = 'moonlit-hare'; pools._changes.push('2026-12-18 FIXB-DATA (TESTDEBT4-B37) mtg (Map 11): -cottontail +moonlit-hare (the Cottontail is a tutorial base card, in no pack: REWARD3)'); }
const mw = pools.maps.mw.cards, wi = mw.indexOf('caiman-hatchling');
if(wi >= 0){ mw.splice(wi, 1); pools._changes.push("2026-12-18 FIXB-DATA (TESTDEBT4-B22) mw (Map 6): -caiman-hatchling (the owner's 11-01 cut; TESTDEBT1-1 ruled it off Gatorback Swamp)"); }
fs.writeFileSync(P('map-pools.json'), JSON.stringify(pools, null, 1));
const why = {
  'mk|archerfish': "TESTDEBT1-1 (12-14): stays on Mangrove Shallows: it is the 9-2 skirmish reward and the owner's 12-11 tabling sheet lists it there, after the 11-01 cut (a Claude cut)",
  'mo|owl-sentinel': 'SKMAP1 / MAPS4060 (12-12): placed on the Old Bramble list as a Map 0 common (Pack 1); the Q7 cut no longer applies',
  'm22|permafrost-mammoth': 'MAPS4060-DATA1 (12-18): set on the Maps 41-49 lists (m22 is Map 45); the 11-05 cut was Claude\'s count trim of the old Map 22 list',
  'mb|fiddler-crab-swarm': 'SKMAP1-CARDS (12-12): listed again as a Pack card of the Tidepool Shallows; 2-1\'s reward stays Rock Pool Starfish'};
const rv = rd(P('map-review.json')), arc = rv.cutArchive.maps;
Object.entries(why).forEach(([k, w])=>{ const [m, id] = k.split('|'); (arc[m].find(e=> e.id === id)).statusWhy = w; });
{ const e = arc.mw.find(x=> x.id === 'caiman-hatchling'); e.statusWhy = "TESTDEBT1-1 (12-14) / FIXB-DATA (12-18): off Gatorback Swamp again (the owner's 11-01 cut; only the BIOME2-C pass had re-listed it)"; }
fs.writeFileSync(P('map-review.json'), JSON.stringify(rv, null, 1) + '\n');
// B37 (cont.): the Cottontail had no source before SKMAP1-CARDS (12-12); it is a tutorial base card, in no pack (REWARD3): source removed, its Map 0 / Map 2 lists stay
{ const cs = rd(P('cards.json')), c = cs.find(x=> x.id === 'cottontail');
  if(c.source){ delete c.source; c.creatorNote += ' 2026-12-18 (FIXB-DATA, TESTDEBT4-B37): off the mtg pack list (Moonlit Hare takes its place) and its pack source removed: a T-1 / T-2 base card is in no pack (REWARD3).';
    fs.writeFileSync(P('cards.json'), JSON.stringify(cs, null, 2).replace(/[\u007f-￿]/g, ch=> '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n'); } }
// B22 (cont.): the hatchling is on no list now: rw5 reads that phrase as out of play on purpose
{ const cs = rd(P('cards.json')), c = cs.find(x=> x.id === 'caiman-hatchling');
  if(!/on no list \(out of play\)/.test(c.creatorNote)){ c.creatorNote += ' 2026-12-18 (FIXB-DATA, TESTDEBT4-B22): off Gatorback Swamp (the owner 11-01 cut, TESTDEBT1-1); on no list (out of play).';
    fs.writeFileSync(P('cards.json'), JSON.stringify(cs, null, 2).replace(/[\u007f-￿]/g, ch=> '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n'); } }
