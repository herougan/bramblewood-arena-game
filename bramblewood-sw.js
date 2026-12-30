// 2026-12-31 (package OPT6, owner 12-30 23:58): the service worker. A second visit starts from the device, a release is fetched behind the player's back, and the game opens
// without a connection. assemble_arena.py writes it to sw.js with this build's list of script and style pieces. Rules and sources: docs/knowledge/optimise-10x.md.
//   page ("/")                        the network, or after WAIT_MS (slow line, offline) the last page whose pieces are all on the device; "?v=" (the Update button) waits for the network
//   pieces, assets/..?v= (fixed name) the device first: their name changes when they do
//   fonts/, art/ and the rest         the network (the browser's own cache answers), the device when offline
//   Supabase, Google, version.json, ranges, anything not GET: never touched
// Off switch: BW_SW=0 python3 assemble_arena.py writes a worker with no fetch handler and "sw": false in version.json (the page then unregisters it and clears its caches).
'use strict';
const PIECES = __PIECES__, FILES = 'bw-files-v1', PAGE = 'bw-page-v1', WAIT_MS = 700, MAX_FILES = 3000;
const isPiece = p=> /^\/assets\/js\/|^\/page\d+\.[0-9a-f]+\.css$/.test(p);
// The downloads happen at install, which holds nothing up; while a worker is activating the browser keeps the page's requests waiting, so activate only tidies.
// A piece that cannot be had fails the install: the worker before it, its page and its pieces stay.
self.addEventListener('install', e=> e.waitUntil((async()=>{ await take(PIECES); await keepPage(await fetch('/', {cache: 'no-cache'})); await self.skipWaiting(); })()));
self.addEventListener('activate', e=> e.waitUntil((async()=>{
  if(self.registration.navigationPreload) await self.registration.navigationPreload.enable();
  await self.clients.claim();
  await Promise.all((await caches.keys()).filter(k=> k.startsWith('bw-') && k !== FILES && k !== PAGE).map(k=> caches.delete(k)));
  // the pieces of this build and the one before stay (a tab still open on the old page asks for its screens by their old names, which the server no longer has)
  const meta = await caches.open(PAGE), last = await meta.match('/bw-pieces').then(r=> r ? r.json() : null), prev = last && last.now.join() !== PIECES.join() ? last.now : (last && last.prev) || [];
  await meta.put('/bw-pieces', new Response(JSON.stringify({now: PIECES, prev}))); const c = await caches.open(FILES), keep = new Set(PIECES.concat(prev)), all = await c.keys();
  await Promise.all(all.filter((r, i)=>{ const p = new URL(r.url).pathname; return isPiece(p) ? !keep.has(p) : i < all.length - MAX_FILES; }).map(r=> c.delete(r)));
})()));
// puts what is missing on the device, four at a time; throws when one cannot be had
async function take(paths){ const c = await caches.open(FILES), todo = [];
  for(const p of paths) if(!(await c.match(p))) todo.push(p);
  await Promise.all([0, 1, 2, 3].map(async()=>{ while(todo.length) await c.add(new Request(todo.shift(), {cache: 'force-cache'})); })); }
// the page is kept only when every piece it names is on the device, so the kept one always starts
async function keepPage(r){ if(!r || !r.ok || r.redirected) return; const copy = r.clone(), html = await r.text(), c = await caches.open(PAGE), old = await c.match('/');
  if(old && await old.text() === html) return;
  await take([...html.matchAll(/(?:src|href)="(assets\/js\/[^"?]+|page\d+\.[0-9a-f]+\.css)"/g)].map(m=> '/' + m[1])); await c.put('/', copy); }
self.addEventListener('fetch', e=>{ const r = e.request, u = new URL(r.url);
  if(r.method !== 'GET' || u.origin !== self.location.origin || r.headers.has('range') || u.pathname === '/version.json' || r.cache === 'no-store' || r.cache === 'reload') return;
  if(r.mode === 'navigate'){ if(u.pathname === '/' || u.pathname === '/index.html') e.respondWith(page(e, u.searchParams.has('v'))); return; }
  if(isPiece(u.pathname) || (u.pathname.startsWith('/assets/') && u.searchParams.has('v'))) e.respondWith(file(e)); else if(/^\/(assets|art|fonts)\//.test(u.pathname)) e.respondWith(net(e)); });
async function put(e, res){ if(res.ok && res.status === 200 && res.type === 'basic'){ const copy = res.clone(); e.waitUntil(caches.open(FILES).then(c=> c.put(e.request.url, copy)).catch(()=>{})); } return res; } // storage full: the game goes on from the line
async function file(e){ const hit = await caches.open(FILES).then(c=> c.match(e.request.url)).catch(()=> null); return hit || put(e, await fetch(e.request)); }
async function net(e){ const c = await caches.open(FILES), hit = await c.match(e.request.url); try{ const res = await fetch(e.request); return hit ? res : put(e, res); }catch(err){ if(hit) return hit; throw err; } }
async function page(e, update){ const line = (async()=>{ const res = (await e.preloadResponse) || await fetch(e.request); e.waitUntil(keepPage(res.clone()).catch(()=>{})); return res; })();
  if(update) return line; const kept = await caches.open(PAGE).then(c=> c.match('/')).catch(()=> null); if(!kept) return line;
  e.waitUntil(line.then(()=>{}, ()=>{})); return Promise.race([line.then(r=> r.ok ? r : kept, ()=> kept), new Promise(res=> setTimeout(()=> res(kept), WAIT_MS))]); }
