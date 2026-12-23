// 2026-12-24 (package CHESTVID1): D3 · dopamine: the streak flame. On a win's results: the streak's first four flames pop in fast, a fuse burns to
// the fifth, it ignites, the five merge into one big flame that turns blue-hot, "5 win streak!". Where: the results screen and the map (wins in a row;
// an Expedition run's streak).
(()=>{
const {ctx, W, H, E, seg, lerp, clamp} = L;
const MX = 640, MY = 430, PIPS = 5, GAP2 = 120, PIP_T = [1.0, 1.2, 1.4, 1.6], T_FUSE = 2.1, T_IGNITE = 3.55, T_MERGE = 3.9, T_BLUE = 4.35;
let bg;
// a flame: rising pixel squares, white at the root, then gold, orange, red; blue-hot when hot = 1
function flame(x, y, size, t, seed, hot = 0, alpha = 1){
  const cols = hot > .5 ? ['#ffffff', '#bfe8ff', '#60b4ff', '#2f6fe0'] : ['#fff6c8', '#ffd04a', '#ff8a2a', '#e0401a'];
  L.field({seed, n:Math.round(10 + size / 6), per:[.45, .8], x:x - size * .32, w:size * .64}, t, (fx, k, i, r1)=>{
    const yy = y - k * size * (1.1 + r1 * .5), xx = fx + (x - fx) * k * .85 + Math.sin(t * 9 + i) * size * .05, z = size * (.34 - .26 * k) * (.7 + r1 * .5);
    ctx.globalAlpha = alpha * clamp((1 - k) * 1.6); ctx.fillStyle = cols[Math.min(3, Math.floor(k * 4 + r1 * .5))]; ctx.fillRect(xx - z / 2, yy - z / 2, z, z); ctx.globalAlpha = 1; });
  L.glow(x, y - size * .4, size * 1.2, hot > .5 ? '#60b4ff' : '#ff8a2a', .45 * alpha, .15);
}
L.clip('streak', {n:'D3', chest:'Dopamine', roll:'Streak flame', win:'Where: results screen and map', dur:7.0, key:[1.5, 2.9, 3.7, 4.6, 6.2],
  init(){ bg = L.bg('art/battlefields/mf.png', {y:.5, dark:.5}); },
  cues(){ const c = [[.3, 'slam'], [.35, 'fanfare']]; PIP_T.forEach((t, i)=>{ c.push([t, 'flameUp']); c.push([t + .02, 'chime', i]); });
    c.push([T_FUSE, 'scratch'], [T_FUSE + .5, 'scratch'], [T_FUSE + 1.0, 'scratch'], [T_IGNITE - .6, 'heartbeat'], [T_IGNITE, 'boom', 1], [T_IGNITE + .02, 'flameUp'], [T_IGNITE + .05, 'chime', 6], [T_MERGE, 'whoosh', true], [T_BLUE, 'rareRise', true], [T_BLUE + .5, 'leaderSlam'], [T_BLUE + .55, 'crownTaDa'], [5.6, 'flameUp']); return c; },
  draw(t){
    const [sx, sy] = L.shake(t, T_IGNITE, .4, 12), [bx, by] = L.shake(t, T_BLUE + .5, .4, 14); ctx.translate(sx + bx, sy + by);
    L.drawBg(bg); L.vignette(.5);
    // the results' victory banner
    const vk = E.back(seg(t, .25, .6), 2); L.text('VICTORY!', 640, 110, {size:80, color:'#ffd04a', scale:lerp(1.8, 1, vk), alpha:clamp(vk * 2), shine:true});
    // the meter: a bar under five pips
    const pk = E.out3(seg(t, .6, .9)); if(pk <= 0) return;
    ctx.save(); ctx.globalAlpha = pk; ctx.fillStyle = 'rgba(16,9,4,.85)'; L.rr(ctx, MX - 330, MY - 120, 660, 250, 24); ctx.fill(); ctx.strokeStyle = '#ff8a2a'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#2a1408'; L.rr(ctx, MX - 2 * GAP2, MY + 52, 4 * GAP2, 14, 7); ctx.fill(); ctx.restore();
    const fuse = seg(t, T_FUSE, T_IGNITE), barTo = t < T_FUSE ? 3 * PIP_T.filter(p=> t >= p).length / 4 : 3 / 4 + fuse / 4;
    ctx.save(); ctx.globalAlpha = pk; const g = ctx.createLinearGradient(MX - 2 * GAP2, 0, MX + 2 * GAP2, 0); g.addColorStop(0, '#ff4d1a'); g.addColorStop(1, '#ffd04a'); ctx.fillStyle = g; L.rr(ctx, MX - 2 * GAP2, MY + 52, Math.max(14, 4 * GAP2 * clamp(barTo)), 14, 7); ctx.fill(); ctx.restore();
    if(t > T_FUSE && t < T_IGNITE){ const fx = MX - 2 * GAP2 + 4 * GAP2 * barTo; L.glow(fx, MY + 59, 50, '#ffd04a', .9, .4); L.sparks({seed:Math.floor(t * 20), n:6, t0:t - .2, x:fx, y:MY + 59, spd:[100, 300], ang:[Math.PI * 1.1, Math.PI * 1.9], life:[.2, .3], colors:['#fff6c8', '#ffd04a'], size:5}, t); }
    const merge = E.inOut3(seg(t, T_MERGE, T_MERGE + .45)), hot = seg(t, T_BLUE, T_BLUE + .3);
    for(let i = 0; i < PIPS; i++){ const x = MX + (i - 2) * GAP2, on = i < 4 ? t >= PIP_T[i] : t >= T_IGNITE, at = i < 4 ? PIP_T[i] : T_IGNITE;
      ctx.save(); ctx.globalAlpha = pk; ctx.fillStyle = '#1a0d05'; ctx.beginPath(); ctx.arc(x, MY + 6, 36, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = on ? '#ff8a2a' : '#4a3020'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
      if(!on){ L.text(String(i + 1), x, MY + 6, {size:30, color:'#6a5040', alpha:pk}); continue; }
      const pop = E.back(clamp((t - at) * 4), 2.5), fxm = lerp(x, MX, merge), fym = lerp(MY + 26, MY - 10, merge);
      if(merge < 1) flame(fxm, fym, 70 * pop * (i === 4 ? 1.3 : 1) * (1 - merge * .3), t, 30 + i, 0, 1 - merge * .8);
      if(t - at < .3) L.ring(x, MY + 6, 36 + (t - at) * 200, 5, '#ffd04a', 1 - (t - at) / .3); }
    if(t >= T_IGNITE && t < T_IGNITE + .3) L.flash('#fff0d0', .5 * (1 - (t - T_IGNITE) / .3));
    // the five as one flame, then blue-hot
    if(merge > 0){ flame(MX, MY + 20, lerp(80, 210, merge) * (1 + .06 * Math.sin(t * 7)), t, 77, hot, 1); if(hot > 0 && hot < 1) L.flash('#d0f0ff', .35 * (1 - hot)); }
    if(t >= T_BLUE + .5){ const k = t - T_BLUE - .5; L.text('5 WIN STREAK!', 640, 222, {size:64, color:'#8fd0ff', scale:lerp(2, 1, E.back(clamp(k * 4), 2.6)), alpha:clamp(k * 8), rot:-.04, shine:true});
      L.burst({seed:8, n:40, t0:T_BLUE + .5, x:MX, y:MY - 60, spd:[200, 600], ang:[Math.PI * 1.1, Math.PI * 1.9], life:[1, 2], stagger:1.5, drag:.8, g:-60, w:200}, t, (x, y, kk, i, r1)=>{ ctx.globalAlpha = 1 - kk; ctx.fillStyle = r1 > .5 ? '#bfe8ff' : '#60b4ff'; ctx.fillRect(x, y, 6, 6); ctx.globalAlpha = 1; }); }
    L.text(t < T_BLUE + .5 ? 'Win streak' : 'Blue flame', MX, MY + 104, {size:28, color:'#f5ecd6', alpha:pk});
  },
});
})();
