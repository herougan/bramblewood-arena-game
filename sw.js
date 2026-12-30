'use strict';
const PIECES = ["/assets/js/app.c2c778423d.js", "/assets/js/engine-text.984e015be6.js", "/assets/js/engine.bff7f90ced.js", "/assets/js/grp-expedition.39f4087ee6.js", "/assets/js/grp-pack.5419026f14.js", "/assets/js/grp-puzzle.d814264fd1.js", "/assets/js/grp-story2.e18f69eb64.js", "/assets/js/grp-village.f2c9db87b4.js", "/assets/js/skill-costs.3778933621.js"], FILES = 'bw-files-v1', PAGE = 'bw-page-v1', WAIT_MS = 700, MAX_FILES = 3000;
const isPiece = p=> /^\/assets\/js\/|^\/page\d+\.[0-9a-f]+\.css$/.test(p);
self.addEventListener('install', e=> e.waitUntil((async()=>{ await take(PIECES); await keepPage(await fetch('/', {cache: 'no-cache'})); await self.skipWaiting(); })()));
self.addEventListener('activate', e=> e.waitUntil((async()=>{
  if(self.registration.navigationPreload) await self.registration.navigationPreload.enable();
  await self.clients.claim();
  await Promise.all((await caches.keys()).filter(k=> k.startsWith('bw-') && k !== FILES && k !== PAGE).map(k=> caches.delete(k)));
  const meta = await caches.open(PAGE), last = await meta.match('/bw-pieces').then(r=> r ? r.json() : null), prev = last && last.now.join() !== PIECES.join() ? last.now : (last && last.prev) || [];
  await meta.put('/bw-pieces', new Response(JSON.stringify({now: PIECES, prev}))); const c = await caches.open(FILES), keep = new Set(PIECES.concat(prev)), all = await c.keys();
  await Promise.all(all.filter((r, i)=>{ const p = new URL(r.url).pathname; return isPiece(p) ? !keep.has(p) : i < all.length - MAX_FILES; }).map(r=> c.delete(r)));
})()));
async function take(paths){ const c = await caches.open(FILES), todo = [];
  for(const p of paths) if(!(await c.match(p))) todo.push(p);
  await Promise.all([0, 1, 2, 3].map(async()=>{ while(todo.length) await c.add(new Request(todo.shift(), {cache: 'force-cache'})); })); }
async function keepPage(r){ if(!r || !r.ok || r.redirected) return; const copy = r.clone(), html = await r.text(), c = await caches.open(PAGE), old = await c.match('/');
  if(old && await old.text() === html) return;
  await take([...html.matchAll(/(?:src|href)="(assets\/js\/[^"?]+|page\d+\.[0-9a-f]+\.css)"/g)].map(m=> '/' + m[1])); await c.put('/', copy); }
self.addEventListener('fetch', e=>{ const r = e.request, u = new URL(r.url);
  if(r.method !== 'GET' || u.origin !== self.location.origin || r.headers.has('range') || u.pathname === '/version.json' || r.cache === 'no-store' || r.cache === 'reload') return;
  if(r.mode === 'navigate'){ if(u.pathname === '/' || u.pathname === '/index.html') e.respondWith(page(e, u.searchParams.has('v'))); return; }
  if(isPiece(u.pathname) || (u.pathname.startsWith('/assets/') && u.searchParams.has('v'))) e.respondWith(file(e)); else if(/^\/(assets|art|fonts)\//.test(u.pathname)) e.respondWith(net(e)); });
async function put(e, res){ if(res.ok && res.status === 200 && res.type === 'basic'){ const copy = res.clone(); e.waitUntil(caches.open(FILES).then(c=> c.put(e.request.url, copy)).catch(()=>{})); } return res; }
async function file(e){ const hit = await caches.open(FILES).then(c=> c.match(e.request.url)).catch(()=> null); return hit || put(e, await fetch(e.request)); }
async function net(e){ const c = await caches.open(FILES), hit = await c.match(e.request.url); try{ const res = await fetch(e.request); return hit ? res : put(e, res); }catch(err){ if(hit) return hit; throw err; } }
async function page(e, update){ const line = (async()=>{ const res = (await e.preloadResponse) || await fetch(e.request); e.waitUntil(keepPage(res.clone()).catch(()=>{})); return res; })();
  if(update) return line; const kept = await caches.open(PAGE).then(c=> c.match('/')).catch(()=> null); if(!kept) return line;
  e.waitUntil(line.then(()=>{}, ()=>{})); return Promise.race([line.then(r=> r.ok ? r : kept, ()=> kept), new Promise(res=> setTimeout(()=> res(kept), WAIT_MS))]); }
