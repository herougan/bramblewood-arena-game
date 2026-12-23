// 2026-12-24 (package CHESTVID1): D5 · dopamine: the loot magnet. After a fight the field is littered with drops; the wallet pulses, every drop
// lifts, wobbles, then is pulled in along a curve, faster and faster; each one that lands ticks the counter and bumps the wallet; it ends on the
// haul. Where: the end of a fight, the round's Leaves, Gold and Dust flying to the wallet.
(()=>{
const {ctx, W, H, E, seg, lerp, clamp} = L;
const WX = 1090, WY = 70, T_PULSE = .9, T_LIFT = 1.25, N = 32;
let bg, drops = [];
const counts = t=>{ let leaves = 1240, gold = 380; drops.forEach(d=>{ if(t >= d.arrive){ if(d.kind === 'leaf') leaves += 10; else if(d.kind === 'coin') gold += 5; } }); return [leaves, gold]; };
L.clip('loot-magnet', {n:'D5', chest:'Dopamine', roll:'Loot magnet', win:'Where: the end of a fight', dur:6.6, key:[.6, 1.6, 2.6, 3.4, 5.2],
  init(){
    bg = L.bg('art/battlefields/marena.png', {y:.5, dark:.25});
    const r = L.rng(81); let at = 1.75, gap = .2;
    for(let i = 0; i < N; i++){ const kind = i % 7 === 3 ? 'dust' : i % 11 === 5 ? 'gem' : i % 2 ? 'coin' : 'leaf';
      drops.push({kind, x:120 + r() * 900, y:330 + r() * 330, ph:r() * 6, bend:(r() - .5) * 500, depart:0, arrive:0}); }
    // the farthest go first; arrivals speed up
    drops.sort((a, b)=> Math.hypot(b.x - WX, b.y - WY) - Math.hypot(a.x - WX, a.y - WY));
    drops.forEach(d=>{ d.arrive = at; d.depart = at - .45; at += gap; gap = Math.max(.045, gap * .88); });
  },
  cues(){ const c = [[T_PULSE, 'runeHum'], [T_PULSE + .05, 'whoosh', true]]; drops.forEach((d, i)=>{ c.push([d.depart, 'swiftZip']); c.push([d.arrive, d.kind === 'coin' ? 'coin' : 'tick', Math.min(1, i / N)]); });
    const end = drops[drops.length - 1].arrive; c.push([end + .1, 'rewardClaim'], [end + .15, 'countTick', 6], [end + .5, 'crownTaDa']); return c; },
  draw(t){
    const end = drops[drops.length - 1].arrive, [lv, gd] = counts(t), lastHit = Math.max(-9, ...drops.map(d=> t >= d.arrive ? d.arrive : -9)), bump = clamp(1 - (t - lastHit) / .12);
    L.drawBg(bg); L.vignette(.4);
    // the magnet's pulse from the wallet
    [0, .18, .36].forEach(d=>{ const k = seg(t, T_PULSE + d, T_PULSE + d + .8); if(k > 0 && k < 1) L.ring(WX, WY, 40 + k * 1300, 10 * (1 - k) + 2, '#ffd04a', .6 * (1 - k)); });
    // the drops: they bob, lift and wobble, then fly in along a curve, accelerating, with a short trail
    drops.forEach(d=>{ const e = L.e(d.kind), sz = d.kind === 'gem' ? 66 : 54;
      if(t >= d.arrive) return;
      let x = d.x, y = d.y + Math.sin(t * 3 + d.ph) * 5, rot = 0;
      const lift = E.out2(seg(t, T_LIFT, T_LIFT + .3)); y -= 18 * lift; rot = Math.sin(t * 22 + d.ph) * .25 * lift * (t < d.depart ? 1 : 0);
      if(t >= d.depart){ const k = E.in3(seg(t, d.depart, d.arrive)), mx = (d.x + WX) / 2 + d.bend, my = (d.y + WY) / 2 - 120;
        const q = kk=>{ const a = 1 - kk; return [a * a * d.x + 2 * a * kk * mx + kk * kk * WX, a * a * (d.y - 18) + 2 * a * kk * my + kk * kk * WY]; };
        [x, y] = q(k); for(let j = 1; j < 5; j++){ const [px, py] = q(Math.max(0, k - j * .05)); ctx.globalAlpha = .25 * (1 - j / 5) * k; ctx.drawImage(e, px - sz * .4, py - sz * .4, sz * .8, sz * .8); } ctx.globalAlpha = 1;
        const s2 = 1 - .5 * k; ctx.save(); ctx.translate(x, y); ctx.scale(s2, s2); ctx.drawImage(e, -sz / 2, -sz / 2, sz, sz); ctx.restore(); return; }
      ctx.save(); ctx.globalAlpha = .35; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(d.x, d.y + 26, 20, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(e, -sz / 2, -sz / 2, sz, sz); ctx.restore(); if(d.kind === 'gem' || d.kind === 'dust') L.glow(x, y, 40, '#9fd8ff', .3, 0); });
    // the wallet: two counters, bumped by every arrival
    const ws = 1 + .12 * bump + .25 * L.bump(t, end, end + .4);
    ctx.save(); ctx.translate(WX, WY); ctx.scale(ws, ws); ctx.fillStyle = 'rgba(16,9,4,.88)'; L.rr(ctx, -170, -36, 340, 72, 22); ctx.fill(); ctx.strokeStyle = '#ffd04a'; ctx.lineWidth = 4; ctx.stroke();
    ctx.drawImage(L.e('leaf'), -158, -24, 48, 48); ctx.drawImage(L.e('coin'), 12, -24, 48, 48); ctx.restore();
    L.text(lv.toLocaleString('en-US'), WX - 62 * ws, WY, {size:34 * ws, color:'#fff0d0', lw:5}); L.text(String(gd), WX + 108 * ws, WY, {size:34 * ws, color:'#fff0a0', lw:5});
    if(bump > 0) L.glow(WX, WY, 120, '#ffd04a', .5 * bump, .2);
    if(t > T_PULSE && t < end) L.text('Collecting...', 640, 640, {size:34, color:'#f5ecd6', alpha:.85});
    // the haul
    if(t >= end){ const k = t - end; const gotL = lv - 1240, gotG = gd - 380;
      L.text(`+${gotL}`, WX - 70, WY + 82, {size:52, color:'#ffd9a0', scale:lerp(1.8, 1, E.back(clamp(k * 4), 2.4)), alpha:clamp(k * 8)});
      L.text(`+${gotG}`, WX + 100, WY + 82, {size:52, color:'#fff0a0', scale:lerp(1.8, 1, E.back(clamp((k - .1) * 4), 2.4)), alpha:clamp((k - .1) * 8)});
      L.sparks({seed:4, n:40, t0:end, x:WX, y:WY, spd:[300, 800], ang:[Math.PI * .2, Math.PI * .8], life:[.5, 1], colors:['#ffffff', '#ffd04a', '#ffb347'], size:9, g:900}, t); }
  },
});
})();
