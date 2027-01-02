// 2026-12-24 (package EXPASYNC4-SIM; docs/design/expedition-async-2026-12-24.md section 6): a v 4 Expedition fight, headless, on the real engine.
// Your army and the foe's (a snapshot's fighting state, or the day's road boss) as their Level 10 copies with every run add-on (patches, artefacts,
// Forge, Tech: the page's expeditionArmyDeck), each leader in reserve beside them (summoned as a Leader, as a player's leader plan does), both
// brambles at pending.hp + each side's own Health effects (fightMods(side).hp), less the other side's "foe bramble weaker" share; each side's Shield,
// Armour, Lumber, opening cards and perk artefacts, the other side's smaller hand. The field: the round's road map (EX.RD.ROAD by act; the boss: its
// own node) plus both sides' fields; a Day field against a Night field cancels out (EXA-3). The engine's CPU plays both sides: level 2 by default
// (the game's CPU), AI_LEVEL_SIM 3 as an option (the pilot edge, RANK1-6). Returns {res: true | false | 'draw', facts: fightFacts(...)} for
// R.fightDone, plus the fight's length. Deterministic: the engine's rng is mulberry32 of (pending.seed, foe, opts.seed).
//   const F = require('./fight.js');  F.fight(ctx, run, {aiA: 3, aiB: 2})
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const R = require(path.join(ROOT, 'bramblewood-rogue.js')), Gh = require(path.join(ROOT, 'bramblewood-ghosts.js'));
globalThis.BramblewoodRogue = R; globalThis.BramblewoodGhosts = Gh; // the page's globals, read by expeditionArmyDeck inside lib_bramble
const B = require(path.join(ROOT, 'tools/lib_bramble.js')), G = B.G, E = B.E;

const MODE = /const CONQUEST_DEFAULT_MODE = '(\w+)'/.exec(B.src)[1]; // the road's battle mode ('open'), as the page's expeditionFightSetup plays
const LEVEL = 10; // owner 12-24 16:17: "All cards are their lvl 10 forms" (EXA-19)
// A side as the model reads it: a run, or a snapshot's fighting state (R.SNAP_KEYS) with no levels.
function sideOf(x, round){ return {v: R.ROUND_V, round, army: Object.assign({}, x.army || {}), patches: x.patches || {}, relics: x.relics || [], field: x.field || [], fx: x.fx || [],
  br: x.br || {}, hp: Number.isFinite(x.hp) ? x.hp : R.EX.HP, maxHp: Number.isFinite(x.maxHp) ? x.maxHp : R.EX.HP, rest: x.rest | 0, twist: x.twist || null, leader: x.leader || null, boons: [], levels: {}}; }
