// 2026-12-06 (NAME1): first sighting of each creature (cards.json `animal`) = lowest map number whose list holds a card of it.
// Map 0: submap mtut12, then mtut, then main list, then other submaps; elsewhere main list, then submaps; inside a list, list order.
// Usage: node tools/name1_2026_12_06.js   (prints first sightings)   |   require() -> firstSightings()
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
// Cards whose `animal` field is plainly wrong, or two fields for one creature: judged by the creature the card shows (animal is not edited).
const CREATURE = { 'opossum-faker': 'opossum', 'barrow-leech-bat': 'bat', 'strangler-vine': 'strangler fig', 
  'puffball-bombardier': 'puffball', 'pearl-mussel-anchorer': 'mussel', 'fungal-colossus': 'fungal colossus' };
const ALIAS = { bee: 'honey bee', 'pistol shrimp': 'shrimp' };
function firstSightings() {
  const cwd = process.cwd(); process.chdir(root);
  const G = require('./lib_bramble.js').G; process.chdir(cwd);
  const P = JSON.parse(fs.readFileSync(path.join(root, 'canonical/map-pools.json'), 'utf8')).maps;
  const cards = JSON.parse(fs.readFileSync(path.join(root, 'canonical/cards.json'), 'utf8'));
  const by = Object.fromEntries(cards.map(c => [c.id, c]));
  const first = {};
  for (const [m, e] of Object.entries(P)) {
    const n = G.mapNumberOf(m); if (n == null) continue;
    const sub = e.submaps || {};
    const order = [['mtut12', sub.mtut12], ['mtut', sub.mtut], ['', e.cards]].filter(x => x[1] && (n === 0 || !x[0]));
    for (const [s, l] of Object.entries(sub)) if (!(n === 0 && (s === 'mtut12' || s === 'mtut'))) order.push([s, l]);
    let pos = 0;
    for (const [s, l] of order) for (const id of l) { const key = n * 100000 + pos++; const f = first[id]; if (!f || key < f.key) first[id] = { key, n, m, s }; }
  }
  const byAnimal = {};
  for (const [id, f] of Object.entries(first)) { const c = by[id]; const an0 = CREATURE[id] || c && c.animal; const an = ALIAS[an0] || an0; if (!an) continue; if (!byAnimal[an] || f.key < byAnimal[an].key) byAnimal[an] = { animal: an, id, name: c.name, map: f.n, mapId: f.m, list: f.s || 'main', key: f.key }; }
  return Object.values(byAnimal).sort((a, b) => a.key - b.key);
}
module.exports = { firstSightings, CREATURE, ALIAS };
if (require.main === module) for (const x of firstSightings()) console.log(`${x.map}\t${x.mapId}/${x.list}\t${x.animal}\t${x.id}\t${x.name}`);
