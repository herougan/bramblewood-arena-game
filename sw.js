'use strict';
const PIECES = ["/assets/js/app.93c11085f1.js", "/assets/js/appf00.02fcdefc00.js", "/assets/js/appf01.d4d0c97d01.js", "/assets/js/appf02.c51fc99b88.js", "/assets/js/appf03.701a5643a7.js", "/assets/js/appf04.17aa19d200.js", "/assets/js/appf05.a4ddb2e659.js", "/assets/js/appl00.e5ec4abdda.js", "/assets/js/appl01.4359978f9f.js", "/assets/js/appl02.58118a0ff5.js", "/assets/js/appl03.f09f29d1cb.js", "/assets/js/applc.abc46815e1.js", "/assets/js/boardfx.2b5b692e91.js", "/assets/js/cards.41abfe1d0a.js", "/assets/js/core.262e077848.js", "/assets/js/engine.56b807c9b6.js", "/assets/js/fx-a.bf1740f632.js", "/assets/js/fx-b.fc46f34d44.js", "/assets/js/fx-c.facfba5b0e.js", "/assets/js/fx-d.0b6ac58e07.js", "/assets/js/fx-e.6bbe89c571.js", "/assets/js/fx-f.8b0b967af2.js", "/assets/js/fx-g.1ff084c082.js", "/assets/js/fx-h.57b16fa7cc.js", "/assets/js/fx.67b79358eb.js", "/assets/js/grp-expedition.e172321588.js", "/assets/js/grp-pack.f7736babbc.js", "/assets/js/grp-puzzle.ee1006f1b5.js", "/assets/js/grp-sound3.56b9d5254b.js", "/assets/js/grp-story2.e18f69eb64.js", "/assets/js/grp-village.6cc670bfae.js", "/assets/js/late-core.a371e22aeb.js", "/assets/js/late-engine.56fec5eaa9.js", "/assets/js/late-flip.1b59a9abfe.js", "/assets/js/late-fx.e2a1381bee.js", "/assets/js/late-mods.00c87b725e.js", "/assets/js/late-screens.60ba69c337.js", "/assets/js/late-style.14ba7d6450.js", "/assets/js/late-style2.74dd3865e1.js", "/assets/js/late-words.1eb9e845bc.js", "/assets/js/lib-cloud.84ee9bf456.js", "/assets/js/lib-gsap.96c01b81f4.js", "/assets/js/screens.9dc6752b91.js", "/assets/js/tables.1f446fac45.js", "/assets/js/texts.c29f6bdbec.js", "/assets/js/ui.7c03c47481.js"], FILES = 'bw-files-v1', PAGE = 'bw-page-v1', WAIT_MS = 700, OLD_MS = 14 * 864e5, MAX_FILES = 3000;
const isPiece = p=> /^\/assets\/js\/|^\/page\d+\.[0-9a-f]+\.css$/.test(p);
self.addEventListener('install', e=>{ if(e.addRoutes) e.waitUntil(e.addRoutes([...['post', 'patch', 'put', 'delete'].map(m=> ({condition: {requestMethod: m}, source: 'network'})), {condition: {urlPattern: 'https://*.supabase.co/*'}, source: 'network'}]).catch(()=>{})); });
self.addEventListener('install', e=> e.waitUntil((async()=>{ await take(PIECES); await keepPage(await fetch('/', {cache: 'no-cache'})); await self.skipWaiting(); })()));
self.addEventListener('activate', e=> e.waitUntil((async()=>{
  if(self.registration.navigationPreload) await self.registration.navigationPreload.enable();
  await self.clients.claim();
  await Promise.all((await caches.keys()).filter(k=> k.startsWith('bw-') && k !== FILES && k !== PAGE).map(k=> caches.delete(k)));
  const meta = await caches.open(PAGE), last = await meta.match('/bw-pieces').then(r=> r ? r.json() : null), prev = last && last.now.join() !== PIECES.join() ? last.now : (last && last.prev) || [];
  await meta.put('/bw-pieces', new Response(JSON.stringify({now: PIECES, prev}))); const c = await caches.open(FILES), kept = await meta.match('/'), keep = new Set(PIECES.concat(prev, kept ? named(await kept.text()) : [])), all = await c.keys();
  await Promise.all(all.filter((r, i)=>{ const p = new URL(r.url).pathname; return isPiece(p) ? !keep.has(p) : i < all.length - MAX_FILES; }).map(r=> c.delete(r)));
})()));
const named = html=> [...new Set([...html.matchAll(/"(assets\/js\/(?!admin-|card-notes|pro-fights|skill-costs|ref-decks|engine-text|grp-admin|grp-vfxreel)[^"?]+\.js|page\d+\.[0-9a-f]+\.css)"/g)].map(m=> '/' + m[1]))];
async function take(paths){ const c = await caches.open(FILES), todo = [];
  for(const p of paths) if(!(await c.match(p))) todo.push(p);
  await Promise.all([0, 1, 2, 3].map(async()=>{ while(todo.length){ const p = todo.shift(); await c.add(new Request(p, {cache: 'force-cache'})).catch(()=> c.add(new Request(p, {cache: 'reload'}))); } })); }
async function keepPage(r){ if(!r || !r.ok || r.redirected) return; const copy = r.clone(), html = await r.text(), c = await caches.open(PAGE), old = await c.match('/');
  await take(named(html));
  if(old && old.headers.get('content-security-policy') === copy.headers.get('content-security-policy') && Date.now() - Date.parse(old.headers.get('date') || 0) < 864e5 && await old.text() === html) return;
  await c.put('/', copy); }
let off = false; self.addEventListener('message', e=>{ if(e.data === 'off') off = true; });
self.addEventListener('fetch', e=>{ const r = e.request, u = new URL(r.url);
  if(off || r.method !== 'GET' || u.origin !== self.location.origin || r.headers.has('range') || u.pathname === '/version.json' || r.cache === 'no-store' || r.cache === 'reload') return;
  if(r.mode === 'navigate'){ if(u.pathname === '/' || u.pathname === '/index.html') e.respondWith(page(e, u.searchParams.has('v') || u.searchParams.has('nosw'))); return; }
  if(isPiece(u.pathname) || (u.pathname.startsWith('/assets/') && u.searchParams.has('v'))) e.respondWith(file(e)); else if(/^\/(assets|art|fonts)\//.test(u.pathname)) e.respondWith(net(e)); });
async function put(e, res){ if(res.ok && res.status === 200 && res.type === 'basic'){ const copy = res.clone(); e.waitUntil(caches.open(FILES).then(c=> c.put(e.request.url, copy)).catch(()=>{})); } return res; }
async function file(e){ const hit = await caches.open(FILES).then(c=> c.match(e.request.url)).catch(()=> null); return hit || put(e, await fetch(e.request)); }
async function net(e){ const hit = await caches.open(FILES).then(c=> c.match(e.request.url)).catch(()=> null); try{ const res = await fetch(e.request); return hit ? res : put(e, res); }catch(err){ if(hit) return hit; throw err; } }
async function page(e, update){ const line = (async()=>{ const res = (await e.preloadResponse) || await fetch(e.request); e.waitUntil(keepPage(res.clone()).catch(()=>{})); return res; })();
  if(update) return line; const kept = await caches.open(PAGE).then(c=> c.match('/')).catch(()=> null); if(!kept) return line;
  e.waitUntil(line.then(()=>{}, ()=>{})); const got = line.then(r=> r.ok || r.type === 'opaqueredirect' ? r : kept, ()=> kept);
  return Date.now() - Date.parse(kept.headers.get('date') || 0) > OLD_MS ? got : Promise.race([got, new Promise(res=> setTimeout(()=> res(kept), WAIT_MS))]); }
