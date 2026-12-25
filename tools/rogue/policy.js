// 2026-12-25 (package LABDOD1-SIM; owner 12-25 03:12 "what is DoD for lab? ... Balance testing. AI"): the Expedition bots' pick policy for v 4 runs.
// One step ahead: every answer the run may give now (a card or pass, an artefact, a boon, each activity option on each card it may take, Walk on,
// Rest, a Shop buy, a Merge) is tried on a copy of the run, and the copy with the best state value wins. The value (val) reads the run as a fight
// will: the army's Level 10 copies with every add-on (G.expeditionArmyDeck, the page's own), the bramble's Health above or below 50 (never under
// 14 + round), the per-fight effects (Armour, Shield, Lumber, opening cards, the foe's bramble and hand, field kinds), the run-long ones (picks,
// options, prices) and Shells. The leader stays the model's seeded pick (EXPLEAD1 evened the leaders, EXA-35 / EXA-36).
//   const P = require('./policy.js');  P.answer(ctx, run)  (true when it answered; as R.botAnswer)   P.choices(ctx, run) -> [{c, v}] best first
//   league(cx, day, n, fight, {answer: P.answer})  (tools/rogue/sim.js)
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const R = require(path.join(ROOT, 'bramblewood-rogue.js')), Gh = require(path.join(ROOT, 'bramblewood-ghosts.js'));
globalThis.BramblewoodRogue = R; globalThis.BramblewoodGhosts = Gh; // the page's globals, read by expeditionArmyDeck inside lib_bramble
const B = require(path.join(ROOT, 'tools/lib_bramble.js')), G = B.G;

// The weights (deck points: a fight deals about D cards, so up to D copies count in full, more share D; a power point is about one Attack). Picked by
// head-to-head leagues (tools/rogue/labdod.js ai --a / --b, days 720-732, 72 seeds each): D 11 beat D 14 (55% of 149 matches, +1.0 wins a seed: a thin
// army of the best cards, the picks passed for Shells), 'linear' beat 'product' (55% of 229), HW 0.35 beat 1.0 (57% of 218). HW a point of bramble Health in every fight
// to come, SW a Shell (up to SHELLS, a third after), REM the fights a one-fight gift is shared over, FLOOR a step of the army floor, MERGE the least a Merge
// must add, AHEAD the rounds ahead the 14-floor is read at (Health under the floor starts to count once the round lifts it). FORM 'product': a unit's
// body is 2 x sqrt((Attack + 0.5) x (Health + 2.5 x Armour)), so a wall with no Attack or a glass cannon count less than both ('linear': Attack + 0.45 Health).
const W = {D: 11, HW: 0.35, SW: 0.03, SHELLS: 120, REM: 4, FLOOR: 0.3, MERGE: 0.2, AHEAD: 2, FORM: 'linear'};
// A skill's worth on a card: a number per point, true once; twinStrike is worth part of the card's Attack; any other effect 1.5 (as Gh.cardPower).
const KW = {armor: 1.3, thorns: 0.5, poison: 1.0, bleed: 0.8, regen: 0.8, shield: 0.5, flying: 1.5, evasive: 1.5, reach: 0.6, guardian: 0.8, endurance: 1.0};
function effVal(e, atk){ let v = 0;
  Object.keys(e || {}).forEach(k=>{ const x = e[k]; if(x == null || x === false || x === 0) return;
    if(k === 'triggers') v += 1.5 * (Array.isArray(x) ? x.length : 1);
    else if(k === 'twinStrike') v += 0.8 * atk;
    else if(KW[k] != null) v += KW[k] * (typeof x === 'number' ? x : 1);
    else v += 1.5; });
  return v; }
// A card's Level 10 form, bare (no run add-ons), once per id.
const BASE = new Map();
function base10(id){
  if(BASE.has(id)) return BASE.get(id);
  const tmp = {}, raw = G.expeditionArmyDeck({v: R.ROUND_V, army: {[id]: 1}, levels: {}, patches: {}, relics: [], field: [], fx: []}, G.referenceBaseDefs(), tmp), did = Object.keys(raw)[0], d = did && tmp[did];
  const b = d ? {atk: Number(d.attack) || 0, hp: Number(d.health) || 0, eff: d.effects || {}, cost: Number(d.cost) || 0, wait: Number(d.wait) || 0, unit: d.attack != null || d.health != null} : null;
  BASE.set(id, b); return b; }
