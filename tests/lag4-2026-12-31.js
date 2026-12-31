// 2026-12-31 (package LAG4): what a fight and a resting page cost. Pins the four causes found with tools/perf/scan.js (SCAN_DEEP) and tools/perf/loops.js, then plays them on fakes.
const fs = require('fs'), path = require('path'), rd = f=> fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
let n = 0, fail = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  FAIL ' + m); } else console.log('  ok ' + m); };
const A = rd('arena_app.js'), noCom = s=> s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

// 1. no stylesheet matches on the style attribute: such a rule makes the browser look through everything below an element at every inline style write, so at every step of every tween
const css = ['arena_template.html', ...fs.readdirSync(path.join(__dirname, '..')).filter(f=> /^bramblewood-.*\.(css|js)$/.test(f)), 'arena_app.js'];
const bad = css.flatMap(f=> (noCom(rd(f)).match(/^.*\[style[*^$~|]?=.*$/gm) || []).filter(l=> !/querySelector|\.closest\(|\.matches\(/.test(l)).map(l=> f + ': ' + l.trim().slice(0, 120)));
ok(!bad.length, 'no rule on [style*=...] in any stylesheet of the game: use a class or a data attribute' + (bad.length ? '\n    ' + bad.join('\n    ') : ''));
const T = rd('arena_template.html');
for(const [css1, js, what] of [['.board-card.is-scattering .owner-edge', "opts.scatter ? 'is-scattering'", 'a beaten row'], ['.conquest-map-item[data-band="fg"]', 'data-band="${mapBandStyle(num)', 'the map list'], ['.res3-pile[data-c="2"]', 'data-c="${Math.min(3, t.n - 1)}"', 'a pile of copies'], ['.ui23-pack-stack[data-n="2"]', 'data-n="${Math.min(3, n - 1)}"', 'a stack of packs'], ['.card-art-img[data-apy]', ' data-apy style="--apy:', 'the art height']]) ok(T.includes(css1) && A.includes(js), what + ': rule and markup agree');
ok(/fxd-r-\$\{k\}:not\(\.fxd-r-alt\)/.test(rd('bramblewood-fx-d.js')) && /RARITY_FX_RIM\.test\(key\) \? 'rarity-tier-top fxd-r-' \+ key/.test(A), 'the rim of a Mythic to Daemonic card goes by class');
{ const f = new Function('RARITY_TIER_BANDS', A.slice(A.indexOf('function rarityTierClass(key){'), A.indexOf('\n', A.indexOf('const RARITY_FX_RIM ='))) + '; return rarityTierClass;')(['starter', 'common', 'uncommon', 'quest', 'rare', 'veryrare', 'superrare', 'epic', 'heroic', 'unique', 'questunique', 'legendary', 'mythic', 'ancient', 'divine', 'void', 'daemonic']);
  ok(f('mythic') === 'rarity-tier-top fxd-r-mythic' && f('legendary') === 'rarity-tier-top' && f('common') === 'rarity-tier-low' && f() === 'rarity-tier-low', 'rarityTierClass: ' + ['mythic', 'legendary', 'common'].map(f).join(' | ')); }
ok(!/\.content-wrap:has\(/.test(noCom(T)), 'the content column asks the page\'s tab, not :has() (looked up again whenever anything was added anywhere)');

// 2. the hand's place is written on the hand's row, never on the page's root (that restyled every element of the page)
ok(!/(documentElement|root)\.style\.setProperty\('--hand-/.test(A) && /class="bottom-play-row[^`]*handVars/.test(A), 'the hand\'s variables live on its row, and a redrawn row starts with the last ones');
{ const rows = [{style: {setProperty(k, v){ rows[0].w = (rows[0].w || 0) + 1; }}}], g = new Function('document', A.slice(A.indexOf('const handVars = {};'), A.indexOf('\n', A.indexOf('const handVars = {};'))) + '; return {handVars, handVarSet};')({querySelectorAll: ()=> rows});
  ok(g.handVarSet('--hand-dx', '3px') === true && g.handVarSet('--hand-dx', '3px') === false && rows[0].w === 1 && g.handVars['--hand-dx'] === '3px', 'the same value is written once'); }

// 3. nothing asks for a frame forever: the snap guard rides on GSAP's ticker while awake, the motes and the map's air ask when the next picture is due, and rest on a timer
const G = A.slice(A.indexOf('(function boardSnapGuard(){'), A.indexOf('function settleStrayBoardCards'));
ok(!/requestAnimationFrame\(tick\)/.test(G) && /gsap\.ticker\.add\(tick\)/.test(G) && /gsap\.ticker\.remove\(tick\)/.test(G), 'snap guard: no frame loop of its own');
{ let now = 0, ticks = new Set(); const el = {hits: 0}; const win = {requestAnimationFrame(){}, addEventListener(){}}, gs = {ticker: {add: f=> ticks.add(f), remove: f=> ticks.delete(f)}, isTweening: ()=> false};
  const S = {matchState: {}}; new Function('window', 'performance', 'hasGsap', 'gsap', 'document', 'S', 'with(S){' + G + '}')(win, {now: ()=> now}, ()=> true, gs, {getElementById: ()=> null, querySelectorAll: ()=> []}, S);
  ok(ticks.size === 0, 'snap guard: asleep after loading'); win.snapGuardWake(); win.snapGuardWake(); ok(ticks.size === 1, 'a render wakes it, once'); now = 1000; ticks.forEach(f=> f()); ok(ticks.size === 1, 'awake a second later'); now = 2600; ticks.forEach(f=> f()); ok(ticks.size === 0, 'asleep 2.5 s after the last render'); win.snapGuardWake(); ok(ticks.size === 1, 'and awake again');
  S.matchState = null; ticks.forEach(f=> f()); ok(ticks.size === 0, 'no match: it lets go'); }
const at = A.indexOf('function setAtmosphere('), F = A.slice(A.indexOf('const frame = t=>{', at), A.indexOf("try{ if(loadAtmosphere()!=='off')", at));
ok((F.match(/bwDrawSoon\(frame\);/g) || []).length === 2 && !/requestAnimationFrame/.test(F) && (F.match(/return nap\(\);/g) || []).length === 5, 'motes: a fight, a list screen, a covered map, Low effects and a hidden tab nap on a timer');
ok(/bwDrawSoon\(ambLoop\)/.test(rd('bramblewood-fx-e.js')), 'the map\'s air draws in the same frame as the motes');
{ let frames = [], timers = []; const g = new Function('setTimeout', 'requestAnimationFrame', 'mapCanvasGap', A.slice(A.indexOf('let drawSoonQ = null;'), A.indexOf('let mapGapAt = ')) + '; return bwDrawSoon;')((f, ms)=> timers.push([f, ms]), f=> frames.push(f), ()=> 48);
  let a = 0, b = 0; const fa = ()=>{ a++; g(fa); }, fb = ()=>{ b++; g(fb); }; g(fa); g(fb); for(let k = 0; k < 5; k++){ timers.splice(0).forEach(x=> x[0]()); frames.splice(0).forEach(f=> f(0)); }
  ok(a === 5 && b === 5 && timers.length === 1 && timers[0][1] === 34, 'two canvases, five pictures: five frames, not ten'); }

// 4. an emoji pip's offset comes from the sheet's table
{ const f = new Function('EMOJI_ATLAS', 'document', A.slice(A.indexOf('const VIS3_PIP_OFF = new Map();'), A.indexOf('function vis3CentrePips')) + '; return vis3PipOffset;')({fluent: {off: {'1f422': [0.01, -0.08], '1f30a': [0, -0.008]}}}, {createElement(){ throw new Error('no canvas'); }});
  ok(JSON.stringify(f({className: 'emoji tw-emoji emoji-fluent emo e-1f422'})) === '[-0.01,0.08]' && f({className: 'emoji tw-emoji emoji-fluent emo e-1f30a'}) === null && f({className: 'emoji tw-emoji emoji-fluent emo e-zzz'}) === null, 'the turtle moves, a centred emoji and an unknown one do not, and no canvas is read'); }
// 5. endless animations: only what the graphics side can play (transform, opacity, a filter without blur or shadow), but for these six
{ const OK = {ctShimmerSweep: 'only under the pointer', evoTargetPulse: 'only while an Evolve card is held', fxdStatic: 'a moment of the pack opener', rarityBandDrift: 'the band itself plays three times (its list also names foilRingShift)', sfxHaze: 'a moment of a hit', ssFrame: 'the Stomping Grounds sprites'};
  const got = require('child_process').execFileSync('python3', [path.join(__dirname, '../tools/perf/idle_css.py')], {encoding: 'utf8'}).split('\n').filter(l=> /^\w/.test(l) && !/^\d/.test(l)).map(l=> l.split(/\s/)[0]);
  const extra = got.filter(k=> !OK[k]); ok(!extra.length, 'no other endless animation runs on the main thread' + (extra.length ? ': ' + extra.join(', ') + ' (put the bright state on a ::before and animate its opacity, or play it var(--sheen-n, 3) times)' : ''));
  ok(/\.board-card\.raging > \.fx-under::before\{/.test(T), 'the Rage ring is a layer of its own: a crowned or invincible unit keeps it');
  ok(/\.card-tile:hover, \.hero-card-big, \.card-pop-visual, \.card-detail-card\{--sheen-n:infinite;\}/.test(T), 'a card\'s shine goes on under the pointer and on the large card'); }
// 6. the pills are written when they change, not every second
{ const f = new Function(A.slice(A.indexOf('function htmlOnce('), A.indexOf('\n', A.indexOf('function htmlOnce('))) + '; return htmlOnce;')(); let w = 0; const el = {set innerHTML(v){ w++; }}; f(el, 'a'); f(el, 'a'); f(null, 'a'); f(el, 'b'); ok(w === 2 && !/innerHTML *!== *(html|h)\b/.test(noCom(A)), 'htmlOnce writes the same markup once'); }
// 7. sounds (LAG5): a warmed cue goes into the queue, one buffer an idle moment, both noise takes; the castle's hit is warmed
ok(/if\(warming\)\{ bakeQ\.push\(\[key, fn, \.\.\.args\]\); return null; \}/ /* SOUNDW1: the baker takes its arguments */.test(A) && /if\(warming\)\{ \[0, 1\]\.forEach\(t=> bakedBuf\(c, base \+ t/.test(A) && /curHQ = true; try\{ K\.hitAt\(4, true\); \}finally\{ curHQ = false; \}/.test(A), 'the first hits of a fight find their sounds baked');
console.log(fail ? `lag4: ${fail} of ${n} FAILED` : `lag4: all ${n} checks passed`); process.exit(fail ? 1 : 0);
