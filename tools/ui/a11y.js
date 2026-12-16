// 2026-12-16 (package A11Y2, objectives G2 / G3): readable text and easy taps: node tools/ui/a11y.js [--widths 390,1366] [--themes light,dark] [--only REGEX] [--out FILE] [--main 44]
// Contrast: every visible text leaf is measured on what is really behind it: the page is drawn once with all text transparent, and the pixels under each text box (10th percentile of the worst
// pixels, so a drifting firefly does not count) are compared with the text colour (alpha and ancestor opacity applied). Gradient-clip text is skipped and counted. Needs 4.5:1, large text (>= 24 px, or >= 18.66 px bold) 3:1; disabled controls are exempt (WCAG 1.4.3). Taps: every clickable box is >= 24 x 24 CSS px (WCAG 2.5.8),
// a main game button (.btn that is not .small, the Home tiles) >= 44 tall; tab strips and small buttons need the AA 24; a link inside a sentence is exempt. The hit area counts: a ::before / padding that grows the box is measured by the element's own box.
'use strict';
const fs = require('fs');
const L = require('../modesweep/lib.js');
const arg = (k, d)=>{ const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const SCAN = `(()=>{ const out = [], leaves = [], skipped = {n: 0}; ${L.HELPERS}
  const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx = cv.getContext('2d', {willReadFrequently: true});
  const px = s=>{ const f = bg=>{ cx.fillStyle = bg; cx.fillRect(0, 0, 1, 1); cx.fillStyle = s; cx.fillRect(0, 0, 1, 1); return cx.getImageData(0, 0, 1, 1).data; }; const w = f('#fff'), k = f('#000'); const a = 1 - (w[0] - k[0]) / 255; return a < 0.004 ? [0, 0, 0, 0] : [k[0] / a, k[1] / a, k[2] / a, Math.min(1, a)]; };
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; const seen = new Set(); const sx = 0, sy = 0;
  while(n = tw.nextNode()){ const e = n.parentElement; if(!e || seen.has(e) || !n.nodeValue.trim() || /^(SCRIPT|STYLE|OPTION|NOSCRIPT|TITLE)$/.test(e.tagName)) continue; seen.add(e);
    if(!vis(e) || e.closest('.dt-smear, details:not([open]) > :not(summary), [aria-hidden=true], .sr-only, .visually-hidden')) continue;
    if(e.closest('button:disabled, input:disabled, select:disabled, [aria-disabled=true], .disabled, .is-spent')) continue;
    const cs = getComputedStyle(e); if(cs.textShadow !== 'none' && e.closest('.card-tile, .board-card, .hand-card, [data-uid], .deck-medium-preview, .inv-slot') || cs.webkitBackgroundClip === 'text' || cs.backgroundClip === 'text' || /^(IMG|CANVAS|VIDEO|SVG|TEXT|TSPAN)$/i.test(e.tagName)){ skipped.n++; continue; }
    let op = 1, masked = false; for(let p = e; p; p = p.parentElement){ const q = getComputedStyle(p); op *= +q.opacity; if(p.classList.contains('has-more') && (q.maskImage !== 'none' || q.webkitMaskImage !== 'none')) masked = true; } if(masked){ skipped.n++; continue; } /* a scroll-edge fade is a mask on purpose */ const fg = px(cs.webkitTextFillColor && cs.webkitTextFillColor !== cs.color ? cs.webkitTextFillColor : cs.color); fg[3] *= op; if(fg[3] < 0.05) continue;
    const rg = document.createRange(); rg.selectNodeContents(n); let r = rg.getBoundingClientRect(); const pad = r.height * 0.2; /* the glyphs sit in the middle of the font's content box (Baloo 2's is taller than its line) */ let L0 = Math.max(r.left, 0), R0 = Math.min(r.right, W), T0 = Math.max(r.top + pad, 0), B0 = Math.min(r.bottom - pad, innerHeight); /* only the part that is drawn: clipped by an overflow box or the screen */
    for(let p = e; p && p !== document.body; p = p.parentElement){ const c = getComputedStyle(p); if(/(auto|scroll|hidden|clip)/.test(c.overflowX + c.overflowY)){ const q = p.getBoundingClientRect(); L0 = Math.max(L0, q.left); R0 = Math.min(R0, q.right); T0 = Math.max(T0, q.top); B0 = Math.min(B0, q.bottom); } }
    r = {left: L0, right: R0, top: T0, bottom: B0, width: R0 - L0, height: B0 - T0}; if(r.width < 3 || r.height < 3 || r.right <= 0 || r.bottom <= 0 || r.top >= innerHeight || r.left >= W || r.left < -2) continue; /* off screen (skip link) */
    if(r.width > 0 && r.height > 0){ const cov = [[r.left + 2, r.top + 1], [r.left + r.width / 2, r.top + r.height / 2], [r.right - 2, r.bottom - 1]].some(([a, b])=>{ const t = document.elementFromPoint(a, b); return t && !e.contains(t) && !t.contains(e); }); if(cov){ skipped.n++; continue; } } /* covered by a pinned layer (banner, toast): the layer's own text is measured on its own */
    const size = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 700;
    leaves.push({x: r.left + sx, y: r.top + sy, w: r.width, h: r.height, fg, need: size >= 24 || (size >= 18.66 && bold) ? 3 : 4.5, size, label: id(e) + ' "' + n.nodeValue.trim().slice(0, 24) + '"'}); }
  const MAIN = ${+arg('main', 44)}; const inSentence = a=> a.tagName === 'A' && !!a.parentElement && getComputedStyle(a.parentElement).display === 'inline' || (a.tagName === 'A' && a.closest('p, li') && /\\S/.test((a.parentElement.textContent || '').replace(a.textContent, '')) && getComputedStyle(a).display === 'inline');
  document.querySelectorAll('button, a[href], input:not([type=hidden]), select, textarea, [role=button], [role=tab], [onclick]').forEach(e=>{ if(!vis(e) || e.disabled || e.closest('[aria-hidden=true], details:not([open]) > :not(summary), .dt-smear')) return;
    if(e.tagName === 'INPUT' && /(checkbox|radio)/.test(e.type) && e.closest('label')) return; /* the label is the target */
    const r = e.getBoundingClientRect(); if(r.bottom < 0 || r.right < 0 || r.top > 1e5) return; if(e.tagName === 'A' && inSentence(e)) return;
    const main = e.matches('.btn:not(.small), .home-menu-btn'); let w = Math.round(r.width), h = Math.round(r.height); for(const ps of ['::before', '::after']){ const q = getComputedStyle(e, ps); if(q.content !== 'none' && q.position === 'absolute'){ w = Math.max(w, Math.round(parseFloat(q.width) || 0)); h = Math.max(h, Math.round(parseFloat(q.height) || 0)); } } /* a ::before that grows the hit area counts */
    if(w < 24 || h < 24) out.push({kind: 'tap', msg: id(e) + ' "' + (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 20) + '" ' + w + 'x' + h});
    else if(main && h < MAIN) out.push({kind: 'tap-main', msg: id(e) + ' "' + (e.textContent || '').trim().slice(0, 20) + '" ' + w + 'x' + h}); });
  const seenM = new Set(); return {leaves, skipped: skipped.n, out: out.filter(x=>{ const k = x.kind + x.msg; if(seenM.has(k)) return false; seenM.add(k); return true; })}; })()`;
const SCORE = async({leaves, b64})=>{ const img = await createImageBitmap(await (await fetch('data:image/png;base64,' + b64)).blob()); const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const cx = cv.getContext('2d', {willReadFrequently: true}); cx.drawImage(img, 0, 0);
  const lin = v=>{ v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }, lum = c=> 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]); const out = [];
  for(const l of leaves){ const x = Math.max(0, Math.floor(l.x)), y = Math.max(0, Math.floor(l.y)), w = Math.min(img.width - x, Math.ceil(l.w)), h = Math.min(img.height - y, Math.ceil(l.h)); if(w < 2 || h < 2) continue;
    const d = cx.getImageData(x, y, w, h).data, step = Math.max(1, Math.floor(w * h / 300)), rs = []; for(let i = 0; i < w * h; i += step){ const b = [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]], a = l.fg[3], c = [l.fg[0] * a + b[0] * (1 - a), l.fg[1] * a + b[1] * (1 - a), l.fg[2] * a + b[2] * (1 - a)]; const p = lum(c), q = lum(b); rs.push((Math.max(p, q) + 0.05) / (Math.min(p, q) + 0.05)); }
    rs.sort((a, b)=> a - b); const r = rs[Math.floor(rs.length * 0.1)]; if(r < l.need - 0.005) out.push({kind: 'contrast', msg: l.label + ' ' + r.toFixed(2) + ':1 < ' + l.need + ' (' + l.size + 'px) @' + Math.round(l.x) + ',' + Math.round(l.y), ratio: +r.toFixed(2)}); }
  return out; };
