#!/usr/bin/env node
// 2026-12-06 (package NAV4): the nav map (docs/design/nav4-2026-12-06.md): every Tier 1 page reachable, one Tier 2 home per screen, the bar's title is the page's name, never three nav bars.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const app = rd('arena_app.js'), tpl = rd('arena_template.html');
ok(/\/\/ NAV4:BEGIN[\s\S]*function nav4Of[\s\S]*\/\/ NAV4:END/.test(app) && /\/\* NAV4:BEGIN[\s\S]*\/\* NAV4:END \*\//.test(tpl), 'NAV4 blocks in the game and the template');
{ const T = rd('bramblewood-texts.js'); const keys = ['main-menu', 'map', 'camp-grounds', 'shoppes', 'chest', 'test-lab', 'flea-market'].map(k=> 'ui.nav4-' + k);
  ok(keys.every(k=> T.includes('"' + k + '"')), 'the 7 TX keys');
  const en = keys.map(k=> (T.match(new RegExp('"' + k + '": "([^"]*)"')) || [])[1]);
  const bad = ['fr', 'de', 'es', 'it', 'pt', 'tl', 'ta', 'id', 'zh-Hans', 'zh-Hant', 'ja', 'ko'].filter(c=>{ const p = JSON.parse(rd('lang/' + c + '.json')); return !en.every(e=> p[e]); });
  ok(!bad.length, 'every key translated in all 12 packs' + (bad.length ? ' (missing: ' + bad.join(',') + ')' : '')); }
ok(/nav4-2026-12-06\.js/.test(rd('tests/run-all.sh')) && /^## [0-9-]+ Package NAV4 /m.test(rd('docs/CHANGELOG.md')), 'run-all.sh line and CHANGELOG entry');
const NAV_BARS = ['#pageBackBar .pb-shortcuts', '.codex-sub-tabs', '.play-subtabs', '.nav1-shop-tabs', '.community-tabs'];
const visJS = `(()=>{ const v = e=>{ const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 4 && r.height > 4 && s.display !== 'none' && s.visibility !== 'hidden'; }; return ${JSON.stringify(NAV_BARS)}.filter(q=> [...document.querySelectorAll(q)].some(v)).length; })()`;
// [Tier 1 key, title shown, JS that opens it]
const PAGES = [
  ['home', 'Main Menu', "switchTab('home')"], ['profile', 'Profile', "switchTab('profile')"], ['map', 'Map', "playSubTab='conquest'; switchTab('play')"],
  ['codex', 'Codex', "codexSubTab='browse'; switchTab('codex')"], ['camp', 'Camp Grounds', "switchTab('deck')"], ['shops', 'Shoppes', "shopMode='normal'; switchTab('shop')"],
  ['arena', 'Arena', "playSubTab='arena'; switchTab('play')"], ['dungeons', 'Dungeons', "playSubTab='raid'; switchTab('play')"]];
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg'};
const SKIP = L=> "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','low'); localStorage.setItem('bramblewood_layout','" + L + "');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const vis = sel=> `(()=>{ const e = document.querySelector(${JSON.stringify(sel)}); if(!e) return false; const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 4 && r.height > 4 && s.visibility !== 'hidden' && s.display !== 'none' && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight; })()`;
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  const open = async(L, w)=>{ const pg = await b.newPage({viewport: {width: w || 390, height: 844}}); pg.on('pageerror', e=> errs.push(String(e)));
    await pg.addInitScript(SKIP(L)); await pg.goto(`http://127.0.0.1:${port}/`); await pg.waitForFunction(()=> typeof nav4Of === 'function' && typeof switchTab === 'function', null, {timeout: 120000});
    await pg.evaluate(()=>{ window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; try{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); }catch(e){} }); await pg.waitForTimeout(500); return pg; };
  const go = async(pg, js)=>{ await pg.evaluate(js); await pg.waitForTimeout(700); };
  try{
    for(const w of [390, 1366]){
      const pg = await open('B', w), tag = `[${w}] `;
      for(const [k, title, js] of PAGES){
        await go(pg, js);
        // 2026-12-11 (TESTDEBT1): under a full run's load the page (a deferred screen group, LOAD2) can paint its title after the fixed 700 ms ("[1366] arena: ... (got )" at 05:34, passes alone): wait up to 10 s for it, the check below is unchanged
        await pg.waitForFunction(t=> { const e = document.getElementById('pbTitle'); return !!e && e.textContent === t; }, title, {timeout: 10000}).catch(()=>{});
        ok(await pg.evaluate(`nav4Of(currentTab)`) === k, tag + k + ': the page belongs to its Tier 1 page');
        const t = await pg.evaluate(()=> { const e = document.getElementById('pbTitle'); return e ? e.textContent : null; });
        ok(t === title, tag + k + ': the title reads ' + title + ' (got ' + t + ')');
        ok((w < 561 || await pg.evaluate(vis('#pbTitle'))) && await pg.evaluate(()=> (nav4Of(currentTab) === 'home' ? ['ui14MapNavBtn'] : ['brandHomeBtn', 'ui14MapNavBtn']).filter(id=> id === 'brandHomeBtn' || nav4Of(currentTab) !== 'home').every(id=> { const e = document.getElementById(id); return e && !e.hidden && getComputedStyle(e).display !== 'none'; })) && await pg.evaluate(vis('#settingsBtn')), tag + k + ': the same bar (title on a wide screen, Home, Map, Settings)');
        { // the Tier 1 row: every page, the current one highlighted, the others open their page
          const t1 = await pg.evaluate(()=>{ const nav = document.getElementById('nav4Tier1'); const here = [...nav.querySelectorAll('.is-here')].map(e=> e.id || e.dataset.t1); return {here, n: [...nav.children].filter(e=> !e.hidden && e.getBoundingClientRect().width > 0).length, sec: nav4Of(currentTab)}; });
          const want = {map: 'ui14MapNavBtn', dungeons: 'dungeonKeyBtnTop'}[k] || k;
          ok(k === 'profile' || k === 'home' /* 2026-12-25 (UISWARM1-HOME, owner 10:38: the title logo is the way to the main menu) */ ? t1.here.length === 0 : t1.here.length === 1 && t1.here[0] === want, tag + k + ': the Tier 1 row marks only this page (' + JSON.stringify(t1.here) + ')');
          ok(t1.n >= 6, tag + k + ': the Tier 1 row holds Map, Codex, Camp Grounds, Shoppes, Arena, Dungeons (' + t1.n + ')'); }
        ok(await pg.evaluate(visJS) <= 1, tag + k + ': the top bar plus at most one Tier 2 row');
      }
      // every Tier 1 button opens its page
      for(const [id, sec] of [['[data-t1=codex]', 'codex'], ['[data-t1=camp]', 'camp'], ['[data-t1=shops]', 'shops'], ['[data-t1=arena]', 'arena'], ['#dungeonKeyBtnTop', 'dungeons'], ['#ui14MapNavBtn', 'map']]){
        await go(pg, "switchTab('profile')"); await pg.evaluate(`document.querySelector(${JSON.stringify('#nav4Tier1 ' + id)}).click()`); await pg.waitForTimeout(1600);
        ok(await pg.evaluate(()=> nav4Of(currentTab)) === sec, tag + id + ' opens ' + sec); }
      // the Tier 2 rows: every screen has exactly one home and its button is marked
      const rows = await pg.evaluate(()=>{ const out = {}; for(const [sec, items] of Object.entries(NAV4_T2)) for(const it of items.filter(x=> { try{ return x.key !== 'inventory' /* a drawer, checked below */ && x.open(); }catch(e){ return false; } })){ try{ it.go(); }catch(e){ out[sec + '.' + it.key] = 'throws'; continue; }
        const here = Object.entries(NAV4_T2).flatMap(([s2, l])=> l.filter(x=> x.here(currentTab)).map(x=> s2 + '.' + x.key)); out[sec + '.' + it.key] = {sec: nav4Of(currentTab), here}; } return out; });
      for(const [k, v] of Object.entries(rows)){ const sec = k.split('.')[0]; ok(v !== 'throws' && v.sec === sec, tag + k + ' opens a page of its own Tier 1 page'); ok(v !== 'throws' && v.here.length === 1 && v.here[0] === k, tag + k + ' is the one Tier 2 button that is marked (' + JSON.stringify(v.here) + ')'); }
      // the Forge: drawn in the Codex view, titled and filed under the Camp Grounds
      await go(pg, "codexSubTab = 'forge'; switchTab('codex')");
      ok(await pg.evaluate(()=> nav4Of(currentTab) === 'camp' && document.getElementById('pbTitle').textContent === 'Camp Grounds'), tag + 'the Forge titled Camp Grounds, not Codex');
      ok(await pg.evaluate(visJS) <= 1, tag + 'the Forge: no second sub-nav');
      ok((await pg.evaluate(()=> [...document.querySelectorAll('#pageBackBar .pb-sc')].map(b=> b.getAttribute('aria-label')).join('|'))).includes('Chest') && !(await pg.evaluate(()=> document.getElementById('pageBackBar').textContent.includes('Inventory'))), tag + 'Inventory is Chest in the nav');
      // old routes still open the right pages
      await go(pg, "switchTab('deck'); switchTab('inventory')"); await pg.waitForTimeout(1200); ok(await pg.evaluate(()=> currentTab === 'deck' && !!document.querySelector('.inv-ov .inv-bag .inv-coins')), tag + 'the inventory route opens the Chest drawer over the page (UISWARM1)');
      ok(await pg.evaluate(()=>{ saveItems({counts:{draught:2}, day:'starter'}); renderInventory(); const p = document.querySelector('[data-inv="kit:draught"]'); if(!p) return false; p.click(); return document.querySelector('.inv-flap h3').textContent === ITEM_DEFS.draught.name && p.getAttribute('aria-pressed') === 'true'; }), tag + 'a tapped pouch opens its item window');
      await go(pg, "switchTab('shop'); shopMode='premium'; switchTab('shop')"); ok(await pg.evaluate(()=> currentTab === 'shop' && !!document.querySelector('#pageBackBar .pb-sc.is-here[data-pbsc="premium"]')), tag + 'Premium is marked in the Shoppes row');
      await pg.close();
    }
  }catch(e){ ok(false, 'threw ' + e.message); }
  ok(!errs.length, 'no page errors ' + errs.slice(0, 2).join(' | '));
  await b.close(); srv.close();
  console.log(`nav4: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
})();
