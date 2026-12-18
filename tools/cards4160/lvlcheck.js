// BALROAD16 review (coordinator 12-18): every level's 3A+H of a lifted card against its own before (the +15% cap at EVERY level, not only the
// printed stats) and its use of the true N against the map's scale (1 + 0.004 x (map - 20)).
//   node lvlcheck.js <base cards.json> <lifted cards.json> <lift json>   -> a line a card, "CAP" / "SCALE" where broken; exit 1 if any
'use strict';
const fs = require('fs'), ROOT = require('path').join(__dirname, '..', '..'), B = require(ROOT + '/tools/lib_bramble.js'), G = B.G, L = require(ROOT + '/tools/budget3/lib_2026_12_03.js'), ctx = L.load();
const [b0, b1, lf] = process.argv.slice(2).map(f=> JSON.parse(fs.readFileSync(f, 'utf8')));
const by0 = Object.fromEntries(b0.map(c=> [c.id, c])), by1 = Object.fromEntries(b1.map(c=> [c.id, c])); let bad = 0;
for(const f of (lf.cards || lf)){ const c0 = by0[f.id], c1 = by1[f.id], fac = 1 + 0.004 * (f.map - 20), from = G.cardBaseLevel(Object.assign({effects: {}}, c1));
  const st = (c, Lv)=> G.statsAtLevel(Object.assign({effects: {}}, c), Lv), out = [], br = [];
  for(let Lv = Math.max(1, from); Lv <= 10; Lv++){ const s0 = st(c0, Lv), s1 = st(c1, Lv), p0 = 3 * s0.attack + s0.health, p1 = 3 * s1.attack + s1.health, r = p1 / p0 - 1;
    const u = L.at(ctx, c1, Lv, from).u1; out.push(`L${Lv} ${s1.attack}/${s1.health} ${r >= 0 ? '+' : ''}${Math.round(r * 100)}% u${Math.round(u * 1000) / 10}`);
    if(r > 0.15 + 1e-9) br.push(`CAP L${Lv} ${p0}->${p1}`); if(u > fac + 1e-9) br.push(`SCALE L${Lv} ${Math.round(u * 1000) / 10}% > x${fac.toFixed(3)}`); }
  if(br.length) bad++; console.log(f.id.padEnd(22), 'm' + f.map, br.length ? br.join(' ') : 'ok', '|', out.join(' ')); }
process.exit(bad ? 1 : 0);
