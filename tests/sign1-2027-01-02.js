#!/usr/bin/env node
// 2027-01-02 (package SIGN1, owner 18:24: "Field effect: [Danger Sign] - and 2 other with same effect but different thematics. But basically: Leader gets bonus +N/+M,
// usually +1/2 - powerful enough."). One rule, three faces (Danger Sign, Claw Marks, Bell Buoy): while it lies every Leader on the board has +1 / +2. Checks the rule,
// its end (never kills), arrival, fall and return, levels, one at a time, the back rows, a Relict, the Gladiator, the CPU, a saved fight, the second seat, and the data.
'use strict';
const path = require('path'), fs = require('fs'), ROOT = path.join(__dirname, '..');
const E = require(path.join(ROOT, 'bramblewood-engine.js')), H = require(path.join(__dirname, 'lib', 'harness.js'));
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const so = id=> id === 1 ? 'A' : 'B', J = o=> JSON.parse(JSON.stringify(o)), R = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
const SIGNS = ['dangersign', 'clawmarks', 'bellbuoy'], CARD = {dangersign:'danger-sign', clawmarks:'claw-marks', bellbuoy:'bell-buoy'};
const D0 = H.loadCardDefs();
const unit = (id, o)=> Object.assign({id, name:id, icon:'x', cost:0, wait:0, attack:2, health:5, rarity:'common', archetypes:['Beast'], effects:{}}, o);
const X = {'s-wolf':unit('s-wolf'), 's-chief':unit('s-chief', {effects:{leader:true}}), 's-rock':unit('s-rock', {effects:{leader:true, relict:true}}), 's-back':unit('s-back', {effects:{undead:true}}), 's-owl':unit('s-owl', {effects:{nocturnal:1, nocturnalHp:1}}), 's-dear':unit('s-dear', {cost:9}),
  's-strong':{id:'s-strong', name:'s', icon:'x', cost:0, wait:0, attack:0, health:1, rarity:'rare', archetypes:['Field'], field:{id:'dangersign', rounds:2, sign:{atk:2, hp:4}}, effects:{}}};
const DEFS = Object.assign({}, D0, X);
function mk(o){ o = o || {}; const e = E.makeSimEngine(DEFS, E.mulberry32(o.seed || 1), Object.assign({recordEvents:true, rules:o.rules || {}}, o.opts)), P = {1: e.newPlayer(1, {}), 2: e.newPlayer(2, {})};
  [1, 2].forEach(i=>{ P[i].lumber = 5; P[i].hq.hp = P[i].hq.maxHp = 40; }); return {e, P, ev: [], r: 0}; }
const live = (g, pid)=> H.boardCards(g.P[pid]).filter(c=> !c.gap);
const put = (g, pid, id, side)=>{ const had = live(g, pid).map(c=> c.uid); g.e.debugSpawnCard(g.P, so, pid, id, side || 'left', {}, g.ev); return live(g, pid).find(c=> !had.includes(c.uid)); };
const lead = (g, pid, id)=>{ ok(g.e.summonLeader(g.P, so, pid, id, 'left', {}, g.ev), 'the Leader comes'); return live(g, pid).find(c=> c.isLeader); };
const round = g=>{ g.r++; g.e.roundStart(g.P, g.r, so, {}, g.ev); };
const play = (g, pid, id)=>{ const uid = 9000 + Math.floor(g.ev.length) + pid; g.P[pid].hand.push({uid, defId:id}); return g.e.placeCard(g.P, so, pid, uid, 'left', {}, g.ev); };
const atk = c=> c.atk + (c.phaseAtk || 0), st = c=> [atk(c), c.hp, c.maxHp].join('/');
const marks = (g, on)=> g.ev.filter(x=> x.type === 'statusFx' && x.kind === 'leaderSign' && x.on === on);

