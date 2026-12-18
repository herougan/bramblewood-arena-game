#!/usr/bin/env node
// DEATH0 (2026-12-19, owner 03:03: "If a creature reaches 0hp or below (e.g. during the simulation), it dying is queued as next 'event'."):
// a unit is dead the moment its Health reaches 0. Each case failed on the engine before DEATH0:
//  - Sap after Thorns: a Sap attacker the Thorns dropped to 0 healed itself back and lived (seen in road fights: Cave Bat Swarm, Cave Flitter);
//  - Health gained between the fall and the death check (a buff, Frostbite, a heal) saved the unit;
//  - a unit a status tick or a shot dropped waited for every other unit's tick (or the rest of the volley) before it died.
// And the skills whose text keeps a unit alive still do, at the fall: Endurance (1 Health, once), Thanatosis (plays dead at 1), Undead (dies, returns).
// Review fixes (12-19; 4 checks red on the first DEATH0 engine): the coin holder's side ticks first (COIN1), a stack Thanatosis cleared logs no
// tick, Scorching picks again past a unit a death took, the field's loops (Wildfire Front ...) settle per unit; test 2 runs the engine's own paths.
'use strict';
const H = require('./lib/harness.js'), E = H.Engine;
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const so = id=> id === 1 ? 'A' : 'B';
const U = (id, effects, o)=> Object.assign({id, name: id, attack: 0, health: 10, wait: 0, cost: 0, effects: effects || {}}, o || {});
const defs = Object.assign({}, H.loadCardDefs(), {
  'd0-leech': U('d0-leech', {sap: 3}, {attack: 3, health: 1}),
  'd0-thorny': U('d0-thorny', {thorns: 2}, {health: 30}),
  'd0-dummy': U('d0-dummy', {}, {health: 10}),
  'd0-frail': U('d0-frail', {}, {health: 2}),
  'd0-volley': U('d0-volley', {volley: 3}, {health: 10}),
  'd0-endure': U('d0-endure', {endurance: true}, {health: 4}),
  'd0-possum': U('d0-possum', {thanatosis: true}, {health: 4}),
  'd0-undead': U('d0-undead', {undead: true}, {health: 4}),
  'd0-frosty': U('d0-frosty', {frostbite: 3, weakness: ['cold']}, {health: 2}),
  'd0-regen': U('d0-regen', {regen: 3}, {health: 3}),
  'd0-brute': U('d0-brute', {}, {attack: 5, health: 30}),
  'd0-bomb': U('d0-bomb', {triggers: [{on: 'onDeath', do: 'damage', amount: 2, who: 'ally', sub: 'adjacent', dmgType: 'physical'}]}, {health: 1}),
  'd0-one': U('d0-one', {}, {health: 1}),
});
function mkR(seed, rules){ const e = E.makeSimEngine(defs, E.mulberry32(seed), {recordEvents: true, battleMode: 'open', rules}); return {e, P: {1: e.newPlayer(1, {}), 2: e.newPlayer(2, {})}}; }
const all = pl=> [...pl.row.left, ...pl.row.center, ...pl.row.right].filter(c=> c && !c.gap);
function mk(seed){ const e = E.makeSimEngine(defs, E.mulberry32(seed || 7), {recordEvents: true, battleMode: 'open'}); return {e, P: {1: e.newPlayer(1, {}), 2: e.newPlayer(2, {})}}; }
function put(e, P, pid, id, side){ e.debugSpawnCard(P, so, pid, id, side || 'left', {}, []); return all(P[pid]).filter(x=> x.defId === id).reduce((a, x)=> (!a || x.uid > a.uid) ? x : a, null); }
const on = (P, u)=> [1, 2].some(pid=> all(P[pid]).includes(u));
const idx = (ev, f)=> ev.findIndex(f);

