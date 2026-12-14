// Package TILES1-FIELDS20 (2026-12-14, owner's design session 12-13, MAPS 0-40 fields): the tile fields' own moments (arena_app.js tf20Vfx; the tiles
// keep TILES1-CORE's marks and CD1's living looks). Ids fx-tf20-<field>, key TF20. Each plays its SoundKit cue and its look on the stage's cards.
(function(){
const R = FXLAB.register, A = ()=> window.FX && window.FX.A, foe = (ctx, i)=> ctx.board.foe[i == null ? 1 : i], mine = (ctx, i)=> ctx.board.mine[i == null ? 1 : i];
const cue = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} };
const rings = (ctx, color)=>{ if(typeof tf20Ring !== 'function') return; [mine(ctx, 0), foe(ctx, 0), mine(ctx, 2), foe(ctx, 2)].forEach((el, i)=> tf20Ring(el, color, 90*(i >> 1) + 40*(i & 1))); };
const entry = (id, name, trigger, hook, label, play, ms)=> R({id:'fx-tf20-' + id, name, area:'field', trigger, stage:'board', duration:ms, inGameHook:hook, variants:[{key:'TF20', label:'TF20 · ' + label, play:ctx=>{ play(ctx); return ctx.wait(ms); }}]});
entry('gator', 'Gator Channels: the channels fill', 'the fight starts on Map 6: Deep Water on 2 slots a side', 'tf20Vfx: fieldTick gatorChannels (ev.cols)', 'a blue ring on each channel slot, the channelsRise cue',
  ctx=>{ cue('channelsRise'); rings(ctx, '#3f9bd6'); }, 1000);
entry('branches', 'High Branches: the boughs settle', 'the fight starts on Map 18: High Ground on 2 slots a side', 'tf20Vfx: fieldTick highBranches (ev.cols)', 'a green ring on each branch slot, the branchRustle cue',
  ctx=>{ cue('branchRustle'); rings(ctx, '#5f9a3c'); }, 1000);
entry('mudflats', 'Mud Flats: the Ebb bares the mud', 'each Ebb on Map 13: Mud on 2 slots a side (a unit there sinks in)', 'tf20Vfx: fieldTick mudFlats (empty slots); a unit there splats with its floorTick wait (eqVfx)', 'mud splats on four slots, the mudSplat cue',
  ctx=>{ cue('mudSplat'); if(typeof cd1MudSplat === 'function') [mine(ctx, 0), foe(ctx, 0), mine(ctx, 2), foe(ctx, 2)].forEach(el=> cd1MudSplat(el)); }, 900);
entry('stalactites', 'Stalactites: one drops on a unit', 'a round on Map 9, 1 in 4: 2 to a unit, its slot Rubble', 'tf20Vfx: fieldTick stalactites (ev.uid), then stalactiteHit floats the number', 'stone spires fall on one card, the stalactiteDrop cue',
  ctx=>{ cue('stalactiteDrop'); if(A() && A().landslide) A().landslide([foe(ctx)], {host: ctx.board.el, spire: true}); }, 1400);
entry('timberfall', 'Timberfall: a redwood comes down', 'a round on Map 12, 1 in 4: 4 to both units of a column, both slots Rubble', 'tf20Vfx: fieldTick timberfall (ev.uids, ev.col), the board rumbles', 'logs fall on a column (both sides), the timberFall cue',
  ctx=>{ cue('timberFall'); if(A() && A().landslide) A().landslide([mine(ctx), foe(ctx)], {host: ctx.board.el, log: true}); }, 1600);
entry('chill', 'Desert Chill: the night freezes', 'each night round on Map 20: a unit a side gets a freeze counter', 'tf20Vfx: fieldTick desertChill (ev.uid)', 'the frost chill on a card a side, the nightChill cue',
  ctx=>{ cue('nightChill'); const F = window.SkillFX; if(F && F.frostChill){ F.frostChill(mine(ctx)); F.frostChill(foe(ctx)); } }, 1100);
})();
