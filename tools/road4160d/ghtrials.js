#!/usr/bin/env node
// 2026-12-23 (package ROAD4160-D): tools/road4160c/trials.js gen + run in one gauntlet.yml job, so the trial list is built on GitHub's runners (the
// local box is busy with UI tests). Every shard builds the same list (gen is deterministic), then plays its share.
//   run  --variants <spec.json> --games G --seed S --shard i --of n --workers k --out f    spec.json: {"gens": [[trials.js gen flags, no --out,
//        each with its own --tag], ...]}; the lists are merged (a later list's ids that repeat an earlier one's are dropped)
//   sum  rows.jsonl                                                                        trials.js sum
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), os = require('os');
const ROOT = path.resolve(__dirname, '..', '..'), T = path.join(ROOT, 'tools', 'road4160c', 'trials.js');
const argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const node = a => cp.execFileSync(process.execPath, [T].concat(a), { cwd: ROOT, stdio: 'inherit' });
if (argv[0] === 'run') {
  const spec = JSON.parse(fs.readFileSync(path.resolve(ROOT, arg('variants')), 'utf8')), v = path.join(os.tmpdir(), 'r4160d-variants-' + process.pid + '.json'), all = [], ids = new Set();
  spec.gens.forEach((g, i) => { const vi = v + '.' + i; node(['gen'].concat(g, ['--out', vi])); JSON.parse(fs.readFileSync(vi, 'utf8')).variants.forEach(x => { if (!ids.has(x.id)) { ids.add(x.id); all.push(x); } }); });
  fs.writeFileSync(v, JSON.stringify({ about: 'ROAD4160-D trials (tools/road4160d/ghtrials.js)', variants: all }) + '\n');
  const pass = ['games', 'seed', 'shard', 'of', 'workers', 'out', 'only'].filter(k => arg(k) != null).reduce((a, k) => a.concat(['--' + k, k === 'out' ? path.resolve(arg(k)) : arg(k)]), []);
  node(['run', '--variants', v].concat(pass));
} else if (argv[0] === 'sum') node(['sum'].concat(argv.slice(1)));
else { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 6).map(l => l.replace(/^\/\/ ?/, '')).join('\n')); process.exit(1); }
