#!/usr/bin/env node
// 2026-12-07 (package UXD): the non-fight screens at 390 px, light and dark (docs/design/uxd-2026-12-07.md): Shop leads with the packs and a one-line explainer,
// Forge toolbar chips one size and Cobble's bubble clear of the intro, no Camp gap, one level on the Profile, the open sub-nav tab in view, a compact map title.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..'); const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const tpl = rd('arena_template.html');
ok(/\/\* UXD:BEGIN[\s\S]*\/\* UXD:END \*\//.test(tpl) && tpl.indexOf('/* UXD:END */') < tpl.indexOf('/* UX1207:BEGIN'), 'UXD block sits before the UX1207 block');
ok(/uxd-2026-12-07\.js/.test(rd('tests/run-all.sh')) && /^## [0-9-]+ Package UXD /m.test(rd('docs/CHANGELOG.md')) && fs.existsSync(path.join(ROOT, 'docs/design/uxd-2026-12-07.md')), 'run-all.sh line, CHANGELOG entry, audit doc');
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','low');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const R = s=> `(()=>{ const e = document.querySelector(${JSON.stringify(s)}); if(!e) return null; const r = e.getBoundingClientRect(); return {t: r.top, b: r.bottom, l: r.left, r: r.right, h: r.height, w: r.width}; })()`;
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  try{
    for(const scheme of ['light', 'dark']){
      const pg = await b.newPage({viewport: {width: 390, height: 844}, colorScheme: scheme}); pg.on('pageerror', e=> errs.push(String(e)));
      await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`); await pg.waitForFunction(()=> typeof switchTab === 'function', null, {timeout: 120000});
      await pg.evaluate(()=>{ window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; try{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); }catch(e){} }); await pg.waitForTimeout(2000);
      const go = async js=>{ await pg.evaluate(`(async()=>{ ${js} })()`); await pg.waitForTimeout(1500); }, tag = `[390 ${scheme}] `;
      await go("shopMode='normal'; switchTab('shop')");
      let r = await pg.evaluate(R('.shop-pack-grid')); ok(r && r.t < 520, tag + 'shop: packs start above 520 px (' + (r && r.t) + ')');
      ok(await pg.evaluate("document.querySelector('.uxd-info') && !document.querySelector('.uxd-info').open && !document.querySelector('.uxd-info > .panel-sub').checkVisibility({contentVisibilityAuto: true})"), tag + 'shop: the long explainer is folded behind the info toggle');
      await go("codexSubTab='forge'; switchTab('codex'); playDialogue && playDialogue('forge_cobble_intro')"); await pg.waitForTimeout(1200);
      const f = await pg.evaluate(`(()=>{ const q = s=>{ const e = document.querySelector(s); if(!e) return null; const r = e.getBoundingClientRect(); return {t: r.top, b: r.bottom, h: r.height}; };
        return {hero: q('.forge-modes'), dock: q('.dialogue-dock .dlg-line'), chip: q('.forge-toolbar .forge-chip'), icon: q('.forge-toolbar .ib-btn')}; })()`);
      ok(f.hero && (!f.dock || f.dock.t >= f.hero.b || f.dock.b <= f.hero.t), tag + 'forge: Cobble does not cover the tabs');
      ok(f.chip && f.icon && Math.abs(f.chip.h - f.icon.h) <= 1, tag + 'forge: filter chips and icon buttons are one height (' + JSON.stringify([f.chip && f.chip.h, f.icon && f.icon.h]) + ')'); /* 2026-12-25 (UISWARM1-FORGE): sort and extras moved behind the icon bar */
      await go("switchTab('deck')"); r = await pg.evaluate(R('#view-deck .dl-page, #view-deck .panel')); /* 2026-12-23 (TESTFIX1223): DECK2's deck list is .dl-page, no longer a .panel */ ok(r && r.t < 260, tag + 'camp: My Decks starts below the bar without a gap (' + (r && r.t) + ')');
      await go("switchTab('profile')"); ok(await pg.evaluate("![...document.querySelectorAll('.pf-tile .pf-tile-k')].some(e=> /Player level/.test(e.textContent)) && document.body.innerText.match(/Level 1/g).length === 1"), tag + 'profile: the level shows once');
      await go("switchTab('stomp')"); ok(await pg.evaluate(`(()=>{ const row = document.querySelector('.pb-shortcuts'), c = row && row.querySelector('.pb-sc.is-here'); if(!c) return false; const a = row.getBoundingClientRect(), r = c.getBoundingClientRect(); return r.left >= a.left - 1 && r.right <= a.right + 1; })()`), tag + 'camp: the open sub-nav tab is scrolled into view');
      ok(await pg.evaluate("getComputedStyle(document.querySelector('.pb-shortcuts')).scrollSnapType.startsWith('x')"), tag + 'sub-nav rows scroll-snap');
      await go("playSubTab='conquest'; switchTab('play')"); r = await pg.evaluate(R('#cqMapPill')); ok(r && r.h <= 60, tag + 'map: the title card is one chip line (' + (r && r.h) + ' px)'); // 2026-12-25 (BATCHFIX2): MAPUI1 put the map's name in the top bar as #cqMapPill
      r = await pg.evaluate(R('#cqMapPill')); ok(r && r.h >= 39.5, tag + 'map: the title chip is a 40 px target');
      await pg.close();
    }
  } finally { await b.close(); srv.close(); }
  ok(!errs.length, 'no page errors: ' + errs.slice(0, 2).join(' | '));
  console.log(fail ? `uxd: ${fail} of ${n} failed` : `uxd: all ${n} checks passed`); process.exit(fail ? 1 : 0);
})();
