// 2026-12-24 (package CHESTVID1): 07 · Ember chest · a wheel (slices sized by the odds; the flame pointer flaps on every peg; it crawls past
// Epic and Legendary onto the thin Mythic slice) · fireworks.
(()=>{
const {ctx, W, H, E, seg, lerp, clamp} = L;
const PX = 8, CHX = 640, CHY = 704, WX = 640, WY = 292, R = 232;
const T_ERUPT = .25, T_LAND = 1.05, T_OPEN = 1.85, T_WHEEL = 2.0, T_SPIN = 2.65, T_STOP = 7.45, T_FW = 7.65, T_LIFT = 8.15;
// slices: [tier, relative size]; sized by the odds, the Mythic one thin
const SL = [['common', 3], ['uncommon', 2], ['common', 3], ['rare', 2], ['common', 3], ['uncommon', 2], ['epic', 1.5], ['common', 3], ['uncommon', 2], ['rare', 2],
  ['common', 3], ['uncommon', 2], ['mythic', .75], ['legendary', 1], ['epic', 1.5], ['rare', 2], ['common', 3], ['uncommon', 2]];
// the pointer meets slices in falling index order, so Epic, Legendary, Mythic come last
const TOT = SL.reduce((s, x)=> s + x[1], 0), MYTH = 12, T_CRAWL = 6.05;
let bg, wheel, start = [], theta1 = 0, delta = 0, shells = [];
const GEM = ['...kkk...', '..kHHhk..', '.kHhhhhk.', 'kHhhhhhhk', 'khhhhhhdk', '.khhhhdk.', '..khhdk..', '...kdk...', '....k....'];
// a fast spin that slows to the Epic slice, then a crawl across Legendary into the thin Mythic
const ang = t=>{ if(t < T_SPIN) return 0; if(t < T_CRAWL) return (theta1 - delta) * E.out3(seg(t, T_SPIN, T_CRAWL)); return lerp(theta1 - delta, theta1, E.inOut3(seg(t, T_CRAWL, T_STOP))); };
// the slice under the pointer (the pointer at the top: wheel angle a puts angle -a - PI/2 under it)
const under = a=>{ let p = ((-Math.PI / 2 - a) % (Math.PI * 2) + Math.PI * 4) % (Math.PI * 2); for(let i = 0; i < SL.length; i++){ if(p < start[i + 1]) return i; } return SL.length - 1; };
const pegs = a=> Math.floor((a) / (Math.PI * 2) * SL.length * 4);
L.clip('ember-wheel', {n:7, chest:'Ember chest', roll:'Wheel', win:'Fireworks', dur:11.2, key:[.6, 2.5, 6.6, 8.0, 10.3],
  init(){
    bg = L.bg('art/battlefields/m11.png', {y:.08, tint:'#8a5a6a', dark:.32});
    let s = 0; SL.forEach(([, w])=>{ start.push(s); s += w / TOT * Math.PI * 2; }); start.push(Math.PI * 2);
    // land in the middle of the Mythic slice after 5 turns
    const mid = (start[MYTH] + start[MYTH + 1]) / 2; theta1 = Math.PI * 2 * 5 + ((-Math.PI / 2 - mid) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2); delta = (start[MYTH + 2] + start[MYTH + 3]) / 2 - mid;
    // the wheel, drawn once
    let g; [wheel, g] = L.mk(R * 2 + 40, R * 2 + 40); const c = R + 20; g.translate(c, c);
    g.fillStyle = '#1a0805'; g.beginPath(); g.arc(0, 0, R + 18, 0, Math.PI * 2); g.fill();
    SL.forEach(([tier], i)=>{ const a0 = start[i], a1 = start[i + 1], col = L.rc(tier); const gr = g.createRadialGradient(0, 0, 20, 0, 0, R); gr.addColorStop(0, L.mix(col, '#000000', .45)); gr.addColorStop(1, i % 2 ? col : L.mix(col, '#ffffff', .12));
      g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, a0, a1); g.closePath(); g.fill(); g.strokeStyle = '#2a1008'; g.lineWidth = 3; g.stroke();
      const am = (a0 + a1) / 2, gs = Math.min(4, (a1 - a0) * R / 12); g.save(); g.rotate(am); g.translate(R * .74, 0); g.rotate(Math.PI / 2); g.imageSmoothingEnabled = false;
      const sp = L.spr('wgem' + tier, GEM, {k:'#1a0d05', H:L.mix(col, '#ffffff', .55), h:col, d:L.mix(col, '#000000', .4)}); g.drawImage(sp, -sp.width * gs / 2, -sp.height * gs / 2, sp.width * gs, sp.height * gs); g.restore(); });
    g.strokeStyle = '#ffb347'; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, R + 4, 0, Math.PI * 2); g.stroke(); g.strokeStyle = '#c2410c'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, R + 11, 0, Math.PI * 2); g.stroke();
    for(let i = 0; i < SL.length * 4; i++){ const a = i / (SL.length * 4) * Math.PI * 2; g.fillStyle = '#fff0a0'; g.beginPath(); g.arc(Math.cos(a) * (R + 4), Math.sin(a) * (R + 4), 4, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#24130e'; g.beginPath(); g.arc(0, 0, 50, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#ffb347'; g.lineWidth = 6; g.stroke();
    // fireworks: [launch, x, burst height, colours, size]
    const r = L.rng(17); shells = [[T_FW, 640, 150, ['#ff4d4d', '#ffd04a', '#ffffff'], 1.25], [T_FW + .35, 300, 190, ['#ffb347', '#fff0a0'], 1], [T_FW + .6, 990, 170, ['#ff4d4d', '#ff9ad0', '#ffffff'], 1],
      [T_FW + 1.1, 470, 120, ['#ffd04a', '#ffffff'], .9], [T_FW + 1.35, 820, 130, ['#dc2626', '#ffb347'], 1.05], [T_FW + 1.9, 180, 230, ['#ff9ad0', '#ffd04a'], .85], [T_FW + 2.1, 1100, 210, ['#ffffff', '#ffb347'], .9], [T_FW + 2.5, 640, 110, ['#dc2626', '#ffd04a', '#ffffff'], 1.15]].map(s=> s.concat([Math.floor(r() * 1e6)]));
  },
  cues(){
    const c = [[T_ERUPT, 'mightyThud'], [T_ERUPT + .05, 'flameUp'], [T_LAND, 'chestThud'], [1.4, 'chestRattle', 1], [1.65, 'chestRattle', 3], [T_OPEN, 'flameUp'], [T_OPEN + .02, 'chestBurst', 3], [T_WHEEL, 'whoosh', true], [T_SPIN, 'swiftZip']];
    let prev = 0, last = -1; for(let t = T_SPIN; t < T_STOP + .05; t += .001){ const p = pegs(ang(t)); if(p !== prev && t - last > .03){ c.push([t, 'tick', clamp((t - T_SPIN) / 4.8)]); last = t; } prev = p; }
    c.push([T_STOP - 1.3, 'heartbeat'], [T_STOP - .65, 'heartbeat'], [T_STOP + .02, 'leaderSlam'], [T_STOP + .05, 'packReveal', 12]);
    shells.forEach(([t0], i)=>{ c.push([t0, 'rocket']); c.push([t0 + .55, 'boom', i % 3]); });
    c.push([T_LIFT + .2, 'fanfare']);
    return c;
  },
  draw(t){
    const [sx, sy] = L.shake(t, T_LAND, .35, 10), [fx, fy] = L.shake(t, T_STOP, .4, 12); ctx.translate(sx + fx, sy + fy);
    L.drawBg(bg);
    // each shell's burst lights the sky a little
    shells.forEach(([t0, x, hy, cols, sz])=>{ const k = t - t0 - .55; if(k > 0 && k < .7) L.glow(x, hy, 520 * sz, cols[0], .35 * (1 - k / .7), 0); });
    L.vignette(.45);
    // fireworks: a rising trail, then a chrysanthemum of trailing sparks, then glitter
    shells.forEach(([t0, x, hy, cols, sz, seed])=>{ const a = t - t0; if(a < 0) return;
      if(a < .55){ const k = E.out2(a / .55), y = lerp(CHY - 160, hy, k), xx = lerp(CHX, x, k); ctx.fillStyle = '#fff6c8'; ctx.fillRect(xx - 3, y - 3, 6, 6);
        for(let j = 1; j < 10; j++){ const kk = E.out2(Math.max(0, a - j * .025) / .55); ctx.globalAlpha = (1 - j / 10) * .8; ctx.fillStyle = '#ffb347'; ctx.fillRect(lerp(CHX, x, kk) - 2, lerp(CHY - 160, hy, kk) - 2, 4, 4); } ctx.globalAlpha = 1; return; }
      const b = a - .55; if(b < .08) L.glow(x, hy, 70 * sz, '#ffffff', .6 * (1 - b / .08), .15);
      L.burst({seed, n:90, t0:t0 + .55, x, y:hy, spd:[330 * sz, 420 * sz], life:[1.3, 1.9], drag:1.6, g:180}, t, (px, py, k, i, r1, r2, r3, age)=>{
        const vx = Math.cos(i / 90 * Math.PI * 2) * 400 * sz * (.85 + r1 * .3), vy = Math.sin(i / 90 * Math.PI * 2) * 400 * sz * (.85 + r1 * .3), q = L.ballistic(x, hy, vx, vy, 180, 1.6, Math.max(0, age - .08)), p2 = L.ballistic(x, hy, vx, vy, 180, 1.6, age);
        const col = cols[i % cols.length], al = k < .7 ? 1 : 1 - (k - .7) / .3, tw = k > .55 ? (Math.sin(age * 40 + i) > 0 ? 1 : .3) : 1;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = al * tw; ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.fillRect(p2[0] - 2, p2[1] - 2, 4, 4); ctx.restore(); }); });
    // the chest erupts from a crack in the ground
    const crack = seg(t, 0, T_ERUPT);
    if(t < T_OPEN + 1.5){ ctx.save(); ctx.globalAlpha = 1 - seg(t, T_OPEN, T_OPEN + 1.5); ctx.strokeStyle = '#ff8a2a'; ctx.lineWidth = 6; ctx.beginPath(); const r = L.rng(3); let x = CHX - 160 * crack; ctx.moveTo(x, CHY + 6);
      for(let i = 0; i < 10; i++){ x += 32 * crack; ctx.lineTo(x, CHY + 6 + (r() - .5) * 12); } ctx.stroke(); ctx.restore(); L.glow(CHX, CHY, 220 * crack, '#ff7a1a', .6 * crack * (1 - seg(t, T_LAND, T_OPEN + 1)), 0); }
    let cy = CHY, st = L.chestBeat(t, {land:T_LAND, open:T_OPEN, px:PX, wobbles:2, dropH:0});
    if(t < T_LAND){ const k = seg(t, T_ERUPT, T_LAND); cy = CHY + 180 - 180 * k - 330 * Math.sin(k * Math.PI) * (k < .5 ? 1 : 1); st.rot = (1 - k) * .6; }
    ctx.save(); if(t < T_ERUPT + .3){ ctx.beginPath(); ctx.rect(0, 0, W, CHY + 4); ctx.clip(); }
    if(t >= T_ERUPT){ if(st.open) L.glow(CHX, cy - 18 * PX, 220 + 30 * Math.sin(t * 7), '#ff9a3a', .5, .25); L.drawChest('ember', CHX, cy, PX, st); }
    ctx.restore();
    L.seam(CHX, cy, PX, '#ffb347', st.open ? 0 : st.seam);
    if(t > T_ERUPT && t < T_ERUPT + 1.2) L.sparks({seed:7, n:40, t0:T_ERUPT, x:CHX, y:CHY, spd:[400, 1000], ang:[Math.PI * 1.25, Math.PI * 1.75], life:[.5, 1], colors:['#ffd27a', '#ff8a2a', '#ff4d1a'], size:8, g:1500}, t);
    if(st.burst >= 0 && st.burst < .9){ const k = st.burst / .9; L.glow(CHX, cy - 18 * PX, 380 * E.out3(k), '#ffd27a', 1 - k, .3);
      L.sparks({seed:8, n:36, t0:T_OPEN, x:CHX, y:cy - 18 * PX, spd:[300, 900], ang:[Math.PI * 1.15, Math.PI * 1.85], life:[.5, 1], colors:['#ffffff', '#ffd27a', '#ff8a2a'], size:9}, t); }
    L.field({seed:9, n:40, per:[2.5, 4.5], x:CHX - 200, w:400}, t, (x, k, i, r1)=>{ if(!st.open) return; const y = lerp(CHY - 140, CHY - 520, k), xx = x + Math.sin(t * 2 + i) * 20; ctx.globalAlpha = (1 - k) * .9; ctx.fillStyle = r1 > .5 ? '#ffb347' : '#ff6a1a'; ctx.fillRect(xx, y, 5, 5); ctx.globalAlpha = 1; });
    // the wheel
    const wk = E.back(seg(t, T_WHEEL, T_WHEEL + .5), 1.5), wf = 1 - seg(t, T_LIFT, T_LIFT + .5), a = ang(t);
    if(wk > 0 && wf > 0){ ctx.save(); ctx.globalAlpha = clamp(wk * 2) * wf; ctx.translate(WX, WY); ctx.scale(wk, wk); ctx.rotate(a); ctx.drawImage(wheel, -wheel.width / 2, -wheel.height / 2); ctx.restore();
      if(t >= T_STOP){ const k = seg(t, T_STOP, T_STOP + .3), mid = (start[MYTH] + start[MYTH + 1]) / 2 + a; L.glow(WX + Math.cos(mid) * R * .6, WY + Math.sin(mid) * R * .6, 160, '#ff4d4d', (.6 + .3 * Math.sin(t * 14)) * k * wf, .2); }
      // the flame pointer: it flaps back on each peg
      const v = Math.abs(ang(t + .01) - ang(t - .01)) * 50, pg = (a / (Math.PI * 2) * SL.length * 4) % 1, flap = v < 12 ? Math.max(0, .5 - pg) * 1.2 * clamp(1 - v / 12) : .15;
      ctx.save(); ctx.globalAlpha = clamp(wk * 2) * wf; ctx.translate(WX, WY - R - 6); ctx.rotate(-flap); ctx.fillStyle = '#1a0805'; ctx.beginPath(); ctx.moveTo(-22, -34); ctx.lineTo(22, -34); ctx.lineTo(0, 22); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ff8a2a'; ctx.beginPath(); ctx.moveTo(-15, -29); ctx.lineTo(15, -29); ctx.lineTo(0, 12); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.moveTo(-6, -26); ctx.lineTo(6, -26); ctx.lineTo(0, -4); ctx.closePath(); ctx.fill(); ctx.restore();
      L.glow(WX, WY - R - 10, 50, '#ff9a3a', .6 * wk * wf, .3);
      const ui = under(a), tier = SL[ui][0]; if(t > T_SPIN + 2.6 && t < T_LIFT) L.text(L.rl(tier), WX + R + 150, WY, {size:44, color:L.rc(tier), alpha:wf, lw:7}); }
    if(t >= T_STOP){ const k = t - T_STOP; L.flash('#ffe8d0', .5 * (1 - k / .25)); }
    if(t >= T_LIFT){ const k = E.out3(seg(t, T_LIFT, T_LIFT + .6)), y = lerp(WY, 300, k);
      L.rays(640, y, 560, '#ff6a3a', .3 * k, t * .25, 18);
      L.drawCard('red-dragon', 640, y + Math.sin(t * 2) * 4 * k, lerp(90, 250, k), {glow:1, sheen:seg(t, T_LIFT + .5, T_LIFT + 1.2)});
      L.banner('Mythic', 'Red Dragon', 'mythic', 640, 600, seg(t, T_LIFT + .35, T_LIFT + 1.0)); }
  },
});
})();
