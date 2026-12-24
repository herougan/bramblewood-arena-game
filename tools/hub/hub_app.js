// hub_app.js — the Master Hub's page script, inlined into .hub/index.html by tools/hub/build_hub.py after the CARDS constant.
// 2026-12-06 (package HUB5X; owner 12-06 02:53: "condense the master hub ... I expect 5-7 tabs only"): six tabs (🎯 Actions, 🎴 Cards, 🗺️ Biomes, 🎨 Art,
// ✨ VFX, 📖 Docs). A tab is one or more views; each view is a .panel with its old id (p-cards, p-battlefields, p-effects ...), so deep links and the
// db-backed scripts (battlefields_tab.js, chips_tab.js) work unchanged. Old tab ids open their new home (ALIAS). Kept from before: lazy panels
// (2026-10-15 / HUB4), the auto-fold of doc sections (HUB5), the card detail sheet opened by any [data-card-open] (HUB8), the global search and the theme.
(function(){
  const $ = id=> document.getElementById(id);
  const esc = s=> String(s == null ? '' : s).replace(/[&<>"]/g, c=> ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'})[c]);
  const hub = window.hub = {onShow: {}};

  // ---------- views, tabs and lazy panels ----------
  // 2026-12-06 (HUB5Xb): + Biomes -> 👹 Special monsters (the monster editor, balance_edit_tab.js); the Skills and costs view holds the cost and budget editors
  // 2026-12-24 (HUBPREM1, owner 15:55): + the Premier skills tab; Biomes (with the Art views) is a page under Docs (PARENT: no tab of its own)
  const PARENT = {biomes: 'docs'};
  const GRP = {actions: [['actions', '🎯 Actions']], premier: [['premier', '✨ Premier skills'], ['symm', '🔀 Symmetries']], cards: [['cards', '🎴 Cards'], ['skills', '🧮 Skills and costs']], biomes: [['docs', '← 📖 Docs'], ['biomes', '🗺️ Biomes'], ['fields', '🌦️ Field premieres'], ['monsters', '👹 Special monsters'], ['art', '🎨 Art queue'], ['battlefields', '🏞️ Battlefields']],  // 2026-12-06 (HUB6b, owner 12:27: "Art page and biomes page can be fused"): Art is a part of Biomes
    gallery: [['gallery', '🎨 Art']],  // 2026-12-12 (HUBART1): every kind of art in art/, sub-tabs inside (artgal_tab.js)
    live: [['live', '📡 Live']],  // 2026-12-16 (LIVEHUB1): the second top-level mode; its code is lazy/live.js
    vfx: [['vfx', '✨ Effects'], ['lab', '🔬 Effects Lab', 1], ['playground', '🧪 VFX Playground', 1]], docs: [['docs', '📖 Docs']]};  // 2026-12-06 (HUB6): a third item = a framed page opened from the Effects page, not in the view bar
  const ALIAS = {skillprem: 'premier', master: 'actions', home: 'actions', review: 'actions', decisions: 'actions', changelog: 'actions', ctable: 'cards', mapcards: 'cards', budget: 'skills',
    units: 'cards', costs: 'skills', ucosts: 'skills', decks: 'biomes', design: 'biomes', progress: 'biomes', curves: 'biomes', curve: 'biomes', difficulty: 'biomes',
    balance: 'biomes', deckopt: 'biomes', library: 'art', effects: 'vfx', chips: 'vfx', feelings: 'docs', doclib: 'docs', guide: 'docs', resources: 'docs', dialogues: 'docs'};
  const SUBOF = {budget: 'skv-costs', costs: 'skv-costs', ucosts: 'skv-costs'};  // 2026-12-06 (HUB5Xb): old editor tab ids open their editor inside Skills and costs
  const grpOf = id=> GRP[id] && !PARENT[id] ? id : Object.keys(GRP).find(g=> GRP[g].some(m=> m[0] === id));
  const grpLast = {}; let lastThink = 'actions';
  // a template with data-src holds nothing: its HTML is a file beside the page, fetched synchronously on first show (HUB4)
  const hubGet = window.hubGet = u=>{ const x = new XMLHttpRequest(); x.open('GET', u, false); x.send(); if(x.status && x.status !== 200 || !x.status && !x.responseText) throw new Error(u + ' ' + x.status); return x.responseText; };
  function stamp(p){ const t = p && p.querySelector(':scope > template.lazy');
    if(t && t.dataset.src){ const h = document.createElement('template');
      try{ h.innerHTML = hubGet(t.dataset.src); }catch(e){ h.innerHTML = '<p class="dec-empty">Could not load ' + esc(t.dataset.src) + '. Reload the page (a file opened straight from disk cannot fetch: serve the folder, e.g. python3 -m http.server).</p>'; }
      t.replaceWith(h.content); }
    else if(t) t.replaceWith(t.content.cloneNode(true)); }
  function show(id){
    const sub = SUBOF[id]; id = ALIAS[id] || id; if(!$('p-' + id)) id = 'actions';
    document.querySelectorAll('main > .panel').forEach(p=> p.hidden = p.id !== 'p-' + id);
    const p = $('p-' + id); stamp(p); if(hub.onShow[id]) hub.onShow[id]();
    const gk = grpOf(id); grpLast[gk] = id; document.body.classList.toggle('live', id === 'live'); if(id !== 'live') lastThink = id;
    document.querySelectorAll('nav.modebar button').forEach(b=> b.setAttribute('aria-pressed', String((b.dataset.mode === 'live') === (id === 'live'))));
    document.querySelectorAll('[data-grp]').forEach(b=>{ const on = b.dataset.grp === (PARENT[gk] || gk); b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
    if(GRP[gk].filter(m=> !m[2]).length > 1){ let bar = p.querySelector(':scope > .grpbar');
      if(!bar){ bar = document.createElement('nav'); bar.className = 'subtabs grpbar'; bar.setAttribute('aria-label', 'Views');
        bar.innerHTML = GRP[gk].filter(m=> !m[2]).map(m=> '<button type="button" data-view="' + m[0] + '" aria-pressed="false">' + m[1] + '</button>').join(''); p.prepend(bar); }
      bar.querySelectorAll('button').forEach(b=> b.setAttribute('aria-pressed', String(b.dataset.view === id))); }
    const fr = p.querySelector('iframe'); if(fr && !fr.src) fr.src = fr.dataset.src;
    if(sub) showSub(sub);
    try{ history.replaceState(null, '', '#' + id); }catch(e){}
    try{ localStorage.setItem('hub.tab', id); }catch(e){}
  }
  function showSub(id){ const pane = $(id); if(!pane) return; const g = pane.dataset.group; stamp(pane);
    document.querySelectorAll('.subpane[data-group="' + g + '"]').forEach(p=> p.hidden = p !== pane);
    document.querySelectorAll('.subtabs[data-group="' + g + '"] button').forEach(b=> b.setAttribute('aria-pressed', String(b.dataset.show === id)));
    if(hub.onShow[id]) hub.onShow[id](); }  // 2026-12-06 (HUB5Xb): a sub-pane can have its own on-show (the Skills and costs editors)
  hub.show = show; hub.showSub = showSub;

  // ---------- auto-fold (HUB5, owner 11-27 18:37: "Collapse ... for each item in each tab"): doc sections become closed <details>.
  // Panels built as lists of their own (data-nofold: Actions, Cards, Biomes, Art queue, Skills, the Docs index) are left as they are.
  const hn = e=> /^H[1-6]$/.test(e.tagName) ? +e.tagName[1] : 9;
  function hxWrap(box, lvl){
    const kids = [...box.children];
    for(let i = 0; i < kids.length; i++){ const h = kids[i]; if(h.tagName !== lvl) continue;
      const d = document.createElement('details'), sm = document.createElement('summary'), b = document.createElement('div'); d.className = 'hx'; b.className = 'hx-b';
      box.insertBefore(d, h); sm.appendChild(h); d.append(sm, b); let j = i + 1;
      while(j < kids.length && hn(kids[j]) > hn(h)) b.appendChild(kids[j++]);
      i = j - 1;
      const n = b.querySelectorAll('li, tbody tr').length; if(n){ const c = document.createElement('small'); c.className = 'hx-n'; c.textContent = n; sm.appendChild(c); } }
  }
  function hxBox(box){ if(box.dataset.hx) return; const has = t=> [...box.children].some(c=> c.tagName === t);
    const lvl = has('H2') ? 'H2' : has('H3') ? 'H3' : ''; if(!lvl) return; box.dataset.hx = 1; hxWrap(box, lvl); }
  const hubCollapse = window.hubCollapse = panel=>{
    if(!panel) return;
    for(let k = 0; k < 3; k++) [...new Set([...panel.querySelectorAll('h2, h3')].map(h=> h.parentElement))].forEach(b=>{ if(!b.closest('summary, .dec-head, [data-nofold]')) hxBox(b); });
    panel.querySelectorAll(':scope > .bal').forEach(bx=>{ const dh = bx.querySelector(':scope > .dec-head'), t = dh && dh.querySelector('h2');
      if(!t || bx.dataset.hxf || bx.querySelector('details.hx') || bx.children.length < 2) return; bx.dataset.hxf = 1;
      const d = document.createElement('details'), sm = document.createElement('summary'), b = document.createElement('div'); d.className = 'hx'; b.className = 'hx-b'; b.style.paddingLeft = 0;
      sm.innerHTML = '<h3></h3>'; sm.firstChild.textContent = t.textContent + ': controls and tables';
      [...bx.children].forEach(c=>{ if(c !== dh) b.appendChild(c); }); d.append(sm, b); bx.appendChild(d); });
    if(!panel.querySelector(':scope > .hx-tools') && [...panel.querySelectorAll('details.hx')].some(d=> !d.closest('[data-nofold]'))){
      const t = document.createElement('p'); t.className = 'cl-tools hx-tools';
      t.innerHTML = '<button type="button" data-hx="open">Expand all</button> <button type="button" data-hx="close">Collapse all</button>';
      const bar = panel.querySelector(':scope > .grpbar'); bar ? bar.after(t) : panel.prepend(t);
      panel.querySelectorAll('details.hx[open]').forEach(d=> d.open = false); }
  };
  { let raf = 0; new MutationObserver(()=>{ if(!raf) raf = requestAnimationFrame(()=>{ raf = 0; hubCollapse(document.querySelector('main > .panel:not([hidden])')); }); })
      .observe(document.querySelector('main'), {childList: true, subtree: true, attributes: true, attributeFilter: ['hidden']}); }

  // ---------- go: one place that opens any target (tab, view, sub-pane, element, card, decision, a map's cards) ----------
  hub.go = j=>{
    if(j.card){ openCard(j.card); return; }
    if(j.map){ show('cards'); buildCards(); const s = $('cdM'); if(s){ s.value = j.map; st.m = s.value || '*'; render(); } $('p-cards').scrollTop = 0; return; }
    show(j.tab); if(j.sub){ showSub(j.sub); } if(j.el && window.hubActReveal) window.hubActReveal(j.el); const p = $('p-' + (ALIAS[j.tab] || j.tab)); hubCollapse(p);
    const el = j.el ? $(j.el) : j.sub ? $(j.sub) : null; if(!el){ if(p) p.scrollTop = 0; return; }
    for(let q = el; q; q = q.parentElement) if(q.tagName === 'DETAILS') q.open = true;
    el.scrollIntoView({block: 'start'}); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  };
  document.addEventListener('click', e=>{
    const g = e.target.closest('[data-go]'); if(g){ e.preventDefault(); e.stopPropagation(); closeCard(); hub.go(JSON.parse(g.dataset.go)); return; }
    const o = e.target.closest('[data-card-open]'); if(o){ e.preventDefault(); e.stopPropagation(); openCard(o.dataset.cardOpen); return; }
    const hx = e.target.closest('button[data-hx]'); if(hx){ const pn = hx.closest('.panel'); if(pn) pn.querySelectorAll('details.hx').forEach(d=> d.open = hx.dataset.hx === 'open'); return; }
    const sb = e.target.closest('.subtabs button[data-show]'); if(sb){ showSub(sb.dataset.show); return; }
    const vw = e.target.closest('[data-view]'); if(vw){ show(vw.dataset.view); return; }
    const dc = e.target.closest('[data-doc]'); if(dc){ showSub(dc.dataset.show); hubCollapse($('p-docs')); const pn = $(dc.dataset.show); if(pn) pn.scrollIntoView({block: 'start'}); return; }
    const dt = e.target.closest('[data-doc-top]'); if(dt){ e.preventDefault(); $('p-docs').scrollTop = 0; return; }
    const cp = e.target.closest('[data-copy-text]'); if(cp){ const t0 = cp.textContent, done = m=>{ cp.textContent = m; setTimeout(()=> cp.textContent = t0, 1400); };
      if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(cp.dataset.copyText).then(()=> done('Copied'), ()=> done('Copy failed')); else done('Copy not available'); return; }
    const bm = e.target.closest('[data-bm]'); if(bm){ document.querySelectorAll('#bmList details.bm').forEach(d=>{ if(!d.hidden) d.open = bm.dataset.bm === 'open'; }); return; }
    const gb = e.target.closest('[data-grp]'); if(gb){ e.preventDefault(); show(grpLast[gb.dataset.grp] || GRP[gb.dataset.grp][0][0]); return; }
    const rf = e.target.closest('.rv-fit'); if(rf){ const f = rf.closest('.rv-fig').querySelector('.rv-frame'); const on = f.classList.toggle('fit'); rf.setAttribute('aria-pressed', on); rf.textContent = on ? 'Fit' : '100 %'; return; }
    const t = e.target.closest('a[data-tab]'); if(t){ e.preventDefault(); show(t.dataset.tab); }
  }, true);
  // 2026-12-14 (REVIEW1, HUBDEC2): a review item's, and a decision card's, pictures load when it opens
  document.addEventListener('toggle', e=>{ const d = e.target; if(d.matches && d.matches('details.ar, details.dec-card') && d.open) d.querySelectorAll('img[data-src]').forEach(i=>{ if(!d.matches('details.dec-card') && i.closest('details.dec-card:not([open])')) return; i.src = i.dataset.src; i.removeAttribute('data-src'); }); }, true);
  // a <details class="lz" data-src> fills itself from that file the first time it opens (the Actions tab's every-section list)
  document.addEventListener('toggle', e=>{ const d = e.target; if(!d.matches || !d.matches('details.lz') || !d.open || d.dataset.done) return; d.dataset.done = 1;
    try{ d.querySelector('.lz-b').innerHTML = hubGet(d.dataset.src); }catch(err){ d.querySelector('.lz-b').textContent = 'Could not load ' + d.dataset.src; } }, true);
  document.querySelector('nav[role=tablist]').addEventListener('keydown', e=>{
    const vis = [...document.querySelectorAll('nav[role=tablist] [role=tab]')], i = vis.findIndex(t=> t.getAttribute('aria-selected') === 'true'); let j = i;
    if(e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % vis.length; else if(e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + vis.length) % vis.length; else return;
    e.preventDefault(); vis[j].click(); vis[j].focus(); });

  // ---------- filters on built lists (rows carry data-hay) ----------
  function filter(qId, rows, nId, extra, label){
    const q = $(qId); if(!q || q.dataset.on) return; q.dataset.on = 1;
    const run = ()=>{ const terms = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean); let n = 0, all = 0;
      document.querySelectorAll(rows).forEach(r=>{ all++; const ok = terms.every(t=> (r.dataset.hay || '').includes(t)) && (!extra || extra(r)); r.hidden = !ok; if(ok) n++; });
      if($(nId)) $(nId).textContent = `${n} of ${all} ${label}`; };
    q.addEventListener('input', run); hub['run_' + qId] = run; run();
  }
  hub.onShow.biomes = ()=> filter('bmQ', '#bmList details.bm', 'bmN', null, 'maps');
  hub.onShow.docs = ()=> filter('dcQ', '#dcList .dc-r', 'dcN', null, 'docs');
  // 2026-12-06 (HUB5Xb): Skills and costs has two sub-panes (Skill list; Costs and budget, HUB6); showing the view shows the one last open
  hub.onShow.skills = ()=>{ const v = document.querySelector('#p-skills .subpane[data-group="skv"]:not([hidden])'); showSub(v ? v.id : 'skv-list'); };
  hub.onShow['skv-list'] = ()=>{ if(!$('skQ') || $('skQ').dataset.on) return;
    filter('skQ', '#skBody tr', 'skN', r=> !$('skO').checked || r.dataset.on === '1', 'skills');
    $('skO').addEventListener('change', ()=> hub.run_skQ()); };

  // ---------- 🎴 Cards: the list and the detail sheet ----------
  document.documentElement.style.setProperty('--cols', CARDS.cols);
  const BYID = {}, MAPS = {}; CARDS.cards.forEach(c=> BYID[c.id] = c); CARDS.maps.forEach(m=> MAPS[m.id] = m);
  const RAR = ['starter', 'common', 'uncommon', 'rare', 'veryrare', 'superrare', 'epic', 'heroic', 'unique', 'legendary', 'mythic', 'ancient', 'divine', 'void', 'daemonic'];
  const RN = {veryrare: 'Very rare', superrare: 'Super rare'}, rarName = r=> r ? (RN[r] || r[0].toUpperCase() + r.slice(1)) : 'No rarity';
  const rIdx = r=> { const i = RAR.indexOf(r); return i < 0 ? -1 : i; };
  const SRC = {map: 'Map reward', pack: 'Packs', base: 'Starting cards', raid: 'Raid', nest: 'Nest', smith: 'Blacksmith', unsorted: 'Not placed', materia: 'Materia', secret: 'Secret', quest: 'Quest', starpath: 'Star path'};
  const skL = k=> { const s = CARDS.skills[k]; return s ? (s[1] ? s[1] + ' ' : '') + s[0] : k; };
  const mapNo = c=> c.ml ? c.ml[0] : c.om;
  const mapTxt = id=> { const m = MAPS[id]; return m ? `Map ${m.num}${m.side ? ' (side)' : ''}: ${m.name}` : id; };
  hub.thumb = (c, size)=> c.t < 0 ? `<span class="th" style="--s:${size}px" aria-hidden="true">${esc(c.i || '🃏')}</span>`
    : `<span class="th img" style="--s:${size}px;--x:${c.t % CARDS.cols};--y:${Math.floor(c.t / CARDS.cols)}" aria-hidden="true"></span>`;
  CARDS.cards.forEach(c=>{ c.hay = [c.n, c.id, c.sp, c.an, c.r, rarName(c.r), c.ks.map(skL).join(' '), c.ks.join(' '), c.ml ? MAPS[c.ml[1]] && MAPS[c.ml[1]].name : ''].join(' ').toLowerCase(); });
  hub.hasCard = id=> !!BYID[id]; hub.openCard = id=> openCard(id);
  let built = false; const st = {q: '', m: '*', r: '*', s: '*', k: '*', o: 'map', x: false};
  const opts = (sel, list, all)=>{ $(sel).innerHTML = `<option value="*">${esc(all)}</option>` + list.map(([v, l])=> `<option value="${esc(v)}">${esc(l)}</option>`).join(''); };
  function buildCards(){
    if(built) return; built = true;
    const live = CARDS.cards.filter(c=> !c.tok && !c.un), cnt = f=>{ const n = {}; live.forEach(c=> [].concat(f(c)).forEach(v=>{ if(v != null && v !== '') n[v] = (n[v] || 0) + 1; })); return n; };
    const nm = cnt(c=> c.ml ? c.ml[1] : null);
    opts('cdM', CARDS.maps.filter(m=> nm[m.id]).sort((a, b)=> a.num - b.num || a.side - b.side).map(m=> [m.id, `${mapTxt(m.id)} (${nm[m.id]})`]), 'Any map list');
    const nk = cnt(c=> c.ks); opts('cdK', Object.keys(nk).sort((a, b)=> skL(a).replace(/^\W+/, '').localeCompare(skL(b).replace(/^\W+/, ''))).map(k=> [k, `${skL(k)} (${nk[k]})`]), 'Any skill');
    $('cdLead').textContent = `${live.length} cards you can get (plus ${CARDS.cards.length - live.length} tokens and cards not obtainable yet), read from the built game. Filter, then tap a card for its art, stats and skills per level, budget, map and pack.`;
    const bind = (id, key, ev)=> $(id).addEventListener(ev || 'change', e=>{ st[key] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; if(key === 'q') st.q = st.q.trim().toLowerCase(); render(); });
    bind('cdQ', 'q', 'input'); bind('cdM', 'm'); bind('cdK', 'k');  // 2026-12-06 (HUB6): the list keeps search, Map and Skill; the rarity, species, sort and token filters left the build
    $('cdGrid').addEventListener('click', e=>{ const b = e.target.closest('.cd'); if(b) openCard(b.dataset.id); });
    $('cdSheet').addEventListener('click', e=>{ if(e.target.closest('[data-close]')) closeCard(); else if(e.target.closest('[data-cedit]')) setEdit(!editOn); });
    document.addEventListener('keydown', e=>{ if(e.key === 'Escape' && !$('cdSheet').hidden) closeCard(); });
    render();
  }
  const budTxt = c=> c.u1 == null ? '' : `💰 ${c.u1}%${c.u10 != null ? ' / ' + c.u10 + '%' : ''}`;
  function render(){
    if(!built) return;
    const terms = st.q.split(/\s+/).filter(Boolean);
    const list = CARDS.cards.filter(c=> (st.x || (!c.tok && !c.un)) && (st.m === '*' || (c.ml && c.ml[1] === st.m)) && (st.r === '*' || (c.r || 'none') === st.r)
      && (st.s === '*' || (c.sp || '').split(', ').includes(st.s)) && (st.k === '*' || c.ks.includes(st.k)) && terms.every(t=> c.hay.includes(t)));
    const o = st.o, mo = c=> { const n = mapNo(c); return n == null ? 9999 : n * 10 + (c.ml && MAPS[c.ml[1]] && MAPS[c.ml[1]].side ? 5 : 0); };
    list.sort((a, b)=> o === 'name' ? a.n.localeCompare(b.n) : o === 'rarity' ? (rIdx(b.r) - rIdx(a.r)) || a.n.localeCompare(b.n)
      : o === 'u1' || o === 'u10' ? ((b[o] == null ? -1 : b[o]) - (a[o] == null ? -1 : a[o])) || a.n.localeCompare(b.n) : (mo(a) - mo(b)) || (rIdx(a.r) - rIdx(b.r)) || a.n.localeCompare(b.n));
    $('cdN').textContent = `${list.length} card${list.length === 1 ? '' : 's'}` + (st.m !== '*' ? ` on ${mapTxt(st.m)}` : '') + (CARDS.wants[st.m] && CARDS.wants[st.m].length ? ` · card wants: ${CARDS.wants[st.m].map(w=> w.skill).join(', ')}` : '');
    $('cdGrid').innerHTML = list.map(c=> `<button type="button" class="cd r-${esc(c.r || 'none')}${c.un ? ' is-un' : ''}" data-id="${esc(c.id)}">${hub.thumb(c, 44)}<span class="cd-m">`
      + `<b>${esc(c.n)}${c.af === 1 ? ' <span title="your art flag">🚩</span>' : c.af === 2 ? ' <span title="art redo">♻️</span>' : ''}</b>`
      + `<span class="ln"><span class="rtx rtx-${esc(c.r || 'none')}">${esc(rarName(c.r))}</span>${mapNo(c) != null ? ' · Map ' + mapNo(c) : ''}${c.pk ? ' · Pack ' + c.pk : ''} · ⚔${c.a} ❤${c.h} 🪵${c.c} ⏳${c.w}${c.u1 != null ? ' · ' + budTxt(c) : ''}</span>`
      + `<span class="cd-sk">${c.ks.length ? esc(c.ks.map(skL).join(' · ')) : '<i>no skills</i>'}</span></span></button>`).join('')
      || '<p class="dec-empty">Nothing matches. Clear a filter or the search.</p>';
  }
  const uniq = xs=>{ const seen = new Set(); return xs.filter(x=>{ const k = String(x || '').toLowerCase(); if(!k || seen.has(k)) return false; seen.add(k); return true; }); };  // species, animal and types without repeats
  let DET = null, lastFocus = null, curId = null, editOn = false;
  const det = ()=>{ if(!DET){ try{ DET = JSON.parse(hubGet('lazy/cards-detail.json')); }catch(e){ DET = {}; } } return DET; };
  hub.cardDetail = id=> det()[id] || {};
  // 2026-12-06 (HUB5Xb; owner 10-19 17:44: "... s.t. i can edit the values"): the detail's Edit mode. balance_edit_tab.js (hub.cardEditor) draws the form
  // into #cdEdit and saves to the db collection cardEdits; the mode stays on from card to card until it is turned off.
  function setEdit(on){ editOn = on; const b = document.querySelector('#cdBody [data-cedit]'), box = $('cdEdit'); if(!b || !box) return;
    b.setAttribute('aria-pressed', String(on)); b.textContent = on ? '✏️ Done editing' : '✏️ Edit'; box.hidden = !on;
    if(on) hub.cardEditor.open(curId, det()[curId] || {}, box); else hub.cardEditor.close(); }
  const bar = (v, lbl)=> v == null ? '' : `<div class="bud"><span>${lbl}</span><span class="bud-b"><i style="width:${Math.min(100, v)}%" class="${v > 100 ? 'over' : v < 60 ? 'under' : ''}"></i></span><b>${v}%</b></div>`;
  function openCard(id){
    const c = BYID[id]; if(!c) return; buildCards(); if(!$('cdSheet').contains(document.activeElement)) lastFocus = document.activeElement; curId = id;
    const canEdit = !!(hub.cardEditor && hub.cardEditor.has(id));
    const d = det()[id] || {}, lv = d.lv || [];
    let last = []; lv.forEach(r=>{ if(r[3]) last = r[3]; });
    const rows = lv.map(r=> `<tr><td>${r[0]}</td><td class="n">${r[1]}</td><td class="n">${r[2]}</td><td>${r[3] ? (r[3].length ? r[3].map(x=> esc(x.split(' — ')[0])).join('<br>') : '<i>no skills</i>') : '<span class="same">same</span>'}</td></tr>`).join('');
    const w = c.ml && CARDS.wants[c.ml[1]] || [];
    const where = [c.om != null ? `First found by Map ${c.om}` : 'Not obtainable on the road yet', c.ml ? `on the list of ${mapTxt(c.ml[1])}` : '', c.pk ? `Pack ${c.pk}` : '', `source: ${SRC[c.src] || c.src || '?'}`].filter(Boolean).join(' · ');
    $('cdBody').innerHTML = `<div class="cdd-top r-${esc(c.r || 'none')}">${hub.thumb(c, 112)}<div><h2 id="cdTitle">${esc(c.n)}</h2>`
      + `<span class="rtx rtx-${esc(c.r || 'none')}">${esc(rarName(c.r))}</span> <code>${esc(c.id)}</code>${c.tok ? ' <span class="chip">token</span>' : ''}${c.un ? ' <span class="chip">not obtainable</span>' : ''}`
      + `<p class="cdd-sp">${esc(uniq([c.sp, c.an].concat(d.ar || [])).join(' · '))}</p>`
      + (canEdit ? `<p class="cdd-edb"><button type="button" class="btn sm" data-cedit aria-pressed="false">✏️ Edit</button></p>` : '') + `</div></div>`
      + (d.flag ? `<p class="cdd-flag">🚩 <b>Your art flag</b> (${esc(d.flag[1])}): ${esc(d.flag[0] || 'no reason given')}</p>` : '')
      + (d.redo ? `<p class="cdd-redo">♻️ <b>Art redo:</b> ${esc(d.redo)}</p>` : '')
      + `<p class="cdd-where">${esc(where)}${c.ml ? ` <a href="#biomes" data-go="${esc(JSON.stringify({tab: 'biomes', el: 'bm-' + c.ml[1]}))}">Biome →</a>` : ''}</p>`
      + (w.length ? `<p class="cdd-want">🙋 Card wants on this map: ${esc(w.map(x=> x.skill + (x.note ? ' (' + x.note + ')' : '')).join(', '))}</p>` : '')
      + `<div class="cdd-stats"><div><b>${c.c}</b><small>Cost</small></div><div><b>${c.w}</b><small>Wait</small></div><div><b>${c.a}</b><small>Attack L${c.b}</small></div><div><b>${c.h}</b><small>Health L${c.b}</small></div></div>`
      + (canEdit ? '<div id="cdEdit" class="ce-box" hidden></div>' : '')
      + (c.u1 != null ? `<h3>Budget use (cap 1)</h3>${bar(c.u1, 'Level 1')}${bar(c.u10, 'Level 10')}<p class="note">${esc(c.bst === 'band' ? 'In band at Levels 1, 3 and 10.' : c.bst === 'over' ? 'Over budget at some level.' : c.bst === 'under' ? 'Under 60% at some level.' : '')}</p>` : '')
      + `<h3>Skills at Level 10</h3>${last.length ? '<ul class="cdd-sk">' + last.map(x=> `<li>${esc(x)}</li>`).join('') + '</ul>' : '<p>None.</p>'}`
      + (rows ? `<h3>Level by level</h3><div class="bm-tw"><table class="lv-t"><thead><tr><th>Lv</th><th>⚔</th><th>❤</th><th>Skills</th></tr></thead><tbody>${rows}</tbody></table></div>` : '')
      + ((d.f || []).length ? `<h3>In ${d.nf} enemy deck${d.nf === 1 ? '' : 's'}</h3><ul class="cdd-f">${d.f.map(f=> `<li>Map ${esc(f[0])} · ${esc(f[2])} ${esc(f[3])}</li>`).join('')}${d.nf > d.f.length ? `<li>…and ${d.nf - d.f.length} more</li>` : ''}</ul>` : '')
      + (d.fl ? `<p class="cdd-fl">“${esc(d.fl)}”</p>` : '');
    $('cdSheet').hidden = false; $('cdSheet').querySelector('.cd-x').focus();
    if(canEdit) setEdit(editOn); else if(hub.cardEditor) hub.cardEditor.close();
  }
  function closeCard(){ const s = $('cdSheet'); if(!s || s.hidden) return; s.hidden = true; if(hub.cardEditor) hub.cardEditor.close(); const f = lastFocus; lastFocus = null; if(f && f.focus) f.focus(); }
  { const sh = $('cdSheet'); if(sh && sh.parentNode !== document.body) document.body.appendChild(sh); }  // the sheet shows over any tab (HUB8)
  hub.onShow.cards = buildCards;

  // ---------- global search: cards from CARDS, the rest from search-index.json (fetched on first use, HUB4) ----------
  const TYPES = {'Card': '🎴', 'Decision': '🗳️', 'Action items': '🎯', 'Biome': '🗺️', 'Skill': '🧮', 'Art': '🎨', 'Effects': '🎞️', 'Doc': '📖', 'Changelog': '🗒️'};
  const ORDER = Object.keys(TYPES);
  const IDX_CARDS = CARDS.cards.map(c=> ({type: 'Card', label: c.n, sub: `${rarName(c.r)}${mapNo(c) != null ? ' · Map ' + mapNo(c) : ''} · ${c.ks.map(skL).join(', ') || 'no skills'}`, hay: c.hay, text: '', go: {card: c.id}, c}));
  let IDX = null;
  function loadIdx(){ if(IDX) return IDX; let rows = []; try{ rows = JSON.parse(hubGet('search-index.json')); }catch(e){ console.warn('search-index.json not loaded', e); }
    return IDX = IDX_CARDS.concat(rows.map(r=> ({type: r[0], label: r[1], sub: r[2], hay: (r[1] + ' ' + r[2] + ' ' + r[3]).toLowerCase(), text: r[3], go: r[4]}))); }
  const q = $('hubQ'), res = $('hubRes'); let hits = [], sel = -1;
  const mark = (s, terms)=>{ let h = esc(s); terms.forEach(t=>{ if(t.length < 2) return; h = h.replace(new RegExp('(' + esc(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); }); return h; };
  function snippet(text, terms){ if(!text) return ''; const low = text.toLowerCase(); let i = -1; for(const t of terms){ i = low.indexOf(t); if(i >= 0) break; }
    if(i < 0) return text.slice(0, 140); const a = Math.max(0, i - 50); return (a ? '…' : '') + text.slice(a, a + 160) + (a + 160 < text.length ? '…' : ''); }
  function search(){
    const v = q.value.trim().toLowerCase(), terms = v.split(/\s+/).filter(Boolean);
    if(!terms.length){ res.hidden = true; q.setAttribute('aria-expanded', 'false'); return; }
    const groups = {};
    loadIdx().forEach(e=>{ if(!terms.every(t=> e.hay.includes(t))) return; const L = e.label.toLowerCase();
      const s = (L === v ? 1000 : 0) + (L.startsWith(v) ? 300 : 0) + (L.includes(v) ? 100 : 0) + terms.filter(t=> L.includes(t)).length * 20;
      (groups[e.type] = groups[e.type] || []).push([s, e]); });
    hits = []; let html = '';
    ORDER.forEach(ty=>{ const g = groups[ty]; if(!g) return; g.sort((a, b)=> b[0] - a[0]);
      const max = ty === 'Card' ? 8 : 6, shown = g.slice(0, max);
      html += `<div class="hs-g">${TYPES[ty]} ${esc(ty)}${g.length > max ? ` · top ${max} of ${g.length}` : ''}</div>`;
      shown.forEach(([, e])=>{ const k = hits.push(e) - 1;
        html += `<div class="hs-i" role="option" id="hs-${k}" data-k="${k}" aria-selected="false">${e.c ? hub.thumb(e.c, 36) : `<span class="hs-ty">${TYPES[ty]}</span>`}<span><b>${mark(e.label, terms)}</b>`
          + `<small>${mark(e.type === 'Card' ? e.sub : (e.sub ? e.sub + ' — ' : '') + snippet(e.text, terms), terms)}</small></span></div>`; }); });
    res.innerHTML = html || '<div class="hs-none">Nothing found. Try fewer words.</div>';
    res.hidden = false; q.setAttribute('aria-expanded', 'true'); sel = hits.length ? 0 : -1; paint();
  }
  function paint(){ res.querySelectorAll('.hs-i').forEach(el=> el.setAttribute('aria-selected', String(+el.dataset.k === sel)));
    const cur = $('hs-' + sel); if(cur) cur.scrollIntoView({block: 'nearest'}); q.setAttribute('aria-activedescendant', sel >= 0 ? 'hs-' + sel : ''); }
  function pick(k){ const e = hits[k]; if(!e) return; res.hidden = true; q.setAttribute('aria-expanded', 'false'); q.blur(); hub.go(e.go); }
  q.addEventListener('input', search);
  q.addEventListener('focus', ()=>{ if(q.value.trim()) search(); });
  q.addEventListener('keydown', e=>{
    if(e.key === 'ArrowDown'){ e.preventDefault(); if(hits.length){ sel = (sel + 1) % hits.length; paint(); } }
    else if(e.key === 'ArrowUp'){ e.preventDefault(); if(hits.length){ sel = (sel - 1 + hits.length) % hits.length; paint(); } }
    else if(e.key === 'Enter'){ e.preventDefault(); pick(sel); }
    else if(e.key === 'Escape'){ res.hidden = true; q.setAttribute('aria-expanded', 'false'); } });
  res.addEventListener('mousedown', e=>{ const it = e.target.closest('.hs-i'); if(it){ e.preventDefault(); pick(+it.dataset.k); } });
  document.addEventListener('mousedown', e=>{ if(!e.target.closest('.hs')){ res.hidden = true; q.setAttribute('aria-expanded', 'false'); } });
  document.addEventListener('keydown', e=>{ if(e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) && !e.metaKey && !e.ctrlKey){ e.preventDefault(); q.focus(); q.select(); } });

  // ---------- theme: auto -> light -> dark ----------
  const tb = $('hubTheme'), root = document.documentElement;
  const setTheme = t=>{ if(t === 'light' || t === 'dark') root.dataset.theme = t; else delete root.dataset.theme;
    tb.textContent = t === 'light' ? '☀️' : t === 'dark' ? '🌙' : '🌓'; tb.title = tb.ariaLabel = 'Colour theme: ' + (t || 'auto'); try{ localStorage.setItem('hub.theme', t || 'auto'); }catch(e){} };
  setTheme(root.dataset.theme || 'auto');
  tb.addEventListener('click', ()=>{ const cur = root.dataset.theme || 'auto'; setTheme(cur === 'auto' ? 'light' : cur === 'light' ? 'dark' : 'auto'); });

  // the first view: the #hash, else the last one open, else Actions (the artifact frame may drop the hash)
  // a #view link opens that view; any other #id scrolls to it if it exists (doc anchors) and otherwise does nothing
  window.addEventListener('hashchange', ()=>{ const h = location.hash.slice(1); if(!h) return; if($('p-' + h) || ALIAS[h]) return show(h); const el = $(h); if(el) el.scrollIntoView(); });
  document.querySelector('nav.modebar').addEventListener('click', e=>{ const b = e.target.closest('button'); if(b) show(b.dataset.mode === 'live' ? 'live' : lastThink); });
  hub.onShow.live = ()=>{ const p = $('p-live'); if(!window.hubLive){ try{ const s = document.createElement('script'); s.textContent = hubGet('lazy/live.js'); document.head.append(s); }catch(e){ p.textContent = 'Could not load the live view. Reload the page.'; return; } } window.hubLive.init(p); };
  hub.start = ()=> show(location.hash.slice(1) || (()=>{ try{ return localStorage.getItem('hub.tab'); }catch(e){ return ''; } })() || 'actions');
})();

// 2026-12-14 (HUBACT1, owner: one big section with labels to filter by): the Actions list. Chips of one kind add up (OR), kinds narrow (AND);
// the counts follow the other filters; the state is kept per viewer.
(function(){
  const sec = document.getElementById('act-all'); if(!sec) return;
  const list = document.getElementById('arList'), bar = document.getElementById('arBar'), KEY = 'hubActFilter', rows = [...list.children];
  const KO = ['Ask', 'Decision', 'Running', 'Built', 'Live', 'Design', 'Explore', 'Backlog'], esc = t=> String(t).replace(/[&<>"]/g, c=> ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
  const have = {k: new Set(rows.map(r=> r.dataset.k)), a: new Set(rows.map(r=> r.dataset.a))};
  let S = {k: [], a: [], q: '', s: 'new'}; try{ Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); }catch(e){}
  S.k = (S.k || []).filter(x=> have.k.has(x)); S.a = (S.a || []).filter(x=> have.a.has(x));
  const kinds = KO.filter(k=> have.k.has(k)), areas = [...have.a].sort();
  const chip = (g, v)=> `<button type="button" class="ar-chip${g === 'k' ? ' k-' + v : ''}" data-g="${g}" data-v="${esc(v)}" aria-pressed="false">${esc(v)} <b></b></button>`;
  bar.innerHTML = `<div class="ar-row" role="group" aria-label="Kind">${kinds.map(k=> chip('k', k)).join('')}</div><div class="ar-row" role="group" aria-label="Area">${areas.map(a=> chip('a', a)).join('')}</div>
    <div class="ar-row cd-bar"><input type="search" id="arQ" placeholder="Search actions…" aria-label="Search actions" autocomplete="off"><select id="arS" aria-label="Sort"><option value="new">Newest first</option><option value="old">Oldest first</option><option value="kind">By kind</option><option value="az">A to Z</option></select><button type="button" class="ar-chip" id="arClr">Clear</button><span class="ar-n" id="arN" role="status" aria-live="polite"></span></div>`;
  const q = document.getElementById('arQ'), so = document.getElementById('arS'); q.value = S.q || ''; so.value = S.s || 'new';
  const ok = (r, skip)=> (skip === 'k' || !S.k.length || S.k.includes(r.dataset.k)) && (skip === 'a' || !S.a.length || S.a.includes(r.dataset.a)) && (!S.q || r.dataset.hay.includes(S.q.toLowerCase()));
  const cmp = {new: (x, y)=> y.dataset.d.localeCompare(x.dataset.d), old: (x, y)=> (x.dataset.d || '~').localeCompare(y.dataset.d || '~'),
    kind: (x, y)=> KO.indexOf(x.dataset.k) - KO.indexOf(y.dataset.k) || y.dataset.d.localeCompare(x.dataset.d), az: (x, y)=> x.querySelector('.ar-t').textContent.localeCompare(y.querySelector('.ar-t').textContent)};
  function apply(){
    try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){}
    let n = 0; rows.forEach(r=>{ const v = ok(r); r.hidden = !v; if(v) n++; });
    [...rows].sort(cmp[S.s] || cmp.new).forEach(r=> list.appendChild(r));
    bar.querySelectorAll('.ar-chip[data-g]').forEach(b=>{ const g = b.dataset.g, v = b.dataset.v; b.setAttribute('aria-pressed', S[g].includes(v));
      b.querySelector('b').textContent = rows.filter(r=> ok(r, g) && r.dataset[g] === v).length; });
    document.getElementById('arN').textContent = n + ' of ' + rows.length + (n ? '' : ' · nothing matches');
  }
  bar.addEventListener('click', e=>{ const b = e.target.closest('button'); if(!b) return;
    if(b.id === 'arClr'){ S.k = []; S.a = []; S.q = ''; q.value = ''; } else if(b.dataset.g){ const l = S[b.dataset.g], i = l.indexOf(b.dataset.v); i < 0 ? l.push(b.dataset.v) : l.splice(i, 1); }
    apply(); });
  q.oninput = ()=>{ S.q = q.value.trim(); apply(); }; so.onchange = ()=>{ S.s = so.value; apply(); };
  window.hubActReveal = id=>{ const r = document.getElementById(id); if(r && r.hidden){ S.k = []; S.a = []; S.q = ''; q.value = ''; apply(); } };
  apply();
})();
