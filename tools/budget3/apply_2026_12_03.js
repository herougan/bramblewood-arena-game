#!/usr/bin/env node
// 2026-12-03 (package BUDGET3, owner 12-03 00:56 "Budget pass now (Recommended)": over- and under-budget cards back into band, skills and
// flavour kept): applies a BUDGET3 fix list to canonical/skill-costs.json (prices) and canonical/cards.json (card stats / level tables).
//   node tools/budget3/apply_2026_12_03.js [fixes.json] [--dry]      default docs/balance/budget3/fixes-2026-12-03.json
//   SHAPE1 (2026-12-03): node tools/budget3/apply_2026_12_03.js docs/balance/shape1/fixes[-rest]-2026-12-03.json (cards only; effects, levelSkills too)
//   BUFF1 / LVLFILL1 (2026-12-03): docs/balance/buff1/fixes-2026-12-03.json, docs/balance/buff1/fill[-T]-2026-12-03.json (cards only)
// Fix list: {prices: [{table: 'skills' | 'pairs', id, set: {field: value}, why}], cards: [{id, from: {...}, to: {...}, why}]}.
//   A price entry keeps the fields it replaces in budget3Was and its reason in budget3 (a re-run that finds the price already set skips it).
//   A card entry names only the fields it changes (attack, health, levelBonus, effects ...); it is written when the card still holds `from`,
//   skipped when it holds `to` already, and reported as a conflict otherwise (someone edited the card since the list was made). A written card
//   gets a dated "BUDGET3 re-fit" line at the end of its creatorNote.
// Formats kept: cards.json as Python's json.dumps(indent 2, ASCII); skill-costs.json one entry a line (tools/skill2_apply_2026_10_31.js writeSkills).
'use strict';
require('../lib/gzfs.js'); // 2026-12-25 (TESTDEBT7): docs/balance measures may be .gz
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const args = process.argv.slice(2), DRY = args.includes('--dry');
const FIX = path.resolve(args.find(a=> !a.startsWith('--')) || path.join(ROOT, 'docs', 'balance', 'budget3', 'fixes-2026-12-03.json'));
const CARDS = path.join(ROOT, 'canonical', 'cards.json'), COSTS = path.join(ROOT, 'canonical', 'skill-costs.json');
const fix = JSON.parse(fs.readFileSync(FIX, 'utf8')), same = (a, b)=> JSON.stringify(a) === JSON.stringify(b);
const asciiJson = o=> JSON.stringify(o, null, 2).replace(/[\u0080-￿]/g, c=> '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')) + '\n';
const STAMP = '2026-12-03 (package BUDGET3, owner 12-03 00:56 "Budget pass now")';

// ---- prices
function applyPrices(list){
  let text = fs.readFileSync(COSTS, 'utf8'); const table = JSON.parse(text), lines = text.split('\n'), out = {set: [], kept: []};
  (list || []).forEach(p=>{
    if(p.table === 'skills'){
      const i0 = lines.findIndex(l=> /^ "skills": \[/.test(l)); let at = -1, e = null;
      for(let i = i0 + 1; i < lines.length && !/^ \]/.test(lines[i]); i++){ const m = /^  (\{.*\})(,?)$/.exec(lines[i]); if(!m) continue; const o = JSON.parse(m[1]); if(o.id === p.id){ at = i; e = o; break; } }
      if(at < 0) throw new Error('no skill row ' + p.id);
      if(Object.keys(p.set).every(k=> same(e[k], p.set[k]))){ out.kept.push(p.id); return; }
      const was = {}; Object.keys(p.set).forEach(k=>{ was[k] = e[k] === undefined ? null : e[k]; }); if(!e.budget3Was) e.budget3Was = was;
      Object.keys(p.set).forEach(k=>{ if(p.set[k] === null) delete e[k]; else e[k] = p.set[k]; }); e.budget3 = STAMP + ': ' + p.why;
      lines[at] = '  ' + JSON.stringify(e) + (lines[at].endsWith(',') ? ',' : ''); out.set.push(p.id);
    } else if(p.table === 'pairs'){
      const pi = lines.findIndex(l=> /^ "pairs": /.test(l)), P = Object.assign({}, table.pairs || {}), cur = P[p.id] || {};
      if(Object.keys(p.set).every(k=> same(cur[k], p.set[k]))){ out.kept.push(p.id); return; }
      const e = Object.assign({}, cur), was = {}; Object.keys(p.set).forEach(k=>{ was[k] = cur[k] === undefined ? null : cur[k]; }); if(!e.budget3Was) e.budget3Was = was;
      Object.assign(e, p.set); e.budget3 = STAMP + ': ' + p.why; P[p.id] = e; table.pairs = P; lines[pi] = ' "pairs": ' + JSON.stringify(P) + ','; out.set.push(p.id);
    } else throw new Error('unknown price table ' + p.table);
  });
  text = lines.join('\n'); JSON.parse(text); if(!DRY && out.set.length) fs.writeFileSync(COSTS, text);
  return out;
}

