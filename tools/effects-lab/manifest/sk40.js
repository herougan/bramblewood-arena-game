// 2026-12-03 (package HUBFX1): two skill animations the game plays on its own events but the catalogue had no entry for, so the
// "Skills on Maps 0-40" view can play them. Same calls as labSkillFx (play of an Illuminate unit) and w2SkillVfx (statusFx addWait).
(function(){
const R = FXLAB.register, S = ()=> window.SkillFX, mine = (ctx, i)=> ctx.board.mine[i == null ? 1 : i], foe = (ctx, i)=> ctx.board.foe[i == null ? 1 : i];
R({id:'fun-sk40-lantern', name:'Lantern glow (Illuminate, Lantern)', area:'combat-skill', trigger:'play of a Lantern / Illuminate unit', stage:'board',
  inGameHook:'labSkillFx (arena_app.js): play of a Lantern or Illuminate unit, 500 ms after it lands → SkillFX.lanternGlow',
  variants:[{key:'A', label:'A warm glow swells round the unit', play:ctx=>{ ctx.sound('readyChime'); S().lanternGlow(mine(ctx)); return ctx.wait(1500); }}]});
R({id:'fun-sk40-addwait', name:'+Wait clock tick (Add Wait)', area:'combat-skill', trigger:'statusFx addWait on the target', stage:'board',
  inGameHook:'w2SkillVfx (arena_app.js): statusFx addWait → SkillFX.clockTick(target, {dir:1})',
  variants:[{key:'A', label:'The clock ticks forward on the enemy', play:ctx=>{ ctx.sound('curse'); S().clockTick(foe(ctx), {dir:1}); return ctx.wait(1300); }}]});
})();
