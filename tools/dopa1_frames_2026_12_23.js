#!/usr/bin/env node
// 2026-12-23 (package DOPA1): frame strips of the reward moments (docs/design/dopa1-audit-2026-12-23.md), the ones the game has and the three
// DOPA1 built (FX.V.rankUp, FX.V.achvPop, FX.V.itemGet). Moments built on timelines (DOPA1's, the chest) are paused and stepped (exact frames on a
// loaded box); the older ones run in slow motion (GSAP's time scale, CSS / Web Animations through CDP and the page's setTimeout, x SLOW).
//   node tools/dopa1_frames_2026_12_23.js [--width 390] [--only pack,quest] [--out tests/out/dopa1] [--slow 6] [--webp]   (--webp: keepers for docs/screens/dopa1)
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), args = process.argv.slice(2), opt = (k, d)=>{ const i = args.indexOf(k); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const OUT = path.resolve(ROOT, opt('--out', 'tests/out/dopa1')), TMP = '/tmp/dopa1-frames', SLOW = +opt('--slow', 6);
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(cp.execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.css':'text/css', '.woff2':'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off'); localStorage.setItem('bw_sfxVolume','0');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
// a button in the middle of the screen to fire claim moments from (removed after each scene)
const BTN = `(()=>{ const b = document.createElement('button'); b.className = 'btn primary big'; b.id = 'dopaBtn'; b.textContent = 'Claim'; b.style.cssText = 'position:fixed; left:50%; top:62%; transform:translate(-50%,-50%); z-index:5000'; document.body.appendChild(b); return b; })()`;
const CHIP = cls=> `(()=>{ const c = document.createElement('div'); c.className = 'winloss-card'; c.style.cssText = 'position:fixed; left:50%; top:18%; transform:translateX(-50%); z-index:5000; padding:14px 18px; border-radius:12px; background:#2b2117; color:#f4efdc; font:700 15px/1.3 sans-serif; min-width:220px; text-align:center'; c.innerHTML = '${cls}'; document.body.appendChild(c); return c; })()`;
// scenes: run (JS that starts the moment; may return a promise), frames (effect ms), step: true when the moment is a DOPA1 / chest timeline
// a DOPA1 moment: started, its tracks paused; returns its total
const DOPA = js=> `(()=>{ ${js}; const st = FX.V.dopaState(); st.freeze(); st.anims.forEach(a=> a.pause()); window.__anims = st.anims; return st.plan.total; })()`;
const SCENES = {
  // today's moments
  pack: {note:'pack opener: the pack, the tear, the reveal, a flip', run:`(()=>{ const defs = Object.values(getCardDefs()).filter(d=> d.art && !d.test), id = r=> (defs.find(d=> d.rarity === r) || defs[0]).id;
      openPackAnimation({id:'s', name:'Pack', icon:'🎁'}, [{results:[{id:id('common'), isNew:true, seenNew:true}, {id:id('uncommon')}, {id:id('rare'), isNew:true, seenNew:true}, {id:id('epic')}, {id:id('legendary'), isNew:true, seenNew:true}]}], {}); })()`,
    steps:[[0, null], [700, `document.querySelector('#poStrip') && document.querySelector('#poStrip').click()`], [900, null], [2600, null], [3600, `(()=>{ const c = document.querySelector('.po2-card'); if(c) c.click(); })()`], [4600, null]], real:true},
  chest: {note:'dungeon chest (CHEST3, bramble)', step:true, run:`(()=>{ const defs = Object.values(getCardDefs()).filter(d=> d.art && !d.test), card = r=> (defs.find(d=> d.rarity === r) || {}).id;
      const items = chest1Items({gold: 260, dust: 90, gems: 8, metal: 3, cards: [card('rare'), card('epic'), card('legendary')], egg: 'bird'}); items.slots = true; items.moment = true;
      FX.V.chestSlots(items, {level:'high', moment:true, dwell:0, labels:{aria:'Chest', skip:TX('results.tap-to-skip'), collect:TX('results.raid-claim-collect'), kinds:{wood:TX('ui.chest3-wood'), iron:TX('ui.chest3-iron'), gilded:TX('ui.chest3-gilded'), bramble:TX('ui.chest3-bramble')}}});
      const st = FX.V.chestState(); st.anims.forEach(a=> a.pause()); window.__anims = st.anims; return st.plan.total; })()`, frac:[.12, .3, .45, .62, .8, 1], stop:`FX.V.chestStop()`},
  itemToday: {note:'item get today: the field-kit toast after a notice', run:`(()=>{ featureUnlockedSafe = ()=> true; grantKitItems(2); })()`, frames:[1150, 1300, 1500, 1800, 2300, 3200]},
  levelup: {note:'account level-up (FX.F.accountLevel)', run:`fxHook('xpGain', 400, 4, 5)`, frames:[450, 700, 1000, 1300, 1900, 2500]},
  quest: {note:'notice claim (star fall, ribbon, reward rush)', run:`questRewardFlight(${BTN}.getBoundingClientRect(), {title:'Rank A notice!', reward:{gold:60, dust:40}, xp:60})`, frames:[80, 300, 600, 1000, 1600, 2600]},
  achvClaim: {note:'achievement claim (rewardRush + the chime)', run:`(()=>{ SoundKit.achievement(); rewardRush(${BTN}.getBoundingClientRect(), {gold:60, dust:101}); })()`, frames:[80, 300, 600, 1000, 1600, 2600]},
  achvResults: {note:'achievement unlocked on the results (FX.F.achvUnlocked over the chip)', run:`FX.F.achvUnlocked(${CHIP('<div class="winloss-achv"><span class="wa-ico">🏆</span> <b>New achievement</b> 🥇 First Victory</div>')}.querySelector('.winloss-achv'))`, frames:[150, 400, 700, 1000, 1400, 1900]},
  // DOPA1's three (paused, then stepped)
  rankBig: {note:'DOPA1 rank-up: a new tier (FX.V.rankUp, big)', step:true, run:DOPA(`FX.V.rankUp({from:rankForRating(1480), to:rankForRating(1520), big:true, level:'high', dwell:0, labels:{title:TX('ui.dopa1-rank-up'), tierUp:TX('ui.dopa1-new-tier'), skip:TX('results.tap-to-skip')}})`), frac:[.12, .3, .45, .52, .62, 1], stop:`FX.V.dopaStop()`},
  rankSmall: {note:'DOPA1 rank-up: a sub-rank (FX.V.rankUp, small)', step:true, run:DOPA(`FX.V.rankUp({from:rankForRating(1560), to:rankForRating(1600), level:'high', labels:{title:TX('ui.dopa1-rank-up')}})`), frac:[.04, .1, .2, .25, .35, .9], stop:`FX.V.dopaStop()`},
  achvPop: {note:'DOPA1 achievement unlocked outside a fight (FX.V.achvPop)', step:true, run:DOPA(`FX.V.achvPop([{icon:'🗂️', title:'Card Collector', tier:1}], {level:'high', labels:{head:TX('ui.dopa1-achv')}})`), frac:[.03, .08, .13, .2, .3, .7], stop:`FX.V.dopaStop()`},
  achvPop3: {note:'DOPA1 achievement unlocked, three at once, gold', step:true, run:DOPA(`FX.V.achvPop([{icon:'🏆', title:'Battle-Hardened', tier:3}, {icon:'🗂️', title:'Card Collector', tier:1}, {icon:'⚔️', title:'Seasoned Warrior', tier:2}], {level:'high', labels:{head:TX('ui.dopa1-achv')}})`), frac:[.08, .2, .3, .7], stop:`FX.V.dopaStop()`},
  itemGet: {note:'DOPA1 item get: two field-kit items (FX.V.itemGet)', step:true, run:DOPA(`FX.V.itemGet(['firepot', 'honeycake'].map(id=> ({icon:ITEM_DEFS[id].icon, name:ITEM_DEFS[id].name, color:ITEM_TINT[id]})), {at:${BTN}, level:'high'})`), frac:[.05, .2, .33, .45, .7, .85], stop:`FX.V.dopaStop()`},
  rankReduced: {note:'DOPA1 rank-up under reduced motion', step:true, run:DOPA(`FX.V.rankUp({from:rankForRating(1480), to:rankForRating(1520), big:true, level:'reduced', dwell:0, labels:{title:TX('ui.dopa1-rank-up'), tierUp:TX('ui.dopa1-new-tier'), skip:TX('results.tap-to-skip')}})`), frac:[.2, .6, 1], stop:`FX.V.dopaStop()`},
  rankToday: {note:'rank today: the rating pill on the PvP results (FX.F.pvpRating)', run:`FX.F.pvpRating(${CHIP('<span class="hud-pill raid-rating-up">▲ 24 rating</span>')}.querySelector('.hud-pill'), {delta:24})`, frames:[100, 300, 500, 800, 1100, 1600]},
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
    await pg.goto(`http://127.0.0.1:${port}/`); await pg.waitForFunction(()=> typeof switchTab === 'function' && window.FX && FX.V && FX.F, null, {timeout: 180000});
    await pg.evaluate(()=>{ try{ switchTab('play'); }catch(e){} }); await pg.waitForTimeout(1500);
    await pg.evaluate(()=>{ document.querySelectorAll('.coach-tip, .coach-shield, .coach-spotlight, .coach-pointer, .toast').forEach(x=> x.remove()); });
    const files = [], shot = async tag=>{ const f = path.join(TMP, `${name}-${w}-${tag}.png`); await pg.screenshot({path: f}); files.push(f); };
    if(sc.step){ // a timeline: paused, then stepped
      const total = await pg.evaluate(sc.run); await pg.waitForTimeout(400);
      for(const fr of sc.frac){ const t = Math.round(total*fr); await pg.evaluate(t=> window.__anims.forEach(a=>{ try{ a.currentTime = t; }catch(e){} }), t); await pg.waitForTimeout(60); await shot(t); }
      if(sc.stop) await pg.evaluate(sc.stop);
    } else if(sc.real){ // an interactive flow in real time: [ms, js]
      const t0 = Date.now(); await pg.evaluate(sc.run);
      for(const [ms, js] of sc.steps){ const d = t0 + ms - Date.now(); if(d > 0) await pg.waitForTimeout(d); if(js) await pg.evaluate(js); await shot(ms); }
    } else { // slow motion
      const cdp = await ctx.newCDPSession(pg); await cdp.send('Animation.enable'); await cdp.send('Animation.setPlaybackRate', {playbackRate: 1/SLOW});
      await pg.evaluate(S=>{ gsap.globalTimeline.timeScale(1/S); const st = window.setTimeout; window.setTimeout = (f, ms, ...a)=> st(f, (ms || 0)*S, ...a); }, SLOW);
      const t0 = Date.now(); pg.evaluate(sc.run).catch(e=> errs.push(name + ': ' + e));
      for(const ms of sc.frames){ const d = t0 + ms*SLOW - Date.now(); if(d > 0) await pg.waitForTimeout(d); await shot(ms); }
    }
    const strip = path.join(OUT, `dopa1-${name}-${w}.${args.includes('--webp') ? 'webp' : 'png'}`);
    cp.execFileSync('python3', ['-c', `import sys\nfrom PIL import Image\nout=sys.argv[1]\nim=[Image.open(f).convert('RGB') for f in sys.argv[2:]]\ns=0.5 if im[0].width>=600 else 0.6\nim=[i.resize((int(i.width*s),int(i.height*s))) for i in im]\nW=sum(i.width for i in im)+8*(len(im)-1)\nc=Image.new('RGB',(W,im[0].height),(20,20,20))\nx=0\nfor i in im:\n  c.paste(i,(x,0)); x+=i.width+8\nc.save(out, quality=80) if out.endswith('.webp') else c.save(out)`, strip, ...files]);
    console.log(`${name} ${w}: ${sc.note} -> ${path.relative(ROOT, strip)}`);
    await ctx.close();
  }
  if(errs.length) console.log('page errors:', errs.slice(0, 8));
  await b.close(); srv.close();
})();
