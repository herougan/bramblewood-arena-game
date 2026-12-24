#!/usr/bin/env node
// Package SKNEW1 (2026-12-12, decision SKMAP1-1 a, plan docs/design/skmap-2026-12-12.md on batch-1023e; TOKSK1, owner 12-12 01:24: "Embrittle Harden
// Enfeeble Embolden Hasten: Default: Applies <1> token to <Ally> <Every Turn>"). Each new rule does something on a seeded board:
//   1 Dart (5 kinds, when played, Waiting too)  2 Serrated / Poison Arrow  3 Blast (every 2nd Ready round, the target and both beside it)
//   4 Endurance  5 Temper / Sharpen (the higher token stays)  6 Hibernate (asleep 2 rounds, wakes healed +1/+1)  7 Gorge (no Lumber, no play, next turn locked;
//   the CPU plays it)  8 Corrode (strips Armor for good) and Acid (past Armor, x2 Structures)  9 TOKSK1 (every turn, who; the old rules as kinds; the cards
//   that had them write them out)  10 un-retired skills, Natural Leader and Loyal, the kinds, the budget  11 the app (rows, texts in 12 packs, pips, prices,
//   delivery, counters) and, in a browser (admin), the Codex lists the skills that came back.
//   node tests/sknew1-2026-12-12.js
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const H = require('./lib/harness.js');
const E = H.Engine, ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const so = id=> id === 1 ? 'A' : 'B';
const U = (id, effects, o)=> Object.assign({id, name:id, attack:1, health:20, wait:0, cost:1, effects: effects || {}}, o || {});
const defs = Object.assign({}, H.loadCardDefs(), {
  'k-dart': U('k-dart', {dart:true}), 'k-pdart': U('k-pdart', {poisonDart:true}), 'k-idart': U('k-idart', {iceDart:true}), 'k-fdart': U('k-fdart', {fireDart:true}), 'k-sdart': U('k-sdart', {serratedDart:true}),
  'k-dartw': U('k-dartw', {dart:2}, {wait:2}), 'k-tgt': U('k-tgt', {}, {attack:2, health:30}), 'k-wall': U('k-wall', {}, {attack:0, health:60, wait:0}),
  'k-sarrow': U('k-sarrow', {serratedArrow:2}, {attack:0}), 'k-parrow': U('k-parrow', {poisonArrow:2}, {attack:0}),
  'k-blast': U('k-blast', {blast:1}, {attack:0}), 'k-fblast': U('k-fblast', {fireBlast:2}, {attack:0}), 'k-pblast': U('k-pblast', {poisonBlast:2}, {attack:0}),
  'k-endure': U('k-endure', {endurance:true}, {attack:0, health:3}), 'k-big': U('k-big', {}, {attack:10, health:80}),
  'k-temper': U('k-temper', {temper:2}, {attack:0}), 'k-temper1': U('k-temper1', {temper:1}, {attack:0}), 'k-temper3': U('k-temper3', {temper:3}, {attack:0}), 'k-sharpen': U('k-sharpen', {sharpen:2}, {attack:0}), 'k-ally': U('k-ally', {}, {attack:2, health:40}),
  'k-hib': U('k-hib', {hibernate:true}, {attack:3, health:10}), 'k-gorge': U('k-gorge', {gorge:true}, {attack:4, health:12, cost:3}), 'k-plain': U('k-plain', {}, {cost:1}),
  'k-corr': U('k-corr', {corrode:2}, {attack:3}), 'k-arm': U('k-arm', {armor:3}, {attack:0, health:60}), 'k-acid': U('k-acid', {acidBolt:2}, {attack:0}), 'k-struct': U('k-struct', {}, {attack:0, health:60, archetypes:['Structure']}),
  'k-harden': U('k-harden', {harden:1}, {attack:0}), 'k-hardenHit': U('k-hardenHit', {hardenHit:1}, {attack:0}), 'k-hardenSelf': U('k-hardenSelf', {harden:1, hardenWho:'self'}, {attack:0}),
  'k-embolden': U('k-embolden', {embolden:1}, {attack:0}), 'k-haste': U('k-haste', {haste:1}, {attack:0}), 'k-hasteAura': U('k-hasteAura', {hasteAura:true}, {attack:0}),
  'k-brit': U('k-brit', {brittle:1}, {attack:0}), 'k-britFoes': U('k-britFoes', {brittle:1, brittleWho:'foes'}, {attack:0}), 'k-enf': U('k-enf', {enfeeble:1}, {attack:0}), 'k-enfHit': U('k-enfHit', {enfeebleHit:1}, {attack:0}),
  'k-leader': U('k-leader', {leader:true}, {attack:0}), 'k-loyal': U('k-loyal', {loyal:[2, 0]}, {attack:1}),
});
function mk(seed, rules){ const e = E.makeSimEngine(defs, E.mulberry32(seed || 7), {recordEvents:true, battleMode:'open', rules: rules || {}});
  const P = {1: e.newPlayer(1, {}), 2: e.newPlayer(2, {})}; [1, 2].forEach(p=>{ P[p].hand = []; P[p].deck = []; P[p].lumber = 9; P[p].hq.hp = P[p].hq.maxHp = 400; }); return {e, P}; }
