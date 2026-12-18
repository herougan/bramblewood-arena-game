// 2026-12-18 (UIUX1-B, UIFILTER1-1): counts the worded controls on a screen's first view and the longest row of text chips: node tools/ui/chips.js [--widths 390,1366] [--js "switchTab('codex')"] [--root "#view-codex"] [--sheet filters|sort|more]
// A worded control is a visible button / select / input / link / role=button|tab with 2+ letters in its text (or the chosen option, or the placeholder) inside the first screen (--root limits it).
// A row is the worded controls that share one parent and one top (within 4 px); the rule is at most 8 worded controls and no row of more than 3 (the open sheet is measured too).
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..', '..');
const SCAN = root=> `(()=>{ const R = document.querySelector(${JSON.stringify(root)}) || document.body, vh = innerHeight, vw = innerWidth, L = /\\p{L}{2}/u;
  const els = [...R.querySelectorAll('button, select, input:not([type=hidden]):not([type=checkbox]), a[href], [role=button], [role=tab]')].filter(e=>{ if(e.closest('[hidden], [inert]')) return false;
    const r = e.getBoundingClientRect(), s = getComputedStyle(e); if(s.visibility === 'hidden' || s.display === 'none' || r.width < 4 || r.height < 4 || r.top >= vh || r.bottom <= 0 || r.left >= vw || r.right <= 0) return false;
    const t = e.tagName === 'SELECT' ? (e.selectedOptions[0] || {}).textContent : e.tagName === 'INPUT' ? (e.value || e.placeholder) : e.innerText; return L.test(String(t || '').replace(/\\d+/g, '')); });
  const rows = new Map(); els.forEach(e=>{ const k = (e.parentElement.id || e.parentElement.className) + '|' + Math.round(e.getBoundingClientRect().top / 4); rows.set(k, (rows.get(k) || 0) + 1); });
  return {worded: els.length, maxRow: Math.max(0, ...rows.values()), items: els.map(e=> (e.id || e.className || e.tagName).toString().slice(0, 30))}; })()`;
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','low');";
// measure(page, root) -> {worded, maxRow, items}; withSheet(page, key, fn) opens a Codex sheet (data-ib key) and measures inside .bw-sheet.
async function measure(page, root){ return page.evaluate(SCAN(root || 'body')); }
async function session(width, js, fn){
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const b = await pw().chromium.launch({executablePath: EXE});
  try{ const pg = await b.newPage({viewport: {width, height: 844}}); await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${srv.address().port}/`);
    await pg.waitForFunction(()=> typeof switchTab === 'function' && typeof bwSheet === 'function', null, {timeout: 120000});
    await pg.evaluate(()=>{ try{ window.showCoachTip = ()=>{}; FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); }catch(e){} }); await pg.evaluate(js); await pg.waitForTimeout(900); return await fn(pg); } finally{ await b.close(); srv.close(); }
}
module.exports = {measure, session, SCAN};
if(require.main === module){
  const arg = (k, d)=>{ const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
  (async()=>{ for(const w of arg('widths', '390,1366').split(',').map(Number)){
    const r = await session(w, arg('js', "switchTab('codex')"), async pg=>{ const out = {screen: await measure(pg, arg('root', '#view-codex'))};
      for(const k of ['filters', 'sort', 'more']){ const bt = await pg.$(`[data-ib="${k}"]`); if(!bt) continue; await bt.click(); await pg.waitForTimeout(400); out[k] = await measure(pg, '.bw-sheet'); await pg.evaluate(()=> bwSheetClose()); } return out; });
    console.log(w, JSON.stringify(r, (k, v)=> k === 'items' ? undefined : v)); } })();
}
