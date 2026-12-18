#!/usr/bin/env node
// Package BF5 (2026-10-19 owner 21:36 "HALF everything" = the total N; the 10-21 rulings): pins the halving, the N multipliers, the
// two-skill rule, the owner's ants, the re-derive (every live card inside the band or a listed owner call), the halved brambles at fight
// build (raids.json full-size), the fold of the owner's later live edits and the proposed (not applied) SQL.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), read = p=> fs.readFileSync(path.join(ROOT, p), 'utf8');
const { redesigned } = require('./lib/redesign.js');
let pass = 0, fail = 0; const ok = (c, m)=>{ if(c) pass++; else { fail++; console.log('  ✗ ' + m); } };
const BB = require(path.join(ROOT, 'bramblewood-budget.js'));
const table = JSON.parse(read('canonical/skill-costs.json')), cards = JSON.parse(read('canonical/cards.json')), byId = Object.fromEntries(cards.map(c=> [c.id, c]));
const src = read('arena_app.js');

// 1. N halved, one constant; S unchanged; Bounty 1
// 2026-10-31 (package BUDGET2, owner RECOST1-6: 3A + H): the whole N x scale 1.13 on top of BF6's halved coefficients (fitted to keep the
// in-play cards' median cap-1 use); base 10 stays
const K = BB.DEFAULTS.scale;
ok(K === 1.13 && table.budget.scale === K && BB.DEFAULTS.base === 10 && table.budget.base === 10, '1. BF6 (owner 15:09): the coefficients halved instead of N x 0.5 (base 10) in bramblewood-budget.js DEFAULTS and the skill-costs budget line; BUDGET2: scale 1.13');
ok(Math.abs(BB.nAt(11, 1) - K * (11 + 1 / 15) * (1 + 1 / 30)) < 0.011, `1. BF6: nAt(11, 1) = 1.13 x (Base + 1/15)(1 + 1/30) (${BB.nAt(11, 1)})`);
ok(Math.abs(BB.nAt(11, 0) - K * 10) < 0.011, '1. BF6: Level 0 is 1.13 x (Base - 1)');
const bounty = [].concat(table.skills || [], table.triggers || []).find(s=> s.id === 'bounty');
// 2026-11-04 (TESTFIX1): the owner's Human pass I (10-22) set 3 and BAL2 (2026-10-24, N22-10, call BAL2-4) re-measured it at 2.5 a point
ok(bounty && bounty.value === 2.5, `1. Bounty 2.5 a point (owner 21:36: "Let bounty N = N * 2" gave 1; Human pass I 3; BAL2 2.5; got ${bounty && bounty.value})`);

// 2. the N multipliers (named constants; shown in the budget panel and the Test Lab)
ok(BB.DEFAULTS.plainBonus === 1.05 && BB.DEFAULTS.lightBonus === 1.02 && BB.DEFAULTS.fragileUse === 0.7, '2. plainBonus 1.05, lightBonus 1.02, fragileUse 0.7 (BF7, 2026-10-22: Fragile is no longer an N multiplier, fragileMult 0.75)');
ok(table.budget.plainBonus === 1.05 && table.budget.lightBonus === 1.02 && table.budget.fragileUse === 0.7, '2. the same in the skill-costs budget line');
ok(BB.nMultOf({}, BB.DEFAULTS) === 1.05, '2. no abilities: x1.05');
// 2026-11-04 (TESTFIX1): BF8 (2026-10-22) took Tide out of the light bonus; Flying and the time of day keep x1.02
ok(BB.nMultOf({flying: true}, BB.DEFAULTS) === 1.02 && BB.nMultOf({diurnal: true}, BB.DEFAULTS) === 1.02 && BB.nMultOf({tide: true}, BB.DEFAULTS) === 1, '2. only Flying / time of day: x1.02 (Tide since BF8: none)');
ok(BB.nMultOf({flying: true, poison: 1}, BB.DEFAULTS) === 1, '2. a light ability beside another: x1');
// 2026-12-15 (BALDEC1, decision TILES1-6 a): Fragile is a measured negative skill now; fragileUse (x0.7 on the caps) is Purblind's alone
ok(BB.nMultOf({flying: true, fragile: true}, BB.DEFAULTS) === 1 && BB.fragileUseOf({fragile: true}, BB.DEFAULTS) === 1 && BB.fragileUseOf({purblind: true}, BB.DEFAULTS) === 0.7 && BB.fragileUseOf({}, BB.DEFAULTS) === 1, '2. Fragile: no N multiplier (x1 with Flying), no caps multiplier (BALDEC1: a priced skill); Purblind keeps fragileUse x0.7 (BF7 / BF8)');
// 2026-11-25 (TESTFIX11): SKMPRICE (SKM4-1 b, owner 11-22) measured passive Vulnerable at 0 [0, 0.01] (BF5's estimate -1.5 kept as skmpriceWas)
const vul = (table.skills || []).find(s=> s.id === 'vulnerable'); ok(vul && vul.value <= 0 && vul.skmpriceWas && vul.skmpriceWas.value < 0, '2. passive Vulnerable is never a positive skill value (SKMPRICE: 0, was -1.5)');
ok(/function sbNMultLine\(d(, warnOnly)?\)/.test(src) /* TESTFIX1: a second parameter since */ && /ui\.budget-lab-nmult/.test(src), '2. the card editor\'s budget panel and the Test Lab show the multipliers');

