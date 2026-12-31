// 2026-12-31 (package OPT5 B2): what no start screen runs (tools/build/late.js) is read after the loading screen (bwLateAll). Whoever touches
// it before that reads its file there and then: a synchronous request, the text in an inline script (the live CSP has no eval), and on with the
// real thing. Always right, only slower; every such read is listed in __bwLateSync. Goes: __bwLate({part: url}, {function: part}, {object: part}).
var __bwLateIn = {};
function __bwLate(urls, fns, objs){
  const parts = Object.keys(urls), pending = {}; let leaving = false, typed = -1e9, all = null;
  window.__bwLateSync = [];
  addEventListener('pagehide', ()=>{ leaving = true; }, true); addEventListener('pageshow', ()=>{ leaving = false; }, true); // no synchronous request while the page goes
  ['pointerdown', 'keydown'].forEach(t=> addEventListener(t, e=>{ if(e.isTrusted) typed = performance.now(); }, true));
  // The file cannot be had: nothing is written from here on (a half game must never save over a whole one), and the note asks for a reload.
  function lost(){
    if(window.__bwMissing) return; window.__bwMissing = 1;
    const P = Storage.prototype; for(const k of ['setItem', 'removeItem', 'clear']){ const f = P[k]; P[k] = function(){ if(this !== window.localStorage) return f.apply(this, arguments); }; }
    const get = window.fetch; window.fetch = function(u, o){ const m = String((o && o.method) || (u && u.method) || 'GET').toUpperCase(); return m === 'GET' || m === 'HEAD' ? get.apply(this, arguments) : Promise.reject(new Error('saving is off: a piece of the game did not load')); };
    if(navigator.sendBeacon) navigator.sendBeacon = ()=> false;
    try{ sessionStorage.setItem('bw_piece_retry', '1'); }catch(e){} // the note with its button, never a reload by itself (the page's load event cleared the once-only mark)
    bwPartMissing();
  }
  function read(part){
    if(__bwLateIn[part]) return;
    if(leaving) throw new Error('not read while the page is closing: ' + part);
    window.__bwLateSync.push(part + ' ' + String(new Error().stack || '').split('\n').slice(3, 6).map(l=> l.trim()).join(' < '));
    let text = null;
    for(let i = 0; i < 2 && text === null; i++){ try{ const x = new XMLHttpRequest(); x.open('GET', urls[part] + (i ? '?r=' + Date.now() : ''), false); x.send(); if(x.status === 200) text = x.responseText; }catch(e){} }
    if(text !== null){ const s = document.createElement('script'); s.textContent = text; document.head.appendChild(s); }
    if(!__bwLateIn[part]){ lost(); throw new Error('a piece of the game did not load: ' + part); }
  }
  // ahead of need, one after another, after the loading screen; a lost one is asked once more, then left for whoever needs it
  function ahead(part){
    if(__bwLateIn[part]) return Promise.resolve();
    return pending[part] || (pending[part] = new Promise((res, rej)=>{
      const get = q=>{ const s = document.createElement('script'); s.src = urls[part] + q; const bad = ()=>{ s.remove(); if(!q) setTimeout(()=> get('?r=' + Date.now()), 1000); else { delete pending[part]; rej(new Error('late part: ' + part)); } };
        s.onload = ()=> __bwLateIn[part] ? res() : bad(); s.onerror = bad; document.head.appendChild(s); };
      get(''); }));
  }
  window.bwLate = read;
  window.bwLateIn = ()=> parts.every(p=> __bwLateIn[p]);
  window.bwLateAll = ()=> all || (all = parts.reduce((q, p)=> q.then(()=> ahead(p)), Promise.resolve()).catch(e=>{ all = null; throw e; }));
  // A fight a player just asked for waits for the files with the page alive; a call nobody pressed for goes the synchronous way above.
  window.bwLateGate = (fn, refused)=>{ let waiting = false; return function(){
    if(window.bwLateIn() || performance.now() - typed > 8000) return fn.apply(this, arguments);
    if(waiting) return true; waiting = true;
    const self = this, args = arguments, go = ()=>{ waiting = false; if(fn.apply(self, args) === false && refused) refused(); };
    try{ showToast(TX('ui.opt5-waking')); }catch(e){}
    window.bwLateAll().then(go, go); return true; }; };
  for(const [name, part] of Object.entries(fns)) window[name] = function(){ read(part); return window[name].apply(this, arguments); }; // the file's own declaration takes this place
  for(const [name, part] of Object.entries(objs)){
    let proxy = null; const real = ()=>{ read(part); const o = window[name]; if(o === proxy) throw new Error('late object missing: ' + name); return o; };
    proxy = new Proxy({}, {get: (t, k)=> real()[k], set: (t, k, v)=>{ real()[k] = v; return true; }, has: (t, k)=> k in real(), deleteProperty: (t, k)=> delete real()[k],
      ownKeys: ()=> Reflect.ownKeys(real()), getOwnPropertyDescriptor: (t, k)=>{ const d = Object.getOwnPropertyDescriptor(real(), k); if(d) d.configurable = true; return d; }});
    window[name] = proxy;
  }
  if(location.protocol === 'file:') for(const p of parts) document.write('<script src="' + urls[p] + '" onerror="bwPartMissing(this)"><\/script>'); // no synchronous read over file://: with the page
}
