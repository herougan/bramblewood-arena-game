#!/usr/bin/env node
// 2026-12-03 (package BUDGET3): the price check of every skill on the Maps 0-50 creatures in play, and the record
// docs/balance/budget3-2026-12-03.md (counts before / after, the price fixes, each re-fit card before and after, the flags).
//   node tools/budget3/record_2026_12_03.js      reads docs/balance/budget3/{before,after-prices,after}-2026-12-03.json and fixes-2026-12-03.json
// Price check: each skill key, trigger pair and context part the budget prices on those cards at Levels 0-10 (tools/skill_costs.js cardS
// parts), with its carriers and its price's standing (theoretical / no measure on its row / a 4-round or reasoning estimate), and BUDGET3's
// call for the indirect ones (resources, team buffs, triggers): CALLS below. Output also docs/balance/budget3/price-check-2026-12-03.json.
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path'), L = require('./lib_2026_12_03.js');
const ctx = L.load(), cards = L.J('canonical/cards.json'), by = Object.fromEntries(cards.map(c=> [c.id, c]));
const B = n=> L.J('docs/balance/budget3/' + n + '-2026-12-03.json'), before = B('before'), mid = B('after-prices'), after = B('after'), fix = B('fixes'), afterB = (()=>{ try{ return B('after-b'); }catch(e){ return null; } })(); // BUDGET3b (owner 07:41 on BUDGET3-1)
const SK = Object.fromEntries(ctx.table.skills.map(s=> [s.id, s]));
// BUDGET3's call on each indirect (tertiary) price: fixed here from a decided measure, kept (measured in context), bench (the RESBENCH method
// applies but was not run: no sims in this package), method (a new price method is needed). Keys: skill ids or 'T on>do[:resource]'.
const CALLS = {
  'delivery': ['fixed', 'RB3-1 a: 2.5 x N^0.26 (RESBENCH3 in context), was 5.25 x N^0.456 (theoretical)'],
  'forestry': ['fixed', 'RB3-2 a: 3 (RESBENCH3 2.54), was 6.65 (estimate)'],
  'herbalist': ['fixed', 'RB3-3 a: 1.0 (RESBENCH3 0.99), was 0.23'],
  'corrode': ['fixed', 'ROADFIX2-1 a: 1.64 x N^0.8 (ENG16 reading), was 2.9 x N^0.407'],
  'T onAttack>gain:lumber': ['fixed', 'RES1-1 a: 3.0 a Lumber (pair x2.22), was 1.35'],
  'T onAttacked>gain:lumber': ['fixed', 'RES1-2 a: 3.5 a Lumber (pair x1.84), was 1.9'],
  'nursing': ['kept', 'RESBENCH3 3.56 against 2.91 (under 1 point; no decision)'],
  'inspiring': ['kept', 'RESBENCH3 3.97 / 6.16 against 3.96 / 5.9'],
  'T onSpawn>gain:lumber': ['kept', 'lumberGainS from its own bramble-15 measures (DEC1)'],
  'T onKill>gain:lumber': ['kept', 'pair measured (SKILL2, x0.86)'],
  'T onSpawn>drawCard': ['kept', 'pair measured (SKILL2, x0.6)'], 'T onAttack>drawCard': ['kept', 'pair measured (SKMPRICE, x0.78)'],
  'T onReady>grant': ['kept', 'Rivergate Quartermaster, On Ready: all allies Armor 1 (for good, not until end of turn): table price, RB3-4 a (the once form keeps the table)'],
  'deliveryRes': ['bench', 'Stone / Metal / Pearl deliveries: an offset by reasoning (-1.56), never measured; Pearl reads low'],
  'T onHealed>gain:lumber': ['bench', 'trigger x action price, no measure'], 'T onPitch>gain:lumber': ['bench', 'trigger x action price, no measure'],
  'T onKill>gain:metal': ['bench', 'shares the Lumber pair (x0.86); Metal gains read 0 elsewhere'],
  'T onDeath>drawCard': ['bench', 'trigger x action price, no measure'], 'T perTurn>forgeWeapon': ['bench', 'trigger x action price, no measure'],
  'T onReady>shield': ['bench', 'all allies Shield 2 On Ready (Amber Cicada, Level 5): table price, no measure'],
  'T onReady>buffAll': ['bench', 'all allies +1/+1 On Ready (Sunspire Chorister): table price, no measure'],
  'plunder': ['bench', 'estimate (a fifth of Pickpocket)'], 'tribute': ['bench', 'estimate (half a Lumber income)'], 'coppice': ['bench', '4-round estimate'],
  'masonry': ['bench', 'estimate'], 'hoard': ['bench', 'by reasoning per resource'], 'foraging': ['kept', 'Foraging 1 measured'],
  'electricity': ['method', 'SKW3-1 a (+2 Electricity, +3 a shock swing against Wet foes on Tide / Rain maps 2, 4, 9, 10) needs a per-map context term the table does not have'],
};
const keyOf = (p, f)=> p[0] === 'trigger' ? null : p[1];
const uses = {}; const add = (k, id)=>{ (uses[k] = uses[k] || new Set()).add(id); };
const scope = after.rows.filter(r=> r.scope === 'm0-50').map(r=> r.id);
scope.forEach(id=>{ const c = by[id], from = ctx.G.cardBaseLevel(ctx.LB.CARD_DEFS_BASELINE[id] || c);
  for(let Lv = Math.min(from, 1); Lv <= 10; Lv++){ const f = ctx.T.formAt(ctx.BB.SPL ? ctx.BB.SPL.expandDef(c) : c, Lv, from), s = ctx.T.cardS(f.effects, f);
    s.parts.forEach(p=>{ const k = keyOf(p); if(k && p[0] !== 'combo') add(k, id); });
    (f.effects.triggers || []).forEach(t=> add('T ' + t.on + '>' + t.do + (t.resource ? ':' + t.resource : ''), id)); } });
