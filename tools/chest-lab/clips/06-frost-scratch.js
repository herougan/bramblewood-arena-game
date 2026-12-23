// 2026-12-24 (package CHESTVID1): 06 · Frost chest · a scratch-off (a coin scrapes frost off a 3x3 ticket; three of a kind on a line wins it;
// the last cell is scraped slowly) · an aurora.
(()=>{
const {ctx, W, H, E, seg, lerp, clamp} = L;
const PX = 8, CHX = 640, CHY = 706, TX = 640, TY = 300, TW = 470, TH = 400, CELL = 108, GAP = 18;
const T_FORM = .2, T_CRACK = 1.05, T_OPEN = 1.6, T_TICKET = 1.75, T_SCR = 2.45, T_WIN = 7.25, T_LIFT = 7.95;
// the ticket: White Dragon on the diagonal; the order the coin scrapes the cells, and how long each takes
const CELLS = ['white-dragon', 'leaf', 'coin', 'dust', 'white-dragon', 'key', 'coin', 'leaf', 'white-dragon'];
const ORDER = [[1, .38], [0, .4], [2, .36], [3, .36], [5, .36], [4, .55], [6, .36], [7, .4], [8, 1.5]];
let bg, frost, strokes = [], cellDone = [];
const cellXY = c=> [TX + (c % 3 - 1) * (CELL + GAP), TY + 22 + (Math.floor(c / 3) - 1) * (CELL + GAP)];
// the coin's path: zig-zags over each cell, lifted between cells; [x, y, t, down]
function buildStrokes(){
  let t = T_SCR;
  ORDER.forEach(([c, d], j)=>{ const [x, y] = cellXY(c), n = c === 8 ? 9 : 6, pts = [];
    for(let i = 0; i <= n; i++){ const k = i / n; // the last cell: slow, with a pause before the last strokes
      const tt = c === 8 ? t + d * (k < .55 ? k * .75 : .41 + (k - .55) * 1.3) : t + d * k;
      pts.push([x + (i % 2 ? 48 : -48) * (1 - .15 * Math.abs(.5 - k)), y - 44 + 88 * k, tt]); }
    strokes.push(pts); cellDone[c] = t + d; t += d + .1; });
}
const coinAt = t=>{ // where the scraping coin is
  for(let j = 0; j < strokes.length; j++){ const p = strokes[j]; if(t <= p[p.length - 1][2]){ if(t < p[0][2]){ const q = j ? strokes[j - 1][strokes[j - 1].length - 1] : [TX + 300, TY + 260, T_SCR - .3]; const k = seg(t, q[2], p[0][2]); return [lerp(q[0], p[0][0], E.inOut(k)), lerp(q[1], p[0][1], E.inOut(k)) - Math.sin(k * Math.PI) * 30, false]; }
    for(let i = 1; i < p.length; i++) if(t <= p[i][2]){ const k = seg(t, p[i - 1][2], p[i][2]); return [lerp(p[i - 1][0], p[i][0], k), lerp(p[i - 1][1], p[i][1], k), true]; } } }
  const l = strokes[strokes.length - 1]; return [l[l.length - 1][0], l[l.length - 1][1], false]; };
L.clip('frost-scratch', {n:6, chest:'Frost chest', roll:'Scratch-off', win:'Aurora', dur:11.0, key:[.95, 3.3, 5.6, 7.0, 9.8],
  init(){
    bg = L.bg('art/battlefields/m21.png', {y:.18, tint:'#46559a', dark:.25});
    // the frost: noise and crystal ferns, drawn once
    let g; [frost, g] = L.mk(TW, TH); const r = L.rng(5);
    g.fillStyle = '#cfe8f6'; g.fillRect(0, 0, TW, TH);
    for(let i = 0; i < 2600; i++){ g.fillStyle = r() > .5 ? 'rgba(255,255,255,.55)' : 'rgba(150,190,220,.35)'; const s = 2 + Math.floor(r() * 4); g.fillRect(Math.floor(r() * TW / 3) * 3, Math.floor(r() * TH / 3) * 3, s, s); }
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2;
    for(let f = 0; f < 14; f++){ let x = r() * TW, y = r() * TH, a = r() * 6.28; for(let s = 0; s < 9; s++){ const nx = x + Math.cos(a) * 16, ny = y + Math.sin(a) * 16; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke();
      [-1, 1].forEach(sd=>{ g.beginPath(); g.moveTo(nx, ny); g.lineTo(nx + Math.cos(a + sd * .9) * 9, ny + Math.sin(a + sd * .9) * 9); g.stroke(); }); x = nx; y = ny; a += (r() - .5) * .5; } }
    buildStrokes();
  },
  cues(){
    const c = [[T_FORM, 'whoosh', true], [.5, 'iceCrack'], [.8, 'iceCrack'], [T_CRACK, 'iceCrack'], [T_CRACK + .15, 'shellCrack'], [1.2, 'chestThud'], [T_OPEN, 'chestBurst', 2], [T_TICKET, 'whoosh', true]];
    strokes.forEach(p=> p.forEach((q, i)=>{ if(i) c.push([p[i - 1][2], 'scratch']); }));
    ORDER.forEach(([cc])=>{ const at = cellDone[cc]; c.push([at, CELLS[cc] === 'white-dragon' ? 'chime' : 'tokenTock', cc === 0 ? 4 : cc === 4 ? 6 : 1]); });
    c.push([cellDone[8] - .9, 'heartbeat'], [cellDone[8] - .35, 'heartbeat'], [T_WIN, 'crownTaDa'], [T_WIN + .05, 'packReveal', 12], [T_WIN + .3, 'moonChime'], [T_LIFT, 'heroLevel'], [T_LIFT + .8, 'hum', 2.5], [9.2, 'moonChime'], [9.9, 'sparkle']);
    return c;
  },
  draw(t){
    L.drawBg(bg);
    // the aurora, over the sky: curtains of light, each a row of thin strips swaying
    const au = seg(t, T_WIN - .1, T_WIN + 1.4);
    if(au > 0){ ctx.save(); ctx.globalCompositeOperation = 'lighter';
      [['#3dffa8', '#1fd0ff', 0, 1], ['#7affc8', '#a67cff', 2.1, .8], ['#2affd0', '#ff7ad8', 4.2, .6]].forEach(([c1, c2, ph, amp], li)=>{
        for(let x = -20; x < W + 20; x += 8){ const k = x / W, yb = 190 + 60 * Math.sin(k * 5 + t * .6 + ph) + 30 * Math.sin(k * 13 - t * .9 + ph * 2) + li * 30;
          const hgt = 230 + 100 * Math.sin(k * 7 + t * .8 + ph), a = au * amp * 1.5 * (.3 + .22 * Math.sin(k * 21 + t * 1.6 + ph) + .12 * L.noise1(k * 30 + t));
          if(a <= 0) continue; const g = ctx.createLinearGradient(0, yb - hgt, 0, yb); g.addColorStop(0, L.hexA(c2, 0)); g.addColorStop(.7, L.hexA(c1, a * .7)); g.addColorStop(1, L.hexA(c1, 0));
          ctx.fillStyle = g; ctx.fillRect(x, yb - hgt, 8, hgt); } });
      ctx.restore();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .18 * au; const gl = ctx.createLinearGradient(0, 470, 0, 720); gl.addColorStop(0, 'rgba(61,255,168,0)'); gl.addColorStop(1, 'rgba(61,255,168,1)'); ctx.fillStyle = gl; ctx.fillRect(0, 470, W, 250); ctx.restore(); }
    // snow
    L.field({seed:3, n:90, per:[5, 10]}, t, (x, k, i, r1)=>{ const y = lerp(-20, 740, k), xx = x + Math.sin(t * (.6 + r1) + i) * 24, s = r1 > .7 ? 6 : 4; ctx.fillStyle = 'rgba(240,250,255,.8)'; ctx.fillRect(Math.round(xx), Math.round(y), s, s);
      if(au > 0 && r1 > .85){ L.glow(xx, y, 10, '#c8fff0', au * .6 * (.5 + .5 * Math.sin(t * 6 + i)), .3); } });
    L.vignette(.45);
    // the chest freezes out of the air: an ice block grows, cracks, shatters
    const st = L.chestBeat(t, {land:T_CRACK + .15, open:T_OPEN, px:PX, dropH:0}), cy = CHY;
    if(t >= T_CRACK + .12){ if(st.open) L.glow(CHX, cy - 18 * PX, 220, '#d8f6ff', .4, .2); L.drawChest('frost', CHX, cy, PX, st);
      // icicles under the lid's lip
      if(!st.open) for(let i = 0; i < 7; i++){ const x = CHX - 9 * PX + i * 3 * PX, len = (2 + (i * 7) % 3) * PX; ctx.fillStyle = '#e6fbff'; ctx.beginPath(); ctx.moveTo(x, cy - 12 * PX); ctx.lineTo(x + PX * 1.2, cy - 12 * PX); ctx.lineTo(x + PX * .6, cy - 12 * PX + len); ctx.closePath(); ctx.fill(); } }
    if(t < T_CRACK + .15){ const g = E.back(seg(t, T_FORM, T_FORM + .7), 1.3), w = 26 * PX * g, h = 23 * PX * g, cr = seg(t, .45, T_CRACK);
      ctx.save(); ctx.globalAlpha = clamp(g * 1.5); ctx.fillStyle = 'rgba(190,235,255,.82)'; ctx.beginPath(); ctx.moveTo(CHX - w / 2, cy); ctx.lineTo(CHX - w / 2 - 8, cy - h * .6); ctx.lineTo(CHX - w * .3, cy - h); ctx.lineTo(CHX + w * .15, cy - h * 1.08); ctx.lineTo(CHX + w / 2 + 6, cy - h * .7); ctx.lineTo(CHX + w / 2, cy); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(CHX - w * .32, cy - h * .9, w * .08, h * .6);
      ctx.strokeStyle = 'rgba(40,90,140,.9)'; ctx.lineWidth = 3; ctx.beginPath(); const r = L.rng(8); let x = CHX - 20, y = cy - h * .95; ctx.moveTo(x, y); for(let i = 0; i < 8 * cr; i++){ x += (r() - .5) * 60; y += h / 9; ctx.lineTo(x, y); } ctx.stroke(); ctx.restore(); }
    L.burst({seed:9, n:34, t0:T_CRACK + .12, x:CHX, y:cy - 11 * PX, spd:[300, 950], ang:[Math.PI * .95, Math.PI * 2.05], life:[.5, 1.0], g:1600, w:120, h:100}, t, (x, y, k, i, r1, r2)=>{
      ctx.save(); ctx.translate(x, y); ctx.rotate(k * 8 * (r1 - .5)); ctx.globalAlpha = 1 - k; ctx.fillStyle = r2 > .5 ? '#e6fbff' : '#9fd6f2'; ctx.beginPath(); ctx.moveTo(0, -10 - r1 * 10); ctx.lineTo(8, 4); ctx.lineTo(-7, 6); ctx.closePath(); ctx.fill(); ctx.restore(); });
    if(st.burst >= 0 && st.burst < 1){ const k = st.burst; L.glow(CHX, cy - 18 * PX, 400 * E.out3(k), '#e8fbff', (1 - k) * .9, .3);
      L.burst({seed:4, n:14, t0:T_OPEN, x:CHX, y:cy - 18 * PX, spd:[80, 200], ang:[Math.PI * 1.1, Math.PI * 1.9], life:[1, 1.6], drag:1.2, g:-30, w:100}, t, (x, y, kk, i, r1)=> L.glow(x, y, 50 + r1 * 50, '#ffffff', .3 * (1 - kk), 0)); }
    // the ticket rises out of the chest
    const rise = E.back(seg(t, T_TICKET, T_TICKET + .5), 1.4), ty0 = lerp(CHY - 120, 0, rise), fade = 1 - seg(t, T_LIFT, T_LIFT + .45);
    if(rise > 0 && fade > 0){
      ctx.save(); ctx.globalAlpha = clamp(rise * 2) * fade; ctx.translate(0, ty0);
      ctx.fillStyle = '#0e2438'; L.rr(ctx, TX - TW / 2 - 14, TY - TH / 2 - 14, TW + 28, TH + 28, 22); ctx.fill();
      const pg = ctx.createLinearGradient(0, TY - TH / 2, 0, TY + TH / 2); pg.addColorStop(0, '#f5ecd6'); pg.addColorStop(1, '#d9cba8'); ctx.fillStyle = pg; L.rr(ctx, TX - TW / 2, TY - TH / 2, TW, TH, 14); ctx.fill();
      L.text('Three in a row!', TX, TY - TH / 2 + 30, {size:30, color:'#2e5f8a', stroke:'#f5ecd6', lw:4, shadow:false});
      for(let c = 0; c < 9; c++){ const [x, y] = cellXY(c), thing = CELLS[c]; ctx.fillStyle = '#e8dcc0'; L.rr(ctx, x - CELL / 2, y - CELL / 2, CELL, CELL, 14); ctx.fill();
        if(thing === 'white-dragon'){ ctx.save(); L.rr(ctx, x - CELL / 2 + 6, y - CELL / 2 + 6, CELL - 12, CELL - 12, 10); ctx.clip(); ctx.imageSmoothingEnabled = false; ctx.drawImage(L.art(thing), x - CELL / 2 + 6, y - CELL / 2 + 6, CELL - 12, CELL - 12); ctx.restore(); }
        else ctx.drawImage(L.e(thing), x - 36, y - 36, 72, 72); }
      // the frost, scraped away along the coin's path so far
      const [fc, fg] = L.mk(TW, TH); fg.drawImage(frost, 0, 0); fg.globalCompositeOperation = 'destination-out'; fg.lineCap = 'round'; fg.lineJoin = 'round'; fg.lineWidth = 46;
      fg.save(); fg.translate(-(TX - TW / 2), -(TY - TH / 2)); fg.beginPath();
      strokes.forEach(p=>{ if(t < p[0][2]) return; fg.moveTo(p[0][0], p[0][1]); for(let i = 1; i < p.length; i++){ if(t >= p[i][2]) fg.lineTo(p[i][0], p[i][1]); else { const k = seg(t, p[i - 1][2], p[i][2]); fg.lineTo(lerp(p[i - 1][0], p[i][0], k), lerp(p[i - 1][1], p[i][1], k)); break; } } });
      fg.stroke(); fg.restore();
      // a cell scraped clean loses its last flecks
      fg.globalCompositeOperation = 'destination-out'; for(let c = 0; c < 9; c++){ const dn = cellDone[c]; if(t > dn){ const [x, y] = cellXY(c); fg.globalAlpha = seg(t, dn, dn + .15); L.rr(fg, x - (TX - TW / 2) - CELL / 2 - 4, y - (TY - TH / 2) - CELL / 2 - 4, CELL + 8, CELL + 8, 14); fg.fill(); } } fg.globalAlpha = 1;
      // the frost covers the cells only
      const [mc, mg] = L.mk(TW, TH); for(let c = 0; c < 9; c++){ const [x, y] = cellXY(c); L.rr(mg, x - (TX - TW / 2) - CELL / 2, y - (TY - TH / 2) - CELL / 2, CELL, CELL, 14); mg.fillStyle = '#fff'; mg.fill(); }
      mg.globalCompositeOperation = 'source-in'; mg.drawImage(fc, 0, 0); ctx.drawImage(mc, TX - TW / 2, TY - TH / 2);
      // the winning line
      if(t >= T_WIN){ const k = E.out3(seg(t, T_WIN, T_WIN + .3)), [ax, ay] = cellXY(0), [bx, by] = cellXY(8); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = '#bff8ff'; ctx.lineCap = 'round'; ctx.lineWidth = 14; ctx.globalAlpha = .8 * fade;
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(lerp(ax, bx, k), lerp(ay, by, k)); ctx.stroke(); ctx.restore(); [0, 4, 8].forEach(c=>{ const [x, y] = cellXY(c); L.glow(x, y, 110, '#bff8ff', .5 * fade, .2); }); }
      ctx.restore();
      // the coin scraping, and frost flecks falling off it
      const [cx, cy2, down] = coinAt(t), inScr = t > T_SCR - .3 && t < cellDone[8] + .3;
      if(inScr){ L.burst({seed:12, n:180, t0:T_SCR, x:0, y:0, spd:[0, 0], life:[.6, .9], stagger:cellDone[8] - T_SCR}, t, (x, y, k, i, r1, r2, r3, age)=>{
          const birth = t - age, [px, py, d] = coinAt(birth); if(!d) return; const fx = px + (r1 - .5) * 40 + (r2 - .5) * 80 * age, fy = py + 10 + 260 * age * age + 40 * age;
          ctx.globalAlpha = 1 - k; ctx.fillStyle = r3 > .5 ? '#ffffff' : '#cfe8f6'; ctx.fillRect(fx, fy + ty0, 5, 5); ctx.globalAlpha = 1; });
        ctx.save(); ctx.translate(cx + 26, cy2 + 20 + ty0 - (down ? 0 : 14)); ctx.rotate(-.5 + (down ? Math.sin(t * 40) * .08 : 0)); ctx.drawImage(L.e('coin'), -40, -40, 80, 80); ctx.restore(); }
    }
    if(t >= T_WIN){ const k = t - T_WIN; L.flash('#e8fbff', .5 * (1 - k / .3)); }
    // the card rises into the aurora
    if(t >= T_LIFT){ const k = E.out3(seg(t, T_LIFT, T_LIFT + .7)), [ex, ey] = cellXY(4), x = lerp(ex, 640, k), y = lerp(ey, 300, k);
      L.glow(x, y, 360, '#9ffff0', .18 * k, 0);
      L.drawCard('white-dragon', x, y + Math.sin(t * 2) * 4 * k, lerp(CELL, 250, k), {glow:1, sheen:seg(t, T_LIFT + .6, T_LIFT + 1.3)});
      L.banner('Divine', 'White Dragon', 'divine', 640, 600, seg(t, T_LIFT + .4, T_LIFT + 1.1)); }
  },
});
})();
