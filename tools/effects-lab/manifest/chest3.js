// Package CHEST3 (2026-12-19, owner 03:06: "do the chest opeing animation for dungeons - then depending on the size (and design) of the chest, it shows,
// 1x3, 2x3, 3x4... etc size of slots"): the dungeon chest kinds (bramblewood-fx-v.js section 10, window.FX.V.chestSlots), key C3 (labels start "CHEST3 ·").
// Each kind is forced here (o.kind); the game picks it from the loot (the smallest grid that holds it, one size up for a boss or a Legendary-tier item).
// The loot is emoji tokens in the rarity colours; each play closes itself after a short dwell. Frame strips: tools/chest3_frames_2026_12_19.js.
(function(){
const R = FXLAB.register, V = ()=> window.FX.V;
const RAR = {common:'#9ca3af', uncommon:'#4ade80', rare:'#3b82f6', epic:'#a855f7', legendary:'#facc15'};
const tok = (html, rar, n, tier, label)=> ({html, n, color: RAR[rar], tier, label});
const leaves = tok('🍁', 'common', 120, 0, 'Maple Leaves +120'), dust = tok('✨', 'uncommon', 40, 0, 'Magic Dust +40'), gold = tok('🍂', 'rare', 3, 1, 'Gold Leaves +3');
const LOOT = {
  wood: [leaves, dust],
  iron: [leaves, dust, gold, tok('🌸', 'uncommon', 12, 0, 'Briar Blossoms +12'), tok('🦊', 'rare', 0, 1, 'A Rare card')],
  gilded: [leaves, dust, gold, tok('⚙️', 'uncommon', 2, 0, 'Metal +2'), tok('🦊', 'rare', 0, 1, 'A Rare card'), tok('🦉', 'epic', 0, 2, 'An Epic card'), tok('🥚', 'epic', 0, 2, 'An egg')],
  bramble: [leaves, dust, gold, tok('⚙️', 'uncommon', 3, 0, 'Metal +3'), tok('🦊', 'rare', 0, 1, 'A Rare card'), tok('🥚', 'epic', 0, 2, 'An egg'), tok('🐉', 'legendary', 0, 3, 'A Legendary card')],
};
const LABELS = {aria:'Your chest', skip:'Tap to skip', collect:'Collect', kinds:{wood:'Wooden Chest', iron:'Iron-Bound Chest', gilded:'Gilded Chest', bramble:'Bramble Chest'}};
const open = (kind, level, extra)=> V().chestSlots(LOOT[kind], Object.assign({kind, level, dwell:1500, labels:LABELS}, extra || {}));
R({id:'chest-kinds', stage:'screen', note:'CHEST3: a dungeon chest of its kind (wood 1x3, iron 2x3, gilded 3x4, bramble 4x4; its own palette and size, 1-3 wobbles) drops, bursts, its grid of sockets springs up, the loot flies out face-down into the first ones, then each slot rolls and flips by rarity (CHEST2), a slot as soon as it is in; a second slot of the same rare tier quicker. Empty sockets stay dim. A tap skips to all revealed. Effects Low: 1-2 wobbles, 6 sparks; reduced motion: opened, the faces fade; Effects None: no chest.',
  inGameHook:'chest1Play (slots): a daily dungeon floor won, a chest:true node, the group dungeon (arena_app.js CHEST1 block)', variants:[
  {key:'C3W', label:'CHEST3 · Wooden Chest, 1x3: a plain floor (one wobble)', play:()=> open('wood', 'high')},
  {key:'C3I', label:'CHEST3 · Iron-Bound Chest, 2x3: five items, a Rare card (one wobble)', play:()=> open('iron', 'high')},
  {key:'C3G', label:'CHEST3 · Gilded Chest, 3x4: a big haul, two Epic slots (two wobbles)', play:()=> open('gilded', 'high')},
  {key:'C3B', label:'CHEST3 · Bramble Chest, 4x4: a boss with a Legendary card (three wobbles, thorns)', play:()=> open('bramble', 'high')},
  {key:'C3L', label:'CHEST3 · Effects Low: Gilded, one wobble, 6 sparks', play:()=> open('gilded', 'low')},
  {key:'C3R', label:'CHEST3 · Reduced motion: Iron-Bound, opened, the faces fade', play:()=> open('iron', 'reduced')},
  {key:'C3S', label:'CHEST3 · A tap at 2 s skips to all revealed', play:ctx=>{ const p = open('bramble', 'high'); return ctx.wait(2000).then(()=>{ const r = document.querySelector('.fxv-chest'); if(r) r.dispatchEvent(new PointerEvent('pointerdown', {bubbles:true})); return p; }); }},
]});
})();
