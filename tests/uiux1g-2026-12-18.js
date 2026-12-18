#!/usr/bin/env node
// Package UIUX1-G (2026-12-18, logic half; owner 12-16 22:59: "Deck editor should contain a "suggest swap" button as well."): the pure
// module bramblewood-deckcheck.js (BramblewoodDeckCheck: checks, suggest, apply, revert) against the app's own swap helpers, read out of
// arena_app.js as tests/mx-2026-10-19.js does (swapOutAllowed, swapClearlyBetter, swapStrength, swapEligibleDef, deckCopyLimit).
//   1. a deck with nothing that hits a Flyer gets the Flying check, with Fix cards that do; caps, slow and level checks
//   2. every suggestion passes swapClearlyBetter and swapOutAllowed, never a leader, never rarer-for-commoner, deckPower within 3
//   3. Next (skip) walks on; a full deck with nothing better says so; Undo (revert) restores the deck
//   4. timing: a 960-card collection scores in under 50 ms at 4x (median of 5 cold runs, x4)
//   5. how many reference-ladder decks (mid-road) get a suggestion at all (printed: swapOutAllowed keeps won cards)
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const B = require(path.join(ROOT, 'tools', 'lib_bramble.js'));
const BB = require(path.join(ROOT, 'bramblewood-budget.js'));
const Gh = require(path.join(ROOT, 'bramblewood-ghosts.js'));
const DCK = require(path.join(ROOT, 'bramblewood-deckcheck.js'));
let pass = 0, fail = 0; const ok = (c, m)=>{ if(c) pass++; else { fail++; console.log('  FAIL ' + m); } };

// ---- the app's swap helpers, unchanged, over a test world (the deck is myDeckCounts; owned copies; the furthest map)
const NAMES = ['SB_DEFAULT_SKILLS', 'SB_HALF_MISS', 'SB_PAY_DEF', 'sbSkillCost', 'sbMissMult', 'cardSkillCount', 'strictlyDominates', 'SWAP_CLEAR_MARGIN', 'swapMuchBetterOn', 'swapStrength', 'swapCostBracket', 'swapClearlyBetter',
  'swapRarityIndex', 'starterDeckCardIds', 'swapOutAllowed', 'weakestDeckCard', 'swapEligibleDef', 'isEggRewardCard', 'deckCopyLimit', 'ownedCopiesOf', 'deckRankBlockFor', 'editionRootId',
  'RARITY_DEFS', 'RARITY_TIER_BANDS', 'RARITY_MAX_COPIES', 'maxCopiesForRarity', 'STARTER_CFG_DEFAULT'];
const world = {defs: {}, deck: {}, map: 0, leader: null, owned: {}};
const live = o=> new Proxy({}, {get: (t, k)=> o()[k], ownKeys: ()=> Reflect.ownKeys(o()), getOwnPropertyDescriptor: (t, k)=> k in o() ? {value: o()[k], enumerable: true, configurable: true} : undefined});
const S = new Function('getCardDefs', 'myDeckCounts', 'furthestMapReached', 'deckLeaderIds', 'BramblewoodBudget', 'tutorialCfg', 'myCardCopies', 'myUnlockedCardIds', 'HERO_ID',
  (B.src.match(/^const SWAP_MUCH_BETTER_MARGIN = [^\n]*;/m) || [''])[0] + '\n' + NAMES.map(B.grab).join('\n') + '\nreturn {' + NAMES.filter(n=> !/^[A-Z_]+$/.test(n)).join(', ') + ', STARTER_CFG_DEFAULT};')(
  ()=> world.defs, live(()=> world.deck), ()=> world.map, ()=> world.leader ? [world.leader] : [], BB, null,
  new Proxy({}, {get: (t, k)=> Array(world.owned[k] || 0).fill({})}), {has: k=> !!world.owned[k]}, 'hero');
const BASE = B.G.getCardDefs();
const ctxOf = extra=> Object.assign({defs: world.defs, swapClearlyBetter: S.swapClearlyBetter, swapOutAllowed: S.swapOutAllowed, strength: S.swapStrength, eligible: S.swapEligibleDef, costBracket: S.swapCostBracket,
  copyLimit: id=> S.deckCopyLimit(id, world.defs), leaderId: world.leader}, extra || {});