// 1. the rule, each face: the map's field, both sides, the Leader alone
SIGNS.forEach(k=>{ const g = mk({rules:{field:k}}); round(g); const a = lead(g, 1, 's-wolf'), b = put(g, 1, 's-wolf', 'right'), z = put(g, 2, 's-chief'); g.e.syncPhaseStats && g.e.syncPhaseStats(g.P, so, g.ev); round(g);
  ok(st(a) === '3/7/7' && st(b) === '2/5/5' && st(z) === '3/7/7', `1. ${k}: the summoned Leader and a Leader card have +1/+2, the unit beside them nothing: ` + [st(a), st(b), st(z)]);
  ok(marks(g, true).length === 2 && marks(g, true)[0].field === k && marks(g, true)[0].atk === 1 && marks(g, true)[0].hp === 2, `1. ${k}: the board is told once a Leader`);
  const f = g.e.getField(); ok(f.id === k && f.atk === 1 && f.hp === 2 && f.rounds == null, `1. ${k}: the field says its numbers`); });
// 2. a field card: at once, for its rounds, then gone; the spare Health goes first; the end never kills
{ const g = mk(); round(g); const a = lead(g, 1, 's-wolf'); ok(play(g, 1, 'danger-sign'), '2. the card is played'); ok(st(a) === '3/7/7' && g.P[1].playedThisTurn, '2. at once, beside the play of the turn: ' + st(a));
  ok(g.ev.find(x=> x.type === 'fieldSet').sign.hp === 2, '2. the event carries the numbers'); a.hp = 6; round(g); round(g); ok(st(a) === '3/6/7', '2. it lies for three rounds'); round(g); ok(st(a) === '2/5/5' && !g.e.getField(), '2. gone: the spare Health went first: ' + st(a)); ok(marks(g, false).length === 1, '2. and the board is told'); }
{ const g = mk(); round(g); const a = lead(g, 1, 's-wolf'); play(g, 1, 'bell-buoy'); a.hp = 1; round(g); round(g); round(g); ok(st(a) === '2/1/5', '2. a Leader at 1 Health stays at 1: ' + st(a)); }
// 3. it arrives later, falls and comes again, is bounced out
{ const g = mk({rules:{field:'clawmarks'}}); round(g); const a = lead(g, 2, 's-wolf'); ok(st(a) === '3/7/7', '3. a Leader who arrives under it has it at once: ' + st(a));
  a.hp = 0; g.e.removeDeadCards(g.P, so, {}, {}, g.ev); ok(!live(g, 2).length, '3. he falls'); g.P[2].playedThisTurn = false; const b = lead(g, 2, 's-wolf'); ok(b.uid !== a.uid && st(b) === '3/7/7', '3. he comes again with it: ' + st(b)); }
{ const g = mk({rules:{field:'clawmarks'}}); round(g); const a = lead(g, 1, 's-back'); a.hp = 0; g.e.removeDeadCards(g.P, so, {}, {}, g.ev); const b = live(g, 1)[0]; if(b){ round(g); ok(atk(b) <= 3 && b.maxHp <= 7, '3. an Undead Leader who rises has it once, not twice: ' + st(b)); } else ok(false, '3. the Undead Leader rises'); }
// 4. levels, own numbers, one at a time, the map's comes back
{ const g = mk({rules:{field:'dangersign', sign:2}}); round(g); const a = lead(g, 1, 's-wolf'); ok(st(a) === '4/9/9', '4. level II is +2/+4: ' + st(a)); g.P[1].fieldTurn = null; play(g, 1, 'claw-marks'); ok(st(a) === '3/7/7', '4. a played sign lies over the map\'s, they do not add up: ' + st(a));
  round(g); round(g); round(g); ok(g.e.getField().id === 'dangersign' && st(a) === '4/9/9', '4. then the map\'s own is back: ' + st(a)); }
{ const g = mk(); round(g); const a = lead(g, 1, 's-wolf'); play(g, 1, 's-strong'); ok(st(a) === '4/9/9', '4. a card\'s own numbers'); g.P[2].fieldTurn = null; play(g, 2, 'spring-rain'); ok(st(a) === '2/5/5', '4. another field takes it down at once: ' + st(a)); }
{ const g = mk({rules:{field:'bellbuoy', phase:'night'}}); round(g); const a = lead(g, 1, 's-owl'); round(g); ok(atk(a) === 4 && a.maxHp === 8, '4. it adds to Nocturnal: ' + st(a)); }
// 5. who is not one: no Leader, a Relict, a cage; the middle and back rows are
{ const g = mk({rules:{field:'dangersign'}}); round(g); const a = put(g, 1, 's-wolf'), h = [g.P[1].hq.hp, g.P[2].hq.hp].join(); round(g); ok(st(a) === '2/5/5' && [g.P[1].hq.hp, g.P[2].hq.hp].join() === h && !marks(g, true).length, '5. no Leader: nothing, the brambles neither'); const r = put(g, 1, 's-rock', 'right'); round(g); ok(st(r) === '2/5/5', '5. a Relict stays out of it'); }
{ const g = mk({rules:{field:'dangersign'}, opts:{battleMode:'open', reserveRows:2, reserveActs:true}}); const c = g.e.fillReserve && g.e.fillReserve(g.P[1], 1, 0, 's-wolf'); if(c){ c.isLeader = true; round(g); ok(st(c) === '3/7/7', '5. a raid ally\'s Leader in the middle row has it: ' + st(c)); round(g); ok(st(c) === '3/7/7', '5. once'); } else ok(false, '5. a back row to stand in'); }
// 6. the Gladiator is his castle
{ const g = mk({rules:{field:'dangersign'}, opts:{battleMode:'gladiator'}}); [1, 2].forEach(i=> g.e.placeGladiatorLeader(g.P, so, i, 's-wolf', {}, g.ev)); const hp = live(g, 1)[0].hp; round(g); ok(live(g, 1)[0].hp === hp + 2 && g.P[1].hq.hp === hp + 2, '6. the Gladiator\'s Health and his castle\'s: ' + g.P[1].hq.hp); }
// 7. the CPU
{ const w = (set, lv)=>{ const g = mk(); g.e.setAiLevel(lv); if(g.e.setAiAim) g.e.setAiAim(true); round(g); g.P[2].hand = [{uid:9700, defId:'danger-sign'}]; set(g); g.P[2].playedThisTurn = true; g.e.aiTakeTurn(g.P, so, 2, {}, g.ev); return !!g.e.getField(); };
  [1, 2].forEach(lv=>{ ok(w(g=> lead(g, 2, 's-wolf'), lv), `7. CPU ${lv}: its Leader stands: played`); ok(!w(g=> lead(g, 1, 's-wolf'), lv), `7. CPU ${lv}: only yours stands: kept`); ok(!w(()=>{}, lv), `7. CPU ${lv}: no Leader anywhere: kept`);
    ok(!w(g=>{ lead(g, 1, 's-wolf'); lead(g, 2, 's-wolf'); }, lv), `7. CPU ${lv}: one each: kept`); ok(w(g=>{ g.P[2].reserveLeaders = ['s-wolf']; }, lv), `7. CPU ${lv}: its Leader can come now: played`); ok(!w(g=>{ g.P[2].reserveLeaders = ['s-dear']; g.P[2].lumber = 0; }, lv), `7. CPU ${lv}: its Leader is far off: kept`); }); }
