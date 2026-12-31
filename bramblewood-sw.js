// 2026-12-31 (package OPT6, owner 12-30 23:58): the service worker. A second visit starts from the device, a release is fetched behind the player's back, and the game opens
// without a connection. assemble_arena.py writes it to sw.js with this build's list of script and style pieces. Rules and sources: docs/knowledge/optimise-10x.md.
//   page ("/")                        the network, or after WAIT_MS (slow line, offline) the last page whose pieces are all on the device (over OLD_MS old: only when there is no line);
//                                     "?v=" (the Update button) and "?nosw" take the network only
//   pieces, assets/..?v= (fixed name) the device first: their name changes when they do
//   fonts/, art/ and the rest         the network (the browser's own cache answers), the device when offline
//   Supabase, Google, version.json, ranges, anything not GET: never touched
// Off switch: an empty file tools/build/sw-off (committed, so every later build keeps it) writes a worker with no fetch handler and "sw": false in version.json (the page then unregisters it and clears its caches).
'use strict';
const PIECES = __PIECES__, FILES = 'bw-files-v1', PAGE = 'bw-page-v1', WAIT_MS = 700, OLD_MS = 14 * 864e5, MAX_FILES = 3000;
const isPiece = p=> /^\/assets\/js\/|^\/page\d+\.[0-9a-f]+\.css$/.test(p);
// The downloads happen at install, which holds nothing up; while a worker is activating the browser keeps the page's requests waiting, so activate only tidies.
// A piece that cannot be had fails the install: the worker before it, its page and its pieces stay.
// Writes and the game's server never pass through the worker (Chrome 123+): a save sent while the player goes to another page was lost on its way through it, and every
// answer waited for the worker to wake. Other browsers: the fetch handler leaves them alone, and an unsent save goes out at the next start.
self.addEventListener('install', e=>{ if(e.addRoutes) e.waitUntil(e.addRoutes([...['post', 'patch', 'put', 'delete'].map(m=> ({condition: {requestMethod: m}, source: 'network'})), {condition: {urlPattern: 'https://*.supabase.co/*'}, source: 'network'}]).catch(()=>{})); });
self.addEventListener('install', e=> e.waitUntil((async()=>{ await take(PIECES); await keepPage(await fetch('/', {cache: 'no-cache'})); await self.skipWaiting(); })()));
self.addEventListener('activate', e=> e.waitUntil((async()=>{
  if(self.registration.navigationPreload) await self.registration.navigationPreload.enable();
  await self.clients.claim();
  await Promise.all((await caches.keys()).filter(k=> k.startsWith('bw-') && k !== FILES && k !== PAGE).map(k=> caches.delete(k)));
  // the pieces of this build and the one before stay (a tab still open on the old page asks for its screens by their old names, which the server no longer has)
  const meta = await caches.open(PAGE), last = await meta.match('/bw-pieces').then(r=> r ? r.json() : null), prev = last && last.now.join() !== PIECES.join() ? last.now : (last && last.prev) || [];
  await meta.put('/bw-pieces', new Response(JSON.stringify({now: PIECES, prev}))); const c = await caches.open(FILES), kept = await meta.match('/'), keep = new Set(PIECES.concat(prev, kept ? named(await kept.text()) : [])), all = await c.keys(); // the kept page may already be a newer one than this worker
  await Promise.all(all.filter((r, i)=>{ const p = new URL(r.url).pathname; return isPiece(p) ? !keep.has(p) : i < all.length - MAX_FILES; }).map(r=> c.delete(r)));
})()));
const named = html=> [...new Set([...html.matchAll(/"(assets\/js\/(?!admin-|card-notes|pro-fights|skill-costs|ref-decks|engine-text|grp-admin|grp-vfxreel)[^"?]+\.js|page\d+\.[0-9a-f]+\.css)"/g)].map(m=> '/' + m[1]))]; // 2026-12-31: the files read after the first screen too (they stand in the page's list, not in a src): offline a kept page needs them
// puts what is missing on the device, four at a time; throws when one cannot be had. The second try goes past the browser's cache: the host sends a missing file's 404 with a year's
// max-age, so one asked for during a deploy would stay missing
async function take(paths){ const c = await caches.open(FILES), todo = [];
  for(const p of paths) if(!(await c.match(p))) todo.push(p);
  await Promise.all([0, 1, 2, 3].map(async()=>{ while(todo.length){ const p = todo.shift(); await c.add(new Request(p, {cache: 'force-cache'})).catch(()=> c.add(new Request(p, {cache: 'reload'}))); } })); }
// the page is kept only when every piece it names is on the device, so the kept one always starts
async function keepPage(r){ if(!r || !r.ok || r.redirected) return; const copy = r.clone(), html = await r.text(), c = await caches.open(PAGE), old = await c.match('/');
  await take(named(html)); // also when the page is the kept one: a piece may have been lost since
  if(old && old.headers.get('content-security-policy') === copy.headers.get('content-security-policy') && Date.now() - Date.parse(old.headers.get('date') || 0) < 864e5 && await old.text() === html) return;
  await c.put('/', copy); }
let off = false; self.addEventListener('message', e=>{ if(e.data === 'off') off = true; }); // switched off: it still holds its page until that closes, and must not fill the caches again
self.addEventListener('fetch', e=>{ const r = e.request, u = new URL(r.url);
  if(off || r.method !== 'GET' || u.origin !== self.location.origin || r.headers.has('range') || u.pathname === '/version.json' || r.cache === 'no-store' || r.cache === 'reload') return;
  if(r.mode === 'navigate'){ if(u.pathname === '/' || u.pathname === '/index.html') e.respondWith(page(e, u.searchParams.has('v') || u.searchParams.has('nosw'))); return; }
  if(isPiece(u.pathname) || (u.pathname.startsWith('/assets/') && u.searchParams.has('v'))) e.respondWith(file(e)); else if(/^\/(assets|art|fonts)\//.test(u.pathname)) e.respondWith(net(e)); });
async function put(e, res){ if(res.ok && res.status === 200 && res.type === 'basic'){ const copy = res.clone(); e.waitUntil(caches.open(FILES).then(c=> c.put(e.request.url, copy)).catch(()=>{})); } return res; } // storage full: the game goes on from the line
async function file(e){ const hit = await caches.open(FILES).then(c=> c.match(e.request.url)).catch(()=> null); return hit || put(e, await fetch(e.request)); }
async function net(e){ const hit = await caches.open(FILES).then(c=> c.match(e.request.url)).catch(()=> null); try{ const res = await fetch(e.request); return hit ? res : put(e, res); }catch(err){ if(hit) return hit; throw err; } }
async function page(e, update){ const line = (async()=>{ const res = (await e.preloadResponse) || await fetch(e.request); e.waitUntil(keepPage(res.clone()).catch(()=>{})); return res; })();
  if(update) return line; const kept = await caches.open(PAGE).then(c=> c.match('/')).catch(()=> null); if(!kept) return line;
  e.waitUntil(line.then(()=>{}, ()=>{})); const got = line.then(r=> r.ok || r.type === 'opaqueredirect' ? r : kept, ()=> kept); // a redirect (another address one day) goes through
  return Date.now() - Date.parse(kept.headers.get('date') || 0) > OLD_MS ? got : Promise.race([got, new Promise(res=> setTimeout(()=> res(kept), WAIT_MS))]); }
