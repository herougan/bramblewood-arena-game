'use strict';
// AI2 (2026-12-24): the sim AI's bench, shared setup. Reference decks: the PRO-1 deck of each main map 1-20 (canonical/pro-skirmishes.json,
// the deck optimizer's best deck there), each played as a mirror (the same deck on both seats) under its PRO fight's field, Level 1, the
// home bramble (15), no leaders: the PRO tool's own head-to-head (tools/opt/pro_skirmishes.js makeH2H). One game: deckopt's playGame loop,
// each seat's turn at its own CPU level (setAiLevel before aiTakeTurn), the time of each seat's turns kept apart.
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const O = require(path.join(ROOT, 'tools', 'opt', 'deckopt.js'));
const fnv = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
let GM = null;
const game = () => GM || (GM = O.loadGame(ROOT));

// the decks: 'pro20' (PRO-1 of Maps 1-20, the headline set), 'bpro20' (BPRO-1 of the same maps, a second set), 'late' (PRO-1 of Maps 21+)
function decks(set) {
  const P = require(path.join(ROOT, 'canonical', 'pro-skirmishes.json')).maps, out = [];
  Object.keys(P).forEach(mid => { const m = P[mid], main = list => (list || []).filter(e => /^\d+-B?PRO-\d+$/.test(e.id));
    const pick = set === 'bpro20' ? main(m.bpro)[0] : main(m.pro)[0]; if (!pick) return;
    const inSet = set === 'late' ? m.map >= 21 : m.map >= 1 && m.map <= 20; if (!inSet) return;
    out.push({ id: pick.id, mapId: mid, mapNo: m.map, rules: Object.assign({}, (m.field && m.field.rules) || {}), deck: pick.deck }); });
  return out.sort((a, b) => a.mapNo - b.mapNo);
}
// a mirror context of one deck (makeH2H's probe node: a skirmish of the map with the PRO field's rules)
function mirrorCtx(d) {
  const G = game().G, node = { key: 'ai2-' + d.id, kind: 'skirmish', name: d.id, pro: true, deck: {}, enemyLevel: 1, leaders: [], rules: Object.assign({}, d.rules) };
  G.NODE_MAP_HINT.set(node, d.mapId);
  const c = G.referenceFightSetup(d.mapId, node, { deck: {}, level: 1 });
  const ctx = { en: { kind: 'mirror' }, defs: c.defs, rules: c.rules, mode: c.mode, cpu: c.cpu, sc: c.sc, setup: c.setup, myCastle: c.myCastle, node, mineCache: new Map(), seedBase: fnv('ai2|' + d.id) };
  ctx.mine = ctx.oppMine = O.mineFor(game(), ctx.defs, d.deck, 1);
  return ctx;
}
// One game: seat 1 plays at lv1, seat 2 at lv2 (CPU levels, 3 = the sim AI). hooks: deckopt's (turn returning true = handled; stop).
// Returns {res: 1 seat 1 won / 0 lost / 0.5 draw, rounds, ms: {1, 2} the seats' turn time, turns: {1, 2}}.
function playSeats(ctx, seed, lv1, lv2, hooks, simParams) {
  const gm = game(), ms = { 1: 0, 2: 0 }, turns = { 1: 0, 2: 0 }, lv = { 1: lv1, 2: lv2 }, g0 = process.hrtime.bigint(); let tuned = !simParams;
  const spec = { level: 1, ai: lv1, beeTank: false };
  const g = O.playGame(gm, spec, ctx, ctx.mine, true, seed, null, {
    turn(p, gg) { if (!tuned) { tuned = true; gg.engine.aiSimParams(simParams); } if (hooks && hooks.turn && hooks.turn(p, gg, lv[p])) return true;
      const t0 = process.hrtime.bigint(); gg.engine.setAiLevel(lv[p]); gg.engine.aiTakeTurn(gg.P, gg.sideOf, p, gg.st, null);
      ms[p] += Number(process.hrtime.bigint() - t0) / 1e6; turns[p]++; if (hooks && hooks.after) hooks.after(p, gg, lv[p]); return true; },
    stop: gg => !!(hooks && hooks.stop && hooks.stop(gg)) });
  const a = g.P[1].hq.hp <= 0, b = g.P[2].hq.hp <= 0;
  return { res: a && !b ? 0 : b && !a ? 1 : 0.5, rounds: g.r, ms, turns, g, msGame: Number(process.hrtime.bigint() - g0) / 1e6 };
}
// game pair k of a deck: the same engine seed twice, the measured level on seat 1, then on seat 2
const seedOf = (ctx, k) => (ctx.seedBase + Math.imul(k + 1, 2654435761)) >>> 0;
const wilson = (p, n, z = 1.96) => { if (!n) return [0, 1]; const d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d; return [c - h, c + h]; };
module.exports = { ROOT, O, fnv, game, decks, mirrorCtx, playSeats, seedOf, wilson };
