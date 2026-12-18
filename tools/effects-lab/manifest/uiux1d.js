// 2026-12-18 (package UIUX1-D, owner pick 12-16 22:59): the Conquest map's boss reveal ("Reveal A"): mist slides off to both sides, the eyes light, the name lands. Pure CSS (.map-boss in arena_template.html), no new art.
(function(){
const R = FXLAB.register;
const play = (cls)=> async ctx=>{ const host = ctx.map.layout || ctx.map.el; if(!host) return;
  const el = document.createElement('section'); el.className = 'map-boss is-ready'; el.style.cssText = 'position:absolute; left:50%; top:12%; transform:translateX(-50%); z-index:30;';
  el.innerHTML = '<div class="mb-face"><span class="mb-emoji">👑</span><span class="mb-eyes"><i></i><i></i></span><span class="mb-mist"><b class="ml"></b><b class="mr"></b></span></div><b class="mb-name">The Gannet Queen</b><p class="mb-sub">Scroll for the trail ↓</p>';
  el.classList.remove('is-ready'); el.classList.add('is-locked'); host.appendChild(el); await ctx.wait(1300);
  el.classList.remove('is-locked'); el.classList.add('is-ready', cls); await ctx.wait(2600); el.remove(); };
R({id: 'map-boss-reveal-uiux1d', area: 'Map (UIUX1-D)', name: 'Boss reveal: the mist lifts', stage: 'map', trigger: 'the first time a map is opened with its boss unlocked (after the travel, title card and story beat)',
  inGameHook: 'renderConquestSubTab → mapBossWire', note: 'CSS only; the pane scrolls him to the centre. Reduced motion: a fade (B).', variants: [
    {key: 'A', label: 'UIUX1-D · Mist slides off both sides, eyes light, the name lands', play: play('reveal-mist')},
    {key: 'B', label: 'UIUX1-D · Reduced motion: a fade', play: play('reveal-fade')}]});
})();
