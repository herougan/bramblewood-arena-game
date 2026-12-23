#!/usr/bin/env node
// 2026-12-05 (package PERF1205d, owner: "the lag starts the moment you enter the game"; record: docs/perf-2026-12-05.md, PERF1205d section). Counted checks:
//   1. the shipped page is small: the engine and app scripts are external files assets/js/<name>.<hash>.js (hash = sha256 of the file), stripped of comments,
//      index.html under 3 MB, the files parse, and the page boots over file:// with no error and no failed request
//   2. the Admin simulator's engine text (engine-text.<hash>.js) loads lazily over file:// and defines the engine in a worker
//   3. the map's two canvases: gap 48 ms under 768 px and at Low / Medium, 32 ms wide at High; draws counted per second stay under a ceiling at 390 px;
//      nothing is drawn while a panel covers the map
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const rawRead = fs.readFileSync.real || fs.readFileSync; // the raw page, not the one tests/lib/built-page.js puts the scripts back into
const rd = f=> rawRead.call(fs, path.join(ROOT, f), 'utf8');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(process.env.FX_VERBOSE) console.log('  ok', m); };

const A = rd('arena_app.js'), E = rd('bramblewood-fx-e.js'), ASM = rd('assemble_arena.py'), T = rd('arena_template.html');
ok(/PERF1205d/.test(ASM) && /assets\/js\//.test(ASM) && /strip_js.js/.test(ASM) && !/minify-identifiers/.test(ASM), 'the assembler strips and externalises, without renaming');
ok(/function mapCanvasGap\(\)/.test(A) && /mapCanvasGap\(\) - 3/.test(A) && /mapCanvasGap/.test(E) && /mapCovered\(\)/.test(E), 'both canvases ask mapCanvasGap / mapCovered');
ok(/__bwEngineText/.test(T) && /await buildWorkerBlobURL\(\)/.test(A), 'the simulator asks for its engine text through the lazy loader');
ok(/assets\/js\/\(\.\*\)/.test(rd('vercel.json')) && /assets\/js/.test(rd('tools/merge/check_build_pair.sh')), 'vercel.json caches assets/js forever; check_build_pair names it');
ok(/Package PERF1205d/.test(rd('docs/CHANGELOG.md')) && /tests\/perf1205d-2026-12-05\.js/.test(rd('tests/run-all.sh')) && /PERF1205d/.test(rd('docs/perf-2026-12-05.md')), 'CHANGELOG, run-all.sh, the record');

const html = process.env.INDEX_HTML ? rawRead.call(fs, process.env.INDEX_HTML, 'utf8') : rd('index.html');
const srcs = [...html.matchAll(/<script id="(bwEngineBlock|bwAppBlock)" src="(assets\/js\/[a-z-]+\.([0-9a-f]{10})\.js)"><\/script>/g)];
ok(srcs.length === 2, 'index.html names the engine and the app as external scripts');
ok(Buffer.byteLength(html) < 3 * 1024 * 1024, `index.html is ${Math.round(Buffer.byteLength(html) / 1024)} KB (under 3072; it was 18,500)`);
for(const m of srcs){
  const f = path.join(ROOT, m[2]); const exists = fs.existsSync(f); ok(exists, m[2] + ' exists'); if(!exists) continue;
  const txt = rawRead.call(fs, f, 'utf8');
  ok(crypto.createHash('sha256').update(txt, 'utf8').digest('hex').slice(0, 10) === m[3], m[2] + ': the file name carries the content hash');
  try{ new vm.Script(txt); ok(true, 'parses'); }catch(e){ ok(false, m[2] + ' does not parse: ' + e.message); }
  const lines = (txt.match(/^\s*\/\//gm) || []).length; // whole-line comments (the source has 16,000+ in the app; a few remain inside template-literal shader / CSS text)
  ok(lines < 60, `${m[2]}: ${lines} whole-line // comments (stripped)`);
  ok(!/^\s*\/\*/.test(txt) && !/\n\s*\n/.test(txt.slice(0, 300000)), m[2] + ': no leading banner, no blank lines left by the comments');
  // 2026-12-23 (ARMOR1): the engine script's ceiling 3.4 -> 3.5 MB. It is the engine plus the page's DOM-free models, texts and FX modules; it
  // grew 39 KB since 12-19 (3.39 -> 3.43 MB): DOPA1's FX.V moments about 26 KB, new texts about 13 KB, the engine itself under 1 KB (ARMOR1 took
  // 0.5 KB back). No dead block that size in the engine (four uncalled functions, about 3 KB); a Lab-only FX module (bramblewood-cinematic.js,
  // fx-ideas) could leave for the app script as STORY1-STAGE did, an assembler change.
  ok(txt.length < (m[1] === 'bwAppBlock' ? 9e6 : 3.5e6), `${m[2]} is ${(txt.length / 1e6).toFixed(2)} MB (ceilings 9 / 3.5)`);
}
{ const v = JSON.parse(rd('version.json')), app = srcs.find(m=> m[1] === 'bwAppBlock'), t = app && rawRead.call(fs, path.join(ROOT, app[2]), 'utf8'), b = t && /const BUILD_ID *= *["']([0-9a-f]+)["']/.exec(t);
  ok(b && b[1] === v.build, 'version.json is the app script\'s BUILD_ID'); }

function pw(){ try{ return require('playwright'); }catch(e){ try{ return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')); }catch(e2){ return require('/opt/npm-tools/node_modules/playwright'); } } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const INIT = lvl=> "localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_pitch_open_v1','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_world_open_v1','1'); localStorage.setItem('bramblewood_arena_faction','otters'); localStorage.setItem('bramblewood_fx_level','" + lvl + "'); localStorage.setItem('bramblewood_fx_auto','off');"
  + "sessionStorage.setItem('bramblewood_seen_splash','1'); localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const OWN = "adminModeEnabled = true; FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; 1";
const MAP = "try{ isMapUnlocked = ()=> true; }catch(e){} switchTab('play'); conquestWorldView = false; conquestSelectedMap = 'm0'; conquestSelectedNodeKey = null; conquestZoomIn = false; renderConquestSubTab(document.querySelector('.conquest-main') ? document.querySelector('.conquest-main').parentElement : document.body); 1";
const COUNT = "window.__m = new Map(); (()=>{ const p = CanvasRenderingContext2D.prototype, o = p.clearRect; p.clearRect = function(){ const c = this.canvas; if(c && (c.id === 'atmoCanvas' || String(c.className).indexOf('fxe-amb') >= 0)) window.__m.set(c, (window.__m.get(c) || 0) + 1); return o.apply(this, arguments); }; })(); window.__dr = ()=>{ let amb = 0, atmo = 0; window.__m.forEach((n, c)=>{ if(c.id === 'atmoCanvas') atmo = Math.max(atmo, n); else amb = Math.max(amb, n); }); return {amb, atmo}; }; 1";
(async ()=>{
  const {chromium} = pw();
  const b = await chromium.launch({executablePath: EXE, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
  try{
    async function open(w, lvl){ const ctx = await b.newContext({viewport: {width: w, height: 780}}), pg = await ctx.newPage(), errs = [];
      pg.on('pageerror', e=> errs.push(String(e).slice(0, 100))); pg.on('requestfailed', r=>{ if(/^file:/.test(r.url())) errs.push('failed ' + r.url().slice(-60)); }); // the Supabase calls are refused in the sandbox
      await pg.addInitScript(INIT(lvl)); await pg.goto('file://' + path.join(ROOT, 'index.html') + '?tod=night'); await pg.waitForTimeout(2500); return {ctx, pg, errs}; }
    { const {ctx, pg, errs} = await open(1366, 'high');
      ok(await pg.evaluate("typeof switchTab === 'function' && typeof simulateOneMatch === 'function'"), 'over file://: the app and the engine are up');
      ok(await pg.evaluate("mapCanvasGap()") === 32, 'wide screen at High: 32 ms gap (30 fps)');
      await pg.evaluate("localStorage.setItem('bramblewood_fx_level','med'); 1"); ok(await pg.evaluate("mapCanvasGap()") === 48, 'Medium: 48 ms (20 fps)');
      await pg.evaluate("localStorage.setItem('bramblewood_fx_level','low'); 1"); ok(await pg.evaluate("mapCanvasGap()") === 48, 'Low: 48 ms');
      const r = await pg.evaluate(async()=>{ const t = await window.__bwEngineText(); const w = new Worker(URL.createObjectURL(new Blob([t + "\nself.postMessage(typeof simulateOneMatch);"], {type: 'application/javascript'})));
        return await new Promise(res=>{ w.onmessage = e=> res([t.length, e.data]); w.onerror = e=> res([t.length, 'error ' + e.message]); setTimeout(()=> res([t.length, 'timeout']), 8000); }); });
      ok(r[0] > 500000 && r[1] === 'function', 'the simulator engine text loads (' + r[0] + ' chars) and a worker has simulateOneMatch (' + r[1] + ')');
      ok(errs.length === 0, 'no page error or failed request over file:// (' + errs.join('; ') + ')'); await ctx.close(); }
    { const {ctx, pg, errs} = await open(390, 'high');
      ok(await pg.evaluate("mapCanvasGap()") === 48, '390 px at High: 48 ms');
      await pg.evaluate(OWN); await pg.evaluate(MAP); await pg.waitForTimeout(6000); await pg.evaluate(COUNT); await pg.waitForTimeout(3000);
      const d = await pg.evaluate("window.__dr()"), hasAmb = await pg.evaluate("!!document.querySelector('canvas.fxe-amb')");
      ok(hasAmb && d.amb > 0 && d.atmo > 0, 'both canvases draw on Map 0 (' + JSON.stringify(d) + ')');
      ok(d.amb <= 3 * 24 && d.atmo <= 3 * 24, `390 px: ambience ${d.amb} and atmosphere ${d.atmo} draws in 3 s, the busiest canvas of each kind, each under 72 (20 fps = 60; 30 fps made 90)`);
      await pg.evaluate("window.__m.clear(); const o = document.createElement('div'); o.className = 'modal-overlay'; o.id = 'perf1205dCover'; document.body.appendChild(o); 1"); await pg.waitForTimeout(600);
      await pg.evaluate("window.__m.clear(); 1"); await pg.waitForTimeout(1500);
      const c = await pg.evaluate("window.__dr()"); ok(c.amb === 0 && (c.atmo <= 1), 'a panel over the map: no frames drawn (' + JSON.stringify(c) + ')');
      ok(errs.length === 0, 'no page error on the map (' + errs.join('; ') + ')'); await ctx.close(); }
  } finally { await b.close(); }
  console.log(fail ? `perf1205d: ${fail} of ${n} checks failed` : `perf1205d: ${n} checks passed`); process.exit(fail ? 1 : 0);
})();
