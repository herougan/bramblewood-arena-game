// Package VFX1207 (2026-12-07; proposals docs/design/vfx-proposals-2026-12-06.json): the field and map accents (arena_app.js VFX1207 block: VFX7_LOOKS, vfx7Burst), the core loop's
// juice (vfx7Hit, vfx7Land, vfx7Death, vfx7End). Ids fun-vfx1207-<look>; key V7 (High), V7M (Medium), V7L (Low: nothing drawn), V7R (reduced motion: nothing drawn).
(function(){
const R = FXLAB.register;
const LOOKS = [
  ['stillWater', 'Still Water (Lilypad Reach)', 'pale ripples spread on the water'],
  ['seaSurge', 'Sea Surge (Sea Grotto)', 'foam bands and spray surge up the board'],
  ['cypressKnees', 'Cypress Knees (Gatorback Swamp)', 'low green mist creeps along the floor'],
  ['mangroveRoots', 'Mangrove Roots (Mangrove Shallows)', 'drips fall from the roots'],
  ['lianas', 'Lianas (Canopy)', 'leaves spiral down from the vines'],
  ['stranglerFig', 'Strangler Fig (Deep Jungle)', 'dark leaves drift down'],
  ['eyesInWater', 'Eyes in the Water (Sable Swampmire)', 'two pairs of amber eyes blink in the water'],
  ['owlCalls', 'Owl Calls (Old Bramble)', "an owl's eyes blink at the top edge, a feather drifts down"],
  ['wolfHowl', 'Wolf Howl (Pinewood Taiga)', 'cold breath and moon glints'],
  ['tremors', 'Tremors (Eye of the Volcano)', 'dust shakes loose from above'],
  ['echoes', 'Echoes (Caves & Alcoves)', 'rings echo out from the centre'],
  ['frogChorus', 'Frog Chorus (Murgle Mayhem)', 'green frogs hop, rings widen on the water'],
  ['fernThicket', 'Fern Thicket (Redwood Deep)', 'fronds and spores drift'],
  ['prairieGrass', 'Prairie Grass (Long Grass)', 'gold seed streaks blow across'],
  ['oceanSwell', 'Ocean Swell (Open Blue)', 'a wide soft swell rolls up the board'],
  ['driftingFloes', 'Drifting Floes (The Ice Floes)', 'ice chips slide across'],
  ['thinIce', 'Thin Ice (Frostfen)', 'glints crack across the ice'],
  ['geyser', 'Geyser (Rimefire Springs)', 'steam columns and hopping droplets'],
  ['caveIn', 'Cave-in (Caves & Alcoves)', 'pebbles fall, dust hangs'],
  ['waterfallSpray', 'Waterfall Spray (Waterfall Gorge)', 'spray beads rise'],
  ['burrowDust', 'Burrow Dust (The Long Burrow)', 'brown dust motes drift'],
  ['floodedForest', 'Flooded Forest (Jungle River)', 'teal ripples spread'],
  ['jungleDusk', 'Jungle Dusk (Deep Jungle)', 'amber fireflies wander'],
  ['glowingFungi', 'Glowing Fungi (Deep Jungle)', 'cyan spores rise'],
  ['puffballs', 'Puffballs (The Mycelium Deep)', 'tan spore puffs rise'],
  ['monsoon', 'Monsoon (Deep Jungle)', 'slanting rain streaks'],
  ['coveTide', "Cove Tide (Smugglers' Grotto)", 'a foam line runs up, shell glints'],
  ['risingWater', 'Rising Water (The Sunken Grove)', 'drops and rings rise'],
  ['reflections', 'Reflections (The Glimmer Depths)', 'gold glints flicker'],
  ['blackWater', 'Black Water (The Deep Dark)', 'dark bubbles rise'],
  ['tunnelWind', 'Tunnel Wind (Ice Hollow)', 'wind streaks blow down toward your side'],
  ['map2', 'Clovermead: drifting seed fluff (prop-01)', 'white fluff drifts on the breeze'],
  ['map5', 'Gannet Cliffs: foam at the cliff foot (prop-11)', 'foam lines at the floor'],
  ['map11', 'Old Bramble: moth flutter (prop-02)', 'three pale moths flutter'],
  ['map17', 'Savanna Reaches: long grass bends (prop-12)', 'grass streaks sweep across'],
  ['map20', 'Pale Desert: heat shimmer (prop-10)', 'faint bands wobble over the salt'],
  ['map21', 'Pinewood Taiga: snow slips off the branches (prop-14)', 'clumps fall from the top'],
  ['map23', 'Ice Hollow: breath mist and drip glints (prop-03)', 'a cold mist and a glint down an icicle'],
  ['map24', 'Frostfen: slow falling snow (prop-04)', 'large flakes fall'],
  ['map26', 'Edelweiss Meadow: pollen shimmer (prop-05)', 'pollen specks twinkle'],
  ['map28', 'Rimefire Springs: rising steam (prop-06)', 'steam wisps rise'],
  ['map30', 'Basalt Steps: cooling glow (prop-13)', 'embers glow low'],
  ['map34', 'Waterfall Gorge: spray haze (prop-07)', 'a faint haze at the rim'],
  ['map35', 'Bamboo Forest: falling leaves (prop-08)', 'single leaves spiral down'],
  ['map36', 'Jungle River: night beetles and low mist (prop-09)', 'beetle glows blink over mist'],
  ['win', 'Victory: gold glints', 'glints sparkle over the board with the sign'],
  ['lose', 'Defeat: drifting ash', 'ash falls over the board'],
  ['castleDust', 'Castle destroyed: rubble dust', 'dust and rubble at the fallen castle']
];
const ready = ()=>{ if(typeof vfx7Burst !== 'function'){ console.error('[FXLAB] vfx1207: vfx7Burst is missing (fx-src-extra.txt)'); return false; } return true; };
const box = ctx=>{ const el = ctx.board.el, r = el && el.getBoundingClientRect(); return r && r.width ? r : {left:0, top:0, width:320, height:420}; };
LOOKS.forEach(([id, name, what])=> R({id:'fun-vfx1207-' + id, name, area:'field', trigger:'a fight\'s round start (Effects Medium and High)', stage:'board', inGameHook:'vfx1207Round: vfx7Burst(\'' + id + '\') over #battlefieldEl', variants:[
  {key:'V7', label:'VFX1207 · High: ' + what, play:ctx=>{ if(!ready()) return; vfx7Burst(id, box(ctx), {level:'high', salt:3}); return ctx.wait(3600); }},
  {key:'V7M', label:'VFX1207 · Medium: about 60% of the sprites', play:ctx=>{ if(!ready()) return; vfx7Burst(id, box(ctx), {level:'med', salt:3}); return ctx.wait(3600); }},
  {key:'V7L', label:'VFX1207 · Low / reduced motion: nothing is drawn (the field\'s rule is in its pill and the log)', play:ctx=> ctx.wait(600)}]}));
const hit = (id, name, trig, fn, ms)=> R({id:'fun-vfx1207-' + id, name, area:'combat-attack', trigger:trig, stage:'board', inGameHook:'renderVfxForEvent: ' + trig, variants:[
  {key:'V7', label:'VFX1207 · High', play:ctx=>{ if(typeof vfx7Hit !== 'function') return; return keep(fn, 'high', ms, ctx); }},
  {key:'V7M', label:'VFX1207 · Medium: rings only', play:ctx=>{ if(typeof vfx7Hit !== 'function') return; return keep(fn, 'med', ms, ctx); }},
  {key:'V7L', label:'VFX1207 · Low / reduced motion: nothing extra (the number, flash and sound stay)', play:ctx=> ctx.wait(500)}]});
const lv = l=>{ try{ localStorage.setItem('bramblewood_fx_level', l); if(typeof applyFxLevel === 'function') applyFxLevel(); }catch(e){} };
const keep = (fn, l, ms, ctx)=>{ let was = null; try{ was = localStorage.getItem('bramblewood_fx_level'); }catch(e){} fn(ctx, l); return ctx.wait(ms).then(()=>{ if(was != null) lv(was); }); }; // the lab's own Effects level comes back
hit('hit-medium', 'Hit size: a 4-7 damage blow', 'a hit of 4-7 damage: one ring on the target', (ctx, l)=>{ lv(l); vfx7Hit(ctx.board.foe[1], 5, {type:'physical'}); }, 700);
hit('hit-heavy', 'Hit size: a heavy blow (8+)', 'a hit of 8+ damage: a bigger ring and a ray burst (High)', (ctx, l)=>{ lv(l); vfx7Hit(ctx.board.foe[1], 10, {type:'fire'}); }, 700);
hit('hit-crit', 'Hit size: a critical blow', 'a crit: gold double ring and two ray bursts (High)', (ctx, l)=>{ lv(l); vfx7Hit(ctx.board.foe[1], 12, {type:'physical', crit:true}); }, 800);
hit('hit-castle', 'Hit size: a castle blow', 'a hit on a castle: ring and ray burst on its tile', (ctx, l)=>{ lv(l); vfx7Hit(ctx.board.castleFoe, 6, {type:'physical', hq:true}); }, 700);
hit('land', 'Card landing: dust under the card', 'a card lands on the board (playLandingImpact)', (ctx, l)=>{ lv(l); vfx7Land(ctx.board.mine[1], 20); }, 800);
hit('feeble', 'Feeble: the attacker\'s soft sag', 'a Feeble unit\'s blow lands at half (hit mods include feeble)', (ctx, l)=>{ lv(l); vfx7Feeble(ctx.board.mine[1]); }, 900);
hit('death', 'Death: ground ring and rising motes', 'a unit dies (deathVfx)', (ctx, l)=>{ lv(l); vfx7Death(ctx.board.foe[1]); }, 1000);
})();
