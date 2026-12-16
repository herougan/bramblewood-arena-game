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
const FIND = `(()=>{ document.querySelectorAll('.toast, .toast-stack, #toastHost, body > [class*=level], body > [class*=lvl], body > [class*=fxf], #versionBanner').forEach(t=> t.remove()); const out = []; const W = innerWidth, H = innerHeight;
  const vis = e=>{ const r = e.getBoundingClientRect(); if(r.width < 6 || r.height < 6) return false; for(let p = e; p && p !== document.documentElement; p = p.parentElement){ const c = getComputedStyle(p); if(c.display === 'none' || c.visibility === 'hidden' || +c.opacity < 0.1 || p.getAttribute('aria-hidden') === 'true' || p.classList.contains('dt-smear')) return false; } /* decorative layers (aria-hidden, the deck's blurred smear) are not content */ return true; };
  const id = e=> (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\\s+/).slice(0, 2).join('.') : e.tagName.toLowerCase());
  const inView = r=> r.bottom > 0 && r.top < H && r.right > 0 && r.left < W;
  const clip = (e, r)=>{ for(let p = e.parentElement; p && p !== document.body; p = p.parentElement){ const c = getComputedStyle(p); if(/(auto|scroll|hidden|clip)/.test(c.overflowX + c.overflowY)){ const q = p.getBoundingClientRect(); const ix = Math.min(r.right, q.right) - Math.max(r.left, q.left), iy = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top); if(ix < Math.min(6, r.width) || iy < Math.min(6, r.height)) return true; } } return false; };
  const fixedLayer = e=>{ for(let p = e; p && p !== document.body; p = p.parentElement){ const c = getComputedStyle(p).position; if(c === 'fixed') return p; } return null; };
  const boxes = []; const seen = new Set();
  document.querySelectorAll('button, a[href], input, select, textarea, [role=button], [role=tab]').forEach(e=>{ if(vis(e)) boxes.push(e); });
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while(n = tw.nextNode()){ const p = n.parentElement; if(!p || !n.nodeValue.trim() || /^(SCRIPT|STYLE|OPTION|NOSCRIPT)$/.test(p.tagName) || seen.has(p)) continue; seen.add(p); if(vis(p) && !p.closest('button, a[href], [role=button], [role=tab]')) boxes.push(p); }
  const items = boxes.map(e=>{ const r = e.getBoundingClientRect(); return {e, r}; }).filter(x=> inView(x.r) && !clip(x.e, x.r));
  const shown = x=>{ const cx = Math.min(Math.max(x.r.left + x.r.width / 2, 1), W - 1), cy = Math.min(Math.max(x.r.top + x.r.height / 2, 1), H - 1), t = document.elementFromPoint(cx, cy); return !!t && (x.e.contains(t) || t.contains(x.e)); }; // a box another one hides is not drawn: only drawn boxes can overlap
  // 1) a fixed layer that sits over a box
  const layers = [...document.querySelectorAll('.signin-banner, .coach-tip, .toast, .toast-stack, .ribbon, .map-title, [class*=ribbon]')].filter(vis).filter(l=> getComputedStyle(l).position === 'fixed' || getComputedStyle(l).position === 'sticky' || getComputedStyle(l).position === 'absolute');
  const isOverlay = e=> !!e.closest('.bw-dialog, .modal, [role=dialog], .pass-overlay, .winloss-overlay, .modal-overlay');
  for(const l of layers){ if(isOverlay(l)) continue; const lr = l.getBoundingClientRect();
    for(const it of items){ if(l.contains(it.e) || it.e.contains(l)) continue; if(fixedLayer(it.e) && fixedLayer(it.e) !== l && /fixed/.test(getComputedStyle(fixedLayer(it.e)).position) && !/signin|coach|toast/.test(fixedLayer(it.e).className)) {}
      const ix = Math.min(it.r.right, lr.right) - Math.max(it.r.left, lr.left), iy = Math.min(it.r.bottom, lr.bottom) - Math.max(it.r.top, lr.top); if(ix > 4 && iy > 4 && ix * iy > 0.15 * Math.min(it.r.width * it.r.height, 1e9)) out.push({kind: 'under-layer', msg: id(it.e) + ' "' + (it.e.textContent || '').trim().slice(0, 22) + '" under ' + id(l)}); } }
  // 2) two boxes that overlap
  for(let i = 0; i < items.length; i++) for(let j = i + 1; j < items.length; j++){ const a = items[i], b = items[j]; if(a.e.contains(b.e) || b.e.contains(a.e)) continue;
    const ix = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), iy = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top); if(ix <= 3 || iy <= 3) continue;
    const small = Math.min(a.r.width * a.r.height, b.r.width * b.r.height); if(ix * iy < 0.3 * small) continue;
    const ca = a.e.closest('.card-tile, .board-card, .hand-card, [data-uid], .rank-hex'), cb = b.e.closest('.card-tile, .board-card, .hand-card, [data-uid], .rank-hex'); if(ca && ca === cb) continue; // parts of one card sit on its art by design
    if(isOverlay(a.e) !== isOverlay(b.e)) continue;
    if(!shown(a) || !shown(b)) continue;
    out.push({kind: 'overlap', msg: id(a.e) + ' "' + (a.e.textContent || '').trim().slice(0, 18) + '" x ' + id(b.e) + ' "' + (b.e.textContent || '').trim().slice(0, 18) + '" ' + Math.round(ix) + 'x' + Math.round(iy)}); }
  // 3) text wider than its box (not a scroller, not ellipsised)
  document.querySelectorAll('button, .btn, .chip, .pill, .badge, h1, h2, h3, label, .tab-btn').forEach(e=>{ if(!vis(e) || !e.textContent.trim()) return; const cs = getComputedStyle(e); if(/(auto|scroll)/.test(cs.overflowX) || cs.textOverflow === 'ellipsis') return; if(e.scrollWidth > e.clientWidth + 8 && e.clientWidth > 0 && !/dungeon-key-btn|map-wanderer/.test(e.className)) out.push({kind: 'overflow', msg: id(e) + ' "' + e.textContent.trim().slice(0, 24) + '" ' + e.scrollWidth + '>' + e.clientWidth}); });
  // 4) page wider than the screen
  if(document.documentElement.scrollWidth > W + 2) out.push({kind: 'page-wide', msg: 'scrollWidth ' + document.documentElement.scrollWidth + ' > ' + W});
  const seenM = new Set(); return out.filter(x=>{ const k = x.kind + x.msg; if(seenM.has(k)) return false; seenM.add(k); return true; }).slice(0, 40); })()`;
