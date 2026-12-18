#!/usr/bin/env node
// 2026-12-18 (package FIELDKINDS1; owner 12-18: "create asymetric symetric effects AND complete asymetric effects like opposing field gets +1 def
// or somthing. asym sym are like "beavers get 1 lumber on spawn" or etc."). Checks:
//   1. the catalogue (FIELD_KINDS): at least 12 asymmetric-symmetric (side 'both') and 10 complete-asymmetric (one side) entries, the owner's two
//      examples among them, every entry a known hook, each match naming fieldable cards (and not all of them, for a 'both' entry);
//   2. the resolver: an id, {id, ...changes}, a whole entry; an unknown id or hook is left out;
//   3. each hook acts on the matching units only, on its side: spawn (Lumber, +N/+N, Wait, Wet, a granted skill), round (heal, field damage,
//      count / odds / every / once), hit (attacker and target, swings and shots, not the bramble), aura (Attack, Health, Armor, Speed), `when`;
//   4. deterministic, and off means off: a match nobody meets plays a whole fight event for event as no field kind; the whole catalogue plays
//      the same fight twice alike and changes it.
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..');
const E = require(path.join(ROOT, 'bramblewood-engine.js'));
const H = require(path.join(ROOT, 'tests', 'lib', 'harness.js'));
let fail = 0, checks = 0; const ok = (c, m)=>{ checks++; if(!c){ fail++; console.log('  ✗', m); } else if(process.env.VERBOSE) console.log('  ✓', m); };
const D0 = H.loadCardDefs(), IDS = H.fieldableIds(D0);
const sideOf = id=> id === 1 ? 'A' : 'B';
const FK = E.FIELD_KINDS, KEYS = Object.keys(FK);

// ---- 1. the catalogue
const both = KEYS.filter(k=> FK[k].side === 'both'), one = KEYS.filter(k=> FK[k].side === 'home' || FK[k].side === 'away');
ok(both.length >= 12, `1. at least 12 asymmetric-symmetric entries (${both.length})`);
ok(one.length >= 10, `1. at least 10 complete-asymmetric entries (${one.length})`);
ok(FK.beaverLumber && FK.beaverLumber.lumber === 1 && FK.beaverLumber.on === 'spawn' && FK.beaverLumber.match.family.includes('Beaver'), '1. the owner\'s "beavers get 1 lumber on spawn"');
ok(FK.homeArmor && FK.homeArmor.side === 'home' && FK.homeArmor.on === 'aura' && FK.homeArmor.armor === 1, '1. the owner\'s "opposing field gets +1 def" (+1 Armor, the map\'s side)');
for(const k of KEYS){ const e = FK[k], n = IDS.filter(id=> E.fieldKindMatch(D0[id], e.match)).length;
  ok(['spawn', 'round', 'hit', 'aura'].includes(e.on), `1. ${k}: a known hook (${e.on})`);
  ok(n >= 3, `1. ${k}: names fieldable cards (${n})`);
  if(e.side === 'both') ok(n < IDS.length, `1. ${k}: touches only some cards (${n} of ${IDS.length})`); }

// ---- 2. the resolver
{ const r = E.fieldKindEntries(['beaverLumber', {id: 'homeArmor', armor: 2}, 'noSuchKind', {on: 'nope', match: {}}, {side: 'away', on: 'aura', match: {}, atk: 1}]);
  ok(r.length === 3, `2. three entries kept of five (${r.length})`);
  ok(r[0].id === 'beaverLumber' && r[0].side === 'both' && r[0].lumber === 1, '2. an id is its catalogue entry');
  ok(r[1].id === 'homeArmor' && r[1].side === 'home' && r[1].armor === 2, '2. {id, ...changes} changes that entry');
  ok(r[2].side === 'away' && r[2].atk === 1 && r[2].ix === 2, '2. a whole entry runs as written');
  ok(E.fieldKindEntries(undefined).length === 0 && E.fieldKindEntries([]).length === 0, '2. none listed: none'); }

