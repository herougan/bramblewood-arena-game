#!/usr/bin/env node
// 2026-12-01 (package FIELD3-C): a GIF of a Funky Spores burst on the Morel Monarch's real board (7-6) at 390 px: the warp's tint pulse and the
// caps swelling, then four spores (blue, pink, green, blue) arcing to their targets, over the funky ambient layer. As tools/vfx2_frames_2026_11_27.js:
// every Web Animation the burst made is paused and the frames step currentTime, so the pictures are exact. The music warp is sound only.
//   node tools/field3_gif_2026_12_01.js      -> docs/screens/field3/funky-spores.gif
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'docs/screens/field3'), TMP = '/tmp/field3-frames';
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(cp.execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.png':'image/png', '.webp':'image/webp', '.svg':'image/svg+xml', '.css':'text/css', '.woff2':'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bw_sfxVolume','0');";
const OWN = "FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');});";
// the fight, two units a side on the board (debug spawns), the coach tips gone
const BOARD = `(async()=>{ adminModeEnabled = true; switchTab('play'); startConquestMatch('mu', '7-6'); await new Promise(r=> setTimeout(r, 2600));
  const m = matchState, E = m.engine, so = id=> id === 1 ? 'A' : 'B';
  [[1, 'hawthorn-shieldbug'], [1, 'amber-cicada'], [2, 'fungus-gnat-cloud'], [2, 'leopard-slug'], [2, 'planarian-splitter']].forEach(([p, id])=>{ try{ E.debugSpawnCard(m.players, so, p, id, 'left', {}, []); }catch(e){} });
  lastBoardSig = {1:null, 2:null}; renderMatchUI(); await new Promise(r=> setTimeout(r, 900));
  document.querySelectorAll('.coach-tip, .coach-shield, .coach-spotlight, .coach-pointer, .toast, [class*="dialog"], [class*="speech"], [class*="bubble"]').forEach(x=> { if(!x.closest('#battlefieldEl .board-card')) x.remove(); }); })()`;
// the burst as field3Event plays it (the header's warning, then each spore 90 ms apart)
const BURST = `(()=>{ const bf = document.getElementById('battlefieldEl'), caps = hqTileEl('B'), V = FX.V;
  const ts = [...document.querySelectorAll('#rowMine .board-card[data-uid]')].slice(0, 2).concat([...document.querySelectorAll('#rowEnemy .board-card[data-uid]')].slice(0, 2)), cols = ['blue', 'pink', 'green', 'blue'];
  V.funkyTint(bf, {}); V.capsSwell(caps, {}); ts.forEach((t, i)=> V.sporeVolley(caps, t, {colour: cols[i], delay: V.FUNKY_WARP_MS + i*90})); return ts.length; })()`;
(async()=>{
  const w = 390, H = 844; fs.mkdirSync(OUT, {recursive: true}); fs.mkdirSync(TMP, {recursive: true});
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port, b = await pw().chromium.launch({executablePath: EXE});
  const pg = await b.newPage({viewport: {width: w, height: H}, deviceScaleFactor: 1}); const errs = [];
  pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SKIP);
  await pg.goto(`http://127.0.0.1:${port}/`); await pg.waitForFunction(()=> typeof startConquestMatch === 'function' && window.FX && FX.V && FX.V.sporeVolley, null, {timeout: 120000});
  await pg.evaluate(OWN); await pg.evaluate(BOARD);
  const layer = await pg.evaluate(()=> (document.querySelector('#battlefieldEl > .fxv-field') || {}).className || 'none');
  const n = await pg.evaluate(async js=>{ const pre = new Set(document.getAnimations()); const k = (0, eval)(js); await new Promise(r=> setTimeout(r, 30));
    window.__fx = document.getAnimations().filter(a=> !pre.has(a)); window.__fx.forEach(a=> a.pause()); return k; }, BURST);
  const clip = await pg.evaluate(()=>{ const r = document.getElementById('battlefieldEl').getBoundingClientRect(), t = Math.max(0, r.top); return {x: Math.round(r.left), y: Math.round(t), width: Math.round(Math.min(r.width, innerWidth - r.left)), height: Math.round(Math.min(r.height, innerHeight - t))}; });
  const times = Array.from({length: 20}, (_, i)=> i*100), files = [];
  for(const t of times){ await pg.evaluate(t=> window.__fx.forEach(a=>{ try{ a.currentTime = t; }catch(e){} }), t);
    const f = path.join(TMP, `funky-${t}.png`); await pg.screenshot({path: f, clip}); files.push(f); }
  const gif = path.join(OUT, 'funky-spores.gif');
  cp.execFileSync('python3', ['-c', `import sys\nfrom PIL import Image\nfs=sys.argv[2:]\nim=[Image.open(f).convert('RGB') for f in fs]\nim=[im[0]]+im+[im[-1]]*3\npal=im[len(im)//2].quantize(colors=48, method=Image.MEDIANCUT)\nq=[i.quantize(palette=pal, dither=Image.NONE) for i in im]\nq[0].save(sys.argv[1], save_all=True, append_images=q[1:], duration=110, loop=0, optimize=True)`, gif, ...files]);
  console.log(`funky-spores: ${files.length} frames, ${n} spores, ambient ${layer}, ${Math.round(fs.statSync(gif).size / 1024)} KB`);
  fs.copyFileSync(files[13], path.join(TMP, 'funky-mid.png'));
  if(errs.length) console.log('page errors:', errs.slice(0, 5));
  await pg.close(); await b.close(); srv.close();
})();
