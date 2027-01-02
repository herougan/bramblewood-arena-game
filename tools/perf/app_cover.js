#!/usr/bin/env node
// 2026-12-31 (package OPT5 B2 step 2): which of the app's functions run within 90 s of each start (and on a fight, or on the four big screens),
// by Chrome precise coverage. Writes tools/build/app_late.json: the functions no start runs, each with the late file it goes in
// (0 Home, map and fight; 1 Codex, deck, Forge, Shop; 2 and 3 the rest). Run it on a build, then rebuild.
//   bash tools/pipeline/locked.sh --class test node tools/perf/app_cover.js --only '<regex of paths>' --out /tmp/cov-<n>.json    (a few paths a go)
//   node tools/perf/app_cover.js --merge /tmp/cov-*.json
//   ... --held: the check. The late tags never arrive for the whole 90 s; every synchronous read is listed, and there must be none.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), cp = require('child_process');
const ROOT = path.join(__dirname, '../..'), args = process.argv.slice(2), opt = (k, d)=>{ const i = args.indexOf(k); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const acornDir = ()=>{ try{ return require('acorn'); }catch(e){ return require('/opt/npm-tools/node_modules/acorn'); } };
const LIST = path.join(ROOT, 'tools/build/app_late.json');
const START = ['homePlaces', 'denyShake', 'packCardReached', 'mapTitleHold', 'parseBloomCopyText', 'rarityRevealedForPlayer', 'roadNever', 'packCommonShare', 'persistNodeEdits', 'ceRefreshMapChips', 'legacyNodeKey', 'applyCloudRaidDef', 'dbgJ', 'applyCloudNodeEdits', 'applyCloudMapPicks', 'persistMapLayouts', 'applyCloudMapPools', 'applyCloudTutorialCfg', 'res4TrailPayLeftovers', 'mapIsOutdoors',
  'adminManageCardsGridHTML', 'applyCloudCfgRow', 'applyCloudForgeTiers', 'applyCloudPackSet', 'applyCloudReward3', 'applyOverrideRow', 'ar1ApplyRow', 'ar1Save', 'babyCopyLevel0', 'bal24Mark', 'bal24PillHTML', 'baseBrambleHp', 'bestCopyIdx', 'c13ApplyTexts', 'canLeadDef', 'cardHasSocket', 'castleLineText', 'cheat2NoteGrant', 'cloudCardData', 'cloudCardData0', 'cloudCardData00', 'conquestDeckNeed', 'copyCreditOf', 'curioArt', 'deckLeaderIds', 'deckRankBlockFor', 'decorGateNote', 'dominatedDeckCard', 'dopa2On', 'dropCataphractOnReady', 'dropStaleArtPath', 'eggChoiceForNewCopy', 'emojiFacing', 'enMigrateCard', 'eng17MigrateHatchling', 'eng23MigrateDelivery', 'eng35ExpandDef', 'errandsOpen', 'factionCopyLevel0', 'forgeCurveOf', 'grantCardCopy', 'grantCurrency', 'isBabyLevelDef', 'isEggChoiceDef', 'isTutorialCopySource', 'keepNewBaselineFields', 'leadersShownFor', 'logTxn', 'mapEditList', 'mapEnderNodeOf', 'mapGateHTML', 'mapGatePos', 'mapLayoutToolbarHTML', 'mapsk3OwedOf', 'matchLeaderId', 'materiaStore', 'migrateLayoutPositions', 'migrateNodeEditSet', 'migrateWorthyToBounty', 'mo1OldOpen', 'moverLoop', 'mpChanged', 'net1OvrSlim', 'nodeCastleId', 'noteGainedForSwap', 'nowIso', 'onCardsChanged', 'packCardPool', 'packCommonShare', 'packIndexReset', 'packMapRange', 'packNumberOf', 'packOddsSummary', 'packRarityClass', 'packRarityShares', 'packsetArr', 'packsetSave', 'persistLocalTxns', 'persistMapPools', 'pzCall', 'queueEggChoice', 'raidEditScaled', 'rankAtLeast', 'rarityLabelOf', 'rarityPartsOf', 'refDeckName', 'refDefaultSet', 'refMultiLabel', 'refMultiOf', 'refPlayPrefs', 'refSetIds', 'refSetLabelTX', 'res3GrantLevelReward', 'res3LevelRewardsAt', 'ruleShieldOf', 'rw3List', 'rw3MapOf', 'rw3Refresh', 's1lAt', 's1lPlay', 's1lWhenFree', 'saveDialogueEdits', 'saveMateria', 'saveTutorialCfg', 'setAdminMode', 'shieldMapOf', 'shieldOverrideOf', 'shieldRuleMult', 'sk1MigrateSiege', 'skillRevealSave', 'skirmishCastle', 'sleep', 'socketExtraOf', 'socketRankOf', 'socketSlotsOf', 'storyTwoArrive', 'storyTwoDue', 'storyTwoKind', 'stripRuntimeNodeFields', 'swapClearlyBetter', 'swapMuchBetterOn', 'swapOffersShown', 'swapOutAllowed', 'swapRarityIndex', 'swapTutorialDone', 'testRulesStored', 'ui14ProSpots', 'ui37Notify', 'ui37Save', 'unlockCardForPlayer', 'walletGranted', 'wireMapLayoutEditor', 'wtbFix', 'wtbHasWorthy', 'bumpQuestCounter', 'res4TrailOnCounter', 'res4TrailPayChallenges', 'res4TrailChallengeProgress', 'res4TrailEarn', 'res4TrailChallengeLabel' /* APPSIZE2: a level paid on the way in counts a challenge (signedLived) */]; // the second line: an account with a history (oldAccount, oldPlayer, oldGuest). 2027-01-01: a start runs these now and then, so one round of measuring can miss them (--held found each)
function merge(files){
  const ran = {start: new Set(), fight: new Set(), screens: new Set()}, all = new Set();
  for(const f of files){ for(const [name, r] of Object.entries(JSON.parse(fs.readFileSync(f, 'utf8')))){ const k = /^part-fight/.test(name) ? 'fight' : /^part-/.test(name) ? 'screens' : 'start'; r.ran.forEach(n=> ran[k].add(n)); r.all.forEach(n=> all.add(n)); } }
  const out = {}, fnv = s=>{ let h = 2166136261; for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  for(const n of [...all].sort()) if(!ran.start.has(n) && !START.includes(n)) out[n] = ran.fight.has(n) ? 0 : ran.screens.has(n) ? 1 : 2 + fnv(n) % 2;
  fs.writeFileSync(LIST, JSON.stringify(out).replace(/,"/g, ',\n"') + '\n');
  console.log('app_late.json:', Object.keys(out).length, 'names; by file', [0, 1, 2, 3].map(i=> Object.values(out).filter(v=> v === i).length).join(' '), '; ran at a start', ran.start.size);
}
if(args[0] === '--merge'){ merge(args.slice(1)); process.exit(0); }
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(cp.execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const serve = ()=> new Promise(res=>{ const s = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d)=>{ if(e){ r.writeHead(404); return r.end(); } r.writeHead(200, {'content-type': TYPES[path.extname(p)] || 'application/octet-stream'}); r.end(d); }); }); s.listen(0, '127.0.0.1', ()=> res({url: 'http://127.0.0.1:' + s.address().port + '/', close: ()=> s.close()})); });
const OLD = require(path.join(ROOT, 'tests/lib/old-account.js'));
const DONE = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_name_chosen_v1','1'); localStorage.setItem('bramblewood_arena_profile','{\"name\":\"Test Otter\"}'); localStorage.setItem('bramblewood_arena_faction','otters');";
const wait = (pg, ms)=> pg.waitForTimeout(ms);
const click = async (pg, sel)=>{ try{ await pg.click(sel, {timeout: 4000}); return true; }catch(e){ return false; } };
const ev = async (pg, code)=>{ try{ return await pg.evaluate(code); }catch(e){ console.log('  step failed:', code.slice(0, 60), e.message.split('\n')[0].slice(0, 100)); } };
async function firstVisit(pg){ await wait(pg, 5000); await click(pg, '#loginSubmitBtn'); await wait(pg, 4000); await click(pg, '#factionOtterBtn'); await wait(pg, 6000); await pg.mouse.click(200, 400); await wait(pg, 2000); }
async function returning(pg){ await wait(pg, 7000); if(!await click(pg, '.vl-hit[data-vl="road"], #homeExploreBtn') /* 2026-12-31 (VILLAGE2) */) console.log('  the map was not opened', await ev(pg, "[...document.querySelectorAll('.modal-overlay:not([hidden]), .coach-tip, .dialogue-overlay:not([hidden])')].map(e=> e.id || e.className).join()+' tab '+currentTab")); await wait(pg, 4000); await click(pg, '#brandHomeBtn'); await wait(pg, 2000); }
// everything opened up, as a player well down the road sees it (a locked screen draws nothing)
const open = async pg=>{ await wait(pg, 6000); await ev(pg, "FEATURE_SPOTS.forEach(s=>{ try{ unlockFeature(s.key); }catch(e){} }); Object.keys(getCardDefs()).slice(0, 80).forEach(k=>{ try{ unlockCardForPlayer(k); }catch(e){} })"); await pg.reload(); await wait(pg, 8000); };
const fight = async pg=>{ await open(pg);
  await ev(pg, "switchTab('play')"); await wait(pg, 3000); await ev(pg, "startConquestMatch('m1','0-2')"); await wait(pg, 4000);
  for(const start of ["startMatch('ai')", "startTutorialMatch(1, null, {adminTest:true})", "startSandboxMatch()"]){
    await ev(pg, "try{ if(matchState) endMatch(); }catch(e){} " + start); await wait(pg, 5000);
    for(let i = 0; i < 9; i++){ for(const sel of ['.hand .card-tile', '.lane-slot, .board-slot, [data-slot]']){ try{ await pg.click(sel, {timeout: 600}); }catch(e){} await wait(pg, 300); }
      await ev(pg, "matchState && !matchState.over && skipTurn()"); await wait(pg, 1500); }
    await ev(pg, "window.confirm = ()=> true; matchState && !matchState.over && forfeitMatch()"); await wait(pg, 1000); try{ await pg.click('.btn:has-text("Forfeit"), .btn:has-text("Yes")', {timeout: 700}); }catch(e){} await wait(pg, 3000);
  } };
const screens = async pg=>{ await open(pg);
  for(const code of ["switchTab('codex')", "codexSubTab='forge'; switchTab('codex')", "switchTab('deck')", "switchTab('shop')", "switchTab('codex')"]){ await ev(pg, code); await wait(pg, 4000);
    for(const sel of ['.card-tile >> nth=0', '.card-tile >> nth=3']){ try{ await pg.click(sel, {timeout: 900}); }catch(e){} await wait(pg, 900); await pg.keyboard.press('Escape'); await wait(pg, 500); }
    await pg.mouse.wheel(0, 3000); await wait(pg, 1200); }
};
const PATHS = {
  first390: {w: 390, go: firstVisit}, first1366: {w: 1366, go: firstVisit},
  back390: {w: 390, init: DONE, go: returning}, back1366: {w: 1366, init: DONE, go: returning},
  zh: {w: 390, init: DONE + "localStorage.setItem('bramblewood_lang_v1','zh-Hans');", go: returning},
  zhFirst: {w: 390, init: "localStorage.setItem('bramblewood_lang_v1','zh-Hans');", go: firstVisit},
  reduced: {w: 390, init: DONE, reduced: true, go: returning},
  low: {w: 1366, init: DONE + "localStorage.setItem('bramblewood_fx_level','low');", go: returning},
  dark: {w: 390, init: DONE, dark: true, go: returning},
  resume: {w: 390, init: DONE, go: async pg=>{ await wait(pg, 6000); await ev(pg, "switchTab('play'); startConquestMatch('m1','0-2')"); await wait(pg, 5000); await pg.reload(); await wait(pg, 8000); }},
  tiles: {w: 390, init: DONE, go: async pg=>{ await wait(pg, 7000); await ev(pg, "Object.values(getCardDefs()).forEach(d=>{ if(!d) return; for(const o of [{}, {inPlay: true}]) cardTileHTML(d, o); try{ detailCardHTML(d, {}); }catch(e){} holoClass(d); })"); }},
  veteran: {w: 390, init: DONE, go: async pg=>{ await wait(pg, 6000); await ev(pg, "FEATURE_SPOTS.forEach(s=>{ try{ unlockFeature(s.key); }catch(e){} })"); await pg.reload(); await returning(pg); }},
  signed: {w: 390, signed: true, go: returning}, signedDesk: {w: 1366, signed: true, go: returning},
  // a save somebody has lived in (a hero, a fight left behind, screens visited, things owned): only what the start after it runs counts
  lived: {w: 390, init: DONE, go: async pg=>{ await open(pg);
    await ev(pg, "localStorage.setItem('bramblewood_hero_v1', JSON.stringify({people: 'legion', xp: 5000, alloc: {atk: 0, hp: 0, speed: 0}, picks: {}}))"); await pg.reload(); await wait(pg, 8000);
    for(const c of ["switchTab('codex')", "switchTab('deck')", "switchTab('shop')", "switchTab('play')", "startMatch('ai')", "matchState && skipTurn()"]){ await ev(pg, c); await wait(pg, 2500); }
    await pg.reload(true); await returning(pg); }},
  // the same, signed in, and then only the account left on the device: the cloud's copy comes down and is merged
  signedLived: {w: 390, signed: true, go: async pg=>{ await open(pg);
    for(const c of ["heroGainXp(1)", "switchTab('deck')", "switchTab('play')", "startMatch('ai')", "matchState && skipTurn()", "typeof cloudPushCurrencies === 'function' && cloudPushCurrencies()"]){ await ev(pg, c); await wait(pg, 2500); }
    await ev(pg, "Object.keys(localStorage).filter(k=> k.startsWith('bramblewood')).forEach(k=> localStorage.removeItem(k))"); await pg.reload(true); await returning(pg); await wait(pg, 8000); }},
  // 2027-01-01 (TESTDEBT21): an account with a history (LOADFIX1: the owner's own did not load), as an admin and as a player: old formats in the save, every kind of published row (tests/lib/old-account.js)
  oldAccount: {w: 1366, signed: true, admin: true, old: true, go: returning}, oldPlayer: {w: 390, signed: true, old: true, go: returning}, oldGuest: {w: 390, old: true, go: returning},
  // rain by the world's clock, most hours have none: the road asked a late function then (village2 on a slow runner, 2027-01-01)
  rain: {w: 390, init: DONE, go: async pg=>{ await wait(pg, 2500); await ev(pg, "worldRaining = ()=> true"); await returning(pg); }},
  'part-fight390': {w: 390, init: DONE, go: fight}, 'part-fight1366': {w: 1366, init: DONE, go: fight},
  // the two first fights a new player meets
  'part-fighttut': {w: 390, init: DONE, go: async pg=>{ await wait(pg, 8000); await ev(pg, "startTutorialMatch(1, null, {adminTest: true})"); await wait(pg, 6000);
    for(let i = 0; i < 4; i++){ for(const sel of ['.hand .card-tile', '.lane-slot, .board-slot, [data-slot]']){ try{ await pg.click(sel, {timeout: 600}); }catch(e){} await wait(pg, 500); } await ev(pg, "matchState && !matchState.over && skipTurn()"); await wait(pg, 2000); } }},
  'part-screens390': {w: 390, init: DONE, go: screens}, 'part-screens1366': {w: 1366, init: DONE, go: screens},
};
(async()=>{
  const b = await pw().chromium.launch({executablePath: fs.existsSync(EXE) ? EXE : undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
  const site = await serve(), only = new RegExp(opt('--only', '.')), out = {}, acorn = acornDir();
  // names of the app's functions by file and offset
  const names = {}; for(const f of fs.readdirSync(path.join(ROOT, 'assets/js'))){ const m = /^(app[fl]\d+)\./.exec(f); if(!m) continue; const at = {}; for(const n of acorn.parse(fs.readFileSync(path.join(ROOT, 'assets/js', f), 'utf8'), {ecmaVersion: 'latest'}).body) if(n.type === 'FunctionDeclaration') at[n.start] = n.id.name; names[m[1]] = at; }
  await Promise.all(Object.entries(PATHS).filter(([n])=> only.test(n)).map(async([name, P])=>{
    let S = null, st = site, cx;
    if(P.signed){ const F = require(path.join(ROOT, 'tests/lib/fake-supabase.js')); const uid = '11111111-1111-4111-8111-111111111111'; S = await F.fakeSupabase({uid, latency: 30, admin: P.admin}); if(P.old) S.db.card_overrides.push(...OLD.rows()); S.db.profiles.push({id: uid, display_name: 'Test Otter'}); st = await F.serveBuild(S); cx = await F.device(b, S, uid); }
    else cx = await b.newContext({viewport: {width: P.w, height: P.w < 700 ? 844 : 768}, reducedMotion: P.reduced ? 'reduce' : 'no-preference', colorScheme: P.dark ? 'dark' : 'light'});
    if(P.old) P.init = (P.init || '') + Object.entries(OLD.save()).map(([k, v])=> `localStorage.setItem(${JSON.stringify(k)},${JSON.stringify(v)});`).join('');
    if(P.init) await cx.addInitScript('try{ if(!sessionStorage.getItem("cov_seeded")){ sessionStorage.setItem("cov_seeded","1"); ' + P.init + '} }catch(e){}');
    const pg = await cx.newPage(), cdp = await cx.newCDPSession(pg), ran = new Set(), all = new Set(Object.values(names).flatMap(a=> Object.values(a)));
    if(P.signed) await pg.setViewportSize({width: P.w, height: P.w < 700 ? 844 : 768});
    const take = async()=>{ const r = await cdp.send('Profiler.takePreciseCoverage'); for(const s of r.result){ const m = /\/assets\/js\/(app[fl]\d+)\.[0-9a-f]{10}\.js$/.exec(s.url.split('?')[0]); if(!m){ // 2027-01-01 (TESTDEBT21): a late file read synchronously runs as an inline script, without its address: by the names in it
        const own = s.functions.filter(f=> all.has(f.functionName)); if(own.length > 15 && !/\/assets\//.test(s.url)) own.forEach(f=> f.ranges[0].count > 0 && ran.add(f.functionName)); continue; }
      for(const f of s.functions) if(f.ranges[0].count > 0){ const n = names[m[1]][f.ranges[0].startOffset]; if(n) ran.add(n); } } };
    await cdp.send('Profiler.enable'); await cdp.send('Profiler.startPreciseCoverage', {callCount: false, detailed: false});
    const t0 = Date.now(), held = args.includes('--held'), how = held ? {waitUntil: 'domcontentloaded'} : {}, reads = [], texts = [], styles = [];
    const reload = pg.reload.bind(pg); pg.reload = async fresh=>{ await take(); if(fresh){ ran.clear(); reads.length = 0; texts.length = 0; styles.length = 0; } return reload(how); };
    if(held){ await pg.route(/assets\/js\/(late-|appl)/, r=>{ if(r.request().resourceType() !== 'script') r.continue(); });
      pg.on('console', m=>{ if(m.text().startsWith('LATE ')) reads.push(m.text().slice(5).replace(/https?:\/\/[^/]+\/(assets\/js\/)?/g, '')); });
      await cx.addInitScript("let n = 0; setInterval(()=>{ const l = window.__bwLateSync || []; while(n < l.length) console.log('LATE ' + l[n++]); }, 100)");
      // the first late text reads the whole file, so the others are counted here: every key asked for that the start's table does not hold (OPT15)
      await cx.addInitScript("document.addEventListener('DOMContentLoaded', ()=>{ const own = new Set(window.__bwFirstTexts), T = window.TX, H = window.txHas, asked = new Set(), ask = k=>{ if(!own.has(k) && !asked.has(k)){ asked.add(k); console.log('TEXT ' + k); } }; window.TX = function(k){ ask(k); return T.apply(this, arguments); }; window.txHas = k=>{ ask(k); return H(k); }; })");
      await cx.addInitScript("Object.defineProperty(window, 'BW_TEXT', {configurable: true, set(v){ window.__bwFirstTexts = Object.keys(v); Object.defineProperty(window, 'BW_TEXT', {value: v, writable: true, configurable: true}); }})");
      // the late styles: would any of their selectors match something on the page (its hover and ::before forms left out)
      await cx.addInitScript(()=> document.addEventListener('DOMContentLoaded', async()=>{ const sels = new Set(), sh = new CSSStyleSheet(); let all = '';
        for(const part of ['style', 'style2']){ const m = new RegExp('assets/js/late-' + part + '\\.[0-9a-f]+\\.js').exec(document.documentElement.innerHTML); if(!m) return; const els = [...document.querySelectorAll('style[data-late=' + part + ']')].map(()=> ({textContent: '', removeAttribute(){}}));
          new Function('document', '__bwLateIn', await (await fetch(m[0])).text())({querySelectorAll: ()=> els}, {}); all += els.map(e=> e.textContent).join(''); } sh.replaceSync(all);
        const go = l=>{ for(const r of l){ if(r.selectorText) r.selectorText.split(/,(?![^(]*\))/).forEach(x=> sels.add(x.replace(/::[\w-]+(\([^)]*\))?|:(hover|active|focus|focus-visible|focus-within|disabled|checked|before|after|first-letter)(?![\w-])/g, '').trim() || '*')); else if(r.cssRules) go(r.cssRules); } };
        go(sh.cssRules); console.log('STYLE ' + sels.size); setInterval(()=>{ for(const x of sels){ let hit = false; try{ hit = document.querySelector(x); }catch(e){ sels.delete(x); } if(hit){ sels.delete(x); console.log('STYLE ' + x); } } }, 1500); }));
      pg.on('console', m=>{ if(m.text().startsWith('STYLE ')) styles.push(m.text().slice(6)); });
      pg.on('console', m=>{ if(m.text().startsWith('TEXT ')) texts.push(m.text().slice(5)); }); }
    await pg.goto(st.url, how); await P.go(pg);
    if(!/^part-/.test(name)){ await wait(pg, Math.max(0, 90000 - (Date.now() - t0)));
      // the tab goes to the back, returns, and closes: what those handlers call is start code too
      await ev(pg, "Object.defineProperty(document, 'visibilityState', {value: 'hidden', configurable: true}); Object.defineProperty(document, 'hidden', {value: true, configurable: true}); document.dispatchEvent(new Event('visibilitychange'))"); await wait(pg, 1500);
      await ev(pg, "Object.defineProperty(document, 'visibilityState', {value: 'visible', configurable: true}); Object.defineProperty(document, 'hidden', {value: false, configurable: true}); document.dispatchEvent(new Event('visibilitychange')); dispatchEvent(new Event('online'))"); await wait(pg, 1500);
      await ev(pg, "dispatchEvent(new Event('pagehide')); dispatchEvent(new Event('beforeunload'))"); await wait(pg, 500); }
    await take(); out[name] = {ran: [...ran, ...reads.map(r=> r.split(" ")[1]).filter(n=> all.has(n))], all: [...all], reads, texts, styles}; if(held) console.log(name, 'late styles met:', styles.length - 1, 'of', styles[0], styles.slice(1, 25).join(' | ')); if(texts.length) console.log(name, 'late texts:', texts.length, texts.slice(0, 12).join(' ')); console.log(name, held ? 'synchronous reads: ' + reads.length + (reads.length ? ' ' + reads.join(' || ').slice(0, 700) : '') : ran.size + ' functions ran'); await cx.close(); if(S){ S.close(); st.close(); }
  }));
  await b.close(); site.close(); fs.writeFileSync(opt('--out', '/tmp/bw-app-cov.json'), JSON.stringify(out));
})().catch(e=>{ console.error(e); process.exit(1); });
