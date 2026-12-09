'use strict';
// 2026-12-06 (package AUDIT1): load size and boot time of the built page in headless Chromium, cold (empty cache) and warm (reload, same context).
// Transfer = encodedBodySize over a local server that brotlis text (the live host does too); parse / first render from navigation timing, paint timing and CDP metrics.
const L = require('./lib');
const VIEW = (m=> m ? {width: +m[1], height: +m[2]} : {width: 390, height: 780})(/^(\d+)x(\d+)$/.exec(process.env.BW_VIEW || '')); // 2026-12-09 (package LOAD2): BW_VIEW=1366x768 measures the desktop size too
const ownerOf = u=>{ const m = u.match(/\/(assets\/[a-z0-9_-]+|fonts|art|lang)\//i); const p = u.replace(/^https?:\/\/[^/]+/, '').split('?')[0];
  if(p === '/' || p === '/index.html') return 'index.html'; if(/^\/assets\/js\//.test(p)) return 'script ' + p.split('/').pop().replace(/\.[0-9a-f]{10}\./, '.*.');
  if(/^\/assets\/emoji\//.test(p)) return 'emoji'; if(/^\/fonts\//.test(p)) return 'fonts'; if(/^\/(assets\/lang|lang)\//.test(p)) return 'lang packs'; if(/^\/(art|assets\/(cards|fields|maps|castles|tex|backings|frames|scenes|npc|raids|forge))\//.test(p)) return 'art'; return 'other'; };
async function once(b, port, warmCtx, cpu){
  const ctx = warmCtx || await b.newContext({viewport: VIEW}), pg = await ctx.newPage();
  await pg.addInitScript(L.INIT);
  const cdp = await ctx.newCDPSession(pg); await cdp.send('Performance.enable');
  if(cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', {rate: cpu}); // 2026-12-09 (package CODEAI1): Lighthouse's mid-phone setting is 4x
  const res = [], errs = []; pg.on('pageerror', e=> errs.push(String(e).slice(0, 100)));
  pg.on('response', r=> res.push(r)); await pg.goto('http://127.0.0.1:' + port + '/index.html', {waitUntil: 'load'}); await pg.waitForTimeout(4000);
  const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x=> [x.name, x.value]));
  const t = await pg.evaluate(()=>{ const n = performance.getEntriesByType('navigation')[0], fcp = performance.getEntriesByName('first-contentful-paint')[0], lcp = 0;
    const rs = performance.getEntriesByType('resource').map(r=> ({u: r.name, enc: r.encodedBodySize, dec: r.decodedBodySize, xfer: r.transferSize, dur: r.duration}));
    const sc = rs.filter(r=> /\/assets\/js\//.test(r.u)).map(r=> ({u: r.u, dur: r.dur}));
    return {dcl: n.domContentLoadedEventEnd, load: n.loadEventEnd, fcp: fcp ? fcp.startTime : null, res: rs, doc: {enc: n.encodedBodySize, dec: n.decodedBodySize, xfer: n.transferSize}, scripts: sc}; });
  await pg.close(); return {t, m, errs, ctx};
}
module.exports = async function measure(runs = 3, cpu = 1){
  const S = await L.serve(), b = await L.launch(), out = {runs, cold: [], warm: []};
  try{
    for(let i = 0; i < runs; i++){
      const c = await once(b, S.port, null, cpu); out.cold.push(c);
      const w = await once(b, S.port, c.ctx, cpu); out.warm.push(w); await c.ctx.close();
    }
  } finally { await b.close(); S.srv.close(); }
  const pick = a=> ({dcl_ms: L.med(a.map(x=> x.t.dcl)), load_ms: L.med(a.map(x=> x.t.load)), fcp_ms: L.med(a.map(x=> x.t.fcp || 0)), task_ms: L.med(a.map(x=> x.m.TaskDuration * 1000)), script_ms: L.med(a.map(x=> x.m.ScriptDuration * 1000)), layout_ms: L.med(a.map(x=> x.m.LayoutDuration * 1000)), recalc_ms: L.med(a.map(x=> x.m.RecalcStyleDuration * 1000)), js_heap_mb: L.med(a.map(x=> x.m.JSHeapUsedSize / 1e6)), errors: a.reduce((s, x)=> s + x.errs.length, 0)});
  const r = out.cold[0].t, warm = out.warm[0].t, groups = {}, files = [];
  for(const x of r.res){ const o = ownerOf(x.u), g = groups[o] || (groups[o] = {files: 0, raw: 0, transfer: 0}); g.files++; g.raw += x.dec; g.transfer += x.enc || 0; files.push({file: x.u.replace(/^https?:\/\/[^/]+/, ''), raw: x.dec, transfer: x.enc || 0}); }
  const doc = {file: '/index.html', raw: r.doc.dec, transfer: r.doc.enc}; groups['index.html'] = {files: 1, raw: doc.raw, transfer: doc.transfer}; files.push(doc);
  const warmXfer = warm.res.reduce((s, x)=> s + (x.xfer || 0), 0) + (warm.doc.xfer || 0), coldXfer = files.reduce((s, f)=> s + f.transfer, 0);
  files.sort((a, c)=> c.transfer - a.transfer);
  return {cpu_throttle: cpu, note: 'headless shell, 390 px, intro skipped, local server with brotli level 5, medians of ' + runs + '; 4 s after load; art / emoji counted only as far as the first screen loads them', cold: pick(out.cold), warm: pick(out.warm), cold_transfer_bytes: coldXfer, warm_network_bytes: warmXfer, groups, top15_by_transfer: files.slice(0, 15), top15_by_raw: files.slice().sort((a, c)=> c.raw - a.raw).slice(0, 15), requests_cold: r.res.length + 1};
};
if(require.main === module) module.exports(+process.argv[2] || 3, +process.argv[3] || 1).then(r=> console.log(JSON.stringify(r, null, 1)));
