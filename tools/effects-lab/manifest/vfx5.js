// Package VFX5 (2026-11-30, owner 11-28 12:45 #5: "environmental effects must be clear when they fire"): Batch V lab registrations of the field
// acts (bramblewood-fx-v.js section 8, window.FX.V) and the two new ambient kinds (section 2), key V5 (labels start "VFX5 ·"); each "Low"
// variant passes {level:'low'}. Audit: docs/design/vfx1-2026-11-27.md "VFX5 field audit". GIFs: docs/screens/vfx5/.
(function(){
const R = FXLAB.register, V = ()=> window.FX.V, foe = (ctx, i)=> ctx.board.foe[i == null ? 1 : i], mine = (ctx, i)=> ctx.board.mine[i == null ? 1 : i];
const LOW = {level:'low'}, after = (ctx, p, ms)=> Promise.resolve(p).then(()=> ctx.wait(ms || 250));
// a stand-in Environment card in the stage's corner (the game's own .env-card / .env-pip CSS), lit as envCardsFire lights it, gone after
const envCard = (ctx, icon, pip)=>{ const c = document.createElement('div'); c.className = 'card-tile env-card match-field-tile';
  c.style.cssText = 'position:absolute; left:8px; top:8px; width:64px; height:90px; z-index:20; display:grid; place-items:center; font-size:30px; border-radius:8px; background:#2c3a2a; border:2px solid #9bc48a;';
  c.innerHTML = `<span aria-hidden="true">${icon}</span><span class="env-pip" aria-hidden="true">${pip}</span>`; ctx.board.el.appendChild(c); return c; };
const fire = (ctx, c, hold)=>{ c.classList.add('is-firing'); return ctx.wait(hold || 900).then(()=>{ c.classList.remove('is-firing'); return ctx.wait(800); }).then(()=> c.remove()); };
const KINDS = {shock:'Thunderstorm: a pixel bolt drops onto the unit, a yellow ring, sparks (shockTone)', heat:'Scorching: an ember drops onto the unit, an orange ring, sparks (fireIgnite)'};
R({id:'fx-field-hit', stage:'board', note:'VFX5: the shared "field hits a unit" look; a spark first leaves the Environment card that acted (none at Effects Low).',
  inGameHook:'onEvent (bramblewood-fx-v.js vfx5Event): fieldTick thunderHit (Thunderstorm, Maps 11, 12s, 15s), fieldTick heatwave with damage (Scorching, Maps 14, 18, 19)', variants:
  Object.entries(KINDS).map(([k, label], i)=> ({key:'V5' + (i ? 'H' : ''), label:'VFX5 · ' + label, play:ctx=>{ const c = envCard(ctx, k === 'shock' ? '🌩️' : '☀️', '⏱'); fire(ctx, c);
    return after(ctx, V().fieldHit(foe(ctx), {kind:k, from:c}), 500); }})).concat([{key:'V5L', label:'VFX5 · Effects Low: the falling sprite only', play:ctx=> after(ctx, V().fieldHit(foe(ctx), Object.assign({kind:'shock'}, LOW)))}])});
const MARKS = [['poison', '🤢', '⏱', 'Swamp Fever: a ring closes in, a green drop pops over the unit and settles (Poison; the game\'s poisonApply)'],
  ['cold', '🧊', '⬆️', 'Freezing / Frostbite: a blue ring closes in, a snowflake settles (freezeChime)'], ['fumes', '💨', '⏱', 'Sulphur Fumes: a yellow ring closes in, a wisp of fumes settles (choke)']];
R({id:'fx-field-mark', stage:'board', note:'VFX5: the shared "field applies a status" look; a spark first leaves the Environment card that acted (none at Effects Low).',
  inGameHook:'onEvent (bramblewood-fx-v.js vfx5Event): fieldTick swampFever, fieldTick freezing (380 ms on, as the unit lands), statusFx frostbite on the enemy side under the Frostbite rule, statusFx choking (Sulphur Fumes)', variants:
  MARKS.map(([k, icon, pip, label], i)=> ({key:'V5' + ['', 'C', 'F'][i], label:'VFX5 · ' + label, play:ctx=>{ const c = envCard(ctx, icon, pip); fire(ctx, c);
    return after(ctx, V().fieldMark(mine(ctx), {kind:k, from:c}), 500); }})).concat([{key:'V5L', label:'VFX5 · Effects Low: the ring only', play:ctx=> after(ctx, V().fieldMark(mine(ctx), Object.assign({kind:'poison'}, LOW)))}])});
R({id:'fx-field-pip', stage:'board', note:'VFX5 (UIPOLISH1 built the pip): the Environment card straightens and shines (envCardsFire), its pip lights and a ⚡ flashes off it, then both fade. CSS in arena_template.html; reduced motion: a still glow.',
  inGameHook:'envCardsFire: the upkeep\'s field ticks (⏱), and vfx5EnvLive in renderVfxForEvent for Freezing (⬆️), Boss surge (⬆️), Quicksand (⏱) and the passive rows that decide a blow', variants:[
  {key:'V5', label:'VFX5 · ⏱ a per-round rule fires: the pip lights, ⚡, fades', play:ctx=> fire(ctx, envCard(ctx, '🍄', '⏱'))},
  {key:'V5U', label:'VFX5 · ⬆️ an on-play rule fires (Freezing: a unit arrives Frozen)', play:ctx=> fire(ctx, envCard(ctx, '🧊', '⬆️'))}]});
R({id:'wt-field-ambient-vfx5', stage:'board', duration:3200, note:'VFX5: two more pixel layers under the cards, as VFX1\'s (one transform loop each; off at Effects Low / None and with reduced motion, CSS).',
  inGameHook:'fxHook matchUI / boardRendered (FX.V.fieldKind, after the weather kinds)', variants:
  [['spore', 'Spore Cloud / Swamp Fever: lime motes rise from the floor (Maps 5, 6, 7, 8s, 13s)'], ['leaf', 'Undergrowth / High Canopy / Tall Grass: leaves drift down, the corners shaded (Maps 1, 13, 15, 18s)']].map(([k, label], i)=> ({key:'V5' + (i ? 'G' : 'S'), label:'VFX5 · ' + label,
    play:ctx=>{ V().fieldAmbient(ctx.board.el, k); return ctx.wait(3000).then(()=> V().fieldAmbient(ctx.board.el, null)); }}))});
})();
