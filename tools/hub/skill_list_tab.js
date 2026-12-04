// 2026-12-05 (package HUBDESIGN1): the filter and "premieres only" toggle of Design > Skill list, Maps 0-40. The table is plain HTML built by skill_list_data.py
// (inside the lazy Design panel), so the handlers are delegated. Hides rows that do not match; "premieres only" also hides forms and kinds. No browser storage.
(function(){
  const run = ()=>{
    const q = document.getElementById('slQ'), po = document.getElementById('slPO'), n = document.getElementById('slN'); if(!q) return;
    const terms = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean), only = po.checked, host = document.getElementById('slHost');
    host.classList.toggle('sl-only', only);
    let shown = 0, total = 0;
    host.querySelectorAll('tr.sl-row').forEach(r=>{
      total++; const on = terms.every(t=> r.dataset.hay.includes(t)) && (!only || r.dataset.prem === '1');
      r.hidden = !on; if(on) shown++;
      r.querySelectorAll('.sl-p').forEach(li=>{ const t = li.textContent.toLowerCase(); li.classList.toggle('sl-hit', !!terms.length && terms.some(x=> t.includes(x))); });
    });
    n.textContent = (terms.length || only) ? shown + ' of ' + total + ' maps' : '';
  };
  document.addEventListener('input', e=>{ if(e.target.id === 'slQ') run(); });
  document.addEventListener('change', e=>{ if(e.target.id === 'slPO') run(); });
})();