// 8. a saved fight and a link fight's second seat: a new engine takes the field as it lay
{ const g = mk({rules:{field:'clawmarks'}}); round(g); const a = lead(g, 1, 's-wolf'); play(g, 1, 's-strong'); round(g); const save = J({P:g.P, f:g.e.fieldState(), r:g.r}), h = mk({rules:{field:'clawmarks'}}); h.P = save.P; h.r = save.r; h.e.resumeAt(h.P, h.r); h.e.setFieldState(save.f);
  ok(J(h.e.getField()).rounds === 1 && h.e.getField().atk === 2 && st(live(h, 1)[0]) === st(a), '8. picked up: the same field, its last round, the same Leader'); round(h); round(g); ok(h.e.getField().id === 'clawmarks' && st(live(h, 1)[0]) === '3/7/7' && st(a) === '3/7/7', '8. and it goes on alike: ' + st(live(h, 1)[0]));
  const k = mk(); [{field:{id:'constructor'}}, {field:{id:'dangersign', rounds:'1e9', sign:{atk:1e9, hp:'x'}}}, null, 'x', {}].forEach(x=> k.e.setFieldState(x)); ok(k.e.getField().atk <= 99 && k.e.getField().rounds <= 99 && k.e.getField().hp === 0, '8. a changed message is cut to size'); k.e.setFieldState({field:null}); ok(k.e.getField() === null, '8. no field is no field'); }
