#!/usr/bin/env node
// 2026-12-30 (package SKILLS3, owner 12-30 11:47 and 17:40; rules and sources: docs/knowledge/muster-unleash.md): Muster and Unleash.
'use strict';
const fs = require('fs'), path = require('path'), H = require('./lib/harness.js'), SC = require('../tools/skill_costs.js');
const E = H.Engine, ROOT = H.ROOT, J = f=> JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const so = id=> id === 1 ? 'A' : 'B', T = (...ts)=> ({triggers: ts});
const U = (id, effects, o)=> Object.assign({id, name:id, attack:2, health:20, wait:0, cost:0, archetypes:['Misc'], effects: effects || {}}, o || {});
const M = (fit, x)=> T(Object.assign({on:'onKill', do:'muster'}, fit ? {fit} : {}, x));
const defs = Object.assign({}, H.loadCardDefs()); [
  U('any', M()), U('low', M({wait:'<=2'})), U('three', M(null, {count:3})), U('foe', M(null, {who:'enemy'})), U('perish', T({on:'onDeath', do:'muster'}), {health:1}),
  U('both', T({on:'onSpawn', do:'gain', resource:'lumber', amount:1}, {on:'onPlay', do:'gain', resource:'stone', amount:1})), U('onlyPlay', T({on:'onPlay', do:'gain', resource:'stone', amount:1}), {wait:2}),
  U('big', {}, {attack:9, health:30, wait:5, cost:4}), U('wolf', {flying:true, armor:2}, {wait:1, cost:1, archetypes:['Wolf']}), U('watch', T({on:'onAllySpawn', do:'gain', resource:'lumber', amount:1}, {on:'onAllyPlayed', do:'gain', resource:'grace', amount:1})),
  U('spell', {}, {cardType:'spell', spell:{do:'mend', amount:1}}), U('stone', {}, {stoneCost:2})].forEach(d=>{ defs[d.id] = d; });
const all = pl=> [...pl.row.left, ...pl.row.center, ...pl.row.right];
function mk(seed, mode){ const e = E.makeSimEngine(defs, E.mulberry32(seed || 5), {recordEvents:true, battleMode: mode || 'open'}); const P = {1: e.newPlayer(1, {}), 2: e.newPlayer(2, {})}; P[1].hand = []; P[2].hand = []; return {e, P}; }
let U0 = 90000; const hand = (P, pid, ...ids)=> ids.forEach(id=> P[pid].hand.push({uid: ++U0, defId: id}));
const spawn = (e, P, pid, id, slot, ev)=>{ e.debugSpawnCard(P, so, pid, id, slot || 0, {}, ev || []); return all(P[pid]).filter(c=> c.defId === id).pop(); };
const fire = (e, P, c, hook)=>{ const ev = []; e.debugFireTrigger(P, so, c.uid, hook || 'onKill', {}, ev); return ev; };
const on = (P, pid)=> all(P[pid]).filter(c=> !c.gap && c.hp > 0).map(c=> c.defId).sort().join();

