// 2026-12-31 (package PLATFORM1): the first script of a page packed by tools/build/release.py (never of our own site). It says where the page runs and gives the game what a
// foreign frame may lack: a store when the browser blocks it, the portal's start / stop signals, card pictures out of packs. Rules: docs/knowledge/platforms.md.
window.BW_TARGET = __TARGET__;
(()=>{ const PICS = __PICS__, D = document;
  // 1. No storage in the frame (private window, third-party storage off, sandbox): kept in memory, and the game says so (BW_NOSAVE)
  const memory = ()=>{ const m = Object.create({getItem(k){ return Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null; }, setItem(k, v){ m[k] = String(v); }, removeItem(k){ delete m[k]; },
    clear(){ Object.keys(m).forEach(k=> delete m[k]); }, key(i){ return Object.keys(m)[i] ?? null; }, get length(){ return Object.keys(m).length; }}); return m; };
  for(const k of ['localStorage', 'sessionStorage']){ let ok = false; try{ const s = window[k]; s.setItem('bw_try', '1'); s.removeItem('bw_try'); ok = true; }catch(e){}
    if(!ok){ Object.defineProperty(window, k, {value: memory(), configurable: true}); if(k === 'localStorage') window.BW_NOSAVE = true; } }

  // 2. The portal's own signals. Nothing leaves without the portal's script in the page (release.py --sdk). "start" comes with the player's first touch in a fight, "stop" with a menu,
  //    the end or a hidden page; never the same one twice in a row.
  if(BW_TARGET.portal){ const P = window.BwPortal = {log: []}; let on = false, ready = null;
    const sdk = ()=>{ const p = window.PokiSDK, c = window.CrazyGames && window.CrazyGames.SDK; return p ? {go: p, init: p, loaded: 'gameLoadingFinished', start: 'gameplayStart', stop: 'gameplayStop'}
      : c ? {go: c.game, init: c, begin: 'loadingStart', loaded: 'loadingStop', start: 'gameplayStart', stop: 'gameplayStop'} : null; };
    const say = ev=>{ P.log.push(ev); const s = sdk(); if(!s) return; ready = ready || Promise.resolve().then(()=> s.init.init()).catch(()=>{}); ready.then(()=>{ const x = sdk(); if(x[ev]) x.go[x[ev]](); }).catch(()=>{}); };
    const shown = q=> [...D.querySelectorAll(q)].some(o=> !o.hidden && o.getClientRects().length);
    const playing = ()=> D.body.classList.contains('bw-in-match') && !D.body.classList.contains('match-ended') && !D.hidden && !shown('.modal-overlay, .settings-panel');
    const set = v=>{ if(v !== on){ on = v; say(v ? 'start' : 'stop'); } }, stopped = ()=>{ if(on && !playing()) set(false); }, touched = ()=>{ if(playing()) set(true); setTimeout(stopped, 250); };
    say('begin'); addEventListener('pointerdown', touched, true); addEventListener('keydown', touched, true); D.addEventListener('visibilitychange', stopped);
    D.addEventListener('DOMContentLoaded', ()=> new MutationObserver(stopped).observe(D.body, {attributes: true, attributeFilter: ['class']}));
    addEventListener('load', ()=>{ const t = setInterval(()=>{ if(!D.getElementById('bwLoader')){ clearInterval(t); say('loaded'); } }, 200); });
  }

  // 3. Card pictures out of packs (portals count files). A packed picture's address is data:image/x-bw,<name>, which asks the line for nothing; the picture is put in its place when its
  //    pack is there: at once for a new Image (a fight's preload), near the screen for the rest. A pack that does not come shows the card's icon, as a lost picture does.
  if(PICS){ const RE = /data:image\/x-bw,([\w-]+)/, at = {}, url = {}, asked = {}, src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
    PICS.forEach((ids, n)=> ids.forEach(id=> at[id] = n)); const EMPTY = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
    window.BwPics = o=>{ for(const id in o){ const b = atob(o[id]), u = new Uint8Array(b.length); for(let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
      url[id] = URL.createObjectURL(new Blob([u], {type: u[0] === 82 ? 'image/webp' : 'image/png'})); } };
    window.BwPicUrl = rel=>{ const id = rel.replace('/', '-'); return at[id] === undefined ? '' : 'data:image/x-bw,' + id; }; // artUrl('wayside/well')
    const get = id=> url[id] ? Promise.resolve(url[id]) : (asked[at[id]] = asked[at[id]] || new Promise((ok, no)=>{ const s = D.createElement('script'); s.src = 'assets/pics/' + at[id] + '.js';
      s.onload = ok; s.onerror = ()=>{ s.remove(); delete asked[at[id]]; no(new Error('pictures ' + at[id])); }; D.head.appendChild(s); })).then(()=> url[id]);
    const put = (img, id)=>{ if(url[id]) return src.set.call(img, url[id]); src.set.call(img, EMPTY); get(id).then(u=> src.set.call(img, u), ()=> src.set.call(img, 'data:image/x-bw,' + id)); }; // the browser's own error event then runs bwArtFail, which tries again later
    Object.defineProperty(HTMLImageElement.prototype, 'src', Object.assign({}, src, {set(v){ const m = RE.exec(v); if(m && at[m[1]] !== undefined) put(this, m[1]); else src.set.call(this, v); }}));
    const near = new IntersectionObserver(es=> es.forEach(e=>{ if(e.isIntersecting){ near.unobserve(e.target); put(e.target, e.target.dataset.pic); } }), {rootMargin: '400px'});
    const one = el=>{ const s = el.getAttribute('src'), m = s && RE.exec(s);
      if(m && el.tagName === 'IMG'){ if(url[m[1]] || el.loading !== 'lazy') return put(el, m[1]); el.dataset.pic = m[1]; src.set.call(el, EMPTY); near.observe(el); return; }
      const st = el.getAttribute('style'), t = st && RE.exec(st); if(t) get(t[1]).then(u=> el.setAttribute('style', el.getAttribute('style').replace(t[0], u)), ()=>{}); };
    new MutationObserver(rs=>{ for(const r of rs) for(const n of r.addedNodes) if(n.nodeType === 1){ one(n); if(n.firstElementChild) n.querySelectorAll('img[src^="data:image/x-bw,"], [style*="x-bw,"]').forEach(one); } })
      .observe(D.documentElement, {childList: true, subtree: true});
  }

  // 4. Phones: the system may empty a web view's storage when space is short (Capacitor's own warning), and a guest's save lives nowhere else. So it is copied into the app's own
  //    preferences, at most every 4 s after a write and when the app leaves the screen (a save is 19 KB compressed on Map 56, 81 KB with eight copies of every card), and comes back at
  //    the start when the storage is empty. MARK counts the copies in both places: the higher count is the newer save, so an older one never replaces it. The sign-in is not copied.
  const safe = ((window.Capacitor || {}).Plugins || {}).Preferences;
  if(safe && !window.BW_NOSAVE){ const S = localStorage, own = Storage.prototype, {setItem, removeItem, clear} = own, MARK = 'safecopy_n', had = Object.keys(S).some(k=> /^bramblewood/.test(k)); let open = false, dirty = true, busy = false, timer = 0;
    const all = ()=> JSON.stringify(Object.fromEntries(Object.keys(S).filter(k=> k !== MARK && !/^sb-/.test(k)).map(k=> [k, S.getItem(k)])));
    const through = async (way, u8)=> new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(way)).arrayBuffer());
    const pack = async t=>{ if(!window.CompressionStream) return {save: t}; const u = await through(new CompressionStream('gzip'), new TextEncoder().encode(t)); let b = ''; for(let i = 0; i < u.length; i += 8192) b += String.fromCharCode(...u.subarray(i, i + 8192)); return {gz: btoa(b)}; };
    const unpack = async c=> JSON.parse(c.gz ? new TextDecoder().decode(await through(new DecompressionStream('gzip'), Uint8Array.from(atob(c.gz), x=> x.charCodeAt(0)))) : c.save);
    const copy = async()=>{ clearTimeout(timer); timer = 0; if(!open || !dirty || busy) return; busy = true; dirty = false; // the count goes up here first: killed in between, this device's save is the newer one
      try{ const n = (+S.getItem(MARK) || 0) + 1, t = all(); setItem.call(S, MARK, String(n)); await safe.set({key: 'save', value: JSON.stringify(Object.assign({n}, await pack(t)))}); }catch(e){ dirty = true; }
      busy = false; if(dirty) later(); };
    const later = ()=>{ timer = timer || setTimeout(copy, 4000); }, wrote = s=>{ if(s === S){ dirty = true; later(); } };
    own.setItem = function(k, v){ setItem.call(this, k, v); wrote(this); }; own.removeItem = function(k){ removeItem.call(this, k); wrote(this); };
    own.clear = function(){ const n = this === S && S.getItem(MARK); clear.call(this); if(n) setItem.call(S, MARK, n); wrote(this); }; // a player's own reset is not undone at the next start
    D.addEventListener('visibilitychange', ()=>{ if(D.hidden) copy(); });
    (async()=>{ const r = await safe.get({key: 'save'}); let c = null, back = null; try{ c = r && r.value ? JSON.parse(r.value) : null; back = c && await unpack(c); }catch(e){} // a copy that cannot be read is no copy
      const mine = S.getItem(MARK); if(back && c.n > (mine === null ? -1 : +mine)){ if(sessionStorage.getItem('safecopy_back')) return; // came back once and did not stick: the copy stays as it is
        sessionStorage.setItem('safecopy_back', '1'); if(had) await safe.set({key: 'save-before', value: all()}); // played on while the copy could not be read: kept beside it
        clear.call(S); for(const k in back) setItem.call(S, k, back[k]); setItem.call(S, MARK, String(c.n)); location.reload(); return; }
      sessionStorage.removeItem('safecopy_back'); open = true; copy(); })().catch(()=>{}); // no answer: nothing is copied over what is there
  }
})();
