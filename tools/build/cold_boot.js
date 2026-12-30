// 2026-12-31 (package OPT5): the app's functions that no start path runs (appc files) load after the first screen. Until they are in: each of
// their names is a stand-in, clicks outside the splash are held (shown pressed) and replayed, and a stand-in that is called all the same
// (a timer, a path nobody measured) reads its file there and then, so no call ever finds a function missing. Goes: __bwCold(names, urls).
function __bwCold(names, urls){
  const file = location.protocol === 'file:';
  if(file){ for(const u of urls) document.write('<script src="' + u + '" onerror="bwPartMissing()"><\/script>'); return; } // no synchronous read over file://
  const done = urls.map(()=> false), calls = window.__bwColdCalls = []; let held = null, ready = false;
  function arrived(){ if(ready || done.includes(false)) return; ready = true; window.__bwColdReady = true;
    ['click', 'keydown'].forEach(t=> removeEventListener(t, hold, true));
    const h = held; held = null; if(h){ h.classList.remove('bw-held'); if(h.isConnected) h.click(); } }
  function now(){ for(let i = 0; i < urls.length; i++){ if(done[i]) continue; const x = new XMLHttpRequest(); x.open('GET', urls[i], false); x.send();
      if(x.status !== 200){ bwPartMissing(); throw new Error('cold file did not load: ' + urls[i]); } (0, eval)(x.responseText + '\n//# sourceURL=' + urls[i]); done[i] = true; } arrived(); }
  for(const n of names){ const stub = function(){ calls.push(n); console.warn('cold call ' + n); now(); return window[n].apply(this, arguments); }; window[n] = stub; }
  // the splash and the side picker are start paths (their functions are all hot): never held
  function hold(e){ if(e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return; const t = e.target;
    if(!t || !t.closest || t.closest('#splashScreen, #factionScreen, #bwPartMissing, input, textarea, select')) return;
    e.preventDefault(); e.stopImmediatePropagation(); if(held) held.classList.remove('bw-held'); held = t.closest('button, a, [role=button], [data-tab]') || t; held.classList.add('bw-held'); }
  ['click', 'keydown'].forEach(t=> addEventListener(t, hold, true));
  function add(i, tries){ if(done[i]) return arrived(); const s = document.createElement('script'); s.src = urls[i]; s.async = false; s.fetchPriority = 'low';
    s.onload = ()=>{ done[i] = true; arrived(); }; s.onerror = ()=>{ s.remove(); if(tries < 2) setTimeout(()=> add(i, tries + 1), 1000 * (tries + 1)); else bwPartMissing(); };
    document.body.appendChild(s); }
  // once every hot script has run, so the line is theirs first
  const go = ()=> urls.forEach((u, i)=> add(i, 0));
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
}
