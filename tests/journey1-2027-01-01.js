#!/usr/bin/env node
// 2027-01-01 (package JOURNEY1, owner C-2): the built page. Two stories of three cards: the strip on a card's page (unmet cards dark, a tap walks the story),
// and the one line said when both stories stand on one board. J1_SHOTS=<folder> keeps the pictures.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
function pw(){ try{ return require('playwright'); }catch(e){ return require('/opt/npm-tools/node_modules/playwright'); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg'};
const SHOTS = process.env.J1_SHOTS;
const OTTER = ['otter-kit', 'otter-ferryman', 'rivergate-consul'], BIRD = ['greyplume-fledgling', 'sunthroat-courier', 'sunspire-choirmother'];
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html';
    fs.readFile(path.join(ROOT, p), (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(p)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  const open = async(o)=>{ o = o || {}; const ctx = await b.newContext({viewport: o.vp || {width: 390, height: 844}, colorScheme: o.scheme || 'light'});
    const pg = await ctx.newPage(); pg.on('pageerror', e=> errs.push(String(e))); 
    await pg.addInitScript("localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bw_sfxVolume','0');" + (o.lang ? `localStorage.setItem('bramblewood_lang_v1','${o.lang}');` : ''));
    await pg.goto(`http://127.0.0.1:${port}/`);
    await pg.waitForFunction(()=> typeof journeyStripHTML === 'function' && typeof startConquestMatch === 'function' && window.FX, null, {timeout: 120000}); await pg.waitForTimeout(1500);
    await pg.evaluate(()=>{ window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; window.playDialogue = async()=>({}); window.queueDeckSwap = ()=>{}; window.noteGainedForSwap = ()=>{}; window.maybeLeaderLesson = ()=>{}; window.collCheck = ()=>{};
      FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); document.querySelectorAll('.splash').forEach(x=> x.remove()); });
    return {ctx, pg}; };
  const strip = (pg, id)=> pg.evaluate(id=>{ openCardDetail(id, {codex: true}); const s = document.querySelector('#cardDetailOverlay .j3'); if(!s) return null;
    return [...s.querySelectorAll('li')].map(li=>{ const x = li.querySelector('button'); return {id: x.dataset.j3, unmet: li.classList.contains('j3-unmet'), off: x.disabled, label: x.getAttribute('aria-label'), line: li.querySelector(':scope > span').textContent, art: !!x.querySelector('img')}; }); }, id);
  const shot = async(pg, name, sel)=>{ if(!SHOTS) return; const vp = pg.viewportSize(); for(const [w, h] of [[390, 844], [1366, 768]]){ await pg.setViewportSize({width: w, height: h}); await pg.waitForTimeout(600);
      if(sel) await pg.evaluate(s=>{ const e = document.querySelector(s); if(e) e.scrollIntoView({block: 'center'}); }, sel); await pg.screenshot({path: path.join(SHOTS, `${name}-${w}.png`)}); } await pg.setViewportSize(vp); };
  try{
    // 1. the strip
    { const {ctx, pg} = await open();
      const have = await pg.evaluate(ids=> ids.filter(id=>{ const d = getCardDefs()[id]; return d && d.art; }).length, OTTER.concat(BIRD));
      ok(have === 6, 'all six cards exist and have art: ' + have);
      await pg.evaluate(()=> unlockCardForPlayer('otter-kit', 'adminGrant'));
      let s = await strip(pg, 'otter-kit');
      ok(s && s.map(x=> x.id).join() === OTTER.join() && !s[0].unmet && /feather/.test(s[0].line), 'the Otter\'s three steps in order, the first told: ' + JSON.stringify(s));
      ok(s[1].unmet && s[2].unmet && s[1].off && s[1].label === 'Not met yet' && s[1].line === 'Not met yet', 'cards never seen are dark, closed and unnamed');
      await shot(pg, 'strip-first', '#cardDetailOverlay .j3');
      await pg.evaluate(ids=> noteSighted(ids), OTTER.concat(BIRD));
      s = await strip(pg, 'otter-kit'); ok(s.every(x=> !x.unmet && x.art && x.line.length > 20), 'seen is met: all three told');
      await shot(pg, 'strip-otter', '#cardDetailOverlay .j3');
      await pg.click('#cardDetailOverlay [data-j3="otter-ferryman"]');
      ok(await pg.evaluate(()=> cardDetailOpenId === 'otter-ferryman' && !!document.querySelector('#cardDetailOverlay .j3 [data-j3="otter-ferryman"][aria-current]')), 'a tap walks to that card');
      s = await strip(pg, 'sunthroat-courier'); ok(s && s.map(x=> x.id).join() === BIRD.join(), 'the Hummingbird\'s own three');
      await shot(pg, 'strip-bird', '#cardDetailOverlay .j3');
      ok(await strip(pg, 'worker-ant') === null, 'no strip on a card outside the two stories');
      await pg.evaluate(()=>{ document.getElementById('cdCloseXBtn').click(); });
      // 2. the line on the board
      await pg.evaluate(()=>{ saveEnergyState({current: 60, lastRegenAt: Date.now()}); Object.entries(myDeckCounts).forEach(([id, k])=>{ for(let i = 0; i < k; i++) unlockCardForPlayer(id, 'test'); }); setVoiceLinesMode('leaders');
        startConquestMatch('m1', '0-2', {skipEnergyCost: true, noOpener: true}); });
      await pg.waitForTimeout(2500); await pg.evaluate(()=>{ const v = document.querySelector('.vs-screen'); if(v) v.click(); }); await pg.waitForTimeout(4000);
      const stand = (mine, foe)=> pg.evaluate(async([mine, foe])=>{ const m = matchState, e = makeSimEngine(getCardDefs()); document.querySelectorAll('.speech-bubble').forEach(x=> x.remove()); m._j3 = false;
        const mk = (id, slot)=>{ const c = e.makeBoardCard(id); c.wait = 0; c.slot = slot; return c; };
        m.players[1].row = {left: [], center: mine.map((id, i)=> mk(id, i)), right: []}; m.players[2].row = {left: [], center: foe.map((id, i)=> mk(id, i)), right: []};
        renderBoard(); await new Promise(r=> setTimeout(r, 1800)); return [...document.querySelectorAll('.speech-bubble')].map(x=> x.textContent); }, [mine, foe]);
      ok((await stand(['otter-kit'], [])).join() === '', 'one story alone says nothing');
      let say = await stand(['otter-kit'], ['greyplume-fledgling']); ok(say.length === 1 && /feather back/.test(say[0]), 'the two young ones: ' + say);
      await shot(pg, 'board-line');
      const again = await pg.evaluate(async()=>{ document.querySelectorAll('.speech-bubble').forEach(x=> x.remove()); renderBoard(); await new Promise(r=> setTimeout(r, 1500)); return document.querySelectorAll('.speech-bubble').length; });
      ok(again === 0, 'once a fight');
      say = await stand(['otter-kit'], ['sunthroat-courier']); ok(say.length === 1 && /know that song/.test(say[0]), 'two different steps: the song: ' + say);
      await pg.evaluate(()=> setVoiceLinesMode('off')); ok((await stand(['otter-ferryman'], ['sunthroat-courier'])).length === 0, 'Voice lines Off stays quiet');
      await ctx.close(); }
    // 3. German and Tamil at 360, dark
    for(const lang of ['de', 'ta']){
      const {ctx, pg} = await open({lang, vp: {width: 360, height: 740}, scheme: 'dark'}); await pg.evaluate(ids=>{ unlockCardForPlayer('rivergate-consul', 'adminGrant'); noteSighted(ids); }, OTTER);
      await strip(pg, 'rivergate-consul'); await pg.waitForTimeout(900);
      const s = await pg.evaluate(()=> [...document.querySelectorAll('#cardDetailOverlay .j3 li')].map(li=> ({line: li.querySelector(':scope > span').textContent}))), w = await pg.evaluate(()=> [document.documentElement.scrollWidth, document.querySelector('#cardDetailOverlay .j3').scrollWidth - document.querySelector('#cardDetailOverlay .j3').clientWidth]);
      ok(s && !/Both banks/.test(s[2].line) && w[0] <= 360 && w[1] <= 0, `${lang}: told in its own words, fits 360: ${w} ${s && s[2].line}`);
      if(SHOTS){ await pg.evaluate(()=> document.querySelector('#cardDetailOverlay .j3').scrollIntoView({block: 'center'})); await pg.waitForTimeout(500); await pg.screenshot({path: path.join(SHOTS, `strip-${lang}-360-dark.png`)}); }
      await ctx.close(); }
    ok(!errs.length, 'no page errors: ' + errs.slice(0, 3).join(' | '));
  }finally{ await b.close(); srv.close(); }
  console.log(`journey1: ${n - fail} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch(e=>{ console.log('journey1: crashed', e); process.exit(1); });
