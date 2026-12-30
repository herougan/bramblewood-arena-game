
function meiosisWarning(e){
  e = e || {}; if(!e.meiosis) return '';
  const others = Object.keys(e).filter(k=> k !== 'meiosis' && k !== 'triggers' && !/Hp$|N$|Grant$/.test(k) && e[k] !== false && e[k] != null).length + (Array.isArray(e.triggers) ? e.triggers.length : 0);
  return others > 2 ? `Meiosis is for simple units only: this card has ${others} other skills (2 at most).` : '';
}
function icoParts(s){ s = String(s || ''); if(!ICO_SEG || s.length < 2) return [s]; const g = [...ICO_SEG.segment(s)].map(x=> x.segment);
  return g.length > 1 && g.every(x=> /\p{Extended_Pictographic}/u.test(x)) ? g : [s]; }
function iconBarHTML(o){
  const lab = {search: TX('ui.uiux1b-search'), sort: TX('ui.uiux1b-sort'), filters: TX('ui.uiux1b-filters'), more: TX('ui.uiux1a-more')};
  const btn = (k, extra)=> `<button type="button" class="ib-btn" data-ib="${k}" ${k === 'filters' && o.filters.id ? `id="${o.filters.id}" ` : ''}aria-label="${escapeAttr(lab[k])}" title="${escapeAttr(lab[k])}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IB_SVG[k]}</svg>${extra || ''}</button>`;
  return `<div class="ib-bar${o.search && o.search.open ? ' ib-search-open' : ''}">${o.primary ? `<div class="ib-primary">${o.primary}</div>` : ''}<div class="ib-icons">${o.search ? `<span class="ib-search">${o.search.html}</span>${btn('search')}` : ''}${o.sort ? btn('sort') : ''}${o.filters ? btn('filters', o.filters.count ? `<b class="cx-fcount ib-badge">${o.filters.count}</b>` : '') : ''}${o.overflow ? btn('more') : ''}</div></div>`;
}
function transformGainOfApp(tf){ const g = tf && tf.gain; return (g && typeof g === 'object' && Object.keys(g).length) ? g : ((tf && TRANSFORM_GAIN_APP[tf.name]) || {}); }
function currentCardByUidSafe(u){ try{ return typeof currentCardByUid === 'function' ? currentCardByUid(u) : null; }catch(e){ return null; } }
function en7TipsOn(e, base){ return ['poison', 'bleed'].filter(st=> Object.keys(EN7_TIP_APP).some(k=> EN7_TIP_APP[k].base === base && EN7_TIP_APP[k].st === st && e && e[k])); }
function thrNApp(k, e){ const v = e && e[k]; return (v === true || v == null || !(Number(v) > 0)) ? THR_APP[k].n : Math.round(Number(v)); }
function eng27EncoreWhen(v){ const bc = v && typeof v === 'object' ? v : parseBloomCopyText(v); return bc && bc.when && bc.when.length ? bloomCopyToText(bc) : 'Kill'; }
function bloom2IsTiny(defId){ const d = getCardDefs()[defId]; return !!(d && d.effects && (d.effects.tiny || d.effects.gorge  ) && !d.cardType && !d.field); }
function eng30Carrier(c, defs){ const d = c && defs ? defs[c._condBase || c.defId] || defs[c.defId] : null, e = (d && d.effects) || {}; return !!(e.consecration || e.desecration); }
function resistOptionLabel(v){
  if(!v) return '…';
  if(typeof v === 'string' && v.indexOf('status:') === 0) return eng36StatusLabel(v.slice(7));
  if(DMG_LABEL[v]) return DMG_LABEL[v];
  if(ARCHETYPE_ICON[v]) return v;
  const spaced = v.replace(/([a-z])([A-Z])/g, '$1 $2');
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}
function roadRarityCap(n, kind, mapId){
  if(n == null || n < 0) return null;
  const k = String(kind || 'skirmish').replace(/^champion$/, 'elite');
  if(k === 'tutorial' || k === 'raidboss') return null;
  let onSide = false; try{ const mm = mapId && typeof CONQUEST_MAPS !== 'undefined' && CONQUEST_MAPS.find(x=> x.id === mapId); onSide = !!(mm && mm.sub);
    if(mm && mm.capByUnlock && typeof mapUnlockNumberOf === 'function'){ const u = mapUnlockNumberOf(mapId); if(u != null && u > n) n = u; } }catch(e){}
  let up = (/boss/.test(k) || k === 'dungeon') ? 2 : k === 'elite' ? 1 : 0;
  if(n === BAL2_FIRST_RARE_MAP && k === 'elite') up = 0;
  let cap = roadStepCap(n, up, false);
  const side = mapId && SIDE_RARITY_INTRO[mapId];
  if(side && roadRarityStep(side) > roadRarityStep(cap)) cap = side;
  return cap;
}
function editionRootId(d){ return (d && d.hallOfFame && d.hallOfFame.baseId) || (d && d.id); }
function archetypesOf(d){
  if(Array.isArray(d.archetypes) && d.archetypes.length) return d.archetypes;
  if(d.archetype) return [d.archetype];
  return ['Misc'];
}
function cardFrameArch(d, kind){
  if(!d || (kind !== 'unit' && kind !== 'structure') || d.cardType === 'materia' || d.cardType === 'equipment') return null;
  let key = null; try{ key = cardArchetypeKey(d); }catch(e){}
  return key && CARD_ARCH_FRAMES[key] ? key : null;
}
function abilityListHTML(lines, extra){
  const {lines: ls, gloss} = keywordizeLines(lines);
  const more = (extra || []).join('');
  return `<ul>${ls.map(l=>`<li>${l}</li>`).join('')}</ul>` + (gloss.length || more ? `<div class="kw-gloss" role="note">${gloss.map(kw=> `<div>${kw.c ? `<b class="kw" style="--kw:${kw.c}">${kw.name}</b>` : `<b class="kw kw-term">${kw.name}</b>`}: ${kw.text}</div>`).join('')}${more}</div>` : '');
}
function sknew1StatusBadges(c, badges){
  if(c.hastened > 0) badges.push(`<span class="abadge hastened" title="${escapeAttr(TX('ui.sknew1-hastened-tip', {n: c.hastened}))}">🥾${c.hastened}</span>`);
  if(c.tempered > 0) badges.push(`<span class="abadge tempered" title="${escapeAttr(TX('ui.sknew1-tempered-tip', {n: c.tempered}))}">🛡️${c.tempered}</span>`);
  if(c.sharp > 0) badges.push(`<span class="abadge sharp" title="${escapeAttr(TX('ui.sknew1-sharp-tip', {n: c.sharp}))}">⚔️${c.sharp}</span>`); }
function sknew2LogText(ev, nm){
  if(!ev || ev.type !== 'statusFx') return null;
  if(ev.kind === 'sweepWide') return {cls:'', text:TX('ui.sknew2-log-sweep', {name: nm(ev.attDefId)})};
  if(ev.kind === 'excavate') return {cls:'', text: ev.from === 'none' ? TX('ui.sknew2-log-excavate-none', {name: nm(ev.attDefId)}) : sknew2Mine(ev) ? TX('ui.sknew2-log-excavate', {name: nm(ev.attDefId), card: nm(ev.drewDefId)}) : TX('ui.sknew2-log-excavate-foe', {name: nm(ev.attDefId)})};
  return null; }
function skTextHas(k){ return typeof BW_TEXT !== 'undefined' && BW_TEXT[k] != null; }
function skillMetNow(){ try{ const q = seenCardIds().size + ':' + coachSeen.size + ':' + Object.keys(myCardCopies || {}).length + ':' + Object.keys(liveCards || {}).length, now = Date.now();
  if(skillMetMemo && skillMetMemo.q === q && (skillMetMemo.sync || now - skillMetMemo.at < 400 || (now - skillMetMemo.at < 20000 && document.documentElement.classList.contains('po2-open')))) return skillMetMemo.set;   const set = skillBookSeen(), memo = skillMetMemo = {q, at: now, set, sync: true}; queueMicrotask(()=>{ memo.sync = false; }); return set; }catch(e){ return null; } }
function revealAfterMet(ra){ if(!ra) return true; if(typeof adminModeEnabled !== 'undefined' && adminModeEnabled) return true;
  try{
    if(ra.map && !(typeof conquestMapCleared === 'function' && conquestMapCleared(ra.map))) return false;
    if(ra.mapNum != null){ const n = Number(ra.mapNum); if(!(loadConquestProgress().completed||[]).some(id=>{ const mid = String(id).split(':')[0]; const em = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS.find(x=> x.id === mid) : null; if(em && em.endless && !em.sub) return false;   const k = mapNumberOf(mid); return k != null && k >= n; })) return false; }
  }catch(e){ return false; }
  return true; }
