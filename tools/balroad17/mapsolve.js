#!/usr/bin/env node
// 2026-12-30 (package BALROAD17 part 2): a map's road fights solved together. One-fight moves (trials.js gen, tune.js) got stuck where a map's strong
// cards sat at their reuse line in fights that were too hard while the next fight had none (Map 36: 36-5 at 9%, 36-3 at 100%). Here every fight plays
// varied decks of its own pool (reuse left out), a card's worth in that fight is fitted from them, and one search picks all the map's decks at once
// under the same rules as trials.js (legalSet: pool, size, kept cards, caps, reuse line, families, spread, Rare share, repeated animals).
//   gen   --base rows.jsonl[,b] --maps 21-40 --n 48 --out v.json [--picks p.json] [--seed 1] [--fights a,b]    varied decks per fight (id code~r<i>; ~0 = its deck now)
//   genKinds --base .. --maps .. --out k.json                                                                   a field kind more / less per fight 7+ off (id code~k<i>)
//   (play: gauntlet.yml with this tool, 100-400 games, seed 7300: run / sum)
//   solve --base rows.jsonl[,b] --rows t.jsonl[,..] --maps 21-40 --out v.json [--top 3] [--picks p.json]       the --top best sets of decks per map as trials (id code~s<i>)
//   take  --base A[,A2] --rows s.jsonl[,..] --maps 21-40 --out picks.json [--picks p.json]                       measured trials -> the set of decks closest to target, legal together
// picks.json is trials.js' format, so `trials.js final` / `fixes` read it (accept on seed 9100).
'use strict';
require('../lib/gzfs.js');
const fs = require('fs'), path = require('path'), ROOT = path.resolve(__dirname, '..', '..'), argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const PR = require('../guestdeck3/probe.js'); // first: its hook on map-fields.json lets a trial change a fight's field kinds
const T = require('../road4160c/trials.js'), R = T.rules(), G = R.G, D = R.D;
const rowsOf = fs_ => [].concat(...fs_.split(',').map(f => fs.readFileSync(path.resolve(ROOT, f), 'utf8').split('\n').filter(l => l[0] === '{').map(l => JSON.parse(l))));
const size = d => Object.values(d).reduce((t, k) => t + k, 0), _k = new WeakMap(), keyOf = d => { let k = _k.get(d); if (k == null) _k.set(d, k = Object.keys(d).sort().map(id => id + ':' + d[id]).join(',')); return k; }, at = r => Math.max(r.mapNo, r.unlock || 0);
const [mLo, mHi] = arg('maps', '21-40').split('-').map(Number), only = (arg('fights', '') || '').split(',').filter(Boolean), picks = arg('picks') ? JSON.parse(fs.readFileSync(path.resolve(arg('picks')), 'utf8')) : {};
let rs = (+arg('seed', 1) * 7919 + 13) >>> 0; const rand = () => { rs = (rs + 0x6D2B79F5) >>> 0; let t = rs; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, pickOf = a => a[Math.floor(rand() * a.length)];
// the fights of the range, their win rate now (the mean of the base files' seeds)
const base = {}; if (arg('base')) rowsOf(arg('base')).forEach(r => { if (r.target == null || !r.curve || r.endless || (r.map === 'mjd' && !only.includes(r.code)) || at(r) < mLo || at(r) > mHi) return; const k = r.map + ':' + r.key, o = base[k] = base[k] || Object.assign({}, r, { w: [] }); o.w.push(r.win); });
Object.values(base).forEach(o => { o.win = o.w.reduce((a, b) => a + b, 0) / o.w.length; });
const maps = {}; Object.entries(base).forEach(([k, b]) => { (maps[b.map] = maps[b.map] || []).push(k); });
const nodeOf = b => { const m = G.CONQUEST_MAPS.find(x => x.id === b.map); return { m, n: m.nodes.find(x => x.key === b.key) }; };
const H = (mapId, key, d) => R.hard(mapId, key, d).length; // 2026-12-31 (BALROAD18): the owner's three deck rules (tools/lib/deck_rules.js) count for every fight, changed or not
const reuse = s => /of the map's fights|the map's decks show/.test(s); // the rules that read the map's other fights
// ROADFIX8-1 a (owner 12-01): a too-easy fight's deck may grow toward 20 cards from its own list; --grow: gen plays only bigger decks of the too-easy fights
const GROW = argv.includes('--grow'), MAXN = 20, grown = x => { const z = /^(\d+) cards, not (\d+)$/.exec(x); return !!z && +z[1] > +z[2] && +z[1] <= MAXN; }, easy = b => b.win > b.target + 6;
// Maps 21+: fewer copies of a card that was already over its limit is no new break ("badger-sapper x3" after "x4"); Maps 0-20 stay strict (tests/skir1)
const fewer = (x, was) => { const z = /^(\S+) x(\d+)( over \d+)?$/.exec(x); return !!z && [...was].some(y => { const q = /^(\S+) x(\d+)( over \d+)?$/.exec(y); return q && q[1] === z[1] && +q[2] >= +z[2]; }); }, isNew = (x, was) => !was.has(x) && !grown(x) && !(mLo > 20 && fewer(x, was));
// --as 36-3:homeArmor+homeTithe,..: read (and play) these fights as if they already had these field kinds (a fight stuck at 100% teaches nothing)
const AS = Object.fromEntries((arg('as', '') || '').split(',').filter(Boolean).map(x => { const [c, l] = x.split(':'); return [c, l.split('+')]; })); Object.values(base).forEach(b => { if (AS[b.code]) { PR.MFO.maps[b.map].fights[b.key].rules.fieldKinds = AS[b.code]; b.as = AS[b.code]; } });
const kindsOf = b => { const f = PR.MFO.maps[b.map] && PR.MFO.maps[b.map].fights[b.key]; return (f && f.rules.fieldKinds) || []; }, kk = a => (a || []).slice().sort().join('+');
const common = b => ({ map: b.map, key: b.key, code: b.code, target: b.target, lo: b.lo, hi: b.hi, start: b.win });

function gen() {
  const N = +arg('n', 48), out = [];
  for (const [k, b] of Object.entries(base)) { if ((only.length && !only.includes(b.code)) || (GROW && (!easy(b) || size(nodeOf(b).n.deck) >= MAXN))) continue; const { m, n } = nodeOf(b), F = R.fightOf(m, n), decks = T.mapDecks(G, b.map, picks), s = decks[b.key], p = picks[k] || {}, S0 = size(s);
    const was = new Set(R.S.breaks(b.map, b.key, s, decks)), ok = d => !H(b.map, b.key, d) && !R.S.breaks(b.map, b.key, d, Object.assign({}, decks, { [b.key]: d })).some(x => isNew(x, was) && !reuse(x));
    const seen = new Set([keyOf(s)]), add = (d, id) => out.push(Object.assign({ id: b.code + '~' + id, why: id === '0' ? 'start' : 'varied', deck: d, shieldOverride: p.shieldOverride, hqHp: p.hqHp, kinds: b.as }, common(b))); if (!GROW) add(s, '0');
    let got = 0, tries = 0; while (got < N && tries++ < 20000) { let d; const S = GROW ? S0 + 1 + Math.floor(rand() * (MAXN - S0)) : S0, broken = !GROW && !ok(s), far = GROW || got % 3 !== 0 || (broken && tries % 4 !== 0); // 2026-12-31 (BALROAD18): a deck that breaks a rule now needs more than two moves
      if (!far) { d = Object.assign({}, s); for (let j = 0, z = (broken ? 2 : 1) + Math.floor(rand() * (broken ? 4 : 2)); j < z; j++) { const mv = T.moves(F, d); if (!mv.length) break; d = pickOf(mv).d; } }
      else { d = GROW && got % 2 ? Object.assign({}, s) : {}; F.keep.forEach((c, id) => { d[id] = Math.max(d[id] || 0, c); }); const want = F.dMin + Math.floor(rand() * (F.dMax - F.dMin + 1)); let g = 0;
        while (Object.keys(d).length < want && g++ < 60) { const id = pickOf(F.pool); if (!d[id]) d[id] = 1; } g = 0; while (size(d) < S && g++ < 200) { const id = pickOf(Object.keys(d)); if (d[id] < F.cap(id)) d[id]++; } }
      if (size(d) !== S || seen.has(keyOf(d)) || !ok(d)) continue; seen.add(keyOf(d)); got++; add(d, arg('tag', 'r') + got); }
    console.log(`${b.code.padEnd(7)} win ${b.win.toFixed(1)} t ${b.target.toFixed(1)}: ${got} decks (${tries} tries)`); }
  fs.writeFileSync(path.resolve(arg('out')), JSON.stringify({ about: 'BALROAD17 varied decks (tools/balroad17/mapsolve.js gen)', variants: out }) + '\n'); console.log(out.length, 'variants ->', arg('out'));
}

// field kinds (FIELDKINDS2-1: one-sided kinds are for the 21-40 fights above their band): each fight 7+ off plays its deck with a kind more (too easy) or
// one less (too hard); kinds its map already uses come first, then War Chest, Fortified, Cold Welcome; two a fight at most
const ONE_SIDED = ['homeArmor', 'homeTithe', 'awayChill', 'homeMend', 'awayWet', 'homeRaptors', 'homeNightRaid'];
function genKinds() { const out = []; for (const [k, b] of Object.entries(base)) { if (only.length ? !only.includes(b.code) : Math.abs(b.win - b.target) < 7) continue; const now = kindsOf(b), p = picks[k] || {}, d = T.mapDecks(G, b.map, picks)[b.key], m = PR.MFO.maps[b.map]; if (!m || !m.fights[b.key]) continue;
    const used = [...new Set([].concat(...Object.values(m.fights).map(f => f.rules.fieldKinds || [])))].filter(x => ONE_SIDED.includes(x)), cand = [...new Set(used.concat(['homeTithe', 'homeArmor', 'awayChill']))].filter(x => (x !== 'homeRaptors' || Object.keys(d).filter(id => (D[id].effects || {}).flying).length > 1) && !now.includes(x)), sets = [now];
    if (b.win > b.target) { cand.forEach(x => { if (now.length < 2) sets.push(now.concat(x)); else now.forEach(y => { if (!ONE_SIDED.includes(y)) sets.push(now.filter(z => z !== y).concat(x)); }); }); if (!now.length) cand.forEach((x, i) => cand.slice(i + 1).forEach(y => sets.push([x, y]))); } else now.forEach(y => sets.push(now.filter(z => z !== y)));
    if (sets.length > 1) sets.forEach((x, i) => out.push(Object.assign({ id: `${b.code}~k${i}`, why: 'kinds ' + (kk(x) || 'none'), deck: d, shieldOverride: p.shieldOverride, hqHp: p.hqHp, kinds: x }, common(b)))); }
  fs.writeFileSync(path.resolve(arg('out')), JSON.stringify({ about: 'BALROAD17 field kinds (tools/balroad17/mapsolve.js genKinds)', variants: out }) + '\n'); console.log(out.length, 'variants of', new Set(out.map(v => v.code)).size, 'fights ->', arg('out')); }
// the gauntlet's run / sum CLI for variants with field kinds (without them it is trials.js run)
function run() { const V = JSON.parse(fs.readFileSync(path.resolve(ROOT, arg('variants')), 'utf8')).variants, ids = (arg('only', '') || '').split(',').filter(Boolean), games = +arg('games', 400), seed = Number(arg('seed', 7300)) || 7300, shard = +arg('shard', 0), of = +arg('of', 1), W = +arg('workers', 1), out = path.resolve(arg('out', 'part.jsonl')); fs.appendFileSync(out, '');
  if (W > 1) { for (let w = 0; w < W; w++) { const o = out + '.w' + w; require('child_process').spawn(process.execPath, [__filename, 'run', '--variants', arg('variants'), '--games', games, '--seed', seed, '--shard', shard * W + w, '--of', of * W, '--out', o].concat(ids.length ? ['--only', ids.join(',')] : []).map(String), { stdio: 'inherit' }).on('exit', () => { if (fs.existsSync(o)) { fs.appendFileSync(out, fs.readFileSync(o)); fs.unlinkSync(o); } }); } return; }
  V.filter(v => !ids.length || ids.includes(v.id)).filter((v, i) => i % of === shard).forEach(v => { const m = G.CONQUEST_MAPS.find(x => x.id === v.map), n = m.nodes.find(x => x.key === v.key), nn = Object.assign(T.trialNode(n, v), v.enemyLevel != null ? { enemyLevel: v.enemyLevel } : {}), f = (v.kinds || v.rules) && PR.MFO.maps[v.map].fights[v.key], was = f && JSON.stringify(f.rules); if (f && v.kinds) f.rules.fieldKinds = v.kinds; if (f && v.rules) Object.entries(v.rules).forEach(([k, x]) => { if (x === null) delete f.rules[k]; else f.rules[k] = x; }); G.NODE_MAP_HINT.set(nn, m.id);
    const q = G.simulateReferenceFight(m.id, nn, games, { seed0: seed, deck: null, refSet: null }); if (f) f.rules = JSON.parse(was);
    fs.appendFileSync(out, JSON.stringify({ id: v.id, map: v.map, key: v.key, code: v.code, why: v.why, target: v.target, lo: v.lo, hi: v.hi, start: v.start, games, seed, win: Math.round(q.wins / games * 1000) / 10, loss: Math.round(q.losses / games * 1000) / 10, rounds: Math.round((q.avgRounds || 0) * 10) / 10, deck: v.deck, shieldOverride: v.shieldOverride, hqHp: v.hqHp, kinds: v.kinds, rules: v.rules, enemyLevel: v.enemyLevel }) + '\n'); }); }
const sum = () => { const by = {}; rowsOf(argv[1]).forEach(r => (by[r.code] = by[r.code] || []).push(r)); Object.entries(by).sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true })).forEach(([c, rs]) => console.log(c.padEnd(6), 't', rs[0].target.toFixed(0), rs.slice(0, 12).map(r => `${r.why.slice(0, 60)} ${r.win}`).join(' | '))); };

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
  const by = {}; rows.filter(r => r.map === mapId && !(r.kinds && base[r.map + ':' + r.key] && kk(r.kinds) !== kk(kindsOf(base[r.map + ':' + r.key])))).forEach(r => { const p = Math.min(0.97, Math.max(0.03, r.win / 100)); (by[r.map + ':' + r.key + '|' + (r.shieldOverride == null ? '' : r.shieldOverride)] = by[r.map + ':' + r.key + '|' + (r.shieldOverride == null ? '' : r.shieldOverride)] || []).push({ d: r.deck, y: lg(r.win, r.games), w: r.games * p * (1 - p) / 25, win: r.win, n: r.games }); });
  // the fight as it stands, from the base measures (800 games), so a fight on target is not moved by a trial's noise
  (maps[mapId] || []).forEach(k => { const b = base[k], p = picks[k] || {}, q = k + '|' + (p.shieldOverride == null ? '' : p.shieldOverride); if (!b.as && !picks[k] && by[q]) { const n = 400 * b.w.length, x = Math.min(0.97, Math.max(0.03, b.win / 100)); by[q].push({ d: nodeOf(b).n.deck, y: lg(b.win, n), w: n * x * (1 - x) / 25, win: b.win, n }); } });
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
  for (const n of R.L.fightsOf(m)) { bad += R.S.breaks(mapId, n.key, decks[n.key], decks).filter(x => isNew(x, wasOf[n.key])).length + H(mapId, n.key, decks[n.key]);
    if (keyOf(decks[n.key]) !== keyOf(orig[n.key])) { if ((n.kind || 'skirmish') === 'skirmish' && R.share(decks[n.key]) < 0.25 && R.share(decks[n.key]) < R.share(orig[n.key]) - 1e-9) bad++; bad += Math.max(0, R.repeats(decks[n.key]) - R.repeats(orig[n.key])); } }
  return bad + (R.spreadOk(mapId, orig, decks) ? 0 : 1); }