// 3. two skills at most (special / thematic cards keep more); the owner's ants
const TS = JSON.parse(read('docs/balance/two-skills-2026-10-21.json'));
const SPECIAL = new Set(['epic', 'heroic', 'unique', 'questunique', 'legendary', 'mythic', 'ancient', 'divine', 'void', 'daemonic']);
const isEgg = c=> !!(c.easterEgg || (c.source && c.source.kind === 'easteregg'));
const THEMATIC = new Set(['puffball-bombardier' /* 2026-10-23 (package BL, call BL-4): Arrow, Poison and its fungal Bloom */, 'cottonmouth-matriarch', 'arctic-fox-raider', 'talon-archer', 'giant-water-bug' /* 2026-12-18 (CARDFIXB-1): road fights tuned around all three skills; each trim moved fights out of band (GitHub road measure) */]); // 2026-10-21 (HB2): named thematic exceptions to the two-skill rule; empty since TR (HB2-1's count: the Swordbill Challenger counts two)
const special = c=> SPECIAL.has(c.rarity) || isEgg(c) || c.token || !!(c.effects && c.effects.supreme) || !!c.hidden || THEMATIC.has(c.id);
const R = require(path.join(ROOT, 'tools', 'card_retune_2026_10_19.js')), PARAMS = BB.PARAMS.concat(['arrowCount', 'hunterVs']);
const BAL34_TRIM = new Set(JSON.parse(read('docs/balance/bal34/budget-recheck-2026-11-10.json')).twoSkill.over.map(o=> o.id));
// 2026-12-18 (TESTDEBT4): the owner's own cards keep his skills (owner 12-06 11:30: "all my redesigns are gameplay-first ... keep his skills"; tools/pipeline/config.json refit.ownerCards)
const OWNC = new Set(JSON.parse(read('tools/pipeline/config.json')).refit.ownerCards), KO = require('./lib/known-out-of-band.js');
const over = cards.filter(c=> R.live(c) && !special(c) && BB.skillCountOf(c.effects, PARAMS) > 2.5 && !BAL34_TRIM.has(c.id) && !OWNC.has(c.id)); // 2026-11-18 (TESTFIX): BAL34-2 a allows 2.5 (two skills plus a light one); its cards at 3+ wait on the owner's trim list 2026-10-21 (TR, owner HB2-1): plain Flying / Tide / Diurnal / Nocturnal don't count; several count 1
ok(!over.length, '3. no live, non-special card has more than two skills (2.5 with a light one, BAL34-2 a): ' + over.slice(0, 6).map(c=> c.id + ' ' + BB.abilitiesOf(c.effects, PARAMS).join('+')).join('; '));
ok(TS.cut >= 90 && TS.rows.filter(r=> r.dropped.length).every(r=> byId[r.id] && r.dropped.every(k=> !k.startsWith('trigger:') && ((byId[r.id].effects || {})[k] == null || /TR, owner HB2-1/.test(byId[r.id].creatorNote || '') || /\(MAPORDER1-E\): SKILLVAR1-1 a line \(owner 12-01\)/.test(byId[r.id].creatorNote || '') /* 2026-12-08 (TESTFIX39): the owner's SKILLVAR1-1 a line re-set the card's skills (European Lobster: Crab Claws, Armor 1) */) || k.startsWith('trigger:'))), `3. the record's ${TS.cut} cuts are in the cards (or given back by TR, HB2-1)`);
const sc = byId['ant-scout'], so = byId['soldier-ant'], tu = byId['tunnel-ant'];
ok(sc && JSON.stringify(Object.keys(sc.effects)) === '["swarm"]' && (sc.wait || 0) === 0 && (sc.cost || 0) === 0, '3. Ant Scout: Swarm alone, cheap (Wait 0, Lumber 0)');
// 2026-11-04 (TESTFIX1): the owner's own live edit of 2026-10-22 (folded by CONTENT3 OVR, 10-26) left it Swarm only
// 2026-11-19 (TESTFIX6): FOLD7 folded the owner's 11-18 edit: Soldier Ant 3/8 with no skill (Swarm off)
// 2026-11-25 (TESTFIX11): FOLD8 (11-19) folded the owner's later 11-18 edit, Health 7
ok(so && !so.effects.swarm && !so.effects.formation && so.attack === 3 && so.health === 7 && so.wait === 1 && (so.cost || 0) === 0, '3. Soldier Ant: 3/7, no skill, Wait 1 (the owner\'s 11-18 edits, FOLD7 / FOLD8)');
ok(tu && tu.effects.swarm && tu.effects.ambush === 2 && tu.wait === 1 && tu.cost === 1, '3. Tunnel Ant: Swarm + Ambush 2, Wait 1, Lumber 1');
// 2026-11-16 (TESTFIX5): BF6 (10-21, the halved coefficients) took its Poison ("a huntsman spider hunts"); Pounce is the skill it keeps
// 2026-12-18 (TESTDEBT4): SKPREM1 (owner 12-14 15:32: premier skills) moved Pounce's premiere to Map 11, so the Map 9 huntsman hunts by Ambush 2 now (recorded in its creatorNote)
ok((byId['giant-cave-huntsman'].effects.pounce != null || (byId['giant-cave-huntsman'].effects.ambush && /SKPREM1, owner 12-14 15:32[^)]*\): Pounce premieres on Map 11: Ambush 2/.test(byId['giant-cave-huntsman'].creatorNote || ''))) && /BF6[^.]*took poison/.test(byId['giant-cave-huntsman'].creatorNote || ''), '3. the owner\'s scary spider keeps Pounce, or SKPREM1\'s Ambush 2 (BF6 took Poison)');
// 2026-11-16 (TESTFIX5): the owner's live edit of 11-05 (folded by CONTENT12, CONTENT11-2 a) set it to Tide + Poison 4
// 2026-11-18 (TESTFIX): the owner's next live edit (11-07, folded by FOLD5) took the Poison: Tide stays
ok(byId['moon-jelly'].effects.tide && (byId['moon-jelly'].effects.poison === 4 || redesigned('moon-jelly')), '3. Moon Jelly keeps Tide (+ Poison 4, the owner\'s 11-05 edit)');

