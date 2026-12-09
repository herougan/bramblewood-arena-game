// Package VFXG (2026-12-09): looks for the three ENGSK1208 skills (owner 12-08 23:16) that had none, bramblewood-fx-v.js section 16 (window.FX.V): Desperado's
// last stand and its lasting mark (arena_template.html VFXG: .board-card.is-desperado), Hasten's gust, Miasma's haze. Ids fun-vfxg-* (outside the inventory, like
// fx1205.js); keys VG (Effects High), VGM (Medium), VGL (Low), VGR (reduced motion: nothing moves, a 250 ms flat colour on the pip and the cue); the mark: VGK / VGKL.
(function(){
const R = FXLAB.register, V = ()=> window.FX.V, mine = (ctx, i)=> ctx.board.mine[i == null ? 1 : i], foe = (ctx, i)=> ctx.board.foe[i == null ? 1 : i];
const after = (ctx, p, ms)=> Promise.resolve(p).then(()=> ctx.wait(ms || 250)), snd = n=> V().sound(n);
const pipOr = (el, sel)=>{ const p = el && el.querySelector(sel); return (p && (p.closest('.abadge') || p)) || (el && (el.querySelector('.badges') || el.querySelector('.card-tile'))) || el; };
// four variants an entry: High, Medium, Low, reduced motion (still: the elements that flash, c: their colour)
const four = (id, name, trigger, hook, cue, lb, fn, still, c, extra)=> R({id, name, area:'combat-skill', trigger, stage:'board', inGameHook:hook, variants:[
  {key:'VG', label:'VFXG · High: ' + lb[0], play:ctx=>{ snd(cue); return after(ctx, fn(ctx, {level:'high'})); }},
  {key:'VGM', label:'VFXG · Medium: ' + lb[1], play:ctx=>{ snd(cue); return after(ctx, fn(ctx, {level:'med'})); }},
  {key:'VGL', label:'VFXG · Low: ' + lb[2], play:ctx=>{ snd(cue); return after(ctx, fn(ctx, {level:'low'})); }},
  {key:'VGR', label:'VFXG · Reduced motion: ' + lb[3], play:ctx=>{ snd(cue); V().vfxgFlash(still(ctx), c); return ctx.wait(600); }}].concat(extra || [])});
// the lasting mark on a stage card for a while (lv: the Effects level the page shows, so Low drops the frame)
const mark = (ctx, lv, ms)=>{ const el = mine(ctx, 2), h = document.documentElement, was = h.dataset.fx; if(lv) h.dataset.fx = lv; el.classList.add('is-desperado');
  return ctx.wait(ms).then(()=>{ el.classList.remove('is-desperado'); if(lv){ if(was == null) delete h.dataset.fx; else h.dataset.fx = was; } }); };
four('fun-vfxg-desperado', 'Desperado: last stand', 'a Desperado unit at 25% of its Health or less swings again (the engine\'s frenzy event with desperado)',
  'renderVfxForEvent: the frenzy branch plays SoundKit.lastStand (in place of twinShing) and floats "🤠 Desperado!"; fxBatchVfx → FX.V.onEvent → vfxgEvent → lastStand (Twin Strike\'s blades step aside)', 'lastStand',
  ['a red heartbeat rings out twice, the hat pops over the card and tips its brim, dust kicks up at its feet, two glints (520 ms)', 'the two rings, the hat, the dust', 'one ring and the hat', 'its 🤠 pip holds an ember colour for 250 ms'],
  (ctx, o)=> V().lastStand(mine(ctx, 2), o), ctx=> [pipOr(mine(ctx, 2), '[data-sk="desperado"]')], '#ff7a4a',
  [{key:'VGK', label:'VFXG · The lasting mark while it is on (Medium and up): a ×2 tag on its Health plate, its 🤠 pip lit, a dashed ember frame; static, no loop', play:ctx=> mark(ctx, null, 1800)},
   {key:'VGKL', label:'VFXG · The lasting mark at Effects Low / None (and reduced motion): the ×2 tag and the lit pip, no frame', play:ctx=> mark(ctx, 'low', 1800)}]);
four('fun-vfxg-hasten', 'Hasten: gust', 'a Hasten unit lands, or the set of allies it makes Quick gains one (an ally lands beside it, a swap); once a change, per fight',
  'renderBoard: after fxHook(\'boardRendered\'), FX.V.hasteSync reads each unit\'s Quick (the 👢 pips\' own rule: _hasteQuick, not printed Quick, not aloft) and gusts on a change → hasteGust', 'hasteGust',
  ['a flat swirl under it, three wind streaks run to each neighbour it makes Quick, a boot hops over each and its 👢 pip pops (≤ 560 ms)', 'two streaks a neighbour, the boot, the pip', 'one streak a neighbour and the pip', 'the neighbours\' 👢 pips hold a pale blue for 250 ms'],
  (ctx, o)=> V().hasteGust(mine(ctx), [mine(ctx, 0), mine(ctx, 2)], o), ctx=> [mine(ctx, 0), mine(ctx, 2)].map(el=> pipOr(el, '.ab-quick')), '#bfefff');
four('fun-vfxg-miasma', 'Miasma: haze', 'a Miasma unit\'s round-start tick (from round 2) raises the token counts of the enemies holding tokens; once a round a Miasma unit',
  'renderVfxForEvent → fxBatchVfx → FX.V.onEvent → vfxgEvent: the first statusFx miasma of a round → miasmaHaze over every enemy still holding a token (the game keeps its 🤮 +N float on each)', 'miasmaWaft',
  ['a sour haze rolls over each enemy holding tokens, from the Miasma unit\'s side, three puffs a unit; their token pips swell (≤ 560 ms + 90 a unit)', 'two puffs a unit', 'one puff a unit and the pips', 'their token pips hold a sour green for 250 ms'],
  (ctx, o)=> V().miasmaHaze([foe(ctx, 0), foe(ctx, 1), foe(ctx, 2)], Object.assign({dir: -1}, o)), ctx=> [foe(ctx, 0), foe(ctx, 1), foe(ctx, 2)].map(el=> pipOr(el, '.abadge.poison, .abadge.bleed')), '#b6e08a');
})();
