#!/usr/bin/env node
// 2026-10-30 (package TUT2). Owner decisions 10-30 10:34: SKL0-1 "yes definitely" (every T-1 / T-2 card fights at Level 0), "T-1/T-2 won't have
// swarm or flying. Same for all the Map 0 to T1-T2 base cards. All start at lvl 0 and have no skills till lvl 1. Map 0 slowly introduces them at
// lvl 1."; ENG13-3 "just use logic and reduce it, no need to remeasure." (Canopy Cover); ENG13-2 "maybe just sloth titan, old-growth tortoise and
// garden snail (if garden snail is T1-T2 card, then it only gets it at lvl 1). The price should be *0.85 instead. So it has more budget!".
// Covers: the mtut12 cards have no skill at Level 0 and theirs at Level 1 (levelSkills), within budget at both; every T-1 / T-2 copy is Level 0
// on both sides (tutorialLevel0Def / tutorialPlainDeck on the real arena_app.js code), no Flying exception in the mask; the built-in rival
// decks and the proposed SQL; Canopy Cover's price and note; Slow on the three cards and its x0.85 in the budget.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
function fnSrc(name){ const a = app.indexOf('\nfunction ' + name + '('); if(a < 0) return ''; let i = app.indexOf('{', a), d = 0; for(; i < app.length; i++){ const ch = app[i]; if(ch === '{') d++; else if(ch === '}'){ d--; if(!d) break; } } return app.slice(a + 1, i + 1); }
const cards = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/cards.json'), 'utf8')), byId = Object.fromEntries(cards.map(c=> [c.id, c]));
const pools = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/map-pools.json'), 'utf8')).maps;
const table = JSON.parse(fs.readFileSync(path.join(ROOT, 'canonical/skill-costs.json'), 'utf8'));
const SC = require(path.join(ROOT, 'tools', 'skill_costs.js')), T = SC.make(table), BB = require(path.join(ROOT, 'bramblewood-budget.js'));
const L = require(path.join(ROOT, 'tools', 'lib_bramble.js')), G = L.G;
const skillsAt = (c, lv)=>{ const fx = Object.assign({}, c.effects || {}); const ls = c.levelSkills || {};
  if(lv === 0) Object.keys(ls).filter(k=> +k > 0).forEach(k=> Object.keys(ls[k]).forEach(x=> delete fx[x]));
  else Object.keys(ls).filter(k=> +k <= lv).forEach(k=> Object.assign(fx, ls[k])); return fx; };

// ---- 1. the mtut12 cards: no skill at Level 0, theirs at Level 1, within budget at both
const T12 = pools.m1.submaps.mtut12;
ok(JSON.stringify(T12) === JSON.stringify(['bee-knight', 'earthworm', 'pond-trout', 'silver-minnow', 'duckling', 'cottontail', 'crossed-eyes']), '1. mtut12 is the seven T-1 / T-2 cards');
T12.forEach(id=>{ const c = byId[id]; ok(!!c, '1. ' + id + ' exists'); if(!c) return;
  const e = Object.keys(c.effects || {}), ls1 = Object.keys((c.levelSkills || {})[1] || {});
  ok(e.every(k=> ls1.includes(k)), `1. ${id}: every skill arrives at Level 1 (effects ${e.join(',') || '-'}; levelSkills 1 ${ls1.join(',') || '-'})`);
  ok(Object.keys(skillsAt(c, 0)).length === 0, `1. ${id}: no skill at Level 0`);
  ok(e.every(k=> k in skillsAt(c, 1)), `1. ${id}: its skills at Level 1`);
  [0, 1].forEach(lv=>{ const st = G.statsAtLevel(c, lv), b = T.budget(Object.assign({}, c, {attack: st.attack, health: st.health, effects: skillsAt(c, lv)}), {level: lv});
    ok(b.ok, `1. ${id} Level ${lv} ${st.attack}/${st.health} within budget (2A+H+S ${b.x1} <= N ${b.N}; cap 2 ${b.x2} <= ${b.N2})`); }); });
