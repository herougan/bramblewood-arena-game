#!/usr/bin/env node
// 2026-12-30 (package BALROAD17 part 2): a map's road fights solved together. One-fight moves (trials.js gen, tune.js) got stuck where a map's strong
// cards sat at their reuse line in fights that were too hard while the next fight had none (Map 36: 36-5 at 9%, 36-3 at 100%). Here every fight plays
// varied decks of its own pool (reuse left out), a card's worth in that fight is fitted from them, and one search picks all the map's decks at once
// under the same rules as trials.js (legalSet: pool, size, kept cards, caps, reuse line, families, spread, Rare share, repeated animals).
//   gen   --base rows.jsonl[,b] --maps 21-40 --n 48 --out v.json [--picks p.json] [--seed 1] [--fights a,b]    varied decks per fight (id code~r<i>; ~0 = its deck now)
//   (play: gauntlet.yml with tool tools/road4160c/trials.js, 100 games, seed 7300)
//   solve --base rows.jsonl[,b] --rows t.jsonl[,..] --maps 21-40 --out v.json [--top 3] [--picks p.json]       the --top best sets of decks per map as trials (id code~s<i>)
//   take  --base A[,A2] --rows s.jsonl[,..] --maps 21-40 --out picks.json [--picks p.json]                       measured trials -> the set of decks closest to target, legal together
// picks.json is trials.js' format, so `trials.js final` / `fixes` read it (accept on seed 9100).
'use strict';
require('../lib/gzfs.js');
const fs = require('fs'), path = require('path'), ROOT = path.resolve(__dirname, '..', '..'), argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const T = require('../road4160c/trials.js'), R = T.rules(), G = R.G, D = R.D;
const rowsOf = fs_ => [].concat(...fs_.split(',').map(f => fs.readFileSync(path.resolve(ROOT, f), 'utf8').split('\n').filter(l => l[0] === '{').map(l => JSON.parse(l))));
const size = d => Object.values(d).reduce((t, k) => t + k, 0), keyOf = d => Object.keys(d).sort().map(id => id + ':' + d[id]).join(','), at = r => Math.max(r.mapNo, r.unlock || 0);
const [mLo, mHi] = arg('maps', '21-40').split('-').map(Number), only = (arg('fights', '') || '').split(',').filter(Boolean), picks = arg('picks') ? JSON.parse(fs.readFileSync(path.resolve(arg('picks')), 'utf8')) : {};
let rs = (+arg('seed', 1) * 7919 + 13) >>> 0; const rand = () => { rs = (rs + 0x6D2B79F5) >>> 0; let t = rs; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, pickOf = a => a[Math.floor(rand() * a.length)];
// the fights of the range, their win rate now (the mean of the base files' seeds)
const base = {}; rowsOf(arg('base')).forEach(r => { if (r.target == null || !r.curve || r.endless || r.map === 'mjd' || at(r) < mLo || at(r) > mHi) return; const k = r.map + ':' + r.key, o = base[k] = base[k] || Object.assign({}, r, { w: [] }); o.w.push(r.win); });
Object.values(base).forEach(o => { o.win = o.w.reduce((a, b) => a + b, 0) / o.w.length; });
const maps = {}; Object.entries(base).forEach(([k, b]) => { (maps[b.map] = maps[b.map] || []).push(k); });
const nodeOf = b => { const m = G.CONQUEST_MAPS.find(x => x.id === b.map); return { m, n: m.nodes.find(x => x.key === b.key) }; };
const reuse = s => /of the map's fights|the map's decks show/.test(s); // the rules that read the map's other fights
const common = b => ({ map: b.map, key: b.key, code: b.code, target: b.target, lo: b.lo, hi: b.hi, start: b.win });

function gen() {
  const N = +arg('n', 48), out = [];
  for (const [k, b] of Object.entries(base)) { if (only.length && !only.includes(b.code)) continue; const { m, n } = nodeOf(b), F = R.fightOf(m, n), decks = T.mapDecks(G, b.map, picks), s = decks[b.key], p = picks[k] || {}, S = size(s);
    const was = new Set(R.S.breaks(b.map, b.key, s, decks)), ok = d => !R.S.breaks(b.map, b.key, d, Object.assign({}, decks, { [b.key]: d })).some(x => !was.has(x) && !reuse(x));
    const seen = new Set([keyOf(s)]), add = (d, id) => out.push(Object.assign({ id: b.code + '~' + id, why: id === '0' ? 'start' : 'varied', deck: d, shieldOverride: p.shieldOverride, hqHp: p.hqHp }, common(b))); add(s, '0');
    let got = 0, tries = 0; while (got < N && tries++ < 6000) { let d; const far = got % 3 !== 0;
      if (!far) { d = Object.assign({}, s); for (let j = 0, z = 1 + Math.floor(rand() * 2); j < z; j++) { const mv = T.moves(F, d); if (!mv.length) break; d = pickOf(mv).d; } }
      else { d = {}; F.keep.forEach((c, id) => { d[id] = c; }); const want = F.dMin + Math.floor(rand() * (F.dMax - F.dMin + 1)); let g = 0;
        while (Object.keys(d).length < want && g++ < 60) { const id = pickOf(F.pool); if (!d[id]) d[id] = 1; } g = 0; while (size(d) < S && g++ < 200) { const id = pickOf(Object.keys(d)); if (d[id] < F.cap(id)) d[id]++; } }
      if (size(d) !== S || seen.has(keyOf(d)) || !ok(d)) continue; seen.add(keyOf(d)); got++; add(d, arg('tag', 'r') + got); }
    console.log(`${b.code.padEnd(7)} win ${b.win.toFixed(1)} t ${b.target.toFixed(1)}: ${got} decks (${tries} tries)`); }
  fs.writeFileSync(path.resolve(arg('out')), JSON.stringify({ about: 'BALROAD17 varied decks (tools/balroad17/mapsolve.js gen)', variants: out }) + '\n'); console.log(out.length, 'variants ->', arg('out'));
}

// ---------------------------------------------------------------- a card's worth per copy, in logits, fight by fight (weighted ridge toward the map's shared value)
const lg = (w, n) => { const p = (w / 100 * n + 0.5) / (n + 1); return Math.log(p / (1 - p)); }, pct = x => 100 / (1 + Math.exp(-x));
function ridge(obs, ids, prior, lam) { // obs {d, y, w}; y = b0 + sum d[id] * v; v pulled to prior by lam
  const n = ids.length + 1, A = Array.from({ length: n }, () => new Float64Array(n + 1)); const x = o => [1].concat(ids.map(id => o.d[id] || 0));
  obs.forEach(o => { const v = x(o), y = o.y - ids.reduce((t, id) => t + (o.d[id] || 0) * (prior[id] || 0), 0); for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) A[i][j] += o.w * v[i] * v[j]; A[i][n] += o.w * v[i] * y; } });
  for (let i = 0; i < n; i++) A[i][i] += i ? lam : 1e-6;
  for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]]; for (let r = 0; r < n; r++) { if (r === i || !A[i][i]) continue; const f = A[r][i] / A[i][i]; if (f) for (let c = i; c <= n; c++) A[r][c] -= f * A[i][c]; } }
  const z = A.map((r, i) => r[n] / r[i]); return { b0: z[0], v: Object.fromEntries(ids.map((id, i) => [id, z[i + 1] + (prior[id] || 0)])) };
}
function fit(mapId, rows) {
  const by = {}; rows.filter(r => r.map === mapId).forEach(r => { const p = Math.min(0.97, Math.max(0.03, r.win / 100)); (by[r.map + ':' + r.key + '|' + (r.shieldOverride == null ? '' : r.shieldOverride)] = by[r.map + ':' + r.key + '|' + (r.shieldOverride == null ? '' : r.shieldOverride)] || []).push({ d: r.deck, y: lg(r.win, r.games), w: r.games * p * (1 - p) / 25, win: r.win, n: r.games }); });
  // the map's shared value: every fight's decks less that fight's mean
  const all = [], ids = new Set(); Object.values(by).forEach(o => { const W = o.reduce((t, x) => t + x.w, 0), my = o.reduce((t, x) => t + x.w * x.y, 0) / W, mean = {}; o.forEach(x => Object.entries(x.d).forEach(([id, c]) => { mean[id] = (mean[id] || 0) + c * x.w / W; ids.add(id); }));
    o.forEach(x => { const d = {}; Object.keys(mean).forEach(id => { d[id] = (x.d[id] || 0) - mean[id]; }); all.push({ d, y: x.y - my, w: x.w }); }); });
  const shared = ridge(all, [...ids], {}, 4).v, M = {};
  Object.entries(by).forEach(([k, o]) => { const cards = [...new Set([].concat(...o.map(x => Object.keys(x.d))))], f = ridge(o, cards, shared, 12); const pred = d => f.b0 + Object.entries(d).reduce((t, [id, c]) => t + c * (f.v[id] != null ? f.v[id] : shared[id] || 0), 0);
    const err = Math.sqrt(o.reduce((t, x) => t + (pct(pred(x.d)) - x.win) ** 2, 0) / o.length), near = d => { // the model's miss on the nearest decks played, so a search near a measured deck starts from what was measured
      let a = 0, w = 0; o.forEach(x => { const q = Object.keys(Object.assign({}, x.d, d)).reduce((t, id) => t + Math.abs((x.d[id] || 0) - (d[id] || 0)), 0) / 2, z = Math.exp(-q / 1.5) * x.n / 100; a += z * (x.y - pred(x.d)); w += z; }); return a / (w + 0.5); };
    M[k] = { pred: d => pred(d) + near(d), err, v: f.v, n: o.length }; });
  return M;
}