const standing = k=>{ if(k.startsWith('T ')) return ''; const s = SK[k]; if(!s) return 'priced in its skill';
  const f = []; if(s.theoretical) f.push('theoretical'); if(s.measuredS == null) f.push('no measure on its row');
  if(/estimate|not measured|by logic|by reasoning|4-round rule/i.test((s.note || '') + ' ' + (s.measuredWhy || '')) && s.measuredS == null) f.push('estimate'); return f.join(', '); };
const price = k=>{ if(k.startsWith('T ')) return ''; const s = SK[k]; return s ? s.value + (s.scale === 'n' ? ' a point' : s.scale === 'half' ? ' (half)' : '') + (s.pow != null ? ' ^' + s.pow : '') : ''; };
const audit = Object.keys(uses).sort().map(k=> ({key: k, carriers: uses[k].size, price: price(k), standing: standing(k), call: CALLS[k] ? CALLS[k][0] : '', why: CALLS[k] ? CALLS[k][1] : ''}));
fs.writeFileSync(path.join(L.ROOT, 'docs/balance/budget3/price-check-2026-12-03.json'), JSON.stringify({tool: 'tools/budget3/record_2026_12_03.js', scope: 'Maps 0-50 creatures in play, Levels 0-10', rows: audit}, null, 1) + '\n');

