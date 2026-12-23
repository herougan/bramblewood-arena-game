// 2026-12-24 (package CHESTVID1): D6 · dopamine: the set-complete slam. An album page, five of six otters in; the sixth flies in, hovers over its
// slot, slams down; a light runs round the page, the cards flash in a wave, "SET COMPLETE" is stamped on and the set's medal drops in.
// Where: the Codex album, when a family or a map's set is complete.
(()=>{
const {ctx, W, H, E, seg, lerp, clamp} = L;
const SET = ['otter-kit', 'otter-paddler', 'otter-riverguard', 'otter-shieldback', 'otter-centurion', 'otter-royal-guard'];
const PX0 = 230, PY0 = 70, PW = 820, PH = 590, CW = 150, T_IN = .6, T_HOVER = 1.5, T_SLAM = 2.0, T_RUN = 2.35, T_WAVE = 2.7, T_STAMP = 3.55, T_MEDAL = 4.0;
let bg;
const slot = i=> [PX0 + 190 + (i % 3) * 220, PY0 + 190 + Math.floor(i / 3) * 250];
const perim = k=>{ const L2 = 2 * (PW + PH); let d = (k % 1) * L2; if(d < PW) return [PX0 + d, PY0]; d -= PW; if(d < PH) return [PX0 + PW, PY0 + d]; d -= PH; if(d < PW) return [PX0 + PW - d, PY0 + PH]; d -= PW; return [PX0, PY0 + PH - d]; };
L.clip('set-slam', {n:'D6', chest:'Dopamine', roll:'Set complete slam', win:'Where: the Codex album', dur:7.0, key:[1.7, 2.1, 2.9, 3.7, 5.6],
  init(){ bg = L.bg('art/battlefields/mr.png', {y:.5, dark:.55}); },
  cues(){ const c = [[T_IN, 'whoosh', true], [T_HOVER, 'rareRise', false], [T_SLAM, 'slam'], [T_SLAM + .02, 'woodKnock'], [T_RUN, 'swiftZip']];
    SET.forEach((s, i)=> c.push([T_WAVE + i * .1, 'chime', i + 2])); c.push([T_STAMP, 'slam'], [T_STAMP + .02, 'leaderSlam'], [T_STAMP + .05, 'fanfare'], [T_MEDAL, 'crownTaDa'], [T_MEDAL + .3, 'achievement'], [5.6, 'sparkle']); return c; },
  draw(t){
    const [sx, sy] = L.shake(t, T_SLAM, .3, 12), [s2x, s2y] = L.shake(t, T_STAMP, .35, 14); ctx.translate(sx + s2x, sy + s2y);
    L.drawBg(bg); L.vignette(.5);
    // the page
    ctx.fillStyle = '#2b1709'; L.rr(ctx, PX0 - 14, PY0 - 14, PW + 28, PH + 28, 26); ctx.fill();
    const pg = ctx.createLinearGradient(0, PY0, 0, PY0 + PH); pg.addColorStop(0, '#f5ecd6'); pg.addColorStop(1, '#e0d0ac'); ctx.fillStyle = pg; L.rr(ctx, PX0, PY0, PW, PH, 16); ctx.fill();
    L.text('Riverbank Otters', PX0 + PW / 2, PY0 + 44, {size:40, color:'#2b1709', stroke:'#f5ecd6', lw:4, shadow:false});
    L.text(`${t >= T_SLAM ? 6 : 5} / 6`, PX0 + PW - 70, PY0 + 44, {size:30, color:t >= T_SLAM ? '#2f8a4a' : '#8a6a4a', stroke:'#f5ecd6', lw:4, shadow:false, scale:1 + .3 * L.bump(t, T_SLAM, T_SLAM + .3)});
    // the light running round the page once the set is whole
    if(t >= T_RUN){ const k = E.inOut(seg(t, T_RUN, T_RUN + .7)); ctx.save(); ctx.strokeStyle = '#ffd04a'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); for(let j = 0; j <= 60; j++){ const [x, y] = perim(k * j / 60); j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore();
      const [hx, hy] = perim(k); if(k < 1) L.glow(hx, hy, 70, '#ffe9a0', 1, .5); else L.glow(PX0 + PW / 2, PY0 + PH / 2, 600, '#ffd04a', .25 * (1 - seg(t, T_RUN + .7, T_RUN + 2)), 0); }
    // the slots and cards; a wave of flashes once whole
    SET.forEach((id, i)=>{ const [x, y] = slot(i), wave = L.bump(t, T_WAVE + i * .1, T_WAVE + i * .1 + .3);
      ctx.save(); ctx.setLineDash([10, 8]); ctx.strokeStyle = '#b8a07a'; ctx.lineWidth = 4; L.rr(ctx, x - CW * .55, y - CW * .73, CW * 1.1, CW * 1.46, 14); ctx.stroke(); ctx.restore();
      if(i < 5) L.drawCard(id, x, y - 12 * wave, CW * (1 + .08 * wave), {lift:.6, glow:wave * .8, sheen:wave > 0 ? seg(t, T_WAVE + i * .1, T_WAVE + i * .1 + .4) : null});
      else if(t < T_IN) L.text('?', x, y, {size:70, color:'#c8b48a', stroke:false, shadow:false}); });
    // the sixth: flies in, hovers, slams
    { const [x, y] = slot(5), i = 5, wave = L.bump(t, T_WAVE + i * .1, T_WAVE + i * .1 + .3);
      if(t >= T_IN){ let cx = x, cy = y, rot = 0, sc = 1, lift = .6;
        if(t < T_HOVER){ const k = E.out3(seg(t, T_IN, T_HOVER)); cx = lerp(1250, x, k); cy = lerp(760, y - 90, k); rot = (1 - k) * 4; sc = lerp(.6, 1.2, k); }
        else if(t < T_SLAM){ const k = seg(t, T_HOVER, T_SLAM); cx = x; cy = y - 90 - 10 * Math.sin(k * Math.PI) + 6 * Math.sin(t * 18) * k; sc = 1.2; lift = 3; L.glow(cx, cy, 160, '#14b8a6', .5, .1); }
        else { const k = seg(t, T_SLAM, T_SLAM + .25); sc = lerp(1, 1, k); }
        const sq = t >= T_SLAM ? L.bump(t, T_SLAM, T_SLAM + .22) : 0;
        L.drawCard(SET[5], cx, cy - 12 * wave, CW * sc * (1 + .08 * wave), {rot, lift, sx:1 + .22 * sq, sy:1 - .18 * sq, glow:wave * .8 + (t >= T_SLAM ? .6 * (1 - seg(t, T_SLAM, T_SLAM + .6)) : 0), sheen:wave > 0 ? seg(t, T_WAVE + .5, T_WAVE + .9) : null});
        if(t >= T_SLAM && t < T_SLAM + .5){ const k = (t - T_SLAM) / .5; L.ring(x, y + CW * .6, 40 + k * 220, 8 * (1 - k) + 2, '#ffffff', 1 - k);
          L.burst({seed:3, n:18, t0:T_SLAM, x, y:y + CW * .68, spd:[150, 400], ang:[Math.PI * .9, Math.PI * 2.1], life:[.3, .5], drag:5}, t, (bx, by, kk)=>{ ctx.globalAlpha = .6 * (1 - kk); ctx.fillStyle = '#b8a07a'; ctx.fillRect(bx - 5, by - 5, 10, 10); ctx.globalAlpha = 1; }); } } }
    // the stamp
    if(t >= T_STAMP){ const k = t - T_STAMP, sc = lerp(2.6, 1, E.in2(clamp(k / .12))), land = k >= .12;
      ctx.save(); ctx.translate(640, 380); ctx.rotate(-.18); ctx.scale(sc, sc); ctx.globalAlpha = land ? .92 : .6;
      ctx.strokeStyle = '#c0303a'; ctx.lineWidth = 10; L.rr(ctx, -320, -70, 640, 140, 18); ctx.stroke(); ctx.lineWidth = 4; L.rr(ctx, -300, -52, 600, 104, 12); ctx.stroke(); ctx.restore();
      L.text('SET COMPLETE', 640, 380, {size:64, color:'#c0303a', stroke:false, shadow:false, rot:-.18, scale:sc, alpha:land ? .95 : .6});
      if(land){ const r = L.rng(9); for(let i = 0; i < 16; i++){ const a = r() * 6.28, d = 300 + r() * 80, z = 6 + r() * 12; ctx.globalAlpha = .8 * clamp(k * 10); ctx.fillStyle = '#c0303a'; ctx.beginPath(); ctx.arc(640 + Math.cos(a) * d, 380 + Math.sin(a) * d * .5, z, 0, Math.PI * 2); ctx.fill(); } ctx.globalAlpha = 1; }
      if(k < .2 && land) L.flash('#fff', .25 * (1 - k / .2)); }
    // the set's medal drops in by the title
    if(t >= T_MEDAL){ const k = E.bounce(seg(t, T_MEDAL, T_MEDAL + .6)), x = PX0 + 90, y = lerp(-60, PY0 + 44, k);
      L.glow(x, y, 90, '#ffd04a', .5, .2); ctx.fillStyle = '#b8801a'; ctx.beginPath(); ctx.arc(x, y, 44, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#ffd04a'; ctx.beginPath(); ctx.arc(x, y, 36, 0, Math.PI * 2); ctx.fill();
      ctx.drawImage(L.e('otter'), x - 28, y - 28, 56, 56); L.sparks({seed:7, n:24, t0:T_MEDAL + .25, x, y, spd:[200, 500], life:[.4, .8], colors:['#fff6c8', '#ffd04a'], size:8, g:500}, t); }
  },
});
})();
