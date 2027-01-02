#!/usr/bin/env node
// 2027-01-02 (package CODEX5): the Card album in the built game. Sets by default (All stays when picked), held cards first, a missing card
// a silhouette with where it waits, one line on top that turns to the next missing card, words on a computer's buttons, and neither the
// collection-level news nor a talk over an album page.
'use strict';
const path = require('path'), http = require('http'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
const { chromium } = require('playwright');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  ✗', m); } };
const TYPES = {'.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.webp':'image/webp', '.png':'image/png', '.css':'text/css'};
const srv = http.createServer((q, r)=>{ const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
  fs.readFile(f, (e, b)=>{ r.writeHead(e ? 404 : 200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(e ? '' : b); }); });
(async ()=>{
  await new Promise(res=> srv.listen(0, '127.0.0.1', res));
  const exe = '/opt/pw-browsers/chromium';
  const b = await chromium.launch(fs.existsSync(exe) && fs.statSync(exe).isFile() ? {executablePath: exe} : {});
  for(const [w, h] of [[1366, 768], [390, 844]]){
    const pg = await b.newPage({viewport:{width:w, height:h}}); pg.setDefaultTimeout(60000); const errs = []; pg.on('pageerror', e=> errs.push(e.message));
    await pg.route(u=> !u.href.startsWith('http://127.0.0.1'), r=> r.abort());
    await pg.addInitScript(()=>{ localStorage.setItem('bramblewood_arena_tutorial_done', '1'); localStorage.setItem('bramblewood_tutorial2_done_v1', '1'); sessionStorage.setItem('bramblewood_seen_splash', '1'); });
    await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html`); await pg.waitForFunction(()=> typeof switchTab === 'function' && typeof getCardDefs === 'function'); await pg.waitForTimeout(1500);
    await pg.evaluate(()=>{ awardXp = ()=>{}; checkXpMilestones = ()=>{}; playDialogue = ()=>{}; maybeRarityLesson = ()=>{}; FEATURE_SPOTS.forEach(s=> unlockFeature(s.key)); switchTab('codex'); });
    await pg.waitForSelector('.cx-goal-next');
    const r = await pg.evaluate(()=>{
      const slots = [...document.querySelectorAll('.al-grid')][0], kinds = [...slots.children].map(e=> e.matches('.cx-pocket') ? 2 : e.querySelector('.cx-ghost') ? 1 : e.querySelector('.cx-tile-wrap') ? 0 : 3).filter(k=> k < 3);
      const ghost = document.querySelector('.cx-ghost'), pages = [...document.querySelectorAll('.al-page')].map(e=> e.getBoundingClientRect());
      const over = el=>{ const q = el.getBoundingClientRect(); return pages.some(p=> q.left < p.right && q.right > p.left && q.top < p.bottom && q.bottom > p.top); };
      collSave({on: [], off: [], used: 0, top: 0}); const st = collectionStats(); for(let i = 0; collLevel(collScore(st.ids, collLoad())) < 1 && i < 200; i++){ unlockCardForPlayer(Object.keys(getCardDefs())[i], 'admin'); st.ids = collectionStats().ids; }
      packRevealQueue.length = 0; document.querySelectorAll('.pass-overlay, .rr-stage, .coach-tip').forEach(e=> e.remove()); collCheck();
      const news = document.querySelector('.coll-up'), newsOver = news ? over(news) : null, inLine = !!(news && news.closest('.ib-bar')); if(news) news.remove();
      dialogueDock(); document.querySelector('#dialogueDock .dlg-lines').innerHTML = '<div class="dlg-line"><p>Notice how the cards fall into families? Otters, badgers and moles are all Beasts.</p></div>'; stackSync();
      const talkOver = over(document.querySelector('#dialogueDock .dlg-lines')); document.querySelector('#dialogueDock .dlg-lines').replaceChildren();
      return {kinds, shelf: vs1Shelf(), where: ghost ? ghost.querySelector('.cx-where').textContent : null, ghostStats: ghost ? getComputedStyle(ghost.querySelector('.stats')).visibility : null,
        line: document.querySelector('.cx-goal').textContent, words: getComputedStyle(document.querySelector('.ib-btn[data-ib="filters"]'), '::after').content, newsOver, inLine, talkOver,
        over: document.documentElement.scrollWidth - innerWidth};
    });
    ok(r.shelf === 'map', `${w}: sets by default (${r.shelf})`);
    ok(r.kinds.length && r.kinds.join() === r.kinds.slice().sort().join(), `${w}: held, then met, then empty places (${r.kinds})`);
    ok(r.where === null || (r.where && r.ghostStats === 'hidden'), `${w}: a met, missing card says where and shows no numbers (${r.where}, ${r.ghostStats})`);
    ok(/level 1|level 2/.test(r.line) && /Next card: Map \d/.test(r.line), `${w}: the line says what comes next (${r.line})`);
    ok(w < 900 ? r.words === 'none' : /Filters/.test(r.words), `${w}: words on a computer's buttons only (${r.words})`);
    ok(r.inLine && r.newsOver === false, `${w}: the level news stands in the line, not over a page (${r.inLine} ${r.newsOver})`);
    ok(r.talkOver === false, `${w}: a talk is not over a page`);
    ok(r.over <= 0, `${w}: no sideways scroll`);
    await pg.waitForTimeout(300);
    await pg.evaluate(()=>{ const pr = loadConquestProgress(); mainConquestMaps().slice(0, 4).forEach(m=> m.nodes.forEach(nd=> pr.completed.push(conquestNodeId(m.id, nd.key)))); saveConquestProgress(pr); codexFilter.shelf = 'map'; renderCodexGrid(); }); await pg.waitForTimeout(600);
    const pl = await pg.evaluate(()=>{ const e = [...document.querySelectorAll('.al-page')].map(p=> ({p, i: p.querySelector('.al-plate')})).filter(x=> x.i); const cards = [...document.querySelectorAll('.al-sleeve, .cx-pocket')].map(c=> c.getBoundingClientRect());
      return {n: e.length, art: e.every(x=> /art\/maps\//.test(x.i.style.backgroundImage)), hit: e.some(x=>{ const q = x.i.getBoundingClientRect(); return cards.some(c=> c.bottom > q.top + 1 && c.top < q.bottom && c.right > q.left && c.left < q.right); }), word: document.querySelector('.cx-ladder').dataset.word}; });
    ok(pl.n > 0 && pl.art && !pl.hit, `${w}: the map's painting stands under the cards, not behind them (${JSON.stringify(pl)})`);
    ok(pl.word === 'Owned', `${w}: the two numbers say what they count (${pl.word})`);
    const t = await pg.evaluate(()=>{ codexFilter.shelf = ''; renderCodexGrid(); const all = vs1Shelf(); return new Promise(res=> setTimeout(()=>{ document.querySelector('.cx-goal').click(); setTimeout(()=> res({all, shelf: codexFilter.shelf, pockets: document.querySelectorAll('.cx-pocket, .cx-ghost').length}), 1200); }, 400)); });
    ok(t.all === '' && t.shelf === 'map' && t.pockets > 0, `${w}: All stays when picked, and the line turns to the set with the next missing card (${JSON.stringify(t)})`);
    ok(!errs.length, 'no page errors: ' + errs.slice(0, 3).join(' | ')); await pg.close(); }
  await b.close(); srv.close();
  console.log(`codex5: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
})();
