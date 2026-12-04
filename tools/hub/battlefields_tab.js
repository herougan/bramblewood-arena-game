// battlefields_tab.js — the 🏞️ Battlefields tab, inlined into .hub/index.html by tools/hub/build_hub.py. Reads BF_DATA (tools/hub/battlefields_data.py: every
// picture of art/{battlefields,grounds,scenes,backings,boardframes}, its size, where the game uses it now, and its place in a bf-<group>.webp sprite sheet).
// 2026-12-05 (package HUBBF1; owner 00:52: "show me what battlefield backgrounds we have designed so far. Im thinking of reusing some of them as the general
// background during battle, while picking one for the battlefield - up-res-ing it."): thumbnails (tap = full size, pixel-crisp), and two pick buttons a picture:
// "general battle background" and "the battlefield (to up-res)". The picks persist in the artifact's db (collection "battlefieldPicks", doc id
// "<role>:<group>:<name>", body {role, group, name, file, picked, updatedAt}; role = general | battlefield), the way 🗂 Units by theme saves unitPicks.
// Without db the picks last for this visit only: a note and Copy JSON. Nothing goes into browser storage. Claude reads them with tools/hub/pull_battlefield_picks.md.
(function(){
  const $ = id=> document.getElementById(id);
  const esc = s=> String(s == null ? '' : s).replace(/[&<>"]/g, c=> ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'})[c]);
  const hub = window.hub;
  if(!hub || typeof BF_DATA === 'undefined') return;
  const ROLES = {general: 'General battle background', battlefield: 'The battlefield (to up-res)'};
  const ITEM = {}; BF_DATA.groups.forEach(g=> g.items.forEach(it=>{ it.g = g; ITEM[g.id + ':' + it.n] = it; }));
  const picks = {}; let db = null, mode = 'pending', note = '';
  const timers = {}, busy = {}, chains = {};
  const docId = (role, key)=> role + ':' + key;
  const sprite = (it, k)=> `width:${it.w * k}px;height:${it.h * k}px;background-image:url(${it.g.sheet});background-position:-${it.x * k}px -${it.y * k}px;background-size:${it.g.sw * k}px ${it.g.sh * k}px`;
  function card(g, it){
    const key = g.id + ':' + it.n, gen = !!picks[docId('general', key)], bfp = !!picks[docId('battlefield', key)];
    const no = /^(Not used|Hidden)/.test(it.use);
    return `<div class="bf-card${gen ? ' is-gen' : ''}${bfp ? ' is-bf' : ''}" data-key="${esc(key)}">`
      + `<button type="button" class="bf-img" data-open="${esc(key)}" style="${sprite(it, 144 / it.h > 144 / it.w ? 144 / it.w : 144 / it.h)}" aria-label="Full size: ${esc(it.n)}"></button>`
      + `<span class="bf-cap">${esc(it.cap)}</span><span class="bf-file"><code>${esc(it.file)}</code><br>${it.w} × ${it.h} px</span>`
      + `<span class="bf-use${no ? ' no' : ''}">${esc(it.use)}</span>`
      + `<span class="bf-pks"><button type="button" class="bf-pk" data-role="general" data-pick="${esc(key)}" aria-pressed="${gen}">${gen ? '✓ ' : ''}General background</button>`
      + `<button type="button" class="bf-pk" data-role="battlefield" data-pick="${esc(key)}" aria-pressed="${bfp}">${bfp ? '✓ ' : ''}The battlefield (up-res)</button></span></div>`;
  }
  function groupHTML(g){
    let h = `<div class="bf-gh">${esc(g.title)}<small>${g.items.length} pictures</small></div><p class="note">${esc(g.note)}</p>`, row = null, open = false;
    g.items.forEach(it=>{ if(it.row !== row){ if(open) h += '</div>'; row = it.row; open = true; h += `<div class="bf-rh">${esc(row)}</div><div class="bf-grid">`; } h += card(g, it); });
    return h + (open ? '</div>' : '');
  }
  function render(){
    const host = $('bfHost'); if(!host) return;
    host.querySelector('.bf-body').innerHTML = BF_DATA.groups.map(groupHTML).join('');
    renderStatus(); renderChosen();
  }
  function renderChosen(){
    const el = $('bfChosen'); if(!el) return;
    el.innerHTML = Object.keys(ROLES).map(r=>{
      const ks = Object.keys(picks).filter(k=> k.startsWith(r + ':')).map(k=> k.slice(r.length + 1)).filter(k=> ITEM[k]);
      return `<div class="bf-chosen"><b>${esc(ROLES[r])}:</b> ` + (ks.length ? ks.map(k=> `<span class="bf-chip">${esc(ITEM[k].g.id + '/' + ITEM[k].n)}<button type="button" data-clear="${esc(r + ':' + k)}" aria-label="Clear">×</button></span>`).join('') : '<span class="note">none picked yet</span>') + '</div>';
    }).join('');
  }
  function renderStatus(flash){
    const el = $('bfStatus'); if(!el) return; const n = Object.keys(picks).length;
    const msg = mode === 'pending' ? 'Connecting to the hub\'s saved picks…'
      : mode === 'on' ? `Picks are saved to this hub for Claude (${n} picked${flash ? ' · ' + flash : ''}).`
      : `<b>Picks can't be saved here.</b> They last for this visit only; ${n ? n + ' picked · ' : ''}use Copy JSON and paste it to Claude.`;
    el.className = 'bf-status' + (mode === 'on' || mode === 'pending' ? '' : ' is-off');
    el.innerHTML = `<span>${msg}</span><button type="button" class="btn" data-copy>📋 Copy JSON</button><span id="bfCopied" aria-live="polite"></span>`;
  }
  function toggle(role, key, on){
    const id = docId(role, key); if(on) picks[id] = true; else delete picks[id];
    const c = document.querySelector(`#bfHost .bf-card[data-key="${CSS.escape(key)}"]`);
    if(c){ c.classList.toggle(role === 'general' ? 'is-gen' : 'is-bf', on); const b = c.querySelector(`.bf-pk[data-role="${role}"]`);
      b.setAttribute('aria-pressed', String(on)); b.textContent = (on ? '✓ ' : '') + (role === 'general' ? 'General background' : 'The battlefield (up-res)'); }
    renderChosen(); renderStatus(); if(mode === 'on') save(role, key);
  }
  async function connect(){
    let d = null;
    try{ d = window.claude && typeof window.claude.use === 'function' ? await window.claude.use('db') : null; }catch(e){ d = null; }
    if(!d){ mode = 'off'; renderStatus(); return; }
    db = d; mode = 'on'; renderStatus();
    try{
      db.collection('battlefieldPicks').onSnapshot(snap=>{
        const seen = {};
        snap.docs.forEach(doc=>{ const x = doc.data() || {}; if(!ROLES[x.role] || typeof x.group !== 'string' || typeof x.name !== 'string' || !ITEM[x.group + ':' + x.name]) return; seen[docId(x.role, x.group + ':' + x.name)] = x.picked === true; });
        new Set(Object.keys(picks).concat(Object.keys(seen))).forEach(k=>{ if(timers[k] || busy[k]) return; if(seen[k]) picks[k] = true; else delete picks[k]; });
        render();
      }, err=>{ mode = err && err.code === 'revoked' ? 'off' : 'ro'; renderStatus(); });
    }catch(e){ mode = 'off'; renderStatus(); }
  }
  function save(role, key){
    const id = docId(role, key), it = ITEM[key]; clearTimeout(timers[id]);
    timers[id] = setTimeout(()=>{ delete timers[id]; busy[id] = true;
      chains[id] = (chains[id] || Promise.resolve()).then(()=> db.collection('battlefieldPicks').doc(id).set({role, group: it.g.id, name: it.n, file: it.file, picked: !!picks[id], updatedAt: new Date().toISOString()}))
        .then(()=>{ delete busy[id]; renderStatus('Saved'); }, err=>{ delete busy[id];
          if(err && (err.code === 'invalid_argument' || err.code === 'revoked' || err.code === 'not_granted')){ mode = 'ro'; renderStatus(); }
          else renderStatus('Not saved (' + esc(err && err.code || 'error') + '): tap it again'); });
    }, 300);
  }
  function picksJSON(){
    const now = new Date().toISOString(), list = Object.keys(picks).map(id=>{ const i = id.indexOf(':'), role = id.slice(0, i), key = id.slice(i + 1), it = ITEM[key]; return it ? {role, group: it.g.id, name: it.n, file: it.file, picked: true, updatedAt: now} : null; }).filter(Boolean);
    return JSON.stringify({collection: 'battlefieldPicks', picks: list}, null, 1) + '\n';
  }
  function copyJSON(){
    const text = picksJSON(), out = $('bfCopied'), done = m=>{ if(out) out.textContent = m; };
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(()=> done('Copied'), ()=> done('Copy failed'));
    else done('Copy not available here');
  }
  function lightbox(key){
    const it = ITEM[key]; if(!it) return; const lb = $('bfLb');
    const k = Math.max(1, Math.floor(Math.min((innerWidth - 40) / it.w, (innerHeight - 140) / it.h)));
    lb.innerHTML = `<span class="bf-img" style="${sprite(it, k)}" role="img" aria-label="${esc(it.n)}"></span><div class="bf-lbt"><b>${esc(it.file)}</b> · ${it.w} × ${it.h} px shown at ${k}× · ${esc(it.use)}</div><button type="button" class="btn" data-close>Close</button>`;
    lb.hidden = false; lb.querySelector('[data-close]').focus();
  }
  hub.onShow.battlefields = function(){
    const host = $('bfHost'); if(!host || host.dataset.on) return; host.dataset.on = '1';
    const total = BF_DATA.groups.reduce((n, g)=> n + g.items.length, 0);
    host.innerHTML = `<div class="dec-head"><h1>🏞️ Battlefields</h1><p>Every battlefield picture we have, ${total} in all, by group: where the game uses it now, and two buttons to mark it. Tap a picture for its full size. `
      + `Mark what you would reuse as the <b>general battle background</b>, and the one picture that should become <b>the battlefield</b> (Claude will up-res it). Picks are saved to this hub, so Claude can read them back (<code>tools/hub/pull_battlefield_picks.md</code>).</p></div>`
      + `<div id="bfStatus"></div><div id="bfChosen"></div><div class="bf-body"></div><div class="bf-lb" id="bfLb" hidden></div>`;
    host.addEventListener('click', e=>{
      const o = e.target.closest('[data-open]'); if(o){ lightbox(o.dataset.open); return; }
      const p = e.target.closest('.bf-pk'); if(p){ toggle(p.dataset.role, p.dataset.pick, p.getAttribute('aria-pressed') !== 'true'); return; }
      const c = e.target.closest('[data-clear]'); if(c){ const id = c.dataset.clear, i = id.indexOf(':'); toggle(id.slice(0, i), id.slice(i + 1), false); return; }
      if(e.target.closest('[data-copy]')){ copyJSON(); return; }
      if(e.target.closest('[data-close]') || e.target === $('bfLb')) $('bfLb').hidden = true;
    });
    document.addEventListener('keydown', e=>{ const lb = $('bfLb'); if(e.key === 'Escape' && lb && !lb.hidden) lb.hidden = true; });
    render(); connect();
  };
})();
