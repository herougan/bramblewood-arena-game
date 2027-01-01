#!/usr/bin/env node
// 2026-12-25 (package PUZZLE2): the puzzle screens (bramblewood-puzzle-ui.js, lazy group `puzzle`). Checks:
//   1. build: the module stays in the app script, the registry's data and the screens are in grp-puzzle only; the app registers the synced save
//   2. reward once (record twice pays once, the merge of two devices does not pay again); the Codex rows hold no answer, glint or unpaid card
//   3. browser (390): cold boot fetches no group; Map 1's fight cleared -> 3 glints -> solved; Map 5's eggs -> Pigeon Peon once; Map 3's riddle
//      (not there before the fight; wrong name, next clue, right name -> Abbey Goose); Codex Puzzles page without spoilers
// The road's progress is written into the save (the fights themselves are not played). PZ_SHOTS=<dir>: pictures at 390 and 1366, light and dark.
'use strict';
const path = require('path'), L = require('../tools/audit/lib');
const ROOT = L.ROOT, fs = L.fs, rd = f=> L.rawRead.call(fs, path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); };
const PZ = require(path.join(ROOT, 'bramblewood-puzzle.js')), EGGS = (JSON.stringify(JSON.parse(rd('canonical/puzzles.json'))).match(/"id":"w1-mc-look".*?"reward":"([^"]+)"/) || [])[1];

