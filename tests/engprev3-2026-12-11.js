#!/usr/bin/env node
// 2026-12-11 (package ENG1211, ENGPREV1 follow-up): the landing preview's target equals the combat loop's. The loop's aim is swingAim
// (ENGPREV1, 2026-12-07) and swingTargets reads the same function; this pins equality, not only "among", for one case each of Stealth,
// Backstab, Tipsy, Taunt, Trident and a ranged swing (Boomerang): on every seed the units the unit's swing strikes in the round (its
// main line and its prongs, or the bramble) are exactly the preview's targets; for Tipsy (a roll) each seed's swing is one of the
// preview's options and over the seeds every option comes up. A card about to land in that slot (defId) previews the same.
//   node tests/engprev3-2026-12-11.js
// Reads: bramblewood-engine.js, canonical/cards.json, bramblewood-budget.js
'use strict';
// 2026-12-14 (SKPREM1): the Backstab example is the Great Horned Owl and the Fork example the test card Swipe (the Aye-aye Prowler forages now, the Giant Pacific Octopus
// lost Fork: Fork premieres on Map 16, the octopus is a Map 14 card)
const H = require('./lib/harness.js');
const E = H.Engine, defs = H.loadCardDefs();
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };

// a slot board (open mode), every unit Ready; B's units swing for 0 and have 30 Health (no kill, no reflow, nothing reaches A first)
function board(A, B, seed){
  const eng = E.makeSimEngine(defs, E.mulberry32(seed || 7), {recordEvents: true, battleMode: 'open'});
  const players = {1: eng.newPlayer(1, {}), 2: eng.newPlayer(2, {})};
  const put = (pid, list, foe)=> list.forEach(o=>{ const c = eng.makeBoardCard(o.id); Object.assign(c, {wait: 0}, foe ? {atk: 0, baseAtk: 0, hp: 30, maxHp: 30} : {}, o, {slot: o.slot}); delete c.id;
    players[pid].row[o.slot < 0 ? 'left' : o.slot > 0 ? 'right' : 'center'].push(c); });
  put(1, A, false); put(2, B, true); eng.syncSlots(players[1]); eng.syncSlots(players[2]);
  return {eng, players};
}
const tkey = t=> t.kind === 'card' ? t.uid : t.kind;
const spots = (res, eng, pl)=> res ? res.targets.map(t=> t.kind === 'card' ? t.slot + ':' + t.defId : t.kind).sort().join(',') : 'null';
// the targets the unit's swing struck this round: a hit, a castle hit, a dodge (the target is still the aim) or a Tipsy drift into an empty column
const struck = (ev, uid)=> ev.filter(e=> e.attUid === uid && (e.type === 'hit' || e.type === 'hitHQ' || e.type === 'evaded' || e.type === 'blindMiss' || (e.type === 'tipsySwing' && e.miss)))
  .map(e=> e.type === 'hitHQ' || (e.type === 'blindMiss' && e.targetUid == null) ? 'hq' : e.type === 'tipsySwing' ? 'miss' : e.targetUid);

const FOE3 = [{id: 'antler-skirmisher', slot: -1}, {id: 'antler-skirmisher', slot: 0}, {id: 'antler-skirmisher', slot: 1}];
const CASES = [ // [reason, A (the unit first), B, random]
  ['stealth', [{id: 'fawn-scout', slot: 0}], [{id: 'antler-skirmisher', slot: 0}, {id: 'sheep', slot: 1}]],
  ['backstab', [{id: 'great-horned-owl', slot: 1}], [{id: 'antler-skirmisher', slot: -1}]],
  ['taunt', [{id: 'acorn-chipmunk', slot: 0}], [{id: 'antler-skirmisher', slot: 0}, {id: 'sheep', slot: 1}]],
  ['trident', [{id: 'swordfish-spearman', slot: 0}], FOE3],
  ['across', [{id: 'otter-centurion', slot: 0}], [{id: 'antler-skirmisher', slot: 0}, {id: 'antler-skirmisher', slot: 1}], false, 'ranged (Boomerang)'],
  ['tipsy', [{id: 'acorn-chipmunk', slot: 0, tipsy: 2}], [{id: 'antler-skirmisher', slot: -1}, {id: 'antler-skirmisher', slot: 0}], true],
];
const SEEDS = 24;
CASES.forEach(([reason, A, B, random, label])=>{
  const name = label || reason; let bad = null, opts = null, union = new Set(), wantAll = null, landedOk = null;
  for(let s = 1; s <= SEEDS; s++){
    const b = board(A, B, 2000 + s), me = b.eng.allBoardCards(b.players[1])[0];
    const pre = b.eng.swingTargets(b.players, 1, me.slot);
    if(s === 1){ opts = pre; wantAll = new Set(pre ? pre.targets.map(tkey) : []);
      if(!A[0].tipsy){ const land = board([], B, 1), lp = land.eng.swingTargets(land.players, 1, me.slot, me.defId); landedOk = !!lp && lp.reason === pre.reason && spots(lp) === spots(pre); } }
    const want = pre ? pre.targets.map(tkey).sort().join(',') : '', ev = [];
    b.eng.resolveCombat(b.players, H.sideOf, {}, ev, 2);
    const got = [...new Set(struck(ev, me.uid))].sort(); got.forEach(k=> union.add(k));
    if(!got.length) bad = bad || ('seed ' + s + ': no swing seen');
    else if(random){ if(!pre.options.some(o=> o.targets.map(tkey).sort().join(',') === got.join(','))) bad = bad || ('seed ' + s + ': loop ' + got + ' is no option of ' + JSON.stringify(pre.options.map(o=> o.targets.map(tkey)))); }
    else if(got.join(',') !== want) bad = bad || ('seed ' + s + ': loop ' + got + ' vs preview ' + want);
  }
  ok(opts && opts.reason === reason && !!opts.random === !!random, name + ': the preview reads ' + reason + (random ? ' (random)' : '') + ' (' + (opts && opts.reason) + ')');
  ok(!bad, name + ': ' + (random ? 'each seed\'s swing is one of the preview\'s options' : 'on every seed the loop strikes exactly the preview\'s targets') + ' (' + (bad || [...union].join(',')) + ')');
  if(random) ok([...wantAll].sort().join(',') === [...union].sort().join(','), name + ': over ' + SEEDS + ' seeds the loop\'s swings are the preview\'s targets, all of them (' + [...union].sort() + ' vs ' + [...wantAll].sort() + ')');
  else ok(landedOk, name + ': a card about to land in that slot previews the same targets');
});

console.log(`engprev3: ${n - fail}/${n} checks passed`);
process.exit(fail ? 1 : 0);