// the same count, quick (the search asks it a hundred thousand times): a deck's own rules once per deck, the reuse line counted here; every set the
// search would keep is read by badness() itself
function quickBad(mapId, orig, wasOf) { const m = G.CONQUEST_MAPS.find(x => x.id === mapId), fl = R.L.fightsOf(m), F = Object.fromEntries(fl.map(n => [n.key, R.fightOf(m, n)])), own = {}, sp = {};
  const cap = +((/at most (\d+)/.exec([].concat(...fl.map(n => R.S.breaks(mapId, n.key, Object.fromEntries(F[n.key].pool.map(id => [id, 1])), Object.fromEntries(fl.map(x => [x.key, Object.fromEntries(F[x.key].pool.map(id => [id, 1]))]))))).join(' ')) || [])[1] || 99);
  const useOf = decks => { const u = {}; fl.forEach(n => Object.keys(decks[n.key]).forEach(id => { if (!F[n.key].keep.has(id)) u[id] = (u[id] || 0) + 1; })); return u; }, u0 = useOf(orig);
  return decks => { let bad = 0; fl.forEach(n => { const d = decks[n.key], q = n.key + '|' + keyOf(d); if (own[q] == null) { let z = R.S.breaks(mapId, n.key, d, decks).filter(x => isNew(x, wasOf[n.key]) && !reuse(x)).length + H(mapId, n.key, d); if (keyOf(d) !== keyOf(orig[n.key])) { if ((n.kind || 'skirmish') === 'skirmish' && R.share(d) < 0.25 && R.share(d) < R.share(orig[n.key]) - 1e-9) z++; z += Math.max(0, R.repeats(d) - R.repeats(orig[n.key])); } own[q] = z; } bad += own[q]; });
    Object.entries(useOf(decks)).forEach(([id, c]) => { bad += Math.max(0, c - cap); }); const q = fl.map(n => keyOf(decks[n.key]).replace(/:\d+/g, '')).join('|'); if (sp[q] == null) sp[q] = R.spreadOk(mapId, orig, decks) ? 0 : 1; return bad + sp[q]; }; }
