#!/usr/bin/env node
// 2026-12-31 (package TESTDEBT9, TESTDEBT5-B12): re-seed CONTENT16's proposal (admin suggestions only) on today's sources: drop adds that are
// now fight rewards or over budget; give an achievement whose card is now found elsewhere a card nothing gives out. Then regenerate the plan.
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), at = p=> path.join(ROOT, p);
const run = ()=> require('child_process').execFileSync(process.execPath, [at('tools/content16_pack_plan_2026_11_07.js')], {stdio: 'ignore'});
const read = ()=> JSON.parse(fs.readFileSync(at('canonical/pack-plan.json'), 'utf8'));
const SC = require(at('tools/skill_costs.js')), R = require(at('tools/rewards_pass_2026_10_21.js')), G = require(at('tools/lib_bramble.js')).G;
const T = SC.make(require(at('canonical/skill-costs.json')));
const by = Object.fromEntries(require(at('canonical/cards.json')).map(c=> [c.id, c]));
run(); const p = read(), src = id=> (p.sources[id] || {}).source;
const added = new Set();
['bronze', 'silver', 'gold'].forEach(k=>{ const o = p.packs[k].proposal; o.add = o.add.filter(a=> src(a.id) !== 'skirmish-unique' && a.budget.verdict !== 'OVER' && ['common', 'uncommon'].includes(by[a.id].rarity)); o.add.forEach(a=> added.add(a.id)); });
const fits = (c, map)=>{ const b = T.budget(Object.assign({}, c, {obtainMap: Math.max(map, G.rarityIntroMap(c.rarity) || 0)}), {}); return b && b.ok && !b.wellUnder; };
const RANK = ['common', 'uncommon', 'rare', 'veryrare', 'superrare', 'epic'], taken = new Set(Object.values(p.achievements).map(a=> a.card));
Object.entries(p.achievements).forEach(([a, v])=>{ const was = by[v.card];
  if(['none', 'achievement'].includes((p.sources[v.card].proposed || p.sources[v.card]).source) && !added.has(v.card) && fits(was, v.budgetMap)) return;
  const near = c=> Math.abs(RANK.indexOf(c.rarity) - RANK.indexOf(was.rarity)), kin = c=> (c.archetypes || []).filter(x=> (was.archetypes || []).includes(x)).length;
  const best = Object.keys(p.sources).filter(id=> src(id) === 'none' && !added.has(id) && !taken.has(id) && !Object.values(p.packs).some(k=> ((k.inProposedZone || {}).cards || []).includes(id))).map(id=> by[id])
    .filter(c=> !c.awaitingSource && !c.cardType && !R.lineOf(c) && RANK.includes(c.rarity) && fits(c, v.budgetMap))
    .sort((x, y)=> near(x) - near(y) || kin(y) - kin(x) || x.id.localeCompare(y.id))[0];
  if(!best) throw new Error('no card for ' + a);
  taken.add(best.id); p.achievements[a] = {card: best.id, budgetMap: v.budgetMap, why: `${best.name}: a card nothing else gives out, in budget at Map ${v.budgetMap} (was ${was.name}, now found elsewhere or over budget)`};
  console.log(a.padEnd(16), v.card, '->', best.id, best.rarity); });
fs.writeFileSync(at('canonical/pack-plan.json'), JSON.stringify(p, null, 1) + '\n');
run();
console.log('adds', ['bronze', 'silver', 'gold'].map(k=> read().packs[k].proposal.add.length).join(' / '));