// ---- 1. a card from the hand onto the field, unpaid, its Wait as printed
{ const {e, P} = mk(); const c = spawn(e, P, 1, 'any'); hand(P, 1, 'big'); const l0 = P[1].lumber, ev = fire(e, P, c); const b = all(P[1]).find(x=> x.defId === 'big');
  ok(b && !P[1].hand.length && P[1].lumber === l0 && b.wait === 5 && Math.abs(b.slot) === 1 && !P[1].playedThisTurn, `1. Muster any: big (cost 4) comes beside it, unpaid, Wait 5, no play used (${on(P, 1)}, ${b && b.wait}, slot ${b && b.slot})`);
  ok(ev.filter(x=> x.type === 'spawn' && x.kind === 'muster').length === 1, '1. one spawn event {kind: muster}'); }
{ const {e, P} = mk(); const c = spawn(e, P, 1, 'any'); const ev = fire(e, P, c); ok(on(P, 1) === 'any' && !ev.some(x=> x.type === 'spawn'), '1. an empty hand: nothing happens'); hand(P, 1, 'spell'); fire(e, P, c); ok(on(P, 1) === 'any' && P[1].hand.length === 1, '1. a spell is no unit to muster'); }
{ const {e, P} = mk(); const c = spawn(e, P, 1, 'three'); hand(P, 1, 'big', 'wolf'); fire(e, P, c); ok(on(P, 1) === 'big,three,wolf' && !P[1].hand.length, `1. Muster 3 with two in hand: two (${on(P, 1)})`); }
{ const got = new Set(); for(let s = 1; s <= 30; s++){ const {e, P} = mk(s); const c = spawn(e, P, 1, 'any'); hand(P, 1, 'big', 'wolf', 'stone'); fire(e, P, c); got.add(on(P, 1)); } ok(got.size === 3, `1. at random among those that fit (${got.size} of 3)`);
  const one = ()=>{ const {e, P} = mk(9); const c = spawn(e, P, 1, 'any'); hand(P, 1, 'big', 'wolf', 'stone'); fire(e, P, c); return on(P, 1); }; ok(one() === one(), '1. the same seed, the same card'); }
{ const {e, P} = mk(5, 'gravity'); const c = spawn(e, P, 1, 'any', 'left'); hand(P, 1, 'big'); fire(e, P, c); ok(on(P, 1) === 'any,big', `1. packed rows too (${on(P, 1)})`); }
{ const {e, P} = mk(); const c = spawn(e, P, 1, 'perish'); hand(P, 1, 'big'); e.debugDamage(P, so, c.uid, 5, {}, []); ok(on(P, 1) === 'big', `1. On Perish: Muster (${on(P, 1)})`); }
// ---- 2. what it may be
{ const fits = (fit, id)=>{ const {e, P} = mk(); defs.probe = U('probe', M(fit)); const e2 = E.makeSimEngine(defs, E.mulberry32(5), {recordEvents:true, battleMode:'open'}); const c = spawn(e2, P, 1, 'probe'); hand(P, 1, id); fire(e2, P, c); return !P[1].hand.length; };
  const cases = [[{wait:'<=2'}, 'wolf', 1], [{wait:'<=2'}, 'big', 0], [{wait:'>=3'}, 'big', 1], [{wait:'==5'}, 'big', 1], [{wait:'==4'}, 'big', 0], [{cost:'<=1'}, 'wolf', 1], [{cost:'<=1'}, 'big', 0], [{cost:'==2'}, 'stone', 1], [{attack:'>=5'}, 'big', 1], [{attack:'>=5'}, 'wolf', 0],
    [{health:'>=25'}, 'big', 1], [{health:'<=20'}, 'big', 0], [{armor:'>=2'}, 'wolf', 1], [{armor:'>=1'}, 'big', 0], [{type:'Wolf'}, 'wolf', 1], [{type:'Wolf'}, 'big', 0], [{skill:'flying'}, 'wolf', 1], [{skill:'flying'}, 'big', 0], [{type:'Wolf', wait:'<=1', skill:'flying'}, 'wolf', 1], [{type:'Wolf', cost:'>=3'}, 'wolf', 0]];
  const bad = cases.filter(([f, id, w])=> fits(f, id) !== !!w); ok(!bad.length, '2. Wait, cost (every resource), Attack, Health, Armor, type, a held skill, together: ' + JSON.stringify(bad)); }