// A side's deck: '<id>~rg10' copies (expeditionArmyDeck) renamed with tag so the two sides' copies never share an id; the leader's copy apart.
function deckOf(s, tag, ov){
  const army = Object.assign({}, s.army); if(s.leader && G.referenceBaseDefs()[s.leader]) army[s.leader] = (army[s.leader] || 0) + 1;
  const levels = {}; Object.keys(army).forEach(id=> levels[id] = LEVEL);
  const tmp = {}, raw = G.expeditionArmyDeck(Object.assign({}, s, {army, levels}), G.referenceBaseDefs(), tmp), deck = {}; let leader = null;
  Object.keys(raw).sort().forEach(did=>{ const id = did + tag, d = tmp[did]; ov[id] = Object.assign({}, d, {id});
    if(d.derivedFrom === s.leader && !leader){ leader = id; if(raw[did] > 1) deck[id] = raw[did] - 1; } else deck[id] = raw[did]; });
  return {deck, leader};
}
// The fight's rules: the road's (or the boss node's), both sides' symmetric fields (Clear, Calm, Tide), the phase (Day against Night: neither), each side's field kinds.
function rulesOf(base, a, b){
  const fxs = s=> R.fxList(s), strip = f=>{ const o = Object.assign({}, f); delete o.fk; delete o.phase; delete o.army; return o; };
  const r = R.fieldRules(base, {relics: [], field: [], fx: fxs(a).concat(b ? fxs(b) : []).map(strip)});
  const ph = s=> fxs(s).filter(f=> f.phase).map(f=> f.phase).pop(), pa = ph(a), pb = b ? ph(b) : undefined, p = pa && pb && pa !== pb ? null : pa || pb;
  if(p && !r.crushingDepths) r.phase = p;
  const kA = R.fieldRules({}, a).fieldKinds || [], kB = b ? (R.fieldRules({fieldKindsHome: 'A'}, b).fieldKinds || []).map(e=> Object.assign({}, e, {id: e.id + 'Foe'})) : [];
  if(kA.length || kB.length) r.fieldKinds = [].concat(r.fieldKinds || [], kA, kB); // yours on side A, theirs on side B (fieldKindsHome unset: home is B)
  return r;
}
const roadMap = n=> B.MAPS.filter(x=> !x.sub)[n]; // ctx.road's numbering (tools/rogue/sim.js)
// One fight of run's waiting match. opts: {aiA, aiB (2), seed (0), boss: {level: LEVEL | 'road'}}.
function setup(ctx, run, opts){
  opts = opts || {}; const p = run.pending; if(!p || p.k !== 'fight' || !p.foe) throw new Error('no foe waits');
  G.resetOverlay(); const ov = G.overlay(), me = sideOf(run, run.round), fmA = R.fightMods(me);
  const A = deckOf(me, '', ov), boss = p.kind === 'boss' && !p.foe.army, wild = R.isWilds(run); // EXMODES (2027-01-01): a Wilds foe, its bosses too, is a side like a rival's
  let foe = null, Bd, fmB = {arm: 0, sh: 0, lumber: 0, draw: 0, foeHp: 0, foeHand: 0, hp: 0}, rules, mode = MODE, hqB = {}, node = null, cpuB = opts.aiB == null ? 2 : opts.aiB;
  if(boss){ const m = G.CONQUEST_MAPS.find(x=> x.id === p.foe.id); node = m && m.nodes.find(n=> n.key === p.foe.node); if(!node) throw new Error('no boss node ' + JSON.stringify(p.foe));
    G.NODE_MAP_HINT.set(node, m.id); G.setGrantMap(G.prepareLeaderGrants(node)); const s = {2: {hq: {}}}; G.applySkirmishSetup(s, node); hqB = s[2].hq;
    const lv = (opts.boss && opts.boss.level) || LEVEL;
    if(lv === 'road'){ Bd = {deck: G.levelledEnemyDeck(node, node.deck || {}), leader: null, reserve: s[2].reserveLeaders || null, openingExtra: s[2].openingExtra}; }
    else { const lead = id=> deckOf(sideOf({leader: (G.getCardDefs()[id] || {}).derivedFrom || id}), '~boss', ov).leader || id; // its leaders at Level 10 too
      Bd = {deck: deckOf(sideOf({army: node.deck || {}}), '~boss', ov).deck, leader: null, reserve: (s[2].reserveLeaders || []).map(lead), openingExtra: s[2].openingExtra}; }
    rules = rulesOf(G.fightRules(m.id, node), me, null); if(node.battleMode && node.battleMode !== 'gladiator') mode = node.battleMode; }
  else { foe = sideOf(p.foe, run.round); fmB = R.fightMods(foe); const d = deckOf(foe, '~fo', ov); Bd = {deck: d.deck, leader: d.leader, reserve: d.leader ? [d.leader] : null};
    const m = roadMap(p.map); rules = R.skyRules(rulesOf(m ? G.fightRules(m.id, {key: 'expedition', kind: 'skirmish'}) : {}, me, foe), p.sky); /* EXLUPUS1 */ if(p.foe.rule) rules.bossGimmick = p.foe.rule; }
  const hpOf = (fm, other)=> Math.max(1, Math.round((p.hp + (fm.hp || 0)) * (1 - Math.min(R.EX.FOE_HP_CAP, other.foeHp || 0) / 100)));
  const castle = hp=> Object.assign({}, B.CHARACTER_DEFS.castle || {id: 'castle', name: 'Bramble'}, {health: hp, effects: {}});
  return {A, B: Bd, fmA, fmB, me, foe, rules, mode, hqB, node, boss, cpuA: opts.aiA == null ? 2 : opts.aiA, cpuB, hpA: wild ? run.maxHp : hpOf(fmA, fmB), hpNow: wild ? run.hp : null, hpB: wild ? hpOf({}, fmA) : boss ? hpOf(fmB, fmA) : R.aidIn(p.foe, opts.aid, hpOf(fmB, fmA), ov[Bd.leader]), castle,
    first: R.coinOf(p), // EXLOOK2 (2026-12-30): who strikes first in round 1; opts.aid: a league's bots stand in for players' decks (EX.L5.AID)
    seed: ((p.seed >>> 0) ^ Gh.hashStr(String(boss ? 'boss' : p.foe.owner || 'foe') + '|' + (opts.seed || 0))) >>> 0};
}
// Both sides dealt: the first hands are the match's own (BOAST1: firstHand reads them before it is fought).
function deal(f){
  const defs = G.getCardDefs(), events = [], stats = {};
  const engine = E.makeSimEngine(defs, Gh.mulberry32(f.seed), {recordEvents: true, battleMode: f.mode, rules: f.rules, aiAim: true, aiLevel: f.cpuB});
  const P = {1: engine.newPlayer(1, f.A.deck, f.castle(f.hpA)), 2: engine.newPlayer(2, f.B.deck, f.castle(f.hpB))}, side = id=> id === 1 ? 'A' : 'B';
  if(f.hpNow != null) P[1].hq.hp = Math.min(P[1].hq.maxHp, f.hpNow); // the bramble as the last fight left it
  if(f.boss){ Object.assign(P[2].hq, f.hqB); if(f.hqB.shieldLayers) P[2].hq.shieldLayers = f.hqB.shieldLayers.slice(); if(f.B.openingExtra) P[2].openingExtra = f.B.openingExtra; P[2].loopCards = []; }
  [[1, f.A, f.fmA, f.fmB, f.me], [2, f.B, f.fmB, f.fmA, f.foe]].forEach(([id, d, fm, other, s])=>{ const pl = P[id];
    if(d.leader){ pl.reserveLeaders = [d.leader]; pl.leaderPlan = true; } else if(d.reserve && d.reserve.length) pl.reserveLeaders = d.reserve.slice();
    if(fm.arm) pl.hqArmor = (pl.hqArmor || 0) + fm.arm; if(fm.sh){ pl.hq.shield = (pl.hq.shield || 0) + fm.sh; pl.hq.maxShield = Math.max(pl.hq.maxShield || 0, pl.hq.shield); }
    if(fm.lumber) pl.lumber = (pl.lumber || 0) + fm.lumber;
    engine.draw(pl, Math.max(1, 3 + (fm.draw || 0) - (other.foeHand || 0)), side(id), stats, events);
    if(s) G.applyPerkRanks(R.relicRanks(s), engine, pl, stats); });
  if(f.boss && f.node.rules && f.node.rules.actions > 1 && engine.applySecondPlayerBonus) engine.applySecondPlayerBonus(P[2], 'B', stats, events);
  return {engine, P, side, events, stats};
}
const baseId = id=> (G.getCardDefs()[id] || {}).derivedFrom || id;
function firstHand(ctx, run, opts){ const f = setup(ctx, run, opts), hand = deal(f).P[2].hand.map(c=> baseId(c.defId || c.id || c)), deck = {}; Object.keys(f.B.deck).forEach(id=>{ const k = baseId(id); deck[k] = (deck[k] || 0) + f.B.deck[id]; }); return {hand, deck}; }
function fight(ctx, run, opts){
  const f = setup(ctx, run, opts), {engine, P, side, events, stats} = deal(f);
  [1, 2].forEach(id=>{ const n = R.boastShield(run.pending, id); if(n){ P[id].hq.shield = (P[id].hq.shield || 0) + n; P[id].hq.maxShield = Math.max(P[id].hq.maxShield || 0, P[id].hq.shield); } }); // BOAST1
  engine.setCoin(f.first); // EXLOOK2 (2026-12-30): the run's coin flip, then in turns (was: the foe first, always)
  const hp0 = P[1].hq.hp; let r = 1, over = false, lastSig = null, stalled = 0;
  for(; r <= E.DRAW_ROUND_CAP && !over; r++){
    engine.setSuddenDeath(r >= E.SUDDEN_DEATH_ROUND, r >= E.SUDDEN_DEATH_CASTLE_ROUND ? 2 : 1);
    [1, 2].forEach(id=>{ P[id].playedThisTurn = false; P[id].discardUsedThisTurn = false; });
    events.push({type: 'roundStart', round: r}); if(r > 1) engine.roundStart(P, r, side, stats, events);
    engine.setAiLevel(f.cpuA); engine.aiTakeTurn(P, side, 1, stats, events);
    engine.setAiLevel(f.cpuB); engine.aiTakeTurn(P, side, 2, stats, events);
    over = engine.resolveCombat(P, side, stats, events, r % 2 ? f.first : 3 - f.first); if(over) break;
    const sig = E.boardSignature(P); stalled = (sig === lastSig && E.noActionsLeft(P)) ? stalled + 1 : 0; lastSig = sig; if(stalled >= 2 && r >= E.STALL_DRAW_FROM_ROUND) break;
    engine.draw(P[1], 1, 'A', stats, events); engine.draw(P[2], 1, 'B', stats, events);
  }
  const a = P[1].hq.hp <= 0, b = P[2].hq.hp <= 0, res = over && b && !a ? true : over && a && !b ? false : 'draw';
  const alive = [...P[1].row.left, ...P[1].row.center, ...P[1].row.right].filter(c=> c && !c.gap && c.kind !== 'hq' && (c.hp == null || c.hp > 0)).length;
  const led = id=> !!(id === 1 ? f.A.leader : f.B.leader) && !(P[id].reserveLeaders || []).length; // the leader came out
  return {res, hp: Math.max(0, P[1].hq.hp), facts: R.fightFacts(events, 'A', {alive, hqLost: Math.max(0, hp0 - Math.max(0, P[1].hq.hp))}), rounds: Math.min(r, E.DRAW_ROUND_CAP), hpA: f.hpA, hpB: f.hpB, cpuA: f.cpuA, cpuB: f.cpuB, led: [led(1), led(2)]};
}
module.exports = {fight, firstHand, setup, rulesOf, deckOf, sideOf, LEVEL};
