// 2026-12-24 (package CHESTVID1): 12 · Wooden chest · a card fan (three cards fan out face-down and turn one by one; the last trembles while
// its edges leak a climbing colour) · a shockwave with hit-stop (the moment it turns, time stops for an impact frame, then a ring blows the scene out).
(()=>{
const {ctx, W, H, E, seg, lerp, clamp} = L;
const PX = 7, CHX = 640, CHY = 708, CW = 190;
const T_LAND = .7, T_OPEN = 1.45, T_FAN = 1.55, FLIP = [2.55, 3.25], T_TENSE = 3.85, LEAK = [[4.15, 'rare'], [4.65, 'epic'], [5.15, 'mythic']], T_HIT = 5.7, STOP = .22, T_LIFT = T_HIT + .75;
const FAN = [['pika-hoarder', 450, 336, -.2], ['pack-mule', 640, 304, 0], ['unicorn', 830, 336, .2]];
let bg;
// hit-stop: the scene's clock stops for STOP seconds at the hit
const tw = t=> t < T_HIT ? t : t < T_HIT + STOP ? T_HIT : t - STOP;
L.clip('wood-fan', {n:12, chest:'Wooden chest', roll:'Card fan flip', win:'Shockwave + hit-stop', dur:9.8, key:[.9, 2.9, 5.0, 5.72, 8.2],
  init(){ bg = L.bg('art/battlefields/mdg.png', {y:.45, dark:.12}); },
  cues(){
    const c = [[.1, 'whoosh', false], [T_LAND, 'chestThud'], [1.1, 'chestRattle', 0], [T_OPEN, 'chestBurst', 1]];
    FAN.forEach((f, i)=> c.push([T_FAN + i * .1, 'swiftZip']));
    c.push([FLIP[0], 'clack', 0], [FLIP[0] + .1, 'packReveal', 1], [FLIP[1], 'clack', 1], [FLIP[1] + .1, 'packReveal', 3]);
    c.push([T_TENSE, 'chestRattle', 1]); LEAK.forEach(([t], i)=>{ c.push([t, 'rareRise', i === 2]); }); c.push([5.25, 'heartbeat']);
    // the hit: silence for the stop, then the slam
    c.push([T_HIT, 'slam'], [T_HIT + STOP, 'boom', 0], [T_HIT + STOP, 'leaderSlam'], [T_HIT + STOP + .05, 'packReveal', 12], [T_HIT + STOP + .1, 'leafSwirl'], [T_LIFT + .3, 'heroLevel']);
    return c;
  },
  draw(t){
    const s = tw(t), hit = t >= T_HIT, frozen = hit && t < T_HIT + STOP;
    const [sx, sy] = L.shake(t, T_LAND, .3, 8), [hx, hy] = L.shake(t, T_HIT + STOP, .7, 28);
    ctx.translate(sx + hx, sy + hy);
    // a punch-in on the hit
    const punch = 1 + .08 * L.bump(t, T_HIT, T_HIT + STOP + .35); ctx.translate(640, 330); ctx.scale(punch, punch); ctx.translate(-640, -330);
    L.drawBg(bg); L.vignette(.35);
    // autumn leaves drifting, blown outward by the ring
    const blow = hit ? E.out3(seg(t, T_HIT + STOP, T_HIT + STOP + .9)) : 0;
    L.field({seed:6, n:28, per:[6, 11]}, s, (x, k, i, r1)=>{ let y = lerp(-30, 760, k), xx = x + Math.sin(s * (.8 + r1) + i) * 40; const dx = xx - 640, dy = y - 330, d = Math.hypot(dx, dy) || 1; xx += dx / d * 900 * blow; y += dy / d * 900 * blow;
      L.drawSpr(L.spr('aleaf' + (i % 3), L.PX.leaf, [{l:'#c2410c', L:'#f97316'}, {l:'#b8801a', L:'#facc15'}, {l:'#8a2a12', L:'#dc2626'}][i % 3]), xx, y, 5, {rot:s * (1 + r1) + i}); });
    // the chest
    const st = L.chestBeat(s, {land:T_LAND, open:T_OPEN, px:PX, t0:.1, wobbles:1});
    if(st.open) L.glow(CHX, CHY - 18 * PX, 180, '#f0cf94', .4, .25);
    L.drawChest('wood', CHX, CHY + st.dy, PX, st); L.seam(CHX, CHY + st.dy, PX, '#f0cf94', st.open ? 0 : st.seam); L.dust(s, T_LAND, CHX, CHY, PX, '#c8a878');
    if(st.burst >= 0 && st.burst < .6){ const k = st.burst / .6; L.glow(CHX, CHY - 18 * PX, 300 * E.out3(k), '#fff0c8', 1 - k, .3); }
    // the fan
    const tense = seg(s, T_TENSE, T_HIT); let leak = null; LEAK.forEach(([lt, tier])=>{ if(s >= lt) leak = tier; });
    FAN.forEach(([id, fx, fy, rot], i)=>{ const k = E.out3(seg(s, T_FAN + i * .1, T_FAN + i * .1 + .45)); if(k <= 0) return;
      let x = lerp(CHX, fx, k), y = lerp(CHY - 18 * PX, fy, k) - Math.sin(k * Math.PI) * 80, r = rot * k + (1 - k) * 3, w = CW * lerp(.3, 1, k), flip = 0;
      if(i < 2) flip = E.inOut(seg(s, FLIP[i], FLIP[i] + .22));
      else { flip = hit ? 1 : 0; const tr = Math.sin(t * 50) * 4 * tense; x += tr; y -= 26 * E.out2(tense); r = rot * (1 - tense); w *= 1 + .08 * tense; }
      if(hit && i < 2){ const b = E.out2(seg(t, T_HIT + STOP, T_HIT + STOP + .8)); x += (i ? 1 : -1) * 900 * b * (i ? .3 : 1); y += -200 * b + 900 * b * b; r += (i ? 1 : -1) * 6 * b; if(i === 1){ x += 700 * b; } }
      if(hit && i === 2){ const k2 = E.out3(seg(t, T_HIT + STOP, T_LIFT + .4)); x = lerp(fx, 640, k2); y = lerp(fy - 26, 300, k2); r = 0; w = lerp(CW * 1.08, 250, k2); }
      if(i === 2 && leak && !hit){ const c = L.rglow(leak), pulse = Math.max(...LEAK.map(([lt])=> L.bump(s, lt, lt + .3))); L.glow(x, y, w * (.9 + .5 * pulse + .3 * tense), c, .55 + .35 * pulse, .1);
        ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = c; ctx.lineWidth = 6 + 8 * pulse; ctx.globalAlpha = .7; L.rr(ctx, -w / 2, -w * .68, w, w * 1.36, w * .083); ctx.stroke(); ctx.restore(); }
      if(hit && i === 2 && !frozen) L.rays(x, y, 700, '#ff6a6a', .4, t * .3, 18);
      L.drawCard(id, x, y, w, {flip, rot:r, glow:hit && i === 2 && !frozen ? 1 : 0, sheen:hit && i === 2 ? seg(t, T_LIFT + .4, T_LIFT + 1.1) : null});
      if(i < 2 && flip >= 1 && s < FLIP[i] + .5) L.ring(x, y, 60 + (s - FLIP[i] - .22) * 300, 5, L.rglow(L.CARDS[id][1]), 1 - (s - FLIP[i] - .22) / .28); });
    if(s > T_TENSE + .3 && !hit) L.text('!', 830, 140, {size:70, color:'#ffe066', scale:1 + .15 * Math.sin(t * 14), alpha:tense * 2});
    // the hit: an impact frame (black with white silhouettes), an inverted frame, then the ring
    if(frozen){ const k = t - T_HIT;
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      if(k < .08){ ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#fff'; ctx.save(); ctx.translate(830, 310); ctx.rotate(0); L.rr(ctx, -CW * .55, -CW * .74, CW * 1.1, CW * 1.48, 16); ctx.fill(); ctx.restore();
        ctx.strokeStyle = '#fff'; for(let i = 0; i < 40; i++){ const a = i / 40 * Math.PI * 2 + L.hash(i) * .1, r0 = 170 + L.hash(i + 7) * 60; ctx.lineWidth = 3 + L.hash(i + 3) * 9; ctx.beginPath(); ctx.moveTo(830 + Math.cos(a) * r0, 310 + Math.sin(a) * r0); ctx.lineTo(830 + Math.cos(a) * 1500, 310 + Math.sin(a) * 1500); ctx.stroke(); } }
      else if(k < .15){ ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); }
      else { ctx.fillStyle = '#fff'; ctx.globalAlpha = .85; ctx.fillRect(0, 0, W, H); }
      ctx.restore(); }
    if(hit && !frozen){ const k = t - T_HIT - STOP;
      [[0, 1], [.09, .6]].forEach(([d, a])=>{ const kk = seg(k, d, d + .55); if(kk <= 0 || kk >= 1) return; const r = 40 + 1100 * E.out2(kk);
        L.ring(830 - (830 - 640) * kk, 310, r, 40 * (1 - kk) + 4, '#ffffff', a * (1 - kk)); ctx.save(); ctx.globalAlpha = .35 * a * (1 - kk); ctx.strokeStyle = '#000'; ctx.lineWidth = 12 * (1 - kk) + 2; ctx.beginPath(); ctx.arc(830 - (830 - 640) * kk, 310, Math.max(1, r - 30), 0, Math.PI * 2); ctx.stroke(); ctx.restore(); });
      if(k < 1) L.sparks({seed:19, n:70, t0:T_HIT + STOP, x:830, y:310, spd:[600, 1500], life:[.5, 1], colors:['#ffffff', '#ff6a6a', '#ffd04a'], size:11, g:600}, t);
      L.burst({seed:20, n:26, t0:T_HIT + STOP, x:640, y:CHY, spd:[300, 700], ang:[Math.PI * 1.05, Math.PI * 1.95], life:[.6, 1.1], drag:3, g:200, w:500}, t, (x, y, kk, i, r1)=>{ ctx.globalAlpha = .5 * (1 - kk); ctx.fillStyle = '#d8c4a0'; const z = 10 + r1 * 14; ctx.fillRect(x, y, z, z); ctx.globalAlpha = 1; }); }
    if(t >= T_LIFT) L.banner('Mythic', 'Unicorn', 'mythic', 640, 600, seg(t, T_LIFT, T_LIFT + .7));
  },
});
})();