// ---- 3. the hooks
function scene(o){
  const defs = Object.assign({}, D0), e = E.makeSimEngine(defs, E.mulberry32(o.seed || 1), {recordEvents: true, rules: o.rules || {}});
  const P = {1: e.newPlayer(1, {}), 2: e.newPlayer(2, {})}, stats = {}, events = [];
  if(o.hq){ P[1].hq.hp = P[1].hq.maxHp = o.hq; P[2].hq.hp = P[2].hq.maxHp = o.hq; }
  const put = (pid, list)=> (list || []).map(c=>{ const had = new Set(H.boardCards(P[pid]).map(x=> x.uid));
    e.debugSpawnCard(P, sideOf, pid, c.id, c.side || 'left', stats, events); // the first goes to the centre
    const bc = H.boardCards(P[pid]).find(x=> !had.has(x.uid)); if(c.wait != null) bc.wait = c.wait; if(c.hp != null) bc.hp = c.hp; if(c.maxHp != null) bc.maxHp = c.maxHp; return bc; });
  const s = {e, P, defs, stats, events, A: null, B: null}; s.A = put(1, o.A); s.B = put(2, o.B); return s;
}
const fits = (k, id)=> E.fieldKindMatch(D0[id], (FK[k] || {match: k}).match || k);
const combat = (s, first)=> s.e.resolveCombat(s.P, sideOf, s.stats, s.events, first || 2);
const roundStart = (s, r)=> s.e.roundStart(s.P, r, sideOf, s.stats, s.events);
const hitsBy = (s, side)=> s.events.filter(ev=> ev.type === 'hit' && ev.side === side && !ev.counter);
const sumDmg = l=> l.reduce((t, ev)=> t + (ev.dmg || 0), 0);
const fkTicks = (s, id)=> s.events.filter(ev=> ev.type === 'fieldTick' && ev.field === 'fieldKind' && (!id || ev.fk === id));
// plain cards for the scenes (each checked against its filter, so a taxonomy change shows here first)
const BEAVER = 'beaver-builder', SHREW = 'bog-shrew', CHIP = 'acorn-chipmunk', RABBIT = 'burrow-rabbit', SWIFT = 'alpine-swift', IMP = 'ash-imp',
  GAR = 'alligator-gar', WOLF = 'bucketknee-wolf', SQUIRREL = 'acorn-pelter-squirrel', BIG = 'otter-shieldback';
ok(fits('beaverLumber', BEAVER) && !fits('beaverLumber', SHREW), '3. the scene cards: a Beaver and a shrew that is not one');
ok(fits('tunnelers', CHIP) && !fits('tunnelers', SWIFT) && fits('meadowDash', RABBIT) && !fits('meadowDash', SHREW), '3. the scene cards: a burrower, a rabbit');
ok(fits('stormFlyers', SWIFT) && !fits('stormFlyers', SHREW) && fits('emberKin', IMP) && !fits('emberKin', SHREW), '3. the scene cards: a Flyer, a Volcanic unit');
ok(fits('tideSwimmers', GAR) && !fits('tideSwimmers', SHREW) && fits('wolfMoon', WOLF) && !fits('wolfMoon', SHREW) && fits('kelpCover', GAR), '3. the scene cards: an Aquatic fish, a Wolf');

