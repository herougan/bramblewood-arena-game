#!/usr/bin/env node
// 2026-12-02 (package PERSONAL3): a GIF of a skinned card landing on the board at 390 px (Effects High): House Cat in Hearth Glow with the Leaf Swirl
// arrival. The card drops into its slot (a stand-in for the game's fly-in), then the game's own landing runs (playLandingImpact: the squash, the skin's
// rim pulse, the arrival). As tools/chest1_gif_2026_12_02.js: every animation is paused and stepped (currentTime), so frames are exact; sounds muted.
//   node tools/personal3_gif_2026_12_02.js [--png]     -> docs/screens/personal3/skinned-play-390.gif (--png: frames in /tmp/personal3-frames)
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'docs/screens/personal3'), TMP = '/tmp/personal3-frames';
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(cp.execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.png':'image/png', '.webp':'image/webp', '.svg':'image/svg+xml', '.css':'text/css', '.woff2':'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off'); localStorage.setItem('bramblewood_sfx_muted','1');";
const WEAR = `(()=>{ const C = BramblewoodCosmetics; ['card-skin:house-cat-hearth-glow', 'arrival:leaf-swirl', 'card-back:clover-patch'].forEach(id=> C.grant(id, 'gif'));
  C.wear('skin:house-cat', 'card-skin:house-cat-hearth-glow'); C.wear('arrival', 'arrival:leaf-swirl'); C.wear('card-back', 'card-back:clover-patch'); return 1; })()`;
(async()=>{
  const w = 390; fs.mkdirSync(OUT, {recursive: true}); fs.mkdirSync(TMP, {recursive: true});
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port, b = await pw().chromium.launch({executablePath: EXE});
  const pg = await b.newPage({viewport: {width: w, height: 844}, deviceScaleFactor: 1}); const errs = [];
  pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SKIP);
  await pg.goto(`http://127.0.0.1:${port}/`); await pg.waitForFunction(()=> typeof p3Landed === 'function' && window.FX && FX.V && FX.V.cardArrival, null, {timeout: 120000});
  await pg.evaluate(WEAR);
  await pg.evaluate(()=>{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); playSubTab = 'arena'; switchTab('play'); startMatch('ai'); }); await pg.waitForTimeout(1500);
  await pg.evaluate(()=> document.querySelectorAll('.vs-screen').forEach(e=> e.click())); await pg.waitForTimeout(1800);
  await pg.evaluate(()=> document.querySelectorAll('.coach-tip, .coach-shield, .coach-spotlight, .coach-pointer, .toast, .field-fx, .fxb-flayer, .init-coin').forEach(x=> x.remove())); // a clear floor (the arena's random field)
  // the card in the middle slot of your row, hidden until its drop starts
  const clip = await pg.evaluate(()=>{ const row = document.getElementById('rowMine'); row.insertAdjacentHTML('beforeend', boardCardHTML({uid: 9911, defId: 'house-cat', hp: 3, maxHp: 3, atk: 3, wait: 0}, getCardDefs(), {pid: 1}));
    const el = row.querySelector('.board-card[data-uid="9911"]'), mid = row.querySelectorAll('.board-card.empty-slot')[1]; if(mid) mid.replaceWith(el);
    el.style.opacity = '0'; el.scrollIntoView({block: 'center'}); const r = el.getBoundingClientRect(), pad = 70;
    return {x: 0, y: Math.max(0, Math.round(r.top - pad - 30)), width: innerWidth, height: Math.round(r.height + pad*2 + 30)}; });
  await pg.waitForTimeout(500); // the art loads
  const files = []; let k = 0; const shot = async()=>{ const f = path.join(TMP, `p3-${String(k++).padStart(3, '0')}.png`); await pg.screenshot({path: f, clip}); files.push(f); };
  // the drop (280 ms), stepped
  await pg.evaluate(()=>{ const el = document.querySelector('.board-card[data-uid="9911"]'); el.style.opacity = ''; window.__drop = el.animate([{translate: '0 -70px', scale: '.55', opacity: 0}, {translate: '0 0', scale: '1.08', opacity: 1, offset: .82}, {translate: '0 0', scale: '1', opacity: 1}], {duration: 280, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'both'}); window.__drop.pause(); });
  for(let t = 0; t <= 280; t += 40){ await pg.evaluate(t=> window.__drop.currentTime = t, t); await shot(); }
  // the game's landing; then every animation it started is stepped
  await pg.evaluate(()=>{ window.__drop.cancel(); const before = new Set(document.getAnimations()); playLandingImpact(9911); window.__land = document.getAnimations().filter(a=> !before.has(a)); window.__land.forEach(a=> a.pause()); });
  for(let t = 0; t <= 1000; t += 40){ await pg.evaluate(t=> window.__land.forEach(a=>{ try{ a.currentTime = t; }catch(e){} }), t); await shot(); }
  const gif = path.join(OUT, `skinned-play-${w}.gif`);
  cp.execFileSync('python3', ['-c', `import sys\nfrom PIL import Image\nfs=sys.argv[2:]\nim=[Image.open(f).convert('RGB') for f in fs]\nim=[im[0]]*3+im+[im[-1]]*12\npal=im[len(im)//3].quantize(colors=96, method=Image.MEDIANCUT)\nq=[i.quantize(palette=pal, dither=0) for i in im]\nq[0].save(sys.argv[1], save_all=True, append_images=q[1:], duration=50, loop=0, optimize=True)`, gif, ...files]);
  console.log(`skinned-play-${w}: ${files.length} frames, ${Math.round(fs.statSync(gif).size / 1024)} KB`);
  if(errs.length) console.log('page errors:', errs.slice(0, 5));
  await pg.close(); await b.close(); srv.close();
})();
