'use strict';
// 2026-12-12 (package SKMAP1-CARDS): budget use at Levels 1 / 3 / 10 (and the start level) for a list of cards, through tools/budget3's reading
// (both caps, the band = inside both caps and cap 1 above 60% of N). node tools/skmap1/budget_2026_12_12.js <id,id,...|plan.json> [--json out]
const fs = require('fs'), L = require('../budget3/lib_2026_12_03.js');
const ctx = L.load(), by = Object.fromEntries(L.J('canonical/cards.json').map(c=> [c.id, c]));
let ids = process.argv[2];
if(/\.json$/.test(ids)){ const p = JSON.parse(fs.readFileSync(ids, 'utf8')); ids = [...new Set(Object.keys(p.cards || {}).concat(...Object.values(p.lists || {}).map(x=> x.add || [])).concat((p.new || []).map(c=> c.id)))]; }
else ids = ids.split(',');
const out = {};
ids.forEach(id=>{ const c = by[id]; if(!c){ console.log(id, 'missing'); return; } const r = L.reading(ctx, c);
  out[id] = {status: r.status, rows: r.rows.map(x=> ({L: x.L, u1: x.u1, u2: x.u2, ok: x.ok, band: x.band}))};
  console.log(id.padEnd(26), r.status.padEnd(5), `${c.attack}/${c.health}`, r.rows.map(x=> `L${x.L} ${Math.round(x.u1 * 100)}%${x.ok ? '' : '!'}`).join(' ')); });
if(process.argv.includes('--json')) fs.writeFileSync(process.argv[process.argv.indexOf('--json') + 1], JSON.stringify(out, null, 1));
