#!/usr/bin/env node
// 2026-12-23 (package DOPA1, owner 07:37: "we need to perfect dopamine cycles ... getting items ... achievements, and of course, ranking up"): the
// three moments built after the audit (docs/design/dopa1-audit-2026-12-23.md): FX.V.rankUp, FX.V.achvPop, FX.V.itemGet and their game wiring.
//   1. files: the fx-v section (no filter, blend mode or frame loop), the DOPA1 block and its three call sites, the texts in 12 packs, the Lab entry,
//      inventory row, catalogue, CHANGELOG, run-all.sh
//   2. the built page at 390 px: each moment runs within its time budget, its skip (tap / Esc) works and leaves nothing behind, a tap through a
//      non-blocking one still reaches the page, reduced motion only fades (no moving track), Effects None shows the old toast, no long task starts it;
//      the wiring: a climb after a fight (sub-rank: small, a tier's first reach: big, again: small; a sign-in's rating or a drop: none), a rank-up
//      over results waits for them, achievements announced once and not in a fight, a moment waits for the pack opener, a notice's kit items
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
// ---- 1. files
const V = rd('bramblewood-fx-v.js'), F = rd('bramblewood-fx-f.js'), app = rd('arena_app.js'), TXT = rd('bramblewood-texts.js');
{ const sec = V.slice(V.indexOf('// 10b. DOPA1'), V.indexOf('// Which events FX.V draws'));
  ok(sec.length > 2000 && ['M.rankUp = function', 'M.achvPop = function', 'M.itemGet = function', 'M.dopaStop = function', 'M.dopaState = function'].every(k=> sec.includes(k)), 'fx-v section 10b: rankUp, achvPop, itemGet, dopaStop, dopaState');
  ok(!/filter\s*:|mix-blend-mode|requestAnimationFrame|setInterval/.test(sec), 'section 10b: no filter, no blend mode, no frame loop');
  ok(/chestTrack\(el, prop, pts, total\)/.test(sec), 'its tracks are the chest\'s (chestTrack): a skip is finish, a strip steps currentTime');
  ['rareRise', 'leaderSlam', 'heroLevel', 'unlockChime', 'achievement', 'shelfPick', 'pickup', 'lootPop'].forEach(c=> ok(new RegExp(`S\\([^;]*'${c}'`).test(sec), `cue ${c} (an existing one)`)); }
