// Package FX1207 (2026-12-05; plan docs/design/fx45-2026-12-04.md, F6 heavyMetal, F7): Heavy Metal's ore tick and Mountain Climber's climb, played by the game's
// own fx1206Look (kinds heavyMetal / climb in arena_app.js's FX1206 block, already copied in through fx-src-extra.txt). Ids fun-fx1207-*; key F14 (labels start
// "FX1207 ·"), F14L the Effects Low version, F14R the reduced-motion version (the pip's 250 ms flash and the cue).
(function(){
const R = FXLAB.register, mine = (ctx, i)=> ctx.board.mine[i == null ? 1 : i];
const ready = ()=>{ if(typeof fx1206Look !== 'function'){ console.error('[FXLAB] fx1207: fx1206Look is missing (fx-src-extra.txt)'); return false; } try{ if(typeof SoundKit !== 'undefined') fx1206Install(SoundKit); }catch(e){} return true; };
const cue = (ctx, kind)=> ctx.wait(FX1206[kind].at).then(()=> ctx.sound(FX1206[kind].cue));
const three = (id, name, trigger, hook, hi, lo, kind, o)=> R({id, name, area:'combat-skill', trigger, stage:'board', inGameHook:hook, variants:[
  {key:'F14', label:'FX1207 · ' + hi, play:ctx=>{ if(!ready()) return; cue(ctx, kind); fx1206Look(kind, mine(ctx), null, Object.assign({level:'high'}, o)); return ctx.wait(1400); }},
  {key:'F14L', label:'FX1207 · Effects Low: ' + lo, play:ctx=>{ if(!ready()) return; cue(ctx, kind); fx1206Look(kind, mine(ctx), null, Object.assign({level:'low'}, o)); return ctx.wait(1400); }},
  {key:'F14R', label:'FX1207 · Reduced motion: the pip holds a flat colour for 250 ms, the cue plays', play:ctx=>{ if(!ready()) return; cue(ctx, kind); fx1206Flash(mine(ctx), kind); return ctx.wait(700); }}]});
three('fun-fx1207-heavymetal', 'Heavy Metal: the bonus ore', 'you gain Stone or Metal with a Heavy Metal unit on the board (+1 each)', 'fx1206Vfx: stone / metal {bonus} (engine: addOre\'s extra, FX1207), on each carrier',
  'The 🤘 pip pops, a +1 🪨 drops onto it with a thunk (dust ring, chips) and floats off (heavyClank)', 'the pip and the +1', 'heavyMetal', {ore:'stone'});
three('fun-fx1207-climb', 'Mountain Climber: the climb', 'a terrain hazard (Frigid, Scorching, the volcano, Landslide, Icefall, Avalanche, Earthquake) passes the unit by', 'fx1206Vfx: climb {uid, hazard} (engine climbsPast, FX1207)',
  'A climber scrambles up three footholds on the card, a dust puff at each step; the 🧗 pip pops at the top (climbScuff)', 'one dust puff and the pip', 'climb');
})();