// 2026-11-06 TESTFIX2: CONTENT12 folded the owner's live Bee Knight: Swarm {Bee} + Flying sit in levelSkills 1 only (effects {})
{ const bee = byId['bee-knight']; ok((L=>L && JSON.stringify(L.swarm)==='["Bee"]' && L.flying===true)((bee.levelSkills||{})['1']) /* 2026-11-18 (REFIT4 merge): FOLD6 added Diurnal at Level 1 beside the owner's Swarm (Bee) and Flying */ && JSON.stringify(bee.effects) === '{}', '1. Bee Knight: Flying and Swarm both at Level 1; its printed Level 1 card keeps both'); }

// ---- 2. every T-1 / T-2 copy is Level 0, both sides (the real tutorialLevel0Def / tutorialPlainDeck)
{ const overlay = {}, base = Object.assign({}, L.CARD_DEFS_BASELINE);
  // a first T-1: no copies yet, so every card is at its own level (Base cards Level 1); the defs as getCardDefs gives them
  const defs = Object.fromEntries(Object.entries(base).map(([id, d])=> [id, Object.assign({}, d, {level: G.cardBaseLevel(d)})]));
  const c = {getCardDefs: ()=> defs, copyBaseDef: id=> L.CARD_DEFS_BASELINE[id] || null, cardBaseLevel: G.cardBaseLevel, statsAtLevel: G.statsAtLevel, matchDefsOverlay: overlay, Number, Object};
  vm.createContext(c); vm.runInContext(fnSrc('tutorialLevel0Def') + '\n' + fnSrc('tutorialPlainDeck') + '\n;this.R = {tutorialLevel0Def, tutorialPlainDeck};', c);
  const R = c.R;
  T12.forEach(id=>{ const z = R.tutorialLevel0Def(id), d = defs[id], fx = z ? z.effects : d.effects;
    const lv = z ? z.level : d.level; ok(lv === 0 && Object.keys(fx || {}).length === 0, `2. ${id}: dealt at Level 0 with no skill (${z ? z.id : 'as is'}, L${lv}, ${JSON.stringify(fx)})`); });
  const pt = R.tutorialLevel0Def('pond-trout'), s0 = G.statsAtLevel(byId['pond-trout'], 0);
  // 2026-11-25 (TESTFIX11): CARDS1 (owner 11-23 #6) made the starters Level 0 cards (baseLevel 0), so the Pond Trout plays as itself
  ok(pt === null && byId['pond-trout'].baseLevel === 0 && s0.attack === byId['pond-trout'].attack, `2. a Base card is Level 0 itself since CARDS1: no Level 0 copy for the Pond Trout (${pt && pt.id})`);
  ok(R.tutorialLevel0Def('earthworm') === null && R.tutorialLevel0Def('crossed-eyes') === null, '2. a card already at Level 0 with no later skill is dealt as it is');
  // the decks the tutorial deals, both sides (TUTORIAL_CFG_DEFAULT's own)
  const m = /const TUTORIAL_CFG_DEFAULT = \{[^\n]*?myDeck:(\{[^}]*\})[^\n]*?rivalDeck:(\{[^}]*\})[^\n]*?myDeck2:(\{[^}]*\})[^\n]*?rivalDeck2:(\{[^}]*\})/.exec(app);
  ok(!!m, '2. TUTORIAL_CFG_DEFAULT has its four decks');
  if(m){ const [my1, rv1, my2, rv2] = m.slice(1).map(x=> JSON.parse(x));
    [[my1, 'your T-1'], [rv1, 'rival T-1'], [my2, 'your T-2'], [rv2, 'rival T-2']].forEach(([dk, nm])=>{ const out = R.tutorialPlainDeck(dk, 1);
      const bad = Object.keys(out).filter(id=>{ const d = overlay[id] || defs[id]; return !d || d.level !== 0; });
      ok(!bad.length, `2. ${nm}: every copy Level 0 (${bad.join(', ') || 'all'})`); });
    // 3. the built-in rival decks follow TUT2's measure (200 seeds, all Level 0: T-1 93% / 100%, T-2 76% / 95%)
    ok(JSON.stringify(rv1) === '{"duckling":3,"earthworm":3,"harvest-mouse":3,"silver-minnow":3}', '3. built-in T-1 rival deck = the live row\'s T-1 deck');
    ok(JSON.stringify(rv2) === '{"duckling":3,"earthworm":3,"otter-kit":1,"pond-duck":1,"meadow-rabbit":1,"silver-minnow":2}', '3. built-in T-2 rival deck (no Flying Honey Bees)');
    ok(Object.keys(rv1).concat(Object.keys(rv2)).every(id=> !Object.keys((byId[id] || {}).effects || {}).length), '3. the rival decks hold no card with a skill');
    // 2026-10-30 TUT3: the SQL now also updates cfg.myDeck2, and its rollback block is laid out as "Before, for rollback" with both decks
    const sql = fs.readFileSync(path.join(ROOT, 'supabase/migrations/20261030_tutorial_t1t2_decks.sql' /* 2026-11-02: applied (TUT2-1), moved from supabase/proposed */), 'utf8');
    ok(sql.includes(JSON.stringify(rv2)) && /"apply it"/.test(sql) && /cfg\.rivalDeck2 \{"duckling":3[^\n]*\n--   cfg\.myDeck2/.test(sql) && /where id = '__cfg:tutorial'/.test(sql), '3. the proposed SQL sets the same T-2 deck on __cfg:tutorial, with the before value for rollback'); } }
