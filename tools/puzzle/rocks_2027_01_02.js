#!/usr/bin/env node
// PUZZLE3 (2027-01-02): boards for "move the rocks". The rules and the solver are bramblewood-puzzle.js (rock); this only looks for boards and measures them.
//   node tools/puzzle/rocks_2027_01_02.js check              every stored board: par, steps, positions, how many pushes lose it
//   node tools/puzzle/rocks_2027_01_02.js find 1..6 [seed]  tries random boards for that step and prints the best
'use strict';
const path = require('path'), PZ = require('../../bramblewood-puzzle.js'), R = PZ.rock;
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// every position a player can reach: how many, how many of them can still be won, and the share of pushes from a live position that lose it
function measure(rows, max) {
  const L = R.board({ content: { rows } }), best = R.solve(L, L.start, max); if (!best) return null;
  const all = new Map(), back = new Map(), q = [L.start]; all.set(R.key(L.start), L.start);
  while (q.length) { const s = q.pop(), k = R.key(s); if (R.done(L, s)) continue; for (let d = 0; d < 4; d++) { const t = R.move(L, s, d); if (!t) continue; const j = R.key(t); if (!back.has(j)) back.set(j, []); back.get(j).push([k, t.n > s.n]); if (!all.has(j)) { all.set(j, t); q.push(t); if (all.size > (max || 60000)) return null; } } }
  const live = new Set(), w = [...all].filter(([, s]) => R.done(L, s)).map(([k]) => k); while (w.length) { const k = w.pop(); if (live.has(k)) continue; live.add(k); (back.get(k) || []).forEach(([j]) => w.push(j)); }
  let push = 0, lose = 0; back.forEach((from, k) => from.forEach(([j, p]) => { if (p && live.has(j)) { push++; if (!live.has(k)) lose++; } }));
  let s = L.start, turns = 0, last = null, away = 0; const dist = s => { const g = s.got ? L.b : L.a; return Math.abs(s.at % L.w - g % L.w) + Math.abs((s.at / L.w | 0) - (g / L.w | 0)); }, moved = new Set(); let id = new Map(L.start.st.concat(L.start.je).map(i => [i, i])), sweep = 0, slide = 0, leant = 0; const put = new Map();
  best.path.forEach(d => { const t = R.move(L, s, d); if (t.n > s.n) { const who = id.get(t.from); moved.add(who); id.delete(t.from); id.set(t.end, who); sweep = Math.max(sweep, t.put.length); put.set(who, (put.get(who) || 0) + t.put.length); if (s.je.includes(t.from)) { slide = Math.max(slide, Math.abs(t.end - t.from) / (d % 2 ? 1 : L.w)); const k = R.next(L, t.end, d); if (k >= 0 && (t.st.includes(k) || t.je.includes(k))) leant++; } if (d !== last) turns++; last = d; if (dist(t) > dist(s)) away++; } s = t; });
  return { pushes: best.pushes, steps: best.path.length, reach: all.size, live: live.size, lose: push ? lose / push : 0, runs: turns, away, used: moved.size, stones: L.start.st.length + L.start.je.length, fires: L.fire.size, out: s.out.length, sweep, rolled: Math.max(0, ...put.values()), slide, leant, path: best.path }; // sweep: spikes put out by one push, rolled: by one block; leant: slides that another block stopped
}
// 2027-01-02 (PUZZLE4): what the board is worth without a block: {block: [the best pushes with it swapped for the plain thing, null = no way out]}. A block earns its place when every swap changes the answer
function swaps(rows) { const as = (re, to) => { const r = rows.map(x => x.replace(re, to)), L = R.board({ content: { rows: r } }), a = R.solve(L, L.start); return a && a.pushes; }, out = {}, t = rows.join('');
  if (t.includes('j')) out.jelly = { stone: as(/j/g, 'o') }; if (t.includes('^')) out.spikes = { ground: as(/\^/g, '.'), wall: as(/\^/g, '#') }; return out; }
const SPEC = { 1: { w: 6, h: 6, walls: [7, 11], o: [2, 3], a: 0, ditch: 0, p: [2, 3] }, 2: { w: 7, h: 7, walls: [10, 16], o: [3, 4], a: 1, ditch: 0, p: [4, 6] }, 3: { w: 7, h: 8, walls: [9, 15], o: [3, 5], a: 1, ditch: 1, p: [6, 9] },
  4: { w: 7, h: 7, walls: [11, 17], o: [2, 3], a: 1, f: [3, 7], p: [3, 6] }, 5: { w: 7, h: 7, walls: [10, 17], o: [0, 0], j: [2, 3], a: 0, p: [3, 5] }, 6: { w: 7, h: 8, walls: [10, 17], o: [1, 2], j: [1, 2], a: 1, f: [3, 6], p: [5, 9] } }; // PUZZLE4: spikes, jelly, both