// spawn: Lumber to the side of each Beaver played, not for others; 'home' only for B
{ const base = {A: [{id: BEAVER}, {id: SHREW}], B: [{id: BEAVER}, {id: SHREW}]}, off = scene(base), on = scene(Object.assign({rules: {fieldKinds: ['beaverLumber']}}, base));
  ok(on.P[1].lumber - off.P[1].lumber === 1 && on.P[2].lumber - off.P[2].lumber === 1, `3. spawn: each side gets 1 Lumber for its Beaver, none for the shrew (A +${on.P[1].lumber - off.P[1].lumber}, B +${on.P[2].lumber - off.P[2].lumber})`);
  ok(on.events.filter(ev=> ev.type === 'lumber' && ev.fieldKind === 'beaverLumber').length === 2, '3. spawn: one lumber event a Beaver, tagged with its field kind');
  const home = scene(Object.assign({rules: {fieldKinds: [{id: 'beaverLumber', side: 'home'}]}}, base));
  ok(home.P[1].lumber === off.P[1].lumber && home.P[2].lumber - off.P[2].lumber === 1, '3. spawn: side home pays the map\'s side (B) only'); }
// spawn: +1/+1 for burrowers, Wet / Wait for the player's units only, a granted skill
{ const base = {A: [{id: CHIP}, {id: SWIFT}], B: [{id: CHIP}, {id: SWIFT}]}, off = scene(base);
  const on = scene(Object.assign({rules: {fieldKinds: ['tunnelers']}}, base));
  ok([0, 1].every(i=> on.A[i].maxHp - off.A[i].maxHp === (i ? 0 : 1) && on.B[i].maxHp - off.B[i].maxHp === (i ? 0 : 1) && on.A[i].atk - off.A[i].atk === (i ? 0 : 1)), '3. spawn: Tunnelers +1/+1 on the burrower of each side, not the Flyer');
  ok(fkTicks(on, 'tunnelers').length === 2 && fkTicks(on, 'tunnelers').every(ev=> ev.hook === 'spawn' && ev.atk === 1 && ev.hp === 1), '3. spawn: a fieldTick for each');
  const wet = scene(Object.assign({rules: {fieldKinds: ['awayWet']}}, base));
  ok(wet.A.every(c=> c.water > 0) && wet.B.every(c=> !(c.water > 0)), '3. spawn: awayWet: the player\'s units arrive Wet, the CPU\'s do not');
  const chill = scene(Object.assign({rules: {fieldKinds: ['awayChill']}}, base));
  ok(chill.A.every((c, i)=> c.wait === off.A[i].wait + 1) && chill.B.every((c, i)=> c.wait === off.B[i].wait), '3. spawn: awayChill: +1 Wait on side A only');
  const flip = scene(Object.assign({rules: {fieldKinds: ['awayChill'], fieldKindsHome: 'A'}}, base));
  ok(flip.B.every((c, i)=> c.wait === off.B[i].wait + 1) && flip.A.every((c, i)=> c.wait === off.A[i].wait), '3. spawn: fieldKindsHome A turns home and away round');
  const dash = scene({rules: {fieldKinds: ['meadowDash']}, A: [{id: RABBIT}, {id: SHREW}]});
  ok(dash.defs[dash.A[0].defId].effects.quick === true && !dash.defs[dash.A[1].defId].effects.quick, '3. spawn: meadowDash grants Quick to the rabbit only'); }

