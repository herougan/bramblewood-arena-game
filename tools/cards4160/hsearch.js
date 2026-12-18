// BALROAD16: for a card BUFF1's fit leaves alone (no stat line found), the largest printed Health lift (+1, +2 ...) whose reading under the
// map's scaled table (costs-m<map>.json: N x (1 + 0.004 x (map - 20))) stays inside both caps with Levels 1 / 3 / 10 at most 98% (BUFF TGT),
// at most 15% of 3A+H.   node hsearch.js <id> <map>  -> JSON {id, dH, before, after}
'use strict';
const fs = require('fs'), L = require('/home/claude/wt-cards4160/tools/budget3/lib_2026_12_03.js');
const [id, m] = [process.argv[2], +process.argv[3]];
const ctx = L.load(JSON.parse(fs.readFileSync(__dirname + '/costs-m' + m + '.json', 'utf8'))), c0 = (process.env.CARDS_BASE ? JSON.parse(fs.readFileSync(process.env.CARDS_BASE, 'utf8')) : L.J('canonical/cards.json')).find(c=> c.id === id); // 2026-12-18: the pre-lift base when given
const read = c=> L.measure(ctx, [c])[0], u = r=> r.rows.map(x=> x.L + ':' + Math.round(x.u1 * 1000) / 10 + '%').join(' ');
const r0 = read(c0), cap = Math.floor(0.15 * (3 * c0.attack + c0.health) + 1e-9); let best = 0, rb = r0;
for(let d = 1; d <= cap; d++){ const c = Object.assign({}, c0, {health: c0.health + d}), r = read(c); if(r.rows.every(x=> x.ok && x.u1 <= 0.98 + 1e-9)){ best = d; rb = r; } else break; }
console.log(JSON.stringify({id, map: m, dH: best, before: u(r0), after: u(rb)}));
