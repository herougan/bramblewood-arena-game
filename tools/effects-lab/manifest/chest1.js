// Package CHEST1 (2026-12-02, owner 21:41: "do a good chest opening animation. maybe for dungeons reward"): the loot chest before a reward screen
// (bramblewood-fx-v.js section 10, window.FX.V.chestOpen), key C1 (labels start "CHEST1 ·"). The loot is a daily dungeon floor's in the game's own
// look (arena_app.js chest1Items builds it there; here emoji tokens in the rarity colours). Each play closes itself after a short dwell. GIF: docs/screens/chest1/.
(function(){
const R = FXLAB.register, V = ()=> window.FX.V;
const RAR = {common:'#9ca3af', uncommon:'#4ade80', rare:'#3b82f6', epic:'#a855f7', legendary:'#facc15'};
const tok = (html, rar, n, tier, label)=> ({html, n, color: RAR[rar], tier, label});
const LOOT = {
  common: [tok('🍁', 'common', 120, 0, 'Maple Leaves +120'), tok('✨', 'uncommon', 40, 0, 'Magic Dust +40')],
  epic: [tok('🍁', 'common', 120, 0, 'Maple Leaves +120'), tok('✨', 'uncommon', 40, 0, 'Magic Dust +40'), tok('🍂', 'rare', 3, 1, 'Gold Leaves +3'), tok('🦉', 'epic', 0, 2, 'An Epic card')],
  legendary: [tok('🍁', 'common', 80, 0, 'Maple Leaves +80'), tok('🥚', 'epic', 0, 2, 'An egg'), tok('🐉', 'legendary', 0, 3, 'A Legendary card')],
};
const LABELS = {aria:'Your chest', skip:'Tap to skip', collect:'Collect'};
const open = (loot, level, extra)=> V().chestOpen(LOOT[loot], Object.assign({level, dwell:1200, labels:LABELS}, extra || {}));
R({id:'chest-open', stage:'screen', note:'CHEST1: thud and dust, wobbles (1 + the top tier) with that rarity leaking from the seam, the lid bursts (flash, turning rays, sparks), the loot rises one by one (rarest last), a glint, Collect. A tap skips to the end. Effects Low: 1-2 wobbles, still rays, 6 sparks; reduced motion: opened, the loot fades in; Effects None: no chest.',
  inGameHook:'resolveRoundCore: a daily dungeon floor won (instead of playRewardReveal); gdRewardsShow: the group dungeon\'s run, before its rewards window; cos2Reveal: the cosmetic pack, before the item\'s card', variants:[
  {key:'C1', label:'CHEST1 · Epic loot: three wobbles, a purple leak and rays (Effects High)', play:()=> open('epic', 'high')},
  {key:'C1L', label:'CHEST1 · Legendary loot: four wobbles, gold (Effects High)', play:()=> open('legendary', 'high')},
  {key:'C1C', label:'CHEST1 · Common loot: one wobble (Effects High)', play:()=> open('common', 'high')},
  {key:'C1M', label:'CHEST1 · Effects Medium: no shake or leak beams, 16 sparks', play:()=> open('epic', 'med')},
  {key:'C1W', label:'CHEST1 · Effects Low: one or two wobbles, still rays, 6 sparks', play:()=> open('legendary', 'low')},
  {key:'C1R', label:'CHEST1 · Reduced motion: opened, the loot fades in', play:()=> open('epic', 'reduced')},
  {key:'C1T', label:'OPEN1 · Three taps: strain, crack, burst (tap it, or leave it)', play:()=> open('epic', 'high', {taps:true, labels:Object.assign({}, LABELS, {tap:'Tap the chest!', hold:'Hold to skip'})})},
  {key:'C1S', label:'CHEST1 · A tap at 0.8 s skips to the end', play:ctx=>{ const p = open('legendary', 'high'); return ctx.wait(800).then(()=>{ const r = document.querySelector('.fxv-chest'); if(r) r.dispatchEvent(new PointerEvent('pointerdown', {bubbles:true})); return p; }); }},
]});
})();
