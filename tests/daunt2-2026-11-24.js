#!/usr/bin/env node
// 2026-11-24 (package DAUNT2, owner 11-24 23:21 / 23:25 / 23:30):
//   1. Scare -> Daunt (same N) on Yeti, White Dragon, Lurking Dread, Frillneck Duelist (Level 3), Ashmantle Fiend, Whale Shark; Scare on no card;
//   2. Intimidate N: the enemy facing it (its own column) attacks for N less while it stands, Ready or not; Majesty's machinery at reach 0;
//      the biggest of Intimidate and Majesty counts; never below 0; Booming Bittern Scare 1 -> Intimidate 2; New! on Map 6 (its first map);
//   3. its price and delivery; 4. the poison attack label is green, Poison Powder's 🍄 is tinted green;
//   5. Puffball's Bloom needs an enemy that died of poison (Bloom condition 'poisonkill'), not any kill;
//   6. Corrode's texts say what it does; 7. Keen Sense ignores Evasive's dodge (camouflage) on grounded units; 8. texts in the packs.
'use strict';
const fs = require('fs'), path = require('path');
const H = require('./lib/harness.js');
const E = H.Engine;
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8'), J = f=> JSON.parse(rd(f));
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const so = id=> id===1 ? 'A' : 'B';
const U = (id, effects, o)=> Object.assign({id, name:id, attack:0, health:500, wait:0, cost:0, effects: effects || {}}, o || {});
const defs = Object.assign({}, H.loadCardDefs(), {
  'd2-int2':   U('d2-int2', {intimidate:2}),
  'd2-int2w':  U('d2-int2w', {intimidate:2}, {wait:5}),
  'd2-int1':   U('d2-int1', {intimidate:1}),
  'd2-int3':   U('d2-int3', {intimidate:3}),
  'd2-int9':   U('d2-int9', {intimidate:9}),
  'd2-maj1':   U('d2-maj1', {majesty:1}),
  'd2-maj2':   U('d2-maj2', {majesty:2}),
  'd2-maj3':   U('d2-maj3', {majesty:3}),
  'd2-wall':   U('d2-wall', {}, {wait:9}),
  'd2-hit5':   U('d2-hit5', {}, {attack:5}),
  'd2-puff':   U('d2-puff', {poisonPowder:3, bloomCopy:{when:['wet', 'poisonkill'], mode:'and'}}, {health:200}),
  'd2-pkill':  U('d2-pkill', {bloomCopy:{when:['wet', 'poisonkill'], mode:'and'}}, {attack:9, health:200}),
  'd2-kill':   U('d2-kill', {bloomCopy:{when:['wet', 'kill'], mode:'and'}}, {attack:9, health:200}),
  'd2-frail':  U('d2-frail', {}, {health:4, wait:9}),
  'd2-nose':   U('d2-nose', {keenSense:true}, {attack:1}),
  'd2-plain':  U('d2-plain', {}, {attack:1}),
  'd2-eva':    U('d2-eva', {evasive:true}, {health:9999, wait:99}),
  'd2-evafly': U('d2-evafly', {evasive:true, flying:true}, {health:9999, wait:99}),
});
const all = pl=> [...pl.row.left, ...pl.row.center, ...pl.row.right];
const byDef = (pl, id)=> all(pl).find(c=> c.defId===id);
function mk(seed, rules){ const e = E.makeSimEngine(defs, E.mulberry32(seed || 7), {recordEvents:true, battleMode:'open', rules: rules || {}}); return {e, P:{1:e.newPlayer(1,{}), 2:e.newPlayer(2,{})}}; }
// A = [[id, side]...] for player 1, B for player 2 (open mode: the first card is centre, 'left' / 'right' the slot beside)
function fight(A, B, rounds, rules, seed){ const {e, P} = mk(seed, rules); const sp = []; A.forEach(([id, s])=> e.debugSpawnCard(P, so, 1, id, s, {}, sp)); B.forEach(([id, s])=> e.debugSpawnCard(P, so, 2, id, s, {}, sp));
  const ev = []; for(let r = 1; r <= (rounds || 1); r++){ e.roundStart(P, r, so, {}, ev); e.resolveCombat(P, so, {}, ev, 1); } return {e, P, ev}; }
