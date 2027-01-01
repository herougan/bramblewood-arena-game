#!/usr/bin/env node
// 2027-01-02 (package ROAD4, item 4): which cards would lift the decks built for fun (docs/balance/eval2/fave-decks.json, 8 a map) on Maps 31-40? A variant puts
// its cards into every fun deck, in place of the deck's lowest-scored copies (as fave_decks.js `prep` does), and plays the same fights on the same seeds as the deck as built.
//   gen --copies 3 --out v.json                     every card a player can hold by Map 31, alone (id = card id; `none` = the decks as built)
//   gen --copies 3 --out v.json --cards a,b,c+d     these cards or sets only
//   run --variants v.json --games G --seed S ...    gauntlet.yml's CLI: G games per (deck, fight), --every N: every Nth fight (variants file's `every`)
//   sum rows.jsonl [...] [--top 25]                 points over `none`, per card and per pack
'use strict';
require('../lib/gzfs.js');
const fs = require('fs'), path = require('path'), cp = require('child_process'), ROOT = path.resolve(__dirname, '..', '..');
const argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const FD = require('../eval2/fave_decks.js'), LO = 31, HI = 40;
const fights = G => { const out = []; G.CONQUEST_MAPS.forEach(m => { const no = G.mapNumberOf(m.id); if (m.sub || m.reserved || no == null || no < LO || no > HI) return; (m.nodes || []).forEach(n => { if (n.deck && /^(skirmish|elite|miniboss|boss)?$/.test(n.kind || '')) out.push([m.id, n]); }); }); return out; };
function gen() { const O = require('../opt/deckopt.js'), gm = O.loadGame(ROOT), G = gm.G, D = gm.D, at = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/card-obtain-maps.json'), 'utf8')).maps, c = +arg('copies', 3);
  const ids = arg('cards') ? arg('cards').split(',') : Object.keys(D).filter(id => O.deckable(gm, id) && at[id] != null && at[id] <= LO && !D[id].unattainable);
  const V = [{ id: 'none', add: {} }].concat(ids.map(x => ({ id: x, add: Object.fromEntries(x.split('+').map(id => { if (!D[id]) throw new Error(id); return [id, Math.min(c, G.maxCopiesForRarity(D[id].rarity))]; })) })));
  fs.writeFileSync(path.resolve(arg('out')), JSON.stringify({ about: 'ROAD4 fun decks + cards (tools/road4/funlift.js)', every: +arg('every', 1), variants: V }) + '\n'); console.log(V.length, 'variants,', Math.ceil(fights(G).length / +arg('every', 1)), 'fights x 8 decks'); }