const loss = (w, b) => { const g = w - b.target, a = Math.abs(g); return (g / 8) ** 2 + (a > 7 ? 1.5 : 0) + (a > 18 ? 4 : 0); };

// one random legal-looking step (moves() lists them all, too slow for a search): j copies of a card that is not kept become another card of the pool
function step1(F, d, more) { const t = size(d); if (more && t < MAXN && rand() < 0.3) { const y = pickOf(F.pool), r = Math.min(MAXN - t, F.cap(y) - (d[y] || 0)); if (r > 0 && (d[y] || Object.keys(d).length < F.dMax)) return Object.assign({}, d, { [y]: (d[y] || 0) + 1 + Math.floor(rand() * r) }); }
  const held = id => !F.leadOut && F.L0.includes(id) ? Math.min(d[id], G.maxCopiesForRarity(D[id].rarity)) : F.keep.get(id) || 0 /* 2026-12-31 (BALROAD18): a leader over its copy limit may come down to it */, free = Object.keys(d).filter(id => d[id] > held(id)); /* the fight's leader keeps its copies */ for (let g = 0; g < 8 && free.length; g++) { const x = pickOf(free), y = pickOf(F.pool); if (x === y) continue; const room = F.cap(y) - (d[y] || 0), most = Math.min(d[x] - held(x), room); if (most < 1) continue;
    const o = Object.assign({}, d), j = rand() < 0.45 ? most : 1 + Math.floor(rand() * most); o[x] -= j; if (!o[x]) delete o[x]; o[y] = (o[y] || 0) + j; const c = Object.keys(o).length; if (c >= F.dMin && c <= F.dMax) return o; } return null; }
