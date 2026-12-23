// 2026-12-24 (package CHESTVID1): 02 · Gilded chest · the owner's grid (3x4, 6 slots won: each slot rolls its rarity, then the item inside rolls
// within that rarity; commons fast, rares slow, the rarest last) · god rays.
// Owner 12-08 23:45: "Each slot rolls, revealing quickly, then slowly for 'rare' slots ... 5 plain coloured, and 2 blue, and 1 orange";
// 12-24 02:35: "you get '6 slots' the slot rolls for their rarity, then after that, the item within rolls within the selected slot rarity".
(()=>{
const {ctx, W, H, E, seg, lerp, clamp} = L;
const ROWS = 3, COLS = 4, CELL = 128, GAP = 14, GX = 836, GY0 = 352, PX = 10, CHX = 300, CHY = 640;
const T_OPEN = 1.75, T_SOCK = 1.9, T_WIN = 2.55, T_A = 3.45, T_B = 6.95, T_LOCK = 9.7, T_LIFT = 10.25;
// the six won slots: [cell, tier index (L.TIERS), when its rarity stops, when its item stops, the items it rolls through, the one it lands on]
const SLOTS = [
  {cell:1, tier:0, a:3.85, b:7.25, land:['leaf', 'Leaves +20']},
  {cell:7, tier:0, a:4.0, b:7.4, land:['coin', 'Gold +25']},
  {cell:10, tier:0, a:4.15, b:7.55, land:'forager-ant'},
  {cell:4, tier:1, a:4.6, b:7.95, land:'icefletch-fox'},
  {cell:9, tier:2, a:5.25, b:8.55, land:'storm-heron'},
  {cell:6, tier:4, a:6.6, b:T_LOCK, land:'blue-dragon'},
];
const TOKENS = {0:[['leaf', 'Leaves +20'], ['coin', 'Gold +25'], ['dust', 'Dust +5'], ['leaf', 'Leaves +35'], ['coin', 'Gold +40']]};
const cellXY = c=>{ const r = Math.floor(c / COLS), q = c % COLS; return [GX + (q - (COLS - 1) / 2) * (CELL + GAP), GY0 + (r - (ROWS - 1) / 2) * (CELL + GAP)]; };
const GEM = ['...kkk...', '..kHHhk..', '.kHhhhhk.', 'kHhhhhhhk', 'khhhhhhdk', '.khhhhdk.', '..khhdk..', '...kdk...', '....k....'];
const gem = tier=>{ const c = L.rc(L.TIERS[tier]); return L.spr('gem' + tier, GEM, {k:'#1a0d05', H:L.mix(c, '#ffffff', .55), h:c, d:L.mix(c, '#000000', .4)}); };
const REVEAL = [1, 3, 5, 8, 11, 12]; // a tier's packReveal level (SoundKit: < 4 one note, < 7 two, 7+ a chord, 11+ the Legendary swell)
let bg, steps = [], reels = [];
// a slot's rarity flicker: fast steps, slowing over the last stretch; the rarest climbs the ladder on its last steps
function flicker(s, i){
  const out = [], r = L.rng(30 + i), slowWin = .35 + s.tier * .32; let t = T_A + i * .05, dt = .065;
  while(t < s.a - .02){ out.push([t, Math.floor(r() * 5)]); if(t > s.a - slowWin) dt *= 1.28; t += dt; }
  if(s.tier >= 2){ const climb = []; for(let k = Math.max(0, s.tier - 3); k < s.tier; k++) climb.push(k); climb.forEach((k, j)=>{ const at = s.a - (climb.length - j) * (.13 + s.tier * .045); const o = out.findIndex(x=> x[0] >= at); out.splice(o < 0 ? out.length : o, out.length, [at, k]); }); }
  for(let j = 0; j < out.length; j++) if(out[j][1] === s.tier) out[j][1] = (s.tier + 1) % 5; // the true colour shows only when it lands
  out.push([s.a, s.tier]); return out;
}
// what a slot's item reel holds: its tier's things, the landing one last
function reelOf(s, i){
  const r = L.rng(70 + i), list = [];
  const pick = ()=> s.tier === 0 && r() < .55 ? TOKENS[0][Math.floor(r() * TOKENS[0].length)] : L.pool(L.TIERS[s.tier])[Math.floor(r() * L.pool(L.TIERS[s.tier]).length)];
  const n = 10 + s.tier * 4; for(let k = 0; k < n; k++) list.push(pick()); list.push(s.land); return list;
}
const reelPos = (s, i, t)=>{ const n = reels[i].length - 1, start = T_B + i * .04; if(t < start) return 0; return lerp(0, n, E.out4(seg(t, start, s.b))) ; };
const drawThing = (thing, x, y, w, tier, o = {})=>{
  if(typeof thing === 'string'){ // a card: its art in a tier frame
    ctx.save(); if(o.alpha != null) ctx.globalAlpha = o.alpha; ctx.imageSmoothingEnabled = false; const im = L.art(thing); ctx.drawImage(im, x - w / 2, y - w / 2, w, w); ctx.restore();
  } else { ctx.save(); if(o.alpha != null) ctx.globalAlpha = o.alpha; ctx.imageSmoothingEnabled = true; ctx.drawImage(L.e(thing[0]), x - w * .36, y - w * .42, w * .72, w * .72);
    ctx.font = L.font(Math.round(w * .17)); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 4; ctx.strokeStyle = '#1a0d05'; ctx.lineJoin = 'round';
    ctx.strokeText(thing[1], x, y + w * .36); ctx.fillStyle = '#fff6d0'; ctx.fillText(thing[1], x, y + w * .36); ctx.restore(); }
};
L.clip('gilded-grid', {n:2, chest:'Gilded chest', roll:'3x4 grid: rarity, then item', win:'God rays', dur:12.0, key:[1.9, 3.1, 4.9, 8.3, 11.6],
  init(){
    bg = L.bg('art/battlefields/tw.png', {y:.4, tint:'#c8a070', dark:.2});
    steps = SLOTS.map(flicker); reels = SLOTS.map(reelOf);
  },
  cues(){
    const c = [[.1, 'whoosh', false], [.75, 'chestThud'], [1.08, 'chestRattle', 0], [1.4, 'chestRattle', 2], [T_OPEN, 'chestBurst', 3]];
    for(let i = 0; i < ROWS * COLS; i++) c.push([T_SOCK + i * .04, 'tokenTock']);
    SLOTS.forEach((s, i)=> c.push([T_WIN + i * .12, 'lootPop', i]));
    steps.forEach((st, i)=> st.forEach(([t, k], j)=>{ if(j < st.length - 1) c.push([t, 'tick', k / 4]); else { c.push([t, 'clack', SLOTS[i].tier]); c.push([t + .02, 'packReveal', REVEAL[SLOTS[i].tier]]); } }));
    SLOTS.forEach((s, i)=>{ let prev = 0; for(let t = T_B; t < s.b; t += .002){ const p = Math.floor(reelPos(s, i, t)); if(p !== prev){ c.push([t, 'tick', .3 + s.tier * .15]); prev = p; } }
      if(i < 5) c.push([s.b, 'countTick', 2 + s.tier]); });
    c.push([T_LOCK - 1.0, 'rareRise', true], [T_LOCK, 'leaderSlam'], [T_LOCK + .05, 'packReveal', 11], [T_LIFT + .1, 'heroLevel']);
    return c;
  },
  draw(t){
    const [sx, sy] = L.shake(t, .75, .3, 8), [lx, ly] = L.shake(t, T_LOCK, .45, 14);
    ctx.translate(sx + lx, sy + ly);
    L.drawBg(bg);
    L.vignette(.45);
    // the chest
    const st = L.chestBeat(t, {land:.75, open:T_OPEN, px:PX, t0:.1, wobbles:2}), cy = CHY + st.dy;
    if(st.open) L.glow(CHX, cy - 18 * PX, 220 + 30 * Math.sin(t * 5), '#ffd04a', .45, .25);
    L.drawChest('gilded', CHX, cy, PX, st); L.seam(CHX, cy, PX, '#ffd04a', st.open ? 0 : st.seam);
    L.dust(t, .75, CHX, cy, PX, '#e8d2a8');
    if(st.burst >= 0 && st.burst < .8){ const k = st.burst / .8; L.rays(CHX, cy - 18 * PX, 500 * E.out3(k) + 100, '#ffd04a', .7 * (1 - k), t, 14); L.glow(CHX, cy - 18 * PX, 400 * E.out3(k), '#fff0a0', 1 - k, .3);
      L.sparks({seed:2, n:36, t0:T_OPEN, x:CHX, y:cy - 18 * PX, spd:[300, 850], ang:[Math.PI * 1.1, Math.PI * 1.9], life:[.4, .9], colors:['#fff6c8', '#ffd04a', '#e0a92a'], size:9}, t); }
    // the tray and its twelve sockets
    const tray = E.out3(seg(t, T_SOCK - .1, T_SOCK + .3));
    if(tray > 0){ const tw = COLS * (CELL + GAP) + 26, th = ROWS * (CELL + GAP) + 26 + 40;
      ctx.save(); ctx.globalAlpha = tray; ctx.fillStyle = 'rgba(26,10,6,.78)'; L.rr(ctx, GX - tw / 2, GY0 - th / 2 - 20, tw, th, 18); ctx.fill(); ctx.strokeStyle = '#e0a92a'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
      const won = SLOTS.filter((s, i)=> t >= T_WIN + i * .12).length;
      L.text(`${won} / 12 slots`, GX, GY0 - th / 2 + 2, {size:26, color:'#fff0a0', alpha:tray, font:'b'}); }
    const lockK = seg(t, T_LOCK, T_LOCK + .25), lifted = t >= T_LIFT;
    for(let c = 0; c < ROWS * COLS; c++){
      const [x, y] = cellXY(c), pop = E.back(seg(t, T_SOCK + c * .04, T_SOCK + c * .04 + .3), 2), si = SLOTS.findIndex(s=> s.cell === c), s = SLOTS[si];
      if(pop <= 0) continue;
      const w = CELL * pop, dimOthers = lockK > 0 && c !== 6 ? 1 - .55 * lockK : 1;
      ctx.save(); ctx.globalAlpha = dimOthers;
      ctx.fillStyle = '#140805'; L.rr(ctx, x - w / 2, y - w / 2, w, w, 12); ctx.fill(); ctx.strokeStyle = '#5e1c12'; ctx.lineWidth = 3; ctx.stroke();
      ctx.restore();
      if(!s || t < T_WIN + si * .12){ if(pop > .9){ ctx.globalAlpha = .35 * dimOthers; ctx.fillStyle = '#5e1c12'; ctx.font = L.font(40); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('·', x, y); ctx.globalAlpha = 1; } continue; }
      if(lifted && c === 6) continue;
      // a won slot: lit, then its rarity flickers and lands, then its item rolls
      const lit = seg(t, T_WIN + si * .12, T_WIN + si * .12 + .15), st2 = steps[si]; let tier = -1;
      for(const [at, k] of st2) if(t >= at) tier = k;
      const landed = t >= s.a, col = tier >= 0 ? L.rc(L.TIERS[tier]) : '#ffd04a', glowCol = tier >= 0 ? L.rglow(L.TIERS[tier]) : '#ffd04a';
      ctx.save(); ctx.globalAlpha = dimOthers;
      if(tier >= 0){ const g = ctx.createRadialGradient(x, y - 20, 4, x, y, CELL * .75); g.addColorStop(0, L.mix(col, '#ffffff', .25)); g.addColorStop(1, L.mix(col, '#000000', .6)); ctx.fillStyle = g; L.rr(ctx, x - CELL / 2 + 4, y - CELL / 2 + 4, CELL - 8, CELL - 8, 9); ctx.fill(); }
      ctx.strokeStyle = landed ? col : '#ffd04a'; ctx.lineWidth = 5; L.rr(ctx, x - CELL / 2, y - CELL / 2, CELL, CELL, 12); ctx.stroke();
      ctx.restore();
      if(landed){ const k = t - s.a; if(k < .5) L.glow(x, y, CELL * (1 + k * 2), glowCol, (1 - k * 2) * (.5 + s.tier * .15), .2); if(s.tier >= 2) L.glow(x, y, CELL * .9, glowCol, (.25 + .1 * Math.sin(t * 6)) * dimOthers, 0); }
      else L.glow(x, y, CELL * .8, glowCol, .25 * lit, 0);
      if(t < T_B + si * .04){ const bob = landed ? E.back(seg(t, s.a, s.a + .25), 3) : 1; L.drawSpr(gem(Math.max(0, tier)), x, y, 8 * (tier >= 0 ? bob : lit), {alpha:dimOthers}); continue; }
      // the item reel, inside the slot
      const q = reelPos(s, si, t), v = Math.abs(reelPos(s, si, t + .01) - reelPos(s, si, t - .01)) * 50, list = reels[si];
      ctx.save(); L.rr(ctx, x - CELL / 2 + 6, y - CELL / 2 + 6, CELL - 12, CELL - 12, 8); ctx.clip();
      for(let k = Math.floor(q) - 1; k <= Math.floor(q) + 1; k++){ if(k < 0 || k >= list.length) continue; const yy = y + (q - k) * (CELL - 12);
        drawThing(list[k], x, yy, CELL - 14, s.tier, {alpha:(v > 8 ? .7 : 1) * dimOthers}); }
      ctx.restore();
      if(t >= s.b && t < s.b + .4) L.ring(x, y, CELL * .5 + (t - s.b) * 160, 6, glowCol, 1 - (t - s.b) / .4);
    }
    // god rays: beams from a light above the frame onto the Legendary slot (they build while it rolls, full once it locks), then onto the card
    const [tx, ty] = cellXY(6), god = clamp(seg(t, T_LOCK - 1.1, T_LOCK) * .45 + seg(t, T_LOCK, T_LOCK + .3) * .55), liftK = E.out3(seg(t, T_LIFT, T_LIFT + .6));
    if(liftK > 0) L.flash('#000', .62 * liftK);
    if(god > 0){ const gx = lerp(tx, GX, liftK), gy = lerp(ty, 300, liftK); ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const sxp = gx + 70, syp = -300;
      for(let i = 0; i < 11; i++){ const a0 = Math.atan2(gx - sxp, gy - syp), a = a0 + (i - 5) * .06 + Math.sin(t * .7 + i * 1.7) * .018, len = 1250, wd = .02 + .02 * L.hash(i * 3.1);
        const g = ctx.createLinearGradient(sxp, syp, sxp + Math.sin(a) * len, syp + Math.cos(a) * len); g.addColorStop(0, 'rgba(255,240,180,0)'); g.addColorStop(.3, `rgba(255,228,150,${.34 * god})`); g.addColorStop(.62, `rgba(255,214,120,${.2 * god})`); g.addColorStop(1, 'rgba(255,210,110,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(sxp, syp); ctx.lineTo(sxp + Math.sin(a - wd) * len, syp + Math.cos(a - wd) * len); ctx.lineTo(sxp + Math.sin(a + wd) * len, syp + Math.cos(a + wd) * len); ctx.closePath(); ctx.fill(); }
      ctx.restore();
      L.glow(gx, gy, 260, '#ffe9a0', .35 * god, 0);
      L.field({seed:4, n:60, per:[5, 9], x:gx - 280, w:560}, t, (x, k, i, r1, r2)=>{ const y = lerp(gy + 300, gy - 380, k), xx = x + Math.sin(t * .8 + i) * 18, s = 3 + r1 * 4; ctx.globalAlpha = god * .85 * Math.sin(k * Math.PI); ctx.fillStyle = r2 > .5 ? '#fff6c8' : '#ffd970'; ctx.fillRect(xx, y, s, s); ctx.globalAlpha = 1; }); }
    // the Legendary locks: flash, then it lifts out as a full card
    if(t >= T_LOCK){ const k = t - T_LOCK; L.flash('#fff6c8', .6 * (1 - k / .3)); if(k < 1.2) L.sparks({seed:12, n:56, t0:T_LOCK, x:tx, y:ty, spd:[350, 1000], life:[.5, 1.1], colors:['#ffffff', '#fff0a0', '#facc15'], size:10}, t); }
    if(lifted){ const k = liftK, x = lerp(tx, GX, k), y = lerp(ty, 300, k), w = lerp(CELL, 250, k);
      L.rays(x, y, 520, '#ffe27a', .18 * k, t * .2, 20);
      L.drawCard('blue-dragon', x, y + Math.sin(t * 2.2) * 4 * k, w, {glow:1, sheen:seg(t, T_LIFT + .5, T_LIFT + 1.2)});
      L.banner('Legendary', 'Blue Dragon', 'legendary', GX, 600, seg(t, T_LIFT + .3, T_LIFT + 1.0), {w:520}); }
  },
});
})();