function find(n, seed) {
  const S = SPEC[n], r = rng(seed), pick = ([a, b]) => a + Math.floor(r() * (b - a + 1)), out = [], t0 = Date.now();
  while (Date.now() - t0 < 60000) {
    const g = Array(S.w * S.h).fill('.'), put = c => { for (let k = 0; k < 50; k++) { const i = Math.floor(r() * g.length); if (g[i] === '.') { g[i] = c; return; } } };
    if (S.ditch) { const y = 3 + Math.floor(r() * 2); for (let x = 0; x < S.w; x++) g[y * S.w + x] = r() < .25 ? '#' : '~'; }
    const top = Math.floor(r() * S.w), bot = Math.floor(r() * S.w), up = r() < .5; g[(up ? 0 : S.h - 1) * S.w + top] = '@'; g[(up ? S.h - 1 : 0) * S.w + bot] = 'B';
    for (let k = pick(S.walls); k--;) put('#'); for (let k = pick(S.o); k--;) put('o'); if (S.a) put('A'); for (let k = S.j ? pick(S.j) : 0; k--;) put('j');
    if (S.f) { let left = pick(S.f); for (let t = 0; left > 0 && t < 40; t++) { const d = r() < .5 ? 1 : S.w, n = Math.min(left, 1 + Math.floor(r() * 4)); let i = Math.floor(r() * g.length); for (let k = 0; k < n; k++, i += d) if (g[i] === '.') { g[i] = '^'; left--; } } }
    const rows = []; for (let y = 0; y < S.h; y++) rows.push(g.slice(y * S.w, y * S.w + S.w).join(''));
    const L = R.board({ content: { rows } }), m0 = R.solve(L, L.start, 4000); if (!m0 || m0.pushes < S.p[0] || m0.pushes > S.p[1]) continue;
    let m = measure(rows, 12000); if (!m || m.used < m.stones || m.runs < (n === 1 || n === 5 ? 2 : 3)) continue;
    if (n > 3) { const w = swaps(rows); if (w.jelly && (Math.abs(w.jelly.stone - m.pushes) < (n === 6 ? 2 : 1) || !m.leant && n === 5 || m.slide < 2)) continue; if (w.spikes && (w.spikes.wall !== null || w.spikes.ground >= m.pushes - (n === 4 ? 0 : 1) || m.out === m.fires && n === 4 || n === 6 && m.sweep < 2)) continue; }
    // tidy: what nobody can reach is cliff; a lone cliff that changes nothing goes
    const g2 = g.slice(); for (let i = 0; i < g2.length; i++) if (!'@BAoj^'.includes(g2[i])) { const c = g2[i], lone = c === '#' && ![1, -1, S.w, -S.w].some(d => g2[i + d] === '#'); if (c === '#' && !lone) continue; if (c === '~') continue; g2[i] = c === '#' ? '.' : '#'; const rr = []; for (let y = 0; y < S.h; y++) rr.push(g2.slice(y * S.w, y * S.w + S.w).join('')); const l2 = R.board({ content: { rows: rr } }), x = R.solve(l2, l2.start, 4000); if (!x || x.pushes !== m.pushes || x.path.length !== m.path.length || (c === '.' && r() < .55)) g2[i] = c; }
    const tid = []; for (let y = 0; y < S.h; y++) tid.push(g2.slice(y * S.w, y * S.w + S.w).join('')); m = measure(tid, 12000); if (!m || m.used < m.stones || m.lose < .1) continue; if (n > 3) { const w = swaps(tid); if ((w.jelly && w.jelly.stone === m.pushes) || (w.spikes && (w.spikes.wall !== null || w.spikes.ground >= m.pushes))) continue; }
    const seen = new Set(); let blobs = 0; g2.forEach((c, i) => { if (c !== '#' || seen.has(i)) return; blobs++; const st = [i]; while (st.length) { const k = st.pop(); if (seen.has(k) || g2[k] !== '#') continue; seen.add(k); for (let d = 0; d < 4; d++) { const j = R.next(L, k, d); if (j >= 0) st.push(j); } } });
    const q = m.runs * 1.5 + m.away * 2 - Math.abs(m.lose - (n === 1 ? .2 : .3)) * 10 - m.steps / 14 - blobs * 1.2 - m.reach / 1500; out.push([q, tid, m]);
  }
  out.sort((a, b) => b[0] - a[0]); return out.slice(0, 6);
}
module.exports = { measure, swaps, find, FILE: path.join(__dirname, '../../canonical/puzzles.json') };
if (require.main === module) { const [c, n, seed] = process.argv.slice(2), show = (rows, m) => console.log(rows.join('\n') + '\n', JSON.stringify(Object.assign({}, m, { lose: +m.lose.toFixed(2), path: m.path.map(d => 'URDL'[d]).join('') })), '\n');
  if (c === 'find') find(+n, +seed || 1).forEach(([q, rows, m]) => show(rows, m)); else PZ.rocks().forEach(p => { console.log(p.id); show(p.content.rows, measure(p.content.rows)); }); }
