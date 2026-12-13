'use strict';
// 2026-12-13 (package CONSIST1, item 3; owner 12-13 22:34 "make sure to update everything"): canonical/pro-skirmishes.json re-keyed to the map order of
// MAPS3 with the PRO tool's own id rule (tools/opt/pro_skirmishes.js proPrefix): a main map's decks are <map number>-PRO-k / -BPRO-k / -WPRO-k, a side
// map's keep its fight-code stem (2-B-PRO-1). Per entry: map, name and side follow CONQUEST_MAPS; each live deck (pro, bpro, wpro) gets the new id and
// name, its old one in idWas (assemble_arena.py's PRO marks join the older pro-ease rows through it), and `later` recomputed from the current obtain maps
// (the PRO rule reports them, the deck stays). An entry whose map is gone is dropped; one now beyond Map 40 is kept and flagged (beyond40). The history,
// replaced and skipped records stay as written. Decks are not rebuilt here: a map whose BPRO / WPRO decks hold cards off its current list is listed
// under consist1.offList for the next bake (tools/pipeline/run.sh bake).
//   node tools/consist1/pro_rekey_2026_12_13.js [--dry]
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), F = path.join(ROOT, 'canonical', 'pro-skirmishes.json');
const B = require('../lib_bramble.js'), G = B.G, DRY = process.argv.includes('--dry');
const d = JSON.parse(fs.readFileSync(F, 'utf8')), cards = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'cards.json'), 'utf8'));
const by = Object.fromEntries(cards.map(c => [c.id, c])), pools = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical', 'map-pools.json'), 'utf8')).maps;
const listOf = mid => { const e = pools[mid]; if (e) return new Set((e.cards || []).concat(e.special || []));
  for (const x of Object.values(pools)) if (x.submaps && x.submaps[mid]) return new Set(x.submaps[mid].concat(x.special || [])); return new Set(); };
function prefixOf(m){ const n = G.mapNumberOf(m.id); if (!m.sub) return String(n); const f = (m.nodes || [])[0], x = f && /^(\d+-[A-Z])-\d+$/.exec(f.key); return x ? x[1] : String(n); }
const out = {}, dropped = [], beyond = [], renamed = [], offList = {};
Object.entries(d.maps).forEach(([mid, e]) => {
  const m = B.MAPS.find(x => x.id === mid); if (!m) { dropped.push(mid); return; }
  const n = G.mapNumberOf(mid), pre = prefixOf(m), list = listOf(mid);
  const was = {map: e.map, name: e.name, side: e.side};
  e.map = n; e.name = m.name; if (m.sub) e.side = m.parent; else delete e.side;
  if (n > 40) { e.beyond40 = true; beyond.push(`${mid} (Map ${n})`); } else delete e.beyond40;
  ['pro', 'bpro', 'wpro'].forEach(k => (e[k] || []).forEach(x => {
    const id = x.id.replace(/^.*?-(?=[BW]?PRO-\d+$)/, pre + '-');
    if (id !== x.id) { if (!x.idWas) x.idWas = x.id; x.id = id; x.name = id; }
    x.later = Object.keys(x.deck || {}).filter(c => by[c] && G.cardObtainMap(by[c]) > n).sort();
    if (k !== 'pro') { const off = Object.keys(x.deck || {}).filter(c => !list.has(c)); if (off.length) (offList[mid] = offList[mid] || []).push(`${x.id}: ${off.join(', ')}`); } }));
  if (was.map !== n || was.name !== e.name || was.side !== e.side) renamed.push(`${mid}: Map ${was.map} ${was.name}${was.side ? ' (side of ' + was.side + ')' : ''} -> Map ${n} ${e.name}${e.side ? ' (side of ' + e.side + ')' : ''}`);
  out[mid] = e; });
// main maps first by number, side maps after their parent (stable, readable)
const order = Object.keys(out).sort((a, b) => (out[a].map - out[b].map) || ((out[a].side ? 1 : 0) - (out[b].side ? 1 : 0)) || a.localeCompare(b));
d.maps = Object.fromEntries(order.map(k => [k, out[k]]));
d.updated = '2026-12-13';
d.consist1 = {date: '2026-12-13', tool: 'tools/consist1/pro_rekey_2026_12_13.js', note: 'Re-keyed to the MAPS3 order (map, name, side, deck ids; old ids in idWas). Decks not rebuilt: BPRO / WPRO decks holding cards off the current list are in offList for the next bake; Maps 11, 22, 23, 25-37 have no entry (Maps 0-20 are the tuned band).',
  dropped, beyond40: beyond, renamed, offList};
console.log(`entries ${Object.keys(out).length}, dropped ${dropped.length}, beyond 40: ${beyond.length}, renamed ${renamed.length}, maps with off-list BPRO/WPRO decks ${Object.keys(offList).length}`);
renamed.forEach(r => console.log('  ' + r));
if (!DRY) { fs.writeFileSync(F, JSON.stringify(d, null, 1) + '\n'); console.log('-> canonical/pro-skirmishes.json'); }