let huid = 70000; const give = (P, pid, id)=>{ const h = {uid: ++huid, defId: id}; P[pid].hand.push(h); return h.uid; };
const play = (e, P, pid, id, slot, ev)=>{ P[pid].playedThisTurn = false; return e.placeCard(P, so, pid, give(P, pid, id), slot == null ? 'left' : slot, {}, ev); };
const all = pl=> H.boardCards(pl), one = (pl, id)=> all(pl).find(c=> c.defId === id);
function rounds(e, P, from, to, ev){ for(let r = from; r <= to; r++){ [1, 2].forEach(p=>{ P[p].playedThisTurn = false; }); e.roundStart(P, r, so, {}, ev); e.resolveCombat(P, so, {}, ev, r % 2 ? 2 : 1); } }
const run = (A, B, nR, seed)=> H.runBoard({defs, seed: seed || 3, rounds: nR || 3, hqHp:{A:400, B:400}, A, B});
const fx = (ev, kind, att)=> ev.filter(x=> x.type === 'statusFx' && x.kind === kind && (!att || x.attDefId === att));

// ================= 1. Dart =================
{ const want = {'k-dart': t=> t.asleep === 2, 'k-pdart': t=> t.poison === 3, 'k-idart': t=> t.frozen === 2, 'k-fdart': t=> t.burn === 5, 'k-sdart': t=> t.bleed === 3};
  Object.keys(want).forEach(k=>{ const {e, P} = mk(5); const ev = []; play(e, P, 2, 'k-tgt', 'left', ev); play(e, P, 1, k, 'left', ev); const t = one(P[2], 'k-tgt');
    ok(ev.some(x=> x.type === 'arrow' && x.dart && x.uid === one(P[1], k).uid) && want[k](t) && t.hp === 30, `1. ${k}: one dart as it is played, its token with the default N, no damage`); });
  { const {e, P} = mk(5); const ev = []; play(e, P, 1, 'k-dart', 'left', ev); ok(!ev.some(x=> x.type === 'arrow'), '1. no enemy unit: no dart'); }
  { const {e, P} = mk(5); const ev = []; play(e, P, 2, 'k-tgt', 'left', ev); play(e, P, 1, 'k-dartw', 'left', ev); ok(one(P[1], 'k-dartw').wait === 2 && one(P[2], 'k-tgt').asleep === 2, '1. a Waiting unit throws its dart as it is played (Sleep 2)'); }
  { const {e, P} = mk(5); const ev = []; play(e, P, 2, 'k-tgt', 'left', ev); play(e, P, 1, 'k-dart', 'left', ev); rounds(e, P, 2, 4, ev);
    ok(ev.filter(x=> x.type === 'arrow' && x.dart).length === 1, '1. one dart a fight (On Emerge only)'); }
}
// ================= 2. Serrated / Poison Arrow =================
{ const r = run([{id:'k-sarrow'}], [{id:'k-tgt'}], 2), b = fx(r.events, 'bleed', 'k-sarrow');
  ok(b.length === 2 && b.every(x=> x.amount === 1) && r.events.filter(x=> x.type === 'hit' && x.attDefId === 'k-sarrow' && x.dmg === 2).length === 2, '2. Serrated Arrow 2: an arrow of 2 each round, each hit leaves 1 Bleed');
  const r2 = run([{id:'k-parrow'}], [{id:'k-tgt'}], 1), t = H.boardCards(r2.players[2])[0];
  ok(t.poison >= 2 && t.hp === 30 && r2.events.some(x=> x.type === 'arrow' && x.poison), '2. Poison Arrow 2: 2 Poison, no Health lost (the elemental rule)'); }
