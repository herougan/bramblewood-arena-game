// 2026-12-06 (BIOME2-C): read-only sizing of a card at Levels 1-10 against the BUDGET3 caps (T.budgetAt, obtainMap passed in).
//   node tools/biome2c_size_2026_12_06.js <id|file.json> [obtainMap]   (a file holds one card object or an array)
'use strict';
const fs = require('fs'), L = require('./budget3/lib_2026_12_03.js'), ctx = L.load();
const a = process.argv[2], M = process.argv[3] != null ? +process.argv[3] : null;
const cs = fs.existsSync(a) ? [].concat(JSON.parse(fs.readFileSync(a, 'utf8'))) : [L.J('canonical/cards.json').find(c => c.id === a)];
for (const c0 of cs) { const c = JSON.parse(JSON.stringify(c0)); if (M != null) c.obtainMap = M; const from = c.base === 0 ? 0 : 1; const out = [];
  for (let l = 1; l <= 10; l++) { const b = ctx.T.budgetAt(c, l, from), f = ctx.BB.levelBonusAt(c, l, from) || {attack: 0, health: 0};
    out.push(`L${l} ${c.attack + f.attack}/${c.health + f.health} ${Math.round(100 * b.x1 / b.N)}%${b.ok ? '' : ' OVER'}`); }
  console.log(c.id, 'map', M, '\n  ' + out.join(' | ')); }