// 4. every live card re-derived: inside the band, or a listed owner call
const SC = require(path.join(ROOT, 'tools', 'skill_costs.js')), T = SC.make(table);
const P = JSON.parse(read('docs/balance/halve-plan-2026-10-19.json')), ownerIds = new Set(P.rows.filter(r=> r.verdict === 'owner' || r.verdict === 'target').map(r=> r.id));
const bad = [];
// 2026-12-18 (TESTDEBT4): LISTFIX1 (owner 10-29 22:47: cards on no list are out of play) takes such cards out of the budget checks, as tests/budget2 applies it (lmp.isOutOfPlay)
const LMP = require(path.join(ROOT, 'tools', 'lib_map_pools.js')), LBR = require(path.join(ROOT, 'tools', 'lib_bramble.js')), inPlay = c=> !!LBR.CARD_DEFS_BASELINE[c.id] && !LMP.isOutOfPlay(LBR.G, LBR.CARD_DEFS_BASELINE[c.id]);
cards.filter(R.live).filter(inPlay).forEach(c=>{ const b = T.budget(c, {level: 1}); if(!(b.ok && !b.missing.length) && !ownerIds.has(c.id) && !(c.id === 'caldera-wyrm') && !OWNC.has(c.id) && !KO.isKnown(c.id) /* 2026-12-18 (TESTDEBT4): the owner-card list (owner 12-06 11:30: his cards may sit outside the band) and known-out-of-band (road lifts BALROAD16-4, held-under BUDGET11, the 11-22 list), as budget2 / bal12 read them */) bad.push(`${c.id} ${c.attack}/${c.health} x1 ${b.x1} N ${b.N}`); });
ok(!bad.length, '4. every live card fits the halved budget at Level 1, or is a listed owner call: ' + bad.slice(0, 6).join('; '));
const under = cards.filter(R.live).filter(inPlay).filter(c=>{ const b = T.budget(c, {level: 1}); return b.ok && b.x1 / b.N <= 0.6 && !ownerIds.has(c.id) && !OWNC.has(c.id) && !KO.isKnown(c.id) /* 2026-12-18 (TESTDEBT4): as check 4 above */ && !P.prop.some(r=> r.id === c.id) && P.rows.some(r=> r.id === c.id && r.verdict === 'band'); });
ok(!under.length, '4. the re-derived cards sit over 60% of N: ' + under.slice(0, 6).map(c=> c.id).join(', '));
ok(P.owner === 16 && P.skillsFillN.length === 2, `4. the plan lists 16 owner calls (17 before main's obtain maps moved the Cinder Gecko into the band), 2 of them skills that alone fill N (${P.owner}, ${P.skillsFillN})`);
// 2026-11-16 (TESTFIX5): the owner's hub skill costs (human pass I, 10-21) made it 2/2
ok((byId['cave-bat-swarm'].attack === 2 && byId['cave-bat-swarm'].health === 2) || require('./lib/redesign.js').shapedTo('cave-bat-swarm') /* 2026-12-04 (TESTFIX26): SHAPE1 2/2 -> 1/4, BUFF1 1/4 -> 2/7 (12-03) */, '4. the Cave Bat Swarm is 2/2 (owner 21:36 1/2, then human pass I)');
ok(byId.terraumbra.attack === 1 && byId.terraumbra.health === 1, '4. Terraumbra (an equipment Easter egg, measured with its grant) is 1/1');

