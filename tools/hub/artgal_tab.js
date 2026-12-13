// artgal_tab.js — the 🎨 Art tab (2026-12-12, package HUBART1; owner: "All the art assets be in (category w/ tabs) in the master hub"). One sub-tab per kind of
// art in art/; the data is lazy/artgal.json (tools/hub/artgal_data.py) and each sub-tab's picture atlas is set as a background only when that sub-tab opens.
(function(){
  const $ = id=> document.getElementById(id), esc = s=> String(s == null ? '' : s).replace(/[&<>"]/g, c=> ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'})[c]);
  const GH = 'https://github.com/herougan/bramblewood-arena-game/blob/main/';
  let D = null, cur = null;
  const k = t=> innerWidth <= 640 ? t.km : t.k;
  const tile = (it, t, z)=> { const s = t.sheets[it.sh], w = Math.round(it.cw * z), h = Math.round(it.ch * z);
    return `style="width:${w}px;height:${h}px;background-image:url(${it.sh});background-size:${Math.round(s[0] * z)}px ${Math.round(s[1] * z)}px;background-position:-${Math.round(it.x * z)}px -${Math.round(it.y * z)}px"`; };
  function open(t, i){ const it = t.items[i], box = $('agBox'), z = Math.max(1, Math.min(Math.floor(Math.min(innerWidth - 40, 720) / it.cw), Math.floor((innerHeight - 190) / it.ch), 8));
    box.querySelector('.ag-pic').innerHTML = `<div class="ag-t" ${tile(it, t, z)}></div>`;
    box.querySelector('.ag-cap').innerHTML = `<b>${esc(it.n)}</b><br>${esc(it.f)} · ${it.w} x ${it.h} px${it.cw !== it.w ? ' (tile shown at ' + it.cw + ' x ' + it.ch + ')' : ''} · <a href="${GH}${esc(it.f)}" target="_blank" rel="noopener">GitHub ↗</a>${it.u ? '<br><small>' + esc(it.u) + '</small>' : ''}`;
    box.hidden = false; box.querySelector('.ag-x').focus(); }
  function render(){ const t = cur, q = $('agQ').value.trim().toLowerCase(), z = k(t), host = $('agList');
    const idx = t.items.map((it, i)=> i).filter(i=> !q || (t.items[i].q + ' ' + t.items[i].n + ' ' + t.items[i].g).toLowerCase().includes(q)), groups = [];
    idx.forEach(i=>{ const g = t.items[i].g; let o = groups.find(x=> x.g === g); if(!o) groups.push(o = {g, l: []}); o.l.push(i); });
    $('agN').textContent = idx.length + ' of ' + t.items.length + ' pictures';
    host.innerHTML = groups.map(o=> (o.g ? `<h3 class="ag-h">${esc(o.g)} <small>${o.l.length}</small></h3>` : '') + '<div class="ag-g">' + o.l.map(i=>{ const it = t.items[i];
      return `<button type="button" class="ag-i" data-i="${i}" aria-label="${esc(it.n)}: open larger"><span class="ag-t" ${tile(it, t, z)}></span><span class="ag-n">${esc(it.n)}</span><span class="ag-s">${it.w} x ${it.h}</span></button>`; }).join('') + '</div>').join('') || '<p class="dec-empty">No picture matches.</p>'; }
  function pick(id){ cur = D.tabs.find(t=> t.id === id) || D.tabs[0]; $('agQ').value = '';
    document.querySelectorAll('#agTabs button').forEach(b=> b.setAttribute('aria-pressed', String(b.dataset.ag === cur.id)));
    $('agNote').textContent = cur.note; render(); try{ localStorage.setItem('hub.agTab', cur.id); }catch(e){} }
  window.hub.onShow.gallery = ()=>{ const h = $('agHost'); if(D) return;
    try{ D = JSON.parse(window.hubGet('lazy/artgal.json')); }catch(e){ h.innerHTML = '<p class="dec-empty">Could not load the art list. Reload the page.</p>'; return; }
    h.innerHTML = '<div class="dec-head"><h2>🎨 Art</h2><p>Every picture in art/, one tab per kind. Click a picture to see it larger.</p></div>'
      + '<nav class="subtabs" id="agTabs" aria-label="Kinds of art">' + D.tabs.map(t=> `<button type="button" data-ag="${t.id}" aria-pressed="false">${esc(t.title)} <b>${t.items.length}</b></button>`).join('') + '</nav>'
      + '<p class="note" id="agNote"></p><div class="cd-bar"><input type="search" id="agQ" placeholder="Search by name…" aria-label="Search the art" autocomplete="off"></div><p class="cd-count" id="agN" role="status" aria-live="polite"></p><div id="agList"></div>'
      + '<div class="ag-box" id="agBox" hidden><div class="ag-scrim" data-agx></div><div class="ag-card" role="dialog" aria-modal="true" aria-label="Picture"><button type="button" class="ag-x" data-agx aria-label="Close">✕</button><div class="ag-pic"></div><p class="ag-cap"></p></div></div>';
    $('agTabs').onclick = e=>{ const b = e.target.closest('button[data-ag]'); if(b) pick(b.dataset.ag); };
    $('agQ').oninput = ()=> render();
    $('agList').onclick = e=>{ const b = e.target.closest('.ag-i'); if(b) open(cur, +b.dataset.i); };
    $('agBox').onclick = e=>{ if(e.target.closest('[data-agx]')) $('agBox').hidden = true; };
    document.addEventListener('keydown', e=>{ if(e.key === 'Escape' && !$('agBox').hidden) $('agBox').hidden = true; });
    let s = ''; try{ s = localStorage.getItem('hub.agTab') || ''; }catch(e){} pick(s); };
})();