// a kind's worth in a fight, in logits, from its genKinds trials (the same deck and seeds, one kind more or less)
function kindWorth(rows) { const o = {}; Object.entries(base).forEach(([k, b]) => { const rs = rows.filter(r => r.kinds && r.map + ':' + r.key === k && /~k\d+$/.test(r.id)), z = rs.find(r => /~k0$/.test(r.id)); if (z) o[k] = rs.map(r => ({ kinds: r.kinds, e: lg(r.win, r.games) - lg(z.win, z.games), c: kk(r.kinds) === kk(z.kinds) ? 0 : r.kinds.length > z.kinds.length ? 0.9 * (r.kinds.length - z.kinds.length) : 0.5 })); }); return o; }
function solve() {
  const rows = rowsOf(arg('rows')), top = +arg('top', 3), PEN = +arg('pen', 3) /* 2026-12-31 (BALROAD18): the price of a broken rule; 8 where a map found no legal set */, out = [];
  for (const mapId of Object.keys(maps)) { const KW = kindWorth(rows), M = fit(mapId, rows), orig = T.mapDecks(G, mapId, {}), start = T.mapDecks(G, mapId, picks), m = G.CONQUEST_MAPS.find(x => x.id === mapId), wasOf = {};
    R.L.fightsOf(m).forEach(n => { wasOf[n.key] = new Set(R.S.breaks(mapId, n.key, orig[n.key], orig)); });
    const fk = maps[mapId].filter(k => (!only.length || only.includes(base[k].code)) && Object.keys(M).some(x => x.startsWith(k + '|'))), mod = k => { const s = (picks[k] || {}).shieldOverride; return M[k + '|' + (s == null ? '' : s)] || M[k + '|']; }; if (!fk.length) continue; const STEPS = +arg('steps', 4000) * fk.length;
    const moved = (k, d) => { const o = orig[base[k].key]; return Object.keys(Object.assign({}, o, d)).reduce((t, id) => t + Math.max(0, (d[id] || 0) - (o[id] || 0)), 0); };
    const F = Object.fromEntries(fk.map(k => { const z = nodeOf(base[k]); return [k, R.fightOf(z.m, z.n)]; })), val = {}, best1 = (k, d) => { const y = mod(k).pred(d); let z = null; (KW[k] || [{ kinds: null, e: 0, c: 0 }]).forEach(o => { const l = loss(pct(y + o.e), base[k]) + o.c; if (!z || l < z.l - 1e-9) z = { l, o, w: pct(y + o.e) }; }); return z; }, one = (k, d) => { const q = k + '|' + keyOf(d); return val[q] != null ? val[q] : (val[q] = best1(k, d).l + (moved(k, d) ? 0.07 * moved(k, d) + (Math.abs(base[k].win - base[k].target) < 6 ? 0.4 : 0.1) : 0)); /* few cards moved, a fight on target left alone */ };
    const big = Object.fromEntries(fk.map(k => [k, easy(base[k]) && rows.some(r => r.map === base[k].map && r.key === base[k].key && size(r.deck) > size(orig[base[k].key]))])), quick = quickBad(mapId, orig, wasOf), found = []; for (let run = 0; run < 6; run++) { let cur = JSON.parse(JSON.stringify(start)); // runs 3-6 start a far-off fight from one of its best measured decks and repair the map around it
      if (run > 1) fk.filter(k => Math.abs(base[k].win - base[k].target) > 15).forEach(k => { const b = base[k], z = rows.filter(r => r.map === b.map && r.key === b.key && kk(r.kinds || kindsOf(b)) === kk(kindsOf(b))).sort((x, y) => Math.abs(x.win - b.target) - Math.abs(y.win - b.target))[Math.floor(rand() * 5)]; if (z) cur[b.key] = Object.assign({}, z.deck); });
      let cb = quick(cur), cl = fk.reduce((t, k) => t + one(k, cur[base[k].key]), 0), best = badness(mapId, start, orig, wasOf) ? null : { l: fk.reduce((t, k) => t + one(k, start[base[k].key]), 0), decks: start };
      for (let i = 0; i < STEPS; i++) { const temp = 1.2 * (1 - i / STEPS) + 0.02, k = pickOf(fk), key = base[k].key, nd = step1(F[k], cur[key], big[k]); if (!nd) continue; const nx = Object.assign({}, cur, { [key]: nd });
        let l = cl - one(k, cur[key]) + one(k, nx[key]); if (rand() < 0.4) { // a trade: what this fight took leaves another fight, what it gave may go there (the reuse line blocks one-sided moves)
          const got = Object.keys(nd).filter(id => !cur[key][id]), gave = Object.keys(cur[key]).filter(id => !nd[id]), k2 = got.length && pickOf(fk), key2 = k2 && base[k2].key; if (k2 && k2 !== k && cur[key2][got[0]] && (F[k2].leadOut || !F[k2].L0.includes(got[0])) && !F[k2].keep.has(got[0])) { const d2 = Object.assign({}, cur[key2]), c = d2[got[0]]; delete d2[got[0]]; const y = gave.length && F[k2].pool.includes(gave[0]) ? gave[0] : pickOf(F[k2].pool); d2[y] = Math.min(F[k2].cap(y), (d2[y] || 0) + c); let g = 0; while (size(d2) < size(cur[key2]) && g++ < 40) { const z = pickOf(Object.keys(d2)); if (d2[z] < F[k2].cap(z)) d2[z]++; }
            if (size(d2) === size(cur[key2]) && Object.keys(d2).length >= F[k2].dMin) { nx[key2] = Object.assign({}, d2); l += one(k2, nx[key2]) - one(k2, cur[key2]); } } }
        // 2026-12-31 (BALROAD18): while a rule is broken, half the tries change one to three more decks at once (a card over the reuse line, or a skill's debut, needs two fights to move together)
        if (cb && rand() < 0.5) for (let z = 1 + Math.floor(rand() * 3); z > 0; z--) { const k3 = pickOf(fk), key3 = base[k3].key, d3 = step1(F[k3], nx[key3], big[k3]); if (!d3) continue; l += one(k3, d3) - one(k3, nx[key3]); nx[key3] = d3; }
        const rough = l - cl; if (rough > temp * 8 + (cb ? 6 : 0)) continue; const nb = quick(nx), dd = rough + PEN * (nb - cb) * (1 + 12 * i / STEPS); if (dd <= 0 || rand() < Math.exp(-dd / temp)) { cur = nx; cl = l; cb = nb; if (!cb && (!best || cl < best.l - 1e-9) && !badness(mapId, cur, orig, wasOf)) best = { l: cl, decks: cur }; } }
      if (argv.includes('--debug')) { const m = G.CONQUEST_MAPS.find(x => x.id === mapId), o = []; R.L.fightsOf(m).forEach(n => R.S.breaks(mapId, n.key, cur[n.key], cur).filter(x => isNew(x, wasOf[n.key])).concat(R.hard(mapId, n.key, cur[n.key])).forEach(x => o.push(n.key + ': ' + x))); console.log(`  run ${run}: loss ${cl.toFixed(1)} quick ${cb} full ${badness(mapId, cur, orig, wasOf)} spread ${R.spreadOk(mapId, orig, cur)} | ` + o.slice(0, 9).join(' ; ')); }
      if (best) found.push(best); }
    found.sort((a, b) => a.l - b.l); const st = fk.reduce((t, k) => t + one(k, start[base[k].key]), 0), uniq = []; found.forEach(f => { const q = fk.map(k => keyOf(f.decks[base[k].key])).join('|'); if (!uniq.some(u => u.q === q)) uniq.push({ q, f }); });
    console.log(`Map ${at(base[fk[0]])} ${mapId}: loss ${st.toFixed(1)} -> ${uniq.map(u => u.f.l.toFixed(1)).join(', ') || 'none legal'}   (fit error ${fk.map(k => mod(k).err.toFixed(1)).join(' ')})`);
    uniq.slice(0, top).forEach(({ f }, i) => fk.forEach(k => { const b = base[k], d = f.decks[b.key], s = start[b.key], p = picks[k] || {}; const z1 = best1(k, d), kd = z1.o.c ? z1.o.kinds : b.as || p.kinds, diff = Object.keys(Object.assign({}, s, d)).map(id => [id, (d[id] || 0) - (s[id] || 0)]).filter(x => x[1]); const kt = z1.o.c ? `; KINDS ${kk(kindsOf(b)) || 'none'} -> ${kk(z1.o.kinds) || 'none'}` : '';
      if (!i) console.log(`   ${b.code.padEnd(6)} t ${b.target.toFixed(0)} now ${b.win.toFixed(0)} -> ${z1.w.toFixed(0)}  ${diff.map(([id, c]) => id + ' ' + (c > 0 ? '+' : '') + c).join(', ')}${kt}`);
      if (diff.length || kt || b.as || !i) out.push(Object.assign({ id: `${b.code}~${arg('tag', 's')}${i + 1}`, set: i + 1, why: diff.map(([id, c]) => id + ' ' + (c > 0 ? '+' : '') + c).join(', ') + kt || 'start', deck: d, shieldOverride: p.shieldOverride, hqHp: p.hqHp, kinds: kd }, common(b))); })); }
  fs.writeFileSync(path.resolve(arg('out')), JSON.stringify({ about: 'BALROAD17 joint decks (tools/balroad17/mapsolve.js solve)', variants: out }) + '\n'); console.log(out.length, 'variants ->', arg('out'));
}

