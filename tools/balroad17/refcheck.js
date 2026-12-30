#!/usr/bin/env node
// 2026-12-30 (package BALROAD17 part 2): the road's yardstick itself, played on GitHub (gauntlet.yml's run / sum CLI). Two questions:
//   gen --cross 3-22 --drop 25-40 --out v.json
//   cross: is a map's reference deck stuck in a weak corner? Every baked road deck, cut to what the player holds at map m (crossref.js' rule), plays m's fights.
//   drop:  does one card carry the reference? Each card of map m's deck is replaced by the middle card (by stat score) the player holds there.
//   run --variants v.json --games 100 --seed 7300 --shard i --of n --workers k --out f      sum rows.jsonl
'use strict';
require('../lib/gzfs.js'); const fs = require('fs'), path = require('path'), cp = require('child_process'), ROOT = path.resolve(__dirname, '..', '..'), argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const lib = () => require('../lib_bramble.js'), size = d => Object.values(d).reduce((a, b) => a + b, 0), key = d => JSON.stringify(Object.entries(d).sort());
function gen() {
  const { G, CARD_DEFS_BASELINE: D } = lib(), R5 = require('../opt/ref5_prog.js'), road = G.WINRATE_REF_DECKS.road, V = [], span = k => { const s = arg(k, ''); if (!s) return []; const [a, b] = s.split('-').map(Number); return Array.from({ length: b - a + 1 }, (x, i) => a + i); };
  const pool = m => { const c = {}; for (let k = 1; k <= 10; k++) { const st = R5.walk('bal24-' + k, m, () => null, { pg: true, side: 'otters' }); Object.keys(st.owned).forEach(id => (c[id] = c[id] || []).push(st.unlimited.has(id) ? 99 : st.owned[id])); }
    const o = {}; Object.keys(c).filter(id => D[id] && c[id].length > 5).forEach(id => { o[id] = Math.min(c[id].concat(Array(10 - c[id].length).fill(0)).sort((a, b) => a - b)[4], G.maxCopiesForRarity(D[id].rarity), 5); }); return o; };
  span('cross').forEach(m => { const cap = pool(m), own = road[m], seen = new Set([key(own)]); V.push({ id: `x${m}~now`, m, deck: own });
    Object.keys(road).forEach(x => { const d = {}; Object.entries(road[x]).forEach(([id, n]) => { const k = Math.min(n, cap[id] || 0); if (k) d[id] = k; }); if (size(d) < 12) return; for (const [id, n] of Object.entries(own)) { const k = Math.min(n - (d[id] || 0), size(own) - size(d)); if (k > 0) d[id] = (d[id] || 0) + k; }
      if (size(d) !== size(own) || seen.has(key(d))) return; seen.add(key(d)); V.push({ id: `x${m}~${x}`, m, deck: d }); }); });
  span('drop').forEach(m => { const cap = pool(m), own = road[m], sc = id => G.skirmishCardScore(D[id]), free = Object.keys(cap).filter(id => !own[id] && !['spell', 'equipment', 'field'].includes(D[id].cardType) && D[id].cost <= 1 && cap[id] >= 5).sort((a, b) => sc(a) - sc(b)), mid = free[Math.floor(free.length / 2)];
    V.push({ id: `d${m}~now`, m, deck: own }); Object.keys(own).forEach(id => { const d = Object.assign({}, own); delete d[id]; d[mid] = own[id]; V.push({ id: `d${m}~${id}`, m, n: own[id], mid, deck: d }); }); });
  fs.writeFileSync(path.resolve(arg('out')), JSON.stringify({ about: 'BALROAD17 the yardstick (tools/balroad17/refcheck.js)', variants: V }) + '\n'); console.log(V.length, 'decks');
}
function run() {
  const V = JSON.parse(fs.readFileSync(path.resolve(ROOT, arg('variants')), 'utf8')).variants, only = (arg('only', '') || '').split(',').filter(Boolean), games = +arg('games', 100), seed = Number(arg('seed', 7300)) || 7300, shard = +arg('shard', 0), of = +arg('of', 1), W = +arg('workers', 1), out = path.resolve(arg('out', 'part.jsonl')); fs.appendFileSync(out, '');
  if (W > 1) { let left = W; for (let w = 0; w < W; w++) { const o = out + '.w' + w; cp.spawn(process.execPath, [__filename, 'run', '--variants', arg('variants'), '--games', games, '--seed', seed, '--shard', shard * W + w, '--of', of * W, '--out', o].concat(only.length ? ['--only', only.join(',')] : []).map(String), { stdio: 'inherit' }).on('exit', () => { if (fs.existsSync(o)) { fs.appendFileSync(out, fs.readFileSync(o)); fs.unlinkSync(o); } left--; }); } return; }
  const { G } = lib(); V.filter(v => !only.length || only.includes(v.id)).filter((v, i) => i % of === shard).forEach(v => { const f = {}; G.CONQUEST_MAPS.filter(M => !M.sub && !M.endless && G.mapNumberOf(M.id) === v.m).forEach(M => M.nodes.forEach(n => { const t = n.deck && G.roadCurveTarget(M.id, n); if (t) f[n.key] = [Math.round(G.simulateReferenceFight(M.id, n, games, { seed0: seed, deck: v.deck, level: G.referencePlayerLevel(v.m) }).wins / games * 1000) / 10, Math.round(t.t * 1000) / 10]; }));
    const w = Object.values(f).map(x => x[0]); fs.appendFileSync(out, JSON.stringify({ id: v.id, m: v.m, n: v.n, mid: v.mid, mean: Math.round(w.reduce((a, b) => a + b, 0) / w.length * 10) / 10, fights: f, deck: v.deck }) + '\n'); });
}
function sum(f) { const by = {}; fs.readFileSync(f, 'utf8').split('\n').filter(l => l[0] === '{').map(l => JSON.parse(l)).forEach(r => (by[r.id.split('~')[0]] = by[r.id.split('~')[0]] || []).push(r));
  Object.entries(by).sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true })).forEach(([k, rs]) => { const now = rs.find(r => /~now$/.test(r.id)); if (!now) return; const o = rs.filter(r => r !== now).sort((a, b) => k[0] === 'x' ? b.mean - a.mean : a.mean - b.mean).slice(0, 6);
    console.log(`${k} now ${now.mean} | ` + o.map(r => `${r.id.split('~')[1]}${r.n > 1 ? ' x' + r.n : ''} ${(r.mean - now.mean > 0 ? '+' : '') + (r.mean - now.mean).toFixed(1)}`).join(', ') + (o[0] && o[0].mid ? `  (in their place: ${o[0].mid})` : '')); }); }
({ gen, run, sum: () => sum(argv[1]) }[argv[0]])();
