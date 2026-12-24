// Packages CHEST4 + LOOT1 (2026-12-24, owner 15:49 / 15:53 / 16:03): the slot show of every dungeon chest (bramblewood-fx-v.js section 10, window.FX.V.chestSlots) and the
// loot magnet (arena_app.js rewardRush, lifted into the Lab by fx-src-extra.txt), key C4 (labels start "CHEST4 ·"). The loot is emoji tokens with their rarity rank
// (0 Common .. 13 Daemonic) and colour; a seed fixes the teases (seed 2: the Legendary holds at Super Rare, then rushes). Frames and video: tools/chest4_frames_2026_12_24.js.
(function(){
const R = FXLAB.register, V = ()=> window.FX.V;
const LAD = [['Common', '#8a8f98'], ['Uncommon', '#3fb950'], ['Rare', '#2f6fe0'], ['Very Rare', '#60b4ff'], ['Super Rare', '#14b8a6'], ['Epic', '#9333ea'], ['Heroic', '#f97316'], ['Unique', '#f59e0b'], ['Legendary', '#facc15'], ['Mythic', '#dc2626'], ['Ancient', '#1e3a8a'], ['Divine', '#f8fafc'], ['Void', '#7c6f8f'], ['Daemonic', '#111111']];
const tok = (html, rank, n, label)=> ({html, n, rank, tier: rank >= 8 ? 3 : rank >= 5 ? 2 : rank >= 2 ? 1 : 0, color: LAD[rank][1], label});
const leaves = tok('🍁', 0, 240, 'Maple Leaves +240'), dust = tok('✨', 1, 90, 'Magic Dust +90'), gold = tok('🍂', 2, 6, 'Gold Leaves +6'), shard = tok('⛓️', 0, 2, 'Iron Shard +2'), pearl = tok('🦪', 1, 1, 'River Pearl +1');
const LOOT = {
  wood: [leaves, dust, gold],
  iron: [leaves, dust, gold, shard, tok('🦉', 5, 0, 'An Epic card')],
  gilded: [leaves, dust, gold, shard, pearl, tok('🦊', 2, 0, 'A Rare card'), tok('🦅', 5, 0, 'An Epic card'), tok('🐻', 6, 0, 'A Heroic card'), tok('🐉', 8, 0, 'A Legendary card'), tok('⚙️', 1, 2, 'Ore +2')],
  bramble: [leaves, dust, gold, shard, pearl, tok('🐺', 7, 0, 'A Unique card'), tok('🦌', 7, 0, 'A Unique card'), tok('🦁', 7, 0, 'A Unique card'), tok('🐲', 9, 0, 'A Mythic card'), tok('🐉', 8, 0, 'A Legendary card'), tok('🥚', 5, 0, 'An egg')],
};
const LABELS = {aria:'Your chest', skip:'Tap to skip', collect:'Collect', kinds:{wood:'Wooden Chest', iron:'Iron-Bound Chest', gilded:'Gilded Chest', bramble:'Bramble Chest'}, ladder: LAD.map(([name, color])=> ({name, color}))};
const open = (kind, level, extra)=> V().chestSlots(LOOT[kind], Object.assign({kind, level, dwell:1500, labels:LABELS}, extra || {}));
R({id:'chest-show', stage:'screen', note:'CHEST4: the chest bursts and opens up into its own NxM inside (lid with its name, walls, straps, hasp; no slot count, empty cells bare); only the slots won pop in, one by one; all climb Common to their rarity together, slowing near their own (below Epic 0.5-1 s, Epic-Unique ~2 s, Legendary+ ~4 s), with teases; Epic+ slots start mixed and slide into order; the items show lowest first at rising pitch (a little higher again for each Rare+ in a row); a Legendary+ last with the hit-stop, impact frame, shockwave and rays. Low: no impact frame; reduced: open, sorted, short, fades and colour steps; None: no chest.',
  inGameHook:'chest1Play (slots): a daily dungeon floor won, a chest:true node, the group dungeon (arena_app.js CHEST1 block)', variants:[
  {key:'C4G', label:'CHEST4 · Gilded, a boss haul: the Legendary holds at Super Rare, then rushes; the big win', play:()=> open('gilded', 'high', {seed:2})},
  {key:'C4P', label:'CHEST4 · Gilded, another seed: a pause before the last ping', play:()=> open('gilded', 'high', {seed:1})},
  {key:'C4I', label:'CHEST4 · Iron-Bound, five items and an Epic card (no big win)', play:()=> open('iron', 'high', {seed:5})},
  {key:'C4B', label:'CHEST4 · Bramble: three Uniques in a row (the pitch climbs), a Mythic last', play:()=> open('bramble', 'high', {seed:3})},
  {key:'C4W', label:'CHEST4 · Wooden, a plain floor (about 4 s)', play:()=> open('wood', 'high', {seed:4})},
  {key:'C4L', label:'CHEST4 · Effects Low: no impact frame, a flash, half the sparks', play:()=> open('gilded', 'low', {seed:2})},
  {key:'C4R', label:'CHEST4 · Reduced motion: open from the start, sorted, short', play:()=> open('gilded', 'reduced')},
  {key:'C4S', label:'CHEST4 · A tap at 3 s skips to everything shown, in order', play:ctx=>{ const p = open('bramble', 'high', {seed:3}); return ctx.wait(3000).then(()=>{ const r = document.querySelector('.fxv-chest'); if(r) r.dispatchEvent(new PointerEvent('pointerdown', {bubbles:true})); return p; }); }},
]});
// the loot magnet: the game's own rewardRush (lifted), with a stand-in wallet
const wallet = ()=>{ if(typeof window.CURRENCY_META === 'undefined') window.CURRENCY_META = {gold:{glyph:'🍁', label:'Maple Leaves'}, dust:{glyph:'✨', label:'Magic Dust'}};
  if(typeof window.myCurrencies === 'undefined') window.myCurrencies = {gold: 1200, dust: 300}; if(typeof window._rrTally === 'undefined'){ window._rrTally = null; window._rrFade = 0; } };
const rush = (from, rw, o)=>{ wallet(); Object.entries(rw).forEach(([k, v])=> myCurrencies[k] = (myCurrencies[k] || 0) + v); return typeof rewardRush === 'function' ? rewardRush(from, rw, o) : Promise.resolve(); };
const mid = ()=>{ const w = innerWidth, h = innerHeight; return {left: w/2 - 30, top: h*.55, width: 60, height: 36}; };
R({id:'loot-magnet', stage:'screen', note:'LOOT1: every claim\'s reward rush is the loot magnet (CHESTVID1 clip D5): the loot bursts out of the claim and litters round it, the tally pulses, then each icon is pulled in along a curve, farthest first and faster and faster, each ticking its number. A fight\'s kill drops (30% of the enemy units that fall: 1-2 Leaves, 1 in 200 an Iron Shard) lie where they fell and are gathered the same way at its end. Reduced motion: the numbers change, nothing flies.',
  inGameHook:'rewardRush (notices, weekly quests, errands, achievements, the Trail); loot1Gather at a map fight\'s end (arena_app.js LOOT1 block)', variants:[
  {key:'C4M', label:'CHEST4 · Loot magnet: a notice claim (Leaves and Dust)', play:()=> rush(mid(), {gold: 340, dust: 260})},
  {key:'C4D', label:'CHEST4 · Loot magnet: a fight\'s five kill drops gathered at its end', play:()=>{ const w = innerWidth, h = innerHeight, pts = [[.2, .42], [.45, .38], [.7, .45], [.32, .62], [.6, .66]].map(([x, y])=> ({x: x*w, y: y*h})); return rush(mid(), {gold: 7}, {litter: pts}); }},
]});
})();
