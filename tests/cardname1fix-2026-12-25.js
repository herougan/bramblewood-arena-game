#!/usr/bin/env node
// 2026-12-25 (package CARDNAME1-FIX): no card name under 9px or over 3 lines, on the built page, every in-play card, at 390 and 1366:
// the Codex tile (inside #codexGrid's own tile width), the hover card, the hand (1366; at 390 the hand hides names), and the longest names in the Detail
// view and on the board. The text stays inside its scroll, clear of the rolled ends; a 59px tile shows at most 2 lines. English, German and Tamil.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
let pw; try{ pw = require('playwright'); }catch(e){ console.log('cardname1fix: skipped (no playwright)'); process.exit(0); }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
if(!fs.existsSync(EXE) || !fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('cardname1fix: skipped (no Chromium or index.html)'); process.exit(0); }
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };

const JUDGE = `((nms, box)=>{ let shown = 0; const small = [], tall = [], wide = [], out = [];
  for(const nm of nms){ const s = nm.querySelector('.nmt'), cs = getComputedStyle(nm); if(!s || cs.display === 'none' || !nm.offsetWidth) continue; shown++;
    const t = box(nm), fs = parseFloat(getComputedStyle(s).fontSize), r = document.createRange(); r.selectNodeContents(s);
    const rs = [...r.getClientRects()], lines = new Set(rs.map(q=> Math.round(q.top))).size, label = s.textContent + ' ' + fs.toFixed(1) + 'px ' + lines + 'l';
    if(fs < 8.99) small.push(label); if(lines > (t && t.offsetWidth < 70 ? 2 : 3)) tall.push(label);
    // layout px (a tilted or scaled card is judged untransformed): the text inside the scroll, past each rolled end
    const b = nm.getBoundingClientRect(), k = b.width / nm.offsetWidth || 1, cap = parseFloat(cs.paddingLeft) ? Math.min(parseFloat(cs.paddingLeft), Math.max(5, Math.min(14, (t ? t.offsetWidth - 16 : 0) * .056))) : 0;
    const l = Math.min(...rs.map(q=> q.left)), rr = Math.max(...rs.map(q=> q.right));
    if(s.scrollWidth > s.clientWidth + 1 || nm.scrollWidth > nm.clientWidth + 1 || l < b.left + cap * k - 1 || rr > b.right - cap * k + 1) out.push(label);
    if(t){ const a = t.getBoundingClientRect(); if(b.left < a.left - 1.5 || b.right > a.right + 1.5) wide.push(label); } }
  return {shown, small, tall, wide, out};
})`;
// every card that can be held, as tiles of `width` px in a real container of each surface
const MEASURE = `(async(surface, width)=>{
  const defs = Object.values(getCardDefs()).filter(d=> d && d.name && !d.test);
  const host = document.createElement('div'); host.style.cssText = 'position:absolute; left:0; top:0; width:600px; z-index:99999';
  const inner = document.createElement('div'); host.appendChild(inner);
  if(surface === 'codex'){ inner.className = 'cx-tile-wrap'; }
  else if(surface === 'hover') inner.className = 'card-pop-visual';
  else inner.className = 'hand-strip';
  document.body.appendChild(host);
  const opts = surface === 'codex' ? {size:'full'} : surface === 'hover' ? {size:'full', extraClass:'card-pop-visual-tile'} : {size:'compact', inPlay:true, hand:{}};
  inner.innerHTML = defs.map(d=> cardTileHTML(Object.assign({}, d, {locked:false}), opts)).join('');
  for(const t of inner.children){ t.style.setProperty('width', width + 'px', 'important'); t.style.flex = 'none'; }
  await document.fonts.ready; await new Promise(r=> setTimeout(r, 300));
  const m = ${JUDGE}(inner.querySelectorAll('.nm'), nm=> nm.closest('.card-tile'));
  host.remove();
  return Object.assign({all: defs.length}, m);
})`;

const judged = (m, at)=>{ ok(!m.small.length, `${at}: ${m.small.length} under 9px (${m.small.slice(0, 4).join(' | ')})`);
  ok(!m.tall.length, `${at}: ${m.tall.length} too many lines (${m.tall.slice(0, 6).join(' | ')})`);
  ok(!m.wide.length, `${at}: ${m.wide.length} wider than the card (${m.wide.slice(0, 4).join(' | ')})`);
  ok(!m.out.length, `${at}: ${m.out.length} text outside its scroll (${m.out.slice(0, 4).join(' | ')})`); };

