#!/usr/bin/env node
// 2026-12-19 (package CHEST3): a frame strip of each dungeon chest kind opening (FX.V.chestSlots, Effects High), the loot as the game builds it
// (chest1Items). As tools/chest1_gif_2026_12_02.js: the chest's timeline is paused and the frames step currentTime, so the pictures are exact on
// a loaded box. One PNG strip a kind: landed, wobbling, the burst, the slots flying out, all in face-down, settled.
//   node tools/chest3_frames_2026_12_19.js [--width 390] [--height 844] [--kinds wood,iron,gilded,bramble] [--out tests/out/chest3] [--webp]   (--webp: keepers for docs/screens/chest3)
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), args = process.argv.slice(2), opt = (k, d)=>{ const i = args.indexOf(k); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const OUT = path.resolve(ROOT, opt('--out', 'tests/out/chest3')), TMP = '/tmp/chest3-frames';
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(cp.execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.css':'text/css', '.woff2':'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off'); localStorage.setItem('bw_sfxVolume','0');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
// each kind's loot: a plain floor (wood), a richer one (iron), a big haul (gilded), a big haul on a boss with a Legendary card (bramble)
const START = `(kind=>{ const defs = Object.values(getCardDefs()).filter(d=> d.art && !d.test), card = r=> (defs.find(d=> d.rarity === r) || {}).id;
  const R = {wood: {gold: 46, dust: 69}, iron: {gold: 120, dust: 40, gems: 3, blossoms: 12, cards: [card('rare')]}, gilded: {gold: 200, dust: 60, gems: 5, metal: 2, cards: [card('rare'), card('superrare'), card('epic')], egg: 'bird'},
    bramble: {gold: 260, dust: 90, gems: 8, metal: 3, cards: [card('rare'), card('epic'), card('legendary')], egg: 'bird'}}[kind];
  const items = chest1Items(R); items.slots = true; items.moment = kind === 'bramble';
  FX.V.chestSlots(items, {level: 'high', moment: items.moment, dwell: 0, labels: {aria: TX('ui.ar3-chest'), skip: TX('results.tap-to-skip'), collect: TX('results.raid-claim-collect'),
    kinds: {wood: TX('ui.chest3-wood'), iron: TX('ui.chest3-iron'), gilded: TX('ui.chest3-gilded'), bramble: TX('ui.chest3-bramble')}}});
  const st = FX.V.chestState(); st.anims.forEach(a=> a.pause()); window.__chest = st; return st.plan; })`;
(async()=>{
  const w = +opt('--width', '390'), H = +opt('--height', w < 600 ? '844' : '768'); fs.mkdirSync(OUT, {recursive: true}); fs.mkdirSync(TMP, {recursive: true});
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port, b = await pw().chromium.launch({executablePath: EXE});
  const pg = await b.newPage({viewport: {width: w, height: H}, deviceScaleFactor: 1}); const errs = [];
  pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SKIP);
  await pg.goto(`http://127.0.0.1:${port}/`); await pg.waitForFunction(()=> typeof chest1Items === 'function' && window.FX && FX.V && FX.V.chestSlots, null, {timeout: 120000});
  await pg.evaluate(()=>{ try{ switchTab('play'); }catch(e){} }); await pg.waitForTimeout(1500);
  await pg.evaluate(()=> document.querySelectorAll('.coach-tip, .coach-shield, .coach-spotlight, .coach-pointer, .toast').forEach(x=> x.remove()));
  for(const kind of opt('--kinds', 'wood,iron,gilded,bramble').split(',')){
    const plan = await pg.evaluate(START + `(${JSON.stringify(kind)})`); await pg.waitForTimeout(400); // the card art loads
    const allIn = Math.max(...plan.ins) + 170, times = [plan.land + 160, plan.burst - 200, plan.burst + 160, Math.round((plan.burst + allIn)/2) + 60, allIn, plan.total];
    const files = [];
    for(const t of times){ await pg.evaluate(t=> window.__chest.anims.forEach(a=>{ try{ a.currentTime = t; }catch(e){} }), t);
      const f = path.join(TMP, `${kind}-${w}-${t}.png`); await pg.screenshot({path: f}); files.push(f); }
    const strip = path.join(OUT, `chest3-${kind}-${w}${H < w ? 'x' + H : ''}.${args.includes('--webp') ? 'webp' : 'png'}`);
    cp.execFileSync('python3', ['-c', `import sys\nfrom PIL import Image\nout=sys.argv[1]\nim=[Image.open(f).convert('RGB') for f in sys.argv[2:]]\ns=0.5 if im[0].width>=600 and im[0].height>=600 else 0.6\nim=[i.resize((int(i.width*s),int(i.height*s))) for i in im]\nW=sum(i.width for i in im)+8*(len(im)-1)\nc=Image.new('RGB',(W,im[0].height),(20,20,20))\nx=0\nfor i in im:\n  c.paste(i,(x,0)); x+=i.width+8\nc.save(out, quality=80) if out.endswith('.webp') else c.save(out)`, strip, ...files]);
    console.log(`${kind} ${w}: ${plan.rows}x${plan.cols}, ${plan.items} items, wobbles ${plan.wobbles}, burst ${plan.burst} ms, settle ${plan.settle} ms -> ${path.relative(ROOT, strip)}`);
    await pg.evaluate(()=> FX.V.chestStop());
  }
  if(errs.length) console.log('page errors:', errs.slice(0, 5));
  await pg.close(); await b.close(); srv.close();
})();
