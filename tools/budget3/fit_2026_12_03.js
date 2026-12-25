#!/usr/bin/env node
// 2026-12-03 (package BUDGET3, owner 12-03 00:56 "Budget pass now (Recommended)": over- and under-budget cards back into band, each card's
// skills and flavour kept): the smallest stat fit for every Maps 0-50 creature in play that is out of its band at Level 1, 3 or 10 (or at
// Level 0 for a base-0 card), written as the `cards` list of the BUDGET3 fix list (tools/budget3/apply_2026_12_03.js applies it).
//   node tools/budget3/fit_2026_12_03.js [--dry] [--card <id>]
// The band: tools/budget3/lib_2026_12_03.js (both caps, cap 1 above 60% of N: the tests' and refit tools' floor).
// A fit moves only Attack, Health and the levelBonus stat steps; skills, their levels of learning, rarity, cost and Wait stay.
//   Candidates: a printed-stat change (dA -2..2, dH -6..6), a level-table change (one or two steps' Attack or Health at Levels 2-10 +-, or
//   one step moved to another level, the Level 10 form unchanged), and the two together when neither alone fits.
//   Every level from the card's base level to 10 inside both caps; Levels 1, 3 and 10 (and Level 0 for base-0 cards) inside the band.
//   BUDGET2's theme rules (tools/budget2_refit_2026_10_31.js): an over card only loses, an under card only gains; a card with Attack keeps
//   at least 1, a 0-Attack wall stays at 0, Health at least 1; an Archer's or Hibernate unit's Attack is not moved; the body shape class
//   (tools/pipeline/config.json refit.themeShapes: Attack / Health 0.4+, 0.2-0.4, below 0.2) kept at Level 1; Level 10 keeps its own or takes Level 1's.
//   Order: BUDGET2's smallest relative change of the printed card (|dA| / A + |dH| / H), a level-table change counted at half that rate on
//   the Level 10 form plus a tenth for points moved between levels; then the fewest stat points; then (over) the use nearest N, (under) the
//   smallest lift.
// Not moved, flagged with why the budget misses them: the owner's cards (config refit.ownerCards) and cards whose owner live edit set the
// stats they hold (a folded "owner's live edit ... (health N)" still current); a card no stat line fits (its skills alone break a cap).
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path'), L = require('./lib_2026_12_03.js');
const args = process.argv.slice(2), DRY = args.includes('--dry'), ONLY = args.includes('--card') ? args[args.indexOf('--card') + 1] : null;
const FIX = path.join(L.ROOT, 'docs', 'balance', 'budget3', 'fixes-2026-12-03.json');
// 2026-12-04 (PRICE2): --costs <file> reads a whole skill-costs table in place of canonical/skill-costs.json (proposed prices, its budget
// section's terms and missMultBy), for a --dry what-if; nothing else changes
const ctx = L.load(args.includes('--costs') ? JSON.parse(fs.readFileSync(args[args.indexOf('--costs') + 1], 'utf8')) : undefined), cards = L.J('canonical/cards.json'), by = Object.fromEntries(cards.map(c=> [c.id, c]));
const SHAPES = L.J('tools/pipeline/config.json').refit.themeShapes, clone = o=> JSON.parse(JSON.stringify(o)), r3 = v=> Math.round(v * 1000) / 1000;
const shapeOf = (a, h)=> SHAPES.findIndex(([lo, hi])=> { const q = h > 0 ? a / h : 99; return q >= lo && q < hi; });

// a card whose owner live edit set its current Attack / Health (FOLD5 / FOLD8 style notes): "owner's live edit of <date> folded in (attack A, health H ...)"
function ownerStatEdit(c){ const n = c.creatorNote || '', re = /owner'?s? live edit[^()]*\(([^)]*)\)/gi; let m, a = null, h = null;
  while((m = re.exec(n))){ const s = m[1], ma = /attack (\d+)/.exec(s), mh = /health (\d+)/.exec(s); if(ma) a = +ma[1]; if(mh) h = +mh[1]; }
  return (a != null && a === c.attack) || (h != null && h === c.health) ? {attack: a, health: h} : null; }

function statsAt(c, Lv, from){ if(Lv <= from) return {a: c.attack, h: c.health}; const b = ctx.BB.levelBonusAt(c, Lv, from) || {attack: 0, health: 0}; return {a: c.attack + b.attack, h: c.health + b.health}; }
// every check of a candidate: {ok, band, rows}; ok = all levels inside both caps and Levels 1 / 3 / 10 (+ start) in band
function check(c, from){ const rows = []; let ok = true;
  if(from === 0){ const r = L.at(ctx, c, 'start', from); rows.push(r); if(!r.band) ok = false; }
  for(let Lv = Math.max(1, from); Lv <= 10; Lv++){ const r = L.at(ctx, c, Lv, from); if(L.LEVELS.includes(Lv)) rows.push(r); if(!r.ok || (L.LEVELS.includes(Lv) && !r.band)) ok = false; }
  return {ok, rows}; }
const pts = (a, h)=> 3 * Math.abs(a) + Math.abs(h);

function candidates(c, dir, lockA){
  const out = [], A = c.attack, H = c.health, lb = c.levelBonus && typeof c.levelBonus === 'object' ? c.levelBonus : null;
  const das = lockA ? [0] : [-2, -1, 0, 1, 2].filter(d=> dir === 'over' ? d <= 0 : d >= 0), dhs = [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6].filter(d=> dir === 'over' ? d <= 0 : d >= 0);
  if(KEEP_PRINTED){ das.length = 0; das.push(0); dhs.length = 0; dhs.push(0); } // 2026-12-19 (LVLCAP1): --keep-printed fits the level table only, Level 1 stats stay
  const base = []; das.forEach(da=> dhs.forEach(dh=>{ const a = A + da, h = H + dh; if(h < 1 || (A >= 1 && a < 1) || (A === 0 && a !== 0)) return; base.push({da, dh}); }));
  const tables = [{edits: [], lb}];
  if(lb){ const lv = [2, 3, 4, 5, 6, 7, 8, 9, 10], step = (t, k, f, d)=>{ const o = clone(t || {}), e = o[k] = Object.assign({}, o[k] || {}); e[f] = (+e[f] || 0) + d; if(!e[f]) delete e[f]; if(!Object.keys(e).length) delete o[k]; return o; };
    lv.forEach(k=>{ // one step up or down
      [-3, -2, -1, 1, 2, 3].filter(d=> dir === 'over' ? d < 0 : d > 0).forEach(d=>{ const cur = +((lb[k] || {}).health) || 0; if(cur + d < 0) return; tables.push({edits: [{k, health: d}], lb: step(lb, String(k), 'health', d)}); });
      if(!lockA && A >= 1){ const d = dir === 'over' ? -1 : 1, cur = +((lb[k] || {}).attack) || 0; if(cur + d >= 0) tables.push({edits: [{k, attack: d}], lb: step(lb, String(k), 'attack', d)}); } });
    const singles = tables.slice(1), two = []; // two single steps at different levels (a skill that grows at Level 7 can need the Level 4 and 7 steps both)
    singles.forEach((x, i)=> singles.slice(i + 1).forEach(y=>{ const ex = x.edits[0], ey = y.edits[0]; if(ex.k === ey.k) return;
      let o = x.lb; ['attack', 'health'].forEach(f=>{ if(ey[f]) o = step(o, String(ey.k), f, ey[f]); }); two.push({edits: [ex, ey], lb: o}); }));
    tables.push(...two);
    lv.forEach(j=> lv.forEach(k=>{ if(j === k) return; // move a step from level j to level k (the Level 10 form unchanged)
      [1, 2, 3].forEach(d=>{ if((+((lb[j] || {}).health) || 0) < d) return; tables.push({edits: [{k: j, health: -d}, {k, health: d}], move: d, lb: step(step(lb, String(j), 'health', -d), String(k), 'health', d)}); });
      if(!lockA && (+((lb[j] || {}).attack) || 0) >= 1) tables.push({edits: [{k: j, attack: -1}, {k, attack: 1}], move: 3, lb: step(step(lb, String(j), 'attack', -1), String(k), 'attack', 1)}); })); }
  return {base, tables};
}
function fit(c, dir){
  const from = ctx.G.cardBaseLevel(ctx.LB.CARD_DEFS_BASELINE[c.id] || c), e = ctx.BB.XP ? ctx.BB.XP(c.effects || {}) || {} : c.effects || {};
  const lockA = !!(e.archer || e.hibernate), A = c.attack, H = c.health;
  const s10 = statsAt(c, 10, from), shape1 = shapeOf(A, H), shape10 = shapeOf(s10.a, s10.h), u0 = L.reading(ctx, c);
  const minU = rs=> Math.min(...rs.filter(r=> r.L !== 'start').map(r=> r.u1)), maxU = rs=> Math.max(...rs.map(r=> r.u1));
  const {base, tables} = candidates(c, dir, lockA), found = [];
  const tryOne = (b, t)=>{ if(!b.da && !b.dh && !t.edits.length) return;
    const d = Object.assign({}, c, {attack: A + b.da, health: H + b.dh}); if(t.lb) d.levelBonus = t.lb;
    const n10 = statsAt(d, 10, from); if(n10.h < 1 || (s10.a >= 1 && n10.a < 1)) return;
    if(RATIO && (lrat(d.attack, d.health, A, H) > RATIO_TOL || lrat(n10.a, n10.h, s10.a, s10.h) > RATIO_TOL)) return;
    if(!RATIO && (shapeOf(d.attack, d.health) !== shape1 || ![shape10, shape1].includes(shapeOf(n10.a, n10.h)))) return; // Level 10: its old shape or its Level 1 one
    for(let Lv = from + 1; Lv <= 10; Lv++){ const s = statsAt(d, Lv, from); if(s.h < 1) return; }
    const ck = check(d, from); if(!ck.ok) return;
    const t10a = n10.a - s10.a - b.da, t10h = n10.h - s10.h - b.dh; // the level table's net change to the Level 10 form
    const cost = Math.abs(b.da) / Math.max(1, A) + Math.abs(b.dh) / Math.max(1, H) + 0.5 * (Math.abs(t10a) / Math.max(1, s10.a) + Math.abs(t10h) / Math.max(1, s10.h)) + 0.1 * (t.move || 0) / Math.max(1, 3 * s10.a + s10.h);
    found.push({b, t, d, ck, cost: r3(cost), points: pts(b.da, b.dh) + pts(t10a, t10h) + (t.move || 0), use: dir === 'over' ? -maxU(ck.rows) : minU(ck.rows) - minU(u0.rows)}); };
  tables.forEach(t=> tryOne({da: 0, dh: 0}, t)); base.forEach(b=> tryOne(b, tables[0]));
  if(!found.length) base.forEach(b=> tables.slice(1).forEach(t=> tryOne(b, t)));
  if(!found.length) return null;
  found.sort((x, y)=> x.cost - y.cost || x.points - y.points || x.use - y.use);
  return Object.assign(found[0], {from});
}
const fmtRows = rs=> rs.map(r=> (r.L === 'start' ? 'L0' : 'L' + r.L) + ' ' + Math.round(r.u1 * 100) + '%' + (r.ok ? '' : '!')).join(' ');
const lbStr = lb=> lb ? Object.keys(lb).sort((a, b)=> a - b).map(k=> k + ':' + (lb[k].attack || 0) + '/' + (lb[k].health || 0)).join(' ') : '-';
function why(c, r){ // the skill parts that weigh most at the level where it misses
  const at = r.rows.find(x=> !x.ok || !x.band) || r.rows[0], Lv = at.L === 'start' ? 0 : at.L, f = Lv === 0 ? c : ctx.T.formAt(c, Lv, r.from);
  const s = ctx.T.cardS(f.effects, f), top = s.parts.filter(p=> p[2]).sort((x, y)=> Math.abs(y[2]) - Math.abs(x[2])).slice(0, 3).map(p=> p[1] + ' ' + p[2]);
  return `L${Lv} ${Math.round(at.u1 * 100)}% of N ${at.N} (cap 2 ${Math.round(at.u2 * 100)}%), S ${s.S}: ${top.join(', ') || 'no skill'}`; }

