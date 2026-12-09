#!/usr/bin/env node
// 2026-12-09 (package NPS1, owner 12-09 08:18: "find marketing algorithms or similarity algorithms to estimate the NPS of our features";
// plan docs/design/aipipe1-2026-12-09.md "Feature NPS" item 3): the "fun" signals of docs/feelings.md measured on the Maps 0-20 road.
// Analysis only: no card, deck, rule or price is read differently or written.
//
// Each fight is set up by the game's own referenceFightSetup (arena_app.js, via tools/lib_bramble.js), so the decks, levels, brambles,
// fields, leaders and CPU level are the road measure's. The game loop below is playReferenceGame's (arena_app.js) with counters added;
// keep the two in step if that loop changes. Seeds 9100 + 37g, as the road measure.
//
// Per game it records, for your seat (the map reference deck, played by the Smart CPU):
//   - decisions: at the start of each of your turns (before the pitch), the distinct cards in hand you can pay for (canPlay) and the
//     placements they offer (legal slots per card; a non-unit counts 1);
//   - length: rounds; sudden death share (round 20+);
//   - comeback: the side behind on bramble Health (Health + Shield, as a share of its own most) at the end of the middle round wins;
//   - close finish: the winner ends at 20% of its Health or less;
//   - stomp: the winner ends at 80% or more;
//   - first strike: each seed is played twice, once as the game plays it (the CPU strikes first in odd rounds) and once flipped (you
//     strike first in odd rounds); the paired difference in your win rate is the first-strike advantage;
//   - cards: drawn into your hand, played, pitched (turns with a pitch), left in hand at the end, burnt by a full-hand draw.
//
//   node tools/nps/fun_metrics.js [--games=12] [--maps=0-20] [--side] [--out=docs/nps/fun-metrics-2026-12-09.json]
// About 6-8 minutes for every Maps 0-20 main fight at 12 seeds x 2 strike orders on one core.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const B = require(path.join(ROOT, 'tools', 'lib_bramble.js')), G = B.G, E = B.E;
const argv = process.argv.slice(2);
const opt = (k, d)=>{ const a = argv.find(x=> x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const GAMES = +opt('games', 12), SIDE = argv.includes('--side');
const [MAP_LO, MAP_HI] = opt('maps', '0-20').split('-').map(Number);
const OUT = path.resolve(ROOT, opt('out', 'docs/nps/fun-metrics-2026-12-09.json'));
const BANDS = [[0, 5], [6, 10], [11, 15], [16, 20]];

// arena_app.js seededRng (not exported by lib_bramble), copied so the seeds match the road measure's
function seededRng(seed){
  let a = (seed>>>0) || 0x9e3779b9;
  return function(){ a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a>>>15), 1 | a); t = (t + Math.imul(t ^ (t>>>7), 61 | t)) ^ t; return ((t ^ (t>>>14)) >>> 0) / 4294967296; };
}

function fights(){
  const out = [];
  for(const m of G.CONQUEST_MAPS){
    if(m.reserved || m.tower || m.endless || (m.sub && !SIDE)) continue;
    const no = G.mapNumberOf(m.id); if(no == null || no < MAP_LO || no > MAP_HI) continue;
    m.nodes.forEach((n, i)=>{
      if(!n.deck || !Object.keys(n.deck).length) return;
      const k = n.kind || 'skirmish'; if(k === 'tutorial' || k === 'raidboss') return;
      out.push({mapId: m.id, mapNo: no, mapName: m.name, side: !!m.sub, key: n.key, code: n.code || `${no}-${i + 1}`, kind: k, name: n.name || n.key, n});
    });
  }
  return out.sort((a, b)=> a.mapNo - b.mapNo);
}

