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
  // where two pictures differ: the box, the share of pixels, the largest step of a colour, the tallies by band of 60 px, and what stands at the middle of the box
  // 2027-01-01 (RELFIX6): on GitHub's runner three pixels beside the gold button came out one step of 255 apart, now and then: the browser's own rounding, which nobody can see: the same page drawn twice there does it too (18 of 64 pairs, the same three pixels; run 53080952858). Allowed: one step, in at most 30 pixels
  const unseen = d=> !d || d.step === 1 && d.pixels <= 30;
  const differ = async (x, y)=>{ const ctx = await b.newContext(), pg = await ctx.newPage(); const r = await pg.evaluate(async ([x, y])=>{ const px = async s=>{ const im = await createImageBitmap(await (await fetch('data:image/png;base64,' + s)).blob()), c = new OffscreenCanvas(im.width, im.height), g = c.getContext('2d'); g.drawImage(im, 0, 0); return g.getImageData(0, 0, im.width, im.height); };
      const A = await px(x), B = await px(y), W = A.width, H = A.height; if(W !== B.width || H !== B.height) return {sizes: [W, H, B.width, B.height]}; let n = 0, big = 0, l = W, t = H, rr = 0, bb = 0; const band = {};
      for(let i = 0; i < A.data.length; i += 4){ const d = Math.max(Math.abs(A.data[i] - B.data[i]), Math.abs(A.data[i + 1] - B.data[i + 1]), Math.abs(A.data[i + 2] - B.data[i + 2])); if(!d) continue; n++; big = Math.max(big, d); const X = (i / 4) % W, Y = (i / 4 / W) | 0; l = Math.min(l, X); rr = Math.max(rr, X); t = Math.min(t, Y); bb = Math.max(bb, Y); const k = (Y / 60 | 0) * 60; band[k] = (band[k] || 0) + 1; }
      return {box: [l, t, rr, bb], share: +(100 * n / (W * H)).toFixed(3) + ' %', pixels: n, step: big, band}; }, [x.toString('base64'), y.toString('base64')]); await ctx.close(); return r; };
  try{
    for(const width of [390, 1366]) for(const scheme of ['light', 'dark']){
      // a returning player sees the loading screen, a new one the front screen (OPT5 b); the woodland name is drawn by chance, so chance is fixed
      const shot = async (body, init)=>{ const ctx = await b.newContext({viewport: {width, height: width < 700 ? 844 : 768}, colorScheme: scheme, serviceWorkers: 'block'}), pg = await ctx.newPage();
        await ctx.addInitScript(init); await ctx.addInitScript("sessionStorage.setItem('bw_piece_retry', '1')"); /* 2027-01-01 (RELFIX3): with its scripts held back the whole page reloads itself once (bwPartMissing); a picture could fall into that second load (not what failed on GitHub: that was the rounding, see unseen). The mark says it has tried: the note comes instead, and goes below */ await pg.route(/\.js(\?|$)/, r=> r.abort()); if(body) await pg.route(/index\.html/, r=> r.fulfill({body, contentType: 'text/html; charset=utf-8'}));
        await pg.goto(url, {waitUntil: 'load'}); await pg.evaluate(()=>{ const d = document.getElementById('bwPartMissing'); if(d) d.remove(); }); await pg.addStyleTag({content: '*, *::before, *::after{animation:none !important;transition:none !important;caret-color:transparent !important}'}); await pg.evaluate(()=> document.fonts.ready); await pg.waitForTimeout(300); // the leaves and the acorn bob by the clock
        let a = await pg.screenshot({animations: 'disabled'}); for(let i = 0; i < 12; i++){ await pg.waitForTimeout(200); const z = await pg.screenshot({animations: 'disabled'}); if(z.equals(a)) break; a = z; } /* 2027-01-01 (EXFX2): two pictures in a row alike, so none is taken while a font or the painting still comes in */ last = await pg.evaluate(()=>({note: !!document.getElementById('bwPartMissing'), missing: !!window.__bwMissing, fonts: [...document.fonts].filter(f=> f.status !== 'unloaded').map(f=> f.family + ' ' + f.weight + ' ' + f.status).join(', '), moving: document.getAnimations().filter(x=> x.playState === 'running').length, url: location.search, y: [scrollY, document.documentElement.scrollHeight, innerWidth, document.documentElement.clientWidth].join(' '), splash: (document.getElementById('splashScreen') || {}).className})); await ctx.close(); return a; }; let last = null;
      for(const [what, init] of [['the loading screen', "localStorage.setItem('bramblewood_arena_profile','{\"name\":\"Test Otter\"}')"], ['a new player\'s front screen', 'Math.random = ()=> 0.5']]){
        const a = await shot(cut, init), la = last, c = await shot(null, init), d = a.equals(c) ? null : await differ(a, c); ok(unseen(d), width + ' ' + scheme + ': ' + what + ' is the same without the big sheet' + (d ? ' ' + JSON.stringify({d, cut: la, full: last}) : ''));
        if(!unseen(d)){ const d = path.join(__dirname, 'out'); fs.mkdirSync(d, {recursive: true}); [[a, 'cut'], [c, 'full']].forEach(([x, k])=> fs.writeFileSync(path.join(d, ['opt5a', width, scheme, what.includes('front') ? 'front' : 'loading', k].join('-') + '.png'), x)); } /* both pictures, for the run's artefacts */ }
    }
    const ctx = await b.newContext(), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e=> errs.push(String(e).slice(0, 160))); await pg.goto(url, {waitUntil: 'load'}); await pg.waitForTimeout(2500);
    const o = await pg.evaluate(()=>{ const s = [...document.querySelectorAll('style')]; return {first: s[0].hasAttribute('data-first') && s[0].parentNode === document.head, big: s[1].textContent.length, inHead: s[1].parentNode === document.head}; });
    ok(o.first && o.inHead && o.big > 450000 && !errs.length, 'the big sheet is back in the head, second ' + JSON.stringify(o) + errs.join('|')); await ctx.close();
  }catch(e){ ok(false, 'browser run failed: ' + e.message.slice(0, 500)); }
  finally{ await b.close(); S.srv.close(); }
})().then(()=>{ console.log(fail ? `opt5a: ${fail} of ${n} checks failed` : `opt5a: ${n} checks passed`); process.exit(fail ? 1 : 0); });