function cheat2Flag(kind, detail){
  const st = cheat2State(), now = Date.now();
  if(st.flags.some(f=> f.k === kind && now - f.at < CHEAT2_REPEAT_MS)) return null;
  const f = {k: kind, d: detail || {}, at: now, b: cheat2Build()};
  st.flags.push(f); st.flags = st.flags.slice(-50); cheat2Put(st); cheat2SoonReport();
  return f;
}
function cheat2AdminOn(){ try{ return typeof adminModeEnabled !== 'undefined' && !!adminModeEnabled && typeof adminAllowed === 'function' && !!adminAllowed(); }catch(e){ return false; } }
function cheat2NoteGrant(kind, amount){ if(CHEAT2_GAIN_CAP[kind] != null && amount > 0) cheat2Mem.granted[kind] = (cheat2Mem.granted[kind] || 0) + amount; }
function cheat2Clock(serverMs){
  const st = cheat2State(), now = Date.now(), out = [];
  if(st.clock && now < st.clock - CHEAT2_BACK_MS) out.push(['clock-back', {min: Math.round((st.clock - now) / 60e3)}]);
  if(serverMs && isFinite(serverMs) && Math.abs(now - serverMs) > CHEAT2_SKEW_MS) out.push(['time-skew', {min: Math.round((now - serverMs) / 60e3)}]);
  st.clock = out.some(x=> x[0] === 'clock-back') ? now : Math.max(st.clock, now); cheat2Put(st);
  out.forEach(([k, d])=> cheat2Flag(k, d));
  if(st.flags.some(f=> f.at > st.sent)) cheat2SoonReport();
  return out.map(x=> x[0]);
}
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
function saveStandardDeck(c){ try{ localStorage.setItem(STANDARD_DECK_KEY, JSON.stringify(c)); }catch(e){} }
function openStandardDeckBuilder(onDone){
  let counts = loadStandardDeck(), q = '';
  const defs = buildStandardDefs(), pool = standardPoolIds().sort((a,b)=> (defs[a].name||a).localeCompare(defs[b].name||b));
  let ov = document.getElementById('stdDeckOverlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'stdDeckOverlay'; ov.className = 'modal-overlay std-deck-overlay'; document.body.appendChild(ov); }
  const cap = id=> maxCopiesForRarity(defs[id].rarity);
  const rankBlock = id=> deckRankBlockFor(counts, id, defs, deckLeaderIds());
  const row = id=>{ const d = defs[id], n = counts[id]||0, rb = rankBlock(id);
    return `<div class="std-row ${n?'is-in':''}"><span class="std-name">${escapeHtml(d.name||id)}</span><span class="std-meta">${escapeHtml(d.rarity||'common')} · ${d.attack!=null?d.attack:'–'}/${d.health!=null?d.health:'–'} · ⏳${d.wait!=null?d.wait:'?'}${d.cost?` · 🪵${d.cost}`:''}</span>
      <span class="std-ctl"><button type="button" class="btn small" data-std-dec="${id}" ${n?'':'disabled'} aria-label="Remove one">−</button><b>${n}</b><button type="button" class="btn small" data-std-inc="${id}" ${n>=cap(id) || rb?'disabled':''} ${rb ? `title="${escapeAttr(deckRankLimitText(rb))}"` : ''} aria-label="Add one">+</button>${rb && n < cap(id) ? `<small class="std-limit">${escapeHtml(deckRankLimitText(rb))}</small>` : ''}</span></div>`; };
  const draw = ()=>{
    const tot = deckTotal(counts), list = pool.filter(id=> !q || (defs[id].name||id).toLowerCase().includes(q));
    const inDeck = pool.filter(id=> counts[id]);
    ov.innerHTML = `<div class="modal std-deck-modal" role="dialog" aria-labelledby="stdTitle">
      <div class="modal-head-row"><h2 id="stdTitle">🃏 Standard deck</h2><button class="modal-close-btn" id="stdClose" aria-label="Close">✕</button></div>
      <p class="panel-sub">Every card, all at Level 1. No foils or shinies. <b class="${tot===DECK_SIZE?'std-ok':'std-bad'}">${tot} / ${DECK_SIZE}</b></p>
      <div class="std-in">${inDeck.length ? inDeck.map(row).join('') : '<p class="panel-sub">Empty. Add cards below.</p>'}</div>
      <input data-text-filter autocomplete="off" type="search" class="std-search" id="stdSearch" placeholder="Search all cards" value="${escapeHtml(q)}">
      <div class="std-pool">${list.filter(id=>!counts[id]).slice(0, 400).map(row).join('')}</div>
      <div class="auth-actions"><button type="button" class="btn" id="stdCopy">Copy my Collection deck</button><button type="button" class="btn primary" id="stdDone">Done</button></div></div>`;
    ov.hidden = false;
    const close = ()=>{ saveStandardDeck(counts); ov.hidden = true; ov.innerHTML = ''; if(onDone) onDone(); };
    ov.querySelector('#stdClose').onclick = close; ov.querySelector('#stdDone').onclick = close;
    ov.querySelector('#stdCopy').onclick = ()=>{ counts = {}; Object.keys(myDeckCounts||{}).forEach(id=>{ if(id!==HERO_ID && defs[id]) counts[id] = myDeckCounts[id]; }); draw(); };
    ov.querySelectorAll('[data-std-inc]').forEach(b=> b.onclick = ()=>{ const id = b.dataset.stdInc; if(deckTotal(counts)>=DECK_SIZE){ showToast(TX('toast.a-deck-is-exactly-cards', {DECK_SIZE}), 'warn'); return; } { const rb = rankBlock(id); if(rb){ showToast(deckRankLimitText(rb), 'warn'); return; } } counts[id] = Math.min(cap(id), (counts[id]||0)+1); draw(); });
    ov.querySelectorAll('[data-std-dec]').forEach(b=> b.onclick = ()=>{ const id = b.dataset.stdDec; counts[id] = (counts[id]||0)-1; if(counts[id]<=0) delete counts[id]; draw(); });
    const se = ov.querySelector('#stdSearch'); se.oninput = ()=>{ q = se.value.trim().toLowerCase(); const pos = se.selectionStart; draw(); const s2 = ov.querySelector('#stdSearch'); s2.focus(); try{ s2.setSelectionRange(pos,pos); }catch(e){} };
  };
  draw();
}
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
function hslToRgb(h, s, l){ s /= 100; l /= 100; const k = n=> (n + h/30) % 12, a = s * Math.min(l, 1 - l), f = n=> l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return [255*f(0), 255*f(8), 255*f(4)]; }
function mapLayoutFileOf(mapId){ return ((MAP_LAYOUTS_BASE || {}).maps || {})[mapId] || null; }
function setMusicLevel(key, v){ try{ localStorage.setItem(key, String(Math.max(0, Math.min(1, v)))); }catch(e){} }
function pl2ResultsPhase(){ try{ const m = typeof matchState !== 'undefined' ? matchState : null, tab = typeof currentTab !== 'undefined' ? currentTab : null;
  const w = document.getElementById('appWrap'); return !!(m && m.over && tab === 'play' && w && w.classList.contains('in-match') && m.mode !== 'sandbox' && !m.testKit); }catch(e){ return false; } }
function eng27Vfx(ev){
  if(!ev || !matchState) return; const m = matchState; const fl = (el, txt, cls)=>{ if(el) try{ floatText(el, txt, cls); }catch(e){} };
  if(ev.type === 'fortify'){ (m.eng27Fort = m.eng27Fort || {})[ev.side] = ev.fort || null; eng27PaintFort(ev.side); fl(hqTileEl(ev.side), ev.neg ? `💔 ${eng27UnfortifyText(ev.parts)}` : `🏰 ${e22FortifyText(ev.parts)}`, ev.neg ? 'debuff' : 'buff'); return; }
  if(ev.type === 'brambleVulnerable'){ fl(hqTileEl(ev.side), `💔 +${ev.extra||1}`, 'debuff'); return; }
  if(ev.type === 'evaded' && ev.reason === 'mach'){ fl(boardCardEl(ev.targetUid), TX('ui.eng27-float-mach'), 'quick'); return; }
  if(ev.type === 'evaded' && ev.reason === 'antiAir'){ fl(boardCardEl(ev.attUid), TX('ui.eng27-float-antiair'), 'debuff'); return; }
  if(ev.type === 'frenzy' && ev.encore){ fl(boardCardEl(ev.attUid), `🔁 ${TX('ui.eng27-encore-name')}`, 'quick'); return; }
  if(ev.type === 'statusFx' && ev.kind === 'eng27Grant'){ (ev.targets || []).forEach(u=> fl(boardCardEl(u), `🎁 ${(ev.skills || []).map(k=> (PASSIVE_DEFS.find(p=> p.key === k) || {}).label || k).join(', ')}`, 'buff')); return; }
  if(ev.type === 'statusFx' && ev.kind === 'eng27Hype'){ fl(boardCardEl(ev.targetUid), `📣 ${TX('ui.eng27-hype-name')}`, 'quick'); return; }
}
function ui53StatusHTML(uid){ const c = currentCardByUid(uid); return c ? liveStatusGlossHTML(c) : ''; }
function cardPopTextHTML(d){
  let lines = []; try{ lines = describeEffects(d, null, {terse:true}); }catch(e){}
  return `<div class="cp-text">${lines.length ? abilityListHTML(lines) : ''}${d.flavor ? `<div class="flavor">${d.flavor}</div>` : ''}</div>`;
}
function syncTextFilterPage(){
  let k = '';
  try{ k = currentTab + ':' + (currentTab === 'codex' ? codexSubTab : currentTab === 'play' ? playSubTab : ''); }catch(e){ return; }
  if(textFilterPage !== null && k !== textFilterPage) resetTextFilters(document, {silent:true});
  if(k !== textFilterPage){ if(neKeepFiltersOnce) neKeepFiltersOnce = false; else resetPageFilters(); }
  textFilterPage = k;
}
function cardSeriesLabel(k){ return k === 'factions' ? TX('ui.packs4c-factions') : /^series\d+$/.test(k) ? TX('ui.packs4c-series-n', {n: k.slice(6)}) : ''; }
function fxLevelShown(){ try{ if(matchState && matchState.finishing) return 'none'; }catch(e){}   const v = fxLevelSetting(); return (fxStyle() === 'minimal' && FX_ORDER.indexOf(v) > 1) ? 'low' : v; }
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
function codexDrawRest(gridEl, tok, parts, groupIds, perIdle){
  const marker = gridEl.querySelector('.cx-more'); if(!marker) return;
  perIdle = Math.max(1, perIdle || 1);
  let io = null, idleId = null, waitId = null, stopped = false;
  const live = ()=> !stopped && gridEl._cxTok === tok && gridEl.isConnected && marker.isConnected;
  const ric = window.requestIdleCallback ? (f=> window.requestIdleCallback(f, {timeout: 1000})) : (f=> setTimeout(()=> f(null), 200));
  const stop = ()=>{ stopped = true; try{ if(io) io.disconnect(); }catch(e){} try{ clearTimeout(waitId); if(idleId != null) (window.cancelIdleCallback || clearTimeout)(idleId); }catch(e){} };
  gridEl._cxMore = stop;
  const drawOne = ()=>{
    if(!live()) return false;
    const p = parts.shift(); if(p){ marker.insertAdjacentHTML('beforebegin', p()); wireCodexGrid(groupIds); }
    if(!parts.length){ stop(); try{ marker.remove(); }catch(e){} return false; }
    return true;
  };
  const onIdle = deadline=>{ idleId = null; if(!live()) return;
    if(deadline && !deadline.didTimeout && deadline.timeRemaining() < 10){ idleId = ric(onIdle); return; }
    let more = drawOne(); for(let i = 1; more && i < perIdle; i++) more = drawOne();
    if(more) idleId = ric(onIdle); };
  if(typeof IntersectionObserver === 'function'){
    io = new IntersectionObserver(ents=>{
      if(!live() || !ents.some(e=> e.isIntersecting)) return;
      if(drawOne()){ io.unobserve(marker); io.observe(marker); }
    }, {rootMargin: '0px 0px ' + CODEX_AHEAD_PX + 'px 0px'});
    io.observe(marker);
  }
  waitId = setTimeout(()=>{ if(live() && idleId == null) idleId = ric(onIdle); }, 900);
}
function ui18CardMatchesPick(d, pick){
  if(pick === UI18_MYSTERY) return ui18CardHasMystery(d);
  const m = maskHiddenSkills(d); if(cardMatchesSkillPick(m, pick)) return true;
  if(!d || !d.levelSkills || m._revealGated) return false;
  const fx = Object.assign({}, m.effects || {}); let any = false;
  Object.keys(d.levelSkills).forEach(L=>{ const o = d.levelSkills[L] || {}; Object.keys(o).forEach(k=>{ if(!UI18_NOT_SKILL.has(k) && !skillHiddenNow(k) && skillValOn(o[k]) && !(k in fx)){ fx[k] = o[k]; any = true; } }); });
  return any && cardMatchesSkillPick(Object.assign({}, m, {effects: fx}), pick);
}
function codexSkillPanelHTML(){
  const list = codexSkillChoices(), on = new Set(codexSkillsChosen());
  return `<div class="cx-skill-head"><small>${escapeHtml(TX('ui.codex-skill-hint'))}</small><button type="button" class="btn small ghost" data-cxskillclear ${on.size ? '' : 'disabled'}>${escapeHtml(TX('ui.codex-skill-clear'))}</button></div>`
    + skillPickerChipsHTML(list, on);
}
function cardMatchesSkillPick(d, pick){
  if(typeof pick !== 'string' || !d) return false;
  if(pick.startsWith('agg:')) return cardInSkillAggregate(d, pick.slice(4));
  return skillFamilyKeys(pick).some(k=> cardHasSkill(d, k));
}
function skillPickName(k){ if(k === UI18_MYSTERY) return TX('ui.codex-skill-mystery'); if(String(k).startsWith('agg:')){ const a = skillAggregateOf(k.slice(4)); return a ? a.label() : k; } return codexFamilyName(skillFamilyId(k)); }
function cfSortFn(sort, dir, defs){
  defs = defs || getCardDefs(); const sgn = dir === 'asc' ? 1 : -1, memo = new Map();
  const val = id=>{ let v = memo.get(id); if(v === undefined){ v = cfSortValue(sort, id, defs[id] || {}); memo.set(id, v); } return v; };
  return (a, b)=>{ const A = defs[a], B = defs[b]; if(!A || !B) return 0;
    if(sort === 'name') return -sgn * (A.name || '').localeCompare(B.name || '') || 0;
    return sgn * (val(a) - val(b)) || ((A.cost||0) - (B.cost||0)) || (A.name || '').localeCompare(B.name || ''); };
}
function ui3TintHTML(d){
  const t = ui3TintKeys(d); if(!t.length) return '';
  return `<i class="ui3-tint" aria-hidden="true" data-tint="${t.map(x=> x[0]).join(' ')}" style="${t.map((x, i)=> `--t${i + 1}:${x[1]}`).join(';')}"></i>`;
}
function nmRefit(){ document.querySelectorAll('.nm[data-est]').forEach(el=>{ const t = document.createElement('div'); t.innerHTML = nmHTML(el.dataset.est); const f = t.firstChild, s = el.querySelector('.nmt');
  if(f.dataset.est !== undefined) return;
  ['--nm-lw', '--nm-w'].forEach(k=> el.style.setProperty(k, f.style.getPropertyValue(k)));
  ['nm-long', 'nm-xlong'].forEach(c=> el.classList.toggle(c, f.classList.contains(c)));
  const sc = f.firstChild.style.getPropertyValue('--nm-s'); if(s){ if(sc) s.style.setProperty('--nm-s', sc); else s.style.removeProperty('--nm-s'); }
  delete el.dataset.est; }); }
function amendCls(now, own){ now = Number(now)||0; own = Number(own)||0; return now > own ? 'amend-up' : now < own ? 'amend-down' : ''; }
function cardChipEl(d, opts){ const t = document.createElement('template'); t.innerHTML = cardChipHTML(d, opts); return t.content.firstElementChild; }
function pitchYieldBadgeHTML(d){
  if(!d || !d.id) return '';
  const {resource, amount} = pitchYieldOf(d.id);
  if(resource==='lumber' && amount===1) return '';
  if(resource!=='lumber' && !(amount>0)) return '';
  return `<div class="pitchbadge" title="Gives a bonus discard reward — open the card for details">🏆</div>`;
}
function triggerIsOff(t, live, d){ return !!(live && (live.wait>0 || live.stunned || live.frozen>0 || live.asleep>0) && !t.whileWaiting && !(d && d.effects && d.effects.primed) && !TRIGGER_ALWAYS_ON.has(t.on)); }
function trigLeadIcon(t){ const on = t && t.on; return on === 'perTurn' ? '🕐' : on === 'onSacrifice' ? '🦷' : on === 'onPitch' ? '🃏' : eng28DeathTrig(t) ? '💀' : on === 'onSpawn' ? '⬆️' : on === 'onPlay' ? '🐾'   : '⚡'; }
function pips3Zeit(m){ try{ return !(m.engine && m.engine.zeitPhase) || !!m.engine.zeitPhase(); }catch(e){ return true; } }
function mcxCurrent(S){
  const ids = S.mains.map(m=> m.id); if(ids.includes(mcxAt)) return mcxAt;
  const open = S.mains.find(m=>{ const f = mcxFights(m, S.pr); return f.done < f.n; });
  return (mcxAt = adminModeEnabled && open ? open.id : ids[ids.length - 1] || null);
}
function cardUsageStatsHTML(defId){
  const s = cardUsageStats(defId);
  if(!s.available){
    if(s.reason==='signedout') return document.querySelector('.fxv-chest, .fxf-rcs') ? ''   : `<button type="button" class="btn small" id="cdSignInStatsBtn">Sign in to view stats</button>`;
    const msg = s.reason==='loading' ? 'Loading your match history…' : 'Not played in a recorded match yet.';
    return `<p class="panel-sub cd-stat-note">${msg}</p>`;
  }
  if(!s.everPlayed){
    return `<p class="panel-sub cd-stat-note">Not played in any of your last ${s.matchesTotal} recorded matches yet.</p>`;
  }
  return `<div class="cd-stat-row">
      <div class="cd-stat"><div class="cd-stat-n">${s.timesPlayed}</div><div class="cd-stat-l">Times played</div></div>
      <div class="cd-stat"><div class="cd-stat-n">${s.winRate}%</div><div class="cd-stat-l">Win rate</div></div>
      <div class="cd-stat"><div class="cd-stat-n">${s.contribution!=null?s.contribution+'%':'—'}</div><div class="cd-stat-l">Contribution</div></div>
    </div>`;
}
function detailBarHTML(d, st, o){
  o = o || {};
  const finishes = adminModeEnabled ? [''].concat(CI_FINISHES) : [];
  const skins = st.skins || [];
  return `<div class="ci-bar dc-bar">
      ${o.name ? `<b class="ci-name">${escapeHtml(d.name || '')}</b>` : ''}
      <div class="ci-actions">${st.slow ? ''   : `<button type="button" class="btn small ci-spinbtn" data-dc-spin><span aria-hidden="true">↻</span> <span>${escapeHtml(_t('Spin'))}</span></button><button type="button" class="btn small ci-spinbtn" data-dc-flip><span aria-hidden="true">⇋</span> <span>${escapeHtml(TX('ui.csc-flip'))}</span></button>`}${skins.length ? '<button type="button" class="btn small ci-spinbtn ci-fxbtn">▶ Attack</button>' : ''}</div>
      ${finishes.length > 1 ? `<div class="ci-finishes" role="group" aria-label="${'Finish'}">${finishes.map(f=> `<button type="button" class="ci-fin${f === st.finish ? ' is-on' : ''}" data-fin="${f}">${escapeHtml(CI_FINISH_NAMES[f] || f)}</button>`).join('')}</div>` : ''}
      ${skins.length ? `<div class="ci-finishes ci-skins" role="group" aria-label="Skin"><button type="button" class="ci-fin ci-skin${!st.skin ? ' is-on' : ''}" data-skin="">Default</button>${skins.map(k=> `<button type="button" class="ci-fin ci-skin${k.id === st.skin ? ' is-on' : ''}" data-skin="${escapeAttr(k.id)}" title="${escapeAttr(k.blurb || '')}">${escapeHtml(k.icon || '')} ${escapeHtml(k.name)}${k.owned ? '' : ' 🔒'}</button>`).join('')}</div>` : ''}
      <small class="ci-hint ci-skin-msg" aria-live="polite">${st.slow ? '' : escapeHtml(TX('ui.csc-hint'))}</small>
    </div>`;
}
function nodeFirstPackCardIds(mapId, nodeKey){
  let node = null; try{ node = (findConquestNode(mapId, nodeKey) || {}).node; }catch(e){}
  const v = node && node.firstCard != null ? node.firstCard : SKIRMISH_FIRST_PACK_CARDS[mapId + ':' + nodeKey], defs = getCardDefs();
  return [].concat(v || []).filter(id=> defs[id] && !isUnattainable(defs[id]) && !isEquipmentDef(defs[id]) && !isEasterEgg(defs[id]));
}
function levelStatsEditorHTML(){ return ensureGroup("admin").then(()=> levelStatsEditorHTML.apply(this, arguments)); }
function renderEditor(){ return ensureGroup("admin").then(()=> renderEditor.apply(this, arguments)); }
function mountEditorSide(){ return ensureGroup("admin").then(()=> mountEditorSide.apply(this, arguments)); }
function renderEditorInner(){ return ensureGroup("admin").then(()=> renderEditorInner.apply(this, arguments)); }
function eng39KindOf(){ return ensureGroup("admin").then(()=> eng39KindOf.apply(this, arguments)); }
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
function saveMatchStats(s){ try{ localStorage.setItem('bramblewood_arena_stats', JSON.stringify(s)); }catch(e){} }
function ui27StillCardsReveal(ids){
  return new Promise(res=>{
    const defs = getCardDefs(), ov = document.createElement('div'); ov.className = 'pass-overlay ui27-cards-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    const title = TX(ids.length === 1 ? 'ui.ui27-new-card' : 'ui.ui27-new-cards'); ov.setAttribute('aria-label', title);
    ov.innerHTML = `<div class="pass-card ui27-cards-card"><h2>${escapeHtml(title)}</h2><div class="ui27-cards-row">${ids.map(id=> cardTileHTML(defs[id], {size:'full'})).join('')}</div><div class="winloss-actions"><button type="button" class="btn primary" data-ui27-ok>${escapeHtml(TX('ui.ui27-continue'))}</button></div></div>`;
    document.body.appendChild(ov);
    const close = ()=>{ ov.remove(); document.removeEventListener('keydown', onKey, true); res(); }, onKey = e=>{ if(e.key === 'Escape' || e.key === 'Enter'){ e.preventDefault(); close(); } };
    ov.querySelector('[data-ui27-ok]').addEventListener('click', close); document.addEventListener('keydown', onKey, true);
    try{ ov.querySelector('[data-ui27-ok]').focus(); }catch(e){}
  });
}
function cloudAuthBusyAdd(d){ cloudAuthBusy = Math.max(0, cloudAuthBusy + d); if(d > 0) cloudAuthBusyAt = Date.now(); cloudPendingChanged(); }
function ui12ScheduleCloudRetry(uid){
  const wait = ui12CloudRetryN < 6 ? 15000 : 60000; ui12CloudRetryN++;
  setTimeout(()=>{ if(cloudUserId === uid && !cloudSyncSettled() && cloudSessionUser && cloudSessionUser.id === uid) applySessionIdentity(cloudSessionUser).then(()=>{ if(cloudSyncSettled()) fix3AfterSignIn(true); }); }, wait);
}
function net1Stable(v){ return Array.isArray(v) ? '[' + v.map(net1Stable).join(',') + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).sort().map(k=> JSON.stringify(k) + ':' + net1Stable(v[k])).join(',') + '}' : JSON.stringify(v === undefined ? null : v); }
function cloudPushDecks(now){
  if(!sbClient || !isSignedIn()) return;
  if(!cloudSyncSettled()){ deckSyncDirty = true; return; }
  deckSyncDirty = true; setDeckSyncState('syncing');
  if(deckSyncTimer){ clearTimeout(deckSyncTimer); deckSyncTimer = null; }
  if(now) return deckSyncFlush();
  deckSyncTimer = setTimeout(()=>{ deckSyncTimer = null; deckSyncFlush(); }, DECK_SYNC_DEBOUNCE_MS);
}
function deckSyncRetrySoon(){ if(deckSyncRetryTimer) return; deckSyncRetryTimer = setTimeout(()=>{ deckSyncRetryTimer = null; if(isSignedIn()) deckSyncPull('retry'); }, DECK_SYNC_RETRY_MS); }
function fix3SignupPending(uid){ try{ const v = localStorage.getItem(FIX3_SIGNUP_PENDING_KEY); return !!v && !!uid && v === String(uid); }catch(e){ return false; } }
function authFormHTML(prefix){
  const online = isHostedOnline();
  return `<div class="auth-form" id="${prefix}AuthForm">
    <p class="auth-lede">Signing in unlocks online play and syncs your data across devices.</p>
    <div class="gsi-host" id="${prefix}GsiHost" ${online ? '' : 'hidden'}></div>
    <button type="button" class="gsi-btn" id="${prefix}GoogleBtn" ${online?'':'disabled'} title="${online?'':'Google sign-in only works on the hosted site.'}">${GOOGLE_G_SVG}<span>Sign in with Google</span></button>
    <div class="auth-or"><span>or</span></div>
    <form class="auth-email-form" id="${prefix}EmailForm" autocomplete="on" novalidate>
      <input id="${prefix}Email" type="email" placeholder="Email" autocomplete="email" aria-label="Email">
      <input id="${prefix}Password" type="password" placeholder="Password (8+ characters for new accounts)" autocomplete="current-password" aria-label="Password">
      <div class="auth-actions">
        <button type="submit" class="btn primary" id="${prefix}LoginBtn">Login</button>
        <button type="button" class="btn" id="${prefix}CreateBtn">Create account</button>
      </div>
      <div class="cloud-link-msg" id="${prefix}Msg" role="status" hidden></div>
    </form>
  </div>`;
}
function updateRatingForRaid(rating, bossStrength, won){
  const oppRating = RANK_MEAN + ((bossStrength-7)/6) * (2*RANK_SD);
  const K = 24;
  const expected = 1/(1+Math.pow(10, (oppRating-rating)/400));
  const delta = Math.round(K * ((won?1:0) - expected));
  return {newRating: rating + delta, delta};
}
function saveRatingLocal(){ try{ localStorage.setItem('bramblewood_arena_rating', String(myRating)); }catch(e){} soonCheckMilestones(); }
function buyStamina(where){
  const P = STAMINA_PLACES[where]; if(!P) return 'none';
  const k = placeStamina(where); if(k >= P.costs.length) return 'full'; if(staminaLockedBy(where)) return 'locked';
  const c = P.costs[k]; if(!staminaAffordable(c)) return 'cost';
  myCurrencies.dust -= (c.dust||0); saveCurrencies(); Object.entries(c.mats||{}).forEach(([id, n])=> spendCopies(id, n));
  try{ localStorage.setItem(P.key, String(k + 1)); }catch(e){} return 'ok';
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
function ui2EnergyPill(){ return ['energyPillPlay', 'energyPill'].map(k=> document.getElementById(k)).find(e=> e && e.offsetParent && e.getBoundingClientRect().width > 0) || null; }
function energyShortToast(cost){
  try{ SoundKit.deny && SoundKit.deny(); }catch(e){}
  let t = document.getElementById('energyShortToast');
  if(t) t.remove();
  t = document.createElement('div'); t.id = 'energyShortToast'; t.className = 'energy-short-toast'; t.setAttribute('role', 'status');
  t.innerHTML = `You don’t have enough energy <small>${cost ? `needs ${cost}⚡, you have ${currentEnergy()}⚡` : `you have ${currentEnergy()}⚡`}</small>`;
  document.body.appendChild(t);
  setTimeout(()=>{ t.classList.add('is-out'); setTimeout(()=> t.remove(), 450); }, 2000);
}
function levelStatMultiplier(level){
  const L = Math.max(0, Math.min(10, level||0));
  return 1 + 0.01*L + 0.0005*L*L;
}
function cardBaseLevel(d){
  if(!d) return 1;
  if(d.kind === 'baby' && !d.token) return 0;
  if(d.baseLevel != null && Number.isFinite(Number(d.baseLevel))) return Number(d.baseLevel);
  const qs = d.source && (d.source.kind==='quest' || d.source.kind==='errand' || d.source.kind==='base');
  if(d.faction || d.id==='wandering-traveller') return 1;
  if(['bee-knight', 'forager-ant'].includes(d.derivedFrom || d.id)) return 1;
  return (d.basic || d.rarity==='starter' || d.tutorial || d.quest || qs) ? 0 : 1;
}
function getCardPrestige(defId){ return Math.max(0, Math.min(PRESTIGE_TIERS.length, myCardPrestige[defId]||0)); }
function maybeLeaderRuleLesson(haveAny){
  if(loadDialogueFlags()[LEADER_RULE_FLAG]) return; setDialogueFlag(LEADER_RULE_FLAG, true);
  DIALOGUES.lesson_leader_rule = leaderRuleScript(haveAny);
  try{ playDialogue('lesson_leader_rule', {force:true}); }catch(e){}
}
function copyIsPlain(c){ return !(c && (c.foil || c.shiny || c.skin)) && !(c && c.uid && typeof socketGemByUid === 'function' && socketGemByUid(c.uid)); }
function setCopyLevel(id, uid, L){
  copyModelSync(id); const c = copyByUid(id, uid); if(!c) return false;
  const was = copyLevel(id, c);
  c.level = Math.max(0, Math.min(LIMIT_BREAK_LEVEL, L|0)); if(c.level > 0) delete c.hatch;
  if(c.level > was) try{ queueEggChoice(id, c.uid); }catch(e){}
  if(c.free && c.free > c.level) c.free = c.level;
  syncBestLevel(id); saveCardCopies(); saveCardLevels(); try{ invalidateCardDefs(); }catch(e){} return true;
}
function copyCreditOf(c){ const cr = (c && c.cr) || {}; return {dust: Math.max(0, cr.dust|0), gold: Math.max(0, cr.gold|0)}; }
function copyModelOn(){ try{ return ensureCopyModel(); }catch(e){ return false; } }
function disenchantAllExtras(){
  const sum = disenchantSummary(); if(!sum.copies) return sum;
  sum.per.forEach(({id})=>{ const drop = new Set(disenchantableCopies(id)); myCardCopies[id] = (myCardCopies[id]||[]).filter((c, i)=> !drop.has(i)); });
  saveCardCopies(); grantCurrency('dust', sum.dust); saveCurrencies();
  return sum;
}
function bwAdminWarm(){ if(adminModeEnabled) setTimeout(()=> ensureGroup('admin').catch(()=>{}), 0); }
function cardRarityTier(d){ if(!d) return 'common'; const r = d.rarity || 'common'; if(LEVEL_COST_MULT[r] != null && r !== 'starter') return r; const as = (RARITY_DEFS.find(x=> x.key===r) || {}).as; return as || (r === 'starter' ? 'common' : 'common'); }
function strangeMateriaSourceText(){
  const nums = Object.keys(STRANGE_MATERIA_DROPS), known = nums.filter(n=> mapIsCharted(+n)), more = known.length < nums.length;
  const many = known.length > 1 || more, list = known.length > 1 ? known.slice(0, -1).join(', ') + ' and ' + known[known.length - 1] : known.join('');
  const who = [known.length ? `the boss${known.length > 1 ? 'es' : ''} of Map${known.length > 1 ? 's' : ''} ${list}` : '', more ? 'bosses beyond the charted maps' : ''].filter(Boolean).join(', and ');
  return `Strange Materia (${who} drop${many ? '' : 's'} it on the first clear)`;
}
function forgeTierInfo(t){ return FORGE_TIERS[(t || forgeTier()) - 1]; }
function migrateRenamedCardIds(){
  Object.entries(CARD_ID_RENAMED).forEach(([from, to])=>{ try{
    if(myCardCopies[from]){ myCardCopies[to] = (myCardCopies[to] || []).concat(myCardCopies[from]); delete myCardCopies[from]; saveCardCopies(); }
    if(myUnlockedCardIds.has(from)){ myUnlockedCardIds.delete(from); myUnlockedCardIds.add(to); saveUnlockedCardIds(true); }
    if(myCardLevels[from] != null){ myCardLevels[to] = Math.max(myCardLevels[to] || 0, myCardLevels[from]); delete myCardLevels[from]; saveCardLevels(true); }
    if(myDeckCounts && myDeckCounts[from]){ myDeckCounts[to] = (myDeckCounts[to] || 0) + myDeckCounts[from]; delete myDeckCounts[from]; try{ localStorage.setItem('bramblewood_arena_deck', JSON.stringify(myDeckCounts)); }catch(e){} }
  }catch(e){} });
}
function grantDropCastle(id){ const s = ownedDropCastles(); if(s.has(id)){ addCastleDuplicate(id, 1); return 'spare'; } s.add(id); try{ localStorage.setItem(CASTLES_OWNED_KEY, JSON.stringify([...s])); }catch(e){} return 'new'; }
function castleLeveled(base, L){ return base ? Object.assign({}, base, {health: (base.health||30) + L, level: L}) : base; }
function spareDuplicatesTotal(){ if(!copyModelOn()) return 0; let n = 0; const defs = getCardDefs(); Object.keys(myCardCopies||{}).forEach(id=>{ const d = defs[id]; if(!d || d.token) return; copyModelSync(id); n += fuseAllCountFor(id, maxCopiesForRarity(d.rarity)); }); return n; }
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
function forgeCastlesHTML(){ return forgeReinforceHTML(); }
function renderBrambleGrid(){
  const grid = document.getElementById('brGrid'), cnt = document.getElementById('brCount'); if(!grid) return;
  const all = brambleCodexEntries(), shown = brambleFilterList(all, brambleFilter);
  if(cnt) cnt.textContent = TX('ui.ux2-br-count', {n: shown.length, total: all.length});
  grid.innerHTML = shown.length ? shown.map(brambleCardHTML).join('')
    : `<div class="ux2-br-empty"><p>${escapeHtml(TX('ui.ux2-br-empty'))}</p><button type="button" class="btn small" id="brClear">${escapeHtml(TX('ui.ux2-br-clear'))}</button></div>`;
  const cl = document.getElementById('brClear'); if(cl) cl.onclick = ()=>{ brambleFilter = {q:'', origin:'', fx:'', own:'', sort:''}; uiStickySave('brambles', brambleFilter); renderCodex(); };
  try{ wireCardTileFlourish(grid); }catch(e){}
}
function saveMyDecks(skipCloudPush){ try{ deckSyncTouch(myDecks); }catch(e){}   try{ localStorage.setItem('bramblewood_arena_decks', JSON.stringify(myDecks)); }catch(e){} if(!skipCloudPush) cloudPushDecks(); }
function createNewDeck(){
  const n = myDecks.length + 1;
  const d = {id: genDeckId(), name: `Deck ${n}`, characterId: 'castle', leaderId: null, counts: {}};
  myDecks.push(d); saveMyDecks();
  switchActiveDeck(d.id);
  return d;
}
function heroSkillOffer(h, atLevel){
  const pool = HERO_PEOPLES[h.people].skills.filter(k=> !Object.values(h.picks).includes(k) && heroSkillDef(k));
  let seed = (h.created||1) % 100000 + atLevel*7919; const rnd = ()=> (seed = (seed*16807) % 2147483647) / 2147483647;
  const a = pool.slice(); for(let i = a.length-1; i > 0; i--){ const j = Math.floor(rnd()*(i+1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, 3);
}
function heroAwardBattle(m){
  if(!myHero || !m || !(myDeckCounts && myDeckCounts[HERO_ID] > 0)) return;
  let inFight = !!(m.stats && m.stats[statKeyFor('A', HERO_ID)]);
  if(!inFight){ try{ inFight = /"hero"/.test(JSON.stringify(m.players && m.players[1] || {})); }catch(e){} }
  if(!inFight) return;
  const played = !!(m.stats && m.stats[statKeyFor('A', HERO_ID)] && m.stats[statKeyFor('A', HERO_ID)].played > 0);
  const won = m.winner === 1;
  myHero.battles = (myHero.battles||0) + 1; if(won) myHero.wins = (myHero.wins||0) + 1;
  heroGainXp((won ? 30 : 10) + (won && played ? 10 : 0), won ? 'victory' : 'experience', 'battle');
}
function heroHallLevelFlourish(body){
  if(!heroLevelUpPending) return; heroLevelUpPending = 0;
  if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const card = body.querySelector('.hero-card-big'); if(!card) return;
  card.classList.remove('is-levelling'); void card.offsetWidth; card.classList.add('is-levelling');
  setTimeout(()=> card.classList.remove('is-levelling'), 1500);
}
function saveCardEnchants(){ try{ localStorage.setItem('bramblewood_enchants_v1', JSON.stringify(myCardEnchants)); }catch(e){} }
function cardHasSocket(d){ return socketSlotsOf(d) > 0; }
function socketSlotsOf(d){ if(!d || d.token || d.hero || d.cardType   || d.field || (d.attack == null && d.health == null)) return 0;
  return (SOCKET_RANKS.includes(socketRankOf(d)) ? 1 : 0) + socketExtraOf(d); }
function socketGemOfBest(id){ socketsNormalize(id); const a = myCardCopies[id] || [], i = bestCopyIdx(id); return i >= 0 ? socketGemOfCopy(id, a[i]) : null; }
function socketedCopies(id){ socketsNormalize(id); const a = myCardCopies[id] || []; return copyOrder(id).map(i=> a[i]).filter(c=> socketGemOfCopy(id, c)); }
function socketCopyOf(id, uid){ const a = myCardCopies[id] || []; return uid ? a.find(x=> x && x.uid === uid) || null : (a[bestCopyIdx(id)] || null); }
function socketApply(id, uid, kind){
  if(socketApplyProblem(id, uid, kind)) return null;
  const d = getCardDefs()[id], c = socketCopyOf(id, uid), cost = socketCost(d, 'apply');
  if(!socketPay(cost)) return null;
  const st = materiaStore(); st[kind]--; saveMateria();
  (myCardSockets[id] = myCardSockets[id] || {})[c.uid] = gemParts(copySocketGem(id, c.uid)).concat(kind).join('+'); saveCardSockets(); invalidateCardDefs();
  return {id, uid: c.uid, kind, cost};
}
function craftMateria(){
  if((myCurrencies.dust||0) < MATERIA_DUST_COST){ showToast(TX('toast.need-magic-dust-to-craft-materia', {MATERIA_DUST_COST})); return false; }
  myCurrencies.dust -= MATERIA_DUST_COST; saveCurrencies();
  const k = MATERIA_KINDS[Math.floor(Math.random()*MATERIA_KINDS.length)];
  const st = materiaStore(); st[k.id] = (st[k.id]||0) + 1; saveMateria();
  if(myHero) heroGainXp(MATERIA_HERO_XP, `crafted ${k.icon} ${k.name} Materia`, 'materia');
  try{ SoundKit.materiaForm(); }catch(e){}
  try{ materiaBurstVfx(k); }catch(e){}
  return k;
}
function deckShowcaseHTML(d, opts){
  opts = opts || {};
  const defs = getCardDefs();
  const castle = CHARACTER_DEFS[d.characterId] || CHARACTER_DEFS.castle;
  const leader = d.leaderId && defs[d.leaderId];
  const sig = deckSignature(d);
  const total = deckTotal(d.counts||{});
  const castleTile = matchCastleTileHTML(castle, castle ? castle.health : 30, castle ? castle.health : 30, 'preview', '');
  const leaderTile = leader ? cardTileHTML(leader, {inPlay:true, size:'full'  }) : `<div class="ds-empty-leader">👑<small>No leader yet</small></div>`;
  return `<div class="deck-showcase ${opts.compact?'is-compact':''}">
    <div class="ds-pair">
      <figure class="ds-slot"><div class="ds-tile">${castleTile}</div><figcaption>🏰 ${escapeHtml(castle ? castle.name : 'Bramble')}</figcaption></figure>
      <figure class="ds-slot"><div class="ds-tile">${leaderTile}</div><figcaption>👑 ${leader ? escapeHtml(leader.name) : 'Leader'}</figcaption></figure>
    </div>
    <div class="ds-info">
      <div class="ds-arch">${sig.archetypes.length ? sig.archetypes.map(a=> `<span class="ds-arch-chip">${escapeHtml(a)}</span>`).join('') : '<span class="ds-arch-chip is-mixed">Mixed</span>'}</div>
      <div class="ds-stats">
        <span title="Average attack"><b>${sig.avgAtk}</b><small>⚔ avg atk</small></span>
        <span title="Average health"><b>${sig.avgHp}</b><small>❤ avg hp</small></span>
        <span title="Average cost (Lumber)"><b>${sig.avgCost}</b><small>🪵 avg cost</small></span>
      </div>
      <div class="ds-meta">${total===DECK_SIZE ? '' : `<span class="short" title="A deck needs exactly ${DECK_SIZE} cards to play">🃏 ${total}/${DECK_SIZE}</span>`}<span title="Battle rating: how strong this deck plays overall">⚔ ${mainDeckLevel(d.counts||{}, d.leaderId)}</span>${(()=>{ const t = Object.entries(d.counts||{}).reduce((a, [id, n])=>{ const c = defs[id]; if(c && n > 0){ a.atk += (c.attack||0) * n; a.hp += (c.health||0) * n; } return a; }, {atk:0, hp:0}); return `<span title="Total Attack of the cards in this deck">🗡️ ${t.atk}</span><span title="Total Health of the cards in this deck">❤️ ${t.hp}</span>`; })()}</div>
    </div>
  </div>`;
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
function b64EncodeUnicode(str){ return btoa(unescape(encodeURIComponent(str))); }
function b64DecodeUnicode(str){ return decodeURIComponent(escape(atob(str))); }
function saveGauntletStreak(n){ try{ localStorage.setItem(GAUNTLET_STREAK_KEY, String(n)); }catch(e){} }
function saveGauntletBest(n){ try{ localStorage.setItem(GAUNTLET_BEST_KEY, String(n)); }catch(e){} }
function liveDisputeWatch(m){ setTimeout(()=> liveDisputeCheck(m), LIVE_DISPUTE_POLL_MS); }
function saveAsyncGhosts(list){ try{ localStorage.setItem(ASYNC_GHOSTS_KEY, JSON.stringify(list)); }catch(e){} }
function myGhostOwnerId(){ return cloudUserId || 'local-player'; }
function livePushRaidAttempt(a, onDone){
  if(!liveCanWrite()){ onDone && onDone(false); return; }
  sbClient.from('raid_week_attempts').insert({boss_id: a.bossId, cycle: a.cycle, owner_id: cloudUserId, display_name: a.name, avatar: a.avatar, deck: publicDeck(a.deck), damage: Math.max(0, Math.min(10000, a.damage|0)), won: !!a.won})
    .then(({error})=>{ if(liveTableMissing(error)) LiveData.available = false; onDone && onDone(!error); }, ()=> onDone && onDone(false));
}
function progressScore(snap){
  snap = snap || {}; let s = 0;
  const j = k=>{ try{ return JSON.parse(snap[k] || 'null'); }catch(e){ return null; } };
  const cq = j('bramblewood_conquest_progress_v1'); if(cq && Array.isArray(cq.completed)) s += 10 * new Set(cq.completed).size;
  if(snap['bramblewood_arena_tutorial_done'] === '1') s += 5;
  if(snap['bramblewood_tutorial2_done_v1'] === '1') s += 5;
  const st = parseInt(snap['bramblewood_arena_tutorial_stage'] || '1', 10); if(st > 1 && st < 100) s += st - 1;
  const xp = j('bramblewood_player_xp_v1'); if(xp && typeof xp.xp === 'number' && xp.xp > 0) s += Math.floor(xp.xp / 50);
  return s;
}
function livePushProgress(force){
  if(!liveCanWrite()) return;
  if(!cloudSyncSettled()){ LiveData.progressPushPending = true; return; }
  const snap = progressSnapshot(), h = snapshotHash(snap);
  if(!force && h===LiveData.progressPushedHash) return;
  const uid = cloudUserId, score = progressScore(snap), shrinkOk = progressShrinkOk();
  const cloudScore = LiveData.cloudProgress && LiveData.cloudProgress.uid === uid ? LiveData.cloudProgress.score : 0;
  if(!progressPushAllowed(score, cloudScore, shrinkOk)){
    console.warn('[Bramblewood] progress push refused: this device holds less progress than the cloud (' + score + ' < ' + cloudScore + ')');
    if(Date.now() - ui12ProgressRepullAt > 60000){ ui12ProgressRepullAt = Date.now(); livePullProgress(); }
    return;
  }
  LiveData.progressPushPending = false;
  LiveData.progressPushedHash = h;
  const now = Date.now(); LiveData.progressPushAt = now;
  try{ localStorage.setItem(PROGRESS_LOCAL_AT_KEY, String(now)); }catch(e){}
  const mk = Object.keys(PROGRESS_MERGE_KEYS), forget = ()=>{ if(LiveData.progressPushedHash===h) LiveData.progressPushedHash = null; };
  const at = new Date(now).toISOString(), sf1 = typeof sf1ProgressMark === 'function';
  const landed = (sent, hs)=>{ if(!sf1 || uid !== cloudUserId) return; if(shrinkOk){ sf1ProgressMark(null); return; } sf1ProgressMark(uid, at, score, hs); LiveData.progressCloudBlob = {uid, at, data: sent}; };
  const full = ()=> (mk.length ? sbClient.from('player_progress').select(mk.map((k, i)=> 'm' + i + ':data->>' + k).join(',')).eq('profile_id', uid).maybeSingle() : Promise.resolve({data: null}))
    .then(({data: row, error: rerr})=>{
      if(rerr){ if(liveTableMissing(rerr)) LiveData.available = false; forget(); return; }
      if(row) progressUnionCloud(mk.reduce((o, k, i)=>{ o[k] = row['m' + i]; return o; }, {}));
      const snap2 = progressSnapshot(), h2 = snapshotHash(snap2); if(LiveData.progressPushedHash===h) LiveData.progressPushedHash = h2;
      sbClient.from('player_progress').upsert({profile_id: uid, data: (shrinkOk && score < cloudScore) ? Object.assign({}, snap2, {bw_progress_shrink_ok: '1'}) : snap2, updated_at: at})
        .then(({error})=>{ if(liveTableMissing(error)) LiveData.available = false; else if(error && LiveData.progressPushedHash===h2) LiveData.progressPushedHash = null;
            if(!error && uid === cloudUserId){ LiveData.cloudProgress = {uid, score}; landed(snap2, h2); if(shrinkOk) try{ localStorage.removeItem(PROGRESS_SHRINK_OK_KEY); }catch(e){} } },
          ()=>{ if(LiveData.progressPushedHash===h2) LiveData.progressPushedHash = null; });
    }, forget);
  const mark = sf1 && !shrinkOk ? sf1ProgressMarkOf(uid) : null;
  if(!mark){ full(); return; }
  const cb = LiveData.progressCloudBlob, base = cb && cb.uid === uid && cb.at === mark.at ? cb.data : null;
  const send = useDelta=>{ const d = useDelta ? sf1ProgressDelta(base, snap) : null;
    return (d ? sbClient.rpc('progress_patch_v2', {p_set: d.set, p_unset: d.unset, p_expect: mark.at, p_at: at})
      : sbClient.from('player_progress').update({data: snap, updated_at: at}).eq('profile_id', uid).eq('updated_at', mark.at).select('updated_at'))
      .then(({data: res, error})=>{
        if(error){ if(d && rpcMissing(error)){ sf1PatchMissing = true; return send(false); } if(liveTableMissing(error)) LiveData.available = false; forget(); return; }
        const stamp = d ? (typeof res === 'string' ? res : null) : (Array.isArray(res) && res[0] ? res[0].updated_at : null);
        if(stamp && Date.parse(stamp) === now){ LiveData.cloudProgress = {uid, score}; landed(snap, h); return; }
        sf1ProgressMark(null);
        if(stamp) forget(); else return full();
      }, forget); };
  try{ send(!sf1PatchMissing && !!base); }catch(e){ full(); }
}
function dialogueSpeedMul(){ return DIALOGUE_SPEEDS[dialogueSpeed()] || 1; }
function storyClearDock(){ if(loadTutorialDone() && loadTutorial2Done()){ dialogueEpoch++; try{ if(dialogueAdvance) dialogueAdvance(false); }catch(e){} const dl = document.querySelector('#dialogueDock .dlg-lines'); if(dl) dl.replaceChildren(); } }
function expandDialogueDock(){ if(!dialogueDockCollapsed) return; dialogueDock(); const dock = document.getElementById('dialogueDock'); if(dock && dock._setCollapsed) dock._setCollapsed(false); else dialogueDockCollapsed = false; }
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
function storyBanterHere(mapId, node){ const m = CONQUEST_MAPS.find(x=> x.id === mapId), e = m && mapEnderNodeOf(mapId); return !!e && e.key === node.key && !storyTwoHere(mapId) && !S1L.some(r=> r[2] === 'end' && s1lAt(r, m)); }
function nthFightKey(mapId, k){ const m = CONQUEST_MAPS.find(x=> x.id===mapId); const f = m ? m.nodes.filter(x=> x.kind!=='tutorial' && x.kind!=='raidboss') : []; return f[k-1] ? f[k-1].key : null; }
function spotAvailable(spot, progress){
  progress = progress || loadConquestProgress();
  const map = CONQUEST_MAPS.find(m=> m.id===spot.map); if(!map || !isMapUnlocked(map, progress)) return false;
  const after = spotAfterKeys(spot);
  return after.every(k=> (progress.completed||[]).includes(conquestNodeId(spot.map, k)));
}
function featureUnlocked(key){ const u = loadUnlocks(); if(key === 'backpack' && !u.pack1012){ migrateBackpack(u); } return !!u.unlocked[key]; }
function migrateBackpack(u){ u.pack1012 = Date.now(); try{ const sp = FEATURE_SPOTS.find(x=> x.key==='backpack'), pr = loadConquestProgress();
  const past = (pr.completed||[]).some(id=> { const mid = String(id).split(':')[0]; const n = mapNumberOf(mid); return n != null && n >= 2; });
  if(loadTutorialDone() && (past || (sp && spotAvailable(sp, pr) && (pr.completed||[]).some(id=> String(id).startsWith(sp.map + ':'))))) u.unlocked.backpack = true; }catch(e){} saveUnlocks(u); }
function tabOpen(tab){ const sp = FEATURE_SPOTS.find(x=> x.tabs.includes(tab)); if(sp && pl2SpotHidden(sp)) return false; return !sp || featureUnlocked(sp.key); }
function areaSpriteHTML(name, fallback){
  return name ? `<img class="area-sprite" src="${artUrl('areas/' + name)}" alt="" width="48" height="48" loading="lazy" decoding="async" data-fb="${escapeAttr(fallback || '')}" onerror="this.replaceWith(document.createTextNode(this.dataset.fb))">` : fallback;
}
function waySpriteHTML(key, fallback){ const u = wayArtUrl(key);
  return u ? `<img class="way-sprite" src="${u}" alt="" loading="lazy" decoding="async" data-fb="${escapeAttr(fallback || '')}" onerror="this.replaceWith(document.createTextNode(this.dataset.fb))">` : fallback; }
function mapWellHTML(){
  if(!decorShown('m1', '~well', '0-1')) return '';
  const seen = !!loadDialogueFlags()['seen:well_m1'];
  const p = decorPos('m1', '~well', {x:67, y:79});
  const gated = !decorRevealed('m1', '~well', '0-1'), m1 = CONQUEST_MAPS.find(m=> m.id==='m1');
  return `<button type="button" class="map-well ${seen ? 'is-done' : 'is-new'} ${gated ? 'is-gated' : ''}" id="mapWell" data-lkey="~well" style="left:${p.x}%; top:${p.y}%;" title="${escapeAttr('An old well' + (m1 ? decorGateNote(m1, '~well', '0-1') : ''))}" aria-label="An old well">
    ${waySpriteHTML('well', '🪣')}
    ${seen ? '' : '<span class="map-spot-new">!</span>'}</button>`;
}
function mapOnlyZoom(lay, from, to, ox, oy, ms, ease, hold){
  const list = lay.querySelector(':scope > .conquest-maps'), N = 18, ks = [], lk = [];
  const lo = list ? {x: list.offsetLeft, y: list.offsetTop} : null;
  for(let k = 0; k <= N; k++){ const t = k / N, sc = from + (to - from) * ease(t);
    ks.push({transform:`scale(${sc})`, transformOrigin:`${ox}px ${oy}px`, offset:t});
    if(list) lk.push({transform:`scale(${1/sc})`, transformOrigin:`${ox - lo.x}px ${oy - lo.y}px`, offset:t}); }
  const o = {duration:ms, easing:'linear', fill: hold ? 'forwards' : 'none'};
  const a = lay.animate(ks, o);
  if(list){ list.style.zIndex = '3'; if(Math.min(from, to) < 1) lay.style.overflow = 'visible'; const b = list.animate(lk, o); const done = ()=>{ list.style.zIndex = ''; lay.style.overflow = ''; };
    a.addEventListener('finish', ()=> setTimeout(()=>{ try{ b.cancel(); }catch(e){} done(); }, 0)); a.addEventListener('cancel', ()=>{ try{ b.cancel(); }catch(e){} done(); }); }
  return a;
}
function leaveSubMap(sm, body){
  const mainEl = document.getElementById('conquestMain');
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const go = ()=>{ conquestSelectedMap = (sm.entry && sm.entry.host) || sm.parent; conquestSelectedNodeKey = null; conquestSubZoom = reduce ? null : 'out'; renderConquestSubTab(body); };
  if(!mainEl || reduce || !mainEl.animate) return go();
  const a = mainEl.animate([{transform:'none', opacity:1}, {transform:'scale(.6)', opacity:0}], {duration:220, easing:'ease-in', fill:'forwards'});
  a.onfinish = go;
}
function subMapExitHTML(map, positions){
  if(!map.sub) return '';
  const tut = map.id === 'mtut';
  if(tut && !tutorialPairDone()) return '';
  const parent = CONQUEST_MAPS.find(m=> m.id === ((map.entry && map.entry.host) || map.parent)); if(!parent) return '';
  const idx = tut ? map.nodes.findIndex(n=> n.key === 'tutorial2') : map.nodes.findIndex(n=> n.kind !== 'tutorial'), base = positions[Math.max(0, idx)] || {x:50, y:50};
  const def = tut ? {x: Math.max(6, Math.min(94, base.x + 12)), y: Math.max(10, Math.min(90, base.y - 14))}
    : map.axis === 'x' ? {x: Math.max(1, base.x - 2.6), y: Math.max(10, Math.min(90, base.y + 24))}
    : {x: Math.max(6, Math.min(94, base.x - 12)), y: Math.max(10, Math.min(90, base.y + 16))};
  const p = decorPos(map.id, tut ? '~exit-t2' : '~exit', def), key = map.nodes[Math.max(0, idx)] && map.nodes[Math.max(0, idx)].key;
  const tip = tut ? TX('map.tu2-exit-tip', {n: mapNumberOf(parent.id) ?? 0, name: parent.name}) : 'Way out — back to ' + parent.name;
  return `<svg class="map-spot-links map-exit-link" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line ${key ? `data-a="${escapeAttr(key)}" data-b="~exit"` : ''} x1="${base.x}" y1="${base.y}" x2="${p.x}" y2="${p.y}"/></svg>
    <button type="button" class="map-cave map-subexit ${isCaveSubMap(map) ? 'is-cave' : 'is-open'}" id="mapSubExit" data-lkey="~exit" style="left:${p.x}%; top:${p.y}%;" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">
      ${isCaveSubMap(map) ? `<span class="mse-rays" aria-hidden="true"></span><span class="mc-rock" aria-hidden="true"></span><span class="mc-mouth mse-mouth" aria-hidden="true"></span><span class="mse-lamp" aria-hidden="true"></span>` : `<span class="mse-home" aria-hidden="true">${parent.icon || '🗺️'}</span>`}<span class="msc-name">${tut ? escapeHtml(TX('map.tu2-exit'))   : '↑ Way out'}</span></button>`;
}
function freePackCourierHTML(map, positions){
  const idx = mainConquestMaps().findIndex(m=> m.id === map.id); if(idx < 0) return '';
  const pid = MAP_FREE_PACKS[idx]; if(!pid) return '';
  const key = mapRewardNodeKey(map); if(!key || !(loadFreePacks()[pid] > 0)) return '';
  if(!loadConquestProgress().completed.includes(conquestNodeId(map.id, key))) return '';
  const pack = getShopPacks().find(p=> p.id === pid); if(!pack) return '';
  const ni = map.nodes.findIndex(n=> n.key === key), base = (positions && positions[ni]) || {x:50, y:50};
  const p = decorPos(map.id, '~courier', {x: Math.max(6, Math.min(94, base.x + 7)), y: Math.max(10, Math.min(90, base.y + 12))});
  return `<button type="button" class="map-courier" data-courier="${escapeAttr(pid)}" data-lkey="~courier" style="left:${p.x}%; top:${p.y}%;" title="${escapeAttr('Burdock the courier mouse has your free ' + pack.name)}" aria-label="${escapeAttr('Free ' + pack.name + ': open it')}"><span class="mco-who" aria-hidden="true">${waySpriteHTML('courier', '🐭')}</span><span class="mco-pack" aria-hidden="true">${pack.icon||'🎁'}</span><span class="map-spot-new">!</span></button>`;
}
function wandererState(){ const day = localDayKey(); try{ const w = JSON.parse(localStorage.getItem(WANDERER_KEY)||'{}'); return w && w.day === day ? w : {day}; }catch(e){ return {day}; } }
function mapOfNode(node){ const all = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : []; const hint = node && NODE_MAP_HINT.get(node); return (hint && all.find(m=> m.id===hint)) || all.find(m=> (m.nodes||[]).includes(node)) || null; }
function shieldRuleMult(kind){ const k = kind || 'skirmish'; return SHIELD_RULE_MULT[k] != null ? SHIELD_RULE_MULT[k] : (SHIELD_RULE_MULT[baseKind(k)] != null ? SHIELD_RULE_MULT[baseKind(k)] : 1); }
function brambleHp(v){ const n = Number(v); return n > 0 ? Math.max(1, Math.round(n * BRAMBLE_SCALE)) : v; }
function castleLineText(node){ const sc = skirmishCastle(node); return `🏰 ${sc.hp} HP${sc.shield ? ` · 🔷 ${sc.shield} ${_t('Armour')}` : ''}`; }
function fieldKindRows(r, defs){ if(!(r && r.fieldKinds)) return []; let list = []; try{ list = fieldKindEntries(r.fieldKinds); }catch(e){} if(!Array.isArray(list)) return [];
  return list.filter(e=> FIELD_KIND_LOOK[e.id] && fieldKindCanHold(e, r, defs)).map(e=>{ const rule = TX('ui.fk-' + e.id), codex = e.id === 'tunnelers' ? ' ' + TX('ui.fk-tunnelers-codex') : '';
    return {key: 'fk-' + e.id, fk: e.id, fkOn: e.on, icon: FIELD_KIND_LOOK[e.id][0], name: TX('ui.fk-' + e.id + '-name'), text: rule + codex, tip: '', short: rule}; }); }
function fieldKindDefsOf(...counts){ const d = getCardDefs(); return [...new Set(counts.flatMap(c=> Object.keys(c || {})))].map(id=> d[id]).filter(Boolean); }
function boonName(id){ return TX('ui.df3-' + id + '-name'); }
function revealGateTip(ra){ try{ if(!ra) return '';
  if(ra.mapNum != null) return Number(ra.mapNum) > 20 ? TX('ui.rel2-gate-later') : TX('ui.reveal-gate-mapnum', {n: Number(ra.mapNum)});
  if(ra.map){ const n = mapNumberOf(ra.map); return n != null && n > 20 ? TX('ui.rel2-gate-later') : TX('ui.reveal-gate-map', {n: n != null ? n : ra.map}); } }catch(e){} return ''; }
function refPreparedSight(mapId, node, no, deck){
  let r = null; try{ r = fightRules(mapId, node); }catch(e){} if(!r || r.dark !== 'absolute') return null;
  const defs = referenceBaseDefs(), first = id=> { const f = cardFirstMapList(defs[id]); return f ? f.n : Infinity; };
  const add = REF_PREPARED_SIGHT.cards.filter(id=> defs[id] && !deck[id] && first(id) <= no).slice(0, REF_PREPARED_SIGHT.max); if(!add.length) return null;
  const out = Object.assign({}, deck), score = id=> skirmishCardScore(defs[id] || {});
  add.forEach(id=>{ const low = Object.keys(out).filter(x=> !add.includes(x)).sort((a, b)=> score(a) - score(b) || (a < b ? -1 : 1))[0]; if(!low) return; if(!--out[low]) delete out[low]; out[id] = 1; });
  return {deck: out, add};
}
function refSetIds(){ const sets = REF_DECK_SETS || {}, multi = Object.keys(sets).filter(id=> sets[id].perMap), one = Object.keys(sets).filter(id=> !sets[id].perMap);
  return [].concat(...multi.map(id=> [id].concat(Array.from({length: sets[id].n || 0}, (_, i)=> id + '-' + (i + 1))))).concat(['map'], one); }
function refDeckName(name){ if(!name || !name.lead) return '';
  let lead = name.lead; try{ const d = getCardDefs()[name.lead]; if(d && d.name) lead = d.name; }catch(e){}
  const word = typeof TX === 'function' ? TX('ui.bal13-tactic-' + name.tactic) : name.tactic, roman = ['', ' II', ' III', ' IV', ' V', ' VI', ' VII', ' VIII', ' IX', ' X'][(name.n || 1) - 1] || '';
  return (typeof TX === 'function' ? TX('ui.bal13-deck-name', {lead, tactic: word}) : lead + ' ' + word) + roman; }
function refSetCopyLevels(set, mapNo, base){
  base = base || referenceBaseDefs();
  const copies = []; Object.keys(set.counts || {}).forEach(id=>{ for(let i = 0; i < (set.counts[id] | 0); i++) copies.push({id, bump: 0}); });
  const sc = set.schedule || {}, from = sc.fromMap != null ? sc.fromMap : 1, per = sc.perMap != null ? sc.perMap : 5, n = Math.max(0, Math.floor(Number(mapNo) || 0));
  const capOf = id=>{ const b = base[id]; if(!b) return 0; return Math.max(0, (isBaseLevelCapped(b) ? BASE_CARD_LEVEL_CAP : cardMaxLevel(b)) - cardBaseLevel(b)); };
  for(let m = from; m <= n; m++){
    const rnd = seededRng(hashStr(String(sc.seed || set.id) + ':map' + m)), open = copies.map((c, i)=> i).filter(i=> copies[i].bump < capOf(copies[i].id));
    let k = 0; for(; k < per && open.length; k++){ const j = Math.floor(rnd() * open.length); copies[open[j]].bump++; open.splice(j, 1); }
    for(; k < per; k++){ const room = copies.map((c, i)=> i).filter(i=> copies[i].bump < capOf(copies[i].id)); if(!room.length) break; copies[room[Math.floor(rnd() * room.length)]].bump++; }
  }
  return copies;
}
function applyArtReview(card, rejected, reason, at){
  if(!card) return card;
  if(rejected) card.artReview = {status:'rejected', reason: String(reason || '').trim().slice(0, 300), at: at || new Date().toISOString(), art: artSig(card.art)};
  else delete card.artReview;
  return card;
}
function openSkirmishEditor(){ return ensureGroup("admin").then(()=> openSkirmishEditor.apply(this, arguments)); }
function saveXp(x){ try{ localStorage.setItem(XP_KEY, JSON.stringify(x)); }catch(e){} }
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
function questDoneDrop(n){
  if(!(n > 0)) return;
  questDonePending += n; clearTimeout(questDoneTimer);
  const go = ()=>{ const k = questDonePending; questDonePending = 0; try{ const F = window.FX && window.FX.F; if(!F || !F.errandOffer || reducedMotion() || fxLevel() === 'none') return;
    const b = (currentTab === 'home' && document.getElementById('homeChipClaim')) || document.querySelector('.topbar-wrap'), on = b && b.offsetParent;
    F.errandOffer(on ? b : null, {text: k > 1 ? `${k} quests done!` : 'Quest done!'}); try{ SoundKit.pageTurn && SoundKit.pageTurn(); }catch(e){} }catch(e){} };
  questDoneTimer = setTimeout(go, (typeof matchState !== 'undefined' && matchState) ? 2200 : 300);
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
function medalsGridHTML(){
  const st = loadLifetimeStats();
  return STAT_MEDALS.map(m=>{ const v = st[m.counter]||0, t = medalTier(m.counter, v), next = m.steps[t+1];
    const pct = next!=null ? Math.round(Math.min(1, v/next)*100) : 100;
    return `<div class="qn-medal tier-${t}" title="${next!=null ? `Next: ${MEDAL_NAMES[t+1]} at ${next.toLocaleString()}` : 'Top medal reached'}">
      <span class="qn-medallion" style="--p:${pct}"><span>${t>=0 ? MEDAL_ICONS[t] : m.icon}</span></span>
      <span class="qn-medal-l">${escapeHtml(m.label)}</span><span class="qn-medal-v">${v.toLocaleString()}${next!=null ? `<small> / ${next.toLocaleString()}</small>` : ''}</span></div>`; }).join('');
}
function saveAbRun(run){ try{ if(run) localStorage.setItem(AB_RUN_KEY, JSON.stringify(run)); else localStorage.removeItem(AB_RUN_KEY); }catch(e){} }
function abStatusBarHTML(run){
  const goal = AutoB.AB.WIN_GOAL;
  return `<div class="ab-status">
    ${abHeartsHTML(run)}
    <span class="ab-stat" title="Wins this run">🏆 <b>${run.wins}</b>${run.endless ? ' · ♾️ Endless' : ` / ${goal}`}</span>
    <span class="ab-stat" title="Fights played">⚔️ Fight ${run.fights + (run.phase==='prep'?1:0)}</span>
    <span class="ab-stat ab-penalty" title="Health lost on a loss">Loss costs ${AutoB.lossPenalty(run.fights+1)} ❤️</span>
    ${run.leader ? `<span class="ab-stat" title="Deck level: card rarity × level; leaders count double.">📈 Deck Lv <b>${AutoB.runDeckLevel(getCardDefs(), run)}</b></span>` : ''}
  </div>`;
}
function pvpTileHTML(){
  const left = pvpTicketsLeft(), nx = msUntilNextPvpTicket();
  const mn = nx==null ? 0 : Math.ceil(nx/60000);
  return `<button class="btn primary big arena-mode-btn pvp-mode-btn" id="startPvpBtn" ${left?'':'disabled'}>
    ${pvpPortentHTML()}
    <span class="amb-ico">⚔️</span><span class="amb-lbl">PvP</span>
    <span class="amb-sub">A stranger's deck from your tier</span>
    <span class="async-run-line">🏅 ${escapeHtml(rankLabel('collection'))} · your deck Lv ${myPvpDeckLevel()}</span>
    <span class="async-run-line"><b>${left}/${PVP_TICKETS_PER_DAY}</b>🎟️${nx==null ? '' : ` ${clockText(nx)}`}</span>
  </button>`;
}
function ambushDeck(foe){
  const defs = getCardDefs(), want = foe === 'hummingbirds' ? 'tribes' : '';
  { const fixed = AMBUSH_DECKS[foe === 'hummingbirds' ? 'hummingbirds' : 'otters']; if(fixed && Object.keys(fixed).every(id=> defs[id])) return Object.assign({}, fixed); }
  let ids = Object.keys(defs).filter(id=>{ const d = defs[id]; if(!d || d.token || d.test || d.hero) return false; const src = cardSourceOf(d) || {};
    return src.kind === 'pack' && (parseInt(src.tier, 10)||1) === 11 && (src.side||'') === want && ['common','uncommon','starter'].includes(d.rarity||'common'); });
  if(ids.length < 3){ try{ ids = Object.keys(tutorialDecksFor(1, foe).mine).filter(id=> defs[id]); }catch(e){} }
  const AMBUSH_DECK_SIZE = ambushDeckSize(), deck = {}, pick = ids.slice(0, 7); let n = 0; pick.forEach(id=>{ const k = Math.min(3, maxCopiesForRarity((defs[id] || {}).rarity), AMBUSH_DECK_SIZE.target - n); if(k > 0){ deck[id] = k; n += k; } });
  for(let pass = 0; pass < 5 && n < AMBUSH_DECK_SIZE.min; pass++) pick.forEach(id=>{ if(n < AMBUSH_DECK_SIZE.target && (deck[id] || 0) < maxCopiesForRarity((defs[id] || {}).rarity)){ deck[id] = (deck[id] || 0) + 1; n++; } });
  return deck;
}
function ambushPending(){ const st = ambushState(); return !!st.triggered && !(loadConquestProgress().completed || []).includes(conquestNodeId((ambushMap()||{}).id, 'ambush')); }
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
function loadConquestProgress(){
  try{ const raw = localStorage.getItem(CONQUEST_PROGRESS_KEY); if(raw){ const p = JSON.parse(raw); if(!p.ranks) p.ranks = {};
    if(!p.mo1130){ try{ p.keepOpen = [...new Set((p.keepOpen || []).concat(mo1OldOpen(p)))]; p.mo1130 = 1; localStorage.setItem(CONQUEST_PROGRESS_KEY, JSON.stringify(p)); try{ localStorage.removeItem('bramblewood_last_map_v1'  ); }catch(e){} }catch(e){} }
    if(!p.mo1205){ try{ p.keepOpen = [...new Set((p.keepOpen || []).concat(mo1OldOpen(p, MO3_OLD_CHAIN)))]; p.mo1205 = 1; localStorage.setItem(CONQUEST_PROGRESS_KEY, JSON.stringify(p)); try{ localStorage.removeItem('bramblewood_last_map_v1'); }catch(e){} }catch(e){} }
    if(!p.bio1205){ try{ p.keepOpen = [...new Set((p.keepOpen || []).concat(mo1OldOpen(p, MO3_OLD_CHAIN, {mi: ['17-A-1', '17-A-2', '17-A-3', '17-A-4']})))]; p.bio1205 = 1; localStorage.setItem(CONQUEST_PROGRESS_KEY, JSON.stringify(p)); try{ localStorage.removeItem('bramblewood_last_map_v1'); }catch(e){} }catch(e){} }
    if(!p.maps2){ try{ p.keepOpen = [...new Set((p.keepOpen || []).concat(mo1OldOpen(p, MO4_OLD_CHAIN, null, p.keepOpen || [])))]; p.maps2 = 1; localStorage.setItem(CONQUEST_PROGRESS_KEY, JSON.stringify(p)); try{ localStorage.removeItem('bramblewood_last_map_v1'); }catch(e){} }catch(e){} }
    if(!p.maps3){ try{ p.keepOpen = [...new Set((p.keepOpen || []).concat(mo1OldOpen(p, MO5_OLD_CHAIN, null, p.keepOpen || [])))]; p.maps3 = 1; localStorage.setItem(CONQUEST_PROGRESS_KEY, JSON.stringify(p)); try{ localStorage.removeItem('bramblewood_last_map_v1'); }catch(e){} }catch(e){} }
    if(!p.mapsk3){ try{ p.keepOpen = [...new Set((p.keepOpen || []).concat(mo1OldOpen(p, MO6_OLD_CHAIN, null, p.keepOpen || [])))]; try{ const o = mapsk3OwedOf(p); if(o.length) p.mapsk3Owed = o; }catch(e){} p.mapsk3 = 1; localStorage.setItem(CONQUEST_PROGRESS_KEY, JSON.stringify(p)); try{ localStorage.removeItem('bramblewood_last_map_v1'); }catch(e){} }catch(e){} }
    const old = conquestNodeId('m11', '11-wb'); if((p.completed||[]).includes(old) && !p.wb1012){ p.wb1012 = 1; ['20-B-1','20-B-2','20-B-3','20-B-4'].forEach(k=>{ const id = conquestNodeId('mx', k); if(!p.completed.includes(id)) p.completed.push(id); }); if(p.ranks[old]) p.ranks[conquestNodeId('mx','20-B-4')] = p.ranks[old]; try{ localStorage.setItem(CONQUEST_PROGRESS_KEY, JSON.stringify(p)); }catch(e){} }
    return p; } }catch(e){}
  return {completed:[], raidUnlocked:[], ranks:{}, mo1130:1, mo1205:1, bio1205:1, maps2:1, maps3:1, mapsk3:1};
}
function conquestRankFor(m, node){
  const hq = m.players[1].hq, frac = hq.maxHp > 0 ? Math.max(0, hq.hp)/hq.maxHp : 0;
  const base = rankForHqFraction(frac);
  const dg = node && node.kind === 'dungeon' ? (m.dungeon ? m.dungeon.cfg : dungeonConfig(node)) : null;
  const bossy = dg ? ['elite','boss'].includes(dg.tier) : /elite|boss/.test(baseKind((node && node.kind) || ''));
  if(base !== 'S' || !bossy || hq.hp < hq.maxHp) return base;
  let lost = 0; Object.values(m.stats||{}).forEach(st=>{ if(st && st.side==='A') lost += (st.deaths||0); });
  return lost === 0 ? 'SSS' : 'SS';
}
function conquestDeckFree(map, node){
  const n = map ? mapNumberOf(map.id) : null, r = node && node.revealDeck;
  return n != null && n <= 5 && !(r && r !== 'win' && rankAtLeast(r, 'A'));
}
function startMapAdornments(canvas, map){
  if(!canvas || !map || reducedMotion() || !hasGsap()) return;
  const token = mapMoverToken, alive = ()=> token === mapMoverToken && canvas.isConnected;
  const cave = isCaveMap(map), dark = isDarkMap(map);
  if(cave){
    const store = snailPos[map.id] = snailPos[map.id] || Array.from({length: 1 + (Math.random() < 0.6 ? 1 : 0)}, ()=> ({x: 15 + Math.random()*70, y: 20 + Math.random()*60, a: Math.random()*Math.PI*2}));
    store.forEach(sn=>{
      const el = document.createElement('span'); el.className = 'cave-snail'; el.textContent = '🐌'; el.setAttribute('aria-hidden', 'true'); canvas.appendChild(el);
      const SPEED = 0.18;
      let last = performance.now(), trailT = 0;
      const step = now=>{ if(!alive()) return; if(document.hidden || now - last < 200){ requestAnimationFrame(step); return; } const dt = Math.min(0.5, (now - last)/1000); last = now;
        sn.x += Math.cos(sn.a)*SPEED*dt; sn.y += Math.sin(sn.a)*SPEED*dt*1.6;
        if(sn.x < 4 || sn.x > 96 || sn.y < 6 || sn.y > 94){ sn.a = Math.atan2(50 - sn.y, 50 - sn.x) + (Math.random() - 0.5)*1.2; sn.x = Math.max(4, Math.min(96, sn.x)); sn.y = Math.max(6, Math.min(94, sn.y)); }
        el.style.left = sn.x + '%'; el.style.top = sn.y + '%'; el.style.transform = `translate(-50%,-50%) scaleX(${Math.cos(sn.a) < 0 ? 1 : -1})`;
        trailT += dt; if(trailT > 1.4){ trailT = 0; const t = document.createElement('i'); t.className = 'snail-trail'; t.style.left = sn.x + '%'; t.style.top = (sn.y + 0.9) + '%'; canvas.appendChild(t); setTimeout(()=> t.remove(), 26000); }
        requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
    const layout = document.getElementById('conquestLayout'), art = layout ? getComputedStyle(layout).getPropertyValue('--map-art') : '';
    const m = art && art.match(/url\(["']?([^"')]+)["']?\)/);
    if(m) findCrystalPixels(m[1], info=>{
      if(!info || !info.pts.length) return;
      const tick = ()=>{ if(!alive()) return;
        const [ix, iy] = info.pts[Math.floor(Math.random()*info.pts.length)], p = mapArtPointToCanvas(layout, canvas, ix, iy, info.w, info.h);
        if(p.x > 1 && p.x < 99 && p.y > 1 && p.y < 99){ const sp = document.createElement('i'); sp.className = 'crystal-sparkle'; sp.style.left = p.x + '%'; sp.style.top = p.y + '%'; canvas.appendChild(sp); setTimeout(()=> sp.remove(), 1100); }
        setTimeout(tick, 700 + Math.random()*2200); };
      setTimeout(tick, 1200);
    });
  }
  if(dark){
    const glint = ()=>{ if(!alive()) return;
      let x, y, tries = 0; do { x = 8 + Math.random()*84; y = 12 + Math.random()*76; tries++; } while(tries < 12 && Math.hypot((x/100 - caveLamp.x)*1.6, y/100 - caveLamp.y) < 0.32);
      const e = document.createElement('span'); e.className = 'pred-eyes' + (Math.random() < 0.35 ? ' is-red' : ''); e.setAttribute('aria-hidden', 'true'); e.innerHTML = '<i></i><i></i>'; e.style.left = x + '%'; e.style.top = y + '%'; canvas.appendChild(e);
      setTimeout(()=> e.remove(), 3200);
      setTimeout(glint, 7000 + Math.random()*9000); };
    setTimeout(glint, 3500 + Math.random()*4000);
  }
}
async function moverLoop(el, spots, kind, token, cur, posStore, idx, resumed){
  const alive = ()=> token===mapMoverToken && el.isConnected;
  const track = ()=>{ if(posStore) posStore[idx] = {x: cur.x, y: cur.y}; };
  await sleep(resumed ? 200 + Math.random()*600 : Math.random()*1500);
  while(alive()){
    const idle = Math.random()<0.35 || !spots.length;
    const tgt = idle ? {x: Math.max(3, Math.min(97, cur.x + (Math.random()*16-8))), y: Math.max(5, Math.min(95, cur.y + (Math.random()*12-6)))} : spots[Math.floor(Math.random()*spots.length)];
    const dist = Math.hypot(tgt.x-cur.x, tgt.y-cur.y);
    const speed = kind==='fish' ? 5 : kind==='bird' ? 14 : kind==='bat' ? 12 : kind==='firefly' ? 3 : 7;
    const dur = Math.max(1.2, dist/speed);
    gsap.set(el, {scaleX: emojiFacing(el.textContent, tgt.x < cur.x)});
    const wob = kind==='fish' ? 4 : kind==='firefly' ? 10 : 14;
    const cv = el.parentElement, cw = (cv && cv.clientWidth) || 0, ch = (cv && cv.clientHeight) || 0, dx = (tgt.x - cur.x)/100*cw, dy = (tgt.y - cur.y)/100*ch, from = cur, prog = {p:0};
    el.style.left = from.x+'%'; el.style.top = from.y+'%';
    const leg = gsap.to(prog, {p:1, duration: dur, ease:'sine.inOut', onUpdate: ()=>{ el.style.translate = (dx*prog.p).toFixed(1)+'px '+(dy*prog.p).toFixed(1)+'px'; if(posStore) posStore[idx] = {x: from.x + (tgt.x-from.x)*prog.p, y: from.y + (tgt.y-from.y)*prog.p}; }, onComplete: ()=>{ if(!alive()) return; el.style.left = tgt.x+'%'; el.style.top = tgt.y+'%'; el.style.translate = ''; }});
    gsap.to(el, {y: -wob, duration: .28, repeat: Math.max(1, Math.round(dur/.28)), yoyo:true, ease:'sine.inOut'});
    if(kind==='firefly') gsap.to(el, {opacity:.25, duration:.6, repeat: Math.round(dur/.6), yoyo:true});
    await leg;
    if(!alive()) return;
    gsap.to(el, {y:0, opacity:1, duration:.15});
    cur = tgt; track();
    if(kind==='butterfly') gsap.to(el, {scaleY:.7, duration:.18, repeat:5, yoyo:true});
    const rest = 1200 + Math.random()*3200;
    if((kind==='butterfly' || kind==='firefly') && fxAtLeast('low')){
      await sleep(950); if(!alive()) return;
      const loopMs = Math.max(600, rest - 950), dir = Math.random() < .5 ? -1 : 1, R = kind==='firefly' ? 7 : 11, a = R*0.32, k = 5, turns = Math.max(1, loopMs/2600);
      const o = {t:0};
      gsap.to(o, {t:1, duration: loopMs/1000, ease:'none', onUpdate: ()=>{
        if(!alive()) return;
        const th = dir * o.t * turns * Math.PI*2, env = Math.sin(Math.PI*o.t), r = env*(R + a*Math.sin(k*th));
        gsap.set(el, {x: r*Math.cos(th), y: r*Math.sin(th)*0.65 - env*6, scaleX: emojiFacing(el.textContent, Math.cos(th + dir*Math.PI/2) < 0)});
      }, onComplete: ()=>{ if(alive()) gsap.set(el, {x:0, y:0}); }});
      await sleep(loopMs);
    } else await sleep(rest);
  }
}
function fmtDropPct(p){ const v = p * 100; return (v >= 10 ? Math.round(v) : Math.round(v * 100) / 100) + '%'; }
function healMapProgress(){
  try{
    const p = loadConquestProgress(); let changed = false;
    if(Array.isArray(p.completed)){ const fixed = [...new Set(p.completed.map(id=> migrateNodeIdString(String(id))))];
      if(fixed.length !== p.completed.length || fixed.some((id, i)=> id !== p.completed[i])){ p.completed = fixed; changed = true; } }
    ['ranks', 'clearedAt'].forEach(f=>{ const o = p[f]; if(!o || typeof o !== 'object') return;
      Object.keys(o).forEach(k=>{ const nk = migrateNodeIdString(k); if(nk === k) return; changed = true;
        if(o[nk] == null || (f === 'ranks' && rankAtLeast(o[k], o[nk])) || (f === 'clearedAt' && o[k] < o[nk])) o[nk] = o[k]; delete o[k]; }); });
    if(changed) saveConquestProgress(p);
    const done = new Set(p.completed || []), cleared = m=>{ const f = (m.nodes || []).filter(n=> n.kind !== 'tutorial' && !/raidboss|worldboss|megaraid/.test(n.kind || '') && !(n.chance > 0) && !n.secret && !n.ambush); return f.length > 0 && f.every(n=> done.has(m.id + ':' + n.key)); };
    let far = null; for(const m of mainConquestMaps()){ if(m.reserved || m.endless || !isMapUnlocked(m, p)) continue; if(!cleared(m)) return m; far = m; }
    return far;
  }catch(e){ return null; }
}
function rememberLastMap(mapId, nodeKey, pick){ try{ const v = JSON.stringify({map: mapId, node: nodeKey || null}); if(localStorage.getItem(LAST_MAP_KEY) === v) return; localStorage.setItem(LAST_MAP_KEY, v);
  if(pick){ clearTimeout(lastMapPushT); lastMapPushT = setTimeout(()=>{ try{ livePushProgress(false); }catch(e){} }, 2000); } }catch(e){} }
function resumeLastMap(){
  if(mapResumeTried) return false; mapResumeTried = true;
  try{
    const untouched = mapResumed ? conquestSelectedMap === mapResumed.map && conquestSelectedNodeKey === mapResumed.node : conquestSelectedMap === CONQUEST_MAPS[0].id && !conquestSelectedNodeKey;
    if(!untouched) return false;
    const last = loadLastMap(), m = last && CONQUEST_MAPS.find(x=> x.id === last.map), prog = loadConquestProgress();
    const ok = m && !(typeof dungeonHiddenFromPlayer === 'function' && dungeonHiddenFromPlayer(m)) && isMapUnlocked(m, prog);
    const to = ok ? m : healMapProgress(); if(!to) return false;
    const ni = ok && last.node ? (to.nodes || []).findIndex(n=> n.key === last.node) : -1; let nodeKey = null;
    try{ if(ni >= 0 && isNodeVisible(to, to.nodes[ni], ni, prog)) nodeKey = last.node; }catch(e){}
    conquestSelectedMap = to.id; conquestSelectedNodeKey = nodeKey; mapResumed = {map: to.id, node: nodeKey}; return true;
  }catch(e){ return false; }
}
function completeConquestNode(node, rank){
  if(node && c13NodeIsAdminTest(node.mapId)) return;
  const progress = loadConquestProgress();
  const id = conquestNodeId(node.mapId, node.nodeId);
  const cos2Was = {first: !progress.completed.includes(id), mapCleared: conquestMapCleared(node.mapId)};
  if(!progress.completed.includes(id) || (rank && !rankAtLeast(progress.ranks[id], rank))){ try{ if(!node.adminTest) pl2QueueMapMoment(node.mapId, node.nodeId, rank || progress.ranks[id] || null); }catch(e){} }
  if(!progress.completed.includes(id)) progress.completed.push(id);
  if(!progress.clearedAt) progress.clearedAt = {}; if(!progress.clearedAt[id]) progress.clearedAt[id] = Date.now();
  if(node.kind==='raidboss' && !progress.raidUnlocked.includes(id)) progress.raidUnlocked.push(id);
  if(rank && !rankAtLeast(progress.ranks[id], rank)) progress.ranks[id] = rank;
  try{ const map = CONQUEST_MAPS.find(m=> m.id===node.mapId); if(map){ progress.found = progress.found || [];
    map.nodes.filter(n=> n.chance > 0 && !progress.found.includes(conquestNodeId(map.id, n.key))).forEach(n=>{
      const rq = n.requires||[], ok = !rq.length || rq[nodeNeedsAllLinks(n) ? 'every' : 'some'](k=> progress.completed.includes(conquestNodeId(map.id, k)));
      if(ok && Math.random() < n.chance) progress.found.push(conquestNodeId(map.id, n.key)); }); } }catch(e){}
  saveConquestProgress(progress);
  steamCheckProgress();
  try{ cos2AfterClear(node, cos2Was); }catch(e){}
}
function findConquestNode(mapId, nodeKey){
  const map = CONQUEST_MAPS.find(m=>m.id===mapId); if(!map) return null;
  const node = map.nodes.find(n=>n.key===nodeKey);
  if(!node){ const pro = PRO_KEY_RE.test(nodeKey || '') ? findProFight(nodeKey) : null; return pro && pro.map.id === mapId ? pro : null; }
  return {map, node};
}
function setSkirmYou(v){ try{ localStorage.setItem(SKIRM_YOU_KEY, v || refDefaultSet()); }catch(e){} skirmDraw = null; }
function skirmRankHTML(r, of){ if(r == null) return '';
  const tip = TX('ui.ui12-deck-rank-tip', {r: skirmRankLabel(r), n: of || '?'});
  return `<span class="ui12-drank" data-rank="${r >= 5 ? '5' : r}" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}"><i aria-hidden="true"></i><b>${escapeHtml(skirmRankLabel(r))}</b></span>`; }
function adminCompleteNodes(mapId, keys, opts){
  if(!adminModeEnabled) return; try{ cardRewardsClaimed(); }catch(e){} const p = loadConquestProgress(); let n = 0;
  const firstTime = new Set(keys.filter(k=> !p.completed.includes(conquestNodeId(mapId, k))));
  keys.forEach(k=>{ const id = conquestNodeId(mapId, k); if(!p.completed.includes(id)){ p.completed.push(id); n++; } if(!p.ranks[id]) p.ranks[id] = 'S'; });
  saveConquestProgress(p); try{ maybeOpenPitching(); }catch(e){}
  let got = 0; keys.forEach(k=>{ const id = conquestNodeId(mapId, k); if(cardRewardsClaimed().has(id)) return; nodeFirstClearCardIds(mapId, k).forEach(cid=>{ try{ if(unlockCardForPlayer(cid, 'reward') !== false) got++; }catch(e){} }); markCardRewardsClaimed(id); });
  const pay = {gold:0, dust:0}; let packs = 0;
  if(opts && opts.allRewards){
    const map = CONQUEST_MAPS.find(mm=> mm.id === mapId);
    keys.forEach(k=>{ const node = map && map.nodes.find(nn=> nn.key === k); if(!node || node.kind === 'tutorial') return;
      const tier = nodeRewardTier(node, map), first = firstTime.has(k);
      if(tier){ [first ? tier.first : null, tier.repeat].forEach(t=>{ if(!t) return; pay.gold += t.gold || 0; pay.dust += t.dust || 0; }); }
      if(!first) return;
      try{ if(node.firstFactionPack){ const fid = FACTION_PACKS[node.firstFactionPack] ? node.firstFactionPack : myFactionPackId(); if(fid && (grantFactionPack(fid, 1) || []).length) packs++; } }catch(e){}
      try{ if(grantMapFreePack(mapId, k, true)) packs++; }catch(e){}
      try{ const dr = rollConquestPackDrops(node, true); got += (dr.cards || []).length; }catch(e){}
    });
    if(pay.gold > 0) grantCurrency('gold', pay.gold);
    if(pay.dust > 0) grantCurrency('dust', pay.dust);
  }
  const extra = [got ? `${got} card${got===1?'':'s'}` : '', pay.gold ? `${pay.gold} Maple Leaves` : '', pay.dust ? `${pay.dust} Dust` : '', packs ? `${packs} pack${packs===1?'':'s'}` : ''].filter(Boolean).join(', ');
  showToast(n || extra ? `✅ ${n} fight${n===1?'':'s'} marked cleared${extra ? `, won ${extra}` : ''}.` : 'Already cleared.', 'ok');
}
function placeMapPawn(canvas, map, positions, progress, visibleFlags){
  if(!canvas || !map || !positions || (conquestLayoutEdit && adminModeEnabled)) return;
  const idxOf = key=> map.nodes.findIndex(n=> n.key===key);
  const spots = loadPawnSpots();
  let target = conquestSelectedNodeKey && idxOf(conquestSelectedNodeKey) >= 0 ? conquestSelectedNodeKey : null;
  if(!target){
    const next = map.nodes.findIndex((n, i)=> visibleFlags[i] && n.kind!=='tutorial' && !progress.completed.includes(conquestNodeId(map.id, n.key)));
    target = map.nodes[next >= 0 ? next : 0] && map.nodes[next >= 0 ? next : 0].key;
    if(next < 0 && spots[map.id] != null && idxOf(spots[map.id]) >= 0) target = spots[map.id];
    if(placeMapPawn._lastMap === undefined){ const lm = loadLastMap(), at = lm && lm.map === map.id ? lm.node : spots[map.id]; if(at != null && idxOf(at) >= 0) target = at; }
  }
  const ti = idxOf(target); if(ti < 0 || !positions[ti]) return;
  rememberLastMap(map.id, target);
  const live = mapPawnNow(map.id);
  const fi = spots[map.id] != null && idxOf(spots[map.id]) >= 0 ? idxOf(spots[map.id]) : ti;
  const to = positions[ti];
  const av = (typeof loadAvatar==='function') ? loadAvatar() : {character:'otter'};
  const ch = AVATAR_CHARACTERS.find(c=> c.id===av.character) || AVATAR_CHARACTERS[0];
  const pawn = document.createElement('div'); pawn.className = 'map-pawn'; pawn.setAttribute('aria-hidden', 'true');
  pawn.innerHTML = `<span class="mp-body">${ch.emoji}</span><span class="mp-shadow"></span>`;
  let start = live ? {x:live.x, y:live.y} : positions[fi];
  pawn.style.left = start.x + '%'; pawn.style.top = start.y + '%';
  canvas.appendChild(pawn);
  spots[map.id] = target; try{ localStorage.setItem(MAP_PAWN_KEY, JSON.stringify(spots)); }catch(e){}
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!live && (map.id !== placeMapPawn._lastMap) && hasGsap() && !reduce){ mapPawnDropIn(pawn); }
  placeMapPawn._lastMap = map.id;
  if(!live && fi === ti) return;
  mapPawnStop();
  if(!hasGsap() || reduce){ pawn.style.left = to.x + '%'; pawn.style.top = to.y + '%'; mapPawnWalk = null; return; }
  const d = (a, b)=> Math.hypot(b.x - a.x, b.y - a.y);
  const polyLen = (from, pts)=>{ let s = 0, c = from; pts.forEach(p=>{ s += d(c, p); c = p; }); return s; };
  const graph = mapPawnGraph(map, positions), targetKey = map.nodes[ti].key;
  const joins = [];
  if(live && live.leg && live.leg.edgePts){ const L = live.leg, P = L.edgePts, n = P.length;
    joins.push({key: L.b, pts: P.slice(L.seg + 1), edgePts: P, seg: L.seg, a: L.a, b: L.b});
    const R = P.slice().reverse(); joins.push({key: L.a, pts: R.slice(n - 1 - L.seg), edgePts: R, seg: n - 2 - L.seg, a: L.b, b: L.a}); }
  else joins.push({key: map.nodes[fi].key, pts: []});
  let best = null;
  joins.forEach(j=>{ if(j.key == null) return; const r = mapPawnRoute(graph, positions, map, j.key, targetKey); if(!r) return; const cost = polyLen(start, j.pts) + r.len; if(!best || cost < best.cost) best = {cost, j, path: r.path}; });
  const segs = [];
  if(best){
    const j = best.j; if(j.edgePts){ for(let s = j.seg; s < j.edgePts.length - 1; s++) segs.push({from: s === j.seg ? start : j.edgePts[s], to: j.edgePts[s + 1], edgePts: j.edgePts, seg: s, a: j.a, b: j.b}); }
    for(let k = 0; k < best.path.length - 1; k++){ const u = best.path[k], v = best.path[k + 1], P = (graph[u].find(e=> e.to === v) || {}).pts; if(!P) continue;
      for(let s = 0; s < P.length - 1; s++) segs.push({from: P[s], to: P[s + 1], edgePts: P, seg: s, a: u, b: v}); }
  }
  if(segs.length && d(segs[0].from, start) > 0.05) segs.unshift({from: start, to: segs[0].from, edgePts: null});
  if(!segs.length || d(segs[segs.length - 1].to, to) > 0.5) segs.push({from: segs.length ? segs[segs.length - 1].to : start, to, edgePts: null});
  const legs = []; let t0 = performance.now();
  segs.forEach(S=>{ const dist = d(S.from, S.to); if(dist < 0.05) return; const hops = Math.max(1, Math.min(7, Math.round(dist / 6))), dur = Math.max(0.12, Math.min(1.6, 0.22 * hops)); legs.push(Object.assign(S, {t0, dur, hops})); t0 += dur*1000; });
  if(!legs.length){ pawn.style.left = to.x + '%'; pawn.style.top = to.y + '%'; mapPawnWalk = null; return; }
  mapPawnWalk = {mapId: map.id, legs};
  fxHook('mapPawnWalk', pawn, legs);
  const body = pawn.querySelector('.mp-body');
  const tl = gsap.timeline(); mapPawnTl = tl;
  legs.forEach(L=>{
    tl.add(()=> gsap.set(body, {scaleX: emojiFacing(body.textContent, L.to.x < L.from.x)}));
    tl.to(pawn, {left: L.to.x + '%', top: L.to.y + '%', duration: L.dur, ease: 'none'});
    tl.fromTo(body, {y:0}, {y:-9, duration: L.dur / L.hops / 2, ease:'power1.out', yoyo:true, repeat: L.hops*2 - 1}, '<');
    try{ for(let k = 0; k < L.hops; k++) mapPawnTimers.push(setTimeout(()=>{ try{ SoundKit.pawnStep && SoundKit.pawnStep(); }catch(e){} }, (L.t0 - performance.now()) + (L.dur / L.hops) * 1000 * (k + 1) - 40)); }catch(e){}
  });
  tl.add(()=>{ if(mapPawnWalk && mapPawnWalk.legs === legs) mapPawnWalk = null; });
}
function gdLocalPeerId(){ try{ let id = sessionStorage.getItem(GD_PEER_KEY); if(!id){ id = 'tab-' + Math.random().toString(36).slice(2, 10); sessionStorage.setItem(GD_PEER_KEY, id); } return id; }catch(e){ return 'tab-' + Math.random().toString(36).slice(2, 10); } }
function gdPlayers(id){ return CoopM ? CoopM.playersOf(id || GD.typeId || 'hollow') : 2; }
function gdPeopleHTML(opt){ opt = opt || {}; const size = opt.size || gdPlayers(); let icons = '', label;
  if(opt.fixed){ icons = Array.from({length: size}, ()=> '<i class="gd-p is-on">👤</i>').join(''); label = TX('ui.coop2-players-n', {n: size}); }
  else { const humans = opt.humans || 0, cpu = opt.cpu || 0;
    for(let i = 0; i < size; i++) icons += i < humans ? '<i class="gd-p is-on">👤</i>' : i < humans + cpu ? '<i class="gd-p is-cpu">🤖</i>' : '<i class="gd-p is-free">👤</i>';
    label = TX('ui.en5-gd-players-in', {n: humans + cpu, size}); }
  return `<span class="gd-people" role="img" aria-label="${escapeAttr(label)}" title="${escapeAttr(label)}">${icons}<small>${escapeHtml(opt.fixed ? label : `${(opt.humans || 0) + (opt.cpu || 0)} / ${size}`)}</small></span>`; }
function gdClaimPlay(uid, side, dropPoint, popts){
  const m = matchState, S = GD.s; if(!m || !m.coop || !S || m.over || m.resolving) return;
  const T = m.coop.T, me = m.players[1], hc = me.hand.find(h=> h.uid === uid), d = hc && gdDefOf(hc.defId);
  const tile = document.querySelector(`.card-tile[data-handuid="${uid}"]`);
  if(!hc) return;
  if(CoopM.unsupportedCard(d)){ denyShake(tile); battleToast(TX('ui.coop2-unsupported'), 'warn'); return; }
  const row = popts && popts.reserve ? Number(popts.reserve) : 0;
  let act;
  if(CoopM.noSlotCard(d)) act = {kind: 'play', uid};
  else { let slot = typeof side === 'number' ? side : null;
    if(slot == null){ const legal = CoopM.rowLegalSlots(T, row, m.coop.seat)  , want = side === 'left' ? -1 : side === 'right' ? 1 : 0;
      const pick = legal.filter(sl=> !want || sl === 0 || Math.sign(sl) === want).sort((a, b)=> Math.abs(a) - Math.abs(b) || a - b); slot = pick.length ? pick[0] : (legal[0] != null ? legal[0] : null); }
    if(slot == null){ denyShake(tile); return; }
    act = {kind: 'play', uid, row, slot}; }
  const r = S.claim(act);
  if(!r || !r.ok){ denyShake(tile);
    const why = r && r.why; battleToast(why === 'cost' ? TX('ui.coop2-need-lumber') : why === 'done' || why === 'pending' ? TX('ui.coop2-one-play') : why === 'taken' || why === 'cell' ? TX('ui.coop2-taken-anon') : TX('ui.coop2-refused'), 'warn'); return; }
  if(tile){ const hr = tile.getBoundingClientRect(); m.coop.origins[uid] = dropPoint ? {x: dropPoint.x, y: dropPoint.y, kind: 'hand'} : {x: hr.left + hr.width / 2, y: hr.top + hr.height / 2, kind: 'hand', fromTile: true, w: hr.width}; }
  if(m.selectedUid === uid) m.selectedUid = null;
  lastBoardSig = {1: null, 2: null}; fightSafe(renderHand, 'renderHand'); fightSafe(renderBoard, 'renderBoard'); fightSafe(updateControlsDisabled); gdRenderCoopBar();
}
function towerFloorCleared(node, progress){
  if(!node || !node.tower) return false;
  try{ return (progress || loadConquestProgress()).completed.includes(conquestNodeId('tw', node.key)); }catch(e){ return false; }
}
function grantClearedBossLeaders(){
  try{
    const pr = loadConquestProgress(), defs = getCardDefs(), done = new Set(pr.completed || []);
    Object.values(defs).forEach(d=>{ const src = d && d.source; if(!src || src.kind !== 'map' || !(d.archetypes||[]).includes('Leader')) return;
      if(done.has(conquestNodeId(src.id, src.node)) && !myUnlockedCardIds.has(d.id) && !(myCardCopies[d.id]||[]).length){ if(loadDialogueFlags()['leaderGrant:' + d.id]) return; setDialogueFlag('leaderGrant:' + d.id, true);
        unlockCardForPlayer(d.id, 'conquestReward'); if(myUnlockedCardIds.has(d.id) || (myCardCopies[d.id]||[]).length) try{ showToast(TX('toast.joins-you-for-beating-that-map', {name: d.name}), 'ok'); }catch(e){} } });
  }catch(e){}
}
function cardRewardGotIds(nid){ const a = cardRewardGotMap()[nid]; return Array.isArray(a) ? a : []; }
function teachingKeyOf(id){ const d = getCardDefs()[id] || {}; return TEACH_KEYS.find(k=> d.effects && d.effects[k] != null) || null; }
function swapTutorialDone(){ try{ return !!loadDialogueFlags()[SWAP_TUTORIAL_FLAG] || (featureUnlocked('deck') && (loadConquestProgress().completed||[]).some(id=> !/^mtut:/.test(id))); }catch(e){ return false; } }
function mapTitleHold(){ const shown = !!document.querySelector('.fxg-title-stage'); if(shown && mapTitleDue) mapTitleDue = 'shown'; else if(!shown && mapTitleDue === 'shown') mapTitleDue = false;
  const on = Date.now() < mapTitleHoldUntil || shown || !!document.querySelector('.map-gate.is-opening')   || (mapTitleDue === true && Date.now() < mapTitleHoldUntil + 2500);
  if(!on){ mapTitleHoldSince = 0; mapTitleDue = false; return false; } if(!mapTitleHoldSince) mapTitleHoldSince = Date.now(); if(Date.now() - mapTitleHoldSince > 9000){ mapTitleHoldUntil = 0; mapTitleDue = false; return false; } return true; }
function pl1SwappedOut(){ try{ return new Set(JSON.parse(localStorage.getItem(PL1_SWAPPED_OUT_KEY) || '[]')); }catch(e){ return new Set(); } }
function openSweepMenu(anchor, map, node, energyCost, body, how){
  document.getElementById('sweepMenu')?.remove();
  const dgKeys = isDailyDungeonMap(map) ? dungeonTicketsLeft() : null;
  const most = Math.max(0, Math.min(20, Math.floor(currentEnergy() / energyCost), dgKeys != null ? dgKeys : Infinity)), idle = idleSweepTarget(), idleHere = idle && idle.mapId === map.id && idle.nodeKey === node.key;
  const opts = [...new Set([1, 3, 5, 10, most].filter(n=> n >= 1 && n <= most))].sort((a, b)=> a - b);
  const m = document.createElement('div'); m.id = 'sweepMenu'; m.className = 'sweep-menu'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'Auto-sweep');
  m.innerHTML = `<div class="sm-q">🧹 Auto-sweep how many times?</div><div class="sm-opts">${opts.length ? opts.map(n=> `<button type="button" class="btn small ${n === most ? 'primary' : ''}" data-sweepn="${n}">${n === most && n > 1 ? `All ${n}` : n + '×'}</button>`).join('') : dgKeys === 0 ? `<span class="panel-sub sm-nokeys">🗝️ ${escapeHtml(dungeonNoKeysText())}</span>` : `<span class="panel-sub">Needs ${energyCost}⚡ a run.</span>`}</div>
    <div class="sm-foot">${energyCost}⚡ a run${dgKeys != null ? ` · <span>${escapeHtml(TX('ui.sweep-key-a-run', {n: dgKeys}))}</span>` : ''  }${autoTier('idleSweep') && !(how && how.noIdle) ? ` · <label class="cnp-idle"><input type="checkbox" id="smIdle" ${idleHere ? 'checked' : ''}> Keep auto-sweeping here</label>` : ''}</div>`;
  document.body.appendChild(m);
  const r = anchor.getBoundingClientRect(); m.style.left = Math.max(8, Math.min(innerWidth - m.offsetWidth - 8, r.left + r.width/2 - m.offsetWidth/2)) + 'px'; m.style.top = (r.bottom + 8) + 'px';
  const close = ()=>{ m.remove(); document.removeEventListener('pointerdown', away, true); };
  const away = e=>{ if(!m.contains(e.target) && e.target !== anchor) close(); };
  setTimeout(()=> document.addEventListener('pointerdown', away, true), 0);
  m.querySelectorAll('[data-sweepn]').forEach(b=> b.onclick = ()=>{ const n = +b.dataset.sweepn; close(); anchor.disabled = true; anchor.textContent = 'Auto-sweeping…';
    setTimeout(()=>{ const r2 = runSweep(map.id, node.key, n); if(how && how.after) how.after(); else renderConquestSubTab(body); if(r2) showSweepResults(r2, map.id, node.key); }, 30); });
  const ib = m.querySelector('#smIdle'); if(ib) ib.onchange = ()=>{ setIdleSweepTarget(ib.checked ? map.id : null, node.key); showToast(ib.checked ? TX('toast.keep-auto-sweeping-here-spare-energy') : TX('toast.stopped-auto-sweeping-here'), 'ok'); };
}
function mapBossNode(map){
  if(map.endless || map.tower || map.sub || map.id === 'mtut') return null;
  const fb = map.nodes.filter(n=> baseKind(n.kind || '') === 'finalboss'), bs = map.nodes.filter(n=> baseKind(n.kind || '') === 'boss');
  return fb[fb.length - 1] || bs[bs.length - 1] || null;
}
function mapUsesSheet(map, node){ return !!node && !adminModeEnabled && conquestDetailsKey !== node.key && !node.pro && !node.virtual && node.kind !== 'tutorial' && !map.endless && !map.tower && !isDailyDungeonMap(map) && !node.skirm && !c13NodeIsAdminTest(map.id); }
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
function loadRaidLocalRestarts(){ try{ return JSON.parse(localStorage.getItem(RAID_RESTARTS_KEY) || '[]') || []; }catch(e){ return []; } }
function myRaidInstance(def, cycle){ const n = raidInstanceMap()[def.id + ':' + cycle] | 0; return n > 1 ? n : 1; }
function currentRaidAttempts(def, cycle, inst){
  inst = inst || myRaidInstance(def, cycle);
  const live = (liveRaidParts[def.id+':'+cycle] || {}).rows || [];
  return live.concat(raidOwnAttempts(def, cycle).filter(a=> !a.pushed)).filter(a=> (a.instance || 1) === inst);
}
function raidRewardCardInfo(id, from){
  const d = getCardDefs()[id]; if(!d) return null;
  const r = rarityDef(d.rarity || 'common') || {}, name = d.name || id, rarity = r.label || d.rarity || '', fromLabel = raidRewardFromLabel(from);
  return {d, name, rarity, color: r.color || '', fromLabel, aria: [name, rarity, fromLabel].filter(Boolean).join(' · '), tip: TX('results.rw3-card-open')};
}
function raidDropFrom(m, id){ try{ return m && m.raidDef && raidCardIds(m.raidDef).includes(id) ? 'raid' : 'pack'; }catch(e){ return 'pack'; } }
function openTrenchSetup(def, partId){
  const st = currentRaidStateFor(def);
  const f = RaidM.fightFor(def, st, partId);
  const cfg = TrenchM.trenchConfig(def, f.part, st.stage);
  cfg.wallHp = brambleHp(guildScaledBramble(cfg.wallHp, 0));
  if(cfg.castleHp) cfg.castleHp = brambleHp(cfg.castleHp);
  const seed = (Math.floor(Math.random()*0xFFFFFFFF))>>>0;
  let allies = trenchAllies(def, [], seed);
  let overlay = document.getElementById('trenchOverlay');
  if(!overlay){ overlay = document.createElement('div'); overlay.id = 'trenchOverlay'; overlay.className = 'modal-overlay'; document.body.appendChild(overlay); }
  const close = ()=>{ overlay.hidden = true; overlay.innerHTML = ''; };
  const cost = def.cost || {};
  const rules = [];
  cfg.attacks.forEach(a=> rules.push(trenchAttackText(a)));
  if(cfg.entities.length) rules.push(`${cfg.entities.map(e=> escapeHtml(e.name)).join(' / ')} guard it${cfg.shieldWhileEntities ? ' — its bramble can’t be hit until they fall' : ''}`);
  if(cfg.rules.waitDelta) rules.push(`Your units enter with +${cfg.rules.waitDelta} Wait`);
  if(cfg.rules.illusory) rules.push(`Its units dodge ${Math.round(cfg.rules.illusory*100)}% of attacks`);
  if(cfg.strip) rules.push('EXPOSED: it has lost every ability');
  const alliesHTML = ()=> `Fighting alongside: ${allies.map(a=> `<b>${escapeHtml(a.name)}</b> <span class="ts-lvl">deck Lv ${a.level}${a.real ? '' : ' · default deck'}</span>`).join(' and ')}`;
  overlay.innerHTML = `<div class="modal trench-setup" role="dialog" aria-label="Choose your trench">
    <div class="modal-head-row"><h2>${escapeHtml(f.part.icon||'')} ${escapeHtml(f.part.name)} — the trenches</h2><button class="modal-close-btn" id="tsClose" aria-label="Close">✕</button></div>
    <p class="panel-sub">You play your row; two raiders' decks hold the others. Boss hits land on the front row first and roll through gaps. ${cfg.rounds} turns · wall ${cfg.wallHp} HP.</p>
    <ul class="ts-rules">${rules.map(r=> `<li>${r}</li>`).join('')}${guildRaidBonusText() ? `<li class="gsk-raid">🌳 ${escapeHtml(guildRaidBonusText())}</li>` : ''  }</ul>
    <div class="ts-rows">${[0,1,2].map(i=> `<button type="button" class="ts-row" data-row="${i}">
      <span class="ts-row-name">${TrenchM.ROW_NAMES[i]}</span>
      <span class="ts-row-hint">${i===0 ? 'Takes the hits' : i===1 ? 'Hit through front gaps' : 'Safest'}</span>
      <span class="ts-row-cta">Take the ${TrenchM.ROW_NAMES[i].toLowerCase()}</span></button>`).join('')}</div>
    <p class="ts-allies" id="tsAllies">${alliesHTML()}</p>
    <p class="r2-rules">Costs ${RaidM.attemptCost(def, partId, st.stage).tickets}🎫 + ${RaidM.attemptCost(def, partId, st.stage).energy}⚡.</p>
  </div>`;
  overlay.hidden = false;
  liveFetchRaidAllies(def, st.cycle).then(rows=>{ if(!rows.length) return; allies = trenchAllies(def, rows, seed); const el = document.getElementById('tsAllies'); if(el) el.innerHTML = alliesHTML(); });
  overlay.querySelector('#tsClose').onclick = close;
  overlay.onclick = ev=>{ if(ev.target===overlay) close(); };
  overlay.querySelectorAll('[data-row]').forEach(b=> b.onclick = ()=>{
    if(!deckSizeOkOrWarn()) return;
    if(!payRaidAttempt(def, partId, st)) return;
    bumpQuestCounter('raidsJoined', 1);
    const myRow = +b.dataset.row;
    const me = {name: (myProfile && myProfile.name) || 'You', deck: Object.assign({}, myDeckCounts), mine:true};
    const order = [allies[0], allies[1]]; order.splice(myRow, 0, me);
    const T = TrenchM.createTrench({makeSimEngine, defs: getCardDefs(), seed, rows: order.map(o=> ({deck:o.deck, name:o.name, mine:!!o.mine})), cfg, bossName: f.part.name, myRow}).start();
    openTrenchMatch(def, partId, f.part, cfg, T, order, myRow, st.cycle);
  });
}
function raidLeaderCapCheck(def, leaderId){
  const cap = raidLeaderCapOf(def), d = leaderId ? getCardDefs()[leaderId] : null, cost = leaderCostPoints(d);
  if(!cap || !d || cost <= cap) return {ok:true, cap, cost};
  return {ok:false, cap, cost, text: TX('ui.raid-leader-too-costly', {cost, cap})};
}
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
function raidPartBR(def, partId, st){
  if(!def || !def.trench || typeof TrenchM === 'undefined' || !TrenchM || !RaidM) return null;
  const f = RaidM.fightFor(def, st, partId, raidStageOpts()); if(!f || f.locked || f.defeated) return null;
  const key = [def.id, partId, st.cycle, f.stage || '', RaidM.bossHpBonus ? RaidM.bossHpBonus(def, st).bonus : 0, JSON.stringify(def.tuning || {})].join('|');
  if(raidBRCache.has(key)) return raidBRCache.get(key);
  let out = null;
  try{ const b = buildRaidFullFight(def, partId, f, st, {rng: seededRng(1), rand: seededRng(7), recordEvents:false, allies: [], myDeck: {}});
    const ds = (def.allyDecks || []).filter(d=> d.deck && Object.keys(d.deck).every(id=> getCardDefs()[id]));
    const ally = ds.length ? ds.reduce((t, d, i)=>{ const a = raidAllyOf({name: d.name, deck: d.deck}, i % 2); a.leaderId = raidAllyLeaderOf(a); return t + raidAllyBR(a); }, 0) / ds.length : 0;
    out = {boss: raidBossBR(def, f, b), allyAvg: Math.round(ally)}; }catch(e){ out = null; }
  if(raidBRCache.size > 40) raidBRCache.clear(); raidBRCache.set(key, out); return out;
}
function raidStaggerMs(){ return Math.max(18, Math.round((raidLowFx() ? RAID_COLUMN_STAGGER_LOW_MS : RAID_COLUMN_STAGGER_MS) / raidSpeedOf())); }
function raidStrikeEv(ev){
  if(!ev) return false;
  if(ev.type === 'fieldTick') return ev.field === 'volleyHit' || ev.field === 'volleyCastle';
  if(ev.type !== 'hit' && ev.type !== 'hitHQ' && ev.type !== 'evaded') return false;
  return ev.attUid != null && !ev.ranged && !ev.sweep && !ev._cleave && ev.forkSwing == null && !ev.quake && !ev.pounce && !ev._bolt && !ev.source;
}
function raidSmackKind(round, a){ const n = Math.floor((round|0) / Math.max(1, (a && a.every)|0 || 1)); return n % 2 === 1 ? 'column' : 'row'; }
function raidScrollToHand(m){
  if(!m || m._handScrolled) return; m._handScrolled = true;
  let userMoved = false; const evs = ['wheel', 'touchstart', 'keydown', 'mousedown'], onUser = ()=>{ userMoved = true; };
  const done = ()=> evs.forEach(t=> window.removeEventListener(t, onUser, true));
  evs.forEach(t=> window.addEventListener(t, onUser, {capture:true, passive:true}));
  const y0 = window.scrollY;
  setTimeout(()=>{
    const hand = document.getElementById('handStrip') || document.querySelector('.hand-area');
    if(!hand || matchState !== m || userMoved || Math.abs(window.scrollY - y0) > 4){ done(); return; }
    let sc = hand.parentElement; while(sc && sc !== document.body && !(sc.scrollHeight > sc.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
    const page = !sc || sc === document.body, el = page ? (document.scrollingElement || document.documentElement) : sc;
    const view = page ? {top:0, bottom: window.innerHeight} : sc.getBoundingClientRect(), r = hand.getBoundingClientRect();
    const need = r.bottom + 12 - view.bottom; if(need <= 1){ done(); return; }
    const from = el.scrollTop, to = Math.min(el.scrollHeight - el.clientHeight, from + Math.min(need, Math.max(0, r.top - view.top - 8)));
    if(to <= from + 1){ done(); return; }
    m._handScrollTo = to;
    if(reducedMotion()){ el.scrollTop = to; done(); return; }
    const t0 = performance.now(), D = 600, ease = t=> t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2;
    const step = now=>{ if(userMoved || matchState !== m){ done(); return; } const k = Math.min(1, (now - t0) / D); el.scrollTop = from + (to - from) * ease(k); if(k < 1) requestAnimationFrame(step); else done(); };
    requestAnimationFrame(step);
  }, 260);
}
function raidRankEmblemHTML(rank, won, size){
  if(!rank) return '';
  const tip = won ? TX('results.raid-rank-won-tip') : TX('results.raid-rank-tip'), big = ['S', 'SS', 'SSS'].includes(rank);
  const curls = [0, 45, 90, 135, 180, 225, 270, 315].map(a=> `<path transform="rotate(${a} 60 60)" d="M60 3 C67 7 68 15 62 19 C58 21 55 17 58 14"/>`).join('');
  return `${size === 'md' ? '' : '<div class="re-row">'}<span class="raid-emblem rank-${escapeAttr(rank)} re-${size === 'md' ? 'md' : 'lg'}${won ? ' is-won' : ''}${big ? ' is-high' : ''}" role="img" title="${escapeAttr(tip)}" aria-label="${escapeAttr(TX('results.raid-rank', {rank}))}">
    <i class="re-glow" aria-hidden="true"></i>${big ? '<i class="re-shock" aria-hidden="true"></i>' : ''}
    <svg class="re-ring" viewBox="0 0 120 120" aria-hidden="true"><circle class="re-ring-outer" cx="60" cy="60" r="50"/><circle class="re-ring-inner" cx="60" cy="60" r="43"/><circle class="re-ring-dots" cx="60" cy="60" r="46.5"/><g class="re-curls">${curls}</g></svg>
    <span class="rank-hex re-hex rank-${escapeAttr(rank)}" aria-hidden="true"><i></i><b>${escapeHtml(rank)}</b></span>
    ${won ? '<i class="re-crest" aria-hidden="true">✦</i>' : ''}
  </span>${size === 'md' ? '' : '</div>'}`;
}
function raidDamageCalcHTML(m){
  if(!m || m.raidBrambleDealt == null) return '';
  const n = Number(m.raidDamageDealt) || 0, fmt = v=> Math.round(Number(v) || 0).toLocaleString(raidLocale());
  let t, cap = '';
  if(m.raidOverwhelmed) t = TX('results.nv-raid-calc-win', {n: fmt(n)});
  else {
    const mult = m.raidRankMult || 1, raw = Math.round(Math.round(m.raidBrambleDealt * m.raidPerHp) * mult);
    t = mult !== 1 ? TX('results.nv-raid-calc-rank', {dealt: fmt(m.raidBrambleDealt), per: fmt(m.raidPerHp), mult: String(mult), rank: m.raidRank, n: fmt(n)})
      : TX('results.nv-raid-calc', {dealt: fmt(m.raidBrambleDealt), per: fmt(m.raidPerHp), n: fmt(n)});
    if(raw > n) cap = TX('results.nv-raid-capped', {cap: fmt(n)});
  }
  return `<span class="nv-raid-calc" title="${escapeAttr(TX('results.nv-raid-calc-tip'))}">${escapeHtml(t)}${cap ? ` <small class="nv-raid-cap">${escapeHtml(cap)}</small>` : ''}</span>`;
}
function renderRaidSubTab(body){
  try{ if(loadDialogueFlags()['raidgate_note']) setDialogueFlag('raidgate_note', false); }catch(e){}
  const wrapEl = document.getElementById('appWrap');
  if(wrapEl) wrapEl.classList.remove('wide-map');
  body.innerHTML = `
    ${(RaidM && activeRaidDef()) ? (raidView === 'raid' ? raidPanelHTML() : raidHubHTML()) : offlineRaidPanelHTML()  }
    ${ONLINE_RAID_VISIBLE ? `<details class="online-raid-details"><summary>🌐 Online Raid (needs sign-in)</summary><div id="onlineRaidBody"></div></details>` : ''}
    <section class="rh-later"><h3>${escapeHtml(TX('ui.uiswarm1-raid-later'))}</h3>
      <ul>${RAID_PREVIEWS.map(p=> `<li title="${escapeAttr(p.blurb)}"><i aria-hidden="true">${p.icon}</i><span>${p.name}</span></li>`).join('')}</ul>
    </section>`; 
  const onlineBody = document.getElementById('onlineRaidBody');
  if(onlineBody) renderOnlineRaidPanel(onlineBody);
  const orBtn = document.getElementById('offlineRaidFightBtn');
  if(orBtn) orBtn.addEventListener('click', startOfflineRaidMatch);
  if(raidView === 'raid') wireRaidPanel(); else wireRaidHub(body);
}
function loadFactionChoice(){ try{ return localStorage.getItem('bramblewood_arena_faction') || null; }catch(e){ return null; } }
function saveTutorialStage(n){ try{ localStorage.setItem('bramblewood_arena_tutorial_stage', String(n)); }catch(e){} }
function showFactionScreen(){
  if(loadFactionChoice() && matchState && matchState.mode === 'tutorial') return;
  const el = document.getElementById('factionScreen');
  if(!el){ beginTutorialStage(1); return; }
  el.hidden = false;
  if(factionCountdownTimer){ clearInterval(factionCountdownTimer); clearTimeout(factionCountdownTimer); factionCountdownTimer = null; }
  const rb = document.getElementById('factionRandomBtn');
  if(rb){ rb.hidden = true; factionCountdownTimer = setTimeout(()=>{ rb.hidden = false; rb.classList.add('fs-appear'); factionCountdownTimer = null; }, 15000); }
  if(rb) rb.onclick = ()=>{ const pick = Math.random() < 0.5 ? 'otters' : 'hummingbirds'; try{ SoundKit.unlock && SoundKit.unlock(); }catch(e){} showToast(pick === 'otters' ? TX('toast.the-river-chose-the-otters') : TX('toast.the-river-chose-the-hummingbirds'), 'ok'); setTimeout(()=> resolveFactionChoice(pick), 350); };
  const lore = document.getElementById('factionLore');
  const setLore = key=>{ if(!lore) return; const L = FACTION_LORE[key]; lore.innerHTML = L ? `<b>${escapeHtml(L.name)}</b>${escapeHtml(L.play)}<details class="faction-story"><summary>${escapeHtml(TX('ui.uxf-story'))}</summary>${escapeHtml(L.lore)}</details>` : escapeHtml(TX('ui.uxf-side-hint')); };
  [['factionOtterBtn','otters'],['factionHummingbirdBtn','hummingbirds'],['factionRandomBtn','random']].forEach(([id, key])=>{ const b0 = document.getElementById(id); if(!b0) return;
    b0.addEventListener('mouseenter', ()=> setLore(key)); b0.addEventListener('focus', ()=> setLore(key)); });
  const otterBtn = document.getElementById('factionOtterBtn'); if(otterBtn) otterBtn.onclick = ()=> resolveFactionChoice('otters');
  const hbBtn = document.getElementById('factionHummingbirdBtn'); if(hbBtn) hbBtn.onclick = ()=> resolveFactionChoice('hummingbirds');
  setLore(null);
  wireFactionShowcase(el);
}
function loadTutorialProgress(){ try{ const p = JSON.parse(localStorage.getItem(TUTORIAL_PROGRESS_KEY)||'null'); if(p && typeof p==='object') return p; }catch(e){} return {level: loadTutorialDone() ? 4 : 0}; }
function applyCloudTutorialCfg(r){
  if(r.deleted || !r.data || !r.data.cfg) tutorialCfg = Object.assign({}, TUTORIAL_CFG_DEFAULT);
  else tutorialCfg = Object.assign({}, TUTORIAL_CFG_DEFAULT, r.data.cfg);
  saveTutorialCfg();
}
function tutorialHighlightId(st, pick){
  const cfg = tutorialCfg || {}, set = st >= 2 ? cfg.highlight2 : cfg.highlight1;
  if(set) return set;
  if(st >= 2) return 'wandering-traveller';
  const defs = getCardDefs(), mine = Object.keys(tutorialDecksFor(1, pick || 'both').mine).filter(id=> defs[id]);
  return mine.sort((a, b)=> ((defs[b].attack||0)*1.5 + (defs[b].health||0)) - ((defs[a].attack||0)*1.5 + (defs[a].health||0)))[0] || null;
}
function ssFlyTile(t, br, vars){
  const r = t.getBoundingClientRect();
  const fly = t.cloneNode(true); fly.classList.add('ss-fly'); fly.setAttribute('aria-hidden', 'true');
  Object.assign(fly.style, {position:'fixed', left:r.left+'px', top:r.top+'px', width:r.width+'px', height:r.height+'px', margin:'0', zIndex:'10050', pointerEvents:'none'});
  document.body.appendChild(fly);
  gsap.set(t, {opacity:0});
  const done = vars.onComplete;
  gsap.to(fly, Object.assign({}, vars, {x: br.left + br.width/2 - (r.left + r.width/2), y: br.top + br.height/2 - (r.top + r.height/2),
    onComplete:()=>{ fly.remove(); done && done(); }}));
}
function tutorialMarkLevel0(id, c){
  if(typeof tutorialCopyKeepsLevel === 'function' && tutorialCopyKeepsLevel(id)) return;
  const d = copyBaseDef(id); if(!d || !c) return;
  c.level = 0; c.tut = 1; if(cardBaseLevel(d) > 0) c.hatch = 1;
}
function isFactionPoolDef(d){ const s = d && cardSourceOf(d); return !!(s && s.kind === 'pack' && (parseInt(s.tier, 10) || 1) === 11); }
function factionCopyLevel0(id){
  try{ if(!FACTION_COPY_LEVEL0 || !copyModelOn()) return; const d = copyBaseDef(id); if(!isFactionLevel0Def(d)) return;
    const a = myCardCopies[id] || [], c = a[a.length - 1]; if(!c) return;
    if(a.slice(0, -1).some(x=> x && copyLevel(id, x) > 0) || (myCardLevels[id] | 0) > cardBaseLevel(d)) return;
    c.level = 0; c.lv0 = 1; if(cardBaseLevel(d) > 0) c.hatch = 1;
    tutorialHatchlingIfAllZero(id); saveCardCopies(); }catch(e){}
}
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
function takeFightTicket(mode, nodeKey){
  try{ if(typeof cheat2FightStart === 'function') cheat2FightStart(typeof myDeckCounts !== 'undefined' ? myDeckCounts : null); }catch(e){}
  const key = mode + '|' + (nodeKey||''); const t = fightTickets[key];
  if(!t || t.pending || !t.id) return null;
  delete fightTickets[key];
  forcedNextSeed = t.seed;
  return t.id;
}
function dungeonWaveVfx(m){
  const d = m.dungeon; if(!d) return;
  try{ battleToast(`🗝️ ${_t('A new bramble rises')}: ${d.wave + 1}/${d.waves.length}${d.lastCarry ? ` (+${d.lastCarry} ${_t('Health carried over')})` : ''}`, 'ok', 'wave'); }catch(e){}
  try{ SoundKit.bossRumble && SoundKit.bossRumble(); }catch(e){}
  const castle = document.querySelector('[data-hq="B"]'); if(castle){ castle.classList.remove('castle-pop'); void castle.offsetWidth; castle.classList.add('castle-pop'); }
  (d.justSpawned||[]).forEach((uid, i)=>{ const el = boardCardEl(uid); if(!el || typeof gsap === 'undefined' || reducedMotion()) return;
    gsap.fromTo(el, {y: -260, opacity: 0, rotation: (i % 2 ? 6 : -6)}, {y: 0, opacity: 1, rotation: 0, duration: .9, delay: .15 + i*.18, ease: 'power3.out', clearProps: 'transform,opacity'}); });
  d.justSpawned = null;
}
function roadMapOfFight(node){
  if(!node) return null; let map = null; try{ map = mapOfNode(node); }catch(e){} if(!map) return null;
  const k = baseKind(node.kind || 'skirmish'); if(k === 'tutorial' || (k === 'raidboss' && node.kind !== 'worldboss')) return null;
  let no = fightMapNumber(node); if(!Number.isFinite(no)) return null;
  if(node.kind === 'boss' || node.kind === 'finalboss' || node.kind === 'worldboss') no += ROAD_LEVEL_CURVE.bossMaps;
  if(map.endless && !map.tower && node.floor > 1) no += (node.floor - 1) * ENDLESS_FLOOR_CURVE.floorMaps;
  return no;
}
function bosslvl1LevelOf(e){ let l = 0; while(l < 10 && e >= bosslvl1StepDust(l)){ e -= bosslvl1StepDust(l); l++; } return l >= 10 ? 10 : Math.round((l + e / bosslvl1StepDust(l)) * 100) / 100; }
function expeditionFoeNode(run){
  const R = BramblewoodRogue, p = run.pending, f = p && p.foe; if(!f) return null;
  if(f.ghost != null){ const [lo, hi] = R.EX.ACT_MAPS[run.act - 1], m = mainConquestMaps()[lo + Math.floor((hi - lo + 1) * (Math.max(1, run.row) - 1) / 3)]; if(!m) return null;
    const node = {key: 'rival', kind: 'skirmish', name: TX('ui.ex-rival'), deck: BramblewoodGhosts.generateGhostDeck(referenceBaseDefs(), f.ghost, p.seed >>> 0), enemyLevel: R.armyLevel(run)};
    NODE_MAP_HINT.set(node, m.id); return {mapId: m.id, node}; }
  const find = g=>{ const m = g && CONQUEST_MAPS.find(x=> x.id === g.id), node = m && (m.nodes || []).find(n=> n.key === g.node); return node ? {mapId: m.id, node} : null; };
  return find(f) || find(R.foeFor({road: R.roadFrom(mainConquestMaps(), ()=> [])}, run, p.kind, run.row, run.lane));
}
function rv2Update(ov){
  ov.querySelectorAll('.pk1-mc-sec.has-rv1').forEach(sec=>{
    let x = 0, y = 0, xu = 0, yu = 0, un = 0;
    sec.querySelectorAll('.rv1-tile').forEach(t=>{ if(t.dataset.rvKind === 'added' || t.dataset.rvKind === 'egg' || t.dataset.rvBaby === '1') return;
      const want = t.dataset.rvKind === 'chosen' ? !t.classList.contains('is-flipped') : t.classList.contains('is-flipped'); if(!want) return;
      const c = t.dataset.rvCarried === '1'; if(c) y++; else x++; if(t.dataset.rvUnlikely === '1'){ un++; return; } if(c) yu++; else xu++; });
    const tg = sec.dataset.rvN ? {n: +sec.dataset.rvN, m: +sec.dataset.rvM} : null, txt = rv2CountText(x, y, tg) + (un ? ' · ' + TX('ui.ui13-count-wo-unlikely', {counts: rv2CountText(xu, yu, tg)}) : '');
    ov.querySelectorAll(`[data-rv2-count="${sec.dataset.rvI}"] .rv2-ct`).forEach(el=>{ el.textContent = txt; });
  });
}
function ui32SkillText(m){ const ks = Object.keys(m); if(!ks.length) return TX('ui.ui32-no-skills'); return ks.map(k=>{ const p = skillDefOf(k); return (p && p.label ? p.label : k) + (m[k] > 1 ? ' ' + m[k] : ''); }).join(', '); }
function ui28SugPillHTML(tip, isNew){ const t = isNew ? TX('ui.fp1-sug-new-tip') + ' · ' + tip : tip;
  return ` <i class="ui28-sug${isNew ? ' is-sug-new' : ''}" title="${escapeAttr(t)}" aria-label="${escapeAttr(t)}">${escapeHtml(TX(isNew ? 'ui.fp1-sug-new' : 'ui.ui28-suggested'))}</i>`; }
function skaud1RetireDef(d){ const L = eng35Lib(); return L && L.retireDef && d ? L.retireDef(d) : d; }
function mapui2Range(mapId){
  try{ const n = mapNumberOf(mapId); if(n == null || n < 0) return null; const lv = [referencePlayerLevel(n)], e = EARLY_ENEMY_LEVEL[n];
    if(e) lv.push(...e); else if(n >= ROAD_LEVEL_CURVE.enemySchedule.firstMap) lv.push(roadEnemyScheduleLevel(n, 0), roadEnemyScheduleLevel(n, 1));
    return {lo: Math.floor(Math.min(...lv)), hi: Math.min(MAPUI2_TOP, Math.ceil(Math.max(...lv)))};
  }catch(e){ return null; }
}
function mapskDecorate(html, cls, pills){ return html.replace('class="ui19-sk', 'class="ui19-sk ' + cls).replace(/<\/span><\/li>$/, (pills || '') + '</span></li>'); }
function ui34CountersOf(key){
  const T = (typeof SKILL_COUNTER_TABLE !== 'undefined' && SKILL_COUNTER_TABLE) || {}, out = [], c = (T.counters || {})[key], st = (T.applies || {})[key];
  if(c) (c.counters || []).forEach(x=> out.push({skill: x.skill, why: x.why, unc: !!x.uncertain}));
  if(st){ const sc = (T.statuses || {})[st]; if(sc) (sc.counters || []).forEach(x=> out.push({skill: x.skill, why: x.why, unc: !!x.uncertain}));
    out.push({skill: 'status:' + st, why: TX('ui.ui34-resist-why', {name: TX('ui.eng36-st-' + st)}), unc: false}); }
  return out;
}
function ui22McMaps(mapId){ const top = mpTopOf(mapId); return mpIsSub(mapId) ? [mpMapById(mapId)] : [mpMapById(top)].concat(mpSubsOf(top)); }
function applyCloudReward3(r){
  const localAt = rw3State.localAt || 0, cloudAt = Date.parse(r.updated_at || '') || 0;
  if(localAt && localAt > cloudAt){ setTimeout(()=>{ if(cloudCardAdmin) rw3Publish(); }, 4000); return; }
  const d = (!r.deleted && r.data) || {}, o = x=> (x && typeof x === 'object' && !Array.isArray(x)) ? x : {}, lists = x=>{ const out = {}; Object.entries(o(x)).forEach(([k, l])=>{ if(Array.isArray(l)) out[k] = l.filter(i=> typeof i === 'string' && i); }); return out; };
  rw3State = {r: lists(d.r), f: lists(d.f), node: o(d.node), n: o(d.n), localAt: 0};
  try{ localStorage.setItem(RW3_KEY, JSON.stringify(rw3State)); }catch(e){} rw3Refresh();
}
function rw3FreeRows(defs){ const fi = rw3FightIndex(); return rw3FreeIds(defs).map(id=> ({id, src: rw3FreeSource(id, defs[id], fi)})); }
function mc3Flag(top, id){ return ui37FlagOf(top, id) || (mapNumberOf(top) === 0 && mc3TutSet().has(id) ? 'yes' : ''); }
function mc3Go(v){ if(v === 'T') mc3OpenTutorial(); else pk1OpenMapCards(v); }
function mc3OpenTutorial(){
  const ov = document.getElementById('pk1MapCardsOverlay'); if(!ov || !adminModeEnabled) return;
  const defs = getCardDefs(), decks = mc3DeckCards(), ids = mc3TutList().filter(id=> defs[id] && !defs[id].token && !defs[id].test);
  ids.sort((a, b)=> roadRarityStep(defs[a].rarity) - roadRarityStep(defs[b].rarity) || String(defs[a].name).localeCompare(String(defs[b].name)));
  ui38Css(); ui47Css(); ui37Live = null; mapui2Show = null; ov._ui32Skills = null; ov.oncontextmenu = null;
  const tile = id=> `<div class="ui37-tile ui39-tile" data-ui37-id="${escapeAttr(id)}">${ui39PlainTileHTML(id, defs, '')}<span class="ui37-pills">${[...(decks.get(id) || [])].filter(l=> l.startsWith('T-')).map(l=> `<b class="ui37-from">${l}</b>`).join('')}</span></div>`;
  ov.innerHTML = `<div class="modal pk1-mc-modal" data-ui39="1" role="dialog" aria-modal="true" aria-labelledby="pk1McTitle"><div class="modal-head-row"><h2 id="pk1McTitle">${escapeHtml(TX('ui.pk1-map-cards-title', {name: 'T · ' + TX('tutorial.tutorial')}))}</h2><button type="button" class="modal-close-btn" id="pk1McClose" aria-label="Close">✕</button></div>`
    + `<div class="ui37-head">${mc3MapSelectHTML('T')}</div><p class="mc3-line">${escapeHtml(TX('ui.mc3-tut-line'))}</p><section class="pk1-mc-sec ui39-list"><div class="vis4-mc-row rv1-row ui37-row">${ids.map(tile).join('')}</div></section></div>`;
  ov.hidden = false;
  const close = ()=>{ ov.hidden = true; ov.innerHTML = ''; };
  ov.onchange = e=>{ if(e.target.matches('[data-mc3-map]')) mc3Go(e.target.value); };
  ov.onclick = e=>{ if(e.target === ov || e.target.closest('#pk1McClose')) return close(); const c = e.target.closest('.rv1-tile .vis4-mc-card'); if(c){ e.stopPropagation(); ui13EditFromGallery(ov, c.closest('.rv1-tile')); } };
  try{ wireRewardZoom(ov); }catch(e){}
}
function ui39PlainTileHTML(id, defs, why, x){
  const dd = defs[id], pt = dd ? basicPackTierOf(dd) : 0; x = x || {};
  const pack = pt && !(!adminModeEnabled && isCardHiddenForPlayer(dd)) ? `<b class="rv2-pill is-pack" title="${escapeAttr(packTierName(pt) || TX('ui.rw5-where-pack-later'))}">📦 ${escapeHtml(TX('ui.pk1-in-pack', {n: pt}))}</b>` : '';
  return `<span class="rv1-tile is-ui39${x.cls ? ' ' + x.cls : ''}" data-rv-id="${escapeAttr(id)}" data-rv-sec="ui39" data-rv-kind="ui39"${x.attrs || ''}${x.title ? ` title="${escapeAttr(x.title)}"` : ''}>${x.mark || ''}${vis4MapCardTilesHTML([id], defs, {packs: true, large: true, power: true, why})}<span class="rv2-pills">${ui13IsBaby(id, defs) ? `<b class="rv2-pill is-baby" title="${escapeAttr(TX('ui.ui13-tip-baby'))}">${escapeHtml(TX('ui.ui13-tag-baby'))}</b>` : ''}${ux8IsStarter(id, defs) ? `<b class="rv2-pill is-starter" title="${escapeAttr(TX('ui.ux8-tip-starter'))}">${escapeHtml(TX('ui.ux8-tag-starter'))}</b>` : ''}${pack}${rw3PillHTML(id, dd)}${x.pills || ''}</span></span>`;
}
function ar1Save(){ try{ localStorage.setItem(AR1_KEY, JSON.stringify(ar1Local)); }catch(e){} }
function ar1Publish(mapId){
  clearTimeout(ar1Timers[mapId]);
  ar1Timers[mapId] = setTimeout(async ()=>{ try{ if(typeof cloudCardAdmin !== 'undefined' && cloudCardAdmin) await cloudWriteCardOverride('__cfg:card-wants:' + mapId, {data: {kind: 'card-wants', mapId, mapNo: mapNumberOf(mapId), wants: ar1WantsOf(mapId)}, deleted: false, deleted_snapshot: null}); }catch(e){} }, 500);
}
function ui44ProsSubs(){ return (typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : []).filter(m=> ui44IsSub(m.id)); }
function ui29Ok(defs){ return id=>{ const d = defs[id]; return !!d && !d.token && !d.test && !d.derivedFrom && !/@(lv|p)\d/.test(id) && (adminModeEnabled || !isEasterEgg(d)); }; }
function ui29LiveIndex(){
  const defs = getCardDefs(), out = {};
  ui29Lists().forEach(x=>{ if(x.adv || !(x.kind === 'shop' || x.kind === 'unsold') || !(x.pool >= 1 && x.pool <= 10)) return; ui29ListCards(x, defs).forEach(id=>{ if(!out[id]) out[id] = x.plan; }); });
  return out;
}
function packfac1Outside(defs){
  const ok = ui29Ok(defs), out = [];
  Object.keys(defs).forEach(id=>{ if(!ok(id)) return; const s = cardSourceOf(defs[id]); if(s.kind === 'pack' && Number(s.tier) === 11) return; out.push(id); });
  return out;
}
function ui29Draw(ov, key, keepPicker){
  const L = ui29Lists(), l = L.find(x=> x.key === key) || L[0]; if(!l) return;
  ov.dataset.ui29Cur = l.key;
  const nav = ov.querySelector('#ui29Nav'), main = ov.querySelector('#ui29Main'); if(!nav || !main) return;
  nav.innerHTML = ui29NavHTML(l.key);
  const keep = main.scrollTop; main.innerHTML = ui29MainHTML(l); if(keepPicker) main.scrollTop = keep;
  if(!keepPicker) ov.querySelectorAll('.ff9-picker').forEach(e=> e.remove());
  const ad = main.querySelector('#ui29Add'); if(ad) ad.onclick = ()=> ui29OpenPicker(ov, l);
  try{ wireRewardZoom(main); }catch(e){}
  try{ const on = nav.querySelector('.is-on'); if(on && on.scrollIntoView && nav.scrollWidth > nav.clientWidth) on.scrollIntoView({block: 'nearest', inline: 'center'}); }catch(e){}
}
function flairLairNodeHTML(){ return '<span class="fl1-node-ring" aria-hidden="true"></span><span class="fl1-node-crown" aria-hidden="true">👑<i>🔥</i></span>'; }
function decoLoad(){ try{ return Object.assign(decoDefaults(), JSON.parse(localStorage.getItem(DECO_KEY)||'{}')); }catch(e){ return decoDefaults(); } }
function decoGradient(st){
  const pal = DECO_PALETTES[st.palette]; if(!pal || !pal.stops) return '';
  const n = pal.stops.length - 1; return `repeating-linear-gradient(${st.angle}deg, ${pal.stops.map((c, i)=> `${c} ${Math.round(i*36/n)}%`).join(', ')})`;
}
function sandboxResolveRound(){
  const m = matchState; if(!m || m.mode!=='sandbox' || m.resolving || m.over) return;
  resolveRound();
}
function testKitSavePrefs(){
  if(!testKit) return;
  try{ localStorage.setItem(TESTKIT_PREFS_KEY, JSON.stringify({sel:testKit.sel, attack:testKit.attack, health:testKit.health, dmgType:testKit.dmgType, skills:testKit.skills, extraEffects:testKit.extraEffects, triggers:testKit.triggers, others:testKit.others, speed:testKit.speed})); }catch(e){}
}
function testKitSkillDefs(){ return Registry.skills().filter(sd=> TESTKIT_SKILL_KINDS.has(sd.kind) && !sd.retired); }
function testKitStatusHTML(){
  const m = matchState;
  const pending = testKit.pendingReset ? `<div class="tk-pending">↻ Applying after this round…</div>` : '';
  const tally = Object.keys(testKit.counts).map(k=>`${escapeHtml(k)} ×${testKit.counts[k]}`).join(' · ');
  const subj = getCardDefs()[testKit.sel];
  return `<div class="tk-status-main"><b>Field #${testKit.fieldNo}</b> · ${subj?escapeHtml(subj.name):''} <span class="tk-subject-key">(gold ring)</span></div>
    <div class="tk-status-sub">Round ${testKit.round}${testKit.stall?` · idle ${testKit.stall}/${TESTKIT_STALL_ROUNDS}`:''}${testKit.running?'':' · ⏸ paused'}</div>
    ${testKit.lastReason?`<div class="tk-status-sub">Last reset: ${escapeHtml(testKit.lastReason)}</div>`:''}
    ${tally?`<div class="tk-status-sub">${tally}</div>`:''}${pending}`;
}
function testKitRerenderPanel(focusId){
  const old = document.getElementById('testKitPanel'); if(!old) return;
  const saved = captureScrolls(old);
  const sel = focusId && document.getElementById(focusId); const caret = sel && sel.selectionStart;
  const tmp = document.createElement('div'); tmp.innerHTML = testKitPanelHTML();
  old.replaceWith(tmp.firstElementChild);
  wireTestKitPanel();
  const panel = document.getElementById('testKitPanel'); restoreScrolls(panel, saved);
  if(focusId){ const f = document.getElementById(focusId); if(f){ f.focus({preventScroll:true}); try{ if(caret!=null) f.setSelectionRange(caret, caret); }catch(e){} } }
}
function testKitTourHTML(){
  const all = testKitSkillDefs(), i = testKit.tour, cur = i >= 0 && all[i];
  return `<div class="tk-tour"><span class="tk-tour-label">One at a time</span><button type="button" class="btn small" id="tkTourPrev" aria-label="Previous skill">◀</button><span class="tk-tour-name">${cur ? `${i+1}/${all.length} · ${escapeHtml(cur.label)}` : `${all.length} skills`}</span><button type="button" class="btn small" id="tkTourNext" aria-label="Next skill">▶</button></div>`;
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
function packsetOpen(){ return ensureGroup("admin").then(()=> packsetOpen.apply(this, arguments)); }
function ui17NeedsSql(err){ const t = String((err && (err.code + ' ' + err.message)) || err || ''); return /PGRST202|42883|does not exist|not find the function|schema cache/i.test(t); }
async function ui17LoadOverview(client){
  const now = Date.now(), since = ui17OverviewSince(now), d = {at: now, net: Object.assign({}, ui17Net())};
  d.build = (typeof BUILD_ID !== 'undefined' && !String(BUILD_ID).startsWith('__')) ? BUILD_ID : 'dev';
  try{ d.presence = (typeof Social !== 'undefined' && Social.presence && Social.online) ? Social.online.size : null; }catch(e){ d.presence = null; }
  const site = (async ()=>{ const t0 = performance.now();
    try{ const r = await fetch('version.json?t=' + now, {cache: 'no-store'}); d.site = r.ok ? Math.round(performance.now() - t0) : -1;
      const id = r.headers && r.headers.get('x-vercel-id'); if(id) d.edge = String(id).split('::')[0];
      if(r.ok){ try{ const j = await r.json(); d.liveBuild = j && j.build; }catch(e){} } }catch(e){ d.site = -1; } })();
  if(!client){ await site; return d; }
  const count = async (key, table, col, gte)=>{ try{ let q = client.from(table).select('id', {count: 'exact', head: true}); if(col) q = q.gte(col, gte);
    const r = await q; d[key] = r.error ? 'err' : (r.count ?? 0); }catch(e){ d[key] = 'err'; } };
  const ping = (async ()=>{ const t0 = performance.now(); try{ const r = await client.from('profiles').select('id').limit(1); d.ping = r.error ? -1 : Math.round(performance.now() - t0); }catch(e){ d.ping = -1; } })();
  const server = (async ()=>{ try{ const r = await client.rpc('admin_overview'); d.server = r.error ? (ui17NeedsSql(r.error) ? 'sql' : 'err') : ((Array.isArray(r.data) ? r.data[0] : r.data) || {}); }catch(e){ d.server = 'err'; } })();
  await Promise.all([site, ping, server,
    count('online', 'profiles', 'last_seen_at', since.online), count('hour', 'profiles', 'last_seen_at', since.hour),
    count('day', 'profiles', 'last_seen_at', since.day), count('week', 'profiles', 'last_seen_at', since.week),
    count('total', 'profiles'), count('today', 'profiles', 'created_at', since.today),
    count('raids', 'raid_week_attempts', 'fought_at', since.hour)]);
  d.net = Object.assign({}, ui17Net());
  return d;
}
function renderAdmin(){ return ensureGroup("admin").then(()=> renderAdmin.apply(this, arguments)); }
async function loadRaidBosses(){
  if(!sbClient) { setTimeout(()=>{ if(sbClient) loadRaidBosses(); }, 1500); return; }
  try{
    const { data, error } = await sbClient.from('raid_bosses').select('*').eq('active', true).order('strength', {ascending:true});
    if(error) throw error;
    cloudRaidBosses = data || []; cloudRaidBossesError = false;
  }catch(e){ cloudRaidBosses = []; cloudRaidBossesError = true; }
  if(document.getElementById('playSubBody') && playSubTab==='raid' && !matchState) renderRaidSubTab(document.getElementById('playSubBody'));
}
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
function ownedForDeck(id){
  const d = getCardDefs()[id]; if(!d) return false; if(id === HERO_ID || id === 'wandering-traveller') return true;
  if((myDeckCounts||{})[id] > 0) return true;
  return (myCardCopies[id]||[]).length > 0 || !!(myUnlockedCardIds && myUnlockedCardIds.has(id));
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
function neDeckUsed(id){ return (myDeckCounts[id] | 0) + (id && id === myLeaderId ? 1 : 0); }
function neDeckFull(id, defs){
  defs = defs || getCardDefs(); const d = defs[id]; if(!d || id === HERO_ID) return false;
  if(id === myLeaderId) return true;
  const owned = ownedCopiesOf(id); if(owned !== Infinity && (myDeckCounts[id] | 0) >= owned) return true;
  try{ if(editionCapReached(myDeckCounts, id, defs)) return true; }catch(e){}
  try{ if(deckRankBlockFor(myDeckCounts, id, defs, deckLeaderIds())) return true; }catch(e){}
  return false;
}
function neDeckPoolStackHTML(id, defs){
  const d = defs[id], owned = ownedCopiesOf(id), used = neDeckUsed(id), left = owned === Infinity ? Infinity : Math.max(0, owned - used), full = neDeckFull(id, defs);
  const fan = neFanCopies(id).length > 1 || neFanSkins(id).length > 0;
  const tile = cardTileHTML(d, {magnetic:true, size:'full'  , extraClass: owned ? p3TileCls(id, 'tile') : ''  });
  const st = stackHTML(tile, owned === Infinity ? 3 : owned, owned === Infinity ? '' : `${left}/${owned}`, (full ? 'is-spent ne-full' : '') + (fan ? ' ne-fan-host' : ''), deckLimitChipHTML(id, used));
  return fan ? st.replace('<div class="pool-stack', `<div data-ne-fan="${escapeAttr(id)}" class="pool-stack`) : st;
}
function neShiftHintHTML(){ return `<button type="button" class="btn small ghost ne-shift-hint ${neShowLimits ? 'is-on' : ''}" id="neShiftHint" aria-pressed="${neShowLimits}" title="${escapeAttr(TX('ui.ne-shift-tip'))}">${REL2_TOUCH ? escapeHtml(TX('ui.editor-show-limits')) : '<kbd>⇧</kbd> ' + escapeHtml(TX('ui.ne-shift-hint'))}</button>`; }
function arenaRuleCardsHTML(rs){
  const rows = arenaAllRows(rs); if(!rows.length) return '<p class="panel-sub">Classic rules today.</p>';
  return rows.map((row, i)=> `<figure class="ar2-rule">${envCardHTML(row, i, row.art || fieldArtKeyOfRow(row, (rs && rs.rules) || {}))}<figcaption><b>${row.icon} ${escapeHtml(row.name)}</b><span>${keywordizeHTML(escapeHtml(row.text))}</span></figcaption></figure>`).join('');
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
async function waitForBoardEntrances(max){
  const t0 = performance.now();
  await sleep(60);
  while(performance.now() - t0 < (max||1400)){
    const busy = !!document.querySelector('.hand-flight-proxy') || [...document.querySelectorAll('#rowEnemy .board-card, #rowMine .board-card')].some(el=> el.classList.contains('is-entering') || el.classList.contains('landing-impact') || (hasGsap() && el.style.position==='absolute' && gsap.isTweening(el)) || (hasGsap() && el.querySelector('.card-tile') && gsap.isTweening(el.querySelector('.card-tile'))));
    if(!busy) return;
    await sleep(50);
  }
}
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
function ribShieldStackHTML(hq){
  const L = ribLayersOf(hq), f = ribLayerFractions(L, Math.max(0, (hq && hq.shield) || 0)); if(!L.length) return '';
  return `<span class="bf-sh-stack" aria-hidden="true">${L.map((n, k)=>{ const col = ARMOUR_LAYER_COLOURS[Math.min(ARMOUR_LAYER_COLOURS.length - 1, k)];
    return `<span class="bf-sh bf-sh-${k + 1}" data-k="${k}" style="width:${(f[k] * 100).toFixed(2)}%; --sh-a:${col[0]}; --sh-b:${col[1]}; --sh-alpha:${RIB_SH_ALPHA[k % RIB_SH_ALPHA.length]}"></span>`; }).join('')}</span>`;
}
function hpRibbonHTML(m, side, label){
  const pid = side==='A' ? 1 : 2; const hq = m.players[pid].hq;
  const hp = Math.max(0, hq.hp), pct = hq.maxHp>0 ? Math.max(0, Math.min(100, hp/hq.maxHp*100)) : 0;
  return `<div class="bf-hp bf-hp-${side==='A'?'mine':'enemy'} ${pct<=30?'is-low':''}" data-hpribbon="${side}" role="img" aria-label="${escapeAttr((label||'Bramble')+': '+hp+' of '+hq.maxHp+' health' + (hq.shield > 0 ? ' · ' + TX('ui.ui3-rib-shield', {n: hq.shield}) : ''))}">
    <span class="bf-hp-label">🏰 ${escapeHtml(label||'Bramble')}</span>
    <span class="bf-hp-track"><span class="bf-hp-fill" style="width:${pct.toFixed(1)}%"${pl2RibbonFromAttr(m, side, pct)}></span>${ribShieldStackHTML(hq)}</span>
    <span class="bf-hp-num">${hp}<small>/${hq.maxHp}</small></span>${side === 'B' && m.over && m.mode !== 'sandbox' ? finalTurnPillHTML(m) : side === 'B' && m.raidRoundCap && !m.over ? raidClockPillHTML(m) : ''}</div>`;
}
function ribEaseMs(points){ const d = Math.abs(Number(points) || 0); const ms = d >= 10 ? 700 : d >= 5 ? 400 : 250; return (typeof fxLevel === 'function' && fxLevel() === 'low') ? Math.round(ms * 0.6) : ms; }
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
function autoplayBtnInner(on){ return on ? '⏸<span class="trc-lbl"> Auto-play on</span>' : '🤖<span class="trc-lbl"> Auto-play</span>'; }
function nearestSlotTarget(rowEl, clientX){
  let best = null, bestD = Infinity;
  rowEl.querySelectorAll('.slot-target').forEach(el=>{
    const r = el.getBoundingClientRect(); const d = Math.abs((r.left + r.width/2) - clientX);
    if(d < bestD){ bestD = d; best = el; }
  });
  return best;
}
function boardDropWhy(m, d, onBoard, foeHalf){
  if(onBoard && eqIsHazardDef(d)) return TX('toast.eq-hz-no');
  return onBoard && foeHalf && m.engine.isParasiteDef && m.engine.isParasiteDef(d) ? TX('toast.eq2-para-no') : null;
}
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
function syncTurnPlayedDim(m){
  try{ const el = document.querySelector('.bottom-play-row'); if(!el) return;
    const pid = m && m.players ? viewerHandPid(m) : null, me = pid != null && !m.over ? m.players[pid] : null;
    const want = !!(me && ((me.playedThisTurn && !bloom2TinyLeft(m, me))   || m.resolving || m._committing));
    if(el.classList.contains('is-turn-played') !== want){ void el.offsetWidth; el.classList.toggle('is-turn-played', want); } }catch(e){}
}
function scheduleBfDividerFit(){ if(_bfDivRaf) return; _bfDivRaf = requestAnimationFrame(()=>{ _bfDivRaf = 0; try{ fitBfDivider(); }catch(e){} }); }
function mb2IsPhone(){ try{ return !!(window.matchMedia && matchMedia('(max-width:560px)').matches); }catch(e){ return false; } }
function rt1RiteMarkup(conds, o){ o = o || {}; const n = conds.length, pts = rt1Corners(n), T = 1000 + 250 * (n - 1), f = v=> v.toFixed(1);
  const shape = n >= 3 ? `<polygon points="${pts.map(p=> f(p[0]) + ',' + f(p[1])).join(' ')}"/>` : n === 2 ? `<line x1="${f(pts[0][0])}" y1="${f(pts[0][1])}" x2="${f(pts[1][0])}" y2="${f(pts[1][1])}"/>` : '';
  const candles = conds.map((q, i)=>{ const le = (o.litEl || [])[i]; return `<i class="rt1-candle${q.met ? ' is-lit' : ''}${q.met && le != null ? ' rt1-catch' : ''}" data-k="${q.k}" style="left:${f(pts[i][0])}%; top:${f(pts[i][1])}%; --i:${i}${q.met && le != null ? `; --rt1-lit-el:${-Math.round(le)}ms` : ''}">${EN20_CANDLE_SVG}<b class="rt1-flame"></b></i>`; }).join('');
  return `<div class="rt1-rite${o.enterEl != null ? ' rt1-enter' : ''}" data-sig="${conds.map(q=> q.met ? 1 : 0).join('')}" style="--rt1-n:${n}; --rt1-t:${T}ms; --rt1-el:${-Math.round(o.enterEl || 0)}ms" aria-hidden="true"><i class="rt1-veil"></i><svg class="rt1-shape" viewBox="0 0 100 100" preserveAspectRatio="none">${shape}</svg>${candles}</div>`; }
function liveEngineCardByUid(uid){ const m = matchState; if(!m || !m.players) return null; for(const pid of [1,2]){ const pl = m.players[pid]; if(!pl || !pl.row) continue; const c = [...pl.row.left, ...pl.row.center, ...pl.row.right].find(x=> x && x.uid === uid); if(c) return c; } return null; }
function ui11ShieldSet(chip, n){ chip.dataset.shield = String(n); const b = chip.querySelector('.shield-n'); if(b) b.textContent = String(n); chip.classList.toggle('is-one', n === 1); chip.title = chip.title.replace(/\d+/, String(n)); }
function ui30TickOn(){ try{ if(typeof reducedMotion === 'function' && reducedMotion()) return false; return !(typeof fxLevel === 'function' && fxLevel() === 'none'); }catch(e){ return true; } }
function evoHandCard(m, uid){ const pl = m && m.players[viewerHandPid(m)]; return pl && uid != null ? (pl.hand.find(x=> x.uid === uid) || null) : null; }
function evoStackHTML(c, defs){
  const st = c && c.evoStack; if(!st || !st.length) return '';
  const nm = id=> (defs[id] || {}).name || id, names = st.map(nm).concat([nm(c.defId)]);
  const tip = TX('ui.evo-stack', {n: names.length, cards: names.join(' → ')});
  return `<span class="evo-stack" aria-hidden="true">${'<i></i>'.repeat(Math.min(3, st.length))}</span><span class="evo-stack-badge" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">×${names.length}</span>`;
}
function pl1HandPreviewSoon(){ if(pl1HandPreviewSoon._t) return; pl1HandPreviewSoon._t = setTimeout(()=>{ pl1HandPreviewSoon._t = null;
  try{ const m = matchState; if(!m || m.over) return; const me = m.players[viewerHandPid(m)], strip = document.getElementById('handStrip'); if(!me || !strip) return;
    const defs = getCardDefs();
    strip.querySelectorAll('[data-handuid].has-sim').forEach(el=>{ const hc = me.hand.find(h=> h.uid === Number(el.getAttribute('data-handuid'))); const d = hc && defs[hc.defId]; if(!d) return;
      [['.atk', Math.max(0, (d.attack|0) - (hc.consterned|0))], ['.hp', Math.max(1, (d.health|0) - (hc.consterned|0))]].forEach(([sel, v])=>{ const sp = el.querySelector('.stats ' + sel), n = sp && sp.querySelector('.sim-stat'); if(n){ n.replaceWith(document.createTextNode(String(v))); sp.removeAttribute('title'); } });
      el.classList.remove('has-sim'); });
    applyHandPreviewStats(m, me, strip); }catch(e){} }, 0); }
function saveDangerState(st){ try{ localStorage.setItem(DANGER_STATE_KEY, JSON.stringify(st)); }catch(e){} }
function dangerLevel(){ return dangerState().step; }
function maybeDangerWarn(defId){
  if(dangerFrom() === 'off') return; const defs = getCardDefs(); const d = defs[defId]; if(!d || d.token) return;
  const base = d.derivedFrom || defId; if(beatenCards().has(base)) return;
  const m = matchState, node = m && m.conquestNode ? ((findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node || null) : null;
  const named = !!(node && (node.dangerCards||[]).includes(base));
  const st = dangerState(), step = rarityStep(d.rarity);
  if(!named){ if(step < 0 || step < st.step) return; if(step === st.step){ st.used += 1; if(st.used >= dangerQuota(st.step)){ st.step = Math.min(DANGER_LADDER.length - 1, st.step + 1); st.used = 0; } saveDangerState(st); } }
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  const rl = (RARITY_DEFS.find(r=> r.key === d.rarity) || {}).label || d.rarity;
  vis5DangerPlate(bf, d.name, rl);
}
function autoSNodes(){ try{ return new Set(JSON.parse(localStorage.getItem(AUTO_S_KEY) || '[]')); }catch(e){ return new Set(); } }
function autoplayAllowed(m){
  if(m && m.mode === 'raidOffline' && m.raidFull && m.raidDef && !m.testKit) return !!(adminModeEnabled || raidAutoOpen(m.raidDef));
  if(m && m.mode === 'pvp' && !m.testKit) return !!(adminModeEnabled || mapsPassed() >= FIX3_PVP_AUTO_MAP);
  if(m && m.mode === 'coop' && m.coop) return true;
  if(m && m.mode === 'rogue' && m.rogue && m.rogue.v4) return true;
  if(!m || m.mode !== 'conquest' || !m.conquestNode || m.testKit) return false;
  if(adminModeEnabled) return true;
  return nodeBestRankS(m.conquestNode.mapId, m.conquestNode.nodeId) && autoTier('auto');
}
function autoplayLeaderOn(m, me){
  if(!m || !me || !m.leaderDefId || m.leaderUid != null || m.caged || me.reserveLeaders) return null;
  return dealPlayerLeader(me, m.leaderDefId, getCardDefs()) ? m.leaderDefId : null;
}
function dbgLoad(){ try{ const a = JSON.parse(localStorage.getItem(DBGJ_KEY) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } }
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
function ui31FrostSync(el, now){
  const was = el.classList.contains('is-frozen') && !el.classList.contains('frost-thaw');
  if(now === was) return;
  const quiet = ui27Away() || (typeof fxLevel === 'function' && fxLevel() === 'none');
  clearTimeout(el._ui31FrostT); el.classList.remove('frost-in', 'frost-thaw', 'frost-refresh');
  if(now){ el.classList.add('is-frozen'); if(!quiet){ void el.offsetWidth; el.classList.add('frost-in'); el._ui31FrostT = setTimeout(()=> el.classList.remove('frost-in'), 950); } return; }
  if(quiet){ el.classList.remove('is-frozen'); return; }
  void el.offsetWidth; el.classList.add('frost-thaw');
  el._ui31FrostT = setTimeout(()=>{ el.classList.remove('frost-thaw', 'is-frozen'); }, 950);
}
function isFireDef(d){ return !!(d && !isMagicDef(d) && (d.dmgType === 'heat' || d.dmgType === 'fire')); }
function eng21InspNumFx(uid, kind){
  try{ if(typeof fxAtLeast === 'function' && !fxAtLeast('low')) return; const el = boardCardEl(uid), a = el && el.querySelector('.stats .atk'); if(!a) return;
    if(!document.getElementById('eng21InspCss')){ const st = document.createElement('style'); st.id = 'eng21InspCss'; st.textContent = ENG21_INSP_CSS; (document.head || document.documentElement).appendChild(st); }
    const cls = reducedMotion() ? 'eng21-insp-still' : kind === 'spend' ? 'eng21-insp-spend' : 'eng21-insp-gain';
    a.classList.remove('eng21-insp-gain', 'eng21-insp-spend', 'eng21-insp-still'); void a.offsetWidth; a.classList.add(cls);
    setTimeout(()=>{ try{ a.classList.remove(cls); }catch(e){} }, cls === 'eng21-insp-still' ? 700 : 800);
  }catch(e){}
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
function fxShown(e){ try{ Object.defineProperty(e, 'offsetParent', {value: document.body, configurable: true}); }catch(err){} return e; }
function biomePuff(el){
  let glyphs = null;
  try{ const m = matchState, mid = m && m.conquestNode && m.conquestNode.mapId; const k = mid && typeof ShaderM !== 'undefined' && ShaderM.MAP_KIND ? ShaderM.MAP_KIND[mid] : null; if(k != null) glyphs = BIOME_PUFF[k]; }catch(e){}
  if(!glyphs && matchState && fieldEffectOf(matchState)==='frozen') glyphs = BIOME_PUFF[5];
  leafPuff(el, glyphs);
}
function vis5LeaderSlam(def, enemy, host){
  try{
    const bf = host || document.querySelector('.battlefield'); if(!bf) return;
    document.querySelectorAll('.leader-callout, .vis5-lead').forEach(x=> x.remove());
    const q = bf.getBoundingClientRect(), full = fxAtLeast('med') && !reducedMotion(), none = !fxAtLeast('low');
    const w = document.createElement('div'); w.className = 'vis5-lead' + (enemy ? ' is-enemy' : ' is-mine') + (full ? '' : ' is-calm') + (none ? ' is-bare' : ''); w.setAttribute('aria-hidden', 'true');
    w.style.left = q.left + 'px'; w.style.width = q.width + 'px'; w.style.top = (enemy ? q.top + q.height * 0.27 : q.bottom - q.height * 0.27) + 'px'; w.style.setProperty('--lead-ms', LEADER_CALLOUT_MS + 'ms');
    w.innerHTML = `<i class="vis5-lead-shock"></i>`;
    const b = document.createElement('div'); b.className = 'enemy-leader-banner leader-callout sr-only' + (enemy ? '' : ' is-mine'); b.setAttribute('role', 'status'); b.setAttribute('aria-hidden', 'false');
    b.textContent = `👑 ${def.name || (enemy ? 'Their leader' : 'Your leader')} joins the fight!`; b.style.animationDuration = LEADER_CALLOUT_MS + 'ms'; w.appendChild(b); document.body.appendChild(w); setTimeout(()=> w.remove(), LEADER_CALLOUT_MS);
    if(full) setTimeout(()=>{ try{ battlefieldShake(enemy ? 0.4 : 0.32); }catch(e){} }, Math.round(LEADER_CALLOUT_MS * 0.17));
  }catch(e){}
}
function pixelShatterVfx(el, ms){
  if(!fxAtLeast('med')) return false;
  if(!el || !hasGsap() || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return false;
  const t = el.querySelector('.card-tile'); if(!t) return false;
  const r = t.getBoundingClientRect(); if(!r.width) return false;
  const COLS = 4, ROWS = 5, w = r.width/COLS, h = r.height/ROWS;
  const img = t.querySelector('.ico img'), cs = getComputedStyle(t);
  const ca = (cs.getPropertyValue('--rarity-a') || '#8a7a5a').trim(), cb = (cs.getPropertyValue('--rarity-b') || '#4a3f2c').trim();
  const frag = document.createDocumentFragment(), bits = [];
  for(let row = 0; row < ROWS; row++) for(let col = 0; col < COLS; col++){
    const bit = document.createElement('div'); bit.className = 'shatter-bit'; bit.setAttribute('aria-hidden','true');
    const bg = img && img.src ? `url("${img.src}") ${(-col*w).toFixed(1)}px ${(-row*h).toFixed(1)}px / ${r.width.toFixed(1)}px ${r.height.toFixed(1)}px no-repeat, ${ca}`
      : `linear-gradient(160deg, ${ca}, ${cb}) ${(-col*w).toFixed(1)}px ${(-row*h).toFixed(1)}px / ${r.width.toFixed(1)}px ${r.height.toFixed(1)}px`;
    bit.style.cssText = `left:${r.left + col*w}px; top:${r.top + row*h}px; width:${Math.ceil(w)}px; height:${Math.ceil(h)}px; background:${bg};`;
    frag.appendChild(bit); bits.push([bit, row, col]);
  }
  document.body.appendChild(frag);
  for(const [bit, row, col] of bits){
    const dx = (col - (COLS-1)/2) * (18 + Math.random()*26), dy = (row - (ROWS-1)/2) * (10 + Math.random()*16) + 30;
    gsap.to(bit, {x:dx, y:dy, rotation:(Math.random()*2 - 1)*60, scale:.5, opacity:0, duration:(ms/1000)*(0.7 + Math.random()*0.4), delay:Math.random()*0.08, ease:'power2.out', onComplete:()=> bit.remove()});
  }
  gsap.set(el, {opacity:0});
  return true;
}
function captureBoardCardRects(){
  const out = new Map();
  document.querySelectorAll('#rowMine .board-card[data-uid], #rowEnemy .board-card[data-uid]').forEach(el=>{
    if(el.matches('.falling, .burning, .bleeding, .is-entering')) return;
    const r = el.getBoundingClientRect(); if(r.width > 4) out.set(String(el.getAttribute('data-uid')), {left:r.left, top:r.top, width:r.width, height:r.height});
  });
  out.at = performance.now();
  return out;
}
function ui14TurnGlow(){
  const bf = document.getElementById('battlefieldEl'), row = document.getElementById('rowMine'); if(!bf || !row || !fxAtLeast('low')) return;
  bf.querySelectorAll(':scope > .ui14-turn-glow').forEach(e=> e.remove());
  const b = bf.getBoundingClientRect(), r = row.getBoundingClientRect(); if(!b.height) return;
  const top = Math.max(0, Math.min(b.height * 0.75, r.top - b.top));
  const g = document.createElement('div'); g.className = 'ui14-turn-glow'; g.setAttribute('aria-hidden', 'true'); g.style.top = Math.round(top) + 'px';
  bf.prepend(g); setTimeout(()=> g.remove(), 1900);
}
function fieldOverlayHTML(id){
  if(!id || id==='frozen' || !fxAtLeast('low')) return '';
  if(id==='fog') return `<div class="field-fx field-fog" aria-hidden="true"><span></span><span></span><span></span></div>`;
  if(id==='heatwave') return `<div class="field-fx field-heat" aria-hidden="true"><b>${fxAtLeast('high') ? '<i></i><i></i>' : '<i></i>'}</b></div>`;
  if(id==='moon') return `<div class="field-fx field-moon" aria-hidden="true"><span class="fm-moon">🌕</span></div>`;
  return '';
}
function skyStepApply(sky, cls, elapsed){
  const d = SKY_STEP_MS + 'ms steps(24)';
  sky.style.transition = `background-color ${d}, box-shadow ${d}`; sky.style.transitionDelay = elapsed > 0 ? `-${Math.round(elapsed)}ms` : '0ms';
  sky.className = cls;
  setTimeout(()=>{ if(sky.className === cls){ sky.style.transition = ''; sky.style.transitionDelay = ''; } if(skyStepEase && skyStepEase.to === cls && performance.now() - skyStepEase.t0 >= SKY_STEP_MS) skyStepEase = null; }, Math.max(0, SKY_STEP_MS - (elapsed||0)) + 120);
}
function phaseTipLines(phase, m){
  if(phase === 'night') return [skillHiddenNow('nocturnal') ? 'Night falls over the field.' : 'Nocturnal units get stronger at night.'];
  if(phase === 'twilight') return [skillHiddenNow('nocturnal') || skillHiddenNow('diurnal') ? 'Neither day nor night.' : 'Nocturnal and Diurnal units are both strong.'];
  if(phase === 'dawn') return ['Both sides draw a card.'];
  return [skillHiddenNow('diurnal') ? 'The sun is up.' : 'Diurnal units get stronger in the Day.'];
}
function syncWindBadges(){
  try{ const bf = document.getElementById('battlefieldEl'); if(!bf) return; const defs = getCardDefs();
    bf.querySelectorAll('.board-card[data-uid][data-defid]').forEach(el=>{ const e0 = (defs[el.dataset.defid] || {}).effects || {}; if(!e0.flying) return;
      const u = el.dataset.uid, e = quickLiveFx(e0, currentCardByUidSafe(/^\d+$/.test(u) ? +u : u));
      const wing = el.querySelector('.badges .ab-wing'); if(!wing) return;
      const pid = el.closest('#rowMine, [data-respid="1"]') ? 1 : el.closest('#rowEnemy, [data-respid="2"]') ? 2 : null, lw = liveWindState(pid);
      const slot = wing.closest('.abadge, .bc-item'); if(!slot) return;
      const nx = slot.nextElementSibling; if(nx && nx.classList.contains('abadge') && nx.querySelector(':scope > .ab-quick')) nx.remove();
      const pips = flyerWindPips(e, lw);
      if(slot.classList.contains('bc-item')){ slot.innerHTML = pips.join(''); return; }
      slot.innerHTML = pips[0] || '';
      if(pips[1]) slot.insertAdjacentHTML('afterend', `<span class="abadge">${pips[1]}</span>`); });
  }catch(err){}
}
function liveTideState(e){
  const s = liveTideState0(e); if(!s) return s;
  try{ if(tideEvadeLive(matchState) && !/Evasive/.test(s.bonus || '')) return Object.assign({}, s, {bonus: (s.bonus ? s.bonus + ', ' : '') + 'Evasive vs non-Tide (test)'}); }catch(err){}
  return s;
}
function frostLevelOf(m){
  try{ const node = m && m.conquestNode && findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId).node; const w = Number(node && node.rules && node.rules.frostWait) || 1; return Math.max(1, Math.min(3, w)); }catch(e){ return 1; }
}
function animateOverdraw(ev){
  const mine = ev.side==='A';
  const from = document.getElementById(mine ? 'deckWidgetBottom' : 'deckWidgetTop');
  if(!from) return;
  const to = mine ? document.getElementById('dropDiscard') : null;
  const fr = from.getBoundingClientRect();
  if(mine && matchState && to){ ui16PitchToGrave(matchState, null, {defId: ev.defId, gains: [{amount: ev.lumber||1, glyph: PITCH_RESOURCE_META.lumber.glyph, pillId: PITCH_RESOURCE_META.lumber.pillId}], at: {x: fr.left + fr.width/2, y: fr.top + fr.height/2}}); return; }
  const card = document.createElement('div');
  card.className = 'overdraw-fly ' + cardBackClass(ev.defId, mine ? 1 : 2);
  card.innerHTML = '<span>🌰</span>';
  Object.assign(card.style, {left:(fr.left + fr.width/2 - 28)+'px', top:(fr.top + fr.height/2 - 38)+'px'});
  document.body.appendChild(card);
  let dx, dy;
  if(to){ const tr = to.getBoundingClientRect(); dx = (tr.left + tr.width/2) - (fr.left + fr.width/2); dy = (tr.top + tr.height/2) - (fr.top + fr.height/2); }
  else { dx = 60; dy = -40; }
  const pop = ()=>{
    const r = card.getBoundingClientRect();
    const t = document.createElement('div');
    t.className = 'overdraw-gain'; t.textContent = `+${ev.lumber||1} 🪵`;
    Object.assign(t.style, {left:(r.left + r.width/2)+'px', top:(r.top)+'px'});
    document.body.appendChild(t);
    setTimeout(()=> t.remove(), 1200);
    card.remove();
  };
  if(hasGsap()){
    gsap.timeline({onComplete:pop})
      .fromTo(card, {scale:.6, opacity:0, rotation:0}, {scale:1, opacity:1, duration:.15})
      .to(card, {x:dx, y:dy, rotation:mine?-200:160, duration:.7, ease:'power2.inOut'})
      .to(card, {opacity:0, scale:.5, duration:.15});
  } else {
    card.style.transition = 'transform .7s ease-in-out, opacity .2s .6s';
    requestAnimationFrame(()=>{ card.style.transform = `translate(${dx}px,${dy}px) rotate(-200deg)`; card.style.opacity = '0'; });
    setTimeout(pop, 800);
  }
}
function cos2ShowSoon(tries){
  tries = tries || 0; if(!cos2Pending.length || tries > 300) return; clearTimeout(cos2ShowSoon._t);
  cos2ShowSoon._t = setTimeout(()=>{ let ready = false;
    try{ const po = document.getElementById('packOpenOverlay');
      ready = res3XpScreenReady() && !pl1XpPending && !(po && !po.hidden) && !document.querySelector('.map-veil, .fxg-title-stage, .winloss-overlay, #deckSwapOverlay, .modal-overlay:not([hidden]) .modal, .cos2-reveal, .fxv-chest'  ); }catch(e){}
    if(ready) cos2Reveal(cos2Pending.shift()); else cos2ShowSoon(tries + 1); }, tries ? 400 : 900);
}
function expCosSync(p){ p = p || expProgPeek(); if(!p) return; const owned = COS.load().owned; BramblewoodExProgress.itemsEarned(p).forEach(id=>{ if(!owned[id]) COS.grant(id, 'expedition'); }); }
function p3TileCls(id, where, pid, m){
  const mineL = COS.myLook(), L = where === 'board' ? p3LookOf(pid, m) : mineL, sk = L.skins[id], f = L === mineL && where !== 'detail' ? p3TileFinish(id) : '';
  if(where === 'board') return (sk || f ? ' p3-rim' : '') + (sk ? ' p3-skin p3s-' + sk.fx : '') + (f ? ' p3f-' + f : '');
  const move = !!sk && where === 'detail' && sk.tier !== 'S1' && fxAtLeast('med') && !reducedMotion();
  return (sk ? ' p3s p3s-' + sk.fx + (move ? ' p3s-move' : '') : '') + (f ? ' p3-sheen holo-' + f : ''); }
function p3SideLook(el){ const pid = el.closest('#rowMine') ? 1 : el.closest('#rowEnemy') ? 2 : 0; return pid && lookModeOk(matchState) ? p3LookOf(pid) : null; }
function p3FxOpts(){ return {level: fxAtLeast('med') ? '' : 'low', speed: (matchState && matchState.speedMult) || 1}; }
function p3RivalLookIn(p){
  const m = matchState; if(!m || m.mode !== 'liveRanked' || !p || typeof p !== 'object') return;
  m.rivalLook = p; m._p3Rival = null; if(!p.reply) p3SendLook(liveMatchSub, true);
  try{ if(!m.resolving && !m.over) renderMatchUI(); }catch(e){} }
function p3Preview(el, it){ if(!el || !it || !fxAtLeast('low') || reducedMotion() || !window.FX || !FX.V || !FX.V.cardArrival) return;
  if(it.category === 'arrival') FX.V.cardArrival(el, p3Slug(it)); else if(it.category === 'farewell') FX.V.cardFarewell(el, p3Slug(it)); }
function victoryParade(rowId, upOverride){
  if(!fxAtLeast('low') || reducedMotion()) return 0;
  const row = typeof rowId === 'string' ? document.getElementById(rowId) : rowId; if(!row) return 0;
  const cards = [...row.querySelectorAll(':scope .board-card')].filter(c=> c.querySelector('.card-tile') && !c.classList.contains('falling') && !c.classList.contains('burning') && !c.classList.contains('bleeding'))
    .sort((a, b)=> a.getBoundingClientRect().left - b.getBoundingClientRect().left);
  const n = cards.length;
  if(!n) return 0;
  cards.forEach((c, i)=>{
    const t = c.querySelector('.card-tile'); if(!t.animate) return;
    const h = c.getBoundingClientRect().height || 120;
    const lift = -(0.32 + Math.random()*0.18) * h;
    const away = (i - (n - 1)/2) * 6 + (Math.random()*10 - 5);
    const spin = (Math.random() < 0.5 ? -1 : 1) * (10 + Math.random()*14);
    const knock = (Math.random() < 0.5 ? -1 : 1) * (6 + Math.random()*8);
    const px = v=> v.toFixed(1) + 'px', dg = v=> v.toFixed(1) + 'deg';
    try{
      t.animate([
        {translate:'0px 0px', rotate:'0deg', scale:'1 1', offset:0},
        {translate:`0px ${px(h*0.04)}`, rotate:'0deg', scale:'1.06 .9', offset:0.08},
        {translate:`${px(away*0.6)} ${px(lift)}`, rotate:dg(spin), scale:'.96 1.06', offset:0.3},
        {translate:`${px(away + knock)} ${px(lift*0.7)}`, rotate:dg(-spin*0.6), scale:'1 1', offset:0.42},
        {translate:`${px(away*0.4)} 0px`, rotate:dg(spin*0.25), scale:'1.08 .88', offset:0.58},
        {translate:`${px(away*0.2)} ${px(lift*0.28)}`, rotate:dg(-spin*0.2), scale:'.98 1.03', offset:0.72},
        {translate:'0px 0px', rotate:'0deg', scale:'1.03 .96', offset:0.86},
        {translate:'0px 0px', rotate:'0deg', scale:'1 1', offset:1},
      ], {duration:1250, delay:250 + i*110, easing:'cubic-bezier(.25,.7,.35,1)', composite:'add'});
    }catch(e){}
    if(i === 0 || Math.random() < 0.5) setTimeout(()=>{ try{ SoundKit.woodKnock && SoundKit.woodKnock(); }catch(e){} }, 250 + i*110 + 720);
    if(i % 2 === 0 && typeof maybeEmote === 'function') setTimeout(()=>{ try{ maybeEmote(c.getAttribute('data-uid') || ('toss' + i), 'win', {force:true, el:c}); }catch(e){} }, 250 + i*110 + 1150);
  });
  return 250 + (n - 1)*110 + 1250;
}
function settleDeathsEarly(events){
  if(!Array.isArray(events)) return events;
  for(let d = 0; d < events.length; d++){
    const ev = events[d]; if(!ev || ev.type !== 'death' || ev.uid == null) continue;
    const u = String(ev.uid); let h = -1;
    for(let j = d - 1; j >= Math.max(0, d - 80); j--){ const e = events[j]; if(evNamesUid(e, u) || (e && (SETTLE_BLOW_TYPES.has(e.type) || e.type === 'death'))){ h = j; break; } }
    if(h >= 0 && h < d - 1){ events.splice(d, 1); events.splice(h + 1, 0, ev); }
  }
  return events;
}
function sideLabel(side){
  const isPc = matchState && matchState.mode==='pc';
  if(isPc) return side==='A' ? 'Player 1' : 'Player 2';
  return side==='A' ? 'You' : 'Enemy';
}
function computeMatchStatsFromLog(log){
  const totals = {A:{dealt:0, taken:0, biggestHit:0}, B:{dealt:0, taken:0, biggestHit:0}}, perUnitRound = {};
  (log||[]).forEach(ev=>{ if(ev && (ev.type==='hit' || ev.type==='hitHQ')) addMatchStatHit(totals, perUnitRound, ev); });
  return {totals, perUnitRound};
}
function addMatchStatHit(totals, perUnitRound, ev){
  {
    const side = ev.side, other = side==='A' ? 'B' : 'A';
    if(!totals[side]) return;
    const dmg = ev.dmg||0;
    totals[side].dealt += dmg;
    totals[other].taken += dmg;
    const who = ev.attUid != null ? ev.attUid : (ev.uid != null ? ev.uid : null);
    const k = who != null ? side + ':' + who + ':' + (ev._round != null ? ev._round : '?') : null;
    const tot = k ? (perUnitRound[k] = (perUnitRound[k] || 0) + dmg) : dmg;
    if(tot > totals[side].biggestHit) totals[side].biggestHit = tot;
  }
}
function isTowerResults(m){ return !!(m && m.winner === 1 && !m.towerReplay && !m.raidFull && m.mode === 'conquest' && towerResultsFloor(m) > 0); }
function matchStatsHTML(m){
  const totals = computeMatchStats(m);
  const rows = [
    {label:TX('results.total-damage-dealt'), key:'dealt', higherIsBetter:true},
    {label:TX('results.total-damage-taken'), key:'taken', higherIsBetter:false},
    {label:TX('results.biggest-hit'), key:'biggestHit', higherIsBetter:true},
  ];
  const cellCls = (r)=>{
    const a = totals.A[r.key], b = totals.B[r.key];
    if(a===b) return {A:'', B:''};
    const aWins = r.higherIsBetter ? a>b : a<b;
    return {A: aWins?'wls-best':'', B: aWins?'':'wls-best'};
  };
  const reward = m.conquestRewardEarned;
  const rewardsHTML = m.conquestRankEarned ? `<div class="winloss-conquest-rewards">
      <span class="conquest-rank-badge rank-${m.conquestRankEarned}" title="${escapeAttr(rankExplain(m.conquestRankEarned, m))}">${TX('results.rank', {conquestRankEarned: m.conquestRankEarned})}</span>
      ${reward && reward.isFirstClear ? `<span class="conquest-firstclear-badge" title="${escapeAttr(TX('results.first-time-clearing-this-node-a'))}">${TX('results.first-clear-2')}</span>` : ''}
      ${reward && reward.gold>0 ? `<span class="hud-pill forge-cur-gold" title="${reward.isFirstClear?TX('results.first-clear-bonus-2'):TX('results.repeat-clear-payout-2')}">${TX('results.maple-leaves', {mapleLeafIconHTML: mapleLeafIconHTML(), v2: rewardCountSpan(reward.gold)})}</span>` : ''}
      ${reward && reward.dust>0 ? `<span class="hud-pill forge-cur-dust" title="${reward.isFirstClear?TX('results.first-clear-bonus-2'):TX('results.repeat-clear-payout-2')}">${TX('results.dust', {v1: rewardCountSpan(reward.dust)})}</span>` : ''}
      ${''  }
      ${m.conquestMetalEarned ? `<span class="hud-pill forge-cur-metal" title="${escapeAttr(TX('results.defeating-a-named-conquest-leader-boss'))}">${TX('results.metal', {v1: rewardCountSpan(m.conquestMetalEarned)})}</span>` : ''}
      ${m.conquestFoodEarned ? `<span class="hud-pill" title="${escapeAttr(TX('results.food-tokens-buy-sunfeather-packs-in'))}">${TX('results.food', {conquestFoodEarned: m.conquestFoodEarned})}</span>` : ''}
      ${m.conquestPackEarned && FACTION_PACKS[m.conquestPackEarned] ? `<span class="hud-pill rank-bonus-pill" title="${escapeAttr(TX('results.opened-its-cards-are-already-in'))}">${FACTION_PACKS[m.conquestPackEarned].icon} ${escapeHtml(FACTION_PACKS[m.conquestPackEarned].name)}${m.conquestSubCollected ? (' ' + TX('results.new-subfaction')) : ''}</span>` : ''}
      ${(m.conquestCardsEarned||[]).map(id=>{ const cd = getCardDefs()[id]; return cd ? `<span class="hud-pill" title="${escapeAttr(TX('results.new-card-unlocked'))}">🃏 ${escapeHtml(cd.name)}</span>` : ''; }).join('')}
    </div>` : '';
  const raidReward = m.raidRewardEarned;
  const raidHTML = (m.mode==='raidOnline' && m.raidRankAfter) ? `<div class="winloss-conquest-rewards">
      <span class="conquest-rank-badge" title="${escapeAttr(TX('results.your-ranked-tier-after-this-fight'))}">${m.raidRankAfter.label}</span>
      <span class="hud-pill ${m.raidRatingDelta>=0?'raid-rating-up':'raid-rating-down'}" title="${escapeAttr(TX('results.rating-change-from-this-fight'))}">${TX('results.rating', {v1: m.raidRatingDelta>=0?'▲':'▼', raidRatingDelta: Math.abs(m.raidRatingDelta)})}</span>
      ${raidReward && raidReward.gold>0 ? `<span class="hud-pill forge-cur-gold" title="${escapeAttr(TX('results.raid-win-payout'))}">${TX('results.maple-leaves', {mapleLeafIconHTML: mapleLeafIconHTML(), v2: rewardCountSpan(raidReward.gold)})}</span>` : ''}
      ${raidReward && raidReward.dust>0 ? `<span class="hud-pill forge-cur-dust" title="${escapeAttr(TX('results.raid-win-payout'))}">${TX('results.dust', {v1: rewardCountSpan(raidReward.dust)})}</span>` : ''}
      ${raidReward && raidReward.metal>0 ? `<span class="hud-pill forge-cur-metal" title="${escapeAttr(TX('results.raid-win-payout'))}">${TX('results.metal', {v1: rewardCountSpan(raidReward.metal)})}</span>` : ''}
    </div>` : '';
  const pReward = m.pvpRewardEarned;
  const pvpHTML = (m.mode==='pvp' && pReward) ? `<div class="winloss-conquest-rewards">
      <div class="rank2-res">${rankOutHTML(m.rankOut)}</div>
      <span class="hud-pill forge-cur-gold">${TX('results.maple-leaves', {mapleLeafIconHTML: mapleLeafIconHTML(), v2: rewardCountSpan(pReward.gold)})}</span>
      ${pReward.laurels ? `<span class="hud-pill cur-laurels" title="${escapeAttr(TX('results.laurels-earned-only-in-arena-fights'))}">${TX('results.laurels', {v1: rewardCountSpan(pReward.laurels)})}</span>` : ''}
      ${pReward.dust ? `<span class="hud-pill forge-cur-dust">${TX('results.dust', {v1: rewardCountSpan(pReward.dust)})}</span>` : ''}
      <span class="hud-pill ticket-pill">${TX('results.tickets-left', {pvpTicketsLeft: pvpTicketsLeft(), PVP_TICKETS_PER_DAY})}</span>
    </div>` : '';
  const aReward = m.asyncRewardEarned;
  const asyncHTML = (m.mode==='async' && m.asyncRunAfter) ? `<div class="winloss-conquest-rewards">
      ${m.asyncRunComplete ? `<span class="conquest-rank-badge">${m.asyncRunAfter.wins>=Ghosts.ASYNC.MAX_WINS ? TX('results.perfect-run') : TX('results.run-over')} · ${m.asyncRunAfter.wins}W–${m.asyncRunAfter.losses}L</span>` : `<span class="conquest-rank-badge" title="${escapeAttr(TX('results.this-async-arena-run'))}">${TX('results.run-w-l', {wins: m.asyncRunAfter.wins, losses: m.asyncRunAfter.losses})}</span>`}
      ${aReward && aReward.gold>0 ? `<span class="hud-pill forge-cur-gold">${TX('results.maple-leaves', {mapleLeafIconHTML: mapleLeafIconHTML(), v2: rewardCountSpan(aReward.gold)})}</span>` : ''}
      ${aReward && aReward.dust>0 ? `<span class="hud-pill forge-cur-dust">${TX('results.dust', {v1: rewardCountSpan(aReward.dust)})}</span>` : ''}
      ${aReward && aReward.metal>0 ? `<span class="hud-pill forge-cur-metal">${TX('results.metal', {v1: rewardCountSpan(aReward.metal)})}</span>` : ''}
    </div>` : '';
  const orReward = m.raidRewardEarned;
  const raidOfflineHTML = (m.mode==='raidOffline' && m.raidDamageDealt!=null) ? `<div class="winloss-conquest-rewards raid-results">
      ${raidRankEmblemHTML(m.raidRank, m.raidOverwhelmed, 'lg')  }<span class="conquest-rank-badge raid-dmg-pill">${m.raidAdminTest ? TX('results.nv-raid-admin-damage', {n: raidNum(m.raidDamageDealt), name: escapeHtml(m.raidBoss.name)}) : m.raidOverwhelmed ? TX('results.nv-raid-overwhelm', {n: raidNum(m.raidDamageDealt), name: escapeHtml(m.raidBoss.name)}) : TX('results.nv-raid-damage', {n: raidNum(m.raidDamageDealt), name: escapeHtml(m.raidBoss.name)})}</span>${m.raidTotalAfter != null ? raidTotalRankBadgeHTML(m.raidTotalAfter, {none: true}) : ''  }
      ${adminModeEnabled ? raidDamageCalcHTML(m) : ''  }${m.raidAdminTest ? `<span class="hud-pill nv-admin-test">${escapeHtml(TX('results.nv-admin-win'))}</span>` : ''}
      <span class="hud-pill" title="${escapeAttr(TX('results.shared-raid-hp-left-this-week'))}">${TX('results.hp-left', {raidRemainingAfter: raidNum(m.raidRemainingAfter), v2: m.raidRemainingAfter<=0?' — defeated!':''})  }</span>
      ${m.raidInk ? `<span class="hud-pill" title="${escapeAttr(TX('results.raid-materia-everyone-who-joins-brings'))}">${TX('results.abyssal-ink', {raidInk: m.raidInk})}</span>` : ''}${m.raidEggDrop ? `<span class="hud-pill rank-bonus-pill" title="${escapeAttr(TX('results.an-egg-found-after-the-raid'))}">${TX('results.an-egg-2', {v1: (EGG_KINDS[m.raidEggDrop]||{}).icon || '🥚'})}</span>` : ''}${''  }${m.raidBelow ? `<span class="hud-pill" title="${escapeAttr(TX('results.nv-full-reward-tip', {min: m.raidMinDamage}))}">${escapeHtml(TX('results.nv-full-reward-from', {min: m.raidMinDamage, dealt: m.raidBrambleDealt != null ? m.raidBrambleDealt : 0}))}</span>` : ''}
      ${orReward && orReward.gold>0 ? `<span class="hud-pill forge-cur-gold">${TX('results.maple-leaves', {mapleLeafIconHTML: mapleLeafIconHTML(), v2: rewardCountSpan(orReward.gold)})}</span>` : ''}
      ${orReward && orReward.dust>0 ? `<span class="hud-pill forge-cur-dust">${TX('results.dust', {v1: rewardCountSpan(orReward.dust)})}</span>` : ''}
      ${m.raidCardDrop && getCardDefs()[m.raidCardDrop] ? `<div class="rw3-drop" title="${escapeAttr((m.winner === 1 ? TX('results.a-card-dropped-for-winning-the') : TX('results.rw2-raid-card-survived'))  )}"><div class="rw-head">${TX('results.cards-won')}</div>${raidRewardCardHTML(m.raidCardDrop, raidDropFrom(m, m.raidCardDrop))}</div>` : ''  }
    </div>` : '';
  const gReward = m.gauntletRewardEarned;
  const gauntletHTML = (m.mode==='gauntlet' && m.gauntletStreakAfter!=null) ? `<div class="winloss-conquest-rewards">
      ${m.gauntletRunComplete ? `<span class="conquest-rank-badge" title="${escapeAttr(TX('results.you-won-in-a-row', {GAUNTLET_GOAL}))}">${TX('results.run-complete')}</span>` : `<span class="conquest-rank-badge" title="${escapeAttr(TX('results.current-gauntlet-win-streak'))}">${TX('results.streak', {gauntletStreakAfter: m.gauntletStreakAfter, GAUNTLET_GOAL})}</span>`}
      <span class="hud-pill" title="${escapeAttr(TX('results.best-gauntlet-streak-so-far'))}">${TX('results.best', {gauntletBestAfter: m.gauntletBestAfter})}</span>
      ${gReward && gReward.gold>0 ? `<span class="hud-pill forge-cur-gold" title="${escapeAttr(TX('results.gauntlet-win-payout'))}">${TX('results.maple-leaves', {mapleLeafIconHTML: mapleLeafIconHTML(), v2: rewardCountSpan(gReward.gold)})}</span>` : ''}
      ${gReward && gReward.dust>0 ? `<span class="hud-pill forge-cur-dust" title="${escapeAttr(TX('results.gauntlet-win-payout'))}">${TX('results.dust', {v1: rewardCountSpan(gReward.dust)})}</span>` : ''}
      ${gReward && gReward.metal>0 ? `<span class="hud-pill forge-cur-metal" title="${escapeAttr(TX('results.run-complete-bonus'))}">${TX('results.metal', {v1: rewardCountSpan(gReward.metal)})}</span>` : ''}
    </div>` : '';
  const liveHTML = liveResultHTML(m);
  const dReward = m.dungeonRewardEarned;
  const dungeonHTML = (m.mode==='dungeon') ? `<div class="winloss-conquest-rewards">
      ${m.dungeonRunComplete ? `<span class="conquest-rank-badge" title="${escapeAttr(TX('results.you-cleared-all-dungeon-fights', {DUNGEON_STAGE_COUNT}))}">${TX('results.dungeon-cleared')}</span>`
        : m.dungeonRunFailed ? `<span class="conquest-rank-badge" title="${escapeAttr(TX('results.the-run-ends-here'))}">${TX('results.run-failed-stage', {dungeonStageReached: m.dungeonStageReached, DUNGEON_STAGE_COUNT})}</span>`
        : `<span class="conquest-rank-badge" title="${escapeAttr(TX('results.on-to-the-next-dungeon-fight'))}">${TX('results.stage-next', {dungeonStageAfter: m.dungeonStageAfter, DUNGEON_STAGE_COUNT})}</span>`}
      ${!m.dungeonRunFailed && !m.dungeonRunComplete ? `<span class="hud-pill" title="${escapeAttr(TX('results.cards-remaining-in-this-run-s'))}">${TX('results.cards-left', {dungeonDeckLeft: m.dungeonDeckLeft})}</span>` : ''}
      ${dReward && dReward.gold>0 ? `<span class="hud-pill forge-cur-gold" title="${escapeAttr(TX('results.full-clear-payout'))}">${TX('results.maple-leaves', {mapleLeafIconHTML: mapleLeafIconHTML(), v2: rewardCountSpan(dReward.gold)})}</span>` : ''}
      ${dReward && dReward.dust>0 ? `<span class="hud-pill forge-cur-dust" title="${escapeAttr(TX('results.full-clear-payout'))}">${TX('results.dust', {v1: rewardCountSpan(dReward.dust)})}</span>` : ''}
      ${dReward && dReward.metal>0 ? `<span class="hud-pill forge-cur-metal" title="${escapeAttr(TX('results.full-clear-payout'))}">${TX('results.metal', {v1: rewardCountSpan(dReward.metal)})}</span>` : ''}
    </div>` : '';
  return `<div class="winloss-stats">
    ${(m.mode==='conquest' || m.mode==='tutorial') ? rewardsPanelHTML(m) : rewardsHTML}${raidHTML}${raidOfflineHTML}${pvpHTML}${asyncHTML}${gauntletHTML}${liveHTML}${dungeonHTML}${newAchievementsChipHTML(m)}
    <div class="wls-compact" aria-label="${escapeAttr(TX('results.fight-stats'))}">
      <span role="button" tabindex="0" title="${escapeAttr(m.mode==='raidOffline' ? TX('results.nv-dealt-side-tip', {dealt: totals.B.dealt}) : TX('results.damage-you-dealt-enemy', {dealt: totals.B.dealt}))}">${TX('results.dealt', {dealt: totals.A.dealt})}</span>${m.mode==='raidOffline' && m.raidBrambleDealt != null ? `<span role="button" tabindex="0" title="${escapeAttr(TX('results.nv-bramble-dealt-tip'))}">${TX('results.nv-bramble-dealt', {n: m.raidBrambleDealt})}</span>` : ''  }
      <span role="button" tabindex="0" title="${escapeAttr(TX('results.damage-you-took-enemy-took', {taken: totals.B.taken}))}">${TX('results.taken', {taken: totals.A.taken})}</span>
      <span role="button" tabindex="0" title="${escapeAttr(TX('results.your-biggest-single-hit-enemy', {biggestHit: totals.B.biggestHit}))}">${TX('results.best-hit', {biggestHit: totals.A.biggestHit})}</span>
    </div>${uxgLegendHTML()}
  </div>`;
}
function prayerTokenTip(n){ return TX('ui.prayer-token-tip', {n}); }
function exposedTip(n){ return TX('ui.exposed-tip', {n, s: n === 1 ? '' : 's'}); }
function layoutSec(sec){ return sec / layoutSpeedFor(matchState && matchState.speedMult); }
function playGoTo(){ return ((matchState && matchState.speedMult) || 1) >= PLAY_GOTO_SPEED; }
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
function bleedFadeDropVfx(uid){
  if(typeof fxLevel === 'function' && fxLevel() === 'none') return null;
  const el = boardCardEl(uid); if(!el) return null;
  const pip0 = el.querySelector('.abadge.bleed'), pip = pip0 && ui23Rect(pip0.getBoundingClientRect()) ? pip0 : null, r = (pip || el).getBoundingClientRect(), cr = el.getBoundingClientRect(); if(!ui23Rect(cr)) return null;
  const d = document.createElement('span'); d.className = 'bleed-drop'; d.textContent = '🩸'; d.setAttribute('aria-hidden', 'true');
  const fs = pip ? Math.max(17, Math.min(24, r.height * 1.15)) : 18, x0 = pip ? r.left + 1 : r.left + r.width / 2 - fs / 2, y0 = pip ? r.top : r.top + r.height * 0.3;
  d.style.cssText = `position:fixed; left:${x0}px; top:${y0}px; font-size:${fs}px; line-height:1; filter:grayscale(1) brightness(1.05) drop-shadow(0 1px 2px rgba(0,0,0,.55)); opacity:.95; pointer-events:none; z-index:71;`;
  document.body.appendChild(d);
  const fall = Math.max(20, cr.bottom - y0 + 6), dx = (pip && r.left > cr.left + cr.width / 2 ? 1 : -1) * Math.max(6, fs * 0.6);
  if(reducedMotion() || !d.animate){ d.style.transition = 'opacity .5s'; requestAnimationFrame(()=> d.style.opacity = '0'); setTimeout(()=> d.remove(), 600); return d; }
  const a = d.animate([
    {transform: 'translate(0, 0) rotate(0deg)', opacity: .9},
    {transform: `translate(${dx * .7}px, ${fall}px) rotate(${dx > 0 ? 30 : -30}deg)`, opacity: .85, offset: .62},
    {transform: `translate(${dx * .9}px, ${fall - fs * .45}px) rotate(${dx > 0 ? 38 : -38}deg)`, opacity: .8, offset: .76},
    {transform: `translate(${dx}px, ${fall}px) rotate(${dx > 0 ? 44 : -44}deg) scaleY(.75)`, opacity: .7, offset: .88},
    {transform: `translate(${dx}px, ${fall + 2}px) rotate(${dx > 0 ? 44 : -44}deg) scaleY(.4)`, opacity: 0}], {duration: 1100, easing: 'cubic-bezier(.5,0,.85,.55)', fill: 'forwards'});
  a.onfinish = ()=> d.remove(); setTimeout(()=> d.remove(), 1600); return d; }
function rabidFrothVfx(el){ fx7Run(el, 1100, (add, r)=>{ add('rim', '--c:#d6402a;', [{opacity:0}, {opacity:.9, offset:.25}, {opacity:.35, offset:.5}, {opacity:.8, offset:.7}, {opacity:0}], {still:true, ms:850, peak:.7});
  for(let i = 0; i < 7; i++){ const w = 8 + (i % 3)*4, x = r.width*(.2 + ((i*37) % 60)/100);
    add('foam', `left:${x}px; top:${r.height*.55}px; width:${w}px; height:${w}px;`, [FX7_C(0, 0, .3, 0), Object.assign(FX7_C((i % 2 ? 6 : -6), -r.height*.12, 1, .95), {offset:.55}), FX7_C((i % 2 ? 10 : -10), -r.height*.24, 1.6, 0)], {ms:700, delay:i*60}); } }); }
function fx9GuardMem(c, up){ const m = typeof matchState !== 'undefined' ? matchState : null; if(!m || !c || c.uid == null) return up;
  const mem = m._fx9Guard || (m._fx9Guard = new Map()), k = String(c.uid), was = mem.has(k) ? mem.get(k) : up; mem.set(k, up); return was; }
function bnNext(){
  clearTimeout(BN.t); BN.cur = null;
  const n = BN.q.shift(); if(!n) return;
  const h = bnHost(); if(!h) return;
  const el = document.createElement('div'); el.className = 'bn-pill bn-' + (n.kind || 'info'); el.innerHTML = n.html;
  h.textContent = ''; h.appendChild(el); BN.cur = {el, key: n.key};
  const k = Math.max(0.5, (typeof matchState !== 'undefined' && matchState && matchState.speedMult) || 1), ms = Math.max(800, Math.round((n.ms || 1400) / Math.sqrt(k)));
  BN.t = setTimeout(()=>{ el.classList.add('bn-out'); BN.t = setTimeout(()=>{ el.remove(); bnNext(); }, 200); }, ms);
}
function flashDodge(el, reason){
  if(!el) return;
  SoundKit.dodge();
  if(el.dataset && el.dataset.sfxDodge){ delete el.dataset.sfxDodge; return; }
  el.classList.add('dodge');
  setTimeout(()=> el.classList.remove('dodge'), 400);
  missCallout(el, reason);
}
function dmgLogText(dmg, dmgType, ev){ const di = DMG_ICON[dmgType], w = DMG_NAME[dmgType], n = ev ? dnLogNum(dmg, ev) : dmg; return di && w ? `${n} ${di[0]} ${w} damage` : String(n); }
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
function bossGimmickRowKey(id){ return 'boss-' + id; }
function vfx5TideSame(m, ev){ const was = m._vfx5Tide; m._vfx5Tide = ev.tide; return was === ev.tide; }
function shakeStrengthForArrival(hp){ hp = Number(hp)||0; return hp > 20 ? Math.min(1, (hp - 20) / 180) : 0; }
function shakeStrengthForHit(dmg){ dmg = Number(dmg)||0; return dmg > 15 ? Math.min(1, (dmg - 15) / 85) : 0; }
function electricityImpactMs(ev){ const n = Math.max(1, electricChain(ev).length - 1); return (n - 1)*152 + 70; }
function vis3PipOffset(img){
  const ck = img.classList.contains('emo') ? img.className : null;
  if(ck !== null && VIS3_CLS_OFF.has(ck)) return VIS3_CLS_OFF.get(ck);
  const src = vis3PipSource(img); if(src === undefined) return undefined; if(!src) return null; if(src.wait) return src;
  if(VIS3_PIP_OFF.has(src.key)){ if(ck !== null) VIS3_CLS_OFF.set(ck, VIS3_PIP_OFF.get(src.key)); return VIS3_PIP_OFF.get(src.key); }
  let off = null;
  try{ const N = 48, cv = vis3PipOffset.cv || (vis3PipOffset.cv = document.createElement('canvas')); cv.width = N; cv.height = N;
    const g = cv.getContext('2d', {willReadFrequently: true}); g.clearRect(0, 0, N, N); g.drawImage(src.im, src.sx, src.sy, src.sw, src.sh, 0, 0, N, N);
    const d = g.getImageData(0, 0, N, N).data; let x0 = N, y0 = N, x1 = -1, y1 = -1;
    for(let y = 0; y < N; y++) for(let x = 0; x < N; x++) if(d[(y * N + x) * 4 + 3] > 60){ if(x < x0) x0 = x; if(x > x1) x1 = x; if(y < y0) y0 = y; if(y > y1) y1 = y; }
    if(x1 >= 0){ const fx = (x0 + x1 + 1) / 2 / N - .5, fy = (y0 + y1 + 1) / 2 / N - .5; off = (Math.abs(fx) >= .04 || Math.abs(fy) >= .04) ? [fx, fy] : null; } }catch(e){ off = null; }
  VIS3_PIP_OFF.set(src.key, off); if(ck !== null) VIS3_CLS_OFF.set(ck, off); return off;
}
function vis5HzArm(ev){
  try{ const m = matchState; if(!m || !ev || !(ev.n > 0) || (ev.hidden && tiles1Hidden(ev.bySide === 'B' ? 2 : 1))) return;
    const e = m.vis5Hz[k] || (m.vis5Hz[k] = {h: {}, t: 0}); e.h[ev.kind] = ev.n; e.t = Date.now();
    const cell = w2CellEl(ev.pid, ev.slot);
    if(cell && !cell.querySelector('.w2-hazard-mark.' + ev.kind)){ cell.insertAdjacentHTML('beforeend', w2HazardMark({[ev.kind]: ev.n})); cell.classList.add('w2-hazard'); if(ev.kind === 'scorch') cell.classList.add('w2-scorch'); cell.removeAttribute('aria-hidden'); }
  }catch(e){}
}
function eqGrantText(grant){ return grant ? Object.entries(grant).map(([k, v])=>{ const rs = eqResistText(k, v); if(rs) return rs; const pd = PASSIVE_DEFS.find(p=> p.key === k); return (pd ? pd.label : k) + valSuffix(v); }).join(', ') : ''; }
function eqDetailLine(liveCard){
  const m = matchState, u = liveCard ? (eqLiveUnit(m, liveCard.uid) || liveCard) : null; if(!u || !u.equipment) return null;
  const d = getCardDefs()[u.equipment] || {}, g = eqGrantText((d.equip || {}).grant);
  return u.equipOn ? TX('ui.eq-equipped', {name: d.name || u.equipment, a: d.attack || 0, h: d.health || 0, grant: g ? ', ' + g : ''}) : TX('ui.eq-equipping', {name: d.name || u.equipment});
}
function eqPlayHazardAt(uid, cell, dropPoint){
  const m = matchState; if(!m || uid == null || !cell) return false;
  const [tp, sl] = String(cell.getAttribute('data-hzcell')).split(':').map(Number);
  const ok = (m.engine.hazardTargets(m.players, activePlayerId(m), (m.players[activePlayerId(m)].hand.find(h=> h.uid === uid) || {}).defId) || []).some(t=> t.pid === tp && t.slot === sl);
  if(!ok){ battleToast(TX('toast.eq-hz-no'), 'warn'); return true; }
  playCardByUid(uid, sl, dropPoint, {hazardPid: tp}); return true;
}
function eq2DurMax(defId){ const d = getCardDefs()[defId] || {}; try{ if(typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget.equipDurOf) return BramblewoodBudget.equipDurOf(d); }catch(e){} return 3; }
function eq2PipsHTML(n, max){ let s = ''; for(let i = 0; i < max; i++) s += `<i class="eq2-pip${i < n ? ' on' : ''}"></i>`; return `<span class="eq2-pips" aria-hidden="true">${s}</span>`; }
function eq2Shatter(el, icon){
  if(!el || (typeof fxAtLeast === 'function' && !fxAtLeast('low'))) return;
  const s = document.createElement('span'); s.className = 'eq2-shatter'; s.setAttribute('aria-hidden', 'true');
  s.innerHTML = `<b>${icon || '⚒️'}</b>` + [0, 1, 2, 3, 4].map(i=> `<i style="--a:${i * 72 + 20}deg"></i>`).join('');
  el.appendChild(s); setTimeout(()=> s.remove(), 900);
}
function en7DiveMarksHTML(c){
  if(c.diveMode === 'ground'){ const tg = TX('ui.eng32-tip-ground'); return `<span class="en7-shadow eng32-gshadow" aria-hidden="true"></span><span class="en7-dive-tag" title="${escapeAttr(tg)}" aria-label="${escapeAttr(tg)}">⤵️</span>`; }
  const under = c.diveMode === 'tide', tip = TX(under ? 'ui.en7-tip-under' : 'ui.en7-tip-aloft');
  return under ? `<span class="en7-water" aria-hidden="true"><i></i><i></i></span><span class="en7-dive-tag" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">🌊</span>`
    : `<span class="en7-shadow" aria-hidden="true"></span><span class="en7-dive-tag" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">☁️</span>`;
}
function eng32DiveCls(c){ const m = c && c.diveMode; return m === 'tide' ? 'en7-under' : m === 'ground' ? 'eng32-ground eng32-t' + eng32Tilt(c.uid) : 'en7-aloft'; }
function eng32DiveToggle(el, on, mode, uid){ if(!el) return; const t = eng32Tilt(uid);
  el.classList.toggle('en7-aloft', !!on && mode !== 'tide' && mode !== 'ground'); el.classList.toggle('en7-under', !!on && mode === 'tide'); el.classList.toggle('eng32-ground', !!on && mode === 'ground');
  ENG32_TILTS.forEach((x, i)=> el.classList.toggle('eng32-t' + i, !!on && mode === 'ground' && i === t)); }
function en7LogText(ev, nm){
  if(ev.type === 'diveRise') return {cls:'', text: TX(ev.mode === 'tide' ? 'ui.en7-log-under' : ev.mode === 'ground' ? 'ui.eng32-log-ground' : 'ui.en7-log-aloft', {unit: nm(ev.defId)})};
  if(ev.type === 'diveLand') return {cls:'', text: TX('ui.en7-log-land', {unit: nm(ev.defId)})};
  if(ev.type === 'dive' && ev.strike){ const b = ev.bonus > 0;
    return {cls:'', text: ev.targetDefId ? TX(b ? 'ui.eq2-log-dive' : 'ui.eng32-log-dive0', {unit: nm(ev.attDefId), target: nm(ev.targetDefId), n: ev.bonus}) : TX(b ? 'ui.en7-log-strike-none' : 'ui.eng32-log-dive0-bramble', {unit: nm(ev.attDefId), n: ev.bonus})}; }
  if(ev.type === 'evaded' && (ev.reason === 'aloft' || ev.reason === 'under')) return {cls:'', text: TX('ui.en7-log-miss', {att: nm(ev.attDefId), unit: nm(ev.targetDefId)})};
  if(ev.type === 'evaded' && ev.reason === 'ritual') return {cls:'', text: TX('ui.rc1-log-ritual', {att: nm(ev.attDefId), unit: nm(ev.targetDefId)})};
  return null;
}
function tf20Rings(ev, color, mud){
  if(!vfx7Draws()) return; const cols = ev.cols || [];
  cols.forEach((sl, i)=> [1, 2].forEach(pid=>{ const u = tiles1UnitAt(pid, sl), el = w2CellEl(pid, sl) || (u && boardCardEl(u.uid)); if(!el) return;
    if(mud){ if(!u) cd1MudSplat(el); return; }
    tf20Ring(el, color, 90*i + 40*(pid - 1)); }));
}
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
function eggCrackVfx(x, y){
  if(fxLevel() === 'none') return;
  const mk = (txt, cls)=>{ const d = document.createElement('div'); d.className = 'egg-crack-bit ' + (cls||''); d.textContent = txt; d.setAttribute('aria-hidden', 'true'); Object.assign(d.style, {left:x + 'px', top:y + 'px'}); document.body.appendChild(d); return d; };
  const a = mk('🥚', 'half-l'), b = mk('🥚', 'half-r');
  if(!hasGsap() || reducedMotion()){ setTimeout(()=>{ a.remove(); b.remove(); }, 400); return; }
  gsap.to(a, {x:-34, y:-18, rotation:-60, opacity:0, duration:.6, ease:'power2.out', onComplete:()=> a.remove()});
  gsap.to(b, {x:34, y:-18, rotation:60, opacity:0, duration:.6, ease:'power2.out', onComplete:()=> b.remove()});
  for(let i = 0; i < 6; i++){ const c = mk('•', 'chip'); gsap.to(c, {x:(Math.random()*2 - 1)*50, y:-10 - Math.random()*40, opacity:0, duration:.5 + Math.random()*.3, ease:'power2.out', onComplete:()=> c.remove()}); }
}
function emptyHealEvent(ev){
  if(!ev) return false;
  const none = v=> !(Number(v) > 0);
  switch(ev.type){
    case 'heal': case 'sap': case 'rebuild': case 'castleRegen': return none(ev.amount);
    case 'fieldTick': return ev.field === 'rain' && none(ev.heal) && none(ev.dmg);
    case 'statusFx': return (ev.kind === 'herbHeal' || ev.kind === 'carrion' || ev.kind === 'stanch' || ev.kind === 'cure' || ev.kind === 'healPoison') && none(ev.amount);
  }
  return false;
}
function vis3BlockPulse(el){
  if(!el || !hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
  const t = el.querySelector('.card-tile') || el, c = en2Ctr(t);
  try{ t.animate([{translate:'0 0'}, {translate:'-8px 0'}, {translate:'8px 0'}, {translate:'-7px 0'}, {translate:'7px 0'}, {translate:'-4px 0'}, {translate:'4px 0'}, {translate:'0 0'}], {duration:440, easing:'linear'}); }catch(e){}
  try{ t.animate([{filter:'brightness(1)'}, {filter:'brightness(1.5) saturate(1.2)'}, {filter:'brightness(1)'}], {duration:460, easing:'ease-out'}); }catch(e){}
  [0, .14].forEach((d, i)=>{ const a = en2Layer('', 'vis3-block-aura' + (i ? ' vis4-block-aura-2' : '')); gsap.set(a, {x:c.x, y:c.y, xPercent:-50, yPercent:-50, width:c.w, height:c.h, opacity:0, scale:1});
    gsap.timeline({onComplete:()=> a.remove()}).to(a, {opacity:1, duration:.05}, d).to(a, {scale: i ? 1.62 : 1.42, opacity:0, duration:.66, ease:'power2.out'}, d + .05); });
  try{ SoundKit.markArmor ? SoundKit.markArmor() : SoundKit.clang(); }catch(e){}
}
function en2Vfx(ev){
  if(!ev || !matchState) return; en2PatchInFlight();
  const defs = getCardDefs();
  if((ev.type === 'hit' || ev.type === 'hitHQ') && ev.liveAtk != null && ev.attUid != null && !ev.ranged){ const el = boardCardEl(ev.attUid), d = defs[ev.attDefId] || {};
    const a = el && el.querySelector('.stats .atk'); if(a && !(Number(d.attack) <= 0 && ev.liveAtk <= 0)) a.innerHTML = atkLabelHTML(ev.liveAtk, d.attack, d); }
  if((ev.type === 'hit' || ev.type === 'evaded'  ) && ev.guardianRedirect && ev.guardedUid != null) en2GuardStepIn(ev);
  if(ev.type === 'boomerangReturn' && ev.thrownBy == null){ if(matchState) matchState.boomerangBack = null; en2BoomOrphanFlight(ev); }
  if(ev.type === 'play' && !ev.reserve && ev.uid != null && ((defs[ev.defId] || {}).fx || {}).play === 'crabClack'){ const u = ev.uid; setTimeout(()=> en2CrabClack(boardCardEl(u)), 620); }
  if(ev.type === 'hit' && !ev.ranged && ((defs[ev.attDefId] || {}).fx || {}).attack === 'crabClaw'){ const am = animMs(); en2CrabClawHit(boardCardEl(ev.attUid), boardCardEl(ev.targetUid), am.windup + am.impactPad); }
}
function en4GreaterPoisonVfx(ev){
  const rc = matchState.replayCards && matchState.replayCards[ev.targetUid]; if(rc){ rc.gpoison = ev.total|0; rc.poison = ev.poison|0; }
  setTimeout(()=>{ const el = boardCardEl(ev.targetUid); if(!el) return; try{ updateCardStatusDisplay(ev.targetUid); }catch(e){}
    try{ floatText(el, ev.converted > 0 ? TX('ui.en4-float-gp-conv', {n: ev.converted}) : TX('ui.en4-float-gp', {n: ev.amount||1}), 'poison'); tintPulse(el, 'en4-gp-pulse'); SoundKit.poisonApply && SoundKit.poisonApply(); }catch(e){}
    if(hasGsap() && !reducedMotion() && fxAtLeast('low')){ const c = en2Ctr(el), sk = en2Layer('💀', 'en4-gp-skull'); gsap.set(sk, {x:c.x, y:c.y, xPercent:-50, yPercent:-50, scale:.3, opacity:0});
      gsap.timeline({onComplete:()=> sk.remove()}).to(sk, {scale:1.2, opacity:1, duration:.16, ease:'back.out(2.2)'}).to(sk, {scale:1, duration:.1}).to(sk, {opacity:0, y:'-=14', duration:.34, delay:.2}); } }, en4ImpactMs());
}
function en6Vfx(ev){
  if(!ev || !matchState) return; const m = matchState;
  if(ev.type === 'statusFx' && ev.kind === 'hibernate'){ const rc = m.replayCards && m.replayCards[ev.targetUid]; if(rc){ rc.hibernating = !!ev.on; rc.asleep = ev.on ? Math.max(1, rc.asleep || 0) : 0; }
    try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} const el = boardCardEl(ev.targetUid); if(!el) return;
    try{ floatText(el, ev.on ? `🛌 ${TX('ui.en6-float-hib')}` : TX('ui.en6-float-wake'), ev.on ? 'buff' : 'faded'); }catch(e){}
    if(ev.on){ try{ tintPulse(el, 'en6-hib-pulse'); }catch(e){} } else el.classList.remove('en6-hib-pulse'); }
  if(ev.type === 'season'){ const bf = document.getElementById('battlefieldEl') || document.body; try{ floatText(bf, `${EN6_SEASON_ICO[ev.season] || '🍂'} ${en6SeasonName(ev.season)}`, 'buff', {big: true}); }catch(e){} }
  if(ev.type === 'brambleShot'){ setTimeout(()=>{ if(matchState !== m) return; const src = boardCardEl(ev.uid), hq = hqTileEl(ev.targetSide); if(!src || !hq || !hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
    const a = en2Ctr(src), b = en2Ctr(hq), ar = en2Layer('🏹', 'en6-bramble-arrow'); gsap.set(ar, {x:a.x, y:a.y, xPercent:-50, yPercent:-50, scale:.7, opacity:0, rotation:Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + 45});
    gsap.timeline({onComplete:()=>{ ar.remove(); try{ en2Ring(b.x, b.y, 60); }catch(e){} }}).to(ar, {opacity:1, duration:.06}).to(ar, {x:b.x, y:b.y, duration:.3, ease:'power1.in'}).to(ar, {opacity:0, scale:1.2, duration:.1}); }, 60); }
}
function fx1206Ring(x, y, kind, s1, ms, delay, flat){ const f = flat ? .32 : 1, S = v=> `scale(${v}, ${(v*f).toFixed(2)})`;
  const e = fx1206Node('fx1206-ring', x, y, [{transform:S(.35), opacity:0}, {transform:S(.8), opacity:1, offset:.25}, {transform:S(s1), opacity:0}], ms, delay); e.style.setProperty('--c', FX1206[kind].c); return e; }
function cd1TileHTML(kind){ return CD1_TILE_LIVE[kind] ? `<span class="cd1-tile cd1-t-${kind}" aria-hidden="true"></span>` : ''; }
function cd1TilePhase(root){ const t = (root || document).querySelectorAll('.cd1-tile'); t.forEach(el=>{ try{ el.getAnimations({subtree:true}).forEach(a=>{ if(a.startTime !== 0) a.startTime = 0; }); }catch(e){} }); return t.length; }
function vfxcWordColour(raw){ const t = String(raw || ''); if(t.length > 24 || !/[A-Za-z]{3}/.test(t)) return null; for(const [re, c] of VFXC_WORDS) if(re.test(t)) return c; return null; }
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
function vfxfLook(fam, a, t, bonus, hit){
  const L = VFXF_LOOKS[fam]; if(!L || !a || !t || !vfx7Draws()) return 0;
  const n = vfxcK(Math.min(16, 4 + 2*Math.max(0, bonus || 0))), sp = vfx7Speed(), T = Math.min(520, Math.max(120, hit || 420)); let ra = null;
  vfx7Later(a, r=>{ ra = r; }); vfx7Later(t, rb=>{ if(ra) L(ra, rb, n, T, sp, Math.min(1.5, Math.max(1, rb.width/80))); });
  return n;
}
function av1CineArrivalIdx(events, m){ return (events || []).findIndex(e=> av1CinePlan(m, av1CineOf(e))); }
function av1CineOmenSync(m){
  if(!m || m.resolving) return;
  const host = document.getElementById('battlefieldEl'); if(!host) return;
  const name = av1CineOmenDue(m), cur = host.querySelector(':scope > .cn-omen');
  if(!name){ if(cur) cur.remove(); return; }
  if(cur && cur.dataset.cine === name && !cur.dataset.out) return;
  const key = (m.round || 1) + ':' + name, fresh = m._av1Omen !== key; m._av1Omen = key;
  BramblewoodCinematic.omen(name, host, {held: !fresh, quiet: !fresh, reduced: reducedMotion()});
}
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
function statColorClassForInfluence(frac){
  const pp = frac*100;
  const a = Math.abs(pp);
  if(a>=20) return 'stat-rainbow';
  if(pp>=10) return 'stat-great';
  if(pp>=5) return 'stat-good';
  if(pp>=1.5) return 'stat-mild-good';
  if(pp>=-1.5) return 'stat-normal';
  if(pp>=-5) return 'stat-mild-bad';
  if(pp>=-10) return 'stat-bad';
  return 'stat-terrible';
}
function openForgeCopySheet(id){
  const defs = getCardDefs(), d = defs[id], a = myCardCopies[id] || []; if(!d || a.length < 2) return;
  const groups = forgeCopyGroups(id); if(!groups.length) return;
  document.querySelectorAll('.ux-fcs-ov').forEach(x=> x.remove());
  const cur = forgeAnvilCopyUid(id);
  let inDeck = 0; try{ inDeck = Math.max(0, ((myDecks||[]).find(x=> x.id === mainDeckId) || getActiveDeck() || {counts: myDeckCounts}).counts[id] | 0); }catch(e){ inDeck = (myDeckCounts||{})[id] | 0; }
  const deckUids = new Set(copyOrder(id).slice(0, inDeck).map(i=> a[i] && a[i].uid));
  const tile = g=>{ let td = null; try{ td = copyDefAt(id, g.level, socketGemOfCopy(id, g.copy)); }catch(e){ td = null; }
    const show = Object.assign({}, td || d, {id}), cls = [copyFinishClass(d, g.copy), g.copy.shiny ? 'is-shiny' : ''].filter(Boolean).join(' '), on = g.uids.includes(cur);
    return `<button type="button" class="ux-fcs-g ${on ? 'on' : ''}" data-fcs="${escapeAttr(g.key)}" aria-pressed="${on}">
      <span class="ux-fcs-tile">${cardTileHTML(show, {inPlay:true, extraClass: cls})}</span>
      <span class="ux-fcs-lbl"><b>${escapeHtml(TX('ui.nf-copy-level', {n: g.level}))}</b><small>${escapeHtml(g.label)}</small></span>
      ${g.uids.length > 1 ? `<b class="ux-fcs-n">×${g.uids.length}</b>` : ''}${g.uids.some(u=> deckUids.has(u)) ? `<em class="ux-fcs-deck" title="${escapeAttr(TX('ui.nf-copy-deck'))}">⭐</em>` : ''}</button>`; };
  const ov = document.createElement('div'); ov.className = 'modal-overlay bw-centre-dialog ux-fcs-ov';
  ov.innerHTML = `<div class="modal ux-fcs" role="dialog" aria-modal="true" aria-labelledby="uxFcsTitle">
    <div class="modal-head-row"><h2 id="uxFcsTitle">${escapeHtml(d.name)} <small class="ux-fcs-total">×${a.length}</small></h2><button type="button" class="modal-close-btn" data-x aria-label="${escapeAttr(TX('ui.ux-close'))}">✕</button></div>
    <p class="panel-sub ux-fcs-sub"><b>${escapeHtml(TX('ui.nf-copies-title'))}</b> · ${escapeHtml(TX('ui.fg-copies-help'))}</p>
    <div class="ux-fcs-grid">${groups.map(tile).join('')}</div></div>`;
  document.body.appendChild(ov);
  try{ decorateHolo(ov); }catch(e){}
  let closed = false;
  const close = ()=>{ if(closed) return; closed = true; document.removeEventListener('keydown', onKey, true); if(!reducedMotion()){ ov.classList.add('is-out'); setTimeout(()=> ov.remove(), 240); } else ov.remove(); };
  const onKey = e=>{ if(e.key === 'Escape'){ e.stopPropagation(); close(); } };
  document.addEventListener('keydown', onKey, true);
  ov.querySelectorAll('[data-x]').forEach(b=> b.onclick = close);
  ov.onclick = e=>{ if(e.target === ov) close(); };
  ov.querySelectorAll('[data-fcs]').forEach(b=> b.onclick = ()=>{ const g = groups.find(x=> x.key === b.dataset.fcs); if(!g || forgeBusy) return;
    forgeCopyPick = {id, uid: g.uids.includes(cur) ? cur : g.pick}; forgeMeltArmed = null; try{ SoundKit.gadget && SoundKit.gadget(); }catch(e){}
    close(); renderForge(); });
  setTimeout(()=>{ const f = ov.querySelector('.ux-fcs-g.on') || ov.querySelector('.ux-fcs-g'); if(f) try{ f.focus({preventScroll:false}); f.scrollIntoView({block:'nearest'}); }catch(e){} }, 30);
}
function scaleTrailComplete(){ return scalesFound().length >= DRAGON_SCALE_NODES.length; }
function smithRecipeVisible(r){
  if(adminModeEnabled) return true;
  if(!Object.keys(r.needs).every(id=> myUnlockedCardIds.has(id) || ownedCount(id) > 0)) return false;
  return !craftNeedsHeld(r.out);
}
function dropRankOk(node, mapId, id, opts){
  if(!opts || opts.rank === undefined) return true;
  const need = cardRewardRankFor(mapId, node, id); return !need || rankAtLeast(opts.rank, need);
}
function skirmishDropApplies(node, mapId){
  if(!node || node.tower || node.virtual || baseKind(node.kind || 'skirmish') !== 'skirmish') return false;
  if(nodeRewardCardIds(mapId, node.key).length) return false;
  if(cardRewardTokens(node).length) return false;
  if(nodeFirstClearPacks(mapId, node).length) return false;
  return true;
}
function isTicketedDungeonFight(mapId){ try{ return isDailyDungeonMap(CONQUEST_MAPS.find(m=> m.id === mapId)); }catch(e){ return false; } }
function skirmishOwnDropIds(node, mapId){
  if(!node || node.tower || node.virtual || baseKind(node.kind || 'skirmish') !== 'skirmish') return [];
  try{ const defs = getCardDefs(); return nodeFirstClearCardIds(mapId, node.key).filter(id=> typeof rw3IsReward !== 'function' || !rw3IsReward(defs[id]) || copiesOwned(id) < rw3Want(defs[id])); }catch(e){ return []; }
}
function res3ForgeTabOpen(k, mapOverride){
  if((typeof adminModeEnabled !== 'undefined' && adminModeEnabled) || (typeof devModeEnabled !== 'undefined' && devModeEnabled)) return true;
  const need = mapOverride != null ? mapOverride : RES3_FORGE_TAB_MAP[k]; if(need == null) return true;
  let reach = 999; try{ reach = playerMapReach(); }catch(e){} return reach >= need;
}
function socketGemName(k){ const p = gemParts(k); if(p.length > 1) return p.map(socketGemName).join(' + '); const m = socketKind(k); return m ? TX('ui.h1-gem-' + m.id) : String(k || ''); }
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
function promotionTargets(id){ const d = getCardDefs()[id], defs = getCardDefs(); return d && Array.isArray(d.promotesTo) ? d.promotesTo.filter(t=> defs[t]) : []; }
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
async function forgePromote(btn){
  if(forgeBusy || !forgeSelectedId) return;
  const id = forgeSelectedId, to = forgePromotePick, defs = getCardDefs(), d = defs[id];
  const at = Math.max(1, Number(d && d.promoteAt)||3);
  const uid = forgeUid(id), cL = forgeCopyLevel(id, uid);
  if(!to || !promotionTargets(id).includes(to) || cL < at || myCurrencies.gold < PROMOTE_COST.gold || myCurrencies.dust < PROMOTE_COST.dust){ denyShake(btn); if(to && cL >= at){ if(myCurrencies.dust < PROMOTE_COST.dust) cobbleSay('dust'); else if(myCurrencies.gold < PROMOTE_COST.gold) cobbleSay('gold'); } return; }
  forgeBusy = true; btn.disabled = true;
  const beforeHTML = cardTileHTML(d, {size:'full', extraClass:'forge-preview'});
  myCurrencies.gold -= PROMOTE_COST.gold; myCurrencies.dust -= PROMOTE_COST.dust; saveCurrencies();
  unlockCardForPlayer(to, 'promotion');
  forgeSetCopyLevel(id, uid, 0);
  const swap = counts=>{ if(!counts || !counts[id]) return false; counts[to] = (counts[to]||0) + counts[id]; delete counts[id]; return true; };
  let changed = false;
  try{ (myDecks||[]).forEach(dk=> { if(swap(dk.counts)) changed = true; }); }catch(e){}
  if(swap(myDeckCounts)) changed = true;
  if(changed){ try{ saveMyDecks(); localStorage.setItem('bramblewood_arena_deck', JSON.stringify(myDeckCounts)); }catch(e){} }
  logTxn({action:'promoted', cardId:to, cardName:defs[to].name, icon:defs[to].icon, source:'Promotion from '+d.name, before:id, after:to});
  const afterHTML = cardTileHTML(defs[to], {size:'full', extraClass:'forge-preview'});
  try{ await forgeCentreStage(()=>{
    fxHook('forgeUpgrade', 'promote', document.getElementById('anvilStage'), {from: d.rarity, to: defs[to].rarity});
    return forgeSmithAnimation(beforeHTML, afterHTML, true); }); }catch(e){}
  forgeBusy = false; forgePromotePick = null; forgeSelectedId = to; renderForge();
  showToast(TX('toast.was-promoted-to', {name: escapeHtml(d.name), v2: escapeHtml(defs[to].name), v3: changed ? ' Your decks have the new card.' : ''}), 'ok');
}
function adminReelOpen(){
  if(!adminModeEnabled) return Promise.resolve();
  return ensureGroup('vfxreel').then(()=>{ if(adminModeEnabled && window.BwVfxReel) BwVfxReel.open(); }).catch(()=> showToast('The effects reel did not load.', 'warn'));
}
function itemDay(t){ const d = new Date(t || Date.now()); return Math.floor((d.getTime() - d.getTimezoneOffset()*60000) / 86400000); }
function renameTickets(){ try{ return Math.max(0, Math.floor(Number(localStorage.getItem(RENAME_TICKET_KEY)) || 0)); }catch(e){ return 0; } }
function giftFounderRenameTicket(guild){
  if(!guild || !(Date.parse(guild.created_at) < RENAME_TICKET_GIFT_BEFORE)) return false;
  try{ if(localStorage.getItem(RENAME_TICKET_GIFT_KEY) === '1') return false; localStorage.setItem(RENAME_TICKET_GIFT_KEY, '1'); }catch(e){ return false; }
  addRenameTickets(1); return true;
}
function shopTicketOnShelf(){ return adminModeEnabled || (tabOpen('guild') && ownsGuild()); }
function shopTicketFull(){ return renameTickets() >= RENAME_TICKET_CAP; }
function shopRaidTicketOnShelf(){ if(adminModeEnabled) return true; if(!tabOpen('raid')) return false; return shopRaidTicketInStockDay(itemDay()); }
function itemFlight(id, from, rects){
  if(!from || !rects.length || reducedMotion() || !fxAtLeast('low')) return 0;
  const d = ITEM_DEFS[id], sx = from.left + from.width/2, sy = from.top + from.height/2, dur = 440;
  rects.slice(0, 8).forEach((tr, i)=>{
    const ex = tr.left + tr.width/2, ey = tr.top + tr.height/2, lift = Math.min(160, 60 + Math.abs(ex - sx) * .25);
    const f = document.createElement('div'); f.className = 'item-fly'; f.setAttribute('aria-hidden', 'true'); f.textContent = d.icon;
    f.style.setProperty('--ik', ITEM_TINT[id] || '#ffd36a');
    document.body.appendChild(f);
    const mx = (sx + ex)/2, my = Math.min(sy, ey) - lift;
    const at = (x, y, s, rot)=> `translate(${(x - 18).toFixed(1)}px, ${(y - 18).toFixed(1)}px) scale(${s}) rotate(${rot}deg)`;
    try{ f.animate([{transform: at(sx, sy, .6, 0), opacity:.0}, {transform: at(sx, sy - 10, 1.15, -8), opacity:1, offset:.12}, {transform: at(mx, my, 1.35, 140), opacity:1, offset:.55}, {transform: at(ex, ey, .9, 330), opacity:1}],
      {duration: dur, delay: i * 55, easing: 'cubic-bezier(.35,.1,.45,1)', fill: 'both'}); }catch(e){}
    setTimeout(()=> f.remove(), dur + i * 55 + 30);
  });
  return dur + Math.min(rects.length, 8) * 55 - 55;
}
function saveInvSeen(o){ try{ localStorage.setItem(INV_SEEN_KEY, JSON.stringify(o)); }catch(e){} }
function c18SpMarkDesc(n){ return TX('ui.c18-sp-mark-desc', {name: c18SpCardName(n)}); }
function tavernOffers(){ const st = tavernWeek(), defs = getCardDefs(); return st.ids.filter(id=> defs[id] && !(st.taken||[]).includes(id)); }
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
function dlFourCards(d, defs){
  const counts = d.counts || {}, lead = d.leaderId && defs[d.leaderId] ? d.leaderId : null;
  const rest = Object.keys(counts).filter(id=> counts[id] > 0 && defs[id] && id !== lead).sort((a, b)=> counts[b] - counts[a] || swapStrength(defs[b]) - swapStrength(defs[a]) || a.localeCompare(b));
  return (lead ? [lead] : []).concat(rest).slice(0, 3);
}
function packNumberOf(p){ if(!p) return null; const n = p.packNo != null ? +p.packNo : PACK_NUMBER_OF[p.baseId || p.id]; return n > 0 ? n : null; }
function shopKitToday(){
  if(!featureUnlockedSafe('fieldkit') && !adminModeEnabled) return null;
  const day = itemDay(), on = seededUnit('shopkit:' + day) < SHOP_KIT_CHANCE; if(!on && !adminModeEnabled) return null;
  const ids = Object.keys(ITEM_DEFS), id = ids[Math.floor(seededUnit('shopkit-item:' + day) * ids.length) % ids.length];
  return {id, day, def: ITEM_DEFS[id], price: SHOP_KIT_PRICE[id] || 100, adminOnly: !on};
}
function refreshPageBar(tab){
  tab = tab || (typeof currentTab !== 'undefined' ? currentTab : 'home');
  const bar = document.getElementById('pageBackBar'); if(!bar) return;
  bar.hidden = tab === 'admin'; if(bar.hidden){ bar.innerHTML = ''; return; }
  try{ refreshTopbarDungeonKey(tab); ui14SyncMapNav(tab); nav4Tier1Sync(tab); }catch(e){}
  const c = pageCameFrom, home = tab === 'home', play = tab === 'play', back = c && c.tab === 'play' ? 'Back to the map' : c && c.tab !== 'home' && c.tab !== tab ? 'Back' : 'Home';
  const sc = nav4Items(tab), many = sc.length > 1; bar.classList.toggle('has-many', many); bar.classList.remove('is-play');
  const lead = backBtnHTML('pageBackBtn', home || (play && playSubTab !== 'autobattle') ? _t('Back') : play && playSubTab === 'autobattle' ? TX('ui.sw2-practice-back') : back).replace('<button ', home ? '<button hidden ' : '<button ');
  bar.innerHTML = `${lead}<b class="pb-title" id="pbTitle"></b>${many ? `<nav class="pb-shortcuts" aria-label="${escapeAttr(nav4Title(tab))}">${sc.map(x=> `<button type="button" class="pb-sc ${x.here(tab) ? 'is-here' : ''}" data-pbsc="${x.key}" ${x.attr || ''} title="${escapeAttr(x.tip || x.name)}" aria-label="${escapeAttr(x.name)}"${x.tip ? ` aria-description="${escapeAttr(x.tip)}"` : ''  } ${x.here(tab) ? 'aria-current="page"' : ''}><span aria-hidden="true">${x.icon}</span><b>${escapeHtml(x.name)}</b></button>`).join('')}</nav>` : ''}`;
  bar.querySelectorAll('[data-pbsc]').forEach(b=> b.onclick = ()=>{ const x = sc.find(y=> y.key === b.dataset.pbsc); if(x && !x.here(tab)){ try{ SoundKit.woodKnock(); }catch(e){} x.go(); } });
  const bb = bar.querySelector('#pageBackBtn'); if(bb) bb.onclick = ()=>{ if(pageBackOverride){ pageBackOverride(); return; }
    if(play){ exitConquestImmersive(); if(playSubTab === 'autobattle'){ playSubTab = 'practice'; renderPlay(); } else switchTab('home'); return; }
    const c2 = pageCameFrom; pageCameFrom = null; if(c2 && c2.tab === 'play'){ if(c2.sub) playSubTab = c2.sub; if(c2.map) conquestSelectedMap = c2.map; } if(c2 && c2.forge) codexSubTab = 'forge'; switchTab(c2 && c2.tab !== tab ? c2.tab : 'home'); };
  try{ res4TrailRefreshBadges(); }catch(e){}
  nav2Sync();
  requestAnimationFrame(()=>{ const row = bar.querySelector('.pb-shortcuts'), cur = row && row.querySelector('.pb-sc.is-here, .pb-sc[aria-current]'); if(cur && row.scrollWidth > row.clientWidth) row.scrollLeft = Math.max(0, row.scrollLeft + cur.getBoundingClientRect().left - row.getBoundingClientRect().left - (row.clientWidth - cur.offsetWidth) / 2); });
}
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
function ensureMarketStreet(){
  if(document.getElementById('marketStreet')) return;
  const el = document.createElement('div'); el.id = 'marketStreet'; el.className = 'market-street'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = marketStreetHTML(); document.body.appendChild(el);
}
function cartDoodadsHTML(){
  return `<div class="cart-doodads" aria-hidden="true"><i class="cd-lantern is-l"></i><i class="cd-lantern is-r"></i>
    <div class="cd-floor"><i class="cd-crate"></i><i class="cd-sack"></i><span class="cd-folk">${pixelSpriteSVG('mouse')}</span><i class="cd-barrel"></i><i class="cd-crate is-r"></i></div></div>`;
}
function nav1ShopTabsHTML(){ const prem = shopMode === 'premium';
  return `<div class="nav1-shop-tabs" role="tablist" aria-label="${escapeAttr(TX('ui.nav1-shop-tabs'))}">${[['normal', '🛒', TX('ui.shop1-normal')], ['premium', '🍂', TX('ui.shop1-premium')]].map(([k, ico, name])=> { const on = prem === (k === 'premium');
    return `<button type="button" class="btn small ${on ? 'primary' : ''}" role="tab" data-nav1shop="${k}" aria-selected="${on}"><span aria-hidden="true">${ico}</span> ${escapeHtml(name)}</button>`; }).join('')}</div>`; }
function nestPoolFor(type){
  const t = NEST_TYPES[type] || NEST_TYPES.woodland, defs = getCardDefs();
  return Object.values(defs).filter(d=> d && !d.token && !d.test && !d.hero && !d.cardType && ['common','uncommon','rare'].includes(d.rarity || 'common') && ['map','pack'].includes(cardSourceOf(d).kind) && t.test(d));
}
function placeEggInNest(eggId, slot){ const n = nestState(), e = n.eggs.find(x=> x.id === eggId); if(!e || e.placed !== false) return false;
  const at = nestSlotFor(n, slot); if(!at.ok) return at.why;
  nestPinSlots(n); e.slot = at.slot;
  const now = Date.now(); e.placed = true; e.laidAt = now; e.hatchAt = now + Math.round((EGG_KINDS[e.kind] || EGG_KINDS.woodland).hatchHours*3600e3*nurseTimeFactor()); saveNestState(n);   if(e.kind !== 'baby') grantEggCardFor(e.kind); return true; }
function rescueBaby(type, from){ const n = nestState(); const t = babyRewardInfo(type).type; const now = Date.now();
  n.eggs.push({id:'baby'+now.toString(36)+Math.floor(Math.random()*1e4), kind:'baby', type:t, laidAt:now, hatchAt: now + Math.round(BABY_GROW_HOURS*3600e3*nurseTimeFactor()), from: from||''}); saveNestState(n);
  try{ const bi = babyRewardInfo(t); showToast(TX('toast.you-rescued-a-little-baby-it', {v1: bi.icon, v2: bi.name.toLowerCase()}), 'ok'); }catch(e){} }
function nestItemType(e){ return e.kind==='baby' ? (e.type || 'woodland') : ((EGG_KINDS[e.kind]||EGG_KINDS.woodland).type); }
function packCoverArt(pack, k){
  const ids = packCoverCandidates(pack); if(!ids.length) return '';
  const defs = getCardDefs();
  return defs[ids[(Math.abs(k|0)) % ids.length]].art;
}
function packGlint(){ return ensureGroup("pack").then(()=> packGlint.apply(this, arguments)); }
function queuePackReveal(pack, o){ packRevealQueue.push({pack, o}); schedulePackReveals(); }
function packRevealReady(){
  const ov = document.getElementById('packOpenOverlay'); if(ov && !ov.hidden) return false;
  { const ag = document.getElementById('authGateOverlay'); if((ag && !ag.hidden) || document.querySelector('.bw-sheet-ov')) return false; }
  if(typeof matchState !== 'undefined' && matchState) return false;
  if(document.querySelector('.winloss-overlay')) return false;
  if(packHoldForReplay && Date.now() - packHoldForReplay < 6000) return false;
  try{ if(document.querySelector('.map-veil, .pl1-xp-float') || mapTitleHold() || (pl1XpPending && Date.now() - pl1XpPending.at < 15000 && !(typeof matchState !== 'undefined' && matchState))) return false; }catch(e){}
  return true;
}
function factionRarityOpen(rarity, ctx){
  if(roadNever(rarity)) return false;
  const g = FACTION_RARITY_GATES[factionRarityKey(rarity)]; if(!g) return false;
  const map = ctx && ctx.map != null ? ctx.map : trackMapReached();
  if(!(map >= g.map)) return false;
  if(!g.side) return true;
  if(ctx && Array.isArray(ctx.sides)) return ctx.sides.includes(g.side);
  try{ return typeof conquestMapCleared === 'function' && conquestMapCleared(g.side); }catch(e){ return false; }
}
function factionOpenRarities(ctx){ return Object.keys(FACTION_RARITY_GATES).filter(k=> factionRarityOpen(k, ctx)); }
function faction2Owed(st, r, choice){ const out = {}, defs = getCardDefs(); faction2TrackAhead(r || faction2Reached(st), choice).forEach(e=>{ out[e.id] = (out[e.id] || 0) + faction2Copies(defs[e.id]); }); return out; }
function factionCardsOfMine(){
  const defs = getCardDefs(), fp = FACTION_PACKS[myFactionPackId()]; if(!fp) return [];
  const want = fp.faction === 'hummingbirds' ? 'tribes' : '';
  return Object.keys(defs).filter(id=>{ const d = defs[id]; if(!d || d.token || d.test || isUnattainable(d)) return false; const src = cardSourceOf(d); if(src.kind !== 'pack' || (parseInt(src.tier, 10)||1) !== 11) return false; const side = src.side || ''; return side === want || side === 'shared'; });
}
function factionTakeOut(st, id){ st.left[id] -= 1; st.collected = (st.collected|0) + 1; st.given = st.given || {}; st.given[id] = (st.given[id] || 0) + 1; noteFactionReceived(1, st); }
function grantRewardTokens(node){ const out = []; cardRewardTokens(node).forEach(t=>{ const id = REWARD_TOKENS[t].run(); if(id) out.push(id); }); return out; }
function saveNodeField(mapId, nodeKey, field, value){
  const e = nodePatchFor(mapId);
  if(isAddedNode(mapId, nodeKey)) e.added = e.added.map(n=> n.key === nodeKey ? Object.assign({}, n, {[field]: value}) : n);
  else e.patches[nodeKey] = Object.assign({}, e.patches[nodeKey] || {}, {[field]: value});
  nodeEdits[mapId]._localAt = Date.now(); persistNodeEdits(); applyNodeEdits(); try{ publishNodeEdits(mapId); }catch(e){}
}
function loadJourneys(){ try{ const o = JSON.parse(localStorage.getItem(JOURNEYS_KEY) || '{}'); return (o && typeof o === 'object') ? o : {}; }catch(e){ return {}; } }
function rewardPackBoosterHTML(info, cls){ return info ? boosterHTML({id:info.id, name:info.name.replace(/^Free /, ''), icon:info.icon, tint:info.tint}, cls) : ''; }
function armouryOpen(){ try{ if(featureUnlocked('deck')) return true; const sp = FEATURE_SPOTS.find(x=> x.key === 'deck'); return !!(sp && spotAvailable(sp, loadConquestProgress())); }catch(e){ return true; } }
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
async function joinGuild(guildId){
  if(!sbClient || !cloudUserId) return {error:'Not signed in.'};
  const g = (guildBrowseList||[]).find(x=> x.id===guildId);
  const role = g && g.created_by===cloudUserId ? 'owner' : 'member';
  const { error } = await sbClient.from('guild_members').insert({guild_id: guildId, profile_id: cloudUserId, role});
  if(error) return {error: /duplicate/i.test(error.message) ? 'You\'re already in a guild — leave it first.' : error.message};
  return {ok:true};
}
function guildRaidBonusText(){ const pct = guildBrambleHpPct(); if(!pct) return ''; return TX('ui.gskill-raid-bonus', {pct}) + (guildRaidLevels().preview ? ' ' + TX('ui.gskill-admin-tag') : ''); }
function renderGuild(){
  const root = document.getElementById('view-guild');
  if(!isSignedIn()){
    root.innerHTML = `
      <div class="panel"><h2>🛡️ Guilds</h2>
        <p class="panel-sub">${ONLINE_RAID_VISIBLE ? 'Sign in to create or join a guild — membership syncs across devices, same as Online Raid and the Shop.' : escapeHtml(TX('ui.guild-sign-in-syncs'))}</p>
        <button class="btn primary" id="guildSignInBtn">🔑 Sign in</button>
      </div>`;
    document.getElementById('guildSignInBtn').addEventListener('click', ()=> requireSignIn('to create or join a guild', ()=>{ refreshAuthGateUI(); loadMyGuild(); }));
    return;
  }
  if(!guildDataLoaded){
    root.innerHTML = `<div class="panel"><div class="empty-hint">Loading your guild…</div></div>`;
    loadMyGuild();
    return;
  }
  if(guildLoadError){
    root.innerHTML = `<div class="panel"><h2>🛡️ Guilds</h2>${netErrorHTML(TX('net.guild-failed'), 'guild', ()=>{ guildLoadError = false; guildDataLoaded = false; guildBrowseList = null; renderGuild(); })}</div>`;
    return;
  }
  root.innerHTML = `
    ${myGuild ? guildRosterPanelHTML(myGuild, myGuildMembers||[]) + guildSkillsPanelHTML(myGuild, myGuildMembers||[])   + guildShopPanelHTML()   : guildBrowseCreatePanelHTML()}`;
  if(myGuild){
    wireGuildShop(root);
    const renameBtn = document.getElementById('guildRenameBtn');
    wireGuildSkills(root);
    if(renameBtn) renameBtn.addEventListener('click', openGuildRenameDialog);
    const leaveBtn = document.getElementById('guildLeaveBtn');
    if(leaveBtn) leaveBtn.addEventListener('click', async ()=>{
      if(!(await bwAsk(TX('dialog.leave-you-can-rejoin-or-found', {name: myGuild.name})))) return;
      leaveBtn.disabled = true;
      const res = await leaveGuild();
      if(res.error){ leaveBtn.disabled = false; showToast(TX('toast.couldn-t-leave-the-guild', {err: res.error}), 'error'); return; }
      myGuild=null; myGuildMembers=null;
      loadMyGuild();
    });
  } else {
    const form = document.getElementById('guildCreateForm');
    if(form) form.addEventListener('submit', async (e)=>{
      e.preventDefault();
      const name = document.getElementById('guildNameInput').value.trim();
      const tag = document.getElementById('guildTagInput').value.trim().toUpperCase();
      const icon = document.getElementById('guildIconInput').value.trim() || '🛡️';
      const msgEl = document.getElementById('guildCreateMsg');
      msgEl.textContent = 'Creating…'; msgEl.classList.remove('is-err');
      let res;
      try{ res = await createGuild(name, tag, icon); }catch(err){ res = {error: netErrText(err)}; }
      if(res.error){
        msgEl.textContent = res.error; msgEl.classList.add('is-err');
        showToast(res.error, 'error');
        if(res.halfDone) loadGuildBrowseList();
        return;
      }
      myGuild=null; myGuildMembers=null;
      loadMyGuild();
    });
    if(guildBrowseList===null) loadGuildBrowseList();
    root.querySelectorAll('[data-joinguild]').forEach(b=> b.addEventListener('click', async ()=>{
      b.disabled = true; b.textContent = 'Joining…';
      let res;
      try{ res = await joinGuild(b.getAttribute('data-joinguild')); }catch(err){ res = {error: netErrText(err)}; }
      if(res.error){ showToast(res.error, 'error'); b.disabled=false; b.textContent='Join'; return; }
      myGuild=null; myGuildMembers=null;
      loadMyGuild();
    }));
  }
}
function savePersonal(p){ try{ localStorage.setItem(PERSONAL_KEY, JSON.stringify(p)); }catch(e){} try{ livePushProgress(true); }catch(e){} }
function aboutYouHTML(){
  const p = loadPersonal(); const [bm, bd] = (p.birthday || '').split('-').map(Number);
  return `<div class="ay-row"><span>🎂 Birthday</span><select id="ayBMonth" aria-label="Birthday month"><option value="">Month</option>${MONTHS.map((m, i)=> `<option value="${i+1}" ${bm===i+1?'selected':''}>${m}</option>`).join('')}</select>
      <select id="ayBDay" aria-label="Birthday day"><option value="">Day</option>${Array.from({length:31}, (_, i)=> `<option value="${i+1}" ${bd===i+1?'selected':''}>${i+1}</option>`).join('')}</select></div>`;
}
function collectionStats(){
  const defs = getCardDefs();
  const ids = Object.keys(defs).filter(id=> { const d = defs[id]; return d && !d.token && !d.test && !d.hero && d.cardType !== 'materia' && !isHofVariant(d) && !d.derivedFrom && !(SPELLS_SHELVED && d.cardType === 'spell'); });
  const owned = ids.filter(id=> (!defs[id].locked && !isCardHiddenForPlayer(defs[id])) || (myCardCopies[id]||[]).length);
  const levelSum = owned.reduce((t, id)=> t + getCardLevel(id), 0);
  const SKINS_PER_CARD = 2;
  const skins = owned.length + owned.filter(id=> (myCardCopies[id]||[]).some(c=> c && c.foil)).length;
  return {total: ids.length, owned: owned.length, levelSum, levelMax: ids.length*10, skins, skinTotal: ids.length*SKINS_PER_CARD};
}
function myFactionPackIdSafe(){ try{ const f = loadFactionChoice(); return f === 'hummingbirds' ? 'hummingbird' : 'otter'; }catch(e){ return 'otter'; } }
function res4TrailSave(st){ try{ localStorage.setItem(RES4_TRAIL_KEY, JSON.stringify(st)); }catch(e){} }
function res4TrailOnCounter(counter, q){
  const st = res4TrailState();
  if(counter === 'wins' && st.winDay !== st.day){ st.winDay = st.day; res4TrailEarn(st, TRAIL_FIRST_WIN, 'ui.res4-why-win'); }
  res4TrailPayChallenges(st, q);
}
function res4TrailRewardParts(r){
  const out = [], cur = k=> (CURRENCY_META[k] || {});
  ['gold', 'dust', 'kibble', 'metal'].forEach(k=>{ if(r[k]) out.push({k, icon: k === 'gold' ? '🍁' : cur(k).glyph || '', n: r[k], name: r[k] + ' ' + (window.i18 ? i18(cur(k).label || k) : (cur(k).label || k))}); });
  if(r.kit) out.push({k:'kit', icon:'🧰', n: r.kit, name: TX('ui.res4-rw-kit', {n: r.kit})});
  if(r.capsule) out.push({k:'capsule', icon:'🔋', n: 0, name: TX('ui.res4-rw-capsule', {n: ENERGY_CAPSULE_AMOUNT})});
  if(r.ticket) out.push({k:'ticket', icon:'🎫', n: 0, name: TX('ui.res4-rw-ticket')});
  if(r.pack){ const p = getShopPacks().find(x=> x.id === res4PackTierId()) || {}; out.push({k:'pack', icon: p.icon || '📦', n: 0, name: TX('ui.res4-rw-pack', {name: p.name || ''})}); }
  if(r.faction){ const f = FACTION_PACKS[myFactionPackIdSafe()] || {}; out.push({k:'faction', icon: f.icon || '🦦', n: 0, name: f.name || TX('ui.res3-lt-faction')}); }
  if(r.chest){ const p = getShopPacks().find(x=> x.id === 'silver') || {}; out.push({k:'chest', icon: p.icon || '🐚', n: 0, name: TX('ui.res4-rw-chest', {name: p.name || ''})}); }
  if(r.title) out.push({k:'title', icon:'🏷️', n: 0, name: TX('ui.res4-rw-title')});
  return out;
}
function res4TrailGrantPack(kind){
  if(!armouryOpen()){ holdPackForArmoury({kind:'res4trail', id: kind}); return; }
  if(kind === 'faction'){ grantFactionPack(myFactionPackId(), 1); return; }
  const base = getShopPacks().find(p=> p.id === (kind === 'chest' ? 'silver' : res4PackTierId())); if(!base) return;
  const name = kind === 'bonus' ? TX('ui.res4-trail-chest') : TX('ui.res4-tr-pack-name', {name: base.name});
  const pack = Object.assign({}, base, {cards: kind === 'chest' ? 5 : 3, metal:0, kroon:0, endReward:true, name});
  const o = purchasePackOnce(pack, true, {newFirst: true, gated: true}); if(!o) return;
  saveCurrencies(); if(o.leveledId) saveCardLevels(); try{ bumpQuestCounter('packsOpened', 1); }catch(e){}
  queuePackReveal(pack, o);
}
function res4TrailRefreshBadges(){
  const n = res4TrailOpen() ? res4TrailClaimable() : 0;
  document.querySelectorAll('[data-trail-badge]').forEach(el=>{ el.querySelectorAll('.home-badge').forEach(b=> b.remove()); if(n > 0){ const s = document.createElement('span'); s.className = 'home-badge'; s.textContent = n; el.appendChild(s); } });
}
function res4TrailStopHTML(t, st, reached){
  const parts = res4TrailRewardParts(TRAIL_FREE[t - 1] || {}), got = st.claimed.includes(t), ready = t <= reached && !got;
  const label = parts.map(p=> p.name).join(' + '), state = got ? 'is-got' : ready ? 'is-ready' : t <= reached + 1 ? 'is-next' : 'is-ahead';
  const big = [5, 10, 15, 20, 25, 30].includes(t);
  return `<button type="button" class="tr-stop ${state}${big ? ' is-big' : ''}${res4TrailPick === t ? ' is-picked' : ''}" data-tr-tier="${t}" style="grid-column:${t + 1}" title="${escapeAttr(TX('ui.res4-tr-tier', {n: t}) + ': ' + label)}" aria-label="${escapeAttr(TX('ui.res4-tr-tier', {n: t}) + ': ' + label + (got ? ' · ' + TX('ui.res4-tr-got') : ready ? ' · ' + TX('ui.res4-tr-claim') : ''))}">
    <span class="tr-stop-ico" aria-hidden="true">${parts.map(p=> `<i>${p.icon}</i>`).join('')}</span>${parts[0] && parts[0].n ? `<b class="tr-stop-n" aria-hidden="true">${parts[0].n}</b>` : ''}${got ? '<span class="tr-tick" aria-hidden="true">✓</span>' : ''}</button>`;
}
async function net1RefreshFriendsSeen(force){
  if(!sbClient || !Social.ready || (!force && Date.now() - (Social.seenAt || 0) < 60000)) return;
  Social.seenAt = Date.now();
  const ids = socialBuckets().friends.map(f=> f.other.id).filter(Boolean);
  try{
    for(let i = 0; i < ids.length; i += 100){
      const { data, error } = await sbClient.from('profiles').select('id, last_seen_at').in('id', ids.slice(i, i + 100));
      if(error) return;
      (data || []).forEach(p=>{ const c = Registry.users._cache.get(p.id); if(c) c.last_seen_at = p.last_seen_at; });
    }
  }catch(e){ return; }
  Social.online = net1OnlineFromSeen(ids.map(id=> Registry.users._cache.get(id)), Date.now());
  if(currentTab==='friends') renderFriendsListOnly();
}
async function cancelMyInvite(){
  const inv = Social.outgoingInvite; if(!inv) return;
  Social.outgoingInvite = null; clearTimeout(myInvitePoll);
  let err = null;
  try{ ({ error: err } = await sbClient.rpc('cancel_match_invite', {p_id: inv.id})); }catch(e){ err = e; }
  if(err){ Social.outgoingInvite = inv; pollMyInvite(); showToast(TX('toast.couldn-t-cancel-the-invite', {err: netErrText(err)}), 'error'); }
  if(currentTab==='friends') renderFriends();
}
async function socialLoadInvites(){
  if(!Social.ready) return;
  const since = new Date(Date.now() - 15*60000).toISOString();
  const { data } = await sbClient.from('match_invites').select('*').eq('to_id', cloudUserId).eq('status','pending').gte('created_at', since).order('created_at', {ascending:false});
  Social.incomingInvites = data || [];
  await Registry.users.get(Social.incomingInvites.map(i=>i.from_id));
  refreshFriendsBadge();
  showInviteBanner();
}
function conquestShaderHost(){ return document.getElementById('conquestLayout') || document.getElementById('conquestCanvas'); }
function mapHeadlineHTML(map){
  const dl = isDailyDungeonMap(map) ? dungeonTicketLineHTML(map) : '';
  if(!mapHeadFolded(map)) return `<div class="conquest-scrim conquest-headline"><h3>${map.icon} ${map.name}</h3><p class="panel-sub">${map.blurb}</p>${dl}</div>`;
  const tip = TX(mapHeadOpen ? 'ui.econ3-head-hide' : 'ui.econ3-head-show');
  return `<div class="conquest-scrim conquest-headline is-chip ${mapHeadOpen ? 'is-open' : ''}"><h3 class="cqh-h"><button type="button" class="cqh-chip" aria-expanded="${mapHeadOpen}" title="${escapeAttr(tip)}" aria-label="${escapeAttr(map.name + ' · ' + tip)}"><span class="cqh-ico" aria-hidden="true">${map.icon}</span><span class="cqh-name">${map.name}</span><span class="cqh-caret" aria-hidden="true">▾</span></button></h3><p class="panel-sub">${map.blurb}</p>${dl}</div>`;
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
function rankText(sh, place){
  const L = BramblewoodRank.config().ladder;
  if(!sh || sh.placement || sh.lv === 0) return '?';
  if(sh.top) return _t(L.top.name) + (place ? ' #' + place : '');
  return _t(L.names[sh.tier - 1]) + (sh.step ? ' ' + sh.step : '');
}
function rankGone(kind, s, g){
  const out = g.free ? {note: 'gone-free', n: g.n | 0, max: g.max | 0} : g.delta == null ? {note: 'gone-place'} : {note: 'gone', d: Math.round(g.delta)}; rankLast(kind, s, out);
  try{ showToast(rankNoteText(out), g.free ? 'ok' : 'warn'); }catch(e){}
}