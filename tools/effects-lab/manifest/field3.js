// Package FIELD3 (2026-12-01, owner FIELD3-2 "a"): Funky Spores (the Morel Monarch, Map 9's boss) and Icefall (The Ice Hollow), key F3 (labels
// start "FIELD3 ·"). Looks: bramblewood-fx-v.js section 9 (window.FX.V) and FX.A.landslide's icicles; the music warp is the game's BattleMusic.warp
// (in a fight only). Each "Low" variant passes {level:'low'}. GIF: docs/screens/field3/.
(function(){
const R = FXLAB.register, V = ()=> window.FX.V, A = ()=> window.FX.A, foe = (ctx, i)=> ctx.board.foe[i == null ? 1 : i], mine = (ctx, i)=> ctx.board.mine[i == null ? 1 : i];
const LOW = {level:'low'}, after = (ctx, p, ms)=> Promise.resolve(p).then(()=> ctx.wait(ms || 250));
// the caps: a stand-in bramble in the stage's top corner
const caps = ctx=>{ const c = document.createElement('div'); c.style.cssText = 'position:absolute; right:10px; top:8px; width:56px; height:56px; z-index:20; display:grid; place-items:center; font-size:34px;';
  c.textContent = '🍄'; ctx.board.el.appendChild(c); return c; };
const burst = (ctx, o)=>{ const from = caps(ctx), targets = [mine(ctx, 0), mine(ctx, 1), foe(ctx, 0), foe(ctx, 2)].filter(Boolean), cols = ['blue', 'pink', 'green', 'blue'];
  V().funkyTint(ctx.board.el, o); V().capsSwell(from, o);
  const ps = targets.map((t, i)=> ctx.wait(V().FUNKY_WARP_MS + i*90).then(()=> V().sporeVolley(from, t, Object.assign({colour: cols[i]}, o))));
  return Promise.all(ps).then(()=> ctx.wait(400)).then(()=> from.remove()); };
R({id:'fx-funky-spores', stage:'board', duration:2600, note:'FIELD3: a burst round of Funky Spores. The board\'s three-colour tint pulses (an overlay\'s opacity, no filter) while the music bends (BattleMusic.warp, in a fight), the caps swell, then a spore arcs to each target and bursts blue (Asleep), pink (Confused) or green (1 Poison); the game\'s status look follows.',
  inGameHook:'onEvent (bramblewood-fx-v.js field3Event): fieldTick funkySpores (the header, ev._funky from arena_app.js funkyStamp); the targets\' statusFx sleep / confuse and fieldTick funkySpores (green) land after FUNKY_WARP_MS + SPORE_ARC_MS (_fxGap)', variants:[
  {key:'F3', label:'FIELD3 · Funky Spores ×2: the warp tint, the caps swell, four spores in their colours', play:ctx=> burst(ctx, {})},
  {key:'F3L', label:'FIELD3 · Effects Low: one spore per target, no tint', play:ctx=> burst(ctx, LOW)}]});
R({id:'wt-field-ambient-funky', stage:'board', duration:3200, note:'FIELD3: Funky Spores\' ambient layer, VFX5\'s spore motes in blue, pink and green over a drifting three-colour glow (Effects Medium and up; off with reduced motion).',
  inGameHook:'fxHook matchUI / boardRendered (FX.V.fieldKind: rules.funkySpores -> funky)', variants:[
  {key:'F3A', label:'FIELD3 · Funky Spores: motes in three colours rise, the glow drifts', play:ctx=>{ V().fieldAmbient(ctx.board.el, 'funky'); return ctx.wait(3000).then(()=> V().fieldAmbient(ctx.board.el, null)); }}]});
R({id:'fx-icefall', stage:'board', duration:1800, note:'FIELD3: Icefall (Landslide\'s rule as cold): icicles drop onto the units of three columns and shatter (FX.A.landslide with o.ice; cue iceFall).',
  inGameHook:'arena_app.js field3Vfx: fieldTick icefall (ev.uids); each icefallHit floats its cold number', variants:[
  {key:'F3I', label:'FIELD3 · Icefall: icicles fall on three columns', play:ctx=>{ const cards = [mine(ctx, 0), mine(ctx, 1), foe(ctx, 0), foe(ctx, 1)].filter(Boolean); return after(ctx, A().landslide(cards, {host: ctx.board.el, ice: true}), 300); }}]});
})();
