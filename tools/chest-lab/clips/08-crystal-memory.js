// 2026-12-24 (package CHESTVID1): 08 · Crystal chest · a memory board (twelve crystal tiles; pairs flip, matches stay; the last pair is the
// Legendary, its second tile turns slowly) · a foil shimmer sweep.
(()=>{
const {ctx, W, H, E, seg, lerp, clamp} = L;
const PX = 9, CHX = 200, CHY = 690, BX = 790, BY = 316, TW2 = 118, TH2 = 146, GX2 = 16, GY2 = 14;
const T_FORM = 1.0, T_OPEN = 1.65, T_DEAL = 1.85, T_MATCH = 8.15, T_LIFT = 8.55;
const TILES = ['leaf', 'dust', 'cathedral-eagle', 'gem', 'key', 'coin', 'gem', 'cathedral-eagle', 'leaf', 'key', 'dust', 'coin'];
// turns: [first tile, second tile, start]; a match stays up
const TURNS = [[0, 5, 2.55], [3, 8, 3.17], [0, 8, 3.79], [1, 10, 4.41], [5, 11, 5.03], [3, 6, 5.65], [4, 9, 6.27], [2, 7, 6.95]];
let bg;
const tileXY = i=> [BX + (i % 4 - 1.5) * (TW2 + GX2), BY + (Math.floor(i / 4) - 1) * (TH2 + GY2)];
// a tile's face (0 down .. 1 up) at t
function face(i, t){
  let f = 0;
  TURNS.forEach(([a, b, s], j)=>{ if(i !== a && i !== b) return; const match = TILES[a] === TILES[b], last = j === TURNS.length - 1, up = i === a ? s : (last ? s + .65 : s + .18), dur = last && i === b ? .5 : .16;
    const k = seg(t, up, up + dur); if(match) f = Math.max(f, k); else { const down = s + .62 - .1; f = Math.max(f, k * (1 - seg(t, down, down + .14))); } });
  return f; }
const matchedAt = i=>{ for(const [a, b, s] of TURNS){ if((i === a || i === b) && TILES[a] === TILES[b]) return s + .36; } return 99; };
L.clip('crystal-memory', {n:8, chest:'Crystal chest', roll:'Memory board', win:'Foil shimmer sweep', dur:11.2, key:[.75, 3.4, 6.2, 7.75, 9.45],
  init(){ bg = L.bg('art/battlefields/mn.png', {y:.45, dark:.3}); },
  cues(){
    const c = [];
    for(let i = 0; i < 10; i++) c.push([.15 + i * .08, 'tick', i / 10]);
    c.push([T_FORM, 'shimmerBounce'], [T_FORM + .02, 'chestThud'], [1.3, 'chestRattle', 2], [T_OPEN, 'chestBurst', 3], [T_OPEN + .1, 'sparkle']);
    for(let i = 0; i < 12; i++) c.push([T_DEAL + i * .045, 'tokenTock']);
    TURNS.forEach(([a, b, s], j)=>{ const last = j === TURNS.length - 1; c.push([s, 'clack', 1]); c.push([last ? s + .65 : s + .18, 'clack', 2]);
      if(TILES[a] === TILES[b] && !last) c.push([s + .36, 'chime', j + 2]); else if(!last) c.push([s + .5, 'tokenTock']); });
    c.push([TURNS[7][2] + .1, 'rareRise', true], [TURNS[7][2] + .25, 'heartbeat'], [T_MATCH, 'leaderSlam'], [T_MATCH + .05, 'packReveal', 11], [T_LIFT + .25, 'shimmerBounce'], [T_LIFT + .55, 'sparkle'], [T_LIFT + .3, 'fanfare'], [9.6, 'shimmerBounce'], [10.3, 'sparkle']);
    return c;
  },
  draw(t){
    const [sx, sy] = L.shake(t, T_MATCH, .4, 12); ctx.translate(sx, sy);
    L.drawBg(bg); L.vignette(.5);
    // shards fly together into the chest
    const st = L.chestBeat(t, {land:T_FORM, open:T_OPEN, px:PX, dropH:0}), cy = CHY;
    if(t < T_FORM){ const r = L.rng(14); for(let i = 0; i < 26; i++){ const sx0 = CHX + (r() - .5) * 900, sy0 = cy - 600 + r() * 300, ex = CHX + (r() - .5) * 20 * PX, ey = cy - r() * 18 * PX, rot = r() * 6, tj = .1 + r() * .5;
      const k = E.in3(seg(t, tj, T_FORM)), x = lerp(sx0, ex, k), y = lerp(sy0, ey, k); ctx.save(); ctx.translate(x, y); ctx.rotate(rot * (1 - k) + t * 3);
      ctx.fillStyle = i % 3 ? '#9a78ea' : '#e2d4ff'; ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(10, 10); ctx.lineTo(-10, 8); ctx.closePath(); ctx.fill(); ctx.restore(); L.glow(x, y, 26, '#c4acff', .4 * k, 0); } }
    else { if(st.open) L.glow(CHX, cy - 18 * PX, 220, '#c4acff', .5, .25); L.drawChest('crystal', CHX, cy, PX, st);
      // crystal spikes on the lid
      if(!st.open) [[-6, 4, -.25], [0, 6, 0], [6, 3.5, .3]].forEach(([dx, hgt, rot])=>{ ctx.save(); ctx.translate(CHX + dx * PX, cy - 20 * PX + (st.lift || 0) * -1); ctx.rotate(rot); ctx.fillStyle = '#160c2c'; ctx.beginPath(); ctx.moveTo(-1.6 * PX, 0); ctx.lineTo(0, -hgt * PX); ctx.lineTo(1.6 * PX, 0); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#c4acff'; ctx.beginPath(); ctx.moveTo(-1 * PX, 0); ctx.lineTo(0, -hgt * PX + PX); ctx.lineTo(1 * PX, 0); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.fillRect(-.3 * PX, -hgt * PX * .6, .5 * PX, hgt * PX * .4); ctx.restore(); }); }
    if(t >= T_FORM && t < T_FORM + .3) L.flash('#efe6ff', .6 * (1 - (t - T_FORM) / .3));
    if(st.burst >= 0 && st.burst < .9){ const k = st.burst / .9; ['#ff4d6d', '#ffd166', '#06d6a0', '#4cc9f0', '#b388ff'].forEach((c, i)=> L.rays(CHX, cy - 18 * PX, 520 * E.out3(k), c, .35 * (1 - k), t * .5 + i * .25, 10)); }
    // the board
    const board = 1 - seg(t, T_LIFT, T_LIFT + .4);
    for(let i = 0; i < 12; i++){ const [tx, ty] = tileXY(i), dk = E.out3(seg(t, T_DEAL + i * .045, T_DEAL + i * .045 + .35)); if(dk <= 0 || board <= 0) continue;
      const x = lerp(CHX, tx, dk), y = lerp(cy - 18 * PX, ty, dk), f = face(i, t), m = t >= matchedAt(i), eagle = TILES[i] === 'cathedral-eagle';
      if((i === 2 || i === 7) && t >= T_MATCH) continue;
      const sxk = Math.abs(Math.cos(f * Math.PI)), up = f >= .5, pop = m && !eagle ? E.back(seg(t, matchedAt(i), matchedAt(i) + .3), 3) : 0;
      ctx.save(); ctx.globalAlpha = board; ctx.translate(x, y); ctx.rotate((1 - dk) * 2); ctx.scale(Math.max(.02, sxk) * (1 + .08 * L.bump(t, matchedAt(i), matchedAt(i) + .3)), 1);
      ctx.fillStyle = '#160c2c'; L.rr(ctx, -TW2 / 2, -TH2 / 2, TW2, TH2, 12); ctx.fill();
      if(!up){ const g = ctx.createLinearGradient(-TW2 / 2, -TH2 / 2, TW2 / 2, TH2 / 2); g.addColorStop(0, '#9a78ea'); g.addColorStop(.5, '#6c46c2'); g.addColorStop(1, '#45288a'); ctx.fillStyle = g; L.rr(ctx, -TW2 / 2 + 4, -TH2 / 2 + 4, TW2 - 8, TH2 - 8, 9); ctx.fill();
        ctx.strokeStyle = 'rgba(226,212,255,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-TW2 / 2 + 4, 0); ctx.lineTo(0, -TH2 / 2 + 4); ctx.lineTo(TW2 / 2 - 4, 0); ctx.lineTo(0, TH2 / 2 - 4); ctx.closePath(); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.globalAlpha = board * (.5 + .5 * Math.sin(t * 3 + i)); ctx.fillRect(-4, -4, 8, 8); }
      else { ctx.fillStyle = eagle ? '#facc15' : (m ? '#3fb950' : '#e2d4ff'); L.rr(ctx, -TW2 / 2 + 3, -TH2 / 2 + 3, TW2 - 6, TH2 - 6, 10); ctx.fill(); ctx.fillStyle = '#f5ecd6'; L.rr(ctx, -TW2 / 2 + 8, -TH2 / 2 + 8, TW2 - 16, TH2 - 16, 8); ctx.fill();
        if(eagle){ ctx.save(); ctx.imageSmoothingEnabled = false; L.rr(ctx, -TW2 / 2 + 8, -TH2 / 2 + 8, TW2 - 16, TH2 - 16, 8); ctx.clip(); ctx.drawImage(L.art('cathedral-eagle'), -TH2 / 2 + 8, -TH2 / 2 + 8, TH2 - 16, TH2 - 16); ctx.restore(); }
        else ctx.drawImage(L.e(TILES[i]), -38, -38, 76, 76); }
      ctx.restore();
      if(up && eagle && t < T_MATCH) L.glow(x, y, 120, '#facc15', (.35 + .2 * Math.sin(t * 10)) * board, .1);
      if(pop > 0 && pop < 1.2 && t < matchedAt(i) + .5) L.ring(x, y, 60 + (t - matchedAt(i)) * 220, 5, '#3fb950', 1 - (t - matchedAt(i)) / .5);
    }
    if(t > TURNS[7][2] + .2 && t < T_MATCH) L.text('!', tileXY(7)[0] + 96, tileXY(7)[1] - 40, {size:64, color:'#ffe066', scale:1 + .12 * Math.sin(t * 12)});
    // the match: the two Legendary tiles fly together into one card, which turns to foil
    if(t >= T_MATCH){ const k = t - T_MATCH, mk = E.in2(clamp(k / .3)); const [ax, ay] = tileXY(2), [bx, by] = tileXY(7);
      L.flash('#ffffff', .6 * (1 - k / .25));
      if(k < .3){ [[ax, ay], [bx, by]].forEach(([x, y])=>{ const xx = lerp(x, (ax + bx) / 2, mk), yy = lerp(y, (ay + by) / 2, mk); ctx.save(); ctx.translate(xx, yy); ctx.fillStyle = '#facc15'; L.rr(ctx, -TW2 / 2, -TH2 / 2, TW2, TH2, 12); ctx.fill();
        ctx.imageSmoothingEnabled = false; ctx.drawImage(L.art('cathedral-eagle'), -TW2 / 2 + 8, -TW2 / 2 + 8, TW2 - 16, TW2 - 16); ctx.restore(); }); } }
    if(t >= T_LIFT){ const k = E.out3(seg(t, T_LIFT, T_LIFT + .6)), [ax, ay] = tileXY(2), [bx, by] = tileXY(7), x = lerp((ax + bx) / 2, 640, k), y = lerp((ay + by) / 2, 300, k);
      // the sweep: a band of rainbow light crosses the whole screen, twice, and the card turns holographic
      [[T_LIFT + .45, 1], [T_LIFT + 1.6, .7]].forEach(([s0, amp])=>{ const p = seg(t, s0, s0 + .9); if(p <= 0 || p >= 1) return; const bx2 = lerp(-500, W + 500, E.inOut(p));
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .55 * amp * Math.sin(p * Math.PI); ctx.translate(bx2, H / 2); ctx.rotate(.35);
        const g = ctx.createLinearGradient(-220, 0, 220, 0); ['#ff4d6d', '#ffd166', '#06d6a0', '#4cc9f0', '#b388ff'].forEach((c, i)=> g.addColorStop(i / 4, L.hexA(c, i === 0 || i === 4 ? 0 : 1))); ctx.fillStyle = g; ctx.fillRect(-220, -900, 440, 1800); ctx.restore(); });
      L.burst({seed:31, n:46, t0:T_LIFT + .3, x, y, spd:[60, 260], life:[.8, 1.6], stagger:2, drag:.8, w:460, h:440}, t, (px, py, kk, i, r1)=>{ const c = ['#ff4d6d', '#ffd166', '#06d6a0', '#4cc9f0', '#b388ff'][i % 5], s = (6 + r1 * 10) * Math.sin(kk * Math.PI);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = c; ctx.translate(px, py); ctx.rotate(Math.PI / 4); ctx.fillRect(-s / 2, -s / 2, s, s); ctx.fillStyle = '#ffffff'; ctx.fillRect(-s / 6, -s / 6, s / 3, s / 3); ctx.restore(); });
      L.glow(x, y, 380, '#e2d4ff', .3 * k, 0);
      const foil = seg(t, T_LIFT + .4, T_LIFT + .9);
      L.drawCard('cathedral-eagle', x, y + Math.sin(t * 2) * 4 * k, lerp(TW2, 250, k), {glow:1, foil:foil * (.7 + .3 * Math.sin(t * 3)), foilShift:t * .35, sheen:(s1=>s1 < 1 ? s1 : seg(t, T_LIFT + 1.65, T_LIFT + 2.4))(seg(t, T_LIFT + .5, T_LIFT + 1.3))});
      if(foil > 0) L.text('FOIL', x + 112 * k, y - 160 * k, {size:34, color:'#ffffff', rot:.25, scale:E.back(clamp(foil * 2), 3), stroke:'#6c46c2'});
      L.banner('Legendary', 'Cathedral Eagle · Foil', 'legendary', 640, 600, seg(t, T_LIFT + .35, T_LIFT + 1.0), {w:580}); }
  },
});
})();
