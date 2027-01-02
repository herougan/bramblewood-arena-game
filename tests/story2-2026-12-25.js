#!/usr/bin/env node
// 2026-12-25 (package STORY2, owner 12-25 11:16): "Where did the river go?" (docs/design/story2-2026-12-25.md).
//   static    the beats file, whatever story it holds: line counts, under 90 characters, a portrait per speaker, every line in 12 packs (named when missing), no magic before Map 50
//   rules     the STORY2 block of arena_app.js on made-up saves: due once, Full / Short / Off, nothing old on an older save, the furthest of several, which maps stay quiet
//   browser   one small and one big beat at 390 and 1366 (tests/out/story2-*.png), the flag after the beat, the list replays
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), read = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const app = read('arena_app.js'), src = read('bramblewood-story2.js'), texts = read('bramblewood-texts.js');
const LANGS = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'], packs = LANGS.map(l=> JSON.parse(read('lang/' + l + '.json')));
const tx = k=>{ const m = texts.match(new RegExp('\\n  "' + k.replace(/[.\-]/g, '\\$&') + '": ("(?:[^"\\\\]|\\\\.)*")')); return m ? JSON.parse(m[1]) : null; };

// static
// the beats are the owner's to edit (12-25 15:29: "Modification WILL happen"): these checks read whatever the file says, and name the line to fix
const w = {}; vm.runInNewContext(src, {window: w}); const BEATS = w.BramblewoodStory2.BEATS, want = Object.keys(BEATS).map(Number), size = m=> BEATS[m].size;
const sizes = JSON.parse(JSON.stringify(Object.fromEntries([...src.matchAll(/^  (\d+): \{size:'(small|big)'/gm)].map(x=> [x[1], x[2]]))));
ok(want.every(m=> sizes[m] === size(m)) && Object.keys(sizes).length === want.length, "every beat starts on its own line as   7: {size:'big',   (the build reads it)");
const cut = JSON.parse(read('art/portraits/index.json')), sp = app.slice(app.indexOf('const DIALOGUE_SPEAKERS'), app.indexOf('// Script format:'));
for(const m of want){ const b = BEATS[m], big = b.size === 'big', L = b.lines;
  ok(m >= 1 && m <= 56, `Map ${m}: a beat sits on Maps 1 to 56 (Map 0 has its own opening)`);
  ok(big ? L.length >= 4 && L.length <= 6 : L.length >= 1 && L.length <= 2, `Map ${m}: a ${b.size} beat has ${big ? '4 to 6 lines' : '1 or 2 lines'}, this one has ${L.length}`);
  if(big){ ok(b.short && b.short.length === 2 && b.short.every(i=> L[i - 1]), `Map ${m}: short names two of its lines, for example short:[1, 4]`); ok(b.bg && fs.existsSync(path.join(ROOT, 'art', b.bg + '.png')), `Map ${m}: there is no picture art/${b.bg}.png`); }
  L.forEach(([who, t, mood], i)=>{ const at = `Map ${m}, line ${i + 1} ("${String(t).slice(0, 40)}...")`;
    ok(t && t.length < 90, `${at}: ${t && t.length} characters, keep it under 90`);
    const lack = LANGS.filter((l, k)=> !packs[k][t]); ok(!lack.length, `${at} has no translation in ${lack.join(', ')}: add it with python3 tools/i18n_add.py (step 5 at the top of bramblewood-story2.js)`);
    ok(!mood || /^(shout|laugh|whisper|ask|sad)$/.test(mood), `${at}: "${mood}" is not a mood`);
    ok(new RegExp('\\n  ' + who + ':').test(sp) ? !cut[who] || fs.existsSync(path.join(ROOT, cut[who].file || cut[who].source)) : fs.existsSync(path.join(ROOT, 'art/cards', who + '.png')), `${at}: "${who}" is no speaker and no card with art`);
    if(m < 50) ok(!/\b(magic|spells?)\b/i.test(t), `${at}: names magic before Map 50 (docs/lore-bible.md)`); }); }
ok(new RegExp('const STORY2_SIZES = __STORY2_SIZES__;').test(app) && !/BEATS/.test(app) && /_group_urls\["story2"\]/.test(read('assemble_arena.py')), 'the beats are a file of their own, loaded when needed');
ok(/^## 2026-12-25 Package STORY2/m.test(read('docs/CHANGELOG.md')) && /"id": "STORY2-1"/.test(read('docs/decisions.json')), 'CHANGELOG, decision');

// rules: the block itself, on a road of 60 made-up maps with 5 fights each
const block = app.slice(app.indexOf('// STORY2:BEGIN'), app.indexOf('// STORY2:END'));
const road = Array.from({length: 60}, (_, i)=> ({id: 'x' + i, nodes: [1, 2, 3, 4, 5].map(k=> ({key: i + '-' + k, ender: k === 5}))})).concat([{id: 'side', sub: true, parent: 'x7', nodes: [{key: 's-1', ender: true}]}]);
// the cadence as shipped, small every 3 and big every 7 to Map 49: the rules are tested on it whatever the owner makes of the beats
const ROADMAP = {}; for(let i = 3; i <= 49; i++) if(i % 7 === 0) ROADMAP[i] = 'big'; else if(i % 3 === 0) ROADMAP[i] = 'small'; const plan = Object.keys(ROADMAP).map(Number);
function world(mode){ const W = {flags: {}, done: [], mode}; const G = {CONQUEST_MAPS: road, S1L: [['e8', 't', 'end', 8]], s1lAt: (r, m)=> m.id === 'x' + r[3], storyScenesMode: ()=> W.mode, loadDialogueFlags: ()=> W.flags, setDialogueFlag: (k, v)=>{ W.flags[k] = v; },
    loadConquestProgress: ()=> ({completed: W.done}), conquestNodeId: (m, k)=> m + ':' + k, mapIdAt: i=> 'x' + i, mapNumberOf: id=> id === 'side' ? 7 : +id.slice(1), mapEnderNodeOf: id=> (road.find(m=> m.id === id) || {nodes: []}).nodes.find(x=> x.ender)};
  vm.runInNewContext(block.replace('__STORY2_SIZES__', JSON.stringify(ROADMAP)) + '\n;this.due = storyTwoDue; this.here = storyTwoHere; this.banter = storyBanterHere;', G); W.g = G;
  W.win = (m, k)=> W.done.push('x' + m + ':' + m + '-' + k); W.clear = m=> [1, 2, 3, 4, 5].forEach(k=> W.win(m, k)); W.play = ()=>{ const d = G.due(); if(d) W.flags['s2:' + d] = true; return d; }; return W; }
{ const W = world('full'), seen = []; ok(W.play() === 0, 'a new save: nothing yet');
  for(let m = 0; m < 60; m++) for(let k = 1; k <= 5; k++){ W.win(m, k); const d = W.play(); if(d) seen.push([d, m, k]); ok(W.g.due() === 0, 'once only'); }
  ok(JSON.stringify(seen.map(x=> x[0])) === JSON.stringify(plan), 'Full: every beat once, in order ' + seen.map(x=> x[0]));
  ok(seen.every(([d, m, k])=> d === m && k === (d % 7 ? 2 : 5)), 'small after the second win, big after the last fight, on their own map'); }
{ const W = world('short'), seen = []; W.play(); for(let m = 0; m < 60; m++){ W.clear(m); const d = W.play(); if(d) seen.push(d); } ok(seen.join() === '7,14,21,28,35,42,49', 'Short: the big ones only ' + seen); ok(W.flags['s2:3'], 'the small ones wait in the list'); }
{ const W = world('off'); W.play(); for(let m = 0; m < 60; m++){ W.clear(m); ok(W.play() === 0, 'Off plays nothing'); } W.mode = 'full'; ok(W.play() === 0, 'turned on again: no flood'); }
{ const W = world('full'); for(let m = 0; m < 23; m++) W.clear(m); ok(W.play() === 0 && ['s2:3', 's2:7', 's2:21'].every(k=> W.flags[k] === 'old') && W.g.here('x21') === '' && W.g.here('x24') === 'small' && !W.flags['s2:24'], 'an older save at Map 23: nothing old plays, all of it is in the list');
  W.win(24, 1); ok(W.play() === 0, 'not on the first win'); W.win(24, 2); ok(W.play() === 24 && W.g.here('x24') === 'small', 'the next one ahead plays, and its map stays quiet after it'); }
{ const W = world('full'); W.play(); [3, 4, 5, 6, 7].forEach(W.clear); ok(W.play() === 7 && W.play() === 0 && W.flags['s2:3'] && W.flags['s2:6'], 'several at once (Next battle): only the furthest'); }
{ const W = world('full'); W.play(); W.clear(7); W.g.due(); ok(W.g.due() === 7, 'cut off before its end: it comes again'); }
{ const W = world('full'), e = i=> ({key: i + '-5'}); const q = i=> W.g.banter('x' + i, e(i));
  ok(W.g.here('x7') === 'big' && W.g.here('x9') === 'small' && W.g.here('x8') === '' && W.g.here('side') === '' && W.g.here('x50') === '', 'story maps, never a side map');
  ok(!q(7) && !q(9) && !q(8) && q(10) && !W.g.banter('x10', {key: '10-3'}), 'the banter only where no guide or story beat speaks, at the last fight'); W.mode = 'off'; ok(W.g.here('x7') === '' && q(7), 'Off gives the map its own lines back'); }
ok((app.match(/storyTwo(Here|Arrive|Shelf)\(/g) || []).length <= 12 && /s1lEnderDone\(map\) \|\| storyTwoHere\(map\.id\)\) return;/.test(app), 'the forecast line stays silent on a story map');

async function browser(){
  let pw; try{ pw = require('playwright'); }catch(e){ console.log('  (browser part skipped: no playwright)'); return; }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  if(!fs.existsSync(EXE) || !fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  (browser part skipped: no Chromium or index.html)'); return; }
  fs.mkdirSync(path.join(ROOT, 'tests/out'), {recursive: true});
  const b = await pw.chromium.launch({executablePath: EXE}), errs = [];
  const S = want.find(m=> size(m) === 'small' && m > 5), G = want.find(m=> size(m) === 'big' && m > (S || 0) + 7), F = want.filter(m=> size(m) === 'big').pop(), first = m=> JSON.stringify(BEATS[m].lines[0][1].slice(0, 12)); // a small and a big beat to look at, and the last big one
  if(!S || !G){ console.log('  (browser part skipped: it wants a small beat after Map 5 and a big one 7 maps later)'); await b.close(); return; }
  try{ for(const width of [390, 1366]){
    const ctx = await b.newContext({viewport: {width, height: width < 500 ? 844 : 860}}); await ctx.route('**/*', r=> r.request().url().startsWith('file:') ? r.continue() : r.abort());
    const pg = await ctx.newPage(), shot = k=> pg.screenshot({path: path.join(ROOT, 'tests/out', `story2-${k}-${width}.png`)}); pg.on('pageerror', e=> errs.push(String(e)));
    await pg.addInitScript("localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); sessionStorage.setItem('bramblewood_seen_splash','1');");
    await pg.goto('file://' + path.join(ROOT, 'index.html'), {waitUntil: 'domcontentloaded', timeout: 180000}); await pg.waitForTimeout(2500);
    // the made-up save skips 28 maps of rewards at once: their packs, level-ups, milestones and messages (one after the other since FIRSTHOUR2, 5 s each) stay out of the pictures (the wait for an open window is story1lines' check)
    await pg.waitForFunction('!window.bwLateIn || bwLateIn()', null, {timeout: 60000}); // 2027-01-01 (TESTDEBT18): the last app files (OPT21) put the game's own functions back over the stand-ins
    await pg.evaluate("showToast = mapsk3PayOwed = releaseHeldPacks = soonCheckMilestones = openPackAnimation = ()=>{}; 1");
    // the map with its fights up to k won, everything else on it already said; the real map render brings the beat
    const at = (m, k)=> pg.evaluate(([m, k])=>{ FEATURE_SPOTS.forEach(s=> unlockFeature(s.key)); const id = mapIdAt(m), p = loadConquestProgress(); p.completed = [];
      for(let i = 0; i <= m; i++){ const mp = CONQUEST_MAPS.find(x=> x.id === mapIdAt(i)); mp.nodes.forEach((x, j)=>{ if(i < m || j < k) p.completed.push(conquestNodeId(mp.id, x.key)); }); }
      saveConquestProgress(p); S1L.forEach(r=> setDialogueFlag('s1l:' + r[0], true)); ['seen:outskirts_reveal', 'seen:training_wheels_off', 's2:on'].forEach(f=> setDialogueFlag(f, true));
      for(let i = 3; i < m; i++) if(storyTwoKind(i)) setDialogueFlag('s2:' + i, true);
      conquestSelectedMap = id; conquestSelectedNodeKey = null; playSubTab = 'conquest'; switchTab('play'); }, [m, k]);
    const why = ()=> pg.evaluate("JSON.stringify([s1lRun, s1lBusy(), currentTab, conquestSelectedMap, [...dialoguesPending], [...document.querySelectorAll('.map-veil, .fxg-title-stage, .modal-overlay, #packOpenOverlay, [role=dialog]')].filter(e=> e.getClientRects().length).map(e=> e.id + '.' + e.className)])");
    await at(S, 2);
    ok(await pg.waitForFunction(`((document.querySelector('.dlg-line .dlg-text') || {}).textContent || '').startsWith(${first(S)})`, null, {timeout: 25000}).then(()=> true, ()=> false), `@${width} Map ${S}: the small beat is in the dock after the second win ` + await why());
    ok(await pg.evaluate("!StoryUI.staging() && !document.querySelector('.sty-stage')"), `@${width} a small beat takes no screen`); await pg.waitForTimeout(1500); await shot('small');
    await pg.waitForFunction(`loadDialogueFlags()['s2:${S}'] === true`, null, {timeout: 15000}).then(()=> ok(true), ()=> ok(false, `@${width} its flag is set when it ends`));
    // the player leaves while the pictures load (the Codex, then the Expedition): no scene over the next screen, and the beat still waits
    await pg.evaluate("window.__pf = StoryUI.prefetch; StoryUI.prefetch = ()=>{ window.__loading = 1; return new Promise(r=> setTimeout(r, 1200)); }; 1");
    for(const [name, go] of [['the Codex', "switchTab('codex')"], ['the Expedition', "playSubTab = 'expedition'; switchTab('play')"]]){
      await pg.evaluate('window.__loading = 0; 1'); await at(G, 99); await pg.waitForFunction('window.__loading', null, {timeout: 25000}); await pg.evaluate(go + '; 1'); await pg.waitForFunction('!s1lRun', null, {timeout: 5000}).catch(()=>{});
      ok(await pg.evaluate(`!s1lRun && !StoryUI.staging() && !loadDialogueFlags()['s2:${G}']`), `@${width} to ${name} while the pictures load: no scene, not counted`); }
    await pg.evaluate("StoryUI.prefetch = window.__pf; 1");
    await at(G, 99);
    ok(await pg.waitForFunction(`StoryUI.staging() && ((document.querySelector('.sty-stg-text') || {}).textContent || '').startsWith(${first(G)})`, null, {timeout: 25000}).then(()=> true, ()=> false), `@${width} Map ${G}: the big beat is on the stage after the last fight ` + await why());
    const tap = ()=> pg.evaluate("document.querySelector('.sty-stage').click()"); await tap(); await tap(); await pg.waitForTimeout(200); await tap(); await pg.waitForTimeout(900); await shot('big');
    const s = await pg.evaluate("(()=>{ const g = document.querySelector('.sty-stg-bg'), x = document.querySelector('.sty-stg-box').getBoundingClientRect(); return {bg: g && getComputedStyle(g).backgroundImage, paints: !!document.querySelector('.sty-stage .sfx-cv') && StoryFx.live.size === 1, l: x.left, r: x.right, figs: document.querySelectorAll('.sty-stg-fig').length}; })()");
    ok((s.paints || s.bg && s.bg.includes(BEATS[G].bg)) /* 2027-01-02 (STORYFX1): a living picture, some paint their own backdrop */ && s.l >= 0 && s.r <= width && s.figs === new Set(BEATS[G].lines.slice(0, 2).map(l=> l[0])).size, `@${width} its picture behind two speakers, the box on the screen ` + JSON.stringify(s));
    await pg.keyboard.press('Escape'); await pg.waitForFunction(`loadDialogueFlags()['s2:${G}'] === true && !s1lRun`, null, {timeout: 5000}).then(()=> ok(true), ()=> ok(false, `@${width} skipped counts as seen`));
    await pg.evaluate("codexSubTab = 'maps'; switchTab('codex')"); await pg.waitForSelector('#s2Shelf', {timeout: 10000}).catch(()=>{});
    const list = await pg.evaluate("[...document.querySelectorAll('#s2Shelf [data-s2]')].map(x=> x.dataset.s2).join()"); ok(list === want.filter(m=> m <= G).join(), `@${width} Story so far lists what is behind you ` + list);
    await pg.evaluate("document.getElementById('s2Shelf').scrollIntoView({block: 'center'})"); await pg.waitForTimeout(400); await shot('list');
    await pg.evaluate(`document.querySelector('[data-s2="${S}"]').click()`); ok(await pg.waitForFunction('StoryUI.staging()', null, {timeout: 8000}).then(()=> true, ()=> false), `@${width} a tap plays it again`);
    await pg.keyboard.press('Escape'); await pg.waitForFunction('!StoryUI.staging()'); await pg.waitForTimeout(400);
    // a window over the dock: the small beat waits, and counts once the window closes
    await pg.evaluate(`switchTab('play'); document.body.insertAdjacentHTML('beforeend', '<div class="modal-overlay" id="__w"><div class="modal">x</div></div>'); window.__p = null; BramblewoodStory2.play(${S}, ()=> true).then(r=> window.__p = [r]); 1`);
    await pg.waitForTimeout(12000); ok(await pg.evaluate("window.__p === null && !document.querySelector('.dlg-line') && [...dialoguesPending].some(k=> k.startsWith('s2:'))"), `@${width} under a window a small beat waits`);
    ok(await pg.evaluate(`BramblewoodStory2.play(${S}, ()=> !storyWindowUp()).then(r=> r === false)`), `@${width} none starts there`);
    await pg.evaluate("document.getElementById('__w').remove(); 1"); ok(await pg.waitForFunction('window.__p && window.__p[0] === true', null, {timeout: 20000}).then(()=> true, ()=> false), `@${width} it counts once the window closes`);
    await pg.evaluate(`BramblewoodStory2.stage(${F}, false, ()=> true); 1`); await pg.waitForFunction("(document.querySelector('.sty-stg-text') || {}).textContent", null, {timeout: 8000}); await pg.waitForTimeout(1200); await shot('map49'); await pg.keyboard.press('Escape'); await pg.waitForTimeout(400);
    // the beats file fails: the map's own arrival line plays
    await pg.evaluate("window.__eg = ensureGroup; ensureGroup = n=> n === 'story2' ? Promise.reject(new Error('x')) : window.__eg(n); window.__g = []; { const f = s1lPlay; s1lPlay = (m, r)=>{ window.__g.push(r.map(x=> x[0]).join()); }; } 1");
    await at(7, 99); await pg.evaluate("s1lRun = false; setDialogueFlag('s1l:m7a', false); setDialogueFlag('s2:7', false); storyGuideArrive(CONQUEST_MAPS.find(m=> m.id === mapIdAt(7))); 1");
    ok(await pg.waitForFunction("storyTwoDown && window.__g.includes('m7a') && storyTwoHere(mapIdAt(7)) === ''", null, {timeout: 8000}).then(()=> true, ()=> false), `@${width} the beats file does not load: the guide speaks`);
    await ctx.close(); }
    // a real clear of the map's last fight, with its real packs, XP and level-up (nothing stubbed): they come first, the scene after, never together
    { const R = want.find(m=> size(m) === 'big'), ctx = await b.newContext({viewport: {width: 390, height: 844}}); await ctx.route('**/*', r=> r.request().url().startsWith('file:') ? r.continue() : r.abort());
      const pg = await ctx.newPage(); pg.on('pageerror', e=> errs.push(String(e)));
      await pg.addInitScript("localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); sessionStorage.setItem('bramblewood_seen_splash','1');");
      await pg.goto('file://' + path.join(ROOT, 'index.html'), {waitUntil: 'domcontentloaded', timeout: 180000}); await pg.waitForTimeout(2500);
      const started = await pg.evaluate(m=>{ FEATURE_SPOTS.forEach(s=> unlockFeature(s.key)); Object.entries(myDeckCounts).forEach(([id, k])=>{ for(let i = 0; i < k; i++) unlockCardForPlayer(id, 'test'); });
        const id = mapIdAt(m), e = mapEnderNodeOf(id), p = loadConquestProgress(); p.completed = []; for(let i = 0; i <= m; i++){ const mp = CONQUEST_MAPS.find(x=> x.id === mapIdAt(i)); mp.nodes.forEach(x=>{ if(i < m || x.key !== e.key) p.completed.push(conquestNodeId(mp.id, x.key)); }); }
        saveConquestProgress(p); S1L.forEach(r=> setDialogueFlag('s1l:' + r[0], true)); ['seen:outskirts_reveal', 'seen:training_wheels_off', 's2:on'].forEach(f=> setDialogueFlag(f, true)); for(let i = 1; i < m; i++) if(storyTwoKind(i)) setDialogueFlag('s2:' + i, true);
        skipTriggerLesson(); conquestSelectedMap = id; playSubTab = 'conquest'; switchTab('play'); return !!startConquestMatch(id, e.key, {skipEnergyCost: true, noAmbush: true}); }, R);
      await pg.waitForTimeout(6000); await pg.evaluate("{ const v = document.querySelector('.vs-screen'); if(v) v.click(); hideCoachTip(); window.__m = matchState; const h = matchState.players[2].hq; h.shield = 0; h.hp = 0; resolveRound(); } 1");
      ok(started && await pg.waitForFunction("window.__m.rewardRecorded && document.querySelector('.winloss-overlay')", null, {timeout: 60000}).then(()=> true, ()=> false), `Map ${R}: its last fight is won for real`);
      await pg.evaluate(m=>{ window.__log = {both: 0, packs: 0, stage: 0, early: 0}; const L = window.__log; setInterval(()=>{ const o = document.getElementById('packOpenOverlay'), pack = !!o && !o.hidden, st = StoryUI.staging(), more = packRevealBusy() || FX.V.dopaState().open || !!document.querySelector('.pl1-xp-float, .fxf-lvlh');
        if(pack) L.packs++; if(st) L.stage++; if(st && more) L.both++; if(!L.stage && loadDialogueFlags()['s2:' + m]) L.early++; }, 50); window.__ov = document.getElementById('wlQuitBtn') || document.querySelector('.winloss-overlay button'); window.__ov.click(); }, R);
      // the player opens the packs and closes what comes with them, slower than the 30 s an NPC line waits
      const t0 = Date.now(); let up = false, held = false;
      while(!up && Date.now() - t0 < 200000 /* 2027-01-02: GitHub's runner was still opening packs at 110 s */){ await pg.waitForTimeout(500); up = await pg.evaluate('StoryUI.staging()'); if(up || Date.now() - t0 < 38000) { if(!up && !held) held = await pg.evaluate('window.__log.packs > 0'); continue; }
        await pg.evaluate("{ const o = document.getElementById('packOpenOverlay'); if(o && !o.hidden){ const q = o.querySelector('#poDone, #poOpenAll, #poSkip, .po-close, [data-po-close]'); if(q) q.click(); else { const c = o.querySelector('.po2-card.is-current'); if(c) c.click(); } } else { const m = [...document.querySelectorAll('.modal-overlay:not([hidden]), #deckSwapOverlay')].find(x=> x.getClientRects().length), q = m && (m.querySelector('#dsKeep, .modal-close') || m.querySelector('button')); if(q) q.click(); } } 1"); }
      const L = await pg.evaluate('window.__log'); await pg.screenshot({path: path.join(ROOT, 'tests/out/story2-realclear.png')});
      const at = await pg.evaluate("JSON.stringify([packRevealBusy(), packRevealReady(), !!pl1XpPending, s1lRun, s1lBusy(), currentTab, conquestSelectedMap, [...document.querySelectorAll('[role=dialog]')].filter(e=> e.getClientRects().length).map(e=> e.id + '.' + e.className)])");
      ok(held && L.packs > 0, `Map ${R}: the clear pays packs that open on the map ` + JSON.stringify([L, at])); ok(up && !L.both && !L.early, `Map ${R}: the scene comes once the packs and the XP are done, never under them ` + JSON.stringify([L, at]));
      await pg.waitForTimeout(2500); ok(!(await pg.evaluate('window.__log.both')), `Map ${R}: and nothing opens over it`);
      await ctx.close(); }
    ok(errs.length === 0, 'no page errors ' + errs.slice(0, 2).join(' | '));
  } finally { await b.close(); }
}
(process.env.BW_NO_BROWSER ? Promise.resolve() : browser()).then(()=>{ console.log(fail ? `story2: ${fail} of ${n} FAILED` : `story2: ${n} checks passed`); process.exit(fail ? 1 : 0); }, e=>{ console.log('ERR', e); process.exit(1); });
