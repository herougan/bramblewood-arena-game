#!/usr/bin/env node
// 2026-12-16 (package MODESWEEP1, owner 12-16 08:20: "game modes are all bug free"): counted checks for the bugs the mode sweep found
// (tools/modesweep/sweep.js is the browser sweep; it runs on GitHub, .github/workflows/modesweep.yml).
//   1. no browser confirm() / alert() / prompt() in a player's flow (log out, guild leave, market buy, Autobattler abandon, login, opponent left,
//      saved async match, raid points, card snapshot): an on-page bwAsk / toast instead (style guide: confirmations are on the page)
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); return !!c; };
const A = rd('arena_app.js');
const fnSrc = name=>{ const i = A.search(new RegExp('\\n(async )?function ' + name + '\\(')); if(i < 0) return ''; let d = 0; const j = A.indexOf('{', A.indexOf(')', i));
  for(let k = j; k < A.length; k++){ if(A[k] === '{') d++; else if(A[k] === '}'){ d--; if(!d) return A.slice(i, k + 1); } } return ''; };
const native = /(^|[^.\w])(confirm|alert|prompt)\(/;
ok(/function bwAsk\(/.test(A) && /bwConfirm\(\{title/.test(fnSrc('bwAsk')), '1. bwAsk is an on-page confirm built on bwConfirm');
for(const f of ['handlePeerAbandoned', 'resumeAsyncMatch', 'startRaidMatch']) ok(!native.test(fnSrc(f)), '1. ' + f + ' uses no native dialog');
for(const [label, needle] of [['log out', "dialog.log-out-your-progress-is-saved"], ['sign out', "dialog.sign-out-your-progress-is-saved"], ['guild leave', "dialog.leave-you-can-rejoin-or-found"], ['market buy', "dialog.buy-for"],
  ['Autobattler abandon', "dialog.abandon-this-run-you-keep-the"], ['login', "dialog.logging-in-loads-that-account-s"]]){
  const i = A.indexOf(needle), line = A.slice(A.lastIndexOf('\n', i) + 1, A.indexOf('\n', i)); ok(i > 0 && /bwAsk\(/.test(line) && !/[^w]confirm\(/.test(line.replace(/bwConfirm\(/g, '')), '1. ' + label + ' asks on the page'); }
ok(!/alert\(TX\('dialog\.couldn-t-find-what-this-card'\)\)/.test(A), '1. the missing card snapshot is a toast');
// 2. the room code and the friend code copy through bwCopy: "copied" only after the browser said yes, the text itself when it refused
ok(/function bwCopy\(/.test(A) && /\.then\(\(\)=> showToast\(okText, 'ok'\), bad\)/.test(fnSrc('bwCopy')), '2. bwCopy toasts after the write succeeds and shows the text on a refusal');
ok(/bwCopy\(GD\.code, TX\('ui\.ar3-copied'\)\)/.test(A) && /bwCopy\(Social\.myCode \|\| '', TX\('toast\.friend-code-copied'\)\)/.test(A), '2. the room code and the friend code use it');
ok(!/clipboard\.writeText\(GD\.code\)/.test(A) && !/clipboard\.writeText\(Social\.myCode/.test(A), '2. no bare writeText on those two');
ok(!/prompt\(TX\('dialog\.type-remove/.test(A) && !/confirm\(TX\('dialog\.(remove-from-your-friends|block-they)/.test(A) && /bwChoice\(\{title: nm/.test(A), '3. the friends menu is on-page choices');
ok(/\.modal-overlay\.bw-text-dialog\{z-index:2000;\}/.test(rd('arena_template.html')), '4. the on-page dialog out-ranks .modal-overlay (2000 over 600) and the sign-in window (1100)');
ok(/'status':'active'/.test(rd('tests/e2e/live_two_player.py')) && /__toasts/.test(rd('tests/e2e/live_two_player.py')), '5. live_two_player.py reads the opponent-left toast (it failed on the old alert)');

// ---- the browser: Cancel / Escape stop the flow; the copy refusal opens a readonly box; the question sits above the sign-in window
(async()=>{
  let L; try{ L = require('../tools/modesweep/lib.js'); }catch(e){}
  if(L && fs.existsSync(path.join(ROOT, 'index.html'))){
    const s = await L.serve(), url = `http://127.0.0.1:${s.address().port}/index.html`, b = await L.pwLib().chromium.launch({args: ['--no-sandbox']});
    try{
      const pg = await L.open(b, url, 390, 844);
      const ask = async key=>{ await pg.evaluate(()=>{ window.__r = 'pending'; bwAsk('Leave the guild? You can rejoin.').then(v=>{ window.__r = v; }); }); await pg.waitForTimeout(150);
        if(key === 'ok') await pg.click('.bw-text-dialog [data-ok]'); else if(key === 'cancel') await pg.click('.bw-text-dialog [data-x].btn'); else await pg.keyboard.press('Escape'); await pg.waitForTimeout(200); return pg.evaluate(()=> window.__r); };
      ok(await ask('cancel') === false, '5. bwAsk: Cancel resolves false (the flow stops)');
      ok(await ask('esc') === false, '5. bwAsk: Escape resolves false (the flow stops)');
      ok(await ask('ok') === true, '5. bwAsk: OK resolves true');
      await pg.evaluate(()=>{ navigator.clipboard.writeText = ()=> Promise.reject(new Error('denied')); window.__t = []; const st = showToast; showToast = (t, k)=>{ window.__t.push(t); return st(t, k); }; bwCopy('ABC123', 'Copied!'); }); await pg.waitForTimeout(300);
      ok(await pg.evaluate(()=>{ const t = document.querySelector('.bw-text-dialog textarea'); return !!t && t.readOnly && t.value === 'ABC123'; }) && !(await pg.evaluate(()=> window.__t)).includes('Copied!'), '5. a refused copy opens a selectable read-only box with the code, no "Copied!"');
      await pg.evaluate(()=>{ document.querySelectorAll('.bw-text-dialog').forEach(e=> e.remove()); navigator.clipboard.writeText = ()=> Promise.resolve(); bwCopy('ABC123', 'Copied!'); }); await pg.waitForTimeout(300);
      ok((await pg.evaluate(()=> window.__t)).includes('Copied!'), '5. an accepted copy says "Copied!"');
      // 4. the sign-in window open, then the question: the question is on top
      await pg.evaluate(()=>{ document.querySelectorAll('.bw-text-dialog').forEach(e=> e.remove()); requireSignIn('to test', ()=>{}); }); await pg.waitForTimeout(600);
      const gate = await pg.evaluate(()=>{ const g = document.getElementById('authGateOverlay'); return !!g && !g.hidden; });
      await pg.evaluate(()=>{ bwAsk('Logging in loads that account. Continue?'); }); await pg.waitForTimeout(200);
      const top = await pg.evaluate(()=>{ const d = document.querySelector('.bw-text-dialog .modal'), r = d.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return {z: +getComputedStyle(document.querySelector('.bw-text-dialog')).zIndex, on: !!(e && e.closest('.bw-text-dialog'))}; });
      ok(gate && top.z > 1100 && top.on, `4. over the sign-in window the question is on top (gate ${gate}, z ${top.z}, hit ${top.on})`);
    }catch(e){ ok(false, 'browser part: ' + String(e).slice(0, 160)); }
    await b.close(); s.close();
  }
  console.log(`modesweep1: ${n - fail}/${n}`); process.exit(fail ? 1 : 0);
})();