// round: heal on the map's side, field damage on Flyers, count / odds / every / once; `when`
{ const mk = (fk, o)=>{ const s = scene(Object.assign({rules: {fieldKinds: fk}, A: [{id: BIG, hp: 3}, {id: SHREW, hp: 2}], B: [{id: BIG, hp: 3}, {id: SHREW, hp: 2}, {id: CHIP, hp: 1}]}, o || {})); return s; };
  const s = mk(['homeMend']); roundStart(s, 2);
  ok(s.B.map(c=> c.hp).join() === '4,3,2' && s.A.map(c=> c.hp).join() === '3,2', `3. round: homeMend heals the map's side 1 a round, not the player's (B ${s.B.map(c=> c.hp)}, A ${s.A.map(c=> c.hp)})`);
  const c1 = mk([{id: 'homeMend', count: 1}], {seed: 5}), c2 = mk([{id: 'homeMend', count: 1}], {seed: 5}); roundStart(c1, 2); roundStart(c2, 2);
  ok(fkTicks(c1).length === 1 && JSON.stringify(c1.B.map(c=> c.hp)) === JSON.stringify(c2.B.map(c=> c.hp)), '3. round: count 1 heals one unit, the same one on the same seed');
  const z = mk([{id: 'homeMend', odds: 0}]), all = mk([{id: 'homeMend', odds: 100}]); roundStart(z, 2); roundStart(all, 2);
  ok(fkTicks(z).length === 0 && fkTicks(all).length === 3, '3. round: odds 0 heals none, odds 100 all three');
  const ev = mk([{id: 'homeMend', every: 3}]); roundStart(ev, 2); const after2 = fkTicks(ev).length; roundStart(ev, 3);
  ok(after2 === 0 && fkTicks(ev).length === 3, '3. round: every 3 waits for round 3');
  const once = mk([{id: 'homeTithe', every: 1, once: true}]), l0 = once.P[2].lumber; roundStart(once, 2); roundStart(once, 3);
  ok(once.P[2].lumber - l0 === 1 && once.P[1].lumber === mk([]).P[1].lumber, '3. round: once pays the map\'s side 1 Lumber, the first time only');
  const tithe = mk(['homeTithe']), t0 = tithe.P[2].lumber; roundStart(tithe, 2); roundStart(tithe, 3);
  ok(tithe.P[2].lumber - t0 === 1, '3. round: homeTithe pays on round 3 (every 3)');
  const fly = (fk)=>{ const x = scene({rules: {fieldKinds: fk}, A: [{id: SWIFT}, {id: SHREW}], B: [{id: SWIFT}, {id: SHREW}]}); const hp0 = [...x.A, ...x.B].map(c=> c.hp); roundStart(x, 2); return [...x.A, ...x.B].map((c, i)=> hp0[i] - c.hp).join(); };
  ok(fly([{id: 'stormFlyers', when: null}]) === '1,0,1,0', '3. round: stormFlyers: 1 to each Flyer on both sides, none to the others');
  ok(fly(['stormFlyers']) === '0,0,0,0', '3. round: stormFlyers waits for a Thunderstorm fight (when: storm)'); }

// hit: the map's side's hits +1, the fish takes 1 less, shots too, never the bramble
{ const base = {A: [{id: SHREW, wait: 0, hp: 12, maxHp: 12}], B: [{id: BIG, wait: 0}]};
  const off = scene(base); combat(off); const on = scene(Object.assign({rules: {fieldKinds: [{id: 'homeNightRaid', when: null}]}}, base)); combat(on);
  const a0 = hitsBy(off, 'A')[0], a1 = hitsBy(on, 'A')[0], b0 = hitsBy(off, 'B')[0], b1 = hitsBy(on, 'B')[0];
  ok(a0 && a1 && b0 && b1 && b1.dmg === b0.dmg + 1 && a1.dmg === a0.dmg, `3. hit: homeNightRaid: B's swing +1 (${b0 && b0.dmg} -> ${b1 && b1.dmg}), A's unchanged (${a0 && a0.dmg} -> ${a1 && a1.dmg})`);
  const night = scene(Object.assign({rules: {fieldKinds: ['homeNightRaid'], phase: 'day'}}, base)); combat(night); const nightOff = scene(Object.assign({rules: {phase: 'day'}}, base)); combat(nightOff);
  ok(hitsBy(night, 'B')[0].dmg === hitsBy(nightOff, 'B')[0].dmg, '3. hit: homeNightRaid waits for the night (by day no change)');
  const kb = {A: [{id: GAR, wait: 0}], B: [{id: BIG, wait: 0}]}, k0 = scene(kb); combat(k0); const k1 = scene(Object.assign({rules: {fieldKinds: [{id: 'kelpCover', when: null}]}}, kb)); combat(k1);
  ok(hitsBy(k1, 'B')[0].dmg === Math.max(0, hitsBy(k0, 'B')[0].dmg - 1) && hitsBy(k1, 'A')[0].dmg === hitsBy(k0, 'A')[0].dmg, '3. hit: kelpCover (as target): the fish takes 1 less; its own swing unchanged');
  const sb = {A: [{id: SQUIRREL, wait: 0}], B: [{id: BIG, wait: 0}], hq: 99}, s0 = scene(sb); combat(s0); const s1 = scene(Object.assign({rules: {fieldKinds: [{side: 'away', on: 'hit', match: {}, dmg: 1}]}}, sb)); combat(s1);
  const n0 = hitsBy(s0, 'A').filter(ev=> ev.dmg > 0), n1 = hitsBy(s1, 'A').filter(ev=> ev.dmg > 0);
  ok(n1.length >= 2 && n1.length === n0.length && sumDmg(n1) === sumDmg(n0) + n1.length, `3. hit: the player's swing and arrow each +1 (${n1.length} hits, ${sumDmg(n0)} -> ${sumDmg(n1)})`);
  const q = {A: [{id: SHREW, wait: 0}], B: [], hq: 99}, q0 = scene(q); combat(q0); const q1 = scene(Object.assign({rules: {fieldKinds: [{side: 'away', on: 'hit', match: {}, dmg: 1}]}}, q)); combat(q1);
  ok(q1.P[2].hq.hp === q0.P[2].hq.hp && q0.P[2].hq.hp < 99, '3. hit: a swing at the bramble gains nothing'); }