// 2026-12-03 (BUDGET3b, owner 07:41 on BUDGET3-1: "Decision for 11 cards: a."): --owner-ok id,id fits those owner cards too (smallest stat change, skills
// kept), and a named card in band at Levels 1 / 3 / 10 but over a cap at another level (Forager Ant at Level 7) is fitted as over
// --ratio (BUDGET3b, ATKHP1 in docs/project-state.md: existing cards keep their current shape): the shape is the card's own Attack : Health ratio, not
// its class: Levels 1 and 10 stay within a factor of 1.5 of their old ratio (a 2/5 is not made 2/2 or 1/5; 1/3 is 0.33 against 0.4); then the same order
const KEEP_PRINTED = args.includes('--keep-printed'), RATIO = args.includes('--ratio'), RATIO_TOL = Math.log(1.5) + 1e-9;
const lrat = (a, h, a0, h0)=> a0 > 0 && h0 > 0 && a > 0 && h > 0 ? Math.abs(Math.log((a / h) / (a0 / h0))) : 0;
const OWNER_OK = new Set(args.includes('--owner-ok') ? args[args.indexOf('--owner-ok') + 1].split(',') : []);
const BUFF = args.includes('--buff'), FILL = args.includes('--fill'); // BUFF1 / LVLFILL1 (2026-12-03): the modes at the end of this file, on SHAPE1's helpers
const SHAPE = args.includes('--shape') || BUFF || FILL; // SHAPE1 (2026-12-03): the reshape pass at the end of this file; the BUDGET3 fit below runs without it
if(!SHAPE){
const midOver = r=>{ const c = by[r.id]; for(let Lv = Math.max(1, r.from); Lv <= 10; Lv++) if(!ctx.T.budgetAt(c, Lv, r.from).ok) return true; return false; };
// 2026-12-03 (PACKS3d): --ids a,b --tag T fits only those cards, in or out of Maps 0-50 (budget2 still checks an out-of-play re-fit card's band), into fixes-T-2026-12-03.json
const IDS0 = args.includes('--ids') ? new Set(args[args.indexOf('--ids') + 1].split(',')) : null;
const rows = L.measure(ctx, cards).filter(r=> (IDS0 ? IDS0.has(r.id) : r.scope === 'm0-50') && (!ONLY || r.id === ONLY)).filter(r=> r.status !== 'band' || (OWNER_OK.has(r.id) && midOver(r) && (r.status = 'over')));
const fixes = [], flags = [];
rows.forEach(r=>{ const c = by[r.id], ose = ownerStatEdit(c);
  if(ctx.OWNER.has(c.id) && !OWNER_OK.has(c.id)){ flags.push({id: c.id, status: r.status, kind: 'owner', why: 'owner card (config refit.ownerCards): ' + why(c, r)}); return; }
  if(L.roadLift(ctx, c)){ flags.push({id: c.id, status: r.status, kind: 'road lift', why: 'road lift (config refit.roadLifts, BALROAD16-4): ' + why(c, r)}); return; } // 2026-12-18: held, not an owner card
  if(ose && !OWNER_OK.has(c.id)){ flags.push({id: c.id, status: r.status, kind: 'owner', why: 'owner live edit holds its stats (' + JSON.stringify(ose) + '): ' + why(c, r)}); return; }
  const f = fit(c, r.status); if(!f){ flags.push({id: c.id, status: r.status, kind: 'nofit', why: 'no stat line fits: ' + why(c, r)}); return; }
  const from = {attack: c.attack, health: c.health}, to = {attack: f.d.attack, health: f.d.health};
  if(f.t.edits.length){ from.levelBonus = c.levelBonus; to.levelBonus = f.d.levelBonus; }
  const u0 = fmtRows(r.rows), u1 = fmtRows(f.ck.rows);
  const note = `${r.status} ${u0} -> ${u1}; ${c.attack}/${c.health} -> ${f.d.attack}/${f.d.health}` + (f.t.edits.length ? `; levelBonus ${lbStr(c.levelBonus)} -> ${lbStr(f.d.levelBonus)}` : '') + ' (skills and their levels kept).';
  fixes.push({id: c.id, status: r.status, map: r.map, from, to, before: u0, after: u1, note, why: why(c, r)}); });
console.log(`BUDGET3 fit: ${rows.length} Maps 0-50 creatures out of band; ${fixes.length} fitted, ${flags.length} flagged (${flags.filter(f=> f.kind === 'owner').length} owner, ${flags.filter(f=> f.kind === 'nofit').length} no fit)`);
fixes.forEach(f=> console.log(`  ${f.id}: ${f.note}`)); flags.forEach(f=> console.log(`  FLAG ${f.id} (${f.status}): ${f.why}`));
// a re-run keeps the fits already on the list (applied cards read in band now) and adds or replaces the new ones
// --tag T (BUDGET3b): the fits carry pkg T and its flags go to flagsBy[T], so the first pass's flags stay on record
const TAG = args.includes('--tag') ? args[args.indexOf('--tag') + 1] : null; if(TAG) fixes.forEach(f=>{ f.pkg = TAG; });
if(!DRY && !ONLY && IDS0){ const out = path.join(L.ROOT, 'docs', 'balance', 'budget3', 'fixes-' + (TAG || 'ids') + '-2026-12-03.json'); fs.writeFileSync(out, JSON.stringify({_about: 'tools/budget3/fit_2026_12_03.js' + process.argv.slice(2).map(a=> ' ' + a).join('') + '; apply with tools/budget3/apply_2026_12_03.js', prices: [], cards: fixes, flags}, null, 1) + '\n'); console.log('-> ' + path.relative(L.ROOT, out)); }
else if(!DRY && !ONLY){ const fx = L.J('docs/balance/budget3/fixes-2026-12-03.json'), mine = new Set(fixes.map(f=> f.id)); fx.cards = (fx.cards || []).filter(f=> !mine.has(f.id)).concat(fixes); if(TAG) (fx.flagsBy = fx.flagsBy || {})[TAG] = flags; else fx.flags = flags; fs.writeFileSync(FIX, JSON.stringify(fx, null, 1) + '\n'); console.log('-> docs/balance/budget3/fixes-2026-12-03.json'); }
}

