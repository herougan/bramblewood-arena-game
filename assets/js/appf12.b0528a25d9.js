
function icoParts(s){ s = String(s || ''); if(!ICO_SEG || s.length < 2) return [s]; const g = [...ICO_SEG.segment(s)].map(x=> x.segment);
  return g.length > 1 && g.every(x=> /\p{Extended_Pictographic}/u.test(x)) ? g : [s]; }
function transformCondName(k, tf){ return TRANSFORM_UNIT_COND_KEYS.includes(k) ? TX('ui.tfc-' + k, {n: Math.max(1, Math.round(Number(tf && tf.rounds) || 2))}) : (BLOOM_COND_NAMES[k] || k); }
function transformGainOfApp(tf){ const g = tf && tf.gain; return (g && typeof g === 'object' && Object.keys(g).length) ? g : ((tf && TRANSFORM_GAIN_APP[tf.name]) || {}); }
function phaseVals(v){ return Array.isArray(v) ? [Number(v[0])||0, Number(v[1])||0] : [v===true ? 1 : (Number(v)||0), 0]; }
function eng23CrepGet(e){ if(!e || e.crepuscularGrant) return undefined;
  const two = v=> Array.isArray(v) ? [Number(v[0])||0, Number(v[1])||0] : (v && typeof v === 'object') ? [Number(v.attack)||0, Number(v.health)||0] : [0, 0];
  if(e.crepuscularDay != null || e.crepuscularNight != null) return two(e.crepuscularDay).concat(two(e.crepuscularNight));
  if(e.crepuscular === true && !e.crepuscularHp) return [1, 0, 0, 1];
  if(e.crepuscular || e.crepuscularHp){ const a = e.crepuscular === true ? 1 : (Number(e.crepuscular)||0), h = Number(e.crepuscularHp)||0; return [a, h, a, h]; }
  return undefined; }
function giHunterText(v, e){ const h = giHunterParts(v, e); return GI_HUNTER_TX[h.vs](h.n); }
function topLevelTriggerOptions(cur){
  const familyKeys = new Set(TRIGGER_FAMILIES.flatMap(f=>f.subs.map(s=>s.key)));
  const standalone = TRIGGER_DEFS.filter(t=>!familyKeys.has(t.key) && (!t.retired || t.key === cur)).map(t=>({value:t.key, label:t.label, desc:t.desc}));
  const families = TRIGGER_FAMILIES.map(f=>({value:f.familyKey, label:f.label, desc:f.desc}));
  return [...standalone, ...families];
}
function thrNApp(k, e){ const v = e && e[k]; return (v === true || v == null || !(Number(v) > 0)) ? THR_APP[k].n : Math.round(Number(v)); }
function editionRootId(d){ return (d && d.hallOfFame && d.hallOfFame.baseId) || (d && d.id); }
function deckRankLabel(rank){ const rd = typeof RARITY_DEFS !== 'undefined' && RARITY_DEFS.find(r=> r.key === rank); return rd ? rd.label : rank; }
function cardFrameArch(d, kind){
  if(!d || (kind !== 'unit' && kind !== 'structure') || d.cardType === 'materia' || d.cardType === 'equipment') return null;
  let key = null; try{ key = cardArchetypeKey(d); }catch(e){}
  return key && CARD_ARCH_FRAMES[key] ? key : null;
}
function sknew2LogText(ev, nm){
  if(!ev || ev.type !== 'statusFx') return null;
  if(ev.kind === 'sweepWide') return {cls:'', text:TX('ui.sknew2-log-sweep', {name: nm(ev.attDefId)})};
  if(ev.kind === 'excavate') return {cls:'', text: ev.from === 'none' ? TX('ui.sknew2-log-excavate-none', {name: nm(ev.attDefId)}) : sknew2Mine(ev) ? TX('ui.sknew2-log-excavate', {name: nm(ev.attDefId), card: nm(ev.drewDefId)}) : TX('ui.sknew2-log-excavate-foe', {name: nm(ev.attDefId)})};
  return null; }
function skTextHas(k){ return typeof BW_TEXT !== 'undefined' && BW_TEXT[k] != null; }
function ui27Ungated(k){ return ui27UngatedSkills().has(k) || ui27OwnedWithSkill(k); }
function skillRevealState(){ try{ const s = JSON.parse(localStorage.getItem(SKILL_REVEAL_KEY) || '{}') || {}; return {maxMap: Number.isFinite(Number(s.maxMap)) && s.maxMap != null ? Number(s.maxMap) : -1, keys: Array.isArray(s.keys) ? s.keys.slice() : [], fresh: Array.isArray(s.fresh) ? s.fresh.slice() : []}; }catch(e){ return {maxMap:-1, keys:[], fresh:[]}; } }
function revealAfterMet(ra){ if(!ra) return true; if(typeof adminModeEnabled !== 'undefined' && adminModeEnabled) return true;
  try{
    if(ra.map && !(typeof conquestMapCleared === 'function' && conquestMapCleared(ra.map))) return false;
    if(ra.mapNum != null){ const n = Number(ra.mapNum); if(!(loadConquestProgress().completed||[]).some(id=>{ const mid = String(id).split(':')[0]; const em = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS.find(x=> x.id === mid) : null; if(em && em.endless && !em.sub) return false;   const k = mapNumberOf(mid); return k != null && k >= n; })) return false; }
  }catch(e){ return false; }
  return true; }
function cardName(id){ const d = getCardDefs()[id]; return d ? `${d.icon} ${d.name}` : id; }
function bwLoop(fn, ms, gate, idleMs){
  let id = 0, mode = 0, dead = false, last = 0;
  const ok = ()=>{ try{ return !gate || !!gate(); }catch(e){ return true; } };
  const run = ()=>{ try{ fn(); }catch(e){} };
  const set = m=>{ if(m === mode) return; if(id) clearInterval(id); id = 0; if(mode === 2) BW_SLEEP.delete(L); mode = m;
    if(m === 1) id = setInterval(()=>{ if(!ok()) set(2); else run(); }, ms);
    else if(m === 2){ last = Date.now(); BW_SLEEP.add(L); if(!bwSleepId) bwSleepId = setInterval(()=>{ if(!BW_SLEEP.size){ clearInterval(bwSleepId); bwSleepId = 0; return; } const t = Date.now(); Array.from(BW_SLEEP).forEach(x=> x.look(t)); }, 2000); }
    if(!BW_SLEEP.size && bwSleepId){ clearInterval(bwSleepId); bwSleepId = 0; } };
  const L = {wake(wasHidden){ if(dead) return; if(document.hidden) return set(0); const g = ok(); set(g ? 1 : 2); if(g && wasHidden) run(); },
    look(t){ if(mode !== 2 || t - last < (idleMs || 2000) - 50) return; last = t; if(ok()){ set(1); run(); } },
    stop(){ dead = true; set(0); } };
  BW_LOOPS.push(L); L.wake(false); return L;
}
function bwLoopWake(wasHidden){ BW_LOOPS.forEach(L=> L.wake(wasHidden)); }
function packTierOfMapNumber(n){ if(n == null || !(n >= 0)) return null; const p = PACK_SCHEDULE.find(x=> n >= x.from && n <= x.to); return p ? p.pack : PACK_SCHEDULE[PACK_SCHEDULE.length - 1].pack; }
function packIndex(){
  if(packIdxCache) return packIdxCache;
  try{ return packIndexBuild(); }catch(e){ return {first: {}, extra: {}}; }
}
function packIndexBuild(){
  const first = {}, extra = {}, all = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : [], byId = {}; all.forEach(m=> byId[m.id] = m);
  const tops = new Set(Object.keys(((typeof MAP_POOLS_BASE !== 'undefined' && MAP_POOLS_BASE) || {}).maps || {}).concat(Object.keys((typeof mapPoolEdits !== 'undefined' && mapPoolEdits) || {})));
  const note = (id, loc)=>{ const m = byId[loc]; if(packListSkipped(m)) return; const n = mapUnlockNumberOf(loc); if(n == null) return; if(!first[id] || n < first[id].n) first[id] = {n, loc}; };
  tops.forEach(top=>{ if(packListSkipped(byId[top])) return; const e = mpEntry(top);
    e.cards.forEach(id=> note(id, top)); e.special.forEach(id=> note(id, top)); Object.keys(e.submaps).forEach(s=> e.submaps[s].forEach(id=> note(id, s))); });
  const tiers = new Set([1, 2, 3, 4].concat(Object.keys(PACK_EXTRAS_BASE || {}).map(Number).filter(n=> n >= 1 && n <= 10)));
  try{ if(typeof getShopPacks === 'function') getShopPacks().forEach(p=>{ const n = +p.pool || 1; if(n >= 1 && n <= 10) tiers.add(n); }); }catch(e){}
  [...tiers].sort((a, b)=> a - b).forEach(t=> packExtrasList(t).forEach(id=>{ if(!extra[id]) extra[id] = t; }));
  return (packIdxCache = {first, extra});
}
function rw3AllIds(){ return [...new Set(rw3Keys().flatMap(rw3List))]; }
function packTierCardIds(t, defs){ defs = defs || getCardDefs(); return Object.keys(defs).filter(id=> basicPackTierOf(defs[id]) === t); }
function skirmishCode(mapId, nodeKey){
  const all = typeof CONQUEST_MAPS!=='undefined' ? CONQUEST_MAPS : [], m = all.find(x=> x.id===mapId); if(!m) return '';
  const n = mapNumberOf(mapId); if(n===null) return '';
  const node = m.nodes.find(x=> x.key===nodeKey); if(!node) return '';
  if(node.code) return node.code;
  if(node.kind==='tutorial') return `T-${Math.max(1, node.stage||1)}`;
  if(node.kind==='raidboss') return `${n}-R`;
  const fights = m.nodes.filter(x=> x.kind!=='tutorial' && x.kind!=='raidboss');
  const k = fights.indexOf(node) + 1;
  if(m.sub){ const sibs = all.filter(x=> x.sub && x.parent === m.parent); return `${n}-${String.fromCharCode(65 + Math.max(0, sibs.indexOf(m)))}-${k}`; }
  return `${n}-${k}`;
}
function nowIso(){ return new Date().toISOString(); }
function cloudCardData0(r){ return keepNewBaselineFields(r && r.id, dropCataphractOnReady(r && r.id, cloudCardData00(r))); }
function setMusicLevel(key, v){ try{ localStorage.setItem(key, String(Math.max(0, Math.min(1, v)))); }catch(e){} }
function battleMusicVolume(){ return musicLevel(BATTLE_MUSIC_KEY, 0.6); }
function pl2ResultsPhase(){ try{ const m = typeof matchState !== 'undefined' ? matchState : null, tab = typeof currentTab !== 'undefined' ? currentTab : null;
  const w = document.getElementById('appWrap'); return !!(m && m.over && tab === 'play' && w && w.classList.contains('in-match') && m.mode !== 'sandbox' && !m.testKit); }catch(e){ return false; } }
function eng27FortOf(side){ const m = matchState; if(!m || (side !== 'A' && side !== 'B')) return null; if(m.eng27Fort && m.eng27Fort[side] !== undefined) return m.eng27Fort[side]; const pl = m.players && m.players[side === 'A' ? 1 : 2]; return (pl && pl.eng27Fort) || null; }
function cardPopTextHTML(d){
  let lines = []; try{ lines = describeEffects(d, null, {terse:true}); }catch(e){}
  return `<div class="cp-text">${lines.length ? abilityListHTML(lines) : ''}${d.flavor ? `<div class="flavor">${d.flavor}</div>` : ''}</div>`;
}
function cardSeriesLabel(k){ return k === 'factions' ? TX('ui.packs4c-factions') : /^series\d+$/.test(k) ? TX('ui.packs4c-series-n', {n: k.slice(6)}) : ''; }
function advancementKey(d){
  const src = packViewSourceOf(d) || {}  , pad = n=> String(Math.max(0, Math.min(9999, n|0))).padStart(4, '0');
  if(src.kind==='base') return '0';
  if(src.kind==='map'){ const m = CONQUEST_MAPS.find(x=> x.id===src.id), num = mapNumberOf(src.id) ?? 999; const ni = m ? m.nodes.findIndex(n=> n.key===src.node) : 999;
    return '1' + pad(num) + (m && m.sub ? '1' : '0') + pad(ni < 0 ? 999 : ni); }
  if(src.kind==='pack'){ const t = Number(src.tier) || 1; return (t === 99 ? '3' : '2') + pad(t); }
  if(src.kind==='event') return '4' + String(src.name || src.theme || '').toLowerCase();
  return '9';
}
function codexPageTurn(dir){
  if(!fxAtLeast('low') || fxLevel()==='low') return;
  if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const body = document.getElementById('codexBody'); if(!body) return;
  body.classList.remove('page-turn-fwd', 'page-turn-back'); void body.offsetWidth;
  body.classList.add('page-turn-' + dir);
  try{ SoundKit.pageTurn && SoundKit.pageTurn(); }catch(e){}
  setTimeout(()=> body.classList.remove('page-turn-' + dir), 560);
}
function renderCodex(){
  syncTextFilterPage();
  if(codexSubTab !== 'skills') cxSideClose(true);
  try{ if(phylaUnlocked() && !adminModeEnabled) setTimeout(()=>{ try{ playDialogue('unlock_phyla', {once:true}); }catch(e){} }, 600); }catch(e){}
  try{ if(!loadDialogueFlags()[RARITY_LESSON_FLAG]) setTimeout(()=>{ try{ maybeRarityLesson(); }catch(e){} }, 900); }catch(e){}
  if((codexSubTab==='deleted' || codexSubTab==='txns' || codexSubTab==='reference') && !adminModeEnabled){ codexSubTab = 'browse'; }
  if(codexSubTab==='forge' && !tabOpen('forge')) codexSubTab = 'browse';
  const root = document.getElementById('view-codex');
  root.classList.toggle('is-forge', codexSubTab === 'forge');
  root.innerHTML = codexShell();
  try{ refreshPageBar('codex'); }catch(e){}
  root.querySelectorAll('[data-codextab]').forEach(b=> b.addEventListener('click', ()=>{
    const order = [...root.querySelectorAll('[data-codextab]')].map(x=> x.getAttribute('data-codextab'));
    const next = b.getAttribute('data-codextab'), dir = order.indexOf(next) >= order.indexOf(codexSubTab) ? 'fwd' : 'back';
    if(next === codexSubTab) return;
    codexSubTab = next; renderCodex(); codexPageTurn(dir);
  }));
  const toDeckBtn = document.getElementById('codexToDeckBtn');
  if(toDeckBtn) toDeckBtn.addEventListener('click', ()=> switchTab('deck'));
  codexTurnFn = null; codexAlbumState = null;
  { const sc = document.getElementById('codexScore'); if(sc && codexSubTab === 'browse') setTimeout(()=>{ try{ if(!sc.isConnected) return; sc.innerHTML = collectionScoreBarHTML(); wireCollectionScoreBar(sc); }catch(e){} }, 60); }
  const body = document.getElementById('codexBody');
  body.classList.remove('nav2-railed');
  if(codexSubTab==='brambles'){ body.innerHTML = bramblesTabHTML(); wireCardTileFlourish(body); wireBramblesTab(body); return; }
  if(codexSubTab==='forge' && !tabOpen('forge')) codexSubTab = 'browse';
  if(codexSubTab==='forge'){ body.innerHTML = '<div id="view-forge"></div>'; renderForge(); return; }
  try{ if(Ambience.current()==='forge') Ambience.stop(); forgeEnteredAt = 0; }catch(e){}
  if(codexSubTab==='skills' && !tabOpen('skillcodex')) codexSubTab = 'browse';
  if(codexSubTab==='maps' && !tabOpen('mapcodex')) codexSubTab = 'browse';
  if(codexSubTab==='skills'){ renderSkillBook(body); return; }
  if(codexSubTab==='maps'){ body.innerHTML = mapCodexHTML(); wireMapCodex(body); storyTwoShelf(body);   return; }
  if(codexSubTab==='reference'){ body.innerHTML = referenceHTML(); return; }
  if(codexSubTab==='puzzles'){ pzCall('pzCodex', body).then(()=>{ if(codexSubTab === 'puzzles' && !body.firstChild) body.innerHTML = `<p class="panel-sub">${escapeHtml(TX('ui.pz-offline'))}</p>`; }); return; }
  if(codexSubTab==='halloffame'){
    body.innerHTML = hallOfFameTabHTML();
    body.querySelectorAll('.hof-tile .card-tile').forEach(t=> t.addEventListener('click', ()=> openCardDetail(t.getAttribute('data-defid'), {generic:true})));
    return;
  }
  if(codexSubTab==='deleted' && adminModeEnabled){ renderDeletedTab(body); return; }
  if(codexSubTab==='txns' && adminModeEnabled){ renderTxnsTab(body); return; }
  const defs = getCardDefs();
  const archetypes = [...new Set(Object.values(defs).flatMap(d=>archetypesOf(d)))].sort();
  body.classList.add('nav2-railed');
  body.innerHTML = `<div class="nav2-rail">${''  }
    ${iconBarHTML({primary: codexLadderHTML(defs), search: {open: !!codexFilter.q, html: `<input data-text-filter autocomplete="off" id="cxSearch" type="text" aria-label="${escapeAttr(TX('ui.uiux1b-search'))}" placeholder="Search card name…" value="${escapeAttr(codexFilter.q)}">`}, sort: true, filters: {count: codexFilterCount(), id: 'cxFiltersToggle'}, overflow: true})  }
    <div class="codex-toolbar cx-holder" id="codexToolbar" hidden>
      <select id="cxArch" aria-label="${escapeAttr(TX('ui.tx-type'))}">${txTypeOptionsHTML(defs, codexFilter.archetype)  }</select>
      <select id="cxAnimal" aria-label="${escapeAttr(TX('ui.codex-animal-filter'))}"><option value="">🐾 ${escapeHtml(TX('ui.codex-all-animals'))}</option>${codexAnimalOptionsHTML(defs)}</select>${''  }
      ${phylaUnlocked() ? `<select id="cxPhylum" aria-label="${escapeAttr(TX('ui.tx-phylum'))}"><option value="">🧬 ${escapeHtml(TX('ui.tx-all-phyla'))}</option>${[...new Set(Object.values(SPECIES_PHYLUM))].sort().map(ph=> `<option value="${ph}" ${codexFilter.phylum===ph?'selected':''}>${PHYLUM_ICON[ph]||'🧬'} ${ph}</option>`).join('')}</select>` : ''}
      <select id="cxRarity" aria-label="${escapeAttr(TX('ui.codex-all-rarities'))}"><option value="">${escapeHtml(TX('ui.codex-all-rarities'))}</option>${(()=>{ const have = new Set(Object.values(defs).map(d=> d.rarity || 'common')); return RARITY_DEFS.filter(r=> have.has(r.key)).map(r=> `<option value="${r.key}" ${codexFilter.rarity===r.key?'selected':''}>${escapeHtml(r.label)}</option>`).join(''); })()}</select>${''  }
      <select id="cxSeries" aria-label="${escapeAttr(TX('ui.packs4c-series'))}" title="${escapeAttr(TX('ui.packs4c-series-tip'))}">${[['', TX('ui.packs4c-all-series')], ['series0', TX('ui.packs4c-series-0')], ['factions', TX('ui.packs4c-factions')]].map(([k, l])=> `<option value="${k}" ${(codexFilter.series||'')===k?'selected':''}>${escapeHtml(l)}</option>`).join('')}</select>${''  }
      <select id="cxSub" aria-label="${escapeAttr(TX('ui.subfac-filter'))}" title="${escapeAttr(TX('ui.subfac-filter-tip'))}">${[['', TX('ui.subfac-all')]].concat(Object.keys(SUBFACTIONS).map(k=> [k, SUBFACTIONS[k].icon + ' ' + SUBFACTIONS[k].name()])).map(([k, l])=> `<option value="${k}" ${(codexFilter.sub||'')===k?'selected':''}>${escapeHtml(l)}</option>`).join('')}</select>${''  }
      <button type="button" class="btn small cx-skill-btn" id="cxSkillBtn" aria-expanded="false" aria-controls="cxSkillPanel">✨ ${escapeHtml(TX('ui.codex-skill-filter'))}<b class="cx-fcount" ${codexSkillsChosen().length ? '' : 'hidden'}>${codexSkillsChosen().length}</b></button>
      <div class="cx-skill-panel" id="cxSkillPanel" hidden></div>${''  }
      <select id="cxMechLine" title="Archetype (resource line) filter"><option value="">All archetypes</option>${Object.entries(MECH_LINE_LABEL).filter(([k])=>k!=='none').map(([k,label])=>`<option value="${k}" ${codexFilter.mechLine===k?'selected':''}>${label}</option>`).join('')}</select>
      <select id="cxSort" aria-label="${escapeAttr(TX('ui.tx-sort'))}">${cfSortOptionsHTML(codexFilter.sort, (phylaUnlocked() ? [['phylum', ()=> TX('ui.tx-sort-phylum')]] : []).concat([['advance', ()=> TX('ui.tx-sort-advance')]]))  }</select>
      <button type="button" class="btn small" id="cxSortDir">${escapeHtml(cfDirLabel(codexFilter.dir))}</button>
      ${codexSeparateAllowed() ? `<button type="button" class="btn small ${codexGrouped() ? 'primary' : ''}" id="cxSeparate" aria-pressed="${codexGrouped()}" title="Split the Codex by where cards come from">${codexGrouped() ? '🗂️ Separated' : '🗂️ All together'}</button>` : ''}
      <select id="cxGroupBy" title="Split the Codex by where cards come from" ${adminModeEnabled && codexGrouped() ? '' : 'hidden'}>
        <option value="advance" ${(codexFilter.groupBy||'advance')==='advance'?'selected':''}>View by: Advancement</option>
        <option value="tiers" ${codexFilter.groupBy==='tiers'?'selected':''}>View by: Tiers</option>
        <option value="skirmish" ${codexFilter.groupBy==='skirmish'?'selected':''}>View by: Skirmishes</option>
        <option value="pack" ${codexFilter.groupBy==='pack'?'selected':''}>View by: Card packs</option>
        <option value="event" ${codexFilter.groupBy==='event'?'selected':''}>View by: Events</option>
        ${adminModeEnabled ? `<option value="unassigned" ${codexFilter.groupBy==='unassigned'?'selected':''}>View by: Unassigned</option>` : ''}
      </select>
      ${adminModeEnabled ? `<label class="cx-test-toggle u4-switch ${codexShowUnseen ? 'is-on' : ''}" title="Admin: also show cards this account hasn't seen yet"><input type="checkbox" role="switch" id="cxShowUnseen" ${codexShowUnseen ? 'checked' : ''}> 👁 Show unseen</label>` : ''}
      <label class="cx-test-toggle u4-switch ${codexFlatById ? 'is-on' : ''}" title="One list of every card, by card number, 40 a page (no sections)"><input type="checkbox" role="switch" id="cxFlatById" ${codexFlatById ? 'checked' : ''}> 🔢 All by ID</label>
      <select id="cxViewMode" title="Grid display density">
        <option value="album" ${codexViewMode==='album'?'selected':''}>${escapeHtml(TX('ui.codex-view-album'))}</option>
        <option value="compressed" ${codexViewMode==='compressed'?'selected':''}>View: Compressed</option>
        <option value="full" ${codexViewMode==='full'?'selected':''}>View: Full Art</option>
      </select>
      ${devModeEnabled ? `<label class="cx-test-toggle u4-switch ${codexFilter.showTest ? 'is-on' : ''}" title="Show only test cards. They are hidden from the Codex by default."><input type="checkbox" role="switch" id="cxShowTest" ${codexFilter.showTest?'checked':''}> 🧪 Test cards</label>` : ''}
    </div>
    <div class="cx-holder" id="cxKindHolder" hidden>${codexKindRowHTML()  }</div></div>
    <div class="cx-skill-active" id="cxSkillActive" hidden></div>
    <span id="codexResultCount"></span>
    <div class="${codexViewMode==='album' ? 'al-host' : 'grid-view'} ${codexViewMode==='full'?'full-art':''}" id="codexGrid"></div>
    ${(codexStatsDefs = defs, codexStatsHTML(defs))}`;
  { let t = null; document.getElementById('cxSearch').addEventListener('input', e=>{ codexFilter.q = e.target.value; clearTimeout(t); t = setTimeout(renderCodexGrid, 120); }); }
  { const sep = document.getElementById('cxSeparate'); if(sep) sep.onclick = ()=>{ codexSeparate = !codexGrouped(); try{ localStorage.setItem('bramblewood_codex_separate', codexSeparate ? '1' : '0'); }catch(e){} sep.classList.toggle('primary', codexSeparate); sep.setAttribute('aria-pressed', codexSeparate); sep.textContent = codexSeparate ? '🗂️ Separated' : '🗂️ All together'; const gb = document.getElementById('cxGroupBy'); if(gb) gb.hidden = !(adminModeEnabled && codexSeparate); renderCodexGrid(); }; }
  wireCodexIconBar(body);
  document.getElementById('cxGroupBy').addEventListener('change', e=>{ codexFilter.groupBy = e.target.value; renderCodexGrid(); });
  { const su = document.getElementById('cxShowUnseen'); if(su) su.addEventListener('change', ()=>{ codexShowUnseen = su.checked; renderCodexGrid(); }); }
  { const fb = document.getElementById('cxFlatById'); if(fb) fb.addEventListener('change', ()=>{ codexFlatById = fb.checked; try{ localStorage.setItem('bramblewood_codex_flat_v1', codexFlatById ? '1' : '0'); }catch(e){} codexPage = 0; renderCodexGrid(); }); }
  u4WireToggles(document.getElementById('codexToolbar'));
  document.getElementById('cxArch').addEventListener('change', e=>{ codexFilter.archetype = e.target.value; renderCodexGrid(); });
  document.getElementById('cxMechLine').addEventListener('change', e=>{ codexFilter.mechLine = e.target.value; renderCodexGrid(); });
  { const ph = document.getElementById('cxPhylum'); if(ph) ph.addEventListener('change', e=>{ codexFilter.phylum = e.target.value; renderCodexGrid(); }); }
  { const an = document.getElementById('cxAnimal'); if(an) an.addEventListener('change', e=>{ codexFilter.animal = e.target.value; renderCodexGrid(); }); }
  document.getElementById('cxSort').addEventListener('change', e=>{ codexFilter.sort = e.target.value; renderCodexGrid(); });
  document.getElementById('cxSortDir').addEventListener('click', (e)=>{
    codexFilter.dir = codexFilter.dir==='desc'?'asc':'desc';
    e.currentTarget.textContent = cfDirLabel(codexFilter.dir);
    renderCodexGrid();
  });
  document.getElementById('cxViewMode').addEventListener('change', e=>{
    const was = codexViewMode; codexViewMode = e.target.value; uiStickySave('codexView', {mode: codexViewMode === 'compressed' ? 'grid' : codexViewMode});
    document.getElementById('codexGrid').classList.toggle('full-art', codexViewMode==='full');
    if((was === 'album') !== (codexViewMode === 'album')) renderCodexGrid();
  });
  { const su = document.getElementById('cxSub'); if(su) su.addEventListener('change', e=>{ codexFilter.sub = e.target.value; codexFilterBadge(); renderCodexGrid(); }); }
  { const se = document.getElementById('cxSeries'); if(se) se.addEventListener('change', e=>{ codexFilter.series = e.target.value; codexFilterBadge(); renderCodexGrid(); }); }
  { const ra = document.getElementById('cxRarity'); if(ra) ra.addEventListener('change', e=>{ codexFilter.rarity = e.target.value; codexFilterBadge(); renderCodexGrid(); }); }
  wireCodexSkillFilter();
  wireCodexKindRow();
  edCodexCreateBtn(body);
  const cxShowTest = document.getElementById('cxShowTest');
  if(cxShowTest) cxShowTest.addEventListener('change', e=>{ codexFilter.showTest = e.target.checked; renderCodexGrid(); });
  renderCodexGrid();
}
function codexCardKind(d){
  if(!d) return 'creature';
  if(d.cardType === 'equipment') return 'equipment';
  if(d.cardType === 'spell' || d.field) return 'spell';
  if(d.isCastle || (d.archetypes || []).includes('Castle')) return 'bramble';
  if(isStructure(d)) return 'structure';
  return 'creature';
}
function renderCodexGrid(keepPage){
  if(keepPage !== true) codexPage = 0;
  saveCodexFilters();
  const defs = getCardDefs();
  let ids = Object.keys(defs);
  ids = ids.filter(id=> !!defs[id].test === !!codexFilter.showTest);
  if(codexFilter.q){ const q = codexFilter.q.toLowerCase(); ids = ids.filter(id=> defs[id].name.toLowerCase().includes(q) || (defs[id].animal || '').includes(q)); }
  if(codexFilter.archetype) ids = ids.filter(id=> taxIsA(defs[id], codexFilter.archetype));
  if(codexFilter.mechLine) ids = ids.filter(id=> inferMechanicLine(defs[id])===codexFilter.mechLine);
  if(codexFilter.phylum && phylaUnlocked()) ids = ids.filter(id=> phylumOf(defs[id]).split(' & ').includes(codexFilter.phylum));
  if(codexFilter.animal) ids = ids.filter(id=> animalGroupOf(defs[id].animal) === codexFilter.animal);
  if(codexFilter.rarity) ids = ids.filter(id=> (defs[id].rarity || 'common') === codexFilter.rarity);
  if(codexFilter.sub) ids = ids.filter(id=> defs[id].subfaction === codexFilter.sub);
  if(codexFilter.series) ids = ids.filter(id=> cardSeriesOf(defs[id]) === codexFilter.series);
  { const want = codexSkillsChosen(); if(want.length){ ids = ids.filter(id=> want.every(k=> ui18CardMatchesPick(defs[id], k))); } }
  const keyMemo = new Map(), memoKey = (kind, id, f)=>{ const k = kind + id; let v = keyMemo.get(k); if(v === undefined){ v = f(defs[id]); keyMemo.set(k, v); } return v; };
  const numCmp = cfSortFn(codexFilter.sort, codexFilter.dir === 'asc' ? 'asc' : 'desc', defs);
  function cmp(a,b){
    const A=defs[a], B=defs[b];
    let base;
    if(codexFilter.sort==='name') base = A.name.localeCompare(B.name);
    else if(codexFilter.sort==='phylum') base = (memoKey('p', a, phylumOf)||'~').localeCompare(memoKey('p', b, phylumOf)||'~') || ((A.species||[])[0]||'').localeCompare((B.species||[])[0]||'') || A.name.localeCompare(B.name);
    else if(codexFilter.sort==='advance') base = memoKey('a', b, advancementKey).localeCompare(memoKey('a', a, advancementKey)) || B.name.localeCompare(A.name);
    else return numCmp(a, b);
    return codexFilter.dir==='asc' ? -base : base;
  }
  const visMemo = new Map();
  const codexVisible = id=>{ let v = visMemo.get(id); if(v === undefined){ v = defs[id].cardType !== 'materia' && !(SPELLS_SHELVED && defs[id].cardType === 'spell') && (isEasterEgg(defs[id]) ? (easterEggsShown() || easterEggOwned(id)) : ((adminModeEnabled && codexShowUnseen) || (!isCardHiddenForPlayer(defs[id]) && codexRevealedForPlayer(id, defs[id])))); visMemo.set(id, v); } return v; };
  if(codexFilter.q || codexSkillsChosen().length) ids = ids.filter(id=> !easterEggMasked(defs[id]));
  ids = ids.filter(id=> !isHofVariant(defs[id]) && codexVisible(id));
  const eggsOnly = !adminModeEnabled && !Object.keys(defs).some(id=> !defs[id].test && !isHofVariant(defs[id]) && !isEasterEgg(defs[id]) && codexVisible(id));
  if(eggsOnly) ids = ids.filter(id=> !easterEggMasked(defs[id]));
  { let nb = 0; try{ nb = Object.keys(CHARACTER_DEFS).length; }catch(e){}
    codexKindRowUpdate(codexKindCounts(ids, defs, nb), ids.length);
    if(codexFilter.kind && codexFilter.kind !== 'bramble') ids = ids.filter(id=> codexCardKind(defs[id]) === codexFilter.kind); }
  const totalVisible = Object.keys(defs).filter(id=> !defs[id].test && !isHofVariant(defs[id]) && codexVisible(id) && !(eggsOnly && easterEggMasked(defs[id]))).length;
  const unlockedCount = ids.filter(id=>!defs[id].locked).length;
  document.getElementById('codexResultCount').textContent = `${ids.length} of ${totalVisible} cards (${unlockedCount} unlocked)`;
  codexLadderUpdate(defs, Object.keys(defs), codexVisible); filterSheetSync(ids.length);
  const view = !(codexGrouped() && codexSeparateAllowed()) ? 'all' : adminModeEnabled ? (codexFilter.groupBy || 'advance') : 'bands';
  const groups = new Map();
  ids.forEach(id=>{
    const sec = codexViewSectionOf(defs[id], view);
    if(!sec) return;
    if(!groups.has(sec.key)) groups.set(sec.key, {sec, ids:[]});
    groups.get(sec.key).ids.push(id);
  });
  if(view==='skirmish' && adminModeEnabled && !codexFilter.q){
    CONQUEST_MAPS.forEach((map, mi)=> map.nodes.forEach((node, ni)=>{
      if(node.virtual || !node.deck) return;
      const key = `sk-${map.id}-${node.key}`;
      if(!groups.has(key)) groups.set(key, {sec:{key, order:[mi,ni,0,''], label:conquestNodeLabel(map.id, node.key), mapId:map.id, nodeKey:node.key}, ids:[]});
    }));
  }
  if(codexFlatById){ groups.clear(); groups.set('all-by-id', {sec:{key:'all-by-id', order:[0], label:'All cards by number', bare:true}, ids:ids.slice()}); }
  const ordered = [...groups.values()].sort((a,b)=> cmpOrder(a.sec.order, b.sec.order));
  let tileEnv = ''; try{ tileEnv = (adminModeEnabled ? 'A' : '-') + EmojiStyle.active() + '|' + ((window.BramblewoodI18n && window.BramblewoodI18n.current()) || 'en') + '|' + [...hiddenSkillSet()].join(',') + '|'; }catch(e){ tileEnv = String(Math.random()); }
  const tileFor = id=>{
    const d = codexShownDef(id, defs[id]);
    const owned = (myCardCopies[id]||[]).length > 0;
    let sig = ''; try{ const ra = cardRevealAfter(d); sig = tileEnv + (owned ? 'o' : '-') + (liveCards[id] ? 'e' : '-') + (ra ? (revealAfterMet(ra) ? 'R' : 'r') : '-') + '|' + ui18LateSkillFlags(id, d) + '|' + JSON.stringify(d); }catch(e){ sig = ''; }
    if(easterEggMasked(d) && easterEggsShown()){ let mh = `<div class="cx-tile-wrap cx-unowned cx-ee-mask" title="${escapeAttr(TX('ui.ee-mask-tip'))}">${cardTileHTML(easterEggMaskDef(d), {lazyArt:true, extraClass:'ee-masked', size:'full'})}</div>`; try{ mh = EmojiStyle.htmlBlock(mh); }catch(e){} return mh; }
    const hit = sig && codexTileCache.get(id);
    if(hit && hit.sig === sig) return hit.html;
    const tags = [];
    if(adminModeEnabled && isEasterEgg(d)) tags.push(`<span class="cx-tag cx-tag-unob cx-tag-sym" title="${escapeAttr(TX('ui.ee-admin-tip'))}" aria-label="${escapeAttr(TX('ui.ee-tag'))}">🥚<span class="cx-tag-words"> ${escapeHtml(TX('ui.ee-tag'))}</span></span>`);
    else if(adminModeEnabled && isUnattainable(d)) tags.push('<span class="cx-tag cx-tag-unob cx-tag-sym" title="Not obtainable yet: the card editor\'s Obtainable box" aria-label="Not obtainable">🚫<span class="cx-tag-words"> Not obtainable</span></span>');
    const lateFlags = ui18LateSkillFlags(id, d);
    const src = d.source && d.source.kind==='event' && d.source.name ? `<span class="cx-tag cx-tag-event">${escapeHtml(d.source.name)}</span>` : '';
    let html = `<div class="cx-tile-wrap${owned ? '' : ' cx-unowned'}${d.locked ? ' cx-locked' : ''}">${cardTileHTML(d, {editable:true, lazyArt:true, extraClass:'cx-editable' + (owned ? p3TileCls(id, 'tile') : '')  , size:'full'  })}${d.locked ? '<span class="cx-lock" aria-label="Locked">🔒</span>' : ''}${tags.join('')}${src}${lateFlags}</div>`;
    try{ html = EmojiStyle.htmlBlock(html); }catch(e){}
    if(sig) codexTileCache.set(id, {sig, html});
    return html;
  };
  { const gEl = document.getElementById('codexGrid'), album = codexViewMode === 'album';
    gEl.classList.toggle('grid-view', !album); gEl.classList.toggle('al-host', album);
    if(album){
      const sortG = g=> g.ids.slice().sort(codexFlatById ? ((x, y)=> (Number(defs[x].numericId)||1e9) - (Number(defs[y].numericId)||1e9) || x.localeCompare(y)) : cmp);
      const gIds = {}; ordered.forEach(g=>{ gIds[g.sec.key] = g.ids; });
      { const al = ordered.map(g=> ({sec:g.sec, ids:sortG(g), all:g.ids})); codexNavIds = al.flatMap(g=> g.ids);   codexDrawAlbum(gEl, al, tileFor, gIds, keepPage === true); }
      return;
    }
    codexTurnFn = null; codexAlbumState = null; }
  const pages = [];
  { let cur = [], n = 0;
    ordered.forEach(g=>{
      const sorted = g.ids.slice().sort(codexFlatById ? ((x, y)=> (Number(defs[x].numericId)||1e9) - (Number(defs[y].numericId)||1e9) || x.localeCompare(y)) : cmp);
      if(g.sec.bare || sorted.length > CODEX_PAGE_SIZE){ for(let i = 0; i < sorted.length; i += CODEX_PAGE_SIZE){ if(cur.length){ pages.push(cur); cur = []; n = 0; } pages.push([{sec:g.sec, ids:sorted.slice(i, i + CODEX_PAGE_SIZE), all:g.ids, cont:i > 0}]); } if(!sorted.length) cur.push({sec:g.sec, ids:[], all:g.ids}); return; }
      if(cur.length && n + sorted.length > CODEX_PAGE_SIZE){ pages.push(cur); cur = []; n = 0; }
      cur.push({sec:g.sec, ids:sorted, all:g.ids}); n += sorted.length; });
    if(cur.length) pages.push(cur); }
  if(codexPage >= pages.length) codexPage = Math.max(0, pages.length - 1);
  codexNavIds = pages.flat().flatMap(g=> g.ids || []);
  const {first: firstN, step: stepN} = codexChunkSizes(document.getElementById('codexGrid'));
  const items = [];
  (pages[codexPage] || []).forEach(({sec, ids:gIds, all, cont})=>{
    const un = all.filter(id=>!defs[id].locked);
    const editBtn = adminModeEnabled && sec.nodeKey ? `<button type="button" class="btn small ghost cx-edit-rewards" data-map="${escapeAttr(sec.mapId)}" data-node="${escapeAttr(sec.nodeKey)}">✏️ Edit rewards</button>` : '';
    const getAll = adminModeEnabled && all.length ? `<button type="button" class="btn small ghost cx-get-all" data-getall="${escapeAttr(sec.key)}" title="Admin: add one copy of every card in this section to your collection">🎁 Get all</button>` : '';
    if(!sec.bare){ const head = `<div class="cx-section-head${sec.event?' cx-section-event':''}"><span${sec.tip ? ` title="${escapeAttr(sec.tip)}"` : ''  }>${escapeHtml(sec.label)}${cont ? ' (cont.)' : ''}</span><span class="cx-section-right">${all.length ? `<span class="cx-section-count">${un.length}/${all.length} unlocked</span>` : '<span class="cx-section-count">No reward cards yet</span>'}${editBtn}${getAll}</span></div>`; items.push({tiles:0, html:()=> head}); }
    gIds.forEach(id=> items.push({tiles:1, html:()=> tileFor(id)}));
  });
  const chunks = [];
  { let cur = [], n = 0, lim = firstN;
    items.forEach(it=>{ if(it.tiles && n >= lim){ chunks.push(cur); cur = []; n = 0; lim = stepN; } cur.push(it); n += it.tiles; });
    if(cur.length) chunks.push(cur); }
  const chunkHTML = c=> c.map(it=> it.html()).join('');
  const pagerHTML = (where)=> pages.length > 1 ? `<div class="cx-pager cx-pager-${where}" role="navigation" aria-label="Codex pages${where === 'top' ? ' (top)' : ''}"><button type="button" class="btn small" data-cxpage="${codexPage - 1}" ${codexPage === 0 ? 'disabled' : ''}>‹ Back</button>${pages.map((_, i)=> `<button type="button" class="btn small ${i === codexPage ? 'primary' : 'ghost'}" data-cxpage="${i}" aria-current="${i === codexPage ? 'page' : 'false'}">${i + 1}</button>`).join('')}<button type="button" class="btn small" data-cxpage="${codexPage + 1}" ${codexPage >= pages.length - 1 ? 'disabled' : ''}>Next ›</button></div>` : '';
  let html = '';
  if(items.length) html = pagerHTML('top') + chunkHTML(chunks[0]) + (chunks.length > 1 ? '<div class="cx-more" aria-hidden="true"></div>' : '') + pagerHTML('bottom');
  const groupIds = {}; ordered.forEach(g=>{ groupIds[g.sec.key] = g.ids; });
  const hints = {
    skirmish: 'Cards here are granted the first time a player clears that node. Edit a node with ✏️ Edit rewards, or set a card’s source in its detail view.',
    pack: 'Shop packs can only unlock cards placed in a pack. Set a card’s source to Pack in its detail view.',
    event: 'Event cards are grouped by theme. There’s no live event system yet, so these aren’t obtainable until one exists.',
    unassigned: 'These locked cards can’t be obtained anywhere yet. Open one to choose where it comes from.',
  };
  const hint = adminModeEnabled && hints[view] ? `<div class="cx-view-hint">${hints[view]}</div>` : '';
  const gridEl = document.getElementById('codexGrid');
  if(gridEl._cxMore){ try{ gridEl._cxMore(); }catch(e){} gridEl._cxMore = null; }
  gridEl.innerHTML = hint + (html ? html : `<div class="cx-view-hint">No cards in this view yet.</div>`);
  const tok = gridEl._cxTok = (gridEl._cxTok || 0) + 1;
  codexWireGridClick(gridEl);
  wireCodexGrid(groupIds);
  if(chunks.length > 1) codexDrawRest(gridEl, tok, chunks.slice(1).map(c=> ()=> chunkHTML(c)), groupIds, Math.ceil(12 / stepN));
}
function codexSkillPanelHTML(){
  const list = codexSkillChoices(), on = new Set(codexSkillsChosen());
  return `<div class="cx-skill-head"><small>${escapeHtml(TX('ui.codex-skill-hint'))}</small><button type="button" class="btn small ghost" data-cxskillclear ${on.size ? '' : 'disabled'}>${escapeHtml(TX('ui.codex-skill-clear'))}</button></div>`
    + skillPickerChipsHTML(list, on);
}
function cfSortFn(sort, dir, defs){
  defs = defs || getCardDefs(); const sgn = dir === 'asc' ? 1 : -1, memo = new Map();
  const val = id=>{ let v = memo.get(id); if(v === undefined){ v = cfSortValue(sort, id, defs[id] || {}); memo.set(id, v); } return v; };
  return (a, b)=>{ const A = defs[a], B = defs[b]; if(!A || !B) return 0;
    if(sort === 'name') return -sgn * (A.name || '').localeCompare(B.name || '') || 0;
    return sgn * (val(a) - val(b)) || ((A.cost||0) - (B.cost||0)) || (A.name || '').localeCompare(B.name || ''); };
}
function cfBarHTML(f, P, defs, extraSorts){
  defs = defs || getCardDefs(); const n = cfActiveCount(f), ns = (f.skills || []).length;
  const rar = (()=>{ const have = new Set(Object.values(defs).map(d=> d.rarity || 'common')); return RARITY_DEFS.filter(r=> have.has(r.key)).map(r=> `<option value="${r.key}" ${f.rarity===r.key?'selected':''}>${escapeHtml(r.label)}</option>`).join(''); })();
  const animals = (()=>{ const c = {}; Object.values(defs).forEach(d=>{ if(!d || d.test || !d.animal) return; const g = animalGroupOf(d.animal); c[g] = (c[g] || 0) + 1; });
    return Object.keys(c).sort().map(g=> `<option value="${escapeAttr(g)}" ${f.animal===g?'selected':''}>${escapeHtml(animalCap(g))} (${c[g]})</option>`).join(''); })();
  return `<div class="cf-bar" data-cf="${P}">
    <button type="button" class="btn small cf-toggle" id="${P}FiltersBtn" aria-expanded="false" aria-controls="${P}Panel">⚙️ ${escapeHtml(TX('ui.tx-filters'))}<b class="cx-fcount" ${n ? '' : 'hidden'}>${n}</b></button>
    <select id="${P}Sort" aria-label="${escapeAttr(TX('ui.tx-sort'))}">${cfSortOptionsHTML(f.sort, extraSorts)}</select>
    <button type="button" class="btn small" id="${P}SortDir">${escapeHtml(cfDirLabel(f.dir))}</button>
    <div class="cf-panel" id="${P}Panel" hidden>
      <select id="${P}Arch" aria-label="${escapeAttr(TX('ui.tx-type'))}">${txTypeOptionsHTML(defs, f.archetype)}</select>
      <select id="${P}Animal" aria-label="${escapeAttr(TX('ui.codex-animal-filter'))}"><option value="">🐾 ${escapeHtml(TX('ui.codex-all-animals'))}</option>${animals}</select>
      ${phylaUnlocked() ? `<select id="${P}Phylum" aria-label="${escapeAttr(TX('ui.tx-phylum'))}"><option value="">🧬 ${escapeHtml(TX('ui.tx-all-phyla'))}</option>${[...new Set(Object.values(SPECIES_PHYLUM))].sort().map(ph=> `<option value="${escapeAttr(ph)}" ${f.phylum===ph?'selected':''}>${PHYLUM_ICON[ph]||'🧬'} ${escapeHtml(ph)}</option>`).join('')}</select>` : ''}
      <select id="${P}Rarity" aria-label="${escapeAttr(TX('ui.codex-all-rarities'))}"><option value="">${escapeHtml(TX('ui.codex-all-rarities'))}</option>${rar}</select>
      <select id="${P}MechLine" aria-label="${escapeAttr(TX('ui.tx-archetype'))}"><option value="">${escapeHtml(TX('ui.tx-all-archetypes'))}</option>${Object.entries(MECH_LINE_LABEL).filter(([k])=> k !== 'none').map(([k, label])=> `<option value="${k}" ${f.mechLine===k?'selected':''}>${escapeHtml(label)}</option>`).join('')}</select>
      <button type="button" class="btn small cx-skill-btn ${ns ? 'primary' : ''}" id="${P}SkillBtn" aria-expanded="false" aria-controls="${P}SkillPanel">✨ ${escapeHtml(TX('ui.codex-skill-filter'))}<b class="cx-fcount" ${ns ? '' : 'hidden'}>${ns}</b></button>
      <button type="button" class="btn small ghost" id="${P}Clear" ${n ? '' : 'disabled'}>${escapeHtml(TX('ui.tx-clear-filters'))}</button>
      <div class="cx-skill-panel" id="${P}SkillPanel" hidden></div>
    </div>
    <div class="cx-skill-active" id="${P}SkillActive" hidden></div>
  </div>`;
}
function codexEdgeTabsHTML(first, per, total){
  const atStart = first <= 0, atEnd = first + per >= total;
  const tab = (turn, cls, glyph, label, off)=> `<button type="button" class="pg-tab ${cls}" data-turn="${turn}" ${off ? 'disabled' : ''} aria-label="${escapeAttr(label)}" title="${escapeAttr(label)}"><span aria-hidden="true">${glyph}</span></button>`;
  const grp = 'role="group" aria-label="' + escapeAttr(TX('ui.codex-page-nav')) + '"';
  return `<div class="pg-edge pg-edge-l" ${grp}><div class="pg-edge-in">${tab(-1, 'pg-corner pg-prev', '‹', TX('ui.codex-prev-page'), atStart)}${tab('first', 'pg-corner pg-first', '«', TX('ui.codex-first-page'), atStart)}</div></div>`
    + `<div class="pg-edge pg-edge-r" ${grp}><div class="pg-edge-in">${tab(1, 'pg-corner pg-next', '›', TX('ui.codex-next-page'), atEnd)}${tab('last', 'pg-corner pg-last', '»', TX('ui.codex-last-page'), atEnd)}</div></div>`;
}
function art19Cls(id, m){
  try{ art19Css(); }catch(e){}
  id = ART19_REUSE[id] || id;
  const fr = ART19_FRAME[id] ? ' bff bff-' + ART19_FRAME[id] : '';
  if(!ART19_BF.has(id)) return sceneCls(id) + fr;
  const n = 1 + (ART19_BF_ALT[id] || 0);
  if(n > 1 && m && !m.bf19v) m.bf19v = 1 + Math.floor(performance.now()) % n;
  const v = n > 1 && m ? m.bf19v : 1;
  return ' bf19 bf19-' + id + (v > 1 ? '-' + v : '') + (ART_V['grounds/' + id] || TENT_FLOOR.has(id) ? ' bfg bfg-' + id : '') + fr;
}
function nmRefit(){ document.querySelectorAll('.nm[data-est]').forEach(el=>{ const t = document.createElement('div'); t.innerHTML = nmHTML(el.dataset.est); const f = t.firstChild, s = el.querySelector('.nmt');
  if(f.dataset.est !== undefined) return;
  ['--nm-lw', '--nm-w'].forEach(k=> el.style.setProperty(k, f.style.getPropertyValue(k)));
  ['nm-long', 'nm-xlong'].forEach(c=> el.classList.toggle(c, f.classList.contains(c)));
  const sc = f.firstChild.style.getPropertyValue('--nm-s'); if(s){ if(sc) s.style.setProperty('--nm-s', sc); else s.style.removeProperty('--nm-s'); }
  delete el.dataset.est; }); }
