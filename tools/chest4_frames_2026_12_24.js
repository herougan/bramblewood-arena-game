#!/usr/bin/env node
// 2026-12-24 (package CHEST4): a frame strip (and with --mp4 a 30 fps video) of a dungeon chest's slot show (FX.V.chestSlots, Effects High), the loot as the
// game builds it (chest1Items: Leaves, Dust, Gold Leaves, Materia and cards). As tools/chest3_frames_2026_12_19.js the show's timeline is paused and the frames
// step currentTime, so the pictures are exact on a loaded box (sound is not recorded).
//   node tools/chest4_frames_2026_12_24.js [--width 390] [--height 844] [--kind gilded] [--loot big|plain] [--seed 7] [--out tests/out/chest4] [--webp] [--mp4]
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), args = process.argv.slice(2), opt = (k, d)=>{ const i = args.indexOf(k); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const OUT = path.resolve(ROOT, opt('--out', 'tests/out/chest4')), TMP = '/tmp/chest4-frames';
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(cp.execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.css':'text/css', '.woff2':'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off'); localStorage.setItem('bw_sfxVolume','0');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
// big: a boss floor's haul with a Legendary card, two Epic+ cards and Materia; plain: a floor's Leaves and Dust
const START = `((kind, loot, seed)=>{ const defs = Object.values(getCardDefs()).filter(d=> d.art && !d.test && d.cardType !== 'materia'), card = r=> (defs.find(d=> d.rarity === r) || {}).id;
  const R = loot === 'plain' ? {gold: 46, dust: 69, gems: 2} : {gold: 240, dust: 90, gems: 6, metal: 2, cards: [card('rare'), card('epic'), card('heroic'), card('legendary')], materia: {'iron-shard': 2, 'river-pearl': 1}};
  const items = chest1Items(R); items.slots = true;
  const ladder = ROAD_RARITY_STEPS.map(k=>{ const d = rarityDef(k); return {name: _t(d.label), color: d.color}; });
  FX.V.chestSlots(items, {kind, seed, level: 'high', dwell: 0, labels: {aria: TX('ui.ar3-chest'), skip: TX('results.tap-to-skip'), collect: TX('results.raid-claim-collect'), ladder,
    kinds: {wood: TX('ui.chest3-wood'), iron: TX('ui.chest3-iron'), gilded: TX('ui.chest3-gilded'), bramble: TX('ui.chest3-bramble')}}});
  const st = FX.V.chestState(); st.anims.forEach(a=> a.pause()); window.__chest = st; return st.plan; })`;
(async()=>{
  const w = +opt('--width', '390'), H = +opt('--height', w < 600 ? '844' : '768'), kind = opt('--kind', 'gilded'), loot = opt('--loot', 'big'), seed = +opt('--seed', '7');
  fs.mkdirSync(OUT, {recursive: true}); fs.rmSync(TMP, {recursive: true, force: true}); fs.mkdirSync(TMP, {recursive: true});
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port, b = await pw().chromium.launch({executablePath: EXE});
  const pg = await b.newPage({viewport: {width: w, height: H}, deviceScaleFactor: 1}); const errs = [];
  pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SKIP);
  await pg.goto(`http://127.0.0.1:${port}/`); await pg.waitForFunction(()=> typeof chest1Items === 'function' && window.FX && FX.V && FX.V.chestSlots, null, {timeout: 120000});
  await pg.evaluate(()=>{ try{ switchTab('play'); }catch(e){} }); await pg.waitForTimeout(1500);
  await pg.evaluate(()=> document.querySelectorAll('.coach-tip, .coach-shield, .coach-spotlight, .coach-pointer, .toast').forEach(x=> x.remove()));
  const plan = await pg.evaluate(START + `(${JSON.stringify(kind)}, ${JSON.stringify(loot)}, ${seed})`); await pg.waitForTimeout(600); // the card art loads
  const go = t=> pg.evaluate(t=> window.__chest.anims.forEach(a=>{ try{ a.currentTime = t; }catch(e){} }), t);
  const lastIn = Math.max(...plan.ins), lowLand = Math.min(...plan.lands), allLand = Math.max(...plan.lands), top = plan.climbs[0];
  const times = [plan.land + 160, plan.burst + 200, lastIn + 200, lowLand + 300, plan.s[0] + top.pings[Math.max(0, top.pings.length - 3)] + 40, allLand + 60, plan.moved ? plan.sortAt + plan.sortMs/2 : allLand + 200,
    Math.round((plan.flips[plan.flips.length - 1] + plan.flips[1]) / 2), plan.great ? plan.hit + 30 : plan.flips[0] - 60, plan.flips[0] + 140, plan.total];
  const files = [];
  for(const t of times){ await go(t); const f = path.join(TMP, `${kind}-${w}-${t}.png`); await pg.screenshot({path: f}); files.push(f); }
  const tag = `chest4-${kind}-${loot}-${w}${H < w ? 'x' + H : ''}`, strip = path.join(OUT, `${tag}.${args.includes('--webp') ? 'webp' : 'png'}`);
  cp.execFileSync('python3', ['-c', `import sys\nfrom PIL import Image\nout=sys.argv[1]\nim=[Image.open(f).convert('RGB') for f in sys.argv[2:]]\ns=0.5 if im[0].width>=600 and im[0].height>=600 else 0.6\nim=[i.resize((int(i.width*s),int(i.height*s))) for i in im]\nW=sum(i.width for i in im)+8*(len(im)-1)\nc=Image.new('RGB',(W,im[0].height),(20,20,20))\nx=0\nfor i in im:\n  c.paste(i,(x,0)); x+=i.width+8\nc.save(out, quality=80) if out.endswith('.webp') else c.save(out)`, strip, ...files]);
  console.log(`${kind} ${w}x${H} (${loot}, seed ${seed}): ${plan.rows}x${plan.cols}, ${plan.items} items, ranks ${plan.ranks.join(',')}, teases ${plan.climbs.map(c=> c.tease).join(',')}, moved ${plan.moved}, great ${plan.great}, settle ${plan.settle} ms -> ${path.relative(ROOT, strip)}`);
  if(args.includes('--mp4')){ // 30 fps, JPEG frames, one encode
    const n = Math.ceil(plan.total / (1000/30)) + 15;
    for(let i = 0; i < n; i++){ await go(Math.min(plan.total, i * 1000/30)); await pg.screenshot({path: path.join(TMP, `f${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 88}); }
    const mp4 = path.join(OUT, `${tag}.mp4`);
    cp.execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(TMP, 'f%04d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '22', '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', mp4]);
    console.log(`video: ${n} frames -> ${path.relative(ROOT, mp4)}`); }
  if(errs.length) console.log('page errors:', errs.slice(0, 5));
  await pg.close(); await b.close(); srv.close();
})();