// ===== SHAPE1 =====
// 2026-12-03 (package SHAPE1, owner 12-03 08:25: "Make sure skills are not always just left at 1, try to increase dependence of skills ...
// Increase our attack-health ratio for all current cards and rebalance again"; ATKHP1 and "Skill philosophy (SHAPE1)" in docs/project-state.md
// section 7): --shape reshapes every creature, the owner's cards and the starters included (the owner's words: "all current cards").
//   node tools/budget3/fit_2026_12_03.js --shape [--rest] [--dry] [--card <id>]   fix list docs/balance/shape1/fixes[-rest]-2026-12-03.json
//   node tools/budget3/fit_2026_12_03.js --shape --stats [--rest]                 the counts of canonical/cards.json as it is
//   node tools/budget3/fit_2026_12_03.js --shape --ids a,b --tag T                 only those cards (any scope), into fixes-T-2026-12-03.json
// Scope: the Maps 0-50 creatures in play (tools/budget3/lib_2026_12_03.js scope m0-50); --rest the other measured creatures (Maps 51+, out of play).
// Per card, in this order:
//  1. TRIMS (SKCAP2-1 a: 3 skills allowed): a card over 3 at its Level 10 form (bramblewood-budget.js skillCountOf) loses the skills named
//     below, chosen by hand by its name, art and flavour (the most thematic stay), from its effects, levelSkills and levelBonus.
//  2. Skill lines: a numeric skill sitting at 1 rises to the ladder's start for the card's map, and its line reaches the ladder's end by Level
//     10 (Maps 0-10: 1 -> 2; 11-30: 2 -> 3; 31-50: 2 -> 3, Rare and up 2 -> 4); a line already above stays; new steps at Levels 4 / 7 / 10 after
//     the level it is learnt. Only skills whose price grows with the number by their own method (canonical/skill-costs.json scale 'n', perN,
//     plus, logic, a shorthand); 'half' (the old default rule) and 'fixed' rows are listed as lacking a price for higher numbers; drawbacks,
//     thresholds, Offspring and Shield are not sizes. The core skill (dearest) first: a raise that would put skills over SHARE_CAP of N
//     (Level 1 or 10) is dropped, the cheapest raise first.
//  3. Stats: every level from the base level to 10 keeps the old card's use of N (its cap 1 use, held to 64-97%); skills are priced first and
//     Attack / Health fill the rest at 1 : 2.5-4.0 (each level's own old ratio held to that range; Guardian / Taunt walls up to 1 : 5, Fragile
//     cards down to 1 : 1.8; 0-Attack cards stay at 0). The level table keeps its stat-step levels when it can; stats never step down.
//     A body that grew before keeps some growth: raises that leave the Level 10 stats equal to the printed ones drop, the cheapest first.
//  4. Check: BUDGET3's band (both caps at every level, cap 1 above 60% of N at Levels 1 / 3 / 10 and Level 0 for base-0 cards); a card that
//     misses drops its raises one by one (cheapest first), then is flagged.
const SH1 = {LO: 2.5, HI: 4.0, WALL_HI: 5.0, GLASS_LO: 1.8, USE_LO: 0.64, USE_HI: 0.97, SHARE_CAP: 0.45};
const TRIMS = { // id: [stored keys to drop, why]; SKCAP2-1 a, the most thematic kept (name, art, flavour)
  'owl-fletcher': [['dogfighter'], 'arrows and fletching are the owl fletcher'],
  'owl-sentinel': [['ambush'], 'a sentinel watches: Keen Sense and Expose stay'],
  'carrion-fly-swarm': [['carnage', 'offspring'], 'a carrion fly swarm: Swarm and Carrion stay'],
  'reef-shark': [['daunt'], 'bites through the line: Bleed and Pierce stay'],
  'echo-screecher': [['expose'], 'finds you by sound (dark sight) and screeches (Intimidate)'],
  'bog-behemoth': [['regen'], 'the wall frog: Guardian, Taunt and its growth stay'],
  'coral-polyp-colony': [['armor'], 'builds itself and bills for it: Forestry and its growth stay'],
  'cave-bat-swarm': [['keenSense'], 'never just one bat (Swarm), and it drinks (Sap)'],
  'blind-cave-fish': [['regen'], 'cannot see the attack, dodges it anyway: Evasive and dark sight stay'],
  'fire-drake-hatchling': [['gash'], 'a Komodo bite: Pounce and Bleed (with Hatchling) stay'],
  'wolfsbane-alpha': [['wound', 'carnage'], 'the alpha leads and bites: Leader and Bleed stay'],
  'reef-admiral': [['evasive'], 'commands the reef: Leader and its draw stay'],
  'heron-hag': [['harbinger', 'pierce'], 'stands and waits, then strikes far: Leader, Pounce and Reach stay'],
  'vampire-bat': [['evasive'], 'drinks what it bites: Bleed and Sap stay'],
  'star-nosed-mole': [['ambush'], 'sees nothing, feels everything, fastest eater: Purblind, dark sight and Swift stay'],
  'marshal-tuskwell': [['vanguard'], 'the elephant marshal: Inspiring, Overwhelm and the howdah\'s Armor stay'],
  'magnate-duck': [['bounty', 'armor'], 'the King who owns everything and invoices every kill: King, Hoard and its On Kill gain stay'],
  'fathom-leviathan': [['wave'], 'Tsunami and Supreme carry the leviathan'],
  'alligator-gar': [['intimidate'], 'all teeth and ganoid scales: Bleed and Armor stay'],
  'cave-swiftlet': [['speed'], 'clicks through the dark (Keen Sense) and builds its nest (Delivery)'],
  'crown-of-thorns-star': [['daunt'], 'every spine is venomous: Thorns and its regrowth stay'],
  'beluga': [['harden'], 'the sea canary: Inspiring and Keen Sense stay'],
  'cormorant': [['overwhelm'], 'the sharpened stick (Pierce) and the sun-dried wings stay'],
  'woodpecker-finch': [['armourer'], 'the tool-making finch: its Stone delivery and forge stay'],
};
function shapeMain(){
  const REST = args.includes('--rest'), STATS = args.includes('--stats'), BB = ctx.BB, T = ctx.T, B = ctx.table.budget || {};
  // --ids a,b --tag T (SHAPE1, after the FIXC1 merge): reshape only those cards, in or out of Maps 0-50, into fixes-T-2026-12-03.json
  const IDS = args.includes('--ids') ? new Set(args[args.indexOf('--ids') + 1].split(',')) : null, TAG1 = args.includes('--tag') ? args[args.indexOf('--tag') + 1] : null;
  const OUT = path.join(L.ROOT, 'docs', 'balance', 'shape1', 'fixes' + (TAG1 ? '-' + TAG1 : REST ? '-rest' : '') + '-2026-12-03.json');
  const SKT = Object.fromEntries(ctx.table.skills.map(s=> [s.id, s])), SHORT = ctx.table.shorthands || {};
  const NOT_SIZE = {offspring: 'a count of bodies, priced as copies', shield: 'a stat (0.8 Health a point)', dynamite: 'one blast'};
  Object.keys(BB.THR_UPTIME || {}).forEach(k=>{ NOT_SIZE[k] = 'a threshold: a higher number is weaker'; });
  const kindMemo = {};
  function skillKind(k){ if(kindMemo[k]) return kindMemo[k]; let out;
    const p = n=> T.cardS({[k]: n}, {id: 'shape1-probe', attack: 2, health: 6}).S, e = SKT[k];
    if(NOT_SIZE[k]) out = 'notsize'; else if(!e && !SHORT[k]) out = 'unpriced'; else if(p(1) < 0) out = 'drawback';
    else if(!(SHORT[k] || e.scale === 'n' || e.perN != null || e.plus || e.logic)) out = 'lacking';
    else out = p(2) > p(1) + 1e-9 ? 'size' : 'lacking';
    return (kindMemo[k] = out); }
  const ladder = (map, rarity)=>{ const m = map == null ? 0 : map, rare = BB.rankOf(rarity) >= BB.rankOf('rare');
    return m <= 10 ? {start: 1, end: 2} : m <= 30 ? {start: 2, end: 3} : {start: 2, end: rare ? 4 : 3}; };
  const fxAt = (d, Lv, from)=> BB.levelEffectsAt(d, Lv, null, from);
  const LVs = from=> { const o = []; for(let Lv = from; Lv <= 10; Lv++) o.push(Lv); return o; };
  const bandLv = (Lv, from)=> (Lv === from && from === 0) || L.LEVELS.includes(Lv);
  const readAt = (d, Lv, from)=> Lv === from && from === 0 ? L.at(ctx, d, 'start', from) : L.at(ctx, d, Lv, from);
  const statsAtLv = (d, Lv, from)=> statsAt(d, Lv, from);
  const ratioOf = (a, h)=> a > 0 ? h / a : null;
  // ---- 1. trims
  function trim(d, keys){ keys.forEach(k=>{ if(d.effects) delete d.effects[k];
    if(d.levelSkills) Object.keys(d.levelSkills).forEach(Lv=>{ const o = d.levelSkills[Lv]; if(o && k in o){ delete o[k]; if(!Object.keys(o).length) delete d.levelSkills[Lv]; } });
    if(d.levelBonus) Object.keys(d.levelBonus).forEach(Lv=>{ const o = d.levelBonus[Lv], s = o && o.skills; if(s && k in s){ delete s[k]; if(!Object.keys(s).length) delete o.skills; if(!Object.keys(o).length) delete d.levelBonus[Lv]; } }); }); }
  // ---- 2. skill lines: the numeric keys a card stores (effects, levelSkills), each one's value at every level, and the new line
  function numericKeys(d){ const ks = new Set(); Object.entries(d.effects || {}).forEach(([k, v])=>{ if(typeof v === 'number') ks.add(k); });
    Object.values(d.levelSkills || {}).forEach(o=> Object.entries(o || {}).forEach(([k, v])=>{ if(typeof v === 'number') ks.add(k); })); return [...ks]; }
  const lineAt = (d, k, from)=> LVs(from).map(Lv=>{ const v = fxAt(d, Lv, from)[k]; return typeof v === 'number' ? v : null; });
  function newLine(V, from, lad){ const idx = V.findIndex(v=> v != null); if(idx < 0) return null; const s = V[idx], s2 = s === 1 ? Math.max(1, lad.start) : s, shift = s2 - s;
    const E = Math.max(V[V.length - 1] == null ? s2 : V[V.length - 1], lad.end, s2);
    const W = V.map(v=> v == null ? null : v === s ? s2 : v); // the plateau at its start value rises; later steps keep their values (monotone below)
    for(let i = idx + 1; i < W.length; i++) if(W[i] != null && W[i - 1] != null && W[i] < W[i - 1]) W[i] = W[i - 1];
    const last = W[W.length - 1]; if(last != null && last < E){ const learn = from + idx, need = E - last;
      const avail = [4, 7, 10].filter(Lv=> Lv > learn && W[Lv - from] != null); if(!avail.length) return W;
      const pick = need === 1 ? [avail.includes(7) ? 7 : avail[avail.length - 1]] : need === 2 && avail.length >= 2 ? [avail[0], avail[avail.length - 1]] : avail.slice(0);
      let left = need; pick.forEach((Lv, i)=>{ const step = i === pick.length - 1 ? left : 1; left -= step; for(let j = Lv - from; j < W.length; j++) if(W[j] != null) W[j] += step; }); }
    return W; }
  // write a line back: its learn entries (effects / levelSkills) take their new values, its steps go to levelBonus skills at each change
  function writeLine(d, k, W, from){ const V0 = lineAt(d, k, from);
    if(typeof (d.effects || {})[k] === 'number') d.effects[k] = W[V0.findIndex(v=> v != null)];
    Object.keys(d.levelSkills || {}).forEach(Lv=>{ const o = d.levelSkills[Lv]; if(o && typeof o[k] === 'number' && W[Math.max(0, +Lv - from)] != null) o[k] = W[Math.max(0, +Lv - from)]; });
    d.levelBonus = d.levelBonus || {}; Object.keys(d.levelBonus).forEach(Lv=>{ const o = d.levelBonus[Lv], s = o && o.skills; if(s && k in s){ delete s[k]; if(!Object.keys(s).length) delete o.skills; } });
    const idx = W.findIndex(v=> v != null);
    for(let i = idx + 1; i < W.length; i++) if(W[i] != null && W[i] !== W[i - 1]){ const Lv = String(from + i), o = d.levelBonus[Lv] = d.levelBonus[Lv] || {}; o.skills = Object.assign(o.skills || {}, {[k]: W[i]}); }
    return JSON.stringify(lineAt(d, k, from)) === JSON.stringify(W); }
  // ---- 3. stats: the budget constants at a level, the caps of a stat pair there, and the level-by-level solve
  function constsAt(d, Lv, from){ const start = Lv === from && from === 0, b = start ? T.budget(d) : T.budgetAt(d, Lv, from);
    let x = start ? d : T.formAt(d, Lv, from); if(BB.SPL) x = BB.SPL.expandDef(x); if(BB.budgetDef) x = BB.budgetDef(x, start ? 1 : Lv);
    const e = x.effects || {}, ex = BB.XP ? BB.XP(e) || {} : e;
    return {Lv, N: b.N, N2: b.N2, S: b.S, m: b.m, e, archer: !!(ex.archer && !(Number(ex.archer) < 0)), hib: ex.hibernate && BB.EN6_HIBERNATE_UPTIME ? 1 - BB.EN6_HIBERNATE_UPTIME : 1}; }
  function caps(k, A, H){ const sc = BB.capScores(k.archer ? 0 : A * k.hib, H, k.S, k.e, B, {m: k.m}); return {ok: sc.x1 <= k.N * (k.a1 || 1) + 1e-9 && sc.x2 <= k.N2 * (k.a2 || 1) + 1e-9, u: sc.x1 / k.N}; }
  function solve(d, from, tgt, allSteps){ const lvs = LVs(from), K = lvs.map((Lv, i)=> Object.assign(constsAt(d, Lv, from), tgt.allow ? tgt.allow[i] : {})), out = [];
    for(let i = 0; i < lvs.length; i++){ const Lv = lvs[i], k = K[i], prev = out[i - 1], uT = tgt.u[i], rT = tgt.r[i];
      const later = (A, H)=> K.slice(i + 1).every((kk, j)=>{ const m = tgt.min && tgt.min[i + 1 + j]; return caps(kk, m ? Math.max(A, m.a) : A, m ? Math.max(H, m.h) : H).ok; }); // BUFF1: the lowest stats a later level can hold
      const tryAll = stepOk=>{ let best = null;
        const As = tgt.fixA ? [tgt.fixA[i]] : prev ? [prev.A, prev.A + 1, prev.A + 2, prev.A + 3] : Array.from({length: Math.max(1, Math.ceil(k.N / 3))}, (_, j)=> j + 1);
        As.forEach(A=>{ const h0 = prev ? prev.H : 1, h1 = prev ? prev.H + 14 : Math.ceil(k.N) + 2;
          for(let H = h0; H <= h1; H++){ if(prev && !stepOk && (A !== prev.A || H !== prev.H)) continue;
            if(tgt.min && (A < tgt.min[i].a || H < tgt.min[i].h)) continue; // BUFF1: a buff never lowers a level's Attack or Health
            if(tgt.hard && A > 0 && !tgt.fixA && (H / A < tgt.hard[i][0] - 1e-9 || H / A > tgt.hard[i][1] + 1e-9)) continue; // BUFF1: the shape, rough by a quarter at most
            const c = caps(k, A, H); if(!c.ok || (bandLv(Lv, from) && c.u <= (tgt.floor || L.FLOOR) + 0.004) || !later(A, H)) continue; // tgt.floor: BUFF1's 86% at Levels 1 / 3 / 10
            const q = A > 0 && !tgt.fixA ? H / A : null, out_ = q == null ? 0 : Math.max(0, Math.log(q / tgt.hi), Math.log(tgt.lo / q)), dt = q == null ? 0 : Math.abs(Math.log(q / rT));
            const sc = (tgt.shapeW != null ? tgt.shapeW : 6) * out_ + 0.4 * dt + 6 * Math.abs(c.u - uT) + (prev ? 0.02 * ((A - prev.A) + (H - prev.H)) : 0);
            if(!best || sc < best.sc - 1e-9) best = {A, H, sc, u: c.u}; } });
        return best; };
      const pick = (!prev || allSteps || tgt.steps.has(Lv)) ? tryAll(true) : (tryAll(false) || tryAll(true));
      if(!pick) return null; out.push(pick); }
    return out; }
  function withStats(d, from, st){ const lb = {}, old = d.levelBonus || {};
    Object.keys(old).forEach(Lv=>{ if(+Lv > 10 || +Lv <= from){ lb[Lv] = old[Lv]; } });
    for(let i = 1; i < st.length; i++){ const Lv = String(from + i), o = {}, da = st[i].A - st[i - 1].A, dh = st[i].H - st[i - 1].H, sk = (old[Lv] || {}).skills;
      if(da) o.attack = da; if(dh) o.health = dh; if(sk && Object.keys(sk).length) o.skills = sk; if(Object.keys(o).length) lb[Lv] = o; }
    const sorted = {}; Object.keys(lb).sort((a, b)=> a - b).forEach(Lv=>{ sorted[Lv] = lb[Lv]; });
    return Object.assign({}, d, {attack: st[0].A, health: st[0].H, levelBonus: sorted}); }
  // ---- one card
  // --rest (SHAPE1): a card out of play that was over a cap is reshaped at its own use, each level's limit max(the cap, its old use), so its
  // budget standing does not move (BUDGET3 left those cards for when they are placed); the band floor still holds at Levels 1 / 3 / 10
  function okFor(d, from, relax){ if(!relax) return check(d, from).ok; const rows = []; let ok = true;
    LVs(from).forEach((Lv, i)=>{ const rd = readAt(d, Lv, from), a = relax[i]; if(rd.x1 > rd.N * a.a1 + 1e-6 || rd.x2 > rd.N2 * a.a2 + 1e-6) ok = false; if(bandLv(Lv, from) && !(rd.x1 > L.FLOOR * rd.N)) ok = false; }); return ok; }
  function shapeOne(c, r, relaxOver){ const from = r.from, lvs = LVs(from), lad = ladder(r.map, c.rarity), why = [], notes = [];
    let d = clone(c); const trims = TRIMS[c.id] ? TRIMS[c.id][0].filter(k=> JSON.stringify(c).includes('"' + k + '"')) : [];
    if(trims.length){ trim(d, trims); why.push('trimmed to 3 skills: ' + trims.join(', ') + ' (' + TRIMS[c.id][1] + ')'); }
    const e10 = BB.XP(fxAt(d, 10, from)) || {}, wall = !!(e10.guardian || e10.taunt), glass = !!e10.fragile;
    const tgt = {lo: glass ? SH1.GLASS_LO : SH1.LO, hi: wall ? SH1.WALL_HI : SH1.HI, steps: new Set(Object.keys(c.levelBonus || {}).filter(Lv=> (c.levelBonus[Lv].attack || c.levelBonus[Lv].health)).map(Number)), u: [], r: []};
    if(wall) notes.push('wall (Guardian / Taunt): up to 1 : 5'); if(glass) notes.push('glass (Fragile): down to 1 : 1.8');
    lvs.forEach(Lv=>{ const rd = readAt(c, Lv, from), s = statsAtLv(c, Lv, from), q = ratioOf(s.a, s.h);
      tgt.u.push(relaxOver ? Math.max(SH1.USE_LO, rd.u1) : Math.min(SH1.USE_HI, Math.max(SH1.USE_LO, rd.u1))); tgt.r.push(q == null ? 3.25 : Math.min(tgt.hi, Math.max(tgt.lo, q))); });
    if(relaxOver){ tgt.allow = lvs.map(Lv=>{ const rd = readAt(c, Lv, from); return {a1: Math.max(1, rd.x1 / rd.N + 1e-6), a2: Math.max(1, rd.x2 / rd.N2 + 1e-6)}; }); notes.push('over before SHAPE1 (out of play): reshaped at its own use, still over'); }
    const lockA = !!(BB.XP(c.effects || {}) || {}).archer || !!(BB.XP(c.effects || {}) || {}).hibernate;
    if(!(c.attack > 0) || lockA) tgt.fixA = lvs.map(Lv=> statsAtLv(c, Lv, from).a);
    // skill raises, the core (dearest) first
    const lacking = [], raises = [];
    numericKeys(d).forEach(k=>{ const V = lineAt(d, k, from); if(!V.some(v=> v != null)) return; const kind = skillKind(k);
      const W = capLine(newLine(V, from, lad), rangeOf(k)); if(!W || JSON.stringify(W) === JSON.stringify(V)) return; // BUFF1: inside the skill's numRange
      if(kind !== 'size'){ if(V.some(v=> v === 1)) lacking.push({k, kind}); return; }
      const price = T.cardS({[k]: V.find(v=> v != null)}, d).S; raises.push({k, V, W, price}); });
    raises.sort((a, b)=> b.price - a.price);
    const share = (x, Lv)=>{ const rd = readAt(x, Lv, from); return rd.S / rd.N; };
    const build = rs=>{ const x = clone(d); for(const ra of rs){ if(!writeLine(x, ra.k, ra.W, from)) return null; } return x; };
    let use = raises.slice();
    while(use.length){ const x = build(use); if(x && [from === 0 ? 0 : 1, 10].every(Lv=> share(x, Lv) <= Math.max(SH1.SHARE_CAP, share(d, Lv) + 1e-6))) break; use.pop(); }
    const dropped = raises.filter(ra=> !use.includes(ra)).map(ra=> ra.k);
    let res = null;
    for(;;){ const x = build(use); if(x){ const st = solve(x, from, tgt, false) || solve(x, from, tgt, true);
        // a body that grew before keeps some growth: raises that leave Level 10's stats equal to the printed ones drop (the cheapest first)
        const grows = y=>{ if(!use.length) return true; const p = (sA, sH)=> 3 * sA + sH, o1 = statsAt(c, from, from), o10 = statsAt(c, 10, from), n10 = statsAt(y, 10, from);
          return !(p(o10.a, o10.h) > p(o1.a, o1.h)) || p(n10.a, n10.h) > p(y.attack, y.health); };
        if(st){ const y = withStats(x, from, st); if(okFor(y, from, tgt.allow) && grows(y)){ res = y; break; } const st2 = solve(x, from, tgt, true); if(st2){ const y2 = withStats(x, from, st2); if(okFor(y2, from, tgt.allow) && grows(y2)){ res = y2; break; } } } }
      if(!use.length) break; dropped.push(use.pop().k); }
    return {d: res, trims, raises: use, dropped, lacking, why, notes, tgt}; }
  // ---- counts (the record's before / after)
  function counts(list, rows){ const byId = Object.fromEntries(list.map(c=> [c.id, c])), q = (a, p)=>{ a = a.slice().sort((x, y)=> x - y); return a.length ? Math.round(a[Math.floor(p * (a.length - 1))] * 100) / 100 : null; };
    const r1 = [], r10 = []; let a0 = 0, num = 0, one = 0, numAll = 0, oneAll = 0; const sh1 = [], sh10 = [], st = {band: 0, over: 0, under: 0};
    rows.forEach(r=>{ const c = byId[r.id], s10 = statsAt(c, 10, r.from); st[r.status]++;
      if(c.attack > 0) r1.push(c.health / c.attack); else a0++; if(s10.a > 0) r10.push(s10.h / s10.a);
      Object.values(c.effects || {}).forEach(v=>{ if(typeof v === 'number'){ num++; if(v === 1) one++; } });
      LVs(r.from).forEach(Lv=> Object.values(fxAt(c, Lv, r.from)).forEach(v=>{ if(typeof v === 'number'){ numAll++; if(v === 1) oneAll++; } }));
      const a = r.rows.find(x=> x.L === 1), b = r.rows.find(x=> x.L === 10); if(a && a.S > 0){ sh1.push(a.S / a.N); sh10.push(b.S / b.N); } });
    const dist = a=> ({p25: q(a, 0.25), median: q(a, 0.5), p75: q(a, 0.75), under2_5: a.filter(x=> x < 2.5).length, in2_5to4: a.filter(x=> x >= 2.5 && x <= 4).length, over4: a.filter(x=> x > 4).length});
    return {cards: rows.length, attack0: a0, ratioL1: dist(r1), ratioL10: dist(r10), params: {printed: num, at1: one, pctAt1: Math.round(1000 * one / Math.max(1, num)) / 10, allLevels: numAll, allLevelsAt1: oneAll, pctAllLevelsAt1: Math.round(1000 * oneAll / Math.max(1, numAll)) / 10},
      skillShare: {skilled: sh1.length, L1median: q(sh1, 0.5), L1p75: q(sh1, 0.75), L10median: q(sh10, 0.5), L10p25: q(sh10, 0.25), L10p75: q(sh10, 0.75)}, band: st}; }
  // BUFF1 / LVLFILL1 (2026-12-03): the modes at the end of this file, on the helpers above
  if(BUFF || FILL) return (BUFF ? buffMain : fillMain)({SH1, skillKind, ladder, fxAt, LVs, bandLv, readAt, numericKeys, lineAt, newLine, writeLine, constsAt, caps, solve, withStats, okFor, counts});
  const inScope = r=> IDS ? IDS.has(r.id) && ['m0-50', 'unplaced', 'm51+'].includes(r.scope) : REST ? (r.scope === 'unplaced' || r.scope === 'm51+') : r.scope === 'm0-50';
  const rows0 = L.measure(ctx, cards).filter(r=> inScope(r) && (!ONLY || r.id === ONLY));
  const before = counts(cards, rows0);
  if(STATS){ console.log(JSON.stringify(before, null, 1)); return; }
  const fixes = [], flags = [], table = [], lackAll = {}, trimmed = [];
  rows0.forEach(r=>{ const c = by[r.id];
    // a card over a cap before SHAPE1 (a skill alone near N at some level) is flagged with why, not gutted to fit
    if(r.status === 'over' && r.scope === 'm0-50'){ flags.push({id: c.id, kind: 'over', why: 'over before SHAPE1, kept: ' + why(c, Object.assign({}, r, {rows: r.rows.filter(x=> !x.ok)}))}); return; }
    const o = shapeOne(c, r, r.status === 'over');
    o.lacking.forEach(x=>{ const a = lackAll[x.k] = lackAll[x.k] || {kind: x.kind, cards: []}; a.cards.push(c.id); });
    if(!o.d){ flags.push({id: c.id, kind: 'nofit', why: 'no stat line fits even without raises' + (o.trims.length ? ' (after its trim)' : '')}); return; }
    const d = o.d, keys = ['attack', 'health', 'effects', 'levelSkills', 'levelBonus'], from = {}, to = {};
    keys.forEach(k=>{ const a = c[k] === undefined ? null : c[k], b = d[k] === undefined ? null : d[k];
      const empty = v=> v && typeof v === 'object' && !Object.keys(v).length; const b2 = empty(b) && a == null ? null : b;
      if(JSON.stringify(a) !== JSON.stringify(b2)){ from[k] = a; to[k] = b2; } });
    if(o.trims.length) trimmed.push({id: c.id, name: c.name, dropped: o.trims, why: TRIMS[c.id][1]});
    const s10a = statsAt(c, 10, r.from), s10b = statsAt(d, 10, r.from), rdA = check(c, r.from).rows, rdB = check(d, r.from).rows;
    const line = ra=> ra.k + ' ' + fmtLine(ra.V, r.from) + ' -> ' + fmtLine(ra.W, r.from);
    const row = {id: c.id, name: c.name, map: r.map, rarity: c.rarity, owner: r.owner, from: r.from,
      before: {stats: c.attack + '/' + c.health, L10: s10a.a + '/' + s10a.h, use: fmtRows(rdA)}, after: {stats: d.attack + '/' + d.health, L10: s10b.a + '/' + s10b.h, use: fmtRows(rdB)},
      raised: o.raises.map(line), notRaised: o.dropped, trimmed: o.trims, shape: o.notes};
    table.push(row);
    if(!Object.keys(to).length) return;
    const note = `${row.before.stats} -> ${row.after.stats} (Level 10 ${row.before.L10} -> ${row.after.L10})` + (row.raised.length ? '; ' + row.raised.join('; ') : '') + (o.trims.length ? '; trimmed ' + o.trims.join(', ') : '') + (o.notes.length ? '; ' + o.notes.join('; ') : '') + '; use ' + row.after.use + '.';
    fixes.push({id: c.id, pkg: 'SHAPE1', map: r.map, from, to, before: row.before.use, after: row.after.use, note}); });
  // the counts after, read from the drafts
  const fixed = cards.map(c=>{ const f = fixes.find(x=> x.id === c.id); if(!f) return c; const d = clone(c); Object.keys(f.to).forEach(k=>{ if(f.to[k] === null) delete d[k]; else d[k] = f.to[k]; }); return d; });
  const after = counts(fixed, L.measure(ctx, fixed).filter(r=> inScope(r) && (!ONLY || r.id === ONLY)));
  console.log(`SHAPE1${REST ? ' rest' : ''}: ${rows0.length} creatures; ${fixes.length} reshaped, ${flags.length} flagged; trims ${trimmed.length}`);
  console.log('  before', JSON.stringify(before)); console.log('  after ', JSON.stringify(after));
  console.log('  lacking a price for higher numbers: ' + Object.entries(lackAll).map(([k, a])=> `${k} (${a.kind}, ${a.cards.length})`).join(', '));
  flags.forEach(f=> console.log(`  FLAG ${f.id}: ${f.why}`));
  if(ONLY) table.forEach(t=> console.log(JSON.stringify(t, null, 1)));
  if(!DRY && !ONLY){ fs.mkdirSync(path.dirname(OUT), {recursive: true});
    fs.writeFileSync(OUT, JSON.stringify({_about: 'SHAPE1 (2026-12-03, owner 08:25): tools/budget3/fit_2026_12_03.js --shape' + (IDS ? ' --ids ' + [...IDS].join(',') + ' --tag ' + TAG1 : REST ? ' --rest' : '') + '; apply with tools/budget3/apply_2026_12_03.js <this file>', counts: {before, after}, lacking: lackAll, trimmed, flags, cards: fixes}, null, 1) + '\n');
    fs.writeFileSync(OUT.replace('fixes', 'cards'), JSON.stringify({_about: 'SHAPE1 per-card before / after (stats, Level 10 stats, use of N at the checked levels, skill lines raised, trims)', cards: table}, null, 1) + '\n');
    console.log('-> ' + path.relative(L.ROOT, OUT)); }
}
const fmtLine = (V, from)=>{ const o = []; V.forEach((v, i)=>{ if(v != null && (!o.length || v !== V[i - 1])) o.push((o.length ? 'L' + (from + i) + ' ' : '') + v); }); return o.join(', '); };

