
function icoParts(s){ s = String(s || ''); if(s.length < 2 || typeof Intl === 'undefined' || !Intl.Segmenter || /^\p{Extended_Pictographic}\uFE0F?$/u.test(s)) return [s]; const g = [...(icoSeg || (icoSeg = new Intl.Segmenter(undefined, {granularity:'grapheme'}))).segment(s)].map(x=> x.segment);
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
function sk1Patch(list, key, patch){ const p = list.find(x=> x.key === key); if(p) Object.assign(p, patch); else if(patch && typeof patch.label === 'string') list.push(Object.assign({key}, patch)); else console.warn('sk1Patch: no skill ' + key); }
function thrNApp(k, e){ const v = e && e[k]; return (v === true || v == null || !(Number(v) > 0)) ? THR_APP[k].n : Math.round(Number(v)); }
function eng25TideN(e){ const v = e && e.tide; return (v === true || !v) ? 1 : Math.max(1, Math.floor(Number(v)) || 1); }
function editionRootId(d){ return (d && d.hallOfFame && d.hallOfFame.baseId) || (d && d.id); }
function cardFrameArch(d, kind){
  if(!d || (kind !== 'unit' && kind !== 'structure') || d.cardType === 'materia' || d.cardType === 'equipment') return null;
  let key = null; try{ key = cardArchetypeKey(d); }catch(e){}
  return key && CARD_ARCH_FRAMES[key] ? key : null;
}
function stunRounds(v){ const n = v === true ? 1 : Number(v) || 0; return n > 5 ? 1 : Math.max(1, Math.round(n)); }
function ui27Ungated(k){ return ui27UngatedSkills().has(k) || ui27OwnedWithSkill(k); }
function skillRevealState(){ try{ const s = JSON.parse(localStorage.getItem(SKILL_REVEAL_KEY) || '{}') || {}; return {maxMap: Number.isFinite(Number(s.maxMap)) && s.maxMap != null ? Number(s.maxMap) : -1, keys: Array.isArray(s.keys) ? s.keys.slice() : [], fresh: Array.isArray(s.fresh) ? s.fresh.slice() : []}; }catch(e){ return {maxMap:-1, keys:[], fresh:[]}; } }
function revealAfterMet(ra){ if(!ra) return true; if(typeof adminModeEnabled !== 'undefined' && adminModeEnabled) return true;
  try{
    if(ra.map && !(typeof conquestMapCleared === 'function' && conquestMapCleared(ra.map))) return false;
    if(ra.mapNum != null){ const n = Number(ra.mapNum); if(!(loadConquestProgress().completed||[]).some(id=>{ const mid = String(id).split(':')[0]; const em = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS.find(x=> x.id === mid) : null; if(em && em.endless && !em.sub) return false;   const k = mapNumberOf(mid); return k != null && k >= n; })) return false; }
  }catch(e){ return false; }
  return true; }
function cardName(id){ const d = getCardDefs()[id]; return d ? `${d.icon} ${d.name}` : id; }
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
function bwLoopWake(wasHidden){ BW_LOOPS.forEach(L=> L.wake(wasHidden)); }
function cardDataIntact(){ return !BUILD_CARD_HASH || BUILD_CARD_HASH.startsWith('__') || !baselineCardHash() || baselineCardHash() === BUILD_CARD_HASH; }
function packTierOfMapNumber(n){ if(n == null || !(n >= 0)) return null; const p = PACK_SCHEDULE.find(x=> n >= x.from && n <= x.to); return p ? p.pack : PACK_SCHEDULE[PACK_SCHEDULE.length - 1].pack; }
function packListSkipped(m){ return !m || m.id === 'mtut' || !!m.endless || !!m.tower || !!m.reserved; }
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
function rw3IsReward(d){ return !!d && !!rw3State && rw3Keys().length > 0 && !!rw3MapOf(d.derivedFrom || d.id); }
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
function cloudCardData(r){ const d = cloudCardData0(r); if(d && d.source && d.source.kind === 'map' && typeof d.source.node === 'string'){ const k = migrateNodeKey(d.source.id, d.source.node); if(k !== d.source.node) return Object.assign({}, d, {source: Object.assign({}, d.source, {node: k})}); } return d; }
function cloudCardData0(r){ return keepNewBaselineFields(r && r.id, dropCataphractOnReady(r && r.id, cloudCardData00(r))); }
function cloudCardData00(r){
  const d0 = r && r.data; if(!d0 || !d0.__patch) return migrateWorthyToBounty(dropStaleArtPath(r && r.id, d0));
  const d = d0;
  const base = CARD_DEFS_BASELINE[r.id]; if(!base) return null;
  const out = Object.assign({}, base);
  Object.keys(d).forEach(k=>{ if(k !== '__patch' && k !== '__ledger') out[k] = d[k]; });
  return migrateWorthyToBounty(out);
}
function battleMusicVolume(){ return musicLevel(BATTLE_MUSIC_KEY, 0.6); }
function pl2ResultsPhase(){ try{ const m = typeof matchState !== 'undefined' ? matchState : null, tab = typeof currentTab !== 'undefined' ? currentTab : null;
  const w = document.getElementById('appWrap'); return !!(m && m.over && tab === 'play' && w && w.classList.contains('in-match') && m.mode !== 'sandbox' && !m.testKit); }catch(e){ return false; } }
function eng27FortOf(side){ const m = matchState; if(!m || (side !== 'A' && side !== 'B')) return null; if(m.eng27Fort && m.eng27Fort[side] !== undefined) return m.eng27Fort[side]; const pl = m.players && m.players[side === 'A' ? 1 : 2]; return (pl && pl.eng27Fort) || null; }
function uiStickyNoText(o){ const out = Object.assign({}, o || {}); UI_STICKY_TEXT_KEYS.forEach(k=> delete out[k]); return out; }
function uiSticky(page){ const o = uiStickyAll()[page]; return o && typeof o === 'object' ? uiStickyNoText(o) : {}; }
function fxStyle(){
  if(fxStyleCache) return fxStyleCache;
  let v = null; try{ v = localStorage.getItem(FX_STYLE_KEY); }catch(e){}
  return (fxStyleCache = FX_STYLES.includes(v) ? v : 'classic');
}
function syncSceneFx(bf){
  if(!bf) return; const want = bf.classList.contains('map-mabyss') ? 'abyss' : bf.classList.contains('map-marena') ? 'arena' : bf.classList.contains('map-mpd') ? 'paledesert' : null;
  let el = bf.querySelector(':scope > .scene-fx'); if(el && el.dataset.k !== want){ el.remove(); el = null; }
  if(!want || el) return;
  el = document.createElement('div'); el.className = 'scene-fx scene-' + want; el.dataset.k = want; el.setAttribute('aria-hidden', 'true');
  const fall = Math.round((bf.clientHeight || 600) + 16);
  el.innerHTML = want === 'abyss' ? '<i class="ab-murk"></i>' + Array.from({length:16}, (_, k)=> `<i class="ab-dot" style="left:${(k * 37 + 11) % 100}%; --fall:${fall}px; animation-duration:${14 + (k * 7) % 13}s; animation-delay:-${(k * 3.7) % 20}s; opacity:${(.35 + ((k * 13) % 6) / 10).toFixed(2)}"></i>`).join('')
    : want === 'paledesert' ? '<i class="pd-sun"></i><i class="pd-haze" style="top:38%"></i><i class="pd-haze" style="top:68%; animation-delay:-5s"></i>'
    : '<i class="ar-bunting"></i>';
  bf.insertBefore(el, bf.firstChild);
}
function equipTimeBadgeHTML(d){ if(!d || d.cardType !== 'equipment') return '';
  const n = equipTimeOf(d), tip = TX('ui.c3-equip-time', {n}) + (d.equip && d.equip.tamperProof ? ' · ' + TX('ui.c3-tamper') : ''), spin = (()=>{ try{ return reducedMotion(); }catch(e){ return true; } })() ? '' : 'animation:c3EqSpin 6s linear infinite;';
  return `<span class="c3-eq-time" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}" role="img" style="position:absolute; z-index:5; top:3px; right:3px; display:flex; align-items:center; gap:1px; padding:1px 4px; border-radius:9px; background:#1d1a14d9; color:#ffe7a8; font:700 clamp(8px, 9cqw, 12px)/1.2 system-ui, sans-serif; box-shadow:0 0 0 1px #c9a24a;"><span style="display:inline-block; ${spin}">⚔️</span>${n}${d.equip && d.equip.tamperProof ? '🔒' : ''}</span>`; }
function nmRefit(){ document.querySelectorAll('.nm[data-est]').forEach(el=>{ const t = document.createElement('div'); t.innerHTML = nmHTML(el.dataset.est); const f = t.firstChild, s = el.querySelector('.nmt');
  if(f.dataset.est !== undefined) return;
  ['--nm-lw', '--nm-w'].forEach(k=> el.style.setProperty(k, f.style.getPropertyValue(k)));
  ['nm-long', 'nm-xlong'].forEach(c=> el.classList.toggle(c, f.classList.contains(c)));
  const sc = f.firstChild.style.getPropertyValue('--nm-s'); if(s){ if(sc) s.style.setProperty('--nm-s', sc); else s.style.removeProperty('--nm-s'); }
  delete el.dataset.est; }); }
function nmPartsEm(parts){ let em = 0; for(const p of (parts || [])){ const m = /data-n="(\d+)"/.exec(p); em += m ? (+m[1] > 4 ? 2.1 : .9 * (+m[1]) + .35) : 1.3 * [...String(p).replace(/<[^>]*>/g, '')].length; } return Math.round((em * 1.04 + .2 * Math.max(0, (parts || []).length - 1)) * 100) / 100; }
function amendCls(now, own){ now = Number(now)||0; own = Number(own)||0; return now > own ? 'amend-up' : now < own ? 'amend-down' : ''; }
function cfNum(n, c){ c = [c, String(n).length > 2 ? 'd3' : ''].filter(Boolean).join(' '); return c ? `<span class="${c}">${n}</span>` : String(n); }
function pitchYieldBadgeHTML(d){
  if(!d || !d.id) return '';
  const {resource, amount} = pitchYieldOf(d.id);
  if(resource==='lumber' && amount===1) return '';
  if(resource!=='lumber' && !(amount>0)) return '';
  return `<div class="pitchbadge" title="Gives a bonus discard reward — open the card for details">🏆</div>`;
}
function triggerIsOff(t, live, d){ return !!(live && (live.wait>0 || live.stunned || live.frozen>0 || live.asleep>0) && !t.whileWaiting && !(d && d.effects && d.effects.primed) && !TRIGGER_ALWAYS_ON.has(t.on)); }
function eng28PipHandled(k){ if(eng28PipSeen.has(k)) return eng28PipSeen.get(k);
  if(eng28PipSrc == null){ try{ eng28PipSrc = (String(abilityBadges) + String(triggerBadges) + JSON.stringify(CHIP_FALLBACK_SKILLS)).replace(/\bk\.k === '[^']*'/g, ''); }catch(e){ eng28PipSrc = ''; } }
  const esc = k.replace(/[$]/g, '\\$'), r = new RegExp('\\be\\.' + esc + '\\b|[\'"]' + esc + '[\'"]').test(eng28PipSrc); eng28PipSeen.set(k, r); return r; }
function eng28GenericPips(e, out, bopts, n1){
  try{ const params = (typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget.PARAMS) || [];
    Object.keys(e || {}).forEach(k=>{ const v = e[k]; if(k === 'triggers' || !skillValOn(v) || ENG28_PIP_OPT_OUT.has(k) || params.includes(k) || UI18_NOT_SKILL.has(k)) return;
      const p = skillDefOf(k); if(!p || !p.label || p.retired || p.hidden || p.reserved) return;
      if(eng28PipHandled(k)) return;
      if(k === 'leader' && eng28DeckLeaderLive(bopts)) return;
      if(out.some(h=> String(h).includes(`data-ik="${k}"`) || String(h).includes(`ab-${k}"`))) return;
      const num = typeof v === 'number' || /^\d+$/.test(String(v)) ? n1(v) : '', tip = eng28PipTip(k, v, e, num);
      out.push(`<span class="ab-sk eng28-pip" data-sk="${k}" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">${iconHTML(k, SKILL_ICON[k] || '✦')}${num}</span>`); });
  }catch(err){}
}
function nodeFirstPackCardIds(mapId, nodeKey){
  let node = null; try{ node = (findConquestNode(mapId, nodeKey) || {}).node; }catch(e){}
  const v = node && node.firstCard != null ? node.firstCard : SKIRMISH_FIRST_PACK_CARDS[mapId + ':' + nodeKey], defs = getCardDefs();
  return [].concat(v || []).filter(id=> defs[id] && !isUnattainable(defs[id]) && !isEquipmentDef(defs[id]) && !isEasterEgg(defs[id]));
}
function cloudMe(uid, cols){ return sbClient.from('profiles').update({last_seen_at: new Date().toISOString()}).eq('id', uid).eq('invites.status', 'pending').gte('invites.created_at', cloudSince()).select(cols).maybeSingle(); }
function nameLongEnough(name){ return Array.from(String(name || '').trim()).length >= NAME_MIN_LEN; }
function net1Stable(v){ return Array.isArray(v) ? '[' + v.map(net1Stable).join(',') + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).sort().map(k=> JSON.stringify(k) + ':' + net1Stable(v[k])).join(',') + '}' : JSON.stringify(v === undefined ? null : v); }
function net1CardSeed(rows){ const m = net1CardSent(); m.clear(); (rows || []).forEach(r=>{ if(r && r.card_id) m.set(r.card_id, net1CardRowKey(r)); }); }
function cloudPushDecks(now){
  if(!sbClient || !isSignedIn()) return;
  if(!cloudSyncSettled()){ deckSyncDirty = true; return; }
  deckSyncDirty = true; setDeckSyncState('syncing');
  if(deckSyncTimer){ clearTimeout(deckSyncTimer); deckSyncTimer = null; }
  if(now) return deckSyncFlush();
  deckSyncTimer = setTimeout(()=>{ deckSyncTimer = null; deckSyncFlush(); }, DECK_SYNC_DEBOUNCE_MS);
}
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
      const { data, error } = await (reason === 'load' ? cloudAnswer('decks', uid) : CLOUD_ASK.decks(uid));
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
function fix3SignupPending(uid){ try{ const v = localStorage.getItem(FIX3_SIGNUP_PENDING_KEY); return !!v && !!uid && v === String(uid); }catch(e){ return false; } }
function fix3AuthRedirectUrl(){ try{ return BW.packed ? BW_SITE :   location.href.split('#')[0].split('?')[0]; }catch(e){ return undefined; } }
function showSignInBanner(){
  hideSignInBanner();
  const bar = document.createElement('div');
  bar.id = 'signInBanner';
  bar.className = 'signin-banner';
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', 'Sign in reminder');
  bar.innerHTML = `<span class="signin-banner-text">🌰 Sign in to keep your progress safe and play online.</span>
    <span class="signin-banner-actions">
      <button type="button" class="btn small google-btn" id="signInBannerGoogle">🔵 Sign in with Google</button>
      <button type="button" class="btn small ghost" id="signInBannerLater">It's okay</button>
    </span>`;
  document.body.appendChild(bar);
  document.body.classList.add('has-signin-banner'); document.body.style.setProperty('--signin-h', (bar.offsetHeight + 90) + 'px');
  requestAnimationFrame(()=> bar.classList.add('show')); stackSync();
  try{ fxHook('banner', bar); }catch(e){}
  document.getElementById('signInBannerLater').addEventListener('click', ()=>{ try{ sessionStorage.setItem('bw_signin_later', '1'); }catch(e){} hideSignInBanner(); });
  document.getElementById('signInBannerGoogle').addEventListener('click', async ()=>{
    try{ await cloudSignInWithGoogle(); }
    catch(err){ showToast((err && err.message) || TX('toast.google-sign-in-failed-try-again'), 'error'); }
  });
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
function pitchAllowedIn(m){ return m && m.puzzle ? false   : !m || m.mode==='sandbox' || m.adminTest || adminModeEnabled || pitchingUnlocked(); }
function lifetimeDuplicates(id){ return Math.max(myCardDupsLifetime[id]|0, Math.max(0, (myCardCopies[id]||[]).filter(c=> !(c && c.m)).length - 1)); }
function copyBaseLevelOf(id){ return cardBaseLevel(copyBaseDef(id)); }
function copyOrder(id){ const a = myCardCopies[id] || []; return a.map((c, i)=> i).sort((x, y)=> copyLevel(id, a[y]) - copyLevel(id, a[x]) || copyFoilRank(a[y]) - copyFoilRank(a[x]) || x - y); }
function copyCreditOf(c){ const cr = (c && c.cr) || {}; return {dust: Math.max(0, cr.dust|0), gold: Math.max(0, cr.gold|0)}; }
function copyModelOn(){ try{ return ensureCopyModel(); }catch(e){ return false; } }
function copyRekey(id, c, u){ const old = c.uid; c.uid = u; if(!old || old === u) return;
  const m = typeof myCardSockets !== 'undefined' && myCardSockets[id]; if(m && m[old] != null && m[u] == null){ m[u] = m[old]; delete m[old]; try{ saveCardSockets(); }catch(e){} }
  try{ const p = typeof deckLooksAll === 'function' && deckLooksAll()['~picks']; if(p && Array.isArray(p[id]) && p[id].includes(old)){ p[id] = p[id].map(x=> x === old ? u : x); saveDeckLooks(); } }catch(e){} }
function adminAllowed(){ if((LAUNCH_BUILD || BW.packed  ) && !isDevHost()) return false; return isDevHost() || (typeof cloudCardAdmin !== 'undefined' && cloudCardAdmin === true); }
function applyCloudForgeTiers(r){ const ed = (r.deleted || !r.data) ? {} : (r.data.edits || {}); try{ localStorage.setItem(FORGE_TIER_EDITS_KEY, JSON.stringify(ed)); }catch(e){} applyForgeTierEdits(ed); }
function migrateRenamedCardIds(){
  Object.entries(CARD_ID_RENAMED).forEach(([from, to])=>{ try{
    if(myCardCopies[from]){ myCardCopies[to] = (myCardCopies[to] || []).concat(myCardCopies[from]); delete myCardCopies[from]; saveCardCopies(); }
    if(myUnlockedCardIds.has(from)){ myUnlockedCardIds.delete(from); myUnlockedCardIds.add(to); saveUnlockedCardIds(true); }
    if(myCardLevels[from] != null){ myCardLevels[to] = Math.max(myCardLevels[to] || 0, myCardLevels[from]); delete myCardLevels[from]; saveCardLevels(true); }
    if(myDeckCounts && myDeckCounts[from]){ myDeckCounts[to] = (myDeckCounts[to] || 0) + myDeckCounts[from]; delete myDeckCounts[from]; try{ localStorage.setItem('bramblewood_arena_deck', JSON.stringify(myDeckCounts)); }catch(e){} }
  }catch(e){} });
}
function ownedDropCastles(){ try{ return new Set(JSON.parse(localStorage.getItem(CASTLES_OWNED_KEY)||'[]')); }catch(e){ return new Set(); } }
function mapEnderNodeOf(mapId){ const m = CONQUEST_MAPS.find(x=> x.id===mapId); return m ? (m.nodes.find(n=> n.ender) || m.nodes.find(n=> n.kind==='boss' || n.kind==='finalboss') || null) : null; }
function castleLevelOf(id){ return Math.max(0, Math.min(CASTLE_LIMIT_MAX, (myCastleLevels && myCastleLevels[id])|0)); }
function getActiveDeck(){ return myDecks.find(d=>d.id===activeDeckId) || myDecks[0]; }
function heroLevelOf(h){ const st = heroXpState(h); return {level: st.level, into: Math.floor(st.into), need: st.need}; }
function saveCardEnchants(){ try{ localStorage.setItem('bramblewood_enchants_v1', JSON.stringify(myCardEnchants)); }catch(e){} }
function saveCardSockets(){ try{ invalidateCardDefs(); }catch(e){} try{ localStorage.setItem(SOCKETS_KEY, JSON.stringify(myCardSockets)); }catch(e){} }
function cardHasSocket(d){ return socketSlotsOf(d) > 0; }
function socketSlotsOf(d){ if(!d || d.token || d.hero || d.cardType   || d.field || (d.attack == null && d.health == null)) return 0;
  return (SOCKET_RANKS.includes(socketRankOf(d)) ? 1 : 0) + socketExtraOf(d); }
function socketsNormalize(id){
  const m = myCardSockets[id]; if(!m) return m; const a = myCardCopies[id] || [], have = new Set(a.map(c=> c && c.uid).filter(Boolean));
  let changed = false;
  Object.keys(m).forEach(u=>{ if(!gemValid(m[u])){ delete m[u]; changed = true; } });
  const orphans = Object.keys(m).filter(u=> !have.has(u));
  if(orphans.length && a.length){ const order = copyOrder(id);
    orphans.forEach(u=>{ const i = order.find(k=> a[k] && a[k].uid && !m[a[k].uid]); if(i == null) return; m[a[i].uid] = m[u]; delete m[u]; changed = true; }); }
  if(!Object.keys(m).length){ delete myCardSockets[id]; changed = true; }
  if(changed) saveCardSockets();
  return myCardSockets[id];
}
function copySocketGem(id, uid){ const m = myCardSockets[id]; const k = m && uid ? m[uid] : null; return k && gemValid(k) ? k : null; }
function socketGemOfBest(id){ socketsNormalize(id); const a = myCardCopies[id] || [], i = bestCopyIdx(id); return i >= 0 ? socketGemOfCopy(id, a[i]) : null; }
function socketGemByUid(uid){ if(!uid) return null; for(const id in myCardSockets){ const k = myCardSockets[id] && myCardSockets[id][uid]; if(k && gemValid(k)) return k; } return null; }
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
function nav1PlayPage(){ return ['raid','dungeons'].includes(playSubTab) ? 'dr' : playSubTab === 'arena' ? 'arena' : 'conquest'; }
function loadAsyncRun(){ try{ const r = JSON.parse(localStorage.getItem(ASYNC_RUN_KEY)||'null'); return r && typeof r.wins==='number' ? r : null; }catch(e){ return null; } }
function myGhostOwnerId(){ return cloudUserId || 'local-player'; }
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
function sf1ProgressMarkOf(uid, any){ let v = null; try{ v = JSON.parse(localStorage.getItem(SAVEFAST1_PROGRESS_KEY) || 'null'); }catch(e){} v = v || sf1Mem;
  return v && uid && v.uid === uid && typeof v.at === 'string' && v.at && (any || (v.k && !(v.x || []).some(n=> PROGRESS_KEYS.includes(n)))) ? v : null; }
function livePushProgress(force){
  if(!liveCanWrite()) return;
  if(!cloudSyncSettled()){ LiveData.progressPushPending = true; return; }
  const snap = progressSnapshot(), h = snapshotHash(snap);
  if(!force && h===LiveData.progressPushedHash) return;
  if(Date.now() - sf1Busy < 8000){ sf1Again = true; return; }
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
  const forget = ok=>{ if(ok !== true) LiveData.progressPushedHash = null; sf1Busy = 0; if(sf1Again){ sf1Again = false; livePushProgress(false); } };
  sf1Busy = now; sf1ProgressSend(uid, snap, h, now, shrinkOk).then(forget, forget);
}
function storyClearDock(){ if(loadTutorialDone() && loadTutorial2Done()){ dialogueEpoch++; try{ if(dialogueAdvance) dialogueAdvance(false); }catch(e){} const dl = document.querySelector('#dialogueDock .dlg-lines'); if(dl) dl.replaceChildren(); } }
function dlgDropStale(){ if(dlgStale && dlgStale()){ dialogueEpoch++; if(dialogueAdvance) dialogueAdvance(false); const dl = document.querySelector('#dialogueDock .dlg-lines'); if(dl) dl.replaceChildren(); } }
function dialogueDock(){
  let dock = document.getElementById('dialogueDock');
  if(!dock){
    dock = document.createElement('div'); dock.id = 'dialogueDock'; dock.className = 'dialogue-dock'; dock.setAttribute('aria-live','polite');
    dock.innerHTML = `<button type="button" class="dlg-hide" title="Hide the conversation" aria-label="Hide the conversation">▾</button><button type="button" class="dlg-chip" title="Show the conversation" aria-label="Show the conversation">💬<b></b></button><div class="dlg-lines" id="dialogueLines"></div>`;
    document.body.appendChild(dock);
    let idleTimer = 0;
    const wake = ()=>{ dock.classList.remove('is-idle'); clearTimeout(idleTimer); idleTimer = setTimeout(()=> dock.classList.add('is-idle'), 20000); };
    dock._wake = wake; wake();
    const setCollapsed = on=>{ dialogueDockCollapsed = on; dock.classList.toggle('is-collapsed', on); if(!on) dock.querySelector('.dlg-chip b').textContent = ''; wake(); };
    dock._setCollapsed = setCollapsed;
    dock.querySelector('.dlg-hide').onclick = ()=> setCollapsed(true);
    dock.querySelector('.dlg-chip').onclick = ()=> setCollapsed(false);
    dock.classList.toggle('is-collapsed', dialogueDockCollapsed);
    const lines = dock.querySelector('.dlg-lines');
    new MutationObserver(muts=>{
      stackLater();
      dock.classList.toggle('has-lines', lines.children.length > 0);
      const max = dialogueMaxLines(); while(lines.children.length > max) lines.firstElementChild.remove();
      const chipB = dock.querySelector('.dlg-chip b');
      if(!lines.children.length) chipB.textContent = '';
      if(muts.some(mu=> mu.addedNodes.length)) wake();
      dock.classList.toggle('has-question', !!lines.querySelector('.dlg-to-you'));
    }).observe(lines, {childList:true, subtree:true, attributes:true, attributeFilter:['class']});
    let peekTimer = 0;
    const overLine = (x, y)=> [...lines.children].some(el=>{ const r = el.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; });
    const peek = (on, ms)=>{ clearTimeout(peekTimer); dock.classList.toggle('is-peek', on); if(on && ms) peekTimer = setTimeout(()=> dock.classList.remove('is-peek'), ms); };
    document.addEventListener('pointermove', e=>{ if(e.pointerType !== 'mouse' || !lines.children.length) return; const t = e.target; if(t && t.closest && t.closest('.dlg-reply, .dlg-hide, .dlg-chip')) return peek(false); peek(overLine(e.clientX, e.clientY)); }, {passive:true});
    document.addEventListener('pointerdown', e=>{ if(e.pointerType === 'mouse' || !lines.children.length) return; const t = e.target; if(t && t.closest && t.closest('.dlg-reply, .dlg-hide, .dlg-chip')) return; if(overLine(e.clientX, e.clientY)) peek(true, 2500); }, {passive:true, capture:true});
    let dragTimer = 0;
    const endDrag = ()=>{ clearTimeout(dragTimer); dock.classList.remove('is-dragging'); };
    document.addEventListener('dragstart', ()=>{ dock.classList.add('is-dragging'); clearTimeout(dragTimer); dragTimer = setTimeout(endDrag, 8000); }, true);
    ['dragend','drop','pointerup','pointerdown','touchend','mouseup'].forEach(ev=> document.addEventListener(ev, endDrag, true));
    document.addEventListener('mouseleave', ()=> peek(false));
    window.addEventListener('blur', ()=>{ peek(false); endDrag(); });
    dock.addEventListener('pointerdown', wake, true);
    document.addEventListener('click', e=>{ if(!lines.children.length || dock.classList.contains('is-collapsed')) return; const t = e.target; if(t && t.closest && t.closest('.dlg-reply, .dlg-hide, .dlg-chip')) return; if(!overLine(e.clientX, e.clientY)) return; if(window.StoryUI && StoryUI.complete()) return; if(dialogueAdvance) dialogueAdvance(true); }, true);
  }
  return dock.querySelector('.dlg-lines');
}
function storyScenesMode(){ try{ const v = localStorage.getItem(STORY_SCENES_KEY); return STORY_SCENES_MODES.includes(v) ? v : 'full'; }catch(e){ return 'full'; } }
function storyBossPrefetch(mapId, node){ try{ if(storyBossPending(mapId, node) && window.StoryUI && StoryUI.prefetch){ const id = storyFightScriptId(mapId, node), s = id && dialogueScript(id); if(s) StoryUI.prefetch(storyStageLines(storyStageRun(s))); } }catch(e){} }
function storyBaronBark(m){
  if(!m || !m.conquestNode || m.conquestNode.mapId !== 'mf' || m.conquestNode.nodeId !== '1-5') return;
  const g = bossGimmickDefOf('thistlePrick'), r = matchFieldRules(m) || {}, E = m.engine, side = r.bossSide === 'A' ? 'A' : 'B';
  const due = !m.over && !m.resolving && !!g && r.bossGimmick === 'thistlePrick' && storyBaronDue(m.round || 1, g.every);
  document.querySelectorAll('.s1l-prick').forEach(x=> x.classList.remove('s1l-prick'));
  if(!due || !E || !E.allBoardCards) return;
  const foe = m.players && m.players[side === 'A' ? 2 : 1], mine = foe ? E.allBoardCards(foe).filter(x=> x && !x.gap && x.hp > 0) : [], top = Math.max(0, ...mine.map(x=> x.hp | 0));
  mine.filter(x=> (x.hp | 0) === top).forEach(x=>{ const el = boardCardEl(x.uid); if(el) el.classList.add('s1l-prick'); });
  if(voiceLinesMode() === 'off' || m._s1lBark === m.round) return;
  const boss = m.players && m.players[side === 'A' ? 1 : 2];
  const c = boss && E.allBoardCards(boss).find(x=> x && !x.gap && x.defId === 'thistle-baron' && x.hp > 0), el = (c && boardCardEl(c.uid)) || hqTileEl(side); if(!el) return;
  m._s1lBark = m.round; showSpeechBubble(el, s1lTx('bark'), 's1l-bark', {hold: 2.2});
}
function featureUnlocked(key){ const u = loadUnlocks(); if(key === 'backpack' && !u.pack1012){ migrateBackpack(u); } return !!u.unlocked[key]; }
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
function isCaveSubMap(map){ return !!(map && (map.cave || CAVE_SUBMAPS.has(map.id))); }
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
function wandererState(){ const day = localDayKey(); try{ const w = JSON.parse(localStorage.getItem(WANDERER_KEY)||'{}'); return w && w.day === day ? w : {day}; }catch(e){ return {day}; } }
function nodeCastleId(node){
  if(!node) return null; if(node.characterId) return node.characterId;
  const m = mapOfNode(node); if(!m) return null;
  if(!m.sub && m.id === 'm1') return null;
  const id = (m.sub && MAP_CASTLE[m.id]) || MAP_CASTLE[m.sub ? m.parent : m.id];
  return id && CHARACTER_DEFS[id] ? id : null;
}
function nodeMapNumber(node){
  if(node && node.shieldMap != null && node.shieldMap !== '' && Number.isFinite(Number(node.shieldMap))) return Math.max(0, Math.round(Number(node.shieldMap)));
  const m = mapOfNode(node); if(!m) return 0;
  if(m.shieldMap != null && Number.isFinite(Number(m.shieldMap))) return Math.max(0, Math.round(Number(m.shieldMap)));
  if(m.id === 'mtut' && node && typeof TUT_SIDE_GATE !== 'undefined' && TUT_SIDE_GATE[node.key] != null) return TUT_SIDE_GATE[node.key];
  const n = mapNumberOf(m.id); return n == null ? 0 : n;
}
function shieldRuleMult(kind){ const k = kind || 'skirmish'; return SHIELD_RULE_MULT[k] != null ? SHIELD_RULE_MULT[k] : (SHIELD_RULE_MULT[baseKind(k)] != null ? SHIELD_RULE_MULT[baseKind(k)] : 1); }
function brambleChar(ch){ return ch && Number(ch.health) > 0 ? Object.assign({}, ch, {health: brambleHp(ch.health)}) : ch; }
function castleLineText(node){ const sc = skirmishCastle(node); return `🏰 ${sc.hp} HP${sc.shield ? ` · 🔷 ${sc.shield} ${_t('Armour')}` : ''}`; }
function fightRules(mapId, node){ const r = Object.assign({}, (node && node.rules) || {}); const mid = mapId || mapIdOfNode(node);
  const f3 = mapFieldsOf(mid, node); if(f3){ MAP_FIELDS_BASE.keys.forEach(k=>{ delete r[k]; }); Object.assign(r, f3.rules); }
  if(!r.phase) r.phase = mapDayNight(mid);
  if(mid && node && !f3){ try{ const mf = (CONQUEST_MAPS.find(m=> m.id === mid) || {}).mapField; if(mf) Object.keys(mf).forEach(k=>{ if(r[k] == null) r[k] = mf[k]; }); }catch(e){} }
  if(r.misty == null && MISTY_MAPS.has(mid) && node) r.misty = true;
  if(r.misty) r.phase = 'off';
  if(r.crushingDepths) r.phase = 'off';
  if(r.tideSpout == null && node && TIDESPOUT_NODES[mid] === node.key) r.tideSpout = true;
  if(r.permaTide == null && PERMATIDE_MAPS.has(mid) && node) r.permaTide = true;
  if(r.permaTide == null && RAPIDS_MAPS.has(mid) && node){ r.permaTide = true; if(r.rapids == null) r.rapids = true; }
  if(r.wet == null && mid && wetMap(mid)) r.wet = true;
  if(r.wind == null && WINDY_MAPS[mid]) r.wind = WINDY_MAPS[mid];
  const ENG20_WIND_FROM_MAP = 30, ENG20_WIND = {heavy: 0.25, cross: 0.15};
  if(r.wind && mid && node){ const mn = mapNumberOf(mid); if(mn != null && mn >= ENG20_WIND_FROM_MAP){ if(r.heavyWind == null) r.heavyWind = ENG20_WIND.heavy; if(r.crosswind == null) r.crosswind = ENG20_WIND.cross; } }
  if(r.dark == null && DARK_MAPS.has(mid)) r.dark = DARK_MAPS.get(mid);
  if(r.highTide == null && !r.permaTide && node && /boss|elite|champion/.test(node.kind || '') && (typeof MAP_MUSIC !== 'undefined' && MAP_MUSIC[mid] === 'map_water')) r.highTide = true;
  if(VOLCANO_MAPS.has(mid) && node){ const k = node.kind || '';
    if(r.eruption == null) r.eruption = /boss/.test(k) ? 3 : /elite|champion|dungeon/.test(k) ? 2 : 0;
    if(Number(r.eruption) > 0 && !(r.volcano || r.lavaTideChance != null || r.petrifyChance != null || r.eruptionChance != null) && r.field === 'heatwave' && !(node.rules && Number(node.rules.eruption) > 0)){ delete r.field; delete r.heatLevel; r.scorchedOverScorching = true;
      try{ const mf = (CONQUEST_MAPS.find(m=> m.id === mid) || {}).mapField; if(mf && mf.field) r.field = mf.field; }catch(e){} }
    if(r.bossSurge == null && /^(finalboss|boss|worldboss)$/.test(k)) r.bossSurge = {atk:2, hp:4};
    if(r.enemyOre == null && k === 'worldboss') r.enemyOre = {stone:1, metal:1, metalEvery:2};
    if((r.phase === 'cycle' || r.phase === 'nightFirst') && r.phaseDay == null && r.phaseNight == null && !r.phaseLen){ r.phaseDay = VOLCANO_GLOW.day; r.phaseNight = VOLCANO_GLOW.night; }
    if(r.ashyAfterEruption == null) r.ashyAfterEruption = true; }
  if(r.wildfire && node){ if(!(r.volcano || r.lavaTideChance != null || r.petrifyChance != null || r.eruptionChance != null) &&!(node.rules && Number(node.rules.eruption) > 0)) delete r.eruption; if(r.field === 'heatwave'){ delete r.field; delete r.heatLevel; } }
  if(r.terrain == null && node && mid){ const t = terrainFor(mid, node); if(t) r.terrain = t; }
  if(r.woods == null && mid){ try{ const mp = CONQUEST_MAPS.find(m=> m.id === mid), b = MAP_BIOME_OF[mid] || (mp && mp.parent && MAP_BIOME_OF[mp.parent]); if(b === 'forest') r.woods = true; }catch(e){} }
  if(mid){ try{ const mp = CONQUEST_MAPS.find(m=> m.id === mid), b = MAP_BIOME_OF[mid] || (mp && mp.parent && MAP_BIOME_OF[mp.parent]);
    if(r.hotMap == null && EN6_HOT_BIOMES.has(b)) r.hotMap = true; if(r.coldMap == null && EN6_COLD_BIOMES.has(b)) r.coldMap = true;
    if(r.saltMap == null && EN6_SALT_BIOMES.has(b)) r.saltMap = true; if(r.weatherMap == null && EN6_WEATHER_BIOMES.has(b)) r.weatherMap = true; }catch(e){} }
  if(r.beachMap == null && mid){ try{ const mp = CONQUEST_MAPS.find(m=> m.id === mid), b = MAP_BIOME_OF[mid] || (mp && mp.parent && MAP_BIOME_OF[mp.parent]); if(b === 'beach') r.beachMap = true; }catch(e){} }
  if(r.aiGuardLethal == null && mid && node){ try{ const no = mapNumberOf(mid); if(no != null && no >= 1) r.aiGuardLethal = true; }catch(e){} }
  if(r.windfall == null && mid && node && WINDY_MAPS[mid]){ try{ const no = mapNumberOf(mid); if(no != null && no <= 20) r.windfall = true; }catch(e){} }
  return r; }
function boonName(id){ return TX('ui.df3-' + id + '-name'); }
function bwDataInit(name, key){ const f = typeof __BW_DATA !== 'undefined' ? __BW_DATA[name] : null; if(f) BW_DATA_LOADED[name] = true; return Object.assign({}, (key ? f && f[key] : f) || {}); }
function bwAdminTables(){ return {CARD_POWER, MAP_REVIEW, UI38_PROS, CLAUDE_NEW, PACK_PLAN, PACKSET_SUG, MAP_PICKS_BASE, MAP_SWAPS, UI44_SIDE, POOL_CARD_DEFS, BAL24_PRO_MARKS, REF6_LABELS, MAP_INTRO_SUGG, UI35_CODEX, SKILL_CLASSES, CARRY1_PICKS}; }
function bwSoundReady(){ const go = ()=>{ try{ if(SoundKit.getMasterVolume() > 0) SoundKit.dest('fx'); }catch(e){} }; if(typeof requestIdleCallback === 'function') requestIdleCallback(go, {timeout: 4000}); else setTimeout(go, 800); }
function refSetIds(){ const sets = REF_DECK_SETS || {}, multi = Object.keys(sets).filter(id=> sets[id].perMap), one = Object.keys(sets).filter(id=> !sets[id].perMap);
  return [].concat(...multi.map(id=> [id].concat(Array.from({length: sets[id].n || 0}, (_, i)=> id + '-' + (i + 1))))).concat(['map'], one); }
function artReviewBadgeHTML(d){
  const r = (typeof adminModeEnabled !== 'undefined' && adminModeEnabled) ? artReviewOf(d) : null; if(!r) return '';
  return `<div class="ed-art-badge" title="${escapeAttr(TX('ui.ed-art-rejected-tip', {reason: r.reason || '-'}))}" aria-label="${escapeAttr(TX('ui.ed-art-rejected'))}">🚫</div>`;
}
function edRealNode(node){ if(!node) return node; try{ if(mapOfNode(node)) return node; }catch(e){} try{ return CONQUEST_MAPS.flatMap(m=> m.nodes || []).find(n=> n.key === node.key) || node; }catch(e){ return node; } }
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
function ui25AnimateBadge(el, from, to){
  const bar = el && el.querySelector('.pl-bar > span'), num = el && el.querySelector('.pl-num'); if(!bar || !bar.animate) return;
  const pct = L=> Math.round(L.into / L.need * 100) + '%', ms = 650;
  const run = (a, b, dur, then)=>{ const an = bar.animate([{width:a}, {width:b}], {duration:dur, easing:'ease-out', fill:'forwards'}); an.onfinish = ()=>{ bar.style.width = b; try{ an.cancel(); }catch(e){} if(then) then(); }; };
  if(to.level > from.level){ num.textContent = '⭐ Level ' + from.level; bar.style.width = pct(from);
    run(pct(from), '100%', ms * .6, ()=>{ num.textContent = '⭐ Level ' + to.level; bar.style.width = '0%'; run('0%', pct(to), ms * .8); }); }
  else if(to.level === from.level && to.into > from.into){ bar.style.width = pct(from); run(pct(from), pct(to), ms); }
}
function weekKey(d){ d = d || new Date(); const m = new Date(d.getFullYear(), d.getMonth(), d.getDate()); m.setDate(m.getDate() - ((m.getDay()+6)%7)); return 'W'+localDayKey(m); }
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
function abFight(body, run){
  const pool = abPool(run.wins);
  const faced = run.history.map(h=> h.oppOwner).filter(Boolean);
  const opp = AutoB.pickOpponent(pool, AutoB.hashStr(run.id + ':' + run.fights), faced);
  const mySnap = AutoB.snapshotOf(run, myGhostOwnerId(), (myProfile && myProfile.name) || 'You', loadAvatar(), Date.now());
  try{ localStorage.setItem(AB_GHOSTS_KEY, JSON.stringify(AutoB.recordGhost(loadAbGhosts(), mySnap))); }catch(e){}
  livePushGhost('autobattle', run.wins, {castle: mySnap.castle, leader: mySnap.leader, subLeader: mySnap.subLeader, deck: mySnap.deck, patches: mySnap.patches, bench: mySnap.bench||{}});
  const res = AutoB.simulateFight({makeSimEngine, boardSignature, noActionsLeft}, getCardDefs(), CHARACTER_DEFS, run, opp, AutoB.hashStr(run.id + ':fight:' + run.fights));
  const hpBefore = run.hp;
  AutoB.afterFight(run, res, opp.name);
  run.history[run.history.length-1].oppOwner = opp.owner;
  if(res.winner===1){ bumpQuestCounter('wins', 1); awardXp(3); } else awardXp(1);
  { const st = loadLifetimeStats(); if((st.abBestWins||0) < run.wins){ st.abBestWins = run.wins; try{ localStorage.setItem(STATS_KEY, JSON.stringify(st)); }catch(e){} } }
  bumpQuestCounter('unitsDefeated', res.events.filter(e=> e.type==='death' && e.side==='B').length);
  { const st = res.stats, evs = res.events; cardStatsLater(()=> addCardStats(tallyCardStats('A', st, [evs]))); }
  abLastFight = {res, opp, hpBefore};
  recordRecentOpponent({name: opp.name, mode:'autobattle', deck: Object.fromEntries(Object.entries(opp.deck||{}).map(([k,v])=> [AutoB.baseId(k), v])), result: res.winner===1 ? 'win' : (res.winner===2 ? 'loss' : 'draw')});
  run.phase = 'result';
  saveAbRun(run);
  renderAutobattleSubTab(body);
}
function tryResumeAbandonedMatch(){
  return false;
}
function towerNeedsLumber(deck, defs){ let n = 0, sum = 0, big = 0, src = false;
  Object.entries(deck).forEach(([id, k])=>{ const d = defs[id]; if(!d) return; const c = d.cost||0; n += k; sum += k * c; if(c >= 3) big += k; if(isLumberSource(d)) src = true; });
  return !src && n > 0 && (big >= 3 || sum / n >= 2); }
function persistNodeEdits(){ try{ localStorage.setItem(NODE_EDITS_KEY, JSON.stringify(nodeEdits)); }catch(e){} }
function applyNodeEdits(){
  try{ const p1 = nodeEdits.m1 && nodeEdits.m1.patches; if(p1 && (p1.tutorial || p1.tutorial2)){ const t = nodeEdits.mtut = nodeEdits.mtut || {}; t.patches = t.patches || {}; ['tutorial','tutorial2'].forEach(k=>{ if(p1[k] && !t.patches[k]) t.patches[k] = p1[k]; delete p1[k]; }); } }catch(e){}
  CONQUEST_MAPS.forEach((map, mi)=>{
    const bmap = c13IsAdminMap(map) ? C13_ADMIN_BASE.find(x=> x.id === map.id) : CONQUEST_MAPS_BASELINE[mi];
    const base = !bmap ? [] : bmap === CONQUEST_MAPS_BASELINE[mi] ? bmap.nodes : JSON.parse(JSON.stringify(bmap.nodes));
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
function mapGatePos(taken, from){
  let at = from, best = -Infinity;
  for(let y = 10; y <= 90; y += 8) for(let x = 10; x <= 90; x += 8){ const s = 4 * Math.min(22, ...taken.map(q=> Math.hypot(x - q.x, (y - q.y) * .8))) - Math.hypot(x - from.x, (y - from.y) * .8); if(s > best){ best = s; at = {x, y}; } }
  return at;
}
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
function findConquestNode(mapId, nodeKey){
  const map = CONQUEST_MAPS.find(m=>m.id===mapId); if(!map) return null;
  const node = map.nodes.find(n=>n.key===nodeKey);
  if(!node){ const pro = PRO_KEY_RE.test(nodeKey || '') ? findProFight(nodeKey) : null; return pro && pro.map.id === mapId ? pro : null; }
  return {map, node};
}
function bal24PillHTML(key){ const m = adminModeEnabled ? bal24Mark(key) : null; if(!m || !m.flag) return '';
  const r = BAL24_PRO_MARKS.rule || {}, tip = TX(m.flag === 'weak' ? 'ui.bal24-sk-tip' : 'ui.bal24-wk-tip', {key, decks: (m.flagDecks || []).join(', '), pct: Math.round((m.flagRef != null ? m.flagRef : m.mapRef) * 100), cut: Math.round((m.flag === 'weak' ? r.skEasy : r.wkStrong) * 100)});
  return `<span class="bal24-pill" data-flag="${m.flag}" title="${escapeAttr(tip)}">${escapeHtml(TX(m.flag === 'weak' ? 'ui.bal24-too-weak' : 'ui.bal24-too-strong'))}</span>`; }
function refSetLabelTX(id){ if(!id || id === 'map') return TX('ui.pref-set-map'); const mu = refMultiOf(id); if(mu) return mu.pick == null ? TX('ui.ref5-random') : refMultiLabel(mu.pick, mu.set.n || 0); return (REF_DECK_SETS[id] || {}).label || id; }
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
function trailPath(ids, links, depth, box, seed){
  const [W, H] = box, narrow = W < 500, bw = narrow ? 84 : 112, bh = narrow ? 82 : 100, rnd = seededRng(seed), n = ids.length;
  const x0 = narrow ? 44 : 60, x1 = W - x0, y0 = 36, y1 = H - 50, D = Math.max(1, ...ids.map(i=> depth[i]));
  const wide = W >= 700, L0 = Math.max(bw, Math.min(wide ? W / 4 : 190, Math.sqrt((x1 - x0) * (y1 - y0) / Math.max(1, n)) * 1.05));
  const swing = (rnd() < .5 ? -1 : 1) * (x1 - x0) * .5, sweep = d=> W / 2 + Math.sin((D - d) / (D + .5) * Math.PI * 1.5) * swing;
  const clamp = (v, a, b)=> v < a ? a : v > b ? b : v, boss = [W / 2, -30], at = (P, j)=> j < 0 ? boss : P[j];
  const segD = (p, a, b)=>{ const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), x = p[0] - a[0] - t * dx, y = p[1] - a[1] - t * dy; return x * x + y * y; };
  const near = (bw * .55) ** 2;
  const side = (a, b, c)=> Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
  const cost = (P, lim)=>{ let c = 0;
    for(let i = 0; i < n; i++){
      for(let j = i + 1; j < n; j++){ const ox = 1 - Math.abs(P[i][0] - P[j][0]) / bw, oy = 1 - Math.abs(P[i][1] - P[j][1]) / bh; if(ox > 0 && oy > 0) c += 12 + 150 * ox * oy; }
      const ty = y1 - depth[ids[i]] / D * (y1 - y0); c += 7 * Math.pow((P[i][1] - ty) / (y1 - y0), 2);
      if(wide) c += 30 * Math.pow((P[i][0] - sweep(depth[ids[i]])) / (x1 - x0), 2);
    }
    if(c > lim) return c;
    for(let k = 0; k < links.length; k++){ const [a, b] = links[k], A = at(P, a), B = at(P, b), dx = B[0] - A[0], dy = B[1] - A[1];
      if(b >= 0){ const L = Math.sqrt(dx * dx + dy * dy), m = Math.abs(Math.atan2(dy, dx) * 180 / Math.PI) % 90, dev = Math.min(m, 90 - m);
        c += Math.pow((L - L0) / L0, 2) * 2 + (dev < 14 ? 1 + (14 - dev) / 5 : 0) + Math.max(0, dy) / H * 5; }
      for(let i = 0; i < n; i++) if(i !== a && i !== b && segD(P[i], A, B) < near) c += 8;
      if(c > lim) return c;
      for(let q = k + 1; q < links.length; q++){ const [d, e] = links[q], C = at(P, d), E = at(P, e), hub = a === d || a === e ? a : b === d || b === e ? b : null;
        if(hub === null){ if(side(A, B, C) !== side(A, B, E) && side(C, E, A) !== side(C, E, B)) c += 10; continue; }
        const o = at(P, hub), u = at(P, a === hub ? b : a), v = at(P, d === hub ? e : d);
        const ux = u[0] - o[0], uy = u[1] - o[1], vx = v[0] - o[0], vy = v[1] - o[1], cs = (ux * vx + uy * vy) / (Math.sqrt((ux * ux + uy * uy) * (vx * vx + vy * vy)) || 1);
        if(cs > -.94 && cs < .788 && Math.abs(cs) > .174) continue;
        const f = Math.acos(clamp(cs, -1, 1)) * 180 / Math.PI;
        if(f > 160) c += 2 + (f - 160) / 5; else if(f < 38) c += 2 + (38 - f) / 8; else if(Math.abs(f - 90) < 10) c += 1.5; }
      if(c > lim) return c;
    }
    return c; };
  const parent = i=>{ const l = links.find(x=> x[1] === i && x[0] >= 0); return l ? l[0] : -1; };
  let best = null, bestC = Infinity;
  for(let run = 0; run < 4; run++){
    const ph = rnd() * 6.283, w = 1.1 + rnd() * 1.1, seen = {};
    let P = ids.map(i=>{ const d = depth[i], k = seen[d] = (seen[d] || 0) + 1; return [clamp((wide ? sweep(d) : W / 2 + Math.sin(ph + d * w) * (x1 - x0) * .38) + (k - 1) * bw * (rnd() < .5 ? -1 : 1), x0, x1), clamp(y1 - d / D * (y1 - y0) + (rnd() - .5) * 30, y0, y1)]; });
    let c = cost(P, Infinity);
    for(let it = 0; it < 1400 && n; it++){
      const i = rnd() * n | 0, old = P[i], kind = rnd(), p = parent(i);
      if(kind < .35 && p >= 0){ const a = -rnd() * Math.PI * 1.3 + Math.PI * .15, r = L0 * (.7 + rnd() * .8); P[i] = [clamp(P[p][0] + Math.cos(a) * r, x0, x1), clamp(P[p][1] + Math.sin(a) * r, y0, y1)]; }
      else if(kind < .45) P[i] = [x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0)];
      else { const r = 4 + 40 * (1 - it / 1400); P[i] = [clamp(old[0] + (rnd() - .5) * 2 * r, x0, x1), clamp(old[1] + (rnd() - .5) * 2 * r, y0, y1)]; }
      const nc = cost(P, c); if(nc <= c) c = nc; else P[i] = old;
    }
    if(c < bestC){ bestC = c; best = P; }
  }
  return best.map(p=> ({x: p[0] / W * 100, y: p[1] / H * 100}));
}
function autoMapNodePositions(map){
  const tIdx = map.nodes.findIndex(n=>n.kind==='tutorial');
  if(tIdx<0) return layoutNodePositions(map.nodes, map.id);
  const others = map.nodes.filter(n=>n.kind!=='tutorial');
  const pos = layoutNodePositions(others, map.id).map(p=> ({x: 24 + (p.x/100)*72, y: p.y}));
  const out = []; let k = 0;
  const opening = map.id === 'm1' && !loadTutorial2Done();
  map.nodes.forEach((n,i)=>{ out[i] = n.kind==='tutorial' ? (opening ? {x: n.stage === 2 ? 64 : 36, y:52} : {x:8, y: n.stage === 2 ? 62 : 38}) : pos[k++]; });
  return out;
}
function loadPawnSpots(){ try{ return JSON.parse(localStorage.getItem(MAP_PAWN_KEY) || '{}') || {}; }catch(e){ return {}; } }
function dungeonHiddenFromPlayer(map){ return !!(map && map.preview) && !(typeof adminModeEnabled !== 'undefined' && adminModeEnabled); }
function dungeonKeyCap(){ let c = 0; try{ c = parseInt(localStorage.getItem(DUNGEON_KEY_CAP_KEY), 10) || 0; }catch(e){} return Math.max(DUNGEON_TICKETS_CAP, Math.min(DUNGEON_KEY_CAP_MAX, c)); }
function dungeonsAdminView(){ return (typeof adminModeEnabled !== 'undefined' && adminModeEnabled) || (typeof devModeEnabled !== 'undefined' && devModeEnabled); }
function gdRenderCoopBar(){
  const m = matchState, S = GD.s;
  let bar = document.getElementById('coopBar');
  if(!m || !m.coop || !S || m.over){ if(bar) bar.remove(); return; }
  if(!bar){ bar = document.createElement('div'); bar.id = 'coopBar'; bar.className = 'coop-bar'; bar.setAttribute('role', 'status'); bar.setAttribute('aria-live', 'polite'); document.body.appendChild(bar); }
  const T = m.coop.T, room = S.room || {seats: []};
  const chips = room.seats.map((x, i)=>{ const done = CoopM.seatDone(T, i), away = x && !x.cpu && x.connected === false;
    return `<span class="coop-chip ${i === m.coop.seat ? 'is-me' : ''} ${done ? 'is-done' : ''} ${away ? 'is-away' : ''}"><i>${escapeHtml(TX('ui.coop2-seat-short-' + i))}</i>${escapeHtml(gdSeatName(i))}${x && x.cpu ? ' 🤖' : ''}${away ? ' 📴' : done ? ' ✓' : ''}</span>`; }).join('');
  const waitingFor = room.seats.map((x, i)=> i).filter(i=> !CoopM.seatDone(T, i) && room.seats[i] && !room.seats[i].cpu && room.seats[i].connected !== false && i !== m.coop.seat);
  const myDone = gdMyDone(m), pend = Object.values(S.pending).length;
  const line = m.resolving ? '' : pend && !CoopM.seatDone(T, m.coop.seat) ? TX('ui.coop2-pending') : myDone ? (waitingFor.length ? TX('ui.coop2-waiting', {names: waitingFor.map(gdSeatName).join(', ')}) : '') : TX('ui.coop2-your-turn');
  const part = `<span class="coop-chip dg1-part-chip">${escapeHtml(TX('ui.ar3-floor', {n: T.floorIdx + 1, total: gdPartCount(T.typeId)}))} · ${escapeHtml(TX('ui.u3-turn', {n: Math.max(1, T.round - (T.partStart || 1) + 1) + '/' + CoopM.partTurns(T.typeId, T.floorIdx)}))  } · ${escapeHtml(gdFloorName(T.floorIdx, T.typeId))}</span>`;
  bar.innerHTML = `<span class="coop-chips">${part}${chips}</span>${line ? `<small class="coop-line">${escapeHtml(line)}</small>` : ''}`;
}
function fightEnergyCost(mapOrId, node){ if(towerFloorCleared(node) || freeRetry(mapOrId, node)) return 0; return nodeEnergyCost(mapOrId, node) || 1; }
function grantClearedBossLeaders(){
  try{
    const pr = loadConquestProgress(), defs = getCardDefs(), done = new Set(pr.completed || []);
    Object.values(defs).forEach(d=>{ const src = d && d.source; if(!src || src.kind !== 'map' || !(d.archetypes||[]).includes('Leader')) return;
      if(done.has(conquestNodeId(src.id, src.node)) && !myUnlockedCardIds.has(d.id) && !(myCardCopies[d.id]||[]).length){ if(loadDialogueFlags()['leaderGrant:' + d.id]) return; setDialogueFlag('leaderGrant:' + d.id, true);
        unlockCardForPlayer(d.id, 'conquestReward'); if(myUnlockedCardIds.has(d.id) || (myCardCopies[d.id]||[]).length) try{ showToast(TX('toast.joins-you-for-beating-that-map', {name: d.name}), 'ok'); }catch(e){} } });
  }catch(e){}
}
function swapMuchBetterOn(){ try{ return furthestMapReached() >= SWAP_MUCH_BETTER_FROM_MAP; }catch(e){ return false; } }
function pl1SwappedOut(){ try{ return new Set(JSON.parse(localStorage.getItem(PL1_SWAPPED_OUT_KEY) || '[]')); }catch(e){ return new Set(); } }
function mapBossNode(map){
  if(map.endless || map.tower || map.sub || map.id === 'mtut') return null;
  const fb = map.nodes.filter(n=> baseKind(n.kind || '') === 'finalboss'), bs = map.nodes.filter(n=> baseKind(n.kind || '') === 'boss');
  const en = map.nodes.find(n=> n.ender && /^(boss|worldboss|finalboss)$/.test(n.kind || ''));
  return en || fb[fb.length - 1] || bs[bs.length - 1] || null;
}
function mapUsesSheet(map, node){ return !!node && !adminModeEnabled && conquestDetailsKey !== node.key && !node.pro && !node.virtual && node.kind !== 'tutorial' && !map.endless && !map.tower && !isDailyDungeonMap(map) && !node.skirm && !c13NodeIsAdminTest(map.id); }
function raidRestartsFor(def, cycle, inst){
  const live = (liveRaidRestarts[def.id + ':' + cycle] || {}).rows || [], local = loadRaidLocalRestarts().filter(r=> r.raidId === def.id && r.cycle === cycle);
  return live.concat(local).filter(r=> r.instance == null || (r.instance | 0) === (inst || 1)).map(r=> r.at);
}
async function checkWorldEvents(){
  try{ if(typeof sbClient === 'undefined' || !sbClient) return;
    let last = 0; try{ last = Number(localStorage.getItem(WORLD_EVENTS_SEEN_KEY)) || 0; }catch(e){}
    let q = sbClient.from('world_events').select('id,kind,title,body,created_at,expires_at').order('id', {ascending:true}).limit(10);
    q = last ? q.gt('id', last) : q.gt('created_at', new Date(Math.floor((Date.now() - 24*3600*1000) / 3600e3) * 3600e3).toISOString());
    const { data, error } = await q; if(error || !data) return;
    let delay = 0;
    data.forEach(ev=>{ last = Math.max(last, ev.id);
      if(ev.expires_at && Date.parse(ev.expires_at) < Date.now()) return;
      const ico = ev.kind === 'gm' ? '📣' : '🌍', txt = `${ico} ${ev.title}${ev.body ? ' ' + ev.body : ''}`;
      setTimeout(()=>{ try{ showToast(txt, 'ok'); }catch(e){} }, delay); delay += 3200; });
    try{ localStorage.setItem(WORLD_EVENTS_SEEN_KEY, String(last)); }catch(e){}
  }catch(e){}
}
function grantRaidShards(raidId, n){
  if(!raidId || !(n > 0)) return 0;
  myCurrencies.raidShards = Object.assign({}, myCurrencies.raidShards || {}); myCurrencies.raidShards[raidId] = raidShardsOf(raidId) + Math.round(n);
  saveCurrencies(); return Math.round(n);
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
function loadFactionChoice(){ try{ return localStorage.getItem('bramblewood_arena_faction') || null; }catch(e){ return null; } }
function saveTutorialStage(n){ try{ localStorage.setItem('bramblewood_arena_tutorial_stage', String(n)); }catch(e){} }
function loadTutorialProgress(){ try{ const p = JSON.parse(localStorage.getItem(TUTORIAL_PROGRESS_KEY)||'null'); if(p && typeof p==='object') return p; }catch(e){} return {level: loadTutorialDone() ? 4 : 0}; }
function tutorialLevel0Def(id){
  const d = getCardDefs()[id], b = copyBaseDef(id) || d; if(!d || !b || (b.attack == null && b.health == null)) return null;
  const base = cardBaseLevel(b), lvl = Number.isFinite(d.level) ? d.level : base, ls = b.levelSkills || d.levelSkills || {}, fx = Object.assign({}, d.effects || {});
  let later = 0; Object.keys(ls).map(Number).filter(k=> k > 0).forEach(k=> Object.keys(ls[k] || {}).forEach(x=>{ if(x in fx){ delete fx[x]; later++; } }));
  ['hatchling', 'regen'].forEach(x=>{ if(x in fx){ delete fx[x]; later++; } });
  if(lvl <= 0 && !later) return null;
  const st0 = statsAtLevel(b, 0), o = Object.assign({}, d, {id: id + '~tut0', derivedFrom: id, attack: st0.attack, health: st0.health, level: 0, baseLevel: base, effects: fx, locked: false});
  delete o.socketGem; delete o.enchant; if(base > 0) o.hatchling = true; return o; }
function tutorialPlainDeck(deck, st){ const out = {};
  Object.entries(deck || {}).forEach(([id, n])=>{ let o = null; try{ o = tutorialLevel0Def(id); }catch(e){ o = null; }
    if(o){ matchDefsOverlay[o.id] = o; out[o.id] = (out[o.id] || 0) + n; } else out[id] = (out[id] || 0) + n; });
  return out; }
function tutorialCopyLevel0(id){
  try{ if(!copyModelOn()) return; const a = myCardCopies[id] || [], c = a[a.length - 1]; if(!c) return;
    tutorialMarkLevel0(id, c); tutorialHatchlingIfAllZero(id); saveCardCopies(); }catch(e){}
}
function isEggChoiceDef(d){ return !!(isBabyLevelDef(d) && d.hatchInto); }
function ms1Act(){ return ensureGroup("admin").then(()=> ms1Act.apply(this, arguments)); }
function applyCloudReward3(r){
  const localAt = rw3State.localAt || 0, cloudAt = Date.parse(r.updated_at || '') || 0;
  if(localAt && localAt > cloudAt){ setTimeout(()=>{ if(cloudCardAdmin) rw3Publish(); }, 4000); return; }
  const d = (!r.deleted && r.data) || {}, o = x=> (x && typeof x === 'object' && !Array.isArray(x)) ? x : {}, lists = x=>{ const out = {}; Object.entries(o(x)).forEach(([k, l])=>{ if(Array.isArray(l)) out[k] = l.filter(i=> typeof i === 'string' && i); }); return out; };
  rw3State = {r: lists(d.r), f: lists(d.f), node: o(d.node), n: o(d.n), localAt: 0};
  try{ localStorage.setItem(RW3_KEY, JSON.stringify(rw3State)); }catch(e){} rw3Refresh();
}
function ui37Notify(){ try{ if(ui37Live && ui37Live.ov && ui37Live.ov.isConnected && !ui37Live.ov.hidden) ui37Live.draw(); }catch(e){} }
function applyCloudMapPicks(top, r){
  const localAt = (ui37Picks[top] && ui37Picks[top].localAt) || 0, cloudAt = Date.parse(r.updated_at || '') || 0;
  if(localAt && localAt > cloudAt){ setTimeout(()=>{ if(cloudCardAdmin) ui37Publish(top); }, 4000); return; }
  if(r.deleted || !r.data){ const f = ui37FileEntry(top); if(f) ui37Picks[top] = f; else delete ui37Picks[top]; }   else ui37Picks[top] = {yes: ui37Arr(r.data.yes), no: ui37Arr(r.data.no), t: (r.data.targets && typeof r.data.targets === 'object') ? r.data.targets : {}, after: typeof r.data.after === 'string' ? r.data.after : '', localAt: 0};
  ui37Save(); ui37Notify(); ceRefreshMapChips();
}
function ar1Save(){ try{ localStorage.setItem(AR1_KEY, JSON.stringify(ar1Local)); }catch(e){} }
function ui14OpenerHold(map, node, isBoss, isElite, lair){
  const key = (map ? map.id : '') + ':' + (node && node.key), now = Date.now(), last = showVersusOpener.last;
  const repeat = !!(last && last.key === key && now - last.t < 5*60*1000); showVersusOpener.last = {key, t: now}; ui14OpenerHold.repeat = repeat;
  return repeat ? 1200 : lair ? 5000 : isBoss ? 4200 : isElite ? 3800 : 3400;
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
function deckCopyLimit(id, defs){
  defs = defs || getCardDefs(); const d = defs[id]; if(!d) return 0;
  return Math.max(0, Math.min(maxCopiesForRarity(((defs[editionRootId(d)] || d).rarity)), maxCopiesForRarity(d.rarity), ownedCopiesOf(id)));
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
function fightSafe(fn, label){ try{ return fn(); }catch(e){ try{ console.error('[fight] ' + (label || 'step') + ' failed', e); dbgJ('error', {where: label || 'step', msg: String(e && e.message || e).slice(0, 300)}); }catch(_){} return undefined; } }
function castleCharOf(m, pid){
  const pl = m.players[pid];
  const ldId = m.battleMode==='gladiator' && m.gladiatorLeaderDefs && m.gladiatorLeaderDefs[pid];
  const d = ldId && getCardDefs()[ldId];
  if(!d) return pl.character;
  return {...d, id:'gladiator-leader-'+pid, name:`👑 ${d.name} (Leader)`};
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
function keptSpeed(){ if(!speedKeeps()) return 0; try{ return +localStorage.getItem(SPEED_KEEP_KEY) || 0; }catch(e){ return 0; } }
function _rgbOf(s){ let x = /rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?/.exec(s); if(x) return [+x[1], +x[2], +x[3], x[4] != null ? +x[4] : 1];
  x = /color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?/.exec(s); return x ? [x[1]*255, x[2]*255, x[3]*255, x[4] != null ? +x[4] : 1] : null; }
function scheduleBfDividerFit(){ if(_bfDivRaf) return; _bfDivRaf = requestAnimationFrame(()=>{ _bfDivRaf = 0; try{ fitBfDivider(); }catch(e){} }); }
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
function mb2SetSpanLean(sp, scale){
  const x = -sp.mid * sp.pitch * (scale || 1);
  battlefieldLeanX = Math.abs(x) < 0.5 ? 0 : x; battlefieldTilt = 0;
  battlefieldPanLo = Math.min(0, battlefieldLeanX); battlefieldPanHi = Math.max(0, battlefieldLeanX);
}
function vis4PatchShieldFx(){ try{ if(!(window.FX && FX.A) || FX.A.__vis4) return; FX.A.__vis4 = true;
  const at = ()=> matchState && matchState.resolving ? (()=>{ const am = animMs(); return am.windup + am.impactPad; })() : 0;
  FX.A.shieldFlare = function(el){ const ms = at(); setTimeout(()=> v3Has() || vis4ShieldHit(el), ms); return new Promise(r=> setTimeout(r, ms + 700)); };
  FX.A.shieldShatter = function(el){ const ms = at(); setTimeout(()=> v3Has() || vis4ShieldBreak(el), ms); return new Promise(r=> setTimeout(r, ms + 800)); }; }catch(e){} }
function syncBountyHolding(){
  if(bountySyncQueued) return; bountySyncQueued = true;
  requestAnimationFrame(()=>{ bountySyncQueued = false; document.body.classList.toggle('bw-holding', bountyHoldingNow()); try{ evoSyncTargets(); }catch(e){} try{ holdFrameSync(); }catch(e){} });
}
function evoHandCard(m, uid){ const pl = m && m.players[viewerHandPid(m)]; return pl && uid != null ? (pl.hand.find(x=> x.uid === uid) || null) : null; }
function drawFlipVfx(cards, deck, baseDelay){
  if(!fxAtLeast('med')) return;
  const d = deck.getBoundingClientRect(), rects = cards.map(el=> el.getBoundingClientRect());
  const backs = cards.map((el, i)=>{ if(!rects[i].width) return null;
    const back = document.createElement('div'); back.className = 'draw-back ' + cardBackClass(el.getAttribute('data-defid') || (el.querySelector('[data-defid]')||{getAttribute:()=>null}).getAttribute('data-defid')); back.setAttribute('aria-hidden','true'); el.appendChild(back);
    return back; });
  cards.forEach(el=>{ try{ gsap.getProperty(el, 'x'); }catch(e){} });
  cards.forEach((el, i)=>{ const back = backs[i], r = rects[i]; if(!back) return;
    const delay = (baseDelay||0) + i*0.09;
    const arc = vrLook('drawLeaves', deck, {look: 1});
    const tl = gsap.timeline({delay, onComplete:()=>{ back.remove(); ['transform', 'translate', 'rotate', 'scale'].forEach(k=> el.style.removeProperty(k));   }})
      .fromTo(el, {x:(d.left + d.width/2) - (r.left + r.width/2), y:(d.top + d.height/2) - (r.top + r.height/2), scaleX:1, scale:.8, rotation:-6},
        {x:0, y:0, scale:1, rotation:0, duration:.42, ease:'power2.out'})
      .to(el, {scaleX:0, duration:.11, ease:'power1.in'}, .3)
      .add(()=>{ back.remove(); })
      .to(el, {scaleX:1, duration:.13, ease:'back.out(2)', clearProps:'transform'})
      .add(()=> vrLook('drawLeaves', deck), 0)
      .add(()=>{ const c = getCardDefs()[el.getAttribute('data-defid')] || {}, q = RARITY_DEFS.find(x=> x.key === c.rarity) || {}, i = ROAD_RARITY_STEPS.indexOf(q.as || q.key); if(el.isConnected) vrLook('drawGlint', el, {step: i >= 8 ? 3 : i >= 5 ? 2 : i >= 2 ? 1 : 0, col: q.color}); }, .43);
    if(arc) tl.to(el, {yPercent:-28, duration:.19, ease:'power2.out'}, 0).to(el, {yPercent:0, duration:.22, ease:'power2.in'}, .19);
  });
}
function syncWindField(m){
  try{ const bf = document.getElementById('battlefieldEl'); if(!bf) return;
    const W = window.SkillFX; if(!W || !W.windField) return;
    if(!m || m.over){ W.windFieldClear(bf); return; }
    const w = m._windNow, rules = matchFieldRules(m) || {}, mode = rules.wind;
    if(bf.dataset.windTurning) return;
    const cross = !!(w && w.windy && (w.kind === 'cross' || w.kind === 'heavyCross'));
    const want = cross ? null : w && w.windy ? ['strong', w.mine ? 'north' : 'south'] : (mode === 'windy' && m._windLastMine != null) ? ['soft', m._windLastMine ? 'north' : 'south'] : null;
    const cur = bf.querySelector(':scope > .sfx-windfield:not(.is-out)'), curDir = cur && (cur.dataset.key || '').split(':')[1];
    const B = window.FX && FX.B;
    if(want && cur && curDir && curDir !== want[1] && B && B.windTurn && fxAtLeast('med') && !reducedMotion()){ B.windTurn(bf, {strength: want[0], dir: want[1]}); return; }
    if(want) W.windField(bf, want[0], want[1]);
    else W.windFieldClear(bf);
  }catch(e){}
}
function eng23ActsOn(m){ return !!(m && m.engine && m.engine.feedBramble && !m.coop && m.mode !== 'liveRanked' && !m.over); }
function processIdleSweep(){
  const t = idleSweepTarget(); if(!t || !autoTier('idleSweep') || !nodeBestRankS(t.mapId, t.nodeKey)) return null;
  const st = settleEnergy(); const bank = st.idleBank|0; if(bank <= 0) return null;
  const f = findConquestNode(t.mapId, t.nodeKey); if(!f) return null; const cost = nodeEnergyCost(f.map, f.node) || 1;
  const runs = Math.min(60, Math.floor(bank / cost)); if(!runs) return null;
  st.idleBank = bank - runs*cost; st.current += runs*cost; saveEnergyState(st);
  const r = runSweep(t.mapId, t.nodeKey, runs);
  if(r && r.played) setTimeout(()=>{ try{ showToast(TX('toast.while-you-were-away-auto-sweep', {played: r.played, s: r.played===1?'':'s', v3: conquestNodeLabel(t.mapId, t.nodeKey), wins: r.wins, gold: r.gold, v6: r.dust ? ', +' + r.dust + ' Dust' : ''}), 'ok'); }catch(e){} }, 2500);
  return r;
}
function deckFaceHTML(p){ const n = (p.deck||[]).length, t = escapeAttr(TX('ui.bt3-deck-n', {n}));
  return n ? `<div class="ico deck-back-mark">🌰</div><b class="deck-n" title="${t}" aria-label="${t}">${n}</b>` : `<div class="deck-empty-label">Deck<br>Empty</div>`; }
function atkGlyphOf(d){ const k = atkElementOf(d); return k ? ATK_ELEM_GLYPH[k] : '⚔'; }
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
function vis5LeaderSlam(def, enemy, host, at){
  try{
    const bf = host || document.querySelector('.battlefield'); if(!bf) return;
    document.querySelectorAll('.leader-callout, .vis5-lead').forEach(x=> x.remove());
    const q = bf.getBoundingClientRect(), full = fxAtLeast('med') && !reducedMotion(), none = !fxAtLeast('low');
    const w = document.createElement('div'); w.className = 'vis5-lead' + (enemy ? ' is-enemy' : ' is-mine') + (full ? '' : ' is-calm') + (none ? ' is-bare' : ''); w.setAttribute('aria-hidden', 'true');
    w.style.left = q.left + 'px'; w.style.width = q.width + 'px'; w.style.top = (enemy ? q.top + q.height * 0.27 : q.bottom - q.height * 0.27) + 'px'; w.style.setProperty('--lead-ms', LEADER_CALLOUT_MS + 'ms');
    w.innerHTML = `<i class="vis5-lead-shock"></i>`;
    if(at && window.FX && FX.V && FX.V.leaderRing) w.firstChild.style.display = 'none';
    const b = document.createElement('div'); b.className = 'enemy-leader-banner leader-callout sr-only' + (enemy ? '' : ' is-mine'); b.setAttribute('role', 'status'); b.setAttribute('aria-hidden', 'false');
    b.textContent = `👑 ${def.name || (enemy ? 'Their leader' : 'Your leader')} joins the fight!`; b.style.animationDuration = LEADER_CALLOUT_MS + 'ms'; w.appendChild(b); document.body.appendChild(w); setTimeout(()=> w.remove(), LEADER_CALLOUT_MS);
    if(full) setTimeout(()=>{ try{ battlefieldShake(enemy ? 0.4 : 0.32); }catch(e){} }, Math.round(LEADER_CALLOUT_MS * 0.17));
  }catch(e){}
}
function glitchVfx(el){
  const t = el && (el.querySelector('.card-tile') || el); if(!t) return;
  t.querySelectorAll('.shock-arcs').forEach(n=> n.remove());
  const box = document.createElement('div'); box.className = 'shock-arcs'; box.setAttribute('aria-hidden', 'true');
  const n = 3 + Math.floor(Math.random()*2), hues = ['120,220,255', '170,140,255', '235,245,255', '90,200,255'];
  box.innerHTML = Array.from({length:n}, (_, i)=>{
    const x = (12 + Math.random()*76).toFixed(0), y = (10 + Math.random()*80).toFixed(0), rot = (Math.random()*180).toFixed(0);
    const a = (0.14 + Math.random()*0.12).toFixed(2), w = (50 + Math.random()*40).toFixed(0), d = (i*60 + Math.random()*60).toFixed(0);
    return `<i style="--x:${x}%; --y:${y}%; --r:${rot}deg; --a:${a}; --w:${w}%; --c:${hues[i % hues.length]}; animation-delay:${d}ms"></i>`;
  }).join('');
  t.appendChild(box);
  t.classList.remove('shock-jitter'); void t.offsetWidth; t.classList.add('shock-jitter');
  setTimeout(()=>{ box.remove(); t.classList.remove('shock-jitter'); }, 640);
}
function ui14TurnGlow(){
  const bf = document.getElementById('battlefieldEl'), row = document.getElementById('rowMine'); if(!bf || !row || !fxAtLeast('low')) return;
  bf.querySelectorAll(':scope > .ui14-turn-glow').forEach(e=> e.remove());
  const b = bf.getBoundingClientRect(), r = row.getBoundingClientRect(); if(!b.height) return;
  const top = Math.max(0, Math.min(b.height * 0.75, r.top - b.top));
  const g = document.createElement('div'); g.className = 'ui14-turn-glow'; g.setAttribute('aria-hidden', 'true'); g.style.top = Math.round(top) + 'px';
  bf.prepend(g); setTimeout(()=> g.remove(), 1900);
}
function dayNightOn(m){ return !!(m && m.engine && m.engine.getPhase && m.mode!=='tutorial' && m.mode!=='liveRanked' && m.engine.getPhase()); }
function matchHasPhaseCards(m){ return matchHasDefWhere(m, '_hasPhase', e=> e.nocturnal || e.nocturnalHp || e.diurnal || e.diurnalHp || e.diurnalGrant || e.nocturnalGrant || e.crepuscular || e.crepuscularHp || e.crepuscularGrant   || e.moonborn || e.fullMoon || e.fullMoonGrant || e.transform || e.lantern || e.illuminate); }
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
function tideWaveVfx(kind){
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  const high = kind === 'high';
  try{ if(matchState){ tideSceneSet(matchState, TIDE_SCENE_Y[kind] ? kind : 'flow'); syncTideScene(matchState); } }catch(e){}
  if(high) kind = 'flow';
  if(reducedMotion() || !fxAtLeast('low')) return;
  try{ if(kind === 'flow' && SoundKit.splash) SoundKit.splash(); else if(SoundKit.swipeTone) SoundKit.swipeTone(); }catch(e){}
  if(fxAtLeast('med')) try{ tideLiftCards(bf, kind); }catch(e){}
}
function cos2ShowSoon(tries){
  tries = tries || 0; if(!cos2Pending.length) return; clearTimeout(cos2ShowSoon._t);
  cos2ShowSoon._t = setTimeout(()=>{ let ready = false;
    try{ ready = res3XpScreenReady() && !pl1XpPending && !packRevealBusy() && !storyWindowUp() && dopaFree('item') && !document.querySelector('.starter-step, .way-scene, .pz-screen, .pass-overlay:not([hidden]), .cos2-reveal, .fxv-chest'  ) && !(pendingDeckSwap && pendingDeckSwap.length && ++cos2SwapWait < 60); }catch(e){}
    if(ready){ cos2SwapWait = 0; const b = cos2Pending.splice(0), k = Math.max(0, b.findIndex(x=> x.kind === 'pack')); cos2Reveal(b.splice(k, 1)[0], b); } else cos2ShowSoon(tries + 1); }, tries > 300 ? 3000 : tries ? 400 : 900);
}
function expCosSync(p){ p = p || expProgPeek(); if(!p) return []; const owned = COS.load().owned; return BramblewoodExProgress.itemsEarned(p).filter(id=> !owned[id] && COS.grant(id, 'expedition')); }
function res3EggCardId(kind){ const id = 'egg-' + (EGG_KINDS[kind] ? kind : 'woodland'); return getCardDefs()[id] ? id : null; }
function pinBattleLog(log, force){ log = log || document.getElementById('battleLog'); if(force) battleLogPinned = true; if(log && battleLogPinned){ log.scrollTop = log.scrollHeight; log._setTop = log.scrollTop; } }
function hasGsap(){ return typeof gsap !== 'undefined'; }
function boardCardEl(uid){ return document.querySelector(`.board-card[data-uid="${uid}"]`); }
function shakeEl(el){
  if(!el) return;
  const uid = el.getAttribute && el.getAttribute('data-uid');
  const isFlipping = uid && flippingEls.has(uid);
  if(hasGsap() && !isFlipping){
    gsap.killTweensOf(el, 'x');
    const d = animMs().impactPad/1000/4;
    gsap.timeline()
      .to(el, {x:-6, duration:d, ease:'power1.inOut'})
      .to(el, {x:6, duration:d*1.6, ease:'power1.inOut'})
      .to(el, {x:-3, duration:d*1.2, ease:'power1.inOut'})
      .to(el, {x:0, duration:d, ease:'power1.inOut', clearProps:'x'});
  } else if(!hasGsap()){
    el.classList.add('shake');
    setTimeout(()=> el.classList.remove('shake'), 340);
  }
}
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
function rabidFrothVfx(el){ fx7Run(el, 1100, (add, r)=>{ add('rim', '--c:#d6402a;', [{opacity:0}, {opacity:.9, offset:.25}, {opacity:.35, offset:.5}, {opacity:.8, offset:.7}, {opacity:0}], {still:true, ms:850, peak:.7});
  for(let i = 0; i < 7; i++){ const w = 8 + (i % 3)*4, x = r.width*(.2 + ((i*37) % 60)/100);
    add('foam', `left:${x}px; top:${r.height*.55}px; width:${w}px; height:${w}px;`, [FX7_C(0, 0, .3, 0), Object.assign(FX7_C((i % 2 ? 6 : -6), -r.height*.12, 1, .95), {offset:.55}), FX7_C((i % 2 ? 10 : -10), -r.height*.24, 1.6, 0)], {ms:700, delay:i*60}); } }); }
function enemyHandCountHTML(p){
  if(!p) return ''; const n = (p.hand || []).length;
  return `<span class="enemy-hand-count${n ? '' : ' is-zero'}" id="enemyHandCount" title="Cards in the enemy's hand: ${n}" aria-label="Enemy hand: ${n} card${n===1?'':'s'}">${n} ✋</span>`;
}
function eqHazardText(d){ const h = d.hazard || {}, k = EQ_HZ_TEXT[h.kind] ? h.kind : 'rubble'; return EQ_HZ_TEXT[k]({rounds: h.rounds || 3, n: h.n || 1}); }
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
function rainSync(m){
  const bf = document.getElementById('battlefieldEl'); if(!bf || !window.FX || !FX.V || !FX.V.rain) return;
  const covered = !!m && !m.testKit && shadersEnabled();
  const storm = fxAtLeast('med') && !!bf.querySelector(':scope > .fxv-f-storm');
  FX.V.rain(bf, !!m && !m.over && bf.classList.contains('is-raining') && fxAtLeast('low') && !reducedMotion() && !covered && !bf.classList.contains('has-shader') && !storm, m && m.resolving);
}
function fxHook(name, ...args){
  try{ if(!bwFxP && !document.getElementById('bwLoader')) bwFx(); }catch(e){}
  const FX = window.FX; if(!FX || reducedMotion() || fxLevel() === 'none') return;
  let env = null;
  FX_BATCHES.forEach(k=>{ const h = FX[k] && FX[k].hooks && FX[k].hooks[name]; if(typeof h !== 'function') return;
    try{ h(...args, env || (env = fxEnv())); }catch(e){ if(window.__fxDebug) console.warn('FX.' + k + '.hooks.' + name, e); } });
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
function av1CineOmenSync(m){
  if(!m || m.resolving) return;
  const host = document.getElementById('battlefieldEl'); if(!host) return;
  const name = av1CineOmenDue(m), cur = host.querySelector(':scope > .cn-omen');
  if(!name){ if(cur) cur.remove(); return; }
  if(cur && cur.dataset.cine === name && !cur.dataset.out) return;
  const key = (m.round || 1) + ':' + name, fresh = m._av1Omen !== key; m._av1Omen = key;
  BramblewoodCinematic.omen(name, host, {held: !fresh, quiet: !fresh, reduced: reducedMotion()});
}
function loadRecentOpponents(){ try{ return JSON.parse(localStorage.getItem(RECENT_OPP_KEY)||'[]') || []; }catch(e){ return []; } }
function forgeBaseDef(id){ return (id in liveCards ? liveCards[id] : CARD_DEFS_BASELINE[id]) || getCardDefs()[id]; }
function matTileHTML(d, o){ const admin = typeof adminModeEnabled !== 'undefined' && adminModeEnabled;
  return `<div class="mat-tile" data-defid="${escapeAttr(d.id)}">${matIconHTML(d.id, {size: 'xl', n: o && o.n, tap: !admin})}</div>`; }
function scaleNodeAt(mapId, key){ return DRAGON_SCALE_NODES.find(n=> n.map===mapId && n.key===key) || null; }
function scaleTrailComplete(){ return scalesFound().length >= DRAGON_SCALE_NODES.length; }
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
function homeReadyCount(){
  let q = 0, a = 0; try{ q = tabOpen('quests') ? claimableQuestCount() : 0; }catch(e){}
  try{ if(tabOpen('deck')){ const ctx = achievementContext(); a = ACHIEVEMENT_DEFS.filter(d=>{ const st = achievementStatus(d, ctx); return st.claimable && !st.claimed; }).length; } }catch(e){}
  return {q, a};
}
function adminReelBtn(root){
  const host = adminModeEnabled && (root.querySelector('.n5-foot') || root.querySelector('.home-menu')); if(!host) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'hv2-chip'; b.id = 'adminReelBtn'; b.translate = false;
  b.innerHTML = '<span aria-hidden="true">🎬</span><b>Effects reel</b>'; b.addEventListener('click', adminReelOpen); host.appendChild(b);
}
function villageState(){
  const u = loadUnlocks().unlocked, p = loadConquestProgress(), f = loadDialogueFlags(), seen = k=> !f['vl:on'] || !!f['vl:' + k], age = villageAge(); let next = false;
  const S = {stage: [4, 3, 2, 1].find(i=> i <= age && seen('age' + i)) || 0, age, at: {road: 2}, won: [], grow: [], map: {}, forge: !!u.forge && seen('forge'), lit: villageLit(), night: villageNight()};
  if(u.forge && !S.forge) S.grow.push('forge');
  for(const k of ['camp', 'market', 'notice', 'library', 'arena', 'tavern']){ const sp = FEATURE_SPOTS.find(x=> x.key === VL[k].spot), open = !!u[sp.key] && seen(k), won = !open && (!!u[sp.key] || spotAvailable(sp, p)), big = open && VL[k].grown(); S.map[k] = sp.mapNumber; if(big && !seen(k + '2')) S.grow.push(k);
    S.at[k] = open ? (big && seen(k + '2') ? 3 : 2) : won || !next ? 1 : 0; if(won) S.won.push(k); else if(!open) next = true;
    if(k === 'camp'){ const f = spotAfterKeys(sp); S.camp = {n: f.filter(x=> p.completed.includes(conquestNodeId(sp.map, x))).length, m: f.length}; } }
  if(S.at.camp > 1 && expeditionOpen()) S.at.gate = 2;
  return S;
}
function homeGo(tab, sub){
  if(tab === 'play') playSubTab = sub || 'conquest';
  if(tab === 'codex') codexSubTab = sub || 'browse';
  if(tab === 'deck'){ deckSubTab = 'list'; deckHeroView = false; deckOpenBuilderOnce = false; }
  if(tab === 'achievements'){ achvFilter = 'all'; achvTier = ''; achvReward = ''; }
  switchTab(tab);
}
function itemDay(t){ const d = new Date(t || Date.now()); return Math.floor((d.getTime() - d.getTimezoneOffset()*60000) / 86400000); }
function saveItems(o){ try{ localStorage.setItem(ITEMS_KEY, JSON.stringify(o)); }catch(e){} }
function addRaidTicketItems(n){ const v = Math.max(0, raidTicketItems() + Math.round(Number(n) || 0)); try{ localStorage.setItem(RAID_TICKET_ITEM_KEY, String(v)); }catch(e){} return v; }
function adminRaidTicketsHTML(where){
  if(!adminAllowed()) return '';
  const n = currentRaidPoints();
  return `<div class="admin-rt ${where === 'hub' ? 'is-hub' : ''}" role="group" aria-label="${escapeAttr(TX('ui.raid-tickets'))}">
    <span class="admin-rt-k">🛠️ ${escapeHtml(TX('ui.raid-tickets'))}: <b data-admin-rt-now>${n}</b></span>
    <button type="button" class="btn small" data-admin-rt="1">+1</button><button type="button" class="btn small" data-admin-rt="5">+5</button>
    <label class="admin-rt-set"><span class="sr-only">${escapeHtml(TX('ui.ar-admin-rt-set'))}</span><input type="number" min="0" max="999" step="1" value="${n}" data-admin-rt-n aria-label="${escapeAttr(TX('ui.ar-admin-rt-set'))}"></label>
    <button type="button" class="btn small primary" data-admin-rt="set">${escapeHtml(TX('ui.ar-admin-rt-set'))}</button></div>`;
}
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
function packNumberOf(p){ if(!p) return null; const n = p.packNo != null ? +p.packNo : PACK_NUMBER_OF[p.baseId || p.id]; return n > 0 ? n : null; }
function packCommonShare(no){ if(!(no > 0)) return null; return no < PACK_COMMON_SHARE.length ? PACK_COMMON_SHARE[no] : 30; }
function nav4Title(tab){ const f = NAV4_TITLE[nav4Of(tab || currentTab)]; return f ? f() : ''; }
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
  nav.addEventListener('click', e=>{ const b = e.target.closest('[data-n3]'); if(!b) return; const t = NAV3_TABS.find(x=> x.k === b.dataset.n3), at = villageOn() && VL_BAR[t.k]; if(at && t.k !== 'road'){ villageGo(at); return; } try{ SoundKit.woodKnock(); }catch(_){}
    if(nav3Locked(t)){ showToast(TX('toast.that-opens-up-later-keep-pushing')); return; } t.go(); });
  document.body.appendChild(nav);
  const menu = mk('div', 'nav3Menu'); menu.hidden = true; menu.setAttribute('role', 'menu'); document.body.appendChild(menu);
  const items = ()=> [['👤', TX('ui.home-profile'), ()=> switchTab('profile')], ...(villageOn() ? villageYouRows() : [])  , ['👗', TX('ui.cos2-wardrobe'), ()=> cos2OpenWardrobe('avatar')], ['⚙️', _t('Settings'), ()=> document.getElementById('settingsBtn').click()], ['⚡', `${_t('Energy')} ${settleEnergy().ui17Inf ? '∞' : currentEnergy() + '/' + energyMax()}`, ()=> openEnergyPanel(av)]].concat(isSignedIn() ? [['🚪', _t('Sign out'), ()=> signOutAndSwitch()]] : []);
  av.addEventListener('click', e=>{ e.stopPropagation(); if(!menu.hidden){ menu.hidden = true; return; } const its = items(); menu.innerHTML = its.map((x, i)=> `<button type="button" role="menuitem" data-i="${i}"><span aria-hidden="true">${x[0]}</span>${escapeHtml(x[1])}${x[3] ? `<b class="n3-more-n">${x[3]}</b>` : ''}</button>`).join(''); menu.hidden = false;
    menu.onclick = ev=>{ const b = ev.target.closest('[data-i]'); if(!b) return; menu.hidden = true; setTimeout(its[+b.dataset.i][2], 0); }; });
  document.addEventListener('click', e=>{ if(!menu.hidden && !menu.contains(e.target)) menu.hidden = true; });
  const fb = mk('div', 'nav3FightBar'); fb.setAttribute('role', 'toolbar');
  fb.innerHTML = `<button type="button" data-real="ffBtn" id="n3fSpeed"></button><button type="button" data-real="battleLogHudBtn" id="n3fLog">📜</button><button type="button" data-real="fsBtn" class="n3-c">⤢</button><button type="button" data-real="settingsBtnHud">⚙️</button><button type="button" data-real="pzRetryBtn" id="n3fAgain">↻</button><button type="button" data-real="quitMatchBtn" id="n3fQuit">🚪</button><button type="button" id="n3fMore" aria-label="${TX('ui.uiux1a-more')}" aria-haspopup="true">⋯</button><button type="button" data-real="skipZone" id="n3fPass" class="n3-pass"></button>`;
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
function nav3FightSync(){ const fb = document.getElementById('nav3FightBar'); if(!fb) return; const ff = document.getElementById('ffBtn'), sk = document.getElementById('skipZone'), set = (id, f)=>{ const e = fb.querySelector('#' + id); if(e) f(e); };
  set('n3fSpeed', e=>{ e.innerHTML = ff ? ff.innerHTML : '⏩'; e.setAttribute('aria-label', ff ? ff.getAttribute('aria-label') || '' : ''); e.setAttribute('aria-disabled', String(!!ff && ff.getAttribute('aria-disabled') === 'true'));   e.hidden = !ff; });
  try{ fightRailSync(); }catch(e){} set('n3fPass', e=>{ e.textContent = sk ? sk.textContent.replace('⏭', '').trim() : ''; e.hidden = !sk; e.classList.toggle('disabled', !!(sk && sk.classList.contains('disabled'))); });
  fb.querySelectorAll('[data-real]').forEach(b=>{ const r = document.getElementById(b.dataset.real); if(b.id !== 'n3fSpeed' && b.id !== 'n3fPass'){ b.hidden = !r; if(r) b.setAttribute('aria-label', r.getAttribute('aria-label') || r.title || ''); } });
  try{ handCentre(); }catch(e){}   }
function nav3Sync(){
  try{ nav3Mount(); }catch(e){ console.error('[nav3]', e); }
  const L = nav3Layout(); document.documentElement.dataset.layout = L;
  const vl = villageOn(), mode = vl ? 'village' : 'list', nav = document.getElementById('nav3Tabs'); document.body.classList.toggle('vl-on', vl);
  if(nav && nav.dataset.menu !== mode){ nav.dataset.menu = mode; nav.innerHTML = nav3Rows().map(t=> `<button type="button" data-n3="${t.k}"${t.cls ? ' class="' + t.cls + '"' : ''}><span class="n3i" aria-hidden="true">${t.ico}</span><span class="n3l"></span></button>`).join(''); }
  if(nav) nav.querySelectorAll('[data-n3]').forEach(b=>{ const t = NAV3_TABS.find(x=> x.k === b.dataset.n3), on = !!t.here(), lock = nav3Locked(t); if(vl) b.hidden = lock;
    b.classList.toggle('is-here', on); b.classList.toggle('is-locked', !!lock); lock ? b.setAttribute('aria-disabled', 'true') : b.removeAttribute('aria-disabled'); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); b.querySelector('.n3l').textContent = t.label(); b.title = t.label(); });
  try{ nav3Coins(); nav3FightSync(); }catch(e){}
  { const t = document.getElementById('nav3Trek'), on = currentTab === 'trail'; if(t){ t.hidden = !(nav4Of(currentTab) === 'map' && res4TrailOpen()); t.classList.toggle('is-here', on); t.toggleAttribute('aria-current', on); } }
  document.body.classList.toggle('n6-named', nav3Rows().some(t=> !t.cls && t.here()));
  document.body.classList.toggle('n3-root', currentTab === 'home' || NAV3_TABS.some(t=> t.root && t.here() && currentTab !== 'trail' && !(currentTab === 'play' && playSubTab === 'autobattle')));
  document.querySelectorAll('.pb-shortcuts').forEach(n=>{ n.classList.toggle('n3-empty', L === 'A' && [...n.children].every(b=> ['arenaNavBtnPlay', 'forgeNavBtnPlay'].includes(b.id))); });
}
function nestState(){ try{ const n = JSON.parse(localStorage.getItem(NEST_KEY)||'{}'); return {nurse: n.nurse || null, eggs: Array.isArray(n.eggs) ? n.eggs : [], built: Number.isFinite(n.built) ? n.built : undefined, ground: n.ground}; }catch(e){ return {nurse:null, eggs:[]}; } }
function packCardPool(defs, pool, exact, gated){
  defs = defs || getCardDefs();
  if(pool === 97) return [...new Set([1, 2, 3, 4, 5, 98].flatMap(n=> packCardPool(defs, n, exact, gated)))];
  const ok = pool === 'basic' ? new Set(BASIC_PACK_TIERS) : (pool===1 && !exact) ? new Set(BASIC_PACK_POOLS) : null;
  const early = gated && !pitchingUnlocked() && !adminModeEnabled;
  const reach = !gated || adminModeEnabled ? Infinity : (()=>{ try{ return trackMapReached(); }catch(e){ return 0; } })();
  let base = packCardPool._base; if(!base || base.defs !== defs){ base = {defs, l: []}; if(typeof setTimeout === 'function'){ packCardPool._base = base; setTimeout(()=>{ packCardPool._base = null; }, 0); }
  base.l = Object.keys(defs).filter(id=>{ const d = defs[id]; if(d.derivedFrom || /@(lv|p)\d/.test(id)) return false;   if(d.token || d.test || isUnattainable(d) || isEasterEgg(d)   || hofBlocked(d, defs) || (SPELLS_SHELVED && d.cardType === 'spell') || isEquipmentDef(d)) return false; return true; }).map(id=> [id, packPoolOf(defs[id])]).filter(x=> x[1]); }
  return base.l.filter(([id, n])=> !(early && (defs[id].cost||0) > 0) && (!pool || (ok ? ok.has(n) : n === pool)) && packCardReached(defs[id], reach)).map(x=> x[0]);
}
function packCardReached(d, reach){
  if(reach === Infinity) return true;
  const s = cardSourceOf(d); if(!basicPackTierOf(d) && (s.kind !== 'pack' || Number(s.tier) === 11)) return true;
  { const f = cardFirstMapList(d), pt = f ? null : basicPackTierOf(d); if(f ? reach < f.n : pt && reach < (PACK_TIER_FROM_MAP[pt] != null ? PACK_TIER_FROM_MAP[pt] : packMapRange(pt)[0])) return false; }
  return rarityRevealedForPlayer(d.rarity, reach);
}
function packGlint(){ return ensureGroup("pack").then(()=> packGlint.apply(this, arguments)); }
function packJackpotIds(pack, defs){ const no = packNumberOf(pack); return no && no <= 3 ? []   : packCardPool(defs, pack.pool||1).filter(id=> RARITY_TIER_BANDS.indexOf(defs[id].rarity||'common') >= RARITY_TIER_BANDS.indexOf('legendary')); }
function loadSubfactions(){ try{ return new Set(JSON.parse(localStorage.getItem(SUBFACTIONS_KEY) || '[]')); }catch(e){ return new Set(); } }
function queuePackReveal(pack, o){ packRevealQueue.push({pack, o}); schedulePackReveals(); }
function factionPackPool(fp, which){
  const defs = getCardDefs();
  if(which === 'general') return packCardPool(defs, 'basic', false, true  ).filter(id=> !(fp.own && packPoolOf(defs[id]) === fp.own));
  if(fp.kind === 'faction') return faction2SideIds(fp.faction);
  const ofPeople = id=>{ try{ const ps = peopleOfCard(defs[id]); return fp.people === 'folk' ? (ps.size === 0 || ps.has('folk')) : ps.has(fp.people); }catch(e){ return false; } };
  return packCardPool(defs, 'basic', false, true).filter(ofPeople);
}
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
function loadJourneys(){ try{ const o = JSON.parse(localStorage.getItem(JOURNEYS_KEY) || '{}'); return (o && typeof o === 'object') ? o : {}; }catch(e){ return {}; } }
function freePacksPayOwed(){ const done = loadConquestProgress().completed || [], f = loadDialogueFlags(), mains = mainConquestMaps();
  const due = [25, 30, 35, 40].filter(n=> mains[n] && !f['boss:pack' + n] && done.includes(conquestNodeId(mains[n].id, mapRewardNodeKey(mains[n]))));
  due.forEach(n=>{ setDialogueFlag('boss:pack' + n, true); holdPackForArmoury({kind:'free', id:MAP_FREE_PACKS[n]}); }); return due.length; }
function saveFreePacks(o){ try{ localStorage.setItem(FREE_PACKS_KEY, JSON.stringify(o)); }catch(e){} }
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
function ui17BuyAgainState(){ return ensureGroup("pack").then(()=> ui17BuyAgainState.apply(this, arguments)); }
function checkBirthdayGift(){
  const p = loadPersonal(); if(!p.birthday) return;
  const now = new Date(), today = `${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
  if(today !== p.birthday || p.giftYear === now.getFullYear()) return;
  p.giftYear = now.getFullYear(); savePersonal(p);
  Object.entries(BIRTHDAY_GIFT).forEach(([k, v])=> grantCurrency(k, v));
  try{ showToast(TX('toast.happy-birthday-the-bramblewood-left-you', {v1: cloudUserLabel ? ', ' + String(cloudUserLabel).split(' ')[0] : '', gold: BIRTHDAY_GIFT.gold, gems: BIRTHDAY_GIFT.gems}), 'ok'); SoundKit.win && SoundKit.win(); }catch(e){}
}
function res3LevelTrackState(){ try{ const v = JSON.parse(localStorage.getItem(RES3_LEVEL_TRACK_KEY) || 'null'); return v && typeof v.granted === 'number' ? v : null; }catch(e){ return null; } }
function res4TrailOnCounter(counter, q){
  const st = res4TrailState();
  if(counter === 'wins' && st.winDay !== st.day){ st.winDay = st.day; res4TrailEarn(st, TRAIL_FIRST_WIN, 'ui.res4-why-win'); }
  res4TrailPayChallenges(st, q);
}
function res4TrailChallengeLabel(c){ return TX(c.label, {n: c.goal}); }
function res4TrailRefreshBadges(){
  const n = res4TrailOpen() ? res4TrailClaimable() : 0;
  document.querySelectorAll('[data-trail-badge]').forEach(el=>{ el.querySelectorAll('.home-badge').forEach(b=> b.remove()); if(n > 0){ const s = document.createElement('span'); s.className = 'home-badge'; s.textContent = n; el.appendChild(s); } });
}
function rpcMissing(err){ const code = String((err && err.code) || ''), msg = String((err && (err.message || err.details)) || ''); return code === 'PGRST202' || code === '42883' || /could not find the function/i.test(msg); }
function currentTimeOfDay(){ return document.body && document.body.dataset.tod || timeOfDay(); }
function splashArtURL(){
  const v = getComputedStyle(document.documentElement).getPropertyValue('--splash-art').trim();
  const m = v.match(/^url\((['"]?)(.*)\1\)$/); return m ? m[2] : '';
}
function mapHeadSeenList(){ try{ const a = JSON.parse(localStorage.getItem(MAP_HEAD_SEEN_KEY) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } }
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
function castleWheelClose(focus){ const w = document.querySelector('.m1-wheel'); if(!w) return; w.remove(); if(focus){ const b = document.querySelector('[data-m1="open"]'); if(b) b.focus(); } }
function castleFoeSay(m, id, ms){
  if(!m || m.mode === 'liveRanked' || !castleEmoteMode(m) || castleEmoteMuted() || (m._m1Foe || 0) >= 4) return false; m._m1Foe = (m._m1Foe || 0) + 1;
  clearTimeout(castleFoeSay.t); castleFoeSay.t = setTimeout(()=>{ if(matchState === m && !m.over) castleEmoteIn('B', {e: id, who: castleFoeCast(m)}); }, ms); return true; }
function vlGulls(sky, wait){
  clearTimeout(sky.t); sky.t = setTimeout(()=>{ sky.t = 0; const el = sky.closest('.vl'); if(!el || sky.childElementCount || currentTab !== 'home' || matchState) return;
    const r = Math.random(), n = r < .62 ? 1 : r < .88 ? 2 : 3, dir = Math.random() < .5 ? 1 : -1, P = vlPerches(el); for(let k = 0; k < n; k++){ const at = P.length && Math.random() < (n > 1 ? .3 : .6) ? P.splice(Math.random() * P.length | 0, 1)[0] : null; vlGull(sky, vlFlight(el.vl.win, dir, at), k * (1.1 + Math.random())); } }, wait * 1000);
}