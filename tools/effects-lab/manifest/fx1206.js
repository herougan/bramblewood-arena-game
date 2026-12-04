// Package FX1206 (2026-12-05; plan docs/design/fx45-2026-12-04.md, F4-F6): the looks for the Maps 21-35 skills that had none, played by the game's own
// fx1206Look (arena_app.js FX1206 block, copied in through fx-src-extra.txt). Ids fun-fx1206-* (outside the inventory, like FX1205's); key F13 (labels start
// "FX1206 ·"), F13L the Effects Low version, F13R the reduced-motion version (the pip's 250 ms flash and the cue). Renewal keeps Cleanse's look (sk-cleanse).
(function(){
const R = FXLAB.register, mine = (ctx, i)=> ctx.board.mine[i == null ? 1 : i], foe = (ctx, i)=> ctx.board.foe[i == null ? 1 : i];
const ready = ()=>{ if(typeof fx1206Look !== 'function'){ console.error('[FXLAB] fx1206: fx1206Look is missing (fx-src-extra.txt)'); return false; } try{ if(typeof SoundKit !== 'undefined') fx1206Install(SoundKit); }catch(e){} return true; };
const cue = (ctx, kind)=> ctx.wait(FX1206[kind].at).then(()=> ctx.sound(FX1206[kind].cue));
// three variants an entry: High, Low, reduced motion (the flash). pick(ctx) -> [a, b] as the game passes them; pre(ctx, a): the game's own look at that moment
const three = (id, name, trigger, hook, hi, lo, kind, pick, o, pre)=> R({id, name, area:'combat-skill', trigger, stage:'board', inGameHook:hook, variants:[
  {key:'F13', label:'FX1206 · ' + hi, play:ctx=>{ if(!ready()) return; const [a, b] = pick(ctx); if(pre) pre(ctx, a); cue(ctx, kind); fx1206Look(kind, a, b, Object.assign({level:'high'}, o)); return ctx.wait(1500); }},
  {key:'F13L', label:'FX1206 · Effects Low: ' + lo, play:ctx=>{ if(!ready()) return; const [a, b] = pick(ctx); if(pre) pre(ctx, a); cue(ctx, kind); fx1206Look(kind, a, b, Object.assign({level:'low'}, o)); return ctx.wait(1500); }},
  {key:'F13R', label:'FX1206 · Reduced motion: the pip holds a flat colour for 250 ms, the cue plays', play:ctx=>{ if(!ready()) return; const [a] = pick(ctx); cue(ctx, kind); fx1206Flash(a.x != null && !a.getBoundingClientRect ? mine(ctx) : a, kind); return ctx.wait(700); }}]});
const slot = ctx=> (ctx.board.rowMine && ctx.board.rowMine.querySelector('.board-card.empty-slot')) || mine(ctx, 2);
const pile = ctx=> (ctx.root && ctx.root.querySelector('#dropDiscard')) || ctx.board.pillsMine || mine(ctx);
three('fun-fx1206-forge', 'Forge Weapon: the blade laid', 'a Forge Weapon unit lays its Forged Blade (each round, while Ready)', 'fx1206Vfx: equipLaid {forged, byUid, pid, slot}',
  'Its pip pops, the hammer strikes twice with sparks (FX.V.repairSparks), a blade arcs into the free slot, which bumps (SkillFX.lootArc; forgeRing)', 'the pip and the blade', 'forge', ctx=> [mine(ctx, 0), slot(ctx)]);
three('fun-fx1206-excavate', 'Excavate: a Fossil dug up', 'an Excavate unit is played: graveyard creatures return as Fossils', 'fx1206Vfx: spawn {kind:revive, fossil}, 140 ms in; the summon portal steps aside',
  'A dust ring on the Fossil\'s slot, stone chips fly, a stone tint fades off it; the digger\'s pip pops (fossilDig)', 'one dust ring and the tint', 'excavate', ctx=> [mine(ctx, 0), mine(ctx, 1)]);
three('fun-fx1206-skyfall', 'Skyfall: the rock from the sky', 'a Missile trigger\'s blow (Skyfall\'s family) or Skyfall on play lands on a random enemy', 'fx1206SkyHit from the ranged branch: the thrown glyph and its launch sound step aside',
  'A rock falls out of the sky onto the target, its shadow growing, and lands with the blow: dust, chips (skyWhistle)', 'the rock, its shadow, one dust ring', 'skyfall', ctx=> [foe(ctx), mine(ctx)], {impact:700});
three('fun-fx1206-kinrally', 'Kin Rally: the ally-played spark', 'you play one of its Kin; that unit gets +N/+N', 'fx1206Vfx: namedBuff after its onAllyPlayed trigger (the +N/+N is the game\'s statChangeVfx)',
  'A spark runs from the played ally to the Kin Rally unit, whose pip pops (kinHorn)', 'the spark and the pip', 'kinRally', ctx=> [mine(ctx, 0), mine(ctx, 2)]);
three('fun-fx1206-armourer', 'Armourer: the ally-played spark and glint', 'you play an ally while it is Ready; the ally gets +0/+N', 'fx1206Vfx: namedBuff (Health only) after its onAllyPlayed trigger',
  'A spark runs from the played ally to the Armourer, whose pip pops, and a steel glint runs over the ally (armourTing)', 'the spark and the pip', 'armourer', ctx=> [mine(ctx, 0), mine(ctx, 2)]);
three('fun-fx1206-grant', 'Grant: the ally-played spark', 'you play an ally; it is granted a skill (the game floats 🎁 and the skill)', 'fx1206Vfx: statusFx grant (another hook: the spark runs from the granter to the ally)',
  'A spark runs from the played ally to the granting unit, whose trigger pip pops (grantChime)', 'the spark and the pip', 'grant', ctx=> [mine(ctx, 0), mine(ctx, 2)]);
three('fun-fx1206-darkness', 'Inherent Darkness: its ★ pip', 'Inherent Darkness: a Dark Point each Ready', 'fx1206Vfx: devilry {uid, amount: its Inherent Darkness}, 400 ms in, after FX.B\'s ★ (dark-inherent)',
  'FX.B\'s ★ gathers over the card; as it lands the ★ pip pops and dark motes lift off it (darkTick)', 'FX.B\'s ★ and the pip', 'darkness', ctx=> [foe(ctx, 0)], null,
  (ctx, a)=>{ try{ window.FX && FX.B && FX.B.devilryStar && FX.B.devilryStar(a); }catch(e){} });
three('fun-fx1206-coreevil', 'Core Evil: the pitch flare', 'a Core Evil card is pitched (+1 Dark Point)', 'fx1206Vfx: devilry {pitch}: yours as the card lands in the pile (as ui16PitchToGrave lands it: the hand-off m._fx1206Pitch from discardCardByUid), the CPU\'s at its pitch slot',
  'A dark flare where the card sinks, its ★ rises, embers lift (darkTick)', 'one dark ring', 'coreEvil', ctx=> [pile(ctx)]);
})();