// aura: Armor on the map's side, Attack for Volcanic units, Health for the player's, Speed in the tide; `when` by night
{ const base = {A: [{id: SHREW, wait: 0}], B: [{id: BIG, wait: 0}]}, off = scene(base); combat(off);
  const on = scene(Object.assign({rules: {fieldKinds: ['homeArmor']}}, base)); combat(on);
  ok(hitsBy(on, 'A')[0].dmg === Math.max(0, hitsBy(off, 'A')[0].dmg - 1) && hitsBy(on, 'B')[0].dmg === hitsBy(off, 'B')[0].dmg, `3. aura: homeArmor: hits on the map's units 1 less (${hitsBy(off, 'A')[0].dmg} -> ${hitsBy(on, 'A')[0].dmg}), on the player's unchanged`);
  const em = scene({rules: {fieldKinds: ['emberKin']}, A: [{id: IMP}, {id: SHREW}], B: [{id: IMP}]}); roundStart(em, 2);
  ok(em.A[0].phaseAtk === 1 && !em.A[1].phaseAtk && em.B[0].phaseAtk === 1, '3. aura: emberKin: +1 Attack on each Volcanic unit, both sides, not the shrew');
  const hb = {A: [{id: SHREW}], B: [{id: SHREW}]}, hp = scene(Object.assign({rules: {fieldKinds: [{side: 'away', on: 'aura', match: {}, hp: 2}]}}, hb)), h0 = scene(hb); roundStart(hp, 2); roundStart(h0, 2);
  ok(hp.A[0].maxHp === h0.A[0].maxHp + 2 && hp.A[0].phaseHp === 2 && hp.B[0].maxHp === h0.B[0].maxHp, '3. aura: +2 Health on the player\'s side only (a situational +2, as Nocturnal\'s)');
  const sp = scene({rules: {fieldKinds: [{id: 'tideSwimmers', when: null}]}, A: [{id: GAR}, {id: SHREW}]}); roundStart(sp, 2);
  const sp2 = scene({rules: {fieldKinds: ['tideSwimmers']}, A: [{id: GAR}]}); roundStart(sp2, 2);
  ok(sp.A[0].speed === 1 && !sp.A[1].speed && !sp2.A[0].speed, '3. aura: tideSwimmers: Speed +1 on the fish; with no tide, none');
  const nightW = scene({rules: {fieldKinds: ['wolfMoon'], phase: 'night'}, A: [{id: WOLF}]}), dayW = scene({rules: {fieldKinds: ['wolfMoon'], phase: 'day'}, A: [{id: WOLF}]});
  roundStart(nightW, 2); roundStart(dayW, 2);
  ok(nightW.A[0].phaseAtk >= 1 && (nightW.A[0].phaseAtk || 0) - (dayW.A[0].phaseAtk || 0) === 1, '3. aura: wolfMoon +1 Attack by night, not by day'); }

