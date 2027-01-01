#!/usr/bin/env node
// 2026-12-31 (package OPT5): the page paints before its styles are all there (pieces.first_screen).
//   1. the order in the file: copied rules in the head, loading screen, the painting's sheet, front screen, the big sheet, the rest
//   2. browser: the file cut off where the big sheet begins draws the loading screen and the front screen as the whole page does
//      (390 and 1366, light and dark), and the big sheet ends up back in the head ahead of every sheet the game adds
'use strict';
const fs = require('fs'), path = require('path'), L = require('../tools/audit/lib');
const html = L.rawRead.call(fs, path.join(L.ROOT, 'index.html'), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x ' + m); } else if(process.env.FX_VERBOSE) console.log('  ok ' + m); };
const first = html.indexOf('<style data-first>'), load = html.indexOf('<div id="bwLoader"'), art = html.indexOf('<style>:root{--splash-art'), front = html.indexOf('id="splashScreen"'), big = html.lastIndexOf('<style data-late="style">' /* OPT15 */, html.indexOf('<script>document.head.appendChild(document.currentScript.previousElementSibling)')), end = html.indexOf('</head>');
ok(first > 0 && first < end && end < load && load < art && art < front && front < big, 'order ' + [first, end, load, art, front, big]);
ok(big < 130000 && load < 45000, 'the loading screen starts after ' + load + ' characters, the big sheet after ' + big);
ok((html.match(/--splash-art:url\(/g) || []).length === 1, 'the painting is in the page once');
(async()=>{
  let S, b; try{ S = await L.serve(); b = await L.launch(); }catch(e){ console.log('  (browser part skipped: ' + e.message.split('\n')[0] + ')'); return; }
  const url = 'http://127.0.0.1:' + S.port + '/index.html', cut = html.slice(0, big) + '</body></html>';
  try{
    for(const width of [390, 1366]) for(const scheme of ['light', 'dark']){
      // a returning player sees the loading screen, a new one the front screen (OPT5 b); the woodland name is drawn by chance, so chance is fixed
      const shot = async (body, init)=>{ const ctx = await b.newContext({viewport: {width, height: width < 700 ? 844 : 768}, colorScheme: scheme, serviceWorkers: 'block'}), pg = await ctx.newPage();
        await ctx.addInitScript(init); await ctx.addInitScript("sessionStorage.setItem('bw_piece_retry', '1')"); /* 2027-01-01 (RELFIX3): with its scripts held back the whole page reloads itself once (bwPartMissing); the picture raced that second load, animations running (390 light on GitHub). The mark says it has tried: the note comes instead, and goes below */ await pg.route(/\.js(\?|$)/, r=> r.abort()); if(body) await pg.route(/index\.html/, r=> r.fulfill({body, contentType: 'text/html; charset=utf-8'}));
        await pg.goto(url, {waitUntil: 'load'}); await pg.evaluate(()=>{ const d = document.getElementById('bwPartMissing'); if(d) d.remove(); }); await pg.addStyleTag({content: '*, *::before, *::after{animation:none !important;transition:none !important;caret-color:transparent !important}'}); await pg.evaluate(()=> document.fonts.ready); await pg.waitForTimeout(300); // the leaves and the acorn bob by the clock
        let a = await pg.screenshot({animations: 'disabled'}); for(let i = 0; i < 12; i++){ await pg.waitForTimeout(200); const z = await pg.screenshot({animations: 'disabled'}); if(z.equals(a)) break; a = z; } /* 2027-01-01 (EXFX2): two pictures in a row alike: the first page of a cold runner was still taking in a font or the painting (390 light, the first of the twelve; 12 of 12 alike here) */ await ctx.close(); return a; };
      for(const [what, init] of [['the loading screen', "localStorage.setItem('bramblewood_arena_profile','{\"name\":\"Test Otter\"}')"], ['a new player\'s front screen', 'Math.random = ()=> 0.5']]){
        const a = await shot(cut, init), c = await shot(null, init); ok(a.equals(c), width + ' ' + scheme + ': ' + what + ' is the same without the big sheet');
        if(!a.equals(c)){ const d = path.join(__dirname, 'out'); fs.mkdirSync(d, {recursive: true}); [[a, 'cut'], [c, 'full']].forEach(([x, k])=> fs.writeFileSync(path.join(d, ['opt5a', width, scheme, what.includes('front') ? 'front' : 'loading', k].join('-') + '.png'), x)); } /* both pictures, for the run's artefacts */ }
    }
    const ctx = await b.newContext(), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e=> errs.push(String(e).slice(0, 160))); await pg.goto(url, {waitUntil: 'load'}); await pg.waitForTimeout(2500);
    const o = await pg.evaluate(()=>{ const s = [...document.querySelectorAll('style')]; return {first: s[0].hasAttribute('data-first') && s[0].parentNode === document.head, big: s[1].textContent.length, inHead: s[1].parentNode === document.head}; });
    ok(o.first && o.inHead && o.big > 500000 && !errs.length, 'the big sheet is back in the head, second ' + JSON.stringify(o) + errs.join('|')); await ctx.close();
  }catch(e){ ok(false, 'browser run failed: ' + e.message.slice(0, 500)); }
  finally{ await b.close(); S.srv.close(); }
})().then(()=>{ console.log(fail ? `opt5a: ${fail} of ${n} checks failed` : `opt5a: ${n} checks passed`); process.exit(fail ? 1 : 0); });