// ===== BUFF1 =====
// 2026-12-03 (package BUFF1, owner 12-03 15:18: "Card balancing - buff up those weak cards. Amorhinga shouldnt be pierce 12! No use! Pierce is
// log budget - like 3, 5, 6..."):
//   node tools/budget3/fit_2026_12_03.js --buff [--dry] [--card <id>]   fix list docs/balance/buff1/fixes-2026-12-03.json (apply_2026_12_03.js)
// 1. Ranges: canonical/skill-costs.json numRange {key: {min, max, why}}, a skill's sensible printed and level-line numbers. A line outside its
//    range is re-drawn: over the max, its start stays (brought inside the range) and it ends at the max, its steps at the levels they were
//    (+1 each; with less room than steps the last ones stay, with more the extra goes to the biggest old steps); under the min, it shifts up
//    to start at the min (capped at the max). Every measured
//    creature, in play or not. A card re-drawn only for its range keeps its stats when its use moves under 3 points at every level; else its
//    stats are solved at its old use (SHAPE1's solve), so the freed budget goes to Attack / Health in its shape.
// 2. Buff: every Maps 0-50 creature in play under BUFF.LOW (85%) of N at Level 1, 3 or 10 (Level 0 for base-0 cards). Skill numbers first
//    (SHAPE1's ladder for its map, inside their range, skills under 45% of N at Levels 1 and 10), then Attack / Health by SHAPE1's solve at
//    each level's max(its use, BUFF.TGT 92%), at least BUFF.FLOOR (86%) at Levels 1 / 3 / 10, in its shape (1 : 2.5-4, walls 1 : 5, glass
//    1 : 1.8, never a quarter past those ends; 0-Attack, Archer and Hibernate Attack kept), no level's Attack or Health below its old value.
//    A card no stat line lifts to 86% takes the one with the highest lowest use (partial). A buff that makes two in-play cards' printed lines
//    the same (CONTENT11-1) hands the earlier-map card's new printed Health point to a Level 4 step.
//    Skills, their levels of learning, rarity, cost and Wait stay. Not moved, flagged with why: the owner's cards (config refit.ownerCards;
//    Bee Drone is one), cards an owner live edit still holds, a Maps 0-50 card over a cap before.
// 2026-12-17 (BALROAD12): BUFF_LOW / BUFF_TGT / BUFF_FLOOR in the environment set a higher lift for one run (the Maps 21-40 cards still too
// weak for their road at 92%); the defaults are BUFF1's
const NUMR = (ctx.table && ctx.table.numRange) || {}, BUFF_ = {LOW: +process.env.BUFF_LOW || 0.85, TGT: +process.env.BUFF_TGT || 0.92, FLOOR: +process.env.BUFF_FLOOR || 0.86, MOVE: 0.03};
function rangeOf(k){ const r = NUMR[k]; return r && typeof r === 'object' && typeof r.min === 'number' && typeof r.max === 'number' ? r : null; }
function capLine(W, r){ return W && r ? W.map(v=> v == null ? v : Math.min(r.max, v)) : W; } // a raised line kept under its max
const numLike = v=> v === true || typeof v === 'number' || (v && typeof v === 'object' && !Array.isArray(v) && typeof v.v === 'number');
const line1 = (H, d, k, from)=> H.LVs(from).map(Lv=>{ const v = H.fxAt(d, Lv, from)[k]; return v === true ? 1 : typeof v === 'number' ? v : null; }); // true reads 1
function redraw(V, r){ const idx = V.findIndex(v=> v != null); if(idx < 0) return null; const vals = V.filter(v=> v != null);
  if(vals.every(v=> v >= r.min && v <= r.max)) return null;
  if(vals.some(v=> v > r.max)){ const s = Math.min(r.max, Math.max(V[idx], r.min)), room = r.max - s, jumps = [];
    for(let i = idx + 1; i < V.length; i++) if(V[i] != null && V[i - 1] != null && V[i] > V[i - 1]) jumps.push({i, size: V[i] - V[i - 1], add: 0});
    if(room < jumps.length) jumps.slice(jumps.length - room).forEach(j=>{ j.add = 1; }); // the last steps stay, +1 each
    else { jumps.forEach(j=>{ j.add = 1; }); for(let left = room - jumps.length; left > 0; left--) jumps.slice().sort((a, b)=> b.size / (b.add + 1) - a.size / (a.add + 1))[0].add++; } // the rest by size
    let v = s; return V.map((x, i)=>{ if(x == null) return null; const j = jumps.find(y=> y.i === i); if(j) v += j.add; return v; }); }
  const sh = r.min - Math.min(...vals); return V.map(v=> v == null ? null : Math.min(r.max, v + sh)); }
