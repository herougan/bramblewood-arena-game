'use strict';
// 2026-12-12 (package SKMAP1-CARDS): the NAME1 table (docs/design/name1-2026-12-06.json) re-pointed to the first sightings the new map lists make
// (MAPS2's order and SKMAP1's placements). A real species name already on the card is kept (kept-real), an owner card keeps its name (kept-owner),
// an invented name waits for the owner's review with the plain name noted (kept-pending, as RDTEST did 12-10). No card is renamed here.
//   node tools/skmap1/name1_rows_2026_12_12.js [--dry]
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..', '..');
const P = path.join(ROOT, 'docs/design/name1-2026-12-06.json'), T = JSON.parse(fs.readFileSync(P, 'utf8'));
const owner = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/pipeline/config.json'), 'utf8')).refit.ownerCards);
const REAL = new Set(['myxozoan', 'star-nosed-mole', 'cave-centipede', 'reef-shark', 'flashlight-fish', 'electric-catfish', 'sawfish', 'cone-snail', 'howler-monkey', 'velvet-worm',
  'fire-hawk', 'thunder-lizard', 'trapdoor-spider', 'hooded-pitohui', 'paper-wasp', 'margay', 'slow-loris', 'malachite-golem', 'leaf-chameleon', 'goliath-birdeater', 'spectral-tarsier']);
const PLAIN = {'fiddler-crab-swarm': 'Fiddler Crab', 'glowworm-cluster': 'Glowworm', 'sulfur-cinder-moth': 'Moth', 'glimmer-spider': 'Spider', 'riptide-eel': 'Eel', 'skull-vulture': 'Vulture',
  'gloom-gibbon': 'Gibbon', 'pyroclast-wyrm': 'Dragon', 'raven-scout': 'Raven', 'icefletch-fox': 'Arctic Fox', 'snow-bunting-archer': 'Snow Bunting', 'marmot-stonecutter': 'Marmot',
  'strangler-fig-sapling': 'Strangler Fig', 'permafrost-mammoth': 'Woolly Mammoth', 'magpie-collector': 'Magpie', 'oyster-bank': 'Oyster', 'moat-snapper': 'Snapping Turtle',
  'moonlit-assassin-bug': 'Assassin Bug', 'skunk-gasser': 'Skunk', 'leafcutter-gardener': 'Leafcutter Ant', 'night-monkey-lookout': 'Night Monkey', 'kakapo': 'Kakapo',
  'bullet-ant-sentry': 'Bullet Ant', 'mayfly-dancer': 'Mayfly', 'chained-binturong': 'Binturong', 'aye-aye-prowler': 'Aye-aye', 'gloomcanopy-harpy': 'Harpy Eagle', 'okapi': 'Okapi',
  'marsh-gas-toad': 'Toad', 'quarry-troll': 'Donkey', 'glacial-ape-king': 'Ape', 'yeti-chieftain': 'Yeti'};
const cards = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/cards.json'), 'utf8')), by = Object.fromEntries(cards.map(c=> [c.id, c]));
const now = require(path.join(ROOT, 'tools/name1_2026_12_06.js')).firstSightings();
const rows = T.firstSightings, idx = Object.fromEntries(rows.map((x, i)=> [x.creature, i]));
let n = 0;
for(const f of now){
  const i = idx[f.animal], w = i == null ? null : rows[i]; if(w && w.id === f.id && (f.name === w.new)) continue;
  const status = owner.has(f.id) ? 'kept-owner' : REAL.has(f.id) ? 'kept-real' : 'kept-pending';
  const why = '2026-12-12 (SKMAP1-CARDS): ' + (w ? `the first sighting moved from ${w.id} (MAPS2's order, SKMAP1's lists)` : 'a new first sighting (MAPS2 / SKMAP1 lists)') + '; ' +
    (status === 'kept-real' ? 'its name is the real animal\'s' : status === 'kept-owner' ? 'an owner card keeps its name' : `an invented name kept until the owner reviews the redesign (the plain name would be ${PLAIN[f.id] || f.animal})`);
  const row = {map: f.map, list: f.list || (w && w.list) || '', creature: f.animal, id: f.id, old: f.name, new: f.name, status, why};
  if(w){ row.was = {id: w.id, new: w.new, status: w.status}; rows[i] = row; } else rows.push(row);
  n++; console.log(status.padEnd(12), f.animal, f.id, JSON.stringify(f.name));
}
// a row this package added for a first sighting that is gone again (a card it later took back off its list) leaves the table
for(let i = rows.length - 1; i >= 0; i--){ const x = rows[i]; if(!now.some(f=> f.animal === x.creature) && /^2026-12-12 \(SKMAP1-CARDS\)/.test(x.why || '')){
  if(x.was){ rows[i] = Object.assign({}, x, {id: x.was.id, new: x.was.new, status: x.was.status}); } else rows.splice(i, 1); n++; console.log('dropped', x.creature); } }
if(!process.argv.includes('--dry')) fs.writeFileSync(P, JSON.stringify(T, null, 1) + '\n');
console.log(n, 'rows');