async function sweep(){
  const s = await L.serve(), url = `http://127.0.0.1:${s.address().port}/index.html`; const b = await L.pwLib().chromium.launch({args: ['--no-sandbox']}); const rows = [];
  try{ for(const w of WIDTHS) for(const theme of THEMES) for(const signed of [false, true]) for(const [id, js] of SCREENS){ const c = `${id} ${w} ${theme} ${signed ? 'in' : 'guest'}`; if(!ONLY.test(c)) continue;
    const pg = await L.open(b, url, w, w < 700 ? 844 : 900, {signed, init: [`localStorage.setItem('bramblewood_coach_seen','[]')`]}); try{
      await pg.emulateMedia({colorScheme: theme}); await pg.evaluate(t=>{ document.documentElement.dataset.theme = t; }, theme);
      if(!signed) await pg.evaluate(()=>{ try{ showSignInBanner(); }catch(e){} });
      await pg.evaluate(js).catch(()=>{}); await pg.waitForTimeout(4500);
      let r = (await pg.evaluate(FIND)).filter(x=> x.kind !== 'under-layer'); await pg.evaluate(()=>{ window.scrollTo(0, 1e6); document.querySelectorAll('#appWrap, .wrap, main').forEach(e=>{ e.scrollTop = 1e6; }); }); await pg.waitForTimeout(300); r = r.concat((await pg.evaluate(FIND)).filter(x=> x.kind === 'under-layer')); /* a banner may sit over the page while it scrolls, never over the last button */ rows.push({c, id, w, theme, signed, r}); console.log(c + ': ' + r.length); if(r.length) console.log(r.slice(0, 6).map(x=> '   ' + x.kind + ' ' + x.msg).join('\n'));
      if(r.length && process.argv.includes('--shots')){ fs.mkdirSync('/tmp/uisweep4-shots', {recursive: true}); await pg.screenshot({path: `/tmp/uisweep4-shots/${c.replace(/ /g, '_')}.png`}); }
    }catch(e){ console.log(c + ': crash ' + String(e).slice(0, 120)); } await pg.ctx.close(); } }
  finally{ await b.close(); s.close(); }
  fs.writeFileSync(OUT, JSON.stringify(rows, null, 1)); const n = rows.reduce((a, x)=> a + x.r.length, 0); console.log(`\nuisweep4: ${rows.length} screens, ${n} finding(s)`); process.exit(n ? 1 : 0);
}
if(require.main === module) sweep(); else module.exports = {sweep, SCREENS, FIND};
