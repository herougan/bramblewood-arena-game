// Package VFX4 (2026-11-29, standing VFX line in docs/action-items.md: boss VFX, owner 11-27 09:55): Batch V lab registrations of the boss
// looks (bramblewood-fx-v.js section 7, window.FX.V), key V4 (labels start "VFX4 ·"); each "Low" variant passes {level:'low'} (Effects Low).
// Families per fight: docs/design/vfx1-2026-11-27.md "VFX4 boss looks". GIFs: docs/screens/vfx4/.
(function(){
const R = FXLAB.register, V = ()=> window.FX.V, foe = (ctx, i)=> ctx.board.foe[i == null ? 1 : i], mine = (ctx, i)=> ctx.board.mine[i == null ? 1 : i];
const LOW = {level:'low'}, after = (ctx, p, ms)=> Promise.resolve(p).then(()=> ctx.wait(ms || 250));
const two = (id, hook, hi, lo, fn)=> R({id, stage:'board', inGameHook:hook, variants:[
  {key:'V4', label:'VFX4 · ' + hi, play:ctx=> after(ctx, fn(ctx, {}))},
  {key:'V4L', label:'VFX4 · Effects Low: ' + lo, play:ctx=> after(ctx, fn(ctx, LOW))}]});
R({id:'sum-boss-crown', stage:'board', inGameHook:'bossEntrance → fxHook bossArrive: every boss as its versus opener closes (with the old rumble); the family\'s big look follows 750 ms on (FX.V.bossFamily by fight key)', variants:[
  {key:'V4', label:'VFX4 · A pixel crown drops onto the bramble, squashes as it lands, a stomp ring, dust, two sparks (1 s; crownClang)', play:ctx=> after(ctx, V().bossCrown(ctx.board.castleFoe), 300)},
  {key:'V4B', label:'VFX4 · World / campaign / raid boss: a bigger crown, two rings', play:ctx=> after(ctx, V().bossCrown(ctx.board.castleFoe, {big:true}), 300)},
  {key:'V4F', label:'VFX4 · The crown, then the Cage family\'s big look over the bramble (The Grove Warden, 5-A-4)', play:ctx=> V().bossCrown(ctx.board.castleFoe).then(()=> after(ctx, V().cageClose(ctx.board.castleFoe), 300))},
  {key:'V4L', label:'VFX4 · Effects Low: the crown only', play:ctx=> after(ctx, V().bossCrown(ctx.board.castleFoe, LOW), 300)}]});
two('st-boss-cage-snap', 'onEvent bossGimmick / play: a Cage boss acts (5-A-4 Grove Warden\'s rootGrip; 0-B-4, 6-5, 7-A-3, 12-7, 18-7, 18-A-9, 20-6: its leader landing)',
  'Two halves of bars slide shut round the unit, a padlock clicks, roots curl up at its foot (520 ms; cageSlam)', 'bars and padlock', (ctx, o)=> V().cageSnap(mine(ctx), o));
two('st-boss-bone-rattle', 'onEvent play: a Bones boss\'s leader lands (17-A-4 Hollow King, 20-A-1 Ash Ossuary, 20-A-2 Wraith Vents, 20-A-3 Lich\'s Kiln)',
  'A skull pops over the unit and chatters, its eyes flash, four bones scatter (480 ms; boneClatter)', 'skull and eyes', (ctx, o)=> V().boneRattle(foe(ctx), o));
two('st-boss-mage-sigil', 'onEvent play: a Mage boss\'s leader lands (9-7 Kelp Witch, 7-5 Oath Ring, 7-A-5 Mycelium Mind, 14-A-4 Drum Circle, 20-7 Blessed Avatar)',
  'A sigil circle of runes turns flat under the unit, motes rise from it (620 ms; sigilChime)', 'a ring of four runes', (ctx, o)=> V().mageSigil(foe(ctx), o));
two('st-boss-sea-swell', 'onEvent bossGimmick / play: a Sea boss acts (4-5 undertow, 2-B-4 inkCloud, 3-7 gannetDive, 2-5 shellUp on its bramble; 10-9 Orca Vanguard King and the other sea fights: its leader landing)',
  'A swell rises under the unit and lifts it, spray flies up and falls (500 ms; tideLap)', 'one wave', (ctx, o)=> V().seaSwell(mine(ctx), o));
})();