function badness(mapId, decks, orig, wasOf) { let bad = 0; const m = G.CONQUEST_MAPS.find(x => x.id === mapId);
  for (const n of R.L.fightsOf(m)) { bad += R.S.breaks(mapId, n.key, decks[n.key], decks).filter(x => !wasOf[n.key].has(x)).length;
    if (keyOf(decks[n.key]) !== keyOf(orig[n.key])) { if ((n.kind || 'skirmish') === 'skirmish' && R.share(decks[n.key]) < 0.25 && R.share(decks[n.key]) < R.share(orig[n.key]) - 1e-9) bad++; bad += Math.max(0, R.repeats(decks[n.key]) - R.repeats(orig[n.key])); } }
  return bad + (R.spreadOk(mapId, orig, decks) ? 0 : 1); }
const loss = (w, b) => { const g = w - b.target, a = Math.abs(g); return (g / 8) ** 2 + (a > 7 ? 1.5 : 0) + (a > 18 ? 4 : 0); };

function solve() {
  const rows = rowsOf(arg('rows')), top = +arg('top', 3), out = [], STEPS = +arg('steps', 5000);
  for (const mapId of Object.keys(maps)) { const M = fit(mapId, rows), orig = T.mapDecks(G, mapId, {}), start = T.mapDecks(G, mapId, picks), m = G.CONQUEST_MAPS.find(x => x.id === mapId), wasOf = {};
    R.L.fightsOf(m).forEach(n => { wasOf[n.key] = new Set(R.S.breaks(mapId, n.key, orig[n.key], orig)); });
    const fk = maps[mapId].filter(k => (!only.length || only.includes(base[k].code)) && Object.keys(M).some(x => x.startsWith(k + '|'))), mod = k => { const s = (picks[k] || {}).shieldOverride; return M[k + '|' + (s == null ? '' : s)] || M[k + '|']; }; if (!fk.length) continue;
    const moved = (k, d) => { const o = orig[base[k].key]; return Object.keys(Object.assign({}, o, d)).reduce((t, id) => t + Math.max(0, (d[id] || 0) - (o[id] || 0)), 0); };
    const F = Object.fromEntries(fk.map(k => { const z = nodeOf(base[k]); return [k, R.fightOf(z.m, z.n)]; })), val = {}, one = (k, d) => { const q = k + '|' + keyOf(d); return val[q] != null ? val[q] : (val[q] = loss(pct(mod(k).pred(d)), base[k]) + 0.03 * moved(k, d)); };
    const found = []; for (let run = 0; run < 4; run++) { let cur = JSON.parse(JSON.stringify(start)), cb = badness(mapId, cur, orig, wasOf), cl = fk.reduce((t, k) => t + one(k, cur[base[k].key]), 0), best = null;
      for (let i = 0; i < STEPS; i++) { const temp = 1.2 * (1 - i / STEPS) + 0.02, k = pickOf(fk), key = base[k].key, mv = T.moves(F[k], cur[key]); if (!mv.length) continue; const nx = Object.assign({}, cur, { [key]: pickOf(mv).d });
        const l = cl - one(k, cur[key]) + one(k, nx[key]), rough = l - cl; if (rough > temp * 8) continue; const nb = badness(mapId, nx, orig, wasOf), dd = rough + 1.5 * (nb - cb) * (1 + 3 * i / STEPS); if (dd <= 0 || rand() < Math.exp(-dd / temp)) { cur = nx; cl = l; cb = nb; if (!cb && (!best || cl < best.l - 1e-9)) best = { l: cl, decks: cur }; } }
      if (best) found.push(best); }
    found.sort((a, b) => a.l - b.l); const st = fk.reduce((t, k) => t + one(k, start[base[k].key]), 0), uniq = []; found.forEach(f => { const q = fk.map(k => keyOf(f.decks[base[k].key])).join('|'); if (!uniq.some(u => u.q === q)) uniq.push({ q, f }); });
    console.log(`Map ${at(base[fk[0]])} ${mapId}: loss ${st.toFixed(1)} -> ${uniq.map(u => u.f.l.toFixed(1)).join(', ') || 'none legal'}   (fit error ${fk.map(k => mod(k).err.toFixed(1)).join(' ')})`);
    uniq.slice(0, top).forEach(({ f }, i) => fk.forEach(k => { const b = base[k], d = f.decks[b.key], s = start[b.key], p = picks[k] || {}; const diff = Object.keys(Object.assign({}, s, d)).map(id => [id, (d[id] || 0) - (s[id] || 0)]).filter(x => x[1]);
      if (!i) console.log(`   ${b.code.padEnd(6)} t ${b.target.toFixed(0)} now ${b.win.toFixed(0)} -> ${pct(mod(k).pred(d)).toFixed(0)}  ${diff.map(([id, c]) => id + ' ' + (c > 0 ? '+' : '') + c).join(', ')}`);
      if (diff.length || !i) out.push(Object.assign({ id: `${b.code}~${arg('tag', 's')}${i + 1}`, set: i + 1, why: diff.map(([id, c]) => id + ' ' + (c > 0 ? '+' : '') + c).join(', ') || 'start', deck: d, shieldOverride: p.shieldOverride, hqHp: p.hqHp }, common(b))); })); }
  fs.writeFileSync(path.resolve(arg('out')), JSON.stringify({ about: 'BALROAD17 joint decks (tools/balroad17/mapsolve.js solve)', variants: out }) + '\n'); console.log(out.length, 'variants ->', arg('out'));
}

