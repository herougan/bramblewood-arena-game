#!/usr/bin/env node
// 2026-12-19 (package POWDER2): one frame strip of a front-3 powder set on a real fight board (390 px): the three powder events go through the
// app's renderVfxForEvent back to back (delayForEvent gives 0 ms inside a set), GSAP's global timeline runs at 1/5 speed and the frames are
// taken in real time (about +/-20 ms of game time on a loaded box). Writes /tmp/powder2-frames/strip-<element>.png (frames side by side). Board and setup: tests/vfx2-2026-11-27.js.
//   node tools/powder2_frames_2026_12_19.js [--element poison|sleep|paralysis]
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), TMP = '/tmp/powder2-frames';
const args = process.argv.slice(2), opt = (k, d)=>{ const i = args.indexOf(k); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(cp.execSync('npm root -g').toString().trim(), 'playwright')); } }
const T = fs.readFileSync(path.join(ROOT, 'tests/vfx2-2026-11-27.js'), 'utf8');
const lit = n=>{ const j = T.indexOf('const ' + n + ' = ') + n.length + 9, q = T[j]; let k = j + 1; while(T[k] !== q || T[k - 1] === '\\') k++; return T.slice(j, k + 1); };
const SKIP = eval(lit('SKIP')), OWN = eval(lit('OWNJS')), BOARD = eval(lit('BOARD'));
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.png':'image/png', '.webp':'image/webp', '.svg':'image/svg+xml', '.css':'text/css', '.woff2':'font/woff2'};
(async()=>{
  const el = opt('--element', 'poison'), W = 390, H = 844, times = [0, 120, 240, 360, 480, 600, 720];
  fs.mkdirSync(TMP, {recursive: true});
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port, b = await pw().chromium.launch({executablePath: EXE});
  const pg = await b.newPage({viewport: {width: W, height: H}, deviceScaleFactor: 1}); const errs = [];
  pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SKIP + "localStorage.setItem('bw_sfxVolume','0');");
  const T0 = Date.now(), log = m=> fs.appendFileSync('/tmp/powder2-frames/log.txt', `[${((Date.now() - T0)/1000).toFixed(1)}s] ${m}\n`);
  await pg.route('**/*', r=> r.request().url().startsWith(`http://127.0.0.1:${port}/`) ? r.continue() : r.abort()); // only the local page (an outside request can hold the load)
  await pg.goto(`http://127.0.0.1:${port}/`, {waitUntil: 'domcontentloaded', timeout: 180000}); log('loaded'); await pg.waitForFunction(()=> typeof startConquestMatch === 'function' && window.FX && FX.H, null, {timeout: 120000});
  log('ready'); await pg.evaluate(OWN); log('own'); await pg.evaluate(BOARD); log('board');
  await pg.evaluate(()=> document.querySelectorAll('.coach-tip, .coach-shield, .coach-spotlight, .coach-pointer').forEach(x=> x.remove()));
  const info = await pg.evaluate((el)=>{ const u = window.__u, m = matchState, by = uid=> [1, 2].map(p=> m.players[p]).flatMap(pl=> [...pl.row.left, ...pl.row.center, ...pl.row.right]).find(c=> c.uid === uid);
    const evs = [0, -1, 1].map((o, i)=> ({type:'powder', element: el, key: el + 'Powder', front3: i, front3n: 3, side:'A', uid: u['1:0'], defId: by(u['1:0']).defId, targetSide:'B', targetUid: u['2:' + o], targetDefId: by(u['2:' + o]).defId, amount: 2}));
    const beats = evs.map(ev=> delayForEvent(ev, null));
    gsap.globalTimeline.timeScale(0.2);
    evs.forEach(ev=> renderVfxForEvent(ev));
    const rs = ['1:0', '2:-1', '2:0', '2:1'].map(k=> boardCardEl(u[k]).getBoundingClientRect());
    const x0 = Math.min(...rs.map(r=> r.left)), y0 = Math.min(...rs.map(r=> r.top)), x1 = Math.max(...rs.map(r=> r.right)), y1 = Math.max(...rs.map(r=> r.bottom)), p = rs[0].width*.25;
    return {beats, box: {x: Math.max(0, x0 - p), y: Math.max(0, y0 - p), w: x1 - x0 + 2*p, h: y1 - y0 + 2*p}}; }, el);
  log('events'); const clip = {x: Math.round(info.box.x), y: Math.round(info.box.y), width: Math.round(Math.min(info.box.w, W - info.box.x)), height: Math.round(Math.min(info.box.h, H - info.box.y))};
  const files = [];
  const t1 = Date.now();
  for(const t of times){ const wait = t1 + t*5 - Date.now(); if(wait > 0) await pg.waitForTimeout(wait);
    const f = path.join(TMP, `${el}-${t}.png`); await pg.screenshot({path: f, clip}); files.push(f); }
  const strip = path.join(TMP, `strip-${el}.png`);
  cp.execFileSync('python3', ['-c', `import sys\nfrom PIL import Image, ImageDraw\nfs=sys.argv[2:]\nim=[Image.open(f).convert('RGB') for f in fs]\nw=sum(i.width for i in im)+4*(len(im)-1); h=max(i.height for i in im)+18\nS=Image.new('RGB',(w,h),(255,255,255)); x=0; d=ImageDraw.Draw(S)\nfor f,i in zip(fs,im):\n  S.paste(i,(x,18)); d.text((x+4,3), f.rsplit('-',1)[1].replace('.png',' ms'), fill=(0,0,0)); x+=i.width+4\nS.save(sys.argv[1])`, strip, ...files]);
  console.log(`beats ${info.beats.join(' / ')} ms; strip ${strip}`); if(errs.length) console.log('page errors:', errs.slice(0, 5));
  await pg.close(); await b.close(); srv.close();
})().catch(e=>{ console.error(e); process.exit(1); });