// One copy's power in this run: its Level 10 stats and skills with the run's patches, artefacts, Forge, Tech (as expeditionArmyDeck adds them).
function power(run, id){
  const b = base10(id); if(!b) return 0;
  const p = (run.patches || {})[id] || {}, m = R.cardMods(G.referenceBaseDefs(), run, id), eff = R.mergeEffects(Object.assign({}, b.eff, p.add || {}), m);
  const atk = b.unit ? Math.max(0, b.atk + (p.atk || 0) + m.atk) : 0, hp = b.unit ? Math.max(1, b.hp + (p.hp || 0) + m.hp) : 0;
  if(W.FORM === 'product' && b.unit){ const arm = Number(eff.armor) || 0, rest = effVal(Object.assign({}, eff, {armor: 0}), atk);
    return (2 * Math.sqrt((atk + 0.5) * (hp + 2.5 * arm)) + rest) / (1 + 0.3 * b.wait) - 0.6 * b.cost; }
  return (atk + 0.45 * hp + effVal(eff, atk)) / (1 + 0.3 * b.wait) - 0.6 * b.cost; }
// The army: a fight deals about D cards, so every copy counts up to D copies, and beyond that the copies share D (the mean copy's power times D).
function deckVal(run){ let n = 0, s = 0; Object.keys(run.army).forEach(id=>{ const c = run.army[id] | 0; n += c; s += c * power(run, id); }); return n ? s * Math.min(1, W.D / n) : 0; }
// Field kinds: the army's share that each helps (fieldRules lays each kind once).
function share(run, k){ let n = 0, t = 0; Object.keys(run.army).forEach(id=>{ const c = run.army[id] | 0, e = Object.assign({}, (base10(id) || {}).eff, R.cardMods(G.referenceBaseDefs(), run, id).add); t += c; if(e[k]) n += c; }); return t ? n / t : 0; }
const FKV = {mend: ()=> 2.5, hardy: ()=> W.D * 0.45, armour: ()=> W.D * KW.armor, tithe: ()=> 2, guards: run=> W.D * KW.armor * share(run, 'guardian'), raptors: run=> W.D * share(run, 'flying'),
  chill: ()=> 4, sting: ()=> 3, wetFoe: ()=> 0.5};
const fightHp = r=> Math.min(R.EX.RD.HP[1], R.EX.RD.HP[0] + r);
// The Wildpaths perk artefacts (no fx; applyPerkRanks lays them in the fight at PERK_TOP's rank), by what each perk does.
const PERKV = {r1: ()=> W.HW * 6, r2: ()=> 1.3, r3: ()=> 1.5, r4: run=> W.D * 0.45 * 4 * share(run, 'guardian'), r5: ()=> 2, r6: ()=> 2, r7: ()=> 4,
  t1: ()=> 4, t2: ()=> 1, t3: run=> 1 + 4 * share(run, 'bleed'), t4: ()=> 3, t5: run=> 1 + 4 * share(run, 'arrow'), t6: ()=> 0.5, t7: ()=> 3,
  b1: ()=> 6, b2: ()=> 2.5, b4: ()=> 1, b5: ()=> 0.5, b6: ()=> 1.5, b7: ()=> 2};
const shellVal = n=> W.SW * Math.min(n, W.SHELLS) + W.SW / 3 * Math.max(0, n - W.SHELLS); // a hoard past what a Shop visit spends is worth less
const noDrill = P=>{ const out = {}; Object.keys(P).forEach(id=>{ out[id] = Object.assign({}, P[id]); delete out[id].drill; }); return out; };
// The run's value now (higher is better).
function val(run){
  const r = (run.round || 1) + W.AHEAD, low = R.EX.RD.HP[0] - fightHp(r), off = Math.max(low, run.hp - R.EX.HP), rest = Math.max(low, run.hp - R.EX.HP + (run.rest | 0)) - off;
  const L = R.fxList(run), sum = k=> L.reduce((a, f)=> a + (Number(f[k]) || 0), 0), fm = R.fightMods(run), br = R.brOf(run), kinds = new Set();
  L.forEach(f=> [].concat(f.fk || []).forEach(k=>{ if(FKV[k]) kinds.add(k); }));
  // 2026-12-25 (EXRULES1): a Campfire's Drill lasts one match, so its share of the army counts as Rest's does (over REM fights)
  const dv = deckVal(run), drilled = Object.keys(run.patches || {}).some(id=> run.patches[id].drill), dr = drilled ? dv - deckVal(Object.assign({}, run, {patches: noDrill(run.patches)})) : 0;
  let v = dv - dr + dr / W.REM + W.HW * off + W.HW * rest / W.REM + shellVal(run.shells) - W.FLOOR * (run.floor - R.EX.MIN_FLOOR);
  v += 4 * fm.arm + W.HW * fm.sh + 3 * fm.lumber + 2.5 * fm.draw + 2.5 * fm.foeHand + W.HW * fightHp(r) * fm.foeHp / 100;
  v += 1.5 * sum('picks') + 0.05 * Math.min(R.EX.PRICE_CAP, sum('price')) + 3 * W.SW * sum('winShells') + 2 * W.SW * sum('skip') + 0.05 * (sum('winHeal') + br.mend)
    + W.HW * sum('rest') / W.REM / 2 + 1.2 * sum('options') + 0.1 * sum('scout');
  ['phase', 'clear', 'calm', 'tide'].forEach(k=>{ if(L.some(f=> f[k])) v += 0.3; });
  kinds.forEach(k=> v += FKV[k](run));
  (run.relics || []).forEach(id=>{ if(PERKV[id]) v += PERKV[id](run); });
  return v; }

