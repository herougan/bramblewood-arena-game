#!/usr/bin/env node
// 2026-12-02 (package ENG1202): three engine rules and their registry.
//   1. PREPARE1 (owner 12-02 23:08: "-N wait to a random ally 'waiting' card"): Prepare N, On Play: one random ally still Waiting loses N Wait (min 0);
//   2. COIN1 (owner 12-01 00:03: "If you have the 'coin' (priority), your skills go first on tie"): the coin holder (this round's first strike)
//      resolves first on round-start, upkeep (On Ready) and death-sweep ties, and its Ambush beats the other side's arrival (Pounce);
//   3. HUGE1 (owner 11-30 23:57: "takes up 2 slots. Is considered a -1"): two slots on an open board, one unit for targeting and turns, its
//      swing at what faces its own column else its tail, can't be moved, death frees both slots, priced -1;
//   4. registry: delivery, counters, prices (flagged estimates), PASSIVE_DEFS / icons / looks, the coin token, texts in the packs, carriers.
'use strict';
const fs = require('fs'), path = require('path');
const H = require('./lib/harness.js');
const E = H.Engine;
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8'), J = f=> JSON.parse(rd(f));
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const so = id=> id===1 ? 'A' : 'B';
const app = rd('arena_app.js');

const U = (id, effects, o)=> Object.assign({id, name:id, attack:0, health:50, wait:0, cost:0, effects: effects || {}}, o || {});
const lumberAt = on=> ({triggers:[{on, do:'gain', resource:'lumber', amount:1}]});
const defs = Object.assign({}, H.loadCardDefs(), {
  'e12-dummy': U('e12-dummy'), 'e12-wait3': U('e12-wait3', {}, {wait:3}), 'e12-wait1': U('e12-wait1', {}, {wait:1, attack:2}),
  'e12-prep2': U('e12-prep2', {prepare:2}, {wait:2}), 'e12-prep3': U('e12-prep3', {prepare:3}, {wait:2}),
  'e12-rs': U('e12-rs', lumberAt('onRoundStart')), 'e12-ready': U('e12-ready', lumberAt('onReady'), {wait:1}),
  'e12-ambush': U('e12-ambush', {ambush:3}, {health:5, wait:9}), 'e12-pounce': U('e12-pounce', {pounce:5}, {health:3, wait:9}),
  'e12-huge': U('e12-huge', {huge:true}, {attack:4, health:30}), 'e12-hit3': U('e12-hit3', {}, {attack:3, health:50}),
  'e12-wave': U('e12-wave', {wave:'right'}, {attack:1, health:50}),
  'e12-spawner': U('e12-spawner', {triggers:[{on:'onSpawn', do:'spawnCard', defId:'e12-dummy', count:1, near:true}]}),
  'e12-swipe': U('e12-swipe', {swipe:true}, {attack:3}), 'e12-sweep': U('e12-sweep', {sweep:true}, {attack:3}), 'e12-hype': U('e12-hype', {hype:1}, {wait:2}),
  'e12-restless': U('e12-restless', {restless:true}, {attack:1}),
});
const all = pl=> [...pl.row.left, ...pl.row.center, ...pl.row.right];
function mk(seed, o){ const e = E.makeSimEngine(defs, E.mulberry32(seed || 7), Object.assign({recordEvents:true, battleMode:'open'}, o || {}));
  return {e, P:{1:e.newPlayer(1, {}, {health:500}), 2:e.newPlayer(2, {}, {health:500})}}; }
const spawn = (e, P, pid, id, side, ev)=>{ const before = new Set(all(P[pid])); const okd = e.debugSpawnCard(P, so, pid, id, side, {}, ev || []); return okd ? all(P[pid]).find(c=> !before.has(c) && c.defId === id) || null : null; };
const moveTo = (P, pid, c, slot)=>{ c.slot = slot; const pl = P[pid], cs = all(pl); pl.row.center = cs.filter(x=> x.slot === 0); pl.row.left = cs.filter(x=> x.slot < 0).sort((a, b)=> b.slot - a.slot); pl.row.right = cs.filter(x=> x.slot > 0).sort((a, b)=> a.slot - b.slot); return c; };
const kinds = (ev, k)=> ev.filter(x=> x.type === 'statusFx' && x.kind === k);