const swing = (f, id)=>{ const a = byDef(f.P[1], id); const h = f.ev.find(x=> (x.type === 'hit' || x.type === 'hitHQ') && x.attUid === a.uid); return h ? h.dmg : null; };

// ================= 2. Intimidate N =================
ok(swing(fight([['d2-hit5', 'center']], [['d2-wall', 'center']]), 'd2-hit5') === 5, '2. control: a 5-Attack swing hits for 5');
ok(swing(fight([['d2-hit5', 'center']], [['d2-int2', 'center']]), 'd2-hit5') === 3, '2. facing an Intimidate 2 unit it hits for 3');
ok(swing(fight([['d2-hit5', 'center']], [['d2-int2w', 'center']]), 'd2-hit5') === 3, '2. a Waiting Intimidate unit cuts too (no Ready condition)');
{ // the column beside: Intimidate does nothing there, Majesty (reach 1) does
  const fi = fight([['d2-wall', 'center'], ['d2-hit5', 'right']], [['d2-int2', 'center']]), fm = fight([['d2-wall', 'center'], ['d2-hit5', 'right']], [['d2-maj2', 'center']]);
  ok(swing(fi, 'd2-hit5') === 5 && swing(fm, 'd2-hit5') === 3, `2. its own column only: the unit beside swings for 5 (Majesty 2 there: ${swing(fm, 'd2-hit5')})`); }
ok(swing(fight([['d2-hit5', 'center']], [['d2-int1', 'center'], ['d2-maj3', 'right']]), 'd2-hit5') === 2, '2. Intimidate 1 + Majesty 3 beside: the biggest (3) counts, not 4');
ok(swing(fight([['d2-hit5', 'center']], [['d2-int3', 'center'], ['d2-maj1', 'right']]), 'd2-hit5') === 2, '2. Intimidate 3 + Majesty 1 beside: 3, not stacked');
{ const d = swing(fight([['d2-hit5', 'center']], [['d2-int9', 'center']]), 'd2-hit5'); ok(!(d > 0), `2. never below 0 (Intimidate 9 vs 5 Attack: ${d})`); }
{ const f = fight([['d2-hit5', 'center']], [['d2-int2', 'center']]), a = byDef(f.P[1], 'd2-hit5'); ok(f.e.chokeOf(a) === 2, '2. it rides on chokeOf (the engine API reads 2)'); }

