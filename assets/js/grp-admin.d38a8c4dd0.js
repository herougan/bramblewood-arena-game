function bloom2AddCond(v){ const b = bloom2Value(v); b.when.push(BLOOM2_CONDS.find(k=> !b.when.includes(k)) || 'wet'); return b; }
function bloom2RemoveCond(v, j){ const b = bloom2Value(v); if(b.when.length > 1) b.when.splice(j, 1); return b; }
function bloom2ReadRow(rowEl){ const q = k=> rowEl && rowEl.querySelector(`[data-sk="${k}"]`);
  return {when: [...(rowEl ? rowEl.querySelectorAll('[data-sk="bl2c"]') : [])].map(x=> x.value), mode: (q('bl2mode') || {}).value === 'or' ? 'or' : 'and', lumber: Math.max(0, Math.round(Number((q('bl2lum') || {}).value) || 0))}; }
function bloom2RowsHTML(i, v){ const b = bloom2Value(v), w = b.when.length ? b.when : ['wet'], name = k=> BLOOM_COPY_COND_NAMES[k] || k;
  const line = (k, j)=> `<span class="bl2-line">${j ? `<span class="bl2-join">${escapeHtml(b.mode === 'or' ? TX('ui.bloom2-or') : TX('ui.bloom2-and'))}</span>` : ''}<select data-sk="bl2c" data-i="${i}" data-j="${j}" aria-label="${escapeAttr(TX('ui.bloom2-cond'))}">${BLOOM2_CONDS.concat(BLOOM2_CONDS.includes(k) ? [] : [k]).map(c=> `<option value="${escapeAttr(c)}" ${c === k ? 'selected' : ''}>${escapeHtml(name(c))}</option>`).join('')}</select>${w.length > 1 ? `<button type="button" class="btn small ghost bl2-rm" data-bl2rm="${i}" data-j="${j}" aria-label="${escapeAttr(TX('ui.bloom2-rm'))}" title="${escapeAttr(TX('ui.bloom2-rm'))}">−</button>` : ''}</span>`;
  return `<span class="bl2-box">${w.map(line).join('')}<button type="button" class="btn small ghost bl2-add" data-bl2add="${i}">${escapeHtml(TX('ui.bloom2-add'))}</button>`
    + `<select data-sk="bl2mode" data-i="${i}" aria-label="${escapeAttr(TX('ui.bloom2-mode'))}" title="${escapeAttr(TX('ui.bloom2-mode'))}"><option value="and" ${b.mode !== 'or' ? 'selected' : ''}>${escapeHtml(TX('ui.bloom2-all'))}</option><option value="or" ${b.mode === 'or' ? 'selected' : ''}>${escapeHtml(TX('ui.bloom2-any'))}</option></select>`
    + `<label class="bl2-lum" title="${escapeAttr(TX('ui.bloom2-lumber-tip'))}">🪵<input type="number" min="0" max="9" class="w-52" data-sk="bl2lum" data-i="${i}" value="${b.lumber}" aria-label="${escapeAttr(TX('ui.bloom2-lumber-tip'))}"></label></span>`; }
function oneOffTagHTML(p){ return p && p.oneOff ? `<span class="sk-oneoff" title="A one-off: specific to this animal, not to a map">one-off</span>` : ''; }
function eng36StatusKeys(){ return Object.keys(ENG36_STATUS_LIST).map(k=> 'status:' + k).sort((a, b)=> resistOptionLabel(a).localeCompare(resistOptionLabel(b))); }
function blankSpeeches(){
  const s = {};
  CUSTOM_SPEECH_TRIGGERS.forEach(t=> s[t.key] = ['','','']);
  return s;
}
function resistElementOptionsList(){
  const dmg = [...DMG_TYPES.filter(t=>t!=='physical'), 'radiation'];
  const abilities = PASSIVE_DEFS.filter(p=> !p.retired).map(p=>p.key).filter(k=>!RESIST_ABILITY_EXCLUDE.has(k));
  return [...new Set([...dmg, ...abilities])].sort((a,b)=>resistOptionLabel(a).localeCompare(resistOptionLabel(b)));
}
function resistTypeOptionsList(){
  return [...cardTypeNames()].sort((a,b)=>resistOptionLabel(a).localeCompare(resistOptionLabel(b)));
}
function resistOptionsList(){
  return [...new Set([...resistElementOptionsList(), ...resistTypeOptionsList()])].sort((a,b)=>resistOptionLabel(a).localeCompare(resistOptionLabel(b)));
}
function swarmWhat(t){ const k = String(t).startsWith('skill:') ? String(t).slice(6) : '', d = k && skillDefOf(k); return k ? (d && d.label) || k : String(t); }
function allSpeciesNames(){ const out = new Set(Object.keys(SPECIES_PHYLUM)); try{ Object.values(getCardDefs()).forEach(d=> (d.species||[]).forEach(x=> x && out.add(x))); }catch(e){} return [...out].sort(); }
async function deleteCustomCard(id){
  const snapshot = getCardDefs()[id] || null;
  if(!dbHandle){
    await cloudWriteCardOverride(id, {data:null, deleted:true, deleted_snapshot:snapshot});
    liveDeletes[id]=true; liveTombstones[id]={id, __deleted:true, deletedSnapshot:snapshot, deletedAt:nowIso()}; delete liveCards[id];
    persistLocalCardOverlay();
    onCardsChanged();
    await logTxn({action:'deleted', cardId:id, cardName: snapshot&&snapshot.name, icon: snapshot&&snapshot.icon, before:snapshot, after:null});
    return;
  }
  await dbHandle.collection('cards').doc(id).set({id, __deleted:true, deletedSnapshot:snapshot, deletedAt:nowIso()});
  await logTxn({action:'deleted', cardId:id, cardName: snapshot&&snapshot.name, icon: snapshot&&snapshot.icon, before:snapshot, after:null});
}
function blankCard(){
  return {id:'', name:'', icon:'🌰', archetypes:[], cost:0, wait:1, attack:0, health:1,
    dmgType:'physical', resist:[], mechanicLine:'none', graceCost:0, exileCost:null, devilryCost:0, effects:{}, token:false, test:false, flavor:'', locked:false, tags:[], rarity:'common', splashEffect:'none'};
}
function nextNumericId(){
  let max = 0;
  Object.values(getCardDefs()).forEach(d=>{ if(d.numericId && d.numericId>max) max = d.numericId; });
  Object.values(liveTombstones||{}).forEach(t=>{
    const snap = t.deletedSnapshot;
    if(snap && snap.numericId && snap.numericId>max) max = snap.numericId;
  });
  return max+1;
}
function ensureCardMeta(c){
  if(c.id){
    const canonical = getCardDefs()[c.id];
    if(canonical){
      if(!canonical.numericId && canonical.numericId !== 0) canonical.numericId = nextNumericId();
      if(!canonical.uuid) canonical.uuid = genUUID();
      c.numericId = canonical.numericId;
      c.uuid = canonical.uuid;
      return;
    }
  }
  if(!c.numericId && c.numericId !== 0) c.numericId = nextNumericId();
  if(!c.uuid) c.uuid = genUUID();
}
function lvl10SkillOpts(c){ const P = (typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget.PARAMS) || [], out = new Set();
  const add = fx=> Object.keys(fx || {}).forEach(k=>{ const v = fx[k]; if(k !== 'triggers' && !P.includes(k) && (typeof v === 'number' || v === true || (v && typeof v === 'object' && typeof v.v === 'number'))) out.add(k); });
  add(c.effects); Object.values(c.levelSkills || {}).forEach(add); Object.values(c.levelBonus || {}).forEach(o=> add(o && o.skills)); return [...out]; }
function levelStatsEditorHTML(c){
  const {from} = cardLevelRange(c), to = Math.min(10, cardMaxLevel(c)), ls = c.levelStats || {}, lb = c.levelBonus || {}, opts = lvl10SkillOpts(c), rows = [];
  const P = (typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget.PARAMS) || [], arrive = L=> Object.keys((c.levelSkills || {})[L] || {}).filter(k=> !P.includes(k)).map(k=> ` <small class="lvb-new">+${escapeHtml((skillDefOf(k) || {}).label || k)}</small>`).join('');
  if(from > 0){ const cur = curveStatsAtLevel(Object.assign({}, c, {levelStats: undefined}), 0), ov = ls[0] || ls['0'] || {};
    rows.push(`<tr data-lv0="1" class="is-hatch"><th>Lv 0</th><td colspan="2"><input type="number" min="0" class="lvs-atk" aria-label="Attack at level 0" placeholder="${cur.attack}" value="${ov.attack != null ? ov.attack : ''}"> <input type="number" min="1" class="lvs-hp" aria-label="Health at level 0" placeholder="${cur.health}" value="${ov.health != null ? ov.health : ''}"></td><td></td><td></td><td></td></tr>`); }
  for(let L = from + 1; L <= to; L++){ const o = lb[L] || lb[String(L)] || {}, sk = Object.keys(o.skills || {})[0] || '', sv = sk ? lvl10Num(o.skills[sk]) : '';
    rows.push(`<tr data-lv="${L}"><th>Lv ${L}</th>
      <td><input type="number" min="0" class="lvb-atk" aria-label="+Attack at level ${L}" value="${o.attack || ''}" placeholder="0"></td>
      <td><input type="number" min="0" class="lvb-hp" aria-label="+Health at level ${L}" value="${o.health || ''}" placeholder="0"></td>

      <td class="lvb-tot"></td><td class="lvb-fill"></td>
      <td class="lvb-sk"><select class="lvb-key" aria-label="${escapeAttr(TX('ui.lvl10-skill'))} ${L}"><option value=""></option>${opts.map(k=> `<option value="${escapeAttr(k)}"${k === sk ? ' selected' : ''}>${escapeHtml((skillDefOf(k) || {}).label || k)}</option>`).join('')}</select><input type="number" min="1" class="lvb-n" aria-label="${escapeAttr(TX('ui.lvl10-skill'))} ${L} N" value="${sv}">${arrive(L)}</td></tr>`); }
  return `<details class="lvs-box" ${Object.keys(lb).length ? 'open' : ''}><summary>${TX('ui.lvl10-title')} <small class="lvb-style"></small></summary>
    <p class="lvs-help">${TX('ui.lvl10-help')}</p>
    <div class="lvs-tools"><button type="button" class="btn small ghost" id="lvsClear">${TX('ui.lvl10-clear')}</button></div>
    <div class="lvs-scroll"><table class="lvs-table"><thead><tr><th>Lv</th><th>+⚔</th><th>+❤</th><th>${TX('ui.lvl10-total')}</th><th>${TX('ui.lvl10-budget')}</th><th>${TX('ui.lvl10-skill')}</th></tr></thead><tbody>
      ${rows.filter(r=> r.includes('is-hatch')).join('')}<tr class="is-base"><th>Lv ${from}</th><td>${c.attack}</td><td>${c.health}</td><td class="lvb-tot">${c.attack}/${c.health}</td><td class="lvb-fill"></td><td></td></tr>${rows.filter(r=> !r.includes('is-hatch')).join('')}</tbody></table></div></details>`;
}
function readLevelStatsEditor(){
  const box = document.querySelector('#editorOverlay .lvs-box'); if(!box) return null;
  const base = editingCard || {}, ls = {}, lb = {}, prev = Object.assign({}, base.effects || {});
  const h0 = box.querySelector('tr[data-lv0]'); if(h0){ const a = h0.querySelector('.lvs-atk').value, h = h0.querySelector('.lvs-hp').value; if(a !== '' || h !== ''){ const o = {}; if(a !== '') o.attack = Math.max(0, Math.round(Number(a) || 0)); if(h !== '') o.health = Math.max(1, Math.round(Number(h) || 1)); ls[0] = o; } }
  box.querySelectorAll('tr[data-lv]').forEach(tr=>{ const L = +tr.dataset.lv, a = Math.max(0, Math.round(Number(tr.querySelector('.lvb-atk').value) || 0)), h = Math.max(0, Math.round(Number(tr.querySelector('.lvb-hp').value) || 0));
    Object.assign(prev, ((base.levelSkills || {})[L]) || {}); const k = tr.querySelector('.lvb-key').value, n = Math.round(Number(tr.querySelector('.lvb-n').value) || 0), o = {};
    if(a) o.attack = a; if(h) o.health = h;
    if(k && n >= 1){ const was = prev[k] !== undefined ? prev[k] : (((base.levelBonus || {})[L] || {}).skills || {})[k]; const v = was && typeof was === 'object' && !Array.isArray(was) ? Object.assign({}, was, {v: n}) : n; o.skills = {[k]: v}; prev[k] = v; }
    if(Object.keys(o).length) lb[L] = o; });
  return {levelStats: ls, levelBonus: lb}; }
function applyLevelStatsEditor(c){ const r = readLevelStatsEditor(); if(!r || !c) return;
  if(Object.keys(r.levelStats).length) c.levelStats = r.levelStats; else delete c.levelStats;
  if(Object.keys(r.levelBonus).length) c.levelBonus = r.levelBonus; else delete c.levelBonus; }
function wireLevelStatsEditor(){
  const box = document.querySelector('#editorOverlay .lvs-box'); if(!box) return;
  const T = sbCanon(), pct = v=> Math.round(v * 100) + '%';
  const refresh = ()=>{ const atk = Number((document.getElementById('fAtk') || {}).value) || 0, hp = Number((document.getElementById('fHp') || {}).value) || 1, r = readLevelStatsEditor() || {levelBonus: {}};
    const probe = Object.assign({}, editingCard, {attack: atk, health: hp, levelBonus: r.levelBonus, levelStats: undefined}), from = cardBaseLevel(probe);
    try{ probe.obtainMap = cardObtainMap(editingCard); }catch(e){}
    const base = box.querySelector('tr.is-base'); if(base){ base.children[1].textContent = atk; base.children[2].textContent = hp; base.querySelector('.lvb-tot').textContent = atk + '/' + hp; }
    const fill = L=>{ if(!T || !T.budgetAt) return null; const b = T.budgetAt(probe, L, from); return b && b.N > 0 ? b : null; };
    const b0 = fill(from); if(base && b0) base.querySelector('.lvb-fill').textContent = pct(b0.x1 / b0.N);
    let top = null; box.querySelectorAll('tr[data-lv]').forEach(tr=>{ const L = +tr.dataset.lv, st = statsAtLevel(probe, L), b = fill(L); tr.querySelector('.lvb-tot').textContent = st.attack + '/' + st.health;
      const c = tr.querySelector('.lvb-fill'); c.textContent = b ? pct(b.x1 / b.N) : ''; c.classList.toggle('is-over', !!(b && !b.ok)); if(b) top = {L, b}; });
    const sEl = box.querySelector('.lvb-style'); if(sEl && b0 && top && T){ const st = statsAtLevel(probe, top.L), so = T.budget(Object.assign({}, probe, {attack: st.attack, health: st.health, levelBonus: undefined, levelSkills: undefined, effects: T.formAt(probe, from, from).effects}), {level: top.L});
      const g = top.b.x1 - b0.x1, sk = Math.max(0, top.b.x1 - so.x1), sh = g > 0 ? sk / g : 0;
      sEl.textContent = TX('ui.lvl10-style', {s: sh < 0.05 ? 'A' : sh < 0.175 ? 'B' : sh < 0.375 ? 'C' : 'D', n: Math.round(sh * 100)}); } };
  ['fAtk', 'fHp'].forEach(id=>{ const el = document.getElementById(id); if(el) el.addEventListener('input', refresh); });
  box.addEventListener('input', refresh); box.addEventListener('change', refresh);
  const clr = document.getElementById('lvsClear'); if(clr) clr.onclick = ()=>{ box.querySelectorAll('input').forEach(i=> i.value = ''); box.querySelectorAll('select').forEach(s=> s.value = ''); refresh(); };
  setTimeout(refresh, 0);
}
function ceDraftSig(){ try{ return JSON.stringify(editorDraftFromForm()) + '|' + String((editingCard && editingCard.art) || '').length; }catch(e){ return ''; } }
function ceNavPos(){ return ceNav && editingCard && editingCard.id ? ceNav.ids.indexOf(editingCard.id) : -1; }
function ceNavHTML(){
  const i = ceNavPos(); if(i < 0) return ''; const n = ceNav.ids.length, tip = escapeAttr(TX('ui.ui27-nav-tip'));
  return `<span class="ui27-nav" role="group" aria-label="${tip}"><button type="button" class="btn small ghost ui27-nav-btn" data-ce-nav="-1" ${i === 0 ? 'disabled' : ''} title="${tip}">‹ ${escapeHtml(TX('ui.ui27-prev'))}</button><span class="ui27-nav-pos">${escapeHtml(TX('ui.ui27-nav-of', {i: i + 1, n}))}</span><button type="button" class="btn small ghost ui27-nav-btn" data-ce-nav="1" ${i === n - 1 ? 'disabled' : ''} title="${tip}">${escapeHtml(TX('ui.ui27-next'))} ›</button></span>`; }
function ceNavGo(dir){
  const i = ceNavPos(); if(i < 0) return false; const j = i + dir; if(j < 0 || j >= ceNav.ids.length) return false;
  const dirty = ceNav.base != null && ceDraftSig() !== ceNav.base;
  if(dirty && !(ceNav.armed && ceNav.armed.dir === dir && Date.now() - ceNav.armed.at < 4000)){
    ceNav.armed = {dir, at: Date.now()};
    const b = document.querySelector(`#editorOverlay [data-ce-nav="${dir}"]`); if(b){ b.classList.add('is-armed'); b.textContent = TX('ui.ui27-nav-unsaved'); }
    return false; }
  const target = ceNav.ids[j]; ceNav.armed = null; ceNav.base = null; ceNav.visited.add(editingCard.id); ceNav.visited.add(target);
  const ov = document.getElementById('editorOverlay'); if(ov) ov.innerHTML = '';
  openCardEditor(target); return true; }
function openCardEditor(defId, versionDef){
  { const d = defId && getCardDefs()[defId]; if(d && d.derivedFrom) defId = d.derivedFrom; }
  if(ceNav && !(defId && ceNav.ids.includes(defId))) ceNav = null;
  editingCard = defId ? (rawCardDef(defId) || (getCardDefs()[defId] ? JSON.parse(JSON.stringify(getCardDefs()[defId])) : poolCardForEditor(defId)) || blankCard()) : blankCard();
  if(versionDef){ const art = editingCard.art; editingCard = JSON.parse(JSON.stringify(versionDef)); if(editingCard.art==='__uploaded__'){ if(art) editingCard.art = art; else delete editingCard.art; } editingCard.__fromHistory = true; const ov = document.getElementById('editorOverlay'); if(ov) ov.innerHTML = ''; }
  delete editingCard.level; emPick = '';
  if(!editingCard.effects) editingCard.effects = {};
  if(!Array.isArray(editingCard.effects.triggers)) editingCard.effects.triggers = [];
  if(editingCard.effects.onReadyDamage && typeof editingCard.effects.onReadyDamage === 'object'){
    const od = editingCard.effects.onReadyDamage, amt = od.amount === 'attack' ? (Number(editingCard.attack)||0) : (Number(od.amount)||0);
    if(amt > 0) editingCard.effects.triggers.push({on:'onReady', do:'missile', amount:amt});
    delete editingCard.effects.onReadyDamage;
  }
  if((!editingCard.effects.resist || !editingCard.effects.resist.length) && Array.isArray(editingCard.resist) && editingCard.resist.length){
    editingCard.effects.resist = [...editingCard.resist];
  }
  if(!editingCard.speeches || typeof editingCard.speeches!=='object') editingCard.speeches = blankSpeeches();
  CUSTOM_SPEECH_TRIGGERS.forEach(t=>{
    if(!Array.isArray(editingCard.speeches[t.key])) editingCard.speeches[t.key] = ['','',''];
    while(editingCard.speeches[t.key].length < CUSTOM_SPEECH_SLOTS) editingCard.speeches[t.key].push('');
  });
  ensureCardMeta(editingCard);
  renderEditor();
}
function closeCardEditor(){ editingCard=null; editorPreviewDraft = null; ceNav = null;   document.getElementById('editorOverlay').hidden = true; document.getElementById('editorOverlay').innerHTML=''; const h = cardEditorHooks; cardEditorHooks = null; if(h && h.closed) try{ h.closed(); }catch(e){} }
function snapshotEditorForm(overlay){
  const ids = {}; overlay.querySelectorAll('input[id], select[id], textarea[id]').forEach(el=>{ if(el.id!=='fCardId') ids[el.id] = el.type==='checkbox' ? el.checked : el.value; });
  const rows = sel=> [...overlay.querySelectorAll(sel)].map(r=> r.hasAttribute('data-kc') ? null   : [...r.querySelectorAll('input,select,textarea')].map(el=> [editorCtl(el), el.type==='checkbox' ? el.checked : el.value]));
  return {ids, skills: rows('#skillRows .skill-row'), evergreen: rows('#evergreenRows .skill-row'), triggers: rows('#triggerRows .trigger-row')};
}
function restoreEditorForm(overlay, snap){
  Object.entries(snap.ids).forEach(([id, v])=>{ const el = document.getElementById(id); if(!el || !overlay.contains(el)) return; if(el.type==='checkbox') el.checked = v; else if(el.value !== v && (el.tagName!=='SELECT' || [...el.options].some(o=> o.value===v))) el.value = v; });
  const put = (sel, list)=>{ const rows = [...overlay.querySelectorAll(sel)]; if(rows.length < list.length) return; list.forEach((vals, i)=>{ if(!vals) return; const els = [...rows[i].querySelectorAll('input,select,textarea')]; if(els.length !== vals.length || els.some((el, k)=> editorCtl(el) !== vals[k][0])) return;
    els.forEach((el, k)=>{ const v = vals[k][1]; if(el.type==='checkbox') el.checked = v; else if(el.tagName!=='SELECT' || [...el.options].some(o=> o.value===v)) el.value = v; el.dispatchEvent(new Event('input', {bubbles:true})); }); }); };
  put('#skillRows .skill-row', snap.skills); put('#evergreenRows .skill-row', snap.evergreen); put('#triggerRows .trigger-row', snap.triggers);
}
function renderEditor(){
  const overlay = document.getElementById('editorOverlay');
  const first = !overlay.querySelector('.modal');
  const snap = first ? null : snapshotEditorForm(overlay);
  if(!first && editingCard) applyLevelStatsEditor(editingCard);
  const scroll = first ? 0 : ((overlay.querySelector('.modal')||{}).scrollTop || 0);
  renderEditorInner();
  if(snap) restoreEditorForm(overlay, snap);
  const modal = overlay.querySelector('.modal'); if(!modal) return;
  modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-label', 'Card editor');
  try{ wireLevelStatsEditor(); }catch(e){}
  try{ if(editingCard && editingCard.id && document.querySelector('#editorOverlay #cdpKind')){ document.querySelectorAll('.cd-placement').forEach(el=>{ if(!el.closest('#editorOverlay')) el.remove(); }); wireCodexPlacement(editingCard.id); } }catch(e){}
  modal.querySelectorAll('.field').forEach(f=>{ const l = f.querySelector(':scope > label'), inp = f.querySelector('input,select,textarea'); if(l && inp && inp.id && !l.htmlFor) l.htmlFor = inp.id; });
  overlay.onkeydown = ev=>{ if(ev.key==='Escape'){ ev.stopPropagation(); if(confirm('Close the card editor? Unsaved changes are lost.')) closeCardEditor(); return; }
    if((ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') && ceNav && !ev.altKey && !ev.ctrlKey && !ev.metaKey && !ev.shiftKey){ const t = ev.target;
      if(t && (t.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName))) return; ev.preventDefault(); ceNavGo(ev.key === 'ArrowLeft' ? -1 : 1); } };
  if(first && ceNav) setTimeout(()=>{ if(ceNav && ceNav.base == null && editingCard) ceNav.base = ceDraftSig(); }, 60);
  const idEl = document.getElementById('fCardId'); const meta = modal.querySelector('.modal-meta');
  if(idEl && meta){ const row = idEl.closest('.field-row'); if(!meta.querySelector('.ce-id')) meta.insertAdjacentHTML('afterbegin', `<span class="ce-id">${escapeHtml(editingCard.id || 'new card')}</span> · `); if(row) row.hidden = true; }
  if(first) editorMoreOpen = false;
  const secs = ['fCreatorNote', 'fSpeechTrigger', 'fBark_play'].map(id=> { const el = document.getElementById(id); return el && el.closest('.section-divider'); }).filter(Boolean);
  if(secs.length){
    const hasContent = ((document.getElementById('fCreatorNote')||{}).value||'').trim() || Object.values(editingCard.speeches||{}).some(a=> (a||[]).some(l=> l && l.trim())) || Object.values(editingCard.barks||{}).some(a=> (a||[]).length);
    const det = document.createElement('details'); det.className = 'ce-more'; det.open = editorMoreOpen || !!hasContent;
    det.innerHTML = '<summary>More: Creator’s note, battlefield speech and voice lines</summary>';
    secs[0].before(det); secs.forEach(sec=> det.appendChild(sec));
    det.addEventListener('toggle', ()=>{ editorMoreOpen = det.open; });
  }
  mountEditorSide(modal);
  if(scroll){ modal.scrollTop = scroll; requestAnimationFrame(()=>{ try{ if(modal.isConnected && Math.abs(modal.scrollTop - scroll) > 2) modal.scrollTop = scroll; }catch(e){} }); }
  if(first){ const n = document.getElementById('fName'); if(n) setTimeout(()=> n.focus(), 30); }
}
function editorDraftFromForm(){
  const saved = editingCard;
  try{ editingCard = JSON.parse(JSON.stringify(saved)); const id = saved.id; const d = readEditorFormIntoCard(true); if(!id) d.id = 'preview'; return d; }
  catch(e){ return saved; } finally { editingCard = saved; }
}
function mountEditorSide(modal){
  const c = editingCard; if(!c) return;
  const head = modal.querySelector('.modal-head-row'); if(!head || modal.querySelector('.ce-side')) return;
  const isBuiltIn = !!(c.id && CARD_DEFS_BASELINE[c.id]), changed = !!(c.id && liveCards[c.id]);
  head.insertAdjacentHTML('afterend', `<aside class="ce-side" aria-label="Preview and art">
    <div class="ce-preview" id="cePreview" aria-live="polite"></div>
    <div class="ce-art">
      <div class="ce-art-row"><span class="ce-art-thumb" id="ceArtThumb"></span><div><b>Art</b><small id="ceArtNote"></small></div></div>
      <input type="text" id="ceArtUrl" placeholder="Image path or URL" aria-label="Art image path or URL" value="${escapeAttr(c.art && !String(c.art).startsWith('data:') ? c.art : '')}">
      <div class="ce-art-btns"><label class="btn small ghost ce-upload">⬆ Upload<input type="file" id="ceArtFile" accept="image/png,image/webp,image/jpeg,image/gif" hidden></label><button type="button" class="btn small ghost" id="ceArtRemove">Remove art</button></div>
      ${artReviewEditorHTML(c)  }
    </div>
    ${isBuiltIn && changed ? '<button type="button" class="btn small ghost ce-revert" id="ceRevert" title="Drop every edit and go back to the card as it shipped">↺ Revert to original</button>' : ''}
    <div class="ce-mode">${cloudCardAdmin ? '☁️ Saving publishes live for every player' : '💾 Saves in this browser only'}</div>
    ${c.__fromHistory ? '<div class="ce-mode ce-unsaved">↶ An earlier version is loaded. Save to keep it.</div>' : ''}
    ${c.id ? '<details class="ce-history" id="ceHistory"><summary>History</summary><div id="ceHistoryList" class="ce-hist-list">Loading…</div></details>' : ''}
  </aside>`);
  { const side = modal.querySelector('.ce-side'), body = document.createElement('div'), main = document.createElement('div');
    body.className = 'ce-body'; main.className = 'ce-main';
    while(side.nextSibling) main.appendChild(side.nextSibling);
    side.parentNode.insertBefore(body, side); body.appendChild(main); body.appendChild(side);
    modal.classList.add('has-ce-side'); }
  if(c.id) fetchTxns().then(txns=>{
    const list = document.getElementById('ceHistoryList'); if(!list || !editingCard || editingCard.id!==c.id) return;
    const mine = txns.filter(t=> t.cardId===c.id).slice(0, 12);
    if(!mine.length){ list.textContent = 'No saved changes yet.'; return; }
    const ago = at=>{ const m = Math.round((Date.now() - new Date(at))/60000); return m<1 ? 'just now' : m<60 ? m+' min ago' : m<1440 ? Math.round(m/60)+' h ago' : new Date(at).toLocaleDateString(); };
    const word = {created:'Created', edited:'Edited', deleted:'Deleted', restored:'Restored', reverted:'Reverted'};
    list.innerHTML = mine.map((t, i)=>{
      const what = t.action==='edited' && t.before && t.after ? diffSummary(t.before, t.after) : '';
      return `<div class="ce-hist-row"><div><b>${word[t.action]||t.action}</b> <small>${ago(t.at)}</small>${what ? `<span>${escapeHtml(what)}</span>` : ''}</div>`
        + (t.before ? `<button type="button" class="btn small ghost" data-hist="${i}" title="Load the card as it was before this change. Nothing is saved until you press Save.">↶ Before this</button>` : '') + '</div>';
    }).join('');
    list.querySelectorAll('[data-hist]').forEach(b=> b.addEventListener('click', ()=>{
      if(!confirm('Load the version before this change into the editor? Anything you typed and did not save is replaced.')) return;
      openCardEditor(c.id, mine[+b.dataset.hist].before);
    }));
  });
  const refresh = ()=>{
    if(!editingCard || !document.getElementById('cePreview')) return;
    const d0 = editorDraftFromForm(); d0.art = editingCard.art;
    let d = d0; try{ if(d0.levelSkills || cardBaseLevel(d0) < 1) d = Object.assign({}, d0, {effects: effectsAtLevel(d0, cardBaseLevel(d0))}); }catch(e){}
    editorPreviewDraft = d;
    const pv = document.getElementById('cePreview');
    if(pv){
      const html = cardTileHTML(d, {inPlay:true});
      if(pv.dataset.html !== html){
        pv.dataset.html = html; pv.innerHTML = html + '';
        const tile = pv.querySelector('.card-tile'); if(tile) tile.insertAdjacentHTML('beforeend', '<span class="ce-glint" aria-hidden="true"></span>');
        if(!pv.dataset.wired){
          pv.dataset.wired = '1';
          setTimeout(()=> pv.classList.add('ce-flashed'), 1600);
          pv.addEventListener('pointermove', e=>{
            const t = pv.querySelector('.card-tile'); if(!t) return;
            const r = t.getBoundingClientRect();
            const x = Math.max(0, Math.min(1, (e.clientX - r.left)/r.width)), y = Math.max(0, Math.min(1, (e.clientY - r.top)/r.height));
            t.style.setProperty('--ce-mx', (x*100).toFixed(1)+'%'); t.style.setProperty('--ce-my', (y*100).toFixed(1)+'%');
            t.style.setProperty('--ce-tx', ((0.5 - y)*12).toFixed(2)+'deg'); t.style.setProperty('--ce-ty', ((x - 0.5)*12).toFixed(2)+'deg');
            pv.classList.add('ce-hover', 'ce-flashed');
          });
          pv.addEventListener('pointerleave', ()=>{ pv.classList.remove('ce-hover'); const t = pv.querySelector('.card-tile'); if(t){ t.style.setProperty('--ce-tx','0deg'); t.style.setProperty('--ce-ty','0deg'); } });
        }
      }
    }
    try{ ceBudgetRefresh(d0); }catch(e){}
    const th = document.getElementById('ceArtThumb'); if(th) th.innerHTML = editingCard.art ? `<img src="${escapeAttr(editingCard.art)}" alt="">` : `<span>${escapeHtml(d.icon||'🌰')}</span>`;
    const note = document.getElementById('ceArtNote'); if(note) note.textContent = editingCard.art ? (String(editingCard.art).startsWith('data:') ? 'Uploaded image' : 'From a path or URL') : 'No art: the icon is shown';
  };
  let t = null; const soon = ()=>{ clearTimeout(t); t = setTimeout(refresh, 120); };
  modal.addEventListener('input', soon); modal.addEventListener('change', soon);
  const url = document.getElementById('ceArtUrl');
  const newArt = v=>{ if(v === editingCard.art) return; editingCard.art = v; applyArtReview(editingCard, false); const chk = document.getElementById('edArtRejectedChk'), rs = document.getElementById('edArtReason'), at = document.querySelector('.ce-art-review-at'); if(chk) chk.checked = false; if(rs){ rs.value = ''; rs.hidden = true; } if(at) at.remove(); };
  url.addEventListener('change', ()=>{ const v = url.value.trim(); if(v) newArt(v); refresh(); });
  document.getElementById('ceArtFile').addEventListener('change', ev=>{
    const f = ev.target.files && ev.target.files[0]; if(!f) return;
    if(f.size > 300*1024){ showToast('That image is over 300 KB. Use a smaller one (cards are drawn at about 160 px).', 'warn'); return; }
    const r = new FileReader(); r.onload = ()=>{ newArt(r.result); url.value = ''; refresh(); }; r.readAsDataURL(f);
  });
  document.getElementById('ceArtRemove').addEventListener('click', ()=>{ delete editingCard.art; url.value = ''; refresh(); });
  wireArtReviewEditor();
  const rv = document.getElementById('ceRevert');
  if(rv) rv.addEventListener('click', async ()=>{
    if(!confirm(`Revert ${c.name} to the original card? Every edit to it is dropped${cloudCardAdmin ? ' for every player' : ' in this browser'}.`)) return;
    const before = getCardDefs()[c.id] || null;
    delete liveCards[c.id]; persistLocalCardOverlay();
    const published = await cloudWriteCardOverride(c.id, {data: CARD_DEFS_BASELINE[c.id], deleted:false, deleted_snapshot:null});
    onCardsChanged();
    try{ await logTxn({action:'reverted', cardId:c.id, cardName:c.name, icon:c.icon, before, after:CARD_DEFS_BASELINE[c.id]}); }catch(e){}
    showToast(published ? `↺ ${c.name} reverted for every player.` : `↺ ${c.name} reverted in this browser.`, 'ok');
    closeCardEditor();
  });
  refresh();
}
function renderEditorInner(){
  const c = editingCard;
  const overlay = document.getElementById('editorOverlay');
  overlay.hidden = false;
  const isNew = !CARD_DEFS_BASELINE[c.id] && !liveCards[c.id];
  overlay.innerHTML = `<div class="modal">
    <div class="modal-head-row">
      <h2>${c.id? '✏️ Edit '+(c.name||'Card') : '🆕 Create a Card'}<span class="modal-meta">#${c.numericId!=null ? c.numericId : '—'} · ${escapeAttr(c.uuid||'')}</span>${cardFirstMapHTML(c)  }</h2>
      ${ceNavHTML()  }<button type="button" class="modal-close-btn" id="editorXBtn" title="Cancel" aria-label="Cancel">✕</button>
    </div>
    <div class="field-row">
      <div class="field"><label>Card Name ID</label><input id="fCardId" value="${escapeAttr(c.id||'(assigned on save)')}" disabled title="The internal id used to reference this card from triggers, spawn effects, etc. Not editable."></div>
    </div>
    <div class="editor-h2">Identity</div>
    <div class="field-row ed-ident">
      <div class="field" title="Emoji shown on the card's tile, hand, and board icon."><label>Icon</label><input id="fIcon" value="${escapeAttr(c.icon)}"></div>
      <div class="field" style="grid-column:span 2" title="This card's display name, shown everywhere it appears."><label>Name</label><input id="fName" value="${escapeAttr(c.name)}"></div>
      <!-- Rarity now lives in the slot the old standalone "Card Type" (Structure/Unit) dropdown
           used to occupy (2026-09-18, per explicit request: "the rarity dropdown bar takes up too
           much space in the edit card area" — it previously sat alone in its own full field-row).
           Card Type itself is retired the same request batch — see isStructure()/blankCard() —
           Structure is now just a Type Tags pill below, so this row had a free slot regardless.
           Rarity is deliberately NOT alphabetized in the dropdown itself (2026-09-17, "make all
           dropdowns alphabetical"): RARITY_DEFS is a meaningful power-tier ladder. -->
      <div class="field" title="Sets the color of the ring drawn around this card's tile — purely cosmetic, doesn't affect gameplay."><label>Rarity <span id="fRaritySwatch" style="display:inline-block; width:9px; height:9px; border-radius:50%; vertical-align:middle; background:linear-gradient(135deg, ${rarityStops(c.rarity||'common')[0]}, ${rarityStops(c.rarity||'common')[1]}); border:1px solid var(--surface-border);"></span></label>${(()=>{  
        const rp = rarityPartsOf(c.rarity || 'common'), ladder = RARITY_DEFS.filter(r=> !r.as && !r.special && (r.key !== 'starter' || rp.rank === 'starter'));
        return `<select id="fRarity" aria-label="Rank">${ladder.map(r=>`<option value="${r.key}" ${rp.rank===r.key?'selected':''}>${r.label}</option>`).join('')}</select>`; })()}</div>
      ${(()=>{  
        let bl = 1; try{ bl = cardBaseLevel(c); }catch(e){}
        return `<div class="field ui27-baselv-field" title="${escapeAttr(TX('ui.ui27-base-level-tip'))}"><label for="fBaseLevel">${escapeHtml(TX('ui.ui27-base-level'))}</label><select id="fBaseLevel" disabled aria-readonly="true"><option value="${bl}" selected>${escapeHtml(TX('ui.ui27-lvl', {n: bl}))}</option></select></div>`; })()}
      ${''  }
      <div class="field ed-flagrow" style="grid-column:1 / -1"><span class="rarity-flags ed-flags" role="group" aria-label="${escapeAttr(TX('ui.cx-rarity-flags'))}">
        <label class="rarity-flag" title="Locked cards can't go in a deck yet."><input type="checkbox" id="fLocked" ${c.locked?'checked':''}>Locked</label><label class="rarity-flag" title="Hidden until a player first sees one in play, then it becomes Locked."><input type="checkbox" id="fHidden" ${c.hidden===false?'':'checked'}>Hidden</label>${devModeEnabled ? `<label class="rarity-flag" title="Test cards only show in the Codex 🧪 Test cards filter and the Sandbox spawn picker."><input type="checkbox" id="fTest" ${c.test?'checked':''}>🧪 Test card</label>` : ''}<span class="ed-flag-sep" aria-hidden="true"></span>${(()=>{ const rp2 = rarityPartsOf(c.rarity || 'common'); return Object.keys(RARITY_FLAG_LABEL).map(f=> `<label class="rarity-flag" title="${escapeAttr(RARITY_FLAG_TEXT[f][1]())}"><input type="checkbox" data-rflag="${f}" ${rp2.flag===f?'checked':''}>${escapeHtml(RARITY_FLAG_TEXT[f][0]())}</label>`).join(''); })()}</span></div>
      ${(()=>{  
        const auto = c.faction ? 'faction' : 'base';
        return `<div class="field ui13-kind-field" title="${escapeAttr(TX('ui.ui13-kind-edit-tip'))}"><label for="fKind">${escapeHtml(TX('ui.ui13-kind'))}</label><select id="fKind"><option value="">${CARD_KIND_ICON[auto]} ${escapeHtml(cardKindLabel(auto))}</option><option value="baby" ${c.kind === 'baby' ? 'selected' : ''}>${CARD_KIND_ICON.baby} ${escapeHtml(cardKindLabel('baby'))}</option></select></div>`; })()}
      <div class="field" title="Unit: stays on the field. Spell: resolves once, then the Graveyard. Equipment: dragged onto a unit."><label>Card kind</label><select id="fCardKind">${[['', 'Unit'], ['spell', 'Spell'], ['equipment', 'Equipment']].map(([v, l])=> `<option value="${v}" ${(c.cardType||'')===v?'selected':''}>${l}</option>`).join('')}</select></div>
      <div class="field" id="fSpellRow" ${c.cardType==='spell'?'':'hidden'} title="What the spell does when cast"><label>Spell</label><span style="display:flex; gap:6px;"><select id="fSpellDo">${[['hasten','Hasten: your units lose N Wait'],['tailwind','Tailwind: Hasten N, and your Flyers get an extra turn'],['mend','Mend: heal your units N'],['sap','Sap: enemy units lose N Attack'], ['graveCall', TX('ui.spell3-grave-call', {cap: 10})], ['smokeScreen', TX('ui.act3-smoke-screen')], ['magnet', TX('ui.act3-magnet')]  ].map(([v, l])=> `<option value="${v}" ${((c.spell||{}).do||'hasten')===v?'selected':''}>${l}</option>`).join('')}</select><input id="fSpellAmt" type="number" min="0" max="20" style="width:64px" value="${(c.spell||{}).amount != null ? (c.spell||{}).amount : 1}" aria-label="Spell amount N"></span></div>
      <div class="field" id="fEquipRow" ${c.cardType==='equipment'?'':'hidden'} title="The skill the equipped unit gains, on top of this card's Attack and Health"><label>Equipment grants</label><span style="display:flex; gap:6px;"><select id="fEquipGrant"><option value="">Nothing</option>${PASSIVE_DEFS.filter(p=> (p.kind==='boolean' || p.kind==='number') && (!p.retired || Object.keys((c.equip||{}).grant||{})[0]===p.key)).map(p=> `<option value="${p.key}" ${Object.keys((c.equip||{}).grant||{})[0]===p.key?'selected':''}>${escapeHtml(p.label)}</option>`).join('')}</select><input id="fEquipVal" type="number" min="0" max="20" style="width:64px" value="${(()=>{ const g = (c.equip||{}).grant||{}, k = Object.keys(g)[0]; return k && typeof g[k]==='number' ? g[k] : 1; })()}" aria-label="Grant value"></span></div>
      <div class="field" id="fEquipTimeRow" ${c.cardType==='equipment'?'':'hidden'} title="${escapeAttr(TX('ui.c3-equip-time-tip'))}"><label>${escapeHtml(TX('ui.c3-equip-time-name'))}</label><span style="display:flex; gap:10px; align-items:center;"><input id="fEquipTime" type="number" min="0" max="5" style="width:64px" value="${(c.equip && c.equip.turns != null) ? c.equip.turns : 1}" aria-label="${escapeAttr(TX('ui.c3-equip-time-name'))}"><label style="display:flex; gap:4px; align-items:center;"><input id="fEquipTamper" type="checkbox" ${(c.equip && c.equip.tamperProof) ? 'checked' : ''}> ${escapeHtml(TX('ui.c3-tamper-name'))}</label><label style="display:flex; gap:4px; align-items:center;" title="${escapeAttr(TX('ui.e10-hardy-tip'))}">${escapeHtml(TX('ui.e10-hardy-name'))} <input id="fEquipHardy" type="number" min="1" max="9" style="width:52px" value="${eqHardyOf(c)}"></label></span></div>
      <div class="field" title="Normal art sits in a frame with a solid plate under it. Extended art runs to the card's edges."><label>Art</label><select id="fArtStyle"><option value="">Normal</option><option value="extended" ${c.artExtended?'selected':''}>Extended</option></select></div>
      ${''  }
      <div class="field ed-arty-field" title="${escapeAttr(TX('ui.ui19-art-y-tip'))}"><label for="fArtPosY">${escapeHtml(TX('ui.ui19-art-y'))}</label><input id="fArtPosY" type="number" min="0" max="100" step="5" placeholder="50" value="${artPosOf(c) === null ? '' : artPosOf(c)}"></div>
      ${(()=>{ const names = allSpeciesNames(), cur = c.species || [], nm = k=> (TAXO ? TAXO.name(k) : k), opt = (k, sel)=> `<option value="${escapeAttr(k)}" ${sel ? 'selected' : ''}>${speciesIcon(k)} ${escapeHtml(nm(k))}</option>`, list = sel=> names.concat(sel && !names.includes(sel) ? [sel] : []).sort((a, b)=> nm(a).localeCompare(nm(b))).map(k=> opt(k, k === sel)).join(''),
        phyOf = v=> [...new Set(v.map(speciesPhylum))].map(x=> (PHYLUM_ICON[x] || '🧬') + ' ' + x).join(' & '),
        onch = "(function(){ const v = ['fSpecies','fSpecies2'].map(i=> (document.getElementById(i)||{}).value).filter(Boolean); document.getElementById('fSpeciesIco').textContent = v.map(speciesIcon).join('') || '🧬'; const ph = document.getElementById('fPhylum'); if(ph) ph.value = [...new Set(v.map(speciesPhylum))].map(x=> (PHYLUM_ICON[x] || '🧬') + ' ' + x).join(' & '); })()";
        return `<div class="field ed-phylum-field" title="${escapeAttr(TX('ui.ui24-phylum-tip'))}"><label for="fPhylum"><span class="species-ico" id="fSpeciesIco" aria-hidden="true">${cur.map(speciesIcon).join('') || '🧬'}</span> ${escapeHtml(TX('ui.tx-phylum'))}</label><input id="fPhylum" type="text" value="${escapeAttr(phyOf(cur))}" readonly tabindex="-1"></div>
      <div class="field ed-type-field" title="Every unit needs a type: an animal (Canid, Bird, Insect…) or Elemental. A second one makes a hybrid."><label for="fSpecies">${escapeHtml(TX('ui.tx-type'))}</label><select id="fSpecies" aria-label="${escapeAttr(TX('ui.tx-type'))}" onchange="${onch}"><option value="" ${cur[0] ? '' : 'selected'}>🧬 ${escapeHtml(TX('ui.edit1-none'))}</option>${list(cur[0])}</select></div>
      <div class="field ed-type-field" title="${escapeAttr(TX('ui.edit1-species2'))}"><label for="fSpecies2">${escapeHtml(TX('ui.ui24-type2'))}</label><select id="fSpecies2" aria-label="${escapeAttr(TX('ui.edit1-species2'))}" onchange="${onch}"><option value="" ${cur[1] ? '' : 'selected'}>${escapeHtml(TX('ui.edit1-none'))}</option>${list(cur[1])}</select></div>`; })()}${''  }
      <!-- Splash Effect field REMOVED from this editor (2026-09-27, item 9, per explicit
           request: "I think the Splash Effect doesn't need to be there as well, since it's
           related to the level of the card OR by chance, not an inherent quality of this
           card."). Originally split out of the Rarity dropdown (2026-09-19, open-items #107) as
           a hand-set field, but it's conceptually a per-OWNED-COPY print-variant (chance/level-
           driven — see item 10's Nest/collection work), not something a card's own definition
           should carry as an editable property here. c.splashEffect / SPLASH_EFFECT_DEFS /
           foilClass() all stay wired for rendering (cardTileHTML etc. still read whatever value
           a card already has) — only the manual editor control is gone; existing values are
           preserved as-is (see readEditorFormIntoCard below, which no longer overwrites it). -->
      <!-- Locked checkbox (2026-09-27, item 8, per explicit request: "The Locked checkbox. The
           label should just say 'Locked'"): this used to be an inverted "Unlocked (usable in
           decks)" checkbox — checked meant NOT locked, the opposite of the underlying c.locked
           field it wrote to (c.locked = !checked). Now the checkbox IS c.locked directly: label
           reads "Locked", checked when the card is actually locked, no double-negative. -->
    </div>
    <div class="field-row">
      <!-- Task #102 (2026-09-16): this used to be the free-text "Archetype(s) — comma list"
           field — renamed to "Type" (a card can carry several type-tags, e.g. the Scorpion is
           both Desert AND Arachnid) and rebuilt as add/remove pills instead of a comma string.
           Still backed by the same c.archetypes[] array used everywhere else in the app
           (archetypesOf/ARCHETYPE_ICON/etc.) — this is a display-layer rename only.
           2026-09-18: "Structure" now lives in this same pill list as an ordinary Type Tag,
           replacing the old standalone Card Type dropdown — a card with no "Structure" pill is a
           Unit, same implicit default the dropdown used to have (see isStructure()). -->
      <div class="field" style="grid-column:span 3" title="A card can carry several type-tags. Pick one to add it; click − on a pill to remove it.">
        <label>Type Tags</label><div class="ed-tags-line">
        <div class="pill-row" id="archPills">${(c.archetypes&&c.archetypes.length?c.archetypes:[]).map((a,i)=>`<span class="pill">${ARCHETYPE_ICON[a]||'🌰'} ${a}<button type="button" class="pill-rm" data-rmarch="${i}" title="Remove ${escapeAttr(a)}">−</button></span>`).join('') || '<span class="pill-empty">No types yet</span>'}</div>
        <div class="pill-add-row">
          <select id="archAddSel">${cardTypeNames().filter(a=>!(c.archetypes||[]).includes(a)).map(a=>`<option value="${a}">${ARCHETYPE_ICON[a]||'🌰'} ${a}</option>`).join('')}</select>
          <button type="button" class="btn small" id="archAddBtn">+ Add</button>
        </div></div>
      </div>
    </div>

    <div class="editor-h2">Stats</div>
    <!-- 2026-09-30, per explicit request ("Move the costs and rewards together on the same row.
         Then on the top row, Attack, Health, and Wait, then element, in that order" + "Remove
         useless text like... 'Health (Default 1)'. Remove the parantheses. Rename pitch value to
         just pitch"): split what used to be one long, oddly-ordered field-row (Cost, Wait,
         Attack, Health, Element, Reward, Pitch Value) into two purpose-grouped rows — the core
         combat stats first, the economy fields (which all share the multi-resource-row layout)
         together right after. Also dropped every "(default N)"/"(emoji)" parenthetical from
         labels — the same info already lives in each field's own hover tooltip, so the label text
         no longer needs to repeat it. -->
    <div class="field-row">
      <div class="field" title="Base attack power. A card with 0 attack never attacks."><label>Attack</label><input id="fAtk" type="number" min="0" value="${c.attack}"></div>
      <div class="field" title="Starting and maximum health."><label>Health</label><input id="fHp" type="number" min="1" value="${c.health}"></div>
      <div class="field" title="Rounds this card must wait after being played before it can attack or use skills."><label>Wait</label><input id="fWait" type="number" min="0" value="${c.wait}"></div>
      <!-- Element / attack damage type (2026-09-29, re-added per explicit design: "the elements
           can be both passives and attack damage type" -- this had been dropped from the editor
           on 2026-09-18 since nothing used it beyond Resist/Weakness matching at the time. Now a
           Poison or Decay basic attack triggers the new elemental conversion in
           computeHitDamage/bramblewood-engine.js -- see the "Poison/Decay as elemental DAMAGE
           TYPES" comment above DMG_TYPES/ELEMENTAL_STATUS_MAP. Still just a plain 'physical'
           default for every other card, unchanged. -->
      <div class="field" title="The damage type of this card's basic attack.">
        <label>Element</label>
        <select id="fDmgType">${[...DMG_TYPES].sort().map(dt=>`<option value="${dt}" ${((c.dmgType||'physical')===dt)?'selected':''}>${dmgTypeOptLabel(dt)}</option>`).join('')}</select>
      </div>
    </div>
    <!-- 2026-11-04 (package UI19, owner 23:01: "Cost, Pitch and Reward go on one row, in that order. Pitch gets the same 3 columns as Cost: Lumber, Stone, Metal"):
         one compact row; each group is Lumber, Stone, Metal. Cost: c.cost / stoneCost / metalCost (only Lumber is charged by the engine today). Reward: effects.bounty*.
         Pitch is read-only (no pitchYield edit UI): its amount sits under the resource it gives, the others read 0; a Dark Point bonus or a Grace yield shows after it. -->
    ${(()=>{ const py = editorPitchColsOf(c), box = (id, val, glyph, title, dis)=> `<input ${id ? `id="${id}" ` : ''}type="number" min="0" value="${val}" title="${title}" aria-label="${title}"${dis ? ' disabled' : ''}><span class="mr-glyph" title="${title}">${glyph}</span>`;
      return `<div class="editor-h2">${escapeHtml(TX('ui.ui23-costs'))}</div><div class="ed-econ">
      <div class="field" title="What it costs to play this card: Lumber, Stone and Metal."><label>Cost</label><div class="multi-resource-row">${box('fCost', c.cost, '🪵', 'Lumber')}${box('fCostStone', c.stoneCost||0, '🪨', 'Stone')}${box('fCostMetal', c.metalCost||0, '🔩', 'Metal')}</div></div>
      <div class="field" title="What discarding this card grants. Read-only here."><label>Pitch</label><div class="multi-resource-row">${box('fPitchValueDisplay', py.lumber, '🪵', 'Lumber', true)}${box('', py.stone, '🪨', 'Stone', true)}${box('', py.metal, '🔩', 'Metal', true)}${py.extra ? `<span class="ed-pitch-extra">${escapeHtml(py.extra)}</span>` : ''}</div></div>
      <div class="field" title="Bounty: Lumber its owner gains when played and the opponent gains when it dies."><label>Reward</label><div class="multi-resource-row">${box('fBounty', c.effects.bounty||0, '🪵', 'Lumber')}${box('fBountyStone', c.effects.bountyStone||0, '🪨', 'Stone')}${box('fBountyMetal', c.effects.bountyMetal||0, '🔩', 'Metal')}</div></div>
    </div>`; })()}

    <!-- Task #104 (2026-09-16): "Advanced" is now the umbrella header over Archetype (the
         mechanic-line picker, itself renamed from "Type" — task #102), Passive abilities, and
         Custom Triggers, instead of three separately-styled dividers with no shared heading. -->
    <div class="section-divider group-header"><span class="st-label">Advanced</span></div>

    <div class="section-divider subsection mech-line-${inferMechanicLine(c)}"><span class="st-label">Archetype</span>
      <div class="field-row">
        <div class="field" title="Picks this card's summoning line: Grace (Ecclesia), Exile (Scrapper) or Devilry."><label>Archetype</label><select id="fMechLine">
          <option value="none" ${inferMechanicLine(c)==='none'?'selected':''}>None</option>
          <option value="devilry" ${inferMechanicLine(c)==='devilry'?'selected':''}>Devilry</option>
          <option value="grace" ${inferMechanicLine(c)==='grace'?'selected':''}>Ecclesia</option>
          <option value="exile" ${inferMechanicLine(c)==='exile'?'selected':''}>Scrapper</option>
          <option value="evolution" ${inferMechanicLine(c)==='evolution'?'selected':''}>${escapeHtml(TX('ui.arch-evomax'))}</option>
        </select></div>
        <div class="field mech-field" data-mech="grace" title="Prayer needed to play this card. Never spent."><label>Ecclesia — Prayer needed 🙏</label><input id="fPrayerReq" type="number" min="0" value="${c.prayerReq||0}"></div>
        <div class="field mech-field" data-mech="exile" title="Playing this card also requires exiling this many cards from the chosen zone."><label>Scrapper cost — zone</label><select id="fExileZone"><option value="">none</option><option value="graveyard" ${c.exileCost&&c.exileCost.zone==='graveyard'?'selected':''}>graveyard</option><option value="hand" ${c.exileCost&&c.exileCost.zone==='hand'?'selected':''}>hand</option></select></div>
        <div class="field mech-field" data-mech="exile" title="How many cards must be exiled from that zone to afford this card."><label>Scrapper cost — count</label><input id="fExileCount" type="number" min="0" value="${c.exileCost?c.exileCost.count:0}"></div>
        <div class="field mech-field" data-mech="devilry" title="Extra cost paid from the Devilry resource pool on top of the lumber cost above."><label>Devilry cost</label><input id="fDevilryCost" type="number" min="0" value="${c.devilryCost||0}"></div>
      </div>
    </div>

    <div class="section-divider subsection"><span class="st-label">Passive abilities</span><span class="st-sub">Always-active modifiers baked directly into combat math — no generic Custom Trigger equivalent</span>
      ${emBarHTML()}
      <div id="skillRows">${deriveSkillRows(c).map((r,i)=>({r,i})).filter(({r})=>{const s=SKILL_DEFS.find(x=>x.key===r.key); return !s||s.category!=='evergreen';}).map(({r,i})=>skillRowHTML(r,i,'passive',inferMechanicLine(c))).join('')}</div>
      <button class="btn small" id="addSkill">+ Add skill</button>
    </div>

    <!-- Evergreen abilities (2026-09-27, per explicit request: "On Death [Spawn]: Passive is
         not a passive ability... clean up the passive abilities to remove all triggers and
         actions"): its own section, split out of "Passive abilities" above — these are bundled
         trigger+action shorthand (On Death: Spawn, Gash, Render, Earthquake, Inherent Darkness),
         the exact same thing buildable by hand below in Custom Triggers, just packaged as one
         named skill with fewer clicks. The Reference tab already drew this line correctly; the
         live editor just hadn't caught up. -->
    <div class="section-divider subsection"><span class="st-label">Evergreen abilities</span><span class="st-sub">Bundled trigger + action shorthand — buildable by hand below in Custom Triggers, just packaged as one named skill</span>
      <div id="evergreenRows">${deriveSkillRows(c).map((r,i)=>({r,i})).filter(({r})=>{const s=SKILL_DEFS.find(x=>x.key===r.key); return s&&s.category==='evergreen';}).map(({r,i})=>skillRowHTML(r,i,'evergreen',inferMechanicLine(c))).join('')}</div>
      <button class="btn small" id="addEvergreen">+ Add evergreen</button>
    </div>

    <div class="section-divider subsection"><span class="st-label">Custom Triggers</span><span class="st-sub">On ⟨Trigger⟩, Do ⟨Action⟩</span>
      <div id="triggerRows">${(ux8TriggerLevels(c), c.effects.triggers).map((t,i)=>triggerRowHTML(t,i,true)).join('')}</div>
      <button class="btn small" id="addTrigger">+ Add trigger</button>
      ${''  }
      <div id="ceSkillWarn" class="ui27-skwarn-row" hidden></div>${''  }
      <div id="ceSkillPts" class="ui27-spts" title="${escapeAttr(TX('ui.ui27-s-tip'))}" aria-live="polite"></div>
    </div>

    <!-- 2026-11-04 (package UI19, owner 23:01): Resistances and weaknesses, the source ("From") and Stats by level sit below the abilities -->
    <!-- Resistance and Weaknesses (2026-09-16, per explicit request): a Resistance box and a
         Weakness box side by side in the same row, each an add/remove pill list exactly like
         the Type Tags field above. Backed directly by c.effects.resist[] / c.effects.weakness[]
         (see resistFactor/weaknessFactor in the engine) — the pill add/remove handlers below
         mutate those arrays live, the same pattern Type Tags already uses for c.archetypes.
         MOVED (2026-09-21, task #303, "Move resistances and weaknesses below 'advanced'"): this
         used to sit ABOVE the "Advanced" header, its own top-level area outside that umbrella —
         now it's the first thing inside Advanced, right under the header, ahead of Archetype/
         Passives/Triggers. -->
    <div class="editor-h2">Resistance and Weaknesses</div>
    <!-- 2026-09-27, per explicit request ("Split the dropdown into two, one for passives &
         elements, then one for types" + "the +add button should be compressed into a '+'
         button inside the dropdown itself, saving space"): each box now offers two small
         pickers side by side — Element/Passive and Type — instead of one flat 90+-option
         dropdown plus a separate "+ Add" button below it. Each picker's own placeholder option
         IS its "+" button: picking any real option adds it immediately (see the 'change'
         handlers below) and the picker snaps back to "+", so there's no separate Add click and
         no button taking up its own row. -->
    <div class="field-row">
      <div class="field" title="Takes half damage (min 1) from anything matching an entry.">
        <label>Resistance</label>
        <div class="pill-row" id="resistPills">${(c.effects.resist&&c.effects.resist.length?c.effects.resist:[]).map((r,i)=>`<span class="pill">${escapeHtml(resistOptionLabel(r))}<button type="button" class="pill-rm" data-rmresist="${i}" title="Remove ${escapeAttr(resistOptionLabel(r))}">−</button></span>`).join('') || '<span class="pill-empty">No resistances</span>'}</div>
        <div class="pill-add-row">
          <select id="resistAddSelElement" class="pill-add-plus" title="Add an element or passive">
            <option value="">+ Elements/Passives</option>
            ${resistElementOptionsList().filter(o=>!(c.effects.resist||[]).includes(o)).map(o=>`<option value="${o}">${resistOptionLabel(o)}</option>`).join('')}
          </select>
          <select id="resistAddSelType" class="pill-add-plus" title="Add a type">
            <option value="">+ Types</option>
            ${resistTypeOptionsList().filter(o=>!(c.effects.resist||[]).includes(o)).map(o=>`<option value="${o}">${resistOptionLabel(o)}</option>`).join('')}
          </select>
          <select id="resistAddSelStatus" class="pill-add-plus eng36-status-sel" title="${escapeAttr(TX('ui.eng36-status-sel-title'))}">
            <option value="">${escapeHtml(TX('ui.eng36-statuses'))}</option>
            ${eng36StatusKeys().filter(o=>!(c.effects.resist||[]).includes(o)).map(o=>`<option value="${o}">${escapeHtml(resistOptionLabel(o))}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="field" title="Takes DOUBLE damage from anything matching an entry — same matching rules as Resistance, opposite effect.">
        <label>Weakness</label>
        <div class="pill-row" id="weaknessPills">${(c.effects.weakness&&c.effects.weakness.length?c.effects.weakness:[]).map((r,i)=>`<span class="pill">${escapeHtml(resistOptionLabel(r))}<button type="button" class="pill-rm" data-rmweakness="${i}" title="Remove ${escapeAttr(resistOptionLabel(r))}">−</button></span>`).join('') || '<span class="pill-empty">No weaknesses</span>'}</div>
        <div class="pill-add-row">
          <select id="weaknessAddSelElement" class="pill-add-plus" title="Add an element or passive">
            <option value="">+ Elements/Passives</option>
            ${resistElementOptionsList().filter(o=>!(c.effects.weakness||[]).includes(o)).map(o=>`<option value="${o}">${resistOptionLabel(o)}</option>`).join('')}
          </select>
          <select id="weaknessAddSelType" class="pill-add-plus" title="Add a type">
            <option value="">+ Types</option>
            ${resistTypeOptionsList().filter(o=>!(c.effects.weakness||[]).includes(o)).map(o=>`<option value="${o}">${resistOptionLabel(o)}</option>`).join('')}
          </select>
          <select id="weaknessAddSelStatus" class="pill-add-plus eng36-status-sel" title="${escapeAttr(TX('ui.eng36-status-sel-title'))}">
            <option value="">${escapeHtml(TX('ui.eng36-statuses'))}</option>
            ${eng36StatusKeys().filter(o=>!(c.effects.weakness||[]).includes(o)).map(o=>`<option value="${o}">${escapeHtml(resistOptionLabel(o))}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="field" title="Takes no damage from anything matching an entry.">
        <label>Immune</label>
        <div class="pill-row" id="immunePills">${(c.effects.immune&&c.effects.immune.length?c.effects.immune:[]).map((r,i)=>`<span class="pill">${escapeHtml(resistOptionLabel(r))}<button type="button" class="pill-rm" data-rmimmune="${i}" title="Remove ${escapeAttr(resistOptionLabel(r))}">−</button></span>`).join('') || '<span class="pill-empty">No immunities</span>'}</div>
        <div class="pill-add-row">
          <select id="immuneAddSelElement" class="pill-add-plus" title="Add an element or passive">
            <option value="">+ Elements/Passives</option>
            ${resistElementOptionsList().filter(o=>!(c.effects.immune||[]).includes(o)).map(o=>`<option value="${o}">${resistOptionLabel(o)}</option>`).join('')}
          </select>
          <select id="immuneAddSelType" class="pill-add-plus" title="Add a type">
            <option value="">+ Types</option>
            ${resistTypeOptionsList().filter(o=>!(c.effects.immune||[]).includes(o)).map(o=>`<option value="${o}">${resistOptionLabel(o)}</option>`).join('')}
          </select>
          <select id="immuneAddSelStatus" class="pill-add-plus eng36-status-sel" title="${escapeAttr(TX('ui.eng36-status-sel-title'))}">
            <option value="">${escapeHtml(TX('ui.eng36-statuses'))}</option>
            ${eng36StatusKeys().filter(o=>!(c.effects.immune||[]).includes(o)).map(o=>`<option value="${o}">${escapeHtml(resistOptionLabel(o))}</option>`).join('')}
          </select>
        </div>
      </div>
    </div>

    ${levelStatsEditorHTML(c)}
    ${''  }
    ${c.id && rawCardDef(c.id) ? codexPlacementHTML(c) : ''}

    <div class="section-divider full-bleed"><span class="st-label">Flavor text</span>
      <textarea id="fFlavor" class="full-width" title="Optional italic flavor line shown under this card's abilities in its popover and reference entry." placeholder="A line of witty medieval-woodland flavor…">${escapeAttr(c.flavor)}</textarea>
    </div>

    <!-- Creator's Note (2026-09-26, per explicit request: "in codex, i want click to instead
         open the card to learn more about it, and tidbits or fun text from me, the creator" --
         distinct from Flavor above, which is in-world lore text shown to every player everywhere
         this card renders. This is YOUR OWN voice, out-of-world commentary — why you made this
         card, a design anecdote, a joke about it — shown only in the new "Learn more" card-detail
         view (openCardDetail), never on the plain card face/popover. Optional, same as Flavor. -->
    <div class="section-divider full-bleed"><span class="st-label">Creator's Note</span><span class="st-sub">Your own commentary — shown in the card's "Learn more" detail view, not on the card itself</span>
      <textarea id="fCreatorNote" class="full-width" title="Optional designer note, shown in the card's detail view." placeholder="A tidbit only the creator would know…">${escapeAttr(c.creatorNote||'')}</textarea>
    </div>

    <!-- Battlefield Speech (2026-09-29, per explicit request: "Let me edit in custom fields
         (using dropdown + 1x textbox) to add in battlefield speeches... two dropdowns. One for
         OnSpawn, Hit etc., then the other for slot 1, 2, 3"). Pick a trigger, pick a slot, type
         the line -- the textbox always shows/edits whatever's already in that exact slot, same
         load-on-select pattern the Custom Trigger rows below use for their own value pickers. -->
    <div class="section-divider full-bleed"><span class="st-label">Battlefield Speech</span><span class="st-sub">Custom speech-bubble lines this card can say mid-match. Each trigger has 3 slots — every filled one has roughly a 1-in-3 chance of showing when its moment happens.</span>
      <div class="field-row">
        <div class="field" title="Which moment this line can appear on."><label>Trigger</label>
          <select id="fSpeechTrigger">${CUSTOM_SPEECH_TRIGGERS.map(t=>`<option value="${t.key}" ${((c._speechTrigger||'onSpawn')===t.key)?'selected':''}>${t.label}</option>`).join('')}</select>
        </div>
        <div class="field" title="One of 3 lines for this trigger; one is picked at random."><label>Slot</label>
          <select id="fSpeechSlot">${Array.from({length:CUSTOM_SPEECH_SLOTS}).map((_,i)=>`<option value="${i}" ${((c._speechSlot||0)===i)?'selected':''}>Slot ${i+1}</option>`).join('')}</select>
        </div>
        <div class="field field-wide" title="What this card says for the trigger+slot picked above. Leave blank to clear this slot."><label>Line</label>
          <input id="fSpeechText" type="text" maxlength="80" placeholder="What this card says at this moment…" value="${escapeAttr((c.speeches[c._speechTrigger||'onSpawn']||[])[c._speechSlot||0]||'')}">
        </div>
      </div>
      <div class="panel-sub" id="fSpeechFilledList">${(function(){
        const filled = [];
        CUSTOM_SPEECH_TRIGGERS.forEach(t=> (c.speeches[t.key]||[]).forEach((line,i)=>{ if(line && line.trim()) filled.push(`<b>${t.label} · Slot ${i+1}:</b> "${escapeAttr(line)}"`); }));
        return filled.length ? filled.map(f=>`<div>${f}</div>`).join('') : '<em>No lines written yet — pick a trigger and slot above, then type a line.</em>';
      })()}</div>
    </div>

    <!-- Voice lines / barks (2026-10-16, user: "Okay to samples. Add more samples to our heroic and above cards."): one box per
         moment, one line per row (at most 6 words reads best). Empty boxes stay silent. Saved as c.barks; see maybeBark. -->
    <div class="section-divider full-bleed"><span class="st-label">Voice lines</span><span class="st-sub">Short barks over the card in a fight, read out in its animal's babble. One line per row; keep them under 6 words. Empty boxes stay silent.</span>
      <div class="bark-edit-grid">${BARK_KINDS.map(k=> `<div class="field" title="${escapeAttr(k.hint)}"><label for="fBark_${k.key}">${k.label}</label>
        <textarea id="fBark_${k.key}" data-bark="${k.key}" rows="2" placeholder="${escapeAttr(k.hint)}">${escapeHtml(((c.barks||{})[k.key]||[]).join('\n'))}</textarea></div>`).join('')}</div>
    </div>

    <div class="modal-actions">
      ${!isNew?`<button class="btn danger" id="btnDelete">Delete card</button>`:''}
      <button class="btn ghost" id="btnCancel">Cancel</button>
      <button class="btn primary" id="btnSave">${isNew?'Create card':'Save changes'}</button>
    </div>
  </div>`;
  document.getElementById('btnCancel').addEventListener('click', closeCardEditor);
  document.getElementById('editorXBtn').addEventListener('click', closeCardEditor); ceBindMapChips(document.getElementById('ceMapChips'));
  overlay.querySelectorAll('[data-ce-nav]').forEach(b=> b.addEventListener('click', ()=> ceNavGo(Number(b.getAttribute('data-ce-nav')))));
  { const fk = document.getElementById('fCardKind'); if(fk) fk.addEventListener('change', ()=>{ document.getElementById('fSpellRow').hidden = fk.value !== 'spell'; document.getElementById('fEquipRow').hidden = fk.value !== 'equipment'; { const r = document.getElementById('fEquipTimeRow'); if(r) r.hidden = fk.value !== 'equipment'; }   }); }
  const rarityNow = ()=>{ const f = document.querySelector('#editorOverlay [data-rflag]:checked'); return rarityComposeOf(document.getElementById('fRarity').value, f ? f.getAttribute('data-rflag') : null); };
  const raritySwatch = ()=>{ const [a,b] = rarityStops(rarityNow()); document.getElementById('fRaritySwatch').style.background = `linear-gradient(135deg, ${a}, ${b})`; };
  document.getElementById('fRarity').addEventListener('change', raritySwatch);
  document.querySelectorAll('#editorOverlay [data-rflag]').forEach(cb=> cb.addEventListener('change', ()=>{ if(cb.checked) document.querySelectorAll('#editorOverlay [data-rflag]').forEach(o=>{ if(o !== cb) o.checked = false; }); raritySwatch(); }));
  if(!Array.isArray(c.archetypes)) c.archetypes = c.archetype ? [c.archetype] : [];
  const archAddBtn = document.getElementById('archAddBtn');
  if(archAddBtn) archAddBtn.addEventListener('click', ()=>{
    const sel = document.getElementById('archAddSel');
    if(sel && sel.value && !c.archetypes.includes(sel.value)){ c.archetypes.push(sel.value); renderEditor(); }
  });
  overlay.querySelectorAll('#archPills [data-rmarch]').forEach(b=> b.addEventListener('click', ()=>{
    c.archetypes.splice(Number(b.getAttribute('data-rmarch')), 1); renderEditor();
  }));
  if(!Array.isArray(c.effects.resist)) c.effects.resist = [];
  if(!Array.isArray(c.effects.weakness)) c.effects.weakness = [];
  if(!Array.isArray(c.effects.immune)) c.effects.immune = [];
  const wireAddSelect = (id, arr) => {
    const sel = document.getElementById(id);
    if(!sel) return;
    sel.addEventListener('change', ()=>{
      if(sel.value && !arr.includes(sel.value)){ arr.push(sel.value); renderEditor(); }
    });
  };
  wireAddSelect('resistAddSelElement', c.effects.resist);
  wireAddSelect('resistAddSelType', c.effects.resist);
  wireAddSelect('weaknessAddSelElement', c.effects.weakness);
  wireAddSelect('weaknessAddSelType', c.effects.weakness);
  wireAddSelect('immuneAddSelElement', c.effects.immune);
  wireAddSelect('immuneAddSelType', c.effects.immune);
  wireAddSelect('resistAddSelStatus', c.effects.resist); wireAddSelect('weaknessAddSelStatus', c.effects.weakness); wireAddSelect('immuneAddSelStatus', c.effects.immune);
  overlay.querySelectorAll('#resistPills [data-rmresist]').forEach(b=> b.addEventListener('click', ()=>{
    c.effects.resist.splice(Number(b.getAttribute('data-rmresist')), 1); renderEditor();
  }));
  overlay.querySelectorAll('#weaknessPills [data-rmweakness]').forEach(b=> b.addEventListener('click', ()=>{
    c.effects.weakness.splice(Number(b.getAttribute('data-rmweakness')), 1); renderEditor();
  }));
  overlay.querySelectorAll('#immunePills [data-rmimmune]').forEach(b=> b.addEventListener('click', ()=>{
    c.effects.immune.splice(Number(b.getAttribute('data-rmimmune')), 1); renderEditor();
  }));
  const syncMechFields = ()=>{
    const line = document.getElementById('fMechLine').value;
    overlay.querySelectorAll('.mech-field').forEach(el=>{ el.hidden = el.getAttribute('data-mech')!==line; });
  };
  document.getElementById('fMechLine').addEventListener('change', syncMechFields);
  syncMechFields();
  const speechTriggerSel = document.getElementById('fSpeechTrigger');
  const speechSlotSel = document.getElementById('fSpeechSlot');
  const speechTextEl = document.getElementById('fSpeechText');
  if(speechTriggerSel) speechTriggerSel.addEventListener('change', ()=>{ c._speechTrigger = speechTriggerSel.value; renderEditor(); });
  if(speechSlotSel) speechSlotSel.addEventListener('change', ()=>{ c._speechSlot = Number(speechSlotSel.value); renderEditor(); });
  if(speechTextEl) speechTextEl.addEventListener('input', ()=>{
    const trig = c._speechTrigger||'onSpawn', slot = c._speechSlot||0;
    if(!Array.isArray(c.speeches[trig])) c.speeches[trig] = ['','',''];
    c.speeches[trig][slot] = speechTextEl.value;
  });
  if(speechTextEl) speechTextEl.addEventListener('change', renderEditor);
  overlay.querySelectorAll('textarea[data-bark]').forEach(ta=> ta.addEventListener('input', ()=>{
    const lines = ta.value.split('\n').map(x=> x.trim()).filter(Boolean).map(x=> x.slice(0, BARK_MAX_LEN));
    const b = Object.assign({}, c.barks || {}); if(lines.length) b[ta.dataset.bark] = lines; else delete b[ta.dataset.bark];
    if(Object.keys(b).length) c.barks = b; else delete c.barks;
  }));
  const gateOkFor = s => !s.mechLineGate || s.mechLineGate===inferMechanicLine(c);
  document.getElementById('addSkill').addEventListener('click', ()=>{
    const used = new Set(deriveSkillRows(c).map(r=>r.key));
    const next = emFirst(SKILL_DEFS.filter(s=> s.category!=='evergreen' && !s.hidden && !s.retired && s.label && gateOkFor(s)), used) || SKILL_DEFS.find(s=>s.category!=='evergreen' && gateOkFor(s) && !used.has(s.key)) || SKILL_DEFS.find(s=>s.category!=='evergreen' && gateOkFor(s));
    if(!next) return;
    c._skillRows.push(edit1NewRow(c, next.key));
    renderEditor();
  });
  { const eo = document.getElementById('emOnly'), em = document.getElementById('emMap');
    if(eo) eo.addEventListener('change', ()=>{ emOnly = eo.checked; try{ localStorage.setItem('bw_em_only_v1', emOnly ? '1' : '0'); }catch(e){} renderEditor(); }); if(em) em.addEventListener('change', ()=>{ emPick = em.value; renderEditor(); }); }
  const addEvergreenBtn = document.getElementById('addEvergreen');
  if(addEvergreenBtn) addEvergreenBtn.addEventListener('click', ()=>{
    const used = new Set(deriveSkillRows(c).map(r=>r.key));
    const next = emFirst(SKILL_DEFS.filter(s=> s.category==='evergreen' && !s.hidden && !s.retired && s.label && gateOkFor(s)), used) || SKILL_DEFS.find(s=>s.category==='evergreen' && gateOkFor(s) && !used.has(s.key)) || SKILL_DEFS.find(s=>s.category==='evergreen' && gateOkFor(s));
    if(!next) return;
    c._skillRows.push(edit1NewRow(c, next.key));
    renderEditor();
  });
  overlay.querySelectorAll('#skillRows [data-rmskill], #evergreenRows [data-rmskill]').forEach(b=> b.addEventListener('click', ()=>{ c._skillRows.splice(Number(b.getAttribute('data-rmskill')),1); renderEditor(); }));
  overlay.querySelectorAll('#skillRows [data-addskillrow], #evergreenRows [data-addskillrow]').forEach(b=> b.addEventListener('click', ()=>{ const r = c._skillRows[Number(b.getAttribute('data-addskillrow'))]; if(!r) return;
    const row = b.closest('.skill-row'), lvEl = row && row.querySelector('[data-sk="lv"]'); r.lv = (lvEl && Number(lvEl.value)) || edit1DefaultLv(c); renderEditor(); }));
  overlay.querySelectorAll('#skillRows [data-rmlv], #evergreenRows [data-rmlv]').forEach(b=> b.addEventListener('click', ()=>{ const r = c._skillRows[Number(b.getAttribute('data-rmlv'))]; if(!r) return; delete r.lv; renderEditor(); }));
  overlay.querySelectorAll('#skillRows select[data-sk="key"], #evergreenRows select[data-sk="key"], #skillRows select[data-sk="twin"], #evergreenRows select[data-sk="twin"]').forEach(sel=> sel.addEventListener('change', ()=>{
    const i = Number(sel.getAttribute('data-i')); const rowEl = sel.closest('.skill-row'); if(rowEl) rowEl.setAttribute('data-kc', '1');
    c._skillRows[i] = edit1NewRow(c, sel.value, c._skillRows[i]);
    renderEditor();
  }));
  { const bl2Row = el=>{ const i = Number(el.getAttribute('data-bl2add') != null ? el.getAttribute('data-bl2add') : el.getAttribute('data-bl2rm') != null ? el.getAttribute('data-bl2rm') : el.getAttribute('data-i')); return {i, r: c._skillRows && c._skillRows[i], rowEl: el.closest('.skill-row')}; };
    overlay.querySelectorAll('#skillRows [data-sk="bl2c"], #skillRows [data-sk="bl2mode"], #skillRows [data-sk="bl2lum"]').forEach(el=> el.addEventListener('change', ()=>{ const {r, rowEl} = bl2Row(el); if(!r) return; r.value = bloom2ReadRow(rowEl); if(el.getAttribute('data-sk') === 'bl2mode') renderEditor(); }));
    overlay.querySelectorAll('#skillRows [data-bl2add]').forEach(b=> b.addEventListener('click', ()=>{ const {r, rowEl} = bl2Row(b); if(!r) return; r.value = bloom2AddCond(bloom2ReadRow(rowEl)); renderEditor(); }));
    overlay.querySelectorAll('#skillRows [data-bl2rm]').forEach(b=> b.addEventListener('click', ()=>{ const {r, rowEl} = bl2Row(b); if(!r) return; r.value = bloom2RemoveCond(bloom2ReadRow(rowEl), Number(b.getAttribute('data-j'))); renderEditor(); })); }
  overlay.querySelectorAll('#skillRows [data-sk="eng39bramble"], #evergreenRows [data-sk="eng39bramble"]').forEach(b=> b.addEventListener('change', ()=>{ const r = c._skillRows[Number(b.getAttribute('data-i'))]; if(r) r.bramble = b.checked; }));
  overlay.querySelectorAll('#skillRows [data-n1p]').forEach(b=> b.addEventListener('change', ()=>{ const r = (c._skillRows || [])[Number(b.getAttribute('data-i'))]; if(r) (r.n1 = r.n1 || {})[b.getAttribute('data-n1p')] = n1BoxValue(b); }));
  overlay.querySelectorAll('#skillRows select[data-sk="val"], #evergreenRows select[data-sk="val"]').forEach(sel=> sel.addEventListener('change', ()=>{
    const rowEl = sel.closest('.skill-row');
    const readout = rowEl && rowEl.querySelector('.skill-live-readout');
    const keySel = rowEl && rowEl.querySelector('select[data-sk="key"]');
    const sdef = keySel && SKILL_DEFS.find(x=>x.key===keySel.value);
    if(readout && sdef) readout.textContent = `${sdef.label} ${resistOptionLabel(sel.value)}`;
  }));
  overlay.querySelectorAll('#skillRows select[data-sk="vals"], #evergreenRows select[data-sk="vals"]').forEach(sel=> sel.addEventListener('change', ()=>{
    const i = Number(sel.getAttribute('data-i')), rowEl = sel.closest('.skill-row'), hint = rowEl && rowEl.querySelector('.skill-types-hint');
    if(c._skillRows && c._skillRows[i]) c._skillRows[i].value = sel.value ? [sel.value] : [];
    sel.setAttribute('data-first', sel.value); sel.setAttribute('data-extra', '[]');
    if(hint) hint.textContent = sel.value ? 'Counts ' + swarmWhat(sel.value) : 'Any shared type';
  }));
  overlay.querySelectorAll('#skillRows input[data-sk="valN"], #evergreenRows input[data-sk="valN"]').forEach(inp=> inp.addEventListener('input', ()=>{
    const i = Number(inp.getAttribute('data-i')); if(c._skillRows && c._skillRows[i]) c._skillRows[i].n = Math.max(1, Math.round(Number(inp.value)) || 1);
  }));
  overlay.querySelectorAll('#skillRows select[data-sk="val0"], #evergreenRows select[data-sk="val0"]').forEach(sel=> sel.addEventListener('change', ()=>{
    const i = Number(sel.getAttribute('data-i'));
    const rowEl = sel.closest('.skill-row');
    const v1El = rowEl && rowEl.querySelector('[data-sk="val1"]');
    c._skillRows[i] = {key:c._skillRows[i].key, value:[sel.value, v1El ? (Number(v1El.value)||1) : 1]};
    renderEditor();
  }));
  document.getElementById('addTrigger').addEventListener('click', ()=>{ c.effects.triggers.push({on:'onSpawn', do:'gain', resource:'lumber', amount:1}); renderEditor(); });
  overlay.querySelectorAll('#triggerRows [data-tlvadd]').forEach(b=> b.addEventListener('click', ()=>{ const t = c.effects.triggers[Number(b.getAttribute('data-tlvadd'))]; if(t){ t.lv = edit1DefaultLv(c); renderEditor(); } }));
  overlay.querySelectorAll('#triggerRows [data-tlvrm]').forEach(b=> b.addEventListener('click', ()=>{ const t = c.effects.triggers[Number(b.getAttribute('data-tlvrm'))]; if(t){ delete t.lv; renderEditor(); } }));
  overlay.querySelectorAll('#triggerRows select[data-tlv]').forEach(sel=> sel.addEventListener('change', ()=>{ const t = c.effects.triggers[Number(sel.getAttribute('data-tlv'))]; if(t) t.lv = Number(sel.value); }));
  overlay.querySelectorAll('.trigger-row [data-rm]').forEach(b=> b.addEventListener('click', ()=>{ c.effects.triggers.splice(Number(b.getAttribute('data-rm')),1); renderEditor(); }));
  overlay.querySelectorAll('.trigger-row select[data-t="onFamily"]').forEach(sel=> sel.addEventListener('change', ()=>{
    const i = Number(sel.getAttribute('data-i'));
    const cur = c.effects.triggers[i] || {};
    const family = TRIGGER_FAMILIES.find(f=>f.familyKey===sel.value);
    let on;
    if(family){
      const curFamily = familyOfTriggerKey(cur.on);
      on = curFamily && curFamily.familyKey===family.familyKey ? cur.on : family.subs[0].key;
    } else {
      on = sel.value;
    }
    c.effects.triggers[i] = {...cur, on};
    renderEditor();
  }));
  overlay.querySelectorAll('.trigger-row select[data-t="onSub"]').forEach(sel=> sel.addEventListener('change', ()=>{
    const i = Number(sel.getAttribute('data-i'));
    const cur = c.effects.triggers[i] || {};
    c.effects.triggers[i] = {...cur, on: sel.value};
    renderEditor();
  }));
  overlay.querySelectorAll('.trigger-row select[data-t="do"], .trigger-row select[data-t="doWhat"]').forEach(sel=> sel.addEventListener('change', ()=>{
    const i = Number(sel.getAttribute('data-i'));
    const row = sel.closest('.trigger-row');
    const now = readTriggerRow(row), was = c.effects.triggers[i] || {}, keep = {on: now.on, do: now.do}; if(was.lv != null) keep.lv = was.lv;
    Object.keys(TRIG_PARAMS[now.on] || {}).forEach(f=>{ if(now[f] != null) keep[f] = now[f]; });
    if(GRANT_ACTS[now.do]) keep.who = now.who;
    if(was.do === now.do){ ['amount', 'amount2', 'skill', was.skill].forEach(f=>{ if(f && was[f] != null) keep[f] = was[f]; }); }
    c.effects.triggers[i] = keep;
    renderEditor();
  }));
  overlay.querySelectorAll('#triggerRows .trigger-row select[data-t="who"], #triggerRows .trigger-row select[data-t="sub"]').forEach(sel=> sel.addEventListener('change', ()=>{
    const i = Number(sel.getAttribute('data-i')); const row = sel.closest('.trigger-row');
    try{ const nt = Object.assign({}, c.effects.triggers[i], readTriggerRow(row)); if(nt.who && nt.who!=='self' && !nt.sub){ const ad = ACTION_DEFS.find(x=> x.key===nt.do); nt.sub = ((ad && ad.subOptions) || ['adjacent'])[0]; } c.effects.triggers[i] = nt; }catch(e){}
    setTimeout(renderEditor, 0);
  }));
  overlay.querySelectorAll('#triggerRows .trigger-row').forEach((row,i)=>{
    const refreshPreview = ()=>{
      const preview = overlay.querySelector(`.trigger-preview[data-preview-i="${i}"]`);
      if(preview) preview.textContent = triggerPreviewText(readTriggerRow(row));
    };
    row.querySelectorAll('select,input').forEach(el=>{
      el.addEventListener('input', refreshPreview);
      el.addEventListener('change', refreshPreview);
    });
    const amtModeEl = row.querySelector('[data-t="amtMode"]');
    const amountInputEl = row.querySelector('[data-t="amount"]');
    if(amtModeEl && amountInputEl){
      const syncAmountDisabled = ()=>{ const on = amtModeEl.value!=='custom'; amountInputEl.disabled = on; amountInputEl.style.opacity = on ? '0.4' : ''; };
      syncAmountDisabled();
      amtModeEl.addEventListener('change', syncAmountDisabled);
    }
  });
  if(document.getElementById('btnDelete')) document.getElementById('btnDelete').addEventListener('click', async ()=>{
    if(confirm(`Delete ${c.name}? This removes it from the live roster for everyone.`)){ await deleteCustomCard(c.id); closeCardEditor(); }
  });
  document.getElementById('btnSave').addEventListener('click', onSaveEditor);
}
function deriveSkillRows(c){
  if(!c._skillRows){
    const rows = [];
    SKILL_DEFS.forEach(s=>{
      if(s.key === 'bounty') return;
      const v = s.get(c.effects||{});
      if(v!==undefined && v!==false) rows.push({key:s.key, value:v, n: s.numberKey ? (Number((c.effects||{})[s.numberKey]) || (s.key==='swarm' && typeof (c.effects||{}).swarm==='number' ? c.effects.swarm : 1)) : undefined});
    });
    Object.keys(c.levelSkills || {}).map(Number).filter(L=> L >= 0  ).sort((a, b)=> a - b).forEach(L=>{ const fx = c.levelSkills[L] || {};
      SKILL_DEFS.forEach(s=>{ const v = s.get(fx); if(v!==undefined && v!==false) rows.push({key:s.key, value:v, lv:L, n: s.numberKey ? (Number(fx[s.numberKey]) || 1) : undefined}); }); });
    const lvKeys = new Set(rows.filter(r=> r.lv != null).map(r=> r.key));
    c._skillRows = rows.filter(r=> r.lv != null || !lvKeys.has(r.key));
  }
  return c._skillRows;
}
function emMaps(){ return mainConquestMaps().filter(m=> !m.reserved).map(m=> ({id: m.id, n: mapNumberOf(m.id), name: m.name})).filter(m=> m.n != null).sort((a, b)=> a.n - b.n); }
function emMapId(){ if(emPick) return emPick; const c = editingCard, ms = emMaps(), at = c && c.id ? ms.find(m=> m.n === cardObtainMap(c)) : null, ov = document.getElementById('pk1MapCardsOverlay');
  return at ? at.id : ov && !ov.hidden && typeof rvFlipTop === 'string' && ms.some(m=> m.id === rvFlipTop) ? rvFlipTop : (ms[0] || {}).id; }
function emStates(){ if(emNow && emNow.pick === emPick && emNow.card === editingCard) return emNow.m; emNow = {pick: emPick, card: editingCard, m: emStates1()}; setTimeout(()=>{ emNow = null; }, 0); return emNow.m; }
function emStates1(){ const id = emMapId(), defs = getCardDefs(); if(!id) return null; if(emMemo && emMemo.id === id && emMemo.defs === defs) return emMemo;
  const ok = k=>{ const d = defs[k]; return d && !d.token && !d.test; }, out = new Map(), fit = mapskAff(id), bad = mapskClash(id); let early = new Set(), recs = [];
  try{ early = ui19McEarlierSkillKeys(id, defs, ok); }catch(e){} try{ recs = ui24McRecs(id, defs).map(r=> r.key); }catch(e){}
  early.forEach(k=> out.set(k, bad.has(k) ? 'not' : fit.has(k) || recs.includes(k) ? 'sug' : 'car')); mapTableSet(id).forEach(k=> out.set(k, 'new'));
  return emMemo = {id, defs, out}; }
function emStateOf(key, alone){ const st = emStates(); if(!st) return 'car'; const own = st.out.get(key) || 'rest';
  return alone ? own : [own].concat(eng39KindsOf(key).map(k=> st.out.get(k.key) || 'rest')).sort((a, b)=> EM_ORDER.indexOf(a) - EM_ORDER.indexOf(b))[0]; }
function emOptions(list, cur, val, text){ const L = [...list].sort((a, b)=> a.label.localeCompare(b.label)).map(x=> [x, emStateOf(x.key)]);
  return EM_ORDER.map(g=>{ const xs = L.filter(([x, st])=> st === g && (g !== 'rest' || !emOnly || x.key === cur)); return xs.length ? `<optgroup label="${escapeAttr(TX('ui.em-' + g))}">${xs.map(([x])=> `<option class="em-${g}" value="${escapeAttr(val(x))}" ${cur === x.key ? 'selected' : ''}>${escapeHtml(text(x))}</option>`).join('')}</optgroup>` : ''; }).join(''); }
function emBarHTML(){ const id = emMapId(), n = {}; if(!id) return ''; SKILL_DEFS.forEach(s=>{ if(s.hidden || s.retired || !s.label || eng39KindOf(s.key)) return; const g = emStateOf(s.key); n[g] = (n[g] || 0) + 1; });
  return `<div class="em-bar"><label title="${escapeAttr(TX('ui.em-only-tip'))}"><input type="checkbox" id="emOnly" ${emOnly ? 'checked' : ''}> ${escapeHtml(TX('ui.em-only'))}</label><select id="emMap" class="em-sel" aria-label="${escapeAttr(TX('ui.em-only'))}">${emMaps().map(m=> `<option value="${escapeAttr(m.id)}" ${m.id === id ? 'selected' : ''}>${m.n} ${escapeHtml(m.name)}</option>`).join('')}</select>${['new', 'sug', 'car', 'not'].filter(g=> n[g]).map(g=> `<span class="em-chip em-${g}">${escapeHtml(TX('ui.em-' + g))} ${n[g]}</span>`).join('')}</div>`; }
function emFirst(list, used){ const L = list.filter(s=> !used.has(s.key) && !eng39KindOf(s.key)); return L.map(s=> [s, EM_ORDER.indexOf(emStateOf(s.key))]).filter(([, o])=> !emOnly || o < 3).sort((a, b)=> a[1] - b[1]).map(x=> x[0])[0]; }
function grantPickerHTML(i, sk, v, ph){
  const opts = PASSIVE_DEFS.filter(p=> !p.retired && !p.hidden && ['boolean', 'number'].includes(p.kind) && p.label).sort((a, b)=> a.label.localeCompare(b.label));
  return `<span class="grant-box"><span class="grant-brace">{</span><input type="text" class="w-160 grant-in" data-sk="${sk}" data-i="${i}" placeholder="${escapeAttr(ph || 'evasive, thorns 1')}" value="${escapeAttr(v || '')}" title="Skills, comma separated; +A/+H for stats (e.g. +5/+5, evasive)"><span class="grant-brace">}</span><select class="grant-pick em-sel" aria-label="Add a skill to the braces" onchange="grantPickAdd(this)"><option value="">＋ skill</option><option value="+1/+1">+A/+H (stats)</option>${emOptions(opts, '', p=> p.label + (p.kind === 'number' ? ' 1' : ''), p=> (SKILL_ICON[p.key] ? SKILL_ICON[p.key] + ' ' : '') + p.label)}</select></span>`;
}
function grantPickAdd(sel){ const box = sel.closest('.grant-box'), inp = box && box.querySelector('.grant-in'); if(!inp || !sel.value) return;
  inp.value = inp.value.trim() ? inp.value.replace(/[,\s]+$/, '') + ', ' + sel.value : sel.value; sel.value = ''; inp.dispatchEvent(new Event('input', {bubbles:true})); inp.focus(); }
function ux8TriggerLevels(c){
  if(c._ux8Lv || !c.effects || !Array.isArray(c.effects.triggers)) return; c._ux8Lv = true;
  const ls = c.levelSkills || {}, Ls = Object.keys(ls).map(Number).filter(L=> Array.isArray((ls[L] || {}).triggers)).sort((a, b)=> a - b), jk = t=> JSON.stringify(Object.assign({}, t, {lv: undefined}));
  c.effects.triggers.forEach(t=>{ const L = Ls.find(L=> ls[L].triggers.some(x=> jk(x) === jk(t))); if(L != null && L > cardBaseLevel(c)) t.lv = L; });
}
function edit1NewRow(c, key, old){ const row = {key, value:defaultSkillValue(key)}; if(old && old.lv != null) row.lv = old.lv;
  if(EDIT1_FROM_LV1.has(key) && (row.lv === 0 || (row.lv == null && cardBaseLevel(c) < 1))) row.lv = 1; return row; }
function defaultSkillValue(key){
  const s = SKILL_DEFS.find(x=>x.key===key);
  if(!s) return true;
  if(s.kind==='number') return s.defaultValue != null ? s.defaultValue : 1;
  if(s.kind==='twoNumber') return Array.isArray(s.defaultValue) ? s.defaultValue.slice()   : s.key==='dynamite' ? [3, 5] : FXL_CHANCE_TWO.has(s.key) ? [50, 1] : [1,1];
  if(s.kind==='text' || s.kind==='grant') return '';
  if(s.kind==='bloomConds') return bloom2Value(s.defaultValue);
  if(s.kind==='grant2') return ['', ''];
  if(s.kind==='transform') return ['', 'night', ''];
  if(s.kind==='ritual') return [3, 3, 3];
  if(s.kind==='select') return s.selectOptions ? s.selectOptions()[0].value : resistOptionsList()[0];
  if(s.kind==='selectNumber'){ const opts = s.selectOptions ? s.selectOptions() : []; return [opts[0]?opts[0].value:'', 1]; }
  if(s.kind==='typeTwoNumber') return ['', 1, 1];
  if(s.kind==='cardCount') return ['', 1];
  return true;
}
function eng39KindOf(k){ const L = typeof eng35Lib === 'function' ? eng35Lib() : null; return L && L.kindOf ? L.kindOf(k) : null; }
function eng39KindsOf(k){ const L = typeof eng35Lib === 'function' ? eng35Lib() : null; return L && L.kindsOf ? L.kindsOf(k) : []; }
function eng39KindSelectHTML(row, i){
  const kd = eng39KindOf(row.key), root = kd ? kd[0] : row.key, ks = eng39KindsOf(root), rootDef = SKILL_DEFS.find(x=> x.key === root); if(!ks.length || !rootDef) return '';
  const opts = [{key: root, text: rootDef.label}].concat(ks.map(k=>{ const d = SKILL_DEFS.find(x=> x.key === k.key); return d && (!d.hidden || k.key === row.key) ? {key: k.key, text: d.label + ' (' + Object.keys(k.match).map(p=> p + ' ' + k.match[p]).join(' · ') + ')'} : null; }).filter(Boolean));
  if(opts.length < 2) return '';
  return `<label class="sk-twin">${escapeHtml(TX('ui.eng39-version'))} <select data-sk="twin" class="em-sel" data-i="${i}" aria-label="${escapeAttr(TX('ui.eng39-version'))}">${opts.map(o=> `<option class="em-${emStateOf(o.key, true)}" value="${escapeAttr(o.key)}" ${row.key === o.key ? 'selected' : ''}>${escapeHtml(o.text)}</option>`).join('')}</select></label>`;
}
function n1BoxesHTML(row, i){ const c = (typeof editingCard !== 'undefined' && editingCard) || {}, src = (row.lv != null ? (c.levelSkills || {})[row.lv] : c.effects) || {};
  return (N1_BOXES[row.key] || []).map(([k, label, on])=>{ const v = row.n1 && k in row.n1 ? row.n1[k] : src[k], l = escapeHtml(label());
    return `<label class="sk-twin">${on === null ? `${l} <input type="number" min="0" class="w-52" data-n1p="${k}" data-i="${i}" value="${v ? numOr(v, 3) : 0}" aria-label="${l}">` : `<input type="checkbox" data-n1p="${k}" data-i="${i}" ${v ? 'checked' : ''} aria-label="${l}"> ${l}`}</label>`; }).join(''); }
function n1BoxValue(el){ const k = el.getAttribute('data-n1p'), b = Object.values(N1_BOXES).flat().find(x=> x[0] === k); return !b ? undefined : b[2] === null ? Math.max(0, Math.round(Number(el.value)) || 0) || undefined : el.checked ? b[2] : undefined; }
function eng39BrambleKeyOf(key){ return Object.keys(EN6_BRAMBLE_APP).find(k=> EN6_BRAMBLE_APP[k].base === key) || null; }
function eng39BrambleBoxHTML(row, i){
  const bk = eng39BrambleKeyOf(row.key); if(!bk) return '';
  const src = row.lv != null ? (((typeof editingCard !== 'undefined' && editingCard && editingCard.levelSkills) || {})[row.lv] || {}) : ((typeof editingCard !== 'undefined' && editingCard && editingCard.effects) || {});
  const on = row.bramble != null ? !!row.bramble : !!src[bk];
  return `<label class="sk-twin"><input type="checkbox" data-sk="eng39bramble" data-i="${i}" ${on ? 'checked' : ''} aria-label="${escapeAttr(TX('ui.eng39-bramble'))}"> ${escapeHtml(TX('ui.eng39-bramble'))}</label>`;
}
function skillRowHTML(row,i,categoryFilter,mechLine){
  const s = SKILL_DEFS.find(x=>x.key===row.key) || SKILL_DEFS[0];
  const gateOk = x => row.key===x.key || (!x.hidden && (!x.mechLineGate || x.mechLineGate===mechLine));
  const twinOf = ZEIT_TWIN[row.key] || ZEIT_TWIN_BACK[row.key];
  const keyPickerPool = (categoryFilter==='evergreen' ? SKILL_DEFS.filter(x=>x.category==='evergreen')
    : categoryFilter==='passive' ? SKILL_DEFS.filter(x=>x.category!=='evergreen')
    : SKILL_DEFS).filter(gateOk).filter(x=> x.key === row.key || !(ZEIT_TWIN_BACK[x.key] || (twinOf && x.key === twinOf))).filter(x=> x.key === row.key || x.key === 'swift'   || !eng39KindOf(x.key));
  let valueHtml = '';
  if(s.kind==='number' && s.blankOk) valueHtml = `<input type="number" min="1" class="w-70" data-sk="val" data-i="${i}" placeholder="${escapeAttr(s.placeholder || '')}" title="${escapeAttr(s.placeholder || '')}" aria-label="${escapeAttr(s.placeholder || '')}" value="${typeof row.value === 'number' && row.value > 0 ? row.value : ''}">`;
  else if(s.kind==='number') valueHtml = `<input type="number" min="0"${s.step ? ` step="${s.step}"` : ''} class="w-70" data-sk="val" data-i="${i}" value="${(row.value === true || row.value == null || row.value === '') ? (s.defaultValue != null ? s.defaultValue : 1) : row.value}">`;
  else if(s.kind==='text') valueHtml = `<input type="text" class="w-160" data-sk="val" data-i="${i}" placeholder="${escapeAttr(s.placeholder||'')}" value="${escapeAttr(typeof row.value === 'string' ? row.value : '')}">`;
  else if(s.kind==='bloomConds') valueHtml = bloom2RowsHTML(i, row.value);
  else if(s.kind==='grant') valueHtml = grantPickerHTML(i, 'val', typeof row.value === 'string' ? row.value : '', s.placeholder);
  else if(s.kind==='grant2'){ const vals = Array.isArray(row.value) ? row.value : ['', ''], ph = s.placeholders || ['Flood', 'Ebb'], gp = s.grantPlaceholders || ['', ''];
    valueHtml = `<span class="grant-facet"><b>${escapeHtml(ph[0])}</b>${grantPickerHTML(i, 'val0', vals[0] || '', gp[0])}</span><span class="grant-facet"><b>${escapeHtml(ph[1])}</b>${grantPickerHTML(i, 'val1', vals[1] || '', gp[1])}</span>`; }
  else if(s.kind==='transform'){ const vals = Array.isArray(row.value) ? row.value : defaultSkillValue(row.key), cond = String(vals[1] || 'night').toLowerCase();
    valueHtml = `<select data-sk="val0" data-i="${i}" aria-label="${escapeAttr(TX('ui.cx-preset'))}" title="${escapeAttr(TX('ui.cx-preset'))}" onchange="if(TRANSFORM_PRESETS_APP[this.value]){ const c = this.closest('.skill-row').querySelector('[data-sk=&quot;val1&quot;]'); if(c) c.value = TRANSFORM_PRESETS_APP[this.value]; }"><option value="">${escapeHtml(TX('ui.cx-custom'))}</option>${Object.keys(TRANSFORM_PRESETS_APP).map(k=> `<option value="${k}" ${vals[0] === k ? 'selected' : ''}>${escapeHtml(transformPresetName(k))}</option>`).join('')}</select>` +
      `<span class="cx-kw">${escapeHtml(TX('ui.cx-under'))}</span><select data-sk="val1" data-i="${i}" aria-label="${escapeAttr(TX('ui.cx-condition'))}">${Object.keys(BLOOM_COND_NAMES).concat(TRANSFORM_UNIT_COND_KEYS.filter(k=> k !== 'rage'  )  ).map(k=> `<option value="${k}" ${cond === k ? 'selected' : ''}>${escapeHtml(transformCondName(k))}</option>`).join('')}</select>` +
      `<span class="cx-kw">${escapeHtml(TX('ui.cx-gain'))}</span>${grantPickerHTML(i, 'val2', vals[2] || '', (s.grantPlaceholders || [])[0])}`; }
  else if(s.kind==='ritual'){ const vals = Array.isArray(row.value) ? row.value : defaultSkillValue(row.key), tips = [TX('ui.cx-ritual-perished'), TX('ui.cx-ritual-drawn'), TX('ui.cx-ritual-bramble')];
    valueHtml = ritualShapeHTML(RITUAL_CONDS.map((c, j)=> ({html: `<label class="rs-in" title="${escapeAttr(tips[j])}">${c.ico}<input type="number" min="0" class="w-52" aria-label="${escapeAttr(tips[j])}" data-sk="val${j}" data-i="${i}" value="${Number(vals[j])||0}"></label>`})), {w: 250, h: 170, r: 72, cls: 'rs-editor', label: 'Ritual'}); }
  else if(s.kind==='twoNumber'){
    const vals = Array.isArray(row.value)?row.value:[1,1];
    const ph = s.placeholders || ['Timer','Damage'];
    valueHtml = `<input type="number" min="0" class="w-60" placeholder="${ph[0]}" aria-label="${ph[0]}" title="${ph[0]}" data-sk="val0" data-i="${i}" value="${vals[0]}"><input type="number" min="0" class="w-60" placeholder="${ph[1]}" aria-label="${ph[1]}" title="${ph[1]}" data-sk="val1" data-i="${i}" value="${vals[1]}">`;
    if(ph.length >= 4) valueHtml += ph.slice(2, 4).map((p, j)=> `<input type="number" min="0" class="w-60" placeholder="${escapeAttr(p)}" aria-label="${escapeAttr(p)}" title="${escapeAttr(p)}" data-sk="val${j + 2}" data-i="${i}" value="${vals[j + 2] != null ? vals[j + 2] : 0}">`).join('');
    if(s.whoPicker) valueHtml += `<select data-sk="val2" data-i="${i}" aria-label="Target" title="Which arrivals count: Kin (your units that share a Type with it) or Any (every unit of yours)">${s.whoPicker.map(o=> `<option value="${o.value}" ${(vals[2] || s.whoPicker[0].value) === o.value ? 'selected' : ''}>${escapeHtml(o.label)}</option>`).join('')}</select>`;
  } else if(s.kind==='select' && s.selectOptions){
    valueHtml = `<select data-sk="val" data-i="${i}">${s.selectOptions().map(o=>`<option value="${o.value}" ${row.value===o.value?'selected':''}>${escapeHtml(o.label)}</option>`).join('')}</select>`;
  } else if(s.kind==='select'){
    const opts = resistOptionsList();
    valueHtml = `<select data-sk="val" data-i="${i}">${opts.map(o=>`<option value="${o}" ${row.value===o?'selected':''}>${resistOptionLabel(o)}</option>`).join('')}</select>`;
  } else if(s.kind==='typeTwoNumber'){
    const vals = Array.isArray(row.value) ? row.value : ['', 1, 1];
    const types = [...new Set(Object.values(getCardDefs()).flatMap(d=> (d.archetypes||[]).concat(d.species||[])))].filter(t=> t && !TYPE_HIDDEN.has(t)).sort();
    valueHtml = `<select data-sk="val0" data-i="${i}" aria-label="Type"><option value="">— pick a Type —</option>${types.map(t=> `<option value="${escapeAttr(t)}" ${vals[0]===t?'selected':''}>${escapeHtml(t)}</option>`).join('')}</select>` +
      `<input type="number" min="0" class="w-52" placeholder="Attack" aria-label="Attack" data-sk="val1" data-i="${i}" value="${vals[1]!=null?vals[1]:1}"><input type="number" min="0" class="w-52" placeholder="Health" aria-label="Health" data-sk="val2" data-i="${i}" value="${vals[2]!=null?vals[2]:1}">`;
  } else if(s.kind==='selectNumber'){
    const opts = s.selectOptions ? s.selectOptions() : [];
    const vals = Array.isArray(row.value) ? row.value : defaultSkillValue(row.key);
    const amountRelevant = s.numberWhen ? s.numberWhen.includes(vals[0]) : vals[0]==='damage';
    valueHtml = `<select data-sk="val0" data-i="${i}">${[...opts].sort((a,b)=>a.label.localeCompare(b.label)).map(o=>`<option value="${o.value}" ${vals[0]===o.value?'selected':''}>${o.label}</option>`).join('')}</select>` +
      `<input type="number" min="1" class="w-52" data-sk="val1" data-i="${i}" value="${vals[1]||1}" title="${escapeAttr(s.numberTitle || "Damage threshold — only used by the 'Takes more than N damage' condition")}" ${amountRelevant?'':'hidden'}>`;
  } else if(s.kind==='types'){
    const sel = Array.isArray(row.value) ? row.value : [];
    const tyOpt = a=> `<option value="${escapeAttr(a)}" ${sel[0]===a?'selected':''}>${ARCHETYPE_ICON[a]||''} ${escapeHtml(a)} (${cardTypes().n(a)})</option>`, skSel = sel[0] && String(sel[0]).startsWith('skill:') ? sel[0].slice(6) : '';
    valueHtml = `<select class="skill-types em-sel" data-sk="vals" data-i="${i}" data-first="${escapeAttr(sel[0]||'')}" data-extra="${escapeAttr(JSON.stringify(sel.slice(1)))}" aria-label="Counts allies of this type or with this skill (Type: any shared type)" title="Type: any ally that shares a type. Pick a type, or a skill, to count only the allies that have it."><option value="" ${sel.length?'':'selected'}>Type</option><optgroup label="${escapeAttr(TX('ui.em-types'))}">${(sel[0] && !skSel && !cardTypeNames().includes(sel[0]) ? [sel[0]] : []).concat(cardTypeNames()).map(tyOpt).join('')}</optgroup>${row.key === 'swarm' ? emOptions(PASSIVE_DEFS.filter(p=> !p.hidden && !p.retired && p.label && !ZEIT_TWIN_BACK[p.key]), skSel, x=> 'skill:' + x.key, x=> (SKILL_ICON[x.key] || '•') + ' ' + x.label) : ''}</select><small class="skill-types-hint">${sel.length ? 'Counts ' + escapeHtml(sel.map(swarmWhat).join(', ')) : 'Any shared type'}</small>`;
    if(s.numberKey) valueHtml += `<label class="sk-n" title="${escapeAttr(TX('ui.ui19-swarm-n-tip'))}"><span>+</span><input type="number" min="1" max="9" step="1" class="w-52" data-sk="valN" data-i="${i}" aria-label="${escapeAttr(TX('ui.ui19-swarm-n'))}" value="${Math.max(1, Number(row.n)||1)}"><span>${escapeHtml(TX('ui.ui19-swarm-per'))}</span></label>`;
  } else if(s.kind==='cardCount'){
    const vals = Array.isArray(row.value) ? row.value : defaultSkillValue(row.key);
    const defs = getCardDefs();
    const cardOpts = Object.keys(defs).map(id=>({id, name:defs[id].name||id})).sort((a,b)=>a.name.localeCompare(b.name));
    valueHtml = `<select data-sk="val0" data-i="${i}"><option value="">— pick a card —</option>${cardOpts.map(o=>`<option value="${o.id}" ${vals[0]===o.id?'selected':''}>${escapeAttr(o.name)}</option>`).join('')}</select>` +
      `<input type="number" min="1" class="w-52" data-sk="val1" data-i="${i}" value="${vals[1]||1}" title="How many copies">`;
  }
  const liveReadout = s.kind==='select' && !s.selectOptions ? `<span class="skill-live-readout">${escapeHtml(s.label)} ${escapeHtml(resistOptionLabel(row.value))}</span>` : '';
  const descArg = s.kind==='number' ? (row.value||1) : s.kind==='types' || s.kind==='bloomConds'   ? row.value : s.kind==='select' ? (row.value||'') : s.kind==='cardCount' ? (Array.isArray(row.value)?row.value:defaultSkillValue(row.key)) : 'N';
  return `<div class="skill-row" title="${escapeAttr(s.desc(descArg, row.n))}">
    <select data-sk="key" class="em-sel is-${emStateOf(row.key)}" data-i="${i}">${emOptions(keyPickerPool, row.key, x=> x.key, x=> (SKILL_ICON[x.key] || EDIT1_OPTION_ICON[x.key] || '•') + ' ' + x.label)}</select>
    ${twinOf ? (()=>{ const plain = ZEIT_TWIN[row.key] ? row.key : twinOf, adv = ZEIT_TWIN[plain];
      return `<label class="sk-twin">Gives <select data-sk="twin" data-i="${i}" aria-label="What it gives"><option value="${plain}" ${row.key===plain?'selected':''}>${plain === 'tide' ? 'Tide bonus' : plain === 'king' ? escapeHtml(TX('ui.kingly-default-opt'))   : 'Stat bonus'}</option><option value="${adv}" ${row.key===adv?'selected':''}>Skills</option></select></label>`; })() : ''}${eng39KindSelectHTML(row, i)}${eng39BrambleBoxHTML(row, i)}${n1BoxesHTML(row, i)}
    ${oneOffTagHTML(s)}${valueHtml}
    ${liveReadout}
    ${''  }
    ${''  }
    <span class="sk-lv" ${row.lv != null ? '' : 'hidden'} title="This skill arrives at this level"><span class="sk-lv-t">Lv</span> <select data-sk="lv" data-i="${i}" aria-label="Lv">${Array.from({length:12}, (_, k)=> k).filter(L=> L >= 1 || row.lv === 0).map(L=> `<option value="${L}" ${(row.lv != null ? row.lv : edit1DefaultLv())===L?'selected':''}>${L}</option>`).join('')}</select>${(row.lv != null && row.lv > 0 && !(EDIT1_FROM_LV1.has(row.key) && cardBaseLevel(editingCard) < 1)) ? `<button type="button" class="btn small ghost sk-rm-lv" data-rmlv="${i}" aria-label="${escapeAttr(TX('ui.edit1-rm-lv'))}" title="${escapeAttr(TX('ui.edit1-rm-lv'))}">✕</button>` : ''}</span>
    ${(CONTEXT_ROW_KINDS.has(s.kind) || row.lv != null || (EDIT1_FROM_LV1.has(row.key) && cardBaseLevel(editingCard) < 1)) ? '' : `<button class="btn small ghost sk-add-lv" data-addskillrow="${i}" aria-label="${escapeAttr(TX('ui.edit1-add-lv'))}" title="${escapeAttr(TX('ui.edit1-add-lv'))}">${escapeHtml(TX('ui.ux8-lvl-btn'))}</button>`}
    <button class="btn small danger rm" data-rmskill="${i}" aria-label="Remove this skill" title="Remove this skill">✕</button>
  </div>`;
}
function readEditorFormIntoCard(draft){
  const c = editingCard;
  c.icon = document.getElementById('fIcon').value.trim() || '🌰';
  c.name = document.getElementById('fName').value.trim();
  if(!c.archetypes || !c.archetypes.length) c.archetypes = ['Misc'];
  delete c.archetype;
  delete c.type;
  c.locked = document.getElementById('fLocked').checked;
  const fHiddenEl = document.getElementById('fHidden');
  if(fHiddenEl){ if(!fHiddenEl.checked) c.hidden = false; else if(c.hidden === false) delete c.hidden; }
  const fTestEl = document.getElementById('fTest');
  c.test = fTestEl ? fTestEl.checked : !!c.test;
  { const f = document.querySelector('#editorOverlay [data-rflag]:checked'); c.rarity = rarityComposeOf(document.getElementById('fRarity').value, f ? f.getAttribute('data-rflag') : null); }
  { const k = document.getElementById('fKind'); if(k){ if(k.value === 'baby') c.kind = 'baby'; else delete c.kind; } }
  { const fk = document.getElementById('fCardKind'); if(fk){ const kind = fk.value;
      if(kind === 'spell'){ c.cardType = 'spell'; c.spell = {do: document.getElementById('fSpellDo').value, amount: Math.max(0, Number(document.getElementById('fSpellAmt').value)||0)}; delete c.equip; if(!(c.archetypes||[]).includes('Spell')) c.archetypes = ['Spell'].concat((c.archetypes||[]).filter(a=> a!=='Misc')); }
      else if(kind === 'equipment'){ c.cardType = 'equipment'; delete c.spell; const gk = document.getElementById('fEquipGrant').value, pd = PASSIVE_DEFS.find(p=> p.key===gk);
        c.equip = Object.assign({}, c.equip || {}, {grant: gk ? {[gk]: pd && pd.kind==='boolean' ? true : Math.max(0, Number(document.getElementById('fEquipVal').value)||1)} : {}});
        { const et = document.getElementById('fEquipTime'), tp = document.getElementById('fEquipTamper');
          if(et){ const n = Math.max(0, Math.min(5, Math.round(Number(et.value)))); if(Number.isFinite(n) && n !== 1) c.equip.turns = n; else delete c.equip.turns; }
          if(tp){ if(tp.checked) c.equip.tamperProof = true; else delete c.equip.tamperProof; }
          { const hd = document.getElementById('fEquipHardy'); if(hd){ const n = Math.max(1, Math.min(9, Math.round(Number(hd.value) || 1))); delete c.equip.lives; if(n > 1) c.equip.hardy = n; else delete c.equip.hardy; } }   } if(!(c.archetypes||[]).includes('Equipment')) c.archetypes = ['Equipment'].concat((c.archetypes||[]).filter(a=> a!=='Misc')); }
      else if(c.cardType === 'spell' || c.cardType === 'equipment'){ delete c.cardType; delete c.spell; delete c.equip; } } }
  { const fa = document.getElementById('fArtStyle'); if(fa){ if(fa.value === 'extended') c.artExtended = true; else delete c.artExtended; } }
  { const fy = document.getElementById('fArtPosY'); if(fy){ const n = fy.value === '' ? NaN : Math.round(Number(fy.value)); if(Number.isFinite(n) && n !== 50) c.artPosY = Math.max(0, Math.min(100, n)); else delete c.artPosY; } }
  { const fs = document.getElementById('fSpecies'); if(fs){ const sp = [...new Set([fs.value, (document.getElementById('fSpecies2') || {}).value].filter(Boolean).map(x=> x.trim()).filter(Boolean).map(x=> Object.keys(SPECIES_PHYLUM).find(k=> k.toLowerCase()===x.toLowerCase()) || x))].slice(0, 2);
    if(sp.length) c.species = sp; else { delete c.species; if(!draft && !c.test && !c.field && !c.cardType) showToast('This card has no species. Every unit needs an animal type or Elemental.', 'warn'); } } }
  c.splashEffect = c.splashEffect || 'none';
  c.cost = Number(document.getElementById('fCost').value)||0;
  c.stoneCost = Number(document.getElementById('fCostStone').value)||0;
  c.metalCost = Number(document.getElementById('fCostMetal').value)||0;
  c.wait = Number(document.getElementById('fWait').value)||0;
  c.attack = Number(document.getElementById('fAtk').value)||0;
  c.health = Math.max(1, Number(document.getElementById('fHp').value)||1);
  applyLevelStatsEditor(c);
  const dmgTypeEl = document.getElementById('fDmgType');
  c.dmgType = dmgTypeEl ? dmgTypeEl.value : (c.dmgType || 'physical');
  c.mechanicLine = document.getElementById('fMechLine').value;
  const exZone = document.getElementById('fExileZone').value;
  const exCount = Number(document.getElementById('fExileCount').value)||0;
  c.graceCost = 0;
  { const pr = c.mechanicLine==='grace' ? (Number((document.getElementById('fPrayerReq')||{}).value)||0) : 0; if(pr > 0) c.prayerReq = pr; else delete c.prayerReq; }
  c.exileCost = (c.mechanicLine==='exile' && exZone && exCount>0) ? {zone:exZone, count:exCount} : null;
  c.devilryCost = c.mechanicLine==='devilry' ? (Number(document.getElementById('fDevilryCost').value)||0) : 0;
  c.resist = [];
  c.tags = c.tags || [];
  c.flavor = document.getElementById('fFlavor').value.trim();
  { const el = document.getElementById('fCreatorNote'); if(el.value !== el.defaultValue) c.creatorNote = el.value.trim(); }
  const bounty = Number(document.getElementById('fBounty').value)||0;
  const bountyStone = Number(document.getElementById('fBountyStone').value)||0;
  const bountyMetal = Number(document.getElementById('fBountyMetal').value)||0;
  const newEffects = {};
  if(bounty) newEffects.bounty = bounty;
  if(bountyStone) newEffects.bountyStone = bountyStone;
  if(bountyMetal) newEffects.bountyMetal = bountyMetal;
  const levelFx = {}, eng39BrambleSet = new Set();
  document.querySelectorAll('#skillRows .skill-row, #evergreenRows .skill-row').forEach(row=>{
    const key = row.querySelector('[data-sk="key"]').value;
    const sdef = SKILL_DEFS.find(x=>x.key===key);
    if(!sdef) return;
    const lvEl = row.querySelector('[data-sk="lv"]'), lvBox = lvEl && lvEl.closest('.sk-lv'), L = (lvEl && !(lvBox && lvBox.hidden)) ? Number(lvEl.value) : NaN;
    const fx = Number.isFinite(L) && L >= 0 ? (levelFx[L] = levelFx[L] || {}) : newEffects;
    if(sdef.kind==='typeTwoNumber'){ sdef.apply(fx, ['val0','val1','val2'].map(k=> (row.querySelector(`[data-sk="${k}"]`)||{}).value)); }
    else if(sdef.kind==='twoNumber' || sdef.kind==='selectNumber' || sdef.kind==='cardCount' || sdef.kind==='grant2' || sdef.kind==='transform' || sdef.kind==='ritual'){
      const v0 = row.querySelector('[data-sk="val0"]').value, v1 = row.querySelector('[data-sk="val1"]').value, v2El = row.querySelector('[data-sk="val2"]'), v3El = row.querySelector('[data-sk="val3"]');
      sdef.apply(fx, v3El && v2El ? [v0, v1, v2El.value, v3El.value]   : v2El ? [v0, v1, v2El.value] : [v0,v1]);
    } else if(sdef.kind==='number' || sdef.kind==='select' || sdef.kind==='text' || sdef.kind==='grant'){
      sdef.apply(fx, row.querySelector('[data-sk="val"]').value);
    } else if(sdef.kind==='bloomConds'){ sdef.apply(fx, bloom2ReadRow(row));
    } else if(sdef.kind==='types'){
      const el = row.querySelector('[data-sk="vals"]'), nEl = row.querySelector('[data-sk="valN"]');
      const picked = !el ? [] : el.multiple ? [...el.selectedOptions].map(o=> o.value) : el.value ? (el.value === el.getAttribute('data-first') ? [el.value].concat(JSON.parse(el.getAttribute('data-extra') || '[]')) : [el.value]) : [];
      sdef.apply(fx, picked, nEl ? Math.max(1, Math.round(Number(nEl.value)) || 1) : 1);
    } else {
      sdef.apply(fx, true);
    }
    { const bb = row.querySelector('[data-sk="eng39bramble"]'), bk = bb && eng39BrambleKeyOf(key); if(bk){ eng39BrambleSet.add(bk); if(bb.checked) fx[bk] = true; else delete fx[bk]; } }
    row.querySelectorAll('[data-n1p]').forEach(b=>{ const k = b.getAttribute('data-n1p'), v = n1BoxValue(b); eng39BrambleSet.add(k); if(v === undefined) delete fx[k]; else fx[k] = v; });
    if(key === 'delivery') eng39BrambleSet.add('deliveryRes');
  });
  const triggers = [], tlv = [];
  const oldTrigs = Array.isArray(c.effects && c.effects.triggers) ? c.effects.triggers : [];
  document.querySelectorAll('#triggerRows .trigger-row').forEach(row=>{
    const t = readTriggerRow(row);
    const doEl = row.querySelector('[data-t="do"]'), o = oldTrigs[Number(doEl && doEl.getAttribute('data-i'))];
    if(o && o.on === t.on && o.do === t.do) Object.keys(o).forEach(k=>{ if(!(k in t) && !row.querySelector(`[data-t="${k}"]`)) t[k] = o[k]; });
    { const ls = row.querySelector('[data-tlv]'), bx = ls && ls.closest('.sk-lv'); delete t.lv; tlv.push(ls && !(bx && bx.hidden) ? Number(ls.value) : NaN); }
    triggers.push(t);
  });
  if(triggers.length) newEffects.triggers = triggers;
  { const lvs = [...new Set(tlv.filter(Number.isFinite))];
    if(lvs.length) (tlv.some(x=> !Number.isFinite(x)) ? [0] : []).concat(lvs).forEach(L=>{ (levelFx[L] = levelFx[L] || {}).triggers = triggers.filter((t, k)=> !Number.isFinite(tlv[k]) || tlv[k] <= L).map(t=> Object.assign({}, t)); }); }
  if(c.effects.resist && c.effects.resist.length) newEffects.resist = c.effects.resist.slice();
  if(c.effects.weakness && c.effects.weakness.length) newEffects.weakness = c.effects.weakness.slice();
  if(c.effects.immune && c.effects.immune.length) newEffects.immune = c.effects.immune.slice();
  { const formKeys = new Set(['triggers', 'resist', 'weakness', 'immune', 'bounty', 'bountyStone', 'bountyMetal', 'onReadyDamage']);
    const params = (typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget.PARAMS) || [];
    Object.keys(c.effects || {}).forEach(k=>{ if(k in newEffects || formKeys.has(k) || eng39BrambleSet.has(k)) return; const v = c.effects[k];
      if(SKILL_DEFS.some(s=> s.numberKey === k)) return;
      if(params.includes(k) && !Object.keys(newEffects).some(b=> b !== k && k.startsWith(b))) return;
      const read = SKILL_DEFS.some(s=>{ try{ return (s.get ? s.get({[k]: v}) : ({[k]: v})[s.key]) !== undefined; }catch(e){ return s.key === k; } });
      if(!read) newEffects[k] = v; }); }
  if(newEffects.devour && c.effects && c.effects.devour && c.effects.devour.grant && !newEffects.devour.grant) newEffects.devour.grant = c.effects.devour.grant;
  c.effects = newEffects;
  if(Object.keys(levelFx).length) c.levelSkills = levelFx; else delete c.levelSkills;
  delete c._ux8Lv; delete c._skillRows;
  delete c._speechTrigger; delete c._speechSlot;
  if(!c.id){
    c.id = (c.name||'card').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'') + '-' + Math.random().toString(36).slice(2,6);
  }
  return c;
}
async function onSaveEditor(){
  const nameNow = ((document.getElementById('fName')||{}).value||'').trim();
  if(!nameNow){ showToast('Give the card a name first.', 'warn'); const n = document.getElementById('fName'); if(n) n.focus(); return; }
  const bad = [...document.querySelectorAll('#editorOverlay .modal input[type="number"]')].find(el=> !el.disabled && el.value !== '' && (Number(el.value) < 0 || !Number.isInteger(Number(el.value))));
  if(bad){ showToast('Numbers must be whole and 0 or more.', 'warn'); bad.focus(); bad.select && bad.select(); return; }
  const c = readEditorFormIntoCard();
  { const mw = meiosisWarning(c.effects); if(mw) showToast('⚠ ' + mw, 'warn'); }
  const wasLocked = (()=>{ const r = c.id && rawCardDef(c.id); return !!(r && r.locked); })();
  if(c.locked && !wasLocked && myUnlockedCardIds.has(c.id)){
    myUnlockedCardIds.delete(c.id);
    saveUnlockedCardIds();
  }
  delete c.__fromHistory;
  const keepY = window.scrollY, keepEls = [...document.querySelectorAll('.admin-card-list, #codexGrid, .view:not([hidden])')].map(el=> [el, el.scrollTop]);
  const restoreY = ()=>{ window.scrollTo(0, keepY); keepEls.forEach(([el, t])=>{ if(el.isConnected) el.scrollTop = t; }); };
  setTimeout(restoreY, 0); setTimeout(restoreY, 120); setTimeout(restoreY, 400);
  const published = await saveCard(c);
  try{ ceSavedIds.add(c.id); }catch(e){}
  if(cardEditorHooks && cardEditorHooks.saved) try{ cardEditorHooks.saved(c.id); showToast(`➕ ${c.name} added to the skirmish deck.`, 'ok'); }catch(e){}
  if(!published) showToast(`💾 ${c.name} saved in this browser` + (cloudCardAdmin ? '' : ' — sign in with an admin account to publish it for everyone') + '.', 'ok');
  closeCardEditor();
  restoreY(); setTimeout(restoreY, 50); setTimeout(restoreY, 300);
}
function cardLevelRange(d){ return {from: cardBaseLevel(d), to: cardMaxLevel(d)}; }
function curveStatsAtLevel(d, L){
  if((L|0) < cardBaseLevel(d)){ const r = v=> v==null ? v : Math.max(v > 0 ? 1 : 0, Math.round(v * 0.85)); return {attack: r(d.attack), health: r(d.health)}; }
  const base = cardBaseLevel(d), lv = Math.max(base, Math.min(cardMaxLevel(d), L|0));
  const row = forgeCurveOf(d).rows[lv];
  return {attack: row ? row.attack : d.attack, health: row ? row.health : d.health};
}
function setDevMode(on){
  devModeEnabled = !!on;
  try{ localStorage.setItem(DEV_MODE_KEY, devModeEnabled?'1':'0'); }catch(e){}
}
function testRulesPanelHTML(){
  return `<div class="panel admin-subpanel"><h3>🧪 Rule tests</h3><p class="panel-sub">Rules being tried out. Saved on this device, and on only while Admin Mode is on: every fight then plays with them, both sides (Test Lab and sims too). Players never get them. Default off.</p>
    ${TEST_RULE_DEFS.map(r=> `<label class="admin-toggle-label" title="${escapeAttr(r.text)}"><input type="checkbox" id="admin${r.key[0].toUpperCase() + r.key.slice(1)}Chk" ${testRuleOn(r.key) ? 'checked' : ''}> ${r.icon} ${escapeHtml(r.name)} ${testRuleOn(r.key) ? '(ON)' : '(OFF)'}</label><p class="panel-sub">${escapeHtml(r.text)}</p>`).join('')}</div>`;
}
async function saveNodeShowcase(mapId, key, id){
  const e = nodePatchFor(mapId);
  if(isAddedNode(mapId, key)){ e.added = e.added.map(n=>{ if(n.key !== key) return n; const c = Object.assign({}, n); if(id) c.showcase = id; else delete c.showcase; return c; }); }
  else {
    const base = designedNodeBase(mapId, key);
    const p = Object.assign({}, e.patches[key] || {});
    if(id && id !== base.showcase) p.showcase = id; else if(!id && base.showcase) p.showcase = null; else delete p.showcase;
    if(Object.keys(p).length) e.patches[key] = p; else delete e.patches[key];
  }
  nodeEdits[mapId]._localAt = Date.now(); persistNodeEdits(); applyNodeEdits();
  try{ return await publishNodeEdits(mapId); }catch(err){ return false; }
}
function openShowcasePicker(){
  let ov = document.getElementById('showcasePickerOverlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'showcasePickerOverlay'; ov.className = 'modal-overlay'; document.body.appendChild(ov); }
  const maps = CONQUEST_MAPS.filter(m=> !m.reserved && (m.nodes||[]).some(n=> n.deck && n.kind !== 'tutorial'));
  if(!maps.some(m=> m.id === showcasePickerMapId)) showcasePickerMapId = (maps[0] || {}).id;
  const paint = ()=>{
    const defs = getCardDefs(), map = maps.find(m=> m.id === showcasePickerMapId);
    const nodes = map ? map.nodes.filter(n=> n.deck && n.kind !== 'tutorial') : [];
    const label = m=>{ const num = mapNumberOf(m.id); return `${m.icon} ${m.sub ? 'Side map' : 'Map ' + (num ?? '?')} · ${m.name}`; };
    const rows = nodes.map(n=>{
      const ids = Object.keys(n.deck||{}).filter(id=> n.deck[id] > 0 && defs[id]);
      const chosen = n.showcase && ids.includes(n.showcase) ? n.showcase : '', autoId = nodeShowcaseId(Object.assign({}, n, {showcase:null})), cur = chosen || autoId;
      const pick = (id, txt, on, title)=> `<button type="button" class="scp-pick ${on ? 'is-on' : ''}" data-scp-node="${escapeAttr(n.key)}" data-scp-id="${escapeAttr(id)}" aria-pressed="${on}" title="${escapeAttr(title)}">${txt}</button>`;
      return `<div class="scp-row" data-scp-row="${escapeAttr(n.key)}">
        <div class="scp-now">${cur && defs[cur] ? cardTileHTML(defs[cur], {extraClass:'scp-tile', inPlay:true}) : '<div class="scp-none">No cards</div>'}</div>
        <div class="scp-main"><div class="scp-head"><b>${escapeHtml(n.icon || '⚔️')} ${escapeHtml(n.name)}</b><small>${escapeHtml(n.code || n.key)} · ${escapeHtml(kindLabelOf(n))} · ${chosen ? 'chosen' : 'auto'}</small></div>
          <div class="scp-picks">${pick('', `✨ Auto${autoId && defs[autoId] ? ': ' + escapeHtml(defs[autoId].name) : ''}`, !chosen, 'Auto: the deck\'s strongest card')}${ids.map(id=> pick(id, `${escapeHtml(defs[id].icon || '')} ${escapeHtml(defs[id].name)}${n.deck[id] > 1 ? ` <small>×${n.deck[id]}</small>` : ''}`, id === chosen, defs[id].name)).join('')}</div></div></div>`; }).join('');
    ov.innerHTML = `<div class="modal showcase-picker" role="dialog" aria-label="Showcase cards">
      <div class="modal-head-row"><h2>🃏 Showcase cards</h2><button class="modal-close-btn" data-scp-close aria-label="Close">✕</button></div>
      <p class="panel-sub">The card each skirmish shows big on its panel. Click a card to make it the showcase; ✨ Auto goes back to the strongest. ${cloudCardAdmin ? '☁️ Each pick publishes live for every player.' : '💾 Picks save in this browser (sign in as a cloud admin to publish).'}</p>
      <label class="scp-map">Map <select id="scpMap">${maps.map(m=> `<option value="${escapeAttr(m.id)}" ${m.id === showcasePickerMapId ? 'selected' : ''}>${escapeHtml(label(m))}</option>`).join('')}</select></label>
      <div class="scp-list">${rows || '<p class="panel-sub">No skirmishes with a deck on this map.</p>'}</div></div>`;
    ov.hidden = false;
    ov.querySelector('[data-scp-close]').onclick = ()=>{ ov.hidden = true; ov.innerHTML = ''; };
    ov.onclick = ev=>{ if(ev.target === ov){ ov.hidden = true; ov.innerHTML = ''; } };
    ov.querySelector('#scpMap').onchange = ev=>{ showcasePickerMapId = ev.target.value; paint(); };
    ov.querySelectorAll('[data-scp-node]').forEach(b=> b.onclick = async ()=>{
      const key = b.dataset.scpNode, id = b.dataset.scpId || null, mid = showcasePickerMapId;
      const published = await saveNodeShowcase(mid, key, id);
      const n = (CONQUEST_MAPS.find(m=> m.id === mid) || {nodes:[]}).nodes.find(x=> x.key === key), d = getCardDefs()[nodeShowcaseId(n)];
      showToast(`${published ? '☁️' : '💾'} ${n ? n.name : key}: ${id ? d ? d.name : id : 'Auto'}${published ? ' (live)' : (' ' + TX('toast.this-browser'))}`, 'ok');
      paint(); });
  };
  paint();
}
function openDialogueEditor(){
  let ov = document.getElementById('dialogueEditorOverlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'dialogueEditorOverlay'; ov.className = 'modal-overlay'; document.body.appendChild(ov); }
  const keys = Object.keys(DIALOGUES).sort(); let cur = keys[0], q = '';
  const speakers = Object.keys(DIALOGUE_SPEAKERS);
  const paint = ()=>{
    const list = keys.filter(k=> !q || k.includes(q) || DIALOGUES[k].lines.some(l=> (l.text||'').toLowerCase().includes(q)));
    if(!list.includes(cur)) cur = list[0];
    const sc = cur ? dialogueScript(cur) : null;
    ov.innerHTML = `<div class="modal dialogue-editor" role="dialog" aria-label="NPC speeches">
      <div class="modal-head-row"><h2>💬 NPC speeches</h2><button class="modal-close-btn" data-de-close aria-label="Close">✕</button></div>
      <p class="panel-sub">Every conversation in the game. Change a line's words or who says it; ${cloudCardAdmin ? 'Save publishes it for every player.' : 'Save keeps it in this browser (sign in as a cloud admin to publish).'} Edited lines are marked ✎.</p>
      <datalist id="deWhoList">${speakers.map(sp=> `<option value="${escapeAttr(sp)}">${escapeHtml(DIALOGUE_SPEAKERS[sp].name)}</option>`).join('')}</datalist>
      <div class="de-layout"><div class="de-list"><input data-text-filter autocomplete="off" type="search" id="deQ" placeholder="Search words or names…" value="${escapeAttr(q)}">
        ${list.map(k=> `<button type="button" class="de-item ${k===cur?'on':''}" data-de="${escapeAttr(k)}">${dialogueEdits[k] ? '✎ ' : ''}${escapeHtml(k)} <small>${DIALOGUES[k].lines.length}</small></button>`).join('')}</div>
      <div class="de-body">${sc ? `<h3>${escapeHtml(cur)}</h3>${sc.lines.map((l, i)=> `<div class="de-line ${(dialogueEdits[cur]||{})[i] ? 'is-edited' : ''}">
          <input type="text" class="de-who" list="deWhoList" data-de-who="${i}" value="${escapeAttr(l.who||'')}" title="A speaker, or any card's name (it speaks with its card art)">
          ${l.label ? `<small class="de-label">#${escapeHtml(l.label)}</small>` : ''}
          <textarea rows="2" data-de-text="${i}">${escapeHtml(l.text||'')}</textarea>
          ${(l.options||[]).map((op, k)=> `<label class="de-opt">↳ reply <input type="text" data-de-opt="${i}:${k}" value="${escapeAttr(op.label||'')}"></label>`).join('')}</div>`).join('')}
        <div class="de-actions"><button type="button" class="btn small" data-de-play>▶ Play it</button><button type="button" class="btn small ghost" data-de-reset>↺ Back to the original</button><span style="flex:1"></span><button type="button" class="btn primary" data-de-save>💾 Save</button></div>` : '<p class="panel-sub">No match.</p>'}</div></div></div>`;
    ov.hidden = false;
    const qi = ov.querySelector('#deQ'); qi.oninput = ()=>{ q = qi.value.trim().toLowerCase(); paint(); const n = ov.querySelector('#deQ'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); };
    ov.querySelectorAll('[data-de]').forEach(b=> b.onclick = ()=>{ cur = b.dataset.de; paint(); });
    ov.querySelector('[data-de-close]').onclick = ()=>{ ov.hidden = true; ov.innerHTML = ''; };
    const save = async ()=>{ const base = DIALOGUES[cur], ed = {};
      base.lines.forEach((l, i)=>{ const t = ov.querySelector(`[data-de-text="${i}"]`).value, w = ov.querySelector(`[data-de-who="${i}"]`).value; const e = {};
        if(t !== l.text) e.text = t; if(w !== (l.who||'')) e.who = w;
        (l.options||[]).forEach((op, k)=>{ const v = ov.querySelector(`[data-de-opt="${i}:${k}"]`).value; if(v !== op.label){ e.options = e.options || {}; e.options[k] = v; } });
        if(Object.keys(e).length) ed[i] = e; });
      if(Object.keys(ed).length) dialogueEdits[cur] = ed; else delete dialogueEdits[cur]; saveDialogueEdits();
      let pub = false; if(cloudCardAdmin){ try{ await cloudWriteCardOverride('__cfg:dialogues', {data:{kind:'dialogues', edits: dialogueEdits}, deleted:false, deleted_snapshot:null}); pub = true; }catch(e){} }
      showToast(pub ? '💬 Saved and published.' : '💬 Saved in this browser.', 'ok'); paint(); };
    const sb = ov.querySelector('[data-de-save]'); if(sb) sb.onclick = save;
    const rb = ov.querySelector('[data-de-reset]'); if(rb) rb.onclick = ()=>{ delete dialogueEdits[cur]; saveDialogueEdits(); paint(); };
    const pb = ov.querySelector('[data-de-play]'); if(pb) pb.onclick = ()=>{ try{ dialoguesPending.delete(cur); }catch(e){} playDialogue(cur, {force:true}); };
  };
  paint();
}
function addSkirmishToMap(mapId){
  const map = CONQUEST_MAPS.find(m=> m.id===mapId); if(!map) return;
  const e = nodePatchFor(mapId); e.added = e.added || [];
  let n = 1; const retired = e.retired || []; while(map.nodes.some(x=> x.key===`${mapId}-c${n}`) || retired.includes(`${mapId}-c${n}`)) n++;
  const last = map.nodes.filter(x=> x.kind!=='tutorial').slice(-1)[0];
  const node = {key:`${mapId}-c${n}`, kind:'skirmish', name:'New Skirmish', icon:'⚔️', hqHp:30, flavor:'', deck: Object.assign({}, (last && last.deck) || {'otter-centurion':6}), requires: last ? [last.key] : []};
  e.added.push(node); persistNodeEdits(); applyNodeEdits();
  openSkirmishEditor(mapId, node.key);
}
function simulateSkirmishVsMyDeck(node, n, ai){ return simulateSkirmishVsDeck(node, myDeckCounts, n, myCastleDef(), ai); }
function simulateSkirmishVsDeck(node, deckCounts, n, playerChar, ai){
  const aimed = !!(ai && ai.level != null), cpuLv = aimed ? Math.max(0, Math.min(2, Number(ai.level) || 0)) : null;
  const defs = getCardDefs(); let wins = 0, losses = 0, draws = 0, rounds = 0, castleLeft = 0;
  const myChar = playerChar || brambleChar(CHARACTER_DEFS.castle);
  const enemyChar = skirmishCastle(node).character;
  for(let i=0;i<n;i++){
    const engine = makeSimEngine(defs, seededRng(9100+i), Object.assign({recordEvents:false, battleMode: node.battleMode || CONQUEST_DEFAULT_MODE, rules: fightRules(null, node)}, aimed ? {aiAim:true, aiLevel:cpuLv} : {}));
    const sideOf = id=> id===1?'A':'B', stats = {};
    const P = {1: engine.newPlayer(1, deckCounts, myChar), 2: engine.newPlayer(2, node.deck||{}, enemyChar)};
    P[2].loopCards = []; applySkirmishSetup(P, node);
    engine.draw(P[1], 3, 'A', stats, null); engine.draw(P[2], 3, 'B', stats, null);
    let r = 1, over = false, lastSig = null, stalled = 0;
    for(; r<=DRAW_ROUND_CAP && !over; r++){
      engine.setSuddenDeath(r >= SUDDEN_DEATH_ROUND, r >= SUDDEN_DEATH_CASTLE_ROUND ? 2 : 1);
      [1,2].forEach(p=>{ P[p].playedThisTurn = false; P[p].discardUsedThisTurn = false; });
      if(r > 1) engine.roundStart(P, r, sideOf, stats, null);
      if(aimed) engine.setAiLevel(1); engine.aiTakeTurn(P, sideOf, 1, stats, null); if(aimed) engine.setAiLevel(cpuLv); engine.aiTakeTurn(P, sideOf, 2, stats, null);
      over = engine.resolveCombat(P, sideOf, stats, null, r%2===0 ? 1 : 2);
      if(over) break;
      const sig = boardSignature(P); stalled = (sig===lastSig && noActionsLeft(P)) ? stalled+1 : 0; lastSig = sig; if(stalled>=2 && r >= STALL_DRAW_FROM_ROUND) break;
      engine.draw(P[1], 1, 'A', stats, null); engine.draw(P[2], 1, 'B', stats, null);
    }
    const a = P[1].hq.hp<=0, b = P[2].hq.hp<=0;
    if(over && b && !a){ wins++; castleLeft += P[1].hq.hp/P[1].hq.maxHp; } else if(over && a && !b) losses++; else draws++;
    rounds += r;
  }
  return {wins, losses, draws, n, avgRounds: rounds/n, avgCastleLeft: wins ? castleLeft/wins : 0};
}
function simulateReferenceFight(mapId, node, games, opts){
  const ctx = referenceFightSetup(mapId, node, opts); let wins = 0, losses = 0, winRounds = 0, lost = 0;
  for(let g = 0; g < games; g++){ const r = playReferenceGame(ctx, g); if(r.win){ wins++; winRounds += r.rounds; lost += 1 - r.hpLeft; } else { if(r.loss) losses++; lost += 1; } }
  return {wins, losses, draws: games - wins - losses, n: games, win: wins / Math.max(1, games), avgRounds: wins ? winRounds / wins : null, hpLost: lost / Math.max(1, games),
    stage: ctx.ref.stage, deckMap: ctx.ref.deckMap, level: ctx.ref.level, deck: ctx.ref.deck, cpu: ctx.cpu, hp: ctx.sc.hp, shield: ctx.sc.shield, overridden: ctx.sc.overridden};
}
function skirmishCurveHTML(mapId, currentKey){
  const map = CONQUEST_MAPS.find(m=> m.id===mapId); if(!map) return '';
  const nodes = map.nodes.filter(n=> n.deck && n.kind!=='tutorial');
  const here = map.nodes.find(n=> n.key === currentKey) || nodes[0], ref = here ? referenceDeckFor(mapId, here) : null;
  const refTip = ref ? `Played by the reference deck for Map ${ref.mapNo} (${ref.stage === 'starter' ? 'the starter deck' : 'the Map ' + ref.deckMap + ' road deck'}, cards at Level ${ref.level}) against the CPU at its real level, ${SKIRMISH_CURVE_SIMS} games a fight.` : '';
  const L = roadCurveLine(ref ? ref.mapNo : mapNumberOf(mapId)), pc = x=> Math.round(x * 100);
  return `<div class="se-curve"><span class="se-curve-lbl" title="${escapeAttr(refTip)}">This map, new-player win rate:</span>${nodes.map(n=> skirmishCurveChipHTML(mapId, n, currentKey)).join('')}<button type="button" class="btn small ghost" id="seCurveRun">Check the whole map</button><small class="se-curve-key">road curve: ${pc(L.first)}% for the first fight down to ${pc(L.last)}% before the boss, the boss ${pc(L.bossLo)}–${pc(L.bossHi)}% · green on the curve (±8) · blue too easy · red too hard</small></div>`;
}
function artReviewEditorHTML(c){
  const r = artReviewOf(c);
  return `<div class="ce-art-review"><label class="ce-chk"><input type="checkbox" id="edArtRejectedChk" ${r ? 'checked' : ''}> 🚫 ${escapeHtml(TX('ui.ed-art-rejected'))}</label>
    <input type="text" id="edArtReason" maxlength="300" placeholder="${escapeAttr(TX('ui.ed-art-reason-ph'))}" aria-label="${escapeAttr(TX('ui.ed-art-reason'))}" value="${escapeAttr(r ? r.reason || '' : '')}" ${r ? '' : 'hidden'}>
    ${r && r.at ? `<small class="ce-art-review-at">${escapeHtml(TX('ui.ed-art-rejected-on', {date: new Date(r.at).toLocaleDateString()}))}</small>` : ''}</div>`;
}
function wireArtReviewEditor(){
  const chk = document.getElementById('edArtRejectedChk'), rs = document.getElementById('edArtReason'); if(!chk || !rs) return;
  const sync = ()=>{ if(!editingCard) return; rs.hidden = !chk.checked; const was = artReviewOf(editingCard); applyArtReview(editingCard, chk.checked, rs.value, was && was.at); };
  chk.addEventListener('change', ()=>{ sync(); if(chk.checked) rs.focus(); }); rs.addEventListener('input', sync);
}
function rejectedArtAdminHTML(){
  const defs = getCardDefs(), ids = artRejectedIds();
  const rows = ids.map(id=>{ const d = defs[id], r = artReviewOf(d), when = r.at ? new Date(r.at).toLocaleDateString() : '';
    return `<li class="ra-row" data-ra-id="${escapeAttr(id)}"><span class="ra-art">${cardTileHTML(d, {extraClass:'admin-manage-tile'})}</span>
      <span class="ra-text"><b class="ra-name">${escapeHtml(d.name || id)}</b>${when ? ` <small class="ra-when">${escapeHtml(when)}</small>` : ''}<span class="ra-comment">${escapeHtml(r.reason || TX('ui.ui10-ra-no-comment'))}</span>
      <button type="button" class="btn small ghost ra-open" data-ra-open="${escapeAttr(id)}">✏️ ${escapeHtml(TX('ui.ui10-ra-open'))}</button></span></li>`; }).join('');
  return `<div class="panel admin-subpanel rejected-art" id="adminRejectedArt"><h3>🚫 ${escapeHtml(TX('ui.ui10-ra-title'))} <small>(${ids.length})</small></h3><p class="panel-sub">${escapeHtml(TX('ui.ui10-ra-sub'))}</p>
    ${ids.length ? `<ul class="ra-list">${rows}</ul>` : `<p class="panel-sub">${escapeHtml(TX('ui.ed-art-filter-none'))}</p>`}</div>`;
}
function edOpenCardEditor(id, hideEl, after){
  if(!id || typeof openCardEditor !== 'function') return;
  if(hideEl) hideEl.hidden = true;
  cardEditorHooks = {closed: ()=>{ if(hideEl) hideEl.hidden = false; try{ invalidateCardDefs(); }catch(e){} if(after) after(); }};
  openCardEditor(id);
}
function edNodeKindChipHTML(node){
  const k = (node && node.kind) || 'skirmish', t = nodeTreatmentKind(node) || (baseKind(k) === 'skirmish' ? 'normal' : baseKind(k));
  return `<span class="ed-kind-chip ed-kind-${escapeAttr(t)}" title="${escapeAttr(TX('ui.ed-kind-label'))}">${escapeHtml(KIND_LABEL[k] || k)}</span>`;
}
function edPopupCount(ov, id, n){
  const sel = v=> (typeof CSS !== 'undefined' && CSS.escape) ? CSS.escape(v) : v;
  ov.querySelectorAll(`#dbpDeck [data-rm="${sel(id)}"]`).forEach(el=> edSetStackCount(el, n, '×' + n));
  ov.querySelectorAll(`#dbpPool [data-add="${sel(id)}"]`).forEach(el=> edSetStackCount(el, n ? Math.min(3, n + 1) : 1, n ? 'in deck ×' + n : ''));
}
function openSkirmishGallery(o){
  const defs = getCardDefs();
  const el = document.createElement('div');
  el.className = 'modal-overlay se-gallery-overlay';
  document.body.appendChild(el);
  let q = '', only = 'all';
  const pm = o.kind === 'deck' && o.pool ? {mapId: o.pool, note: ''} : null;
  const cf = Object.assign(cfDefaults(), {sort:'rarity', dir:'asc'}, (()=>{ try{ return uiSticky('sgTx'); }catch(e){ return {}; } })()), cfKeep = {};
  const RAR = ['starter','common','uncommon','rare','epic','legendary','unique'];
  const rarIdx = d=> { const i = RAR.indexOf(d.rarity||'common'); return i < 0 ? 1 : i; };
  const pool = o.kind === 'castle' ? [] : Object.values(defs).filter(d=> d && !d.test && !d.hallOfFame && !d.baseId && (o.kind !== 'leader' || !d.token))
    .sort((a,b)=> rarIdx(a) - rarIdx(b) || (a.cost||0) - (b.cost||0) || (a.name||'').localeCompare(b.name||''));
  const close = ()=>{ el.remove(); document.removeEventListener('keydown', onKey); o.onClose && o.onClose(); };
  const onKey = e=>{ if(e.key === 'Escape'){ e.stopPropagation(); close(); } };
  document.addEventListener('keydown', onKey);
  const title = o.kind === 'deck' ? `🃏 Deck · ${Object.values(o.counts).reduce((t,n)=> t+n, 0)} cards` : o.kind === 'leader' ? `👑 Choose leader ${o.slot + 1}` : '🏰 Choose a bramble';
  const render = ()=>{
    const ql = q.trim().toLowerCase();
    let body = '';
    if(o.kind === 'castle'){
      const plain = {id:'', name:'Plain bramble', icon:'🏰', rarity:'common', health:(CHARACTER_DEFS.castle||{health:30}).health, effects:{}};
      const list = [plain, ...Object.values(CHARACTER_DEFS).filter(c=> c.id !== 'castle' || o.current === 'castle')].filter(c=> !ql || (c.name||'').toLowerCase().includes(ql));
      body = list.map(c=> `<button type="button" class="sg-item${(o.current||'') === c.id ? ' is-picked' : ''}" data-pick="${escapeAttr(c.id)}" title="${escapeAttr(c.name)} (${c.health} HP)">${matchCastleTileHTML(c.id ? c : null, c.health, c.health, 'preview', '')}<span class="sg-name">${escapeHtml(c.name)} · ${c.health} HP</span></button>`).join('');
    } else {
      const pass = d=> (!ql || (d.name||'').toLowerCase().includes(ql)) && (only !== 'in' || (o.counts && o.counts[d.id])) && cfMatch(d, cf);
      const by = cfSortFn(cf.sort, cf.dir, defs);
      const item = d=>{
        const n = o.kind === 'deck' ? (o.counts[d.id]||0) : 0;
        const picked = o.kind === 'leader' && (o.current||[]).includes(d.id);
        return `<div class="sg-item${n ? ' is-in' : ''}${picked ? ' is-picked' : ''}" data-pick="${escapeAttr(d.id)}" role="button" tabindex="0" title="${escapeAttr(d.name)}">${cardTileHTML(d, {inPlay:true})}${n ? `<span class="sg-count">×${n}</span><button type="button" class="sg-minus" data-minus="${escapeAttr(d.id)}" aria-label="Remove one ${escapeAttr(d.name)}">−</button>` : ''}${picked ? '<span class="sg-count">👑</span>' : ''}</div>`;
      };
      if(pm){
        body = mpPoolGroupsHTML(pm.mapId, pass, (a, b)=> by(a, b), id=> item(defs[id])) || mpPoolEmptyHTML(pm.mapId);
      } else {
        let list = pool.filter(pass);
        list = list.slice().sort((a, b)=> by(a.id, b.id));
        body = list.map(item).join('') || '<p class="panel-sub">No cards match.</p>';
      }
    }
    el.innerHTML = `<div class="modal se-gallery" role="dialog" aria-label="${escapeAttr(title)}">
      <div class="modal-head-row"><h2>${escapeHtml(title)}</h2><button type="button" class="modal-close-btn" data-sg-close aria-label="Close">✕</button></div>
      <div class="sg-tools"><input data-text-filter autocomplete="off" type="text" class="sg-search" placeholder="Search by name…" value="${escapeAttr(q)}">
        ${o.kind === 'deck' ? `<div class="sg-seg" role="tablist"><button type="button" data-only="all" class="${only==='all'?'on':''}">All cards</button><button type="button" data-only="in" class="${only==='in'?'on':''}">In this deck</button></div>` : ''}
        ${pm ? `<button type="button" class="btn small" data-mp-any>${escapeHtml(TX('ui.mp-load-any'))}</button>` : ''}
        ${o.kind === 'deck' ? '<button type="button" class="btn primary small" data-sg-close>Done</button>' : ''}
        ${o.kind !== 'castle' ? cfBarHTML(cf, 'sg', defs) : ''}</div>
      <p class="panel-sub sg-hint">${o.kind === 'deck' ? 'Tap a card to add a copy; − removes one.' : o.kind === 'leader' ? 'Tap a card to make it this leader.' : 'Tap a bramble to use it.'}${pm && pm.note ? ' ' + escapeHtml(pm.note) : ''}</p>
      <div class="sg-grid${o.kind === 'castle' ? ' is-castles' : ''}${pm ? ' is-pooled' : ''}">${body}</div>
    </div>`;
    el.querySelectorAll('[data-sg-close]').forEach(b=> b.onclick = close);
    el.onclick = e=>{ if(e.target === el) close(); };
    const s = el.querySelector('.sg-search');
    s.oninput = ()=>{ q = s.value; const pos = s.selectionStart; render(); const s2 = el.querySelector('.sg-search'); s2.focus(); s2.setSelectionRange(pos, pos); };
    el.querySelectorAll('[data-only]').forEach(b=> b.onclick = ()=>{ only = b.dataset.only; render(); });
    if(o.kind !== 'castle') cfWire(el, cf, 'sg', ()=>{ try{ uiStickySave('sgTx', cf); }catch(e){} render(); }, cfKeep);
    el.querySelectorAll('[data-minus]').forEach(b=> b.onclick = e=>{ e.stopPropagation(); o.minus(b.dataset.minus); render(); });
    { const any = el.querySelector('[data-mp-any]'); if(any) any.onclick = ()=> openMapLoadAny({mapId: pm.mapId,
        onPick: id=>{ const before = o.counts[id] || 0; o.pick(id); return (o.counts[id] || 0) > before; },
        onDone: (id, added)=>{ pm.note = added ? TX('ui.mp-added-special', {name: (defs[id] || {}).name || id, map: (mpMapById(pm.mapId) || {name: pm.mapId}).name}) : ''; render(); }}); }
    { const op = el.querySelector('[data-mp-open]'); if(op) op.onclick = ()=> openMapCardsEditor(pm.mapId, {onClose: render}); }
    el.querySelectorAll('[data-pick]').forEach(b=>{
      const go = ()=>{ const id = b.dataset.pick; o.pick(id);
        if(o.kind === 'deck') render(); else close(); };
      b.addEventListener('click', go);
      b.addEventListener('keydown', e=>{ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); go(); } });
    });
  };
  render();
  setTimeout(()=>{ const s = el.querySelector('.sg-search'); if(s && !matchMedia('(pointer:coarse)').matches) s.focus(); }, 30);
}
function dbpAdvanceSortFn(){
  const defs = getCardDefs(), key = {}, k = id=> key[id] != null ? key[id] : (key[id] = (()=>{ try{ return advancementKey(defs[id]); }catch(e){ return '9'; } })());
  return (a, b)=>{ const A = defs[a], B = defs[b]; if(!A || !B) return 0; const ka = k(a), kb = k(b);
    return (ka < kb ? -1 : ka > kb ? 1 : 0) || (A.cost||0) - (B.cost||0) || (A.name||'').localeCompare(B.name||''); };
}
function openDeckBuilderPopup(o){
  const counts = o.counts; let q = '', rarityCap = !o.unlimited;
  const pm = o.pool ? {mapId: o.pool} : null;
  const cf = Object.assign(cfDefaults(), (()=>{ try{ return uiSticky('dbpTx'); }catch(e){ return {}; } })());
  try{ const v = localStorage.getItem('bramblewood_dbp_sort_v1'); if(v === 'advance' || CF_SORTS.some(x=> x[0] === v)) cf.sort = v; }catch(e){}
  const sortBy = ()=>{ if(cf.sort !== 'advance') return cfSortFn(cf.sort, cf.dir, getCardDefs()); const f = dbpAdvanceSortFn(); return cf.dir === 'desc' ? (a, b)=> f(b, a) : f; };
  const ov = document.createElement('div'); ov.className = 'modal-overlay deck-popup-overlay'; document.body.appendChild(ov);
  const all = ()=>{ const defs = getCardDefs(); return Object.keys(defs).filter(id=> defs[id] && !defs[id].test && id !== HERO_ID && (!q || defs[id].name.toLowerCase().includes(q)) && cfMatch(defs[id], cf)).sort(sortBy()); };
  const total = ()=> Object.values(counts).reduce((a,b)=> a + (b||0), 0);
  const deckHTML = ()=>{ const defs = getCardDefs(); const ids = Object.keys(counts).filter(id=> counts[id] > 0 && defs[id]).sort(sortBy());
    return ids.length ? ids.map(id=> `<button type="button" class="dbp-stack${pm && !mapPoolHas(pm.mapId, id) ? ' is-offpool' : ''}" data-rm="${escapeAttr(id)}" data-defid="${escapeAttr(id)}" title="${escapeAttr(defs[id].name)}: click to add one, Shift+click to take one out">${stackHTML(cardTileHTML(defs[id], {inPlay:true, size:'compact'  }), counts[id], '×' + counts[id])}</button>`).join('') : '<p class="panel-sub">Empty. Click cards below to add them.</p>'; };
  const poolItem = id=> { const defs = getCardDefs(); return `<button type="button" class="dbp-stack" data-add="${escapeAttr(id)}" data-defid="${escapeAttr(id)}">${stackHTML(cardTileHTML(defs[id], {inPlay:true, size:'full'  }), (counts[id]||0) ? Math.min(3, counts[id] + 1) : 1, counts[id] ? 'in deck ×' + counts[id] : '')}</button>`; };
  const poolHTML = ()=>{
    if(pm){
      const ql = q.trim().toLowerCase();
      return mpPoolGroupsHTML(pm.mapId, (d, id)=> !d.test && id !== HERO_ID && (!ql || d.name.toLowerCase().includes(ql)) && cfMatch(d, cf), sortBy(), poolItem) || mpPoolEmptyHTML(pm.mapId);
    }
    return all().slice(0, 400).map(poolItem).join('');
  };
  const warnHTML = ()=> pm ? mpWarnHTML(pm.mapId, counts) : '';
  ov.innerHTML = `<div class="modal deck-popup" role="dialog" aria-label="${escapeAttr(o.title||'Deck')}">
    <div class="modal-head-row"><h2>🃏 ${escapeHtml(o.title||'Deck')} · <span id="dbpTotal">${total()}</span> cards</h2><button type="button" class="btn small primary dbp-done" data-close>✓ Done</button><button class="modal-close-btn" data-close aria-label="Close">✕</button></div>
    <div class="dbp-deck" id="dbpDeck">${deckHTML()}</div>
    <div id="dbpWarn">${warnHTML()}</div>
    <div class="dbp-tools"><input data-text-filter autocomplete="off" type="search" id="dbpSearch" placeholder="Search a card…" aria-label="Search cards">${pm ? `<button type="button" class="btn small" id="dbpAny">${escapeHtml(TX('ui.mp-load-any'))}</button>` : ''}${cfBarHTML(cf, 'dbp', null, [['advance', ()=> TX('ui.u4-sort-advance')]])}</div>
    ${pm ? '<p class="panel-sub mp-note" id="dbpNote" hidden></p>' : ''}
    <div class="dbp-pool${pm ? ' is-pooled' : ''}" id="dbpPool">${poolHTML()}</div>
  </div>`;
  const refresh = (which)=>{ const dk = ov.querySelector('#dbpDeck'), pl = ov.querySelector('#dbpPool'), st = pl.scrollTop;
    if(which !== 'pool') dk.innerHTML = deckHTML(); if(which !== 'deck'){ pl.innerHTML = poolHTML(); pl.scrollTop = st; } ov.querySelector('#dbpTotal').textContent = total(); warnRefresh(); };
  const warnRefresh = ()=>{ const w = ov.querySelector('#dbpWarn'); if(w && pm) w.innerHTML = warnHTML(); };
  const note = text=>{ const n = ov.querySelector('#dbpNote'); if(n){ n.textContent = text || ''; n.hidden = !text; } };
  const mapName = ()=> { const m = mpMapById(pm.mapId); return m ? m.name : pm.mapId; };
  const close = ()=>{ ov.remove(); document.removeEventListener('keydown', onKey); o.onClose && o.onClose(); };
  const onKey = e=>{ if(e.key === 'Escape') close(); }; document.addEventListener('keydown', onKey);
  const quick = (id, before)=>{ const n = counts[id] || 0; if((before > 0) !== (n > 0)){ const dk = ov.querySelector('#dbpDeck'); dk.innerHTML = deckHTML(); warnRefresh(); }
    edPopupCount(ov, id, n); ov.querySelector('#dbpTotal').textContent = total(); };
  const rankStop = (el, id)=>{ const rb = deckRankBlockFor(counts, id, getCardDefs(), typeof o.leaders === 'function' ? o.leaders() : o.leaders); if(!rb) return false; denyShake(el); floatText(el, deckRankLimitText(rb), 'debuff'); return true; };
  const addCopy = (el, id)=>{ if(rarityCap && editionCapReached(counts, id, getCardDefs())){ denyShake(el); return false; } if(rankStop(el, id)) return false;
    const before = counts[id] || 0; counts[id] = before + 1; o.onChange && o.onChange(); try{ SoundKit.pickup(); }catch(_){} quick(id, before); return true; };
  ov.addEventListener('click', e=>{
    if(e.target === ov || e.target.closest('[data-close]')) return close();
    const a = e.target.closest('[data-add]'), r = e.target.closest('[data-rm]');
    if(pm){
      const sp = e.target.closest('[data-mp-special]'), all2 = e.target.closest('[data-mp-special-all]');
      if(sp || all2){ mpAddOffPool(pm.mapId, counts, sp ? sp.dataset.mpSpecial : null); refresh(); note(TX('ui.mp-added-special-n', {map: mapName()})); return; }
      if(e.target.closest('[data-mp-open]')){ openMapCardsEditor(pm.mapId, {onClose: ()=>{ refresh(); }}); return; }
      if(e.target.closest('#dbpAny')){ openMapLoadAny({mapId: pm.mapId, onPick: (id, el)=> addCopy(el, id),
        onDone: (id, added)=>{ note(added ? TX('ui.mp-added-special', {name: (getCardDefs()[id] || {}).name || id, map: mapName()}) : ''); refresh(); }}); return; }
    }
    if(a){ addCopy(a, a.dataset.add); }
    else if(r && !e.shiftKey){ addCopy(r, r.dataset.rm); }
    else if(r){ const id = r.dataset.rm, before = counts[id]||0; if(--counts[id] <= 0) delete counts[id]; o.onChange && o.onChange(); try{ SoundKit.cardFlip && SoundKit.cardFlip(); }catch(_){} quick(id, before); }
  });
  ov.querySelector('#dbpSearch').addEventListener('input', e=>{ q = e.target.value.trim().toLowerCase(); refresh('pool'); });
  cfWire(ov, cf, 'dbp', ()=>{ try{ uiStickySave('dbpTx', cf); localStorage.setItem('bramblewood_dbp_sort_v1', cf.sort); }catch(e){} refresh(); });
  setTimeout(()=> ov.querySelector('#dbpSearch').focus(), 30);
}
function mpStatusText(){ return !mpStatus ? '' : mpStatus.ok ? '☁️ ' + TX('ui.mp-saved-cloud') : '💾 ' + TX('ui.mp-saved-local'); }
function mapPoolTierOf(mapId, id){ const t = mapPoolTiers(mapId).find(x=> x.ids.includes(id)); return t ? t.key : ''; }
function mapPoolHas(mapId, id){ return !!mapPoolTierOf(mapId, id); }
function mpMutate(mapId, fn){
  const top = mpTopOf(mapId), ent = mpEntry(top);
  fn(ent); mapPoolEdits[top] = {pool: mpClean(ent), localAt: Date.now()};
  persistMapPools(); mpScheduleSave(top); mpChanged();
}
function mpDrop(ent, id, tier){
  if(!tier || tier === 'cards') ent.cards = ent.cards.filter(x=> x !== id);
  if(!tier || tier === 'special') ent.special = ent.special.filter(x=> x !== id);
  Object.keys(ent.submaps).forEach(k=>{ if(!tier || tier === 'sub:' + k) ent.submaps[k] = ent.submaps[k].filter(x=> x !== id); });
}
function mapPoolAdd(mapId, tier, id){
  mpMutate(mapId, ent=>{
    if(tier === 'special'){ if(!ent.special.includes(id)) ent.special.push(id); return; }
    if(tier === 'cards'){ if(!ent.cards.includes(id)) ent.cards.push(id); return; }
    const k = String(tier).replace(/^sub:/, ''), l = (ent.submaps[k] = ent.submaps[k] || []); if(!l.includes(id)) l.push(id);
  });
}
function mapPoolRemove(mapId, id, tier){ mpMutate(mapId, ent=> mpDrop(ent, id, tier || null)); }
function mapPoolMove(mapId, id, to, from){ if(!to || to === 'special') return;
  mpMutate(mapId, ent=>{ if(from && from !== 'special') mpDrop(ent, id, from); else if(!from) mpDrop(ent, id, null);
    if(to === 'cards'){ if(!ent.cards.includes(id)) ent.cards.push(id); } else { const k = String(to).replace(/^sub:/, ''), l = (ent.submaps[k] = ent.submaps[k] || []); if(!l.includes(id)) l.push(id); } }); }
function mapPoolReset(mapId){ const top = mpTopOf(mapId); delete mapPoolEdits[top]; persistMapPools(); mpScheduleSave(top); mpChanged(); }
function mpScheduleSave(top){ clearTimeout(mpTimers[top]); mpTimers[top] = setTimeout(()=> publishMapPools(top), 700); }
function mpUsage(mapId){
  const subs = new Set(CONQUEST_MAPS.filter(m=> m.sub && m.parent === mapId).map(m=> m.id)), u = {};
  CONQUEST_MAPS.forEach(m=>{
    const slot = m.id === mapId ? 0 : subs.has(m.id) ? 1 : 2;
    (m.nodes || []).forEach(n=>{
      if(!n || n.kind === 'tutorial') return;
      const add = d=> Object.keys(d || {}).forEach(id=>{ const k = Number(d[id]) || 0; if(k > 0) (u[id] = u[id] || [0, 0, 0])[slot] += k; });
      add(n.deck); ((n.dungeon && n.dungeon.waveDecks) || []).forEach(add);
    });
  });
  return u;
}
function mpUsedHTML(v){
  v = v || [0, 0, 0];
  return `<span class="mp-used" title="${escapeAttr(TX('ui.mp-used-tip', {a: v[0], b: v[1], c: v[2]}))}">${v.map(n=> `<i class="${n ? '' : 'is-zero'}">${n}</i>`).join('<s>·</s>')}</span>`;
}
function mpMainList(){ return CONQUEST_MAPS.filter(m=> !m.reserved && !m.sub); }
function mpCatalogIds(){ const defs = getCardDefs(); return Object.keys(defs).filter(id=>{ const d = defs[id]; return d && !d.test && !d.hallOfFame && !d.baseId && id !== HERO_ID; }); }
function mpPoolGroupsHTML(mapId, pass, by, item){
  const defs = getCardDefs(), seen = new Set(); let html = '';
  mapPoolTiers(mapId).forEach(t=>{
    const ids = t.ids.filter(id=> defs[id] && !seen.has(id) && pass(defs[id], id)); ids.forEach(id=> seen.add(id)); if(!ids.length) return;
    html += `<h4 class="mp-tier-h">${escapeHtml(t.label)} <small>${ids.length}</small></h4>` + ids.sort(by).map(item).join('');
  });
  return html;
}
function mpPoolEmptyHTML(mapId){
  return mapPoolIds(mapId).length ? `<p class="panel-sub mp-empty">${escapeHtml(TX('ui.mp-none-match'))}</p>`
    : `<div class="mp-empty"><p class="panel-sub">${escapeHtml(TX('ui.mp-pool-empty'))}</p><button type="button" class="btn small" data-mp-open>🃏 ${escapeHtml(TX('ui.mp-open'))}</button></div>`;
}
function mpOffPoolIds(mapId, deck){ return Object.keys(deck || {}).filter(id=> (deck[id] | 0) > 0 && getCardDefs()[id] && !mapPoolHas(mapId, id)); }
function mpWarnHTML(mapId, deck){
  const off = mpOffPoolIds(mapId, deck), defs = getCardDefs(); if(!off.length) return '';
  return `<div class="mp-warn" role="status"><span class="mp-warn-h">⚠ ${escapeHtml(TX('ui.mp-offpool'))}</span>`
    + off.map(id=> `<span class="mp-chip" title="${escapeAttr(TX('ui.mp-offpool'))}">${escapeHtml(defs[id].name)}<button type="button" data-mp-special="${escapeAttr(id)}">${escapeHtml(TX('ui.mp-add-special'))}</button></span>`).join('')
    + (off.length > 1 ? `<button type="button" class="btn small ghost" data-mp-special-all>${escapeHtml(TX('ui.mp-add-all-special'))}</button>` : '') + '</div>';
}
function mpAddOffPool(mapId, deck, id){ (id ? [id] : mpOffPoolIds(mapId, deck)).forEach(x=> mapPoolAdd(mapId, 'special', x)); }
function mpOpenDetail(id){
  openCardDetail(id);
  const ov = document.getElementById('cardDetailOverlay'); if(!ov) return;
  ov.classList.add('mp-over');
  const mo = new MutationObserver(()=>{ if(ov.hidden){ ov.classList.remove('mp-over'); mo.disconnect(); } }); mo.observe(ov, {attributes: true, attributeFilter: ['hidden']});
}
function mpSummaryHTML(ids, defs){
  const rc = {}, lum = [0, 0, 0, 0, 0, 0], wt = [0, 0, 0, 0];
  ids.forEach(id=>{ const d = defs[id]; const r = d.rarity || 'common'; rc[r] = (rc[r] || 0) + 1; lum[Math.min(5, Math.max(0, d.cost | 0))]++; wt[Math.min(3, Math.max(0, d.wait | 0))]++; });
  const rar = RARITY_DEFS.filter(r=> rc[r.key]).map(r=> `<span class="mc-chip" style="--rc:${r.color}"><i></i>${escapeHtml(r.label)} <b>${rc[r.key]}</b></span>`).join('')
    + Object.keys(rc).filter(k=> !RARITY_DEFS.some(r=> r.key === k)).map(k=> `<span class="mc-chip"><i></i>${escapeHtml(k)} <b>${rc[k]}</b></span>`).join('');
  const hist = (title, arr, lab)=>{ const mx = Math.max(1, ...arr); return `<div class="mc-hist"><b>${escapeHtml(title)}</b><div class="mc-bars">${arr.map((n, i)=> `<span class="${n ? '' : 'is-zero'}" title="${escapeAttr(lab[i] + ': ' + n)}"><em>${n}</em><u style="--h:${Math.round(n / mx * 100)}%"></u><small>${lab[i]}</small></span>`).join('')}</div></div>`; };
  return `<div class="mc-sum"><div class="mc-sum-row"><b>${escapeHtml(TX('ui.mp-summary', {n: ids.length}))}</b>${rar}</div>`
    + `<div class="mc-sum-row">${hist('🪵 ' + TX('ui.mp-lumber'), lum, ['0', '1', '2', '3', '4', '5+'])}${hist('⏳ ' + TX('ui.mp-wait'), wt, ['0', '1', '2', '3+'])}</div></div>`;
}
function openMapCardsEditor(mapId0, o){
  o = o || {};
  const old = document.getElementById('mapCardsOverlay'); if(old) old.remove();
  const maps = mpMainList(); if(!maps.length) return;
  let mapId = mpTopOf(mapId0), focusSub = mpIsSub(mapId0) ? mapId0 : null;
  if(!maps.some(m=> m.id === mapId)) mapId = maps[0].id;
  const ui = Object.assign({density: 'large', target: 'cards', sort: 'cost', shown: 48}, (()=>{ try{ return JSON.parse(localStorage.getItem(MC_UI_KEY) || '{}') || {}; }catch(e){ return {}; } })());
  ui.shown = 48;
  const saveUi = ()=>{ try{ localStorage.setItem(MC_UI_KEY, JSON.stringify({density: ui.density, target: ui.target, sort: ui.sort})); }catch(e){} };
  const cf = Object.assign(cfDefaults(), (()=>{ try{ return uiSticky('mcTx'); }catch(e){ return {}; } })()), cfKeep = {};
  let q = '', usage = mpUsage(mapId), resetArmed = 0;
  const sections = ()=> mapPoolSections(mapId);
  const targets = ()=> sections().filter(t=> t.key !== 'special');
  const fixTarget = ()=>{ if(focusSub && targets().some(t=> t.key === 'sub:' + focusSub)) ui.target = 'sub:' + focusSub; if(!targets().some(t=> t.key === ui.target)) ui.target = 'cards'; };
  fixTarget();
  const ov = document.createElement('div'); ov.id = 'mapCardsOverlay'; ov.className = 'modal-overlay mc-overlay'; document.body.appendChild(ov);
  const $ = sel=> ov.querySelector(sel);
  const mapLabel = m=> (m.icon || '') + ' ' + m.name;
  ov.innerHTML = `<div class="modal mc-modal" role="dialog" aria-label="${escapeAttr(TX('ui.mp-title'))}" data-density="${ui.density}" data-view="pool">
    <div class="modal-head-row"><h2>🃏 ${escapeHtml(TX('ui.mp-title'))}</h2><span class="mc-status" id="mcStatus">${escapeHtml(mpStatusText())}</span><button type="button" class="modal-close-btn" data-mc-close aria-label="Close">✕</button></div>
    <div class="mc-top">
      <select id="mcMap" aria-label="${escapeAttr(TX('ui.mp-map'))}">${maps.map(m=> `<option value="${escapeAttr(m.id)}" ${m.id === mapId ? 'selected' : ''}>${escapeHtml(mapLabel(m))}</option>`).join('')}</select>
      <div class="mc-seg" role="group" aria-label="${escapeAttr(TX('ui.mp-size'))}">${['large', 'medium'].map(k=> `<button type="button" data-mc-density="${k}" class="${ui.density === k ? 'on' : ''}">${escapeHtml(TX('ui.mp-size-' + k))}</button>`).join('')}</div>
      <select id="mcPoolSort" aria-label="${escapeAttr(TX('ui.tx-sort'))}">${cfSortOptionsHTML(ui.sort)}</select>
      <button type="button" class="btn small ghost" id="mcReset"></button>
    </div>
    <div class="mc-tabs" role="tablist"><button type="button" data-mc-view="pool" class="on">${escapeHtml(TX('ui.mp-pane-pool'))}</button><button type="button" data-mc-view="add">${escapeHtml(TX('ui.mp-add'))}</button></div>
    <div class="mc-body">
      <section class="mc-pane" id="mcPool" aria-label="${escapeAttr(TX('ui.mp-pane-pool'))}"></section>
      <section class="mc-pane mc-add-pane" id="mcAdd" aria-label="${escapeAttr(TX('ui.mp-add'))}">
        <div class="mc-add-head"><h3>➕ ${escapeHtml(TX('ui.mp-add'))}</h3>
          <div class="mc-seg" id="mcTarget" role="group" aria-label="${escapeAttr(TX('ui.mp-add-to'))}"></div></div>
        <div class="mc-add-tools"><input data-text-filter autocomplete="off" type="search" id="mcSearch" placeholder="${escapeAttr(TX('ui.mp-search'))}" aria-label="${escapeAttr(TX('ui.mp-search'))}">
          ${cfBarHTML(cf, 'mc', null, [['used', ()=> TX('ui.mp-sort-used')]])}</div>
        <div class="mc-res" id="mcRes"></div>
      </section>
    </div>
  </div>`;
  const modal = $('.mc-modal');
  const sortFn = (key, dir)=>{ const defs = getCardDefs();
    if(key === 'used'){ const sg = dir === 'asc' ? 1 : -1; return (a, b)=> sg * (((usage[a] || [0, 0, 0])[2]) - ((usage[b] || [0, 0, 0])[2])) || (defs[a].name || '').localeCompare(defs[b].name || ''); }
    return cfSortFn(key, dir, defs); };
  const renderTarget = ()=>{ fixTarget(); const t = targets(), box = $('#mcTarget'); box.hidden = t.length < 2;
    box.innerHTML = t.map(x=> `<button type="button" data-mc-target="${escapeAttr(x.key)}" class="${ui.target === x.key ? 'on' : ''}">${escapeHtml(x.label)}</button>`).join(''); };
  const renderReset = ()=>{ const b = $('#mcReset'), has = !!mapPoolEdits[mapId]; b.disabled = !has; b.textContent = '↺ ' + (resetArmed ? TX('ui.mp-reset-confirm') : TX('ui.mp-reset')); b.classList.toggle('danger', !!resetArmed); };
  const moveSel = (id, t)=>{ const dest = targets().filter(x=> x.key !== t.key); if(t.key === 'special' || !dest.length) return '';
    return `<select class="mc-move" data-mc-moveto="${escapeAttr(id)}" data-from="${escapeAttr(t.key)}" title="${escapeAttr(TX('ui.mp-move-to'))}" aria-label="${escapeAttr(TX('ui.mp-move-to'))}"><option value="">⇄</option>${dest.map(x=> `<option value="${escapeAttr(x.key)}">${escapeHtml(x.label)}</option>`).join('')}</select>`; };
  const cardCell = (id, t)=>{ const defs = getCardDefs();
    return `<div class="mc-card" data-id="${escapeAttr(id)}"><button type="button" class="mc-face" data-mc-detail="${escapeAttr(id)}" title="${escapeAttr(defs[id].name)}">${cardTileHTML(defs[id], {inPlay: true})}</button>
      <div class="mc-bar">${mpUsedHTML(usage[id])}<span class="mc-acts">${moveSel(id, t)}<button type="button" data-mc-remove="${escapeAttr(id)}" data-from="${escapeAttr(t.key)}" title="${escapeAttr(TX('ui.mp-remove'))}" aria-label="${escapeAttr(TX('ui.mp-remove'))}">✕</button></span></div></div>`; };
  const renderPool = ()=>{
    const defs = getCardDefs(), secs = sections(), by = sortFn(ui.sort, 'asc'), eff = [...new Set(secs.flatMap(t=> t.ids))].filter(id=> defs[id]);
    const sec = t=>{ const ids = t.ids.filter(id=> defs[id]).sort(by), grid = ids.length ? `<div class="mc-grid">${ids.map(id=> cardCell(id, t)).join('')}</div>` : `<p class="panel-sub mc-none">${escapeHtml(TX('ui.mp-empty'))}</p>`;
      const tip = t.key === 'special' ? `<small class="mc-tip">${escapeHtml(TX('ui.mp-special-tip'))}</small>` : '';
      return `<section class="mc-tier" data-tier="${escapeAttr(t.key)}"><div class="mc-tier-h"><h3>${escapeHtml(t.label)} <span class="mc-n">${ids.length}</span></h3>${tip}</div>${grid}</section>`; };
    const pane = $('#mcPool'), st = pane.scrollTop;
    pane.innerHTML = mpSummaryHTML(eff, defs) + secs.map(sec).join('');
    pane.scrollTop = st;
  };
  const renderRes = ()=>{
    const defs = getCardDefs(), ql = q.trim().toLowerCase(), by = sortFn(cf.sort, cf.dir);
    const list = mpCatalogIds().filter(id=> (!ql || defs[id].name.toLowerCase().includes(ql) || (defs[id].animal || '').toLowerCase().includes(ql)) && cfMatch(defs[id], cf)).sort(by);
    const res = $('#mcRes');
    res.innerHTML = list.length ? `<div class="mc-grid">${list.slice(0, ui.shown).map(id=>
      `<div class="mc-card mc-res-item" data-id="${escapeAttr(id)}"><button type="button" class="mc-face" data-mc-add="${escapeAttr(id)}" title="${escapeAttr(defs[id].name)}">${cardTileHTML(defs[id], {inPlay: true})}</button>
        <div class="mc-bar">${mpUsedHTML(usage[id])}<span class="mc-in" data-mc-in></span><button type="button" class="mc-info" data-mc-detail="${escapeAttr(id)}" title="${escapeAttr(TX('ui.mp-details'))}" aria-label="${escapeAttr(TX('ui.mp-details'))}">🔍</button></div></div>`).join('')}</div>`
      + (list.length > ui.shown ? `<button type="button" class="btn small mc-more" data-mc-more>${escapeHtml(TX('ui.mp-show-more'))} (${list.length - ui.shown})</button>` : '') : `<p class="panel-sub">${escapeHtml(TX('ui.mp-none-match'))}</p>`;
    mark();
  };
  const mark = ()=>{ const secs = sections();
    ov.querySelectorAll('.mc-res-item').forEach(el=>{ const t = secs.find(x=> x.ids.includes(el.dataset.id)), c = el.querySelector('[data-mc-in]');
      el.classList.toggle('is-in', !!t); if(c) c.textContent = t ? '✓ ' + t.label : ''; }); };
  const renderStatus = ()=>{ const s = $('#mcStatus'); if(s) s.textContent = mpStatusText(); };
  const changed = kind=>{ if(!ov.isConnected) return; if(kind === 'status') return renderStatus(); renderPool(); mark(); renderTarget(); renderReset(); renderStatus(); };
  mpListeners.add(changed);
  const close = ()=>{ mpListeners.delete(changed); document.removeEventListener('keydown', onKey, true); ov.remove(); o.onClose && o.onClose(); };
  const onKey = e=>{ if(e.key !== 'Escape') return; const d = document.getElementById('cardDetailOverlay'); if(d && !d.hidden) return; e.stopPropagation(); close(); };
  document.addEventListener('keydown', onKey, true);
  ov.addEventListener('click', e=>{
    const t = e.target; if(t === ov || t.closest('[data-mc-close]')) return close();
    let b;
    if((b = t.closest('[data-mc-detail]'))) return mpOpenDetail(b.dataset.mcDetail);
    if((b = t.closest('[data-mc-add]'))){ const id = b.dataset.mcAdd, tg = sections().find(x=> x.key === ui.target); if(!(tg && tg.ids.includes(id))) mapPoolAdd(mapId, ui.target, id); return; }
    if((b = t.closest('[data-mc-remove]'))) return mapPoolRemove(mapId, b.dataset.mcRemove, b.dataset.from);
    if((b = t.closest('[data-mc-density]'))){ ui.density = b.dataset.mcDensity; modal.dataset.density = ui.density; ov.querySelectorAll('[data-mc-density]').forEach(x=> x.classList.toggle('on', x === b)); return saveUi(); }
    if((b = t.closest('[data-mc-target]'))){ ui.target = b.dataset.mcTarget; focusSub = null; renderTarget(); return saveUi(); }
    if((b = t.closest('[data-mc-view]'))){ modal.dataset.view = b.dataset.mcView; ov.querySelectorAll('[data-mc-view]').forEach(x=> x.classList.toggle('on', x === b)); return; }
    if(t.closest('[data-mc-more]')){ ui.shown += 48; const r = $('#mcAdd'), st = r.scrollTop; renderRes(); r.scrollTop = st; return; }
    if(t.closest('#mcReset')){ if(!resetArmed){ resetArmed = 1; renderReset(); setTimeout(()=>{ resetArmed = 0; if(ov.isConnected) renderReset(); }, 3000); return; } resetArmed = 0; return mapPoolReset(mapId); }
  });
  ov.addEventListener('change', e=>{ const sel = e.target.closest && e.target.closest('[data-mc-moveto]'); if(sel && sel.value) mapPoolMove(mapId, sel.dataset.mcMoveto, sel.value, sel.dataset.from); });
  $('#mcMap').addEventListener('change', e=>{ mapId = e.target.value; focusSub = null; ui.target = 'cards'; usage = mpUsage(mapId); resetArmed = 0; ui.shown = 48; renderPool(); renderTarget(); renderReset(); renderRes(); $('#mcPool').scrollTop = 0; });
  $('#mcPoolSort').addEventListener('change', e=>{ ui.sort = e.target.value; saveUi(); renderPool(); });
  $('#mcSearch').addEventListener('input', e=>{ q = e.target.value; ui.shown = 48; clearTimeout(ov._t); ov._t = setTimeout(renderRes, 120); });
  cfWire(ov, cf, 'mc', ()=>{ try{ uiStickySave('mcTx', cf); }catch(e){} ui.shown = 48; renderRes(); }, cfKeep);
  renderPool(); renderTarget(); renderReset(); renderRes();
  if(focusSub){ const el = $('[data-tier="sub:' + focusSub + '"]'); if(el) setTimeout(()=>{ try{ el.scrollIntoView({block: 'start'}); }catch(e){} }, 30); }
}
function openMapLoadAny(o){
  const old = document.getElementById('mpAnyOverlay'); if(old) old.remove();
  const mp = mpMapById(o.mapId), mapName = mp ? mp.name : o.mapId, defs = getCardDefs();
  const cf = Object.assign(cfDefaults(), (()=>{ try{ return uiSticky('laTx'); }catch(e){ return {}; } })()), cfKeep = {};
  let q = '', shown = 48;
  const ov = document.createElement('div'); ov.id = 'mpAnyOverlay'; ov.className = 'modal-overlay mc-overlay mp-any-overlay'; document.body.appendChild(ov);
  ov.innerHTML = `<div class="modal mc-modal mp-any-modal" role="dialog" aria-label="${escapeAttr(TX('ui.mp-any-title'))}" data-density="large" data-view="add">
    <div class="modal-head-row"><h2>🃏 ${escapeHtml(TX('ui.mp-any-title'))}</h2><button type="button" class="modal-close-btn" data-la-close aria-label="Close">✕</button></div>
    <p class="panel-sub mp-note">${escapeHtml(TX('ui.mp-loading-any', {map: mapName}))}</p>
    <div class="mc-add-tools"><input data-text-filter autocomplete="off" type="search" id="laSearch" placeholder="${escapeAttr(TX('ui.mp-search'))}" aria-label="${escapeAttr(TX('ui.mp-search'))}">${cfBarHTML(cf, 'la', null)}</div>
    <div class="mc-pane mp-any-res" id="laRes"></div></div>`;
  const $ = sel=> ov.querySelector(sel);
  const renderRes = ()=>{
    const ql = q.trim().toLowerCase(), by = cfSortFn(cf.sort, cf.dir, defs);
    const list = mpCatalogIds().filter(id=> (!ql || defs[id].name.toLowerCase().includes(ql) || (defs[id].animal || '').toLowerCase().includes(ql)) && cfMatch(defs[id], cf)).sort(by);
    const tiers = mapPoolTiers(o.mapId), res = $('#laRes'), st = res.scrollTop;
    res.innerHTML = list.length ? `<div class="mc-grid">${list.slice(0, shown).map(id=> { const t = tiers.find(x=> x.ids.includes(id));
      return `<div class="mc-card mc-res-item${t ? ' is-pooled' : ''}" data-id="${escapeAttr(id)}"><button type="button" class="mc-face" data-la-pick="${escapeAttr(id)}" title="${escapeAttr(defs[id].name)}">${cardTileHTML(defs[id], {inPlay: true})}</button>
        <div class="mc-bar"><span class="mc-in">${t ? '✓ ' + escapeHtml(t.label) : ''}</span><button type="button" class="mc-info" data-mc-detail="${escapeAttr(id)}" title="${escapeAttr(TX('ui.mp-details'))}" aria-label="${escapeAttr(TX('ui.mp-details'))}">🔍</button></div></div>`; }).join('')}</div>`
      + (list.length > shown ? `<button type="button" class="btn small mc-more" data-la-more>${escapeHtml(TX('ui.mp-show-more'))} (${list.length - shown})</button>` : '') : `<p class="panel-sub">${escapeHtml(TX('ui.mp-none-match'))}</p>`;
    res.scrollTop = st;
  };
  const close = ()=>{ document.removeEventListener('keydown', onKey, true); ov.remove(); };
  const onKey = e=>{ if(e.key !== 'Escape') return; const d = document.getElementById('cardDetailOverlay'); if(d && !d.hidden) return; e.stopPropagation(); close(); };
  document.addEventListener('keydown', onKey, true);
  ov.addEventListener('click', e=>{
    const t = e.target; if(t === ov || t.closest('[data-la-close]')) return close();
    let b;
    if((b = t.closest('[data-mc-detail]'))) return mpOpenDetail(b.dataset.mcDetail);
    if(t.closest('[data-la-more]')){ shown += 48; return renderRes(); }
    if((b = t.closest('[data-la-pick]'))){ const id = b.dataset.laPick;
      if(o.onPick && o.onPick(id, b) === false) return;
      const addSpecial = !mapPoolHas(o.mapId, id); if(addSpecial) mapPoolAdd(o.mapId, 'special', id);
      close(); o.onDone && o.onDone(id, addSpecial); }
  });
  $('#laSearch').addEventListener('input', e=>{ q = e.target.value; shown = 48; clearTimeout(ov._t); ov._t = setTimeout(renderRes, 120); });
  cfWire(ov, cf, 'la', ()=>{ try{ uiStickySave('laTx', cf); }catch(e){} shown = 48; renderRes(); }, cfKeep);
  renderRes();
  setTimeout(()=>{ const s = $('#laSearch'); if(s && !matchMedia('(pointer:coarse)').matches) s.focus(); }, 30);
}
function skirmishFxAuto(mapId, draft){
  const auto = fightRules(mapId, Object.assign({}, draft, {rules:{}}));
  let kind = null; try{ kind = typeof ShaderM !== 'undefined' && ShaderM.MAP_KIND ? ShaderM.MAP_KIND[mapId] : null; }catch(e){}
  if(!auto.field && kind === 5) auto.field = 'frozen';
  return auto;
}
function skirmishFieldChips(mapId, draft){
  const exp = draft.rules || {}, auto = skirmishFxAuto(mapId, draft), eff = Object.assign({}, auto, exp), out = [];
  const add = (key, on, icon, name, text)=> out.push({key, on, icon, name, text, src: key in exp ? 'set' : 'map', restore: (key in exp) && auto[key] != null && auto[key] !== false && auto[key] !== 0 && auto[key] !== 'none'});
  const ph = eff.phase || 'day'; if(ph !== 'day' || 'phase' in exp){ const L = SE_PHASE_LABEL[ph] || ['🌗', ph]; add('phase', true, L[0], L[1] + ((ph === 'cycle' || ph === 'nightFirst') ? `, every ${eff.phaseLen || 3} rounds` : ''), 'Day & night, in the battle box above.'); }
  if(eff.field && eff.field !== 'none'){ const f = FIELD_EFFECTS.find(x=> x.group === 'field' && x.rules.field === eff.field && (Number(x.rules.heatLevel)||1) === (Number(eff.heatLevel)||1)) || FIELD_EFFECTS.find(x=> x.group === 'field' && x.rules.field === eff.field); add('field', true, f ? f.icon : '🌦️', f ? f.name : eff.field, f ? f.text : ''); }
  else if(eff.field === 'none' && auto.field) add('field', false, '❄️', 'Frigid (off)', 'The map would freeze this fight.');
  if(volcanoRulesOn(eff)){ const lv = VOLCANO_LEVELS[eff.volcano]; add('volcano', true, '🌋', `Volcano: ${lv ? lv.label : 'custom odds'}`, VOLCANO_HAZARDS.map(h=> `${h.name}: ${volcanoChanceWord(eff, h.key)}`).join(' · ') + (Number(eff.eruption) > 0 ? ` (eruptions deal ${volcanoEruptionHit(eff)})` : '') + '.'); }
  else if(Number(eff.eruption) > 0) add('eruption', true, '🔥', SCORCHED_NAME, scorchedGroundText());
  else if('eruption' in exp && Number(auto.eruption) > 0) add('eruption', false, '🔥', `${SCORCHED_NAME} (off)`, scorchedGroundText());
  if(eff.highTide) add('highTide', true, '🌊', 'High Tide', 'Periodic High Tides.'); else if(exp.highTide === false && auto.highTide) add('highTide', false, '🌊', 'High Tide (off)', '');
  if(eff.tideSpout) add('tideSpout', true, '⛲', 'Tide-spout', TIDESPOUT_TEXT); else if(exp.tideSpout === false && auto.tideSpout) add('tideSpout', false, '⛲', 'Tide-spout (off)', 'The beach would spout in this fight.');
  if(eff.tideEvade) add('tideEvade', true, '🌊', 'Tide evade (test)', 'While the tide is in, Tide units are Evasive against attacks from units without Tide. Both sides.');
  if(eff.misty) add('misty', true, '🌫️', 'Misty', MISTY_TEXT);
  if(eff.cloudy) add('cloudy', true, '☁️', 'Cloudy', CLOUDY_TEXT); else if(exp.cloudy === false && auto.cloudy) add('cloudy', false, '☁️', 'Cloudy (off)', '');
  if(eff.dark){ const k = eff.dark === 'pitch' ? 'pitch' : eff.dark === 'absolute' ? 'absolute' : 'dark'; add('dark', true, k === 'pitch' ? '🌑' : k === 'absolute' ? '⚫' : '🌘', DARK_LEVEL_NAME[k], DARK_LEVEL_TEXT[k] || 'Units without Darksight miss every attack.'); }
  else if(exp.dark === false && auto.dark) add('dark', false, '🌘', 'Darkness (off)', 'This map would be dark.');
  if(eff.bossSurge) add('bossSurge', true, '💥', `Boss surge +${eff.bossSurge.atk}/+${eff.bossSurge.hp}`, 'The boss arrives stronger.'); else if(exp.bossSurge === false && auto.bossSurge) add('bossSurge', false, '💥', 'Boss surge (off)', '');
  if(eff.enemyOre) add('enemyOre', true, '⛏️', 'Enemy mining', `The enemy digs ${eff.enemyOre.stone || 0} Stone a round${eff.enemyOre.metal ? ` and ${eff.enemyOre.metal} Metal every ${eff.enemyOre.metalEvery || 1}` : ''}.`); else if(exp.enemyOre === false && auto.enemyOre) add('enemyOre', false, '⛏️', 'Enemy mining (off)', '');
  if(Number(eff.lumberEvery) > 0) add('lumberEvery', true, '🪵', `Lumber every ${eff.lumberEvery} rounds`, `Both sides gain 1 Lumber every ${eff.lumberEvery} rounds.`);
  if(Number(eff.firstBlood) > 0) add('firstBlood', true, '🩸', `First Blood +${eff.firstBlood}`, `The first Speed 2 unit to attack each round hits +${eff.firstBlood}.`);
  if(Number(eff.actions) > 1) add('actions', true, '⚡', `${eff.actions} actions a turn`, 'Actions per turn, in the battle box above.');
  if(eff.boon && boonDefOf(eff.boon)){ const st = boonCountOf(draft.deck, eff.boon); add('boon', true, boonDefOf(eff.boon).icon, boonName(eff.boon) + ' (' + TX('ui.df3-theirs') + ')', boonText(eff.boon) + (st ? ' ' + boonCountLine(st) : '')); }
  FIELD_EFFECTS.forEach(f=>{ if(!f.rules || f.arenaOnly || f.group === 'field' || f.group === 'phase' || f.group === 'lumber' || f.group === 'boon') return; const k = Object.keys(f.rules)[0];
    if(!k || !eff[k] || out.some(c=> c.key === k)) return; add(k, true, f.icon, f.name + (f.oneOff ? ' (one-off)' : ''), f.text); });
  { const fg = out.find(c=> c.key === 'fogOfWar'); if(fg && eff.fogPeek){ fg.name = TX('ui.fx-name-fog-peek'); fg.text = TX('ui.fx-fog-peek'); } }
  if(eff.frostWait || eff.frostCount || eff.frostbite || (eff.frostResist||[]).length) add('frosttune', true, '🧊', 'Frost tuning', [(eff.frostWait || eff.frostCount) ? `level ${Math.max(Number(eff.frostWait)||1, Number(eff.frostCount)||1)} (${Math.max(Number(eff.frostWait)||1, Number(eff.frostCount)||1)} a side, +1 Wait)` : '', eff.frostbite ? `enemy Frostbite ${eff.frostbite}` : '', (eff.frostResist||[]).length ? `${eff.frostResist.join(', ')} resist` : ''].filter(Boolean).join(' · '));
  const g = draft.leaderGrant || exp.leaderGrant || {};
  Object.keys(g).forEach(k=>{ const pd = PASSIVE_DEFS.find(x=> x.key === k); out.push({key:'gift:' + k, on:true, icon:'👑', name:`Leader gift: ${pd ? pd.label : k}${g[k] === true ? '' : ' ' + g[k]}`, text:'Light blue on the enemy leaders.', src:'set'}); });
  return out;
}
function skirmishFxAddOptionsHTML(){
  const o = f=> `<option value="${escapeAttr(f.id)}">${escapeHtml(f.icon + ' ' + f.name + (f.oneOff ? ' (one-off)' : ''))}</option>`;
  const grp = (label, list)=> `<optgroup label="${escapeAttr(label)}">${list.map(o).join('')}</optgroup>`;
  const by = g=> FIELD_EFFECTS.filter(f=> !f.arenaOnly && g.includes(f.group));
  const erupt = [1, 2, 3].map(n=> ({id:'eruption@' + n, icon: n === 1 ? '🔥' : '🌋', name: n === 1 ? SCORCHED_NAME : 'Volcano eruptions hit ' + n}))
    .concat(Object.keys(VOLCANO_LEVELS).map(k=> ({id:'volcano@' + k, icon:'🌋', name:'Volcano hazards: ' + VOLCANO_LEVELS[k].label})));
  const grounds = Object.keys(TERRAIN_BIOMES).filter(b=> b !== 'ash' && b !== 'desert'  ).flatMap(b=> [1, 2, 3].map(t=> groundEffect(b, t)));
  return `<option value="">＋ Add a field effect…</option>${grp('Weather', by(['field', 'cloudy']))}${grp('Lumber', by(['lumber']))}${grp('Hazards and rules', FIELD_EFFECTS.filter(f=> !f.arenaOnly && !['field', 'cloudy', 'lumber', 'gift', 'phase', 'mode', 'boon'].includes(f.group)).concat(erupt))}${grp('Selfish boons (the enemy only)', by(['boon']))}${grounds.filter(Boolean).length ? grp('Home ground', grounds.filter(Boolean)) : ''}${grp('Leader gifts', by(['gift']))}`;
}
function applySkirmishFx(draft, id){
  const m = /^eruption@(\d+)$/.exec(id || ''); const r = Object.assign({}, draft.rules || {});
  if(m){ r.eruption = +m[1]; draft.rules = r; return true; }
  const vm = /^volcano@(\w+)$/.exec(id || ''); if(vm && VOLCANO_LEVELS[vm[1]]){ r.volcano = vm[1]; draft.rules = r; return true; }
  const f = fieldEffectById(id); if(!f) return false;
  if(f.rules) Object.assign(r, f.rules);
  if(f.terrain) r.terrain = f.terrain;
  if(f.leaderGrant) draft.leaderGrant = Object.assign({}, draft.leaderGrant || {}, f.leaderGrant);
  if(Object.keys(r).length) draft.rules = r;
  return true;
}
function removeSkirmishFx(mapId, draft, key, restore){
  const r = Object.assign({}, draft.rules || {}), auto = skirmishFxAuto(mapId, draft);
  if(key.startsWith('gift:')){ const k = key.slice(5); const g = Object.assign({}, draft.leaderGrant || {}); delete g[k]; if(Object.keys(g).length) draft.leaderGrant = g; else delete draft.leaderGrant; }
  else if(key === 'frosttune'){ ['frostWait', 'frostCount', 'frostbite', 'frostResist'].forEach(k=> delete r[k]); }
  else if(key === 'phase'){ delete r.phase; delete r.phaseLen; }
  else if(key === 'fogOfWar'){ delete r.fogOfWar; delete r.fogPeek; }
  else if(key === 'volcano'){ ['volcano', 'lavaTideChance', 'petrifyChance', 'eruptionChance'].forEach(k=> delete r[k]); }
  else if(restore) delete r[key];
  else if(key in SE_FX_OFF && auto[key] && auto[key] !== 'none') r[key] = SE_FX_OFF[key];
  else { delete r[key]; const f = FIELD_EFFECTS.find(x=> x.rules && Object.keys(x.rules)[0] === key); if(f) Object.keys(f.rules).forEach(k=>{ if(k !== 'field') delete r[k]; }); }
  if(key === 'field') delete r.heatLevel;
  if(Object.keys(r).length) draft.rules = r; else delete draft.rules;
}
function openSkirmishEditor(mapId, nodeKey, draftOverride){
  const map = CONQUEST_MAPS.find(m=> m.id===mapId); const node = map && map.nodes.find(n=> n.key===nodeKey); if(!node) return;
  let overlay = document.getElementById('skirmishEditorOverlay');
  if(!overlay){ overlay = document.createElement('div'); overlay.id = 'skirmishEditorOverlay'; overlay.className = 'modal-overlay'; document.body.appendChild(overlay); }
  const draft = JSON.parse(JSON.stringify(draftOverride || node));
  draft.deck = draft.deck || {};
  NODE_MAP_HINT.set(draft, mapId);
  let q = '', simText = '', dirty = !!draftOverride, leaderSlots = Math.min(5, (draft.leaders||[]).length);
  const close = ()=>{ overlay.hidden = true; overlay.innerHTML = ''; if(currentTab==='play' && !matchState) renderPlay(); };
  const rankAddBlock = id=>{ const rb = deckRankBlockFor(draft.deck || {}, id, getCardDefs(), skirmishLeadersOf(draft, mapId));   if(!rb) return false; showToast(deckRankLimitText(rb), 'warn'); return true; };
  const opt = (v, cur, label)=> `<option value="${escapeAttr(v)}" ${String(cur||'')===String(v)?'selected':''}>${escapeHtml(label)}</option>`;
  const render = ()=>{
    const defs = getCardDefs();
    const deckIds = Object.keys(draft.deck).filter(id=> draft.deck[id]>0);
    const total = deckIds.reduce((t,id)=> t + draft.deck[id], 0);
    const matches = q.trim().length < 2 ? [] : Object.keys(defs).filter(id=> !defs[id].test && defs[id].name.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 18);
    const others = map.nodes.filter(n=> n.key!==draft.key);
    const keepScroll = (overlay.querySelector('.se-body')||{}).scrollTop || 0;
    requestAnimationFrame(()=>{ const sb = overlay.querySelector('.se-body'); if(sb) sb.scrollTop = keepScroll; });
    overlay.innerHTML = `<div class="modal skirmish-editor" role="dialog" aria-label="Skirmish editor">
      <div class="modal-head-row"><h2>🛠️ ${edNodeKindChipHTML(draft)  } ${escapeHtml(draft.icon||'')} ${escapeHtml(draft.name||'Skirmish')} <span class="se-key">${escapeHtml(map.name)} · ${escapeHtml(draft.key)}${isAddedNode(mapId, draft.key)?' · added':''}</span></h2><button class="modal-close-btn" id="seClose" aria-label="Close">✕</button></div>
      <div class="se-body">
      <p class="se-mode ${cloudCardAdmin ? 'is-live' : ''}">${cloudCardAdmin ? '☁️ Save publishes this skirmish live for every player.' : '💾 Edits save in this browser only. Sign in with an admin account to publish them for everyone.'}</p>
      <div class="se-grid">
        <label>Name<input id="seName" value="${escapeAttr(draft.name||'')}"></label>
        <label>Icon<input id="seIcon" value="${escapeAttr(draft.icon||'')}" maxlength="4"></label>
        <label>Kind<select id="seKind" ${draft.kind==='tutorial'?'disabled title="The tutorial marker keeps its kind"':''}>${(draft.kind==='tutorial' ? ['tutorial'] : SKIRMISH_KINDS).map(k=> opt(k, draft.kind, KIND_LABEL[k]||k)).join('')}</select></label>
        ${draft.kind === 'tutorial' ? ''   : (()=>{ const scD = skirmishCastle(draft), L = scD.layers; overlay._shieldShown = L.slice();   return `<fieldset class="se-wide se-armour"><legend>Bonus health 🔷 <small>layers soak hits top-down; a layer above 0 opens the next</small></legend><p class="se-shield-rule panel-sub">Rule: Map ${nodeMapNumber(draft)} × ${shieldRuleMult(draft.kind)} = <b>${scD.rule}</b> Shield${scD.overridden ? ` · <b>overridden</b> <button type="button" class="btn small" id="seShieldRule">↺ Use the rule</button>` : ' (change a value to override it for this fight)'}</p>${Array.from({length: ARMOUR_LAYER_MAX}, (_, k)=>{ const val = L[k] || 0, show = k === 0 || (L[k-1] || 0) > 0; const col = ARMOUR_LAYER_COLOURS[k];
            return `<label class="se-armour-layer" data-layer="${k}" ${show ? '' : 'hidden'} style="--sh-a:${col[0]}; --sh-b:${col[1]}">L${k+1}<input id="${k === 0 ? 'seArmour' : 'seArmour' + (k+1)}" class="se-armour-in" data-k="${k}" type="number" min="0" max="9999" value="${val}"></label>`; }).join('')}</fieldset>`; })()}
        ${draft.kind === 'tutorial' ? ''   : `<label title="Level of the defending bramble: +1 Health per level. Blank = the default for this kind of fight">Bramble level<input id="seCastleLv" type="number" min="0" max="20" placeholder="${KIND_CASTLE_LEVEL[baseKind(draft.kind||'skirmish')]||0}" value="${draft.castleLevel != null ? escapeAttr(draft.castleLevel) : ''}"></label>`}
        <label title="Worked out from this deck at its cards' fight levels.">Battle rating<input id="seRatingShow" type="text" readonly value="⚔ ${escapeAttr(String(enemyDeckLevel(draft)))}"></label>
        ${draft.kind === 'tutorial' ? '' : (()=>{ 
          const bare = Object.assign({}, draft, {enemyLevel: null}); NODE_MAP_HINT.set(bare, mapId); const curve = roadEnemyLevelExact(bare), ovr = nodeEnemyLevelOverride(draft);
          return `<label class="ed-enemy-level" title="${escapeAttr(TX('ui.ed-enemy-level-tip', {n: curve}))}">${escapeHtml(TX('ui.ed-enemy-level'))}<input id="seEnemyLevel" type="number" min="0" max="${draft.levelCap || 20}" step="0.05" placeholder="${escapeAttr(String(curve))}" value="${ovr != null ? escapeAttr(String(ovr)) : ''}"><small class="ed-enemy-level-note">${escapeHtml(ovr != null ? TX('ui.ed-enemy-level-set', {n: ovr}) : TX('ui.ed-enemy-level-curve', {n: curve}))}</small></label>`; })()}
        ${(()=>{ 
          const sdefs = getCardDefs(), ids = Object.keys(draft.deck||{}).filter(id=> draft.deck[id] > 0 && sdefs[id]);
          const pick = draft.showcase && ids.includes(draft.showcase) ? draft.showcase : '';
          const autoId = nodeShowcaseId(Object.assign({}, draft, {showcase:null}));
          return `<fieldset class="se-wide se-showcase"><legend>Showcase card <small>shown big on this fight's panel · pick one of the enemy deck's cards</small></legend>
            <select id="seShowcase" aria-label="Showcase card"><option value="">Auto (strongest${autoId && sdefs[autoId] ? ': ' + escapeHtml(sdefs[autoId].name) : ''})</option>${ids.map(id=> opt(id, pick, sdefs[id].name)).join('')}</select>
            <div class="se-sc-row" aria-label="Enemy deck cards">${ids.length ? ids.map(id=> `<button type="button" class="se-sc-pick ${id === pick ? 'is-on' : ''} ${!pick && id === autoId ? 'is-auto' : ''}" data-sc="${escapeAttr(id)}" aria-pressed="${id === pick}" title="${escapeAttr(sdefs[id].name)}${!pick && id === autoId ? ' (the automatic pick)' : ''}">${cardTileHTML(edEnemyShownDef(draft, id), {inPlay:true})  }</button>`).join('') : '<span class="panel-sub">Add cards to the deck first.</span>'}</div></fieldset>`; })()}
        ${draft.kind==='tutorial' ? '' : (()=>{ const def = CONQUEST_NODE_REWARDS[draft.kind] || CONQUEST_NODE_REWARDS.skirmish, r = draft.rewards || {}; const f = (k, c)=> `<input id="seRw_${k}_${c}" type="number" min="0" max="99999" placeholder="${def[k][c]}" value="${r[k] && r[k][c] != null ? r[k][c] : ''}" aria-label="${k==='first'?'First clear':'Repeat clear'} ${c==='gold'?'Gold':'Dust'}">`;
          return `<fieldset class="se-rewards"><legend>Rewards <small>blank = the ${escapeHtml(KIND_LABEL[draft.kind]||draft.kind)} default</small></legend>
            <span>First clear</span>${f('first','gold')}<i>🍁</i>${f('first','dust')}<i>✨</i>
            <span>Repeat</span>${f('repeat','gold')}<i>🍁</i>${f('repeat','dust')}<i>✨</i></fieldset>`; })()}
        <fieldset class="se-wide se-battle"><legend>⚔️ This skirmish's battle</legend>
          <label>Battle type<select id="seMode">${opt('', draft.battleMode, 'Default (' + ((BATTLE_MODES[CONQUEST_DEFAULT_MODE]||{}).label || CONQUEST_DEFAULT_MODE) + ')')}${Object.keys(BATTLE_MODES).map(k=> opt(k, draft.battleMode, BATTLE_MODES[k].label || k)).join('')}</select></label>
          <label title="Day all match unless the map is a night map. Real time: the player's clock decides.">Day &amp; night<select id="sePhase">${(()=>{ const ph = (draft.rules||{}).phase || ''; return opt('', ph, 'Map default (day; night on night maps)') + opt('off', ph, 'Off') + opt('cycle', ph, 'Cycle, day first') + opt('nightFirst', ph, 'Cycle, night first') + opt('day', ph, 'Always day') + opt('night', ph, 'Always night') + opt('realtime', ph, 'Real time (7 PM–7 AM day)'); })()}</select></label>
          <label title="Rounds of day before night falls (and back again)">Switch every<input id="sePhaseLen" type="number" min="1" max="9" placeholder="3" value="${(draft.rules||{}).phaseLen != null ? escapeAttr((draft.rules||{}).phaseLen) : ''}"> rounds</label>
          <label title="An uneven day/night cycle. Blank: the map's own, else Switch every.">Day / Night<input id="sePhaseDay" type="number" min="1" max="9" placeholder="–" style="width:46px" value="${(draft.rules||{}).phaseDay != null ? escapeAttr((draft.rules||{}).phaseDay) : ''}"> / <input id="sePhaseNight" type="number" min="1" max="9" placeholder="–" style="width:46px" value="${(draft.rules||{}).phaseNight != null ? escapeAttr((draft.rules||{}).phaseNight) : ''}"> rounds</label>
          <label title="Cards each side may play a turn. The side playing second gets +1 Shield on its bramble.">Actions per turn<input id="seActions" type="number" min="1" max="5" placeholder="1" value="${(draft.rules||{}).actions != null ? escapeAttr((draft.rules||{}).actions) : ''}"></label>
          <label>When out of moves<select id="seBehaviour">${opt('', draft.enemyBehaviour, 'Auto')}${opt('surrender', draft.enemyBehaviour, 'Surrenders')}${opt('offerDraw', draft.enemyBehaviour, 'Offers a draw')}${opt('neverSurrender', draft.enemyBehaviour, 'Never gives up')}</select></label>
          ${''  }<label title="How the CPU plays this fight. Auto picks by map and fight kind.">Difficulty<select id="seAi">${opt('', draft.ai, 'Auto (' + CPU_AI_LABEL[cpuAiKeyOf(cpuAiAutoLevel(mapId, draft))] + ')')}${CPU_AI_KEYS.map(k=> opt(k, draft.ai, CPU_AI_LABEL[k] + ' CPU')).join('')}</select></label>
          <label title="What this fight keeps putting out once it has no cards left">Out of cards, summons<select id="seLoop">${Object.entries(LOOP_PRESETS).map(([k, p])=> opt(k === '-' ? '' : k, draft.loopUnits || '', p.label)).join('')}</select></label>
        </fieldset>
        ${draft.kind === 'tutorial' ? '' : (()=>{ const chips = skirmishFieldChips(mapId, draft);
          return `<fieldset class="se-wide se-fx"><legend>🌦️ Field effects <small>what this fight plays under. ✕ switches one off, ↺ puts the map's default back</small></legend>
            <div class="se-fx-chips">${chips.length ? chips.map(c=> `<span class="se-fx-chip${c.on ? '' : ' is-off'}" title="${escapeAttr(c.text || '')}"><span class="se-fx-ico" aria-hidden="true">${escapeHtml(c.icon)}</span><span class="se-fx-txt"><b>${escapeHtml(c.name)}</b><small>${c.src === 'set' ? 'set here' : 'map default'}${c.text ? ' · ' + escapeHtml(c.text) : ''}</small></span>${c.restore ? `<button type="button" class="se-fx-btn" data-fx-restore="${escapeAttr(c.key)}" title="Back to the map's default" aria-label="Restore ${escapeAttr(c.name)}">↺</button>` : ''}${c.on ? `<button type="button" class="se-fx-btn" data-fx-rm="${escapeAttr(c.key)}" title="Switch it off" aria-label="Remove ${escapeAttr(c.name)}">✕</button>` : ''}</span>`).join('') : '<small class="panel-sub">None. A plain fight in daylight.</small>'}</div>
            <select id="seFxAdd" class="se-fx-add" aria-label="Add a field effect">${skirmishFxAddOptionsHTML()}</select>
          </fieldset>`; })()}
        ${draft.kind === 'dungeon' ? (()=>{ const c = dungeonConfig(draft), w = dungeonWaves(draft), raw = draft.dungeon || {};
          const n = (id, key, min, max, title)=> `<input id="${id}" type="number" min="${min}" max="${max}" placeholder="${DUNGEON_DEFAULTS[key] != null ? DUNGEON_DEFAULTS[key] : c[key]}" value="${raw[key] != null ? escapeAttr(raw[key]) : ''}" title="${escapeAttr(title)}">`;
          return `<fieldset class="se-wide se-dungeon"><legend>🗝️ Dungeon</legend>
            <p class="se-dg-desc">${c.rounds} brambles in a row. Bramble 1 is a normal fight. When a bramble falls, or a bramble lasts ${c.roundLimit} rounds, the next one pops up: the enemy's field fills as if it had played ${c.setupTurns} turns (pitching up to ${c.pitches} cards for Lumber), it draws ${c.drawAfter}, and survivors are pushed to the sides. A bramble that runs out the clock adds its remaining Health to the next. Best rank: <b>${['elite','boss'].includes(c.tier) ? 'SSS' : 'S'}</b>.</p>
            <label>Brambles (rounds)${n('seDgRounds','rounds',2,8,'How many brambles, 2 to 8')}</label>
            <label>Dungeon tier<select id="seDgTier">${opt('normal', c.tier, 'Normal (up to S)')}${opt('elite', c.tier, 'Elite (up to SSS)')}${opt('boss', c.tier, 'Boss (up to SSS)')}</select></label>
            <label>First bramble Health %${n('seDgFrom','hpFrom',5,100,'Health of the first bramble, as a % of the full bramble')}</label>
            <label>Second-to-last Health %${n('seDgTo','hpTo',5,100,'Health of the bramble before the last; the ones between rise evenly. The last bramble always has full Health')}</label>
            <label>Setup turns${n('seDgTurns','setupTurns',0,6,'How many turns the enemy plays (off-screen) before each new bramble')}</label>
            <label>Pitches per wave${n('seDgPitch','pitches',0,4,'Cards the enemy may pitch for Lumber during those turns')}</label>
            <label>Cards drawn after${n('seDgDraw','drawAfter',0,8,'Cards the enemy draws when the new bramble arrives')}</label>
            <label>Round limit per bramble${n('seDgLimit','roundLimit',2,30,'Rounds before the next bramble arrives anyway')}</label>
            <label>First bramble shield 🔷<input id="seDgShieldFirst" type="number" min="0" max="9999" placeholder="${c.shieldFirst}" value="${raw.shieldFirst != null ? escapeAttr(raw.shieldFirst) : ''}" title="Usually small. Blank = a quarter of the Skirmish Armour"></label>
            <label>Last bramble shield 🔷<input id="seDgShieldLast" type="number" min="0" max="9999" placeholder="${c.shieldLast}" value="${raw.shieldLast != null ? escapeAttr(raw.shieldLast) : ''}" title="Usually the same as, or a bit under, a skirmish of this rank. Blank = the Skirmish Armour"></label>
            <div class="se-dg-waves">${w.map((x, i)=> `<span class="se-dg-wave${i === w.length - 1 ? ' is-last' : ''}"><b>${i + 1}</b> ${x.hp}❤️${x.shield ? ` + ${x.shield}🔷` : ''}</span>`).join('<i>›</i>')}</div>
            ${(()=>{ 
              const wd = raw.waveDecks || [], defs = getCardDefs();
              return `<div class="se-dg-decks"><b class="se-dg-decks-h">Each bramble's deck</b>${w.map((x, i)=>{ const dk = i === 0 ? draft.deck : wd[i], ids = dk ? Object.keys(dk).filter(id=> dk[id] > 0 && defs[id]) : [], n = ids.reduce((t, id)=> t + dk[id], 0);
                return `<div class="se-dg-deck"><div class="se-dg-deck-head"><b>Bramble ${i + 1}</b><small>${i === 0 ? `the deck below · ${n} cards` : n ? `${n} cards` : 'keeps the deck it already has'}</small>${i === 0 ? '' : `<button type="button" class="btn small" data-wave-deck="${i}">🃏 ${n ? 'Edit' : 'Give it a deck'}</button>${n ? `<button type="button" class="btn small ghost" data-wave-clear="${i}" title="Use the deck it already has">✕</button>` : ''}`}</div>
                  ${n ? `<div class="se-deck-stacks se-dg-strip">${ids.sort(deckSortFn('cost')).map(id=> `<span class="se-stack" data-defid="${escapeAttr(id)}">${stackHTML(cardTileHTML(defs[id], {inPlay:true}), dk[id], '×' + dk[id])}</span>`).join('')}</div>` : ''}</div>`; }).join('')}</div>`; })()}
          </fieldset>`; })() : ''}
        <div class="se-pick-field"><span class="se-pick-label">Bramble</span><input type="hidden" id="seChar" value="${escapeAttr(draft.characterId||'')}"><button type="button" class="se-pick-btn" id="seCastlePick" title="Choose from the bramble gallery">${(()=>{ const c = draft.characterId && CHARACTER_DEFS[draft.characterId]; return `<span class="se-pick-ico">${escapeHtml((c && c.icon) || '🏰')}</span><span>${escapeHtml(c ? c.name : 'Plain bramble')} ${draft.kind === 'tutorial' ? ''   : `<small>${(c || CHARACTER_DEFS.castle || {health:30}).health} HP</small>`}</span><span class="se-pick-go">Change ›</span>`; })()}</button></div>${draft.kind === 'tutorial' ? `<label class="se-tut-hp" title="${escapeAttr(TX('ui.tu2-tut-hp-tip'))}">${escapeHtml(TX('ui.tu2-tut-hp'))}<input id="seTutHp" type="number" min="1" max="500" placeholder="${(tutorialCfg.rivalHp||6) + (draft.stage === 2 ? 2 : 0)}" value="${draft.tutHp != null ? escapeAttr(draft.tutHp) : ''}"><small class="tu2-hp-fight">${escapeHtml(TX('ui.tu2-tut-hp-fight', {n: brambleHp(Number(draft.tutHp) > 0 ? Number(draft.tutHp) : (tutorialCfg.rivalHp||6) + (draft.stage === 2 ? 2 : 0))}))}</small></label>` : ''  }
        <div class="se-wide se-leaders"><div class="se-leaders-head"><b>👑 Leaders</b><label class="se-inline">How many<select id="seLeaderCount" aria-label="Number of leaders">${[0,1,2,3,4,5].map(n=> `<option value="${n}" ${n===leaderSlots?'selected':''}>${n}</option>`).join('')}</select></label><small>the CPU may bring each one out once${(()=>{ if(draft.leaders && draft.leaders.length) return ''; try{ const a = skirmishLeadersOf(draft, mapId)[0], d = a && getCardDefs()[a]; return d ? (LEADER_KINDS.includes(baseKind(draft.kind || 'skirmish')) ? ` · none picked: the showcase card (${escapeHtml(d.name)}) leads (an elite or boss, LEAD)` : ` · none picked: from Map ${SKIRMISH_LEADER_FROM_MAP} the showcase card (${escapeHtml(d.name)}) leads`) : ''; }catch(e){ return ''; } })()}</small></div>
          <div class="se-leader-slots">${Array.from({length: leaderSlots}, (_, k)=>{ const id = (draft.leaders||[])[k], d = id && getCardDefs()[id]; return `<div class="se-slot${d ? '' : ' is-empty'}"><button type="button" class="se-slot-btn" data-leader-slot="${k}" title="${d ? 'Change' : 'Choose'} leader ${k+1}">${d ? cardTileHTML(d, {inPlay:true}) : `<span class="se-slot-plus">＋</span><small>Leader ${k+1}</small>`}</button>${d ? `<button type="button" class="se-x" data-leader-rm="${k}" aria-label="Remove leader ${k+1}">✕</button>` : ''}</div>`; }).join('') || '<small class="panel-sub">No leaders. Pick a number above to add slots.</small>'}</div></div>

        <label>Deck reveal<select id="seReveal">${opt('', draft.revealDeck, 'After a Rank B clear (default)')}${['A','S'].map(r=> opt(r, draft.revealDeck, `After a Rank ${r} clear`)).join('')}</select></label>
        <label>Pre-fight dialogue<select id="seDialogue">${opt('', draft.dialogue, 'None')}${Object.keys(DIALOGUES).map(k=> opt(k, draft.dialogue, k)).join('')}</select></label>
        <label class="se-wide">Flavour<input id="seFlavor" value="${escapeAttr(draft.flavor||'')}"></label>
        <div class="se-wide se-req"><div class="se-req-head"><b>🔗 Unlocked after</b><select id="seReqMode" aria-label="How many of these must be cleared">${opt('', nodeNeedsAllLinks(draft) ? 'all' : '', 'any one of these is cleared')}${opt('all', nodeNeedsAllLinks(draft) ? 'all' : '', 'all of these are cleared')}</select><small>Nothing ticked = open as soon as the map opens. You can also link skirmishes on the map: 🔗 Edit links.</small></div>
          <div class="se-req-list">${others.map(n=> `<label class="se-chk"><input type="checkbox" data-req="${escapeAttr(n.key)}" ${(draft.requires||[]).includes(n.key)?'checked':''}> ${escapeHtml(n.icon||'')} ${escapeHtml(n.name||n.key)} <small>${escapeHtml(n.key)}</small></label>`).join('')}</div></div>
      </div>
      ${draft.kind === 'tutorial' ? tutorialNodeDecksHTML(draft) : ''}
      <div class="se-h-row" ${draft.kind === 'tutorial' ? 'hidden' : ''}><h3 class="se-h">${escapeHtml(draft.name||'Skirmish')} deck · ${total} cards</h3><button type="button" class="btn small primary" id="seDeckPopup">🃏 Edit deck</button><button type="button" class="btn small ghost" id="seGallery">Card gallery</button><button type="button" class="btn small ghost" id="seMapCards" title="${escapeAttr(TX('ui.mp-btn-tip'))}">🃏 ${escapeHtml(TX('ui.mp-title'))}</button></div>
      <div class="se-mp-warn" id="seMpWarn">${draft.kind === 'tutorial' ? '' : mpWarnHTML(mapId, draft.deck)  }</div>
      <div class="se-deck se-deck-stacks" ${draft.kind === 'tutorial' ? 'hidden' : ''}>${deckIds.length ? deckIds.sort(deckSortFn('cost')).map(id=> defs[id] ? `<span class="se-stack${mapPoolHas(mapId, id) ? '' : ' is-offpool'}" data-defid="${escapeAttr(id)}" data-shown-level="${edShownLevel(draft, id)}">${stackHTML(cardTileHTML(edEnemyShownDef(draft, id), {inPlay:true})  , draft.deck[id], '×' + draft.deck[id])}${edEditCardBtnHTML(id)}</span>` : `<span class="se-missing">${escapeHtml(id)} (missing) ×${draft.deck[id]}</span>`).join('') : '<p class="panel-sub">Empty. Press Edit deck to add cards.</p>'}</div>
      ${deckIds.length ? `<details class="se-levels" ${draft.cardLevels && Object.keys(draft.cardLevels).length ? 'open' : ''}><summary>Card levels <small>every copy of a card shares its level; blank = its usual level</small></summary><div class="se-levels-grid">${deckIds.filter(id=> defs[id]).map(id=> `<label class="se-lv"><span>${defs[id].icon||''} ${escapeHtml(defs[id].name)}</span><input type="number" min="0" max="11" data-cardlv="${escapeAttr(id)}" placeholder="${cardBaseLevel(defs[id])}" value="${draft.cardLevels && draft.cardLevels[id] != null ? escapeAttr(draft.cardLevels[id]) : ''}"></label>`).join('')}</div></details>` : ''}
      <div class="se-search-row" ${draft.kind === 'tutorial' ? 'hidden' : ''}><input data-text-filter autocomplete="off" type="text" id="seSearch" placeholder="Quick add: search a card…" value="${escapeAttr(q)}"><button type="button" class="btn small" id="seNewCard" title="Make a brand-new card; saving it puts one copy in this deck">＋ New card</button></div>
      <div class="nr-results">${matches.map(id=> `<button type="button" class="nr-result" data-add="${escapeAttr(id)}"><span>${defs[id].icon||''} ${escapeHtml(defs[id].name)}</span><span class="nr-src">${defs[id].attack}/${defs[id].health}${defs[id].token?' · token':''}</span></button>`).join('')}</div>
      ${simText ? `<div class="se-sim">${simText}</div>` : ''}
      ${skirmishCurveHTML(mapId, draft.key)}
      ${draft.kind === 'tutorial' ? '' : proEditorRowHTML(mapId)  }
      </div>
      <div class="se-actions">
        <button type="button" class="btn" id="seSim">📊 Simulate 200 vs my deck</button>
        <button type="button" class="btn" id="seSimNew" title="A deck built from the Base cards and every reward a player would have by this fight">📊 vs a new player's deck</button>
        <button type="button" class="btn" id="seTune" title="Finds the Skirmish Armour that gives a new player's deck this fight's target win rate">🎯 Auto-tune Armour</button>
        <button type="button" class="btn" id="seTest">▶ Test fight</button>
        <span style="flex:1"></span>
        ${isAddedNode(mapId, draft.key) ? `<button type="button" class="btn ghost" id="seDelete">🗑 Delete skirmish</button>` : `<button type="button" class="btn ghost" id="seReset" title="Drop all edits to this node">↺ Reset to original</button>`}
        <button type="button" class="btn primary" id="seSave">💾 Save${cloudCardAdmin?' & publish':''}</button>
      </div>
    </div>`;
    overlay.hidden = false;
    window.__seRerender = ()=>{ if(!overlay.hidden && overlay.innerHTML) render(); };
    { const sel = document.getElementById('seShowcase');
      if(sel){ const sync = ()=> overlay.querySelectorAll('.se-sc-pick').forEach(b=>{ const on = b.dataset.sc === sel.value; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); if(sel.value) b.classList.remove('is-auto'); });
        sel.addEventListener('change', sync);
        overlay.querySelectorAll('.se-sc-pick').forEach(b=> b.addEventListener('click', ()=>{ sel.value = sel.value === b.dataset.sc ? '' : b.dataset.sc; sel.dispatchEvent(new Event('change')); })); } }
    const read = ()=>{
      const v = id=> (document.getElementById(id)||{}).value;
      draft.name = v('seName') || draft.name; draft.icon = v('seIcon') || draft.icon; if(draft.kind !== 'tutorial') draft.kind = v('seKind');
      draft.flavor = v('seFlavor')||'';
      ['characterId','battleMode','enemyBehaviour','revealDeck','dialogue','loopUnits','ai'].forEach((k,i)=>{ const val = v(['seChar','seMode','seBehaviour','seReveal','seDialogue','seLoop','seAi'][i]); if(val) draft[k] = val; else delete draft[k]; });
      { const ph = v('sePhase'), pl = v('sePhaseLen'); const r = Object.assign({}, draft.rules||{}); delete r.phase; delete r.phaseLen;
        if(ph){ r.phase = ph; if(pl !== '' && pl != null && (ph==='cycle' || ph==='nightFirst')) r.phaseLen = Math.max(1, Math.min(9, Math.round(Number(pl)||3))); }
        { delete r.phaseDay; delete r.phaseNight; const pd = v('sePhaseDay'), pn = v('sePhaseNight');
          if(pd !== '' && pd != null && Number(pd) > 0) r.phaseDay = Math.max(1, Math.min(9, Math.round(Number(pd))));
          if(pn !== '' && pn != null && Number(pn) > 0) r.phaseNight = Math.max(1, Math.min(9, Math.round(Number(pn)))); }
        { const ac = v('seActions'); delete r.actions; if(ac !== '' && ac != null && Number(ac) > 1) r.actions = Math.max(1, Math.min(5, Math.round(Number(ac)))); }
        if(Object.keys(r).length) draft.rules = r; else delete draft.rules; }
      delete draft.rating;
      if(draft.kind === 'tutorial'){ const th = v('seTutHp'); if(th === '' || th == null) delete draft.tutHp; else draft.tutHp = Math.max(1, Math.min(500, Math.round(Number(th)||1))); }
      { const cl = v('seCastleLv'); if(cl === '' || cl == null) delete draft.castleLevel; else draft.castleLevel = Math.max(0, Math.min(20, Math.round(Number(cl)||0))); }
      { const el = document.getElementById('seEnemyLevel'); if(el){ const x = el.value; if(x === '' || !isFinite(Number(x))) delete draft.enemyLevel; else draft.enemyLevel = Math.max(0, Math.min(draft.levelCap || 20, Math.round(Number(x) * 100) / 100)); } }
      { const sc = v('seShowcase'); if(sc) draft.showcase = sc; else delete draft.showcase; }
      if(document.getElementById('seDgRounds')){
        const dg = {}; const num = (id, key, min, max)=>{ const x = v(id); if(x !== '' && x != null && isFinite(Number(x))) dg[key] = Math.max(min, Math.min(max, Math.round(Number(x)))); };
        num('seDgRounds','rounds',2,8); num('seDgFrom','hpFrom',5,100); num('seDgTo','hpTo',5,100); num('seDgTurns','setupTurns',0,6); num('seDgPitch','pitches',0,4);
        num('seDgDraw','drawAfter',0,8); num('seDgLimit','roundLimit',2,30); num('seDgShieldFirst','shieldFirst',0,9999); num('seDgShieldLast','shieldLast',0,9999);
        const tier = v('seDgTier'); if(tier && tier !== 'normal') dg.tier = tier;
        { const wd = ((draft.dungeon||{}).waveDecks||[]).slice(0, dg.rounds || DUNGEON_DEFAULTS.rounds); if(wd.some(x=> x && Object.keys(x).length)) dg.waveDecks = wd; }
        if(Object.keys(dg).length) draft.dungeon = dg; else delete draft.dungeon;
      }
      if(document.getElementById('seArmour')){
        const ls = []; for(let k = 0; k < ARMOUR_LAYER_MAX; k++){ const el = document.getElementById(k === 0 ? 'seArmour' : 'seArmour' + (k+1)); const n = el ? Math.max(0, Math.min(9999, Math.round(Number(el.value)||0))) : 0; if(!(n > 0)) break; ls.push(n); }
        if(JSON.stringify(ls) !== JSON.stringify(overlay._shieldShown || [])){ const r = ruleShieldOf(draft); if(JSON.stringify(ls) === JSON.stringify(r > 0 ? [r] : [])) delete draft.shieldOverride; else draft.shieldOverride = ls.length > 1 ? ls : (ls[0] || 0); }
        delete draft.armour; delete draft.armourLayers; }
      { const lv = {}; overlay.querySelectorAll('[data-cardlv]').forEach(inp=>{ const x = inp.value; if(x !== '' && isFinite(Number(x)) && draft.deck && draft.deck[inp.dataset.cardlv]) lv[inp.dataset.cardlv] = Math.max(0, Math.min(11, Math.round(Number(x)))); });
        if(overlay.querySelector('[data-cardlv]')){ if(Object.keys(lv).length) draft.cardLevels = lv; else delete draft.cardLevels; } }
      draft.requires = [...overlay.querySelectorAll('[data-req]')].filter(c=> c.checked).map(c=> c.dataset.req);
      delete draft.requiresAny; if(v('seReqMode') === 'all' && draft.requires.length > 1) draft.requiresAll = true; else delete draft.requiresAll;
      if(document.getElementById('seRw_first_gold')){
        const r = {}; ['first','repeat'].forEach(k=> ['gold','dust'].forEach(c=>{ const v = document.getElementById(`seRw_${k}_${c}`).value; if(v !== '' && Number(v) >= 0){ r[k] = r[k] || {}; r[k][c] = Math.round(Number(v)); } }));
        if(Object.keys(r).length) draft.rewards = r; else delete draft.rewards;
      }
    };
    overlay.querySelectorAll('input,select').forEach(el=>{ if(el.id!=='seSearch') el.addEventListener('change', ()=>{ dirty = true; read(); if(el.id === 'seKind' || el.id === 'seEnemyLevel'   || /^seDg/.test(el.id)){ clearTimeout(overlay._dgT); overlay._dgT = setTimeout(()=>{ if(!overlay.hidden) render(); }, 0); } }); });
    document.getElementById('seClose').onclick = ()=>{ if(dirty && !confirm('Close without saving your changes?')) return; close(); };
    overlay.querySelectorAll('[data-inc]').forEach(b=> b.onclick = ()=>{ read(); if(rankAddBlock(b.dataset.inc)) return; draft.deck[b.dataset.inc]++; dirty = true; render(); });
    const setLeaders = arr=>{ const a = arr.filter(Boolean); if(a.length) draft.leaders = a; else delete draft.leaders; };
    { const lc = document.getElementById('seLeaderCount'); if(lc) lc.onchange = ()=>{ read(); leaderSlots = Math.max(0, Math.min(5, +lc.value||0)); setLeaders((draft.leaders||[]).slice(0, leaderSlots)); dirty = true; render(); }; }
    overlay.querySelectorAll('[data-leader-slot]').forEach(b=> b.onclick = ()=>{ read(); const k = +b.dataset.leaderSlot;
      openSkirmishGallery({kind:'leader', slot:k, current: draft.leaders||[], pick: id=>{ const a = (draft.leaders||[]).slice(); while(a.length < k) a.push(null); const dup = a.indexOf(id); if(dup >= 0 && dup !== k) a[dup] = a[k] || null; a[k] = id; setLeaders(a); dirty = true; }, onClose: render}); });
    overlay.querySelectorAll('[data-leader-rm]').forEach(b=> b.onclick = ()=>{ read(); const a = (draft.leaders||[]).slice(); a.splice(+b.dataset.leaderRm, 1); setLeaders(a); dirty = true; render(); });
    { const cp = document.getElementById('seCastlePick'); if(cp) cp.onclick = ()=>{ read();
        openSkirmishGallery({kind:'castle', current: draft.characterId||'', pick: id=>{ if(id) draft.characterId = id; else delete draft.characterId; dirty = true; }, onClose: render}); }; }
    { const sr = document.getElementById('seShieldRule'); if(sr) sr.onclick = ()=>{ read(); delete draft.shieldOverride; dirty = true; render(); }; }
    overlay.querySelectorAll('.se-armour-in').forEach(inp=> inp.oninput = ()=>{ dirty = true;
      const ins = [...overlay.querySelectorAll('.se-armour-in')]; let open = true; ins.forEach((el, k)=>{ const lab = el.closest('.se-armour-layer'); if(k > 0) open = open && (Number(ins[k-1].value)||0) > 0; if(lab) lab.hidden = !open; }); });
    { const te = document.getElementById('seTutEdit'); if(te) te.onclick = ()=> openTutorialEditor(); }
    { const fa = document.getElementById('seFxAdd'); if(fa) fa.onchange = ev=>{ ev.stopPropagation(); const id = fa.value; if(!id) return; read(); if(applySkirmishFx(draft, id)){ dirty = true; render(); } }; }
    overlay.querySelectorAll('[data-fx-rm]').forEach(b=> b.onclick = ()=>{ read(); removeSkirmishFx(mapId, draft, b.dataset.fxRm, false); dirty = true; render(); });
    overlay.querySelectorAll('[data-fx-restore]').forEach(b=> b.onclick = ()=>{ read(); removeSkirmishFx(mapId, draft, b.dataset.fxRestore, true); dirty = true; render(); });
    overlay.querySelectorAll('[data-wave-deck]').forEach(b=> b.onclick = ()=>{ read(); const k = +b.dataset.waveDeck; draft.dungeon = draft.dungeon || {}; const wd = draft.dungeon.waveDecks = (draft.dungeon.waveDecks||[]).slice();
      while(wd.length <= k) wd.push(null); if(!wd[k]) wd[k] = {};
      openDeckBuilderPopup({title: `${draft.icon ? draft.icon + ' ' : ''}${draft.name || 'Dungeon'} · bramble ${k + 1}`, counts: wd[k], unlimited: true, leaders: ()=> draft.leaders || [], pool: mapId  , onChange: ()=>{ dirty = true; }, onClose: ()=>{ if(!Object.keys(wd[k]).length) wd[k] = null; render(); }}); });
    overlay.querySelectorAll('[data-wave-clear]').forEach(b=> b.onclick = ()=>{ read(); const k = +b.dataset.waveClear; if(draft.dungeon && draft.dungeon.waveDecks){ draft.dungeon.waveDecks[k] = null; if(!draft.dungeon.waveDecks.some(Boolean)) delete draft.dungeon.waveDecks; } dirty = true; render(); });
    { const dp = document.getElementById('seDeckPopup'); if(dp) dp.onclick = ()=>{ read();
        openDeckBuilderPopup({title: (draft.icon ? draft.icon + ' ' : '') + (draft.name || 'Skirmish') + ' deck', counts: draft.deck, unlimited: true, leaders: ()=> skirmishLeadersOf(draft, mapId)  , pool: mapId  , onChange: ()=>{ dirty = true; }, onClose: render}); }; }
    { const mc = document.getElementById('seMapCards'); if(mc) mc.onclick = ()=>{ read(); openMapCardsEditor(mapId, {onClose: ()=>{ if(overlay.innerHTML) render(); }}); }; }
    overlay.querySelectorAll('#seMpWarn [data-mp-special], #seMpWarn [data-mp-special-all]').forEach(b=> b.onclick = ()=>{ read(); mpAddOffPool(mapId, draft.deck, b.dataset.mpSpecial || null); render(); });
    { const g = document.getElementById('seGallery'); if(g) g.onclick = ()=>{ read();
        openSkirmishGallery({kind:'deck', counts: draft.deck, pool: mapId  , pick: id=>{ if(rankAddBlock(id)) return; draft.deck[id] = (draft.deck[id]||0) + 1; dirty = true; }, minus: id=>{ if(--draft.deck[id] <= 0) delete draft.deck[id]; dirty = true; }, onClose: render}); }; }
    overlay.querySelectorAll('.se-deck > .se-stack[data-defid]').forEach(b=>{ b.title = 'Click: +1 · Shift+click: −1'; b.style.cursor = 'pointer'; b.onclick = e=>{ if(e.target.closest('[data-ed-edit]')) return; read(); const id = b.dataset.defid; if(e.shiftKey){ if(--draft.deck[id] <= 0) delete draft.deck[id]; } else if(rankAddBlock(id)) return; else draft.deck[id] = (draft.deck[id]||0) + 1; dirty = true; render(); }; });
    overlay.querySelectorAll('.se-deck [data-ed-edit]').forEach(b=> b.onclick = e=>{ e.stopPropagation(); read(); edOpenCardEditor(b.dataset.edEdit, overlay, ()=>{ if(overlay.innerHTML) render(); }); });
    overlay.querySelectorAll('[data-dec]').forEach(b=> b.onclick = ()=>{ read(); draft.deck[b.dataset.dec]--; if(draft.deck[b.dataset.dec]<=0) delete draft.deck[b.dataset.dec]; dirty = true; render(); });
    overlay.querySelectorAll('[data-add]').forEach(b=> b.onclick = ()=>{ read(); if(rankAddBlock(b.dataset.add)) return; draft.deck[b.dataset.add] = (draft.deck[b.dataset.add]||0) + 1; q = ''; dirty = true; render(); });
    { const nc = document.getElementById('seNewCard'); if(nc) nc.onclick = ()=>{ read(); overlay.hidden = true;
        cardEditorHooks = {saved: id=>{ if(rankAddBlock(id)) return; draft.deck[id] = (draft.deck[id]||0) + 1; dirty = true; }, closed: ()=>{ overlay.hidden = false; render(); }};
        openCardEditor(null); }; }
    const search = document.getElementById('seSearch');
    search.addEventListener('input', ()=>{ read(); q = search.value; const pos = search.selectionStart; render(); const s2 = document.getElementById('seSearch'); s2.focus(); s2.setSelectionRange(pos, pos); });
    document.getElementById('seSim').onclick = ()=>{ read(); const simLv = cpuAiLevelForNode(mapId, draft), r = simulateSkirmishVsMyDeck(draft, 200, {level: simLv});
      simText = `Your active deck vs this skirmish (${CPU_AI_LABEL[CPU_AI_KEYS[simLv]] || 'Smart'} CPU), 200 games: <b>${Math.round(r.wins/r.n*100)}% wins</b> · ${Math.round(r.losses/r.n*100)}% losses · ${Math.round(r.draws/r.n*100)}% draws · ${r.avgRounds.toFixed(1)} rounds on average${r.wins ? ` · ${Math.round(r.avgCastleLeft*100)}% bramble left when you win` : ''}.`; render(); };
    const simLine = (r, who)=> `${who}, ${r.n} games: <b>${Math.round(r.wins/r.n*100)}% wins</b> · ${Math.round(r.losses/r.n*100)}% losses · ${Math.round(r.draws/r.n*100)}% draws · ${r.avgRounds.toFixed(1)} rounds on average.`;
    document.getElementById('seSimNew').onclick = ()=>{ read(); let r;
      try{ r = simulateReferenceFight(mapId, draft, 200); }catch(e){ simText = escapeHtml(skirmishCurveErrText(e)); render(); return; }
      skirmishCurveCache[mapId+':'+draft.key] = r.win; delete skirmishCurveNote[mapId+':'+draft.key];
      const tgt = skirmishTargetWinRate(mapId, draft), band = skirmishTargetBand(mapId, draft), defs0 = referenceBaseDefs();
      simText = simLine(Object.assign({}, r, {avgRounds: r.avgRounds || 0}), `The reference deck for Map ${r.deckMap || 0} (cards at Level ${r.level})`) + ` Target for a ${escapeHtml(draft.kind)} here: ~${Math.round(tgt*100)}% (green ${Math.round(band.lo*100)}–${Math.round(band.hi*100)}%).<div class="se-deck-peek">${Object.entries(r.deck).map(([id,k])=> `${escapeHtml((defs0[id]||{}).name||id)} ×${k}`).join(' · ')}</div>`; render(); };
    document.getElementById('seTune').onclick = ()=>{ read();
      const btn = document.getElementById('seTune'); btn.disabled = true; btn.textContent = '🎯 Tuning…';
      setTimeout(()=>{ try{
        const tgt = skirmishTargetWinRate(mapId, draft), G = 80;
        const rate = a=>{ const t = Object.assign({}, draft, {shieldOverride:a}); NODE_MAP_HINT.set(t, mapId);   return simulateReferenceFight(mapId, t, G).win; };
        const before = skirmishCastle(draft).shield;
        let lo = 0, hi = Math.max(20, skirmishCastle(draft).total * 3), best = before, bestR = rate(before);
        for(let it=0; it<8 && lo<=hi; it++){
          const mid = Math.floor((lo+hi)/2), r = rate(mid);
          if(Math.abs(r - tgt) < Math.abs(bestR - tgt)){ best = mid; bestR = r; }
          if(r > tgt) lo = mid + 1; else hi = mid - 1;
        }
        if(best === ruleShieldOf(draft)) delete draft.shieldOverride; else draft.shieldOverride = best; delete draft.armour; delete draft.armourLayers; dirty = true;
        skirmishCurveCache[mapId+':'+draft.key] = bestR;
        const capNote = (bestR < tgt - .1 && best === 0) ? ' Even with no Armour it is too hard: swap a strong card out of the enemy deck.' : (bestR > tgt + .1) ? ' Still too easy at the top of the range: add a stronger card to the enemy deck.' : '';
        simText = `🎯 Skirmish Armour ${before} → <b>${best}</b>: a new player's deck wins about <b>${Math.round(bestR*100)}%</b> (target ~${Math.round(tgt*100)}%).${capNote} Not saved yet.`;
        render();
      }catch(e){ simText = escapeHtml(skirmishCurveErrText(e)); render(); } }, 30);
    };
    { const cb = document.getElementById('seCurveRun'); if(cb) cb.onclick = ()=>{ read(); runSkirmishCurveCheck(mapId, draft); }; }
    document.getElementById('seSave').onclick = async ()=>{
      const rawName = ((document.getElementById('seName')||{}).value||'').trim();
      if(!rawName){ showToast('Give the skirmish a name first.', 'warn'); document.getElementById('seName').focus(); return; }
      if(draft.kind !== 'tutorial' && !Object.keys(draft.deck||{}).length){ showToast('The enemy deck is empty — add at least one card.', 'warn'); return; }
      read();
      const e = nodePatchFor(mapId);
      if(isAddedNode(mapId, draft.key)){ e.added = e.added.map(n=> n.key===draft.key ? JSON.parse(JSON.stringify(draft)) : n); }
      else {
        const base = designedNodeBase(mapId, draft.key), secret = !!secretEntryOf(mapId, draft.key);
        const patch = {}; Object.keys(draft).forEach(k=>{ if(k.charAt(0) === '_' || (secret && SECRET_RUNTIME_FIELDS.includes(k))) return; if(JSON.stringify(draft[k])!==JSON.stringify(base[k])) patch[k] = draft[k]; });
        ['characterId','battleMode','enemyBehaviour','revealDeck','dialogue','loopUnits','rewards','requiresAny','requiresAll','leaders','armour','armourLayers','cardLevels','rules','rating','leaderGrant','ai','enemyLevel','tutHp'].forEach(k=>{ if(!(k in draft) && (k in base)) patch[k] = null; });
        if(Object.keys(patch).length) e.patches[draft.key] = patch; else delete e.patches[draft.key];
      }
      nodeEdits[mapId]._localAt = Date.now(); persistNodeEdits(); applyNodeEdits();
      const published = await publishNodeEdits(mapId);
      showToast(published ? `☁️ ${draft.name} published — live for every player.` : `💾 ${draft.name} saved in this browser.`, 'ok');
      dirty = false; close();
    };
    document.getElementById('seTest').onclick = ()=>{
      if(expeditionGuardStart(()=> document.getElementById('seTest').onclick())) return;
      read();
      const e = nodePatchFor(mapId);
      const idx = map.nodes.findIndex(n=> n.key===draft.key); const saved = map.nodes[idx]; map.nodes[idx] = JSON.parse(JSON.stringify(draft));
      overlay.hidden = true;
      playSubTab = 'conquest'; switchTab('play');
      const ok = startConquestMatch(mapId, draft.key, {skipEnergyCost:true});
      map.nodes[idx] = saved;
      if(ok && matchState){ matchState.adminTest = true; matchState.reopenSkirmishEditor = {mapId, key: draft.key, draft: JSON.parse(JSON.stringify(draft))}; }
    };
    const reset = document.getElementById('seReset');
    if(reset) reset.onclick = async ()=>{ if(!confirm('Drop every edit to this skirmish?')) return; const e = nodePatchFor(mapId); delete e.patches[draft.key]; persistNodeEdits(); applyNodeEdits(); await publishNodeEdits(mapId); showToast('↺ Skirmish reset.', 'ok'); close(); };
    const del = document.getElementById('seDelete');
    if(del) del.onclick = async ()=>{ if(!confirm('Delete this added skirmish?')) return; const e = nodePatchFor(mapId); e.added = (e.added||[]).filter(n=> n.key!==draft.key); delete e.patches[draft.key];
      const inherit = draft.requires || []; const fix = n=>{ if((n.requires||[]).includes(draft.key)) n.requires = [...new Set(n.requires.filter(k=> k!==draft.key).concat(inherit))]; };
      (e.added||[]).forEach(fix); map.nodes.forEach(n=>{ if(n.key!==draft.key && (n.requires||[]).includes(draft.key) && !isAddedNode(mapId, n.key)){ const pt = e.patches[n.key] = e.patches[n.key] || {}; pt.requires = [...new Set(n.requires.filter(k=> k!==draft.key).concat(inherit))]; } });
      e.retired = [...new Set((e.retired||[]).concat(draft.key))]; persistNodeEdits(); applyNodeEdits(); await publishNodeEdits(mapId); conquestSelectedNodeKey = null; showToast('🗑 Skirmish deleted.', 'ok'); close(); };
  };
  overlay.onclick = ev=>{ if(ev.target===overlay){ if(dirty && !confirm('Close without saving your changes?')) return; close(); } };
  overlay.onkeydown = ev=>{ if(ev.key==='Escape'){ ev.stopPropagation(); if(dirty && !confirm('Close without saving your changes?')) return; close(); } };
  render();
  setTimeout(()=>{ const f = document.getElementById('seName'); if(f) f.focus(); }, 30);
}
function proEntryIdOf(mapId){ const m = CONQUEST_MAPS.find(x=> x.id === mapId); return m && m.sub && !proMapEntries()[mapId] ? m.parent : mapId; }
function proFightsOf(mapId){ const id = proEntryIdOf(mapId), ent = proMapEntries()[id];
  return ent ? proEntriesOf(ent).map(e=> proNodeOf(id, e, ent)) : []; }
function refPlayToggleHTML(){
  const p = refPlayPrefs(), ids = refSetIds();
  return `<div class="pref-toggle" style="display:flex; flex-wrap:wrap; gap:6px 12px; align-items:center; margin:6px 0;"><label class="admin-toggle-label"><input type="checkbox" data-pref-on ${p.on ? 'checked' : ''}> 🎯 ${escapeHtml(TX('ui.pref-toggle'))}</label>
    <label class="panel-sub">${escapeHtml(TX('ui.pref-set'))} <select data-pref-set>${ids.map(id=> `<option value="${escapeAttr(id)}" ${id === p.set ? 'selected' : ''}>${escapeHtml(refSetLabelTX(id))}</option>`).join('')}</select></label></div>
    <p class="panel-sub">${escapeHtml(TX('ui.pref-toggle-sub'))}</p>`;
}
function proDeckLineHTML(deck){ const defs = getCardDefs();
  return Object.keys(deck || {}).filter(id=> deck[id] > 0).sort((a, b)=> deck[b] - deck[a] || ((defs[a] || {}).name || a).localeCompare((defs[b] || {}).name || b))
    .map(id=> `<span class="pro-card" title="${escapeAttr((defs[id] || {}).name || id)}">${deck[id]}× ${escapeHtml((defs[id] || {}).icon || '')} ${escapeHtml((defs[id] || {}).name || id)}</span>`).join(''); }
function proFieldHTML(mapId, node){
  const bits = []; try{ skirmishFieldChips(mapId, node).filter(c=> c.on).forEach(c=> bits.push(`${c.icon} ${c.name}`)); }catch(e){}
  const t = node.rules && node.rules.terrain; if(t && t.name) bits.push(`${t.icon || ''} ${t.name} ${ROMAN_TIER[t.tier] || t.tier}`);
  return bits.length ? `<span class="pro-field">${bits.map(b=> `<span>${escapeHtml(b)}</span>`).join('')}</span>` : '';
}
function proRowHTML(mapId, e, node, opts){
  const defs = getCardDefs(), lead = (e.leaders || []).filter(id=> defs[id]).map(id=> defs[id].name).join(', ');
  const score = e.source && e.source.score != null ? TX('ui.pro-score', {n: Math.round(e.source.score * 1000) / 10}) : '';
  const vs = e.h2h ? TX('ui.pro-vs1', {elo: (e.h2h.elo >= 0 ? '+' : '') + e.h2h.elo}) : '';
  return `<div class="pro-row" data-pro-key="${escapeAttr(e.id)}"><div class="pro-row-head"><b class="pro-id">🏆 ${escapeHtml(e.id)}</b>${score ? `<span class="pro-stat">${escapeHtml(score)}</span>` : ''}${vs ? `<span class="pro-stat" title="${escapeAttr(e.h2h.p != null ? Math.round(e.h2h.p * 1000) / 10 + '% · ' + e.h2h.n : '')}">${escapeHtml(vs)}</span>` : ''}${lead ? `<span class="pro-stat">${escapeHtml(TX('ui.pro-leader', {name: lead}))}</span>` : ''}
    <span class="pro-acts"><button type="button" class="btn small primary" data-pro-start="${escapeAttr(e.id)}">▶ ${escapeHtml(TX('ui.pro-fight'))}</button>${opts && opts.compact ? '' : `<button type="button" class="btn small ghost" data-pro-copy="${escapeAttr(e.id)}" title="${escapeAttr(proLinkFor(e.id))}">🔗 ${escapeHtml(TX('ui.pro-copy-link'))}</button>`}</span></div>
    ${opts && opts.compact ? '' : `<div class="pro-deck">${e.skirm ? escapeHtml(TX('ui.pref-xref-vs') + ' ' + TX(e.weak ? 'ui.bal11-wk-enemy' : 'ui.ui10-skirm-enemy')) : proDeckLineHTML(node.deck)}</div>`}</div>`;
}
function proFightsAdminHTML(){
  const ents = proMapEntries(), ids = Object.keys(ents).sort((a, b)=> (ents[a].map || 0) - (ents[b].map || 0));
  const body = ids.length ? ids.map(id=>{ const ent = ents[id], map = CONQUEST_MAPS.find(m=> m.id === id); if(!map) return ''; const nodes = proFightsOf(id);
    const xk = xrefKeyOf(id);
    const xrow = xk ? `<div class="pro-row" data-pro-key="${escapeAttr(xk)}"><div class="pro-row-head"><b class="pro-id">🎯 ${escapeHtml(xk)}</b><span class="pro-stat">${escapeHtml(TX('ui.pref-xref-row'))}</span><span class="pro-acts"><button type="button" class="btn small primary" data-pro-start="${escapeAttr(xk)}">▶ ${escapeHtml(TX('ui.pro-fight'))}</button></span></div></div>` : '';
    return `<div class="pro-map"><div class="pro-map-head"><b>${escapeHtml(TX('ui.pro-map', {n: ent.map, name: map.name}))}</b>${nodes[0] ? proFieldHTML(id, nodes[0]) : ''}</div>${proEntriesOf(ent).map((e, i)=> proRowHTML(id, e, nodes[i])).join('')}${xrow}</div>`; }).join('')
    : `<p class="panel-sub">${escapeHtml(TX('ui.pro-none'))}</p>`;
  return `<div class="panel admin-subpanel pro-admin" id="adminProFights"><h3>🏆 ${escapeHtml(TX('ui.pro-title'))}</h3><p class="panel-sub">${escapeHtml(TX('ui.pro-admin-sub'))}</p>${adminModeEnabled ? refPlayToggleHTML() : ''  }${body}</div>`;
}
function proEditorRowHTML(mapId){
  const nodes = proFightsOf(mapId); if(!nodes.length) return '';
  const id = proEntryIdOf(mapId), ent = proMapEntries()[id] || {};
  return `<fieldset class="se-wide pro-editor"><legend>🏆 ${escapeHtml(TX('ui.pro-editor'))}</legend>${proEntriesOf(ent).map((e, i)=> proRowHTML(id, e, nodes[i], {compact: true})).join('')}</fieldset>`;
}
function openMapEditsList(mapId){
  const map = CONQUEST_MAPS.find(m=> m.id===mapId); if(!map) return;
  let overlay = document.getElementById('mapEditsOverlay');
  if(!overlay){ overlay = document.createElement('div'); overlay.id = 'mapEditsOverlay'; overlay.className = 'modal-overlay'; document.body.appendChild(overlay); }
  const close = ()=>{ overlay.hidden = true; overlay.innerHTML = ''; if(currentTab==='play' && !matchState) renderPlay(); };
  const finish = async (msg, nodes, layout)=>{
    persistNodeEdits(); applyNodeEdits();
    const ok = [nodes ? await publishNodeEdits(mapId) : null, layout ? await publishMapLayout(mapId) : null].filter(v=> v!==null);
    showToast(msg + (ok.length && ok.every(Boolean) ? (' ' + TX('toast.live-for-every-player')) : (' ' + TX('toast.in-this-browser'))), 'ok');
    if(conquestSelectedNodeKey && !map.nodes.some(n=> n.key===conquestSelectedNodeKey)) conquestSelectedNodeKey = null;
  };
  const dropAdded = (e, key)=>{ e.added = (e.added||[]).filter(n=> n.key!==key); delete e.patches[key]; e.retired = [...new Set((e.retired||[]).concat(key))];
    Object.values(e.patches).forEach(p=>{ if(Array.isArray(p.requires)) p.requires = p.requires.filter(k=> k!==key); }); (e.added||[]).forEach(n=>{ n.requires = (n.requires||[]).filter(k=> k!==key); }); };
  const render = ()=>{
    const items = mapEditList(map);
    if(!items.length){ close(); return; }
    overlay.innerHTML = `<div class="modal map-edits" role="dialog" aria-modal="true" aria-label="Edits to ${escapeAttr(map.name)}">
      <div class="modal-head-row"><h2>📝 Edits to ${escapeHtml(map.name)}</h2><button type="button" class="modal-close-btn" id="meClose" aria-label="Close">✕</button></div>
      <p class="se-mode ${cloudCardAdmin ? 'is-live' : ''}">${cloudCardAdmin ? '☁️ A revert is published for every player.' : '💾 Reverts apply in this browser only.'}</p>
      <ul class="me-list">${items.map((it, i)=> `<li><div><b>${escapeHtml(it.label)}</b><small>${escapeHtml(it.detail)}</small></div>
        ${it.type!=='layout' ? `<button type="button" class="btn small ghost" data-meopen="${i}">Open</button>` : ''}
        <button type="button" class="btn small ghost" data-merevert="${i}">${it.type==='added' ? '🗑 Delete' : '↺ Revert'}</button></li>`).join('')}</ul>
      <div class="se-actions"><span style="flex:1"></span><button type="button" class="btn" id="meRevertAll">↺ Revert all</button></div>
    </div>`;
    overlay.hidden = false;
    document.getElementById('meClose').onclick = close;
    overlay.querySelectorAll('[data-meopen]').forEach(b=> b.onclick = ()=>{ const it = items[+b.dataset.meopen]; close(); openSkirmishEditor(mapId, it.key); });
    overlay.querySelectorAll('[data-merevert]').forEach(b=> b.onclick = async ()=>{
      const it = items[+b.dataset.merevert], e = nodePatchFor(mapId);
      if(!confirm(it.type==='added' ? TX('dialog.delete-the-added-skirmish', {label: it.label}) : TX('dialog.revert-to-the-original', {label: it.label}))) return;
      if(it.type==='layout'){ delete mapLayoutOverrides[mapId]; await finish('↺ Layout reverted', false, true); }
      else { if(it.type==='added') dropAdded(e, it.key); else delete e.patches[it.key]; await finish(it.type==='added' ? '🗑 Skirmish deleted' : '↺ Skirmish reverted', true, false); }
      render();
    });
    document.getElementById('meRevertAll').onclick = async ()=>{
      const nAdded = items.filter(it=> it.type==='added').length;
      if(!confirm(TX('dialog.revert-every-edit-to', {name: map.name, v2: nAdded ? ` This also deletes ${nAdded} added skirmish${nAdded>1?'es':''}.` : ''}))) return;
      const e = nodePatchFor(mapId), hadNodes = items.some(it=> it.type!=='layout'), hadLayout = !!mapLayoutOverrides[mapId];
      const retired = [...new Set((e.retired||[]).concat((e.added||[]).map(n=> n.key)))];
      nodeEdits[mapId] = retired.length ? {patches:{}, added:[], retired} : undefined; if(!retired.length) delete nodeEdits[mapId];
      if(hadLayout) delete mapLayoutOverrides[mapId];
      await finish(`↺ ${map.name} back to the original`, hadNodes, hadLayout);
      close();
    };
  };
  overlay.onclick = ev=>{ if(ev.target===overlay) close(); };
  overlay.onkeydown = ev=>{ if(ev.key==='Escape'){ ev.stopPropagation(); close(); } };
  render();
  setTimeout(()=>{ const f = overlay.querySelector('.me-list button'); if(f) f.focus(); }, 30);
}
async function sendWorldEvent(kind, title, body, hours){
  if(!sbClient || !cloudCardAdmin) return {ok:false, why:'Sign in as an admin first.'};
  const row = {kind, title: String(title||'').slice(0, 140), body: body ? String(body).slice(0, 600) : null, expires_at: hours ? new Date(Date.now() + hours*3600*1000).toISOString() : null};
  const { error } = await sbClient.from('world_events').insert(row);
  return error ? {ok:false, why: /relation|does not exist|schema cache/i.test(error.message||'') ? 'The world_events table is not set up yet (needs "apply it").' : (error.message||'Error')} : {ok:true};
}
function raidRewardDefaults(def){ def.rewards = def.rewards || {}; def.rewards.kill = def.rewards.kill || {}; def.rewards.tiers = def.rewards.tiers || {}; return def.rewards; }
function simulateRaidPart(def, part, strip, n){
  if(def.trench && TrenchM){
    const cfg = TrenchM.trenchConfig(def, part, strip ? {rules:[{stripAbilities:true}]} : null);
    let total = 0, over = 0, walls = 0;
    for(let i=0;i<n;i++){
      const rows = [0,1,2].map(k=> k===1 ? {deck: Object.assign({}, myDeckCounts), name:'You'} : {deck: Ghosts.generateGhostDeck(getCardDefs(), (i+k)%7, 900+i*13+k), name:'Stand-in'});
      const r = TrenchM.runTrench({makeSimEngine, defs: getCardDefs(), seed: 7700+i, rows, cfg, bossName: part.name});
      if(r.overwhelmed) over++; if(r.wallBroken) walls++;
      total += RaidM.contributionFor(def, r.dealt, r.overwhelmed, part);
    }
    return {n, avg: total/n, overwhelmPct: over/n*100, wallPct: walls/n*100, trench: true};
  }
  let defs = getCardDefs(), deck = Object.assign({}, (part.fight||{}).deck||{});
  if(strip){ defs = Object.assign({}, defs); const d2 = {}; Object.keys(deck).forEach(id=>{ if(!defs[id]) return; const nid = id+'~exposed'; defs[nid] = Object.assign({}, defs[id], {id:nid, effects:{}}); d2[nid] = deck[id]; }); deck = d2; }
  const castle = (part.fight||{}).castleHp || 200;
  const myChar = myCastleDef();
  let total = 0, over = 0;
  for(let i=0;i<n;i++){
    const engine = makeSimEngine(defs, seededRng(7700+i), {recordEvents:false, suddenDeathCastles:false});
    const sideOf = id=> id===1?'A':'B', stats = {};
    const P = {1: engine.newPlayer(1, myDeckCounts, myChar), 2: engine.newPlayer(2, deck, {id:'sim-raid', name: part.name, health: brambleHp(castle), effects:{}})};
    P[2].loopCards = [];
    engine.draw(P[1], 3, 'A', stats, null); engine.draw(P[2], 3, 'B', stats, null);
    let lastSig = null, stalled = 0;
    const rounds = RaidM.fightRounds(def, part);
    for(let r=1; r<=rounds; r++){
      engine.setSuddenDeath(r >= SUDDEN_DEATH_ROUND && rounds > SUDDEN_DEATH_ROUND, r >= SUDDEN_DEATH_CASTLE_ROUND ? 2 : 1);
      [1,2].forEach(p=>{ P[p].playedThisTurn = false; P[p].discardUsedThisTurn = false; });
      engine.aiTakeTurn(P, sideOf, 1, stats, null); engine.aiTakeTurn(P, sideOf, 2, stats, null);
      if(engine.resolveCombat(P, sideOf, stats, null, r%2===0 ? 1 : 2)) break;
      const sig = boardSignature(P); stalled = (sig===lastSig && noActionsLeft(P)) ? stalled+1 : 0; lastSig = sig; if(stalled>=2) break;
      engine.draw(P[1], 1, 'A', stats, null); engine.draw(P[2], 1, 'B', stats, null);
    }
    const ow = P[2].hq.hp <= 0; if(ow) over++;
    total += RaidM.contributionFor(def, castle - Math.max(0, P[2].hq.hp), ow, part);
  }
  return {n, avg: total/n, overwhelmPct: over/n*100};
}
function openRaidEditor(raidId){
  if(!RaidM) return;
  const src = allRaidDefs().find(d=> d.id===raidId); if(!src) return;
  let overlay = document.getElementById('raidEditorOverlay');
  if(!overlay){ overlay = document.createElement('div'); overlay.id = 'raidEditorOverlay'; overlay.className = 'modal-overlay'; document.body.appendChild(overlay); }
  const draft = JSON.parse(JSON.stringify(src));
  draft.parts = draft.parts || []; draft.stages = draft.stages || []; draft.scoring = draft.scoring || {}; draft.standIns = draft.standIns || {}; draft.cost = draft.cost || {};
  raidRewardDefaults(draft);
  let openPart = draft.parts[0] ? draft.parts[0].id : null, q = '', simText = {}, dirty = false;
  const close = ()=>{ overlay.hidden = true; overlay.innerHTML = ''; if(currentTab==='play' && playSubTab==='raid' && !matchState) renderRaidSubTab(document.getElementById('playSubBody')); };
  const num = (v, d)=>{ const n = Number(v); return isFinite(n) ? n : d; };
  const render = ()=>{
    const defs = getCardDefs();
    const errs = RaidM.validateRaid(draft, defs);
    const st = RaidM.raidState(Object.assign({}, draft, {standIns:{perDayPct:0}}), [], Date.now());
    const P = draft.parts.find(p=> p.id===openPart);
    const deck = P ? ((P.fight = P.fight || {}).deck = P.fight.deck || {}) : {};
    const matches = (!P || q.trim().length < 2) ? [] : Object.keys(defs).filter(id=> !defs[id].test && defs[id].name.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 18);
    const rw = draft.rewards;
    const tierRow = t=> `<div class="se-wide re-tier"><b>${({top1:TX('ui.i2-top-n', {n: 1}),top10:TX('ui.i2-top-n', {n: 10}),top50:TX('ui.i2-top-n', {n: 50}),participant:'Participant'})[t]}</b>${['gold', 'dust', 'metal'].map(k=> `<label>+${k}<input type="number" min="0" data-tier-n="${t}" data-cur="${k}" value="${(rw.tiers[t]||{})[k]||0}"></label>`).join('')}<label>title<input data-tier-title="${t}" value="${escapeAttr((rw.tiers[t]||{}).title||'')}"></label></div>`;
    const pr = RaidM.participationRules(draft);
    const keepScroll = (overlay.querySelector('.se-body') || {}).scrollTop || 0;
    overlay.innerHTML = `<div class="modal skirmish-editor raid-editor" role="dialog" aria-label="Raid editor">
      <div class="modal-head-row"><h2>🛠️ ${escapeHtml(draft.icon||'')} ${escapeHtml(draft.name||'Raid')} <span class="se-key">${escapeHtml(draft.id)}${raidDefEdits[draft.id] ? ' · edited' : ''}</span></h2><button class="modal-close-btn" id="reClose" aria-label="Close">✕</button></div>
      ${errs.length ? `<div class="re-errs">⚠️ ${errs.map(escapeHtml).join(' · ')}</div>` : ''}
      <div class="se-body">
      <!-- 2026-10-19 (package RO, owner 00:22: "Furnish the Raid edit window more. Then make it scrollable"): the content scrolls in .se-body
           (the .skirmish-editor shell hides overflow), grouped: general, tickets and respawn, tuning, field, parts, stages, scoring,
           taking part and rewards, ally decks -->
      <h3 class="se-h">General</h3>
      <div class="se-grid">
        <label>Name<input id="reName" value="${escapeAttr(draft.name||'')}"></label>
        <label>Icon<input id="reIcon" value="${escapeAttr(draft.icon||'')}" maxlength="4"></label>
        <label>Turns per fight<input id="reRounds" type="number" min="3" max="40" value="${draft.fightRounds||RaidM.FIGHT_ROUNDS_DEFAULT||20}"></label>
        <label>Art (image path)<input id="reArt" value="${escapeAttr(draft.art||'')}" placeholder="art/raids/<id>.png"></label>
        <label class="se-chk"><input type="checkbox" id="reTrench" ${draft.trench?'checked':''}> Trench fights (3 rows a side)</label>
        ${draft.trench ? `<label>Trench wall HP<input id="reWall" type="number" min="5" max="999" value="${draft.trench.wallHp||45}"></label>` : ''}
        <label class="se-chk"><input type="checkbox" id="reLive" ${draft.live!==false?'checked':''}> Live this week</label>
        <label class="se-wide">Blurb<input id="reBlurb" value="${escapeAttr(draft.blurb||'')}"></label>
      </div>
      <h3 class="se-h">Tickets, Energy, respawn and instances</h3>
      <div class="se-grid">
        <label title="Raid tickets one fight takes. Players hold up to ${RAID_POINTS_MAX}, +1 a day.">Tickets per fight<input id="reCostRp" type="number" min="0" max="5" value="${draft.cost.raidPoints != null ? draft.cost.raidPoints : 1}"></label>
        <label title="Energy a fight takes on a part with none of its own (1-6).">Energy per fight (default)<input id="reCostEn" type="number" min="1" max="6" value="${draft.cost.energy||4}"></label>
        <label title="The boss bramble's Shield on a fresh raid; it falls with the part's Health. 0 = off.">Shield<input id="reShield" type="number" min="0" max="999" value="${RaidM.raidShieldMax ? RaidM.raidShieldMax(Object.assign({}, draft, {parts: []}), null) : 50}"></label>
        <label title="Hours after a kill until the raid returns at full Health (1-168).">Respawn after a kill (hours)<input id="reRespawn" type="number" min="1" max="168" value="${draft.respawnHours||RaidM.RESPAWN_HOURS_DEFAULT}"></label>
        <label title="Players in one instance before the next opens (10-1000).">Players per instance<input id="reInstCap" type="number" min="10" max="1000" value="${RaidM.instanceCap(draft)}"></label>
        ${adminModeEnabled ? `<div class="se-wide re-restart"><button type="button" class="btn small" id="reRestart">${escapeHtml(TX('ui.raid-restart'))}</button><small class="panel-sub">Every instance starts a fresh life now, at full Health (live once the raid-ops SQL is applied; this browser only until then).</small></div>` : ''}
      </div>
      <h3 class="se-h">Tuning</h3>
      <div class="se-grid">
        <label title="The boss unit's Health on a fresh raid; it falls with the raid's Health.">Boss unit Health, fresh raid<input id="reBossHpBonus" type="number" min="0" max="1000" value="${draft.bossHpBonusMax||0}"></label>
        <label title="Leader cost cap in points: Lumber 1, Stone 2, Metal 3 each. 0 = no cap.">Leader cost cap (points)<input id="reLeaderCap" type="number" min="0" max="99" value="${draft.leaderCostCap||0}"></label>
        <label title="Below this much bramble damage an attempt pays a pittance (2026-10-19)">Paying damage (min)<input id="reMinDmg" type="number" min="1" max="9999" value="${draft.minDamage||120}"></label>
        ${(()=>{ const t = draft.tuning || {}, rf = t.reinforce || {}, D = RAID_TUNE_DEFAULTS; 
          return `<label title="The boss's cards fight at this % of their printed Attack">Boss Attack %<input id="reTAtk" type="number" min="5" max="200" value="${Math.round((t.bossAtkPct != null ? t.bossAtkPct : D.bossAtkPct) * 100)}"></label>
        <label title="The boss's cards fight at this % of their printed Health">Boss Health %<input id="reTHp" type="number" min="5" max="200" value="${Math.round((t.bossHpPct != null ? t.bossHpPct : D.bossHpPct) * 100)}"></label>
        <label title="Extra Health on the raiders' merged bramble">Raiders' bramble +Health<input id="reTCastle" type="number" min="0" max="999" value="${t.raiderCastleBonus || 0}"></label>
        <label title="How many of your two CPU allies play a card each turn">Allies playing a turn<input id="reTAllies" type="number" min="1" max="2" value="${t.alliesPerTurn || D.alliesPerTurn}"></label>
        <label title="The boss calls in Commons every N turns">Commons every N turns<input id="reTRfEvery" type="number" min="1" max="10" value="${rf.every || 1}"></label>
        <label title="The most Commons the boss calls in at once">Commons per call (max)<input id="reTRfMax" type="number" min="0" max="2" value="${rf.max != null ? rf.max : (RaidM.REINFORCE || {}).max || 2}"></label>
        <label title="The boss plays a card into each back row every turn; a row holding this many waits.">Boss row cap<input id="reTRowCap" type="number" min="0" max="7" value="${t.rowCap != null ? t.rowCap : D.rowCap}"></label>
        <label title="Boss cards weaken as the part's Health falls, down to this % of their stats.">Boss weakest %<input id="reTWeak" type="number" min="10" max="100" value="${Math.round((RaidM.weakenFloor ? RaidM.weakenFloor(draft) : 0.6) * 100)}"></label>`; })()}
      </div>
      ${(()=>{ 
        const rows = fieldConditionRows(draft.fieldRules || {}), pool = (draft.commonPool || []).join(', ');
        return `<h3 class="se-h">Field effects <small>every part fights under these; they show as Environment cards</small></h3>
        <div class="se-fx-list re-fx">${rows.map(r=> `<span class="se-fx-chip"><span aria-hidden="true">${r.icon}</span> <b>${escapeHtml(r.name)}</b> <small>${escapeHtml(r.short||'')}</small><button type="button" class="se-fx-x" data-rfx-del="${escapeAttr(r.key)}" aria-label="Remove ${escapeAttr(r.name)}">✕</button></span>`).join('') || '<i class="panel-sub">None</i>'}
          <select id="reFxAdd" aria-label="Add a field effect"><option value="">＋ Add a field effect…</option>${FIELD_EFFECTS.filter(f=> f.rules && !f.arenaOnly && f.group !== 'gift' && f.group !== 'fogOfWar'  ).map(f=> `<option value="${escapeAttr(f.id)}">${escapeHtml(f.icon + ' ' + f.name)}</option>`).join('')}</select></div>
        <label class="se-wide re-pool">Commons the boss calls in (card ids, comma-separated; blank = from its decks' types)<input id="reCommonPool" value="${escapeAttr(pool)}" placeholder="${escapeAttr((RaidM.raidCommonPool ? RaidM.raidCommonPool(Object.assign({}, draft, {commonPool:null}), draft.parts[0], getCardDefs()) : []).slice(0, 6).join(', '))}"></label>`; })()}
      <h3 class="se-h">Parts · ${st.total.toLocaleString(raidLocale())} HP in all</h3>
      <div class="re-parts">${draft.parts.map(p=> `<button type="button" class="re-part-tab ${p.id===openPart?'on':''}" data-open-part="${escapeAttr(p.id)}">${escapeHtml(p.icon||'🎯')} ${escapeHtml(p.name||p.id)}<small>${p.bars}×${(p.barHp||0).toLocaleString(raidLocale())}${(p.lockedUntil||[]).length?' 🔒':''}</small></button>`).join('')}<button type="button" class="btn small" id="reAddPart">＋ Part</button></div>
      ${P ? `<div class="se-grid re-part">
        <label>Part name<input data-pf="name" value="${escapeAttr(P.name||'')}"></label>
        <label>Icon<input data-pf="icon" value="${escapeAttr(P.icon||'')}" maxlength="4"></label>
        <label>HP bars<input data-pf="bars" type="number" min="1" max="20" value="${P.bars||1}"></label>
        <label>HP per bar<input data-pf="barHp" type="number" min="1000" step="1000" value="${P.barHp||50000}"></label>
        <label>Fight bramble HP<input data-pf="castleHp" type="number" min="10" max="9999" value="${P.fight.castleHp||200}"></label>
        <label>Turns (blank = raid default)<input data-pf="rounds" type="number" min="3" max="40" value="${P.fight.rounds||''}"></label>
        <label title="Energy a fight on this part takes (1-6; blank = the raid's)">Energy per fight (blank = raid)<input data-pf="energy" type="number" min="1" max="6" value="${(P.cost||{}).energy||''}"></label>
        <label title="This part's bramble Shield on a fresh raid (0-999; 0 = off; blank = the raid's).">Shield (blank = raid)<input data-pf="shield" type="number" min="0" max="999" value="${P.shield != null && P.shield !== '' ? P.shield : ''}"></label>
        <div class="se-wide se-req"><span>Locked until these fall:</span>${draft.parts.filter(o=> o.id!==P.id).map(o=> `<label class="se-chk"><input type="checkbox" data-lock="${escapeAttr(o.id)}" ${(P.lockedUntil||[]).includes(o.id)?'checked':''}> ${escapeHtml(o.name||o.id)}</label>`).join('') || '<i>no other parts</i>'}</div>
        <label>Raid damage per HP (blank = raid)<input data-pf="perHp" type="number" min="1" value="${(P.scoring||{}).perInFightHp||''}"></label>
      </div>
      ${draft.trench ? (()=>{ const T = P.trench || {}; const rl = T.rules || {};
        return `<h3 class="se-h">${escapeHtml(P.name||P.id)} in the trenches</h3>
        <div class="se-grid">
          <label>Wall HP (blank = raid)<input data-pt="wallHp" type="number" min="5" max="999" value="${T.wallHp||''}"></label>
          <label>Your units: extra Wait<input data-pt="waitDelta" type="number" min="0" max="3" value="${rl.waitDelta||0}"></label>
          <label>Boss units dodge %<input data-pt="illusory" type="number" min="0" max="90" value="${Math.round((rl.illusory||0)*100)}"></label>
          <label class="se-chk"><input type="checkbox" data-pt="shield" ${T.shieldWhileEntities?'checked':''}> Bramble shielded while entities stand</label>
        </div>
        <div class="re-list"><b>Special attacks</b>${(T.attacks||[]).map((a,i)=> `<div class="re-li"><input data-at-name="${i}" value="${escapeAttr(a.name||'')}" placeholder="Name"><select data-at-pat="${i}"><option value="column" ${a.pattern==='column'?'selected':''}>Whole column (telegraphed)</option><option value="frontRow" ${a.pattern==='frontRow'?'selected':''}>Whole front row</option><option value="single" ${a.pattern==='single'?'selected':''}>${escapeHtml(TX('ui.eq2-pat-single'))}</option></select><label>dmg<input type="number" min="0" max="99" data-at-dmg="${i}" value="${a.dmg||0}"></label><label>every<input type="number" min="1" max="12" data-at-every="${i}" value="${a.every||1}"></label><button type="button" class="btn small ghost" data-at-del="${i}" aria-label="Remove this special attack" title="Remove this special attack">✕</button></div>`).join('')}<button type="button" class="btn small" id="reAddAttack">＋ Attack</button></div>
        <div class="re-list"><b>Entities on the boss board</b>${(T.entities||[]).map((e,i)=> `<div class="re-li"><input data-en-icon="${i}" value="${escapeAttr(e.icon||'')}" maxlength="4" class="re-ico"><input data-en-name="${i}" value="${escapeAttr(e.name||'')}" placeholder="Name"><label>atk<input type="number" min="0" max="99" data-en-atk="${i}" value="${e.attack||0}"></label><label>hp<input type="number" min="1" max="999" data-en-hp="${i}" value="${e.health||20}"></label><label>armour<input type="number" min="0" max="20" data-en-armor="${i}" value="${e.armor||0}"></label><label>+armour per ally<input type="number" min="0" max="10" data-en-aura="${i}" value="${e.aura||0}"></label><button type="button" class="btn small ghost" data-en-del="${i}" aria-label="Remove this entity" title="Remove this entity">✕</button></div>`).join('')}${(T.entities||[]).length < 5 ? `<button type="button" class="btn small" id="reAddEntity">＋ Entity</button>` : ''}</div>`; })() : ''}
      <h3 class="se-h">${escapeHtml(P.name||P.id)} deck · ${Object.values(deck).reduce((t,n)=> t+n, 0)} cards</h3>
      <div class="se-deck">${Object.keys(deck).length ? Object.keys(deck).map(id=> `<div class="se-row"><span class="se-card">${defs[id] ? (defs[id].icon||'')+' '+escapeHtml(defs[id].name) : escapeHtml(id)+' (missing)'}</span><span class="se-stat">${defs[id] ? defs[id].attack+'/'+defs[id].health : ''}</span>
        <button type="button" class="btn small" data-dec="${escapeAttr(id)}" aria-label="One fewer ${escapeAttr(defs[id] ? defs[id].name : id)}">−</button><b class="se-n">${deck[id]}</b><button type="button" class="btn small" data-inc="${escapeAttr(id)}" aria-label="One more ${escapeAttr(defs[id] ? defs[id].name : id)}">+</button></div>`).join('') : '<p class="panel-sub">Empty — add cards below.</p>'}</div>
      <input data-text-filter autocomplete="off" type="text" id="reSearch" placeholder="Search a card to add to this part's deck…" value="${escapeAttr(q)}">
      <div class="nr-results">${matches.map(id=> `<button type="button" class="nr-result" data-add="${escapeAttr(id)}"><span>${defs[id].icon||''} ${escapeHtml(defs[id].name)}</span><span class="nr-src">${defs[id].attack}/${defs[id].health}</span></button>`).join('')}</div>
      <div class="re-part-actions"><button type="button" class="btn small" id="reSim">📊 Simulate 100 attempts vs my deck</button>${draft.stages.some(s=> RaidM.stageRules(s).stripAbilities) ? `<button type="button" class="btn small" id="reSimExposed">📊 …as Exposed</button>` : ''}<span style="flex:1"></span><button type="button" class="btn small ghost" id="reDelPart">🗑 Remove part</button></div>
      ${simText[P.id] ? `<div class="se-sim">${simText[P.id]}</div>` : ''}` : ''}
      <h3 class="se-h">Stages (as total HP falls)</h3>
      <div class="re-stages">${draft.stages.map((s,i)=>{ const sr = RaidM.stageRules(s), raw = Object.assign({}, ...[].concat(s.rules || []).filter(r=> r && typeof r === 'object')), fv = raw.field;
        const fx = FIELD_EFFECTS.filter(f=> f.rules && !f.arenaOnly && f.group !== 'gift' && f.group !== 'fogOfWar'  ), keep = fv && (typeof fv !== 'string' || !fx.some(f=> f.id === fv));
        return `<div class="re-stage"><input data-st-name="${i}" value="${escapeAttr(s.name||'')}" placeholder="Stage name"><label>below<input type="number" min="0" max="99.9" step="0.1" data-st-at="${i}" value="${+(s.at*100).toFixed(2)}">%</label><label class="se-chk"><input type="checkbox" data-st-strip="${i}" ${sr.stripAbilities?'checked':''}> strips enemy abilities</label>
          <label title="Every boss card (its deck, boss unit, guards and Commons) gains this much Attack">boss +Attack<input type="number" min="-20" max="50" data-st-batk="${i}" value="${sr.bossAtk||0}"></label>
          <label title="Every boss card gains this much Health">boss +Health<input type="number" min="-50" max="200" data-st-bhp="${i}" value="${sr.bossHp||0}"></label>
          <label title="Extra strikes by the boss's back two rows at each round start (half their Attack).">extra back-row strikes<input type="number" min="0" max="3" data-st-volley="${i}" value="${sr.extraVolley||0}"></label>
          <label title="Your bramble's max Health changes by this % (-10 = 10% less)">your bramble %<input type="number" min="-90" max="200" data-st-castle="${i}" value="${sr.castleHpPct||0}"></label>
          <label title="Extra Energy a fight takes in this stage (the part's Energy + this, kept to 1-6)">+Energy<input type="number" min="-5" max="5" data-st-energy="${i}" value="${s.energyAdd||0}"></label>
          <label>field<select data-st-field="${i}"><option value="">none</option>${keep ? `<option value="__keep" selected>${escapeHtml(typeof fv === 'string' ? fv : 'custom rules')} (kept)</option>` : ''}${fx.map(f=> `<option value="${escapeAttr(f.id)}" ${fv === f.id ? 'selected' : ''}>${escapeHtml(f.icon + ' ' + f.name)}</option>`).join('')}</select></label>
          <button type="button" class="btn small ghost" data-st-del="${i}" aria-label="Remove this stage" title="Remove this stage">✕</button>
          <small class="panel-sub re-stage-desc">${escapeHtml(raidStageText(s) || 'No rules: the stage is only a name.')}</small></div>`; }).join('')}<button type="button" class="btn small" id="reAddStage">＋ Stage</button></div>
      <h3 class="se-h">Scoring &amp; rewards</h3>
      <div class="se-grid">
        <label>Raid damage per bramble HP<input id="reRate" type="number" min="1" value="${draft.scoring.perInFightHp||RaidM.SCORING_DEFAULTS.perInFightHp}"></label>
        <label>Cap per fight<input id="reCap" type="number" min="100" step="100" value="${draft.scoring.cap||RaidM.SCORING_DEFAULTS.cap}"></label>
        <label><span title="A win's raid damage, before the rank multiplier (2026-10-19, package RB: 1,000, was 10,000)">Win (bramble destroyed)</span><input id="reOver" type="number" min="100" step="100" value="${draft.scoring.overwhelmCap||RaidM.SCORING_DEFAULTS.overwhelmCap}"></label>
        <label>Stand-in raiders % per day<input id="reStand" type="number" min="0" max="50" value="${draft.standIns.perDayPct||0}"></label>
      </div>
      <h3 class="se-h">Taking part and rewards <small>per life of the raid</small></h3>
      <div class="se-grid">
        <label title="Fights and raid damage a participant needs in that raid life to earn a reward.">Taking part: fights<input id="rePFights" type="number" min="0" max="99" value="${pr.fights}"></label>
        <label>Taking part: damage<input id="rePDmg" type="number" min="0" step="100" value="${pr.damage}"></label>
        <label title="A competent participant gets this % more of every reward, and this % chance of an extra raid card.">Competent: fights<input id="reSFights" type="number" min="0" max="99" value="${pr.strongFights}"></label>
        <label>Competent: damage<input id="reSDmg" type="number" min="0" step="100" value="${pr.strongDamage}"></label>
        <label>Competent: bonus %<input id="reSPct" type="number" min="0" max="200" value="${pr.strongPct}"></label>
        <label title="A leading participant gets this % more of every reward and the extra raid cards.">Leading: fights<input id="reLFights" type="number" min="0" max="99" value="${pr.leadFights}"></label>
        <label>Leading: damage<input id="reLDmg" type="number" min="0" step="1000" value="${pr.leadDamage}"></label>
        <label>Leading: bonus %<input id="reLPct" type="number" min="0" max="300" value="${pr.leadPct}"></label>
        <label>Leading: extra cards<input id="reLCards" type="number" min="0" max="5" value="${pr.leadCards}"></label>
        <label>Kill: gold<input id="reKGold" type="number" min="0" value="${rw.kill.gold||0}"></label>
        <label>Kill: dust<input id="reKDust" type="number" min="0" value="${rw.kill.dust||0}"></label>
        <label>Kill: metal<input id="reKMetal" type="number" min="0" value="${rw.kill.metal||0}"></label>
        <label>Kill: XP<input id="reKXp" type="number" min="0" max="5000" value="${rw.xp != null ? rw.xp : 500}"></label>
        <label title="Reward cards a participant gets when the raid falls (the top 10% one more).">Kill: reward cards<input id="reKCards" type="number" min="0" max="5" value="${rw.cards != null ? rw.cards : 1}"></label>
        <label title="Trophy shards a participant gets at least when the raid falls (x2 Competent, x5 Leading).">Kill: trophy shards (at least)<input id="reKShards" type="number" min="0" max="999" value="${rw.shards != null ? rw.shards : ((RaidM.RAID_REWARD_TABLE || {}).participant || {}).shards || 6}"></label>
        <label title="If it survives: this % of the general rewards (Gold, Dust, Metal, XP)">Held: general %<input id="reComp" type="number" min="0" max="100" value="${rw.failPct != null ? rw.failPct : 50}"></label>
        <label title="If it survives: at most this % of the raid's own rewards, scaled by Health lost.">Held: raid rewards max %<input id="reFailSpec" type="number" min="0" max="100" value="${rw.failSpecialMaxPct != null ? rw.failSpecialMaxPct : 10}"></label>
        ${['top1','top10','top50','participant'].map(tierRow).join('')}
      </div>
      <h3 class="se-h">Ally decks <small>the CPU allies' decks when no other raider's deck is at hand</small></h3>
      <div class="re-list re-allies">${(draft.allyDecks || []).map((a, i)=>{ const ids = Object.keys(a.deck || {}), bad = ids.filter(id=> !defs[id]);
        return `<div class="re-li"><input data-al-name="${i}" value="${escapeAttr(a.name||'')}" placeholder="Name"><input class="re-ally-deck" data-al-deck="${i}" value="${escapeAttr(ids.map(id=> id + ':' + a.deck[id]).join(', '))}" placeholder="card-id:3, other-id:2" aria-label="Deck (card id:count, comma-separated)"><small>${ids.reduce((t, id)=> t + (a.deck[id] | 0), 0)} cards${bad.length ? ` · <b class="re-warn">unknown: ${escapeHtml(bad.join(', '))}</b>` : ''}</small><button type="button" class="btn small ghost" data-al-del="${i}" aria-label="Remove this ally deck" title="Remove this ally deck">✕</button></div>`; }).join('')}<button type="button" class="btn small" id="reAddAlly">＋ Ally deck</button></div>
      </div>
      <div class="se-actions">
        ${RAID_DEFS_BASE.some(d=> d.id===draft.id) ? `<button type="button" class="btn ghost" id="reReset">↺ Reset to original</button>` : ''}
        <span style="flex:1"></span>
        <button type="button" class="btn primary" id="reSave" ${errs.length?'disabled title="Fix the problems above first"':''}>💾 Save${cloudCardAdmin?' & publish':''}</button>
      </div>
    </div>`;
    overlay.hidden = false;
    { const sb = overlay.querySelector('.se-body'); if(sb) sb.scrollTop = keepScroll; }
    wire();
  };
  const read = ()=>{
    const v = id=> (overlay.querySelector('#'+id)||{}).value;
    draft.name = v('reName') || draft.name; draft.icon = v('reIcon') || draft.icon; draft.blurb = v('reBlurb') || '';
    draft.fightRounds = Math.max(3, Math.min(40, Math.round(num(v('reRounds'), RaidM.FIGHT_ROUNDS_DEFAULT || 20)))); draft.roundsV = 2; draft.scaleV = (RaidM && RaidM.RAID_SCALE_V) || 2;
    draft.bossHpBonusMax = Math.max(0, Math.min(1000, Math.round(num(v('reBossHpBonus'), 0))));
    if(overlay.querySelector('#reLeaderCap')){ const lc = Math.max(0, Math.min(99, Math.round(num(v('reLeaderCap'), 0)))); if(lc) draft.leaderCostCap = lc; else delete draft.leaderCostCap; }
    if(overlay.querySelector('#reMinDmg')) draft.minDamage = Math.max(1, Math.round(num(v('reMinDmg'), 120)));
    if(overlay.querySelector('#reTAtk')){ const t = draft.tuning = Object.assign({}, draft.tuning || {});
      t.bossAtkPct = Math.max(0.05, Math.min(2, num(v('reTAtk'), 60) / 100)); t.bossHpPct = Math.max(0.05, Math.min(2, num(v('reTHp'), 70) / 100));
      t.raiderCastleBonus = Math.max(0, Math.min(999, Math.round(num(v('reTCastle'), 0)))); t.alliesPerTurn = Math.max(1, Math.min(2, Math.round(num(v('reTAllies'), 1))));
      t.reinforce = Object.assign({}, t.reinforce || {}, {every: Math.max(1, Math.min(10, Math.round(num(v('reTRfEvery'), 1)))), max: Math.max(0, Math.min(2, Math.round(num(v('reTRfMax'), 2))))});
      t.rowCap = Math.max(0, Math.min(7, Math.round(num(v('reTRowCap'), RAID_TUNE_DEFAULTS.rowCap))));
      if(overlay.querySelector('#reTWeak')) t.weakenFloor = Math.max(0.1, Math.min(1, num(v('reTWeak'), 60) / 100)); }
    const tr = overlay.querySelector('#reTrench');
    if(tr){ if(tr.checked) draft.trench = Object.assign({rows:3, wallHp:45}, draft.trench||{}); else delete draft.trench; }
    if(draft.trench && overlay.querySelector('#reWall')) draft.trench.wallHp = Math.max(5, num(v('reWall'), 45));
    draft.cost.raidPoints = Math.max(0, Math.min(5, Math.round(num(v('reCostRp'), 1)))); draft.cost.energy = Math.max(1, Math.min(6, Math.round(num(v('reCostEn'), 4))));
    if(overlay.querySelector('#reShield')) draft.shield = Math.max(0, Math.min(999, Math.round(num(v('reShield'), 50))));
    if(overlay.querySelector('#reRespawn')) draft.respawnHours = Math.max(1, Math.min(168, Math.round(num(v('reRespawn'), 24))));
    if(overlay.querySelector('#reInstCap')) draft.instanceCap = Math.max(10, Math.min(1000, Math.round(num(v('reInstCap'), RaidM.INSTANCE_CAP_DEFAULT || 250))));
    if(overlay.querySelector('#reArt')){ const a = String(v('reArt') || '').trim(); if(a) draft.art = a; else delete draft.art; }
    if(overlay.querySelector('#rePFights')){ const n = (id, d, hi)=> Math.max(0, Math.min(hi, Math.round(num(v(id), d))));
      const PD = RaidM.PARTICIPATION_DEFAULTS;
      draft.participation = {fights: n('rePFights', 3, 99), damage: n('rePDmg', PD.damage, 1e7), strongFights: n('reSFights', 4, 99), strongDamage: n('reSDmg', PD.strongDamage, 1e7), strongPct: n('reSPct', 20, 200),
        leadFights: n('reLFights', 4, 99), leadDamage: n('reLDmg', PD.leadDamage, 1e8), leadPct: n('reLPct', 40, 300), leadCards: n('reLCards', 1, 5)}; }
    overlay.querySelectorAll('[data-al-name]').forEach(el=>{ const i = +el.dataset.alName, a = (draft.allyDecks || [])[i]; if(!a) return; a.name = el.value;
      const d = overlay.querySelector(`[data-al-deck="${i}"]`); if(d){ const deck = {}; String(d.value).split(',').forEach(x=>{ const m = x.trim().match(/^([\w~-]+)\s*[:x×]\s*(\d+)$/); if(m && +m[2] > 0) deck[m[1]] = Math.min(9, +m[2]); }); a.deck = deck; } });
    const live = overlay.querySelector('#reLive'); if(live) draft.live = live.checked;
    const cp = overlay.querySelector('#reCommonPool'); if(cp){ const ids = cp.value.split(/[\s,]+/).map(x=> x.trim()).filter(Boolean); draft.commonPool = ids; }
    const SD = RaidM.SCORING_DEFAULTS;
    draft.scoring.perInFightHp = Math.max(1, num(v('reRate'), SD.perInFightHp)); draft.scoring.cap = Math.max(1, num(v('reCap'), SD.cap)); draft.scoring.overwhelmCap = Math.max(1, num(v('reOver'), SD.overwhelmCap));
    draft.standIns.perDayPct = Math.max(0, Math.min(50, num(v('reStand'), 0)));
    const rw = draft.rewards;
    rw.kill.gold = Math.max(0, num(v('reKGold'), 0)); rw.kill.dust = Math.max(0, num(v('reKDust'), 0)); rw.kill.metal = Math.max(0, num(v('reKMetal'), 0));
    rw.failPct = Math.max(0, Math.min(100, num(v('reComp'), 50)));
    if(overlay.querySelector('#reFailSpec')) rw.failSpecialMaxPct = Math.max(0, Math.min(100, num(v('reFailSpec'), 10)));
    if(overlay.querySelector('#reKXp')) rw.xp = Math.max(0, Math.min(5000, Math.round(num(v('reKXp'), 500))));
    if(overlay.querySelector('#reKCards')) rw.cards = Math.max(0, Math.min(5, Math.round(num(v('reKCards'), 1))));
    if(overlay.querySelector('#reKShards')) rw.shards = Math.max(0, Math.min(999, Math.round(num(v('reKShards'), 6))));
    overlay.querySelectorAll('[data-tier-n]').forEach(el=>{ const t = el.dataset.tierN, k = el.dataset.cur; rw.tiers[t] = rw.tiers[t] || {}; const g = Math.max(0, Math.round(num(el.value, 0))); if(g) rw.tiers[t][k] = g; else delete rw.tiers[t][k]; });
    overlay.querySelectorAll('[data-tier-title]').forEach(el=>{ const t = el.dataset.tierTitle; rw.tiers[t] = rw.tiers[t] || {}; if(el.value.trim()) rw.tiers[t].title = el.value.trim(); else delete rw.tiers[t].title; });
    const P = draft.parts.find(p=> p.id===openPart);
    if(P){
      overlay.querySelectorAll('[data-pf]').forEach(el=>{ const k = el.dataset.pf;
        if(k==='name' || k==='icon') P[k] = el.value; else if(k==='castleHp') P.fight.castleHp = Math.max(10, num(el.value, 200));
        else if(k==='perHp') return;
        else if(k==='shield'){ if(el.value==='') delete P.shield; else P.shield = Math.max(0, Math.min(999, Math.round(num(el.value, 50)))); }
        else if(k==='energy'){ if(el.value===''){ if(P.cost){ delete P.cost.energy; if(!Object.keys(P.cost).length) delete P.cost; } } else P.cost = Object.assign({}, P.cost||{}, {energy: Math.max(1, Math.min(6, Math.round(num(el.value, 4))))}); }
        else if(k==='rounds'){ if(el.value==='') delete P.fight.rounds; else P.fight.rounds = Math.max(3, Math.min(40, Math.round(num(el.value, 12)))); } else P[k] = Math.max(1, Math.round(num(el.value, 1))); });
      const ph = overlay.querySelector('[data-pf="perHp"]');
      if(ph){ if(ph.value==='') { if(P.scoring) delete P.scoring.perInFightHp; if(P.scoring && !Object.keys(P.scoring).length) delete P.scoring; } else { P.scoring = Object.assign({}, P.scoring||{}, {perInFightHp: Math.max(1, num(ph.value, 1))}); } }
      if(draft.trench){
        const T = P.trench = P.trench || {}; T.rules = T.rules || {};
        const pt = k=> overlay.querySelector(`[data-pt="${k}"]`);
        if(pt('wallHp')){ if(pt('wallHp').value==='') delete T.wallHp; else T.wallHp = Math.max(5, num(pt('wallHp').value, 45)); }
        if(pt('waitDelta')){ const w = Math.max(0, Math.min(3, Math.round(num(pt('waitDelta').value, 0)))); if(w) T.rules.waitDelta = w; else delete T.rules.waitDelta; }
        if(pt('illusory')){ const d = Math.max(0, Math.min(90, num(pt('illusory').value, 0))); if(d) T.rules.illusory = Math.round(d*10)/1000; else delete T.rules.illusory; }
        if(pt('shield')){ if(pt('shield').checked) T.shieldWhileEntities = true; else delete T.shieldWhileEntities; }
        (T.attacks||[]).forEach((a,i)=>{ const g = k=> overlay.querySelector(`[data-at-${k}="${i}"]`); if(g('name')) a.name = g('name').value; if(g('pat')) a.pattern = g('pat').value; if(g('dmg')) a.dmg = Math.max(0, num(g('dmg').value, 0)); if(g('every')) a.every = Math.max(1, Math.round(num(g('every').value, 1))); });
        (T.entities||[]).forEach((e,i)=>{ const g = k=> overlay.querySelector(`[data-en-${k}="${i}"]`); if(g('icon')) e.icon = g('icon').value; if(g('name')) e.name = g('name').value; if(g('atk')) e.attack = Math.max(0, num(g('atk').value, 0)); if(g('hp')) e.health = Math.max(1, num(g('hp').value, 20)); if(g('armor')) e.armor = Math.max(0, num(g('armor').value, 0)); if(g('aura')) e.aura = Math.max(0, num(g('aura').value, 0)); });
        if(!Object.keys(T.rules).length) delete T.rules;
      }
      const locks = [...overlay.querySelectorAll('[data-lock]')].filter(c=> c.checked).map(c=> c.dataset.lock);
      if(locks.length) P.lockedUntil = locks; else delete P.lockedUntil;
    }
    draft.stages.forEach((s,i)=>{
      const n = overlay.querySelector(`[data-st-name="${i}"]`), a = overlay.querySelector(`[data-st-at="${i}"]`), x = overlay.querySelector(`[data-st-strip="${i}"]`);
      if(n) s.name = n.value; if(a) s.at = Math.max(0, Math.min(0.999, num(a.value, 50)/100));
      const g = k=> overlay.querySelector(`[data-st-${k}="${i}"]`), vals = {};
      if(x) vals.stripAbilities = x.checked;
      [['batk', 'bossAtk'], ['bhp', 'bossHp'], ['volley', 'extraVolley'], ['castle', 'castleHpPct']].forEach(([a, k])=>{ if(g(a)) vals[k] = g(a).value; });
      if(g('field') && g('field').value !== '__keep') vals.field = g('field').value;
      RaidM.setStageRules(s, vals);
      if(g('energy')){ const en = Math.max(-5, Math.min(5, Math.round(num(g('energy').value, 0)))); if(en) s.energyAdd = en; else delete s.energyAdd; }
    });
  };
  const wire = ()=>{
    const $ = id=> overlay.querySelector('#'+id);
    const refreshErrs = ()=>{ const errs = RaidM.validateRaid(draft, getCardDefs()); let box = overlay.querySelector('.re-errs');
      if(errs.length){ if(!box){ box = document.createElement('div'); box.className = 're-errs'; overlay.querySelector('.modal-head-row').after(box); } box.textContent = '⚠️ ' + errs.join(' · '); } else if(box) box.remove();
      const sv = $('reSave'); if(sv) sv.disabled = !!errs.length; };
    overlay.querySelectorAll('input,select').forEach(el=>{ if(el.id==='reSearch') return; el.addEventListener('change', ()=>{ dirty = true; read(); if(el.type==='checkbox') render(); else refreshErrs(); }); });
    $('reClose').onclick = ()=>{ if(dirty && !confirm('Close without saving your changes?')) return; close(); };
    { const fa = $('reFxAdd'); if(fa) fa.onchange = ()=>{ const f = fieldEffectById(fa.value); if(!f || !f.rules) return; read(); draft.fieldRules = Object.assign({}, draft.fieldRules || {}, f.rules); dirty = true; render(); }; }
    overlay.querySelectorAll('[data-rfx-del]').forEach(b=> b.onclick = ()=>{ read(); const k = b.dataset.rfxDel, r = Object.assign({}, draft.fieldRules || {});
      const f = FIELD_EFFECTS.find(x=> x.rules && Object.keys(x.rules)[0] === k); delete r[k]; if(k === 'permaTide') delete r.rapids; if(f) Object.keys(f.rules).forEach(x=> delete r[x]);
      if(k === 'frost'){ ['frostWait', 'frostCount', 'frostbite', 'frostResist'].forEach(x=> delete r[x]); }
      draft.fieldRules = r; dirty = true; render(); });
    overlay.querySelectorAll('[data-open-part]').forEach(b=> b.onclick = ()=>{ read(); openPart = b.dataset.openPart; q = ''; render(); });
    $('reAddPart').onclick = ()=>{ read(); let i = draft.parts.length+1; while(draft.parts.some(p=> p.id==='part'+i)) i++; draft.parts.push({id:'part'+i, name:'New part', icon:'🎯', bars:4, barHp:50000, fight:{castleHp:350, deck:{}}});   openPart = 'part'+i; dirty = true; render(); };
    const P = draft.parts.find(p=> p.id===openPart);
    if(P){
      const deck = P.fight.deck;
      overlay.querySelectorAll('[data-inc]').forEach(b=> b.onclick = ()=>{ read(); deck[b.dataset.inc]++; dirty = true; render(); });
      overlay.querySelectorAll('[data-dec]').forEach(b=> b.onclick = ()=>{ read(); if(--deck[b.dataset.dec]<=0) delete deck[b.dataset.dec]; dirty = true; render(); });
      overlay.querySelectorAll('[data-add]').forEach(b=> b.onclick = ()=>{ read(); deck[b.dataset.add] = (deck[b.dataset.add]||0) + 1; q = ''; dirty = true; render(); });
      const search = $('reSearch');
      search.addEventListener('input', ()=>{ read(); q = search.value; const pos = search.selectionStart; render(); const s2 = $('reSearch'); s2.focus(); s2.setSelectionRange(pos, pos); });
      const sim = strip=>{ read(); const r = simulateRaidPart(draft, P, strip, draft.trench ? 40 : 100); const need = Math.ceil(RaidM.partTotal(P) / Math.max(1, r.avg));
        simText[P.id] = `Your deck${r.trench ? ' (middle row, two stand-in allies)' : ''} vs ${escapeHtml(P.name)}${strip?' (Exposed)':''}, ${r.n} attempts: <b>${Math.round(r.avg).toLocaleString(raidLocale())}</b> raid damage on average · <b>${r.overwhelmPct.toFixed(0)}%</b> overwhelms${r.trench ? ` · wall broken ${r.wallPct.toFixed(0)}%` : ''} · about <b>${need.toLocaleString(raidLocale())}</b> attempts like yours to drain this part.`; render(); };
      $('reSim').onclick = ()=> sim(false);
      if($('reSimExposed')) $('reSimExposed').onclick = ()=> sim(true);
      $('reDelPart').onclick = ()=>{ if(!confirm(`Remove ${P.name}?`)) return; draft.parts = draft.parts.filter(p=> p!==P); draft.parts.forEach(p=>{ if(p.lockedUntil){ p.lockedUntil = p.lockedUntil.filter(x=> x!==P.id); if(!p.lockedUntil.length) delete p.lockedUntil; } }); openPart = draft.parts[0] ? draft.parts[0].id : null; dirty = true; render(); };
    }
    if(P && draft.trench){
      const T = ()=> (P.trench = P.trench || {});
      const add = $('reAddAttack'); if(add) add.onclick = ()=>{ read(); const t = T(); t.attacks = (t.attacks||[]).concat([{id:'atk'+Date.now().toString(36), name:'Smack', pattern:'column', dmg:5, every:3}]); dirty = true; render(); };
      const ae = $('reAddEntity'); if(ae) ae.onclick = ()=>{ read(); const t = T(); t.entities = (t.entities||[]).concat([{id:'ent'+Date.now().toString(36), name:'Entity', icon:'🦑', attack:3, health:20, armor:0, aura:0}]); dirty = true; render(); };
      overlay.querySelectorAll('[data-at-del]').forEach(b=> b.onclick = ()=>{ read(); T().attacks.splice(+b.dataset.atDel, 1); dirty = true; render(); });
      overlay.querySelectorAll('[data-en-del]').forEach(b=> b.onclick = ()=>{ read(); T().entities.splice(+b.dataset.enDel, 1); dirty = true; render(); });
    }
    $('reAddStage').onclick = ()=>{ read(); draft.stages.push({at:0.25, name:'New stage', rules:[]}); dirty = true; render(); };
    $('reAddAlly').onclick = ()=>{ read(); draft.allyDecks = (draft.allyDecks || []).concat([{name:'New allies', deck:{}}]); dirty = true; render(); };
    overlay.querySelectorAll('[data-al-del]').forEach(b=> b.onclick = ()=>{ read(); draft.allyDecks.splice(+b.dataset.alDel, 1); dirty = true; render(); });
    { const rr = $('reRestart'); if(rr) rr.onclick = async ()=>{ const def = allRaidDefs().find(d=> d.id === draft.id) || draft; await confirmAdminRestartRaid(def); }; }
    overlay.querySelectorAll('[data-st-del]').forEach(b=> b.onclick = ()=>{ read(); draft.stages.splice(+b.dataset.stDel, 1); dirty = true; render(); });
    $('reSave').onclick = async ()=>{
      read(); if(RaidM.validateRaid(draft, getCardDefs()).length){ render(); return; }
      draft.stages.sort((a,b)=> b.at - a.at);
      raidDefEdits[draft.id] = JSON.parse(JSON.stringify(draft));
      try{ localStorage.setItem(RAID_DEFS_KEY, JSON.stringify(raidDefEdits)); }catch(e){}
      let published = false;
      if(cloudCardAdmin){ try{ published = await cloudWriteCardOverride('__cfg:raid:'+draft.id, {data:{kind:'raid', def: raidDefEdits[draft.id]}, deleted:false, deleted_snapshot:null}); }catch(e){ published = false; } }
      showToast(published ? `☁️ ${draft.name} published — live for every player.` : `💾 ${draft.name} saved in this browser.`, 'ok');
      dirty = false; close();
    };
    const reset = $('reReset');
    if(reset) reset.onclick = async ()=>{ if(!confirm('Drop every edit to this raid?')) return; delete raidDefEdits[draft.id]; try{ localStorage.setItem(RAID_DEFS_KEY, JSON.stringify(raidDefEdits)); }catch(e){}
      if(cloudCardAdmin){ try{ await cloudWriteCardOverride('__cfg:raid:'+draft.id, {data:null, deleted:true, deleted_snapshot:null}); }catch(e){} }
      showToast('↺ Raid reset.', 'ok'); dirty = false; close(); };
  };
  overlay.onclick = ev=>{ if(ev.target===overlay){ if(dirty && !confirm('Close without saving your changes?')) return; close(); } };
  render();
}
function tutorialProgressText(p){
  if(!p) return '—';
  const step = p.level===2 && p.step ? ` · step ${p.stepIndex}/${GUIDED_STEPS.length} (${String(p.step).replace('g-','')})` : '';
  const tries = p.attempts ? ` · ${p.attempts} tr${p.attempts===1?'y':'ies'}` : '';
  return `${p.level ?? 0}/4 ${TUTORIAL_LEVELS[p.level] || ''}${p.faction ? ' · ' + p.faction : ''}${step}${tries}`;
}
function deckToText(d){ return d ? Object.entries(d).map(([id,n])=> `${id} x${n}`).join('\n') : ''; }
function textToDeck(txt){
  const out = {}, bad = [];
  String(txt||'').split(/[\n,]+/).map(x=> x.trim()).filter(Boolean).forEach(line=>{
    const m = /^([a-z0-9\-]+)\s*(?:x|\*|×)?\s*(\d+)?$/i.exec(line);
    if(!m || !getCardDefs()[m[1]]){ bad.push(line); return; }
    out[m[1]] = (out[m[1]]||0) + Math.max(1, Math.min(20, parseInt(m[2]||'1',10)));
  });
  return {deck: Object.keys(out).length ? out : null, bad};
}
function tutorialNodeOfStage(st){ const mp = CONQUEST_MAPS.find(m=> m.id === 'mtut'); return mp ? mp.nodes.find(n=> n.kind === 'tutorial' && (n.stage === 2 ? 2 : 1) === (st >= 2 ? 2 : 1)) || null : null; }
function tutorialRivalHpOf(node, st){ const h = Number(node && node.tutHp) || 0; return h > 0 ? h : ((tutorialCfg && tutorialCfg.rivalHp) || 6) + (st >= 2 ? 2 : 0); }
function saveTutorialRivalHpFields(ov){
  [1, 2].forEach(n=>{ const el = ov.querySelector('#teRivalHp' + n), tn = tutorialNodeOfStage(n); if(!el || !tn) return;
    const v = Math.max(1, Math.min(500, Math.round(Number(el.value) || 0))); if(!(Number(el.value) > 0) || v === tutorialRivalHpOf(tn, n)) return;
    saveNodeField('mtut', tn.key, 'tutHp', v); });
}
function openTutorialEditor(){
  let ov = document.getElementById('tutorialEditorOverlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'tutorialEditorOverlay'; ov.className = 'modal-overlay'; document.body.appendChild(ov); }
  const c = tutorialCfg;
  const pick = loadFactionChoice() || 'both';
  const autoMine = tutorialStagePlayerDeck(1, pick), autoRival = tutorialStageOpponentDeck(1, pick);
  const sum = d=> Object.values(d||{}).reduce((a,b)=> a+b, 0);
  const T1 = tutorialDecksFor(1, pick), T2 = tutorialDecksFor(2, pick);
  const deckBox = (id, label, counts, rows, list)=> `<div class="te-deck-box"><div class="te-deck-head"><b>${label}</b><small data-cnt-for="${id}">${sum(counts)} cards</small><button type="button" class="btn small primary te-pic" data-pic="${id}">🃏 Edit deck</button></div>
    <div class="te-prev" data-prev-for="${id}">${tutorialDeckPreviewHTML(counts||{})}</div>
    <details class="te-text"><summary>Edit as text</summary><textarea id="${id}" rows="${rows}" ${list ? 'data-kind="list"' : ''}>${escapeHtml(list ? Object.entries(counts||{}).flatMap(([k, v])=> Array(v).fill(k)).join('\n') : deckToText(counts||{}))}</textarea></details></div>`;
  ov.innerHTML = `<div class="modal tutorial-editor" role="dialog" aria-label="Tutorial editor">
    <div class="modal-head-row"><h2>🎓 Tutorial editor</h2><button class="modal-close-btn" id="teClose" aria-label="Close">✕</button></div>
    <p class="panel-sub">Changes apply to the next tutorial that starts. ${cloudCardAdmin ? 'Save publishes them for every new player.' : 'You are not signed in as a cloud admin, so Save only changes this browser.'}</p>
    <div class="te-grid">
      <label title="At most ${TUTORIAL_MY_HP_MAX} (2026-10-18: the tutorial keeps your bramble very low)">Your bramble HP<input type="number" id="teMyHp" min="1" max="${TUTORIAL_MY_HP_MAX}" value="${Math.min(TUTORIAL_MY_HP_MAX, c.myHp||TUTORIAL_MY_HP_MAX)}"></label>
      ${[1, 2].map(n=>{ const tn = tutorialNodeOfStage(n); return `<label title="${escapeAttr(TX('ui.tu2-te-hp-tip'))}">${escapeHtml(TX('ui.tu2-te-hp', {n}))}<input type="number" id="teRivalHp${n}" min="1" max="500" value="${tutorialRivalHpOf(tn, n)}"></label>`; }).join('')  }
      <label>Starting hand<input type="number" id="teHand" min="1" max="5" value="${c.handSize||3}"></label>
      <label>Seed<input type="number" id="teSeed" min="0" value="${c.seed||TUTORIAL_SEED}" title="The tutorial always plays the same draws for a given seed"></label>
    </div>
    <div class="te-grid">
      ${['otters','hummingbirds','both'].map(f=> `<label>Rival name (${f==='both'?'picked both':'picked '+f})<input type="text" id="teRival_${f}" maxlength="40" value="${escapeAttr((c.rivalNames||{})[f]||'')}"></label>`).join('')}
    </div>
    <p class="panel-sub">Edit a deck with 🃏 Edit deck (the same picture builder as the skirmish decks), or open “Edit as text”. Cards play with their own skills.</p>
    ${[1,2].map(n=>{ const D = n===1 ? T1 : T2, keep = tutorialKeepSkills(n), hl = tutorialHighlightId(n, pick);
      return `<h3>Part ${n} <small class="panel-sub">(${sum(D.mine)} cards vs ${sum(D.rival)}; your pick: ${escapeHtml(pick)})</small></h3>
      <div class="te-grid te-decks">
        ${deckBox('teMyDeck' + n, 'Your deck', D.mine, 6)}
        ${deckBox('teRivalDeck' + n, `Rival deck <small>(${escapeHtml(pick)} pick)</small>`, D.rival, 6)}
      </div>
      <div class="te-grid">
        <label>Highlighted card <small>(glows in your hand; empty = none)</small><input type="text" id="teHl${n}" value="${escapeAttr(hl||'')}"></label>
      </div>`; }).join('')}
    <h3>Starting deck <small class="panel-sub">(${sum(c.starterShared)} shared + ${sum(c.starterOtters)} / ${sum(c.starterHummingbirds)} / ${sum(c.starterBoth)} for the picked side + ${(c.rewards||[]).length} tutorial rewards = ${sum(c.starterShared) + sum(c.starterOtters) + (c.rewards||[]).length} cards for an Otter pick)</small></h3>
    <p class="panel-sub">One per line: card-id x2. Given once, when a new player wins the tutorial; the reward cards are added to the deck too.</p>
    <div class="te-grid te-decks">
      ${deckBox('teStShared', 'Shared (every side)', c.starterShared, 6)}
      ${deckBox('teStOtters', 'Otters', c.starterOtters, 4)}
      ${deckBox('teStHb', 'Hummingbirds', c.starterHummingbirds, 4)}
      ${deckBox('teStBoth', 'Picked both', c.starterBoth, 4)}
      ${TUTORIAL_FACTION_REWARDS ? `<p class="panel-sub rw5-tut-note">${escapeHtml(TX('ui.rw5-tut-faction-note', {a: TUTORIAL_FACTION_REWARDS[0], b: TUTORIAL_FACTION_REWARDS[1]}))}</p>` : ''  }
      ${deckBox('teRewards', 'Part 1 reward', tutorialRewardIds('peek').reduce((o, id)=>{ o[id] = (o[id]||0) + 1; return o; }, {}), 4, true)}
      ${['otters','hummingbirds','both'].map(f=> deckBox('teRw2_' + f, `Part 2 rewards <small>(${f === 'both' ? 'picked both' : f})</small>`, (tutorialRewards2Cfg()[f]||[]).reduce((o, id)=>{ o[id] = (o[id]||0) + 1; return o; }, {}), 3, true)).join('')}
    </div>
    <h3>Guided steps</h3>
    <div class="te-steps">${GUIDED_STEPS.map(st=> `<label>${escapeHtml(st.id.replace('g-',''))} ${st.block?'<small>(blocks until Next)</small>':st.action?'<small>(waits for the action)</small>':''}<textarea rows="2" data-testep="${st.id}" placeholder="${escapeAttr(st.text)}">${escapeHtml((c.steps||{})[st.id]||'')}</textarea></label>`).join('')}</div>
    <p class="te-msg" id="teMsg" role="status"></p>
    <div class="te-actions">
      <button type="button" class="btn ghost small" id="teReset">↺ Reset to defaults</button>
      <span style="flex:1"></span>
      <button type="button" class="btn small" id="teTest">▶ Test the tutorial</button>
      <button type="button" class="btn primary" id="teSave">💾 Save${cloudCardAdmin?' & publish':''}</button>
    </div>
  </div>`;
  ov.hidden = false;
  const $ = id=> ov.querySelector('#'+id);
  const close = ()=>{ ov.hidden = true; ov.innerHTML = ''; document.removeEventListener('keydown', onKey); };
  const onKey = e=>{ if(e.key==='Escape') close(); };
  document.addEventListener('keydown', onKey);
  $('teClose').onclick = close;
  const taCounts = ta=> ta.dataset.kind === 'list' ? ta.value.split(/[\n,]+/).map(x=> x.trim()).filter(Boolean).reduce((o, id)=>{ o[id] = (o[id]||0) + 1; return o; }, {}) : textToDeck(ta.value).deck || {};
  const writeBack = (ta, counts)=>{ ta.value = ta.dataset.kind === 'list' ? Object.entries(counts).flatMap(([k, v])=> Array(v).fill(k)).join('\n') : deckToText(counts); refreshBox(ta.id); };
  const refreshBox = id=>{ const ta = $(id); if(!ta) return; const counts = taCounts(ta); const pv = ov.querySelector(`[data-prev-for="${id}"]`), cn = ov.querySelector(`[data-cnt-for="${id}"]`);
    if(pv) pv.innerHTML = tutorialDeckPreviewHTML(counts); if(cn) cn.textContent = sum(counts) + ' cards'; };
  ov.querySelectorAll('.te-deck-box textarea').forEach(ta=> ta.addEventListener('input', ()=> refreshBox(ta.id)));
  ov.querySelectorAll('[data-pic]').forEach(btn=> btn.onclick = ()=>{ const ta = $(btn.dataset.pic); if(!ta) return; const counts = taCounts(ta);
    openDeckBuilderPopup({title: btn.closest('.te-deck-box').querySelector('.te-deck-head b').textContent.trim(), counts, unlimited: true, onChange: ()=> writeBack(ta, counts), onClose: ()=> writeBack(ta, counts)}); });
  const read = ()=>{
    const my = textToDeck($('teMyDeck1').value), rv = textToDeck($('teRivalDeck1').value), my2 = textToDeck($('teMyDeck2').value), rv2 = textToDeck($('teRivalDeck2').value);
    const keepOf = id=> $(id).value.split(/[\s,]+/).map(x=> x.trim()).filter(Boolean);
    const stS = textToDeck($('teStShared').value), stO = textToDeck($('teStOtters').value), stH = textToDeck($('teStHb').value), stB = textToDeck($('teStBoth').value);
    const rewards = $('teRewards').value.split(/[\n,]+/).map(x=> x.trim()).filter(Boolean);
    const bad = my.bad.concat(rv.bad, my2.bad, rv2.bad, [$('teHl1').value.trim(), $('teHl2').value.trim()].filter(id=> id && !getCardDefs()[id]), stS.bad, stO.bad, stH.bad, stB.bad, rewards.filter(id=> !getCardDefs()[id]));
    if(bad.length){ $('teMsg').textContent = '⚠️ Unknown card ids: ' + bad.join(', '); return null; }
    const steps = {}; ov.querySelectorAll('[data-testep]').forEach(t=>{ const v = t.value.trim(); if(v) steps[t.dataset.testep] = v; });
    return {myHp: Math.max(1, +$('teMyHp').value||12), rivalHp: c.rivalHp, handSize: Math.max(1, Math.min(5, +$('teHand').value||3)), seed: (+$('teSeed').value>>>0) || TUTORIAL_SEED,
      rivalNames: {otters: $('teRival_otters').value.trim(), hummingbirds: $('teRival_hummingbirds').value.trim(), both: $('teRival_both').value.trim()},
      myDeck: my.deck, rivalDeck: rv.deck, myDeck2: my2.deck, rivalDeck2: rv2.deck, steps,
      highlight1: $('teHl1').value.trim(), highlight2: $('teHl2').value.trim(),
      starterShared: stS.deck || {}, starterOtters: stO.deck || {}, starterHummingbirds: stH.deck || {}, starterBoth: stB.deck || {}, rewards,
      rewards2: Object.fromEntries(['otters','hummingbirds','both'].map(f=> [f, $('teRw2_' + f).value.split(/[\n,]+/).map(x=> x.trim()).filter(id=> id && getCardDefs()[id])]))};
  };
  $('teSave').onclick = async ()=>{ const next = read(); if(!next) return; saveTutorialRivalHpFields(ov); tutorialCfg = Object.assign({}, TUTORIAL_CFG_DEFAULT, next); saveTutorialCfg(); const pub = await publishTutorialCfg();
    close(); showToast(pub ? '🎓 Tutorial saved and published.' : '🎓 Tutorial saved in this browser.', 'ok'); try{ if(window.__seRerender) window.__seRerender(); }catch(e){} };
  $('teReset').onclick = ()=>{ tutorialCfg = Object.assign({}, TUTORIAL_CFG_DEFAULT); saveTutorialCfg(); openTutorialEditor(); };
  $('teTest').onclick = ()=>{ const next = read(); if(!next) return; saveTutorialRivalHpFields(ov); tutorialCfg = Object.assign({}, TUTORIAL_CFG_DEFAULT, next); saveTutorialCfg();
    close(); GUIDED_STEPS.forEach(st=> coachSeen.delete(st.id)); try{ localStorage.setItem(COACH_SEEN_KEY, JSON.stringify([...coachSeen])); }catch(e){}
    startTutorialMatch(1, null, {adminTest:true}); };
}
function tutorialNodeDecksHTML(node){
  const st = node.stage === 2 ? 2 : 1, pick = loadFactionChoice() || 'both', D = tutorialDecksFor(st, pick), defs = getCardDefs();
  const n = d=> Object.values(d||{}).reduce((a, b)=> a + b, 0);
  const stacks = d=> `<div class="se-deck se-deck-stacks">${Object.keys(d).filter(id=> defs[id]).map(id=> `<span class="se-stack" data-defid="${escapeAttr(id)}">${stackHTML(cardTileHTML(defs[id], {inPlay:true}), d[id], '×' + d[id])}</span>`).join('')}</div>`;
  const keep = tutorialKeepSkills(st);
  return `<div class="se-wide se-tut-decks">
    <div class="se-h-row"><h3 class="se-h">Part ${st}: your deck · ${n(D.mine)} cards</h3><button type="button" class="btn small primary" id="seTutEdit">🎓 Edit tutorial decks</button></div>
    ${stacks(D.mine)}
    <h3 class="se-h">Rival deck (${escapeHtml(pick)} pick) · ${n(D.rival)} cards</h3>
    ${stacks(D.rival)}
    <p class="panel-sub">The cards play with their own skills. Highlighted card: ${escapeHtml((defs[tutorialHighlightId(st, pick)]||{}).name || 'none')}.</p></div>`;
}
function tutorialDeckPreviewHTML(deck){
  const defs = getCardDefs(), ids = Object.keys(deck||{}).filter(id=> deck[id] > 0 && defs[id]);
  return ids.length ? `<div class="se-deck-stacks te-stacks">${ids.sort(deckSortFn('cost')).map(id=> `<span class="se-stack" data-defid="${escapeAttr(id)}">${stackHTML(cardTileHTML(defs[id], {inPlay:true}), deck[id], '×' + deck[id])}</span>`).join('')}</div>` : '<p class="panel-sub">No cards yet.</p>';
}
function rv1TilesHTML(list, kind, defs, secKey){
  if(!list.length) return '<span class="panel-sub">–</span>';
  return list.map(e=> rv1TileHTML(e, kind, defs, secKey)).join('');
}
function ui13MapEggs(mapId){
  const m = mpMapById(mapId); if(!m) return [];
  const by = {};
  (m.nodes || []).forEach(n=>{ if(!n || n.kind === 'tutorial' || !n.deck || n.virtual) return; let kind = 'woodland'; try{ kind = eggKindForNode(n); }catch(e){}
    const id = 'egg-' + (EGG_KINDS[kind] ? kind : 'woodland'), p = (()=>{ try{ return eggChanceFor(n, mapId, true); }catch(e){ return 0; } })(); if(!(p > 0)) return;
    (by[id] = by[id] || {id, nodes: [], best: 0}).nodes.push(n.key); by[id].best = Math.max(by[id].best, p); });
  try{ if(mapId === mapIdAt(1)){ const n = (m.nodes || []).find(x=> x.key === EGG_MAP1_NODE); if(n && n.deck){ const id = 'egg-' + eggKindForNode(n); if(by[id]) by[id].sure = true; else by[id] = {id, nodes: [n.key], best: 1, sure: true}; } } }catch(e){}
  return Object.values(by);
}
function ui13BabyPanelHTML(mapId, defs){
  const eggs = ui13MapEggs(mapId).filter(x=> defs[x.id]);
  const pct = p=> (Math.round(p * 1000) / 10) + '%';
  const tiles = eggs.map(x=>{ const why = TX('ui.ui13-egg-why', {fights: x.nodes.join(', '), p: pct(x.best)}) + (x.sure ? ' ' + TX('ui.ui13-egg-sure', {node: EGG_MAP1_NODE}) : '');
    return `<span class="rv1-tile is-egg is-baby" data-rv-id="${escapeAttr(x.id)}" data-rv-sec="baby" data-rv-kind="egg" data-rv-baby="1">${vis4MapCardTilesHTML([x.id], defs, {large: true, power: true, why})}<span class="rv2-pills"><b class="rv2-pill is-baby" title="${escapeAttr(TX('ui.ui13-tip-baby'))}">${escapeHtml(TX('ui.ui13-tag-baby'))}</b><b class="rv2-pill is-egg" title="${escapeAttr(why)}">🥚 ${escapeHtml(TX('ui.ui13-tag-egg'))}</b></span></span>`; }).join('');
  return `<section class="pk1-mc-sec rv2-panel ui13-baby-sec" data-ui13-baby="1"><h3>🍼 ${escapeHtml(TX('ui.ui13-baby-title'))} <small>${eggs.length}</small></h3><p class="panel-sub">${escapeHtml(TX('ui.ui13-baby-sub'))}</p><div class="vis4-mc-row rv1-row">${tiles || '<span class="panel-sub">–</span>'}</div></section>`;
}
function th6Targets(n){
  if(n == null || !(n >= 0)) return null;
  const own = n <= 20 ? Math.round(10 - 2 * Math.max(0, n - 2) / 18) : n <= 40 ? Math.round(7 - (n - 21) / 19) : 5;
  const carried = n <= 8 ? 5 : n <= 20 ? Math.round(5 + 8 * (n - 8) / 12) : n <= 40 ? Math.round(14 + 2 * (n - 21) / 19) : 16 + Math.floor((n - 41) / 20);
  return {own, carried};
}
function rv2TargetsOf(sec, top, chosen, all){
  const u = chosen.filter(e=> !rv2IsCarried(e)).length, c = chosen.filter(rv2IsCarried).length;
  if(sec.key === 'cards' && top !== 'mtut'){
    let no = null; try{ no = mapNumberOf(top); }catch(e){}
    const t = th6Targets(no == null ? 2 : no); if(!t) return null;
    return no != null && no <= 1 ? {n: Math.max(t.own, u), m: all.some(rv2IsCarried) ? Math.max(t.carried, c) : 0} : {n: t.own, m: t.carried};
  }
  if(sec.sub && sec.sub !== 'mtut12' && RV2_SIDE_UNIQUE[RV2_SIDE_CLASS[sec.sub]]) return {n: RV2_SIDE_UNIQUE[RV2_SIDE_CLASS[sec.sub]], m: Math.max(10, c)};
  return null;
}
function rvFlipsSave(){ try{ localStorage.setItem(RV_FLIPS_KEY, JSON.stringify(rvFlips)); }catch(e){} }
function rvSpecialAddSave(){ try{ localStorage.setItem(RV_SPECIAL_ADD_KEY, JSON.stringify(rvSpecialAdd)); }catch(e){} }
function rvAddedPartHTML(top, defs){
  const ids = rvAddedOf(top).filter(id=> defs[id]);
  const tiles = ids.map(id=> `<span class="rv1-tile is-added" data-rv-id="${escapeAttr(id)}" data-rv-sec="special" data-rv-kind="added">${vis4MapCardTilesHTML([id], defs, {packs: true, large: true, power: true})}<span class="rv2-pills"><b class="rv2-pill is-owner">${escapeHtml(TX('ui.ff9-added-pill'))}</b></span><span class="ui13-acts"><button type="button" class="rv1-act" data-rv-act="remove-added">${escapeHtml(TX('ui.ff9-remove'))}</button></span></span>`).join('');
  return `<div class="rv1-part is-added" data-rv-added-part${ids.length ? '' : ' hidden'}><h4>${escapeHtml(TX('ui.ff9-added-title'))} <small>${ids.length}</small></h4><div class="vis4-mc-row rv1-row">${tiles}</div></div>`;
}
function rv3ExportAll(){
  const defs = getCardDefs(), nm = id=> (defs[id] && defs[id].name) || id, data = [], lines = [];
  const flipped = (top, sec, id)=> !!rvFlips[top + '|' + sec.key + '|' + id];
  mainConquestMaps().forEach(m=>{
    const top = m.id, n = mapNumberOf(top), mapLabel = (n == null ? '' : 'Map ' + n + ' · ') + m.name;
    mapPoolSections(top).forEach(sec=>{
      const rv = rv1ReviewOf(sec, top), added = sec.key === 'special' ? rvAddedOf(top).filter(id=> defs[id]) : []; if(!rv && !added.length) return;
      const ids = l=> (l || []).filter(e=> e && e.id).map(e=> e.id);
      const R = rv || {}, chosen = ids(R.chosen), maybe = ids(R.maybe), cut = ids(R.cut);
      const keep = maybe.concat(cut).filter(id=> flipped(top, sec, id)), cutNow = chosen.filter(id=> flipped(top, sec, id));
      const row = {map: mapLabel, mapId: top, list: sec.label, listKey: sec.key, keep, cutNow, chosen, maybe, cut};
      if(added.length) row.added = added.map(id=> ({id, name: nm(id), added: true}));
      data.push(row);
      const names = a=> a.length ? a.map(nm).join(', ') : '-';
      lines.push(mapLabel + ' / ' + sec.label + ': ' + ([keep.length ? 'keep ' + keep.map(nm).join(', ') : '', cutNow.length ? 'cut ' + cutNow.map(nm).join(', ') : '', added.length ? 'added ' + added.map(nm).join(', ') : ''].filter(Boolean).join('; ') || 'no changes')
        + ' | chosen: ' + names(chosen) + ' | maybe: ' + names(maybe) + ' | cut: ' + names(cut) + (added.length ? ' | added: ' + added.map(nm).join(', ') : ''));
    });
  });
  const head = 'Bramblewood map card lists, exported ' + new Date().toISOString().slice(0, 10) + '. One line per list, in map order: "<map> / <list>: <the owner\'s Keep / Cut choices so far> | chosen: the proposal | maybe: ... | cut: ...".';
  return {text: head + '\n' + lines.join('\n'), json: {exported: new Date().toISOString(), lists: data}};
}
function ff9RefreshAdded(ov, top){
  const sec = ov.querySelector('.pk1-mc-sec[data-rv-special]'); if(!sec) return;
  const old = sec.querySelector('[data-rv-added-part]'), tmp = document.createElement('div'); tmp.innerHTML = rvAddedPartHTML(top, getCardDefs());
  if(old) old.replaceWith(tmp.firstChild); else sec.appendChild(tmp.firstChild);
  try{ wireRewardZoom(ov); }catch(e){}
  ui32McRefreshSkills(ov);
}
function ff9RemoveAdded(ov, top, id){
  rvSpecialAdd[top] = rvAddedOf(top).filter(x=> x !== id); if(!rvSpecialAdd[top].length) delete rvSpecialAdd[top]; rvSpecialAddSave(); ff9RefreshAdded(ov, top);
}
function ff9OpenPicker(ov, top, ok){
  ov.querySelectorAll('.ff9-picker').forEach(e=> e.remove());
  const defs = getCardDefs(), inSpecial = new Set((mpEntry(top).special || []).concat(rvAddedOf(top)));
  const all = Object.keys(defs).filter(ok).sort((a, b)=> String(defs[a].name).localeCompare(String(defs[b].name)));
  const box = document.createElement('div'); box.className = 'ff9-picker'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', TX('ui.ff9-picker-title'));
  box.innerHTML = `<div class="ff9-pk-head"><b>${escapeHtml(TX('ui.ff9-picker-title'))}</b><button type="button" class="modal-close-btn ff9-pk-x" aria-label="Close">✕</button></div><input data-text-filter type="search" class="ff9-pk-q" autocomplete="off" placeholder="${escapeAttr(TX('ui.ff9-search'))}" aria-label="${escapeAttr(TX('ui.ff9-search'))}"><div class="ff9-pk-list" role="listbox"></div>`;
  ov.querySelector('.pk1-mc-modal').appendChild(box);
  const q = box.querySelector('.ff9-pk-q'), list = box.querySelector('.ff9-pk-list');
  const draw = ()=>{
    const t = q.value.trim().toLowerCase(), hit = all.filter(id=> !t || String(defs[id].name).toLowerCase().includes(t)).slice(0, 60);
    list.innerHTML = hit.length ? hit.map(id=>{ const has = inSpecial.has(id); return `<button type="button" class="ff9-pk-row${has ? ' is-has' : ''}" data-ff9-id="${escapeAttr(id)}"${has ? ' disabled' : ''}><span>${escapeHtml(defs[id].name)}</span><small>${escapeHtml(String(defs[id].rarity || ''))}${has ? ' · ' + escapeHtml(TX('ui.ff9-already')) : ''}</small></button>`; }).join('') : `<p class="panel-sub">${escapeHtml(TX('ui.ff9-no-match'))}</p>`;
  };
  q.addEventListener('input', draw); draw();
  box.querySelector('.ff9-pk-x').onclick = ()=> box.remove();
  box.addEventListener('keydown', e=>{ if(e.key === 'Escape'){ e.stopPropagation(); box.remove(); } });
  list.addEventListener('click', e=>{
    const r = e.target.closest('.ff9-pk-row'); if(!r || r.disabled) return;
    const id = r.dataset.ff9Id, a = rvAddedOf(top); if(!a.includes(id)) a.push(id); rvSpecialAdd[top] = a; rvSpecialAddSave();
    inSpecial.add(id); ff9RefreshAdded(ov, top); r.disabled = true; r.classList.add('is-has'); r.querySelector('small').textContent += ' · ' + TX('ui.ff9-already');
  });
  try{ q.focus(); }catch(e){}
}
function rv1PicksText(ov){
  const out = [];
  ov.querySelectorAll('.pk1-mc-sec[data-rv-label]').forEach(sec=>{
    const keep = [], cut = [];
    sec.querySelectorAll('.rv1-tile.is-flipped').forEach(t=>{
      const c = t.querySelector('.vis4-mc-card'), n = (c && c.getAttribute('aria-label')) || t.dataset.rvId;
      (t.dataset.rvKind === 'chosen' ? cut : keep).push(n);
    });
    if(keep.length || cut.length) out.push(sec.dataset.rvLabel + ': ' + [keep.length ? 'keep ' + keep.join(', ') : '', cut.length ? 'cut ' + cut.join(', ') : ''].filter(Boolean).join('; '));
  });
  return out.join('\n');
}
function ui28AddSpecialHTML(){
  return `<div class="ui28-sp-add"><span class="rv2-copy"><button type="button" class="btn small" id="ff9AddSpecial" aria-describedby="ff9AddTip">${escapeHtml(TX('ui.ff9-add-special'))}</button><span class="rv2-tip" id="ff9AddTip" role="tooltip">${escapeHtml(TX('ui.ff9-add-special-tip'))}</span></span></div>`;
}
function ms1Act(b){ const li = b.closest('[data-ms1-sid]'), row = li && ms1Rows(li.dataset.ms1Map).find(r=> r.sid === li.dataset.ms1Sid); if(!row) return;
  if(b.dataset.ms1Act === 'yes'){ row.yes.forEach(([m, id])=> ui37SetFlag(m, id, 'yes')); row.no.forEach(([m, id])=> ui37SetFlag(m, id, 'no')); }
  const d = ms1Done(); d[row.sid] = b.dataset.ms1Act; try{ localStorage.setItem(MS1_KEY, JSON.stringify(d)); }catch(e){}
  const ov = b.closest('#pk1MapCardsOverlay'); if(ov) ui32McRefreshSkills(ov); }
function mapui2Pick(mapId, L){
  mapui2Lv = {mapId, lv: L}; const m = document.querySelector('#pk1MapCardsOverlay .pk1-mc-modal'), keep = m ? m.scrollTop : 0;
  pk1OpenMapCards(mapId); const n = document.querySelector('#pk1MapCardsOverlay .pk1-mc-modal'); if(n) n.scrollTop = keep;
}
function ui22McClaudeNew(mapId, onLists, ok, defs){
  const out = [], seen = new Set(), maps = ui22McMaps(mapId).filter(Boolean);
  const take = (id, why)=>{ if(id && !seen.has(id) && !onLists.has(id) && defs[id] && ok(id)){ seen.add(id); out.push({id, why}); } };
  maps.forEach(m=> ((CLAUDE_NEW.theme5 || {})[m.id] || []).forEach(e=> take(e.id, e.why)));
  const labels = new Set(maps.map(m=>{ if(!m.sub){ const n = mapNumberOf(m.id); return n == null ? '' : String(n); } const k = ((m.nodes || [])[0] || {}).key || ''; return k.replace(/-[^-]+$/, ''); }).filter(Boolean));
  Object.keys(CLAUDE_NEW.skillrec || {}).filter(l=> labels.has(l)).forEach(l=> CLAUDE_NEW.skillrec[l].forEach(e=> take(e.id, e.why)));
  return out;
}
function c17McGroups(mapId, onLists, ok, defs, seen){
  const e = (CLAUDE_NEW.content17 || {})[mapId]; let left = 15;
  return ((e && e.groups) || []).map(g=> ({theme: g.theme, current: !!g.current, picks: (g.picks || []).filter(p=>{ if(!p || left <= 0 || seen.has(p.id) || onLists.has(p.id) || !defs[p.id] || !ok(p.id)) return false; seen.add(p.id); left--; return true; }).map(p=> Object.assign({}, p, {delivery: c17LiveDelivery(p, defs[p.id])}))})).filter(g=> g.picks.length);
}
function c17LiveDelivery(p, d){ try{ if(!d || typeof skillDeliveryOf !== 'function') return p.delivery; const e = d.effects || {};
  const rng = Object.keys(e).some(k=> skillDeliveryOf(k) === 'ranged') || (typeof rangedSwingOf === 'function' && rangedSwingOf(e));
  return rng ? 'ranged' : (Number(d.attack) > 0 ? 'melee' : 'none'); }catch(err){ return p.delivery; } }
function ui22McClaudeNewHTML(mapId, defs, ok, onLists){
  const list = ui22McClaudeNew(mapId, onLists, ok, defs), groups = c17McGroups(mapId, onLists, ok, defs, new Set(list.map(e=> e.id)));
  if(!list.length && !groups.length) return '';
  const pill = TX('ui.ui22-claude-new'), tip = TX('ui.ui22-claude-new-tip');
  const tile = e=>{ const rng = e.delivery === 'ranged', dl = rng ? TX('ui.c17-ranged') : e.delivery === 'melee' ? TX('ui.c17-melee') : '';
    return ui39PlainTileHTML(e.id, defs, e.why || '', {cls: 'is-claude ui40-tile' + (rng ? ' is-c17-ranged' : ''), attrs: ` data-ui22-claude-new="${escapeAttr(e.id)}"`, title: (e.why || '') + (dl ? ' (' + dl + ')' : ''),
      mark: rng ? `<b class="c17-rng" title="${escapeAttr(dl)}" aria-label="${escapeAttr(dl)}">🏹</b>` : '', pills: `<b class="ui22-pill${e.source === 'new' ? ' is-c17-new' : ''}" title="${escapeAttr(tip)}">${escapeHtml(e.source === 'new' ? TX('ui.c17-new-card') : pill)}</b>`}); };
  const n = list.length + groups.reduce((a, g)=> a + g.picks.length, 0);
  const rows = (list.length ? `<div class="vis4-mc-row rv1-row ui40-row">${list.map(tile).join('')}</div>` : '') + groups.map(g=> `<h4 class="c17-theme${g.current ? ' is-current' : ''}" data-c17-theme="${escapeAttr(g.theme)}">${escapeHtml(g.theme)} <small>${g.picks.length}</small></h4><div class="vis4-mc-row rv1-row ui40-row">${g.picks.map(tile).join('')}</div>`).join('');
  return `<section class="pk1-mc-sec rv2-panel ui22-claude" id="ui22McClaude"><h3>${escapeHtml(TX('ui.ui22-claude-title'))} <small>${n}</small></h3><p class="panel-sub">${escapeHtml(tip)}</p>${rows}</section>`;
}
function ui21McKeywordHTML(mapId, defs, ids){
  const key = MAP_KEYWORDS[mapId]; if(!key) return '';
  const p = skillDefOf(key); if(!p) return '';
  const uniq = [...new Set(ids)], row = ui19McSkillRows(uniq, defs).find(r=> r.key === key);
  const have = row ? row.ids : [], text = ui19McSkillText(row || {key, fx: {[key]: true}});
  return `<section class="pk1-mc-sec rv2-panel ui21-kw" id="ui21McKeyword" data-ui21-keyword="${escapeAttr(key)}"><h3>${escapeHtml(TX('ui.ui21-mapkw-title'))}</h3>
    <p class="ui21-kw-head"><span class="ui19-sk-ico" aria-hidden="true">${escapeHtml(SKILL_ICON[key] || '•')}</span> <b>${escapeHtml(p.label)}</b></p><p class="panel-sub ui21-kw-text">${escapeHtml(text)}</p>
    <h4 class="ui21-kw-cards">${escapeHtml(TX('ui.ui21-mapkw-cards'))} <small>${have.length}</small></h4><div class="vis4-mc-row rv1-row ui40-row">${have.length ? ui40Sorted(have, defs).map(id=> ui39PlainTileHTML(id, defs, '', {cls: 'ui40-tile'})).join('')   : '<span class="panel-sub">–</span>'}</div></section>`;
}
function ui40Sorted(ids, defs){ return ids.filter(id=> defs[id]).sort((a, b)=> roadRarityStep(defs[a].rarity) - roadRarityStep(defs[b].rarity) || String(defs[a].name).localeCompare(String(defs[b].name))); }
function ui40Css(){
  if(document.getElementById('ui40Css')) return;
  const st = document.createElement('style'); st.id = 'ui40Css';
  st.textContent = '.pk1-mc-overlay .ui40-tile .rv2-pills{margin-top:9px; flex-wrap:wrap; justify-content:center;}'
    + ' .pk1-mc-overlay .ui40-tile > .c17-rng{top:34%; left:-7px; right:auto; z-index:3; font-size:15px; padding:3px; border-radius:50%; background:var(--surface-2, #fff8e8); box-shadow:0 1px 3px rgba(0,0,0,.35);}';
  document.head.appendChild(st);
}
function ui51MapLinksHTML(mapId, top){
  const btn = (m, pre)=> `<button type="button" class="btn small ghost" data-ui51-go="${escapeAttr(m.id)}">${escapeHtml(pre + (m.icon ? m.icon + ' ' : '') + m.name)}</button>`;
  if(mapId !== top){ const t = mpMapById(top); return t ? `<div class="ui51-maps" role="group" aria-label="${escapeAttr(TX('ui.ui51-main-map'))}">${btn(t, '↩ ')}</div>` : ''; }
  const subs = mpSubsOf(top).filter(m=> !adminModeEnabled || m.id !== 'mtut');
  return subs.length ? `<div class="ui51-maps" role="group" aria-label="${escapeAttr(TX('ui.ui51-side-maps'))}"><span class="panel-sub">${escapeHtml(TX('ui.ui51-side-maps'))}</span>${subs.map(m=> btn(m, '')).join('')}</div>` : '';
}
function pk1OpenMapCards(mapId){
  const top = mpTopOf(mapId), m = mpMapById(mapId) || mpMapById(top); if(!m) return;
  let ov = document.getElementById('pk1MapCardsOverlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'pk1MapCardsOverlay'; ov.className = 'modal-overlay pk1-mc-overlay'; document.body.appendChild(ov); }
  rvFlipTop = top;
  if(!(mapui2Lv && mapui2Lv.mapId === mapId)) mapui2Lv = null; mapui2Show = mapui2LvOf(mapId);
  const defs = getCardDefs(), ok = id=>{ const d = defs[id]; return d && !d.token && !d.test && (adminModeEnabled || !isEasterEgg(d)); };
  const mapLabel = (m.icon ? m.icon + ' ' : '') + m.name;
  const bars = [];
  const inScope = s=> s.key === 'cards' ? !mpIsSub(mapId) : s.key === 'special' ? true : !!(mpIsSub(mapId) && (s.sub === mapId || (MP_EXTRA_LISTS[s.sub] && MP_EXTRA_LISTS[s.sub].map === mapId)));
  const prosKey = !adminModeEnabled ? '' : ui44IsSub(mapId) ? 'sub:' + mapId : !mpIsSub(mapId) && mainConquestMaps().some(x=> x.id === top && !x.reserved) ? 'cards' : '';
  const secs = mapPoolSections(top).filter(inScope).map((s, si)=>{
    const rv = rv1ReviewOf(s, top), ids = s.ids.filter(ok), pros = s.key === prosKey;
    if(!rv) return `<section class="pk1-mc-sec rv2-panel"${s.key === 'special' ? ' data-rv-special="1"' : ''}>${pros ? '' : `<h3>${escapeHtml(s.label)} <small>${ids.length}</small></h3>${s.key === 'special' ? ui28AddSpecialHTML() : ''}<div class="vis4-mc-row">${ids.length ? vis4MapCardTilesHTML(ids, defs, {packs: true, power: true}) : '<span class="panel-sub">–</span>'}</div>${ids.length ? `<p class="rv1-none">${escapeHtml(TX('ui.rv1-none'))}</p>` : ''}${s.key === 'special' ? rvAddedPartHTML(top, defs) : ''}`}</section>`;
    const part = (kind, label, list)=>{ const l = (list || []).filter(e=> e && ok(e.id)); if(kind === 'cut' && !l.length) return '';   return `<div class="rv1-part is-${kind}"><h4>${escapeHtml(label)} <small>${l.length}</small></h4><div class="vis4-mc-row rv1-row">${rv1TilesHTML(l, kind, defs, s.key)}</div></div>`; };
    const chosen = (rv.chosen || []).filter(e=> e && ok(e.id)), all = chosen.concat((rv.cut || []).filter(e=> e && ok(e.id)), (rv.maybe || []).filter(e=> e && ok(e.id)));
    const nb = e=> !ui13IsBaby(e.id, defs);
    const tg = rv2TargetsOf(s, top, chosen.filter(nb), all.filter(nb));
    bars.push(`<span class="rv2-cl" data-rv2-count="${si}"><b>${escapeHtml(s.label)}</b> <span class="rv2-ct"></span></span>`);
    return `<section class="pk1-mc-sec has-rv1 rv2-panel"${s.key === 'special' ? ' data-rv-special="1"' : ''} data-rv-i="${si}"${tg ? ` data-rv-n="${tg.n}" data-rv-m="${tg.m}"` : ''} data-rv-label="${escapeAttr(mapLabel + ' / ' + s.label)}">${pros ? '' : `<h3>${escapeHtml(s.label)}</h3>${s.key === 'special' ? ui28AddSpecialHTML() : ''}${part('chosen', TX('ui.rv1-chosen'), rv.chosen)}${part('maybe', TX('ui.rv1-maybe'), rv.maybe)}${part('cut', TX('ui.rv1-cut'), rv.cut)}${s.key === 'special' ? rvAddedPartHTML(top, defs) : ''}`}</section>`;
  }).join('') + (adminModeEnabled ? ui13BabyPanelHTML(mapId, defs) : '');
  const ui22Lists = new Set(mapPoolSections(top).flatMap(s=> s.ids || []));
  try{ ui47Css(); }catch(e){}
  try{ ui40Css(); }catch(e){}
  const ui22Secs = (()=>{ try{ return ui22McRewardsHTML(mapId, defs, ok) + rw3FreeHTML(mapId, defs) + ui22McClaudeNewHTML(mapId, defs, ok, ui22Lists); }catch(e){ return ''; } })()
    + (()=>{ try{ return ui21McKeywordHTML(mapId, defs, mapPoolSections(top).filter(inScope).flatMap(s=> s.ids || []).filter(ok)); }catch(e){ return ''; } })();
  const anyRv = /has-rv1/.test(secs) || /data-rv-special/.test(secs);
  ov.innerHTML = `<div class="modal pk1-mc-modal" role="dialog" aria-modal="true" aria-labelledby="pk1McTitle"><div class="modal-head-row"><h2 id="pk1McTitle">${escapeHtml(TX('ui.pk1-map-cards-title', {name: mapLabel}))}</h2><button type="button" class="modal-close-btn" id="pk1McClose" aria-label="Close">✕</button></div>
    <p class="panel-sub">${escapeHtml(TX('ui.pk1-map-cards-sub'))}</p>${anyRv ? '' : ui51MapLinksHTML(mapId, top)}${anyRv ? `<div class="rv1-bar">${ui51MapLinksHTML(mapId, top)}<span class="rv2-copy"><button type="button" class="btn small" id="rv1Copy" aria-describedby="rv2CopyTip">${escapeHtml(TX('ui.rv1-copy'))}</button><span class="rv2-tip" id="rv2CopyTip" role="tooltip">${escapeHtml(TX('ui.rv2-copy-tip'))}</span></span><span class="rv2-copy"><button type="button" class="btn small" id="rv3ExportAll" aria-describedby="rv3ExportTip">${escapeHtml(TX('ui.ui3-export-all'))}</button><span class="rv2-tip" id="rv3ExportTip" role="tooltip">${escapeHtml(TX('ui.ui3-export-all-tip'))}</span></span><span class="rv2-counts">${bars.join('')}</span><span class="panel-sub" id="rv1CopyMsg" role="status"></span><span class="rv3-dl" id="rv3Dl"></span></div>` : ''}${(()=>{ try{ const g = ui32McSkillIds(top, mapId, ok); return ui19McSkillsHTML(top, g.main, defs, ok, mapId, g.other); }catch(e){ return ''; } })()  }<div class="vis4-map-cards pk1-mc-body">${secs}${ui22Secs}</div></div>`;
  ov.hidden = false;
  const close = ()=>{ ov.hidden = true; ov.innerHTML = ''; mapui2Show = null; document.removeEventListener('keydown', onKey); };
  const onKey = e=>{ if(e.key === 'Escape' && !ov.hidden) close(); };
  ov.onkeydown = e=>{ if((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.rv1-tile .vis4-mc-card')){ e.preventDefault(); e.target.click(); } };
  document.addEventListener('keydown', onKey);
  ov.onclick = e=>{
    if(e.target === ov) return close();
    { const lb = e.target.closest && e.target.closest('[data-mui2-lv]'); if(lb){ e.stopPropagation(); mapui2Pick(mapId, Number(lb.dataset.mui2Lv)); return; } }
    if(!e.target.closest('.ps1-menu')) ov.querySelectorAll('.ps1-menu').forEach(m=> m.remove());
    const fr = e.target.closest && e.target.closest('[data-rw3-free]'); if(fr){ e.stopPropagation(); rw3Toggle(RW3_FREE_MAP, fr.dataset.rw3Free, true, true); return; }
    const go = e.target.closest && e.target.closest('[data-ui51-go]'); if(go){ pk1OpenMapCards(go.dataset.ui51Go); return; }
    const ed = adminModeEnabled && e.target.closest && e.target.closest('.rv1-tile .vis4-mc-card'); if(ed){ e.stopPropagation(); ui13EditFromGallery(ov, ed.closest('.rv1-tile')); return; }
    const b = e.target.closest && e.target.closest('.rv1-act'); if(!b) return;
    if(b.dataset.rvAct === 'remove-added'){ ff9RemoveAdded(ov, top, b.closest('.rv1-tile').dataset.rvId); return; }
    const t = b.closest('.rv1-tile'), on = t.classList.toggle('is-flipped'); { const k = top + '|' + t.dataset.rvSec + '|' + t.dataset.rvId; if(on) rvFlips[k] = true; else delete rvFlips[k]; rvFlipsSave(); } b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.textContent = on ? TX('ui.rv1-undo') : (t.dataset.rvKind === 'chosen' ? TX('ui.rv1-act-cut') : TX('ui.rv1-act-keep'));
    rv2Update(ov);
    ui32McRefreshSkills(ov);
  };
  ov._ui32Skills = {top, mapId, ok};
  document.getElementById('pk1McClose').addEventListener('click', close);
  const cp = document.getElementById('rv1Copy');
  if(cp) cp.addEventListener('click', ()=>{
    const txt = rv1PicksText(ov), msg = document.getElementById('rv1CopyMsg');
    if(!txt){ msg.textContent = TX('ui.rv1-copy-none'); return; }
    window.__rv1Last = txt;
    try{ navigator.clipboard.writeText(txt).then(()=>{ msg.textContent = TX('ui.rv1-copied'); }, ()=>{ msg.textContent = txt; }); }catch(e){ msg.textContent = txt; }
  });
  const ad = document.getElementById('ff9AddSpecial'); if(ad) ad.addEventListener('click', ()=> ff9OpenPicker(ov, top, ok));
  const ex = document.getElementById('rv3ExportAll');
  if(ex) ex.addEventListener('click', ()=>{
    const r = rv3ExportAll(), msg = document.getElementById('rv1CopyMsg'), dl = document.getElementById('rv3Dl'); window.__rv3Last = r;
    try{ navigator.clipboard.writeText(r.text).then(()=>{ msg.textContent = TX('ui.ui3-export-copied'); }, ()=>{ msg.textContent = TX('ui.ui3-export-ready'); }); }catch(e){ msg.textContent = TX('ui.ui3-export-ready'); }
    const save = (name, body, type)=>{ const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], {type})); a.download = name; document.body.appendChild(a); a.click(); a.remove(); };
    dl.innerHTML = `<button type="button" class="btn small" data-rv3-dl="txt">⬇ .txt</button> <button type="button" class="btn small" data-rv3-dl="json">⬇ .json</button>`;
    dl.querySelector('[data-rv3-dl=txt]').onclick = ()=> save('bramblewood-map-cards.txt', r.text, 'text/plain');
    dl.querySelector('[data-rv3-dl=json]').onclick = ()=> save('bramblewood-map-cards.json', JSON.stringify(r.json, null, 1), 'application/json');
  });
  rv2Update(ov);
  try{ wireRewardZoom(ov); }catch(e){}
  try{ rw3Wire(ov, ui44IsSub(mapId) ? mapId : top); }catch(e){}
  try{ ui37Mount(ov, top, mapId, ok); }catch(e){}
  try{ document.getElementById('pk1McClose').focus(); }catch(e){}
}
function ui47Usage(){
  const out = new Map(); let maps = []; try{ maps = ui37MapsData(); }catch(e){}
  maps.forEach(m=>{ const ids = new Set(ui47YesList(m.id).concat(ui47SuggestedOf(m.id))); ids.forEach(id=>{ if(!out.has(id)) out.set(id, []); out.get(id).push({id: m.id, n: m.n, name: m.name}); }); });
  return out;
}
function ui47UsedChipHTML(id){
  const u = (ui47UsageCache || ui47Usage()).get(id); if(!u || !u.length) return '';
  const tip = TX('ui.ui47-used-tip', {n: u.length, maps: u.map(m=> TX('ui.ui37-from', {n: m.n}) + ' ' + m.name).join(', ')});
  return `<b class="ui47-used" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}" tabindex="0">×${u.length}</b>`;
}
function ui47Search(q, defs, ok){
  const words = String(q || '').toLowerCase().split(/\s+/).filter(Boolean); if(!words.length) return [];
  const nm = id=> String(defs[id].name || '').toLowerCase();
  return Object.keys(defs).filter(id=> defs[id] && ok(id) && words.every(w=> nm(id).includes(w) || id.includes(w)))
    .sort((a, b)=> (nm(b).startsWith(words[0]) ? 1 : 0) - (nm(a).startsWith(words[0]) ? 1 : 0) || nm(a).localeCompare(nm(b))).slice(0, 12);
}
function ui47SuggestedOf(top){ const l = UI47_SUGGEST[top]; return Array.isArray(l) ? l.filter(x=> typeof x === 'string' && x) : []; }
function ui47IsSuggested(top, id){ return ui47SuggestedOf(top).includes(id); }
function ui47SuggestFirst(top, neu){ const sug = new Set(ui47SuggestedOf(top)); if(!sug.size) return neu; const a = neu.filter(p=> sug.has(p.id)), b = neu.filter(p=> !sug.has(p.id)); neu.length = 0; neu.push(...a, ...b); return neu; }
function ui47IsBaby(id, defs){ try{ return !ui38Concept(id) && !!defs[id] && ui13IsBaby(id, defs); }catch(e){ return false; } }
function ui47Counted(list, defs){ return list.filter(p=> !ui47IsBaby(p.id, defs)); }
function rw3DeckUse(){
  const out = new Map(), base = id=> String(id).replace(/~(raid|exposed|illusory)$/, '');
  (typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : []).forEach(m=> (m.nodes || []).forEach(n=> new Set(Object.keys(n.deck || {}).map(base)).forEach(id=> out.set(id, (out.get(id) || 0) + 1))));
  return out;
}
function rw3MakeCtx(top, defs){ let early = new Set(); try{ early = ui19McEarlierSkillKeys(top, defs, id=> !!defs[id]); }catch(e){} return {early, use: rw3DeckUse(), fi: rw3FightIndex()}; }
function rw3LabelsHTML(key, id, d){
  const x = rw3Ctx; if(!x || !d) return '';
  const chip = (cls, txt, tip)=> `<b class="ui47-used rw3-lab ${cls}" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}" tabindex="0">${txt}</b>`;
  const use = x.use.get(id) || 0, ns = []; try{ ui18CardSkillKeys(d).forEach(({key: k})=>{ if(!x.early.has(k) && ui34DefOk(k)){ const p = skillDefOf(k); ns.push(p && p.label ? p.label : k); } }); }catch(e){}
  const fac = typeof packsetFacLabel === 'function' ? packsetFacLabel(d) : '', el = (x.fi.get(id) || []).find(e=> e.top !== key);
  return (use ? chip('is-use', '⚔ ' + use, TX('ui.rw3-decks', {n: use})) : '') + (ns.length ? chip('is-ns', '✨ ' + ns.length, TX('ui.rw3-newskills', {list: ns.join(', ')})) : '')
    + (fac ? chip('is-fac', escapeHtml(fac), fac) : '') + (el ? chip('is-el', '🎯 ' + escapeHtml(el.code), TX('ui.rw3-elsewhere', {code: el.code})) : '');
}
function rw3Wire(ov, key){
  if(!adminModeEnabled) return;
  try{ packsetCss(); }catch(e){}
  ov.onchange = rw3OnChange;
  ov.oncontextmenu = e=>{ const t = e.target.closest && e.target.closest('.ui37-tile[data-ui37-id]'); if(!t || t.classList.contains('is-concept') || e.target.closest('.ps1-menu')) return; const id = t.dataset.ui37Id, d = getCardDefs()[id]; if(!d) return;
    e.preventDefault(); ov.querySelectorAll('.ps1-menu').forEach(m=> m.remove()); const m = document.createElement('div'); m.className = 'ps1-menu'; m.setAttribute('role', 'menu'); m.innerHTML = rw3CtlHTML(key, id, d);
    ov.appendChild(m); m.style.left = Math.max(4, Math.min(e.clientX, innerWidth - m.offsetWidth - 4)) + 'px'; m.style.top = Math.max(4, Math.min(e.clientY, innerHeight - m.offsetHeight - 4)) + 'px'; };
}
function ui42Shown(top, id){ return ui37FlagOf(top, id) === 'yes' ? 'yes' : 'no'; }
function ui37CarriedIndex(n, maps){
  const out = new Map();
  if(n != null && n >= 0 && n <= 1) ui43TutorialCards().forEach(id=>{ if(!out.has(id)) out.set(id, UI47_TUT); });
  if(n != null && n >= 0 && n <= 1 && typeof mc3DeckCards === 'function') mc3DeckCards().forEach((v, id)=>{ if(!out.has(id)) out.set(id, UI47_TUT); });
  (maps || []).filter(m=> m && m.n != null && m.n < n).sort((a, b)=> a.n - b.n).forEach(m=>{ (m.yes || []).forEach(id=>{ if(!out.has(id)) out.set(id, m.n); }); });
  return out;
}
function list1PicksOf(id){ const m = ((typeof CLAUDE_NEW !== 'undefined' && CLAUDE_NEW && CLAUDE_NEW.list1) || {})[id] || {}; return (m.picks || []).concat(m.concepts || []).filter(e=> e && typeof e.id === 'string').map(e=> ({id: e.id, why: e.why || e.role || ''})); }
function list1SideOwnIndex(n, maps){
  const out = new Map(); if(n == null) return out;
  try{ ui44ProsSubs().forEach(sm=>{ const u = mapNumberOf(ui44After(sm.id)); if(u == null || u >= n) return; const own = ui37CarriedIndex(u + 1, maps); let l = []; try{ l = mpEntry(mpTopOf(sm.id)).submaps[sm.id] || []; }catch(e){}
    l.concat(ui37Ent(sm.id).yes).forEach(id=>{ if(!own.has(id) && (!out.has(id) || out.get(id) > u)) out.set(id, u); }); }); }catch(e){}
  return out;
}
function ui37Targets(top){ const n = mapNumberOf(top), sub = typeof ui44IsSub === 'function' && ui44IsSub(top), d0 = sub ? {own: 3, carried: 8}   : (th6Targets(n == null ? 2 : n) || {own: 0, carried: 0}), d = {own: Math.max(d0.own, LIST1_NEW_TARGETS[top] || 0), carried: d0.carried}, t = ui37Ent(top).t, num = v=> (v === '' || v == null || !(Number(v) >= 0)) ? null : Math.round(Number(v));
  return {n: num(t.n) != null ? num(t.n) : d.own, c: num(t.c) != null ? num(t.c) : d.carried, dn: d.own, dc: d.carried, lo: sub && num(t.n) == null ? Math.min(1, d.own) : null  }; }
function ui37Prospects(top, defs, ok){
  const side = ui38SideOnly(top);
  const out = new Map(), add = (id, src, why)=>{ if(!id || !(ui38Concept(id) || (defs[id] && ok(id))) || (src !== 'flag' && src !== 'tut' && side.has(id))) return; let e = out.get(id); if(!e){ e = {id, src: new Set(), why: ''}; out.set(id, e); } e.src.add(src); if(why && !e.why) e.why = String(why); };
  try{ mpEntry(top).cards.forEach(id=> add(id, 'list')); }catch(e){}
  try{ const rv = rv1ReviewOf({key: 'cards'}, top); if(rv) (rv.maybe || []).forEach(e=> e && add(e.id, 'maybe', e.why)); }catch(e){}
  const cn = (typeof CLAUDE_NEW !== 'undefined' && CLAUDE_NEW) || {}, n = mapNumberOf(top);
  ((cn.theme5 || {})[top] || []).forEach(e=> e && add(e.id, 'claude', e.why));
  if(n != null) ((cn.skillrec || {})[String(n)] || []).forEach(e=> e && add(e.id, 'claude', e.why));
  list1PicksOf(top).forEach(e=> add(e.id, 'list1', e.why));
  const c = (cn.content17 || {})[top]; ((c && c.groups) || []).slice().sort((a, b)=> (b.current ? 1 : 0) - (a.current ? 1 : 0)).forEach(g=> (g.picks || []).forEach(p=> p && add(p.id, p.source === 'new' ? 'newcard' : 'claude', (g.theme ? g.theme + ': ' : '') + (p.why || ''))));
  const e = ui37Ent(top); e.yes.concat(e.no).forEach(id=> add(id, 'flag'));
  ui47AdminOf(top).forEach(id=> add(id, 'flag'));
  ui47SuggestedOf(top).forEach(id=> add(id, 'suggest'));
  if(n != null && n >= 0 && n <= 1) ui43TutorialCards().forEach(id=> add(id, 'tut'));
  if(n != null && n >= 0 && n <= 1 && typeof mc3DeckCards === 'function') mc3DeckCards().forEach((v, id)=> add(id, 'tut'));
  return out;
}
function ui41YesAnywhere(id){ try{ return ui37MapsData().some(m=> m.yes.includes(id)); }catch(e){ return false; } }
function ui41Allowed(id, defs){ const d = defs[id]; return !d || !d.faction || d.faction === 'base' || ui41YesAnywhere(id); }
function ui41Cap(top, list, defs){
  const cap = ((UI38_PROS && UI38_PROS.rules) || {}).familyCap || 2, cnt = {}, keep = new Set(), yes = new Set(ui47YesList(top));
  const fixed = p=> p.src.has('list') || p.src.has('tut') || p.src.has('suggest')   || p.src.has('list1')   || yes.has(p.id);
  list.forEach(p=>{ if(fixed(p)){ keep.add(p.id); const f = ui38Family(p.id, defs); if(f) cnt[f] = (cnt[f] || 0) + 1; } });
  list.forEach(p=>{ if(keep.has(p.id)) return; const f = ui38Family(p.id, defs); if(f && (cnt[f] || 0) >= cap) return; if(f) cnt[f] = (cnt[f] || 0) + 1; keep.add(p.id); });
  return list.filter(p=> keep.has(p.id));
}
function ui37ChosenFirst(sp, yes0, key){ const f = p=> yes0.has(p.id) || ui47IsAdminAdded(key, p.id) ? 0 : 1; sp.neu.sort((a, b)=> f(a) - f(b)); sp.car.sort((a, b)=> f(a) - f(b)); return sp; }
function ui37Split(top, defs, ok){
  const n = mapNumberOf(top), maps = ui37MapsData(), idx = ui37CarriedIndex(n, maps), pros = ui37Prospects(top, defs, ok), neu = [], car = [];
  const SRC = {list: 0, list1: 1, maybe: 1, claude: 2, newcard: 3, flag: 4, suggest: 5}, rank = p=> Math.min(...[...p.src].map(s=> SRC[s] == null ? 9 : SRC[s]));
  const nm = id=> String(ui38Concept(id) ? ui38Concept(id).name : defs[id].name), rs = id=> ui38Concept(id) ? roadRarityStep(ui38Concept(id).rarity) : roadRarityStep(defs[id].rarity);
  const by = (a, b)=> rank(a) - rank(b) || rs(a.id) - rs(b.id) || nm(a.id).localeCompare(nm(b.id));
  pros.forEach(p=> (idx.has(p.id) ? car : neu).push(p));
  neu.sort(by); car.sort(by);
  const neu2 = ui41Cap(top, neu, defs); neu.length = 0; neu.push(...neu2);
  ui38Fill(top, defs, ok, idx, neu, car);
  const sx = list1SideOwnIndex(n, maps), idx2 = new Map(idx);
  for(let i = neu.length - 1; i >= 0; i--){ const p = neu[i]; if(sx.has(p.id)){ idx2.set(p.id, sx.get(p.id)); neu.splice(i, 1); car.push(p); } }
  carry1Carried(top, neu, car, idx2, carry1Earlier(n, maps, false), defs, ok);
  ui47SuggestFirst(top, neu);
  return {n, neu, car, extra: [], idx: idx2};
}
function ui37SetFlag(top, id, flag){
  const e = ui37Ent(top); e.yes = e.yes.filter(x=> x !== id); e.no = e.no.filter(x=> x !== id);
  if(flag === 'yes') e.yes.push(id); else if(flag === 'no') e.no.push(id);
  if(flag !== 'yes' && ((rw3State.r || {})[top] || []).includes(id)) rw3Toggle(top, id, false);
  ui37Picks[top] = {yes: e.yes, no: e.no, t: e.t, after: e.after, localAt: Date.now()}; ui37Save(); ui37Publish(top); ceRefreshMapChips();
}
function ui37SetTarget(top, k, v){ const e = ui37Ent(top), t = Object.assign({}, e.t); if(v === '' || v == null) delete t[k]; else t[k] = Math.max(0, Math.min(99, Math.round(Number(v) || 0)));
  ui37Picks[top] = {yes: e.yes, no: e.no, t, after: e.after, localAt: Date.now()}; ui37Save(); ui37Publish(top); }
function ui37ExportRows(){
  const defs = getCardDefs(), rows = [], maps = ui37MapsData();
  maps.forEach(m=>{ const e = ui37Ent(m.id), yes = ui47YesList(m.id); if(!yes.length && !e.no.length) return; let idx = ui37CarriedIndex(m.n, maps); const tg = ui37Targets(m.id);
    let shown = []; try{ const ok0 = id=> !!defs[id] && ui41Allowed(id, defs), sp = ui37Split(m.id, defs, ok0); shown = sp.neu.concat(sp.car).map(p=> p.id); idx = sp.idx;   }catch(x){}
    const have = new Set(yes);
    yes.map(id=> [id, 'yes']).concat([...new Set(e.no.concat(shown))].filter(id=> !have.has(id)).map(id=> [id, 'no'])).forEach(([id, flag])=>{ const c = ui38Concept(id);
      rows.push(Object.assign({mapNo: m.n, mapId: m.id, map: m.name, cardId: id, card: c ? c.name : (defs[id] && defs[id].name) || id, flag, group: idx.has(id) ? 'carried' : 'new', carriedFrom: idx.has(id) ? (idx.get(id) === UI47_TUT ? 'tutorial' : idx.get(id)) : null, targetNew: tg.n, targetCarried: tg.c, adminAdd: ui47IsAdminAdded(m.id, id)},
        c ? {concept: true, animal: c.animal, family: c.family, element: c.element, rarity: c.rarity, role: c.role, conceptMap: c.mapNo} : {concept: false})); }); });
  try{ ui44ExportRows(rows, defs); }catch(x){}
  return rows;
}
function ui37ExportFile(kind){
  const rows = ui37ExportRows(), q = v=> { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const cols = ['mapNo', 'mapId', 'map', 'cardId', 'card', 'flag', 'group', 'carriedFrom', 'targetNew', 'targetCarried', 'concept', 'animal', 'family', 'element', 'rarity', 'role', 'sub', 'unlockAfterId', 'unlockAfterNo', 'currentUnlockId'];
  const body = kind === 'csv' ? cols.join(',') + '\n' + rows.map(r=> cols.map(c=> q(r[c])).join(',')).join('\n') + '\n' : JSON.stringify({exported: new Date().toISOString(), source: 'UI37 / UI38 map card prospects', rows, concepts: ui38ExportConcepts(), submapUnlocks: (()=>{ try{ return ui44UnlockPicks(); }catch(e){ return []; } })()}, null, 1);
  window.__ui37Last = {kind, body};
  try{ const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], {type: kind === 'csv' ? 'text/csv' : 'application/json'})); a.download = 'bramblewood-map-picks.' + (kind === 'csv' ? 'csv' : 'json'); document.body.appendChild(a); a.click(); a.remove(); }catch(e){}
  return body;
}
function ui37TileHTML(top, p, kind, defs, idx, rvMap){
  const f = mc3Flag(top, p.id), fs = f === 'yes' ? 'yes' : 'no'  , c = ui38Concept(p.id), d = c || defs[p.id], from = idx.get(p.id), rv = rvMap && rvMap.get(p.id);
  const names = [...p.src].filter(s=> (s !== 'flag' || p.src.size === 1) && s !== 'tut' && s !== 'suggest'  );
  const short = (cls, mark, full, why)=> `<b class="${cls}" title="${escapeAttr(why || full)}" aria-label="${escapeAttr(full)}">${escapeHtml(mark)}</b>`;
  const srcText = s=> UI37_SRC_TX[s] ? UI37_SRC_TX[s]() : s, SHORT = {claude: 'AI', list1: 'AI', flag: '★', newcard: '🆕', earlier: '↩'};
  const listed = names.includes('list') ? short('ui37-src is-list', '📋', srcText('list')) : '';
  const src = [...new Set(names.filter(s=> s !== 'list').map(s=> short('ui37-src is-' + s, SHORT[s] || srcText(s), srcText(s), s === 'earlier' ? p.why : '')))].join('');
  const fromPill = kind !== 'new' && from != null ? (from === UI47_TUT ? `<b class="ui37-from is-tut" title="${escapeAttr(TX('ui.ui47-from-tut-tip'))}" aria-label="${escapeAttr(TX('tutorial.tutorial'))}">T</b>` : `<b class="ui37-from" title="${escapeAttr(TX('ui.ui47-from-tip', {n: from}))}">${escapeHtml(TX('ui.ui37-from', {n: from}))}</b>`) : '';
  const admPill = ui47IsAdminAdded(top, p.id) ? short('ui47-adm', 'AI', TX('ui.ui47-admin-added')) : '', usedChip = ui47UsedChipHTML(p.id);
  const sugPill = ui47IsSuggested(top, p.id) ? short('ui47-sug', '💡', TX('ui.ui47-suggested')) : '';
  const btn = (k, lab)=> `<button type="button" class="ui37-yn-b is-${k}${f === k ? ' on' : ''}" data-ui37-flag="${k}" aria-pressed="${f === k ? 'true' : 'false'}">${escapeHtml(lab)}</button>`;
  const card = c ? ui39ConceptCardHTML(c) : rv ? rv1TileHTML(rv.e, rv.kind, defs, 'cards') : ui39PlainTileHTML(p.id, defs, p.why || '');
  let facts = c ? '' : rw3LabelsHTML(top, p.id, d), fac = ''; facts = facts.replace(/<b class="ui47-used rw3-lab is-fac"[^>]*>[^<]*<\/b>/, m=>{ fac = m; return ''; });
  const from1 = fromPill + (rv && !c ? rw3PillHTML(p.id, d) : '') + sugPill + admPill + src + fac;
  const row1 = card.includes('<span class="rv2-pills">') ? card.replace('<span class="rv2-pills">', ()=> '<span class="rv2-pills">' + from1) : card + `<span class="rv2-pills">${from1}</span>`;
  return `<div class="ui37-tile ui39-tile is-${f || 'none'}${fs === 'no' ? ' ui43-no' : ''}${c ? ' is-concept' : ''}" data-ui37-id="${escapeAttr(p.id)}" data-ui37-kind="${kind}">${mc3Short(row1)}<span class="ui37-pills">${listed}${usedChip}${facts}</span>`
    + `<span class="mc3-row3"><span class="ui37-yn" role="group" aria-label="${escapeAttr(TX('ui.ui37-flag-label', {name: d.name}))}">${btn('yes', '↩ ' + TX('ui.ui37-yes'))}${btn('no', '✂ ' + TX('ui.ui37-no'))}</span>${!c && (fs === 'yes' || rw3IsBaby(d)) ? rw3CtlHTML(top, p.id, d) : ''}</span></div>`;
}
function mc3Short(html){
  const M = {starter: '🌱', baby: '👶', rw3: '🎁', claude: 'AI', owner: '★'};
  return html.replace(/<b class="rv2-pill is-(starter|baby|pack|rw3|claude|owner)"([^>]*)>([^<]*)<\/b>/g, (m, k, attrs, txt)=> `<b class="rv2-pill is-${k}"${attrs} aria-label="${txt.replace(/"/g, '&quot;')}">${k === 'pack' ? '📦' + ((/\d+/.exec(txt) || [''])[0]) : M[k]}</b>`)
    .replace(/(<b class="(?:ui37-src is-claude|ui47-adm|rv2-pill is-claude)"[^>]*>AI<\/b>)([\s\S]*?)<b class="(?:ui37-src is-(?:claude|list1)|ui47-adm)"[^>]*>AI<\/b>/, '$1$2');
}
function ui39ConceptCardHTML(c){
  const tip = c.name + '|' + TX('ui.ui38-concept-tip', {animal: c.animal, element: c.element, rarity: c.rarity}) + ' ' + String(c.role || '').replace(/\|/g, '/');
  const el = (typeof DMG_TYPE_LABEL !== 'undefined' && DMG_TYPE_LABEL[c.element]) || c.element, rar = typeof rarityLabelOf === 'function' ? rarityLabelOf(c.rarity) : c.rarity;
  return `<span class="ui39-ctile"><span class="vis4-mc-card is-large ui38-concept ui39-cc rar-${escapeAttr(c.rarity)}" role="img" tabindex="0" data-zoom-tip="${escapeAttr(tip)}" aria-label="${escapeAttr(c.name)}">`
    + `<b class="ui39-cc-name">${escapeHtml(c.name)}</b><span class="ui39-cc-art" aria-hidden="true">${escapeHtml(TX('ui.ui39-c-noart'))}</span>`
    + `<span class="ui39-cc-line ui39-cc-animal">${escapeHtml(c.animal)}</span><span class="ui39-cc-line">${escapeHtml(el)}</span><span class="ui39-cc-line ui39-cc-rar">${escapeHtml(TX('ui.ui39-c-rarity', {rarity: rar}))}</span>`
    + `<span class="ui39-cc-role">${escapeHtml(c.role || '')}</span></span></span>`;
}
function ui37HeadHTML(top, sp){
  const tg = ui37Targets(top), yes = l=> l.filter(p=> mc3Flag(top, p.id) === 'yes').length;
  const xn = yes(ui47Counted(sp.neu, getCardDefs()))  , yc = yes(sp.car);
  const ct = (k, x, t, dflt, lab, cls)=> `<span class="ui37-ct ${cls}${x === t ? ' is-met' : x > t ? ' is-over' : ''}" data-ui37-ct="${k}">${escapeHtml(lab)} <b class="ui37-x">${x}</b> / <input type="number" min="0" max="99" inputmode="numeric" data-ui37-target="${k}" value="${t}" title="${escapeAttr(TX('ui.ui37-target-tip', {n: sp.n, t: dflt}))}" aria-label="${escapeAttr(TX('ui.ui37-target-tip', {n: sp.n, t: dflt}))}"></span>`;
  return `<div class="ui37-head">${mc3MapSelectHTML(top)}`
    + ct('n', xn, tg.n, tg.dn, TX('ui.ui37-flagged-new'), 'is-new') + ct('c', yc, tg.c, tg.dc, TX('ui.ui37-flagged-carried'), 'is-car')
    + `<span class="ui37-exp" title="${escapeAttr(TX('ui.ui37-export-tip'))}"><button type="button" class="btn small" data-ui37-export="json">⬇ ${escapeHtml(TX('ui.ui37-export'))} .json</button><button type="button" class="btn small" data-ui37-export="csv">.csv</button></span><span class="panel-sub ui37-status" id="ui37Status" role="status">${escapeHtml(ui37StatusText())}</span></div>`
    + `<p class="panel-sub ui37-sub">${escapeHtml(TX('ui.ui38-sub'))}</p>`;
}
function ui39ReviewMap(top, ok, sec){
  const out = new Map(); let rv = null; try{ rv = rv1ReviewOf(sec || {key: 'cards'}, top); }catch(e){} if(!rv) return out;
  [['chosen', rv.chosen], ['maybe', rv.maybe], ['cut', rv.cut]].forEach(([kind, l])=> (l || []).forEach(e=>{ if(e && ok(e.id) && !out.has(e.id)) out.set(e.id, {e, kind}); }));
  return out;
}
function mc3Earlier(top, sp){
  const n = ui44IsSub(top) ? (sp.n == null ? 0 : sp.n + 1) : sp.n, out = ui37CarriedIndex(n, ui37MapsData());
  if(!ui44IsSub(top)) list1SideOwnIndex(n, ui37MapsData()).forEach((u, id)=>{ if(!out.has(id)) out.set(id, u); });
  return out;
}
function ui37GroupsHTML(top, defs, sp, rvMap, secKey){ ui47UsageCache = ui47Usage(); rw3Ctx = rw3MakeCtx(top, defs); try{ return ui37GroupsHTML0(top, defs, sp, rvMap, secKey); } finally { ui47UsageCache = null; rw3Ctx = null; } }
function ui37GroupsHTML0(top, defs, sp, rvMap, secKey){ secKey = secKey || 'cards';
  const rl = (UI38_PROS && UI38_PROS.rules) || {}, mn = {new: rl.newTarget || 45};
  const offIds = ui37Ent(top).no.filter(id=> ui38Concept(id) || defs[id]), off = new Set(offIds), may = mc3Earlier(top, sp);
  const tileOf = (p, kind)=> ui37TileHTML(top, p, kind, defs, sp.idx, rvMap);
  const carry = `<input type="search" class="mc3-carry" data-mc3-carry data-text-filter list="mc3Cards" autocomplete="off" placeholder="${escapeAttr(TX('ui.mc3-carry'))}" aria-label="${escapeAttr(TX('ui.mc3-carry'))}"><datalist id="mc3Cards">${[...may].filter(([id])=> defs[id] && mc3Flag(top, id) !== 'yes').map(([id, n])=> `<option value="${escapeAttr(defs[id].name)}" data-id="${escapeAttr(id)}">${escapeHtml(n === UI47_TUT ? 'T' : TX('ui.ui37-from', {n}))}</option>`).sort().join('')}</datalist>`;
  const grp = (cls, title, all, kind)=>{ const list = all.filter(p=> !off.has(p.id)); return `<section class="pk1-mc-sec rv2-panel ui37-grp ${cls}" data-ui37-grp="${kind}"><h3>${escapeHtml(title)} <small data-ui38-n="${list.length}"${kind === 'new' ? ` title="${escapeAttr(TX('ui.ui47-baby-note'))}"` : ''}>${kind === 'new' ? ui47Counted(list, defs).length : list.length}</small> ${kind === 'new' && !ui44IsSub(top) ? `<small class="ui38-min">${escapeHtml(TX('ui.ui38-min', {n: mn.new}))}</small>` : ''}</h3><p class="mc3-line">${escapeHtml(TX(kind === 'new' ? 'ui.mc3-new-line' : 'ui.mc3-car-line'))}</p>${kind === 'carried' ? carry : ''}<div class="vis4-mc-row rv1-row ui37-row">${list.length ? list.map(p=> tileOf(p, kind)).join('') : '<span class="panel-sub">–</span>'}</div></section>`; };
  const shown = new Set(sp.neu.concat(sp.car).map(p=> p.id).concat(offIds)), rest = {chosen: [], maybe: [], cut: []};
  rvMap.forEach((v, id)=>{ if(!shown.has(id)) rest[v.kind].push(v.e); });
  const part = (kind, label)=> rest[kind].length ? `<div class="rv1-part is-${kind}" data-ui39-rest="${kind}"><h4>${escapeHtml(label)} <small>${rest[kind].length}</small></h4><div class="vis4-mc-row rv1-row">${rv1TilesHTML(rest[kind], kind, defs, secKey)}</div></div>` : '';
  const fold = offIds.length ? `<details class="pk1-mc-sec rv2-panel mc3-off"${mc3OffOpen ? ' open' : ''}><summary>${escapeHtml(TX('ui.mc3-off', {n: offIds.length}))}</summary><div class="vis4-mc-row rv1-row ui37-row">${offIds.map(id=> tileOf({id, src: new Set(['flag']), why: ''}, sp.idx.has(id) ? 'carried' : 'new')).join('')}</div></details>` : '';
  return grp('is-new', TX('ui.ui37-new'), sp.neu, 'new') + grp('is-car', TX('ui.ui37-carried'), sp.car, 'carried')
    + part('chosen', TX('ui.rv1-chosen')) + part('maybe', TX('ui.rv1-maybe')) + part('cut', TX('ui.rv1-cut')) + fold;
}
function ar1SetWants(mapId, wants){ ar1Local[mapId] = {wants, localAt: Date.now()}; ar1Save(); ar1Publish(mapId); }
function ar1CardCarries(d, skill){
  if(!d) return false; if(cardHasSkill(d, skill)) return true;
  for(let l = 1; l <= 10; l++){ const a = d.levelSkills && d.levelSkills[l], b = d.levelBonus && d.levelBonus[l] && d.levelBonus[l].skills;
    if((a && cardHasSkill({effects: a}, skill)) || (b && cardHasSkill({effects: b}, skill))) return true; }
  return false;
}
function ar1IsMet(skill, ids, defs){ return ids.some(id=> ar1CardCarries(defs[id], skill)); }
function ar1ListIds(key, ok){
  const defs = getCardDefs(), ids = new Set(ui47YesList(key)); try{ if(!ui44IsSub(key)) ui39ReviewMap(key, ok).forEach((v, id)=>{ if(v.kind === 'chosen') ids.add(id); }); }catch(e){}
  return [...ids].filter(id=> defs[id]);
}
function ar1SkillList(){
  const seen = new Set(); return SKILL_DEFS.filter(x=> x.key && x.label && !seen.has(x.key) && seen.add(x.key)).map(x=> ({key: x.key, label: String(x.label)})).sort((a, b)=> a.label.localeCompare(b.label));
}
function ar1Dialog(){
  return new Promise(resolve=>{
    const list = ar1SkillList(); let pick = '';
    const ov = document.createElement('div'); ov.className = 'modal-overlay bw-text-dialog ar1-dialog';
    ov.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${escapeAttr(TX('ui.ar1-title'))}">
      <div class="modal-head-row"><h2>➕ ${escapeHtml(TX('ui.ar1-title'))}</h2><button type="button" class="modal-close-btn" data-x aria-label="${escapeAttr(TX('ui.ar1-cancel'))}">✕</button></div>
      <p class="panel-sub">${escapeHtml(TX('ui.ar1-body'))}</p>
      <input data-text-filter type="search" class="ar1-search" autocomplete="off" placeholder="${escapeAttr(TX('ui.ar1-search'))}" aria-label="${escapeAttr(TX('ui.ar1-search'))}">
      <ul class="ar1-skills" role="listbox"></ul>
      <input type="text" class="ar1-note" maxlength="200" placeholder="${escapeAttr(TX('ui.ar1-note'))}" aria-label="${escapeAttr(TX('ui.ar1-note'))}">
      <div class="modal-actions"><button type="button" class="btn ghost" data-x>${escapeHtml(TX('ui.ar1-cancel'))}</button><button type="button" class="btn primary" data-ok disabled>${escapeHtml(TX('ui.ar1-add'))}</button></div></div>`;
    document.body.appendChild(ov);
    const ul = ov.querySelector('.ar1-skills'), q = ov.querySelector('.ar1-search'), note = ov.querySelector('.ar1-note'), okb = ov.querySelector('[data-ok]');
    const paint = ()=>{ const t = q.value.trim().toLowerCase();
      ul.innerHTML = list.filter(x=> !t || x.label.toLowerCase().includes(t)).map(x=> `<li role="option" data-ar1-skill="${escapeAttr(x.key)}" aria-selected="${x.key === pick}" class="${x.key === pick ? 'on' : ''}"><span aria-hidden="true">${escapeHtml(SKILL_ICON[x.key] || '•')}</span> ${escapeHtml(x.label)}</li>`).join('');
      okb.disabled = !pick; };
    const done = v=>{ ov.remove(); resolve(v); };
    ov.querySelectorAll('[data-x]').forEach(b=> b.onclick = ()=> done(null)); ov.onclick = e=>{ if(e.target === ov) done(null); };
    ul.onclick = e=>{ const li = e.target.closest('[data-ar1-skill]'); if(li){ pick = li.dataset.ar1Skill; paint(); } };
    q.addEventListener('input', paint); okb.onclick = ()=>{ if(pick) done({skill: pick, note: note.value.trim().slice(0, 200)}); };
    ov.addEventListener('keydown', e=>{ if(e.key === 'Escape'){ e.stopPropagation(); done(null); } else if(e.key === 'Enter' && pick && e.target !== q){ e.preventDefault(); okb.click(); } });
    paint(); q.focus();
  });
}
function ar1Css(){
  if(document.getElementById('ar1Css')) return;
  const st = document.createElement('style'); st.id = 'ar1Css';
  st.textContent = '.ar1-box{display:flex; flex-wrap:wrap; align-items:center; gap:6px 10px; margin:6px 0; max-width:100%;} .ar1-tiles{flex:1 1 100%; display:flex; flex-wrap:wrap; gap:6px; margin:0; padding:0; list-style:none;}'
    + ' .ar1-tile{display:flex; align-items:flex-start; gap:6px; max-width:100%; min-width:0; padding:6px 8px; border-radius:10px; border:1px dashed var(--accent); background:var(--surface-2); color:var(--ink);} .ar1-tile.is-met{opacity:.6; border-style:solid;}'
    + ' .ar1-tile .ar1-t{min-width:0; overflow-wrap:anywhere;} .ar1-tile small{color:var(--ink-muted);} .ar1-x{flex:none; min-width:32px; min-height:32px;}'
    + ' .ar1-skills{list-style:none; margin:6px 0; padding:0; max-height:220px; overflow-y:auto; border-radius:10px; border:1px solid var(--surface-border); background:var(--surface-2);} .ar1-skills li{padding:8px 10px; cursor:pointer;} .ar1-skills li.on, .ar1-skills li:hover{background:var(--accent); color:var(--accent-ink);}'
    + ' .ar1-search, .ar1-note{width:100%; box-sizing:border-box; font:inherit; padding:7px 10px; border-radius:10px; border:1px solid var(--surface-border); background:var(--surface-2); color:var(--ink);}';
  document.head.appendChild(st);
}
function ar1Mount(after, key, ok){
  ar1Css();
  const box = document.createElement('div'); box.id = 'ar1Wants'; box.className = 'ar1-box'; after.insertAdjacentElement('afterend', box);
  const draw = ()=>{
    const defs = getCardDefs(), ids = ar1ListIds(key, ok), all = ar1WantsOf(key).map((w, i)=> ({w, i, met: ar1IsMet(w.skill, ids, defs)})), nMet = all.filter(x=> x.met).length;
    const shown = all.filter(x=> !x.met || ar1ShowMet);
    box.innerHTML = `<button type="button" class="btn small" id="ar1AddBtn">➕ ${escapeHtml(TX('ui.ar1-btn'))}</button>`
      + (nMet ? `<label class="panel-sub"><input type="checkbox" id="ar1MetChk" ${ar1ShowMet ? 'checked' : ''}> ${escapeHtml(TX('ui.ar1-show-met', {n: nMet}))}</label>` : '')
      + (shown.length ? `<ul class="ar1-tiles">${shown.map(({w, i, met})=> { const p = skillDefOf(w.skill), lab = p ? p.label : w.skill;
        return `<li class="ar1-tile${met ? ' is-met' : ''}" data-ar1-want="${escapeAttr(w.skill)}"><span aria-hidden="true">${met ? '✔' : '➕'} ${escapeHtml(SKILL_ICON[w.skill] || '•')}</span><span class="ar1-t"><b>${escapeHtml(TX(met ? 'ui.ar1-met' : 'ui.ar1-wanted'))}: ${escapeHtml(lab)}</b>${w.note ? ` <small>${escapeHtml(w.note)}</small>` : ''}</span>`
          + `<button type="button" class="btn small ghost ar1-x" data-ar1-rm="${i}" aria-label="${escapeAttr(TX('ui.ar1-remove', {skill: lab}))}" title="${escapeAttr(TX('ui.ar1-remove', {skill: lab}))}">✕</button></li>`; }).join('')}</ul>` : '');
  };
  box.addEventListener('click', async e=>{
    const t = e.target; let b;
    if(t.closest('#ar1AddBtn')){ e.stopPropagation(); const r = await ar1Dialog(); if(!r) return; ar1SetWants(key, ar1WantsOf(key).concat([{skill: r.skill, note: r.note, at: new Date().toISOString()}])); draw(); }
    else if((b = t.closest('[data-ar1-rm]'))){ e.stopPropagation(); const i = Number(b.dataset.ar1Rm); ar1SetWants(key, ar1WantsOf(key).filter((_, j)=> j !== i)); draw(); }
  });
  box.addEventListener('change', e=>{ if(e.target.id === 'ar1MetChk'){ ar1ShowMet = e.target.checked; draw(); } });
  ar1Live = {key, draw}; return {box, draw};
}
function ui37Mount(ov, top, mapId, ok){
  ui37Live = null;
  const isSub = ui44IsSub(mapId);
  if(!adminModeEnabled || (mpIsSub(mapId) && !isSub)) return;
  const modal = ov.querySelector('.pk1-mc-modal'), body = modal && modal.querySelector('.pk1-mc-body'); if(!body || !(isSub || ui37MapsData().some(m=> m.id === top))) return;
  const key = isSub ? mapId : top, subSec = isSub ? mapPoolSections(top).find(x=> x.sub === mapId) : null;
  const yes0 = new Set(ui37Ent(key).yes);
  try{ localStorage.removeItem(UI37_VIEW_KEY); }catch(e){}
  const keys = mapPoolSections(top).filter(s=> isSub ? (s.key === 'special' || s.sub === mapId || (MP_EXTRA_LISTS[s.sub] && MP_EXTRA_LISTS[s.sub].map === mapId)) : (s.key === 'cards' || s.key === 'special')).map(s=> s.key), old = body.children[keys.indexOf(isSub ? 'sub:' + mapId : 'cards')];
  const wrap = document.createElement('section'); wrap.id = 'ui37Pros'; wrap.className = 'pk1-mc-sec ui39-list';
  if(old && old.matches('.pk1-mc-sec:not(.ui13-baby-sec)') && !old.hasAttribute('data-rv-special')){ ['data-rv-i', 'data-rv-n', 'data-rv-m', 'data-rv-label'].forEach(a=>{ if(old.hasAttribute(a)) wrap.setAttribute(a, old.getAttribute(a)); }); if(old.classList.contains('has-rv1')) wrap.classList.add('has-rv1'); old.replaceWith(wrap); }
  else body.insertBefore(wrap, body.firstChild);
  const cl = modal.querySelector('#ui22McClaude'); if(cl) cl.remove();
  const head = document.createElement('div'); head.className = 'ui39-head'; head.id = 'ui39Head';
  const at = modal.querySelector(':scope > .rv1-bar') || modal.querySelector('.modal-head-row + .panel-sub') || modal.querySelector('.modal-head-row'); at.insertAdjacentElement('afterend', head);
  modal.dataset.ui39 = '1'; ui38Css(); ui47Css();
  const addBox = document.createElement('div'); addBox.id = 'ui47Add'; addBox.className = 'ui47-add';
  addBox.innerHTML = `<button type="button" class="btn small" id="ui47AddBtn" aria-expanded="false" aria-controls="ui47AddPanel">➕ ${escapeHtml(TX('ui.ui47-add'))}</button><span class="panel-sub ui47-msg" id="ui47Msg" role="status"></span>`
    + `<div class="ui47-panel" id="ui47AddPanel" hidden><input data-text-filter type="search" id="ui47AddIn" class="ui47-in" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="ui47AddList" aria-autocomplete="list" placeholder="${escapeAttr(TX('ui.ui47-add-ph'))}" aria-label="${escapeAttr(TX('ui.ui47-add-ph'))}"><ul class="ui47-list" id="ui47AddList" role="listbox"></ul></div>`;
  head.insertAdjacentElement('afterend', addBox);
  const wantsBox = ar1Mount(addBox, key, ok);
  const aBtn = addBox.querySelector('#ui47AddBtn'), aPanel = addBox.querySelector('#ui47AddPanel'), aIn = addBox.querySelector('#ui47AddIn'), aList = addBox.querySelector('#ui47AddList'), aMsg = addBox.querySelector('#ui47Msg');
  let aAct = 0, aRes = [];
  const aClose = ()=>{ aPanel.hidden = true; aBtn.setAttribute('aria-expanded', 'false'); aIn.setAttribute('aria-expanded', 'false'); aIn.value = ''; aList.innerHTML = ''; aRes = []; };
  const aShow = ()=>{ const defs = getCardDefs(); aRes = ui47Search(aIn.value, defs, ok); aAct = Math.min(aAct, Math.max(0, aRes.length - 1));
    aList.innerHTML = aIn.value.trim() ? (aRes.length ? aRes.map((id, i)=>{ const d = defs[id], yes = ui42Shown(key, id) === 'yes'; return `<li role="option" id="ui47Opt${i}" data-ui47-pick="${escapeAttr(id)}" aria-selected="${i === aAct}" class="${i === aAct ? 'on' : ''}"><b>${escapeHtml(d.name)}</b> <small>${escapeHtml([d.rarity, d.animal].filter(Boolean).join(' · '))}${yes ? ' · ' + escapeHtml(TX('ui.ui47-add-yes')) : ''}</small></li>`; }).join('') : `<li class="ui47-none" role="presentation">${escapeHtml(TX('ui.ui47-add-none'))}</li>`) : '';
    aIn.setAttribute('aria-expanded', aRes.length ? 'true' : 'false'); if(aRes.length) aIn.setAttribute('aria-activedescendant', 'ui47Opt' + aAct); else aIn.removeAttribute('aria-activedescendant'); };
  const aPick = id=>{ const defs = getCardDefs(); if(!id || !defs[id]) return; if(mc3Flag(key, id) !== 'yes') ui37SetFlag(key, id, 'yes'); aClose(); draw();
    const tile = wrap.querySelector(`.ui37-tile[data-ui37-id="${CSS.escape(id)}"]`), g = tile && tile.closest('[data-ui37-grp]'), grp = g ? g.dataset.ui37Grp : '';
    aMsg.textContent = grp ? TX('ui.ui47-added', {name: defs[id].name, group: grp === 'new' ? TX('ui.ui37-new') : TX('ui.ui37-carried')}) : '';
    if(tile){ try{ tile.scrollIntoView({block: 'center'}); }catch(e){} tile.classList.add('ui47-hl'); setTimeout(()=> tile.classList.remove('ui47-hl'), 2500); }
    try{ aBtn.focus(); }catch(e){} };
  aBtn.addEventListener('click', e=>{ e.stopPropagation(); if(aPanel.hidden){ aPanel.hidden = false; aBtn.setAttribute('aria-expanded', 'true'); aIn.focus(); } else aClose(); });
  aIn.addEventListener('input', ()=>{ aAct = 0; aShow(); });
  aIn.addEventListener('keydown', e=>{
    if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault(); if(aRes.length){ aAct = (aAct + (e.key === 'ArrowDown' ? 1 : aRes.length - 1)) % aRes.length; aShow(); const o = aList.querySelector('.on'); if(o) o.scrollIntoView({block: 'nearest'}); } }
    else if(e.key === 'Enter'){ e.preventDefault(); if(aRes[aAct]) aPick(aRes[aAct]); }
    else if(e.key === 'Escape'){ e.stopPropagation(); aClose(); try{ aBtn.focus(); }catch(x){} } });
  aList.addEventListener('click', e=>{ const li = e.target.closest('[data-ui47-pick]'); if(li){ e.stopPropagation(); aPick(li.dataset.ui47Pick); } });
  const draw = ()=>{ const keep = modal.scrollTop, defs = getCardDefs(), ok2 = id=> ok(id) && (ui41Allowed(id, defs) || ui37Ent(key).no.includes(id))  ;
    if(isSub){ const sp = ui37ChosenFirst(ui44Split(mapId, defs, ok2), yes0, key); head.innerHTML = ui44HeadHTML(mapId, sp) + mapui2BarHTML(mapId); wrap.innerHTML = ui37GroupsHTML(mapId, defs, sp, ui39ReviewMap(top, ok2, subSec), 'sub:' + mapId); }
    else { const sp = ui37ChosenFirst(ui37Split(top, defs, ok2), yes0, key); head.innerHTML = ui37HeadHTML(top, sp) + mapui2BarHTML(mapId); wrap.innerHTML = ui37GroupsHTML(top, defs, sp, ui39ReviewMap(top, ok2)); }
    try{ wireRewardZoom(wrap); }catch(e){} try{ wantsBox.draw(); }catch(e){} rv2Update(ov); ui32McRefreshSkills(ov);   modal.scrollTop = keep; };
  const onClick = e=>{
    const t = e.target; let b;
    if((b = t.closest('[data-ui37-flag]'))){ e.stopPropagation(); const tile = b.closest('.ui37-tile'), id = tile.dataset.ui37Id, want = b.dataset.ui37Flag === 'yes' ? 'yes' : 'no'; if(mc3Flag(key, id) !== want) ui37SetFlag(key, id, want); draw(); return; }
    if((b = t.closest('[data-ui37-export]'))){ e.stopPropagation(); ui37ExportFile(b.dataset.ui37Export); return; }
  };
  head.addEventListener('click', onClick); wrap.addEventListener('click', onClick);
  wrap.addEventListener('toggle', e=>{ if(e.target.matches && e.target.matches('.mc3-off')) mc3OffOpen = e.target.open; }, true);
  wrap.addEventListener('change', e=>{ const inp = e.target.closest && e.target.closest('[data-mc3-carry]'); if(!inp) return; const o = [...wrap.querySelectorAll('#mc3Cards option')].find(x=> x.value.toLowerCase() === inp.value.trim().toLowerCase()); if(o) aPick(o.dataset.id); });
  head.addEventListener('change', e=>{
    if(e.target.matches && e.target.matches('[data-mc3-map]')){ mc3Go(e.target.value); return; }
    const sel = e.target.closest && e.target.closest('[data-ui44-after]'); if(sel){ ui44SetAfter(key, sel.value); draw(); return; }
    const inp = e.target.closest && e.target.closest('[data-ui37-target]'); if(!inp) return; ui37SetTarget(key, inp.dataset.ui37Target, inp.value); draw(); });
  ui37Live = {ov, top, draw};
  draw();
}
function ui44MainByNo(n){ return mainConquestMaps().filter(m=> !m.reserved).find(m=> mapNumberOf(m.id) === n) || null; }
function ui44CurrentAfter(subId){
  const m = mpMapById(subId); let n = null; try{ const a = m && m.entry && m.entry.afterMapCleared; n = a ? mapUnlockNumberOf(a) : mapNumberOf(subId); }catch(e){}
  if(n == null) n = mapNumberOf(subId);
  const mm = ui44MainByNo(n); return mm ? mm.id : '';
}
function ui44After(subId){ const a = ui37Ent(subId).after; return a && ui44MainByNo(mapNumberOf(a)) ? a : ui44CurrentAfter(subId); }
function ui44SetAfter(subId, mainId){
  const e = ui37Ent(subId); ui37Picks[subId] = {yes: e.yes, no: e.no, t: e.t, after: mainId === ui44CurrentAfter(subId) ? '' : mainId  , localAt: Date.now()}; ui37Save(); ui37Publish(subId);
}
function ui44UnlockPicks(){ return ui44ProsSubs().filter(m=> ui37Ent(m.id).after).map(m=>{ const a = ui37Ent(m.id).after, c = ui44CurrentAfter(m.id); return {subId: m.id, name: m.name, unlockAfterId: a, unlockAfterNo: mapNumberOf(a), currentUnlockId: c, currentUnlockNo: mapNumberOf(c)}; }); }
function ui44Split(subId, defs, ok){
  const top = mpTopOf(subId), afterId = ui44After(subId), un = mapNumberOf(afterId), maps = ui37MapsData(), idx = ui37CarriedIndex((un == null ? 0 : un) + 1, maps), all = new Map();
  const add = (id, src, why)=>{ if(!id || !(ui38Concept(id) || (defs[id] && ok(id)))) return; let e = all.get(id); if(!e){ e = {id, src: new Set(), why: ''}; all.set(id, e); } e.src.add(src); if(why && !e.why) e.why = String(why); };
  const full = ui37CarriedIndex(Infinity, maps), later = id=> full.has(id) && !idx.has(id);
  const prop = (id, src, why)=>{ if(!later(id)) add(id, src, why); };
  try{ (mpEntry(top).submaps[subId] || []).forEach(id=> add(id, 'list')); }catch(e){}
  try{ const rv = rv1ReviewOf({key: 'sub:' + subId, sub: subId}, top); if(rv) (rv.maybe || []).forEach(e=> e && prop(e.id, 'maybe', e.why)); }catch(e){}
  const P = UI44_SIDE[subId] || {}; (P.fits || []).forEach(id=> prop(id, 'claude')); (P.add || []).forEach(e=> e && prop(e.id, 'claude', e.why));
  list1PicksOf(subId).forEach(e=> prop(e.id, 'list1', e.why));
  const f = ui37Ent(subId); f.yes.concat(f.no).forEach(id=> add(id, 'flag'));
  ui47SuggestedOf(subId).forEach(id=> prop(id, 'suggest'));
  const SRC = {list: 0, list1: 1, maybe: 1, claude: 2, newcard: 3, flag: 4}, rank = p=> Math.min(...[...p.src].map(s=> SRC[s] == null ? 9 : SRC[s]));
  const nm = id=> String(ui38Concept(id) ? ui38Concept(id).name : defs[id].name), rs = id=> ui38Concept(id) ? roadRarityStep(ui38Concept(id).rarity) : roadRarityStep(defs[id].rarity);
  const neu = [], car = []; all.forEach(p=> (idx.has(p.id) ? car : neu).push(p));
  carry1Carried(subId, neu, car, idx, carry1Earlier((un == null ? 0 : un) + 1, maps, true), defs, ok);
  neu.sort((a, b)=> rank(a) - rank(b) || rs(a.id) - rs(b.id) || nm(a.id).localeCompare(nm(b.id)));
  car.sort((a, b)=> idx.get(a.id) - idx.get(b.id) || rs(a.id) - rs(b.id) || nm(a.id).localeCompare(nm(b.id)));
  return {n: un, afterId, neu: ui47SuggestFirst(subId, ui41Cap(subId, neu, defs)), car, extra: [], idx};
}
function ui44HeadHTML(subId, sp){
  const tg = ui37Targets(subId), yes = l=> l.filter(p=> ui37FlagOf(subId, p.id) === 'yes').length, cur = ui44CurrentAfter(subId);
  const mains = mainConquestMaps().filter(x=> !x.reserved && mapNumberOf(x.id) != null && (mapNumberOf(x.id) <= 20 || x.id === cur || x.id === sp.afterId));
  const opts = mains.map(x=> `<option value="${escapeAttr(x.id)}"${x.id === sp.afterId ? ' selected' : ''}>${escapeHtml(TX('ui.ui37-from', {n: mapNumberOf(x.id)}) + ' · ' + (x.icon ? x.icon + ' ' : '') + x.name + (x.id === cur ? ' ' + TX('ui.ui44-current') : ''))}</option>`).join('');
  const ct = (k, x, t, dflt, lab, cls)=> { const tt = TX('ui.ui44-target-tip', {t: dflt}), lo = k === 'n' && tg.lo != null ? tg.lo : t;   return `<span class="ui37-ct ${cls}${x >= lo && x <= t ? ' is-met' : x > t ? ' is-over' : ''}" data-ui37-ct="${k}">${escapeHtml(lab)} <b class="ui37-x">${x}</b> / <input type="number" min="0" max="99" inputmode="numeric" data-ui37-target="${k}" value="${t}" title="${escapeAttr(tt)}" aria-label="${escapeAttr(tt)}"></span>`; };
  return `<div class="ui37-head ui44-head"><span class="ui44-sel"><label class="ui44-after"><span>${escapeHtml(TX('ui.ui44-unlocks-after'))}</span> <select data-ui44-after aria-label="${escapeAttr(TX('ui.ui44-unlocks-after'))}">${opts}</select></label><span class="panel-sub ui44-note">${escapeHtml(TX('ui.ui44-after-note'))}</span></span>${mc3MapSelectHTML(subId)}`
    + ct('n', yes(ui47Counted(sp.neu, getCardDefs())), tg.n, tg.dn, TX('ui.ui37-flagged-new'), 'is-new') + ct('c', yes(sp.car), tg.c, tg.dc, TX('ui.ui37-flagged-carried'), 'is-car')
    + `<span class="ui37-exp" title="${escapeAttr(TX('ui.ui37-export-tip'))}"><button type="button" class="btn small" data-ui37-export="json">⬇ ${escapeHtml(TX('ui.ui37-export'))} .json</button><button type="button" class="btn small" data-ui37-export="csv">.csv</button></span><span class="panel-sub ui37-status" id="ui37Status" role="status">${escapeHtml(ui37StatusText())}</span></div>`
    + `<p class="panel-sub ui37-sub">${escapeHtml(TX('ui.ui44-sub'))}</p>`;
}
function ui44ExportRows(rows, defs){
  ui44ProsSubs().forEach(sm=>{ const e = ui37Ent(sm.id); if(!e.yes.length && !e.no.length && !e.after) return;
    const ok0 = id=> !!defs[id] && ui41Allowed(id, defs), sp = ui44Split(sm.id, defs, ok0), tg = ui37Targets(sm.id), shown = sp.neu.concat(sp.car).map(p=> p.id), have = new Set(e.yes), cur = ui44CurrentAfter(sm.id);
    const base = {mapNo: sp.n, mapId: sm.id, map: sm.name, targetNew: tg.n, targetCarried: tg.c, sub: true, unlockAfterId: sp.afterId, unlockAfterNo: sp.n, currentUnlockId: cur}, n0 = rows.length;
    e.yes.map(id=> [id, 'yes']).concat([...new Set(e.no.concat(shown))].filter(id=> !have.has(id)).map(id=> [id, 'no'])).forEach(([id, flag])=>{ const c = ui38Concept(id);
      rows.push(Object.assign({}, base, {cardId: id, card: c ? c.name : (defs[id] && defs[id].name) || id, flag, group: sp.idx.has(id) ? 'carried' : 'new', carriedFrom: sp.idx.has(id) ? (sp.idx.get(id) === UI47_TUT ? 'tutorial' : sp.idx.get(id)) : null}, c ? {concept: true, animal: c.animal, family: c.family, element: c.element, rarity: c.rarity, role: c.role} : {concept: false})); });
    if(rows.length === n0) rows.push(Object.assign({}, base, {cardId: '', card: '', flag: 'unlock', group: ''}));
  });
}
function ui38Concept(id){ return (typeof id === 'string' && UI38_CONCEPTS[id]) || null; }
function ui38Family(id, defs){ const c = ui38Concept(id); return c ? c.family : ((UI38_PROS.family || {})[id] || (defs[id] && defs[id].animal) || ''); }
function ui38SideOnly(top){
  const main = new Set(), side = new Set(), own = new Set();
  try{ mainConquestMaps().forEach(m=>{ const e = mpEntry(m.id); e.cards.forEach(id=> main.add(id)); Object.values(e.submaps || {}).forEach(l=> (l || []).forEach(id=>{ side.add(id); if(m.id === top) own.add(id); })); }); }catch(e){}
  main.forEach(id=> side.delete(id));
  if(top){ let mine = []; try{ mine = mpEntry(top).cards; }catch(e){} own.forEach(id=>{ if(!mine.includes(id)) side.add(id); }); }
  return side;
}
function ui38WhyText(codes){ return String(codes || '').split('').filter(k=> UI38_WHY[k]).map(k=> UI38_WHY[k]()).join(' · '); }
function ui38Fill(top, defs, ok, idx, neu, car){
  const R = UI38_PROS.rules || {}, cap = R.familyCap || 2, minS = R.newMinScore || 4, newMax = R.newMax || 60, M = (UI38_PROS.maps || {})[top] || {fit: [], concepts: []};
  const side = ui38SideOnly(top), have = new Set(neu.concat(car).map(p=> p.id)), fam = l=>{ const c = {}; l.forEach(p=>{ const f = ui38Family(p.id, defs); if(f) c[f] = (c[f] || 0) + 1; }); return c; };
  const fn = fam(neu), fc = fam(car), usable = id=> !have.has(id) && !side.has(id) && !!defs[id] && ok(id);
  const take = (list, cnt, id, src, why)=>{ const f = ui38Family(id, defs); if(f && (cnt[f] || 0) >= cap) return false; if(f) cnt[f] = (cnt[f] || 0) + 1; have.add(id); list.push({id, src: new Set([src]), why: why || ''}); return true; };
  const concepts = (M.concepts || []).filter(c=> !have.has(c.id) && !idx.has(c.id));
  const cn = ()=> typeof ui47IsBaby === 'function' ? neu.filter(p=> !ui47IsBaby(p.id, defs)).length : neu.length;
  (M.fit || []).forEach(([id, sc, codes])=>{ if(cn() + concepts.length >= newMax || sc < minS || idx.has(id) || !usable(id)) return; take(neu, fn, id, 'fit', ui38WhyText(codes)); });
  concepts.forEach(c=>{ have.add(c.id); neu.push({id: c.id, src: new Set(['concept']), why: c.role || ''}); });
}
function ui38ExportConcepts(){ return Object.values(UI38_CONCEPTS).map(c=> ({id: c.id, mapNo: c.mapNo, mapId: c.mapId, name: c.name, animal: c.animal, family: c.family, element: c.element, rarity: c.rarity, role: c.role, flag: ui42Shown(c.mapId, c.id)})); }
function carry1Earlier(n, maps, side){
  const out = ui37CarriedIndex(n, maps);
  (maps || []).filter(m=> m && m.n != null && m.n < n).sort((a, b)=> a.n - b.n).forEach(m=> (m.list || []).forEach(id=>{ if(!out.has(id)) out.set(id, m.n); }));
  if(!side) list1SideOwnIndex(n, maps).forEach((u, id)=>{ if(!out.has(id)) out.set(id, u); });
  return out;
}
function carry1Carried(mapId, neu, car, idx, may, defs, ok){
  const keep = car.filter(p=> p.src.has('list') || p.src.has('flag')); car.length = 0; car.push(...keep);
  (CARRY1_PICKS[mapId] || []).forEach(e=>{ if(!e || !may.has(e.id) || !defs[e.id] || !ok(e.id)) return;
    const i = neu.findIndex(x=> x.id === e.id); if(i >= 0) car.push(neu.splice(i, 1)[0]);
    let p = car.find(x=> x.id === e.id); if(!p){ p = {id: e.id, src: new Set(), why: ''}; car.push(p); } p.src.add('earlier'); p.why = e.why || p.why; if(!idx.has(e.id)) idx.set(e.id, may.get(e.id)); });
  return car;
}
function ui29PicksText(keys){
  const defs = getCardDefs(), nm = id=> (defs[id] && defs[id].name) || id, lines = [];
  keys.forEach(key=>{ const p = ui29PicksOf(key), parts = [];
    if(p.cut.length) parts.push('cut ' + p.cut.map(nm).join(', ')); if(p.accept.length) parts.push('accept ' + p.accept.map(nm).join(', '));
    if(p.reject.length) parts.push('reject ' + p.reject.map(nm).join(', ')); if(p.added.length) parts.push('added ' + p.added.map(nm).join(', '));
    if(parts.length) lines.push(ui29PlanNameOf(key) + ' [' + key + ']: ' + parts.join('; ')); });
  return lines.join('\n');
}
function ui29ExportAll(){
  const defs = getCardDefs(), nm = id=> (defs[id] && defs[id].name) || id, data = [], lines = [], seen = new Set();
  ui29Lists().forEach(l=>{ if(seen.has(l.plan)) return; seen.add(l.plan);
    const live = ui29ListCards(l, defs), pr = ui29Proposal(l, live), p = ui29PicksOf(l.plan);
    const row = {list: l.plan, name: l.name, now: live, cut: p.cut, accept: p.accept, reject: p.reject, added: p.added, suggested: pr.sug.map(s=> ({id: s.id, kind: s.kind, from: s.from || undefined})), proposedOut: Object.keys(pr.out).map(id=> Object.assign({id}, pr.out[id]))};
    data.push(row);
    const mk = [p.cut.length ? 'cut ' + p.cut.map(nm).join(', ') : '', p.accept.length ? 'accept ' + p.accept.map(nm).join(', ') : '', p.reject.length ? 'reject ' + p.reject.map(nm).join(', ') : '', p.added.length ? 'added ' + p.added.map(nm).join(', ') : ''].filter(Boolean).join('; ') || 'no changes';
    const open = pr.sug.filter(s=> !p.accept.includes(s.id) && !p.reject.includes(s.id)).map(s=> nm(s.id));
    lines.push(l.name + ' [' + l.plan + ']: ' + mk + ' | now ' + live.length + ' cards | suggested ' + pr.sug.length + (open.length ? ' (unmarked: ' + open.join(', ') + ')' : '') + ' | proposed out: ' + (Object.keys(pr.out).map(nm).join(', ') || '-'));
  });
  const head = 'Bramblewood pack editor picks, exported ' + new Date().toISOString().slice(0, 10) + ' (plan ' + (ui29Plan().built || '?') + '). One line per list: "<list> [key]: <the owner\'s cut / accept / reject / added marks> | now N cards | suggested ... | proposed out ...".';
  return {text: head + '\n' + lines.join('\n'), json: {exported: new Date().toISOString(), plan: ui29Plan().built || '', lists: data}};
}
function ui29OpenPackEditor(key){
  if(!adminModeEnabled) return;
  let ov = document.getElementById('ui29PackEditor');
  if(!ov){ ov = document.createElement('div'); ov.id = 'ui29PackEditor'; ov.className = 'modal-overlay pk1-mc-overlay ui29-pe-overlay'; document.body.appendChild(ov); }
  const tip = (id, btn, t)=> `<span class="rv2-copy">${btn}<span class="rv2-tip" id="${id}" role="tooltip">${escapeHtml(t)}</span></span>`;
  ov.innerHTML = `<div class="modal pk1-mc-modal ui29-pe-modal" role="dialog" aria-modal="true" aria-labelledby="ui29Title"><div class="modal-head-row"><h2 id="ui29Title">${escapeHtml(TX('ui.ui29-title'))}</h2><button type="button" class="modal-close-btn" id="ui29Close" aria-label="Close">✕</button></div>
    <p class="panel-sub">${escapeHtml(TX('ui.ui29-sub'))}</p><div class="rv1-bar">${tip('ui29CopyTip', `<button type="button" class="btn small" id="ui29Copy" aria-describedby="ui29CopyTip">${escapeHtml(TX('ui.rv1-copy'))}</button>`, TX('ui.ui29-copy-tip'))}${tip('ui29ExportTip', `<button type="button" class="btn small" id="ui29Export" aria-describedby="ui29ExportTip">${escapeHtml(TX('ui.ui3-export-all'))}</button>`, TX('ui.ui29-export-tip'))}<span class="panel-sub" id="ui29Msg" aria-live="polite"></span><span id="ui29Dl"></span></div>
    <div class="ui29-cols"><nav class="ui29-nav" id="ui29Nav" aria-label="${escapeAttr(TX('ui.ui29-title'))}"></nav><div class="ui29-main pk1-mc-body" id="ui29Main"></div></div></div>`;
  ov.hidden = false;
  const close = ()=>{ ov.hidden = true; ov.innerHTML = ''; document.removeEventListener('keydown', onKey); };
  const onKey = e=>{ if(e.key === 'Escape' && !ov.hidden && !ov.querySelector('.ff9-picker')) close(); };
  document.addEventListener('keydown', onKey);
  ov.onclick = e=>{
    if(e.target === ov) return close();
    const nb = e.target.closest && e.target.closest('[data-ui29-list]'); if(nb){ ui29Draw(ov, nb.dataset.ui29List); return; }
    const b = e.target.closest && e.target.closest('[data-ui29-act]'); if(!b) return;
    const t = b.closest('.ui29-tile'), id = t && t.dataset.ui29Id, key = ov.dataset.ui29Cur, l = ui29Lists().find(x=> x.key === key); if(!id || !l) return;
    const pk = l.plan + '|' + id, act = b.dataset.ui29Act;
    if(act === 'remove-added'){ ui29Added[l.plan] = ui29AddedOf(l.plan).filter(x=> x !== id); if(!ui29Added[l.plan].length) delete ui29Added[l.plan]; }
    else if(ui29Picks[pk] === act) delete ui29Picks[pk]; else ui29Picks[pk] = act;
    ui29Save(); ui29Draw(ov, key, true);
    try{ const again = ov.querySelector(`.ui29-tile[data-ui29-id="${CSS.escape(id)}"] [data-ui29-act="${act}"]`); if(again) again.focus(); }catch(_){}
  };
  ov.querySelector('#ui29Close').addEventListener('click', close);
  ov.querySelector('#ui29Copy').addEventListener('click', ()=>{
    const txt = ui29PicksText([...new Set(ui29Lists().map(l=> l.plan))]), msg = ov.querySelector('#ui29Msg');
    if(!txt){ msg.textContent = TX('ui.rv1-copy-none'); return; }
    window.__ui29Last = txt;
    try{ navigator.clipboard.writeText(txt).then(()=>{ msg.textContent = TX('ui.rv1-copied'); }, ()=>{ msg.textContent = txt; }); }catch(e){ msg.textContent = txt; }
  });
  ov.querySelector('#ui29Export').addEventListener('click', ()=>{
    const r = ui29ExportAll(), msg = ov.querySelector('#ui29Msg'), dl = ov.querySelector('#ui29Dl'); window.__ui29Export = r;
    try{ navigator.clipboard.writeText(r.text).then(()=>{ msg.textContent = TX('ui.ui3-export-copied'); }, ()=>{ msg.textContent = TX('ui.ui3-export-ready'); }); }catch(e){ msg.textContent = TX('ui.ui3-export-ready'); }
    const save = (name, body, type)=>{ const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], {type})); a.download = name; document.body.appendChild(a); a.click(); a.remove(); };
    dl.innerHTML = `<button type="button" class="btn small" data-ui29-dl="txt">⬇ .txt</button> <button type="button" class="btn small" data-ui29-dl="json">⬇ .json</button>`;
    dl.querySelector('[data-ui29-dl=txt]').onclick = ()=> save('bramblewood-pack-picks.txt', r.text, 'text/plain');
    dl.querySelector('[data-ui29-dl=json]').onclick = ()=> save('bramblewood-pack-picks.json', JSON.stringify(r.json, null, 1), 'application/json');
  });
  ui29Draw(ov, key || '');
  try{ ov.querySelector('#ui29Close').focus(); }catch(e){}
}
function sbMissingNames(missing){ return missing.map(m=>{ const [kind, id] = m.split(':'), sd = kind === 'skill' && (SKILL_DEFS.find(x=> x.key === id) || PASSIVE_DEFS.find(x=> x.key === id)); return sd && sd.label ? sd.label : id; }); }
function sbSave(c){ try{ localStorage.setItem(SB_KEY, JSON.stringify(c)); }catch(e){} }
function sbFragileUse(d, cfg){ const g = cfg && cfg.fragileUse != null ? cfg.fragileUse : SB_V3_DEFAULTS.fragileUse; return BramblewoodBudget.fragileUseOf((d && d.effects) || {}, {fragileUse: g}); }
function sbCheck(A, D, S, N, M, F, SH, E){ M = M || 1; F = F || 1; const r2d = v=> Math.round(v * 100) / 100, sc = BramblewoodBudget.capScores(A, D, S, E || null  , null, {m: M, f: F, sh: SH || 0  }), x1 = sc.x1, x2 = sc.x2, N2 = r2d(BramblewoodBudget.cap2Limit(N, SB_V3_DEFAULTS))  ;
  const r1 = x1 <= N, r2 = x2 <= N2, ok = r1 && r2; return {r1, r2, x1, x2, N2, ok, wellUnder: ok && x1 <= N * SB_WELL_UNDER}; }
function sbShieldH(d){ return BramblewoodBudget.shieldHealthOf ? BramblewoodBudget.shieldHealthOf((d && d.effects) || {}, SB_V3_DEFAULTS) : 0; }
function sbAttackMult(d){ const BB = BramblewoodBudget; let e = (d && d.effects) || {}; try{ if(BB.SPL && BB.SPL.expandDef) e = (BB.SPL.expandDef(d) || {}).effects || e; }catch(err){}
  if(e.archer && !(Number(e.archer) < 0)) return 0; return e.hibernate && BB.EN6_HIBERNATE_UPTIME ? 1 - BB.EN6_HIBERNATE_UPTIME : 1; }
function sbAttackOf(d){ return (Number(d && d.attack) || 0) * sbAttackMult(d); }
function sbEffectsOf(d){ try{ const BB = BramblewoodBudget; if(BB.SPL && BB.SPL.expandDef) return (BB.SPL.expandDef(d) || {}).effects || {}; }catch(err){} return (d && d.effects) || {}; }
function sbFit(d, S, N, M, F){ let A = d.attack||0, D = d.health||1; const SH = sbShieldH(d), k = sbAttackMult(d), E = sbEffectsOf(d); let guard = 200; while(!sbCheck(A * k, D, S, N, M, F, SH, E).ok && guard-- > 0){ if(!k){ if(D > 1){ D--; continue; } break; } if(A > 1 && (A >= D/3 || D <= 1)) A--; else if(D > 1) D--; else if(A > 0) A--; else break; } return {A, D}; }
function sbColour(c){ return !c.ok ? 'var(--danger, #c0392b)' : (c.wellUnder ? '#d0569a' : '#2e8b57'); }
function sbVerdict(c){ return !c.ok ? 'over' : (c.wellUnder ? 'well under' : 'within'); }
function sbFormulaText(cfg){ const g = k=> cfg[k] == null ? SB_V3_DEFAULTS[k] : cfg[k];
  return TX('ui.budget-formula', {lin: g('levelLinDiv'), div: g('levelDiv'), zero: g('zeroPenalty'), base: g('base'), w: g('perWait'), w2: g('perWait2'), l: g('perLumber'), l2: g('perLumber2'), rt: g('perRitual')  , mc: g('perMap')}) + (Number(g('scale')) !== 1 ? ' ' + TX('ui.budget-scale', {scale: g('scale')}) : ''); }
function ceBudgetHTML(d){
  const cfg = sbLoad(), A = sbAttackOf(d)  , D = Number(d.health)||0, price = sbPriceS(d, cfg), S = price.S, N = sbBudgetAt(d, cfg, 1), M = sbMissMult(d, cfg), F = sbFragileUse(d, cfg), SH = sbShieldH(d), c = sbCheck(A, D, S, N, M, F, SH, sbEffectsOf(d));
  const BB = BramblewoodBudget, BD = BB.DEFAULTS || {}, f1 = v=> Math.round(v * 10) / 10, r2 = v=> Math.round(v * 100) / 100, mark = ok=> ok ? '✓' : '✗';
  const aw = BD.attackWeight || 3, sc = BB.CAP2_S_SCALE != null ? BB.CAP2_S_SCALE : 1, k2 = BD.cap2Mult || 2;
  const hs = SH ? `(${D} + ${r2(SH)})` : String(D);
  const plusS = v=> !v ? '' : v > 0 ? ` + ${r2(v)}` : ` − ${r2(-v)}`, wrapF = x=> F !== 1 ? `${r2(F)}×(${x})` : x;
  const bExpr = wrapF(`(${aw}×${A} + ${hs})${M !== 1 ? '×' + r2(M) : ''}${plusS(S)}`);
  const s = r2(S * sc), sq = !s ? '' : s > 0 ? ` + ${s}²` : ` − ${-s}²`;
  const pExpr = wrapF(`${A}×${hs}${M !== 1 ? '×' + r2(M) : ''}${sq}`);
  const op1 = !c.r1 ? '>' : c.x1 < N ? '<' : '=', op2 = !c.r2 ? '>' : c.x2 < c.N2 ? '<' : '=';
  const vals = {b: f1(c.x1), op: op1, n: f1(N)};
  const head = !c.ok ? TX('ui.ui27-budget-over', vals) : c.wellUnder ? TX('ui.ui27-budget-under', vals) : TX('ui.ui27-budget-ok', vals);
  let om = 0; try{ om = cardObtainMap(d); }catch(e){}
  const bc = {}; ['base', 'perRarity', 'perWait', 'perWait2', 'perLumber', 'perLumber2', 'perRitual', 'perMap'].forEach(k=> bc[k] = cfg[k] == null ? SB_V3_DEFAULTS[k] : cfg[k]);
  let base = 0, nForm = ''; try{ base = BB.baseParts(Object.assign({}, d, {obtainMap: om}), bc).total; nForm = BB.formulaParts(Object.assign({}, SB_V3_DEFAULTS, cfg)).n; }catch(e){}
  const headTip = TX('ui.ui27-budget-n-tip', {formula: nForm, base: f1(base)});
  const bTip = TX('ui.ui27-budget-b-tip', {aw, sh: BD.shieldPerHealth != null ? BD.shieldPerHealth : 0.8});
  const pTip = TX('ui.ui27-budget-product-tip', {k: k2, sc});
  return `<div class="ui27-bhead" style="color:${sbColour(c)}; font-weight:700; font-size:14px" title="${escapeAttr(headTip)}">${escapeHtml(head)}</div>
    <div class="ui27-bline" style="font-size:12.5px" title="${escapeAttr(bTip)}">B = ${escapeHtml(bExpr)} = ${f1(c.x1)} ${mark(c.r1)}</div>
    <div class="ui27-pline" style="font-size:12.5px" title="${escapeAttr(pTip)}">${escapeHtml(TX('ui.ui27-budget-product', {expr: pExpr, x: f1(c.x2), op: op2, n2: f1(c.N2), mark: mark(c.r2)}))}</div>
    ${price.missing.length ? `<small style="color:var(--danger, #c0392b); display:block">${escapeHtml(TX('ui.budget-price-missing', {skills: sbMissingNames(price.missing).join(', ')}))}</small>` : ''  }${''  }`;
}
function ui27PartTerm(p, e){
  const [kind, id, c, detail] = p, r2 = v=> Math.round(v * 100) / 100, near = (a, b)=> Math.abs(a - b) < 0.011, plain = String(r2(Math.abs(c)));
  const numOf = v=> typeof v === 'number' ? v : (Array.isArray(v) ? v.reduce((a, b)=> a + (+b || 0), 0) : 0);
  const fv = v=> String(Math.abs(v) >= 0.1 || v === 0 ? r2(v) : Math.round(v * 1000) / 1000);
  try{
    if(kind === 'skill' && !detail){
      const en = (SKILL_COSTS_TABLE.skills || []).find(x=> x.id === id); if(!en || en.logic || en.plus || id === 'cower') return plain;
      const v = e[id], n = numOf(v), val = +en.value || 0;
      if(en.scale === 'n'){ const N = Math.max(1, v === true && en.payDefault ? en.payDefault : n);
        if(en.pow != null){ if(near(r2(val * Math.pow(N, +en.pow)), Math.abs(c))) return N === 1 ? fv(val) : `${fv(val)}×${N}^${r2(+en.pow)}`; return plain; }
        if(near(val * N, Math.abs(c))) return N === 1 ? fv(val) : `${fv(val)}×${N}`; return plain; }
      if(en.scale === 'half'){ const k = 1 + (n > 1 ? Math.floor(n / 2) : 0); if(near(val * k, Math.abs(c))) return k === 1 ? fv(val) : `${fv(val)}×${k}`; return plain; }
      return plain;
    }
    if(kind === 'trigger' || kind === 'context' || kind === 'shorthand'){ const m = /^(-?[\d.]+) × (-?[\d.]+)$/.exec(String(detail || '')); if(m && near(r2(+m[1] * +m[2]), Math.abs(c))) return `${r2(+m[1])}×${r2(+m[2])}`; }
  }catch(err){}
  return plain;
}
function ui27SkillCount(effects){
  const B = BramblewoodBudget, e = effects || {};
  if(B.skillCountParts){ const parts = B.skillCountParts(e); return {n: parts.reduce((t, p)=> t + p.w, 0), parts}; }
  const a = B.abilitiesOf ? B.abilitiesOf(e) : Object.keys(e);
  const light = k=> UI27_LIGHT_SKILLS.includes(k) && !(e[k + 'Grant'] && typeof e[k + 'Grant'] === 'object');
  const parts = a.map(k=> ({k, w: light(k) ? 0.5 : 1})), n = parts.reduce((t, p)=> t + p.w, 0);
  return {n, parts}; }
function ceSkillWarnHTML(d){
  const c = ui27SkillCount((d && d.effects) || {}); if(c.n <= 2) return '';
  const name = k=>{ if(/^trigger:/.test(k)) return k.slice(8); const sd = SKILL_DEFS.find(x=> x.key === k) || PASSIVE_DEFS.find(x=> x.key === k); return (sd && sd.label) || k; };
  const sum = c.parts.map(p=> `${name(p.k)} ${p.w}`).join(' + ') + ` = ${c.n}`;
  return `<span class="ui27-skwarn" role="status" title="${escapeAttr(TX('ui.ui27-two-skills-tip', {sum}))}">⚠️ ${escapeHtml(TX('ui.ui27-two-skills', {n: c.n}))}</span>`; }
function ceSkillPtsHTML(d){
  const T = sbCanon(), e = (d && d.effects) || {}, r2 = v=> Math.round(v * 100) / 100;
  const S = sbPriceS(d, sbLoad()).S; let parts = [];
  try{ if(T){ sbFbSkills = (sbLoad().skills) || null; try{ parts = T.cardS(e, d || {}).parts || []; }finally{ sbFbSkills = null; } } }catch(err){ parts = []; }
  const terms = parts.filter(p=> p && p[2]).map(p=>{ const sd = SKILL_DEFS.find(x=> x.key === p[1]) || PASSIVE_DEFS.find(x=> x.key === p[1]), lbl = p[0] === 'trigger' ? p[1] : (sd && sd.label) || p[1];
    return {neg: p[2] < 0, html: `<span class="ui27-sterm" title="${escapeAttr(lbl)}">${escapeHtml(ui27PartTerm(p, e))}</span>`}; });
  const sum = terms.length ? terms.map((t, i)=> (i ? (t.neg ? ' − ' : ' + ') : (t.neg ? '−' : '')) + t.html).join('') + ` = ${r2(S)}` : String(r2(S));
  return `<span class="ui27-spts-sum">${sum} = S</span>`;
}
function cePowerHTML(d){
  try{ const cp = (typeof CARD_POWER !== 'undefined') ? CARD_POWER : null, id = d && d.id, has = (o)=> !!(o && id && Object.prototype.hasOwnProperty.call(o, id));
    const wr = cp && has(cp.wr) ? Number(cp.wr[id]) : NaN, adv = cp && has(cp.adv) ? Number(cp.adv[id]) : NaN, ps = cp && has(cp.ps) ? Number(cp.ps[id]) : NaN;
    const sg = v=>{ const n = Math.round(v), t = n > 0 ? '+' + n : String(n); return t === '-0' ? '0' : t; };
    const tipParts = [TX('ui.bal22-power-tip')];
    if(cp && cp.date) tipParts.push(TX('ui.ui24-power-date', {date: cp.date}) + '.');
    if(Number.isFinite(ps)) tipParts.push(TX('ui.bal22-power-share', {share: Math.round(ps * 100)}));
    const tip = escapeAttr(tipParts.join(' '));
    if(!Number.isFinite(wr)) return `<div class="ce-power is-none" title="${tip}">${escapeHtml(TX('ui.ui24-power-none'))}</div>`;
    const n = Math.round(wr - 50), advTxt = Number.isFinite(adv) ? TX('ui.bal22-adv', {m: sg(adv - 50)}) : TX('ui.bal22-adv-none');
    return `<div class="ce-power ${n > 0 ? 'is-up' : n < 0 ? 'is-down' : 'is-zero'}" title="${tip}"><b>${escapeHtml(TX('ui.ui24-power', {n: sg(wr - 50)}))}</b>${ui32PowerMarkHTML(d)} · ${escapeHtml(advTxt)}</div>`; }catch(e){ return ''; }
}
function ceBudgetRefresh(d){
  const fa = document.getElementById('fAtk'); if(!fa) return;
  let box = document.getElementById('ceBudget');
  if(!box){ const row = fa.closest('.field-row'); if(!row) return; row.insertAdjacentHTML('beforeend', '<div id="ceBudget" class="ce-budget" aria-live="polite" style="margin:0 0 4px; font-size:12.5px; line-height:1.4"></div>');   box = document.getElementById('ceBudget'); }
  try{ if(BramblewoodBudget.budgetDef) d = BramblewoodBudget.budgetDef(d); }catch(e){}
  try{ box.innerHTML = ceBudgetHTML(d) + cePowerHTML(d); }catch(e){ box.textContent = ''; }
  { const sp = document.getElementById('ceSkillPts'); if(sp) try{ sp.innerHTML = ceSkillPtsHTML(d); }catch(e){ sp.textContent = ''; } }
  { const sw = document.getElementById('ceSkillWarn'); if(sw) try{ const h = ceSkillWarnHTML(d); sw.innerHTML = h; sw.hidden = !h; }catch(e){ sw.textContent = ''; sw.hidden = true; } }
}
function renderStatBudget(host){
  const cfg = sbLoad(), defs = getCardDefs(), ids = cardCheckPool(sbState.upTo);
  const rows = ids.map(id=>{ const d = defs[id], pr = sbPriceS(d, cfg)  , S = pr.S, lv = cardBaseLevel(d), N = sbBudgetAt(d, cfg, lv), A = d.attack||0, D = d.health||0, M = sbMissMult(d, cfg), F = sbFragileUse(d, cfg)  , c = sbCheck(sbAttackOf(d)  , D, S, N, M, F, sbShieldH(d), sbEffectsOf(d))  ; return {id, d, S, miss: pr.missing, lv, N, A, D, M, F, c, fit: c.ok ? null : sbFit(d, S, N, M, F)}; });
  const fails = rows.filter(r=> !r.c.ok), pinks = rows.filter(r=> r.c.wellUnder), shown = sbState.onlyFail ? fails : rows;
  const g = k=> cfg[k] == null ? SB_V3_DEFAULTS[k] : cfg[k], inp = (id, k, step)=> `<input type="number" ${step ? `step="${step}"` : ''} id="${id}" value="${g(k)}" class="w-60">`;
  host.innerHTML = `<h2>⚖️ Stat budget</h2>
    <p class="panel-sub">${escapeHtml(TX('ui.budget-lab-intro'))} ${escapeHtml(sbFormulaText(cfg))}. ${escapeHtml(TX('ui.budget-lab-miss', {m: g('missMult'), skills: (cfg.halfMiss || SB_HALF_MISS).join(', ')}))} ${escapeHtml(TX('ui.budget-lab-nmult', {plain: g('plainBonus'), light: g('lightBonus'), fragile: g('fragileUse')}))} <!-- 2026-10-19 (BF2): v5, through TX; 2026-10-22 (BF7 rule, RW wording): the half-miss and N-multiplier sentences are TX again, saying the new rule --> Level = the level the card starts at (Base and quest cards 0, rewards 1). Rarity: Starter (Base) 0, Common 1, Uncommon 2, Rare 3, Very Rare 4, Super Rare 5, Epic 6, Heroic 7, Unique 8, Legendary 9, Mythic 10, Ancient 11 …; Quest counts as Uncommon. Skill costs (S) come from canonical/skill-costs.json, the table the balance tools and the hub use (CX5, 2026-10-21). <span style="color:#2e8b57; font-weight:700">Green</span> within both, <span style="color:#c0392b; font-weight:700">red</span> over either, <span style="color:#d0569a; font-weight:700">pink</span> well under (first score ≤ ${Math.round(SB_WELL_UNDER*100)}% of N).</p>
    <div class="cc-controls"><label>Base N ${inp('sbBase', 'base')}</label><label title="BF5 (owner 21:36): the whole N times this; 0.5 halves it">N × ${inp('sbScale', 'scale', '0.05')}</label><label title="N = (Base + Level / this) × (1 + Level / growth)">Level ÷ ${inp('sbLevelLin', 'levelLinDiv')}</label><label title="N = (Base + Level / ÷) × (1 + Level / this)">Level growth ÷ ${inp('sbLevelDiv', 'levelDiv')}</label><label title="Level 0: Base − this">Level 0 − ${inp('sbZero', 'zeroPenalty', '0.5')}</label><label>Per rarity step ${inp('sbPerRarity', 'perRarity', '0.1')}</label>
      <label>Per Wait ${inp('sbPerWait', 'perWait')}</label><label>Per Wait² ${inp('sbPerWait2', 'perWait2', '0.05')}</label><label>Per Lumber ${inp('sbLumber', 'perLumber')}</label><label>Per Lumber² ${inp('sbLumber2', 'perLumber2', '0.05')}</label><label title="Ritual points = the sum of the Ritual's counts">Per Ritual point ${inp('sbRitual', 'perRitual', '0.1')}</label><label>Half-miss × ${inp('sbMissMult', 'missMult', '0.05')}</label>
      <button type="button" class="btn small ghost" id="sbResetV3" title="Back to the v5 numbers">Reset to v5</button>
      <label>Up to Map <input type="number" id="sbUpTo" min="0" max="60" value="${sbState.upTo}" class="w-60"></label><label><input type="checkbox" id="sbOnlyFail" ${sbState.onlyFail?'checked':''}> Only over budget</label></div>
    <details><summary>Stand-in skill costs, only for a skill missing from canonical/skill-costs.json (a number; v = its value; -v = a payment, minus its value)</summary><textarea id="sbSkills" rows="4" style="width:100%; font-family:monospace">${escapeHtml(Object.entries(cfg.skills).map(([k, v])=> k + ': ' + v).join(', '))}</textarea><button type="button" class="btn small" id="sbSkillsSave">Save costs</button><span class="panel-sub"> Any other skill costs 1, plus half its number.</span></details>
    <p class="panel-sub">${fails.length} of ${rows.length} cards over budget · ${rows.length - fails.length - pinks.length} within · ${pinks.length} well under.${fails.length ? ' <button type="button" class="btn small primary" id="sbFitAll">Fit all over budget</button>' : ''}</p>
    <div class="cc-table-wrap"><table class="cc-table"><thead><tr><th>Card</th><th>Rarity</th><th>Lv</th><th>Wait/Lumber</th><th>A/H</th><th>Skills</th><th>N</th><th>f×((3A+H)×m+S) ≤ N</th><th>f×(A×H×m+S×|S|) ≤ (N/3)²</th><th>Budget</th><th>Fits as</th><th></th></tr></thead><tbody>
    ${shown.map(r=> `<tr><td>${escapeHtml(r.d.name)}</td><td>${escapeHtml(r.d.rarity||'common')}</td><td>${r.lv}</td><td>${r.d.wait||0}/${r.d.cost||0}</td><td>${r.A}/${r.D}</td><td>${r.S}${r.M !== 1 ? ` <small title="Half-miss multiplier (Attack and Health only)">×${Math.round(r.M*1000)/1000}</small>` : ''}${r.F !== 1 ? ` <small title="Fragile: both scores × this (BF7)">f ${r.F}</small>` : ''}${r.miss.length ? ` <small style="color:#c0392b" title="${escapeAttr('No price in canonical/skill-costs.json: ' + sbMissingNames(r.miss).join(', '))}">price missing</small>` : ''}</td><td>${r.N}</td><td>${r.c.x1} ${r.c.r1 ? '✓' : '✗'} &lt; ${r.N}</td><td>${r.c.x2} ${r.c.r2 ? '✓' : '✗'} &lt; ${r.c.N2}</td><td style="color:${sbColour(r.c)}; font-weight:800">${sbVerdict(r.c)}</td><td>${r.fit ? r.fit.A + '/' + r.fit.D : '—'}</td><td>${r.fit ? `<button type="button" class="btn small ghost" data-sbfit="${escapeAttr(r.id)}">Fit</button>` : ''}</td></tr>`).join('')}
    </tbody></table></div>`;
  const re = ()=> renderStatBudget(host), num = (id, k)=>{ const el = host.querySelector(id); if(el) el.onchange = ()=>{ const c = sbLoad(); c[k] = Number(el.value)||0; sbSave(c); re(); }; };
  num('#sbBase', 'base'); num('#sbScale', 'scale'); num('#sbLevelLin', 'levelLinDiv'); num('#sbLevelDiv', 'levelDiv'); num('#sbZero', 'zeroPenalty'); num('#sbPerRarity', 'perRarity'); num('#sbPerWait', 'perWait'); num('#sbPerWait2', 'perWait2'); num('#sbLumber', 'perLumber'); num('#sbLumber2', 'perLumber2'); num('#sbRitual', 'perRitual'); num('#sbMissMult', 'missMult');
  { const rb = host.querySelector('#sbResetV3'); if(rb) rb.onclick = ()=>{ const c = sbLoad(); Object.assign(c, SB_V3_DEFAULTS); sbSave(c); re(); }; }
  host.querySelector('#sbUpTo').onchange = e=>{ sbState.upTo = Math.max(0, Number(e.target.value)||0); re(); };
  host.querySelector('#sbOnlyFail').onchange = e=>{ sbState.onlyFail = e.target.checked; re(); };
  host.querySelector('#sbSkillsSave').onclick = ()=>{ const c = sbLoad(), out = {}; host.querySelector('#sbSkills').value.split(',').forEach(p=>{ const [k, v] = p.split(':').map(x=> (x||'').trim()); if(k) out[k] = (v === 'v' || v === '-v') ? v : Number(v)||0; }); c.skills = out; sbSave(c); re(); };
  const apply = list=>{ let n = 0; list.forEach(r=>{ if(!r.fit) return; const base = liveCards[r.id] || CARD_DEFS_BASELINE[r.id]; if(!base) return;
      liveCards[r.id] = Object.assign({}, base, {attack:r.fit.A, health:r.fit.D}); n++;
      if(cloudCardAdmin){ try{ cloudWriteCardOverride(r.id, {data:liveCards[r.id], deleted:false, deleted_snapshot:null}); }catch(e){} } });
    persistLocalCardOverlay(); try{ invalidateCardDefs(); }catch(e){} showToast(`⚖️ ${n} card${n===1?'':'s'} fitted to the budget${cloudCardAdmin ? ' and published' : ' (this browser)'}.`, 'ok'); re(); };
  host.querySelectorAll('[data-sbfit]').forEach(b=> b.onclick = ()=> apply(rows.filter(r=> r.id === b.dataset.sbfit)));
  const fa = host.querySelector('#sbFitAll'); if(fa) fa.onclick = ()=>{ if(!fa.dataset.armed){ fa.dataset.armed = '1'; fa.textContent = `Tap again: change ${fails.length} cards`; return; } apply(fails); };
}
function fxlLoadPrefs(){ try{ return JSON.parse(localStorage.getItem(FXL_PREFS_KEY) || '{}') || {}; }catch(e){ return {}; } }
function fxlSavePrefs(){ if(!fxLib) return; try{ localStorage.setItem(FXL_PREFS_KEY, JSON.stringify({sel: fxLib.sel, speed: fxLib.speed})); }catch(e){} }
function openEffectsLibrary(entryId){
  if(matchState && !matchState.fxLib && !matchState.over && matchState.mode !== 'sandbox'){ showToast(TX('toast.finish-or-leave-the-fight-you'), 'warn'); return; }
  if(matchState && matchState.testKit) stopTestKit();
  const p = fxlLoadPrefs();
  fxLib = {sel: entryId || p.sel || 'skill:fork', speed: p.speed === 0.5 ? 0.5 : 1, search:'', token:0, busy:false, pending:null, cap:null, played:false, bodyKids: new Set([...document.body.children])};
  if(!fxlEntries().some(x=> x.id === fxLib.sel)) fxLib.sel = fxlEntries()[0].id;
  fxlBuildUi();
  fxlBuildStage();
  switchTab('play');
  renderPlay();
  setTimeout(()=>{ const r = fxLib && fxLib.ui && fxLib.ui.list.querySelector('.fxl-item.is-on'), box = fxLib && fxLib.ui && fxLib.ui.list.querySelector('#fxlItems'); if(r && box) box.scrollTop = Math.max(0, r.offsetTop - box.offsetTop - box.clientHeight / 2); window.scrollTo(0, 0); }, 60);
}
function fxlSelect(id){ fxlRequest(()=>{ fxLib.sel = id; fxlSavePrefs(); fxlBuildStage(); fxlRenderList(); renderPlay(); }); }
function fxlBuildUi(){
  const list = document.createElement('aside'); list.className = 'fxl-list'; list.id = 'fxlList'; list.setAttribute('aria-label', 'Effects');
  list.innerHTML = `<div class="fxl-list-head"><h2>🔬 Effects library</h2><button type="button" class="btn small" id="fxlClose" title="Back to Admin">✕ Close</button></div>
    <input data-text-filter autocomplete="off" type="search" id="fxlSearch" placeholder="Search skills, triggers, fields…" aria-label="Search effects">
    <div class="fxl-items" id="fxlItems" role="listbox" aria-label="Effects"></div>`;
  const info = document.createElement('section'); info.className = 'fxl-info'; info.id = 'fxlInfo'; info.setAttribute('aria-live', 'polite');
  const controls = document.createElement('div'); controls.className = 'fxl-controls'; controls.id = 'fxlControls';
  const log = document.createElement('section'); log.className = 'fxl-log'; log.id = 'fxlLog'; log.setAttribute('aria-label', 'What the engine reported');
  fxLib.ui = {list, info, controls, log};
  list.querySelector('#fxlClose').onclick = closeEffectsLibrary;
  const search = list.querySelector('#fxlSearch');
  search.addEventListener('input', ()=>{ fxLib.search = search.value; fxlRenderList(); });
  search.addEventListener('keydown', e=>{ if(e.key === 'Enter'){ const f = list.querySelector('.fxl-item'); if(f) fxlSelect(f.dataset.fxl); } });
  list.querySelector('#fxlItems').addEventListener('click', e=>{ const b = e.target.closest('[data-fxl]'); if(b) fxlSelect(b.dataset.fxl); });
  controls.addEventListener('click', e=>{ const b = e.target.closest('button'); if(!b) return;
    if(b.id === 'fxlPlay') fxlPlay(); else if(b.id === 'fxlReset') fxlReset();
    else if(b.dataset.fxlspeed){ fxLib.speed = Number(b.dataset.fxlspeed); if(matchState && matchState.fxLib) matchState.speedMult = fxLib.speed; fxlSavePrefs(); fxlRenderControls(); } });
  fxlRenderList(); fxlRenderControls();
}
function fxlRenderList(){
  if(!fxLib || !fxLib.ui) return;
  const q = (fxLib.search||'').trim().toLowerCase(), box = fxLib.ui.list.querySelector('#fxlItems');
  const all = fxlEntries().filter(x=> !q || x.name.toLowerCase().includes(q) || x.key.toLowerCase().includes(q));
  box.innerHTML = FXL_GROUPS.map(g=>{ const items = all.filter(x=> x.group === g.key).sort((a, b)=> a.name.localeCompare(b.name)); if(!items.length) return '';
    return `<div class="fxl-group"><div class="fxl-group-h">${g.icon} ${escapeHtml(g.label)} <small>${items.length}</small></div>${items.map(x=> `<button type="button" class="fxl-item ${x.id === fxLib.sel ? 'is-on' : ''}" data-fxl="${escapeAttr(x.id)}" role="option" aria-selected="${x.id === fxLib.sel}"><span class="fxl-ico">${x.iconHTML || escapeHtml(x.icon)}</span><span>${escapeHtml(x.name)}</span></button>`).join('')}</div>`; }).join('') || `<p class="panel-sub">Nothing matches "${escapeHtml(fxLib.search)}".</p>`;
}
function adminJumpToProgress(mapId, nodeKey){
  const flat = flattenConquestNodes();
  const idx = flat.findIndex(n=>n.mapId===mapId && n.nodeKey===nodeKey);
  if(idx<0) return;
  const progress = loadConquestProgress();
  for(let i=0;i<idx;i++){
    const n = flat[i];
    const id = conquestNodeId(n.mapId, n.nodeKey);
    if(!progress.completed.includes(id)) progress.completed.push(id);
    if(n.kind==='raidboss' && !progress.raidUnlocked.includes(id)) progress.raidUnlocked.push(id);
    if(!rankAtLeast(progress.ranks[id], 'S')) progress.ranks[id] = 'S';
  }
  saveConquestProgress(progress);
  switchTab('play');
  startConquestMatch(mapId, nodeKey, {skipEnergyCost:true});
}
function poolCardForEditor(id){
  const d = POOL_CARD_DEFS[id]; if(!d) return null;
  const c = JSON.parse(JSON.stringify(d)); delete c.pool; delete c.poolMap; delete c.poolSlot; delete c.numericId;
  if(d.poolMap && !c.source) c.source = {kind:'map', id:d.poolMap};
  return c;
}
function wireAdminManageGrid(){
  document.querySelectorAll('#adminManageGrid .card-tile').forEach(t=>{
    t.addEventListener('click', ()=> openCardEditor(t.getAttribute('data-defid')));
    t.classList.add('cx-editable');
  });
}
function adminManageCardsHTML(){
  return `<div class="panel admin-subpanel">
      <h3>📇 Manage Cards</h3>
      <p class="panel-sub">Create a new card, or search below to edit an existing one. The Codex itself (every player's view) is read-only now — a click there opens a "learn more" detail view instead.</p>
      <button class="btn primary small" id="adminNewCardBtn" type="button">🆕 Create a Card</button>
      <div style="margin-top:10px;"><input data-text-filter autocomplete="off" type="text" id="adminCardSearchInput" placeholder="Search card name to edit…" value="${escapeAttr(adminCardSearch)}"></div>
      <label class="admin-toggle-label admin-pool-filter" title="${escapeAttr(TX('ui.admin-pool-hint'))}"><input type="checkbox" id="adminPoolOnlyChk" ${adminPoolOnly ? 'checked' : ''}> ${escapeHtml(TX('ui.admin-pool-filter', {n: Object.keys(POOL_CARD_DEFS).length}))}</label>
      <label class="admin-toggle-label ed-art-filter"><input type="checkbox" id="edArtRejectedOnly" ${adminArtRejectedOnly ? 'checked' : ''}> 🚫 ${escapeHtml(TX('ui.ed-art-filter', {n: artRejectedIds().length}))}</label>
      <div id="adminManageGrid">${adminManageCardsGridHTML()}</div>
    </div>`;
}
function wireAdminManageCards(){
  const newCardBtn = document.getElementById('adminNewCardBtn');
  if(newCardBtn) newCardBtn.addEventListener('click', ()=> openCardEditor(null));
  const searchInput = document.getElementById('adminCardSearchInput');
  if(searchInput) searchInput.addEventListener('input', e=>{
    adminCardSearch = e.target.value;
    const grid = document.getElementById('adminManageGrid');
    if(grid){ grid.innerHTML = adminManageCardsGridHTML(); wireAdminManageGrid(); }
  });
  const poolChk = document.getElementById('adminPoolOnlyChk');
  if(poolChk) poolChk.addEventListener('change', e=>{ adminPoolOnly = e.target.checked; const grid = document.getElementById('adminManageGrid'); if(grid){ grid.innerHTML = adminManageCardsGridHTML(); wireAdminManageGrid(); } });
  { const ar = document.getElementById('edArtRejectedOnly'); if(ar) ar.addEventListener('change', e=>{ adminArtRejectedOnly = e.target.checked; const grid = document.getElementById('adminManageGrid'); if(grid){ grid.innerHTML = adminManageCardsGridHTML(); wireAdminManageGrid(); } }); }
  wireAdminManageGrid();
}
function packEditorCardHTML(p, i){
  const odds = packOddsSummary(p), defs = getCardDefs();
  const pct = v=> (Math.round(v*1000)/10) + '%';
  const rar = RARITY_TIER_BANDS.filter(k=> k!=='quest' && k!=='questunique');
  const ffTot = FOIL_FINISHES.reduce((t,f)=> t + Math.max(0, +(p.foilFinishes[f.key]||0)), 0) || 1;
  const poolIds = odds.pool.slice().sort((a,b)=> RARITY_TIER_BANDS.indexOf(defs[a].rarity||'common') - RARITY_TIER_BANDS.indexOf(defs[b].rarity||'common') || (defs[a].name||'').localeCompare(defs[b].name||''));
  const basicPool = (p.pool||1) >= 1 && (p.pool||1) <= 10, extras = !basicPool ? [] : Array.isArray(p.extras) ? p.extras : packExtrasList(p.pool||1);
  const addable = p.pool === WORLD1_POOL   ? [] : Object.keys(defs).filter(id=> !defs[id].token && !defs[id].test && !isEasterEgg(defs[id]) && packPoolOf(defs[id]) !== (p.pool||1)).sort((a,b)=> (defs[a].name||'').localeCompare(defs[b].name||''));
  const sharing = packsUsingPool(p.pool||1).filter(x=> x.id !== p.id).map(x=> x.name);
  return `<fieldset class="pe-pack" data-packidx="${i}">
    <legend>${escapeHtml(p.icon||'📦')} ${escapeHtml(p.name)} <small>(${escapeHtml(p.id)})</small></legend>
    <div class="pe-grid">
      <label>Name <input class="pe-in" data-k="name" value="${escapeAttr(p.name)}"></label>
      <label>Icon <input class="pe-in w-52" data-k="icon" value="${escapeAttr(p.icon||'')}"></label>
      <label>Maple Leaves <input class="pe-in" type="number" min="0" data-k="cost.gold" value="${p.cost.gold||0}"></label>
      <label>Gold Leaves <input class="pe-in" type="number" min="0" data-k="cost.gems" value="${p.cost.gems||0}"></label>
      <label>Cards per pack <input class="pe-in" type="number" min="1" max="20" data-k="cards" value="${p.cards||PACK_DEFAULT_CARDS}"></label>
      <label>Pool <input class="pe-in" type="number" min="1" data-k="pool" value="${p.pool||1}" title="Cards whose From is this pack pool"></label>
      <label>👑 Krooni <input class="pe-in" type="number" min="0" data-k="kroon" value="${p.kroon||0}"></label>
      <label>🔶 Ore <input class="pe-in" type="number" min="0" data-k="metal" value="${p.metal||0}"></label>
      <label>Level-up chance <input class="pe-in" type="number" min="0" max="1" step="0.01" data-k="levelChance" value="${p.levelChance||0}"></label>
      ${''  }
      <label class="pe-chk"><input class="pe-in" type="checkbox" data-k="comingSoon" ${p.comingSoon?'checked':''}> Coming soon (not on sale)</label>
    </div>
    <h4>Rarity odds <small>${odds.packNo ? `Pack ${odds.packNo}: commons fixed at ${odds.commonShare}% (by pack number), the rest by rarity; a weight of 0 turns a rarity off · chance per card in brackets` : 'relative weights · chance per card in brackets (from this pool)'}</small></h4>
    <div class="pe-weights">${rar.map(k=> `<label>${escapeHtml(rarityLabelOf(k))}<input class="pe-in" type="number" min="0" step="0.05" data-k="rarityWeights.${k}" value="${p.rarityWeights[k] ?? ''}"><small>${odds.by[k] ? pct(odds.by[k]/odds.tot) : '–'}</small></label>`).join('')}</div>
    <h4>Foils <small>about ${Math.round(odds.foils*100)/100} foil card(s) per pack</small></h4>
    <div class="pe-grid">
      <label>Foil chance per card <input class="pe-in" type="number" min="0" max="1" step="0.01" data-k="foilChance" value="${p.foilChance||0}"></label>
      <label class="pe-chk"><input class="pe-in" type="checkbox" data-k="foilGuaranteed" ${p.foilGuaranteed?'checked':''}> At least one foil per pack</label>
    </div>
    <div class="pe-weights">${FOIL_FINISHES.map(f=> `<label title="${escapeAttr(f.hint||'')}">${escapeHtml(f.label)}<input class="pe-in" type="number" min="0" step="1" data-k="foilFinishes.${f.key}" value="${p.foilFinishes[f.key] ?? 0}"><small>${pct(Math.max(0, +(p.foilFinishes[f.key]||0))/ffTot)}</small></label>`).join('')}</div>
    <h4>What's inside · pool ${p.pool||1} <small>${odds.pool.length} card(s)${sharing.length ? ' · shared with ' + escapeHtml(sharing.join(', ')) : ''}</small></h4>
    ${basicPool ? `<p class="panel-sub">${''  }Pack ${p.pool||1}'s pool is the basic-pack cards on the map lists of Maps ${packMapRange(p.pool||1)[0]}-${packMapRange(p.pool||1)[1]} (a card's first list; edit them with the map's 🃏 Map cards editor) plus this pack's extras below. ${Array.isArray(p.extras) ? 'This table’s extras win over canonical/pack-extras.json.' : 'Extras from canonical/pack-extras.json.'}</p>` : ''}
    <div class="pe-pool">${poolIds.map(id=> `<span class="pe-chip" style="--rarity-a:${(RARITY_DEFS.find(r=> r.key===(defs[id].rarity||'common'))||{}).color||'#777'}">${escapeHtml(defs[id].icon||'')} ${escapeHtml(defs[id].name)}${basicPool && !extras.includes(id) ? `<small class="pe-from" title="From a map list: take it off the map's list to take it out of the pack">🗺️ ${escapeHtml(String(((cardFirstMapList(defs[id])||{}).loc)||''))}</small>` : `<button type="button" class="pe-x" data-pe-remove="${escapeAttr(id)}" aria-label="Take ${escapeAttr(defs[id].name)} out of this pool">✕</button>`}</span>`).join('') || '<span class="panel-sub">Empty: nothing can come out of this pack.</span>'}</div>
    <div class="pe-add"><select class="pe-add-sel" aria-label="Add a card to this pool"><option value="">➕ ${basicPool ? 'Add a card to this pack’s extras' : 'Add a card to pool ' + (p.pool||1)}…</option>${addable.map(id=> `<option value="${escapeAttr(id)}">${escapeHtml(defs[id].name)} · ${escapeHtml(rarityLabelOf(defs[id].rarity||'common'))}${packPoolOf(defs[id]) ? ' (now pool ' + packPoolOf(defs[id]) + ')' : ''}</option>`).join('')}</select></div>
  </fieldset>`;
}
function renderRollTableAdminHTML(){
  const packs = packEditorDraft || getShopPacks();
  return `<div class="panel admin-subpanel" id="packEditor">
      <h3>📦 Pack editor</h3>
      <p class="panel-sub">What each pack costs, how many cards come out, the odds of each rarity, how often cards come out foil and in which finish, and which cards are inside. A card's pool is its <b>From</b> field (also editable in the Codex placement panel). ${cloudShopPacks ? 'A published table is live.' : 'Using the shipped table (nothing published yet).'}</p>
      <div class="pe-list">${packs.map(packEditorCardHTML).join('')}</div>
      ${packsetRowsHTML()}
      <div class="pe-actions">
        <button class="btn primary small" id="rtPublishBtn" type="button" ${cloudCardAdmin ? '' : 'disabled title="Sign in with an admin account to publish"'}>🌍 Publish for everyone</button>
        <button class="btn small" id="rtSaveBtn" type="button">💾 Save on this device</button>
        <button class="btn small ghost" id="rtResetBtn" type="button">↺ Back to shipped defaults</button>
      </div>
      <p class="panel-sub" id="rtSavedLine" aria-live="polite"></p>
    </div>`;
}
function packEditorRead(){
  const packs = (packEditorDraft || getShopPacks()).map(p=> JSON.parse(JSON.stringify(p)));
  document.querySelectorAll('#packEditor .pe-pack').forEach(fs=>{
    const p = packs[+fs.dataset.packidx]; if(!p) return;
    fs.querySelectorAll('.pe-in').forEach(inp=>{
      const path = inp.dataset.k.split('.');
      let v = inp.type==='checkbox' ? inp.checked : inp.type==='number' ? (inp.value==='' ? undefined : Math.max(0, +inp.value||0)) : inp.value.trim();
      if(['foilChance','levelChance'].includes(path[0]) && v !== undefined) v = Math.min(1, v);
      if(['cards','pool'].includes(path[0])) v = Math.max(1, Math.round(v||1));
      let o = p; for(let k = 0; k < path.length-1; k++){ o[path[k]] = o[path[k]] || {}; o = o[path[k]]; }
      if(v === undefined) delete o[path[path.length-1]]; else o[path[path.length-1]] = v;
    });
  });
  return packs;
}
function wireRollTableAdmin(){
  const root = document.getElementById('packEditor');
  if(!root) return;
  const line = document.getElementById('rtSavedLine');
  const rerender = ()=>{ const y = window.scrollY; root.outerHTML = renderRollTableAdminHTML(); wireRollTableAdmin(); window.scrollTo(0, y); };
  root.addEventListener('change', e=>{
    if(e.target.classList.contains('pe-add-sel')){
      const id = e.target.value; if(!id) return;
      const packs = packEditorRead(), p = packs[+e.target.closest('.pe-pack').dataset.packidx];
      if(p.pool === WORLD1_POOL) return;
      if((p.pool||1) <= 10){ packEditorExtrasEdit(packs, p, id, true); rerender(); return; }
      setCardPackPool(id, p.pool||1).then(()=>{ packEditorDraft = packEditorRead(); rerender(); });
      return;
    }
    if(e.target.classList.contains('pe-in')){ packEditorDraft = packEditorRead(); rerender(); }
  });
  root.querySelectorAll('[data-ps1-open]').forEach(b=> b.addEventListener('click', ()=> packsetOpen(b.dataset.ps1Open)));
  root.querySelectorAll('[data-pe-remove]').forEach(b=> b.addEventListener('click', ()=>{
    packEditorDraft = packEditorRead();
    { const p = packEditorDraft[+b.closest('.pe-pack').dataset.packidx]; if(p && (p.pool||1) <= 10){ packEditorExtrasEdit(packEditorDraft, p, b.dataset.peRemove, false); rerender(); return; } }
    setCardPackPool(b.dataset.peRemove, 0).then(rerender);
  }));
  document.getElementById('rtSaveBtn').addEventListener('click', ()=>{
    const packs = packEditorRead(); saveShopPacksOverride(packs); packEditorDraft = null;
    line.textContent = `✓ Saved on this device ${new Date().toLocaleTimeString()}.${cloudShopPacks ? ' A published table still wins for everyone: publish to replace it.' : ''}`;
  });
  document.getElementById('rtPublishBtn').addEventListener('click', async ()=>{
    const packs = packEditorRead(); saveShopPacksOverride(packs);
    line.textContent = 'Publishing…';
    try{ await publishShopPacks(packs); cloudShopPacks = packs; packIndexReset(); packEditorDraft = null; line.textContent = `✓ Published ${new Date().toLocaleTimeString()}: live for every player.`; }
    catch(err){ line.textContent = '⚠ Could not publish: ' + (err && err.message || err); }
  });
  document.getElementById('rtResetBtn').addEventListener('click', async ()=>{
    const ok = await bwConfirm({title:'Back to shipped defaults?', body:'Clears the table saved on this device' + (cloudShopPacks && cloudCardAdmin ? ' and the published one' : '') + '. Card pools (each card\'s From) are not changed.', okLabel:'Reset', focusCancel:true});
    if(!ok) return;
    resetShopPacksOverride(); packEditorDraft = null;
    if(cloudShopPacks && cloudCardAdmin){ try{ await publishShopPacks(null); cloudShopPacks = null; packIndexReset(); }catch(e){} }
    rerender();
  });
}
function packEditorExtrasEdit(packs, p, id, on){
  const cur = (Array.isArray(p.extras) ? p.extras : packExtrasList(p.pool||1)).filter(x=> x !== id);
  if(on) cur.push(id);
  p.extras = cur; saveShopPacksOverride(packs); packEditorDraft = packs;
}
function packsetSetCut(pk, t, id){
  const m = packsetModel(pk), P = PACKSET_PANELS[pk], j = P.tiers.indexOf(t), i = m.seq.findIndex(x=> x.id === id), st = packsetStarts(pk, m.seq);
  if(j < 1 || i < 0 || i <= st[j - 1]) return false;
  const cuts = Object.assign({}, packsetState.cuts), put = (tt, ix)=>{ cuts[String(tt)] = ix >= m.seq.length ? '~' : m.seq[ix].id; };
  put(t, i); let prev = i;
  for(let q = j + 1; q < P.tiers.length; q++){ const cur = st[q] > prev ? st[q] : prev + 1; put(P.tiers[q], cur); prev = cur; }
  packsetState.cuts = cuts; packsetCommit(); return true;
}
function packsetFlag(id, flag){ const st = packsetState; st.yes = packsetArr(st.yes).filter(x=> x !== id); st.no = packsetArr(st.no).filter(x=> x !== id); if(flag === 'yes') st.yes.push(id); else st.no.push(id); packsetCommit(); }
function packsetTutFlag(f, id, on){ const st = packsetState; st.tyes = st.tyes || {}; st.tyes[f] = packsetArr(st.tyes[f]).filter(x=> x !== id); if(on) st.tyes[f].push(id); packsetCommit(); }
function packsetResetCuts(){ packsetState.cuts = {}; packsetCommit(); }
function packsetSkirmishIds(){
  if(packsetUseCache) return packsetUseCache; const out = new Set();
  try{ (JSON.stringify((typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : []).map(m=> m.nodes)).match(/"[a-z0-9][a-z0-9-]*"/g) || []).forEach(s=> out.add(s.slice(1, -1))); }catch(e){}
  return (packsetUseCache = out);
}
function packsetFacLabel(d){ return d.faction === 'base' ? TX('ui.ps1-fac-base') : d.faction === 'hummingbirds' ? TX('ui.ps1-fac-hummingbirds') : d.basicSet === 'otters' ? TX('ui.ps1-fac-otters') : ''; }
function packsetTileHTML(id, defs, o){
  const d = defs[id]; if(!d) return '';
  const pill = (cls, txt, tip)=> `<b class="ps1-pill ${cls}"${tip ? ` title="${escapeAttr(tip)}"` : ''}>${escapeHtml(txt)}</b>`, fac = packsetFacLabel(d), use = packsetSkirmishIds().has(id) || (cardSourceOf(d) || {}).kind === 'map';
  const pills = (o.mapNo != null ? pill('is-map', TX('ui.ui37-from', {n: o.mapNo})) : '') + (o.sug ? pill('is-sug', TX('ui.ui37-src-claude'), o.why) : '') + (fac ? pill('is-fac', fac) : '') + (use ? pill('is-use', TX('ui.ps1-skirmish'), TX('ui.ps1-skirmish-tip')) : '') + ui47UsedChipHTML(id);
  const btn = (k, lab)=> `<button type="button" class="ui37-yn-b is-${k}${o.yn === k ? ' on' : ''}" data-ps1-flag="${k}" aria-pressed="${o.yn === k ? 'true' : 'false'}">${escapeHtml(lab)}</button>`;
  const yn = o.yn ? `<span class="ui37-yn" role="group" aria-label="${escapeAttr(TX('ui.ui37-flag-label', {name: d.name}))}">${btn('yes', '↩ ' + TX('ui.ui37-yes'))}${btn('no', '✂ ' + TX('ui.ui37-no'))}</span>` : '';
  const cuts = (o.starts || []).length ? `<span class="ps1-cuts">${o.starts.map(t=> `<button type="button" class="ps1-cut${o.cutOn === t ? ' on' : ''}" data-ps1-cut="${t}" title="${escapeAttr(TX('ui.ps1-starts', {n: t}))}" aria-label="${escapeAttr(TX('ui.ps1-starts', {n: t}))}">▸${t}</button>`).join('')}</span>` : '';
  return `<div class="ui37-tile ui39-tile ps1-tile${o.yn === 'yes' ? ' is-yes' : ''}${o.yn === 'no' ? ' is-no ui43-no' : ''}" data-ps1-id="${escapeAttr(id)}" data-ps1-tut="${escapeAttr(o.tut || '')}">${ui39PlainTileHTML(id, defs, o.why || '')}<span class="ui37-pills">${pills}<button type="button" class="ps1-more" data-ps1-more aria-label="${escapeAttr(TX('ui.ps1-map-menu'))}" title="${escapeAttr(TX('ui.ps1-map-menu'))}">⋯</button></span>${yn}${cuts}</div>`;
}
function packsetPanelHTML(pk){
  const P = PACKSET_PANELS[pk], defs = getCardDefs(), m = packsetModel(pk), starts = packsetStarts(pk, m.seq), st = packsetState, yes = new Set(st.yes || []), no = new Set(st.no || []), done = new Set(), sec = [];
  const idxOf = {}; m.seq.forEach((x, i)=> { idxOf[x.id] = i; });
  const sect = (cls, title, count, inner)=> `<section class="pk1-mc-sec rv2-panel ps1-sec ${cls}"><h3>${escapeHtml(title)} <small>${count}</small></h3>${inner}</section>`;
  const row = (tiles)=> `<div class="vis4-mc-row rv1-row ui37-row">${tiles || ''}</div>`;
  const plain = ids=> row(ids.filter(id=> defs[id] && !done.has(id) && done.add(id)).map(id=> packsetTileHTML(id, defs, {})).join(''));
  ui47UsageCache = ui47Usage();
  try{
    if(pk === 'a'){
      const tut = packsetArr(ui43TutorialCards().concat(Object.keys(PACKSET_FACTIONS).flatMap(f=> Object.keys(starterDeckParts(f).all)))).filter(id=> defs[id]);
      const facBlocks = Object.keys(PACKSET_FACTIONS).map(f=>{ const own = packsetArr(Object.keys(starterDeckParts(f).all)).filter(id=> defs[id]), cur = packsetArr((st.tyes || {})[f]), sugs = ((PACKSET_SUG.tutorial || {})[f] || []).filter(e=> defs[e.id]);
        const tile = (id, why, s)=> packsetTileHTML(id, defs, {yn: cur.includes(id) ? 'yes' : 'no', why, tut: f, sug: s});
        const have = new Set(own); return `<div class="ps1-fac"><h4>${escapeHtml(TX(PACKSET_FACTIONS[f].key))} <small class="ps1-n${cur.length === 16 ? ' is-met' : cur.length > 16 ? ' is-over' : ''}">${escapeHtml(TX('ui.ps1-count', {n: cur.length}))}</small></h4>`
          + `<p class="panel-sub">${escapeHtml(TX('ui.ps1-now'))}</p>${row(own.map(id=> tile(id, '', false)).join(''))}<p class="panel-sub">${escapeHtml(TX('ui.ps1-tut-sug'))} <small>${sugs.length}</small></p>${row(sugs.filter(e=> !have.has(e.id)).map(e=> tile(e.id, e.why, true)).join(''))}</div>`; }).join('');
      sec.push(sect('is-tut', TX('tutorial.tutorial'), tut.length, `<p class="panel-sub">T-1 / T-2</p>${plain(ui43TutorialCards())}${facBlocks}`));
      tut.forEach(id=> done.add(id));
      const base = Object.keys(defs).filter(id=> { const d = defs[id]; return d && !d.token && !d.test && !isEasterEgg(d) && !done.has(id) && (d.faction === 'base' || d.basicSet === 'shared'); });
      sec.push(sect('is-base', TX('ui.ps1-fac-base'), base.length, plain(base)));
      Object.keys(PACKSET_FACTIONS).forEach(f=>{ const ids = Object.keys(defs).filter(id=> { const d = defs[id]; return d && !d.token && !d.test && !isEasterEgg(d) && !done.has(id) && PACKSET_FACTIONS[f].own(d) && d.kind !== 'baby'; }); sec.push(sect('is-fac', TX(PACKSET_FACTIONS[f].key), ids.length, plain(ids))); });
    }
    m.seq.forEach(x=> done.add(x.id));
    m.secs.forEach(s=>{ const tiles = s.ids.filter((id, i)=> s.ids.indexOf(id) === i && defs[id]).map(id=>{ const i = idxOf[id], k = starts.findIndex((a, q)=> q > 0 && a === i), t = P.tiers.slice(1);
      return (k > 0 ? `<span class="ps1-cutmark" aria-hidden="true">${escapeHtml(TX('ui.pk1-in-pack', {n: P.tiers[k]}))}</span>` : '') + packsetTileHTML(id, defs, {mapNo: s.n, sug: m.bonusIds.has(id), why: (m.bonus.find(b=> b.id === id) || {}).why, starts: t, cutOn: k > 0 ? P.tiers[k] : 0}); }).join('');
      sec.push(sect('is-map', (TX('ui.ui37-from', {n: s.n}) + ' · ' + s.title), s.ids.length, row(tiles))); });
    sec.push(sect('is-bonus', TX('ui.ps1-bonus'), m.bonus.length + ' · ' + m.bonus.filter(b=> yes.has(b.id)).length + ' ' + TX('ui.ui37-yes'), row(m.bonus.sort((a, b)=> a.mapNo - b.mapNo).map(b=> packsetTileHTML(b.id, defs, {mapNo: b.mapNo, sug: true, why: b.why, yn: yes.has(b.id) ? 'yes' : 'no'})).join(''))));
  } finally { ui47UsageCache = null; }
  const counts = P.tiers.map((t, k)=> TX('ui.pk1-in-pack', {n: t}) + ': ' + ((starts[k + 1] == null ? m.seq.length : starts[k + 1]) - starts[k])).join(' · ');
  return `<div class="ps1-head"><b class="ps1-counts" role="status">${escapeHtml(counts)}</b><button type="button" class="btn small ghost" data-ps1-reset>${escapeHtml(TX('ui.ps1-reset'))}</button><span class="panel-sub" id="ps1Status" role="status">${escapeHtml(packsetStatusText())}</span></div><p class="panel-sub">${escapeHtml(TX('ui.ps1-sub'))}</p><div class="ui39-list">${sec.join('')}</div>`;
}
function packsetCss(){
  if(document.getElementById('ps1Css')) return;
  const st = document.createElement('style'); st.id = 'ps1Css';
  st.textContent = '.ps1-head{display:flex; flex-wrap:wrap; align-items:center; gap:6px 12px; margin:4px 0;} .ps1-counts{font-weight:800;} .ps1-pill{font:800 10px/1 \'Baloo 2\',system-ui,sans-serif; padding:2px 7px; border-radius:999px; white-space:nowrap; background:var(--surface-3, rgba(120,90,50,.22)); color:var(--ink);}'
    + ' .ps1-pill.is-map{background:var(--accent); color:var(--accent-ink);} .ps1-pill.is-sug{background:#e0a526; color:#2a1d00;} .ps1-pill.is-use{background:var(--attack); color:#fff;}'
    + ' .ps1-more{font:800 14px/1 system-ui,sans-serif; min-width:28px; min-height:24px; border-radius:999px; border:1px solid var(--surface-border); background:var(--surface-2); color:var(--ink); cursor:pointer; padding:0 6px;}'
    + ' .ps1-cuts{display:flex; gap:4px; justify-content:center;} .ps1-cut{font:800 11px/1 system-ui,sans-serif; min-width:30px; min-height:26px; border-radius:8px; border:1px solid var(--surface-border); background:var(--surface-2); color:var(--ink); cursor:pointer;} .ps1-cut.on{background:var(--accent); color:var(--accent-ink);}'
    + ' .ps1-cutmark{align-self:stretch; display:flex; align-items:center; writing-mode:vertical-rl; font:800 11px/1 system-ui,sans-serif; padding:0 6px; border-radius:8px; background:var(--accent-strong); color:var(--accent-ink);}'
    + ' .ps1-fac h4{margin:10px 0 2px;} .ps1-n{font-weight:800;} .ps1-n.is-met{color:var(--health);} .ps1-n.is-over{color:var(--attack);}'
    + ' .ps1-menu{position:fixed; z-index:10050; min-width:220px; max-width:min(320px, 92vw); padding:8px 10px; border-radius:12px; background:var(--surface); color:var(--ink); border:1px solid var(--surface-border); box-shadow:0 8px 24px rgba(0,0,0,.35);} .ps1-menu-row{display:flex; flex-direction:column; gap:4px; font-weight:700;} .ps1-menu select{font:inherit; padding:5px 8px; border-radius:8px; background:var(--surface-2); color:var(--ink); border:1px solid var(--surface-border);}';
  document.head.appendChild(st);
}
function packsetOpen(pk){
  const P = PACKSET_PANELS[pk]; if(!P || !adminModeEnabled) return;
  let ov = document.getElementById('ps1Overlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'ps1Overlay'; ov.className = 'modal-overlay pk1-mc-overlay'; document.body.appendChild(ov); }
  try{ ui38Css(); ui47Css(); packsetCss(); }catch(e){}
  packsetUseCache = null; ov.hidden = false; ov.dataset.ps1 = pk;
  ov.innerHTML = `<div class="modal pk1-mc-modal" role="dialog" aria-modal="true" aria-labelledby="ps1Title" data-ui39="1"><div class="modal-head-row"><h2 id="ps1Title">${escapeHtml(TX(P.key))}</h2><button type="button" class="modal-close-btn" id="ps1Close" aria-label="Close">✕</button></div><div id="ps1Body"></div></div>`;
  const modal = ov.querySelector('.pk1-mc-modal'), body = ov.querySelector('#ps1Body'); let menu = null;
  const closeMenu = ()=>{ if(menu){ menu.remove(); menu = null; } };
  const draw = ()=>{ const keep = modal.scrollTop; closeMenu(); body.innerHTML = packsetPanelHTML(pk); try{ wireRewardZoom(body); }catch(e){} modal.scrollTop = keep; };
  const close = ()=>{ closeMenu(); ov.hidden = true; ov.innerHTML = ''; packsetLive = null; document.removeEventListener('keydown', onKey); };
  const onKey = e=>{ if(e.key === 'Escape' && !ov.hidden){ if(menu) closeMenu(); else close(); } };
  const openMenu = (id, x, y)=>{ closeMenu(); menu = document.createElement('div'); menu.className = 'ps1-menu'; menu.dataset.ps1Menu = id; menu.setAttribute('role', 'menu'); menu.innerHTML = PACKSET_MENU.map(it=> it.html(id)).join('');
    ov.appendChild(menu); menu.style.left = Math.max(4, Math.min(x, innerWidth - menu.offsetWidth - 4)) + 'px'; menu.style.top = Math.max(4, Math.min(y, innerHeight - menu.offsetHeight - 4)) + 'px'; };
  document.addEventListener('keydown', onKey);
  ov.addEventListener('contextmenu', e=>{ const t = e.target.closest && e.target.closest('.ps1-tile'); if(!t) return; e.preventDefault(); openMenu(t.dataset.ps1Id, e.clientX, e.clientY); });
  ov.addEventListener('change', e=>{ const m = e.target.closest && e.target.closest('.ps1-menu'); if(!m) return; const it = PACKSET_MENU.find(x=> e.target.dataset.ps1Menu === x.key); if(it){ it.on(m.dataset.ps1Menu, e.target); closeMenu(); } });
  ov.addEventListener('click', e=>{
    const t = e.target; let b;
    if(t === ov) return close();
    if(!t.closest('.ps1-menu')) closeMenu();
    if(t.closest('#ps1Close')) return close();
    const tile = t.closest('.ps1-tile'), id = tile && tile.dataset.ps1Id;
    if((b = t.closest('[data-ps1-more]'))){ e.stopPropagation(); const r = b.getBoundingClientRect(); openMenu(id, r.left, r.bottom + 4); return; }
    if((b = t.closest('[data-ps1-flag]'))){ e.stopPropagation(); const on = b.dataset.ps1Flag === 'yes', f = tile.dataset.ps1Tut; if(f) packsetTutFlag(f, id, on); else packsetFlag(id, on ? 'yes' : 'no'); return; }
    if((b = t.closest('[data-ps1-cut]'))){ e.stopPropagation(); if(!packsetSetCut(pk, +b.dataset.ps1Cut, id)) showToast(TX('ui.ps1-cut-no'), 'warn'); return; }
    if(t.closest('[data-ps1-reset]')) packsetResetCuts();
  });
  packsetLive = {ov, draw}; draw();
  try{ ov.querySelector('#ps1Close').focus(); }catch(e){}
}
function packsetRowsHTML(){ return `<div class="pe-all">${Object.keys(PACKSET_PANELS).map(pk=> `<button type="button" class="btn small" data-ps1-open="${pk}">🃏 ${escapeHtml(TX(PACKSET_PANELS[pk].key))}</button>`).join('')}</div>`; }
async function setCardPackPool(id, pool){
  const raw = rawCardDef(id); if(!raw) return;
  if(pool) raw.source = {kind:'pack', tier:pool}; else delete raw.source;
  await saveCard(raw);
}
async function loadAdminPlayers(){
  const box = document.getElementById('adminPlayers'); if(!box) return;
  if(!sbClient || !isSignedIn()){ box.innerHTML = '<p class="panel-sub">Sign in with an admin account to see players.</p>'; return; }
  box.innerHTML = '<p class="panel-sub">Loading…</p>';
  let rows = null, err = null;
  try{ const r = await sbClient.rpc('admin_list_players'); rows = r.data; err = r.error; }catch(e){ err = e; }
  if(err){ const missing = /function|does not exist|not find|PGRST202/i.test(String(err.message||err.code||err));
    box.innerHTML = `<p class="panel-sub">${missing ? 'The player list needs the admin_list_players database function (S1), which is waiting for your "apply it".' : 'Could not load players: ' + escapeHtml(String(err.message||err))}</p>`; return; }
  const parse = t=>{ try{ return JSON.parse(t); }catch(e){ return null; } };
  const ago = t=>{ if(!t) return '—'; const m = Math.round((Date.now() - Date.parse(t))/60000); return m<60 ? m+' min' : m<1440 ? Math.round(m/60)+' h' : Math.round(m/1440)+' d'; };
  const tut = r=>{ const p = parse(r.tutorial_raw); if(p) return tutorialProgressText(p); if(r.tutorial_done==='1') return '4/4 Complete'; return r.faction_raw ? '1/4 Picked a side · ' + r.faction_raw : '0/4 Not started'; };
  const lvl = r=>{ const x = parse(r.xp_raw); const xp = typeof x==='number' ? x : (x && (x.xp||x.total)) || 0; try{ return levelFromXp(Number(xp)||0).level; }catch(e){ return xp; } };
  box.innerHTML = `<p class="panel-sub">${(rows||[]).length} players, most recently seen first.</p><div class="admin-pl-scroll"><table class="admin-pl"><thead><tr><th>Player</th><th>Seen</th><th>Level</th><th>Tutorial</th><th>Cards</th><th>Wins / matches</th></tr></thead><tbody>
    ${(rows||[]).map(r=> `<tr><td>${escapeHtml(r.display_name || '(no name)')}${r.is_admin ? ' 🛠️' : ''}<small>${escapeHtml(r.friend_code||'')}</small></td><td>${ago(r.last_seen_at || r.created_at)}</td><td>${escapeHtml(String(lvl(r)))}</td><td>${escapeHtml(tut(r))}</td><td>${r.cards_unlocked ?? 0}</td><td>${r.wins ?? 0} / ${r.matches ?? 0}</td></tr>`).join('')}
  </tbody></table></div>`;
}
function adminSetAllResources(n){
  if(!adminAllowed()) return false; n = Math.max(0, Math.floor(+n || 0));
  Object.keys(CURRENCY_META).forEach(k=> myCurrencies[k] = n);
  try{ const st = materiaStore(); MATERIA_KINDS.forEach(k=> st[k.id] = n); saveMateria(); }catch(e){}
  try{ const sh = {}; (typeof allRaidDefs === 'function' ? allRaidDefs() : []).forEach(r=>{ if(n) sh[r.id] = n; }); myCurrencies.raidShards = sh; }catch(e){}
  saveCurrencies();
  try{ adminSetRaidTickets(n); }catch(e){}
  try{ refreshShopAfford && refreshShopAfford(); }catch(e){}
  return true;
}
function renderAdmin(){
  const root = document.getElementById('view-admin'); if(!root) return;
  const flat = flattenConquestNodes();
  const options = flat.map((n,i)=>`<option value="${i}">#${i+1} — ${escapeHtml(n.mapIcon)} ${escapeHtml(n.mapName)}: ${escapeHtml(n.icon)} ${escapeHtml(n.name)} (${escapeHtml(KIND_LABEL[n.kind]||n.kind)})</option>`).join('');
  root.innerHTML = `<div class="panel">
      <h2>🛠️ Admin</h2>
      <p class="panel-sub">Testing tools — not part of the real player experience. Reset your own progress, or skip straight to any Conquest node.</p>
    </div>
    <div class="panel admin-subpanel"><h3>💰 My currencies</h3><p class="panel-sub">Set your own balances (admins only). Saved to this browser and, where the cloud has a column for it, to your account.</p>
      <div class="admin-cur-row">${Object.keys(CURRENCY_META).map(k=> `<label>${CURRENCY_META[k].glyph} ${escapeHtml(CURRENCY_META[k].label)}<input type="number" min="0" step="1" data-admin-cur="${k}" value="${Math.floor(myCurrencies[k]||0)}"></label>`).join('')}</div>
      <button type="button" class="btn small primary" id="adminCurSave">💾 Set balances</button>
      <div class="rw5-admin-res"><button type="button" class="btn small" id="adminResMax">${escapeHtml(TX('ui.rw5-admin-res-max', {n: ADMIN_RESOURCE_MAX.toLocaleString('en-US')}))}</button><button type="button" class="btn small ghost" id="adminResZero">${escapeHtml(TX('ui.rw5-admin-res-zero'))}</button></div></div>
    <div class="panel admin-subpanel"><h3>🎫 ${escapeHtml(TX('ui.raid-tickets'))}</h3><p class="panel-sub">${escapeHtml(TX('ui.ar-admin-rt-sub', {cap: RAID_POINTS_MAX}))}</p>${adminRaidTicketsHTML('admin')  }</div>
    <div class="panel admin-subpanel"><h3>📣 World call-out</h3><p class="panel-sub">Everyone online sees it within 3 minutes, and anyone who logs in within a day. GM messages show 📣, events 🌍.</p>
      <div class="admin-cur-row"><select id="adminWeKind"><option value="gm">📣 GM message</option><option value="event">🌍 Event</option></select><input type="text" id="adminWeTitle" maxlength="140" placeholder="Headline"><input type="text" id="adminWeBody" maxlength="600" placeholder="Details (optional)"><label>Hours <input type="number" id="adminWeHours" min="0" value="24" class="w-60"></label></div>
      <button type="button" class="btn small primary" id="adminWeSend">Send call-out</button></div>
    <div class="panel admin-subpanel">
      <h3>Developer Mode</h3>
      <p class="panel-sub">Unlocks the testing-only surfaces: a 🧪 Sandbox Play tab (spawn any card straight onto either board and run real combat — no deck, no cost, no lock gates), a "Test card" flag in the card editor, and a matching Test filter in the Codex. Off by default.</p>
      <label class="admin-toggle-label"><input type="checkbox" id="adminDevModeChk" ${devModeEnabled?'checked':''}> 🧪 Developer Mode ${devModeEnabled?'(ON)':'(OFF)'}</label>
    </div>
    <div class="panel admin-subpanel">
      <h3>Admin Mode</h3>
      <p class="panel-sub">Unlocks content-editing power: card editing (below — moved here from the Codex, see #363/#364), plus the Shop's pack-odds Roll Table editor further down. <b>This is a temporary stopgap</b> — a plain local toggle, no real server auth — until a proper server-side admin app exists.</p>
      <label class="admin-toggle-label"><input type="checkbox" id="adminModeChk" ${adminModeEnabled?'checked':''}> 🛠️ Admin Mode ${adminModeEnabled?'(ON)':'(OFF)'}</label>
      ${adminModeEnabled ? refPlayToggleHTML() : ''  }
      <div class="admin-unlock-row"><span class="panel-sub">Map features: ${FEATURE_SPOTS.filter(sp=> featureUnlocked(sp.key)).length}/${FEATURE_SPOTS.length} unlocked</span>
        <button type="button" class="btn small" id="adminUnlockAllBtn">🔓 Unlock all features</button>
        <button type="button" class="btn small ghost" id="adminRelockBtn" title="Lock every map feature again and forget the onboarding dialogue, to replay it">↺ Replay onboarding</button></div>
    </div>
    ${adminModeEnabled ? testRulesPanelHTML() : ''}
    ${adminModeEnabled ? adminManageCardsHTML() : ''}
    ${adminModeEnabled ? renderRollTableAdminHTML() : ''}
    <div class="panel admin-subpanel"><h3>🎓 Tutorial</h3><p class="panel-sub">Bramble HP, starting hand, decks, the rival's name and every guided-step message. Publishes live for new players.</p>
      <button type="button" class="btn small" id="adminTutorialEditorBtn">🎓 Edit the tutorial</button></div>
    <div class="panel admin-subpanel"><h3>🃏 Showcase cards</h3><p class="panel-sub">Every map's skirmishes with the card each one shows off, and a one-click picker from its enemy deck.</p>
      <button type="button" class="btn small" id="adminShowcaseBtn">🃏 Pick showcase cards</button></div>
    <div class="panel admin-subpanel"><h3>💬 NPC speeches</h3><p class="panel-sub">Every conversation: change what a character says, or who says it.</p>
      <button type="button" class="btn small" id="adminDialogueBtn">💬 Edit NPC speeches</button></div>
    <div class="panel admin-subpanel"><h3>🧪 Card workbench</h3><p class="panel-sub">Try any card with any art, rarity colour, foil, foil strength and art style. Nothing is saved.</p>
      <button type="button" class="btn small" id="adminCardBenchBtn">🧪 Open the workbench</button></div>
    <div class="panel admin-subpanel"><h3>🔬 Effects library</h3><p class="panel-sub">Every skill, trigger, action and field condition, one at a time: what it says, and a small live stage that plays it with its real effects and sounds, plus a log of what the engine sent and the damage it did. Nothing is saved.</p>
      <button type="button" class="btn small" id="adminFxLibBtn">🔬 Open the Effects library</button></div>
    <div class="panel admin-subpanel"><h3>👥 Players</h3><p class="panel-sub">Everyone who has signed in: level, tutorial progress, cards and matches. Your own tutorial progress on this device: <b>${escapeHtml(tutorialProgressText(loadTutorialProgress()))}</b>.</p>
      ${adminModeEnabled ? `<button type="button" class="btn small primary" id="adminUserListBtn">👥 ${escapeHtml(TX('ui.adminu1-open'))}</button> ` : ''  }<button type="button" class="btn small" id="adminPlayersBtn">👥 Load players</button><div id="adminPlayers" class="admin-players"></div></div>
    <div class="panel admin-subpanel"><h3>💬 Feedback</h3><p class="panel-sub">What players sent with the 💬 button by their name. Waiting on this device: <b>${Feedback.queued().length}</b>.</p>
      <button type="button" class="btn small" id="adminFeedbackBtn">💬 Load feedback</button><div id="adminFeedback" class="fb-admin-list"></div></div>
    <div class="panel admin-subpanel"><h3>🗺️ Skirmish editor</h3><p class="panel-sub">Turns on Admin Mode and opens Conquest. Click any skirmish on the map, then <b>🛠️ Edit skirmish</b> in its panel. <b>➕ New skirmish</b> and <b>📐 Edit layout</b> sit above the map.</p>
      <button type="button" class="btn small" id="adminOpenSkirmishEditorBtn">🗺️ Open the skirmish editor</button></div>
    ${rejectedArtAdminHTML()  }
    ${proFightsAdminHTML()  }
    ${adminModeEnabled ? `<div class="panel admin-subpanel"><h3>🃏 ${escapeHtml(TX('ui.mp-title'))}</h3><p class="panel-sub">${escapeHtml(TX('ui.mp-admin-sub'))}</p>
      <button type="button" class="btn small" id="adminMapCardsBtn">🃏 ${escapeHtml(TX('ui.mp-open'))}</button></div>` : ''  }
    <div class="panel admin-subpanel"><h3>🔏 Card data fingerprint</h3><p class="panel-sub">SHA-256 of every card's gameplay fields (art and flavor excluded), including live overrides. The server will compute the same from its card table and reject transactions whose fingerprint differs (T3).</p>
      <code class="admin-hash" id="adminCardHash" title="${escapeAttr(currentCardDataHash())}">${escapeHtml(currentCardDataHash().slice(0,16))}…</code> <span class="panel-sub">${Object.keys(effectiveCardDefsForHash()).length} cards · baseline build ${escapeHtml(baselineCardHash().slice(0,12))}</span></div>
    ${(RaidM && allRaidDefs().length) ? `<div class="panel admin-subpanel"><h3>🐙 Raids</h3><p class="panel-sub">Parts, HP bars, lock order, stages, scoring and rewards. Publishes live.</p>${allRaidDefs().map(d=> `<button type="button" class="btn small" data-admin-raid="${escapeAttr(d.id)}">✏️ ${escapeHtml(d.icon||'')} ${escapeHtml(d.name)}${d.live===false?' (off)':''}</button>`).join(' ')}</div>` : ''}
    <div class="panel admin-subpanel">
      <h3>🧪 Test Kit</h3>
      <p class="panel-sub">Loop any card (or a custom Test Card) in a small 2-vs-3 fight to check its effects, VFX and sounds.</p>
      <button class="btn primary small" id="adminTestKitBtn" type="button">Open Test Kit</button>
    </div>
    <div class="panel admin-subpanel">
      <h3>Jump to progress</h3>
      <p class="panel-sub">Marks every earlier skirmish/elite/boss/raid as cleared (rank S) so maps unlock in order, then drops you straight into the one you pick.</p>
      <div class="admin-jump-row">
        <select id="adminJumpSelect">${options}</select>
        <button class="btn primary small" id="adminJumpBtn" type="button">▶ Jump &amp; Start</button>
      </div>
    </div>
    <div class="panel admin-subpanel">
      <h3>Energy</h3>
      <p class="panel-sub" id="adminEnergyLine">${ui17InfiniteEnergy() ? '∞⚡' : `Currently ${currentEnergy()}/${energyMax()}⚡.`}</p>
      <button class="btn small" id="adminRefillEnergyBtn" type="button">⚡ Refill to full</button>
      <label class="admin-toggle-label ui17-inf-row"><input type="checkbox" id="ui17InfEnergyChk" ${ui17InfEnergyStored() ? 'checked' : ''} ${adminModeEnabled ? '' : 'disabled'}> ${escapeHtml(TX('ui.ui17-inf-energy'))}</label>
      <p class="panel-sub">${escapeHtml(TX('ui.ui17-inf-energy-help'))}</p>
    </div>
    <div class="panel admin-subpanel ui17-fr-panel"><h3>🧨 ${escapeHtml(TX('ui.ui17-fr-btn'))}</h3><p class="panel-sub">${escapeHtml(TX('ui.ui17-fr-help'))}</p>
      <button class="btn danger" id="ui17FullResetBtn" type="button">🧨 ${escapeHtml(TX('ui.ui17-fr-btn'))}</button></div>
    <div class="panel admin-subpanel">
      <h3>Publish card edits</h3>
      <p class="panel-sub">${cloudCardAdmin
        ? '☁️ <b>You can publish.</b> Every card edit you save (stats, placement, rewards, Hidden) goes live for all players on their next load.'
        : (isSignedIn()
            ? 'This account can\'t publish card edits, so your edits are saved in <b>this browser only</b>.'
            : 'Sign in with your admin Google account to publish card edits live. Until then they\'re saved in <b>this browser only</b>.')}
        <span id="adminEditCount"></span></p>
      <div class="admin-jump-row">
        ${cloudCardAdmin ? '<button class="btn primary small" id="adminPushEditsBtn" type="button">☁️ Publish browser-only edits</button>' : ''}
        <button class="btn small" id="adminExportEditsBtn" type="button">⬇️ Export card edits (.json)</button>
      </div>
    </div>`;
  const pendingIds = [...new Set([...Object.keys(liveCards), ...Object.keys(liveDeletes)])].filter(id=> !cloudOverrideIds.has(id));
  const ecEl = document.getElementById('adminEditCount');
  if(ecEl) ecEl.textContent = pendingIds.length ? `${pendingIds.length} browser-only edit${pendingIds.length===1?'':'s'} not yet published.` : (cloudOverrideIds.size ? `${cloudOverrideIds.size} published edit${cloudOverrideIds.size===1?'':'s'} live.` : 'No card edits yet.');
  const pushBtn = document.getElementById('adminPushEditsBtn');
  if(pushBtn){
    pushBtn.disabled = !pendingIds.length;
    pushBtn.addEventListener('click', async ()=>{
      pushBtn.disabled = true; pushBtn.textContent = 'Publishing…';
      let ok = 0;
      for(const id of pendingIds){
        const row = liveDeletes[id]
          ? {data:null, deleted:true, deleted_snapshot: (liveTombstones[id] && liveTombstones[id].deletedSnapshot) || null}
          : {data:liveCards[id], deleted:false, deleted_snapshot:null};
        if(await cloudWriteCardOverride(id, row)) ok++;
      }
      showToast(`☁️ Published ${ok} of ${pendingIds.length} edit${pendingIds.length===1?'':'s'}.`, ok===pendingIds.length ? 'ok' : 'error');
      renderAdmin();
    });
  }
  const exportBtn = document.getElementById('adminExportEditsBtn');
  if(exportBtn) exportBtn.addEventListener('click', ()=>{
    const payload = {exportedAt: new Date().toISOString(), liveCards, liveDeletes: Object.keys(liveDeletes)};
    const blob = new Blob([JSON.stringify(payload, null, 2)], {type:'application/json'});
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `bramblewood-card-edits-${new Date().toISOString().slice(0,10)}.json`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=> URL.revokeObjectURL(a.href), 2000);
  });
  { const wb = document.getElementById('adminWeSend'); if(wb) wb.onclick = async ()=>{ const t = (document.getElementById('adminWeTitle').value||'').trim(); if(!t){ showToast('Write a headline first.', 'warn'); return; }
      wb.disabled = true; const r = await sendWorldEvent(document.getElementById('adminWeKind').value, t, (document.getElementById('adminWeBody').value||'').trim(), Number(document.getElementById('adminWeHours').value)||0); wb.disabled = false;
      showToast(r.ok ? '📣 Sent. Players see it within 3 minutes.' : r.why, r.ok ? 'ok' : 'warn'); if(r.ok){ document.getElementById('adminWeTitle').value = ''; document.getElementById('adminWeBody').value = ''; } }; }
  { const cs = document.getElementById('adminCurSave'); if(cs) cs.onclick = ()=>{ if(!adminAllowed()){ showToast('Admins only.', 'warn'); return; }
      document.querySelectorAll('[data-admin-cur]').forEach(i=>{ const v = Math.max(0, Math.floor(Number(i.value)||0)); myCurrencies[i.dataset.adminCur] = v; });
      saveCurrencies(); try{ refreshShopAfford && refreshShopAfford(); }catch(e){} showToast('💰 Balances set.', 'ok'); }; }
  [['adminResMax', ADMIN_RESOURCE_MAX], ['adminResZero', 0]].forEach(([bid, v])=>{ const b = document.getElementById(bid); if(b) b.onclick = ()=>{
    if(!adminAllowed()){ showToast('Admins only.', 'warn'); return; } adminSetAllResources(v); renderAdmin();
    showToast(TX(v ? 'toast.rw5-admin-res-max' : 'toast.rw5-admin-res-zero', {n: ADMIN_RESOURCE_MAX.toLocaleString('en-US')}), 'ok'); }; });
  const devModeChk = document.getElementById('adminDevModeChk');
  if(devModeChk) devModeChk.addEventListener('change', e=>{
    setDevMode(e.target.checked);
    renderAdmin();
  });
  const adminModeChk = document.getElementById('adminModeChk');
  const unlockAllBtn = document.getElementById('adminUnlockAllBtn');
  if(unlockAllBtn) unlockAllBtn.onclick = ()=>{ FEATURE_SPOTS.forEach(sp=> unlockFeature(sp.key)); showToast('🔓 All map features unlocked.', 'ok'); renderAdmin(); };
  const relockBtn = document.getElementById('adminRelockBtn');
  if(relockBtn) relockBtn.onclick = ()=>{ saveUnlocks({unlocked:{}, migrated: Date.now()}); const f = loadDialogueFlags(); Object.keys(f).forEach(k=>{ if(k.startsWith('seen:')) delete f[k]; }); try{ localStorage.setItem(DIALOGUE_FLAGS_KEY, JSON.stringify(f)); }catch(e){} showToast('↺ Features locked again — find them on the map.', 'ok'); renderAdmin(); };
  if(adminModeChk) adminModeChk.addEventListener('change', e=>{
    setAdminMode(e.target.checked);
    renderAdmin();
  });
  const tideEvadeChk = document.getElementById('adminTideEvadeChk');
  if(tideEvadeChk) tideEvadeChk.addEventListener('change', e=>{ setTestRule('tideEvade', e.target.checked); renderAdmin(); });
  const teOpen = document.getElementById('adminTutorialEditorBtn'); if(teOpen) teOpen.onclick = openTutorialEditor;
  const deOpen = document.getElementById('adminDialogueBtn'); if(deOpen) deOpen.onclick = ()=> openDialogueEditor();
  const scOpen = document.getElementById('adminShowcaseBtn'); if(scOpen) scOpen.onclick = ()=> openShowcasePicker();
  const cbOpen = document.getElementById('adminCardBenchBtn'); if(cbOpen) cbOpen.onclick = ()=> openCardWorkbench();
  const fxOpen = document.getElementById('adminFxLibBtn'); if(fxOpen) fxOpen.onclick = ()=> openEffectsLibrary();
  const plBtn = document.getElementById('adminPlayersBtn'); if(plBtn) plBtn.onclick = loadAdminPlayers;
  const ulBtn = document.getElementById('adminUserListBtn'); if(ulBtn) ulBtn.onclick = openAdminUserList;
  const fbBtn = document.getElementById('adminFeedbackBtn'); if(fbBtn) fbBtn.onclick = ()=> Feedback.loadAdmin(document.getElementById('adminFeedback'));
  { const mcb = document.getElementById('adminMapCardsBtn'); if(mcb) mcb.onclick = ()=> openMapCardsEditor(); }
  const seOpen = document.getElementById('adminOpenSkirmishEditorBtn');
  if(seOpen) seOpen.onclick = ()=>{ if(!adminModeEnabled) setAdminMode(true); conquestWorldView = false; playSubTab = 'conquest'; switchTab('play'); showToast('🛠️ Admin Mode on — click a skirmish, then “Edit skirmish”.', 'ok'); };
  wireRollTableAdmin();
  wireAdminManageCards();
  document.querySelectorAll('[data-admin-raid]').forEach(b=> b.addEventListener('click', ()=> openRaidEditor(b.dataset.adminRaid)));
  const tkBtn = document.getElementById('adminTestKitBtn'); if(tkBtn) tkBtn.addEventListener('click', startTestKit);
  const jumpBtn = document.getElementById('adminJumpBtn');
  if(jumpBtn) jumpBtn.addEventListener('click', ()=>{
    const sel = document.getElementById('adminJumpSelect');
    const n = flat[Number(sel.value)]; if(!n) return;
    adminJumpToProgress(n.mapId, n.nodeKey);
  });
  const refillBtn = document.getElementById('adminRefillEnergyBtn');
  if(refillBtn) refillBtn.addEventListener('click', ()=>{
    saveEnergyState({current: energyMax(), lastRegenAt: Date.now()});
    refreshEnergyHud();
    const line = document.getElementById('adminEnergyLine');
    if(line) line.textContent = `Currently ${currentEnergy()}/${energyMax()}⚡.`;
  });
  const infChk = document.getElementById('ui17InfEnergyChk');
  if(infChk) infChk.onchange = ()=>{ ui17SetInfiniteEnergy(infChk.checked); const line = document.getElementById('adminEnergyLine'); if(line) line.textContent = ui17InfiniteEnergy() ? '∞⚡' : `Currently ${currentEnergy()}/${energyMax()}⚡.`; };
  const frBtn = document.getElementById('ui17FullResetBtn'); if(frBtn) frBtn.onclick = ui17OpenFullReset;
}
function deckSortFn(sortMode){
  const defs = getCardDefs();
  return (a,b)=>{ const A = defs[a], B = defs[b]; if(!A || !B) return 0;
    if(sortMode==='name') return A.name.localeCompare(B.name);
    if(sortMode==='attack') return (B.attack||0)-(A.attack||0) || A.name.localeCompare(B.name);
    if(sortMode==='health') return (B.health||0)-(A.health||0) || A.name.localeCompare(B.name);
    if(sortMode==='wait') return (A.wait||0)-(B.wait||0) || (A.cost||0)-(B.cost||0) || A.name.localeCompare(B.name);
    if(sortMode==='rarity') return RARITY_TIER_BANDS.indexOf(B.rarity||'common') - RARITY_TIER_BANDS.indexOf(A.rarity||'common') || A.name.localeCompare(B.name);
    return ((A.cost||0)-(B.cost||0)) || A.name.localeCompare(B.name); };
}
function editorPitchColsOf(c){
  const {resource, amount} = editorPitchYieldOf(c), out = {lumber: 0, stone: 0, metal: 0, extra: ''};
  if(resource === 'lumber' || resource === 'stone' || resource === 'metal') out[resource] = amount; else out.extra = `+${amount} ${(PITCH_RESOURCE_META[resource] || {}).glyph || resource}`;
  const bonus = ((c.effects && c.effects.coreEvil) ? 1 : 0) + (inferMechanicLine(c) === 'devilry' ? 1 : 0);
  if(bonus > 0) out.extra += (out.extra ? ' ' : '') + `+${bonus} ${PITCH_RESOURCE_META.devilry.glyph}`;
  return out;
}
async function publishShopPacks(packs){
  const row = packs ? {data:{kind:'shop-packs', packs}, deleted:false, deleted_snapshot:null} : {data:null, deleted:true, deleted_snapshot:null};
  return cloudWriteCardOverride('__cfg:shop-packs', row);
}
function saveShopPacksOverride(packs){
  try{ localStorage.setItem(SHOP_PACKS_OVERRIDE_KEY, JSON.stringify(packs)); }catch(e){}
  packIndexReset();
}
function resetShopPacksOverride(){
  try{ localStorage.removeItem(SHOP_PACKS_OVERRIDE_KEY); }catch(e){}
  packIndexReset();
}
function openCardWorkbench(startId){
  const defs = getCardDefs(), ids = Object.keys(defs).filter(id=> !defs[id].token && defs[id].cardType !== 'materia').sort((a, b)=> defs[a].name.localeCompare(defs[b].name));
  const artIds = ids.filter(id=> defs[id].art);
  const st = {id: startId || artIds[0] || ids[0], art: '', rarity: '', foil: '', star: false, style: 'framed', strength: 38, tilt: true, size: 200};
  let ov = document.getElementById('cardBenchOverlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'cardBenchOverlay'; ov.className = 'modal-overlay'; document.body.appendChild(ov); }
  const opt = (v, cur, label)=> `<option value="${escapeAttr(v)}" ${v === cur ? 'selected' : ''}>${escapeHtml(label)}</option>`;
  ov.innerHTML = `<div class="modal card-bench" role="dialog" aria-label="Card workbench">
    <div class="modal-head-row"><h2>🧪 Card workbench</h2><button class="modal-close-btn" id="cbClose" aria-label="Close">✕</button></div>
    <div class="cb-layout"><div class="cb-controls">
      <label>Card<select id="cbCard">${ids.map(id=> opt(id, st.id, defs[id].name + (defs[id].art ? '' : ' (no art)'))).join('')}</select></label>
      <label>Art<select id="cbArt">${opt('', '', 'Its own art')}${artIds.map(id=> opt(id, '', defs[id].name)).join('')}</select></label>
      <label>Rarity colour<select id="cbRarity">${opt('', '', 'Its own rarity')}${RARITY_DEFS.filter(r=> !r.derived  ).map(r=> opt(r.key, '', r.label + (r.color ? ' ' + r.color : r.gradient ? ' ' + r.gradient.join(' → ') : ''))).join('')}</select></label>
      <label>Foil<select id="cbFoil">${WB_FOILS.map(([v, l])=> opt(v, '', l)).join('')}</select></label>
      <label class="cb-inline"><input type="checkbox" id="cbStar"> ✨ Starlight sparkle on top</label>
      <label>Foil strength <output id="cbStrengthOut">${st.strength}%</output><input type="range" id="cbStrength" min="0" max="100" value="${st.strength}"></label>
      <label>Art style<select id="cbStyle">${opt('framed', 'framed', 'Framed art')}${opt('extended', 'framed', 'Extended (full) art')}${opt('emoji', 'framed', 'Emoji icon (no art)')}</select></label>
      <label>Size <output id="cbSizeOut">${st.size}px</output><input type="range" id="cbSize" min="90" max="320" value="${st.size}"></label>
      <label class="cb-inline"><input type="checkbox" id="cbTilt" checked> Auto-tilt the light</label>
    </div><div class="cb-stage" id="cbStage"></div></div></div>`;
  ov.hidden = false;
  const $ = id=> ov.querySelector('#' + id);
  const paint = ()=>{
    const base = defs[st.id]; if(!base) return;
    const d = Object.assign({}, base);
    if(st.art && defs[st.art]) d.art = defs[st.art].art;
    if(st.rarity) d.rarity = st.rarity;
    if(st.style === 'emoji') d.art = null; else d.artExtended = st.style === 'extended';
    const cls = st.foil || st.star ? ['is-holo', st.foil, st.star ? 'holo-starlight' : ''].filter(Boolean).join(' ') : '';
    $('cbStage').innerHTML = `<div class="cb-card" style="zoom:${(st.size/120).toFixed(2)}; --wb-foil:${(st.strength/100).toFixed(2)}">${cardTileHTML(d, {inPlay:true, extraClass: cls})}</div>`;
    try{ decorateHolo($('cbStage')); }catch(e){}
  };
  const bind = (id, key, fn)=> $(id).addEventListener(id === 'cbStrength' || id === 'cbSize' ? 'input' : 'change', e=>{ st[key] = e.target.type === 'checkbox' ? e.target.checked : (e.target.type === 'range' ? +e.target.value : e.target.value); if(fn) fn(); paint(); });
  bind('cbCard', 'id'); bind('cbArt', 'art'); bind('cbRarity', 'rarity'); bind('cbFoil', 'foil'); bind('cbStar', 'star'); bind('cbStyle', 'style'); bind('cbTilt', 'tilt');
  bind('cbStrength', 'strength', ()=> $('cbStrengthOut').textContent = st.strength + '%'); bind('cbSize', 'size', ()=> $('cbSizeOut').textContent = st.size + 'px');
  $('cbClose').onclick = ()=>{ ov.hidden = true; ov.innerHTML = ''; };
  ov.onclick = e=>{ if(e.target === ov){ ov.hidden = true; ov.innerHTML = ''; } };
  let t0 = performance.now();
  const loop = now=>{ if(ov.hidden || !ov.querySelector('#cbStage')) return;
    const el = ov.querySelector('#cbStage .card-tile.is-holo');
    if(el && st.tilt && !el.classList.contains('holo-active')){ const a = (now - t0)/1600, px = 0.5 + Math.cos(a)*0.42, py = 0.5 + Math.sin(a*1.3)*0.36;
      el.style.setProperty('--hx', (px*100).toFixed(1)+'%'); el.style.setProperty('--hy', (py*100).toFixed(1)+'%'); el.style.setProperty('--hbx', (50+(px-0.5)*60).toFixed(1)+'%'); el.style.setProperty('--hby', (50+(py-0.5)*60).toFixed(1)+'%');
      el.style.setProperty('--hrx', ((0.5-py)*12).toFixed(2)+'deg'); el.style.setProperty('--hry', ((px-0.5)*16).toFixed(2)+'deg'); el.classList.add('holo-tilt'); }
    requestAnimationFrame(loop); };
  paint(); requestAnimationFrame(loop);
}
function packsUsingPool(n){ return getShopPacks().filter(p=> (p.pool||1) === n); }
renderAdmin = bwGate(['ref-decks'], renderAdmin);
renderEditor = bwGate(['skill-costs'], renderEditor);
openCardEditor = bwGate(['skill-costs', 'card-notes'], openCardEditor);
renderStatBudget = bwGate(['skill-costs'], renderStatBudget);
const FXL_FIELDS = [
  {key:'frozen', icon:'❄️', name:'Frigid (frost)', text:()=> FIELD_TEXT.frozen.text, rules:{field:'frozen', frostCount:2}, note:'One round, then the frost chills at the next round\'s start.'},
  {key:'frostbite', icon:'🥶', name:'Frost + Frostbite', text:()=> 'Frigid ground where an enemy unit the frost chills gains +2/+2.', rules:{field:'frozen', frostCount:2, frostbite:2}},
  {key:'heatwave', icon:'🔥', name:'Scorching', text:()=> FIELD_TEXT.heatwave.text, rules:{field:'heatwave'}},
  {key:'rain', icon:'🌧️', name:'Spring Rain', text:()=> FIELD_TEXT.rain.text, rules:{field:'rain'}, rainy:true, note:'One round of blows first, so the rain has wounds to heal.'},
  {key:'fog', icon:'🌫️', name:'Thick Fog', text:()=> FIELD_TEXT.fog.text, rules:{field:'fog'}, units:{mine:[{role:'subject', slot:0}, {role:'ally', slot:-1, def:{name:'Hawk', icon:'🦅', effects:{flying:true}}}], foes:[{role:'foe', slot:0}, {role:'foe2', slot:-1}]}},
  {key:'moon', icon:'🌕', name:'Full Moon', text:()=> FIELD_TEXT.moon.text, rules:{field:'moon', phase:'night'}, units:{mine:[{role:'subject', slot:0, def:{name:'Moon Hare', icon:'🐇', effects:{moonborn:2}}}, {role:'ally', slot:-1}], foes:[{role:'foe', slot:0}, {role:'foe2', slot:1}]}},
  ...Object.keys(SIGN_FIELDS).map(k=> ({key:k, icon:SIGN_FIELDS[k].icon, name:SIGN_FIELDS[k].name, text:()=> signFieldText(1), rules:{field:k}, units:{mine:[{role:'subject', slot:0, def:{name:'Pack Chief', icon:'🐺', effects:{leader:true}}}, {role:'ally', slot:-1}], foes:[{role:'foe', slot:0}, {role:'foe2', slot:1}]}, note:'Your Leader has it, the units beside it do not.'})),
  {key:'night', icon:'🌙', name:'Night all fight', text:()=> 'Night all match: Nocturnal units get their bonus. Night-blind units miss 1 attack in 2. (Night alone makes no one else miss, 2026-10-15.)', rules:{phase:'night'}, units:FXL_PHASE_UNITS},
  {key:'dayToNight', icon:'🌗', name:'Day → Night', text:()=> 'Day and night alternate. Nocturnal units gain their bonus at night, Diurnal units by day.', rules:{phase:'cycle', phaseLen:1}, units:FXL_PHASE_UNITS, note:'The phase length is set to 1 round so night falls at once.'},
  {key:'nightToDay', icon:'🌅', name:'Night → Dawn', text:()=> 'At dawn (the first round of a new day) both sides draw a card.', rules:{phase:'nightFirst', phaseLen:1}, units:FXL_PHASE_UNITS, decks:true},
  {key:'twilight', icon:'🌆', name:'Twilight', text:()=> 'Day, Night, Day, Night, then Twilight. In Twilight, Nocturnal and Diurnal bonuses both apply.', rules:{phase:'cycle', phaseLen:1, twilight:true}, pre:3, units:{mine:[{role:'subject', slot:0, def:{name:'Dusk Moth', icon:'🦋', effects:{crepuscular:2, crepuscularHp:2}}}, {role:'ally', slot:-1, def:{name:'Night Owl', icon:'🦉', effects:{nocturnal:2}}}], foes:[{role:'foe', slot:0}, {role:'foe2', slot:1}]}, note:'Four day/night steps pass silently first, so this round brings the Twilight.'},
  {key:'cloudy', icon:'☁️', name:'Cloudy', text:()=> CLOUDY_TEXT, rules:{cloudy:true, phase:'day'}, visual:true, note:'Cloud shadows drift slowly over the board; give it a few seconds.'},
  {key:'misty', icon:'🌫️', name:'Mist', text:()=> MISTY_TEXT, rules:{misty:true, phase:'off'}, visual:true, note:'Only the look changes: the mist drifts slowly, so give it a few seconds.'},
  {key:'tideFlow', icon:'🌊', name:'Tide comes in (Flood)', text:()=> 'Once the Tide comes in (a field effect, Moonpull or a Tsunami brings it) it floods and ebbs every round. On Flood, Tide units get +1 Attack.', rules:{}, startTide:true, units:FXL_TIDE_UNITS},
  {key:'tideEbb', icon:'🐚', name:'Tide goes out (Ebb)', text:()=> 'On Ebb, Tide units get +1 Armor.', rules:{}, startTide:true, units:FXL_TIDE_UNITS, pre:1, note:'The Flood passes silently first, so this round brings the Ebb.'},
  {key:'highTide', icon:'🌊', name:'High tide', text:()=> 'Periodic High Tides. At High Tide, Tide units get +2 Attack and +2 Armor.', rules:{highTide:true}, units:FXL_TIDE_UNITS, pre:3, note:'Three tide steps pass silently first, so this round brings the High tide.'},
  {key:'permaTide', icon:'🌊', name:'Perma-tide', text:()=> "Always Flooded. Tide effects can't change it.", rules:{permaTide:true}, units:FXL_TIDE_UNITS},
  {key:'rapids', icon:'🌊', name:'River Rapids', text:()=> 'Always Flood: the Tide is in all match, and nothing can turn it.', rules:{permaTide:true, rapids:true}, units:FXL_TIDE_UNITS},
  {key:'swampFever', icon:'🤢', name:'Swamp Fever', text:()=> 'From round 2, every unit has a 1 in 2 chance each round to gain 1 Poison. Structures never catch it.', rules:{swampFever:50}, steps:['round', 'round'], units:{mine:[{role:'subject', slot:0}, {role:'ally', slot:-1, def:{name:'Palisade', icon:'🪵', archetypes:['Structure']}}], foes:[{role:'foe', slot:0}, {role:'foe2', slot:1}]}, note:'Two rounds; the Palisade beside it is a Structure and never catches it.'},
  {key:'freezing', icon:'🧊', name:'Freezing', text:()=> 'Every unit arrives frozen (one freeze counter: +1 on its clock). Units that resist cold are spared.', rules:{freezing:true}, steps:[{spawn:'subject'}, 'round'], note:'The Specimen arrives frozen and sits out a round.'},
  {key:'sandstorm', icon:'🏜️', name:'Sandstorm', text:()=> 'Attacks at units miss 1 in 4, except from Dry units.', rules:{sandstorm:true}, units:{mine:[{role:'subject', slot:0}, {role:'ally', slot:-1, def:{name:'Fennec', icon:'🦊', effects:{dry:true}}}], foes:[{role:'foe', slot:0}, {role:'foe2', slot:-1}]}, steps:['round', 'round'], note:'The Fennec beside it is Dry and never misses in the sand.'},
  {key:'scorching2', icon:'🔥', name:'Scorching II', text:()=> TX('ui.e11-scorching2')  , rules:{field:'heatwave', heatLevel:2}},
  {key:'scorching3', icon:'🔥', name:'Scorching III', text:()=> FIELD2_SCORCHING3_TEXT, rules:{field:'heatwave', heatLevel:3}},
  ...[
    ['tide', {tide:true}, {units:FXL_TIDE_UNITS, steps:['round', 'round', 'round'], note:'Three rounds: Flood, Ebb, Flood. The Landlubber is not a Tide unit.'}],
    ['landslide', {landslide:100}, {units:{mine:[{role:'subject', slot:0}, {role:'ally', slot:-1, def:{name:'Hawk', icon:'🦅', effects:{flying:true}}}], foes:[{role:'foe', slot:0}, {role:'foe2', slot:1}]}, note:'Forced to 100% here (1 in 4 in a fight). The rocks come down on three neighbouring columns round a random one, both sides; the Hawk flies above them.'}],
    ['consternation', {consternation:true}, {drawHand:3, steps:['round', 'round'], note:'Three cards in your hand: watch them lose 1/1 each round.'}],
    ['crushingDepths', {crushingDepths:true}, {units:FXL_TIDE_UNITS, steps:['round', 'round'], note:'The Tide units take half; the Landlubber takes it all.'}],
    ['rookRow', {rookRow:true}, {units:{mine:[{role:'subject', slot:0}, {role:'ally', slot:1, def:{name:'Fork Crab', icon:'🦀', effects:{fork:true}}}], foes:[{role:'foe', slot:0}, {role:'foe2', slot:1}]}, note:'Straight hits get +2 (the Fork\'s second prong, on the slant, does not).'}],
    ['bishopPath', {bishopPath:true}, {units:{mine:[{role:'subject', slot:0, def:{name:'Fork Crab', icon:'🦀', effects:{fork:true}}}, {role:'ally', slot:1, def:{name:'Backstabber', icon:'🗡️', effects:{backstab:1}}}], foes:[{role:'foe', slot:-1}, {role:'foe2', slot:0}]}, note:'The Fork\'s prong and the Backstab land on the slant: +2 each.'}],
    ['mirage', {mirage:true}, {units:{mine:[{role:'subject', slot:0, def:{name:'Hawk', icon:'🦅', effects:{flying:true, armor:2}}}], foes:[{role:'foe', slot:0}]}, steps:['round', 'round'], note:'An Illusion appears beside one unit of each side: 1/1, Flying copied, Armor not.'  }],
    ['canopy', {canopy:true}, {units:{mine:[{role:'subject', slot:0, def:{name:'Lynx', icon:'🐈', effects:{pounce:2}}}, {role:'ally', slot:-1, def:{name:'Hawk', icon:'🦅', effects:{flying:true, bounty:1}}}], foes:[{role:'foe', slot:0, def:{name:'Quick Marten', icon:'🦦', effects:{quick:true}}}, {role:'foe2', slot:-1}]}, withhold:'subject', steps:[{spawn:'subject'}, 'round', 'round'], note:'The Lynx pounces for 2+2; the Marten is Evasive; the Hawk gets no Flying dodge.'}],
    ['undergrowth', {undergrowth:true}, {units:{mine:[{role:'subject', slot:0, def:{name:'Lynx', icon:'🐈', effects:{pounce:2}}}, {role:'ally', slot:-1}], foes:[{role:'foe', slot:0, def:{name:'Quick Marten', icon:'🦦', effects:{quick:true}}}, {role:'foe2', slot:-1}]}, withhold:'subject', steps:[{spawn:'subject'}, 'round', 'round'], note:'Like High Canopy, without the Flying and Bounty parts.'}],
    ['tallGrass', {tallGrass:true}, {units:{mine:[{role:'subject', slot:0, def:{name:'Stoat', icon:'🦡', effects:{stealth:true}}}, {role:'ally', slot:-1, def:{name:'Backstabber', icon:'🗡️', effects:{backstab:2}}}], foes:[{role:'foe', slot:0}]}, steps:['round', 'round'], note:'The Stoat (Stealth) strikes first; the Backstab hit lands double.'}],
    ['slippery', {slippery:true}, {units:{mine:[{role:'subject', slot:0}, {role:'ally', slot:-1}], foes:[{role:'foe', slot:0}, {role:'foe2', slot:-1}]}, steps:['round', 'round', 'round'], note:'Every swing at a unit is a coin flip; so is every trigger.'}],
    ['glassStorm', {glassStorm:true}, {units:{mine:[{role:'subject', slot:0}, {role:'ally', slot:-1, def:{name:'Fennec', icon:'🦊', effects:{dry:true}}}], foes:[{role:'foe', slot:0}, {role:'foe2', slot:-1}]}, steps:['round', 'round'], note:'Glass buffets everyone; the wind rolls each round; the Dry Fennec sees through the sand.'}],
    ['hail', {hail:true}, {units:{mine:[{role:'subject', slot:0}, {role:'ally', slot:-1, def:{name:'Snow Hare', icon:'🐇', resist:['cold']}}], foes:[{role:'foe', slot:0}]}, steps:['round', 'round'], note:'The Snow Hare resists cold: half.'}],
    ['lavaSpout', {lavaSpout:true}, {steps:['round', 'round', 'round'], note:'Three rounds, three bursts in random columns.'}],
    ['leylines1', {leylines1:true, phase:'day'}, {units:FXL_PHASE_UNITS, note:'By day the Sun Lark\'s Diurnal 2/2 is +4/+4.'}],
    ['leylines2', {leylines2:true}, {steps:['round', 'round'], note:'Watch the Lumber.'}],
    ['leylines3', {leylines3:true}, {units:{mine:[{role:'subject', slot:0}, {role:'ally', slot:-1, def:{name:'Doubting Badger', icon:'🦡', effects:{atheist:true}}}], foes:[{role:'foe', slot:0}]}, steps:['round', 'round'], note:'Every unit and bramble burns for 3; the Atheist badger doesn\'t.'}],
    ['haunted', {haunted:true}, {units:{mine:[{role:'subject', slot:0}, {role:'ally', slot:-1, def:{name:'Wisp', icon:'👻', effects:{ghost:true}}}], foes:[{role:'foe', slot:0}, {role:'foe2', slot:-1}]}, steps:['round', 'round'], note:'A unit on each side is Frightened and skips its attack; the Ghost is never scared.'}],
    ['sulphurFumes', {sulphurFumes:true}, {units:{mine:[{role:'subject', slot:0}, {role:'ally', slot:-1, def:{name:'Gecko', icon:'🦎', effects:{dry:true}}}], foes:[{role:'foe', slot:0}, {role:'foe2', slot:-1, def:{name:'Crow', icon:'🐦‍⬛', effects:{flying:true}}}]}, steps:['round', 'round'], note:'The Specimen chokes (−1 Attack); the Dry gecko and the flying Crow breathe easy.'}],
    ['ashRain', {ashRain:true, phase:'day'}, {units:FXL_PHASE_UNITS, steps:['round', 'round'], note:'Watch both brambles lose 1 a round; the Sun Lark\'s Diurnal 2/2 is halved to 1/1.'}],
    ['ashy', {ashy:true}, {units:FXL_FLYER_UNITS, steps:['round', 'round'], note:'The Hawk and the Crow get no Flying dodge, and 1 swing in 5 is lost in the ash.'}],
    ['arrowSlits', {arrowSlits:true}, {steps:['round', 'round', 'round'], note:'The enemy bramble shoots one of your units for 2 each round.'}],
    ['psychicDampener', {psychicDampener:true}, {units:{mine:[{role:'subject', slot:0, def:{name:'Mind Eel', icon:'🧠', effects:{psychic:3, confuse:{chance:100, duration:1}}}}], foes:[{role:'foe', slot:0}]}, steps:['round'], note:"The Mind Eel's Psychic 3 lands for 1, and its sure 1-round Confuse fizzles."}],
    ['awash', {awash:true}, {units:{mine:[{role:'subject', slot:0}, {role:'ally', slot:-2}], foes:[{role:'foe', slot:0}, {role:'foe2', slot:1}]}, steps:['round', 'round', 'round'], note:'Each round one unit rides a Wave 1–3 columns; crashing into a unit hurts both for that many.'}],
    ['fogOfWar', {fogOfWar:true}, {units:{mine:[{role:'subject', slot:0}, {role:'ally', slot:-1, def:{name:'Mole', icon:'🐀', effects:{darksight:true}}}], foes:[{role:'foe', slot:0}, {role:'foe2', slot:3}]}, note:TX('ui.fxl-fog-note')}],
    ['quietContemplation', {quietContemplation:true}, {units:{mine:[{role:'subject', slot:0, def:{name:'Alley Cat', icon:'🐈', effects:{twinStrike:true}}}, {role:'ally', slot:-1, def:{name:'Swift Fox', icon:'🦊', effects:{fastForward:2}}}], foes:[{role:'foe', slot:0}, {role:'foe2', slot:-1}]}, steps:['round', 'round']}],
    ['quicksand', {quicksand:true}, {units:{mine:[{role:'subject', slot:0, def:{name:'Sand Mouse', icon:'🐁', attack:0, health:1}}, {role:'ally', slot:-1, def:{name:'Hawk', icon:'🦅', attack:0, health:1, effects:{flying:true}}}], foes:[{role:'foe', slot:0, def:{name:'Dune Beetle', icon:'🪲', attack:0, health:1}}]}, steps:['round', 'round'], note:TX('ui.fxx-quicksand')}],
  ].map(([k, rules, o])=> Object.assign({key:k, icon:FIELD2[k].icon, name:FIELD2[k].name, text:()=> FIELD2[k].text, rules}, o)),
  {key:'tideSpout', icon:'⛲', name:'Tide-spout', text:()=> TIDESPOUT_TEXT, rules:{tideSpout:true}, units:FXL_TIDE_UNITS},
  {key:'windy', icon:'🌬️', name:'Windy', text:()=> WIND_TEXT.windy, rules:{wind:'windy'}, units:FXL_FLYER_UNITS, steps:['round', 'round', 'round'], note:'Three rounds: each one rolls its own wind (at your back, in your face or calm).'},
  {key:'gale', icon:'🌪️', name:'Gale', text:()=> WIND_TEXT.gale, rules:{wind:'gale'}, units:FXL_FLYER_UNITS, steps:['round', 'round'], note:'Two rounds, each with strong wind blowing a random way.'},
  {key:'dark', icon:'🌘', name:'Darkness', text:()=> DARK_LEVEL_TEXT.dark, rules:{dark:'dark'}, units:FXL_DARK_UNITS},
  {key:'pitch', icon:'🌑', name:'Pitch Black', text:()=> DARK_LEVEL_TEXT.pitch, rules:{dark:'pitch'}, units:FXL_DARK_UNITS},
  {key:'absolute', icon:'⚫', name:'Absolute darkness', text:()=> DARK_LEVEL_TEXT.absolute, rules:{dark:'absolute'}, units:FXL_DARK_UNITS},
  {key:'lavaTide', icon:'🌋', name:'Volcano: Lava Tide', text:()=> VOLCANO_HAZARDS[0].text() + ' Forced to 100% here.', rules:{volcano:'verylow', lavaTideChance:100, petrifyChance:0, eruptionChance:0}},
  {key:'petrify', icon:'🪨', name:'Volcano: Petrification', text:()=> VOLCANO_HAZARDS[1].text() + ' Forced to 100% here.', rules:{volcano:'verylow', lavaTideChance:0, petrifyChance:100, eruptionChance:0}, steps:['round', 'round'], note:'Two rounds: the stone sets at the start of round 2, then you see it fight.'},
  {key:'eruptionChance', icon:'🌋', name:'Volcano: Eruption', text:()=> VOLCANO_HAZARDS[2].text({}) + ' Forced to 100% here.', rules:{volcano:'verylow', lavaTideChance:0, petrifyChance:0, eruptionChance:100}},
  {key:'eruption', icon:'🔥', name:SCORCHED_NAME, text:()=> scorchedGroundText(1), rules:{eruption:1}},
  {key:'wildfire', icon:'🔥', name:TX('ui.fx-name-wildfire'), text:()=> TX('ui.fx-wildfire'), rules:{wildfire:true}, steps:['round', 'round']},
  {key:'bossSurge', icon:'💢', name:'Boss surge', text:()=> "Their boss surges when it's cast.", unsupported:'It needs a real boss fight (a boss card cast by the enemy) and can\'t be staged with stand-ins.'},
  {key:'enemyOre', icon:'⛏️', name:'Deep mines', text:()=> 'Their side digs the Stone and Metal it needs.', unsupported:'It only changes the enemy\'s resources, so there is nothing to see on the field.'},
];
const FXL_FOES3 = [{role:'foe', slot:0}, {role:'foe2', slot:-1}, {role:'foe3', slot:1}];
const FXL_SKILL_SETUPS = {
  fork: {foes:FXL_FOES3, note:'Three dummies side by side: one swing strikes the two either side (never the one in front with a side). Kill one and it strikes the one in front alone.'},
  trident: {foes:FXL_FOES3, note:'Three dummies side by side: one swing, full Attack on the one in front, half on the two beside it.'},
  pitchfork: {foes:[{role:'foe', slot:0}, {role:'foe2', slot:-1}, {role:'foe3', slot:1}, {role:'foe2', slot:-2}, {role:'foe3', slot:2}], note:'Five dummies: one swing along 4 columns, aimed left or right at random, half Attack on each.'},
  crabClaws: {foes:FXL_FOES3, steps:['round', 'round'], note:'Dummies either side of the one in front: each round it pinches left or right at random (never the one in front; with nobody beside it, the bramble).'},
  iceArrow: {steps:['round', 'round'], note:'Two rounds of icy arrows (each landed one freezes the dummy).'}  ,
  twinShot: {foes:FXL_FOES3, note:'Three dummies: two arrows, at two different ones.'},
  volley: {foes:FXL_FOES3, steps:['round', 'round', 'round'], note:'Three dummies, three rounds: a volley on the 1st and 3rd.'},
  poisonBolt: {steps:['round', 'round'], note:'Two rounds, so the Poison ticks.'},
  iceBolt: {steps:['round', 'round'], note:'Two rounds of ice bolts (each landed one freezes the dummy).'}  ,
  chilli: {steps:[{spawn:'subject'}, 'round', 'round'], note:'It arrives Ready and eats its chilli; two rounds, so you see its fire attacks and the heat sting.'},
  sweep: {foes:FXL_FOES3, note:'Enemies on both sides of the one in front, so the cleave lands.'},
  swarm: {mine:[{role:'subject', slot:0}, {role:'ally', slot:-1}, {role:'ally2', slot:1}], note:'Two allies of the same type stand with it.'},
  pack: {mine:[{role:'subject', slot:0}, {role:'ally', slot:-1, def:{effects:{pack:2}}}, {role:'ally2', slot:1, def:{effects:{pack:2}}}], note:'Two Pack allies of the same type side by side.'},
  packLeader: {mine:[{role:'subject', slot:0}, {role:'ally', slot:-2, def:{effects:{pack:2}}}, {role:'ally2', slot:2, def:{effects:{pack:2}}}], note:'Two Pack allies of its type, standing apart.'},
  hiveMind: {mine:[{role:'subject', slot:0}, {role:'ally', slot:-1, def:{effects:{swarm:true}}}], steps:[{kill:'subject'}], note:'A Swarm ally beside it; the Specimen is killed.'},
  venomous: {foeFx:{armor:6}, note:'The dummy in front has Armor 6: the hit does nothing, the venom still gets in.'},
  toxin: {steps:['round', 'round', 'round'], note:'Three rounds: the Toxin stacks, and it never wears off.'},
  weaken: {steps:['round', 'round'], note:'Two rounds: the dummy loses 1 Attack each time it is hit.'},
  wilting: {steps:['round', 'round'], note:'The dummy in front hits it: it loses Attack each time.'},
  bulldoze: {mine:[{role:'subject', slot:2}], foes:[{role:'foe', slot:2}, {role:'foe2', slot:1}, {role:'foe3', slot:0}], note:'From the flank its swing ploughs on: the dummy in front and every unit on the way to the centre take the hit.'},
  tangle: {steps:['round', 'round'], note:'Its hit Binds the dummy: next round the dummy can\'t attack.'},
  strangle: {steps:['round', 'round'], note:'Its hit Binds the dummy; next round the vines squeeze it.'},
  invincible: {withhold:'subject', steps:[{spawn:'subject'}, 'round', 'round'], note:'It arrives Invincible: the first round\'s hits do nothing.'},
  invisible: {withhold:'subject', wait:{subject:2}, steps:[{spawn:'subject'}, 'round', 'round'], note:'It arrives on Wait 2, Invisible: the dummies can\'t find it.'},
  sonar: {rules:{dark:'pitch', phase:'off'}, steps:['round', 'round'], note:'Pitch Black: everyone else misses 1 in 2; Sonar doesn\'t.'},
  spitfire: {foes:FXL_FOES3, steps:['round', 'round'], note:'Three dummies: it spits fire at a random one each round.'},
  slashBurn: {foes:[{role:'foe', slot:0}, {role:'foe2', slot:1}, {role:'foe3', slot:0}], withhold:'foe3', status:{foe:{hp:1}}, steps:['round', {spawn:'foe3'}], note:'Its kill sets the slot burning; then a new enemy is played there.'},
  trap: {foes:[{role:'foe2', slot:1}, {role:'foe', slot:0}], withhold:['subject', 'foe'], steps:[{spawn:'subject'}, {spawn:'foe'}], note:'It arrives facing an empty slot and sets a trap; then an enemy is played there.'},
  amore: {mine:[{role:'subject', slot:0}, {role:'ally', slot:-1, def:{effects:{amore:true}}}], withhold:'subject', steps:[{spawn:'subject'}, {kill:'ally'}], note:'The Sparring Partner beside it (same Type) has Amore: they pair as the Specimen arrives, then the partner dies and the heart turns brown.'},
  ambush: {withhold:'foe', steps:[{spawn:'foe'}, 'round'], note:'The slot facing it is empty; then an enemy is played there and it strikes as the card arrives.'},
  expose: {steps:['round', 'round'], note:'Round 1 its hit puts the counters on the dummy; round 2 each hit on the dummy is a crit and takes one off.'},
  penance: {withhold:'subject', steps:[{spawn:'subject'}], note:'It arrives and pays: your own bramble loses the Health.'},
  bloodTithe: {withhold:'subject', steps:[{spawn:'subject'}], note:'It arrives and pays: the Sparring Partner beside it (the only ally) takes the damage.'},
  predator: {foeDef:{attack:1}, note:'The dummy in front has less Attack: the Predator hits it harder.'},
  prey: {foeFx:{predator:1}, steps:['round', 'round', 'round'], note:'The dummies are Predators: it dodges half of their attacks.'},
  nova: {status:{subject:{hp:1}}, steps:['round'], note:'It falls to the first hit and bursts.'},
  revenge: {status:{subject:{hp:1}}, steps:['round'], note:'It falls to the first hit and strikes back once.'},
  crystallise: {status:{subject:{hp:1}}, steps:['round', 'round'], note:'It falls to the first hit and leaves a crystal in its slot.'},
  cure: {status:{ally:{poison:4}}, steps:['round'], note:'The ally beside it is Envenomed.'},
  mountainClimber: {rules:{field:'heatwave', heatLevel:3}, steps:['round', 'round'], note:'Scorching: the heat burns every unit but the climber.'},
  atheist: {rules:{leylines3:true}, steps:['round', 'round'], note:'Leylines III: every unit burns for 3 a round, but not the Atheist.'},
  taunt: {mine:[{role:'subject', slot:1}, {role:'ally', slot:-1}], foes:[{role:'foe', slot:0}], steps:['round'], note:'The dummy faces an empty column; the Taunt beside it pulls the swing.'},
  molting: {steps:['round', 'round', 'round'], note:'Round 2: it molts (+N/+N, +1 Wait); round 3 it sits out while the shell hardens.'},
  bludgeon: {foeFx:{thorns:1, armor:1, flying:true}, steps:['round', 'round'], note:'The dummy has Armor, Thorns and Flying: each hit takes 1 Attack and breaks one of them.'},
  bloodlust: {foes:[{role:'foe', slot:0}, {role:'foe2', slot:1, def:{name:'Lurker', icon:'👀', effects:{ambush:3}}}], status:{foe:{hp:1}}, steps:['round', 'round'], note:'It kills the dummy in front, leaps to face the Lurker, and the Lurker\'s Ambush strikes it as it lands.'},
  reflect: {foes:[{role:'foe', slot:0, def:{name:'Archer', icon:'🏹', effects:{arrow:3}}}, {role:'foe2', slot:1}], steps:['round', 'round'], note:'The Archer shoots it; the arrow bounces off and hits a random enemy unit.'},
  sentry: {foes:[{role:'foe', slot:1}], withhold:'foe', steps:[{spawn:'foe'}, 'round'], note:'An enemy is played into the slot beside the one facing it: the Sentry attacks it.'},
  web: {foeFx:{evasive:true}, steps:['round', 'round', 'round'], note:'The dummies are Evasive; once Webbed they can\'t dodge.'},
  carrion: {status:{subject:{hp:1}, foe:{hp:1}}, steps:['round'], note:'It starts hurt; the dummy in front falls and it feeds.'},
  hoard: {lumber:8, note:'You hold 8 Lumber: +8/+8 at Hoard 1 (ENG36: +N/+N a Lumber).'},
  venomMaster: {mine:[{role:'subject', slot:0}, {role:'ally', slot:-1, def:{name:'Adder', icon:'🐍', effects:{poison:1}}}], foes:[{role:'foe', slot:0}, {role:'foe2', slot:-1}], steps:['round', 'round'], note:'The Adder beside it poisons for 1; with Venom Master it adds more.'},
  fletcher: {mine:[{role:'subject', slot:0}, {role:'ally', slot:-1, def:{name:'Archer', icon:'🏹', effects:{arrow:2}}}], foes:[{role:'foe', slot:0}, {role:'foe2', slot:-1}], steps:['round'], note:'The Archer beside it shoots for 2; with Fletcher its arrows hit harder.'},
  herbalist: {mine:[{role:'subject', slot:0}, {role:'ally', slot:-1, def:{name:'Mender', icon:'💚', effects:{regen:2}}}], status:{ally:{hp:1}}, steps:['round', 'round'], note:'The Mender beside it regenerates 2 a round; with Herbalist every heal is bigger.'},
  shatter: {status:{foe:{frozen:3}}, steps:['round'], note:'The dummy in front is Frozen: its hit shatters for more.'},
  rebuild: {hqHurt:12, steps:['round', 'round'], note:'Your bramble starts 12 Health down; each upkeep the Specimen is Ready it puts 2 back (planks and stones fly in, a green +2 on the HP bar).'},
  vanguard: {unsupported:'It acts on the opening hand and the first card you play, which a staged board can\'t show. See it in a real fight.'},
  reach: {foes:[{role:'foe', slot:0, def:{name:'Crow', icon:'🐦‍⬛', effects:{flying:true}}}, {role:'foe2', slot:1}], note:'It faces a Flyer.'},
  boomerang: {foes:[{role:'foe', slot:0, def:{name:'Crow', icon:'🐦‍⬛', effects:{flying:true}}}, {role:'foe2', slot:1, def:{name:'Crow', icon:'🐦‍⬛', effects:{flying:true}}}], note:'It faces Flyers.'},
  keenEye: {foes:[{role:'foe', slot:0, def:{name:'Veiled Moth', icon:'🦋', effects:{invisible:3}}}, {role:'foe2', slot:1}], note:'It faces an Invisible unit.'},
  nocturnal: {rules:{phase:'night'}, note:'Fought at night.'}, nightblind: {rules:{phase:'night'}, note:'Fought at night.'},
  moonborn: {rules:{phase:'night', field:'moon'}, note:'Fought at night under a Full Moon.'},
  diurnalGrant: {rules:{phase:'day'}, note:'Fought by day: it has the skills in its braces.'}, nocturnalGrant: {rules:{phase:'night'}, note:'Fought at night: it has the skills in its braces.'},
  fullMoon: {rules:{phase:'night', field:'moon'}, note:'A Full Moon rises over it: +3/+3 for the rest of the fight.'}, fullMoonGrant: {rules:{phase:'night', field:'moon'}, note:'A Full Moon rises over it: the skills in its braces for good.'},
  tideGrant: {startTide:true, steps:['round', 'round', 'round'], note:'The Tide is in: Flood, Ebb, Flood. Each facet in its turn.'},
  crepuscular: {rules:{phase:'cycle', phaseLen:1}, pre:3, note:'Four day/night steps pass silently first, so this round brings the Twilight.'},
  darksight: {rules:{dark:'pitch'}, note:'Fought in Pitch Black.'}, lantern: {rules:{dark:'pitch'}, note:'Fought in Pitch Black.'}, illuminate: {rules:{dark:'absolute'}, note:'Fought in Absolute darkness: with it on the board, its allies still land every swing.'},
  nursing: {status:{ally:{hp:4}}, steps:['round', 'round'], note:'The ally beside it starts badly hurt: every upkeep the nurse heals the weakest one.'},
  frostbite: {rules:{field:'frozen', frostCount:3}, note:'Fought on Frigid ground.'},
  restless: {foes:[{role:'foe', slot:2}, {role:'foe2', slot:3}], note:'No enemy in front of it, so it walks toward one.'},
  converge: {foes:[{role:'foe', slot:-2}, {role:'foe2', slot:2}], note:'The enemy row has gaps to close.'},
  guardian: {foes:[{role:'foe', slot:-1}, {role:'foe2', slot:1}], note:'The enemies stand in front of its allies.'},
  shieldCall: {foes:[{role:'foe', slot:-1}, {role:'foe2', slot:0}], note:'An enemy faces its ally.'},
  healing: {steps:['round', 'round'], note:'Two rounds, so there are wounds to mend.'},
  rage: {status:{subject:{hp:8}}, note:'The Specimen starts below half Health.'},
  siege: {foes:[{role:'foe', slot:1}, {role:'foe2', slot:2}], note:'Nothing stands in front of it, so it hits the bramble.'},
  pierce: {foeFx:{armor:2}, note:'The dummies wear Armor 2.'}, perforate: {foeFx:{armor:2}, note:'The dummies wear Armor 2.'}, puncture: {foeFx:{armor:2}, note:'The dummies wear Armor 2.'},
  momentum: {foeDef:{health:3, name:'Frail Dummy'}, steps:['round', 'round'], note:'The dummy in front has 3 Health, so it lands a killing blow.'},
  midas: {foeDef:{health:3, name:'Frail Dummy'}, note:'The dummy in front has 3 Health, so it lands a killing blow.'},
  overwhelm: {foeDef:{health:2, name:'Frail Dummy'}, note:'The dummy in front has 2 Health, so the rest of the blow carries on.'},
  berserk: {steps:[{kill:'ally'}, 'round'], note:'The Sparring Partner is killed first.'},
  retribution: {steps:[{kill:'ally'}], note:'The Sparring Partner is killed.'},
  frenzy: {status:{subject:{poison:2}}, note:'The Specimen starts Envenomed.'}, fester: {status:{subject:{poison:3}}, note:'The Specimen starts Envenomed.'},
  helmet: {foeFx:{arrow:2}, note:'The dummies shoot arrows.'},
  swipe: {foeLumber:3, note:'The enemy has 3 Lumber to lose.'},
  bloomWhen: {rules:{phase:'night'}, mine:[{role:'subject', slot:0}, {role:'ally', slot:-1, def:{name:'Swimmer', icon:'🏊', effects:{swimmer:true}}}], steps:['round', 'round'], startTide:true, note:'At night, with the Tide in.'},
  tide: {steps:['round', 'round'], startTide:true, note:'The Tide is in (2026-10-15: a Tide card no longer brings it).'}, swimmer: {steps:['round', 'round'], startTide:true, note:'The Tide is in, so the Swimmer gets its bonus.'},
  swimmerGrant: {helperFx:{swimmer:true}, steps:['round', 'round'], startTide:true, note:'The Specimen is a Swimmer, and the Tide is in.'},
  charge: {steps:['round', 'round'], note:'Two rounds, so the clock runs down.'},
  shade: {rules:{phase:'night'}, note:'Fought at night.'}, shadow: {rules:{phase:'night'}, note:'Fought at night.'},
  rainrunner: {rules:{field:'rain'}, rainy:true, note:'Fought in the rain.'},
  dry: {rules:{field:'heatwave'}, note:'Fought on a Scorching day.'},
  timber: {res:{lumber:3}, note:'You hold 3 Lumber.'}, rockSolid: {res:{stone:2}, note:'You hold 2 Stone.'}, ironWill: {res:{metal:1}, note:'You hold 1 Metal.'},
  worship: {mine:[{role:'subject', slot:0}, {role:'ally', slot:-1, def:{name:'Acolyte', icon:'🙏', effects:{prayer:3}}}], note:'An ally with Prayer 3 stands beside it (3 Prayer tokens a round from its first upkeep).'},
  snipe: {foes:[{role:'foe', slot:1}, {role:'foe2', slot:2}], note:'Nothing stands opposite it.'},
  backstab: {status:{foe:{blind:2}}, note:'The dummy in front is Blind: the Backstab lands.'},
  bloom: {steps:[{dmg:'ally', n:6}, 'round', 'round'], note:'The Sparring Partner is wounded first.'},
  bloomCopy: {rules:{phase:'day', wet:true}, steps:['round', 'round'], note:'Fought by day on a wet map (Wet & Sunny).'},
  festering: {status:{foe:{poison:3}}, steps:['round', 'round'], note:'The dummy in front starts Envenomed.'},
  rupture: {status:{subject:{bleed:3}}, note:'The Specimen starts Bleeding.'},
  kingSlayer: {foeDef:{archetypes:['King'], name:'Dummy King', icon:'👑'}, note:'The dummy in front is a King.'},
  shieldCall: {foeFx:{arrow:2}, note:'The dummies shoot arrows at your units.'},
  fencing: {foeFx:{evasive:true, swift:true}, steps:['round', 'round'], note:'The dummies are Evasive and Swift, and never dodge it.'},
  fireball: {foes:FXL_FOES3, note:'Three dummies side by side, so the blast is 3 wide.'},
  meteor: {foes:FXL_FOES3, steps:[{spawn:'subject'}, 'round', 'round'], note:'Three dummies side by side; two rounds, so the crater burns.'},
  banana: {status:{subject:{hp:9}}, steps:['round', 'round'], note:'The Specimen starts wounded, so it may eat; two rounds, so you see a throw too.'},
  bananarang: {status:{subject:{hp:9}}, foes:[{role:'foe', slot:0, def:{name:'Crow', icon:'🐦‍⬛', effects:{flying:true}}}, {role:'foe2', slot:1}], steps:['round', 'round'], note:'Wounded, facing a Flyer; the second round brings it home.'},
  durian: {steps:['round', 'round', 'round'], note:'Three rounds, so it gets the chance to eat.'},
  shield: {steps:[{spawn:'subject'}, 'round'], note:'It arrives Shielded, then the dummy in front hits it.'},
  electricity: {foes:FXL_FOES3, rules:{field:'rain'}, rainy:true, note:'In the rain (every unit has a Wet counter: +1 lightning damage) with dummies on both sides of the one in front.'},
  chainLightning: {foes:FXL_FOES3, note:'Three dummies side by side: the bolt jumps from the one in front to both of its neighbours.'},
  keenSense: {rules:{dark:'absolute'}, status:{subject:{blind:2}}, note:'Absolute darkness, and the Specimen starts Blind: it still hits the grounded dummy.'},
  psychic: {foeFx:{armor:3, ghost:true}, foes:[{role:'foe', slot:0}, {role:'foe2', slot:1}], note:'The dummies wear Armor 3 and are Ghosts: the psychic damage goes through anyway.'},
  esprit: {steps:[{spawn:'ally'}, 'round'], note:'A second Sparring Partner arrives, so Esprit grows the Specimen.'},
  prayer: {steps:[{spawn:'subject'}, 'round', 'round'], note:'It arrives (its light plays as it lands), then gains its Prayer tokens each upkeep.'},
  relic: {status:{subject:{hp:1}}, steps:['round', 'round'], note:'It falls to the first hit and leaves its Relic, a 1/1 with its plain keywords.'},
  smokeBomb: {steps:['round', 'round', 'round'], note:'Three rounds, so you see a bomb or two (1 in 2 a round), at an ally or an enemy.'},
};
