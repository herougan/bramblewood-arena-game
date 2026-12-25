#!/usr/bin/env node
// 2026-12-17 (package STORY1-LINES, with BRUNLOCK2 and SLIPTXT1): the 18 Maps 0-5 / Thistle Baron lines and the Traveller / Mage script on the road.
//   static    every line's TX key (S1L rows + the Baron's) in bramblewood-texts.js and in all 12 packs; the BRUNLOCK2 and SLIPTXT1 keys; CHANGELOG; run-all
//   browser   every line has its moment (maps, enders), plays once, one at a time; Off silences the stage; the bark comes one player turn before each prick (engine timing);
//             no line over a window or a title card; the Sunfeather voice swap; results chips once; "New bramble" tile; the Slippery row's real odds
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const read = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const app = read('arena_app.js'), texts = read('bramblewood-texts.js');
const LANGS = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'];
const packs = Object.fromEntries(LANGS.map(l=> [l, JSON.parse(read('lang/' + l + '.json'))]));
const textOf = key=>{ const m = texts.match(new RegExp('\\n  "' + key.replace(/[.\-]/g, '\\$&') + '": "((?:[^"\\\\]|\\\\.)*)"')); return m ? JSON.parse('"' + m[1] + '"') : null; };

// static: the table
const tbl = app.match(/const S1L = \[([\s\S]*?)\n\];/)[1], rows = [...tbl.matchAll(/\['(\w+)','([\w-]+)','(arr|end|clr)',([^\]]*?)(?:,1)?\]/g)].map(m=> ({key: m[1], who: m[2], moment: m[3], where: m[4]}));
ok(rows.length === 111, 'S1L has the 111 rows (12 locals + Traveller + Mage + hand-off), found ' + rows.length);
ok(new Set(rows.map(r=> r.key)).size === rows.length, 'every S1L key is unique');
const keys = rows.map(r=> r.key).concat(['bp1', 'bp2', 'bark', 'bw', 'bl', 'bh']);
ok(keys.length === 117, 'the 18 + 99 lines are 117 texts, found ' + keys.length);
for(const k of keys.map(k=> 'ui.s1l-' + k).concat(['ui.sliptxt1-text', 'ui.sliptxt1-short', 'ui.brunlock2-new', 'ui.brunlock2-lock'])){
  const en = textOf(k); ok(!!en, k + ' is in bramblewood-texts.js'); if(!en) continue;
  const len = en.replace(/\[fire spirit: [^\]]*\]/, '').length; if(k.startsWith('ui.s1l-') && !/bark$/.test(k)) ok(en.length >= 22 && en.length <= 120, k + ' length ' + en.length);
  for(const l of LANGS){ const t = packs[l][en]; ok(typeof t === 'string' && t.length > 0, k + ' in ' + l);
    if(typeof t === 'string'){ const a = (en.match(/\{\w+\}/g) || []).sort().join(), b = (t.match(/\{\w+\}/g) || []).sort().join(); ok(a === b, k + ' placeholders in ' + l); } } }
