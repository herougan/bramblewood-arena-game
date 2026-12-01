// Package UIFX1 (2026-12-01): TEXTFX1 text effects (dance, jiggle, flicker, gradient; CSS .tfx-* in arena_template.html, markup as arena_app.js
// textFxHTML) and ANIM2's quicker Twin Strike (the game's beat: delayForEvent x ANIM2_K, animMs's wind-up x 0.5 on the extra swing). Labels start "UIFX1 ·".
(function(){
const R = FXLAB.register;
const esc = t=> String(t).replace(/[&<>"]/g, c=> ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'})[c]);
// the same markup textFxHTML writes (the lab has no arena_app.js)
const fx = (text, kind)=> kind !== 'dance' ? `<span class="tfx tfx-${kind}">${esc(text)}</span>`
  : `<span class="tfx tfx-dance"><span class="sr-only">${esc(text)}</span>${[...text].map((ch, i)=> `<span aria-hidden="true" style="--i:${i}">${ch === ' ' ? '&nbsp;' : esc(ch)}</span>`).join('')}</span>`;
const show = (ctx, html, cls)=>{ const d = document.createElement('div'); d.className = cls || '';
  d.style.cssText = cls ? '' : 'position:absolute; left:50%; top:40%; translate:-50% -50%; z-index:30; font:900 34px/1.1 "Baloo 2", system-ui, sans-serif; color:var(--ink); white-space:nowrap;';
  d.innerHTML = html; ctx.root.appendChild(d); return ctx.wait(3000).then(()=> d.remove()); };
R({id:'fun-text-fx', name:'Text effects (TEXTFX1)', stage:'ui', trigger:'Boss title, Funky Spores banner, a Rare-and-up pull\'s rarity, Home\'s Next chip',
  note:'TEXTFX1: four CSS text effects (the gradient stops are --tfx-g1/g2/g3, picked in the Wardrobe name-effect tab, UIQUICK3). Translate / rotate / scale / opacity and a sliding background only; still under reduced motion and Effects Off.',
  inGameHook:'arena_app.js textFxHTML(text, kind): bossEntrance (jiggle; the Dragon Lair flicker), funkyBanner (dance), the pack opener\'s .po2-rar (gradient), Home\'s .home-sub (gradient)', variants:[
  {key:'A', label:'UIFX1 · Dance: the letters bob in a wave', play:ctx=> show(ctx, fx('Funky Spores', 'dance'))},
  {key:'B', label:'UIFX1 · Jiggle: a short wobble now and then (a boss\'s name)', play:ctx=> show(ctx, fx('The Morel Monarch', 'jiggle'))},
  {key:'C', label:'UIFX1 · Flicker: a lantern\'s uneven glow (the Dragon Lair)', play:ctx=> show(ctx, fx('Emberwyrm', 'flicker'))},
  {key:'D', label:'UIFX1 · Gradient: colours slide through the letters', play:ctx=> show(ctx, fx('Next: Map 3 · Clovermead', 'gradient'))},
  {key:'F', label:'UIFX1 · Gradient, picked: sunset (3 stops, --tfx-g1/g2/g3)', play:ctx=> show(ctx, fx('Bramble Knight', 'gradient').replace('class="tfx', 'style="--tfx-g1:#ffb347;--tfx-g2:#ff5e62;--tfx-g3:#c471f5" class="tfx'))},
  {key:'G', label:'UIFX1 · Gradient, picked: two stops (ocean)', play:ctx=> show(ctx, fx('Bramble Knight', 'gradient').replace('class="tfx', 'style="--tfx-g1:#43e97b;--tfx-g2:#4facfe;--tfx-g3:#43e97b" class="tfx'))},
  {key:'E', label:'UIFX1 · The Funky Spores banner (dance in three colours)', play:ctx=> show(ctx, '🍄 ' + fx('Funky Spores', 'dance'), 'tfx-banner tfx-funky')}]});
// ANIM2: the game's own lunge timing, before and after (wind-up 390 -> 195 ms, beat 900 -> 540 ms at 1x)
const lunge = (ctx, card, up, windup)=> ctx.gsap.timeline().to(card, {y: up ? 14 : -14, duration: windup/1000, ease:'power2.out'}).to(card, {y: up ? -40 : 40, duration:.18, ease:'power3.in'}).to(card, {y:0, duration:.3, ease:'back.out(2)'});
const twin = (ctx, fast)=>{ const a = ctx.board.mine[1], t = ctx.board.foe[1]; if(!a) return ctx.wait(400);
  const w1 = 390, gap = fast ? 900*0.6 : 900, w2 = fast ? 195 : 390;
  lunge(ctx, a, true, w1); if(t) ctx.wait(w1 + 180).then(()=> ctx.float(t, '-2', 'dmg'));
  return ctx.wait(gap).then(()=>{ ctx.float(a, '⚔⚔ Twin Strike!', 'quick'); return ctx.wait(fast ? 60 : 150); })
    .then(()=>{ lunge(ctx, a, true, w2); if(t) ctx.wait(w2 + 180).then(()=> ctx.float(t, '-2', 'dmg')); return ctx.wait(900); }); };
R({id:'fun-twin-strike-pace', name:'Twin / Triple Strike pace (ANIM2)', stage:'board', trigger:'A Twin Strike, Encore or Coffee swing',
  note:'ANIM2: the extra swing winds up in half the time and the gap before it is 60% (every speed setting: applied before the speed divides).',
  inGameHook:'arena_app.js anim2MarkMultiStrike (the replay marks gap / cue / swing), delayForEvent and animMs read the marks', variants:[
  {key:'A', label:'UIFX1 · Before: both swings at the full beat', play:ctx=> twin(ctx, false)},
  {key:'B', label:'UIFX1 · After: the second swing comes quicker', play:ctx=> twin(ctx, true)}]});
})();
