
function migrateLayoutPositions(mapId, pos){
  if(!pos || typeof pos !== 'object') return pos;
  const out = {}; Object.keys(pos).forEach(k=>{ let v = pos[k]; if(v && typeof v === 'object' && typeof v.after === 'string'){ const a = migrateNodeKey(mapId, v.after); if(a !== v.after) v = Object.assign({}, v, {after: a}); } out[migrateNodeKey(mapId, k)] = v; });
  return out;
}
function transformWhenText(tf){ const w = transformCondsOf(tf).map(k=> transformCondName(k, tf)); return w.join(tf && tf.mode === 'or' ? ' or ' : ' & ') || '?'; }
function triggerName(t){ const d = TRIGGER_DEFS.find(x=> x.key === (t && t.on)); if(!d) return '';
  if(t.on === 'onCharge') return `${d.label} ${Math.max(1, Math.floor(Number(t.n) || 1))}`;
  if(t.on === 'perTurn' && t.every > 1) return TX('ui.trg-every-n', {n: t.every});
  if(t.on === 'onBramble' && t.whose === 'own') return TX('ui.trg-bramble-own');
  if(t.on === 'onLow' && t.at && Number(t.at) !== 50) return TX('ui.trg-low-at', {n: t.at});
  if(t.on === 'onAfflict' && t.status) return TX('ui.trg-afflict-of', {status: trigStatusName(t.status)});
  return t.filterArchetype ? `${d.label} (${t.filterArchetype} only)` : d.label; }
function whoOfAction(t){ return t.who || ({buff:'self', shield:'self', grantFastForward:'self', exile:'self', harden:'ally', embolden:'ally', grant:'ally'})[t.do] || 'enemy'; }
function thrGrantApp(k, e){ const g = e && e[k + 'Grant']; return g && typeof g === 'object' && Object.keys(g).length ? g : {attack: 2, health: 2}; }
function eqHardyOf(d){ const e = (d && d.equip) || {}, v = e.hardy != null ? e.hardy : e.lives; return v != null && Number(v) > 0 ? Math.max(1, Math.min(9, Math.round(Number(v)))) : 1; }
function maxCopiesForRarity(rarity){ const k = rarity||'common'; if(RARITY_MAX_COPIES[k] != null) return RARITY_MAX_COPIES[k]; const d = typeof RARITY_DEFS !== 'undefined' && RARITY_DEFS.find(x=> x.key === k); return (d && d.as && RARITY_MAX_COPIES[d.as]) || RARITY_MAX_COPIES.common; }
function rarityRevealedForPlayer(r, reach){
  const k = ROAD_RARITY_STEPS[roadRarityStep(r)], at = RARITY_INTRO[k] || 0;
  if(reach == null){ try{ reach = trackMapReached(); }catch(e){ reach = 0; } }
  const side = Object.keys(SIDE_RARITY_INTRO).find(id=> SIDE_RARITY_INTRO[id] === k);
  if(roadNever(r)) return false;
  if(side){ if(reach >= (ROAD_MAIN_FROM[k] || ROAD_EPIC_HEROIC_FROM)) return true; try{ return typeof conquestMapCleared === 'function' && conquestMapCleared(side); }catch(e){ return false; } }
  return reach >= at;
}
function archetypesOf(d){
  if(Array.isArray(d.archetypes) && d.archetypes.length) return d.archetypes;
  if(d.archetype) return [d.archetype];
  return ['Misc'];
}
function cardBackClass(d, who){ let p3 = ''; try{ p3 = p3BackCls(who === 'rival' ? p3Rival() : who === 1 || who === 2 ? p3LookOf(who) : COS.myLook()); }catch(e){} return 'bw-back bk-' + (CARD_BACKINGS[d] ? d : cardBackingKind(d)) + p3; }
function cardFrameClasses(d, opts){ const kind = cardFrameKind(d, opts), ar = cardFrameArch(d, kind);
  return 'fr-' + kind + (kind === 'unit' && d && d.cardType === 'equipment' ? ' fr-equip' : '') + (ar ? ' ar-' + ar : ''); }
function pounceMode(v){ v = Array.isArray(v) ? (v[0] === 'n' ? v[1] : v[0]) : v; return v === 'attack' || v === 'health' ? v : null; }
function skillMetNow(){ try{ const q = seenCardIds().size + ':' + coachSeen.size + ':' + Object.keys(myCardCopies || {}).length + ':' + Object.keys(liveCards || {}).length, now = Date.now();
  if(skillMetMemo && skillMetMemo.q === q && (skillMetMemo.sync || now - skillMetMemo.at < 400 || (now - skillMetMemo.at < 20000 && document.documentElement.classList.contains('po2-open')))) return skillMetMemo.set;   const set = skillBookSeen(), memo = skillMetMemo = {q, at: now, set, sync: true}; queueMicrotask(()=>{ memo.sync = false; }); return set; }catch(e){ return null; } }
function bt3Unpremiered(d){ const m = typeof matchState !== 'undefined' ? matchState : null;
  if(!d._foe || !m || !m.conquestNode || (typeof adminModeEnabled !== 'undefined' && adminModeEnabled)) return [];
  const n = mapNumberOf(m.conquestNode.mapId); return n == null ? [] : Object.keys(d.effects).filter(k=> skillValOn(d.effects[k]) && premiereMapOf(k) > n); }
function cardRevealAfter(d){ if(!d) return null; if(d.revealAfter) return d.revealAfter;
  try{ const b = typeof CARD_DEFS_BASELINE !== 'undefined' && CARD_DEFS_BASELINE[d.derivedFrom || d.id]; return (b && b.revealAfter) || null; }catch(e){ return null; } }
function skillOrderRank(k){ k = String(k == null ? '' : k); const b = k.replace(/(Grant|Hp)$/, ''), r = SKILL_ORDER_RANK[k] != null ? SKILL_ORDER_RANK[k] : SKILL_ORDER_RANK[b]; return r != null ? r : 2; }
function currentCardDataHash(){
  if(!IntegrityM) return '';
  const key = JSON.stringify(liveCards) + '|' + Object.keys(liveDeletes).sort().join(',');
  if(_cardHashMemo.key !== key && key === '{}|' && _baselineHash){ _cardHashMemo = {key, hash: _baselineHash}; }
  if(_cardHashMemo.key !== key){ _cardHashMemo = {key, hash: IntegrityM.cardDataHash(effectiveCardDefsForHash())}; }
  return _cardHashMemo.hash;
}
function baselineCardHash(){ if(_baselineHash === null) _baselineHash = IntegrityM ? IntegrityM.cardDataHash(CARD_DEFS_BASELINE) : ''; return _baselineHash; }
function getDraftableIds(includeHidden){
  const defs = getCardDefs();
  return Object.keys(defs).filter(id=>!defs[id].token && !defs[id].test && !defs[id].hero && defs[id].cardType!=='materia' && !defs[id].derivedFrom && (includeHidden || !isCardHiddenForPlayer(defs[id])) && !hofBlocked(defs[id], defs));
}
function ui23SnapCollection(m){ if(!m || m._ui23Seen) return; m._ui23Seen = new Set(seenCardIds()); m._ui23Owned = new Set([...(myUnlockedCardIds || [])].concat(Object.keys(myCardCopies || {}).filter(id=> (myCardCopies[id] || []).length))); }
function isEasterEgg(d){ return !!(d && (d.easterEgg || EASTER_EGG_IDS.includes(d.derivedFrom || d.id) || (d.source && d.source.kind === 'easteregg'))); }
function cardObtainMap(d){
  if(!d || isEasterEgg(d)) return 0;
  const s = cardSourceOf(d);
  if(s.kind === 'map' || s.kind === 'secret'){ const n = s.id ? mapUnlockNumberOf(s.id) : null; return n == null ? 0 : n; }
  if(s.kind === 'clan') return typeof clanFromMap === 'function' ? clanFromMap(s.id) : 0;
  if(s.kind === 'pack' && Number(s.tier) === 99) return OBTAIN_MAP_OF.mystery; if(s.kind === 'pack' && Number(s.tier) === 98) return OBTAIN_MAP_OF.hamper; if(s.kind === 'pack' && Number(s.tier) === 11) return faction2MapOf(d.id); if(s.kind === 'pack' && Number(s.tier) > 11 && Number(s.tier) < 100) return OBTAIN_MAP_OF.pack;
  const pt = basicPackTierOf(d);
  if(pt){ const f = cardFirstMapList(d), at = f ? f.n : null, tierAt = PACK_TIER_FROM_MAP[pt] != null ? PACK_TIER_FROM_MAP[pt] : (at == null ? packMapRange(pt)[0] : null);
    const first = [at, tierAt].filter(v=> v != null); return Math.max(first.length ? Math.min(...first) : OBTAIN_MAP_OF.pack, rarityIntroMap(d.rarity)); }
  if(s.kind === 'pack') return 0;
  return OBTAIN_MAP_OF[s.kind] != null ? OBTAIN_MAP_OF[s.kind] : 0;
}
function u3FitMapStrip(){
  const b = document.body; if(!b) return;
  const phone = !!(window.matchMedia && matchMedia('(max-width:899px)').matches);
  const cl = document.querySelector('#appWrap.tab-play .topbar');
  const off = ()=>{ b.style.removeProperty('--u3-strip-w'); b.classList.remove('u3-strip-below'); };
  if(!phone || !b.classList.contains('conquest-full') || !cl || !cl.getClientRects().length){ off(); return; }
  const r = cl.getBoundingClientRect(); if(!(r.width > 0)){ off(); return; }
  const room = Math.floor(r.left - 6);
  b.classList.toggle('u3-strip-below', room < 110);
  if(room < 110) b.style.removeProperty('--u3-strip-w'); else b.style.setProperty('--u3-strip-w', room + 'px');
}
function hslToRgb(h, s, l){ s /= 100; l /= 100; const k = n=> (n + h/30) % 12, a = s * Math.min(l, 1 - l), f = n=> l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return [255*f(0), 255*f(8), 255*f(4)]; }
function keepNewBaselineFields(id, d){
  const base = id && CARD_DEFS_BASELINE[id]; if(!d || !base) return d;
  const add = BASELINE_ONLY_FIELDS.filter(k=> base[k] != null && d[k] == null); if(!add.length) return d;
  const out = Object.assign({}, d); add.forEach(k=> out[k] = base[k]); return out;
}
function dropOverrideRow(id){ delete ovrOnPage[id]; if(id.startsWith('__cfg:')){ applyCloudCfgRow({id, data: null, deleted: true}); return 'cfg'; } cloudOverrideIds.delete(id); delete liveCards[id]; delete liveDeletes[id]; delete liveTombstones[id]; return 'card'; }
function ovrSince(rows){ rows.forEach(r=>{ if(r && r.updated_at && r.updated_at > cloudOverridesSince) cloudOverridesSince = r.updated_at; }); }
function mapLayoutFileOf(mapId){ return ((MAP_LAYOUTS_BASE || {}).maps || {})[mapId] || null; }
function songbookPlace(){
  const tab = typeof currentTab !== 'undefined' ? currentTab : null, m = typeof matchState !== 'undefined' ? matchState : null;
  if(m && (!m.over || pl2ResultsPhase()) && tab === 'play'){ if(m.mode === 'sandbox' || m.testKit) return null;
    const k = m.conquestNode && typeof baseKind === 'function' ? baseKind(m.conquestNode.kind || '') : '';
    if(m._musicHot || (m.conquestNode && m.conquestNode.kind === 'worldboss') || ['boss','finalboss','raidboss','elite'].includes(k) || ['raidOnline','raidOffline'].includes(m.mode) || m.raidBoss) return 'boss';
    if(!m.over){ let lo = 1; try{ [1, 2].forEach(p=>{ const h = m.players[p].hq; lo = Math.min(lo, h.hp / h.maxHp); }); }catch(e){}
      if(lo < 0.3 || (typeof suddenDeathSky === 'function' && suddenDeathSky(m))){ m._musicHot = true; return 'boss'; } }
    return 'battle'; }
  if(m && !m.over && tab === 'play') return null;
  if(tab === 'play'){ const sub = typeof playSubTab !== 'undefined' ? playSubTab : null; return sub === 'conquest' || sub === 'raid' ? 'road' : 'menu'; }
  return ['deck', 'nest', 'codex', 'shop', 'market', 'stomp', 'trail', 'chest'].includes(tab) ? 'camp' : 'menu';
}
function bwAudioWake(e){ if(e && e.isTrusted && /^(pointerup|touchend|click|keydown)$/.test(e.type)) bwTouched = true;
  try{ if(document.hidden || SoundKit.getMasterVolume() <= 0) return; const c = SoundKit.audioContext();
  if(c && c.state !== 'running' && c.state !== 'closed') c.resume().then(()=> bwLoopWake(false), ()=>{}); }catch(e){}
  try{ if(bwTouched && e && SoundKit.getMasterVolume() > 0) bwTakes(); }catch(x){} }
