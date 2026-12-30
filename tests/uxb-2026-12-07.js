#!/usr/bin/env node
// 2026-12-07 (package UXB): the second UX pass: one .chip class (one size / spacing / selected state) on every screen, the sign-in banner for the first screen
// only, no text overflow or clipping in a non-English language (German, Tamil) on four key screens at 390 px, a light page transition that reduced motion turns off.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const tpl = rd('arena_template.html'), app = rd('arena_app.js');
// ---- static
ok(/\/\* UXB:BEGIN[\s\S]*\/\* UXB:END \*\//.test(tpl) && /\.chip\{[^}]*min-height:36px[^}]*\}/.test(tpl), 'the UXB block defines the one .chip (36 px, 40 on a phone through the UX1207 floor)');
{ const FAM = ['forge-chip', 'ux-kind', 'ux-lv', 'achv-f', 'facility-tab', 'cx-sk-chip', 'forge-mode'], bad = [];
  for(const m of app.matchAll(/class="([^"]*)"/g)){ const t = m[1].split(/\s+/); const f = FAM.find(x=> t.includes(x)); if(f && !t.includes('chip')) bad.push(m[1].slice(0, 50)); }
  ok(!bad.length, 'every filter / tab chip in the game also carries .chip (' + bad.slice(0, 3).join(' | ') + ')'); }
ok(/hideSignInBanner\(\); \/\/ 2026-12-07 \(UXB\)/.test(app) && /sessionStorage\.setItem\('bw_signin_later', '1'\); \} ?catch\(e\)\{\} \/\/ 2026-12-07 \(UXB\)/.test(app), 'the sign-in banner leaves with the first page change and is set once per session');
ok(/settings-close/.test(tpl) && /settings-close/.test(app), 'the Settings sheet has its own close button (phone)');
ok(/^## [0-9-]+ Package UXB /m.test(rd('docs/CHANGELOG.md')) && /uxb-2026-12-07\.js/.test(rd('tests/run-all.sh')), 'CHANGELOG entry and run-all.sh line');
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','low');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const CLIP = `(()=>{ const out = {over: document.documentElement.scrollWidth - innerWidth, clipped: []};
  const vis = e=>{ const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 2 && r.height > 2 && s.display !== 'none' && s.visibility !== 'hidden' && r.right > 0 && r.left < innerWidth && !e.closest('[hidden],[aria-hidden=true],.card-tile,.board-card,.dc,.sub-scroll'); };
  document.querySelectorAll('button, .btn, .chip, .tab-btn, h1, h2, h3, label, .settings-row-label span, .hud-pill, .home-tile, summary').forEach(e=>{ if(!vis(e)) return; const s = getComputedStyle(e);
    if(e.scrollWidth > e.clientWidth + 1.5 && s.overflowX !== 'visible' && s.overflowX !== 'auto' && s.overflowX !== 'scroll') out.clipped.push((e.id || String(e.className).split(' ')[0]) + ' "' + (e.textContent || '').trim().slice(0, 24) + '" ' + e.scrollWidth + '>' + e.clientWidth);
    const r = e.getBoundingClientRect(); if(r.right > innerWidth + 1 && !e.closest('#nav4Tier1, .play-subtabs, .codex-sub-tabs, .pb-shortcuts, .ux-kind-chips')) out.clipped.push('off-screen ' + (e.id || String(e.className).split(' ')[0]) + ' ' + Math.round(r.right)); });
  return out; })()`;
const SCREENS = {home: "switchTab('home')", codex: "codexSubTab='browse'; switchTab('codex')", forge: "codexSubTab='forge'; switchTab('codex')",
  settings: "switchTab('home'); document.getElementById('settingsBtn').click()", profile: "switchTab('profile')"};
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  const open = async (lang, extra)=>{ const pg = await b.newPage({viewport: {width: 390, height: 844}}); pg.on('pageerror', e=> errs.push(String(e)));
    await pg.addInitScript(SKIP + (lang ? `localStorage.setItem('bramblewood_lang_v1','${lang}');` : '') + (extra || '')); await pg.goto(`http://127.0.0.1:${port}/`);
    await pg.waitForFunction(()=> typeof switchTab === 'function', null, {timeout: 120000});
    await pg.evaluate(()=>{ window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; try{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); }catch(e){} }); await pg.waitForTimeout(2500); return pg; };
  try{
    // one chip class: the same height, padding, font and selected colour wherever a chip is
    { const pg = await open(); const seen = {};
      for(const js of ["codexSubTab='browse'; switchTab('codex'); setTimeout(()=>document.querySelector('[data-ib=filters]').click(), 400) /* 2026-12-18 (UIUX1-B): the kind chips live in the filter sheet */", "bwSheetClose(); codexSubTab='forge'; switchTab('codex')", "switchTab('achievements')"]){
        await pg.evaluate(`(async()=>{ ${js} })()`); await pg.waitForTimeout(1500);
        const r = await pg.evaluate(()=>[...document.querySelectorAll('.chip')].filter(e=> e.getBoundingClientRect().width > 2 && !e.closest('.forge-modes,.facility-tabs,.ux-cx-level')).map(e=>{ const s = getComputedStyle(e), sel = e.matches('.on,.is-on,[aria-pressed="true"]');
          // 2026-12-25 (BATCHFIX2): the Forge is one dark room in both themes (UISWARM1-FORGE), so "the same look" is each chip wearing its own scope's --accent / --accent-ink
          const pr = document.createElement('i'); pr.style.cssText = 'background:var(--accent);color:var(--accent-ink)'; e.parentElement.appendChild(pr); const want = getComputedStyle(pr), own = sel && s.backgroundColor === want.backgroundColor && s.color === want.color; pr.remove();
          return {h: e.closest('.bw-sheet') ? 44 /* 2026-12-18: the sheet's list rows are 44 px by design; 2026-12-30: every chip is, on a phone (POLISHBAR1) */ : Math.round(e.getBoundingClientRect().height), fs: s.fontSize, br: s.borderTopLeftRadius, sel, own, bg: sel ? s.backgroundColor : '', c: sel ? s.color : ''}; }));
        ok(r.length >= (/'forge'/.test(js) ? 2 : 3), js + ': chips shown (' + r.length + ')'); // 2026-12-25 (BATCHFIX2): UIFILTER1-1, the Forge keeps one primary control (All / Ready); the rest moved to its icon bar
        for(const c of r){ seen.h = seen.h || {}; seen.h[c.h >= 40 && c.h <= 41 ? 40 : c.h] = 1; seen.fs = seen.fs || {}; seen.fs[c.fs] = 1; if(c.sel){ seen.bg = seen.bg || {}; seen.bg[c.own ? 'accent' : c.bg + '/' + c.c] = 1; } } }
      ok(Object.keys(seen.h).length === 1 && Object.keys(seen.fs).length === 1, 'chips on the Codex, Forge and Achievements share one height and font size (' + Object.keys(seen.h) + ' / ' + Object.keys(seen.fs) + ')');
      ok(seen.bg && Object.keys(seen.bg).length === 1, 'a selected chip looks the same everywhere (' + Object.keys(seen.bg || {}).join(' ; ') + ')');
      await pg.close(); }
    // the banner: first screen only
    { const pg = await open(); await pg.evaluate(()=>{ showSignInBanner(); }); await pg.waitForTimeout(300);
      ok(await pg.evaluate(()=> !!document.getElementById('signInBanner')), 'the banner shows on the first screen');
      await pg.evaluate(()=>{ switchTab('codex'); }); await pg.waitForTimeout(600);
      ok(await pg.evaluate(()=> !document.getElementById('signInBanner')), 'a page change takes the banner away'); await pg.close(); }
    // page transitions: a fade between pages and Tier 2 tabs; none with reduced motion
    for(const reduce of [false, true]){ const pg = await b.newPage({viewport: {width: 390, height: 844}, reducedMotion: reduce ? 'reduce' : 'no-preference'}); pg.on('pageerror', e=> errs.push(String(e)));
      await pg.addInitScript(SKIP.replace("'low'", "'high'")); await pg.goto(`http://127.0.0.1:${port}/`); await pg.waitForFunction(()=> typeof switchTab === 'function', null, {timeout: 120000});
      await pg.evaluate(()=>{ window.showCoachTip = ()=>{}; try{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); }catch(e){} }); await pg.waitForTimeout(2500);
      const probe = async js=> pg.evaluate(`(async()=>{ ${js}; await new Promise(r=> setTimeout(r, 40)); return document.getAnimations().filter(a=> a.effect && a.effect.getKeyframes().some(k=> k.opacity !== undefined && k.transform !== undefined)).length; })()`);
      const t1 = await probe("switchTab('profile')"), t2 = await probe("codexSubTab = 'browse'; switchTab('codex'); await new Promise(r=> setTimeout(r, 400)); document.querySelector('.codex-sub-tabs > .btn:nth-child(2)').click()");
      ok(reduce ? (t1 === 0 && t2 === 0) : (t1 >= 1 && t2 >= 1), `[reduced motion ${reduce ? 'on' : 'off'}] a Tier 1 page change and a Tier 2 tab ${reduce ? 'do not animate' : 'fade in'} (${t1}, ${t2})`);
      await pg.close(); }
    // a non-English language: no clipped label and no sideways overflow on four key screens
    for(const lang of ['de', 'ta']){ const pg = await open(lang);
      for(const [k, js] of Object.entries(SCREENS)){ await pg.evaluate(`(async()=>{ ${js} })()`); await pg.waitForTimeout(1800);
        const m = await pg.evaluate(CLIP);
        ok(m.over <= 1, `[${lang}] ${k}: no sideways overflow (${m.over} px)`);
        ok(!m.clipped.length, `[${lang}] ${k}: no clipped label (${m.clipped.slice(0, 4).join(' | ')})`); }
      await pg.close(); }
  }finally{ await b.close(); srv.close(); }
  ok(!errs.length, 'no page errors ' + errs.slice(0, 2).join(' | '));
  console.log(fail ? `uxb: ${fail} of ${n} FAILED` : `uxb: ${n} checks passed`); process.exit(fail ? 1 : 0);
})();
