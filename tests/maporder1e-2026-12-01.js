#!/usr/bin/env node
// 2026-12-01 (package MAPORDER1-E, owner SKILLDIST1-3 a / NEWCARDS3-2 a): the three new skills and their registry, then the data steps:
//   1. Wound N: its hits stop healing for N rounds (Wither's no-healing part); Cure takes it off a unit with no Poison;
//   2. Crack N: its hits and shots strip up to N Shield before the damage (rides 'any');
//   3. Excavate N: On Play, N graveyard creatures come back as Fossils (half stats rounded up, no skills, Wait 1, a token);
//   4. registry: delivery, counters, prices (flagged estimates), the app's PASSIVE_DEFS / icons / looks, the 13 text packs;
//   5. cards: Wolfsbane Harrier, Naked Mole-rat Digger, Stonedrop Vulture's Crack; SKILLVAR1 lines; the pending budget file empty;
//   6. BOSSLVL1: a boss fight's EXP is the map's skirmish average plus the Forge level-step cost (k = 2 + floor((map - 1) / 10)).
'use strict';
const fs = require('fs'), path = require('path');
const H = require('./lib/harness.js');
const E = H.Engine;
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8'), J = f=> JSON.parse(rd(f));
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const so = id=> id===1 ? 'A' : 'B';
const app = rd('arena_app.js');

const U = (id, effects, o)=> Object.assign({id, name:id, attack:0, health:500, wait:0, cost:0, effects: effects || {}}, o || {});
const defs = Object.assign({}, H.loadCardDefs(), {
  'm1e-dummy': U('m1e-dummy'), 'm1e-wound2': U('m1e-wound2', {wound:2}, {attack:3}), 'm1e-hit3': U('m1e-hit3', {}, {attack:3}),
  'm1e-regen': U('m1e-regen', {regen:2}, {health:20}), 'm1e-cure': U('m1e-cure', {cure:1}),
  'm1e-crack2': U('m1e-crack2', {crack:2}, {attack:3}), 'm1e-crackArrow': U('m1e-crackArrow', {crack:2, arrow:{v:3, swings:'never'}}), 'm1e-arrow': U('m1e-arrow', {arrow:{v:3, swings:'never'}}),
  // 2026-12-13 (SKNEW2, decision SKMAP2-1 a): MAPORDER1-E's Excavate is Unearth now (Excavate {kind: raise}, key unearth); the new Excavate draws a Fossil card (tests/sknew2)
  'm1e-dig': U('m1e-dig', {unearth:1}, {wait:1}), 'm1e-dig2': U('m1e-dig2', {unearth:2}, {wait:1}), 'm1e-big': U('m1e-big', {flying:true, pierce:2}, {attack:7, health:9, wait:2}),
});
const all = pl=> [...pl.row.left, ...pl.row.center, ...pl.row.right];
function mk(seed){ const e = E.makeSimEngine(defs, E.mulberry32(seed || 11), {recordEvents:true, battleMode:'open'});
  return {e, P:{1:e.newPlayer(1, {}, {health:500}), 2:e.newPlayer(2, {}, {health:500})}}; }
function put(e, P, pid, id, slot, ev){ e.debugSpawnCard(P, so, pid, id, 'left', {}, ev || []);
  const pl = P[pid], c = all(pl).filter(x=> x.defId === id || (e.derivedDefs[x.defId] || {}).derivedFrom === id).reduce((a, x)=> (!a || x.uid > a.uid) ? x : a, null); c.slot = slot;
  const cs = all(pl); pl.row.center = cs.filter(x=> x.slot === 0); pl.row.left = cs.filter(x=> x.slot < 0).sort((a, b)=> b.slot - a.slot); pl.row.right = cs.filter(x=> x.slot > 0).sort((a, b)=> a.slot - b.slot);
  e.syncPhaseStats(P, so, []); return c; }
const swing = (e, P, c)=>{ const ev = []; e.debugAttack(P, so, c.uid, {}, ev); return ev; };
const upkeep = (e, P)=>{ const ev = []; e.endOfRoundUpkeep(P, so, {}, ev); return ev; };

