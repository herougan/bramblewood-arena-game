#!/usr/bin/env node
// 2026-12-25 (package CARDNAME1-FIX): no card name under 9px or over 3 lines, on the built page, every in-play card, at 390 and 1366:
// the Codex tile (inside #codexGrid's own tile width), the hover card, the hand (1366; at 390 the hand hides names). English, German and Tamil.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
let pw; try{ pw = require('playwright'); }catch(e){ console.log('cardname1fix: skipped (no playwright)'); process.exit(0); }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
if(!fs.existsSync(EXE) || !fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('cardname1fix: skipped (no Chromium or index.html)'); process.exit(0); }
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };

// every card that can be held, as tiles of `width` px in a real container of each surface
const MEASURE = `(async(surface, width)=>{
  const defs = Object.values(getCardDefs()).filter(d=> d && d.name && !d.test);
  const host = document.createElement('div'); host.style.cssText = 'position:absolute; left:0; top:0; width:600px; z-index:99999';
  const inner = document.createElement('div'); host.appendChild(inner);
  if(surface === 'codex'){ inner.className = 'cx-tile-wrap'; }
  else if(surface === 'hover'){ host.id = document.getElementById('cardPop') ? '' : 'cardPop'; inner.className = 'card-pop-visual'; }
  else inner.className = 'hand-strip';
  (surface === 'hover' && document.getElementById('cardPop') || document.body).appendChild(host);
  const opts = surface === 'codex' ? {size:'full'} : surface === 'hover' ? {size:'full', extraClass:'card-pop-visual-tile'} : {size:'compact', inPlay:true, hand:{}};
  inner.innerHTML = defs.map(d=> cardTileHTML(Object.assign({}, d, {locked:false}), opts)).join('');
  for(const t of inner.children){ t.style.setProperty('width', width + 'px', 'important'); t.style.flex = 'none'; }
  await document.fonts.ready; await new Promise(r=> setTimeout(r, 1200));
  let shown = 0; const small = [], tall = [], wide = [];
  for(const t of inner.children){ const s = t.querySelector('.nm .nmt'); if(!s || getComputedStyle(s.parentElement).display === 'none') continue; shown++;
    const fs = parseFloat(getComputedStyle(s).fontSize), r = document.createRange(); r.selectNodeContents(s);
    const lines = new Set([...r.getClientRects()].map(q=> Math.round(q.top))).size;
    const label = s.textContent + ' ' + fs.toFixed(1) + 'px ' + lines + 'l';
    if(fs < 8.99) small.push(label); if(lines > 3) tall.push(label);
    const a = t.getBoundingClientRect(), b = s.parentElement.getBoundingClientRect(); if(b.left < a.left - 1 || b.right > a.right + 1) wide.push(label); }
  host.remove();
  return {all: defs.length, shown, small, tall, wide};
})`;

(async()=>{
  const b = await pw.chromium.launch({executablePath: EXE});
  try{
    for(const lang of ['en', 'de', 'ta']) for(const vw of [390, 1366]){
      const ctx = await b.newContext({viewport: {width: vw, height: 844}});
      await ctx.route('**/*', r=> r.request().url().startsWith('file:') ? r.continue() : r.abort());
      const pg = await ctx.newPage();
      await pg.addInitScript(`localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_lang_v1','${lang}');`);
      await pg.goto('file://' + path.join(ROOT, 'index.html'), {waitUntil: 'domcontentloaded', timeout: 90000});
      await pg.waitForFunction("typeof switchTab === 'function'", null, {timeout: 90000}); await pg.waitForTimeout(3000);
      // the narrowest and widest tile each surface draws at this width (measured on the built page)
      const sizes = vw === 390 ? [['codex', 79], ['codex', 105], ['hover', 200]] : [['codex', 59], ['codex', 120], ['hover', 200], ['hover', 300], ['hand', 119]];
      for(const [surface, w] of sizes){
        const m = await pg.evaluate(`${MEASURE}('${surface}', ${w})`), at = `${lang} ${vw} ${surface} ${w}px`;
        ok(m.shown > m.all * .9, `${at}: names shown (${m.shown}/${m.all})`);
        ok(!m.small.length, `${at}: ${m.small.length} under 9px (${m.small.slice(0, 4).join(' | ')})`);
        ok(!m.tall.length, `${at}: ${m.tall.length} over 3 lines (${m.tall.slice(0, 6).join(' | ')})`);
        ok(!m.wide.length, `${at}: ${m.wide.length} wider than the card (${m.wide.slice(0, 4).join(' | ')})`);
      }
      await ctx.close();
    }
  } finally { await b.close(); }
  console.log(`cardname1fix-2026-12-25: ${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
})().catch(e=>{ console.log('  x threw', e); process.exit(1); });
