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
// 2026-12-19 (LVLCAP1-1): cards still over a cap at Levels 2-10 after the level-table re-fit (tools/budget3/fit_2026_12_03.js --keep-printed, Level 1 stats kept because the road plays them).
// No table-only fit exists for nine (snail-mail, field-crow, marula-elephant, hercules-beetle, amber-cicada, mosquito-cloud, ford-dragonfly, royal-flush-sea-slug, burrowing-owl: a printed-stat cut
// would move road fights); three are first listed on Maps 41+, not tuned yet (duckling-squadron, lyrebird-mimic, caddisfly-casemaker).
KNOWN.push('snail-mail', 'field-crow', 'marula-elephant', 'hercules-beetle', 'amber-cicada', 'mosquito-cloud', 'ford-dragonfly', 'royal-flush-sea-slug', 'burrowing-owl', 'duckling-squadron', 'lyrebird-mimic', 'caddisfly-casemaker');
// 2026-12-23 (LVLCAP1-1, landed by FINISH1223): 29 re-fits kept back, since the road decks play these cards at their levels: all 51 re-fits took Maps 0-40 from 277 to 265 fights in band on
// seed 7300 and 268 to 263 on 9100 (GitHub runs 50450403092 / 50450404977 against 50452482934 / 50452485590); the 22 kept left every row the same (50453777437 / 50453779391).
KNOWN.push('sand-widow', 'eagle-sharpshooter', 'howler-monkey', 'cave-bat-swarm', 'owl-nightwatch', 'sulfur-cinder-moth', 'plague-gnat-cloud', 'gold-throated-acolyte', 'sunthroat-courier',
  'crimson-wing-duelist-cadet', 'cobalt-talon-skirmisher', 'dominion-nestguard', 'sunspire-envoy', 'night-watchman', 'upside-down-bat', 'reef-admiral', 'daily-post', 'lantern-bearer', 'hush-wing-spy',
  'ruby-throat-duelist', 'riverside-peddler', 'hummingbird-needler', 'lions-mane-jelly', 'dust-devil-kestrel', 'razorbill', 'anhinga-spearbird', 'swordbill-challenger', 'gannet-nestweaver',
  'cobalt-talon-honour-guard');
module.exports = { KNOWN, isKnown: id => KNOWN.includes(id) };
