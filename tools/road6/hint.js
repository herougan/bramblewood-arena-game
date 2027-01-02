#!/usr/bin/env node
// 2027-01-02 (package ROAD6, decision ROAD5-4 a): the cheap-card hint's rule, and what it gains for decks built for fun (docs/balance/eval2/fave-decks.json).
//   node tools/road6/hint.js 21:2,31:3,36:8 --games 200 --seed 550501 --out rows.jsonl [--workers 2] [--dry]     map:player; each deck plays its own map's fights
//   node tools/road6/hint.js sum rows.jsonl [...]                                                               points over the deck as built, per deck
'use strict';
require('../lib/gzfs.js');
const fs = require('fs'), path = require('path'), cp = require('child_process'), argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
// free cards by their measured gain to fun decks, three copies each (docs/balance/road4/fun2-9100.jsonl, 1,152 games a card, all +11 to +17 points)
const HINT_CARDS = ['owl-fletcher', 'royal-flush-sea-slug', 'cave-pseudoscorpion', 'newt-doctor', 'cone-cutter-squirrel', 'snail-mail', 'field-mouse', 'pike-lancer', 'bee-drone', 'night-watchman', 'field-crow'];
const size = d => Object.values(d).reduce((t, k) => t + k, 0), lumber = (D, d) => Object.entries(d).reduce((t, [id, k]) => t + k * (D[id].cost || 0), 0) / size(d);
// the rule: null, or { card, out: {id: copies}, deck }. own(id) = copies held, cap(id) = the rarity's copy limit, score = skirmishCardScore
function hint(D, deck, leader, own, cap, score, o) {
  o = Object.assign({ over: 0.5, list: HINT_CARDS, out: 'dear' }, o); if (!(lumber(D, deck) > o.over)) return null;
  const card = o.list.find(id => D[id] && id !== leader && Math.min(own(id), cap(id)) - (deck[id] || 0) >= 3); if (!card) return null;
  const d = Object.assign({}, deck), out = {}, by = o.out === 'dear' ? (a, b) => (D[b].cost || 0) - (D[a].cost || 0) || score(a) - score(b) || (a < b ? -1 : 1) : (a, b) => score(a) - score(b) || (a < b ? -1 : 1);
  for (let i = 0; i < 3; i++) { const ids = Object.keys(d).filter(id => id !== card), spare = ids.filter(id => d[id] > 1), x = (o.out === 'dear' && spare.length ? spare : ids).sort(by)[0]; out[x] = (out[x] || 0) + 1; if (!--d[x]) delete d[x]; } // one copy of each card stays while it can
  d[card] = (d[card] || 0) + 3; return { card, out, deck: d };
}
function load() { const O = require('../opt/deckopt.js'), R5 = require('../opt/ref5_prog.js'), FD = require('../eval2/fave_decks.js'), gm = O.loadGame(path.resolve(__dirname, '..', '..')), G = gm.G, D = gm.D, set = FD.load(), cap = id => G.maxCopiesForRarity(D[id].rarity), score = id => G.skirmishCardScore(D[id]);
  return argv[0].split(',').map(s => { const [m, p] = s.split(':').map(Number), d = set.maps[m].decks.find(x => x.k === p); let held = {}; const st = R5.walk('bal24-' + p, m, () => null, { pg: true, arrive: (i, x) => { if (i === m) held = Object.assign({}, x.owned); } }), own = id => st.unlimited.has(id) ? 99 : held[id] || 0;
    const H = o => hint(D, d.counts, d.leader, own, cap, score, o), free = Object.keys(D).filter(id => O.deckable(gm, id) && !(D[id].cost > 0) && !D[id].stoneCost && own(id) >= 3).sort((a, b) => score(b) - score(a));
    return { id: s, map: m, theme: d.theme, leader: d.leader, lumber: lumber(D, d.counts), v: { built: { deck: d.counts }, hint: H(), 'weakest out': H({ out: 'weak' }), 'bee drone': H({ list: ['bee-drone'] }), 'best score': H({ list: free }) } }; }); }
function run() { const out = path.resolve(arg('out')), W = +arg('workers', 1), of = +arg('of', 1), sh = +arg('shard', 0), games = +arg('games', 200), seed = +arg('seed', 550501);
  if (W > 1) { for (let w = 0; w < W; w++) cp.spawn(process.execPath, [__filename, argv[0], '--games', games, '--seed', seed, '--shard', w, '--of', W, '--out', out], { stdio: 'inherit' }); return; }
  const S = load(), G = require('../lib_bramble.js').G; let i = 0; if (argv.includes('--dry')) { S.forEach(s => { console.log(s.id, s.theme, s.lumber.toFixed(2)); Object.entries(s.v).forEach(([k, h]) => console.log('  ' + k, h ? JSON.stringify(h.card ? { in: h.card, out: h.out } : h.deck) : 'none')); }); return; }
  S.forEach(s => { const m = G.CONQUEST_MAPS.find(x => !x.sub && G.mapNumberOf(x.id) === s.map); m.nodes.filter(n => n.deck && /^(skirmish|elite|miniboss|boss)?$/.test(n.kind || '')).forEach(n => Object.entries(s.v).forEach(([k, h]) => { if (!h || i++ % of !== sh) return;
    const ctx = G.referenceFightSetup(m.id, n, { deck: h.deck, leader: s.leader, seed0: seed }); let w = 0; for (let g = 0; g < games; g++) if (G.playReferenceGame(ctx, g).win) w++;
    fs.appendFileSync(out, JSON.stringify({ deck: s.id, v: k, card: h.card, out: h.out, fight: n.key, kind: n.kind || 'skirmish', w, n: games, seed }) + '\n'); })); }); }
function sum(files) { const by = {}; files.forEach(f => fs.readFileSync(path.resolve(f), 'utf8').split('\n').filter(Boolean).forEach(l => { const r = JSON.parse(l), o = (by[r.deck] = by[r.deck] || {})[r.v] = (by[r.deck] || {})[r.v] || { w: 0, n: 0, r, per: {} }; o.w += r.w; o.n += r.n; o.per[r.fight + r.seed] = r.w / r.n; }));
  Object.entries(by).forEach(([d, vs]) => { const b = vs.built; console.log(d, 'as built', (b.w / b.n * 100).toFixed(1) + '%', b.n, 'games'); Object.entries(vs).forEach(([k, o]) => { if (k === 'built') return; const x = Object.keys(o.per).map(f => (o.per[f] - b.per[f]) * 100), a = x.reduce((t, v) => t + v, 0) / x.length, se = Math.sqrt(x.reduce((t, v) => t + (v - a) ** 2, 0) / (x.length - 1) / x.length); console.log(`   ${k.padEnd(12)} ${(o.w / o.n * 100).toFixed(1)}%  ${a >= 0 ? '+' : ''}${a.toFixed(1)} +/-${(1.96 * se).toFixed(1)}  +3 ${o.r.card}, out ${Object.entries(o.r.out).map(([i, c]) => c + ' ' + i).join(', ')}`); }); }); }
if (require.main === module) { if (argv[0] === 'sum') sum(argv.slice(1)); else run(); }
module.exports = { hint, HINT_CARDS };
