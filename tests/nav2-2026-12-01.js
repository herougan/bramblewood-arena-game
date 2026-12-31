#!/usr/bin/env node
// 2026-12-01 (package NAV2 + MOBILE3, owner NAV2-1..3 "a"): the navigation and touch pass.
//   safe areas (viewport-fit=cover, env() padding on the bar), 44 px tap targets on the bar and every sub-nav at 390 px, no nav hover rule outside
//   @media (hover:hover), one sub-nav look (track, active fill) on Play, Camp / Forge, Codex, Arena and the deck's inner modes, labels on the phone
//   sub-nav with an edge fade when it scrolls, the plaque on wide screens only (the page name in the bar on a phone), iPad two-column Home and
//   Codex Browse at 820 and 1180, the portrait iPad fight keeps Pass on screen.
// Static checks always run; the browser part runs when index.html and Chromium are there.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
const tpl = rd('arena_template.html'), app = rd('arena_app.js');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };

// ---- static
ok(/<meta name="viewport" content="[^"]*viewport-fit=cover/.test(tpl), 'the viewport meta has viewport-fit=cover');
const nav2 = (tpl.match(/\/\* NAV2:BEGIN[\s\S]*?NAV2:END \*\//) || [''])[0];
ok(nav2.length > 2000, 'the NAV2 block is in the template');
ok(/\.topbar-wrap\{padding-top:env\(safe-area-inset-top/.test(nav2) && /padding-left:max\(18px, env\(safe-area-inset-left/.test(nav2), 'the bar pads for the notch (safe-area top / left / right)');
ok(/\.topbar::before\{[^}]*var\(--surface\)/.test(nav2) && !/backdrop-filter/.test(nav2), 'the bar backing is a token pseudo layer, no blur (the bar is never the containing block of the fixed Settings sheet; a blur re-renders under every curtain frame)');
ok(/function nav2Sync\(\)/.test(app) && /forEach\(syncSubtabsFade\)/.test(app), 'every sub-nav row gets the one edge-fade helper (syncSubtabsFade)');
ok(/class="nav2-rail"/.test(app), 'the Codex Browse filters sit in a rail');
{ const stray = [];
  for(const q of nav2.match(/@media[^{]*(?=\{)/g) || []) for(const m of q.matchAll(/(max|min)-width:\s*(\d+)px/g)) if(!['max560', 'min561', 'max899', 'min900', 'max1199'].includes(m[1] + m[2])) stray.push(m[0]);
  ok(!stray.length, 'NAV2 media queries keep the two breakpoints (560 / 900): stray ' + stray.join(', ')); }

// ---- browser
async function browser(){
  let pw; try{ pw = require('playwright'); }catch(e){ console.log('  (browser part skipped: no playwright)'); return; }
  const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  if(!fs.existsSync(EXE) || !fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  (browser part skipped: no Chromium or index.html)'); return; }
  ok(/viewport-fit=cover/.test(rd('index.html').slice(0, 4000)), 'the built page carries viewport-fit=cover');
  const URL = 'file://' + path.join(ROOT, 'index.html');
  // 2026-12-31 (VILLAGE2): the menu this test reads is Settings > Main menu > List now; the village has tests/village2-2026-12-31.js
  const INIT = "localStorage.setItem('bramblewood_main_menu','list'); localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_world_open_v1','1'); sessionStorage.setItem('bramblewood_seen_splash','1');";
  const b = await pw.chromium.launch({executablePath: EXE}), errs = [];
  const open = async (w, h, touch)=>{ const ctx = await b.newContext({viewport: {width: w, height: h}, hasTouch: !!touch, isMobile: !!touch && w < 700}), pg = await ctx.newPage();
    pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(INIT); await pg.goto(URL, {waitUntil: 'domcontentloaded', timeout: 120000}); await pg.waitForTimeout(2200);
    await pg.evaluate("FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); 1"); return {ctx, pg}; };
  const VIS = "const vis = e=>{ if(!e) return false; const cs = getComputedStyle(e), r = e.getBoundingClientRect(); return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.height > 0; };";
  const NAVBTN = ".topbar .pb-back, .topbar .pb-sc, #brandHomeBtn, #ui14MapNavBtn, #settingsBtn, #energyPill, #accountChip, .play-subtabs .tab-btn, .codex-sub-tabs > .btn, .pl2-arena-tabs .tab-btn";
  const SUBNAV = ".page-back-bar .pb-shortcuts, .play-subtabs, .codex-sub-tabs, .pl2-arena-tabs";
  try{
    // the phone: 44 px targets, one look, labels, the fade, the title instead of the plaque
    { const {ctx, pg} = await open(390, 844, true);
      const PAGES = [['home', "homeGo('home')"], ['codex', "homeGo('codex','brambles')"], ['camp', "homeGo('deck')"], ['forge', "codexSubTab='forge'; switchTab('codex')"],
        ['map', "playSubTab='conquest'; switchTab('play')"], ['arena', "homeGo('play','arena')"], ['shop', "switchTab('shop')"]];
      const looks = [];
      for(const [name, js] of PAGES){
        await pg.evaluate(`(()=>{ ${js}; })()`); await pg.waitForTimeout(700);
        await pg.evaluate('new Promise(r=> requestAnimationFrame(()=> requestAnimationFrame(()=> requestAnimationFrame(r))))');
        const r = await pg.evaluate(`(()=>{ ${VIS}
          const small = [...document.querySelectorAll('${NAVBTN}')].filter(vis).map(e=>{ const r = e.getBoundingClientRect(); return {id: e.id || e.className.split(' ')[0] + ':' + (e.textContent || '').trim().slice(0, 12), w: Math.round(r.width), h: Math.round(r.height)}; }).filter(x=> x.w < 44 || x.h < 44);
          const navs = [...document.querySelectorAll('${SUBNAV}')].filter(vis).map(e=>{ const cs = getComputedStyle(e); const act = e.querySelector('.is-here, .active, .primary, [aria-selected="true"]'); const idle = [...e.children].find(c=> c !== act && /BUTTON/.test(c.tagName));
            return {cls: e.className.split(' ')[0], bg: cs.backgroundColor, rad: cs.borderRadius, act: act ? getComputedStyle(act).backgroundColor : null, idle: idle ? getComputedStyle(idle).backgroundColor : null, over: e.scrollWidth > e.clientWidth + 2, fade: e.classList.contains('fade-r') || e.classList.contains('fade-l')}; });
          /* 2026-12-18 (TESTFIX1218B): layout A shows the name on the current shortcut only; the others are icons with the full name in aria-label */ const labels = [...document.querySelectorAll('.topbar .pb-sc')].filter(e=> vis(e) && e.getAttribute('aria-label') && (!e.classList.contains('is-here') || vis(e.querySelector('b')))).length, sc = [...document.querySelectorAll('.topbar .pb-sc')].filter(vis).length;
          const t = document.getElementById('pbTitle'), v = document.getElementById('view-' + currentTab);
          const plaque = v ? getComputedStyle(v, '::after').content : 'none';
          const right = Math.max(...[...document.querySelectorAll('.topbar > *, .topbar .page-back-bar > *')].filter(vis).map(e=> e.getBoundingClientRect().right));
          return {small, navs, labels, sc, title: t && vis(t) ? t.textContent : (document.querySelector('#nav4Tier1 .is-here') || {}).title || '' /* 2026-12-06 (NAV4): on a phone the name is the highlighted Tier 1 button's */, plaque, right, accent: getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()}; })()`);
        ok(!r.small.length, `390 ${name}: every bar and sub-nav control is at least 44 x 44 px (${JSON.stringify(r.small)})`);
        ok(r.labels === r.sc, `390 ${name}: the bar's page buttons carry their labels (${r.labels} of ${r.sc})`);
        ok(r.right <= 390, `390 ${name}: nothing in the bar runs off the right edge (${Math.round(r.right)})`);
        r.navs.forEach(x=>{ looks.push(Object.assign({page: name}, x)); if(x.over) ok(x.fade, `390 ${name}: the ${x.cls} row scrolls, so its edge fades`); });
        if(['codex', 'shop'].includes(name)) ok(r.title.length > 1 && r.plaque === 'none' || name === 'shop', `390 ${name}: the page name is in the bar ("${r.title}") and the plaque is off (${r.plaque})`);
        // 2026-12-04 (NAV3): every page shows its title in the bar now (the Camp too)
      }
      const tracks = looks.filter(x=> x.cls !== 'pb-shortcuts') /* 2026-12-18 (TESTFIX1218B): layout A's shortcut row is bare, part of the bar, no track */, bgs = [...new Set(tracks.map(x=> x.bg))], rads = [...new Set(tracks.map(x=> x.rad))], acts = [...new Set(looks.filter(x=> x.act).map(x=> x.act))], idles = [...new Set(looks.filter(x=> x.idle).map(x=> x.idle))];
      ok(looks.length >= 5 && new Set(looks.map(x=> x.cls)).size >= 3, /* 2026-12-06 (NAV4): the Road's bottom row and the Shop's tabs joined the bar's row: 3 looks left */  `390: the sub-navs seen (${[...new Set(looks.map(x=> x.cls))]})`);
      ok(bgs.length === 1 && rads.length === 1, `390: one sub-nav track look (backgrounds ${bgs}, radii ${rads})`);
      ok(acts.length === 1 && idles.length === 1 && idles[0] === 'rgba(0, 0, 0, 0)', `390: one active fill and clear idle buttons (active ${acts}, idle ${idles})`);
      // the Home on a phone is one column
      await pg.evaluate("homeGo('home'); 1"); await pg.waitForTimeout(500);
      // 2026-12-23 (NAV5): layout A's Home is the main menu: the tray became the destination buttons
      ok(await pg.evaluate("(()=>{ const g = document.querySelector('.n5-explore').getBoundingClientRect(), n = document.querySelector('.n5-dest').getBoundingClientRect(); return n.top >= g.bottom - 1; })()"), '390 Home: the destinations sit under Exploration');
      // Settings is a bottom sheet
      await pg.click('#nav3Avatar'); await pg.click('#nav3Menu [data-i="2"]') /* 2026-12-18 (TESTFIX1218B): layout A opens Settings from the avatar menu */; await pg.waitForTimeout(300);
      const s = await pg.evaluate("(()=>{ const r = document.getElementById('settingsPanel').getBoundingClientRect(); return {l: r.left, r: r.right, b: r.bottom}; })()");
      ok(s.l <= 1 && s.r >= 389 && Math.abs(s.b - 844) <= 1, `390 Settings: a bottom sheet across the screen (${JSON.stringify(s)})`);
      await ctx.close(); }
    // no nav hover rule outside @media (hover:hover): a tap never leaves a stuck hover look
    { const {ctx, pg} = await open(390, 844, true);
      const bad = await pg.evaluate(`(()=>{ const NAV = /\\.(tab-btn|pb-sc|pb-back|home-nav-btn|settings-btn|home-menu-btn|home-tile|home-note|codex-sub-tabs|pl2-arena-tabs|subnav)/, out = [];
        const walk = (rules, guarded)=>{ for(const r of rules){ if(r.cssRules && r.media){ walk(r.cssRules, guarded || /hover:\\s*hover/.test(r.conditionText || r.media.mediaText)); continue; } if(r.cssRules && !r.selectorText){ walk(r.cssRules, guarded); continue; }
          if(r.selectorText && /:hover/.test(r.selectorText) && !guarded){ const parts = r.selectorText.split(',').filter(p=> /:hover/.test(p) && NAV.test(p)); if(parts.length) out.push(parts.join(',').slice(0, 90)); } } };
        for(const sh of document.styleSheets){ try{ walk(sh.cssRules, false); }catch(e){} } return out; })()`);
      ok(!bad.length, `nav hover rules are inside @media (hover:hover) (${bad.length}: ${bad.slice(0, 6).join(' | ')})`);
      ok(await pg.evaluate("matchMedia('(hover: hover)').matches === false"), 'the touch context has no hover (the guard is live on phones)');
      await ctx.close(); }
    // iPad portrait and landscape: two columns on Home and the Codex's Browse; the plaque is back
    for(const [w, h] of [[820, 1180], [1180, 820]]){
      const {ctx, pg} = await open(w, h, true);
      await pg.evaluate("homeGo('home'); 1"); await pg.waitForTimeout(600);
      const r = await pg.evaluate("(()=>{ const g = document.getElementById('homeExploreBtn').getBoundingClientRect(), n = document.getElementById('homeAscendBtn').getBoundingClientRect(), t = document.querySelector('.n5-dest').getBoundingClientRect(); return {gr: g.right, nl: n.left, gt: g.top, nt: n.top, nb: t.bottom}; })()"); // 2026-12-24 (NAV6): the two boxes are the buttons
      ok(w < 900 ? r.nt > r.gt : r.nl >= r.gr && Math.abs(r.nt - r.gt) < 4, `${w}x${h} Home: Ascend ${w < 900 ? 'under' : 'beside'} Exploration (${JSON.stringify(r)})`);
      ok(r.nb <= h, `${w}x${h} Home: the destinations are above the fold (${Math.round(r.nb)} <= ${h})`);
      await pg.evaluate("homeGo('codex','browse'); 1"); await pg.waitForTimeout(900);
      const c = await pg.evaluate("(()=>{ const a = document.querySelector('#codexBody > .nav2-rail').getBoundingClientRect(), g = document.getElementById('codexGrid').getBoundingClientRect(); return {ar: a.right, gl: g.left, at: a.top, gt: g.top, gw: g.width, plaque: getComputedStyle(document.getElementById('view-codex'), '::after').content}; })()");
      ok(c.gl >= c.ar && Math.abs(c.gt - c.at) < 60 && c.gw > 380 /* 2026-12-18 (TESTFIX1218B): layout A's 92 px rail narrows the page at 820 */, `${w}x${h} Codex Browse: the filter rail left of the grid (${JSON.stringify(c)})`);
      ok(c.plaque !== 'none', `${w}x${h}: the Codex plaque shows on a wide screen`);
      await ctx.close();
    }
    // the fight on a portrait iPad: the hand has its own row and Pass stays on screen
    { const {ctx, pg} = await open(820, 1180, true);
      await pg.evaluate("(()=>{ try{ saveTutorial2Done(); saveTutorialDone(); skipTriggerLesson(); }catch(e){} window.deckSizeOkOrWarn = ()=> true; window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; forcedNextSeed = 777; switchTab('play'); startConquestMatch('m1', '0-2', {skipEnergyCost:true, noOpener:true}); })()");
      await pg.waitForTimeout(3000);
      const f = await pg.evaluate("(()=>{ const s = document.getElementById('skipZone'), hs = document.getElementById('handStrip'), dz = document.getElementById('dropDiscard'); const r = e=> e ? e.getBoundingClientRect() : null; return {skip: r(s) && r(s).right, hand: r(hs) && r(hs).top, row: r(dz) && r(dz).bottom, inMatch: !!matchState}; })()");
      ok(f.inMatch && f.skip && f.skip <= 820, `820x1180 fight: Pass is on screen (${JSON.stringify(f)})`);
      ok(f.hand >= f.row - 1, `820x1180 fight: the hand is its own row under the castle, deck and Graveyard (${JSON.stringify(f)})`);
      await ctx.close(); }
    ok(!errs.length, 'no page errors: ' + errs.slice(0, 3).join(' | '));
  } finally { await b.close(); }
}
browser().catch(e=>{ fail++; console.log('  x browser part threw:', e && e.message); }).then(()=>{
  console.log(`nav2: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0); });
