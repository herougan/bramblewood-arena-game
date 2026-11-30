// review_tab.js — the 🔎 Review tab, inlined into .hub/index.html by tools/hub/build_hub.py after RV_DATA (tools/hub/review_data.py).
// 2026-12-01 (package REVIEW1; owner 00:21: "prepare the master hub, game's card list and skirmish list for my review tomorrow morning"; 00:23: the
// faction cards, FACTION2). Phone-first: four views (cards, skirmishes, packs, factions), each run a closed block with its totals, one line pair per card.
// No h2 / h3 here on purpose: the hub's auto-fold (hubCollapse) wraps headings, and these blocks fold themselves. Missing inputs read "pending".
(function(){
  if(typeof RV_DATA === 'undefined') return;
  const R = RV_DATA, $ = id=> document.getElementById(id), hub = window.hub || {onShow:{}};
  const esc = s=> String(s == null ? '' : s).replace(/[&<>"]/g, c=> ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
  const RN = {starter:'Starter', common:'Common', uncommon:'Uncommon', rare:'Rare', veryrare:'Very rare', superrare:'Super rare', epic:'Epic', heroic:'Heroic', unique:'Unique', legendary:'Legendary', mythic:'Mythic'};
  const FL = {magical:['✨', 'magical'], 'new':['🆕', 'new card'], stat:['📏', 'stat change needed'], trigger:['⚡', 'trigger-based']};
  const LABEL = {cardmap1:'CARDMAP1', newcards3:'NEWCARDS3', skilldist1:'SKILLDIST1', skillvar1:'SKILLVAR1', field3:'FIELD3', packs2:'PACKS2', faction2:'FACTION2'};
  const st = {view:'cards', run:'*', src:'*', flag:false, q:'', srun:'*', boss:false, issues:false};
  const pend = k=> !String(R.status[k] || '').startsWith('ok');
  const pendNote = (k, what)=> `<p class="rv-pend">⏳ <b>${LABEL[k]} pending</b>: ${esc(what)} (${esc(R.files[k])} ${esc(R.status[k])}). It shows here on the next hub build after the file lands.</p>`;
  const nameBtn = (id, n)=> hub.hasCard && hub.hasCard(id) ? `<button type="button" class="rv-n" data-card-open="${esc(id)}">${esc(n)}</button>` : `<b class="rv-n">${esc(n)}</b>`;
  const rar = r=> `<span class="rv-r rtx rtx-${esc(r || 'none')}">${esc(RN[r] || r || '—')}</span>`;
  const srcCls = s=> s.startsWith('pack') ? 'pk' : s.startsWith('faction') ? 'fa' : s === 'Special' ? 'sp' : s === 'skirmish' ? 'sk' : s === 'starter' ? 'st' : 'mp';

  // ---------- 1. cards ----------
  const runs = R.runs.filter(r=> R.cards.some(c=> c.run === r));
  function totals(list){
    const n = list.length, t = list.filter(c=> c.fl.includes('trigger')).length, k = {combo:0, simple:0, signature:0, vanilla:0};
    list.forEach(c=> k[c.kind] = (k[c.kind] || 0) + 1);
    return `${n} cards · ⚡ ${n ? Math.round(100 * t / n) : 0}% trigger · ${k.combo} combo · ${k.simple + k.signature} simple${k.signature ? ` (${k.signature} signature)` : ''}${k.vanilla ? ` · ${k.vanilla} vanilla` : ''}`;
  }
  const same = (a, b)=> JSON.stringify(a) === JSON.stringify(b);
  function cardRow(c){
    const fl = c.fl.map(f=> `<span class="rv-f rv-f-${f}" title="${FL[f][1]}">${FL[f][0]}</span>`).join('');
    const stats = c.a == null ? '<span class="rv-st">stats —</span>' : `<span class="rv-st" title="Attack / Health / cost">⚔${c.a} ❤${c.h} 🪵${c.c}</span>`;
    const now = c.now && c.now.length ? c.now.join(', ') : (c.fl.includes('new') ? 'new card' : 'no skills');
    let eff;
    if(c.to == null) eff = `<span class="rv-now">${esc(now)}</span> <i class="rv-mute">(no proposal)</i>`;
    else if(same(c.now, c.to)) eff = `<span class="rv-now">${esc(now)}</span> <i class="rv-mute">= unchanged</i>`;
    else eff = `<span class="rv-now rv-was">${esc(now)}</span> <span class="rv-arr">→</span> <span class="rv-to">${esc(c.to.length ? c.to.join(', ') : 'no skills')}</span>`;
    return `<div class="rv-c${c.fl.length ? ' is-fl' : ''}"><div class="rv-l1">${nameBtn(c.id, c.n)} ${rar(c.r)} ${stats} <span class="rv-src rv-s-${srcCls(c.src)}">${esc(c.src)}</span>${fl}</div>`
      + `<div class="rv-l2">${eff}</div>`
      + (c.stat ? `<div class="rv-l3">📏 ${esc(c.stat)}</div>` : '') + (c.note ? `<div class="rv-l3 rv-mute">${esc(c.note)}</div>` : '') + '</div>';
  }
  function cardsView(){
    if(pend('cardmap1') && !R.cards.length) return pendNote('cardmap1', 'the Maps 0-40 lists');
    const srcs = [...new Set(R.cards.map(c=> c.src).concat(R.cards.some(c=> c.src.startsWith('pack ')) ? ['pack'] : [], R.cards.some(c=> c.src.startsWith('faction ')) ? ['faction'] : []))];
    const terms = st.q.toLowerCase().split(/\s+/).filter(Boolean);
    const keep = c=> (st.run === '*' || c.run === st.run) && (st.src === '*' || c.src === st.src || c.src.startsWith(st.src + ' ')) && (!st.flag || c.fl.length)
      && terms.every(t=> (c.n + ' ' + c.id + ' ' + c.now.join(' ') + ' ' + (c.to || []).join(' ') + ' ' + c.src).toLowerCase().includes(t));
    let h = `<div class="rv-bar"><select id="rvRun" aria-label="Run"><option value="*">All runs</option>${runs.map(r=> `<option${st.run === r ? ' selected' : ''}>${esc(r)}</option>`).join('')}</select>`
      + `<select id="rvSrc" aria-label="Source"><option value="*">Any source</option>${srcs.sort().map(s=> `<option value="${esc(s)}"${st.src === s ? ' selected' : ''}>${esc(s === 'pack' ? 'any pack' : s === 'faction' ? 'any faction' : s)}</option>`).join('')}</select>`
      + `<label class="rv-chk"><input type="checkbox" id="rvFlag"${st.flag ? ' checked' : ''}> flagged only</label>`
      + `<input type="search" id="rvQ" placeholder="Card or skill…" value="${esc(st.q)}" aria-label="Search the card list"></div>`
      + `<p class="rv-leg">Effects: today → proposed (${pend('skillvar1') ? 'SKILLDIST1 swaps; SKILLVAR1 pending' : 'SKILLVAR1'}${R.faction2 ? '; faction cards FACTION2' : ''}). Source: ${pend('packs2') ? 'CARDMAP1 (PACKS2 pending)' : 'PACKS2'}. L5 / L10: learnt at that level. Flags: ✨ magical · 🆕 new card · 📏 stat change needed · ⚡ trigger-based. Tap a name for the card.</p>`;
    let shown = 0;
    runs.forEach(r=>{
      const all = R.cards.filter(c=> c.run === r), list = all.filter(keep); if(!list.length) return; shown += list.length;
      const byMap = {}; list.forEach(c=>{ const k = c.map + '|' + c.side; (byMap[k] = byMap[k] || []).push(c); });
      h += `<details class="rv-run"${st.run !== '*' || terms.length || st.flag ? ' open' : ''}><summary><span class="rv-rt">${esc(r)}</span><small>${totals(all)}${list.length < all.length ? ` · showing ${list.length}` : ''}</small></summary>`;
      Object.keys(byMap).forEach(k=>{ const [m, side] = k.split('|'), cs = byMap[k], f = R.fights.find(x=> x.n === +m);
        h += `<div class="rv-map"><span class="rv-mt">Map ${m} · ${esc(side ? side + ' (side map)' : f ? f.name : '')}</span> <small>${cs.length}</small></div>` + cs.map(cardRow).join(''); });
      h += '</details>';
    });
    return h + (shown ? '' : '<p class="rv-pend">Nothing matches. Clear a filter.</p>');
  }

  // ---------- 2. skirmishes ----------
  function fightRow(r){
    const lead = r.leaders.length ? `👑 ${esc(r.leaders.join(' + '))}${r.lhow === 'auto' ? ' <i class="rv-mute">(auto)</i>' : ''}` : '<i class="rv-mute">no leader</i>';
    const fl = r.fields.length ? `🌦 ${esc(r.fields.join(' + '))}` : '';
    const rw = r.rewardsNow.length ? `🎁 today: ${esc(r.rewardsNow.join(', '))}` : '';
    if(r.boss){
      const exp = r.exp != null ? `+EXP of step ${r.k}→${r.k + 1} (${r.exp})` : `+EXP of step ${r.k}→${r.k + 1}`;
      return `<div class="rv-fi rv-boss"><div class="rv-l1"><b>👹 ${esc(r.key)} ${esc(r.name || 'boss (pending)')}</b> <span class="rv-mute">${esc(r.kind)}${r.size ? ' · ' + r.size + ' cards' : ''}</span></div>`
        + `<div class="rv-l2">${lead} · <span class="rv-exp" title="BOSSLVL1: the map's skirmish-average EXP plus one level step k→k+1, k = 2 + floor((map-1)/10); from canonical/upgrade-costs.json forgeStepDust">${exp} on the skirmish average</span></div>`
        + (fl ? `<div class="rv-l2">picks ${fl}</div>` : '') + (rw ? `<div class="rv-l2">${rw}</div>` : '')
        + (r.reused && r.reused.length ? `<div class="rv-l3 rv-warn">⚠ boss unit also in ${esc(r.reused.join(', '))} (BOSSLVL1: not in earlier fights)</div>` : '') + '</div>';
    }
    return `<div class="rv-fi"><div class="rv-l1"><b>${esc(r.key)} ${esc(r.name || '(pending)')}</b> <span class="rv-mute">${esc(r.kind)}${r.size ? ' · ' + r.size + ' cards' : ''}</span></div>`
      + `<div class="rv-l2">${lead}${fl ? ' · ' + fl : ''}${rw ? ' · ' + rw : ''}</div></div>`;
  }
  function skirView(){
    if(pend('field3') && !R.fights.length) return pendNote('field3', 'the fights of Maps 0-40 and their fields');
    const fruns = [...new Set(R.fights.map(f=> f.run))];
    const nIss = R.fights.reduce((t, f)=> t + f.rows.filter(r=> r.boss && r.reused && r.reused.length).length, 0);
    let h = `<div class="rv-bar"><select id="rvSRun" aria-label="Run"><option value="*">All runs</option>${fruns.map(r=> `<option${st.srun === r ? ' selected' : ''}>${esc(r)}</option>`).join('')}</select>`
      + `<label class="rv-chk"><input type="checkbox" id="rvBoss"${st.boss ? ' checked' : ''}> bosses only</label>`
      + `<label class="rv-chk"><input type="checkbox" id="rvIss"${st.issues ? ' checked' : ''}> reused boss units (${nIss})</label></div>`
      + `<p class="rv-leg">Fights in the MAPORDER2 order with FIELD3's fields (⬆ = the boss's tuned field). 👑 leaders from the game's fight lists (auto = the deck's strongest card, the game's own pick). 🎁 today: the fight's first-clear card now${pend('packs2') ? '; PACKS2 (the new skirmish cards) pending' : '; the PACKS2 line under each map: its proposed skirmish cards'}. Boss EXP per BOSSLVL1.</p>`;
    fruns.forEach(run=>{
      if(st.srun !== '*' && run !== st.srun) return;
      const fs = R.fights.filter(f=> f.run === run && (!st.issues || f.rows.some(r=> r.boss && r.reused && r.reused.length))); if(!fs.length) return;
      h += `<details class="rv-run"${st.srun !== '*' || st.issues ? ' open' : ''}><summary><span class="rv-rt">${esc(run)}</span><small>${fs.length} maps · ${fs.reduce((t, f)=> t + f.rows.length, 0)} fights</small></summary>`;
      fs.forEach(f=>{
        h += `<div class="rv-map"><span class="rv-mt">Map ${f.n} · ${esc(f.name)}</span>${f.pending ? ' <span class="rv-src rv-s-pd">new map: fights pending</span>' : ''}<div class="rv-pool">pool: ${esc(f.pool.join(', '))}</div></div>`;
        if(f.skirmish2) h += `<div class="rv-fi rv-sk2">🎁 PACKS2 skirmish cards of this map: <b>${esc(f.skirmish2.join(', ') || 'none')}</b></div>`;
        h += f.rows.filter(r=> !st.boss || r.boss).map(fightRow).join('');
      });
      h += '</details>';
    });
    return h;
  }

  // ---------- 3. packs ----------
  function packBlock(p){
    return `<details class="rv-run"><summary><span class="rv-rt">${esc(p.name)}</span><small>Maps ${esc(p.maps || '?')} · ${p.size} cards · ${p.nExtras} extras</small></summary>`
      + `<div class="rv-pk"><div><b>Cards (${p.cards.length})</b>: ${esc(p.cards.join(', ') || '—')}</div>`
      + `<div><b>Extras, pack-only (${p.extras.length || p.nExtras})</b>: ${esc(p.extras.join(', ') || '—')}</div>`
      + (p.skirmish && p.skirmish.length ? `<div><b>Skirmish cards (${p.skirmish.length})</b>: ${esc(p.skirmish.join(', '))}</div>` : '')
      + (p.notes && Object.keys(p.notes).length ? `<div class="rv-mute">${Object.entries(p.notes).map(([k, v])=> esc(k + ': ' + v)).join(' · ')}</div>` : '') + '</div></details>';
  }
  const table = ps=> `<div class="rv-tw"><table class="rv-t"><thead><tr><th>Pack</th><th>Maps</th><th>Size</th><th>Extras</th></tr></thead><tbody>${ps.map(p=> `<tr><td>${esc(p.name)}</td><td>${esc(p.maps)}</td><td>${p.size}</td><td>${p.nExtras}</td></tr>`).join('')}</tbody></table></div>`;
  function raw(o, d){ d = d || 0;  // an input whose shape this page does not know yet: shown as nested lists, not dropped
    if(o == null || typeof o !== 'object') return esc(o);
    if(Array.isArray(o)) return o.every(x=> x == null || typeof x !== 'object') ? esc(o.join(', ')) : '<ul>' + o.map(x=> `<li>${raw(x, d + 1)}</li>`).join('') + '</ul>';
    return '<ul>' + Object.entries(o).map(([k, v])=> v && typeof v === 'object' && d < 4 ? `<li><details><summary>${esc(k)}</summary>${raw(v, d + 1)}</details></li>` : `<li><b>${esc(k)}</b>: ${raw(v, d + 1)}</li>`).join('') + '</ul>';
  }
  function packsView(){
    let h = '';
    if(R.packs2){ h += `<p class="rv-leg">PACKS2: ${R.packs2.length} packs on Maps 0-40. Skirmish cards per map are in ⚔️ Skirmishes; in 🎴 Cards the source reads pack N, pack N extra (pack-only), skirmish or Special (map-only).</p>` + table(R.packs2) + R.packs2.map(packBlock).join('');
      if(R.packs2sched && R.packs2sched.length) h += `<details class="rv-run"><summary><span class="rv-rt">Schedule past Map 40</span><small>${R.packs2sched.length} packs to Map ${esc(R.packs2sched[R.packs2sched.length - 1][2])}</small></summary><div class="rv-pk">${R.packs2sched.map(x=> `Pack ${esc(x[0])}: ${esc(x[1])}-${esc(x[2])}`).join(' · ')}</div></details>`;
      if(R.packs2flags) h += `<details class="rv-run"><summary><span class="rv-rt">Flags</span><small>${Object.keys(R.packs2flags).join(' · ')}</small></summary>${Object.entries(R.packs2flags).map(([k, v])=> `<div class="rv-pk"><b>${esc(k)}</b>: ${Array.isArray(v) ? esc(v.join(', ')) : v && typeof v === 'object' ? Object.entries(v).map(([a, b])=> `${esc(a)} (${esc(b)})`).join('; ') : esc(v)}</div>`).join('')}</details>`; }
    else if(R.packs2raw) h += `<p class="rv-pend">PACKS2 landed in a shape this page does not read yet; the data as it is:</p><div class="rv-raw">${raw(R.packs2raw)}</div>`;
    else h += pendNote('packs2', 'the new packs (Maps 0-20: 3 packs, 21-40: 2), sizes, extras, skirmish vs pack cards');
    if(!R.packs2 && R.packsCM) h += `<p class="rv-leg">Until then, CARDMAP1's six packs (the current proposal):</p>` + table(R.packsCM) + R.packsCM.map(packBlock).join('');
    return h;
  }

  // ---------- 4. factions ----------
  const fcard = f=> `<div class="rv-c"><div class="rv-l1"><b class="rv-n">${esc(f[0])}</b> ${rar(f[1])} <span class="rv-st">Map ${esc(f[2])}</span>${f[4] ? '<span class="rv-f" title="new card">🆕</span>' : ''}</div><div class="rv-l2">${esc(f[3] || '—')}</div></div>`;
  function facView(){
    if(R.faction2raw) return `<p class="rv-pend">FACTION2 landed in a shape this page does not read yet; the data as it is:</p><div class="rv-raw">${raw(R.faction2raw)}</div>`;
    if(!R.faction2) return pendNote('faction2', 'faction cards per side and era (0-20 / 21-40 / 41-60), the predictable track, the generic cards in the faction pack');
    const F = R.faction2;
    return `<p class="rv-leg">FACTION2: ${F.sides.length} sides. Their Maps 0-40 cards are in the card list too, source "faction (side)".</p>` + F.sides.map(s=> `<details class="rv-run"><summary><span class="rv-rt">${esc(s.side)}${s.pool ? ' <small>(pool side ' + esc(s.pool) + ')</small>' : ''}</span><small>${s.ids.length} cards · ${Object.entries(s.eras).map(([e, l])=> `Maps ${esc(e)}: ${l.length}`).join(' · ')} · track ${s.track.length} steps</small></summary>`
      + Object.entries(s.eras).map(([e, l])=> `<div class="rv-map"><span class="rv-mt">Maps ${esc(e)}</span> <small>${l.length}</small></div>` + l.map(fcard).join('')).join('')
      + (s.track.length ? `<div class="rv-map"><span class="rv-mt">Predictable track</span> <small>own side only, one step per main map</small></div><div class="rv-tw"><table class="rv-t"><thead><tr><th>Map</th><th>Card</th><th>Copies</th><th></th></tr></thead><tbody>${s.track.map(t=> `<tr><td>${esc(t[0])}</td><td>${esc(t[1])}</td><td>${esc(t[2])}</td><td class="rv-mute">${esc(t[3])}</td></tr>`).join('')}</tbody></table></div>` : '')
      + '</details>').join('')
      + `<details class="rv-run"><summary><span class="rv-rt">Generic cards in the faction pack</span><small>${F.generic.length} cards (both sides)</small></summary>${F.generic.map(fcard).join('')}</details>`
      + (F.moves && F.moves.length ? `<details class="rv-run"><summary><span class="rv-rt">Pool changes</span><small>${F.moves.length}</small></summary>${F.moves.map(m=> `<div class="rv-c"><b>${esc(m[0])}</b> ${esc(m[1])}<div class="rv-l3 rv-mute">${esc(m[2])}</div></div>`).join('')}</details>` : '');
  }

  // ---------- shell ----------
  const VIEWS = [['cards', '🎴 Cards', ()=> R.cards.length], ['skir', '⚔️ Skirmishes', ()=> R.fights.reduce((t, f)=> t + f.rows.length, 0)], ['packs', '📦 Packs', ()=> R.packs2 ? R.packs2.length : 'pending'], ['fac', '🏳️ Factions', ()=> R.faction2 ? R.faction2.sides.length : 'pending']];
  function render(){
    const host = $('rvHost'); if(!host) return;
    const stat = Object.keys(LABEL).map(k=> `<span class="rv-in ${pend(k) ? 'is-pd' : ''}" title="${esc(R.files[k] + ': ' + R.status[k])}">${LABEL[k]} ${pend(k) ? '⏳' : '✓'}</span>`).join('');
    const body = st.view === 'skir' ? skirView() : st.view === 'packs' ? packsView() : st.view === 'fac' ? facView() : cardsView();
    host.innerHTML = `<div class="rv-head"><div class="rv-h1">🔎 Review · Maps 0-40</div><div class="rv-ins">${stat}</div></div>`
      + `<div class="dec-seg rv-seg" role="group" aria-label="Review view">${VIEWS.map(([k, l, n])=> `<button type="button" data-rv="${k}" aria-pressed="${st.view === k}">${l} <b>${n()}</b></button>`).join('')}</div>`
      + `<div class="rv-body">${body}</div>`;
  }
  document.addEventListener('click', e=>{ const b = e.target.closest('[data-rv]'); if(!b || !b.closest('#rvHost')) return; st.view = b.dataset.rv; render(); });
  document.addEventListener('change', e=>{ const t = e.target; if(!t.closest || !t.closest('#rvHost')) return;
    const m = {rvRun:'run', rvSrc:'src', rvFlag:'flag', rvSRun:'srun', rvBoss:'boss', rvIss:'issues'}[t.id]; if(!m) return; st[m] = t.type === 'checkbox' ? t.checked : t.value; render(); });
  let qt = 0; document.addEventListener('input', e=>{ if(e.target.id !== 'rvQ') return; st.q = e.target.value; clearTimeout(qt);
    qt = setTimeout(()=>{ render(); const q = $('rvQ'); if(q){ q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }, 250); });
  let built = false;
  hub.onShow.review = ()=>{ if(!built){ built = true; render(); } };
  window.hubReviewRender = render;
})();
