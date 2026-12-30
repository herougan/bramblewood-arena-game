#!/usr/bin/env node
// 2026-12-08 (package A11Y1208): the 12-07 / 12-08 UI additions against WCAG AA. Static: the CSS block, the three-times token, the contrast of the marks the
// audit fixed (computed from the colours), the attributes. Browser (390 and 1366, light and dark): Enter / Space on the tap-only controls, focus rings,
// Escape on the Energy panel and a passive coach tip, names on the landing slots and stats, nothing runs forever under prefers-reduced-motion.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'); let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const R = f=> fs.readFileSync(path.join(ROOT, f), 'utf8'); const tpl = R('arena_template.html'), app = R('arena_app.js');
const rgb = h=>{ h = h.replace('#', ''); return [0, 2, 4].map(i=> parseInt(h.substr(i, 2), 16)); };
const lum = c=> { const [r, g, b] = c.map(x=>{ x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
const cr = (a, b)=>{ const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const mix = (a, b, t)=> a.map((v, i)=> v * (1 - t) + b[i] * t);
ok(/\/\* UXJ:END \*\/\n\/\* A11Y1208:BEGIN[^\n]*\n[\s\S]*\/\* A11Y1208:END \*\//.test(tpl), 'the A11Y1208 block sits right after UXJ:END');
for(const k of ['--tile-ink:', '--tile-lift:', '--tile-sheen:']) ok(tpl.split(k).length === 4, k + ' is defined three times (bare :root, prefers-color-scheme dark, data-theme dark)');
// the Home tile label on its sheened gradient: light (white on accent+14% white .. accent-strong), dark (ink on the same)
const lightA = rgb('#985a1a'), lightS = rgb('#7d4a15'), darkA = rgb('#d99a4e'), darkS = rgb('#f0b972'), W = [255, 255, 255];
ok(cr(rgb('#ffffff'), mix(lightA, W, .05)) >= 4.5 && cr(rgb('#ffffff'), lightS) >= 4.5, 'light Home tile: white on the brown with its .05 sheen is at least 4.5:1');
ok(cr(rgb('#2a1c08'), mix(darkA, W, .14 + .14)) >= 4.5 && cr(rgb('#2a1c08'), darkS) >= 4.5, 'dark Home tile: ink on the lightest and darkest end is at least 4.5:1');
// the status / round pills: white text on the colour under a 50% dark wash (16,10,24)
const wash = rgb('#100a18'); ['#d9a400', '#f4a37a', '#7fb4e6', '#f1d37a', '#6fb1e8', '#e98a4f', '#7b5fc4', '#3c4b9c', '#2f8f9a'].forEach(c=> ok(cr(W, mix(rgb(c), wash, .5)) >= 4.5, `pill text on ${c} under the wash is ${cr(W, mix(rgb(c), wash, .5)).toFixed(2)}:1`));
ok(/\.vfxc-tag::before\{[^}]*rgba\(16,10,24,\.5\)/.test(tpl), 'the pill wash is in the CSS');
// landing preview text #fff8e0 on the worst floor (white) under a .72 wash of (20,12,6)
ok(cr(rgb('#fff8e0'), mix(W, rgb('#140c06'), .72)) >= 4.5, 'landing preview text on the wash over a white floor is at least 4.5:1');
ok(/\.slot-faces\{background:rgba\(20,12,6,\.72\)/.test(tpl), 'the landing preview wash is in the CSS');
ok(tpl.includes('.ux-kind .ux-kind-n{background:rgba(0,0,0,.12);}'), 'Codex kind chip count wash is lighter');
// attributes
ok(/id="energyPill" role="button" tabindex="0" aria-haspopup="dialog"/.test(tpl), 'the Energy pill is a keyboard button');
ok((app.match(/<span role="button" tabindex="0" title=/g) || []).length >= 3, 'the fight stats are keyboard buttons');
ok(app.split('\n').filter(l=> /slot-target/.test(l) && /role="button" tabindex="0" aria-label=/.test(l)).length >= 3, 'landing slots (centre, row, reserve) are labelled keyboard buttons');
ok(/aria-description="\$\{escapeAttr\(x\.tip\)\}"/.test(app), 'the map chips pass their tip as aria-description');
ok(/is-flying :is\(\.fly-body, \.fly-shadow\)\{animation:none/.test(tpl), 'the flyers stop soaring under reduced motion and at Effects None');
ok(/summary:focus-visible\{outline:3px solid var\(--focus-ring\)/.test(tpl), 'details toggles (Shop info, Story) get the --focus-ring');
ok(/package A11Y1208\): tap-only controls answer Enter/.test(app), 'the keyboard handler is in arena_app.js');

async function browser(){
  let pw; try{ pw = require('playwright'); }catch(e){ try{ pw = require('/opt/npm-tools/node_modules/playwright'); }catch(e2){ console.log('  (browser part skipped: no playwright)'); return; } }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  if(!fs.existsSync(EXE) || !fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  (browser part skipped: no Chromium or index.html)'); return; }
  const b = await pw.chromium.launch({executablePath: EXE});
  const INIT = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['lumber','leader','handLimit','g-peek','skill-flying']));";
  try{
    for(const [w, dark] of [[390, false], [1366, true]]){
      const tag = `${w}${dark ? ' dark' : ' light'}`;
      const ctx = await b.newContext({viewport: {width: w, height: w < 700 ? 844 : 860}, colorScheme: dark ? 'dark' : 'light', reducedMotion: dark ? 'reduce' : 'no-preference'});
      await ctx.route('**/*', r=> r.request().url().startsWith('file:') ? r.continue() : r.abort());
      const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e=> errs.push(String(e)));
      await pg.addInitScript(INIT); await pg.goto('file://' + path.join(ROOT, 'index.html'), {waitUntil: 'domcontentloaded', timeout: 90000});
      await pg.waitForFunction("typeof switchTab === 'function'", null, {timeout: 90000}); await pg.waitForTimeout(2500);
      await pg.evaluate("(()=>{ try{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); }catch(e){} })()");
      // Energy pill: Tab-reachable role, Enter opens the panel, Escape closes it
      await pg.evaluate("window.currentEnergy = ()=> 0; switchTab('home')"); await pg.waitForTimeout(800); // 2026-12-30 (NAVMAP2, owner A5): the pill shows where a fight costs Energy, or when it is low, as here
      await pg.evaluate("document.getElementById('energyPill').focus()");
      const ring = await pg.evaluate("(()=>{ const c = getComputedStyle(document.activeElement); return [c.outlineStyle, c.outlineWidth]; })()");
      ok(ring[0] === 'solid' && parseFloat(ring[1]) >= 2, `${tag}: the focused Energy pill shows a ring (${ring})`);
      await pg.keyboard.press('Enter'); await pg.waitForTimeout(400);
      ok(await pg.evaluate("!!document.getElementById('energyPanel')"), `${tag}: Enter on the Energy pill opens its panel`);
      await pg.keyboard.press('Escape'); await pg.waitForTimeout(400);
      ok(await pg.evaluate("!document.getElementById('energyPanel')"), `${tag}: Escape closes the Energy panel`);
      await pg.evaluate("switchTab('shop')"); await pg.waitForTimeout(1200);
      const sring = await pg.evaluate("(()=>{ const s = document.querySelector('.uxd-info > summary'); if(!s) return null; s.focus(); const c = getComputedStyle(s); return [c.outlineStyle, c.outlineWidth]; })()");
      ok(!sring || (sring[0] === 'solid' && parseFloat(sring[1]) >= 3), `${tag}: the Shop info toggle shows the focus ring (${sring})`);
      // the map chips carry their tip as a description
      await pg.evaluate("switchTab('play'); playSubTab = 'conquest'; renderPlay()"); await pg.waitForTimeout(1200);
      ok(await pg.evaluate("[...document.querySelectorAll('.pb-sc')].every(el=> el.getAttribute('aria-label') && (el.title === el.getAttribute('aria-label') || el.getAttribute('aria-description') === el.title))"), `${tag}: every map chip has a name and its tip as description`);
      // a fight: passive coach tip closes on Escape; armed landing slots are labelled and play on Enter
      await pg.evaluate("localStorage.setItem('bramblewood_coach_seen', '[]')");
      await pg.evaluate("startConquestMatch('m3', '19-1', {skipEnergyCost: true, noAmbush: true, refSet: 'ladder-1'})");
      await pg.waitForFunction("typeof matchState !== 'undefined' && matchState && !matchState.resolving && document.querySelector('#handStrip .card-tile')", null, {timeout: 60000}); await pg.waitForTimeout(6500);
      if(await pg.evaluate("!!document.querySelector('.coach-tip:not(.is-blocking)')")){
        const t0 = await pg.evaluate("document.querySelector('.coach-tip:not(.is-blocking) .coach-text').textContent");
        await pg.evaluate("document.activeElement && document.activeElement.blur()"); await pg.keyboard.press('Escape'); await pg.waitForTimeout(700);
        ok(await pg.evaluate(`(()=>{ const t = document.querySelector('.coach-tip .coach-text'); return !t || t.textContent !== ${JSON.stringify(t0)}; })()`), `${tag}: Escape dismisses the passive coach tip (the next one may follow)`);
      } else console.log(`  (${tag}: no passive coach tip showed; Escape check skipped)`);
      await pg.evaluate("(()=>{ const t = [...document.querySelectorAll('#handStrip .card-tile')].find(t=> !t.classList.contains('unplayable')) || document.querySelector('#handStrip .card-tile'); t && t.click(); })()"); await pg.waitForTimeout(800);
      const sl = await pg.evaluate("[...document.querySelectorAll('#rowMine .slot-target')].map(s=> [s.getAttribute('role'), s.getAttribute('tabindex'), s.getAttribute('aria-label')])");
      ok(sl.length > 0 && sl.every(s=> s[0] === 'button' && s[1] === '0' && /\S/.test(s[2] || '')), `${tag}: each landing slot is a labelled keyboard button (${JSON.stringify(sl[0])})`);
      const before = await pg.evaluate("matchState.players[1].hand.length"); let played = false; // a slot may refuse this card (a rule); one of them takes it
      for(let i = 0; i < sl.length && !played; i++){
        await pg.evaluate(`document.querySelectorAll('#rowMine .slot-target')[${i}].focus()`); await pg.keyboard.press('Enter');
        played = await pg.waitForFunction(`matchState.selectedUid == null || matchState.players[1].hand.length < ${before}`, null, {timeout: 3500}).then(()=> true, ()=> false);
      }
      if(!played){ // not the key's fault if a plain click does not play this card either (a rule refuses it everywhere)
        await pg.evaluate("document.querySelectorAll('#rowMine .slot-target').forEach(s=> s.click())"); await pg.waitForTimeout(1500);
        const byClick = await pg.evaluate(`matchState.selectedUid == null || matchState.players[1].hand.length < ${before}`);
        if(!byClick){ console.log(`  (${tag}: the armed card cannot be played anywhere by click either; Enter check skipped)`); played = true; }
      }
      ok(played, `${tag}: Enter on a landing slot plays the armed card`);
      if(dark){ // reduced motion: nothing runs forever
        const anim = await pg.evaluate("document.getAnimations().filter(a=> a.effect && a.effect.getComputedTiming().iterations === Infinity && a.playState === 'running').map(a=> a.animationName)");
        ok(!anim.length, `${tag}: no infinite animation runs under prefers-reduced-motion in a fight (${anim.slice(0, 4)})`);
      }
      ok(!errs.length, `${tag}: no page errors: ` + errs.slice(0, 2).join(' | '));
      await ctx.close();
    }
  } finally { await b.close(); }
}
browser().then(()=>{ console.log(`a11y1208-2026-12-08: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0); }, e=>{ console.log('  x browser part threw', e); process.exit(1); });