function syncTextFilterPage(){
  let k = '';
  try{ k = currentTab + ':' + (currentTab === 'codex' ? codexSubTab : currentTab === 'play' ? playSubTab : ''); }catch(e){ return; }
  if(textFilterPage !== null && k !== textFilterPage) resetTextFilters(document, {silent:true});
  if(k !== textFilterPage){ if(neKeepFiltersOnce) neKeepFiltersOnce = false; else resetPageFilters(); }
  textFilterPage = k;
}
function fxLevelShown(){ try{ if(matchState && matchState.finishing) return 'none'; }catch(e){}   const v = fxLevelSetting(); return (fxStyle() === 'minimal' && FX_ORDER.indexOf(v) > 1) ? 'low' : v; }
function skillDefOf(key){ return SKILL_DEFS.find(x=> x.key === key) || PASSIVE_DEFS.find(x=> x.key === key) || null; }
function ui3TintHTML(d){
  const t = ui3TintKeys(d); if(!t.length) return '';
  return `<i class="ui3-tint" aria-hidden="true" data-tint="${t.map(x=> x[0]).join(' ')}" style="${t.map((x, i)=> `--t${i + 1}:${x[1]}`).join(';')}"></i>`;
}
function amendNum(now, own){ return cfNum(now, amendCls(now, own)); }
function shieldRunHTML(now, own, magic){
  if(!(now > 0) && !(own > 0)) return '';
  const c = amendCls(now, own), num = now !== 1;
  const label = magic ? `${TX('ui.skn-magic-armor')} ${now}: ${TX('ui.eng9-magic-armor', {n: now})}` : `${skillDefOf('armor').label} ${now}: ${TX('ui.eng9-armor', {n: now})}`;
  return `<span class="ar-run${magic ? ' ar-magic' : ''}${num ? ' is-num' : ''}" data-n="${now}" title="${escapeAttr(label)}" aria-label="${escapeAttr(label)}" role="img">${shieldSVG(c, num ? false : magic)}${num ? `<b class="ar-n">${now}</b>` : ''}</span>`;
}
function castleArmorNow(side){ const m = matchState, pl = m && m.players && m.players[side === 'A' ? 1 : side === 'B' ? 2 : 0]; if(!pl) return 0; return Math.max(0, (pl.hqArmor||0) - ((pl.eng27Fort||{}).armor||0) + ((eng27FortOf(side)||{}).armor||0)); }
function trigLeadIcon(t){ const on = t && t.on; return on === 'perTurn' ? '🕐' : on === 'onSacrifice' ? '🦷' : on === 'onPitch' ? '🃏' : eng28DeathTrig(t) ? '💀' : on === 'onSpawn' ? '⬆️' : on === 'onPlay' ? '🐾'   : '⚡'; }
function eng21PounceSpent(bopts){ try{ const lv = bopts && bopts.live; if(!lv || lv.uid == null) return false; const lc = currentCardByUidSafe(lv.uid); return !!((lc && lc.pounceSpent) || lv.pounceSpent); }catch(e){ return false; } }
function skillBookSeen(){
  const defs = getCardDefs(), met = new Set();
  const dg = typeof skillDefaultGets === 'object' ? skillDefaultGets : {}, sp = skillBookSeen._sp && skillBookSeen._sp.n === SKILL_DEFS.length ? skillBookSeen._sp : (skillBookSeen._sp = {n: SKILL_DEFS.length, plain: new Set(SKILL_DEFS.filter(p=> !p.get).map(p=> p.key)), plainU: new Set(SKILL_DEFS.filter(p=> p.get && p.get === dg[p.key]).map(p=> p.key)), getters: SKILL_DEFS.filter(p=> p.get && p.get !== dg[p.key])});
  Object.keys(defs).forEach(id=>{ const d = defs[id]; if(!d || d.test || d.token) return; if(!adminModeEnabled && (isCardHiddenForPlayer(d) || !codexRevealedForPlayer(id, d))) return; { const ra = cardRevealAfter(d); if(!adminModeEnabled && ra && !revealAfterMet(ra)) return; }
    const fx = d.effects || {}; Object.keys(fx).forEach(k=>{ if((fx[k] != null && sp.plain.has(k)) || (fx[k] !== undefined && sp.plainU.has(k))) met.add(k); });
    sp.getters.forEach(p=>{ if(met.has(p.key)) return;   try{ if(p.get(fx) !== undefined) met.add(p.key); }catch(e){} }); });
  try{ coachSeen.forEach(k=>{ if(typeof k === 'string' && k.startsWith('skill-')) met.add(k.slice(6)); }); }catch(e){}
  return met;
}
function levelStatsEditorHTML(){ return ensureGroup("admin").then(()=> levelStatsEditorHTML.apply(this, arguments)); }
function closeCardEditor(){ return ensureGroup("admin").then(()=> closeCardEditor.apply(this, arguments)); }
function renderEditor(){ return ensureGroup("admin").then(()=> renderEditor.apply(this, arguments)); }
function mountEditorSide(){ return ensureGroup("admin").then(()=> mountEditorSide.apply(this, arguments)); }
function renderEditorInner(){ return ensureGroup("admin").then(()=> renderEditorInner.apply(this, arguments)); }
function eng39KindOf(){ return ensureGroup("admin").then(()=> eng39KindOf.apply(this, arguments)); }
function eng39KindSelectHTML(){ return ensureGroup("admin").then(()=> eng39KindSelectHTML.apply(this, arguments)); }
function conquestNodeBeaten(progress, mapId, key){ const id = conquestNodeId(mapId, key); return !!(progress && progress.clearedAt && progress.clearedAt[id] && (progress.completed||[]).includes(id)); }
function cloudAuthBusyAdd(d){ cloudAuthBusy = Math.max(0, cloudAuthBusy + d); if(d > 0) cloudAuthBusyAt = Date.now(); cloudPendingChanged(); }
function ui12ScheduleCloudRetry(uid){
  const wait = ui12CloudRetryN < 6 ? 15000 : 60000; ui12CloudRetryN++;
  setTimeout(()=>{ if(cloudUserId === uid && !cloudSyncSettled() && cloudSessionUser && cloudSessionUser.id === uid) applySessionIdentity(cloudSessionUser).then(()=>{ if(cloudSyncSettled()) fix3AfterSignIn(true); }); }, wait);
}
function toastCut(t){ if(!t._out && Date.now() - t._at < 1500) toastQ.unshift(t._q); t.remove(); }
function cloudAnswer(k, uid){ const c = cloudAsked, p = c && c.uid === uid && Date.now() - c.at < 20000 && c[k]; if(!p) return CLOUD_ASK[k](uid); c[k] = null; return p; }
function openNamePrompt(){
  if(document.getElementById('namePromptOverlay')) return;
  const guess = (myProfile && myProfile.name && myProfile.name !== 'Woodland Warrior') ? myProfile.name : (cloudUserLabel && cloudUserLabel !== cloudUserEmail ? cloudUserLabel.split(' ')[0] : '');
  const ov = document.createElement('div'); ov.id = 'namePromptOverlay'; ov.className = 'name-prompt-overlay';
  ov.innerHTML = `<form class="name-prompt" role="dialog" aria-modal="true" aria-labelledby="npTitle" autocomplete="off" novalidate>
    <div class="np-ico" aria-hidden="true">🌰</div>
    <h2 id="npTitle">What should we call you?</h2>
    <p>This is the name other players see on raids, friend lists and the Arena.</p>
    <input id="npInput" type="text" maxlength="24" minlength="${NAME_MIN_LEN}" placeholder="Your warband name" value="${escapeAttr(guess.slice(0,24))}" aria-label="Your name" aria-describedby="npNameMsg" required>
    <p class="name-len-msg" id="npNameMsg" role="alert" aria-live="polite" hidden></p>
    <button type="submit" class="btn primary big">Save my name</button></form>`;
  document.body.appendChild(ov);
  const inp = ov.querySelector('#npInput'); setTimeout(()=>{ inp.focus(); inp.select(); }, 50);
  inp.addEventListener('input', ()=> showNameLenMsg(inp, ov.querySelector('#npNameMsg'), false));
  ov.querySelector('form').addEventListener('submit', async e=>{ e.preventDefault(); const name = inp.value.trim().slice(0,24); if(!nameLongEnough(name)){ showNameLenMsg(inp, ov.querySelector('#npNameMsg'), true); inp.focus(); return; }
    saveMyProfile(Object.assign({}, myProfile||{}, {name})); markNameChosen(); ov.remove();
    let nameErr = null;
    try{ if(sbClient && cloudUserId){ const { error } = await sbClient.from('profiles').update({display_name: name}).eq('id', cloudUserId); nameErr = error || null; } }catch(err){ nameErr = err; }
    try{ renderEntranceAuth(); }catch(err){} showToast(TX('toast.welcome-to-the-grove', {name}), 'ok');
    if(nameErr) showToast(TX('toast.name-saved-here-not-online', {err: netErrText(nameErr)}), 'error'); });
}
function cloudAnonRefusedRecently(){ try{ const t = +localStorage.getItem(CLOUD_ANON_REFUSED_KEY); return t > 0 && Date.now() - t < 864e5 && Date.now() >= t; }catch(e){ return false; } }
function walletRow(cur){ const o = {}; ['gold', 'gems', 'dust', 'metal', 'raid_points', 'blossoms', 'raid_shards'].forEach(k=>{ if(cur[k] != null) o[k] = cur[k]; }); return o; }
async function walletRead(){
  const uid = cloudUserId; if(!sbClient || !isSignedIn() || !cloudSyncSettled()) return;
  try{ await walletIdle(); const { data, error } = await walletAsk(uid);
    if(error || !data || uid !== cloudUserId || cloudCurPushInFlight) return;
    await walletSettle(data, uid); }catch(e){}
}
function walletFresh(){ if(Math.abs(Date.now() - walletSeenAt) < 60000 || !walletRec(cloudUserId) || cloudCurPushInFlight || cloudLooking) return; if(cloudJoined) cloudLook(10000); else { walletSeenAt = Date.now(); walletRead(); } }
async function walletBooked(ask, did){ try{ cloudPushCurrencies(); await walletIdle(); }catch(e){} const r = await ask(); if(did(r)) await walletRead(); return r; }
function sync2BaseHold(rows, whole, uid){
  uid = ((rows || []).find(r=> r && r.profile_id) || {}).profile_id || uid; if(!uid) return;
  const k = SYNC2_BASE_KEY + ':' + uid, b = (!whole && sync2BaseRead(uid)) || {};
  (rows || []).forEach(r=>{ if(!r || !r.card_id || !('copies' in r) || (r.profile_id && r.profile_id !== uid)) return;
    const m = {}; (Array.isArray(r.copies) ? r.copies : []).forEach(e=>{ if(e && typeof e.u === 'string') m[e.u] = e.l | 0; }); b[r.card_id] = m; });
  try{ localStorage.setItem(SYNC2_BASE_KEY + ':synced:' + uid, '1'); localStorage.setItem(k, JSON.stringify(b)); }catch(e){ try{ localStorage.removeItem(k); }catch(e2){} }
}
function deckSyncNetError(error){ return !error || error.name === 'TypeError' || /fetch|network|timeout|offline|Load failed/i.test(String(error.message || error)) || error.status === 0; }
function deckSyncRetrySoon(){ if(deckSyncRetryTimer) return; deckSyncRetryTimer = setTimeout(()=>{ deckSyncRetryTimer = null; if(isSignedIn()) deckSyncPull('retry'); }, DECK_SYNC_RETRY_MS); }
async function cloudSignIn(email, password){
  if(!sbClient) throw new Error('Cloud sync is not available right now.');
  const { data, error } = await sbClient.auth.signInWithPassword({ email, password });
  if(error) throw error;
  cloudIsAnonymous = false;
  await applySessionIdentity(data.user);
  cloudReady = true;
  setCloudPill(true, 'Cloud sync active');
  return data;
}
async function maybeRemindSignIn(){
  if(signInReminderShownThisLoad) return;
  try{ if(sessionStorage.getItem('bw_signin_later')) return; }catch(e){}
  if(!tutorialFullyDone()) return;
  try{ if(cloudInitPromise) await cloudInitPromise; }catch(e){}
  if(isSignedIn() || !sbClient || !BW.signIn || !(isHostedOnline() || BW.packed)) return;
  if(!tutorialFullyDone()) return;
  if(typeof matchState!=='undefined' && matchState) return;
  if(currentTab !== 'home') return;
  const overlay = document.getElementById('authGateOverlay');
  if(!overlay || !overlay.hidden) return;
  signInReminderShownThisLoad = true;
  try{ sessionStorage.setItem('bw_signin_later', '1'); }catch(e){}
  showSignInBanner();
}
function saveRatingLocal(){ try{ localStorage.setItem('bramblewood_arena_rating', String(myRating)); }catch(e){} soonCheckMilestones(); }
function nodeEnergyCost(mapOrId, node){
  if(!node || node.kind==='tutorial') return 0;
  const map = typeof mapOrId === 'string' ? CONQUEST_MAPS.find(m=> m.id===mapOrId) : (mapOrId || CONQUEST_MAPS.find(m=> (m.nodes||[]).includes(node)));
  const main = mainConquestMaps(), parent = map && map.sub ? CONQUEST_MAPS.find(m=> m.id===map.parent) : null;
  const idx = Math.max(0, main.indexOf(parent || map));
  const [first, rest] = mapEnergyBase(idx);
  if(/boss/.test(baseKind(node.kind||''))) return rest * 2;
  const real = map ? map.nodes.filter(n=> n.kind!=='tutorial') : [];
  return real[0] && real[0].key === node.key ? first : rest;
}
function energyShortToast(cost){
  try{ SoundKit.deny && SoundKit.deny(); }catch(e){}
  let t = document.getElementById('energyShortToast');
  if(t) t.remove();
  t = document.createElement('div'); t.id = 'energyShortToast'; t.className = 'energy-short-toast'; t.setAttribute('role', 'status');
  t.innerHTML = `You don’t have enough energy <small>${cost ? `needs ${cost}⚡, you have ${currentEnergy()}⚡` : `you have ${currentEnergy()}⚡`}</small>`;
  document.body.appendChild(t);
  setTimeout(()=>{ t.classList.add('is-out'); setTimeout(()=> t.remove(), 450); }, 2000);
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
function loadCardLevels(){
  try{ const raw = localStorage.getItem('bramblewood_arena_levels'); if(raw) return JSON.parse(raw)||{}; }catch(e){}
  return {};
}
function loadUnlockedCardIds(){
  try{ const raw = localStorage.getItem('bramblewood_arena_unlocked'); if(raw){ const arr = JSON.parse(raw); if(Array.isArray(arr)) return new Set(arr); } }catch(e){}
  return new Set();
}
function loadLockedReceivedCardIds(){
  try{ const raw = localStorage.getItem('bramblewood_arena_locked_received'); if(raw){ const arr = JSON.parse(raw); if(Array.isArray(arr)) return new Set(arr); } }catch(e){}
  return new Set();
}
function copyBaseDef(id){ return (typeof CARD_DEFS_BASELINE !== 'undefined' && CARD_DEFS_BASELINE[id]) || (typeof liveCards !== 'undefined' && liveCards[id]) || null; }
function copyFoilRank(c){ let r = 0; try{ r = c && c.foil ? copyRefineRank(c) : 0; }catch(e){ r = c && c.foil ? 1 : 0; } return r + (c && c.shiny ? 0.5 : 0); }
function copyIsPlain(c){ return !(c && (c.foil || c.shiny || c.skin)) && !(c && c.uid && typeof socketGemByUid === 'function' && socketGemByUid(c.uid)); }
function cloudApplyCopyLevels(rows, base){
  if(!copyModelOn()) return 0; let changed = 0; const otherTab = typeof copiesOtherTab === 'function' && copiesOtherTab();
  const lv = x=> Math.max(0, Math.min(LIMIT_BREAK_LEVEL, x | 0)), fin = e=> typeof e.f === 'string' && /^[a-z]{2,12}$/.test(e.f) ? e.f : undefined;
  const looks = (c, e)=>{ let up = !c.foil; try{ up = up || copyRefineRank({foil: true, finish: fin(e)}) > copyRefineRank(c); }catch(x){}
    if(e.f && up){ c.foil = true; if(fin(e)) c.finish = fin(e); else delete c.finish; changed++; } if(e.s && !c.shiny){ c.shiny = true; changed++; } };
  const take = (id, c, e)=>{ const l = lv(e.l), i = Math.min(l, lv(e.i)); c.level = l; if(l < copyBaseLevelOf(id)) c.hatch = 1; else delete c.hatch; if(i > 0) c.free = i; else delete c.free; changed++; };
  (rows || []).forEach(r=>{ const id = r && r.card_id; if(!id || id === HERO_ID) return;
    const bm = base ? (base[id] && typeof base[id] === 'object' ? base[id] : {}) : null, list = Array.isArray(r.copies) ? r.copies : null;
    const a = myCardCopies[id] || [], n0 = a.length; if(n0) copyModelSync(id);
    if(!list){ const lvl = lv(r.level); if(n0 && lvl > topCopyLevel(id)){ const c = a[bestCopyIdx(id)]; c.level = lvl; if(lvl > 0) delete c.hatch; changed++; syncBestLevel(id); } return; }
    const S = new Map(); list.forEach(e=>{ if(e && typeof e.u === 'string' && /^[\w-]{1,40}$/.test(e.u) && !S.has(e.u)) S.set(e.u, e); });
    const ours = !list.length || !!(list[0] && list[0].v === 1), add = [];
    a.forEach(c=>{ const e = S.get(c.uid); if(!e) return; const L = copyLevel(id, c), l = lv(e.l), b = bm && c.uid in bm ? lv(bm[c.uid]) : null;
      const cloudWins = b == null || (L !== b && l !== b) ? l > L : (L === b && l !== L); if(cloudWins) take(id, c, e); looks(c, e); });
    const mine = copyOrder(id).map(i=> a[i]).filter(c=> !S.has(c.uid)), theirs = Array.from(S.values()).filter(e=> !a.some(c=> c.uid === e.u));
    if(bm){
      if(ours && !otherTab && S.size < 200) mine.forEach(c=>{ if(c.uid in bm && !(typeof socketGemByUid === 'function' && socketGemByUid(c.uid))){ a.splice(a.indexOf(c), 1); changed++; } });
      theirs.forEach(e=>{ if(!(e.u in bm)) add.push(e); });
    } else {
      const spare = mine.filter(c=> copyIsPlain(c) && !c.m && !copyPaidLevels(id, c)), rest = mine.filter(c=> !spare.includes(c));
      theirs.sort((x, y)=> lv(y.l) - lv(x.l)).forEach(e=>{ const l = lv(e.l), k = spare.findIndex(c=> copyLevel(id, c) <= l);
        if(k >= 0){ const c = spare.splice(k, 1)[0]; copyRekey(id, c, e.u); take(id, c, e); looks(c, e); return; }
        const c = rest.shift() || spare.shift(); if(!c){ add.push(e); return; }
        if(l > copyLevel(id, c)){ copyRekey(id, c, e.u); c.level = l; if(l > 0) delete c.hatch; c.free = Math.max(c.free | 0, l); changed++; } });
    }
    add.forEach(e=>{ const c = {foil: false, uid: e.u}; take(id, c, e); looks(c, e); a.push(c); });
    if(add.length && !n0) myCardCopies[id] = a;
    syncBestLevel(id); });
  if(changed){ saveCardCopies(); try{ invalidateCardDefs(); }catch(e){} }
  return changed;
}
function bwAdminWarm(){ if(adminModeEnabled) setTimeout(()=> ensureGroup('admin').catch(()=>{}), 0); }
function grantDropCastle(id){ const s = ownedDropCastles(); if(s.has(id)){ addCastleDuplicate(id, 1); return 'spare'; } s.add(id); try{ localStorage.setItem(CASTLES_OWNED_KEY, JSON.stringify([...s])); }catch(e){} return 'new'; }
function castleLeveled(base, L){ return base ? Object.assign({}, base, {health: (base.health||30) + L, level: L}) : base; }
function saveMyDecks(skipCloudPush){ try{ deckSyncTouch(myDecks); }catch(e){}   try{ localStorage.setItem('bramblewood_arena_decks', JSON.stringify(myDecks)); }catch(e){} if(!skipCloudPush) cloudPushDecks(); }
function heroDef(){
  const h = myHero; if(!h) return null;
  const P = HERO_PEOPLES[h.people], L = heroLevelOf(h).level;
  const effects = {};
  Object.values(h.picks).forEach(k=>{
    const sd = heroSkillDef(k); if(!sd) return;
    if(sd.build) Object.assign(effects, sd.build(heroSkillValue(L)));
    else effects[k] = sd.kind==='boolean' ? true : heroSkillValue(L);
  });
  const artDef = CARD_DEFS_BASELINE[P.art] || {};
  return {id:HERO_ID, name: h.name || P.label, icon: P.icon, art: artDef.art || '', hero:true, heroLevel:L,
    attack: P.base.attack + h.alloc.atk, health: P.base.health + h.alloc.hp,
    cost: 1 + (L>=20) + (L>=50) + (L>=80), wait: Math.max(0, 1 - h.alloc.speed),
    rarity: heroRarityForLevel(L), archetypes: P.archetypes.slice(), effects, locked:false,
    flavor: `${P.label} · Level ${L}. Built by your own hand, one battle at a time.`};
}
function reloadCardSockets(){ try{ invalidateCardDefs(); }catch(e){} try{ const o = JSON.parse(localStorage.getItem(SOCKETS_KEY)||'{}'); myCardSockets = o && typeof o === 'object' ? o : {}; }catch(e){ myCardSockets = {}; } }
function loadMyProfile(){
  try{ const raw = localStorage.getItem('bramblewood_arena_profile'); if(raw) return JSON.parse(raw); }catch(e){}
  return null;
}
function expeditionLateDraw(){ try{ if(expeditionOpen() && !matchState){ if(currentTab === 'home') renderHome(); else if(currentTab === 'play') renderPlay(); } }catch(e){} }
function stackSync(){ try{
  const $ = id=> document.getElementById(id), dock = $('dialogueDock'), host = $('toastHost'), ban = $('signInBanner'), busy = stackBusy();
  if(host && host.firstElementChild) stackPlace(host);
  if(dock){ const under = busy || dlgResultsUp()  ; dock.classList.toggle('is-under', under); if(!under && !dock.classList.contains('is-tip')) stackPlace(dock, dock.querySelector('.dlg-lines')); }
  if(ban) ban.classList.toggle('is-under', busy || !!(dock && dock.querySelector('.dlg-line')) || !stackPlace(ban));
}catch(e){} }
function nthFightKey(mapId, k){ const m = CONQUEST_MAPS.find(x=> x.id===mapId); const f = m ? m.nodes.filter(x=> x.kind!=='tutorial' && x.kind!=='raidboss') : []; return f[k-1] ? f[k-1].key : null; }
function spotAvailable(spot, progress){
  progress = progress || loadConquestProgress();
  const map = CONQUEST_MAPS.find(m=> m.id===spot.map); if(!map || !isMapUnlocked(map, progress)) return false;
  const after = spotAfterKeys(spot);
  return after.every(k=> (progress.completed||[]).includes(conquestNodeId(spot.map, k)));
}
function migrateBackpack(u){ u.pack1012 = Date.now(); try{ const sp = FEATURE_SPOTS.find(x=> x.key==='backpack'), pr = loadConquestProgress();
  const past = (pr.completed||[]).some(id=> { const mid = String(id).split(':')[0]; const n = mapNumberOf(mid); return n != null && n >= 2; });
  if(loadTutorialDone() && (past || (sp && spotAvailable(sp, pr) && (pr.completed||[]).some(id=> String(id).startsWith(sp.map + ':'))))) u.unlocked.backpack = true; }catch(e){} saveUnlocks(u); }
function decorPos(mapId, key, fallback){
  const o = (mapLayoutOf(mapId)||{})[key];
  return (o && isFinite(o.x) && isFinite(o.y)) ? {x:+o.x, y:+o.y} : fallback;
}
function decorAfter(mapId, key, fallback){
  const o = (mapLayoutOf(mapId)||{})[key];
  return (o && Object.prototype.hasOwnProperty.call(o, 'after')) ? (o.after || null) : ((Array.isArray(fallback) ? fallback.length : fallback) ? fallback : null);
}
function areaSpriteHTML(name, fallback){
  return name ? `<img class="area-sprite" src="${artUrl('areas/' + name)}" alt="" width="48" height="48" loading="lazy" decoding="async" data-fb="${escapeAttr(fallback || '')}" onerror="this.replaceWith(document.createTextNode(this.dataset.fb))">` : fallback;
}
function waySpriteHTML(key, fallback){ const u = wayArtUrl(key);
  return u ? `<img class="way-sprite" src="${u}" alt="" loading="lazy" decoding="async" data-fb="${escapeAttr(fallback || '')}" onerror="this.replaceWith(document.createTextNode(this.dataset.fb))">` : fallback; }
function mapLandmarksOffStops(cv){
  if(!cv.classList.contains('trail-b1')) return; const C = cv.getBoundingClientRect(), k = e=> [e].concat([...e.querySelectorAll('.map-node-tag, .msc-name, .map-spot-name')]).map(x=> x.getBoundingClientRect()), one = e=>{ const r = k(e), m = (f, p)=> f(...r.map(x=> x[p])); return [{left: m(Math.min, 'left') - 2, right: m(Math.max, 'right') + 2, top: m(Math.min, 'top') - 2, bottom: m(Math.max, 'bottom') + 2}]; };
  const taken = [...cv.querySelectorAll('.map-node, .map-fog-tag')].filter(e=> e.offsetParent).flatMap(k);
  const road = []; cv.querySelectorAll('.map-trail-svg path[data-a]').forEach(p=>{ if(!p.getTotalLength) return; const L = p.getTotalLength(); for(let t = 0; t <= 1; t += .06){ const q = p.getPointAtLength(L * t), x = C.left + q.x * C.width / 100, y = C.top + q.y * C.height / 100; road.push({left: x - 6, right: x + 6, top: y - 6, bottom: y + 6}); } });
  [...cv.querySelectorAll('.map-subcave, .map-spot:not(.ui6-map-hidden):not(.pz-stop)'), ...cv.querySelectorAll('.map-curio, .map-well, #mapCave, .map-courier, .map-wanderer, .map-pro')]  .forEach(e=>{
    if(e.matches('.map-pro') && road.length) taken.push(...road.splice(0));
    const mine = one(e), hit = (dx, dy)=> mine.some(a=> a.left + dx < C.left || a.right + dx > C.right || a.bottom + dy > C.bottom || taken.some(b=> a.left + dx < b.right && a.right + dx > b.left && a.top + dy < b.bottom && a.bottom + dy > b.top));
    if(!hit(0, 0)){ taken.push(...mine); return; } const x0 = parseFloat(e.style.left) || 0, y0 = parseFloat(e.style.top) || 0, at = [];
    for(let y = 8; y <= 92; y += 7) for(let x = 8; x <= 92; x += 7) at.push({x, y, dx: (x - x0) * C.width / 100, dy: (y - y0) * C.height / 100});
    const to = at.sort((a, b)=> Math.hypot(a.dx, a.dy) - Math.hypot(b.dx, b.dy)).find(p=> !hit(p.dx, p.dy)); if(!to) return;
    e.style.left = to.x + '%'; e.style.top = to.y + '%'; taken.push(...one(e)); const ln = e.dataset.lkey && cv.querySelector(`.map-spot-links line[data-b="${CSS.escape(e.dataset.lkey)}"]`); if(ln){ ln.setAttribute('x2', to.x); ln.setAttribute('y2', to.y); } });
}
function mapWellHTML(){
  if(!decorShown('m1', '~well', '0-1')) return '';
  const seen = !!loadDialogueFlags()['seen:well_m1'];
  const p = decorPos('m1', '~well', {x:67, y:79});
  const gated = !decorRevealed('m1', '~well', '0-1'), m1 = CONQUEST_MAPS.find(m=> m.id==='m1');
  return `<button type="button" class="map-well ${seen ? 'is-done' : 'is-new'} ${gated ? 'is-gated' : ''}" id="mapWell" data-lkey="~well" style="left:${p.x}%; top:${p.y}%;" title="${escapeAttr('An old well' + (m1 ? decorGateNote(m1, '~well', '0-1') : ''))}" aria-label="An old well">
    ${waySpriteHTML('well', '🪣')}
    ${seen ? '' : '<span class="map-spot-new">!</span>'}</button>`;
}
function rel2MurgleOpen(){ try{ const mm = CONQUEST_MAPS.find(m=> m.id === 'mm'); return !!(mm && !dungeonHiddenFromPlayer(mm) && isMapUnlocked(mm, loadConquestProgress())); }catch(e){ return false; } }
function freePackCourierHTML(map, positions){
  const idx = mainConquestMaps().findIndex(m=> m.id === map.id); if(idx < 0) return '';
  const pid = MAP_FREE_PACKS[idx]; if(!pid) return '';
  const key = mapRewardNodeKey(map); if(!key || !(loadFreePacks()[pid] > 0)) return '';
  if(!loadConquestProgress().completed.includes(conquestNodeId(map.id, key))) return '';
  const pack = getShopPacks().find(p=> p.id === pid); if(!pack) return '';
  const ni = map.nodes.findIndex(n=> n.key === key), base = (positions && positions[ni]) || {x:50, y:50};
  const p = decorPos(map.id, '~courier', {x: Math.max(6, Math.min(94, base.x + 7)), y: Math.max(10, Math.min(90, base.y + 12))});
  return `<button type="button" class="map-courier" data-courier="${escapeAttr(pid)}" data-lkey="~courier" style="left:${p.x}%; top:${p.y}%;" title="${escapeAttr('Burdock the courier mouse has your free ' + pack.name)}" aria-label="${escapeAttr('Free ' + pack.name + ': open it')}"><span class="mco-who" aria-hidden="true">${waySpriteHTML('courier', '🐭')}</span>${boosterHTML(pack, 'is-mini')}<span class="map-spot-new">!</span></button>`;
}
function mapOfNode(node){ const all = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : []; const hint = node && NODE_MAP_HINT.get(node); return (hint && all.find(m=> m.id===hint)) || all.find(m=> (m.nodes||[]).includes(node)) || null; }
function fightMapNumber(node){
  const no = nodeMapNumber(node), m = mapOfNode(node); if(!m || !m.sub || m.tower) return no;
  const parentNo = mapNumberOf(m.parent); return parentNo == null ? no : Math.max(no, parentNo + sideMapAhead(m));
}
function brambleHp(v){ const n = Number(v); return n > 0 ? Math.max(1, Math.round(n * BRAMBLE_SCALE)) : v; }
function skirmishLeadersOf(node, mapId){
  if(!node) return [];
  if(Array.isArray(node.leaders)) return node.leaders.filter(Boolean);
  if(node.leaderId) return [node.leaderId];
  const bk = baseKind(node.kind || 'skirmish'), bossy = LEADER_KINDS.includes(bk);
  if(node.virtual || (bk !== 'skirmish' && !bossy)) return [];
  let m = null; try{ m = (mapId && CONQUEST_MAPS.find(x=> x.id === mapId)) || mapOfNode(node) || mapOfNode(edRealNode(node)); }catch(e){}
  if(!m || m.endless || m.tower || m.reserved || m.id === 'mtut') return [];
  const no = mapNumberOf(m.id); if(no == null || (!bossy && no < SKIRMISH_LEADER_FROM_MAP)) return [];
  const sid = nodeShowcaseId(node); return sid ? [sid] : [];
}
function matchDarkLevel(m){ try{ const r = m && m.engine && m.conquestNode ? fightRules(m.conquestNode.mapId, findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId).node) : (m && m.arenaRuleset && m.arenaRuleset.rules) || null; return r && r.dark ? (r.dark === true ? 'dark' : r.dark) : null; }catch(e){ return null; } }
function terrainOfMatch(m){ try{ const r = m && m.engine && m.conquestNode ? fightRules(m.conquestNode.mapId, findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId).node) : (m && m.engine && m.arenaRuleset && m.arenaRuleset.rules) || null;   return r && r.terrain ? {t: r.terrain, rules: r} : (r && Number(r.eruption) > 0 && !volcanoRulesOn(r) ? {t: null, rules: r} : null);   }catch(e){ return null; } }
function markFieldRow(key){ if(matchState && (matchState.fxLib || matchState.mode === 'rogue'  )) return false;   const st = fieldRowsSeen(); if(st[key] != null) return false; st[key] = fightSerial(); try{ localStorage.setItem(FIELD_ROWS_KEY, JSON.stringify(st)); }catch(e){} return true; }
function fieldKindRows(r, defs){ if(!(r && r.fieldKinds)) return []; let list = []; try{ list = fieldKindEntries(r.fieldKinds); }catch(e){} if(!Array.isArray(list)) return [];
  return list.filter(e=> FIELD_KIND_LOOK[e.id] && fieldKindCanHold(e, r, defs)).map(e=>{ const rule = TX('ui.fk-' + e.id), codex = e.id === 'tunnelers' ? ' ' + TX('ui.fk-tunnelers-codex') : '';
    return {key: 'fk-' + e.id, fk: e.id, fkOn: e.on, icon: FIELD_KIND_LOOK[e.id][0], name: TX('ui.fk-' + e.id + '-name'), text: rule + codex, tip: '', short: rule}; }); }
function boonText(id){ return TX('ui.df3-' + id); }
function matchFieldRulesBase(m){ try{ return m && m.mode === 'rogue' && m.rogue && m.rogue.rules ? m.rogue.rules   : m && m.conquestNode ? fightRules(m.conquestNode.mapId, findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId).node) : (m && m.raidFieldRules) || (m && m.arenaRuleset && m.arenaRuleset.rules) || null; }catch(e){ return null; } }
function bwFx(){
  return bwFxP || (bwFxP = ['fx-a', 'fx-b', 'fx-c', 'fx-d', 'fx-e', 'fx-f', 'fx-g', 'fx-h', 'boardfx'].reduce((p, k)=> p.then(()=> ensureGroup(k)), typeof bwLateAll === 'function' ? bwLateAll('appl01') : Promise.resolve()).then(()=>{
    if(!BW_GROUP_URLS['fx-a']) return;
    [fx9PatchFx, en2PatchInFlight, vis4PatchShieldFx, ui23InstallSkyFx, ui4PatchCastleShieldFx, installFxStylePicks, en3PatchGuardPull, res3InstallRankFlight, fix3WrapSproutPop].forEach(f=>{ try{ f(); }catch(e){} });
    try{ const cv = document.getElementById('conquestCanvas'), map = CONQUEST_MAPS.find(m=> m.id === conquestSelectedMap); if(currentTab === 'play' && playSubTab === 'conquest' && !matchState && cv && cv.offsetParent && map) fxHook('mapShown', conquestShaderHost(), map, cv, loadConquestProgress()); }catch(e){}
    try{ if(matchState && !matchState.over) fxHook('boardRendered', matchState); }catch(e){}
    if(typeof bwLateAll === 'function') bwLateAll().catch(()=>{});
  }).catch(()=>{ setTimeout(()=>{ bwFxP = null; }, 30000); }));
}
function refDeckName(name){ if(!name || !name.lead) return '';
  let lead = name.lead; try{ const d = getCardDefs()[name.lead]; if(d && d.name) lead = d.name; }catch(e){}
  const word = typeof TX === 'function' ? TX('ui.bal13-tactic-' + name.tactic) : name.tactic, roman = ['', ' II', ' III', ' IV', ' V', ' VI', ' VII', ' VIII', ' IX', ' X'][(name.n || 1) - 1] || '';
  return (typeof TX === 'function' ? TX('ui.bal13-deck-name', {lead, tactic: word}) : lead + ' ' + word) + roman; }