// ================= 1. Wound =================
// a round as the game plays it: resolveCombat runs the ticks, the round-start triggers (Regeneration, Cure), the swings and the upkeep (statuses tick down)
const round = (e, P)=>{ const ev = []; e.resolveCombat(P, so, {}, ev, 1); return ev; };
{ const {e, P} = mk(); const a = put(e, P, 1, 'm1e-wound2', 0), t = put(e, P, 2, 'm1e-regen', 0);
  const ev = swing(e, P, a); a.wait = 99; upkeep(e, P);
  ok(t.hp === 17 && t.wound === 2 && ev.some(x=> x.type === 'statusFx' && x.kind === 'wound' && x.targetUid === t.uid && x.amount === 2), '1. Wound 2: the hit lands (3), then 2 rounds of Wound');
  round(e, P); ok(t.hp === 17 && t.wound === 1, '1. next round: no Regeneration, 1 round left');
  round(e, P); ok(t.hp === 17 && t.wound === 0, '1. the round after: still no healing, then the Wound is over');
  round(e, P); ok(t.hp === 19, '1. then Regeneration heals again'); }
{ const {e, P} = mk(); const a = put(e, P, 1, 'm1e-hit3', 0), t = put(e, P, 2, 'm1e-regen', 0);
  swing(e, P, a); a.wait = 99; upkeep(e, P); round(e, P); ok(t.hp === 19 && !(t.wound > 0), '1. control: the same hit with no Wound heals next round'); }
{ const {e, P} = mk(); const a = put(e, P, 1, 'm1e-wound2', 0), t = put(e, P, 2, 'm1e-dummy', 0); put(e, P, 2, 'm1e-cure', 1);
  swing(e, P, a); a.wait = 99; upkeep(e, P); const ev = round(e, P);
  ok(t.wound === 0 && ev.some(x=> x.type === 'statusFx' && x.kind === 'cure' && x.targetUid === t.uid && x.wound === 1), '1. Cure takes the Wound off when nothing is poisoned'); }

// ================= 2. Crack =================
{ const {e, P} = mk(); const a = put(e, P, 1, 'm1e-crack2', 0), t = put(e, P, 2, 'm1e-dummy', 0); t.shield = 3;
  const ev = swing(e, P, a);
  ok(t.shield === 0 && t.hp === 498 && ev.some(x=> x.type === 'shieldSoak' && x.crack && x.soaked === 2 && x.uid === t.uid), '2. Crack 2 strips 2 of 3 Shield, the hit (3) spends the last 1 and lands 2'); }
{ const {e, P} = mk(); const a = put(e, P, 1, 'm1e-hit3', 0), t = put(e, P, 2, 'm1e-dummy', 0); t.shield = 3;
  swing(e, P, a); ok(t.shield === 0 && t.hp === 500, '2. control: without Crack the Shield soaks all 3'); }
{ const {e, P} = mk(); const a = put(e, P, 1, 'm1e-crackArrow', 0), t = put(e, P, 2, 'm1e-dummy', 0); t.shield = 4;
  const ev = []; e.resolveCombat(P, so, {}, ev, 1);
  const {e: e2, P: P2} = mk(); put(e2, P2, 1, 'm1e-arrow', 0); const t2 = put(e2, P2, 2, 'm1e-dummy', 0); t2.shield = 4; e2.resolveCombat(P2, so, {}, [], 1);
  ok(ev.some(x=> x.type === 'shieldSoak' && x.crack) && t.hp < t2.hp, `2. Crack rides a shot too (Arrow 3 on Shield 4: ${500 - t.hp} through with Crack, ${500 - t2.hp} without)`); }