// playReferenceGame (arena_app.js) with counters; flip = you strike first in odd rounds
function playGame(ctx, g, flip){
  const engine = E.makeSimEngine(ctx.defs, seededRng(ctx.seed0 + g * 37), {recordEvents: false, battleMode: ctx.mode, rules: ctx.rules, aiAim: true, aiLevel: ctx.cpu});
  const sideOf = id=> id === 1 ? 'A' : 'B', stats = {};
  const P = {1: engine.newPlayer(1, ctx.mine, ctx.myCastle), 2: engine.newPlayer(2, ctx.enemyDeck, ctx.sc.character)};
  P[2].loopCards = []; Object.assign(P[2].hq, ctx.setup.hq); if(ctx.setup.hq.shieldLayers) P[2].hq.shieldLayers = ctx.setup.hq.shieldLayers.slice(); if(ctx.setup.reserveLeaders) P[2].reserveLeaders = ctx.setup.reserveLeaders.slice();
  if(ctx.setup.openingExtra) P[2].openingExtra = ctx.setup.openingExtra;
  if(ctx.ref && ctx.ref.leader) G.dealPlayerLeader(P[1], ctx.ref.leader, ctx.defs);
  engine.draw(P[1], 3, 'A', stats, null); engine.draw(P[2], 3, 'B', stats, null);
  const top = {1: 0, 2: 0}, eff = p=> (P[p].hq.hp || 0) + (P[p].hq.shield || 0);
  const share = p=>{ top[p] = Math.max(top[p], eff(p), P[p].hq.maxHp); return Math.max(0, eff(p)) / top[p]; };
  share(1); share(2);
  const hp = [], turns = []; let pitches = 0;
  let r = 1, over = false, lastSig = null, stalled = 0;
  for(; r <= E.DRAW_ROUND_CAP && !over; r++){
    engine.setSuddenDeath(r >= E.SUDDEN_DEATH_ROUND, r >= E.SUDDEN_DEATH_CASTLE_ROUND ? 2 : 1);
    [1, 2].forEach(p=>{ P[p].playedThisTurn = false; P[p].discardUsedThisTurn = false; });
    if(r > 1) engine.roundStart(P, r, sideOf, stats, null);
    { const pl = P[1], aff = pl.hand.filter(hc=> engine.canPlay(pl, hc.defId, hc.uid)), ids = [...new Set(aff.map(h=> h.defId))];
      const places = ids.reduce((t, id)=>{ const d = ctx.defs[id] || {}; return t + (d.cardType || d.field ? 1 : engine.legalSlots(pl, id).length); }, 0);
      turns.push({hand: pl.hand.length, playable: ids.length, places}); }
    engine.setAiLevel(1); engine.aiTakeTurn(P, sideOf, 1, stats, null); if(P[1].discardUsedThisTurn) pitches++;
    engine.setAiLevel(ctx.cpu); engine.aiTakeTurn(P, sideOf, 2, stats, null);
    over = engine.resolveCombat(P, sideOf, stats, null, (r % 2 === 0) !== !!flip ? 1 : 2);
    hp.push([share(1), share(2)]);
    if(over) break;
    const sig = E.boardSignature(P); stalled = (sig === lastSig && E.noActionsLeft(P)) ? stalled + 1 : 0; lastSig = sig; if(stalled >= 2 && r >= E.STALL_DRAW_FROM_ROUND) break;
    engine.draw(P[1], 1, 'A', stats, null); engine.draw(P[2], 1, 'B', stats, null);
  }
  const a = P[1].hq.hp <= 0, b = P[2].hq.hp <= 0, win = !!(over && b && !a), loss = !!(over && a && !b);
  const rounds = Math.min(r, E.DRAW_ROUND_CAP);
  let drawn = 0, played = 0; Object.values(stats).forEach(s=>{ if(s.side !== 'A') return; drawn += s.drawn; played += Math.min(s.played, s.drawn); });
  const mid = hp[Math.max(0, Math.floor(hp.length / 2) - 1)] || [1, 1];
  const behind = mid[0] < mid[1] - 1e-9 ? 1 : mid[1] < mid[0] - 1e-9 ? 2 : 0, gap = Math.abs(mid[0] - mid[1]);
  const winner = win ? 1 : loss ? 2 : 0, end = hp[hp.length - 1] || [1, 1], wHp = winner ? Math.max(0, P[winner].hq.hp) / P[winner].hq.maxHp : null;
  return {win, loss, rounds, turns, drawn, played, pitches, endHand: P[1].hand.length, burnt: Math.max(0, (P[1].drawnTotal || 0) - drawn),
    behind, gap, comeback: !!(winner && behind && behind === winner), bigComeback: !!(winner && behind === winner && gap >= 0.25),
    close: wHp != null && wHp <= 0.2, stomp: wHp != null && wHp >= 0.8, endShares: end};
}

const mean = a=> a.length ? a.reduce((x, y)=> x + y, 0) / a.length : null;
const sd = a=>{ const m = mean(a); return a.length > 1 ? Math.sqrt(a.reduce((t, x)=> t + (x - m) * (x - m), 0) / (a.length - 1)) : 0; };
const pct = (k, n)=> n ? Math.round(k / n * 1000) / 10 : null;
const r2 = x=> x == null ? null : Math.round(x * 100) / 100;