// 9. alike twice; and a fight without a sign plays as before (the golden tests hold that)
{ const run = s=>{ const D = {'farm-dog':10, 'danger-sign':4, 'cottontail':6}, e = E.makeSimEngine(DEFS, E.mulberry32(s), {recordEvents:true}), P = {1: e.newPlayer(1, D), 2: e.newPlayer(2, D)}, ev = []; P[2].reserveLeaders = ['s-wolf']; e.draw(P[1], 3, 'A', {}, ev); e.draw(P[2], 3, 'B', {}, ev);
    for(let r = 1; r < 12; r++){ [1, 2].forEach(i=>{ P[i].playedThisTurn = false; e.draw(P[i], 1, so(i), {}, ev); }); e.roundStart(P, r, so, {}, ev); [1, 2].forEach(i=> e.aiTakeTurn(P, so, i, {}, ev)); if(e.resolveCombat(P, so, {}, ev, r % 2 ? 2 : 1)) break; } return JSON.stringify(ev); }; ok(run(5) === run(5), '9. the same seed plays the same fight'); ok([1, 2, 3, 4, 5, 6].some(s=> /leaderSign/.test(run(s))), '9. and a whole fight meets it'); }
// 10. the data: three cards, one sentence, pictures, texts in every language, the fights, the Lab
{ const cards = JSON.parse(R('canonical/cards.json')), by = Object.fromEntries(cards.map(c=> [c.id, c]));
  SIGNS.forEach(k=>{ const c = by[CARD[k]]; ok(c && c.field.id === k && c.field.rounds === 3 && c.cost === 0 && fs.existsSync(path.join(ROOT, c.art)), `10. ${CARD[k]}: the card, its picture`); ok(c && c.source && c.source.kind === 'map' && !c.unattainable, `10. ${CARD[k]}: a fight gives it`); });
  const mf = JSON.parse(R('canonical/map-fields.json')).maps; SIGNS.forEach(k=>{ const L = Object.values(mf).flatMap(m=> Object.entries(m.fights || {}).filter(([, f])=> f.rules.field === k).map(([key])=> key)); ok(L.length >= 1 && L.length <= 2, `10. ${k} lies on one or two fights: ` + L); const s = by[CARD[k]] && by[CARD[k]].source; ok(s && L.includes(s.node), `10. ${k}: one of them gives its card`); });
  const keys = ['danger', 'claws', 'buoy', 'field', 'short', 'codex', 'log-set', 'log-on', 'log-off'].map(x=> 'ui.sg1-' + x), T = R('bramblewood-texts.js'); ok(keys.every(k=> T.includes('"' + k + '"')), '10. the texts');
  const LAB = R('tools/effects-lab/manifest/sign1.js'); ok(SIGNS.every(k=> LAB.includes(k)), '10. the Effects Lab shows each'); ok(SIGNS.every(k=> new RegExp(k + ': \\[').test(R('bramblewood-fx-v.js')) && new RegExp('\\.sg-' + k + '::before').test(R('arena_template.html'))), '10. each has its own ground and frame'); }
console.log(`sign1: ${n - fail}/${n} checks`); process.exit(fail ? 1 : 0);
