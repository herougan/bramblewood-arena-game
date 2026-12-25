#!/usr/bin/env node
// 2026-12-25 (package GUESTDECK4): REF6's measure (tools/ref6/measure.js, the 100 players' decks against their maps' road fights, about
// 4.5 hours on this box) on GitHub through .github/workflows/gauntlet.yml's run / sum CLI, after the decks were rebuilt on the PG walk.
//   node tools/guestdeck4/gh_ref6_2026_12_25.js run --shard i --of n --out part.jsonl [--workers k]
//        shard i measures the ladder's maps i, i + n, ... (measure.js --maps <ids>, its cache in a temp dir); one row a fight: {file, data}
//   node tools/guestdeck4/gh_ref6_2026_12_25.js unpack rows.jsonl   -> the fight files into ~/bench-cache-ref6/measure (REF6_CACHE)
//   then: node -r ./tools/lib/gzfs.js tools/ref6/measure.js --tag <t> --collect    (on the same commit: the cache keys read the map data)
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..'), a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : d; };
require(path.join(ROOT, 'tools', 'lib', 'gzfs.js'));
const rowsOf = f => fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l));
if (a[0] === 'run') {
  const sh = +opt('shard', 0), of = +opt('of', 1), out = opt('out', 'part.jsonl'), LA = require(path.join(ROOT, 'tools', 'ref6', 'ladder.js'));
  const ids = LA.entries(null).map(e => e.id).filter((id, k) => k % of === sh); if (!ids.length) process.exit(0);
  const cache = fs.mkdtempSync(path.join(os.tmpdir(), 'gd4-ref6-'));
  cp.execFileSync('node', ['-r', './tools/lib/gzfs.js', 'tools/ref6/measure.js', '--tag', 'gh', '--maps', ids.join(','), '--workers', String(opt('workers', 1))],
    { cwd: ROOT, stdio: 'inherit', env: Object.assign({}, process.env, { REF6_CACHE: cache, NODE_OPTIONS: ((process.env.NODE_OPTIONS || '') + ' --require ' + path.join(ROOT, 'tools', 'lib', 'gzfs.js')).trim() }) });
  const md = path.join(cache, 'measure'); (fs.existsSync(md) ? fs.readdirSync(md) : []).filter(f => f.endsWith('.json')).forEach(f => fs.appendFileSync(out, JSON.stringify({ file: f, data: JSON.parse(fs.readFileSync(path.join(md, f), 'utf8')) }) + '\n'));
} else if (a[0] === 'unpack') {
  const md = path.join(process.env.REF6_CACHE || path.join(os.homedir(), 'bench-cache-ref6'), 'measure'); fs.mkdirSync(md, { recursive: true });
  const rows = rowsOf(a[1]); rows.forEach(r => fs.writeFileSync(path.join(md, r.file), JSON.stringify(r.data))); console.log(`unpacked ${rows.length} fight files into ${md}`);
} else if (a[0] === 'sum') {
  const rows = rowsOf(a[1]); console.log(`${rows.length} fight files: ${rows.map(r => r.file.split('-').slice(0, 2).join('-')).join(' ')}`);
} else { console.log('usage: run --shard i --of n --out f | unpack rows.jsonl | sum rows.jsonl'); process.exit(2); }
