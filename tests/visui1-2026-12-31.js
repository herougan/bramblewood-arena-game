#!/usr/bin/env node
// 2026-12-31 (package VISUI1, owner item 17 "Please centre the codex"): the Codex book's shelves in the built game. Pockets only for
// reached maps and packs and never with a name or a picture, none under a filter or in Admin Mode; the header's met / owned / all;
// the seal stamps once; the ribbons keep their places under a filter; a phone keeps the list; the book stands in the middle.
// TRANSIT1: the five pages' openings (length, transform / opacity only, a second tap, once a minute, reduced motion, none for Home).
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
  const open = async (w, h, calm)=>{
    const pg = await b.newPage({viewport:{width:w, height:h}, ...(calm ? {reducedMotion:'reduce'} : {})}); pg.setDefaultTimeout(60000); const errs = []; pg.on('pageerror', e=> errs.push(e.message));
    await pg.route(u=> !u.href.startsWith('http://127.0.0.1'), r=> r.abort());
    await pg.addInitScript(()=>{ localStorage.setItem('bramblewood_arena_tutorial_done', '1'); sessionStorage.setItem('bramblewood_seen_splash', '1'); });
    await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html`); await pg.waitForFunction(()=> typeof switchTab === 'function' && typeof getCardDefs === 'function'); await pg.waitForTimeout(1500);
    await pg.evaluate(()=>{ awardXp = ()=>{}; checkXpMilestones = ()=>{}; playDialogue = ()=>{}; maybeRarityLesson = ()=>{}; FEATURE_SPOTS.forEach(s=> unlockFeature(s.key));
      codexFilter.shelf = 'map'; switchTab('codex'); });
    await pg.waitForSelector('.al-album');
    return {pg, errs};
  };
  { const {pg, errs} = await open(1366, 860);
    const r = await pg.evaluate(()=>{
      const defs = getCardDefs(), S = ()=> codexAlbumState;
      const read = ()=>({ pockets: S().pages.flatMap(p=> p.ids).filter(i=> i[0] === '?'), secs: [...new Set(S().pages.flatMap(p=> p.parts.map(q=> q.sec.key)))],
        html: [...document.querySelectorAll('.cx-pocket')].map(e=> e.outerHTML).join(''), ribbons: [...document.querySelector('.cx-ribbons-in').children].map(e=> e.getAttribute('aria-label') || '-') });
      const fresh = read(), names = fresh.pockets.map(i=> defs[i.slice(1)].name).filter(x=> fresh.html.includes(x));
      const head = document.querySelector('.al-count').textContent;
      const box = e=>{ const q = document.querySelector(e).getBoundingClientRect(); return q.left + q.width / 2; };
      const centre = [box('.al-album'), box('#view-codex')], jump = !!document.querySelector('[data-pgjump]'), top = [Math.round(document.querySelector('.al-album').getBoundingClientRect().top), !!document.querySelector('#cxTopSlot .cx-shelf'), !!document.querySelector('.pg-info')];
      // more road: more shelves
      const pr = loadConquestProgress(); mainConquestMaps().slice(0, 6).forEach(m=> m.nodes.forEach(nd=>{ const k = conquestNodeId(m.id, nd.key); if(!pr.completed.includes(k)) pr.completed.push(k); })); saveConquestProgress(pr); renderCodexGrid();
      const far = read(), reached = new Set(mainConquestMaps().filter(m=> isMapUnlocked(m, loadConquestProgress())).map(m=> 'vs1-m-' + m.id));
      // a filter: no pockets, the ribbons stay in their places
      const lastMap = far.secs.filter(k=> k.startsWith('vs1-m-')).pop();
      const some = far.pockets.length && far.pockets[0].slice(1); noteSighted([some]); /* 2027-01-01 (TESTDEBT18): met as the game meets it: the shelf's first pocket is the Honey Bee now (FOLD11), which the seen list alone does not show (every sight also discovers) */ codexFilter.q = defs[some].name.toLowerCase(); renderCodexGrid();
      const filtered = read(); codexFilter.q = ''; codexFilter.rarity = 'common'; renderCodexGrid(); const byRarity = read().pockets.length; codexFilter.rarity = '';
      adminModeEnabled = true; renderCodexGrid(); const admin = S().pages.flatMap(p=> p.ids).filter(i=> i[0] === '?').length; adminModeEnabled = false;
      codexFilter.shelf = 'pack'; renderCodexGrid(); const packs = [...new Set(S().pages.flatMap(p=> p.parts.map(q=> q.sec.key)))].filter(k=> k.startsWith('vs1-p-')).map(k=> packMapRange(+k.slice(6))[0]), reach = playerMapReach();
      codexFilter.shelf = ''; renderCodexGrid(); const all = {pockets: document.querySelectorAll('.cx-pocket').length, ribbons: !!document.querySelector('.cx-ribbons'), buttons: document.querySelectorAll('[data-shelf]').length};
      return {fresh, far, names, head, top, centre, jump, reached:[...reached], lastMap, filtered, byRarity, admin, packs, reach, all};
    });
    ok(r.fresh.pockets.length > 0 && r.fresh.secs.filter(k=> k.startsWith('vs1-m-')).join() === 'vs1-m-m1', `a new player: pockets, on Map 0 only (${r.fresh.secs})`);
    ok(!r.names.length && !/<img|card-tile|data-defid/.test(r.fresh.html), `a pocket has no name and no picture (${r.names})`);
    ok(/0 met · 0 owned · \d+ in all/.test(r.head), `the header reads met / owned / all (${r.head})`);
    ok(Math.abs(r.centre[0] - r.centre[1]) < 4, `the book stands in the middle (${r.centre})`);
    ok(!r.jump, 'wide: ribbons, no "Go to section" list');
    ok(r.top[0] <= 215 && r.top[1] && !r.top[2], `wide: the book starts at 215 px or higher (2027-01-02 CODEX5: the filters are one line above it), the switch in the tabs' row, no page pill (${r.top})`);
    ok(r.far.secs.length > r.fresh.secs.length && r.far.secs.filter(k=> k.startsWith('vs1-m-')).every(k=> r.reached.includes(k)), `later: only reached maps (${r.far.secs})`);
    ok(!r.filtered.pockets.length && !r.byRarity, 'a search or a rarity: no pockets');
    ok(r.filtered.ribbons.length === r.far.ribbons.length && r.filtered.ribbons.every((x, i)=> x === '-' || x === r.far.ribbons[i]) && r.filtered.ribbons.includes('-'), `under a filter a ribbon goes, the rest keep their places (${r.filtered.ribbons.join('|')})`);
    ok(r.admin === 0, 'Admin Mode: no pockets');
    ok(r.packs.every(f=> f <= r.reach), `By pack: only packs the road has reached (${r.packs} / ${r.reach})`);
    ok(!r.all.pockets && !r.all.ribbons && r.all.buttons === 3, 'All: as before, plus the switch');
    const seal = await pg.evaluate(()=>{
      localStorage.removeItem('bramblewood_codex_sealed_v1'); let knocks = 0; SoundKit.woodKnock = ()=> knocks++;
      codexFilter.shelf = 'map'; renderCodexGrid(); const pr = loadConquestProgress(), reach = playerMapReach();
      Object.values(getCardDefs()).forEach(d=>{ const s = !d.test && !d.token && vs1Section(d, 'map', pr, reach); if(s && s.key === 'vs1-m-m1' && !(myCardCopies[d.id] || []).length) myCardCopies[d.id] = [{level:1, xp:0}]; });
      renderCodexGrid(); const a = [document.querySelectorAll('.al-seal').length, document.querySelectorAll('.al-seal-new').length, knocks];
      renderCodexGrid(); return a.concat([document.querySelectorAll('.al-seal').length, document.querySelectorAll('.al-seal-new').length, knocks]);
    });
    ok(seal.join() === '1,1,1,1,0,1', `a full map gets its seal, stamped and knocked once (${seal})`);
    ok(!errs.length, 'no page errors: ' + errs.slice(0, 3).join(' | ')); await pg.close(); }
  { const {pg, errs} = await open(390, 844);
    await pg.evaluate(()=> Promise.race([Promise.all(document.getAnimations().filter(a=> a.effect && a.effect.getTiming().iterations !== Infinity).map(a=> a.finished.catch(()=>{}))), new Promise(r=> setTimeout(r, 3000))])); // measured once the page has settled (a rising page reads a few px short)
    // VISUI1b: the book has its height back: one row of switch and icons, the title is the jump list, the foot says the page
    const r = await pg.evaluate(()=>{ const q = s=> document.querySelector(s).getBoundingClientRect(), sw = q('.cx-shelf'), ib = q('.ib-btn[data-ib="filters"]');
      return {rib: !!document.querySelector('.cx-ribbons'), over: document.documentElement.scrollWidth - innerWidth, card: Math.round(q('.al-sleeve, .cx-pocket').top + scrollY),
        oneRow: Math.abs(sw.top + sw.height / 2 - ib.top - ib.height / 2) < 12, names: [...document.querySelectorAll('[data-shelf]')].map(e=> e.textContent + '/' + e.getAttribute('aria-label')).join(' '),
        sort: q('.ib-btn[data-ib="sort"]').width, pill: !!document.querySelector('.pg-info'), foot: document.querySelector('.al-foot').textContent,
        title: q('.al-jump').left >= q('.pg-prev').right && q('.al-jump').right <= q('.pg-next').left, ends: q('.pg-first').top > q('.pg-prev').bottom,
        list: document.querySelector('[data-pgjump]').getAttribute('aria-label'), low: [...document.querySelectorAll('[data-shelf], [data-pgjump], [data-turn]')].filter(e=> e.getBoundingClientRect().height < 44).length}; });
    ok(!r.rib && r.over <= 0 && !r.low, `a phone: no ribbons, no sideways scroll, 44 px targets (${JSON.stringify(r)})`);
    ok(r.card <= 340, `a phone's first card row starts at 340 px or higher (${r.card})`);
    ok(r.oneRow && /Map\/By map Packs\/By pack/.test(r.names), `the switch shares the icons' row, short words, full names (${r.names})`);
    ok(!r.sort && !r.pill && /^Page 1 of \d+$/.test(r.foot), `no sort icon, no page pill; the foot says the page (${r.foot})`);
    ok(r.title && r.ends && r.list === 'Go to section…', `the title between ‹ and › is the section list; « » at the foot (${r.list})`);
    await pg.click('.ib-btn[data-ib="overflow"], .ib-btn[data-ib="more"]');
    ok(await pg.evaluate(()=> !!document.querySelector('.fs-body #cxSort') && !!document.querySelector('.fs-body #cxSortDir')), 'sort is in "more" on a phone');
    await pg.evaluate(()=> bwSheetClose());
    const to = await pg.evaluate(()=>{ const pr = loadConquestProgress(); mainConquestMaps().slice(0, 4).forEach(m=> m.nodes.forEach(n=> pr.completed.push(conquestNodeId(m.id, n.key)))); saveConquestProgress(pr); renderCodexGrid(); return document.querySelector('[data-pgjump] option:nth-child(3)').value; });
    await pg.selectOption('[data-pgjump]', to); await pg.waitForTimeout(1200);
    ok(await pg.evaluate(v=> codexPage === +v && codexPage > 0, to), 'picking a section in the title turns to it');
    ok(!errs.length, 'no page errors (phone): ' + errs.slice(0, 3).join(' | ')); await pg.close(); }
  // ---- TRANSIT1: how pages open (bramblewood-ui-places.js, PAGE_OPEN)
  for(const calm of [false, true]){ const {pg, errs} = await open(390, 844, calm);
    await pg.evaluate(()=>{ window.__bwTransitions = true; dungeonsTabOpen = ()=> true; switchTab('home'); }); await pg.waitForTimeout(400);
    const go = code=> pg.evaluate(c=>{ eval(c); const l = document.querySelector('.bwp-open'); if(!l) return null; const a = document.getAnimations().filter(x=> l.contains(x.effect.target));
      return {key: l.dataset.open, n: document.querySelectorAll('.bwp-open').length, takes: getComputedStyle(l).pointerEvents, ms: Math.max(...a.map(x=> x.effect.getComputedTiming().endTime)),
        props: [...new Set(a.flatMap(x=> x.effect.getKeyframes().flatMap(k=> Object.keys(k))))].filter(k=> !['offset', 'easing', 'composite', 'computedOffset'].includes(k)).sort().join(),
        fade: !!l.querySelector('.bwp-o-fade'), shown: !document.getElementById('view-' + currentTab).hidden}; }, code);
    const PAGES = [['codex', "homeGo('codex')"], ['deck', "homeGo('deck')"], ['shop', "switchTab('shop')"], ['arena', "homeGo('play', 'arena')"], ['dungeons', "homeGo('play', 'dungeons')"]];
    for(const [key, code] of PAGES){
      const r = await go(code), tag = key + (calm ? ' (reduced motion)' : '');
      ok(r && r.key === key && r.n === 1 && r.shown, `${tag}: opens, over the page already drawn (${JSON.stringify(r)})`);
      if(!r) continue;
      ok(r.ms >= 225 && r.ms <= 375 && r.takes === 'none' && /^[, ]*((opacity|transform),?)+$/.test(r.props), `${tag}: ${r.ms} ms, ${r.props} only, takes no pointer`);
      ok(r.fade === calm, `${tag}: ${calm ? 'a cross-fade' : 'its own motion'}`);
      await pg.mouse.click(195, 420); // the second tap
      ok(await pg.evaluate(()=> !document.querySelector('.bwp-open')), `${tag}: a second tap ends it at once`);
      await pg.evaluate(()=>{ bwSheetClose(); document.querySelectorAll('.modal-overlay').forEach(e=>{ e.hidden = true; }); switchTab('home'); });
      ok(await go(code) === null, `${tag}: not again within the minute`);
      await pg.evaluate(()=> switchTab('home'));
    }
    ok(await go("switchTab('home')") === null, 'Home has no opening');
    const left = await pg.evaluate(async ()=>{ BramblewoodPlaces.reopen(); switchTab('shop'); await new Promise(r=> setTimeout(r, 1200)); return document.querySelectorAll('.bwp-layer').length; });
    ok(!left, `it goes by itself (${left} left)`);
    ok(!errs.length, 'no page errors (openings): ' + errs.slice(0, 3).join(' | ')); await pg.close(); }
  await b.close(); srv.close();
  console.log(fail ? `FAIL ${fail} of ${n}` : `visui1: ${n} checks passed`); process.exit(fail ? 1 : 0);
})().catch(e=>{ console.error(e); process.exit(1); });
