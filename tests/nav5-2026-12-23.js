#!/usr/bin/env node
// 2026-12-23 (package NAV5, owner 15:02): Home is the central main menu (no nav bar), every second-level page has the same nav bar, and no top bar strip.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','low');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const PAGES = {map: "playSubTab='conquest'; switchTab('play')", codex: "homeGo('codex')", camp: "homeGo('deck')", shop: "homeGo('shop')",
  arena: "homeGo('play','arena')", dungeons: "homeGo('play','dungeons')", profile: "switchTab('profile')"};
const DEST = ['codex', 'camp', 'shop', 'arena', 'dungeons']; // 2026-12-25 (UISWARM1-HOME, owner 10:38: the title logo is the way to the main menu); Map is the Exploration box, Profile / Settings are in the avatar menu
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html';
    fs.readFile(path.join(ROOT, p), (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(p)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  try{
    for(const [w, h] of [[390, 844], [1366, 768], [2560, 1300]]){
      const tag = `[${w}] `, pg = await b.newPage({viewport: {width: w, height: h}}); pg.on('pageerror', e=> errs.push(String(e)));
      await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`);
      await pg.waitForFunction(()=> typeof nav3Sync === 'function' && typeof switchTab === 'function', null, {timeout: 120000});
      await pg.evaluate(()=>{ window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; try{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); }catch(e){} });
      const go = async js=>{ await pg.evaluate(js); await pg.waitForTimeout(900); };
      // ---- the main menu
      await go("switchTab('home')");
      const m = await pg.evaluate(()=>{ const box = s=>{ const e = document.querySelector(s); if(!e || !e.getClientRects().length) return null; const r = e.getBoundingClientRect(); return {x: r.left, y: r.top, w: r.width, h: r.height, r: r.right}; };
        return {nav: box('#nav3Tabs'), explore: box('#homeExploreBtn'), ascend: box('.n5-ascend'), ascendBtn: box('#homeAscendBtn'), menu: box('.n5-menu'),
          dest: [...document.querySelectorAll('#view-home [data-n5]')].map(e=> [e.dataset.n5, e.getBoundingClientRect().height]), side: document.documentElement.scrollWidth - innerWidth}; });
      ok(!m.nav, tag + 'no nav bar on the main menu');
      ok(m.explore && m.ascend && m.ascendBtn, tag + 'Exploration and Ascend are on the menu'); // 2026-12-24 (NAV6): the boxes are the buttons, no Fight inside
      ok(JSON.stringify(m.dest.map(d=> d[0])) === JSON.stringify(DEST), tag + 'the 5 destinations: ' + m.dest.map(d=> d[0]));
      ok(m.dest.every(d=> d[1] >= 44), tag + 'destination buttons are 44 px or more');
      ok(m.menu && Math.abs(m.menu.x - (w - m.menu.r)) <= 8, tag + 'the menu is centred (' + (m.menu && [m.menu.x, w - m.menu.r].map(Math.round)) + ')');
      if(w > 768) ok(m.ascend.x >= m.explore.x + m.explore.w && m.explore.w > m.ascend.w, tag + 'Ascend sits beside the bigger Exploration panel');
      ok(m.side <= 0, tag + 'no sideways scroll');
      // ---- the floating controls: no strip, pills at the top right
      const top = async()=> pg.evaluate(()=>{ const wr = document.querySelector('.topbar-wrap'), s = getComputedStyle(wr), p = getComputedStyle(document.querySelector('.topbar'), '::before');
        const c = ['#energyPill', '#nav3Coins', '#nav3Avatar'].map(q=>{ const e = document.querySelector(q); if(!e || !e.getClientRects().length) return null; const r = e.getBoundingClientRect(); return [Math.round(r.right), Math.round(r.top), Math.round(r.height)]; });
        return {bg: s.backgroundColor, border: s.borderBottomWidth, shadow: s.boxShadow, before: p.display, c}; });
      const t = await top();
      ok(t.bg === 'rgba(0, 0, 0, 0)' && t.border === '0px' && t.shadow === 'none' && t.before === 'none', tag + 'no top bar strip (' + [t.bg, t.border, t.shadow, t.before] + ')');
      ok(t.c.every(Boolean) && w - t.c[2][0] <= 24 && t.c[2][1] <= 16, tag + 'energy, currency and avatar float at the top right (' + JSON.stringify(t.c) + ')');
      // ---- Ascend opens the roguelite
      await pg.click('#homeAscendBtn'); await pg.waitForTimeout(900);
      ok(await pg.evaluate(()=> currentTab === 'play' && playSubTab === 'expedition'), tag + 'Ascend opens the roguelite');
      // ---- every second-level page: one nav bar, the same box and items
      const sig = {}; const ctl = {};
      for(const [k, js] of Object.entries(PAGES)){ await go(js);
        sig[k] = await pg.evaluate(()=>{ const nav = document.getElementById('nav3Tabs'), R = e=>{ const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round).join(','); };
          return nav && nav.getClientRects().length ? JSON.stringify([R(nav), [...nav.children].filter(c=> c.getClientRects().length).map(c=> [c.dataset.n3, R(c), c.textContent.trim()])]) : 'hidden'; });
        ctl[k] = JSON.stringify((await top()).c.map(c=> c && c.slice(1))); }
      const ref = sig.codex, diff = Object.keys(sig).filter(k=> sig[k] !== ref);
      ok(ref !== 'hidden' && !diff.length, tag + 'the nav bar is identical on every page' + (diff.length ? ' (differs: ' + diff.map(k=> k + ' ' + sig[k].slice(0, 60)) + ' vs ' + ref.slice(0, 60) + ')' : ''));
      ok(new Set(Object.values(ctl)).size === 1, tag + 'the floating controls sit at one height on every page ' + JSON.stringify(ctl));
      const first = JSON.parse(ref === 'hidden' ? '["",[["",""]]]' : ref)[1][0];
      ok(!(await pg.evaluate(()=> !!document.querySelector('#nav3Tabs [data-n3="home"]'))) && first[0] === 'road', tag + 'no Main Menu entry in the nav (' + first + ')');
      // ---- from a page, the Main menu entry goes back
      await go("homeGo('deck')"); await pg.focus('#brandHomeBtn'); await pg.keyboard.press('Enter'); await pg.waitForTimeout(900);
      ok(await pg.evaluate(()=> currentTab === 'home'), tag + 'the title logo returns, by keyboard');
      await go("homeGo('deck')");
      const lg = await pg.evaluate(()=>{ const e = document.getElementById('brandHomeBtn'), r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return {w: r.width, h: r.height, x: r.left, y: r.top, hit: !!t && e.contains(t), aria: e.getAttribute('aria-label')}; });
      ok(lg.w >= 44 && lg.h >= 44 && lg.x >= 0 && lg.y >= 0 && lg.hit && /Main menu/i.test(lg.aria), tag + 'the logo is on screen, 44 px, on top, labelled ' + JSON.stringify(lg));
      ok(await pg.evaluate(()=> [...document.querySelectorAll('.pb-shortcuts .pb-sc b')].every(b=> b.getClientRects().length)), tag + 'every sub-tab is named (CRIT2-10)');
      await go("switchTab('home')");
      await pg.click('#view-home [data-n5="shop"]'); await pg.waitForTimeout(1500);
      ok(await pg.evaluate(()=> currentTab === 'shop'), tag + 'a menu button opens its page');
      await pg.close();
    }
    // ---- 2026-12-23 (POLISH1223): on every page the bar's pills start where the page's content does
    const TITLE = ["homeGo('codex')", "homeGo('deck')", "switchTab('nest')", "homeGo('shop')", "switchTab('market')", "switchTab('trail')", "switchTab('profile')", "switchTab('achievements')", "switchTab('inventory')",
      "switchTab('friends')", "switchTab('ranking')", "switchTab('guild')", "playSubTab='conquest'; switchTab('play')"].concat(['arena', 'practice', 'sandbox', 'raid', 'dungeons', 'expedition'].map(s=> `homeGo('play','${s}')`));
    for(const [w, h] of [[900, 800], [1366, 768], [2560, 1300]]){
      const pg = await b.newPage({viewport: {width: w, height: h}}); pg.on('pageerror', e=> errs.push(String(e)));
      await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`);
      await pg.waitForFunction(()=> typeof nav3Sync === 'function' && typeof switchTab === 'function', null, {timeout: 120000});
      await pg.evaluate(()=>{ window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; adminModeEnabled = true; FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); });
      const off = []; let measured = 0;
      for(const js of TITLE){
        await pg.evaluate(js); await pg.waitForTimeout(900);
        const r = await pg.evaluate(()=>{ const q = s=> document.querySelector(s), L = e=> e.getBoundingClientRect().left, P = e=> L(e) + parseFloat(getComputedStyle(e).paddingLeft);
          const own = {codex: '#view-codex', achievements: '#view-achievements', friends: '#view-friends', trail: '.tr-page', inventory: '.inv-page', profile: '.pf'}[currentTab];
          const x = currentTab === 'play' ? (playSubTab === 'expedition' ? L(q('.ex')) : playSubTab === 'conquest' ? L(q('#playSubBody')) + 18 /* the map's panels */ : P(q('#playSubBody')))
            : own ? L(q(own)) : P(q('#appWrap .content-wrap'));
          const row = [...document.querySelectorAll('.topbar .pb-shortcuts, #view-play .play-subtabs')].find(e=> e.getClientRects().length && e.getBoundingClientRect().top < 120); // 2026-12-24 (NAV6): the page chip is gone on PC; the pill row under it keeps the line-up
          return {at: currentTab === 'play' ? playSubTab : currentTab, title: row ? L(row) : null, x}; });
        if(r.title !== null) measured++;
        if(r.title !== null && !(Math.abs(r.title - r.x) <= 2)) off.push(r.at + ' ' + Math.round(r.title) + ' vs ' + Math.round(r.x));
      }
      console.log(`     [${w}] pill rows measured: ${measured} of ${TITLE.length}`);
      ok(!off.length && measured >= 16, `[${w}] the pill row lines up with the content on the ${measured} pages that have one (${off.join(', ')})`);
      await pg.close();
    }
    // ---- POLISH1223: the closed Ascend and locked places say so; "Main Menu" is layout A's word
    { const pg = await b.newPage({viewport: {width: 1366, height: 768}}); pg.on('pageerror', e=> errs.push(String(e)));
      await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`);
      await pg.waitForFunction(()=> typeof nav3Sync === 'function' && typeof switchTab === 'function', null, {timeout: 120000});
      await pg.evaluate(()=>{ window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; unlockFeature('deck') /* 2026-12-24 (E2E-RPG-1): the Camp is locked until its spot opens it; this save opens it, the open example */; const open = tabOpen; window.tabOpen = k=> k !== 'codex' && open(k); window.expeditionOpen = ()=> false; switchTab('home'); renderHome(); });
      const lk = await pg.evaluate(()=>{ const a = document.getElementById('homeAscendBtn'), c = document.querySelector('#view-home [data-n5="codex"]');
        return {cls: a.classList.contains('is-locked'), aria: a.getAttribute('aria-disabled'), cta: a.textContent + [...a.querySelectorAll('img')].map(i=> i.alt).join(''), codex: c.getAttribute('aria-disabled'), camp: document.querySelector('#view-home [data-n5="camp"]').hasAttribute('aria-disabled')}; });
      ok(lk.cls && lk.aria === 'true' && /🔒/.test(lk.cta), 'a closed Ascend shows a lock ' + JSON.stringify(lk));
      ok(lk.codex === 'true' && !lk.camp, 'a locked place has aria-disabled, an open one not');
      await pg.click('#homeAscendBtn', {force: true}); await pg.click('#view-home [data-n5="codex"]', {force: true}); await pg.waitForTimeout(600);
      ok(await pg.evaluate(()=> currentTab === 'home'), 'tapping a locked button stays on the menu');
      for(const L of ['B', 'C', 'A']){
        const got = await pg.evaluate(L=>{ nav3SetLayout(L); switchTab('nest'); nav3Sync(); return {items: document.querySelectorAll('#nav3Tabs [data-n3="home"], #homeNavBtn').length, logo: !!document.getElementById('brandHomeBtn').getClientRects().length}; }, L);
        ok(!got.items && got.logo, `layout ${L}: no Home item, the title logo is there ${JSON.stringify(got)}`); }
      await pg.close(); }
  }catch(e){ ok(false, 'threw: ' + (e && e.stack || e)); }
  ok(!errs.length, 'no page errors ' + errs.slice(0, 3).join(' | '));
  await b.close(); srv.close();
  console.log(fail ? `FAIL nav5: ${fail} of ${n} checks` : `ok nav5: ${n} checks`); process.exit(fail ? 1 : 0);
})();
