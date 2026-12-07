#!/usr/bin/env node
// 2026-12-07 (package UX1207): the phone rules of docs/design/ux1207-2026-12-07.md on the main screens at 390 px, light and dark:
// no sideways overflow, every button / field at least 40 x 40, no text under 11 px (card tiles have their own sizing), body text at least 4.5:1,
// one primary action per page (menu tiles and the Arena's two mode tiles are choices, not actions), a fade on scrolling sub-nav rows.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const tpl = rd('arena_template.html'), app = rd('arena_app.js');
ok(/\/\* UX1207:BEGIN[\s\S]*\/\* UX1207:END \*\//.test(tpl) && /\/\/ UX1207:BEGIN[\s\S]*ux1207TabFades[\s\S]*\/\/ UX1207:END/.test(app), 'UX1207 blocks in the template and the game');
ok(/ux1207-2026-12-07\.js/.test(rd('tests/run-all.sh')) && /^## [0-9-]+ Package UX1207 /m.test(rd('docs/CHANGELOG.md')), 'run-all.sh line and CHANGELOG entry');
{ const d = rd('docs/design/ux1207-2026-12-07.md'); ok((d.match(/^### \d+\. /gm) || []).length >= 15, 'the audit lists 15 ranked issues'); }
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','low');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const SCREENS = {home: "switchTab('home')", map: "playSubTab='conquest'; switchTab('play')", codex: "codexSubTab='browse'; switchTab('codex')", deck: "switchTab('deck')",
  forge: "codexSubTab='forge'; switchTab('codex')", nest: "switchTab('nest')", chest: "switchTab('inventory')", shop: "shopMode='normal'; switchTab('shop')",
  arena: "playSubTab='arena'; switchTab('play')", dungeons: "playSubTab='raid'; switchTab('play')", profile: "switchTab('profile')", achievements: "switchTab('achievements')"};
const MEASURE = `(()=>{
  const vis = e=>{ const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 2 && r.height > 2 && s.display !== 'none' && s.visibility !== 'hidden' && r.right > 0 && r.left < innerWidth && !e.closest('[hidden],[aria-hidden=true]'); };
  const out = {over: document.documentElement.scrollWidth - innerWidth, small: [], tiny: [], low: [], primary: []};
  document.querySelectorAll('button, a[href], [role=button], input:not([type=hidden]), select').forEach(e=>{ if(!vis(e)) return; const r = e.getBoundingClientRect(); if(r.width < 12) return;
    if(r.height < 39.5 || r.width < 39.5) out.small.push((e.id || String(e.className).split(' ')[0]) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); });
  const lum = c=>{ const a = c.map(v=>{ v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * a[0] + .7152 * a[1] + .0722 * a[2]; };
  const P = s=>{ const m = s.match(/rgba?\\(([^)]+)\\)/); if(!m) return null; const p = m[1].split(/[ ,\\/]+/).map(Number); return {c: p.slice(0, 3), a: p.length > 3 ? p[3] : 1}; };
  const bgOf = e=>{ const L = []; while(e){ const cs = getComputedStyle(e); if(cs.backgroundImage !== 'none') return null; const p = P(cs.backgroundColor); if(p && p.a > 0){ L.push(p); if(p.a >= .99) break; } e = e.parentElement; }
    if(!L.length || L[L.length - 1].a < .99) return null; let base = L.pop().c; for(let i = L.length - 1; i >= 0; i--) base = base.map((v, j)=> Math.round(L[i].c[j] * L[i].a + v * (1 - L[i].a))); return base; };
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), seen = new Set(); let t;
  while(t = w.nextNode()){ const s = t.textContent.trim(); const e = t.parentElement; if(s.length < 2 || !e || seen.has(e) || !vis(e)) continue; seen.add(e);
    const cs = getComputedStyle(e), fs = parseFloat(cs.fontSize), tag = e.tagName + '.' + String(e.className).split(' ')[0] + ' ' + fs + 'px "' + s.slice(0, 14) + '"';
    if(fs < 11 && !e.closest('.card-tile, .env-card')) out.tiny.push(tag);
    if(e.closest('.deck-medium-preview, .card-tile')) continue; // text over card art: its own scrim, not measurable from the box tree
    const fg = P(cs.color), bg = bgOf(e); if(!fg || !bg || parseFloat(cs.opacity) < 1) continue;
    const a = lum(fg.c), b = lum(bg), r = (Math.max(a, b) + .05) / (Math.min(a, b) + .05); if(r < 4.5) out.low.push(r.toFixed(1) + ' ' + tag); }
  document.querySelectorAll('.btn.primary').forEach(b=>{ if(vis(b) && !b.closest('.home-tile, .ar3-pvp-btn')) out.primary.push(b.id || b.textContent.trim().slice(0, 16)); });
  document.querySelectorAll('#appWrap .pb-shortcuts, #appWrap .codex-sub-tabs, #appWrap .play-subtabs').forEach(e=>{ if(vis(e)) out.fade = (out.fade || []).concat([[e.scrollWidth > e.clientWidth + 8 && e.scrollLeft < 2, e.classList.contains('has-more')]]); });
  return out; })()`;
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE}); const errs = [];
  try{
    for(const scheme of ['light', 'dark']){
      const pg = await b.newPage({viewport: {width: 390, height: 844}, colorScheme: scheme}); pg.on('pageerror', e=> errs.push(String(e)));
      await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`); await pg.waitForFunction(()=> typeof switchTab === 'function', null, {timeout: 120000});
      await pg.evaluate(()=>{ window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; try{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); }catch(e){} }); await pg.waitForTimeout(2500);
      for(const [k, js] of Object.entries(SCREENS)){
        await pg.evaluate(`(async()=>{ ${js} })()`); await pg.waitForTimeout(1800);
        const m = await pg.evaluate(MEASURE), tag = `[390 ${scheme}] ${k}: `;
        ok(m.over <= 1, tag + 'no sideways overflow (' + m.over + ' px)');
        ok(!m.small.length, tag + 'every button and field is at least 40 x 40 (' + m.small.slice(0, 4).join(', ') + ')');
        ok(!m.tiny.length, tag + 'no text under 11 px (' + m.tiny.slice(0, 3).join(', ') + ')');
        ok(!m.low.length, tag + 'text at least 4.5:1 (' + m.low.slice(0, 3).join(', ') + ')');
        ok(m.primary.length <= 1, tag + 'one primary action (' + m.primary.join(', ') + ')');
        ok((m.fade || []).every(([want, has])=> !want || has), tag + 'a scrolling sub-nav row shows its fade');
      }
      await pg.close();
    }
  }finally{ await b.close(); srv.close(); }
  ok(!errs.length, 'no page errors ' + errs.slice(0, 2).join(' | '));
  console.log(fail ? `ux1207: ${fail} of ${n} FAILED` : `ux1207: ${n} checks passed`); process.exit(fail ? 1 : 0);
})();
