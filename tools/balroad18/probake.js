#!/usr/bin/env node
// 2026-12-31 (package BALROAD18): the PRO / BPRO / WPRO decks rebuilt on GitHub's runners with the three tools that own them (tools/opt/deck1_2026_10_30.js, bpro2_2026_10_31.js,
// wpro_2026_11_02.js; unchanged rules and seeds), behind gauntlet.yml's run / sum CLI. One task = one tool on one map; its run file comes back gzipped in the rows.
//   BR_PRO_MAXMAP=60 node tools/opt/deck1_2026_10_30.js plan --maps <ids>     (and bpro2 plan --maps <numbers>) first; commit, push
//   node tools/balroad18/probake.js make tools/balroad18/probake-<date>.json [ids]      default: every map that has a PRO entry
//   bash tools/balroad18/gh.sh gauntlet tools/balroad18/probake.js tools/balroad18/probake-<date>.json 24 pro probake
//   node tools/balroad18/probake.js take docs/balance/balroad18/probake.jsonl           writes docs/balance/{deck1,bpro2,wpro}/..., then each tool's apply + check
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path'), cp = require('child_process'), zlib = require('zlib'), ROOT = path.resolve(__dirname, '..', '..'), argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const TOOLS = { pro: ['tools/opt/deck1_2026_10_30.js', 'docs/balance/deck1'], bpro: ['tools/opt/bpro2_2026_10_31.js', 'docs/balance/bpro2'], wpro: ['tools/opt/wpro_2026_11_02.js', 'docs/balance/wpro'] };
if (argv[0] === 'make') { const ids = argv[2] ? argv[2].split(',') : Object.keys(JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/pro-skirmishes.json'), 'utf8')).maps), V = []; Object.keys(TOOLS).forEach(kind => ids.forEach(map => V.push({ id: kind + '-' + map, kind, map })));
  fs.writeFileSync(path.resolve(ROOT, argv[1]), JSON.stringify({ about: 'PRO deck rebuild tasks (tools/balroad18/probake.js)', variants: V }) + '\n'); console.log(V.length, 'tasks ->', argv[1]); }
else if (argv[0] === 'run') { const L = JSON.parse(fs.readFileSync(path.resolve(ROOT, arg('variants')), 'utf8')).variants.filter(v => !arg('only') || arg('only').split(',').includes(v.id)).filter((v, i) => i % +arg('of', 1) === +arg('shard', 0)), out = path.resolve(arg('out')); fs.appendFileSync(out, ''); let i = 0;
  const next = () => { const v = L[i++]; if (!v) return; const [tool, dir] = TOOLS[v.kind], abs = path.join(ROOT, dir), t0 = Date.now(); fs.mkdirSync(abs, { recursive: true });
    cp.execFile(process.execPath, [path.join(ROOT, tool), 'run', '--map', v.map, '--force'], { cwd: ROOT, maxBuffer: 1 << 27, env: Object.assign({}, process.env, { BR_PRO_MAXMAP: '60' }) }, (e, so, se) => {
      const files = fs.readdirSync(abs).filter(f => f.includes('-' + v.map + '-') && !/\.gz$/.test(f) && fs.statSync(path.join(abs, f)).mtimeMs >= t0 - 1000); // the committed run files are .json.gz; a run writes .json and .md
      if (e || !files.length) fs.appendFileSync(out, JSON.stringify({ task: v.id, error: String(e || 'no file: ' + so).slice(-600) + String(se || '').slice(-600) }) + '\n');
      else files.forEach(f => { const b = zlib.gzipSync(fs.readFileSync(path.join(abs, f)), { level: 9 }).toString('base64'), n = Math.ceil(b.length / 6000); for (let k = 0; k < n; k++) fs.appendFileSync(out, JSON.stringify({ task: v.id, file: dir + '/' + f, part: k, of: n, b64: b.slice(k * 6000, (k + 1) * 6000) }) + '\n'); });
      console.log(v.id, e ? 'FAILED' : 'done', Math.round((Date.now() - t0) / 1000) + ' s'); next(); }); };
  for (let w = 0; w < Math.max(1, Math.floor(+arg('workers', 2) / 2)); w++) next(); } // each tool plays on 2 workers
else { const R = fs.readFileSync(argv[1], 'utf8').split('\n').filter(l => l[0] === '{').map(l => JSON.parse(l)), F = {}; R.forEach(r => { if (r.error) return console.log('ERROR', r.task, r.error); (F[r.file] = F[r.file] || []).push(r); });
  let n = 0; Object.entries(F).forEach(([f, l]) => { l.sort((a, b) => a.part - b.part); if (l.length !== l[0].of) return console.log('INCOMPLETE', f, l.length + '/' + l[0].of); n++; if (argv[0] !== 'take') return;
    const buf = zlib.gunzipSync(Buffer.from(l.map(x => x.b64).join(''), 'base64')), to = path.join(ROOT, f); if (/\.json$/.test(f)) { fs.writeFileSync(to + '.gz', zlib.gzipSync(buf, { level: 9 })); if (fs.existsSync(to)) fs.unlinkSync(to); } else fs.writeFileSync(to, buf); });
  console.log(n + ' run files' + (argv[0] === 'take' ? ' written' : '') + ', ' + new Set(R.filter(r => r.error).map(r => r.task)).size + ' errors'); }
