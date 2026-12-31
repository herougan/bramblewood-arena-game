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
})();
