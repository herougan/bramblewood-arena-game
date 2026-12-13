'use strict';
// 2026-12-13 (package SKMAP2-CARDS): budget use of what-if versions of a card (tools/budget3 reading, as tools/skmap1/budget_2026_12_12.js).
//   node tools/skmap2/try_2026_12_13.js <id> '<json overrides>' ['<json overrides>' ...]    e.g. '{"attack":1,"health":3}'
const L = require('../budget3/lib_2026_12_03.js'), ctx = L.load(), by = Object.fromEntries(L.J('canonical/cards.json').map(c=> [c.id, c]));
const c0 = by[process.argv[2]];
process.argv.slice(3).forEach(o=>{ const c = Object.assign(JSON.parse(JSON.stringify(c0)), JSON.parse(o)), r = L.reading(ctx, c), t0 = ctx.T.budget(c), t1 = ctx.T.budget(c, {level: 1});
  const ok = t0.ok && t1.ok && t0.x1 > 0.6 * t0.N; console.log(o.padEnd(60), r.status, ok ? 'test ok' : `test ${Math.round(t0.x1 / t0.N * 100)}%`, r.rows.map(x=> `L${x.L} ${Math.round(x.u1 * 100)}%${x.ok ? '' : '!'}`).join(' ')); });
