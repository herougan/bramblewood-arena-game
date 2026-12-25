#!/usr/bin/env node
// 2026-12-25 (UISWARM1 detail; critic CRIT2-7): over every non-test card the detail's facts repeat nothing, a plant has no 🐾 chip and nothing says
// "Series 0"; one close button; no sign-in ask over a chest.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..'); let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.webp':'image/webp', '.png':'image/png', '.css':'text/css', '.woff2':'font/woff2'};
(async()=>{
  const srv = http.createServer((q, r)=>{ const p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html');
    fs.readFile(path.join(ROOT, p), (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(p)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const b = await pw().chromium.launch({executablePath: EXE}), errs = [];
  try{
    const pg = await b.newPage({viewport: {width: 390, height: 844}, reducedMotion: 'reduce'}); pg.on('pageerror', e=> errs.push(String(e)));
    await pg.addInitScript("localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1');");
    await pg.goto(`http://127.0.0.1:${srv.address().port}/`); await pg.waitForFunction(()=> typeof openCardDetail === 'function', null, {timeout: 60000});
    const R = await pg.evaluate(()=>{ const o = document.getElementById('cardDetailOverlay'), defs = getCardDefs(), bad = [], ids = Object.keys(defs).filter(id=> !defs[id].test);
      ids.forEach(id=>{ openCardDetail(id, {codex: true});
        const chips = [...o.querySelectorAll('.cd-chips .cd-chip:not(.cd-undead-rule)')], t = chips.map(c=> c.textContent.replace(/[^\p{L}\p{N} ]/gu, '').trim().toLowerCase());
        const dup = t.find((x, i)=> t.indexOf(x) !== i || (x === 'factions' && t.includes('faction')));
        if(dup || t.includes('series 0') || ((defs[id].species || []).includes('Plant') && o.querySelector('.cd-animal'))) bad.push(id + ': ' + t.join(' / ')); });
      openCardDetail('old-willow-of-the-ford');
      const one = o.querySelectorAll('.modal-close-btn').length === 1 && !o.querySelector('#cdCloseBtn');
      const plain = !!o.querySelector('#cdSignInStatsBtn'), folded = !o.querySelector('.cd-stats-more').open;
      const chest = document.body.appendChild(Object.assign(document.createElement('div'), {className: 'fxv-chest'}));
      openCardDetail('old-willow-of-the-ford'); const inChest = !!o.querySelector('#cdSignInStatsBtn'); chest.remove();
      return {count: ids.length, bad, one, plain, folded, inChest}; });
    ok(R.count > 500 && !R.bad.length, `one chip per fact over ${R.count} cards: ${R.bad.length} bad ${R.bad.slice(0, 5)}`);
    ok(R.one, 'one close button (the X)');
    ok(R.plain && R.folded, 'signed out: the sign-in button sits in the folded Stats');
    ok(!R.inChest, 'over a chest: no sign-in ask');
    ok(!errs.length, `no page errors (${errs.slice(0, 3)})`);
  }catch(e){ ok(false, e.stack); }
  await b.close(); srv.close();
  console.log(`uiswarm1-detail: ${n - fail}/${n} checks passed`); process.exit(fail ? 1 : 0);
})();
