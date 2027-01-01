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
// 2026-12-18 (CARDFIXB-2): the Cave Pseudoscorpion (3/9, 145% of N) is a key card of the player's reference decks on Maps 22-40 and an enemy on Maps 8-9; the 1/5 fit and a 2/5 fit moved 10-15 points off 40+ road fights (GitHub road measure, seeds 7300 / 9100). Held over until the road is re-tuned around a card inside N.
KNOWN.push('cave-pseudoscorpion');
// 2026-12-19 (POWDER2-2): Map 10's two Paralysis Powder commons, held over from the road (Clouded Yellow 1/1 108% of N, Garden Tiger Moth 1/1 119%): their powder reaches
// three enemies now; Wait 1 fitted the budget but put 10-4 / 10-5 / 10-7 out of band (GitHub road measure, seeds 7300 / 9100), 1/1 keeps Map 10 in band.
KNOWN.push('clover-butterfly', 'garden-tiger-moth');
// 2026-12-23 (SKMEASURE2, decision SKMEASURE2-1: re-price only, no card changes in the package): out of band under the measured prices (Petrify,
// Ice Dart, Tsunami 1, Absolute Zero, On Round Start +Health; 2026-12-24 review re-run); card-pass reads the same list; for SKMEASURE3's refit (run.sh refit)
const SKMEASURE2 = ['malachite-golem', 'snow-ermine', 'sperm-whale-elder', 'ice-fish', 'nightgrazer-tapir'];
// 2026-12-24 (SKMEASURE3, decision SKMEASURE3-1: no card refits in the package): + Subterraneaner, whose `ambush: true` (played as Ambush 3)
// is now written ambush: 3 and priced as 3 (1.21, was Ambush 1's 0.30): use 0.971 -> 1.006 of N; the nine price moves pushed no card out (refit dry)
SKMEASURE2.push('subterraneaner');
KNOWN.push(...SKMEASURE2.filter(id=> !KNOWN.includes(id)));
// 2026-12-31 (FOLD11, decision FOLD11-1): the owner's own 14 redesigns, saved live 12-27 to 12-31. He set their skills and numbers himself and may sit outside the budget and before a skill's
// premiere (owner 12-06 11:30: "Skill budget is only a guide, not a real gate"); tools/pipeline/config.json refit.ownerCards holds them too, so no re-fit touches them.
const FOLD11 = ['house-cat', 'farm-dog', 'duck-paddler', 'chipmunk-forager', 'honey-bee', 'worker-ant', 'field-vole', 'pigeon-peon', 'fiddler-crab-swarm', 'anvil-thrush', 'lucky-hopper', 'springtail-hopper', 'millipede-hauler', 'pill-bug'];
KNOWN.push(...FOLD11.filter(id=> !KNOWN.includes(id)));
// 2027-01-01 (ROAD2): the owner's own Tunnel Ant (3/8, Swarm 2): 101% of N at Level 1 since Swarm costs its number; his numbers stay
if(!KNOWN.includes('tunnel-ant')) KNOWN.push('tunnel-ant');
module.exports = { KNOWN, FOLD11, SKMEASURE2, isKnown: id => KNOWN.includes(id) };