// ================= 1. Prepare =================
{ const {e, P} = mk(); const w = spawn(e, P, 1, 'e12-wait3', 0), r = spawn(e, P, 1, 'e12-dummy', 1), foe = spawn(e, P, 2, 'e12-wait3', 0);
  const ev = []; const p = spawn(e, P, 1, 'e12-prep2', -1, ev);
  ok(w.wait === 1 && r.wait === 0 && p.wait === 2 && foe.wait === 3, '1. Prepare 2: the waiting ally 3 -> 1; the Ready ally, the Prepare unit and the enemy unchanged');
  const fx = kinds(ev, 'prepare'); ok(fx.length === 1 && fx[0].targetUid === w.uid && fx[0].amount === 2 && fx[0].wait === 1 && fx[0].attUid === p.uid, '1. one prepare event names the ally, N and the Wait left'); }
{ let hits = new Set(), wrong = 0;
  for(let seed = 1; seed <= 30; seed++){ const {e, P} = mk(seed); const a = spawn(e, P, 1, 'e12-wait3', 0), b = spawn(e, P, 1, 'e12-wait3', 1); spawn(e, P, 1, 'e12-dummy', -1); spawn(e, P, 1, 'e12-dummy', 2); spawn(e, P, 2, 'e12-wait3', 0);
    const ev = []; spawn(e, P, 1, 'e12-prep2', -2, ev); const t = kinds(ev, 'prepare')[0];
    if(!t || (t.targetUid !== a.uid && t.targetUid !== b.uid)) wrong++; else hits.add(t.targetUid === a.uid ? 'a' : 'b'); }
  ok(!wrong && hits.size === 2, `1. it picks only waiting allies, at random (30 seeds: both waiting allies picked, ${wrong} wrong picks)`); }
{ const {e, P} = mk(); const w = spawn(e, P, 1, 'e12-wait1', 0); const ev = []; spawn(e, P, 1, 'e12-prep3', 1, ev);
  ok(w.wait === 0 && kinds(ev, 'prepare')[0].amount === 1, '1. never below 0: Prepare 3 on Wait 1 takes 1');
  const ev2 = []; e.resolveCombat(P, so, {}, ev2, 1); ok(ev2.some(x=> x.type === 'hitHQ' && x.attUid === w.uid), '1. the prepared ally swings this round'); }
{ const {e, P} = mk(); spawn(e, P, 1, 'e12-dummy', 0); const ev = []; spawn(e, P, 1, 'e12-prep2', 1, ev); ok(!kinds(ev, 'prepare').length, '1. no waiting ally: nothing happens'); }

// ================= 2. The coin =================
const order = (ev, type)=> ev.filter(x=> x.type === type).map(x=> x.side).join('');
{ const {e, P} = mk(); spawn(e, P, 1, 'e12-rs', 0); spawn(e, P, 2, 'e12-rs', 0);
  const a = []; e.resolveCombat(P, so, {}, a, 1); const b = []; e.resolveCombat(P, so, {}, b, 2);
  ok(order(a, 'lumber') === 'AB' && order(b, 'lumber') === 'BA', `2. On Round Start ties: the first striker's first (coin A: ${order(a, 'lumber')}, coin B: ${order(b, 'lumber')})`); }
for(const fa of [1, 2]){ const {e, P} = mk(); spawn(e, P, 1, 'e12-ready', 0); spawn(e, P, 2, 'e12-ready', 0);
  const ev = []; e.resolveCombat(P, so, {}, ev, fa); const want = fa === 1 ? 'AB' : 'BA';
  ok(order(ev, 'ready') === want && order(ev, 'lumber') === want, `2. On Ready at the upkeep, coin ${so(fa)}: ${order(ev, 'ready')} (want ${want})`);
  ok(e.coinHolder() === (fa === 1 ? 2 : 1), `2. after the round the coin passes to ${so(fa === 1 ? 2 : 1)}`); }
// Pounce onto an Ambusher (the owner's example): whoever holds the coin strikes first; the one killed first does nothing
for(const coin of [1, 2]){ const {e, P} = mk(); e.resolveCombat(P, so, {}, [], coin === 1 ? 2 : 1); // an empty round: the coin is `coin`'s for the next plays
  ok(e.coinHolder() === coin, `2. coin set to ${so(coin)}`);
  const amb = spawn(e, P, 2, 'e12-ambush', 0); const ev = []; const pc = spawn(e, P, 1, 'e12-pounce', 0, ev);
  const first = ev.find(x=> x.type === 'pounce' || x.type === 'ambush');
  if(coin === 1) ok(first && first.type === 'pounce' && !(amb.hp > 0) && pc.hp === 3 && !ev.some(x=> x.type === 'ambush'), '2. coin A: the Pounce lands first and kills the Ambusher, no Ambush');
  else ok(first && first.type === 'ambush' && !pc && ev.some(x=> x.type === 'death' && x.defId === 'e12-pounce') && amb.hp === 5 && !ev.some(x=> x.type === 'pounce'), '2. coin B: the Ambush lands first and kills the Pounce unit, no Pounce'); }