function nmPartsEm(parts){ let em = 0; for(const p of (parts || [])){ const m = /data-n="(\d+)"/.exec(p); em += m ? (+m[1] > 4 ? 2.1 : .9 * (+m[1]) + .35) : 1.3 * [...String(p).replace(/<[^>]*>/g, '')].length; } return Math.round((em * 1.04 + .2 * Math.max(0, (parts || []).length - 1)) * 100) / 100; }
function eng28PipHandled(k){ if(eng28PipSeen.has(k)) return eng28PipSeen.get(k);
  if(eng28PipSrc == null){ try{ eng28PipSrc = (String(abilityBadges) + String(triggerBadges) + JSON.stringify(CHIP_FALLBACK_SKILLS)).replace(/\bk\.k === '[^']*'/g, ''); }catch(e){ eng28PipSrc = ''; } }
  const esc = k.replace(/[$]/g, '\\$'), r = new RegExp('\\be\\.' + esc + '\\b|[\'"]' + esc + '[\'"]').test(eng28PipSrc); eng28PipSeen.set(k, r); return r; }
function skillBookSig(){
  try{ return [adminModeEnabled ? 'A' : '-', seenCardIds().size, Object.keys(myCardCopies || {}).length, coachSeen.size, (loadConquestProgress().completed || []).length,
    localStorage.getItem(FIELD_ROWS_KEY) || '', [...hiddenSkillSet()].join(','), (window.BramblewoodI18n && window.BramblewoodI18n.current()) || 'en', Object.keys(liveCards || {}).length].join('|'); }catch(e){ return String(Math.random()); }
}
function skillDetails(key){
  const all = skillBookEntries(), e = all.find(x=> x.key === key && !x.hint); if(!e) return null;
  const out = {e, values: [], delivery: '', answers: [], beats: [], hidden: 0, combos: [], cards: [], givers: []};
  if(e.ch !== 'sk' && e.ch !== 'st') return out;
  const known = new Map(); all.forEach(x=>{ if(x.ch === 'sk' && !x.hint) skillFamilyKeys(x.key).forEach(k=> known.set(k, x)); });
  const T = (typeof SKILL_COUNTER_TABLE !== 'undefined' && SKILL_COUNTER_TABLE) || {};
  const hidden = new Set(), pick = (keys, into)=> keys.forEach(k=>{ if(ui34StatusId(k)) return; const x = known.get(k); if(!x){ if(ui34DefOk(k)) hidden.add(k); } else if(x.key !== key && !into.includes(x)) into.push(x); });
  if(e.ch === 'st'){
    const st = key.slice(3);
    pick(((T.statuses || {})[st] || {counters: []}).counters.map(c=> c.skill), out.answers);
    out.hidden = hidden.size;
    pick(Object.keys(T.applies || {}).filter(k=> T.applies[k] === st), out.combos);
    return out;
  }
  const fam = skillFamilyKeys(key), counterKeys = k=> ui34CountersOf(k).map(c=> c.skill).concat(SKILL_COUNTERS[k] || []);
  pick(fam.flatMap(counterKeys), out.answers);
  out.hidden = hidden.size;
  pick(Object.keys(Object.assign({}, T.counters || {}, T.applies || {}, SKILL_COUNTERS)).filter(k=> counterKeys(k).some(c=> fam.includes(c))), out.beats);
  try{ const d = skillDeliveryOf(key); if(d === 'melee' || d === 'ranged') out.delivery = TX('ui.eng35-dl-' + d); }catch(_){}
  const defs = getCardDefs(), grants = (o, deep)=> !!o && typeof o === 'object' && Object.keys(o).some(k=>{ const v = o[k], isGive = /Grant$|^gives$/.test(k);
    return (deep && fam.includes(k)) || grants(v, deep || isGive); });
  const together = new Map(), values = new Set();
  Object.keys(defs).forEach(id=>{ const d = defs[id]; if(!d || d.test || d.token) return;
    if(!adminModeEnabled){ if(isCardHiddenForPlayer(d) || !codexRevealedForPlayer(id, d)) return; const ra = cardRevealAfter(d); if(ra && !revealAfterMet(ra)) return; }
    const m = maskHiddenSkills(d), fx = m.effects || {};
    if(fam.some(k=> cardHasSkill(m, k))){ out.cards.push(id);
      fam.forEach(k=>{ let v = fx[k]; if(v && typeof v === 'object' && !Array.isArray(v)) v = v.v; if(typeof v === 'number' && v > 0) values.add(v); });
      new Set(Object.keys(fx).filter(k=> skillValOn(fx[k])).map(k=> known.get(k)).filter(x=> x && x.key !== key)).forEach(x=> together.set(x, (together.get(x) || 0) + 1)); }
    if(grants(fx, false)) out.givers.push(id); });
  out.values = [...values].sort((a, b)=> a - b);
  const byName = (a, b)=> String(defs[a].name).localeCompare(String(defs[b].name)); out.cards.sort(byName); out.givers.sort(byName);
  const nm = String(e.name).replace(/\s*[{(–].*$/, '').trim().toLowerCase(), named = nm.length > 3 ? all.filter(x=> x.ch === 'sk' && !x.hint && x.key !== key && String(x.html).replace(/<[^>]*>/g, '').toLowerCase().includes(nm)) : [];
  out.combos = [...new Set([...together.entries()].filter(x=> x[1] > 1).sort((a, b)=> b[1] - a[1]).slice(0, 4).map(x=> x[0]).concat(named.slice(0, 4)))].sort((a, b)=> a.name.localeCompare(b.name));
  return out;
}
function mcxOneHTML(S){
  const id = mcxCurrent(S), i = S.mains.findIndex(m=> m.id === id), m = S.mains[i]; if(!m) return '';
  const num = mapNumberOf(m.id), f = mcxFights(m, S.pr), w = mcxWorldOf(num), here = i === S.mains.length - 1 && !adminModeEnabled;
  const arrow = (d, key, ch)=>{ const x = S.mains[i + d];
    return `<button type="button" class="mx-arrow ${x ? escapeAttr(mcxArtClass(x.id)) : ''}" data-mxstep="${d}" aria-label="${escapeAttr(TX(key))}" title="${escapeAttr(TX(key))}" ${x ? '' : 'disabled'}>${ch}</button>`; };
  return `<div class="mx-stage">${arrow(-1, 'ui.ui37-prev', '‹')}<div class="mx-hero ${escapeAttr(mcxArtClass(m.id))}" data-mxmap="${escapeAttr(m.id)}"><span class="mx-hico" aria-hidden="true">${m.icon}</span></div>${arrow(1, 'ui.ui37-next', '›')}</div>
    <div class="mx-title"><h3>${escapeHtml(m.name)}</h3>
      <p>${escapeHtml(TX('ui.ui54-world', {n: w}))} · ${escapeHtml(TX('ui.pg-map-n', {n: num ?? '?'}))} · ${escapeHtml(TX('ui.ui54-cleared', {n: f.done, total: f.n}))}${here ? ` · <b>📍 ${escapeHtml(TX('ui.codex2-here'))}</b>` : ''}</p></div>
    <nav class="mx-strip">${S.mains.map(x=>{ const n = mapNumberOf(x.id); return `<button type="button" class="mx-pip ${escapeAttr(mcxArtClass(x.id))}" data-mxgo="${escapeAttr(x.id)}" aria-label="${escapeAttr(x.name)}" title="${escapeAttr(x.name)}"${x.id === id ? ' aria-current="true"' : ''}>${n ?? x.icon}</button>`; }).join('')}</nav>
    <div class="mx-page">${mcxMapBody(m, S)}</div>`;
}
function nodeFirstPackCardIds(mapId, nodeKey){
  let node = null; try{ node = (findConquestNode(mapId, nodeKey) || {}).node; }catch(e){}
  const v = node && node.firstCard != null ? node.firstCard : SKIRMISH_FIRST_PACK_CARDS[mapId + ':' + nodeKey], defs = getCardDefs();
  return [].concat(v || []).filter(id=> defs[id] && !isUnattainable(defs[id]) && !isEquipmentDef(defs[id]) && !isEasterEgg(defs[id]));
}
function triggerRowHTML(t,i,withLv){
  const showFilter = FILTERABLE_TRIGGERS.includes(t.on);
  const filterHtml = showFilter ? `<span>filtered to</span><select data-t="filterArchetype" data-i="${i}" title="Only fires when the other card involved belongs to this Type/archetype. Leave on (any) for no filter.">
    <option value="" ${!t.filterArchetype?'selected':''}>(any)</option>
    ${Object.keys(ARCHETYPE_ICON).sort().map(a=>`<option value="${a}" ${t.filterArchetype===a?'selected':''}>${ARCHETYPE_ICON[a]||'🌰'} ${a}</option>`).join('')}
  </select>` : '';
  const family = familyOfTriggerKey(t.on);
  const familyVal = family ? family.familyKey : t.on;
  const topOptions = topLevelTriggerOptions(t.on);
  const onFamilyHtml = `<select data-t="onFamily" data-i="${i}" title="${escapeAttr(family ? family.desc : ((TRIGGER_DEFS.find(x=>x.key===t.on)||{}).desc||''))}">${[...topOptions].sort((a,b)=>a.label.localeCompare(b.label)).map(x=>`<option value="${x.value}" title="${escapeAttr(x.desc)}" ${familyVal===x.value?'selected':''}>${x.label}</option>`).join('')}</select>`;
  const trigParamHtml = Object.entries(TRIG_PARAMS[t.on] || {}).map(([f, opts])=> `<select data-t="${f}" data-i="${i}">${opts().map(([v, l])=> `<option value="${v}" ${String(t[f] == null ? '' : t[f]) === v ? 'selected' : ''}>${escapeHtml(l)}</option>`).join('')}</select>`).join('');
  const onSubHtml = family ? `<select data-t="onSub" data-i="${i}" title="${escapeAttr((TRIGGER_DEFS.find(x=>x.key===t.on)||{}).desc||'')}">${family.subs.map(s=>`<option value="${s.key}" title="${escapeAttr((TRIGGER_DEFS.find(x=>x.key===s.key)||{}).desc||'')}" ${t.on===s.key?'selected':''}>${s.sub}</option>`).join('')}</select>` : '';
  return `<div class="trigger-block">
  <div class="trigger-row">
    <span>On</span>${onFamilyHtml}${onSubHtml}${trigParamHtml}
    ${filterHtml}
    ${!TRIGGER_ALWAYS_ON.has(t.on) ? `<label class="trig-ready" title="Tick to let this trigger fire while the card is Waiting."><input type="checkbox" data-t="whileWaiting" data-i="${i}" ${t.whileWaiting?'checked':''}> also while Waiting</label>` : ''}
    <span>Pay</span><select data-t="cost" data-i="${i}" title="A cost paid first. With nothing to pay, the trigger doesn't go off."><option value="" ${!t.cost?'selected':''}>nothing</option><option value="burnLumber" ${t.cost==='burnLumber'?'selected':''}>Burn 1 Lumber</option></select>
    <span>Do</span><select data-t="do" data-i="${i}" title="${escapeAttr(GRANT_ACTS[t.do] ? TX(whoOfAction(t) === 'self' ? 'ui.act-gain-desc' : 'ui.act-grant-desc') : (ACTION_DEFS.find(x=>x.key===t.do)||{}).desc||'')}">${[{key:'@gain', label:TX('ui.act-gain'), desc:TX('ui.act-gain-desc')}, {key:'@grant', label:TX('ui.act-grant'), desc:TX('ui.act-grant-desc')}, ...ACTION_DEFS].filter(x=> !GRANT_ACTS[x.key] && (!x.retired || x.key === t.do)  ).sort((a,b)=>a.label.localeCompare(b.label)).map(x=>`<option value="${x.key}" title="${escapeAttr(x.desc)}" ${(GRANT_ACTS[t.do] ? (whoOfAction(t) === 'self' ? '@gain' : '@grant') : t.do)===x.key?'selected':''}>${x.label}</option>`).join('')}${t.do && !ACTION_DEFS.some(x=> x.key===t.do) ? `<option value="${escapeAttr(t.do)}" selected>${escapeHtml(t.do)}</option>`   : ''}</select>
    ${GRANT_ACTS[t.do] ? `<select data-t="doWhat" data-i="${i}">${Object.keys(GRANT_ACTS).map(k=> `<option value="${k}" title="${escapeAttr((ACTION_DEFS.find(x=> x.key === k) || {}).desc || '')}" ${t.do === k ? 'selected' : ''}>${escapeHtml(TX('ui.act-what-' + GRANT_ACTS[k]))}</option>`).join('')}</select>` : ''}
    ${actionFieldsHTML(t,i)}
    ${withLv ? `<span class="sk-lv" ${t.lv != null ? '' : 'hidden'} title="This skill arrives at this level"><span class="sk-lv-t">Lv</span> <select data-tlv="${i}" aria-label="Lv">${Array.from({length:12}, (_, k)=> k).filter(L=> L >= 1 || t.lv === 0).map(L=> `<option value="${L}" ${(t.lv != null ? t.lv : edit1DefaultLv())===L?'selected':''}>${L}</option>`).join('')}</select>${t.lv != null && t.lv > 0 ? `<button type="button" class="btn small ghost sk-rm-lv" data-tlvrm="${i}" aria-label="${escapeAttr(TX('ui.edit1-rm-lv'))}" title="${escapeAttr(TX('ui.edit1-rm-lv'))}">✕</button>` : ''}</span>${t.lv != null ? '' : `<button type="button" class="btn small ghost sk-add-lv" data-tlvadd="${i}" aria-label="${escapeAttr(TX('ui.edit1-add-lv'))}" title="${escapeAttr(TX('ui.edit1-add-lv'))}">${escapeHtml(TX('ui.ux8-lvl-btn'))}</button>`}` : ''}
    <button class="btn small danger rm" data-rm="${i}" aria-label="Remove this trigger" title="Remove this trigger">✕</button>
  </div>
  <div class="trigger-preview" data-preview-i="${i}">${escapeHtml(triggerPreviewText(t))}</div>
  </div>`;
}
function nameLongEnough(name){ return Array.from(String(name || '').trim()).length >= NAME_MIN_LEN; }
function net1Stable(v){ return Array.isArray(v) ? '[' + v.map(net1Stable).join(',') + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).sort().map(k=> JSON.stringify(k) + ':' + net1Stable(v[k])).join(',') + '}' : JSON.stringify(v === undefined ? null : v); }
function deckFromRow(r){
  const raw = (r.counts && typeof r.counts === 'object' && !Array.isArray(r.counts)) ? r.counts : {}, counts = {};
  Object.keys(raw).forEach(k=>{ if(k !== DECK_META_KEY && typeof raw[k] === 'number') counts[k] = raw[k]; });
  const meta = raw[DECK_META_KEY] && typeof raw[DECK_META_KEY] === 'object' ? raw[DECK_META_KEY] : null;
  const d = {id: r.id, name: r.name || 'Deck', characterId: r.character_id || null, leaderId: r.leader_id || null,
    counts, updatedAt: Date.parse(r.updated_at) || 0};
  if(r.looks && typeof r.looks === 'object') d.looks = r.looks;
  else if(meta && meta.looks && typeof meta.looks === 'object' && !Array.isArray(meta.looks)) d.looks = meta.looks;
  if(r.deleted_at) d.deletedAt = Date.parse(r.deleted_at) || 1;
  return d;
}
function deckSyncPull(reason){
  if(!sbClient || !isSignedIn()){ setDeckSyncState('idle'); return Promise.resolve(false); }
  if(deckSyncPulling) return deckSyncPulling;
  setDeckSyncState('syncing');
  deckSyncPulling = (async ()=>{
    try{
      if(deckSyncInFlight) await deckSyncInFlight;
      deckSyncMerging = true;
      const uid = cloudUserId;
      const { data, error } = await sbClient.from('player_decks').select('*').eq('profile_id', uid);
      if(error || !Array.isArray(data) || uid !== cloudUserId){ setDeckSyncState('offline'); deckSyncRetrySoon(); return false; }
      if(data.length){ const r0 = data[0]; if(!('looks' in r0)) cloudDeckCols.looks = false; if(!('deleted_at' in r0)) cloudDeckCols.deleted_at = false; }
      const before = getActiveDeck(), beforeHash = before ? deckContentHash(before) : '';
      const m = deckSyncMerge(myDecks, data, {tombs: deckSyncRead(deckSyncKey(DECK_SYNC_TOMBS_KEY)), seen: deckSyncRead(deckSyncKey(DECK_SYNC_SEEN_KEY))});
      const tombs = deckSyncRead(deckSyncKey(DECK_SYNC_TOMBS_KEY)); m.dropTombs.forEach(id=> delete tombs[id]); deckSyncWrite(deckSyncKey(DECK_SYNC_TOMBS_KEY), tombs);
      deckSyncWrite(deckSyncKey(DECK_SYNC_SEEN_KEY), m.seen);
      if(m.removed.length){ const kept = (()=>{ try{ const a = JSON.parse(localStorage.getItem(DECK_SYNC_REMOVED_KEY) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } })();
        deckSyncWrite(DECK_SYNC_REMOVED_KEY, kept.concat(m.removed.map(d=> Object.assign({}, d, {removedAt: Date.now()}))).slice(-20)); }
      const changed = deckStable((myDecks || []).map(d=> [d.id, d.updatedAt])) !== deckStable(m.decks.map(d=> [d.id, d.updatedAt]));
      if(changed){
        myDecks = m.decks; deckSyncSeed(myDecks);
        if(!myDecks.find(d=> d.id === mainDeckId)) setMainDeck(myDecks[0].id);
        if(!myDecks.find(d=> d.id === activeDeckId)){ activeDeckId = mainDeckId || myDecks[0].id; saveActiveDeckId(); }
        saveMyDecks(true);
        const now = getActiveDeck();
        if(deckEditingId && !myDecks.find(d=> d.id === deckEditingId)){ deckEditingId = null; deckDraftOn = false; deckDirty = false; }
        if(now && (!before || now.id !== before.id || (deckContentHash(now) !== beforeHash && !deckDirty))){
          const draft = deckDraftOn; deckDraftOn = false;
          try{ switchActiveDeck(now.id); } finally { deckDraftOn = draft; }
        }
        try{ if(!matchState && typeof currentTab !== 'undefined' && currentTab === 'deck' && !deckDirty) renderDeckSection(); }catch(e){}
      }
      m.removed.forEach(d=>{ try{ showToast(TX('toast.sy-deck-deleted-elsewhere', {name: d.name || 'Deck'}), 'info'); }catch(e){} });
      deckSyncMerging = false;
      if(deckSyncDirty || m.deleteRemote.length || deckSyncPending(myDecks, m.seen).length){ deckSyncDirty = true; await deckSyncFlush(); }
      else setDeckSyncState('synced');
      return true;
    }catch(e){ setDeckSyncState('offline'); deckSyncRetrySoon(); return false; }
    finally{ deckSyncMerging = false; }
  })().finally(()=>{ deckSyncPulling = null; if(deckSyncDirty && isSignedIn() && !deckSyncInFlight) deckSyncFlush(); });
  return deckSyncPulling;
}
function fix3AuthRedirectUrl(){ try{ return location.href.split('#')[0].split('?')[0]; }catch(e){ return undefined; } }
function updateRatingForRaid(rating, bossStrength, won){
  const oppRating = RANK_MEAN + ((bossStrength-7)/6) * (2*RANK_SD);
  const K = 24;
  const expected = 1/(1+Math.pow(10, (oppRating-rating)/400));
  const delta = Math.round(K * ((won?1:0) - expected));
  return {newRating: rating + delta, delta};
}
function mapEnergyBase(mapIdx){
  mapIdx = Math.max(0, mapIdx - 1);
  if(mapIdx <= 0) return [1, 2];
  if(mapIdx === 1) return [2, 3];
  if(mapIdx === 2) return [4, 4];
  let i = mapIdx - 3, c = 5, run = 2;
  while(i >= run){ i -= run; c++; run++; }
  return [c, c];
}
function addEnergyCapsules(n){ try{ localStorage.setItem(ENERGY_CAPSULE_KEY, String(Math.max(0, energyCapsules() + n))); }catch(e){} }
function ui2EnergyPill(){ return ['energyPillPlay', 'energyPill'].map(k=> document.getElementById(k)).find(e=> e && e.offsetParent && e.getBoundingClientRect().width > 0) || null; }
function pitchAllowedIn(m){ return !m || m.mode==='sandbox' || m.adminTest || adminModeEnabled || pitchingUnlocked(); }
function copyBaseLevelOf(id){ return cardBaseLevel(copyBaseDef(id)); }
function copyOrder(id){ const a = myCardCopies[id] || []; return a.map((c, i)=> i).sort((x, y)=> copyLevel(id, a[y]) - copyLevel(id, a[x]) || copyFoilRank(a[y]) - copyFoilRank(a[x]) || x - y); }
function copyModelOn(){ try{ return ensureCopyModel(); }catch(e){ return false; } }
function copyRekey(id, c, u){ const old = c.uid; c.uid = u; if(!old || old === u) return;
  const m = typeof myCardSockets !== 'undefined' && myCardSockets[id]; if(m && m[old] != null && m[u] == null){ m[u] = m[old]; delete m[old]; try{ saveCardSockets(); }catch(e){} }
  try{ const p = typeof deckLooksAll === 'function' && deckLooksAll()['~picks']; if(p && Array.isArray(p[id]) && p[id].includes(old)){ p[id] = p[id].map(x=> x === old ? u : x); saveDeckLooks(); } }catch(e){} }
function adminAllowed(){ if(LAUNCH_BUILD && !isDevHost()) return false; return isDevHost() || (typeof cloudCardAdmin !== 'undefined' && cloudCardAdmin === true); }
function applyCloudForgeTiers(r){ const ed = (r.deleted || !r.data) ? {} : (r.data.edits || {}); try{ localStorage.setItem(FORGE_TIER_EDITS_KEY, JSON.stringify(ed)); }catch(e){} applyForgeTierEdits(ed); }
function migrateRenamedCardIds(){
  Object.entries(CARD_ID_RENAMED).forEach(([from, to])=>{ try{
    if(myCardCopies[from]){ myCardCopies[to] = (myCardCopies[to] || []).concat(myCardCopies[from]); delete myCardCopies[from]; saveCardCopies(); }
    if(myUnlockedCardIds.has(from)){ myUnlockedCardIds.delete(from); myUnlockedCardIds.add(to); saveUnlockedCardIds(true); }
    if(myCardLevels[from] != null){ myCardLevels[to] = Math.max(myCardLevels[to] || 0, myCardLevels[from]); delete myCardLevels[from]; saveCardLevels(true); }
    if(myDeckCounts && myDeckCounts[from]){ myDeckCounts[to] = (myDeckCounts[to] || 0) + myDeckCounts[from]; delete myDeckCounts[from]; try{ localStorage.setItem('bramblewood_arena_deck', JSON.stringify(myDeckCounts)); }catch(e){} }
  }catch(e){} });
}
function mapEnderNodeOf(mapId){ const m = CONQUEST_MAPS.find(x=> x.id===mapId); return m ? (m.nodes.find(n=> n.ender) || m.nodes.find(n=> n.kind==='boss' || n.kind==='finalboss') || null) : null; }
function fuseAllPlan(){
  const defs = getCardDefs(), per = []; let copies = 0, dust = 0, gold = 0;
  if(!copyModelOn()) return {copies, dust, gold, per};
  Object.keys(myCardCopies||{}).forEach(id=>{ const d = defs[id]; if(!d || d.token) return; copyModelSync(id);
    const n = fuseAllCountFor(id, maxCopiesForRarity(d.rarity)); if(!n) return;
    const v = duplicateValue(id), to = myCardCopies[id][bestCopyIdx(id)];
    per.push({id, n, dust: v.dust*n, gold: v.gold*n, to: copyLevel(id, to), toUid: to.uid}); copies += n; dust += v.dust*n; gold += v.gold*n; });
  per.sort((a, b)=> b.n - a.n || b.dust - a.dust);
  return {copies, dust, gold, per};
}
function startDeckRename(el, deckId, after){
  const d = (myDecks||[]).find(x=> x.id===deckId); if(!el || !d || el.querySelector('input')) return;
  const inp = document.createElement('input'); inp.type = 'text'; inp.className = 'deck-rename-input'; inp.value = d.name; inp.maxLength = 40;
  inp.setAttribute('aria-label', 'Deck name');
  el.replaceChildren(inp); inp.focus(); inp.select();
  let done = false;
  const finish = save=>{ if(done) return; done = true; if(save && inp.value.trim() && inp.value.trim() !== d.name){ renameDeck(deckId, inp.value); try{ showToast(TX('toast.deck-renamed')); }catch(e){} } (after || renderDeckSection)(); };
  inp.addEventListener('keydown', e=>{ if(e.key==='Enter'){ e.preventDefault(); finish(true); } else if(e.key==='Escape'){ e.preventDefault(); finish(false); } e.stopPropagation(); });
  inp.addEventListener('blur', ()=> finish(true));
  inp.addEventListener('click', e=> e.stopPropagation());
}
function brambleCounts(list){
  const o = {}, fx = {}; (list || []).forEach(e=>{ (e.origins || []).forEach(k=>{ o[k] = (o[k] || 0) + 1; }); brambleFxKeys(e).forEach(k=>{ fx[k] = (fx[k] || 0) + 1; }); });
  return {origins: o, fx};
}
function getActiveDeck(){ return myDecks.find(d=>d.id===activeDeckId) || myDecks[0]; }
function createNewDeck(){
  const n = myDecks.length + 1;
  const d = {id: genDeckId(), name: `Deck ${n}`, characterId: 'castle', leaderId: null, counts: {}};
  myDecks.push(d); saveMyDecks();
  switchActiveDeck(d.id);
  return d;
}
function saveCardEnchants(){ try{ localStorage.setItem('bramblewood_enchants_v1', JSON.stringify(myCardEnchants)); }catch(e){} }
function saveCardSockets(){ try{ localStorage.setItem(SOCKETS_KEY, JSON.stringify(myCardSockets)); }catch(e){} }
function socketSlotsOf(d){ if(!d || d.token || d.hero || d.cardType   || d.field || (d.attack == null && d.health == null)) return 0;
  return (SOCKET_RANKS.includes(socketRankOf(d)) ? 1 : 0) + socketExtraOf(d); }
function copySocketGem(id, uid){ const m = myCardSockets[id]; const k = m && uid ? m[uid] : null; return k && gemValid(k) ? k : null; }
function socketRemove(id, uid){
  if(socketRemoveProblem(id, uid)) return null;
  const d = getCardDefs()[id], c = socketCopyOf(id, uid), cost = socketCost(d, 'remove'), gems = gemParts(copySocketGem(id, c.uid)), kind = gems.pop();
  if(!socketPay(cost)) return null;
  if(gems.length) myCardSockets[id][c.uid] = gems.join('+'); else delete myCardSockets[id][c.uid]; if(!Object.keys(myCardSockets[id]).length) delete myCardSockets[id]; saveCardSockets();
  if(SOCKET_REMOVE_RETURNS){ const st = materiaStore(); st[kind] = (st[kind]||0) + 1; saveMateria(); }
  invalidateCardDefs();
  return {id, uid: c.uid, kind, cost, returned: SOCKET_REMOVE_RETURNS};
}
function enemyDeckLevel(node){
  if(!node || !node.deck) return 0;
  const defs = getCardDefs(); let road = 0;
  try{ road = roadEnemyLevel(edRealNode(node)); }catch(e){}
  const lv = id=>{ const set = node.cardLevels && node.cardLevels[id]; const b = cardBaseLevel(CARD_DEFS_BASELINE[id] || defs[id]); return set != null && set !== '' ? Number(set) : Math.max(b, road || b); };
  const n = Object.values(node.deck).reduce((a, b)=> a + (b||0), 0) || 1;
  const leaders = skirmishLeadersOf(node);
  const cap = node.levelCap || 11;
  const body = deckLevelFrom(node.deck, lv, [], cap) * (DECK_SIZE / n), lead = deckLevelFrom({}, lv, leaders, cap);
  return Math.round(body + lead);
}
function b64DecodeUnicode(str){ return decodeURIComponent(escape(atob(str))); }
function attachTieredHoverReveal(el, tier1Fn, tier2Fn){
  if(!el) return;
  const refresh = ()=>{
    if(!__tieredHoverEl){
      __tieredHoverEl = document.createElement('div');
      __tieredHoverEl.className = 'tiered-hover-tip conquest-tooltip';
      document.body.appendChild(__tieredHoverEl);
    }
    __tieredHoverEl.innerHTML = (__tieredHoverShiftHeld ? tier2Fn : tier1Fn)();
    __tieredHoverEl.hidden = false;
    const r = el.getBoundingClientRect();
    __tieredHoverEl.style.left = (r.left + r.width/2) + 'px';
    __tieredHoverEl.style.top = (r.top - 10) + 'px';
    TipWatch.track(__tieredHoverEl, el, hide);
  };
  const hide = ()=>{ __tieredHoverActiveRefresh = null; if(__tieredHoverEl) __tieredHoverEl.hidden = true; };
  el.addEventListener('mouseenter', ()=>{ __tieredHoverActiveRefresh = refresh; refresh(); });
  el.addEventListener('mouseleave', hide);
}
function saveGauntletBest(n){ try{ localStorage.setItem(GAUNTLET_BEST_KEY, String(n)); }catch(e){} }
function sf1ProgressMarkOf(uid){ try{ const v = JSON.parse(localStorage.getItem(SAVEFAST1_PROGRESS_KEY) || 'null'); return v && uid && v.uid === uid && typeof v.at === 'string' && v.at ? v : null; }catch(e){ return null; } }
function setDialogueSpeed(v){ try{ localStorage.setItem(DIALOGUE_SPEED_KEY, DIALOGUE_SPEEDS[v] ? v : 'medium'); }catch(e){} }
function storyClearDock(){ if(loadTutorialDone() && loadTutorial2Done()){ dialogueEpoch++; try{ if(dialogueAdvance) dialogueAdvance(false); }catch(e){} const dl = document.querySelector('#dialogueDock .dlg-lines'); if(dl) dl.replaceChildren(); } }
function speakerPortraitHTML(sp){
  if(sp.art) return `<img class="dlg-portrait" src="${sp.art}" alt="">`;
  const d = sp.card && getCardDefs()[sp.card];
  return d && d.art ? `<img class="dlg-portrait" src="${d.art}" alt="">` : `<span class="dlg-portrait dlg-portrait-ico">${sp.icon||'💬'}</span>`;
}
function performDialogueAct(act){
  if(!act || (typeof matchState !== 'undefined' && matchState && !matchState.over)) return;
  try{ fxHook('dialogueAct', act); }catch(e){}
  const [k, v] = String(act).split(':');
  try{
    if(k === 'tab') switchTab(v);
    else if(k === 'sub'){ playSubTab = v; switchTab('play'); }
    else if(k === 'quests'){ if(noticeBoardUnlocked()) openQuestsModal(v || undefined); else { try{ SoundKit.dullTap(); }catch(e){} showToast(TX('ui.map-locked-for-now'), 'warn'); } }
    else if(k === 'tavern') openTavern();
    else if(k === 'forge'){ codexSubTab = 'forge'; switchTab('codex'); }
    else if(k === 'codex'){ codexSubTab = v || 'browse'; switchTab('codex'); }
    else if(k === 'map'){
      const tm = CONQUEST_MAPS.find(m=> m.id === v); if(!tm) return;
      if(!isMapUnlocked(tm, loadConquestProgress()) && !adminModeEnabled){ showToast('🔒 ' + mapLockReason(tm), 'warn'); return; }
      playSubTab = 'conquest'; conquestSelectedMap = v; conquestSelectedNodeKey = null; switchTab('play'); }
    else if(k === 'spot'){ const sp = FEATURE_SPOTS.find(x=> x.key === v); if(sp && featureUnlocked(sp.key)) sp.go(); }
  }catch(e){}
}
function storyScenesMode(){ try{ const v = localStorage.getItem(STORY_SCENES_KEY); return STORY_SCENES_MODES.includes(v) ? v : 'full'; }catch(e){ return 'full'; } }
function storyBossPrefetch(mapId, node){ try{ if(storyBossPending(mapId, node) && window.StoryUI && StoryUI.prefetch){ const id = storyFightScriptId(mapId, node), s = id && dialogueScript(id); if(s) StoryUI.prefetch(storyStageLines(storyStageRun(s))); } }catch(e){} }
function storyBaronDue(round, every){ return round >= 2 && (round + 1) % every === 0; }
function tabOpen(tab){ const sp = FEATURE_SPOTS.find(x=> x.tabs.includes(tab)); if(sp && pl2SpotHidden(sp)) return false; return !sp || featureUnlocked(sp.key); }
function firstFightKey(map){ const n = map && map.nodes.find(x=> x.kind!=='tutorial'); return n ? n.key : null; }
function leaveSubMap(sm, body){
  const mainEl = document.getElementById('conquestMain');
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const go = ()=>{ conquestSelectedMap = (sm.entry && sm.entry.host) || sm.parent; conquestSelectedNodeKey = null; conquestSubZoom = reduce ? null : 'out'; renderConquestSubTab(body); };
  if(!mainEl || reduce || !mainEl.animate) return go();
  const a = mainEl.animate([{transform:'none', opacity:1}, {transform:'scale(.6)', opacity:0}], {duration:220, easing:'ease-in', fill:'forwards'});
  a.onfinish = go;
}
function fix3QuietTip(el, icon, name, flag){ try{ if(flag) setDialogueFlag(flag, true); }catch(e){} if(el) el.classList.remove('is-new'); try{ fadeNewBang(el); }catch(e){}
  showSpeechBubble(el, `${icon || ''} ${name || ''}`.trim(), 'fix3-quiet-tip', {hold: 2.2}); }
function applySkirmishSetup(players, node){
  const sc = skirmishCastle(node);
  players[2].hq.shield = sc.shield; players[2].hq.maxShield = sc.shield; players[2].hq.shieldLayers = sc.layers;
  const defs = getCardDefs();
  const leaders = skirmishLeadersOf(node).map(id=> (matchLeaderGrantMap && matchLeaderGrantMap[id]) || id).filter(id=> defs[id]);
  if(leaders.length) players[2].reserveLeaders = leaders.slice();
  if(node && baseKind(node.kind || '') === 'elite' && node.kind !== 'dungeon') players[2].openingExtra = node.kind === 'miniboss' ? 2 : 1;
}
function skirmishTargetWinRate(mapId, node){
  const rc = roadCurveTarget(mapId, node); if(rc) return rc.t;
  const bk = baseKind(node.kind); if(bk==='elite') return .45; if(bk==='boss' || bk==='finalboss') return .35; if(bk==='raidboss') return .2;
  const map = CONQUEST_MAPS.find(m=> m.id===mapId), sk = map ? map.nodes.filter(n=> n.kind==='skirmish') : [];
  const i = Math.max(0, sk.findIndex(n=> n.key===node.key));
  return .85 - .25 * (i / Math.max(1, sk.length - 1));
}
function levelMixDeck(deck, level){
  const mx = levelMix(level), out = []; let carry = 0;
  Object.entries(deck || {}).forEach(([id, k])=>{ k = k | 0; if(k <= 0) return;
    if(!mx.frac){ out.push([id, k, mx.lo]); return; }
    const want = k * mx.frac + carry, hiN = Math.max(0, Math.min(k, Math.round(want))); carry = want - hiN;
    if(k - hiN > 0) out.push([id, k - hiN, mx.lo]); if(hiN > 0) out.push([id, hiN, mx.hi]); });
  return out;
}
function refPreparedSight(mapId, node, no, deck){
  let r = null; try{ r = fightRules(mapId, node); }catch(e){} if(!r || r.dark !== 'absolute') return null;
  const defs = referenceBaseDefs(), first = id=> { const f = cardFirstMapList(defs[id]); return f ? f.n : Infinity; };
  const add = REF_PREPARED_SIGHT.cards.filter(id=> defs[id] && !deck[id] && first(id) <= no).slice(0, REF_PREPARED_SIGHT.max); if(!add.length) return null;
  const out = Object.assign({}, deck), score = id=> skirmishCardScore(defs[id] || {});
  add.forEach(id=>{ const low = Object.keys(out).filter(x=> !add.includes(x)).sort((a, b)=> score(a) - score(b) || (a < b ? -1 : 1))[0]; if(!low) return; if(!--out[low]) delete out[low]; out[id] = 1; });
  return {deck: out, add};
}
function bwDataInit(name, key){ const f = typeof __BW_DATA !== 'undefined' ? __BW_DATA[name] : null; if(f) BW_DATA_LOADED[name] = true; return Object.assign({}, (key ? f && f[key] : f) || {}); }
function skirmishCurveErrText(e){
  if(e && e.unknownCards) return `Couldn't check this fight: its deck names cards the game doesn't know (${e.unknownCards.join(', ')}). A real fight here would fail too.`;
  return `Couldn't check this fight: ${(e && e.message) || e}.`;
}
function artReviewBadgeHTML(d){
  const r = (typeof adminModeEnabled !== 'undefined' && adminModeEnabled) ? artReviewOf(d) : null; if(!r) return '';
  return `<div class="ed-art-badge" title="${escapeAttr(TX('ui.ed-art-rejected-tip', {reason: r.reason || '-'}))}" aria-label="${escapeAttr(TX('ui.ed-art-rejected'))}">🚫</div>`;
}
function edEnemyShownDef(node, id){ return defAtShownLevel(id, edShownLevel(node, id)); }
function mpChanged(kind){ if(kind !== 'status') packIndexReset();   mpListeners.forEach(fn=>{ try{ fn(kind); }catch(e){} }); }
function mpEntry(top){ const e = mapPoolEdits[top]; return mpClean(e && e.pool ? e.pool : ((MAP_POOLS_BASE || {}).maps || {})[top]); }
function mapPoolTiers(mapId){
  const sc = mapPoolScope(mapId), out = (sc.sub && !MP_PARENT_POOL_SUBS.has(mapId)) ? [] : [{key: 'cards', ids: sc.ent.cards, label: TX('ui.mp-t-map')}];
  if(sc.sub){ const sm = mpMapById(mapId); out.push({key: 'sub:' + mapId, sub: mapId, ids: sc.ent.submaps[mapId] || [], label: TX('ui.mp-t-submap', {name: sm ? sm.name : mapId})}); }
  out.push({key: 'special', ids: sc.ent.special, label: TX('ui.mp-t-special')});
  return out;
}
function openSkirmishEditor(){ return ensureGroup("admin").then(()=> openSkirmishEditor.apply(this, arguments)); }
function res3RankEmblemFlight(node, rank){
  if(!rank) return Promise.resolve();
  let r = null; try{ r = node && node.getBoundingClientRect(); }catch(e){}
  if(!ui23Rect(r) || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return Promise.resolve();
  const size = 58, x = r.left + r.width / 2 - size / 2, y = r.top + r.height / 2 - size / 2, top = /^S/.test(rank), a = rank === 'A';
  const o = document.createElement('div'); o.className = 'res3-rank-fly' + (top ? ' ui23-rank-shine' : ''); o.setAttribute('aria-hidden', 'true');
  o.innerHTML = `<span class="rank-hex rank-${escapeAttr(rank)}"><i></i><b>${escapeHtml(rank)}</b></span>`; o.style.transform = `translate(${x}px, ${y}px)`; document.body.appendChild(o);
  try{ if(top) SoundKit.rareRise && SoundKit.rareRise(); else SoundKit.woodKnock && SoundKit.woodKnock(); }catch(e){}
  const T = (dy, sc)=> `translate(${x}px, ${y + dy}px) scale(${sc})`;
  const frames = reducedMotion() ? [{opacity:0}, {opacity:1, offset:.2}, {opacity:1, offset:.7}, {opacity:0}]
    : a ? [{opacity:0, transform:T(0, .4)}, {opacity:1, transform:T(-46, 1.15), offset:.16, easing:'ease-out'}, {transform:T(-34, 1), offset:.26, easing:'ease-in'}, {transform:T(-46, 1.06), offset:.36, easing:'ease-out'}, {transform:T(-38, 1), offset:.46}, {opacity:1, transform:T(-40, 1), offset:.84}, {opacity:0, transform:T(-56, .9)}]
    : top ? [{opacity:0, transform:T(0, .4)}, {opacity:1, transform:T(-48, 1.2), offset:.14, easing:'ease-out'}, {opacity:1, transform:T(-44, 1.08), offset:.3}, {opacity:1, transform:T(-50, 1.08), offset:.72}, {opacity:0, transform:T(-70, 1)}]
    : [{opacity:0, transform:T(0, .4)}, {opacity:1, transform:T(-40, 1.1), offset:.22, easing:'ease-out'}, {opacity:1, transform:T(-44, 1), offset:.6}, {opacity:0, transform:T(-60, .9)}];
  const ms = reducedMotion() ? 900 : a ? 2600 : top ? 3200 : 1500;
  return new Promise(res=>{ const fin = ()=>{ o.remove(); res(); };
    if(!o.animate){ setTimeout(fin, ms); return; } const an = o.animate(frames, {duration: ms, fill: 'forwards'}); an.onfinish = fin; an.oncancel = fin; });
}
function pl2HasMapMoments(mapId){ return pl2LoadMoments().some(x=> x.map === mapId); }
function pl1XpOnMapShow(){
  const p = pl1XpPending; pl1XpPending = null; pl2SaveXpPending(); if(!p || !xpBarReady()) return;
  const to = loadXp().xp; if(!(to > p.from)) return;
  const spec = xpBarSpec(p.from, to), at = xpBarSpec(p.from, p.from); at.gainText = spec.gainText;
  const el = document.createElement('div'); el.className = 'pl1-xp-float'; el.setAttribute('role', 'status'); el.innerHTML = window.FX.F.xpBarHTML(at);
  document.body.appendChild(el);
  { const pl = document.getElementById('cqMapPill'); if(pl && pl.getClientRects().length) el.style.top = Math.round(pl.getBoundingClientRect().bottom + 8) + 'px'; }
  const bar = el.querySelector('.fxf-xp'), calm = reducedMotion() || !fxAtLeast('med') || !hasGsap();
  const done = ()=>{ setTimeout(()=>{ el.classList.add('is-out'); setTimeout(()=>{ el.remove(); refreshLevelBadge(); }, 400); }, calm ? 1600 : 1100); };
  if(!calm) setTimeout(()=>{ try{ SoundKit.xpFill(); }catch(e){} }, 300);
  Promise.resolve(window.FX.F.xpBarFill(bar, spec, {calm, delay:.25, sound: k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} }})).then(done, done);
}
function checkXpMilestones(){
  const x = loadXp(); const have = new Set(x.milestones);
  { const bogus = [...have].filter(id=> /^map:/.test(id) && !conquestMapCleared(id.slice(4)));
    if(bogus.length){ bogus.forEach(id=> have.delete(id)); x.xp = Math.max(0, x.xp - 300*bogus.length); x.milestones = Array.from(have); saveXp(x); refreshLevelBadge(); } }
  const fresh = xpMilestones().filter(m=> !have.has(m.id));
  if(!fresh.length) return;
  fresh.forEach(m=> have.add(m.id));
  x.milestones = Array.from(have); saveXp(x);
  const total = fresh.reduce((t,m)=> t+m.xp, 0);
  awardXp(total, fresh.length===1 ? fresh[0].label : `${fresh.length} milestones`);
  if(!(fresh.length === 1 && fresh[0].id === 'tutorial') && !rel3MomentOn() && !rewardXpBarUp()) showToast(TX('toast.xp', {total, v2: fresh.length===1 ? fresh[0].label : fresh.length + ' milestones'}), 'ok');
}
function dopa2AchvStamp(ids, rush, done){
  if(!dopa2On('achvStamp')) return false;
  const level = dopaFxLevel(), sr = ids.map(id=> (ACHIEVEMENT_DEFS.find(d=> d.id === id) || {}).title || id).join(', ');
  return dopaQueue('claim', ()=>{ const rows = ids.map(id=>{ const t = document.querySelector(`.achv-tile[data-achv-tile="${CSS.escape(id)}"]`), d = ACHIEVEMENT_DEFS.find(a=> a.id === id);
      return t && d ? {el: t.querySelector('.achv-medal'), tile: t, icon: d.icon, tier: d.tier || 1} : null; }).filter(Boolean);
    return FX.V.achvStamp(rows, {level, sr, onImpact: rush, onDone: done}); });
}
function ui25AnimateBadge(el, from, to){
  const bar = el && el.querySelector('.pl-bar > span'), num = el && el.querySelector('.pl-num'); if(!bar || !bar.animate) return;
  const pct = L=> Math.round(L.into / L.need * 100) + '%', ms = 650;
  const run = (a, b, dur, then)=>{ const an = bar.animate([{width:a}, {width:b}], {duration:dur, easing:'ease-out', fill:'forwards'}); an.onfinish = ()=>{ bar.style.width = b; try{ an.cancel(); }catch(e){} if(then) then(); }; };
  if(to.level > from.level){ num.textContent = '⭐ Level ' + from.level; bar.style.width = pct(from);
    run(pct(from), '100%', ms * .6, ()=>{ num.textContent = '⭐ Level ' + to.level; bar.style.width = '0%'; run('0%', pct(to), ms * .8); }); }
  else if(to.level === from.level && to.into > from.into){ bar.style.width = pct(from); run(pct(from), pct(to), ms); }
}
function syncDailyNotices(q){
  q.dailyList = Array.isArray(q.dailyList) ? q.dailyList : [];
  const hour = new Date().getHours();
  DAILY_QUEST_SLOTS.forEach((h, slot)=>{
    if(hour < h || q.dailyList.some(x=> x.slot === slot)) return;
    let qd = rollDailyQuest(q.day, slot, 0);
    for(let k = 1; k < 6 && q.dailyList.some(x=> x.counter === qd.counter && x.goal === qd.goal); k++) qd = rollDailyQuest(q.day, slot, 100 + k);
    qd.base = (q.daily||{})[qd.counter]||0; q.dailyList.push(qd);
  });
  return q;
}
function rewardRush(fromRect, reward, opts){
  opts = opts || {};
  const cx = fromRect.left + fromRect.width/2, cy = fromRect.top + fromRect.height/2;
  const entries = Object.entries(reward || {}).filter(([k, v])=> v > 0 && CURRENCY_META[k]);
  if(opts.xp) entries.push(['xp', opts.xp]);
  if(!entries.length) return Promise.resolve();
  const total = entries.reduce((a, [, v])=> a + v, 0), litter = Array.isArray(opts.litter) && opts.litter.length ? opts.litter : null;
  if(!litter) try{ SoundKit.rewardClaim(); }catch(e){}
  clearTimeout(_rrFade);
  const rows = entries.map(([k, v])=>{
    const glyph = k === 'xp' ? '⭐' : CURRENCY_META[k].glyph;
    const now = k === 'xp' ? 0 : (myCurrencies[k] || 0);
    const row = rewardRushRow(k, glyph, k === 'xp' ? 0 : now - v);
    row._target = (row._target != null ? row._target : row._val) + v; row._gain += v;
    row.querySelector('small').textContent = `+${fmtRushNum(row._gain)}`;
    if(k === 'xp') row.querySelector('b').textContent = 'XP';
    return {k, v, glyph, row};
  });
  const scheduleFade = (ms)=>{ clearTimeout(_rrFade); _rrFade = setTimeout(()=>{ const t = _rrTally; if(!t) return; t.classList.remove('is-in'); t.classList.add('is-out'); setTimeout(()=>{ if(t === _rrTally){ t.remove(); _rrTally = null; } }, 600); }, ms); };
  const settleRow = (k, row)=>{ if(k !== 'xp'){ row._val = row._target; row.querySelector('b').textContent = fmtRushNum(row._val); } };
  const fxl = fxLevel(), low = fxl === 'low';
  if(reducedMotion() || fxl === 'none'){ rows.forEach(({k, row})=> settleRow(k, row)); scheduleFade(2600); return Promise.resolve(); }
  if(!litter) rewardRushStars(cx, cy, opts.big ? 30 : 20);
  const swarm = litter ? litter.length : Math.min(low ? 16 : 48, Math.max(6, Math.min(opts.big ? 48 : 28, Math.round(6 + Math.log2(total + 1) * (opts.big ? 4 : 2.6)))));
  const ics = [];
  rows.forEach(({k, v, glyph, row}, ri)=>{
    const n = litter ? (ri ? 0 : litter.length) : Math.max(low ? 2 : 3, Math.round(swarm * (entries.length === 1 ? 1 : Math.max(0.25, v / total))));
    if(!n){ settleRow(k, row); return; }
    row._pending = (row._pending || 0) + n;
    for(let i = 0; i < n; i++) ics.push({k, glyph, row, per: v / n});
  });
  let sprayEnd = 0;
  ics.forEach((ic, j)=>{
    if(litter){ ic.x = litter[j].x; ic.y = litter[j].y; }
    else { const a = Math.random() * Math.PI * 2, d = 46 + Math.random() * Math.min(150, 60 + swarm * 3); ic.x = cx + Math.cos(a) * d; ic.y = cy + Math.sin(a) * d * .6 + 18; }
    const el = document.createElement('span'); el.className = 'rr-ico'; el.innerHTML = ic.glyph; el.style.left = ic.x + 'px'; el.style.top = ic.y + 'px'; document.body.appendChild(el); ic.el = el;
    if(litter) return;
    const dx = cx - ic.x, dy = cy - ic.y, delay = 40 + j * 14, dur = 420 + Math.random() * 160; sprayEnd = Math.max(sprayEnd, delay + dur);
    el.animate([{transform:`translate(calc(-50% + ${dx.toFixed(1)}px), calc(-50% + ${dy.toFixed(1)}px)) scale(.3)`, opacity:0},
      {transform:`translate(calc(-50% + ${(dx * .5).toFixed(1)}px), calc(-50% + ${(dy * .5 - 60).toFixed(1)}px)) scale(1.15)`, opacity:1, offset:.45},
      {transform:'translate(-50%, -50%) scale(1)', opacity:1, offset:.78}, {transform:'translate(-50%, calc(-50% - 8px)) scale(1)', opacity:1, offset:.88},
      {transform:'translate(-50%, -50%) scale(1)', opacity:1}], {duration:dur, delay, easing:'cubic-bezier(.3,.7,.4,1)', fill:'both'});
  });
  const pull0 = litter ? 80 : sprayEnd + 140;
  if(!low) setTimeout(()=>{ rows.forEach(({row})=>{ if(!row.isConnected) return; const rr = row.getBoundingClientRect();
    for(let q = 0; q < 2; q++){ const ring = document.createElement('span'); ring.className = 'rr-pull'; ring.style.left = (rr.left + 18) + 'px'; ring.style.top = (rr.top + rr.height / 2) + 'px'; document.body.appendChild(ring);
      const a = ring.animate([{transform:'translate(-50%, -50%) scale(.15)', opacity:.9}, {transform:'translate(-50%, -50%) scale(1)', opacity:0}], {duration:700, delay:q * 160, easing:'cubic-bezier(.2,.7,.3,1)', fill:'both'});
      a.onfinish = ()=> ring.remove(); setTimeout(()=> ring.remove(), 1400); } });
    try{ SoundKit.swiftZip && SoundKit.swiftZip(); }catch(e){} }, pull0);
  const rowAt = new Map(); rows.forEach(({row})=>{ const r = row.getBoundingClientRect(); rowAt.set(row, {x: r.left + 18, y: r.top + r.height / 2}); });
  const far = ic=>{ const p = rowAt.get(ic.row); return Math.hypot(p.x - ic.x, p.y - ic.y); };
  let t = pull0 + 160, g = litter ? 90 : 110, lastLand = 0, lastTick = 0, landed = 0, allIn = null;
  const land = ic=>{ if(ic.done) return; ic.done = true; ic.el.remove(); const row = ic.row; row._pending = Math.max(0, (row._pending || 1) - 1); landed++;
    if(ic.k !== 'xp'){ row._val = row._pending ? Math.min(row._target, row._val + ic.per) : row._target; row.querySelector('b').textContent = fmtRushNum(row._val); }
    row.classList.remove('is-bump'); void row.offsetWidth; row.classList.add('is-bump');
    const now = performance.now(); if(now - lastTick > 40){ lastTick = now; try{ SoundKit.chestPing && SoundKit.chestPing(Math.min(13, Math.round(landed * 13 / ics.length))); }catch(e){} }
    if(landed === ics.length){ if(litter) try{ SoundKit.rewardClaim(); }catch(e){} if(allIn) allIn(); } };
  ics.slice().sort((a, b)=> far(b) - far(a)).forEach(ic=>{
    const dep = t; t += g; g = Math.max(26, g * .86); lastLand = dep + 480;
    setTimeout(()=>{ const el = ic.el; if(!el.isConnected) return land(ic); const tr = ic.row.getBoundingClientRect(), tx = tr.left + 18 - ic.x, ty = tr.top + tr.height / 2 - ic.y;
      const len = Math.hypot(tx, ty) || 1, bend = (Math.random() - .5) * Math.min(260, len * .6), mx = tx / 2 - ty / len * bend, my = ty / 2 + tx / len * bend - 60;
      const kf = [{transform:'translate(-50%, -50%) scale(1)', offset:0}, {transform:'translate(-50%, calc(-50% - 12px)) scale(1.12)', offset:.14}];
      for(let i = 1; i <= 7; i++){ const s = (i / 7) * (i / 7), x = 2 * (1 - s) * s * mx + s * s * tx, y = 2 * (1 - s) * s * my + s * s * ty - 12 * (1 - s);
        kf.push({transform:`translate(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px)) scale(${(1.12 - .55 * s).toFixed(2)})`, offset:.14 + .86 * i / 7}); }
      const a = el.animate(kf, {duration:480, easing:'linear', fill:'forwards'}); a.onfinish = ()=> land(ic); setTimeout(()=> land(ic), 1200);
    }, dep);
  });
  scheduleFade(lastLand + 2400);
  return new Promise(res=>{ allIn = res; setTimeout(()=> ics.forEach(land), lastLand + 2500); });
}
function medalsGridHTML(){
  const st = loadLifetimeStats();
  return STAT_MEDALS.map(m=>{ const v = st[m.counter]||0, t = medalTier(m.counter, v), next = m.steps[t+1];
    const pct = next!=null ? Math.round(Math.min(1, v/next)*100) : 100;
    return `<div class="qn-medal tier-${t}" title="${next!=null ? `Next: ${MEDAL_NAMES[t+1]} at ${next.toLocaleString()}` : 'Top medal reached'}">
      <span class="qn-medallion" style="--p:${pct}"><span>${t>=0 ? MEDAL_ICONS[t] : m.icon}</span></span>
      <span class="qn-medal-l">${escapeHtml(m.label)}</span><span class="qn-medal-v">${v.toLocaleString()}${next!=null ? `<small> / ${next.toLocaleString()}</small>` : ''}</span></div>`; }).join('');
}
function saveAbRun(run){ try{ if(run) localStorage.setItem(AB_RUN_KEY, JSON.stringify(run)); else localStorage.removeItem(AB_RUN_KEY); }catch(e){} }
function msUntilNextPvpTicket(){ const t = loadPvpTickets(); return t.count >= PVP_TICKETS_PER_DAY ? null : Math.max(0, (t.at||Date.now()) + PVP_TICKET_REGEN_MS - Date.now()); }
function pickPvpStranger(seed, std){
  let recent = []; try{ recent = JSON.parse(localStorage.getItem(PVP_RECENT_KEY)||'[]'); }catch(e){}
  const lvl = std ? (deckPowerLevel(std, null) || 1) : myPvpDeckLevel();
  const res = Ghosts.matchPvp({rating: rankPoolRating()  , deckLevel: lvl}, pvpCandidates(std ? true : false), seed, recent);
  if(res.opponent){ recent = [res.opponent.owner].concat(recent.filter(o=> o!==res.opponent.owner)).slice(0, 5); try{ localStorage.setItem(PVP_RECENT_KEY, JSON.stringify(recent)); }catch(e){} }
  return res;
}
function saveAndExitAsyncMatch(){ if(matchResultPending(matchState)){ showToast(TX('toast.ed-result-saving')); return; } if(matchState && matchState.resultDecided && !matchState.over){ endMatch(); return; }   SoundKit.stopAll(); saveAsyncMatchState(); matchState = null; renderPlay(); }
function arenaFieldShowcaseHTML(rs){
  const rows = arenaAllRows(rs);
  if(!rows.length) return `<p class="ar3-classic">${escapeHtml(TX('ui.ar-classic'))}</p>`;
  return rows.map((row, i)=>{
    const artKey = row.art || fieldArtKeyOfRow(row, (rs && rs.rules) || {});
    const def = {id:'__fieldcond', name: row.name.replace(/ · .*$/, ''), icon: row.icon, art: fieldArtOf(artKey), rarity:'common', field:{label:'🌿 <span class="fl-w">Environment</span>', title: row.text}};
    const card = matchFieldTileHTML(def, `field-cond env-card biome-${fieldEnvBiome(String(row.key).replace(/^field:/, ''))}`, `aria-hidden="true" style="--i:${i}"`, `<div class="env-line">${escapeHtml(row.short || '')}</div><div class="env-ribbon" aria-hidden="true">Environment</div>`);
    return `<div class="ar3-field" tabindex="0" role="button" aria-expanded="false" data-ar3-field aria-label="${escapeAttr(row.name + ': ' + row.text)}" style="--i:${i}">
      ${card}
      <span class="ar3-tip" role="tooltip"><b>${row.icon} ${escapeHtml(row.name)}</b><span class="ar3-tip-t">${keywordizeHTML(escapeHtml(row.text))}</span></span></div>`;
  }).join('');
}
function wireArenaFieldShowcase(root){
  const items = root.querySelectorAll('[data-ar3-field]'); if(!items.length) return;
  const close = keep=> items.forEach(el=>{ if(el !== keep){ el.classList.remove('is-open'); el.setAttribute('aria-expanded', 'false'); } });
  const open = el=>{ close(el); el.classList.add('is-open'); el.setAttribute('aria-expanded', 'true'); };
  items.forEach(el=>{
    let timer = null, longed = false;
    el.addEventListener('pointerdown', e=>{ if(e.pointerType === 'mouse') return; longed = false; clearTimeout(timer); timer = setTimeout(()=>{ longed = true; open(el); try{ navigator.vibrate && navigator.vibrate(8); }catch(_){} }, 380); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(t=> el.addEventListener(t, ()=> clearTimeout(timer)));
    el.addEventListener('contextmenu', e=>{ if(longed) e.preventDefault(); });
    el.addEventListener('click', ()=>{ if(longed){ longed = false; return; } if(el.classList.contains('is-open')) close(); else open(el); });
    el.addEventListener('keydown', e=>{ if(e.key === 'Escape'){ close(); el.blur(); } else if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); if(el.classList.contains('is-open')) close(); else open(el); } });
  });
  if(!root._ar3Outside){ root._ar3Outside = true; document.addEventListener('pointerdown', e=>{ if(!root.isConnected) return; if(!(e.target.closest && e.target.closest('[data-ar3-field]'))) root.querySelectorAll('[data-ar3-field].is-open').forEach(el=>{ el.classList.remove('is-open'); el.setAttribute('aria-expanded', 'false'); }); }, true); }
}
function towerNeedsLumber(deck, defs){ let n = 0, sum = 0, big = 0, src = false;
  Object.entries(deck).forEach(([id, k])=>{ const d = defs[id]; if(!d) return; const c = d.cost||0; n += k; sum += k * c; if(c >= 3) big += k; if(isLumberSource(d)) src = true; });
  return !src && n > 0 && (big >= 3 || sum / n >= 2); }
function applyNodeEdits(){
  try{ const p1 = nodeEdits.m1 && nodeEdits.m1.patches; if(p1 && (p1.tutorial || p1.tutorial2)){ const t = nodeEdits.mtut = nodeEdits.mtut || {}; t.patches = t.patches || {}; ['tutorial','tutorial2'].forEach(k=>{ if(p1[k] && !t.patches[k]) t.patches[k] = p1[k]; delete p1[k]; }); } }catch(e){}
  CONQUEST_MAPS.forEach((map, mi)=>{
    const bmap = c13IsAdminMap(map) ? C13_ADMIN_BASE.find(x=> x.id === map.id) : CONQUEST_MAPS_BASELINE[mi];
    const base = bmap ? JSON.parse(JSON.stringify(bmap.nodes)) : [];
    const ed = nodeEdits[map.id] || {};
    const nodes = base.slice(); JSON.parse(JSON.stringify(ed.added||[])).forEach(a=>{ const b = a && nodes.find(n=> n.key === a.key); if(b) Object.assign(b, a); else nodes.push(a); });
    nodes.forEach(n=>{ const p = (ed.patches||{})[n.key]; if(p) Object.assign(n, stripRuntimeNodeFields(JSON.parse(JSON.stringify(p)))); });
    map.nodes.length = 0; nodes.forEach(n=> map.nodes.push(n));
    if(c13IsAdminMap(map)) c13ApplyTexts(map);
  });
  try{ applyRoadKinds(); }catch(e){}
  try{ applyAmbushNode(); }catch(e){}
  try{ refreshHiddenSkirmishes(); }catch(e){}
  try{ applyJumperSkirmishes(); }catch(e){}
}
function refreshHiddenSkirmishes(){
  const progress = loadConquestProgress(), st = hiddenState(), fresh = [];
  HIDDEN_SKIRMISHES.forEach(h=>{
    const map = CONQUEST_MAPS.find(m=> m.id === h.map); if(!map) return;
    const i = map.nodes.findIndex(n=> n.key === h.node.key), show = hiddenSkirmishShown(h, progress, st);
    if(!show){ if(i >= 0 && map.nodes[i].secret) map.nodes.splice(i, 1); return; }
    if(!st.found[h.node.key] && !(typeof adminModeEnabled !== 'undefined' && adminModeEnabled) && isMapUnlocked(map, progress)){ st.found[h.node.key] = Date.now(); fresh.push(h); }
    if(i >= 0) return;
    const plain = Object.assign({}, map, {nodes: map.nodes.filter(n=> !n.secret)}), ps = mapNodePositions(plain), ri = plain.nodes.findIndex(n=> n.key === h.near), ref = ps[ri] || {x:50, y:50};
    const pos = {x: Math.max(6, Math.min(94, ref.x + (h.dx||0))), y: Math.max(8, Math.min(92, ref.y + (h.dy||0)))};
    const patch = cleanSecretPatch(((nodeEdits[h.map]||{}).patches||{})[h.node.key]);
    map.nodes.push(Object.assign(JSON.parse(JSON.stringify(h.node)), {hidden:true, secret:true, requires: secretDesignedLinks(h.map, h.node.key), fixedPos: pos, revealHint: h.hint || ''}, patch));
  });
  if(fresh.length) saveHiddenState(st);
  return fresh;
}
function cleanSecretPatch(p){
  if(!p || typeof p !== 'object') return {};
  const c = stripRuntimeNodeFields(JSON.parse(JSON.stringify(p))), legacy = SECRET_RUNTIME_FIELDS.some(k=> k in c);
  SECRET_RUNTIME_FIELDS.forEach(k=>{ delete c[k]; });
  if(legacy && Array.isArray(c.requires) && !c.requires.length) delete c.requires;
  return c;
}
function resolveSecretLinks(map, optional){
  if(!map) return; const here = new Set(map.nodes.map(n=> n.key)), skip = optional || new Set();
  const expand = (keys, seen)=>{ const out = [];
    keys.forEach(k=>{ const gone = (!here.has(k) || skip.has(k)) && secretEntryOf(map.id, k);
      if(!gone){ out.push(k); return; } if(seen.has(k)) return; seen.add(k);
      const n = map.nodes.find(x=> x.key === k), via = n && Array.isArray(n._designRequires) ? n._designRequires : secretCurrentLinks(map.id, k);
      expand(via, seen).forEach(x=> out.push(x)); });
    return [...new Set(out)]; };
  map.nodes.forEach(n=>{ if(!Array.isArray(n.requires) && !Array.isArray(n._designRequires)) return;
    if(!Array.isArray(n._designRequires)) n._designRequires = n.requires.slice();
    n.requires = skip.has(n.key) ? n._designRequires.slice() : expand(n._designRequires, new Set([n.key])); });
}
function applyRoadKinds(){
  const mains = CONQUEST_MAPS.filter(m=> !m.sub);
  mains.forEach((m, i)=>{ if(m.endless) return;   const nodes = (m.nodes||[]).filter(n=> n.ender || (n.kind !== 'tutorial' && !/raidboss|worldboss|megaraid|dungeon/.test(n.kind||''))); if(!nodes.length) return;
    const old = nodes.find(n=> n.ender) || nodes.slice().reverse().find(n=> /^(boss|finalboss|subboss)$/.test(n.kind||'')) || nodes[nodes.length - 1];
    (m.nodes||[]).forEach(n=>{ if(n.ender && n !== old) delete n.ender; if(n.preEnder && n !== old) delete n.preEnder; });
    old.ender = true; old.kind = roadEnderKind(i);
    if(i >= 50 && i % 10 === 0){ const before = nodes.filter(n=> n !== old).pop(); if(before){ before.preEnder = true; before.kind = 'boss'; } } });
}
function conquestDeckFree(map, node){
  const n = map ? mapNumberOf(map.id) : null, r = node && node.revealDeck;
  return n != null && n <= 5 && !(r && r !== 'win' && rankAtLeast(r, 'A'));
}
function mfxPatch(layer, kind, w, h){
  const el = document.createElement('i'); el.className = 'mfx-patch ' + kind; el._w = w; el._h = h; layer.appendChild(el); return el;
}
function mapGatePos(taken, from){
  let at = from, best = -Infinity;
  for(let y = 10; y <= 90; y += 8) for(let x = 10; x <= 90; x += 8){ const s = 4 * Math.min(22, ...taken.map(q=> Math.hypot(x - q.x, (y - q.y) * .8))) - Math.hypot(x - from.x, (y - from.y) * .8); if(s > best){ best = s; at = {x, y}; } }
  return at;
}
function findConquestNode(mapId, nodeKey){
  const map = CONQUEST_MAPS.find(m=>m.id===mapId); if(!map) return null;
  const node = map.nodes.find(n=>n.key===nodeKey);
  if(!node){ const pro = PRO_KEY_RE.test(nodeKey || '') ? findProFight(nodeKey) : null; return pro && pro.map.id === mapId ? pro : null; }
  return {map, node};
}
function skirmYouDraw(map, node, choice){
  if(choice === 'my') return {set: 'my', label: TX('ui.ui10-my-deck'), rank: null, of: null};
  let rs = null; try{ rs = refSetFor(choice, map.id, node); }catch(e){}
  if(!rs) return {set: choice, label: refSetLabelTX(choice), rank: null, of: null};
  const mu = refMultiOf(choice);
  if(!mu) return {set: choice, label: rs.label || refSetLabelTX(choice), rank: null, of: null};
  const list = (mu.set.decks || {})[rs.deckMap] || [], ratings = list.map(e=> skirmRefRating(e.parts)), mine = ratings[rs.pick - 1];
  const rank = mine == null ? null : 1 + ratings.filter((r, i)=> r > mine || (r === mine && i < rs.pick - 1)).length;
  return {set: mu.id + '-' + rs.pick, label: rs.label, rank, of: list.length};
}
function skirmRankHTML(r, of){ if(r == null) return '';
  const tip = TX('ui.ui12-deck-rank-tip', {r: skirmRankLabel(r), n: of || '?'});
  return `<span class="ui12-drank" data-rank="${r >= 5 ? '5' : r}" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}"><i aria-hidden="true"></i><b>${escapeHtml(skirmRankLabel(r))}</b></span>`; }
function proDeepLinkGo(){
  const key = proDeepLinkKey(); if(!key) return false;
  try{ history.replaceState(null, '', location.pathname + location.search); }catch(e){}
  if(!loadTutorialDone()){ showToast(TX('ui.pro-tutorial-first'), 'warn'); return false; }
  return pl2ProPreview(key);
}
function hashStr(s){
  let h = 2166136261;
  for(let i=0;i<s.length;i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h>>>0);
}
function loadPawnSpots(){ try{ return JSON.parse(localStorage.getItem(MAP_PAWN_KEY) || '{}') || {}; }catch(e){ return {}; } }
function mapPawnRoute(graph, positions, map, fromKey, toKey){
  if(fromKey === toKey) return {path:[fromKey], len:0};
  const len = pts=>{ let s = 0; for(let i = 1; i < pts.length; i++) s += Math.hypot(pts[i].x - pts[i-1].x, pts[i].y - pts[i-1].y); return s; };
  const dist = {[fromKey]:0}, prev = {}, done = new Set();
  for(;;){
    let u = null; Object.keys(dist).forEach(k=>{ if(!done.has(k) && (u === null || dist[k] < dist[u])) u = k; });
    if(u === null) return null; if(u === toKey) break; done.add(u);
    (graph[u] || []).forEach(e=>{ const nd = dist[u] + len(e.pts); if(dist[e.to] == null || nd < dist[e.to]){ dist[e.to] = nd; prev[e.to] = u; } });
  }
  const path = [toKey]; while(path[0] !== fromKey) path.unshift(prev[path[0]]);
  return {path, len: dist[toKey]};
}
function dungeonGateOk(mapId){ return loadDungeonTickets().n > 0; }
function dungeonSweepBtnHTML(map){
  const node = dungeonSweepNode(map); if(!node) return '';
  if(!isPremiumPlayer()) return `<button type="button" class="btn dg-sweep is-locked" data-dungeon-sweep="${escapeAttr(map.id)}" aria-disabled="true" title="${escapeAttr(TX('ui.dungeon-sweep-locked'))}">${escapeHtml(TX('ui.dungeon-sweep'))} <span class="premium-badge">${escapeHtml(TX('ui.premium-badge'))}</span></button>`;
  if(dungeonTicketsLeft() <= 0) return `<button type="button" class="btn dg-sweep is-nokeys" data-dungeon-sweep="${escapeAttr(map.id)}" data-nokeys="1" aria-disabled="true" title="${escapeAttr(dungeonNoKeysText())}">${escapeHtml(TX('ui.dungeon-sweep'))}</button>`;
  return `<button type="button" class="btn dg-sweep" data-dungeon-sweep="${escapeAttr(map.id)}" aria-haspopup="true" title="${escapeAttr(TX('ui.dungeon-sweep-tip', {floor: node.floor, e: nodeEnergyCost(map, node) || 1}))}">${escapeHtml(TX('ui.dungeon-sweep'))}</button>`;
}
function gdNameOfPeer(id){ const r = GD.s && GD.s.room; const i = r ? r.seats.findIndex(x=> x && x.peerId === id) : -1; return i >= 0 ? gdSeatName(i) : 'Player'; }
async function gdRoundOnPage(m){
  if(m._aiActedRound !== m.round){ m._aiActedRound = m.round; fightSafe(aiActNow, 'aiActNow'); }
  fightSafe(renderBoard, 'renderBoard'); fightSafe(renderHand, 'renderHand'); fightSafe(updateControlsDisabled); fightSafe(renderHUD, 'renderHUD');
  try{ await waitForBoardEntrances(1400); }catch(e){}
  try{ await replayAiArrivalEvents(m); }catch(e){}
  await sleep(180);
  await resolveRound();
  GD.turnAt = performance.now();
  gdRenderCoopBar();
  if(m.over || m.resultDecided){ const w = m.winner; return {over: true, winner: w, reason: m.endReason === 'raidTime' ? 'time' : w === 1 ? 'castle' : 'party'}; }
  return {over: null};
}
function fightEnergyCost(mapOrId, node){ if(towerFloorCleared(node) || freeRetry(mapOrId, node)) return 0; return nodeEnergyCost(mapOrId, node) || 1; }
function placePlayFullHud(){
  const wrap = document.getElementById('appWrap'), view = document.getElementById('view-play'); if(!wrap || !view) return;
  wrap.classList.add('cq-hud');
  const tabs = view.querySelector('.play-subtabs-row .play-subtabs');
  wrap.classList.toggle('cq-no-tabs', !tabs || tabs.hidden);
  syncSubtabsFade(tabs);
  view.style.setProperty('--cq-top', '0px');
}
function rankEmblemHTML(rank, cls){ return rank ? `<span class="rank-hex rank-${escapeAttr(rank)} ${cls || ''}" role="img" aria-label="${escapeAttr(TX('ui.rw-needs-rank', {rank}))}"><i aria-hidden="true"></i><b aria-hidden="true">${escapeHtml(rank)}</b></span>` : ''; }
function pl1SwappedOut(){ try{ return new Set(JSON.parse(localStorage.getItem(PL1_SWAPPED_OUT_KEY) || '[]')); }catch(e){ return new Set(); } }
function mapBossNode(map){
  if(map.endless || map.tower || map.sub || map.id === 'mtut') return null;
  const fb = map.nodes.filter(n=> baseKind(n.kind || '') === 'finalboss'), bs = map.nodes.filter(n=> baseKind(n.kind || '') === 'boss');
  return fb[fb.length - 1] || bs[bs.length - 1] || null;
}
async function liveRefreshRaidParts(raidId, cycle){
  if(!sbClient || LiveData.available===false) return false;
  const key = raidId+':'+cycle, cur = liveRaidParts[key];
  if(cur && Date.now() - cur.at < 60*1000) return false;
  liveRaidParts[key] = Object.assign({}, cur || {}, {at: Date.now(), rows: cur ? cur.rows : []});
  try{
    const inst = myRaidInstance({id: raidId}, cycle), data = []; let error = null;
    const since = net1RaidSince(cur, inst, Date.now());
    for(let from = 0; from < RAID_LIVE_MAX_ROWS; from += RAID_LIVE_PAGE){
      let q = sbClient.from('raid_week_attempts').select('id, boss_id, owner_id, display_name, damage, fought_at').eq('cycle', cycle);
      q = inst > 1 ? q.like('boss_id', raidId + ':%@' + inst) : q.like('boss_id', raidId + ':%').not('boss_id', 'like', '%@%');
      if(since) q = q.gte('fought_at', since);
      const res = await q.order('fought_at', {ascending:true}).order('id', {ascending:true}).range(from, from + RAID_LIVE_PAGE - 1);
      if(res.error){ error = res.error; break; } (res.data || []).forEach(r=> data.push(r)); if(!res.data || res.data.length < RAID_LIVE_PAGE) break;
    }
    if(error && !data.length){ if(liveTableMissing(error)) LiveData.available = false; if(!cur || !cur.full){ liveRaidParts[key].failed = (Number(liveRaidParts[key].failed) || 0) + 1; return true; } return false; }
    LiveData.available = true;
    const got = (data||[]).map(r=>{ const k = RaidM.parsePartKey(r.boss_id); return {raidId, part: k.part, instance: k.instance, cycle, owner: r.owner_id, name: r.display_name, contribution: r.damage, at: Date.parse(r.fought_at)||0, live:true, sid: r.id}; });
    const rows = since ? net1RaidMerge(cur.rows, got) : got;
    liveRaidParts[key] = {at: Date.now(), rows, inst, full: since ? cur.full : Date.now(), maxAt: rows.reduce((m, r)=> r.sid && r.at > m ? r.at : m, 0)};
    try{ await Promise.all([liveRefreshRaidRestarts(raidId, cycle), liveRaidInstance({id: raidId}, cycle, false)]); }catch(e){}
    if(myRaidInstance({id: raidId}, cycle) !== inst) liveRaidParts[key].at = 0;
    return true;
  }catch(e){ if(!cur || !cur.full){ liveRaidParts[key].failed = (Number(liveRaidParts[key].failed) || 0) + 1; return true; } return false; }
}
async function liveRaidInstance(def, cycle, join){
  if(typeof sbClient === 'undefined' || !sbClient || !cloudUserId) return false;
  const key = def.id + ':' + cycle + (join ? ':join' : ':read'); if(raidInstanceAsked[key]) return false; raidInstanceAsked[key] = true;
  try{ let n = 0;
    if(join){ const { data, error } = await sbClient.rpc('join_raid_instance', {p_raid_id: def.id, p_cycle: cycle}); if(error) return false; n = Number(data) || 0; }
    else { const { data, error } = await sbClient.from('raid_instance_members').select('instance').eq('raid_id', def.id).eq('cycle', cycle).eq('owner_id', cloudUserId).limit(1);
      if(error || !data || !data.length) return false; n = Number(data[0].instance) || 0; }
    if(n >= 1 && n !== myRaidInstance(def, cycle)){ setMyRaidInstance(def, cycle, n); return true; }
  }catch(e){}
  return false;
}
function showRaidClaimScreen(spec){
  if(!raidClaimScreenReady()) return Promise.resolve();
  const calm = reducedMotion() || !fxAtLeast('med') || !hasGsap();
  try{ return window.FX.F.raidClaimScreen(spec, {calm, locale: raidLocale(), openCard: openRaidRewardCard, covered: raidRewardCardOpen  , sound:(n, ...a)=>{ try{ if(typeof SoundKit[n] === 'function') SoundKit[n](...a); }catch(e){} }}); }catch(e){ console.warn('raid claim screen', e); return Promise.resolve(); }
}
function raidRewardCardOpen(){ const ov = typeof document !== 'undefined' && document.getElementById('cardDetailOverlay'); return !!(ov && !ov.hidden && ov.classList.contains('rw3-over')); }
function raidClaimRowHTML(c, i, raidId){
  const kill = c.reward.kind === 'kill';
  return `<div class="r2-claim">🎁 ${escapeHtml(kill ? TX('ui.raid-claim-kill') : TX('ui.raid-claim-held'))}${c.reward.strong ? ` <span class="r2-strong">${escapeHtml(TX(c.reward.leading ? 'ui.raid-leading' : 'ui.raid-strong'))}</span>` : ''}${c.rank ? ' ' + raidRankBadgeHTML(c.rank.rank, c.rank.won) : ''}${raidTotalRankBadgeHTML(c.mine) ? ' ' + raidTotalRankBadgeHTML(c.mine) : ''  } <button type="button" class="btn small primary" data-raid-claim="${i}"${raidId ? ` data-raid-id="${escapeAttr(raidId)}"` : ''}>${escapeHtml(TX('ui.raid-claim'))}</button></div>`;
}
function raidShieldNow(def, st){ if(!RaidM || !RaidM.raidShield || !def) return 0; let n = 0;
  ((st && st.parts) || []).forEach(ps=>{ if(ps.locked || ps.defeated) return; n = Math.max(n, RaidM.raidShield(raidDefScaled(def), st, ps.id).shield); }); return n; }
function raidBossBR(def, f, b){
  const defs = Object.assign({}, getCardDefs(), (b && b.overlay) || {}), cfg = (b && b.cfg) || {}, deck = cfg.deck || (f && f.deck) || {};
  const rows = Math.max(1, (cfg.rows || 3) | 0), n = Object.values(deck).reduce((a, c)=> a + (c|0), 0);
  const perDeck = n ? Object.keys(deck).reduce((t, id)=> t + (deck[id]|0) * raidCardBR(id, defs), 0) * (DECK_SIZE / n) : 0;
  const P2 = b && b.players && b.players[2], start = P2 ? P2.row.left.concat(P2.row.center, P2.row.right, ...(P2.reserve || []).map(r=> Object.values(r))) : [];
  const setUp = start.reduce((t, c)=> t + (deck[String(c.defId).split('~')[0]] ? 1 : 2) * raidCardBR(c.defId, defs), 0);
  const rounds = (f && f.rounds) || cfg.rounds || 20, unit = b && b.bossUnitId && defs[b.bossUnitId], bonus = Math.max(0, (b && b.bossHpBonus) | 0);
  const bossUnitN = unit ? [...RAID_BOSS_UNIT_ROUNDS].filter(r=> r <= rounds).length : 0;
  const bossUnits = unit ? bossUnitN * ratingWeightOf(unit) * ratingLevelFactor(cardBaseLevel(CARD_DEFS_BASELINE[unit.bossUnitOf] || defs[unit.bossUnitOf] || unit)) * (1 + bonus / Math.max(1, unit.health || 1)) : 0;
  const pool = (b && b.commonPool) || [], ro = Object.assign({}, (RaidM && RaidM.REINFORCE) || {max:2, from:2, every:1}, ((def || {}).tuning || {}).reinforce || {});
  let commonN = 0; if(pool.length) for(let r = Math.max(1, ro.from | 0); r <= rounds; r++){ if(ro.every > 1 && (r - ro.from) % Math.round(ro.every) !== 0) continue; commonN += Math.max(0, ro.max | 0); }
  const commons = commonN * (pool.length ? pool.reduce((t, id)=> t + raidCardBR(id, defs), 0) / pool.length : 0);
  const decks = rows * perDeck;
  return {total: Math.max(0, Math.round(decks + setUp + bossUnits + commons)), rows, perDeck: Math.round(perDeck), decks: Math.round(decks), setUp: Math.round(setUp), setUpCards: start.length,
    bossUnits: Math.round(bossUnits), bossUnitN, hpBonus: bonus, commons: Math.round(commons), commonN};
}
function raidStaggerMs(){ return Math.max(18, Math.round((raidLowFx() ? RAID_COLUMN_STAGGER_LOW_MS : RAID_COLUMN_STAGGER_MS) / raidSpeedOf())); }
function raidColUnits(pl, eng, col){ return eng.allBoardCards(pl).filter(c=> c.hp > 0 && c.slot === col).concat((pl.reserve||[]).map(row=> row[col]).filter(c=> c && c.hp > 0)); }
function raidBestRankOf(def, cycle, g){
  let best = null, won = false; const me = myGhostOwnerId();
  raidOwnAttempts(def, cycle).forEach(a=>{ if(a.owner && a.owner !== me) return; const t = Number(a.at) || 0; if(g && (t < g.start || t >= g.end)) return;
    if(a.overwhelmed) won = true; if(a.rank && (!best || RANK_ORDER.indexOf(a.rank) > RANK_ORDER.indexOf(best))) best = a.rank; });
  return best ? {rank: best, won} : null;
}
function tutorialKeepSkills(st){
  const cfg = tutorialCfg || {}, k = st >= 2 ? cfg.keepSkills2 : cfg.keepSkills1;
  return Array.isArray(k) ? k : (st >= 2 ? ['swarm', 'hiveMind'] : []);
}
function tutorialPlainDeck(deck, st){ const out = {};
  Object.entries(deck || {}).forEach(([id, n])=>{ let o = null; try{ o = tutorialLevel0Def(id); }catch(e){ o = null; }
    if(o){ matchDefsOverlay[o.id] = o; out[o.id] = (out[o.id] || 0) + n; } else out[id] = (out[id] || 0) + n; });
  return out; }
function isEggChoiceDef(d){ return !!(isBabyLevelDef(d) && d.hatchInto); }
function lossTitle(m){
  try{ const h = m.players[2].hq; if(h.hp / h.maxHp <= 0.25) return TX('results.better-luck-next-time'); }catch(e){}
  return 'Defeat!';
}
function pickGladiatorLeader(deckCounts, preferredId, targetPower){
  const defs = getCardDefs();
  if(preferredId && defs[preferredId]) return {defId:preferredId, fromDeck:false};
  let best = null, bestScore = -Infinity;
  const target = targetPower ? targetPower*1.15 : null;
  Object.keys(deckCounts||{}).forEach(id=>{
    const d = defs[id]; if(!d || !(!d.cardType || d.cardType === 'unit') || !(deckCounts[id]>0)) return;
    const p = gladiatorPower(d);
    const score = target==null ? p + (d.attack||0)/100 : -Math.abs(p - target) + p/1000;
    if(score>bestScore){ bestScore = score; best = id; }
  });
  return best ? {defId:best, fromDeck:true} : null;
}
function legacyLevelForGain(g){ if(!(g > 0)) return 1; const pts = LEGACY_LEVEL_GAIN;
  for(let i = 1; i < pts.length; i++) if(g <= pts[i][0]) return pts[i-1][1] + (g - pts[i-1][0]) / (pts[i][0] - pts[i-1][0]) * (pts[i][1] - pts[i-1][1]); return 11; }
function bosslvl1LevelOf(e){ let l = 0; while(l < 10 && e >= bosslvl1StepDust(l)){ e -= bosslvl1StepDust(l); l++; } return l >= 10 ? 10 : Math.round((l + e / bosslvl1StepDust(l)) * 100) / 100; }
function rivalTauntFor(map, node){
  if(node.taunt) return node.taunt;
  const bkd = baseKind(node.kind||''); const kind = /boss/.test(bkd) ? (bkd==='raidboss' ? 'raidboss' : 'boss') : (bkd==='elite' ? 'elite' : 'skirmish');
  const people = node.people || peopleOfDeck(node.deck);
  const pb = PEOPLE_TAUNTS[people] || {};
  const bank = (pb[kind==='raidboss' ? 'boss' : kind] && pb[kind==='raidboss' ? 'boss' : kind].length) ? pb[kind==='raidboss' ? 'boss' : kind] : RIVAL_TAUNTS[kind]; let h = 0; const k = (map ? map.id : '') + ':' + node.key;
  for(let i=0;i<k.length;i++) h = (h*31 + k.charCodeAt(i)) >>> 0;
  return bank[h % bank.length];
}
function ui35UseSigs(d){
  const out = new Map(); if(!d || typeof eng35FusedKey !== 'function') return out;
  const add = (k0, v)=>{ if(!skillValOn(v)) return; const f = eng35FusedKey(k0), gk = typeof eng35GivesKeyOf === 'function' ? eng35GivesKeyOf(f) : null; if(f === k0 && !(gk === k0 || (v && typeof v === 'object'))) return; if(!out.has(f)) out.set(f, new Set()); out.get(f).add(k0 + ':' + JSON.stringify(v)); };
  const e = d.effects || {}; Object.keys(e).forEach(k=> add(k, e[k]));
  const ls = d.levelSkills || {}; Object.keys(ls).forEach(L=>{ const o = ls[L] || {}; Object.keys(o).forEach(k=> add(k, o[k])); });
  return out;
}
function ms1Act(){ return ensureGroup("admin").then(()=> ms1Act.apply(this, arguments)); }
function mapui2Range(mapId){
  try{ const n = mapNumberOf(mapId); if(n == null || n < 0) return null; const lv = [referencePlayerLevel(n)], e = EARLY_ENEMY_LEVEL[n];
    if(e) lv.push(...e); else if(n >= ROAD_LEVEL_CURVE.enemySchedule.firstMap) lv.push(roadEnemyScheduleLevel(n, 0), roadEnemyScheduleLevel(n, 1));
    return {lo: Math.floor(Math.min(...lv)), hi: Math.min(MAPUI2_TOP, Math.ceil(Math.max(...lv)))};
  }catch(e){ return null; }
}
function mapskDecorate(html, cls, pills){ return html.replace('class="ui19-sk', 'class="ui19-sk ' + cls).replace(/<\/span><\/li>$/, (pills || '') + '</span></li>'); }
function applyCloudReward3(r){
  const localAt = rw3State.localAt || 0, cloudAt = Date.parse(r.updated_at || '') || 0;
  if(localAt && localAt > cloudAt){ setTimeout(()=>{ if(cloudCardAdmin) rw3Publish(); }, 4000); return; }
  const d = (!r.deleted && r.data) || {}, o = x=> (x && typeof x === 'object' && !Array.isArray(x)) ? x : {}, lists = x=>{ const out = {}; Object.entries(o(x)).forEach(([k, l])=>{ if(Array.isArray(l)) out[k] = l.filter(i=> typeof i === 'string' && i); }); return out; };
  rw3State = {r: lists(d.r), f: lists(d.f), node: o(d.node), n: o(d.n), localAt: 0};
  try{ localStorage.setItem(RW3_KEY, JSON.stringify(rw3State)); }catch(e){} rw3Refresh();
}
function applyCloudMapPicks(top, r){
  const localAt = (ui37Picks[top] && ui37Picks[top].localAt) || 0, cloudAt = Date.parse(r.updated_at || '') || 0;
  if(localAt && localAt > cloudAt){ setTimeout(()=>{ if(cloudCardAdmin) ui37Publish(top); }, 4000); return; }
  if(r.deleted || !r.data){ const f = ui37FileEntry(top); if(f) ui37Picks[top] = f; else delete ui37Picks[top]; }   else ui37Picks[top] = {yes: ui37Arr(r.data.yes), no: ui37Arr(r.data.no), t: (r.data.targets && typeof r.data.targets === 'object') ? r.data.targets : {}, after: typeof r.data.after === 'string' ? r.data.after : '', localAt: 0};
  ui37Save(); ui37Notify(); ceRefreshMapChips();
}
function ui39PlainTileHTML(id, defs, why, x){
  const dd = defs[id], pt = dd ? basicPackTierOf(dd) : 0; x = x || {};
  const pack = pt && !(!adminModeEnabled && isCardHiddenForPlayer(dd)) ? `<b class="rv2-pill is-pack" title="${escapeAttr(packTierName(pt) || TX('ui.rw5-where-pack-later'))}">📦 ${escapeHtml(TX('ui.pk1-in-pack', {n: pt}))}</b>` : '';
  return `<span class="rv1-tile is-ui39${x.cls ? ' ' + x.cls : ''}" data-rv-id="${escapeAttr(id)}" data-rv-sec="ui39" data-rv-kind="ui39"${x.attrs || ''}${x.title ? ` title="${escapeAttr(x.title)}"` : ''}>${x.mark || ''}${vis4MapCardTilesHTML([id], defs, {packs: true, large: true, power: true, why})}<span class="rv2-pills">${ui13IsBaby(id, defs) ? `<b class="rv2-pill is-baby" title="${escapeAttr(TX('ui.ui13-tip-baby'))}">${escapeHtml(TX('ui.ui13-tag-baby'))}</b>` : ''}${ux8IsStarter(id, defs) ? `<b class="rv2-pill is-starter" title="${escapeAttr(TX('ui.ux8-tip-starter'))}">${escapeHtml(TX('ui.ux8-tag-starter'))}</b>` : ''}${pack}${rw3PillHTML(id, dd)}${x.pills || ''}</span></span>`;
}
function ar1Publish(mapId){
  clearTimeout(ar1Timers[mapId]);
  ar1Timers[mapId] = setTimeout(async ()=>{ try{ if(typeof cloudCardAdmin !== 'undefined' && cloudCardAdmin) await cloudWriteCardOverride('__cfg:card-wants:' + mapId, {data: {kind: 'card-wants', mapId, mapNo: mapNumberOf(mapId), wants: ar1WantsOf(mapId)}, deleted: false, deleted_snapshot: null}); }catch(e){} }, 500);
}
function ui44ProsSubs(){ return (typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : []).filter(m=> ui44IsSub(m.id)); }
function packfac1Outside(defs){
  const ok = ui29Ok(defs), out = [];
  Object.keys(defs).forEach(id=>{ if(!ok(id)) return; const s = cardSourceOf(defs[id]); if(s.kind === 'pack' && Number(s.tier) === 11) return; out.push(id); });
  return out;
}
function ui29OpenPicker(ov, l){
  ov.querySelectorAll('.ff9-picker').forEach(e=> e.remove());
  const defs = getCardDefs(), ok = ui29Ok(defs), has = new Set(ui29ListCards(l, defs).concat(ui29AddedOf(l.plan)));
  const all = Object.keys(defs).filter(ok).sort((a, b)=> String(defs[a].name).localeCompare(String(defs[b].name)));
  const box = document.createElement('div'); box.className = 'ff9-picker'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', TX('ui.ff9-picker-title'));
  box.innerHTML = `<div class="ff9-pk-head"><b>${escapeHtml(TX('ui.ff9-picker-title'))}</b><button type="button" class="modal-close-btn ff9-pk-x" aria-label="Close">✕</button></div><input data-text-filter type="search" class="ff9-pk-q" autocomplete="off" placeholder="${escapeAttr(TX('ui.ff9-search'))}" aria-label="${escapeAttr(TX('ui.ff9-search'))}"><div class="ff9-pk-list" role="listbox"></div>`;
  ov.querySelector('.pk1-mc-modal').appendChild(box);
  const q = box.querySelector('.ff9-pk-q'), list = box.querySelector('.ff9-pk-list');
  const draw = ()=>{ const t = q.value.trim().toLowerCase(), hit = all.filter(id=> !t || String(defs[id].name).toLowerCase().includes(t)).slice(0, 60);
    list.innerHTML = hit.length ? hit.map(id=>{ const h = has.has(id); return `<button type="button" class="ff9-pk-row${h ? ' is-has' : ''}" data-ff9-id="${escapeAttr(id)}"${h ? ' disabled' : ''}><span>${escapeHtml(defs[id].name)}</span><small>${escapeHtml(String(defs[id].rarity || ''))}${h ? ' · ' + escapeHtml(TX('ui.ff9-already')) : ''}</small></button>`; }).join('') : `<p class="panel-sub">${escapeHtml(TX('ui.ff9-no-match'))}</p>`; };
  q.addEventListener('input', draw); draw();
  box.querySelector('.ff9-pk-x').onclick = ()=> box.remove();
  box.addEventListener('keydown', e=>{ if(e.key === 'Escape'){ e.stopPropagation(); box.remove(); } });
  list.addEventListener('click', e=>{ const r = e.target.closest('.ff9-pk-row'); if(!r || r.disabled) return;
    const id = r.dataset.ff9Id, a = ui29AddedOf(l.plan); if(!a.includes(id)) a.push(id); ui29Added[l.plan] = a; ui29Save(); has.add(id);
    r.disabled = true; r.classList.add('is-has'); ui29Draw(ov, l.key, true); });
  try{ q.focus(); }catch(e){}
}
function sbLoad(){ const def = Object.assign({}, SB_V3_DEFAULTS, {skills:SB_DEFAULT_SKILLS, halfMiss:SB_HALF_MISS});
  let saved = null; try{ saved = JSON.parse(localStorage.getItem(SB_KEY)||'null'); }catch(e){}
  if(!saved){ for(const k of [SB_KEY_V5, SB_KEY_V3, SB_KEY_V2]){ try{ const old = JSON.parse(localStorage.getItem(k)||'null'); if(old){ saved = {}; if(old.skills) saved.skills = old.skills; if(old.halfMiss) saved.halfMiss = old.halfMiss; break; } }catch(e){} } }
  const out = Object.assign(def, saved && typeof saved === 'object' ? saved : {});
  if(Array.isArray(SKILL_COSTS_TABLE.halfMiss)) out.halfMiss = SKILL_COSTS_TABLE.halfMiss.slice();
  return out; }
function sbBudgetAt(d, cfg, lv){
  const g = k=> cfg[k] == null ? SB_V3_DEFAULTS[k] : cfg[k], L = Math.max(0, Number(lv)||0), c = {};
  ['base', 'perRarity', 'perWait', 'perWait2', 'perLumber', 'perLumber2', 'perRitual', 'perMap', 'levelLinDiv', 'levelDiv', 'zeroPenalty', 'scale', 'plainBonus', 'lightBonus', 'fragileUse'  ].forEach(k=> c[k] = g(k));
  let om = 0; try{ om = cardObtainMap(d); }catch(e){}
  return Math.round(BramblewoodBudget.nAt(BramblewoodBudget.baseOf(Object.assign({}, d, {obtainMap: om}), c), L, c) * BramblewoodBudget.nMultOf((d && d.effects) || {}, c) * 100) / 100;
}
function decoGradient(st){
  const pal = DECO_PALETTES[st.palette]; if(!pal || !pal.stops) return '';
  const n = pal.stops.length - 1; return `repeating-linear-gradient(${st.angle}deg, ${pal.stops.map((c, i)=> `${c} ${Math.round(i*36/n)}%`).join(', ')})`;
}
function testKitSavePrefs(){
  if(!testKit) return;
  try{ localStorage.setItem(TESTKIT_PREFS_KEY, JSON.stringify({sel:testKit.sel, attack:testKit.attack, health:testKit.health, dmgType:testKit.dmgType, skills:testKit.skills, extraEffects:testKit.extraEffects, triggers:testKit.triggers, others:testKit.others, speed:testKit.speed})); }catch(e){}
}
function testKitPickFiller(pool){
  if(testKit.others==='dummy' || !pool.length) return TESTKIT_DUMMY_ID;
  return pool[Math.floor(Math.random()*pool.length)];
}
function testKitManualHTML(){
  const tgt = testKit.manualTarget || 'subject';
  return `<section class="tk-section tk-manual" id="tkManual">
    <h3>Manual combat</h3>
    <div class="tk-manual-row">
      <button type="button" class="btn small primary" data-tkact="attack" title="Your test card attacks once: arrows, its attack, every on-hit effect, Sweep, Frenzy. No round passes">⚔ Attack</button>
      <button type="button" class="btn small" data-tkact="enemyAttack" title="The enemy facing your test card attacks once">🛡 Get attacked</button>
    </div>
    <div class="tk-seg tk-target" role="radiogroup" aria-label="Damage and heal target">
      <button type="button" class="tk-speed-btn ${tgt==='subject'?'is-on':''}" data-tktarget="subject" role="radio" aria-checked="${tgt==='subject'}">On my test card</button>
      <button type="button" class="tk-speed-btn ${tgt==='enemy'?'is-on':''}" data-tktarget="enemy" role="radio" aria-checked="${tgt==='enemy'}">On the enemy facing it</button>
    </div>
    <div class="tk-manual-row">
      <button type="button" class="btn small" data-tkact="dmg" data-n="1" aria-label="Deal 1 damage" title="Deal 1 damage">−1</button>
      <button type="button" class="btn small" data-tkact="dmg" data-n="5" aria-label="Deal 5 damage" title="Deal 5 damage">−5</button>
      <button type="button" class="btn small" data-tkact="heal" data-n="1" aria-label="Heal 1" title="Heal 1">＋1</button>
      <button type="button" class="btn small" data-tkact="heal" data-n="5" aria-label="Heal 5" title="Heal 5">＋5</button>
      <button type="button" class="btn small" data-tkact="kill" title="Deal enough damage to kill it (death triggers fire)">☠ Kill</button>
    </div>
    <div class="tk-manual-row">
      <select id="tkHook" aria-label="Trigger to fire">${TESTKIT_HOOKS().map(t=> `<option value="${t.key}" ${testKit.hook===t.key?'selected':''}>${escapeHtml(t.label)}</option>`).join('')}</select>
      <button type="button" class="btn small" data-tkact="hook" title="Run this card's own custom triggers for that moment, right now">▶ Fire</button>
    </div>
    <p class="tk-hint">Pauses autoplay. "Fire" runs custom triggers only; built-in skills act in real combat.</p>
  </section>`;
}
function fxlEntryText(entry){
  if(entry.sd){ const pd = PASSIVE_DEFS.find(p=> p.key === entry.key); const v = (()=>{ const e = (fxLib.sc && fxLib.sc.subjectFx) || {}; try{ return entry.sd.get(e); }catch(_){ return undefined; } })();
    try{ return pd ? skillText(pd, v === undefined ? 2 : v, (fxLib.sc && fxLib.sc.subjectFx) || {}) : entry.sd.desc(v === undefined ? 2 : v, undefined, {}); }catch(e){ return ''; } }
  if(entry.field) return entry.field.text();
  if(entry.group === 'on') return 'Fires ' + entry.desc + '.';
  return entry.desc || '';
}
function flattenConquestNodes(){
  const out = [];
  CONQUEST_MAPS.forEach(map=>{
    map.nodes.forEach(node=>{
      if(node.kind==='tutorial') return;
      out.push({mapId:map.id, mapName:map.name, mapIcon:map.icon, nodeKey:node.key, name:node.name, kind:node.kind, icon:node.icon});
    });
  });
  return out;
}
function renderAdmin(){ return ensureGroup("admin").then(()=> renderAdmin.apply(this, arguments)); }
function renderOnlineRaidPanel(body){
  const rp = currentRaidPoints();
  const rpNextMs = msUntilNextRaidPointTick();
  const rpLine = rpNextMs===null ? `${rp}/${RAID_POINTS_MAX}` : `${rp}/${RAID_POINTS_MAX} ${clockText(rpNextMs)}`;
  body.innerHTML = `
    <div class="panel online-raid-panel">
      <h2>🌐 Online Raid</h2>
      <p class="panel-sub">Fixed-strength Raid Bosses, open to everyone right away — your rank: <b>${escapeHtml(rankLabel('collection'))}</b>. Each attempt costs ${RAID_POINTS_COST}🎫 Raid Point and ${ENERGY_COST.onlineRaid}⚡ Energy.</p>
      <div class="energy-pill raid-points-pill ${rp<RAID_POINTS_COST?'energy-low':''}" title="Raid Points: needed for Online Raid attempts. Refills 1 every 6 hours.">${rpLine.replace(/^(\d+\/\d+)/, '$1🎫')}</div>
      ${cloudRaidBosses===null ? `<div class="empty-hint">Loading raid bosses…</div>`
        : (cloudRaidBosses.length ? `<div class="conquest-nodes" id="onlineRaidNodeList">${cloudRaidBosses.map(onlineRaidBossCardHTML).join('')}</div>`
          : `<div class="empty-hint">${cloudRaidBossesError ? 'Couldn’t reach the raid server right now — try again shortly.' : 'No raid is open right now. The next one is on its way — see “Coming Up” below.'}</div>`)}
    </div>
    <div class="panel online-raid-feed-panel"><h2>📜 Recent Attempts</h2>
      <div id="onlineRaidFeed" class="raid-attempts-feed"><div class="empty-hint">Loading recent attempts…</div></div>
    </div>`;
  document.querySelectorAll('#onlineRaidNodeList .cn-fight').forEach(btn=>{
    const bossId = btn.getAttribute('data-bossid');
    btn.addEventListener('click', ()=> requireSignIn('to fight in Online Raid', ()=> startRaidMatch(bossId)));
  });
  setCloudPill(cloudReady, cloudReady ? (isSignedIn()?'Cloud sync active':'Playing as guest — sign in to sync and fight') : '');
  loadRecentRaidAttempts();
}
function clampDeckToLimits(counts, leaderId){
  const defs = getCardDefs(), out = {}, cut = [];
  Object.keys(counts || {}).forEach(id=>{ const n = Math.max(0, Math.round(Number(counts[id]) || 0)); if(!n || !defs[id]) return;
    const lim = id === leaderId ? 0 : deckCopyLimit(id, defs); const k = Math.min(n, lim); if(k < n) cut.push({id, from: n, to: k}); if(k > 0) out[id] = k; });
  return {counts: out, cut};
}
function deckCopyProblem(counts){
  const defs = getCardDefs();
  for(const id of Object.keys(counts || {})){ const n = counts[id] | 0, d = defs[id]; if(!d || n <= 0 || id === HERO_ID) continue;
    const cap = maxCopiesForRarity(d.rarity), owned = ownedCopiesOf(id);
    if(n > cap || n > owned) return {id, n, cap, owned}; }
  return null;
}
function lookLabel(id, key){ if(key === 'shiny') return '✦ Shiny'; const sk = key.slice(5), k = window.UnitFX && UnitFX.SKINS[sk]; return '🎨 ' + ((k && k.name) || 'Alt art'); }
function neDeckFull(id, defs){
  defs = defs || getCardDefs(); const d = defs[id]; if(!d || id === HERO_ID) return false;
  if(id === myLeaderId) return true;
  const owned = ownedCopiesOf(id); if(owned !== Infinity && (myDeckCounts[id] | 0) >= owned) return true;
  try{ if(editionCapReached(myDeckCounts, id, defs)) return true; }catch(e){}
  try{ if(deckRankBlockFor(myDeckCounts, id, defs, deckLeaderIds())) return true; }catch(e){}
  return false;
}
function neFanHTML(id){
  const defs = getCardDefs(), d = defs[id]; if(!d) return '';
  const copies = neFanCopies(id), inDeck = new Set(deckCopyUidsFor(id, myDeckCounts[id] | 0)), looks = deckLooksFor(id), n = copies.length + neFanSkins(id).length;
  const tilt = k=> n > 1 ? ((k - (n - 1) / 2) * Math.min(7, 36 / n)).toFixed(1) : 0;
  let k = 0;
  const items = copies.map(c=>{ const L = copyLevel(id, c); let td = null; try{ td = copyDefAt(id, L, socketGemOfCopy(id, c)); }catch(e){}
    const show = Object.assign({}, td || d, {id}), cls = [copyFinishClass(d, c), c.shiny ? 'is-shiny' : ''].filter(Boolean).join(' '), on = inDeck.has(c.uid);
    return `<button type="button" class="ne-fan-card ${on ? 'is-in' : ''}" data-ne-copy="${escapeAttr(c.uid)}" style="--tilt:${tilt(k++)}deg; ${c.shiny ? lookStyle(id, 'shiny') : ''}" aria-pressed="${on}" aria-label="${escapeAttr(d.name + ': ' + TX('ui.nf-copy-level', {n: L}) + ', ' + forgeCopyTreatment(c) + (on ? ', ' + TX('ui.ne-fan-in-deck') : ''))}">
      <span class="ne-fan-tile">${cardTileHTML(show, {inPlay:true, extraClass: cls})}</span><span class="ne-fan-lbl"><b>${escapeHtml(TX('ui.nf-copy-level', {n: L}))}</b><small>${escapeHtml(forgeCopyTreatment(c))}</small></span>${on ? '<i class="ne-fan-tick" aria-hidden="true">✓</i>' : ''}</button>`; });
  neFanSkins(id).forEach(s=>{ const key = 'skin:' + s.id, on = (looks[key] | 0) > 0;
    items.push(`<button type="button" class="ne-fan-card is-skin ${on ? 'is-in' : ''}" data-ne-skin="${escapeAttr(key)}" style="--tilt:${tilt(k++)}deg" aria-pressed="${on}" aria-label="${escapeAttr(d.name + ': ' + lookLabel(id, key) + (on ? ', ' + TX('ui.ne-fan-in-deck') : ''))}">
      <span class="ne-fan-tile">${cardTileHTML(d, {inPlay:true, extraClass: lookTileClass(id, key)})}</span><span class="ne-fan-lbl"><b>${escapeHtml(lookLabel(id, key))}</b><small>${escapeHtml(TX('ui.ne-fan-skin'))}</small></span>${on ? '<i class="ne-fan-tick" aria-hidden="true">✓</i>' : ''}</button>`); });
  return `<div class="ne-fan-head"><b>${escapeHtml(d.name)}</b><small>${escapeHtml(TX('ui.ne-fan-help'))}</small></div><div class="ne-fan-row">${items.join('')}</div>`;
}
function arenaRulesetPillHTML(rs){
  if(!rs) return '';
  return `<div class="arena-rules-pill" title="${escapeAttr(rs.name + ': ' + rs.text)}"><span aria-hidden="true">${rs.icon}</span><b>${escapeHtml(rs.name)}</b><small>${escapeHtml(rs.text)}</small></div>`;
}
function restoreMatchReturnSpot(){
  const s = matchReturnSpot; if(!s) return;
  const apply = ()=>{ if(matchState) return;
    matchReturnSpot = null;
    if(currentTab !== s.tab || playSubTab !== s.sub || (s.map && conquestSelectedMap !== s.map)) return;
    const main = document.querySelector('#view-play .conquest-main'), sub = document.querySelector('#playSubBody');
    if(main && s.mainTop != null){ main.scrollTop = s.mainTop; main.scrollLeft = s.mainLeft || 0; }
    if(sub && s.subTop != null) sub.scrollTop = s.subTop;
    window.scrollTo(0, s.y); };
  setTimeout(()=> requestAnimationFrame(apply), 30);
}
function fightSafe(fn, label){ try{ return fn(); }catch(e){ try{ console.error('[fight] ' + (label || 'step') + ' failed', e); dbgJ('error', {where: label || 'step', msg: String(e && e.message || e).slice(0, 300)}); }catch(_){} return undefined; } }
async function attemptSummonLeader(preferredLane){
  const m = matchState; if(!m||m.resolving) return;
  if(m.awaitingPass) return;
  recordFightAction(m, {a:'leader', lane: preferredLane||null});
  if(m.mode==='liveRanked'){
    if(m.liveRole==='peer'){
      if(activePlayerId(m)!==m.liveMySeat) return;
      sendLiveIntent({type:'summonLeader', fromSeat:m.liveMySeat, preferredLane});
      return;
    }
    if(!m.liveReplaying && activePlayerId(m)!==m.liveMySeat) return;
  }
  const widgetEl = document.getElementById('leaderWidget');
  if(!m.leaderDefId || m.leaderUid!=null){ denyShake(widgetEl); return; }
  if(m.caged){ denyShake(widgetEl); battleToast(TX('toast.your-leader-is-caged-on-the'), 'warn'); return; }
  const activePid = activePlayerId(m);
  const me = m.players[activePid];
  const openLanes = me.row.center.length===0 ? ['center'] : ['left','right'];
  let lane;
  if(isSlotMatch(m)){
    const legal = m.engine.legalSlots(me);
    if(!legal.length){ denyShake(widgetEl); battleToast(TX('ui.fh1-row-full'), 'warn', 'drop'); return; }
    lane = (preferredLane!=null && preferredLane!=='') ? preferredLane : legal[Math.floor(Math.random()*legal.length)];
  } else if(preferredLane){
    const effectiveLane = me.row.center.length===0 ? 'center' : preferredLane;
    if(!openLanes.includes(effectiveLane)){ denyShake(widgetEl); return; }
    lane = effectiveLane;
  } else {
    lane = openLanes[Math.floor(Math.random()*openLanes.length)];
  }
  const events = [];
  let leaderOrigin = null;
  try{ const ld = window.__bwLastDrop, gc = window.__bwDropCenter || (ld && performance.now() - ld.t < 60 && (ld.x || ld.y) ? ld : null), face = widgetEl && (widgetEl.querySelector('.card-tile') || widgetEl), fr = face && face.getBoundingClientRect();
    if(gc) leaderOrigin = {x:gc.x, y:gc.y, kind:'hand', leader:true, rotate: window.__bwDropTilt != null ? window.__bwDropTilt : undefined, w: window.__bwDropW || (fr && fr.width) || null};
    else if(fr && fr.width) leaderOrigin = {x:fr.left + fr.width/2, y:fr.top + fr.height/2, kind:'hand', leader:true, fromTile:true, w:fr.width}; }catch(e){}
  const ok = m.engine.summonLeader(m.players, m.sideOf, activePid, m.leaderDefId, lane, m.stats, events);
  if(!ok){ denyShake(widgetEl); battleToast(unplayableReason(me, getCardDefs()[m.leaderDefId]), 'warn', 'drop');   return; }
  const playEv = events.find(ev=>ev.type==='play' && ev.leader);
  if(playEv) m.leaderUid = playEv.uid;
  if(playEv && leaderOrigin) pendingEntranceOrigins.set(String(playEv.uid), leaderOrigin);
  SoundKit.play();
  events.forEach(ev=>{ pushLog(ev); renderVfxForEvent(ev); });
  const wrap = document.getElementById('leaderWidgetWrap');
  if(wrap){ wrap.innerHTML = leaderWidgetHTML(m); wireLeaderWidget(); }
  if(m.leaderUid != null){ const lu = m.leaderUid;
    const fromHand = !!leaderOrigin && hasGsap() && !reducedMotion(), at = fromHand ? Math.round(handFlightSec(true)*1000) : Math.round(animMs().strike || 380);
    noteMatchFx(at + LEADER_THRONE_WAIT_MS, m);
    setTimeout(()=> leaderThroneVfx(lu, {defId: m.leaderDefId, fromHand}), at); }
  setTimeout(()=> settleStrayBoardCards(), 1600); setTimeout(()=> settleStrayBoardCards(), 3000);
  await afterPlayerAction(activePid);
}
function hpRibbonHTML(m, side, label){
  const pid = side==='A' ? 1 : 2; const hq = m.players[pid].hq;
  const hp = Math.max(0, hq.hp), pct = hq.maxHp>0 ? Math.max(0, Math.min(100, hp/hq.maxHp*100)) : 0;
  return `<div class="bf-hp bf-hp-${side==='A'?'mine':'enemy'} ${pct<=30?'is-low':''}" data-hpribbon="${side}" role="img" aria-label="${escapeAttr((label||'Bramble')+': '+hp+' of '+hq.maxHp+' health' + (hq.shield > 0 ? ' · ' + TX('ui.ui3-rib-shield', {n: hq.shield}) : ''))}">
    <span class="bf-hp-label">🏰 ${escapeHtml(label||'Bramble')}</span>
    <span class="bf-hp-track"><span class="bf-hp-fill" style="width:${pct.toFixed(1)}%"${pl2RibbonFromAttr(m, side, pct)}></span>${ribShieldStackHTML(hq)}</span>
    <span class="bf-hp-num">${hp}<small>/${hq.maxHp}</small></span>${side === 'B' && m.over && m.mode !== 'sandbox' ? finalTurnPillHTML(m) : side === 'B' && m.raidRoundCap && !m.over ? raidClockPillHTML(m) : ''}</div>`;
}
function clearFacing(){
  document.querySelectorAll('.board-card.is-facing-src, .board-card.is-faced').forEach(e=> e.classList.remove('is-facing-src','is-faced'));
  document.querySelectorAll('.bf-hp.is-faced').forEach(e=> e.classList.remove('is-faced'));
  const svg = document.getElementById('facingSvg'); if(svg) svg.innerHTML = '';
}
function wireFacingHover(){
  const bf = document.getElementById('battlefieldEl'); if(!bf || bf.dataset.facingWired) return;
  bf.dataset.facingWired = '1';
  bf.addEventListener('pointerover', e=>{
    if(e.pointerType==='touch') return;
    const c = e.target.closest('.board-card[data-uid]'); if(!c) return;
    facingHoverUid = c.dataset.uid; tryFacingHover(c, 0);
  });
  bf.addEventListener('pointermove', e=>{
    if(e.pointerType==='touch') return;
    const c = e.target.closest('.board-card[data-uid]'); if(!c) return;
    const svg = document.getElementById('facingSvg');
    if(facingHoverUid === c.dataset.uid && c.classList.contains('is-facing-src') && svg && svg.childElementCount) return;
    const now = performance.now(); if(facingHoverUid === c.dataset.uid && now - facingMoveAt < 100) return; facingMoveAt = now;
    facingHoverUid = c.dataset.uid; tryFacingHover(c, 0);
  });
  bf.addEventListener('pointerout', e=>{
    const c = e.target.closest('.board-card[data-uid]'); if(!c) return;
    if(e.relatedTarget && c.contains(e.relatedTarget)) return;
    facingHoverUid = null; clearTimeout(facingRetryT);
    clearFacing();
  });
}
function facingCardBusy(c){
  const t = c.querySelector('.card-tile');
  return c.matches('.landing-impact, .bee-landing, .is-entering, .entering, .ghost-preview') || c.style.position==='absolute'
    || !!(window.gsap && (gsap.isTweening(c) || (t && gsap.isTweening(t))));
}
function ownRowEl(m){ return m ? document.getElementById(viewerHandPid(m) === 1 ? 'rowMine' : 'rowEnemy') : null; }
function wireDropZones(){
  wireLiveHoverSelfHeal();
  const discardZone = document.getElementById('dropDiscard');
  if(discardZone){
    const discardGraveyardHTML = () => { const m=matchState; return `<span class="dz-ico">💀</span><span>Graveyard</span><span class="dz-sub">${m?m.players[viewerHandPid(m)].graveyard.length:0} cards</span>`; };
    const discardPreviewHTML = () => {
      const draggedEl = document.querySelector('#handStrip .card-tile.dragging');
      const defId = draggedEl ? draggedEl.getAttribute('data-defid') : null;
      return `<span class="dz-ico">🗑</span><span>Discard</span><span class="dz-sub">${defId?pitchYieldPreviewHTML(defId):''}</span>`;
    };
    let discardDragActive = false;
    discardZone.addEventListener('pointermove', e=>{
      const m = matchState; if(!m || m.selectedUid==null) return;
      const hc = m.players[viewerHandPid(m)].hand.find(c=> c.uid===m.selectedUid); if(!hc) return;
      showResourceTipAbove(null, hc.defId, e.clientX, e.clientY); showPitchBadge(hc.defId);
    });
    discardZone.addEventListener('pointerleave', ()=>{ if(!discardDragActive){ hideResourceTip(); const m = matchState; if(!(m && m.selectedUid!=null)) hidePitchBadge(); } });
    discardZone.addEventListener('dragover', e=>{
      e.preventDefault(); discardZone.classList.add('dragover');
      const m = matchState;
      const draggedEl = document.querySelector('#handStrip .card-tile.dragging');
      const draggedDefId = draggedEl ? draggedEl.getAttribute('data-defid') : null;
      if(!discardDragActive && m && m.selectedUid==null){
        discardDragActive = true;
        discardZone.innerHTML = discardPreviewHTML();
        discardZone.title = discardZoneTitle(draggedDefId);
      }
      const tipDefId = draggedDefId ?? (m && m.selectedUid!=null ? (m.players[viewerHandPid(m)].hand.find(c=>c.uid===m.selectedUid)||{}).defId : null);
      if(tipDefId){ showResourceTipAbove(null, tipDefId, e.clientX, e.clientY); showPitchBadge(tipDefId); } else hideResourceTip();
    });
    discardZone.addEventListener('dragleave', e=>{
      if(discardZone.contains(e.relatedTarget)) return;
      discardZone.classList.remove('dragover');
      discardDragActive = false;
      hideResourceTip();
      const m = matchState;
      const stillHeld = document.querySelector('#handStrip .card-tile.dragging');
      if(m && m.selectedUid==null){ discardZone.innerHTML = discardGraveyardHTML(); discardZone.title = discardZoneTitle(null); }
      if(stillHeld) showPitchBadge(stillHeld.getAttribute('data-defid'));
      else if(!(m && m.selectedUid!=null)) hidePitchBadge();
    });
    discardZone.addEventListener('drop', e=>{
      e.preventDefault(); discardZone.classList.remove('dragover');
      discardDragActive = false;
      hideResourceTip(); hidePitchBadge();
      const uid = Number(e.dataTransfer.getData('text/plain'));
      if(uid) discardCardByUid(uid, e.clientX || e.clientY ? {x: e.clientX, y: e.clientY} : null);
    });
    discardZone.addEventListener('click', ()=>{ const m=matchState; if(m && m.selectedUid!=null) discardCardByUid(m.selectedUid); else if(m) toggleGravePeek(viewerHandPid(m), discardZone); });
    discardZone.addEventListener('mouseenter', ()=>{
      const m = matchState; if(!m || m.selectedUid==null) return;
      const hc = m.players[viewerHandPid(m)].hand.find(c=>c.uid===m.selectedUid);
      if(hc) showResourceTipAbove(discardZone, hc.defId);
    });
    discardZone.addEventListener('mouseleave', ()=> hideResourceTip());
  }
  const skipZone = document.getElementById('skipZone');
  if(skipZone) skipZone.addEventListener('click', ()=>{ const m2 = matchState; if(m2 && battle1CanFinish(m2)) battle1Finishing(m2, true); skipTurn(); });
  wireFacingHover();
  try{ mountBattleWeather(matchState); }catch(e){}
  if(!lightningTimer) try{ scheduleLightning(matchState); }catch(e){}
  try{ mountCaveLamp(matchState); }catch(e){}
  try{ maybeDeckShuffle(matchState); }catch(e){}
  if(matchState && !matchState._pixRevealed){ matchState._pixRevealed = true; if(!document.querySelector('.vs-opener, .vs-screen')) try{ pixelReveal(); }catch(e){} }
  try{ syncMatchAmbience(matchState); }catch(e){}
  const logHud = document.getElementById('battleLogHudBtn');
  if(logHud) logHud.addEventListener('click', ()=>{ const t = document.getElementById('battleLogToggle'); if(t) t.click(); });
  const battleLogToggle = document.getElementById('battleLogToggle');
  if(battleLogToggle) battleLogToggle.addEventListener('click', ()=>{
    battleLogOpen = !battleLogOpen;
    try{ localStorage.setItem('bramblewood_battlelog_open', battleLogOpen ? '1' : '0'); }catch(e){}
    const panel = battleLogToggle.closest('.battle-log-panel');
    if(panel) panel.classList.toggle('collapsed', !battleLogOpen);
    if(battleLogOpen) pinBattleLog(null, true);
    const chevron = battleLogToggle.querySelector('.battle-log-chevron');
    if(chevron) chevron.textContent = battleLogOpen ? '▾' : '▸';
  });
  const battleLogClose = document.getElementById('battleLogClose');
  if(battleLogClose) battleLogClose.addEventListener('click', e=>{
    e.stopPropagation(); e.preventDefault();
    if(battleLogOpen && battleLogToggle) battleLogToggle.click();
  });
  if(battleLogClose) battleLogClose.addEventListener('keydown', e=>{ if(e.key==='Enter' || e.key===' ') e.stopPropagation(); });
  const mForRow = matchState;
  if(mForRow){
    const ownRowId = viewerHandPid(mForRow)===1 ? 'rowMine' : 'rowEnemy';
    const ownRow = document.getElementById(ownRowId);
    if(ownRow){
      ownRow.addEventListener('dragover', e=>{
        if(ownRow.classList.contains('row-play-disabled')) return;
        e.preventDefault();
        ownRow.classList.add('row-dragover');
        if(isSlotMatch(mForRow)){ highlightSlotTarget(ownRow, nearestSlotTarget(ownRow, e.clientX)); return; }
        const rect = ownRow.getBoundingClientRect();
        const side = gravitySideAt(ownRow, e.clientX);
        const centerEmpty = ownRowCenterEmpty(mForRow);
        ownRow.classList.toggle('drag-center', centerEmpty);
        ownRow.classList.toggle('drag-side-left', !centerEmpty && side==='left');
        ownRow.classList.toggle('drag-side-right', !centerEmpty && side==='right');
        showPlacementPreview(ownRow, side);
      });
      ownRow.addEventListener('dragleave', e=>{
        if(!ownRow.contains(e.relatedTarget)){
          ownRow.classList.remove('row-dragover', 'drag-side-left', 'drag-side-right', 'drag-center');
          highlightSlotTarget(ownRow, null);
          clearPlacementPreview();
        }
      });
      ownRow.addEventListener('drop', e=>{
        ownRow.classList.remove('row-dragover', 'drag-side-left', 'drag-side-right', 'drag-center');
        clearPlacementPreview({instant:true});
        if(ownRow.classList.contains('row-play-disabled')) return;
        e.preventDefault();
        const payload = e.dataTransfer.getData('text/plain');
        const rect = ownRow.getBoundingClientRect();
        let side = gravitySideAt(ownRow, e.clientX);
        if(isSlotMatch(matchState)){
          const t = nearestSlotTarget(ownRow, e.clientX);
          highlightSlotTarget(ownRow, null);
          if(t) side = Number(t.getAttribute('data-slot'));
        }
        if(payload===LEADER_DRAG_PAYLOAD){ attemptSummonLeader(side); return; }
        const uid = Number(payload);
        if(!uid) return;
        { const onto = e.target && e.target.closest && e.target.closest('.board-card[data-uid]');
          if(evolvePlayOnto(uid, onto ? Number(onto.getAttribute('data-uid')) : null, {x:e.clientX, y:e.clientY})) return;
          if(onto && devilryDropOnto(Number(onto.getAttribute('data-uid')), uid)) return; }
        playCardByUid(uid, side, {x:e.clientX, y:e.clientY});
      });
      ownRow.addEventListener('click', e=>{
        const m = matchState;
        if(!m || m.selectedUid==null) return;
        if(ownRow.classList.contains('row-play-disabled')) return;
        const rect = ownRow.getBoundingClientRect();
        let side = gravitySideAt(ownRow, e.clientX);
        if(isSlotMatch(m)){ const t = e.target.closest('.slot-target') || nearestSlotTarget(ownRow, e.clientX); if(t) side = Number(t.getAttribute('data-slot')); }
        { const onto = e.target && e.target.closest && e.target.closest('.board-card[data-uid]'); if(evolvePlayOnto(m.selectedUid, onto ? Number(onto.getAttribute('data-uid')) : null)) return; }
        playCardByUid(m.selectedUid, side);
      });
    }
  }
}
function recenterBattlefieldPan(delayMs){
  cancelBattlefieldRecenter();
  battlefieldPanRecenterTimer = setTimeout(()=>{
    battlefieldPanRecenterTimer = null;
    const inner = document.getElementById('battlefieldInner');
    if(!inner || battlefieldPanX===0) { battlefieldPanX = 0; return; }
    battlefieldPanX = 0;
    inner.style.transition = `transform ${layoutSec(.6).toFixed(3)}s cubic-bezier(.22,.85,.34,1)`;
    applyBattlefieldTransform();
    setTimeout(()=>{ if(inner) inner.style.transition = ''; }, Math.round(layoutSec(.6) * 1000) + 50);
  }, delayMs==null ? 550 : delayMs);
}
function mb2WatchFrame(bf){
  if(!bf || typeof ResizeObserver === 'undefined' || mb2WatchFrame._el === bf) return;
  if(!mb2WatchFrame._ro) mb2WatchFrame._ro = new ResizeObserver(()=>{ clearTimeout(mb2WatchFrame._t); mb2WatchFrame._t = setTimeout(()=>{ try{ if(matchState && !matchState.over && mb2FillMode(matchState) && document.getElementById('battlefieldEl') === mb2WatchFrame._el) fitBattlefieldZoom(); }catch(e){} }, 120); });
  try{ mb2WatchFrame._ro.disconnect(); mb2WatchFrame._ro.observe(bf); mb2WatchFrame._el = bf; }catch(e){}
}
function mb2FrameInnerHeight(battlefield){
  const cs = getComputedStyle(battlefield);
  return Math.max(40, battlefield.clientHeight - (parseFloat(cs.paddingTop)||0) - (parseFloat(cs.paddingBottom)||0));
}
function bfCapped(m){ return !!(m && !m.coop && !m.raidFull); }
function rzSaved(){ try{ const k = parseFloat(localStorage.getItem(RZ_SAVE_KEY)); return k >= 0 && k < 0.97 ? k : null; }catch(e){ return null; } }
function rzTo(m, target, ms){
  cancelAnimationFrame(rzTween); const s = m._rz; if(!s) return;
  if(!ms || reducedMotion()){ Object.assign(s, target); rzWrite(m); return; }
  ms = layoutSec(ms / 1000) * 1000;
  s.twUntil = performance.now() + ms + 50;
  const from = {z: s.z, tx: s.tx, ty: s.ty}, t0 = performance.now(), ease = t=> t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const step = now=>{ if(matchState !== m || s.gesture) return; const k = Math.min(1, (now - t0) / ms), e = ease(k);
    s.z = from.z + (target.z - from.z) * e; s.tx = from.tx + (target.tx - from.tx) * e; s.ty = from.ty + (target.ty - from.ty) * e; rzWrite(m);
    if(k < 1) rzTween = requestAnimationFrame(step); };
  rzTween = requestAnimationFrame(step);
}
function vis4PatchShieldFx(){ try{ if(!(window.FX && FX.A) || FX.A.__vis4) return; FX.A.__vis4 = true;
  const at = ()=> matchState && matchState.resolving ? (()=>{ const am = animMs(); return am.windup + am.impactPad; })() : 0;
  FX.A.shieldFlare = function(el){ const ms = at(); setTimeout(()=> vis4ShieldHit(el), ms); return new Promise(r=> setTimeout(r, ms + 700)); };
  FX.A.shieldShatter = function(el){ const ms = at(); setTimeout(()=> vis4ShieldBreak(el), ms); return new Promise(r=> setTimeout(r, ms + 800)); }; }catch(e){} }
function evoHandCard(m, uid){ const pl = m && m.players[viewerHandPid(m)]; return pl && uid != null ? (pl.hand.find(x=> x.uid === uid) || null) : null; }
function evoStackHTML(c, defs){
  const st = c && c.evoStack; if(!st || !st.length) return '';
  const nm = id=> (defs[id] || {}).name || id, names = st.map(nm).concat([nm(c.defId)]);
  const tip = TX('ui.evo-stack', {n: names.length, cards: names.join(' → ')});
  return `<span class="evo-stack" aria-hidden="true">${'<i></i>'.repeat(Math.min(3, st.length))}</span><span class="evo-stack-badge" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">×${names.length}</span>`;
}
function trSetCrown(uid, on){ const m = matchState, rc = m && m.replayCards && m.replayCards[uid]; if(rc) rc.crowned = !!on;
  const el = boardCardEl(uid); if(!el) return null; el.classList.toggle('is-crowned', !!on);
  const old = el.querySelector(':scope > .crown-badge'); if(!on){ if(old) old.remove(); return el; }
  if(!old){ const d = getCardDefs()[(rc && rc.defId) || el.getAttribute('data-defid')] || {}; el.insertAdjacentHTML('beforeend', trCrownHTML({crowned: true}, d)); }
  return el; }
function drawFlipVfx(cards, deck, baseDelay){
  if(!fxAtLeast('med')) return;
  const d = deck.getBoundingClientRect(), rects = cards.map(el=> el.getBoundingClientRect());
  cards.forEach((el, i)=>{
    const r = rects[i]; if(!r.width) return;
    const back = document.createElement('div'); back.className = 'draw-back ' + cardBackClass(el.getAttribute('data-defid') || (el.querySelector('[data-defid]')||{getAttribute:()=>null}).getAttribute('data-defid')); back.setAttribute('aria-hidden','true'); el.appendChild(back);
    const delay = (baseDelay||0) + i*0.09;
    gsap.timeline({delay, onComplete:()=>{ back.remove(); }})
      .fromTo(el, {x:(d.left + d.width/2) - (r.left + r.width/2), y:(d.top + d.height/2) - (r.top + r.height/2), scaleX:1, scale:.8, rotation:-6},
        {x:0, y:0, scale:1, rotation:0, duration:.42, ease:'power2.out'})
      .to(el, {scaleX:0, duration:.11, ease:'power1.in'}, .3)
      .add(()=>{ back.remove(); })
      .to(el, {scaleX:1, duration:.13, ease:'back.out(2)', clearProps:'transform'});
  });
}
function saveDangerState(st){ try{ localStorage.setItem(DANGER_STATE_KEY, JSON.stringify(st)); }catch(e){} }
function dangerLevel(){ return dangerState().step; }
function hidePitchBadge(){
  const z = document.getElementById('dropDiscard'); if(!z) return;
  z.classList.remove('pitch-ready', 'pitch-spent'); z.querySelectorAll('.pitch-badge').forEach(b=> b.remove());
}
function deckFaceHTML(p){ const n = (p.deck||[]).length, t = escapeAttr(TX('ui.bt3-deck-n', {n}));
  return n ? `<div class="ico deck-back-mark">🌰</div><b class="deck-n" title="${t}" aria-label="${t}">${n}</b>` : `<div class="deck-empty-label">Deck<br>Empty</div>`; }
function hqFillEndX(rib, bar){
  const fill = rib && rib.querySelector('.bf-hp-fill');
  let pct = fill ? parseFloat(fill.style.width) : NaN;
  if(!Number.isFinite(pct) && fill && fill.getClientRects().length) pct = fill.getBoundingClientRect().width / Math.max(1, bar.width) * 100;
  if(!Number.isFinite(pct)) return bar.left + bar.width/2;
  pct = Math.max(0, Math.min(100, pct)) / 100;
  let fromRight = false;
  try{ if(fill && fill.getClientRects().length){ const fr = fill.getBoundingClientRect(); fromRight = fr.width > 1 && Math.abs(fr.right - bar.right) < 1.5 && Math.abs(fr.left - bar.left) > 1.5; } }catch(e){}
  return fromRight ? bar.right - bar.width*pct : bar.left + bar.width*pct;
}
function flyerFallVfx(el, t, ms){
  if(!hasGsap()) return false;
  el.classList.add('falling', 'fly-falling');
  t.style.animation = 'none';
  const shadow = el.querySelector('.fly-shadow');
  const side = Math.random() < 0.5 ? -1 : 1, fall = Math.max(0.32, ms*0.55/1000);
  gsap.timeline()
    .to(t, {y:12, x:side*(8 + Math.random()*8), rotation:side*(2.5 + Math.random()*2), filter:'grayscale(.6) brightness(.85)', duration:fall, ease:'power2.in'})
    .add(()=>{
      biomePuff(el); biomePuff(el); impactDust(el);
      try{ featherBurst(el); }catch(e){}
      try{ SoundKit.knockOut(); }catch(e){}
    })
    .to(t, {scale:.82, opacity:0, duration:.16, ease:'power2.out'});
  if(shadow) gsap.to(shadow, {scaleX:1.25, opacity:1, duration:fall, ease:'power2.in', onComplete:()=> gsap.to(shadow, {opacity:0, duration:.2})});
  return true;
}
function deckRiffleFx(deck){
  if(!deck || !deck.isConnected || deck.classList.contains('is-empty') || !hasGsap() || typeof Flip === 'undefined' || !window.ProcFX || !ProcFX.flipShuffle) return false;
  if(!fxAtLeast('med') || reducedMotion()) return false;
  const r = deck.getBoundingClientRect(); if(r.width < 8 || r.height < 8) return false;
  const N = 5, w = r.width, h = r.height, step = Math.min(30, w*0.42), rowW = w + step*(N - 1), cs = getComputedStyle(deck);
  const row = document.createElement('div'); row.className = 'deck-riffle'; row.setAttribute('aria-hidden', 'true');
  row.style.cssText = `left:${(r.left + r.width/2 - rowW/2).toFixed(1)}px; top:${r.top.toFixed(1)}px; width:${rowW.toFixed(1)}px; height:${h.toFixed(1)}px; --ov:${(step - w).toFixed(1)}px;`;
  for(let i = 0; i < N; i++){ const c = document.createElement('div'); c.className = 'deck-riffle-card' + (deck.classList.contains('bw-back') ? ' ' + [...deck.classList].filter(k=> k === 'bw-back' || /^(bk-|p3b)/.test(k)).join(' ') : '');
    c.style.cssText = `width:${w.toFixed(1)}px; height:${h.toFixed(1)}px; background:${cs.background}; border:${cs.border}; border-radius:${cs.borderRadius};`;
    row.appendChild(c); }
  document.body.appendChild(row);
  const cards = [...row.children], mid = (N - 1)/2;
  let gone = false; const cleanup = ()=>{ if(gone) return; gone = true; try{ gsap.killTweensOf(cards); }catch(e){} row.remove(); };
  setTimeout(cleanup, 1600);
  const stackBack = ()=>{
    if(gone) return; const rr = row.getBoundingClientRect(), cx = rr.left + rr.width/2;
    gsap.to(row.children, {x:(i, el)=>{ const b = el.getBoundingClientRect(); return cx - (b.left + b.width/2); }, rotation:0, duration:.16, ease:'power2.in', stagger:.015,
      onComplete:()=>{ cleanup(); if(deck.isConnected) gsap.fromTo(deck, {y:0}, {y:-2, duration:.07, yoyo:true, repeat:1, ease:'power1.out', clearProps:'y'}); }});
  };
  try{ SoundKit.riffle(); }catch(e){}
  gsap.from(cards, {x:(i)=> (mid - i)*step, rotation:(i)=> (i - mid)*-2, duration:.16, ease:'power2.out', onComplete:()=>{
    if(gone) return;
    let tl = null; try{ tl = ProcFX.flipShuffle(row, {onDone: stackBack}); }catch(e){ tl = null; }
    if(tl) tl.timeScale(1.25); else stackBack();
    setTimeout(()=>{ try{ SoundKit.riffle(); }catch(e){} }, 260);
  }});
  return true;
}
function ui14TurnGlow(){
  const bf = document.getElementById('battlefieldEl'), row = document.getElementById('rowMine'); if(!bf || !row || !fxAtLeast('low')) return;
  bf.querySelectorAll(':scope > .ui14-turn-glow').forEach(e=> e.remove());
  const b = bf.getBoundingClientRect(), r = row.getBoundingClientRect(); if(!b.height) return;
  const top = Math.max(0, Math.min(b.height * 0.75, r.top - b.top));
  const g = document.createElement('div'); g.className = 'ui14-turn-glow'; g.setAttribute('aria-hidden', 'true'); g.style.top = Math.round(top) + 'px';
  bf.prepend(g); setTimeout(()=> g.remove(), 1900);
}
function matchHasPhaseCards(m){ return matchHasDefWhere(m, '_hasPhase', e=> e.nocturnal || e.nocturnalHp || e.diurnal || e.diurnalHp || e.diurnalGrant || e.nocturnalGrant || e.crepuscular || e.crepuscularHp || e.crepuscularGrant   || e.moonborn || e.fullMoon || e.fullMoonGrant || e.transform || e.lantern || e.illuminate); }
function skyStepFamily(t){ return (t === 'dawn' || t === 'day' || t === 'dusk') ? 'day' : t === 'night' ? 'night' : null; }
function syncNightVeil(m, phase){
  try{ syncSkyFx(m, phase); }catch(e){}
  try{ window.SkillFX && SkillFX.w2Css && SkillFX.w2Css(); syncCloudFx(m); }catch(e){}
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  let v = bf.querySelector(':scope > .night-veil');
  const want = !!(m && !m.over && matchPhaseMatters(m) && (phase || (m.engine && m.engine.getPhase && m.engine.getPhase())) === 'night');
  try{ bf.classList.toggle('is-dark-scene', !!(m && !m.over && (want || matchDarkLevel(m)))); }catch(e){}
  try{ const dl = ui23DarkLevel(m); bf.classList.toggle('bf-lantern', !!dl); ['dark', 'pitch', 'absolute'].forEach(k=> bf.classList.toggle('bf-dark-' + k, dl === k)); }catch(e){}
  try{ bf.classList.toggle('bf-night-cursor', want && !bf.classList.contains('bf-lantern')); }catch(e){}
  const now = performance.now();
  if(!veilEase || veilEase.want !== want){
    const animate = !reducedMotion() && !!veilEase && veilEase.m === m;
    veilEase = {want, m, t0: animate ? now : -1e9};
    if(animate && !want) try{ fxHook('fieldNightLifts', bf); }catch(e){}
  }
  const el = now - veilEase.t0, easing = el < SKY_PHASE_MS;
  if(!want && !easing){ if(v) v.remove(); return; }
  if(!v){ v = document.createElement('div'); v.setAttribute('aria-hidden', 'true'); bf.insertBefore(v, bf.firstChild); }
  v.className = 'night-veil is-on is-flat';
  if(easing){ if(v._easeT0 !== veilEase.t0){ v._easeT0 = veilEase.t0; try{ v.getAnimations().forEach(a=> a.cancel()); }catch(e){}
      try{ const a = v.animate([{opacity: want ? 0 : 1}, {opacity: want ? 1 : 0}], {duration:SKY_PHASE_MS, delay:-el, easing:SKY_PHASE_EASE, fill:'forwards'});
        if(!want) a.onfinish = ()=>{ if(veilEase && !veilEase.want) v.remove(); }; }catch(e){ if(!want) v.remove(); } } }
  else { try{ v.getAnimations().forEach(a=> a.cancel()); }catch(e){} v._easeT0 = null; }
}
function phaseTipLines(phase, m){
  if(phase === 'night') return [skillHiddenNow('nocturnal') ? 'Night falls over the field.' : 'Nocturnal units get stronger at night.'];
  if(phase === 'twilight') return [skillHiddenNow('nocturnal') || skillHiddenNow('diurnal') ? 'Neither day nor night.' : 'Nocturnal and Diurnal units are both strong.'];
  if(phase === 'dawn') return ['Both sides draw a card.'];
  return [skillHiddenNow('diurnal') ? 'The sun is up.' : 'Diurnal units get stronger in the Day.'];
}
function liveTideState0(e){
  try{ const m = (typeof matchState !== 'undefined') ? matchState : null; if(!m || !m.engine || !m.engine.getTide || !matchHasTide(m)) return null;
    const t = m.engine.getTide(); if(!t) return null;
    if(e && e.tideGrant && typeof e.tideGrant === 'object' && !e.supremeTide){ const fl = grantText(e.tideGrant.flood) || 'nothing', eb = grantText(e.tideGrant.ebb) || 'nothing';
      return t === 'ebb' ? {k:'ebb', name:'Ebb', bonus:eb} : t === 'high' ? {k:'high', name:'High Tide', bonus: fl + ', ' + eb} : {k:'flow', name:'Flood', bonus:fl}; }
    const tn = typeof eng25TideN === 'function' ? eng25TideN(e) : 1;
    const sw = e && e.swimmer ? (e.swimmer === true ? 'extraAttack' : e.swimmer) : null, up = (t === 'high' ? 2 : 1) * tn;
    const rising = sw === 'extraAttack' ? [`+${up + 1} Attack`] : [`+${up} Attack`].concat(sw === 'quickAttack' ? ['Quick Attack'] : sw === 'evade' ? ['Evasive'] : []);
    if(sw && e.swimmerGrant && typeof e.swimmerGrant === 'object' && Object.keys(e.swimmerGrant).length) rising.push(grantText(e.swimmerGrant));
    if(t === 'ebb') return {k:'ebb', name:'Ebb', bonus:'+' + tn + ' Armor'};
    if(t === 'high') return {k:'high', name:'High Tide', bonus: rising.concat('+' + (2 * tn) + ' Armor').join(', ')};
    return {k:'flow', name:'Flood', bonus: rising.join(', ')};
  }catch(err){ return null; }
}
function refreshBfPills(m){ const el = document.getElementById('bfPills'); if(!el || !m) return; const t = document.createElement('div'); t.innerHTML = bfPillsHTML(m); const n = t.firstElementChild; if(n) el.innerHTML = n.innerHTML; }
function ui16LookPickerHTML(av){
  const row = kind=> `<div class="inv-label">${escapeHtml(TX('ui.ui16-label-' + kind))}</div>
    <div class="ui16-picks" data-ui16-kind="${kind}">${UI16_LOOKS[kind].map(o=>{ const open = ui16LookUnlocked(o), on = ui16LookOf(kind, av[kind]).id === o.id;
      const swatch = kind === 'bg' || kind === 'border' || kind === 'font' ? `<i class="ui16-sw is-${kind}" data-ui16-${kind}="${o.id}" aria-hidden="true">${kind === 'font' ? 'Aa' : ''}</i>` : '';
      return `<button type="button" class="ui16-pick${on ? ' is-on' : ''}" data-ui16-pick="${kind}:${o.id}" ${open ? '' : 'disabled'} aria-pressed="${on}" title="${escapeAttr(open ? ui16LookName(kind, o.id) : '🔒 ' + ui16LookHint(o))}">${swatch}<span>${open ? '' : '🔒 '}${escapeHtml(ui16LookName(kind, o.id))}</span></button>`; }).join('')}</div>`;
  return `<div class="ui16-looks">${row('font')}${row('prefix')}${row('suffix')}</div>`;
}
function cos2HighestMap(){ let h = -1; try{ mainConquestMaps().forEach((m, i)=>{ if(conquestMapCleared(m.id)) h = i; }); }catch(e){} return h; }
function cos2ShowSoon(tries){
  tries = tries || 0; if(!cos2Pending.length || tries > 300) return; clearTimeout(cos2ShowSoon._t);
  cos2ShowSoon._t = setTimeout(()=>{ let ready = false;
    try{ const po = document.getElementById('packOpenOverlay');
      ready = res3XpScreenReady() && !pl1XpPending && !(po && !po.hidden) && !document.querySelector('.map-veil, .fxg-title-stage, .winloss-overlay, #deckSwapOverlay, .modal-overlay:not([hidden]) .modal, .cos2-reveal, .fxv-chest'  ); }catch(e){}
    if(ready) cos2Reveal(cos2Pending.shift()); else cos2ShowSoon(tries + 1); }, tries ? 400 : 900);
}
function expCosSync(p){ p = p || expProgPeek(); if(!p) return; const owned = COS.load().owned; BramblewoodExProgress.itemsEarned(p).forEach(id=>{ if(!owned[id]) COS.grant(id, 'expedition'); }); }
function res3EggCardId(kind){ const id = 'egg-' + (EGG_KINDS[kind] ? kind : 'woodland'); return getCardDefs()[id] ? id : null; }
function uxgMapHint(){ if(!loadTutorial2Done() || uxgSeen('map')) return; uxgBump('map'); setTimeout(()=> showToast(TX('ui.uxg-map-hint')), 1800); }
function creativityTip(n){ return TX('ui.creativity-tip', {n}); }
function exposedTip(n){ return TX('ui.exposed-tip', {n, s: n === 1 ? '' : 's'}); }
function sk3Snap(c){ const o = {}; if(c) ['silenced', 'stymied', 'exhaust', 'petrifyLeft', 'grounded', 'stench'].forEach(k=>{ if(c[k] > 0) o[k] = c[k]; }); return o; }
function hasGsap(){ return typeof gsap !== 'undefined'; }
function animMs(){
  const mult = (matchState && matchState.speedMult) || 1;
  const sd = (ms, floor)=> Math.max(floor||40, Math.round(ms/mult));
  const k2 = typeof ANIM2_NOW !== 'undefined' && ANIM2_NOW ? ANIM2_K : {windup: 1, strike: 1};
  return { windup: sd(390*k2.windup, 50*k2.windup), strike: sd(570*k2.strike, 70*k2.strike), projectile: sd(690,70), impactPad: sd(180,30), death: sd(Math.round((sharpBoard() ? 320 : 480) * (typeof fxStyle === 'function' && fxStyle() === 'minimal' ? 0.6 : 1)),120) };
}
function boardCardEl(uid){ return document.querySelector(`.board-card[data-uid="${uid}"]`); }
function reserveSlotPut(m, pid, row, slot){
  if(!m || typeof document === 'undefined') return null;
  const rowEl = document.querySelector(`#battlefieldInner .reserve-row[data-respid="${pid}"][data-resrow="${row}"]`); if(!rowEl) return null;
  const range = m._slotRange || 0, cells = rowEl.querySelectorAll(':scope > .board-card'), i = slot + range;
  if(!range || cells.length !== 2 * range + 1 || i < 0 || i >= cells.length) return null;
  const pl = m.players[pid], c = pl && pl.reserve && pl.reserve[row - 1] && pl.reserve[row - 1][slot]; if(!c) return null;
  const tmp = document.createElement('div'); tmp.innerHTML = boardCardHTML(c, getCardDefs(), {pid, extraClass:'is-reserve'});
  const el = tmp.firstElementChild; if(!el) return null;
  cells[i].replaceWith(el); try{ knownBoardUids.add(String(c.uid)); }catch(e){}
  try{ applySkinClasses(el); }catch(e){}
  return el;
}
function uip1RiseSound(el){ try{ const d = getCardDefs()[uip1DefOf(el)]; if(!d || !uip1Riser(d.id)) return; (d.subtype === 'undead' && SoundKit.boneClatter ? SoundKit.boneClatter : SoundKit.bushRustle || SoundKit.skitterPatter)(); }catch(e){} }
function bugCrawlVfx(el, o){
  o = o || {}; if(!el || !el.isConnected || reducedMotion() || !fxAtLeast('med') || !el.animate) return;
  const r = ui23Rect(el.getBoundingClientRect()); if(!r) return;
  const host = fxHostAt(el, 1100, r), n = Math.min(10, o.n || 9), cx = r.width/2, cy = r.height*.55;
  for(let i = 0; i < n; i++){ const b = document.createElement('i'); b.className = 'fx6-bug'; host.appendChild(b);
    const a = i/n*6.283 + Math.random()*.7, R = r.width*(.38 + Math.random()*.32), x1 = cx + Math.cos(a)*R, y1 = cy + Math.sin(a)*R*.8;
    const a2 = a + (Math.random() - .5)*2.2, L = r.width*(.12 + Math.random()*.16), x2 = x1 + Math.cos(a2)*L, y2 = y1 + Math.sin(a2)*L;
    const a3 = a2 + (Math.random() - .5)*2.2, x3 = x2 + Math.cos(a3)*L*.8, y3 = y2 + Math.sin(a3)*L*.8, deg = v=> Math.round(v*57.3 + 90);
    const f = (x, y, h, op, sc)=> ({transform:`translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${deg(h)}deg) scale(${sc})`, opacity:op});
    b.animate([Object.assign(f(cx, cy, a, 0, .5), {easing:'ease-out'}), Object.assign(f(x1, y1, a, 1, 1), {offset:.28, easing:'linear'}), Object.assign(f(x2, y2, a2, 1, 1), {offset:.58}), Object.assign(f(x3, y3, a3, 0, .9), {offset:1})],
      {duration:900, delay:i*10, fill:'forwards'}); }
}
function bnNext(){
  clearTimeout(BN.t); BN.cur = null;
  const n = BN.q.shift(); if(!n) return;
  const h = bnHost(); if(!h) return;
  const el = document.createElement('div'); el.className = 'bn-pill bn-' + (n.kind || 'info'); el.innerHTML = n.html;
  h.textContent = ''; h.appendChild(el); BN.cur = {el, key: n.key};
  const k = Math.max(0.5, (typeof matchState !== 'undefined' && matchState && matchState.speedMult) || 1), ms = Math.max(800, Math.round((n.ms || 1400) / Math.sqrt(k)));
  BN.t = setTimeout(()=>{ el.classList.add('bn-out'); BN.t = setTimeout(()=>{ el.remove(); bnNext(); }, 200); }, ms);
}
function enemyHandCountHTML(p){
  if(!p) return ''; const n = (p.hand || []).length;
  return `<span class="enemy-hand-count${n ? '' : ' is-zero'}" id="enemyHandCount" title="Cards in the enemy's hand: ${n}" aria-label="Enemy hand: ${n} card${n===1?'':'s'}">${n} ✋</span>`;
}
function flashShield(el){
  if(!el) return;
  SoundKit.shield();
  const s = document.createElement('div');
  s.className = 'shield-flash';
  s.textContent = '🛡';
  el.appendChild(s);
  setTimeout(()=> s.remove(), 650);
}
function dnModKey(mods, blocked, dmg){
  const m = Array.isArray(mods) ? mods : [];
  if(m.includes('immune') && !(dmg > 0)) return 'immune';
  if(blocked && !(dmg > 0)) return 'blocked';
  if(m.includes('fragile')) return 'fragile';
  if(m.includes('weak') || m.includes('shocked') || m.includes('vulnerable')  ) return 'weak';
  if(m.some(k=> DN_REDUCED.includes(k))) return 'reduced';
  return null;
}
function keywordCuesForHit(ev, attEl, targetEl){
  const defs = getCardDefs();
  const attDef = defs[ev.attDefId] || {};
  const targetDef = ev.targetDefId ? (defs[ev.targetDefId]||{}) : null;
  const ae = attDef.effects||{}, te = (targetDef&&targetDef.effects)||{};
  if(ae.quick && attEl){ SoundKit.quick(); floatText(attEl, '⚡ Speed 2!', 'quick'); }
  if(ae.swift && attEl){ (SoundKit.swiftZip || SoundKit.quick)(); floatText(attEl, '💨 Swift!', 'quick'); }
  if(ae.rage && attEl && attEl.classList.contains('raging')) SoundKit.growl();
  if(ev.type==='hitHQ' && ae.stealth && targetEl){ SoundKit.stealthTone(); floatText(targetEl, '👻 Stealth!', 'debuff'); }
  if(ae.reload && attEl){ setTimeout(()=> { SoundKit.reloadTone(); floatText(attEl, '🔄 Reloading', ''); }, animMs().strike+40); }
  if(ev.ambush && attEl){ setTimeout(()=> { SoundKit.ambushTone(); floatText(attEl, '🗡 Ambush!', 'quick'); try{ ambushEcho(attEl); }catch(e){} }, animMs().windup-40); }
  if(ev.type==='hitHQ' && ev.siege && targetEl){ setTimeout(()=> { SoundKit.siegeTone(); floatText(targetEl, '🏰 Siege!', 'debuff'); }, 60); }
  if(ev.type==='hitHQ' && ev.bulwark>0 && targetEl){ setTimeout(()=> { SoundKit.bulwarkTone(); floatText(targetEl, '🛡 -'+ev.bulwark+' blocked', ''); }, 140); }
  if(ev.crit && !ev.ambush && (targetEl||attEl)){ setTimeout(()=> { SoundKit.critTone(); }, Math.max(0, animMs().windup-20)); }
  if(ev.pierced && targetEl){ setTimeout(()=> { SoundKit.rendTone(); floatText(targetEl, '🗡 Pierced!', 'debuff'); }, 100); }
  if(ev.festerBonus>0 && targetEl){ setTimeout(()=> { SoundKit.festerBite(); floatText(targetEl, '+'+ev.festerBonus+'☠ Fester', 'poison'); }, 170); }
  if(ev.ruptureBonus>0 && targetEl){ setTimeout(()=> { SoundKit.ruptureBite(); floatText(targetEl, '+'+ev.ruptureBonus+'🩸 Rupture', 'bleed'); }, 170); }
  if((ev.type==='hit' || ev.type==='hitHQ') && (ev.fork || ev.swipe || ev.sweep) && targetEl && !ev._cleave && ev.forkSwing == null){
    const label = ev.sweep ? '🪓 Cleave!' : ev.prong==='octolash' ? '🐙 Lash!' : ev.prong==='bulldoze' ? '🚜 Bulldoze!'   : ev.prong==='trident' ? '🔱 Trident!' : ev.prong==='pitchfork' ? '🔱 Pitchfork!' : '⇔ Fork!';
    const am = animMs(), at = ev.ranged ? am.windup + am.projectile : am.windup + am.impactPad;
    setTimeout(()=> { (ev.sweep ? SoundKit.sweepTone() : SoundKit.swipeTone()); floatText(targetEl, label, 'quick'); }, Math.max(0, at - 100));
  }
}
function killFeedOf(defId){
  const e = ((getCardDefs()[defId] || {}).effects) || {};
  if(Array.isArray(e.triggers) && e.triggers.some(t=> t && t.on === 'onKill')) return 'trigger';
  return (e.momentum || e.midas || e.slashBurn) ? 'skill' : null;
}
function vfx5TideSame(m, ev){ const was = m._vfx5Tide; m._vfx5Tide = ev.tide; return was === ev.tide; }
function shakeStrengthForArrival(hp){ hp = Number(hp)||0; return hp > 20 ? Math.min(1, (hp - 20) / 180) : 0; }
function eighthHitAtMs(ev){
  { const lb = lightningBoltOf(ev); if(lb) return lb.ms; }
  const am = animMs(), pa = matchState && matchState.pendingArrow;
  if(ev._cleave) return am.windup;
  { const q = quickImpactMs(ev); if(q != null) return q; }
  { const c = castleShotMs(ev); if(c != null) return c; }
  if(ev.ranged && pa && String(pa.uid) === String(ev.attUid)) return Math.round(am.windup*0.6) + arrowFlightMs();
  return ev.ranged ? am.windup + am.projectile : am.windup + am.impactPad;
}
function vis5HzArm(ev){
  try{ const m = matchState; if(!m || !ev || !(ev.n > 0) || (ev.hidden && tiles1Hidden(ev.bySide === 'B' ? 2 : 1))) return;
    const e = m.vis5Hz[k] || (m.vis5Hz[k] = {h: {}, t: 0}); e.h[ev.kind] = ev.n; e.t = Date.now();
    const cell = w2CellEl(ev.pid, ev.slot);
    if(cell && !cell.querySelector('.w2-hazard-mark.' + ev.kind)){ cell.insertAdjacentHTML('beforeend', w2HazardMark({[ev.kind]: ev.n})); cell.classList.add('w2-hazard'); if(ev.kind === 'scorch') cell.classList.add('w2-scorch'); cell.removeAttribute('aria-hidden'); }
  }catch(e){}
}
function eqHazardText(d){ const h = d.hazard || {}, k = EQ_HZ_TEXT[h.kind] ? h.kind : 'rubble'; return EQ_HZ_TEXT[k]({rounds: h.rounds || 3, n: h.n || 1}); }
function eqGrantText(grant){ return grant ? Object.entries(grant).map(([k, v])=>{ const rs = eqResistText(k, v); if(rs) return rs; const pd = PASSIVE_DEFS.find(p=> p.key === k); return (pd ? pd.label : k) + valSuffix(v); }).join(', ') : ''; }
function eq2PipsHTML(n, max){ let s = ''; for(let i = 0; i < max; i++) s += `<i class="eq2-pip${i < n ? ' on' : ''}"></i>`; return `<span class="eq2-pips" aria-hidden="true">${s}</span>`; }
function en7DiveMarksHTML(c){
  if(c.diveMode === 'ground'){ const tg = TX('ui.eng32-tip-ground'); return `<span class="en7-shadow eng32-gshadow" aria-hidden="true"></span><span class="en7-dive-tag" title="${escapeAttr(tg)}" aria-label="${escapeAttr(tg)}">⤵️</span>`; }
  const under = c.diveMode === 'tide', tip = TX(under ? 'ui.en7-tip-under' : 'ui.en7-tip-aloft');
  return under ? `<span class="en7-water" aria-hidden="true"><i></i><i></i></span><span class="en7-dive-tag" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">🌊</span>`
    : `<span class="en7-shadow" aria-hidden="true"></span><span class="en7-dive-tag" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">☁️</span>`;
}
function eng32DiveCls(c){ const m = c && c.diveMode; return m === 'tide' ? 'en7-under' : m === 'ground' ? 'eng32-ground eng32-t' + eng32Tilt(c.uid) : 'en7-aloft'; }
function qsSinkN(c){ if(!c || !(c.hp > 0) || !matchState || matchState.over) return 0; const fr = matchFieldRules(matchState) || {}; if(!fr.quicksand) return 0;
  const n = fr.quicksand === true ? 2 : (Number(fr.quicksand) > 0 ? Number(fr.quicksand) : 2); if(c.hp >= n) return 0;
  const d = getCardDefs()[c.defId] || {}, e = d.effects || {}; if(e.flying || (Array.isArray(d.archetypes) && d.archetypes.includes('Structure')) || d.type === 'Structure' || d.cardType === 'structure') return 0; return n; }
function sk2LogText(ev, nm){
  if(!ev) return null;
  if(ev.type === 'sk2'){ const name = nm(ev.defId);
    if(ev.kind === 'harvest') return {cls:'gold', text: ev.forced ? TX('ui.sk2-log-harvest-forced', {name, n: ev.amount}) : TX('ui.sk2-log-harvest', {name, n: ev.amount})};
    if(ev.kind === 'pickpocket') return {cls:'', text:TX('ui.sk2-log-pickpocket', {name, n: ev.amount, target: nm(ev.targetDefId)})};
    if(ev.kind === 'pickpocketRes') return {cls:'gold', text:TX('ui.sk2-log-pickpocket-res', {name, list: sk2ResList(ev.taken)})};
    if(ev.kind === 'sabotage') return {cls:'', text:TX('ui.sk2-log-sabotage', {name, list: sk2ResList(ev.lost)})};
    if(ev.kind === 'arson') return {cls:'', text:TX('ui.sk2-log-arson', {name, n: ev.amount})};
    if(ev.kind === 'plunder') return {cls:'gold', text:TX(ev.res === 'lumber' ? 'ui.econ-log-plunder-lumber' : 'ui.econ-log-plunder', {name, n: ev.amount})};
    if(ev.kind === 'fortify') return {cls:'', text:TX('ui.sk2-log-fortify', {name})};
    if(ev.kind === 'noRoom') return {cls:'', text:TX('ui.sk2-log-no-room', {name})};
    if(ev.kind === 'disarmFull') return {cls:'', text:TX('ui.sk2-log-disarm-full', {name})};
    if(ev.kind === 'disarm') return {cls:'gold', text: ev.lone ? TX('ui.sk2-log-disarm', {name, item: nm(ev.equipDefId)}) : TX('ui.sk2-log-disarm-from', {name, item: nm(ev.equipDefId), target: nm(ev.targetDefId)})};
    if(ev.kind === 'pay') return {cls:'', text:TX('ui.sk2-log-pay', {name, list: sk2ResList(ev.price)})};
    if(ev.kind === 'cantPay') return {cls:'', text:TX('ui.sk2-log-cant-pay', {name, list: sk2ResList(ev.price)})};
    return null; }
  if(ev.type === 'statusFx' && (ev.kind === 'sk2Scavenge' || ev.kind === 'sk2Salvage')){ const name = nm(ev.attDefId), stone = ev.kind === 'sk2Salvage';
    if(ev.gain > 0) return {cls:'gold', text: stone ? TX('ui.sk2-log-salvage-stone', {name, n: ev.gain}) : TX('ui.sk2-log-scavenge-lumber', {name, n: ev.gain})};
    return {cls:'', text: stone ? TX('ui.sk2-log-salvage', {name, total: ev.total}) : TX('ui.sk2-log-scavenge', {name, total: ev.total})}; }
  if(ev.type === 'equipLaid' && ev.forged) return {cls:'', text:TX('ui.sk2-log-forge', {name: nm(ev.byDefId), item: nm(ev.equipDefId)})};
  if(ev.type === 'statusFx' && ev.kind === 'transform') return {cls:'gold', text: ev.name && ev.name !== 'lycanthropy' && TRANSFORM_ICON[ev.name] ? TX('ui.log-tf-named', {name: nm(ev.attDefId), title: transformPresetName(ev.name)}) : TX('ui.log-transform', {name: nm(ev.attDefId)})};
  if(ev.type === 'crown'){ const who = ev.defId ? nm(ev.defId) : '', from = ev.fromDefId ? nm(ev.fromDefId) : '';
    if(ev.kind === 'take') return {cls:'gold', text:TX('ui.log-crown-take', {name: who})};
    if(ev.kind === 'drop') return {cls:'', text: who ? TX('ui.log-crown-drop', {name: who}) : TX('ui.log-crown-drop-gone')};
    if(ev.kind === 'pickup') return {cls:'gold', text:TX('ui.log-crown-pickup', {name: who})};
    if(ev.kind === 'liege') return {cls:'gold', text:TX('ui.log-crown-liege', {name: who})};
    if(ev.kind === 'steal') return {cls:'gold', text:TX('ui.log-crown-steal', {name: who, from})};
    if(ev.kind === 'fade') return {cls:'gold', text:TX('ui.log-crown-fade', {n: ev.gold || 0})};
    return null; }
  if(ev.type === 'gold') return ev.why === 'tribute' ? {cls:'gold', text:TX('ui.log-tribute', {name: nm(ev.defId), n: ev.amount})} : ev.defId ? {cls:'gold', text:TX('ui.log-econ-gold', {name: nm(ev.defId), n: ev.amount})} : null;
  if(ev.type === 'statusFx' && ev.kind === 'sk2Berry') return {cls:'', text:TX('ui.sk2-log-berry', {name: nm(ev.attDefId), total: ev.total})};
  if(ev.type === 'statusFx' && ev.kind === 'sk2BerryEat') return {cls:'', text:''};
  if(ev.type === 'heal' && ev.cause === 'repair') return {cls:'heal', text:TX('ui.sk2-log-repair', {name: nm(ev.attDefId), target: nm(ev.targetDefId), n: ev.amount})};
  if(ev.type === 'heal' && ev.cause === 'forage') return {cls:'heal', text:TX('ui.sk2-log-forage', {name: nm(ev.attDefId), target: nm(ev.targetDefId), n: ev.amount})};
  if(ev.type === 'rebuild' && ev.repair) return {cls:'heal', text:TX('ui.sk2-log-repair-bramble', {name: nm(ev.defId), n: ev.amount})};
  if(ev.type === 'skipTurn' && ev.reason === 'milling') return {cls:'', text:TX('ui.sk2-log-mill-holds', {name: nm(ev.defId)})};
  return null;
}
function rebuildVfx(ev){
  if(!ev || ev.type !== 'rebuild' || !matchState) return;
  const m = matchState, side = ev.side, amt = Math.max(0, Number(ev.amount)||0); if(!amt) return;
  const pl = m.players && m.players[side === 'A' ? 1 : 2];
  if(m.resolving && m.displayHqHp && m.displayHqHp[side] != null) m.displayHqHp[side] = Math.min((pl && pl.hq && pl.hq.maxHp) || Infinity, m.displayHqHp[side] + amt);
  const snd = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} };
  w2Later(m.resolving ? 0 : 420, ()=>{
    const castle = hqTileEl(side), src = ev.uid != null ? boardCardEl(ev.uid) : null, calm = reducedMotion() || fxLevel() === 'none';
    if(!calm && castle) floatGlyphs(src || castle, castle, src ? ['🪵', '🧱', '🪨', '🪵'] : ['🧱', '🪵'], {size:20, rise: src ? 46 : 24, rise2: src ? 4 : 30, ms:780});
    snd('woodKnock');
    setTimeout(()=>{
      try{ updateHqHpDisplay(side); }catch(e){}
      try{ floatText(hqRibbonFloatAnchor(side) || castle, '🔨 +' + amt, 'heal hq-big'); }catch(e){}
      const c2 = hqTileEl(side), tile = c2 && (c2.classList.contains('card-tile') ? c2 : (c2.querySelector('.card-tile') || c2));
      if(tile && !calm && tile.animate) try{ tile.animate([{transform:'scale(1)'}, {transform:'scale(1.045) translateY(-2px)', offset:.35}, {transform:'scale(.99) translateY(1px)', offset:.7}, {transform:'scale(1)'}], {duration:380, easing:'ease-out'}); }catch(e){}
      if(tile && !calm) pl2BrambleMendFx(tile);
      snd('woodKnock'); snd('healTone');
    }, calm ? 0 : 760);
  });
}
function fxHook(name, ...args){
  const FX = window.FX; if(!FX || reducedMotion() || fxLevel() === 'none') return;
  let env = null;
  FX_BATCHES.forEach(k=>{ const h = FX[k] && FX[k].hooks && FX[k].hooks[name]; if(typeof h !== 'function') return;
    try{ h(...args, env || (env = fxEnv())); }catch(e){ if(window.__fxDebug) console.warn('FX.' + k + '.hooks.' + name, e); } });
}
function en2GuardStepIn(ev){
  const g = boardCardEl(ev.targetUid), w = boardCardEl(ev.guardedUid); if(!g || !w || !hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
  const rc = matchState && matchState.replayCards && matchState.replayCards[ev.targetUid], dies = !!(rc && (rc.hp - (ev.dmg || 0)) <= 0);
  const am = animMs(), hitAt = am.windup + am.impactPad, sc = en2Local(g), gr = g.getBoundingClientRect(), wr = w.getBoundingClientRect(), at = boardCardEl(ev.attUid), ar = at && at.getBoundingClientRect();
  let dx = wr.left - gr.left, dy = wr.top - gr.top;
  if(ar){ const ty = (ar.top + ar.height/2) - (wr.top + wr.height/2); dy += Math.sign(ty) * Math.min(Math.abs(ty) * .3, wr.height * .32); }
  const pos0 = getComputedStyle(g).position, moveMs = Math.min(300, Math.max(200, hitAt * .6));
  g.classList.add('en2-guarding'); g.style.zIndex = '30'; if(pos0 === 'static') g.style.position = 'relative';
  const tiltRef = ar ? ((ar.left + ar.width/2) - (gr.left + gr.width/2)) : 0, tiltRef2 = ar ? ((ar.left + ar.width/2) - (wr.left + wr.width/2)) : 0;
  const tiltSide = Math.abs(tiltRef) >= 4 ? Math.sign(tiltRef) : Math.abs(tiltRef2) >= 4 ? Math.sign(tiltRef2) : (dx >= 0 ? 1 : -1);
  const tiltUp = !ar || (ar.top + ar.height/2) < (gr.top + gr.height/2), tilt = EN7_GUARD_TILT * tiltSide * (tiltUp ? 1 : -1);
  en2GuardStepIn.lastTilt = tilt; let tiltAnim = null;
  setTimeout(()=>{ try{ tiltAnim = g.animate([{rotate:'0deg'}, {rotate: tilt + 'deg'}], {duration: moveMs, easing:'ease-out', fill:'forwards'}); }catch(e){} }, Math.max(0, hitAt - moveMs - 30));
  const untilt = ()=>{ try{ const back = g.animate([{rotate: tilt + 'deg'}, {rotate:'0deg'}], {duration: 340, easing:'ease-in-out'}); if(tiltAnim) tiltAnim.cancel(); back.onfinish = ()=>{ try{ back.cancel(); }catch(e){} }; }catch(e){ if(tiltAnim) try{ tiltAnim.cancel(); }catch(e2){} } };
  setTimeout(()=>{ gsap.to(g, {left: (dx/sc) + 'px', top: (dy/sc) + 'px', duration:moveMs/1000, ease:'sine.inOut'}); }, Math.max(0, hitAt - moveMs - 30));
  if(ev.type !== 'evaded') setTimeout(()=> vis3BlockPulse(g), hitAt);
  if(dies) setTimeout(()=>{ const t = g.querySelector('.card-tile') || g; try{ t.animate([{translate:'0 0', rotate:'0deg'}, {translate:'-5px 0', rotate:'-4deg'}, {translate:'5px 0', rotate:'4deg'}, {translate:'-3px 0', rotate:'-2deg'}, {translate:'0 0', rotate:'0deg'}], {duration:300, easing:'ease-out', composite:'add'}); }catch(e){} }, hitAt + 20);
  else setTimeout(()=>{ untilt(); gsap.to(g, {left:'0px', top:'0px', duration:.34, ease:'sine.inOut', onComplete:()=>{ g.style.left = ''; g.style.top = ''; if(pos0 === 'static') g.style.position = ''; g.style.zIndex = ''; g.classList.remove('en2-guarding'); }}); }, hitAt + 360);
}
function en2Snap(cl, at, tl){ tl.to(cl.top, {rotation:-26, svgOrigin:'12 26', duration:.08, ease:'power2.out'}, at).to(cl.bot, {rotation:22, svgOrigin:'12 26', duration:.08, ease:'power2.out'}, at)
  .to([cl.top, cl.bot], {rotation:0, svgOrigin:'12 26', duration:.07, ease:'power3.in'}, at + .1); }
function en3RampartVfx(ev){
  const am = animMs(), at = am.windup + am.impactPad, rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid];
  const dies = !!(rc && (rc.hp||0) - (ev.dmg||0) <= 0);
  try{ vis3RampartStep(ev, at, dies); }catch(e){}
  if(rc) rc.hp = Math.max(0, (rc.hp||0) - (ev.dmg||0));
  setTimeout(()=>{ const u = boardCardEl(ev.uid), c = hqTileEl(ev.side); if(!u) return;
    if(c && hasGsap() && !reducedMotion() && fxAtLeast('low')){ const p = en2Ctr(c), q = en2Ctr(u), L = Math.hypot(q.x - p.x, q.y - p.y), ang = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI;
      const st = en2Layer('', 'en3-rampart-streak'); gsap.set(st, {x:p.x, y:p.y, width:L, height:6, rotation:ang, transformOrigin:'0% 50%', yPercent:-50, scaleX:0, opacity:1});
      gsap.timeline({onComplete:()=> st.remove()}).to(st, {scaleX:1, duration:.16, ease:'power2.out'}).to(st, {opacity:0, duration:.28}); }
    try{ if(reducedMotion() || !fxAtLeast('low')) shakeEl(u);   tintPulse(u, 'en3-rampart-pulse'); dnFloat(u, ev.dmg||0, {mods: ev.mods}); floatText(u, '🚧', 'buff'); }catch(e){}
    try{ updateCardHpDisplay(ev.uid); }catch(e){} }, at);
}
function en4ImpactMs(){ const am = animMs(); return am.windup + am.impactPad; }
function en4GreaterPoisonVfx(ev){
  const rc = matchState.replayCards && matchState.replayCards[ev.targetUid]; if(rc){ rc.gpoison = ev.total|0; rc.poison = ev.poison|0; }
  setTimeout(()=>{ const el = boardCardEl(ev.targetUid); if(!el) return; try{ updateCardStatusDisplay(ev.targetUid); }catch(e){}
    try{ floatText(el, ev.converted > 0 ? TX('ui.en4-float-gp-conv', {n: ev.converted}) : TX('ui.en4-float-gp', {n: ev.amount||1}), 'poison'); tintPulse(el, 'en4-gp-pulse'); SoundKit.poisonApply && SoundKit.poisonApply(); }catch(e){}
    if(hasGsap() && !reducedMotion() && fxAtLeast('low')){ const c = en2Ctr(el), sk = en2Layer('💀', 'en4-gp-skull'); gsap.set(sk, {x:c.x, y:c.y, xPercent:-50, yPercent:-50, scale:.3, opacity:0});
      gsap.timeline({onComplete:()=> sk.remove()}).to(sk, {scale:1.2, opacity:1, duration:.16, ease:'back.out(2.2)'}).to(sk, {scale:1, duration:.1}).to(sk, {opacity:0, y:'-=14', duration:.34, delay:.2}); } }, en4ImpactMs());
}
function en5BreachVfx(ev){
  const m = matchState, side = ev.targetSide;
  setTimeout(()=>{ if(matchState !== m) return; const hq = hqTileEl(side);
    try{ SoundKit.pierceTone && SoundKit.pierceTone(); }catch(e){}
    if(hq){ try{ flashHqDamage(hq); hq.classList.remove('en5-breach-hit'); void hq.offsetWidth; hq.classList.add('en5-breach-hit'); setTimeout(()=> hq.classList.remove('en5-breach-hit'), 600); }catch(e){} }
    { const at = hqRibbonFloatAnchor(side) || hq; if(at) try{ dnFloat(at, ev.dmg, {addCls:'hq-big en5-breach-num', fit:false}); }catch(e){} }
    try{ displayHqDamage(m, side, ev.dmg); }catch(e){}
    const src = boardCardEl(ev.attUid);
    if(src && hq && hasGsap() && !reducedMotion() && fxAtLeast('low')){ const a = en2Ctr(src), b = en2Ctr(hq), chip = en2Layer('🧱', 'en5-breach-chip');
      gsap.set(chip, {x:a.x, y:a.y, xPercent:-50, yPercent:-50, scale:.5, opacity:0});
      gsap.timeline({onComplete:()=>{ chip.remove(); try{ en2Ring(b.x, b.y, 70); }catch(e){} }})
        .to(chip, {opacity:1, scale:1, duration:.08})
        .to(chip, {x:b.x, y:b.y, rotation:200, duration:.32, ease:'power2.in'})
        .to(chip, {scale:1.4, opacity:0, duration:.14}); }
  }, en4ImpactMs());
}
function fx1206Ring(x, y, kind, s1, ms, delay, flat){ const f = flat ? .32 : 1, S = v=> `scale(${v}, ${(v*f).toFixed(2)})`;
  const e = fx1206Node('fx1206-ring', x, y, [{transform:S(.35), opacity:0}, {transform:S(.8), opacity:1, offset:.25}, {transform:S(s1), opacity:0}], ms, delay); e.style.setProperty('--c', FX1206[kind].c); return e; }
function vfxcTag(el, text, c, ms){
  if(!el || !fxAtLeast('low') || document.hidden || !document.body.animate) return null; const t = (el.querySelector && el.querySelector('.card-tile')) || el, r = t.getBoundingClientRect(); if(!r.width) return null;
  vfxcLive.a = vfxcLive.a.filter(x=> x.isConnected); if(vfxcLive.a.length >= 28) return null;
  const sp = vfx7Speed(), still = reducedMotion(), lane = vfxcLane(el, still), top0 = el.closest && el.closest('#rowEnemy, [data-row="enemy"]') ? .12 : .4;
  const kf = VFXC_RISE.map(([o, y], i)=> ({transform:`translateY(${still ? 0 : -y}px) scale(${i ? i === 1 ? 1.08 : 1 : .6})`, opacity:i && i < VFXC_RISE.length - 1 ? 1 : 0, offset:o}));
  const e = fx1206Node('vfxc-tag', r.left + r.width/2 + (lane % 2 ? 1 : -1)*Math.ceil(lane/2)*10, r.top + r.height*top0 + vfxcLaneY(el) + 10, kf, 870/sp, 0, text, 'linear');
  e.style.setProperty('--c', c); vfxcLive.a.push(e); return e;
}
function vfxcRoundTag(ev){
  const m = matchState; if(!ev || ev.type !== 'roundStart' || !m || m.testKit || m.over || !vfx7Draws()) return null;
  const bf = document.getElementById('battlefieldEl'), r = bf && bf.getBoundingClientRect(); if(!r || !r.width) return null;
  const w = VFXC_WASH[currentTimeOfDay()] || VFXC_WASH.day, sp = vfx7Speed();
  const e = vfxcN('vfxc-tag', r.left + r.width/2, r.top + 20, [[0, -8, .7, 0], [0, 0, 1.05, 1], [0, 0, 1, 1], [0, 4, 1, 0]], 1300/sp, 120/sp, {c:w[0], text:'Round ' + (ev.round | 0)});
  if(e){ e.style.background = `linear-gradient(90deg, ${w[0]}, ${w[1]})`; e.dataset.tod = currentTimeOfDay(); } return e;
}
function loadRecentOpponents(){ try{ return JSON.parse(localStorage.getItem(RECENT_OPP_KEY)||'[]') || []; }catch(e){ return []; } }
function renderSim(){
  const root = document.getElementById('view-sim');
  root.innerHTML = recentOpponentsPanelHTML() + `
    <div class="panel"><h2>Run the simulation</h2>
      <p class="panel-sub" id="simDeckSummary">Deck A: ${deckTotal(simDecks.A)} cards vs Deck B: ${deckTotal(simDecks.B)} cards</p>
      <div class="run-row">
        <label>Games: <input type="number" id="nInput" value="10000" min="1" max="2000000"></label>
        <button class="btn small" data-preset="1000" aria-label="1,000 games">1k</button>
        <button class="btn small" data-preset="10000" aria-label="10,000 games">10k</button>
        <button class="btn small" data-preset="100000" aria-label="100,000 games">100k</button>
        <button class="btn primary" id="runBtn">▶ Run</button>
      </div>
      <p class="run-error" id="simRunError" hidden></p>
      <progress id="runProgress" value="0" max="1" hidden></progress>
      <div id="resultsPanel" hidden>
        <div class="win-bar" id="winBar"></div>
        <p id="resultsSummary" style="font-size:13px; color:var(--ink-muted);"></p>
        <p class="hint-text">Win% Played / Influence are colored by how extreme they are — near-50% (or near-0 Influence) is normal; the further toward either 0% or 100% a card's number gets, the stronger the color, and a genuine outlier (≥90% or ≤10% Win% Played) goes rainbow. Click a column header to sort.</p>
        <div class="table-wrap"><table class="results" id="resultsTable"></table></div>
      </div>
    </div>
    <div class="panel"><h2>🥊 Solo Power Test</h2>
      <p class="panel-sub">Tests every card on a typical 3v3 board. <b>Effective Score</b> = combat impact (damage dealt + damage soaked, plus lethality/bramble-pressure/lumber bonuses) ÷ lumber cost — higher is better value.</p>
      <div class="run-row">
        <label>Rounds/trial: <input type="number" id="ptRounds" value="10" min="5" max="50" class="w-56"></label>
        <label>Trials/card: <input type="number" id="ptTrials" value="15" min="1" max="200" class="w-56"></label>
        <button class="btn primary" id="ptRunBtn">🥊 Run Power Test (all cards)</button>
      </div>
      <progress id="ptProgress" value="0" max="1" hidden></progress>
      <div id="ptResultsPanel" hidden>
        <div class="run-row" style="margin-top:4px;">
          <label>Type filter: <select id="ptFilterType"><option value="">All types</option>${Object.keys(ARCHETYPE_ICON).sort().map(a=>`<option value="${a}">${ARCHETYPE_ICON[a]||'🌰'} ${a}</option>`).join('')}</select></label>
          <label>Availability: <select id="ptFilterLock"><option value="">All cards</option><option value="locked">Locked only</option><option value="unlocked">Unlocked only</option></select></label>
        </div>
        <p class="hint-text">Effective Score color scale: pink below 25, green at 25, trending red toward 100, trending black toward 999. Click a column header to sort.</p>
        <div class="table-wrap"><table class="results" id="ptResultsTable"></table></div>
      </div>
    </div>
    <div class="panel"><h2>Deck builders</h2>
      <!-- 2026-09-16 follow-up: "Run Myriad Simulation" relabeled to "Set Myriad Deck" (all
           it actually does is POPULATE both decks with one of every draftable card — running
           the simulation itself is still the ▶ Run button above) and moved down here to sit
           with the deck editor, alongside each deck's own Reset button, since both are
           deck-CONTENT actions rather than simulation-RUN actions. -->
      <div class="run-row" style="margin-bottom:10px;">
        <button class="btn primary" id="myriadBtn">🌌 Set Myriad Deck</button>
        <!-- Item #1 (2026-09-18): "Set Myriad Deck should have a toggle 'unlocked' only or
             'all'" — a plain two-option select next to the button; getMyriadIds() reads
             myriadIncludeLocked, so re-clicking "Set Myriad Deck" after flipping this re-fills
             both decks against the new roster (it doesn't auto-refill on its own — same
             one-shot-action convention the button itself already has). -->
        <label style="font-size:12px;">Roster: <select id="myriadLockFilter">
          <option value="unlocked"${myriadIncludeLocked?'':' selected'}>Unlocked only</option>
          <option value="all"${myriadIncludeLocked?' selected':''}>All cards</option>
        </select></label>
        <span class="hint-text">Fills BOTH decks below with one copy of every ${myriadIncludeLocked?'':'unlocked '}draftable card, for a full-roster simulation run.</span>
      </div>
      <div class="deck-cols">
        ${simDeckColHTML('A','Deck A')}
        ${simDeckColHTML('B','Deck B')}
      </div>
    </div>`;
  document.getElementById('myriadBtn').addEventListener('click', ()=>{ applyMyriad(); updateSimDeckSummary(); });
  const myriadLockFilter = document.getElementById('myriadLockFilter');
  if(myriadLockFilter) myriadLockFilter.addEventListener('change', (e)=>{
    const wasMyriadActive = simMyriadActive();
    myriadIncludeLocked = e.target.value==='all';
    if(wasMyriadActive){ applyMyriad(); updateSimDeckSummary(); } else { renderSim(); }
  });
  document.querySelectorAll('[data-reset-deck]').forEach(b=> b.addEventListener('click', ()=>{
    const side = b.getAttribute('data-reset-deck');
    simDecks[side] = {};
    renderSimPools();
  }));
  document.querySelectorAll('[data-pvp-test-deck]').forEach(sel=> sel.addEventListener('change', ()=>{ const d = sel.value === '' ? null : PVP_TEST_DECKS[+sel.value]; if(!d) return; simDecks[sel.dataset.pvpTestDeck] = Object.assign({}, d.cards); renderSimPools(); updateSimDeckSummary(); }));
  document.querySelectorAll('[data-preset]').forEach(b=> b.addEventListener('click', ()=>{ document.getElementById('nInput').value = b.getAttribute('data-preset'); }));
  document.getElementById('runBtn').addEventListener('click', runSimulation);
  wireRecentOpponents();
  document.getElementById('ptRunBtn').addEventListener('click', runPowerTest);
  const ptFilterType = document.getElementById('ptFilterType'), ptFilterLock = document.getElementById('ptFilterLock');
  if(ptFilterType) ptFilterType.addEventListener('change', renderPowerResults);
  if(ptFilterLock) ptFilterLock.addEventListener('change', renderPowerResults);
  if(powerResults) renderPowerResults();
  renderSimPools();
}
function renderPowerResults(){
  const panel = document.getElementById('ptResultsPanel'); if(!panel || !powerResults) return;
  panel.hidden = false;
  const typeFilter = document.getElementById('ptFilterType');
  const lockFilter = document.getElementById('ptFilterLock');
  const tv = typeFilter ? typeFilter.value : '';
  const lv = lockFilter ? lockFilter.value : '';
  let rows = powerResults;
  if(tv) rows = rows.filter(r=> r.archetypes.includes(tv));
  if(lv==='locked') rows = rows.filter(r=> r.locked);
  else if(lv==='unlocked') rows = rows.filter(r=> !r.locked);
  const cols = [['name','Card'],['archetypes','Type'],['locked','Availability'],['score','Effective Score'],['cost','Lumber Cost'],['lumberGen','Lumber Generated'],['dmgDone','Effective Damage Done'],['dmgTaken','Effective Damage Taken'],['lethalityPct','Lethality Ratio%'],['castleDmgT5','Bramble Damage (Turn 5)']];
  const table = document.getElementById('ptResultsTable');
  table.innerHTML = `<thead><tr>${cols.map(([k,l])=>`<th data-sort="${k}">${l}</th>`).join('')}</tr></thead><tbody>${powerRowsHTML(rows)}</tbody>`;
  table.querySelectorAll('th').forEach(th=> th.addEventListener('click', ()=>{
    const key = th.getAttribute('data-sort');
    rows.sort((a,b)=> typeof a[key]==='string' ? String(a[key]).localeCompare(String(b[key])) : (Number(b[key])-Number(a[key])));
    table.querySelector('tbody').innerHTML = powerRowsHTML(rows);
  }));
}
function simDeckColHTML(side, label){
  return `<div class="deck-col">
    <h3 style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">${label} <span style="font-weight:400; font-size:12px; color:var(--ink-muted);" id="count${side}">${deckTotal(simDecks[side])} cards</span>
      <button class="btn small ghost" data-reset-deck="${side}" title="Clear this deck back to empty" style="margin-left:auto;">↺ Reset</button>
    </h3>
    ${PVP_TEST_DECKS.length ? `<select data-pvp-test-deck="${side}" aria-label="PvP test deck" style="width:100%; margin-bottom:8px;"><option value="">PvP test deck…</option>${PVP_TEST_DECKS.map((d, i)=> `<option value="${i}">${escapeHtml(d.id + ' · ' + d.name)}</option>`).join('')}</select>` : ''  }
    <div class="deck-list-mini" id="deckList${side}"></div>
    <input data-text-filter autocomplete="off" type="text" placeholder="Filter pool…" id="poolFilter${side}" style="width:100%; margin-bottom:8px; padding:6px 8px; border:1px solid var(--surface-border); border-radius:8px;">
    <div class="pool-grid" id="pool${side}"></div>
  </div>`;
}
function simMyriadActive(){
  const ids = getMyriadIds();
  if(!ids.length) return false;
  return ['A','B'].every(side=> ids.every(id=> simDecks[side][id]===1) && Object.keys(simDecks[side]).length===ids.length);
}
function statColorClassForWinPct(frac){
  const pct = frac*100;
  if(pct>=90 || pct<=10) return 'stat-rainbow';
  if(pct>=75) return 'stat-great';
  if(pct>=60) return 'stat-good';
  if(pct>=52) return 'stat-mild-good';
  if(pct>=48) return 'stat-normal';
  if(pct>=40) return 'stat-mild-bad';
  if(pct>=25) return 'stat-bad';
  return 'stat-terrible';
}
function forgeCopyBreakdown(id){
  const m = new Map(); ((typeof myCardCopies !== 'undefined' && myCardCopies[id]) || []).forEach(c=>{ const t = forgeCopyTreatment(c); m.set(t, (m.get(t) || 0) + 1); });
  return [...m.entries()].sort((x, y)=> y[1] - x[1]).map(([t, n])=> t + ' ×' + n).join(', ');
}
function forgeBaseDef(id){ return (id in liveCards ? liveCards[id] : CARD_DEFS_BASELINE[id]) || getCardDefs()[id]; }
function scheduleForgeFlareUp(){
  if(forgeFlareTimer) return;
  forgeFlareTimer = setTimeout(()=>{ forgeFlareTimer = null; if(forgeOnScreen()){ forgeFlareUp(); scheduleForgeFlareUp(); } }, 45000 + Math.random()*30000);
}
function wireForgeMateriaBench(root){
  root.querySelectorAll('[data-fmb]').forEach(b=>{ if(b._fmb) return; b._fmb = 1; b.addEventListener('click', ()=>{
    if(b.dataset.fmb === 'hero'){ switchTab(tabOpen('stomp') ? 'stomp' : 'deck'); return; }
    if(b.dataset.fmb === 'open' || b.dataset.fmb === 'close'){ forgeBenchOpen = b.dataset.fmb === 'open'; renderForge(); return; }
    if(craftMateria()) renderForge();
  }); });
}
function skirmishDropApplies(node, mapId){
  if(!node || node.tower || node.virtual || baseKind(node.kind || 'skirmish') !== 'skirmish') return false;
  if(nodeRewardCardIds(mapId, node.key).length) return false;
  if(cardRewardTokens(node).length) return false;
  if(nodeFirstClearPacks(mapId, node).length) return false;
  return true;
}
function dropShieldBonus(kind){ kind = kind || 'skirmish'; const b = DROP_SHIELD_BONUS[kind] != null ? DROP_SHIELD_BONUS[kind] : DROP_SHIELD_BONUS[baseKind(kind)]; return b || 0; }
function forgeRefineIdx(id){ const uid = forgeUid(id); return uid ? copyIndexByUid(id, uid) : bestCopyIndex(id); }
function gemFuseHTML(){ const st = materiaStore();
  return `<div class="c3-fuse"><p class="forge-note"><b>${escapeHtml(TX('ui.c3-fuse-title'))}</b> ${escapeHtml(TX('ui.c3-fuse-how'))}</p><div class="ench-grid">${MATERIA_KINDS.map(m=>{ const into = socketKind(m.id + '2');
    return `<button type="button" class="ench-opt" data-gem-fuse="${m.id}" ${gemFuseProblem(m.id) ? 'aria-disabled="true"' : ''}><span class="eo-ico">${m.icon}${m.icon}</span><b>${escapeHtml(TX('ui.c3-fuse-into', {gem: socketGemName(into.id)}))}</b><small>${escapeHtml(socketGemFx(into.id))}</small><span class="eo-have">${escapeHtml(TX('ui.c3-fuse-have', {n: st[m.id]||0, g: st[into.id]||0}))}</span></button>`; }).join('')}</div>
    <p class="forge-note h1-cost-line">${escapeHtml(TX('ui.c3-fuse-cost'))}${btnCostHTML(GEM_FUSE_COST)}</p></div>`; }
function fuseReachText(p){
  if(p.level >= 10) return TX('ui.fg-fuse-lb');
  if(p.paysTo > p.level) return TX('ui.fg-fuse-pays', {from: p.level, to: p.paysTo}) + (p.paysTo < 10 && p.nextPct > 0 ? ' · ' + TX('ui.fg-fuse-part', {pct: Math.round(p.nextPct * 100), next: p.paysTo + 1}) : '');
  return TX('ui.fg-fuse-part', {pct: Math.round(p.nextPct * 100), next: p.level + 1});
}
function fuseStageAnimation(n){
  return new Promise(resolve=>{
    const stage = document.getElementById('anvilStage'), target = stage && stage.querySelector('.forge-preview-wrap .card-tile');
    const chips = stage ? [...stage.querySelectorAll('.fg-fuse-chip')].reverse().slice(0, Math.max(1, Math.min(6, n | 0))) : [];
    if(!stage || !target || !chips.length || reducedMotion() || !target.animate){ resolve(); return; }
    stage.classList.add('is-fusing');
    const tr = target.getBoundingClientRect(), step = 170;
    chips.forEach((ch, k)=> setTimeout(()=>{
      const r = ch.getBoundingClientRect(), s = r.width / Math.max(1, ch.offsetWidth) || 1;
      const dx = ((tr.left + tr.width / 2) - (r.left + r.width / 2)) / s, dy = ((tr.top + tr.height / 2) - (r.top + r.height / 2)) / s;
      ch.animate([{transform:'translate(0,0) scale(1)', opacity:1}, {transform:`translate(${dx * .6}px, ${dy * .6 - 24}px) scale(.8)`, opacity:1, offset:.55}, {transform:`translate(${dx}px, ${dy}px) scale(.3)`, opacity:0}], {duration: 420, easing:'cubic-bezier(.5,0,.6,1)', fill:'forwards'})
        .onfinish = ()=>{ target.animate([{transform:'scale(1)', filter:'brightness(1)'}, {transform:'scale(1.07)', filter:'brightness(1.6)'}, {transform:'scale(1)', filter:'brightness(1)'}], {duration: 260, easing:'ease-out'}); try{ SoundKit.materiaForm && SoundKit.materiaForm(); }catch(e){} };
    }, k * step));
    setTimeout(()=>{ stage.classList.remove('is-fusing'); stage.classList.add('is-fused'); setTimeout(()=>{ stage.classList.remove('is-fused'); resolve(); }, 520); }, chips.length * step + 420);
  });
}
function forgePromotionHTML(id, sel, L){
  const targets = promotionTargets(id); if(!targets.length) return '';
  if(!PROMOTION_PAGE_LIVE) return `<div class="forge-promote is-soon"><div class="fp-head">⬆ ${escapeHtml(TX('ui.tu2-promo-title'))} <span class="tu2-soon-chip">${escapeHtml(TX('ui.tu2-coming-soon'))}</span></div><p class="forge-note">${escapeHtml(TX('ui.tu2-promo-forge-note'))}</p><button type="button" class="btn small" data-go-promotion>${escapeHtml(TX('ui.tu2-promo-open'))}</button></div>`;
  const defs = getCardDefs(), at = Math.max(1, Number(sel.promoteAt)||3);
  if(L < at) return `<div class="forge-promote is-locked"><div class="fp-head">⬆ ${escapeHtml(_t('Promotion at Lv {n}', {n:at}))}</div><p class="forge-note">${targets.map(t=> `${defs[t].icon||''} ${escapeHtml(defs[t].name)}`).join(' · ')}</p></div>`;
  if(!targets.includes(forgePromotePick)) forgePromotePick = null;
  const afford = myCurrencies.gold >= PROMOTE_COST.gold && myCurrencies.dust >= PROMOTE_COST.dust;
  const pick = forgePromotePick && defs[forgePromotePick];
  return `<div class="forge-promote">
    <div class="fp-head">⬆ ${escapeHtml(_t('Promote'))}</div>
    <p class="forge-note">${escapeHtml(_t('Pick what it becomes. Your decks get the new card; this one goes back to level 0.'))}</p>
    <div class="fp-choices">${targets.map(t=> `<button type="button" class="fp-choice ${t===forgePromotePick?'selected':''}" data-promote="${escapeAttr(t)}" aria-pressed="${t===forgePromotePick}">${cardTileHTML(defs[t], {inPlay:true})}${myUnlockedCardIds.has(t) ? '<span class="fp-owned">✓</span>' : ''}</button>`).join('')}</div>
    <button type="button" class="btn primary forge-act" id="forgePromoteBtn" ${pick && afford ? '' : 'aria-disabled="true"'}>⬆ ${pick ? escapeHtml(_t('Promote to {name}', {name:pick.name})) : escapeHtml(_t('Pick a promotion'))}${btnCostHTML(PROMOTE_COST)}</button>
  </div>`;
}
function homeReadyCount(){
  let q = 0, a = 0; try{ q = tabOpen('quests') ? claimableQuestCount() : 0; }catch(e){}
  try{ if(tabOpen('deck')){ const ctx = achievementContext(); a = ACHIEVEMENT_DEFS.filter(d=>{ const st = achievementStatus(d, ctx); return st.claimable && !st.claimed; }).length; } }catch(e){}
  return {q, a};
}
function homeGo(tab, sub){
  if(tab === 'play') playSubTab = sub || 'conquest';
  if(tab === 'codex') codexSubTab = sub || 'browse';
  if(tab === 'deck'){ deckSubTab = 'list'; deckHeroView = false; deckOpenBuilderOnce = false; }
  if(tab === 'achievements'){ achvFilter = 'all'; achvTier = ''; achvReward = ''; }
  switchTab(tab);
}
function saveItems(o){ try{ localStorage.setItem(ITEMS_KEY, JSON.stringify(o)); }catch(e){} }
function addRaidTicketItems(n){ const v = Math.max(0, raidTicketItems() + Math.round(Number(n) || 0)); try{ localStorage.setItem(RAID_TICKET_ITEM_KEY, String(v)); }catch(e){} return v; }
function shopRaidTicketOnShelf(){ if(adminModeEnabled) return true; if(!tabOpen('raid')) return false; return shopRaidTicketInStockDay(itemDay()); }
function c18SpMarkDesc(n){ return TX('ui.c18-sp-mark-desc', {name: c18SpCardName(n)}); }
function wireHomeMenuFlourish(root){
  root.querySelectorAll('.home-menu-btn, .home-menu-btn-small').forEach(btn=>{
    const maxTilt = btn.classList.contains('home-menu-btn') ? 10 : 6;
    btn.addEventListener('mousemove', (e)=>{
      const r = btn.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      btn.style.setProperty('--tiltY', (-nx * maxTilt).toFixed(2) + 'deg');
      btn.style.setProperty('--tiltX', (ny * maxTilt).toFixed(2) + 'deg');
    });
    btn.addEventListener('mouseleave', ()=>{
      btn.style.setProperty('--tiltX', '0deg');
      btn.style.setProperty('--tiltY', '0deg');
    });
    btn.addEventListener('click', ()=>{
      btn.classList.remove('btn-dazzle');
      void btn.offsetWidth;
      btn.classList.add('btn-dazzle');
    });
    btn.addEventListener('animationend', (e)=>{ if(e.animationName==='menuBtnClickPop') btn.classList.remove('btn-dazzle'); });
  });
  const chestnut = root.querySelector('.home-menu-mark');
  if(chestnut){
    chestnut.addEventListener('click', ()=>{
      SoundKit.woodKnock();
      chestnut.classList.remove('chestnut-knock');
      void chestnut.offsetWidth;
      chestnut.classList.add('chestnut-knock');
    });
    chestnut.addEventListener('animationend', (e)=>{ if(e.animationName==='knockVibrate') chestnut.classList.remove('chestnut-knock'); });
  }
}
function commitDeckDraft(){
  deckDraftOn = false;
  try{ saveMyDeck(); saveMyCharacter(); saveMyLeader(); } finally { deckDraftOn = !!deckEditingId; }
  deckDirty = false; refreshDeckSaveBar();
  try{ SoundKit.deckSave(); }catch(e){}
}
function dlFourCards(d, defs){
  const counts = d.counts || {}, lead = d.leaderId && defs[d.leaderId] ? d.leaderId : null;
  const rest = Object.keys(counts).filter(id=> counts[id] > 0 && defs[id] && id !== lead).sort((a, b)=> counts[b] - counts[a] || swapStrength(defs[b]) - swapStrength(defs[a]) || a.localeCompare(b));
  return (lead ? [lead] : []).concat(rest).slice(0, 3);
}
function packCommonShare(no){ if(!(no > 0)) return null; return no < PACK_COMMON_SHARE.length ? PACK_COMMON_SHARE[no] : 30; }
function shelfPrice(p, qty){ return qty > 1 ? packSetCost(p, qty) : {gold:p.cost.gold||0, gems:p.cost.gems||0, discount:0}; }
function nav4ShopGo(mode){ return ()=>{ const b = currentTab === 'shop' && document.querySelector('[data-nav1shop="' + mode + '"]'); if(b){ b.click(); return; } shopMode = mode; shopSelected = null; switchTab('shop'); }; }
function ux1207TabFades(){ const bars = [...document.querySelectorAll('#appWrap .pb-shortcuts, #appWrap .codex-sub-tabs, #appWrap .play-subtabs')], on = bars.map(e=> e.scrollWidth - e.clientWidth - e.scrollLeft > 6); bars.forEach((e, i)=>{ if(e.classList.contains('has-more') !== on[i]) e.classList.toggle('has-more', on[i]); }); }
function nav3Mount(){
  if(document.getElementById('nav3Tabs')) return;
  const tb = document.querySelector('.topbar'), chip = document.getElementById('accountChip'); if(!tb) return;
  const mk = (tag, id, cls, html)=>{ const e = document.createElement(tag); e.id = id; if(cls) e.className = cls; if(html) e.innerHTML = html; return e; };
  const back = mk('button', 'nav3Back', 'pb-back', '<span aria-hidden="true">‹</span>'); back.type = 'button'; back.setAttribute('aria-label', _t('Back')); tb.insertBefore(back, tb.firstChild);
  back.addEventListener('click', ()=>{ const b = document.querySelector('#pageBackBar .pb-back'); if(b) b.click(); else switchTab('home'); });
  const coins = mk('span', 'nav3Coins', 'energy-pill'); coins.setAttribute('aria-label', 'Maple Leaves'); tb.insertBefore(coins, chip);
  const av = mk('button', 'nav3Avatar', 'account-chip', '<span class="account-chip-ico">👤</span>'); av.type = 'button'; av.setAttribute('aria-haspopup', 'true'); av.setAttribute('aria-label', TX('ui.home-profile')); tb.appendChild(av);
  const trek = mk('button', 'nav3Trek', 'account-chip', '<span aria-hidden="true">🚐</span>'); trek.type = 'button'; trek.dataset.trailBadge = ''; trek.title = TX('ui.uxg-trek-tip'); trek.setAttribute('aria-label', TX('ui.res4-trail-name')); tb.appendChild(trek);
  trek.addEventListener('click', ()=>{ try{ SoundKit.woodKnock(); }catch(_){} if(currentTab === 'trail'){ ui14GoToMap(); return; } exitConquestImmersive(); switchTab('trail'); });
  const ctl = mk('div', 'n5Ctrls'); tb.appendChild(ctl); ['energyPill', 'nav3Coins', 'nav3Trek', 'accountChip', 'userPill', 'dbPill', 'nav3Avatar'].forEach(id=>{ const e = document.getElementById(id); if(e) ctl.appendChild(e); });
  const nav = mk('nav', 'nav3Tabs'); nav.setAttribute('aria-label', 'Main');
  nav.innerHTML = NAV3_TABS.map(t=> `<button type="button" data-n3="${t.k}"${t.cls ? ' class="' + t.cls + '"' : ''}><span class="n3i" aria-hidden="true">${t.ico}</span><span class="n3l"></span></button>`).join('');
  nav.addEventListener('click', e=>{ const b = e.target.closest('[data-n3]'); if(!b) return; const t = NAV3_TABS.find(x=> x.k === b.dataset.n3); try{ SoundKit.woodKnock(); }catch(_){}
    if(nav3Locked(t)){ showToast(TX('toast.that-opens-up-later-keep-pushing')); return; } t.go(); });
  document.body.appendChild(nav);
  const menu = mk('div', 'nav3Menu'); menu.hidden = true; menu.setAttribute('role', 'menu'); document.body.appendChild(menu);
  const items = ()=> [['👤', TX('ui.home-profile'), ()=> switchTab('profile')], ['👗', TX('ui.cos2-wardrobe'), ()=> cos2OpenWardrobe('avatar')], ['⚙️', _t('Settings'), ()=> document.getElementById('settingsBtn').click()], ['⚡', `${_t('Energy')} ${settleEnergy().ui17Inf ? '∞' : currentEnergy() + '/' + energyMax()}`, ()=> openEnergyPanel(av)]].concat(isSignedIn() ? [['🚪', _t('Sign out'), ()=> signOutAndSwitch()]] : []);
  av.addEventListener('click', e=>{ e.stopPropagation(); if(!menu.hidden){ menu.hidden = true; return; } const its = items(); menu.innerHTML = its.map((x, i)=> `<button type="button" role="menuitem" data-i="${i}"><span aria-hidden="true">${x[0]}</span>${escapeHtml(x[1])}</button>`).join(''); menu.hidden = false;
    menu.onclick = ev=>{ const b = ev.target.closest('[data-i]'); if(!b) return; menu.hidden = true; setTimeout(its[+b.dataset.i][2], 0); }; });
  document.addEventListener('click', e=>{ if(!menu.hidden && !menu.contains(e.target)) menu.hidden = true; });
  const fb = mk('div', 'nav3FightBar'); fb.setAttribute('role', 'toolbar');
  fb.innerHTML = `<button type="button" data-real="ffBtn" id="n3fSpeed"></button><button type="button" data-real="battleLogHudBtn" id="n3fLog">📜</button><button type="button" data-real="fsBtn" class="n3-c">⤢</button><button type="button" data-real="settingsBtnHud">⚙️</button><button type="button" data-real="quitMatchBtn" id="n3fQuit">🚪</button><button type="button" id="n3fMore" aria-label="${TX('ui.uiux1a-more')}" aria-haspopup="true">⋯</button><button type="button" data-real="skipZone" id="n3fPass" class="n3-pass"></button>`;
  document.body.appendChild(fb);
  const sheet = mk('div', 'nav3Sheet'); sheet.hidden = true; document.body.appendChild(sheet);
  const closeSheet = ()=>{ sheet.hidden = true; };
  fb.addEventListener('click', e=>{ const b = e.target.closest('button'); if(!b) return;
    if(b.id === 'n3fMore'){ if(!sheet.hidden) return closeSheet(); sheet.innerHTML = ['fsBtn', 'settingsBtnHud'].concat(TRC_EXTRA_IDS.filter(x=> x !== 'fsBtn')).map(id=>{ const r = document.getElementById(id); if(!r) return ''; const ico = NAV3_MORE_ICO[id] || (r.querySelector('.trc-ico') || r).textContent.trim().slice(0, 2) || '•', lbl = r.getAttribute('aria-label') || r.title || '', ar = id === 'quitMatchBtn' && /Save/.test(lbl) ? '💾' : ico;
        return `<button type="button" data-real="${id}" aria-label="${escapeAttr(lbl)}"><span class="n3-ic" aria-hidden="true">${escapeHtml(ar)}</span><span class="n3-lbl">${escapeHtml(lbl)}</span></button>`; }).join(''); sheet.hidden = false; return; }
    if(b.id === 'n3fQuit' && !b.classList.contains('is-armed')){ b.classList.add('is-armed'); b.textContent = '?'; clearTimeout(b._dis); b._dis = setTimeout(()=>{ b.classList.remove('is-armed'); b.textContent = '🚪'; }, 3500); return; }
    const r = document.getElementById(b.dataset.real); if(r) r.click(); setTimeout(nav3FightSync, 60); });
  sheet.addEventListener('click', e=>{ const b = e.target.closest('[data-real]'); if(!b) return; const id = b.dataset.real;
    if(id === 'quitMatchBtn' && !b.classList.contains('is-armed')){ b.classList.add('is-armed'); b.lastChild.textContent = ' ' + TX('ui.nav3-quit-again'); return; }
    closeSheet(); const r = document.getElementById(id); if(r) r.click(); });
  document.addEventListener('pointerdown', e=>{ if(!sheet.hidden && !sheet.contains(e.target) && e.target.id !== 'n3fMore') closeSheet(); }, true);
  const vp = document.getElementById('view-play'); if(vp) new MutationObserver(nav3FightSync).observe(vp, {childList: true});
}
function pixelSpriteSVG(kind){
  const P = SHOP_FOLK_PIX[kind]; if(!P) return ''; let r = '';
  P.rows.forEach((row, y)=>{ for(let x = 0; x < row.length;){ const ch = row[x]; let n = 1; while(x + n < row.length && row[x + n] === ch) n++;
    if(ch !== '.' && P.pal[ch]) r += `<rect x="${x}" y="${y}" width="${n}" height="1" fill="${P.pal[ch]}"/>`; x += n; } });
  return `<svg viewBox="0 0 16 ${P.rows.length}" width="100%" height="100%" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
}
function nestState(){ try{ const n = JSON.parse(localStorage.getItem(NEST_KEY)||'{}'); return {nurse: n.nurse || null, eggs: Array.isArray(n.eggs) ? n.eggs : [], built: Number.isFinite(n.built) ? n.built : undefined, ground: n.ground}; }catch(e){ return {nurse:null, eggs:[]}; } }
function nurseMasteryTip(id){ const p = nurseMasteryParts(id); if(!p) return '';
  return `Nursing mastery ${p.total}: Rarity ${p.rarity} + Level ${p.level}${p.nursing ? ' + Nursing 5' : ''}${p.bonus ? ' + 3 for reaching 10' : ''}. As Nurse master it makes the Nest ${Math.round(Math.min(NURSE_SPEED_CAP, p.total * NURSE_SPEED_PER_POINT) * 100)}% faster.`; }
function nestSlotsOpen(n){ return Math.min(NEST_SLOTS, 1 + nestBuiltCount(n)); }
function nestPoolFor(type){
  const t = NEST_TYPES[type] || NEST_TYPES.woodland, defs = getCardDefs();
  return Object.values(defs).filter(d=> d && !d.token && !d.test && !d.hero && !d.cardType && ['common','uncommon','rare'].includes(d.rarity || 'common') && ['map','pack'].includes(cardSourceOf(d).kind) && t.test(d));
}
function neWalletHTML(kinds){
  return `<div class="ne-wallet" role="group" aria-label="${escapeAttr(TX('ui.ne-wallet-label'))}"><small class="ne-wallet-k">${escapeHtml(TX('ui.ne-wallet-label'))}</small>${(kinds || []).filter(k=> CURRENCY_META[k]).map(k=> currencyPillHTML(k, 'forge-cur-' + k)).join('')}</div>`;
}
function packCardReached(d, reach){
  if(reach === Infinity) return true;
  const s = cardSourceOf(d); if(!basicPackTierOf(d) && (s.kind !== 'pack' || Number(s.tier) === 11)) return true;
  { const f = cardFirstMapList(d), pt = f ? null : basicPackTierOf(d); if(f ? reach < f.n : pt && reach < (PACK_TIER_FROM_MAP[pt] != null ? PACK_TIER_FROM_MAP[pt] : packMapRange(pt)[0])) return false; }
  return rarityRevealedForPlayer(d.rarity, reach);
}
function loadSubfactions(){ try{ return new Set(JSON.parse(localStorage.getItem(SUBFACTIONS_KEY) || '[]')); }catch(e){ return new Set(); } }
function factionPackPool(fp, which){
  const defs = getCardDefs();
  if(which === 'general') return packCardPool(defs, 'basic', false, true  ).filter(id=> !(fp.own && packPoolOf(defs[id]) === fp.own));
  if(fp.kind === 'faction') return faction2SideIds(fp.faction);
  const ofPeople = id=>{ try{ const ps = peopleOfCard(defs[id]); return fp.people === 'folk' ? (ps.size === 0 || ps.has('folk')) : ps.has(fp.people); }catch(e){ return false; } };
  return packCardPool(defs, 'basic', false, true).filter(ofPeople);
}
function noteFactionReceived(n, st){ const own = !st; st = st || loadFactionPool(); st.received = factionReceived(st) + Math.max(0, n|0); if(own) saveFactionPool(st); return st.received; }
function factionTakeOut(st, id){ st.left[id] -= 1; st.collected = (st.collected|0) + 1; st.given = st.given || {}; st.given[id] = (st.given[id] || 0) + 1; noteFactionReceived(1, st); }
function factionReward(rnd){
  const st = loadFactionPool(), id = faction2OwnDraw(st, rnd); if(!id) return null; saveFactionPool(st);
  return grantOne(id, 'factionReward') ? id : null;
}
function factionGrowth(rnd){
  rnd = rnd || Math.random; const st = loadFactionPool(), defs = getCardDefs(), map = trackMapReached(), owed = faction2Owed(st);
  const left = st.growth.filter(id=> faction2Drawable(st, id, map, owed) > 0); if(!left.length) return null;
  const rank = id=> RARITY_TIER_BANDS.indexOf(defs[id].rarity || 'common');
  const low = Math.min(...left.map(rank)), cands = left.filter(id=> rank(id) === low), pick = cands[Math.floor(rnd()*cands.length)];
  st.growth = st.growth.filter(id=> id !== pick); factionTakeOut(st, pick); saveFactionPool(st);
  return grantOne(pick, 'factionGrowth') ? pick : null;
}
function grantRewardTokens(node){ const out = []; cardRewardTokens(node).forEach(t=>{ const id = REWARD_TOKENS[t].run(); if(id) out.push(id); }); return out; }
function nodeFirstClearPacks(mapId, node){
  const out = []; if(!node) return out;
  if(node.firstPack) out.push({kind:'free', id:node.firstPack});
  if(node.firstFactionPack) out.push({kind:'faction', id: FACTION_PACKS[node.firstFactionPack] ? node.firstFactionPack : 'mine'});
  if(!node.firstPack && !node.firstFactionPack){ const rp = SKIRMISH_FIRST_PACKS[mapId + ':' + node.key]; if(rp) out.push(Object.assign({}, rp)); }
  if(!node.firstPack) try{ mapEndPackRefs(mapId, node).forEach(r=> out.push(r)); }catch(e){}
  try{ const idx = mainConquestMaps().findIndex(m=> m.id === mapId), pid = MAP_FREE_PACKS[idx]; if(pid && !node.firstPack && mapRewardNodeKey(mainConquestMaps()[idx]) === node.key) out.push({kind:'free', id:pid}); }catch(e){}
  return out;
}
function grantMapEndPacks(idx){
  if(!MAP_END_PACKS) return null; const map = mainConquestMaps()[idx]; if(!map) return null;
  const refs = mapEndPackRefs(map.id, map.nodes.find(n=> n.key === mapRewardNodeKey(map)));
  if(!armouryOpen()){ refs.forEach(holdPackForArmoury); return refs; }
  refs.forEach(ref=>{ if(ref.kind === 'end') grantEndPack(ref.id); else grantFactionPack(myFactionPackId(), 1); });
  return refs;
}
function packPressFeedback(pack, faceK){
  let ov = document.getElementById('packOpenOverlay'); if(!ov){ ov = document.createElement('div'); ov.id = 'packOpenOverlay'; document.body.appendChild(ov); }
  document.documentElement.classList.add('po2-open');
  const a = packCoverArt(pack, faceK) || packCoverArt(pack);
  ov.className = 'pack-open-overlay po2'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Opening ' + pack.name);
  ov.innerHTML = `<div class="po2-top"><span class="po2-count">${escapeHtml(pack.name)}</span></div><div class="po2-stage"><div class="po2-pile-wrap"><div class="po2-pack is-pending" id="poPack"><span class="po2-shadow" aria-hidden="true"></span><div class="po2-body"><div class="po2-art" style="${a ? `background-image:url('${escapeAttr(a)}')` : ''}"></div><div class="po2-label"><span class="po2-ico">${pack.icon}</span><b>${escapeHtml(pack.name)}</b></div></div></div></div></div>`;
  ov.hidden = false; document.documentElement.classList.add('po2-open');
}
function ui17BuyAgainState(){ return ensureGroup("pack").then(()=> ui17BuyAgainState.apply(this, arguments)); }
async function joinGuild(guildId){
  if(!sbClient || !cloudUserId) return {error:'Not signed in.'};
  const g = (guildBrowseList||[]).find(x=> x.id===guildId);
  const role = g && g.created_by===cloudUserId ? 'owner' : 'member';
  const { error } = await sbClient.from('guild_members').insert({guild_id: guildId, profile_id: cloudUserId, role});
  if(error) return {error: /duplicate/i.test(error.message) ? 'You\'re already in a guild — leave it first.' : error.message};
  return {ok:true};
}
function res4TrailOnNotice(rank, claimedToday){
  const st = res4TrailState(); res4TrailEarn(st, TRAIL_NOTICE_PTS[rank] || TRAIL_NOTICE_PTS.C, 'ui.res4-why-notice', {rank});
  TRAIL_DAY_TIERS.forEach((t, i)=>{ if(claimedToday >= t.notices && !st.dayTiers.includes(i)){ st.dayTiers.push(i); res4TrailEarn(st, t.pts, 'ui.res4-why-day', {n: i + 1}); } });
}
function res4TrailClaimChest(){
  const st = res4TrailState(); if((st.chests || 0) >= res4TrailChestsReached(st.pts)) return false;
  st.chests = (st.chests || 0) + 1; res4TrailSave(st); res4TrailGrantPack('bonus'); try{ res4TrailRefreshBadges(); }catch(e){} return true;
}
async function cancelMyInvite(){
  const inv = Social.outgoingInvite; if(!inv) return;
  Social.outgoingInvite = null; clearTimeout(myInvitePoll);
  let err = null;
  try{ ({ error: err } = await sbClient.rpc('cancel_match_invite', {p_id: inv.id})); }catch(e){ err = e; }
  if(err){ Social.outgoingInvite = inv; pollMyInvite(); showToast(TX('toast.couldn-t-cancel-the-invite', {err: netErrText(err)}), 'error'); }
  if(currentTab==='friends') renderFriends();
}
async function rpcV2(name, args){
  if(!marketV2Missing[name]){
    const r = await sbClient.rpc(name + '_v2', args);
    if(!r.error || !rpcMissing(r.error)) return r;
    marketV2Missing[name] = true;
  }
  return sbClient.rpc(name, args);
}
function marketSellIdx(id){ const i = spendableCopyIdx(id)[0]; return (myCardCopies[id] || []).length > 1 && i != null ? i : -1; }
function marketSellHTML(){
  if(!isSignedIn()) return `<p class="fr-empty">Sign in to sell cards.</p><button type="button" class="btn primary" id="mkSignIn">Sign in</button>`;
  const owned = ownedForSale();
  if(!owned.length) return '<p class="fr-empty">You don’t own any cards to sell yet. Cards you win or open in packs show up here.</p>';
  if(!Market.sellId || !owned.includes(Market.sellId)) Market.sellId = owned[0];
  const copies = myCardCopies[Market.sellId]||[]; const d = Registry.card(Market.sellId);
  const inDeck = (myDeckCounts[Market.sellId]||0) > 0 && copies.length<=1;
  return `<form class="mk-sell" id="mkSellForm">
    <label class="inv-label" for="mkSellCard">Card</label>
    <select id="mkSellCard">${owned.map(id=>`<option value="${escapeAttr(id)}" ${id===Market.sellId?'selected':''}>${escapeHtml(Registry.card(id).name)} (×${myCardCopies[id].length})</option>`).join('')}</select>
    <div class="mk-sell-preview">${cardTileHTML(d, {inPlay:true, size:'full'})}</div>
    ${inDeck ? '<p class="inv-deck is-bad">⚠️ This is your only copy and it’s in your deck — selling it removes it from your collection.</p>' : ''}
    <div class="mk-sell-row">
      <label>Price <input type="number" id="mkSellPrice" min="1" max="100000" value="${Market.sellPrice}"></label>
      <label>Currency <select id="mkSellCur">${marketCurrencies().map(c=>`<option value="${c.id}" ${c.id===Market.sellCurrency?'selected':''}>${escapeHtml(c.label)}</option>`).join('')}</select></label>
    </div>
    <p class="tk-hint" id="mkNet">You’ll receive ${marketNet(Market.sellPrice)} after the ${Math.round(MARKET_FEE*100)}% market fee. The card leaves your collection while it’s listed; cancel any time to get it back.</p>
    <button type="submit" class="btn primary">List for sale</button>
  </form>`;
}
function currentTimeOfDay(){ return document.body && document.body.dataset.tod || timeOfDay(); }
function mapHeadSeenList(){ try{ const a = JSON.parse(localStorage.getItem(MAP_HEAD_SEEN_KEY) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } }
function emptyFieldPoint(bf){
  const b = bf.getBoundingClientRect();
  const cards = [...bf.querySelectorAll('.board-card:not(.slot-target):not(.empty-slot):not(.center-slot-empty)')].map(c=> c.getBoundingClientRect()).filter(r=> r.width);
  for(let t = 0; t < 40; t++){
    const x = b.left + b.width*(0.08 + Math.random()*0.84), y = b.top + b.height*(0.15 + Math.random()*0.7);
    if(cards.every(r=> x < r.left - 30 || x > r.right + 30 || y < r.top - 20 || y > r.bottom + 20)) return {x, y, b};
  }
  return null;
}
function mountBattleWeather(m){
  const bf = document.getElementById('battlefieldEl');
  if(!bf || !m || !shadersEnabled() || m.testKit){ if(battleWeather){ battleWeather.destroy(); battleWeather = null; } return; }
  const kind = battleWeatherKind(m);
  const feltMode = bf.classList.contains('has-floor-art') ? 2 : 1;
  if(battleWeather && battleWeather.kindId===kind && battleWeather.feltMode===feltMode && ShaderM.reattach(battleWeather, bf, true)) return;
  const first = !battleWeather, fade = !!battleWeather && battleWeather.kindId !== kind && (kind === 11 || battleWeather.kindId === 11) && fxAtLeast('med') && !reducedMotion();
  if(battleWeather){ const old = battleWeather; battleWeather = null;
    if(fade && ShaderM.reattach(old, bf, true)){ old.cv.style.transition = 'opacity .7s'; old.cv.style.opacity = '0'; setTimeout(()=> old.destroy(), 720); } else old.destroy(); }
  const go = (late)=>{
    battleWeather = ShaderM.mount(bf, {preset:'map', kind, prepend:true, intensity:0.55, className:'bw-shader-battle', felt: bf.classList.contains('has-floor-art') ? 2 : 1, shadows:'.board-card .card-tile'});
    if(battleWeather){ battleWeather.kindId = kind; battleWeather.feltMode = feltMode;
      if(fade || late){ const cv = battleWeather.cv; cv.style.opacity = '0'; requestAnimationFrame(()=> requestAnimationFrame(()=>{ cv.style.transition = 'opacity ' + (fade ? .7 : .3) + 's'; cv.style.opacity = ''; })); } } };
  if(first && !mountBattleWeather._wait){ mountBattleWeather._wait = true;
    requestAnimationFrame(()=> setTimeout(()=>{ mountBattleWeather._wait = false; if(!battleWeather && matchState === m && document.getElementById('battlefieldEl') === bf && shadersEnabled()) go(true); }, 0)); return; }
  if(mountBattleWeather._wait) return;
  go(false);
}
function battleLightAt(el, dmgType, big){
  if(!battleWeather || !battleWeather.flash || !el) return;
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  const b = bf.getBoundingClientRect(), r = el.getBoundingClientRect();
  const x = Math.max(0, Math.min(1, (r.left + r.width/2 - b.left)/b.width));
  const y = Math.max(0, Math.min(1, (r.top + r.height/2 - b.top)/b.height));
  battleWeather.flash(x, y, LIGHT_COLORS[dmgType] || LIGHT_COLORS.physical, big ? 0.9 : 0.55, big ? 0.6 : 0.32, big ? 900 : 520);
  if(big && battleWeather.wave) battleWeather.wave(x, y, LIGHT_COLORS[dmgType] || LIGHT_COLORS.physical, 0.9, 760);
}
function setShadersEnabled(on){
  try{ localStorage.setItem(SHADER_KEY, on ? 'on' : 'off'); }catch(e){}
  if(!on){ if(ShaderM) ShaderM.destroyAll(); return; }
  mountEntranceShaders();
  try{ if(currentTab==='home') mountSceneShader(document.querySelector('#view-home .hs-back'), {scale: 0.5, intensity: 0.8});
       if(currentTab==='play' && playSubTab==='conquest' && !matchState && !conquestWorldView) mountMapShader(conquestShaderHost(), conquestSelectedMap); }catch(e){}
}
function rankOutHTML(o){
  if(!o) return ''; if(RANK_NOTE[o.note]) return `<span class="rank2-out" role="status">${escapeHtml(rankNoteText(o))}</span>`;
  const a = o.a; if(!a) return '';
  if(!a.lv) return `<span class="rank2-out"><b>${escapeHtml(TX(a.final ? 'ui.rank2-final' : 'ui.rank2-place', {n: a.n | 0, max: a.max | 0}))}</b>${rankPips(a.n, a.max)}</span>`;
  const d = rankNum(o.d), sg = rankSg;
  return `<span class="rank2-out">${rankHex(a.lv)}<b>${escapeHtml(rankText(a))}</b>${d == null ? '' : `<span class="rank2-d ${d >= 0 ? 'raid-rating-up' : 'raid-rating-down'}" aria-label="${escapeAttr(TX('ui.rank2-pts', {n: sg(d)}))}">${d >= 0 ? '▲' : '▼'} <b>${Math.abs(d)}</b></span>`}</span>${
    Array.isArray(o.why) && o.why.length > 1 ? `<span class="rank2-why">${o.why.filter(w=> RANK_WHY[w[0]]).map(w=> `<span>${escapeHtml(_t(TX(RANK_WHY[w[0]])))  } ${sg(Number(w[1]) || 0)}</span>`).join('')}</span>` : ''}`;
}