// ================= 3. Excavate =================
const dig = (e, P, id, ev)=>{ e.debugSpawnCard(P, so, 1, id, 'left', {}, ev || []); return all(P[1]).find(x=> x.defId === id); }; // no slot shuffle: the Fossils take their own slots
{ const {e, P} = mk(); P[1].graveyard.push({defId:'m1e-big'});
  const ev = []; const d = dig(e, P, 'm1e-dig', ev);
  const fos = all(P[1]).find(x=> x.uid !== d.uid), fd = fos && e.derivedDefs[fos.defId];
  ok(fos && fd && fd.fossilOf === 'm1e-big' && fd.token && fos.atk === 4 && fos.maxHp === 5 && fos.wait === 1 && !Object.keys(fd.effects).length, '3. Excavate 1: a Fossil (7/9 -> 4/5, no skills, Wait 1, a token)');
  ok(!P[1].graveyard.length && ev.some(x=> x.type === 'reviveGrave' && x.fossil) && ev.some(x=> x.type === 'spawn' && x.kind === 'revive' && x.fossil), '3. it leaves the graveyard; spawn and reviveGrave say fossil');
  fos.hp = 0; fos.killedBy = null; const ev2 = []; e.resolveCombat(P, so, {}, ev2, 1);
  ok(!P[1].graveyard.some(g=> g.defId === 'm1e-big' || String(g.defId).includes('~fossil')), '3. a dead Fossil does not go back to the graveyard'); }
{ const {e, P} = mk(); P[1].graveyard.push({defId:'m1e-big'}, {defId:'m1e-hit3'}, {defId:'m1e-big'}); dig(e, P, 'm1e-dig2');
  ok(all(P[1]).filter(x=> (e.derivedDefs[x.defId] || {}).fossilOf).length === 2 && P[1].graveyard.length === 1, '3. Excavate 2: two Fossils, one card stays'); }
{ const {e, P} = mk(); dig(e, P, 'm1e-dig'); ok(all(P[1]).length === 1, '3. an empty graveyard: nothing comes back'); }

