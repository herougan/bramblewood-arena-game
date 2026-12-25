#!/usr/bin/env node
// 2026-12-05 (package PRICE3b): a context measure read again on the fights where the skill's partner is in play, and on the others.
// The context's 1,000 fights are a pure function of the seed (tools/bench/lib.js fightOf), so each fight's decks are known: the opponent's
// deck (B) for a skill that acts on the foe (Wound: a healer; Crack: a Shield unit), the measured deck's rest (R) for a resource (Masonry,
// Delivery {Stone}: a Stone spender; Delivery {Uranium}: a Uranium card). tools/skill_canon_2026_10_31.js reads the cached games on that
// subset (o.subset: the anchors and the test on the same fights), so nothing is played again. Prints and writes
// docs/balance/price3b/conditional-<ctx>.json.
//   node tools/price3b/conditional_2026_12_05.js <shield|heal|stone|uranium> [--fights 1000]
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..', '..');
const L = require(path.join(ROOT, 'tools', 'bench', 'lib.js')), C = require(path.join(ROOT, 'tools', 'skill_canon_2026_10_31.js'));
const P = require('./pools_2026_12_05.js');
const CARRIERS = ['hollow-oath-keeper', 'riverwing-envoy', 'rivergate-recruit', 'antler-skirmisher']; // tools/price3b/run_2026_12_05.sh
const SIDE = { heal: 'B', shield: 'B', stone: 'R', uranium: 'R' };
async function main() {
  const a = process.argv.slice(2), name = a[0], M = a.includes('--fights') ? +a[a.indexOf('--fights') + 1] : 1000;
  const c = P.CTX.find(x => x.name === name); if (!c) throw new Error('context: ' + P.CTX.map(x => x.name).join(' | '));
  const dir = path.join(ROOT, 'docs', 'balance', 'price3b'), pool = JSON.parse(fs.readFileSync(path.join(dir, `pool-${name}.json`), 'utf8'));
  const items = JSON.parse(fs.readFileSync(path.join(dir, `items-${name}.json`), 'utf8'));
  // the options tools/pipeline/measure.js passes (the same context key, so the cached games are found)
  const base = Object.assign(L.defaults(), { cmd: 'measure', games: M, cacheDir: path.join(ROOT, 'tests', 'out', 'skill2-cache'), workers: 2, quiet: true, bramble: 15, map: String(c.map), carriers: CARRIERS, pool });
  const gm = L.O.loadGame(ROOT), X = L.contextOf(gm, L.csOf(base)), uses = id => !!gm.D[id] && P.USES[c.use](gm.D[id]);
  const withP = [], without = [];
  for (let i = 0; i < M; i++) { const f = L.fightOf(gm, X, i), deck = SIDE[name] === 'B' ? f.B : f.R; (Object.keys(deck).some(uses) ? withP : without).push(i); }
  const out = { _about: 'PRICE3b (2026-12-05): tools/price3b/conditional_2026_12_05.js ' + a.join(' '), context: name, map: c.map, side: SIDE[name], partner: c.use, fights: M, withPartner: withP.length, without: without.length, items: {} };
  console.log(`${name} (map ${c.map}): ${withP.length} of ${M} fights have a ${c.use} card in ${SIDE[name] === 'B' ? "the opponent's deck" : "the measured deck's rest"}`);
  const ci = w => `${w.m} [${w.lo}, ${w.hi}]`;
  for (const it of items) {
    const all = await C.run(Object.assign({}, base, { test: it.test })), w = await C.run(Object.assign({}, base, { test: it.test, subset: withP })), wo = without.length >= 50 ? await C.run(Object.assign({}, base, { test: it.test, subset: without })) : null;
    out.items[it.key] = { test: it.test, price: all.test.price, all: all.test.worthRuler, withPartner: w.test.worthRuler, without: wo ? wo.test.worthRuler : null };
    console.log(`  ${it.key.padEnd(20)} all ${ci(all.test.worthRuler)}; with ${ci(w.test.worthRuler)}; without ${wo ? ci(wo.test.worthRuler) : '-'}; price ${all.test.price}`);
  }
  fs.writeFileSync(path.join(dir, `conditional-${name}.json`), JSON.stringify(out, null, 1) + '\n');
}
main().catch(e => { console.error(e && e.stack || e); process.exit(1); });