ok(/rivalCounts = tutorialPlainDeck\(tutDecks\.rival, st\)/.test(app) && /deckCounts = tutorialPlainDeck\(tutDecks\.mine, st\)/.test(app), '2. both T-1 / T-2 decks go through tutorialPlainDeck');
ok(/const TUT12_SHOWN = new Set\(\[\]\);/.test(app), '2. the T-1 / T-2 mask has no Flying exception (TUT12_SHOWN empty)');

// ---- 4. Canopy Cover
{ const row = table.skills.find(r=> r.id === 'canopyCover'), S = require(path.join(ROOT, 'tools', 'tut2_canopy_share_2026_10_30.js')).share();
  // 2026-12-01 (MAPORDER1-E): the share re-derived on the CARDMAP1 lists and SKILLVAR1 lines (tools/tut2_canopy_share_2026_10_30.js: 171 of 820 = 0.209), was 0.22 (162 of 739)
  // 2026-12-10 (RDTEST): re-derived on the redesign-1210 cards and lists (176 of 888 = 0.198), was 0.21
  // 2026-12-18 (TESTFIX1218C): re-derived on the MAPS4060-DATA1 lists (Maps 41-49; 231 of 1227 = 0.188), was 0.20
  ok(BB.CANOPY_SHARE === 0.19 && row && row.attackShare === BB.CANOPY_SHARE, `4. Canopy Cover's attack share 0.19 in the budget and the table (${BB.CANOPY_SHARE}, ${row && row.attackShare})`);
  ok(Math.abs(S.share - BB.CANOPY_SHARE) < 0.01, `4. the share still matches the map lists (${S.covered} / ${S.attacks} = ${S.share})`);
  // 2026-11-02 (QA1): Evasive's own multiplier is read, not 1.37: the SPEED1 pipeline (2026-10-31, owner SKILL2-2) measured it at x1.16
  ok(Math.abs(BB.canopyMultOf({canopyCover: true}) - (1 + (BB.missMultFor('evasive') - 1) * 0.4 * 0.19 /* 2026-12-18 (TESTFIX1218C): the re-derived share */)) < 1e-9 && BB.canopyMultOf({canopyCover: true}) < 1.148, `4. multiplier x${BB.canopyMultOf({canopyCover: true})} (was x1.148)`);
  ok(row && /2026-10-30/.test(row.note) && row.note.includes('just use logic and reduce it, no need to remeasure.') && /162 of 739/.test(row.note) && /171 of 820/.test(row.note) && /176 of 888/.test(row.note) /* 2026-12-10 (RDTEST) */, '4. the entry\'s note: date, owner quote, the counts'); }