const js = fs.readdirSync(path.join(ROOT, 'assets/js')), appF = js.find(f=> /^app\./.test(f)), grpF = js.find(f=> /^grp-puzzle\./.test(f));
ok(!!grpF, 'the puzzle group file exists');
const app = require('./lib/built-page.js').appText({raw: true}), grp = grpF ? rd('assets/js/' + grpF) : '';
ok(rd('index.html').includes('assets/js/' + grpF) && /BramblewoodPuzzle/.test(app), 'the app names the group and keeps the module');
ok(!app.includes('"w1-mq-who"') && !/function pzRiddle\(/.test(app), 'the data and the screens are not in the app script');
ok(grp.includes('"w1-mq-who"') && /function pzRiddle\(/.test(grp) && /function pzCodex\(/.test(grp), 'the group holds the data and the screens');
ok(/PROGRESS_MERGE_KEYS\[Z\.KEY\] = Z\.merge/.test(app), 'the save key rides the progress blob with the module\'s merge');

{ const s = PZ.newSave(), win = {answer: 'abbey-goose', clues: 1, wrong: 0};
  ok(PZ.record(s, 'w1-mq-who', win, 1).reward === 'abbey-goose' && PZ.record(s, 'w1-mq-who', win, 2).reward === null, 'the card pays once');
  const other = PZ.parse(PZ.merge(JSON.stringify(PZ.newSave()), JSON.stringify(s)));
  ok(PZ.record(other, 'w1-mq-who', win, 3).reward === null, 'a second device that pulled the save does not pay again');
  const rows = PZ.codex(PZ.newSave(), ['mq:1-A-2']), text = JSON.stringify(rows);
  ok(!/abbey-goose|hedgerow-shrew|pigeon-peon|"answer"|"glints"|"content"/.test(text), 'Codex rows carry no answer, glint or unpaid card');
  ok(PZ.list().filter(p=> p.kind === 'look' || p.kind === 'who').length === 20, '20 puzzles of the two built kinds'); }

const SHOTS = process.env.PZ_SHOTS;
// every fight of the maps before `mapId`, then `extra`
const open = (pg, extra)=> pg.evaluate(extra=>{ const p = loadConquestProgress(), done = new Set(p.completed); p.clearedAt = p.clearedAt || {};
  const last = Math.max(...extra.map(x=> mapNumberOf(x.split(':')[0])));
  CONQUEST_MAPS.filter(m=> !m.sub && mapNumberOf(m.id) < last).forEach(m=> m.nodes.forEach(k=> done.add(m.id + ':' + k.key))); extra.forEach(x=> done.add(x));
  p.completed = [...done]; p.completed.forEach(x=> p.clearedAt[x] = p.clearedAt[x] || 1); saveConquestProgress(p); }, extra);
const goMap = (pg, id)=> pg.evaluate(id=>{ document.getElementById('dialogueDock')?.remove(); playSubTab = 'conquest'; conquestWorldView = false; conquestSelectedMap = id; conquestSelectedNodeKey = null; switchTab('play'); }, id);
const has = (pg, id)=> pg.evaluate(id=> myUnlockedCardIds.has(id), id);
const copies = (pg, id)=> pg.evaluate(id=> (myCardCopies[id] || []).length, id);
const save = pg=> pg.evaluate(()=> BramblewoodPuzzle.parse(localStorage.getItem(BramblewoodPuzzle.KEY)));

(async()=>{
  const S = await L.serve(), b = await L.launch(), url = 'http://127.0.0.1:' + S.port + '/index.html';
  async function run(w, dark){
    const ctx = await b.newContext({viewport: {width: w, height: w < 700 ? 844 : 860}, colorScheme: dark ? 'dark' : 'light'}), pg = await ctx.newPage(), errs = [], reqs = [];
    await pg.addInitScript(L.INIT + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying']));");
    pg.on('pageerror', e=> errs.push(String(e).slice(0, 200))); pg.on('request', r=> reqs.push(r.url()));
    pg.setDefaultTimeout(20000);
    await pg.goto(url, {waitUntil: 'load', timeout: 90000}); await pg.waitForFunction('typeof switchTab === "function" && typeof BramblewoodPuzzle === "object"'); await pg.waitForTimeout(2000);
    // the road written into the save pays owed packs and lines at once: keep those windows out of the way
    await pg.evaluate(()=>{ queuePackReveal = ()=>{}; window.__swapOffer = maybeOfferDeckSwap; maybeOfferDeckSwap = ()=>{}; }); // 2026-12-25 (MAPACT1): never opened; removed from the page below, a pack window leaves its key handler behind, which eats Escape and the phone's Back
    await pg.addStyleTag({content: '#packOpenOverlay, body:not(.pz-test-dock) #dialogueDock, .modal-overlay, .cine-overlay, .bw-sheet-wrap{display:none !important} body{pointer-events:auto !important}'});
    await pg.evaluate(()=> setInterval(()=> document.querySelectorAll('.pack-open-overlay, .bw-sheet-wrap').forEach(e=>{ e.remove(); document.body.classList.remove('pg-pack-open'); document.documentElement.classList.remove('po2-open');
      [...document.body.children].forEach(x=> x.inert = false); /* the pack window leaves the rest of the page inert */ }), 200));
    const tag = w + (dark ? '-dark' : '');
    // a map marker: assert the finger would reach it (hit test), then send the click (Playwright's own click was flaky on the moving map)
    const tap = async (sel, what)=>{ const el = pg.locator(sel).first(); await el.waitFor();
      const hit = await el.evaluate(e=>{ const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return t && t.closest('button') === e ? '' : (t ? t.tagName + '.' + t.className : 'off screen') + ' at ' + Math.round(r.left) + ',' + Math.round(r.top); });
      ok(hit === '', tag + ': ' + what + ' can be tapped (' + hit + ')');
      // a map's own lines play in the hidden dock and would block the tap, as in play (checked on its own below): end them first
      await pg.evaluate(()=>{ dialogueEpoch++; dialoguesPending.clear(); }); await el.dispatchEvent('click'); };
    const shot = async name=>{ if(!SHOTS) return; await pg.waitForTimeout(500); await pg.screenshot({path: path.join(SHOTS, name + '-' + tag + '.png'), animations: 'disabled', timeout: 120000}); };
    ok(!reqs.some(u=> /grp-puzzle/.test(u)), tag + ': cold boot fetches no puzzle group');
    await pg.evaluate(()=>{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); });
    // Map 3's riddle is not there before its fight
    await open(pg, ['mq:1-1']); await goMap(pg, 'mq'); await pg.waitForTimeout(2000);
    ok(await pg.locator('.pz-stop').count() === 0, tag + ': no riddle stop before the fight is cleared');
    // Map 1: three glints
    await open(pg, ['mf:1-1']); await goMap(pg, 'mf'); await pg.waitForSelector('.pz-glint'); await pg.waitForTimeout(2000);
    ok(await pg.locator('.pz-glint').count() === 3, tag + ': three glints on Map 1');
    const fit = await pg.evaluate(()=> [...document.querySelectorAll('.pz-glint')].map(e=>{ const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return {w: r.width, hit: !!(t && t.closest('.pz-glint') === e), top: t && t.className}; }));
    ok(fit.every(f=> f.w >= 43 && f.hit), tag + ': each glint is a 44 px target nothing covers ' + JSON.stringify(fit));
    ok(await pg.locator('.pz-chip').isHidden() && await pg.locator('.pz-glint img').count() === 0, tag + ': no count and no picture before the first find, only lights'); // 2027-01-02 (PUZZLE3)
    await shot('look-map');
    // while somebody talks in the dock, a glint does not take the tap (the map's own rule)
    await pg.evaluate(()=>{ document.body.classList.add('pz-test-dock'); playDialogue('unlock_codex', {force: true, expand: true}); });
    await pg.waitForSelector('#dialogueDock .dlg-line'); await pg.locator('.pz-glint').first().dispatchEvent('click'); await pg.waitForTimeout(600);
    ok(/0\/3/.test(await pg.locator('.pz-chip').textContent()) && !(await save(pg)).found['w1-mf-look'], tag + ': a glint is blocked during a line');
    await pg.evaluate(()=>{ dialogueEpoch++; dialoguesPending.clear(); document.getElementById('dialogueDock')?.remove(); document.body.classList.remove('pz-test-dock'); });
    await tap('.pz-glint', 'a glint'); await shot('look-found1');
    ok(/1\/3/.test(await pg.locator('.pz-chip').textContent()), tag + ': the chip reads 1/3');
    await goMap(pg, 'm1'); await pg.waitForTimeout(1500); await goMap(pg, 'mf'); await pg.waitForSelector('.pz-glint.is-found'); await pg.waitForTimeout(1500);
    ok(/1\/3/.test(await pg.locator('.pz-chip').textContent()), tag + ': the find is kept between visits');
    await tap('.pz-glint:not(.is-found)', 'the second glint'); await tap('.pz-glint:not(.is-found)', 'the third glint'); await pg.waitForTimeout(800);
    ok(!!(await save(pg)).s['w1-mf-look'], tag + ': Map 1 Look closer solved'); await pg.locator('.pz-rw').waitFor(); // 2027-01-02 (PUZZLE3): the won fight's own card
    ok(await pg.locator('.pz-rw .wl-title').count() === 1 && await pg.locator('.pz-rw .wl-firstclear').count() === 1 && await pg.locator('.pz-rw .pz-big .on').count() === 3 && await pg.locator('.pz-rw .way-finds > *').count() === 3 && await pg.locator('.pz-rw .winloss-actions button').count() === 1, tag + ': Victory, the ribbon, three stars, the three finds, one button');
    await shot('look-won'); await pg.locator('.pz-rw [data-pz=leave]').click(); ok(await pg.locator('.pz-glint, .pz-chip').count() === 0, tag + ': the lights and the count leave the map');
    // Map 5: the eggs pay their card (2026-12-31, FOLD11: read from the puzzle; it was the Pigeon Peon until the owner put that on Map 0)
    ok(!(await has(pg, EGGS)), tag + ': no egg reward yet');
    await open(pg, ['mc:3-1']); await goMap(pg, 'mc'); await pg.waitForSelector('.pz-glint'); await pg.waitForTimeout(2000);
    for(let i = 0; i < 3; i++) await tap('.pz-glint:not(.is-found)', 'egg ' + i);
    await pg.locator('.rr-stage').waitFor({timeout: 20000}).catch(()=>{}); await pg.waitForTimeout(1500); await shot('look-reward');
    await pg.mouse.click(5, 300); await pg.locator('.rr-stage').waitFor({state: 'detached'}); await pg.locator('.pz-rw .rw-card').waitFor(); await shot('look-card'); await pg.locator('.pz-rw [data-pz=leave]').click(); await pg.waitForTimeout(1000); // 2026-12-25 (BATCHFIX1): a slow runner's reveal was still up over the riddle stop
    ok(await has(pg, EGGS) && await copies(pg, EGGS) === 1, tag + ': one copy of the eggs\' reward');
    // Map 3: the riddle
    await open(pg, ['mq:1-A-2']); await goMap(pg, 'mq'); await pg.waitForSelector('.pz-stop'); await pg.waitForTimeout(2000);
    await shot('who-stop'); await tap('.pz-stop', 'the riddle stop'); await pg.waitForSelector('#pzScreen');
    ok(await pg.locator('.pz-name').count() === 4, tag + ': four names');
    ok(!/Common|Uncommon|Rare/.test(await pg.locator('#pzScreen').textContent()), tag + ': no rarity on the riddle before it is solved');
    ok(await pg.evaluate(()=> document.activeElement.classList.contains('pz-more')), tag + ': focus starts on Next clue'); await shot('who-clue1');
    await pg.locator('.pz-name[data-name="old-shell"]').click(); await pg.locator('.pz-more').click(); await pg.locator('.pz-more').click();
    ok(await pg.locator('.pz-text').count() === 2 && await pg.locator('.pz-name:disabled').count() === 1, tag + ': words and skills shown, the wrong name is out');
    await shot('who-clue3');
    await pg.locator('.pz-x').click(); await tap('.pz-stop', 'the riddle stop again');
    ok(await pg.locator('.pz-text').count() === 2, tag + ': reopening keeps the clues shown');
    await pg.evaluate(()=>{ pendingDeckSwap = [{id: 'pigeon-peon', forced: true}]; window.__swapOffer(); }); await pg.waitForTimeout(300);
    ok(await pg.evaluate(()=>{ const held = pendingDeckSwap.length === 1 && !document.getElementById('deckSwapOverlay'); pendingDeckSwap = []; return held; }), tag + ': a card swap offer waits while the riddle is open');
    await pg.evaluate(()=>{ ui51Back.push(); history.back(); }); await pg.waitForTimeout(500); // 2026-12-25 (MAPACT1)
    ok(await pg.evaluate(()=> !document.getElementById('pzScreen') && currentTab === 'play'), tag + ': the phone\'s Back closes the riddle and stays on the map'); await tap('.pz-stop', 'the riddle stop after Back'); await pg.waitForSelector('#pzScreen');
    await pg.evaluate(()=>{ window.__gooseToast = 0; new MutationObserver(()=>{ if([...document.querySelectorAll('.toast')].some(x=> /Abbey Goose/.test(x.textContent))) window.__gooseToast++; }).observe(document.body, {childList: true, subtree: true, characterData: true}); });
    await pg.locator('.pz-name[data-name="abbey-goose"]').click(); await pg.locator('.rr-stage').waitFor({timeout: 20000}).catch(()=>{}); await pg.waitForTimeout(2000); await shot('who-reveal'); await pg.mouse.click(5, 300);
    await pg.waitForFunction(()=> !document.querySelector('.rr-stage') && /joins/.test((document.querySelector('.pz-won') || {}).textContent || ''), null, {timeout: 20000}).catch(()=>{}); // 2026-12-25 (MAPACT1): the page is redrawn once the reveal has gone, about 1 s later on a slow machine
    await pg.locator('.pz-rw .rw-card').waitFor(); await pg.waitForTimeout(1200); await shot('who-solved');
    ok(/Abbey Goose joins/.test(await pg.locator('.pz-won').textContent()) && await pg.evaluate(()=> window.__gooseToast) === 0, tag + ': the riddle says what it paid on its own page, no toast over it'); // 2026-12-25 (MAPACT1)
    ok(await has(pg, 'abbey-goose') && await copies(pg, 'abbey-goose') === 1 && (await save(pg)).s['w1-mq-who'].stars === 1, tag + ': Abbey Goose once, one star after a wrong name and three clues');
    await pg.locator('.pz-rw [data-pz=leave]').click(); await pg.waitForTimeout(1500);
    ok(await pg.locator('.pz-stop.is-solved').count() === 1 && await pg.evaluate(()=> !document.getElementById('pzScreen') && /clover/i.test(document.querySelector('.pz-stop.is-solved').textContent)), tag + ': Next goes back to the map; the tree stays, lit, with its name');
    // the Codex page
    await open(pg, ['mu:7-1']);
    await pg.evaluate(()=>{ codexSubTab = 'puzzles'; switchTab('codex'); }); await pg.waitForSelector('.pz-row'); await pg.waitForTimeout(800);
    const text = await pg.locator('.pz-book').textContent();
    ok(await pg.locator('.pz-row').count() === 33 && /3 \S+ 33|3 of 33/.test(text), tag + ': 33 rows, 3 solved'); // 2027-01-01 (COLLECT1B): + the ten puzzle fights; 2027-01-02 (PUZZLE3): + three boards of stones
    ok(!/Bloodworm|Hedgerow Shrew|Pill Bug/.test(text) && /Abbey Goose/.test(text), tag + ': only paid cards are named');
    ok(await pg.evaluate(()=>{ const d = document.documentElement; return d.scrollWidth <= d.clientWidth + 1; }), tag + ': no sideways scroll');
    // the card offers a deck swap after a solve: close it for the picture and the Go tap
    await pg.waitForTimeout(2500); await pg.evaluate(()=> document.getElementById('deckSwapOverlay')?.remove()); await shot('codex');
    await pg.evaluate(()=> document.getElementById('deckSwapOverlay')?.remove()); await pg.locator('[data-go="mu"]').dispatchEvent('click'); await pg.waitForSelector('.pz-stop'); ok(true, tag + ': Go opens the map');
    ok(errs.length === 0, tag + ': no page error ' + errs.join(' | '));
    await ctx.close();
  }
  try{
    // PZ_RUNS=390,1366,390d,1366d picks the sizes (each about 2-3 minutes on the shared box)
    for(const r of (process.env.PZ_RUNS || '390').split(',')) await run(parseInt(r, 10), /d$/.test(r));
  }finally{ await b.close(); S.srv.close(); }
  console.log(fail ? 'FAIL ' + fail + '/' + n : 'ok ' + n + ' checks'); process.exit(fail ? 1 : 0);
})().catch(e=>{ console.log('crashed: ' + e); process.exit(1); });
