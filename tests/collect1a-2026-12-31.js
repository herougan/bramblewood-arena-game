#!/usr/bin/env node
// 2026-12-31 (package COLLECT1A, owner item 29): the built page. The score's sum on three saves and that it never reads below the old one; the level
// ladder; a chromatic look (price by rarity, two taps, every copy, +2); the line under cards newly won; the level told once and never over a fight.
// COLL_SHOTS=<folder> keeps the pictures.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
function pw(){ try{ return require('playwright'); }catch(e){ return require('/opt/npm-tools/node_modules/playwright'); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg'};
const SHOTS = process.env.COLL_SHOTS;
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html';
    fs.readFile(path.join(ROOT, p), (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(p)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  const open = async(o)=>{ o = o || {}; const ctx = await b.newContext({viewport: o.vp || {width: 390, height: 844}, colorScheme: o.scheme || 'light', reducedMotion: o.reduce ? 'reduce' : 'no-preference'});
    const pg = await ctx.newPage(); pg.on('pageerror', e=> errs.push(String(e)));
    await pg.addInitScript("sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bw_sfxVolume','0');" + (o.lang ? `localStorage.setItem('bramblewood_lang_v1','${o.lang}');` : ''));
    await pg.goto(`http://127.0.0.1:${port}/`);
    await pg.waitForFunction(()=> typeof collScore === 'function' && typeof openCardDetail === 'function' && window.FX, null, {timeout: 90000});
    await pg.evaluate(()=>{ window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; window.playDialogue = async()=>({}); window.queueDeckSwap = ()=>{}; window.noteGainedForSwap = ()=>{}; window.maybeLeaderLesson = ()=>{};
      FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); });
    await pg.waitForTimeout(700); await pg.evaluate(()=> document.querySelectorAll('.splash').forEach(x=> x.remove())); return {ctx, pg}; };
  // a save: n cards that start locked, each granted once; the tutorial not yet done, so nothing is told
  const give = (pg, o)=> pg.evaluate(o=>{ const defs = getCardDefs(), ids = Object.keys(defs).filter(id=>{ const d = defs[id]; return d.locked && !d.token && !d.test && !d.hero && !d.faction && (!d.cardType || d.cardType === 'creature') && !isHofVariant(d) && !d.derivedFrom && !isEasterEgg(d); });
    const common = ids.filter(id=> (defs[id].rarity || 'common') === 'common'), legend = ids.find(id=> defs[id].rarity === 'legendary');
    const pick = common.slice(0, o.n); if(pick.length < o.n) throw new Error('only ' + pick.length + ' commons of ' + ids.length); if(legend && o.legend) pick.push(legend);
    pick.forEach(id=>{ unlockCardForPlayer(id, 'adminGrant'); if(o.level) myCardLevels[id] = o.level; });
    if(o.gems) myCardSockets = {[pick[0]]: {u1: 'ember'}, [pick[1]]: {u2: 'tide2+stone'}};
    return {pick, legend, rest: common.slice(o.n)}; }, o);
  const sum = pg=> pg.evaluate(()=>{ const c = collectionStats(), i = collectionScoreInfo(); let want = 0; c.ids.forEach(id=> want += 10 + Math.max(0, getCardLevel(id) - 1)); return {score: i.score, want, old: c.levelSum, owned: c.ids.length, level: i.level, next: i.next}; });
  const shot = async(pg, name, sel)=>{ if(!SHOTS) return; const vp = pg.viewportSize(); for(const [w, h] of [[390, 844], [1366, 768]]){ await pg.setViewportSize({width: w, height: h}); await pg.waitForTimeout(500);
      if(sel) await pg.evaluate(s=>{ const e = document.querySelector(s); if(e) e.scrollIntoView({block: 'center'}); }, sel);
      await pg.screenshot({path: path.join(SHOTS, `${name}-${w}.png`)}); } await pg.setViewportSize(vp); };
  try{
    // 1. the sum on three saves; nobody's number falls
    for(const [name, o, gem] of [['new', {n: 2}, 0], ['mid', {n: 20, level: 4, gems: 1}, 5 + 7 + 5], ['old', {n: 60, level: 10, legend: 1}, 0]]){
      const {ctx, pg} = await open(); await give(pg, o); const s = await sum(pg);
      ok(s.score === s.want + gem && s.score >= s.old, `${name}: 10 a card, 1 a level above the first, gems 5 (+2 refined), never under the old number: ${JSON.stringify(s)}`); await ctx.close(); }
    // 2. the ladder
    { const {ctx, pg} = await open();
      const l = await pg.evaluate(()=> [0, 109, 110, 169, 170, 230].map(collLevel).concat([collAt(1), collAt(2)]));
      ok(l.join() === '0,0,1,1,2,3,110,170', 'level 1 at 110, one more every 60: ' + l.join());
      // 3. the chromatic look
      const g = await give(pg, {n: 12, legend: 1});
      await pg.evaluate(id=>{ unlockCardForPlayer(id, 'adminGrant'); myCurrencies.dust = 500; openCardDetail(id, {codex: true}); }, g.pick[0]);
      const price = await pg.evaluate(a=> [chromaPrice(getCardDefs()[a[0]]), chromaPrice(getCardDefs()[a[1]]), myCardCopies[a[0]].length], [g.pick[0], g.legend]);
      ok(price[0] === 8 && price[1] === 72 && price[2] === 2, 'price linear by rarity from 8; two copies owned: ' + price);
      const btn = ()=> pg.evaluate(()=>{ const x = document.getElementById('collLookBtn'); return x ? x.textContent.trim() : null; });
      // the save has passed level 1 (13 cards): no free pick yet, so it costs Magic Dust
      const before = await sum(pg); ok(/8$/.test(await btn()), 'the button names the price: ' + await btn()); await shot(pg, 'detail-before', '.cd-dc');
      await pg.click('#collLookBtn'); let dust = await pg.evaluate(()=> myCurrencies.dust); ok(dust === 500 && /again/.test(await btn()), 'the first tap only asks: ' + await btn());
      await pg.click('#collLookBtn'); dust = await pg.evaluate(()=> myCurrencies.dust); const after = await sum(pg);
      ok(dust === 492 && /on$/.test(await btn()) && after.score === before.score + 2, `the second unlocks: 8 Dust, +2 score (${before.score} to ${after.score}, dust ${dust})`);
      await shot(pg, 'detail-after', '.cd-dc');
      const tiles = await pg.evaluate(id=>{ const h = document.createElement('div'); h.innerHTML = cardTileHTML(getCardDefs()[id]) + cardTileHTML(getCardDefs()[id], {size: 'full'}); return h.querySelectorAll('.card-tile.is-chroma').length; }, g.pick[0]);
      ok(tiles === 2, 'every tile of that card wears it: ' + tiles);
      await pg.click('#collLookBtn'); ok(/off$/.test(await btn()) && (await pg.evaluate(id=> chromaCls(id), g.pick[0])) === '' && (await sum(pg)).score === after.score, 'off keeps the unlock and its points');
      await pg.click('#cdCloseXBtn');
      // 4. the line under newly won cards
      const line = await pg.evaluate(a=>{ unlockCardForPlayer(a[0], 'adminGrant'); const h = document.createElement('div'); h.innerHTML = rewardsPanelHTML({rewardCardIds: [a[0]]});
        const k = document.createElement('div'); k.innerHTML = rewardsPanelHTML({rewardCardIds: [a[1]]}); return [(h.querySelector('.coll-gain') || {}).textContent, !!k.querySelector('.coll-gain')]; }, [g.rest[0], g.pick[0]]);
      ok(line[0] === '+10 collection' && line[1] === false, 'a new card adds its line, a second copy none: ' + JSON.stringify(line));
      // 4b. the same line on a pack's summary: the new card counts, the second copy does not
      await pg.evaluate(a=>{ unlockCardForPlayer(a[0], 'adminGrant'); openPackAnimation({id: 'test', name: 'Test pack', icon: '🎁'}, [{results: [{id: a[0], isNew: true}, {id: a[1], isNew: false}]}], {bundle: true}); }, [g.rest[3], g.pick[0]]);
      await pg.click('#packOpenOverlay #poSkip', {timeout: 8000}); await pg.waitForSelector('#packOpenOverlay #poDone', {timeout: 8000});
      const packLine = await pg.evaluate(()=> [...document.querySelectorAll('#packOpenOverlay .coll-gain')].map(x=> x.textContent));
      ok(packLine.length === 1 && packLine[0] === '+10 collection', 'the pack summary says what its new card adds: ' + JSON.stringify(packLine));
      await shot(pg, 'pack-summary'); await pg.click('#packOpenOverlay #poDone'); await pg.waitForTimeout(400);
      // 5. the level, once
      const up = ()=> pg.evaluate(()=>{ collCheck(); return [...document.querySelectorAll('.coll-up')].map(x=> x.textContent); });
      ok((await up()).length === 0, 'nothing is told during the tutorial');
      await pg.evaluate(()=>{ localStorage.setItem('bramblewood_arena_tutorial_done', '1'); localStorage.setItem('bramblewood_tutorial2_done_v1', '1'); matchState = {over: false}; });
      ok((await up()).length === 0, 'never over a fight');
      await pg.evaluate(()=>{ matchState = null; }); await pg.waitForFunction(()=> !s1lBusy(), null, {timeout: 12000}).catch(async()=> console.log('  busy:', await pg.evaluate(()=> JSON.stringify([storyWindowUp(), [...document.querySelectorAll('.toast, .modal-overlay, [role="dialog"]')].filter(e=> e.getClientRects().length).map(e=> (e.id || e.className) + ' ' + e.textContent.slice(0, 50)), mapTitleHold(), dialoguesPending.size])))); // 2027-01-01 (FIRSTHOUR2): told when nothing else speaks
      // 2027-01-01 (TESTDEBT21): the next page tells it if this one cannot (switchTab asks), so ask until it can; what stands in the way is named; both looks in one go (it leaves after 3.5 s)
      let m = await pg.evaluate(async()=>{ const q = ()=> [...document.querySelectorAll('.coll-up')].map(x=> x.textContent); for(let i = 0; i < 60; i++){ collCheck(); const a = q(); if(a.length){ collCheck(); return [a, q().length]; } await new Promise(r=> setTimeout(r, 250)); }
        return [[], 0, [bwLateIn(), s1lBusy(), loadTutorialDone(), loadTutorial2Done(), !!(matchState && !matchState.over), [...document.querySelectorAll('.pass-overlay,.rr-stage,#cardDetailOverlay:not([hidden]),#packOpenOverlay:not([hidden]),.starter-modal,.coach-tip')].map(e=> e.id || e.className)]]; });
      ok(m[0].length === 1 && /Collection level/.test(m[0][0]), 'then told, one window: ' + JSON.stringify(m));
      ok(m[1] === 1, 'not twice'); await shot(pg, 'level-up');
      await pg.evaluate(()=>{ const x = document.querySelector('.coll-up'); if(x) x.click(); }); ok((await up()).length === 0, 'a tap skips it and it stays gone');
      // the Traveller and the free picks
      const t = await pg.evaluate(()=>{ const s = collLoad(), c = collectionStats(); return {gift: s.on.includes('wandering-traveller'), owns: c.ids.includes('wandering-traveller'), picks: collPicks(s, collectionScoreInfo().level), top: s.top}; });
      ok(t.gift === t.owns && t.picks === t.top - 1, 'the Traveller wears it from level 1; a pick for every level after: ' + JSON.stringify(t));
      await pg.evaluate(id=> openCardDetail(id, {codex: true}), g.pick[1]);
      if(t.picks){ ok(/free/.test(await btn()), 'a free pick is offered first: ' + await btn()); const d0 = await pg.evaluate(()=> myCurrencies.dust); await pg.click('#collLookBtn'); await pg.click('#collLookBtn');
        ok(await pg.evaluate(d=> myCurrencies.dust === d && collLoad().used === 1, d0), 'and costs nothing'); }
      await pg.click('#cdCloseXBtn');
      await pg.evaluate(()=> switchTab('codex')); await pg.waitForTimeout(1500);
      const bar = await pg.evaluate(()=> ({t: (document.querySelector('.cx-score') || {}).textContent || '', w: document.documentElement.scrollWidth}));
      ok(/Collection level \d+/.test(bar.t) && /to level/.test(bar.t) && bar.w <= 390, 'the Codex foot: the number, its level, the way on: ' + bar.w);
      await shot(pg, 'codex-foot', '.cx-score');
      if(SHOTS){ await pg.evaluate(()=> switchTab('profile')); await pg.waitForTimeout(1200); await shot(pg, 'profile', '.pf-score-card');
        await pg.evaluate(ids=>{ ids.forEach(id=> unlockCardForPlayer(id, 'adminGrant')); const o = document.createElement('div'); o.id = 'collShot'; o.style.cssText = 'position:fixed;inset:0;z-index:8000;overflow:auto;background:var(--bg);padding:24px 12px';
          o.innerHTML = '<div class="modal" style="margin:0 auto">' + rewardsPanelHTML({rewardCardIds: ids, conquestRewardEarned: {gold: 40, dust: 20}}) + '</div>'; document.body.appendChild(o); }, g.rest.slice(1, 3));
        await shot(pg, 'results'); await pg.evaluate(()=> document.getElementById('collShot').remove()); }
      // two devices
      const merged = await pg.evaluate(()=> JSON.parse(PROGRESS_MERGE_KEYS.bramblewood_coll_v1('{"on":["a"],"used":1,"top":3}', '{"on":["b"],"used":2,"top":2}')));
      ok(merged.on.join() === 'a,b' && merged.used === 2 && merged.top === 3 && await pg.evaluate(()=> PROGRESS_KEYS.includes('bramblewood_coll_v1')), 'the looks travel with the save: ' + JSON.stringify(merged));
      await ctx.close(); }
    // 6. German and Tamil at 360, dark, reduced motion
    for(const lang of ['de', 'ta']){
      const {ctx, pg} = await open({lang, vp: {width: 360, height: 740}, scheme: 'dark', reduce: true}); await give(pg, {n: 14});
      await pg.evaluate(()=>{ localStorage.setItem('bramblewood_arena_tutorial_done', '1'); localStorage.setItem('bramblewood_tutorial2_done_v1', '1'); collCheck(); }); await pg.waitForTimeout(300);
      const t = await pg.evaluate(()=> ({up: (document.querySelector('.coll-up') || {}).textContent || '', w: document.documentElement.scrollWidth, anim: getComputedStyle(document.querySelector('.coll-up') || document.body).animationName}));
      ok(t.up && !/Collection level/.test(t.up) && t.w <= 360 && t.anim === 'none', `${lang}: the level in its own words at 360, still: ` + JSON.stringify(t));
      if(SHOTS) await pg.screenshot({path: path.join(SHOTS, `level-up-${lang}-360-dark.png`)});
      // the joined lines (look button, level and the way on) read in the language too, not only the single ones
      const english = await pg.evaluate(async()=>{ const id = collectionStats().ids.find(i=> i !== 'wandering-traveller'); openCardDetail(id, {codex: true}); await new Promise(r=> setTimeout(r, 900));
        const a = document.getElementById('collLookBtn').textContent; document.getElementById('cdCloseXBtn').click(); switchTab('codex'); await new Promise(r=> setTimeout(r, 1800)); return [a, (document.querySelector('.cx-score-n') || {}).textContent]; });
      ok(!/Chromatic/.test(english[0]) && !/Collection level|to level/.test(english[1]), `${lang}: the look button and the Codex foot: ${english}`);
      await ctx.close(); }
    ok(!errs.length, 'no page errors: ' + errs.slice(0, 3).join(' | '));
  }finally{ await b.close(); srv.close(); }
  console.log(`collect1a: ${n - fail} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch(e=>{ console.log('collect1a: crashed', e); process.exit(1); });