// ---- 1. Sap after Thorns: the attacker the Thorns dropped dies; its Sap does not bring it back
{ const {e, P} = mk(); const a = put(e, P, 1, 'd0-leech', 'center'); put(e, P, 2, 'd0-thorny', 'center');
  const ev = []; e.resolveCombat(P, so, {}, ev, 1);
  ok(ev.some(x=> x.type === 'thorns' || (x.type === 'statusFx' && /thorn/i.test(x.kind || ''))) || a.hp <= 0, 'setup: the Thorns struck the attacker');
  ok(!on(P, a), `Sap after Thorns: the attacker at 0 dies (still on the board at ${a.hp} Health: ${on(P, a)})`);
  ok(!ev.some(x=> x.type === 'sap' && x.attUid === a.uid), 'Sap after Thorns: no Sap heal for a unit at 0');
  ok(ev.some(x=> x.type === 'death' && x.uid === a.uid), '... with its death event'); }

// ---- 2. Health gained after the fall does not count, on the engine's own paths (review 12-19: no hand-set Health)
// a) the round's turn on a Frigid field: the cold drops a unit weak to cold, then its Frostbite grew it back (+3/+3) before the sweep
{ const {e, P} = mk(); e.setField('frozen'); const u = put(e, P, 1, 'd0-frosty');
  const ev = []; e.roundStart(P, 2, so, {}, ev);
  ok(ev.some(x=> x.type === 'fieldTick' && x.field === 'frozen' && x.uid === u.uid && x.dmg), 'setup: the cold chilled and hurt the unit weak to cold');
  ok(!on(P, u) && ev.some(x=> x.type === 'death' && x.uid === u.uid), `the cold's victim dies; its Frostbite does not bring it back (left at ${u.hp})`);
  ok(!ev.some(x=> x.type === 'statusFx' && x.kind === 'frostbite' && x.targetUid === u.uid), '... and gets no Frostbite growth at 0'); }
// b) the owner's case: a unit with a heal due at the turn (its own Regeneration) dies to the blow that drops it; the heal never comes
{ const {e, P} = mk(); const u = put(e, P, 1, 'd0-regen', 'center'); put(e, P, 2, 'd0-brute', 'center');
  const ev = []; e.resolveCombat(P, so, {}, ev, 2); e.roundStart(P, 2, so, {}, ev); e.resolveCombat(P, so, {}, ev, 1);
  const blow = idx(ev, x=> x.type === 'hit' && x.targetUid === u.uid), d = idx(ev, x=> x.type === 'death' && x.uid === u.uid);
  ok(blow >= 0 && d > blow && !ev.slice(blow + 1, d).some(x=> x.type === 'hit' || /Tick$/.test(x.type)), `the blow (event ${blow}) is followed by its death (event ${d}), nothing between`);
  ok(!on(P, u) && !ev.slice(d).some(x=> (x.targetUid === u.uid || x.uid === u.uid) && x.type !== 'death' && (x.kind === 'regen' || x.type === 'regen' || x.type === 'heal')), 'its Regeneration at the turn never heals it'); }

// ---- 3. a status tick: the unit its tick drops dies straight after that tick, before the next unit's tick (was: after every tick)
{ const {e, P} = mk(); const a = put(e, P, 1, 'd0-frail', 'left'), b = put(e, P, 1, 'd0-dummy', 'right'); put(e, P, 2, 'd0-dummy', 'center');
  a.poison = 5; b.poison = 1; a.wait = b.wait = 9; // no swings: the ticks alone
  const ev = []; e.resolveCombat(P, so, {}, ev, 1);
  const tA = idx(ev, x=> x.type === 'poisonTick' && x.uid === a.uid), tB = idx(ev, x=> x.type === 'poisonTick' && x.uid === b.uid), dA = idx(ev, x=> x.type === 'death' && x.uid === a.uid);
  ok(tA >= 0 && tB >= 0 && dA > tA, 'setup: both tick, the frail one dies');
  ok(!ev.slice(tA + 1, dA).some(x=> /Tick$/.test(x.type)), `poison: its death (event ${dA}) comes before any other tick after its own (${tA}); the other unit ticked at ${tB}`); }

