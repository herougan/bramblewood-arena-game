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
const fs = require('fs'), path = require('path'), L = require('./lib_2026_12_03.js');
const args = process.argv.slice(2), DRY = args.includes('--dry'), ONLY = args.includes('--card') ? args[args.indexOf('--card') + 1] : null;
const FIX = path.join(L.ROOT, 'docs', 'balance', 'budget3', 'fixes-2026-12-03.json');
const ctx = L.load(), cards = L.J('canonical/cards.json'), by = Object.fromEntries(cards.map(c=> [c.id, c]));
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
const RATIO = args.includes('--ratio'), RATIO_TOL = Math.log(1.5) + 1e-9;
const lrat = (a, h, a0, h0)=> a0 > 0 && h0 > 0 && a > 0 && h > 0 ? Math.abs(Math.log((a / h) / (a0 / h0))) : 0;
const OWNER_OK = new Set(args.includes('--owner-ok') ? args[args.indexOf('--owner-ok') + 1].split(',') : []);
const SHAPE = args.includes('--shape'); // SHAPE1 (2026-12-03): the reshape pass at the end of this file; the BUDGET3 fit below runs without it
if(!SHAPE){
const midOver = r=>{ const c = by[r.id]; for(let Lv = Math.max(1, r.from); Lv <= 10; Lv++) if(!ctx.T.budgetAt(c, Lv, r.from).ok) return true; return false; };
const rows = L.measure(ctx, cards).filter(r=> r.scope === 'm0-50' && (!ONLY || r.id === ONLY)).filter(r=> r.status !== 'band' || (OWNER_OK.has(r.id) && midOver(r) && (r.status = 'over')));
const fixes = [], flags = [];
rows.forEach(r=>{ const c = by[r.id], ose = ownerStatEdit(c);
  if(ctx.OWNER.has(c.id) && !OWNER_OK.has(c.id)){ flags.push({id: c.id, status: r.status, kind: 'owner', why: 'owner card (config refit.ownerCards): ' + why(c, r)}); return; }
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
if(!DRY && !ONLY){ const fx = L.J('docs/balance/budget3/fixes-2026-12-03.json'), mine = new Set(fixes.map(f=> f.id)); fx.cards = (fx.cards || []).filter(f=> !mine.has(f.id)).concat(fixes); if(TAG) (fx.flagsBy = fx.flagsBy || {})[TAG] = flags; else fx.flags = flags; fs.writeFileSync(FIX, JSON.stringify(fx, null, 1) + '\n'); console.log('-> docs/balance/budget3/fixes-2026-12-03.json'); }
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
      const later = (A, H)=> K.slice(i + 1).every(kk=> caps(kk, A, H).ok);
      const tryAll = stepOk=>{ let best = null;
        const As = tgt.fixA ? [tgt.fixA[i]] : prev ? [prev.A, prev.A + 1, prev.A + 2, prev.A + 3] : Array.from({length: Math.max(1, Math.ceil(k.N / 3))}, (_, j)=> j + 1);
        As.forEach(A=>{ const h0 = prev ? prev.H : 1, h1 = prev ? prev.H + 14 : Math.ceil(k.N) + 2;
          for(let H = h0; H <= h1; H++){ if(prev && !stepOk && (A !== prev.A || H !== prev.H)) continue;
            const c = caps(k, A, H); if(!c.ok || (bandLv(Lv, from) && c.u <= L.FLOOR + 0.004) || !later(A, H)) continue;
            const q = A > 0 && !tgt.fixA ? H / A : null, out_ = q == null ? 0 : Math.max(0, Math.log(q / tgt.hi), Math.log(tgt.lo / q)), dt = q == null ? 0 : Math.abs(Math.log(q / rT));
            const sc = 6 * out_ + 0.4 * dt + 6 * Math.abs(c.u - uT) + (prev ? 0.02 * ((A - prev.A) + (H - prev.H)) : 0);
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
      const W = newLine(V, from, lad); if(!W || JSON.stringify(W) === JSON.stringify(V)) return;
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
if(SHAPE) shapeMain();
