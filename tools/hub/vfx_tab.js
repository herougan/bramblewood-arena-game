// vfx_tab.js — the ✨ VFX page (one list of every effect), inlined by tools/hub/build_hub.py. Rows come from lazy/vfx.json (tools/hub/vfx_data.py):
// [id, name, status, type, date, note, source]. 2026-12-06 (package HUB6, owner 11:30): replaces the Effects Lab / Playground / Skill animations / Chips & FX views.
(function(){
  const $ = id=> document.getElementById(id), esc = s=> String(s == null ? '' : s).replace(/[&<>"]/g, c=> ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'})[c]);
  let rows = null, shown = 0; const PAGE = 80, f = {q: '', s: '', t: '', d: ''};
  const mon = r=> /^\d{4}-\d\d/.test(r[4]) ? r[4].slice(0, 7) : 'unknown';
  function opts(sel, vals, all){ $(sel).innerHTML = `<option value="">${esc(all)}</option>` + vals.map(([v, n])=> `<option value="${esc(v)}">${esc(v)} (${n})</option>`).join(''); }
  const tally = (get)=>{ const m = {}; rows.forEach(r=>{ const k = get(r); m[k] = (m[k] || 0) + 1; }); return Object.entries(m); };
  function match(r){ return (!f.s || r[2] === f.s) && (!f.t || r[3] === f.t) && (!f.d || mon(r) === f.d) && (!f.q || (r[0] + ' ' + r[1] + ' ' + r[5]).toLowerCase().includes(f.q)); }
  function draw(more){
    const list = rows.filter(match); shown = more ? shown + PAGE : PAGE;
    $('vxN').textContent = `${list.length} of ${rows.length} effects`;
    $('vxList').innerHTML = list.slice(0, shown).map(r=> `<li class="vx"><span class="vx-h"><b>${esc(r[1])}</b><span class="vx-tags"><span class="vx-t vx-${esc(r[2])}">${esc(r[2])}</span><span class="vx-t">${esc(r[3])}</span><span class="vx-t">${esc(r[4])}</span></span></span>`
      + `<span class="vx-n">${esc(r[5])}</span><code>${esc(r[0])}</code></li>`).join('') || '<li class="dec-empty">Nothing matches.</li>';
    $('vxMore').hidden = list.length <= shown;
  }
  hub.onShow.vfx = ()=>{
    if(rows) return;
    try{ rows = JSON.parse(hubGet('lazy/vfx.json')); }catch(e){ $('vxN').textContent = 'Could not load lazy/vfx.json'; return; }
    opts('vxS', tally(r=> r[2]).sort(), 'Any status'); opts('vxT', tally(r=> r[3]).sort(), 'Any type');
    opts('vxD', tally(mon).sort((a, b)=> a[0] === 'unknown' ? 1 : b[0] === 'unknown' ? -1 : b[0].localeCompare(a[0])), 'Any date added');
    $('vxQ').oninput = e=>{ f.q = e.target.value.trim().toLowerCase(); draw(); };
    [['vxS', 's'], ['vxT', 't'], ['vxD', 'd']].forEach(([id, k])=> $(id).onchange = e=>{ f[k] = e.target.value; draw(); });
    $('vxMore').onclick = ()=> draw(true); draw();
  };
})();
