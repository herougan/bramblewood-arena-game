#!/usr/bin/env node
// 2026-12-23 (package CODEX2): skill rows and the details window (CODEXDISC1 masking holds), brambles grid + filters, maps one at a time, Hall of Fame slots. Build first.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'); let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
ok(/CODEX2/.test(fs.readFileSync(path.join(ROOT, 'docs/CHANGELOG.md'), 'utf8')), 'changelog entry');
function pw(){ try{ return require('playwright'); }catch(e){ return require('/opt/npm-tools/node_modules/playwright'); } }
const INIT = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_pitch_open_v1','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','skill-armor','tl-what','pl-need']));";
(async()=>{
  const b = await pw().chromium.launch({executablePath: process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell'}); const errs = [];
  for(const w of [390, 1366]){
    const ctx = await b.newContext({viewport: {width: w, height: w < 500 ? 844 : 900}});
    await ctx.route('**/*', r=> r.request().url().startsWith('file:') ? r.continue() : r.abort());
    const pg = await ctx.newPage(); pg.on('pageerror', e=> errs.push(`@${w}: ` + String(e).slice(0, 160)));
    await pg.addInitScript(INIT); await pg.goto('file://' + path.join(ROOT, 'index.html'), {waitUntil: 'domcontentloaded', timeout: 120000});
    await pg.waitForFunction("typeof switchTab === 'function'", null, {timeout: 120000}); await pg.waitForTimeout(1500);
    await pg.evaluate("(()=>{ window.showToast = ()=>{}; window.playDialogue = async ()=>({}); window.maybeRarityLesson = ()=>{}; FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); return 1; })()");
    const go = sub=> pg.evaluate(`(()=>{ codexSubTab = '${sub}'; switchTab('codex'); try{ BramblewoodPlaces.skip(); }catch(e){} return 1; })()`).then(()=> pg.waitForTimeout(500));
    const t = `@${w}`, wide = ()=> pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1");
    // skills
    await go('skills');
    const rows = await pg.evaluate(`(()=>{ const key = skillBookEntries().find(e=> e.ch === 'sk' && !e.hint).key; const S = skillDetails(key);
      return {n: skillBookEntries().filter(e=> e.ch === 'sk' && !e.hint).length, intro: !!document.querySelector('#bkBook .bk-intro, #bkBook .bk-show, #bkBook .bk-ans, #bkBook .bk-ch-sub'),
        unmetCards: S.cards.concat(S.givers).filter(id=> !codexRevealedForPlayer(id, getCardDefs()[id])), unmetSkills: S.answers.concat(S.beats, S.combos).filter(x=> !skillBookKeys().includes(x.key)).map(x=> x.key),
        hint: skillBookEntries().filter(e=> e.hint).map(e=> bookEntryHTML(e)).join('').includes('data-bkopen')}; })()`);
    ok(rows.n > 0 && !rows.intro, `${t} rows carry no intro, answers or buttons`);
    ok(!rows.unmetCards.length && !rows.unmetSkills.length && !rows.hint, `${t} CODEXDISC1: the details name no unmet skill or card; a ? row does not open (${JSON.stringify(rows)})`);
    await pg.evaluate("bookGo(1)"); await pg.waitForTimeout(900);
    const h = await pg.evaluate("(()=>{ const r = document.querySelector('#bkBook .bk-entry[data-bkopen] p'); return r ? r.getBoundingClientRect().height : 0; })()");
    ok(h > 0 && h < (w < 500 ? 50 : 30), `${t} the effect is clamped (${h}px)`);
    ok(await pg.evaluate("!!document.querySelector('#bkBook .bk-entry.has-az .bk-letter:not(:empty)')"), `${t} the A to Z letter column`);
    await pg.click('#bkBook .bk-entry[data-bkopen]'); await pg.waitForTimeout(500);
    ok(await pg.evaluate("((document.querySelector('.sd-ov .sd .sd-text') || {}).textContent || '').length > 5"), `${t} a tap opens Skill details`);
    const full = await pg.evaluate(`(()=>{ adminModeEnabled = true; skillBookMemo = null; openSkillDetails('armor'); const s = document.querySelector('.sd-ov .sd');
      return {heads: s.querySelectorAll('.sd-sec h3').length, cards: s.querySelectorAll('.sd-card').length, chips: s.querySelectorAll('.sd-chip').length, show: !!s.querySelector('[data-bkskill]'), over: s.scrollWidth - s.clientWidth, sheets: document.querySelectorAll('.sd-ov').length}; })()`);
    ok(full.heads >= 3 && full.cards > 0 && full.chips > 0 && full.show && full.over <= 1 && full.sheets === 1, `${t} Armor: countered by, combos, cards, show-all (${JSON.stringify(full)})`);
    await pg.click('.sd-ov [data-bkskill]'); await pg.waitForTimeout(500);
    ok(await pg.evaluate("codexSubTab === 'browse' && codexFilter.skills[0] === 'armor' && !document.querySelector('.sd-ov')"), `${t} Show cards goes to Browse with the skill picked`);
    await pg.evaluate("(()=>{ adminModeEnabled = false; skillBookMemo = null; codexFilter.skills = []; return 1; })()");
    // brambles
    await go('brambles');
    const br = await pg.evaluate(`(()=>({cards: document.querySelectorAll('#brGrid .bramble-codex-card').length, flavor: document.querySelectorAll('#brGrid .flavor').length, filters: document.querySelectorAll('#brFx, #brOwn, #brSort, #brSearch').length,
      from: document.querySelectorAll('[data-brorigin]').length, words: [...document.querySelectorAll('[data-brorigin] .br2-lbl')].filter(x=> x.getClientRects().length).length,
      box: getComputedStyle(document.querySelector('#brGrid .bramble-codex-card')).borderTopWidth}))()`);
    ok(br.cards > 10 && !br.flavor && br.filters === 4 && br.from === 6 && br.words === (w < 500 ? 1 : 6) && br.box === '0px' && await wide(), `${t} brambles: unboxed grid, 4 filters, source chips, icons on a phone (${JSON.stringify(br)})`);
    // maps
    await pg.evaluate("adminModeEnabled = true"); await go('maps');
    const cur = ()=> pg.evaluate("(document.querySelector('.mx-hero') || {dataset: {}}).dataset.mxmap");
    ok(await cur() && await pg.evaluate("document.querySelectorAll('.mx-hero').length === 1"), `${t} one map at a time`);
    await pg.click('.mx-strip .mx-pip:nth-child(3)'); await pg.waitForTimeout(300); const c = await cur();
    await pg.click('[data-mxstep="1"]'); await pg.waitForTimeout(300); const d = await cur();
    await pg.click('[data-mxstep="-1"]'); await pg.waitForTimeout(300); const e = await cur();
    ok(c && d !== c && e === c, `${t} next and previous move (${c}, ${d}, ${e})`);
    await pg.keyboard.press('ArrowRight'); await pg.waitForTimeout(300); ok(await cur() === d, `${t} the arrow key moves too`);
    ok(await wide() && await pg.evaluate("document.querySelector('.mx-page').textContent.length > 40"), `${t} the map's page has its info, no sideways scroll`);
    await pg.evaluate("adminModeEnabled = false; mcxAt = null"); await go('maps');
    ok(await pg.evaluate("!!document.querySelector('.mx-stage [data-mxstep=\"1\"]:disabled')"), `${t} a new player cannot step past the reached maps`);
    // hall of fame
    await go('halloffame');
    ok(await pg.evaluate("!!document.querySelector('.hof-first') && document.querySelectorAll('.hof-grid .hof-slot').length >= 3") && await wide(), `${t} Hall of Fame: the newest large and slots to come`);
    await ctx.close();
  }
  ok(!errs.length, 'no page errors ' + errs.slice(0, 3).join(' | '));
  await b.close(); console.log(`codex2: ${n - fail}/${n}`); process.exit(fail ? 1 : 0);
})();