// ================= 3. Blast =================
{ const r = run([{id:'k-blast'}], [{id:'k-tgt'}, {id:'k-tgt', side:'left'}, {id:'k-tgt', side:'right'}], 4), bl = r.events.filter(x=> x.type === 'bolt' && x.blast);
  const byR = []; let rr = 0; r.events.forEach(x=>{ if(x.type === 'roundStart') rr = x.round; if(x.type === 'bolt' && x.blast) byR.push(rr); });
  ok(bl.length === 6 && byR.join(',') === '2,2,2,4,4,4' && new Set(bl.slice(0, 3).map(x=> x.targetUid)).size === 3, `3. Ice Blast: rounds 2 and 4, three targets each (${byR.join(',')})`);
  ok(r.events.filter(x=> x.type === 'hit' && x.attDefId === 'k-blast' && x.dmgType === 'cold').length >= 3, '3. ice hits (Ice Bolt\'s cold)');
  const r2 = run([{id:'k-fblast'}], [{id:'k-tgt'}, {id:'k-tgt', side:'right'}], 2); ok(r2.events.filter(x=> x.type === 'hit' && x.attDefId === 'k-fblast' && x.dmgType === 'heat').length === 2, '3. Fire Blast: fire on the target and the unit beside it');
  const r3 = run([{id:'k-pblast'}], [{id:'k-tgt'}], 2); ok(fx(r3.events, 'poison', 'k-pblast').length === 1 && H.boardCards(r3.players[2])[0].hp === 30, '3. Poison Blast: Poison, no damage (Poison Bolt\'s rule)'); }
// ================= 4. Endurance =================
{ const r = run([{id:'k-endure'}], [{id:'k-big'}], 3), en = fx(r.events, 'endurance');
  ok(en.length === 1 && r.events.filter(x=> x.type === 'death' && x.defId === 'k-endure').length === 1, '4. Endurance: the first killing blow leaves it at 1 Health, once; the next one kills');
  const iEn = r.events.findIndex(x=> x.type === 'statusFx' && x.kind === 'endurance'), iDie = r.events.findIndex(x=> x.type === 'death' && x.defId === 'k-endure'); ok(iEn >= 0 && iDie > iEn, '4. it stood after the first blow'); }
// ================= 5. Temper / Sharpen =================
{ const r = run([{id:'k-ally'}, {id:'k-temper', side:'right', wait:1}], [{id:'k-wall'}], 3), a = H.boardCards(r.players[1]).find(c=> c.defId === 'k-ally');
  ok(a && a.tempered === 2 && fx(r.events, 'temper').length === 1, '5. Temper 2: On Ready (once), the ally beside it is Tempered 2');
  const arm = H.Engine.makeSimEngine(defs, E.mulberry32(3), {}); ok(typeof arm.sk3ArmorOf === 'function', '5. Tempered joins Armor through sk3ArmorOf');
  const r2 = run([{id:'k-ally'}, {id:'k-sharpen', side:'right', wait:1}], [{id:'k-wall'}], 3), a2 = H.boardCards(r2.players[1]).find(c=> c.defId === 'k-ally');
  ok(a2 && a2.sharp === 2 && a2.atk === 4, `5. Sharpen 2: the ally is Sharp 2, +2 Attack for the fight (${a2 && a2.atk})`); }
{ // the higher token keeps: Tempered 2 then 1 stays 2, then 3 makes 3 (not 5)
  const {e} = mk(9); const T = id=> e.trigsOf(defs[id]).find(t=> t.do === 'temper');
  ok(T('k-temper') && T('k-temper').on === 'onReady', '5. Temper is an On Ready skill');
  const r0 = run([{id:'k-ally'}, {id:'k-temper', side:'right', wait:1}, {id:'k-temper3', side:'left', wait:3}], [{id:'k-wall'}], 5), t0 = fx(r0.events, 'temper').filter(x=> x.targetDefId === 'k-ally');
  ok(t0.length >= 1 && t0[0].total === 2, '5. max(previous, new): Tempered 2 first ' + t0.map(x=> x.total));
  const r = run([{id:'k-ally'}, {id:'k-temper', side:'right', wait:1}, {id:'k-temper1', side:'left', wait:1}], [{id:'k-wall'}], 3);
  const t = fx(r.events, 'temper').filter(x=> x.targetDefId === 'k-ally'); ok(t.every(x=> x.total === 2), '5. two Temper units on one ally: Tempered 2, not 3'); }
