#!/usr/bin/env node
// 2026-12-31 (package OPT5): which functions of the built page run on the start paths (Chrome precise coverage), so tools/build/hot.json is measured and
// not guessed. Writes {path name: {script stem: [start offsets of functions that ran]}} and prints what each script holds that never runs.
//   bash tools/pipeline/locked.sh --class ui node tools/perf/start_cover.js [--json /tmp/cover.json] [--only regex] [--merge]
// --merge adds what ran to the names in tools/build/hot.json (rebuild with BW_HOT=0 first: the app's functions must be in their files).
// The signed-in paths need tests/lib/fake-supabase.js (package OPT2); without it they are skipped and said so.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), cp = require('child_process');
const ROOT = path.join(__dirname, '../..'), args = process.argv.slice(2), opt = (k, d)=>{ const i = args.indexOf(k); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
function pw(){ try{ return require('playwright'); }catch(e){ return require(path.join(cp.execSync('npm root -g').toString().trim(), 'playwright')); } }
const EXE = '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
const serve = ()=> new Promise(res=>{ const s = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(p)] || 'application/octet-stream'}); r.end(d); }); }); s.listen(0, '127.0.0.1', ()=> res({url: 'http://127.0.0.1:' + s.address().port + '/', close: ()=> s.close()})); });
const DONE = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_name_chosen_v1','1'); localStorage.setItem('bramblewood_arena_profile','{\"name\":\"Test Otter\"}'); localStorage.setItem('bramblewood_arena_faction','otters');";
const wait = (pg, ms)=> pg.waitForTimeout(ms);
const click = async (pg, sel)=>{ try{ await pg.click(sel, {timeout: 4000}); return true; }catch(e){ return false; } };
async function firstVisit(pg){ await wait(pg, 5000); await click(pg, '#loginSubmitBtn'); await wait(pg, 4000); await click(pg, '#factionOtterBtn'); await wait(pg, 6000); await pg.mouse.click(200, 400); await wait(pg, 2000); }
async function returning(pg){ await wait(pg, 7000); if(!await click(pg, '#homeExploreBtn')) console.log('  the map was not opened'); await wait(pg, 4000); await click(pg, '#brandHomeBtn'); await wait(pg, 2000); }
const PATHS = {
  first390: {w: 390, go: firstVisit}, first1366: {w: 1366, go: firstVisit},
  back390: {w: 390, init: DONE, go: returning}, back1366: {w: 1366, init: DONE, go: returning},
  zh: {w: 390, init: DONE + "localStorage.setItem('bramblewood_lang_v1','zh-Hans');", go: returning},
  zhFirst: {w: 390, init: "localStorage.setItem('bramblewood_lang_v1','zh-Hans');", go: firstVisit},
  reduced: {w: 390, init: DONE, reduced: true, go: returning},
  low: {w: 1366, init: DONE + "localStorage.setItem('bramblewood_fx_level','low');", go: returning},
  dark: {w: 390, init: DONE, dark: true, go: returning},
  resume: {w: 390, init: DONE, go: async (pg, cdp)=>{ await wait(pg, 6000); await pg.evaluate("switchTab('play'); startConquestMatch('m1','0-2')"); await wait(pg, 5000); await cdp.send('Profiler.takePreciseCoverage'); await pg.reload(); await wait(pg, 8000); }}, // only what the reload runs counts
  // data-dependent: whatever card is on a start screen (the splash's fan, Home's next fight, the hand) must draw from hot functions
  tiles: {w: 390, init: DONE, go: async pg=>{ await wait(pg, 7000); await pg.evaluate("Object.values(getCardDefs()).forEach(d=>{ if(!d) return; for(const o of [{}, {inPlay: true}]) cardTileHTML(d, o); try{ detailCardHTML(d, {}); }catch(e){} holoClass(d); })"); }},
  veteran: {w: 390, init: DONE, go: async pg=>{ await wait(pg, 6000); await pg.evaluate("FEATURE_SPOTS.forEach(s=>{ try{ unlockFeature(s.key); }catch(e){} })"); await pg.reload(); await returning(pg); }},
  signed: {w: 390, signed: true, go: returning}, signedDesk: {w: 1366, signed: true, go: returning},
};
(async()=>{
  const b = await pw().chromium.launch({executablePath: fs.existsSync(EXE) ? EXE : undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
  const site = await serve(), only = new RegExp(opt('--only', '.')), out = {};
  for(const [name, P] of Object.entries(PATHS)){
    if(!only.test(name)) continue;
    let S = null, st = site, cx;
    if(P.signed){ let F; try{ F = require(path.join(ROOT, 'tests/lib/fake-supabase.js')); }catch(e){ console.log(name, 'SKIPPED: no fake-supabase'); continue; }
      const uid = '11111111-1111-4111-8111-111111111111'; S = await F.fakeSupabase({uid, latency: 30}); S.db.profiles.push({id: uid, display_name: 'Test Otter'}); st = await F.serveBuild(S); cx = await F.device(b, S, uid); }
    else cx = await b.newContext({viewport: {width: P.w, height: P.w < 700 ? 844 : 768}, reducedMotion: P.reduced ? 'reduce' : 'no-preference', colorScheme: P.dark ? 'dark' : 'light'});
    if(P.signed) {} else if(P.init) await cx.addInitScript('try{' + P.init + '}catch(e){}');
    const pg = await cx.newPage(), cdp = await cx.newCDPSession(pg), errs = []; pg.on('pageerror', e=> errs.push(String(e.message).slice(0, 120)));
    if(P.signed) await pg.setViewportSize({width: P.w, height: P.w < 700 ? 844 : 768});
    await cdp.send('Profiler.enable'); await cdp.send('Profiler.startPreciseCoverage', {callCount: false, detailed: false});
    await pg.goto(st.url); await P.go(pg, cdp);
    const r = await cdp.send('Profiler.takePreciseCoverage'), got = {};
    for(const s of r.result){ const m = /\/assets\/js\/([\w-]+)\.[0-9a-f]{10}\.js$/.exec(s.url.split('?')[0]); if(!m) continue;
      got[m[1]] = s.functions.filter(f=> f.ranges[0].count > 0).map(f=> f.ranges[0].startOffset); }
    out[name] = got; console.log(name, Object.values(got).reduce((a, x)=> a + x.length, 0), 'functions ran', errs.length ? 'ERRORS ' + JSON.stringify(errs.slice(0, 3)) : '');
    await cx.close(); if(S){ S.close(); st.close(); }
  }
  await b.close(); site.close();
  fs.writeFileSync(opt('--json', '/tmp/bw-cover.json'), JSON.stringify(out));
  if(args.includes('--merge')){ const acorn = require('/opt/npm-tools/node_modules/acorn'), cold = [];
    for(const f of fs.readdirSync(path.join(ROOT, 'assets/js'))){ const m = /^((?:appf|appc)\d+)\./.exec(f); if(!m) continue; const ran = new Set(); for(const p of Object.values(out)) (p[m[1]] || []).forEach(x=> ran.add(x));
      for(const n of acorn.parse(fs.readFileSync(path.join(ROOT, 'assets/js', f), 'utf8'), {ecmaVersion: 'latest'}).body) if(n.type === 'FunctionDeclaration' && !ran.has(n.start) && !ran.has(n.start + 6)) cold.push(n.id.name); } // + 6: "async "
    fs.writeFileSync(path.join(ROOT, 'tools/build/cold.json'), JSON.stringify(cold.sort()).replace(/","/g, '",\n"') + '\n'); console.log('tools/build/cold.json:', cold.length, 'names'); }
})().catch(e=>{ console.error(e); process.exit(1); });