const total = d=> Object.values(d).reduce((a, b)=> a + b, 0);

// the starting deck as the game deals it (STARTER_CFG_DEFAULT: shared + Otters + filler, topped up to 17, then the three tutorial rewards)
const C = S.STARTER_CFG_DEFAULT, STARTER = {};
[C.starterShared, C.starterOtters, C.starterFiller].forEach(o=> Object.keys(o).forEach(id=> STARTER[id] = (STARTER[id] || 0) + o[id]));
for(const id of C.starterTopUp){ if(total(STARTER) >= 17) break; if(BASE[id] && !STARTER[id]) STARTER[id] = 1; }
C.rewards.concat(C.rewards2.otters).forEach(id=> STARTER[id] = (STARTER[id] || 0) + 1);
const ALL = Object.keys(BASE).filter(id=> S.swapEligibleDef(BASE[id])).sort();
const reset = (deck, map, leader)=>{ world.defs = BASE; world.deck = Object.assign({}, deck); world.map = map || 0; world.leader = leader || null; world.owned = {}; ALL.forEach(id=> world.owned[id] = 3); Object.keys(deck).forEach(id=> world.owned[id] = Math.max(world.owned[id] || 0, deck[id])); };
ok(total(STARTER) === 20 && Object.keys(STARTER).every(id=> BASE[id]), `the starting deck: 20 real cards (${total(STARTER)})`);
ok(ALL.length > 800, `the big collection: every swap-eligible card (${ALL.length})`);