// ---- 3. the enemy musters
{ const {e, P} = mk(); const c = spawn(e, P, 1, 'foe'); hand(P, 1, 'wolf'); hand(P, 2, 'big'); const ev = fire(e, P, c); ok(on(P, 2) === 'big' && P[1].hand.length === 1 && !P[2].hand.length, `3. the enemy musters from its own hand onto its own side (${on(P, 2)})`); ok(ev.some(x=> x.kind === 'muster' && x.side === 'B'), '3. the event names its side'); }
// ---- 4. On Emerge however it arrives, Unleash only from the hand
{ const {e, P} = mk(); hand(P, 1, 'both'); const s0 = P[1].stone || 0, l0 = P[1].lumber; e.placeCard(P, so, 1, P[1].hand[0].uid, 0, {}, []); ok((P[1].stone || 0) === s0 + 1 && P[1].lumber === l0 + 1, '4. played from hand: On Emerge and Unleash'); }
{ const {e, P} = mk(); const c = spawn(e, P, 1, 'any'); hand(P, 1, 'both'); const s0 = P[1].stone || 0, l0 = P[1].lumber; fire(e, P, c); ok((P[1].stone || 0) === s0 && P[1].lumber === l0 + 1, '4. mustered: On Emerge, no Unleash'); }
{ const {e, P} = mk(); hand(P, 1, 'onlyPlay'); const s0 = P[1].stone || 0, ev = []; e.placeCard(P, so, 1, P[1].hand[0].uid, 0, {}, ev); ok((P[1].stone || 0) === s0 + 1 && ev.filter(x=> x.type === 'triggerFired' && x.hook === 'onPlay').length === 1, '4. Unleash goes off while it Waits, once'); }
{ const {e, P} = mk(); spawn(e, P, 1, 'watch', 0); const c = spawn(e, P, 1, 'any', 1); hand(P, 1, 'big'); const l0 = P[1].lumber, g0 = P[1].grace || 0; fire(e, P, c); ok(P[1].lumber === l0 + 1 && (P[1].grace || 0) === g0, '4. for others a mustered card is spawned, not played'); }
// ---- 5. registry and prices
ok(E.TRIGGER_KEYS.includes('onPlay') && E.ACTION_KEYS.includes('muster'), '5. the engine lists both');
{ const K = SC.make(J('canonical/skill-costs.json')), S = (fit, x)=> K.cardS(M(fit, x)); ok(!S().missing.length && !K.cardS(T({on:'onPlay', do:'drawCard', count:1})).missing.length, '5. both have a price'); ok(S().S > S({wait:'<=2'}).S && S().S > S({type:'Wolf'}).S && S({cost:'>=3'}).S === S().S && S(null, {who:'enemy'}).S < 0, `5. Any is the dearest, the enemy's is a drawback (${[S(), S({wait:'<=2'}), S({type:'Wolf'}), S(null, {who:'enemy'})].map(x=> x.S)})`); }
// ---- 6. what a player reads
{ const G = require('./lib/app-registry.js'), say = t=> G.triggerPreviewText(Object.assign({on:'onKill', do:'muster'}, t));
  const want = [[{}, 'On Kill, muster any unit.'], [{fit:{type:'Wolf'}}, 'On Kill, muster a Wolf unit.'], [{fit:{wait:'<=2'}}, 'On Kill, muster a unit (Wait ≤ 2).'], [{on:'onPlay', count:2, fit:{type:'Bird', cost:'==0', skill:'flying'}}, 'Unleash, muster 2 Bird units (Cost = 0, Flying).'], [{who:'enemy'}, 'On Kill, the enemy musters any unit.'], [{who:'enemy', fit:{health:'<=4', attack:'>=1', armor:'==0'}}, 'On Kill, the enemy musters a unit (Attack ≥ 1, Health ≤ 4, Armor = 0).']];
  want.forEach(([t, w])=> ok(say(t) === w, `6. "${w}" (${say(t)})`));
  const u = G.TRIGGER_DEFS.find(t=> t.key === 'onPlay'), e = G.TRIGGER_DEFS.find(t=> t.key === 'onSpawn'); ok(/not when an ability brings it/.test(u.desc) && /mustered/.test(e.desc) && /Unleash doesn't/.test(G.ACTION_DEFS.find(a=> a.key === 'muster').desc), '6. the help of all three says who fires when'); }
console.log(`skills3-2026-12-30: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
