// 2026-12-31 (package OPT5): the app's functions that no start path runs (appc files) load after the first screen. Until they are in: each of
// their names is a stand-in, clicks outside the splash are held (shown pressed) and replayed, and a stand-in that is called all the same
// (a timer, a path nobody measured) reads its file there and then, so no call ever finds a function missing. Goes:
// __bwCold([the names in urls[0], ...], urls).
function __bwCold(names, urls){
  const file = location.protocol === 'file:';
  if(file){ for(const u of urls) document.write('<script src="' + u + '" onerror="bwPartMissing()"><\/script>'); return; } // no synchronous read over file://
  const done = urls.map(()=> false), calls = window.__bwColdCalls = []; let held = null, ready = false;
  function arrived(){ if(ready || done.includes(false)) return; ready = true; window.__bwColdReady = true;
    ['click', 'keydown'].forEach(t=> removeEventListener(t, hold, true));
    const h = held; held = null; if(h){ h.classList.remove('bw-held'); if(h.isConnected) h.click(); } }
  // The line with its button, without bwPartMissing's own reload: these files come after the page's load event, which clears that reload's
  // once-only mark, so a lost one reloaded the page for ever.
  function lost(){ try{ sessionStorage.setItem('bw_piece_retry', '1'); }catch(e){} bwPartMissing(); }
  function now(i){ if(done[i]) return; const x = new XMLHttpRequest(); x.open('GET', urls[i], false); x.send();
    if(x.status !== 200){ lost(); throw new Error('cold file did not load: ' + urls[i]); } (0, eval)(x.responseText + '\n//# sourceURL=' + urls[i]); done[i] = true; arrived(); }
  names.forEach((list, i)=>{ for(const n of list.split(' ')){ const stub = function(){ calls.push(n); console.warn('cold call ' + n); now(i);
        if(window[n] === stub) throw new Error('cold function missing: ' + n); return window[n].apply(this, arguments); }; window[n] = stub; } });
  // the splash and the side picker are start paths (their functions are all hot): never held. A click the game makes itself passes too.
  function hold(e){ if(!e.isTrusted || (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ')) return; const t = e.target;
    if(!t || !t.closest || t.closest('#splashScreen, #factionScreen, #bwPartMissing, input, textarea, select')) return;
    e.preventDefault(); e.stopImmediatePropagation(); if(held) held.classList.remove('bw-held'); held = t.closest('button, a, [role=button], [data-tab]') || t; held.classList.add('bw-held'); hurry(); }
  ['click', 'keydown'].forEach(t=> addEventListener(t, hold, true));
  // Nobody pressing: one file at a time, each in an idle moment, once the loading screen is gone and the first press had its second. A held press
  // asks for all of them at once.
  const asked = []; let hurried = false;
  function add(i, tries){ asked[i] = true; if(done[i]) return arrived(); const s = document.createElement('script'); s.src = tries ? urls[i] + '?r=' + Date.now() : urls[i]; s.async = false; // a retry under a new address: the live host caches a 404 for good
    s.fetchPriority = hurried ? 'high' : 'low';
    s.onload = ()=>{ done[i] = true; arrived(); if(!hurried) later(); }; s.onerror = ()=>{ s.remove(); if(tries < 2) setTimeout(()=> add(i, tries + 1), 1000 * (tries + 1)); else lost(); };
    document.body.appendChild(s); }
  function later(){ setTimeout(()=> (window.requestIdleCallback || setTimeout)(()=>{ const i = urls.findIndex((u, k)=> !asked[k]); if(!hurried && i >= 0) add(i, 0); }, {timeout: 2000}), 50); }
  function hurry(){ if(hurried) return; hurried = true; urls.forEach((u, i)=>{ if(!asked[i]) add(i, 0); }); }
  const wait = ()=>{ if(document.getElementById('bwLoader')) setTimeout(wait, 200); else setTimeout(later, 1500); };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wait); else wait();
}
