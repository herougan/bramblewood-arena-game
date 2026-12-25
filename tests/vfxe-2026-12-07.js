#!/usr/bin/env node
// 2026-12-07 (package VFXE, owner 14:13 "one additional vfx/card vfx/shader"): the card close-up's holographic foil shader.
//   1. files: the foil layer in bramblewood-shaders.js (stepped on the art's grid, mouse / finger only, ~15 fps), the two hooks in openCardDetail, the CSS block right
//      after VFXD's, the Lab entry, the catalogue section at the end, CHANGELOG, run-all.sh
//   2. the built page at 390 px (WebGL by SwiftShader): Common none, Rare light, Epic full, a Shiny copy full; one GL context reused across opens and freed on close;
//      Effects Low, reduced motion and no WebGL mount nothing; the band follows a touch; no deviceorientation permission is asked
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); return !!c; };

// ---- 1. files
const S = rd('bramblewood-shaders.js'), A = rd('arena_app.js'), T = rd('arena_template.html'), man = rd('tools/effects-lab/manifest/vfxe.js'), cat = rd('docs/effects-catalogue.md');
const frag = S.slice(S.indexOf('const FOIL_FRAG'), S.indexOf('}`;', S.indexOf('const FOIL_FRAG')));
ok(/floor\(iu\*u_grid\)/.test(frag) && /floor\(clamp\(1\.0 - abs\(x\)\/0\.34, 0\.0, 1\.0\)\*4\.0\)\/4\.0/.test(frag) && /\*6\.0\)\/6\.0/.test(frag), 'shader: worked out per art cell, the band in four steps and six hue steps (no smooth gradient)');
ok(/fingerClient = \[e\.clientX, e\.clientY\]/.test(S) && !/deviceorientation[^\n]*fingerClient/.test(S) && /l\.foil \? fingerClient : pointerClient/.test(S) && !/requestPermission/.test(S), 'shader: the foil follows mouse or finger only (the tilt sensor never moves it, no permission asked)');
ok(/frameNo & \(l\.foil \? 3 : 1\)/.test(S) && /preset: 'foil', className: 'vfxe-foil', scale: 0\.5/.test(S), 'shader: the foil draws at about 15 fps, half resolution');
ok(/const api = \{[^}]*\bfoil, foilOff, foilStrength\b/.test(S), 'shader: foil, foilOff and foilStrength exported');
{ const L = A.split('\n'), i = L.findIndex(l=> l.startsWith('function openCardDetail(')), j = L.findIndex((l, k)=> k > i && l.startsWith('}')), body = L.slice(i, j).join('\n');
  ok((body.match(/BramblewoodShaders\.foil\(/g) || []).length === 1 && (body.match(/BramblewoodShaders\.foilOff\(\)/g) || []).length === 1 && (A.match(/BramblewoodShaders\.foil(Off)?\(/g) || []).length === 2,
    'app: one hook in openCardDetail and one in its close, none elsewhere');
  ok(/shadersEnabled\(\) && fxAtLeast\('med'\) \? overlay\.querySelector\('\.cd-dc \.dc-front \.ico'\) : null/.test(body) && /tier: cardRarityTier\(d\)/.test(body) && /c && c\.shiny/.test(body), 'app: the hook gates on shaders and Effects Medium, passes the tier and the Shiny / foil flag'); }
const css = T.slice(T.indexOf('/* VFXE:BEGIN */'), T.indexOf('/* VFXE:END */'));
ok(/\/\* VFXD:END \*\/\n\/\* VFXE:BEGIN \*\//.test(T) && (T.match(/VFXE:BEGIN/g) || []).length === 1 && /\.vfxe-foil\{[^}]*image-rendering:pixelated/.test(css) && !/filter\s*:|mix-blend-mode|animation\s*:|:has\(/.test(css), 'CSS: one VFXE block right after VFXD\'s, pixelated, no filter / blend / animation');
ok((()=>{ try{ new Function(man); return true; }catch(e){ console.log('   ', e.message); return false; } })() && /id:'fun-vfxe-foil'/.test(man) && ['VE', 'VER', 'VES', 'VEC', 'VEL'].every(k=> man.includes(`key:'${k}'`)), 'Lab: fun-vfxe-foil parses, 5 variants');
// 2026-12-08 (coordinator): later packages append sections below it; check its own section instead of the last one
const vfxeSec = cat.slice(cat.indexOf('## 2026-12-07 additions (package VFXE)')); ok(cat.includes('## 2026-12-07 additions (package VFXE)') && /foilStrength/.test(vfxeSec.slice(0, vfxeSec.indexOf('\n## ', 4) > 0 ? vfxeSec.indexOf('\n## ', 4) : undefined)), 'catalogue: the VFXE section');
ok(/Package VFXE/.test(rd('docs/CHANGELOG.md')) && /tests\/vfxe-2026-12-07\.js/.test(rd('tests/run-all.sh')), 'CHANGELOG, run-all.sh');

// ---- 2. the built page
function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_shaders_v1','on');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));"
  + "window.__perm = 0; try{ if(window.DeviceOrientationEvent) DeviceOrientationEvent.requestPermission = ()=>{ window.__perm++; return Promise.resolve('denied'); }; }catch(e){}";
// a card of each tier with a picture; a Common that we own a Shiny copy of
const PICK = `(()=>{ const ds = Object.values(getCardDefs()).filter(d=> d.art), by = t=> (ds.find(d=> cardRarityTier(d) === t) || {}).id;
  const o = {common: by('common'), rare: by('rare'), epic: by('epic') || by('legendary'), shiny: ds.filter(d=> cardRarityTier(d) === 'common')[3].id};
  myCardCopies[o.shiny] = [{uid:'vfxe-test', shiny:true}]; return o; })()`;
const STATE = `(()=>{ const L = [...BramblewoodShaders._layers].filter(l=> l.foil); return {n: L.length, k: L[0] ? L[0].intensity : 0, ready: !!(L[0] && L[0].ready), drawn: !!(L[0] && L[0].drawn),
  inArt: !!document.querySelector('#cardDetailOverlay .dc-front .ico > canvas.vfxe-foil'), gl: L[0] ? L[0].gl : null}; })()`;
(async()=>{
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
    fs.readFile(f, (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port;
  const b = await pw().chromium.launch({executablePath: EXE, args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist']}); const errs = [];
  const open = async(reduce, touch)=>{ const pg = await b.newPage({viewport: {width: 390, height: 844}, reducedMotion: reduce ? 'reduce' : 'no-preference', hasTouch: !!touch});
    pg.on('pageerror', e=> errs.push(String(e))); await pg.addInitScript(SKIP); await pg.goto(`http://127.0.0.1:${port}/`);
    await pg.waitForFunction(()=> typeof openCardDetail === 'function' && window.BramblewoodShaders && BramblewoodShaders.foil, null, {timeout: 120000});
    await pg.evaluate(()=>{ try{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); }catch(e){} switchTab('codex'); }); return pg; };
  // waits (up to 5 s: a busy box) for a foil, if one mounted, to draw its first frame
  const show = async(pg, id)=>{ await pg.evaluate(id=> openCardDetail(id, {codex: true}), id); await pg.waitForTimeout(300);
    await pg.waitForFunction(()=> [...BramblewoodShaders._layers].filter(l=> l.foil).every(l=> l.drawn), null, {timeout: 5000}).catch(()=>{}); return pg.evaluate(STATE.replace(', gl: L[0] ? L[0].gl : null', '')); };
  const close = pg=> pg.evaluate(()=>{ const c = document.getElementById('cdCloseXBtn'); if(c) c.click(); });
  try{
    const pg = await open(false); const ids = await pg.evaluate(PICK);
    ok(await pg.evaluate(()=> BramblewoodShaders.isSupported()), 'page: WebGL is there (SwiftShader)');
    ok(await pg.evaluate(()=> [['common', 0], ['uncommon', 0], ['quest', 0], ['rare', 0.5], ['superrare', 0.5], ['epic', 1], ['mythic', 1], ['common', 1, true], [undefined, 0]].every(([t, k, s])=> BramblewoodShaders.foilStrength(t, s) === k)),
      'page: strength Common / Uncommon / Quest 0, Rare / Super Rare 0.5, Epic / Mythic 1, a Shiny Common 1');
    const c = await show(pg, ids.common); ok(c.n === 0 && !c.inArt, `page: a Common close-up has no foil (${JSON.stringify(c)})`);
    const r = await show(pg, ids.rare); ok(r.n === 1 && r.k === 0.5 && r.ready && r.drawn && r.inArt, `page: a Rare gets the light foil, drawn over its art (${JSON.stringify(r)})`);
    await pg.evaluate(()=>{ window.__gl = [...BramblewoodShaders._layers].find(l=> l.foil).gl; });
    const e = await show(pg, ids.epic); ok(e.n === 1 && e.k === 1 && e.inArt, `page: an Epic gets the full foil (${JSON.stringify(e)})`);
    const s = await show(pg, ids.shiny); ok(s.n === 1 && s.k === 1 && s.inArt, `page: a Shiny copy of a Common gets the full foil (${JSON.stringify(s)})`);
    ok(await pg.evaluate(()=> [...BramblewoodShaders._layers].filter(l=> l.foil).length === 1 && [...BramblewoodShaders._layers].find(l=> l.foil).gl === window.__gl && document.querySelectorAll('canvas.vfxe-foil').length === 1),
      'page: one GL context, reused from card to card');
    await close(pg); await pg.waitForTimeout(150);
    ok(await pg.evaluate(()=> [...BramblewoodShaders._layers].every(l=> !l.foil) && !document.querySelector('canvas.vfxe-foil') && !window.__gl.isContextLost()), 'page: the close leaves no foil layer and no canvas; the context is parked, not lost (2026-12-16 PERF3)');
    { const e2 = await show(pg, ids.epic); ok(e2.n === 1 && await pg.evaluate(()=> [...BramblewoodShaders._layers].find(l=> l.foil).gl === window.__gl), 'page: a reopen takes the parked context'); await close(pg); await pg.waitForTimeout(150); }
    await pg.evaluate(()=>{ localStorage.setItem('bramblewood_fx_level', 'low'); try{ applyFxLevel(); }catch(e){} });
    const lo = await show(pg, ids.epic); ok(lo.n === 0, `page: Effects Low mounts no shader (the CSS foil only) (${JSON.stringify(lo)})`); await close(pg);
    await pg.evaluate(()=>{ localStorage.setItem('bramblewood_fx_level', 'high'); try{ applyFxLevel(); }catch(e){} BramblewoodShaders.isSupported = ()=> false; });
    const nw = await show(pg, ids.epic); ok(nw.n === 0, `page: no WebGL mounts nothing (the CSS foil stays) (${JSON.stringify(nw)})`); await close(pg);
    await pg.close();
    const rp = await open(true); const rids = await rp.evaluate(PICK);
    const rm = await show(rp, rids.epic); ok(rm.n === 0, `page: reduced motion mounts nothing (${JSON.stringify(rm)})`); await rp.close();
    // a touch moves the band: the layer's eased pointer heads for the finger (left edge of the art -> negative x)
    const tp = await open(false, true); const tids = await tp.evaluate(PICK); await show(tp, tids.epic);
    const box = await tp.evaluate(()=>{ const b = document.querySelector('#cardDetailOverlay .dc-front .ico').getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; });
    const cdp = await tp.context().newCDPSession(tp), pt = (type, x)=> cdp.send('Input.dispatchTouchEvent', {type, touchPoints: type === 'touchEnd' ? [] : [{x, y: box[1] + box[3]*0.5}]});
    await pt('touchStart', box[0] + box[2]*0.5); for(let k = 1; k <= 6; k++){ await pt('touchMove', box[0] + box[2]*(0.5 - k*0.07)); await tp.waitForTimeout(60); } await tp.waitForTimeout(500);
    const mx = await tp.evaluate(()=> [...BramblewoodShaders._layers].find(l=> l.foil).mouse[0]); await pt('touchEnd');
    ok(mx < -0.3, `page: the band follows a finger (eased x ${mx.toFixed(2)})`);
    ok(await tp.evaluate(()=> window.__perm === 0), 'page: no deviceorientation permission is asked');
    await tp.close();
    ok(!errs.length, 'page: no errors' + (errs.length ? ' (' + errs.slice(0, 2).join(' | ') + ')' : ''));
  }catch(e){ ok(false, 'page run: ' + (e && e.stack || e)); }
  await b.close(); srv.close();
  console.log(fail ? `vfxe: ${fail} of ${n} FAILED` : `vfxe: ${n} checks OK`); process.exit(fail ? 1 : 0);
})();
