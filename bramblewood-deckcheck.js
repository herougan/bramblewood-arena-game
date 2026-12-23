// 2026-12-18 (package UIUX1-G, logic half; owner 12-16 22:59: "Deck editor should contain a "suggest swap" button as well."): the deck
// editor's weak-spot checks and Suggest swap, DOM-free (BramblewoodDeckCheck). Nothing calls it yet; the UI half wires it.
//   checks(deck, pool, ctx)        -> [{key, ok, ...numbers, fixIds}] for caps, flying, slow, level (words-ready: the UI owns the texts);
//                                     fixIds: collection cards to bring in for flying / slow, deck cards to cut or Forge for caps / level
//   suggest(deck, pool, ctx, skip) -> one swap {out, in, key, reason, fixes, opens, numbers}, or {none: true, reason}
//   apply(deck, s) / revert(deck, s) -> a new deck with the swap made / undone
// deck: {cardId: copies}; pool: the collection (ids, a Set or {id: copies}); skip: the keys ('out>in') already shown.
// The swap rule is the app's, unchanged (arena_app.js SWAP_STRENGTH): a pair is offered only if ctx.swapClearlyBetter(dIn, dOut) (the owner's
// 10-19 "Don't recommend cards that are lousier than what i have in my deck") and ctx.swapOutAllowed(outId, inId) (only starter / tutorial /
// basic / weak cards go; never a leader, never rarer-for-commoner, never past the rank caps or copy limits). swapOutAllowed reads the app's
// myDeckCounts, so `deck` must be that deck while it runs. ctx: {defs, swapClearlyBetter, swapOutAllowed, strength: swapStrength,
// eligible: swapEligibleDef, copyLimit: deckCopyLimit, costBracket: swapCostBracket, levelOf: getCardLevel, leaderId, foe: the next fight's deck};
// defs, the two rules and eligible are required; the rest is optional.
(function(root){
'use strict';

function Gh(){ return root && root.BramblewoodGhosts || (typeof require === 'function' ? require('./bramblewood-ghosts.js') : null); }
function Bud(){ return root && root.BramblewoodBudget || (typeof require === 'function' ? require('./bramblewood-budget.js') : null); }
function Tax(){ return root && root.BramblewoodTaxonomy || (typeof require === 'function' ? require('./bramblewood-taxonomy.js') : null); }
function Deliv(){ return (root && root.__SKILL_DELIVERY__) || (typeof __SKILL_DELIVERY__ !== 'undefined' && __SKILL_DELIVERY__) || (typeof require === 'function' ? require('./canonical/skill-delivery.json') : {delivery: {}, swing: []}); }

// FLY_MIN copies that hit a Flyer (the ref ladder's 400 decks: 7% hold fewer); EARLY: half the deck at Wait 0-1 (none of the 400 hold
// fewer); LEVEL_GAP levels under the deck's mean; POWER_DRIFT: deckPower (bramblewood-ghosts.js) moves at most 3; TRIES: rule calls per
// suggest (the 50 ms cap at 4x; the 250 ladder decks need at most 900); OUT_GIVEUP: a deck card swapOutAllowed refused that often for
// incoming cards of one rarity is tried no more with that rarity (a card you won; or the deck is at the Legendary / Mythic cap).
const DC = {FLY_MIN: 2, EARLY_WAIT: 1, EARLY_SHARE: 0.5, LEVEL_GAP: 3, POWER_DRIFT: 3, TRIES: 1500, OUT_GIVEUP: 6, FIX_IDS: 6};
const CHECKS = ['caps', 'flying', 'slow', 'level']; // the order the UI lists them; caps is a hard error (the fight refuses the deck)

const on = v=> v != null && v !== false && v !== 0 && v !== '' && !(Number(v) < 0);
let FLY_KEYS = null;
// Hits a Flyer without its 1-in-2 dodge (the flying meter, ENG27 / ENG34 / ENG37): Flying, Mach, Reach, Anti-air, a ranged swing
// (skill-delivery.json swing) or a ranged skill (shots and skills never roll the Flyer's dodge).
function hitsFlyers(d){
  if(!FLY_KEYS){ const sd = Deliv(); FLY_KEYS = new Set(['flying', 'mach', 'reach', 'antiAir', 'antiAirOnly'].concat(sd.swing || [], Object.keys(sd.delivery || {}).filter(k=> sd.delivery[k] === 'ranged' && k.indexOf(':') < 0))); }
  const e = (d && d.effects) || {}; for(const k in e) if(FLY_KEYS.has(k) && on(e[k])) return true; return false;
}
const flies = d=>{ const e = (d && d.effects) || {}; return on(e.flying) || on(e.mach); };
function idsOf(pool){ return !pool ? [] : Array.isArray(pool) ? pool : pool instanceof Set ? [...pool] : Object.keys(pool).filter(k=> pool[k] > 0); }
function skipSet(skip){ const s = new Set(); (skip instanceof Set ? [...skip] : skip || []).forEach(x=> s.add(typeof x === 'string' ? x : x && (x.out + '>' + x.in))); return s; }
// 2026-12-18 (UIUX1-G review): the app's swapEligibleDef only (eggs, the Wandering Traveller ...), never a partial copy
const eligibleOf = ctx=>{ if(typeof ctx.eligible !== 'function') throw new Error('BramblewoodDeckCheck: ctx.eligible (the app\'s swapEligibleDef) is required'); return ctx.eligible; };
// swapStrength is per def; getCardDefs keeps its objects until the cards change, so a Next or a second open costs nothing
const S_CACHE = new WeakMap();
function strengthFn(ctx){
  const f = ctx.strength; if(!f) return null; let m = S_CACHE.get(f); if(!m){ m = new WeakMap(); S_CACHE.set(f, m); }
  return d=>{ let v = m.get(d); if(v === undefined){ v = +f(d) || 0; m.set(d, v); } return v; };
}

// The deck in numbers: copies, the Flyer answers, the early cards, Wait, levels, and the copies at least LEVEL_GAP under the mean level.
function tally(deck, ctx){
  const defs = ctx.defs, t = {n: 0, fly: 0, early: 0, wait: 0, lvl: 0, ids: [], lv: new Map(), low: [], lowN: 0, floor: -Infinity};
  Object.keys(deck || {}).forEach(id=>{ const k = deck[id] | 0, d = defs[id]; if(k <= 0 || !d) return; t.ids.push(id); t.n += k;
    if(hitsFlyers(d)) t.fly += k; const w = +d.wait || 0; if(w <= DC.EARLY_WAIT) t.early += k; t.wait += w * k;
    if(ctx.levelOf){ const L = +ctx.levelOf(id) || 0; t.lv.set(id, L); t.lvl += L * k; } });
  if(ctx.levelOf && t.n){ t.floor = t.lvl / t.n - DC.LEVEL_GAP; t.ids.forEach(id=>{ if(t.lv.get(id) <= t.floor){ t.low.push(id); t.lowN += deck[id] | 0; } }); }
  return t;
}

function checks(deck, pool, ctx){
  deck = deck || {}; const defs = ctx.defs, t = tally(deck, ctx), S = strengthFn(ctx), ok = eligibleOf(ctx);
  const leaders = ctx.leaderId ? [ctx.leaderId] : [], B = Bud();
  // pool cards that would fix a check, strongest first (the Fix button's list)
  const room = id=> !ctx.copyLimit || (deck[id] | 0) < ctx.copyLimit(id);
  const fixes = test=> idsOf(pool).filter(id=> id !== ctx.leaderId && ok(defs[id]) && room(id) && test(defs[id]))
    .sort((a, b)=> (S ? S(defs[b]) - S(defs[a]) : 0) || (a < b ? -1 : 1)).slice(0, DC.FIX_IDS);
  const over = B && B.deckRankOver ? B.deckRankOver(deck, defs, leaders) : [];
  const copies = ctx.copyLimit ? t.ids.filter(id=> deck[id] > ctx.copyLimit(id)).map(id=> ({id, n: deck[id], cap: ctx.copyLimit(id)})) : [];
  const foeFly = ctx.foe ? Object.keys(ctx.foe).reduce((s, id)=> s + (flies(defs[id]) ? (ctx.foe[id] | 0) : 0), 0) : null;
  const want = Math.ceil(t.n * DC.EARLY_SHARE), low = t.low;
  return [
    {key: 'caps', ok: !over.length && !copies.length, over, copies, fixIds: copies.map(c=> c.id)},
    {key: 'flying', ok: t.fly >= DC.FLY_MIN, have: t.fly, want: DC.FLY_MIN, foeFlyers: foeFly, fixIds: t.fly >= DC.FLY_MIN ? [] : fixes(hitsFlyers)},
    {key: 'slow', ok: t.early >= want, have: t.early, want, meanWait: t.n ? Math.round(t.wait / t.n * 100) / 100 : 0, fixIds: t.early >= want ? [] : fixes(d=> (+d.wait || 0) <= DC.EARLY_WAIT)},
    {key: 'level', ok: !low.length, ids: low, meanLevel: ctx.levelOf && t.n ? Math.round(t.lvl / t.n * 10) / 10 : null, fixIds: low, skipped: !ctx.levelOf},
  ];
}

// One swap, the best not in `skip`. Pairs pass the app's rule; among them, in order: the weak spots it fixes (less the ones it opens),
// a lower average Wait, fit with the leader (shares a Type, bramblewood-taxonomy.js), then the gain in swapStrength.
function suggest(deck, pool, ctx, skip){
  deck = deck || {}; const defs = ctx.defs, seen = skipSet(skip), S = strengthFn(ctx), ok = eligibleOf(ctx), t = tally(deck, ctx);
  const lead = ctx.leaderId && defs[ctx.leaderId], Tx = Tax(), share = d=> !!(lead && d && (Tx && Tx.shares ? Tx.shares(d, lead) : (d.archetypes || []).some(a=> (lead.archetypes || []).includes(a))));
  const outs = t.ids.filter(id=> id !== ctx.leaderId && ok(defs[id]) && (!ctx.only || id === ctx.only)); // only (2026-12-23, DECK2): the deck card the player picked
  if(!outs.length) return {none: true, reason: 'none-better', tried: 0};
  // necessary for the rule, so skipping them changes nothing: room for a copy (swapOutAllowed); Wait and cost bracket no higher and a higher
  // swapStrength (swapClearlyBetter)
  const wOf = id=> +defs[id].wait || 0, bOf = ctx.costBracket ? id=> ctx.costBracket(defs[id]) : ()=> 0, sOf = id=> S ? S(defs[id]) : 0;
  const maxWait = Math.max(...outs.map(wOf)), maxB = Math.max(...outs.map(bOf)), minS = Math.min(...outs.map(sOf));
  const ins = [...new Set(idsOf(pool))].filter(id=> id !== ctx.leaderId && defs[id] && ok(defs[id]) && (!ctx.copyLimit || (deck[id] | 0) < ctx.copyLimit(id)) && wOf(id) <= maxWait && bOf(id) <= maxB && (!S || sOf(id) > minS));
  const want = Math.ceil(t.n * DC.EARLY_SHARE), before = {flying: t.fly >= DC.FLY_MIN, slow: t.early >= want, level: !t.lowN};
  const fx = new Map(), feat = id=>{ let f = fx.get(id); if(!f){ const d = defs[id]; f = {fly: hitsFlyers(d) ? 1 : 0, w: wOf(id), b: bOf(id), lead: share(d) ? 1 : 0, s: sOf(id), low: ctx.levelOf && (+ctx.levelOf(id) || 0) <= t.floor ? 1 : 0}; fx.set(id, f); } return f; };
  const KEYS = ['flying', 'slow', 'level'], pairs = [];
  outs.forEach(o=>{ const fo = feat(o); ins.forEach(i=>{ if(i === o) return; const fi = feat(i); if(fi.w > fo.w || fi.b > fo.b || (S && !(fi.s > fo.s))) return;
    // judged against today's mean level, so a stronger card coming in never opens a level gap for the others
    const after = [t.fly - fo.fly + fi.fly >= DC.FLY_MIN, t.early - (fo.w <= DC.EARLY_WAIT) + (fi.w <= DC.EARLY_WAIT) >= want, t.lowN - fo.low + fi.low <= 0];
    let weak = 0; KEYS.forEach((k, j)=>{ if(after[j] !== before[k]) weak += after[j] ? 1 : -1; });
    pairs.push({out: o, in: i, after, weak, wait: fo.w - fi.w, lead: fi.lead - fo.lead, gain: fi.s - fo.s}); }); });
  pairs.sort((a, b)=> b.weak - a.weak || b.wait - a.wait || b.lead - a.lead || b.gain - a.gain || (a.out < b.out ? -1 : a.out > b.out ? 1 : a.in < b.in ? -1 : 1));
  const G = Gh(), dp = ctx.deckPower || (G && G.deckPower), p0 = dp ? dp(defs, deck) : 0, refused = new Map();
  let tries = 0, better = 0, shown = 0, capped = false;
  for(const p of pairs){
    const key = p.out + '>' + p.in; if(seen.has(key)){ shown++; continue; }
    const rk = p.out + '|' + (defs[p.in].rarity || 'common'); if((refused.get(rk) || 0) >= DC.OUT_GIVEUP) continue;
    if(++tries > DC.TRIES){ capped = true; break; }
    if(!ctx.swapClearlyBetter(defs[p.in], defs[p.out])) continue; better++;
    if(!ctx.swapOutAllowed(p.out, p.in)){ refused.set(rk, (refused.get(rk) || 0) + 1); continue; }
    const next = apply(deck, p), p1 = dp ? dp(defs, next) : 0; if(Math.abs(p1 - p0) > DC.POWER_DRIFT) continue;
    const t1 = tally(next, ctx), r2 = x=> Math.round(x * 100) / 100;
    const fixes = KEYS.filter((k, j)=> !before[k] && p.after[j]), opens = KEYS.filter((k, j)=> before[k] && !p.after[j]);
    const reason = fixes.length ? 'fix-' + fixes[0] : p.wait > 0 ? 'faster' : p.lead > 0 ? 'leader' : 'stronger';
    return {out: p.out, in: p.in, key, reason, fixes, opens, numbers: {
      strength: [r2(sOf(p.out)), r2(sOf(p.in))], wait: [+defs[p.out].wait || 0, +defs[p.in].wait || 0], power: [r2(p0), r2(p1)],
      meanWait: [t.n ? r2(t.wait / t.n) : 0, t1.n ? r2(t1.wait / t1.n) : 0], level: ctx.levelOf ? [+ctx.levelOf(p.out) || 0, +ctx.levelOf(p.in) || 0] : null}};
  }
  // none: every good swap already shown or pairs left untried (the TRIES cap), a better card exists but no deck card may go for it (your
  // own picks), or nothing is better
  return {none: true, reason: shown || capped ? 'none-left' : better ? 'none-allowed' : 'none-better', tried: Math.min(tries, DC.TRIES), capped};
}
function apply(deck, s){ const d = Object.assign({}, deck); if(!s || s.none) return d; d[s.out] = (d[s.out] | 0) - 1; if(d[s.out] <= 0) delete d[s.out]; d[s.in] = (d[s.in] | 0) + 1; return d; }
function revert(deck, s){ return s && !s.none ? apply(deck, {out: s.in, in: s.out}) : Object.assign({}, deck); }

const api = {DC, CHECKS, hitsFlyers, checks, suggest, apply, revert};
if(typeof module !== 'undefined' && module.exports) module.exports = api;
if(root) root.BramblewoodDeckCheck = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
