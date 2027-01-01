#!/usr/bin/env node
'use strict';
// 2027-01-01 (package OPT22, ledger C5): what a fight's redraws cost. A seeded fight on Map 20; each turn a card is played (playCardByUid), then the round
// resolves. Every renderMatchUI / renderBoard / renderHand is timed with its style and layout (a forced read after it), and the elements it put into the
// page are counted (those still in it when it returns). Sums per turn, medians over the turns.
//   bash tools/pipeline/locked.sh --class ui node tools/perf/redraw.js [--root <built repo>] [--cpu 4] [--turns 4] [--width 390] [--json out.json]
const path = require('path'), fs = require('fs'), args = process.argv.slice(2), opt = (k, d)=>{ const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const ROOT = path.resolve(opt('--root', path.join(__dirname, '..', '..'))), CPU = +opt('--cpu', 4), TURNS = +opt('--turns', 4), W = +opt('--width', 390), OUT = opt('--json', ''); process.chdir(ROOT);
const L = require(path.join(ROOT, 'tools/audit/lib.js')), src = fs.readFileSync('tests/perf2-2026-11-11.js', 'utf8');
const lit = n=>{ const j = src.indexOf('const ' + n + ' = ') + n.length + 9, q = src[j]; let k = j + 1; while(src[k] !== q || src[k - 1] === '\\') k++; return eval(src.slice(j, k + 1)); };
const WRAP = `window.__rd = []; (()=>{ let depth = 0; for(const n of ['renderMatchUI', 'renderBoard', 'renderHand']){ const f = window[n]; window[n] = function(){
  const added = [], mo = new MutationObserver(()=>{}); if(!depth) mo.observe(document.getElementById('view-play'), {childList: true, subtree: true}); depth++; const TS = '#rowMine > .board-card, #rowEnemy > .board-card, #handStrip > [data-handuid]', was = depth === 1 ? new Set(document.querySelectorAll(TS)) : null; const t0 = performance.now();
  try{ return f.apply(this, arguments); } finally { depth--; if(!depth){ const js = performance.now() - t0; document.body.offsetHeight; const all = performance.now() - t0;
    const seen = new Set(); mo.takeRecords().forEach(r=> r.addedNodes.forEach(x=>{ if(x.nodeType === 1 && x.isConnected){ seen.add(x); x.querySelectorAll('*').forEach(y=> seen.add(y)); } })); mo.disconnect(); const now = [...document.querySelectorAll(TS)]; __rd.push({n, js, ms: all, els: seen.size, tiles: now.length, kept: now.filter(x=> was.has(x)).length}); } } }; } })()`;
const med = a=>{ const s = a.slice().sort((x, y)=> x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
(async()=>{ const S = await L.serve(), b = await L.launch(), ctx = await b.newContext({viewport: {width: W, height: 800}, isMobile: W < 700, hasTouch: W < 700}), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e=> errs.push(String(e.message || e)));
  await pg.addInitScript(lit('SKIP') + `localStorage.setItem('bramblewood_fx_level', 'high'); localStorage.setItem('bramblewood_fx_auto', 'off'); Math.random = (s=> ()=> (s = (s * 16807) % 2147483647) / 2147483647)(11);`);
  await pg.goto('http://127.0.0.1:' + S.port + '/index.html'); await pg.waitForFunction("typeof startConquestMatch === 'function'", null, {timeout: 180000}); await pg.waitForTimeout(3000); await pg.evaluate(lit('OWN'));
  await pg.evaluate(`(async()=>{ adminModeEnabled = true; forcedNextSeed = 777; switchTab('play'); const m = CONQUEST_MAPS.find(x=> mapNumberOf(x.id) === 20 && !x.sub); startConquestMatch(m.id, m.nodes.find(n=> n.kind === 'skirmish').key, {skipEnergyCost: true, noOpener: true}); })()`);
  await pg.waitForTimeout(6000); await pg.evaluate(()=>{ try{ skipTriggerLesson(); }catch(e){} }); await pg.evaluate(WRAP);
  const cdp = await ctx.newCDPSession(pg); await cdp.send('Emulation.setCPUThrottlingRate', {rate: CPU});
  // --stub (OPT24): the same turns with everything that reads the page to move things taken out (the glides, the hand's centring, the rect capture, the draw flip): the most any cheaper reading could save
  if(args.includes('--stub')) await pg.evaluate(()=>{ window.glideBoardCardsBatch = window.glideFromRect = window.handCentre = window.drawFlipNewHandCards = ()=>{}; window.captureBoardCardRects = ()=> null; });
  if(opt('--css', '')) await pg.addStyleTag({content: opt('--css', '')}); // OPT25: an ablation, what a turn costs with some style rules on top
  await cdp.send('Performance.enable'); const MET = ['TaskDuration', 'LayoutDuration', 'RecalcStyleDuration'], metrics = async()=> Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x=> [x.name, x.value]));
  const turns = []; const PROF = args.includes('--prof'); if(PROF){ await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', {interval: 300}); await cdp.send('Profiler.start'); }
  for(let k = 0; k < TURNS; k++){
    const m0 = await metrics(); const r = await pg.evaluate(async()=>{ const m = matchState, W = ms=> new Promise(r=> setTimeout(r, ms)); if(m.over) return null; const pl = m.players[1], c = pl.hand.find(h=> m.engine.canPlay(pl, h.defId, h.uid));
      __rd.length = 0; const r0 = m.round, T0 = performance.now(); if(c) playCardByUid(c.uid, 'left'); else skipTurn(); await W(100); while(m.round === r0 && !m.over && performance.now() - T0 < 90000) await W(100); for(let i = 0; i < 300 && m.resolving; i++) await W(100); await W(1500);
      return {played: !!c, calls: __rd.slice()}; });
    if(!r) break; const m1 = await metrics(); r.main = Object.fromEntries(MET.map(k=> [k, (m1[k] - m0[k]) * 1000])); turns.push(r); }
  if(PROF){ const {profile: P} = await cdp.send('Profiler.stop'); const by = new Map(P.nodes.map(n=> [n.id, n])), par = new Map(); P.nodes.forEach(n=> (n.children || []).forEach(c=> par.set(c, n.id)));
    const nm = f=> (f.functionName || '?') + (f.url ? '@' + f.url.split('/').pop().split('.')[0] + ':' + (f.lineNumber + 1) : ''), inc = {}, own = {}; let tot = 0;
    P.samples.forEach((id, i)=>{ const ms = (P.timeDeltas[i] || 0) / 1000, st = []; for(let x = id; x; x = par.get(x)) st.push(by.get(x).callFrame); const at = st.findIndex(f=> /^render(MatchUI|Board|Hand)$/.test(f.functionName)); if(at < 0) return; tot += ms;
      own[nm(st[0])] = (own[nm(st[0])] || 0) + ms; const seen = new Set(); st.slice(0, at + 1).forEach(f=>{ const k = nm(f); if(!seen.has(k)){ seen.add(k); inc[k] = (inc[k] || 0) + ms; } }); });
    const t = (o, n)=> Object.entries(o).sort((x, y)=> y[1] - x[1]).slice(0, n).map(([k, v])=> v.toFixed(0) + ' ' + k).join('\n  ');
    console.log('in renderers, all turns: ' + tot.toFixed(0) + ' ms\n inclusive:\n  ' + t(inc, 30) + '\n own:\n  ' + t(own, 20)); }
  const sum = (t, n, k)=> t.calls.filter(c=> !n || c.n === n).reduce((a, c)=> a + c[k], 0), res = {turns: turns.length, played: turns.filter(t=> t.played).length};
  for(const n of ['renderMatchUI', 'renderBoard', 'renderHand', '']) res[n || 'all'] = {calls: med(turns.map(t=> t.calls.filter(c=> !n || c.n === n).length)), js: Math.round(med(turns.map(t=> sum(t, n, 'js')))), ms: Math.round(med(turns.map(t=> sum(t, n, 'ms')))), els: med(turns.map(t=> sum(t, n, 'els')))};
  res.turnMain = Object.fromEntries(MET.map(k=> [k, Math.round(med(turns.map(t=> t.main[k])))])); // the whole turn's main thread, ms: all tasks, and layout and style inside them
  res.calls = turns.map(t=> t.calls.map(c=> `${c.n.slice(6)} ${Math.round(c.ms)} ${c.kept}/${c.tiles}`).join(', ')); res.first = turns[0] && turns[0].calls.map(c=> `${c.n.slice(6)} ${Math.round(c.ms)}ms ${c.els}el`).join(', '); res.errors = [...new Set(errs)].slice(0, 3);
  console.log(JSON.stringify(res, null, 1)); if(OUT) fs.writeFileSync(OUT, JSON.stringify(res));
  await b.close(); S.srv.close(); process.exit(0); })().catch(e=>{ console.error(e); process.exit(1); });
