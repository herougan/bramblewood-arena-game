#!/usr/bin/env node
// 2026-12-17 (package CSPENF1, owner 12-17 12:47 "3,4 ok": enforce the Content Security Policy; SECREV2 M1). Checks:
//   1. static: vercel.json sends an ENFORCING Content-Security-Policy on every route (no Report-Only left), keeps 'unsafe-inline' (one
//      assembled page), no 'unsafe-eval', no '*' or bare https: where code runs or data goes (script / connect / frame), object-src 'none';
//      no service worker in the source; the CHANGELOG, action-items follow-up and SECREV2 M1 say so.
//   2. browser: the built page served like Vercel serves it (vercel.json's headers, the CSP sent as enforcing even before the switch, so
//      this file is also the measurement) across the real flows, with 0 `securitypolicyviolation` events and 0 CSP console errors:
//      first load and the tutorial start (a fresh player), then a seeded save: Effects High (shaders), a conquest fight, a shop pack,
//      Codex, Forge, deck editor, the simulator's blob worker, a raid fight, the Expedition (a fight), the story stage (portraits), the
//      Japanese pack + Google font CSS + font file, the sound cues, Google's sign-in button (gsi), a Supabase read and a realtime connect.
//      Nothing leaves this machine: every outside request is answered here (the Supabase host as the live project answers a guest:
//      anonymous sign-in refused, public reads []; the realtime socket mocked; gsi stubbed with the four resources Google documents for
//      CSP: gsi/client script, gsi/style, a gsi/ frame, a gsi/ fetch). No sign-in, no account, no live project call.
//      Self-check: two probes the policy must block (eval, a fetch to an unlisted host) are seen by the recorder.
//   CSPENF1_VERBOSE=1 prints every request host and violation.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), HOST = 'xjctfwobcsyiztecutrb.supabase.co', VERBOSE = !!process.env.CSPENF1_VERBOSE;
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } else if(VERBOSE) console.log('  ok', m); };
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');