// ================= 3. Huge =================
const slotsOf = (e, P, pid)=> all(P[pid]).filter(c=> c.hp > 0).map(c=> c.slot + (c.hugeDir ? '+' + (c.slot + c.hugeDir) : '')).sort().join(' ');
{ const {e, P} = mk(); spawn(e, P, 1, 'e12-dummy', 0); const h = spawn(e, P, 1, 'e12-huge', 'right');
  ok(h && h.slot === 1 && h.hugeDir === 1, '3. played beside the centre unit (slot 1), its tail takes the outer slot (2)');
  ok(e.legalSlots(P[1]).join() === '-1,3', `3. both slots are taken: the legal slots are -1 and 3 (${e.legalSlots(P[1]).join()})`);
  const h2 = spawn(e, P, 1, 'e12-huge', -1); ok(h2 && h2.slot === -1 && h2.hugeDir === -1, '3. on the left the tail goes left (outer first)'); }
{ const {e, P} = mk(7, {slotCols:[-1, 0, 1]}); spawn(e, P, 1, 'e12-dummy', 0); spawn(e, P, 1, 'e12-dummy', 1);
  ok(e.legalSlots(P[1]).join() === '-1' && !e.legalSlots(P[1], 'e12-huge').length, '3. one free slot left (-1, the board ends there): a unit can go there, a Huge card cannot');
  ok(!spawn(e, P, 1, 'e12-huge', -1) && all(P[1]).length === 2, '3. so it is not played');
  P[1].hand.push({uid:9001, defId:'e12-huge'}); ok(!e.placeCard(P, so, 1, 9001, -1, {}, []) && P[1].hand.length === 1, '3. placeCard refuses it too (the card stays in hand)'); }
{ const {e, P} = mk(); const h = spawn(e, P, 1, 'e12-huge', 0); // slots 0 and 1
  const m = spawn(e, P, 2, 'e12-hit3', 0), t = spawn(e, P, 2, 'e12-hit3', 1); m.wait = 0; t.wait = 0;
  const ev = []; e.resolveCombat(P, so, {}, ev, 2);
  const onHuge = ev.filter(x=> x.type === 'hit' && x.targetUid === h.uid), atHq = ev.filter(x=> x.type === 'hitHQ' && x.side === 'B');
  ok(onHuge.length === 2 && !atHq.length && h.hp === 24, `3. the enemies facing either half both hit it (2 hits, 30 -> ${h.hp}), none reaches the bramble`);
  ok(ev.filter(x=> (x.type === 'hit' || x.type === 'hitHQ') && x.attUid === h.uid).length === 1, '3. it acts once a round'); }
{ const {e, P} = mk(); const h = spawn(e, P, 1, 'e12-huge', 0), t = moveTo(P, 2, spawn(e, P, 2, 'e12-dummy', 0), 1); t.wait = 9;
  const ev = []; e.resolveCombat(P, so, {}, ev, 1);
  ok(ev.some(x=> x.type === 'hit' && x.attUid === h.uid && x.targetUid === t.uid) && !ev.some(x=> x.type === 'hitHQ' && x.attUid === h.uid), '3. nothing faces its own column: it swings at the enemy facing its tail');
  t.hp = 0; e.resolveCombat(P, so, {}, [], 2); const ev2 = []; e.resolveCombat(P, so, {}, ev2, 1);
  ok(ev2.some(x=> x.type === 'hitHQ' && x.attUid === h.uid), '3. nothing facing either half: the bramble'); }
{ const {e, P} = mk(); const h = spawn(e, P, 2, 'e12-huge', 0), wv = spawn(e, P, 1, 'e12-wave', 0);
  e.resolveCombat(P, so, {}, [], 1); ok(h.slot === 0 && h.hugeDir === 1, '3. a Wave does not move it (a Huge unit in two slots is Anchored)'); }
{ const {e, P} = mk(); const h = spawn(e, P, 1, 'e12-huge', 0); spawn(e, P, 1, 'e12-dummy', -1);
  ok(slotsOf(e, P, 1) === '-1 0+1', '3. it holds slots 0 and 1');
  h.hp = 0; e.resolveCombat(P, so, {}, [], 1);
  ok(!all(P[1]).includes(h) && e.legalSlots(P[1]).includes(0) && e.legalSlots(P[1]).includes(-2) && !e.legalSlots(P[1]).includes(1), '3. dead: it leaves the board, slot 0 opens again (1 is no longer beside a unit)');
  ok(e.legalSlots(P[1], 'e12-huge').includes(0), '3. and a Huge card fits there again'); }
{ const {e, P} = mk(7, {battleMode:'gravity'}); const h = spawn(e, P, 1, 'e12-huge', 'left'); ok(h && !h.hugeDir, '3. a gravity row: one place, as any unit'); }
// review fixes (2026-12-03): nothing else stands in the tail; one swing or burst meets it once; a single-unit pass keeps the coin
{ let overlap = 0; for(let seed = 1; seed <= 30; seed++){ const {e, P} = mk(seed); ['e12-dummy', 'e12-dummy', 'e12-dummy'].forEach((id, i)=> spawn(e, P, 1, id, i));
    all(P[1]).filter(c=> c.slot === 0 || c.slot === 1).forEach(c=> c.hp = 0); e.removeDeadCards(P, so, {}, {}, []);
    const h = spawn(e, P, 1, 'e12-huge', 1); spawn(e, P, 1, 'e12-spawner', -1); const tail = h.slot + h.hugeDir;
    if(all(P[1]).some(c=> c !== h && c.hp > 0 && c.slot === tail)) overlap++; }
  ok(!overlap, `3. a token spawned near it never stands in its tail (${overlap} of 30 seeds)`); }
{ const {e, P} = mk(); const h = spawn(e, P, 2, 'e12-huge', 0), r = moveTo(P, 1, spawn(e, P, 1, 'e12-restless', 0), 1); h.wait = 9;
  e.roundStart(P, 2, so, {}, []); ok(r.slot === 1, `3. a Restless unit facing its tail stays (slot ${r.slot})`); }