// write a line (true read as 1) back: its learn entries in effects / levelSkills (true kept for 1, a {v} family keeps its parameters), its
// steps as levelBonus skills at each change (a step stored as a family object keeps its other parameters)
function writeLine1(H, d, k, W, from){ const idx = W.findIndex(v=> v != null), lb = d.levelBonus = d.levelBonus || {}, objAt = {}, XP = ctx.BB.XP;
  // the stored key that reads as k (k itself, or a family root whose parameters make it k: daunt {v, lasts: 'lasting'} reads weaken)
  const keyIn = o=> o && Object.keys(o).find(sk=> numLike(o[sk]) && k in (XP({[sk]: o[sk]}) || {}));
  let last = null; // a family object keeps its other parameters at every step
  const set = (o, v)=>{ const sk = keyIn(o); if(!sk) return; const cur = o[sk];
    if(cur && typeof cur === 'object'){ if(!last) last = {sk, obj: cur}; o[sk] = Object.assign({}, cur, {v}); } else o[sk] = v === 1 && cur === true ? true : v; };
  if(d.effects) set(d.effects, W[idx]);
  Object.keys(d.levelSkills || {}).forEach(Lv=>{ const o = d.levelSkills[Lv], v = W[Math.max(0, +Lv - from)]; if(o && v != null) set(o, v); });
  Object.keys(lb).forEach(Lv=>{ const o = lb[Lv], s = o && o.skills, sk = keyIn(s); if(sk){ if(s[sk] && typeof s[sk] === 'object') objAt[Lv] = {sk, obj: s[sk]}; delete s[sk]; if(!Object.keys(s).length) delete o.skills; if(!Object.keys(o).length) delete lb[Lv]; } });
  for(let i = idx + 1; i < W.length; i++){ const Lv = String(from + i); if(objAt[Lv]) last = objAt[Lv];
    if(W[i] != null && W[i] !== W[i - 1]){ const o = lb[Lv] = lb[Lv] || {}; o.skills = Object.assign(o.skills || {}, last ? {[last.sk]: Object.assign({}, last.obj, {v: W[i]})} : {[k]: W[i]}); } }
  const sorted = {}; Object.keys(lb).sort((a, b)=> a - b).forEach(Lv=>{ sorted[Lv] = lb[Lv]; }); d.levelBonus = sorted;
  return JSON.stringify(line1(H, d, k, from)) === JSON.stringify(W); }
