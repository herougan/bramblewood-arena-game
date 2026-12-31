'use strict';
const PIECES = ["/assets/js/app.0ee4a529e1.js", "/assets/js/appc00.c3428b6f6f.js", "/assets/js/appc01.b6981be99d.js", "/assets/js/appc02.353b115f95.js", "/assets/js/appc03.7292e324f6.js", "/assets/js/appc04.975ae7f979.js", "/assets/js/appc05.a274447355.js", "/assets/js/appf00.32eac7dd7c.js", "/assets/js/appf01.b1e940d84d.js", "/assets/js/appf02.425ed0b119.js", "/assets/js/appf03.8798d66d0f.js", "/assets/js/boardfx.a06bdbd648.js", "/assets/js/cards.0e332f0df1.js", "/assets/js/cold-boot.3e6e283c64.js", "/assets/js/core.46a284f8d7.js", "/assets/js/engine.42d2e0c996.js", "/assets/js/fx-a.9248711cd6.js", "/assets/js/fx-b.616c47d5d9.js", "/assets/js/fx-c.0632a4395e.js", "/assets/js/fx-d.26e47be303.js", "/assets/js/fx-e.15d92a785c.js", "/assets/js/fx-f.b103ffc0d0.js", "/assets/js/fx-g.6d8186e326.js", "/assets/js/fx-h.f0807c925c.js", "/assets/js/fx.f5ea6438ad.js", "/assets/js/grp-expedition.52fea465d1.js", "/assets/js/grp-pack.5453941d0a.js", "/assets/js/grp-puzzle.d814264fd1.js", "/assets/js/grp-story2.e18f69eb64.js", "/assets/js/grp-village.f2c9db87b4.js", "/assets/js/lib-cloud.84ee9bf456.js", "/assets/js/lib-flip.d2d2f30a87.js", "/assets/js/lib-gsap.96c01b81f4.js", "/assets/js/screens.159132723f.js", "/assets/js/tables.a997575ea5.js", "/assets/js/texts.b34cf1fc37.js", "/assets/js/ui.513f4cd16b.js"], FILES = 'bw-files-v1', PAGE = 'bw-page-v1', WAIT_MS = 700, OLD_MS = 14 * 864e5, MAX_FILES = 3000;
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
const named = html=> [...html.matchAll(/(?:src|href)="(assets\/js\/[^"?]+|page\d+\.[0-9a-f]+\.css)"|"(assets\/js\/appc\d\d\.[0-9a-f]+\.js)"/g)].map(m=> '/' + (m[1] || m[2]));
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
