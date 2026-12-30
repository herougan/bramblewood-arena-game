#!/usr/bin/env node
// 2026-12-30 (package SKILLS3): what a Muster line is worth in points of win rate: the same deck, opponent and seed, with and without the line. Two tables:
// one plain host card in a mixed, a heavy and a Bird deck (docs/balance/muster-decks-2026-12-30.txt), and the three proposed cards (muster-cards-2026-12-30.txt).
//   bash tools/pipeline/locked.sh node tools/muster/decks.js decks|cards [paired games 600]
'use strict';
const H = require('../../tests/lib/harness.js'), defs = H.loadCardDefs(), D = id=> defs[id], WHAT = process.argv[2] || 'decks', N = +process.argv[3] || 600;
const pool = H.fieldableIds(defs).filter(i=> !D(i).cardType && !/^test/.test(i) && !['stoneCost', 'metalCost', 'uraniumCost', 'graceCost', 'devilryCost'].some(k=> D(i)[k])), isA = t=> pool.filter(i=> (D(i).archetypes || []).concat(D(i).species || []).includes(t));
const heavy = pool.filter(i=> (D(i).cost || 0) >= 3 && (D(i).wait || 0) >= 2), light = pool.filter(i=> (D(i).cost || 0) <= 1 && (D(i).wait || 0) <= 1), quick = pool.filter(i=> (D(i).wait || 0) <= 1);
const draw = (r, p, n, d)=>{ while(n > 0){ const id = p[Math.floor(r() * p.length)]; if((d[id] || 0) >= 3) continue; d[id] = (d[id] || 0) + 1; n--; } return d; };
const withLine = (id, base, t)=> Object.assign({}, defs, {[id]: Object.assign({}, base, {effects: Object.assign({}, base.effects, t ? {triggers: ((base.effects || {}).triggers || []).concat([t])} : {})})});
// lines: {name: trigger or null (the plain card, first)}; deckOf(rnd) -> 20 cards with 3 of id
function table(id, base, lines, deckOf, seeds, label){
  const names = Object.keys(lines), ds = names.map(k=> withLine(id, base, lines[k])), w = names.map(()=> []);
  for(let i = 0; i < N; i++){ const r = H.seededRng(seeds[0] + i), A = deckOf(r), B = draw(r, pool, 20, {}), f = i % 2, me = f ? 2 : 1;
    ds.forEach((d, k)=>{ const m = H.runMatch(f ? B : A, f ? A : B, {seed: seeds[1] + i, defs: d, battleMode: 'gravity'}); w[k].push(m.winner === me ? 1 : m.winner ? 0 : .5); }); }
  const mean = a=> a.reduce((x, y)=> x + y, 0) / a.length;
  console.log(label.padEnd(36), names.map((k, j)=>{ if(!j) return `${k} ${(100 * mean(w[0])).toFixed(0)}%`; const d = w[j].map((x, i)=> x - w[0][i]), m = mean(d); return `${k} ${(100 * m).toFixed(1)} (error ${(100 * Math.sqrt(mean(d.map(x=> (x - m) ** 2)) / N)).toFixed(1)})`; }).join(' | ')); }
if(WHAT === 'decks'){ const M = (fit, who)=> Object.assign({on: 'onSpawn', do: 'muster'}, fit ? {fit} : {}, who ? {who} : {}), host = {id: 'x-host', name: 'Host', wait: 1, cost: 1, attack: 3, health: 9, dmgType: 'physical', effects: {}, archetypes: [], species: []}, h = ()=> ({'x-host': 3});
  const lines = {plain: null, any: M(), 'wait<=2': M({wait: '<=2'}), 'cost<=1': M({cost: '<=1'}), Bird: M({type: 'Bird'}), enemy: M(null, 'enemy')}, birds = isA('Bird');
  const kinds = {mixed: r=> draw(r, pool, 17, h()), heavy: r=> draw(r, light, 9, draw(r, heavy, 8, h())), birds: r=> draw(r, birds, 17, h())};
  for(const k in kinds) table('x-host', host, lines, kinds[k], [77000, 900], k); }
else { const T = [['lone-grey-wolf', {on: 'onKill', do: 'muster', fit: {type: 'Wolf'}}, {mixed: pool, wolves: isA('Wolf')}], ['marshal-of-rivergate', {on: 'onPlay', do: 'muster', fit: {wait: '<=1'}}, {mixed: pool, light: quick}], ['king-maker', {on: 'onPlay', do: 'muster', who: 'enemy', fit: {cost: '>=2'}}, {mixed: pool}]];
  for(const [id, t, decks] of T) for(const k in decks) table(id, D(id), {'as it is': null, 'with the line': t}, r=> draw(r, decks[k].filter(x=> x !== id), 17, {[id]: 3}), [91000, 1700], `${id} (${k})`); }