// ---- the record
const cnt = m=> m.counts, line = (k, m)=>{ const c = cnt(m)[k] || {all: 0, over: 0, band: 0, under: 0}; return `${c.all} | ${c.over} | ${c.band} | ${c.under}`; };
const R = rs=> Object.fromEntries(rs.rows.map(r=> [r.id, r])), Rb = R(before), Rm = R(mid), Ra = R(after);
const pairWas = {'onAttack>gain': 'On Attack 1.35 x Gain (x1)', 'onAttacked>gain': 'On Attacked 1.9 x Gain (x1)'};
const pct = r=> r.rows.map(x=> (x.L === 'start' ? 'L0' : 'L' + x.L) + ' ' + Math.round(x.u1 * 100) + (x.u2 > 1 ? '/c2 ' + Math.round(x.u2 * 100) : '') + '%').join(', ');
const out = [];
out.push('# BUDGET3: budget pass, Maps 0-50 (2026-12-03)', '');
out.push('Owner 2026-12-03 00:56: "Balance: have you dont card rebalancing?" and then "Budget pass now (Recommended)": over- and under-budget cards back into band, each card\'s skills and flavour kept; road simulation tuning waits for his playtest.', '');
out.push('**Band** (the one `tests/budget2-2026-10-31.js`, `tools/skill_costs.js` wellUnder and the refit tools use): inside both caps and cap 1 above 60% of N, read with `tools/skill_costs.js` `budgetAt` at Levels 1, 3 and 10 from the card\'s base level, plus Level 0 (printed stats at N(0)) for base-0 cards. No simulations ran in this package.', '');
out.push('## Counts', '', 'Maps 0-50 = creatures in play whose first map (`cardObtainMap`) is 0-50: main and side maps, starters, faction cards, rewards. Out of play = on no list (`isOutOfPlay`). Not creatures = equipment and eggs (their own pricing), counted apart.', '');
out.push('| Scope | Cards | Over | In band | Under |', '|---|---:|---:|---:|---:|');
out.push(`| Maps 0-50, before | ${line('m0-50', before)} |`, `| Maps 0-50, after the price fixes | ${line('m0-50', mid)} |`, `| Maps 0-50, after the re-fit | ${line('m0-50', after)} |`);
if(afterB) out.push(`| Maps 0-50, after BUDGET3b (the owner cards) | ${line('m0-50', afterB)} |`);
out.push(`| Maps 51+ (counts only, no edits) | ${line('m51+', after)} |`, `| Out of play (counts only, no edits) | ${line('unplaced', after)} |`, `| Not creatures, Maps 0-50 | ${line('notCreature:m0-50', after)} |`, '');
out.push(`Under 80% of N at any of the levels (inside the caps; not the band's floor, for comparison with the 12-03 quick count): ${before.under80} before, ${after.under80} after (the Delivery / Forestry carriers dropped to 63-80% when those prices fell).`, '');
out.push('The quick count of 12-03 (143 over of 943) took every measured card. 129 of the over cards are out of play (on no map list): Spectral Tarsier, Night Monkey Lookout, Bullet Ant Sentry, Toucan Courier, Hooded Pitohui, Slow Loris, Nightgrazer Tapir and Aye-aye Prowler among them. They are not edited here.', '');
out.push('## Price fixes (decided measures applied)', '', '| Price | Before | After | Source |', '|---|---|---|---|');
fix.prices.forEach(p=>{ const was = p.table === 'pairs' ? pairWas[p.id] || 'x1' : (()=>{ const s = SK[p.id], w = s.budget3Was || {}; return (w.value != null ? w.value : s.value) + (w.pow != null ? ' ^' + w.pow : ''); })();
  const now = p.table === 'pairs' ? 'pair x' + p.set.mult : p.set.value + (p.set.pow != null ? ' ^' + p.set.pow : (SK[p.id].pow != null ? ' ^' + SK[p.id].pow : ''));
  out.push(`| ${p.table === 'pairs' ? p.id : p.id} | ${was} | ${now} | ${p.why.replace(/\|/g, '/')} |`); });
