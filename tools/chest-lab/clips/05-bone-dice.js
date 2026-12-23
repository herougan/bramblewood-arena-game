// 2026-12-24 (package CHESTVID1): 05 · Bone chest · dice (three knucklebone dice, faces = rarity; three of a kind wins it; the last die
// balances on its edge between Legendary and the skull, then tips) · lightning.
(()=>{
const {ctx, W, H, E, seg, lerp, clamp} = L;
const PX = 9, CHX = 640, CHY = 470, FLOOR = 612, S = 104, DX = [455, 640, 825];
const T_OPEN = 1.85, T_TOSS = 2.05, LAND = [3.35, 3.85, 4.25], T_TIP = 5.75, T_BOLT = 6.05, T_LIFT = 6.9;
const FACES = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'skull'];
let bg, seqs = [], steps = [];
const GEM = ['...kkk...', '..kHHhk..', '.kHhhhhk.', 'kHhhhhhhk', 'khhhhhhdk', '.khhhhdk.', '..khhdk..', '...kdk...', '....k....'];
const gem = r=>{ const c = L.rc(r); return L.spr('dgem' + r, GEM, {k:'#1a0d05', H:L.mix(c, '#ffffff', .55), h:c, d:L.mix(c, '#000000', .4)}); };
// a die from above, rolling to the right: the outgoing face narrows as the incoming one widens (theta in quarter turns)
function die(x, y, th, seq, o = {}){
  const b = Math.floor(th), f = th - b, a = f * Math.PI / 2, w0 = S * Math.cos(a), w1 = S * Math.sin(a), tot = w0 + w1, left = x - tot / 2;
  const face = (fi, fx, fw, shade)=>{ if(fw < 1) return; const fc = FACES[fi % FACES.length]; ctx.save(); ctx.beginPath(); ctx.rect(fx, y - S / 2, fw, S); ctx.clip();
    ctx.fillStyle = '#efe6cc'; ctx.fillRect(fx, y - S / 2, fw, S); ctx.fillStyle = 'rgba(120,100,70,.35)'; ctx.fillRect(fx, y + S / 2 - 10, fw, 10);
    ctx.translate(fx + fw / 2, y); ctx.scale(fw / S, 1);
    if(fc === 'skull'){ ctx.fillStyle = '#1e3a8a'; L.rr(ctx, -S * .36, -S * .36, S * .72, S * .72, 12); ctx.fill(); ctx.drawImage(L.e('skull'), -S * .3, -S * .3, S * .6, S * .6); }
    else { ctx.imageSmoothingEnabled = false; const g = gem(fc); ctx.drawImage(g, -g.width * 4.5, -g.height * 4.5, g.width * 9, g.height * 9); }
    ctx.restore(); if(shade > 0){ ctx.fillStyle = `rgba(30,20,10,${shade})`; ctx.fillRect(fx, y - S / 2, fw, S); } };
  ctx.save(); ctx.globalAlpha = .4; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(x, FLOOR + S * .5, tot * .55 * (o.sh || 1), 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.translate(-x, -y);
  ctx.fillStyle = '#2a2418'; L.rr(ctx, left - 6, y - S / 2 - 6, tot + 12, S + 12, 16); ctx.fill();
  face(seq[b + 1], left, w1, .45 * (1 - f)); face(seq[b], left + w1, w0, .45 * f);
  if(w1 > 2 && w0 > 2){ ctx.fillStyle = '#2a2418'; ctx.fillRect(left + w1 - 2, y - S / 2, 4, S); }
  ctx.restore();
}
// a die's roll: [x, y, theta] at t
function roll(i, t){
  const t0 = T_TOSS + i * .1, t1 = LAND[i], k = seg(t, t0, t1), n = steps[i];
  const x = lerp(CHX + (i - 1) * 30, DX[i], E.out3(k)), hops = 3, hk = k * hops, hop = Math.floor(hk), hf = hk - hop;
  const ht = [260, 120, 50][Math.min(2, hop)] * (k < 1 ? 1 : 0), y0 = lerp(CHY - 60, FLOOR, clamp(k * 3)), y = k < 1 / 3 ? lerp(CHY - 40, FLOOR, E.in2(k * 3)) - Math.sin(k * 3 * Math.PI) * 140 : FLOOR - Math.sin(hf * Math.PI) * ht;
  let th = n * E.out3(k);
  if(i === 2){ th = (n - .5) * E.out3(k); // it lands on its edge, rocks, then tips onto the skull
    if(t > t1){ const r = seg(t, t1, T_TIP); th = n - .5 + Math.sin((t - t1) * 9) * .1 * (1 - r * .3) * (r < 1 ? 1 : 0); }
    if(t >= T_TIP) th = lerp(n - .5, n, E.bounce(seg(t, T_TIP, T_TIP + .35))); }
  return [x, k < 1 ? (hop === 0 && k < 1 / 3 ? y : y) : FLOOR, th, y0];
}
// a jagged bolt (midpoint displacement), with a few branches
function bolt(x0, y0, x1, y1, seed, wid, col){
  const r = L.rng(seed); let pts = [[x0, y0], [x1, y1]];
  for(let d = 0; d < 6; d++){ const np = []; const amp = Math.hypot(x1 - x0, y1 - y0) * .18 / Math.pow(1.85, d);
    for(let i = 0; i < pts.length - 1; i++){ const [ax, ay] = pts[i], [bx, by] = pts[i + 1]; np.push(pts[i], [(ax + bx) / 2 + (r() - .5) * amp * 2, (ay + by) / 2 + (r() - .5) * amp * .5]); } np.push(pts[pts.length - 1]); pts = np; }
  const stroke = (p, w, c, a)=>{ ctx.strokeStyle = c; ctx.globalAlpha = a; ctx.lineWidth = w; ctx.beginPath(); p.forEach(([x, y], i)=> i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); };
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  stroke(pts, wid * 7, col, .18); stroke(pts, wid * 3, col, .45); stroke(pts, wid, '#ffffff', 1);
  for(let b = 0; b < 3; b++){ const i = 8 + Math.floor(r() * (pts.length - 20)), [bx, by] = pts[i], br = [[bx, by]]; let cx = bx, cy = by;
    for(let s = 0; s < 8; s++){ cx += (r() - .3) * 40 * (b % 2 ? -1 : 1); cy += 18 + r() * 22; br.push([cx, cy]); } stroke(br, wid * 2.5, col, .35); stroke(br, wid * .6, '#ffffff', .9); }
  ctx.restore();
}
L.clip('bone-dice', {n:5, chest:'Bone chest', roll:'Dice (knucklebones)', win:'Lightning', dur:10.0, key:[1.0, 2.7, 4.9, 6.15, 8.6],
  init(){
    bg = L.bg('art/battlefields/mbk.png', {y:.4, tint:'#5a6a9a', dark:.35});
    // each die's faces: random tumbles, landing on the skull; the last one passes Legendary on its edge
    for(let i = 0; i < 3; i++){ const r = L.rng(60 + i), n = 7 + i * 2, s = []; for(let k = 0; k <= n + 1; k++) s.push(Math.floor(r() * 5));
      s[n] = 5; if(i === 2){ s[n - 1] = 4; } for(let k = 0; k < n; k++) if(s[k] === s[k + 1]) s[k + 1] = (s[k + 1] + 1) % 5; s[n] = 5; if(i === 2) s[n - 1] = 4; seqs.push(s); steps.push(n); }
  },
  cues(){
    const c = [];
    for(let i = 0; i < 8; i++) c.push([.15 + i * .13, 'clack', i % 4]);
    c.push([1.2, 'boneClatter'], [1.55, 'runeHum'], [T_OPEN, 'chestBurst', 2], [T_TOSS, 'whoosh', true]);
    for(let i = 0; i < 3; i++){ const t0 = T_TOSS + i * .1, t1 = LAND[i]; [1 / 3, 2 / 3, 1].forEach((k, j)=> c.push([lerp(t0, t1, k) - (j === 2 ? 0 : 0), 'clack', j + i])); c.push([t1 + .03, i < 2 ? 'packReveal' : 'tick', i < 2 ? 5 : 1]); }
    for(let t = LAND[2] + .1; t < T_TIP; t += .35) c.push([t, 'clack', 3]);
    c.push([LAND[2] + .2, 'heartbeat'], [LAND[2] + .85, 'heartbeat'], [T_TIP + .05, 'clack', 5], [T_TIP + .1, 'packReveal', 9]);
    c.push([T_BOLT, 'zap'], [T_BOLT + .02, 'thunder'], [T_BOLT + .3, 'zap'], [T_BOLT + .55, 'zap'], [T_LIFT, 'leaderSlam'], [T_LIFT + .1, 'packReveal', 12], [8.0, 'zap'], [8.1, 'thunder'], [T_LIFT + .4, 'heroLevel']);
    return c;
  },
  draw(t){
    const [sx, sy] = L.shake(t, T_BOLT, .7, 18); ctx.translate(sx, sy);
    // the strike lights the whole scene
    const strike = t >= T_BOLT ? Math.max(0, [0, .3, .55, 1.95].reduce((m, d)=> Math.max(m, 1 - Math.abs(t - T_BOLT - d) / .09), 0)) : 0;
    L.drawBg(bg); L.flash('#0a1030', .35 * (1 - strike));
    L.vignette(.55);
    // the bones fly together into a chest: six bands, each from its own side
    const bands = [[0, 4], [4, 8], [8, 11], [11, 14], [14, 17], [17, 20]], c = L.chest('bone');
    const st = L.chestBeat(t, {land:1.2, open:T_OPEN, px:PX, wobbles:0, dropH:0});
    if(!st.open){ bands.forEach(([a, b], j)=>{ const tj = .15 + j * .13, k = E.back(seg(t, tj - .35, tj), 1.5), r = L.rng(90 + j); const ox = (r() - .5) * 1400, oy = -300 - r() * 300, rot = (r() - .5) * 3;
        if(k <= 0) return; ctx.save(); ctx.imageSmoothingEnabled = false; const x = CHX + ox * (1 - k), y = CHY + oy * (1 - k); ctx.translate(x, y); ctx.rotate(rot * (1 - k)); ctx.scale(st.sx, st.sy);
        for(let row = a; row < b; row++){ const src = row < 8 ? c.lid : c.body, sr = row < 8 ? row : row - 8; ctx.drawImage(src, 0, sr, 24, 1, -12 * PX, (row - 20) * PX, 24 * PX, PX + .5); }
        ctx.restore(); });
      if(t > 1.2) L.glow(CHX, CHY - 9.5 * PX, 90, '#7dffa8', .5 * seg(t, 1.2, 1.6) * (.7 + .3 * Math.sin(t * 20)), .2); }
    else { L.glow(CHX, CHY - 18 * PX, 240, '#7dffa8', .4, .2); L.drawChest('bone', CHX, CHY, PX, st); }
    if(st.burst >= 0 && st.burst < .8){ const k = st.burst / .8; L.glow(CHX, CHY - 18 * PX, 360 * E.out3(k), '#b8ffd0', 1 - k, .3);
      L.burst({seed:6, n:26, t0:T_OPEN, x:CHX, y:CHY - 17 * PX, spd:[60, 220], ang:[Math.PI * 1.2, Math.PI * 1.8], life:[.8, 1.5], drag:1, g:-40}, t, (x, y, kk, i, r1)=>{ L.glow(x, y, 40 + r1 * 40, '#7dffa8', .3 * (1 - kk), 0); }); }
    // the dice
    const triple = t >= T_TIP + .2;
    for(let i = 0; i < 3; i++){ if(t < T_TOSS + i * .1) continue; const [x, y, th] = roll(i, t), landed = t >= LAND[i];
      if(triple && t < T_LIFT + .2) L.glow(x, FLOOR, 140, '#4f7cff', .55 + .3 * Math.sin(t * 18 + i), .3);
      const merge = E.in3(seg(t, T_LIFT - .25, T_LIFT + .05)), mx = lerp(x, 640, merge), my = lerp(y, 420, merge);
      if(merge < 1) die(mx, my, th, seqs[i], {rot:landed ? 0 : Math.sin(t * 13 + i) * .12, sh:1 - merge}); }
    if(t > LAND[2] && t < T_TIP){ L.text('?', DX[2], FLOOR - 120, {size:60, color:'#fff6e4', alpha:.85, scale:1 + .1 * Math.sin(t * 9)}); }
    // three skulls: lightning
    if(t >= T_BOLT){ const k = t - T_BOLT;
      [0, .3, .55].forEach((d, j)=>{ const a = k - d; if(a < 0 || a > .32) return; const fr = Math.floor(t * 30 / 2); bolt(DX[j] + (j - 1) * 40, -40, DX[j], FLOOR - 40, 300 + j * 17 + fr, 5, '#9fb8ff'); });
      if(k > .6 && k < 1.5){ const fr = Math.floor(t * 15); bolt(DX[0], FLOOR - 20, DX[1], FLOOR - 30, 500 + fr, 2.5, '#9fb8ff'); bolt(DX[1], FLOOR - 30, DX[2], FLOOR - 20, 600 + fr, 2.5, '#9fb8ff'); }
      if(Math.abs(k - 1.95) < .2) bolt(1050, -40, 1120, 330, 777 + Math.floor(t * 15), 4, '#9fb8ff');
      L.flash('#e8eeff', strike * .75); }
    if(t >= T_LIFT){ const k = E.out3(seg(t, T_LIFT, T_LIFT + .6)), y = lerp(430, 300, k);
      L.rays(640, y, 640, '#4f7cff', .45 * k, t * .3, 16);
      for(let j = 0; j < 4; j++){ const a = t * 2.4 + j * 1.6, fr = Math.floor(t * 12); if(j % 2 === 0 || Math.sin(t * 7 + j) > 0) bolt(640 + Math.cos(a) * 90, y + Math.sin(a) * 120, 640 + Math.cos(a + 1.3) * 240, y + Math.sin(a + 1.3) * 230, 900 + j * 31 + fr, 1.8, '#9fb8ff'); }
      L.drawCard('black-dragon', 640, y + Math.sin(t * 2) * 4 * k, lerp(90, 250, k), {glow:1, sheen:seg(t, T_LIFT + .5, T_LIFT + 1.2)});
      L.banner('Ancient', 'Black Dragon', 'ancient', 640, 600, seg(t, T_LIFT + .35, T_LIFT + 1.0)); }
  },
});
})();
