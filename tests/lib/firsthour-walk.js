// 2026-12-31 (FIRSTHOUR2), out of tests/firsthour2-2026-12-31.js 2027-01-01 (RELFIX2): one new player's walk (docs/design/firsthour2/walk.js) to the first own fight, the first pack and the village
'use strict';
const fs = require('fs'), path = require('path'), {spawnSync} = require('child_process'), ROOT = path.join(__dirname, '../..');
module.exports = (side, size, ok, eq)=>{ const out = path.join(ROOT, 'tests/out/firsthour2'), name = side + '-' + size.split('x')[0], file = path.join(out, name, 'log.json'); fs.rmSync(file, {force: true}); // never an older walk's result
  const r = spawnSync('node', [path.join(ROOT, 'docs/design/firsthour2/walk.js'), '--name', name, '--side', side, '--size', size, '--out', out, '--wins', '2', '--until', 'village', '--fast', '8', '--quick', '--max', '6.5'], {encoding: 'utf8', timeout: 460000, maxBuffer: 1e8});
  let L = null; try{ L = JSON.parse(fs.readFileSync(file, 'utf8')); }catch(e){} if(!L) return ok(false, `${name}: the walk ended without a result: ${(r.stdout + r.stderr).slice(-400)}`);
  const at = k=> (L.marks[k] || {s: 1e9}).s, way = ()=> L.steps.slice(-14).map(x=> x.why || x.fight).join(' > ');
  for(const k of ['side', 'lesson 1', 'lesson 2', 'first own fight', 'first pack', 'village free']) ok(!!L.marks[k], `${name}: reaches ${k} (${Object.keys(L.marks).join(', ')}; ${L.real} s; ${way()})`);
  ok(!L.msgs.some(m=> m.k === 'coll' && m.s0 < at('lesson 2')), name + ': no collection level before the second lesson');
  eq(L.walls.filter(x=> /way on out of sight/.test(x.what)), [], name + ': the way on is in view on every results screen');
  eq(L.walls.filter(x=> !/no answer to a tap/.test(x.what)), [], name + ': no dead end'); eq(L.errors, [], name + ': no page errors'); eq(Object.entries(L.together).filter(([k])=> !/bubble|xp|veil/.test(k)) /* a card's bark, the XP bar and the map's loading screen are no messages */, [], name + ': never two messages together');
  ok(!L.msgs.some(m=> m.k === 'line' && m.s0 > at('first own fight') && m.s0 < at('fight Thicket Swarm') && /quiet road|Training is over/.test(m.text)), name + ': no farewell in the first own fight'); };
