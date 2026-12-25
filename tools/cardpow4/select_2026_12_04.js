#!/usr/bin/env node
// 2026-12-04 (package CARDPOW4, prerequisite of BUDGETF1-1 c): the cards the road-like power test rates.
//   heavy    every in-play Maps 0-50 creature (tools/budget3/lib scope m0-50, the 619 PRICE2 read) with Wait 2+ or Lumber 2+;
//   control  30 light ones (Wait 0-1, Lumber 0-1), evenly spaced over their Level 1 x1 (the stats and skills they hold) within each map
//            tier (15 Maps 0-20, 15 Maps 21-50), so the light baseline spans the same range of bodies the fit reads.
// Cards the bench cannot field (tools/balance/contribution.js fieldable: leaders, spells) are listed apart.
//   node tools/cardpow4/select_2026_12_04.js   -> docs/balance/cardpow4/cards.json (ids, groups) and a one-line summary
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path'), L = require('../budget3/lib_2026_12_03.js');
const ctx = L.load(), cards = L.J('canonical/cards.json'), by = Object.fromEntries(cards.map(c=> [c.id, c]));
const BL = require('../bench/lib.js'), gm = BL.O.loadGame(L.ROOT);
const rows = L.measure(ctx, cards).filter(r=> r.scope === 'm0-50').map(r=>{ const c = by[r.id], l1 = r.rows.find(x=> x.L === 1);
  return {id: r.id, map: r.map, W: c.wait || 0, Lu: c.cost || 0, x1: l1.x1, N: l1.N, fieldable: BL.C.fieldable(gm, r.id)}; });
const heavy = rows.filter(r=> r.W >= 2 || r.Lu >= 2), light = rows.filter(r=> r.W <= 1 && r.Lu <= 1 && r.fieldable);
function spaced(list, n){ const s = list.slice().sort((a, b)=> a.x1 - b.x1 || (a.id < b.id ? -1 : 1)), out = [];
  for(let i = 0; i < n; i++) out.push(s[Math.round(i * (s.length - 1) / (n - 1))]); return [...new Set(out)]; }
const control = spaced(light.filter(r=> r.map <= 20), 15).concat(spaced(light.filter(r=> r.map > 20), 15));
const out = {_about: 'CARDPOW4 (2026-12-04): tools/cardpow4/select_2026_12_04.js; heavy = in-play Maps 0-50 creatures with Wait 2+ or Lumber 2+, control = 30 light ones spread over x1',
  inPlay: rows.length, heavy: heavy.filter(r=> r.fieldable).map(r=> r.id), notFieldable: heavy.filter(r=> !r.fieldable).map(r=> r.id), control: control.map(r=> r.id),
  rows: heavy.concat(control).map(r=> Object.assign({group: heavy.includes(r) ? 'heavy' : 'control'}, r))};
fs.writeFileSync(path.join(L.ROOT, 'docs/balance/cardpow4/cards.json'), JSON.stringify(out, null, 1) + '\n');
fs.writeFileSync(path.join(L.ROOT, 'docs/balance/cardpow4/ids.txt'), out.heavy.concat(out.control).join(',') + '\n');
console.log(`in play ${rows.length}; heavy ${heavy.length} (${out.heavy.length} fieldable; not: ${out.notFieldable.join(', ') || 'none'}); control ${out.control.length}; ` +
  `heavy Maps 0-20 ${heavy.filter(r=> r.map <= 20).length}, 21-50 ${heavy.filter(r=> r.map > 20).length}`);
