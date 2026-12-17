'use strict';
// 2026-12-03 (package BUDGET3, owner 12-03 00:56 "Budget pass now (Recommended)"): the budget pass's shared reading. Which cards are in scope
// (in play, first map 0-50 by the game's cardObtainMap; Maps 51+ and out-of-play cards counted apart), and each card's use at Levels 1, 3 and
// 10 (tools/skill_costs.js budgetAt from the card's own base level, arena_app.js cardBaseLevel), plus its start level (Level 0 for starters and
// babies: tests/budget2 checks T.budget at the start level too). The band is the one the budget tests and tools use: inside both caps and cap 1
// above 60% of N (tests/budget2-2026-10-31.js `b.ok && b.x1 > 0.6 * b.N`; tools/skill_costs.js wellUnder; tools/skill2_refit WELL_UNDER).
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const LEVELS = [1, 3, 10], FLOOR = 0.6;
const J = rel=> JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
function load(costsOverride){
  const SC = require(path.join(ROOT, 'tools', 'skill_costs.js'));
  const table = costsOverride || J('canonical/skill-costs.json'), T = SC.make(table);
  const LB = require(path.join(ROOT, 'tools', 'lib_bramble.js')), G = LB.G, lmp = require(path.join(ROOT, 'tools', 'lib_map_pools.js'));
  const cfg = J('tools/pipeline/config.json'), OWNER = new Set(cfg.refit.ownerCards);
  const ROAD = new Set((cfg.refit.roadLifts || []).map(l=> l.card)); // 2026-12-18 (BALROAD16-4): road lifts (refit.roadLifts), held like owner cards but flagged as road lifts, not the owner's
  const OWNER_RE = /owner'?s? (live )?edit|owner live edit/i; // tools/lvl10/gen_2026_11_18.js isOwner
  const BB = require(path.join(ROOT, 'bramblewood-budget.js'));
  return {SC, T, table, LB, G, lmp, OWNER, OWNER_RE, ROAD, BB};
}
function scopeOf(ctx, c){
  const d = ctx.LB.CARD_DEFS_BASELINE[c.id]; if(!d) return 'nodef';
  if(ctx.lmp.isOutOfPlay(ctx.G, d)) return 'unplaced';
  return ctx.G.cardObtainMap(d) <= 50 ? 'm0-50' : 'm51+';
}
const r3 = v=> Math.round(v * 1000) / 1000;
// one level's reading: cap 1 use (x1 / N), cap 2 use (x2 / N2), inside both caps, inside the band
function at(ctx, c, L, from){ const b = L === 'start' ? ctx.T.budgetAt(c, 0, 0) /* 2026-12-03 (FIXC2): a base-0 card is checked at Level 0 (N(0), its Level 0 skills), as tests/budget2 and tut2 do; was T.budget(c), which read it at Level 1 */ : ctx.T.budgetAt(c, L, from);
  return {L, x1: b.x1, N: b.N, x2: b.x2, N2: b.N2, u1: r3(b.x1 / b.N), u2: r3(b.x2 / b.N2), ok: b.ok, band: b.ok && b.x1 > FLOOR * b.N, S: b.S, missing: b.missing}; }
function reading(ctx, c){
  const d = ctx.LB.CARD_DEFS_BASELINE[c.id] || c, from = ctx.G.cardBaseLevel(d), rows = LEVELS.map(L=> at(ctx, c, L, from));
  if(from === 0) rows.unshift(at(ctx, c, 'start', from)); // Level 0 printed stats at N(0)
  const over = rows.filter(r=> !r.ok).map(r=> r.L), under = rows.filter(r=> r.ok && !r.band).map(r=> r.L);
  return {id: c.id, from, rows, over, under, status: over.length ? 'over' : under.length ? 'under' : 'band'};
}
// a creature that levels to 10 with stats (tools/lvl10/gen_2026_11_18.js eligible): equipment (its own durability price), eggs, spells, castles,
// hazards, fields and world bosses are counted apart and never re-fit here
function creature(c){ return !c.token && !c.test && !c.pool && !c.hallOfFame && !c.worldBoss && !c.hazard && !c.field && !c.equip && !c.spell && !c.cardType && !c.eggKind && !c.hatchInto
  && c.id !== 'hero' && !c.isCastle && !(c.archetypes || []).includes('Castle') && typeof c.attack === 'number' && typeof c.health === 'number' && (c.attack > 0 || c.health > 0); }
function owned(ctx, c){ return ctx.OWNER.has(c.id) || ctx.OWNER_RE.test(c.creatorNote || ''); }
function roadLift(ctx, c){ return !!(ctx.ROAD && ctx.ROAD.has(c.id)); } // 2026-12-18 (BALROAD16-4): a card lifted above N on purpose for its road map
function measure(ctx, cards){
  const SCm = ctx.SC.measured, out = [];
  cards.filter(c=> SCm(c) && c.health != null).forEach(c=>{ let scope = scopeOf(ctx, c); if(!creature(c)) scope = 'notCreature:' + scope; const r = reading(ctx, c); r.scope = scope; r.owner = owned(ctx, c); r.road = roadLift(ctx, c); r.map = ctx.LB.CARD_DEFS_BASELINE[c.id] ? ctx.G.cardObtainMap(ctx.LB.CARD_DEFS_BASELINE[c.id]) : null; out.push(r); });
  return out;
}
function counts(rows){ const o = {}; rows.forEach(r=>{ const s = o[r.scope] = o[r.scope] || {all: 0, over: 0, band: 0, under: 0}; s.all++; s[r.status]++; }); return o; }
module.exports = {ROOT, LEVELS, FLOOR, J, load, scopeOf, reading, measure, counts, owned, roadLift, at, creature};
