// 2026-12-24 (package CHESTVID1): 09 · Celestial chest · a constellation (star orbs burst out and take their places; each line drawn between
// them climbs the rarity, the last one slowly; the shape is an owl) · a starfall.
(()=>{
const {ctx, W, H, E, seg, lerp, clamp} = L;
const PX = 8, CHX = 640, CHY = 704, T_STAR = .15, T_HIT = .85, T_OPEN = 1.8, T_ORBS = 1.85, T_LINES = 3.0, T_DONE = 7.62, T_FALL = 7.75, T_LIFT = 8.5;
// the owl: ear tufts, crown, eyes, wings, feet
const PTS = [[548, 92], [732, 92], [584, 160], [696, 160], [610, 205], [670, 205], [520, 290], [760, 290], [640, 372]];
const EDGES = [[0, 2], [2, 3], [3, 1], [2, 6], [6, 8], [3, 7], [7, 8], [4, 5]];
// when each line starts and how long it takes (the last one slow)
const LINE_T = EDGES.map((e, i)=> i < EDGES.length - 1 ? [T_LINES + i * .5, .3] : [T_LINES + i * .5 + .25, .85]);
const TIER_AT = [[0, 'common'], [2, 'uncommon'], [4, 'rare'], [6, 'epic'], [8, 'legendary']];
let bg, meteors = [];
const linesDone = t=> LINE_T.filter(([s, d])=> t >= s + d).length;
L.clip('celestial-stars', {n:9, chest:'Celestial chest', roll:'Constellation', win:'Starfall', dur:11.0, key:[1.15, 2.6, 5.2, 7.85, 10.2],
  init(){
    bg = L.bg('art/battlefields/msf.png', {y:.35, tint:'#4a5aa8', dark:.3});
    const r = L.rng(23); for(let i = 0; i < 46; i++) meteors.push({t0:T_FALL + r() * 2.6, x:300 + r() * 1300, y:-60 - r() * 200, len:120 + r() * 220, v:900 + r() * 700, big:r() < .12});
  },
  cues(){
    const c = [[T_STAR, 'whoosh', false], [T_HIT, 'mightyThud'], [T_HIT + .02, 'moonChime'], [1.3, 'chestRattle', 1], [1.55, 'chestRattle', 2], [T_OPEN, 'chestBurst', 3]];
    PTS.forEach((p, i)=> c.push([T_ORBS + .1 + i * .08 + .55, 'chime', i % 5]));
    LINE_T.forEach(([s, d], i)=>{ c.push([s, 'swiftZip']); c.push([s + d, 'chime', 2 + i]); });
    TIER_AT.slice(1).forEach(([n], j)=>{ const [s, d] = LINE_T[n - 1]; c.push([s + d + .02, 'packReveal', [3, 5, 8, 11][j]]); });
    c.push([LINE_T[7][0] + .1, 'rareRise', true], [T_DONE, 'leaderSlam'], [T_DONE + .1, 'moonChime']);
    meteors.forEach((m, i)=>{ if(i % 4 === 0) c.push([m.t0, 'swiftZip']); if(m.big) c.push([m.t0, 'whoosh', false]); });
    c.push([T_LIFT + .2, 'heroLevel'], [9.6, 'sparkle']);
    return c;
  },
  draw(t){
    const [sx, sy] = L.shake(t, T_HIT, .4, 12); ctx.translate(sx, sy);
    L.drawBg(bg);
    // the sky's own stars, twinkling
    const r = L.rng(5); for(let i = 0; i < 130; i++){ const x = r() * W, y = r() * 430, s = r() > .85 ? 4 : 2, ph = r() * 6; ctx.globalAlpha = .35 + .4 * Math.sin(t * (1 + ph * .3) + ph); ctx.fillStyle = '#dfe6ff'; ctx.fillRect(x, y, s, s); } ctx.globalAlpha = 1;
    L.vignette(.45);
    // a falling star lands and becomes the chest
    if(t < T_HIT + .05){ const k = E.in2(seg(t, T_STAR, T_HIT)), x = lerp(120, CHX, k), y = lerp(-40, CHY - 80, k); const g = ctx.createLinearGradient(x - 260, y - 300, x, y);
      g.addColorStop(0, 'rgba(255,246,200,0)'); g.addColorStop(1, 'rgba(255,246,200,.9)'); ctx.strokeStyle = g; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 260 * (.3 + k), y - 300 * (.3 + k)); ctx.lineTo(x, y); ctx.stroke(); L.glow(x, y, 70, '#fff6c8', .9, .4); }
    const st = L.chestBeat(t, {land:T_HIT, open:T_OPEN, px:PX, wobbles:2, dropH:0}), cy = CHY, appear = E.back(seg(t, T_HIT, T_HIT + .3), 2);
    if(t >= T_HIT){ if(st.open) L.glow(CHX, cy - 18 * PX, 220, '#fff3b0', .45, .25); st.sx *= appear; st.sy *= appear; L.drawChest('celestial', CHX, cy, PX, st);
      if(!st.open) for(let i = 0; i < 6; i++){ const a = Math.sin(t * 4 + i * 1.3); if(a > .6){ const x = CHX + (i - 2.5) * 3.5 * PX, y = cy - (4 + (i * 5) % 14) * PX; L.glow(x, y, 16, '#ffffff', a - .6, .4); } } }
    if(t >= T_HIT && t < T_HIT + .35){ L.flash('#fff6d8', .7 * (1 - (t - T_HIT) / .35)); L.ring(CHX, cy - 8 * PX, (t - T_HIT) * 900, 8, '#fff3b0', 1 - (t - T_HIT) / .35); }
    L.seam(CHX, cy, PX, '#fff3b0', st.open ? 0 : st.seam);
    if(st.burst >= 0 && st.burst < .8){ const k = st.burst / .8; L.glow(CHX, cy - 18 * PX, 360 * E.out3(k), '#fff6c8', 1 - k, .3); }
    // the orbs rise and take their places; lines join them
    const fade = 1 - seg(t, T_LIFT, T_LIFT + .6), done = t >= T_DONE;
    PTS.forEach(([px, py], i)=>{ const t0 = T_ORBS + .1 + i * .08, k = E.out3(seg(t, t0, t0 + .55)); if(k <= 0) return;
      const sx0 = CHX + (i - 4) * 14, sy0 = cy - 17 * PX, x = lerp(sx0, px, k), y = lerp(sy0, py, k) - Math.sin(k * Math.PI) * 60;
      if(k < 1){ ctx.strokeStyle = 'rgba(255,246,200,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(lerp(sx0, px, Math.max(0, k - .15)), lerp(sy0, py, Math.max(0, k - .15))); ctx.lineTo(x, y); ctx.stroke(); }
      const big = i === 4 || i === 5, tw = .8 + .2 * Math.sin(t * 5 + i);
      L.glow(x, y, (big ? 46 : 34) * tw * (done ? 1.5 : 1), done ? '#ffe9a0' : '#cfdcff', fade * .9, .45);
      ctx.fillStyle = '#ffffff'; ctx.globalAlpha = fade; ctx.fillRect(x - 3, y - 3, 6, 6); ctx.globalAlpha = 1; });
    EDGES.forEach(([a, b], i)=>{ const [s, d] = LINE_T[i], k = seg(t, s, s + d); if(k <= 0) return; const [ax, ay] = PTS[a], [bx, by] = PTS[b], ex = lerp(ax, bx, k), ey = lerp(ay, by, k);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = fade; ctx.lineCap = 'round'; ctx.strokeStyle = done ? 'rgba(255,220,120,.55)' : 'rgba(170,190,255,.4)'; ctx.lineWidth = done ? 12 : 9; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = done ? '#fff0b0' : '#e8eeff'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); if(k < 1) L.glow(ex, ey, 40, '#ffffff', fade, .5); });
    // the rarity the constellation has reached
    if(t > T_LINES - .2 && fade > 0){ const n = linesDone(t); let tier = 'common'; TIER_AT.forEach(([m, r2])=>{ if(n >= m) tier = r2; });
      const bump = Math.max(...TIER_AT.map(([m])=> m ? L.bump(t, LINE_T[m - 1][0] + LINE_T[m - 1][1], LINE_T[m - 1][0] + LINE_T[m - 1][1] + .3) : 0));
      ctx.save(); ctx.globalAlpha = fade * clamp((t - T_LINES + .2) * 4); ctx.fillStyle = 'rgba(8,10,30,.75)'; L.rr(ctx, 640 - 150, 452, 300, 58, 16); ctx.fill(); ctx.strokeStyle = L.rc(tier); ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
      const al = fade * clamp((t - T_LINES + .2) * 4), stars = Math.min(5, 1 + TIER_AT.filter(([m])=> m && n >= m).length);
      for(let i = 0; i < 5; i++) L.drawSpr(L.spr('cstar', L.PX.star, {w:'#ffffff', y:'#ffd04a'}), 520 + i * 22, 481, 4, {alpha:al * (i < stars ? 1 : .2)});
      L.text(L.rl(tier), 700, 481, {size:32, color:L.rc(tier), alpha:al, scale:1 + .15 * bump, lw:5}); }
    // the starfall: meteors across the sky, then the owl comes down from its stars
    if(t >= T_DONE){ const k = t - T_DONE; L.flash('#fff6d8', .45 * (1 - k / .3)); L.glow(640, 240, 420, '#ffe9a0', .4 * (1 - seg(t, T_DONE, T_DONE + 1.5)), 0); }
    meteors.forEach(m=>{ const a = t - m.t0; if(a < 0 || a > 1.6) return; const x = m.x - m.v * a * .78, y = m.y + m.v * a * .62, len = m.len * (m.big ? 1.8 : 1);
      const g = ctx.createLinearGradient(x + len * .78, y - len * .62, x, y); g.addColorStop(0, 'rgba(255,246,220,0)'); g.addColorStop(1, 'rgba(255,246,220,.95)');
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = g; ctx.lineWidth = m.big ? 9 : 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + len * .78, y - len * .62); ctx.lineTo(x, y); ctx.stroke(); ctx.restore();
      L.glow(x, y, m.big ? 60 : 24, m.big ? '#ffb070' : '#fff6dc', .9, .5); });
    if(t >= T_LIFT){ const k = E.out3(seg(t, T_LIFT, T_LIFT + .7)), y = lerp(230, 300, k);
      L.rays(640, y, 560, '#ffe9a0', .3 * k, t * .2, 24);
      L.drawCard('starfall-owl', 640, y + Math.sin(t * 2) * 4 * k, lerp(40, 250, k), {glow:1, alpha:clamp(k * 2), sheen:seg(t, T_LIFT + .6, T_LIFT + 1.3)});
      L.banner('Legendary', 'Starfall Owl', 'legendary', 640, 600, seg(t, T_LIFT + .4, T_LIFT + 1.1)); }
  },
});
})();