// measured trials (any id) of one map: the legal combination with the least loss, one measured deck a fight (its deck now counts as measured by the base)
function take() {
  const rows = rowsOf(arg('rows')).filter(r => r.games >= +arg('min', 300)), out = JSON.parse(JSON.stringify(picks));
  for (const mapId of Object.keys(maps)) { const orig = T.mapDecks(G, mapId, {}), m = G.CONQUEST_MAPS.find(x => x.id === mapId), wasOf = {}, start = T.mapDecks(G, mapId, picks); R.L.fightsOf(m).forEach(n => { wasOf[n.key] = new Set(R.S.breaks(mapId, n.key, orig[n.key], orig)); });
    const opt = {}, fk = maps[mapId]; fk.forEach(k => { const b = base[k], by = {}, p = picks[k] || {}; const K = x => kk(x || kindsOf(b)); by[keyOf(start[b.key]) + '|' + p.shieldOverride + '|' + K(p.kinds)] = { d: start[b.key], sh: p.shieldOverride, hp: p.hqHp, kinds: p.kinds, w: b.win, g: 400, now: true };
      rows.filter(r => r.map === b.map && r.key === b.key).forEach(r => { const q = keyOf(r.deck) + '|' + (r.shieldOverride == null ? undefined : r.shieldOverride) + '|' + K(r.kinds), o = by[q]; if (o && o.now) { o.w = (o.w * o.g + r.win * r.games) / (o.g + r.games); o.g += r.games; } else if (o) { o.w = (o.w * o.g + r.win * r.games) / (o.g + r.games); o.g += r.games; } else by[q] = { d: r.deck, sh: r.shieldOverride, hp: r.hqHp, kinds: r.kinds, w: r.win, g: r.games, why: r.why }; });
      opt[k] = Object.values(by).map(o => Object.assign(o, { l: loss(o.w, b) + (o.now ? 0 : 0.15) })).sort((x, y) => x.l - y.l).slice(0, 14); });
    let best = null; const go = sel => { const decks = Object.assign({}, start); fk.forEach(k => { decks[base[k].key] = opt[k][sel[k]].d; }); const l = fk.reduce((t, k) => t + opt[k][sel[k]].l, 0); return { l, bad: badness(mapId, decks, orig, wasOf) }; };
    for (let run = 0; run < 6; run++) { let sel = Object.fromEntries(fk.map(k => [k, Math.max(0, opt[k].findIndex(o => run % 2 ? o.now : true))])), c = go(sel); for (let i = 0; i < 2500; i++) { const t = 1.0 * (1 - i / 2500) + 0.01, k = pickOf(fk), nx = Object.assign({}, sel, { [k]: Math.floor(rand() * opt[k].length) }), z = go(nx), dd = z.l - c.l + 2.5 * (z.bad - c.bad); if (dd <= 0 || rand() < Math.exp(-dd / t)) { sel = nx; c = z; } if (!c.bad && (!best || c.l < best.l)) best = { l: c.l, sel: Object.assign({}, sel) }; } }
    if (!best) { console.log(mapId, 'no legal set'); continue; }
    fk.forEach(k => { const b = base[k], o = opt[k][best.sel[k]]; if (o.now) return; const pv = picks[k] || {}; out[k] = { code: b.code, map: b.map, key: b.key, deck: o.d, shieldOverride: o.sh, hqHp: o.hp, kinds: o.kinds && kk(o.kinds) !== kk(kindsOf(b)) ? o.kinds : undefined, why: (pv.why ? pv.why + '; ' : '') + o.why, a0: pv.a0 != null ? pv.a0 : b.win, a: Math.round(o.w * 10) / 10, target: b.target, lo: b.lo, hi: b.hi, deck0: pv.deck0 || orig[b.key] }; });
    console.log(`Map ${at(base[fk[0]])} ${mapId}: ` + fk.map(k => { const b = base[k], o = opt[k][best.sel[k]], g = o.w - b.target; return `${b.code} ${b.win.toFixed(0)}->${o.w.toFixed(0)}/${b.target.toFixed(0)}${o.now ? '=' : ''}${Math.abs(g) > 8 ? '!' : ''}`; }).join('  ')); }
  fs.writeFileSync(path.resolve(arg('out')), JSON.stringify(out, null, 1) + '\n'); console.log(Object.keys(out).length, 'picks ->', arg('out'));
}
({ gen, genKinds, run, sum, solve, take }[argv[0]] || (() => { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 13).map(l => l.replace(/^\/\/ ?/, '')).join('\n')); process.exit(1); }))();
