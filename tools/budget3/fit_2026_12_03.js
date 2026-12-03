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