// 5. the brambles halved when a fight is built; the stored numbers stay full-size
ok(/const BRAMBLE_SCALE = 0\.5;/.test(src) && /function brambleHp\(v\)/.test(src), '5. BRAMBLE_SCALE 0.5 and brambleHp');
const raids = JSON.parse(read('canonical/raids.json')), g = raids.find(r=> r.id === 'goliath') || raids[0];
ok(g.bossHpBonusMax === 55 && g.shield === 50 && g.parts.some(p=> p.fight && p.fight.castleHp === 940), '5. raids.json keeps the full-size numbers: 940 (MP1 #5 2026-11-23; RAIDBAL1 780, was 410, B12, BF6) / 55 / Shield 50'); // 2026-11-25 (TESTFIX11): MP1 #5 raised the Goliath brambles (RAIDBAL1-1 targets)
ok(/function raidDefScaled\(def\)[\s\S]{0,600}shield: sh\(/.test(src), '5. raidDefScaled halves the raid bramble\'s Shield too (MX, merged in BF5)');
ok((src.match(/RaidM\.raidShield\(raidDefScaled\(def\), st, (partId|ps\.id)\)/g) || []).length === 3, '5. every raid Shield the game builds or shows goes through raidDefScaled');

// 6. the owner's later live edits folded; the SQL prepared, not applied
const F = JSON.parse(read('docs/balance/server-overrides/fold-plan-2026-10-21.json'));
ok(F.rows.length === 13, `6. the fold plan holds the owner's 13 card edits (${F.rows.length})`);
const OE = JSON.parse(read('docs/balance/owner-edits-bf5-2026-10-21.json'));
// 2026-11-16 (TESTFIX5): all 13 were changed again later (human pass I, BF7, BAL2, BUDGET2, the owner's live edits folded by CONTENT12): a row matches the card or the card's note records the later change after the BF5 fold
const laterEdit = c=> { const n = c.creatorNote || '', i = n.indexOf("2026-10-21 (BF5): the owner's live edit of"); return i >= 0 && /->|was \d+\/\d+|folded in/.test(n.slice(i + 40)); };
ok(OE.rows.length === 13 && OE.rows.every(r=> byId[r.id] && ((byId[r.id].attack === r.now.stats[0] && byId[r.id].health === r.now.stats[1]) || laterEdit(byId[r.id]))), '6. the owner-edit evaluation matches the cards, or a later dated note records the change: ' + OE.rows.filter(r=> byId[r.id] && !(byId[r.id].attack === r.now.stats[0] && byId[r.id].health === r.now.stats[1]) && !laterEdit(byId[r.id])).map(r=> r.id).join(', '));
ok(F.rows.every(r=> /2026-10-21 \(BF5\): the owner's live edit of/.test(byId[r.id].creatorNote || '')), '6. each folded card notes the owner\'s edit');
// 2026-11-02 (QA1): the SQL was applied 10-21 (B13) and moved to supabase/migrations/; read it from there (proposed/ if it is ever back)
const sql = fs.existsSync(path.join(ROOT, 'supabase/proposed/20261021_clear_folded_overrides_2.sql')) ? read('supabase/proposed/20261021_clear_folded_overrides_2.sql') : read('supabase/migrations/20261021_clear_folded_overrides_2.sql');
ok(/card_overrides_backup_20261021/.test(sql) && /__cfg:raid:goliath/.test(sql) && /__cfg:tutorial/.test(sql), '6. the proposed SQL backs up and clears the folded rows (cards, nodes, tutorial, raid)');

// 7. docs
const md = read('docs/balance/halve-2026-10-19.md');
ok(/## The 10-21 rulings/.test(md) && /## The owner's 13 live edits/.test(md) && /## Two skills at most/.test(md) && /## The raid, re-measured/.test(md), '7. the halve doc has the 10-21 rulings, the owner\'s edits, the two-skill list and the raid');
ok(/Limit break balances a card to the next series/.test(md) && /Map × 0\.2 term stays/.test(md), '7. the doc keeps the Map x 0.2 term and notes the limit break');
console.log(`bf5-2026-10-21: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
