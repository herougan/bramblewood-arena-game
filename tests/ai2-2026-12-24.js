'use strict';
// AI2 (2026-12-24, owner 12-24 16:17: "better AI that is lean, so we can use it for our skill balancing and deck balancing scoring"): the sim AI,
// aiLevel 3 (bramblewood-engine.js AI_LEVEL_SIM, aiSimLook / aiSimPlayOut; bench tools/ai2/bench.js, doc docs/design/ai2-2026-12-24.md).
//   (1) off by default: AI_LEVEL_MAX stays 2 (the game's CPU and the Spire), a bare engine plays at 1, any other number clamps as before; only
//       exactly 3 (opts.aiLevel / setAiLevel) is the sim AI;
//   (2) its look-ahead leaves the real fight alone: a play-out changes neither the board, the round state nor the engine's dice;
//   (3) deterministic: the same seed plays the same level-3 game twice;
//   (4) it does something: in 20 mirrors (5 PRO decks x 2 pairs) it looks ahead, and its picks differ from level 2's on the same states;
//   (5) no crash or stall on a sample of cards (the full sweep: tools/ai2/bench.js sweep --level 3).
// Reads bramblewood-engine.js, tools/ai2/lib.js, tools/opt/deckopt.js, tools/lib_bramble.js, canonical/pro-skirmishes.json (named here for the
// test cache).
const path = require('path');
const E = require('../bramblewood-engine.js'), L = require('../tools/ai2/lib.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };

// (1) the levels
{ const defs = L.game().G.referenceBaseDefs(), mk = lv => E.makeSimEngine(defs, E.mulberry32(1), lv == null ? { recordEvents: true } : { recordEvents: true, aiLevel: lv });
  ok(E.AI_LEVEL_MAX === 2 && E.AI_LEVEL_SIM === 3, 'AI_LEVEL_MAX stays 2, the sim AI is AI_LEVEL_SIM 3');
  ok(mk(null).getAiLevel() === 1 && mk(99).getAiLevel() === 2 && mk(-4).getAiLevel() === 0 && mk(2.4).getAiLevel() === 2, 'a bare engine plays at 1; 99 clamps to 2, -4 to 0, as before');
  const e = mk(3); ok(e.getAiLevel() === 3, 'opts.aiLevel 3 is the sim AI');
  e.setAiLevel(4); const a = e.getAiLevel(); e.setAiLevel(3); ok(a === 2 && e.getAiLevel() === 3, 'setAiLevel: 4 clamps to 2, exactly 3 is the sim AI'); }

const ds = L.decks('pro20'), pick = ['3-PRO-1', '7-PRO-1', '11-PRO-1', '15-PRO-1', '19-PRO-1'].map(id => ds.find(d => d.id === id)).filter(Boolean);
ok(pick.length === 5, 'the bench reads 5 PRO-1 reference decks (' + pick.map(d => d.id).join(', ') + ')');
const sig = g => E.boardSignature(g.P) + '|' + [1, 2].map(p => [g.P[p].hq.hp, g.P[p].lumber || 0, g.P[p].hand.map(h => h.defId).join('.')].join(',')).join('|');

// (2) a play-out leaves the real fight alone
{ const ctx = L.mirrorCtx(pick[1]); let checked = 0, same = true;
  L.playSeats(ctx, L.seedOf(ctx, 0), 3, 2, { turn(p, g) {
    if (p !== 1 || g.r < 3 || checked >= 3) return false; const E1 = g.engine, P = g.P, pl = P[1];
    const hc = pl.hand.find(h => E1.canPlay(pl, h.defId, h.uid) && !(ctx.defs[h.defId] || {}).cardType), sl = E1.legalSlots(pl)[0]; if (!hc || sl == null) return false;
    const before = JSON.stringify(P) + JSON.stringify(E1.aiSimState());
    const v = E1.aiSimPlayOut(P, 1, { uid: hc.uid, sl }); checked++;
    if (JSON.stringify(P) + JSON.stringify(E1.aiSimState()) !== before) same = false;
    if (typeof v !== 'number') same = false; return false; } });
  ok(checked === 3 && same, 'three play-outs (rounds 3+) gave a number and left the board and the round state as they were');
  // the dice: the engine's rnd is not called by a play-out (a counting rnd around a fresh engine)
  let calls = 0; const base = E.mulberry32(7), rnd = () => { calls++; return base(); };
  const eng = E.makeSimEngine(ctx.defs, rnd, { recordEvents: false, battleMode: ctx.mode, rules: ctx.rules, aiAim: true, aiLevel: 3 }), sideOf = id => id === 1 ? 'A' : 'B', st = {};
  const P = { 1: eng.newPlayer(1, ctx.mine, ctx.myCastle), 2: eng.newPlayer(2, ctx.mine, ctx.myCastle) }; eng.draw(P[1], 4, 'A', st, null); eng.draw(P[2], 4, 'B', st, null);
  eng.aiTakeTurn(P, sideOf, 2, st, null); const hc = P[1].hand.find(h => eng.canPlay(P[1], h.defId, h.uid) && !(ctx.defs[h.defId] || {}).cardType);
  const c0 = calls, v = hc ? eng.aiSimPlayOut(P, 1, { uid: hc.uid, sl: eng.legalSlots(P[1])[0] }) : null;
  ok(hc && typeof v === 'number' && calls === c0, 'a play-out never calls the engine\'s rnd (its side engine has its own dice)'); }

// (3) deterministic
{ const ctx = L.mirrorCtx(pick[2]), a = L.playSeats(ctx, L.seedOf(ctx, 1), 3, 3), b = L.playSeats(ctx, L.seedOf(ctx, 1), 3, 3);
  ok(sig(a.g) === sig(b.g) && a.rounds === b.rounds && a.res === b.res, 'the same seed plays the same level-3 game twice (' + a.rounds + ' rounds)'); }

// (4) it does something: it looks ahead, and on level 2's own states it picks differently some of the time
{ let looks = 0, playouts = 0, states = 0, differ = 0, score = 0, games = 0, ms2 = 0, ms3 = 0;
  for (const d of pick) { const ctx = L.mirrorCtx(d);
    for (let k = 0; k < 2; k++) for (const seat of [1, 2]) {
      const r = L.playSeats(ctx, L.seedOf(ctx, k), seat === 1 ? 3 : 2, seat === 1 ? 2 : 3, { after(p, g, lv) { if (lv === 3) { const s = g.engine.aiSimParams(); looks = s.looks; playouts = s.playouts; } } });
      games++; score += seat === 1 ? r.res : 1 - r.res; ms3 += r.ms[seat]; ms2 += r.ms[3 - seat]; } }
  // the same decision by both levels: level 2 plays the game, and at each seat-1 turn from round 3 a level-3 copy of the state (a replay) picks
  for (const d of ds.filter(x => /PRO-1$/.test(x.id))) { if (differ >= 2 && states >= 14) break; // 2026-12-31 (TESTDEBT13): deck after deck, not the first one's 7 turns (they agree in 5 of 6 turns: 43 of 259 differed over the 20 decks)
  const ctx = L.mirrorCtx(d), seed = L.seedOf(ctx, 0), O = L.O, gm = L.game(), spec = { level: 1, ai: 2, beeTank: false };
  const pickAt = (lv, kk) => { let n = 0, out = null; O.playGame(gm, spec, ctx, ctx.mine, true, seed, null, { turn(p, g) { if (p !== 1) return false; if (n++ !== kk) return false;
    const before = new Set(g.P[1].hand.map(h => h.uid)); g.engine.setAiLevel(lv); g.engine.aiTakeTurn(g.P, g.sideOf, 1, g.st, null); out = g.r + ':' + g.P[1].hand.map(h => h.uid).join('.') + '|' + E.boardSignature(g.P); return true; }, stop: () => out != null }); return out; };
  for (let kk = 1; kk < 8; kk++) { const a = pickAt(2, kk), b = pickAt(3, kk); if (a == null || b == null) break; states++; if (a !== b) differ++; } }
  console.log(`     20 mirrors: level 3 scored ${(score / games * 100).toFixed(1)}% vs level 2 (a smoke sample; the measure is the bench's 2,000), ${looks} looks / ${playouts} play-outs in the last game; AI time ${(ms3 / games).toFixed(0)} vs ${(ms2 / games).toFixed(0)} ms a game`);
  ok(looks > 0 && playouts >= 2 * looks, 'it looks ahead (' + looks + ' looks, ' + playouts + ' play-outs in a game)');
  ok(states >= 14 && differ >= 2, `on level 2's own states it picks differently some of the time (${differ} of ${states} turns)`); }

// (5) a card sample: no crash, no stall (4 copies + a plain filler deck, mirrored, level 3 both seats and vs level 2)
{ const gm = L.game(), defs = gm.G.referenceBaseDefs(), castle = { id: 'castle', name: 'Bramble', icon: '🏰', health: 15, rarity: 'common', archetypes: ['Castle'], effects: {} };
  const ids = ['wolf-spider-mother', 'siege-rhino', 'kittiwake-flock', 'cypress-root-lurker', 'mudpuppy', 'howler-monkey', 'skull-vulture', 'mosquito-cloud', 'hollow-belly-rat', 'quarry-mole'].filter(id => defs[id]);
  const filler = ['ant-scout', 'meadow-frog', 'hedgerow-shrew', 'cottontail'].filter(id => defs[id]); let bad = [], slow = 0;
  ids.forEach(id => { const deck = { [id]: 4 }; filler.forEach(f => { deck[f] = (deck[f] || 0) + 4; });
    const ctx = { en: { kind: 'mirror' }, defs, rules: { phase: 'cycle', aiGuardLethal: true }, mode: gm.G.CONQUEST_DEFAULT_MODE || 'open', cpu: 3, myCastle: castle, mineCache: new Map(), seedBase: L.fnv('ai2test|' + id), mine: deck, oppMine: deck };
    try { const t = Date.now(); L.playSeats(ctx, L.seedOf(ctx, 0), 3, 3); L.playSeats(ctx, L.seedOf(ctx, 1), 3, 2); if (Date.now() - t > 20000) slow++; } catch (e) { bad.push(id + ': ' + e.message); } });
  ok(ids.length >= 8 && !bad.length && !slow, `${ids.length} cards (Brood, Pounce, Guardian, Strangle, Carnage ...) play level-3 games without a crash or a stall` + (bad.length ? ': ' + bad.join('; ') : '')); }

console.log(fails ? `ai2-2026-12-24: ${fails} FAILED` : 'ai2-2026-12-24: all passed');
process.exit(fails ? 1 : 0);
