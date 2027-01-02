#!/usr/bin/env node
// 2026-12-24 (package DOPA2, owner 12-23 07:37: "perfect dopamine cycles ... levelling up ... collecting quests/notices and achievements"): the four
// moments built after DOPA1 (docs/design/dopa1-audit-2026-12-23.md "After DOPA2"): FX.V.levelGift, achvStamp, statCount, sealCrack and their wiring.
//   1. files: the fx-v section 10c (no filter, blend mode or frame loop), dopaRun's impact / tap-skip, the DOPA2 block and its call sites, the text in
//      12 packs, the Lab entries, inventory rows, catalogue, CHANGELOG, run-all.sh, the audit's "After DOPA2" table
//   2. the built page at 390 px: budgets, skip (a tap jumps to the settle, the reward still lands once), tap-through, the level's gifts after its
//      "Level N!" (and after the packs and the map's XP bar), the toasts it quiets, the achievement stamp before the rush and the redraw after, the
//      notice seal before the ribbon, the Forge count inside the hold, the queue order (a claim goes first, cuts a non-blocking moment short and that
//      one plays again; soft busy holds the others, not a claim; a hard window holds a claim), never two at once, reduced motion (nothing moves),
//      Effects None (the old behaviour)
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
// ---- 1. files
const V = rd('bramblewood-fx-v.js'), app = rd('arena_app.js'), TXT = rd('bramblewood-texts.js');
{ const sec = V.slice(V.indexOf('// 10c. DOPA2'), V.indexOf('// Which events FX.V draws'));
  ok(sec.length > 3000 && ['M.levelGift = function', 'M.achvStamp = function', 'M.statCount = function', 'M.sealCrack = function'].every(k=> sec.includes(k)), 'fx-v section 10c: levelGift, achvStamp, statCount, sealCrack');
  ok(!/(^|[^-])filter\s*:|mix-blend-mode|requestAnimationFrame|setInterval/.test(sec), 'section 10c: no filter, no blend mode, no frame loop');
  ok(/return dopaRun\('levelGift'/.test(sec) && /return dopaRun\('achvStamp'/.test(sec) && /return dopaRun\('statCount'/.test(sec) && /return dopaRun\('sealCrack'/.test(sec), 'each runs on 10b\'s dopaRun (tracks over one total)');
  ok(/@property --fxv-n\{syntax:'<integer>'/.test(sec), 'the count is a registered integer, so a skip or a strip steps it');
  ['woodKnock', 'achievement', 'lockBreak', 'unlockChime', 'lootPop', 'countTick'].forEach(c=> ok(new RegExp(`S\\([^;]*'${c}'`).test(sec), `cue ${c} (an existing one)`)); }
{ const run = V.slice(V.indexOf('function dopaRun('), V.indexOf('// a new root: the overlay'));
  ok(/const impact = \(\)=>\{ if\(hit\) return; hit = true; try\{ o\.onImpact && o\.onImpact\(\); \}catch\(e\)\{\} \};/.test(run) && /root\.remove\(\); if\(dopaCur === api\) dopaCur = null; impact\(\); try\{ o\.onDone && o\.onDone\(\); \}catch\(e\)\{\}/.test(run), 'dopaRun: the impact runs once, at the settle or as it closes; onDone as it ends');
  ok(/if\(o\.tap === 'skip'\)\{ if\(settled\) close\(true\); else skip\(\); return; \}/.test(run) && /if\(!modal\) timer\(Math\.max\(0, total - settle\), \(\)=> close\(true\)\);/.test(run), 'dopaRun: tap \'skip\' jumps to the settle and the rest plays out'); }
const blk = app.slice(app.indexOf('// DOPA2:BEGIN'), app.indexOf('// DOPA2:END'));
ok(blk.length > 1500 && ['function dopa2LevelGot', 'function dopa2AchvStamp', 'function dopa2NoticeSeal', 'function dopa2ForgeCount', 'var dopaXpHookAt'].every(k=> blk.includes(k)), 'the DOPA2 block in arena_app.js');
ok(/const DOPA_SOFT = '\.rr-ico, \.qf-ribbon';/.test(app) && /const DOPA_AFTER_LEVEL = '\.fxf-lvlh, \.pl1-xp-float';/.test(app) && /const sel = kind === 'claim' \? DOPA_BUSY : DOPA_BUSY \+ ', ' \+ DOPA_SOFT \+ \(kind === 'level' \? ', ' \+ DOPA_AFTER_LEVEL : ''\);/.test(app), 'the queue: the rush and ribbon hold the moments, not a claim; the level star and the map XP bar hold the level\'s gifts');
ok(/if\(kind === 'claim'\)\{ dopaQ\.unshift\(j\);/.test(app) && /if\(cut && DOPA_AGAIN\.has\(cut\.kind\)\) dopaQ\.splice\(1, 0, cut\); FX\.V\.dopaStop\(\);/.test(app), 'the queue: a claim goes first and a non-blocking moment it cuts plays again');
ok(/if\(after > before\) dopaXpHookAt = performance\.now\(\);/.test(app), 'awardXp marks FX.F\'s "Level N!" as coming');
ok(/ids = res3GrantLevelReward\(k, n, quiet\);/.test(app) && /try\{ if\(quiet\) dopa2LevelGot\(from, L, got\); \}catch\(e\)\{\}/.test(app) && /if\(!quiet\) try\{ showToast\('⭐ ' \+ TX\('ui\.res4-lt-leaves-toast'/.test(app), 'the level track: each grant on its own, the gifts to the moment, its toast quiet then');
ok(/if\(dopa2AchvStamp\(\[id\], rush, afterStamp\)\) return;/.test(app) && /if\(!dopa2AchvStamp\(ids, rush, afterStamp\)\)\{ rush\(\); afterStamp\(\); \}/.test(app) && /data-achv-tile="\$\{escapeAttr\(def\.id\)\}"/.test(app), 'achievement claim and Claim all: the stamp, else the rush and redraw at once');
ok(/if\(!dopa2NoticeSeal\(k, id, r, res\)\) questRewardFlight\(r, res\);/.test(app), 'notice claim: the seal, else the ribbon at once');
ok(/forgeTemperAnimation\(beforeHTML, afterHTML\)\.then\(\(\)=>\{ try\{ dopa2ForgeCount\(bd, ad\); \}catch\(e\)\{\} \}\), \{burst: \{kind: 'levelUp', text: 'LEVEL ' \+ \(L\+1\) \+ '!'\}, hold: 900\}\)/.test(app), 'Forge: the count starts as the temper ends, not awaited (the 0.9 s hold keeps its length)');
ok(TXT.includes('"ui.dopa2-look": "New look: {name}"') && blk.includes("TX('ui.dopa2-look'"), 'the TX key the game uses');
{ const packs = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'].map(c=> JSON.parse(rd('lang/' + c + '.json')));
  ok(packs.every(p=> p['New look: {name}'] && p['New look: {name}'] !== 'New look: {name}' && p['New look: {name}'].includes('{name}')), 'the text in all 12 packs'); }
{ const man = rd('tools/effects-lab/manifest/dopa2.js'), inv = JSON.parse(rd('docs/effects-inventory-2026-10-15.json')), IDS = ['level-gift', 'achv-stamp', 'stat-count', 'seal-crack'];
  let parses = true; try{ new Function(man); }catch(e){ parses = false; } ok(parses, 'the Lab manifest parses');
  ok(IDS.every(id=> man.includes(`id:'${id}'`)) && /FX\.V/.test(man), 'the Effects Lab registers level-gift, achv-stamp, stat-count, seal-crack');
  ok(IDS.every(id=> inv.some(e=> e.id === id && e.lab === 'dopa2.js' && e.status === 'live')), 'their inventory rows'); }
ok(/package DOPA2/.test(rd('docs/effects-catalogue.md')) && /(^|\n)## 2026-12-24 Package DOPA2/.test(rd('docs/CHANGELOG.md')) && /tests\/dopa2-2026-12-24\.js/.test(rd('tests/run-all.sh')) && /DOPA2/.test(rd('docs/action-items.md')), 'catalogue, CHANGELOG, run-all.sh, action items');
ok(/## After DOPA2/.test(rd('docs/design/dopa1-audit-2026-12-23.md')), 'the audit doc has the After DOPA2 table');

// ---- 2. the built page
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off'); localStorage.setItem('bw_sfxVolume','0');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
// the moments with the game's data; a fake card on a Forge stage and a fake medal for the direct calls
const RUN = `window.__m = {
  level: o=> FX.V.levelGift(Object.assign({n: 10, gifts: [{icon: res3LevelRewardIcon('packT'), name: res3LevelRewardName('packT')}], opens: [{icon: '🔤', name: TX('ui.dopa2-look', {name: ui16LookName('font', 'kingdom')})}], onOpen: ()=>{}, labels: {head: TX('ui.res3-lt-level', {n: 10})}}, o)),
  stamp: o=> FX.V.achvStamp([1, 2, 3].map(i=> ({el: document.getElementById('dpMedal' + i), icon: '🏆', tier: i})).slice(0, (o && o.rows) || 1), o),
  count: o=> FX.V.statCount(document.querySelector('#anvilStage .card-tile'), [{k: 'atk', icon: '⚔', from: 4, to: 6}, {k: 'hp', icon: '❤', from: 10, to: 13}], o),
  seal: o=> FX.V.sealCrack(document.getElementById('dpNote'), Object.assign({rank: 'S'}, o)) };
  dopaQ.length = 0; FX.V.dopaStop(); localStorage.setItem(ACHV_ANNOUNCED_KEY, JSON.stringify(ACHIEVEMENT_DEFS.map(d=> d.id)));
  { const d = Object.values(getCardDefs()).find(x=> x.attack > 1 && x.health > 1 && !x.test); const st = document.createElement('div'); st.id = 'anvilStage'; st.style.cssText = 'position:fixed; left:110px; top:300px; width:170px; z-index:5';
    st.innerHTML = '<div class="forge-preview-wrap">' + cardTileHTML(d, {size: 'full', extraClass: 'forge-preview'}) + '</div>'; document.body.appendChild(st); window.__def = d;
    [1, 2, 3].forEach(i=>{ const m = document.createElement('div'); m.id = 'dpMedal' + i; m.className = 'achv-medal'; m.style.cssText = 'position:fixed; left:' + (20 + i*70) + 'px; top:200px; width:52px; height:52px; z-index:5'; document.body.appendChild(m); });
    const nt = document.createElement('div'); nt.id = 'dpNote'; nt.style.cssText = 'position:fixed; left:120px; top:520px; width:150px; height:180px; z-index:5'; document.body.appendChild(nt); }
  window.__go = (k, o)=>{ const t = performance.now(); window.__p = __m[k](Object.assign({level: 'high'}, o || {})); const ms = performance.now() - t, st = FX.V.dopaState();
    return {ms, open: st.open, kind: st.kind, plan: st.plan, anims: st.anims.length, nodes: document.querySelectorAll('.fxv-dp *').length}; };
  window.__moving = ()=> FX.V.dopaState().anims.filter(a=>{ const k = a.effect.getKeyframes(); return Object.keys(k[0] || {}).filter(p=> !['offset', 'easing', 'composite', 'computedOffset', 'opacity'].includes(p)).some(p=> new Set(k.map(f=> f[p])).size > 1); }).length;
  window.__most = 0; setInterval(()=>{ window.__most = Math.max(window.__most, document.querySelectorAll('.fxv-dp').length); }, 30);`;
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  if(!fs.existsSync(EXE)) console.log('  (browser part skipped: no Chromium at ' + EXE + ')');
  const b = fs.existsSync(EXE) ? await pw().chromium.launch({executablePath: EXE}) : null; const errs = [];
  const open = async(reduce)=>{ const pg = await b.newPage({viewport: {width: 390, height: 844}, reducedMotion: reduce ? 'reduce' : 'no-preference'});
    pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`);
    await pg.waitForFunction(()=> typeof dopa2LevelGot === 'function' && window.FX && FX.V && FX.V.levelGift && FX.F, null, {timeout: 180000});
    await pg.waitForTimeout(1600); await pg.evaluate(RUN); await pg.evaluate(()=>{ window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; try{ switchTab('play'); }catch(e){} }); await pg.waitForTimeout(800); return pg; };
  const gone = pg=> pg.evaluate(()=> ({open: FX.V.dopaState().open, dom: !!document.querySelector('.fxv-dp')}));
  try{ if(b){
    const pg = await open();
    // a. each runs within its budget (the count fits the Forge's 0.9 s hold), bounded; a call is not a long task; dopaStop leaves nothing
    const BUDGET = {level: [1300, 3500, {}], stamp: [400, 900, {}], stamp3: [700, 1300, {rows: 3}], count: [800, 900, {}], seal: [600, 900, {}]}; // [settle, total] at most (ms)
    for(const [k, [s0, t0, o]] of Object.entries(BUDGET)){ const key = k.replace(/\d$/, '');
      const s = await pg.evaluate(([k, o])=> __go(k, o), [key, o]);
      ok(s.open && s.anims > 4 && s.nodes < 200, `${k}: runs (${s.anims} tracks, ${s.nodes} nodes)`);
      ok(s.plan.settle <= s0 && s.plan.total <= t0, `${k}: within its time budget (settle ${s.plan.settle} ms, total ${s.plan.total} ms)`);
      const ms = [s.ms]; for(let i = 0; i < 2; i++) ms.push((await pg.evaluate(([k, o])=> __go(k, o), [key, o])).ms);
      ok(ms.sort((a, c)=> a - c)[1] < 50, `${k}: starting it is not a long task (median ${ms[1].toFixed(1)} ms)`);
      await pg.evaluate(()=> FX.V.dopaStop()); ok(!(await gone(pg)).dom, `${k}: dopaStop leaves nothing`); }
    // b. skip: a tap jumps every track to the settle (the counts at their end values), the rest plays out and it closes by itself; the tap goes through
    { const c = await pg.evaluate(async()=>{ window.__hit = 0; /* 2027-01-01 (TESTDEBT21): read in the tap itself: on a slow runner the next look came after it had closed */ window.__look = ()=>{ const st = FX.V.dopaState(); return {open: st.open, at: !!st.plan && st.anims.every(a=> Math.abs(a.currentTime - st.plan.settle) < 30), nums: [...document.querySelectorAll('.fxv-dp-num')].map(e=> getComputedStyle(e).getPropertyValue('--fxv-n').trim()).join(), imp: window.__imp}; }; document.body.addEventListener('pointerdown', ()=>{ window.__hit++; window.__tap = window.__look(); }, true); __go('count'); return 1; });
      await pg.mouse.click(30, 780); const s = await pg.evaluate(()=> ({...window.__tap, hit: window.__hit}));
      ok(c && s.open && s.at && s.nums === '6,13' && s.hit === 1, 'Forge count: a tap jumps to the end values and goes through ' + JSON.stringify(s));
      await pg.waitForTimeout(700); ok(!(await gone(pg)).dom, 'Forge count: after a skip it still closes by itself'); }
    // c. the reward lands once: at the impact, on a tap before it, or as it is cut short; onDone at the end
    { const r = await pg.evaluate(async()=>{ const log = []; const o = k=> ({onImpact: ()=> log.push(k + ':hit@' + Math.round(performance.now() - t)), onDone: ()=> log.push(k + ':done')}); let t = performance.now();
        __go('stamp', o('a')); await new Promise(r=> setTimeout(r, 120)); const early = log.length; await new Promise(r=> setTimeout(r, 900));
        t = performance.now(); __go('seal', o('b')); FX.V.dopaStop(); t = performance.now(); __go('stamp', Object.assign(o('c'), {rows: 3})); await new Promise(r=> setTimeout(r, 1400)); return {early, log}; });
      const a = r.log.filter(x=> /^a:/.test(x)), hit = a[0] ? +a[0].split('@')[1] : -1;
      ok(r.early === 0 && a.length === 2 && hit >= 220 && hit < 700 && a[1] === 'a:done', 'achievement stamp: the rush lands at the stamp (260 ms, not before), done after ' + JSON.stringify(r.log));
      { const bl = r.log.filter(x=> /^b:/.test(x)); ok(bl.length === 2 && /^b:hit@/.test(bl[0]) && bl[1] === 'b:done', 'a seal cut short still lands its reward once, then done ' + JSON.stringify(bl)); }
      ok(r.log.filter(x=> /^c:hit/.test(x)).length === 1 && r.log.includes('c:done'), 'Claim all (3 rows): one rush, then done ' + JSON.stringify(r.log)); }
    { await pg.evaluate(()=>{ window.__hit = 0; window.__imp = 0; __go('seal', {onImpact: ()=> window.__imp++}); }); await pg.waitForTimeout(80);
      await pg.mouse.click(30, 780); const s = await pg.evaluate(()=> ({imp: window.__tap.imp, hit: window.__hit, open: window.__tap.open}));
      ok(s.imp === 1 && s.hit === 1 && s.open, 'seal: a tap before the crack lands the ribbon at once, the tap goes through, the crack plays out ' + JSON.stringify(s));
      await pg.waitForTimeout(600); ok(!(await gone(pg)).dom, 'seal: closes by itself after the skip'); }
    // d. the level card: a look it opens taps through to it; with no place, a tap anywhere closes it and goes through
    { await pg.evaluate(()=>{ window.__opened = 0; __go('level', {onOpen: ()=> window.__opened++}); }); await pg.waitForTimeout(1200);
      await pg.mouse.click(30, 780); const stays = (await gone(pg)).dom;
      const c = await pg.evaluate(()=>{ const r = document.querySelector('.fxv-dp-card').getBoundingClientRect(); return {x: r.left + r.width/2, y: r.top + r.height/2, go: !!document.querySelector('.fxv-dp-gift.is-go')}; });
      await pg.mouse.click(c.x, c.y); const g = await gone(pg), op = await pg.evaluate(()=> window.__opened);
      ok(stays && c.go && !g.dom && op === 1, `level: a look it opens (›): a tap elsewhere leaves it, a tap on it opens the editor (stays ${stays}, opened ${op})`);
      await pg.evaluate(()=>{ window.__hit = 0; __go('level', {opens: [], onOpen: null}); }); await pg.waitForTimeout(300); await pg.mouse.click(30, 780);
      ok(!(await gone(pg)).dom && (await pg.evaluate(()=> window.__hit)) === 1, 'level: no place to go: a tap closes it and goes through'); }
    // e1. the wiring: a level reached outside a fight: FX.F's "Level N!" star, then the gifts (Level 8: 100 Maple Leaves + 50 Dust); its toast is quiet; the leaves are paid once
    { const w = await pg.evaluate(async()=>{ const ev = []; const og = FX.V.levelGift; FX.V.levelGift = o=>{ ev.push({k: 'gift', at: performance.now(), star: !!document.querySelector('.fxf-lvlh'), gifts: o.gifts.map(g=> g.icon + ' ' + g.name), opens: o.opens.length, head: o.labels.head}); return og(o); };
        const mo = new MutationObserver(()=>{ const on = !!document.querySelector('.fxf-lvlh'); if(on !== mo.on){ mo.on = on; ev.push({k: on ? 'star+' : 'star-', at: performance.now()}); } }); mo.on = false; mo.observe(document.body, {childList: true});
        const toasts = []; const ot = window.showToast; window.showToast = m=> toasts.push(String(m));
        let t = 0; for(let L = 1; L < 7; L++) t += xpToNext(L); saveXp({xp: t + xpToNext(7) - 5, milestones: xpMilestones().map(m=> m.id)}); res3SaveLevelTrack({granted: 7}); refreshLevelBadge();
        const g0 = myCurrencies.gold || 0; awardXp(10, 'test'); const g1 = myCurrencies.gold || 0;
        await new Promise(r=> setTimeout(r, 5200)); mo.disconnect(); FX.V.levelGift = og; window.showToast = ot; FX.V.dopaStop();
        return {ev, toasts, paid: g1 - g0, lvl: playerLevelInfo().level}; });
      const iS = w.ev.findIndex(e=> e.k === 'star+'), iE = w.ev.findIndex(e=> e.k === 'star-'), iG = w.ev.findIndex(e=> e.k === 'gift'), gift = w.ev[iG] || {};
      ok(w.lvl === 8 && w.paid === 100, `level 8 reached and its 100 Maple Leaves paid once (level ${w.lvl}, +${w.paid})`);
      ok(iS >= 0 && iE > iS && iG > iE && !gift.star && gift.at - w.ev[iE].at < 1200, 'the gifts follow FX.F\'s "Level N!" star, right after it ' + JSON.stringify(w.ev.map(e=> e.k + '@' + Math.round(e.at - w.ev[0].at))));
      ok(gift.head === 'Level 8' && (gift.gifts || []).join() === '🍁 100 Maple Leaves + 50 Dust' && gift.opens === 0, 'the gifts are the level track\'s own ' + JSON.stringify(gift));
      ok(w.toasts.some(m=> /Level 8/.test(m)) && !w.toasts.some(m=> /Maple Leaves/.test(m)), 'the "Level 8!" toast stays, the leaves toast is quiet ' + JSON.stringify(w.toasts)); }
    // e2. Level 10: the pack of your tier and the Old Kingdom font (a look: the tap opens the character editor); it waits for the packs and the map's XP bar
    { const w = await pg.evaluate(async()=>{ const calls = []; const og = FX.V.levelGift; FX.V.levelGift = o=>{ calls.push(o); return Promise.resolve({shown: true}); };
        packRevealQueue.push({pack: {id: 'x'}, o: {}}); dopa2LevelGot(10, 10, [{k: 'packT', n: 10}]); await new Promise(r=> setTimeout(r, 900)); const withPack = calls.length;
        packRevealQueue.length = 0; pl1XpPending = {from: 0, at: Date.now()}; await new Promise(r=> setTimeout(r, 900)); const withXp = calls.length;
        pl1XpPending = null; await new Promise(r=> setTimeout(r, 900)); FX.V.levelGift = og;
        const c = calls[0] || {}; let opened = 0; const oe = window.openCharacterEditor; window.openCharacterEditor = ()=> opened++; try{ c.onOpen && c.onOpen(); }catch(e){} window.openCharacterEditor = oe;
        return {withPack, withXp, after: calls.length, gifts: (c.gifts || []).map(g=> g.name), opens: (c.opens || []).map(g=> g.icon + ' ' + g.name), opened}; });
      ok(w.withPack === 0 && w.withXp === 0 && w.after === 1, `the level's moment waits for the packs it gave and the map's XP bar (${w.withPack}, ${w.withXp}, then ${w.after})`);
      ok(w.gifts.length === 1 && w.opens.join() === '🔤 New look: Old Kingdom' && w.opened === 1, 'Level 10: its pack and the Old Kingdom font, whose tap opens the character editor ' + JSON.stringify(w)); }
    // e3. achievement claim on the page: the stamp, the rush at its impact (not before), the redraw after; paid once. Claim all: one moment, all rows
    { await pg.evaluate(async()=>{ localStorage.setItem('bramblewood_arena_stats', JSON.stringify(Object.assign(loadMatchStats(), {wins: 12}))); homeGo('achievements'); await new Promise(r=> setTimeout(r, 700)); });
      await pg.evaluate(()=>{ window.__rush = []; const o = rewardRush; window.__oRush = o; rewardRush = (r, w, op)=>{ window.__rush.push({at: performance.now(), big: !!(op && op.big)}); return o(r, w, op); }; window.__g0 = myCurrencies.gold || 0;
        const os = FX.V.achvStamp; window.__oStamp = os; FX.V.achvStamp = (a, b)=>{ window.__stampAt = performance.now(); return os(a, b); }; });
      const btn = await pg.$('.achv-claim-btn[data-achv="first_win"]'); if(btn) await btn.scrollIntoViewIfNeeded();
      const a = await pg.evaluate(async()=>{ const b = document.querySelector('.achv-claim-btn[data-achv="first_win"]'); b.click(); /* the click, in the page: sampled in the same task */
        const s1 = {kind: FX.V.dopaState().kind, rush: window.__rush.length, redrawn: !!document.querySelector('.achv-tile[data-achv-tile="first_win"].is-claimed')};
        await new Promise(r=> setTimeout(r, 1000)); FX.V.achvStamp = window.__oStamp; const s2 = {rushAt: window.__rush[0] && window.__stampAt ? Math.round(window.__rush[0].at - window.__stampAt) : -1, open: FX.V.dopaState().open, redrawn: !!document.querySelector('.achv-tile[data-achv-tile="first_win"].is-claimed'), paid: (myCurrencies.gold || 0) - window.__g0, cards: !!document.querySelector('.rr-stage, .ui27-cards-ov')};
        return {s1, s2}; });
      ok(btn && a.s1.kind === 'achvStamp' && a.s1.rush === 0 && !a.s1.redrawn, 'a claim: the medal stamp first, no rush, no redraw yet ' + JSON.stringify(a.s1));
      ok(a.s2.rushAt >= 220 && a.s2.rushAt < 700 && !a.s2.open && a.s2.redrawn && a.s2.paid === 20, 'then the rush at the stamp (ms after it starts), the row redrawn claimed, paid once (+20) ' + JSON.stringify(a.s2));
      const ca = await pg.evaluate(async()=>{ document.querySelectorAll('.rr-stage, .ui27-cards-ov').forEach(e=> e.remove()); /* the claim's card reveal (UI27), which a claim waits for */ adminModeEnabled = true; const p = document.querySelector('.achievements-panel'); p.outerHTML = achievementsPanelHTML(); wireAchievementsPanel(); window.__rush = []; const seen = []; const t1 = document.querySelector('.achv-tile.is-ready'); if(t1) t1.scrollIntoView({block: 'center'});
        const os = FX.V.achvStamp; FX.V.achvStamp = (rows, o)=>{ seen.push(rows.length); return os(rows, o); }; document.getElementById('achvClaimAll').click(); adminModeEnabled = false; await new Promise(r=> setTimeout(r, 1500)); FX.V.achvStamp = os;
        return {seen, rush: window.__rush.length, big: window.__rush[0] && window.__rush[0].big, ready: document.querySelectorAll('.achv-claim-btn').length}; });
      ok(ca.seen.length === 1 && ca.seen[0] >= 1 && ca.rush === 1 && ca.big && ca.ready === 0, 'Claim all: one stamp moment for the rows, one big rush, all claimed ' + JSON.stringify(ca));
      await pg.evaluate(()=>{ rewardRush = window.__oRush; switchTab('play'); }); }
    const noArrival = ()=> pg.evaluate(()=>{ cos2Pending.length = 0; clearTimeout(cos2ShowSoon._t); BWArrive.stop(); }); await noArrival(); // 2027-01-02 (OPEN1): a claimed achievement's cosmetic arrives in its own window after the stamp; closed here as the player would
    // e4. notice claim: the seal stamps and cracks, the ribbon and rush at the crack (not before)
    { const q = await pg.evaluate(async()=>{ openQuestsModal(); await new Promise(r=> setTimeout(r, 400)); dailyNoticeProgress = (q, x)=> x.goal; openQuestsModal(); await new Promise(r=> setTimeout(r, 400));
        window.__qf = []; const o = questRewardFlight; window.__oQf = o; const os = FX.V.sealCrack; window.__oSeal = os; FX.V.sealCrack = (a, b)=>{ window.__sealAt = performance.now(); return os(a, b); }; questRewardFlight = (r, res)=>{ window.__qf.push({at: performance.now(), title: res && res.title}); return o(r, res); };
        return !!document.querySelector('#authGateOverlay .qn-note[data-claim-id]'); });
      const note = await pg.$('#authGateOverlay .qn-note[data-claim-id]');
      const s = await pg.evaluate(async()=>{ document.querySelector('#authGateOverlay .qn-note[data-claim-id]').click(); const s1 = {kind: FX.V.dopaState().kind, qf: window.__qf.length, ribbon: !!document.querySelector('.qf-ribbon')};
        await new Promise(r=> setTimeout(r, 600)); const s2 = {qfAt: window.__qf[0] && window.__sealAt ? Math.round(window.__qf[0].at - window.__sealAt) : -1, ribbon: !!document.querySelector('.qf-ribbon'), n: window.__qf.length};
        questRewardFlight = window.__oQf; FX.V.sealCrack = window.__oSeal; await new Promise(r=> setTimeout(r, 2600)); FX.V.dopaStop(); dopaQ.length = 0; document.getElementById('qsClose') && document.getElementById('qsClose').click(); return {s1, s2}; });
      ok(q && note && s.s1.kind === 'sealCrack' && s.s1.qf === 0 && !s.s1.ribbon, 'a notice claim: the seal first, no ribbon yet ' + JSON.stringify(s.s1));
      ok(s.s2.n === 1 && s.s2.qfAt >= 440 && s.s2.qfAt < 900 && s.s2.ribbon, 'then the ribbon and rush at the crack (ms after the seal starts) ' + JSON.stringify(s.s2)); }
    // e5. the Forge: the stats that grew count on the tempered card (the copy's numbers before the level)
    { const f = await pg.evaluate(async()=>{ const d = window.__def, seen = []; const oc = FX.V.statCount; FX.V.statCount = (c, st, o)=>{ seen.push(st.map(s=> s.k + ':' + s.from + '>' + s.to)); return oc(c, st, o); };
        dopa2ForgeCount(Object.assign({}, d, {attack: d.attack - 1, health: d.health}), d); await new Promise(r=> setTimeout(r, 100)); const k = FX.V.dopaState().kind; FX.V.dopaStop(); FX.V.statCount = oc; return {seen, k, a: d.attack}; });
      ok(f.k === 'statCount' && f.seen.length === 1 && f.seen[0].join() === `atk:${f.a - 1}>${f.a}`, 'Forge: only the stats that grew count ' + JSON.stringify(f)); }
    await noArrival();
    // f. the queue: a claim cuts a non-blocking moment short and it plays again after; soft busy holds the others, not a claim; a hard window holds a claim; never two at once
    { const q = await pg.evaluate(async()=>{ dopaQ.length = 0; FX.V.dopaStop(); window.__most = 0; const kinds = []; const wrap = k=>{ const o = FX.V[k]; FX.V[k] = (...a)=>{ kinds.push(k); return o(...a); }; return ()=> FX.V[k] = o; };
        const un = ['achvPop', 'sealCrack', 'itemGet', 'statCount'].map(wrap), sleep = ms=> new Promise(r=> setTimeout(r, ms));
        for(let i = 0; i < 40 && !dopaFree('achv'); i++) await sleep(100); /* 2027-01-01 (TESTDEBT18): the page must be free first, or the moment waits its turn and there is nothing for the claim to cut */
        dopaQueue('achv', ()=> FX.V.achvPop([{icon: '🏆', title: 'Battle-Hardened', tier: 3}], {level: 'high'})); await sleep(300);
        dopaQueue('claim', ()=> __m.seal()); const now1 = FX.V.dopaState().kind; await sleep(1500); const again = kinds.slice();
        FX.V.dopaStop(); dopaQ.length = 0;
        const rib = document.createElement('div'); rib.className = 'qf-ribbon'; rib.textContent = 'x'; document.body.appendChild(rib);
        dopaQueue('item', ()=> FX.V.itemGet([{icon: '🍯', name: 'Honey Cake'}], {level: 'high'})); await sleep(600); const itemHeld = FX.V.dopaState().open;
        dopaQueue('claim', ()=> __m.count()); const claimNow = FX.V.dopaState().kind; await sleep(1300); const stillHeld = !FX.V.dopaState().open && dopaQ.some(j=> j.kind === 'item');
        rib.remove(); await sleep(900); const itemAfter = FX.V.dopaState().kind; FX.V.dopaStop(); dopaQ.length = 0;
        const ov = document.createElement('div'); ov.id = 'packOpenOverlay'; ov.style.cssText = 'position:fixed; inset:0; z-index:1'; document.body.appendChild(ov);
        dopaQueue('claim', ()=> __m.stamp()); await sleep(500); const overPack = FX.V.dopaState().open; ov.remove(); await sleep(700); const afterPack = kinds.length; FX.V.dopaStop(); dopaQ.length = 0;
        un.forEach(f=> f()); return {now1, again, itemHeld, claimNow, stillHeld, itemAfter, overPack, afterPack, most: window.__most}; });
      ok(q.now1 === 'sealCrack' && q.again.join() === 'achvPop,sealCrack,achvPop', 'a claim plays at once over a non-blocking moment, which plays again after it ' + JSON.stringify(q.again));
      ok(!q.itemHeld && q.claimNow === 'statCount' && q.stillHeld && q.itemAfter === 'itemGet', `soft busy (a ribbon) holds the item moment but not a claim (${JSON.stringify(q)})`);
      ok(!q.overPack, 'a claim never plays over the pack opener');
      ok(q.most <= 1, 'never two moments at once (most ' + q.most + ')'); }
    // g. Effects None: the old behaviour (no moment; the claim's rush at once; the leaves toast)
    { const z = await pg.evaluate(async()=>{ localStorage.setItem('bramblewood_fx_level', 'none'); const r = {};
        r.fx = await Promise.all([FX.V.levelGift({n: 3, gifts: [{icon: '🃏', name: 'x'}], level: 'none'}), FX.V.achvStamp([{el: document.getElementById('dpMedal1')}], {level: 'none'}), FX.V.statCount(document.querySelector('#anvilStage .card-tile'), [{k: 'atk', from: 1, to: 2}], {level: 'none'}), FX.V.sealCrack(document.getElementById('dpNote'), {level: 'none'})]).then(l=> l.map(x=> x.shown));
        r.hooks = [dopa2AchvStamp(['wins_10'], ()=>{}, ()=>{}), dopa2NoticeSeal('daily', 'x', {left: 0, top: 0, width: 10, height: 10}, {title: 't'}), dopa2LevelGot(8, 8, [{k: 'leaves', n: 8}])];
        const toasts = []; const ot = window.showToast; window.showToast = m=> toasts.push(String(m));
        let t = 0; for(let L = 1; L < 8; L++) t += xpToNext(L); saveXp({xp: t + xpToNext(8) - 5, milestones: xpMilestones().map(m=> m.id)}); res3SaveLevelTrack({granted: 8}); refreshLevelBadge(); awardXp(10, 'test');
        await new Promise(r=> setTimeout(r, 900)); window.showToast = ot; r.toasts = toasts; r.open = FX.V.dopaState().open || dopaQ.length > 0; localStorage.setItem('bramblewood_fx_level', 'high'); return r; });
      ok(z.fx.every(x=> x === false) && z.hooks.every(x=> x === false), 'Effects None: no moment plays, each hook leaves it to the old path ' + JSON.stringify(z.fx.concat(z.hooks)));
      ok(!z.open && z.toasts.some(m=> /Level 9: \+100 🍁 Maple Leaves/.test(m)), 'Effects None: the level\'s leaves toast as before ' + JSON.stringify(z.toasts)); }
    await pg.close();
    // h. reduced motion: each fades (no track moves), the count shows its end values, the reward still lands
    { const rp = await open(true);
      for(const k of ['level', 'stamp', 'count', 'seal']){ const s = await rp.evaluate(k=> __go(k, {level: 'reduced'}), k), mv = await rp.evaluate(()=> __moving());
        ok(s.open && mv === 0, `reduced motion: ${k} fades, nothing moves (${mv} moving tracks)`);
        if(k === 'count') ok((await rp.evaluate(()=> [...document.querySelectorAll('.fxv-dp-num')].map(e=> getComputedStyle(e).getPropertyValue('--fxv-n').trim()).join())) === '6,13', 'reduced motion: the count shows its end values');
        await rp.evaluate(()=> FX.V.dopaStop()); }
      const imp = await rp.evaluate(async()=>{ let i = 0; __go('stamp', {level: 'reduced', onImpact: ()=> i++}); await new Promise(r=> setTimeout(r, 500)); return i; });
      ok(imp === 1, 'reduced motion: the stamp still lands the rush');
      await rp.close(); }
    ok(errs.length === 0, 'no page errors ' + errs.slice(0, 2).join(' | '));
  } }catch(e){ ok(false, 'threw ' + (e.stack || e)); }
  if(b) await b.close(); srv.close();
  console.log(fail ? `dopa2: ${fail} of ${n} checks failed` : `dopa2: ${n} checks passed`); process.exit(fail ? 1 : 0);
})();