// ---- cards
function applyCards(list){
  const cards = JSON.parse(fs.readFileSync(CARDS, 'utf8')), by = Object.fromEntries(cards.map(c=> [c.id, c])), out = {set: [], kept: [], conflict: []};
  (list || []).forEach(f=>{ const c = by[f.id]; if(!c){ out.conflict.push(f.id + ' (no card)'); return; }
    const keys = Object.keys(f.to), now = k=> c[k] === undefined ? null : c[k];
    if(keys.every(k=> same(now(k), f.to[k]))){ out.kept.push(f.id); return; }
    if(!keys.every(k=> same(now(k), f.from[k] === undefined ? null : f.from[k]))){ out.conflict.push(f.id); return; }
    keys.forEach(k=>{ if(f.to[k] === null) delete c[k]; else c[k] = f.to[k]; });
    // SHAPE1 (2026-12-03): the reshape's fix lists (tools/budget3/fit_2026_12_03.js --shape) carry pkg SHAPE1 and get their own line
    // BUFF1 / LVLFILL1 (2026-12-03): tools/budget3/fit_2026_12_03.js --buff / --fill
    // 2026-12-05 (ROAD55): its fit lists (pkg road55) say why: the card's obtain map moved with MAPORDER3 (MAPORDER1-3 a "lists travel, then fit")
    // 2026-12-17 (BALROAD12): its lists (pkg balroad12) lift Maps 21-40 list cards under 85% of N by BUFF1's rule (BALROAD11-4 a)
    // 2026-12-17 (BALROAD14): its lists (pkg balroad14) lift Maps 38-40 list cards a little above the band (owner 12-17 "overbalance the cards there abit")
    // 2026-12-18 (BALROAD16): its list (pkg balroad16) lifts Maps 26, 27, 35, 36 cards first met there, scaled by that map (N x (1 + 0.004 x (map - 20)))
    // 2026-12-18 (CARDS4160): its lists lift Maps 41-49 cards first met there by BALROAD16's rule (pkg cards4160), and fit two under-band ones into band (pkg cards4160fit)
    const stamp = f.pkg === 'cards4160' ? ' 2026-12-18 (CARDS4160, owner 12-17: "overbalance the cards there abit"; a card first met on this Maps 41-49 map lifted to about N x (1 + 0.004 x (map - 20)), at most 15% of 3A+H, kept where its fights closed on seeds 7300 and 9100): '
      : f.pkg === 'cards4160fit' ? ' 2026-12-18 (CARDS4160: under the 60% floor at its first map; BUDGET3\'s smallest fit into band, the pipeline refit having no rule-clean proposal): '
      : f.pkg === 'balroad16' ? ' 2026-12-18 (BALROAD16, owner 12-17: "overbalance the cards there abit"; a card first met on this map lifted to about N x (1 + 0.004 x (map - 20)), at most 15% of 3A+H): '
      : f.pkg === 'balroad14' ? ' 2026-12-17 (BALROAD14, owner 12-17: "overbalance the cards there abit"; a Maps 38-40 list card lifted at most 15% of 3A+H): '
      : f.pkg === 'balroad12' ? ' 2026-12-17 (BALROAD12, BALROAD11-4 a: a Maps 21-40 list card under 85% of N lifted by BUFF1\'s rule): '
      : f.pkg === 'road55' ? ' 2026-12-05 (ROAD55, MAPORDER1-3 a "lists travel, then fit": re-fitted to its obtain map after MAPORDER3): '
      : f.pkg === 'BUFF1b' ? ' 2026-12-03 (BUFF1b, BUFF1-1 a: the owner\'s weak cards buffed the same way, numbers into range): '
      : f.pkg === 'BUFF1' ? ' 2026-12-03 (BUFF1, owner 15:18: "buff up those weak cards ... Pierce is log budget - like 3, 5, 6"; skill numbers in their range): '
      : f.pkg === 'LVLFILL1' ? ' 2026-12-03 (LVLFILL1, owner 15:18: "Ill define lvl 1 and 10 when designing, you fill the gaps"): '
      : f.pkg === 'SHAPE1' ? ' 2026-12-03 (SHAPE1 reshape, owner 08:25: "Increase our attack-health ratio for all current cards and rebalance again"; skills not left at 1): '
      : f.pkg === 'BUDGET3b' ? ' 2026-12-03 (BUDGET3b re-fit, owner 07:41 on BUDGET3-1: "Decision for 11 cards: a."): ' : ' 2026-12-03 (BUDGET3 re-fit, owner 12-03 00:56 "Budget pass now"): ';
    c.creatorNote = ((c.creatorNote || '').trim() + stamp + f.note).trim();
    out.set.push(f.id); });
  if(!DRY && out.set.length) fs.writeFileSync(CARDS, asciiJson(cards));
  return out;
}

const pr = applyPrices(fix.prices), cr = applyCards(fix.cards);
console.log(`BUDGET3 apply${DRY ? ' (dry)' : ''}: prices set ${pr.set.length} (${pr.set.join(', ') || '-'}), already set ${pr.kept.length}; cards set ${cr.set.length}, already set ${cr.kept.length}, conflicts ${cr.conflict.length}${cr.conflict.length ? ' (' + cr.conflict.join(', ') + ')' : ''}`);
if(cr.conflict.length) process.exitCode = 1;