// ---- 1. the checks
ok(JSON.stringify(DCK.CHECKS) === JSON.stringify(['caps', 'flying', 'slow', 'level']), 'four checks: caps, flying, slow, level');
{ const ground = ALL.filter(id=> !DCK.hitsFlyers(BASE[id]) && (+BASE[id].wait || 0) <= 1 && BASE[id].rarity === 'common').slice(0, 5), deck = {};
  ground.forEach(id=> deck[id] = 4); reset(deck);
  const c = DCK.checks(deck, ALL, ctxOf()), fly = c.find(x=> x.key === 'flying');
  ok(ground.length === 5 && fly && !fly.ok && fly.have === 0 && fly.want === 2, `a deck with nothing that hits a Flyer: the Flying check fails (have ${fly && fly.have})`);
  ok(fly.fixIds.length > 0 && fly.fixIds.every(id=> DCK.hitsFlyers(BASE[id])), `its Fix cards all hit Flyers (${fly.fixIds.join(', ')})`);
  ok(c.find(x=> x.key === 'slow').ok && c.find(x=> x.key === 'caps').ok && c.find(x=> x.key === 'level').skipped, 'the same deck: not slow, within the caps, no levels given');
  const foe = {}; ALL.filter(id=> BASE[id].effects && BASE[id].effects.flying).slice(0, 2).forEach(id=> foe[id] = 2);
  ok(DCK.checks(deck, ALL, ctxOf({foe})).find(x=> x.key === 'flying').foeFlyers === 4, 'with the next fight\'s deck: its Flyers counted (4)');
  const s = DCK.suggest(deck, ALL, ctxOf()); ok(!s.none || s.reason !== 'none-left', 'a deck of won commons: a reason when nothing may go (' + (s.reason || s.key) + ')'); }
{ const fliers = ALL.filter(id=> BASE[id].effects && BASE[id].effects.flying), reach = ALL.filter(id=> BASE[id].effects && BASE[id].effects.reach && !(BASE[id].effects.flying));
  ok(fliers.length && reach.length && DCK.hitsFlyers(BASE[fliers[0]]) && DCK.hitsFlyers(BASE[reach[0]]), 'Flying and Reach both answer a Flyer');
  const arrow = ALL.find(id=> BASE[id].effects && (BASE[id].effects.arrows || BASE[id].effects.arrow) && !BASE[id].effects.flying && !BASE[id].effects.reach);
  ok(!arrow || DCK.hitsFlyers(BASE[arrow]), 'a ranged skill (an Arrow) answers a Flyer: shots never roll its dodge'); }
{ reset(STARTER); const c = DCK.checks(STARTER, ALL, ctxOf()), by = k=> c.find(x=> x.key === k);
  console.log(`  (the starting deck: Flying ${by('flying').have}/${by('flying').want}, early ${by('slow').have}/${by('slow').want}, mean Wait ${by('slow').meanWait})`);
  ok(by('slow').ok, 'the starting deck is not slow');
  const slow = ALL.filter(id=> (+BASE[id].wait || 0) >= 2 && BASE[id].rarity === 'common').slice(0, 5), sd = {}; slow.forEach(id=> sd[id] = 4); reset(sd);
  const sc = DCK.checks(sd, ALL, ctxOf()).find(x=> x.key === 'slow');
  ok(!sc.ok && sc.have === 0 && sc.want === 10 && sc.fixIds.every(id=> (+BASE[id].wait || 0) <= 1), `a deck of Wait 2+ cards: slow (${sc.have}/${sc.want}, mean Wait ${sc.meanWait})`); }
{ const lv = {}, deck = Object.assign({}, STARTER); Object.keys(deck).forEach(id=> lv[id] = 5); lv['honey-bee'] = 1; reset(deck);
  const ctx = ctxOf({levelOf: id=> lv[id] != null ? lv[id] : 5}), c = DCK.checks(deck, ALL, ctx).find(x=> x.key === 'level');
  ok(!c.ok && c.ids.join() === 'honey-bee' && c.meanLevel === 4.8, `one card far below the deck's level (Level 1 in a Level 5 deck): flagged (${c.ids}, mean ${c.meanLevel})`);
  const s = DCK.suggest(deck, ALL, ctx);
  ok(!s.none && s.out === 'honey-bee' && s.fixes.includes('level'), `its suggestion takes that card out (${s.out} -> ${s.in}, ${s.reason})`); }
{ const leg = ALL.filter(id=> BASE[id].rarity === 'legendary').slice(0, 4), deck = Object.assign({}, STARTER); leg.forEach(id=> deck[id] = 1); reset(deck);
  const c = DCK.checks(deck, ALL, ctxOf()).find(x=> x.key === 'caps');
  ok(leg.length === 4 && !c.ok && c.over.some(o=> o.rank === 'legendary' && o.n === 4 && o.cap === 3), `four Legendaries: over the rank cap of 3 (${JSON.stringify(c.over)})`);
  reset(STARTER); world.owned['duck-paddler'] = 1; const cc = DCK.checks(STARTER, ALL, ctxOf()).find(x=> x.key === 'caps');
  ok(!cc.ok && cc.copies.some(x=> x.id === 'duck-paddler' && x.n === 2 && x.cap === 1), 'two copies of a card you own once: over the copy limit'); }