// ---- 4. a volley: the unit the first arrow drops dies before the next arrow flies (was: after the volley)
{ const {e, P} = mk(); const s = put(e, P, 1, 'd0-volley', 'center'); const f = put(e, P, 2, 'd0-frail', 'left'), g = put(e, P, 2, 'd0-dummy', 'right');
  const ev = []; e.resolveCombat(P, so, {}, ev, 1);
  const deaths = ev.map((x, i)=> x.type === 'death' && x.uid === f.uid ? i : -1).filter(i=> i >= 0);
  const hitF = idx(ev, x=> x.type === 'hit' && x.targetUid === f.uid && x.ranged !== false);
  ok(deaths.length === 1 && hitF >= 0, 'setup: the volley drops the frail unit');
  ok(!ev.slice(hitF + 1, deaths[0]).some(x=> x.type === 'arrow' || x.type === 'bolt'), `volley: no shot between the blow (event ${hitF}) and its death (event ${deaths[0]})`); }

// ---- 5. the skills that keep a unit alive act at the fall, as their text says
{ const {e, P} = mk(); const u = put(e, P, 1, 'd0-endure');
  e.damageCardFlat(u, 50, 'true'); u.hp += 3; const ev = []; e.removeDeadCards(P, so, {}, {}, ev);
  ok(on(P, u) && u.hp === 1 && ev.some(x=> x.type === 'statusFx' && x.kind === 'endurance'), `Endurance: it stays at 1 Health (the gain after the fall does not count): ${u.hp}`);
  e.damageCardFlat(u, 50, 'true'); e.removeDeadCards(P, so, {}, {}, []);
  ok(!on(P, u), 'Endurance: once a fight; the next fall is a death'); }
{ const {e, P} = mk(); const u = put(e, P, 1, 'd0-possum');
  e.damageCardFlat(u, 50, 'true'); const ev = []; e.removeDeadCards(P, so, {}, {}, ev);
  ok(on(P, u) && u.hp === 1 && !ev.some(x=> x.type === 'death' && x.uid === u.uid) && ev.some(x=> x.kind === 'thanatosis'), 'Thanatosis: it plays dead at 1 Health, no death'); }
{ const {e, P} = mk(); const u = put(e, P, 1, 'd0-undead');
  e.damageCardFlat(u, 50, 'true'); const ev = []; e.removeDeadCards(P, so, {}, {}, ev);
  const back = all(P[1]).find(c=> c.uid === u.uid);
  ok(ev.some(x=> x.type === 'death' && x.uid === u.uid) && ev.some(x=> x.type === 'revive' && x.uid === u.uid) && back && back.hp === 1 && !back.fell, 'Undead: it dies, then returns at 1 Health as a token');
  e.damageCardFlat(back, 50, 'true'); back.hp += 2; e.removeDeadCards(P, so, {}, {}, []);
  ok(!on(P, back), 'Undead: its second fall is final, Health gained since or not'); }

// ---- 7. review 12-19 (COIN1): a death settles per tick, so the coin holder's side ticks (and dies) first, not always player 1's
[1, 2].forEach(coin=>{ const {e, P} = mk(); const a = put(e, P, 1, 'd0-frail', 'left'), b = put(e, P, 2, 'd0-frail', 'left');
  a.poison = b.poison = 5; a.wait = b.wait = 9; const first = coin === 1 ? a : b, second = coin === 1 ? b : a;
  const ev = []; e.resolveCombat(P, so, {}, ev, coin);
  const d1 = idx(ev, x=> x.type === 'death' && x.uid === first.uid), t2 = idx(ev, x=> x.type === 'poisonTick' && x.uid === second.uid);
  ok(d1 >= 0 && t2 > d1, `coin with player ${coin}: its unit ticks and dies (event ${d1}) before the other side's tick (event ${t2})`); });

// ---- 8. review 12-19: Endurance holds at the first tick's fall; a second tick in the same upkeep can drop it again (now a death)
{ const {e, P} = mk(); const u = put(e, P, 1, 'd0-endure'); put(e, P, 2, 'd0-dummy', 'right'); u.hp = 2; u.poison = 3; u.gpoison = 2; u.wait = 9;
  const ev = []; e.resolveCombat(P, so, {}, ev, 2);
  const en = idx(ev, x=> x.kind === 'endurance' && x.targetUid === u.uid), g = idx(ev, x=> x.type === 'greaterPoisonTick' && x.uid === u.uid);
  ok(en >= 0 && g > en && !on(P, u), `Endurance: back at 1 after the Poison tick (event ${en}), the Greater Poison tick (event ${g}) drops it for good`); }
