// 2026-12-24 (package CHESTVID1): 01 · Iron-Bound chest · the CS:GO reel · a slow-motion near-miss, then the upgrade.
// The chest comes down on chains, the padlock snaps, a strip of cards runs past a marker and slows; colour drains (slow motion) as it creeps to the
// edge of an Epic, holds a beat on the line, then nudges one more card onto the Legendary.
(()=>{
const {ctx, W, H, E, seg, lerp, clamp} = L;
const CW = 150, GAP = 166, BAND = 300, CX = 640, PX = 7, GY = 706;
const WIN = 44, EPIC = 43, T_OPEN = 1.85, T_RUN = 2.35, T_A = 6.5, T_B = 7.7, T_NUDGE = 8.0, T_NUDGED = 8.35, T_LIFT = 8.75;
let items = [], bg;
// where the strip is (the card index under the marker) at t
const pos = t=>{
  if(t < T_RUN) return 2;
  if(t < T_A) return lerp(2, 43.24, E.out4(seg(t, T_RUN, T_A)));
  if(t < T_B) return lerp(43.24, 43.47, E.inOut(seg(t, T_A, T_B)));
  if(t < T_NUDGE) return 43.47;
  return lerp(43.47, 44, E.back(seg(t, T_NUDGE, T_NUDGED), 2.4));
};
const PAD = ['..kkkk..', '.kLLLLk.', '.kL..Lk.', '.kL..Lk.', 'kkkkkkkk', 'kIIIIIIk', 'kIIkkIIk', 'kIIkkIIk', 'kIIIkIIk', 'kiiiiiik', '.kkkkkk.'];
const PAD_PAL = {k:'#1a1410', L:'#d7dee8', I:'#9aa4b3', i:'#4a505c'};
L.clip('iron-reel', {n:1, chest:'Iron-Bound chest', roll:'CS:GO reel', win:'Slow-mo near-miss, then upgrade', dur:10.6, key:[.95, 3.2, 7.4, 8.2, 9.9],
  init(){
    bg = L.bg('art/battlefields/muc.png', {y:.45, dark:.25});
    const r = L.rng(11), pools = {common:L.pool('common'), uncommon:L.pool('uncommon'), rare:L.pool('rare'), epic:L.pool('epic')};
    for(let i = 0; i < 52; i++){
      const x = r(), tier = x < .48 ? 'common' : x < .75 ? 'uncommon' : x < .93 ? 'rare' : 'epic', p = pools[tier];
      items.push(p[Math.floor(r() * p.length)]);
    }
    items[EPIC] = 'iron-warden'; items[WIN] = 'dragonscale-mail'; items[WIN + 1] = 'ironmaw-warwolf'; items[WIN - 2] = 'storm-heron'; items[WIN + 2] = 'scree-goat';
  },
  cues(){
    const c = [[.15, 'whoosh', false], [.92, 'cageSlam'], [.92, 'chestThud'], [1.18, 'chestRattle', 0], [1.48, 'chestRattle', 1], [1.75, 'lockBreak'], [T_OPEN, 'chestBurst', 3], [1.95, 'whoosh', true]];
    // a tick each time a card's edge crosses the marker, never closer than 28 ms
    let last = -1, prev = pos(T_RUN);
    for(let t = T_RUN; t < T_NUDGED + .1; t += .001){ const p = pos(t); if(Math.floor(p - .5) !== Math.floor(prev - .5) && t - last > .028){ c.push([t, 'tick', clamp((t - T_RUN) / 5)]); last = t; } prev = p; }
    [6.45, 7.05, 7.62].forEach(t=> c.push([t, 'heartbeat']));
    c.push([T_NUDGE + .1, 'slam'], [T_NUDGE + .12, 'packReveal', 11], [T_LIFT, 'whoosh', true], [9.2, 'fanfare']);
    return c;
  },
  draw(t){
    const p = pos(t), slow = clamp(L.bump(t, 6.1, T_NUDGE + .05) * 1.6) * (t < T_NUDGE ? 1 : 0) + (t >= T_NUDGE ? clamp(1 - (t - T_NUDGE) / .12) : 0);
    const [shx, shy] = L.shake(t, .9, .35, 10), [nx, ny] = L.shake(t, T_NUDGE + .08, .5, 16);
    ctx.translate(shx + nx, shy + ny);
    L.drawBg(bg);
    // the chest: down on two chains, lands, the padlock rattles and snaps, the lid bursts
    const land = .9, st = L.chestBeat(t, {land, open:T_OPEN, px:PX, t0:.05, dropH:640}), out = E.in2(seg(t, T_LIFT, T_LIFT + .6));
    const cy = GY + st.dy + out * 260, top = cy - 20 * PX;
    if(t < land + .35){ const up = E.in2(seg(t, land, land + .35)) * 700;
      [-1, 1].forEach(s=>{ const x = CX + s * 9 * PX; for(let y = top - up - 8; y > -40; y -= 22){ ctx.fillStyle = '#1a1410'; L.rr(ctx, x - 7, y - 13, 14, 24, 6); ctx.fill(); ctx.fillStyle = '#9aa4b3'; L.rr(ctx, x - 4, y - 10, 8, 18, 4); ctx.fill(); ctx.fillStyle = '#1a1410'; ctx.fillRect(x - 1, y - 6, 2, 10); } }); }
    if(st.open) L.glow(CX, top + 3 * PX, 260 + 40 * Math.sin(t * 6), '#bcd4ff', .5 * (1 - out), .25);
    L.drawChest('iron', CX, cy, PX, st);
    L.seam(CX, cy, PX, '#9fc0ff', st.seam * (st.open ? 0 : 1));
    if(!st.open){ const shake = (L.bump(t, 1.12, 1.32) + L.bump(t, 1.42, 1.62)) * .35; L.drawSpr(L.spr('pad', PAD, PAD_PAL), CX, cy - 11 * PX + st.dy * 0, PX * .9, {rot:Math.sin(t * 60) * shake, ay:0}); }
    else if(t < T_OPEN + 1.2){ const a = t - T_OPEN + .1; [-1, 1].forEach(s=>{ const [x, y] = L.ballistic(CX + s * 10, cy - 11 * PX, s * 160, -260, 1500, 0, a);
      L.drawSpr(L.spr('pad', PAD, PAD_PAL), x, y, PX * .9, {rot:s * a * 9, ay:0, alpha:clamp(1.4 - a)}); }); }
    if(st.burst >= 0 && st.burst < .7){ const k = st.burst / .7; L.glow(CX, top + 2 * PX, 120 + 500 * E.out3(k), '#cfe0ff', 1 - k, .3);
      L.sparks({seed:5, n:40, t0:T_OPEN, x:CX, y:top + 2 * PX, spd:[300, 900], ang:[Math.PI * 1.05, Math.PI * 1.95], life:[.4, .9], colors:['#ffffff', '#cfe0ff', '#9fc0ff'], size:9}, t); }
    // the reel: the band unrolls from the chest's mouth across the screen
    const open = E.out3(seg(t, 1.95, 2.45)), fade = 1 - seg(t, T_LIFT, T_LIFT + .5);
    if(open > 0){
      const bw = W * open, bx = CX - bw / 2;
      ctx.save(); ctx.globalAlpha = fade;
      ctx.fillStyle = 'rgba(10,7,5,.88)'; ctx.fillRect(bx, BAND - 140, bw, 280);
      ctx.fillStyle = '#4a505c'; ctx.fillRect(bx, BAND - 146, bw, 8); ctx.fillRect(bx, BAND + 138, bw, 8);
      ctx.fillStyle = '#9aa4b3'; ctx.fillRect(bx, BAND - 146, bw, 3); ctx.fillRect(bx, BAND + 138, bw, 3);
      for(let x = bx + 24; x < bx + bw; x += 64){ ctx.fillStyle = '#d7dee8'; ctx.fillRect(x, BAND - 144, 4, 4); ctx.fillRect(x, BAND + 140, 4, 4); }
      ctx.beginPath(); ctx.rect(bx, BAND - 138, bw, 276); ctx.clip();
      const v = Math.abs(pos(t + 1 / 60) - pos(t - 1 / 60)) * 30 * GAP; // px a second
      const blur = v > 2500 ? 2 : 1, lifted = seg(t, T_LIFT, T_LIFT + .01) > 0;
      for(let i = Math.floor(p) - 5; i <= Math.ceil(p) + 5; i++){
        if(i < 0 || i >= items.length || (lifted && i === WIN)) continue;
        const x = CX + (i - p) * GAP, near = clamp(1 - Math.abs(i - p) * 1.4), won = t >= T_NUDGED && i === WIN;
        const dim = t >= T_NUDGED && i !== WIN ? .35 + .65 * (1 - seg(t, T_NUDGED, T_NUDGED + .3)) : 1;
        for(let b = 0; b < blur; b++){ const off = (b - (blur - 1) / 2) * v / 30 / blur;
          L.drawCard(items[i], x + off, BAND, CW * (1 + .07 * near * (v < 400 ? 1 : 0)), {alpha:(blur > 1 ? (b ? .45 : 1) : 1) * dim, glow:won ? .7 + .3 * Math.sin(t * 9) : 0, sheen:won ? seg(t, T_NUDGED, T_NUDGED + .5) : null}); }
      }
      ctx.restore();
      // the marker: gold, its glow in the colour under it as the strip slows
      const under = items[Math.round(p)], uc = L.rglow(L.CARDS[under][1]), mk = clamp(1 - v / 900) * fade;
      L.glow(CX, BAND, 190, uc, .55 * mk, 0);
      ctx.save(); ctx.globalAlpha = fade; ctx.fillStyle = '#ffd04a'; ctx.fillRect(CX - 2, BAND - 138, 4, 276);
      [[BAND - 146, 1], [BAND + 146, -1]].forEach(([y, s])=>{ ctx.beginPath(); ctx.moveTo(CX - 15, y); ctx.lineTo(CX + 15, y); ctx.lineTo(CX, y + s * 20); ctx.closePath(); ctx.fillStyle = '#ffd04a'; ctx.fill(); ctx.strokeStyle = '#5a3a0a'; ctx.lineWidth = 3; ctx.stroke(); });
      ctx.restore();
    }
    // slow motion: colour drains, the frame closes in
    if(slow > 0){ ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = .85 * slow; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H); ctx.restore();
      L.vignette(.75 * slow); }
    L.vignette(.35);
    // the nudge: colour slams back in gold
    if(t >= T_NUDGE){ const k = t - T_NUDGE; L.flash('#fff8d0', .75 * (1 - k / .25));
      L.rays(CX, BAND, 900, '#ffd04a', .45 * clamp(k * 3) * (1 - seg(t, 10, 10.6)), t * .25, 16);
      if(k < 1.2) L.sparks({seed:9, n:60, t0:T_NUDGE + .08, x:CX, y:BAND, spd:[400, 1200], life:[.5, 1.1], colors:['#ffffff', '#ffd04a', '#facc15', '#fff2a8'], size:10}, t);
      L.text('UPGRADE!', CX, BAND - 190, {size:58, color:'#ffe066', alpha:clamp(k * 6) * (1 - seg(t, T_LIFT - .1, T_LIFT + .2)), scale:lerp(1.8, 1, E.back(clamp(k * 4), 2.5)), rot:-.05, shine:true}); }
    // the reveal: the Legendary lifts out of the strip to the middle
    if(t >= T_LIFT){ const k = E.out3(seg(t, T_LIFT, T_LIFT + .6)), x = CX, y = lerp(BAND, 300, k), w = lerp(CW, 250, k);
      L.rays(x, y, 620, '#facc15', .35 * k, -t * .3, 22);
      L.drawCard('dragonscale-mail', x, y + Math.sin(t * 2.4) * 4 * k, w, {glow:1, sheen:seg(t, T_LIFT + .5, T_LIFT + 1.2), rot:Math.sin(t * 1.7) * .02 * k});
      L.banner('Legendary', 'Dragonscale Mail', 'legendary', CX, 590, seg(t, T_LIFT + .35, T_LIFT + 1.1));
    }
  },
});
})();
