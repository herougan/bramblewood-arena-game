// 2026-12-16 (package MODESWEEP1): the sweep's harness: a static server, a page with the error taps, the generic checks.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), cp = require('child_process');
const ROOT = path.join(__dirname, '..', '..');
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2'};
function pwLib(){ try{ return require('playwright'); }catch(e){ return require(path.join(cp.execSync('npm root -g').toString().trim(), 'playwright')); } }
const serve = ()=> new Promise(res=>{ const s = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html'; const f = path.join(ROOT, p);
  fs.readFile(f, (e, b)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); r.end(b); }); }); s.listen(0, '127.0.0.1', ()=> res(s)); });
// the player has seen the tutorials and tips; the sweep starts where a returning player does
const SKIP = "localStorage.setItem('bramblewood_arena_tutorial_done','1'); localStorage.setItem('bramblewood_tutorial2_done_v1','1'); localStorage.setItem('bramblewood_pitch_open_v1','1'); localStorage.setItem('bramblewood_world_open_v1','1');"
  + "localStorage.setItem('bramblewood_arena_faction','otters'); localStorage.setItem('bramblewood_map_revealed_v1','[\"*\"]'); sessionStorage.setItem('bramblewood_seen_splash','1');"
  + "localStorage.setItem('bramblewood_coach_seen', JSON.stringify(['wait','lumber','leader','handLimit','g-peek','skill-flying','castle-shield']));";
const DECK = {'ash-moth':1, 'pit-glutton':1, 'tide-spirit':1, 'cinder-gecko':2, 'ember-jackal':2, 'magma-wraith':1, 'firefly-swarm':1, 'pumice-beetle':1, 'puppeteer-imp':1, 'ember-centipede':1,
  'ash-cloud-condor':1, 'magma-salamander':1, 'sulfur-vent-crab':1, 'ashwing-ptarmigan':1, 'blackmass-acolyte':1, 'the-contradiction':1, 'ossuary-lammergeier':1, 'rimefire-salamander':1};
const FAKE_SB = `(()=>{ const user = {id:'00000000-0000-0000-0000-0000000000aa', email:'tester@example.invalid', is_anonymous:false, user_metadata:{}, app_metadata:{provider:'email'}};
  const session = {user, access_token:'x', refresh_token:'y', expires_at: Math.floor(Date.now()/1000) + 3600}; const res = d=> Promise.resolve({data:d, error:null, count:0});
  const chain = d=> new Proxy(function(){}, {get(t, k){ if(k === 'then') return (a, b)=> res(d).then(a, b); if(k === 'catch') return b=> res(d).catch(b); return ()=> chain(d); }, apply(){ return chain(d); }});
  const auth = new Proxy({}, {get(t, k){ if(k === 'getSession') return ()=> res({session}); if(k === 'getUser') return ()=> res({user}); if(k === 'onAuthStateChange') return ()=> ({data:{subscription:{unsubscribe(){}}}}); return ()=> res({user, session}); }});
  window.__adminCalls = 0;
  const client = {auth, rpc(name){ if(name !== 'is_app_admin') return chain(null); window.__adminCalls++; const f = +(sessionStorage.getItem('fakeFail') || 0); if(f) sessionStorage.setItem('fakeFail', String(f - 1));
      return new Promise(r=> setTimeout(()=> r(f ? {data:null, error:{message:'JWT expired'}} : {data:true, error:null}), +(sessionStorage.getItem('fakeMs') || 300))); },
    from(){ return chain([]); }, channel(){ const c = {on(){ return c; }, subscribe(){ return c; }, send(){ return Promise.resolve(); }, track(){ return Promise.resolve(); }, unsubscribe(){ return Promise.resolve(); }, presenceState(){ return {}; }}; return c; },
    removeChannel(){ return Promise.resolve(); }, removeAllChannels(){}, storage: new Proxy({}, {get(){ return ()=> chain(null); }}), functions: {invoke: ()=> res(null)}};
  Object.defineProperty(window, 'supabase', {get(){ return {createClient: ()=> client}; }, set(v){}, configurable:false}); })();`;
