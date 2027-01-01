// 2026-12-31 (package OPT5 B2): what no start screen runs (tools/build/late.js) is read after the loading screen (bwLateAll). Whoever touches
// it before that reads its file there and then: a synchronous request, the text in an inline script (the live CSP has no eval), and on with the
// real thing. Always right, only slower; every such read is listed in __bwLateSync. Goes:
// __bwLate({part: url} in reading order, {part: 'function names'}, {object: part}). Parts: the engine's, core's and SkillFX's (late-*), the app's (appl*).
var __bwLateIn = {};
function __bwLate(urls, fns, objs){
  const parts = Object.keys(urls), pending = {}; let leaving = false, typed = -1e9;
  // 2027-01-01 (LOADFIX1): a late file that came and could not run: the page starts over once with every file as a plain tag, as it does from disk, before it gives up
  let whole = location.protocol === 'file:'; try{ whole = whole || !!sessionStorage.getItem('bw_whole'); }catch(e){}
  window.__bwLateSync = [];
  addEventListener('pagehide', ()=>{ leaving = true; }, true); addEventListener('pageshow', ()=>{ leaving = false; if(frozen && !window.__bwMissing) location.reload(); }, true); // back from the cache with writing off: start over // no synchronous request while the page goes
  ['pointerdown', 'keydown'].forEach(t=> addEventListener(t, e=>{ if(e.isTrusted) typed = performance.now(); }, true));
  // The file cannot be had: nothing is written from here on (a half game must never save over a whole one), and the note asks for a reload.
  let frozen = false;
  function freeze(){
    if(frozen) return; frozen = true;
    const P = Storage.prototype; for(const k of ['setItem', 'removeItem', 'clear']){ const f = P[k]; P[k] = function(){ if(this !== window.localStorage) return f.apply(this, arguments); }; }
    const get = window.fetch; window.fetch = function(u, o){ const m = String((o && o.method) || (u && u.method) || 'GET').toUpperCase(); return m === 'GET' || m === 'HEAD' ? get.apply(this, arguments) : Promise.reject(new Error('saving is off: a piece of the game did not load')); };
    if(navigator.sendBeacon) navigator.sendBeacon = ()=> false;
  }
  function lost(came){
    if(window.__bwMissing) return; window.__bwMissing = 1; freeze();
    try{ sessionStorage.setItem('bw_piece_retry', '1'); }catch(e){} // the note with its button, never a reload by itself (the page's load event cleared the once-only mark)
    try{ if(came && !whole){ sessionStorage.setItem('bw_whole', '1'); if(sessionStorage.getItem('bw_whole')) return bwReload(); } }catch(e){}
    bwPartMissing();
  }
  const put = text=>{ const s = document.createElement('script'); s.textContent = text; document.head.appendChild(s); };
  function read(part, who){
    if(__bwLateIn[part]) return;
    if(leaving){ freeze(); throw new Error('not read while the page is closing: ' + part); } // a half answer must not be saved
    if(/^appl/.test(part)) ['words', 'style', 'style2', 'applc'].forEach(p=>{ if(urls[p] && p !== part) read(p, who); }); // OPT15, OPT17: what the late functions say, wear and look up, ahead of them
    window.__bwLateSync.push(part + (who ? ' ' + who : '') + ' ' + String(new Error().stack || '').split('\n').slice(3, 6).map(l=> l.trim()).join(' < '));
    let text = null;
    for(let i = 0; i < 2 && text === null; i++){ try{ const x = new XMLHttpRequest(); x.open('GET', urls[part] + (i ? '?r=' + Date.now() : ''), false); x.send(); if(x.status === 200) text = x.responseText; }catch(e){} }
    if(text !== null) put(text);
    if(!__bwLateIn[part]){ lost(text !== null); throw new Error('a piece of the game did not load: ' + part); }
  }
  // ahead of need, one after another, after the loading screen; a lost one is asked once more, then left for whoever needs it
  function ahead(part){
    if(__bwLateIn[part]) return Promise.resolve();
    // OPT17: the constants cannot be declared twice (a synchronous read may come first), so their text is fetched and put in only if they are still missing
    if(part === 'applc' && (whole || (window.BW_TARGET || {}).packed /* 2027-01-01: a packed page has its tag too: read twice, its constants clashed */)) return new Promise(r=>{ const t = setInterval(()=>{ if(__bwLateIn.applc){ clearInterval(t); r(); } }, 50); }); // 2026-12-31 (TESTDEBT13): from disk it comes with the page (__bwLateAfter); no fetch there
    if(part === 'applc'){ const get = q=> fetch(urls[part] + q).then(r=> r.ok ? r.text() : Promise.reject(new Error('late part: ' + part)));
      return pending[part] || (pending[part] = get('').catch(()=> new Promise(r=> setTimeout(r, 1000)).then(()=> get('?r=' + Date.now()))).then(t=>{ if(!__bwLateIn[part]) put(t); }).catch(e=>{ delete pending[part]; throw e; })); }
    return pending[part] || (pending[part] = new Promise((res, rej)=>{
      const get = q=>{ const s = document.createElement('script'); s.src = urls[part] + q; const bad = ()=>{ s.remove(); if(!q) setTimeout(()=> get('?r=' + Date.now()), 1000); else { delete pending[part]; rej(new Error('late part: ' + part)); } };
        s.onload = ()=> __bwLateIn[part] ? res() : bad(); s.onerror = bad; document.head.appendChild(s); };
      get(''); }));
  }
  window.bwLate = read;
  const fight = ['engine', 'appl00'].filter(p=> urls[p]);
  window.bwLateIn = want=> (want || parts).every(p=> __bwLateIn[p]);
  // all of them, or as far as the named one, in order
  // OPT17: between two files the page gets its turn (a tap, a frame), unless somebody waits for a fight
  let hurry = false; const turn = ()=> hurry || new Promise(r=> window.requestIdleCallback ? requestIdleCallback(()=> r(), {timeout: 400}) : setTimeout(r, 30));
  window.bwLateAll = upto=> parts.slice(0, upto ? parts.indexOf(upto) + 1 : parts.length).reduce((q, p)=> q.then(()=> __bwLateIn[p] || Promise.resolve(turn()).then(()=> ahead(p))), Promise.resolve());
  // A fight a player just asked for waits for the files with the page alive; a call nobody pressed for goes the synchronous way above.
  window.bwLateGate = (fn, refused)=>{ let waiting = false; return function(){
    if(window.bwLateIn(fight) || performance.now() - typed > 8000) return fn.apply(this, arguments);
    if(waiting) return true; waiting = hurry = true;
    const self = this, args = arguments, go = ()=>{ waiting = false; if(fn.apply(self, args) === false && refused) refused(); };
    try{ showToast(TX('ui.opt5-waking')); }catch(e){}
    window.bwLateAll('appl00').then(go, go); return true; }; };
  // the file's own declaration takes the stand-in's place; it is handed the same this and arguments, and its return is the stand-in's
  for(const [part, list] of Object.entries(fns)) for(const name of list.split(' ')){
    const stub = function(){ read(part, name); const f = window[name]; if(f === stub) throw new Error('late function missing: ' + name); return f.apply(this, arguments); }; window[name] = stub; }
  for(const [name, part] of Object.entries(objs)){
    let proxy = null; const real = ()=>{ read(part); const o = window[name]; if(o === proxy) throw new Error('late object missing: ' + name); return o; };
    proxy = new Proxy({}, {get: (t, k)=> name === 'StoryUI' && !__bwLateIn[part] && /^(dismiss|staging|end)$/.test(k) ? ()=>{} /* OPT21: no line has been spoken yet: nothing to put away */ : real()[k], set: (t, k, v)=>{ real()[k] = v; return true; }, has: (t, k)=> k in real(), deleteProperty: (t, k)=> delete real()[k],
      ownKeys: ()=> Reflect.ownKeys(real()), getOwnPropertyDescriptor: (t, k)=>{ const d = Object.getOwnPropertyDescriptor(real(), k); if(d) d.configurable = true; return d; }});
    window[name] = proxy;
  }
  if(whole){ const w = p=> document.write('<scr' + 'ipt src="' + urls[p] + '" onerror="bwPartMissing(this)"><\/script>'); parts.forEach(p=> p !== 'applc' && w(p)); window.__bwLateAfter = ()=> w('applc'); } // no synchronous read over file://: with the page
}