const rangedKeys = (H, c, from)=>{ const ks = new Set(); H.LVs(from).forEach(Lv=> Object.entries(H.fxAt(c, Lv, from)).forEach(([k, v])=>{ if((v === true || typeof v === 'number') && rangeOf(k)) ks.add(k); })); return [...ks]; };
const stepLevels = c=> new Set(Object.keys(c.levelBonus || {}).filter(Lv=> c.levelBonus[Lv] && (c.levelBonus[Lv].attack || c.levelBonus[Lv].health)).map(Number));
function buffMain(H){
  // BUFF1b (2026-12-03, BUFF1-1 a): --owner-ok id,id fits those owner cards too; --tag T writes fixes-T-2026-12-03.json with pkg T
  const TAGB = args.includes('--tag') ? args[args.indexOf('--tag') + 1] : null, OUT = path.join(L.ROOT, 'docs', 'balance', 'buff1', 'fixes' + (TAGB ? '-' + TAGB : '') + '-2026-12-03.json'), BB = ctx.BB, SH1 = H.SH1;
  const scopes = ['m0-50', 'unplaced', 'm51+'], all = L.measure(ctx, cards).filter(r=> scopes.includes(r.scope) && (!ONLY || r.id === ONLY));
  const lowAt = r=> r.rows.filter(x=> x.u1 < BUFF_.LOW).map(x=> x.L === 'start' ? 0 : x.L), minBand = (d, from)=> Math.min(...check(d, from).rows.map(x=> x.u1));
  const useRows = (d, from)=> H.LVs(from).map(Lv=> H.readAt(d, Lv, from));
  const fixes = [], flags = [], table = [];
  all.forEach(r=>{ const c = by[r.id], from = r.from, weak = r.scope === 'm0-50' && lowAt(r).length > 0;
    const lines = rangedKeys(H, c, from).map(k=>{ const rg = rangeOf(k), V = line1(H, c, k, from), W = redraw(V, rg); return W ? {k, V, W, rg} : null; }).filter(Boolean);
    if(!lines.length && !weak) return;
    const lineStr = x=> x.k + ' ' + fmtLine(x.V, from) + ' -> ' + fmtLine(x.W, from) + ' (range ' + x.rg.min + '-' + x.rg.max + ')';
    const ose = ownerStatEdit(c), base = {id: c.id, map: r.map, scope: r.scope, weak: weak ? 'L' + lowAt(r).join('/') : null, ranges: lines.map(lineStr)};
    if(L.roadLift(ctx, c)){ flags.push(Object.assign(base, {kind: 'road lift', why: 'road lift (config refit.roadLifts, BALROAD16-4): ' + why(c, r)})); return; } // 2026-12-18: held, not an owner card
    if((ctx.OWNER.has(c.id) || ose) && !OWNER_OK.has(c.id)){ flags.push(Object.assign(base, {kind: 'owner', why: (ose ? 'owner live edit holds its stats (' + JSON.stringify(ose) + ')' : 'owner card (config refit.ownerCards)') + ': ' + why(c, r)})); return; }
    if(r.status === 'over' && r.scope === 'm0-50'){ flags.push(Object.assign(base, {kind: 'over', why: 'over a cap before: ' + why(c, Object.assign({}, r, {rows: r.rows.filter(x=> !x.ok)}))})); return; }
    const d = clone(c), bad = lines.filter(x=> !writeLine1(H, d, x.k, x.W, from)).map(x=> x.k);
    if(bad.length){ flags.push(Object.assign(base, {kind: 'form', why: 'its line could not be written back: ' + bad.join(', ')})); return; }
    const relaxOver = r.status === 'over', old = useRows(c, from);
    let res = null, mode = null, raisedUsed = [];
    // a range-only card keeps its stats when its use moves little and it stays in band; a card over a cap before (out of play) keeps them
    // (BUDGET3 left those for when they are placed; a cut line's freed budget pays off what it was over)
    if(!weak){ const now = useRows(d, from), small = now.every((x, i)=> Math.abs(x.u1 - old[i].u1) < BUFF_.MOVE);
      if((small && check(d, from).ok) || relaxOver){ res = d; mode = 'range'; } }
    if(!res){
      const e10 = BB.XP(H.fxAt(d, 10, from)) || {}, wall = !!(e10.guardian || e10.taunt), glass = !!e10.fragile, notes = [];
      const tgt = {lo: glass ? SH1.GLASS_LO : SH1.LO, hi: wall ? SH1.WALL_HI : SH1.HI, steps: stepLevels(c), u: [], r: []};
      H.LVs(from).forEach((Lv, i)=>{ const s = statsAt(c, Lv, from), q = s.a > 0 ? s.h / s.a : null, u0 = Math.min(SH1.USE_HI, Math.max(SH1.USE_LO, old[i].u1));
        tgt.u.push(weak ? Math.max(BUFF_.TGT, u0) : relaxOver ? Math.min(SH1.USE_HI, old[i].u1) : u0); tgt.r.push(q == null ? 3.25 : Math.min(tgt.hi, Math.max(tgt.lo, q))); });
      if(relaxOver) tgt.allow = old.map(x=> ({a1: Math.max(1, x.x1 / x.N + 1e-6), a2: Math.max(1, x.x2 / x.N2 + 1e-6)}));
      // the shape is rough, not loose: each level's Health per Attack stays within a quarter of the shape's ends (1 : 2-5; walls to 1 : 6.25,
      // glass to 1 : 1.44), or within its own old ratio when that already sits outside (a 1/4 may go 1/5 or 2/4, not 1/6)
      tgt.hard = H.LVs(from).map(Lv=>{ const s = statsAt(c, Lv, from), q = s.a > 0 ? s.h / s.a : null; return [Math.min(tgt.lo / 1.25, q || 99), Math.max(tgt.hi * 1.25, q || 0)]; });
      const ex = BB.XP(c.effects || {}) || {}; if(!(c.attack > 0) || ex.archer || ex.hibernate) tgt.fixA = H.LVs(from).map(Lv=> statsAt(c, Lv, from).a);
      // skill numbers first (weak cards): SHAPE1's ladder for the card's map, inside the range, the dearest first, skills under SHARE_CAP of N
      const raises = []; if(weak){ const lad = H.ladder(r.map, c.rarity);
        H.numericKeys(d).forEach(k=>{ const V = H.lineAt(d, k, from); if(!V.some(v=> v != null) || H.skillKind(k) !== 'size') return;
          const W = capLine(H.newLine(V, from, lad), rangeOf(k)); if(!W || JSON.stringify(W) === JSON.stringify(V)) return;
          raises.push({k, V, W, price: ctx.T.cardS({[k]: V.find(v=> v != null)}, d).S}); });
        raises.sort((a, b)=> b.price - a.price); }
      const share = (x, Lv)=>{ const rd = H.readAt(x, Lv, from); return rd.S / rd.N; };
      const build = rs=>{ const x = clone(d); for(const ra of rs){ if(!H.writeLine(x, ra.k, ra.W, from)) return null; } return x; };
      let use = raises.slice();
      while(use.length){ const x = build(use); if(x && [from === 0 ? 0 : 1, 10].every(Lv=> share(x, Lv) <= Math.max(SH1.SHARE_CAP, share(d, Lv) + 1e-6))) break; use.pop(); }
      const grows = (y, rs)=>{ if(!rs.length) return true; const p = (a, h)=> 3 * a + h, o1 = statsAt(c, from, from), o10 = statsAt(c, 10, from), n10 = statsAt(y, 10, from);
        return !(p(o10.a, o10.h) > p(o1.a, o1.h)) || p(n10.a, n10.h) > p(y.attack, y.health); };
      // the step levels kept, else steps anywhere; a partial lift takes the one with the higher lowest use at Levels 1 / 3 / 10
      // the shape weighs as in SHAPE1 (6) for a full lift; for a partial lift the use counts more (1.5), inside the ends above
      const fits = (x, floor, rs)=>{ const t = Object.assign({}, tgt, {floor, shapeW: floor ? 6 : 1.5}); let best = null;
        for(const all_ of [false, true]){ const st = H.solve(x, from, t, all_); if(!st) continue; const y = H.withStats(x, from, st);
          if(!(H.okFor(y, from, tgt.allow) && grows(y, rs))) continue; const m = minBand(y, from); if(floor){ if(m >= BUFF_.LOW) return y; continue; }
          if(!best || m > best.m + 1e-9) best = {y, m}; }
        return best && best.y; };
      // no level's Attack or Health goes down (tgt.min), unless no stat line fits that way (a re-drawn line that costs more)
      const minSt = relaxOver ? null : H.LVs(from).map(Lv=> statsAt(c, Lv, from));
      for(const [floor, mn] of weak ? [[BUFF_.FLOOR, minSt], [null, minSt], [null, null]] : [[null, minSt], [null, null]]){ let u = use.slice(); tgt.min = mn;
        for(;;){ const x = build(u); const y = x && fits(x, floor, u); if(y){ res = y; raisedUsed = u; mode = weak ? (floor ? 'buff' : 'partial') : 'range+stats'; if(!mn && minSt) mode += ' (a stat down)'; break; } if(!u.length) break; u.pop(); }
        if(res) break; }
      // a range re-fit that lifts no level's stats keeps the card's own table (no churn)
      if(res && !weak && check(d, from).ok && H.LVs(from).every(Lv=>{ const a = statsAt(res, Lv, from), b = statsAt(c, Lv, from); return 3 * a.a + a.h <= 3 * b.a + b.h; })){ res = d; mode = 'range'; raisedUsed = []; }
      if(!res){ flags.push(Object.assign(base, {kind: 'nofit', why: 'no stat line fits' + (lines.length ? ' after its range' : '') + ': ' + why(c, r)})); return; }
      if(mode === 'partial' && !lines.length && !raisedUsed.length && minBand(res, from) <= Math.min(...r.rows.map(x=> x.u1)) + 1e-9) return; // BUFF1b: a partial lift that lifts nothing (a table shuffle) is no change
    }
    const keys = ['attack', 'health', 'effects', 'levelSkills', 'levelBonus'], fromF = {}, toF = {};
    keys.forEach(k=>{ const a = c[k] === undefined ? null : c[k], b0 = res[k] === undefined ? null : res[k], empty = v=> v && typeof v === 'object' && !Object.keys(v).length, b = empty(b0) && a == null ? null : b0;
      if(JSON.stringify(a) !== JSON.stringify(b)){ fromF[k] = a; toF[k] = b; } });
    if(!Object.keys(toF).length) return;
    const s10a = statsAt(c, 10, from), s10b = statsAt(res, 10, from), ua = fmtRows(check(c, from).rows), ub = fmtRows(check(res, from).rows);
    const row = {id: c.id, name: c.name, map: r.map, scope: r.scope, rarity: c.rarity, from, mode, weak: base.weak,
      before: {stats: c.attack + '/' + c.health, L10: s10a.a + '/' + s10a.h, use: ua}, after: {stats: res.attack + '/' + res.health, L10: s10b.a + '/' + s10b.h, use: ub},
      ranges: base.ranges, raised: raisedUsed.map(ra=> ra.k + ' ' + fmtLine(ra.V, from) + ' -> ' + fmtLine(ra.W, from))};
    table.push(row);
    const note = `${row.before.stats} -> ${row.after.stats} (Level 10 ${row.before.L10} -> ${row.after.L10})` + (row.ranges.length ? '; ' + row.ranges.join('; ') : '') + (row.raised.length ? '; raised ' + row.raised.join('; ') : '') + `; use ${ua} -> ${ub}` + (mode === 'partial' ? ' (as far as its caps allow)' : '') + '.';
    fixes.push({id: c.id, pkg: TAGB || 'BUFF1', map: r.map, from: fromF, to: toF, before: ua, after: ub, note}); });
  // CONTENT11-1 (tests/content12-2026-11-06.js 2): no two in-play non-starter cards share a whole printed line. A twin BUFF1 made: the card on
  // the earlier map gives its new printed Health point back to a Level 4 step (its Level 4-10 unchanged, never under its old stats), else flagged.
  const LMP = require(path.join(L.ROOT, 'tools', 'lib_map_pools.js')), srt = v=> Array.isArray(v) ? v.map(srt) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k=> [k, srt(v[k])])) : v;
  const live = c=> !(c.token || c.test || c.pool || c.field || c.hidden || c.rarity === 'starter' || c.basic || c.attack == null || c.id === 'house-cat') && LMP.budgetHold(c.id) !== 'unplaced';
  const lineKey = c=>{ const e = Object.assign({}, c.effects || {}); delete e.resist; return JSON.stringify([c.cost || 0, c.stoneCost || 0, c.metalCost || 0, c.wait || 0, c.attack, c.health, srt(e), srt(c.levelSkills || {})]); };
  const withFix = (c, f)=>{ const d = clone(c); Object.keys(f.to).forEach(k=>{ if(f.to[k] === null) delete d[k]; else d[k] = f.to[k]; }); return d; };
  { const now = cards.map(c=>{ const f = fixes.find(x=> x.id === c.id); return f ? withFix(c, f) : c; }), groups = {}, mapOf = id=> ctx.LB.CARD_DEFS_BASELINE[id] ? ctx.G.cardObtainMap(ctx.LB.CARD_DEFS_BASELINE[id]) : 99;
    now.filter(live).forEach(c=>{ (groups[lineKey(c)] = groups[lineKey(c)] || []).push(c.id); });
    Object.values(groups).filter(g=> g.length > 1 && g.some(id=> fixes.some(f=> f.id === id))).forEach(g=>{ g.sort((a, b)=> mapOf(a) - mapOf(b)).slice(0, -1).forEach(id=>{
      const f = fixes.find(x=> x.id === id), c = by[id]; if(!f){ flags.push({id, kind: 'twin', ranges: [], why: 'shares its whole line with ' + g.join(', ')}); return; }
      const from = ctx.G.cardBaseLevel(ctx.LB.CARD_DEFS_BASELINE[id] || c), d = withFix(c, f), at = String(Math.max(4, from + 1)); d.health -= 1;
      const lb = d.levelBonus = clone(d.levelBonus || {}), o = lb[at] = lb[at] || {}; o.health = (o.health || 0) + 1; const sorted = {}; Object.keys(lb).sort((a, b)=> a - b).forEach(Lv=>{ sorted[Lv] = lb[Lv]; }); d.levelBonus = sorted;
      const notDown = H.LVs(from).every(Lv=>{ const a = statsAt(d, Lv, from), b = statsAt(c, Lv, from); return a.a >= b.a && a.h >= b.h; }), free = !now.some(x=> x.id !== id && live(x) && lineKey(x) === lineKey(d));
      if(!(d.health >= 1 && check(d, from).ok && notDown && free)){ flags.push({id, kind: 'twin', ranges: [], why: 'BUFF1 made its whole line the same as ' + g.filter(x=> x !== id).join(', ') + '; no Level 4 hand-back fits'}); return; }
      ['attack', 'health', 'levelBonus'].forEach(k=>{ const a = c[k] === undefined ? null : c[k]; if(JSON.stringify(a) !== JSON.stringify(d[k])){ f.from[k] = a; f.to[k] = d[k]; } else { delete f.from[k]; delete f.to[k]; } });
      if(!Object.keys(f.to).length){ fixes.splice(fixes.indexOf(f), 1); table.splice(table.findIndex(t=> t.id === id), 1); return; } // a re-run: already its untwinned self
      const row = table.find(t=> t.id === id), ub = fmtRows(check(d, from).rows); row.after.stats = d.attack + '/' + d.health; row.after.use = ub; row.twin = 'not the same line as ' + g.filter(x=> x !== id).join(', ') + ': printed Health -1, given back at Level ' + at; if(minBand(d, from) < BUFF_.LOW) row.mode = 'partial';
      f.after = ub; f.note = f.note.replace(/ -> \d+\/\d+ \(Level 10/, ' -> ' + row.after.stats + ' (Level 10').replace(/ -> L[^.]*\.$/, ' -> ' + ub + ' (' + row.twin + ').'); }); }); }
  // counts: Maps 0-50 creatures in play under 85% at Levels 1 / 3 / 10 (Level 0), before and after
  const fixed = cards.map(c=>{ const f = fixes.find(x=> x.id === c.id); if(!f) return c; const d = clone(c); Object.keys(f.to).forEach(k=>{ if(f.to[k] === null) delete d[k]; else d[k] = f.to[k]; }); return d; });
  const tally = list=>{ const rs = L.measure(ctx, list).filter(r=> r.scope === 'm0-50'), w = rs.filter(r=> lowAt(r).length), at = {}; w.forEach(r=> lowAt(r).forEach(Lv=>{ at[Lv] = (at[Lv] || 0) + 1; }));
    const st = {band: 0, over: 0, under: 0}; rs.forEach(r=>{ st[r.status]++; });
    const out = rs.filter(r=> rangedKeys(H, list.find(c=> c.id === r.id), r.from).some(k=>{ const rg = rangeOf(k); return line1(H, list.find(c=> c.id === r.id), k, r.from).some(v=> v != null && (v < rg.min || v > rg.max)); })).length;
    return {creatures: rs.length, under85: w.length, under85At: at, underFloor: rs.filter(r=> r.rows.some(x=> x.ok && !x.band)).length, band: st, outOfRange: out}; };
  const before = ONLY ? null : tally(cards), after = ONLY ? null : tally(fixed);
  const byMode = {}; table.forEach(t=>{ byMode[t.mode] = (byMode[t.mode] || 0) + 1; }); const byFlag = {}; flags.forEach(f=>{ byFlag[f.kind] = (byFlag[f.kind] || 0) + 1; });
  console.log(`BUFF1: ${fixes.length} cards changed ${JSON.stringify(byMode)}; flagged ${flags.length} ${JSON.stringify(byFlag)}`);
  if(before){ console.log('  before', JSON.stringify(before)); console.log('  after ', JSON.stringify(after)); }
  if(ONLY) table.forEach(t=> console.log(JSON.stringify(t, null, 1))); flags.forEach(f=> console.log(`  FLAG ${f.id} (${f.kind}${f.weak ? ', weak ' + f.weak : ''}${f.ranges.length ? ', ' + f.ranges.join('; ') : ''}): ${f.why}`));
  if(!DRY && !ONLY){ fs.mkdirSync(path.dirname(OUT), {recursive: true});
    const ranges = Object.fromEntries(Object.entries(NUMR).filter(([k])=> k !== '_about'));
    fs.writeFileSync(OUT, JSON.stringify({_about: 'BUFF1 (2026-12-03, owner 15:18): tools/budget3/fit_2026_12_03.js --buff; apply with tools/budget3/apply_2026_12_03.js <this file>', counts: {before, after}, ranges, flags, cards: fixes}, null, 1) + '\n');
    fs.writeFileSync(OUT.replace('fixes', 'cards'), JSON.stringify({_about: 'BUFF1 per-card before / after (stats, Level 10 stats, use of N at Levels 1 / 3 / 10, lines re-drawn into their range, skill lines raised)', cards: table}, null, 1) + '\n');
    console.log('-> ' + path.relative(L.ROOT, OUT)); }
}