// ... Thanatosis clears its stacks as it plays dead: the stale tick list logs no 0-damage tick for it
{ const {e, P} = mk(); const u = put(e, P, 1, 'd0-possum'); put(e, P, 2, 'd0-dummy', 'right'); u.poison = 9; u.gpoison = 2; u.wait = 9;
  const ev = []; e.resolveCombat(P, so, {}, ev, 2);
  ok(ev.some(x=> x.kind === 'thanatosis' && x.targetUid === u.uid) && on(P, u), 'setup: the Poison tick drops it; it plays dead');
  ok(!ev.some(x=> x.type === 'greaterPoisonTick' && x.uid === u.uid), 'Thanatosis: no Greater Poison tick after its stacks were cleared'); }

// ---- 9. review 12-19: Scorching picks again when a death an earlier burn set off took its pick (was: the pick was used up)
{ let runs = 0, both = 0;
  for(let seed = 1; seed <= 60; seed++){ const {e, P} = mkR(seed, {heatLevel: 1}); e.setField('heatwave');
    const y = put(e, P, 1, 'd0-one', 'left'), x = put(e, P, 1, 'd0-bomb', 'center'), z = put(e, P, 1, 'd0-dummy', 'right');
    const ev = []; e.roundStart(P, 2, so, {}, ev);
    const heat = ev.filter(q=> q.type === 'fieldTick' && q.field === 'heatwave' && q.side === 'A');
    if(!heat.length || heat[0].uid !== x.uid) continue; runs++;
    if(heat.length === 2 && heat[1].uid === z.uid && !heat.some(q=> q.uid === y.uid)) both++; }
  ok(runs >= 5 && both === runs, `Scorching: when its first pick's death takes the other pick first, the wave still burns a second unit (${both} of ${runs} seeded runs)`); }

// ---- 10. review 12-19: the field's loops settle per unit too (Wildfire Front): the first unit it drops dies before the line reaches the next
{ const {e, P} = mkR(3, {wildfire: true}); const a = put(e, P, 1, 'd0-one', 'left'), b = put(e, P, 1, 'd0-one', 'right');
  const ev = []; e.roundStart(P, 2, so, {}, ev);
  const w = ev.map((q, i)=> q.type === 'fieldTick' && q.field === 'wildfire' ? i : -1).filter(i=> i >= 0), dA = idx(ev, q=> q.type === 'death' && q.uid === ev[w[0]].uid);
  ok(w.length === 2 && dA > w[0] && dA < w[1], `Wildfire Front: the first unit's death (event ${dA}) comes before the line burns the next (events ${w.join(', ')})`); }

// ---- 6. the same in the simulator: a seeded AI fight never leaves a unit at 0 between calls, nor brings one back from 0 without a death
{ const defs0 = H.loadCardDefs(), ids = H.fieldableIds(defs0); let rest = 0, games = 0;
  for(let m = 0; m < 6; m++){ const r = E.mulberry32(900 + m), pick = ()=> ids[Math.floor(r() * ids.length)], deck = ()=>{ const d = {}; for(let i = 0; i < 12; i++){ const id = pick(); d[id] = (d[id] || 0) + 1; } return d; };
    const res = E.simulateOneMatch(defs0, deck(), deck(), {rnd: E.mulberry32(77 + m), maxRounds: 30}); games++;
    [1, 2].forEach(pid=> all(res.players[pid]).forEach(c=>{ if(c.hp <= 0 || c.fell) rest++; })); }
  ok(rest === 0, `simulator: no unit left at 0 Health or fallen at the end of ${games} seeded fights (${rest})`); }

console.log(`death0: ${n - fail}/${n} passed`);
process.exit(fail ? 1 : 0);
