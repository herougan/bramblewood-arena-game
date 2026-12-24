#!/usr/bin/env node
'use strict';
// AI2 (2026-12-24, owner 12-24 16:17: "generate better AI that is lean, so we can use it for our skill balancing and deck balancing scoring"):
// the sim AI's bench. Measurement only: no game file is written.
//   node tools/ai2/bench.js mirror --a 3 --b 2 --pairs 50 [--decks pro20|bpro20|late] [--shard 0/2] --tag <t>
//        level a vs level b in mirrors (tools/ai2/lib.js): per deck `pairs` game pairs, each pair one engine seed with a on seat 1, then on
//        seat 2. One JSON line a game to docs/balance/ai2/<t>.jsonl (resumable: games already there are skipped).
//   node tools/ai2/bench.js audit --pairs 3 [--regret] [--level 2] [--shard 0/2] --tag <t>
//        level-2 mirrors (both seats the level) with counters per turn of seat 1 (idle with a playable unit, Lumber left, a unit dead the round
//        it came, ...) and, with --regret, every seat-1 decision scored by rollouts (tools/bench/lookahead.js's method: replay the game to the
//        decision, try each choice, play both seats R=2 rounds on K=2 fixed RNGs, HQ + board score): the CPU's pick against the best choice.
//   node tools/ai2/bench.js report --tags a,b [--a 3]   win rate of level a (95% CI), per deck, and the time per turn of each level
//   node tools/ai2/bench.js sweep --level 3 [--shard 0/2] --tag <t>   every fieldable card, 4 copies in a plain deck vs itself (card-matrix
//        style): crashes, stalls (a game past its round cap or over 20 s) and draws, per card.
const fs = require('fs'), path = require('path');
const L = require('./lib.js');
const argv = process.argv.slice(2), CMD = argv[0] || 'help';
const opt = (k, d) => { const i = argv.indexOf('--' + k); if (i >= 0 && argv[i + 1] != null && !argv[i + 1].startsWith('--')) return argv[i + 1]; const a = argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const flag = k => argv.includes('--' + k);
const OUT = path.join(L.ROOT, 'docs', 'balance', 'ai2');
const shard = (() => { const s = String(opt('shard', '0/1')).split('/').map(Number); return { i: s[0] || 0, n: s[1] || 1 }; })();
const readJsonl = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
const r1 = x => Math.round(x * 10) / 10, r3 = x => Math.round(x * 1000) / 1000;

function mirror() {
  const A = +opt('a', 3), B = +opt('b', 2), pairs = +opt('pairs', 50), set = opt('decks', 'pro20'), tag = opt('tag', `m${A}v${B}`);
  fs.mkdirSync(OUT, { recursive: true }); const file = path.join(OUT, tag + '.jsonl');
  const done = new Set(readJsonl(file).map(x => x.deck + '|' + x.k + '|' + x.seat));
  const ds = L.decks(set); let job = 0, n = 0; const t0 = Date.now();
  for (const d of ds) { let ctx = null;
    for (let k = 0; k < pairs; k++) for (const seat of [1, 2]) {
      if (job++ % shard.n !== shard.i || done.has(d.id + '|' + k + '|' + seat)) continue;
      ctx = ctx || L.mirrorCtx(d);
      const r = L.playSeats(ctx, L.seedOf(ctx, k), seat === 1 ? A : B, seat === 1 ? B : A);
      const res = seat === 1 ? r.res : 1 - r.res, o = seat, b = 3 - seat;
      fs.appendFileSync(file, JSON.stringify({ deck: d.id, k, seat, a: A, b: B, res, rounds: r.rounds, msA: r3(r.ms[o]), msB: r3(r.ms[b]), tA: r.turns[o], tB: r.turns[b] }) + '\n'); n++; } }
  console.log(`mirror ${A} v ${B}: ${n} games in ${r1((Date.now() - t0) / 1000)} s -> ${path.relative(L.ROOT, file)}`);
}

function report() {
  const tags = String(opt('tags', opt('tag', ''))).split(',').filter(Boolean); let rows = [];
  tags.forEach(t => { rows = rows.concat(readJsonl(path.join(OUT, t + '.jsonl'))); });
  const seen = new Set(); rows = rows.filter(x => { const k = x.a + '|' + x.b + '|' + x.deck + '|' + x.k + '|' + x.seat; if (seen.has(k)) return false; seen.add(k); return true; });
  if (!rows.length) { console.log('no rows'); return; }
  const by = {}; rows.forEach(x => { const k = x.a + ' v ' + x.b; (by[k] = by[k] || []).push(x); });
  const out = {};
  Object.keys(by).forEach(k => { const R = by[k], n = R.length, s = R.reduce((t, x) => t + x.res, 0), p = s / n;
    // the pair (same seed, seats swapped) is the unit: SE from the pair means
    const pr = {}; R.forEach(x => { const q = x.deck + '|' + x.k; (pr[q] = pr[q] || []).push(x.res); });
    const pm = Object.values(pr).filter(v => v.length === 2).map(v => (v[0] + v[1]) / 2), pmm = pm.reduce((t, x) => t + x, 0) / Math.max(1, pm.length);
    const se = Math.sqrt(pm.reduce((t, x) => t + (x - pmm) * (x - pmm), 0) / Math.max(1, pm.length - 1) / Math.max(1, pm.length));
    const draws = R.filter(x => x.res === 0.5).length, seat1 = R.filter(x => x.seat === 1), seat2 = R.filter(x => x.seat === 2);
    const msA = R.reduce((t, x) => t + x.msA, 0), msB = R.reduce((t, x) => t + x.msB, 0), tA = R.reduce((t, x) => t + x.tA, 0), tB = R.reduce((t, x) => t + x.tB, 0);
    const decks = {}; R.forEach(x => { const d = decks[x.deck] = decks[x.deck] || { n: 0, s: 0 }; d.n++; d.s += x.res; });
    out[k] = { games: n, score: r3(p), ci95: [r3(p - 1.96 * se), r3(p + 1.96 * se)], wilson: L.wilson(p, n).map(r3), pairSE: r3(se), draws, seat1: r3(seat1.reduce((t, x) => t + x.res, 0) / Math.max(1, seat1.length)), seat2: r3(seat2.reduce((t, x) => t + x.res, 0) / Math.max(1, seat2.length)),
      msPerTurn: { a: r3(msA / Math.max(1, tA)), b: r3(msB / Math.max(1, tB)) }, msPerGame: { a: r1(msA / n), b: r1(msB / n) }, rounds: r1(R.reduce((t, x) => t + x.rounds, 0) / n),
      perDeck: Object.keys(decks).map(id => ({ id, n: decks[id].n, score: r3(decks[id].s / decks[id].n) })) };
    const o = out[k];
    console.log(`level ${k}: ${n} games, score ${(o.score * 100).toFixed(1)}% (95% CI ${(o.ci95[0] * 100).toFixed(1)}-${(o.ci95[1] * 100).toFixed(1)}, pair SE ${(se * 100).toFixed(1)}), draws ${draws}, seat 1 ${(o.seat1 * 100).toFixed(1)}% / seat 2 ${(o.seat2 * 100).toFixed(1)}%`);
    console.log(`  turn time: level ${R[0].a} ${o.msPerTurn.a} ms, level ${R[0].b} ${o.msPerTurn.b} ms (x${r3(o.msPerTurn.a / Math.max(1e-9, o.msPerTurn.b))}); a game's AI time ${o.msPerGame.a} / ${o.msPerGame.b} ms; ${o.rounds} rounds a game`);
    console.log('  per deck: ' + o.perDeck.map(d => `${d.id} ${(d.score * 100).toFixed(0)}`).join(', ')); });
  if (opt('save')) { fs.writeFileSync(path.join(OUT, opt('save') + '.json'), JSON.stringify(out, null, 1) + '\n'); console.log('saved ' + opt('save') + '.json'); }
}

// ---------------------------------------------------------------- the audit: what the CPU does with its turns
const unitsOf = pl => [...pl.row.left, ...pl.row.center, ...pl.row.right].filter(c => c && !c.gap && c.hp > 0 && !c.cageOf);
const frontAt = (pl, sl) => unitsOf(pl).find(c => c.slot === sl && !c.row2) || null;
function turnFacts(g, p) { // what seat p could do at the start of its turn
  const E = g.engine, pl = g.P[p];
  const legal = E.legalSlots(pl), units = pl.hand.filter(hc => { const d = g.ctxDefs[hc.defId] || {}; return !d.cardType && !d.field && !d.darkSummon && E.canPlay(pl, hc.defId, hc.uid); });
  const foe = g.P[3 - p], open = unitsOf(foe).filter(c => Number.isInteger(c.slot) && !(c.wait > 0) && (c.atk || 0) > 0 && !frontAt(pl, c.slot));
  return { hand: pl.hand.map(h => ({ uid: h.uid, defId: h.defId })), lumber: pl.lumber || 0, units: units.length && legal.length ? units.map(h => h.defId) : [], unblocked: open.reduce((t, c) => t + (c.atk || 0), 0),
    hq: Math.max(0, pl.hq.hp) + Math.max(0, pl.hq.shield || 0), discard: !!pl.discardUsedThisTurn, board: unitsOf(pl).map(c => c.uid) };
}
function turnDiff(g, p, before) { // what the turn did
  const pl = g.P[p], now = new Set(pl.hand.map(h => h.uid)), gone = before.hand.filter(h => !now.has(h.uid));
  const had = new Set(before.board), fresh = unitsOf(pl).filter(c => !had.has(c.uid)), played = [], pitched = []; // a board card gets a new uid
  gone.forEach(h => { const i = fresh.findIndex(c => c.defId === h.defId); if (i >= 0) { const c = fresh.splice(i, 1)[0]; played.push({ uid: c.uid, defId: h.defId, slot: c.slot }); } else pitched.push(h.defId); });
  return { played, pitched, lumberEnd: pl.lumber || 0 };
}
function audit() {
  const LV = +opt('level', 2), pairs = +opt('pairs', 3), regret = flag('regret'), tag = opt('tag', 'audit'), set = opt('decks', 'pro20');
  const R = +opt('R', 2), K = +opt('K', 2), CAP = +opt('cap', 10);
  fs.mkdirSync(OUT, { recursive: true }); const file = path.join(OUT, tag + '.jsonl');
  const done = new Set(readJsonl(file).map(x => x.deck + '|' + x.k));
  const LA = require(path.join(L.ROOT, 'tools', 'bench', 'lookahead.js')), O = L.O, gm = L.game();
  const ds = L.decks(set); let job = 0; const t0 = Date.now();
  for (const d of ds) { let ctx = null;
    for (let k = 0; k < pairs; k++) {
      if (job++ % shard.n !== shard.i || done.has(d.id + '|' + k)) continue;
      ctx = ctx || L.mirrorCtx(d); const seed = L.seedOf(ctx, k), me = 1, spec = { level: 1, ai: LV, beeTank: false };
      const turns = [], placed = []; let myTurn = 0;
      // rollout value of choice ch at seat-1 decision kk (the game replayed from its seed: every earlier turn is the CPU's own)
      const rollout = (kk, ch, rollSeed) => { let cur = gm.seededRng(seed), n = 0, endR = Infinity;
        const g2 = O.playGame(gm, spec, ctx, ctx.mine, true, seed, () => cur(), {
          turn(p, g) { if (p !== me) return false; if (n < kk) { n++; return false; } if (n > kk) return false;
            n++; if (ch.kind === 'play') g.engine.placeCard(g.P, g.sideOf, p, ch.uid, ch.slot, g.st, null);
            else if (ch.kind === 'pitch') { const hc = g.P[p].hand.find(h => h.uid === ch.uid); if (hc) g.engine.pitchCard(g.P, g.sideOf, p, hc, g.st, null); }
            if (ch.kind !== 'pass') { g.engine.setAiLevel(LV); g.engine.aiTakeTurn(g.P, g.sideOf, p, g.st, null); }
            cur = gm.seededRng(rollSeed); endR = g.r + R; return true; },
          stop: g => g.r >= endR });
        return LA.score(g2, me, 1); };
      const r = L.playSeats(ctx, seed, LV, LV, {
        turn(p, g) { if (p !== me) return false; g.ctxDefs = ctx.defs;
          const f = turnFacts(g, p), row = { r: g.r, k: myTurn, f };
          if (regret) { const cands = LA.candidates(g, p, ctx.defs, CAP);
            if (cands.length > 1) { const vals = cands.map(ch => { let v = 0; for (let j = 0; j < K; j++) v += rollout(myTurn, ch, L.fnv(seed + '|ai2|' + myTurn + '|' + j)); return v / K; });
              row.cands = cands.map((ch, i) => ({ kind: ch.kind, defId: ch.defId, slot: ch.slot, v: r1(vals[i]) }));
              // the winner's curse: the best of 10 noisy values is biased up, so the pick is re-scored against the CPU's own turn on K2 fresh RNGs
              const bi = vals.reduce((b, v, i) => v > vals[b] ? i : b, 0), K2 = +opt('K2', 4);
              if (cands[bi].kind !== 'cpu') { let gain = 0; for (let j = 0; j < K2; j++) { const rs = L.fnv(seed + '|ai2b|' + myTurn + '|' + j); gain += rollout(myTurn, cands[bi], rs) - rollout(myTurn, cands[0], rs); } row.gain = r1(gain / K2); } else row.gain = 0; } }
          g._before = f; myTurn++; turns.push(row); return false; },
        after(p, g) { if (p !== me) return; const row = turns[turns.length - 1]; row.did = turnDiff(g, p, g._before);
          row.did.played.forEach(x => { const foe = frontAt(g.P[3 - p], x.slot); placed.push({ r: g.r, uid: x.uid, defId: x.defId, slot: x.slot, faced: foe ? { defId: foe.defId, atk: foe.atk, hp: foe.hp, wait: foe.wait || 0 } : null }); }); },
        stop(g) { placed.filter(x => x.r === g.r).forEach(x => { x.alive = unitsOf(g.P[me]).some(c => c.uid === x.uid); }); return false; } });
      fs.appendFileSync(file, JSON.stringify({ deck: d.id, k, level: LV, res: r.res, rounds: r.rounds, turns, placed }) + '\n');
      console.log(`${d.id} #${k}: ${r.res} in ${r.rounds} rounds (${r1((Date.now() - t0) / 1000)} s)`); } }
}
// audit summary: counters and the rollout regret by kind
function auditReport() {
  const rows = String(opt('tags', opt('tag', 'audit'))).split(',').reduce((a, t) => a.concat(readJsonl(path.join(OUT, t + '.jsonl'))), []);
  const T = rows.reduce((a, x) => a.concat(x.turns.map(t => Object.assign({ deck: x.deck, kk: x.k }, t))), []), P = rows.reduce((a, x) => a.concat(x.placed.map(p => Object.assign({ deck: x.deck, kk: x.k }, p))), []);
  const n = T.length, idle = T.filter(t => t.f.units.length && t.did && !t.did.played.length), lumber = T.reduce((s, t) => s + (t.did ? t.did.lumberEnd : 0), 0) / Math.max(1, n);
  const dead = P.filter(p => p.alive === false), deadFaced = dead.filter(p => p.faced), intoOpen = P.filter(p => !p.faced), facedReady = P.filter(p => p.faced && !(p.faced.wait > 0));
  console.log(`${rows.length} games, ${n} seat-1 turns, ${P.length} units placed`);
  console.log(`idle with a playable unit: ${idle.length} (${r1(idle.length / n * 100)}%); Lumber left at turn end ${r3(lumber)}`);
  console.log(`placed units dead the round they came: ${dead.length} (${r1(dead.length / Math.max(1, P.length) * 100)}%), ${deadFaced.length} of them facing a unit; into an open column ${intoOpen.length} (${r1(intoOpen.length / Math.max(1, P.length) * 100)}%)`);
  const withC = T.filter(t => t.cands && t.did); if (!withC.length) return;
  const kinds = {}, ex = [];
  withC.forEach(t => { const best = t.cands.reduce((a, b) => b.v > a.v ? b : a), reg = t.gain != null ? t.gain : 0; // the re-scored gain (unbiased)
    const myPlay = t.did.played[0]; let kind = 'none';
    if (best.kind !== 'cpu') kind = best.kind === 'pass' ? 'overplay' : best.kind === 'pitch' ? 'pitch' : !myPlay ? 'idle' : best.defId === myPlay.defId ? 'slot' : 'card';
    if (reg >= 500) kind = 'lethal:' + kind;
    const o = kinds[kind] = kinds[kind] || { n: 0, reg: 0, big: 0 }; o.n++; o.reg += Math.max(-50, Math.min(reg, 50)); if (reg >= 3) o.big++;
    if (reg >= 3) ex.push({ deck: t.deck, game: t.kk, round: t.r, kind, regret: r1(reg), cpu: myPlay ? myPlay.defId + '@' + myPlay.slot : (t.did.pitched.length ? 'pitch ' + t.did.pitched.join('+') : 'nothing'), best: best.kind + (best.defId ? ' ' + best.defId : '') + (best.slot != null ? '@' + best.slot : '') }); });
  console.log(`rollout regret over ${withC.length} decisions (the best choice re-scored against the CPU's turn on fresh RNGs, capped +-50; big = 3+ HQ/board points):`);
  Object.keys(kinds).sort((a, b) => kinds[b].reg - kinds[a].reg).forEach(k => console.log(`  ${k.padEnd(16)} ${String(kinds[k].n).padStart(4)} decisions, ${kinds[k].big} big, regret sum ${r1(kinds[k].reg)}`));
  ex.sort((a, b) => b.regret - a.regret).slice(0, +opt('examples', 15)).forEach(e => console.log('  e.g. ' + JSON.stringify(e)));
}

// ---------------------------------------------------------------- the sweep: every fieldable card at a level, no crash / stall
function sweep() {
  const LV = +opt('level', 3), tag = opt('tag', 'sweep' + LV), gm = L.game(), G = gm.G, defs = G.referenceBaseDefs();
  fs.mkdirSync(OUT, { recursive: true }); const file = path.join(OUT, tag + '.jsonl'), done = new Set(readJsonl(file).map(x => x.id));
  const filler = ['ant-scout', 'meadow-frog', 'hedgerow-shrew', 'cottontail'].filter(id => defs[id]);
  const ids = Object.keys(defs).filter(id => { const d = defs[id]; return d && !d.token && !d.test && !d.hero && !d.hallOfFame && !d.pool && !d.raidOnly && !d.worldBoss && id !== 'wandering-traveller' && !/@/.test(id); }).sort();
  const castle = { id: 'castle', name: 'Bramble', icon: '🏰', health: 15, rarity: 'common', archetypes: ['Castle'], effects: {} };
  let job = 0; const t0 = Date.now();
  ids.forEach(id => { if (job++ % shard.n !== shard.i || done.has(id)) return;
    const deck = { [id]: 4 }; filler.forEach(f => { deck[f] = (deck[f] || 0) + 4; });
    const ctx = { en: { kind: 'mirror' }, defs, rules: { phase: 'cycle', aiGuardLethal: true }, mode: G.CONQUEST_DEFAULT_MODE || 'open', cpu: LV, myCastle: castle, mineCache: new Map(), seedBase: L.fnv('ai2sweep|' + id) };
    ctx.mine = ctx.oppMine = deck; const row = { id, games: 0, err: null, draws: 0, slow: 0, ms: 0 };
    for (let k = 0; k < 2; k++) { const s = Date.now();
      try { const r = L.playSeats(ctx, L.seedOf(ctx, k), LV, k ? 2 : LV); row.games++; if (r.res === 0.5) row.draws++; } catch (e) { row.err = String(e && e.stack || e).split('\n').slice(0, 3).join(' | '); break; }
      const dt = Date.now() - s; row.ms += dt; if (dt > 20000) row.slow++; }
    fs.appendFileSync(file, JSON.stringify(row) + '\n'); });
  const rows = readJsonl(file), errs = rows.filter(x => x.err), slow = rows.filter(x => x.slow);
  console.log(`sweep level ${LV}: ${rows.length} cards (${ids.length} fieldable), ${errs.length} crashed, ${slow.length} slow (> 20 s), ${rows.reduce((t, x) => t + x.draws, 0)} draws; ${r1((Date.now() - t0) / 1000)} s`);
  errs.slice(0, 10).forEach(x => console.log('  CRASH ' + x.id + ': ' + x.err));
}

if (CMD === 'mirror') mirror(); else if (CMD === 'report') report(); else if (CMD === 'audit') audit(); else if (CMD === 'audit-report') auditReport(); else if (CMD === 'sweep') sweep();
else console.log(fs.readFileSync(__filename, 'utf8').split('\n').filter(l => l.startsWith('//')).slice(0, 14).join('\n'));
