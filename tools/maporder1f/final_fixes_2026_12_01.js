#!/usr/bin/env node
// MAPORDER1-F step 2 (2026-12-01): the retune's net change as one fixes file for `node tools/skirmish_pass.js apply --fixes=<out>`: each road
// fight whose deck in this checkout's arena_app.js differs from the committed one (git HEAD), with its measures before (--before tag) and
// after (--after tag), plus the design fixes file (--design). Run where the rounds were applied (the scratch checkout).
//   node tools/maporder1f/final_fixes_2026_12_01.js --before=post1201a --after=post1201f --design=road-retune-2026-12-01-design --out=road-retune-2026-12-01
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path'), cp = require('child_process'), ROOT = path.join(__dirname, '..', '..'), D = path.join(ROOT, 'docs', 'balance');
const argv = process.argv.slice(2), opt = k=>{ const a = argv.find(x=> x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : null; };
const rd = f=>{ try{ return fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l=> JSON.parse(l)); }catch(e){ return []; } };
const cur = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8'), old = cp.execSync('git show HEAD:arena_app.js', {cwd: ROOT, maxBuffer: 1 << 28}).toString();
const deckOf = (s, key)=>{ const m = s.match(new RegExp(`\\{ ?key:\\s*"${key.replace(/-/g, '\\-')}",[^\\n]*`)); const d = m && m[0].match(/deck:(\{[^}]*\})/); return d ? JSON.parse(d[1]) : null; };
const by = tag=>{ const o = {}; rd(path.join(D, `skirmish-pass-${tag}.jsonl`)).forEach(r=> o[r.map + ':' + r.key] = r); return o; };
const B0 = by(opt('before')), A = by(opt('after')), design = rd(path.join(D, opt('design') + '.jsonl')), out = [];
const same = (a, b)=> JSON.stringify(Object.entries(a || {}).sort()) === JSON.stringify(Object.entries(b || {}).sort());
for(const k of Object.keys(B0)){ const r = B0[k]; if(r.target == null) continue; const d0 = deckOf(old, r.key), d1 = deckOf(cur, r.key); if(!d0 || !d1 || same(d0, d1)) continue;
  const a = A[k], dz = design.find(x=> x.map === r.map && x.key === r.key);
  out.push(Object.assign({map: r.map, key: r.key, code: r.code, deck: d1, before: r.win, after: a ? a.win : null, target: r.target},
    dz && dz.enemyLevel !== undefined ? {enemyLevel: dz.enemyLevel} : {},
    {note: `2026-12-01 (MAPORDER1-F): ${dz ? 'Enemy level back to the road curve (was 3) and ' : ''}a pool swap toward the road curve (leaders, first-clear cards, size kept; no Shield or Health change), target ${r.target}: ${r.win} -> ${a ? a.win : '?'} at 400 games on seeds 9100; docs/balance/road-retune-2026-12-01.md`})); }
design.forEach(x=>{ if(!out.some(o=> o.map === x.map && o.key === x.key)) out.push(x); });
fs.writeFileSync(path.join(D, opt('out') + '.jsonl'), out.map(x=> JSON.stringify(x)).join('\n') + '\n');
console.log(out.length, 'fights in', opt('out') + '.jsonl');
