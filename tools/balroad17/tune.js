#!/usr/bin/env node
// 2026-12-25 (package BALROAD17): a road fight's deck walked toward its target in small steps on this machine: every legal one-card move
// (tools/road4160c/trials.js' rules: pool, copies, size, kept cards, reuse, spread, no repeated animal) plays a few games, the best quarter more, the best
// three 100; the closest stays when it closes 3+ points, then again from there. A too-hard fight may also lose Shield (never gain any above its rule).
//   node tools/balroad17/tune.js --base rows.jsonl --picks picks.json --secs 420 [--fights a,b] [--worker i/n] [--rounds 4] [--grow] [--slack]
//   picks.json is read and written (map:key -> {code, deck, shieldOverride?, a, target, why, done}); a stopped run picks up there.
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.resolve(__dirname, '..', '..'), argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
require('../lib/gzfs.js'); const T = require('../road4160c/trials.js'), R = T.rules(), G = R.G;
const PF = path.resolve(arg('picks')), only = (arg('fights', '') || '').split(',').filter(Boolean), [wi, wn] = arg('worker', '0/1').split('/').map(Number), end = Date.now() + 1000 * +arg('secs', 420), ROUNDS = +arg('rounds', 4), SEED = 7300;
const load = () => (fs.existsSync(PF) ? JSON.parse(fs.readFileSync(PF, 'utf8')) : {}), save = (k, v) => { const o = load(); o[k] = v; fs.writeFileSync(PF + '.' + wi, JSON.stringify(o, null, 1)); fs.renameSync(PF + '.' + wi, PF); };
const rows = [].concat(...arg('base').split(',').map(f => fs.readFileSync(path.resolve(ROOT, f), 'utf8').split('\n').filter(l => l.startsWith('{')).map(l => JSON.parse(l)))), by = {};
rows.forEach(r => { const k = r.map + ':' + r.key; if (r.target != null && r.curve && !r.endless) (by[k] = by[k] || []).push(r); });
const list = Object.entries(by).map(([k, rs]) => Object.assign({}, rs[0], { k, win: rs.reduce((a, r) => a + r.win, 0) / rs.length })).filter(r => (only.length ? only.includes(r.code) : (r.win < r.lo + 1 || r.win > r.hi - 1) && r.map !== 'mjd'));
const maps = [...new Set(list.map(r => r.map))]; let rnd = 12345 + wi; const rand = () => ((rnd = (rnd * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
function play(b, n, v, from, to) { const nn = T.trialNode(n, v); G.NODE_MAP_HINT.set(nn, b.map); const c = G.referenceFightSetup(b.map, nn, { seed0: SEED }); let w = 0; for (let g = from; g < to; g++) w += G.playReferenceGame(c, g).win ? 1 : 0; return w; }
for (const b of list.filter(r => maps.indexOf(r.map) % wn === wi).sort((a, c) => Math.abs(c.win - c.target) - Math.abs(a.win - a.target))) {
  if (Date.now() > end) break; const st = load(); if (st[b.k] && st[b.k].done) continue;
  const m = G.CONQUEST_MAPS.find(x => x.id === b.map), n = m.nodes.find(x => x.key === b.key), F = R.fightOf(m, n), t = b.target, cur = st[b.k] || { code: b.code, map: b.map, key: b.key, deck0: Object.assign({}, n.deck), deck: Object.assign({}, n.deck), target: t, lo: b.lo, hi: b.hi, a0: b.win, why: '', round: 0 };
  while (cur.round < ROUNDS && Date.now() < end) { const from = T.mapDecks(G, b.map, load()), orig = T.mapDecks(G, b.map, {}), here = { deck: cur.deck, shieldOverride: cur.shieldOverride };
    const w0 = play(b, n, here, 0, 100); if (cur.round === 0) cur.start = w0; cur.a = w0; if (Math.abs(w0 - t) <= 4) break;
    const hard = w0 < t, cand = T.moves(F, cur.deck).filter(x => { const d = Object.assign({}, from, { [b.key]: x.d }); return !T.legal(b.map, b.key, x.d, d, orig, F.kind).bad; }).map(x => ({ v: { deck: x.d, shieldOverride: cur.shieldOverride }, why: x.why }));
    for (let i = cand.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [cand[i], cand[j]] = [cand[j], cand[i]]; } cand.length = Math.min(cand.length, 48);
    { const nn = T.trialNode(n, here); G.NODE_MAP_HINT.set(nn, b.map); const now = G.skirmishCastle(nn).shield, rule = G.ruleShieldOf(nn); const cuts = hard ? [now > rule ? rule : null, Math.round(now / 2), 0] : [now < rule ? rule : null]; [...new Set(cuts)].filter(x => x != null && x !== now).forEach(s => cand.push({ v: { deck: cur.deck, shieldOverride: s }, why: `Shield ${now} -> ${s} (rule ${rule})` })); }
    if (!cand.length) break; const step = (cs, a, z) => cs.forEach(c => { c.w = (c.w || 0) + play(b, n, c.v, a, z); c.g = z; c.p = 100 * c.w / z; }), near = (x, y) => Math.abs(x.p - t) - Math.abs(y.p - t);
    step(cand, 0, 16); let top = cand.sort(near).slice(0, 12); step(top, 16, 48); top = top.sort(near).slice(0, 3); step(top, 48, 100); const best = top.sort(near)[0]; cur.round++;
    if (Math.abs(best.p - t) > Math.abs(w0 - t) - 3) { cur.stuck = `best of ${cand.length}: ${best.p} ${best.why}`; break; }
    cur.deck = best.v.deck; cur.shieldOverride = best.v.shieldOverride; cur.a = best.p; cur.why += (cur.why ? '; ' : '') + best.why; save(b.k, cur); }
  if (Date.now() < end || cur.round >= ROUNDS) { cur.done = true; } save(b.k, cur);
  console.log(`${b.code.padEnd(7)} t ${t} ${cur.start} -> ${cur.a}${cur.done ? '' : ' (more)'}  ${cur.why || '-'}${cur.stuck ? '  [' + cur.stuck + ']' : ''}`);
}
