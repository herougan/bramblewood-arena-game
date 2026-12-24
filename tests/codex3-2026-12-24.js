#!/usr/bin/env node
// 2026-12-24 (CODEX3): element-coloured bolt / blast / arrow / dart names (matching the engine, 4.5:1 light and dark), and the Codex's skill
// area beside the page from 900 px (no scrim, Esc / X / second tap close, focus moves in and back). Build first.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'); let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8'), eng = fs.readFileSync(path.join(ROOT, 'bramblewood-engine.js'), 'utf8');
ok(/CODEX3/.test(fs.readFileSync(path.join(ROOT, 'docs/CHANGELOG.md'), 'utf8')), 'changelog entry');
const EL = Function('return ' + app.match(/const SKILL_ELEMENT = (\{[\s\S]*?\});/)[1])();
const bolts = [...eng.match(/const BOLT_ELEMENTS = \{([\s\S]*?)\n  \};/)[1].matchAll(/(\w+):\s*\{element:'(\w+)'/g)];
ok(bolts.length === 6 && bolts.every(m=> EL[m[1]] === m[2]), 'each Bolt has the engine\'s element');
const blasts = Function('return ' + eng.match(/const SKNEW1_BLAST = (\{.*?\})/)[1])();
ok(Object.keys(blasts).every(k=> EL[k] === EL[blasts[k]]), 'each Blast has its Bolt\'s element');
function pw(){ try{ return require('playwright'); }catch(e){ return require('/opt/npm-tools/node_modules/playwright'); } }
const INIT = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_pitch_open_v1','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','skill-armor','tl-what','pl-need']));";
const CONTRAST = `(()=>{ const lum = h=>{ const c = [1, 3, 5].map(i=>{ const v = parseInt(h.trim().substr(i, 2), 16) / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  const cs = getComputedStyle(document.documentElement), v = k=> lum(cs.getPropertyValue('--' + k)); let min = 99;
  ['fire', 'ice', 'water', 'shock', 'poison', 'acid', 'magic'].forEach(e=> ['bg', 'surface', 'surface-2', 'surface-3'].forEach(s=>{ const a = v('el-' + e), b = v(s); min = Math.min(min, (Math.max(a, b) + .05) / (Math.min(a, b) + .05)); })); return min; })()`;
(async()=>{
  const b = await pw().chromium.launch({executablePath: process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell'}); const errs = [];
  for(const [w, scheme] of [[390, 'light'], [1366, 'light'], [1366, 'dark']]){
    const ctx = await b.newContext({viewport: {width: w, height: w < 500 ? 844 : 900}, colorScheme: scheme});
    await ctx.route('**/*', r=> r.request().url().startsWith('file:') ? r.continue() : r.abort());
    const pg = await ctx.newPage(); pg.on('pageerror', e=> errs.push(`@${w}: ` + String(e).slice(0, 160)));
    await pg.addInitScript(INIT); await pg.goto('file://' + path.join(ROOT, 'index.html'), {waitUntil: 'domcontentloaded', timeout: 120000});
    await pg.waitForFunction("typeof switchTab === 'function'", null, {timeout: 120000}); await pg.waitForTimeout(1500);
    await pg.evaluate("(()=>{ window.showToast = ()=>{}; window.playDialogue = async ()=>({}); window.maybeRarityLesson = ()=>{}; FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); adminModeEnabled = true; skillBookMemo = null; codexSubTab = 'skills'; switchTab('codex'); try{ BramblewoodPlaces.skip(); }catch(e){} return 1; })()");
    await pg.waitForTimeout(600); const t = `@${w} ${scheme}`;
    const min = await pg.evaluate(CONTRAST); ok(min >= 4.5, `${t} element colours read on every surface (${min.toFixed(2)})`);
    const marks = await pg.evaluate(`(()=>{ const h = keywordizeHTML('🔥 Cinder 2 — spits fire damage. Ice Arrow 1, Electric Blast, Fire Dart 3'); const d = document.createElement('div'); d.innerHTML = h;
      return [...d.querySelectorAll('.kw.el')].map(x=> x.textContent + ':' + x.className.match(/el-(\\w+)/)[1]).join(','); })()`);
    ok(marks === 'Cinder:fire,fire:fire,Ice Arrow:ice,Electric Blast:shock,Fire Dart:fire', `${t} card text marks names and element words (${marks})`);
    ok(await pg.evaluate(`(()=>{ const r = document.createElement('div'); r.textContent = 'Toad spits an acid bolt at Crab'; elTintLog(r); return r.querySelector('.el-acid') && r.querySelector('.el-acid').textContent === 'acid bolt' && r.textContent === 'Toad spits an acid bolt at Crab'; })()`), `${t} the fight log colours the bolt`);
    await pg.evaluate("document.querySelector('#skFilterInput').value = 'ice'; skillCodexQuery = 'ice arrow'; skillBookPage = 0; bookBuild()"); await pg.waitForTimeout(400);
    const row = '#bkBook [data-bkopen="iceArrow"]';
    ok(await pg.evaluate(`!!document.querySelector('${row} h4 .el-ice')`), `${t} the Codex row name is ice-coloured`);
    const width = ()=> pg.evaluate("document.querySelector('#codexBody').getBoundingClientRect().width");
    const w0 = await width();
    await pg.click(row); await pg.waitForTimeout(700);
    if(w < 900){
      ok(await pg.evaluate("(()=>{ const s = document.querySelector('.sd-ov .bw-sheet'); return !!s && !document.querySelector('.cx-side') && s.getBoundingClientRect().height >= innerHeight - 2 && !!s.querySelector('h2 .el-ice'); })()"), `${t} a phone keeps a full-height sheet`);
    } else {
      const s = await pg.evaluate(`(()=>{ const a = document.querySelector('aside.cx-side'), r = a.getBoundingClientRect(); return {right: Math.round(innerWidth - r.right), left: r.left, scrim: !!document.querySelector('.modal-overlay.sd-ov'), inside: a.contains(document.activeElement),
        book: document.querySelector('#bkBook').getBoundingClientRect().right, ctrl: document.querySelector('#n5Ctrls').getBoundingClientRect().right, over: document.documentElement.scrollWidth - innerWidth, row: !!document.querySelector('${row}.is-open'), title: !!a.querySelector('h2 .el-ice')}; })()`);
      ok(s.right === 0 && !s.scrim && s.inside && s.book <= s.left && s.ctrl <= s.left && s.over <= 1 && s.row && s.title, `${t} the area sits beside the Codex, no scrim (${JSON.stringify(s)})`);
      ok(await width() < w0 - 200, `${t} the Codex moved over`);
      ok(await pg.evaluate("!document.querySelector('#bkBook .bk-two') && codexBookState.L.pages === 1"), `${t} the book repacked to one page`);
      const chip = await pg.evaluate("(()=>{ const c = document.querySelector('.cx-side .sd-chip'); if(!c) return null; const k = c.dataset.bkopen; c.click(); return k; })()"); await pg.waitForTimeout(500);
      ok(!chip || await pg.evaluate(`cxSide.key === '${chip}'`), `${t} a chip opens its skill in the area`);
      await pg.evaluate("openSkillDetails('iceArrow')");
      await pg.keyboard.press('Escape'); await pg.waitForTimeout(800);
      ok(await pg.evaluate(`!document.querySelector('.cx-side') && document.activeElement === document.querySelector('${row}')`), `${t} Escape closes, focus returns to the row`);
      ok(Math.abs(await width() - w0) < 2, `${t} the Codex moves back`);
      await pg.click(row); await pg.waitForTimeout(700); await pg.click(row); await pg.waitForTimeout(700);
      ok(await pg.evaluate("!document.querySelector('.cx-side')"), `${t} a second tap closes`);
      await pg.click(row); await pg.waitForTimeout(700); await pg.click('[data-cxclose]'); await pg.waitForTimeout(700);
      ok(await pg.evaluate("!document.querySelector('.cx-side')"), `${t} the X closes`);
      await pg.click(row); await pg.waitForTimeout(700); await pg.evaluate("switchTab('home')");
      ok(await pg.evaluate("!document.querySelector('.cx-side') && !document.documentElement.classList.contains('cx-side-open')"), `${t} leaving the Codex closes it`);
    }
    // SKTEXT1's keys are used when they exist
    ok(await pg.evaluate(`(()=>{ const key = skillBookEntries().find(e=> e.ch === 'sk' && !e.hint).key; BW_TEXT['ui.sklong-' + key] = 'LONG TEXT'; BW_TEXT['ui.skweak-' + key] = 'WEAK TEXT'; BW_TEXT['ui.skcombo-' + key] = 'COMBO TEXT';
      const h = skillDetailsHTML(skillDetails(key)); return h.includes('<p class="sd-text">LONG TEXT') && h.includes('WEAK TEXT') && h.includes('COMBO TEXT') && h.includes(TX('ui.codex3-weak')); })()`), `${t} long text, weaknesses and combos from their keys`);
    await ctx.close();
  }
  // the other languages: a one-word name (Ice, Cinder) is coloured before its number only, never inside another word; the coach tip stays readable
  for(const lang of ['ta', 'zh-Hans', 'ko', 'ja']){
    const ctx = await b.newContext({viewport: {width: 1366, height: 900}, colorScheme: 'dark'});
    await ctx.route('**/*', r=> r.request().url().startsWith('file:') ? r.continue() : r.abort());
    const pg = await ctx.newPage(); pg.on('pageerror', e=> errs.push(lang + ': ' + String(e).slice(0, 160)));
    await pg.addInitScript(INIT + `localStorage.setItem('bramblewood_lang_v1', '${lang}');`); await pg.goto('file://' + path.join(ROOT, 'index.html'), {waitUntil: 'domcontentloaded', timeout: 120000});
    await pg.waitForFunction("typeof switchTab === 'function' && window.BramblewoodI18n && BramblewoodI18n.translate('Ice') && BramblewoodI18n.translate('Ice') !== 'Ice'", null, {timeout: 120000});
    const r = await pg.evaluate(`(()=>{ const out = {}; ['Ice', 'Cinder', 'Acid', 'Spark'].forEach(n=>{ const l = i18nHtmlText(n); const count = h=> (keywordizeHTML(h).match(/kw el el-/g) || []).length;
      out[n] = [l !== n, count('x' + l + 'x y'), count(l + ' 2 — z')]; }); return out; })()`);
    ok(Object.values(r).every(v=> v[0] && v[1] === 0 && v[2] === 1), `${lang}: one-word names only before their number ${JSON.stringify(r)}`);
    const tip = await pg.evaluate(`(()=>{ const d = document.createElement('div'); d.className = 'coach-tip'; d.innerHTML = '<b class="kw el el-shock">x</b>'; document.body.appendChild(d); const c = getComputedStyle(d.firstChild).color; d.remove(); return c; })()`);
    ok(tip === 'rgb(106, 77, 0)', `${lang}: the cream coach tip keeps the light element colours in dark mode (${tip})`);
    await ctx.close();
  }
  ok(!errs.length, 'no page errors ' + errs.slice(0, 3).join(' | '));
  await b.close(); console.log(`codex3: ${n - fail}/${n}`); process.exit(fail ? 1 : 0);
})();
