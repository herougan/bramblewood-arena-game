#!/usr/bin/env node
// 2026-12-25 (package GUESTDECK4): BAL24's simulated ladder (tools/bal24/ladder_sim_2026_11_07.js) rebuilt on the PG walk, its optimiser and
// measure runs on GitHub through .github/workflows/gauntlet.yml's run / sum CLI (the 2-core box is shared). The pools are committed first
// (ladder_sim pools, docs/balance/bal24/pools/).
//   node tools/guestdeck4/gh_bal24_2026_12_25.js run --shard i --of n --out part.jsonl --only opt|measure [--workers k] [--games 8]
//        opt: ladder_sim opt --shard i/n (each (map, player) job), one row a job: {kind: 'opt', file, deck, score, ci, budget}
//        measure: the opt rows of docs/balance/guestdeck4/bal24-opt.jsonl written as opt files, then ladder_sim measure --shard i/n;
//        one row a map: {kind: 'sim', id, sim}
//   node tools/guestdeck4/gh_bal24_2026_12_25.js unpack rows.jsonl   opt rows -> the opt cache (BAL24_OPT_DIR), sim rows -> docs/balance/bal24/sim/<id>.json
//   node tools/guestdeck4/gh_bal24_2026_12_25.js sum rows.jsonl
// Then: node -r ./tools/lib/gzfs.js tools/bal24/ladder_sim_2026_11_07.js collect
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..'), a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : d; };
require(path.join(ROOT, 'tools', 'lib', 'gzfs.js')); // the pools are .json.gz in the repo
const SIM = path.join(ROOT, 'tools', 'bal24', 'ladder_sim_2026_11_07.js'), OPT_ROWS = path.join(ROOT, 'docs', 'balance', 'guestdeck4', 'bal24-opt.jsonl');
const rowsOf = f => fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l));
const ls = d => fs.existsSync(d) ? fs.readdirSync(d).filter(x => x.endsWith('.json')).sort() : [];
if (a[0] === 'run') {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gd4-bal24-')), dirs = { BAL24_OPT_DIR: path.join(tmp, 'opt'), BAL24_CKPT_DIR: path.join(tmp, 'ckpt'), BAL24_SIM_DIR: path.join(tmp, 'sim') };
  Object.values(dirs).forEach(d => fs.mkdirSync(d, { recursive: true }));
  const sh = `${opt('shard', 0)}/${opt('of', 1)}`, out = opt('out', 'part.jsonl'), env = Object.assign({}, process.env, dirs, { NODE_OPTIONS: ((process.env.NODE_OPTIONS || '') + ' --require ' + path.join(ROOT, 'tools', 'lib', 'gzfs.js')).trim() /* deckopt, a child, reads the .gz pools too */ }), mode = opt('only', 'opt');
  const node = args => cp.execFileSync('node', ['-r', './tools/lib/gzfs.js', SIM].concat(args), { cwd: ROOT, env, stdio: 'inherit' });
  if (mode === 'opt') {
    // a collection of 20 copies or fewer (the PG walk's Map 0: the 14-card starting deck + the tutorial's 6) is its own deck: the optimiser
    // has nothing to choose there (it ran out of memory on m1); its opt file is written first, so ladder_sim opt skips the job
    const D = require(path.join(ROOT, 'tools', 'lib_bramble.js')).G, defs = D.getCardDefs(), pdir = path.join(ROOT, 'docs', 'balance', 'bal24', 'pools');
    ls(pdir).forEach(f => { const pf = JSON.parse(fs.readFileSync(path.join(pdir, f), 'utf8')), ent = Object.values(pf.maps)[0], no = Object.keys(pf.maps)[0];
      Object.entries(ent.seeds).forEach(([p, e]) => { const deck = {}; e.pool.forEach(id => { deck[id] = Math.min(e.copies[id] == null ? 99 : e.copies[id], D.maxCopiesForRarity((defs[id] || {}).rarity)); });
        if (Object.values(deck).reduce((t, k) => t + k, 0) > 20) return;
        fs.writeFileSync(path.join(dirs.BAL24_OPT_DIR, `deckopt-map${String(no).padStart(2, '0')}-${pf.mapId}-bal24-p${p}.json`), JSON.stringify({ optima: [{ deck, score: null, ci: null }], settings: { budget: 0 } })); }); });
    node(['opt', '--shard', sh, '--workers', String(opt('workers', 1))]);
    ls(dirs.BAL24_OPT_DIR).forEach(f => { const d = JSON.parse(fs.readFileSync(path.join(dirs.BAL24_OPT_DIR, f), 'utf8')), best = (d.optima || [])[0] || d[d.optimum].best;
      const row = JSON.stringify({ kind: 'opt', file: f, deck: best.deck, score: best.score, ci: best.ci, budget: (d.settings || {}).budget }); fs.appendFileSync(out, row + '\n'); });
  } else if (mode === 'measure') {
    rowsOf(OPT_ROWS).forEach(r => fs.writeFileSync(path.join(dirs.BAL24_OPT_DIR, r.file), JSON.stringify({ optima: [{ deck: r.deck, score: r.score, ci: r.ci }], settings: { budget: r.budget } })));
    node(['measure', '--shard', sh, '--games', String(opt('games', 8))]);
    ls(dirs.BAL24_SIM_DIR).forEach(f => fs.appendFileSync(out, JSON.stringify({ kind: 'sim', id: f.replace(/\.json$/, ''), sim: JSON.parse(fs.readFileSync(path.join(dirs.BAL24_SIM_DIR, f), 'utf8')) }) + '\n'));
  } else throw new Error('--only opt|measure');
} else if (a[0] === 'unpack') {
  const optDir = process.env.BAL24_OPT_DIR || path.join(os.homedir(), 'bench-cache-bal24', 'opt'), simDir = path.join(ROOT, 'docs', 'balance', 'bal24', 'sim');
  let n = 0; rowsOf(a[1]).forEach(r => { if (r.kind === 'opt') { fs.mkdirSync(optDir, { recursive: true }); fs.writeFileSync(path.join(optDir, r.file), JSON.stringify({ optima: [{ deck: r.deck, score: r.score, ci: r.ci }], settings: { budget: r.budget } })); n++; }
    else if (r.kind === 'sim') { fs.writeFileSync(path.join(simDir, r.id + '.json'), JSON.stringify(r.sim, null, 1) + '\n'); n++; } });
  console.log(`unpacked ${n} rows`);
} else if (a[0] === 'sum') {
  const rows = rowsOf(a[1]), opts = rows.filter(r => r.kind === 'opt'), sims = rows.filter(r => r.kind === 'sim');
  if (opts.length) console.log(`${opts.length} optimiser runs, mean score ${(opts.reduce((t, r) => t + (r.score || 0), 0) / opts.length).toFixed(3)}`);
  sims.sort((x, y) => (x.sim.map.num - y.sim.map.num) || (x.id < y.id ? -1 : 1)).forEach(r => console.log(`${r.id} (Map ${r.sim.map.num}): ${r.sim.players.length} decks, road ${r.sim.players.map(p => p.win).join(' ')}`));
} else { console.log('usage: run --shard i --of n --out f --only opt|measure | unpack rows.jsonl | sum rows.jsonl'); process.exit(2); }