// ---------------------------------------------------------------- 1. static
const VJ = JSON.parse(rd('vercel.json'));
const all = VJ.headers.find(h=> h.source === '/(.*)') || {headers: []};
const enf = all.headers.find(h=> h.key === 'Content-Security-Policy');
ok(!!enf, '1. vercel.json: the every-route block sends Content-Security-Policy (enforcing)');
ok(!VJ.headers.some(b=> b.headers.some(h=> /^Content-Security-Policy-Report-Only$/i.test(h.key))), '1. no Content-Security-Policy-Report-Only header left');
ok(VJ.headers.filter(b=> b.headers.some(h=> h.key === 'Content-Security-Policy')).length === 1, '1. one CSP block (no second policy to intersect)');
const POLICY = (enf || all.headers.find(h=> /^Content-Security-Policy/.test(h.key)) || {}).value || '';
const D = {}; POLICY.split(';').map(s=> s.trim()).filter(Boolean).forEach(s=>{ const [k, ...v] = s.split(/\s+/); D[k] = v; });
ok(D['default-src'] && D['default-src'].join(' ') === "'self'", "1. default-src 'self'");
ok(D['script-src'] && D['script-src'].includes("'unsafe-inline'") && !D['script-src'].includes("'unsafe-eval'") && !D['script-src'].includes("'wasm-unsafe-eval'"), "1. script-src keeps 'unsafe-inline' (inline page), no 'unsafe-eval'");
ok(Object.values(D).every(v=> !v.includes('*')), "1. no '*' source anywhere");
ok(['script-src', 'connect-src', 'frame-src', 'worker-src', 'style-src', 'font-src'].every(k=> !(D[k] || []).some(s=> /^(https?:|wss?:|data:)$/.test(s) && !(k === 'font-src' && s === 'data:'))), '1. no bare scheme source where code runs or data goes (script / connect / frame / worker / style)');
ok((D['object-src'] || []).join() === "'none'" && (D['base-uri'] || []).join() === "'self'" && (D['frame-ancestors'] || []).join() === "'self'" && (D['form-action'] || []).join() === "'self'", "1. object-src 'none', base-uri / frame-ancestors / form-action 'self'");
ok((D['connect-src'] || []).includes('https://' + HOST) && (D['connect-src'] || []).includes('wss://' + HOST), '1. connect-src: the Supabase project (https + wss)');
ok((D['script-src'] || []).includes('https://accounts.google.com/gsi/client') && (D['frame-src'] || []).includes('https://accounts.google.com/gsi/') && (D['connect-src'] || []).includes('https://accounts.google.com/gsi/') && (D['style-src'] || []).includes('https://accounts.google.com/gsi/style'), "1. Google Identity Services' four documented sources");
const SRC = ['arena_app.js', ...fs.readdirSync(ROOT).filter(f=> /^bramblewood-.*\.js$/.test(f))].map(rd).join('\n');
ok(!/serviceWorker\s*\.\s*register/.test(SRC), '1. no service worker in the source (nothing for worker-src / a SW scope to cover)');
const BUILT = fs.existsSync(path.join(ROOT, 'index.html')) ? ['index.html', ...['assets/js', 'assets/lang'].flatMap(d=> fs.existsSync(path.join(ROOT, d)) ? fs.readdirSync(path.join(ROOT, d)).filter(f=> /\.js$/.test(f)).map(f=> d + '/' + f) : [])] : [];
const evalUse = BUILT.filter(f=> /\bnew Function\(|[^.\w$]eval\(|\bWebAssembly\.(compile|instantiate)|set(Timeout|Interval)\(\s*['"`]/.test(rd(f)));
ok(evalUse.length === 0, "1. the built page and its scripts make no string-to-code call (eval, new Function, string timers, WebAssembly): 'unsafe-eval' stays out (" + evalUse.join(', ') + ')');
ok(/cspenf1-2026-12-17/.test(rd('tests/run-all.sh')), '1. run-all.sh lists this test');
ok(/Package CSPENF1/.test(rd('docs/CHANGELOG.md')), '1. CHANGELOG entry');
ok(/CSPENF1/.test(rd('docs/action-items.md')) && /nonce|hash/i.test(rd('docs/action-items.md').split('\n').filter(l=> /CSPENF1/.test(l)).join(' ')), "1. action-items: the follow-up (drop 'unsafe-inline' with nonces / hashes)");
ok(/M1[\s\S]{0,400}(done|DONE|enforced)[\s\S]{0,200}CSPENF1|CSPENF1[\s\S]{0,400}M1/.test(rd('docs/design/secrev2-2026-12-16.md')), '1. SECREV2 M1 says it is done');

// ---------------------------------------------------------------- 2. browser
function pwLib(){ for(const p of ['playwright', '/opt/npm-tools/node_modules/playwright']){ try{ return require(p); }catch(e){} } try{ return require(path.join(cp.execSync('npm root -g').toString().trim(), 'playwright')); }catch(e){ return null; } }
// vercel.json's `source` patterns as regexes (only the forms it uses: literals, (.*), (a|b)); has / missing on the query
const srcRe = s=> new RegExp('^' + s.replace(/\(\.\*\)/g, '\u0000').replace(/\./g, '\\.').replace(/\u0000/g, '(.*)') + '$');
const MIME = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg'};
const serve = ()=> new Promise(res=>{ const s = http.createServer((q, r)=>{
  const [p0, qs] = q.url.split('?'); let p = decodeURIComponent(p0); const query = new URLSearchParams(qs || '');
  const h = {};
  VJ.headers.forEach(b=>{ if(!srcRe(b.source).test(p)) return; const cond = (arr, want)=> (arr || []).every(c=> c.type !== 'query' || query.has(c.key) === want);
    if(cond(b.has, true) && cond(b.missing, false)) b.headers.forEach(x=>{ h[x.key] = x.value; }); });
  delete h['Content-Security-Policy-Report-Only']; h['Content-Security-Policy'] = POLICY; // measured as enforcing, whatever the key in vercel.json says
  if(p === '/__cspenf1-probe.html'){ h['Content-Type'] = 'text/html'; r.writeHead(200, h); return r.end(PROBE); }
  if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
  if(!f.startsWith(ROOT + path.sep)){ r.writeHead(404); return r.end(); }
  fs.readFile(f, (e, body)=>{ if(e){ r.writeHead(404, h); return r.end(); } h['Content-Type'] = MIME[path.extname(f)] || 'application/octet-stream'; r.writeHead(200, h); r.end(body); });
}); s.listen(0, '127.0.0.1', ()=> res(s)); });

const GSI_STUB = `/* CSPENF1 stand-in for https://accounts.google.com/gsi/client: the resources Google lists for a CSP (developers.google.com/identity/gsi/web/guides/get-google-api-clientid#content_security_policy) */
(function(){ var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://accounts.google.com/gsi/style'; document.head.appendChild(l);
  window.google = {accounts: {id: {initialize: function(c){ this._c = c; }, prompt: function(){}, cancel: function(){}, disableAutoSelect: function(){},
    renderButton: function(host){ var f = document.createElement('iframe'); f.src = 'https://accounts.google.com/gsi/button?client_id=x&type=standard'; f.title = 'Sign in with Google Button'; f.style.cssText = 'width:300px;height:44px;border:0'; host.appendChild(f);
      try{ fetch('https://accounts.google.com/gsi/log?event=render', {mode: 'no-cors'}).catch(function(){}); }catch(e){} } }}}; })();`;
// the self-check page, served under the same headers: an eval and a fetch to an unlisted host, before any test-driver call (CDP's evaluate lifts
// the eval block for the page it runs in, so later evals are seen by REC's hook on eval / string timers, and new Function by the static scan above)
const PROBE = `<!doctype html><title>probe</title><script>try{ eval('1'); window.__ev = 'ran'; }catch(e){ window.__ev = e.name; } try{ fetch('https://csp-probe.invalid/x').catch(function(){}); }catch(e){}</script>`;
const INIT = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_pitch_open_v1','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_world_open_v1','1'); if(!localStorage.getItem('bramblewood_arena_faction')) localStorage.setItem('bramblewood_arena_faction','otters'); localStorage.setItem('bramblewood_fx_level','high'); localStorage.setItem('bramblewood_fx_auto','off'); sessionStorage.setItem('bramblewood_seen_splash','1');";
// every frame records violations from the first script on; __bwAllowCloud lets the Supabase client call out (to this test's answers, TESTNET1)
const REC = "window.__bwAllowCloud = true; window.__cspv = window.__cspv || []; (function(){ const note = k=>{ if(/UtilityScript/.test(new Error().stack || '')) return; (window.top.__cspv || window.__cspv).push({dir: 'script-src', uri: 'eval', src: 'hook:' + k, frame: location.host}); }; const E = window.eval; window.eval = function(x){ note('eval'); return E(x); }; ['setTimeout', 'setInterval'].forEach(k=>{ const o = window[k]; window[k] = function(fn){ if(typeof fn === 'string') note(k + '(string)'); return o.apply(this, arguments); }; }); })(); document.addEventListener('securitypolicyviolation', e=>{ (window.top.__cspv || window.__cspv).push({dir: e.effectiveDirective, uri: e.blockedURI, src: (e.sourceFile || '').split('/').pop() + ':' + e.lineNumber, sample: (e.sample || '').slice(0, 80), frame: location.host}); }, true);";

(async()=>{
  const PW = pwLib(), EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
  if(!PW || !fs.existsSync(path.join(ROOT, 'index.html'))){ console.log('  (browser part skipped: no playwright or index.html; build first)'); return end(); }
  const s = await serve(), ORIGIN = `http://127.0.0.1:${s.address().port}`;
  const b = await PW.chromium.launch(Object.assign({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']}, fs.existsSync(EXE) ? {executablePath: EXE} : {}));
  const seen = {hosts: {}, rest: 0, signup: 0, ws: 0, gsi: {}, fontCss: 0, fontFile: 0, offsite: []};
  let step = 'load'; const viol = [], consoleCsp = [], errs = [];
  const newCtx = async()=>{
    const ctx = await b.newContext({viewport: {width: 1366, height: 860}});
    await ctx.route(u=> /^https?:/.test(u.href) && !u.href.startsWith(ORIGIN), r=>{
      const u = new URL(r.request().url()), m = r.request().method(); seen.hosts[u.host] = (seen.hosts[u.host] || 0) + 1;
      if(u.host === HOST){
        if(/^\/auth\/v1\/signup/.test(u.pathname)){ seen.signup++; return r.fulfill({status: 422, contentType: 'application/json', body: '{"code":"anonymous_provider_disabled","msg":"Anonymous sign-ins are disabled"}'}); }
        if(/^\/rest\/v1\//.test(u.pathname)){ seen.rest++; return m === 'GET' || m === 'HEAD' ? r.fulfill({status: 200, contentType: 'application/json', body: '[]'}) : r.fulfill({status: 401, contentType: 'application/json', body: '{"message":"no session (test)"}'}); }
        return r.fulfill({status: 400, contentType: 'application/json', body: '{"msg":"test"}'});
      }
      if(u.host === 'accounts.google.com' && /^\/gsi\//.test(u.pathname)){ const k = u.pathname.split('/')[2]; seen.gsi[k] = (seen.gsi[k] || 0) + 1;
        if(k === 'client') return r.fulfill({status: 200, contentType: 'text/javascript', body: GSI_STUB});
        if(k === 'style') return r.fulfill({status: 200, contentType: 'text/css', body: '.gsi-test{}'});
        if(k === 'button') return r.fulfill({status: 200, contentType: 'text/html', body: '<!doctype html><button>Sign in with Google</button>'});
        return r.fulfill({status: 204, body: ''}); }
      if(u.host === 'fonts.googleapis.com'){ seen.fontCss++; const fam = (u.searchParams.get('family') || 'X').split(':')[0].replace(/\+/g, ' ');
        return r.fulfill({status: 200, contentType: 'text/css', body: `@font-face{font-family:'${fam}';font-style:normal;font-weight:500;src:url(https://fonts.gstatic.com/s/cspenf1/test.woff2) format('woff2');}`}); }
      if(u.host === 'fonts.gstatic.com'){ seen.fontFile++; return r.fulfill({status: 404, body: ''}); }
      seen.offsite.push(u.host + u.pathname.slice(0, 40)); return r.abort();
    });
    await ctx.routeWebSocket(u=> u.host === HOST, ws=>{ seen.ws++; ws.onMessage(()=>{}); }); // never connects to the server
    const pg = await ctx.newPage();
    pg.on('pageerror', e=> errs.push(`[${step}] ` + String(e && e.message || e).slice(0, 200)));
    pg.on('console', m=>{ if(/Content Security Policy|Refused to (load|execute|connect|frame|apply|create|evaluate)/i.test(m.text())) consoleCsp.push(`[${step}] ` + m.text().slice(0, 240)); });
    pg.on('worker', w=>{ try{ w.on('console', m=>{ if(/Content Security Policy|Refused to/i.test(m.text())) consoleCsp.push(`[${step} worker] ` + m.text().slice(0, 240)); }); }catch(e){} });
    pg.on('dialog', d=> d.dismiss().catch(()=>{}));
    await pg.addInitScript(REC);
    return {ctx, pg};
  };
  const drain = async(pg)=>{ const v = await pg.evaluate("window.__cspv.splice(0)").catch(()=> []); v.forEach(x=> viol.push(Object.assign({step}, x))); };
  const done = {};
  try{
    // ---- a fresh player: first load, the tutorial start
    { const {ctx, pg} = await newCtx(); const go = async(name, js, ms)=>{ step = name; try{ const r = await Promise.race([pg.evaluate(js), new Promise((_, rj)=> setTimeout(()=> rj(new Error('timed out')), 20000))]); await pg.waitForTimeout(ms || 1200); await drain(pg); return r; }catch(e){ errs.push(`[${name}] ` + String(e).slice(0, 200)); return null; } };
      step = 'probe'; await pg.goto(ORIGIN + '/__cspenf1-probe.html'); await pg.waitForTimeout(800); done.evalBlocked = await pg.evaluate("window.__ev"); await drain(pg);
      step = 'first load'; await pg.goto(ORIGIN + '/', {waitUntil: 'domcontentloaded', timeout: 180000}); await pg.waitForFunction("typeof switchTab === 'function'", null, {timeout: 180000}); await pg.waitForTimeout(4000); await drain(pg);
      done.firstLoad = await go('first load', "(async()=>{ try{ await cloudInitPromise; }catch(e){} return !!sbClient; })()", 500);
      done.tutorial = await go('tutorial start', "(()=>{ document.querySelectorAll('.splash, #splash, .vs-screen').forEach(e=>{ try{ e.click(); }catch(_){} }); if(!matchState){ try{ GUIDED_STEPS.forEach(st=> markCoachSeen(st.id)); }catch(e){} beginTutorialStage(1); } return 1; })()", 3500);
      done.tutorial = await go('tutorial start', "!!matchState", 200);
      await ctx.close(); }
    // ---- a seeded save (every map cleared), Effects High
    const {ctx, pg} = await newCtx(); await pg.addInitScript(INIT);
    const go = async(name, js, ms)=>{ step = name; try{ const r = await Promise.race([pg.evaluate(js), new Promise((_, rj)=> setTimeout(()=> rj(new Error('timed out')), 20000))]); await pg.waitForTimeout(ms || 1200); await drain(pg); return r; }catch(e){ errs.push(`[${name}] ` + String(e).slice(0, 200)); return null; } };
    step = 'seeded load'; await pg.goto(ORIGIN + '/index.html', {waitUntil: 'domcontentloaded', timeout: 180000}); await pg.waitForFunction("typeof switchTab === 'function'", null, {timeout: 180000}); await pg.waitForTimeout(1500);
    await go('seed', "(()=>{ const p = loadConquestProgress(); CONQUEST_MAPS.forEach(m=> (m.nodes||[]).forEach(n=>{ const id = conquestNodeId(m.id, n.key); if(!p.completed.includes(id)) p.completed.push(id); })); saveConquestProgress(p); try{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); }catch(e){} return 1; })()", 200);
    for(let i = 0; i < 12; i++){ const t = Date.now(); let r = 'ok'; try{ await pg.reload({waitUntil: 'domcontentloaded', timeout: 180000}); }catch(e){ r = String(e).slice(0, 80); } console.log('RELOAD', i, r, Date.now() - t, 'ms load', require('os').loadavg()[0].toFixed(1), step); await pg.waitForTimeout(i % 3 * 700); }
    process.exit(1);
    await pg.reload({waitUntil: 'domcontentloaded'}); await pg.waitForFunction("typeof switchTab === 'function'", null, {timeout: 180000}); await pg.waitForTimeout(2500); await drain(pg);
    await go('seed', "(()=>{ Object.entries(myDeckCounts||{}).forEach(([id, c])=>{ for(let i = ownedCount(id); i < c; i++) grantCardCopy(id); }); window.playDialogue0 = window.playDialogue; try{ const s = settleEnergy(); s.current = 200; saveEnergyState(s); }catch(e){} try{ skipTriggerLesson(); }catch(e){} return 1; })()", 200);
    const packs = async()=>{ for(let i = 0; i < 20; i++){ const c = await pg.evaluate("(()=>{ const o = document.getElementById('packOpenOverlay'); if(!o || o.hidden) return 0; const b = o.querySelector('#poOpenAll, #poSkip, #poDone'); if(b) b.click(); return 1; })()").catch(()=> 0); if(!c) return; await pg.waitForTimeout(700); } };
    const fight = async(name, startJs)=>{ await go(name, startJs, 1800); const started = await go(name, "(()=>{ document.querySelectorAll('.vs-screen').forEach(v=> v.click()); if(matchState){ matchState.autoplay = true; matchState.speedMult = 4; } return !!matchState; })()", 5000);
      if(started){ for(let i = 0; i < 40; i++){ const r = await go(name, "(()=>{ try{ if(typeof coachOpen !== 'undefined' && coachOpen) hideCoachTip(); }catch(e){} if(document.getElementById('wlQuitBtn') || !matchState) return 'done'; if(matchState.over || matchState.resolving || matchState.resultDecided) return 'wait'; matchState.autoplay = false; const a = adminModeEnabled; adminModeEnabled = true; adminAutoWin(); adminModeEnabled = a; return 'won'; })()", 500); if(r === 'done' || r == null) break; } }
      await packs(); await go(name, "(()=>{ const q = document.getElementById('wlQuitBtn'); if(q) q.click(); return 1; })()", 1200); await go(name, "(()=>{ if(matchState) endMatch(); switchTab('home'); return 1; })()", 600); return started; };
    await go('home (fx high)', "(()=>{ switchTab('home'); try{ BramblewoodPlaces.skip(); }catch(e){} return 1; })()", 2500);
    done.fight = await fight('conquest fight', "(()=>{ const m = CONQUEST_MAPS.find(m=> mapNumberOf(m.id)===5 && !m.sub); conquestSelectedMap = m.id; playSubTab='conquest'; switchTab('play'); startConquestMatch(m.id, m.nodes.find(n=> n.kind==='skirmish').key, {skipEnergyCost:true}); return 1; })()");
    // a shop pack, torn open by hand and flipped
    // 2026-12-24 (CSPENF1-PACK, root cause): the seeded save queues reward packs in the reveal queue (two sets of three; the second is Gloomroot, 3 cards
    // each); the first set opens at home and the fight above runs under it, packs() closes it, and the Gloomroot set opens whenever the reveal is ready
    // (map veil, title banner gone). When its opener was up at the tap, buyPack refused (the overlay is modal, as for a player; gold stayed 5000), the
    // test tore the reward pack instead and six taps finished its 3 cards onto its summary: 0 .po2-card (failed 3 of 4 runs; passed when it opened later).
    // Now the queued packs are opened and closed first, the opener must be the pack bought (paid for, its name on top), the count is the cards dealt
    // right after the tear, and the six taps must turn up 3 of them.
    await go('pack open', "(()=>{ Object.keys(CARD_DEFS_BASELINE).forEach(id=>{ delete CARD_DEFS_BASELINE[id].unattainable; if(liveCards[id]) delete liveCards[id].unattainable; }); try{ invalidateCardDefs(); }catch(e){} myCurrencies.gold = 5000; myCurrencies.gems = 500; switchTab('shop'); return 1; })()", 800);
    step = 'pack open'; for(let i = 0; i < 40; i++){ const st = await pg.evaluate("(()=>{ const o = document.getElementById('packOpenOverlay'); if(o && !o.hidden){ const b = o.querySelector('#poOpenAll, #poSkip, #poDone'); if(b) b.click(); else document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true})); return 'open'; } return packRevealBusy() ? 'queued' : ''; })()").catch(()=> ''); if(!st) break; await pg.waitForTimeout(700); }
    await drain(pg);
    // buyPack asks for an account (the shop's requireSignIn): the test stands in for one for this tap only, nothing is sent out (the Supabase host is answered here)
    step = 'pack open'; try{ const id = await pg.evaluate("(()=>{ const p = shopPacksAll().find(p=> packOnSale(p) && packPoolReady(p) && !p.anytime && p.id !== MYSTERY_PACK_ID); if(!p) return null; const s = isSignedIn; isSignedIn = ()=> true; const g = myCurrencies.gold; buyPack(p.id, null, 1); setTimeout(()=>{ isSignedIn = s; }, 2000); window.__cspPack = {name: p.name, paid: ()=> g - myCurrencies.gold === (p.cost.gold || 0)}; return p.id; })()"); await pg.waitForTimeout(2200);
      done.packBought = id && await pg.evaluate("(()=>{ const t = document.querySelector('#packOpenOverlay:not([hidden]) .po2-count'); return __cspPack.paid() && !!t && t.textContent.trim() === __cspPack.name ? true : (t ? t.textContent.trim() : 'no opener') + ' / paid ' + __cspPack.paid(); })()");
      const bx = id && await pg.locator('#poStrip').boundingBox().catch(()=> null); if(bx){ const y = bx.y + bx.height / 2; await pg.mouse.move(bx.x + 8, y); await pg.mouse.down(); for(let i = 1; i < 16; i++){ await pg.mouse.move(bx.x + 8 + i * bx.width / 14, y); await pg.waitForTimeout(16); } await pg.mouse.up(); await pg.waitForTimeout(1700); }
      done.pack = await pg.evaluate("document.querySelectorAll('#packOpenOverlay .po2-card').length"); done.packUp = 0;
      for(let i = 0; i < 6; i++){ await pg.evaluate("(()=>{ const c = document.querySelector('.po2-card.is-current'); if(c) c.click(); return 1; })()"); await pg.waitForTimeout(700); done.packUp = Math.max(done.packUp, await pg.evaluate("document.querySelectorAll('#packOpenOverlay .po2-card.is-revealed').length")); }
      await drain(pg); }catch(e){ errs.push('[pack open] ' + String(e).slice(0, 160)); }
    await packs(); await go('pack open', "(()=>{ const o = document.getElementById('packOpenOverlay'); if(o && !o.hidden){ const b = o.querySelector('#poDone, .po-close, [data-po-close]'); if(b) b.click(); } switchTab('home'); return 1; })()", 600); await packs();
    done.codex = await go('Codex', "(()=>{ homeGo('codex'); try{ BramblewoodPlaces.skip(); }catch(e){} return 1; })()", 1500);
    await go('Codex', "(()=>{ const c = document.querySelector('#view-codex .card, .codex-grid .card, [data-defid]'); if(c) c.click(); return !!c; })()", 1200);
    await go('Codex', "(()=>{ document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true})); return 1; })()", 400);
    done.forge = await go('Forge', "(()=>{ homeGo('forge'); try{ BramblewoodPlaces.skip(); }catch(e){} return 1; })()", 1500);
    done.deck = await go('deck editor', "(()=>{ homeGo('deck'); try{ BramblewoodPlaces.skip(); }catch(e){} return 1; })()", 1500);
    // the simulator: its games run in blob: workers (worker-src blob:)
    done.worker = await go('blob worker (simulator)', "(async()=>{ deckSubTab = 'sim'; switchTab('deck'); await new Promise(r=> setTimeout(r, 600)); simDecks.A = Object.assign({}, myDeckCounts); simDecks.B = Object.assign({}, myDeckCounts); simAnyDeckSize = true; renderSim(); document.getElementById('nInput').value = 40; await runSimulation(); for(let i = 0; i < 60 && simRunning; i++) await new Promise(r=> setTimeout(r, 250)); const e = document.getElementById('simRunError'); return !simRunning && !(e && !e.hidden) && !document.getElementById('resultsPanel').hidden; })()", 400);
    await go('raid page', "(()=>{ switchTab('home'); playSubTab='raid'; switchTab('play'); try{ BramblewoodPlaces.skip(); }catch(e){} return 1; })()", 1500);
    done.raid = await fight('raid fight', "(()=>{ const b = document.querySelector('[data-raid-part]:not(.is-blocked)'); if(b) b.click(); else startOfflineRaidMatch(); return 1; })()");
    // the Expedition: today's run, into its first fight (2026-12-25, TESTDEBT8: its screens are a load-on-first-use group since EXSHELL1)
    await go('Expedition', "(async()=>{ await ensureGroup('expedition'); expeditionStartRun((R, now)=> R.newDailyRun(dungeonDayIndex(), now)); playSubTab = 'expedition'; switchTab('play'); return 1; })()", 1500);
    for(let i = 0; i < 6 && !done.expedition; i++){
      await go('Expedition', "(()=>{ const b = document.querySelector('[data-ex=\"fight\"]:not([disabled]), [data-ex=\"enter\"]:not([disabled]), [data-ex=\"choose\"]:not([disabled]), [data-ex=\"skip\"]:not([disabled])'); if(b) b.click(); return 1; })()", 1500);
      done.expedition = await go('Expedition', "!!matchState", 100);
    }
    if(done.expedition) await fight('Expedition fight', "1");
    // the story stage: big portraits (art/ images, data: / blob: decodes)
    done.story = await go('story stage (portraits)', "(()=>{ const id = Object.keys(DIALOGUES).find(k=> (DIALOGUES[k].lines||[]).length >= 2); if(!id) return false; playDialogue(id, {stage: true, force: true}); return true; })()", 3000);
    await go('story stage (portraits)', "(()=>{ for(let i = 0; i < 12; i++) document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true})); return 1; })()", 800);
    // sound cues (Web Audio; nothing here should fetch)
    await go('sound', "(()=>{ try{ SoundKit.gold(); SoundKit.unlockChime(); SoundKit.woodKnock(); SoundKit.clang(); }catch(e){} return 1; })()", 1200);
    // a script language: its pack (assets/lang) and Google's font CSS + a font file
    done.lang = await go('fonts (ja)', "(async()=>{ await BramblewoodI18n.set('ja'); switchTab('home'); return document.documentElement.lang; })()", 2500);
    await go('fonts (ja)', "(async()=>{ await BramblewoodI18n.set('en'); return 1; })()", 600);
    // Google's sign-in button (gsi), then a Supabase read and a realtime connect
    done.gsi = await go('gsi button', "(async()=>{ requireSignIn('to test', ()=>{}); for(let i = 0; i < 40; i++){ if(document.querySelector('#authGateGsiHost iframe')) return true; await new Promise(r=> setTimeout(r, 200)); } return false; })()", 1500);
    await go('gsi button', "(()=>{ closeAuthGateModal(); return 1; })()", 300);
    done.read = await go('supabase read', "(async()=>{ const {data, error} = await sbClient.from('card_overrides').select('id').limit(1); return !error && Array.isArray(data); })()", 300);
    done.realtime = await go('realtime connect', "(async()=>{ const ch = sbClient.channel('cspenf1-probe'); ch.subscribe(); await new Promise(r=> setTimeout(r, 2500)); try{ await sbClient.removeChannel(ch); }catch(e){} return 1; })()", 600);
    done.sw = await go('service worker', "(async()=> !navigator.serviceWorker || (await navigator.serviceWorker.getRegistrations()).length === 0)()", 100);
    // self-check: two loads the policy must refuse, seen by the recorder (then left out of the count)
    step = 'hook probe'; await pg.evaluate("(()=>{ setTimeout(()=>{ const sc = document.createElement('script'); sc.textContent = \"try{ eval('1'); }catch(e){}\"; document.head.appendChild(sc); }, 0); return 1; })()"); await pg.waitForTimeout(300); await drain(pg);
    await ctx.close();
  }catch(e){ ok(false, '2. browser part threw: ' + String(e && e.stack || e).slice(0, 300)); }
  await b.close(); s.close();
  const probes = viol.filter(v=> v.step === 'probe'), hookProbe = viol.filter(v=> v.step === 'hook probe'), real = viol.filter(v=> !/probe$/.test(v.step)), realConsole = consoleCsp.filter(m=> !/^\[(hook )?probe/.test(m));
  if(VERBOSE){ console.log('  hosts:', JSON.stringify(seen.hosts), 'gsi:', JSON.stringify(seen.gsi), 'rest', seen.rest, 'signup', seen.signup, 'ws', seen.ws, 'fontCss', seen.fontCss, 'fontFile', seen.fontFile, 'offsite', JSON.stringify(seen.offsite.slice(0, 10))); console.log('  done:', JSON.stringify(done)); real.forEach(v=> console.log('  VIOLATION', JSON.stringify(v))); realConsole.forEach(m=> console.log('  CSP console', m)); errs.forEach(e=> console.log('  page error', e)); }
  ok(done.evalBlocked === 'EvalError' && probes.some(v=> /script-src/.test(v.dir) && v.uri === 'eval' && !/^hook/.test(v.src)) && probes.some(v=> v.dir === 'connect-src' && /csp-probe\.invalid/.test(v.uri)), `2. self-check: the policy as served blocks eval (${done.evalBlocked}) and an unlisted host, and the recorder sees both (` + JSON.stringify(probes.map(v=> v.dir + ' ' + v.uri)) + ')');
  ok(hookProbe.some(v=> /^hook:eval/.test(v.src)), '2. self-check: the eval hook sees an eval made after the driver ran (' + hookProbe.length + ')');
  ok(real.length === 0, `2. 0 securitypolicyviolation events across the flows (${real.length}): ` + real.slice(0, 5).map(v=> `[${v.step}] ${v.dir} ${v.uri} @${v.src}`).join(' | '));
  ok(realConsole.length === 0, `2. 0 CSP console errors (${realConsole.length}): ` + realConsole.slice(0, 3).join(' | '));
  ok(done.firstLoad === true && seen.signup >= 1, `2. first load: the Supabase client starts and asks once for a guest session (answered here: refused) (${done.firstLoad}, ${seen.signup})`);
  ok(done.tutorial === true, '2. the tutorial fight starts');
  ok(done.fight === true && done.raid === true, `2. a conquest fight and a raid fight ran (${done.fight}, ${done.raid})`);
  ok(done.packBought === true && done.pack >= 3 && done.packUp >= 3, `2. a shop pack bought (its own opener: ${done.packBought}), torn open by hand and its cards dealt (${done.pack}), six taps turn 3 face up (${done.packUp})`);
  ok(done.codex === 1 && done.forge === 1 && done.deck === 1, '2. Codex, Forge, deck editor drawn');
  ok(done.worker === true, `2. the simulator ran its games in blob: workers (${done.worker})`);
  ok(done.expedition === true, `2. an Expedition fight started (${done.expedition})`);
  ok(done.story === true, '2. the story stage played');
  ok(done.lang === 'ja' && seen.fontCss >= 1 && seen.fontFile >= 1, `2. the Japanese pack, Google's font CSS and a font file loaded (${done.lang}, css ${seen.fontCss}, file ${seen.fontFile})`);
  ok(done.gsi === true && seen.gsi.client >= 1 && seen.gsi.style >= 1 && seen.gsi.button >= 1 && seen.gsi.log >= 1, `2. Google's button: gsi/client, gsi/style, the gsi/ frame and a gsi/ fetch all went out (${JSON.stringify(seen.gsi)})`);
  ok(done.read === true && seen.rest >= 1, `2. a Supabase read went out and came back (${done.read}, ${seen.rest} REST requests)`);
  ok(seen.ws >= 1, `2. the realtime socket opened (wss) (${seen.ws})`);
  ok(done.sw === true, '2. no service worker registered');
  ok(seen.offsite.length === 0, '2. no request to any other outside host: ' + seen.offsite.slice(0, 5).join(', '));
  ok(errs.length === 0, `2. no page errors (${errs.length}): ` + errs.slice(0, 3).join(' | '));
  end();
})();
function end(){ console.log(fail ? `cspenf1: ${fail} of ${n} checks FAILED` : `cspenf1: ${n} checks passed`); process.exit(fail ? 1 : 0); }
