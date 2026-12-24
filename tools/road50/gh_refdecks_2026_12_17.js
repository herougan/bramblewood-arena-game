#!/usr/bin/env node
// 2026-12-17 (package BALROAD11 step 0, BALROAD11-2): the Map reference decks for Maps 22-37 on today's map order, built on GitHub through
// .github/workflows/gauntlet.yml's run / sum CLI (the 2-core box stays free for the other agents' browser tests).
//   node tools/road50/gh_refdecks_2026_12_17.js run --shard i --of n --out part.jsonl [--maps 22-37]
//        each shard builds its maps (map index % n == i) with `skirmish_pass.js decks --from=m --to=m --pool=walk --out=<tmp>` (the tool
//        ref_decks.sh runs) and writes one row a map: {map, built}. A map's search starts from the nearest deck the game has below it
//        (not the one built a shard away); the previous deck is only one candidate of the search.
//        --pool road: Maps 0-21's pool (Base + earlier maps' rewards, no packs) instead of walk (a comparison, BALROAD11 02:30;
//        gauntlet.yml passes it as its `only` input: -f only=road)
//   node tools/road50/gh_refdecks_2026_12_17.js sum rows.jsonl   one line a map
// 2026-12-17 (BALROAD13): gauntlet.yml's variants input may name the maps ("38-40"); the workflow passes no --maps.
// Bake: put the rows into a record {road: {m: built}} and run node tools/road50/bake_ref_decks.js <record>.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..'), a = process.argv.slice(2), opt = (k, d)=>{ const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : d; };
if(a[0] === 'run'){
  const [lo, hi] = opt('maps', /^\d+-\d+$/.test(opt('variants', '')) ? opt('variants') : '22-37').split('-').map(Number), sh = +opt('shard', 0), of = +opt('of', 1), out = opt('out', 'part.jsonl');
  const maps = []; for(let m = lo; m <= hi; m++) if((m - lo) % of === sh) maps.push(m);
  for(const m of maps){ const tmp = path.join(os.tmpdir(), `refdeck-${m}.json`), t = Date.now();
    // 2026-12-24 (GUESTDECK2): only=hummingbirds (gauntlet.yml's only input) walks the Hummingbirds (skirmish_pass --side); only=legacy the pre-PG walk
    // only is a comma list: road | hummingbirds | legacy | seed:<record.json> (a second pass: skirmish_pass decks --seed-rec)
    const tok = (opt('only', '') || '').split(',').filter(Boolean), seed = tok.find(t=> /^seed:/.test(t));
    const side = (tok.includes('hummingbirds') ? ['--side=hummingbirds'] : []).concat(tok.includes('legacy') ? ['--walk=legacy'] : [], seed ? ['--seed-rec=' + seed.slice(5)] : []);
    cp.execFileSync('node', ['tools/skirmish_pass.js', 'decks', `--from=${m}`, `--to=${m}`, '--pool=' + opt('pool', tok.includes('road') ? 'road' : 'walk'), `--out=${tmp}`].concat(side), {cwd: ROOT, stdio: 'inherit'});
    const rec = JSON.parse(fs.readFileSync(tmp, 'utf8'));
    if(rec.road && rec.road[m]) fs.appendFileSync(out, JSON.stringify({map: m, built: rec.road[m], pool: rec.pool, s: Math.round((Date.now() - t) / 1000)}) + '\n'); }
} else if(a[0] === 'sum'){
  fs.readFileSync(a[1], 'utf8').split('\n').filter(Boolean).map(JSON.parse).sort((x, y)=> x.map - y.map).forEach(r=>
    console.log(`Map ${r.map}: ${r.built.score}% on its fights at Lv ${r.built.level}, pool ${r.built.pool}, ${r.s}s: ` + r.built.cards.map(c=> `${c.n}x ${c.name}`).join(', ')));
} else { console.log('usage: run --shard i --of n --out f [--maps 22-37] | sum rows.jsonl'); process.exit(2); }
