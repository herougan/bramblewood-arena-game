// 2026-12-24 (package CHESTVID1): 10 · Mushroom chest · plinko (its cap springs, a glowing spore ball drops through a field of little
// mushrooms into rarity slots; it rocks on the last cap before it falls into the edge slot) · spore confetti.
(()=>{
const {ctx, W, H, E, seg, lerp, clamp} = L;
const PX = 9, CHX = 205, CHY = 694, D = 70, C0 = 480, Y0 = 118, DY = 52, ROWS = 8, BALL = 15;
const SLOT_T = ['legendary', 'epic', 'rare', 'uncommon', 'common', 'uncommon', 'rare', 'epic', 'legendary'];
const T_SPROUT = .15, T_CAP = .8, T_OPEN = 1.9, T_LAUNCH = 2.0, T_DROP = 2.75, HOP = .25, T_TEETER = T_DROP + ROWS * HOP - HOP, T_FALL = T_TEETER + .9, T_SLOT = T_FALL + .32, T_LIFT = T_SLOT + .55;
const PATH = [-1, -1, 1, -1, -1, -1, -1, -1], START = 3;
let bg;
const slotX = j=> C0 + j * D, pegY = r=> Y0 + r * DY;
// where the ball is: launched from the cap, then a hop per row, a teeter on the last cap, then down into the slot
function ball(t){
  if(t < T_LAUNCH) return null;
  if(t < T_DROP){ const k = seg(t, T_LAUNCH, T_DROP); return [lerp(CHX, slotX(START), k), lerp(CHY - 20 * PX, pegY(0) - BALL - 8, k) - Math.sin(k * Math.PI) * 260]; }
  let x = slotX(START);
  for(let r = 0; r < ROWS; r++){ const t0 = T_DROP + r * HOP, nx = x + PATH[r] * D / 2, yA = pegY(r) - BALL - 8, yB = pegY(r + 1) - BALL - 8;
    if(r === ROWS - 1){ // the last cap: it sits on top, rocks, then rolls off to the left
      const top = [x, pegY(r) - BALL - 8]; if(t < T_TEETER) break;
      if(t < T_FALL){ const k = seg(t, T_TEETER, T_FALL); return [x + Math.sin(k * Math.PI * 3) * 6 * (1 - k) - E.in3(k) * 10, top[1] + Math.abs(Math.sin(k * Math.PI * 3)) * 2]; }
      const k = seg(t, T_FALL, T_SLOT); return [lerp(x - 10, nx, E.out2(k)), lerp(top[1], pegY(ROWS) + 40, E.in2(k))]; }
    if(t < t0 + HOP){ const k = seg(t, t0, t0 + HOP); if(t < t0) return [x, pegY(0) - BALL - 40 + (t - T_DROP)]; return [lerp(x, nx, k), lerp(yA, yB, k * k) - Math.sin(k * Math.PI) * 26]; }
    x = nx; }
  if(t < T_TEETER){ const k = seg(t, T_DROP - .01, T_DROP); return [slotX(START), pegY(0) - BALL - 40 * (1 - k)]; }
  return [slotX(0), pegY(ROWS) + 40];
}
// the cap the ball touched at row r: x of that peg, and when
const hits = (()=>{ const h = []; let x = slotX(START); for(let r = 0; r < ROWS; r++){ h.push([r, x, T_DROP + r * HOP]); x += PATH[r] * D / 2; } return h; })();
const PEG = ['..kkkk..', '.kccCck.', 'kccCcccc', 'kkkkkkkk', '...ss...', '...ss...'];
L.clip('mushroom-plinko', {n:10, chest:'Mushroom chest', roll:'Plinko', win:'Spore confetti', dur:10.8, key:[.95, 2.6, 4.9, 6.25, 8.9],
  init(){ bg = L.bg('art/battlefields/mz.png', {y:.4, dark:.22}); },
  cues(){
    const c = [[T_SPROUT, 'mightyThud'], [T_CAP, 'boing', 2], [T_CAP + .05, 'pop', 1], [1.3, 'chestRattle', 0], [1.6, 'chestRattle', 1], [T_OPEN, 'boing', 4], [T_OPEN + .02, 'sporeWarp'], [T_LAUNCH, 'whoosh', true]];
    hits.forEach(([r, x, t0])=> c.push([t0, 'boing', r]));
    c.push([T_TEETER + .1, 'heartbeat'], [T_TEETER + .55, 'tick', .5], [T_SLOT, 'leaderSlam'], [T_SLOT + .03, 'packReveal', 11], [T_SLOT + .1, 'boom', 2]);
    for(let i = 0; i < 10; i++) c.push([T_SLOT + .1 + i * .07, 'pop', i % 6]);
    c.push([T_LIFT + .2, 'fanfare'], [T_LIFT + 1.2, 'sparkle']);
    return c;
  },
  draw(t){
    const [sx, sy] = L.shake(t, T_SLOT, .45, 12); ctx.translate(sx, sy);
    L.drawBg(bg); L.vignette(.45);
    const fade = 1 - .7 * seg(t, T_LIFT, T_LIFT + .5);
    // the board: a frame, slots in their tier colours, little glowing caps for pegs
    const bk = E.out3(seg(t, 1.9, 2.3));
    if(bk > 0){ ctx.save(); ctx.globalAlpha = bk * fade;
      ctx.fillStyle = 'rgba(10,22,18,.62)'; L.rr(ctx, C0 - 70, Y0 - 66, D * 8 + 140, DY * ROWS + 160, 22); ctx.fill(); ctx.strokeStyle = '#3fae8a'; ctx.lineWidth = 4; ctx.stroke();
      SLOT_T.forEach((tier, j)=>{ const x = slotX(j), col = L.rc(tier), lit = j === 0 && t >= T_SLOT; const g = ctx.createLinearGradient(0, pegY(ROWS) + 6, 0, pegY(ROWS) + 76); g.addColorStop(0, L.hexA(col, lit ? 1 : .35)); g.addColorStop(1, L.hexA(col, lit ? .7 : .85));
        ctx.fillStyle = g; L.rr(ctx, x - D / 2 + 4, pegY(ROWS) + 6, D - 8, 70, 8); ctx.fill(); ctx.fillStyle = '#0a1612'; ctx.fillRect(x + D / 2 - 3, pegY(ROWS) - 6, 6, 82); });
      ctx.fillStyle = '#0a1612'; ctx.fillRect(slotX(0) - D / 2 - 3, pegY(ROWS) - 6, 6, 82);
      ctx.restore();
      SLOT_T.forEach((tier, j)=> L.drawSpr(L.spr('pgem' + tier, ['...kkk...', '..kHHhk..', '.kHhhhhk.', 'kHhhhhhhk', 'khhhhhhdk', '.khhhhdk.', '..khhdk..', '...kdk...', '....k....'], {k:'#1a0d05', H:L.mix(L.rc(tier), '#ffffff', .55), h:L.rc(tier), d:L.mix(L.rc(tier), '#000000', .4)}), slotX(j), pegY(ROWS) + 48, 4, {alpha:bk * fade}));
      for(let r = 0; r < ROWS; r++){ const odd = r % 2, n = odd ? 8 : 9; for(let k = 0; k < n; k++){ const x = C0 + k * D + (odd ? D / 2 : 0), y = pegY(r);
        const h = hits.find(([hr, hx])=> hr === r && Math.abs(hx - x) < 1), hk = h ? t - h[2] : -1, sq = hk >= 0 && hk < .25 ? Math.sin(hk / .25 * Math.PI) * .35 : 0;
        const conf = t >= T_SLOT ? L.bump(t, T_SLOT + .05 + (Math.abs(x - slotX(0)) + y) * .0007, T_SLOT + .4 + (Math.abs(x - slotX(0)) + y) * .0007) : 0;
        L.glow(x, y, 26 + 30 * (sq + conf), '#7affd8', (.35 + 1.2 * (sq + conf)) * bk * fade, .2);
        L.drawSpr(L.spr('peg', PEG, {k:'#0a2a20', c:'#3fae8a', C:'#b8ffe0', s:'#d8f0e0'}), x, y + 6, 4, {sx:1 + sq + conf * .3, sy:1 - sq * .6, alpha:bk * fade, ay:1}); } } }
    // the chest: it sprouts, its cap pops on, then the cap springs open
    const st = L.chestBeat(t, {land:T_CAP, open:T_OPEN, px:PX, wobbles:2, dropH:0}), grow = E.back(seg(t, T_SPROUT, T_SPROUT + .5), 1.4);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, CHY + 4); ctx.clip();
    st.lift = st.open ? Math.max(0, Math.sin(seg(t, T_OPEN, T_OPEN + .5) * Math.PI)) * 90 + 26 : (t < T_CAP ? -1000 : st.lift);
    if(t < T_CAP){ L.drawChest('mushroom', CHX, CHY + (1 - grow) * 12 * PX, PX, {open:1, lift:-2000, shadow:grow}); }
    else { st.lidRot = st.open ? Math.sin(t * 9) * .08 * (1 - seg(t, T_OPEN, T_OPEN + 1)) : 0; if(t < T_CAP + .3){ const k = seg(t, T_CAP, T_CAP + .3); st.sx = 1 + .2 * Math.sin(k * Math.PI); st.sy = 1 - .15 * Math.sin(k * Math.PI); }
      if(st.open) L.glow(CHX, CHY - 18 * PX, 200, '#b8ffe0', .45, .2); L.drawChest('mushroom', CHX, CHY, PX, st); }
    ctx.restore();
    if(t >= T_CAP && t < T_CAP + .6) L.burst({seed:3, n:20, t0:T_CAP, x:CHX, y:CHY - 18 * PX, spd:[100, 300], life:[.5, .9], drag:2, g:-30, w:200}, t, (x, y, k, i, r1)=> L.glow(x, y, 20 + r1 * 30, '#b8ffe0', .6 * (1 - k), .3));
    // the spore ball
    const b = ball(t);
    if(b){ L.glow(b[0], b[1], 60, '#9affdc', .8, .35); ctx.fillStyle = '#e8fff6'; ctx.beginPath(); ctx.arc(b[0], b[1], BALL, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#7affd8'; ctx.beginPath(); ctx.arc(b[0] + 4, b[1] + 4, BALL * .55, 0, Math.PI * 2); ctx.fill();
      if(t < T_SLOT + .1){ for(let j = 1; j < 6; j++){ const q = ball(t - j * .03); if(q) L.glow(q[0], q[1], 26 - j * 3, '#9affdc', .35 * (1 - j / 6), 0); } } }
    if(t > T_TEETER && t < T_FALL) L.text('?', slotX(0) + 35, pegY(ROWS - 1) - 70, {size:52, color:'#fff6e4', scale:1 + .1 * Math.sin(t * 10)});
    // confetti: two cannons from the bottom corners, and spores from every cap
    if(t >= T_SLOT){ const k = t - T_SLOT; L.flash('#efffe8', .45 * (1 - k / .25));
      const cols = ['#ff7ab8', '#ffd04a', '#7affd8', '#8fd060', '#b388ff', '#ff9a3a', '#ffffff'];
      [[-20, 740, -1.2], [W + 20, 740, -1.95]].forEach(([x0, y0, a0], s)=> L.burst({seed:40 + s, n:130, t0:T_SLOT + .05, x:x0, y:y0, spd:[900, 1650], ang:[a0 - .22, a0 + .22], life:[2.4, 3.4], drag:1.8, g:300, stagger:.25}, t, (x, y, kk, i, r1, r2, r3, age)=>{
        const w = 9 + r1 * 8, h = 5 + r2 * 4; ctx.save(); ctx.translate(x + Math.sin(age * 4 + i) * 22 * clamp(age - .5), y); ctx.rotate(age * (5 + r3 * 8)); ctx.scale(Math.cos(age * (7 + r1 * 6)), 1);
        ctx.globalAlpha = clamp((1 - kk) * 3); ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.restore(); }));
      L.burst({seed:44, n:70, t0:T_SLOT + .05, x:slotX(0), y:pegY(ROWS) + 30, spd:[200, 700], ang:[Math.PI * 1.05, Math.PI * 1.95], life:[1, 2], drag:1.4, g:60}, t, (x, y, kk, i, r1)=> L.glow(x, y, 14 + r1 * 20, i % 2 ? '#9affdc' : '#ff9ad0', .8 * (1 - kk), .4)); }
    if(t >= T_LIFT){ const k = E.out3(seg(t, T_LIFT, T_LIFT + .6)), x = lerp(slotX(0), 640, k), y = lerp(pegY(ROWS) + 40, 300, k);
      L.rays(x, y, 560, '#b8ffe0', .3 * k, t * .2, 20);
      L.drawCard('grovebearer-dragon-turtle', x, y + Math.sin(t * 2) * 4 * k, lerp(60, 250, k), {glow:1, sheen:seg(t, T_LIFT + .5, T_LIFT + 1.2)});
      L.banner('Legendary', 'Grovebearer Dragon-Turtle', 'legendary', 640, 600, seg(t, T_LIFT + .35, T_LIFT + 1.0), {w:640}); }
  },
});
})();
