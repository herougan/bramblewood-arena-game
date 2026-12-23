// 2026-12-24 (package CHESTVID1): 11 · Coral chest · a gacha capsule (a bubble globe of capsules, a nautilus crank turned three times; one
// capsule drops, shakes, and its colour climbs blue, purple, gold before it cracks) · the rarity tide (the screen's edges glow, then the tier's
// colour floods in from them).
(()=>{
const {ctx, W, H, E, seg, lerp, clamp} = L;
const PX = 8, CHX = 380, CHY = 704, GX = 840, GY = 262, GR = 168, CX2 = 840, CY2 = 612;
const T_RISE = .1, T_OPEN = 1.8, T_GLOBE = 1.95, CRANK = [2.75, 3.15, 3.55], T_DROP = 3.85, T_LANDC = 4.3, SHIFT = [[4.3, 'rare'], [5.0, 'epic'], [5.65, 'legendary']], T_CRACK = 6.15, T_LIFT = 6.7;
let bg, caps = [];
const capsule = (x, y, r, col, o = {})=>{
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0);
  const open = o.open || 0;
  ctx.fillStyle = '#0b1f2b'; ctx.beginPath(); ctx.arc(0, 0, r + 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f5ecd6'; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI); ctx.fill();
  ctx.save(); ctx.translate(-open * r * .6, -open * r * 1.6); ctx.rotate(-open * .9); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, r, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.ellipse(-r * .35, -r * .5, r * .28, r * .16, -.5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.fillStyle = '#0b1f2b'; ctx.fillRect(-r, -2, r * 2, 4);
  if(o.cracks){ ctx.strokeStyle = '#fff6c8'; ctx.lineWidth = 3; ctx.beginPath(); const rr = L.rng(3); let px = -r * .2, py = -r * .8; ctx.moveTo(px, py); for(let i = 0; i < 6 * o.cracks; i++){ px += (rr() - .5) * r * .6; py += r * .25; ctx.lineTo(px, py); } ctx.stroke(); }
  ctx.restore(); };
L.clip('tide-gacha', {n:11, chest:'Coral chest', roll:'Gacha capsule', win:'Rarity tide (screen-edge glow)', dur:10.8, key:[1.0, 3.2, 5.3, 6.5, 9.4],
  init(){
    bg = L.bg('art/battlefields/m7.png', {y:.4, dark:.2});
    const r = L.rng(51), tiers = ['common', 'common', 'uncommon', 'rare', 'common', 'uncommon', 'epic', 'common', 'rare', 'uncommon', 'common', 'legendary', 'uncommon', 'rare', 'common'];
    tiers.forEach((tier, i)=> caps.push({tier, a:r() * 6.28, d:.25 + r() * .6, ph:r() * 6.28, sp:.6 + r() * .9, r:30 + r() * 6}));
  },
  cues(){
    const c = [[T_RISE, 'seaSurge'], [.95, 'tideLap'], [1.3, 'chestRattle', 1], [1.55, 'chestRattle', 2], [T_OPEN, 'chestBurst', 2], [T_GLOBE, 'tideLap'], [T_GLOBE + .25, 'pop', 3]];
    CRANK.forEach((t, i)=>{ c.push([t, 'crank']); c.push([t + .05, 'clack', i]); });
    c.push([T_DROP, 'whoosh', false], [T_LANDC, 'clack', 4], [T_LANDC + .2, 'clack', 2]);
    SHIFT.forEach(([t, tier], i)=>{ c.push([t + .02, 'packReveal', [5, 8, 11][i]]); }); c.push([4.7, 'chestRattle', 1], [5.35, 'chestRattle', 3], [5.9, 'heartbeat']);
    c.push([T_CRACK, 'shellCrack'], [T_CRACK + .03, 'leaderSlam'], [T_CRACK + .05, 'seaSurge'], [T_CRACK + .1, 'rareRise', true], [T_LIFT + .3, 'fanfare'], [8.3, 'tideLap'], [9.2, 'sparkle']);
    return c;
  },
  draw(t){
    const [sx, sy] = L.shake(t, T_CRACK, .5, 12); ctx.translate(sx, sy);
    L.drawBg(bg);
    const tide = seg(t, T_CRACK, T_CRACK + .9), gold = '#facc15';
    // caustic light drifting over the reef, golden once the tide comes in
    for(let i = 0; i < 6; i++){ const x = (i * 260 + t * 40 * (i % 2 ? 1 : -1)) % (W + 300) - 150, y = 120 + (i * 97) % 320; L.glow(x, y, 220, tide > 0 ? L.mix('#7fe8ff', gold, tide) : '#7fe8ff', .12 + .06 * Math.sin(t * 1.3 + i), 0); }
    L.field({seed:11, n:44, per:[3, 6]}, t, (x, k, i, r1)=>{ const y = lerp(760, -30, k), xx = x + Math.sin(t * 2 + i) * 12, r = 3 + r1 * 7; ctx.strokeStyle = tide > 0 && r1 > .4 ? L.hexA(gold, .8) : 'rgba(220,250,255,.65)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(xx, y, r, 0, Math.PI * 2); ctx.stroke(); });
    L.vignette(.4);
    // the chest floats up out of the sand on a column of bubbles
    const st = L.chestBeat(t, {land:.95, open:T_OPEN, px:PX, wobbles:2, dropH:0}), rise = E.out3(seg(t, T_RISE, .95)), cy = CHY + (1 - rise) * 200;
    if(t < 1.3) L.burst({seed:4, n:40, t0:T_RISE, x:CHX, y:CHY + 30, spd:[200, 420], ang:[Math.PI * 1.35, Math.PI * 1.65], life:[.8, 1.4], stagger:.6, drag:.5, g:-120, w:180}, t, (x, y, k, i, r1)=>{ ctx.strokeStyle = 'rgba(230,252,255,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 4 + r1 * 8, 0, Math.PI * 2); ctx.stroke(); });
    if(st.open) L.glow(CHX, cy - 18 * PX, 220, '#8fe0cf', .45, .25);
    L.drawChest('tide', CHX, cy, PX, Object.assign(st, {shadow:rise}));
    // seaweed on its corners
    [[-11, 1], [11, -1]].forEach(([dx, s])=>{ ctx.strokeStyle = '#2f8a4a'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); const x0 = CHX + dx * PX, y0 = cy - 4 * PX; ctx.moveTo(x0, y0); for(let j = 1; j <= 5; j++) ctx.lineTo(x0 + s * j * 6 + Math.sin(t * 2 + j) * 8, y0 - j * 16); ctx.stroke(); });
    L.seam(CHX, cy, PX, '#8fe0cf', st.open ? 0 : st.seam);
    // the globe: a bubble of capsules, a nautilus crank, a chute
    const gk = E.back(seg(t, T_GLOBE, T_GLOBE + .6), 1.6), gf = 1 - seg(t, T_LIFT, T_LIFT + .5);
    if(gk > 0 && gf > 0){ const gm = E.out3(seg(t, T_GLOBE, T_GLOBE + .6)), gx = lerp(CHX, GX, gm), gy = lerp(cy - 18 * PX, GY, gm), gr = GR * gk;
      ctx.save(); ctx.globalAlpha = gf;
      ctx.fillStyle = '#1d5560'; L.rr(ctx, gx - 46, gy + gr * .8, 92, 92, 14); ctx.fill(); ctx.fillStyle = '#04121a'; L.rr(ctx, gx - 26, gy + gr * .8 + 50, 52, 34, 8); ctx.fill();
      ctx.fillStyle = 'rgba(140,220,240,.18)'; ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.fill();
      const churn = Math.max(...CRANK.map(c=> L.bump(t, c - .05, c + .45))), dropped = t >= T_DROP;
      caps.forEach((c, i)=>{ if(dropped && i === 3) return; const a = c.a + t * c.sp * (1 + churn * 6), d = c.d * (gr - c.r * gk) , x = gx + Math.cos(a) * d, y = gy + Math.sin(a) * d * .7 + gr * .18 + Math.sin(t * 2 + c.ph) * 6 - churn * 30 * Math.sin(i + t * 9);
        capsule(x, y, c.r * gk, L.rc(c.tier), {rot:a}); });
      ctx.strokeStyle = 'rgba(230,252,255,.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(gx - gr * .45, gy - gr * .5, gr * .22, gr * .1, -.7, 0, Math.PI * 2); ctx.fill();
      // the nautilus crank, turned a third each time
      const turn = CRANK.reduce((s, c)=> s + E.inOut(seg(t, c, c + .3)) * Math.PI * 2 / 3, 0); ctx.save(); ctx.translate(gx + 96, gy + gr * .8 + 46); ctx.rotate(turn);
      ctx.fillStyle = '#f0d8b0'; ctx.beginPath(); for(let a = 0; a < Math.PI * 4; a += .2){ const rr = 4 + a * 3.3; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.lineTo(0, 0); ctx.fill(); ctx.strokeStyle = '#c0466a'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
      ctx.restore(); }
    // the dropped capsule: out of the chute, a bounce, it shakes, its colour climbs, it cracks
    if(t >= T_DROP){ const k = seg(t, T_DROP, T_LANDC), cr = 34 * (1 + .25 * seg(t, T_LANDC, T_LANDC + .3));
      let x = lerp(GX, CX2, k), y = k < 1 ? lerp(GY + GR * .8 + 70, CY2, E.in2(k)) : CY2 - Math.abs(Math.sin(seg(t, T_LANDC, T_LANDC + .4) * Math.PI)) * 40 * (1 - seg(t, T_LANDC, T_LANDC + .4));
      let tier = 'rare'; SHIFT.forEach(([s, tr])=>{ if(t >= s) tier = tr; });
      const shake = t > T_LANDC + .3 && t < T_CRACK ? Math.sin(t * (40 + 30 * seg(t, T_LANDC, T_CRACK))) * (.08 + .22 * seg(t, T_LANDC, T_CRACK)) : 0;
      const pulse = Math.max(...SHIFT.map(([s])=> L.bump(t, s, s + .3)));
      L.glow(x, y, 90 + 160 * pulse + 120 * seg(t, 5.65, T_CRACK), L.rglow(tier), .45 + .4 * pulse, .2);
      const cs = cr * (1 + .2 * pulse) * (1 + .5 * E.out3(seg(t, T_CRACK, T_CRACK + .3)));
      ctx.save(); ctx.globalAlpha = 1 - seg(t, T_LIFT, T_LIFT + .4); capsule(x, y, cs, L.rc(tier), {rot:shake, cracks:seg(t, 5.3, T_CRACK), open:t >= T_CRACK ? E.out3(seg(t, T_CRACK, T_CRACK + .4)) : 0}); ctx.restore();
      if(t >= T_CRACK){ const kk = t - T_CRACK; L.rays(x, y - 20, 700 * clamp(kk * 3), gold, .6 * (1 - seg(t, T_LIFT, T_LIFT + 1)), t * .4, 14); L.flash('#fff6c8', .55 * (1 - kk / .3)); } }
    // the rarity tide: the edges glow, then gold floods in from them and settles into a pulsing frame
    if(t >= T_CRACK - .4){ const pre = seg(t, T_CRACK - .4, T_CRACK), flood = E.out3(seg(t, T_CRACK, T_CRACK + .7)), back = E.inOut(seg(t, T_CRACK + .7, T_CRACK + 1.6));
      L.edgeGlow(gold, .45 * pre * (1 - flood) + .5 * flood * (1 - back) + .2 * back, 90 + 380 * flood * (1 - back));
      if(flood > 0){ ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = .32 * flood * (1 - back) + .12 * back; ctx.fillStyle = gold; ctx.fillRect(0, 0, W, H); ctx.restore();
        for(let i = 0; i < 3; i++){ const p = seg(t, T_CRACK + i * .18, T_CRACK + .9 + i * .18); if(p <= 0 || p >= 1) continue; const ins = lerp(0, 330, E.out2(p));
          ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .55 * (1 - p); ctx.strokeStyle = gold; ctx.lineWidth = 18 * (1 - p) + 4; L.rr(ctx, ins, ins * .56, W - ins * 2, H - ins * 1.12, 60); ctx.stroke(); ctx.restore(); }
        if(back >= 1) L.edgeGlow(gold, .08 + .07 * Math.sin(t * 4), 100); } }
    if(t >= T_LIFT){ const k = E.out3(seg(t, T_LIFT, T_LIFT + .7)), y = lerp(CY2, 300, k);
      L.drawCard('fathom-leviathan', lerp(CX2, 640, k), y + Math.sin(t * 2) * 4 * k, lerp(60, 250, k), {glow:1, sheen:seg(t, T_LIFT + .6, T_LIFT + 1.3)});
      L.banner('Legendary', 'Fathom Leviathan', 'legendary', 640, 600, seg(t, T_LIFT + .4, T_LIFT + 1.1)); }
  },
});
})();
