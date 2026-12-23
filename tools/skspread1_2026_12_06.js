#!/usr/bin/env node
// Package SKSPREAD1 (2026-12-06, owner 21:44 item 7: "the premiered skills should be spread out among the first few different skirmishes"; rule in
// docs/design/lord1-2026-12-06.md section 7). Per map of Maps 0-20: its counted premieres (tools/skdist2_premieres.py families, light flags left out,
// carried by a card of the map's own main list) and the first road fight (by step, then key) whose deck holds a card with each (at any level, as the
// premiere itself is counted). `analyse()` is shared with tests/skspread1-2026-12-06.js.   node tools/skspread1_2026_12_06.js [--json]
'use strict';
const path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
// the premiere tool's "rides free" light flags (docs/design/skdist2-2026-12-03.md section 1)
const LIGHT = new Set(['flying', 'tide', 'diurnal', 'nocturnal', 'crepuscular', 'dry', 'heat', 'frostbite', 'mountainClimber', 'keenSense', 'darksight', 'purblind', 'slow', 'recoil', 'fragile', 'feeble', 'heavyMetal', 'hatchling']);
// 2026-12-23 (ROAD4160-C): maxMap (default 40) lets a road tool read Maps 41-49 the same way (okDeck's 4th argument)
function analyse(maxMap = 40) {
  const py = `import json,sys;sys.path.insert(0,'tools');sys.path.insert(0,'tools/hub')
import skdist2_premieres as P, mapcards_skills as S
c=json.load(open('canonical/cards.json',encoding='utf-8'))
print(json.dumps({'fam':P.premieres()['families'],'kit':{k:sorted(v) for k,v in S.kit_of('.',c).items()}}))`;
  const { fam, kit } = JSON.parse(execFileSync('python3', ['-I', '-c', py], { cwd: ROOT, maxBuffer: 1 << 28 }).toString());
  const L = require('./skir1/lib_fight_2026_11_11.js'), G = L.G, pools = require('../canonical/map-pools.json').maps;
  const out = [];
  // 2026-12-15 (SKSPREAD2): Maps 0-40 (L.maps() stops at 20); the road fights of a main map are the same shape
  G.CONQUEST_MAPS.filter(m => !m.sub && !m.reserved && !m.tower && !m.endless && !['mtut', 'mtut12', 'mm', 'muc', 'mlb'].includes(m.id) && G.mapNumberOf(m.id) != null && G.mapNumberOf(m.id) <= maxMap).sort((a, b) => G.mapNumberOf(a.id) - G.mapNumberOf(b.id)).forEach(m => {
    const no = L.G.mapNumberOf(m.id), list = new Set((pools[m.id] || {}).cards || []);
    const nodes = L.fightsOf(m), step = {};
    const depth = n => step[n.key] || (step[n.key] = 1 + Math.max(0, ...(n.requires || []).map(r => { const q = nodes.find(x => x.key === r); return q ? depth(q) : 0; })));
    nodes.forEach(depth);
    const fights = nodes.map((n, i) => ({ key: n.key, kind: n.kind || 'skirmish', step: step[n.key], i, deck: n.deck })).sort((a, b) => a.step - b.step || a.i - b.i);
    const prem = Object.keys(fam).filter(f => Number(fam[f]) === no && !LIGHT.has(f) && [...list].some(id => (kit[id] || []).includes(f)));
    const debut = {}; prem.forEach(f => { const x = fights.find(F => Object.keys(F.deck).some(id => (kit[id] || []).includes(f))); debut[f] = x ? x.key : null; });
    out.push({ map: no, id: m.id, premieres: prem, debut, decks: fights.map(F => F.deck), fights: fights.map(F => [F.key, F.step, F.kind]) });
  });
  return { maps: out, kit };
}
// 2026-12-15 (BALROAD6): okDeck(mapId, key, deck): a road tool's trial deck for one fight adds no SKSPREAD2 break: the map's first fight keeps its
// count of new skills (or reaches 1), no other fight shows more than max(its count now, 1) (one analyse() per process; later trials of other fights
// see the maps as they were when it ran)
let A0 = null, A0max = 40;
function okDeck(mapId, key, deck, maxMap = 40) {
  if (!A0 || A0max !== maxMap) { A0 = analyse(maxMap); A0max = maxMap; } const o = A0.maps.find(x => x.id === mapId); if (!o) return true;
  const i0 = o.fights.findIndex(f => f[0] === key); if (i0 < 0) return true;
  const count = decks => { const c = o.fights.map(() => 0); o.premieres.forEach(f => { const i = decks.findIndex(d => Object.keys(d).some(id => (A0.kit[id] || []).includes(f))); if (i >= 0) c[i]++; }); return c; };
  const was = count(o.decks), now = count(o.decks.map((d, i) => i === i0 ? deck : d));
  return now.every((c, i) => i === 0 ? (c === was[0] || c === 1) : c <= Math.max(was[i], 1));
}
module.exports = { analyse, LIGHT, okDeck };
if (require.main === module) {
  const r = analyse();
  if (process.argv.includes('--json')) console.log(JSON.stringify(r.maps));
  else r.maps.forEach(o => console.log(`Map ${o.map} (${o.id}): ${o.premieres.length ? o.premieres.map(f => f + '@' + o.debut[f]).join(', ') : '-'}   fights ${o.fights.map(f => f[0] + '/s' + f[1]).join(' ')}`));
}