// ---- 2 / 3. suggestions: the app's rule, Next, a full deck, Undo
function walk(deck, map, leader, n){
  reset(deck, map, leader); const ctx = ctxOf(), skip = [], out = []; const p0 = Gh.deckPower(BASE, deck);
  for(let k = 0; k < n; k++){ const s = DCK.suggest(deck, ALL, ctx, skip); if(s.none){ out.push(s); break; } skip.push(s.key); out.push(s);
    const bad = [];
    if(!S.swapClearlyBetter(BASE[s.in], BASE[s.out])) bad.push('swapClearlyBetter');
    if(!S.swapOutAllowed(s.out, s.in)) bad.push('swapOutAllowed');
    if(BASE[s.out].isLeader || BASE[s.out].hero || s.out === leader || s.in === leader || BASE[s.in].isLeader) bad.push('a leader');
    if(S.swapRarityIndex(BASE[s.out].rarity) > S.swapRarityIndex(BASE[s.in].rarity)) bad.push('rarer out for commoner');
    if(Math.abs(Gh.deckPower(BASE, DCK.apply(deck, s)) - p0) > 3) bad.push('power');
    if(!(S.swapStrength(BASE[s.in]) > S.swapStrength(BASE[s.out]))) bad.push('weaker');
    if(!deck[s.out] || s.numbers.power[0] !== Math.round(p0 * 100) / 100) bad.push('numbers');
    ok(!bad.length, `map ${map} #${k + 1}: ${s.out} -> ${s.in} (${s.reason}) ${bad.join(', ')}`); }
  return out;
}
{ const a = walk(STARTER, 0, null, 12), b = walk(STARTER, 5, null, 12);
  ok(a.filter(s=> !s.none).length >= 5 && b.filter(s=> !s.none).length >= 3, `the starting deck: suggestions on Map 0 (${a.filter(s=> !s.none).length}) and from Map 2's much-better rule on (${b.filter(s=> !s.none).length})`);
  ok(new Set(a.map(s=> s.key)).size === a.length, 'Next never repeats a swap');
  console.log('  (Map 0, first three: ' + a.slice(0, 3).map(s=> s.none ? s.reason : `${s.out} -> ${s.in} ${s.reason} ${s.numbers.strength.join('->')}`).join('; ') + ')');
  // a leader: the strongest card in the collection, set as the deck's leader, is never brought in
  const top = a.find(s=> !s.none), lead = top && top.in, c = walk(STARTER, 0, lead, 8);
  ok(lead && c.every(s=> s.none || (s.in !== lead && s.out !== lead)), `the deck's leader (${lead}) never goes in or out`); }
{ // rarer-for-commoner, synthetic: a weak Rare in the deck, a stronger Common in the collection
  const mk = (id, rarity, a, h)=> ({id, name: id, rarity, attack: a, health: h, cost: 0, wait: 0, effects: {}});
  const defs = {'weak-rare': mk('weak-rare', 'rare', 1, 1), 'big-common': mk('big-common', 'common', 4, 4), 'big-rare': mk('big-rare', 'rare', 4, 5), 'filler': mk('filler', 'common', 5, 5)};
  world.defs = defs; world.deck = {'weak-rare': 1, 'filler': 19}; world.owned = {'weak-rare': 1, 'big-common': 2, 'big-rare': 1, 'filler': 19}; world.map = 0; world.leader = null;
  const ctx = Object.assign(ctxOf(), {defs, copyLimit: id=> S.deckCopyLimit(id, defs)});
  const s = DCK.suggest(world.deck, ['big-common', 'big-rare'], ctx);
  ok(s.out === 'weak-rare' && s.in === 'big-rare', `a weak Rare goes only for a Rare, never for a stronger Common (${s.out} -> ${s.in})`);
  const s2 = DCK.suggest(world.deck, ['big-common'], ctx);
  ok(s2.none && s2.reason === 'none-allowed', `with only the Common: none, "none-allowed" (${s2.reason})`);
  defs['weak-leader'] = Object.assign(mk('weak-leader', 'common', 1, 1), {isLeader: true}); world.deck = {'weak-leader': 1, 'filler': 19}; world.owned['weak-leader'] = 1;
  ok(DCK.suggest(world.deck, ['big-common', 'big-rare'], ctx).none, 'a leader card in the deck never goes out'); }
{ // 2026-12-18 (review): swapOutAllowed refuses by the incoming card too (the Legendary cap of 3): eight stronger Legendaries refused for the
  // starter must not stop a Rare that may come in for it (refusals counted per deck card and incoming rarity)
  const mk = (id, rarity, a, h)=> ({id, name: id, rarity, attack: a, health: h, cost: 0, wait: 0, effects: {}});
  const defs = {'starter-11': mk('starter-11', 'starter', 1, 1), 'rare-in': mk('rare-in', 'rare', 4, 4)}, deck = {'starter-11': 1};
  ['a', 'b', 'c'].forEach(x=>{ defs['leg-' + x] = mk('leg-' + x, 'legendary', 6, 6); deck['leg-' + x] = 1; });
  [1, 2, 3, 4].forEach(x=>{ defs['filler-' + x] = mk('filler-' + x, 'common', 5, 5); deck['filler-' + x] = 4; });
  const pool = ['rare-in']; for(let x = 1; x <= 8; x++){ defs['leg-p' + x] = mk('leg-p' + x, 'legendary', 9, 9); pool.unshift('leg-p' + x); }
  world.defs = defs; world.deck = deck; world.map = 0; world.leader = null; world.owned = {}; Object.keys(defs).forEach(id=> world.owned[id] = Math.max(1, deck[id] || 0));
  const ctx = Object.assign(ctxOf(), {defs, copyLimit: id=> S.deckCopyLimit(id, defs)}), s = DCK.suggest(deck, pool, ctx);
  ok(total(deck) === 20 && pool.slice(0, 8).every(id=> !S.swapOutAllowed('starter-11', id)), 'a deck at the Legendary cap: no Legendary may come in');
  ok(s.out === 'starter-11' && s.in === 'rare-in', `the starter still gets its Rare (${s.out} -> ${s.in})`); }
{ // ctx.eligible is the app's swapEligibleDef, required; the try cap says "none-left" (pairs untried), not "none-better"
  reset(STARTER); const c = ctxOf(); delete c.eligible; let err = '';
  try{ DCK.suggest(STARTER, ALL, c); }catch(e){ err = e.message; } ok(/ctx\.eligible/.test(err), `suggest without ctx.eligible throws (${err})`);
  err = ''; try{ DCK.checks(STARTER, ALL, c); }catch(e){ err = e.message; } ok(/ctx\.eligible/.test(err), 'checks without it throws too');
  const keep = DCK.DC.TRIES; DCK.DC.TRIES = 0; const s = DCK.suggest(STARTER, ALL, ctxOf()); DCK.DC.TRIES = keep;
  ok(s.none && s.reason === 'none-left' && s.capped, `the try cap reached: "none-left" (${s.reason})`); }
{ // a full deck with nothing better: the starting deck against a collection of nothing stronger than its weakest card and no spare copy of
  // its own cards; then Next to the end on a real collection
  reset(STARTER); const floor = Math.min(...Object.keys(STARTER).map(id=> S.swapStrength(BASE[id]))), weak = ALL.filter(id=> S.swapStrength(BASE[id]) <= floor && !STARTER[id]);
  Object.keys(STARTER).forEach(id=> world.owned[id] = STARTER[id]);
  const s = DCK.suggest(STARTER, weak.concat(Object.keys(STARTER)), ctxOf());
  ok(weak.length > 10 && s.none && s.reason === 'none-better', `the starting deck, ${weak.length} weaker cards and no spare copies: nothing better (${s.reason || s.key})`);
  reset(STARTER); const ctx = ctxOf(), skip = []; let s2, k = 0; do { s2 = DCK.suggest(STARTER, ALL.slice(0, 120), ctx, skip); if(!s2.none) skip.push(s2.key); } while(!s2.none && ++k < 400);
  ok(s2.none && s2.reason === 'none-left' && skip.length > 0, `the starting deck, a 120-card collection, Next until the end: "none-left" after ${skip.length}`); }
{ reset(STARTER); const s = DCK.suggest(STARTER, ALL, ctxOf()), after = DCK.apply(STARTER, s), back = DCK.revert(after, s);
  ok(total(after) === 20 && after[s.in] === (STARTER[s.in] || 0) + 1 && (after[s.out] || 0) === STARTER[s.out] - 1, 'Swap: one out, one in, still 20');
  ok(JSON.stringify(Object.entries(back).filter(e=> e[1] > 0).sort()) === JSON.stringify(Object.entries(STARTER).sort()), 'Undo restores the deck');
  ok(JSON.stringify(DCK.apply(STARTER, {none: true})) === JSON.stringify(STARTER), 'a "none" changes nothing'); }

