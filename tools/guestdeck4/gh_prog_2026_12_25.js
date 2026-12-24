#!/usr/bin/env node
// 2026-12-25 (package GUESTDECK4): the progression reference (set prog, REF5: 5 seeded players, Maps 0-20) rebuilt on the PG walk, on GitHub
// through .github/workflows/gauntlet.yml's run / sum CLI. A player's Forge spend follows the decks it chose on earlier maps (ref5_prog walk),
// so one shard walks one seed through Maps 0-20 in order, as ref5_prog.js run (pools, opt, collect) does map by map.
//   node tools/guestdeck4/gh_prog_2026_12_25.js run --shard i --of n --out part.jsonl [--workers k] [--maps 0-20]
//        shard i < 5 plays seed i + 1: each map's collection (walk, pg), deckopt --mode prog (ref5_prog run's settings, budget 3000),
//        the chosen deck's levels and leader; one row a map: {seed, map, entry, deck, run}
//   node tools/guestdeck4/gh_prog_2026_12_25.js unpack rows.jsonl   -> docs/balance/ref/ref5-prog-pools.json and ref5-prog.json
//   node tools/guestdeck4/gh_prog_2026_12_25.js sum rows.jsonl
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..'), a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : d; };
require(path.join(ROOT, 'tools', 'lib', 'gzfs.js'));
const R5 = require(path.join(ROOT, 'tools', 'opt', 'ref5_prog.js')), TAG = 'gd4prog';
const rowsOf = f => fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l));
if (a[0] === 'run') {
  const sh = +opt('shard', 0), out = opt('out', 'part.jsonl'), s = sh + 1; if (!R5.SEEDS.includes(s)) process.exit(0);
  const [lo, hi] = opt('maps', '0-20').split('-').map(Number), gm = R5.game(), mains = R5.mainMaps(gm.G), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gd4-prog-')), chosen = {};
  for (let n = lo; n <= hi; n++) {
    const t = Date.now(), st = R5.walk(s, n, m => chosen[m] || null, { pg: true }), sum = R5.stateSummary(gm, st, n);
    const entry = Object.assign(sum, { prev: chosen[n - 1] || null, size: sum.pool.length, bought: st.arrival.bought, packBank: { gold: Math.round(st.packBank.gold), gems: Math.round(st.packBank.gems) } });
    // 20 copies or fewer (Map 0: the starting deck + the tutorial's 6) is its own deck: nothing to optimise (deckopt ran out of memory there)
    const whole = {}; entry.pool.forEach(id => { whole[id] = Math.min(entry.copies[id] == null ? 99 : entry.copies[id], gm.G.maxCopiesForRarity((gm.D[id] || {}).rarity)); });
    const pf = path.join(tmp, 'pools.json'); fs.writeFileSync(pf, JSON.stringify({ maps: { [n]: { mapId: mains[n].id, name: mains[n].name, seeds: { [s]: entry } } } }));
    const small = Object.values(whole).reduce((t, k) => t + k, 0) <= 20;
    if (!small) cp.execFileSync('node', [path.join(ROOT, 'tools/opt/deckopt.js'), '--map', String(n), '--mode', 'prog', '--prog-seed', String(s), '--pool-file', pf, '--level', 'ref', '--budget', opt('budget', '3000'), '--final-games', '4',
      '--ladder', 'none', '--distinct-max', '1', '--seed-ref', '--pop', '8', '--children', '16', '--g0', '1', '--gmax', '8', '--restarts', '1', '--workers', String(opt('workers', 1)), '--tag', TAG + '-s' + s, '--seed', 'ref5-s' + s,
      '--quiet', '--no-summary', '--out', tmp, '--ckpt-dir', path.join(tmp, 'ckpt')], { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'], env: Object.assign({}, process.env, { NODE_OPTIONS: ((process.env.NODE_OPTIONS || '') + ' --require ' + path.join(ROOT, 'tools', 'lib', 'gzfs.js')).trim() }) });
    const f = small ? null : fs.readdirSync(tmp).find(x => x.startsWith(`deckopt-map${String(n).padStart(2, '0')}-`) && x.endsWith(`-${TAG}-s${s}.json`)), d = small ? null : JSON.parse(fs.readFileSync(path.join(tmp, f), 'utf8')), best = small ? { deck: whole, score: null, ci: null } : (d.optima || [])[0] || d[d.optimum].best, counts = best.deck;
    const bad = Object.keys(counts).filter(id => !entry.pool.includes(id) || (entry.copies[id] != null && counts[id] > entry.copies[id])); if (bad.length) throw new Error(`Map ${n} seed ${s}: the optimum breaks the collection: ${bad.join(', ')}`);
    chosen[n] = counts;
    const st2 = R5.walk(s, n, m => m === n ? counts : chosen[m] || null, { finish: true, pg: true });
    const parts = Object.keys(counts).sort().map(id => [id, counts[id], st2.level[id] != null ? st2.level[id] : gm.G.cardBaseLevel(gm.D[id])]);
    fs.appendFileSync(out, JSON.stringify({ seed: s, map: n, entry, deck: { seed: s, counts, parts, leader: R5.chooseLeader(gm, entry.pool, n, counts), bramble: R5.chooseBramble(gm, n) },
      run: { seed: s, file: f ? 'docs/balance/opt/' + f : 'the whole collection (20 copies)', score: best.score, ci: best.ci, pool: entry.size, forgeTier: st2.tier, forgeBank: { gold: Math.round(st2.forgeBank.gold), dust: Math.round(st2.forgeBank.dust) } }, s: Math.round((Date.now() - t) / 1000) }) + '\n');
    console.log(`Map ${n} seed ${s}: pool ${entry.size}, score ${best.score} (${Math.round((Date.now() - t) / 1000)} s)`); console.log('ROW ' + fs.readFileSync(out, 'utf8').trim().split('\n').pop()); // the row in the job log too (a timed-out job uploads nothing)
  }
} else if (a[0] === 'unpack') {
  const rows = rowsOf(a[1]), gm = R5.game(), mains = R5.mainMaps(gm.G), PF = path.join(ROOT, 'docs/balance/ref/ref5-prog-pools.json'), SF = path.join(ROOT, 'docs/balance/ref/ref5-prog.json');
  const pools = JSON.parse(fs.readFileSync(PF, 'utf8')), set = JSON.parse(fs.readFileSync(SF, 'utf8')), maps = [...new Set(rows.map(r => r.map))].sort((x, y) => x - y);
  maps.forEach(n => { const rs = rows.filter(r => r.map === n).sort((x, y) => x.seed - y.seed); if (rs.length !== R5.SEEDS.length) throw new Error(`Map ${n}: ${rs.length} seeds`);
    pools.maps[n] = { mapId: mains[n].id, name: mains[n].name, seeds: Object.fromEntries(rs.map(r => [r.seed, r.entry])) };
    set.decks[n] = rs.map(r => r.deck); set.runs[n] = { tag: TAG, runs: rs.map(r => r.run) }; });
  pools.about = (pools.about || '').replace(/ \(GUESTDECK4[^)]*\)$/, '') + ' (GUESTDECK4 2026-12-25: the PG walk, tools/guestdeck4/gh_prog_2026_12_25.js)';
  set.note = (set.note || '').replace(/ GUESTDECK4 .*$/, '') + ' GUESTDECK4 (2026-12-25): rebuilt on the PG walk (the cards a player really holds, GUESTDECK1-1) on GitHub, tools/guestdeck4/gh_prog_2026_12_25.js.';
  fs.writeFileSync(PF, JSON.stringify(pools) + '\n');
  fs.writeFileSync(SF, JSON.stringify(set, null, 0).replace(/,"(\d+)":\[/g, ',\n"$1":[') + '\n');
  console.log(`unpacked Maps ${maps.join(',')} into ref5-prog-pools.json and ref5-prog.json`);
} else if (a[0] === 'sum') {
  rowsOf(a[1]).sort((x, y) => x.map - y.map || x.seed - y.seed).forEach(r => console.log(`Map ${r.map} seed ${r.seed}: pool ${r.entry.size}, score ${r.run.score}, ${r.s}s, leader ${r.deck.leader}`));
} else { console.log('usage: run --shard i --of n --out f | unpack rows.jsonl | sum rows.jsonl'); process.exit(2); }
