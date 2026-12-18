#!/usr/bin/env node
// 2026-12-19 (package FIELDFIX1): field trials on the box, without touching the design file: each variant overrides some fights' fields
// (and boss picks) of docs/design/field3-2026-12-01.json, tools/field3_apply.py builds a temporary map-fields.json from it, and the
// fights are measured as the road measure measures Maps 0-40 (G.simulateReferenceFight, the Map reference deck, seeds K + 37g).
// Usage: node tools/fieldfix1/trial.js <variants.json> [--games=400] [--seed=7300]
//   variants.json: [{"name": "...", "set": {"<mapNo>": {"<node>": ["field", ...], "boss": ["field", ...]}}, "measure": ["<mapId> <node>", ...]}]
// Prints one line a measured fight: variant, fight, fields, win.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), os = require('os');
const ROOT = path.join(__dirname, '..', '..');
const argv = process.argv.slice(2), opt = (k, d)=>{ const a = argv.find(x=> x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const GAMES = Number(opt('games', 400)), SEED = Number(opt('seed', 7300));

if(process.env.FF1_CHILD){ // the child: canonical/map-fields.json read from FF1_MAPFIELDS, then the fights measured
  const real = fs.readFileSync; fs.readFileSync = function(p, ...a){ if(String(p).endsWith(path.join('canonical', 'map-fields.json'))) p = process.env.FF1_MAPFIELDS; return real.call(fs, p, ...a); };
  const G = require(path.join(ROOT, 'tools', 'lib_bramble.js')).G, out = [];
  JSON.parse(process.env.FF1_MEASURE).forEach(k=>{ const [mid, key] = k.split(' '), m = G.CONQUEST_MAPS.find(x=> x.id === mid), nd = m.nodes.find(x=> x.key === key);
    G.NODE_MAP_HINT.set(nd, mid); const r = G.simulateReferenceFight(mid, nd, GAMES, {seed0: SEED, deck: null, refSet: null});
    out.push({fight: k, win: Math.round(r.wins / GAMES * 1000) / 10}); });
  process.stdout.write(JSON.stringify(out)); process.exit(0);
}
const variants = JSON.parse(fs.readFileSync(argv[0], 'utf8')), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ff1-'));
const base = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/design/field3-2026-12-01.json'), 'utf8'));
variants.forEach((v, i)=>{
  const d = JSON.parse(JSON.stringify(base));
  Object.entries(v.set || {}).forEach(([num, fs2])=> Object.entries(fs2).forEach(([k, ids])=>{ const e = d[num];
    if(k === 'boss'){ e.boss.picks = ids; e.boss.tuned = Object.fromEntries(Object.entries(e.boss.tuned).filter(([f])=> ids.includes(f))); } else e.fights[k] = ids;
    ids.forEach(f=>{ if(!e.pool.includes(f)) e.pool.push(f); }); }));
  const dsrc = path.join(tmp, `design-${i}.json`), mf = path.join(tmp, `mf-${i}.json`); fs.writeFileSync(dsrc, JSON.stringify(d));
  const py = `import sys, json; sys.path.insert(0, ${JSON.stringify(path.join(ROOT, 'tools'))}); import field3_apply as F; F.SRC = ${JSON.stringify(dsrc)}; open(${JSON.stringify(mf)}, 'w').write(json.dumps(F.with_field_kinds(F.build())))`;
  const b = cp.spawnSync('python3', ['-c', py], {encoding: 'utf8'}); if(b.status !== 0){ console.log(v.name + ': build failed ' + b.stderr.slice(-300)); return; }
  const r = cp.spawnSync(process.execPath, [__filename, '--games=' + GAMES, '--seed=' + SEED], {encoding: 'utf8', maxBuffer: 1 << 24,
    env: Object.assign({}, process.env, {FF1_CHILD: '1', FF1_MAPFIELDS: mf, FF1_MEASURE: JSON.stringify(v.measure)})});
  if(r.status !== 0){ console.log(v.name + ': run failed ' + (r.stderr || '').slice(-300)); return; }
  const fieldsOf = k=>{ const [mid, key] = k.split(' '), e = Object.values(d).find(x=> x && x.mapId === mid); return !e ? '' : e.boss && e.boss.node === key ? e.boss.picks.join('+') + '*' : (e.fights[key] || []).join('+'); };
  JSON.parse(r.stdout).forEach(x=> console.log([v.name.padEnd(14), x.fight.padEnd(12), fieldsOf(x.fight).padEnd(40), String(x.win).padStart(5)].join(' ')));
});
