// Package VFXC (2026-12-07; proposals docs/design/vfx-proposals-2026-12-06.json prop-15 and prop-24 to 27): the skill looks for the Maps 0-40 skills that were word-only, and the text VFX
// (arena_app.js VFXC block: VFXC_LOOKS, vfxcLook, vfxcSkillVfx, vfxcImpact; vfxcWordColour, vfxcLane, vfxcTag, vfxcChain, vfxcCaveEcho, vfxcRoundTag, vfxcTitle).
// Ids fun-vfxc-<look> and fun-vfxc-text-<name>; key VC (High), VCM (Medium: about 60% of the pieces), VCL (Low / None / reduced motion: nothing extra).
(function(){
const R = FXLAB.register;
const lv = l=>{ try{ localStorage.setItem('bramblewood_fx_level', l); if(typeof applyFxLevel === 'function') applyFxLevel(); }catch(e){} };
const keep = (fn, l, ms, ctx)=>{ let was = null; try{ was = localStorage.getItem('bramblewood_fx_level'); }catch(e){} lv(l); fn(ctx); return ctx.wait(ms).then(()=>{ if(was != null) lv(was); }); };
const ready = ()=>{ if(typeof VFXC_LOOKS !== 'object'){ console.error('[FXLAB] vfxc: VFXC_LOOKS is missing (fx-src-extra.txt)'); return false; } return true; };
// [look id, name, the event it is keyed to, what shows, anchor: [first, second]]
const SKILLS = [
  ['stampede', 'Stampede (Overwhelm): the charge through', 'overwhelmHQ: a killing blow\'s spill reaches the castle', 'dust puffs trail from the unit to the castle, a gold ring lands there', ['mine', 'castleFoe']],
  ['ambush', 'Ambush: two shadow slashes', 'hit with ambush: the lurker strikes its facing unit', 'two dark slashes cross the target', ['foe']],
  ['momentum', 'Momentum: gold chevrons climb', 'statusFx momentum: a killing blow adds Attack for good', 'three gold chevrons climb off the unit, a ring', ['mine']],
  ['recoil', 'Recoil: knocked back', 'statusFx recoil: the unit hurts itself with its swing', 'chips fly back off the unit, a dust ring', ['mine']],
  ['bulwark', 'Bulwark: a stone wall rises', 'statusFx bulwark (the wall unit comes down) and a castle blow the wall soaked', 'grey stone blocks rise at the foot, a flat ring', ['mine']],
  ['siege', 'Siege: the castle cracks', 'hitHQ with siege: a siege blow lands on the castle', 'a crack opens on the tile and rubble arcs up', ['castleFoe']],
  ['landslide', 'Landslide: rocks fall', 'fieldTick landslide: the slide hits each unit in its columns', 'rocks drop onto the unit and burst on the ground', ['foe']],
  ['sunshy', 'Sun-shy: squinting in the sun (prop-15)', 'blindMiss by a Sun-shy attacker (it swung wide by day)', 'sun rays flare at the top of the card and a shade drops over it', ['mine']],
  ['purblind', 'Purblind: question marks', 'blindMiss by a Purblind attacker', 'question marks wheel over its head', ['mine']],
  ['molting', 'Molting: shell flakes', 'statusFx shed (molt): the unit grew', 'pale shell flakes drift off the unit, a ring', ['mine']],
  ['fencing', 'Fencing: a precise cross', 'hit by a Fencing attacker', 'two thin blades cross the target', ['foe']],
  ['pack', 'Pack: the link', 'play: a Pack unit comes down beside a packmate', 'a dashed link joins the two units, a ring on the new one', ['mine', 'mine2']],
  ['packLeader', 'Pack Leader: the call', 'play: a Pack Leader comes down', 'two gold rings and links to its pack', ['mine', 'mine2']]
];
const anchor = (ctx, k)=> k === 'mine2' ? ctx.board.mine[2] || ctx.board.mine[0] : /^(mine|foe)$/.test(k) ? ctx.board[k][1] : ctx.board[k];
SKILLS.forEach(([id, name, trig, what, [a, b]])=> R({id:'fun-vfxc-' + id, name, area:'combat-skill', trigger:trig, stage:'board', inGameHook:'renderVfxForEvent: vfxcSkillVfx / vfxcImpact -> vfxcLook(\'' + id + '\')', variants:[
  {key:'VC', label:'VFXC · High: ' + what, play:ctx=>{ if(!ready()) return; return keep(c=> vfxcLook(id, anchor(c, a), b && anchor(c, b)), 'high', 1400, ctx); }},
  {key:'VCM', label:'VFXC · Medium: about 60% of the pieces', play:ctx=>{ if(!ready()) return; return keep(c=> vfxcLook(id, anchor(c, a), b && anchor(c, b)), 'med', 1400, ctx); }},
  {key:'VCL', label:'VFXC · Low / None / reduced motion: nothing extra (the floating words and the sounds stay)', play:ctx=> ctx.wait(500)}]}));
const T = (id, name, trig, hook, hi, lo, fn, ms)=> R({id:'fun-vfxc-text-' + id, name, area:'combat-skill', trigger:trig, stage:'board', inGameHook:hook, variants:[
  {key:'VC', label:'VFXC · High: ' + hi, play:ctx=>{ if(!ready()) return; return keep(fn, 'high', ms, ctx); }},
  {key:'VCM', label:'VFXC · Medium', play:ctx=>{ if(!ready()) return; return keep(fn, 'med', ms, ctx); }},
  {key:'VCL', label:'VFXC · Low / None / reduced motion: ' + lo, play:ctx=>{ if(!ready()) return; return keep(fn, 'low', ms, ctx); }}]});
T('word', 'Status words on a pill', 'a status word floats over a card (Poisoned, Bleeding, Stunned, Shielded, Evaded, Miss ...)', 'floatText: vfxcWordColour', 'dark pills with an edge in the status colour, staggered', 'the same pills (they carry gameplay information)',
  ctx=>{ const el = ctx.board.foe[1]; ['☠ Poisoned', '🩸 Bleeding', '💫 Stunned', 'Evaded!'].forEach((t, i)=> setTimeout(()=> floatText(el, t, 'debuff'), i*140)); }, 1600);
T('lane', 'Numbers never pile up', 'two or more numbers float over one card within 450 ms (a splash, a poison tick plus a hit)', 'floatText: vfxcLane', 'each number starts a step lower and to the side of the last', 'same',
  ctx=>{ const el = ctx.board.foe[1]; [-3, -5, -2].forEach((n, i)=> setTimeout(()=> floatText(el, String(n), 'dmg'), i*40)); }, 1400);
T('size', 'Numbers follow their amount', 'a damage number of 1-2 / 6 / 14+', 'floatText: the amount tier of its size', 'small, middle and huge numbers side by side', 'same (the size tier shows at Low; reduced motion keeps them one size)',
  ctx=>{ [1, 6, 15].forEach((n, i)=> setTimeout(()=> floatText(ctx.board.foe[i] || ctx.board.foe[1], '-' + n, 'dmg'), i*160)); }, 1400);
T('chain', 'Chain counter', 'chainLightning: the bolt jumped to more units', 'renderVfxForEvent: vfxcChain', 'a gold "Chain x3" pill rises over the first unit', 'the pill shows (it fades in place in reduced motion)',
  ctx=> vfxcChain({type:'chainLightning', targetUid:(ctx.board.foe[1].dataset || {}).uid, uids:[1, 2]}), 1400);
T('cave', 'Cave crit: an echo ring (prop-26)', 'a critical hit in a cave (Map 33, Echoes, Cave-in)', 'renderVfxForEvent: vfxcCaveEcho', 'one slow pale ring after the crit lands', 'nothing extra',
  ctx=>{ const m = (typeof matchState !== 'undefined') ? matchState : null; if(m) (m._vfx7 = m._vfx7 || []).push('echoes'); vfxcCaveEcho(ctx.board.foe[1], true); }, 1200);
T('round', 'Round tag with the time-of-day wash (prop-27)', 'roundStart: a round begins', 'renderVfxForEvent: vfxcRoundTag', 'a "Round N" pill at the top of the field, washed warm to cool by the hour', 'nothing extra',
  ctx=>{ const bf = document.getElementById('battlefieldEl'); if(bf && typeof vfxcRoundTag === 'function'){ const m = typeof matchState !== 'undefined' ? matchState : null; if(m) vfxcRoundTag({type:'roundStart', round:3}); } }, 1700);
[['frost', 22, 'Map title: frost on the letters (prop-24)', 'a thin rime grows along the title of Map 22'], ['reeds', 4, 'Map title: letters sway like reeds (prop-25)', 'each letter of Map 4\'s title rises and settles in a wave']].forEach(([k, no, name, hi])=> R({id:'fun-vfxc-text-title-' + k, name, area:'combat-skill', trigger:'Map ' + no + '\'s title card plays (Medium and up, once a session)', stage:'map', inGameHook:'renderConquestSubTab: vfxcTitle(' + no + ')', variants:[
  {key:'VC', label:'VFXC · ' + hi, play:ctx=>{ if(!ready() || !window.FX || !FX.G) return; const l = ctx.map.layout; const p = FX.G.mapTitle(l, {theme:no === 22 ? 'frostfire' : 'water', name:no === 22 ? 'The Rimefire Caldera' : 'Lilypad Reach', icon:no === 22 ? '🌨️' : '🪷', sub:'Map ' + no, style:'banner'}); vfxcTitle(no, 0); return p; }},
  {key:'VCL', label:'VFXC · Low / reduced motion: the title plays as it did', play:ctx=> ctx.wait(400)}]}));
})();
