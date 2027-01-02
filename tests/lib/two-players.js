// Two or three players in their own browsers (2027-01-02, MULTI1's test; a file of its own since MULTI2): the built page over http, Supabase's channels relayed by the test, no
// account, no row. const P = await require('./lib/two-players').start(errs); P.open(context, url, name) gives a page (name: has played before); P.close() at the end.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = process.env.BW_ROOT || path.join(__dirname, '..', '..'); // BW_ROOT: another checkout (pictures of before)
function pw(){ try{ return require('playwright'); }catch(e){ return require('/opt/npm-tools/node_modules/playwright'); } }
const EXE = process.env.BW_CHROMIUM || '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg'};
const NET = ()=>{ // a Supabase client of channels only, relayed page to page, with supabase-js's own ways: one object a name, gone only some time after removeChannel, no second life for one that is leaving. Every call to the server is noted
  const all = []; window.__rpc = []; window.__rows = []; window.__mute = false; window.__drop = []; window.__got = []; // __drop: events this page's line loses; __got: what it heard
  window.__deliver = (name, e, p)=>{ window.__got.push([name, e, p]); all.forEach(c=>{ if(c.name === name && c.state === 'joined') c.on_.forEach(([ev, fn])=>{ if(ev === e) fn({payload: p}); }); }); };
  sbClient = {rpc: async k=>{ window.__rpc.push(k); return {data: null, error: null}; }, from(t){ const q = new Proxy({}, {get: (_, k)=> k === 'then' ? r=> Promise.resolve({data: null, error: null}).then(r) : ()=>{ if(k === 'insert' || k === 'upsert' || k === 'update') window.__rows.push(t); return q; }}); return q; },
    getChannels: ()=> all.slice(), removeChannel(c){ c.state = 'leaving'; return new Promise(r=> setTimeout(()=>{ const i = all.indexOf(c); if(i >= 0) all.splice(i, 1); c.state = 'closed'; r('ok'); }, 250)); },
    channel(name){ const was = all.find(c=> c.name === name); if(was) return was; const c = {name, topic: 'realtime:' + name, state: 'closed', on_: [], on(k, f, fn){ c.on_.push([f.event, fn]); return c; },
      subscribe(cb){ if(c.state !== 'closed') throw new Error("tried to subscribe multiple times. 'subscribe' can only be called a single time per channel instance"); c.state = 'joining'; setTimeout(()=>{ if(c.state === 'joining'){ c.state = 'joined'; if(cb) cb('SUBSCRIBED'); } }, 20); return c; },
      send(m){ if(!window.__mute && !window.__drop.includes(m.event) && c.state === 'joined') window.__relay(name, m.event, JSON.parse(JSON.stringify(m.payload))); return Promise.resolve('ok'); }}; all.push(c); return c; }}; };
async function start(errs){
  const srv = http.createServer((q, r)=>{ let p = decodeURIComponent(q.url.split('?')[0]); if(p === '/') p = '/index.html';
    fs.readFile(path.join(ROOT, p), (e, d)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'content-type': TYPES[path.extname(p)] || 'application/octet-stream'}); r.end(d); }); });
  await new Promise(r=> srv.listen(0, r)); const port = srv.address().port, base = `http://127.0.0.1:${port}/`;
  const b = await pw().chromium.launch({executablePath: EXE});
  const pages = [];
  const open = async(ctx, url, known)=>{ const pg = await ctx.newPage(); pages.push(pg); pg.on('close', ()=> pages.splice(pages.indexOf(pg), 1));
    await pg.exposeBinding('__relay', ({page}, c, e, p)=>{ pages.forEach(x=>{ if(x !== page) x.evaluate(([c, e, p])=>{ window.__deliver && window.__deliver(c, e, p); }, [c, e, p]).catch(()=>{}); }); }); pg.on('pageerror', e=> errs.push(String(e)));
    if(known) await pg.addInitScript(nm=>{ localStorage.setItem('bramblewood_arena_tutorial_done', '1'); localStorage.setItem('bramblewood_arena_faction', 'otters'); localStorage.setItem('bramblewood_arena_profile', JSON.stringify({name: nm})); sessionStorage.setItem('bramblewood_seen_splash', '1'); }, known);
    await pg.addInitScript(()=> localStorage.setItem('bw_sfxVolume', '0')); await pg.goto(url, {waitUntil: 'domcontentloaded'});
    await pg.waitForFunction(()=> typeof duelOpen === 'function' && typeof BramblewoodCoop !== 'undefined', null, {timeout: 90000}); await pg.evaluate(async()=>{ await Promise.race([cloudInitPromise, new Promise(r=> setTimeout(r, 90000))]).catch(()=>{}); }); /* the start's own client comes a moment after the first screen and would take the place of this one */ await pg.evaluate(NET); return pg; };
  return {b, base, pages, open, until: (pg, fn, arg, ms)=> pg.waitForFunction(fn, arg, {timeout: ms || 20000}).then(()=> true, ()=> false), close: async()=>{ await b.close(); srv.close(); }};
}
module.exports = {start, NET};