out.push('', 'Cards whose use moved with these prices (Maps 0-50; use at each level before -> after the prices):', '');
out.push('| Card | Before | After the prices | Status |', '|---|---|---|---|');
Object.keys(Rm).filter(id=> Rm[id].scope === 'm0-50' && Rb[id] && Rm[id].rows.some((x, i)=> Math.abs(x.u1 - Rb[id].rows[i].u1) > 0.001)).forEach(id=> out.push(`| ${id} | ${pct(Rb[id])} | ${pct(Rm[id])} | ${Rb[id].status} -> ${Rm[id].status}${Rm[id].owner ? ' (owner card)' : ''} |`));
out.push('', '## Price check: the indirect prices on Maps 0-50 cards', '', 'Every resource, team-buff and trigger price the budget charges on these cards (`docs/balance/budget3/price-check-2026-12-03.json` lists all skills). fixed = set here; kept = measured in context already; bench = the RESBENCH method applies but has not been run; method = needs a new price method.', '');
out.push('| Price | Carriers | Call | Note |', '|---|---:|---|---|');
audit.filter(a=> a.call).sort((x, y)=> ['fixed', 'kept', 'bench', 'method'].indexOf(x.call) - ['fixed', 'kept', 'bench', 'method'].indexOf(y.call) || y.carriers - x.carriers).forEach(a=> out.push(`| ${a.key.replace(/^T /, '')} | ${a.carriers} | ${a.call} | ${a.why} |`));
// the rows still marked theoretical / estimate, sorted by what their price really rests on (their notes): a 1,000-fight SKMPRICE / BAL32
// reading on the row, a re-estimate from such a reading after a rule change (SKILLS3-B tokens), a price set by another mechanism, or none
const GROUPS = {measured: ['brittle', 'encore', 'fortify', 'paralysisPowder', 'parasite', 'poisonBarbs', 'poisonPowder', 'pulverise', 'sleepPowder', 'detonate'],
  reestimated: ['rend', 'embolden', 'enfeeble', 'harden'], elsewhere: ['offspring', 'hoardRes', 'arrowBramble', 'carnage', 'throng']};
const est = audit.filter(a=> !a.call && /theoretical|estimate/.test(a.standing)), grp = g=> est.filter(a=> g === 'none' ? !Object.values(GROUPS).some(l=> l.includes(a.key)) : GROUPS[g].includes(a.key)).map(a=> a.key + ' (' + a.carriers + ')').join(', ') || '-';
out.push('', 'Other rows on these cards still marked theoretical or estimate (combat skills; their method is the pipeline measure, not run here):', '',
  `- No measure at all (4-round rule or reasoning): ${grp('none')}.`, `- Re-estimated from a 1,000-fight reading after the SKILLS3-B token rules: ${grp('reestimated')}.`,
  `- Measured at 1,000 fights (SKMPRICE / BAL32; the row's flag is stale): ${grp('measured')}.`, `- Priced by another mechanism (body multiplier, a parameter, a modifier, measured threshold uptime): ${grp('elsewhere')}.`, '');
out.push('## Re-fit cards', '', 'Attack, Health and the levelBonus steps only; every skill and its level of learning kept; no skill parameter changed. The fit is BUDGET2\'s rule (smallest relative change, theme shape kept) extended to the level table (`tools/budget3/fit_2026_12_03.js`).', '');
out.push('| Card | Map | Was | Stats | Use before | Use after | Change |', '|---|---:|---|---|---|---|---|');
const refitRow = f=>{ const lbs = f.to.levelBonus ? 'levelBonus ' + f.note.split('; levelBonus ')[1].replace(' (skills and their levels kept).', '') : ''; out.push(`| ${f.id} | ${f.map} | ${f.status} | ${f.from.attack}/${f.from.health} -> ${f.to.attack}/${f.to.health} | ${f.before} | ${f.after} | ${lbs || 'printed stats'} |`); };
fix.cards.filter(f=> !f.pkg).forEach(refitRow);
out.push('', '## Flagged, not moved in BUDGET3', '', 'Owner cards (`tools/pipeline/config.json` refit.ownerCards) and cards whose owner live edit set the stats they hold. Why the budget reads them out of band:', '');
out.push('| Card | Status | Why |', '|---|---|---|'); (fix.flags || []).forEach(f=> out.push(`| ${f.id} | ${f.status} | ${f.why.replace(/\|/g, '/')} |`));
// a cap broken at a level between 1 and 10 other than the three measured (tests/lvl10-2026-11-18.js check 2 reads every level)
const midBreaks = scope.map(id=>{ const c = by[id], from = ctx.G.cardBaseLevel(ctx.LB.CARD_DEFS_BASELINE[id] || c), bad = [];
  for(let Lv = Math.max(2, from + 1); Lv <= 10; Lv++){ if(L.LEVELS.includes(Lv)) continue; const b = ctx.T.budgetAt(c, Lv, from); if(!b.ok) bad.push('L' + Lv + ' ' + Math.round(b.x1 / b.N * 1000) / 10 + '%'); }
  return bad.length ? {id, bad, owner: L.owned(ctx, c), road: L.roadLift(ctx, c)} : null; }).filter(Boolean);