// ---- 4. deterministic; off is off
function play(rules, seed, deckA, deckB){ const e = E.makeSimEngine(Object.assign({}, D0), E.mulberry32(seed), {recordEvents: true, rules}), stats = {}, events = [];
  const P = {1: e.newPlayer(1, deckA), 2: e.newPlayer(2, deckB)}; e.draw(P[1], 3, 'A', stats, events); e.draw(P[2], 3, 'B', stats, events);
  let winner = 0;
  for(let round = 1; round <= 40; round++){ e.setSuddenDeath(round >= E.SUDDEN_DEATH_ROUND, round >= E.SUDDEN_DEATH_CASTLE_ROUND ? 2 : 1);
    [1, 2].forEach(p=>{ P[p].playedThisTurn = false; P[p].discardUsedThisTurn = false; });
    if(round > 1) e.roundStart(P, round, sideOf, stats, events);
    e.aiTakeTurn(P, sideOf, 1, stats, events); e.aiTakeTurn(P, sideOf, 2, stats, events);
    if(e.resolveCombat(P, sideOf, stats, events, round % 2 === 0 ? 1 : 2)){ winner = P[1].hq.hp <= 0 ? 2 : 1; break; }
    e.draw(P[1], 1, 'A', stats, events); e.draw(P[2], 1, 'B', stats, events); }
  return {winner, sig: JSON.stringify(events), events}; }
{ const dA = {[BEAVER]: 4, [SWIFT]: 3, [CHIP]: 3, [RABBIT]: 3, [GAR]: 3}, dB = {[SHREW]: 4, [IMP]: 3, [WOLF]: 3, [BIG]: 3, [SQUIRREL]: 3};
  const changeling = [...Object.keys(dA), ...Object.keys(dB)].some(id=> (D0[id].effects || {}).changeling); ok(!changeling, '4. the test decks hold no Changeling (it would fit every type)');
  for(const seed of [11, 12]){ const none = play({}, seed, dA, dB), empty = play({fieldKinds: []}, seed, dA, dB);
    const nobody = play({fieldKinds: [{side: 'both', on: 'aura', match: {family: ['Dragon']}, atk: 1, armor: 1, speed: 1}, {side: 'both', on: 'round', match: {family: ['Dragon']}, heal: 1, count: 1, odds: 50},
      {side: 'both', on: 'spawn', match: {family: ['Dragon']}, lumber: 1, status: {freeze: 1}}, {side: 'both', on: 'hit', match: {family: ['Dragon']}, dmg: 1}]}, seed, dA, dB);
    ok(none.sig === empty.sig && none.sig === nobody.sig, `4. seed ${seed}: no field kind, an empty list and kinds nobody fits play the same fight, event for event`);
    const all1 = play({fieldKinds: KEYS}, seed, dA, dB), all2 = play({fieldKinds: KEYS}, seed, dA, dB);
    ok(all1.sig === all2.sig, `4. seed ${seed}: the whole catalogue plays the same fight twice alike`);
    ok(all1.sig !== none.sig && all1.events.some(ev=> ev.type === 'fieldTick' && ev.field === 'fieldKind'), `4. seed ${seed}: and it changes the fight (${all1.events.filter(ev=> ev.field === 'fieldKind').length} field-kind ticks)`); } }

console.log(fail ? `fieldkinds1: ${fail} of ${checks} checks failed` : `fieldkinds1: all ${checks} checks passed`);
process.exit(fail ? 1 : 0);