// ================= 1. the cards =================
const cards = J('canonical/cards.json'), by = id=> cards.find(c=> c.id === id);
const scareIn = c=> /"scare"/.test(JSON.stringify([c.effects || {}, c.levelSkills || {}, c.levelBonus || {}]));
ok(!cards.some(scareIn), '1. no card carries Scare (effects, levelSkills, levelBonus)');
// 2026-12-12 (SKMAP1-CARDS): Daunt is on no map list (docs/design/skmap-2026-12-12.md), so the Yeti (Eyrie Heights, Map 25) carries Mountain Climber instead; the
// other four Scare folds stand, and the Yeti holds neither Scare nor Daunt at any level
const WANT = {'white-dragon': 3, 'lurking-dread': 2, 'ashmantle-fiend': 2, 'whale-shark': 1};
ok(by('yeti').effects.mountainClimber && !/"(daunt|scare)"/.test(JSON.stringify([by('yeti').effects, by('yeti').levelSkills || {}, by('yeti').levelBonus || {}])), '1. yeti: Mountain Climber, no Daunt (was Daunt 2, from Scare 2)');
// 2026-12-04 (TESTFIX26): SHAPE1 (12-03, "skills not left at 1") raised the Whale Shark's Daunt 1 -> 2; the number its dated line names, on that card only
const RD = require('./lib/redesign.js');
// 2026-12-16 (TESTDEBT3): SKPREM1 (owner 12-14 15:32, premier skills) took Daunt off the Whale Shark ("a whale shark is a gentle filter feeder"): a card leaves
// this list only through such a dated SKPREM1 line that names Daunt and the effects it left
const skpremOff = id=> by(id).effects.daunt == null && /2026-12-14 \(SKPREM1, owner 12-14 15:32[^)]*\): Daunt is on no row[^\n]*?\(effects \{[^}]*"daunt": \d/.test(by(id).creatorNote || '');
// 2026-12-24 (MAPSK3-5, owner 12-24 11:51: "Daunt is not useful ... it can be taken out"): plain Daunt is on no card; the unplaced ones carry Weaken (Daunt lasting) at the same number, through a dated MAPSK3 line
const mapsk3Weaken = (id, v)=> { const d = by(id).effects.daunt; return !!(d && typeof d === 'object' && d.lasts === 'lasting' && (v == null || d.v === v) && /2026-12-24 \(MAPSK3\): Daunt is out/.test(by(id).creatorNote || '')); };
Object.entries(WANT).forEach(([id, v])=> ok(by(id).effects.daunt === v || (by(id).effects.daunt > v && by(id).effects.daunt === RD.skillShapedTo(id, 'daunt')) || skpremOff(id) || mapsk3Weaken(id, v), `1. ${id}: Daunt ${v} (was Scare ${v}; or SKPREM1 took it off; or Weaken ${v}, MAPSK3-5)`));
// 2026-12-03 (TESTFIX24): SKILLVAR1-1 a (owner 12-01, MAPORDER1-E) re-set many lines: the Frillneck Duelist's, and Intimidate's carriers (13 cards now)
const sv1 = id=> /\(MAPORDER1-E\): SKILLVAR1-1 a line/.test(by(id).creatorNote || '');
ok(JSON.stringify(by('frillneck-duelist').levelSkills) === JSON.stringify({3: {daunt: 1}}) || sv1('frillneck-duelist'), '1. Frillneck Duelist: Daunt 1 at Level 3 (or its SKILLVAR1 line)');
// 2026-12-04 (TESTFIX26): BUFF1b (12-03) put the White Dragon's Daunt in its range 1-4 ("daunt 3, L4 6, L7 10, L10 15 -> 3, L10 4"): its Level 10 step is the line's
const wdL10 = ((/2026-12-03 \(BUFF1b[^]*?daunt [^;]*?-> [^;]*?L10 (\d+)/.exec(by('white-dragon').creatorNote || '')) || [])[1];
{ const s = by('white-dragon').levelBonus['10'].skills.daunt, n = s && typeof s === 'object' ? s.v : s; ok((n === 15 || n === +wdL10) && (typeof s !== 'object' || mapsk3Weaken('white-dragon')), '1. the level steps carry Daunt at the same N (Weaken since MAPSK3-5)'); }
// 2026-11-25 (TESTFIX11): CARDVET1a took Enfeeble off the Bittern (no Maps 0-20 row uses it) and gave Puddle Hopper Intimidate 1; CARDVET1b gave the Ironclaw Fiddler Intimidate 1
// 2026-12-08 (TESTFIX39): FOLD9b (owner 12-06 11:30, FOLD9-1 b: his redesigns gameplay-first) puts back his Enfeeble 1 (Intimidate 2, Enfeeble 1, Nocturnal 2), as focus2 reads it (TESTFIX33)
// 2026-12-12 (SKNEW1, TOKSK1): its Enfeeble keeps its On Hit rule through the explicit kind {v: 1, when: 'hit'} (the plain number is every turn now)
{ const b = by('booming-bittern'), enf = b.effects.enfeeble && typeof b.effects.enfeeble === 'object' ? (b.effects.enfeeble.when === 'hit' ? b.effects.enfeeble.v : NaN) : b.effects.enfeeble; ok(b.effects.intimidate === 2 && (!b.effects.enfeeble || (enf === 1 && /\(FOLD9b, [^)]*\)[^.]*Enfeeble 1/.test(b.creatorNote || ''))) && !b.effects.scare, '2. Booming Bittern: Intimidate 2 (Enfeeble off, CARDVET1a; the owner\'s FOLD9b Enfeeble 1)');
  ok(b.levelBonus['7'].skills && b.levelBonus['7'].skills.intimidate === 3, '2. Booming Bittern: Intimidate 3 at Level 7 (was Scare 2)');
  { const it = cards.filter(c=> /"intimidate"/.test(JSON.stringify([c.effects || {}, c.levelSkills || {}, c.levelBonus || {}]))).map(c=> c.id).sort();
    // (and BIOAUDIT1's skill spread, owner 12-02 00:27 standing order: Swamp Alligator; NEWCARDS4's new Lava Lizard)
    const later = id=> sv1(id) || /2026-12-24 \(MAPRM2\): [^\n]*?whistle now Intimidates/.test(by(id).creatorNote || '') || /\(BIOAUDIT1\): BIOAUDIT1 skill spread[^.]*\+intimidate/.test(by(id).creatorNote || '') || /^2026-12-02 \(package NEWCARDS4/.test(by(id).creatorNote || '') || /2026-12-06 \(BIOME2-C\): [^.]*-> Intimidate \d/.test(by(id).creatorNote || '') || /^2026-12-06 \(BIOME2-C\): new card/.test(by(id).creatorNote || '') || /2026-12-12 \(SKMAP1-CARDS, owner 12-12 01:56\): Intimidate carrier of The Canopy/.test(by(id).creatorNote || '') /* 2026-12-12 (SKMAP1-CARDS): The Canopy's (Map 18) Intimidate carriers (Dhole, Silverback, Howler Monkey) */ /* 2026-12-08 (TESTFIX39): BIOME2-C's skill swaps (Red Panda: Rage -> Intimidate 1 at Level 4) and its new cards (Giant Otter) */;
    // 2026-12-11 (TESTDEBT1): RD1 / RD2 (owner 12-10 00:23 "redesign, rebalance, reassign ALL the cards") took Intimidate off the Puddle Hopper ("dropped") and the Ironclaw Fiddler ("becomes Armor"): those two leave the list only through such a line
    const rdOff = id=> !it.includes(id) && /2026-12-10 \(RD\d+, [^\n]*?Intimidate \([^)]*\) (dropped|becomes)/.test(by(id).creatorNote || ''), want = ['booming-bittern', 'ironclaw-fiddler', 'puddle-hopper'].filter(id=> !rdOff(id)).join();
    ok(it.filter(id=> !later(id) || ['booming-bittern', 'ironclaw-fiddler', 'puddle-hopper'].includes(id)).join() === want, '2. Intimidate: the Bittern, Puddle Hopper and the Ironclaw Fiddler (CARDVET1a/b), and SKILLVAR1 / BIOAUDIT1 / NEWCARDS4 lines only: ' + it.join()); } }
const app = rd('arena_app.js'), eng = rd('bramblewood-engine.js'), tpl = rd('arena_template.html');
{ const m = /const MAP_FOCUS_SKILLS = (\{[^;]*?\});/.exec(app), T = m ? Function('return ' + m[1])() : {};
  // 2026-12-03 (TESTFIX24): MAPORDER1-D keyed the focus table by MAPORDER2 numbers (Intimidate's row is Map 7, Eyrie Heights m10 is Map 25) and CARDMAP1 lists the Bittern first on Map 8
  const IR = Object.keys(T).filter(k=> T[k].includes('intimidate'));
  // 2026-12-13 (PRICE1): the table is re-derived from canonical/map-skills.json (the owner's 12-12 Maps 0-40 picks): Intimidate is featured on The Canopy (Map 18)
  ok(IR.length === 1 && IR[0] === String(J('canonical/map-skills.json').maps.my.number) /* 2026-12-05 (MAPORDER3): Gatorback Swamp is Map 6; was 7. 2026-12-13 (PRICE1): The Canopy, the 12-12 plan */, '2. Intimidate is on one row of the map skill table (The Canopy, the 12-12 plan): ' + IR.join());
  // 2026-12-16 (TESTDEBT3): SKPREM1 (12-14) made the Bittern a basic-pack card of Map 30 The Tar Pits (was the reward of Map 7's 6-2): its first map is the one
  // the game computes (cardObtainMap) and the file says, and its dated SKPREM1 line names the move
  { const LG = require(path.join(ROOT, 'tools', 'lib_bramble.js')), om = J('canonical/card-obtain-maps.json').maps['booming-bittern'];
    ok(require('./lib/maprm2.js').parked(by('booming-bittern')) || om === LG.G.cardObtainMap(LG.CARD_DEFS_BASELINE['booming-bittern']) && /2026-12-14 \(SKPREM1\): a basic-pack card of Map 30 The Tar Pits +\(was the reward of Map 7/.test(by('booming-bittern').creatorNote || ''), `2. Booming Bittern's first map is the game's and the file's (Map ${om}; SKPREM1 moved it off Map 7)`); }
  // owner 11-25 00:13 ("daunt can stay, at eeyrie heights"): Daunt is on Map 11's row (Eyrie Heights, m10: Golden Eagle), and no card on a main list of
  // Maps 0-10 carries plain Daunt (Daunt {lasts} is Weaken / Stench, other skills); the main ids in road order as REF_DECK_SETS mainOf
  const M10 = require(path.join(ROOT, 'tools', 'lib_bramble.js')).G.mapNumberOf('m10'); // 2026-12-03 (TESTFIX24): Eyrie Heights' number since MAPORDER1-B
  // 2026-12-13 (PRICE1): the owner's 12-12 Maps 0-40 picks (canonical/map-skills.json) feature Daunt on no map (SKMAP1: a skill on no list); the re-derived table follows
  // 2026-12-15 (BALDEC1, decision SKPREM1-1 a): Daunt, on the owner's Golden Eagle, joins the table on the first map that shows it: The Scout Camp (Map 24)
  // 2026-12-17 (SKALIGN2, PREMIER2-1 a): Daunt now premieres on Painted Canyon (mpc, Map 28), where the Golden Eagle is listed; the Scout Camp's fights use other species (gale-swift, skunk-gasser)
  { const MS = J('canonical/map-skills.json').maps, rows = Object.keys(T).filter(n=> T[n].includes('daunt'));
    // 2026-12-24 (MAPSK3-5, owner 12-24 11:51): Daunt is out: on no row of the table and no row of canonical/map-skills.json
    ok(!rows.length && !Object.keys(MS).some(k=> (MS[k].featured || []).includes('Daunt')), `9. Daunt is on no row of the map skill table (MAPSK3-5; was Painted Canyon's, SKPREM1-1 a): ${rows.join()}`); }
  // 2026-12-08 (TESTFIX39): the early main maps by today's numbers (MAPORDER1-B / MAPORDER3 / BIOME2-B moved them; m4 is Map 33 now): every main map before Eyrie Heights
  // 2026-12-16 (TESTDEBT3): SKPREM1-1 a (BALDEC1, 12-15) put Daunt's row on the first map that shows it, The Scout Camp (mv, Map 24), where the Golden Eagle
  // is a list card (SKMAP2-CARDS): no main map before that row shows plain Daunt (was: before Eyrie Heights, Map 46 now)
  const DAUNT_ROW = J('canonical/map-skills.json').maps.mpc.number;
  const LB = require(path.join(ROOT, 'tools', 'lib_bramble.js')).G, pools = J('canonical/map-pools.json').maps, early = LB.CONQUEST_MAPS.filter(m=> !m.sub && !m.reserved && !m.endless && !m.tower && LB.mapNumberOf(m.id) != null && LB.mapNumberOf(m.id) < DAUNT_ROW).map(m=> m.id);
  const plainDaunt = c=> [c.effects || {}].concat(Object.values(c.levelSkills || {}), Object.values(c.levelBonus || {}).map(r=> r.skills || {})).some(x=> x.daunt != null && !(x.daunt && typeof x.daunt === 'object' && x.daunt.lasts));
  const first = early.filter(m=> ((pools[m] || {}).cards || []).some(id=> by(id) && plainDaunt(by(id))));
  // 2026-12-24 (MAPSK3-5): no card in canonical/cards.json carries plain Daunt; the Golden Eagle (Painted Canyon) stoops with Pounce instead
  ok(!first.length && !cards.some(c=> plainDaunt(c)) && ((pools.mpc || {}).cards || []).includes('golden-eagle-diver') && !plainDaunt(by('golden-eagle-diver')) && by('golden-eagle-diver').effects.pounce > 0, `9. no card carries plain Daunt (MAPSK3-5: ${cards.filter(c=> plainDaunt(c)).map(c=> c.id).join(' + ')}); the Golden Eagle on Painted Canyon (Map ${DAUNT_ROW}; Eyrie Heights is Map ${M10}) has Pounce`); }

// ================= 3. price, delivery, registry, icon =================
{ const sk = J('canonical/skill-costs.json').skills.find(s=> s.id === 'intimidate'); ok(sk && sk.scale === 'n' && sk.value > 0 && sk.pow > 0 && /Majesty/.test(sk.note || ''), '3. Intimidate has a price (scale n, from Majesty)');
  const SC = require(path.join(ROOT, 'tools/skill_costs.js')).make(J('canonical/skill-costs.json')); ok(SC.cardS({intimidate:2}).S > SC.cardS({intimidate:1}).S && !SC.cardS({intimidate:2}).missing.length, '3. the budget prices it'); }
ok(J('canonical/skill-delivery.json').delivery.intimidate === 'none', '3. delivery none (an aura, no hit)');
ok(/key:'intimidate', category:'passive', label:TX\('ui\.skn-intimidate'\)/.test(app) && /intimidate:'👺'/.test(app), '3. registry entry and its icon');
ok(J('tools/emoji/used.json').some(x=> x.key === '1f47a'), '3. 👺 is in the bundled emoji sets');
ok(/e\.intimidate && d === 0/.test(eng) && /DAUNT2/.test(eng), '3. the engine: majestyCut at reach 0 for Intimidate');

// ================= 4. poison colour =================
{ const r = /\.card-tile \.stats \.atk\.atk-poison\{([^}]*)\}/.exec(tpl); const c = r && (r[1].match(/%23[0-9a-f]{6}/g) || []).filter(x=> x !== '%2315100a').map(x=> [1, 3, 5].map(i=> parseInt(x.slice(i + 2, i + 4), 16))); ok(c && c.length > 1 && c.every(([R, G, B])=> G > R && G > B), '4. the poison attack is green, not purple (CARDFACE2, 2027-01-01: the skull itself, every colour of it)');
  /* 2026-12-31 (CARDFACE1): the old plates went, and the reserved purple one with them */
  ok(/\.ico-poisonpowder > \*[^{]*\{[^}]*hue-rotate/.test(tpl) && /data-ui19-skill="poisonPowder"\][^{]*\{|data-ui19-skill="poisonPowder"\] \.ui19-sk-ico/.test(tpl) && /\.bk-ico\[data-sk="poisonPowder"\]/.test(tpl), '4. Poison Powder\'s 🍄 is tinted in pips, skill tiles and the Codex');
  ok(/class="bk-ico" data-sk=/.test(app), '4. the Codex icon names its skill'); }

// ================= 5. Puffball blooms only on a poison kill =================
{ const pb = by('puffball-bombardier'); ok(JSON.stringify(pb.effects.bloomCopy) === JSON.stringify({when:['wet', 'poisonkill'], mode:'and'}), '5. Puffball: Bloom (Wet & Poison kill)'); }
const bloomed = (f, id)=> f.ev.some(x=> x.type === 'bloom' && x.defId === id && x.side === 'A');
{ const f = fight([['d2-puff', 'center']], [['d2-frail', 'center']], 4, {wet:true});
  ok(!byDef(f.P[2], 'd2-frail') && f.ev.some(x=> x.type === 'poisonTick') && bloomed(f, 'd2-puff'), '5. its Poison Powder kills the enemy: it blooms'); }
{ const f = fight([['d2-pkill', 'center']], [['d2-frail', 'center']], 4, {wet:true});
  ok(!byDef(f.P[2], 'd2-frail') && !bloomed(f, 'd2-pkill'), '5. a kill by a hit does not bloom a Poison kill Bloom'); }
{ const f = fight([['d2-kill', 'center']], [['d2-frail', 'center']], 4, {wet:true});
  ok(bloomed(f, 'd2-kill'), '5. control: a plain Kill Bloom still blooms on a hit kill'); }
ok(/k === 'poisonkill' \? !!c\.bloomPoisonKill/.test(eng) && /poisonkill: *0\.5/.test(rd('bramblewood-budget.js')), '5. engine condition and its budget odds (as Kill)');

// ================= 7. Keen Sense vs Evasive (camouflage) =================
const evaded = (att, tgt, seed)=>{ const f = fight([[att, 'center']], [[tgt, 'center']], 30, {}, seed), a = byDef(f.P[1], att); return f.ev.filter(x=> x.type === 'evaded' && x.attUid === a.uid).length; };
ok(evaded('d2-plain', 'd2-eva', 3) >= 5, '7. control: an Evasive unit dodges a plain attacker');
ok(evaded('d2-nose', 'd2-eva', 3) === 0, '7. Keen Sense never misses a grounded Evasive unit');
ok(evaded('d2-nose', 'd2-evafly', 3) >= 5, '7. a flying Evasive unit still dodges it (the nose finds grounded units)');
ok(/keenSense\b[^\n]*evasive|keenNoseVs/.test(eng) && /SK1_HIDING/.test(eng), '7. the engine names it');

// ================= 6 / 8. texts =================
const TX = require(path.join(ROOT, 'bramblewood-texts.js')).TEXT;
const KEYS = ['ui.skn-intimidate', 'ui.sk-intimidate', 'ui.sk-intimidate-codex', 'ui.daunt2-keen-sense', 'ui.daunt2-keen-pip', 'ui.daunt2-keen-codex', 'ui.cards1-corrode',
  'ui.daunt2-corrode-codex', 'ui.daunt2-corrode-st', 'ui.daunt2-corrode-ls', 'ui.daunt2-bl-cond-poisonkill', 'ui.eng19-bc-poisonkill'];
KEYS.forEach(k=> ok(typeof TX[k] === 'string' && TX[k].length, `8. text ${k}`));
// 2026-12-12 (SKNEW1, decision SKMAP1-1 a): Corrode strips Armor for good now (was ENG16's Attack sap); its card line, Codex note and keyword note say so
ok(/Armor/.test(TX['ui.cards1-corrode']) && /Armor/.test(TX['ui.daunt2-corrode-codex']) && /Armor/.test(TX['ui.daunt2-corrode-st']) && !/less Attack/.test(TX['ui.cards1-corrode'] + TX['ui.daunt2-corrode-codex'] + TX['ui.daunt2-corrode-st']), '6. Corrode says what it does (strips Armor; was: less Attack)');
ok(/codexNote:TX\('ui\.daunt2-corrode-codex'\)/.test(app) && /TX\('ui\.daunt2-corrode-st'\)/.test(app) && /TX\('ui\.daunt2-corrode-ls', \{n\}\)/.test(app), '6. Corrode: Codex note, keyword note and live status line');
ok(/codexNote:TX\('ui\.daunt2-keen-codex'\)/.test(app) && /TX\('ui\.daunt2-keen-pip'\)/.test(app) && /evasive: \[[^\]]*'keenSense'/.test(app), '7. Keen Sense texts; Evasive is answered by Keen Sense in the Codex');
['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'].forEach(l=>{ const pk = J(`lang/${l}.json`); ok(KEYS.every(k=> pk[TX[k]]), `8. translated (${l})`); });

console.log(`daunt2: ${n - fail}/${n} passed`);
process.exit(fail ? 1 : 0);
