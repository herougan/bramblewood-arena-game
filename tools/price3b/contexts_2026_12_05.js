// 2026-12-05 (package PRICE3b): which map contexts exercise the 6 skills PRICE3 could not read in the global test. Per map, the bench's own
// pool (tools/bench/lib.js contextOf, deckopt's bpro pool: both decks are drawn from it): its size, its vanilla carriers (skill_canon's pick),
// and how many of its cards heal (Wound's target), hold Shield (Crack's), pay Stone / Metal / Uranium (Masonry's and Delivery's) or are Huge.
//   node tools/price3b/contexts_2026_12_05.js [--maps 0-50]
'use strict';
const path = require('path'), L = require(path.join(__dirname, '..', 'bench', 'lib.js')), SC = require(path.join(__dirname, '..', 'skill_canon_2026_10_31.js'));
const a = process.argv.slice(2), mi = a.indexOf('--maps'), [m0, m1] = (mi >= 0 ? a[mi + 1] : '0-50').split('-').map(Number);
const gm = L.O.loadGame(L.ROOT), D = gm.D;
const trig = (e, re) => (e.triggers || []).some(t => re.test(t.on + '>' + t.do));
const tests = {
  heal: e => !!(e.regen || e.herbalist || e.banana || trig(e, />heal$/)),
  shield: e => !!(e.shield || trig(e, />grantShield$/)),
  stone: d => (d.stoneCost || 0) > 0, metal: d => (d.metalCost || 0) > 0, uranium: d => (d.uraniumCost || 0) > 0,
  huge: e => !!e.huge,
};
const rows = [];
for (let m = m0; m <= m1; m++) {
  let X; try { X = L.contextOf(gm, { kind: 'map', map: String(m), k: 6, bramble: 15 }); } catch (e) { rows.push({ map: m, err: String(e.message || e).slice(0, 60) }); continue; }
  const c = { map: m, id: X.mapId, level: X.level, pool: X.pool.length, fields: X.fields.length };
  for (const k of Object.keys(tests)) c[k] = X.pool.filter(id => { const d = D[id], e = d.effects || {}; return ['stone', 'metal', 'uranium'].includes(k) ? tests[k](d) : tests[k](e); }).length;
  c.carriers = SC.carriersOf(gm, X); rows.push(c);
}
console.log('map id                      L  pool heal shld stone metal uran huge  carriers');
rows.forEach(r => console.log(r.err ? `${r.map} ${r.err}` : `${String(r.map).padStart(3)} ${String(r.id).padEnd(24)} ${String(r.level).padStart(2)} ${String(r.pool).padStart(5)} ${String(r.heal).padStart(4)} ${String(r.shield).padStart(4)} ${String(r.stone).padStart(5)} ${String(r.metal).padStart(5)} ${String(r.uranium).padStart(4)} ${String(r.huge).padStart(4)}  ${r.carriers.length}: ${r.carriers.join(',')}`));