const sleep = ms=> new Promise(r=> setTimeout(r, ms));
// one browser, a page per case; findings go to out.findings as {case, w, kind, msg}
async function open(b, url, w, h, o){ o = o || {};
  const ctx = await b.newContext({viewport: {width: w, height: h}, isMobile: w < 700, hasTouch: w < 700, deviceScaleFactor: 1});
  const pg = await ctx.newPage(); pg.ctx = ctx; pg.errs = [];
  pg.on('pageerror', e=> pg.errs.push('pageerror: ' + String(e).slice(0, 200)));
  pg.on('console', m=>{ if(m.type() === 'error'){ const t = m.text(); if(!/Failed to load resource|net::ERR_(INTERNET_DISCONNECTED|BLOCKED_BY_CLIENT|FAILED|NAME_NOT_RESOLVED)|favicon|GSI_LOGGER/i.test(t)) pg.errs.push('console.error: ' + t.slice(0, 200)); } });
  // the sweep never touches the live database: every supabase.co request is stopped, and one made after boot is a finding
  await ctx.route(/supabase\.co/, r=> r.abort()); pg.live = false;
  pg.on('request', rq=>{ if(pg.live && /supabase\.co/.test(rq.url())) pg.errs.push('supabase request: ' + rq.method() + ' ' + rq.url().slice(0, 90)); });
  pg.on('dialog', d=>{ pg.errs.push('native-dialog: ' + d.type() + ' "' + d.message().slice(0, 80) + '"'); d.dismiss().catch(()=>{}); });
  if(o.signed) await pg.addInitScript(PLAIN_SB);
  for(const x of (o.init || [])) await pg.addInitScript(x);
  await pg.addInitScript(SKIP); await pg.goto(url); await pg.waitForTimeout(o.boot || 2500);
  await pg.evaluate(async({deck})=>{ try{ await cloudInitPromise; }catch(e){}
    Object.keys(CARD_DEFS_BASELINE).forEach(id=>{ delete CARD_DEFS_BASELINE[id].unattainable; if(liveCards[id]) delete liveCards[id].unattainable; }); try{ invalidateCardDefs(); }catch(e){}
    FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); myDeckCounts = Object.assign({}, deck); Object.entries(deck).forEach(([id, k])=>{ for(let i = 0; i < k; i++) unlockCardForPlayer(id, 'test'); });
    myLeaderId = 'thistle-baron'; myCurrencies.energy = 60; saveCurrencies && saveCurrencies(); saveEnergyState({current: 60, lastRegenAt: Date.now()}); refreshEnergyHud();
    { const pl = pushLog; pushLog = ev=>{ window.__logN = (window.__logN || 0) + 1; return pl(ev); }; } /* the sweep's "is anything still happening" counter */ window.showCoachTip = ()=>{}; window.maybeShowCoachTip = ()=>{}; try{ skipTriggerLesson(); }catch(e){} }, {deck: DECK});
  pg.live = true; return pg; }
// ---- generic checks on what is on screen now (a visible, laid-out box) ----
// 2026-12-16 (package UISWEEP4): vis / W / id are shared with tools/ui/overlaps.js
const HELPERS = `const vis = e=>{ const r = e.getBoundingClientRect(); if(r.width < 4 || r.height < 4) return false; const cs = getComputedStyle(e);
    if(cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity < 0.1) return false; for(let p = e; p && p !== document.body; p = p.parentElement){ const c = getComputedStyle(p); if(c.display === 'none' || c.visibility === 'hidden' || (+c.opacity === 0)) return false; } return true; };
  const W = innerWidth, id = e=> (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\\s+/).slice(0, 2).join('.') : '') || e.tagName;`;
