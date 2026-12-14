// Package CD1 (2026-12-14, owner 12-13 23:36 "fun and HUGE to players"): the creative director's moments (arena_app.js CD1_HIT and CD1_BOSS blocks). Ids fun-cd1-<moment>;
// key CD1 (High), CD1M (Medium: the kick at 60%), CD1L (Low / reduced motion: what is left).
(function(W){
const R = FXLAB.register;
// arena_app.js keeps these as lets beside hitStop (sync_fx_src.py copies functions and consts only)
if(typeof W.hitStopUntil === 'undefined') W.hitStopUntil = 0;
if(typeof W.hitStopTok === 'undefined') W.hitStopTok = 0;
if(typeof W.fxStyle !== 'function') W.fxStyle = ()=> 'classic'; // the Effects style (its cache and key are lets / vars)
const ready = ()=>{ if(typeof cd1Slam !== 'function' || typeof cd1Finale !== 'function'){ console.error('[FXLAB] cd1: cd1Slam / cd1Finale are missing (fx-src-extra.txt)'); return false; } return true; };
const lv = l=>{ try{ localStorage.setItem('bramblewood_fx_level', l); if(typeof applyFxLevel === 'function') applyFxLevel(); }catch(e){} };
const keep = (fn, l, ms, ctx)=>{ let was = null; try{ was = localStorage.getItem('bramblewood_fx_level'); }catch(e){} lv(l); fn(ctx); return ctx.wait(ms).then(()=>{ if(was != null) lv(was); }); }; // the lab's own Effects level comes back
// one blow on the foe's middle card: the game's own cd1Slam, then its number as flashDmg draws it (floatText with the slam)
const blow = (ctx, dmg, kill)=>{ const el = ctx.board.foe[1]; LabGame.match(ctx); cd1Slam({type:'hit', dmg}, el, kill);
  if(typeof floatText === 'function') floatText(el, String(dmg), '', {fit:true, noIcon:true, heavy: dmg >= 8, slam: kill ? 'kill' : 1});
  try{ SoundKit.hitAt(dmg, dmg >= 8); }catch(e){} };
const entry = (id, name, trig, fn, ms, low)=> R({id:'fun-cd1-' + id, name, area:'combat-attack', trigger:trig, stage:'board', inGameHook:'renderVfxForEvent: the hit\'s impact (cd1Slam / cd1Finale)', variants:[
  {key:'CD1', label:'CD1 · High', play:ctx=>{ if(!ready()) return; return keep(fn, 'high', ms, ctx); }},
  {key:'CD1M', label:'CD1 · Medium: the kick at 60%', play:ctx=>{ if(!ready()) return; return keep(fn, 'med', ms, ctx); }},
  {key:'CD1L', label:'CD1 · Low: ' + low, play:ctx=>{ if(!ready()) return; return keep(fn, 'low', ms, ctx); }}]});
entry('slam', 'Big blow (6+): it lands with weight', 'a unit hit of 6+ damage: a 60-90 ms hit-stop, a white impact frame on the target, the field kicks toward the blow, the number slams in',
  ctx=> blow(ctx, 9, false), 900, 'the hit-stop and the bigger number only; reduced motion, Minimal or above 1x: no hit-stop');
entry('kill', 'A kill: the biggest slam', 'a blow that kills (any size): a longer hit-stop (+15 ms), a brighter frame, a stronger kick, the biggest number',
  ctx=> blow(ctx, 3, true), 900, 'the hit-stop and the bigger number only');
entry('finale', 'The felling blow: slow motion before Victory', 'the castle hit that fells a bramble and ends the fight: a 90 ms freeze, 600 ms at half speed, a vignette, letterbox bars, a push-in, the finalBlow cue; the end sign waits for it',
  ctx=>{ LabGame.match(ctx, {round:7, players:{1:{hand:[], hq:{hp:20}}, 2:{hand:[], hq:{hp:0}}}, displayHqHp:{A:20, B:5}, displayHqShield:{A:0, B:0}}); cd1Finale({type:'hitHQ', targetSide:'B', dmg:6});
    const c = ctx.board.castleFoe; if(c && typeof floatText === 'function') floatText(c, '6', 'hq-big', {noIcon:true}); }, 1500, 'the slow motion only (no vignette, bars or push-in)');
// moment 2: a boss's banner in its map's colours (in the game cd1BossTheme finds the map; the Lab has no map table, so the entry sets the same theme's colours)
const BOSSES = [['25', 'The Reef Tyrant', '👑', 'reef'], ['30', 'The Tar Monarch', '👑', 'swamp'], ['35', 'The Cenote Warden', '👑', 'forest'], ['40', 'The Ancient Sloth Titan', '🦥', 'volcano']];
const boss = (ctx, b, tap)=>{ if(typeof bossEntrance !== 'function') return; LabGame.match(ctx); bossEntrance({kind:'boss', name:b[1], icon:b[2]}, false);
  const t = window.FX && FX.G && FX.G.THEMES && FX.G.THEMES[b[3]], c = document.querySelector('.boss-title.cd1-bt');
  if(t && c) c.style.cssText = `--bt-a:${t.a}; --bt-b:${t.b}; --bt-trim:${t.trim}; --bt-glow:${t.glow}; --bt-ink:${t.ink};`;
  if(tap) setTimeout(()=> document.body.dispatchEvent(new PointerEvent('pointerdown', {bubbles:true})), 450); return ctx.wait(1700); };
R({id:'fun-cd1-boss', name:'Boss entrance: the name sweeps in its map\'s colours', area:'combat-attack', trigger:'the versus opener closes on a boss fight (Maps 5, 10, 15, 20, 25, 30, 35, 40 ...): the band in the map theme\'s colours lands with the tremor, a shine runs across, gone in 1.4 s; a tap clears it', stage:'board', inGameHook:'showVersusOpener close -> bossEntrance (cd1BossTheme, cd1BossLife)', variants:
  BOSSES.map(b=> ({key:'M' + b[0], label:'Map ' + b[0] + ': ' + b[1] + ' (' + b[3] + ')', play:ctx=> boss(ctx, b, false)})).concat([{key:'TAP', label:'A tap at 0.45 s clears it at once', play:ctx=> boss(ctx, BOSSES[0], true)}])});
})(window);
