// 2026-12-24 (package CHESTVID1): D2 · dopamine: the combo counter. A chain of triggers along your row; each link fires at the enemy castle and the
// counter climbs, bigger and hotter each step (white, gold, orange, red, purple, then a rainbow), flames from x5, the beat speeding up; it ends in a slam
// and the chain's total. Where: the Expedition's combos and any round where one trigger sets off the next.
(()=>{
const {ctx, W, H, E, seg, lerp, clamp} = L;
const ROW = [['soldier-ant', 210], ['honey-bee', 390], ['war-hound', 570], ['owl-fletcher', 750], ['otter-centurion', 930]], RY = 560, CW = 150, HQX = 960, HQY = 170, CX = 1090, CY2 = 330;
const LINKS = (()=>{ const out = []; let t = .7, gap = .55; for(let i = 0; i < 9; i++){ out.push(t); t += gap; gap *= .86; } return out; })();
const DMG = [8, 10, 12, 15, 18, 22, 27, 33, 41], T_END = LINKS[8] + .45;
const HEAT = ['#ffffff', '#ffffff', '#ffe066', '#ffd04a', '#ff9a3a', '#ff5a3a', '#ff3b6b', '#c04aff', '#c04aff'];
let bg;
L.clip('combo', {n:'D2', chest:'Dopamine', roll:'Combo counter', win:'Where: Expedition combos, trigger chains', dur:7.2, key:[1.4, 2.9, 3.9, 4.6, 6.0],
  init(){ bg = L.bg('art/battlefields/m2.png', {y:.5, dark:.35}); },
  cues(){ const c = []; LINKS.forEach((t, i)=>{ c.push([t, 'zap']); c.push([t + .12, 'chime', i]); if(i >= 4) c.push([t + .12, 'flameUp']); });
    c.push([T_END, 'slam'], [T_END + .02, 'leaderSlam'], [T_END + .05, 'fanfare'], [T_END + .3, 'countTick', 8], [T_END + 1.2, 'rewardClaim']); return c; },
  draw(t){
    const n = LINKS.filter(x=> t >= x + .12).length, last = n ? LINKS[n - 1] + .12 : 0, sinceHit = t - last;
    const [sx, sy] = L.shake(t, last, .25, 4 + n * 1.6), [ex, ey] = L.shake(t, T_END, .6, 22); ctx.translate(sx + ex, sy + ey);
    L.drawBg(bg); L.vignette(.5);
    // the enemy castle
    ctx.save(); ctx.translate(HQX, HQY); ctx.rotate(Math.sin(t * 40) * .02 * clamp(1 - sinceHit * 4)); ctx.fillStyle = '#1a0d05'; L.rr(ctx, -80, -70, 160, 150, 14); ctx.fill(); ctx.fillStyle = '#6a5040'; L.rr(ctx, -72, -62, 144, 134, 10); ctx.fill();
    ctx.fillStyle = '#4a3428'; for(let i = 0; i < 4; i++) ctx.fillRect(-72 + i * 40, -82, 24, 22); ctx.fillStyle = '#1a0d05'; L.rr(ctx, -20, 20, 40, 52, 18); ctx.fill(); ctx.restore();
    // the row, each card lighting as its link fires
    ROW.forEach(([id, x], i)=>{ const hits = LINKS.map((lt, j)=> j % 5 === i ? lt : -1).filter(lt=> lt >= 0), b = Math.max(0, ...hits.map(lt=> L.bump(t, lt - .05, lt + .25)));
      L.drawCard(id, x, RY - 26 * b, CW * (1 + .1 * b), {glow:b, rot:Math.sin(i) * .03}); });
    // each link: a bolt from the card to the castle, a number on the castle
    LINKS.forEach((lt, j)=>{ const [, x] = ROW[j % 5], k = seg(t, lt, lt + .14); if(t < lt || t > lt + .9) return;
      if(k < 1){ const px = lerp(x, HQX, E.in2(k)), py = lerp(RY - 90, HQY + 30, E.in2(k)); L.glow(px, py, 40, HEAT[j], 1, .4); }
      else { const a = t - lt - .14; if(a < .3) L.ring(HQX, HQY, 40 + a * 400, 6, HEAT[j], 1 - a / .3); L.text(String(DMG[j]), HQX + Math.cos(j * 2.1) * 110, HQY - 10 + Math.sin(j * 2.1) * 40 - a * 80, {size:40 + j * 3, color:HEAT[j], alpha:1 - seg(a, .5, .76), scale:lerp(1.6, 1, E.out3(clamp(a * 5)))}); } });
    // the counter: each step bigger and hotter, flames once it reaches x5
    if(n >= 2){ const pop = E.elastic(clamp(sinceHit * 2.2)), size = 66 + n * 11, col = n >= 9 ? `hsl(${(t * 360) % 360},95%,62%)` : HEAT[n - 1];
      if(n >= 5){ const fl = n - 4; L.field({seed:12, n:16 + fl * 8, per:[.5, .9], x:CX - 90, w:180}, t, (x, k, i, r1)=>{ const y = CY2 + 40 - k * (120 + fl * 30); ctx.globalAlpha = (1 - k) * .9; ctx.fillStyle = k < .3 ? '#fff0a0' : k < .6 ? '#ff9a3a' : '#ff4d2a'; const z = (14 - 10 * k) * (1 + fl * .15); ctx.fillRect(x - z / 2, y, z, z); ctx.globalAlpha = 1; });
        L.glow(CX, CY2, 130 + fl * 30, n >= 8 ? '#c04aff' : '#ff6a3a', .45, .1); }
      L.text('COMBO', CX, CY2 - size * .62, {size:30, color:'#fff6e4', alpha:1});
      const c2 = n >= 9 ? '#ff6ad8' : col;
      L.text('x' + n, CX, CY2 + 8, {size, color:c2.startsWith('#') ? c2 : '#ff6ad8', scale:lerp(1.7, 1, pop) * (1 + .03 * Math.sin(t * 30) * (n >= 6 ? 1 : 0)), rot:-.08 + .03 * Math.sin(t * 7), shine:true, lw:size * .13}); }
    // the slam: the chain's total
    if(t >= T_END){ const k = t - T_END; L.flash('#fff', .4 * (1 - k / .2)); L.ring(CX, CY2, 60 + k * 900, 18 * (1 - clamp(k / .6)) + 2, '#ff9ad8', 1 - clamp(k / .6));
      L.sparks({seed:5, n:60, t0:T_END, x:CX, y:CY2, spd:[500, 1300], life:[.5, 1.1], colors:['#ffffff', '#ffd04a', '#ff6ad8', '#c04aff'], size:11, g:700}, t);
      const total = Math.round(DMG.reduce((a, b)=> a + b, 0) * E.out3(seg(t, T_END + .3, T_END + 1.1)));
      ctx.save(); ctx.globalAlpha = clamp(k * 4); ctx.fillStyle = 'rgba(16,9,4,.85)'; L.rr(ctx, 440, 300, 400, 110, 20); ctx.fill(); ctx.strokeStyle = '#ffd04a'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
      L.text('Chain total', 640, 330, {size:28, color:'#f5ecd6', alpha:clamp(k * 4)}); L.text(String(total), 640, 378, {size:58, color:'#ffd04a', alpha:clamp(k * 4), scale:lerp(1.5, 1, E.back(clamp(k * 3), 2))}); }
  },
});
})();
