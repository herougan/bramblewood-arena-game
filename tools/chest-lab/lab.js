// 2026-12-24 (package CHESTVID1, owner 12-24 02:35: ">10 videos of chests openings, each with different art, rolling type and special effects"):
// the chest lab's shared parts. A clip is draw(t), a pure function of time, so render.js steps the clock and every frame repeats exactly.
// Reused from the game: the chest sprite rows (bramblewood-fx-v.js CHEST3), the rarity colours (arena_app.js RARITY_DEFS), card art (art/cards),
// battlefield art (art/battlefields), Fluent emoji (assets/emoji/fluent.js), Baloo 2 / Nunito, the SoundKit's synth maths (arena_app.js tone /
// sweep / fnoise / envAt) and a few of its cue recipes. Not part of the game bundle.
'use strict';
(()=>{
const W = 1280, H = 720;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const L = window.L = {W, H, cv, ctx, clips:{}, order:[], ready:false};
L.clip = (id, def)=>{ def.id = id; L.clips[id] = def; L.order.push(id); };

// ---- maths
const clamp = (v, a = 0, b = 1)=> v < a ? a : v > b ? b : v;
const lerp = (a, b, k)=> a + (b - a) * k;
const seg = (t, a, b)=> clamp((t - a) / (b - a));
const E = {
  in2: k=> k * k, in3: k=> k * k * k, in4: k=> k * k * k * k,
  out2: k=> 1 - (1 - k) * (1 - k), out3: k=> 1 - Math.pow(1 - k, 3), out4: k=> 1 - Math.pow(1 - k, 4), out5: k=> 1 - Math.pow(1 - k, 5),
  inOut: k=> k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2,
  inOut3: k=> k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2,
  back: (k, s = 1.70158)=> 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2),
  elastic: k=> k <= 0 ? 0 : k >= 1 ? 1 : Math.pow(2, -10 * k) * Math.sin((k * 10 - .75) * (2 * Math.PI / 3)) + 1,
  bounce: k=>{ const n = 7.5625, d = 2.75; if(k < 1 / d) return n * k * k; if(k < 2 / d) return n * (k -= 1.5 / d) * k + .75; if(k < 2.5 / d) return n * (k -= 2.25 / d) * k + .9375; return n * (k -= 2.625 / d) * k + .984375; },
};
// mulberry32, as tools/social/capture.js seeds the game
const rng = seed=>{ let s = seed >>> 0; return ()=>{ s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const hash = n=>{ const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const noise1 = x=>{ const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u) * 2 - 1; };
Object.assign(L, {clamp, lerp, seg, E, rng, hash, noise1, TAU:Math.PI * 2});
// a bump: 0 before a, up to 1 at the middle, 0 after b
L.bump = (t, a, b)=>{ const k = seg(t, a, b); return Math.sin(k * Math.PI); };
// linear drag + gravity, closed form: where a particle launched at (x0, y0) with (vx, vy) is after a seconds
L.ballistic = (x0, y0, vx, vy, g, d, a)=>{
  if(!d) return [x0 + vx * a, y0 + vy * a + .5 * g * a * a];
  const e = (1 - Math.exp(-d * a)) / d; return [x0 + vx * e, y0 + (vy - g / d) * e + g / d * a];
};
// n particles from one point, each drawn by draw(x, y, k 0..1 of its life, i, r1, r2, r3, age); every particle takes the same randoms, shown or not
L.burst = (o, t, draw)=>{
  const r = rng(o.seed || 1), a0 = o.ang ? o.ang[0] : 0, a1 = o.ang ? o.ang[1] : Math.PI * 2;
  for(let i = 0; i < o.n; i++){
    const ang = lerp(a0, a1, r()), sp = lerp(o.spd[0], o.spd[1], r()), life = lerp(o.life[0], o.life[1], r()), st = o.t0 + (o.stagger || 0) * r();
    const r1 = r(), r2 = r(), r3 = r(), ox = (o.w || 0) * (r() - .5), oy = (o.h || 0) * (r() - .5), age = t - st;
    if(age < 0 || age > life) continue;
    const p = L.ballistic(o.x + ox, o.y + oy, Math.cos(ang) * sp, Math.sin(ang) * sp, o.g || 0, o.drag || 0, age);
    draw(p[0], p[1], age / life, i, r1, r2, r3, age);
  }
};
// a looping field (snow, bubbles, embers, spores): n items, each on its own period, drawn by draw(x, y, k 0..1 of its trip, i, r1, r2)
L.field = (o, t, draw)=>{
  const r = rng(o.seed || 7);
  for(let i = 0; i < o.n; i++){
    const x0 = r() * (o.w || W) + (o.x || 0), per = lerp(o.per[0], o.per[1], r()), ph = r(), r1 = r(), r2 = r();
    const k = ((t / per + ph) % 1 + 1) % 1;
    draw(x0, k, i, r1, r2);
  }
};
// camera shake: amp px decaying over dur from t0
L.shake = (t, t0, dur, amp, f = 34)=>{ const k = seg(t, t0, t0 + dur); if(k <= 0 || k >= 1) return [0, 0]; const d = amp * Math.pow(1 - k, 2); return [noise1(t * f) * d, noise1(t * f + 91.3) * d]; };

// ---- the rarity ladder (arena_app.js RARITY_DEFS, owner 2026-10-12 colour scale)
L.R = {common:['Common', '#8a8f98'], uncommon:['Uncommon', '#3fb950'], rare:['Rare', '#2f6fe0'], veryrare:['Very Rare', '#60b4ff'], superrare:['Super Rare', '#14b8a6'],
  epic:['Epic', '#9333ea'], heroic:['Heroic', '#f97316'], unique:['Unique', '#f59e0b'], legendary:['Legendary', '#facc15'], mythic:['Mythic', '#dc2626'],
  ancient:['Ancient', '#1e3a8a'], divine:['Divine', '#f8fafc'], starter:['Starter', '#9ca3af']};
L.rc = r=> (L.R[r] || L.R.common)[1];
L.rl = r=> (L.R[r] || L.R.common)[0];
// a tier's light for glows: Ancient's deep blue and Common's grey glow brighter than their badge colour
L.rglow = r=> ({ancient:'#4f7cff', common:'#c8ccd4', divine:'#ffffff'})[r] || L.rc(r);
// the chest ladder the grids roll through (CHEST2: commons fast, rares slow)
L.TIERS = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];

// ---- cards: the game's names and rarities (canonical/cards.json; render.js checks them), art from art/cards
L.CARDS = {
  'beaver-feller':['Beaver Feller', 'common'], 'aye-aye-prowler':['Aye-aye Prowler', 'common'], 'cave-olm':['Cave Olm', 'common'], 'pika-hoarder':['Pika', 'common'],
  'mouse-sapper':['Mouse Sapper', 'common'], 'otter-riverguard':['Otter Riverguard', 'common'], 'alpine-swift':['Alpine Swift', 'common'], 'kelpborn-otter':['Kelpborn Otter', 'common'],
  'raccoon-nightcrew':['Raccoon Nightcrew', 'common'], 'forager-ant':['Forager Ant', 'common'],
  'coral-reef-shark':['Coral Reef Shark', 'uncommon'], 'dynamite-packrat':['Packrat', 'uncommon'], 'icefletch-fox':['Icefletch Fox', 'uncommon'], 'amber-cicada':['Cicada', 'uncommon'],
  'mongoose-duelist':['Mongoose Duelist', 'uncommon'], 'pack-mule':['Pack Mule', 'uncommon'], 'scree-goat':['Mountain Goat', 'uncommon'], 'apollo-butterfly':['Apollo Butterfly', 'uncommon'], 'alley-cat':['Alley Cat', 'uncommon'],
  'marching-elephant':['Marching Elephant', 'rare'], 'heartwood-treant':['Heartwood Treant', 'rare'], 'storm-heron':['Storm Heron', 'rare'], 'glass-golem':['Glass Golem', 'rare'],
  'blue-ringed-octopus':['Blue-ringed Octopus', 'rare'], 'geode-scorpion':['Geode Scorpion', 'rare'], 'wolf-pack-runner':['Wolf Pack Runner', 'rare'], 'lichen-tortoise':['Lichen Tortoise', 'rare'], 'otter-scout':['Otter Scout', 'rare'],
  'savanna-cheetah':['Cheetah', 'veryrare'], 'walrus-icebreaker':['Walrus', 'veryrare'], 'shimmerwing-stag':['Shimmerwing Stag', 'veryrare'], 'snow-leopard':['Highland Snow Leopard', 'veryrare'], 'talon-archer':['Red-tailed Hawk', 'veryrare'],
  'snow-owl-sentinel':['Snowy Owl', 'superrare'], 'gilded-swan-knight':['Gilded Swan', 'superrare'], 'lyrebird-mimic':['Superb Lyrebird', 'superrare'], 'fire-drake-hatchling':['Komodo Hatchling', 'superrare'],
  'thunder-lizard':['Thunder Lizard', 'epic'], 'iron-warden':['Iron Badger', 'epic'], 'ironmaw-warwolf':['Ironmaw Warwolf', 'epic'], 'galactic-condor':['Galactic Condor', 'epic'],
  'bumblebee-queen':['Bumblebee Queen', 'epic'], 'ice-fish':['Ice Fish', 'epic'], 'salamander-pyromancer':['Salamander Pyromancer', 'epic'], 'magnate-duck':['The Magnate Duck', 'epic'],
  'caldera-wyrm':['The Caldera Komodo', 'heroic'], 'thistle-baron':['The Thistle Baron', 'heroic'], 'sunspire-sky-sovereign':['Sunspire Sky-Sovereign', 'heroic'],
  'terraumbra':['Terraumbra', 'unique'], 'pink-maus':['Pink Maus', 'unique'],
  'blue-dragon':['Blue Dragon', 'legendary'], 'cathedral-eagle':['Cathedral Eagle', 'legendary'], 'old-willow-of-the-ford':['Old Willow of the Ford', 'legendary'],
  'dragonscale-mail':['Dragonscale Mail', 'legendary'], 'starfall-owl':['Starfall Owl', 'legendary'], 'fathom-leviathan':['Fathom Leviathan', 'legendary'],
  'grovebearer-dragon-turtle':['Grovebearer Dragon-Turtle', 'legendary'], 'egg-red-dragon':['Red Dragon Egg', 'legendary'],
  'red-dragon':['Red Dragon', 'mythic'], 'green-dragon':['Green Dragon', 'mythic'], 'unicorn':['Unicorn', 'mythic'], 'griffin':['Griffin', 'mythic'], 'sphinx':['Sphinx', 'mythic'],
  'black-dragon':['Black Dragon', 'ancient'], 'white-dragon':['White Dragon', 'divine'],
  // the dopamine clips' fighters and the otter set
  'woodland-brawler':['Woodland Brawler', 'veryrare'], 'yeti':['Wild Yak', 'common'], 'honey-bee':['Honey Bee', 'starter'], 'soldier-ant':['Soldier Ant', 'common'], 'war-hound':['War Hound', 'rare'], 'owl-fletcher':['Owl Fletcher', 'rare'],
  'otter-kit':['Otter Kit', 'starter'], 'otter-paddler':['River Otter', 'starter'], 'otter-shieldback':['Otter Shieldback', 'uncommon'], 'otter-centurion':['Otter Centurion', 'rare'], 'otter-royal-guard':['Royal Guard', 'superrare'],
};
L.byRarity = r=> Object.keys(L.CARDS).filter(id=> L.CARDS[id][1] === r);
// a chest tier's pool: Epic also draws Very / Super Rare, Legendary also Heroic / Unique
L.pool = tier=> ({epic:['veryrare', 'superrare', 'epic'], legendary:['heroic', 'unique', 'legendary']}[tier] || [tier]).flatMap(L.byRarity);

// ---- assets
const IMG = {}, waits = [];
L.img = src=>{
  if(IMG[src]) return IMG[src];
  const im = new Image(); IMG[src] = im;
  waits.push(new Promise(res=>{ im.onload = ()=> res(); im.onerror = ()=>{ L.errors.push('missing ' + src); res(); }; }));
  im.src = src; return im;
};
L.errors = [];
const ROOT = '../../';
L.art = id=> L.img(ROOT + 'art/cards/' + id + '.png');
// Fluent emoji (the game's default set, MIT): drawn once to a 128 px canvas
const EMO = {};
L.emo = code=>{
  if(EMO[code]) return EMO[code];
  const c = document.createElement('canvas'); c.width = c.height = 128; EMO[code] = c;
  const svg = window.BW_EMOJI_SETS && BW_EMOJI_SETS.fluent && BW_EMOJI_SETS.fluent.emoji[code];
  if(!svg){ L.errors.push('no emoji ' + code); return c; }
  const im = new Image();
  waits.push(new Promise(res=>{ im.onload = ()=>{ c.getContext('2d').drawImage(im, 0, 0, 128, 128); res(); }; im.onerror = ()=>{ L.errors.push('emoji ' + code); res(); }; }));
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  return c;
};
// the emoji the clips use, by name
L.EM = {leaf:'1f342', maple:'1f341', coin:'1fa99', dust:'2728', gem:'1f48e', key:'1f511', egg:'1f95a', star:'2b50', skull:'1f480', mushroom:'1f344', fire:'1f525',
  snow:'2744', moon:'1f319', shell:'1f41a', blossom:'1f338', rose:'1f339', cherry:'1f352', bell:'1f514', trophy:'1f3c6', crown:'1f451', honey:'1f36f', bolt:'26a1',
  bone:'1f9b4', orb:'1f52e', boom:'1f4a5', gift:'1f381', clover:'1f340', herb:'1f33f', moneybag:'1f4b0', glow:'1f31f', ring:'1f48d', dice:'1f3b2', otter:'1f9a6'};
L.e = name=> L.emo(L.EM[name] || name);
// backgrounds: a battlefield (256 px) or scene (128 px) cut to 16:9 at row `y` (0 top .. 1 bottom), scaled with hard pixels to 1344x756
// (a 5% overscan, so a shake never shows an edge), tinted once
const BG = {};
L.bg = (src, o = {})=>{
  const key = src + JSON.stringify(o); if(BG[key]) return BG[key];
  const im = L.img(ROOT + src), c = document.createElement('canvas'); c.width = 1344; c.height = 756;
  BG[key] = c;
  waits.push(new Promise(res=>{ const go = ()=>{ const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const sw = im.naturalWidth, sh = Math.round(sw * 9 / 16), sy = Math.round((im.naturalHeight - sh) * (o.y == null ? .5 : o.y)), inset = o.inset || 0;
    g.drawImage(im, inset, sy + inset, sw - inset * 2, sh - inset * 2, 0, 0, 1344, 756);
    if(o.tint){ g.globalCompositeOperation = o.blend || 'multiply'; g.fillStyle = o.tint; g.fillRect(0, 0, 1344, 756); g.globalCompositeOperation = 'source-over'; }
    if(o.dark){ g.fillStyle = 'rgba(0,0,0,' + o.dark + ')'; g.fillRect(0, 0, 1344, 756); }
    res(); }; if(im.complete && im.naturalWidth) go(); else im.addEventListener('load', go); im.addEventListener('error', ()=> res()); }));
  return c;
};
L.drawBg = (c, dx = 0, dy = 0)=>{ ctx.imageSmoothingEnabled = false; ctx.drawImage(c, -32 + dx, -18 + dy); };
const FONTS = [['Baloo 2', 'baloo-2-latin-800-normal.woff2', '800'], ['Nunito', 'nunito-latin-800-normal.woff2', '800'], ['Nunito', 'nunito-latin-700-normal.woff2', '700']];
L.load = ()=>{
  Object.keys(L.CARDS).forEach(L.art); Object.keys(L.EM).forEach(L.e); // every card and emoji up front: a card tile is drawn once, so its art must be in
  FONTS.forEach(([fam, file, w])=>{ const f = new FontFace(fam, `url(${ROOT}fonts/${file})`, {weight:w}); document.fonts.add(f); waits.push(f.load().catch(()=> L.errors.push('font ' + file))); });
  return Promise.all(waits).then(()=> Promise.all(waits)); // a background registered while the first wave loaded
};

// ---- cached sprites
const mk = (w, h)=>{ const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
L.mk = mk;
const GLOW = {};
// a soft round light: white core (core 0..1) into the colour, fading out; drawn additive
L.glow = (x, y, r, color, alpha = 1, core = .35)=>{
  const key = color + core; let c = GLOW[key];
  if(!c){ let g; [c, g] = mk(128, 128); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    if(core > 0) gr.addColorStop(0, '#ffffff'); gr.addColorStop(core > 0 ? core : 0, color); gr.addColorStop(.55, hexA(color, .35)); gr.addColorStop(1, hexA(color, 0));
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128); GLOW[key] = c; }
  if(alpha <= 0 || r <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= Math.min(1, alpha); ctx.imageSmoothingEnabled = true;
  ctx.drawImage(c, x - r, y - r, r * 2, r * 2); ctx.restore();
};
const RAYS = {};
// turning light rays (the CHEST1 look: a repeating conic fan masked to a soft disc)
L.rays = (x, y, r, color, alpha, rot = 0, n = 18)=>{
  const key = color + n; let c = RAYS[key];
  if(!c){ let g; [c, g] = mk(512, 512); g.translate(256, 256);
    for(let i = 0; i < n; i++){ const a = i / n * Math.PI * 2, w = Math.PI / n * .55; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 256, a - w, a + w); g.closePath(); g.fillStyle = color; g.fill(); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in';
    const gr = g.createRadialGradient(256, 256, 0, 256, 256, 256); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.3, 'rgba(0,0,0,.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 512, 512); RAYS[key] = c; }
  if(alpha <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= Math.min(1, alpha); ctx.translate(x, y); ctx.rotate(rot); ctx.imageSmoothingEnabled = true;
  ctx.drawImage(c, -r, -r, r * 2, r * 2); ctx.restore();
};
function hexA(hex, a){ const h = hex.replace('#', ''); const n = parseInt(h.length === 3 ? h.split('').map(x=> x + x).join('') : h, 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }
L.hexA = hexA;
L.mix = (a, b, k)=>{ const p = h=>{ const n = parseInt(h.replace('#', ''), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }; const x = p(a), y = p(b);
  return '#' + x.map((v, i)=> Math.round(lerp(v, y[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };
// pixel sprites: rows of palette letters ('.' clear), one canvas pixel each; drawn scaled with hard edges
const SPR = {};
L.spr = (key, rows, pal)=>{
  if(SPR[key]) return SPR[key];
  const w = Math.max(...rows.map(r=> r.length)), [c, g] = mk(w, rows.length);
  rows.forEach((r, y)=> [...r].forEach((ch, x)=>{ if(ch !== '.' && ch !== ' ' && pal[ch]){ g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } }));
  return (SPR[key] = c);
};
L.drawSpr = (c, x, y, px, o = {})=>{
  ctx.save(); ctx.imageSmoothingEnabled = false; if(o.alpha != null) ctx.globalAlpha *= clamp(o.alpha);
  ctx.translate(x, y); if(o.rot) ctx.rotate(o.rot); if(o.sx || o.sy) ctx.scale(o.sx || 1, o.sy || 1);
  const ax = o.ax == null ? .5 : o.ax, ay = o.ay == null ? .5 : o.ay;
  ctx.drawImage(c, -c.width * px * ax, -c.height * px * ay, c.width * px, c.height * px); ctx.restore();
};

// ---- the chest: the game's sprite (bramblewood-fx-v.js chestLid / chestOpen / chestBody, 24 x 20) in twelve kinds
const ROWS = {
  lid:['....kkkkkkkkkkkkkkkk....', '..kkhLIhhhhhhhhhhILhkk..', '.khWWLIWWWWWWWWWWILWWhk.', 'kWWWWLIWWWWWWWWWWILWWWWk', 'kwwwwLIwwwwwwwwwwILwwwwk',
    'kwwwwLIwwwgGGgwwwILwwwwk', 'kddddLIdddgGGgdddILddddk', 'kkkkkkkkkkgGGgkkkkkkkkkk'],
  open:['....kkkkkkgGGgkkkkkk....', '..kkhWWWWWgGGgWWWWWhkk..', '.kddddddddddddddddddddk.', '.kmmmmmmmmmmmmmmmmmmmmk.', 'kddddddddddddddddddddddk',
    'kmmmmmmmmmmmmmmmmmmmmmmk', 'knnnnnnnnnnnnnnnnnnnnnnk', 'kmnnnnnnnnnnnnnnnnnnnnmk'],
  body:['kddddLIdddgkkgdddILddddk', 'kWWWWLIWWggggggWWILWWWWk', 'kwwwwLIwwgGkkGgwwILwwwwk', 'kwwwwLIwwgGkkGgwwILwwwwk', 'kwwwwLIwwggggggwwILwwwwk',
    'kddddLIddddddddddILddddk', 'kWWWWLIWWWWWWWWWWILWWWWk', 'kIwwwLIwwwwwwwwwwILwwwIk', 'kLIwwLIwwwwwwwwwwILwwILk', 'kddddLIddddddddddILddddk', 'kkkkkkkkkkkkkkkkkkkkkkkk', '.kkk................kkk.'],
};
const paint = (rows, pts)=> rows.map((r, y)=> pts.reduce((s, [py, x, ch])=> py === y ? s.slice(0, x) + ch + s.slice(x + 1) : s, r));
const PAL = {k:'#2b1709', d:'#6b3d1c', w:'#9c6230', W:'#c98d4e', h:'#ecc07e', I:'#9aa4b3', L:'#d7dee8', i:'#4a505c', g:'#ffd04a', G:'#b8801a', n:'#1a0d05', m:'#3a1f0c'};
const P = o=> Object.assign({}, PAL, o);
// a domed cap (the mushroom's lid), 28 wide, with white spots
const capRows = (()=>{ const w = 28, h = 9, rows = [];
  for(let y = 0; y < h; y++){ const k = (h - y) / h, hw = Math.round(14 * Math.sqrt(Math.max(0, 1 - k * k * .92))); let r = '';
    for(let x = 0; x < w; x++){ const dx = Math.abs(x + .5 - 14); r += dx > hw ? '.' : dx > hw - 1 || y === 0 ? 'k' : y === h - 1 ? 'k' : y === h - 2 ? 'd' : 'w'; }
    rows.push(r); }
  return paint(rows, [[2, 9, 'h'], [2, 10, 'h'], [3, 9, 'h'], [3, 10, 'h'], [2, 17, 'h'], [3, 17, 'h'], [3, 18, 'h'], [4, 4, 'h'], [5, 4, 'h'], [5, 5, 'h'], [4, 22, 'h'], [5, 22, 'h'], [5, 23, 'h'],
    [5, 13, 'h'], [5, 14, 'h'], [6, 13, 'h'], [6, 14, 'h'], [1, 13, 'W'], [1, 14, 'W'], [2, 12, 'W']]); })();
L.KINDS = {
  wood:{name:'Wooden chest', pal:P({d:'#7a4a22', w:'#b07a40', W:'#d6a060', h:'#f0cf94', L:'#9a6430', I:'#5c3816', g:'#d9b25e', G:'#8a6a2a'})},
  iron:{name:'Iron-Bound chest', pal:PAL},
  gilded:{name:'Gilded chest', pal:P({d:'#5e1c12', w:'#8a3020', W:'#b2442e', h:'#e2806a', L:'#fff0a0', I:'#e0a92a', m:'#4a1408', n:'#22070a'})},
  bramble:{name:'Bramble chest', pal:P({d:'#1f3322', w:'#2e4630', W:'#3f5a3a', h:'#6f8f5a', L:'#9fdc6a', I:'#4f8a3a', g:'#d8a8ff', G:'#7a3fd0', m:'#2a1240', n:'#12061e', t:'#e9f5c0', r:'#e0507a'}),
    marks:{lid:[[2, 4, 't'], [2, 19, 't'], [4, 7, 't'], [4, 16, 't'], [3, 2, 'r'], [5, 21, 'r']], body:[[1, 4, 't'], [3, 7, 't'], [6, 4, 't'], [8, 7, 't'], [1, 19, 't'], [3, 16, 't'], [6, 19, 't'], [8, 16, 't'], [2, 2, 'r'], [2, 3, 'r'], [4, 21, 'r'], [7, 20, 'r']]}},
  tide:{name:'Coral chest', pal:P({k:'#0b1f2b', d:'#1d5560', w:'#2a7b80', W:'#3fa39c', h:'#8fe0cf', I:'#c0466a', L:'#ff8fa8', g:'#fff0d0', G:'#d9a066', n:'#04121a', m:'#0b2a36', b:'#eef6ee', o:'#ff7a5a'}),
    marks:{lid:[[3, 2, 'b'], [4, 3, 'b'], [3, 21, 'b'], [2, 9, 'b'], [5, 15, 'o'], [4, 20, 'o']], body:[[2, 2, 'b'], [3, 3, 'b'], [2, 20, 'b'], [7, 9, 'b'], [8, 10, 'b'], [4, 15, 'o'], [6, 3, 'o'], [8, 13, 'b']]}},
  bone:{name:'Bone chest', pal:P({k:'#231d12', d:'#9a8a6a', w:'#cdbf9e', W:'#e6dcc2', h:'#fff8e8', I:'#7a6c50', L:'#b8aa88', g:'#7dffa8', G:'#1f6a3c', n:'#04100a', m:'#10281a'}),
    marks:{lid:[[4, 8, 'k'], [4, 15, 'k'], [3, 11, 'd'], [3, 12, 'd']], body:[[2, 2, 'k'], [3, 2, 'k'], [2, 21, 'k'], [3, 21, 'k'], [7, 8, 'k'], [7, 15, 'k'], [8, 8, 'k'], [8, 15, 'k']]}},
  frost:{name:'Frost chest', pal:P({k:'#0e2438', d:'#3a78a8', w:'#6aaad6', W:'#9fd6f2', h:'#e6fbff', I:'#bfe8ff', L:'#ffffff', g:'#e8fbff', G:'#6fb0d8', n:'#06121e', m:'#12304a'}),
    marks:{lid:[[1, 8, 'L'], [1, 9, 'L'], [1, 14, 'L'], [1, 15, 'L'], [2, 3, 'L']]}},
  ember:{name:'Ember chest', pal:P({k:'#0a0504', d:'#24130e', w:'#341c14', W:'#4a2a1c', h:'#6e4430', I:'#c2410c', L:'#ffb347', g:'#fff0a0', G:'#ff7a1a', n:'#1a0500', m:'#3a0d02', c:'#ff8a2a', C:'#ffd27a'}),
    marks:{lid:[[3, 3, 'c'], [4, 3, 'c'], [4, 4, 'C'], [3, 13, 'c'], [4, 14, 'c'], [2, 20, 'c'], [3, 20, 'C'], [5, 9, 'c']], body:[[2, 3, 'c'], [3, 3, 'C'], [4, 2, 'c'], [7, 12, 'c'], [8, 12, 'C'], [8, 13, 'c'], [3, 20, 'c'], [4, 20, 'c'], [6, 9, 'c'], [7, 16, 'c'], [8, 16, 'C']]}},
  mushroom:{name:'Mushroom chest', pal:P({k:'#2a0f14', d:'#8a1f2a', w:'#d0343e', W:'#ee5a5a', h:'#fff4e8', I:'#b89a7a', L:'#e8d8c0', g:'#b8ffe0', G:'#3fae8a', n:'#08160f', m:'#173a2c'}),
    body:paint(ROWS.body, [[1, 9, 'W'], [1, 14, 'W']]), lid:capRows, openStyle:'lift',
    bodyPal:P({k:'#2a1a14', d:'#b8a284', w:'#e2d2b4', W:'#f2e6cc', h:'#fff8ea', I:'#a28a6a', L:'#d4c2a2', g:'#b8ffe0', G:'#3fae8a', n:'#08160f', m:'#173a2c'})},
  crystal:{name:'Crystal chest', pal:P({k:'#160c2c', d:'#45288a', w:'#6c46c2', W:'#9a78ea', h:'#e2d4ff', I:'#c4acff', L:'#ffffff', g:'#ffffff', G:'#b088ff', n:'#10061f', m:'#24104a'}),
    marks:{lid:[[2, 3, 'h'], [3, 4, 'h'], [4, 5, 'h'], [2, 15, 'h'], [3, 16, 'h']], body:[[1, 2, 'h'], [2, 3, 'h'], [3, 4, 'h'], [6, 12, 'h'], [7, 13, 'h'], [8, 14, 'h'], [6, 20, 'h'], [7, 21, 'h']]}},
  mimic:{name:'Mimic', pal:P({k:'#1e0c06', d:'#5a2a16', w:'#7e3e1e', W:'#a2582c', h:'#cf8a4e', I:'#4a4a52', L:'#8a8a96', g:'#c9a24a', G:'#6a4a1a', n:'#2a0508', m:'#6a1018', t:'#fff6e0', p:'#e0607a', P:'#b03050'}),
    // its mouth: teeth along both jaws, a tongue
    open:['....kkkkkkgGGgkkkkkk....', '..kkhWWWWWgGGgWWWWWhkk..', '.kddddddddddddddddddddk.', '.ktmtmtmtmtmtmtmtmtmtmk.', 'kmmmmmmmmmmmmmmmmmmmmmmk',
      'kmmmmmmmppppppppmmmmmmmk', 'knnnnnnpPPPPPPPPpnnnnnnk', 'ktntntntntntntntntntntnk']},
  celestial:{name:'Celestial chest', pal:P({k:'#070a24', d:'#141a4a', w:'#1f2a70', W:'#2e3d98', h:'#6a7ad8', I:'#b8862a', L:'#ffe9a0', g:'#fff6c8', G:'#e0b040', n:'#02030f', m:'#0a0e30', s:'#ffffff', S:'#9fb4ff'}),
    marks:{lid:[[2, 9, 's'], [3, 13, 'S'], [4, 3, 's'], [3, 20, 'S'], [5, 15, 's']], body:[[2, 3, 's'], [4, 8, 'S'], [7, 13, 's'], [8, 3, 'S'], [3, 20, 's'], [7, 9, 'S'], [8, 21, 's']]}},
};
const CH = {};
L.chest = id=>{
  if(CH[id]) return CH[id];
  const k = L.KINDS[id], m = k.marks || {};
  const rows = s=> paint(k[s] || ROWS[s], m[s] || []);
  return (CH[id] = {kind:k, lid:L.spr('lid.' + id, rows('lid'), k.pal), open:L.spr('open.' + id, rows('open'), k.pal), body:L.spr('body.' + id, rows('body'), k.bodyPal || k.pal),
    mouth:L.spr('mouth.' + id, rows('open').slice(2), k.pal)});
};
// draws a chest standing on (x, y) (the middle of its feet), px canvas pixels per sprite pixel. s: {open 0/1, lift (px, the lid's hop), sx, sy (squash),
// rot, alpha, shadow 0..1, lidRot (radians, a lifted lid's tilt)}
L.drawChest = (id, x, y, px, s = {})=>{
  const c = L.chest(id), sx = s.sx || 1, sy = s.sy || 1;
  ctx.save(); ctx.imageSmoothingEnabled = false; if(s.alpha != null) ctx.globalAlpha *= clamp(s.alpha);
  if(s.shadow !== 0){ ctx.save(); ctx.globalAlpha *= (s.shadow == null ? 1 : s.shadow) * .45; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(x, y + px * .5, px * 13 * sx, px * 2.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  ctx.translate(x, y); if(s.rot) ctx.rotate(s.rot); ctx.scale(sx, sy);
  const bw = 24 * px;
  ctx.drawImage(c.body, -bw / 2, -12 * px, bw, 12 * px);
  if(s.open && c.kind.openStyle === 'lift'){
    ctx.drawImage(c.mouth, -bw / 2, -18 * px, bw, 6 * px);
    ctx.save(); ctx.translate(0, -12 * px - (s.lift || 0)); if(s.lidRot) ctx.rotate(s.lidRot);
    const lw = c.lid.width * px; ctx.drawImage(c.lid, -lw / 2, -c.lid.height * px + px, lw, c.lid.height * px); ctx.restore();
  } else if(s.open) ctx.drawImage(c.open, -bw / 2, -20 * px, bw, 8 * px);
  else { const lw = c.lid.width * px; ctx.save(); ctx.translate(0, -(s.lift || 0)); if(s.lidRot) ctx.rotate(s.lidRot); ctx.drawImage(c.lid, -lw / 2, -12 * px - c.lid.height * px, lw, c.lid.height * px); ctx.restore(); }
  ctx.restore();
};
// the CHEST1 beat in one function: it drops from above (t0), lands with a squash (land), wobbles n times while the tier's colour leaks from the seam,
// crouches and bursts open at `open`. Returns the chest state at t plus {y offset, seam 0..1, burst 0..1 (since the open)}.
L.chestBeat = (t, o)=>{
  const land = o.land, open = o.open, dropH = o.dropH == null ? 760 : o.dropH;
  let dy = 0, sx = 1, sy = 1, rot = 0, lift = 0, seam = 0, isOpen = t >= open;
  if(t < land){ const k = seg(t, o.t0 == null ? land - .45 : o.t0, land); dy = -dropH * (1 - E.in2(k)); sx = 1 - .08 * k; sy = 1 + .12 * k; }
  else if(t < land + .3){ const k = seg(t, land, land + .3); sx = 1 + .22 * Math.sin(k * Math.PI) * (1 - k * .5); sy = 1 - .2 * Math.sin(k * Math.PI) * (1 - k * .5); }
  const n = o.wobbles || 0, w0 = land + .35, w1 = open - .28;
  if(n && t > w0 && t < w1){ const k = seg(t, w0, w1), ph = k * n; const local = ph % 1;
    rot = Math.sin(local * Math.PI * 2) * .09 * (1 - local) * (.6 + .4 * (Math.floor(ph) + 1) / n); lift = Math.max(0, Math.sin(local * Math.PI)) * o.px * (1.2 + Math.floor(ph) * .5);
    seam = (Math.floor(ph) + Math.max(0, Math.sin(local * Math.PI))) / n; }
  if(t >= w1 && t < open){ const k = seg(t, w1, open); sx = 1 + .12 * E.in2(k); sy = 1 - .14 * E.in2(k); seam = 1; }
  if(isOpen){ const k = seg(t, open, open + .35); sx = 1 - .1 * Math.sin(k * Math.PI); sy = 1 + .16 * Math.sin(k * Math.PI); }
  return {dy, sx, sy, rot, lift, seam, open:isOpen, burst:isOpen ? t - open : -1, landed:t >= land};
};
// the seam's light, as FX.V's .fxv-chest-seam (drawn over a closed chest)
L.seam = (x, y, px, color, k)=>{ if(k <= 0) return; L.glow(x, y - 12 * px, px * (6 + 10 * k), color, .55 * k, .2);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = clamp(k); const g = ctx.createLinearGradient(x - 11 * px, 0, x + 11 * px, 0);
  g.addColorStop(0, hexA(color, 0)); g.addColorStop(.15, color); g.addColorStop(.5, '#ffffff'); g.addColorStop(.85, color); g.addColorStop(1, hexA(color, 0));
  ctx.fillStyle = g; ctx.fillRect(x - 11 * px, y - 12.5 * px, 22 * px, px); ctx.restore(); };
// dust kicked up by a landing
L.dust = (t, t0, x, y, px, color = '#d8c4a0', seed = 3)=> L.burst({seed, n:16, t0, x, y:y - px, spd:[120, 380], ang:[Math.PI * .96, Math.PI * 1.04], life:[.4, .8], drag:4, g:-60, w:px * 18}, t, (bx, by, k, i, r1)=>{
  const s = px * (1.4 + r1 * 1.6) * (1 - k * .5), ga = ctx.globalAlpha; ctx.globalAlpha = ga * .55 * (1 - k); ctx.fillStyle = color; ctx.fillRect(bx - s / 2 + (i % 2 ? 1 : -1) * k * 60 * r1, by - s / 2 - k * 30, s, s); ctx.globalAlpha = ga; });

// ---- text and the shared reveal look
L.font = (size, fam = 'b', weight = 800)=> `${weight} ${size}px ${fam === 'n' ? '"Nunito"' : '"Baloo 2"'}`;
L.text = (s, x, y, o = {})=>{
  const size = o.size || 32;
  ctx.save(); ctx.font = L.font(size, o.font, o.weight); ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
  if(o.alpha != null) ctx.globalAlpha *= clamp(o.alpha);
  ctx.translate(x, y); if(o.rot) ctx.rotate(o.rot); if(o.scale != null) ctx.scale(o.scale, o.scale * (o.sy || 1));
  const dy = size * .06; // Baloo's box sits low: centre the caps
  if(o.shadow !== false){ ctx.fillStyle = o.shadowColor || 'rgba(0,0,0,.45)'; ctx.fillText(s, 0, dy + size * .07); }
  if(o.stroke !== false){ ctx.lineJoin = 'round'; ctx.lineWidth = o.lw || Math.max(3, size * .16); ctx.strokeStyle = o.stroke || '#1a0d05'; ctx.strokeText(s, 0, dy); }
  const col = o.color || '#fff6e4';
  if(o.shine){ const g = ctx.createLinearGradient(0, dy - size * .45, 0, dy + size * .4); g.addColorStop(0, L.mix(col, '#ffffff', .6)); g.addColorStop(.48, L.mix(col, '#ffffff', .2)); g.addColorStop(.52, col); g.addColorStop(1, L.mix(col, '#000000', .18)); ctx.fillStyle = g; }
  else ctx.fillStyle = col;
  ctx.fillText(s, 0, dy);
  ctx.restore();
};
// a card tile (house look: dark wood frame, rarity border, pixel art, parchment name plate, the rarity bar), drawn once at 240 px
const CARDC = {};
L.cardCanvas = (id, o = {})=>{
  const key = id + (o.foil ? '|f' : ''); if(CARDC[key]) return CARDC[key];
  const [c, g] = mk(240, 326), [name, r] = L.CARDS[id] || [id, 'common'], col = L.rc(r);
  rr(g, 0, 0, 240, 326, 20); g.fillStyle = '#2b1709'; g.fill();
  const gr = g.createLinearGradient(0, 0, 240, 326); gr.addColorStop(0, L.mix(col, '#ffffff', .35)); gr.addColorStop(.5, col); gr.addColorStop(1, L.mix(col, '#000000', .35));
  rr(g, 5, 5, 230, 316, 15); g.fillStyle = gr; g.fill();
  rr(g, 11, 11, 218, 218, 8); g.fillStyle = '#1a0d05'; g.fill();
  g.save(); rr(g, 13, 13, 214, 214, 6); g.clip(); g.imageSmoothingEnabled = false; const im = L.art(id); if(im.naturalWidth) g.drawImage(im, 13, 13, 214, 214);
  const sh = g.createLinearGradient(0, 13, 0, 227); sh.addColorStop(0, 'rgba(255,255,255,.12)'); sh.addColorStop(.35, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillRect(13, 13, 214, 214); g.restore();
  rr(g, 11, 235, 218, 46, 8); g.fillStyle = '#f5ecd6'; g.fill();
  let fs = 30; g.font = L.font(fs); while(g.measureText(name).width > 200 && fs > 14){ fs -= 1; g.font = L.font(fs); }
  g.fillStyle = '#2b1709'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, 120, 259 + fs * .06);
  rr(g, 11, 287, 218, 28, 7); g.fillStyle = L.mix(col, '#000000', .15); g.fill();
  const light = ['legendary', 'divine', 'unique', 'common', 'starter', 'veryrare'].includes(r);
  g.font = L.font(17, 'n'); g.fillStyle = light ? '#1a0d05' : '#fff6e4'; g.fillText(L.rl(r).toUpperCase() + (o.foil ? ' · FOIL' : ''), 120, 302);
  return (CARDC[key] = c);
};
function rr(g, x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
L.rr = rr;
let BACK = null;
L.cardBack = ()=>{
  if(BACK) return BACK; const [c, g] = mk(240, 326); rr(g, 0, 0, 240, 326, 20); g.fillStyle = '#2b1709'; g.fill();
  rr(g, 6, 6, 228, 314, 15); const gr = g.createLinearGradient(0, 0, 0, 326); gr.addColorStop(0, '#3f5a3a'); gr.addColorStop(1, '#1f3322'); g.fillStyle = gr; g.fill();
  g.save(); rr(g, 6, 6, 228, 314, 15); g.clip(); g.strokeStyle = 'rgba(233,245,192,.12)'; g.lineWidth = 3;
  for(let i = -10; i < 20; i++){ g.beginPath(); g.moveTo(i * 26, 0); g.lineTo(i * 26 + 330, 330); g.stroke(); g.beginPath(); g.moveTo(i * 26 + 330, 0); g.lineTo(i * 26, 330); g.stroke(); } g.restore();
  rr(g, 18, 18, 204, 290, 10); g.strokeStyle = '#d9b25e'; g.lineWidth = 4; g.stroke();
  g.beginPath(); g.arc(120, 163, 54, 0, Math.PI * 2); g.fillStyle = '#2b1709'; g.fill(); g.strokeStyle = '#d9b25e'; g.lineWidth = 4; g.stroke();
  g.drawImage(L.e('leaf'), 120 - 40, 163 - 40, 80, 80);
  return (BACK = c);
};
// a loot token (FX.V .fxv-chest-tok: dark socket, rarity ring, the emoji, its amount), drawn once at 200 px
const TOKC = {};
L.tokenCanvas = (emo, label, r)=>{
  const key = emo + '|' + label + '|' + r; if(TOKC[key]) return TOKC[key];
  const [c, g] = mk(200, 200), col = L.rc(r);
  rr(g, 4, 4, 192, 192, 22); const gr = g.createRadialGradient(100, 60, 10, 100, 100, 130); gr.addColorStop(0, '#4a3220'); gr.addColorStop(.75, '#1f140b'); g.fillStyle = gr; g.fill();
  g.lineWidth = 8; g.strokeStyle = col; rr(g, 8, 8, 184, 184, 18); g.stroke();
  g.drawImage(L.e(emo), 40, 26, 120, 120);
  if(label){ g.font = L.font(30); const w = g.measureText(label).width + 22; rr(g, 100 - w / 2, 146, w, 40, 10); g.fillStyle = '#2b1709'; g.fill(); g.lineWidth = 3; g.strokeStyle = col; g.stroke();
    g.fillStyle = '#fff6d0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, 100, 168); }
  return (TOKC[key] = c);
};
// draws a card centred on (x, y), w wide. o: {rot, alpha, flip (0 back .. 1 face; the turn is the middle), glow (strength), sheen (0..1 sweep),
// foil (0..1), lift (shadow depth)}
L.drawCard = (id, x, y, w, o = {})=>{
  const h = w * 326 / 240, flip = o.flip == null ? 1 : o.flip, face = flip >= .5, sx = Math.abs(Math.cos(flip * Math.PI)) * (o.sx || 1);
  const r = (L.CARDS[id] || [0, 'common'])[1];
  if(o.glow) L.glow(x, y, w * (1.1 + .25 * o.glow), L.rglow(r), .8 * o.glow, .15);
  ctx.save(); if(o.alpha != null) ctx.globalAlpha *= clamp(o.alpha); ctx.translate(x, y); if(o.rot) ctx.rotate(o.rot); ctx.scale(Math.max(.001, sx), o.sy || 1);
  if(o.lift !== 0){ ctx.save(); ctx.globalAlpha *= .4; ctx.fillStyle = '#000'; rr(ctx, -w / 2 + 6, -h / 2 + 10 * (o.lift || 1), w, h, w * .083); ctx.fill(); ctx.restore(); }
  ctx.imageSmoothingEnabled = true;
  const c = face ? L.cardCanvas(id, o) : L.cardBack(); ctx.drawImage(c, -w / 2, -h / 2, w, h);
  if(face && (o.sheen != null || o.foil)){ ctx.save(); rr(ctx, -w / 2, -h / 2, w, h, w * .083); ctx.clip();
    const ga = ctx.globalAlpha; if(o.foil){ ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = ga * clamp(o.foil) * .85; const f = ctx.createLinearGradient(-w, -h, w, h), off = (o.foilShift || 0);
      ['#ff4d6d', '#ffd166', '#06d6a0', '#4cc9f0', '#b388ff', '#ff4d6d'].forEach((cc, i)=> f.addColorStop(clamp((i / 5 + off) % 1.0001), cc)); ctx.fillStyle = f; ctx.fillRect(-w / 2, -h / 2, w, h);
      // holo stripes: two rainbow cycles running diagonally, added on top
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = ga * clamp(o.foil) * .22; const sh = ((o.foilShift || 0) % 1) * .8;
      const f2 = ctx.createLinearGradient(-w * (1.2 - sh), -h * (1.2 - sh), w * (1.2 + sh), h * (1.2 + sh));
      for(let i = 0; i <= 18; i++) f2.addColorStop(i / 18, ['#ff4d6d', '#ffd166', '#06d6a0', '#4cc9f0', '#b388ff', '#ff4d6d'][i % 6]);
      ctx.fillStyle = f2; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = ga; }
    if(o.sheen != null && o.sheen > 0 && o.sheen < 1){ const sx2 = lerp(-w * 1.2, w * 1.2, o.sheen); ctx.globalCompositeOperation = 'lighter'; const s = ctx.createLinearGradient(sx2 - w * .3, 0, sx2 + w * .3, 0);
      s.addColorStop(0, 'rgba(255,255,255,0)'); s.addColorStop(.5, 'rgba(255,255,255,.75)'); s.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = s; ctx.transform(1, 0, -.35, 1, 0, 0); ctx.fillRect(-w * 2, -h / 2, w * 4, h); }
    ctx.restore(); }
  ctx.restore();
};
L.drawToken = (emo, label, r, x, y, w, o = {})=>{
  if(o.glow) L.glow(x, y, w * (1 + .3 * o.glow), L.rglow(r), .7 * o.glow, .15);
  ctx.save(); if(o.alpha != null) ctx.globalAlpha *= clamp(o.alpha); ctx.translate(x, y); if(o.rot) ctx.rotate(o.rot); if(o.scale) ctx.scale(o.scale, o.scale);
  ctx.imageSmoothingEnabled = true; ctx.drawImage(L.tokenCanvas(emo, label, r), -w / 2, -w / 2, w, w); ctx.restore();
};
// the rarity banner under a reveal: the tier's name big in its colour on a dark ribbon, the card's name under it. k 0..1 entrance
L.banner = (label, sub, r, x, y, k, o = {})=>{
  if(k <= 0) return; const col = L.rc(r), s = lerp(1.7, 1, E.back(clamp(k * 1.6), 2.2)), a = clamp(k * 3);
  const w = o.w || 560;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y);
  ctx.fillStyle = 'rgba(16,9,4,.82)'; rr(ctx, -w / 2 * clamp(k * 2.2), -44, w * clamp(k * 2.2), 88 + (sub ? 40 : 0), 16); ctx.fill();
  ctx.strokeStyle = hexA(r === 'ancient' ? '#4f7cff' : col, .9); ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
  L.text(label.toUpperCase(), x, y - 2, {size:o.size || 64, color:r === 'ancient' ? '#7f9cff' : col, scale:s, alpha:a, stroke:'#120804', shine:true});
  if(sub) L.text(sub, x, y + 52, {size:30, color:'#f5ecd6', alpha:clamp(k * 2 - .4), font:'b'});
};
// a ring that grows (a shockwave): radius r, thickness th
L.ring = (x, y, r, th, color, alpha)=>{ if(alpha <= 0 || r <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= clamp(alpha); ctx.strokeStyle = color; ctx.lineWidth = th; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); };
// a full-screen flash of colour
L.flash = (color, alpha)=>{ if(alpha <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(alpha); ctx.fillStyle = color; ctx.fillRect(0, 0, W, H); ctx.restore(); };
let VIG = null;
L.vignette = (alpha = 1, color)=>{
  if(!VIG){ let g; [VIG, g] = mk(W, H); const gr = g.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .95); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(alpha); ctx.drawImage(VIG, 0, 0); if(color){ ctx.globalCompositeOperation = 'source-atop'; } ctx.restore();
};
// the screen's edges glowing in a colour (strength k), as a frame of soft light
L.edgeGlow = (color, k, width = 160)=>{
  if(k <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = clamp(k);
  const side = (x0, y0, x1, y1, rx, ry, rw, rh)=>{ const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, color); g.addColorStop(1, hexA(color, 0)); ctx.fillStyle = g; ctx.fillRect(rx, ry, rw, rh); };
  side(0, 0, width, 0, 0, 0, width, H); side(W, 0, W - width, 0, W - width, 0, width, H); side(0, 0, 0, width, 0, 0, W, width); side(0, H, 0, H - width, 0, H - width, W, width);
  ctx.restore();
};
// pixel sparks: small squares, colours picked per particle
L.sparks = (o, t)=> L.burst(Object.assign({drag:2.2, g:420}, o), t, (x, y, k, i, r1, r2)=>{
  const cols = o.colors || ['#ffffff'], s = (o.size || 8) * (1 - k * .6) * (r2 > .7 ? 1.5 : 1), ga = ctx.globalAlpha;
  ctx.globalAlpha = ga * clamp((1 - k) * 1.4); ctx.fillStyle = cols[Math.floor(r1 * cols.length)]; ctx.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), s, s); ctx.globalAlpha = ga; });
// the caption: which clip this is, top left, for the review
L.caption = (def, t)=>{
  const s = `${String(def.n).padStart(2, '0')} · ${def.chest} · ${def.roll} · ${def.win}`;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = L.font(17, 'n'); const w = ctx.measureText(s).width + 24;
  ctx.globalAlpha = .82; ctx.fillStyle = 'rgba(12,7,3,.72)'; rr(ctx, 14, 12, w, 32, 10); ctx.fill(); ctx.globalAlpha = 1;
  ctx.fillStyle = '#f5ecd6'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, 26, 29); ctx.restore();
};

// ---- pixel bits shared by the effects (house style: hard-edged pixel sprites)
L.PX = {
  coin:[['..kkkkk..', '.kyyyyyk.', 'kyYYyyyGk', 'kyYyyyyGk', 'kyyyyyyGk', 'kyyyyyyGk', 'kyyyyyGGk', '.kGGGGGk.', '..kkkkk..'],
    ['...kkk...', '..kyyyk..', '..kYyGk..', '..kYyGk..', '..kyyGk..', '..kyyGk..', '..kyGGk..', '..kGGGk..', '...kkk...'],
    ['....k....', '...kyk...', '...kYk...', '...kyk...', '...kyk...', '...kyk...', '...kGk...', '...kGk...', '....k....']],
  petal:['.pp.', 'pPPp', 'pPPp', '.pp.'],
  leaf:['..ll', '.lLl', 'lLl.', 'll..'],
  star:['..w..', '.wyw.', 'wyyyw', '.wyw.', '..w..'],
  skullDie:null,
};
L.coinSpr = f=> L.spr('coin' + f, L.PX.coin[f], {k:'#5a3a0a', y:'#ffd04a', Y:'#fff2a8', G:'#b8801a'});
// a spinning coin at (x, y), phase ph (turns)
L.drawCoin = (x, y, px, ph, alpha = 1)=>{ const q = ((ph % 1) + 1) % 1, f = q < .25 ? 0 : q < .375 ? 1 : q < .625 ? 2 : q < .75 ? 1 : 0; L.drawSpr(L.coinSpr(f), x, y, px, {alpha}); };

// ---- sound: the SoundKit's maths (arena_app.js envAt / waveAt / osc2buf / fnoiseBuf), mixed offline into one buffer per clip
const SR = 48000;
L.SR = SR;
function synth(len, seed){
  const out = new Float32Array(len), rnd = rng(seed || 99);
  const FLOOR = 0.0001;
  const envAt = (t, att, dur, peak)=>{ if(t < 0) return 0; if(t < att) return FLOOR * Math.pow(peak / FLOOR, t / att); if(t < dur) return peak * Math.pow(FLOOR / peak, (t - att) / Math.max(1e-4, dur - att)); return 0; };
  const waveAt = (type, ph)=> type === 'square' ? (ph < .5 ? .8 : -.8) : type === 'sawtooth' ? (2 * ph - 1) * .85 : type === 'triangle' ? (ph < .5 ? 4 * ph - 1 : 3 - 4 * ph) : Math.sin(2 * Math.PI * ph);
  const add = (start, gain, n, fn)=>{ const i0 = Math.round(start * SR); for(let i = 0; i < n; i++){ const j = i0 + i; if(j >= len) break; if(j >= 0) out[j] += fn(i) * gain; } };
  const osc = (start, f0, f1, dur, type, att, gain)=>{ const n = Math.max(1, Math.floor(SR * (dur + .02))), r = f1 && f1 !== f0 ? Math.max(20, f1) / f0 : 1; let ph = 0;
    add(start, gain, n, i=>{ const t = i / SR, f = r === 1 ? f0 : f0 * Math.pow(r, Math.min(1, t / dur)); const v = waveAt(type, ph) * envAt(t, att, dur, 1); ph += f / SR; ph -= Math.floor(ph); return v; }); };
  const P = {base:0, pitch:1,
    tone(f, dur, type, g, delay){ osc(P.base + (delay || 0), f * P.pitch, f * P.pitch, dur, type || 'sine', .01, g || .15); },
    swell(f, dur, type, g, delay, att){ osc(P.base + (delay || 0), f * P.pitch, f * P.pitch, dur, type || 'sine', att || .08, g || .1); },
    sweep(f0, f1, dur, type, g, delay){ osc(P.base + (delay || 0), f0 * P.pitch, Math.max(20, f1 * P.pitch), dur, type || 'sine', .008, g || .12); },
    noise(dur, g){ const n = Math.floor(SR * dur); add(P.base, g || .12, n, i=> (rnd() * 2 - 1) * (1 - i / n)); },
    fnoise(dur, g, o){ o = o || {}; const n = Math.max(1, Math.floor(SR * (dur + .02))), crackle = o.crackle || 0, type = o.type || 'bandpass', Q = o.q || 1, fA = (o.freq || 1200) * P.pitch, fB = (o.freqEnd || o.freq || 1200) * P.pitch;
      const att = o.attack != null ? Math.max(.0005, o.attack) : .01; let x1 = 0, x2 = 0, y1 = 0, y2 = 0, b0 = 1, b1 = 0, b2 = 0, a1 = 0, a2 = 0;
      add(P.base + (o.delay || 0), Math.max(.0002, g), n, i=>{
        if((i & 31) === 0){ const t = i / SR, f = Math.min(SR * .49, Math.max(10, fA * Math.pow(fB / fA, Math.min(1, t / dur)))), w = 2 * Math.PI * f / SR, cw = Math.cos(w), sw = Math.sin(w);
          if(type === 'lowpass' || type === 'highpass'){ const al = sw / (2 * Math.pow(10, Q / 20)), a0 = 1 + al, lp = type === 'lowpass'; b0 = (lp ? (1 - cw) / 2 : (1 + cw) / 2) / a0; b1 = (lp ? 1 - cw : -(1 + cw)) / a0; b2 = b0; a1 = -2 * cw / a0; a2 = (1 - al) / a0; }
          else { const al = sw / (2 * Math.max(1e-4, Q)), a0 = 1 + al; b0 = al / a0; b1 = 0; b2 = -al / a0; a1 = -2 * cw / a0; a2 = (1 - al) / a0; } }
        let v = rnd() * 2 - 1; if(crackle && rnd() < crackle) v *= 6; const y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = y; return y * envAt(i / SR, att, dur, 1); }); },
    rnd,
  };
  return {out, P};
}
// cue recipes: the game's where one fits (named as in arena_app.js SoundKit / bramblewood-fx-v.js CUES), a few new ones in the same primitives
L.SND = {
  // FX.V CHEST1 cues
  chestThud(P){ P.sweep(150, 42, .28, 'sine', .2); P.fnoise(.14, .1, {type:'lowpass', freq:700, freqEnd:160, attack:.002}); P.fnoise(.03, .06, {type:'bandpass', freq:1800, q:2, attack:.001, delay:.01}); P.tone(196, .06, 'triangle', .03, .012); },
  chestRattle(P, j){ j = j | 0; [0, .06, .12].forEach((d, i)=> P.fnoise(.03, .06, {type:'bandpass', freq:900 + i * 250 + j * 120, q:3, attack:.001, delay:d})); P.tone(1200 + j * 180, .04, 'triangle', .02, .15); },
  chestBurst(P, t){ t = t | 0; P.fnoise(.4, .08, {type:'highpass', freq:900, freqEnd:5200, attack:.01}); P.sweep(220, 660, .18, 'triangle', .05); [523, 659, 784, 1046].slice(0, 2 + Math.min(2, t)).forEach((f, i)=> P.tone(f * (1 + t * .06), .42, 'sine', .035, .08 + i * .05)); },
  lootPop(P, i){ i = i | 0; P.sweep(420 + i * 40, 980 + i * 60, .07, 'sine', .05); P.fnoise(.05, .05, {type:'bandpass', freq:1500, q:1.4, attack:.002}); P.tone(1320 + i * 90, .1, 'sine', .025, .06); },
  // SoundKit
  unlockChime(P){ [659, 880, 1319].forEach((f, i)=> P.tone(f, .22, 'triangle', .05, i * .07)); P.tone(1760, .4, 'sine', .03, .22); },
  lockBreak(P){ P.tone(320, .06, 'triangle', .05); P.tone(1900, .08, 'triangle', .04, .02); P.tone(2600, .12, 'sine', .03, .05); },
  woodKnock(P){ P.noise(.03, .09); P.tone(260, .05, 'sine', .09); P.tone(180, .08, 'sine', .06, .035); },
  packReveal(P, tier){ tier = tier | 0; if(tier < 4){ P.tone(523, .18, 'triangle', .045); return; } if(tier < 7){ P.tone(784, .2, 'triangle', .045); P.tone(1175, .28, 'sine', .035, .07); return; }
    const leg = tier >= 11; P.fnoise(leg ? .9 : .5, .025, {type:'highpass', freq:4000, freqEnd:7500, q:.7, crackle:.04, attack:leg ? .35 : .15}); [1047, 1319, 1568].forEach((f, i)=> P.tone(f, .3, 'sine', .035, .05 + i * .06));
    if(leg){ P.swell(392, 1.2, 'triangle', .04, 0, .45); P.swell(587, 1.1, 'sine', .025, .08, .45); P.tone(2093, .6, 'sine', .025, .55); } },
  rareRise(P, legend){ const d = legend ? .7 : .45; P.fnoise(d, .05, {type:'bandpass', freq:1200, freqEnd:6000, q:4, attack:d * .8}); P.sweep(300, legend ? 1200 : 800, d, 'triangle', .05); if(legend) [784, 988, 1175, 1568].forEach((f, i)=> P.tone(f, .4, 'sine', .05, d + i * .06)); },
  heroLevel(P){ P.fnoise(.8, .05, {type:'lowpass', freq:400, freqEnd:1800, attack:.35}); [523, 659, 784, 1047, 1319].forEach((f, i)=> P.tone(f, .45, 'triangle', .07, .25 + i * .09)); P.tone(1568, .9, 'sine', .05, .75); },
  newCard(P){ P.fnoise(.05, .04, {type:'bandpass', freq:3200, freqEnd:5000, q:1.2, attack:.003}); [659, 784, 988, 1319].forEach((f, i)=> P.tone(f, .22, 'triangle', .04, .03 + i * .06)); P.tone(2637, .28, 'sine', .015, .24); },
  achievement(P){ P.tone(392, .5, 'sine', .03); [784, 988, 1319].forEach((f, i)=> P.tone(f, .25, 'triangle', .045, i * .08)); P.tone(2637, .28, 'sine', .015, .22); },
  rewardClaim(P){ [2600, 3100, 2800, 3300, 2950].forEach((f, i)=> P.tone(f, .06, 'triangle', .03, [0, .04, .09, .13, .18][i])); P.tone(180, .08, 'sine', .06, .22); P.fnoise(.04, .04, {type:'lowpass', freq:700, attack:.003, delay:.22}); [784, 1175].forEach((f, i)=> P.tone(f, .2, 'sine', .035, .26 + i * .06)); },
  leaderSlam(P){ P.fnoise(.22, .14, {type:'lowpass', freq:700, freqEnd:90, attack:.002}); P.tone(62, .55, 'sine', .17, 0); [392, 523, 659].forEach(f=> P.tone(f, .3, 'triangle', .04, .07)); P.tone(784, .4, 'triangle', .03, .12); },
  heartbeat(P){ P.sweep(70, 48, .14, 'sine', .13); P.fnoise(.08, .05, {type:'lowpass', freq:180, attack:.004}); P.sweep(64, 44, .16, 'sine', .10, .26); },
  // FX.V CUES
  countTick(P, n){ n = Math.max(1, Math.min(10, n | 0 || 4)); for(let i = 0; i < n; i++) P.tone(880 + i * 70, .025, 'triangle', .02, i * .045); P.tone(1320, .14, 'sine', .03, n * .045 + .02); P.tone(1760, .12, 'sine', .02, n * .045 + .07); },
  tokenTock(P){ P.tone(1100, .03, 'triangle', .025); P.tone(740, .06, 'sine', .025, .04); },
  mightyThud(P){ P.sweep(150, 45, .22, 'sine', .16); P.fnoise(.12, .08, {type:'lowpass', freq:900, freqEnd:200, attack:.002, crackle:.04}); },
  shellCrack(P){ P.fnoise(.03, .12, {type:'highpass', freq:2600, attack:.001}); P.tone(1250, .03, 'triangle', .02, .025); P.sweep(1800, 2600, .08, 'sine', .04, .09); },
  tideLap(P){ P.fnoise(.32, .05, {type:'lowpass', freq:1400, freqEnd:380, attack:.05}); P.sweep(380, 760, .07, 'sine', .04, .16); },
  seaSurge(P){ P.fnoise(1.1, .08, {type:'lowpass', freq:500, freqEnd:1600, attack:.4}); P.sweep(70, 110, 1.0, 'sine', .08); P.fnoise(.5, .06, {type:'bandpass', freq:900, freqEnd:300, q:.7, attack:.05, delay:1.0}); },
  boneClatter(P){ for(let i = 0; i < 7; i++) P.fnoise(.025, .06, {type:'bandpass', freq:1400 + (i % 3) * 600, q:3, attack:.001, delay:i * .07 + P.rnd() * .03}); },
  cageSlam(P){ P.tone(95, .25, 'triangle', .08); P.fnoise(.18, .1, {type:'lowpass', freq:1600, freqEnd:300, attack:.001}); [.16, .21, .27, .34].forEach((d, i)=> P.tone(1800 + i * 230, .03, 'triangle', .02, d)); },
  iceCrack(P){ P.fnoise(.04, .1, {type:'highpass', freq:3500, attack:.001}); P.fnoise(.05, .07, {type:'highpass', freq:2800, attack:.001, delay:.08}); P.tone(3200, .12, 'sine', .02, .12); },
  flameUp(P){ P.fnoise(.3, .06, {type:'bandpass', freq:600, freqEnd:2200, q:.8, attack:.03, crackle:.04}); P.sweep(300, 600, .25, 'triangle', .025); },
  leafSwirl(P){ P.fnoise(.4, .04, {type:'bandpass', freq:1500, freqEnd:3500, q:1.2, attack:.08}); P.sweep(660, 990, .3, 'sine', .02, .1); },
  sigilChime(P){ P.sweep(440, 880, .2, 'sine', .03); [1320, 1760].forEach((f, i)=> P.tone(f, .14, 'sine', .02, .12 + i * .07)); },
  moonChime(P){ [1319, 1760, 2637].forEach((f, i)=> P.tone(f, .3, 'sine', .022, i * .09)); P.sweep(330, 495, .4, 'sine', .02); },
  crownTaDa(P){ [784, 1047, 1568].forEach((f, i)=> P.tone(f, i < 2 ? .07 : .2, 'triangle', .03, i * .08)); P.fnoise(.18, .025, {type:'highpass', freq:5200, attack:.02, delay:.16}); },
  shimmerBounce(P){ [1760, 2349, 2960].forEach((f, i)=> P.tone(f, .12, 'sine', .02, i * .05)); P.fnoise(.12, .03, {type:'highpass', freq:5200, attack:.01}); },
  swiftZip(P){ P.fnoise(.16, .06, {type:'bandpass', freq:900, freqEnd:5200, q:1.4, attack:.004}); P.sweep(500, 1900, .09, 'triangle', .035, .01); },
  sporeWarp(P){ P.sweep(330, 250, .45, 'sine', .03); P.sweep(250, 370, .45, 'sine', .025, .45); P.fnoise(.8, .025, {type:'bandpass', freq:900, freqEnd:400, q:3, attack:.2}); },
  runeHum(P){ P.sweep(160, 640, .9, 'triangle', .035); P.sweep(320, 1280, .9, 'sine', .02); },
  // new (CHESTVID1), same primitives
  tick(P, k){ k = k == null ? 1 : k; P.tone(1400 + 300 * k, .02, 'triangle', .03); P.fnoise(.015, .04, {type:'highpass', freq:3500, attack:.001}); },
  clack(P, k){ k = k || 0; P.fnoise(.03, .07, {type:'bandpass', freq:1100 + k * 200, q:2.5, attack:.001}); P.tone(520 + k * 60, .04, 'triangle', .03); },
  whoosh(P, up){ P.fnoise(.32, .06, {type:'bandpass', freq:up ? 500 : 2600, freqEnd:up ? 3200 : 500, q:1.1, attack:.12}); },
  coin(P, k){ k = k || 0; P.tone(2600 + k * 180, .07, 'sine', .028); P.tone(3900 + k * 150, .05, 'sine', .016, .012); P.fnoise(.02, .025, {type:'highpass', freq:6000, attack:.001}); },
  boing(P, k){ k = k || 0; P.sweep(260 + k * 40, 720 + k * 60, .12, 'sine', .05); P.sweep(720 + k * 60, 520 + k * 40, .1, 'sine', .03, .1); },
  thunder(P){ P.fnoise(.05, .18, {type:'highpass', freq:2000, attack:.001, crackle:.08}); P.fnoise(1.6, .16, {type:'lowpass', freq:420, freqEnd:90, attack:.02, crackle:.02}); P.sweep(80, 38, 1.2, 'sine', .14, .02); },
  zap(P){ P.fnoise(.18, .08, {type:'highpass', freq:3000, freqEnd:1500, attack:.001, crackle:.1}); P.sweep(1800, 300, .16, 'triangle', .03); },
  rocket(P){ P.fnoise(.55, .05, {type:'bandpass', freq:700, freqEnd:3800, q:1.3, attack:.05}); P.sweep(500, 1500, .5, 'sine', .015); },
  boom(P, k){ k = k || 0; P.fnoise(.6, .14, {type:'lowpass', freq:900 - k * 100, freqEnd:80, attack:.002}); P.sweep(110, 40, .5, 'sine', .14); P.fnoise(.9, .03, {type:'highpass', freq:5000, attack:.2, crackle:.12, delay:.15}); },
  scratch(P){ P.fnoise(.16, .05, {type:'bandpass', freq:2400, freqEnd:3400, q:2.2, attack:.01}); },
  pop(P, k){ k = k || 0; P.sweep(380 + k * 50, 900 + k * 90, .06, 'sine', .06); P.fnoise(.03, .05, {type:'bandpass', freq:2000, q:1.5, attack:.001}); },
  crank(P){ P.fnoise(.05, .06, {type:'bandpass', freq:900, q:3, attack:.002}); P.tone(300, .05, 'triangle', .04, .02); P.fnoise(.04, .05, {type:'bandpass', freq:1300, q:3, attack:.002, delay:.09}); },
  chime(P, k){ k = k || 0; const f = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760][k % 10]; P.tone(f * 2, .3, 'sine', .035); P.tone(f * 3, .2, 'sine', .012, .01); },
  slam(P){ P.sweep(160, 38, .4, 'sine', .22); P.fnoise(.3, .16, {type:'lowpass', freq:1100, freqEnd:120, attack:.001, crackle:.05}); P.fnoise(.06, .08, {type:'highpass', freq:3000, attack:.001}); },
  fanfare(P){ [523, 659, 784].forEach((f, i)=> P.tone(f, .16, 'triangle', .05, i * .09)); P.swell(1047, 1.1, 'triangle', .05, .27, .03); P.swell(1319, 1.0, 'sine', .03, .3, .05); P.swell(1568, .9, 'sine', .025, .33, .06); },
  sparkle(P){ for(let i = 0; i < 6; i++) P.tone(2400 + (i * 523) % 1800, .09, 'sine', .014, i * .05); },
  hum(P, d){ P.swell(110, d || 1.5, 'sine', .05, 0, (d || 1.5) * .6); P.swell(165, d || 1.5, 'triangle', .02, 0, (d || 1.5) * .6); },
};
// the clip's cues ([[t, name, ...args]]) into a 16-bit stereo WAV (base64), with a small room (a Freeverb-like tail) and a soft limit
L.wav = ()=>{
  const def = L.cur, cues = (def.cues ? def.cues() : []).slice().sort((a, b)=> a[0] - b[0]), len = Math.ceil(SR * (def.dur + .2));
  const {out, P} = synth(len, 4242);
  cues.forEach(([t, name, ...args])=>{ const f = L.SND[name]; if(!f){ L.errors.push('no cue ' + name); return; } P.base = t; P.pitch = 1; f(P, ...args); });
  const room = (spread)=>{ const combs = [1557, 1617, 1491, 1422].map(d=> ({d:Math.round((d + spread) * SR / 44100), b:null, i:0, f:0})), aps = [556, 441].map(d=> ({d:Math.round((d + spread) * SR / 44100), b:null, i:0}));
    combs.forEach(c=> c.b = new Float32Array(c.d)); aps.forEach(a=> a.b = new Float32Array(a.d)); const wet = new Float32Array(len);
    for(let n = 0; n < len; n++){ const x = out[n] * .25; let s = 0;
      for(const c of combs){ const y = c.b[c.i]; c.f = y * .7 + c.f * .3; c.b[c.i] = x + c.f * .8; c.i = (c.i + 1) % c.d; s += y; }
      for(const a of aps){ const y = a.b[a.i]; a.b[a.i] = s + y * .5; a.i = (a.i + 1) % a.d; s = y - s; }
      wet[n] = s; }
    return wet; };
  const wl = room(0), wr = room(23); let peak = 1e-6; const lch = new Float32Array(len), rch = new Float32Array(len);
  for(let n = 0; n < len; n++){ lch[n] = out[n] + wl[n] * .3; rch[n] = out[n] + wr[n] * .3; peak = Math.max(peak, Math.abs(lch[n]), Math.abs(rch[n])); }
  const g = 1.6 / peak, lim = Math.tanh(1.6), buf = new ArrayBuffer(44 + len * 4), v = new DataView(buf);
  const ws = (o, s)=> [...s].forEach((ch, i)=> v.setUint8(o + i, ch.charCodeAt(0)));
  ws(0, 'RIFF'); v.setUint32(4, 36 + len * 4, true); ws(8, 'WAVE'); ws(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true);
  v.setUint32(24, SR, true); v.setUint32(28, SR * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); ws(36, 'data'); v.setUint32(40, len * 4, true);
  for(let n = 0; n < len; n++){ v.setInt16(44 + n * 4, Math.round(Math.tanh(lch[n] * g) / lim * 30000), true); v.setInt16(46 + n * 4, Math.round(Math.tanh(rch[n] * g) / lim * 30000), true); }
  const u8 = new Uint8Array(buf); let s = ''; for(let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return btoa(s);
};

// ---- the clock
L.frame = t=>{
  const def = L.cur; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.save(); def.draw(Math.max(0, Math.min(def.dur, t))); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  if(L.params.get('caption') !== '0') L.caption(def, t);
  // a soft fade in and out so clips sit well side by side
  L.flash('#000', Math.max(1 - t / .18, (t - (def.dur - .25)) / .25));
};
L.shot = (t, q)=>{ L.frame(t); return cv.toDataURL('image/jpeg', q || .92).split(',')[1]; };
L.meta = ()=>{ const d = L.cur; return {id:d.id, n:d.n, dur:d.dur, chest:d.chest, roll:d.roll, win:d.win, key:d.key || [], errors:L.errors.slice()}; };
L.params = new URLSearchParams(location.search);
L.boot = ()=>{
  const id = L.params.get('clip');
  if(!id || !L.clips[id]){
    cv.style.display = 'none'; const m = document.getElementById('menu'); m.hidden = false;
    m.innerHTML = '<h1>Bramblewood chest lab</h1><p>Each clip is a pure function of time; <code>?clip=ID&amp;t=4.2</code> freezes a frame. Tap a clip to replay it with sound.</p><ol>' +
      L.order.map(k=>{ const d = L.clips[k]; return `<li><a href="?clip=${k}">${d.chest} · ${d.roll} · ${d.win}</a></li>`; }).join('') + '</ol>';
    return;
  }
  L.cur = L.clips[id]; if(L.cur.init) L.cur.init();
  L.load().then(()=>{
    L.ready = true; if(L.params.get('render')) return;
    const tf = L.params.get('t'); if(tf != null){ L.frame(+tf); return; }
    let t0 = performance.now(), audio = null;
    cv.addEventListener('click', ()=>{ try{ if(!audio) audio = new Audio('data:audio/wav;base64,' + L.wav()); audio.currentTime = 0; audio.play(); }catch(e){} t0 = performance.now(); });
    const loop = now=>{ const t = (now - t0) / 1000; L.frame(t % (L.cur.dur + 1)); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  });
};
})();