ok(/ui\.brunlock2-lock/.test(app) && !/Beat the boss of Map/.test(app), 'the lock hint is a TX key');
ok(/slipPctOf\(r\.slippery\)/.test(app) && /min\(100, fxN\(rules\.slippery, 50\)\)/.test(read('bramblewood-engine.js')), 'the slippery row reads the engine number (slipOdds: min(100, fxN(rules.slippery, 50)))');
ok(/^## 2026-12-17 Package STORY1-LINES/m.test(read('docs/CHANGELOG.md')), 'CHANGELOG entry');
ok(/tests\/story1lines-2026-12-17\.js/.test(read('tests/run-all.sh')), 'in run-all.sh');
ok(!/body:has\(/.test(app.slice(app.indexOf('// STORY1LINES:BEGIN'), app.indexOf('// STORY1LINES:END'))), 'no body:has() in the block');

// the prick's clock, from the engine itself (units on the board, as the fight has them), against the app's own "one round before" test
{ const H = require('./lib/harness.js'), E = H.Engine, so = id=> id === 1 ? 'A' : 'B', U = (id, o)=> Object.assign({id, name:id, attack:2, health:20, wait:9, cost:0, effects:{}}, o || {});
  const defs = Object.assign({}, H.loadCardDefs(), {'x-a': U('x-a'), 'x-c': U('x-c', {health:40})});
  const e = E.makeSimEngine(defs, E.mulberry32(7), {recordEvents:true, battleMode:'open', rules:{bossGimmick:'thistlePrick'}}), P = {1: e.newPlayer(1, {}, null), 2: e.newPlayer(2, {}, null)};
  const c = e.makeBoardCard('x-c'); c.slot = 0; c._seenAt = 0; P[1].row.center = [c]; e.syncSlots(P[1]);
  const pricks = []; for(let r = 2; r <= 10; r++){ const ev = []; e.roundStart(P, r, so, {}, ev); if(ev.some(x=> x.type === 'bossGimmick' && x.gimmick === 'thistlePrick')) pricks.push(r); }
  const fn = new Function('return ' + app.match(/function storyBaronDue\(round, every\)\{[^\n]*\}/)[0])(), every = E.BOSS_GIMMICKS.thistlePrick.every, due = []; for(let r = 1; r <= 9; r++) if(fn(r, every)) due.push(r);
  ok(JSON.stringify(pricks) === '[3,6,9]', 'the engine pricks in rounds 3, 6 and 9 ' + JSON.stringify(pricks));
  ok(JSON.stringify(due) === JSON.stringify(pricks.map(r=> r - 1)), 'the bark is due exactly one round before each prick (the round whose player turn comes before it) ' + JSON.stringify([due, pricks])); }

async function browser(){
  let pw; try{ pw = require('playwright'); }catch(e){ console.log('  (browser part skipped: no playwright)'); return; }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  if(!fs.existsSync(EXE) || !fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  (browser part skipped: no Chromium or index.html)'); return; }
  const URL = 'file://' + path.join(ROOT, 'index.html');
  const INIT = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.removeItem('bramblewood_dialogue_flags_v1');";
  const b = await pw.chromium.launch({executablePath: EXE}), errs = [];
  const open = async w=>{ const ctx = await b.newContext({viewport:{width:w, height: w < 500 ? 844 : 860}});
    await ctx.route('**/*', r=> r.request().url().startsWith('file:') ? r.continue() : r.abort());
    const pg = await ctx.newPage(); pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(INIT);
    await pg.goto(URL, {waitUntil:'domcontentloaded', timeout:180000}); await pg.waitForTimeout(3000);
    await pg.evaluate("adminModeEnabled = true; try{ skipTriggerLesson(); }catch(e){} FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); Object.entries(myDeckCounts).forEach(([id, k])=>{ for(let i = 0; i < k; i++) unlockCardForPlayer(id, 'test'); }); saveEnergyState({current: 60, lastRegenAt: Date.now()}); window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; switchTab('home'); try{ gsap.ticker.lagSmoothing(0); }catch(e){} 1"); return {ctx, pg}; };
  // the map is shown; its own title banner and veil are cleared (they hold the lines, tested apart below)
  const here = async (pg, id)=>{ await pg.evaluate(`switchTab('play'); conquestSelectedMap = ${JSON.stringify(id)}; currentTab = 'play'; 1`); await pg.waitForTimeout(400); await pg.evaluate("document.querySelectorAll('.fxg-title-stage, .map-veil').forEach(e=> e.remove()); mapTitleHoldUntil = 0; 1"); };
  try{
    for(const w of [390, 1366]){
      const {ctx, pg} = await open(w);
      // routing: every row finds a map (arrival rows a map; end rows a map with an ender), and marking once empties the map
      const route = await pg.evaluate(`(()=>{ const bad = [], seen = new Set(); const maps = CONQUEST_MAPS.filter(m=> !/^r\\d+$/.test(m.id) && m.id !== 'mtut');
        for(const r of S1L){ const hit = maps.filter(m=> s1lAt(r, m) && (r[2] !== 'end' || mapEnderNodeOf(m.id))); if(!hit.length) bad.push(r[0]); else seen.add(r[0]); }
        const m6 = CONQUEST_MAPS.find(x=> mapNumberOf(x.id) === 6 && !x.sub), a = S1L.filter(r=> r[2] === 'arr' && s1lAt(r, m6)).map(r=> r[0]), e = S1L.filter(r=> r[2] === 'end' && s1lAt(r, m6)).map(r=> r[0]);
        return {bad, seen: seen.size, a, e}; })()`);
      ok(route.bad.length === 0 && route.seen === 111, `@${w} every line has a map and a moment ` + JSON.stringify(route));
      ok(route.a.join() === 'm6a' && route.e.join() === 'm6e', `@${w} Map 6 has its arrival and its ender line ` + JSON.stringify(route));
      // Map 1: two locals, then the Traveller, one script; plays once, flags set
      await here(pg, 'mf');
      await pg.evaluate("window.__p = storyGuideArrive(CONQUEST_MAPS.find(m=> m.id === 'mf'), {now:true}); 1"); await pg.waitForTimeout(600);
      let d = await pg.evaluate("({ids: Object.keys(DIALOGUES).filter(k=> k.startsWith('s1l:')), flags: Object.keys(loadDialogueFlags()).filter(k=> k.startsWith('s1l:')), text: [...document.querySelectorAll('.dlg-line .dlg-text')].map(x=> x.textContent)})");
      ok(d.ids.join() === 's1l:m1a1,m1a2,m1a' && d.flags.length === 0, `@${w} Map 1 arrival: Thimble's two lines, then the Traveller's; not seen while it plays (STORYSAFE1) ` + JSON.stringify([d.ids, d.flags]));
      ok(/Mind the thistles/.test(d.text.join(' | ')), `@${w} the first line is on the dock ` + JSON.stringify(d.text));
      await pg.waitForFunction("s1lSeen('m1a1') && s1lSeen('m1a2') && s1lSeen('m1a')", null, {timeout:40000}).catch(()=>{});
      d = await pg.evaluate("({flags: Object.keys(loadDialogueFlags()).filter(k=> k.startsWith('s1l:'))})"); ok(d.flags.join() === 's1l:m1a1,s1l:m1a2,s1l:m1a', `@${w} the flags are set when the beat ends ` + JSON.stringify(d.flags));
      await pg.evaluate("window.__p"); await pg.waitForTimeout(100);
      await pg.evaluate("storyGuideArrive(CONQUEST_MAPS.find(m=> m.id === 'mf'), {now:true}); 1"); await pg.waitForTimeout(300);
      d = await pg.evaluate("Object.keys(DIALOGUES).filter(k=> k.startsWith('s1l:')).length"); ok(d === 1, `@${w} a second arrival plays nothing (once per line)`);
      // the ender line: only on the ender's panel, only until it is beaten (Map 8: Map 6 is a story map since STORY2 2026-12-25, its forecast line stays silent)
      await pg.evaluate("localStorage.removeItem('bramblewood_dialogue_flags_v1'); s1lRun = false; dialoguesPending.clear(); 1");
      const m6 = "CONQUEST_MAPS.find(m=> m.id === 'mu')", e6 = `mapEnderNodeOf('mu')`;
      await here(pg, 'mu');
      await pg.evaluate(`storyGuideEnder(${m6}, ${m6}.nodes[0]); 1`); await pg.waitForTimeout(300);
      ok(await pg.evaluate("!Object.keys(DIALOGUES).some(k=> k === 's1l:m8e')"), `@${w} a map's first fight does not play the ender line`);
      await pg.evaluate(`storyGuideEnder(${m6}, ${e6}); 1`); await pg.waitForFunction("s1lSeen('m8e')", null, {timeout:20000}).catch(()=>{});
      ok(await pg.evaluate("Object.keys(DIALOGUES).includes('s1l:m8e') && s1lSeen('m8e')"), `@${w} the ender's panel plays the ender line`);
      // one at a time
      await pg.evaluate("s1lRun = true; 1"); await pg.evaluate(`storyGuideArrive(CONQUEST_MAPS.find(m=> m.id === 'mb'), {now:true}); 1`); await pg.waitForTimeout(200);
      ok(await pg.evaluate("!Object.keys(DIALOGUES).some(k=> k.startsWith('s1l:m3a'))"), `@${w} while one runs, another waits (never two at a time)`);
      await pg.evaluate("s1lRun = false; 1");
      // a window or a title card holds it
      await pg.evaluate("localStorage.removeItem('bramblewood_dialogue_flags_v1'); dialoguesPending.clear(); 1");
      await here(pg, 'mb');
      await pg.evaluate("document.body.insertAdjacentHTML('beforeend', '<div class=\"modal-overlay\" id=\"__w\"><div class=\"modal\"></div></div>'); 1");
      await pg.evaluate(`storyGuideArrive(CONQUEST_MAPS.find(m=> m.id === 'mb')); 1`); await pg.waitForTimeout(1300);
      ok(await pg.evaluate("!s1lSeen('m3a1') && !s1lSeen('m3a')"), `@${w} no line while a window is open`);
      await pg.evaluate("document.getElementById('__w').remove(); document.body.insertAdjacentHTML('beforeend', '<div class=\"fxg-title-stage\" id=\"__t\"></div>'); 1"); await pg.waitForTimeout(900);
      ok(await pg.evaluate("!s1lSeen('m3a1')"), `@${w} no line over a map's title card`);
      await pg.evaluate("document.getElementById('__t').remove(); 1"); await pg.waitForFunction("s1lSeen('m3a1')", null, {timeout:40000}).catch(()=>{});
      ok(await pg.evaluate("s1lSeen('m3a1')"), `@${w} the line comes once the window and the title card are gone`);
      await pg.evaluate("s1lRun = false; dialoguesPending.clear(); dialogueEpoch++; 1");
      // the hand-off: Off keeps the stage away (the dock plays it), Full opens the stage, Short shows the first line only
      for(const [mode, want] of [['off', 'dock'], ['full', 'stage'], ['short', 'stage1']]){
        await pg.evaluate(`localStorage.removeItem('bramblewood_dialogue_flags_v1'); s1lRun = false; dialoguesPending.clear(); dialogueEpoch++; setStoryScenesMode('${mode}'); 1`);
        await here(pg, 'mt');
        await pg.evaluate("window.__st = []; storyGuideArrive(CONQUEST_MAPS.find(m=> m.id === 'mt'), {now:true}); 1");
        const seen = []; for(let i = 0; i < 24; i++){ await pg.waitForTimeout(250); seen.push(await pg.evaluate("({stage: !!document.querySelector('.sty-stage'), name: (document.querySelector('.sty-stg-name')||{}).textContent || '', dock: document.querySelectorAll('.dlg-line').length})")); if(mode !== 'off' && seen[seen.length - 1].stage) break; }
        const any = seen.some(s=> s.stage);
        if(mode === 'off') ok(!any && seen.some(s=> s.dock > 0), `@${w} Story scenes Off: no stage, the hand-off plays in the dock`);
        else { ok(any, `@${w} Story scenes ${mode}: the hand-off opens the stage ` + JSON.stringify(seen[seen.length - 1])); await pg.keyboard.press('Escape'); await pg.waitForTimeout(500); }
        await pg.evaluate("setStoryScenesMode('full'); s1lRun = false; dialoguesPending.clear(); dialogueEpoch++; document.querySelectorAll('.dlg-line').forEach(x=> x.remove()); 1");
      }
      ok(await pg.evaluate("S1L.filter(r=> r[4]).map(r=> r[0]).join()") === 'h1,h2,h3,h4', `@${w} the hand-off is four lines on the stage`);
      // a Sunfeather player hears Aurelia and Vesper for Map 0's two lines
      ok(await pg.evaluate("(()=>{ const f = factionVoice; window.factionVoice = ()=> 'aurelia'; const a = s1lWho('shieldback') + ',' + s1lWho('swiftpaw') + ',' + s1lWho('hedgehog'); window.factionVoice = f; return a; })()") === 'aurelia,vesper,hedgehog', `@${w} Sunfeather voices swap`);
      // results chips, once each
      const res = await pg.evaluate(`(()=>{ localStorage.removeItem('bramblewood_dialogue_flags_v1'); const mk = w=> ({over:true, winner:w, conquestNode:{mapId:'mf', nodeId:'1-5'}});
        const a = storyResultsHTML(mk(1)), a2 = storyResultsHTML(mk(1)), l = storyResultsHTML(mk(2)), l2 = storyResultsHTML(mk(2)), o = storyResultsHTML({over:true, winner:1, conquestNode:{mapId:'mf', nodeId:'1-4'}}); return {a, a2, l, l2, o}; })()`);
      ok(/Fine\. Take the field/.test(res.a) && /He&#39;ll send a bill|He'll send a bill/.test(res.a) && res.a2 === '' && /wipe your feet/.test(res.l) && res.l2 === '' && res.o === '', `@${w} the Baron's results lines: a win gives his and Thimble's, a loss his, each once, only on 1-5 ` + JSON.stringify([res.a.length, res.a2, res.l.length, res.l2, res.o]));
      // SLIPTXT1 + BRUNLOCK2
      const sl = await pg.evaluate(`[fieldConditionRows({slippery:30})[0], fieldConditionRows({slippery:true})[0], fieldConditionRows({slippery:100})[0]].map(r=> r.text + ' / ' + r.short)`);
      ok(/30%/.test(sl[0]) && /50%/.test(sl[1]) && /100%/.test(sl[2]) && !/1 in 2/.test(sl.join()), `@${w} the Slippery row shows this fight's odds ` + JSON.stringify(sl));
      const br = await pg.evaluate(`(()=>{ const ch = Object.values(CHARACTER_DEFS).find(c=> c && !c.drop && c.unlockMap); const t = rewardCastleCardHTML({id: ch.id, kind:'new', why:'ender'}), t2 = rewardCastleCardHTML({id: ch.id, kind:'new'}); return {t, t2, name: ch.name, lock: TX('ui.brunlock2-lock', {n: 4})}; })()`);
      ok(br.t.includes('New bramble: ' + br.name) && !br.t2.includes('New bramble: '), `@${w} the ender's bramble tile says "New bramble: name" ` + br.name);
      ok(br.lock === "Beat Map 4's last fight to unlock", `@${w} the lock hint ` + br.lock);
      await ctx.close();
    }
    // the bark: one player turn before each prick, against the engine's own clock
    { const {ctx, pg} = await open(390);
      await pg.evaluate("localStorage.setItem('bramblewood_dialogue_flags_v1', '{}'); 1");
      const started = await pg.evaluate("(()=>{ switchTab('play'); return !!startConquestMatch('mf', '1-5', {skipEnergyCost:true, stage:false}); })()"); await pg.waitForTimeout(2500);
      ok(started && await pg.evaluate("!!matchState && matchState.conquestNode && matchState.conquestNode.nodeId === '1-5'"), 'a 1-5 fight starts');
      const bk = await pg.evaluate(`(async()=>{ const m = matchState, out = {}; m.over = false; m.resolving = false; setVoiceLinesMode('on');
        for(const r of [1, 2, 2, 3, 4, 5, 6]){ m.round = r; document.querySelectorAll('.speech-bubble.s1l-bark').forEach(x=> x.remove()); const before = m._s1lBark; storyBaronBark(m); await new Promise(res=> setTimeout(res, 120)); (out[r] = out[r] || []).push(document.querySelectorAll('.speech-bubble.s1l-bark').length); }
        m.round = 8; m._s1lBark = null; setVoiceLinesMode('off'); storyBaronBark(m); out.off = document.querySelectorAll('.speech-bubble.s1l-bark').length; setVoiceLinesMode('on');
        m.round = 8; m.resolving = true; storyBaronBark(m); out.busy = document.querySelectorAll('.speech-bubble.s1l-bark').length; m.resolving = false;
        const txt = (document.querySelector('.speech-bubble.s1l-bark') || {}).textContent; out.text = txt; return out; })()`);
      ok(bk[1][0] === 0 && bk[2][0] === 1 && bk[2][1] === 0 && bk[3][0] === 0 && bk[4][0] === 0 && bk[5][0] === 1 && bk[6][0] === 0, 'the bubble shows in rounds 2 and 5 only, once each ' + JSON.stringify(bk));
      const ol = await pg.evaluate(`(()=>{ const m = matchState; m.round = 2; m.over = false; m.resolving = false; renderMatchUI && renderMatchUI(); storyBaronBark(m); const on = document.querySelectorAll('.board-card.s1l-prick').length; const top = Math.max(0, ...m.engine.allBoardCards(m.players[2]).map(c=> c.hp|0)); m.round = 3; storyBaronBark(m); return {on, off: document.querySelectorAll('.board-card.s1l-prick').length, top}; })()`);
      ok(ol.off === 0 && (ol.top === 0 ? ol.on === 0 : ol.on >= 1), 'the Prick outline marks your most-Health unit(s) in the due round and clears after ' + JSON.stringify(ol));
      ok(bk.off === 0 && bk.busy === 0, 'Voice lines Off, or a round being fought, keeps it quiet ' + JSON.stringify(bk));
      await ctx.close(); }
    // a real Map 0 visit, as a player: the page's hidden splash / faction / deck screens stay in the page, no admin, no helper; the arrival line plays
    { const ctx = await b.newContext({viewport:{width:390, height:844}}); await ctx.route('**/*', r=> r.request().url().startsWith('file:') ? r.continue() : r.abort());
      const pg = await ctx.newPage(); pg.on('pageerror', e=> errs.push(String(e)));
      await pg.addInitScript("localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_dialogue_flags_v1', JSON.stringify({'seen:outskirts_reveal': true}));");
      await pg.goto(URL, {waitUntil:'domcontentloaded', timeout:180000}); await pg.waitForTimeout(3000);
      ok(await pg.evaluate("document.querySelectorAll('#splashScreen, #factionScreen, #tutorialDeckPickerScreen').length === 3 && !storyWindowUp()"), 'the three hidden screens are in the page and are no open window');
      await pg.evaluate("switchTab('play'); 1");
      await pg.waitForFunction("[...document.querySelectorAll('.dlg-line .dlg-text')].some(x=> /Small ones come in numbers/.test(x.textContent))", null, {timeout: 40000}).catch(()=>{});
      ok(await pg.evaluate("[...document.querySelectorAll('.dlg-line .dlg-text')].some(x=> /Small ones come in numbers/.test(x.textContent))"), 'a real Map 0 visit plays its arrival line on the dock');
      await pg.waitForFunction("s1lSeen('m0a1')", null, {timeout: 40000}).catch(()=>{}); ok(await pg.evaluate("s1lSeen('m0a1')"), 'and it is seen once that beat has ended (STORYSAFE1)');
      await ctx.close(); }
    ok(errs.length === 0, 'no page errors ' + errs.slice(0, 2).join(' | '));
  } finally { await b.close(); }
}
browser().then(()=>{ console.log(fail ? `story1lines: ${fail} of ${n} FAILED` : `story1lines: ${n} checks passed`); process.exit(fail ? 1 : 0); }, e=>{ console.log('ERR', e); process.exit(1); });