function defAtShownLevel(id, L){
  const shown = getCardDefs()[id], b0 = (typeof liveCards !== 'undefined' && liveCards[id]) || CARD_DEFS_BASELINE[id];
  if(!b0 || !shown || L == null || !isFinite(Number(L))) return shown;
  const base = cardBaseLevel(b0), lvl = Math.max(0, Math.min(20, Math.round(Number(L))));
  const out = Object.assign({}, b0, {art: b0.art || (CARD_DEFS_BASELINE[id] || {}).art || shown.art, level: lvl, baseLevel: base, locked: false, edShownLevel: lvl});
  if(b0.attack == null && b0.health == null) return out;
  const st = statsBeyondLevel(b0, lvl); out.attack = st.attack; out.health = st.health;
  if(b0.levelSkills || b0.levelBonus || lvl < 1) out.effects = effectsAtLevel(b0, lvl, b0.levelSkills ? null : out.effects);
  return out;
}
function resolvedMatchIds(){ try{ const a = JSON.parse(localStorage.getItem(RESOLVED_MATCH_KEY) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } }
function saveXp(x){ try{ localStorage.setItem(XP_KEY, JSON.stringify(x)); }catch(e){} }
function questDoneDrop(n){
  if(!(n > 0)) return;
  questDonePending += n; clearTimeout(questDoneTimer);
  const go = ()=>{ const k = questDonePending; questDonePending = 0; try{ const F = window.FX && window.FX.F; if(!F || !F.errandOffer || reducedMotion() || fxLevel() === 'none') return;
    const b = (currentTab === 'home' && document.getElementById('homeChipClaim')) || document.querySelector('.topbar-wrap'), on = b && b.offsetParent;
    F.errandOffer(on ? b : null, {text: k > 1 ? `${k} quests done!` : 'Quest done!'}); try{ SoundKit.pageTurn && SoundKit.pageTurn(); }catch(e){} }catch(e){} };
  questDoneTimer = setTimeout(go, (typeof matchState !== 'undefined' && matchState) ? 2200 : 300);
}
function grantSkirmishKitItem(energy, rng){
  if(!featureUnlockedSafe('fieldkit')) return null;
  const o = loadItems(), today = itemDay();
  if(o.winDay !== today){ o.winDay = today; o.winCount = 0; }
  if((o.winCount||0) >= SKIRMISH_KIT_PER_DAY) return null;
  const chance = kitDropChance(energy); if(!(chance > 0) || !((rng || Math.random)() < chance)) return null;
  const pool = Object.keys(ITEM_DEFS).filter(id=> (o.counts[id]||0) < ITEM_CAP);
  if(!pool.length) return null;
  const tot = pool.reduce((t, id)=> t + (SKIRMISH_KIT_WEIGHT[id] || 1), 0); let x = Math.random() * tot, pick = pool[pool.length - 1];
  for(const id of pool){ x -= (SKIRMISH_KIT_WEIGHT[id] || 1); if(x < 0){ pick = id; break; } }
  o.counts[pick] = (o.counts[pick]||0) + 1; o.winCount = (o.winCount||0) + 1; saveItems(o);
  return {id: pick, nth: o.winCount, of: SKIRMISH_KIT_PER_DAY, chance};
}
function medalTier(counter, value){ const m = STAT_MEDALS.find(x=> x.counter===counter); let t = -1; if(m) m.steps.forEach((s,i)=>{ if(value>=s) t = i; }); return t; }
function loadPvpStdDecks(){ try{ return JSON.parse(localStorage.getItem(PVP_STD_DECKS_KEY)||'[]') || []; }catch(e){ return []; } }
function undercroftTheme(f){
  const id = UNDERCROFT_THEMES[Math.floor((f - 1) / 3) % UNDERCROFT_THEMES.length], map = CONQUEST_MAPS.find(m=> m.id === id);
  if(!map || !map.nodes.length) return null;
  const elites = map.nodes.filter(n=> n.kind === 'elite'), boss = map.nodes.find(n=> n.kind === 'boss') || elites[elites.length - 1] || null;
  const el = elites[0] || boss || map.nodes[map.nodes.length - 1];
  return {key: map.id, name: map.name, icon: map.icon, deck: el.deck, rules: el.rules || null, bossDeck: boss ? boss.deck : null, bossRules: boss ? (boss.rules || null) : null};
}
function buildTower(){
  const nodes = [], fk = f=> `20-TW-${f}`;
  for(let f = 1; f <= TOWER_FLOORS; f++){
    const boss = f % 10 === 0, t = towerFloorDeck(f);
    nodes.push({key:fk(f), kind: boss ? 'boss' : 'elite', name: boss ? `The Spire Keeper, floor ${f}` : `The Babel Spire, floor ${f}`, icon: boss ? '👑' : '🗼',
      deck: t.deck, cardLevels: t.levels, levelCap: TOWER_LEVEL_CAP, tower: true, towerBR: t.target, hqHp: 260 + f*6 + (boss ? 40 : 0), shieldOverride: TOWER_SHIELDS[f - 1], floor: f, code: `50-TW-${f}`  ,
      flavor: boss ? 'Every tenth floor, something that has never come down waits at the top of the stair.' : 'Each floor is a little higher, and everyone on it has been waiting a little longer.',
      requires: f === 1 ? [] : [fk(f-1)], rewards:{first:{gold: 60 + f*6 + (boss ? 120 : 0), dust: 15 + f*2 + (boss ? 40 : 0)}},
      fixedPos:{x: [50, 64, 50, 36][f % 4], y: +(98 - (f - 1) * (96 / (TOWER_FLOORS - 1))).toFixed(2)}});
  }
  return {id:'tw', sub:true, parent:'m11', endless:true, tower:true, axis:'y', entry:{x:16, y:22, after:'20-10', label:'The Babel Spire'}, name:'The Babel Spire', icon:'🗼',
    blurb:'A tower older than the Peak, built by every creature that ever wanted to be the strongest. Each floor is stronger than the last, and nobody has seen the top.', sequential:true, nodes};
}
function c13AdminOn(){ return typeof adminModeEnabled !== 'undefined' && !!adminModeEnabled; }
function applyJumperSkirmishes(){
  const progress = loadConquestProgress(), admin = typeof adminModeEnabled !== 'undefined' && adminModeEnabled, optional = new Set();
  JUMPER_SKIRMISHES.forEach(j=>{
    const map = CONQUEST_MAPS.find(m=> m.id === j.map); if(!map) return;
    const done = k=> (progress.completed || []).includes(conquestNodeId(j.map, k));
    const before = map.nodes.find(n=> n.key === j.before), i = map.nodes.findIndex(n=> n.key === j.node.key);
    if(before && !Array.isArray(before._designRequires)){ const p = ((nodeEdits[j.map]||{}).patches||{})[j.before];
      before._designRequires = (p && Array.isArray(p.requires)) ? (before.requires || []).slice() : jumperBeforeLinks(before.requires, j); }
    const show = admin || done(j.after) || done(j.node.key);
    if(!show){ if(i >= 0 && map.nodes[i].jumper) map.nodes.splice(i, 1); return; }
    const opt = !admin && !!before && done(j.before) && !done(j.node.key);
    let node = i >= 0 ? map.nodes[i] : null;
    if(!node){
      const plain = Object.assign({}, map, {nodes: map.nodes.filter(n=> !n.secret && !n.jumper)}), ps = mapNodePositions(plain);
      const a = ps[plain.nodes.findIndex(n=> n.key === j.after)] || {x:45, y:50}, b = ps[plain.nodes.findIndex(n=> n.key === j.before)] || {x:55, y:50};
      const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, off = j.offset == null ? 7 : j.offset;
      const pos = {x: Math.max(6, Math.min(94, (a.x + b.x)/2 - dy/L*off)), y: Math.max(8, Math.min(92, (a.y + b.y)/2 + dx/L*off))};
      const patch = cleanSecretPatch(((nodeEdits[j.map]||{}).patches||{})[j.node.key]);
      node = Object.assign(JSON.parse(JSON.stringify(j.node)), {jumper:true, entrance: j.entrance, requires: secretDesignedLinks(j.map, j.node.key), fixedPos: pos}, patch);
      map.nodes.splice(Math.max(0, map.nodes.indexOf(before)), 0, node);
    }
    node.secret = opt || undefined; if(!node.secret) delete node.secret;
    if(opt) optional.add(j.map + ':' + j.node.key);
  });
  [...new Set(HIDDEN_SKIRMISHES.map(h=> h.map).concat(JUMPER_SKIRMISHES.map(j=> j.map)))].forEach(mid=>{
    const map = CONQUEST_MAPS.find(m=> m.id === mid); if(!map) return;
    resolveSecretLinks(map, new Set(JUMPER_SKIRMISHES.filter(j=> j.map === mid && optional.has(mid + ':' + j.node.key)).map(j=> j.node.key)));
  });
}
function jumperArrivals(map, canvas){
  if(!map || !canvas || (typeof adminModeEnabled !== 'undefined' && adminModeEnabled) || conquestLayoutEdit) return;
  const st = jumperState(); let changed = false;
  JUMPER_SKIRMISHES.filter(j=> j.map === map.id).forEach(j=>{
    const node = map.nodes.find(n=> n.key === j.node.key); if(!node || node.secret || st.arrived[j.node.key]) return;
    const done = (loadConquestProgress().completed || []).includes(conquestNodeId(map.id, j.node.key)); st.arrived[j.node.key] = Date.now(); changed = true; if(done) return;
    const el = canvas.querySelector(`.map-node[data-lkey="${j.node.key}"]`); if(!el) return;
    const ps = mapNodePositions(map), at = k=> ps[map.nodes.findIndex(n=> n.key === k)];
    fxHook('mapJumperArrive', el, node.entrance || j.entrance || 'meteor', {canvas, from: at(j.after), to: at(j.before)});
    setTimeout(()=>{ try{ showToast(TX('toast.jumps-you-on-the-road-beat', {icon: node.icon, name: node.name}), 'warn'); }catch(e){} }, 2600);
  });
  if(changed) saveJumperState(st);
}
function loadConquestProgress(){
  try{ const raw = localStorage.getItem(CONQUEST_PROGRESS_KEY); if(raw){ const p = JSON.parse(raw); if(!p.ranks) p.ranks = {}; if(!p.completed) p.completed = []; if(!p.raidUnlocked) p.raidUnlocked = [];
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
function mfxSplitLayers(css){
  const out = []; let depth = 0, cur = '';
  for(const ch of css){ if(ch === '(') depth++; else if(ch === ')') depth--; if(ch === ',' && !depth){ out.push(cur.trim()); cur = ''; } else cur += ch; }
  if(cur.trim()) out.push(cur.trim()); return out;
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
function isMapUnlocked(map, progress){
  if(map.reserved) return false;
  if(!map.sub && map.preview && !(typeof adminModeEnabled !== 'undefined' && adminModeEnabled)) return false;
  if((progress.keepOpen || []).includes(map.id)) return true;
  if(map.sub){
    if(map.nodes.some(n=> progress.completed.includes(conquestNodeId(map.id, n.key)))) return true;
    const parent = CONQUEST_MAPS.find(m=> m.id===((map.entry && map.entry.host) || map.parent));
    if(!parent || !isMapUnlocked(parent, progress)) return false;
    if(map.entry && map.entry.quest && !loadDialogueFlags()['quest_done:' + map.entry.quest]) return false;
    if(map.entry && map.entry.afterMapCleared && !conquestMapCleared(map.entry.afterMapCleared)) return false;
    if(map.entry && map.entry.afterDays && map.entry.after){ const t = (progress.clearedAt||{})[conquestNodeId(parent.id, map.entry.after)]; if(t && Date.now() - t < map.entry.afterDays * 86400000) return false; }
    return !(map.entry && map.entry.after) || progress.completed.includes(conquestNodeId(parent.id, map.entry.after));
  }
  if(!map.unlockAfter) return true;
  if(map.nodes.some(n=> progress.completed.includes(conquestNodeId(map.id, n.key)))) return true;
  const prev = CONQUEST_MAPS.find(m=>m.id===map.unlockAfter);
  if(!prev) return true;
  return prev.nodes.filter(n=> baseKind(n.kind||'')!=='raidboss' && n.kind!=='tutorial' && !(n.chance > 0) && !n.secret && !n.ambush  ).every(n=> progress.completed.includes(conquestNodeId(prev.id, n.key)));
}
function fitFirstClearLabels(){
  document.querySelectorAll('.cnp-rw.is-done').forEach(box=>{
    const lab = box.querySelector('.cnp-rw-label'); if(!lab || !box.offsetWidth) return;
    box.classList.remove('label-tick');
    if(lab.offsetWidth > box.offsetWidth * 0.8) box.classList.add('label-tick');
  });
}
function mapPaidTake(id){
  let p = null; try{ p = JSON.parse(localStorage.getItem(MAP_PAID_KEY) || 'null'); }catch(e){} if(!p || p.map !== id) return [];
  localStorage.removeItem(MAP_PAID_KEY);
  return [['xp', p.xp], ['gold', p.gold], ['gems', p.gems]].filter(x=> x[1] > 0).map(([k, n])=> k === 'xp' ? {html: escapeHtml(TX('results.xp-gain', {n})), text: TX('results.xp-gain', {n})} : {html: `+${n} ${CURRENCY_META[k].glyph}`, text: `+${n} ${_t(CURRENCY_META[k].label)}`});
}
function rememberLastMap(mapId, nodeKey){ try{ const v = JSON.stringify({map: mapId, node: nodeKey || null}); if(localStorage.getItem(LAST_MAP_KEY) !== v) localStorage.setItem(LAST_MAP_KEY, v); }catch(e){} }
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
function pl2ProPreview(key){
  const f = findProFight(key); if(!f){ showToast(TX('ui.pro-unknown', {key: String(key || '')}), 'warn'); return false; }
  if(matchState && !matchState.over){ showToast(TX('ui.pro-busy'), 'warn'); return false; }
  if(!adminModeEnabled && !isMapUnlocked(f.map, loadConquestProgress())) return startProFight(key);
  if(matchState && matchState.over) endMatch();
  { const o = document.getElementById('skirmishEditorOverlay'); if(o && !o.hidden){ o.hidden = true; o.innerHTML = ''; } }
  conquestWorldView = false; conquestSelectedMap = f.map.id; conquestSelectedNodeKey = f.node.key; playSubTab = 'conquest';
  if(currentTab === 'play') renderPlay(); else switchTab('play');
  return true;
}
function startProFight(key){
  const f = findProFight(key); if(!f){ showToast(TX('ui.pro-unknown', {key: String(key || '')}), 'warn'); return false; }
  if(matchState && !matchState.over){ showToast(TX('ui.pro-busy'), 'warn'); return false; }
  if(expeditionGuardStart(()=> startProFight(key))) return false;
  if(matchState && matchState.over) endMatch();
  { const o = document.getElementById('skirmishEditorOverlay'); if(o && !o.hidden){ o.hidden = true; o.innerHTML = ''; } }
  playSubTab = 'conquest'; switchTab('play');
  let pick = null, you = null;
  if(f.node.skirm){ const dr = skirmDrawFor(f.map, f.entry, f.node); if(dr){ pick = dr.enemy; you = dr.you; } else pick = drawSkirmEnemy(f.map.id, f.entry); skirmPending = pick ? {key: f.node.key, pick} : null; }
  const refSet = f.node.skirm ? (you ? you.set : skirmYou()) : undefined;
  let ok = false; try{ ok = startConquestMatch(f.map.id, f.node.key, {skipEnergyCost: true, noAmbush: true, refSet}); }finally{ skirmPending = null; skirmDraw = null; }
  if(ok && matchState){ matchState.adminTest = true; matchState.proFight = f.node.key; if(pick) matchState.skirm = {deck: pick.id, special: pick.special || null, rank: pick.rank != null ? pick.rank : null, you: you ? {set: you.set, rank: you.rank} : null}; }
  return ok;
}
function mapTrailBox(boss){ const narrow = innerWidth < 768, k = n=> Math.round(n / 20) * 20;
  const vw = innerWidth, main = document.getElementById('conquestMain'), mw = main && main.clientWidth, col = 300;
  const pc = vw >= 900 && mw ? Math.min(Math.max(920, vw * .64), mw - col - 24 - Math.max(12, Math.min(col + 24, mw - col - 24 - Math.max(584, vw * .64)))) : Math.max(420, Math.min(920, vw - 750));
  return [k(narrow ? vw - 36 : pc), k(Math.max(320, innerHeight - (narrow ? 300 : 100) - (boss ? (narrow ? 140 : 236) : 0)))]; }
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
function gdPeopleHTML(opt){ opt = opt || {}; const size = opt.size || gdPlayers(); let icons = '', label;
  if(opt.fixed){ icons = Array.from({length: size}, ()=> '<i class="gd-p is-on">👤</i>').join(''); label = TX('ui.coop2-players-n', {n: size}); }
  else { const humans = opt.humans || 0, cpu = opt.cpu || 0;
    for(let i = 0; i < size; i++) icons += i < humans ? '<i class="gd-p is-on">👤</i>' : i < humans + cpu ? '<i class="gd-p is-cpu">🤖</i>' : '<i class="gd-p is-free">👤</i>';
    label = TX('ui.en5-gd-players-in', {n: humans + cpu, size}); }
  return `<span class="gd-people" role="img" aria-label="${escapeAttr(label)}" title="${escapeAttr(label)}">${icons}<small>${escapeHtml(opt.fixed ? label : `${(opt.humans || 0) + (opt.cpu || 0)} / ${size}`)}</small></span>`; }
function towerFloorCleared(node, progress){
  if(!node || !node.tower) return false;
  try{ return (progress || loadConquestProgress()).completed.includes(conquestNodeId('tw', node.key)); }catch(e){ return false; }
}
function rarityAtLeastRare(r){
  const d = RARITY_DEFS.find(x=> x.key === r), key = d ? (d.as || d.key) : 'common';
  return RARITY_DEFS.findIndex(x=> x.key === key) >= RARITY_DEFS.findIndex(x=> x.key === 'rare');
}
function swapTutorialDone(){ try{ return !!loadDialogueFlags()[SWAP_TUTORIAL_FLAG] || (featureUnlocked('deck') && (loadConquestProgress().completed||[]).some(id=> !/^mtut:/.test(id))); }catch(e){ return false; } }
function mapTitleHold(){ const shown = !!document.querySelector('.fxg-title-stage'); if(shown && mapTitleDue) mapTitleDue = 'shown'; else if(!shown && mapTitleDue === 'shown') mapTitleDue = false;
  const on = Date.now() < mapTitleHoldUntil || shown || !!document.querySelector('.map-gate.is-opening')   || (mapTitleDue === true && Date.now() < mapTitleHoldUntil + 2500);
  if(!on){ mapTitleHoldSince = 0; mapTitleDue = false; return false; } if(!mapTitleHoldSince) mapTitleHoldSince = Date.now(); if(Date.now() - mapTitleHoldSince > 9000){ mapTitleHoldUntil = 0; mapTitleDue = false; return false; } return true; }
function mapNextNode(map, visibleFlags, fogShown){
  const ok = n=> n && mapUsesSheet(map, n) && visibleFlags[map.nodes.indexOf(n)], boss = mapBossNode(map);
  return fogShown.map(o=> o.n).find(ok) || (ok(boss) ? boss : null);
}
function allRaidDefs(){ const base = RAID_DEFS_BASE.map(d=>{ const e0 = raidDefEdits[d.id]; if(!e0) return d; const e = raidEditScaled(e0, d); const add = RAID_NEW_KEYS.filter(k=> !(k in e) && (k in d)).concat(e.roundsV >= 2 ? [] : Object.keys(RAID_RETIRED_VALUES).filter(k=> e[k] === RAID_RETIRED_VALUES[k] && (k in d) && d[k] !== e[k])); return add.length ? Object.assign({}, e, Object.fromEntries(add.map(k=> [k, d[k]]))) : e; }); Object.keys(raidDefEdits).forEach(id=>{ if(!RAID_DEFS_BASE.some(d=> d.id===id)) base.push(raidEditScaled(raidDefEdits[id], null)); }); return base; }
function loadRaidLocalRestarts(){ try{ return JSON.parse(localStorage.getItem(RAID_RESTARTS_KEY) || '[]') || []; }catch(e){ return []; } }
function raidInstanceMap(){ try{ return JSON.parse(localStorage.getItem(RAID_INSTANCE_KEY) || '{}') || {}; }catch(e){ return {}; } }
function myRaidInstance(def, cycle){ const n = raidInstanceMap()[def.id + ':' + cycle] | 0; return n > 1 ? n : 1; }
function currentRaidAttempts(def, cycle, inst){
  inst = inst || myRaidInstance(def, cycle);
  const live = (liveRaidParts[def.id+':'+cycle] || {}).rows || [];
  return live.concat(raidOwnAttempts(def, cycle).filter(a=> !a.pushed)).filter(a=> (a.instance || 1) === inst);
}
function raidRowsRead(def, cycle){ const c = liveRaidParts[def.id + ':' + cycle]; if(c && c.full) return 'yes'; return typeof sbClient !== 'undefined' && sbClient && LiveData.available !== false && !(c && c.failed >= RAID_READ_TRIES) ? 'wait' : 'no'; }
function openRaidEditor(){ return ensureGroup("admin").then(()=> openRaidEditor.apply(this, arguments)); }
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
function pl1FactionCardCycle(screen, layer){
  if(reducedMotion()) return;
  let turn = 0;
  const t = setInterval(()=>{
    if(!screen.isConnected || screen.hidden || loadFactionChoice()){ clearInterval(t); return; }
    const defs = getCardDefs();
    if(document.hidden) return;
    const keys = Object.keys(FACTION_SHOWCASE), key = keys[turn++ % keys.length];
    const panel = layer.querySelector(`[data-fs="${key}"]`); if(!panel) return;
    const slots = [...panel.querySelectorAll('.pl1-fsf')]; if(!slots.length) return;
    const shown = slots.map(el=> (el.querySelector('.card-tile')||{getAttribute:()=>null}).getAttribute('data-defid'));
    const rest = pl1FactionPool(key).filter(id=> !shown.includes(id)); if(!rest.length) return;
    const el = slots[Math.floor(Math.random()*slots.length)], next = rest[Math.floor(Math.random()*rest.length)]; if(!defs[next]) return;
    el.classList.add('is-down'); dcSetFace(el, 'back');
    setTimeout(()=>{ if(!defs[next]) return; const f = el.querySelector('.pl1-fsf-front'), b = el.querySelector('.pl1-fsf-back'); if(f) f.innerHTML = cardTileHTML(defs[next], {inPlay:true}); if(b) b.className = 'dc-face dc-back pl1-fsf-back ' + cardBackClass(defs[next]);
      el.classList.remove('is-down'); dcSetFace(el, 'front'); if(panel.classList.contains('on')){ try{ SoundKit.cardFlip && SoundKit.cardFlip(); }catch(e){} } }, 650);
  }, 2600);
}
function noteTutorialProgress(patch){
  const p = Object.assign(loadTutorialProgress(), patch, {updatedAt: Date.now()});
  if(loadTutorialDone()) p.level = 4;
  p.label = TUTORIAL_LEVELS[p.level] || '';
  try{ localStorage.setItem(TUTORIAL_PROGRESS_KEY, JSON.stringify(p)); }catch(e){}
  return p;
}
function saveTutorialCfg(){ try{ localStorage.setItem(TUTORIAL_CFG_KEY, JSON.stringify(tutorialCfg)); }catch(e){} }
function applyCloudTutorialCfg(r){
  if(r.deleted || !r.data || !r.data.cfg) tutorialCfg = Object.assign({}, TUTORIAL_CFG_DEFAULT);
  else tutorialCfg = Object.assign({}, TUTORIAL_CFG_DEFAULT, r.data.cfg);
  saveTutorialCfg();
}
function guidedStepText(st){ return (tutorialCfg.steps && tutorialCfg.steps[st.id]) || st.text; }
function tutorialHighlightId(st, pick){
  const cfg = tutorialCfg || {}, set = st >= 2 ? cfg.highlight2 : cfg.highlight1;
  if(set) return set;
  if(st >= 2) return 'wandering-traveller';
  const defs = getCardDefs(), mine = Object.keys(tutorialDecksFor(1, pick || 'both').mine).filter(id=> defs[id]);
  return mine.sort((a, b)=> ((defs[b].attack||0)*1.5 + (defs[b].health||0)) - ((defs[a].attack||0)*1.5 + (defs[a].health||0)))[0] || null;
}
function rel3MomentOn(){ return tutorialRewardPopPending || !!document.querySelector('.is-first-deck .tr-moment'); }
function tutorialMarkLevel0(id, c){
  if(typeof tutorialCopyKeepsLevel === 'function' && tutorialCopyKeepsLevel(id)) return;
  const d = copyBaseDef(id); if(!d || !c) return;
  c.level = 0; c.tut = 1; if(cardBaseLevel(d) > 0) c.hatch = 1;
}
function isFactionPoolDef(d){ const s = d && cardSourceOf(d); return !!(s && s.kind === 'pack' && (parseInt(s.tier, 10) || 1) === 11); }
function isFactionLevel0Def(d){ return !!(d && d.faction && d.id !== 'wandering-traveller' && !d.token && d.cardType !== 'materia' && d.cardType !== 'equipment'); }
function factionCopyLevel0(id){
  try{ if(!FACTION_COPY_LEVEL0 || !copyModelOn()) return; const d = copyBaseDef(id); if(!isFactionLevel0Def(d)) return;
    const a = myCardCopies[id] || [], c = a[a.length - 1]; if(!c) return;
    if(a.slice(0, -1).some(x=> x && copyLevel(id, x) > 0) || (myCardLevels[id] | 0) > cardBaseLevel(d)) return;
    c.level = 0; c.lv0 = 1; if(cardBaseLevel(d) > 0) c.hatch = 1;
    tutorialHatchlingIfAllZero(id); saveCardCopies(); }catch(e){}
}
function isBabyLevelDef(d){ return !!(d && d.kind === 'baby' && !d.token && !d.test); }
function eggChoiceBusy(){ try{ if(typeof matchState !== 'undefined' && matchState && !matchState.over) return true; return !!document.querySelector('.modal-overlay'); }catch(e){ return true; } }
function roadMapOfFight(node){
  if(!node) return null; let map = null; try{ map = mapOfNode(node); }catch(e){} if(!map) return null;
  const k = baseKind(node.kind || 'skirmish'); if(k === 'tutorial' || (k === 'raidboss' && node.kind !== 'worldboss')) return null;
  let no = fightMapNumber(node); if(!Number.isFinite(no)) return null;
  if(node.kind === 'boss' || node.kind === 'finalboss' || node.kind === 'worldboss') no += ROAD_LEVEL_CURVE.bossMaps;
  if(map.endless && !map.tower && node.floor > 1) no += (node.floor - 1) * ENDLESS_FLOOR_CURVE.floorMaps;
  return no;
}
function roadEnemyLevelExact(node){
  { const ov = nodeEnemyLevelOverride(node); if(ov != null) return ov; }
  { const e = earlyEnemyLevel(node); if(e != null) return e; }
  const no = roadMapOfFight(node), C = ROAD_LEVEL_CURVE;
  if(C.enemySchedule && !C.enemyKeepsPace){ if(no == null) return 0; const cap = node.floor > 1 && !node.tower ? ENDLESS_FLOOR_CURVE.levelCap : 10;
    const mega = /^(finalboss|worldboss)$/.test(node.kind || '') && no >= ROAD_LEVEL_CURVE.enemySchedule.intro[10];
    return mega ? ROAD_LEVEL_CURVE.enemySchedule.megaBoss : Math.min(cap, Math.round(roadEnemyScheduleLevel(no, roadFightHardness(node)) * 100) / 100); }
  if(no == null || no <= C.enemyFrom) return 0;
  const cap = node.floor > 1 && !node.tower ? ENDLESS_FLOOR_CURVE.levelCap : 10;
  const g = (no - C.enemyFrom) * C.enemyGainPerMap;
  if(C.enemyKeepsPace){ const L = enemyLevelKeepingPace(node, g, cap); if(L != null) return L; }
  return Math.min(cap, Math.round(levelForGain(g) * 100) / 100);
}
function expeditionStartV4(runId){
  let run = expeditionLoad().run; if(!run || run.id !== runId) return false;
  if(run.pending.kind === 'fight' && !run.pending.foe){ if(!expeditionV4Foe(runId)) return false; run = expeditionLoad().run; }
  const f = expeditionV4Setup(run); if(!f) return false;
  if(!BramblewoodRogue.isWilds(run)) rankOpen('expedition', run.id, null, run.wins);
  const rogue = {run: run.id, kind: f.kind, seed: f.seed, rules: f.rules, v4: true, dl: [], first: f.first}, rng = expeditionRng(rogue);
  const engine = makeSimEngine(getCardDefs(), rng, {recordEvents: true, battleMode: f.mode, rules: f.rules, aiLevel: f.cpu}), stats = {};
  const players = expeditionV4Deal(engine, f, stats, []); engine.setCoin(f.first); const count = d=> Object.values(d).reduce((a, b)=> a + b, 0);
  rng.round(1); currentMatchSeed = f.seed;
  storyBeforeFight();
  matchState = {engine, players, sideOf: id=> id === 1 ? 'A' : 'B', stats, over: false, winner: 0, selectedUid: null, log: [], round: 1, resolving: false,
    mode: 'rogue', active: 1, turnDone: {1: false, 2: false}, awaitingPass: false, deckTotals: {1: count(f.A.deck), 2: count(f.B.deck)},
    speedMult: 2, aiLevel: f.cpu, battleMode: f.mode, opponentName: f.name, leaderDefId: f.A.leader, leaderUid: null, _rogueRng: rng, rogue,
    conquestNode: f.node && f.mapId ? {mapId: f.mapId, nodeId: f.node.key, kind: f.node.kind, name: f.node.name} : null};
  expeditionWatch(matchState);
  const uid = matchUidOf(matchState);
  if(!expeditionUpdate(s=>{ const p = s.run && s.run.id === run.id && s.run.pending; if(!p || p.k !== 'fight' || p.live) return false;
    p.live = uid; s.run.updatedAt = Math.max(Date.now(), (s.run.updatedAt || 0) + 1); return true; })){ matchState = null; return false; }
  lastBoardSig = {1: null, 2: null}; knownBoardUids = new Set();
  renderPlay();
  if(f.boss) try{ showVersusOpener(CONQUEST_MAPS.find(x=> x.id === f.mapId), f.node, f.castle(f.hpA), f.castle(f.hpB)); }catch(e){}
  return 'started';
}
function skaud1RetireDef(d){ const L = eng35Lib(); return L && L.retireDef && d ? L.retireDef(d) : d; }
function ui37Save(){ try{ localStorage.setItem(UI37_KEY, JSON.stringify(ui37Picks)); }catch(e){} }
function ui37Arr(a){ return [...new Set((Array.isArray(a) ? a : []).filter(x=> typeof x === 'string' && x))]; }
function sbSkillCost(effects, cfg){
  let t = 0; Object.entries(effects||{}).forEach(([k, v])=>{
    const BB = typeof BramblewoodBudget !== 'undefined' ? BramblewoodBudget : null;
    if(BB && BB.contextFlagCovered && BB.contextFlagCovered(k, effects)) return;
    { const cx = BB && BB.contextS ? BB.contextS(k, v, inner=> sbSkillCost(inner, cfg)) : null; if(cx){ t += cx.S; return; } }
    const rule = cfg.skills[k] !== undefined ? cfg.skills[k] : SB_DEFAULT_SKILLS[k], num = typeof v === 'number' ? v : (Array.isArray(v) ? v.reduce((a, b)=> a + (+b||0), 0) : 0);
    if(rule === 'v') t += Math.max(1, num); else if(rule === '-v') t -= Math.max(1, v === true ? (SB_PAY_DEF[k] || 1) : num);   else if(typeof rule === 'number') t += rule; else t += 1 + (num > 1 ? Math.floor(num / 2) : 0); });
  return t;
}
function ui27SkillCount(){ return ensureGroup("admin").then(()=> ui27SkillCount.apply(this, arguments)); }
function fxlReset(){ fxlRequest(()=>{ fxlBuildStage(); renderPlay(); }); }
function packsetSetCut(){ return ensureGroup("admin").then(()=> packsetSetCut.apply(this, arguments)); }
function packsetOpen(){ return ensureGroup("admin").then(()=> packsetOpen.apply(this, arguments)); }
function packsetRowsHTML(){ return ensureGroup("admin").then(()=> packsetRowsHTML.apply(this, arguments)); }
async function loadRaidBosses(){
  if(!ONLINE_RAID_VISIBLE) return;
  if(!sbClient) { setTimeout(()=>{ if(sbClient) loadRaidBosses(); }, 1500); return; }
  try{
    const { data, error } = await sbClient.from('raid_bosses').select('*').eq('active', true).order('strength', {ascending:true});
    if(error) throw error;
    cloudRaidBosses = data || []; cloudRaidBossesError = false;
  }catch(e){ cloudRaidBosses = []; cloudRaidBossesError = true; }
  if(document.getElementById('playSubBody') && playSubTab==='raid' && !matchState) renderRaidSubTab(document.getElementById('playSubBody'));
}
async function loadRecentRaidAttempts(){
  if(!sbClient) return;
  try{
    const { data } = await sbClient.from('raid_attempts').select('*').order('fought_at', {ascending:false}).limit(15);
    cloudRecentRaidAttempts = data || [];
  }catch(e){ cloudRecentRaidAttempts = []; }
  if(document.getElementById('onlineRaidFeed')) renderOnlineRaidFeed();
}
function startRaidMatch(bossId){
  const boss = (cloudRaidBosses||[]).find(b=>b.id===bossId);
  if(!boss) return;
  if(!isSignedIn()) return;
  if(!deckSizeOkOrWarn()) return;
  if(!spendRaidPoint(RAID_POINTS_COST)){
    showToast(TX('dialog.not-enough-raid-points-for-an', {RAID_POINTS_COST, currentRaidPoints: currentRaidPoints()}), 'warn');
    return;
  }
  if(!spendEnergy(ENERGY_COST.onlineRaid)){
    energyShortToast(ENERGY_COST.onlineRaid);
    myCurrencies.raidPoints = (myCurrencies.raidPoints||0) + RAID_POINTS_COST;
    saveCurrencies();
    return;
  }
  const myFightDeck = ownedDeckForMatch(myDeckCounts);
  const engine = makeSimEngine(getCardDefs(), nextMatchRng(), {recordEvents:true, suddenDeathCastles:false});
  const sideOf = id=> id===1?'A':'B';
  const myCharacter = myCastleDef();
  const bossHp = (boss.stats && boss.stats.hqHp) || 200;
  const bossDeck = (boss.stats && boss.stats.deck) || {};
  const bossCharacter = {id:'raid-boss-'+boss.id, name:boss.name, health:brambleHp(bossHp), effects:{}};
  const players = {
    1: engine.newPlayer(1, myFightDeck, myCharacter),
    2: engine.newPlayer(2, bossDeck, bossCharacter),
  };
  const deckTotals = {1: players[1].deck.length, 2: players[2].deck.length};
  const stats = {};
  engine.draw(players[1], 3, 'A', stats, []);
  engine.draw(players[2], 3, 'B', stats, []);
  storyBeforeFight();
  matchState = {engine, players, sideOf, stats, over:false, winner:0, selectedUid:null, log:[], round:1, resolving:false,
    mode:'raidOnline', active:1, turnDone:{1:false,2:false}, awaitingPass:false, deckTotals, speedMult:1,
    raidBoss: boss, leaderDefId: matchLeaderId(), leaderUid: null};
  renderPlay();
}
function deckRefit(){
  const defs = getCardDefs(), was = Object.assign({}, myDeckCounts), r = clampDeckToLimits(was, null), counts = r.counts, inn = {}; if(!r.cut.length || deckDraftActive()) return null;
  const pool = getDraftableIds().filter(id=> defs[id] && !defs[id].locked && id !== myLeaderId && swapEligibleDef(defs[id]) && (!(defs[id].cost > 0) || pitchingUnlocked()) && !pl1SwapNeverOffer(id, defs)).sort((a, b)=> swapStrength(defs[b]) - swapStrength(defs[a]) || a.localeCompare(b));
  for(const c of r.cut) for(let k = c.from - c.to; k > 0; k--){ const fits = id=> (counts[id] | 0) < deckCopyLimit(id, defs) && !deckRankBlockFor(counts, id, defs, deckLeaderIds()), room = swapCostBracket(defs[c.id]);
    const id = pool.find(x=> swapCostBracket(defs[x]) <= room && fits(x)) || pool.find(fits); if(!id) return null; counts[id] = (counts[id] | 0) + 1; inn[id] = (inn[id] | 0) + 1; }
  r.cut.forEach(c=> setDeckCopyPicks(c.id, deckCopyPicks(c.id).slice(0, c.to))); Object.keys(myDeckCounts).forEach(id=> delete myDeckCounts[id]); Object.assign(myDeckCounts, counts); saveMyDeck();
  const say = l=> l.map(([id, n])=> n + ' ' + _t((defs[id] || {}).name || id)).join(', '); showToast(TX('toast.df1-refit', {out: say(r.cut.map(c=> [c.id, c.from - c.to])), in: say(Object.entries(inn))}), 'info'); return {cut: r.cut, in: inn};
}
function startMatch(mode, opts){
  opts = opts || {};
  if(expeditionGuardStart(()=> startMatch(mode, opts))) return;
  const standard = opts.standard != null ? !!opts.standard : (standardFormatOn() && (mode==='ai' || mode==='pc' || mode==='gauntlet'));
  if(standard){
    const sd = loadStandardDeck();
    if(deckTotal(sd)!==DECK_SIZE){ showToast(TX('toast.your-standard-deck-has-cards-it', {v1: deckTotal(sd), DECK_SIZE}), 'warn'); openStandardDeckBuilder(); return; }
    standardMatchActive = true; _stdDefsCache = null;
    return startMatchInner(mode, opts, sd);
  }
  standardMatchActive = false;
  return startMatchInner(mode, opts, null);
}
function noteMatchReturnSpot(){
  try{ const wrap = document.getElementById('appWrap'); if(matchReturnSpot || (wrap && wrap.classList.contains('in-match'))) return;
    const main = document.querySelector('#view-play .conquest-main'), sub = document.querySelector('#playSubBody');
    matchReturnSpot = {tab: currentTab, sub: playSubTab, map: typeof conquestSelectedMap !== 'undefined' ? conquestSelectedMap : null, y: window.scrollY,
      mainTop: main ? main.scrollTop : null, mainLeft: main ? main.scrollLeft : null, subTop: sub ? sub.scrollTop : null}; }catch(e){}
}
function pl2RibbonFill(rib, f, side, pct, prevPct){
  const m = matchState; m._ribPct = m._ribPct || {};
  const was = f.dataset.pl2pct != null ? Number(f.dataset.pl2pct) : (m._ribPct[side] != null ? m._ribPct[side] : (prevPct != null ? prevPct : (isFinite(parseFloat(f.style.width)) ? parseFloat(f.style.width) : pct)));
  m._ribPct[side] = pct; f.dataset.pl2pct = pct.toFixed(2);
  const track = f.parentElement;
  if(reducedMotion() || Math.abs(was - pct) < .05 || !f.animate){ f.style.width = pct.toFixed(1) + '%'; return; }
  f.style.transition = 'none'; f.style.width = pct.toFixed(1) + '%';
  try{ f.getAnimations().forEach(a=> a.cancel()); }catch(e){}
  const easeMs = ribEaseMs((was - pct) / 100 * ((m.players[side === 'A' ? 1 : 2].hq || {}).maxHp || 0));
  f.animate([{width: was.toFixed(2) + '%'}, {width: pct.toFixed(2) + '%'}], {duration: easeMs, easing: 'cubic-bezier(.22,.8,.3,1)'});
  if(pct < was && track){
    let chip = track.querySelector(':scope > .pl2-hp-chip');
    if(!chip){ chip = document.createElement('span'); chip.className = 'pl2-hp-chip'; chip.setAttribute('aria-hidden', 'true'); track.insertBefore(chip, track.firstChild); }
    const from = chip.getAnimations().length ? Math.max(was, parseFloat(getComputedStyle(chip).width) / Math.max(1, track.clientWidth) * 100) : was;
    chip.getAnimations().forEach(a=> a.cancel());
    chip.animate([{width: from.toFixed(2) + '%', opacity: 1}, {width: from.toFixed(2) + '%', opacity: 1, offset: .22}, {width: pct.toFixed(2) + '%', opacity: .85}], {duration: Math.max(640, easeMs + 220), easing: 'cubic-bezier(.45,0,.3,1)', fill: 'forwards'});
  }
}
function renderMatchUI(){
  try{ const aw = document.getElementById('appWrap'); if(aw) aw.classList.toggle('board-mini', boardMiniOn()); }catch(e){}
  try{ if(matchState && !matchState._preloaded) preloadFightAssets(matchState); }catch(e){}
  try{ centreFieldInFs(); }catch(e){}
  try{ requestAnimationFrame(()=>{ try{ fightRailSync(); }catch(e){} }); }catch(e){}
  try{ const mm = matchState; if(mm && !mm.over && dayNightOn(mm)) document.body.dataset.phase = mm.engine.getPhase(); else delete document.body.dataset.phase; }catch(e){}
  try{ window.snapGuardWake && window.snapGuardWake(); }catch(e){}
  const root = document.getElementById('view-play');
  const wrapEl = document.getElementById('appWrap');
  if(wrapEl){
    wrapEl.classList.add('in-match'); document.body.classList.add('bw-in-match'); bwSheetClose();
    wrapEl.classList.toggle('mb2-raid', !!(matchState && matchState.raidFull));
    wrapEl.classList.remove('wide-map');
  }
  exitConquestImmersive();
  const m = matchState, defs = getCardDefs();
  if(!m) return;
  const isPc = m.mode==='pc' || !!m.watch;
  const isAsync = m.mode==='async';
  const isSandbox = m.mode==='sandbox';
  const isTutorial = m.mode==='tutorial';
  const isDungeon = m.mode==='dungeon';
  const isLiveRanked = m.mode==='liveRanked';
  if(isAsync){ if(m.over) clearAsyncMatchState(); else saveAsyncMatchState(); }
  if(RESUMABLE_MODES.has(m.mode)) saveResumeSnapshot();
  if(dbgOn() && (!dbgCur || dbgCur.game !== matchUidOf(m))) dbgJ('start', {round: m.round || 0});
  const activePid = viewerHandPid(m);
  const me = m.players[activePid];
  const p1 = m.players[1], p2 = m.players[2];
  const topLabel = m.watch ? m.watch.names[1] : isLiveRanked ? (m.liveMySeat===2 ? 'You' : 'Opponent')
    : isPc ? 'Player 2' : (isSandbox ? (m.testKit || m.fxLib ? 'Enemies' : 'Enemy (spawn freely)') : 'Enemy');
  const hudOpponentName = m.watch ? m.watch.names.join(' ⚔️ ') : isLiveRanked ? (m.liveOpponentName || 'Opponent')
    : (m.raidBoss && m.raidBoss.name) ? m.raidBoss.name
    : (m.conquestNode && m.conquestNode.name) ? m.conquestNode.name
    : m.opponentName ? m.opponentName
    : isPc ? 'Player 2' : 'Enemy';
  const bottomLabel = m.watch ? m.watch.names[0] : isLiveRanked ? (m.liveMySeat===1 ? 'You' : 'Opponent')
    : isPc ? 'Player 1' : (isSandbox ? (m.testKit || m.fxLib ? 'Your side' : 'Mine (spawn freely)') : 'You');
  const showPassOverlay = isPc && m.awaitingPass && !m.over;
  const showWinModal = m.over && !m.winModalDismissed && !m.coop;
  try{ if(showWinModal && (coachOpen || coachShield)) hideCoachTip(); }catch(e){}
  try{ document.body.classList.toggle('match-ended', !!m.over && m.mode!=='sandbox'); document.body.classList.toggle('ex4-fight', m.mode === 'rogue' && !!(m.rogue && m.rogue.v4));   }catch(e){}
  try{ requestAnimationFrame(()=> syncFightBackdrop(m)); closeGravePeek(); }catch(e){}
  const deckTotals = m.deckTotals || {1:p1.deck.length, 2:p2.deck.length};
  const holdingCard = m.selectedUid!=null;
  const resourcePillsHTML = `
      ${isPc && !m.watch?`<span class="turn-banner">🎮 ${activePid===1?'Player 1':'Player 2'}'s turn to plan</span>`:''}
      ${m.watch ? `<span class="turn-banner live-turn-banner their-turn">⏳ ${escapeHtml(m.watch.names[(m.active || 1) - 1])}</span>` : isLiveRanked?`<span class="turn-banner live-turn-banner ${m.active===m.liveMySeat?'my-turn':'their-turn'}">${m.active===m.liveMySeat?'🎮 Your turn':'⏳ Opponent’s turn'}</span>`:''}
      ${isLiveRanked && m.liveOpponentName && !m.watch ? `<span class="live-opponent-tag" title="Rating ${Math.round(m.liveOpponentRating||1500)}">vs ${escapeAttr(m.liveOpponentName)}</span>` : ''}${standsTagHTML(m)  }
      <!-- 2026-09-22 ("don't use gold anymore. the current symbol that represents gold looks
           like stone anyway!"): the in-match Gold pill is retired — Lumber is now the resource
           that gates card cost (see costOfCard's call sites in bramblewood-engine.js). The out-of-
           match Gold currency (Shop/Forge, myCurrencies.gold, now labeled "Maple Leaves" in the
           UI) is a completely separate system and is untouched by this.
      -->
      <!-- 2026-09-19, per explicit request ("Stone is our T2 resource. Place it on the right of
           lumber."): Lumber and Stone swapped — Lumber (the base/universal resource) now comes
           first, Stone (the tier-2 resource) right after it, matching the intended Lumber->Stone
           ->Metal power ladder. Metal is a separate, out-of-match currency (earned from Conquest
           bosses, spent in the Forge screen) with no live pill here to reorder yet — see the
           reply to this batch of feedback for why that one wasn't touched blind. -->
      ${itemsHudHTML(m)}
    ${bloom2HugePill(m, me)}
    ${(()=>{ const n = m && m.engine && m.engine.actionsPerTurn ? m.engine.actionsPerTurn() : 1; if(n <= 1) return ''; const used = me.playedThisTurn ? n : (me.playsTurn === (m.round||1) - 1 ? (me.playsThisTurn||0) : 0); return `<span class="hud-pill plays-pill" title="Actions per turn: you may play ${n} cards a turn">▶ ${Math.max(0, n - used)}/${n} plays</span>`; })()}
  `;
  const tkKeep = testKitCaptureForRerender(m);
  try{ repaintBoardRects = hasGsap() ? captureBoardCardRects() : null; }catch(e){ repaintBoardRects = null; }
  const keptRows = (m.over || PERF4_KEEP_DOM) ? BOARD_ROW_IDS.map(id=> document.getElementById(id)).filter(el=> el && el.__bwMatch === m && el.children.length) : [];
  const keptLog = PERF4_KEEP_DOM && m.log.length < 200 ? document.getElementById('battleLog') : null; const keepLog = !!(keptLog && keptLog.__bwMatch === m && keptLog.dataset.pinWired);
  const keptFx = [...document.querySelectorAll('#battlefieldInner > .fx9-cam')];
  root.innerHTML = `
    <!-- 2026-09-29, per explicit request ("Put this top banner UI onto the top right corner of
         the same level as the Deck and enemy castle row."): the opponent tag + utility buttons
         (fast-forward, fullscreen, settings, quit) used to live at the right end of .hud, its own
         full-width row sitting above the castle/deck row with a lot of empty space under it. Moved
         into .top-play-row itself (see .top-row-controls below, pushed to the far right via
         margin-left:auto) so they share the castle/deck row's own vertical band instead of
         claiming a whole separate one. -->
    <div class="top-play-row">
      ${matchCastleTileHTML(castleCharOf(m, 2), (m.resolving && m.displayHqHp && m.displayHqHp.B != null) ? m.displayHqHp.B : p2.hq.hp, p2.hq.maxHp, 'B', topLabel)}
      <div class="deck-widget hq-tile ${(p2.deck||[]).length ? cardBackClass('unit', 2)   : 'is-empty'}" id="deckWidgetTop" style="${deckPileStyle((p2.deck||[]).length)}">
        ${deckFaceHTML(p2)}${fieldResSideHTML(m, false)}
        ${enemyHandCountHTML(p2)  }
        ${(p2.graveyard||[]).length ? `<button type="button" class="grave-peek-badge" data-grave-peek="2" title="Enemy Graveyard: ${p2.graveyard.length} card${p2.graveyard.length===1?'':'s'}. Tap to see them." aria-label="Enemy Graveyard, ${p2.graveyard.length} cards">💀 ${p2.graveyard.length}</button>` : ''  }
        ${(p2.exile.length>0||p2.echoes>0)?`<div class="removal-badge" role="button" tabindex="0" data-grave-peek="2" title="Removal Zone: ${p2.exile.length} card${p2.exile.length===1?'':'s'}. Echoes: ${p2.echoes||0}.">🌫 ${p2.exile.length}${p2.echoes?` · 🕯️ ${p2.echoes}`:''}</div>`:''}
      </div>
      ${fieldCondCardHTML(m)}${fieldEffectCardHTML(m)}
      <div class="top-right-stack">
      <div class="top-row-controls">
        <span class="hud-opponent-tag" title="Who you're facing this match">${m.watch ? '' : '🎯 vs '}${escapeHtml(hudOpponentName)}</span>${m.refDeck ? `<span class="hud-ref-tag" style="font-size:10.5px; font-weight:800; letter-spacing:.04em; padding:1px 6px; border-radius:6px; border:1.5px solid currentColor; color:var(--gold, #b8860b); white-space:nowrap; align-self:center;" title="${escapeAttr(m.refDeck.multi || m.refDeck.pick ? TX('ui.ref5-dealt', {name: m.refDeck.label || ''}) : TX('ui.pref-ref-tag-tip', {name: m.refDeck.label || ''}))}">${escapeHtml(TX('ui.pref-ref-tag'))}</span>` : ''  }
        <button class="btn small" id="ffBtn" title="${ffBtnTitle(m.speedMult)}" aria-label="Playback speed">${ffBtnLabel(m.speedMult)}</button>
        <button class="btn small" id="battleLogHudBtn" title="Battle log" aria-label="Battle log">📜</button>
        <button class="btn small" id="fsBtn" title="${document.fullscreenElement?'Exit full screen':'Play full screen'}" aria-label="${document.fullscreenElement?'Exit full screen':'Play full screen'}">${document.fullscreenElement?'⤡':'⤢'}</button>
        ${hudSettingsWidgetHTML()}
        ${m.puzzle ? `<button class="btn small" id="pzRetryBtn" aria-label="${escapeAttr(TX('ui.pz-f-retry'))}" onclick="pzFightStart(matchState.puzzle)">↻<span class="trc-lbl"> ${escapeHtml(TX('ui.pz-f-retry'))}</span></button>` : ''  }${FORFEIT_MODES.has(m.mode) && !m.over ? `<button class="btn small" id="forfeitMatchBtn" title="Give up this match — it counts as a loss" aria-label="Forfeit">🏳️<span class="trc-lbl"> Forfeit</span></button>` : ''}${adminModeEnabled && !m.over && m.mode!=='sandbox' ? `<button class="btn small admin-win-btn" id="adminWinBtn" title="Admin: win this battle now" aria-label="Auto-win">👑<span class="trc-lbl"> Auto-win</span></button>` : ''}${adminModeEnabled && !m.fxLib && m.mode!=='sandbox' ? `<button type="button" class="btn small admin-edit-btn${m._editMode ? ' is-on' : ''}" id="adminEditModeBtn" role="switch" aria-checked="${!!m._editMode}" title="${escapeAttr(TX('ui.ui3-edit-mode-tip'))}">✏️<span class="trc-lbl"> ${escapeHtml(TX('ui.ui3-edit-mode'))}</span></button>` : ''}${autoplayAllowed(m) && !m.over ? `<button class="btn small autoplay-btn${m.autoplay ? ' is-on' : ''}" id="autoplayBtn" aria-pressed="${!!m.autoplay}" title="${m.autoplay ? 'Stop auto-play and take over' : TX('ui.rw-autoplay-tip')  }" aria-label="${m.autoplay ? 'Auto-play on' : 'Auto-play'}">${autoplayBtnInner(m.autoplay)}</button>` : ''}
        <button class="btn small" id="quitMatchBtn" aria-label="${isAsync?'Save & Exit':'Quit'}" ${isTutorial?'title="Leave the tutorial for now — continue it any time from Home"':`title="${isAsync?'Save & Exit':'Quit'}"`}><span class="trc-ico" aria-hidden="true">${isAsync?'💾':'🚪'}</span><span class="trc-lbl">${isAsync?'Save & Exit':'Quit'}</span></button>
      </div>
      ${'' 
}
      </div>
    </div>
    <div class="battlefield ${ui23DarkLevel(m) ? 'bf-lantern bf-dark-' + ui23DarkLevel(m) : ''} ${battlefieldMapClass(m)} ${(()=>{ const tr = terrainOfMatch(m); return tr ? `terrain-on terrain-${tr.t ? tr.t.biome : "ash"}${Number(tr.rules.eruption) > 0 ? " volcanic" : ""}` : ""; })()} ${matchIsRainy(m) ? 'is-raining' : ''} ${suddenDeathSky(m) ? 'sudden-death' : ''} ${isWetField(m) ? 'wet-field' : ''}" id="battlefieldEl">
      ${flairLairMatch(m) ? '<div class="fl1-vignette" aria-hidden="true"></div>'   : ''}
      <i class="bf-frame" aria-hidden="true"></i>${''  }
      ${hpRibbonHTML(m, 'B', topLabel)}
      <div class="battlefield-inner" id="battlefieldInner" style="${(()=>{ const t = battlefieldTransformCSS(); return t ? `transform:${t}` : ''; })()}">
        ${reserveRowsOf(m) >= 2 ? `<div class="board-row reserve-row enemy${m.raidFull ? ' raid-rows' : m.coop ? ' coop-rows' : ''}" id="resEnemy2" data-respid="2" data-resrow="2"></div>` : ''}${reserveRowsOf(m) >= 1 ? `<div class="board-row reserve-row enemy${m.raidFull ? ' raid-rows' : m.coop ? ' coop-rows'   : ''}" id="resEnemy1" data-respid="2" data-resrow="1"></div>` : ''}
        <div class="board-row enemy" id="rowEnemy"></div>
        <div class="battlefield-divider"${isTutorial ? ` data-yard="${escapeAttr(TX('ui.tut-yard'))}"` : ''}>${bfPillsHTML(m)  }</div>
        <div class="board-row mine" id="rowMine"></div>
        ${reserveRowsOf(m) >= 1 ? `<div class="board-row reserve-row mine${m.raidFull ? ' raid-rows' : m.coop ? ' coop-rows' : ''}" id="resMine1" data-respid="1" data-resrow="1"></div>` : ''}${reserveRowsOf(m) >= 2 ? `<div class="board-row reserve-row mine${m.raidFull ? ' raid-rows' : m.coop ? ' coop-rows' : ''}" id="resMine2" data-respid="1" data-resrow="2"></div>` : ''}
      </div>
      ${hpRibbonHTML(m, 'A', bottomLabel)}
      <svg class="facing-svg" id="facingSvg" aria-hidden="true"></svg>
      ${ ''}${fieldEffectOf(m)==='frozen' && fxAtLeast('low') ? `<div class="field-snow frost-lv${frostLevelOf(m)}" aria-hidden="true">${'<i></i>'.repeat((fxAtLeast('high') ? 2 : 1) + (frostLevelOf(m) >= 2 ? 1 : 0))}</div>` : ''}
      ${fieldOverlayHTML(fieldEffectOf(m))}
    </div>
    <div class="hud">${resourcePillsHTML}${eng23BrambleActsHTML(m)  }</div>
    <div class="bottom-play-row${document.querySelector('.bottom-play-row.is-turn-played') ? ' is-turn-played' : ''}" style="${Object.entries(handVars).map(([k, v])=> k + ':' + v).join(';')}">
      ${matchCastleTileHTML(castleCharOf(m, 1), (m.resolving && m.displayHqHp && m.displayHqHp.A != null) ? m.displayHqHp.A : p1.hq.hp, p1.hq.maxHp, 'A', bottomLabel)}
      <div class="deck-widget hq-tile ${(p1.deck||[]).length ? cardBackClass('unit', 1) : 'is-empty'}" id="deckWidgetBottom" style="${deckPileStyle((p1.deck||[]).length)}">
        ${deckFaceHTML(p1)}${fieldResSideHTML(m, true)}
        ${(p1.exile.length>0||p1.echoes>0)?`<div class="removal-badge is-mine" role="button" tabindex="0" data-open-exile="1" data-can-cast="${p1.exile.some(e=> m.engine.canCastFromExile && m.engine.canCastFromExile(p1, e.defId)) ? 1 : 0}" title="Removal Zone: ${p1.exile.length} card${p1.exile.length===1?'':'s'}. Echoes: ${p1.echoes||0}.">🌫 ${p1.exile.length}${p1.echoes?` · 🕯️ ${p1.echoes}`:''}</div>`:''}
      </div>
      <div id="leaderWidgetWrap">${leaderWidgetHTML(m)}</div>
      <div class="hand-strip" id="handStrip"></div>
      <!-- 2026-10-06 (user: "the graveyard should become its own field on the right"): a card-sized
           pile at the end of your row, mirroring the Deck on the left. Drop or tap a card here to pitch it. -->
      <div class="discardzone graveyard-pile hq-tile ${holdingCard && pitchAllowedIn(m)?'is-holding':''}" id="dropDiscard" title="${escapeAttr(pitchAllowedIn(m) ? discardZoneTitle(holdingCard ? (me.hand.find(c=>c.uid===m.selectedUid)||{}).defId : null) : 'Your Graveyard: units that fall end up here.')}">${holdingCard && pitchAllowedIn(m)  
        ? `<span class="dz-ico">🗑</span><span>Discard</span><span class="dz-sub">${(()=>{ const hc = me.hand.find(c=>c.uid===m.selectedUid); return hc ? pitchYieldPreviewHTML(hc.defId) : ''; })()}</span>`
        : `<span class="dz-ico">💀</span><span>Graveyard</span><span class="dz-sub">${me.graveyard.length}</span>`}</div>
      ${!showPassOverlay && !isSandbox && !m.over && !m.watch ? `<!-- 2026-10-17 (user: "Pass on the right of Discard."): now after the Graveyard/Discard pile, at the row's right end.
           2026-10-17 (user: "Remove the pass button when i do post-battle analysis. since i already won."): gone once the match is
           over (won or lost), on the results and while you look over the board after; the next match renders it again.
           2026-10-16 (user: "Move the pass turn button to the same row as the deck, centered, then simplify to just "Pass". Then
           make it look more squarish - decrease the corner radius."): it sits in the deck's row, centred in the room before the
           Graveyard (on a phone, between the Deck and the Graveyard), and just says Pass. -->
      <div class="skipzone compact in-deck-row" id="skipZone" title="Pass: end your turn without playing a card"><span class="dz-ico">⏭</span>${m.resolving?'…':'Pass'}</div>` : ''}
    </div>
    ${showPassOverlay ? `
    <div class="pass-overlay">
      <div class="pass-card">
        <div class="pass-ico">🔁</div>
        <h2>Pass the device to Player ${activePid}</h2>
        <p>Player ${activePid===1?2:1}'s cards stay hidden until they hand it back. Once Player ${activePid} has the device, tap ready to see your hand.</p>
        <button class="btn primary big" id="passReadyBtn">I'm Player ${activePid} — Ready</button>
      </div>
    </div>` : isSandbox ? (m.fxLib ? '' : m.testKit ? testKitPanelHTML() : sandboxPanelHTML(m)) : `
    <div class="drop-row" id="dropRow">
      <!-- 2026-09-26, per explicit request ("Remove the <-> controls in the bottom - unneeded
           now [because] dragging and dropping directly on the field [already works]"): confirmed
           via wireBattlefieldPan's own direct-to-battlefield drop handler (ownRow's dragover/drop,
           further below in this file) that dropping a card straight onto the player's own board
           row already fully supports left/right/center placement by cursor position — the
           dedicated ◀/▶ buttons here were a genuinely redundant second way to do the same thing.
           The ONE thing they also covered that dragging doesn't — tap-to-arm-a-card-then-tap-a-
           side, the documented fallback for touch/keyboard-only play (see wireDropZones' own
           header comment) — is preserved by giving the battlefield row itself an equivalent click
           handler (see wireBattlefieldPan's ownRow 'click' listener) rather than dropped along
           with the buttons. -->
      <!-- Skip Turn: moved into the deck's row (2026-10-16, see bottom-play-row above). -->
    </div>`}
    <!-- 2026-09-25 fix (explicit report: "things are not aligned... elements should feel like
         they were meant to be full screen... not things poking at the btm. The txn log can be
         hidden away instead" — the Battle Log wasn't the "txn log" being called out, but it WAS,
         concretely, the actual thing poking off the bottom of the screen in every real match
         screenshot taken while investigating that report: a permanent, always-expanded panel of
         scrolling text below everything else a player actually interacts with each turn. Made it
         collapsed by default (battleLogOpen, a module-level flag
         elsewhere in this file) — the header is now a real button that expands it back open on
         request, same information, just not claiming permanent screen space nobody asked for. The
         underlying #battleLog div and its content are untouched either way (renderLogLine still
         appends to it exactly as before) — collapsed just means the CSS hides it, so reopening
         later shows this round's log intact rather than a wiped one. -->
    <div class="panel battle-log-panel ${battleLogOpen?'':'collapsed'}">
      <h2 class="battle-log-toggle" id="battleLogToggle" role="button" tabindex="0" style="font-size:14px; cursor:pointer; display:flex; align-items:center; justify-content:space-between; margin:0;">
        <span>Battle Log</span><button type="button" class="battle-log-x" id="battleLogClose" aria-label="Close the battle log" title="Close">✕</button><span class="battle-log-chevron">${battleLogOpen?'▾':'▸'}</span>
      </h2>
      <div class="battle-log" id="battleLog"></div>
    </div>
    ${m.over && m.winModalDismissed && !isTutorial ? `<div class="wl-reopen"><button type="button" class="btn primary" id="wlReopenBtn">🏆 Back to the results</button></div>` : ''}
    ${showWinModal ? `
    <div class="pass-overlay winloss-overlay" role="dialog" aria-modal="true">
      <div class="pass-card winloss-card ${(!isPc && (m.winner===1 || m.raidFull)) ? 'is-glory' : (!isPc && !isTutorial && m.winner===2) ? 'is-fallen' : ''} ${isTutorial ? 'is-tutorial' : ''} ${m.raidFull ? 'is-raid' + (m.winner===1 ? ' is-absolute' : '') : ''}${!isPc && isBossResults(m) ? ' is-boss' : ''  }${!isPc && isTowerResults(m) ? ' is-tower' : ''  }">
        ${isTutorial ? '' : `<div class="wl-corner">
          <button class="wl-corner-btn" id="wlBackBtn" title="Close this and look at the final board" aria-label="See the board">👀</button>
          <button class="wl-corner-btn" id="wlQuitBtn" title="${m.mode==='conquest' ? 'Back to the map' : (m.mode==='raidOnline'||m.mode==='raidOffline') ? 'Back to the raid' : 'Leave'}" aria-label="${m.mode==='conquest' ? 'Back to the map' : (m.mode==='raidOnline'||m.mode==='raidOffline') ? 'Back to the raid' : 'Leave'}">✕</button>
        </div>`}
        ${!isPc && m.winner === 1 ? bossWinArtHTML(m) : ''}${!isPc && isBossResults(m) ? bossEmbersHTML() : ''}${(!isPc && (m.winner===1 || m.raidFull)) ? '<div class="wl-rays-clip" aria-hidden="true"><div class="wl-rays"></div></div>' : (!isPc && !isTutorial && m.winner===2) ? `<div class="wl-dusk" aria-hidden="true">${Array.from({length:10}, (_, k)=> `<i style="left:${(k*29+7)%100}%; animation-delay:-${(k*0.9).toFixed(1)}s; animation-duration:${(7 + (k*1.7)%5).toFixed(1)}s"></i>`).join('')}</div>` : ''}
        ${!isPc && !isTutorial ? rewardXpBarHTML(m) : ''  }<div class="pass-ico">${m.raidFull ? (m.winner===1 ? '👑' : '⚔️') : m.winner===0?'🤝':(isPc?'🏆':(m.winner===1?'🎉':'💀'))}</div>
        <h2 class="wl-title">${m.raidFull ? (m.winner===1 ? 'Absolute Victory!' : 'Raid complete!')   : m.winner===0?'Draw!':m.watch?escapeHtml(TX('ui.multi2-wins', {name: m.watch.names[m.winner - 1]})):isPc?`Player ${m.winner} Wins!`:isTutorial?tutorialWinLossTitle(m):(m.winner===1?winTitle(m):lossTitle(m))}</h2>
        ${gloryBadgesHTML(m)}${!isPc && isTowerResults(m) ? towerAscentHTML(m) : ''}${lossRankHeadlineHTML(m)}${rankLessonHTML(m)}
        ${isTutorial?tutorialWinLossSubtitleHTML(m):''}
        ${storyResultsHTML(m)  }
        ${m.endReason ? `<p class="winloss-reason">${({surrender:`🏳️ ${escapeHtml(m.opponentName || (m.conquestNode && m.conquestNode.name) || 'The enemy')} surrendered — out of moves.`, drawOffer:'🤝 You accepted the draw offer.', forfeit:'🏳️ You forfeited.', stalled:'Nobody had anything left to play and the board stopped changing.', cap:`Turn ${DRAW_ROUND_CAP} reached — the match is a draw.`, raidTime: m.coop ? `⏳ ${escapeHtml(TX('ui.ar3-floor-time'))}` : `⏳ Turn ${m.raidRoundCap}: the ${escapeHtml(m.opponentName||'boss')} sinks back into the deep.`})[m.endReason]||''}</p>` : ''}
        ${matchStatsHTML(m)}
        ${m.raidersTook ? raidersTookHTML(m) : ''  }
        ${m.proFight ? `<p class="wl-pro-note">🏆 ${escapeHtml(TX('ui.pro-result', {key: m.proFight}))}</p>` : m.refDeck ? `<p class="wl-pro-note">🎯 ${escapeHtml(TX('ui.pref-result', {name: m.refDeck.label || ''}))}</p>` : ''  }${m.towerRefunded ? `<p class="wl-raiders wl-tower-refund">${escapeHtml(TX('results.tower-refunded', {n: m.towerRefunded}))}</p>` : ''}${m.towerReplay && m.winner===1 ? `<p class="wl-tower-replay">${escapeHtml(TX('results.tower-replay'))}</p>` : ''  }
        ${m.dungeonOutcome && m.dungeonOutcome.lost ? `<p class="wl-raiders wl-dkey-lost">${TX('results.dungeon-climb-resets', {floor: m.dungeonOutcome.floor, best: m.dungeonOutcome.best})  }</p>` : ''  }
        ${m.mode==='rogue' ? expResultRunHTML(m)   : (!isPc && !isTutorial && m.winner===2 && !m.duel  ) ? lossTipHTML(m) + (m.hint1 ? '' : defeatQuoteHTML(m))   : ''}
        ${m.watch ? standsStayHTML(m) : m.duel ? duelNextHTML(m) : ''  }<div class="winloss-actions">
          ${nextBattleButtonHTML(m)}
          <button class="btn ${(m.nextBattle || m.openedMap) && m.winner===1 && !isTutorial ? '' : 'primary'} big" id="wlPrimaryBtn" ${playAgainEnergyAttrs(m)}>${m.watch ? escapeHtml(TX('ui.ar3-leave')) : isTutorial?(m.winner===1?((m.tutorialStage||1)>=2 ? 'Claim Rewards' : (m.tutorialReplay || m.adminTest) ? 'Part 2 ▶' : loadTutorialDone() ? 'Back to the map' : 'Claim Rewards'):'Try Again'):m.mode==='rogue'?escapeHtml(TX('ui.ui27-continue'))  :isDungeon?(m.dungeonRunComplete?'Claim Rewards':(m.dungeonRunFailed?'Return to Arena':'Next Fight')):((!isPc && m.winner===2)?'↻ Try again':'↻ Play again') + (m.mode==='pvp' ? ' <small class="wl-cost wl-ticket" title="Costs one PvP ticket">−1 🎟️</small>' : m.mode==='conquest' && m.winner!==1 && m.conquestNode && freeRetry(m.conquestNode.mapId, {key: m.conquestNode.nodeId}) ? ' <small class="wl-cost">Free</small>'   : '')}</button>
          ${m.mode==='conquest' && !isTutorial && !(m.openedMap && m.winner===1)   ? `<button class="btn ghost" id="uxgMapBtn">${escapeHtml(_t('Back to the map'))}</button>`   : ''}
          ${isTutorial && m.winner===1 && (m.tutorialStage||1) < 2 && (m.tutorialReplay || m.adminTest) ? `<button class="btn big" id="wlTutMapBtn" title="Back to the map (your rewards are kept)">🗺️ Back to the map</button>` : ''}
          ${isTutorial && m.winner!==1 && !m.adminTest ? `<div class="winloss-secondary"><button class="btn ghost" id="wlSkipTutBtn" title="Finish the tutorial now with the starter deck">Skip the tutorial</button></div>` : ''}

        </div>
      </div>
    </div>` : ''}
  `;
  root.classList.remove('testkit-mode');
  if(m.testKit) testKitArrangeLayout(root, tkKeep);
  root.classList.remove('fxlib-mode'); if(m.fxLib) fxlArrangeLayout(root);
  const quitBtn = document.getElementById('quitMatchBtn'); if(quitBtn) quitBtn.addEventListener('click', isAsync ? saveAndExitAsyncMatch : (isTutorial ? quitTutorialToHome : (RESUMABLE_MODES.has(m.mode) && !m.over ? leaveMatchResumable : endMatch)));
  const forfeitBtn = document.getElementById('forfeitMatchBtn'); if(forfeitBtn) forfeitBtn.addEventListener('click', forfeitMatch);
  { const aw = document.getElementById('adminWinBtn'); if(aw) aw.addEventListener('click', adminAutoWin); }
  { const eb = document.getElementById('adminEditModeBtn'); if(eb) eb.addEventListener('click', ()=>{ const m2 = matchState; if(!m2) return; m2._editMode = !m2._editMode;
      eb.classList.toggle('is-on', m2._editMode); eb.setAttribute('aria-checked', String(m2._editMode)); document.body.classList.toggle('bw-battle-edit', m2._editMode);
      showToast(m2._editMode ? TX('ui.ui3-edit-mode-on') : TX('ui.ui3-edit-mode-off'), 'ok'); }); }
  document.body.classList.toggle('bw-battle-edit', !!(m._editMode && adminModeEnabled));
  if(showWinModal){ const h = document.getElementById('toastHost'); if(h && h.firstElementChild){ h.classList.add('at-top'); stackSync(); setTimeout(stackLater, 700);   } }
  if(showWinModal) lockResultButtonsUntilRecorded(m);
  { const ap = document.getElementById('autoplayBtn'); if(ap) ap.addEventListener('click', ()=>{ const m2 = matchState; if(!m2) return; m2.autoplay = !m2.autoplay;
      ap.classList.toggle('is-on', m2.autoplay); ap.setAttribute('aria-pressed', String(m2.autoplay)); ap.innerHTML = autoplayBtnInner(m2.autoplay); ap.setAttribute('aria-label', m2.autoplay ? 'Auto-play on' : 'Auto-play'); fitTopRowControls(); if(m2.autoplay) autoplayStep(); }); }
  wireLeaderWidget();
  fitTopRowControls();
  try{ castleShieldSync('A'); castleShieldSync('B'); }catch(e){}
  try{ syncNightVeil(m); }catch(e){}
  try{ syncSceneFx(document.getElementById('battlefieldEl')); }catch(e){}
  try{ syncSlotInk(document.getElementById('battlefieldEl')); }catch(e){}
  try{ syncDarkVeil(m); }catch(e){}
  try{ if(!m.over && (m.round || 1) <= 1) castleFoeMoment('start'); }catch(e){}
  wireHudChrome();
  const myDeckWidget = document.getElementById(activePid===2 ? 'deckWidgetTop' : 'deckWidgetBottom');
  if(myDeckWidget){
    myDeckWidget.classList.add('is-clickable'); myDeckWidget.setAttribute('role','button'); myDeckWidget.tabIndex = 0;
    myDeckWidget.setAttribute('aria-label', 'Your deck: see the cards left');
    myDeckWidget.onclick = ()=> openMatchDeckView(activePid);
    myDeckWidget.onkeydown = e=>{ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); openMatchDeckView(activePid); } };
  }
  (function wireDeckHoverReveal(){
    const mine = activePid;
    const widgets = [
      { el: document.getElementById('deckWidgetTop'), pid: 2, player: p2, label: topLabel },
      { el: document.getElementById('deckWidgetBottom'), pid: 1, player: p1, label: bottomLabel },
    ];
    widgets.forEach(w=>{
      if(!w.el) return;
      const res = ()=>{ const pl = w.player, pills = sideResourcePillsHTML(m, pl, false);
        return `<div class="ctt-kind">✋ ${pl.hand.length} in hand</div>` + (pills ? `<div class="ctt-kind pl2-tip-res">${pills.replace(/ id="[^"]*"/g, '')}</div>` : `<div class="ctt-kind">🪵 0</div>`); };
      const countLine = ()=> `<div class="ctt-title">${escapeHtml(w.label)} Deck</div><div class="ctt-kind">🃏 ${w.player.deck.length}/${deckTotals[w.pid]} cards left</div>` + (w.pid !== mine ? res() : '');
      const isMine = w.pid===mine;
      const tier1 = isMine ? ()=> countLine() + `<div class="dht-hint">Hold Shift for the breakdown</div>` : countLine;
      const tier2 = isMine ? ()=> countLine() + deckBreakdownHTML(w.player.deck, defs) : countLine;
      attachTieredHoverReveal(w.el, tier1, tier2);
    });
  })();
  const ffBtn = document.getElementById('ffBtn');
  if(ffBtn){
    const steps = speedSteps();
    if(!m._speedInit){ m._speedInit = true; const keep = keptSpeed(); if(keep && m.speedMult === 1){ const k2 = speedFallback(keep, steps); m.speedMult = k2;   } try{ speedUnlockBanner(m, ffBtn); }catch(e){}   }
    ffBtn.innerHTML = ffBtnLabel(m.speedMult); ffBtn.title = steps.length > 1 ? ffBtnTitle(m.speedMult) : TX('ui.fh1-speed-when');
    if(steps.length < 2) ffBtn.setAttribute('aria-disabled', 'true');
    const stepSpeed = dir=>{
      const st = speedSteps(); if(st.length < 2){ try{ denyShake(ffBtn); }catch(e){} battleToast(TX('ui.fh1-speed-when'), 'info', 'speed'); return; }
      const idx = st.indexOf(m.speedMult);
      m.speedMult = st[((idx<0?0:idx) + dir + st.length) % st.length];
      ffBtn.innerHTML = ffBtnLabel(m.speedMult);
      ffBtn.title = ffBtnTitle(m.speedMult); syncFightTimeScale(m);
      if(speedKeeps()) try{ localStorage.setItem(SPEED_KEEP_KEY, String(m.speedMult)); }catch(e){}
    };
    let lpTimer = 0, lpFired = false;
    ffBtn.addEventListener('click', e=>{ if(lpFired){ lpFired = false; return; } stepSpeed(e.shiftKey ? -1 : 1); });
    ffBtn.addEventListener('pointerdown', e=>{ if(e.pointerType === 'mouse') return; clearTimeout(lpTimer); lpFired = false;
      lpTimer = setTimeout(()=>{ lpFired = true; stepSpeed(-1); try{ navigator.vibrate && navigator.vibrate(12); }catch(_){} }, 500); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev=> ffBtn.addEventListener(ev, ()=> clearTimeout(lpTimer)));
    ffBtn.addEventListener('contextmenu', e=> e.preventDefault());
  }
  const fsBtn = document.getElementById('fsBtn');
  if(fsBtn) fsBtn.addEventListener('click', ()=>{
    if(document.fullscreenElement){ document.exitFullscreen(); }
    else if(document.documentElement.requestFullscreen){ document.documentElement.requestFullscreen().catch(()=>{}); }
    else { document.documentElement.classList.toggle('is-fs'); centreFieldInFs(); }
  });
  const passBtn = document.getElementById('passReadyBtn');
  if(passBtn) passBtn.addEventListener('click', ()=>{ m.awaitingPass = false; renderMatchUI(); });
  { const wlReopen = document.getElementById('wlReopenBtn'); if(wlReopen) wlReopen.addEventListener('click', ()=>{ m.winModalDismissed = false; renderMatchUI(); }); }
  if(showWinModal){
    try{ syncRewardXpBar(); }catch(e){}
    try{ window.hideCardPop && window.hideCardPop(); }catch(e){}
    if(!m.winCelebrated){
      m.winCelebrated = true;
      const worthCelebrating = m.winner!==0 && (isPc || m.winner===1);
      try{ fxHook('resultsShown', document.querySelector('.winloss-card'), m); }catch(e){}
      if(worthCelebrating && window.starFallVfx) starFallVfx.celebrate(null, 5);
      if(!isPc && m.winner!==0){ const bank = m.winner===1 ? 'castleOnWin' : 'castleOnLoss'; requestAnimationFrame(()=> requestAnimationFrame(()=>{ if(matchState === m && !document.querySelector('.winloss-overlay')  ) maybeSpeakHQ('A', bank, {force:true}); })); }
    }
    const skipTut = document.getElementById('wlSkipTutBtn');
    if(skipTut) skipTut.addEventListener('click', ()=>{
      const pick = m.tutorialFaction || loadFactionChoice() || 'both', part2 = (m.tutorialStage||1) >= 2;
      endMatch();
      if(part2 && !loadTutorial2Done()){ saveTutorial2Done(); }
      const firstTime = claimTutorialWin(pick);
      conquestSelectedMap = 'm1'; conquestSelectedNodeKey = null; playSubTab = 'conquest';
      switchTab('play');
      if(firstTime) showToast(TX('toast.tutorial-skipped-your-starter-deck-is'), 'ok');
    });
    { const tb = document.getElementById('wlTutMapBtn'); if(tb) tb.addEventListener('click', ()=>{ const pick = m.tutorialFaction || loadFactionChoice() || 'both', first = !loadTutorialDone() && !m.adminTest && !m.tutorialReplay;
      endMatch(); if(first){ try{ claimTutorialWin(pick); }catch(e){} }
      conquestSelectedMap = loadTutorial2Done() ? 'm1' : 'mtut'; conquestSelectedNodeKey = null; playSubTab = 'conquest'; switchTab('play'); if(!loadTutorial2Done()) try{ guideToTutorial2(); }catch(e){} }); }
    document.getElementById('wlPrimaryBtn').addEventListener('click', ()=>{
      const mode=m.mode;
      if(mode==='tutorial' && m.winner===1) fxHook('claimBurst', document.getElementById('wlPrimaryBtn'));
      if(mode==='tutorial'){
        const won = m.winner===1;
        const stage = m.tutorialStage || 1;
        const pick = m.tutorialFaction || loadFactionChoice() || 'both';
        const replay = !!m.tutorialReplay, adminTest = !!m.adminTest;
        endMatch();
        if(!won){ beginTutorialStage(stage, {replay, adminTest}); return; }
        const toMap = (msg)=>{ conquestSelectedMap = 'm1'; conquestSelectedNodeKey = null; playSubTab = 'conquest'; switchTab('play'); if(msg) showToast(msg, 'ok'); };
        if(stage === 1){
          if(adminTest){ beginTutorialStage(2, {replay, adminTest}); return; }
          if(replay){ toMap(); return; }
          if(!loadTutorialDone()){ claimTutorialWin(pick); toMap(); popTutorialRewardStep(()=> openStarterDeckStep(pick, ()=>{ guideToTutorial2(); })); }
          else if(replay && loadTutorial2Done()) beginTutorialStage(2, {replay});
          else { toMap(); if(!loadTutorial2Done()) guideToTutorial2(); }
          return;
        }
        const first = !loadTutorial2Done() && !adminTest;
        if(first) saveTutorial2Done();
        const after = ()=>{
          if(first && pick === 'both'){ try{ const bonus = (tutorialCfg && tutorialCfg.bothBonus) || STARTER_CFG_DEFAULT.bothBonus, b = getCardDefs()[bonus];
            if(b){ unlockCardForPlayer(b.id, 'tutorialBonus'); setTimeout(()=> showToast(TX('toast.for-choosing-both-joins-your-collection', {name: b.name}), 'ok'), 2600); }
            setTimeout(()=>{ try{ playDialogue('both_peace'); }catch(e){} }, 4200); }catch(e){} }
          if(first){ let tw = 0; const twGo = ()=>{ try{ if(matchState) return; if(++tw < 60 && (storyWindowUp() || document.querySelector('#toastHost .toast') || mapTitleHold() || window.__pl2MapReturnBusy)) return setTimeout(twGo, 400); playDialogue('training_wheels_off', {stage:true, once:true}); }catch(e){} }; setDialogueFlag('tw:pending', true); setTimeout(twGo, 900); }
        };
        const onToMap = ()=>{ toMap(null); after(); };
        if(first) popTutorialRewardStep(()=> openDeckTopUpStep(tutorialRewards2(pick, true  ), onToMap), onToMap); else onToMap();
        return;
      }
      if(mode==='rogue'){ expView = 'play'; playSubTab = 'expedition'; endMatch(); return; }
      if(mode==='dungeon'){
        const continueRun = !m.dungeonRunComplete && !m.dungeonRunFailed;
        endMatch();
        if(continueRun) startDungeonFight();
        return;
      }
      if(mode==='conquest' && m.proFight){ const key = m.proFight; endMatch(); startProFight(key); return; }
      if(mode==='conquest' && m.conquestNode){ const cn = m.conquestNode, bm = m.battleMode; endMatch(); holdPacksForReplay(); if(!startConquestMatch(cn.mapId, cn.nodeId, bm ? {battleMode: bm} : undefined)) packHoldForReplay = 0; return; }
      if(mode==='raidOffline'){ const again = raidReplayPart(m); playSubTab = 'raid'; endMatch(); if(again){ holdPacksForReplay(); again(); } return; }
      if(m.watch) return endMatch(); if(mode==='liveRanked'){ const d = m.duel, fr = m.liveFriendly; if(d) return duelNextPlain(m); endMatch(); if(fr) switchTab('friends'); else findLiveRankedMatch(); return; }
      endMatch(); holdPacksForReplay(); if(mode==='sandbox') startSandboxMatch(); else startMatch(mode);
    });
    const wlBackBtn = document.getElementById('wlBackBtn'); if(wlBackBtn) wlBackBtn.addEventListener('click', ()=>{ m.winModalDismissed = true; renderMatchUI(); });
    const wlNext = document.getElementById('wlNextBattleBtn');
    if(wlNext) wlNext.addEventListener('click', ()=>{
      const nb = m.nextBattle; if(!nb) return;
      if(m.mode==='tutorial'){
        const firstTime = claimTutorialWin(m.tutorialFaction || loadFactionChoice() || 'both');
        if(firstTime){ endMatch(); leavesRevealToMap(); return; }
      }
      endMatch(); holdPacksForReplay();
      conquestSelectedMap = nb.mapId; playSubTab = 'conquest';
      if(!startConquestMatch(nb.mapId, nb.key, {stage:true})){ packHoldForReplay = 0; conquestSelectedNodeKey = nb.key; switchTab('play'); }
    });
    ['uxgMapBtn', 'wlNextMapBtn'].forEach(id=>{ const mb = document.getElementById(id); if(mb) mb.addEventListener('click', ()=>{ const q = document.getElementById('wlQuitBtn'); if(q) q.click(); }); });
    const wlQuitBtn = document.getElementById('wlQuitBtn'); if(wlQuitBtn) wlQuitBtn.addEventListener('click', ()=>{
      const won = m.mode === 'conquest' && m.winner === 1 && m.fightFirstClear && m.conquestNode && !m.adminTest ? m.conquestNode : null;
      endMatch();
      if(won && conquestSelectedNodeKey === won.nodeId && conquestSelectedMap === won.mapId){ conquestSelectedNodeKey = null; try{ if(currentTab === 'play' && playSubTab === 'conquest') renderConquestSubTab(document.getElementById('playSubBody')); }catch(e){} }
    });
    const wlRework = document.getElementById('wlReworkDeckBtn'); if(wlRework) wlRework.addEventListener('click', ()=>{ endMatch(); fix8AutoCamp();   deckOpenBuilderOnce = true; deckShowList = false; deckEditingId = null; switchTab('deck'); });
    hint1Wire(m);
    const wlToDeck = document.getElementById('wlToDeckBtn'); if(wlToDeck) wlToDeck.addEventListener('click', ()=>{ endMatch(); deckOpenBuilderOnce = true; deckShowList = false; deckEditingId = null; switchTab('deck'); showToast(TX('toast.your-new-cards-are-in-the'), 'ok'); });
    dlgDropStale(); stackSync();
    if(hasGsap()){
      const overlayEl = document.querySelector('.winloss-overlay');
      const cardEl = document.querySelector('.winloss-card');
      const icoEl = document.querySelector('.winloss-card .pass-ico');
      if(overlayEl && cardEl && overlayEl.animate){
        overlayEl.animate([{opacity:0}, {opacity:1}], {duration:280, easing:'cubic-bezier(.25,.46,.45,.94)', fill:'backwards'});
        cardEl.animate([{opacity:0, transform:'translateY(26px) rotate(-3deg) scale(.55)'}, {opacity:1, transform:'none'}], {duration:620, delay:50, easing:'cubic-bezier(.34,1.56,.64,1)', fill:'backwards'});
        if(icoEl) icoEl.animate([{transform:'rotate(-20deg) scale(0)'}, {transform:'none'}], {duration:500, delay:320, easing:'cubic-bezier(.34,1.9,.64,1)', fill:'backwards'});
      }
      wireWinLossRewardAnim();
    }
  }
  if(keepLog){ const fresh = document.getElementById('battleLog'); if(fresh && fresh !== keptLog){ try{ fresh.replaceWith(keptLog); }catch(e){} } }
  keptRows.forEach(old=>{ const fresh = document.getElementById(old.id); if(fresh && fresh !== old){ try{ fresh.replaceWith(old); }catch(e){} } });
  { const inn = keptFx.length && document.getElementById('battlefieldInner'); if(inn) keptFx.forEach(h=> inn.appendChild(h)); }
  if(m.over) battleNoticeClear(); else if(BN.cur) bnHost();
  renderBoard();
  ui53PlatesOn();
  BOARD_ROW_IDS.forEach(id=>{ const el = document.getElementById(id); if(el) el.__bwMatch = m; });
  syncWindField(m);
  try{ fxHook('matchUI', m); }catch(e){} try{ rainSync(m); }catch(e){}
  try{ syncTideScene(m); }catch(e){}
  if(!showPassOverlay) renderHand();
  wireDropZones();
  if(isSandbox && m.testKit){ if(!tkKeep.panel) wireTestKitPanel(); else testKitRestoreFocus(tkKeep); } else if(isSandbox && !m.fxLib) wireSandboxPanel();
  updateControlsDisabled();
  if(!keepLog){ const pin0 = battleLogPinned; ui32LastFieldKey = null; m.log.forEach(renderLogLine); battleLogPinned = pin0; const lg0 = document.getElementById('battleLog'); if(lg0) lg0.__bwMatch = m; }
  try{ if(!m._logPinInit){ m._logPinInit = true; battleLogPinned = true; } wireBattleLogScroll(); const lg = document.getElementById('battleLog'); if(lg){ if(battleLogPinned) pinBattleLog(lg); else lg.scrollTop = battleLogScrollTop; } }catch(e){}
  if(!showPassOverlay && !isSandbox) maybeAutoSkip();
  try{ [['A', m.players[1]], ['B', m.players[2]]].forEach(([s, p])=>{ const t = hqTileEl(s); if(!t || !p || !p.hq) return;
    const hp = (m.resolving && m.displayHqHp && m.displayHqHp[s] != null) ? m.displayHqHp[s] : p.hq.hp; if(crackStage(hp, p.hq.maxHp) > 0) pfxCastleCracks(t, hp, p.hq.maxHp, false); }); }catch(e){}
  setTimeout(maybeShowCoachTip, 600); setTimeout(maybeShowCoachTip, 2200); setTimeout(maybeShowCoachTip, 4500);
  try{ ui14PostBattleEditBtns(m); }catch(e){}
  try{ ui14SyncFumes(m); }catch(e){}
  try{ storyBaronBark(m); }catch(e){}
  try{ av1CineOmenSync(m); }catch(e){}
}
function wireLiveHoverSelfHeal(){
  if(mousemoveHoverWired) return;
  mousemoveHoverWired = true;
  document.addEventListener('mousemove', e=>{
    const m = matchState; if(!m || m.over) return;
    const ownRowId = viewerHandPid(m)===1 ? 'rowMine' : 'rowEnemy';
    const ownRow = document.getElementById(ownRowId);
    if(!ownRow) return;
    ownRow.classList.remove('row-dragover', 'drag-center', 'drag-side-left', 'drag-side-right');
  });
}
function syncTurnPlayedDim(m){
  try{ const el = document.querySelector('.bottom-play-row'); if(!el) return;
    const pid = m && m.players ? viewerHandPid(m) : null, me = pid != null && !m.over ? m.players[pid] : null;
    const want = !!(me && ((me.playedThisTurn && !bloom2TinyLeft(m, me))   || m.resolving || m._committing));
    if(el.classList.contains('is-turn-played') !== want){ void el.offsetWidth; el.classList.toggle('is-turn-played', want); } }catch(e){}
}
function mb2IsPhone(){ try{ return !!(window.matchMedia && matchMedia('(max-width:560px)').matches); }catch(e){ return false; } }
function mb2SpanWindow(m){
  const R = Math.max(1, (m && m._slotRange)|0), minV = Math.min(2*R + 1, m && m.raidFull ? 5 : 3);
  const occ = mb2OccupiedSlots(m) || [0, 0], cur = m && m._mb2Win;
  const roomy = w=> w.lo <= 0 && w.hi >= 0 && w.lo >= -R && w.hi <= R && w.hi - w.lo + 1 >= minV && (occ[0] > w.lo || w.lo === -R) && (occ[1] < w.hi || w.hi === R);
  if(cur && roomy(cur)) return cur;
  let lo = Math.min(0, Math.max(-R, occ[0] - 1)), hi = Math.max(0, Math.min(R, occ[1] + 1));
  if(cur){ lo = Math.min(lo, Math.max(-R, cur.lo)); hi = Math.max(hi, Math.min(R, cur.hi)); }
  const k = Math.max(-lo, hi); if(2*k + 1 - (hi - lo + 1) <= MB2_CENTRE_SLACK){ lo = -k; hi = k; }
  while(hi - lo + 1 < minV){ if(lo + hi <= 0 && hi < R) hi++; else if(lo > -R) lo--; else hi++; }
  return {lo, hi};
}
function fitBattlefieldZoomNowCore(instant){
  const rowEnemy = document.getElementById('rowEnemy'), rowMine = document.getElementById('rowMine');
  if(!rowEnemy || !rowMine) return;
  const battlefield = rowMine.closest('.battlefield');
  const inner = document.getElementById('battlefieldInner');
  if(!battlefield || !inner) return;
  wireBattlefieldPan();
  const appWrap = document.getElementById('appWrap');
  const prevScale = battlefieldScale, prevPanX = battlefieldPanX, prevCenterY = battlefieldCenterY, prevLeanX = battlefieldLeanX, prevTilt = battlefieldTilt;
  const trueBeforeTransform = inner.style.transform;
  const isDragging = battlefield.classList.contains('panning');
  function smoothIfChanged(writeFn){
    if(isDragging || instant){ writeFn(); return; }
    writeFn();
    const changed = Math.abs(battlefieldScale-prevScale)>0.002 || Math.abs(battlefieldPanX-prevPanX)>0.5 || Math.abs(battlefieldCenterY-prevCenterY)>0.5 || Math.abs(battlefieldLeanX-prevLeanX)>0.5 || Math.abs(battlefieldTilt-prevTilt)>0.05;
    if(!changed) return;
    const afterTransform = inner.style.transform;
    if(fitBattlefieldZoom._transitionActive){
      inner.style.transform = afterTransform;
    } else {
      inner.style.transition = 'none';
      inner.style.transform = trueBeforeTransform;
      void inner.offsetWidth;
      inner.style.transition = `transform ${layoutSec(.75).toFixed(3)}s cubic-bezier(.3,.1,.2,1)`;
      inner.style.transform = afterTransform;
    }
    fitBattlefieldZoom._transitionActive = true;
    panCameraToShowUid._transitionActive = true;
    clearTimeout(fitBattlefieldZoom._clearT);
    fitBattlefieldZoom._clearT = setTimeout(()=>{
      if(inner) inner.style.transition = '';
      fitBattlefieldZoom._transitionActive = false;
      panCameraToShowUid._transitionActive = false;
    }, Math.round(layoutSec(.75) * 1000) + 30);
  }
  const mb2Fill = mb2FillMode(matchState);
  if(mb2Fill) mb2WatchFrame(battlefield);
  let mb2Span = null;
  if(mb2Fill && matchState){
    mb2Span = matchState.raidFull ? mb2FitRaidCards(matchState, battlefield, inner) : mb2FitPhoneBoard(matchState, battlefield, inner, rowMine);
    if(mb2Span){ const pw = matchState._mb2Win;
      mb2Span.changed = !pw || pw.lo !== mb2Span.win.lo || pw.hi !== mb2Span.win.hi || Math.abs((matchState._mb2Pitch || 0) - mb2Span.pitch) > 0.5;
      matchState._mb2Win = mb2Span.win; matchState._mb2Span = mb2Span; }
  }
  const cardEl = rowMine.querySelector('.board-card') || rowEnemy.querySelector('.board-card');
  if(!cardEl){
    smoothIfChanged(()=>{
      battlefieldScale = 1; battlefieldCenterY = 0; battlefieldPanX = 0; battlefieldPanMaxX = 0;
      battlefieldLeanX = 0; battlefieldTilt = 0; battlefieldPanLo = 0; battlefieldPanHi = 0;
      inner.style.transform = '';
    });
    battlefield.classList.remove('pannable', 'panning');
    if(appWrap) appWrap.classList.remove('battlefield-zoomed');
    return;
  }
  const cardWidth = parseFloat(getComputedStyle(cardEl).width) || 116;
  const rowStyle = getComputedStyle(rowMine);
  const gap = parseFloat(rowStyle.columnGap || rowStyle.gap) || 0;
  const padX = (parseFloat(rowStyle.paddingLeft)||0) + (parseFloat(rowStyle.paddingRight)||0);
  const widthForCount = (n)=> n<=0 ? 0 : (n*cardWidth + Math.max(0,n-1)*gap + padX);
  const raidCols = matchState && matchState.raidFull && matchState._slotRange ? 2*matchState._slotRange + 1 : 0;
  const ui2Span = !mb2Span && !raidCols && matchState && isSlotMatch(matchState) && matchState._ui2Span ? Math.min(matchState._ui2Span, Math.max(rowEnemy.children.length, rowMine.children.length)) : 0;
  const fullWidth = mb2Span ? widthForCount(mb2Span.units || mb2Span.cols) : raidCols ? widthForCount(raidCols) : ui2Span ? widthForCount(ui2Span) : Math.max(widthForCount(rowEnemy.children.length), widthForCount(rowMine.children.length));
  const nCols = Math.max(ui2Span || Math.max(rowEnemy.children.length, rowMine.children.length), 0);
  const neededWidth = mb2Span ? widthForCount(mb2Span.cols) : raidCols || !bfCapped(matchState) ? fullWidth : widthForCount(Math.min(nCols, bfFramedCols(nCols + 2)));
  const panFor = (scale, cw)=>{ const v = Math.max(0, (fullWidth * scale - cw) / 2); return v > 2 ? v : 0; };
  function measure(){
    inner.style.transform = '';
    const containerWidth = inner.clientWidth;
    const widthScale = containerWidth>0 ? containerWidth/neededWidth : 1;
    const rect = battlefield.getBoundingClientRect();
    const viewportH = window.innerHeight || document.documentElement.clientHeight || 0;
    if(mb2Fill){ const frameH = mb2FrameInnerHeight(battlefield), natH = inner.offsetHeight || 1;
      return {containerWidth, availableHeight: frameH, fill: true, scale: Math.min(widthScale, frameH/natH)}; }
    const availableHeight = Math.max(80, viewportH - rect.top - 12);
    const heightScale = rect.height>0 ? availableHeight/rect.height : 1;
    return {containerWidth, availableHeight, scale: Math.min(widthScale, heightScale)};
  }
  const wasZoomed = !!(appWrap && appWrap.classList.contains('battlefield-zoomed'));
  if(appWrap) appWrap.classList.remove('battlefield-zoomed');
  const baseline = measure();
  const needsZoom = baseline.scale < (wasZoomed ? 1.06 : 0.995);
  if(appWrap) appWrap.classList.toggle('battlefield-zoomed', needsZoom);
  const m = needsZoom ? measure() : baseline;
  const lean = raidCols ? null : measureBoardLean(inner, m.containerWidth);
  let zoomIn = 1;
  if(m.scale>=0.995 && !raidCols && !mb2Span && !isDragging){
    const frameH = mb2FrameInnerHeight(battlefield), natH = inner.offsetHeight || 1, wScale = m.containerWidth > 0 && neededWidth > 0 ? m.containerWidth / neededWidth : 1;
    zoomIn = Math.min(wScale * 0.97, frameH / natH, 2.4);
    if(!(zoomIn > 1.04)) zoomIn = 1;
  }
  if(zoomIn > 1){
    const natH = inner.offsetHeight || 1, frameH = mb2FrameInnerHeight(battlefield);
    smoothIfChanged(()=>{
      battlefieldScale = zoomIn; battlefieldCenterY = (frameH - natH * zoomIn) / 2; battlefieldPanMaxX = panFor(zoomIn, m.containerWidth); if(!battlefieldPanMaxX) battlefieldPanX = 0;
      setBoardLean(lean, zoomIn, battlefieldPanMaxX); battlefield.classList.toggle('pannable', battlefieldPanMaxX > 0);
      applyBattlefieldTransform();
    });
    if(!battlefieldPanMaxX) battlefield.classList.remove('pannable', 'panning');
    return;
  }
  if(m.scale>=0.995){
    smoothIfChanged(()=>{
      battlefieldScale = 1; battlefieldCenterY = 0; battlefieldPanMaxX = panFor(1, m.containerWidth); if(!battlefieldPanMaxX) battlefieldPanX = 0;
      if(mb2Span) mb2SetSpanLean(mb2Span, 1); else setBoardLean(lean, 1, battlefieldPanMaxX); battlefield.classList.toggle('pannable', battlefieldPanMaxX > 0);
      applyBattlefieldTransform();
    });
    if(!battlefieldPanMaxX) battlefield.classList.remove('pannable', 'panning');
    return;
  }
  const clampedScale = Math.max(Math.min(0.55, m.containerWidth / widthForCount(9)), m.scale);
  const naturalHeight = m.fill ? inner.offsetHeight : inner.scrollHeight;
  const scaledHeight = naturalHeight*clampedScale;
  const freeInFrame = naturalHeight - scaledHeight;
  const freeInViewport = m.availableHeight - scaledHeight;
  smoothIfChanged(()=>{
    battlefieldCenterY = m.fill ? freeInFrame/2 : Math.max(0, Math.min(freeInFrame, freeInViewport))/2;
    battlefieldScale = clampedScale;
    battlefieldPanMaxX = panFor(clampedScale, m.containerWidth);
    battlefield.classList.toggle('pannable', battlefieldPanMaxX>0.5);
    if(battlefieldPanMaxX<=0.5) battlefieldPanX = 0;
    if(mb2Span){ if(!battlefieldPanMaxX) battlefieldPanX = 0; mb2SetSpanLean(mb2Span, clampedScale); }
    else setBoardLean(lean, clampedScale, battlefieldPanMaxX);
    applyBattlefieldTransform();
  });
}
function hasSacrificeTrigger(d){ return !!(d && d.effects && Array.isArray(d.effects.triggers) && d.effects.triggers.some(t=> t && t.on === 'onSacrifice')); }
function fogCompute(m, p1Rows, p2Rows, defs, slotView){
  const prevOn = !!m._fog; m._fog = null;
  if(!slotView || !fogOn(m)){ if(prevOn || m._fogWas){ m._fogWas = null; m._fogClear = {}; m._fogEnter = {}; } return; }
  const me = localPid(m), foe = me === 1 ? 2 : 1;
  const rowsOf = pid=> pid === 1 ? p1Rows : p2Rows;
  const flat = rows=> [...rows.left, ...rows.center, ...rows.right].filter(c=> c && Number.isInteger(c.slot)).map(c=> ({uid:c.uid, slot:c.slot, defId:c.defId, hp:c.hp, cageOf:c.cageOf}));
  const mine = flat(rowsOf(me)), foes = flat(rowsOf(foe)).filter(f=> !f.cageOf);
  let openSlots = []; try{ if(m.engine && m.engine.legalSlots) openSlots = m.engine.legalSlots(m.players[me]) || []; }catch(e){}
  if(!m._fogSeen) m._fogSeen = new Set();
  const view = fogOfWarView(mine, foes, defs, m._fogSeen, {openSlots});
  const was = m._fogWas || new Map(), now = performance.now(); if(!m._fogClear) m._fogClear = {}; if(!m._fogEnter) m._fogEnter = {};
  foes.forEach(f=>{ const was_ = was.get(f.uid), is_ = view.fogged.has(f.uid);
    if(was_ === true && !is_) m._fogClear[f.uid] = now; if(was_ === false && is_) m._fogEnter[f.uid] = now; was.set(f.uid, is_); });
  m._fogWas = was;
  const peekOn = !!((matchFieldRules(m) || {}).fogPeek);
  const slotOf = new Map(foes.map(f=> [f.uid, f.slot]));
  m._fog = {fogged: view.fogged, reach: view.reach, seen: m._fogSeen, me, foe, peekOn, slotOf,
    key: '|F' + [...view.fogged].sort().join(',') + (peekOn ? 'p' : '')};
}
function pl1HandPreviewSoon(){ if(pl1HandPreviewSoon._t) return; pl1HandPreviewSoon._t = setTimeout(()=>{ pl1HandPreviewSoon._t = null;
  try{ const m = matchState; if(!m || m.over) return; const me = m.players[viewerHandPid(m)], strip = document.getElementById('handStrip'); if(!me || !strip) return;
    const defs = getCardDefs();
    strip.querySelectorAll('[data-handuid].has-sim').forEach(el=>{ const hc = me.hand.find(h=> h.uid === Number(el.getAttribute('data-handuid'))); const d = hc && defs[hc.defId]; if(!d) return;
      [['.atk', Math.max(0, (d.attack|0) - (hc.consterned|0))], ['.hp', Math.max(1, (d.health|0) - (hc.consterned|0))]].forEach(([sel, v])=>{ const sp = el.querySelector('.stats ' + sel), n = sp && sp.querySelector('.sim-stat'); if(n){ n.replaceWith(document.createTextNode(String(v))); sp.removeAttribute('title'); } });
      el.classList.remove('has-sim'); });
    applyHandPreviewStats(m, me, strip); }catch(e){} }, 0); }
function renderHand(){
  try{ setTimeout(syncHandScroll, 0); }catch(e){}
  try{ setTimeout(syncLeaderAfford, 0); }catch(e){}
  try{ window.snapGuardWake && window.snapGuardWake(); }catch(e){}
  const m = matchState; if(!m) return;
  const defs = getCardDefs(), me = m.players[viewerHandPid(m)];
  const strip = document.getElementById('handStrip'); if(!strip) return; if(m.watch){ strip.innerHTML = ''; return; }
  ui23SnapCollection(matchState); noteSighted(me.hand.map(hc=>hc.defId));
  const prevHandRects = new Map([...strip.querySelectorAll('[data-handuid]')].map(el=> [el.getAttribute('data-handuid'), el.getBoundingClientRect()]));
  if(m.tutorialHighlight && !m._tutHlDone){
    const isHlCard = hc=> hc.defId === m.tutorialHighlight || (defs[hc.defId] && defs[hc.defId].derivedFrom === m.tutorialHighlight);
    if(m._tutHlUid != null && !me.hand.some(hc=> hc.uid === m._tutHlUid)) m._tutHlDone = true;
    else if(m._tutHlUid == null){ const first = me.hand.find(isHlCard); if(first) m._tutHlUid = first.uid; }
  }
  strip.style.setProperty('--hand-n', String(Math.max(1, me.hand.length)));
  strip.innerHTML = me.hand.filter(hc=> !(m.coop && gdPendingUid(m, hc.uid)) && !eng19HandHeld(m, hc.uid)  ).map(hc=>{
    let d = defs[hc.defId]; if(!d) return '';
    if(hc.consterned > 0) d = Object.assign({}, d, {attack: Math.max(0, (d.attack|0) - hc.consterned), health: Math.max(1, (d.health|0) - hc.consterned)});
    const can = canPlayWithOffer(m, me, hc);
    const canDiscard = !me.discardUsedThisTurn;
    const canDrag = (can || canDiscard || (d.cardType==='equipment' && !me.playedThisTurn)) && !m.resolving;
    const whyNot = can ? '' : unplayableReason(me, d);
    const hlReady = m.mode !== 'tutorial' || (m.tutorialStage||1) >= 2 || coachSeen.has('g-hand');
    const isHl = !!m.tutorialHighlight && !m._tutHlDone && m._tutHlUid != null && hc.uid === m._tutHlUid;
    const hl = isHl ? (hlReady ? 'tut-highlight tut-hl-cand' : 'tut-hl-cand') : '';
    return cardTileHTML(d, {inPlay:true, size:'compact'  , hand:{whyNot}, extraClass:`${can?'playable':'unplayable'} ${m.selectedUid===hc.uid?'armed':''} ${canDrag?'draggable-card':''} ${hl}${lookModeOk(m) ? p3TileCls(hc.defId, 'tile') : ''  }`,
      extraAttrs:`tabindex="0" role="button" aria-label="${escapeAttr(d.name+', '+d.attack+' attack, '+d.health+' health'+(whyNot?' — '+whyNot:''))}" draggable="${canDrag}" data-handuid="${hc.uid}"${whyNot?` data-whynot="${escapeAttr(whyNot)}"`:''}`});
  }).join('');
  { const cs = [...strip.querySelectorAll(':scope > .card-tile[data-handuid]')], n = cs.length, defs = getCardDefs();
    cs.forEach((el, i)=>{ el.style.setProperty('--fan', n > 1 ? ((i - (n - 1) / 2) / ((n - 1) / 2)).toFixed(2) : '0'); const d = defs[el.dataset.defid];
      if(d && d.cost > 0 && m.engine.costOfCard(el.dataset.defid) === 0) el.insertAdjacentHTML('afterbegin', `<div class="costbadge is-waived" title="${escapeAttr(TX('ui.bt3-cost-waived'))}" aria-label="${escapeAttr(TX('ui.bt3-cost-waived'))}">${pipsHTML('🪵', d.cost, 'lumber')}</div>`); }); }
  try{ handCentre(); }catch(e){}
  ui5TideHandFx(m, strip);
  applyHandPreviewStats(m, me, strip);
  drawFlipNewHandCards(m, strip);
  if(prevHandRects.size && !reducedMotion()){
    strip.querySelectorAll('[data-handuid]').forEach(el=>{
      const was = prevHandRects.get(el.getAttribute('data-handuid')); if(!was || !el.animate) return;
      const now = el.getBoundingClientRect(), dx = was.left - now.left, dy = was.top - now.top;
      if(Math.abs(dx) < 2 && Math.abs(dy) < 2) return;
      try{ el.animate([{translate:`${dx.toFixed(1)}px ${dy.toFixed(1)}px`}, {translate:'0px 0px'}], {duration: Math.min(260, 140 + Math.abs(dx)*0.4), easing:'cubic-bezier(.2,.85,.25,1)', composite:'add'}); }catch(e){}
    });
  }
  strip.querySelectorAll('[data-handuid]').forEach(el=>{
    const uid = Number(el.getAttribute('data-handuid'));
    el.addEventListener('click', e=>{
      if(e && e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey){ e.preventDefault(); if(m.selectedUid === uid) m.selectedUid = null; discardCardByUid(uid); return; }
      if(m.selectedUid !== uid) SoundKit.pickup();
      m.selectedUid = (m.selectedUid===uid) ? null : uid;
      renderHand(); updateControlsDisabled(); refreshDiscardZone(); if(isSlotMatch(m) && !m.resolving) renderBoard();
      const again = document.querySelector(`#handStrip [data-handuid="${uid}"]`); if(again) again.focus({preventScroll:true});
    });
    el.addEventListener('keydown', e=>{
      if(e.key==='Enter' || e.key===' '){ e.preventDefault(); el.click(); return; }
      const cards = [...strip.querySelectorAll('[data-handuid]')], i = cards.indexOf(el);
      if((e.key==='ArrowLeft' || e.key==='ArrowRight') && !e.shiftKey){ e.preventDefault(); const n = cards[i + (e.key==='ArrowLeft'?-1:1)]; if(n) n.focus(); return; }
      const side = e.key==='ArrowUp' ? 'left' : (e.shiftKey && e.key==='ArrowLeft') ? 'left' : (e.shiftKey && e.key==='ArrowRight') ? 'right' : null;
      if(!side) return;
      e.preventDefault();
      if(!canPlayWithOffer(m, m.players[viewerHandPid(m)], {uid, defId: el.getAttribute('data-defid')}) || m.resolving) return;
      let target = side;
      if(isSlotMatch(m)){ const row = document.getElementById(viewerHandPid(m)===1 ? 'rowMine' : 'rowEnemy'); const r = row && row.getBoundingClientRect(); const t = r && nearestSlotTarget(row, side==='left' ? r.left : r.right); if(t) target = Number(t.getAttribute('data-slot')); }
      playCardByUid(uid, target);
    });
    el.addEventListener('dragstart', e=>{
      if(!el.getAttribute('draggable') || el.getAttribute('draggable')==='false'){ e.preventDefault(); return; }
      e.dataTransfer.setData('text/plain', String(uid));
      e.dataTransfer.effectAllowed = 'move';
      el.classList.add('dragging');
      dragTrail.start();
      showPitchBadge(el.getAttribute('data-defid'));
      if(e.isTrusted && e.dataTransfer && e.dataTransfer.setDragImage) handDragGhost.start(el, e);
    });
    el.addEventListener('dragend', ()=>{ if(!handDragGhost.isReturning()) el.classList.remove('dragging'); hidePitchBadge(); hideResourceTip(); dragTrail.stop(); handDragGhost.stop(); });
  });
}
function editorPitchColsOf(){ return ensureGroup("admin").then(()=> editorPitchColsOf.apply(this, arguments)); }
function autoplayAllowed(m){
  if(m && m.mode === 'raidOffline' && m.raidFull && m.raidDef && !m.testKit) return !!(adminModeEnabled || raidAutoOpen(m.raidDef));
  if(m && m.mode === 'pvp' && !m.testKit) return !!(adminModeEnabled || mapsPassed() >= FIX3_PVP_AUTO_MAP);
  if(m && m.mode === 'coop' && m.coop) return true;
  if(m && m.mode === 'rogue' && m.rogue && m.rogue.v4) return true;
  if(!m || m.mode !== 'conquest' || !m.conquestNode || m.testKit) return false;
  if(adminModeEnabled) return true;
  return nodeBestRankS(m.conquestNode.mapId, m.conquestNode.nodeId) && autoTier('auto');
}
function idleSweepTarget(){ try{ return JSON.parse(localStorage.getItem(IDLE_SWEEP_KEY) || 'null'); }catch(e){ return null; } }
function ui16AutoHandFx(m, handBefore, ev){
  if(!m || !ev || !ev.length || viewerHandPid(m) !== 1) return;
  const side = m.sideOf(1), after = new Set(((m.players[1] || {}).hand || []).map(h=> h.uid));
  const gone = (handBefore || []).filter(h=> !after.has(h.uid));
  const take = defId=>{ const i = gone.findIndex(g=> g.defId === defId); return i < 0 ? null : gone.splice(i, 1)[0]; };
  const tileOf = h=> h ? document.querySelector(`#handStrip .card-tile[data-handuid="${CSS.escape(String(h.uid))}"]`) : null;
  const W = window.__ui16Auto = window.__ui16Auto || {pitch: 0, play: 0, last: null};
  ev.forEach(e=>{
    if(!e || e.side !== side) return;
    if(e.type === 'discard'){ const t = tileOf(take(e.defId)); W.pitch++; W.last = {kind: 'pitch', defId: e.defId, tile: !!t}; ui16PitchToGrave(m, t, e); }
    else if(e.type === 'play' && !e.leader && e.uid != null){ const t = tileOf(take(e.defId)); W.play++; W.last = {kind: 'play', defId: e.defId, tile: !!t};
      if(t){ const r = t.getBoundingClientRect(); if(r.width > 0) pendingEntranceOrigins.set(String(e.uid), {x: r.left + r.width/2, y: r.top + r.height/2, kind: 'hand', fromTile: true, w: r.width}); } }
  });
}
function ui16PitchToGrave(m, tile, ev){
  const grave = document.getElementById('dropDiscard');
  const meta = PITCH_RESOURCE_META[ev.resource] || PITCH_RESOURCE_META.lumber, amt = Math.max(0, Number(ev.amount) || 0);
  const gains = ev.gains || (amt > 0 ? [{amount: amt, glyph: meta.glyph, pillId: meta.pillId}] : []);
  const pile = ()=>{ const z = document.getElementById('dropDiscard'); return z && z.isConnected ? z : grave; };
  const land = ()=>{ if(matchState !== m) return; const gz = pile();
    try{ if(gz){ gz.classList.remove('ui16-grave-bump'); void gz.offsetWidth; gz.classList.add('ui16-grave-bump'); setTimeout(()=> gz.classList.remove('ui16-grave-bump'), 520); } }catch(e){}
    try{ if(gains.length){ resourceGainVfx(gz ? gz.getBoundingClientRect() : null, gains); pitchCallout(gains, getCardDefs()[ev.defId]); } else if(!ev.gains) SoundKit.gold(); }catch(e){}
    try{ const d = m._fx1206Pitch; if(d && d.defId === ev.defId){ m._fx1206Pitch = null; fx1206Vfx(d); } }catch(e){} };
  const lvl = (typeof fxLevel === 'function') ? fxLevel() : 'high';
  if(!grave || !document.body.animate || reducedMotion() || lvl === 'none'){ land(); return; }
  const g0 = grave.getBoundingClientRect(); if(!(g0.width > 0)){ land(); return; }
  let r = tile ? tile.getBoundingClientRect() : null; if(!r || !(r.width > 0)) r = {left: g0.left, top: g0.bottom + 10, width: g0.width * .8, height: g0.width};
  if(ev.at && ev.at.x > 0 && ev.at.y > 0) r = {left: ev.at.x - r.width/2, top: ev.at.y - r.height/2, width: r.width, height: r.height};
  const p = tile ? tile.cloneNode(true) : document.createElement('div');
  if(!tile) p.innerHTML = cardTileHTML(getCardDefs()[ev.defId] || {name: ev.defId}, {inPlay: true});
  p.removeAttribute && p.removeAttribute('id'); p.querySelectorAll('[id]').forEach(n=> n.removeAttribute('id'));
  p.classList.add('ui16-pitch-fly'); p.classList.remove('holo-active', 'holo-tilt', 'selected', 'is-selected'); p.setAttribute('aria-hidden', 'true');
  [['position', 'fixed'], ['left', r.left + 'px'], ['top', r.top + 'px'], ['width', r.width + 'px'], ['height', r.height + 'px'], ['margin', '0'], ['box-sizing', 'border-box'], ['pointer-events', 'none'], ['z-index', '1300'], ['transition', 'none'], ['transform-origin', '50% 50%']]
    .forEach(([k, v])=> p.style.setProperty(k, v, 'important'));
  document.body.appendChild(p);
  if(tile) tile.style.visibility = 'hidden';
  const k = 1 / Math.max(.25, Number(m.speedMult) || 1), T = Math.round(UI16_PITCH_MS * k * (lvl === 'low' ? .7 : 1));
  try{ noteMatchFx(T + 50); }catch(e){}
  const fly = ()=>{ const gz = pile(), gr = gz && gz.getBoundingClientRect(), g = gr && gr.width > 0 ? gr : g0;
  const dx = (g.left + g.width/2) - (r.left + r.width/2), dy = (g.top + g.height/2) - (r.top + r.height/2), s1 = Math.max(.25, Math.min(1, (g.width * .78) / r.width));
  const lift = Math.min(90, Math.abs(dx) * .18 + 30);
  const a = p.animate([
    {transform: 'translate(0,0) rotate(0deg) scale(1)', opacity: 1, filter: 'brightness(1)'},
    {transform: `translate(${dx*.5}px, ${dy*.5 - lift}px) rotate(${dx > 0 ? 10 : -10}deg) scale(${(1 + s1)/2})`, opacity: 1, filter: 'brightness(1.05)', offset: .45},
    {transform: `translate(${dx}px, ${dy}px) rotate(${dx > 0 ? 4 : -4}deg) scale(${s1})`, opacity: 1, filter: 'brightness(1.25)', offset: .78},
    {transform: `translate(${dx}px, ${dy + g.height*.18}px) rotate(0deg) scale(${s1*.82})`, opacity: 0, filter: 'brightness(.7)'},
  ], {duration: T, easing: 'cubic-bezier(.35,.0,.25,1)', fill: 'both'});
  let done = false, landed = false; const fin = ()=>{ if(done) return; done = true; p.remove(); }, landOnce = ()=>{ if(landed) return; landed = true; land(); };
  try{ a.ready.then(()=> setTimeout(landOnce, Math.round(T * .78)), landOnce); }catch(e){ setTimeout(landOnce, Math.round(T * .78)); }
  setTimeout(landOnce, T + 1500);
  a.onfinish = ()=>{ landOnce(); fin(); }; setTimeout(fin, T + 2000); };
  if(typeof requestAnimationFrame === 'function') requestAnimationFrame(fly); else setTimeout(fly, 0);
}
function updateCardHpDisplay(uid){
  try{ const c0 = currentCardByUid(uid), e0 = boardCardEl(uid); if(c0 && e0) e0.classList.toggle('pl1-lethal', pl1PoisonLethal(c0)); }catch(e){}
  const c = currentCardByUid(uid); if(!c) return;
  const el = boardCardEl(uid); if(!el) return;
  const hpSpan = el.querySelector('.stats .hp');
  const smackHeld = (matchState && matchState._smackHeld && matchState._smackHeld[String(uid)]) || 0;
  if(hpSpan) pl2SetStat(hpSpan, hpLabelHTML(c, ui23HeartOf(c, smackHeld), smackHeld));
  el.classList.toggle('is-low-hp', isLowHp(c));
  el.classList.toggle('is-desperado', vfxgDesperado(c) && !el.classList.contains('is-fogged'));
  el.classList.toggle('has-shield', vis3ShieldAmount(c) > 0);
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
function sleep(ms){ return new Promise(r=>setTimeout(r, typeof matchState !== 'undefined' && matchState && matchState.finishing ? 0 : ms)); }
function fieldOverlayHTML(id){
  if(!id || id==='frozen' || !fxAtLeast('low')) return '';
  if(id==='fog') return `<div class="field-fx field-fog" aria-hidden="true"><span></span><span></span><span></span></div>`;
  if(id==='heatwave') return `<div class="field-fx field-heat" aria-hidden="true"><b>${fxAtLeast('high') ? '<i></i><i></i>' : '<i></i>'}</b></div>`;
  if(id==='moon') return `<div class="field-fx field-moon" aria-hidden="true"><span class="fm-moon">🌕</span></div>`;
  return '';
}
function matchHasDefWhere(m, key, test){
  if(m[key] !== undefined) return m[key];
  if(!m.players || !m.players[1] || !m.players[2]) return false;
  const DEFS = getCardDefs(); const hit = id=>{ const d = DEFS[id && (id.defId || id)]; return !!(d && d.effects && test(d.effects)); };
  let yes = false;
  try{ [1,2].forEach(p=>{ const pl = m.players[p]; if(!pl) return;
    if((pl.deck||[]).some(hit) || (pl.hand||[]).some(hit) || (pl.graveyard||[]).some(hit) || ['left','center','right'].some(l=> (pl.row[l]||[]).some(c=> c && hit(c)))) yes = true; }); }catch(e){}
  if(m.leaderDefId && hit(m.leaderDefId)) yes = true;
  return (m[key] = yes);
}
function quickLiveFx(e, c){ if(!c || typeof quickNowOf !== 'function') return e; const q = quickNowOf(c, e); return q === !!e.quick ? e : Object.assign({}, e, {quick: q}); }
function fieldCondCardHTML(m){
  const fr = matchFieldRules(m), rows = matchFieldCondRows(m, fr);
  if(m && m.mode !== 'tutorial' && !matchFieldUnrevealed(m)) rows.forEach(row=>{ if(FIELD_ROWS_AT_START.has(row.key) || /^fk-/.test(row.key)) markFieldRow(row.key); });
  const tr = terrainOfMatch(m);
  if(tr) maybeTerrainIntro(m);
  if(!rows.length) return '';
  const n = rows.length;
  const cards = rows.map((row, i)=>{
    const st = fieldRowState(row.key), unknown = fieldRowHidden(row.key) && !(m && m.fxLib);
    const def = {id:'__fieldcond', name: row.name.replace(/ · .*$/, ''), icon: row.icon, art: fieldArtOf(fieldArtKeyOfRow(row, fr)), rarity:'common', field:{label:'🌿 <span class="fl-w">Environment</span>', title: unknown ? '?' : row.text}};
    const pip = fieldPipOf(row) ? `<span class="env-pip" aria-hidden="true">${fieldPipOf(row)}</span>` : '';
    const line = `${pip}<div class="env-line">${unknown ? '?' : escapeHtml(row.short)}</div><div class="env-ribbon" aria-hidden="true">${row.selfish ? escapeHtml(TX('ui.df3-theirs')) : 'Environment'}</div>`;
    return matchFieldTileHTML(def, `field-cond env-card biome-${fieldEnvBiome(row.key)}${st === 'new' ? ' has-new' : ''}${row.fk ? ' is-fk' : ''}${row.selfish ? ' is-selfish ' + (row.boonOn ? 'is-boon-on' : 'is-boon-off') : ''}`, `tabindex="0" data-fieldhover="cond:${escapeAttr(row.key)}" role="button" style="--i:${i}" aria-label="${escapeAttr('Environment: ' + row.name + '. ' + (unknown ? fieldRowQTip(row) : row.text))}"`, line);
  }).join('');
  return `<div class="env-stack${n > 1 ? ' is-fanned' : ''}" id="fieldCondCard" style="--n:${n}" role="group" aria-label="Environment cards">${cards}</div>`;
}
function loadAvatar(){ try{ const a = JSON.parse(localStorage.getItem(AVATAR_KEY)||'null'); if(a && a.character) return Object.assign(defaultAvatar(), a); }catch(e){} return defaultAvatar(); }
function ui16LookName(kind, id){ return TX('ui.ui16-' + kind + '-' + ui16LookOf(kind, id).id); }
function cos2SyncAvatar(){
  const av = loadAvatar(), p = COS.avatarPatch(), before = JSON.stringify(av);
  p.nameGrad = COS.profile().nameGrad;
  Object.keys(p).forEach(k=>{ if(p[k] != null) av[k] = p[k]; else if(k === 'character') av.character = defaultAvatar().character; else delete av[k]; });
  if(JSON.stringify(av) !== before) saveAvatar(av);
}
function p3Rival(m){ m = m || matchState; if(!m) return COS.cleanLook(null);
  return m._p3Rival || (m._p3Rival = COS.cleanLook(m.rivalLook || (m.asyncGhost || m.pvpGhost || {}).avatar)); }
function oreClangVfx(el){ fx7Run(el, 1000, (add, r)=>{ const cx = r.width/2, cy = r.height*.5;
  add('ring', `left:${cx - 30}px; top:${cy - 30}px; --c:#8fb0d8;`, [FX7_C(0, 0, .3, .9), FX7_C(0, 0, 1.5, 0)], {still:true, ms:600, peak:.7});
  for(let i = 0; i < 3; i++){ const dx = (i - 1)*r.width*.26;
    add('ore', `left:${cx - 7}px; top:${cy - 7}px;`, [FX7_C(0, 0, .3, 0), Object.assign(FX7_C(dx*.6, -r.height*.22 - (i % 2)*8, 1.1, 1), {offset:.35, easing:'ease-in'}), Object.assign(FX7_C(dx, -r.height*.02, 1, 1), {offset:.7}), FX7_C(dx, 4, .8, 0)], {ms:760, delay:i*70}); } }); }
function fx9GuardSync(el, c){
  if(!el || !c || !el.classList.contains('has-guard')) return; const up = fx9GuardUp(c); fx9GuardMem(c, up);
  if(up === !el.classList.contains('guard-down')) return;
  clearTimeout(el._fx9GpT); el.classList.remove('gp-rise', 'gp-fall'); el.classList.toggle('guard-down', !up);
  if(fxLevel() === 'none') return; void el.offsetWidth; el.classList.add(up ? 'gp-rise' : 'gp-fall'); el._fx9GpT = setTimeout(()=> el.classList.remove('gp-rise', 'gp-fall'), 650);
}
function dnText(dmg, type, mods, crit, blocked){ const p = dmgFloatParts(dmg, type, crit, mods, blocked); return p.text.replace(' ', '') + (p.post || ''); }
function raidSmackStage(events, m){
  const smacks = (events || []).filter(ev=> ev && ev.type === 'raidSmack');
  if(!smacks.length || !m) return null;
  const owner = {}, deaths = {}, landed = new Set(), waits = [], speed = ()=> Math.max(1, (m && m.speedMult) || 1);
  let lastDeath = 0;
  m._smackHeld = {};
  const land = s=>{ const k = String(s.uid); if(landed.has(k)) return; landed.add(k);
    if(m._smackHeld) delete m._smackHeld[k];
    if(matchState !== m) return;
    const el = boardCardEl(s.uid);
    if(el){ const r = el.getBoundingClientRect();
      if(r.width && Number(s.dmg) > 0){ try{ dnFloat(fxHostAt(el, 1900, r), s.dmg, {type:'physical', mods: s.mods, fit:true}); }catch(e){} }
      try{ if(currentCardByUid(s.uid)) updateCardHpDisplay(s.uid); else {
        const c = [1, 2].map(pid=> ((m.players[pid] || {}).reserve || []).map(row=> Object.values(row || {}).find(x=> x && String(x.uid) === k)).find(Boolean)).find(Boolean);
        const sp = el.querySelector('.stats .hp'); if(sp) pl2SetStat(sp, c ? hpLabelHTML(c, Math.max(0, c.hp)) : '<i class="sg">❤</i>0'); } }catch(e){} }
    const d = deaths[k]; if(d){ delete deaths[k]; const beat = Math.round(140 / speed()); lastDeath = performance.now() + beat;
      setTimeout(()=>{ if(matchState !== m) return; floatDetachDepth++; try{ renderVfxForEvent(d); }catch(e){} finally { floatDetachDepth--; } }, beat); } };
  smacks.forEach(ev=>{
    const struck = (ev.struck || []).filter(s=> s && s.uid != null); let res; const p = new Promise(r=> res = r);
    struck.forEach(s=>{ const k = String(s.uid); owner[k] = true; m._smackHeld[k] = (m._smackHeld[k] || 0) + (Number(s.dmg) || 0); });
    const hook = {claimed:false,
      reach: uid=>{ const s = struck.find(x=> String(x.uid) === String(uid)); if(s) land(s); },
      impact: ()=> struck.forEach(land),
      done: ()=>{ hook.impact(); res(); }};
    ev._smack = hook; waits.push(p);
  });
  return {
    defer: ev=>{ if(!ev || ev.type !== 'death' || ev.uid == null) return false; const k = String(ev.uid);
      if(!owner[k] || landed.has(k)) return false; deaths[k] = ev; return true; },
    played: ev=>{ if(ev && ev._smack && !ev._smack.claimed) ev._smack.done(); },
    wait: async ()=>{
      let all = false; const allP = Promise.all(waits).then(()=>{ all = true; }), t0 = performance.now();
      await Promise.race([allP, sleep(RAID_SMACK_WAIT_MS)]);
      while(!all && matchState === m && document.querySelector('.fxf-tenth .fxf-tentacle') && performance.now() - t0 < 15000) await Promise.race([allP, sleep(200)]);
      smacks.forEach(ev=>{ if(ev._smack) ev._smack.done(); });
      const tail = lastDeath ? lastDeath + Math.round(650 / speed()) - performance.now() : 0;
      if(tail > 0) await sleep(tail);
    },
    end: ()=>{ smacks.forEach(ev=>{ if(ev._smack) ev._smack.done(); }); Object.keys(deaths).forEach(k=>{ const d = deaths[k]; delete deaths[k]; try{ renderVfxForEvent(d); }catch(e){} }); m._smackHeld = null; },
  };
}
function zoneTeleport(ev){
  const m = matchState, rr = m && m.replayRows && m.replayRows[ev.pid], els = (ev.moves || []).map(x=> boardCardEl(x.uid)), move = vfx7Draws() && hasGsap() && !reducedMotion(), sp = vfx7Speed(); zoneCue('zoneMove');
  const swap = ()=>{ if(matchState !== m) return; const to = u=> (ev.moves.find(x=> String(x.uid) === String(u)) || {}).to, slotOf = u=>{ const t = to(u); if(t != null) return t; const c = m.replayCards && m.replayCards[u]; return c && c.slot != null ? c.slot : 0; };
    ev.moves.forEach(x=>{ if(m.replayCards && m.replayCards[x.uid]) m.replayCards[x.uid].slot = x.to; });
    if(rr){ const all = ['left','center','right'].flatMap(l=> rr[l]), by = (a, b)=> Math.abs(slotOf(a)) - Math.abs(slotOf(b)); rr.center = all.filter(u=> slotOf(u) === 0); rr.left = all.filter(u=> slotOf(u) < 0).sort(by); rr.right = all.filter(u=> slotOf(u) > 0).sort(by); }
    if(m._flipCells) ev.moves.forEach(x=> m._flipCells.set(String(x.uid), ev.pid + ':' + x.to));
    try{ renderBoard({collapseLandingUids:[]}); }catch(e){}
    ev.moves.forEach(x=>{ const e = boardCardEl(x.uid), t = e && e.querySelector('.card-tile'); if(!e) return; if(!move || !t){ zoneFx('swap', 'teleport', e, ev); return; } zoneFilm(e, 'teleport', 'lay');
      gsap.fromTo(t, {scaleX:.7, scaleY:.05, transformOrigin:'50% 100%'}, {scaleX:1, scaleY:1, duration:.24/sp, ease:'back.out(1.6)', clearProps:'transform,transformOrigin'}); }); };
  if(!els.length) return; if(!move || !els.some(Boolean)) return swap();
  els.forEach(e=>{ const t = e && e.querySelector('.card-tile'); if(!t) return; zoneFilm(e, 'teleport', 'end'); gsap.killTweensOf(t); gsap.fromTo(t, {scaleX:1, scaleY:1, transformOrigin:'50% 100%'}, {scaleX:.7, scaleY:.05, duration:.11/sp, ease:'power2.in'}); });
  setTimeout(swap, 125/sp);
}
function ambushEcho(cardEl){
  if(!cardEl || reducedMotion()) return 0; const lv = fxLevel(); if(lv === 'none') return 0;
  const card = cardEl.closest ? (cardEl.closest('.board-card') || cardEl) : cardEl, cr = card.getBoundingClientRect(); if(!(cr.width > 0)) return 0;
  const pip = card.querySelector('.ab-sk[data-sk="ambush"]'), r = (pip && pip.getBoundingClientRect().width > 0 ? pip : card).getBoundingClientRect(), k = cr.width / (card.offsetWidth || cr.width);
  const n = lv === 'low' ? 2 : 3, ms = lv === 'low' ? 400 : 600, x = (r.left + r.width / 2 - cr.left) / k, y = (r.top + r.height / 2 - cr.top) / k, size = Math.max(14, Math.min(26, r.width)) / k;
  const host = fx9CardHost(card, ms * 2 + 400); if(!host) return 0; let made = 0;
  for(let i = 0; i < n; i++){
    const d = document.createElement('div'); d.className = 'ambush-echo-ring'; d.setAttribute('aria-hidden', 'true');
    Object.assign(d.style, {position:'absolute', left:x + 'px', top:y + 'px', width:size + 'px', height:size + 'px', marginLeft:(-size / 2) + 'px', marginTop:(-size / 2) + 'px', borderRadius:'50%', border:'2px solid #ffe14a', boxShadow:'0 0 6px #ffcf2a', pointerEvents:'none', opacity:0});
    host.appendChild(d); made++;
    try{ const an = d.animate([{opacity:.9, transform:'scale(.6)'}, {opacity:0, transform:'scale(3)'}], {duration:ms, delay:i * Math.round(ms / 5), easing:'ease-out', fill:'both'}); an.onfinish = ()=> d.remove(); }catch(e){ d.remove(); }
  }
  return made;
}
function cd1TilePhase(root){ const t = (root || document).querySelectorAll('.cd1-tile'); t.forEach(el=>{ try{ el.getAnimations({subtree:true}).forEach(a=>{ if(a.startTime !== 0) a.startTime = 0; }); }catch(e){} }); return t.length; }
function matPop(el){
  const key = el.getAttribute('data-mat'), m = matInfo(key), was = document.getElementById('matPop'); matPopClose(); if(!m || (was && was._for === el)) return;
  const p = document.createElement('div'); p.id = 'matPop'; p.className = 'mat-pop'; p.setAttribute('role', 'status'); p._for = el;
  p.innerHTML = `<b>${escapeHtml(m.name)}</b><span>${escapeHtml(m.use)}</span>`; document.body.appendChild(p);
  const r = el.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight;
  p.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width/2 - w/2)) + 'px'; p.style.top = (r.top - h - 8 > 8 ? r.top - h - 8 : r.bottom + 8) + 'px';
  const off = ()=>{ if(p.isConnected && el.isConnected && Math.abs(el.getBoundingClientRect().top - r.top) + Math.abs(el.getBoundingClientRect().left - r.left) < 6) return; removeEventListener('scroll', off, true); p.remove(); }; addEventListener('scroll', off, true);
}
function res3ForgeTabOpen(k, mapOverride){
  if((typeof adminModeEnabled !== 'undefined' && adminModeEnabled) || (typeof devModeEnabled !== 'undefined' && devModeEnabled)) return true;
  const need = mapOverride != null ? mapOverride : RES3_FORGE_TAB_MAP[k]; if(need == null) return true;
  let reach = 999; try{ reach = playerMapReach(); }catch(e){} return reach >= need;
}
function homeChipsHTML(){
  const out = []; const chip = (id, ico, n, label)=> `<button type="button" class="hv2-chip" id="${id}" aria-label="${escapeAttr(label)}"><span aria-hidden="true">${ico}</span><b>${escapeHtml(n)}</b></button>`;
  try{ if(tabOpen('raid') && featureUnlocked('raid')){ const d = liveRaidDefs()[0]; if(d){ const st = currentRaidStateFor(d), pct = st.total ? Math.max(0, Math.min(100, Math.round(100 * st.remaining / st.total))) : 0; out.push(chip('homeChipRaid', '🐲', pct + '%', TX('ui.uiux1c-chip-raid', {n: pct}))); } } }catch(e){}
  try{ const eggs = nestState().eggs.filter(e=> e.hatchAt), now = Date.now(); if(eggs.length){ const soon = Math.min(...eggs.map(e=> e.hatchAt)), left = soon - now;
    out.push(chip('homeChipEgg', '🥚', left <= 0 ? '✓' : fmtCountdown(left), left <= 0 ? TX('ui.uiux1c-chip-egg-ready') : TX('ui.uiux1c-chip-egg', {t: fmtCountdown(left)}))); } }catch(e){}
  const r = homeReadyCount(), n = r.q + r.a; if(n) out.push(chip('homeChipClaim', '🎁', String(n), TX('ui.uiux1c-chip-claim', {n})));
  return out.length ? `<div class="hv2-chips">${out.join('')}</div>` : '';
}
function nav5Wire(root){
  root.querySelectorAll('[data-n5]').forEach(b=> b.addEventListener('click', ()=>{ const t = NAV3_TABS.find(x=> x.k === b.dataset.n5); if(nav3Locked(t)){ showToast(TX('toast.that-opens-up-later-keep-pushing')); return; } t.go(); }));
  const a = root.querySelector('#homeAscendBtn'); if(a) a.addEventListener('click', ()=>{ const p = homePlaces().find(x=> x.k === 'exp'); if(p) p.go(); else { denyShake(a); showToast(TX('toast.that-opens-up-later-keep-pushing')); } });
  const x = root.querySelector('#homeExploreBtn'); if(x) x.addEventListener('click', ()=>{ if(matchState && !matchState.over){ homeGo('play'); return; }
    if(!(loadTutorialDone() || adminModeEnabled || devModeEnabled)){ if(!loadFactionChoice()) showFactionScreen(); else beginTutorialStage(loadTutorialStage()); return; }
    if(!matchState && loadTutorialDone() && loadResumeSnapshot()){ if(!resumeAbandonedMatchNow()) renderHome(); return; }
    const nf = homeNextFight(); if(nf){ conquestSelectedMap = nf.map.id; conquestSelectedNodeKey = null; } homeGo('play'); });
}
function lateReady(){ return !window.bwLateIn || bwLateIn(); }
function villageLit(){
  const lit = {}; if(!lateReady()) return lit; const put = (k, f, go)=>{ try{ if(!lit[k] && f()) lit[k] = go; }catch(e){} };
  put('camp', ()=> tabOpen('nest') && nestState().eggs.some(e=> e.hatchAt && e.hatchAt <= Date.now()), ()=> switchTab('nest'));
  put('notice', ()=> tabOpen('quests') && claimableQuestCount() > 0, ()=> openQuestsModal(claimableQuestCount() > claimableErrandCount() ? 'notices' : 'errands'));
  put('notice', ()=> tabOpen('quests') && scaleTrailClaimable(), ()=> openQuestsModal('scales'));
  put(tabOpen('quests') ? 'notice' : 'you', ()=> res4TrailOpen() && res4TrailClaimable() > 0, ()=> tabOpen('quests') ? openQuestsModal() : switchTab('trail'));
  put('notice', ()=> tabOpen('raid') && featureUnlocked('raid') && liveRaidDefs().some(d=> raidClaimsFor(d).length), ()=> openQuestsModal());
  put('you', ()=> homeReadyCount().a > 0, ()=> homeGo('achievements'));
  return lit;
}
function giftFounderRenameTicket(guild){
  if(!guild || !(Date.parse(guild.created_at) < RENAME_TICKET_GIFT_BEFORE)) return false;
  try{ if(localStorage.getItem(RENAME_TICKET_GIFT_KEY) === '1') return false; localStorage.setItem(RENAME_TICKET_GIFT_KEY, '1'); }catch(e){ return false; }
  addRenameTickets(1); return true;
}
function itemsUsableIn(m){ return !!m && !m.over && ITEM_PVE_MODES.has(m.mode) && !m.testKit && featureUnlockedSafe('fieldkit'); }
function shopsTitle(){ return merchantsUnlocked().length >= 2 ? 'Shops' : 'The Traveller’s Cart'; }
function adminCurrencyTap(kind){
  if(!adminModeEnabled || !adminAllowed() || !CURRENCY_META[kind]) return null;
  const from = Math.max(0, Math.floor(Number(myCurrencies[kind]) || 0)), to = adminCurrencyTapNext(from);
  myCurrencies[kind] = to; saveCurrencies();
  try{ logTxn({action:'adminCurrencyTap', source:'Admin', currency: kind, before: from, after: to}); }catch(e){}
  return {from, to};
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
  nav2Sync(); if(!home) setTimeout(()=>{ try{ villageLamps(); }catch(e){} }, 400);
  requestAnimationFrame(()=>{ const row = bar.querySelector('.pb-shortcuts'), cur = row && row.querySelector('.pb-sc.is-here, .pb-sc[aria-current]'); if(cur && row.scrollWidth > row.clientWidth) row.scrollLeft = Math.max(0, row.scrollLeft + cur.getBoundingClientRect().left - row.getBoundingClientRect().left - (row.clientWidth - cur.offsetWidth) / 2); });
}
function handPoseAt(x, y){
  if(!document.body.classList.contains('bw-in-match')){ handBoxC = null; return handPose(''); }
  const g = handBoxC || (handBoxC = handBox()); if(!g) return handPose('');
  const dx = parseFloat(handVars['--hand-dx']) || 0, cur = document.documentElement.dataset.hand;
  const top = g.t + (cur === 'down' ? 4 : cur === 'up' ? -12 : 0);
  handPose(y >= top && x >= g.l + dx - 12 && x <= g.r + dx + 12 ? 'up' : y < g.bfB ? 'down' : '');
}
function rollBonusCopy(r, source){
  const d = r && getCardDefs()[r.id]; if(!d || isFactionPoolDef(d)   || Math.random() >= bonusCopyChance(d.rarity)) return false;
  try{ unlockCardForPlayer(r.id, source, {foil: !!r.foil, finish: r.finish || undefined, shiny: !!r.shiny}); }catch(e){ return false; }
  r.bonusCopy = true; return true;
}
function packRevealBusy(){ const ov = document.getElementById('packOpenOverlay'); return packRevealInFlight || !!(ov && !ov.hidden) || packRevealQueue.length > 0; }
function trackMapReached(){ try{ const prog = loadConquestProgress(); const mains = mainConquestMaps(); let hi = 0; mains.forEach((m, i)=>{ if(!m.endless   && (prog.completed||[]).some(cid=> cid.indexOf(m.id + ':') === 0)) hi = i; }); return hi; }catch(e){ return 0; } }
function factionTrackPool(){ const fp = FACTION_PACKS[myFactionPackId()]; return fp ? factionPackPool(fp, 'own') : []; }
function factionCardsOfMine(){
  const defs = getCardDefs(), fp = FACTION_PACKS[myFactionPackId()]; if(!fp) return [];
  const want = fp.faction === 'hummingbirds' ? 'tribes' : '';
  return Object.keys(defs).filter(id=>{ const d = defs[id]; if(!d || d.token || d.test || isUnattainable(d)) return false; const src = cardSourceOf(d); if(src.kind !== 'pack' || (parseInt(src.tier, 10)||1) !== 11) return false; const side = src.side || ''; return side === want || side === 'shared'; });
}
function armouryOpen(){ try{ if(featureUnlocked('deck')) return true; const sp = FEATURE_SPOTS.find(x=> x.key === 'deck'); return !!(sp && spotAvailable(sp, loadConquestProgress())); }catch(e){ return true; } }
function netErrText(err){ const raw = String((err && (err.message || err.details)) || ''); return raw || TX('net.something-went-wrong'); }
function collectionStats(){
  const defs = getCardDefs();
  const ids = Object.keys(defs).filter(id=> { const d = defs[id]; return d && !d.token && !d.test && !d.hero && d.cardType !== 'materia' && !isHofVariant(d) && !d.derivedFrom && !(SPELLS_SHELVED && d.cardType === 'spell'); });
  const owned = ids.filter(id=> (!defs[id].locked && !isCardHiddenForPlayer(defs[id])) || (myCardCopies[id]||[]).length);
  const levelSum = owned.reduce((t, id)=> t + getCardLevel(id), 0);
  const SKINS_PER_CARD = 2;
  const skins = owned.length + owned.filter(id=> (myCardCopies[id]||[]).some(c=> c && c.foil)).length;
  return {ids: owned, total: ids.length, owned: owned.length, levelSum, levelMax: ids.length*10, skins, skinTotal: ids.length*SKINS_PER_CARD};
}
function res3LevelRewardName(k){ if(k === 'card') return TX('ui.res3-lt-card'); if(k === 'faction') return (FACTION_PACKS[myFactionPackIdSafe()] || {}).name || TX('ui.res3-lt-faction');
  if(k === 'leaves') return TX('ui.res4-lt-leaves', {gold: RES4_LEVEL_LEAVES.gold, dust: RES4_LEVEL_LEAVES.dust});
  const p = getShopPacks().find(x=> x.id === res4LevelPackId(k)); return p ? p.name : k; }
function myFactionPackIdSafe(){ try{ const f = loadFactionChoice(); return f === 'hummingbirds' ? 'hummingbird' : 'otter'; }catch(e){ return 'otter'; } }
function res4TrailSave(st){ try{ localStorage.setItem(RES4_TRAIL_KEY, JSON.stringify(st)); }catch(e){} }
async function socialInit(){
  socialTeardown();
  if(!sbClient || !isSignedIn()) { Social.checked = true; Social.ready = false; return; }
  try{
    const { data, error } = await cloudOwnProfile();
    if(error) throw error;
    Social.myCode = data && data.friend_code || null;
    Social.ready = true; Social.initError = null;
  }catch(e){
    const raw = String((e && (e.message || e.details)) || '');
    Social.initError = /relation .* does not exist|could not find the function|schema cache|column .* does not exist/i.test(raw) ? 'missing' : 'network';
    Social.ready = false; Social.checked = true; return;
  }
  Social.checked = true;
  await socialRefresh();
  if((cloudAsked && cloudAsked.invites) || socialBuckets().friends.length) socialLoadInvites();
  Social.heartbeat = bwLoop(()=>{ if(Date.now() - cloudLookAt < 235000) return; cloudLook(); if(currentTab==='friends') net1RefreshFriendsSeen(); }, 30000);
  cloudLook(60000);
}
function socialLive(){
  if(!Social.ready || !sbClient || !isSignedIn() || !(Social.rows.length || currentTab === 'friends')) return;
  if(!Social.friendSub) try{
    Social.friendSub = sbClient.channel('bw-me-'+cloudUserId)
      .on('postgres_changes', {event:'*', schema:'public', table:'friendships', filter:`addressee_id=eq.${cloudUserId}`}, p=>{ socialRefresh().then(()=>{ if(p.eventType==='INSERT' && p.new && p.new.status==='pending') showToast(TX('toast.new-friend-request-open-friends-to')); }); })
      .on('postgres_changes', {event:'*', schema:'public', table:'friendships', filter:`requester_id=eq.${cloudUserId}`}, p=>{ socialRefresh().then(()=>{ if(p.eventType==='UPDATE' && p.new && p.new.status==='accepted') showToast(TX('toast.friend-request-accepted'), 'ok'); }); })
      .on('postgres_changes', {event:'INSERT', schema:'public', table:'match_invites', filter:`to_id=eq.${cloudUserId}`}, ()=> socialLoadInvites())
      .on('postgres_changes', {event:'UPDATE', schema:'public', table:'match_invites', filter:`to_id=eq.${cloudUserId}`}, ()=> socialLoadInvites())
      .on('postgres_changes', {event:'UPDATE', schema:'public', table:'match_invites', filter:`from_id=eq.${cloudUserId}`}, p=> onMyInviteUpdated(p.new))
      .subscribe();
  }catch(e){}
  if(socialBuckets().friends.length) try{ gdListenInvites(); }catch(e){}
}
function refreshFriendsBadge(){
  const n = socialBuckets().incoming.length + Social.incomingInvites.length;
  document.querySelectorAll('[data-hometab="friends"] .home-badge').forEach(b=> b.remove());
  if(n>0) document.querySelectorAll('[data-hometab="friends"]').forEach(btn=>{ const s = document.createElement('span'); s.className = 'home-badge'; s.textContent = n; btn.appendChild(s); });
}
async function socialLoadInvites(){
  if(!Social.ready) return;
  const { data } = await cloudAnswer('invites', cloudUserId);
  Social.incomingInvites = cloudGood(data);
  await Registry.users.get(Social.incomingInvites.map(i=>i.from_id));
  refreshFriendsBadge();
  showInviteBanner();
}
function switchTab(tab, covered){
  walletFresh();
  setTimeout(()=>{ try{ collCheck(); }catch(e){} }, 900);
  if(tab === 'deck' && matchState && !matchState.over) return;
  if(!covered && !matchState && typeof currentTab !== 'undefined' && currentTab && tab !== currentTab && !(currentTab === 'deck' && deckDirty) && !tutorialGateBlocks(tab) && (tab === 'home' || tab === 'play' || tabOpen(tab))
     && (['nest','stomp','inventory'].includes(tab) || (tab === 'shop' && shopMode === 'premium')) && !placeCoverPending){
    placeSwap(tab, tab === 'shop' && shopMode === 'premium' ? 'premium' : tab, ()=> switchTab(tab, true)); return;
  }
  if(placeCoverPending && !covered){ placeCoverPending.swap = ()=> switchTab(tab, true); if(!['shop','nest','stomp','inventory'].includes(tab)) try{ BramblewoodPlaces.jump(); }catch(e){} return; }
  if(tab === 'inventory'){ openInventory(); return; }
  tabSwitchSeq++; pageBackOverride = null; bwSheetClose(); cxSideClose(true);
  if(!covered && tab !== (typeof currentTab !== 'undefined' ? currentTab : null)) { const from = currentTab; setTimeout(()=>{ if(from === 'trail' && currentTab === 'play' && playSubTab === 'conquest') return; uxbPageEnter(currentTab === 'trail' ? document.querySelector('.tr-page') : document.getElementById('view-' + currentTab)); }, 0); }
  if(tab !== (typeof currentTab !== 'undefined' ? currentTab : null) && document.getElementById('signInBanner')) hideSignInBanner();
  if(tab !== (typeof currentTab !== 'undefined' ? currentTab : null)) rel3CloseOnTabChange();
  setTimeout(()=>{ try{ pl2MapViewed(); }catch(e){} }, 0);
  if(tab !== (typeof currentTab!=='undefined' ? currentTab : null)) forgeReadyUsed = false;
  if(tab !== 'play') try{ caveScreenOff(); }catch(e){}
  if(tab !== 'play' && !matchState) matchReturnSpot = null;
  if(typeof currentTab!=='undefined' && currentTab==='deck' && tab!=='deck' && deckDirty){ deckLeaveGuard(()=> switchTab(tab)); return; }
  if(typeof currentTab!=='undefined' && currentTab==='deck' && tab!=='deck') endDeckDraft();
  currentTabBeforeSwitch = (typeof currentTab!=='undefined') ? currentTab : null;
  if(tab === 'profile' && currentTabBeforeSwitch && currentTabBeforeSwitch !== 'profile' && !isSignedIn()) fix3AuthReturn = {tab: currentTabBeforeSwitch, sub: (typeof playSubTab!=='undefined' ? playSubTab : null), map: (typeof conquestSelectedMap!=='undefined' ? conquestSelectedMap : null)};
  let leftForge = false;
  if(currentTabBeforeSwitch === 'codex' && tab !== 'codex' && codexSubTab === 'forge'){ codexSubTab = 'browse'; leftForge = true; }
  if(tutorialGateBlocks(tab)){ showToast(TX('toast.finish-the-tutorial-first-it-only')); tab = 'home'; }
  if(tab!=='play') exitConquestImmersive();
  if(tab!=='home' && tab!=='play' && !tabOpen(tab)){ showToast(TX('toast.that-opens-up-later-keep-pushing')); tab = 'play'; playSubTab = 'conquest'; }
  try{ document.body.dataset.tab = tab; }catch(e){}
  if(tab!=='play' || playSubTab!=='conquest') document.body.classList.remove('cq-node-focus');
  if(tab!=='play'){ const aw = document.getElementById('appWrap'); if(aw) aw.classList.remove('cq-hud', 'cq-no-tabs'); document.body.classList.remove('conquest-full', 'play-full', 'play-ex'); }
  if(tab==='deck' && currentTabBeforeSwitch!=='deck'){ try{ deckHeroView = false; }catch(e){} }
  if(tab!=='deck' && currentTabBeforeSwitch==='deck'){ try{ restoreMainDeck(); }catch(e){} }
  if(tab==='deck' && currentTabBeforeSwitch!=='deck'){ if(!deckOpenBuilderOnce){ deckShowList = true; deckEditingId = null; } deckOpenBuilderOnce = false; }
  currentTab = tab;
  syncTextFilterPage();
  try{
    const place = PLACES[tab];
    if(tab==='home') Ambience.play('home'); else if(place && place.ambience) Ambience.play(place.ambience); else if(tab!=='play') Ambience.stop();
    Object.entries(PLACES).forEach(([t, pl])=>{ const v = document.getElementById('view-' + t); if(v){ v.classList.add(pl.cls); v.dataset.sign = pl.icon + ' ' + (window.i18 ? i18(pl.sign) : pl.sign); } });
    const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(currentTabBeforeSwitch && currentTabBeforeSwitch!==tab && !reduced && !matchState && tab!=='play'){
      const v = tab==='home' ? document.querySelector('#view-home .home-menu') : tab === 'trail' ? null   : document.getElementById('view-' + tab);
      if(v){ if(v.classList.contains('view-fade')){ v.classList.remove('view-fade'); void v.offsetWidth; }   v.classList.add('view-fade'); setTimeout(()=> v.classList.remove('view-fade'), 320); }
    }
  }catch(e){}
  { const FEATURE = !['home','play','admin'].includes(tab);
    if(FEATURE && currentTabBeforeSwitch && currentTabBeforeSwitch !== tab && !['admin'].includes(currentTabBeforeSwitch)) pageCameFrom = {tab:currentTabBeforeSwitch, sub: (typeof playSubTab!=='undefined' ? playSubTab : null), map: (typeof conquestSelectedMap!=='undefined' ? conquestSelectedMap : null), forge: leftForge};
    refreshPageBar(tab); }
  try{ a11yPageH1(tab); }catch(e){}
  document.getElementById('view-home').hidden = tab!=='home';
  document.getElementById('view-codex').hidden = tab!=='codex';
  document.getElementById('view-play').hidden = tab!=='play';
  document.getElementById('view-deck').hidden = tab!=='deck';
  document.getElementById('view-shop').hidden = tab!=='shop';
  document.getElementById('view-nest').hidden = tab!=='nest';
  { const vpr = document.getElementById('view-promotion'); if(vpr) vpr.hidden = tab!=='promotion'; }
  { const vm = document.getElementById('view-market'); if(vm) vm.hidden = tab!=='market'; }
  document.getElementById('view-profile').hidden = tab!=='profile';
  document.getElementById('view-ranking').hidden = tab!=='ranking';
  { const va = document.getElementById('view-achievements'); if(va) va.hidden = tab!=='achievements'; }
  { const vp = document.getElementById('view-paths'); if(vp) vp.hidden = tab!=='paths'; }
  { const vt = document.getElementById('view-trail'); if(vt) vt.hidden = tab!=='trail'; }
  { const vs = document.getElementById('view-stomp'); if(vs) vs.hidden = tab!=='stomp'; }
  document.getElementById('view-guild').hidden = tab!=='guild';
  { const vf = document.getElementById('view-friends'); if(vf) vf.hidden = tab!=='friends'; }
  document.getElementById('view-admin').hidden = tab!=='admin';
  function safeRender(name, fn){ try{ fn(); }catch(e){ console.error('[Bramblewood] render'+name+'() failed:', e); } }
  if(tab==='home') safeRender('Home', renderHome);
  if(tab==='codex') safeRender('Codex', renderCodex);
  if(tab==='play') safeRender('Play', renderPlay);
  if(tab==='deck') safeRender('DeckSection', renderDeckSection);
  if(tab==='shop') safeRender('Shop', renderShop);
  if(tab==='nest') safeRender('Nest', renderNest);
  if(tab==='promotion') safeRender('Promotion', renderPromotionPage);
  if(tab==='market') safeRender('FleaMarket', renderFleaMarket);
  if(tab==='profile') safeRender('Profile', renderProfile);
  if(tab==='ranking') safeRender('Ranking', renderRanking);
  if(tab==='achievements') safeRender('Achievements', renderAchievementsPage);
  if(tab==='trail') safeRender('Trail', renderTrailPage);
  if(tab==='stomp'){ if(currentTabBeforeSwitch !== 'stomp'){ try{ const cd = document.getElementById('cardDetailOverlay'); if(cd && !cd.hidden){ cd.hidden = true; cd.innerHTML = ''; cardDetailOpenId = null; if(cardDetailUnbind) cardDetailUnbind();   } window.hideCardPop && window.hideCardPop(); }catch(e){} try{ window.scrollTo(0, 0); }catch(e){} } safeRender('Stomp', renderStomp); }
  if(tab==='paths') safeRender('Wildpaths', ()=>{ renderWildpaths.drawn = false; renderWildpaths(); });
  if(tab==='guild') safeRender('Guild', renderGuild);
  if(tab==='friends') safeRender('Friends', renderFriends);
  if(tab==='admin') safeRender('Admin', renderAdmin);
  safeRender('CommunityTabs', ()=> syncCommunityTabs(tab));
  try{ window.BramblewoodPlaces && BramblewoodPlaces.enter(tab, document.getElementById('view-' + tab), {from: currentTabBeforeSwitch, covered: covered === true, open: true}); }catch(e){}
  const wrap = document.getElementById('appWrap');
  if(wrap) wrap.classList.toggle('in-match', tab==='play' && !!matchState);
  document.body.classList.toggle('bw-in-match', tab==='play' && !!matchState);
  { const b = document.getElementById('brandHomeBtn'), t = TX('ui.nav4-main-menu'); if(b){ b.title = t; b.setAttribute('aria-label', t); } }
  try{ refreshTopbarDungeonKey(tab); }catch(e){}
  try{ ui14SyncMapNav(tab); }catch(e){}
  if(wrap){
    wrap.classList.toggle('tab-home', tab==='home');
    wrap.classList.toggle('tab-play', tab==='play');
  }
  nav3Sync();
}
function conquestShaderHost(){ return document.getElementById('conquestLayout') || document.getElementById('conquestCanvas'); }
function mapHeadlineHTML(map){
  const dl = isDailyDungeonMap(map) ? dungeonTicketLineHTML(map) : '';
  if(!mapHeadFolded(map)) return `<div class="conquest-scrim conquest-headline"><h3>${map.icon} ${map.name}</h3><p class="panel-sub">${map.blurb}</p>${dl}</div>`;
  const tip = TX(mapHeadOpen ? 'ui.econ3-head-hide' : 'ui.econ3-head-show');
  return `<div class="conquest-scrim conquest-headline is-chip ${mapHeadOpen ? 'is-open' : ''}"><h3 class="cqh-h"><button type="button" class="cqh-chip" aria-expanded="${mapHeadOpen}" title="${escapeAttr(tip)}" aria-label="${escapeAttr(map.name + ' · ' + tip)}"><span class="cqh-ico" aria-hidden="true">${map.icon}</span><span class="cqh-name">${map.name}</span><span class="cqh-caret" aria-hidden="true">▾</span></button></h3><p class="panel-sub">${map.blurb}</p>${dl}</div>`;
}
function mapIsOutdoors(mapId){ const k = (typeof ShaderM !== 'undefined' && ShaderM) ? ShaderM.MAP_KIND[mapId] : 0; return k !== 3 && k !== 6; }
function settingsOutsideTap(e){ const t = e.target; if(!SETTINGS_OPEN.size || (t && t.nodeType === 1 && (!t.isConnected || t.closest('.settings-wrap, [data-real="settingsBtnHud"]')))) return; if(performance.now() - settingsChangedAt < 800) return; closeAnyOpenSettingsPanel(); }
function castleEmoteMode(m){ return !!m && !m.over && !m.watch && !m.testKit && !m.fxLib && !m.puzzle && !m.replay && !['tutorial', 'sandbox', 'pc'].includes(m.mode) && castleEmotesOn(); }
function castleEmoteBtnHTML(side){
  const m = matchState; if(!castleEmoteMode(m)) return '';
  if(!M1.on){ M1.on = true; for(const t of ['keydown', 'keyup', 'blur', 'contextmenu', 'pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'click']) window.addEventListener(t, e=>{ if(matchState) m1Input(e); }, true); }
  if(side === castleEmoteSide(m)) return `<button type="button" class="m1-btn${Date.now() - (castleEmoteBtnHTML.at || 0) < CASTLE_EMOTE_GAP_MS ? ' is-cool' : ''}" data-m1="open" aria-haspopup="menu" aria-label="${escapeAttr(TX('ui.multi1-open'))}" title="${escapeAttr(TX('ui.multi1-open'))}">💬</button>`;
  const mu = castleEmoteMuted(), t = TX(mu ? 'ui.multi1-unmute' : 'ui.multi1-mute'); if(!mu && !m._m1Heard) return '';
  return `<button type="button" class="m1-btn is-mute" data-m1="mute" aria-pressed="${mu}" aria-label="${escapeAttr(t)}" title="${escapeAttr(t)}">${mu ? '🔇' : '🔔'}</button>`;
}
function castleTemper(m){ const k = String((m.conquestNode && m.conquestNode.kind) || ''); return m.raidBoss || /boss/.test(k) ? 'proud' : ['warm', 'sly', 'shy', 'warm'][hashStr('temper:' + castleFoeName(m)) % 4]; }
function rankState(kind, s){
  s = s || rankLoad(); const RK = BramblewoodRank; if(s[kind]) return RK.ensureSeason(s[kind], rankMonth());
  const st = RK.newState(kind, rankMonth()); if(kind === 'collection' && myRating !== RANK_MEAN) st.placement.prior = {mu: Math.max(50, Math.min(600, rankFromRating(myRating))), sd: RK.config().placement.returnSd};
  return st;
}
function rankAtLeastName(r){ const i = BramblewoodRank.config().ladder.names.findIndex(n=> n.toLowerCase() === String(r || '').toLowerCase()), st = rankState('collection'); return i >= 0 && Math.max(st.best | 0, rankLv(BramblewoodRank.shown(st))) > i; }