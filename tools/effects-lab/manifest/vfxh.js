// Package VFXH (2026-12-09): looks for the Maps 0-20 skills that still played no look of their own, bramblewood-fx-v.js section 17 (window.FX.V): Poison Barbs'
// prick, Pickpocket's snatch, Coffee's jolt, Field Breaker's sweep, Broodmother's silk. Ids fun-vfxh-* (outside the inventory, like vfxg.js); keys VH (Effects
// High), VHM (Medium), VHL (Low), VHR (reduced motion: nothing moves, a 250 ms flat colour on the pip and the cue).
(function(){
const R = FXLAB.register, V = ()=> window.FX.V, mine = (ctx, i)=> ctx.board.mine[i == null ? 1 : i], foe = (ctx, i)=> ctx.board.foe[i == null ? 1 : i];
const after = (ctx, p, ms)=> Promise.resolve(p).then(()=> ctx.wait(ms || 250)), snd = n=> V().sound(n);
const pipOr = (el, sel)=>{ const p = el && el.querySelector(sel); return (p && (p.closest('.abadge') || p)) || (el && (el.querySelector('.badges') || el.querySelector('.card-tile'))) || el; };
// four variants an entry: High, Medium, Low, reduced motion (still: the elements that flash, c: their colour)
const four = (id, name, trigger, hook, cue, lb, fn, still, c)=> R({id, name, area:'combat-skill', trigger, stage:'board', inGameHook:hook, variants:[
  {key:'VH', label:'VFXH · High: ' + lb[0], play:ctx=>{ snd(cue); return after(ctx, fn(ctx, {level:'high'})); }},
  {key:'VHM', label:'VFXH · Medium: ' + lb[1], play:ctx=>{ snd(cue); return after(ctx, fn(ctx, {level:'med'})); }},
  {key:'VHL', label:'VFXH · Low: ' + lb[2], play:ctx=>{ snd(cue); return after(ctx, fn(ctx, {level:'low'})); }},
  {key:'VHR', label:'VFXH · Reduced motion: ' + lb[3], play:ctx=>{ snd(cue); V().vfxgFlash(still(ctx), c); return ctx.wait(600); }}]});
four('fun-vfxh-barbs', 'Poison Barbs: prick', 'a unit swings at a Poison Barbs unit and gets its Poison (the engine\'s statusFx poison with via barbs)',
  'renderVfxForEvent: the poison branch plays SFX4\'s barbsSting in place of poisonApply; fxBatchVfx → FX.V.onEvent → vfxhEvent → barbsPrick (FX.B\'s poison look on the attacker stays: the status)', 'barbsSting',
  ['three barbs shoot from the struck unit into the one that swung, a green ring and two drops on it (≤ 480 ms)', 'two barbs and the ring', 'one barb and the pip', 'its Poison Barbs pip holds a green for 250 ms'],
  (ctx, o)=> V().barbsPrick(mine(ctx), foe(ctx), o), ctx=> [pipOr(mine(ctx), '[data-sk="poisonBarbs"]')], '#7be35a');
four('fun-vfxh-pickpocket', 'Pickpocket: snatch', 'a Pickpocket (or Disarm) unit takes a weapon: off the unit it hits, or off the floor slot as it lands (the engine\'s sk2 disarm)',
  'renderVfxForEvent: the sk2 branch keeps its 🫴 float and plays pocketSnatch (was swipeTone); fxBatchVfx → FX.V.onEvent → vfxhEvent → pocketSnatch', 'pocketSnatch',
  ['a paw dips over the victim, the weapon arcs over to the thief, a purse pops on it with two coins, its 👛 pip pops (≤ 720 ms)', 'the paw, the weapon, the purse', 'the weapon and the pip', 'its 👛 pip holds a gold for 250 ms'],
  (ctx, o)=> V().pocketSnatch(mine(ctx), foe(ctx), o), ctx=> [pipOr(mine(ctx), '[data-sk="pickpocket"]')], '#ffcf4a');
four('fun-vfxh-coffee', 'Coffee: jolt', 'a Coffee unit\'s coffee round: it acts twice (the engine\'s statusFx coffee {twice}, then its frenzy {coffee}); once a round a unit',
  'renderVfxForEvent: the statusFx branch keeps coffeeTone and "☕ ×2"; the frenzy branch drops Twin Strike\'s cue and float and Frenzy\'s 💢 for it; fxBatchVfx → FX.V.onEvent → vfxhEvent → coffeeJolt (Twin Strike\'s blades step aside)', 'coffeeTone',
  ['a cup pops over the card and jitters, two curls of steam rise, jitter marks flicker at its sides (≤ 600 ms)', 'the cup, one curl, the marks', 'the cup and the pip', 'its ☕ pip holds a coffee brown for 250 ms'],
  (ctx, o)=> V().coffeeJolt(mine(ctx), o), ctx=> [pipOr(mine(ctx), '[data-ik="coffee"]')], '#c8925a');
four('fun-vfxh-fieldbreaker', 'Field Breaker: sweep', 'a Field Breaker unit is played: the field\'s round effects stop for N rounds (the engine\'s fieldBreak)',
  'renderVfxForEvent: the fieldBreak branch keeps "🧹 Field broken" and plays fieldSnap (was swipeTone); fxBatchVfx → FX.V.onEvent → vfxhEvent → fieldSnap after it lands (340 ms), the marks on the field\'s Environment cards (here, with none on the stage, over the unit)', 'fieldSnap',
  ['a broom sweeps across it, two puffs of dust, a pause mark and a crack on each Environment card (≤ 640 ms)', 'the broom, a puff, a pause mark on each (two)', 'the broom and the pip', 'its 🧹 pip holds a pale blue for 250 ms'],
  (ctx, o)=> V().fieldSnap(mine(ctx), [], o), ctx=> [pipOr(mine(ctx), '[data-sk="fieldBreaker"]')], '#bfe0ff');
four('fun-vfxh-broodkeeper', 'Broodmother: silk', 'a unit an ability made (a brood token, a spawn) arrives with Broodmother\'s +N/+N (the engine\'s namedBuff {broodkeeper})',
  'renderVfxForEvent: the namedBuff branch plays broodTend (was buffUp) and the stat pop; the shared aura steps aside; fxBatchVfx → FX.V.onEvent → vfxhEvent → broodTend after it lands (320 ms)', 'broodTend',
  ['a silk thread runs from the Broodmother to the new unit, a web blooms under it, two glints (≤ 680 ms)', 'the thread and the web', 'the web and the pip', 'the Broodmother\'s pip holds a silk white for 250 ms'],
  (ctx, o)=> V().broodTend(mine(ctx, 0), mine(ctx, 2), o), ctx=> [pipOr(mine(ctx, 0), '[data-sk="broodkeeper"]')], '#f2f2ff');
})();