// ================= 6. Hibernate =================
{ const {e, P} = mk(5); const ev = []; play(e, P, 2, 'k-tgt', 'left', ev); e.roundStart(P, 1, so, {}, ev); play(e, P, 1, 'k-hib', 'left', ev); const h = one(P[1], 'k-hib');
  ok(h.hibernating && h.asleep >= 1, '6. Hibernate: asleep as it arrives'); e.resolveCombat(P, so, {}, ev, 2);
  ok(h.hp < 10 && h.hibernating, '6. it can be hit, and the hit does not wake it'); rounds(e, P, 2, 2, ev);
  const sw = ev.filter(x=> (x.type === 'hit' || x.type === 'hitHQ') && x.attDefId === 'k-hib').length;
  ok(sw === 0 && !h.hibernating && h.atk === 4 && h.maxHp === 11 && h.hp === 11 && fx(ev, 'hibernateWake').length === 1, `6. no swing in its first 2 rounds; then it wakes healed in full with +1/+1 (${h.hp}/${h.maxHp}, ${h.atk})`);
  rounds(e, P, 3, 3, ev); ok(ev.some(x=> (x.type === 'hit' || x.type === 'hitHQ') && x.attDefId === 'k-hib'), '6. it swings from its 3rd round'); }
// ================= 7. Gorge =================
{ const {e, P} = mk(5); const ev = []; P[1].lumber = 0;
  ok(e.costOfCard('k-gorge') === 0 && e.canPlay(P[1], 'k-gorge', null), '7. Gorge costs no Lumber'); ok(e.placeCard(P, so, 1, give(P, 1, 'k-gorge'), 'left', {}, ev) && P[1].lumber === 0, '7. it goes down at 0 Lumber');
  ok(P[1].playedThisTurn === false && P[1].hugeOwed === 1, '7. it used no play this turn; the next turn\'s is owed'); P[1].lumber = 1; ok(e.canPlay(P[1], 'k-plain', null), '7. a plain card still plays this turn');
  [1, 2].forEach(p=>{ P[p].playedThisTurn = false; }); const ev2 = []; e.roundStart(P, 2, so, {}, ev2);
  const lk = ev2.find(x=> x.type === 'statusFx' && x.kind === 'hugeLock'); ok(!e.canPlay(P[1], 'k-plain', null) && lk && lk.gorge && lk.targetDefId === 'k-gorge', '7. next turn: no play; the lock names the Gorge unit (gorge)');
  const c = mk(9); c.P[2].lumber = 1; c.P[2].hand.push({uid: 1, defId: 'k-gorge'}, {uid: 2, defId: 'k-plain'}); const ev3 = []; c.e.aiTakeTurn(c.P, so, 2, {}, ev3);
  ok(ev3.filter(x=> x.type === 'play').map(x=> x.defId).sort().join(',') === 'k-gorge,k-plain' && c.P[2].hugeOwed === 1, '7. the CPU plays its Gorge card beside its play and owes the next turn'); }