const T0 = Date.now();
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
        ok(m.shown > m.all * (w < 70 ? .2 : .9), `${at}: names shown (${m.shown}/${m.all})`);
        judged(m, at); if(w < 70) console.log(`  ${at}: ${m.shown}/${m.all} names shown`);
      }
      // 2026-12-25 (TESTDEBT7): a name drawn before the font is in is sized from the estimate, and sized again when it arrives
      if(lang === 'de' && vw === 390) ok(await pg.evaluate(`(()=>{ const chk = document.fonts.check; document.fonts.check = ()=> false; nmFontOk = false; NM_W_CACHE.clear();
        const h = document.createElement('div'); h.innerHTML = nmHTML('White Dragon'); document.body.appendChild(h); const el = h.firstChild, est = el.getAttribute('style');
        document.fonts.check = chk; nmRefit(); const g = document.createElement('div'); g.innerHTML = nmHTML('White Dragon');
        const out = el.dataset.est === undefined && el.style.getPropertyValue('--nm-lw') === g.firstChild.style.getPropertyValue('--nm-lw') && est !== g.firstChild.getAttribute('style'); h.remove(); return out; })()`), `${lang}: a name drawn before the font is sized again once it is in`);
      // the 24 longest names (as shown in this language) in the Detail view and on the board of a real fight
      const long = await pg.evaluate("Object.values(getCardDefs()).filter(d=> d && d.name && !d.test && !d.field && !d.cardType).sort((a, b)=> nmWidthEm(nmShown(b.name)) - nmWidthEm(nmShown(a.name))).slice(0, 24).map(d=> d.id)");
      const det = {shown: 0, small: [], tall: [], wide: [], out: []}, board = {shown: 0, small: [], tall: [], wide: [], out: []};
      const add = (to, m)=>{ to.shown += m.shown; for(const k of ['small', 'tall', 'wide', 'out']) to[k].push(...m[k]); };
      const tile = "nm=> nm.closest('.card-tile')";
      for(const id of long.slice(0, 8)){ await pg.evaluate(`openCardDetail('${id}', {codex:true})`); await pg.waitForTimeout(900);
        add(det, await pg.evaluate(`${JUDGE}(document.querySelectorAll('#cardDetailOverlay .card-tile .nm'), ${tile})`)); await pg.keyboard.press('Escape'); await pg.waitForTimeout(300); }
      judged(det, `${lang} ${vw} detail`); ok(det.shown >= 8, `${lang} ${vw} detail: names shown (${det.shown})`);
      await pg.evaluate("Object.entries(myDeckCounts).forEach(([id,n])=>{for(let i=0;i<n;i++) unlockCardForPlayer(id,'test');}); switchTab('play'); startConquestMatch('m1','0-2')");
      await pg.waitForFunction("!!(matchState && document.querySelector('.battlefield'))", null, {timeout: 60000}); await pg.waitForTimeout(2500);
      for(let k = 0; k < long.length; k += 6){
        await pg.evaluate(`(()=>{ const m = matchState, D = getCardDefs(), ids = ${JSON.stringify(long.slice(k, k + 6))}; let uid = 99000 + ${k};
          [1, 2].forEach((pid, p)=> ['left', 'center', 'right'].forEach((lane, i)=>{ const id = ids[p * 3 + i]; m.players[pid].row[lane] = id ? [{uid: ++uid, defId: id, atk: D[id].attack, hp: D[id].health, maxHp: D[id].health, wait: 1}] : []; })); renderMatchUI(); })()`);
        await pg.waitForTimeout(900);
        add(board, await pg.evaluate(`document.fonts.ready.then(()=> ${JUDGE}(document.querySelectorAll('.battlefield .board-card .nm'), ${tile}))`)); }
      judged(board, `${lang} ${vw} board`); if(vw === 1366) ok(board.shown >= 12, `${lang} board: names shown (${board.shown})`); console.log(`  ${lang} ${vw}: detail ${det.shown} names, board ${board.shown} names measured`);
      await ctx.close();
    }
  } finally { await b.close(); }
  console.log(`cardname1fix-2026-12-25: ${n - fail}/${n} passed in ${Math.round((Date.now() - T0) / 1000)}s`); process.exit(fail ? 1 : 0);
})().catch(e=>{ console.log('  x threw', e); process.exit(1); });
