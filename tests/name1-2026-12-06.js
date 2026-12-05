// 2026-12-06 (NAME1, owner 03:04: "the first time you see each creature, please use its basic name"): recompute the first sighting of
// every creature (tools/name1_2026_12_06.js) and fail when that card's name differs from docs/design/name1-2026-12-06.json,
// so a map move that changes a first sighting is caught. Names stay unique and every lang/cards pack holds the new names.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const T = JSON.parse(fs.readFileSync(path.join(root, 'docs/design/name1-2026-12-06.json'), 'utf8'));
const cards = JSON.parse(fs.readFileSync(path.join(root, 'canonical/cards.json'), 'utf8')), by = Object.fromEntries(cards.map(c => [c.id, c]));
const want = Object.fromEntries(T.firstSightings.map(x => [x.creature, x]));
let bad = 0; const fail = m => { bad++; console.log('FAIL ' + m); };
const now = require('../tools/name1_2026_12_06.js').firstSightings();
for (const f of now) {
  const w = want[f.animal];
  if (!w) { fail(`new first sighting of ${f.animal}: ${f.id} "${f.name}" at map ${f.map} (add it to the table: plain name or a kept name)`); continue; }
  if (w.id !== f.id) fail(`first sighting of ${f.animal} moved: table ${w.id}, now ${f.id} (${f.name}, map ${f.map}); give the new first card the plain name`);
  else if (f.name !== w.new) fail(`${f.id} is the first sighting of ${f.animal}: named "${f.name}", the table says "${w.new}"`);
}
for (const x of T.firstSightings) if (!now.some(f => f.animal === x.creature)) fail(`${x.creature} has no first sighting any more`);
const names = cards.map(c => c.name); if (new Set(names).size !== names.length) fail('card names are not unique');
for (const r of T.laterCards) if (by[r.id].name !== r.new) fail(`${r.id} should be "${r.new}"`);
for (const code of ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko']) {
  const d = JSON.parse(fs.readFileSync(path.join(root, 'lang/cards', code + '.json'), 'utf8'));
  for (const x of T.firstSightings) if (x.status === 'renamed' && !d[x.new]) fail(`lang/cards/${code}.json lacks "${x.new}"`);
}
console.log(bad ? `name1: ${bad} failed` : `name1: ${now.length} first sightings, ${T.firstSightings.filter(x => x.status === 'renamed').length} renamed names match the table`);
process.exit(bad ? 1 : 0);
