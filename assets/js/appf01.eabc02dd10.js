
function migrateNodeKey(mapId, key){
  if(typeof key !== 'string') return key;
  if(mapId === 'mm'){ const m = /^mm-(\d+)$/.exec(key); return m ? `6-MM-${m[1]}` : key; }
  const t = LEGACY_NODE_KEYS[mapId]; return (t && Object.prototype.hasOwnProperty.call(t, key)) ? t[key] : key;
}
function legacyNodeKey(mapId, key){
  if(mapId === 'mm'){ const m = /^6-MM-(\d+)$/.exec(String(key)); return m ? `mm-${m[1]}` : key; }
  const r = LEGACY_NODE_KEYS_REV[mapId]; return (r && Object.prototype.hasOwnProperty.call(r, key)) ? r[key] : key;
}
function migrateLegacyNodeIds(){
  try{
    const keys = []; for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if(k && k.startsWith('bramblewood_')) keys.push(k); }
    keys.forEach(k=>{ try{ const raw = localStorage.getItem(k), v = migrateStoredNodeValue(k, raw); if(v !== raw) localStorage.setItem(k, v); }catch(e){} });
  }catch(e){   }
}
function triggerDetailText(t){ let p = ''; try{ p = triggerPreviewText(t); }catch(e){ return ''; } const i = p.indexOf(', '); const d = i >= 0 ? p.slice(i + 2) : p; return d.charAt(0).toUpperCase() + d.slice(1); }
function bloomCopyLabel(bc){ return TX('ui.bl-head', {when: bloomCopyWhenText(bc)}); }
function oneOffTagHTML(){ return ensureGroup("admin").then(()=> oneOffTagHTML.apply(this, arguments)); }
function e22ResName(r){ return ({lumber:()=> TX('ui.e22-res-lumber'), stone:()=> TX('ui.e22-res-stone'), metal:()=> TX('ui.e22-res-metal'), uranium:()=> TX('ui.e22-res-uranium'), pearl:()=> TX('ui.e22-res-pearl'), gold:()=> TX('ui.e22-res-gold'), grace:()=> TX('ui.e22-res-grace'), berry:()=> TX('ui.e22-res-berry')}[r] || (()=> TX('ui.e22-res-lumber')))(); }
function zoneRule(kind, n){ return TX('ui.zones2-r-' + ZONE_TX(kind), {n}); }
function eng23MigrateDelivery(d){ const e = d && d.effects; if(!e || !(e.stockpile || e.onReadyGold || e.pearl || e.pearlBed) || e.delivery || e.deliveryEvery) return d;
  const fx = Object.assign({}, e); if(fx.stockpile){ fx.delivery = fx.stockpile === true ? 1 : fx.stockpile; delete fx.stockpile; }
  if(fx.onReadyGold){ fx.deliveryEvery = fx.onReadyGold === true ? 1 : fx.onReadyGold; delete fx.onReadyGold; }
  if(fx.pearl){ fx.delivery = fx.pearl === true ? 1 : fx.pearl; fx.deliveryRes = 'pearl'; delete fx.pearl; }
  else if(fx.pearlBed){ fx.deliveryEvery = fx.pearlBed === true ? 1 : fx.pearlBed; fx.deliveryRes = 'pearl'; delete fx.pearlBed; }
  return Object.assign({}, d, {effects: fx}); }
function rarityDef(key){ return RARITY_DEFS.find(r=>r.key===key) || RARITY_DEFS[1]; }
function rarityPartsOf(r){ return typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget.rarityParts ? BramblewoodBudget.rarityParts(r) : {flag:null, rank:r || 'common'}; }
function deckRankOkOrWarn(counts, leaders){ const t = deckRankProblemText(counts, leaders); if(!t) return true; showToast(t, 'warn'); try{ SoundKit.deny && SoundKit.deny(); }catch(e){} return false; }
function foilClass(d){ return (d && d.splashEffect==='foil') ? 'card-tile-foil' : ''; }
function procSkillText(verb){ return v=>{ const c = Array.isArray(v) ? Number(v[0])||0 : 0, d = Array.isArray(v) ? Math.max(1, Number(v[1])||1) : 1, rs = `${d} round${d === 1 ? '' : 's'}`;
  return !c ? `Its hits can ${verb}.` : c >= 100 ? `Its hits ${verb} for ${rs}.` : `Its hits have a ${c}% chance to ${verb} for ${rs}.`; }; }
function sk3SpellText(sp){
  if(sp.do === 'graveCall') return TX('ui.spell3-grave-call', {cap: sp.cap || 10});
  if(sp.do === 'smokeScreen') return TX('ui.spell3-smoke-screen', {n: sp.amount || 2});
  if(sp.do === 'magnet') return TX('ui.spell3-magnet', {n: sp.amount || 2});
  return null; }
function sknew1WhoText(k, w){ return TX('ui.sknew1-who-' + (w === 'random' ? (SKNEW1_TOK[k].buff ? 'random-ally' : 'random-foe') : w)); }
function revealInTutorial(){ try{ return typeof matchState !== 'undefined' && !!matchState && matchState.mode === 'tutorial' && !matchState.over; }catch(e){ return false; } }
function persistLocalTxns(){
  const slim = d=> d && typeof d.art==='string' && d.art.startsWith('data:') ? Object.assign({}, d, {art:'__uploaded__'}) : d;
  try{ localStorage.setItem(TXNS_KEY, JSON.stringify(localTxns.slice(0,120).map(t=> Object.assign({}, t, {before:slim(t.before), after:slim(t.after)})))); }catch(e){}
}
function cheat2SealCheck(){
  if(cheat2Mem.sealChecked) return []; cheat2Mem.sealChecked = true;
  const ls = cheat2Ls(); if(!ls) return []; const st = cheat2State(), edited = [];
  CHEAT2_SEALED.forEach(key=>{ let text = null; try{ text = ls.getItem(key); }catch(e){}
    if(text == null){ delete st.seal[key]; return; }
    const a = Array.isArray(st.seal[key]) && st.seal[key].length ? st.seal[key] : null, h = cheat2Hash(text);
    if(a && !a.includes(h)) edited.push(key);
    if(!a || !a.includes(h)) st.seal[key] = [h]; });
  cheat2Put(st);
  if(edited.length) cheat2Flag('save-edited', {keys: edited});
  return edited;
}
function cheat2GainIssues(prev, next, granted){ const out = []; if(!prev || !next) return out;
  Object.keys(CHEAT2_GAIN_CAP).forEach(k=>{ const up = (Number(next[k]) || 0) - (Number(prev[k]) || 0) - ((granted || {})[k] || 0); if(up > CHEAT2_GAIN_CAP[k]) out.push({k, up: Math.round(up)}); });
  return out; }