// ---- 4. timing: the first Suggest and the checks on a fresh set of defs (no cached strengths), a 960-card collection. CPU time, not wall
// time: the 2-core box runs other agents' work beside this.
{ const clone = ()=>{ const d = {}; Object.keys(BASE).forEach(id=> d[id] = Object.assign({}, BASE[id])); return d; };
  const cpu = f=>{ const c = process.cpuUsage(); f(); const u = process.cpuUsage(c); return (u.user + u.system) / 1e3; };
  const run = f=>{ const ms = []; for(let k = 0; k < 5; k++){ const defs = clone(); world.defs = defs; const ctx = Object.assign(ctxOf(), {defs, copyLimit: id=> S.deckCopyLimit(id, defs)}); ms.push(cpu(()=> f(ctx))); }
    world.defs = BASE; return ms.sort((a, b)=> a - b)[2]; };
  reset(STARTER); DCK.suggest(STARTER, ALL, ctxOf()); // warm the JIT as a session does
  const sg = run(ctx=> DCK.suggest(STARTER, ALL, ctx)), ck = run(ctx=> DCK.checks(STARTER, ALL, ctx)), nx = cpu(()=> DCK.suggest(STARTER, ALL, ctxOf(), ['x>y']));
  console.log(`  (timing, 960 cards, CPU: Suggest ${sg.toFixed(1)} ms cold, Next ${nx.toFixed(1)} ms; checks ${ck.toFixed(1)} ms; x4 = ${(4 * sg).toFixed(0)} / ${(4 * ck).toFixed(0)} ms)`);
  // 2026-12-18 (TESTFIX1218B): the 50 ms cap is for the dev box; the CI runner's CPU is slower (Suggest 15.7 ms there, 9 here), so the cap scales by a fixed reference
  // workload's CPU time (52 ms on the dev box, never scaled down): a slow runner gets a longer cap, a slow Suggest on any runner still fails
  const refWork = ()=>{ const a = []; for(let i = 0; i < 200000; i++) a.push((i * 7919) % 10007); a.sort((x, y)=> x - y); const o = {}; for(let i = 0; i < 50000; i++) o['k' + (i % 900)] = (o['k' + (i % 900)] || 0) + i; };
  refWork(); const refs = []; for(let k = 0; k < 5; k++) refs.push(cpu(refWork)); const cap = 50 * Math.max(1, refs.sort((x, y)=> x - y)[2] / 52);
  ok(4 * sg < cap, `Suggest under ${cap.toFixed(0)} ms at 4x (${(4 * sg).toFixed(1)}; 50 ms scaled by the runner's speed)`); ok(4 * ck < cap, `the checks under ${cap.toFixed(0)} ms at 4x (${(4 * ck).toFixed(1)})`); }