// Every answer the run may give now (merges apart), each as the model takes it.
function options(ctx, run){
  const p = run.pending, out = []; if(run.over || !p || p.k === 'fight') return out;
  if(p.k === 'steps'){ const s = p.steps[0]; s.o.forEach((x, i)=> out.push({pick: i})); out.push({skip: true}); }
  else if(p.k === 'act' || p.k === 'camp'){
    if(p.k === 'camp') out.push({pick: 'rest'});
    (p.o || []).forEach((o, i)=>{ if(!R.optOk(ctx, run, o)) return; const need = R.OPT[o.id] ? R.OPT[o.id].need : 0, key = p.k === 'camp' ? o.id : i;
      if(need === 0) out.push({pick: key});
      else if(need === 1) R.optTargets(ctx, run, o, 0).forEach(id=> out.push({pick: key, card: id}));
      else { const top = R.optTargets(ctx, run, o, 1).sort((a, b)=> power(run, b) - power(run, a) || (a < b ? -1 : 1)).slice(0, 3);
        R.optTargets(ctx, run, o, 0).forEach(a=> top.filter(b=> b !== a).forEach(b=> out.push({pick: key, cards: [a, b]}))); } });
    if(p.k === 'act') out.push({leave: true}); }
  else if(p.k === 'shop'){ p.stock.forEach((it, i)=>{ if(p.sold.includes(i) || it.price > run.shells) return;
      if(it.t === 'trim') Object.keys(run.army).sort().forEach(id=> out.push({buy: i, card: id})); else out.push({buy: i}); });
    out.push({leave: true}); }
  else if(p.k === 'start'){ const v0 = val(run), one = p.o.map(id=>{ const c = JSON.parse(JSON.stringify(run)); c.army[id] = (c.army[id] || 0) + 1; return [id, val(c) - v0]; })
      .sort((a, b)=> b[1] - a[1] || (a[0] < b[0] ? -1 : 1)); out.push({cards: one.slice(0, R.EX.START.PICK).map(x=> x[0])}); }
  else if(p.k === 'end') out.push({pick: 'rest'});
  return out; }
// The answers with the value each leaves, best first (ties: the order above, so a run always answers the same).
function choices(ctx, run){
  const out = []; options(ctx, run).forEach((c, k)=>{ const x = JSON.parse(JSON.stringify(run)); if(R.choose(ctx, x, c, 0)) out.push({c, v: val(x), k}); });
  return out.sort((a, b)=> b.v - a.v || a.k - b.k); }
// The best Merge now, when it adds at least W.MERGE (at any stop but a fight; the stop stays open).
function bestMerge(ctx, run){
  const p = run.pending; if(run.over || !p || p.k === 'fight' || p.k === 'leader' || p.k === 'start') return null;
  const v0 = val(run); let best = null;
  Object.keys(run.army).sort().forEach(id=>{ if(run.army[id] < 2) return; const x = JSON.parse(JSON.stringify(run)); if(!R.choose(ctx, x, {merge: id}, 0)) return;
    const d = val(x) - v0; if(d >= W.MERGE && (!best || d > best.d)) best = {id, d}; });
  return best; }
// Answer one step (as R.botAnswer): a Merge worth it first, else the best answer; the leader is the model's seeded pick.
function answer(ctx, run){
  const p = run.pending; if(run.over || !p || p.k === 'fight') return false;
  if(p.k === 'leader') return R.botAnswer(ctx, run);
  const m = bestMerge(ctx, run); if(m && R.choose(ctx, run, {merge: m.id}, 0)) return true;
  const c = choices(ctx, run); if(c.length && R.choose(ctx, run, c[0].c, 0)) return true;
  return R.botAnswer(ctx, run); }
module.exports = {W, KW, PERKV, effVal, base10, power, deckVal, val, options, choices, bestMerge, answer};
