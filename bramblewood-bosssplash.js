// 2027-01-02 (package BIGBOSS1, owner 02:42: "create alt art / splash art for our world bosses. (every 20)"): a big boss's arrival. One painting and one small map of it
// (art/bossart/<boss>.webp, <boss>-map.webp: the upper half says how near each spot is, the lower half what glows or pours; tools/art/boss_splash.py), drawn by one shader
// on one canvas: near and far drift apart (no cut-out layers, so no holes), one thing of its own moves (sand, the cracks under the bear, the wyrm's eye), the name lands, and
// the picture tears in two over the board. Everything is a function of one clock, draw(t): a test or a film sets the clock. The file is fetched when a big boss's map opens.
// Effects None: never called. Low, reduced motion, no WebGL or no map: the painting as a picture (a slow push in at Low, still when motion is off) that fades.
(function(root){
'use strict';
const SW = 1456, SH = 819, LONG = {ms: 3500, in: 520, tear: 2950}, SHORT = {ms: 1500, in: 260, own: [100, 900], name: 260, tear: 1080}, TEAR_TAP = 260;
// c = what the camera pushes toward; top / bot = the colours the painting runs out into on an upright phone; order = where the bear's cracks start
const LOOK = {sand: {k: 0, name: 1250, own: [300, 2500], c: [630, 470], top: [.60, .53, .60], bot: [.27, .16, .08], tint: '#ffd98a', rumble: [[450, 3], [1500, 2]]},
  snow: {k: 1, name: 1950, own: [420, 2150], c: [650, 480], top: [.10, .07, .07], bot: [.08, .05, .04], tint: '#ffc46a', rumble: [[420, 5], [770, 6], [1110, 7], [1460, 9]]},
  ember: {k: 2, name: 1550, own: [300, 2300], c: [560, 470], top: [.10, .09, .15], bot: [.07, .05, .06], tint: '#ff9a4a', rumble: [[850, 4]]}};
const VS = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }';
const FS = `precision highp float;
uniform sampler2D A, M; uniform vec2 R, C, J; uniform vec3 F, TOP, BOT; uniform vec4 Y; uniform float T, P, E, Q, O, K, N, W;
const vec2 S = vec2(1456., 819.);
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1.)), f.x), f.y); }
float dep(vec2 p){ vec2 u = clamp(p / S, .004, .996); return texture2D(M, vec2(u.x, u.y * .5)).r; }
float eff(vec2 p){ vec2 u = p / S; if(u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) return 0.; return texture2D(M, vec2(u.x, .5 + clamp(u.y, .004, .996) * .5)).r; }
float motes(vec2 p, float cell, float r, vec2 v, float sway){ p -= v * T; vec2 g = floor(p / cell), f = fract(p / cell) - .5; float n = h(g); vec2 o = (vec2(h(g + 7.3), h(g + 3.1)) - .5) * .7; o.x += sin(T * 1.6 + n * 6.3) * .12 * sway; return step(.45, n) * smoothstep(r * (.45 + .55 * n), 0., length(f - o) * cell); }
vec2 rim(vec2 o){ return .03 * (1. - exp(-o / .03)); } // past the edge: a sliver of the edge, mirrored and drawn out, then plain colour
vec3 paint(vec2 q){ vec2 u = q / S, lo = max(-u, 0.), hi = max(u - 1., 0.), m = clamp(u, 0., 1.) + rim(lo) - rim(hi); vec3 c = texture2D(A, m).rgb; c = mix(c, TOP, smoothstep(0., .2, lo.y)); return mix(c, BOT, smoothstep(0., .11, hi.y)); }
vec3 scene(vec2 fc){
  vec2 p = F.xy + fc * F.z + J, q = p; float d = .5;
  for(int i = 0; i < 5; i++){ d = dep(q); vec2 to = C + (p - C) / (1. + P * (.015 + .05 * d) + E * (.2 + .03 * d)) - vec2((d - .5) * (P - .35) * 46., 0.); q = i == 0 ? to : mix(q, to, .7); }
  float e = eff(q); vec3 c; vec2 s = q;
  if(K < .5) s.y -= e * 5. * n2(vec2(q.x * .2, q.y * .03 - T * 5.)) * W;
  if(K > 1.5){ vec2 w = (q - vec2(518., 354.)) / vec2(18., 15.); float r = dot(w, w); // the eye: its own lids, slid over it
    if(r < 1. && O < .97){ float slit = O * 1.15 * (1. - w.x * w.x) + .02; if(abs(w.y + .25 * w.x) > slit) s.y += w.y + .25 * w.x < 0. ? -19. : 17.; } }
  c = paint(s);
  if(K < .5){ // sand pours off her back, the pit smokes
    float f = n2(vec2(q.x * .32, q.y * .028 - T * 6.)); c += e * (f * f * 1.3 - .22) * vec3(.62, .5, .28) * W;
    vec2 z = (q - vec2(690., 690.)) / vec2(430., 150.); float u = smoothstep(1., .1, length(z)), dust = n2(q * .012 + vec2(-T * .5, T * .9)) * n2(q * .027 + vec2(T * .3, T * 1.3));
    c = mix(c, vec3(.96, .81, .53), clamp(u * dust * 1.5, 0., .6) * W);
    c += vec3(.5, .42, .25) * W * (motes(q, 64., 2.6, vec2(46., -38.), 1.) + motes(p * 1.1, 130., 5., vec2(120., -60.), 1.) * .8);
  } else if(K < 1.5){ // the gold cracks light up outwards from the paw, one after the other; his eyes come last; snow falls
    float far = q.y < 500. ? 430. : distance(q * vec2(1., 1.5), vec2(705., 1050.)), on = smoothstep(0., 26., O - far), new = on * smoothstep(120., 0., O - far), L = dot(c, vec3(.3, .55, .15));
    c = mix(c, L * vec3(.42, .34, .3), smoothstep(.05, .6, e) * (1. - on)); c += e * vec3(1., .62, .2) * (new * 1.1 + on * (.16 + .12 * sin(T * 5. + q.x * .03)));
    float back = smoothstep(.34, .2, d); vec2 w = vec2(-26., 74.);
    c += vec3(.75, .86, 1.) * W * (back * .5 * motes(p, 42., 1.7, w * .7, 1.) + .8 * motes(p * .92, 96., 3.2, w * 1.5, 1.) + .55 * motes(p * .7, 210., 7., w * 2.6, 1.));
  } else { // the lava breathes, smoke rolls, embers rise; the open eye burns
    float b = .5 + .5 * sin(T * 3.2 + q.x * .013 + q.y * .02); c += e * vec3(1., .42, .1) * (.06 + .4 * b * b) * W;
    float sm = n2(q * .006 + vec2(T * .25, T * .5)) * n2(q * .015 + vec2(-T * .2, T * .8)); c = mix(c, vec3(.2, .16, .2), clamp(sm * 1.3 - .25, 0., .5) * smoothstep(.36, .1, d) * W);
    c += vec3(1., .5, .16) * W * (motes(q, 74., 2.3, vec2(16., -70.), 2.) + motes(p * .9, 150., 4.2, vec2(34., -130.), 2.) * .9);
    c += vec3(1., .55, .12) * exp(-dot(q - vec2(518., 354.), q - vec2(518., 354.)) / 340.) * O * (.3 + .12 * sin(T * 7.));
  }
  float y = fc.y / R.y, x = fc.x / R.x, wide = step(R.y, R.x), low = smoothstep(.56, .97, y) * mix(1., smoothstep(.1, .62, x), wide);
  c = mix(c, BOT * .55, low * .82 * N); float v = length((vec2(x, y) - .5) * vec2(1.1, 1.)); return c * (1. - .5 * smoothstep(.42, .85, v)) + (K > .5 && K < 1.5 ? e * vec3(1., .66, .24) * smoothstep(0., 26., O - distance(q * vec2(1., 1.5), vec2(705., 1050.))) * .75 * N : vec3(0.)) + E * E * .4;
}
void main(){
  vec2 fc = vec2(gl_FragCoord.x, R.y - gl_FragCoord.y);
  if(Q <= 0.){ gl_FragColor = vec4(scene(fc), 1.); return; }
  // the tear: a jagged line from the lower left to the upper right; the halves open from the left like a page, then part
  // Y: the hinge (x, y) where the line leaves on the right, how far the halves have turned about it, how far they have parted
  vec2 n = normalize(vec2(.34 * R.y, R.x)); float cs = cos(Y.z), sn = sin(Y.z); vec4 o = vec4(0.);
  for(int i = 0; i < 2; i++){ float s = i == 0 ? 1. : -1.; vec2 z = fc + n * Y.w * s - Y.xy, p = Y.xy + vec2(cs * z.x + sn * s * z.y, cs * z.y - sn * s * z.x), t = vec2(n.y, -n.x); float a = dot(p - Y.xy, t), g = Y.w + abs(a) * sn, u = max(R.x, R.y) / 1000.;
    float f = (dot(p - Y.xy, n) - (n2(vec2(a / (26. * u), 1.)) - .5) * 26. * u - (n2(vec2(a / (7. * u), 9.)) - .5) * 9. * u) * s, ed = (i == 0 ? 3. : 9.) * u * (.6 + .8 * n2(vec2(a / (11. * u), 4.)));
    if(f < 0.){ vec3 c = scene(p); float gap = smoothstep(0., 6., g); c = mix(c, vec3(.98, .94, .84) - .1 * n2(p * .3), step(-ed, f) * gap); o = vec4(c, 1.); }
    else o = max(o, vec4(0., 0., 0., .42 * smoothstep(26. * u, 0., f) * smoothstep(0., 20., g))); }
  gl_FragColor = vec4(o.rgb * o.a, o.a);
}`;
const clamp = x=> Math.max(0, Math.min(1, x)), out = x=> 1 - Math.pow(1 - clamp(x), 3), band = (t, a, b)=> clamp((t - a) / (b - a));
// the painting's place on the screen: it covers a wide one; on an upright phone the boss and the otter stay in sight (source x 225 to 780) and the painting runs out above and below
function frame(w, h){ const cover = Math.max(w / SW, h / SH), s = w / cover >= 555 ? cover : w / 555, win = w / s, x = Math.min(225, Math.max(0, (SW - win) / 2)), ph = SH * s; return {s, x, y: ph < h ? -(h - ph) * .34 / s : Math.max(0, (SH - h / s) * .5)}; }
function start(cv, art, map, look){
  const gl = cv.getContext('webgl', {alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance'}); if(!gl) return null;
  const sh = (k, s)=>{ const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); return x; }, pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); [art, map].forEach((im, i)=>{ gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k=> gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); });
  const U = {}; 'A M R C J F Y TOP BOT T P E Q O K N W'.split(' ').forEach(k=> U[k] = gl.getUniformLocation(pr, k)); gl.uniform1i(U.A, 0); gl.uniform1i(U.M, 1); gl.uniform2fv(U.C, look.c); gl.uniform3fv(U.TOP, look.top); gl.uniform3fv(U.BOT, look.bot); gl.uniform1f(U.K, look.k);
  return {draw(v){ if(gl.isContextLost()) return false; gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.R, cv.width, cv.height); gl.uniform2f(U.J, v.jx, v.jy); gl.uniform4fv(U.Y, v.Y); gl.uniform3f(U.F, v.x, v.y, v.z); 'TPEQONW'.split('').forEach(k=> gl.uniform1f(U[k], v[k])); gl.drawArrays(gl.TRIANGLES, 0, 3); return true; },
    free(){ const x = gl.getExtension('WEBGL_lose_context'); if(x) x.loseContext(); }};
}
// o: {host, art, map (decoded pictures; map may be missing), look: 'sand' | 'snow' | 'ember', name, kicker, long, still, plain (Effects Low), rate (canvas pixels per CSS pixel), sound(cue), hold (a test sets the clock), alive(), done()}
function play(o){
  const look = LOOK[o.look], X = o.long ? Object.assign({}, look, LONG) : SHORT, el = document.createElement('div'); el.className = 'bspl' + (o.still ? ' is-still' : ''); el.setAttribute('role', 'status'); el.style.setProperty('--tint', look.tint);
  el.innerHTML = '<div class="bspl-half"><div class="bspl-name"><span class="bspl-k"></span><b></b></div></div>'; const half = el.firstChild, nm = half.firstChild; nm.firstChild.textContent = o.kicker; nm.lastChild.textContent = o.name; const wide = x=> [...x].reduce((n, c)=> n + (c > '⺀' ? 1.9 : 1), 0); nm.style.setProperty('--fit', Math.min(1, 17 / wide(o.name)).toFixed(3)); nm.style.setProperty('--fit1', Math.min(1, 9 / Math.max(...o.name.split(/\s+/).map(wide))).toFixed(3));
  let gl = null, cv = null, im = null, w = 0, h = 0, t0 = 0, at = 0, tap = 0, over = false, cue = 0, seen = 0, ease = 1;
  if(!o.still && !o.plain && o.map) try{ cv = document.createElement('canvas'); gl = start(cv, o.art, o.map, look); if(gl) el.prepend(cv); }catch(e){ gl = null; }
  const pic = ()=>{ if(cv) cv.remove(); im = o.art.cloneNode(); im.alt = ''; im.className = 'bspl-pic'; im.decoding = 'sync'; el.prepend(im); el.style.background = `linear-gradient(rgb(${look.top.map(x=> x * 255 | 0)}), rgb(${look.bot.map(x=> x * 255 | 0)}))`; w = 0; };
  if(!gl) pic();
  (o.host || document.body).appendChild(el);
  const size = ()=>{ w = el.clientWidth || innerWidth; h = el.clientHeight || innerHeight; if(gl){ const r = Math.min(o.rate || 1, 1600 / Math.max(w, h)) * ease; cv.width = Math.round(w * r); cv.height = Math.round(h * r); } else { const f = frame(w, h); im.style.cssText = `width:${SW * f.s}px; height:${SH * f.s}px; left:${-f.x * f.s}px; top:${-f.y * f.s}px;`; im.classList.toggle('is-tall', SH * f.s < h - 1); } };
  const draw = t=>{ if(over) return; at = t; if(!w) size();
    const end = tap ? tap + TEAR_TAP : X.ms, tear = tap || X.tear, q = clamp((t - tear) / (end - tear)), turn = .5 * Math.pow(q, 1.7), part = Math.pow(band(q, .3, 1), 2) * (.8 * h + .15 * w), own = band(t, X.own[0], X.own[1]), ni = band(t, X.name, X.name + 260);
    if(gl){ const f = frame(w, h), z = w / cv.width / f.s, k = o.long ? 1 : .43; let sx = 0; look.rumble.forEach(([a, n])=>{ const u = (t - a * k) / 380; if(u > 0 && u < 1) sx += n * (1 - u) * (1 - u); }); if(t > X.name + 120 && t < X.name + 420) sx += 5 * (1 - (t - X.name - 120) / 300);
      const O = look.k === 1 ? [0, 110, 200, 300, 400].reduce((r, v, i)=> i ? r + (v - [0, 110, 200, 300][i - 1]) * out((own - (i - 1) * .2) / .16) : 0, 0) + 190 * out((own - .84) / .16) : look.k === 2 ? out((own - .25) / .22) * (1 - .9 * Math.exp(-Math.pow((own - .62) / .035, 2))) : own;
      if(!gl.draw({x: f.x, y: f.y, z, jx: Math.sin(t * .11) * sx, jy: Math.cos(t * .137) * sx, T: t / 1000, P: o.long ? t / X.ms : .25 + .5 * t / X.ms, E: Math.pow(1 - clamp(t / X.in), 3), Q: q, Y: [cv.width, .33 * cv.height, turn, part * cv.width / w], O, N: out(ni), W: out(t / (X.in * 1.4))})){ gl = null; pic(); size(); } }
    if(!gl && im){ im.style.transform = o.still ? '' : `scale(${(1.01 + .05 * t / X.ms).toFixed(4)})`; el.style.opacity = Math.min(clamp(t / 140), 1 - q); }
    // the name: stamped on with a squash, and it leaves with the lower half
    const s = o.still ? 1 : ni >= 1 ? 1 - .05 * Math.sin(Math.PI * band(t, X.name + 260, X.name + 420)) : 1.6 - .6 * ni * ni; nm.style.opacity = o.still ? 1 : clamp(ni * 2.5); if(gl && q){ const l = Math.hypot(.34 * h, w); half.style.transformOrigin = `${w}px ${.33 * h}px`; half.style.transform = `translate(${(part * .34 * h / l).toFixed(1)}px, ${(part * w / l).toFixed(1)}px) rotate(${-turn}rad)`; }
    nm.style.transform = `scale(${s.toFixed(3)}, ${(ni >= 1 && !o.still ? 1 / s : s).toFixed(3)})`;
    if(!o.still) [[0, 'come'], [X.own[0], look.k === 1 ? 'crack' : look.k === 2 ? 'fire' : 'sand'], [X.name + 200, 'name'], [tear, 'tear']].forEach(([a, c], i)=>{ if(t >= a && !(cue & 1 << i)){ cue |= 1 << i; try{ o.sound && o.sound(c); }catch(e){} } });
    if(t >= end) finish(); };
  const finish = ()=>{ if(over) return; over = true; removeEventListener('resize', size); removeEventListener('keydown', key, true); try{ gl && gl.free(); }catch(e){} el.remove(); try{ o.done && o.done(); }catch(e){} };
  const skip = ()=>{ if(!tap && at < X.tear){ if(at < 90) return finish(); tap = at; } }, key = e=>{ if(/^(Escape|Enter| )$/.test(e.key)){ e.preventDefault(); e.stopPropagation(); skip(); } };
  el.addEventListener('pointerdown', e=>{ e.preventDefault(); skip(); }); addEventListener('resize', size); addEventListener('keydown', key, true);
  const loop = now=>{ if(over) return; if(document.hidden || (o.alive && !o.alive())) return finish(); t0 = t0 || now; if(++seen === 9 && now - t0 > 320){ ease = .6; w = 0; } /* under 28 frames a second: fewer pixels for the rest */ draw(now - t0); requestAnimationFrame(loop); };
  draw(0); if(!o.hold) requestAnimationFrame(loop);
  return {el, draw, skip, finish, get shader(){ return !!gl; }, get over(){ return over; }, ms: X.ms, tear: X.tear};
}
root.BossSplash = {play, frame, LOOK, LONG, SHORT};
})(typeof window !== 'undefined' ? window : globalThis);