function run() { const J = JSON.parse(fs.readFileSync(path.resolve(ROOT, arg('variants')), 'utf8')), only = (arg('only', '') || '').split(',').filter(Boolean), games = +arg('games', 2), seed = +arg('seed', 7300) || 7300, shard = +arg('shard', 0), of = +arg('of', 1), W = +arg('workers', 1), out = path.resolve(arg('out', 'part.jsonl'));
  if (W > 1) { let left = W; for (let w = 0; w < W; w++) { const o = out + '.w' + w; cp.spawn(process.execPath, [__filename, 'run', '--variants', arg('variants'), '--games', games, '--seed', seed, '--shard', shard * W + w, '--of', of * W, '--out', o].concat(only.length ? ['--only', only.join(',')] : []), { stdio: 'inherit' }).on('exit', () => { if (fs.existsSync(o)) { fs.appendFileSync(out, fs.readFileSync(o)); fs.unlinkSync(o); } left--; }); } return; }
  fs.appendFileSync(out, ''); const G = require('../lib_bramble.js').G, D = require('../lib_bramble.js').CARD_DEFS_BASELINE, set = FD.load(), F = fights(G).filter((x, i) => i % (J.every || 1) === 0), score = id => G.skirmishCardScore(D[id]), tot = d => Object.values(d).reduce((t, k) => t + k, 0);
  const put = (counts, add, leader) => { const d = Object.assign({}, counts); let want = 0; for (const [id, k] of Object.entries(add)) { if (id === leader) continue; const z = Math.max(0, k - (d[id] || 0)); if (z) { d[id] = (d[id] || 0) + z; want += z; } }
    while (want-- > 0) { const low = Object.keys(d).filter(y => !add[y]).sort((a, b) => score(a) - score(b) || (a < b ? -1 : 1))[0]; if (!low) break; if (!--d[low]) delete d[low]; } if (tot(d) !== tot(counts)) throw new Error('size'); return d; };
  J.variants.filter(v => !only.length || only.includes(v.id)).filter((v, i) => i % of === shard).forEach(v => { const t = Date.now(), per = {}, deck = {}; let w = 0, n = 0;
    F.forEach(([mapId, node]) => { const no = G.referenceDeckFor(mapId, node).mapNo, M = FD.mapFor(set, no); let fw = 0;
      M.decks.forEach(d => { const c0 = put(d.counts, v.add, d.leader), sight = G.refPreparedSight(mapId, node, no, c0), ctx = G.referenceFightSetup(mapId, node, { deck: sight ? sight.deck : c0, leader: d.leader, seed0: seed }); let x = 0;
        for (let g = 0; g < games; g++) if (G.playReferenceGame(ctx, g).win) x++; fw += x; (deck[d.k] = deck[d.k] || [0, 0]); deck[d.k][0] += x; deck[d.k][1] += games; });
      per[mapId + ':' + node.key] = fw; w += fw; n += games * M.decks.length; });
    fs.appendFileSync(out, JSON.stringify({ id: v.id, add: v.add, w, n, win: Math.round(w / n * 1000) / 10, seed, games, per, deck, ms: Date.now() - t }) + '\n'); }); }
function sum(files) { const by = {}; files.forEach(f => fs.readFileSync(path.resolve(f), 'utf8').split('\n').filter(l => l[0] === '{').forEach(l => { const r = JSON.parse(l), o = by[r.id] = by[r.id] || { id: r.id, w: 0, n: 0, per: [] }; o.w += r.w; o.n += r.n; Object.values(r.per).forEach((x, i) => o.per.push(x / r.games / 8)); }));
  const b = by.none, D = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/cards.json'), 'utf8')).map(c => [c.id, c])), src = id => { const s = (D[id] || {}).source; return s ? s.kind + (s.tier ? ' ' + s.tier : '') : '?'; };
  const L = Object.values(by).filter(x => x !== b).map(x => { const d = x.per.map((v, i) => v - b.per[i]), m = d.reduce((a, c) => a + c, 0) / d.length, se = Math.sqrt(d.reduce((a, c) => a + (c - m) * (c - m), 0) / (d.length - 1) / d.length); return Object.assign(x, { lift: m * 100, se: se * 100 }); }).sort((p, q) => q.lift - p.lift), top = +arg('top', 25);
  console.log(`as built ${(b.w / b.n * 100).toFixed(1)}% (${b.n} games)`); const line = x => console.log(`${x.lift >= 0 ? '+' : ''}${x.lift.toFixed(1)} +/-${(1.96 * x.se).toFixed(1)}  ${x.id}  [${x.id.split('+').map(src).join(', ')}] ${x.id.split('+').map(i => `${D[i].rarity} L${D[i].cost || 0} W${D[i].wait} ${D[i].attack}/${D[i].health}`).join(', ')}`);
  L.slice(0, top).forEach(line); if (L.length > top + 5) { console.log('...'); L.slice(-5).forEach(line); }
  const P = {}; L.forEach(x => { if (!x.id.includes('+')) (P[src(x.id)] = P[src(x.id)] || []).push(x.lift); }); console.log('by source: ' + Object.entries(P).sort((a, c) => c[1].reduce((t, v) => t + v, 0) / c[1].length - a[1].reduce((t, v) => t + v, 0) / a[1].length).map(([k, v]) => `${k} ${(v.reduce((t, x) => t + x, 0) / v.length).toFixed(1)} (${v.length})`).join(', ')); }
if (argv[0] === 'gen') gen(); else if (argv[0] === 'run') run(); else if (argv[0] === 'sum') sum(argv.slice(1).filter((x, i, a) => !x.startsWith('--') && a[i - 1] !== '--top')); else { console.log('gen | run | sum: see the header'); process.exit(1); }
