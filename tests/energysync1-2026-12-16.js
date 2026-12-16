// 2026-12-16 (package ENERGYSYNC1, owner 19:01: "My max energy is 20 instead of 35"): the Nest / Forge / Tavern Energy steps
// stayed on the device that bought them (they were never in PROGRESS_KEYS), so a second device showed max Energy 20.
// Checks: every Energy place key follows the account, and two devices keep the higher step count.
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'arena_app.js'), 'utf8');
let pass = 0, fail = 0;
const ok = (c, m)=>{ if(c){ pass++; console.log('  ok ' + m); } else { fail++; console.log('  ✗ ' + m); } };

const places = [...src.matchAll(/^\s+(\w+):\s*\{key:'(bramblewood_energy_\w+)'/gm)].map(m=> ({where: m[1], key: m[2]}));
ok(places.length === 3 && ['nest', 'forge', 'tavern'].every(w=> places.some(p=> p.where === w)), '1. three Energy places (nest, forge, tavern) with their keys: ' + places.map(p=> p.key).join(', '));

const line = src.split('\n').find(l=> /try\{ STAMINA_ORDER\.forEach\(w=>\{ const k = STAMINA_PLACES\[w\]\.key; PROGRESS_KEYS\.push\(k\); PROGRESS_MERGE_KEYS\[k\] = /.test(l));
ok(!!line, '2. every Energy place key is pushed into PROGRESS_KEYS with a merge');
const iKeys = src.indexOf("const PROGRESS_KEYS = ["), iLine = line ? src.indexOf(line) : -1, iPlaces = src.indexOf('const STAMINA_PLACES = {');
ok(iKeys > 0 && iLine > iKeys && iPlaces > 0 && iPlaces < iLine, '3. the push sits after PROGRESS_KEYS and STAMINA_PLACES are declared');

// the merge itself: run it on the strings two devices hold
const m = line && line.match(/PROGRESS_MERGE_KEYS\[k\] = (\(a, b\)=> String\(Math\.max\(parseInt\(a, 10\) \|\| 0, parseInt\(b, 10\) \|\| 0\)\))/);
ok(!!m, '4. the merge keeps the larger count');
if(m){
  const merge = eval(m[1]);
  ok(merge('2', '0') === '2' && merge('0', '2') === '2', '5. a device with 0 steps takes the other device\'s 2 (either side)');
  ok(merge(null, '1') === '1' && merge('3', undefined) === '3' && merge(null, null) === '0', '6. a missing key on one side keeps the other side');
  ok(merge('junk', '4') === '4', '7. a bad value never wins');
}
console.log(`energysync1: ${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