// ---- 5. mid-road decks: who gets a suggestion at all (the reference ladder's decks, the whole collection; swapOutAllowed keeps won cards)
{ const L = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/balance/ref/ref-ladder.json'), 'utf8')).ladder, rows = [];
  [5, 10, 15, 20, 24].forEach(n=>{ const m = Object.values(L).find(x=> x.map === n && !x.side); if(!m) return; let got = 0, why = {};
    m.decks.forEach(d=>{ reset(d.counts, n, d.leader || m.leader); const s = DCK.suggest(d.counts, ALL, ctxOf()); if(!s.none) got++; else why[s.reason] = (why[s.reason] || 0) + 1; });
    rows.push(`Map ${n}: ${got}/${m.decks.length}` + (Object.keys(why).length ? ' (' + Object.entries(why).map(e=> e.join(' ')).join(', ') + ')' : '')); });
  console.log('  (mid-road reference decks with a suggestion: ' + rows.join('; ') + ')'); ok(rows.length >= 4, 'the mid-road measure ran'); }

// ---- the module: DOM-free, loaded by the build before nothing calls it
{ const src = fs.readFileSync(path.join(ROOT, 'bramblewood-deckcheck.js'), 'utf8'), asm = fs.readFileSync(path.join(ROOT, 'assemble_arena.py'), 'utf8');
  ok(!/\bdocument\b|setTimeout|setInterval|localStorage|Math\.random/.test(src.replace(/^\s*\/\/.*$/gm, '')), 'bramblewood-deckcheck.js is DOM-free and deterministic');
  ok(/bramblewood-deckcheck\.js/.test(asm), 'assemble_arena.py loads it');
  ok(/tests\/uiux1g-2026-12-18\.js/.test(fs.readFileSync(path.join(ROOT, 'tests/run-all.sh'), 'utf8')), 'run-all.sh runs this test'); }

console.log(`uiux1g-2026-12-18: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