function versionBanner(kind, text, btnLabel, onBtn){
  if(document.getElementById('versionBanner')) return;
  const b = document.createElement('div'); b.id = 'versionBanner'; b.className = 'version-banner is-' + kind; b.setAttribute('role', 'alert');
  b.innerHTML = `<span>${escapeHtml(text)}</span>${btnLabel ? `<button type="button" class="btn small primary">${escapeHtml(btnLabel)}</button>` : ''}<button type="button" class="btn small ghost vb-close" aria-label="Dismiss">✕</button>`;
  const go = b.querySelector('.btn.primary'); if(go) go.onclick = onBtn;
  b.querySelector('.vb-close').onclick = ()=> b.remove();
  document.body.appendChild(b);
  try{ fxHook('banner', b); }catch(e){}
}
function bwSwOn(){ try{ if(BW.packed || bwSwStop || !navigator.serviceWorker || location.protocol !== 'https:' || window.top !== window || (navigator.connection || {}).saveData) return; if(/[?&]nosw\b/.test(location.search)) return bwSwOff(); navigator.serviceWorker.register('sw.js', {updateViaCache: 'none'}).catch(()=>{}); }catch(e){} }
function getCardDefs(){
  const res = getCardDefs0();
  try{ const dd = matchState && matchState.engine && matchState.engine.derivedDefs; if(dd) for(const k in dd){ if(res[k] !== dd[k]) res[k] = dd[k];
    const r = dd[k]; if(r && r.relicOf && !r._relicNamed){ const b = res[r.relicOf]; if(b && b.name){ r.name = TX('ui.relic-name', {name: b.name}); r._relicNamed = true; } }
    if(r && r.fossilOf && !r._fossilNamed){ const b = res[r.fossilOf]; if(b && b.name){ r.name = TX('ui.fossil-name', {name: b.name}); r._fossilNamed = true; } }
    if(r && r.sk2Palisade && !r._sk2Named){ r.name = TX('ui.sk2-palisade-name'); r._sk2Named = true; }
    if(r && r.bulwarkShield && !r._enNamed){ r.name = TX('ui.en-bulwark-shield'); r._enNamed = true; }
    if(r && r.sk2Forged && !r._sk2Named){ r.name = TX('ui.sk2-forged-name'); r._sk2Named = true; } } }catch(e){}
  return res;
}
function clanFromMap(id){ const c = CLAN_TOKENS[id], n = c ? mapUnlockNumberOf(c.maps[0]) : null; return n == null ? 0 : n; }
function rw3Want(d){ const n = (rw3State.n || {})[d.id]; return Math.max(0, Math.min(n == null ? 1 : Math.round(Number(n)) || 0, maxCopiesForRarity(d.rarity || 'common'))); }
function u3WireChipPeek(listEl, sel){ sel = sel || '.conquest-map-item';
  if(!listEl || listEl.dataset.u3Peek) return; listEl.dataset.u3Peek = '1';
  let t = 0, x0 = 0, y0 = 0, peek = null, held = false;
  const clear = ()=>{ clearTimeout(t); t = 0; };
  const hide = ()=>{ if(peek){ const p = peek; peek = null; setTimeout(()=> p.remove(), 900); } };
  listEl.addEventListener('pointerdown', e=>{
    if(e.pointerType !== 'touch') return; const chip = e.target.closest(sel); if(!chip) return;
    held = false; x0 = e.clientX; y0 = e.clientY; clear();
    t = setTimeout(()=>{ t = 0; held = true; document.querySelectorAll('.u3-chip-peek').forEach(p=> p.remove());
      const tip = chip.getAttribute('aria-label') || chip.getAttribute('title') || ''; if(!tip) return;
      const r = chip.getBoundingClientRect(); peek = document.createElement('div'); peek.className = 'u3-chip-peek'; peek.setAttribute('role', 'tooltip'); peek.textContent = tip;
      peek.style.left = Math.max(70, Math.min(innerWidth - 70, r.left + r.width/2)) + 'px'; peek.style.top = (r.bottom + 8) + 'px'; document.body.appendChild(peek);
      try{ navigator.vibrate && navigator.vibrate(8); }catch(_){} }, 450);
  }, {passive:true});
  listEl.addEventListener('pointermove', e=>{ if(t && Math.hypot(e.clientX - x0, e.clientY - y0) > 10) clear(); }, {passive:true});
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(k=> listEl.addEventListener(k, ()=>{ clear(); hide(); }, {passive:true}));
  listEl.addEventListener('click', e=>{ if(held){ held = false; e.stopPropagation(); e.preventDefault(); } }, true);
  listEl.addEventListener('contextmenu', e=>{ if(e.target.closest(sel)) e.preventDefault(); });
}
function mainConquestMaps(){ return (typeof CONQUEST_MAPS!=='undefined' ? CONQUEST_MAPS : []).filter(m=> !m.sub); }
async function logTxn(entry){
  entry.at = nowIso();
  entry.source = entry.source || 'Codex';
  if(!dbHandle){ localTxns.unshift(entry); if(localTxns.length>300) localTxns.pop(); persistLocalTxns(); return; }
  try{ await dbHandle.collection('txns').add(entry); }catch(e){   }
}
function net1OvrSlim(r){ return r.deleted ? r : {id: r.id, data: r.data, deleted: r.deleted, deleted_snapshot: null, updated_at: r.updated_at}; }
async function net1OvrSnaps(rows){
  const ids = rows.filter(r=> r && r.deleted && typeof r.id === 'string' && !r.id.startsWith('__cfg:')).map(r=> r.id);
  if(!ids.length) return rows;
  const { data, error } = await sbClient.from('card_overrides').select('id, deleted_snapshot').in('id', ids);
  if(error || !Array.isArray(data)) throw error || new Error('no snapshots');
  const m = {}; data.forEach(s=>{ if(s && s.id) m[s.id] = s.deleted_snapshot; });
  return rows.map(r=> ids.includes(r.id) ? Object.assign({}, r, {deleted_snapshot: m[r.id] == null ? null : m[r.id]}) : r);
}
function net1OvrCacheWrite(rows, at, merge){
  try{
    let cache = merge ? JSON.parse(localStorage.getItem(NET1_OVR_CACHE_KEY) || 'null') : {build: NET1_OVR_FMT, at, rows: {}};
    if(!cache || cache.build !== NET1_OVR_FMT || !cache.rows) return;
    rows.forEach(r=>{ if(r && typeof r.id === 'string') cache.rows[r.id] = net1OvrSlim(r); });
    localStorage.setItem(NET1_OVR_CACHE_KEY, JSON.stringify(cache));
  }catch(e){ try{ localStorage.removeItem(NET1_OVR_CACHE_KEY); }catch(e2){} }
}
function applyOverrideRow(r){
  if(!r || typeof r.id !== 'string') return null;
  ovrOnPage[r.id] = r.updated_at;
  if(r.id.startsWith('__cfg:')){ applyCloudCfgRow(r); return 'cfg'; }
  if(CARD_ID_RENAMED[r.id]) return null;
  cloudOverrideIds.add(r.id);
  if(r.deleted){ liveDeletes[r.id] = true; liveTombstones[r.id] = {id:r.id, __deleted:true, deletedSnapshot:r.deleted_snapshot, deletedAt:r.updated_at}; delete liveCards[r.id]; }
  else { const d = r.data && cloudCardData(r); if(d) liveCards[r.id] = d; else delete liveCards[r.id]; delete liveDeletes[r.id]; delete liveTombstones[r.id]; }
  return 'card';
}
async function loadCloudCardOverrides(){
  if(!sbClient) return;
  try{
    const data = await net1OvrLoadRows();
    if(!Array.isArray(data)) return;
    net1OvrPolledAt = Date.now(); ovrListed = true;
    const there = new Set(data.map(r=> r.id)), gone = Object.keys(ovrOnPage).filter(id=> !there.has(id));
    const kinds = data.filter(r=> ovrOnPage[r.id] !== r.updated_at).map(applyOverrideRow).concat(gone.map(dropOverrideRow)); ovrSince(data);
    if(kinds.includes('card')) onCardsChanged();
  }catch(e){   }
}
function applyCloudNodeEdits(mapId, r){
  const localAt = (nodeEdits[mapId] && nodeEdits[mapId]._localAt) || 0, cloudAt = Date.parse(r.updated_at || '') || 0;
  if(localAt && localAt > cloudAt){ setTimeout(()=>{ if(cloudCardAdmin) publishNodeEdits(mapId); }, 4000); return; }
  if(r.deleted || !r.data || !r.data.edits) delete nodeEdits[mapId]; else nodeEdits[mapId] = migrateNodeEditSet(mapId, r.data.edits);
  persistNodeEdits();
  try{ applyNodeEdits(); if(document.getElementById('conquestCanvas') && !conquestLayoutEdit) renderPlay(); }catch(e){}
}
function fxLevelSetting(){
  let v = null; try{ v = localStorage.getItem(FX_KEY); }catch(e){}
  if(FX_ORDER.includes(v)) return v;
  const lowPower = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.connection && navigator.connection.saveData);
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  return reduce ? 'low' : lowPower ? 'med' : 'high';
}
function fxAutoEnabled(){ try{ return localStorage.getItem(FX_AUTO_KEY) !== 'off'; }catch(e){ return true; } }
function artWarmAffordsAll(){
  try{ const c = navigator.connection; if(!c) return !(window.matchMedia && matchMedia('(pointer: coarse)').matches); return !(c.saveData || c.type === 'cellular' || /(^|-)(2g|3g)$/.test(c.effectiveType || '')); }catch(e){ return true; }
}
function preloadFightAssets(m){
  if(!m || m._preloaded || m.fxLib) return; m._preloaded = true;
  fightPreloadHold.length = 0;
  const defs = getCardDefs(), ids = fightDefIdsOf(m), urls = new Set(), glyphs = new Set(['✖', '🧪', '💀', '⚡', '🕐', '⏳', '✨', '🔥', '❄️', '☠️', '🩸', '💥', '🛡', '🍃', '🌿', '✚', '🪵', '👻', '🐾', '🪓', '⏩', '🪃']);
  ids.forEach(id=>{ const d = defs[id]; if(d.art) urls.add(d.art); if(d.icon) glyphs.add(d.icon);
    Object.keys(d.effects || {}).forEach(k=>{ if(typeof SKILL_ICON !== 'undefined' && SKILL_ICON[k]) glyphs.add(SKILL_ICON[k]); }); });
  [1, 2].forEach(p=>{ const ch = m.players && m.players[p] && m.players[p].character; if(ch && ch.art) urls.add(ch.art); if(ch && ch.icon) glyphs.add(ch.icon); });
  try{ const fr = matchFieldRules(m); matchFieldCondRows(m, fr).forEach(row=>{ const a = fieldArtOf(fieldArtKeyOfRow(row, fr)); if(a) urls.add(a); }); }catch(e){}
  try{ const own = new Set([(matchFieldRules(m) || {}).field]); ids.forEach(id=>{ const d = defs[id]; if(d.field) own.add(d.field.id); if((d.effects || {}).rainmaker) own.add('rain'); });
    Object.entries(FIELD_EFFECT_ART_KEY).forEach(([f, k])=>{ const a = own.has(f) && fieldArtOf(k); if(a) urls.add(a); }); }catch(e){}
  try{ Object.values(CARD_BACKINGS).forEach(b=>{ if(b && b.art) urls.add(b.art); }); }catch(e){}
  try{ if([...ids].some(id=>{ const e = defs[id].effects || {}; return e.arrow || e.fireArrow || e.iceArrow; })){ if(ARROW_PNG) urls.add(ARROW_PNG); if(FIRE_ARROW_PNG) urls.add(FIRE_ARROW_PNG); } }catch(e){}
  urls.forEach(u=>{ if(!u || /^art\//.test(u)) return; try{ const img = new Image(); img.decoding = 'async'; img.src = u; if(img.decode) img.decode().catch(()=>{}); fightPreloadHold.push(img); }catch(e){} });
  try{ const g = document.createElement('div'); g.setAttribute('aria-hidden', 'true');
    g.style.cssText = 'position:fixed; left:-10000px; top:0; opacity:0; pointer-events:none; font-size:28px; white-space:nowrap; contain:strict; width:4000px; height:40px;';
    g.textContent = [...glyphs].join(' '); document.body.appendChild(g); setTimeout(()=> g.remove(), 1500); }catch(e){}
  try{ const c = SoundKit.audioContext && SoundKit.audioContext(); if(c){ if(c.state === 'suspended' && c.resume) c.resume().catch(()=>{});
    const b = c.createBuffer(1, 1, c.sampleRate), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(); } }catch(e){}
}
function artPosOf(d){ const v = d && d.artPosY; if(v === undefined || v === null || v === '') return null; const n = Math.round(Number(v)); return Number.isFinite(n) && n !== 50 ? Math.max(0, Math.min(100, n)) : null; }
function cardIcoHTML(d, lazy){
  if(d && d.art){
    if(lazy) return `<img class="card-art-img" src="${d.art}"${artPosStyle(d)} alt="${escapeAttr(d.name||'')}" draggable="false" decoding="async" loading="lazy" onerror="bwArtFail(this)"><span class="ico-emoji-fallback" style="display:none">${escapeAttr((d && d.icon) || '❔')}</span>`;
    const icon = escapeAttr((d && d.icon) || '❔');
    return `<img class="card-art-img" src="${d.art}"${artPosStyle(d)} alt="${escapeAttr(d.name||'')}" draggable="false" decoding="sync" loading="eager" onerror="bwArtFail(this)"><span class="ico-emoji-fallback" style="display:none">${icon}</span>`;
  }
  if(d && Array.isArray(d.archetypes) && d.archetypes.includes('Shadow')) return `<span class="ico-shadow">${d.icon || '❔'}</span>`;
  return (d && d.icon) || '❔';
}
function cardArchetypeKey(d){
  const line = inferMechanicLine(d||{}); if(line && line !== 'none' && line !== 'None' && CARD_ARCHETYPE_MARK[line]) return line;
  if((d.archetypes||[]).includes('Ecclesia') || d.prayerReq > 0) return 'grace';
  return null;
}
function archMarkHTML(d, waitShown, live){
  if(!d || d.isCastle || d.field || d.cardType==='materia') return '';
  const key = cardArchetypeKey(d); if(!key) return '';
  if(cardFrameArch(d, cardBackingKind(d))) return '';
  let [t, icon] = CARD_ARCHETYPE_MARK[key];
  const ww = !waitShown ? 0 : live ? 24 : (Math.min(3, Math.max(1, d.wait|0)) * 11 + 14);
  return `<div class="archmark ${waitShown ? 'with-wait' : ''}" style="--ww:${ww}px" title="${escapeAttr(t + ' archetype')}" aria-hidden="true">${icon}</div>`;
}
function socketsRevealed(){ try{ if(typeof adminModeEnabled !== 'undefined' && adminModeEnabled && adminAllowed()) return true; }catch(e){} try{ return furthestMapReached() >= SOCKET_REVEAL_MAP; }catch(e){ return false; } }
function nmShown(name){ try{ return (window.BramblewoodI18n && BramblewoodI18n.translate(String(name || ''))) || name; }catch(e){ return name; } }
function nmHTML(name, costParts, wait){ const eng = name; name = nmShown(name); const sc = nmFitScale(name), ce = nmPartsEm(costParts), we = nmWaitEm(wait);
  const lw = Math.max(1, ...String(name || '').split(/\s+/).filter(Boolean).map(nmWidthEm));
  const st = `--nm-lw:${Math.round(lw * 100) / 100};--nm-w:${Math.round(nmWidthEm(name) * 100) / 100};` + (ce ? `--nm-cem:${ce};` : '') + (we ? `--nm-wem:${we};` : '');
  const words = String(name || '').split(/\s+|(?<=-)/).filter(Boolean).map(nmWidthEm);
  const lines = room=>{ let n = 0, run = room; for(const e of words){ if(run + .25 + e <= room) run += .25 + e; else { n += Math.ceil(e / room) || 1; run = e % room || room; } } return n; };
  return `<div class="nm${lines(4.7) > 2 || words.some(e=> e > 4.7) ? ' nm-long' : ''}${lines(6.9) > 3 ? ' nm-xlong' : ''}"${typeof nmFontOk === 'undefined' || nmFontOk ? '' : ` data-est="${escapeAttr(eng)}"`  } style="${st}"><span class="nmt"${sc < 1 ? ` style="--nm-s:${sc}"` : ''}>${escapeHtml(eng)}</span></div>`; }
function armorRowOf(d, live){
  const e = (maskHiddenSkills(d).effects) || {}, o = (ownDefOf(d).effects) || {};
  if(d._foe && ['armor', 'magicArmor'].some(k=> (d.effects||{})[k] && !e[k])) return '';
  const own = armorN(o.armor), ownM = armorN(o.magicArmor);
  return armorRowHTML(live ? live.armor : armorN(e.armor), e.armor === undefined && !live ? 0 : own, live ? live.magic : armorN(e.magicArmor), e.magicArmor === undefined && !live ? 0 : ownM);
}
function triggerActionEmoji(t){
  const defs = getCardDefs();
  switch(t.do){
    case 'spawnCard': return (defs[t.defId] && defs[t.defId].icon) || '🐣';
    case 'damage': return (t.who==='enemy' && t.sub==='random') ? '🏹' : '💥';
    case 'missile': case 'arrow': return '🏹';
    case 'muster': return '🎺';
    case 'positionBeam': return '🌈';
    case 'gain': return ({lumber:'🪵', grace:'🕊️', stone:'🪨', devilry:'★'})[t.resource||'lumber'] || '🪵';
    case 'exileGrave': return '🪦';
    case 'exile': return whoOfAction(t)==='self' ? '🪦' : '🌫';
    case 'drawCard': return '🂠';
    case 'buff': return '💪';
    case 'debuff': return '🔻';
    case 'poison': return '☠';
    case 'bleed': return '🩸';
    case 'expose': return '🎯';
    case 'stun': return '💫';
    case 'stunPlayer': return '🚫';
    case 'heal': return '💚';
    case 'shield': return '💠';
    case 'rebuild': return '🔨';
    case 'cleanse': return '🫧';
    case 'addWait': return '⏳';
    case 'grantFastForward': return '⏩';
    case 'reduceWaitOfSpawned': return '⏩';
    case 'swapPositions': return '🔄';
    case 'mindControl': return '🪢';
    case 'refine': return '✨';
    case 'rend': return '💔'; case 'enfeeble': return '🪶'; case 'harden': return '🗻'; case 'embolden': return '💪';
    default: return '❔';
  }
}
function eng28FightDark(){ try{ const m = matchState; if(!m) return false; if(matchDarkLevel(m)) return true;
  return [1, 2].some(pid=> m.players && m.players[pid] && ['left', 'center', 'right'].some(sd=> (m.players[pid].row[sd] || []).some(c=> c && c.hp > 0 && ((getCardDefs()[c.defId] || {}).effects || {}).castDarkness))); }catch(e){ return false; } }
function echo1PipOff(bopts){ if(!eng28DarkPipOff(bopts)) return false; try{ const m = matchState, f = m.engine && m.engine.getField ? m.engine.getField() : null; if(f && f.id === 'fog') return false;
  return ![1, 2].some(pid=> m.players && m.players[pid] && ['left', 'center', 'right'].some(sd=> (m.players[pid].row[sd] || []).some(c=> c && c.hp > 0 && (c.smoke > 0 || c.blind > 0 || ((getCardDefs()[c.defId] || {}).effects || {}).stealth)))); }catch(e){ return false; } }
function pips2Post(out, kOf, bopts){
  const lv = bopts && bopts.live; if(!lv || lv.uid == null) return;
  let c = null; try{ c = currentCardByUidSafe(lv.uid); }catch(err){} if(!c) return;
  const m = (typeof matchState !== 'undefined' && matchState && !matchState.over) ? matchState : null, todo = [];
  for(let i = out.length - 1; i >= 0; i--){ const h = out[i]; if(typeof h !== 'string') continue;
    const k = kOf.get(h) || (/data-sk="(\w+)"/.exec(h) || [])[1]; if(!k) continue;
    let st = null; try{ st = pips2State(k, c, null, lv); }catch(err){ st = null; }
    let rel = true; if(m && PIPS3_REL[k]){ try{ rel = !!PIPS3_REL[k](m, c, lv); }catch(err){ rel = true; } }
    todo.unshift({i, h, k, st, rel}); }
  const del = [];
  todo.forEach(t=>{ const {i, h, k, st, rel} = t; let an = null;
    if(st && st.gone) an = pips3Anim(lv.uid, k, 'spent'); else if(!rel) an = pips3Anim(lv.uid, k, 'away'); else if(m && PIPS3_REL[k]) an = pips3Anim(lv.uid, k, 'back');
    if(an && an.gone){ del.push(i); return; }
    if(st && st.gone && !an) return;
    if(!st && !an) return; const s2 = st || {};
    if(s2.on === undefined && s2.n == null && !s2.grey && !an) return;
    const cls = ('p2-pip ' + (s2.on ? 'p2-on' : s2.on === false ? 'p2-off' : '') + (s2.grey ? ' p2-grey' : '') + (s2.n != null || s2.inl ? ' p2-col' : '') + (an ? ' ' + an.cls : '')).trim(), nh = `<span class="${cls}${s2.tip ? ' p2-cnt' : ''}" data-p2="${k}"${s2.n != null ? ` data-p2n="${s2.n}"` : ''}${s2.tip ? ` title="${escapeAttr(s2.tip)}" aria-label="${escapeAttr(s2.tip)}"` : ''}${an ? ` style="${an.style}"` : ''}>${s2.tip ? h.replace(/ (title|aria-label)="[^"]*"/g, '') : h}${s2.inl ? `<b class="p2-n">${s2.inl}</b>` : ''}</span>`;
    out[i] = nh; kOf.set(nh, k); });
  del.sort((a, b)=> b - a).forEach(i=> out.splice(i, 1));
}
function dcSetFace(root, face){ const dc = root && (root.matches && root.matches('[data-dc]') ? root : root.querySelector && root.querySelector('[data-dc]')); if(!dc) return;
  if(dc._dc) return dc._dc.show(face); dc.classList.toggle('is-still', detailStill()); dc.dataset.face = face === 'back' ? 'back' : 'front'; }
function ceRefreshMapChips(kind){
  if(kind === 'status' || typeof editingCard === 'undefined' || !editingCard) return;
  const box = document.getElementById('ceMapChips'); if(!box || !box.closest('#editorOverlay')) return;
  const t = document.createElement('template'); let h = cardFirstMapHTML(editingCard).trim(); try{ h = EmojiStyle.htmlBlock(h); }catch(e){}   t.innerHTML = h; const nb = t.content.firstElementChild; if(!nb) return;
  box.replaceWith(nb); ceBindMapChips(nb);
}
function loadMatchStats(){
  try{
    const raw = localStorage.getItem('bramblewood_arena_stats');
    if(raw){
      const s = JSON.parse(raw);
      if(s.curStreak==null) s.curStreak = 0;
      if(s.curStreakType==null) s.curStreakType = null;
      if(s.bestWinStreak==null) s.bestWinStreak = 0;
      return s;
    }
  }catch(e){}
  return {played:0, wins:0, losses:0, draws:0, curStreak:0, curStreakType:null, bestWinStreak:0};
}
function refreshAccountUI(){
  const signedIn = isSignedIn();
  if(signedIn) hideSignInBanner();
  const chip = document.getElementById('accountChip');
  if(chip){
    chip.hidden = false;
    chip.classList.toggle('signed-in', signedIn);
    const txt = document.getElementById('accountChipText');
    if(txt){ if(signedIn) txt.textContent = cloudUserLabel || 'Signed in'; else txt.innerHTML = '<span class="acc-long">Guest · </span>Sign in'; }
    chip.setAttribute('aria-label', signedIn ? (cloudUserLabel || 'Signed in') : 'Sign in');
    chip.title = signedIn ? `Signed in${cloudUserEmail ? ' as '+cloudUserEmail : ''}. Click to open Profile.` : 'Guest: progress is saved on this device only. Click to sign in.';
  }
  const line = document.getElementById('entranceAccountLine');
  if(line){
    line.hidden = !signedIn;
    line.innerHTML = signedIn ? `${cloudUserAvatar ? `<img src="${escapeAttr(cloudUserAvatar)}" alt="" referrerpolicy="no-referrer">` : '✅'} <span>Signed in as ${escapeHtml(cloudUserLabel || cloudUserEmail || 'your account')}</span>` : '';
  }
  const entranceBtn = document.getElementById('entranceSignInBtn');
  if(entranceBtn) entranceBtn.hidden = signedIn;
  const nameInput = document.getElementById('loginNameInput');
  if(signedIn && nameInput && !nameInput.value && cloudUserLabel && cloudUserLabel!==cloudUserEmail){
    nameInput.value = cloudUserLabel.split(' ')[0].slice(0,24);
  }
}
function toastShow(q){
  const message = q.message, kind = q.kind;
  let host = document.getElementById('toastHost');
  if(!host){ host = document.createElement('div'); host.id = 'toastHost'; host.className = 'toast-host'; document.body.appendChild(host); }
  host.classList.toggle('at-top', !!document.querySelector('.winloss-overlay'));
  const t = document.createElement('div');
  t.className = 'toast' + (kind ? ' toast-'+kind : ''); t._q = q; t._at = Date.now();
  t.setAttribute('role', 'status');
  t.textContent = message;
  host.appendChild(t);
  try{ fxHook('toast', t, message, kind); }catch(e){}
  requestAnimationFrame(()=> t.classList.add('show')); stackSync(); toastTurn();
}
function markNameChosen(){ try{ localStorage.setItem(NAME_CHOSEN_KEY, '1'); }catch(e){} }
function cloudTestOffline(){ try{ return !!navigator.webdriver && !window.__bwAllowCloud; }catch(e){ return false; } }
function cloudShardsRefused(error){ return !!error && error.code !== 'PGRST204' && error.code !== '42703' && /raid_shards/i.test(error.message || '') && !/could not find|column/i.test(error.message || ''); }
function cloudPushCurrencies(){
  if(!sbClient || !isSignedIn() || !cloudSyncSettled()) return;
  if(cloudCurPushQueued) return cloudCurPushQueued;
  const send = ()=>{ cloudCurPushQueued = null; if(!sbClient || !isSignedIn() || !cloudSyncSettled()) return Promise.resolve();
    walletAdopt();
    const row = { profile_id: cloudUserId, gold: myCurrencies.gold, gems: myCurrencies.gems, dust: myCurrencies.dust, metal: myCurrencies.metal||0, raid_points: myCurrencies.raidPoints||0, raid_points_updated_at: myCurrencies.raidPointsUpdatedAt||new Date().toISOString() };
    if(cloudShardsColumn !== false) row.raid_shards = raidShardsClean(myCurrencies.raidShards);
    if(Date.now() < cloudShardsHoldUntil) delete row.raid_shards;
    if(cloudBlossomsColumn !== false) row.blossoms = Math.max(0, Math.floor(myCurrencies.blossoms || 0));
    const retry = (error, n)=>{ let again = false;
      if(row.blossoms != null && cloudBlossomsColumnMissing(error)){ cloudBlossomsColumn = false; delete row.blossoms; again = true; }
      else if(row.raid_shards && cloudShardsRefused(error)){ cloudShardsHoldUntil = Date.now() + 600000; delete row.raid_shards; again = true; }
      else if(row.raid_shards && cloudShardsColumnMissing(error)){ cloudShardsColumn = false; delete row.raid_shards; again = true; }
      if(!again || n > 2) return; return walletWrite(row).then(r=>{ const e = r && r.error; if(e) return retry(e, n + 1); }, ()=>{}); };
    return walletWrite(row).then(r=>{ const error = r && r.error;
      if(error) return retry(error, 0);
      if(row.raid_shards) cloudShardsColumn = true; if(row.blossoms != null) cloudBlossomsColumn = true; }, ()=>{}); };
  const p = (cloudCurPushInFlight || Promise.resolve()).then(send);
  cloudCurPushQueued = p;
  const tail = p.then(()=>{ if(cloudCurPushInFlight === tail) cloudCurPushInFlight = null; });
  cloudCurPushInFlight = tail;
  return p;
}
async function cloudCardRows(uid, cols){
  const rows = [];
  for(;;){
    let q = sbClient.from('player_card_unlocks').select(cols, {count: 'exact'}).eq('profile_id', uid); if(rows.length) q = q.gt('card_id', rows[rows.length - 1].card_id);
    const { data, error, count } = await q.order('card_id');
    if(error || !Array.isArray(data)) return {data: null, error: error || {message: 'no card rows'}};
    rows.push(...data);
    if(data.length >= (Number.isFinite(count) ? count : data.length < 1000 ? 0 : Infinity)) return {data: rows, error: null};
    if(!data.length) return {data: null, error: {message: 'card rows cut short'}};
  }
}
function deckContentHash(d){ return deckStable({n: (d && d.name) || '', c: (d && d.characterId) || null, l: (d && d.leaderId) || null, k: (d && d.counts) || {}, x: (d && d.looks && Object.keys(d.looks).length) ? d.looks : null}); }
function deckSyncTomb(id, now){ if(!id) return; const t = deckSyncRead(deckSyncKey(DECK_SYNC_TOMBS_KEY)); t[id] = now || Date.now(); deckSyncWrite(deckSyncKey(DECK_SYNC_TOMBS_KEY), t); }
function deckSyncMerge(local, rows, o){
  o = o || {}; const tombs = o.tombs || {}, seen = o.seen || {}, nextSeen = Object.assign({}, seen);
  const L = new Map(), C = new Map(); (local || []).forEach(d=>{ if(d && d.id) L.set(d.id, d); });
  (rows || []).forEach(r=>{ if(r && r.id) C.set(r.id, deckFromRow(r)); });
  const keep = new Map(), removed = [], deleteRemote = [], dropTombs = [];
  const ids = Array.from(new Set([].concat(Array.from(L.keys()), Array.from(C.keys()), Object.keys(tombs))));
  ids.forEach(id=>{
    const l = L.get(id), c = C.get(id), t = Number(tombs[id]) || 0;
    if(c && c.deletedAt){
      if(l && (Number(l.updatedAt) || 0) > c.deletedAt) keep.set(id, l);
      else if(l) removed.push(l);
      if(t) dropTombs.push(id); delete nextSeen[id]; return; }
    if(t && !l){
      if(c && c.updatedAt > t){ keep.set(id, c); dropTombs.push(id); nextSeen[id] = c.updatedAt; }
      else if(c) deleteRemote.push(id);
      else { dropTombs.push(id); delete nextSeen[id]; }
      return; }
    if(t && l) dropTombs.push(id);
    if(l && c){
      const lu = Number(l.updatedAt) || 0;
      if(c.updatedAt > lu){ const w = Object.assign({}, c); if(w.looks === undefined && l.looks) w.looks = l.looks; keep.set(id, w); }
      else keep.set(id, l);
      nextSeen[id] = c.updatedAt; return; }
    if(l){
      if(seen[id] != null && (Number(l.updatedAt) || 0) <= Number(seen[id])){ removed.push(l); delete nextSeen[id]; }
      else keep.set(id, l);
      return; }
    if(c){ keep.set(id, c); nextSeen[id] = c.updatedAt; }
  });
  let decks = (local || []).filter(d=> d && keep.has(d.id)).map(d=> keep.get(d.id));
  const fresh = Array.from(keep.values()).filter(d=> !L.has(d.id)).sort((a, b)=> (a.updatedAt || 0) - (b.updatedAt || 0));
  decks = decks.concat(fresh).map(d=>{ const x = Object.assign({}, d); delete x.deletedAt; return x; });
  if(!decks.length && removed.length){ decks = removed.splice(0).map(d=> Object.assign({}, d)); }
  return {decks, removed, deleteRemote, dropTombs, seen: nextSeen};
}
function deckSyncColMissing(error){ if(!error) return null; const m = String(error.message || '');
  if(error.code === 'PGRST204' || error.code === '42703' || /column/i.test(m)){ if(/deleted_at/i.test(m)) return 'deleted_at'; if(/looks/i.test(m)) return 'looks'; }
  return null; }
function placeStamina(where){ const P = STAMINA_PLACES[where]; return P ? staminaSteps(P.key, P.costs.length) : 0; }
function energyMax(){ return ENERGY_MAX_BASE + STAMINA_ORDER.reduce((s, w)=> s + STAMINA_PLACES[w].each * placeStamina(w), 0); }
function saveEnergyState(s){ if(s && s.ui17Inf) return;   try{ localStorage.setItem(ENERGY_KEY, JSON.stringify(s)); }catch(e){} }
function htmlOnce(el, html){ if(el && el._html !== html){ el._html = html; el.innerHTML = html; } }
function refreshEnergyHud(){
  const s = settleEnergy();
  const nextMs = msUntilNextEnergyTick();
  const ico = '<span class="energy-ico">⚡</span>';
  const clock = ms=>{ const sec = Math.max(0, Math.ceil(ms/1000)), h = Math.floor(sec/3600), m = Math.floor(sec%3600/60), ss = sec%60; return h ? `${h}:${String(m).padStart(2,'0')}:${String(ss).padStart(2,'0')}` : `${String(m).padStart(2,'0')}:${String(ss).padStart(2,'0')}`; };
  const html = s.ui17Inf ? `<span class="ui17-inf" title="${escapeAttr(TX('ui.ui17-inf-energy'))}">∞</span>${ico}`   : `${s.current}/${energyMax()}${ico}${s.current < energyMax() && nextMs != null ? `<span class="energy-next"> ${clock(nextMs)}</span>` : ''}`;
  const low = s.current < ENERGY_COST.skirmish;
  [['energyPill','energyPillText'], ['energyPillPlay','energyPillPlayText']].forEach(([pillId, textId])=>{
    const pill = document.getElementById(pillId);
    const textEl = document.getElementById(textId);
    htmlOnce(textEl, html);
    if(pill) pill.classList.toggle('energy-low', low);
  });  try{ refreshEnergyButtons(); nav3Coins(); }catch(e){}
}
function settleRaidPoints(){
  const RM = raidTicketModel(); if(!RM){ if(myCurrencies.raidPoints==null) myCurrencies.raidPoints = RAID_POINTS_MAX; return myCurrencies.raidPoints; }
  const box = raidTicketBox(), s = RM.settleTickets(box, Date.now(), {cap: RAID_POINTS_MAX, regenMs: RAID_POINTS_REGEN_MS});
  if(s.n !== box.n || s.cycle !== box.cycle || (s.n < RAID_POINTS_MAX && s.at !== box.at)) storeRaidTicketBox(s);
  return myCurrencies.raidPoints;
}
function currentRaidPoints(){ return settleRaidPoints(); }
function statsAtLevel(d, L){
  if((L|0) < cardBaseLevel(d)){ const ov0 = d.levelStats && (d.levelStats[0] || d.levelStats['0']); const r = v=> v==null ? v : Math.max(v > 0 ? 1 : 0, Math.round(v * 0.85));
    return {attack: ov0 && ov0.attack != null ? ov0.attack : r(d.attack), health: ov0 && ov0.health != null ? ov0.health : r(d.health)}; }
  const cap = cardMaxLevel(d) === 10 ? 11 : cardMaxLevel(d);
  const base = cardBaseLevel(d), lv = Math.max(base, Math.min(cap, L|0));
  const ov = d.levelStats && (d.levelStats[lv] || d.levelStats[String(lv)]);
  if(ov) return {attack: ov.attack!=null ? ov.attack : d.attack, health: ov.health!=null ? ov.health : d.health};
  const row = lv > base ? forgeCurveOf(d).rows[lv] : null;
  return {attack: row ? row.attack : d.attack, health: row ? row.health : d.health};
}
function isHatchling(id){ return hatchlingIds().has(id) && !((typeof myCardLevels !== 'undefined' && myCardLevels && myCardLevels[id]) > 0); }
function getCardLevel(defId){ if(isHatchling(defId)) return 0; const d = (typeof CARD_DEFS_BASELINE!=='undefined' && CARD_DEFS_BASELINE[defId]) || (typeof liveCards!=='undefined' && liveCards[defId]) || null; return Math.max(cardBaseLevel(d), Math.min(LIMIT_BREAK_LEVEL, myCardLevels[defId]||0)); }
function copiesOtherTab(){ try{ return localStorage.getItem('bramblewood_arena_card_copies') !== copiesSavedText; }catch(e){ return false; } }
function copyPaidLevels(id, c){ return Math.max(0, copyLevel(id, c) - copyBaseLevelOf(id)); }
function bestCopyIdx(id){ const o = copyOrder(id); return o.length ? o[0] : -1; }
function topCopyLevel(id){ const a = myCardCopies[id] || []; let t = -1; a.forEach(c=>{ const L = copyLevel(id, c); if(L > t) t = L; }); return t; }
function setAdminMode(on){
  if(on && !adminAllowed()){ try{ showToast('Admin tools need an admin account.', 'warn'); }catch(e){} adminModeEnabled = false; syncTestRules(); try{ c13SyncAdminSubMaps(); }catch(e){} return; }
  const was = adminModeEnabled; adminModeEnabled = !!on;
  try{ localStorage.setItem(ADMIN_MODE_KEY, adminModeEnabled?'1':'0'); }catch(e){}
  syncTestRules();
  try{ c13SyncAdminSubMaps(); }catch(e){}
  bwAdminWarm();
  if(was !== adminModeEnabled){ try{ document.body.classList.toggle('is-admin', adminModeEnabled); }catch(e){}
    try{ const cd = document.getElementById('cdCloseXBtn'); if(cd) cd.click(); }catch(e){}
    try{ if(!adminModeEnabled) codexShowUnseen = false; }catch(e){}
    try{ if(!matchState && typeof switchTab === 'function' && currentTab) switchTab(currentTab); }catch(e){} }
}
function addCastleDuplicate(id, n){ const d = loadJSONKey(CASTLE_DUPS_KEY); d[id] = ((d[id])|0) + (n||1); try{ localStorage.setItem(CASTLE_DUPS_KEY, JSON.stringify(d)); }catch(e){} }
function heroXpToNext(L){ return Math.round(10 + 1.5*L + 0.04*L*L); }
function heroLevelFromXp(xp){ let L = 1, left = xp; while(L < HERO_MAX_LEVEL && left >= heroXpToNext(L)){ left -= heroXpToNext(L); L++; } return {level:L, into:left, need: L < HERO_MAX_LEVEL ? heroXpToNext(L) : 0}; }
function heroXpSections(L){ const need = heroXpToNext(L), a = Math.round(need / 3); return {need, battle: a, materia: a, either: need - 2 * a}; }
function heroSkillDef(key){ return [...PASSIVE_DEFS, ...ACTIVE_PRESETS].find(p=> p.key===key); }
function ratingWeightOf(d){ if(!d) return 0; const r = d.rarity || 'common', as = (RARITY_DEFS.find(x=> x.key===r) || {}).as; return RATING_WEIGHT[r] || RATING_WEIGHT[as] || 1; }
function ratingLevelFactor(L, cap){ L = Math.max(0, Math.min(cap || 11, Number(L)||0)); return L <= 0 ? 0.7 : 1 + (L - 1) * 0.31; }
function attachDelayedTooltip(el, text, delayMs){
  if(!el) return;
  delayMs = delayMs==null ? 1000 : delayMs;
  let timer = null;
  const show = ()=>{
    timer = null;
    if(!el.isConnected) return;
    if(!__delayedTooltipEl){
      __delayedTooltipEl = document.createElement('div');
      __delayedTooltipEl.className = 'tab-hover-tip';
      document.body.appendChild(__delayedTooltipEl);
    }
    __delayedTooltipEl.textContent = text;
    __delayedTooltipEl.hidden = false;
    const r = el.getBoundingClientRect();
    __delayedTooltipEl.style.left = (r.left + r.width/2) + 'px';
    __delayedTooltipEl.style.top = (r.bottom + 8) + 'px';
    TipWatch.track(__delayedTooltipEl, el, hide);
  };
  const hide = ()=>{ if(timer){ clearTimeout(timer); timer=null; } if(__delayedTooltipEl) __delayedTooltipEl.hidden = true; };
  el.addEventListener('mouseenter', ()=>{ timer = setTimeout(show, delayMs); });
  el.addEventListener('mouseleave', hide);
  el.addEventListener('mousedown', hide);
}
function loadGauntletStreak(){ try{ return Number(localStorage.getItem(GAUNTLET_STREAK_KEY))||0; }catch(e){ return 0; } }
function loadGauntletBest(){ try{ return Number(localStorage.getItem(GAUNTLET_BEST_KEY))||0; }catch(e){ return 0; } }
function snapshotHash(d){ return String(hashStr(JSON.stringify(d))); }
function sf1ProgressMark(v){ const was = v && v.k && sf1ProgressMarkOf(v.uid, true); if(was && was.k) Object.keys(was.k).forEach(n=>{ if(!(n in v.k) && !PROGRESS_KEYS.includes(n)) v.k[n] = was.k[n]; }); sf1Mem = v; try{ if(v) localStorage.setItem(SAVEFAST1_PROGRESS_KEY, JSON.stringify(v)); else localStorage.removeItem(SAVEFAST1_PROGRESS_KEY); }catch(e){ try{ localStorage.removeItem(SAVEFAST1_PROGRESS_KEY); }catch(e2){} } }
function progressShrinkOk(){ try{ return localStorage.getItem(PROGRESS_SHRINK_OK_KEY) === '1'; }catch(e){ return false; } }
function storyBeforeFight(){ try{ document.querySelectorAll('#toastHost .toast').forEach(t=>{ if(t._q.road && !toastUrgent(t._q.kind)) toastCut(t); }); clearTimeout(toastTimer); toastTimer = setTimeout(toastTurn, 1500);   if(window.StoryUI && StoryUI.dismiss) StoryUI.dismiss('fight'); storyClearDock(); }catch(e){} }
function saveNodeShowcase(){ return ensureGroup("admin").then(()=> saveNodeShowcase.apply(this, arguments)); }
async function s1lWhenFree(map, hold){ for(let i = 0; i < 75; i++){ if(currentTab !== 'play' || playSubTab !== 'conquest' || conquestSelectedMap !== map.id) return false; if(hold && hold()) i--; else if(!s1lBusy()) return true; await sleep(400); } return false; }
function mapIdAt(n){ const m = mainConquestMaps()[n]; return m ? m.id : '~map' + n; }
function spotAfter(spot){ const a = spotAfterRaw(spot); return Array.isArray(a) ? (a[a.length - 1] || null) : a; }
function spotAfterKeys(spot){ const a = spotAfterRaw(spot); return (Array.isArray(a) ? a : [a]).filter(Boolean); }
function spreadMapSpots(canvas){
  if(!canvas || decorEditing()) return; const cr = canvas.getBoundingClientRect(); if(!cr.width) return;
  const box = e=>{ const n = e.querySelector('.map-spot-name'), ra = e.getBoundingClientRect()  , rn = n ? n.getBoundingClientRect() : ra;
    return {l: Math.min(ra.left, rn.left), r: Math.max(ra.right, rn.right), t: Math.min(ra.top, rn.top), b: Math.max(ra.bottom, rn.bottom)}; };
  const hit = (a, b, dx)=> a.l + dx < b.r && a.r + dx > b.l && a.t < b.b && a.b > b.t;
  const sp = [...canvas.querySelectorAll('.map-spot:not(.ui6-map-hidden)')].filter(e=> e.offsetParent).map(e=> ({e, r: box(e)})).sort((a, b)=> a.r.l - b.r.l), done = [];
  for(const x of sp){ let dx = 0;
    for(const q of done) if(hit(x.r, q.r, dx)) dx = q.r.r + 2 - x.r.l;
    if(dx && x.r.r + dx > cr.right - 2) dx = 0;
    if(dx){ const pct = dx / cr.width * 100, k = x.e.dataset.lkey, nx = (parseFloat(x.e.style.left) || 0) + pct; x.e.style.left = nx + '%'; x.r.l += dx; x.r.r += dx;
      const ln = k && canvas.querySelector(`.map-spot-links line[data-b="${CSS.escape(k)}"]`); if(ln) ln.setAttribute('x2', nx); }
    done.push(x); }
}
function subMapEntrancesHTML(map, progress){
  return CONQUEST_MAPS.filter(m=> m.sub && ((m.entry && m.entry.host) || m.parent)===map.id && m.entry && !(typeof dungeonHiddenFromPlayer === 'function' && dungeonHiddenFromPlayer(m))  ).map(sm=>{
    const open = isMapUnlocked(sm, progress), after = sm.entry.after && map.nodes.find(n=> n.key===sm.entry.after);
    const fightable = sm.nodes.filter(n=> n.kind!=='tutorial'), done = fightable.filter(n=> progress.completed.includes(conquestNodeId(sm.id, n.key))).length;
    const seen = !!loadDialogueFlags()['submap_seen:'+sm.id];
    const gateMap = !open && sm.entry.afterMapCleared && !conquestMapCleared(sm.entry.afterMapCleared) ? CONQUEST_MAPS.find(m=> m.id===sm.entry.afterMapCleared) : null;
    const gateName = gateMap ? gateMap.name + (!gateMap.sub && mapNumberOf(gateMap.id) != null ? ` (Map ${mapNumberOf(gateMap.id)})` : '') : '';
    const tip = open ? `${sm.name} — ${done}/${fightable.length} cleared` : gateMap ? `${sm.entry.label || 'A cave'} — Clear ${gateName} to open` : `${sm.entry.label || 'A cave'} — clear ${after ? after.name : 'more of this map'} to find a way in`;
    const below = sm.entry.belowSub ? CONQUEST_MAPS.find(m=> m.id === sm.entry.belowSub && m.entry) : null;
    const anchor = below ? decorPos(map.id, '~sub:'+below.id, {x: below.entry.x, y: below.entry.y}) : null;
    const p = decorPos(map.id, '~sub:'+sm.id, anchor ? {x: anchor.x, y: Math.min(96, anchor.y + (sm.entry.dy || 12))} : {x: sm.entry.x, y: sm.entry.y});
    const adminTag = sm.adminOnly ? `<span class="c13-admin-tag" aria-hidden="true" title="${escapeAttr(TX('ui.c13-admin-tag'))}">🛠️</span>` : '';
    const art = typeof areaSpriteHTML === 'function', spr = !art ? null : typeof DAILY_DUNGEONS !== 'undefined' && DAILY_DUNGEONS.some(d=> d.mapId === sm.id) ? 'daily' : SUBMAP_CAVES.has(sm.id) ? 'gate' : null;
    if(!SUBMAP_CAVES.has(sm.id)){
      return `<button type="button" class="map-cave map-subcave map-subemblem${spr ? ' has-area-sprite' : ''} ${open ? '' : 'is-locked'}${open && !seen ? ' rel2-pulse' : ''} ${done && done===fightable.length ? 'is-done' : ''}${flairLairMap(sm) ? ' is-lair-final' : ''}" ${open ? `data-submap="${sm.id}"` : ''} ${open || conquestLayoutEdit ? '' : 'disabled'} data-lkey="~sub:${sm.id}" style="left:${p.x}%; top:${p.y}%;" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">
      <span class="mse-ico" aria-hidden="true">${spr ? areaSpriteHTML(spr, sm.icon) : SUBMAP_EMBLEM_SVG[sm.id] || sm.icon}</span>${adminTag}${flairLairMap(sm) ? flairLairEntranceHTML()   : ''}${open ? '' : '<span class="mse-lock" aria-hidden="true">🔒</span>'}${open && !seen ? '<span class="map-spot-new">!</span>' : ''}${open ? `<span class="msc-name">${escapeHtml(sm.name)}</span>` : ''}</button>`;
    }
    return `<button type="button" class="map-cave map-subcave ${open ? '' : 'is-locked'}${open && !seen ? ' rel2-pulse' : ''} ${done && done===fightable.length ? 'is-done' : ''}${spr ? ' has-area-sprite' : ''}" ${open ? `data-submap="${sm.id}"` : ''} ${open || conquestLayoutEdit ? '' : 'disabled'} data-lkey="~sub:${sm.id}" style="left:${p.x}%; top:${p.y}%;" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">
      ${spr ? `<span class="mse-ico" aria-hidden="true">${areaSpriteHTML(spr, sm.icon)}</span>` : '<span class="mc-rock" aria-hidden="true"></span><span class="mc-mouth" aria-hidden="true"></span>'}${open ? '' : '<span class="mse-lock" aria-hidden="true">🔒</span>'}${open && !seen ? '<span class="map-spot-new">!</span>' : ''}${open ? `<span class="msc-name">${escapeHtml(sm.name)}</span>` : ''}</button>`;
  }).join('');
}
function subMapIsDark(map){ if(!map) return false; if(isCaveSubMap(map) || map.dark || DARK_MAPS.has(map.id)) return true; try{ if(isCaveMap(map)) return true; }catch(e){}
  try{ return map.nodes.some(n=> n.kind !== 'tutorial' && (n.rules || {}).dark); }catch(e){ return false; } }
function addSkirmishToMap(){ return ensureGroup("admin").then(()=> addSkirmishToMap.apply(this, arguments)); }
function shieldOverrideOf(node){
  const o = node && node.shieldOverride; if(o == null || o === '') return null;
  const raw = Array.isArray(o) ? o : [o], out = [];
  for(const v of raw.slice(0, ARMOUR_LAYER_MAX)){ const n = Math.max(0, Math.round(Number(v)||0)); if(!(n > 0)) break; out.push(n); }
  return out;
}
function skirmishCastle(node){
  const cid = nodeCastleId(node), lvl = cid ? nodeCastleLevel(node) : 0;
  const base = (cid && castleLeveled(CHARACTER_DEFS[cid], lvl)) || CHARACTER_DEFS.castle || {health:30};
  const baseHp = Number(base.health) || 30;
  let hp = Number(node.hqHp) > 0 ? Math.min(baseHp, Math.round(Number(node.hqHp))) : baseHp;
  const early = baseBrambleHp(node); if(early != null) hp = Math.min(hp, early);
  const ov = shieldOverrideOf(node), rule = brambleHp(ruleShieldOf(node)); hp = brambleHp(hp);
  { const bo = Math.round(Number(node.brambleHealth)); if(bo > 0) hp = Math.min(999, bo); }
  const layers = (ov ? ov.map(brambleHp) : null) || (rule > 0 ? [rule] : []), shield = layers.reduce((a, b)=> a + b, 0);
  const character = cid ? Object.assign({}, base, {health:hp, level:lvl}, (typeof cpuBramblePassive === 'function' && cpuBramblePassive(node, cid)) ? {effects:{}, cpuPassive:true} : {})   : {id:'conquest-enemy', name:node.name, health:hp, effects:{}};
  return {character, hp, shield, total: hp + shield, layers, rule, overridden: !!ov};
}
function mapFieldsOf(mid, node){ const m = mid && node && MAP_FIELDS_BASE.maps[mid]; return (m && m.fights[node.key]) || null; }
function fieldRowsSeen(){ try{ return JSON.parse(localStorage.getItem(FIELD_ROWS_KEY) || '{}') || {}; }catch(e){ return {}; } }
function volcanoRulesOn(r){ return !!(r && (VOLCANO_LEVELS[r.volcano] || r.lavaTideChance != null || r.petrifyChance != null || r.eruptionChance != null)); }
function volcanoChanceWord(r, key){ const o = volcanoOddsOf(r, 2); if(!o) return ''; return volcanoBand(o[key]) + (r.volcano === 'even' && r[key + 'Chance'] == null ? ', and rising' : ''); }
function res3FieldNewHTML(key, alias){
  if(!key) return ''; const o = res3FieldNewStore(), now = Date.now();
  if(o[key] == null){
    let before = false; try{ const seen = fieldRowsSeen(); before = seen[alias || key] != null && !(matchState && !matchState.over && seen[alias || key] === fightSerial()); }catch(e){}
    o[key] = before ? 0 : now; try{ localStorage.setItem(RES3_FIELD_NEW_KEY, JSON.stringify(o)); }catch(e){}
    if(before) return '';
  }
  const age = now - (o[key] || 0); if(!(o[key] > 0) || age >= RES3_FIELD_NEW_MS) return '';
  return `<b class="res3-fnew" aria-hidden="true" style="animation-delay:-${Math.max(0, age)}ms">${escapeHtml(TX('results.new'))}</b>`;
}
function simulateSkirmishVsDeck(){ return ensureGroup("admin").then(()=> simulateSkirmishVsDeck.apply(this, arguments)); }
function bwGate(names, fn, when){ return function(){
  if(names.every(bwDataReady) || (when && !when.apply(this, arguments))) return fn.apply(this, arguments);
  const self = this, a = arguments; return Promise.all(names.map(bwData)).catch(()=>{}).then(()=> fn.apply(self, a)); }; }
function skirmishCurveHTML(){ return ensureGroup("admin").then(()=> skirmishCurveHTML.apply(this, arguments)); }
function edShownLevel(node, id){
  const b = CARD_DEFS_BASELINE[id] || (typeof liveCards !== 'undefined' && liveCards[id]) || getCardDefs()[id], base = b ? cardBaseLevel(b) : 0;
  const rn = edRealNode(node);
  let early = null; try{ early = nodeEnemyLevelOverride(rn) == null ? earlyEnemyLevel(rn) : null; }catch(e){}
  const fit = L=> early != null ? Math.max(0, L) : Math.max(base, L);
  const set = node && node.cardLevels && node.cardLevels[id]; if(set != null && set !== '' && isFinite(Number(set))) return fit(Math.round(Number(set)));
  let road = 0; try{ road = roadEnemyLevelExact(rn) || 0; }catch(e){}
  if(!road && early == null) return base;
  return fit(Math.round(road));
}
function openSkirmishGallery(){ return ensureGroup("admin").then(()=> openSkirmishGallery.apply(this, arguments)); }
function mpClean(p){
  const arr = a=> [...new Set((Array.isArray(a) ? a : []).filter(x=> typeof x === 'string' && x))], o = {cards: arr(p && p.cards), submaps: {}, special: arr(p && p.special)};
  Object.keys((p && p.submaps) || {}).forEach(k=>{ const s = p.submaps[k];
    if(Array.isArray(s)) o.submaps[k] = arr(s);
    else { o.submaps[k] = arr(s && s.cards); o.special = arr(o.special.concat(arr(s && s.special))); } });
  return o;
}
function loadXp(){ try{ const x = JSON.parse(localStorage.getItem(XP_KEY)||'null'); if(x && typeof x.xp==='number') return Object.assign({milestones:[]}, x); }catch(e){} return {xp:0, milestones:[]}; }
function resultsShowXpBar(m){ return !!(m && m.over && m.winner === 1 && m.xpBefore != null && m.mode !== 'pc' && m.mode !== 'tutorial' && m.mode !== 'sandbox' && !m.fxLib && xpBarReady()); }
function res3XpScreenReady(){
  if(typeof matchState !== 'undefined' && matchState) return false;
  if(typeof currentTab === 'undefined' || !currentTab || document.visibilityState === 'hidden') return false;
  if(currentTab === 'play' && playSubTab === 'conquest'){ const cv = document.getElementById('conquestCanvas'); return !!(cv && cv.offsetParent); }
  return true;
}
function pl2MapViewed(){ try{ if(pl1XpPending) pl1XpOnMapSoon(); }catch(e){} }
function dopaFxLevel(){ const f = fxLevel(); return f === 'none' ? 'none' : reducedMotion() ? 'reduced' : f; }
function refreshLevelBadge(){ const el = document.getElementById('playerLevelBadge'); const L = playerLevelInfo(), prev = ui25LastBadge; ui25LastBadge = L;
  if(el){ el.outerHTML = levelBadgeHTML(L); try{ if(prev && (L.level > prev.level || (L.level === prev.level && L.into > prev.into)) && fxLevel() !== 'none' && !reducedMotion()) ui25AnimateBadge(document.getElementById('playerLevelBadge'), prev, L); }catch(e){} }
  if(currentTab === 'home') try{ villageLevel(); }catch(e){}
  try{ res3CheckLevelTrack(); }catch(e){} }
function loadLifetimeStats(){ try{ return JSON.parse(localStorage.getItem(STATS_KEY)||'{}') || {}; }catch(e){ return {}; } }
function grantKitItems(n){
  if(!n || !featureUnlockedSafe('fieldkit')) return [];
  const o = loadItems(), ids = Object.keys(ITEM_DEFS), got = [];
  for(let i = 0; i < n; i++){ const id = ids[Math.floor(Math.random()*ids.length)]; if((o.counts[id]||0) >= ITEM_CAP) continue; o.counts[id] = (o.counts[id]||0) + 1; got.push(id); }
  saveItems(o);
  if(got.length) dopaItemGot(got, 1200);
  return got;
}
function dailyNoticeProgress(q, x){ return Math.max(0, Math.min(x.goal, ((q.daily||{})[x.counter]||0) - (x.base||0))); }
function localDayKey(d){ d = d || new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function loadPvpDecks(){ try{ return JSON.parse(localStorage.getItem(PVP_DECKS_KEY)||'[]') || []; }catch(e){ return []; } }
function loadAsyncMatchState(){
  try{ const raw = localStorage.getItem(ASYNC_MATCH_KEY); return raw ? JSON.parse(raw) : null; }catch(e){ return null; }
}
function mo1FillSlot(def){ const i = CONQUEST_MAPS.findIndex(m=> m.id === def.id); if(i < 0){ CONQUEST_MAPS.push(def); return; }
  delete def.sub; delete def.parent; delete def.entry; def.unlockAfter = CONQUEST_MAPS[i].unlockAfter; CONQUEST_MAPS[i] = def; }
function c13SyncAdminSubMaps(){
  let maps; try{ maps = CONQUEST_MAPS; }catch(e){ return; }
  const on = c13AdminOn();
  C13_ADMIN_SUBMAPS.forEach(def=>{
    const i = maps.indexOf(def);
    if(on && i < 0){ c13ApplyTexts(def); maps.push(def); }
    else if(!on && i >= 0){ maps.splice(i, 1);
      try{ if(conquestSelectedMap === def.id){ conquestSelectedMap = def.parent; conquestSelectedNodeKey = null; } }catch(e){} }
  });
}
function mapsk3PayOwed(){ const p = loadConquestProgress(), o = p.mapsk3Owed; if(!o || !o.length) return 0;
  if(o.includes('pack3')) holdPackForArmoury({kind:'free', id: MAP_FREE_PACKS[3] || 'bronze'});
  if(o.includes('egg') && !loadDialogueFlags()['egg:first']){ setDialogueFlag('egg:first', true); grantEgg('water', 'mq'); }
  delete p.mapsk3Owed; saveConquestProgress(p); return o.length; }
function saveConquestProgress(p){ try{ localStorage.setItem(CONQUEST_PROGRESS_KEY, JSON.stringify(p)); }catch(e){} soonCheckMilestones(); }
function distToSeg(px,py, ax,ay, bx,by){ const dx=bx-ax, dy=by-ay; const L=dx*dx+dy*dy||1; let t=((px-ax)*dx+(py-ay)*dy)/L; t=Math.max(0,Math.min(1,t)); const x=ax+t*dx, y=ay+t*dy; return Math.hypot(px-x, py-y); }
function generatedMapDecor(map, positions){
  const biome = MAP_BIOMES[MAP_BIOME_OF[map.id]] || MAP_BIOMES.forest;
  const rnd = seededRng(hashStr('decor:'+map.id));
  const idx = {}; map.nodes.forEach((n,i)=> idx[n.key]=i);
  const segs = [];
  map.nodes.forEach((n,i)=> (n.requires||[]).forEach(k=>{ const j = idx[k]; if(j!=null && map.nodes[j].kind!=='tutorial') segs.push([positions[j], positions[i]]); }));
  const taken = (MAP_DECOR[map.id]||[]).map(d=> ({x:d.x, y:d.y, r:d.type==='pond' ? Math.max(d.w,d.h)/2+3 : 4}));
  const clear = (x,y,r)=> positions.every(p=> Math.hypot(p.x-x, (p.y-y)*0.8) > 8+r) && segs.every(([a,b])=> distToSeg(x,y,a.x,a.y,b.x,b.y) > 3.2+r*0.4) && taken.every(t=> Math.hypot(t.x-x, t.y-y) > t.r + r);
  const out = [];
  const place = (count, r, make)=>{ let tries = 0; while(count>0 && tries<400){ tries++; const x = 3+rnd()*94, y = 6+rnd()*88; if(!clear(x,y,r)) continue; taken.push({x,y,r}); out.push(make(x,y)); count--; } };
  place(9, 4, (x,y)=> ({cls:'map-tree', emoji: biome.trees[Math.floor(rnd()*biome.trees.length)], x, y, size: 22+Math.floor(rnd()*14)}));
  place(30, 2, (x,y)=> ({cls:'map-small', emoji: biome.small[Math.floor(rnd()*biome.small.length)], x, y, size: 11+Math.floor(rnd()*7), rot: Math.round(rnd()*20-10)}));
  return out;
}
function isDarkMap(map){ return isCaveMap(map) || map.id === 'm8'; }
function res3GotMark(){ return '<i class="res3-got" aria-hidden="true">✓</i>'; }
function loadLastMap(){ try{ const o = JSON.parse(localStorage.getItem(LAST_MAP_KEY) || 'null'); return o && typeof o.map === 'string' ? o : null; }catch(e){ return null; } }
function proEntriesOf(ent){
  if(!ent) return []; let e = ent._skirm; if(e !== undefined) return e || [];
  const list = skirmDecksOf(ent), out = [];
  if(list.length){ const key = String(list[0].id).replace(/-B?PRO-\d+$/, '') + '-SK';
    out.push({id: key, name: key, level: list[0].level != null ? list[0].level : 1, leaders: [], deck: Object.assign({}, list[0].deck || {}), skirm: true, decks: list}); }
  const weak = skirmWeakDecksOf(ent);
  if(weak.length){ const key = String(weak[0].id).replace(/-WPRO-\d+$/, '') + '-WK';
    out.push({id: key, name: key, level: weak[0].level != null ? weak[0].level : 1, leaders: [], deck: Object.assign({}, weak[0].deck || {}), skirm: true, weak: true, decks: weak}); }
  Object.defineProperty(ent, '_skirm', {value: out.length ? out : null, enumerable: false, writable: true}); return out;
}
function isNodeVisible(map, node, index, progress){
  if(ambushLocksNode(map, node)) return false;
  if(node.chance > 0 && !adminModeEnabled){ const nid = conquestNodeId(map.id, node.key); if(!progress.completed.includes(nid) && !(progress.found||[]).includes(nid)) return false; }
  if(tutSideNodeGated(map, node)) return false;
  if(!map.sequential) return true;
  if(Array.isArray(node.requires)){
    if(node.requires.length===0) return true;
    return node.requires[nodeNeedsAllLinks(node) ? 'every' : 'some'](reqKey => {
      const reqNode = map.nodes.find(n=>n.key===reqKey);
      if(reqNode && reqNode.kind==='tutorial') return reqNode.stage === 2 ? loadTutorial2Done() : loadTutorialDone();
      return progress.completed.includes(conquestNodeId(map.id, reqKey));
    });
  }
  if(index===0) return true;
  const prevNode = map.nodes[index-1];
  return progress.completed.includes(conquestNodeId(map.id, prevNode.key));
}
function mapEditList(map){
  const e = nodeEdits[map.id] || {}, out = [];
  const nodeName = k=> { const n = map.nodes.find(x=> x.key===k); return n ? `${n.icon||''} ${n.name}`.trim() : k; };
  (e.added||[]).forEach(n=> out.push({type:'added', key:n.key, label:`${n.icon||''} ${n.name}`.trim(), detail:'Added skirmish'}));
  Object.keys(e.patches||{}).filter(k=> !isAddedNode(map.id, k)).forEach(k=> out.push({type:'patch', key:k, label:nodeName(k), detail:'Changed: ' + Object.keys(e.patches[k]).map(f=> SE_FIELD_LABEL[f]||f).join(', ')}));
  if(mapLayoutOverrides[map.id]) out.push({type:'layout', key:'', label:'📐 Layout', detail:'Skirmishes moved by hand'});
  return out;
}
function wireMapLayoutEditor(map, body){
  const rerender = ()=> renderConquestSubTab(body);
  const on = (id, fn)=>{ const el = document.getElementById(id); if(el) el.addEventListener('click', fn); };
  on('mlNewSkirmish', ()=> addSkirmishToMap(map.id));
  on('mlMapCards', ()=> openMapCardsEditor(map.id));
  on('mlPacks', ()=>{ if(typeof ui29OpenPackEditor === 'function') ui29OpenPackEditor(ui29KeyForMap(map.id)); });
  on('mlClearMap', ()=>{ adminCompleteNodes(map.id, map.nodes.filter(n=> n.kind!=='tutorial').map(n=> n.key), {allRewards:true}); rerender(); });
  on('mlUnclearMap', ()=>{ adminUnclearMap(map.id); rerender(); });
  on('mlEdits', ()=> openMapEditsList(map.id));
  on('mlPlayers', ()=> openAdminUserList());
  on('mlLinks', ()=>{ conquestLinkEdit = true; conquestLinkFrom = null; rerender(); });
  on('mlLinksDone', ()=>{ conquestLinkEdit = false; conquestLinkFrom = null; rerender(); });
  if(conquestLinkEdit){
    const cv = document.getElementById('conquestCanvas');
    if(cv && !cv.dataset.linkWired){ cv.dataset.linkWired = '1';
      cv.classList.add('link-editing');
      if(conquestLinkFrom){ const f = cv.querySelector(`[data-lkey="${conquestLinkFrom}"]`); if(f) f.classList.add('link-from'); }
      cv.addEventListener('click', async ev=>{
        if(!conquestLinkEdit) return;
        const t = ev.target.closest('[data-lkey]'); if(!t) return;
        ev.stopPropagation(); ev.preventDefault();
        const key = t.getAttribute('data-lkey');
        if(t.classList.contains('is-ambush')) return;
        if(key.startsWith('~')){
          if(!conquestLinkFrom || conquestLinkFrom.startsWith('~')){ showToast('Click a skirmish first, then the map tile it should reveal.', 'warn'); return; }
          const from = conquestLinkFrom; conquestLinkFrom = null;
          await setDecorGate(map, key, from); rerender(); return;
        }
        if(!conquestLinkFrom || conquestLinkFrom === key){ conquestLinkFrom = conquestLinkFrom === key ? null : key; cv.querySelectorAll('.link-from').forEach(x=> x.classList.remove('link-from')); if(conquestLinkFrom) t.classList.add('link-from'); return; }
        const from = conquestLinkFrom; conquestLinkFrom = null;
        await toggleNodeLink(map, from, key); rerender();
      }, true);
    }
  }
  on('mlEdit', ()=>{
    conquestLayoutEdit = true;
    mapLayoutSnapshotMap = map.id;
    mapLayoutSnapshot = mapLayoutOverrides[map.id] ? JSON.parse(JSON.stringify(mapLayoutOverrides[map.id])) : null;
    rerender();
  });
  if(!conquestLayoutEdit) return;
  const exit = ()=>{ conquestLayoutEdit = false; mapLayoutSnapshot = null; mapLayoutSnapshotMap = null; rerender(); };
  on('mlCancel', ()=>{ abandonMapLayoutEdit(); rerender(); });
  on('mlReset', ()=>{ delete mapLayoutOverrides[map.id]; rerender(); });
  on('mlSave', async ()=>{
    const published = await publishMapLayout(map.id);
    showToast(published ? `☁️ ${map.name} layout published — live for every player.` : `📐 ${map.name} layout saved in this browser.`, 'ok');
    exit();
  });
  document.querySelectorAll('[data-mlgrid]').forEach(b=> b.addEventListener('click', ()=>{ mapLayoutGrid = +b.getAttribute('data-mlgrid'); rerender(); }));
  const canvas = document.getElementById('conquestCanvas');
  if(!canvas) return;
  const snap = v=> mapLayoutGrid ? Math.round(v/mapLayoutGrid)*mapLayoutGrid : Math.round(v*10)/10;
  const clamp = v=> Math.max(3, Math.min(97, v));
  const ensureLayout = ()=>{
    if(mapLayoutOverrides[map.id]) return mapLayoutOverrides[map.id];
    const pos = mapNodePositions(map), lay = JSON.parse(JSON.stringify(mapLayoutFileOf(map.id) || {}));
    map.nodes.forEach((n,i)=>{ if(n.ambush || lay[n.key]) return;   lay[n.key] = {x:+pos[i].x.toFixed(1), y:+pos[i].y.toFixed(1)}; });
    return (mapLayoutOverrides[map.id] = lay);
  };
  const place = (el, key, x, y)=>{
    x = clamp(snap(x)); y = clamp(snap(y));
    { const L = ensureLayout(); L[key] = Object.assign({}, L[key], {x, y}); }
    el.style.left = x+'%'; el.style.top = y+'%';
    { const am = canvas.querySelector('.map-node.is-ambush'); if(am){ const sp = ambushRoadSpot(map, mapNodePositionsRaw(map)); if(sp){ am.style.left = sp.x + '%'; am.style.top = sp.y + '%'; } } }
    canvas.querySelectorAll(`line[data-a="${key}"]`).forEach(l=>{ l.setAttribute('x1', x); l.setAttribute('y1', y); });
    canvas.querySelectorAll(`line[data-b="${key}"]`).forEach(l=>{ l.setAttribute('x2', x); l.setAttribute('y2', y); });
    canvas.querySelectorAll(`path[data-a="${key}"], path[data-b="${key}"]`).forEach(pa=>{ const m = (pa.getAttribute('d') || '').match(/M\s*([-\d.]+)\s+([-\d.]+)\s*Q\s*([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)/); if(!m) return;
      const a = pa.dataset.a === key ? [x, y] : [m[1], m[2]], b = pa.dataset.b === key ? [x, y] : [m[5], m[6]];
      pa.setAttribute('d', `M ${a[0]} ${a[1]} Q ${m[3]} ${m[4]} ${b[0]} ${b[1]}`); });
  };
  canvas.querySelectorAll('[data-lkey]').forEach(el=>{
    const key = el.getAttribute('data-lkey');
    if(el.classList.contains('is-ambush')){ el.title = TX('ui.rv2-ambush-fixed'); return; }
    el.setAttribute('tabindex', '0');
    el.removeAttribute('aria-hidden');
    el.title = 'Drag to move';
    el.addEventListener('pointerdown', ev=>{
      ev.preventDefault();
      el.focus({preventScroll:true});
      el.setPointerCapture(ev.pointerId);
      el.classList.add('ml-dragging');
      const move = e=>{
        const r = canvas.getBoundingClientRect();
        place(el, key, (e.clientX - r.left)/r.width*100, (e.clientY - r.top)/r.height*100);
      };
      const up = ()=>{ el.classList.remove('ml-dragging'); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
    });
    el.addEventListener('keydown', ev=>{
      const d = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]}[ev.key];
      if(!d) return;
      ev.preventDefault();
      const step = mapLayoutGrid || (ev.shiftKey ? 2 : 0.5);
      const cur = ensureLayout()[key];
      place(el, key, cur.x + d[0]*step, cur.y + d[1]*step);
    });
  });
}
function mapTrailDepths(map){
  const idx = {}; map.nodes.forEach((n,i)=>{ idx[n.key] = i; }); const memo = {};
  const dep = i=>{ if(memo[i] != null) return memo[i]; memo[i] = 0; const n = map.nodes[i], rq = (Array.isArray(n.requires) ? n.requires : (i > 0 ? [map.nodes[i-1].key] : [])).map(k=> idx[k]).filter(j=> j != null && j !== i && !map.nodes[j].secret);
    return memo[i] = rq.length ? 1 + Math.max(...rq.map(dep)) : 0; };
  return map.nodes.map((n,i)=> (n.secret || n.jumper || n.ambush || n.kind === 'tutorial' || n.chance > 0) ? -1 : dep(i));
}
function mapPawnNow(mapId){
  const w = mapPawnWalk; if(!w || w.mapId !== mapId) return null;
  const now = performance.now();
  for(const L of w.legs){ const p = (now - L.t0) / (L.dur*1000); if(p < 1){ if(p < 0) return {x:L.from.x, y:L.from.y, leg:L, p:0}; return {x:L.from.x + (L.to.x - L.from.x)*p, y:L.from.y + (L.to.y - L.from.y)*p, leg:L, p}; } }
  return null;
}
function mapPawnDropIn(pawn){
  const body = pawn.querySelector('.mp-body'), shadow = pawn.querySelector('.mp-shadow');
  gsap.timeline()
    .fromTo(body, {scale:0, y:-34, opacity:0}, {scale:1.25, y:-30, opacity:1, duration:.22, ease:'back.out(3)'})
    .to(body, {scale:1, duration:.08})
    .to(body, {y:0, duration:.32, ease:'power2.in'})
    .to(body, {scaleY:.78, scaleX:1.18, duration:.07, ease:'power1.out'})
    .to(body, {scaleY:1, scaleX:1, duration:.18, ease:'back.out(3)'});
  if(shadow) gsap.fromTo(shadow, {scale:.2, opacity:0}, {scale:1, opacity:1, duration:.6, ease:'power2.in'});
  try{ setTimeout(()=>{ try{ SoundKit.pawnStep && SoundKit.pawnStep(); }catch(e){} }, 600); }catch(e){}
}
function compassDiamondSVG(mapId, locked){
  const g = 'cd-' + mapId;
  return `<svg class="compass-diamond" viewBox="0 0 100 100" aria-hidden="true">
    <defs><radialGradient id="${g}" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="var(--mt-a)"/><stop offset=".55" stop-color="var(--mt-b)"/><stop offset="1" stop-color="var(--mt-c)"/></radialGradient></defs>
    <polygon points="50,3 97,50 50,97 3,50" fill="${locked ? '#55585c' : `url(#${g})`}" stroke="#e9c46a" stroke-width="3.5"/>
    <polygon points="50,11 89,50 50,89 11,50" fill="none" stroke="rgba(255,240,200,.45)" stroke-width="1.2"/>
    <polygon points="50,16 56,44 84,50 56,56 50,84 44,56 16,50 44,44" fill="rgba(255,240,200,.16)" stroke="rgba(255,240,200,.55)" stroke-width="1"/>
    <circle cx="50" cy="50" r="19" fill="rgba(10,14,18,.55)" stroke="rgba(255,240,200,.6)" stroke-width="1.2"/>
    <text x="50" y="9.5" text-anchor="middle" font-size="7" font-weight="700" fill="#2b1d08">N</text>
  </svg>`;
}
function dungeonGoldLeavesPreview(mapId, node){
  if(!node || !node.floor) return null; const map = CONQUEST_MAPS.find(m=> m.id === mapId); if(!isDailyDungeonMap(map)) return null;
  const first = node.floor > dungeonBestFloor(mapId), n = dungeonGoldLeavesFor(mapId, node.floor, first), every = dungeonGoldLeavesFor(mapId, node.floor, false);
  if(!n) return null;
  return {n, label: first ? (every ? `${n} Gold Leaves: 10 for the first clear, and ${every} for every clear` : '10 Gold Leaves for the first clear') : `${n} Gold Leaves for every clear`};
}
function dailyDungeonsOpen(){ try{ return !!(dungeonsAdminView() || unlockedDailyDungeons().length); }catch(e){ return false; } }
function refreshTopbarDungeonKey(tab){
  const b = document.getElementById('dungeonKeyBtnTop'); if(!b) return;
  const show = dailyDungeonsOpen() || tabOpen('raid'); b.hidden = !show; if(!show) return;
  if(!lateReady()){ clearTimeout(refreshTopbarDungeonKey.t); refreshTopbarDungeonKey.t = setTimeout(refreshTopbarDungeonKey, 800); return; }
  const k = dungeonKeyBadge(dungeonTicketsLeft());
  b.title = k.tip; b.setAttribute('aria-label', k.tip); b.classList.toggle('is-empty', k.empty); const c = b.querySelector('.dk-n'); if(c) c.textContent = k.text;
}
function groupDungeonCardHTML(id){
  if(!CoopM) return '';
  id = CoopM.DUNGEONS[id] ? id : 'hollow';
  const dg = CoopM.DUNGEONS[id], signed = !!(sbClient && isSignedIn()), mine = !!GD.s && GD.typeId === id, inp = id === 'hollow' ? 'gdJoinCode' : 'gdJoinCode-' + id;
  const last = dg.floors[dg.floors.length - 1];
  const inv = (GD.invites || []).slice(0, 3).map(i=> `<p class="dg-sub gd-invite-line">✉️ ${escapeHtml(TX('ui.ar3-invited', {name: i.name || 'Player'}))} <button type="button" class="btn small primary" data-gd-open="join" data-code="${escapeAttr(i.code)}">${escapeHtml(TX('ui.ar3-join'))}</button></p>`).join('');
  return `<div class="dg-card dg-group dg1-card" data-gd-type="${escapeAttr(id)}">${dg.preview ? `<span class="dg-admin-tag">🛠️ ${escapeHtml(TX('ui.dungeon1-preview'))}</span>` : ''}<div class="dg-diamond map-theme-marena">${compassDiamondSVG('dg-group-' + id, false)}<span class="wd-ico">${dg.icon}</span></div>
    <div class="dg-body"><b class="dg-name">${escapeHtml(gdThemedName(dg.id))}</b><small class="res3-gd-where">${escapeHtml(TX(last.nameKey))}</small>
      <p class="dg-sub">${escapeHtml(TX(dg.blurbKey || 'ui.coop2-group-sub'))}</p>
      <p class="dg-sub gd-facts">${escapeHtml(TX('ui.coop2-group-facts', {floors: dg.floors.length, energy: gdCost()}))}</p><p class="dg-sub">${gdPayLineHTML()}</p>
      <p class="dg-sub gd-people-line">${(()=>{ const c = mine ? gdRoomCounts() : null; return c ? gdPeopleHTML(c) : gdPeopleHTML({fixed: true, size: dg.players}); })()}</p>${GD.s && !mine ? '' : inv}
      ${GD.s ? (mine ? `<div class="dg-acts"><button type="button" class="btn primary" data-gd-open="show">👥 ${escapeHtml(TX('ui.ar3-room-title', {code: GD.code}))}</button></div>` : '') : `<div class="dg-acts gd-acts">
        <button type="button" class="btn primary" data-gd-open="solo" data-gd-type="${escapeAttr(id)}">▶ ${escapeHtml(TX('ui.up1-play'))}</button>
        <button type="button" class="btn" data-gd-open="private" data-gd-type="${escapeAttr(id)}">🔒 ${escapeHtml(TX('ui.up1-private'))}</button>
        ${signed ? `<label class="gd-local-opt"><input type="checkbox" id="gdLocalOpt"> ${escapeHtml(TX('ui.ar3-local-opt'))}</label>` : ''}</div>`}</div></div>`;
}
function gdFindClock(){ const n = Math.max(0, Math.floor((Date.now() - (GD.find ? GD.find.t0 : Date.now())) / 1000)); return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0'); }
function dungeon2Travel(m){
  const bf = document.getElementById('battlefieldEl'); if(!bf || gdType(m.coop.T.typeId).transit !== 'lanterns' || reducedMotion() || fxLevel() === 'none') return;
  bf.querySelectorAll(':scope > .dg2-travel').forEach(e=> e.remove());
  const el = document.createElement('div'); el.className = 'dg2-travel'; el.setAttribute('aria-hidden', 'true');
  const n = Math.ceil((bf.clientHeight + 480) / 120);
  const seams = fxLevel() !== 'low';
  el.innerHTML = Array.from({length: n}, (_, i)=> (seams ? `<i class="dg2-seam" style="top:${i * 120 - 480}px"></i>` : '') + (i % 2 ? '' : ['left', 'right'].map(k=> `<b class="dg2-lamp" style="${k}:6px; top:${i * 120 - 420}px">🏮</b>`).join(''))).join('');
  bf.prepend(el); setTimeout(()=> el.remove(), DUNGEON1_BANNER_MS + 100);
}
function freeRetryLost(){ try{ return JSON.parse(localStorage.getItem(FREE_RETRY_KEY) || '[]'); }catch(e){ return []; } }
function cqBarPlace(mainEl, row){
  if(!row.isConnected || currentTab !== 'play') return;
  const rect = q=>{ const e = document.querySelector(q), r = e && e.getClientRects()[0]; return r && r.height && r.top < 240 ? r : null; };
  const lay = mainEl.parentElement, n5 = rect('#n5Ctrls'), ctr = n5 || rect('.topbar-wrap'), wide = innerWidth >= 900 && !!n5;
  const left = lay.offsetLeft + 10, right = wide ? n5.left - 12 : lay.offsetLeft + lay.offsetWidth - 10;
  Object.assign(row.style, {left: left + 'px', width: Math.max(0, right - left) + 'px', top: (wide ? 6 : (ctr ? ctr.bottom : 0) + 6) + 'px'});
  row.classList.toggle('is-tight', wide && right - left < 500);
  mainEl.style.setProperty('--cq-head', Math.round(Math.max(row.getBoundingClientRect().bottom - mainEl.getBoundingClientRect().top, wide ? 52 : 0) + 8) + 'px');
}
function nodeIsEliteForRank(node){ const k = baseKind((node && node.kind) || 'skirmish'); return k === 'elite' || k === 'boss' || k === 'raidboss' || k === 'finalboss'; }
function cardRewardIsChallenge(mapId, node, cardId){
  const d = cardId ? getCardDefs()[cardId] : null, s = d && d.source;
  return !!(s && s.kind === 'map' && s.challenge === true && node && s.id === mapId && s.node === node.key);
}
function swapCostBracket(d){ const c = (+(d && d.cost) || 0) + 2 * (+(d && d.stoneCost) || 0) + 3 * (+(d && d.metalCost) || 0); return c <= 0 ? 0 : c <= 2 ? 1 : c <= 4 ? 2 : 3; }
function net1RaidMerge(held, got){
  const seen = new Set(), out = [];
  (held || []).forEach(r=>{ if(r && r.sid && !seen.has(r.sid)){ seen.add(r.sid); out.push(r); } });
  (got || []).forEach(r=>{ if(r && r.sid && !seen.has(r.sid)){ seen.add(r.sid); out.push(r); } });
  return out.sort((a, b)=> (a.at - b.at) || (a.sid < b.sid ? -1 : a.sid > b.sid ? 1 : 0));
}
async function raidStruckSince(){
  try{ if(typeof sbClient === 'undefined' || !sbClient || LiveData.available === false) return null;
    const cycle = RaidM.cycleOf(Date.now()); let seen = null; try{ seen = JSON.parse(localStorage.getItem(RAID_STRUCK_KEY) || 'null'); }catch(e){} if(!seen || seen.cycle !== cycle) seen = null;
    let q = sbClient.from('raid_week_attempts').select('fought_at').eq('cycle', cycle); if(seen) q = q.gt('fought_at', seen.at);
    const { data, error } = await q.order('fought_at', {ascending: false}).limit(1); return error || !data || !data[0] ? null : {cycle, at: data[0].fought_at};
  }catch(e){ return null; }
}
function raidOwnAttempts(def, cycle){ const me = myGhostOwnerId(); return loadRaidPartAttempts().filter(a=> a.raidId === def.id && a.cycle === cycle).map(a=> a.owner === 'local-player' && me !== a.owner ? Object.assign({}, a, {owner: me}) : a); }
function expeditionGuardStart(go){
  let sn = null; try{ sn = matchState || expGuardSkip ? null : loadResumeSnapshot(); }catch(e){}
  if(!sn || !['rogue', 'raidOffline', 'coop'].includes(sn.mode)) return false; const ex = sn.mode === 'rogue';
  bwConfirm({title: TX(ex ? 'ui.ex-replace-title' : 'ui.rp1-replace-title'), body: TX(ex ? 'ui.ex-replace-body' : 'ui.rp1-replace-body'), okLabel: TX('ui.ex-replace-ok'), focusCancel: true}).then(ok=>{
    if(!ok || matchState) return; expGuardSkip = true; try{ go(); }finally{ expGuardSkip = false; } if(matchState) clearResumeSnapshot(); });
  return true;
}
function flairLairNode(map, node){ return flairLairMap(map) && !!(node && node.finalBoss === true); }
function showVersusOpener(map, node, myChar, enemyChar){
  const host = document.getElementById('view-play'); if(!host || !node) return;
  host.querySelectorAll('.vs-opener').forEach(e=> e.remove());
  const isBoss = /boss/.test(baseKind(node.kind||'')) || node.kind==='dungeon', isElite = baseKind(node.kind)==='elite';
  const kindLabel = _t(bossWordOf(node, map && map.id) || (isBoss ? 'Boss' : isElite ? 'Elite' : 'Skirmish'));
  const deck = myDecks.find(d=> d.id===activeDeckId);
  const tauntLine = rivalTauntFor(map, node);
  const rivalPeople = node.people || peopleOfDeck(node.deck) || 'folk';
  const lair = flairLairNode(map, node);
  const el = document.createElement('div');
  el.className = 'vs-opener' + (isBoss ? ' is-boss' : isElite ? ' is-elite' : '') + (lair ? ' is-lair' : '');
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', `You versus ${node.name}`);
  const bgArt = (()=>{ try{ const bf = document.getElementById('battlefieldEl'); const u = bf && (/url\("?([^")]+)"?\)/.exec(getComputedStyle(bf).backgroundImage) || [])[1]; return u || ''; }catch(e){ return ''; } })();
  const bgStyle = bgArt ? ` style="--ui14-vs-art:url('${escapeAttr(bgArt)}')"` : '';
  const hold = ui14OpenerHold(map, node, isBoss, isElite, lair);
  const myAv = loadAvatar();
  const ui16Stage = ui16VsArtStageHTML(map, node, enemyChar);
  el.innerHTML = `
    <div class="vs-side vs-me ui14-vs-card"${bgStyle} ${ui16LookAttrs(myAv, ['border', 'font'])}>
      <div class="ui14-vs-kicker">${escapeHtml(TX('ui.ui14-vs-you-kicker'))}</div>
      <div class="vs-portrait ui14-vs-round">${avatarHTML(myAv, 84)}</div>
      <div class="vs-name ui16-name">${ui16NameHTML(myAv, myProfile ? myProfile.name : 'You')}</div>
      <div class="ui14-vs-map">🏰 ${escapeHtml(_t(myChar && myChar.name || 'Bramble'))}${deck ? ' · ' + escapeHtml(_t(deck.name)) : ''}</div>
      ${(()=>{ try{ return `<div class="vs-lvl is-mine" title="Your battle rating"><small>${escapeHtml(TX('ui.deck2-rating'))}</small><b>⚔ ${ui23MyBR()}</b></div>`; }catch(e){ return ''; } })()}
    </div>
    <div class="vs-mid"><span class="vs-mark">VS</span></div>
    <div class="vs-side vs-them ui14-vs-card ui16-vs-them${ui16Stage ? ' has-art' : ''}"${bgStyle}>
      ${map ? `<div class="ui14-vs-map ui16-vs-map">${escapeHtml(map.icon || '')} ${escapeHtml(map.name || '')}</div>` : ''}
      <div class="ui14-vs-kicker vs-kind${isBoss ? ' vis3-kind-boss' : isElite ? ' vis3-kind-elite' : ''}">${map ? escapeHtml(skirmishCode(map.id, node.key)) + ' · ' : ''}${kindLabel}</div>
      ${ui16Stage || `<div class="vs-portrait vs-rival-ico ui14-vs-round" aria-hidden="true">${escapeHtml(node.icon || (enemyChar && enemyChar.icon) || '⚔️')}${isBoss && !/raid|final|world|mega/.test(node.kind || '') ? '<span class="vis3-skull-frame"></span>' : isElite ? '<span class="vis3-elite-frame"></span>' : ''}</div>`}
      <div class="vs-name">${escapeHtml(node.name)}</div>
      ${(()=>{ try{ const ev = enemyDeckLevel(node), mine = ui23MyBR(); return `<div class="vs-lvl ${deckLevelGapClass(ev, mine)}" title="Enemy battle rating"><small>${escapeHtml(TX('ui.deck2-rating'))}</small><b>⚔ ${ev}</b></div>`; }catch(e){ return ''; } })()}
      ${''  }
      <div class="vs-taunt">“${escapeHtml(_t(tauntLine))}”</div>
      <i class="ui14-vs-timer" aria-hidden="true"><i style="animation-duration:${hold}ms"></i></i>
    </div>
    ${lair ? flairLairBannerHTML() : ''}<div class="vs-skip">Tap to skip</div>`;
  host.appendChild(el);
  const repeat = ui14OpenerHold.repeat;
  let gone = false;
  const close = ()=>{ if(gone) return; gone = true; el.classList.add('is-leaving'); setTimeout(()=> el.remove(), 380); if(isBoss || node.kind === 'miniboss') setTimeout(()=> bossWhenFree(node, lair, matchState), 390)  ; else if(isElite) setTimeout(()=>{ try{ fxHook('eliteEntrance', node); }catch(e){} }, 360); };
  if(isBoss || node.kind === 'miniboss') bossPrep(node);
  el.addEventListener('click', close);
  setTimeout(close, hold);
  try{ if(isBoss){ if(SoundKit.bossSting) SoundKit.bossSting(); else if(SoundKit.castleCollapse) SoundKit.castleCollapse(); } else if(SoundKit.pitchChime) SoundKit.pitchChime(); }catch(e){}
  if(!repeat) setTimeout(()=>{ if(!gone) try{ SoundKit.babble(rivalPeople, tauntLine); }catch(e){} }, isBoss ? 700 : 380);
  if(isBoss && hasGsap()){ const bf = document.getElementById('battlefieldEl'); if(bf) gsap.fromTo(bf, {x:-6}, {x:0, duration:.5, ease:'elastic.out(1,0.3)', delay:.35}); }
}
function sbFormulaText(){ return ensureGroup("admin").then(()=> sbFormulaText.apply(this, arguments)); }
function poolCardForEditor(){ return ensureGroup("admin").then(()=> poolCardForEditor.apply(this, arguments)); }
function rarityLabelOf(k){ const r = RARITY_DEFS.find(x=> x.key===k); return r ? r.label : k; }
function deckCopyPicks(id){ const all = deckLooksAll(), p = all['~picks'] && all['~picks'][id]; const a = myCardCopies[id] || [];
  return Array.isArray(p) ? p.filter(u=> a.some(c=> c && c.uid === u)) : []; }
function wireLeaderWidget(){
  wireLeaderDragDelegation();
  const el = document.getElementById('leaderWidget');
  if(!el || !el.classList.contains('summonable')) return;
  el.addEventListener('click', ()=> attemptSummonLeader());
}
function castleFallenNow(side, hp){ try{ const m = matchState; return !!(m && !(hp > 0) && m.mode !== 'sandbox' && (m.over || (m._castleGone && m._castleGone[side]))); }catch(e){ return false; } }
function coin1TokenHTML(side){ const m = matchState; if(!m || m.over || !m.engine || !m.engine.coinHolder) return ''; const pid = m.liveRole === 'peer' ? m.liveCoinPid : (m.resolving && m._coinRound) || m.engine.coinHolder(); if(!pid) return '';
  if(side !== (pid === 1 ? 'A' : 'B')) return '';
  const t = escapeAttr(TX('ui.coin1-coin')); return `<span class="coin-token" title="${t}" aria-label="${t}">🪙</span>`; }
function initCoinMood(m){
  if(!m || !m.engine) return null;
  const fr = (()=>{ try{ return matchFieldRules(m) || {}; }catch(e){ return {}; } })(), fld = fieldEffectOf(m);
  const tr = (()=>{ try{ return terrainOfMatch(m); }catch(e){ return null; } })();
  if(fld === 'heatwave' || (tr && tr.rules && Number(tr.rules.eruption) > 0) || (typeof volcanoRulesOn === 'function' && volcanoRulesOn(fr))) return 'lava';
  const dk = matchDarkLevel(m); if(dk === 'pitch' || dk === 'absolute' || dk === 'dark') return 'dark';
  const tide = (()=>{ try{ return matchHasTide(m) && m.engine.getTide ? m.engine.getTide() : null; }catch(e){ return null; } })();
  if(tide === 'flow' || tide === 'high') return 'flood'; if(tide === 'ebb') return 'ebb';
  if(fld === 'frozen') return 'frost'; if(fld === 'rain') return 'rain'; if(fld === 'fog' || fr.misty) return 'mist';
  const ph = dayNightOn(m) ? m.engine.getPhase() : null;
  return ph === 'night' ? 'night' : ph === 'twilight' || ph === 'dawn' ? 'dusk' : ph === 'day' ? 'day' : null;
}
function syncInitiativeCoin(){
  const m = matchState, bf = document.getElementById('battlefieldEl');
  if(!bf){ return; }
  let c = bf.querySelector(':scope > .init-coin');
  if(!m || m.over || m.mode==='sandbox'){ if(c) c.remove(); return; }
  const side = initiativeSideOf(m), mine = side === (viewerHandPid(m)===2 ? 'B' : 'A');
  if(!c){ c = document.createElement('div'); c.className = 'init-coin'; c.setAttribute('role', 'img'); bf.appendChild(c); }
  const was = c.dataset.side; c.dataset.side = mine ? 'mine' : 'theirs';
  try{ const mood = initCoinMood(m); if(mood) c.dataset.mood = mood; else delete c.dataset.mood; }catch(e){}
  c.title = mine ? 'Initiative: you strike first when two units face off evenly this round' : 'Initiative: the enemy strikes first when two units face off evenly this round';
  c.setAttribute('aria-label', mine ? 'Initiative: yours' : 'Initiative: the enemy\'s');
  if(was && was !== c.dataset.side && c.animate && !reducedMotion()){
    const dist = bf.getBoundingClientRect().height * 0.5, turns = dist / (Math.PI * (c.offsetWidth || 20)), deg = Math.round(turns * 360) * (mine ? 1 : -1);
    c.animate([{transform:'translateY(-50%) rotate(0deg)'}, {transform:`translateY(-50%) rotate(${deg}deg)`}], {duration:900, easing:'cubic-bezier(.65,0,.35,1)'});
    try{ fxHook('initCoin', c, side); }catch(e){}
  }
}
function setBoardLean(lean, scale, panMax){
  if(!lean){ battlefieldLeanX = 0; battlefieldTilt = 0; battlefieldPanLo = -panMax; battlefieldPanHi = panMax; return; }
  const margin = 24, half = lean.W/2;
  let lo = -half + margin - lean.minX*scale, hi = half - margin - lean.maxX*scale;
  if(panMax > 0.5){ lo = -panMax; hi = panMax; }
  lo = Math.min(lo, 0); hi = Math.max(hi, 0);
  battlefieldPanLo = lo; battlefieldPanHi = hi;
  const L = -half + margin, Rr = half - margin, a = lean.minX*scale, b = lean.maxX*scale;
  const kLo = Math.min(L - a, Rr - b), kHi = Math.max(L - a, Rr - b);
  const inFrame = x=> Math.max(kLo, Math.min(kHi, x));
  let need = inFrame(-lean.c*scale);
  const prev = battlefieldLeanX, dead = 0.34 * Math.max(8, lean.colW || 0) * scale;
  if(Math.abs(need - prev) < dead) need = inFrame(prev);
  need = Math.max(lo, Math.min(hi, need));
  battlefieldLeanX = Math.abs(need) < 0.5 ? 0 : need;
  battlefieldTilt = 0;
}
function raidFrameKey(m){ const bf = document.getElementById('battlefieldEl'); let w = ''; try{ const sw = m && mb2SpanWindow(m); if(sw) w = ':w' + sw.lo + ',' + sw.hi; }catch(e){}
  return (window.innerWidth|0) + 'x' + (window.innerHeight|0) + ':' + ((m && m._slotRange)|0) + (bf ? ':' + Math.round(bf.clientWidth/4) + 'x' + Math.round(bf.clientHeight/4) : '') + w; }
function bfFramedCols(n){ if(!(n > 7)) return n; const t = Math.min(1, (n - 7) / 4); return 7 + 2 * t * (2 - t); }
function fitBattlefieldZoom(){
  const inner = document.getElementById('battlefieldInner');
  if(!inner) return;
  fightSafe(rzSync, 'rzSync');
  fightSafe(raidFightMineSync, 'raidFightMineSync');
  const mm = matchState, raid = !!(mm && mm.raidFull);
  if(fitBattlefieldZoom._match !== matchState){ fitBattlefieldZoom._match = matchState; battlefieldLeanX = 0;   clearTimeout(fitBattlefieldZoom._settleT); fitBattlefieldZoom._waitStart = 0; fitBattlefieldZoomNow(true); if(raid) mm._raidFrameKey = raidFrameKey(mm); return; }
  if(raid && mm._raidFrameKey === raidFrameKey(mm)) return;
  clearTimeout(fitBattlefieldZoom._settleT);
  if(!fitBattlefieldZoom._waitStart) fitBattlefieldZoom._waitStart = performance.now();
  const tick = ()=>{
    if(boardAnimationsBusy() && performance.now() - fitBattlefieldZoom._waitStart < 2200){ fitBattlefieldZoom._settleT = setTimeout(tick, 110); return; }
    fitBattlefieldZoom._waitStart = 0;
    fitBattlefieldZoomNow(false);
    if(raid && matchState === mm) mm._raidFrameKey = raidFrameKey(mm);
    fightSafe(rzSync, 'rzSync');
  };
  fitBattlefieldZoom._settleT = setTimeout(tick, 140);
}
function evoHeldHandUid(){
  const m = matchState; if(!m || m.over || m.resolving) return null;
  if(m.selectedUid != null) return m.selectedUid;
  const t = (bwPressedCard && bwPressedCard.isConnected) ? bwPressedCard : document.querySelector('#handStrip .card-tile.dragging');
  const u = t && t.getAttribute('data-handuid'); return u != null && u !== '' ? Number(u) : null;
}
function vis5DangerPlate(bf, name, rl){
  bf.querySelectorAll('.danger-warn').forEach(x=> x.remove());
  const el = document.createElement('div'); el.className = 'danger-warn vis5-danger' + (fxAtLeast('med') && !reducedMotion() ? '' : ' is-calm'); el.setAttribute('role', 'alert');
  el.innerHTML = `<i class="dw-edge" aria-hidden="true"></i><i class="dw-sweep" aria-hidden="true"></i><div class="dw-plate"><span class="dw-sign" aria-hidden="true">⚠️</span><span class="dw-txt"><b class="dw-head">${escapeHtml(TX('ui.vis5-danger'))}</b><span class="dw-name">${escapeHtml(name)} is here!<small>${escapeHtml(rl)} · watch out</small></span></span><span class="dw-sign" aria-hidden="true">⚠️</span></div>`;
  bf.appendChild(el); setTimeout(()=> el.remove(), 1500);
  try{ SoundKit.dangerSting ? SoundKit.dangerSting() : (SoundKit.blindTone && SoundKit.blindTone()); }catch(e){}
}
function fightLockNet(m){
  const now = performance.now();
  if(!m || !m.resolving || m.over || m.resultDecided || m.liveReplaying || m.mode==='liveRanked' || m.mode==='pc' || m.fxLib || m.testKit || now - (m._rrBeat || now) < (m._upkeep ? 20000 : 8000) || ui27Away() || now - ui27BackAt < 3000) return false;
  const anim = fightAnimating(); if(document.querySelector(BLOCKING_UI_SEL) || (anim && now - m._rrBeat < (m._upkeep ? 30000 : 20000))) return false;
  dbgJ('net', Object.assign({lock: m._upkeep ? 'upkeep' : 'resolving', animating: anim}, dbgLock(m)));
  try{ console.warn('[fight] a round held the input with nothing moving; finishing it'); }catch(e){}
  m._committing = null; fightRecoverRound(m, m._rrRound0); dbgUpload('net'); return true;
}
async function skipTurn(){
  const m = matchState; if(!m) return;
  if(m.resolving){ fightLockNet(m); return; }
  if(m.awaitingPass) return;
  if(m._committing && !m._coachWait && !ui27Away() && performance.now() - ui27BackAt > 3000 && performance.now() - (m._committingAt || 0) > 8000){ dbgJ('net', Object.assign({lock: 'committing'}, dbgLock(m))); m._committing = null; dbgUpload('net'); }
  if(m.coop){ gdClaim({kind:'pass'}); return; }
  recordFightAction(m, {a:'pass'});
  if(m.mode==='liveRanked'){
    if(m.liveRole==='peer'){
      if(activePlayerId(m)!==m.liveMySeat) return;
      sendLiveIntent({type:'skipTurn', fromSeat:m.liveMySeat});
      return;
    }
    if(!m.liveReplaying && activePlayerId(m)!==m.liveMySeat) return;
  }
  const activePid = activePlayerId(m);
  await afterPlayerAction(activePid, {pass: true});
}
function fieldResSideHTML(m, mine){
  if(!m || !m.players) return '';
  const mePid = viewerHandPid(m), pid = mine ? mePid : (mePid === 1 ? 2 : 1);
  const hold = m._resHold && m._resHold[pid], p0 = m.players[pid];
  const p = hold ? Object.assign({}, p0, Object.fromEntries(Object.keys(hold).map(k=> [k, Math.max(0, (p0[k]||0) - hold[k])]))) : p0;
  const pills = sideResourcePillsHTML(m, p, mine);
  try{ fxHook('fieldRes', m, pid, p0, mine); }catch(e){}
  return mine ? `<div class="field-res mine" id="fieldResMine">${pills}</div>` : `<div class="field-res enemy" id="fieldResEnemy">${pills}</div>`;
}
function crackStage(hp, maxHp){ const f = maxHp>0 ? hp/maxHp : 1; return f<=0.15 ? 3 : f<=0.33 ? 2 : f<=0.66 ? 1 : 0; }
function atkPlateCls(d){ const k = atkElementOf(d); return k ? ' atk-el atk-' + (k === 'heat' ? 'fire' : k) : ''; }
async function resolveRound(opts){
  const m = matchState; const r0 = m ? m.round : 0;
  try{ return await resolveRoundCore(opts); }
  catch(e){ try{ console.error('[fight] resolveRound failed', e); }catch(_){} dbgJ('error', {where: 'resolveRound', msg: String(e && e.message || e).slice(0, 300)}); fightRecoverRound(m, r0); }
}
function ui14EyeFade(){
  const now = Date.now();
  document.querySelectorAll('#battlefieldEl .board-card[data-uid]').forEach(bc=>{
    if(!bc.querySelector(':scope > .fxb-shut, :scope > .fxb-eyebadge')){ bc.classList.remove('ui14-eye-out', 'ui14-eye-gone'); return; }
    const key = bc.getAttribute('data-uid') + '|' + (bc.dataset.fxbSight || ''), t0 = ui14EyeSeen.get(key);
    if(t0 == null){ ui14EyeSeen.set(key, now); if(ui14EyeSeen.size > 400) ui14EyeSeen.clear(); bc.classList.remove('ui14-eye-out', 'ui14-eye-gone');
      setTimeout(()=>{ if(bc.isConnected && (bc.getAttribute('data-uid') + '|' + (bc.dataset.fxbSight || '')) === key) bc.classList.add('ui14-eye-out'); }, UI14_EYE_MS); }
    else if(now - t0 >= UI14_EYE_MS && !bc.classList.contains('ui14-eye-out')) bc.classList.add('ui14-eye-gone');
  });
}
function matchPhaseMatters(m){ try{ const pm = m && m.engine && m.engine.getPhaseMode ? m.engine.getPhaseMode() : null; if(pm === 'cycle' || pm === 'nightFirst') return true; }catch(e){} return matchHasPhaseCards(m); }
function windPillHTML(m){
  const w = m && m._windNow; if(!w || m.over) return '';
  if(!w.windy){ const calm = TX('ui.eng20-wind-calm'), tip = TX('ui.eng20-wind-calm-tip'); return bfPillHTML('wind-pill is-calm', `<span class="wind-ico is-still">${EN20_STILL_AIR_SVG}</span>`, calm, '', pillTipHTML(calm, [tip]), tip); }
  const k = w.kind || 'normal';
  if(k === 'cross' || k === 'heavyCross'){ const hv = k === 'heavyCross', head = TX(hv ? 'ui.eng20-wind-heavy-cross-name' : 'ui.eng20-wind-cross-name');
    return bfPillHTML('wind-pill is-windy is-cross', `<span class="wind-ico">💨<i class="wind-dir">${hv ? '⇔' : '↔'}</i></span>`, head, '', pillTipHTML(head, [TX(hv ? 'ui.eng20-wind-heavy-cross' : 'ui.eng20-wind-cross')]), head, 'bf:wind', 'wind'); }
  if(k === 'heavy'){ const head = TX(w.mine ? 'ui.eng20-wind-heavy-back' : 'ui.eng20-wind-heavy-face');
    return bfPillHTML('wind-pill is-windy is-heavy', `<span class="wind-ico">💨<i class="wind-dir">${w.mine ? '⇈' : '⇊'}</i></span>`, head, '', pillTipHTML(head, [TX(w.mine ? 'ui.eng20-wind-heavy-tail' : 'ui.eng20-wind-heavy-head')]), head, 'bf:wind', 'wind'); }
  const head = w.mine ? 'Wind at your back' : 'Wind in your face';
  return bfPillHTML('wind-pill is-windy', `<span class="wind-ico">💨<i class="wind-dir">${w.mine ? '⬆' : '⬇'}</i></span>`, head, '', pillTipHTML(head, [w.mine ? TX('ui.wind-pill-back') : TX('ui.wind-pill-face')]  ), 'Wind ' + (w.mine ? 'at your back' : 'in your face'), 'bf:wind', 'wind');
}
function fogPillHTML(m){
  const fr = matchFieldRules(m) || {}; if(!m || m.over || fr.misty || !(fieldEffectOf(m) === 'fog' || fr.fog)) return '';
  const nm = TX('ui.skn1-fog'), line = (FIELD_TEXT.fog && FIELD_TEXT.fog.text) || '';
  return bfPillHTML('fog-pill', '🌫️', nm, '', pillTipHTML(nm, [line]), nm + (line ? ': ' + line : ''));
}
function isWetField(m){ try{ return battleWeatherKind(m) === 11; }catch(e){ return false; } }
function guidedStepActive(m){
  if(!m || m.mode!=='tutorial') return null;
  for(const st of guidedStepsFor(m)){
    if(coachSeen.has(st.id)) continue;
    if(st.done && st.done(m)){ markCoachSeen(st.id); continue; }
    if(st.when && !st.when(m)){ if(st.optional) continue; return null; }
    return st;
  }
  return null;
}
function saveAvatar(a){ try{ localStorage.setItem(AVATAR_KEY, JSON.stringify(a)); }catch(e){} }
function p3BackCls(L){ return L && L.back ? ' p3b p3b-' + p3Slug(L.back) : ''; }
function loot1Spawn(m, uid, cardEl, mark){
  const L = m && m.loot1, d = L && !L.paid && L.drops.find(x=> x.uid === String(uid) && !x.shown); if(!d || fxLevel() === 'none') return;
  let h = LOOT1_EL.get(d);
  if(!h){ if(!cardEl) return; const cam = cardEl.closest && cardEl.closest('#battlefieldInner'), r = cardEl.getBoundingClientRect(); if(!cam || !r.width) return;
    const k = L.drops.indexOf(d), sz = 30; h = document.createElement('div'); h.className = 'loot1-drop'; h.setAttribute('aria-hidden', 'true');
    h.innerHTML = `<i class="loot1-ico">${CURRENCY_META.gold.glyph}</i>${d.shard ? `<i class="loot1-ico loot1-shard">${chest4Face('materia', LOOT1.shardId)}</i>` : ''}`;
    if(!fx9CamHost(cam, h, {left: r.left + r.width/2 + (k % 3 - 1)*10 - sz/2, top: r.top + r.height*.55 + (k % 2)*6 - sz/2, width: sz, height: sz})) return;
    LOOT1_EL.set(d, h); }
  if(mark){ h.style.visibility = 'hidden'; return; }
  d.shown = true; h.style.visibility = '';
  if(d.shard) try{ const sh = h.querySelector('.loot1-shard'); matLootMoment(sh, LOOT1.shardId, L.drops.filter(x=> x.shard && x.shown).length); if(sh) sh.remove(); }catch(e){}
  if(!reducedMotion()) try{ h.firstElementChild.animate([{translate: '0px 0px', scale: '.3', opacity: 0}, {translate: '0px -26px', scale: '1.15', opacity: 1, offset: .45}, {translate: '0px 0px', scale: '1', opacity: 1, offset: .75},
    {translate: '0px -6px', scale: '1', opacity: 1, offset: .87}, {translate: '0px 0px', scale: '1', opacity: 1}], {duration: 560, easing: 'ease-out', fill: 'backwards'}); }catch(e){}
  try{ SoundKit.at(cardEl && cardEl.isConnected ? cardEl : h, ()=>{ if(SoundKit.lootPop) SoundKit.lootPop(2); }); }catch(e){}
}
function wireBattleLogScroll(){
  const log = document.getElementById('battleLog'); if(!log || log.dataset.pinWired) return; log.dataset.pinWired = '1';
  log.addEventListener('scroll', ()=>{ if(!log.clientHeight || !log.isConnected) return; battleLogPinned = battleLogAtBottom(log); battleLogScrollTop = log.scrollTop; if(battleLogPinned) log._setTop = log.scrollTop; }, {passive:true});
}
function hqHitBigVfx(el, dmg, ev, fells){
  if(!el) return;
  let blocks = 0;
  const hk = pl2BrambleTile(el).offsetWidth/24 || 3, drawn = vrLook('contact', el, {dmg: Math.max(4, dmg || 0), type: ev && ev.dmgType, crit: ev && ev.crit, kill: !!fells, stop: 80, up: true, px: Math.max(1.5, hk), y: '40%'}); if(fells) vrLook('shatter', el);
  else { const m = matchState, s = ev && ev.targetSide, mx = m && m.players && s ? m.players[s === 'A' ? 1 : 2].hq.maxHp : 0, left = m && m.displayHqHp && mx > 0 ? (m.displayHqHp[s] - (dmg || 0))/mx : 1; if(left > 0 && left <= .33) blocks = vrLook('brambleCrumble', el, {dmg}); }
  const tier = hqHitTier(dmg), amp = [0, 5, 9, 14, 20][tier], sc = [1, 1.02, 1.035, 1.05, 1.07][tier];
  if(hasGsap()){
    gsap.killTweensOf(el, 'x,scale');
    const d = animMs().impactPad/1000/4 * (tier >= 4 ? 1.25 : 1);
    gsap.timeline()
      .to(el, {x:-amp, scale:sc, duration:d, ease:'power1.inOut'})
      .to(el, {x:amp, duration:d*1.6, ease:'power1.inOut'})
      .to(el, {x:-amp/2, duration:d*1.2, ease:'power1.inOut'})
      .to(el, {x:0, scale:1, duration:d, ease:'power1.inOut', clearProps:'x,scale'});
  } else {
    el.classList.add('shake');
    setTimeout(()=> el.classList.remove('shake'), 340);
  }
  const flash = tier >= 3 ? 'hq-hit-flash-big' : 'hq-hit-flash-small';
  if(!blocks){ el.classList.remove('hq-hit-flash-big', 'hq-hit-flash-small'); void el.offsetWidth;
    el.classList.add(flash);
    setTimeout(()=> el.classList.remove(flash), 560); }
  if(!drawn){ const burst = document.createElement('div');
    burst.className = 'fx-burst hit-burst hq-hit-burst hq-burst-t' + tier;
    burst.textContent = '💥';
    el.appendChild(burst);
    setTimeout(()=> burst.remove(), 560); }
  pl2BrambleHitFx(el, tier, blocks);
  if(tier >= 3) playEarthquake(tier);
}
function rockSolidVfx(el){ fx7Run(el, 1100, (add, r)=>{ add('rim', '--c:#9a8e7a;', [{opacity:0, transform:'scale(1.06)'}, {opacity:.95, transform:'scale(1)', offset:.3}, {opacity:.4, offset:.7}, {opacity:0}], {still:true, ms:900, peak:.75});
  for(let i = 0; i < 5; i++){ const x = r.width*(.14 + i*.17), fall = r.height*(.5 + (i % 3)*.12), b = 10 + (i % 2)*6;
    add('pebble', `left:${x}px; top:${r.height*.06}px; width:${6 + (i % 3)*2}px; height:${5 + (i % 3)*2}px;`, [FX7_C(0, 0, 1, 0), Object.assign(FX7_C((i - 2)*3, fall, 1, 1), {offset:.45, easing:'cubic-bezier(.5,0,.9,.6)'}), Object.assign(FX7_C((i - 2)*5, fall - b, 1, 1), {offset:.62}), FX7_C((i - 2)*6, fall, 1, 0)], {ms:760, delay:i*50}); }
  add('ring', `left:${r.width/2 - 30}px; top:${r.height - 14}px; --c:#b8ad98;`, [FX7_C(0, 0, .3, .8), FX7_C(0, 0, 1.9, 0)], {ms:600, delay:260}); }); }
function fx9StampedeVfx(from, castle){
  if(!fxAtLeast('low')) return Promise.resolve();
  const side = castle && castle.getAttribute ? castle.getAttribute('data-hq') : null, bf = (from && from.closest && from.closest('.battlefield')) || document.getElementById('battlefieldEl');
  const bar = bf && side ? bf.querySelector(`.bf-hp[data-hpribbon="${side}"]`) : null; if(!bar || !(bf.offsetWidth > 0)) return Promise.resolve();
  const B = bf.getBoundingClientRect(), e = B.width / bf.offsetWidth || 1, R = (bar.querySelector('.bf-hp-track') || bar).getBoundingClientRect(); if(!(R.width > 0)) return Promise.resolve();
  const fc = from && from.isConnected ? (from.closest('.board-card') || from).getBoundingClientRect() : null, up = R.top + R.height/2 < B.top + B.height/2;
  const x = (Math.max(R.left + 8, Math.min(R.right - 8, fc && fc.width > 0 ? fc.left + fc.width/2 : R.left + R.width/2)) - B.left)/e, y1 = (R.top + R.height/2 - B.top)/e;
  const y0 = fc && fc.width > 0 ? (fc.top + fc.height/2 - B.top)/e : y1 + (up ? 1 : -1)*B.height*.45/e, h = document.createElement('div'); h.className = 'fx9-run'; h.setAttribute('aria-hidden', 'true'); bf.appendChild(h); setTimeout(()=> h.remove(), 1300);
  const puff = (dx, dy, delay, s0, s1, ms)=> fx9Piece(h, 'dust', `left:${x.toFixed(0)}px; top:${y1.toFixed(0)}px;`).animate([{opacity:0, transform:`translate(-50%, -50%) scale(${s0})`}, {opacity:.85, transform:`translate(calc(-50% + ${(dx*.5).toFixed(0)}px), calc(-50% + ${(dy*.5).toFixed(0)}px)) scale(${(s0 + s1)/2})`, offset:.3}, {opacity:0, transform:`translate(calc(-50% + ${dx.toFixed(0)}px), calc(-50% + ${dy.toFixed(0)}px)) scale(${s1})`}], {duration:ms || 650, delay, easing:'ease-out', fill:'forwards'});
  if(reducedMotion() || !fxAtLeast('med')){ fx9Piece(h, 'dust', `left:${x.toFixed(0)}px; top:${y1.toFixed(0)}px; transform:translate(-50%, -50%) scale(1.6);`).animate([{opacity:0}, {opacity:.8, offset:.3}, {opacity:0}], {duration:700, fill:'forwards'}); return new Promise(res=> setTimeout(res, 700)); }
  const dy = y1 - y0, sg = up ? -1 : 1, rot = up ? 0 : 180;
  for(let i = 0; i < 8; i++){ const k = (i + .5)/8, hy = y0 + dy*k;
    fx9Piece(h, 'hoof', `left:${(x + (i % 2 ? 7 : -7)).toFixed(0)}px; top:${hy.toFixed(0)}px; transform:translate(-50%, -50%) rotate(${rot}deg);`).animate([{opacity:0}, {opacity:.8, offset:.1}, {opacity:.8, offset:.55}, {opacity:0}], {duration:650, delay:i*45, fill:'forwards'}); }
  for(let i = 0; i < 4; i++) fx9Piece(h, 'dust', `left:${(x + (i - 1.5)*9).toFixed(0)}px; top:${y0.toFixed(0)}px;`).animate([{opacity:0, transform:'translate(-50%, -50%) scale(.6)'}, {opacity:.85, offset:.15}, {opacity:.75, transform:`translate(-50%, calc(-50% + ${(dy*.92).toFixed(0)}px)) scale(1.5)`, offset:.85}, {opacity:0, transform:`translate(-50%, calc(-50% + ${dy.toFixed(0)}px)) scale(1.8)`}], {duration:460, delay:i*35, easing:'ease-in', fill:'forwards'});
  for(let i = 0; i < 7; i++){ const sd = i % 2 ? 1 : -1; puff(sd*(14 + (i >> 1)*16), sg*-(4 + (i % 3)*5), 420 + i*12, .5, 1.9, 700); }
  fx9Piece(h, 'ring', `left:${x.toFixed(0)}px; top:${y1.toFixed(0)}px;`).animate([{opacity:.9, transform:'translate(-50%, -50%) scale(.3, .12)'}, {opacity:0, transform:'translate(-50%, -50%) scale(1.6, .55)'}], {duration:480, delay:420, easing:'ease-out', fill:'forwards'});
  setTimeout(()=>{ if(bar.isConnected) bar.animate([{translate:'0 0'}, {translate:`0 ${-sg*5}px`}, {translate:`0 ${sg*3}px`}, {translate:'0 0'}], {duration:360, easing:'ease-out'}); }, 430);
  return new Promise(res=> setTimeout(res, 1100));
}
function itemDropVfx(uid, glyph){
  const el = boardCardEl(uid);
  if(!el) return;
  SoundKit.itemDrop();
  const d = document.createElement('div');
  d.className = 'item-drop';
  d.textContent = glyph || '🪙';
  const dx = Math.random()*70-35, rot = Math.random()*50-25;
  el.appendChild(d);
  if(hasGsap()){
    gsap.set(d, {position:'absolute', left:'50%', top:6, xPercent:-50, x:0, y:0, rotate:0, opacity:1});
    gsap.timeline({onComplete:()=> d.remove()})
      .to(d, {y:34, x:dx*0.5, rotate:rot*0.6, duration:.22, ease:'power1.out'})
      .to(d, {y:64, x:dx, rotate:rot, duration:.4, ease:'bounce.out'})
      .to(d, {opacity:0, duration:.18, ease:'power1.in'}, '>-0.02');
  } else {
    d.style.setProperty('--dx', dx.toFixed(1)+'px');
    d.style.setProperty('--rot', rot.toFixed(1)+'deg');
    setTimeout(()=> d.remove(), 900);
  }
}
function raidTideCrests(events, m){
  if(!m || !m.raidFull || reducedMotion() || !fxAtLeast('low')) return;
  const waves = [...new Set((events || []).filter(ev=> ev && ev.type === 'fieldTick' && ev.field === 'crushingHit' && ev._tideWave != null).map(ev=> ev._tideWave))].sort((a, b)=> a - b);
  const bf = document.getElementById('battlefieldEl'); if(!bf || !waves.length) return;
  const down = raidTideDown(events), mult = Math.max(1, m.speedMult || 1), H = bf.clientHeight, band = H / RAID_TIDE_WAVES;
  waves.forEach(w=> setTimeout(()=>{ if(matchState !== m) return; const host = document.getElementById('battlefieldEl'); if(!host) return;
    const idx = down ? w : RAID_TIDE_WAVES - 1 - w, el = document.createElement('div'); el.className = 'raid-tide-crest' + (down ? ' is-down' : ''); el.setAttribute('aria-hidden', 'true');
    el.style.cssText = `top:${(idx * band).toFixed(0)}px; height:${band.toFixed(0)}px; --rtc-ms:${Math.round(RAID_TIDE_WAVE_MS * 1.5 / mult)}ms;`; el.innerHTML = '<i></i>';
    host.appendChild(el); try{ SoundKit.splash && SoundKit.splash(); }catch(e){}
    setTimeout(()=> el.remove(), Math.round(RAID_TIDE_WAVE_MS * 1.5 / mult) + 120); }, Math.round(w * RAID_TIDE_WAVE_MS / mult)));
}
function zonePeekOff(){ if(zonePeekEl){ zonePeekEl.remove(); zonePeekEl = null; } }
function zoneFilm(el, kind, m, at){ const z = ZONE_LOOK[kind]; return z ? vrLook('zoneFilm', el || (at && document.body), {kind, m, c:z.c, good:z.good, at}) : 0; }
function eq2HeldParasiteUid(){
  const m = matchState; if(!m || m.over || m.resolving || !m.engine || !m.engine.isParasiteDef) return null; const pl = m.players && m.players[viewerHandPid(m)]; if(!pl) return null; const defs = getCardDefs();
  const pick = uid=>{ const hc = uid != null && pl.hand.find(h=> h.uid === uid); return hc && m.engine.isParasiteDef(defs[hc.defId]) ? hc.uid : null; };
  const el = document.querySelector('#handStrip .card-tile.dragging') || (typeof bwPressedCard !== 'undefined' && bwPressedCard && bwPressedCard.isConnected ? bwPressedCard : null);
  const fromEl = el ? pick(Number(el.getAttribute('data-handuid'))) : null; return fromEl != null ? fromEl : pick(m.selectedUid);
}
function s17SkillVfx(ev){
  if(!ev || !matchState) return; const m = matchState, F = window.SkillFX;
  const rcOf = u=> m.replayCards && u != null ? m.replayCards[u] : null;
  const fx = lvl=> !!F && !reducedMotion() && fxAtLeast(lvl || 'med');
  const fl = (el, txt, cls)=>{ if(el) try{ floatText(el, txt, cls); }catch(e){} };
  const snd = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} };
  const refresh = u=>{ try{ updateCardStatusDisplay(u); }catch(e){} };
  if(ev.type === 'reflectShot'){ const d = boardCardEl(ev.uid), a = ev.targetUid != null ? boardCardEl(ev.targetUid) : (()=>{ try{ return hqTileEl(ev.targetSide); }catch(e){ return null; } })();
    snd('reflectTone'); fl(d, '🪞 Reflect!', 'quick'); if(d && F && F.mirrorFlash && fx('low')) try{ F.mirrorFlash(d, a); }catch(e){} return; }
  if(ev.type === 'bloodlustLeap'){ const pid = ev.side === 'A' ? 1 : 2, rr = m.replayRows && m.replayRows[pid];
    if(m.replayCards && m.replayCards[ev.uid]) m.replayCards[ev.uid].slot = ev.to;
    if(rr){ const all = ['left','center','right'].flatMap(ln=> rr[ln]); const slotOf = u=>{ if(String(u) === String(ev.uid)) return ev.to; const rc = m.replayCards && m.replayCards[u]; return rc && rc.slot != null ? rc.slot : 0; };
      rr.center = all.filter(u=> slotOf(u) === 0); rr.left = all.filter(u=> slotOf(u) < 0).sort((a, b)=> Math.abs(slotOf(a)) - Math.abs(slotOf(b))); rr.right = all.filter(u=> slotOf(u) > 0).sort((a, b)=> slotOf(a) - slotOf(b)); }
    try{ renderBoard({collapseLandingUids:[]}); }catch(e){}
    snd('swipeTone'); const el = boardCardEl(ev.uid);
    if(el){ fl(el, '🩸 Leap!', 'debuff'); const dir = ev.to > ev.from ? 1 : -1; el.style.setProperty('--wave-dx', (dir * 14) + 'px'); el.style.setProperty('--wave-rot', (dir * 4) + 'deg'); el.classList.remove('wave-pushed'); void el.offsetWidth; el.classList.add('wave-pushed'); setTimeout(()=> el.classList.remove('wave-pushed'), 600);
      if(F && F.bloodlustPulse && fx('low')) try{ F.bloodlustPulse(el, {full:true}); }catch(e){} }
    return; }
  if(ev.type === 'sentry'){ fl(boardCardEl(ev.uid), '🗼 Sentry!', 'quick'); snd('ambushTone'); return; }
  if(ev.type === 'statusFx'){
    if(ev.kind === 'lasso'){ const el = boardCardEl(ev.targetUid), rc = rcOf(ev.targetUid); if(rc) rc.lassoed = 1; snd('curse'); fl(el, '➰ ' + TX('ui.eng15-stn-lassoed'), 'debuff'); if(el && F && F.vineBind && fx()) try{ F.vineBind(el, {}); }catch(e){} refresh(ev.targetUid); return; }
    if(ev.kind === 'pinDown'){ const el = boardCardEl(ev.targetUid), rc = rcOf(ev.targetUid); if(rc) rc.pinDown = 1; snd('curse'); fl(el, '📌 ' + TX('ui.e14-stn-pinned'), 'debuff'); if(el && F && F.vineBind && fx()) try{ F.vineBind(el, {}); }catch(e){} refresh(ev.targetUid); return; }
    if(ev.kind === 'webbed'){ const el = boardCardEl(ev.targetUid), rc = rcOf(ev.targetUid); if(rc) rc.webbed = Math.max(rc.webbed||0, ev.amount||1); snd('curse'); fl(el, '🕸️ Webbed', 'debuff'); if(el && F && F.vineBind && fx() && !(window.FX && FX.V && FX.V.owns && FX.V.owns(ev))) try{ F.vineBind(el, {}); }catch(e){}   refresh(ev.targetUid); return; }
    if(ev.kind === 'carrion'){ const el = boardCardEl(ev.targetUid), rc = rcOf(ev.targetUid); if(rc) rc.hp = Math.min(rc.maxHp || rc.hp + ev.amount, (rc.hp||0) + (ev.amount||0)); fl(el, `🦴 +${ev.amount}`, 'heal'); try{ updateCardHpDisplay(ev.targetUid); }catch(e){} return; }
    if(ev.kind === 'vanguard'){ w2Later(380, ()=> fl(boardCardEl(ev.targetUid), `🎖️ +${ev.amount}/+${ev.amount}`, 'heal')); return; }
  }
  if(ev.type === 'statusEnd' && ev.status === 'webbed'){ const rc = rcOf(ev.uid); if(rc) rc.webbed = 0; refresh(ev.uid); }
  if(ev.type === 'statusEnd' && ev.status === 'pinDown'){ const rc = rcOf(ev.uid); if(rc) rc.pinDown = 0; refresh(ev.uid); }
  if(ev.type === 'statusEnd' && ev.status === 'lassoed'){ const rc = rcOf(ev.uid); if(rc) rc.lassoed = 0; refresh(ev.uid); }
}
function syncCloudFx(m){
  const bf = document.getElementById('battlefieldEl'); if(!bf || !window.SkillFX || !SkillFX.cloudShadows) return;
  const on = !!(m && !m.over && (matchFieldRules(m) || {}).cloudy) && fxLevel() !== 'none';
  SkillFX.cloudShadows(bf, on);
}
function witherSmokeVfx(el){
  if(!el || fxLevel() === 'none') return;
  const r = el.getBoundingClientRect(), n = fxLevel() === 'low' ? 2 : 5;
  for(let i = 0; i < n; i++){ const p = document.createElement('div'); p.className = 'wither-smoke' + (i === 0 ? ' skull' : ''); p.textContent = i === 0 ? '💀' : ''; p.setAttribute('aria-hidden', 'true');
    Object.assign(p.style, {left:(r.left + r.width*(0.25 + Math.random()*0.5)) + 'px', top:(r.top + r.height*0.6) + 'px'}); document.body.appendChild(p);
    if(!hasGsap() || reducedMotion()){ setTimeout(()=> p.remove(), 500); continue; }
    gsap.fromTo(p, {y:0, opacity:.85, scale:.6}, {y:-40 - Math.random()*30, x:(Math.random()*2 - 1)*14, opacity:0, scale:1.4, duration:.9 + Math.random()*.4, delay:i*0.08, ease:'power1.out', onComplete:()=> p.remove()}); }
}
function scaleTrailClaimable(){ return scaleTrailComplete() && !scaleTrailRewarded(); }
async function forgeRefine(btn){
  if(forgeBusy || !forgeSelectedId) return;
  const id = forgeSelectedId, d = getCardDefs()[id];
  const i = forgeRefineIdx(id), copy = myCardCopies[id][i]; if(copy && copy.uid) forgeCopyPick = {id, uid: copy.uid};
  const beforeHTML = cardTileHTML(d, {size:'full', extraClass:'forge-preview ' + copyFinishClass(d, copy) + (copy.shiny?' is-shiny':'')});
  const step = refineCard(id, i);
  if(!step){ denyShake(btn); return; }
  forgeBusy = true; btn.disabled = true;
  const afterHTML = cardTileHTML(d, {size:'full', extraClass:'forge-preview ' + copyFinishClass(d, myCardCopies[id][i]) + (copy.shiny?' is-shiny':'')});
  try{ await forgeCentreStage(()=>{
    fxHook('forgeUpgrade', 'refine', document.getElementById('anvilStage'), {finish: step.key, at: (step.key==='prism' || step.key==='gold') ? 1450 : 1150});
    return forgeSmithAnimation(beforeHTML, afterHTML, step.key==='prism' || step.key==='gold'); }); }catch(e){}
  forgeBusy = false; renderForge();
  showToast(TX('toast.fg-finish-done', {name: d.name, label: step.label}), 'ok');
}
async function forgePrestige(btn){
  if(forgeBusy || !forgeSelectedId) return;
  const id = forgeSelectedId;
  if(!canAffordPrestige(id)){ denyShake(btn); return; }
  forgeBusy = true; btn.disabled = true;
  const beforeHTML = cardTileHTML(getCardDefs()[id], {size:'full', extraClass:'forge-preview'});
  if(!prestigeUpCard(id)){ forgeBusy = false; denyShake(btn); return; }
  try{ SoundKit.prestigeTone && SoundKit.prestigeTone(); }catch(e){}
  const afterHTML = cardTileHTML(getCardDefs()[id], {size:'full', extraClass:'forge-preview'});
  try{ await forgeCentreStage(()=>{
    fxHook('forgeUpgrade', 'prestige', document.getElementById('anvilStage'), {tier: (PRESTIGE_TIERS[getCardPrestige(id) - 1] || {}).key});
    return forgeSmithAnimation(beforeHTML, afterHTML, true); }); }catch(e){}
  forgeBusy = false; renderForge();
}
function fightSheetHTML(map, node, opts){
  opts = opts || {}; const defs = getCardDefs(), prog = loadConquestProgress(), sum = node.kind === 'tutorial' ? tutorialSummaryNode(node) : node;
  const shown = conquestDeckRevealed(map, node, prog), done = prog.completed.includes(conquestNodeId(map.id, node.key));
  const ids = Object.keys(sum.deck || {}).filter(id=> defs[id]).sort((a, b)=> (defs[b].cost || 0) - (defs[a].cost || 0) || ((defs[b].attack || 0) + (defs[b].health || 0)) - ((defs[a].attack || 0) + (defs[a].health || 0))).slice(0, 3);
  const lead1 = opts.one ? (()=>{ const L = skirmishLeadersOf(node, map.id)[0]; return (L && sum.deck && sum.deck[L] && defs[L]) ? L : ids[0]; })() : null;
  const cards = shown ? (opts.one ? [lead1].filter(Boolean) : ids).map(id=> `<span class="hv2-card" data-defid="${escapeAttr(id)}" data-shown-level="${edShownLevel(sum, id)}" aria-label="${escapeAttr(defs[id].name)}">${cardTileHTML(edEnemyShownDef(sum, id), {inPlay: true, size: 'compact'})}</span>`).join('') : '<span class="hv2-card hv2-back" aria-hidden="true">?</span>'.repeat(3)  ;
  const cost = (node.virtual || node.pro) ? 0 : fightEnergyCost(map, node), can = currentEnergy() >= cost;
  const bb = opts.id && bossSplashOf(node, map.id);
  return `<section class="hv2-sheet${bb ? ' has-bb' : ''}"${bb ? ` style="--bb:url('${bb.art}'); --bp:${bb.at}"` : ''} aria-label="${escapeAttr(node.name || '')}"><p class="hv2-kicker">${escapeHtml(opts.kicker || TX(done ? 'ui.uiux1d-replay' : 'ui.uiux1c-next'))}${bossWordOf(node, map.id) ? ' · ' + escapeHtml(kindLabelOf(node, map.id)) : ''} · <b>${escapeHtml(node.icon || '')} ${escapeHtml(node.name || '')}</b></p>
    <div class="hv2-cards">${cards}</div>${node.flavor ? `<p class="hv2-flavor">${escapeHtml(node.flavor)}</p>` : ''}
    <div class="hv2-reward">${cnpRewardStripHTML(map.id, node, done, null)}</div>
    <button type="button" class="btn primary hv2-fight home-play home-tile" id="${escapeAttr(opts.id || 'homeFightBtn')}" data-energy-cost="${cost}"${can || opts.label ? '' : ' aria-disabled="true"'} aria-label="${escapeAttr((opts.label || _t(done ? 'Fight again' : 'Fight')) + ' · ' + (opts.sub || cost + '⚡'))}"><span>${escapeHtml(opts.label || _t(done ? 'Fight again' : 'Fight'))} ${opts.label ? '▶️' : '⚔️'}</span>${opts.sub ? `<small>${escapeHtml(opts.sub)}</small>` : ''}</button></section>`;
}
function vlT(k, o){ const s = TX('ui.vl-' + k, o); try{ return BramblewoodI18n.translate(s) || s; }catch(e){ return s; } }
function villageGo(k, el){
  if(matchState && !matchState.over) return; const S = villageState(); try{ SoundKit.woodKnock(); }catch(e){}
  if(S.at[k] !== 1){ (S.lit[k] || VL[k].go)(); return; }
  if(S.won.includes(k)){ if(!el && featureUnlocked(VL[k].spot)) VL[k].go(); else villageSheet('open:' + k); }
  else if(el){ villageGo.said = [k, Date.now() + 2500]; const quiet = ()=> document.querySelectorAll('.vl-sg.is-shown').forEach(x=> x.classList.remove('is-shown')); quiet(); el.classList.add('is-shown'); clearTimeout(villageGo.t); villageGo.t = setTimeout(quiet, 2500); denyShake(el); }
  else showToast(TX('toast.that-opens-up-later-keep-pushing'));
}
function villageRoad(){ const nf = homeNextFight(); if(nf){ conquestSelectedMap = nf.map.id; conquestSelectedNodeKey = null; } homeGo('play'); }
function featureUnlockedSafe(k){ try{ return featureUnlocked(k); }catch(e){ return false; } }
function itemsHudHTML(m){
  if(!itemsUsableIn(m)) return '';
  const c = loadItems().counts, n = Object.keys(ITEM_DEFS).reduce((t, id)=> t + (c[id]||0), 0);
  const used = kitUsesUsed(m), max = kitUsesMax(m), spent = used >= max;
  if(!n && !used) return '';
  let fade = '';
  if(spent){ const t = m.kitSpentAt ? Date.now() - m.kitSpentAt : Infinity; if(!(t < KIT_FADE_MS)) return ''; fade = ` style="animation-delay:-${Math.max(0, Math.round(t))}ms"`; }
  const title = spent ? TX('ui.kit-spent', {max}) : TX('ui.kit-pill-title', {max});
  return `<button type="button" class="hud-pill hud-pack${used ? ' has-used' : ''}${spent ? ' is-used is-spent' : ''}" id="hudPackBtn"${fade} title="${escapeAttr(title)}" aria-label="${escapeAttr(TX('ui.kit-pill-aria', {n, nth: used, of: max}))}">🎒 <span class="hud-pack-n">${n}</span>${used ? `<span class="hud-pack-used" aria-hidden="true">${used}/${max}</span>` : ''}</button>`;
}
function nav3Layout(){ try{ const v = localStorage.getItem(NAV3_KEY); return v === 'B' || v === 'C' ? v : 'A'; }catch(e){ return 'A'; } }
function handBox(){
  const strip = document.getElementById('handStrip'), bf = document.getElementById('battlefieldEl'); if(!strip || !bf || !document.body.classList.contains('bw-in-match')) return null;
  const at = el=>{ let x = 0, y = 0; for(let e = el; e; e = e.offsetParent){ x += e.offsetLeft; y += e.offsetTop; } return {l: x - scrollX, t: y - scrollY, r: x - scrollX + el.offsetWidth, b: y - scrollY + el.offsetHeight}; };
  const fanDeg = parseFloat(getComputedStyle(strip).getPropertyValue('--fan-deg')) || 4;
  const s = at(strip), sc = getComputedStyle(strip), pad = parseFloat(sc.paddingLeft) + parseFloat(sc.paddingRight), cs = [...strip.querySelectorAll(':scope > .card-tile')].map(c=>{ const q = at(c), lean = Math.sin((parseFloat(c.style.getPropertyValue('--fan')) || 0) * fanDeg * Math.PI / 180) * (q.b - q.t) / 2, x = -strip.scrollLeft; return {l: Math.max(s.l, q.l + x) + lean, r: Math.min(s.r, q.r + x) + lean, t: q.t, b: q.b}; });
  const own = [...strip.querySelectorAll(':scope > .card-tile')], cardsW = own.length ? own[own.length - 1].offsetLeft + own[own.length - 1].offsetWidth - own[0].offsetLeft : 0;
  const lw = document.getElementById('leaderWidgetWrap'), L = lw && lw.offsetWidth ? at(lw) : null, lead = L && L.t < s.b && L.b > s.t ? L : null, all = cs.concat(lead || []); if(!all.length) return null;
  const B = at(bf); return {l: Math.min(...all.map(q=> q.l)), r: Math.max(...all.map(q=> q.r)), t: Math.min(...all.map(q=> q.t)), h: Math.max(...all.map(q=> q.b - q.t)), lead, pad  , strip: s, bfC: (B.l + B.r) / 2, bfB: B.b, n: cs.length, cardsW};
}
function schedulePackReveals(){
  if(packRevealTimer) return;
  const tick = ()=>{ packRevealTimer = null; if(!packRevealQueue.length) return;
    if(!packRevealReady()){ packRevealTimer = setTimeout(tick, 300); return; }
    const first = packRevealQueue[0], same = [], rest = [];
    packRevealQueue.splice(0).forEach(b=> (b.pack.id === first.pack.id ? same : rest).push(b));
    packRevealQueue.push(...rest);
    packRevealInFlight = true;
    if(!pl1PackSession) pl1PackSession = []; pl1PackSession.push({pack: first.pack, opened: same.map(b=> b.o)});
    const prior = !rest.length && pl1PackSession.length > 1 ? pl1PackSession.slice(0, -1) : null;
    const open = ()=>{ { const ov = document.getElementById('packOpenOverlay'); if(ov && !ov.hidden){ setTimeout(open, 300); return; } } try{ SoundKit.tapeRip && SoundKit.tapeRip(); }catch(e){}
      try{ openPackAnimation(first.pack, same.map(b=> b.o), {bundle: same.length > 1 ? same.length : 0, oneByOne:true, moreAfter: rest.length, priorOpened: prior, earlier: pl1PackSession.slice(0, -1),
        takeRest: ()=>{ const g = []; packRevealQueue.splice(0).forEach(b=>{ const x = g.find(y=> y.pack.id === b.pack.id); if(x) x.opened.push(b.o); else g.push({pack: b.pack, opened: [b.o]}); }); return g; },
        onClose: ()=>{ packRevealInFlight = false; if(!packRevealQueue.length) pl1PackSession = null; schedulePackReveals(); if(!packRevealQueue.length) setTimeout(()=>{ try{ maybeOfferDeckSwap(); }catch(e){} }, 400); }}); }
      catch(e){ packRevealInFlight = false; console.error('[Bramblewood] pack reveal', e); schedulePackReveals(); } };
    packPreload(first.pack); floatRewardPackUp(open); };
  packRevealTimer = setTimeout(tick, 80);
}
function copiesOwned(id){ return ((myCardCopies && myCardCopies[id]) || []).length; }
function mapRewardNodeKey(map){ if(!map || !map.nodes) return null; const e = map.nodes.find(n=> n.ender); if(e) return e.key; const b = map.nodes.slice().reverse().find(n=> ['boss','finalboss'].includes(baseKind(n.kind||''))); return (b || map.nodes[map.nodes.length - 1] || {}).key || null; }
function pl1HeldPackCount(){ try{ return (JSON.parse(localStorage.getItem(HELD_PACKS_KEY) || '[]') || []).length; }catch(e){ return 0; } }
function mapEndPackRefs(mapId, node){
  if(!MAP_END_PACKS || !node) return [];
  const mains = mainConquestMaps(), idx = mains.findIndex(m=> m.id === mapId); if(idx < 0 || mapRewardNodeKey(mains[idx]) !== node.key) return [];
  return [{kind:'end', id: mapEndPackId(idx)}, {kind:'faction', id:'mine'}];
}
function resetGuildSkills(){ guildSkills = {guildId: null, status: 'idle', levels: {}, seeds: 0, at: Date.now()}; }
function loadPersonal(){ try{ return JSON.parse(localStorage.getItem(PERSONAL_KEY) || '{}') || {}; }catch(e){ return {}; } }
function journeyBoard(m){
  if(!m || m !== matchState || m.over || m._j3 || voiceLinesMode() === 'off') return;
  const defs = getCardDefs(), on = {};
  document.querySelectorAll('#battlefieldEl .board-card[data-uid]').forEach(el=>{ const c = currentCardByUid(+el.dataset.uid) || currentCardByUid(el.dataset.uid); if(c) on[(defs[c.defId] || {}).derivedFrom || c.defId] = el; });
  let k = JOURNEY3.findIndex(p=> on[p[0]] && on[p[1]]), otter = k >= 0 ? k : JOURNEY3.findIndex(p=> on[p[0]]);
  if(otter < 0 || !JOURNEY3.some(p=> on[p[1]])) return;
  const el = on[JOURNEY3[otter][0]]; m._j3 = true;
  chatterAllow(chatterSideOf(el), true, true); showSpeechBubble(el, TX('ui.j3-say-' + (k >= 0 ? k : 3)), '', {hold: 2.6});
}
function chromaCls(id){ const s = collLoad(); return s.on.includes(id) && !s.off.includes(id) ? ' is-chroma' : ''; }
function collCheck(){
  if(typeof bwLateIn === 'function' && !bwLateIn()){ bwWhenLate(()=> setTimeout(collCheck, 900)); return; }
  if((matchState && !matchState.over) || document.querySelector('.coll-up,.pass-overlay,.rr-stage,#cardDetailOverlay:not([hidden]),#packOpenOverlay:not([hidden]),.starter-modal,.coach-tip') || s1lBusy()) return;
  if(!loadTutorialDone() || !loadTutorial2Done()) return;
  const s = collLoad(), c = collectionStats(), lv = collLevel(collScore(c.ids, s)); if(lv <= s.top) return;
  const first = !s.top; s.top = lv; if(!s.on.includes(COLL_GIFT) && c.ids.includes(COLL_GIFT)) s.on.push(COLL_GIFT); collSave(s);
  const picks = collPicks(s, lv), el = document.createElement('button'); el.type = 'button'; el.className = 'coll-up';
  el.innerHTML = `<b>🌈 ${escapeHtml(TX('ui.col-level', {n: lv}))}</b>${first ? `<span>${escapeHtml(TX('ui.col-gift-first'))}</span>` : ''}${picks ? `<span>${escapeHtml(TX('ui.col-gift', {n: picks}))}</span>` : ''}`;
  el.onclick = ()=> el.remove(); const line = currentTab === 'codex' && document.querySelector('#codexBody > .nav2-rail .ib-bar'); if(line){ el.classList.add('in-line'); line.prepend(el); } else document.body.appendChild(el); setTimeout(()=> el.remove(), 3500);
  try{ SoundKit.unlock && SoundKit.unlock(); }catch(e){}
}
function ui23LevelCardShown(results, L){
  const defs = getCardDefs(), list = results.filter(r=> r && defs[r.id]); if(!list.length) return;
  const wl = document.querySelector('.winloss-overlay');
  if(!wl){ if(matchState){ setTimeout(()=> ui23LevelCardShown(results, L), 1500); return; }   list.forEach(r=>{ try{ showToast('⭐ ' + TX('ui.ui23-level-card', {n: L, name: defs[r.id].name}), 'ok'); }catch(e){} }); return; }
  const tiles = list.map(r=> `<div class="rw-card is-unlock unlocked shown ui23-level-card" data-tip="${escapeAttr(TX('ui.ui23-level-card', {n: L, name: defs[r.id].name}))}">${cardTileHTML(defs[r.id], {inPlay:true, size:'full'})}${ui23CardTagsHTML(!!r.seenNew, !!r.isNew, 'rw-new')}</div>`).join('');
  const fan = wl.querySelector('.rw-unlocks .res3-fan');
  if(fan) fan.insertAdjacentHTML('beforeend', tiles);
  else { const first = wl.querySelector('.rw-sec'); const html = `<div class="rw-sec rw-unlocks"><div class="rw-head">${TX('results.cards-won')}</div><div class="res3-fan">${tiles}</div></div>`; if(first) first.insertAdjacentHTML('beforebegin', html); else list.forEach(r=>{ try{ showToast('⭐ ' + TX('ui.ui23-level-card', {n: L, name: defs[r.id].name}), 'ok'); }catch(e){} }); }
}
function res4TrailTier(pts){ return Math.max(0, Math.min(TRAIL_TIERS, Math.floor((pts || 0) / TRAIL_TIER_COST))); }
function res4TrailChallengeProgress(c, q){ q = q || loadQuestState(); return Math.min(c.goal, (q.weekly || {})[c.counter] || 0); }
function res4TrailOpen(){ try{ return loadTutorialDone() || adminModeEnabled || devModeEnabled; }catch(e){ return false; } }
async function socialRefresh(){
  if(!Social.ready) return;
  let data, error;
  try{ ({ data, error } = await cloudAnswer('friends', cloudUserId)); }catch(e){ error = e; }
  if(error){ console.warn('friendships', error); Social.listError = true; if(currentTab==='friends') renderFriendsListOnly(); return; }
  Social.listError = false;
  Social.rows = data || [];
  const ids = Social.rows.map(r=> r.requester_id===cloudUserId ? r.addressee_id : r.requester_id);
  await Registry.users.get(ids);
  Social.online = net1OnlineFromSeen(socialBuckets().friends.map(f=> f.other), Date.now());
  refreshFriendsBadge(); socialLive();
  if(currentTab==='friends') renderFriends();
}
function ui12RefreshFrontLock(){
  if(typeof document === 'undefined') return;
  const busy = ui12CloudLoading();
  ['startBtn', 'loginSubmitBtn', 'loginNameInput', 'entranceSignInBtn'].forEach(id=>{ const el = document.getElementById(id); if(!el) return;
    el.disabled = busy; el.classList.toggle('ui12-locked', busy); if(busy) el.setAttribute('aria-busy', 'true'); else el.removeAttribute('aria-busy'); });
  const w = document.getElementById('ui12AuthWait');
  if(w){ w.hidden = !busy; if(busy) w.textContent = TX('ui.ui12-loading-save'); }
  const np = document.getElementById('npInput'); if(np){ np.disabled = busy; const b = np.form && np.form.querySelector('button[type=submit]'); if(b) b.disabled = busy; }
  if(busy && !ui12LockPoll) ui12LockPoll = setInterval(()=>{ if(!ui12CloudLoading()){ clearInterval(ui12LockPoll); ui12LockPoll = null; ui12RefreshFrontLock(); } }, 250);
}
function triggerEntranceAnimation(instant){
  if(entranceStarted) return; entranceStarted = true;
  const splashEl = document.getElementById('splashScreen');
  if(instant===true && splashEl){ splashEl.hidden = true; }
  const splash = instant===true ? null : splashEl;
  try{ sessionStorage.setItem('bramblewood_seen_splash', '1'); }catch(e){}
  let watchdogFired = false;
  const watchdog = setTimeout(()=>{
    if(splash && !splash.hidden){
      watchdogFired = true;
      console.error('[Bramblewood] entrance watchdog: splash was still visible 4s after Enter the Grove was clicked — forcing it away.');
      splash.hidden = true; splash.classList.remove('leaving');
      try{ if(typeof currentTab==='undefined' || !currentTab) switchTab('home'); }catch(e2){ console.error('[Bramblewood] watchdog fallback switchTab(home) also failed:', e2); }
    }
  }, 4000);
  function clearWatchdog(){ clearTimeout(watchdog); }
  try{
    try{ healTutorial2Flag(); }catch(eHeal){}
    const needsFactionPick =!loadTutorialDone() && !loadFactionChoice() && !loadResumeSnapshot();
    const needsTutorialResume = !loadTutorialDone() && !!loadFactionChoice() && !loadResumeSnapshot();
    function enterTutorialFlow(){ try{ if(matchState) return; if(needsFactionPick && !loadFactionChoice()) showFactionScreen(); else if(needsTutorialResume) beginTutorialStage(loadTutorialStage()); }catch(eTut){ console.error('[Bramblewood] enterTutorialFlow failed, falling back to Home:', eTut); try{ switchTab('home'); }catch(eHome){} } }
    if((needsFactionPick || needsTutorialResume) && ui12CloudLoading()){
      const inner = enterTutorialFlow;
      enterTutorialFlow = ()=> ui12WhenCloudSettles(()=>{ try{ healTutorial2Flag(); }catch(e){} if(loadTutorialDone() || matchState) { try{ if(!matchState) switchTab('home'); }catch(e){} return; }
        const fp = !loadFactionChoice() && !loadResumeSnapshot(), tr = !!loadFactionChoice() && !loadResumeSnapshot();
        try{ if(fp) showFactionScreen(); else if(tr) beginTutorialStage(loadTutorialStage()); }catch(e){ inner(); } });
    }
    if(!splash){ if(needsFactionPick || needsTutorialResume) hideFirst(()=> enterTutorialFlow()); else if(!tryResumeAbandonedMatch()){ switchTab('home'); maybeRemindSignIn(); } clearWatchdog(); return; }
    switchTab('home');
    splash.classList.add('leaving');
    setTimeout(()=>{
      try{
        splash.hidden = true; splash.classList.remove('leaving');
        hideFirst(()=> enterTutorialFlow());
        if(!needsFactionPick && !needsTutorialResume && !tryResumeAbandonedMatch()) maybeRemindSignIn();
      }catch(eInner){
        console.error('[Bramblewood] entrance animation callback failed:', eInner);
        splash.hidden = true; splash.classList.remove('leaving');
      }finally{
        clearWatchdog();
      }
    }, 2100);
  }catch(eOuter){
    console.error('[Bramblewood] triggerEntranceAnimation failed, forcing entry anyway:', eOuter);
    if(splash){ splash.hidden = true; splash.classList.remove('leaving'); }
    clearWatchdog();
    try{ switchTab('home'); }catch(eRetry){ console.error('[Bramblewood] fallback switchTab(home) also failed:', eRetry); }
  }
}
function loadAtmosphere(){ try{ return localStorage.getItem(ATMO_KEY) || 'live'; }catch(e){ return 'live'; } }
function conquestParallaxMount(layout, map){
  if(!layout) return;
  const t = performance.now() / 1000, d = s=> `animation-delay:-${(t % (2 * s)).toFixed(1)}s`;
  layout.insertAdjacentHTML('afterbegin', `<div class="cq-par${tierNum(mapNumberOf(map.id)) >= 2 ? ' tier-2' : ''}" aria-hidden="true"><i class="cq-par-b" style="${d(55)}"></i><i class="cq-par-c" style="${d(80)}"></i></div>`);
  cqParEl = layout.firstElementChild;
}
function caveScreenOff(){ document.body.classList.remove('cave-screen'); const o = document.getElementById('caveScreenDark'); if(o) o.remove(); }
function wireSettingsButton(idSuffix){
  const btn = document.getElementById('settingsBtn'+idSuffix);
  const panel = document.getElementById('settingsPanel'+idSuffix);
  if(!btn || !panel) return;
  if(panel.dataset.ui30Wired === '1'){ if(SETTINGS_OPEN.has(idSuffix) && panel.hidden){ panel.hidden = false; btn.classList.add('is-open'); btn.setAttribute('aria-expanded','true'); } return; }
  panel.dataset.ui30Wired = '1';
  const sliders = {
    master: {el: document.getElementById('masterVolumeSlider'+idSuffix), val: document.getElementById('masterVolumeVal'+idSuffix), get: ()=>SoundKit.getMasterVolume(), set: v=>SoundKit.setMasterVolume(v)},
    music: {el: document.getElementById('musicVolumeSlider'+idSuffix), val: document.getElementById('musicVolumeVal'+idSuffix), get: ()=>SoundKit.getMusicVolume(), set: v=>SoundKit.setMusicVolume(v)},
    sfx:   {el: document.getElementById('sfxVolumeSlider'+idSuffix),   val: document.getElementById('sfxVolumeVal'+idSuffix),   get: ()=>SoundKit.getSfxVolume(),   set: v=>SoundKit.setSfxVolume(v)},
    voice: {el: document.getElementById('voiceVolumeSlider'+idSuffix), val: document.getElementById('voiceVolumeVal'+idSuffix), get: ()=>SoundKit.getVoiceVolume(), set: v=>SoundKit.setVoiceVolume(v)},
    battleMusic: {el: document.getElementById('battleMusicSlider'+idSuffix), val: document.getElementById('battleMusicVal'+idSuffix), get: ()=> battleMusicVolume(),
      set: v=>{ setMusicLevel(BATTLE_MUSIC_KEY, v); try{ Songbook.setVolume(); }catch(e){} }},
    menuMusic: {el: document.getElementById('menuMusicSlider'+idSuffix), val: document.getElementById('menuMusicVal'+idSuffix), get: ()=> menuMusicVolume(),
      set: v=>{ setMusicLevel(CALM_MUSIC_KEY, v); try{ Songbook.setVolume(); }catch(e){} }},
  };
  Object.values(sliders).forEach(s=>{
    if(!s.el) return;
    const pct = Math.round(s.get()*100);
    s.el.value = String(pct);
    if(s.val) s.val.textContent = pct+'%';
    s.el.addEventListener('input', ()=>{
      const v = parseInt(s.el.value,10)/100;
      s.set(v);
      if(s.val) s.val.textContent = Math.round(v*100)+'%';
    });
  });
  const bfSelect = document.getElementById('battlefieldBgSelect'+idSuffix);
  if(bfSelect){
    const current = loadBattlefieldBgOverride();
    bfSelect.innerHTML = `<option value="auto">🗺️ Auto (by map)</option><option value="calm">🌿 Calm (minimal)</option>` +
      CONQUEST_MAPS.filter(map=>{ try{ return adminModeEnabled || map.id === current || (!map.reserved && isMapUnlocked(map, loadConquestProgress())); }catch(e){ return true; } }).map(map=>`<option value="${map.id}">${mapNumberOf(map.id) ?? ''} ${map.icon} ${escapeAttr(map.name)}</option>`).join('');
    bfSelect.value = current;
    if(bfSelect.value !== current){ bfSelect.value = 'auto'; saveBattlefieldBgOverride('auto'); }
    bfSelect.addEventListener('change', ()=>{
      saveBattlefieldBgOverride(bfSelect.value);
      const bfEl = document.getElementById('battlefieldEl');
      if(bfEl && matchState) bfEl.className = 'battlefield ' + battlefieldMapClass(matchState);
    });
  }
  const shSel = document.getElementById('shaderSelect'+idSuffix);
  if(shSel){
    const fill = ()=>{ const can = !!(ShaderM && ShaderM.isSupported());
      shSel.innerHTML = can ? `<option value="on">On</option><option value="off">Off</option>` : `<option value="off">Not supported on this device</option>`;
      shSel.disabled = !can; shSel.value = shadersEnabled() ? 'on' : 'off'; };
    if(typeof requestIdleCallback === 'function') requestIdleCallback(fill, {timeout: 1500}); else fill();
    shSel.addEventListener('change', ()=> setShadersEnabled(shSel.value === 'on'));
  }
  const srSel = document.getElementById('soundReducedSelect'+idSuffix);
  if(srSel){ srSel.innerHTML = `<option value="off">Off</option><option value="on">On</option>`; srSel.value = SoundKit.getReducedSound() ? 'on' : 'off'; srSel.addEventListener('change', ()=> SoundKit.setReducedSound(srSel.value === 'on')); }
  const fxSel = document.getElementById('fxSelect'+idSuffix);
  if(fxSel){
    fxSel.innerHTML = [['high','High — everything'],['med','Medium'],['low','Low — fastest with effects'],['none','None']].map(([v, l])=> `<option value="${v}">${l}</option>`).join('');
    fxSel.value = fxLevelSetting();
    fxSel.addEventListener('change', ()=>{ setFxLevel(fxSel.value); if(shSel) shSel.value = shadersEnabled() ? 'on' : 'off'; document.querySelectorAll('select[id^="fxSelect"]').forEach(x=>{ x.value = fxLevelSetting(); }); showToast((TX('toast.effects') + ' ') + fxSel.options[fxSel.selectedIndex].text.split(' —')[0]); });
  }
  const fxStSel = document.getElementById('fxStyleSelect'+idSuffix);
  if(fxStSel){
    fxStSel.innerHTML = [['classic','Classic'],['pixel','Pixel'],['minimal','Minimal']].map(([v, l])=> `<option value="${v}">${l}</option>`).join('');
    fxStSel.value = fxStyle();
    fxStSel.addEventListener('change', ()=>{ setFxStyle(fxStSel.value); document.querySelectorAll('select[id^="fxStyleSelect"]').forEach(x=>{ x.value = fxStyle(); }); showToast(TX('toast.effectsStyle') + ' ' + fxStSel.options[fxStSel.selectedIndex].text); });
  }
  const fxAutoSel = document.getElementById('fxAutoSelect'+idSuffix);
  if(fxAutoSel){
    fxAutoSel.innerHTML = `<option value="on">On</option><option value="off">Off</option>`;
    fxAutoSel.value = fxAutoEnabled() ? 'on' : 'off';
    fxAutoSel.addEventListener('change', ()=>{ try{ localStorage.setItem(FX_AUTO_KEY, fxAutoSel.value); }catch(e){} document.querySelectorAll('select[id^="fxAutoSelect"]').forEach(x=>{ x.value = fxAutoEnabled() ? 'on' : 'off'; }); });
  }
  const vlSel = document.getElementById('voiceLinesSelect'+idSuffix);
  if(vlSel){
    vlSel.innerHTML = [['on','On'],['leaders','Leaders only'],['off','Off']].map(([v, l])=> `<option value="${v}">${l}</option>`).join('');
    vlSel.value = voiceLinesMode();
    vlSel.addEventListener('change', ()=>{ setVoiceLinesMode(vlSel.value); document.querySelectorAll('select[id^="voiceLinesSelect"]').forEach(x=>{ x.value = voiceLinesMode(); }); showToast((TX('toast.voice-lines') + ' ') + vlSel.options[vlSel.selectedIndex].text); });
  }
  const ceSel = document.getElementById('castleEmoteSelect'+idSuffix);
  if(ceSel){ ceSel.innerHTML = `<option value="on">On</option><option value="off">Off</option>`; ceSel.value = castleEmotesOn() ? 'on' : 'off';
    ceSel.addEventListener('change', ()=>{ try{ localStorage.setItem(CASTLE_EMOTE_KEY, ceSel.value); }catch(e){} document.querySelectorAll('select[id^="castleEmoteSelect"]').forEach(x=>{ x.value = ceSel.value; }); castleEmoteClear(); if(matchState) ['A', 'B'].forEach(castleEmotePaint); }); }
  const dsSel = document.getElementById('dialogueSpeedSelect'+idSuffix);
  if(dsSel){
    dsSel.innerHTML = [['slow','Slow'],['medium','Medium'],['fast','Fast']].map(([v, l])=> `<option value="${v}">${l}</option>`).join('');
    dsSel.value = dialogueSpeed();
    dsSel.addEventListener('change', ()=>{ setDialogueSpeed(dsSel.value); document.querySelectorAll('select[id^="dialogueSpeedSelect"]').forEach(x=>{ x.value = dialogueSpeed(); }); showToast((TX('toast.npc-dialogue') + ' ') + dsSel.options[dsSel.selectedIndex].text); });
  }
  const ssSel = document.getElementById('storyScenesSelect'+idSuffix);
  if(ssSel){
    const ssName = {full: TX('ui.story1stage-full'), short: TX('ui.story1stage-short'), off: TX('ui.story1stage-off')};
    ssSel.innerHTML = STORY_SCENES_MODES.map(v=> `<option value="${v}">${escapeHtml(ssName[v])}</option>`).join('');
    ssSel.value = storyScenesMode();
    ssSel.addEventListener('change', ()=>{ setStoryScenesMode(ssSel.value); document.querySelectorAll('select[id^="storyScenesSelect"]').forEach(x=>{ x.value = storyScenesMode(); }); showToast(TX('toast.story1stage-set', {v: ssSel.options[ssSel.selectedIndex].text})); });
  }
  const emSel = document.getElementById('emojiStyleSelect'+idSuffix);
  if(emSel){
    emSel.innerHTML = EmojiStyle.sets().concat('system').map(v=> `<option value="${v}">${EMOJI_SET_NAMES[v] || v}</option>`).join('');
    emSel.value = EmojiStyle.get(); EmojiStyle.refreshCredits();
    emSel.addEventListener('change', ()=>{ EmojiStyle.set(emSel.value).then(ok=>{ if(emSel.value !== 'system' && !ok){ try{ localStorage.setItem(EMOJI_STYLE_KEY, 'system'); }catch(e){} emSel.value = 'system'; } document.querySelectorAll('select[id^="emojiStyleSelect"]').forEach(x=>{ x.value = EmojiStyle.get(); }); }); });
  }
  wireLanguageSelects();
  { const ls = document.getElementById('layoutSelect'+idSuffix); if(ls){ ls.innerHTML = [['A', 'ui.nav3-layout-a'], ['B', 'ui.nav3-layout-b'], ['C', 'ui.nav3-layout-c']].map(([v, k])=> `<option value="${v}">${escapeHtml(TX(k))}</option>`).join(''); ls.value = nav3Layout(); ls.addEventListener('change', ()=> nav3SetLayout(ls.value)); } }
  { const ms = document.getElementById('menuSelect'+idSuffix); if(ms){ ms.innerHTML = [['village', _t('Village')], ['list', TX('ui.vl-menu-list')]].map(([v, t])=> `<option value="${v}">${escapeHtml(t)}</option>`).join(''); ms.value = villageMenuValue(); ms.addEventListener('change', ()=> villageMenuSet(ms.value)); } }
  const atmo = document.getElementById('atmosphereSelect'+idSuffix);
  if(atmo){
    atmo.innerHTML = ATMOSPHERES.map(x=> `<option value="${x.id}">${x.label}</option>`).join('');
    atmo.value = loadAtmosphere();
    atmo.addEventListener('change', ()=> setAtmosphere(atmo.value));
  }
  const open = ()=>{
    panel.hidden = false; SETTINGS_OPEN.add(idSuffix); settingsFlagSync();
    if(!idSuffix) renderSettingsLinks();
    if(atmo) atmo.value = loadAtmosphere();
    if(emSel){ emSel.value = EmojiStyle.get(); EmojiStyle.refreshCredits(); }
    btn.classList.add('is-open');
    btn.setAttribute('aria-expanded','true');
  };
  const close = ()=>{
    panel.hidden = true; SETTINGS_OPEN.delete(idSuffix); settingsFlagSync();
    btn.classList.remove('is-open');
    btn.setAttribute('aria-expanded','false');
  };
  btn.addEventListener('click', (e)=>{
    e.stopPropagation();
    if(panel.hidden) open(); else close();
  });
  panel.addEventListener('click', e=>{ if(e.target && e.target.closest && e.target.closest('.settings-close')) closeAnyOpenSettingsPanel(); e.stopPropagation(); });
  if(SETTINGS_OPEN.has(idSuffix)) open();
}
function flagFirstFieldFlash(side){
  const rowEl = document.getElementById(side==='A' ? 'rowMine' : 'rowEnemy');
  if(!rowEl) return;
  rowEl.classList.remove('goes-first-flash'); void rowEl.offsetWidth;
  rowEl.classList.add('goes-first-flash');
  setTimeout(()=> rowEl.classList.remove('goes-first-flash'), 1100);
  const rect = rowEl.getBoundingClientRect();
  if(rect.width<=0 || rect.height<=0) return;
  const LEAVES = ['🍁','🍂','🍃'];
  const layer = (window.autumnWeather && window.autumnWeather.layerFront) || document.body;
  const count = 6 + Math.floor(Math.random()*3);
  for(let i=0;i<count;i++){
    const leaf = document.createElement('span');
    leaf.className = 'field-first-leaf';
    leaf.textContent = LEAVES[Math.floor(Math.random()*LEAVES.length)];
    leaf.style.left = (rect.left + Math.random()*rect.width) + 'px';
    leaf.style.top = (rect.top + rect.height*0.3 + Math.random()*rect.height*0.4) + 'px';
    leaf.style.fontSize = (16 + Math.random()*10) + 'px';
    leaf.style.setProperty('--pop-x', (Math.random()*80-40).toFixed(0)+'px');
    leaf.style.setProperty('--pop-rot', (Math.random()*300-150).toFixed(0)+'deg');
    leaf.style.animationDelay = (Math.random()*0.15) + 's';
    layer.appendChild(leaf);
    setTimeout(()=> leaf.remove(), 1400);
  }
}
function castleFoeMoment(what){
  const m = matchState; if(!m || m.autoplay || m.mode === 'liveRanked') return; const t = castleTemper(m), p = Math.random();
  if(what === 'start'){ if(!m._m1Hi){ m._m1Hi = true; if(p < (t === 'proud' ? .6 : .3)) castleFoeSay(m, t === 'proud' ? 'think' : 'hello', 2600); } }
  else if(what === 'theirs'){ if(p < .35) castleFoeSay(m, t === 'proud' ? 'think' : t === 'warm' ? 'wow' : 'oops', 900); }
  else if(p < .2 && (t === 'proud' || t === 'sly')) castleFoeSay(m, 'laugh', 900); }
function duelStart(D, id, me, foe, lent){
  D.state = 'go'; D.foe = String(foe.name || '').slice(0, 24) || TX('ui.multi1-guest'); D.lent = lent; D.who = Object.prototype.hasOwnProperty.call(CASTLE_CAST, foe.who) ? foe.who : 'courier'; duelRender(); try{ SoundKit.unlockChime ? SoundKit.unlockChime() : SoundKit.buffUp(); }catch(e){}
  setTimeout(()=>{ if(DUEL !== D) return; clearInterval(D.timer); const net = D.net; if(!D.host) try{ net.close(); }catch(e){}
    DUEL = null; document.querySelectorAll('.m1-duel').forEach(x=> x.remove());
    if(matchState) endMatch({keepResume: true}); const sp = document.getElementById('splashScreen'); if(sp && !sp.hidden){ sp.hidden = true; duelStart.splash = true; }
    try{ document.querySelectorAll('#factionScreen, .faction-screen').forEach(x=>{ x.hidden = true; }); }catch(e){}
    if(D.host){ STANDS.clear(); duelOld = {net, D}; net.onMessage(msg=>{ if(DUEL !== D && duelOld && duelOld.net === net) standsHost(D, net, msg); }); }
    standardMatchActive = true; _stdDefsCache = null; duelStart.on = true;
    startLiveRankedMatch({standard: true, friendly: true, battleMode: Registry.defaultBattleMode(), matchId: id, role: D.host ? 'host' : 'peer', mySeat: D.host ? 1 : 2, oppId: null, oppRating: 1500, oppName: D.foe,
      myDeck: me.deck, myCharacter: me.character, oppDeck: foe.deck || {}, oppCharacter: foe.character, oppLeader: foe.leader || null, twist: D.twist, duel: {code: D.code, host: D.host, from: D.foe, who: D.who, last: D.host ? {name: D.foe, me: {deck: me.deck, leader: me.leader || null}, foe: {deck: foe.deck, leader: foe.leader || null}} : null}}); if(!matchState) return; duelWatch(matchState); switchTab('play');
    if(lent) showToast(TX('ui.multi1-lent'), 'ok');
  }, 1100);
}
function hideFirst(f){ const busy = ()=> /[?&]hide=/.test(location.search) || !!document.querySelector('.hd'); if(!busy()) return f();
  const t = setInterval(()=>{ if(matchState) return clearInterval(t)  ; if(!busy()){ clearInterval(t); f(); } }, 300); }
function vlKit(){ return vlKit.k || (vlKit.k =  {"files":{"day":"art/village/day.webp?v=24b4f423","night":"art/village/night.webp?v=a2738c01","ground-wide":"art/village/ground-wide.webp?v=ac025b05","ground-wide-night":"art/village/ground-wide-night.webp?v=590d7b3e","ground-tall":"art/village/ground-tall.webp?v=2ef47f02","ground-tall-night":"art/village/ground-tall-night.webp?v=e2b0e5f6"},"sheet":[340,372],"pieces":{"arena-1":[49,45,24,44,50,296,"arena"],"arena-2":[64,66,32,65,190,103,"arena"],"boat-sail":[51,56,25,55,104,237,"boat"],"bunting":[48,50,24,49,0,296,"bunting"],"camp-1":[58,51,29,50,276,237,"camp"],"camp-2":[66,67,33,66,0,103,"camp"],"campfire-1":[26,25,13,24,185,296,"campfire"],"campfire-2":[26,28,13,27,101,296,"campfire"],"flowers-a":[28,25,14,24,213,296,"flowers"],"flowers-b":[28,26,14,25,129,296,"flowers"],"forge":[55,53,27,52,219,237,"forge"],"gate":[55,68,27,67,141,0,"gate"],"gull":[168,24,0,0,0,348,"bird"],"lamp-lit":[27,60,13,59,165,172,"lamp"],"library-1":[41,57,20,56,0,237,"library"],"library-2":[50,67,25,66,68,103,"library"],"lighthouse-tall":[33,93,16,92,106,0,"lighthouse"],"market-1":[60,61,30,60,47,172,"market"],"market-2":[70,65,35,64,256,103,"market"],"nest-tree":[68,67,34,66,120,103,"nest-tree"],"notice-1":[54,61,27,60,109,172,"notice"],"notice-2":[68,68,34,67,198,0,"notice"],"plot":[60,54,30,53,157,237,"plot"],"plot-b":[62,58,31,57,239,172,"plot"],"port":[104,101,52,100,0,0,"port"],"signpost":[43,59,21,58,194,172,"signpost"],"statue":[24,26,12,25,159,296,"plinth"],"tavern-1":[59,57,29,56,43,237,"tavern"],"tavern-2":[65,68,32,67,268,0,"tavern"],"windmill":[45,63,22,62,0,172,"windmill"]},"spans":{"arena-1":[15,34,14,35,14,35,14,35,14,35,13,35,13,36,11,38,1,48,0,49,0,49,0,49,0,49,0,49,0,49,0,49,0,49,0,49,0,49,0,49,0,49,0,49,0,49,0,49,0,49,0,49,0,49,0,49,0,49,0,49,0,49,0,49,0,49,1,49,1,48,2,47,2,47,3,46,4,45,5,44,6,43,7,41,9,39,12,37,17,35],"arena-2":[6,58,6,58,6,58,6,58,5,59,3,61,3,61,4,60,4,60,4,60,4,60,4,60,4,60,4,60,4,60,4,60,4,60,5,59,6,58,6,58,6,58,6,61,2,62,2,62,1,63,1,63,0,64,0,64,0,64,0,64,0,64,0,64,0,64,0,64,0,64,0,64,0,64,0,64,0,64,0,64,0,64,0,64,0,64,0,64,0,64,0,64,0,64,0,64,0,64,1,63,1,63,2,62,2,62,3,61,4,60,4,60,5,60,7,61,8,61,10,60,9,59,9,54,11,55,13,55,20,54,20,23],"boat-sail":[29,30,9,31,9,31,10,31,11,31,11,31,11,32,11,32,11,32,11,33,11,33,11,34,10,34,10,35,10,35,10,35,9,36,9,36,9,37,8,37,8,37,7,38,6,38,4,39,4,39,5,40,7,40,7,41,5,41,3,42,2,42,0,43,0,43,0,44,0,44,0,45,1,45,1,46,1,47,2,48,2,48,3,49,4,50,5,50,6,51,8,51,10,51,12,51,14,51,15,50,17,50,19,49,21,48,24,47,27,46,32,45],"bunting":[4,7,3,8,3,8,3,8,3,8,2,9,2,9,3,9,3,10,3,11,3,12,3,44,3,45,3,45,3,45,3,45,3,46,3,46,3,45,3,45,3,45,3,45,3,45,3,45,3,45,3,45,3,45,3,45,3,45,3,45,2,45,1,45,1,45,0,45,0,45,0,45,2,45,4,45,40,45,40,45,40,45,39,46,38,47,38,47,38,48,37,48,37,48,38,47,39,45,41,44],"camp-1":[39,40,38,41,36,41,34,42,32,42,30,43,28,43,26,44,24,44,22,45,20,45,18,46,16,46,14,47,13,49,13,51,12,54,12,56,11,57,10,57,10,57,9,57,8,57,8,57,7,57,6,57,5,57,0,57,0,57,0,57,1,57,5,57,7,57,9,57,11,57,14,56,15,57,17,58,19,58,21,58,10,58,9,57,8,56,8,51,6,50,5,48,6,16,5,15,6,16,6,15,9,11],"camp-2":[35,37,35,38,35,38,35,38,34,39,32,41,29,43,28,45,27,46,23,50,21,52,19,54,18,55,17,56,16,57,15,58,15,58,14,59,13,60,13,59,13,60,12,60,12,60,12,60,13,60,12,61,12,61,11,62,11,62,10,63,10,63,9,64,8,64,7,65,7,66,8,66,4,66,2,61,1,61,1,60,1,60,1,59,1,58,0,58,0,59,1,61,5,62,5,63,6,63,8,64,11,64,13,64,8,65,6,66,5,65,4,61,4,60,3,59,3,54,3,53,4,50,5,38,6,38,8,38,11,38,30,36,32,34],"campfire-1":[12,13,13,14,9,15,8,18,8,18,11,19,9,19,8,18,6,22,4,23,3,24,2,25,2,25,1,25,0,26,0,26,1,26,1,26,2,25,2,24,3,24,3,23,4,22,6,18,11,16],"campfire-2":[14,15,13,14,0,0,10,14,9,14,12,18,12,15,9,17,9,18,8,19,6,21,4,22,3,23,2,24,1,25,1,25,0,26,0,26,0,26,0,26,1,26,2,25,2,24,3,24,4,23,6,21,9,18,10,16],"flowers-a":[13,16,11,17,7,18,7,19,7,22,5,23,4,24,3,25,2,26,1,27,0,28,0,28,0,28,0,28,0,28,0,28,1,27,3,25,5,23,6,22,8,20,9,19,10,18,12,16,13,15],"flowers-b":[17,20,15,21,12,24,11,25,10,26,9,26,5,27,5,26,5,27,4,27,3,28,2,28,1,28,0,28,0,28,0,27,0,26,0,25,1,23,2,22,4,21,5,19,6,18,9,17,10,15,11,14],"forge":[36,39,34,42,32,44,32,44,30,44,27,44,26,44,25,44,22,44,20,44,19,44,16,45,13,45,11,46,10,46,9,47,8,48,7,49,7,50,5,50,5,51,3,51,2,51,1,50,1,50,0,50,0,50,1,50,1,50,1,50,1,50,1,50,1,50,1,53,1,54,1,55,1,55,1,55,1,55,1,54,1,54,1,53,1,50,2,50,4,50,6,48,10,46,12,44,13,42,15,40,16,37,19,36,20,34],"gate":[21,31,19,35,17,37,15,39,14,40,13,42,12,43,11,44,10,45,9,45,8,46,8,47,8,48,7,49,7,49,6,50,6,50,6,51,6,51,6,51,5,52,5,52,5,53,5,53,5,53,5,53,5,53,2,53,1,53,1,53,2,54,3,54,3,54,3,54,2,54,1,54,0,54,1,55,1,55,1,55,1,54,1,54,2,54,5,54,5,54,5,54,4,54,4,54,4,54,4,54,4,54,4,55,4,55,4,54,5,54,7,54,11,54,25,55,28,55,31,55,34,55,37,55,38,55,38,55,39,54,40,52,44,50,46,48],"gull":[6,103,5,116,5,117,5,117,5,116,5,115,5,114,5,113,6,113,6,113,7,155,6,156,5,157,5,158,5,159,6,162,85,164,86,164,86,162,86,159,87,158,131,158,130,159,0,0],"lamp-lit":[2,6,1,7,1,7,1,7,1,7,1,7,1,7,0,9,0,11,1,13,1,15,1,23,1,24,1,25,1,25,1,25,1,24,1,24,1,23,1,23,1,23,1,24,1,26,1,27,1,27,1,26,1,26,1,26,1,26,1,26,1,26,1,27,1,27,1,27,1,25,1,23,1,21,1,7,1,7,1,7,1,7,1,7,1,7,1,7,1,7,1,7,1,7,1,7,1,7,1,7,1,7,1,7,1,7,1,7,1,7,1,7,1,7,1,7,1,7,2,6],"library-1":[5,23,3,24,2,25,1,26,1,27,1,28,2,29,2,30,2,31,2,32,2,33,2,34,2,35,2,36,2,37,2,38,2,39,2,40,2,41,2,41,2,41,2,41,2,41,2,40,2,39,1,39,1,39,0,39,1,39,0,39,0,39,0,39,0,39,0,39,0,39,0,39,0,39,0,40,0,40,0,40,1,40,3,40,4,39,5,39,6,38,7,37,9,33,11,32,12,31,10,28,9,28,8,28,8,28,9,27,12,25,14,24,22,23],"library-2":[25,27,24,28,23,29,21,31,19,33,17,35,15,37,14,38,13,39,12,40,12,40,11,41,11,41,10,42,9,43,9,43,9,43,9,43,9,43,7,45,5,47,3,49,3,49,3,49,4,48,4,48,4,48,4,48,4,48,4,48,4,48,4,48,4,48,4,48,3,49,3,49,3,49,4,48,4,48,4,48,4,50,4,50,4,50,4,49,4,49,4,49,4,49,4,49,4,49,4,49,4,49,4,49,4,49,5,49,5,49,4,49,3,49,2,49,1,49,0,48,0,38,0,38,2,38,4,38,6,37,8,14,10,12],"lighthouse-tall":[14,17,13,18,11,19,10,21,9,22,9,22,8,23,8,23,8,23,9,22,9,22,9,22,8,23,7,24,6,25,6,25,6,25,6,25,6,25,6,25,7,24,7,24,7,24,7,24,7,24,7,24,7,24,7,24,6,24,6,24,6,24,6,24,6,24,6,25,6,25,6,25,6,25,6,25,6,26,6,26,6,26,6,26,6,26,6,26,5,26,5,26,5,26,5,26,5,26,4,26,4,26,4,26,4,26,4,26,4,27,4,27,4,27,4,27,4,27,4,27,4,28,4,28,4,28,4,28,4,28,3,28,3,28,3,28,3,28,3,28,2,28,2,28,2,28,2,28,2,28,2,29,2,29,2,29,1,30,1,31,1,31,1,31,0,31,0,32,0,32,1,32,2,33,3,33,5,32,6,30,8,28,13,26,13,18],"market-1":[24,25,23,27,22,30,21,32,20,34,19,37,18,40,17,43,16,46,15,49,13,52,11,55,9,59,7,60,4,60,1,60,0,60,0,60,0,60,0,60,0,60,0,60,0,60,0,60,0,60,0,60,0,60,0,60,0,60,0,60,0,60,0,60,0,60,0,60,0,60,0,60,0,60,0,60,0,60,0,60,0,60,0,60,0,60,0,60,0,60,0,60,0,60,0,60,0,60,1,59,5,56,6,55,8,53,10,51,31,49,31,47,31,45,31,44,31,43,32,41,34,39],"market-2":[44,46,41,47,39,47,37,47,35,48,33,48,31,49,29,50,27,50,25,51,23,51,21,52,19,52,17,54,15,56,13,58,11,59,10,60,10,61,8,62,8,63,7,64,6,65,4,66,3,67,3,65,5,65,5,65,5,65,5,65,5,65,5,65,5,65,5,65,5,65,5,65,5,65,5,65,5,66,4,67,3,69,2,70,0,70,0,69,1,69,1,69,1,69,1,69,1,69,1,69,1,69,1,69,1,69,1,69,1,69,1,69,1,69,2,67,5,65,6,63,8,62,10,59,12,55,16,26,17,21],"nest-tree":[32,38,28,40,25,41,24,46,20,52,18,54,17,55,16,56,13,57,11,58,10,57,9,58,9,59,9,61,8,62,6,62,5,62,5,63,4,64,4,64,3,65,2,65,2,65,2,66,3,66,3,65,2,64,1,65,0,66,0,66,0,67,0,68,0,68,1,68,1,68,2,68,4,67,3,66,3,64,2,64,2,65,2,65,4,65,4,64,8,64,22,47,24,45,26,44,27,44,27,43,27,43,27,43,27,43,27,44,26,44,26,44,25,45,24,46,23,48,22,49,21,50,20,50,20,51,29,45,28,46,27,47,27,31],"notice-1":[43,45,40,46,37,47,33,47,30,47,27,48,24,48,21,49,17,49,14,50,10,50,7,51,6,51,6,52,5,53,5,54,4,54,3,53,2,51,2,49,1,49,0,49,1,49,2,49,6,49,6,49,6,49,6,49,6,49,6,49,6,49,6,49,6,49,6,49,6,49,6,49,6,49,6,49,6,49,6,49,6,49,6,49,6,49,6,49,6,49,6,49,6,49,6,49,6,49,6,49,6,48,6,15,6,15,6,15,6,15,6,15,6,15,6,15,7,15,8,15,10,14],"notice-2":[26,57,25,58,25,58,25,58,24,58,24,59,23,59,22,60,18,60,10,61,9,61,9,62,9,62,8,63,7,64,6,64,6,65,5,65,4,66,3,66,2,67,1,68,0,67,1,65,3,64,4,65,3,66,2,67,1,66,2,66,2,66,2,66,2,66,2,65,3,56,12,56,12,56,12,56,12,56,12,56,12,56,12,56,12,56,12,56,12,56,12,56,12,56,12,57,12,58,12,59,12,60,12,60,12,60,12,61,10,61,8,61,8,61,7,59,7,55,7,47,6,44,6,40,6,35,7,31,9,27,11,25,13,23,15,19],"plot":[28,30,27,31,27,31,27,31,27,31,27,32,26,33,25,34,24,35,23,36,22,37,21,38,20,39,19,42,18,43,16,45,15,57,2,58,1,58,1,58,1,58,1,58,1,58,1,58,1,58,1,58,1,58,1,58,1,58,1,59,1,60,1,60,1,59,0,60,0,60,1,59,2,58,3,58,5,57,7,57,8,57,8,57,5,57,4,58,3,58,3,57,4,58,6,59,7,60,9,59,11,57,13,58,14,59,29,44],"plot-b":[28,30,27,31,27,31,27,31,27,31,26,32,26,33,27,34,27,35,25,36,24,37,23,38,22,40,21,58,20,59,19,59,4,59,3,59,3,59,3,60,3,60,2,61,2,61,2,61,1,60,1,59,1,59,2,59,3,59,3,59,3,59,3,59,3,59,3,59,3,60,2,61,1,62,0,62,1,61,2,60,4,58,5,56,7,55,9,54,10,52,12,50,13,49,15,47,16,46,18,44,20,43,21,41,23,39,24,38,25,37,26,36,28,34,29,33],"port":[82,86,81,87,79,87,77,87,75,88,73,88,72,89,70,90,68,90,66,91,64,91,62,92,61,93,60,93,59,94,58,95,57,95,56,96,55,96,54,95,53,94,53,94,55,94,55,94,55,94,55,94,55,94,55,103,55,104,55,104,55,104,55,104,55,104,55,104,48,104,20,104,19,104,18,104,16,104,8,104,7,104,7,104,7,104,7,104,7,104,7,104,7,104,7,104,7,104,7,104,7,104,7,104,7,104,7,104,7,104,7,104,7,103,7,91,7,91,1,91,0,91,0,91,0,91,0,91,0,90,0,78,0,78,0,78,0,78,0,78,0,77,0,68,0,68,0,68,0,68,0,68,0,67,0,55,0,55,0,55,0,55,0,55,0,55,0,54,0,46,0,46,0,46,0,46,0,45,1,38,19,38,19,38,19,38,19,38,19,37,19,31,19,31,19,30,19,24,19,24,20,23],"signpost":[18,26,17,27,16,28,16,28,16,28,16,28,16,28,16,39,8,40,7,40,6,40,5,40,4,40,3,40,2,40,1,41,0,41,0,41,1,41,2,41,3,31,4,28,6,28,8,28,9,28,6,28,5,28,5,28,5,28,5,28,6,36,5,37,4,38,4,39,4,40,5,40,7,41,11,42,15,43,16,43,16,42,16,40,16,39,16,37,16,35,16,28,16,28,16,28,16,28,16,28,16,28,16,28,16,28,16,28,16,28,16,28,16,28,17,27,20,24],"statue":[7,17,5,19,2,22,1,23,1,23,1,23,1,23,1,23,1,23,1,23,1,23,1,23,1,24,0,23,1,23,1,23,0,24,0,24,0,24,0,24,0,24,0,24,0,24,2,22,4,21,6,21],"tavern-1":[41,45,39,46,37,47,35,48,33,48,31,49,29,49,27,50,25,50,23,51,20,51,18,52,16,53,15,53,14,54,13,54,12,55,12,55,11,56,10,56,9,57,8,57,7,58,6,59,5,59,5,59,5,58,7,56,0,56,0,56,2,56,2,56,1,56,1,56,1,56,1,56,1,56,1,56,2,56,8,56,8,56,8,56,8,57,8,57,8,58,8,58,9,58,11,58,12,57,11,56,10,55,10,41,11,39,13,37,15,35,17,33,29,31],"tavern-2":[42,43,41,46,39,47,37,47,35,47,33,48,12,49,10,49,9,50,9,50,9,51,10,51,10,52,10,52,9,52,9,53,9,55,9,56,9,57,8,58,7,59,6,60,5,61,4,62,3,63,2,64,1,64,0,65,0,65,3,63,3,63,3,63,3,63,3,63,3,63,3,63,3,63,3,63,3,63,3,63,3,63,3,63,4,62,4,62,4,62,4,62,4,62,4,62,4,62,4,62,4,62,4,62,4,62,4,64,4,65,4,63,5,61,7,59,9,57,12,55,14,53,16,51,17,49,20,47,21,42,28,40,29,37,31,34],"windmill":[39,41,17,42,16,43,15,44,14,45,13,44,12,43,11,43,10,42,9,41,8,41,7,40,6,39,5,38,4,37,4,37,4,36,4,35,5,35,5,34,5,33,5,30,5,30,5,30,4,31,4,33,4,35,4,36,4,37,3,39,3,40,3,42,3,43,3,45,3,45,2,44,2,43,2,43,2,42,1,41,1,34,1,34,1,34,1,34,1,34,1,34,1,34,1,34,1,34,1,34,1,34,0,35,0,35,0,35,0,35,0,35,0,35,1,34,2,33,3,32,4,32,7,29,10,26]},"lay":{"wide":{"focus":278,"fight":226,"need":[372,222],"places":[["library",206,93],["road",387,98],["gate",437,120],["notice",298,168],["camp",216,178],["tavern",366,188],["arena",432,208],["market",282,244]],"paths":{"notice":[[250,84],[262,118],[262,150],[298,172]],"camp":[[250,84],[262,118],[260,150],[246,176],[216,184]],"tavern":[[298,172],[336,180],[366,192]],"arena":[[298,172],[336,180],[366,192],[400,206],[432,210]],"market":[[262,118],[262,160],[272,206],[282,246]],"gate":[[414,132],[440,122]]},"map 0":[["campfire-1",344,108,12]],"map 5":[["nest-tree",182,249]],"map 11":[["forge",262,62]],"map 12":[["lamp-lit",160,146,21],["lamp-lit",257,150],["lamp-lit",306,88,21],["flowers-a",238,98]],"map 16":[["port",104,108],["boat-sail",115,236]],"map 21":[["windmill",157,163],["bunting",308,88]],"map 31":[["lighthouse-tall",110,166],["statue",348,112]],"size":[512,288]},"tall":{"focus":222,"fight":473,"need":[258,466],"places":[["library",192,150],["gate",262,128],["road",322,218],["notice",238,251],["camp",158,322],["tavern",250,351],["market",160,422],["arena",244,449]],"paths":{"notice":[[288,236],[262,258],[238,258]],"camp":[[290,236],[262,258],[238,262],[206,300],[160,326]],"tavern":[[304,344],[276,356],[250,354]],"market":[[190,412],[174,420],[160,424]],"arena":[[286,440],[262,452],[244,452]]},"map 0":[["campfire-1",332,296,12]],"map 12":[["lamp-lit",193,246],["lamp-lit",322,330,31],["flowers-a",203,441],["flowers-b",208,352]],"map 16":[["boat-sail",120,257]],"map 21":[["windmill",190,84],["bunting",262,190]],"map 31":[["lighthouse-tall",116,194],["statue",334,300]],"size":[384,688]}}} ); }
function vlPerches(el){
  const {items, win} = el.vl, kit = vlKit(), W = el.querySelector('.vl-world').getBoundingClientRect(), K = el.vl.K, signs = [...el.querySelectorAll('.vl-sg')].map(e=> e.getBoundingClientRect()).filter(r=> r.width).map(r=> [(r.left - W.left) / K, (r.top - W.top) / K, (r.right - W.left) / K, (r.bottom - W.top) / K]);
  return items.filter(([n])=> !/^(plot|flowers|bunting|campfire|boat|windmill|statue)/.test(n)).map(([n, x, y])=>{ const p = kit.pieces[n], s = kit.spans[n]; return [Math.round(x - p[2] + (s[0] + s[1]) / 2), y - p[3] + 1, y, n]; })
    .filter(([x, y, z])=> x > win[0] + 20 && x < win[2] - 20 && y > win[1] + 50 && y < win[4] - 10 && !signs.some(b=> x + 11 > b[0] && x - 11 < b[2] && y > b[1] && y - 17 < b[3]) && !items.some(([m, a, b])=> b > z && vlCover(kit, [x - 5, y - 12, x + 5, y], m, a, b) > 6));
}