#!/usr/bin/env node
// 2027-01-02 (package PROMAPS1): every main map 21 to 37 has its PRO, BPRO and weak decks, each inside the protocol's lists and sizes (docs/evaluation-protocol.md section 1), baked into the
// game; the marks of the tuned decks and the two road swaps (39-1, 40-8) as measured. No games.
'use strict';
process.env.BR_PRO_MAXMAP = '60'; // the PRO tools stop at Map 20 without it
require('../tools/lib/gzfs.js');
const path = require('path'), fs = require('fs'), ROOT = path.join(__dirname, '..'), R = p => require(path.join(ROOT, p));
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.log('  ✗', m); } };
const O = R('tools/opt/deckopt.js'), P = R('tools/opt/pro_skirmishes.js'), D1 = R('tools/opt/deck1_2026_10_30.js'), B2 = R('tools/opt/bpro2_2026_10_31.js'), W = R('tools/opt/wpro_2026_11_02.js');
const gm = O.loadGame(ROOT), G = gm.G, file = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/pro-skirmishes.json'), 'utf8')), size = d => Object.values(d).reduce((a, b) => a + b, 0);
const maps = G.CONQUEST_MAPS.filter(m => !m.sub && !m.reserved && !m.endless && G.mapNumberOf(m.id) >= 21 && G.mapNumberOf(m.id) <= 37);
ok(maps.length === 17, `${maps.length} main maps 21 to 37 (17)`);
const bakedFile = fs.readdirSync(path.join(ROOT, 'assets/js')).filter(f => /^pro-fights\..*\.js$/.test(f)), baked = bakedFile.map(f => fs.readFileSync(path.join(ROOT, 'assets/js', f), 'utf8')).join('\n');
const sizes = { pro: [2, 4], bpro: [2, 4], wpro: [1, 2] }, label = { pro: 'PRO', bpro: 'BPRO', wpro: 'WPRO' };
maps.forEach(m => { const no = G.mapNumberOf(m.id), ent = file.maps[m.id]; if (!ent) return ok(false, `Map ${no} ${m.name}: no PRO entry`);
  ok(ent.map === no && ent.field && ent.field.summary, `Map ${no}: its number and its average field`);
  const pools = D1.deck1Pools(gm, m), weakPool = new Set(W.poolOf(gm, m));
  Object.keys(sizes).forEach(kind => { const L = ent[kind] || [], [lo, hi] = sizes[kind]; ok(L.length >= lo && L.length <= hi, `Map ${no}: ${L.length} ${label[kind]} decks (${lo}-${hi})`);
    ok(new Set(L.map(e => O.deckKey(e.deck))).size === L.length, `Map ${no}: no ${label[kind]} deck twice`); if (kind !== 'wpro') ok(new Set(L.map(e => e.focus)).size === L.length, `Map ${no}: one idea a ${label[kind]} deck`);
    L.forEach((e, i) => { ok(e.id === `${no}-${label[kind]}-${i + 1}`, `${e.id}: numbered in order`); ok(size(e.deck) === 20, `${e.id}: 20 cards (${size(e.deck)})`);
      const own = kind === 'pro' ? D1.deck1Problems(gm, m, e.deck, pools) : kind === 'bpro' ? B2.bproProblems(gm, m, e.deck, pools) : Object.keys(e.deck).filter(id => !weakPool.has(id)).map(id => id + ' off the list').concat(Object.keys(e.deck).length > 6 ? ['over 6 different'] : [], Object.entries(e.deck).filter(x => x[1] > 4).map(x => x[0] + ' over 4 copies'));
      P.deckProblems(gm, e.deck, e.leaders).concat(own).forEach(p => ok(false, `${e.id}: ${p}`)); n++;
      if (kind !== 'wpro') ok(JSON.stringify(e.leaders) === JSON.stringify(P.leadersFor(gm, m, e.deck)), `${e.id}: its showcase leads`);
      ok(baked.includes(Object.entries(e.deck).map(([k, v]) => `"${k}":${v}`).join(',')), `${e.id}: in the built game (rebuild)`); }); }); });
// the road: both fights hold the road's deck rules with the swapped card in
const DR = R('tools/lib/deck_rules.js');
[['m3', '19-1', { 'deep-cave-troll': 1, 'cinder-hornet': 4 }], ['m11', '20-8', { 'pumice-beetle': undefined, 'ember-revenant': 1 }]].forEach(([mid, key, want]) => { const node = G.CONQUEST_MAPS.find(m => m.id === mid).nodes.find(x => x.key === key);
  ok(!DR.hard(G, gm.D, mid, node, node.deck).length, `${key}: the road's deck rules`); ok(Object.entries(want).every(([id, k]) => node.deck[id] === k), `${key}: PROMAPS1's swap`); });
console.log(`promaps1: ${n - fail}/${n} checks passed`); process.exit(fail ? 1 : 0);
