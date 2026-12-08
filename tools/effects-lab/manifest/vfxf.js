// Package VFXF (2026-12-08, owner 11-28 "tribe flourishes (a Swarm of Ants makes this, a Swarm of birds makes that)"): Swarm's look by the attacker's Swarm Type
// (arena_app.js VFXF block: VFXF_FAMILIES, vfxfFamily, VFXF_LOOKS, vfxfLook, vfxfSwarm; the hook is labSkillFx's Swarm hit; the cue is FX.V's swarmBuzz(fam)).
// Ids fun-vfxf-<family>; key VF (High, six allies: 16 pieces), VFS (High, one ally: 6 pieces), VFM (Medium: about 60% of the pieces), VFL (Low / None / reduced motion: nothing).
(function(){
const R = FXLAB.register;
const lv = l=>{ try{ localStorage.setItem('bramblewood_fx_level', l); if(typeof applyFxLevel === 'function') applyFxLevel(); }catch(e){} };
const keep = (fn, l, ms, ctx)=>{ let was = null; try{ was = localStorage.getItem('bramblewood_fx_level'); }catch(e){} lv(l); fn(ctx); return ctx.wait(ms).then(()=>{ if(was != null) lv(was); }); };
const ready = ()=>{ if(typeof vfxfLook !== 'function'){ console.error('[FXLAB] vfxf: vfxfLook is missing (fx-src-extra.txt)'); return false; } return true; };
const cue = fam=>{ try{ SoundKit.swarmBuzz(fam); }catch(e){} };
// [family, name, the Types that pick it, what shows, the sound]
const FAMS = [
  ['ants', 'Ants: the marching line', 'Ant, Insect, Arachnid, Myriapod (Tunnel Ant, Soldier Ant, Beetle Grunt, Wolf Spider Mother)', 'a line of tiny ants runs from the attacker\'s edge to the target\'s, then piles on in a climbing heap', 'the insect flutter'],
  ['bees', 'Bees and wasps: the stinging cloud', 'Bee, Wasp, Hornet, Fly, Gnat (Bee Knight, Cinder Hornet, Carrion Fly Swarm)', 'a buzzing cloud weaves over and mobs the target; a few gold stinger streaks dart in with the blow', 'a brighter buzz'],
  ['birds', 'Birds: the V swoop', 'Bird (Kittiwake Flock, Snow Bunting Archer)', 'a small V of birds swoops in an arc, tightens, pecks twice and lifts off', 'three chirps'],
  ['fish', 'Fish and sea life: the wheeling school', 'Fish, Ocean, Crustacean, Cephalopod, Cnidaria (Sea Bass, Arctic Cod, Krill Swarm, Salp)', 'a school streams over and wheels three quarters round the target, then darts off; a bubble or two rise', 'a bubbly swirl'],
  ['rodents', 'Rodents: the zigzag scurry', 'Rodent, Lagomorph (Lemming Swarm, Hedge Changeling)', 'small shapes dart low in zigzags, nibble with two tiny hops and scatter', 'a low patter and a squeak'],
  ['canines', 'Canines: the howl and the ring of slashes', 'Canid, Hyaenid (any wolf, dog, fox or hyena given Swarm)', 'a howl ripple rings out of the attacker, then quick slashes flash round the target in a ring', 'a short howl'],
  ['reptiles', 'Reptiles and amphibians: the hop and splash', 'Reptile, Amphibian (any lizard, snake, turtle, frog or newt given Swarm)', 'small bodies bound to the target in three hops, a flat splash ring and drops where they land', 'two hops and a splash']
];
FAMS.forEach(([f, name, who, what, snd])=> R({id:'fun-vfxf-' + f, name:'Swarm: ' + name, area:'combat-skill', trigger:'a Swarm unit with its bonus up hits (once a round a unit); its family from its Swarm Types: ' + who, stage:'board',
  inGameHook:'renderVfxForEvent: labSkillFx hit -> vfxfSwarm -> vfxfLook(\'' + f + '\'); sound FX.V swarmBuzz(\'' + f + '\') (' + snd + ')', variants:[
  {key:'VF', label:'VFXF · High, six allies (16 pieces): ' + what, play:ctx=>{ if(!ready()) return; cue(f); return keep(c=> vfxfLook(f, c.board.mine[1], c.board.foe[1], 6, 480), 'high', 1300, ctx); }},
  {key:'VFS', label:'VFXF · High, one ally: fewer pieces (6; 4 + 2 a Swarm point, 16 at most)', play:ctx=>{ if(!ready()) return; cue(f); return keep(c=> vfxfLook(f, c.board.mine[1], c.board.foe[1], 1, 480), 'high', 1300, ctx); }},
  {key:'VFM', label:'VFXF · Medium: about 60% of the pieces', play:ctx=>{ if(!ready()) return; cue(f); return keep(c=> vfxfLook(f, c.board.mine[1], c.board.foe[1], 6, 480), 'med', 1300, ctx); }},
  {key:'VFL', label:'VFXF · Low / None / reduced motion / a hidden tab: no flourish (the sound stays)', play:ctx=>{ cue(f); return ctx.wait(500); }}]}));
R({id:'fun-vfxf-none', name:'Swarm: no family (FX6\'s bug crawl stays)', area:'combat-skill', trigger:'a Swarm unit whose Types match no family hits (Cave Bat Swarm, Ice Worm)', stage:'board', inGameHook:'labSkillFx hit -> vfxfSwarm returns 0 -> bugCrawlVfx(a, {n:10})', variants:[
  {key:'VF', label:'VFXF · small bugs crawl out of the attacker and fade (as before VFXF), the insect flutter', play:ctx=>{ cue(null); if(typeof bugCrawlVfx === 'function') bugCrawlVfx(ctx.board.mine[1], {n:10}); return ctx.wait(1200); }}]});
})();
