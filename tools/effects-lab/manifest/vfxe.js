// Package VFXE (2026-12-07, owner 14:13 "one additional vfx/card vfx/shader"): the card close-up's holographic foil shader
// (bramblewood-shaders.js: foil / foilOff / foilStrength; hooked in openCardDetail and its close). Id fun-vfxe-foil; keys VE (Epic and up), VER (Rare),
// VES (a Shiny copy), VEC (Common), VEL (Effects Low / None / reduced motion / no WebGL). Move the pointer over the card: the band follows it.
(function(){
const R = FXLAB.register;
// the tile's own picture, or a small painted stand-in (few fixture tiles carry one); the foil reads the picture's pixels
const art = t=>{ const ico = t && t.querySelector('.ico'); if(!ico) return null;
  if(!ico.querySelector('img')){ const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d');
    for(let y = 0; y < 32; y++) for(let x = 0; x < 32; x++){ g.fillStyle = `hsl(${110 + y*4}, 45%, ${28 + ((x*7 + y*13) % 9)*6}%)`; g.fillRect(x, y, 1, 1); }
    const im = new Image(); im.className = 'card-art-img'; im.src = c.toDataURL(); ico.appendChild(im); }
  return ico; };
const play = (tier, shiny)=> ctx=>{ const t = ctx.cards[1] || ctx.cards[0], ico = art(t);
  if(!window.BramblewoodShaders || !ico || !BramblewoodShaders.foil(ico, {tier, shiny})) return ctx.wait(400);
  return Promise.resolve(ctx.tilt(t, 3600)).then(()=> BramblewoodShaders.foilOff()); };
R({id:'fun-vfxe-foil', name:'Card close-up: holographic foil shader', area:'foil', stage:'cards', trigger:'the card close-up opens (Codex, deck editor; openCardDetail) at Effects Medium or High with shaders on',
  inGameHook:'openCardDetail -> BramblewoodShaders.foil(.ico, {tier, shiny}); its close -> BramblewoodShaders.foilOff()', variants:[
  {key:'VE', label:'VFXE · Epic and up: full band and sparkles, stepped on the art\'s pixel grid', play:play('epic', false)},
  {key:'VER', label:'VFXE · Rare (Very / Super Rare too): light, half strength, fewer sparkles', play:play('rare', false)},
  {key:'VES', label:'VFXE · a Shiny or foil copy: always full, whatever its rarity', play:play('common', true)},
  {key:'VEC', label:'VFXE · Common / Uncommon: no shader (a foil copy keeps its CSS foil)', play:play('common', false)},
  {key:'VEL', label:'VFXE · Effects Low: the CSS foil only; None / reduced motion: nothing moves; no WebGL: the CSS foil', play:ctx=> ctx.wait(400)}]});
})();