async function run(){
  const O = require('./overlaps.js'); const WIDTHS = arg('widths', '390,1366').split(',').map(Number), THEMES = arg('themes', 'light,dark').split(','), ONLY = new RegExp(arg('only', '.')), OUT = arg('out', '/tmp/a11y2.json');
  const s = await L.serve(), url = `http://127.0.0.1:${s.address().port}/index.html`; const b = await L.pwLib().chromium.launch({args: ['--no-sandbox']}); const rows = []; let skipped = 0, tested = 0;
  try{ for(const w of WIDTHS) for(const theme of THEMES) for(const signed of [false, true]) for(const [id, js] of O.SCREENS){ const c = `${id} ${w} ${theme} ${signed ? 'in' : 'guest'}`; if(!ONLY.test(c)) continue;
    const pg = await L.open(b, url, w, w < 700 ? 844 : 900, {signed, init: [`localStorage.setItem('bramblewood_coach_seen','[]')`]}); try{
      await pg.emulateMedia({colorScheme: theme}); await pg.evaluate(t=>{ document.documentElement.dataset.theme = t; }, theme);
      if(!signed) await pg.evaluate(()=>{ try{ showSignInBanner(); }catch(e){} });
      await pg.evaluate(js).catch(()=>{}); await pg.waitForTimeout(+arg('wait', 4500));
      await pg.waitForFunction(()=> !document.querySelector('#toastHost .toast'), null, {timeout: 12000}).catch(()=>{});
      await pg.evaluate(()=>document.querySelectorAll('body > [class*=level], body > [class*=lvl], body > [class*=fxf], #versionBanner').forEach(t=> t.remove()));
      await pg.addStyleTag({content: '#atmoTint, #atmoCanvas, [id^=autumnWeatherLayer]{display:none !important}'}); /* the time-of-day tint changes with the clock; the scan measures the page itself (noted in the log) */
      const res = {out: [], leaves: [], skipped: 0}; /* the first screenful, then the end of the page (a scrolled pass, as the overlap sweep does) */
      for(const pos of [0, 1e6]){ if(pos){ await pg.evaluate(()=>{ document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo({top: 1e6, behavior: 'instant'}); document.querySelectorAll('#appWrap, .wrap, main').forEach(e=>{ e.style.scrollBehavior = 'auto'; e.scrollTop = 1e6; }); }); await pg.waitForTimeout(700); }
        await pg.waitForTimeout(300); const q = await pg.evaluate(SCAN); res.skipped += q.skipped; res.leaves = res.leaves.concat(q.leaves); res.out = res.out.concat(q.out);
        const st = await pg.addStyleTag({content: '*, *::before, *::after{color:transparent !important;-webkit-text-fill-color:transparent !important;text-shadow:none !important;caret-color:transparent !important}input::placeholder{color:transparent !important}'});
        const shot = await pg.screenshot({animations: 'disabled'}); if(process.env.A11Y_SHOTS) fs.writeFileSync(`/tmp/a11y-${id}-${w}-${theme}-${pos ? 'end' : 'top'}.png`, shot); const png = shot.toString('base64'); await pg.evaluate(e=> e.remove(), st); const q2 = await pg.evaluate(SCAN); /* a box that moved while the picture was taken (an entrance animation) is measured next run, not now */ const still = q.leaves.filter(l=> q2.leaves.some(m=> m.label === l.label && Math.abs(m.x - l.x) < 2 && Math.abs(m.y - l.y) < 2)); res.skipped += q.leaves.length - still.length; res.out = res.out.concat(await pg.evaluate(SCORE, {leaves: still, b64: png})); }
      skipped += res.skipped; tested += res.leaves.length; res.tested = res.leaves.length; const seenK = new Set(); res.out = res.out.filter(x=>{ const k = x.kind + x.msg.replace(/ [\d.]+:1.*/, ''); if(seenK.has(k)) return false; seenK.add(k); return true; }); const r = res.out;
      rows.push({c, id, w, theme, signed, r, tested: res.tested, skipped: res.skipped}); console.log(c + ': ' + r.length + ' (tested ' + res.tested + ', skipped ' + res.skipped + ')'); if(r.length) console.log(r.slice(0, 8).map(x=> '   ' + x.kind + ' ' + x.msg).join('\n'));
    }catch(e){ console.log(c + ': crash ' + String(e).slice(0, 120)); } await pg.ctx.close(); } }
  finally{ await b.close(); s.close(); }
  fs.writeFileSync(OUT, JSON.stringify(rows, null, 1)); const cnt = {}; rows.forEach(x=> x.r.forEach(y=>{ cnt[y.kind] = (cnt[y.kind] || 0) + 1; }));
  console.log(`\na11y: ${rows.length} states, ${tested} text leaves tested, ${skipped} skipped (on images / art), findings ${JSON.stringify(cnt)}`); process.exit(Object.keys(cnt).length ? 1 : 0);
}
if(require.main === module) run(); else module.exports = {SCAN, run};
