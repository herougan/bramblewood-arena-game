// Package VFXD (2026-12-07; proposals docs/design/vfx-proposals-2026-12-06.json prop-16 to 18 and 20 to 23): creature idles, three skill looks, and the text pops' shared lanes
// (arena_app.js VFXD block: vfxdKind, vfxdIdle, vfxdTick, vfxdScree, vfxdStreak, vfxdOre / vfxdGlints, vfxdVfx; VFXC block: vfxcLane, vfxcLaneY, vfxcTag).
// Ids fun-vfxd-<name>; key VD (High), VDM (Medium: about 60% of the pieces), VDL (Low / None / reduced motion: nothing extra).
(function(){
const R = FXLAB.register;
const lv = l=>{ try{ localStorage.setItem('bramblewood_fx_level', l); if(typeof applyFxLevel === 'function') applyFxLevel(); }catch(e){} };
const keep = (fn, l, ms, ctx)=>{ let was = null; try{ was = localStorage.getItem('bramblewood_fx_level'); }catch(e){} lv(l); fn(ctx); return ctx.wait(ms).then(()=>{ if(was != null) lv(was); }); };
const ready = ()=>{ if(typeof vfxdIdle !== 'function'){ console.error('[FXLAB] vfxd: vfxdIdle is missing (fx-src-extra.txt)'); return false; } return true; };
// [idle, name, the cards it plays on, what shows, proposal]
const IDLES = [
  ['sea', 'Sea creatures: a bubble stream', 'an Ocean / Coral Reef creature (no bird) standing idle', 'small bubbles rise from the lower art to its top, swaying', 'prop-20'],
  ['bird', 'Birds of the cliffs: wing ruffle', 'a bird with Mountain, Coastal, Ocean, Eagle or Vulture standing idle (about every 8 s)', 'the bird puffs its feathers twice and settles; down feathers slip off its sides', 'prop-21'],
  ['lizard', 'Desert lizards: shuffle and tail flick', 'a Desert reptile (no snake or turtle) standing idle (a long timer: 11-17 s)', 'a one-pixel foot shuffle, then a twitch and a pinch of sand off its back corner', 'prop-22'],
  ['swamp', 'Swamp reptiles: blink and ripple', 'a Swamp / Mangrove reptile standing idle', 'a lid sweeps slowly down over the art and lifts, then ripple rings spread at the waterline', 'prop-23']
];
IDLES.forEach(([k, name, who, what, prop])=> R({id:'fun-vfxd-idle-' + k, name: name + ' (' + prop + ')', area:'creature', trigger:who + '; the board stands still (no round playing out)', stage:'board', inGameHook:'vfxdTick (a 1.4-3.2 s timer, woken by renderVfxForEvent: vfxdVfx) -> vfxdIdle(\'' + k + '\')', variants:[
  {key:'VD', label:'VFXD · High: ' + what + ' (inside the art box: never over the stat numbers)', play:ctx=>{ if(!ready()) return; return keep(c=> vfxdIdle(k, c.board.foe[1]), 'high', 2600, ctx); }},
  {key:'VDM', label:'VFXD · Medium: about 60% of the pieces; at most 2 idles at once (3 at High)', play:ctx=>{ if(!ready()) return; return keep(c=> vfxdIdle(k, c.board.foe[1]), 'med', 2600, ctx); }},
  {key:'VDL', label:'VFXD · Low / None / reduced motion / a hidden tab: no idles', play:ctx=> ctx.wait(400)}]}));
const S = (id, name, trig, hook, what, fn, ms)=> R({id:'fun-vfxd-' + id, name, area:'combat-skill', trigger:trig, stage:'board', inGameHook:hook, variants:[
  {key:'VD', label:'VFXD · High: ' + what, play:ctx=>{ if(!ready()) return; return keep(fn, 'high', ms, ctx); }},
  {key:'VDM', label:'VFXD · Medium: about 60% of the pieces', play:ctx=>{ if(!ready()) return; return keep(fn, 'med', ms, ctx); }},
  {key:'VDL', label:'VFXD · Low / None / reduced motion: nothing extra (FX1206 / FX1207\'s looks stay)', play:ctx=> ctx.wait(400)}]});
S('scree', 'Mountain Climber: scree where it lands (prop-16)', 'a Mountain Climber card lands (playLandingImpact -> vfx7Land)', 'vfx7Land -> vfxdScree', 'stone chips tumble off below the card, a dust puff at its foot',
  ctx=> vfxdScree(ctx.board.mine[1]), 900);
S('skyfall', 'Skyfall: a streak from the sky (prop-17)', 'the Skyfall family\'s blow (the hit FX1206 draws as a falling rock)', 'renderVfxForEvent: vfxdVfx -> vfxdStreak', 'one thin streak drops from the field\'s top onto the target and lands with the blow',
  ctx=> vfxdStreak(ctx.board.foe[1], 420), 900);
S('ore', 'Heavy Metal: ore glints stack (prop-18)', 'stone / metal gained with Heavy Metal\'s bonus (one more glint a gain, up to five)', 'renderVfxForEvent: vfxdVfx -> vfxdOre -> vfxdGlints', 'glints light up the card\'s right edge, one more each gain, the newest the brightest',
  ctx=>{ const el = ctx.board.mine[1]; [1, 2, 3, 4, 5].forEach((k, i)=> setTimeout(()=> vfxdGlints(el, k), i*700)); }, 3900);
R({id:'fun-vfxd-text-lanes', name:'Text pops never overlap (numbers, status words, the chain pill)', area:'combat-skill', trigger:'several pops on one card within 450 ms (a chain, a status, numbers, a miss)', stage:'board', inGameHook:'floatText / vfxcTag: vfxcLane, vfxcLaneY', variants:[
  {key:'VD', label:'VFXD · each pop starts one step below the lowest pop still rising on that card', play:ctx=>{ if(!ready()) return; const el = ctx.board.foe[1], uid = (el.dataset || {}).uid;
    vfxcChain({type:'chainLightning', targetUid:uid, uids:[1, 2]}); [['💫 Stunned!', 'debuff'], ['-15', 'dmg'], ['-5', 'dmg'], ['Evaded!', 'miss']].forEach(([t, c], i)=> setTimeout(()=> floatText(el, t, c), (i + 1)*60)); return ctx.wait(1400); }}]});
})();