function summarise(games, flipped){
  const T = [].concat(...games.map(g=> g.turns)), decided = games.filter(g=> g.win || g.loss), lens = games.map(g=> g.rounds);
  const withBehind = decided.filter(g=> g.behind), drawn = games.reduce((t, g)=> t + g.drawn, 0);
  const o = {games: games.length, win: pct(games.filter(g=> g.win).length, games.length),
    playable: r2(mean(T.map(t=> t.playable))), places: r2(mean(T.map(t=> t.places))), deadTurns: pct(T.filter(t=> t.playable === 0).length, T.length), choiceTurns: pct(T.filter(t=> t.playable >= 2).length, T.length),
    rounds: r2(mean(lens)), roundsSd: r2(sd(lens)), suddenDeath: pct(games.filter(g=> g.rounds >= E.SUDDEN_DEATH_ROUND).length, games.length),
    comeback: pct(withBehind.filter(g=> g.comeback).length, withBehind.length), bigComeback: pct(withBehind.filter(g=> g.bigComeback).length, withBehind.length),
    close: pct(decided.filter(g=> g.close).length, decided.length), stomp: pct(decided.filter(g=> g.stomp).length, decided.length),
    neverPlayed: pct(drawn - games.reduce((t, g)=> t + g.played, 0), drawn), pitched: pct(games.reduce((t, g)=> t + g.pitches, 0), drawn),
    leftInHand: pct(games.reduce((t, g)=> t + g.endHand, 0), drawn), burnt: r2(mean(games.map(g=> g.burnt)))};
  if(flipped) o.firstStrike = r2(pct(flipped.filter(g=> g.win).length, flipped.length) - o.win); // your win rate striking first minus as the game plays it
  return o;
}

const list = fights(), rows = [], t0 = Date.now();
console.log('fights', list.length, 'games', GAMES, 'x 2 strike orders');
for(const f of list){
  G.NODE_MAP_HINT.set(f.n, f.mapId);
  let ctx; try{ ctx = G.referenceFightSetup(f.mapId, f.n, {seed0: 9100}); }catch(e){ console.log('skip', f.code, e.message); continue; }
  const games = [], flipped = [];
  for(let g = 0; g < GAMES; g++){ games.push(playGame(ctx, g, false)); flipped.push(playGame(ctx, g, true)); }
  const s = summarise(games, flipped);
  rows.push(Object.assign({code: f.code, mapNo: f.mapNo, map: f.mapName, kind: f.kind, name: f.name, cpu: ctx.cpu, raw: games, rawFlip: flipped}, s));
  console.log(f.code.padEnd(8), f.kind.padEnd(9), 'win', s.win, 'play', s.playable, 'rounds', s.rounds, '±', s.roundsSd, 'cb', s.comeback, 'close', s.close, 'fs', s.firstStrike, Math.round((Date.now() - t0) / 1000) + 's');
}
const byMap = {}, byBand = {};
rows.forEach(r=>{ (byMap[r.mapNo] = byMap[r.mapNo] || []).push(r); const b = BANDS.find(([lo, hi])=> r.mapNo >= lo && r.mapNo <= hi); if(b) (byBand[b.join('-')] = byBand[b.join('-')] || []).push(r); });
const agg = rs=> summarise([].concat(...rs.map(r=> r.raw)), [].concat(...rs.map(r=> r.rawFlip)));
const maps = Object.keys(byMap).map(Number).sort((a, b)=> a - b).map(no=> Object.assign({mapNo: no, map: byMap[no][0].map, fights: byMap[no].length}, agg(byMap[no])));
const bands = Object.keys(byBand).map(k=> Object.assign({band: k, fights: byBand[k].length}, agg(byBand[k])));
// Dullness: the mean rank (1 = dullest) over four signals: fewest playable cards a turn, most dead turns, fewest close finishes, fewest comebacks
const rankBy = (key, dir)=>{ const s = maps.slice().sort((a, b)=> dir * ((a[key] || 0) - (b[key] || 0))); const rk = {}; s.forEach((m, i)=> rk[m.mapNo] = i + 1); return rk; };
const rk = [rankBy('playable', 1), rankBy('deadTurns', -1), rankBy('close', 1), rankBy('comeback', 1)];
maps.forEach(m=> m.dullRank = r2(mean(rk.map(x=> x[m.mapNo]))));
const dullest = maps.slice().sort((a, b)=> a.dullRank - b.dullRank).slice(0, 4).map(m=> ({mapNo: m.mapNo, map: m.map, dullRank: m.dullRank}));
const all = agg(rows);
const out = {tool: 'tools/nps/fun_metrics.js', date: '2026-12-09', games: GAMES, seeds: '9100 + 37g, each seed in both strike orders', maps: `${MAP_LO}-${MAP_HI}`, side: SIDE,
  note: 'Your seat is the map reference deck played by the Smart CPU (the road measure). Decisions are counted before the pitch, so they are a floor.',
  all, bands, maps, dullest, fights: rows.map(r=>{ const o = Object.assign({}, r); delete o.raw; delete o.rawFlip; return o; }), seconds: Math.round((Date.now() - t0) / 1000)};
fs.mkdirSync(path.dirname(OUT), {recursive: true}); fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
console.log('\nall', JSON.stringify(all)); bands.forEach(b=> console.log('band', b.band, JSON.stringify(b))); console.log('dullest', JSON.stringify(dullest)); console.log('wrote', path.relative(ROOT, OUT), out.seconds + 's');
