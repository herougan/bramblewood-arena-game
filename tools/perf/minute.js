#!/usr/bin/env node
// 2026-12-31 (OPT3): what one minute of the game sends over the line: the first visit, 60 s on Home; then a first fight (30 s). Same local hosting as start_wait.js.
//   bash tools/pipeline/locked.sh --class ui node tools/perf/minute.js [--root <built repo>]
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), W = require('./start_wait.js'), i = process.argv.indexOf('--root'), ROOT = path.resolve(i > 0 ? process.argv[i + 1] : path.join(__dirname, '../..'));
(async()=>{ const state = {root: ROOT, rules: W.rules(ROOT)}, sv = await W.serve(state), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bw-min-'));
  const cx = await W.pw().chromium.launchPersistentContext(dir, {executablePath: fs.existsSync(W.EXE) ? W.EXE : undefined, viewport: {width: 1366, height: 768}, args: ['--ignore-certificate-errors-spki-list=' + sv.spki, '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost']});
  const pg = cx.pages()[0] || await cx.newPage(), cdp = await cx.newCDPSession(pg); let got = [], by = new Map(); await cdp.send('Network.enable');
  cdp.on('Network.responseReceived', e=> by.set(e.requestId, e.response.url.replace(/^https:\/\/localhost:\d+/, ''))); cdp.on('Network.loadingFinished', e=> got.push([by.get(e.requestId) || '?', e.encodedDataLength]));
  const say = t=>{ const k = {}; got.forEach(([u, n])=>{ const g = (/^\/(assets\/[a-z]+|art\/[a-z]+|fonts)/.exec(u) || [0, 'page'])[1]; k[g] = k[g] || [0, 0]; k[g][0]++; k[g][1] += n; }); const s = got.reduce((a, x)=> a + x[1], 0);
    console.log(t.padEnd(24), (s / 1e6).toFixed(2) + ' MB in ' + got.length + ' files:', Object.entries(k).sort((a, b)=> b[1][1] - a[1][1]).slice(0, 7).map(([g, [n, b]])=> `${g} ${(b / 1e6).toFixed(2)} (${n})`).join(', ')); got = []; };
  await pg.addInitScript("localStorage.setItem('bramblewood_arena_tutorial_done','1'); sessionStorage.setItem('bramblewood_seen_splash','1');");
  await pg.goto('https://localhost:' + sv.port + '/'); await pg.waitForFunction("typeof startConquestMatch === 'function' && document.readyState === 'complete'", null, {timeout: 90000}); await pg.waitForTimeout(60000); say('first minute on Home');
  await pg.evaluate(()=>{ switchTab('play'); const m = CONQUEST_MAPS.find(x=> x.id === 'm1'); startConquestMatch('m1', m.nodes.find(n=> n.kind === 'skirmish').key); }); await pg.waitForTimeout(30000); say('the first fight, 30 s'); console.log('in a fight:', await pg.evaluate(()=> !!(typeof matchState !== 'undefined' && matchState)));
  await cx.close(); sv.s.close(); fs.rmSync(dir, {recursive: true, force: true}); process.exit(0); })().catch(e=>{ console.error(e); process.exit(1); });
