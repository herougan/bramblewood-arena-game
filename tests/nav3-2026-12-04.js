#!/usr/bin/env node
// 2026-12-04 (package NAV3): the three switchable layouts (Settings > Layout: A bottom tabs, B top bar, A is the default since UIUX1-A, C home tiles).
//   1. files: NAV3 blocks, the Settings select, the 6 TX keys in all 12 packs, default B
//   2. per layout at 390 px: every destination has a visible control, the bar is identical across pages, nothing overlaps or sits under 12 px,
//      the frame's own buttons reach their pages; a fight shows its actions (A and C: the bottom bar with a double-tap quit; B: the HUD row)
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };

const app = rd('arena_app.js'), tpl = rd('arena_template.html');
ok(/\/\/ NAV3:BEGIN[\s\S]*function nav3Layout\(\)[\s\S]*\/\/ NAV3:END/.test(app) && /\/\* NAV3:BEGIN[\s\S]*\/\* NAV3:END \*\//.test(tpl), 'NAV3 blocks in the game and the template');
ok(/id="layoutSelect"/.test(tpl) && /v === 'B' \|\| v === 'C' \? v : 'A'/.test(app), 'the Settings Layout select; A is the default (UIUX1-A)');
// 2026-12-18 (FIXB-TOOLS): ui.nav3-cards removed (unused since UIUX1-A)
{ const T = rd('bramblewood-texts.js'); const keys = [/* 2026-12-30 (NAVMAP2): no Road tab any more */ 'layout-a', 'layout-b', 'layout-c', 'quit-again'].map(k=> 'ui.nav3-' + k);
  ok(keys.every(k=> T.includes('"' + k + '"')), 'the 4 TX keys');
  const en = keys.map(k=> (T.match(new RegExp('"' + k + '": "([^"]*)"')) || [])[1]);
  const bad = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'].filter(c=>{ const p = JSON.parse(rd('lang/' + c + '.json')); return !en.every(e=> p[e]); });
  ok(!bad.length, 'every key translated in all 12 packs' + (bad.length ? ' (missing: ' + bad.join(',') + ')' : '')); }
// 2026-12-05 (CSSFIX1): the entry is looked for in the whole CHANGELOG; the first 4000 characters held it only until later packages' entries pushed it down
ok(/nav3-2026-12-04\.js/.test(rd('tests/run-all.sh')) && /^## [0-9-]+ Package NAV3 /m.test(rd('docs/CHANGELOG.md')), 'run-all.sh line and CHANGELOG entry');

function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg'};
// 2026-12-31 (VILLAGE2): the menu this test reads is Settings > Main menu > List now; the village has tests/village2-2026-12-31.js
const SKIP = L=> "localStorage.setItem('bramblewood_main_menu','list'); localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','low'); localStorage.setItem('bramblewood_layout','" + L + "');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const vis = sel=> `(()=>{ const e = document.querySelector(${JSON.stringify(sel)}); if(!e) return false; const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 4 && r.height > 4 && s.visibility !== 'hidden' && s.display !== 'none' && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight; })()`;
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  const open = async(L, w)=>{ const pg = await b.newPage({viewport: {width: w || 390, height: 844}}); pg.on('pageerror', e=> errs.push(String(e)));
    await pg.addInitScript(SKIP(L)); await pg.goto(`http://127.0.0.1:${port}/`); await pg.waitForFunction(()=> typeof nav3Sync === 'function' && typeof switchTab === 'function', null, {timeout: 120000});
    await pg.evaluate(()=>{ window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; try{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); }catch(e){} nav3Sync(); }); await pg.waitForTimeout(500); return pg; };
  const go = async(pg, js)=>{ await pg.evaluate(js); await pg.waitForTimeout(700); };
  try{
    for(const L of ['A', 'B', 'C']){
      const pg = await open(L); const tag = `[${L}] `;
      ok(await pg.evaluate(()=> document.documentElement.dataset.layout) === L, tag + 'the saved layout is on');
      // ---- destinations: a visible control on Home (tiles and notes) or in the frame
      await go(pg, "switchTab('home')");
      const home = {};
      const at = (n5, old)=> L === 'A' ? `[data-n5="${n5}"]` : old; // 2026-12-23 (NAV5): layout A's Home is the main menu
      for(const [k, sel] of Object.entries({play: L === 'A' ? '#homeExploreBtn' : '#homeFightBtn' /* 2026-12-24 (NAV6): A's box is the button */, arena: at('arena', '#homeArenaBtn'), raid: at('dungeons', '#homeRaidBtn'), camp: at('camp', '[data-hometab="deck"]'), shop: at('shop', '[data-hometab="shop"]'), codex: at('codex', '[data-hometab="codex"]')})){ // 2026-12-18 (UIUX1-C): Play is the sheet's Fight; Profile and Achievements are in the More sheet
        // a tile below the fold is still reachable by scrolling: only its existence and display are asked
        home[k] = await pg.evaluate(`(()=>{ const e = document.querySelector(${JSON.stringify(sel)}); return !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 4; })()`); }
      ok(Object.values(home).every(Boolean), tag + 'Home reaches Fight, Arena, Raid, Camp, Shop, Codex ' + JSON.stringify(home));
      ok(await pg.evaluate(vis('#settingsBtn')) || L === 'A', tag + 'Settings button in the bar');
      if(L === 'A'){
        await go(pg, "switchTab('codex')"); // 2026-12-23 (NAV5): the main menu has no nav bar; the tabs are checked on a page
        for(const k of ['road', 'camp', 'shop', 'more']) ok(await pg.evaluate(vis(`#nav3Tabs [data-n3="${k}"]`)), tag + 'tab ' + k + ' visible');
        const h = await pg.evaluate(()=> { const r = document.getElementById('nav3Tabs').getBoundingClientRect(); return Math.round(innerHeight - r.top); });
        ok(h >= 50 && h <= 100, tag + 'tab bar 50 px plus the safe area (' + h + ')'); // 2026-12-23 (ACHV2, owner: "very slightly smaller"): was 56
        ok(await pg.evaluate(()=> getComputedStyle(document.querySelector('.topbar-wrap')).backgroundColor) === 'rgba(0, 0, 0, 0)', tag + 'no top bar strip (NAV5)');
        // the avatar menu: Profile, Wardrobe, Settings
        await pg.click('#nav3Avatar'); const mi = await pg.evaluate(()=> [...document.querySelectorAll('#nav3Menu [data-i]')].map(x=> x.textContent.trim()));
        ok(mi.length >= 3, tag + 'avatar menu has Profile, Wardrobe, Settings (' + mi.join('|') + ')');
        await pg.click('#nav3Menu [data-i="0"]'); await pg.waitForTimeout(600); ok(await pg.evaluate(()=> currentTab) === 'profile', tag + 'avatar menu: Profile');
        await pg.click('#nav3Avatar'); await pg.click('#nav3Menu [data-i="1"]'); await pg.waitForTimeout(600); ok(await pg.evaluate(()=>{ const o = document.getElementById('cos2Overlay'); return !!o && !o.hidden; }), tag + 'avatar menu: Wardrobe opens');
        await pg.evaluate(()=>{ try{ cos2CloseWardrobe(); }catch(e){} });
        await pg.click('#nav3Avatar'); await pg.click('#nav3Menu [data-i="2"]'); await pg.waitForTimeout(400); ok(await pg.evaluate(()=> !document.getElementById('settingsPanel').hidden), tag + 'avatar menu: Settings opens');
        await pg.evaluate(()=> document.getElementById('settingsBtn').click());
        const seq = [['road', "currentTab === 'play' && playSubTab === 'conquest'"], ['camp', "currentTab === 'deck'"], ['shop', "currentTab === 'shop'"], ['home', "currentTab === 'home'"]]; // 2026-12-25 (UISWARM1-HOME, owner 10:38: the title logo is the way to the main menu)
        for(const [k, cond] of seq){ await pg.click(k === 'home' ? '#brandHomeBtn' : `#nav3Tabs [data-n3="${k}"]`); await pg.waitForTimeout(900); ok(await pg.evaluate(cond), tag + 'tab ' + k + ' goes there'); if(k !== 'home') /* 2026-12-25 (TESTDEBT8): no Home tab in any nav (CHANGELOG UISWARM1-HOME, owner 10:38); the logo goes there */ ok(await pg.evaluate(`document.querySelector('#nav3Tabs [data-n3="${k}"]').classList.contains('is-here')`), tag + 'tab ' + k + ' is raised there'); }
      } else {
        for(const id of ['energyPill', 'accountChip']) ok(await pg.evaluate(vis('#' + id)), tag + id + ' in the bar');
      }
      // ---- the Map and its buttons
      await go(pg, "playSubTab = 'conquest'; switchTab('play')");
      // 2026-12-30 (NAVMAP2, owner A4): the Trek is an icon at the top right, no row of tabs. 2026-12-06 (NAV4): Arena and Dungeons are Main Menu pages, the Forge is a Camp Grounds page
      const mp = await pg.evaluate(()=> ({trek: res4TrailOpen(), trekBtn: !!document.getElementById('nav3Trek').getClientRects().length}));
      ok(!mp.trek || mp.trekBtn, tag + 'Map: Trek reachable (' + JSON.stringify(mp) + ')');
      await go(pg, "switchTab('deck')"); ok(await pg.evaluate(()=> !tabOpen('forge') || !!document.querySelector('#pageBackBar [data-pbsc="forge"]')), tag + 'Camp Grounds holds Forge');
      await go(pg, "playSubTab = 'conquest'; switchTab('play')");
      if(L === 'C'){ await go(pg, "switchTab('home')"); ok(await pg.evaluate(()=> !!document.getElementById('homeForgeBtn') || !tabOpen('forge')), tag + 'Home tiles hold Forge'); }
      // ---- the bar is identical across pages (phone)
      const sig = async(js)=>{ await go(pg, js); return pg.evaluate(()=>{ const q = s=>{ const e = document.querySelector(s); if(!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)].join(','); };
        return {wrap: (q('.topbar-wrap') || '').split(',').slice(0, 3).join(','), /* the row of a page's own buttons under the bar may add height */ energy: document.documentElement.dataset.layout === 'A' ? 'n/a' /* 2026-12-30 (NAVMAP2, owner A5): only where a fight costs some */ : q('#energyPill'), avatar: q(document.documentElement.dataset.layout === 'A' ? '#nav3Avatar' : '#accountChip'), settings: document.documentElement.dataset.layout === 'A' ? 'n/a' : q('#settingsBtn')}; }); };
      const pages = {home: "switchTab('home')", codex: "switchTab('codex')", shop: "switchTab('shop')", profile: "switchTab('profile')", deck: "switchTab('deck')", map: "playSubTab='conquest'; switchTab('play')"};
      const sigs = {}; for(const [k, js] of Object.entries(pages)) sigs[k] = await sig(js);
      const ref = JSON.stringify(sigs.codex); const diff = Object.entries(sigs).filter(([k, v])=> JSON.stringify(v) !== ref).map(([k])=> k);
      ok(!diff.length, tag + 'the bar (position of wrap, energy, avatar, settings) is the same on every page' + (diff.length ? ' (differs: ' + diff.join(',') + ' ' + JSON.stringify(sigs) + ')' : ''));
      // ---- nothing overlaps at 390; frame text 12 px or more
      for(const [k, js] of Object.entries(pages)){ await go(pg, js);
        const r = await pg.evaluate(()=>{ const items = [...document.querySelectorAll('.topbar > *')].filter(e=>{ const s = getComputedStyle(e), r = e.getBoundingClientRect(); return s.display !== 'none' && s.display !== 'contents' && r.width > 2 && r.height > 2 && !e.classList.contains('pb-shortcuts') && !e.classList.contains('settings-wrap') && e.id !== 'dbPill'; });
          const rs = items.map(e=> [e.id || e.className, e.getBoundingClientRect()]); const hit = [];
          for(let i = 0; i < rs.length; i++) for(let j = i + 1; j < rs.length; j++){ const a = rs[i][1], c = rs[j][1]; if(a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1) hit.push(rs[i][0] + '/' + rs[j][0]); }
          const small = [...document.querySelectorAll('.topbar *, #nav3Tabs *')].filter(e=> e.children.length === 0 && e.textContent.trim() && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0 && parseFloat(getComputedStyle(e).fontSize) < (e.closest('.pb-sc') ? 11 : 12) /* 2026-12-25 (TESTDEBT8): the names under the sub-tab icons are 11 px (CHANGELOG UISWARM1-HOME CRIT2-10, BATCHFIX2) */ && !e.closest('.settings-panel, [hidden]')).map(e=> e.className || e.tagName);
          const tabs = document.getElementById('nav3Tabs'), tb = document.querySelector('.topbar-wrap').getBoundingClientRect(); let tabHit = false;
          if(tabs && getComputedStyle(tabs).display !== 'none'){ const t = tabs.getBoundingClientRect(); tabHit = t.top < tb.bottom; }
          return {hit, small, tabHit, sw: document.documentElement.scrollWidth}; });
        ok(!r.hit.length && !r.tabHit && r.sw <= 390, `${tag}${k}: bar items do not overlap, no horizontal scroll (${JSON.stringify(r)})`); ok(!r.small.length, `${tag}${k}: frame text at least 12 px, sub-tab names 11 (${r.small.join(',')})`); }
      // ---- back reaches Home from a sub-page (B, C)
      if(L !== 'A'){ await go(pg, "switchTab('home'); switchTab('codex')"); const back = L === 'C' ? '#nav3Back' : '#pageBackBtn'; ok(await pg.evaluate(vis(back)), tag + 'back button on a sub-page'); await pg.click(back); await pg.waitForTimeout(700); ok(await pg.evaluate(()=> currentTab) === 'home', tag + 'back goes Home'); }
      await pg.close();
    }
    // ---- a fight shows its actions
    for(const L of ['A', 'B', 'C']){
      const pg = await open(L); const tag = `[${L}] fight: `;
      await pg.evaluate(()=>{ playSubTab = 'arena'; switchTab('play'); startMatch('ai'); }); await pg.waitForTimeout(1500);
      await pg.evaluate(()=>{ [...document.querySelectorAll('button')].filter(x=> /Start the fight/.test(x.textContent)).forEach(x=> x.click()); }); await pg.waitForTimeout(2800);
      ok(await pg.evaluate(()=> !!matchState), tag + 'a match is running');
      if(L === 'B'){ for(const id of ['ffBtn', 'battleLogHudBtn']) ok(await pg.evaluate(vis('#' + id)), tag + id + ' in the HUD row'); ok(await pg.evaluate(vis('#quitMatchBtn')) || await pg.evaluate(vis('#trcMoreBtn')), tag + 'quit or the ⋯ menu in the HUD row'); }
      else {
        for(const id of ['n3fSpeed', 'n3fLog', 'n3fMore', 'n3fPass']) ok(await pg.evaluate(vis('#' + id)), tag + id + ' on the bottom bar');
        const fit = await pg.evaluate(()=>{ const bar = document.getElementById('nav3FightBar').getBoundingClientRect(), hs = document.getElementById('handStrip').getBoundingClientRect(); return {barTop: Math.round(bar.top), handBottom: Math.round(hs.bottom), h: Math.round(bar.height)}; });
        ok(fit.handBottom <= fit.barTop + 4, tag + 'the hand ends above the bar (' + JSON.stringify(fit) + ')');
        ok(await pg.evaluate(()=> getComputedStyle(document.getElementById('nav3Tabs')).display) === 'none', tag + 'no tab bar in a fight');
        await pg.click('#n3fMore'); ok(await pg.evaluate(()=> !!document.querySelector('#nav3Sheet [data-real="quitMatchBtn"]')), tag + '⋯ sheet lists Quit'); 
        await pg.click('#nav3Sheet [data-real="quitMatchBtn"]'); await pg.waitForTimeout(300); ok(await pg.evaluate(()=> !!matchState && !document.getElementById('nav3Sheet').hidden), tag + 'Quit needs a second tap');
      }
      await pg.close();
    }
    // ---- wide screens: A's rail (92 px from 768, 224 px from 1200), no horizontal scroll
    for(const [w, rail] of [[768, 92], [1024, 92], [1440, 224]]){
      const pg = await open('A', w); await go(pg, "switchTab('codex')");
      const r = await pg.evaluate(()=>{ const t = document.getElementById('nav3Tabs').getBoundingClientRect(), tb = document.querySelector('.topbar-wrap').getBoundingClientRect(); return {railW: Math.round(t.width), railLeft: Math.round(t.left), barLeft: Math.round(tb.left), sw: document.documentElement.scrollWidth, iw: innerWidth}; });
      ok(r.railW === rail && r.railLeft === 0 && r.barLeft === rail && r.sw <= r.iw, `[A] ${w}: left rail ${rail} px, the bar starts after it (${JSON.stringify(r)})`);
      await pg.close();
    }
  }catch(e){ ok(false, 'page run: ' + (e && e.stack || e)); }
  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); srv.close();
  console.log(`nav3: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
})();