for(const k of ['e12-swipe', 'e12-sweep']){ const {e, P} = mk(5); const h = spawn(e, P, 1, 'e12-huge', 0); h.wait = 9; spawn(e, P, 2, k, 0);
  const ev = []; e.resolveCombat(P, so, {}, ev, 2); const hits = ev.filter(x=> x.type === 'hit' && x.targetUid === h.uid);
  ok(hits.length === 1, `3. ${k.slice(4)}: one swing hits it once (${hits.map(x=> x.dmg).join('+')})`); }
{ const {e, P} = mk(); e.resolveCombat(P, so, {}, [], 2); spawn(e, P, 2, 'e12-dummy', 0); spawn(e, P, 2, 'e12-hype', 1);
  ok(e.coinHolder() === 1, `2. a Hype on play (a single-unit pass) keeps the coin (${e.coinHolder()})`);
  e.debugAttack(P, so, P[2].row.center[0].uid, {}, []); ok(e.coinHolder() === 1, `2. a Test Kit attack keeps it too (${e.coinHolder()})`);
  e.setCoin(2); ok(e.coinHolder() === 2, '2. setCoin restores a saved coin (a resumed match)'); }

// ================= 4. registry =================
{ const D = J('canonical/skill-delivery.json'), C = J('canonical/skill-counters.json'), SC = J('canonical/skill-costs.json'), sk = {}; SC.skills.forEach(s=> sk[s.id] = s);
  ok(D.delivery.prepare === 'none' && D.delivery.huge === 'none', '4. delivery: Prepare and Huge have no hit of their own');
  ok(C.counters.prepare && C.counters.huge, '4. counters listed for both');
  ok(sk.prepare && ((sk.prepare.theoretical && /estimate/.test(sk.prepare.measuredWhy || '')) || /REPRICE1219/.test(sk.prepare.reprice1219 || '') /* 2026-12-24 (TESTDEBT5): REPRICE1219 (12-19) measured Prepare (0.48), no longer an estimate */) && sk.huge && sk.huge.value === -2.59 && sk.huge.bloom2Was && sk.huge.bloom2Was.value === -1 && sk.huge.scale === 'fixed', '4. prices: Prepare a flagged estimate, Huge -2.59 (fixed; was -1)'); // 2026-12-12 (BLOOM2): Huge also takes the next turn's play, measured -2.59 (the owner's -1 kept as bloom2Was)
  const SCN = require(path.join(ROOT, 'tools', 'skill_costs.js')).make(SC), S = fx=> SCN.budget(Object.assign({attack:4, health:20, cost:2, wait:2, rarity:'common'}, {effects: fx}), {level: 1});
  const base = S({}), hg = S({huge:true}), pr = S({prepare:1});
  ok(!hg.missing.length && Math.abs((hg.S - base.S) + 2.59) < 1e-9, `4. Huge is -2.59 in the budget (S ${base.S} -> ${hg.S})`); // 2026-12-12 (BLOOM2): was -1
  ok(!pr.missing.length && pr.S > base.S, `4. the budget prices Prepare (S ${base.S} -> ${pr.S})`);
  ['prepare', 'huge'].forEach(k=> ok(new RegExp(`\\{key:'${k}', category:'passive'`).test(app), `4. PASSIVE_DEFS has ${k}`));
  ok(/SKILL_ICON, \{prepare:/.test(app) && /ev\.kind === 'prepare'/.test(app), '4. icons and the Prepare look');
  ok(/coin1-coin/.test(app) && /class="coin-token/.test(app) && /is-huge-/.test(app) && /m\.engine\.coinHolder\(\)/.test(app) && /engine\.setCoin\(snap\.coin/.test(app), '4. the coin token (the engine\'s coin, kept on resume) and the Huge board classes');
  const TXT = rd('bramblewood-texts.js'), keys = ['ui.skn-prepare', 'ui.sk-prepare', 'ui.sk-prepare-codex', 'ui.skn-huge', 'ui.sk-huge', 'ui.sk-huge-codex', 'ui.coin1-coin', 'ui.eng1202-log-prepare', 'ui.sk-huge-one'];
  ok(keys.every(k=> TXT.includes(`"${k}"`)), '4. the TX keys');
  const T0 = require(path.join(ROOT, 'bramblewood-texts.js')), en = keys.map(k=> T0.TEXT[k]).filter(Boolean);
  fs.readdirSync(path.join(ROOT, 'lang')).filter(f=> /\.json$/.test(f)).forEach(f=>{ const L = J('lang/' + f); ok(en.length === keys.length && en.every(s=> L[s]), `4. lang/${f} translates the new texts`); });
  const cards = J('canonical/cards.json'), withK = k=> cards.filter(c=> !c.pool && c.effects && c.effects[k]).map(c=> c.id);
  // 2026-12-05 (TESTFIX29): ENG1202 put Prepare 1 on its first two carriers; SKDIST2-1's plan (owner-decided, applied by SKDIST3) adds Owl Sentinel and Woodland Caribou
  // (both first listed on Map 21, inside the owner's "between Map 18-28") and Beluga learning it at Level 5; was "2-3 cards" (ENG1202's own two)
  /* 2026-12-12 (SKMAP1-CARDS): Prepare is on no map list: the plan took it off the Frostmoon Howler, the Woodland Caribou and the Beluga's Level 5 (dated plan lines); the owner's Owl Sentinel and ENG1202's Bumblebee Queen keep it */ const RDp = require('./lib/redesign.js');
  ok(withK('prepare').sort().join() === 'bumblebee-queen,owl-sentinel' && ['frostmoon-howler', 'woodland-caribou'].every(id=> RDp.skmap1Swapped(id, 'prepare')) && !JSON.stringify((cards.find(c=> c.id === 'beluga') || {}).levelSkills || {}).includes('prepare'), `4. Prepare on ENG1202's two cards and SKDIST2-1's Owl Sentinel and Woodland Caribou, Beluga at Level 5 (${withK('prepare').join(', ')})`);
  /* 2026-12-12 (SKMAP1-CARDS): Huge is featured on The Sundered Peak (Map 40, canonical/map-skills.json): its two carriers beside the Sperm Whale Elder */
  // 2027-01-01 (DATAFIX1): FUN2-1 moved the Sperm Whale Elder to Map 25 and took Huge off it (Huge premieres on Map 40)
  ok(withK('huge').sort().join() === 'glacial-ape-king,rimeheart-colossus', `4. Huge on the Sundered Peak's two carriers (${withK('huge').join(', ')})`); }

console.log(`eng1202: ${n - fail}/${n} passed`); if(fail) process.exit(1);
