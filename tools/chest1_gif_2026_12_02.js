#!/usr/bin/env node
// 2026-12-02 (package CHEST1): a GIF of the full chest opening (FX.V.chestOpen, Effects High) at 390 px: a daily dungeon floor's loot (Maple Leaves,
// Magic Dust, Gold Leaves and an Epic card, so three wobbles and a purple leak). As tools/field3_gif_2026_12_01.js: the chest's timeline is paused
// and the frames step currentTime, so the pictures are exact on a loaded box. Sounds are muted.
//   node tools/chest1_gif_2026_12_02.js [--width 390] [--png]     -> docs/screens/chest1/chest-open-<width>.gif (--png: frames in /tmp/chest1-frames)
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'docs/screens/chest1'), TMP = '/tmp/chest1-frames';
const args = process.argv.slice(2), opt = (k, d)=>{ const i = args.indexOf(k); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(cp.execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.png':'image/png', '.webp':'image/webp', '.svg':'image/svg+xml', '.css':'text/css', '.woff2':'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off'); localStorage.setItem('bw_sfxVolume','0');";
// the loot as the game builds it (chest1Items), the chest started paused (no dwell: it waits for the frames)
const START = `(()=>{ const defs = getCardDefs(), epic = Object.values(defs).find(d=> d.rarity === 'epic' && d.art && !d.locked && !d.test) || Object.values(defs).find(d=> d.rarity === 'epic');
  const items = chest1Items({gold: 120, dust: 40, gems: 3, cards: epic ? [epic.id] : []});
  FX.V.chestOpen(items, {level: 'high', dwell: 0, labels: {aria: TX('ui.ar3-chest'), skip: TX('results.tap-to-skip'), collect: TX('results.raid-claim-collect')}});
  const st = FX.V.chestState(); st.anims.forEach(a=> a.pause()); window.__chest = st; return {total: st.plan.total, settle: st.plan.settle, burst: st.plan.burst, wobbles: st.plan.wobbles, items: items.length, card: epic && epic.id}; })()`;
(async()=>{
  const w = +opt('--width', '390'), H = w < 600 ? 844 : 1024; fs.mkdirSync(OUT, {recursive: true}); fs.mkdirSync(TMP, {recursive: true});
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port, b = await pw().chromium.launch({executablePath: EXE});
  const pg = await b.newPage({viewport: {width: w, height: H}, deviceScaleFactor: 1}); const errs = [];
  pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SKIP);
  await pg.goto(`http://127.0.0.1:${port}/`); await pg.waitForFunction(()=> typeof chest1Items === 'function' && window.FX && FX.V && FX.V.chestOpen, null, {timeout: 120000});
  await pg.evaluate(()=>{ try{ switchTab('play'); }catch(e){} }); await pg.waitForTimeout(1500);
  await pg.evaluate(()=> document.querySelectorAll('.coach-tip, .coach-shield, .coach-spotlight, .coach-pointer, .toast').forEach(x=> x.remove()));
  const info = await pg.evaluate(START); await pg.waitForTimeout(400); // the card art loads
  // the crop: the loot row's top to the button's foot, the full width
  const clip = await pg.evaluate(()=>{ const a = document.querySelector('.fxv-chest-loot').getBoundingClientRect(), f = document.querySelector('.fxv-chest-foot').getBoundingClientRect(), y = Math.max(0, a.top - 60);
    return {x: 0, y: Math.round(y), width: innerWidth, height: Math.round(Math.min(innerHeight - y, f.bottom + 24 - y))}; });
  const times = [], step = 80; for(let t = 0; t <= info.total; t += step) times.push(t); times.push(info.total);
  const files = [];
  for(const t of times){ await pg.evaluate(t=> window.__chest.anims.forEach(a=>{ try{ a.currentTime = t; }catch(e){} }), t);
    const f = path.join(TMP, `chest-${w}-${t}.png`); await pg.screenshot({path: f, clip}); files.push(f); }
  const gif = path.join(OUT, `chest-open-${w}.gif`);
  // a still before, the settled chest held at the end, 80 ms a frame, one palette from a frame with the rays and the loot
  cp.execFileSync('python3', ['-c', `import sys\nfrom PIL import Image\nfs=sys.argv[2:]\nim=[Image.open(f).convert('RGB') for f in fs]\nim=[im[0]]*2+im+[im[-1]]*14\npal=im[-1].quantize(colors=64, method=Image.MEDIANCUT)\nq=[i.quantize(palette=pal, dither=Image.NONE) for i in im]\nq[0].save(sys.argv[1], save_all=True, append_images=q[1:], duration=80, loop=0, optimize=True)`, gif, ...files]);
  console.log(`chest-open-${w}: ${files.length} frames (${JSON.stringify(info)}), ${Math.round(fs.statSync(gif).size / 1024)} KB`);
  if(args.includes('--png')) console.log('frames in ' + TMP);
  await pg.evaluate(()=> FX.V.chestStop());
  if(errs.length) console.log('page errors:', errs.slice(0, 5));
  await pg.close(); await b.close(); srv.close();
})();