// measured trials (any id) of one map: the legal combination with the least loss, one measured deck a fight (its deck now counts as measured by the base)
function take() {
  const rows = rowsOf(arg('rows')).filter(r => r.games >= +arg('min', 300)), out = JSON.parse(JSON.stringify(picks));
  for (const mapId of Object.keys(maps)) { const orig = T.mapDecks(G, mapId, {}), m = G.CONQUEST_MAPS.find(x => x.id === mapId), wasOf = {}, start = T.mapDecks(G, mapId, picks); R.L.fightsOf(m).forEach(n => { wasOf[n.key] = new Set(R.S.breaks(mapId, n.key, orig[n.key], orig)); });
    const opt = {}, fk = maps[mapId]; fk.forEach(k => { const b = base[k], by = {}, p = picks[k] || {}; by[keyOf(start[b.key]) + '|' + p.shieldOverride] = { d: start[b.key], sh: p.shieldOverride, hp: p.hqHp, w: b.win, g: 400, now: true };
      rows.filter(r => r.map === b.map && r.key === b.key).forEach(r => { const q = keyOf(r.deck) + '|' + r.shieldOverride, o = by[q]; if (o && o.now) { o.w = (o.w * o.g + r.win * r.games) / (o.g + r.games); o.g += r.games; } else if (o) { o.w = (o.w * o.g + r.win * r.games) / (o.g + r.games); o.g += r.games; } else by[q] = { d: r.deck, sh: r.shieldOverride, hp: r.hqHp, w: r.win, g: r.games, why: r.why }; });
      opt[k] = Object.values(by).map(o => Object.assign(o, { l: loss(o.w, b) + (o.now ? 0 : 0.15) })).sort((x, y) => x.l - y.l).slice(0, 14); });
    let best = null; const go = sel => { const decks = Object.assign({}, start); fk.forEach(k => { decks[base[k].key] = opt[k][sel[k]].d; }); const l = fk.reduce((t, k) => t + opt[k][sel[k]].l, 0); return { l, bad: badness(mapId, decks, orig, wasOf) }; };
    for (let run = 0; run < 6; run++) { let sel = Object.fromEntries(fk.map(k => [k, Math.max(0, opt[k].findIndex(o => run % 2 ? o.now : true))])), c = go(sel); for (let i = 0; i < 2500; i++) { const t = 1.0 * (1 - i / 2500) + 0.01, k = pickOf(fk), nx = Object.assign({}, sel, { [k]: Math.floor(rand() * opt[k].length) }), z = go(nx), dd = z.l - c.l + 2.5 * (z.bad - c.bad); if (dd <= 0 || rand() < Math.exp(-dd / t)) { sel = nx; c = z; } if (!c.bad && (!best || c.l < best.l)) best = { l: c.l, sel: Object.assign({}, sel) }; } }
    if (!best) { console.log(mapId, 'no legal set'); continue; }
    fk.forEach(k => { const b = base[k], o = opt[k][best.sel[k]]; if (o.now) return; const pv = picks[k] || {}; out[k] = { code: b.code, map: b.map, key: b.key, deck: o.d, shieldOverride: o.sh, hqHp: o.hp, why: (pv.why ? pv.why + '; ' : '') + o.why, a0: pv.a0 != null ? pv.a0 : b.win, a: Math.round(o.w * 10) / 10, target: b.target, lo: b.lo, hi: b.hi, deck0: pv.deck0 || orig[b.key] }; });
    console.log(`Map ${at(base[fk[0]])} ${mapId}: ` + fk.map(k => { const b = base[k], o = opt[k][best.sel[k]], g = o.w - b.target; return `${b.code} ${b.win.toFixed(0)}->${o.w.toFixed(0)}/${b.target.toFixed(0)}${o.now ? '=' : ''}${Math.abs(g) > 8 ? '!' : ''}`; }).join('  ')); }
  fs.writeFileSync(path.resolve(arg('out')), JSON.stringify(out, null, 1) + '\n'); console.log(Object.keys(out).length, 'picks ->', arg('out'));
}
({ gen, solve, take }[argv[0]] || (() => { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 13).map(l => l.replace(/^\/\/ ?/, '')).join('\n')); process.exit(1); }))();
