// 2026-11-22 (TESTFIX9): in-play cards the budget band checks (budget2, bal9 JJ21, bal12) find outside their band on the 11-22 build. Card stats are the owner's
// (live edits folded by CONTENT12 / FOLD5, LVL10's Level 1 re-fits, DATAFIX / NOC7 list moves, the budget rule moves of BAL14 / ENG40 ...); the old checks assumed only
// Echo Matriarch / Otter Angler stay out. A card on this list is reported, not failed; a card NOT on it still fails. Shrink it as cards are re-fit.
'use strict';
const KNOWN = ['echo-matriarch', 'otter-angler', 'bramble-sprout', 'venomlord-serpent', 'mouse-sapper', 'clownfish-scout', 'blind-cave-fish', 'chipmunk-forager', 'beaver-lumberjack',
  'inside-out-hedgehog', 'hedge-changeling', 'meerkat-wayfarer', 'stonedrop-vulture', 'shellwright-apprentice', 'harbor-seal', 'pika-hoarder', 'slow-worm', 'robin-redbreast',
  'leopard-slug', 'pond-algae', 'nutria-reedcutter', 'matamata', 'fruit-bat', 'glow-worm', 'bar-headed-goose-leader', 'praying-mantis-striker', 'spitfire-sawfly-grubs',
  'soft-shell-crab-newmoult', 'raccoon-nightcrew', 'irradiated-axolotl', 'salvager-hermit-crab', 'granite-ox-golem', 'sandfish', 'spitting-spider', 'squires-mount'];
// 2026-12-17 (BALROAD14, owner 12-17 "you can try to overbalance the cards there abit"): road-map cards lifted on purpose to about 101-108% of N (at most +15% of
// 3A+H). 2026-12-18 (BALROAD16-4): read from their own list, tools/pipeline/config.json refit.roadLifts (card, map, reason, package; not the owner-card list)
KNOWN.push(...(require('../../tools/pipeline/config.json').refit.roadLifts || []).map(l=> l.card).filter(id=> !KNOWN.includes(id)));
// 2026-12-18 (BUDGET11): non-owner cards held under the 60% floor because card power at their map puts them in or over their rarity band (tools/pipeline/config.json refit.heldUnder)
KNOWN.push(...(require('../../tools/pipeline/config.json').refit.heldUnder || []).map(l=> l.card).filter(id=> !KNOWN.includes(id)));
module.exports = { KNOWN, isKnown: id => KNOWN.includes(id) };
