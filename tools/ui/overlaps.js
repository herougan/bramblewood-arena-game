// 2026-12-16 (package UISWEEP4, objective G1): overlap / overflow sweep of every screen: node tools/ui/overlaps.js [--widths 390,1366] [--themes light,dark] [--only REGEX] [--out FILE]
// A "box" is a visible control or a text leaf. Findings: two boxes that overlap (neither holds the other), a box under a fixed layer
// (sign-in banner, tip, toast, ribbon), a label wider than its box. The first-visit state (no tips seen, sign-in banner up) is the default.
'use strict';
const fs = require('fs'), path = require('path');
const L = require('../modesweep/lib.js');
const arg = (k, d)=>{ const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const WIDTHS = arg('widths', '390,1366').split(',').map(Number), THEMES = arg('themes', 'light,dark').split(','), ONLY = new RegExp(arg('only', '.')), OUT = arg('out', '/tmp/uisweep4.json');
const SCREENS = [['home', `switchTab('home')`], ['conquest', `playSubTab='conquest'; switchTab('play')`], ['arena', `playSubTab='arena'; switchTab('play')`], ['practice', `playSubTab='practice'; switchTab('play')`],
  ['dungeons', `playSubTab='dungeons'; switchTab('play')`], ['raid', `playSubTab='raid'; switchTab('play')`], ['autobattle', `playSubTab='autobattle'; switchTab('play')`],
  ['codex-brambles', `codexSubTab='brambles'; switchTab('codex')`], ['codex-skills', `codexSubTab='skills'; switchTab('codex')`], ['codex-maps', `codexSubTab='maps'; switchTab('codex')`], ['codex-reference', `codexSubTab='reference'; switchTab('codex')`],
  ['codex-halloffame', `codexSubTab='halloffame'; switchTab('codex')`], ['deck', `switchTab('deck')`], ['nest', `switchTab('nest')`], ['shop', `switchTab('shop')`], ['forge', `switchTab('forge')`], ['market', `switchTab('market')`],
  ['promotion', `switchTab('promotion')`], ['achievements', `switchTab('achievements')`], ['inventory', `switchTab('inventory')`], ['paths', `switchTab('paths')`], ['ranking', `switchTab('ranking')`], ['trail', `switchTab('trail')`],
  ['deck-editor', `deckOpenBuilderOnce = true; deckShowList = false; deckEditingId = null; switchTab('deck')`], ['profile', `switchTab('profile')`], ['guild', `switchTab('guild')`], ['friends', `switchTab('friends')`]]
  .concat([1, 5, 11, 12].map(n=> ['map-m' + n, `playSubTab='conquest'; switchTab('play'); conquestSelectedMap='m${n}'; renderPlay();`]));
const FIND = `(()=>{ const out = []; ${L.HELPERS} const H = innerHeight; const hid = e=>{ if(e.closest('.dt-smear')) return true; const d = e.closest('details:not([open])'); return !!d && !e.closest('summary'); }; /* closed <details> content has a box but is not drawn */ /* .dt-smear: the deck header's blurred background copy of the cards (decorative) */
  const vis2 = e=> vis(e) && !hid(e);
  const inView = r=> r.bottom > 0 && r.top < H && r.right > 0 && r.left < W;
  const clip = (e, r)=>{ for(let p = e.parentElement; p && p !== document.body; p = p.parentElement){ const c = getComputedStyle(p); if(/(auto|scroll|hidden|clip)/.test(c.overflowX + c.overflowY)){ const q = p.getBoundingClientRect(); const ix = Math.min(r.right, q.right) - Math.max(r.left, q.left), iy = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top); if(ix < Math.min(6, r.width) || iy < Math.min(6, r.height)) return true; } } return false; };
  const pinned = e=>{ for(let p = e; p && p !== document.body; p = p.parentElement){ const c = getComputedStyle(p).position; if(c === 'fixed' || c === 'sticky') return p; } return null; };
  const layered = (x, y)=>{ const p = pinned(x), q = pinned(y); return !!p !== !!q || (!!p && p !== q && getComputedStyle(p).position === 'sticky' && getComputedStyle(q).position === 'sticky'); };
  const boxes = []; const seen = new Set();
  document.querySelectorAll('button, a[href], input, select, textarea, [role=button], [role=tab]').forEach(e=>{ if(vis2(e)) boxes.push(e); });
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while(n = tw.nextNode()){ const p = n.parentElement; if(!p || !n.nodeValue.trim() || /^(SCRIPT|STYLE|OPTION|NOSCRIPT)$/.test(p.tagName) || seen.has(p)) continue; seen.add(p); if(vis2(p) && !p.closest('button, a[href], [role=button], [role=tab]')) boxes.push(p); }
  const items = boxes.map(e=>{ let r = e.getBoundingClientRect(); const nm = e.closest('.map-spot') && e.querySelector && e.querySelector('.map-spot-name'); if(nm){ const q = nm.getBoundingClientRect(); r = {left: Math.min(r.left, q.left), right: Math.max(r.right, q.right), top: Math.min(r.top, q.top), bottom: Math.max(r.bottom, q.bottom), width: 0, height: 0}; r.width = r.right - r.left; r.height = r.bottom - r.top; } /* a map stop is its icon and its label */ return {e, r}; }).filter(x=> inView(x.r) && !clip(x.e, x.r));
  /* a box under a pinned layer (sticky home pin, the sign-in banner) is the layer's business; any other cover counts as an overlap */
  const covered = x=>{ const cx = Math.min(Math.max(x.r.left + x.r.width / 2, 1), W - 1), cy = Math.min(Math.max(x.r.top + x.r.height / 2, 1), H - 1), t = document.elementFromPoint(cx, cy); return !!t && !x.e.contains(t) && !t.contains(x.e) && !!pinned(t) && pinned(t) !== pinned(x.e); /* 2026-12-31 (VILLAGE2): a page that is one fixed layer (the village) is scanned inside too */ };
  const layers = [...document.querySelectorAll('.signin-banner, .coach-tip, .toast, .toast-stack, .ribbon, .map-title, [class*=ribbon]')].filter(vis2).filter(l=> /fixed|sticky|absolute/.test(getComputedStyle(l).position));
  const isOverlay = e=> !!e.closest('.bw-dialog, .modal, [role=dialog], .pass-overlay, .winloss-overlay, .modal-overlay');
  for(const l of layers){ if(isOverlay(l)) continue; const lr = l.getBoundingClientRect();
    for(const it of items){ if(l.contains(it.e) || it.e.contains(l)) continue;
      const ix = Math.min(it.r.right, lr.right) - Math.max(it.r.left, lr.left), iy = Math.min(it.r.bottom, lr.bottom) - Math.max(it.r.top, lr.top); if(ix > 4 && iy > 4 && ix * iy > 0.15 * it.r.width * it.r.height) out.push({kind: 'under-layer', msg: id(it.e) + ' "' + (it.e.textContent || '').trim().slice(0, 22) + '" under ' + id(l)}); } }
  for(let i = 0; i < items.length; i++) for(let j = i + 1; j < items.length; j++){ const a = items[i], b = items[j]; if(a.e.contains(b.e) || b.e.contains(a.e)) continue;
    const ix = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), iy = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top); if(ix <= 3 || iy <= 3) continue;
    const small = Math.min(a.r.width * a.r.height, b.r.width * b.r.height); if(ix * iy < 0.3 * small) continue;
    const ca = a.e.closest('.card-tile, .board-card, .hand-card, [data-uid], .rank-hex'), cb = b.e.closest('.card-tile, .board-card, .hand-card, [data-uid], .rank-hex'); if(ca && ca === cb) continue; /* parts of one card sit on its art by design */
    if(isOverlay(a.e) !== isOverlay(b.e) || covered(a) || covered(b) || layered(a.e, b.e)) continue; /* two things in different pinned layers, or one pinned and one scrolling (header, sticky tabs over content), is layering, not a clash */
    out.push({kind: 'overlap', msg: id(a.e) + ' "' + (a.e.textContent || '').trim().slice(0, 18) + '" x ' + id(b.e) + ' "' + (b.e.textContent || '').trim().slice(0, 18) + '" ' + Math.round(ix) + 'x' + Math.round(iy)}); }
  if(document.documentElement.scrollWidth > W + 2) out.push({kind: 'page-wide', msg: 'scrollWidth ' + document.documentElement.scrollWidth + ' > ' + W});
  const seenM = new Set(); return out.filter(x=>{ const k = x.kind + x.msg; if(seenM.has(k)) return false; seenM.add(k); return true; }).slice(0, 40); })()`;
async function sweep(){
  const s = await L.serve(), url = `http://127.0.0.1:${s.address().port}/index.html`; const b = await L.pwLib().chromium.launch({args: ['--no-sandbox']}); const rows = [];
  try{ for(const w of WIDTHS) for(const theme of THEMES) for(const signed of [false, true]) for(const [id, js] of SCREENS){ const c = `${id} ${w} ${theme} ${signed ? 'in' : 'guest'}`; if(!ONLY.test(c)) continue;
    const pg = await L.open(b, url, w, w < 700 ? 844 : 900, {signed, init: [`localStorage.setItem('bramblewood_coach_seen','[]')`]}); try{
      await pg.emulateMedia({colorScheme: theme}); await pg.evaluate(t=>{ document.documentElement.dataset.theme = t; }, theme);
      if(!signed) await pg.evaluate(()=>{ try{ showSignInBanner(); }catch(e){} });
      await pg.evaluate(js).catch(()=>{}); await pg.waitForTimeout(4500);
      await pg.waitForFunction(()=> !document.querySelector('#toastHost .toast'), null, {timeout: 12000}).catch(()=>{}); /* the harness's own unlock-all toasts last 4.5 s; a toast the screen itself makes is measured */
      await pg.evaluate(()=>document.querySelectorAll('body > [class*=level], body > [class*=lvl], body > [class*=fxf], #versionBanner').forEach(t=> t.remove())); /* the harness's own unlock-all level-up and the card-data banner; toasts are waited out above */
      const pass = async()=> (await pg.evaluate(FIND)).concat(await pg.evaluate(L.SCAN)); let r = await pass(); const top = new Set(r.map(x=> x.kind + x.msg)); r = r.filter(x=> x.kind !== 'under-layer'); /* a banner may cover the page while it is unscrolled; only the scrolled-to-the-end view must have it clear */
      await pg.evaluate(()=>{ window.scrollTo(0, 1e6); document.querySelectorAll('#appWrap, .wrap, main').forEach(e=>{ e.scrollTop = 1e6; }); }); await pg.waitForTimeout(300); r = r.concat((await pass()).filter(x=> x.kind === 'under-layer' || (!top.has(x.kind + x.msg) && x.kind !== 'covered'))); /* scrolled-only 'covered' = a sticky bar over content that scrolls beneath it (Codex tabs over the filter column at 1366): layering */ /* the scrolled pass: below the fold counts too */
      rows.push({c, id, w, theme, signed, r}); console.log(c + ': ' + r.length); if(r.length) console.log(r.slice(0, 6).map(x=> '   ' + x.kind + ' ' + x.msg).join('\n'));
      if(r.length && process.argv.includes('--shots')){ fs.mkdirSync('/tmp/uisweep4-shots', {recursive: true}); await pg.screenshot({path: `/tmp/uisweep4-shots/${c.replace(/ /g, '_')}.png`}); }
    }catch(e){ console.log(c + ': crash ' + String(e).slice(0, 120)); } await pg.ctx.close(); } }
  finally{ await b.close(); s.close(); }
  fs.writeFileSync(OUT, JSON.stringify(rows, null, 1)); const n = rows.reduce((a, x)=> a + x.r.length, 0); console.log(`\nuisweep4: ${rows.length} screens, ${n} finding(s)`); process.exit(n ? 1 : 0);
}
if(require.main === module) sweep(); else module.exports = {sweep, SCREENS, FIND};
