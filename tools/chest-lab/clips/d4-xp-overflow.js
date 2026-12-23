// 2026-12-24 (package CHESTVID1): D4 · dopamine: the XP bar overflows. XP pours in, the bar fills, hits the end and spills over as a fountain
// of light; the level badge flips; the bar refills with what was left; a second helping overflows again, bigger. Where: the results' XP bar and
// the Forge's card level bar.
(()=>{
const {ctx, W, H, E, seg, lerp, clamp} = L;
const BX = 380, BY = 380, BW = 640, BH = 36, LX = 300, LY = 398;
// [time, level, fill 0..1 at that time]: the bar's keyframes
const KEYS = [[0, 11, .62], [.9, 11, .62], [1.55, 11, 1], [1.62, 12, 0], [2.25, 12, .3], [3.1, 12, .3], [3.6, 12, 1], [3.67, 13, 0], [4.5, 13, .55]];
const OVER = [1.55, 3.6], GAIN = [[.55, '+620 XP'], [2.75, '+1,450 XP']];
let bg;
const barAt = t=>{ for(let i = 1; i < KEYS.length; i++) if(t < KEYS[i][0]){ const [t0, l0, f0] = KEYS[i - 1], [t1, l1, f1] = KEYS[i]; return [l0, l0 === l1 ? lerp(f0, f1, E.inOut(seg(t, t0, t1))) : f0]; } const k = KEYS[KEYS.length - 1]; return [k[1], k[2]]; };
L.clip('xp-overflow', {n:'D4', chest:'Dopamine', roll:'XP bar overflow fountain', win:'Where: results XP bar, the Forge', dur:7.0, key:[1.2, 1.75, 2.6, 3.8, 5.6],
  init(){ bg = L.bg('art/battlefields/mq.png', {y:.5, dark:.5}); },
  cues(){ const c = []; GAIN.forEach(([t])=>{ c.push([t, 'whoosh', true]); c.push([t + .3, 'countTick', 8]); });
    OVER.forEach((t, i)=>{ c.push([t, 'boom', 2]); c.push([t + .02, 'heroLevel']); c.push([t + .05, 'unlockChime']); for(let j = 0; j < 8; j++) c.push([t + .1 + j * .09, 'coin', j % 5]); });
    c.push([OVER[1] + .6, 'fanfare'], [5.2, 'sparkle']); return c; },
  draw(t){
    const [sx, sy] = L.shake(t, OVER[0], .35, 10), [s2x, s2y] = L.shake(t, OVER[1], .5, 16); ctx.translate(sx + s2x, sy + s2y);
    L.drawBg(bg); L.vignette(.5);
    const [lvl, fill] = barAt(t);
    // the panel and the bar
    ctx.fillStyle = 'rgba(16,9,4,.85)'; L.rr(ctx, 180, 290, 920, 210, 26); ctx.fill(); ctx.strokeStyle = '#8fd060'; ctx.lineWidth = 4; ctx.stroke();
    L.text('Account level', 640, 330, {size:30, color:'#f5ecd6'});
    ctx.fillStyle = '#1a0d05'; L.rr(ctx, BX - 6, BY - 6, BW + 12, BH + 12, 14); ctx.fill();
    const g = ctx.createLinearGradient(BX, 0, BX + BW, 0); g.addColorStop(0, '#3fb950'); g.addColorStop(1, '#b8f08a'); ctx.fillStyle = g; if(fill > .01){ L.rr(ctx, BX, BY, BW * fill, BH, 10); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,.3)'; if(fill > .01) ctx.fillRect(BX + 6, BY + 5, BW * fill - 12, 7);
    const pour = GAIN.some(([g0])=> t > g0 + .25 && t < g0 + 1.05); if(pour && fill < 1) L.glow(BX + BW * fill, BY + BH / 2, 60, '#d8ffb0', .8, .4);
    const need = lvl === 11 ? 1500 : lvl === 12 ? 1600 : 1700; L.text(`${Math.round(need * fill).toLocaleString('en-US')} / ${need.toLocaleString('en-US')} XP`, BX + BW / 2, BY + 78, {size:26, color:'#cfe8c0'});
    // the badge: flips over to the new level
    const flips = OVER.map(o=> seg(t, o, o + .3)), fk = Math.max(...flips.map((f, i)=> t >= OVER[i] && t < OVER[i] + .3 ? f : 0)), scx = Math.abs(Math.cos(fk * Math.PI));
    const big = Math.max(...OVER.map(o=> L.bump(t, o, o + .5)));
    L.glow(LX, LY, 90 + 120 * big, '#b8f08a', .3 + .5 * big, .2);
    ctx.save(); ctx.translate(LX, LY); ctx.scale(Math.max(.03, scx) * (1 + .25 * big), 1 + .25 * big); ctx.fillStyle = '#1a0d05'; ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.fill();
    const bgc = ctx.createRadialGradient(0, -20, 6, 0, 0, 60); bgc.addColorStop(0, '#b8f08a'); bgc.addColorStop(1, '#2e6a2a'); ctx.fillStyle = bgc; ctx.beginPath(); ctx.arc(0, 0, 55, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    L.text(String(fk < .5 && t >= OVER[0] && t < OVER[0] + .3 ? 11 : fk < .5 && t >= OVER[1] && t < OVER[1] + .3 ? 12 : lvl), LX, LY, {size:58, color:'#ffffff', scale:Math.max(.03, scx) * (1 + .25 * big), lw:8});
    // XP pouring in: a chip flies into the bar
    GAIN.forEach(([g0, label])=>{ const k = seg(t, g0, g0 + .35), out = seg(t, g0 + .35, g0 + 1.1); if(k <= 0 || out >= 1) return; L.text(label, lerp(640, BX + BW * barAt(g0 + .35)[1], E.out3(k)), lerp(620, BY + 18, E.out3(k)) - 40 * out, {size:44, color:'#d8ffb0', alpha:1 - out, scale:lerp(1.3, 1, k) * (1 - .4 * out)}); });
    // the overflow: light spills off the bar's end in a fountain, then rains down
    OVER.forEach((o, i)=>{ if(t < o) return; const k = t - o, power = i ? 1.5 : 1; if(k < .25) L.flash('#efffe0', .45 * (1 - k / .25));
      L.ring(BX + BW, BY + BH / 2, 20 + k * 600 * power, 10 * (1 - clamp(k / .6)) + 2, '#d8ffb0', 1 - clamp(k / .6));
      L.burst({seed:60 + i, n:Math.round(150 * power), t0:o, x:BX + BW, y:BY, spd:[550, 1050 * power], ang:[Math.PI * 1.22, Math.PI * 1.78], life:[1.4, 2.2], stagger:.65, drag:.3, g:1300}, t, (x, y, kk, j, r1, r2)=>{
        const yy = Math.min(y, 690 - r2 * 20), z = 8 + r1 * 10, a = clamp((1 - kk) * 2.5); if(j % 4 === 0) L.glow(x, yy, 26, '#d8ffb0', .5 * a, .3); ctx.globalAlpha = a; ctx.fillStyle = j % 3 ? '#b8f08a' : (j % 2 ? '#ffffff' : '#ffd04a'); ctx.fillRect(x - z / 2, yy - z / 2, z, z); ctx.globalAlpha = 1; });
      L.text(i ? 'LEVEL UP x2!' : 'LEVEL UP!', 640, 200, {size:i ? 78 : 64, color:i ? '#ffd04a' : '#d8ffb0', scale:lerp(2, 1, E.back(clamp(k * 4), 2.6)), alpha:clamp(k * 8) * (i ? 1 : 1 - seg(t, OVER[1] - .3, OVER[1])), rot:-.04, shine:true}); });
  },
});
})();