// ===== LVLFILL1 =====
// 2026-12-03 (package BUFF1 / LVLFILL1, owner 12-03 15:18: "Ill define lvl 1 and 10 when designing, you fill the gaps"): --fill writes Levels 2-9
// of a card from its Level 1 and Level 10 forms.
//   node tools/budget3/fit_2026_12_03.js --fill <id>[,<id>] [--l10 '{"attack":3,"health":12,"effects":{...}}'] [--dry] [--tag T]
//   Level 1: the card as printed (its Level 0-1 skills; a base-0 card's Level 1 row kept). Level 10: --l10 (one card; effects = every skill it
//   has at Level 10, its values absolute), else the card's own Level 10 form (a re-fill keeps both ends). Writes docs/balance/buff1/fill[-T]-2026-12-03.json
//   (a fix list for apply_2026_12_03.js); --dry prints the table only.
//   Skills: one Level 1 lacks is learnt early, the cheapest first, at Levels 2, 3, 5 (then 6, 8), each at the first of its slots where that level
//   stays inside both caps (Hatchling and Regeneration at Level 1, the rule). A new number starts at half its Level 10 value (rounded up, at
//   least its range's min); a number that grows steps +1 at Levels 4 / 7 / 10 after it is learnt (more than 3 steps: spread evenly).
//   Stats: each level the stat pair nearest the curve that grows with N(L) from Level 1 to Level 10 (3 points an Attack), inside both caps at
//   N(L), never down, never past Level 10's.
function fillMain(H){
  const ids = (args[args.indexOf('--fill') + 1] || '').split(',').filter(Boolean), L10J = args.includes('--l10') ? JSON.parse(args[args.indexOf('--l10') + 1]) : null;
  const TAGF = args.includes('--tag') ? args[args.indexOf('--tag') + 1] : null, OUT = path.join(L.ROOT, 'docs', 'balance', 'buff1', 'fill' + (TAGF ? '-' + TAGF : '') + '-2026-12-03.json');
  if(!ids.length || (L10J && ids.length > 1)) throw new Error('usage: --fill <id>[,<id>] [--l10 <json> (one card)]');
  const BB = ctx.BB, fixes = [], tables = [], MIL = [4, 7, 10];
  const val = v=> v === true ? 1 : typeof v === 'number' ? v : null;
  ids.forEach(id=>{ const c = by[id]; if(!c) throw new Error('no card ' + id);
    const from = ctx.G.cardBaseLevel(ctx.LB.CARD_DEFS_BASELINE[c.id] || c), lo = Math.max(1, from), warn = [];
    const s1 = statsAt(c, lo, from), e1 = BB.XP(H.fxAt(c, lo, from)) || {};
    const s10 = L10J ? {a: L10J.attack, h: L10J.health} : statsAt(c, 10, from), e10 = L10J ? BB.XP(Object.assign({}, e1, L10J.effects || {})) || {} : BB.XP(H.fxAt(c, 10, from)) || {};
    if(s10.a < s1.a || s10.h < s1.h) throw new Error(id + ': Level 10 stats under Level 1');
    Object.keys(e1).forEach(k=>{ if(!(k in e10)) warn.push(k + ' is at Level 1 but not at Level 10: kept'); });
    // the skill plan: learnt keys (cheapest first) and numeric lines
    const learnt = Object.keys(e10).filter(k=> !(k in e1) && e10[k] != null && e10[k] !== false).sort((a, b)=> ctx.T.cardS({[a]: e10[a]}, c).S - ctx.T.cardS({[b]: e10[b]}, c).S);
    const grow = Object.keys(e10).filter(k=> k in e1 && val(e1[k]) != null && val(e10[k]) != null && val(e10[k]) > val(e1[k]));
    Object.keys(e10).forEach(k=>{ const rg = rangeOf(k), v = val(e10[k]); if(rg && v != null && (v < rg.min || v > rg.max)) warn.push(k + ' ' + v + ' at Level 10 is outside its range ' + rg.min + '-' + rg.max); });
    const stepsFor = (v0, v1, learn)=>{ const need = v1 - v0, out = {}; if(need <= 0) return out; const av = MIL.filter(Lv=> Lv > learn);
      if(need <= av.length){ const pick = need === 1 ? [av.includes(7) ? 7 : av[av.length - 1]] : need === 2 ? [av[0], av[av.length - 1]] : av.slice(0, need); pick.forEach((Lv, i)=>{ out[Lv] = v0 + i + 1; }); }
      else for(let i = 1; i <= need; i++){ const Lv = Math.round(learn + (10 - learn) * i / need); out[Lv] = Math.max(out[Lv] || 0, v0 + i); }
      return out; };
    const slots0 = [2, 3, 5, 6, 8].filter(Lv=> Lv > lo);
    const plan = learn=>{ const fx = {}; for(let Lv = lo; Lv <= 10; Lv++) fx[Lv] = {};
      grow.forEach(k=>{ const st = stepsFor(val(e1[k]), val(e10[k]), lo); Object.keys(st).forEach(Lv=>{ fx[Lv][k] = st[Lv]; }); });
      learnt.forEach(k=>{ const Ln = learn[k], v = typeof e10[k] === 'number' ? e10[k] : null; if(v == null){ fx[Ln][k] = e10[k]; return; } const rg = rangeOf(k), s = Math.min(v, Math.max(rg ? rg.min : 1, Math.ceil(v / 2)));
        fx[Ln][k] = s; const st = stepsFor(s, v, Ln); Object.keys(st).forEach(Lv=>{ fx[Lv][k] = st[Lv]; }); });
      return fx; };
    // the card for a plan and a stat table: levelSkills for the learnt keys, levelBonus stat steps and skill steps (Levels lo+1..10)
    const make = (learn, st)=>{ const d = clone(c), fx = plan(learn), lb = {}, ls = {};
      Object.keys(c.levelBonus || {}).forEach(Lv=>{ if(+Lv <= lo || +Lv > 10) lb[Lv] = clone(c.levelBonus[Lv]); });
      Object.keys(c.levelSkills || {}).forEach(Lv=>{ if(+Lv <= lo){ const o = Object.assign({}, c.levelSkills[Lv]); learnt.forEach(k=>{ delete o[k]; }); if(Object.keys(o).length) ls[Lv] = o; } });
      if(d.effects) learnt.forEach(k=>{ delete d.effects[k]; });
      learnt.forEach(k=>{ const Ln = String(learn[k]); ls[Ln] = Object.assign(ls[Ln] || {}, {[k]: fx[learn[k]][k]}); });
      for(let Lv = lo + 1; Lv <= 10; Lv++){ const o = {}, sk = {}; if(st){ const da = st[Lv].a - st[Lv - 1].a, dh = st[Lv].h - st[Lv - 1].h; if(da) o.attack = da; if(dh) o.health = dh; }
        Object.keys(fx[Lv]).forEach(k=>{ if(!learnt.includes(k) || learn[k] !== Lv) sk[k] = fx[Lv][k]; }); if(Object.keys(sk).length) o.skills = sk; if(Object.keys(o).length) lb[String(Lv)] = o; }
      const sorted = {}; Object.keys(lb).sort((a, b)=> a - b).forEach(Lv=>{ sorted[Lv] = lb[Lv]; }); d.levelBonus = sorted;
      if(Object.keys(ls).length) d.levelSkills = ls; else delete d.levelSkills; return d; };
    // stats: the nearest pair to the N-shaped curve at each level, inside both caps, never down, never past Level 10
    const stats = learn=>{ const d0 = make(learn, null), N1 = H.constsAt(d0, lo, from).N, N10 = H.constsAt(d0, 10, from).N, st = {[lo]: s1};
      for(let Lv = lo + 1; Lv < 10; Lv++){ const k = H.constsAt(d0, Lv, from), w = Math.max(0, Math.min(1, (k.N - N1) / Math.max(1e-9, N10 - N1))), p = st[Lv - 1];
        const ea = s1.a + (s10.a - s1.a) * w, eh = s1.h + (s10.h - s1.h) * w; let best = null;
        for(let A = p.a; A <= s10.a; A++) for(let Hh = p.h; Hh <= s10.h; Hh++){ if(!H.caps(k, A, Hh).ok) continue; const sc = 3 * Math.abs(A - ea) + Math.abs(Hh - eh); if(!best || sc < best.sc - 1e-9) best = {a: A, h: Hh, sc}; }
        if(!best) return {fail: Lv}; st[Lv] = {a: best.a, h: best.h}; }
      st[10] = s10; return {st}; };
    const learn = {}; learnt.forEach((k, i)=>{ learn[k] = ['hatchling', 'regen'].includes(k) ? lo : slots0[Math.min(i, slots0.length - 1)]; });
    let got = stats(learn), guard = 0;
    while(got.fail && guard++ < 40){ const late = learnt.filter(k=> learn[k] <= got.fail && learn[k] < 9 && !['hatchling', 'regen'].includes(k)).sort((a, b)=> learn[b] - learn[a])[0]; if(!late) break; learn[late]++; got = stats(learn); }
    if(got.fail){ warn.push('Level ' + got.fail + ' breaks a cap at every stat pair: not filled'); tables.push({id, warn}); return; }
    const d = make(learn, got.st), rows = [];
    for(let Lv = from; Lv <= 10; Lv++){ const rd = H.readAt(d, Lv, from), s = statsAt(d, Lv, from), fx = BB.XP(H.fxAt(d, Lv, from)) || {}, prev = Lv > from ? BB.XP(H.fxAt(d, Lv - 1, from)) || {} : {};
      const ch = Object.keys(fx).filter(k=> Lv === from || JSON.stringify(fx[k]) !== JSON.stringify(prev[k])).map(k=> fx[k] === true ? k : k + ' ' + JSON.stringify(fx[k]));
      rows.push({L: Lv, stats: s.a + '/' + s.h, skills: ch.join(', '), use: Math.round(rd.u1 * 100) + '%' + (rd.ok ? '' : '!')}); }
    rows.filter(x=> x.use.endsWith('!')).forEach(x=> warn.push('Level ' + x.L + ' is over a cap (' + x.use + ')' + (x.L === 10 ? ': the given Level 10 form breaks the budget' : '')));
    const e10b = BB.XP(H.fxAt(d, 10, from)) || {}, s10b = statsAt(d, 10, from);
    if(s10b.a !== s10.a || s10b.h !== s10.h || Object.keys(e10).some(k=> JSON.stringify(e10b[k]) !== JSON.stringify(e10[k]))) warn.push('Level 10 does not match the given form');
    tables.push({id, name: c.name, from, learn, rows, warn});
    const keys = ['effects', 'levelSkills', 'levelBonus'], fromF = {}, toF = {};
    keys.forEach(k=>{ const a = c[k] === undefined ? null : c[k], b = d[k] === undefined ? null : d[k]; if(JSON.stringify(a) !== JSON.stringify(b)){ fromF[k] = a; toF[k] = b; } });
    if(Object.keys(toF).length) fixes.push({id, pkg: 'LVLFILL1', from: fromF, to: toF, note: 'Levels ' + (lo + 1) + '-9 filled from its Level 1 (' + s1.a + '/' + s1.h + ') and Level 10 (' + s10.a + '/' + s10.h + ') forms: ' + rows.map(x=> 'L' + x.L + ' ' + x.stats + ' ' + x.use).join(', ') + '.'});
  });
  tables.forEach(t=>{ console.log(`LVLFILL1 ${t.id}${t.learn ? ' learnt ' + JSON.stringify(t.learn) : ''}${t.warn.length ? ' WARN ' + t.warn.join('; ') : ''}`); (t.rows || []).forEach(x=> console.log(`  L${x.L}  ${x.stats.padEnd(6)} ${x.use.padStart(5)}  ${x.skills}`)); });
  if(!DRY){ fs.mkdirSync(path.dirname(OUT), {recursive: true}); fs.writeFileSync(OUT, JSON.stringify({_about: 'LVLFILL1 (2026-12-03, owner 15:18): tools/budget3/fit_2026_12_03.js --fill ' + ids.join(',') + (L10J ? ' --l10 ' + JSON.stringify(L10J) : '') + '; apply with tools/budget3/apply_2026_12_03.js <this file>', tables, cards: fixes}, null, 1) + '\n'); console.log('-> ' + path.relative(L.ROOT, OUT)); }
}
if(SHAPE) shapeMain();
