#!/usr/bin/env node
// 2026-12-24 (package DOPA2): frame strips of the four moments DOPA2 built (FX.V.levelGift, achvStamp, statCount, sealCrack; docs/design/dopa1-audit-2026-12-23.md
// "After DOPA2"), on the game's own pages and data: started, their tracks paused, then stepped (exact frames on a loaded box). Same harness as
// tools/dopa1_frames_2026_12_23.js.
//   node tools/dopa2_frames_2026_12_24.js [--width 390] [--only level,stamp] [--out tests/out/dopa2] [--webp]   (--webp: keepers for docs/screens/dopa2)
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), args = process.argv.slice(2), opt = (k, d)=>{ const i = args.indexOf(k); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const OUT = path.resolve(ROOT, opt('--out', 'tests/out/dopa2')), TMP = '/tmp/dopa2-frames';
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(cp.execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.css':'text/css', '.woff2':'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off'); localStorage.setItem('bw_sfxVolume','0');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
// a DOPA moment: started, its tracks paused; returns its total
const DOPA = js=> `(async()=>{ ${js}; const st = FX.V.dopaState(); st.freeze(); st.anims.forEach(a=> a.pause()); window.__anims = st.anims; return st.plan.total; })()`;
const GIFT = k=> `{icon: res3LevelRewardIcon('${k}'), name: res3LevelRewardName('${k}')}`;
// a card on a centred stage, as the Forge's centre stage shows it (scaled up)
const CARD = `(()=>{ const d = Object.values(getCardDefs()).find(x=> x.art && x.attack > 2 && x.health > 4 && !x.test) || Object.values(getCardDefs())[0]; const h = document.createElement('div');
  h.className = 'forge-preview-wrap'; h.style.cssText = 'position:fixed; left:50%; top:40%; translate:-50% -50%; scale:1.4; z-index:5000'; h.innerHTML = cardTileHTML(d, {size:'full', extraClass:'forge-preview'}); document.body.appendChild(h); return h.querySelector('.card-tile'); })()`;
// the Achievements page, 12 wins in the save so its first rows are Ready (nothing is claimed)
const ACHV = `(async()=>{ localStorage.setItem('bramblewood_arena_stats', JSON.stringify(Object.assign(loadMatchStats(), {wins: 12}))); homeGo('achievements'); await new Promise(r=> setTimeout(r, 600)); return [...document.querySelectorAll('.achv-tile')].slice(0, 3).map(t=> ({el: t.querySelector('.achv-medal'), tile: t, icon: (t.querySelector('.achv-medal span') || {}).textContent, tier: +((t.className.match(/tier-(\\d)/) || [])[1] || 1)})); })()`;
const NOTE = `(async()=>{ openQuestsModal(); await new Promise(r=> setTimeout(r, 700)); return document.querySelector('#authGateOverlay .qn-note'); })()`;
const SCENES = {
  level: {note:'DOPA2 level gifts: Level 10 (a pack of your tier and the Old Kingdom font)', run:DOPA(`FX.V.levelGift({level:'high', n:10, gifts:[${GIFT('packT')}], opens:[{icon:'🔤', name:TX('ui.dopa2-look', {name: ui16LookName('font', 'kingdom')})}], onOpen:()=>{}, labels:{head:TX('ui.res3-lt-level', {n:10})}})`), frac:[.03, .08, .13, .2, .3, .85]},
  level7: {note:'DOPA2 level gifts: Level 7 (Maple Leaves and Dust)', run:DOPA(`FX.V.levelGift({level:'high', n:7, gifts:[{icon:'🍁', name:TX('ui.res4-lt-leaves', {gold:100, dust:50})}], labels:{head:TX('ui.res3-lt-level', {n:7})}})`), frac:[.05, .12, .2, .6]},
  stamp: {note:'DOPA2 achievement claim: the medal stamps onto its row', run:`(async()=>{ const rows = (await ${ACHV}).slice(0, 1); FX.V.achvStamp(rows, {level:'high'}); const st = FX.V.dopaState(); st.freeze(); st.anims.forEach(a=> a.pause()); window.__anims = st.anims; return st.plan.total; })()`, frac:[.02, .15, .3, .36, .5, .75]},
  stampAll: {note:'DOPA2 Claim all: three medals stamp one after another', run:`(async()=>{ const rows = await ${ACHV}; FX.V.achvStamp(rows, {level:'high'}); const st = FX.V.dopaState(); st.freeze(); st.anims.forEach(a=> a.pause()); window.__anims = st.anims; return st.plan.total; })()`, frac:[.05, .2, .35, .5, .65, .85]},
  count: {note:'DOPA2 Forge level: each stat counts up on the card', run:`(async()=>{ const c = ${CARD}; await new Promise(r=> setTimeout(r, 300)); FX.V.statCount(c, [{k:'atk', icon:'⚔', from:4, to:6}, {k:'hp', icon:'❤', from:10, to:13}], {level:'high'}); const st = FX.V.dopaState(); st.freeze(); st.anims.forEach(a=> a.pause()); window.__anims = st.anims; return st.plan.total; })()`, frac:[.1, .2, .28, .45, .62, .9]},
  seal: {note:'DOPA2 notice claim: the seal (S rank) stamps, trembles and cracks', run:`(async()=>{ const n = await ${NOTE}; FX.V.sealCrack(n, {level:'high', rank:'S', paper:n}); const st = FX.V.dopaState(); st.freeze(); st.anims.forEach(a=> a.pause()); window.__anims = st.anims; return st.plan.total; })()`, frac:[.04, .2, .3, .5, .62, .85]},
  sealPlain: {note:'DOPA2 notice claim: a plain notice (its icon on the seal)', run:`(async()=>{ const n = await ${NOTE}; FX.V.sealCrack(n, {level:'high', icon:'⚔️', paper:n}); const st = FX.V.dopaState(); st.freeze(); st.anims.forEach(a=> a.pause()); window.__anims = st.anims; return st.plan.total; })()`, frac:[.2, .5, .7]},
  levelReduced: {note:'DOPA2 level gifts under reduced motion', run:DOPA(`FX.V.levelGift({level:'reduced', n:7, gifts:[{icon:'🍁', name:TX('ui.res4-lt-leaves', {gold:100, dust:50})}], labels:{head:TX('ui.res3-lt-level', {n:7})}})`), frac:[.03, .3, .95]},
  countReduced: {note:'DOPA2 Forge count under reduced motion', run:`(async()=>{ const c = ${CARD}; await new Promise(r=> setTimeout(r, 300)); FX.V.statCount(c, [{k:'atk', icon:'⚔', from:4, to:6}, {k:'hp', icon:'❤', from:10, to:13}], {level:'reduced'}); const st = FX.V.dopaState(); st.freeze(); st.anims.forEach(a=> a.pause()); window.__anims = st.anims; return st.plan.total; })()`, frac:[.05, .5, .95]},
};
(async()=>{
  const w = +opt('--width', '390'), H = +opt('--height', w < 600 ? '844' : '768'), only = opt('--only', '') ? opt('--only', '').split(',') : Object.keys(SCENES);
  fs.mkdirSync(OUT, {recursive: true}); fs.mkdirSync(TMP, {recursive: true});
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port, b = await pw().chromium.launch({executablePath: EXE});
  const errs = [];
  for(const name of only){
    const sc = SCENES[name]; if(!sc){ console.log('no scene', name); continue; }
    const ctx = await b.newContext({viewport: {width: w, height: H}, deviceScaleFactor: 1}), pg = await ctx.newPage();
    pg.on('pageerror', e=> errs.push(name + ': ' + e)); await pg.addInitScript(SKIP);
    await pg.goto(`http://127.0.0.1:${port}/`); await pg.waitForFunction(()=> typeof switchTab === 'function' && window.FX && FX.V && FX.V.levelGift, null, {timeout: 180000});
    await pg.evaluate(()=>{ try{ switchTab('play'); }catch(e){} dopaQ.length = 0; FX.V.dopaStop(); }); await pg.waitForTimeout(1500);
    await pg.evaluate(()=>{ document.querySelectorAll('.coach-tip, .coach-shield, .coach-spotlight, .coach-pointer, .toast').forEach(x=> x.remove()); dopaQ.length = 0; FX.V.dopaStop(); });
    const files = [], shot = async tag=>{ const f = path.join(TMP, `${name}-${w}-${tag}.png`); await pg.screenshot({path: f}); files.push(f); };
    const total = await pg.evaluate(sc.run); await pg.waitForTimeout(400);
    await pg.evaluate(()=> document.querySelectorAll('.toast').forEach(x=> x.remove()));
    for(const fr of sc.frac){ const t = Math.round(total*fr); await pg.evaluate(t=> window.__anims.forEach(a=>{ try{ a.currentTime = t; }catch(e){} }), t); await pg.waitForTimeout(60); await shot(t); }
    await pg.evaluate(()=> FX.V.dopaStop());
    const strip = path.join(OUT, `dopa2-${name}-${w}.${args.includes('--webp') ? 'webp' : 'png'}`);
    cp.execFileSync('python3', ['-c', `import sys\nfrom PIL import Image\nout=sys.argv[1]\nim=[Image.open(f).convert('RGB') for f in sys.argv[2:]]\ns=0.5 if im[0].width>=600 else 0.6\nim=[i.resize((int(i.width*s),int(i.height*s))) for i in im]\nW=sum(i.width for i in im)+8*(len(im)-1)\nc=Image.new('RGB',(W,im[0].height),(20,20,20))\nx=0\nfor i in im:\n  c.paste(i,(x,0)); x+=i.width+8\nc.save(out, quality=80) if out.endswith('.webp') else c.save(out)`, strip, ...files]);
    console.log(`${name} ${w}: ${sc.note} -> ${path.relative(ROOT, strip)}`);
    await ctx.close();
  }
  if(errs.length) console.log('page errors:', errs.slice(0, 8));
  await b.close(); srv.close();
})();