// ---- 5. Slow
{ const row = table.skills.find(r=> r.id === 'slow');
  ok(row && row.scale === 'mult' && row.value === 0.85 && row.note.includes('The price should be *0.85 instead'), '5. Slow is a x0.85 multiplier in canonical/skill-costs.json (was fixed -0.8)');
  ok(BB.SLOW_S_MULT === 0.85 && BB.slowSMultOf({slow: true}, row) === 0.85 && BB.slowSMultOf({}, row) === 1, '5. bramblewood-budget.js slowSMultOf');
  ok(T.cardS({slow: true}).S === 0 && Math.abs(T.cardS({armor: 1, slow: true}).S - T.cardS({armor: 1}).S * 0.85) < 0.011, `5. Slow alone costs 0; with Armor 1 the S is x0.85 (${T.cardS({armor: 1}).S} -> ${T.cardS({armor: 1, slow: true}).S})`);
  // 2026-12-18 (TUT2-SLOTH, coordinator): a card lifted over N on purpose and recorded (tests/lib/known-out-of-band.js: refit.roadLifts, the TESTFIX9
  // list) is excused from the budget part here as in budget2 / card-pass; the x0.85 is still checked. An unrecorded card over N still fails (the probe).
  const KO = require('./lib/known-out-of-band.js'), slowBudgetOk = (id, b)=> b.ok || KO.isKnown(id);
  { const s = byId['ancient-sloth-titan'], over = Object.assign({}, s, {attack: s.attack + 2, obtainMap: 40}), bk = T.budget(over), bu = T.budget(Object.assign({}, over, {id: 'tut2-unrecorded-probe'}));
    ok(!bk.ok && !bu.ok && slowBudgetOk(s.id, bk) && !slowBudgetOk('tut2-unrecorded-probe', bu), `5. a recorded road lift is excused, an unrecorded card over N is not (${bu.x1} > N ${bu.N})`); }
  ['ancient-sloth-titan', 'old-growth-tortoise', 'garden-snail'].forEach(id=>{ const c = byId[id]; ok(c && c.effects.slow === true, `5. ${id} has Slow`);
    // 2026-11-25 (TESTFIX11): CARDS1 (owner 11-23 #6) made the Garden Snail a Level 0 starter budgeted at Level 1, where its Armor 1 (levelSkills "1") has arrived
    const fx1 = Object.assign({}, c.effects, ...Object.keys(c.levelSkills || {}).filter(k=> +k <= 1).map(k=> c.levelSkills[k]));
    const lv = SC.levelOf(c), b = T.budget(c), raw = T.cardS(Object.fromEntries(Object.entries(fx1).filter(([k])=> k !== 'slow')), c).S;
    ok(slowBudgetOk(id, b) && Math.abs(b.S - raw * 0.85) < 0.011, `5. ${id} (Level ${lv}): S ${raw} -> ${b.S}, 2A+H+S ${b.x1} <= N ${b.N}; cap 2 ${b.x2} <= ${b.N2}${b.ok ? '' : ' (over N: a recorded road lift)'}`); });
  // 2026-11-03 (package ENG22, owner DESIGN1-2): its Armor 1 now arrives at Level 1 (levelSkills "1"); Slow (a drawback) still from Level 0
  ok(!T12.includes('garden-snail') && !(byId['garden-snail'].levelSkills && byId['garden-snail'].levelSkills['1'] && byId['garden-snail'].levelSkills['1'].slow != null), '5. the Garden Snail is not on mtut12: Slow from Level 0'); }

console.log(`tut2-2026-10-30: ${n - fail}/${n} passed, ${fail} failure(s)`);
process.exit(fail ? 1 : 0);
