// Package FX1205 (2026-12-05; plan docs/design/fx45-2026-12-04.md, build steps 1-4): Batch V lab registrations of the looks for the Maps 0-20 skills that
// had none (bramblewood-fx-v.js section 13, window.FX.V); Weakness keeps the game's own marks (the hub points it at st-resist-weak-hit). Ids fun-fx1205-* (outside the inventory, like HUBFX1's sk40.js); key F12 (labels start
// "FX1205 ·"), F12L the Effects Low version, F12R the reduced-motion version (the pip's static flash and the cue). Frame strips: see the package report.
(function(){
const R = FXLAB.register, V = ()=> window.FX.V, foe = (ctx, i)=> ctx.board.foe[i == null ? 1 : i], mine = (ctx, i)=> ctx.board.mine[i == null ? 1 : i];
const LOW = {level:'low'}, after = (ctx, p, ms)=> Promise.resolve(p).then(()=> ctx.wait(ms || 250)), snd = (n, ...a)=> V().sound(n, ...a);
// three variants an entry: High, Low, reduced motion (the flash)
const three = (id, name, trigger, hook, hi, lo, cue, kind, fn, who)=> R({id, name, area:'combat-skill', trigger, stage:'board', inGameHook:hook, variants:[
  {key:'F12', label:'FX1205 · ' + hi, play:ctx=>{ if(cue) snd(cue); return after(ctx, fn(ctx, {})); }},
  {key:'F12L', label:'FX1205 · Effects Low: ' + lo, play:ctx=>{ if(cue) snd(cue); return after(ctx, fn(ctx, LOW)); }},
  {key:'F12R', label:'FX1205 · Reduced motion: the pip holds a flat colour for 250 ms, the cue plays', play:ctx=>{ if(cue) snd(cue); V().pipFlash((who || mine)(ctx), kind); return ctx.wait(600); }}]});
three('fun-fx1205-leader', 'Natural Leader arrival', 'a Natural Leader lands (its throne arrival, or a plain play)',
  'leaderThroneVfx after UIFIX3\'s once guard → FX.V.leaderArrive (once a unit a fight); a plain play: onEvent play of a Natural Leader card',
  'Two gold rings swell on its slot, gold glints rise (560 ms; crownTaDa); a plain play adds a small crown', 'one gold ring', 'crownTaDa', 'leader', (ctx, o)=> V().leaderCrown(mine(ctx), Object.assign({crown:true}, o)));
three('fun-fx1205-feeble', 'Feeble pip pulse', 'a hit by a Feeble unit (its damage halved)', 'onEvent: hit / hitHQ by a Feeble unit, at the impact, once a blow',
  'The Feeble pip squashes and stretches, a silver ring, ½ pops (460 ms; featherHalf)', 'the pip and ½', 'featherHalf', 'feeble', (ctx, o)=> V().pipPulse(mine(ctx), 'feeble', o));
three('fun-fx1205-sunshy', 'Sun-shy blink', 'a Sun-shy unit\'s own swing misses by day', 'onEvent: blindMiss (not night) by a Sun-shy unit, at the swing, once a miss',
  'The blind pip squashes and stretches, a sun blinks three times over it (540 ms; sunBlink)', 'the pip and the sun', 'sunBlink', 'sunshy', (ctx, o)=> V().pipPulse(mine(ctx), 'sunshy', o));
three('fun-fx1205-storm', 'Storm bloom', 'the storm state turns on for a Storm unit', 'onEvent: statusFx stateSkill {name:storm, on:true}, once until it turns off',
  'A pale blue ring swells on the ground under it, sparks rise, the pip pops (520 ms; stormHum)', 'one ring', 'stormHum', 'storm', (ctx, o)=> V().condBloom(mine(ctx), 'storm', o));
three('fun-fx1205-moon', 'Full Moon bloom', 'the full moon rises over a Full Moon unit', 'onEvent: statusFx fullMoon, 260 ms in (after the moon\'s own rise), once a fight',
  'A silver ring swells under it, crescents rise (520 ms; moonChime)', 'one ring', 'moonChime', 'moon', (ctx, o)=> V().condBloom(mine(ctx), 'moon', o));
three('fun-fx1205-meld', 'Meld bloom', 'a Meld unit lands beside another Meld unit', 'onEvent: play of a Meld unit with another on its side, 360 ms in, once a unit',
  'A teal ring under it, bubbles rise, a thread runs to each Meld ally (520 ms; meldPlink)', 'one ring and the threads', 'meldPlink', 'meld', (ctx, o)=> V().condBloom(mine(ctx), 'meld', Object.assign({others:[mine(ctx, 0), mine(ctx, 2)]}, o)));
three('fun-fx1205-sequester', 'Sequestration snatch', 'a Sequestration unit\'s hit steals the target\'s status skills', 'onEvent: statusFx sequester; the grab keeps w2SkillVfx\'s swipeTone, seqSnatch is the landing (480 ms in)',
  'A paw over the target, its skills hop to the thief as violet motes, a ring and the thief\'s pip (560 ms; seqSnatch)', 'the paw, one mote, the ring', 'seqSnatch', 'seq', (ctx, o)=> V().seqSnatch(foe(ctx), mine(ctx), Object.assign({n:2}, o)), foe);
})();
