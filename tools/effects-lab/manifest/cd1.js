// Package CD1 (2026-12-14, owner 12-13 23:36 "fun and HUGE to players"): the creative director's moments (arena_app.js CD1_HIT, CD1_BOSS and CD1_TILES blocks). Ids fun-cd1-<moment>;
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
const blow = (ctx, dmg, kill)=>{ const el = ctx.board.foe[1]; LabGame.match(ctx); vrBlow({type:'hit', dmg}, el, kill); cd1Slam({type:'hit', dmg}, el, kill);
  if(typeof floatText === 'function') floatText(el, String(dmg), '', {fit:true, noIcon:true, heavy: dmg >= 8, slam: kill ? 'kill' : 1});
  try{ SoundKit.hitAt(dmg, dmg >= 8); }catch(e){} };
const entry = (id, name, trig, fn, ms, low)=> R({id:'fun-cd1-' + id, name, area:'combat-attack', trigger:trig, stage:'board', inGameHook:'renderVfxForEvent: the hit\'s impact (cd1Slam / cd1Finale)', variants:[
  {key:'CD1', label:'CD1 · High', play:ctx=>{ if(!ready()) return; return keep(fn, 'high', ms, ctx); }},
  {key:'CD1M', label:'CD1 · Medium: the kick at 60%', play:ctx=>{ if(!ready()) return; return keep(fn, 'med', ms, ctx); }},
  {key:'CD1L', label:'CD1 · Low: ' + low, play:ctx=>{ if(!ready()) return; return keep(fn, 'low', ms, ctx); }}]});
entry('slam', 'Big blow (6+): it lands with weight', 'a unit hit of 6+ damage: a stop as long as it is strong (80-165 ms), the blow\'s colour on its art, the contact\'s star, the field kicks against the blow, the number slams in',
  ctx=> blow(ctx, 9, false), 900, 'the hit-stop and the bigger number only; reduced motion, Minimal or above 1x: no hit-stop');
entry('kill', 'A kill: the biggest slam', 'a blow that kills (any size): a longer hit-stop (+15 ms), a brighter frame, a stronger kick, the biggest number',
  ctx=> blow(ctx, 3, true), 900, 'the hit-stop and the bigger number only');
entry('finale', 'The felling blow: slow motion before Victory', 'the castle hit that fells a bramble and ends the fight: a 240 ms freeze, 450 ms at half speed, a vignette, a letterbox bar on the far side, a push-in, the finalBlow cue; the end sign waits for it',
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
// moment 3: the TILES1-CORE tiles live (CD1_TILES): the six loops on a stage card's slot, and the two once-looks
const TILES = [['deepWater', 'DW', 'Deep Water: slow ripples at the feet'], ['lava', 'HC', 'Hot Coal: embers rise at its sides'], ['spores', 'SP', 'Confusion Spores: puffs over the card'],
  ['highGround', 'HG', 'High Ground: a faint lift at its sides'], ['camouflage', 'CA', 'Camouflage: leaves sway at its sides'], ['stage', 'ST', 'Stage: a spotlight on the unit']];
const tile = (ctx, k)=>{ if(typeof cd1TileHTML !== 'function') return; const host = ctx.board.foe[1], empty = ctx.board.foe[2];
  [host, empty].forEach(el=>{ if(el) el.insertAdjacentHTML('beforeend', cd1TileHTML(k)); el.classList.add('has-cd1'); }); try{ cd1TilePhase(ctx.root); }catch(e){}
  return ctx.wait(4000).then(()=> document.querySelectorAll('.fxl-stage .cd1-tile, .cd1-tile').forEach(x=> x.remove())); };
R({id:'fun-cd1-tiles', name:'Living tiles: each tile moves like what it is', area:'field', trigger:'a TILES1-CORE tile lies on a slot (eqSlotMarks): its loop behind the card (Effects Medium+; still in reduced motion)', stage:'board', inGameHook:'eqSlotMarks -> cd1TileHTML; renderBoard -> cd1TilePhase', variants:
  TILES.map(([k, key, label])=> ({key, label, play:ctx=> tile(ctx, k)}))});
R({id:'fun-cd1-mud', name:'Mud: a splat as a unit wades in', area:'field', trigger:"floorTick {kind:'mud', action:'wait'} (Mud's Wait on entering): a mud ring and drops, the mudSplat cue", stage:'board', inGameHook:'eqVfx -> cd1MudSplat', variants:[
  {key:'CD1', label:'CD1 · High: a ring and six drops', play:ctx=>{ if(typeof cd1MudSplat !== 'function') return; return keep(c=>{ cd1MudSplat(c.board.foe[1]); try{ SoundKit.mudSplat(); }catch(e){} }, 'high', 900, ctx); }},
  {key:'CD1M', label:'CD1 · Medium: four drops', play:ctx=>{ if(typeof cd1MudSplat !== 'function') return; return keep(c=>{ cd1MudSplat(c.board.foe[1]); }, 'med', 900, ctx); }}]});
R({id:'fun-cd1-trap', name:'Trap: the jaws snap shut', area:'field', trigger:"hazardSprung {kind:'trap'}: two toothed jaws slam together at the unit's feet, rattle and fade (with the old jolt, number and bite)", stage:'board', inGameHook:'vis5HzSprung -> cd1TrapSnap', variants:[
  {key:'CD1', label:'CD1 · the snap', play:ctx=>{ if(typeof cd1TrapSnap !== 'function') return; return keep(c=>{ cd1TrapSnap(c.board.foe[1]); try{ SoundKit.bite(); }catch(e){} }, 'high', 900, ctx); }}]});
})(window);
