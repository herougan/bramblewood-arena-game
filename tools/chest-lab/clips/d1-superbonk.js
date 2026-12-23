// 2026-12-24 (package CHESTVID1): D1 · dopamine: the superbonk. A plain hit first, for scale; then a crit: wind-up, dash, hit-stop with an
// impact frame, a punch-in, the number slammed on with squash and a colour split, the target launched, the health bar drained with a lag chunk, K.O.
// Where: a crit or a killing blow in a fight.
(()=>{
const {ctx, W, H, E, seg, lerp, clamp} = L;
const AX = 400, AY = 420, EX = 880, EY = 380, CW = 196;
const T_HIT1 = .75, T_CHARGE = 1.4, T_WIND = 2.05, T_DASH = 2.42, T_HIT = 2.55, STOP = .22, T_KO = 3.75;
const tw = t=> t < T_HIT ? t : t < T_HIT + STOP ? T_HIT : t - STOP;
const num = (s, x, y, size, col, k, split, a = 1)=>{ // a damage number: slammed on big, settles with a squash
  const sc = lerp(2.6, 1, E.elastic(clamp(k * 1.4))), sy = 1 + .25 * Math.sin(clamp(k * 3) * Math.PI) * (1 - clamp(k * 2));
  if(split > 0){ L.text(s, x - 8 * split, y, {size, color:'#ff3b5c', scale:sc, sy, alpha:.7 * split * a, stroke:false, shadow:false}); L.text(s, x + 8 * split, y, {size, color:'#3bd5ff', scale:sc, sy, alpha:.7 * split * a, stroke:false, shadow:false}); }
  L.text(s, x, y, {size, color:col, scale:sc, sy, lw:size * .14, shine:true, alpha:a}); };
let bg;
L.clip('superbonk', {n:'D1', chest:'Dopamine', roll:'Superbonk', win:'Where: a crit or a killing blow', dur:6.6, key:[.85, 2.2, 2.6, 2.95, 4.4],
  init(){ bg = L.bg('art/battlefields/m1.png', {y:.5, dark:.25}); },
  cues(){ return [[T_HIT1, 'mightyThud'], [T_HIT1 + .02, 'tick', .2], [T_CHARGE, 'rareRise', false], [T_CHARGE + .5, 'flameUp'], [T_WIND, 'whoosh', true], [T_DASH, 'swiftZip'],
    [T_HIT, 'slam'], [T_HIT + STOP, 'boom', 0], [T_HIT + STOP, 'mightyThud'], [T_HIT + STOP + .02, 'leaderSlam'], [T_HIT + STOP + .1, 'countTick', 6], [T_HIT + STOP + .5, 'shellCrack'], [T_KO, 'slam'], [T_KO + .05, 'crownTaDa']]; },
  draw(t){
    const s = tw(t), hit = t >= T_HIT, frozen = hit && t < T_HIT + STOP, after = hit && !frozen ? t - T_HIT - STOP : -1;
    const [s1x, s1y] = L.shake(t, T_HIT1, .25, 7), [s2x, s2y] = L.shake(t, T_HIT + STOP, .8, 30);
    const punch = 1 + .22 * (after >= 0 ? E.out3(clamp(after / .12)) * (1 - E.inOut(seg(after, .45, 1.1))) : 0);
    ctx.translate(s1x + s2x, s1y + s2y); ctx.translate(EX - 60, EY); ctx.scale(punch, punch); ctx.translate(-(EX - 60), -EY);
    L.drawBg(bg); L.vignette(.45);
    // the attacker: a nudge for the plain hit; for the crit it charges red, winds back, dashes
    const n1 = L.bump(s, T_HIT1 - .15, T_HIT1 + .15), charge = seg(s, T_CHARGE, T_WIND), wind = E.out2(seg(s, T_WIND, T_DASH)), dash = E.in3(seg(s, T_DASH, T_HIT));
    let ax = AX + 120 * n1 - 70 * wind * (1 - dash) + (EX - AX - CW * .8) * dash, ay = AY - 20 * wind * (1 - dash);
    if(s > T_HIT) ax = lerp(EX - CW * .8, AX, E.out3(seg(s, T_HIT + .05, T_HIT + .6)));
    const ar = -.12 * wind * (1 - dash) + .1 * dash * (s < T_HIT ? 1 : 0);
    if(charge > 0 && s < T_HIT + .3){ L.glow(ax, ay, CW * (1 + .4 * charge), '#ff4d4d', .5 * charge + .2 * Math.sin(t * 20) * charge, .1);
      L.field({seed:3, n:20, per:[.5, .9], x:ax - 110, w:220}, t, (x, k, i, r1)=>{ ctx.globalAlpha = (1 - k) * charge; ctx.fillStyle = r1 > .5 ? '#ff6a3a' : '#ffd04a'; ctx.fillRect(x, ay + 130 - 300 * k, 6, 6); ctx.globalAlpha = 1; }); }
    if(dash > 0 && s < T_HIT){ for(let j = 1; j < 5; j++){ L.drawCard('woodland-brawler', ax - j * 50 * dash, ay, CW, {alpha:.18 * (1 - j / 5), rot:ar, lift:0}); } }
    L.drawCard('woodland-brawler', ax, ay, CW * (1 + .08 * charge), {rot:ar, sx:1 + .15 * dash, sy:1 - .1 * dash});
    // the target: a flinch for the plain hit; launched by the crit, cracked, K.O.
    const fl = L.bump(s, T_HIT1, T_HIT1 + .25), launch = after >= 0 ? E.out3(clamp(after / .7)) : 0;
    const ex = EX + 30 * fl + 240 * launch, ey = EY - 120 * launch + 160 * launch * launch, er = .1 * fl + 1.2 * launch;
    if(after < 1.6) L.drawCard('raccoon-nightcrew', ex, ey, CW, {rot:er, alpha:1 - seg(after, 1.2, 1.6)});
    if(after >= .4 && after < 1.6){ ctx.save(); ctx.translate(ex, ey); ctx.rotate(er); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-20, -130); ctx.lineTo(10, -40); ctx.lineTo(-25, 10); ctx.lineTo(15, 70); ctx.lineTo(-5, 130); ctx.stroke(); ctx.restore(); }
    // its health bar: the plain hit takes 12 of 60, the crit the rest; a white chunk lags behind
    const hp = s < T_HIT1 ? 60 : s < T_HIT ? 48 : 0, lag = s < T_HIT1 ? 60 : s < T_HIT ? lerp(60, 48, seg(s, T_HIT1 + .3, T_HIT1 + .7)) : lerp(48, 0, E.inOut(seg(s, T_HIT + .5, T_HIT + 1.1)));
    if(after < 1.3){ const bx = EX - 110, by = EY - 175, ba = 1 - seg(after, .9, 1.3); ctx.save(); ctx.globalAlpha = ba; ctx.fillStyle = '#1a0d05'; L.rr(ctx, bx - 4, by - 4, 228, 28, 8); ctx.fill();
      ctx.fillStyle = '#f5ecd6'; ctx.fillRect(bx, by, 220 * lag / 60, 20); ctx.fillStyle = '#3fb950'; ctx.fillRect(bx, by, 220 * hp / 60, 20); ctx.restore(); }
    if(s >= T_HIT1 && s < T_HIT1 + .9){ const k = seg(s, T_HIT1, T_HIT1 + .9); L.text('12', EX + 40, EY - 120 - 50 * k, {size:44, color:'#fff6e4', alpha:1 - seg(k, .7, 1), scale:lerp(1.4, 1, E.out3(clamp(k * 4)))}); }
    if(s >= T_CHARGE && s < T_HIT) L.text('CRIT READY', ax, ay - 170, {size:30, color:'#ff8a6a', alpha:clamp(charge * 3), scale:1 + .06 * Math.sin(t * 16)});
    // the hit: an impact frame, a white frame, then sparks, debris, the number and the word
    if(frozen){ const k = t - T_HIT; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      if(k < .1){ ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#fff'; L.rr(ctx, EX - CW * .55, EY - CW * .72, CW * 1.1, CW * 1.44, 16); ctx.fill(); L.rr(ctx, EX - CW * .8 - CW * .55, AY - CW * .72, CW * 1.1, CW * 1.44, 16); ctx.fill();
        ctx.strokeStyle = '#fff'; for(let i = 0; i < 36; i++){ const a = i / 36 * Math.PI * 2, r0 = 150 + L.hash(i) * 70; ctx.lineWidth = 3 + L.hash(i + 2) * 10; ctx.beginPath(); ctx.moveTo(EX - 60 + Math.cos(a) * r0, EY + Math.sin(a) * r0); ctx.lineTo(EX - 60 + Math.cos(a) * 1500, EY + Math.sin(a) * 1500); ctx.stroke(); } }
      else { ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); }
      ctx.restore(); }
    if(after >= 0){
      if(after < .12) L.flash('#ffffff', .6 * (1 - after / .12));
      L.ring(EX - 60, EY, 30 + after * 1400, 30 * (1 - clamp(after / .5)) + 3, '#ffffff', 1 - clamp(after / .5));
      L.sparks({seed:8, n:80, t0:T_HIT + STOP, x:EX - 60, y:EY, spd:[700, 1800], life:[.4, .9], colors:['#ffffff', '#ffd04a', '#ff6a3a'], size:12, g:900}, t);
      L.burst({seed:9, n:24, t0:T_HIT + STOP, x:EX, y:EY, spd:[400, 1000], ang:[-1.3, .9], life:[.7, 1.2], g:1800}, t, (x, y, k, i, r1, r2)=>{ ctx.save(); ctx.translate(x, y); ctx.rotate(k * 10 * (r1 - .5)); ctx.fillStyle = r2 > .5 ? '#5a3a1e' : '#8a6a4a'; ctx.fillRect(-8, -6, 16, 12); ctx.restore(); });
      num('48', EX - 40, EY - 150, 120, '#ffd04a', after, clamp(1 - after / .2), 1 - seg(t, T_KO - .1, T_KO + .25));
      L.text('SUPERBONK!', 640, 120, {size:76, color:'#ff8a3a', scale:lerp(2.2, 1, E.back(clamp(after * 4), 2.4)), rot:-.06, alpha:clamp(after * 8) * (1 - seg(t, 5.9, 6.4)), shine:true}); }
    if(t >= T_KO){ const k = t - T_KO; L.text('K.O.', 1010, 330, {size:110, color:'#fff6e4', scale:lerp(2.4, 1, E.back(clamp(k * 5), 3)), rot:.12, alpha:clamp(k * 10), stroke:'#c0303a', lw:16}); if(k < .3) L.flash('#fff', .3 * (1 - k / .3)); }
  },
});
})();