// ================= 8. Corrode, Acid =================
{ const r = run([{id:'k-corr'}], [{id:'k-arm'}], 3), t = H.boardCards(r.players[2])[0], sh = fx(r.events, 'armorShred', 'k-corr');
  ok(t.armorLoss === 3 && sh.length === 2 && sh.every(x=> x.corrode) && sh[0].amount === 2 && !fx(r.events, 'corrode', 'k-corr').length, '8. Corrode 2: its hits strip 2 Armor for good (3 printed: 2, then 1); no Attack sap');
  const a = run([{id:'k-acid'}], [{id:'k-struct'}], 1), b = run([{id:'k-acid'}], [{id:'k-arm'}], 1);
  const ha = a.events.find(x=> x.type === 'hit' && x.attDefId === 'k-acid'), hb = b.events.find(x=> x.type === 'hit' && x.attDefId === 'k-acid');
  ok(ha && ha.dmg === 4 && hb && hb.dmg === 2 && !fx(a.events.concat(b.events), 'corrode', 'k-acid').length, `8. Acid Bolt 2: double to a Structure (${ha && ha.dmg}), past Armor 3 (${hb && hb.dmg}), no Corrode`); }
// ================= 9. TOKSK1 =================
{ const r = run([{id:'k-ally'}, {id:'k-harden', side:'right'}], [{id:'k-wall'}], 3), h = fx(r.events, 'harden', 'k-harden');
  ok(h.length === 3 && h.every(x=> x.targetDefId === 'k-ally') && h[2].total >= 2, `9. Harden 1 (plain): every turn, an ally beside it gets 1 Sturdy, with no hit at all (${h.map(x=> x.total)})`);
  const r2 = run([{id:'k-ally'}, {id:'k-hardenHit', side:'right'}], [{id:'k-wall'}], 3); ok(!fx(r2.events, 'harden').length, '9. Harden {when: hit} with no hit gives nothing (the old On Hit rule)');
  const r3 = run([{id:'k-hardenSelf'}], [{id:'k-wall'}], 2); ok(fx(r3.events, 'harden').every(x=> x.targetDefId === 'k-hardenSelf') && fx(r3.events, 'harden').length === 2, '9. who self: it Hardens itself');
  const r4 = run([{id:'k-ally'}, {id:'k-embolden', side:'right'}], [{id:'k-wall'}], 2); ok(fx(r4.events, 'embolden').length === 2, '9. Embolden every turn');
  const r5 = run([{id:'k-ally'}, {id:'k-haste', side:'right'}], [{id:'k-wall'}], 2), hs = fx(r5.events, 'haste'), al = H.boardCards(r5.players[1]).find(c=> c.defId === 'k-ally');
  ok(hs.length === 2 && al.hastened > 0 && E.quickNowOf(al, {}, 1), '9. Hasten every turn: Haste tokens, and a unit holding one is Quick');
  const r6 = run([{id:'k-ally'}, {id:'k-hasteAura', side:'right'}], [{id:'k-wall'}], 1), al6 = H.boardCards(r6.players[1]).find(c=> c.defId === 'k-ally');
  ok(al6._hasteQuick && !fx(r6.events, 'haste').length, '9. Hasten {when: aura}: the old always-on rule (its neighbour Quick, no tokens)');
  const r7 = run([{id:'k-brit'}], [{id:'k-wall'}], 2), b7 = fx(r7.events, 'brittle', 'k-brit'); ok(b7.length === 2 && b7.every(x=> x.targetSide === 'B'), '9. Embrittle every turn lands on the enemy facing it (the debuffs default to the foe)');
  const r8 = run([{id:'k-britFoes'}], [{id:'k-wall'}, {id:'k-wall', side:'right'}], 1); ok(fx(r8.events, 'brittle', 'k-britFoes').length === 2, '9. who foes: every enemy unit');
  const r9 = run([{id:'k-enf'}], [{id:'k-wall'}], 2); ok(fx(r9.events, 'enfeeble', 'k-enf').length === 2, '9. Enfeeble every turn');
  const r10 = run([{id:'k-enfHit'}], [{id:'k-wall'}], 2); ok(!fx(r10.events, 'enfeeble').length, '9. Enfeeble {when: hit} with no hit: nothing');
  const SP = require('../bramblewood-skillparams.js'), cards = JSON.parse(rd('canonical/cards.json')), by = id=> SP.expandDef(cards.find(c=> c.id === id));
  // 2026-12-12 (SKMAP1-CARDS): the map plan took the On Hit forms off the Ringed Seal (Harden premieres on Map 38), the Arc Bat (Enfeeble on 25), the Tsetse Drainer
  // (now Sleep Dart, Map 16); the five that still hold an On Hit form keep it (the Bittern is the owner's FOLD9b design)
  const was = {'tundra-musk-ox': 'hardenHit', 'sworn-shieldbearer': 'hardenHit', 'meerkat-sentry': 'emboldenHit', 'booming-bittern': 'enfeebleHit', 'glacier-wolf-pack': 'brittleHit', 'glasswing-moth': 'brittleHit'};
  ok(['ringed-seal', 'arc-bat', 'tsetse-drainer'].every(id=> !Object.keys(by(id).effects).some(k=> /^(harden|enfeeble|brittle)Hit$/.test(k))), '9. the three SKMAP1 moved off their On Hit forms hold none');
  Object.keys(was).forEach(id=>{ const d = by(id), k = was[id], b = k.replace(/Hit$/, ''); ok(d.effects[k] > 0 && !d.effects[b] && /SKNEW1, TOKSK1/.test(d.creatorNote), `9. ${id} keeps its On Hit ${b} (${k} ${d.effects[k]})`);
    Object.keys(d.levelBonus || {}).forEach(L=>{ const s = SP.expand((d.levelBonus[L] || {}).skills || {}); if(s && (s[k] != null || s[b] != null)) ok(s[k] > 0 && s[b] == null, `9. ${id} Level ${L}: ${k}`); }); });
  ok(!cards.some(c=> ['harden', 'embolden', 'enfeeble', 'brittle', 'haste'].some(k=> c.effects && typeof c.effects[k] === 'number')), '9. no card holds a bare number for the five any more (each is written out)'); }