out.push('', `Caps broken at another level now (2, 4-9; the band is read at 1, 3 and 10): ${midBreaks.map(m=> m.id + (m.owner ? ' (owner card)' : m.road ? ' (road lift)' : '') + ' ' + m.bad.join(', ')).join('; ') || 'none'}.`);
if(afterB){ const b3 = fix.cards.filter(f=> f.pkg === 'BUDGET3b');
  out.push('', '## BUDGET3b: the owner cards (2026-12-03)', '', 'Owner 07:41 on BUDGET3-1: "Decision for 11 cards: a." (Claude trims or lifts each with the smallest stat change, skills kept). The same fit, with the shape read as the card\'s own Attack : Health ratio (ATKHP1: existing cards keep their current shape): Levels 1 and 10 stay within a factor of 1.5 of their old ratio, so Peak Condor is 1/3 (0.33 against 0.4), not 2/2 or 1/5. Every level 1-10 inside both caps (Forager Ant was over at Level 7 only). Fungal Colossus (not an owner card) takes one level-table step: its On Death token is Bramble Sprout, and the token-growth price (LVL11) reads the token\'s stats, so the Sprout\'s trim (1/5 -> 1/4) put the Colossus 0.03 over at Level 8.', '');
  out.push(`Maps 0-50: ${line('m0-50', after).split(' | ').slice(1).join(' / ')} (over / in band / under) -> ${line('m0-50', afterB).split(' | ').slice(1).join(' / ')}.`, '');
  out.push('| Card | Map | Was | Stats | Use before | Use after | Change |', '|---|---:|---|---|---|---|---|'); b3.forEach(refitRow);
  ((fix.flagsBy || {}).BUDGET3b || []).forEach(f=> out.push('', `Not fitted: ${f.id} (${f.status}), ${f.why}. Its On Attack Bee Swarmling grows with the drone's level (LVL11): 5.4 at Level 1, 6.75 at 4, 12.15 from 7; even 1/2 with no level growth breaks cap 1 at Level 7, so only a skill change (or a review of the token-growth price) fits it.`)); }
out.push('', '## Data and tools', '', '- `docs/balance/budget3/fixes-2026-12-03.json`: the fix list (prices, cards, flags); `node tools/budget3/apply_2026_12_03.js [--dry]` applies it (re-runs skip what is set).',
  '- `node tools/budget3/measure_2026_12_03.js --out <file>`: the counts; `before-`, `after-prices-` and `after-2026-12-03.json` are its outputs.', '- `node tools/budget3/fit_2026_12_03.js [--dry]`: the fits and flags; `node tools/budget3/record_2026_12_03.js`: the price check and this record.', '');
fs.writeFileSync(path.join(L.ROOT, 'docs/balance/budget3-2026-12-03.md'), out.join('\n'));
console.log(`BUDGET3 record: ${audit.length} priced keys on ${scope.length} Maps 0-50 creatures (${audit.filter(a=> a.call === 'fixed').length} fixed, ${audit.filter(a=> a.call === 'bench').length} need a bench, ${audit.filter(a=> a.call === 'method').length} a new method; ${est.length} other rows marked estimate, ${grp('none').split(', ').length} with no measure) -> docs/balance/budget3-2026-12-03.md`);