const blk = app.slice(app.indexOf('// DOPA1:BEGIN'), app.indexOf('// DOPA1:END'));
ok(blk.length > 1000 && ['function dopaRankNote', 'function dopaAchvCheck', 'function dopaItemGot', 'function dopaQueue', 'function dopaFree'].every(k=> blk.includes(k)), 'the DOPA1 block in arena_app.js');
ok(/function saveRatingLocal\(\)\{ const was = loadRatingLocal\(\);[^\n]*dopaRankNote\(was, myRating\)/.test(app), 'saveRatingLocal tells dopaRankNote the rating before and after');
ok(/milestoneCheckTimer = setTimeout\(\(\)=>\{ try\{ checkXpMilestones\(\); \}catch\(e\)\{\} try\{ dopaAchvCheck\(\); \}catch\(e\)\{\}/.test(app), 'the milestone check also looks for new achievements');
ok(/if\(got\.length\) dopaItemGot\(got, 1200\);/.test(app) && !/if\(got\.length\) setTimeout\(\(\)=>\{ try\{ showToast\(TX\('toast\.field-kit'/.test(app), 'grantKitItems: the moment (dopaItemGot), not the toast');
ok(/add\(c=> c\.querySelector\('\.rw-kit:not\(\.rw-token\)'\), el=>\{ const V = root\.FX && root\.FX\.V; if\(V && V\.itemGet\)/.test(F) && /M\.achvUnlocked\(el\); later\(\(\)=> env\.sound\('achievement'\), 650\);/.test(F), 'results: a kit item found springs out of its chip; the achievement medal has its chime');
const KEYS = {'ui.dopa1-rank-up': 'Rank up!', 'ui.dopa1-new-tier': 'New tier!', 'ui.dopa1-achv': 'Achievement unlocked'};
ok(Object.entries(KEYS).every(([k, e])=> TXT.includes(`"${k}": "${e}"`) && app.includes(`TX('${k}')`)), 'three TX keys the game uses');
{ const packs = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'].map(c=> JSON.parse(rd('lang/' + c + '.json')));
  ok(packs.every(p=> Object.values(KEYS).every(e=> p[e] && p[e] !== e)), 'the three texts in all 12 packs'); }
{ const man = rd('tools/effects-lab/manifest/dopa1.js'), inv = JSON.parse(rd('docs/effects-inventory-2026-10-15.json'));
  let parses = true; try{ new Function(man); }catch(e){ parses = false; } ok(parses, 'the Lab manifest parses');
  ok(['rank-up', 'achv-pop', 'item-get'].every(id=> man.includes(`id:'${id}'`)) && /FX\.V/.test(man), 'the Effects Lab registers rank-up, achv-pop, item-get');
  ok(['rank-up', 'achv-pop', 'item-get'].every(id=> inv.some(e=> e.id === id && e.lab === 'dopa1.js' && e.status === 'live')), 'their inventory rows'); }
ok(/package DOPA1/.test(rd('docs/effects-catalogue.md')) && /(^|\n)## 2026-12-23 Package DOPA1/.test(rd('docs/CHANGELOG.md')) && /tests\/dopa1-2026-12-23\.js/.test(rd('tests/run-all.sh')), 'catalogue, CHANGELOG, run-all.sh');

// ---- 2. the built page
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off'); localStorage.setItem('bw_sfxVolume','0');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
// the three moments as the game starts them; each returns its state right after the call (and how long the call took)
const RUN = `window.__m = {
  big: o=> FX.V.rankUp(Object.assign({from: rankForRating(1480), to: rankForRating(1520), big: true, labels: {title: TX('ui.dopa1-rank-up'), tierUp: TX('ui.dopa1-new-tier'), skip: TX('results.tap-to-skip')}}, o)),
  small: o=> FX.V.rankUp(Object.assign({from: rankForRating(1560), to: rankForRating(1600), labels: {title: TX('ui.dopa1-rank-up')}}, o)),
  achv: o=> FX.V.achvPop([{icon: '🗂️', title: 'Card Collector', tier: 1}, {icon: '🏆', title: 'Battle-Hardened', tier: 3}], Object.assign({labels: {head: TX('ui.dopa1-achv')}}, o)),
  item: o=> FX.V.itemGet(['firepot', 'honeycake'].map(id=> ({icon: ITEM_DEFS[id].icon, name: ITEM_DEFS[id].name, color: ITEM_TINT[id]})), Object.assign({at: {x: 195, y: 520}}, o)) };
  dopaQ.length = 0; FX.V.dopaStop(); localStorage.setItem(ACHV_ANNOUNCED_KEY, JSON.stringify(ACHIEVEMENT_DEFS.map(d=> d.id))); // nothing of the page's own queued
  res3SaveLevelTrack({granted: 999}); // 2026-12-24 (DOPA2): nor a level's gifts (the rating milestones' XP levels the save up; tests/dopa2 covers that moment)
  window.__go = (k, o)=>{ const t = performance.now(); window.__p = __m[k](o || {}); const ms = performance.now() - t, st = FX.V.dopaState();
    return {ms, open: st.open, kind: st.kind, plan: st.plan, anims: st.anims.length, nodes: document.querySelectorAll('.fxv-dp *').length}; };
  // a track that moves: any property but opacity whose keyframes are not all the same
  window.__moving = ()=> FX.V.dopaState().anims.filter(a=>{ const k = a.effect.getKeyframes(); return Object.keys(k[0] || {}).filter(p=> !['offset', 'easing', 'composite', 'computedOffset', 'opacity'].includes(p)).some(p=> new Set(k.map(f=> f[p])).size > 1); }).length;`;
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  if(!fs.existsSync(EXE)){ console.log('  (browser part skipped: no Chromium at ' + EXE + ')'); }
  const b = fs.existsSync(EXE) ? await pw().chromium.launch({executablePath: EXE}) : null; const errs = [];
  const open = async(reduce)=>{ const pg = await b.newPage({viewport: {width: 390, height: 844}, reducedMotion: reduce ? 'reduce' : 'no-preference'});
    pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`);
    await pg.waitForFunction(()=> typeof dopaRankNote === 'function' && window.FX && FX.V && FX.V.rankUp, null, {timeout: 180000});
    await pg.evaluate(RUN); await pg.evaluate(()=>{ window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; try{ switchTab('play'); }catch(e){} }); await pg.waitForTimeout(800); return pg; };
  const gone = pg=> pg.evaluate(()=> ({open: FX.V.dopaState().open, dom: !!document.querySelector('.fxv-dp')}));
  try{ if(b){
    const pg = await open();
    // a. each moment runs, within its budget, bounded, and a call is not a long task
    const BUDGET = {big: [2400, 2600], small: [900, 3000], achv: [1100, 3400], item: [1300, 3200]}; // [settle, total] at most (ms)
    for(const k of Object.keys(BUDGET)){
      const s = await pg.evaluate(k=> __go(k), k);
      ok(s.open && s.anims > 4 && s.nodes < 160, `${k}: runs (${s.anims} tracks, ${s.nodes} nodes)`);
      ok(s.plan.settle <= BUDGET[k][0] && s.plan.total <= BUDGET[k][1], `${k}: within its time budget (settle ${s.plan.settle} ms, total ${s.plan.total} ms)`);
      const ms = [s.ms]; for(let i = 0; i < 2; i++) ms.push((await pg.evaluate(k=> __go(k), k)).ms);
      ok(ms.sort((a, c)=> a - c)[1] < 50, `${k}: starting it is not a long task (median ${ms[1].toFixed(1)} ms)`);
      await pg.evaluate(()=> FX.V.dopaStop()); ok(!(await gone(pg)).dom, `${k}: dopaStop leaves nothing`); }
    // b. the big rank-up: a tap skips to the end (every track at settle), a second closes; Esc the same
    { await pg.evaluate(()=> __go('big', {dwell: 0})); await pg.waitForTimeout(300);
      await pg.mouse.click(195, 420); const a = await pg.evaluate(()=>{ const st = FX.V.dopaState(); return {open: st.open, settled: document.querySelector('.fxv-dp').classList.contains('is-settled'), at: st.anims.every(x=> Math.abs(x.currentTime - st.plan.settle) < 1)}; });
      ok(a.open && a.settled && a.at, 'big rank-up: a tap skips to the end ' + JSON.stringify(a));
      await pg.mouse.click(195, 420); await pg.waitForTimeout(600); ok(!(await gone(pg)).dom, 'big rank-up: a second tap closes it');
      await pg.evaluate(()=> __go('big', {dwell: 0})); await pg.keyboard.press('Escape'); const e1 = await pg.evaluate(()=> document.querySelector('.fxv-dp').classList.contains('is-settled'));
      await pg.keyboard.press('Escape'); await pg.waitForTimeout(600); ok(e1 && !(await gone(pg)).dom, 'big rank-up: Esc skips, Esc again closes');
      const r = await pg.evaluate(()=>{ __go('big', {dwell: 1}); const p = __p; FX.V.dopaState().anims.forEach(a=> a.finish()); return new Promise(res=> setTimeout(()=> res(p), 2900)).then(x=> x); });
      ok(r && r.shown === true && !(await gone(pg)).dom, 'big rank-up: it closes by itself after the settle and its dwell'); }
    // c. the non-blocking ones: a tap anywhere ends them and still reaches the page; the achievement card's tap opens Achievements
    { await pg.evaluate(()=>{ window.__hit = 0; document.body.addEventListener('pointerdown', ()=> window.__hit++, true); __go('item'); });
      await pg.mouse.click(40, 700); const i = await gone(pg), hit = await pg.evaluate(()=> window.__hit);
      ok(!i.dom && hit === 1, `item get: a tap ends it and goes through to the page (${JSON.stringify(i)}, hit ${hit})`);
      await pg.evaluate(()=>{ __go('small'); }); await pg.mouse.click(40, 700); ok(!(await gone(pg)).dom, 'small rank-up: a tap ends it');
      await pg.evaluate(()=>{ window.__opened = 0; __go('achv', {onOpen: ()=> window.__opened++}); }); await pg.waitForTimeout(700);
      await pg.mouse.click(40, 700); const stays = (await gone(pg)).dom;
      const c = await pg.evaluate(()=>{ const r = document.querySelector('.fxv-dp-card').getBoundingClientRect(); return {x: r.left + r.width/2, y: r.top + r.height/2}; });
      await pg.mouse.click(c.x, c.y); const g2 = await gone(pg), op = await pg.evaluate(()=> window.__opened);
      ok(stays && !g2.dom && op === 1, `achievement: a tap elsewhere leaves it, a tap on it opens Achievements and closes it (stays ${stays}, opened ${op})`);
      const end = await pg.evaluate(()=>{ __go('item'); const p = __p; return p.then(x=> ({x, open: FX.V.dopaState().open, dom: !!document.querySelector('.fxv-dp')})); });
      ok(end.x && end.x.shown && !end.open && !end.dom, 'item get: plays to its end and removes itself'); }
    // d. the wiring: a climb after a fight
    { const w = await pg.evaluate(async()=>{ const seen = []; const o = FX.V.rankUp; FX.V.rankUp = x=>{ seen.push(x.big ? 'big' : 'small'); return Promise.resolve(); };
        const wait = ()=> new Promise(r=> setTimeout(r, 900)); localStorage.removeItem('bramblewood_rank_best_v1');
        const climb = async(a, c, over)=>{ matchState = over === false ? null : {over: true}; myRating = a; localStorage.setItem('bramblewood_arena_rating', String(a)); myRating = c; saveRatingLocal(); await wait(); };
        await climb(1560, 1600); const s1 = seen.slice();          // Heartwood 2 -> 3: a sub-rank
        await climb(1480, 1520); const s2 = seen.slice();          // Thicket 5 -> Heartwood 1, first reach of Heartwood (the best was Heartwood from the start: not first)
        localStorage.setItem('bramblewood_rank_best_v1', '2');
        await climb(1480, 1520); const s3 = seen.slice();          // first reach now
        await climb(1480, 1520); const s4 = seen.slice();          // again: small
        await climb(1600, 1560); const s5 = seen.slice();          // a drop: nothing
        await climb(1480, 1700, false); const s6 = seen.slice();   // a sign-in's rating (no fight over): nothing
        FX.V.rankUp = o; matchState = null; return {s1, s2, s3, s4, s5, s6, best: localStorage.getItem('bramblewood_rank_best_v1')}; });
      ok(w.s1.join() === 'small', 'a sub-rank climb after a fight: the small moment ' + w.s1);
      ok(w.s2.join() === 'small,small', 'a tier reached before (the best seeded from the rating before): small ' + w.s2);
      ok(w.s3.join() === 'small,small,big', 'a tier\'s first reach: the big moment ' + w.s3);
      ok(w.s4.join() === 'small,small,big,small' && w.s5.length === 4 && w.s6.length === 4, `again: small; a drop or a sign-in's rating: none (${w.s4} | ${w.s5.length} | ${w.s6.length})`);
      ok(w.best === '3', 'the best tier is kept (' + w.best + ')'); }
    // d2. 2026-12-23 (DOPA1 review): one rank-up per fight (a sign-in's cloud pull while its results are up plays none); "Claim all" makes one item moment
    { const g = await pg.evaluate(async()=>{ const seen = []; const o = FX.V.rankUp; FX.V.rankUp = x=>{ seen.push(1); return Promise.resolve(); };
        matchState = {over: true}; localStorage.setItem('bramblewood_arena_rating', '1560'); myRating = 1600; saveRatingLocal();
        myRating = 1700; saveRatingLocal(); await new Promise(r=> setTimeout(r, 900)); FX.V.rankUp = o; matchState = null;
        const calls = []; const oi = FX.V.itemGet; FX.V.itemGet = (l)=>{ calls.push(l.length); return Promise.resolve(); };
        const ov = document.createElement('div'); ov.id = 'packOpenOverlay'; document.body.appendChild(ov);
        dopaItemGot(['firepot'], 0); dopaItemGot(['honeycake'], 0); dopaItemGot(['scoutmap'], 0); await new Promise(r=> setTimeout(r, 300)); ov.remove();
        await new Promise(r=> setTimeout(r, 900)); FX.V.itemGet = oi; return {ranks: seen.length, calls}; });
      ok(g.ranks === 1, 'a second rating save in the same fight plays no second rank-up (' + g.ranks + ')');
      ok(g.calls.length === 1 && g.calls[0] === 3, 'three claims at once: one item moment (' + JSON.stringify(g.calls) + ')'); }
    // e. a rank-up at the end of a fight waits for the results to have shown for a moment; nothing plays over the pack opener
    { const r = await pg.evaluate(async()=>{ document.body.classList.add('bw-in-match'); const card = document.createElement('div'); card.className = 'winloss-card'; card.style.cssText = 'position:fixed; left:10px; top:10px; width:50px; height:50px';
        dopaQueue('rank', ()=> __m.small()); const at = []; for(let t = 0; t < 12; t++){ await new Promise(r=> setTimeout(r, 400)); at.push(FX.V.dopaState().open ? 1 : 0); if(t === 1) document.body.appendChild(card); }
        FX.V.dopaStop(); card.remove(); document.body.classList.remove('bw-in-match'); return at; });
      ok(r.slice(0, 5).every(x=> !x) && r.some(x=> x), 'a fight\'s rank-up waits for its results card, then 2.2 s more ' + r.join(''));
      const p = await pg.evaluate(async()=>{ const ov = document.createElement('div'); ov.id = 'packOpenOverlay'; document.body.appendChild(ov); dopaQueue('item', ()=> __m.item());
        await new Promise(r=> setTimeout(r, 900)); const during = FX.V.dopaState().open; ov.hidden = true; await new Promise(r=> setTimeout(r, 900)); const after = FX.V.dopaState().open; FX.V.dopaStop(); ov.remove(); return {during, after}; });
      ok(!p.during && p.after, 'a moment waits while the pack opener is up ' + JSON.stringify(p)); }
    // f. achievements: each announced once, never during a fight; a notice's kit items: the pack moment
    { const a = await pg.evaluate(async()=>{ const pops = []; const o = FX.V.achvPop; FX.V.achvPop = l=>{ pops.push(l.length); return Promise.resolve(); };
        const ready = ACHIEVEMENT_DEFS.filter(d=> achievementStatus(d, achievementContext()).claimable).length;
        localStorage.setItem(ACHV_ANNOUNCED_KEY, '[]'); document.body.classList.add('bw-in-match'); dopaAchvCheck(); await new Promise(r=> setTimeout(r, 500)); const inFight = pops.length, kept = localStorage.getItem(ACHV_ANNOUNCED_KEY);
        document.body.classList.remove('bw-in-match'); dopaAchvCheck(); await new Promise(r=> setTimeout(r, 900)); dopaAchvCheck(); await new Promise(r=> setTimeout(r, 900));
        FX.V.achvPop = o; return {ready, inFight, kept, pops, announced: JSON.parse(localStorage.getItem(ACHV_ANNOUNCED_KEY)).length}; });
      ok(a.ready > 0 ? (a.inFight === 0 && a.kept === '[]' && a.pops.length === 1 && a.pops[0] === a.ready && a.announced === a.ready) : a.pops.length === 0,
        `achievements: none during a fight, then one pop for all ${a.ready} ready, once (${JSON.stringify(a)})`);
      const k = await pg.evaluate(async()=>{ featureUnlockedSafe = ()=> true; const o = loadItems(); Object.keys(o.counts).forEach(id=> o.counts[id] = 0); saveItems(o);
        const got = grantKitItems(2); await new Promise(r=> setTimeout(r, 1700)); const st = FX.V.dopaState(), names = [...document.querySelectorAll('.fxv-dp-item b')].map(e=> e.textContent);
        FX.V.dopaStop(); return {got: got.length, kind: st.kind, names: names.length, toast: !!document.querySelector('.toast')}; });
      ok(k.got === 2 && k.kind === 'itemGet' && k.names === 2, 'a notice\'s two kit items: the pack moment with both names ' + JSON.stringify(k)); }
    // g. Effects None: no moment, the old toast (rank, achievement, items)
    { const t = await pg.evaluate(async()=>{ localStorage.setItem('bramblewood_fx_level', 'none'); const toasts = []; const o = window.showToast; window.showToast = (m)=> toasts.push(String(m));
        matchState = {over: true}; localStorage.setItem('bramblewood_arena_rating', '1560'); myRating = 1600; saveRatingLocal();
        localStorage.setItem(ACHV_ANNOUNCED_KEY, '[]'); dopaAchvCheck(); dopaItemGot(['firepot'], 0); await new Promise(r=> setTimeout(r, 500));
        window.showToast = o; matchState = null; localStorage.setItem('bramblewood_fx_level', 'high'); return {toasts, open: FX.V.dopaState().open}; });
      const ready = await pg.evaluate(()=> ACHIEVEMENT_DEFS.filter(d=> achievementStatus(d, achievementContext()).claimable).length);
      ok(!t.open && t.toasts.some(m=> /Heartwood 3/.test(m)) && t.toasts.some(m=> /Fire Pot|🔥|Field kit/.test(m)) && (ready === 0 || t.toasts.some(m=> /^🏆/.test(m))), 'Effects None: the toasts, no moment ' + JSON.stringify(t.toasts)); }
    await pg.close();
    // h. reduced motion: each moment only fades (no track moves), still skippable, still closes
    { const rp = await open(true);
      for(const k of ['big', 'small', 'achv', 'item']){ const s = await rp.evaluate(k=> __go(k, {dwell: 0}), k), mv = await rp.evaluate(()=> __moving());
        ok(s.open && mv === 0, `reduced motion: ${k} fades, nothing moves (${mv} moving tracks)`); await rp.evaluate(()=> FX.V.dopaStop()); }
      await rp.evaluate(()=> __go('big', {dwell: 0})); await rp.mouse.click(195, 420); await rp.mouse.click(195, 420); await rp.waitForTimeout(500);
      ok(!(await gone(rp)).dom, 'reduced motion: the big rank-up taps closed');
      await rp.close(); }
    ok(errs.length === 0, 'no page errors ' + errs.slice(0, 2).join(' | '));
  } }catch(e){ ok(false, 'threw ' + (e.stack || e)); }
  if(b) await b.close(); srv.close();
  console.log(fail ? `dopa1: ${fail} of ${n} checks failed` : `dopa1: ${n} checks passed`); process.exit(fail ? 1 : 0);
})();
