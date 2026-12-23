// 2026-12-24 (package CHESTVID1): 03 · Bramble chest · the rarity ladder (a vine climbs a trellis of rarity rungs; each rung it reaches lights,
// each pause longer; the bud swells at Epic, shudders, then lunges on) · a petal storm.
(()=>{
const {ctx, W, H, E, seg, lerp, clamp} = L;
const PX = 9, CHX = 330, CHY = 686, POLE = 860, RUNG_Y = [622, 527, 432, 337, 242, 147];
const T_OPEN = 2.05, T_BLOOM = 6.2, T_LIFT = 6.75;
// [arrive, leave] at each rung the vine reaches (Common .. Legendary)
const STOPS = [[3.0, 3.15], [3.55, 3.75], [4.15, 4.45], [4.95, 5.5], [6.05, 99]];
let bg, path = [], sAt = [];
const pt = s=>{ // the point s px along the vine
  if(s <= 0) return path[0]; for(let i = 1; i < path.length; i++) if(path[i].s >= s){ const a = path[i - 1], b = path[i], k = (s - a.s) / (b.s - a.s || 1); return {x:lerp(a.x, b.x, k), y:lerp(a.y, b.y, k), s}; }
  return path[path.length - 1]; };
const head = t=>{ // how far the vine has grown at t
  if(t < 2.25) return 0;
  if(t < STOPS[0][0]) return lerp(0, sAt[0], E.out2(seg(t, 2.25, STOPS[0][0])));
  for(let i = 0; i < STOPS.length - 1; i++){ const [arr, lv] = STOPS[i], nx = STOPS[i + 1][0];
    if(t < lv) return sAt[i] + (i === 3 ? 6 * L.bump(t, arr, lv) : 0);
    if(t < nx) return lerp(sAt[i], sAt[i + 1], i === 3 ? E.back(seg(t, lv, nx), 1.4) : E.inOut(seg(t, lv, nx))); }
  return sAt[4];
};
const reached = t=> STOPS.filter(([a])=> t >= a).length;
const GEM = ['...kkk...', '..kHHhk..', '.kHhhhhk.', 'kHhhhhhhk', 'khhhhhhdk', '.khhhhdk.', '..khhdk..', '...kdk...', '....k....'];
const gem = i=>{ const c = L.rc(L.TIERS[i]); return L.spr('lgem' + i, GEM, {k:'#1a0d05', H:L.mix(c, '#ffffff', .55), h:c, d:L.mix(c, '#000000', .4)}); };
L.clip('bramble-ladder', {n:3, chest:'Bramble chest', roll:'Rarity ladder climb', win:'Petal storm', dur:10.6, key:[1.0, 3.6, 5.3, 6.4, 9.0],
  init(){
    bg = L.bg('art/battlefields/mh.png', {y:.42, tint:'#9a86b8', dark:.2});
    // the vine: out of the chest's mouth, over to the trellis, then up it in a gentle zig-zag
    const raw = [];
    for(let k = 0; k <= 1; k += .02){ const x = lerp(CHX + 30, POLE, k), y = CHY - 17 * PX - Math.sin(k * Math.PI) * 120 + k * (RUNG_Y[0] + 40 - (CHY - 17 * PX)); raw.push([x, y]); }
    for(let y = RUNG_Y[0] + 40; y >= RUNG_Y[5] - 40; y -= 6) raw.push([POLE + 22 * Math.sin((RUNG_Y[0] + 40 - y) * .04), y]);
    let s = 0; raw.forEach(([x, y], i)=>{ if(i) s += Math.hypot(x - raw[i - 1][0], y - raw[i - 1][1]); path.push({x, y, s}); });
    sAt = RUNG_Y.slice(0, 5).map(ry=> path.find(p=> p.y <= ry && p.x > POLE - 40).s);
  },
  cues(){
    const c = [[.25, 'mightyThud'], [.55, 'leafSwirl'], [1.0, 'chestThud'], [1.45, 'chestRattle', 1], [1.75, 'chestRattle', 2], [T_OPEN, 'chestBurst', 3], [2.25, 'whoosh', true]];
    STOPS.forEach(([a], i)=>{ c.push([a, 'chime', i * 2]); c.push([a + .02, 'leafSwirl']); });
    c.push([4.95, 'heartbeat'], [5.5, 'swiftZip'], [T_BLOOM - .5, 'rareRise', true], [T_BLOOM, 'leaderSlam'], [T_BLOOM + .05, 'packReveal', 11], [T_BLOOM + .3, 'leafSwirl'], [T_BLOOM + .8, 'leafSwirl'], [7.6, 'leafSwirl'], [T_LIFT + .2, 'fanfare']);
    return c;
  },
  draw(t){
    const [sx, sy] = L.shake(t, T_BLOOM, .5, 12); ctx.translate(sx, sy);
    L.drawBg(bg); L.vignette(.4);
    const fadeLadder = 1 - .65 * seg(t, T_LIFT, T_LIFT + .5);
    // the trellis and its rungs
    ctx.save(); ctx.globalAlpha = fadeLadder * E.out2(seg(t, 2.1, 2.5));
    ctx.fillStyle = '#2a1a0e'; ctx.fillRect(POLE - 7, RUNG_Y[5] - 50, 14, RUNG_Y[0] - RUNG_Y[5] + 110); ctx.fillStyle = '#5a3a1e'; ctx.fillRect(POLE - 4, RUNG_Y[5] - 50, 4, RUNG_Y[0] - RUNG_Y[5] + 110);
    const n = reached(t);
    RUNG_Y.forEach((y, i)=>{ const tier = L.TIERS[i], col = L.rc(tier), lit = i < n, k = lit ? seg(t, STOPS[i][0], STOPS[i][0] + .2) : 0;
      ctx.fillStyle = '#1e1208'; L.rr(ctx, POLE - 150, y - 22, 300, 44, 10); ctx.fill();
      if(k > 0){ const g = ctx.createLinearGradient(POLE - 150, 0, POLE + 150, 0); g.addColorStop(0, L.hexA(col, .15)); g.addColorStop(.5, L.hexA(col, .85 * k)); g.addColorStop(1, L.hexA(col, .15)); ctx.fillStyle = g; L.rr(ctx, POLE - 146, y - 18, 292, 36, 8); ctx.fill(); }
      ctx.strokeStyle = lit ? col : '#4a3420'; ctx.lineWidth = 3; L.rr(ctx, POLE - 150, y - 22, 300, 44, 10); ctx.stroke(); });
    ctx.restore();
    RUNG_Y.forEach((y, i)=>{ const lit = i < reached(t), a = fadeLadder * E.out2(seg(t, 2.1, 2.5)); L.text(L.rl(L.TIERS[i]), POLE + 84, y, {size:26, color:lit ? '#fff6e4' : '#7a6a58', alpha:a, lw:5});
      L.drawSpr(gem(i), POLE - 96, y, 4, {alpha:a * (lit ? 1 : .45)});
      if(i < reached(t)){ const k = t - STOPS[i][0]; if(k < .6) L.glow(POLE, y, 120 + k * 300, L.rglow(L.TIERS[i]), (1 - k / .6) * .7, .2); } });
    // the chest rises out of the ground, vines curling round it
    const rise = E.back(seg(t, .2, 1.0), 1.6), st = L.chestBeat(t, {land:1.0, open:T_OPEN, px:PX, wobbles:2, dropH:0}), cy = CHY + (1 - rise) * 22 * PX;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, CHY + 4); ctx.clip();
    if(st.open) L.glow(CHX, cy - 18 * PX, 200, '#d8a8ff', .45, .2);
    L.drawChest('bramble', CHX, cy, PX, Object.assign(st, {shadow:rise}));
    L.seam(CHX, cy, PX, '#d8a8ff', st.open ? 0 : st.seam);
    ctx.restore();
    L.burst({seed:8, n:22, t0:.25, x:CHX, y:CHY, spd:[200, 520], ang:[Math.PI * 1.1, Math.PI * 1.9], life:[.5, .9], g:1400, w:160}, t, (x, y, k, i, r1)=>{ ctx.fillStyle = r1 > .5 ? '#3a2614' : '#5a3a1e'; const s = 6 + r1 * 8; ctx.fillRect(x, y, s, s); });
    if(st.burst >= 0 && st.burst < .8){ const k = st.burst / .8; L.glow(CHX, cy - 18 * PX, 380 * E.out3(k), '#e8c8ff', 1 - k, .3);
      L.sparks({seed:3, n:30, t0:T_OPEN, x:CHX, y:cy - 18 * PX, spd:[300, 800], ang:[Math.PI * 1.1, Math.PI * 1.9], life:[.4, .9], colors:['#ffffff', '#d8a8ff', '#e0507a'], size:9}, t); }
    // the vine
    const s = head(t);
    if(s > 0){ ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const pts = path.filter(p=> p.s <= s).concat([pt(s)]);
      [['#14200f', 16], ['#2e4630', 11], ['#6f8f5a', 3]].forEach(([c, w], j)=>{ ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); pts.forEach((p, i)=>{ const o = j === 2 ? -3 : 0; i ? ctx.lineTo(p.x + o, p.y + o) : ctx.moveTo(p.x + o, p.y + o); }); ctx.stroke(); });
      ctx.restore();
      for(let d = 40; d < s - 10; d += 46){ const p = pt(d), q = pt(d + 4), a = Math.atan2(q.y - p.y, q.x - p.x), side = (Math.round(d / 46) % 2 ? 1 : -1), grow = clamp((s - d) / 60);
        L.drawSpr(L.spr('vleaf', L.PX.leaf, {l:'#2e6a2a', L:'#8fd060'}), p.x + Math.cos(a + side * 1.6) * 14, p.y + Math.sin(a + side * 1.6) * 14, 6 * grow, {rot:a + side * .8});
        if(Math.round(d / 46) % 3 === 0){ ctx.fillStyle = '#e9f5c0'; ctx.fillRect(p.x - side * 9 - 2, p.y - 2, 5, 5); } }
      // the bud at the tip: it swells at each rung, most at Epic
      const tip = pt(s), swell = Math.max(...STOPS.map(([a, lv], i)=> L.bump(t, a - .05, Math.min(lv, a + .7)) * (i === 3 ? 1.6 : .7))) * (t < T_BLOOM ? 1 : 0), shud = t > 4.95 && t < 5.5 ? Math.sin(t * 70) * 3 : 0;
      if(t < T_BLOOM){ ctx.fillStyle = '#14200f'; ctx.beginPath(); ctx.arc(tip.x + shud, tip.y, 11 + 9 * swell, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#e0507a'; ctx.beginPath(); ctx.arc(tip.x + shud, tip.y - 2, 7 + 7 * swell, 0, Math.PI * 2); ctx.fill();
        L.glow(tip.x, tip.y, 40 + 60 * swell, L.rglow(L.TIERS[Math.max(0, reached(t) - 1)]), .5 * swell, .2); }
    }
    // the bloom at Legendary
    const by = RUNG_Y[4], bk = E.back(seg(t, T_BLOOM, T_BLOOM + .5), 2), tip4 = pt(sAt[4]);
    if(t >= T_BLOOM){ const fade = 1 - seg(t, T_LIFT, T_LIFT + .4);
      L.rays(tip4.x, by, 520, '#ffe27a', .5 * bk * fade + .25 * seg(t, T_LIFT, T_LIFT + .4), t * .3, 18); L.glow(tip4.x, by, 260 * bk, '#fff0a0', .8 * fade, .3);
      ctx.save(); ctx.translate(tip4.x, by); ctx.globalAlpha = fade;
      for(let i = 0; i < 10; i++){ const a = i / 10 * Math.PI * 2 + t * .4, r = 46 * bk; ctx.save(); ctx.rotate(a); ctx.fillStyle = i % 2 ? '#e0507a' : '#ff86a8'; ctx.beginPath(); ctx.ellipse(r * .7, 0, r * .62, r * .34, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
      ctx.fillStyle = '#ffd04a'; ctx.beginPath(); ctx.arc(0, 0, 16 * bk, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      if(t - T_BLOOM < .3) L.flash('#ffe8f0', .55 * (1 - (t - T_BLOOM) / .3)); }
    // the petal storm: a gust from the left, then petals circling the card
    const petal = (x, y, sc, rot, i, a)=>{ const pal = [{p:'#e0507a', P:'#ff86a8'}, {p:'#ff86a8', P:'#ffd0de'}, {p:'#f5f0e0', P:'#ffffff'}, {p:'#ffd04a', P:'#fff2a8'}][i % 4]; L.drawSpr(L.spr('petal' + (i % 4), L.PX.petal, pal), x, y, sc, {rot, alpha:a}); };
    L.burst({seed:21, n:300, t0:T_BLOOM + .1, x:-60, y:360, spd:[650, 1300], ang:[-.2, .16], life:[1.6, 2.6], stagger:3.4, drag:.25, g:40, h:860}, t, (x, y, k, i, r1, r2, r3, age)=>{
      petal(x, y + Math.sin(age * (3 + r1 * 4) + i) * (40 + r2 * 80), 5 + r3 * 5, age * (4 + r1 * 6), i, clamp(1.3 - k) * clamp(age * 4)); });
    L.burst({seed:22, n:70, t0:T_BLOOM, x:tip4.x, y:by, spd:[200, 700], life:[1.2, 2.2], drag:1.1, g:120}, t, (x, y, k, i, r1, r2, r3, age)=>{ petal(x + Math.sin(age * 3 + i) * 30, y, 4 + r3 * 3, age * 6 * (r1 - .5), i + 1, 1 - k); });
    if(t >= T_LIFT){ const k = E.out3(seg(t, T_LIFT, T_LIFT + .7)), x = lerp(tip4.x, 640, k), y = lerp(by, 300, k);
      for(let i = 0; i < 64; i++){ const a = i / 64 * Math.PI * 2 + t * (1.1 + (i % 3) * .2), r = (230 + (i % 5) * 22) * k; petal(x + Math.cos(a) * r, y + Math.sin(a) * r * .55, 4 + (i % 3), a * 2, i, .9 * k); }
      L.rays(x, y, 600, '#ffe27a', .3 * k, -t * .25, 20);
      L.drawCard('old-willow-of-the-ford', x, y + Math.sin(t * 2) * 4 * k, lerp(60, 250, k), {glow:1, sheen:seg(t, T_LIFT + .6, T_LIFT + 1.3)});
      L.banner('Legendary', 'Old Willow of the Ford', 'legendary', 640, 600, seg(t, T_LIFT + .4, T_LIFT + 1.1), {w:580}); }
  },
});
})();