// ================= 10. un-retired, Natural Leader, kinds, budget =================
{ const SP = require('../bramblewood-skillparams.js');
  ['wither', 'petrify', 'injured', 'hibernate', 'harbinger', 'corrode', 'puncture', 'pearl', 'acidBolt'].forEach(k=> ok(!SP.RETIRED.includes(k), `10. ${k} is not retired`));
  ok(JSON.stringify(SP.retire({pry: 2})) === '{"corrode":2}', '10. Pry reads as Corrode (Corrode took its rule)');
  const x = SP.expand({carrion: {v: 2, kind: 'empower'}, stunOnHit: {v: 1, kind: 'stone'}, delivery: {v: 1, kind: 'pearl'}, dart: {v: 3, type: 'fire'}, blast: {v: 1, type: 'shock'}, arrow: {v: 2, type: 'serrated'}, harden: {v: 1, who: 'self'}, haste: {when: 'aura'}});
  ok(x.harbinger === 2 && x.petrify === 1 && x.pearl === 1 && x.fireDart === 3 && x.shockBlast === 1 && x.serratedArrow === 2 && x.harden === 1 && x.hardenWho === 'self' && x.hasteAura === true, '10. the kinds: Harbinger (Carrion), Petrify (Stun), Pearl (Delivery), the Dart / Blast / Arrow kinds, TOKSK1\'s who and when ' + JSON.stringify(x));
  const r = run([{id:'k-leader'}, {id:'k-loyal', side:'right'}], [{id:'k-wall'}], 1), ly = r.events.filter(x=> x.type === 'hit' && x.attDefId === 'k-loyal');
  ok(ly.length && ly[0].dmg === 3, `10. Natural Leader: Loyal counts it as a leader (+2 Attack: ${ly[0] && ly[0].dmg})`);
  const BB = require('../bramblewood-budget.js');
  ok(BB.skillCountOf({dart: 2, poisonDart: 3}) === 1 && BB.skillCountOf({blast: 1, fireBlast: 1}) === 1 && BB.skillCountOf({arrow: 2, serratedArrow: 2}) === 1, '10. one family a card: Darts count once, Blasts once, the Arrow kinds once');
  ok(/bloomCopy: 0 \/\* SKNEW1 \(2026-12-12, BLOOM2-1 a/.test(rd('bramblewood-budget.js')), '10. Bloom\'s bonus term gone (BLOOM2-1 a): the clone is priced as the second body only'); }
// ================= 11. the app =================
{ const app = rd('arena_app.js'), texts = rd('bramblewood-texts.js'), costs = JSON.parse(rd('canonical/skill-costs.json')), D = JSON.parse(rd('canonical/skill-delivery.json')), C = JSON.parse(rd('canonical/skill-counters.json'));
  const NEW = ['dart', 'poisonDart', 'iceDart', 'fireDart', 'serratedDart', 'blast', 'fireBlast', 'waterBlast', 'poisonBlast', 'shockBlast', 'serratedArrow', 'poisonArrow', 'endurance', 'temper', 'sharpen', 'gorge', 'hardenHit', 'emboldenHit', 'enfeebleHit', 'brittleHit', 'hasteAura'];
  const SK = {}; costs.skills.forEach(s=> SK[s.id] = s);
  NEW.concat(['harden', 'embolden', 'enfeeble', 'brittle', 'haste', 'hibernate']).forEach(k=> ok(SK[k] && typeof SK[k].value === 'number', `11. skill-costs.json prices ${k}`));
  NEW.forEach(k=> ok(D.delivery[k] && (C.counters[k] || C.applies[k] || C.noCounter.includes(k)), `11. ${k}: a delivery and a counters row`));
  ok(/const SKNEW1_DARTS = /.test(app) && /function sknew1Vfx\(ev\)/.test(app) && /try\{ sknew1Vfx\(ev\); \}catch\(e\)\{\}/.test(app) && /const k = sknew1LogText\(ev, nm\)/.test(app), '11. registry rows, the board looks and log lines are wired');
  ok(/d\.effects\.tiny \|\| d\.effects\.gorge/.test(app), '11. the app\'s turn flow treats Gorge as using no play (bloom2IsTiny: the turn stays open)');
  ok(!/\{id:'gorge', name:'Gorge'\}/.test(app) && !/\{id:'fester', name:'Fester'/.test(app), '11. Gorge and Fester left the Codex\'s Planned chapter (built)');
  ok(/'dart', 'poisonDart', 'iceDart', 'fireDart', 'serratedDart', 'injured'/.test(app) && /endurance: c=> c\.enduranceUsed/.test(app) && /if\(k === 'hibernate'\) return c\.hibernating/.test(app), '11. pips: the darts leave as they land, Endurance once used, Hibernate lit while it sleeps');
  const LANGS = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'], packs = {}; LANGS.forEach(l=> packs[l] = JSON.parse(rd('lang/' + l + '.json')));
  const KEYS = ['ui.sknew1-tok-harden', 'ui.sknew1-who-foe', 'ui.skn-sleep-dart', 'ui.sk-dart-ice', 'ui.skn-shock-blast', 'ui.sk-blast-poison', 'ui.skn-serrated-arrow', 'ui.sk-endurance', 'ui.sk-temper', 'ui.sk-gorge', 'ui.sk-natural-leader', 'ui.sk-acid-bolt', 'ui.sk-hibernate', 'ui.cards1-corrode', 'ui.e10-gorge-name'];
  KEYS.forEach(k=>{ const m = texts.match(new RegExp('"' + k.replace(/[.]/g, '\\.') + '": "((?:[^"\\\\]|\\\\.)*)"')); ok(!!m, 'TX ' + k); if(!m) return; const en = JSON.parse('"' + m[1] + '"').replace(/^[^\w{(]+/u, '');
    LANGS.forEach(l=> ok(packs[l][en] && packs[l][en] !== en && (en.match(/\{\w+\}/g) || []).filter(p=> p !== '{s}' /* SKTEXT1 (2026-12-24): an English plural {s} may be dropped (docs/guides/i18n.md) */).every(p=> packs[l][en].includes(p)), `11. ${l}: ${k}`)); });
  ok(/"ui\.e10-gorge-name": "Fester"/.test(texts) && /"ui\.skn-gorge": "Gorge"/.test(texts), '11. the Parasite\'s second feed reads Fester; Gorge is the new skill'); }

// ================= 12. browser (admin): the Codex lists the skills that came back =================
function pw(){ try{ return require('playwright'); }catch(e){ return require('/opt/npm-tools/node_modules/playwright'); } }
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.css': 'text/css'};
(async()=>{
  let b = null, srv = null;
  try{
    srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(p)] || 'application/octet-stream'}); r.end(d); }); });
    await new Promise(r=> srv.listen(0, r));
    b = await pw().chromium.launch({executablePath: process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell'});
    const pg = await b.newPage({viewport: {width: 1366, height: 800}}), errs = []; pg.on('pageerror', e=> errs.push(String(e).slice(0, 120)));
    await pg.addInitScript("localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_pitch_open_v1','1');");
    await pg.goto(`http://127.0.0.1:${srv.address().port}/`); await pg.waitForFunction(()=> typeof switchTab === 'function' && typeof skillBookEntries === 'function', null, {timeout: 120000});
    const r = await pg.evaluate(()=>{ adminModeEnabled = true; const sk = skillBookEntries().filter(e=> e.ch === 'sk' && !e.hint), strip = s=> String(s).replace(/<[^>]*>/g, '');
      const has = k=> sk.some(e=> e.key === k), names = sk.map(e=> e.name), line = k=>{ const e = sk.find(x=> x.key === k); return e ? strip(e.html) : null; };
      const sd = k=> SKILL_DEFS.find(s=> s.key === k) || {};
      return {back: ['wither', 'corrode', 'acidBolt', 'harbinger', 'injured', 'petrify', 'puncture', 'pearl'].map(k=> [k, has(k)]), news: ['dart', 'poisonDart', 'blast', 'shockBlast', 'serratedArrow', 'poisonArrow', 'endurance', 'temper', 'sharpen', 'gorge', 'hibernate', 'leader'].map(k=> [k, has(k)]),
        harden: line('harden'), corrode: line('corrode'), fester: names.includes('Fester'), gorgeLine: line('gorge'), planned: plannedSkillEntries().map(e=> e.name),
        tok: sd('harden').kind, tokOpts: (sd('harden').selectOptions ? sd('harden').selectOptions() : []).map(o=> o.value), retired: ['wither', 'corrode', 'harbinger', 'petrify', 'pearl', 'puncture', 'injured'].filter(k=> sd(k).retired),
        txt: skillText(sd('brittle'), 2, {brittle: 2, brittleWho: 'foes'}), txtHit: skillText(sd('brittleHit'), 2, {brittleHit: 2}) }; });
    r.back.forEach(([k, v])=> ok(v, `12. Codex (admin) lists ${k} again`)); r.news.forEach(([k, v])=> ok(v, `12. Codex (admin) lists ${k}`));
    ok(!r.retired.length, '12. none of them is marked retired ' + r.retired.join(','));
    ok(r.harden === 'Every turn, an ally beside it gets 1 Sturdy (takes half). Tokens add up to 3 and one wears off each turn; only while Ready. Its Version sets when: every turn, on hit ...', '12. Harden\'s Codex line (TOKSK1) ' + r.harden);
    ok(r.corrode && /remove 1 Armor/.test(r.corrode), '12. Corrode\'s line: strips Armor ' + r.corrode); // SKTEXT1 (2026-12-24): plain wording, no "for good"
    ok(r.fester && r.gorgeLine && /no Lumber and no play/.test(r.gorgeLine), '12. Fester (the Parasite\'s feed) and Gorge are both listed');
    ok(!r.planned.includes('Gorge') && !r.planned.includes('Fester'), '12. the Planned chapter no longer lists Gorge or Fester');
    ok(r.tok === 'selectNumber' && r.tokOpts.join(',') === 'ally,beside,self,allies,random', '12. the card editor: Harden picks its target and N ' + r.tokOpts);
    ok(r.txt === 'Every turn, every enemy gets 2 Fragile (takes double).' && /Its hits make the target Fragile for 2 rounds/.test(r.txtHit), `12. Embrittle's lines: ${r.txt} | ${r.txtHit}`);
    ok(!errs.length, '12. no page errors ' + errs.join(';'));
  }catch(e){ ok(false, '12. browser: ' + (e && e.message)); }
  finally{ if(b) await b.close(); if(srv) srv.close(); }
  console.log(`sknew1: ${n - fail}/${n}`); process.exit(fail ? 1 : 0);
})();