// ================= 4. registry =================
{ const D = J('canonical/skill-delivery.json'), C = J('canonical/skill-counters.json'), SC = J('canonical/skill-costs.json'), sk = {}; SC.skills.forEach(s=> sk[s.id] = s);
  ok(D.delivery.wound === 'none' && D.delivery.crack === 'none' && D.delivery.unearth === 'none' && D.rides.wound === 'melee' && D.rides.crack === 'any', '4. delivery: riders (Wound melee, Crack any), Unearth (SKNEW2: was Excavate) no hit');
  ok(C.counters.wound && C.counters.wound.counters.some(x=> x.skill === 'cure') && C.counters.crack && C.counters.crack.counters.some(x=> x.skill === 'armor') && C.noCounter.includes('unearth'), '4. counters: Cure for Wound, Armor for Crack; Unearth none');
  // 2026-12-23 (SKMEASURE2): the price tool measured Unearth (excavate={v:2,kind:raise} 8.36 [7.45, 9.46] @400 vs 5): 2.5 -> 4.18 a card, no longer an
  // estimate; it counts when its estimate (2.5) is its priceWas and the priced record names the tool
  const measuredFrom = (e, was)=> !!(e && e.theoretical === false && e.priceWas && e.priceWas.value === was && /tools\/pipeline\/price\.js/.test(e.priced || ''));
  ok(['wound', 'crack', 'unearth'].every(k=> sk[k] && ((sk[k].theoretical && /estimate/.test(sk[k].measuredWhy || '')) || (k === 'unearth' && measuredFrom(sk[k], 2.5)))), '4. prices are flagged estimates, or measured since (SKNEW2: Unearth carried the old Excavate estimate; SKMEASURE2 measured it)');
  const SCN = require(path.join(ROOT, 'tools', 'skill_costs.js')).make(SC), S = fx=> SCN.budget(Object.assign({attack:2, health:10, cost:1, wait:1, rarity:'common'}, {effects: fx}), {level: 1});
  ok(!S({wound:2}).missing.length && !S({crack:2}).missing.length && !S({unearth:1}).missing.length, '4. the budget prices all three');
  ['wound', 'crack', 'excavate', 'unearth'].forEach(k=> ok(new RegExp(`\\{key:'${k}', category:'passive'`).test(app), `4. PASSIVE_DEFS has ${k}`));
  ok(/SKILL_ICON, \{wound:/.test(app) && /k === 'wound'/.test(app) && /ui\.fossil-name/.test(app), '4. icons, the Wound look and the Fossil name');
  const TXT = rd('bramblewood-texts.js'), keys = ['ui.skn-wound', 'ui.sk-wound', 'ui.skn-crack', 'ui.sk-crack', 'ui.skn-unearth', 'ui.sk-unearth', 'ui.fossil-name']; // SKNEW2: the Fossil-raising texts are Unearth's
  ok(keys.every(k=> TXT.includes(`"${k}"`)), '4. the TX keys');
  const T0 = require(path.join(ROOT, 'bramblewood-texts.js')), en = keys.map(k=> T0.TEXT[k]).filter(Boolean);
  fs.readdirSync(path.join(ROOT, 'lang')).filter(f=> /\.json$/.test(f)).forEach(f=>{ const L = J('lang/' + f); ok(en.length === keys.length && en.every(s=> L[s]), `4. lang/${f} translates the new texts`); }); }

// ================= 5. cards =================
{ const cards = J('canonical/cards.json'), by = Object.fromEntries(cards.map(c=> [c.id, c]));
  ok(by['wolfsbane-harrier'] && (by['wolfsbane-harrier'].effects.wound === 2 || require('./lib/redesign.js').skmap1Swapped('wolfsbane-harrier', 'wound')), '5. Wolfsbane Harrier (Wound 2; 2026-12-12 SKMAP1-CARDS: or Pack, its dated plan line)');
  // 2026-12-03 (TESTFIX25): SHAPE1 (owner 12-03 08:25, "skills not left at 1") raised skill numbers off 1 (the Digger's Excavate 1 -> 2) and trimmed cards to 3 skills
  const sh1 = id=> /2026-12-03 \(SHAPE1 reshape/.test((by[id] || {}).creatorNote || '');
  // 2026-12-13 (SKNEW2): the Digger keeps this rule, written out as Excavate {v: 2, kind: raise} = Unearth 2
  { const dg = by['naked-mole-rat-digger'] && require('../bramblewood-skillparams.js').expandDef(by['naked-mole-rat-digger']);
    ok(dg && (dg.effects.unearth === 1 || (dg.effects.unearth > 1 && sh1('naked-mole-rat-digger'))), '5. Naked Mole-rat Digger (Unearth 1, was Excavate; more since SHAPE1)'); }
  ok(by['stonedrop-vulture'].effects.crack === 2 || require('./lib/redesign.js').skmap1Swapped('stonedrop-vulture', 'crack'), "5. Stonedrop Vulture's drop carries Crack 2 (2026-12-12 SKMAP1-CARDS: Crack is on no list, its dated plan line)");
  const ids = cards.map(c=> c.numericId).filter(x=> x != null); ok(new Set(ids).size === ids.length, '5. numericIds unique');
  const P = J('docs/balance/maporder1d/pending-budget-2026-12-01.json'); ok(!P.cards.length, '5. no card waits in pending-budget-2026-12-01.json');
  ok(!/maporder1d', 'pending-budget/.test(rd('tools/lib_map_pools.js')), '5. its reader is gone');
  // the lines as designed, but the starters (unchanged, CARDMAP1), the magical cards SKILLVAR1-3 replaced, and the cards the re-fit trimmed (record maporder1e-2026-12-01.json)
  const SV = J('docs/design/skillvar1-2026-12-01.json'), R = J('docs/balance/maporder1d/maporder1e-2026-12-01.json'), trimmed = new Set((R.refit || []).map(r=> r.id)); let same = 0, tot = 0;
  // 2026-12-02 (BIOAUDIT1): the cards its skill fixes re-lined (docs/design/bioaudit1-2026-12-02.json skillFixes) follow that later design
  J('docs/design/bioaudit1-2026-12-02.json').skillFixes.forEach(f=> trimmed.add(f.card));
  Object.keys(SV).filter(k=> k !== '_about' && by[k] && !/MAGICAL/.test(SV[k].flag || '') && !/^starter/.test(SV[k].combo || '') && !trimmed.has(k)).forEach(k=>{ tot++; if(JSON.stringify(by[k].effects) === JSON.stringify(SV[k].toEffects) || require('./lib/redesign.js').redesigned(k, '2026-12-03')) same++; }); // 2026-12-03 (TESTFIX25): a line SHAPE1 / BUFF1 / PACKS3b / FIXC1 re-set since (dated note) follows that later design
  ok(tot > 380 && same === tot, `5. SKILLVAR1 lines applied (${same} / ${tot})`); }

// ================= 6. BOSSLVL1 =================
{ const fnSrc = name=>{ const i = app.indexOf('function ' + name + '('); return i < 0 ? '' : app.slice(i, app.indexOf('\n', i)); };
  const U = J('canonical/upgrade-costs.json'), src = ['bosslvl1StepDust', 'bosslvl1Bonus', 'bosslvl1Exp', 'bosslvl1LevelOf'].map(fnSrc).join('\n');
  const B = new Function('UPGRADE_COSTS', src + '\nreturn {bosslvl1Bonus, bosslvl1Exp, bosslvl1LevelOf};')(U);
  ok([0, 1, 10, 11, 20, 21, 31, 40].map(B.bosslvl1Bonus).join() === '44,44,44,53,53,62,71,71', '6. the step k -> k+1, k = 2 + floor((map - 1) / 10), Map 0: 2 (44 / 53 / 62 / 71 Dust)');
  ok(B.bosslvl1Exp(2) === 15 + 35 && B.bosslvl1LevelOf(B.bosslvl1Exp(4.25) + 62) === 5.22 && B.bosslvl1LevelOf(B.bosslvl1Exp(0) + 44) === 1.83, '6. read on the Forge Dust curve (mote 15, then 35, 44 ...): Map 22 at 4.25 -> 5.22, Map 0 at 0 -> 1.83');
  const LB = require(path.join(ROOT, 'tools', 'lib_bramble.js')), G = LB.G, m6 = LB.MAPS.find(m=> m.id === 'm6'), boss = G.roadCurveFights(m6).find(n=> n.key === '17-8');
  const r = G.bosslvl1Boss(boss), early = G.roadCurveFights(m6).find(n=> n.key !== '17-8');
  // 2026-12-03 (TESTFIX25): ROAD50 phase 2b (owner 12-03 08:25, the road curve falls after Map 20) set Map 22's fights' Enemy levels (17-8: 2.5;
  // the skirmish average 4.25 -> 1.875), so the boss unit's level is read from that average on the same curve (was 5.22)
  const want = Math.max(G.roadEnemyLevelExact(boss) || 0, B.bosslvl1LevelOf(B.bosslvl1Exp(r ? r.avg : 0) + B.bosslvl1Bonus(G.mapNumberOf('m6')))); // 2026-12-13 (MAPS3): Wolfsbane Tundra moved to Map 43, its step follows the number
  ok(r && r.ids.includes('walrus-icebreaker') && r.level === want && !G.bosslvl1Boss(early), `6. Map 22: the boss fight 17-8 fields Walrus Icebreaker at Lv ${r && r.level} (skirmish average ${r && r.avg} + the Map 22 step); an earlier fight has no boss unit`);
  G.resetOverlay(); const d = G.levelledEnemyDeck(boss, boss.deck), lv = Object.keys(d).filter(k=> k.startsWith('walrus-icebreaker@lv')).map(k=> +k.split('@lv')[1]);
  ok(lv.length && lv.every(L=> L >= Math.floor(r.level) && L <= Math.ceil(r.level)) && r.level >= G.roadEnemyLevelExact(boss), `6. its copies fight at Lv ${Math.floor(r.level)}-${Math.ceil(r.level)} (${lv.join(', ')}; Lv 5-6 before ROAD50), the deck at the road's ${G.roadEnemyLevelExact(boss)}`); }

console.log(`maporder1e: ${n - fail}/${n} passed`); if(fail) process.exit(1);
