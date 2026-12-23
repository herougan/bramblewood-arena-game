// 2026-12-24 (package CHESTVID1): 04 · a Mimic · a 3-reel slot machine (its tongue pulls the lever; two coins land, the third reel drags it out) ·
// a coin fountain out of its mouth.
(()=>{
const {ctx, W, H, E, seg, lerp, clamp} = L;
const PX = 11, MX = 640, MY = 704, FX = 640, FY = 262, CELL = 112, RW = 150;
const T_WAKE = 1.25, T_PULL = 2.55, STOP = [4.15, 4.95, 7.05], T_JACK = 7.1, T_SPEW = 7.3;
const SYM = ['leaf', 'coin', 'dust', 'gem', 'key', 'egg', 'cherry', 'star', 'bell'];
let bg, strips = [], coins = [];
const reelPos = (i, t)=>{ const n = strips[i].length - 2, t0 = T_PULL + .25 + i * .12; if(t < t0) return 0;
  if(i < 2) return lerp(0, n, E.back(seg(t, t0, STOP[i]), 1.2));
  // the third reel: a long, heavy slow-down
  return lerp(0, n, Math.min(1, E.out5(seg(t, t0, STOP[2])) * 1.0)); };
const TEETH = (x0, x1, y, dir, s)=>{ ctx.fillStyle = '#fff6e0'; for(let x = x0; x < x1 - s * .5; x += s){ ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + s, y); ctx.lineTo(x + s / 2, y + dir * s * 1.1); ctx.closePath(); ctx.fill(); } };
// the mimic: its body, a mouth that opens by `gap` sprite pixels (teeth, tongue, eyes inside), the lid lifted and tipped back
function mimic(x, y, gap, o){
  const c = L.chest('mimic'), bw = 24 * PX, top = y - 12 * PX, sq = o.sq || 0;
  ctx.save(); ctx.globalAlpha = .45; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(x, y + PX * .5, PX * 13, PX * 2.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(x, y); ctx.scale(1 + sq, 1 - sq); ctx.translate(-x, -y + (o.hop || 0));
  ctx.drawImage(c.body, x - bw / 2, top, bw, 12 * PX);
  if(gap > .05){
    const g = gap * PX; ctx.fillStyle = '#2a0508'; ctx.fillRect(x - bw / 2 + PX, top - g, bw - 2 * PX, g + PX);
    // tongue
    ctx.fillStyle = '#b03050'; ctx.beginPath(); ctx.ellipse(x, top - PX * .2, bw * .3, Math.min(g * .45, PX * 3), 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#e0607a'; ctx.beginPath(); ctx.ellipse(x, top - PX * .2, bw * .22, Math.min(g * .3, PX * 2), 0, Math.PI, 0); ctx.fill();
    const ts = PX * 1.6 * clamp((gap - 1.8) / 2); if(ts > 2) TEETH(x - bw / 2 + PX, x + bw / 2 - PX, top + PX * .2, -1, ts);
    // eyes, glowing in the dark of the mouth
    if(o.eye > 0){ [-1, 1].forEach(s=>{ const ex = x + s * PX * 4.5, ey = top - g * (gap > 3 ? .45 : .5), r = PX * 1.4 * o.eye; L.glow(ex, ey, r * 3, '#ffd04a', .45 * o.eye, 0);
      ctx.fillStyle = '#ffe680'; if(o.happy){ ctx.lineWidth = PX * .7; ctx.strokeStyle = '#ffe680'; ctx.beginPath(); ctx.arc(ex, ey + r * .4, r, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
      else { ctx.fillRect(ex - r, ey - r * Math.min(1, gap / 2), r * 2, r * 2 * Math.min(1, gap / 2)); ctx.fillStyle = '#1a0505'; ctx.fillRect(ex - r * .35 + (o.look || 0) * r * .4, ey - r * .5 * Math.min(1, gap / 2), r * .7, r * Math.min(1, gap / 2)); } }); }
  }
  ctx.save(); ctx.translate(x, top - gap * PX); ctx.rotate(-Math.min(.5, gap * .03)); ctx.drawImage(c.lid, -bw / 2, -8 * PX, bw, 8 * PX);
  const ts2 = PX * 1.6 * clamp((gap - 1.8) / 2); if(ts2 > 2) TEETH(-bw / 2 + PX * 1.8, bw / 2 - PX, 0, 1, ts2);
  ctx.restore();
  ctx.restore();
}
L.clip('mimic-slots', {n:4, chest:'Mimic', roll:'3-reel slot machine', win:'Coin fountain', dur:10.8, key:[1.5, 3.4, 6.2, 7.6, 9.4],
  init(){
    bg = L.bg('art/battlefields/mg.png', {y:.5, dark:.35});
    const finals = ['coin', 'coin', 'coin'];
    for(let i = 0; i < 3; i++){ const r = L.rng(40 + i), n = 18 + i * 8 + (i === 2 ? 16 : 0), s = []; for(let k = 0; k < n; k++) s.push(SYM[Math.floor(r() * SYM.length)]);
      s.push(finals[i]); s.push(SYM[(i * 3 + 2) % SYM.length]); if(i === 2){ s[s.length - 3] = 'gem'; } strips.push(s); }
    // the fountain's coins: launched from the mouth, one bounce on the floor
    const r = L.rng(77); for(let i = 0; i < 170; i++) coins.push({t0:T_SPEW + r() * 2.1, vx:(r() - .5) * 900, vy:-(700 + r() * 650), ph:r(), px:3 + Math.floor(r() * 3), spin:1.5 + r() * 3});
  },
  cues(){
    const c = [[.7, 'boing', 0], [1.0, 'boing', 1], [T_WAKE, 'chestRattle', 2], [1.75, 'chestBurst', 2], [2.2, 'whoosh', true], [T_PULL, 'crank'], [T_PULL + .1, 'clack', 2]];
    for(let i = 0; i < 3; i++){ let prev = 0; for(let t = T_PULL + .25; t < STOP[i]; t += .002){ const p = Math.floor(reelPos(i, t)); if(p !== prev){ if(i === 2 || t > STOP[i] - .6) c.push([t, 'tick', i * .3 + .2]); prev = p; } } c.push([STOP[i], 'clack', i]); c.push([STOP[i] + .02, 'coin', i]); }
    c.push([5.3, 'heartbeat'], [5.95, 'heartbeat'], [6.55, 'heartbeat'], [T_JACK, 'crownTaDa'], [T_JACK + .05, 'packReveal', 11], [T_SPEW, 'chestBurst', 3], [T_SPEW + .1, 'fanfare']);
    coins.forEach((k, i)=>{ if(i % 4 === 0) c.push([k.t0 + .02, 'coin', i % 7]); });
    // each coin's bounce on the floor
    coins.forEach((k, i)=>{ if(i % 5 === 0){ const tf = floorHit(k); if(tf) c.push([k.t0 + tf, 'coin', (i % 5) - 2]); } });
    c.push([9.0, 'countTick', 8], [9.9, 'rewardClaim']);
    return c;
  },
  draw(t){
    const [sx, sy] = L.shake(t, T_SPEW, .6, 12); ctx.translate(sx, sy);
    L.drawBg(bg);
    [[130, 300], [1150, 300]].forEach(([x, y], i)=> L.glow(x, y, 260 + 20 * L.noise1(t * 3 + i * 9), '#ff9a3a', .35, 0));
    L.vignette(.5);
    // the mimic: still, two hops, eyes open in the seam, then the mouth
    const hop = -Math.max(0, Math.sin(seg(t, .62, .9) * Math.PI)) * 34 - Math.max(0, Math.sin(seg(t, .92, 1.2) * Math.PI)) * 48;
    let gap = 0; if(t > T_WAKE) gap = lerp(0, 1.6, E.out2(seg(t, T_WAKE, T_WAKE + .2)));
    if(t > 1.7) gap = lerp(1.6, 5.5, E.back(seg(t, 1.7, 1.95), 2));
    if(t > T_JACK) gap = lerp(5.5, 9, E.back(seg(t, T_JACK + .1, T_SPEW + .1), 2.4));
    if(t > 9.9) gap = lerp(9, 2.5, E.inOut(seg(t, 9.9, 10.4)));
    const blink = (t > 1.45 && t < 1.55) ? .1 : 1, look = t < 5 ? Math.sin(t * 2) : t < T_JACK ? 1 : 0;
    const sq = t > T_SPEW && t < T_SPEW + .3 ? -.08 * Math.sin(seg(t, T_SPEW, T_SPEW + .3) * Math.PI) : (t > .88 && t < 1.0 ? .1 : 0);
    mimic(MX, MY, gap, {eye:t > T_WAKE ? blink : 0, hop, sq, look, happy:t > 9.95});
    // the slot frame rises out of its mouth on its tongue
    const rise = E.back(seg(t, 1.95, 2.4), 1.5), fy = lerp(MY - 160, FY, rise), fa = clamp(rise * 2);
    if(fa > 0){
      // the tongue, holding it up and pulling the lever
      const pull = L.bump(t, T_PULL - .15, T_PULL + .45), kx = FX + 360, ky = fy - 70 + 120 * pull;
      ctx.save(); ctx.globalAlpha = fa; ctx.lineCap = 'round';
      ctx.strokeStyle = '#6a4a1a'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(FX + 330, fy + 40); ctx.lineTo(kx, ky); ctx.stroke();
      ctx.fillStyle = '#c0303a'; ctx.beginPath(); ctx.arc(kx, ky, 26, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#ff7a7a'; ctx.beginPath(); ctx.arc(kx - 8, ky - 8, 9, 0, Math.PI * 2); ctx.fill();
      const tm = MY - 12 * PX - 2 * PX; ctx.strokeStyle = '#b03050'; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(MX + 40, tm);
      if(t > 2.25 && t < T_PULL + .7) ctx.bezierCurveTo(MX + 260, tm - 40, kx + 60, ky + 120, kx + 6, ky + 20); else ctx.bezierCurveTo(MX + 40, tm - 60, FX + 40, fy + 220, FX, fy + 160);
      ctx.stroke(); ctx.strokeStyle = '#e0607a'; ctx.lineWidth = 12; ctx.stroke();
      ctx.restore();
      ctx.save(); ctx.globalAlpha = fa;
      ctx.fillStyle = '#1e0c06'; L.rr(ctx, FX - 300, fy - 160, 600, 320, 26); ctx.fill();
      const g = ctx.createLinearGradient(0, fy - 150, 0, fy + 150); g.addColorStop(0, '#a2582c'); g.addColorStop(1, '#5a2a16'); ctx.fillStyle = g; L.rr(ctx, FX - 290, fy - 150, 580, 300, 20); ctx.fill();
      for(let i = 0; i < 9; i++){ ctx.fillStyle = '#8a8a96'; ctx.fillRect(FX - 270 + i * 67, fy - 142, 6, 6); ctx.fillRect(FX - 270 + i * 67, fy + 136, 6, 6); }
      ctx.fillStyle = '#120604'; L.rr(ctx, FX - 254, fy - 124, 508, 248, 12); ctx.fill();
      ctx.restore();
      // the reels
      for(let i = 0; i < 3; i++){ const rx = FX + (i - 1) * (RW + 18), p = reelPos(i, t), v = Math.abs(reelPos(i, t + .01) - reelPos(i, t - .01)) * 50, strip = strips[i];
        ctx.save(); ctx.globalAlpha = fa; ctx.beginPath(); ctx.rect(rx - RW / 2, fy - 118, RW, 236); ctx.clip();
        const bgc = ctx.createLinearGradient(0, fy - 118, 0, fy + 118); bgc.addColorStop(0, '#5a4a3a'); bgc.addColorStop(.5, '#f5ecd6'); bgc.addColorStop(1, '#5a4a3a'); ctx.fillStyle = bgc; ctx.fillRect(rx - RW / 2, fy - 118, RW, 236);
        for(let k = Math.floor(p) - 2; k <= Math.floor(p) + 2; k++){ if(k < 0 || k >= strip.length) continue; const y = fy + (p - k) * CELL;
          const blur = v > 6 ? 3 : 1; for(let b = 0; b < blur; b++){ ctx.globalAlpha = fa * (blur > 1 ? .4 : 1); ctx.drawImage(L.e(strip[k]), rx - 44, y - 44 + (b - 1) * v * .9, 88, 88); } }
        ctx.restore();
        if(i === 2 && t > STOP[1] && t < STOP[2]) L.glow(rx, fy, 170, '#ffd04a', .35 + .2 * Math.sin(t * 14), 0);
        if(t >= STOP[i] && t < STOP[i] + .35) L.ring(rx, fy, 50 + (t - STOP[i]) * 200, 5, '#ffd04a', 1 - (t - STOP[i]) / .35);
      }
      // the payline
      const jack = t >= T_JACK;
      ctx.save(); ctx.globalAlpha = fa * (jack ? .6 + .4 * Math.sin(t * 16) : .55); ctx.fillStyle = jack ? '#ffd04a' : '#c0303a'; ctx.fillRect(FX - 254, fy - 3, 508, 6); ctx.restore();
      if(jack) L.glow(FX, fy, 420, '#ffd04a', .45 * (1 - seg(t, T_JACK + 1, T_JACK + 2.5)) + .15, 0);
    }
    // jackpot: the word, then coins out of the mouth with one bounce each
    if(t >= T_JACK){ const k = t - T_JACK; L.flash('#fff6c8', .5 * (1 - k / .25));
      L.text('JACKPOT!', FX, 86, {size:84, color:'#ffd04a', scale:lerp(2, 1, E.back(clamp(k * 3.5), 2.6)) * (1 + .04 * Math.sin(t * 10)), alpha:clamp(k * 6), rot:-.04, shine:true}); }
    coins.forEach(k=>{ const a = t - k.t0; if(a < 0) return; const p = coinAt(k, a); if(!p) return; L.drawCoin(p[0], p[1], k.px * 1.4, k.ph + a * k.spin, p[2]); });
    if(t >= T_SPEW){ const k = seg(t, T_SPEW + .25, 9.6), n = Math.round(750 * E.out3(k));
      const bx = 222, by = 560, pop = E.back(seg(t, T_SPEW + .25, T_SPEW + .55), 2);
      ctx.save(); ctx.globalAlpha = clamp(pop); ctx.fillStyle = 'rgba(16,9,4,.85)'; L.rr(ctx, bx - 175, by - 40, 350, 80, 18); ctx.fill(); ctx.strokeStyle = '#ffd04a'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
      ctx.drawImage(L.e('coin'), bx - 160, by - 31, 62, 62); L.text('+' + n + ' Gold', bx + 30, by, {size:48, color:'#fff0a0', alpha:clamp(pop), scale:pop * (1 + .08 * (k < 1 ? Math.abs(Math.sin(t * 30)) : 0))}); }
  },
});
// a fountain coin: up from the mouth, down to the floor, one bounce, then it lies there and fades
function floorHit(k){ const g = 2200, y0 = MY - 12 * PX - 30, fl = MY + 8; const a = (-k.vy + Math.sqrt(k.vy * k.vy + 2 * g * (fl - y0))) / g; return a; }
function coinAt(k, a){ const g = 2200, x0 = MX + k.vx * .02, y0 = MY - 12 * PX - 30, fl = MY + 8 + (k.ph - .5) * 16, th = floorHit(k);
  if(a < th) return [x0 + k.vx * a, y0 + k.vy * a + .5 * g * a * a, 1];
  const b = a - th, vy2 = -(k.vy + g * th) * .38, x1 = x0 + k.vx * th, y = fl + vy2 * b + .5 * g * b * b, tb = -2 * vy2 / g;
  if(b < tb) return [x1 + k.vx * .5 * b, y, 1];
  const rest = b - tb; if(rest > 1.2) return null; return [x1 + k.vx * .5 * tb, fl, 1 - rest / 1.2]; }
})();