const SCAN = `(()=>{ const out = []; ${HELPERS}
  // text that runs out of its box: a clipped or overflowing label (not a scroller)
  // 2026-12-19 (SWEEP1219): the text itself must run out (a Range over it, plus the padding); a ::before tap area (A11Y2's 40 px ring on the
  // deck's 22 px minus) widens scrollWidth without any text running out
  const textOut = (e, cs)=>{ const rg = document.createRange(); rg.selectNodeContents(e); return rg.getBoundingClientRect().width + (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0) > e.clientWidth + 3; };
  document.querySelectorAll('button, .btn, .chip, .tab-btn, .pill, .badge, h1, h2, h3, .card-name, .tile-name, label').forEach(e=>{ if(!vis(e) || !e.textContent.trim()) return; const cs = getComputedStyle(e);
    if(/(auto|scroll)/.test(cs.overflowX)) return; if(cs.textOverflow === 'ellipsis') return; if(e.scrollWidth > e.clientWidth + 3 && e.clientWidth > 0 && !e.querySelector('svg, img, canvas') && textOut(e, cs))
      out.push({kind: 'overflow', msg: id(e) + ' "' + e.textContent.trim().slice(0, 30) + '" ' + e.scrollWidth + '>' + e.clientWidth}); });
  // a control outside the screen sideways
  document.querySelectorAll('button, a[href], input, select, [role=button]').forEach(e=>{ if(!vis(e)) return; const r = e.getBoundingClientRect(); if(r.left < -2 || r.right > W + 2){ let p = e, scr = false; while(p = p.parentElement){ const c = getComputedStyle(p); if(/(auto|scroll)/.test(c.overflowX) && p.scrollWidth > p.clientWidth){ scr = true; break; } } if(!scr) out.push({kind: 'offscreen', msg: id(e) + ' x ' + Math.round(r.left) + '..' + Math.round(r.right) + ' of ' + W}); } });
  // a control that something else covers at its centre (only when no dialog is open)
  if(![...document.querySelectorAll('.bw-dialog, .modal, [role=dialog], .confirm-wrap, .coach-tip, .vs-screen, .winloss-overlay, .pass-overlay, .modal-overlay, .dlg-lines' /* 2026-12-19 (SWEEP1219): a story line (its replies and timer) sits over the screen like a coach tip */)].some(vis)) document.querySelectorAll('button, .btn, .tab-btn').forEach(e=>{ if(!vis(e) || e.disabled) return; const r = e.getBoundingClientRect();
    if(r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > W) return; let p = e, clipped = false; while(p = p.parentElement){ const c = getComputedStyle(p); if(/(auto|scroll|hidden)/.test(c.overflowY + c.overflowX)){ const q = p.getBoundingClientRect(); if(r.top < q.top - 1 || r.bottom > q.bottom + 1 || r.left < q.left - 1 || r.right > q.right + 1){ clipped = true; break; } } } if(clipped) return;
    const x = Math.min(Math.max(r.left + r.width / 2, 1), W - 1), y = Math.min(Math.max(r.top + r.height / 2, 1), innerHeight - 1), t = document.elementFromPoint(x, y);
    /* 2026-12-25 (BATCHFIX2): the shop's counter is a sticky bottom sheet (UISWARM1-SHOP); goods under it are fine only if scrolling to them uncovers them, which is checked here */
    if(t && t.closest('.shop-stall') && !e.closest('.shop-stall')){ const sx = scrollX, sy = scrollY; e.scrollIntoView({block: 'center', behavior: 'instant'}); const q = e.getBoundingClientRect(), u = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); window.scrollTo({left: sx, top: sy, behavior: 'instant'}); if(u && (u === e || e.contains(u))) return; }
    if(t && t !== e && !e.contains(t) && !(t.closest('#nav3Tabs') && ![...(function*(){ for(let q = e; q && q !== document.body; q = q.parentElement) yield q; })()].some(q=> /fixed|sticky/.test(getComputedStyle(q).position))) && !t.contains(e) && getComputedStyle(t).pointerEvents !== 'none' && !t.closest('.pass-overlay, .winloss-overlay, .rr-dim, .rr-stage, .signin-banner, .toast, #toastHost, .toast-stack, .topbar, .level-up, .lvl-up, .cn-root' /* 2026-12-19 (SWEEP1219): a board cinematic (AV1-CINE) covers the board for its 2-6 s on purpose; a tap skips it */)) out.push({kind: 'covered', msg: id(e) + ' "' + e.textContent.trim().slice(0, 24) + '" under ' + id(t)}); }); // 2026-12-18 (UIUX1-A): scrolling content passes under the fixed bottom bar; it is not covered once scrolled
  return out.slice(0, 12); })()`;
// 2026-12-19 (SWEEP1219): UIUX1-E parks the HUD's #skipZone / #quitMatchBtn off screen in layouts A / C; a player presses the fight bar's
// Pass (fightPassEl) and its 🚪 #n3fQuit (tap twice). The sweep presses what the player sees (a click on the parked ones timed out: "Pass does nothing").
const PASS_JS = `(()=>{ const e = typeof fightPassEl === 'function' ? fightPassEl() : document.getElementById('skipZone'); return e && e.id ? '#' + e.id : '#skipZone'; })()`;
const QUIT_JS = `(()=>{ const q = document.getElementById('n3fQuit'), r = q && !q.hidden && q.getBoundingClientRect(); return r && r.width && r.right > 0 && r.left < innerWidth ? '#n3fQuit' : '#quitMatchBtn'; })()`;
const PLAIN_SB = FAKE_SB.replace('{data:true, error:null}', '{data:false, error:null}'); // the signed-in tester is not an admin
module.exports = {HELPERS, FAKE_SB: PLAIN_SB, ROOT, pwLib, serve, open, SCAN, DECK, sleep, SKIP, PASS_JS, QUIT_JS};
