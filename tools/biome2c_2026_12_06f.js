// 2026-12-06 (BIOME2-C): stat patches after the first tests. The unplaced cards are sized for the pack-start map the game's cardObtainMap would give their home
// (Pack 1 starts at 0, Pack 2 at 7, Pack 3 at 14, Pack 4 at 21), and the two backfill cards the fitter found over at their real obtain map.
'use strict';
const fs = require('fs'), STAMP = '2026-12-06 (BIOME2-C)';
const cards = JSON.parse(fs.readFileSync('canonical/cards.json', 'utf8')), by = Object.fromEntries(cards.map(c => [c.id, c]));
const u = by['purple-sea-urchin']; u.levelBonus = { '3': { health: 1 }, '5': { health: 1 }, '8': { health: 1 }, '9': { skills: { thorns: 2 } } };
u.creatorNote += ` ${STAMP}: re-sized for Map 0 (Pack 1 start): Level 1 2/5 88%, Level 10 2/8 95%.`;
const e = by['roosevelt-elk']; e.health = 11; e.creatorNote += ` ${STAMP}: 4/12 -> 4/11 (over at the Pack 2 start, the fitter's line): Level 1 97%, Level 10 5/15 95%.`;
const s = by['himalayan-jumping-spider']; s.health = 6; s.levelBonus = { '3': { health: 1 }, '5': { health: 1 }, '7': { health: 1, skills: { pounce: 2 } }, '10': { attack: 1 } };
s.creatorNote += ` ${STAMP}: 3/7 -> 3/6 and no Level 10 health step (over at the Pack 4 start): Level 1 3/6, Level 10 4/9.`;
['entoniscid-isopod', 'salp', 'myxozoan', 'polypodium-hydriforme', 'dendrogaster'].forEach(id => { by[id].creatorNote += ` ${STAMP}: checked at the Pack-start map of its home (Pack 2 / 3 start): inside both caps, Level 1 70-86%, Level 10 89-98%.`; });
fs.writeFileSync('canonical/cards.json', JSON.stringify(cards, null, 2).replace(/[\u007f-￿]/g, ch => '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n');
// the Marmot Stonecutter's 2/8 + Foraging line read identical to the Chipmunk Hoarder's after Masonry -> Foraging (tests/content12 "no identical lines"): 2/9
{ const c = JSON.parse(fs.readFileSync('canonical/cards.json', 'utf8')), m = c.find(x => x.id === 'marmot-stonecutter'); m.health = 9; m.creatorNote += ` ${STAMP}: 2/8 -> 2/9 (the Chipmunk Hoarder has the same line): Level 1 77%, Level 10 3/11 81% at the Pack 4 start.`;
  fs.writeFileSync('canonical/cards.json', JSON.stringify(c, null, 2).replace(/[\u007f-￿]/g, ch => '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')) + '\n'); }
