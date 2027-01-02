
function triggerDetailText(t){ let p = ''; try{ p = triggerPreviewText(t); }catch(e){ return ''; } const i = p.indexOf(', '); const d = i >= 0 ? p.slice(i + 2) : p; return d.charAt(0).toUpperCase() + d.slice(1); }
function i18nHtmlText(seg){
  try{
    const I = window.BramblewoodI18n; if(!seg || !I || !I.translate || I.current() === 'en' || !/\p{L}{2}/u.test(seg)) return seg;
    const raw = seg.replace(/&(amp|lt|gt|quot|#39|#x27|nbsp);/g, (m, e)=> ({amp:'&', lt:'<', gt:'>', quot:'"', '#39':"'", '#x27':"'", nbsp:'\u00a0'})[e]);
    const t = I.translate(raw);
    return t == null ? seg : t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }catch(e){ return seg; }
}
function bloomCopyLabel(bc){ return TX('ui.bl-head', {when: bloomCopyWhenText(bc)}); }
function parseBloomCopyText(v){ if(v && typeof v === 'object' && !Array.isArray(v)) return v.when ? v : null;
  let t = String(v||'').toLowerCase().replace(/full moon/g, 'fullmoon').replace(/poison\s*kill\w*/g, ' poisonkill ').replace(/\b(another dies|a unit dies|dies)\b/g, ' death ').replace(/\b(killed an enemy|killed|kills?)\b/g, ' kill ');
  const lm = t.match(/(\d+)\s*lumber/); t = t.replace(lm ? lm[0] : '', ' ');
  const when = Object.keys(BLOOM_COPY_COND_NAMES).filter(k=> new RegExp('\\b' + k + '\\b').test(t)); if(!when.length) return null;
  const out = {when, mode: /\bor\b/.test(t) ? 'or' : 'and'}; if(lm && Number(lm[1]) > 0) out.lumber = Number(lm[1]); return out; }
function transformCondsOf(tf){ const w = tf && (tf.when != null ? tf.when : TRANSFORM_PRESETS_APP[tf.name]); return (Array.isArray(w) ? w : [w]).filter(Boolean).map(x=> String(x).toLowerCase().replace(/\s+/g, '')); }
function valSuffix(v){ return (v === true || v === 1 || v === '1' || v == null) ? '' : ' ' + v; }
function e22FortifyParts(v){ const out = {}; if(!v) return out;
  if(typeof v === 'object'){ E22_FP.forEach(k=>{ const n = Math.round(Number(v[k])||0); if(n > 0) out[k] = n; }); return out; }
  String(v).split(/[,;&]/).forEach(x=>{ const t = x.trim().toLowerCase(); if(!t) return; const m = /([+-]?\d+)/.exec(t), n = m ? Math.abs(Number(m[1])) : 1;
    const k = /health|hp/.test(t) ? 'health' : /thorn/.test(t) ? 'thorns' : /regen/.test(t) ? 'regen' : /bolt/.test(t) ? 'bolt' : /shield/.test(t) ? 'shield' : /armou?r/.test(t) ? 'armor' : null;
    if(k && n > 0) out[k] = (out[k]||0) + n; }); return out; }
function e22ResOf(e){ const r = e && typeof e.deliveryRes === 'string' ? e.deliveryRes.toLowerCase().replace(/s$/, '') : 'lumber'; return E22_RES.includes(r) ? r : 'lumber'; }
function zoneRule(kind, n){ return TX('ui.zones2-r-' + ZONE_TX(kind), {n}); }
function eng23MigrateDelivery(d){ const e = d && d.effects; if(!e || !(e.stockpile || e.onReadyGold || e.pearl || e.pearlBed) || e.delivery || e.deliveryEvery) return d;
  const fx = Object.assign({}, e); if(fx.stockpile){ fx.delivery = fx.stockpile === true ? 1 : fx.stockpile; delete fx.stockpile; }
  if(fx.onReadyGold){ fx.deliveryEvery = fx.onReadyGold === true ? 1 : fx.onReadyGold; delete fx.onReadyGold; }
  if(fx.pearl){ fx.delivery = fx.pearl === true ? 1 : fx.pearl; fx.deliveryRes = 'pearl'; delete fx.pearl; }
  else if(fx.pearlBed){ fx.deliveryEvery = fx.pearlBed === true ? 1 : fx.pearlBed; fx.deliveryRes = 'pearl'; delete fx.pearlBed; }
  return Object.assign({}, d, {effects: fx}); }
function proLateSideLevel(mapId){
  const m = CONQUEST_MAPS.find(x=> x.id === mapId); if(!m || !m.sub) return null; const own = mapNumberOf(mapId), open = mapUnlockNumberOf(mapId); if(!(open > own)) return null;
  const main = mainConquestMaps().find(x=> mapNumberOf(x.id) === open); if(!main) return null; const fights = roadCurveFights(main); if(!fights.length) return null;
  let t = 0; fights.forEach(n=>{ try{ t += roadEnemyLevelExact(n) || 0; }catch(e){} }); return Math.round(t / fights.length * 100) / 100; }
function liegeOfApp(e){ const g = e && e.liegeGrant; return g && typeof g === 'object' && Object.keys(g).length ? g : LIEGE_DEFAULT_APP; } function skillDefaultGet(k){ return skillDefaultGets[k] || (skillDefaultGets[k] = e=> e[k]); }
function roadNever(r){ return ROAD_NEVER.includes(ROAD_RARITY_STEPS[roadRarityStep(r)]); }
function foilClass(d){ return (d && d.splashEffect==='foil') ? 'card-tile-foil' : ''; }
function lupusSay(v){ return TX('ui.sk-lupus') + (Number(v) > 1 ? ' ' + TX('ui.sk-lupus-debt', {n: Number(v)}) : ''); }
function swarmSkillText(v, n){ return Array.isArray(v) && v.length && String(v[0]).startsWith('skill:') ? TX('ui.swarm-skill', {n: n || 1, skill: v.map(t=>{ const k = String(t).replace(/^skill:/, ''), d = skillDefOf(k); return (d && d.label) || k;   }).join(' / ')}) : ''; }
function syncLateSkillDefs(){ const have = new Set(SKILL_DEFS.map(s=> s.key));   PASSIVE_DEFS.forEach(p=>{ if(p && p.key && !have.has(p.key)){ have.add(p.key); SKILL_DEFS.push(passiveToSkillDef(p)); } }); }
function sknew1WhoText(k, w){ return TX('ui.sknew1-who-' + (w === 'random' ? (SKNEW1_TOK[k].buff ? 'random-ally' : 'random-foe') : w)); }
function maskHiddenSkills(d){
  try{ if((matchState && matchState.mode === 'rogue') || document.body.classList.contains('play-ex')) return d; }catch(e){}
  if(d && d.effects && revealTut12()){ const e = d.effects, kept = {}; let n = 0;
    Object.keys(e).forEach(k=>{ if(!skillValOn(e[k])) return; if(TUT12_SHOWN.has(k)) kept[k] = e[k]; else n++; });
    return n ? Object.assign({}, d, {effects: kept, _hiddenSkills: n, _revealGated: true}) : d; }
  { const ra = cardRevealAfter(d); if(ra && !revealAfterMet(ra)){ const n = Object.keys(d.effects||{}).filter(k=> skillValOn(d.effects[k])).length;
    if(n) return Object.assign({}, d, {effects: {}, _hiddenSkills: n, _revealGated: true}); } }
  const hid = hiddenSkillsOf(d); if(!hid.length) return d;
  const e = Object.assign({}, d.effects); hid.forEach(k=>{ delete e[k]; (SKILL_REVEAL_PARTS[k]||[]).forEach(x=> delete e[x]); });
  return Object.assign({}, d, {effects: e, _hiddenSkills: hid.length}); }
function skillOrderSortChips(out, kOf){ let prev = ''; const ks = new Map(); out.forEach(h=>{ const k = kOf.get(h) || (/data-sk="(\w+)"/.exec(h) || [])[1] || prev; ks.set(h, k); prev = k; });
  const sorted = skillOrderSort(out, h=> ks.get(h)); out.length = 0; sorted.forEach(h=> out.push(h)); }
function persistLocalTxns(){
  const slim = d=> d && typeof d.art==='string' && d.art.startsWith('data:') ? Object.assign({}, d, {art:'__uploaded__'}) : d;
  try{ localStorage.setItem(TXNS_KEY, JSON.stringify(localTxns.slice(0,120).map(t=> Object.assign({}, t, {before:slim(t.before), after:slim(t.after)})))); }catch(e){}
}
function effectiveCardDefsForHash(){
  const out = Object.assign({}, CARD_DEFS_BASELINE, liveCards);
  try{ if(typeof matchState!=='undefined' && matchState && matchState.engine && matchState.engine.derivedDefs) Object.assign(out, matchState.engine.derivedDefs); }catch(e){}
  Object.keys(liveDeletes).forEach(id=>{ delete out[id]; });
  return out;
}
function cheat2Put(st){ const ls = cheat2Ls(); try{ if(ls) ls.setItem(CHEAT2_KEY, JSON.stringify(st)); }catch(e){} }
async function checkGameVersion(force){
  if(typeof location === 'undefined' || !/^https?:/.test(location.protocol) || BUILD_ID.startsWith('__') || BW.packed  ) return null;
  if(_baselineHash === null && IntegrityM && IntegrityM.cardDataHashAsync){ try{ const h = await IntegrityM.cardDataHashAsync(CARD_DEFS_BASELINE); if(_baselineHash === null) _baselineHash = h; }catch(e){} }
  if(!cardDataIntact()){
    versionBanner('bad', 'This copy of the game’s card data is damaged. Reload to get a clean copy.', 'Reload', bwCleanReload);
    try{ if(typeof cheat2Flag === 'function') cheat2Flag('card-hash', {where: 'page'}); }catch(e){}
    return 'corrupt-local';
  }
  try{
    const last = Number(sessionStorage.getItem(VERSION_SEEN_KEY)) || 0;
    if(!force && last && Date.now() - last < VERSION_CHECK_MS) return 'skipped';
    sessionStorage.setItem(VERSION_SEEN_KEY, String(Date.now()));
  }catch(e){}
  let v = null;
  try{ const r = await fetch('version.json?t=' + Date.now(), {cache:'no-store'});
    try{ if(typeof cheat2Clock === 'function') cheat2Clock(Date.parse((r.headers && r.headers.get('date')) || '')); }catch(e){}
    if(r.ok) v = await r.json(); }catch(e){ return null; }
  if(!v || !v.build) return null;
  if(v.sw === false) bwSwOff();
  if(v.build !== BUILD_ID){
    try{ if(navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(r=> r && r.update()).catch(()=>{}); }catch(e){}
    if(ui27UpdateSettled(v.build)) return 'stale-stamp';
    versionBanner('update', 'A new version of Bramblewood is out.', 'Update', ()=> ui27GoUpdate(v.build));
    return 'outdated';
  }
  if(v.cardHash && v.cardHash !== baselineCardHash()){
    versionBanner('bad', 'The card data for this version doesn’t check out. Reload, and tell us if this keeps happening.', 'Reload', bwCleanReload);
    try{ if(typeof cheat2Flag === 'function') cheat2Flag('card-hash', {where: 'version.json'}); }catch(e){}
    return 'corrupt';
  }
  return 'ok';
}
function bwSwOn(){ try{ if(BW.packed || bwSwStop || !navigator.serviceWorker || location.protocol !== 'https:' || window.top !== window || (navigator.connection || {}).saveData) return; if(/[?&]nosw\b/.test(location.search)) return bwSwOff(); navigator.serviceWorker.register('sw.js', {updateViaCache: 'none'}).catch(()=>{}); }catch(e){} }
function loadStandardDeck(){
  try{ const raw = localStorage.getItem(STANDARD_DECK_KEY); if(raw) return JSON.parse(raw)||{}; }catch(e){}
  const out = {}; Object.keys(myDeckCounts||{}).forEach(id=>{ if(id!==HERO_ID) out[id] = myDeckCounts[id]; }); return out;
}
function getCardDefs0(){
  if(standardMatchActive) return buildStandardDefs();
  const base = baseCardDefs(), sig = matchDefsOverlay ? Object.keys(matchDefsOverlay).join(',') : '';
  if(_cardDefsCache && _cardDefsBase === base && sig === _cardDefsSig) return _cardDefsCache;
  const res = Object.assign({}, base, matchDefsOverlay);
  _cardDefsBase = base;
  _cardDefsCache = res; _cardDefsSig = sig;
  if(!_cardDefsTick){ _cardDefsTick = true; let ms = performance.now() < 20000 ? 1000 : 0;   try{ if(matchState && (matchState.resolving || !matchState.over)) ms = 1000; }catch(e){} try{ if(!ms && currentTab === 'codex') ms = 1500; }catch(e){} try{ if(!ms && document.documentElement.classList.contains('po2-open')) ms = 1500; }catch(e){}         setTimeout(_cardDefsExpire, ms); }
  return res;
}
function _cardDefsExpire(){
  let live = false; try{ live = !!(matchState && !matchState.over); }catch(e){}
  if(live && _cardDefsCache){ setTimeout(_cardDefsExpire, 1000); return; }
  _cardDefsCache = null; _cardDefsTick = false;
}
function cardSourceOf(d){
  if(d && d.source && d.source.kind) return d.source;
  if(TUTORIAL_REWARD_IDS.includes(d.id)) return {kind:'base', auto:true, tutorialReward:true};
  const rawLocked = !!((liveCards[d.id] || CARD_DEFS_BASELINE[d.id] || d).locked);
  if(d.rarity==='starter' || d.basic || d.id==='wandering-traveller' || !rawLocked) return {kind:'base', auto:true};
  return {kind:'unsorted', auto:true};
}
function isClanOwn(d){ return !!d && cardSourceOf(d).kind === 'clan'; }
function clanFromMap(id){ const c = CLAN_TOKENS[id], n = c ? mapUnlockNumberOf(c.maps[0]) : null; return n == null ? 0 : n; }
function packsetTierOf(d){ const st = packsetState; return packsetOff || !st || !st.tiers ? 0 : st.tiers[d.derivedFrom || d.id] || 0; }
function rw3IsBaby(d){ if(!d || d.kind !== 'baby' || d.token || isEasterEgg(d) || rw3IsReward(d)) return false; const k = cardSourceOf(d).kind; return k === 'pack' || k === 'base' || k === 'unsorted'; }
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
function mapUnlockNumberOf(mapId, seen){
  const all = typeof CONQUEST_MAPS!=='undefined' ? CONQUEST_MAPS : [], m = all.find(x=> x.id===mapId); if(!m) return null;
  const n = mapNumberOf(mapId); if(!m.sub) return n; seen = seen || new Set(); if(seen.has(mapId)) return n; seen.add(mapId);
  const after = m.entry && m.entry.afterMapCleared, an = after ? mapUnlockNumberOf(after, seen) : null;
  return Math.max(n || 0, an || 0);
}
function mainConquestMaps(){ return (typeof CONQUEST_MAPS!=='undefined' ? CONQUEST_MAPS : []).filter(m=> !m.sub); }
function onCardsChanged(){
  invalidateCardDefs();
  if(currentTab==='codex') renderCodex();
  if(currentTab==='deck' && deckSubTab==='sim') { renderSimPools(); }
  if(currentTab==='play') { renderHand(); renderBoard(); }
}
function dropStaleArtPath(id, d){
  if(!d || typeof d.art !== 'string') return d;
  const m = /^assets\/cards\/([^/?.]+)\.(png|webp|jpe?g)(\?|$)/.exec(d.art);
  if(!m || m[1] !== id) return d;
  const base = CARD_DEFS_BASELINE[id]; if(!base || !base.art) return d;
  return Object.assign({}, d, {art: base.art});
}
function net1OvrSlim(r){ return r.deleted ? r : {id: r.id, data: r.data, deleted: r.deleted, deleted_snapshot: null, updated_at: r.updated_at}; }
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
function menuMusicVolume(){ return musicLevel(CALM_MUSIC_KEY, 0.6); }
function ambienceKindForMatch(m){
  const mapId = (m && m.conquestNode && m.conquestNode.mapId) || 'm1';
  const k = (typeof BramblewoodShaders!=='undefined' && BramblewoodShaders.MAP_KIND) ? BramblewoodShaders.MAP_KIND[mapId] : 0;
  return k == null ? 0 : k;
}
function codexViewModeStored(){ const m = uiSticky('codexView').mode; return m === 'full' ? 'full' : m === 'grid' ? 'compressed' : 'album'; }
function applyFxLevel(){ try{ document.documentElement.dataset.fx = fxLevelShown();   }catch(e){} }
function fxAutoEnabled(){ try{ return localStorage.getItem(FX_AUTO_KEY) !== 'off'; }catch(e){ return true; } }
function cx5Line(defs, visible){
  const bar = document.querySelector('#codexBody > .nav2-rail .ib-bar'); if(!bar) return;
  let b = bar.querySelector('.cx-goal');
  if(!b){ b = document.createElement('button'); b.type = 'button'; b.className = 'cx-goal'; bar.insertBefore(b, bar.firstChild); }
  const lad = bar.querySelector('.cx-ladder'); if(lad) lad.dataset.word = TX('ui.cx5-owned');
  const up = document.querySelector('body > .coll-up'); if(up){ up.classList.add('in-line'); bar.insertBefore(up, b); }
  clearTimeout(cx5T); cx5T = setTimeout(()=>{ try{ if(!b.isConnected) return;
    const c = collectionScoreInfo(), nx = adminModeEnabled ? null : cx5Next(defs, visible);
    const lv = TX('ui.cx5-goal', {n: Math.ceil((c.next - c.score) / 10), m: c.level + 1}), to = nx ? TX('ui.cx5-next', {where: TX('ui.cx5-at', {n: nx.no, where: nx.where})}) : '';
    b.innerHTML = `<span class="cx-goal-lv">${escapeHtml(lv)}</span><i class="cx-goal-bar" aria-hidden="true"><b style="width:${c.pct}%"></b></i>${to ? `<span class="cx-goal-next">${escapeHtml(to)} ›</span>` : ''}`;
    b.setAttribute('aria-label', lv + (to ? ' · ' + to : ''));
    b.onclick = nx ? ()=>{ codexFilter.shelf = 'map'; codexFilter.q = ''; const q = document.getElementById('cxSearch'); if(q) q.value = ''; codexClearFilters(); const S = codexAlbumState; if(!S) return; const i = S.pages.findIndex(p=> p.parts.some(q=> q.sec.key === nx.key && (q.ids.includes('?' + nx.id) || q.ids.includes(nx.id)))); if(i >= 0) albumGo(i); } : null;
  }catch(e){ console.warn(e); } }, 60);
}
function artPosStyle(d){ const n = artPosOf(d); return n === null ? '' : ` data-apy style="--apy:${n}; object-position:50% ${n}%"`; }
function battlefieldMapClass(m){
  const override = loadBattlefieldBgOverride();
  if(override && override!=='auto'){
    if(override==='calm') return 'map-calm';
    const oc = MAP_BATTLEFIELD_CLASS[override] || '';
    return oc && MAP_ART_IDS.has(override) ? oc + ' has-floor-art' + art19Cls(override, m) : oc;
  }
  let mapId = m && m.conquestNode && m.conquestNode.mapId;
  if(!mapId && m && m.mode !== 'tutorial'){ const own = (m.raidDef || m.raidBoss) ? raidGroundOf(m) : ARENA_FIGHT_MODES.has(m.mode) && !m.testKit && !m.fxLib ? 'marena' : null;
    if(own && MAP_BATTLEFIELD_CLASS[own]) return MAP_BATTLEFIELD_CLASS[own] + (MAP_ART_IDS.has(own) ? ' has-floor-art' + art19Cls(own, m)   : ''); }
  if(!mapId && m && m.mode !== 'tutorial'){ if(!m.bfMapId){ const ids = Object.keys(MAP_BATTLEFIELD_CLASS).filter(id=> MAP_ART_IDS.has(id) && id !== 'marena' && id !== 'mabyss'); m.bfMapId = ids.length ? ids[Math.floor(Math.random()*ids.length)] : null; } mapId = m.bfMapId; }
  const cls = (mapId && MAP_BATTLEFIELD_CLASS[mapId]) || '';
  if(!cls && m && m.mode === 'tutorial') return 'bf-tutorial';
  return cls && MAP_ART_IDS.has((typeof MAP_ART_ALIAS !== 'undefined' && MAP_ART_ALIAS[mapId]) || mapId) ? cls + ' has-floor-art' + art19Cls(mapId, m) : cls;
}
function cardArchetypeKey(d){
  const line = inferMechanicLine(d||{}); if(line && line !== 'none' && line !== 'None' && CARD_ARCHETYPE_MARK[line]) return line;
  if((d.archetypes||[]).includes('Ecclesia') || d.prayerReq > 0) return 'grace';
  return null;
}
function equipTimeOf(d){ const e = (d && d.equip) || {}; return Math.max(0, Math.round(e.turns == null ? 1 : Number(e.turns) || 0)); }
function socketsRevealed(){ try{ if(typeof adminModeEnabled !== 'undefined' && adminModeEnabled && adminAllowed()) return true; }catch(e){} try{ return furthestMapReached() >= SOCKET_REVEAL_MAP; }catch(e){ return false; } }
function cardSizeAttr(opts){ const s = opts && opts.size; return CARD_SIZES.includes(s) ? ` data-size="${s}"` : ''; }
function nmFitScale(name){ const w = nmWidthEm(name); return w <= NM_ROOM_EM ? 1 : Math.max(NM_MIN_SCALE, Math.round(NM_ROOM_EM / w * 100) / 100); }
function nmWaitEm(w){ w = w | 0; return w <= 0 ? 0 : w > 4 ? 2.1 : Math.round((.9 * w + .35) * 100) / 100; }
function nmShown(name){ try{ return (window.BramblewoodI18n && BramblewoodI18n.translate(String(name || ''))) || name; }catch(e){ return name; } }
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
function eng28DeathTrig(t){ return !!(t && typeof t.on === 'string' && /^onDeath/.test(t.on)); }
function triggerBadges(d, live){
  const trs = (d && d.effects && Array.isArray(d.effects.triggers)) ? d.effects.triggers : [];
  const m = typeof matchState !== 'undefined' ? matchState : null;
  return trs.map((t, k)=>{
    if(live && m && live.uid != null && triggerSpent(t, live, trs)){
      const key = live.uid + ':' + k; m._spentTrig = m._spentTrig || {};
      const at = m._spentTrig[key] || (m._spentTrig[key] = Date.now()), age = Date.now() - at;
      if(age >= SPENT_TRIG_MS) return '';
      const tip = trigLeadIcon(t) + ' ' + (()=>{ try{ return triggerPreviewText(t); }catch(e){ return ''; } })() + ' (used up)';
      return `<span class="ab-trig is-spent" style="animation-delay:-${age}ms" title="${escapeAttr(tip)}"><i class="ab-bolt">${trigLeadIcon(t)}</i><i class="ab-arrow">→</i>${triggerActionEmoji(t)}</span>`;
    }
    const off = triggerIsOff(t, live, d);
    const tip = trigLeadIcon(t) + ' ' + (()=>{ try{ return triggerPreviewText(t); }catch(e){ return ''; } })() + (off ? ' (off for now: it is Waiting, Stunned, Frozen or Asleep)' : '');
    const clock = t.on === 'perTurn', lead = trigLeadIcon(t);
    return `<span class="ab-trig${off ? ' is-off' : ''}${clock ? ' is-clock' : ''}" data-hook="${escapeAttr(t.on || '')}" title="${escapeAttr(tip)}"><i class="ab-bolt">${lead}</i><i class="ab-arrow">→</i>${triggerActionEmoji(t)}</span>`;
  });
}
function ui11BloomImpossible(bw, bopts){
  try{ if(!(bopts && bopts.live) || !matchState || matchState.over || bopts.live.inBloom || !bw || typeof bw !== 'object') return false;
    const when = (Array.isArray(bw.when) ? bw.when : [bw.when]).filter(Boolean); if(!when.length) return false;
    const can = k=> (k === 'tide' || k === 'ebb') ? !!matchHasTide(matchState) : true, oks = when.map(can);
    return bw.mode === 'or' ? !oks.some(Boolean) : !oks.every(Boolean);
  }catch(e){ return false; }
}
function abilityBadges(d, bopts){
  d = maskHiddenSkills(d);
  const e = quickLiveFx(d.effects||{}, bopts && bopts.live);
  const n1 = v=> (v === 1 || v === true || v === '1') ? '' : v;
  const out = [], kOf = new Map(), put = (k, h)=>{ if(h) kOf.set(h, k); out.push(h); };
  if(e.poison){ const ui7P = !!(bopts && bopts.live), ui7T = ui7P ? escapeAttr(TX('ui.ui7-poison-skill-tip', {n: e.poison === true ? 1 : e.poison})) : '';
    put('poison', `<span class="ab-poison"${ui7P ? ` title="${ui7T}" aria-label="${ui7T}"` : ''}>${iconHTML('poison', '☠')}${ui7P ? '' : n1(e.poison)}</span>`); }
  if(e.bounty) put('bounty', `<span class="ab-bounty">${iconHTML('bounty', '🏆')}${n1(e.bounty)}</span>`);
  if(e.explode) put('explode', `${iconHTML('explode', '💣')}${e.explode.time}/${e.explode.damage}`);
  if(e.thorns) put('thorns', `${iconHTML('thorns', '🌵')}${n1(e.thorns)}`);
  if(e.evasive) put('evasive', `<span class="ab-evasive" title="Evasive: dodges half of single-target hits">${iconHTML('evasive', '🍃')}</span>`);
  if(e.thanatosis){ const lv = bopts && bopts.live, used = !!(lv && lv.uid != null && (()=>{ try{ const lc = currentCardByUidSafe(lv.uid); return lc && lc.thanatosisUsed; }catch(err){ return false; } })());
    put('thanatosis', `<span class="ab-sk${used ? ' is-used' : ''}" data-sk="thanatosis" title="${escapeAttr(TX(used ? 'ui.eng33-thanatosis-used' : 'ui.eng33-thanatosis-chip'))}">${iconHTML('thanatosis', '😵')}</span>`); }
  if(e.undead){ const lv = bopts && bopts.live; let used = !!(lv && lv.uid != null && (()=>{ try{ const lc = currentCardByUidSafe(lv.uid); return lc && lc.revivedOnce; }catch(err){ return false; } })());
    if(lv && used && pips3Ghost(bopts)) used = false;
    if(lv && used) {   } else
    put('undead', lv ? `<span class="ab-revive ab-revive-label${used ? ' is-used' : ''}" title="${escapeAttr(TX(used ? 'ui.eng9-undead-used' : 'ui.eng9-undead-chip'))}">${iconHTML('revive', '↺')}<b>${escapeHtml(TX('ui.eng9-undead-name'))}</b></span>` : `<span class="ab-revive" title="${escapeAttr(TX('ui.eng9-undead-chip'))}">${iconHTML('revive', '↺')}</span>`); }
  { const ui5Fight = !!(bopts && (bopts.live || bopts.hand)) && (()=>{ try{ return !!(matchState && !matchState.over); }catch(err){ return false; } })();
    const ui5Map = !ui5Fight || (()=>{ try{ return !!matchHasTide(matchState); }catch(err){ return true; } })();
    const p3Live = !!(ui5Fight && bopts.live && bopts.live.uid != null), ui5Show = ui5Map || p3Live;
    const isHandChip = !!(ui5Fight && bopts.hand && !bopts.live);
    const lt = (e.tide || e.swimmer) && bopts && (bopts.live || bopts.hand) && ui5Map ? liveTideState(e) : null;
    const hcls = isHandChip ? ' tide-hand' + (lt ? '' : ' tide-hand-off') : '', hdat = isHandChip ? ` data-tide-on="${lt ? 1 : 0}"` : '';
    const tideN = typeof eng25TideN === 'function' ? eng25TideN(e) : 1;
    if(e.tide && ui5Show) put('tide', `<span class="ab-tide${lt ? ' tide-live tide-' + lt.k : ''}${hcls}"${hdat} title="${lt ? escapeAttr((tideN > 1 ? 'Tide ' + tideN + ': ' : '') + lt.name + ' – ' + lt.bonus) : 'Tide'}">${lt && lt.k === 'ebb' ? iconHTML('tide-ebb', '🐚') : iconHTML('tide', '🌊')}${tideN > 1 ? tideN : ''}</span>`);
    if(e.swimmer && ui5Show) put('swimmer', lt ? `<span class="ab-tide tide-live tide-${lt.k}${hcls}"${hdat} title="${escapeAttr('Swimmer – ' + (lt.k === 'ebb' ? 'Ebb' : lt.k === 'high' ? 'High Tide' : 'On Tide') + ', ' + lt.bonus)}">${iconHTML('swimmer', '🏊')}</span>` : `<span${isHandChip ? ` class="${hcls.trim()}"${hdat}` : ''} title="${escapeAttr(swimmerLine(e))}">${iconHTML('swimmer', '🏊')}</span>`); }
  if(e.rainmaker) put('rainmaker', `${iconHTML('rainmaker', '🌧️')}`); if(e.rainrunner) put('rainrunner', `${iconHTML('rainrunner', '🌦️')}${n1(e.rainrunner)}`); if(e.moonborn) put('moonborn', `${iconHTML('moonborn', '🌕')}${n1(e.moonborn)}`); if(e.frostbite) put('frostbite', `${iconHTML('frostbite', '🦷❄️')}`);
  if(e.esprit) put('esprit', `<span title="Esprit">${iconHTML('esprit', '🤝')}${n1(e.esprit)}</span>`); if(e.rally) put('rally', `<span title="Rally">${iconHTML('rally', '🚩')}${n1(e.rally)}</span>`);
  if(e.natureForce) put('natureForce', `<span title="Nature's Force">${iconHTML('nature-force', '🌪️')}${n1(e.natureForce)}</span>`);
  if(e.crepuscular || e.crepuscularHp) put('crepuscular', `<span title="Crepuscular">${iconHTML('crepuscular', '🌆')}</span>`); if((e.sunshy || e.nightblind) && !(bopts && bopts.live)) { if(e.sunshy) put('sunshy', `<span title="Sun-shy">${iconHTML('sunshy', '🕶️')}</span>`); if(e.nightblind) put('nightblind', `<span title="Night-blind">${iconHTML('nightblind', '🌑')}</span>`); }
  else if(e.sunshy || e.nightblind){ const lv = bopts.live; if(ui3SightBlindNow(e, lv) && !(lv.blind > 0)) put('sunshy', `<span class="ab-blindnow" title="${escapeAttr('Blind: ' + (STATUS_KEYWORDS.find(k=> k.k === 'blind') || {}).text)}">${iconHTML('blind-now', '🕶️')}</span>`); }
  if(e.shedding) put('shedding', `<span title="Shedding">${iconHTML('shedding', '🐍')}${e.shedding===3||e.shedding===true?'':e.shedding}</span>`);
  if(e.molting) put('molting', `<span title="Molting">${iconHTML('molting', '🦀')}${e.molting}</span>`);
  if(e.dynamite) put('dynamite', `<span class="ab-dyn" title="Dynamite: explodes ${e.dynamite} rounds after it lands, for ${Number(e.dynamiteDmg)||5} fire damage">${iconHTML('dynamite', '🧨')}${e.dynamite}</span>`);
  if(e.helmet && (!eng27HelmetGone(bopts) || pips3Ghost(bopts))) put('helmet', `<span title="Helmet: half the shots aimed at it glance off"><svg class="ab-helm" viewBox="0 0 24 20" width="1em" height="0.85em" aria-hidden="true"><path d="M3 14 C3 6 8 2 12 2 C16 2 21 6 21 14 Z" fill="#8fa3b8" stroke="#3b4652" stroke-width="1.4"/><path d="M1 14 H23 V16.5 Q12 19 1 16.5 Z" fill="#6e8296" stroke="#3b4652" stroke-width="1.2"/><circle cx="8" cy="9" r="1" fill="#e9f1f8"/><circle cx="12" cy="6" r="1" fill="#e9f1f8"/><circle cx="16" cy="9" r="1" fill="#e9f1f8"/><path d="M6 8 Q8 5 11 4.5" stroke="#d8e6f2" stroke-width="1" fill="none" opacity=".7"/></svg></span>`);
  if(e.bludgeon) put('bludgeon', `<span title="Bludgeon">${iconHTML('bludgeon', '🔨')}</span>`); if(e.snipe) put('snipe', `<span title="Snipe">${iconHTML('snipe', '🎯')}${n1(e.snipe)}</span>`);
  if(e.kinship) put('kinship', `<span title="Kinship ${escapeAttr(e.kinship.type||'')}: +${e.kinship.atk||0}/+${e.kinship.hp||0}">${iconHTML('kinship', '🫶')}</span>`); if(e.rocket) put('rocket', `<span title="Rocket">${iconHTML('rocket', '🚀')}${n1(e.rocket)}</span>`);
  if(e.loneWolf) put('loneWolf', `<span title="Lone Wolf">${iconHTML('lone-wolf', '🐺')}</span>`); if(e.sociable) put('sociable', `<span title="Sociable">${iconHTML('sociable', '🫂')}</span>`);
  if(e.coffee) put('coffee', `<span title="Coffee">${iconHTML('coffee', '☕')}${n1(e.coffee)}</span>`); if(e.dry) put('dry', `<span title="Dry">${iconHTML('dry', '🏜️')}</span>`);
  if(e.darksight) put('darksight', `<span title="Darksight: it can see in darkness">${iconHTML('darksight', '👁️')}</span>`);
  if(e.castDarkness) put('castDarkness', `<span title="${escapeAttr(TX('ui.sk-cast-darkness'))}">${iconHTML('cast-darkness', '🌘')}</span>`); if(e.trueStrike) put('trueStrike', `<span title="${escapeAttr(TX('ui.sk-true-strike'))}">${iconHTML('true-strike', '💯')}</span>`);
  if(e.illuminate || e.lantern) put('illuminate', `<span title="Illuminate: lights up the dark">${iconHTML('illuminate', '🏮')}</span>`);
  if(e.nursing) put('nursing', `<span title="${escapeAttr(n1Line('nursing', e.nursing, e))}">${iconHTML('nursing', '🍼')}${n1(e.nursing === true ? 2 : e.nursing)}${e.nursingWho === 'all' ? '<small>×</small>' : ''}</span>`);
  if(e.injured){ const dies = n1Dies(d); put('injured', `<span class="ab-sk${dies ? ' n1-dies' : ''}" data-sk="injured" title="${escapeAttr(dies ? TX('ui.n1-dies') : n1Line('injured', e.injured, e))}">${iconHTML('injured', '🩹')}${n1(e.injured)}${dies ? '💀' : ''}</span>`); }
  if(e.landslide) put('landslide', `<span title="Landslide">${iconHTML('landslide', '🪨')}${n1(e.landslide)}</span>`);
  if(e.inspiring) put('inspiring', `${iconHTML('inspiring', '📯')}${n1(e.inspiring)}`);
  if(e.friction) put('friction', `<span class="ab-friction" title="Friction: hurts its adjacent allies when it attacks">${iconHTML('friction', '⚙️')}${n1(e.friction)}</span>`);
  if(e.lumberjack) put('lumberjack', `${iconHTML('lumberjack', '🪓')}`); if(e.heavyMetal) put('heavyMetal', `${iconHTML('heavy-metal', '🤘')}`);
  if(e.timber) put('timber', `${iconHTML('timber', '🌲')}`); if(e.rockSolid) put('rockSolid', `${iconHTML('rock-solid', '🪨')}`); if(e.ironWill) put('ironWill', `${iconHTML('iron-will', '🔩')}`);
  if(e.loyal || e.loyalGrant) put('loyal', `<span class="ab-sk${zeitLitNow('loyal', bopts) ? ' zeit-live' : ''}" data-sk="loyal">${iconHTML('loyal', '🎖️')}</span>`); if(e.usurper || e.usurperGrant) put('usurper', `<span class="ab-pair${zeitLitNow('usurper', bopts) ? ' ab-sk zeit-live' : ''}" data-sk="usurper">${iconHTML('usurper', '👑')}<i>🗡️</i></span>`);
  if(e.shell) put('shell', `<span title="Shell">${iconHTML('shell', '🐢')}${n1(e.shell)}</span>`); if(e.pitchfork) put('pitchfork', `<span title="Pitchfork: one swing, 4 prongs, half Attack each">${iconHTML('pitchfork', '🍴')}</span>`); if(e.trident) put('trident', `<span title="Trident: one swing, full Attack in front, half beside it">${iconHTML('trident', '🔱')}</span>`); if(e.octolash) put('octolash', `<span title="Octolash: the 8 nearest enemy units">${iconHTML('octolash', '🐙')}</span>`);
  { const lv = bopts && bopts.live && bopts.live.speed != null ? Number(bopts.live.speed)||0 : (Number(e.speed)||0);
    if(lv) put('speed', `<span class="ab-speed" title="Speed ${lv}: the fastest units swing first">🐇${amendNum(lv, (ownDefOf(d).effects||{}).speed)}</span>`); }
  if(e.haste){ const t = eng28PipTip('haste', e.haste, e, ''); put('haste', `<span title="${escapeAttr(t)}">${iconHTML('haste', '🏃')}</span>`); }
  if(e.rabid) put('rabid', `<span title="Rabid ${numOr(e.rabid, 2)}: hits add ${numOr(e.rabid, 2)} Poison; Swimmers and water hit it for double">${iconHTML('rabid', '🤬')}${numOr(e.rabid, 2) === 2 ? '' : numOr(e.rabid, 2)}</span>`);
  if(e.cower) put('cower', eng15CowerChip(e, !!(bopts && bopts.live && bopts.live.cowering)));
  if(e.ghost) put('ghost', `<span title="Ghost: normal attacks pass through it">${iconHTML('ghost', '👻')}</span>`);
  if(e.ichor) put('ichor', `<span title="Ichor ${e.ichor}: whoever hits it takes ${e.ichor} acid, loses 1 Armor, Bleeds 1">${iconHTML('ichor', '🧪')}${n1(e.ichor)}</span>`);
  if(e.irradiated) put('irradiated', `<span title="Irradiated ${e.irradiated}: gives Irradiation to its adjacent units and the enemy facing it">${iconHTML('irradiated', '☢️')}${n1(e.irradiated)}</span>`);
  if(e.shade) put('shade', `<span title="Shade: half damage from non-magic attacks at night or in darkness">${iconHTML('shade', '🌫️')}</span>`);
  if(e.shadow) put('shadow', `<span title="Shadow: at night or in darkness, attacks at it miss 1 in 2">${iconHTML('shadow-skill', '👤')}</span>`);
  if(e.supreme) put('supreme', `<span class="ab-supreme" title="Supreme: magic attacks that crush every defence; takes half from non-magic damage">${iconHTML('supreme', '✨')}</span>`);
  if(e.twin) put('twin', `<span title="Twin: a token twin arrives with it">${iconHTML('twin', '👯')}</span>`);
  if(e.sprout) put('sprout', `<span title="Sprout: Growth Sprouts arrive with it">${iconHTML('sprout', '🌱')}${n1(e.sprout)}</span>`);
  if(e.growth) put('growth', `<span title="Growth: counts toward every Swarm">${iconHTML('growth', '🌿')}</span>`);
  if(e.moonpull) put('moonpull', `<span class="ab-pair" title="Moonpull: when it arrives, the Tide comes in">${iconHTML('moonpull', '🌙')}<i>🌊</i></span>`);
  if(e.bloomCopy && !(bopts && bopts.live && (bopts.live.bloomed || bopts.live.bloomCopy)) && !ui11BloomImpossible(e.bloomCopy, bopts)){   const lv = bopts && bopts.live, spent = !!(lv && lv.bloomed);   put('bloomCopy', `<span class="ab-bloom ab-bloomcopy${spent ? ' is-spent' : ''}" title="${escapeAttr(bloomCopyLabel(e.bloomCopy) + (lv && lv.bloomCopy ? ' · ' + TX('ui.bl-is-copy') : spent ? ' · ' + TX('ui.bl-bloomed') : '') + '\n' + eng19BloomFillText(e.bloomCopy)  )}">🌸</span>`); }
  if(e.bloomWhen && !ui11BloomImpossible(e.bloomWhen, bopts)){ const on = !!(bopts && bopts.live && bopts.live.inBloom); put('bloomWhen', `<span class="ab-bloom${on ? ' is-on' : ''}" title="${escapeAttr(bloomLabel(e.bloomWhen) + (on ? ' (in bloom now)' : ''))}">${on ? '🌸' : '🌷'}</span>`); }
  if(e.wave){ const w = waveParts(undefined, e); put('wave', `<span title="Wave${w.n > 1 ? ' ' + w.n : ''}: its hits push the unit ${w.n === 1 ? 'one column' : w.n + ' columns'} ${w.way === 'either' ? 'either way, leaning inward' : w.way === 'alternate' ? 'left, then right' : w.way}; a crash hurts both">〰️${w.n > 1 ? n1(w.n) : ''}</span>`); }
  if(e.brood) put('brood', `<span title="Brood ${e.brood === true ? 1 : e.brood}: brood tokens hatch beside it">${iconHTML('brood', '🥚')}${n1(e.brood)}</span>`);
  if(e.supremeTide) put('supremeTide', `<span class="ab-supreme ab-supreme-tide" title="Supreme Tide: +2 Attack and +2 Armor every round, Flood or Ebb"><span class="ab-pair">${iconHTML('supreme-tide', '✨')}<i>🌊</i></span></span>`);
  if(e.crabClaws) put('crabClaws', `<span title="Crab Claws: attacks left or right only (the bramble when neither has a unit)">${iconHTML('crab-claws', '🦞')}</span>`);
  if(e.meiosis) put('meiosis', `<span title="Meiosis ${e.meiosis === true ? 1 : e.meiosis}: splits in two when it dies">${iconHTML('meiosis', '🧫')}${n1(e.meiosis)}</span>`);
  if(e.nullify) put('nullify', `<span class="ab-nullify" title="Nullify: its hits get no reaction; what it kills goes to the ${EXILE_ZONE_NAME}">${iconHTML('nullify', '🚫')}</span>`);
  if(e.restless) put('restless', `<span title="Restless: steps toward the nearest enemy every round">${iconHTML('restless', '👣')}</span>`);
  if(e.charge){ const cp = chargeParts(e.charge) || {n:1}; put('charge', `<span class="ab-charge" title="${escapeAttr(chargeLabel(e.charge))}">${iconHTML('charge', '⏲️')}${cp.n}</span>`); }
  if(e.tornado) put('tornado', `<span title="Tornado ${e.tornado === true ? 1 : e.tornado}: when it arrives, enemy units are flung to other columns">${iconHTML('tornado', '🌪️')}💨${n1(e.tornado)}</span>`);
  if(e.avalanche) put('avalanche', `<span title="Avalanche ${e.avalanche === true ? 1 : e.avalanche}: when it arrives, every grounded enemy takes damage and +1 Wait">${iconHTML('avalanche', '🏔️')}${n1(e.avalanche)}</span>`);
  if(e.tsunami) put('tsunami', `<span title="Tsunami ${e.tsunami === true ? 1 : e.tsunami}: when it arrives, every enemy +1 Wait; non-swimmers take damage">${iconHTML('tsunami', '🌊')}💥${n1(e.tsunami)}</span>`);
  if(e.dragonLightning) put('dragonLightning', `<span class="ab-dragon-bolt" title="Dragon Lightning ${e.dragonLightning === true ? 1 : e.dragonLightning}: its hits call red lightning on the target and a unit adjacent to it">${iconHTML('dragon-lightning', '🐉')}⚡${n1(e.dragonLightning)}</span>`);
  if(e.wither) put('wither', `<span title="Wither ${e.wither === true ? 1 : e.wither}: its hits wither the target (max Health falls for 3 rounds, no healing)">${iconHTML('wither', '💀')}${n1(e.wither)}</span>`);
  if(d.hatchInto) put('hatchInto', `<span title="Egg: cracks open into a random ${escapeAttr(eggKindLabel(d))} card when Ready">${iconHTML('hatch-into', '🥚')}</span>`);
  if(e.fencing) put('fencing', `<span title="Fencing: Evasive and Swift units can't dodge its attacks">${iconHTML('fencing', '🤺')}</span>`);
  if(e.fireball) put('fireball', `<span class="ab-fireball" title="Fireball ${numOr(e.fireball, 15)}: when Ready, a 3-wide fireball on a random enemy unit">${iconHTML('fireball', '🟠')}${n1(numOr(e.fireball, 15))}</span>`);
  if(e.meteor) put('meteor', `<span title="Meteor ${numOr(e.meteor, 20)}: when Ready, a meteor crashes onto a random enemy column">${iconHTML('meteor', '☄️')}${n1(numOr(e.meteor, 20))}</span>`);
  if(e.banana) put('banana', `<span title="Banana ${numOr(e.banana, 3)}: every round, last, it eats it (if hurt) or throws it">${iconHTML('banana', '🍌')}${n1(numOr(e.banana, 3))}</span>`);
  if(e.bananarang) put('bananarang', `<span class="ab-pair" title="Bananarang ${numOr(e.bananarang, 3)}: a boomerang it may eat when it comes home">${iconHTML('bananarang', '🍌')}<i>🪃</i></span>`);
  if(e.durian){ const db = bopts && bopts.live ? (Number(bopts.live.thornsBonus)||0) : 0; put('durian', `<span class="ab-durian" title="Durian${numOr(e.durian, 1) > 1 ? ' ' + numOr(e.durian, 1) : ''}: 1 in 2 each round it eats one for Thorns +${numOr(e.durian, 1)}${db ? ` (Thorns +${db} so far)` : ''}">${iconHTML('durian', '🌰')}${db ? '+' + db : ''}</span>`); }
  if(bopts && bopts.live){ const sa = d._foe && d._hiddenSkills && !e.shield ? 0 : Number(bopts.live.shieldAmt) || 0; if(sa > 0) put('shield', vis3ShieldHTML(null, sa)); }
  else if(e.shield && Number(e.shieldArmor) > 0) put('shield', `<span class="ab-unit-shield" title="${escapeAttr(TX('ui.skn-shield-armor') + ' ' + numOr(e.shield, 1) + ': ' + TX('ui.sk-shield-armor', {n: numOr(e.shield, 1), m: Number(e.shieldArmor)}))}">${iconHTML('shieldArmor', SKILL_ICON.shieldArmor)}${n1(numOr(e.shield, 1))}</span>`);
  else if(e.shield) put('shield', `<span class="ab-unit-shield" title="Shield ${numOr(e.shield, 1)}: arrives with temporary Health that soaks damage first">${iconHTML('shield', '💠')}${n1(numOr(e.shield, 1))}</span>`);
  ['delivery', 'deliveryEvery', 'tribeDelivery'].forEach(k=>{ if(!e[k]) return; const t = e22Head(k, e[k], e) || k, n = k === 'tribeDelivery' ? '' : n1(numOr(e[k], 1));
    put(k, `<span class="ab-sk ab-delivery" data-sk="${k}" title="${escapeAttr(t)}" aria-label="${escapeAttr(t)}">${iconHTML('delivery', '📦')}${n}</span>`); });
  if(e.electricity) put('electricity', `<span title="Electricity ${numOr(e.electricity, 1)}: its hits arc to a unit adjacent to the target">${iconHTML('electricity', '🔌')}${n1(numOr(e.electricity, 1))}</span>`);
  if(e.chainLightning) put('chainLightning', `<span class="ab-chain-lightning" title="Chain Lightning ${numOr(e.chainLightning, 2)}: its hits chain lightning on through 2 more enemy units adjacent to the target">${iconHTML('chain-lightning', '🌩️')}${n1(numOr(e.chainLightning, 2))}</span>`);
  if(e.keenSense && !eng28DarkPipOff(bopts)) put('keenSense', `<span title="${escapeAttr(TX('ui.daunt2-keen-pip'))}">${iconHTML('keen-sense', '👃')}</span>`);
  if(e.psychic) put('psychic', `<span class="ab-psychic" title="Psychic ${numOr(e.psychic, 1)}: its hits also deal ${numOr(e.psychic, 1)} psychic damage through Armor, Shield, Shell and Ghost">${iconHTML('psychic', '💭')}${n1(numOr(e.psychic, 1))}</span>`);
  [['iceArrow', 'Ice Arrow', 2], ['twinShot', 'Twin Shot', 2], ['volley', 'Volley', 1], ['fireBolt', 'Fire Bolt', 2], ['acidBolt', 'Acid Bolt', 2], ['poisonBolt', 'Poison Bolt', 2], ['iceBolt', 'Ice Bolt', 2], ['shockBolt', 'Shock Bolt', 2], ['chilli', 'Chilli', 2]].forEach(([k, nm, dv])=>{
    if(e[k]) put(k, `<span class="ab-${k.toLowerCase()}" title="${escapeAttr(nm + ' ' + numOr(e[k], dv) + ': ' + ((SKILL_TEXT[k] && SKILL_TEXT[k](e[k])) || ''))}">${iconHTML(k, SKILL_ICON[k])}${n1(numOr(e[k], dv))}</span>`); });
  [['venomous', 'Venomous', 2], ['toxin', 'Toxin', 1], ['weaken', 'Weaken', 1], ['wilting', 'Wilting', 1], ['bulldoze', 'Bulldoze', 0  ], ['tangle', 'Tangleweed', 1], ['strangle', 'Strangle', 2],
    ['invincible', 'Invincible', 1], ['invisible', 'Invisible', 2], ['sonar', 'Echolocation', 0], ['poisonGas', 'Poison Gas', 2], ['absoluteZero', 'Absolute Zero', 0], ['spitfire', 'Spitfire', 2],
    ['slashBurn', 'Slash & Burn', 3], ['trap', 'Trap', 5], ['predator', 'Predator', 1], ['prey', 'Prey', 0], ['nova', 'Nova', 3], ['crystallise', 'Crystallise', 5], ['cure', 'Cure', 1],
    ['mountainClimber', 'Mountain Climber', 0], ['taunt', 'Taunt', 0], ['penance', 'Penance', 3], ['bloodTithe', 'Blood Tithe', 2], ['atheist', 'Atheist', 0]].forEach(([k, nm, dv])=>{
    if(k === 'trap' && bopts && bopts.live && matchState && matchState.ui9Laid && matchState.ui9Laid[bopts.live.uid]) return;
    if(k === 'sonar' && echo1PipOff(bopts)) return;
    if(e[k]) put(k, `<span class="ab-w2 ab-${k.toLowerCase()}" title="${escapeAttr(nm + (dv ? ' ' + numOr(e[k], dv) : '') + ': ' + ((SKILL_TEXT[k] && SKILL_TEXT[k](e[k])) || ''))}">${iconHTML(k, SKILL_ICON[k])}${dv ? n1(numOr(e[k], dv)) : ''}</span>`); });
  if(e.lupus) put('lupus', `<span class="ab-lupus" title="${escapeAttr(TX('ui.ex-k-moon') + ': ' + lupusSay(e.lupus))}">${iconHTML('lupus', '🐺')}</span>`);
  if(e.smokeBomb) put('smokeBomb', `<span class="ab-smokebomb" title="Smoke Bomb: 1 in 2 each round, a smoke bomb at a random unit: Smoke for an ally, Blind for an enemy">${iconHTML('smoke-bomb', '💣')}</span>`);
  if(bopts && bopts.oreCostBadges){ if(d.stoneCost) out.push(`<span title="Costs ${d.stoneCost} Stone to play. Stone comes from cards that quarry it">${iconHTML('stone-cost', '🪨')}${d.stoneCost}</span>`); if(d.metalCost) out.push(`<span title="Costs ${d.metalCost} Metal to play">${iconHTML('metal-cost', '🔩')}${d.metalCost}</span>`); if(d.uraniumCost) out.push(`<span title="Costs ${d.uraniumCost} Uranium to play">${iconHTML('uranium-cost', '☢️')}${d.uraniumCost}</span>`); }
  if(e.boomerang || e.antiAir) put('boomerang', `${iconHTML('boomerang', '🪃')}`);
  if(e.demolisher) put('demolisher', `${iconHTML('demolisher', '⛏️')}${n1(e.demolisher)}`);
  if(e.changeling) put('changeling', `${iconHTML('changeling', '🎭')}`);
  if(e.keenEye) put('keenEye', `${iconHTML('keen-eye', '👁️')}`);
  if(e.primed) put('primed', `${iconHTML('primed', '🔋')}`);
  if(e.drunk) put('drunk', `${iconHTML('drunk', '🍺')}`); if(e.purblind && !(bopts && bopts.live && bopts.live.blind > 0)) put('purblind', `${iconHTML('purblind', '🕶️')}`);   if(e.scatterbrained) put('scatterbrained', `${iconHTML('scatterbrained', '❓')}`);
  if(e.tipsy) put('tipsy', `${iconHTML('tipsy', '🍺')}${e.tipsy.chance||''}%`); if(e.confuse) put('confuse', `${iconHTML('confuse', '❓')}${e.confuse.chance||''}%`);
  if(e.overwhelm) put('overwhelm', `${iconHTML('overwhelm', '🐘')}`);
  if(e.fork || e.swipe === true) put('fork', isCrabDef(d) ? `<span class="ab-fork ab-crab" title="Fork: one swing, its claws hit left and right, or just the one in front">🦞</span>` : `<span class="ab-fork" title="Fork: one swing, left and right, or just the one in front">⇔</span>`);
  if(typeof e.swipe === 'number' && e.swipe > 0) put('swipe', `🫳${n1(e.swipe)}`);
  if(e.twinStrike) put('twinStrike', `<span class="ab-pair">${iconHTML('twin-strike', '⚔')}<i>⚔</i></span>`);
  if(e.converge) put('converge', `${iconHTML('converge', '🧲')}`);
  if(e.defiance) put('defiance', `${iconHTML('defiance', '😤')}${(Number(e.defianceN)||1) > 1 ? e.defianceN : ''}`);
  { const lv = bopts && bopts.live; const pn = e.pack === true ? 2 : e.pack;
    if(e.pack) put('pack', lv && lv.packChain ? `<span class="ab-pack is-on" title="Pack ${pn}: in a chain of ${lv.packChain}, +${lv.packChainBonus||0}/+${lv.packChainBonus||0}">🐺×${lv.packChain}</span>` : `<span class="ab-pack" title="Pack ${pn}">🐺${n1(pn)}</span>`);
    if(e.packLeader) put('packLeader', `<span class="ab-pair${lv && lv.packChain ? ' is-on' : ''}" title="Pack Leader${lv && lv.packChain ? `: leading ${lv.packChain - 1} (+${lv.packChainBonus||0}/+${lv.packChainBonus||0})` : ''}">🐺<i>👑</i></span>`); }
  if(e.fastForward) put('fastForward', `${iconHTML('fast-forward', '⏩')}${n1(e.fastForward)}`);
  if(e.daunt) put('daunt', `<span title="Daunt ${e.daunt}">${iconHTML('daunt', '😨')}${n1(e.daunt)}</span>`); if(e.recoil) put('recoil', `<span title="Recoil ${e.recoil}">${iconHTML('recoil', '💢')}${n1(e.recoil)}</span>`);
  if(e.sweep) put('sweep', `<span title="Cleave ${e.sweep}">${iconHTML('sweep', '🪓')}${n1(e.sweep)}</span>`);
  if(e.puncture) put('puncture', `${iconHTML('puncture', '🎯')}${n1(e.puncture)}`);
  if(e.rage) put('rage', `${iconHTML('rage', '😡')}`);
  if(e.missile
  ) put('onTrigger', `🏹`);
  if(e.render) put('render', `${iconHTML('render', '📉')}`);
  if(e.onDeathSpawn||e.onAttackedSpawn) put('onDeathSpawn', `${iconHTML('on-death-spawn', '🐛')}`);
  if(e.onSpawnGold||e.onReadyGold) put('onSpawnGold', `${iconHTML('on-spawn-gold', '🪵')}`);
  if(e.onSpawnGrace||e.onReadyGrace) put('onSpawnGrace', `${iconHTML('on-spawn-grace', '🕊️')}`);
  if(e.onSpawnDevilry||e.onReadyDevilry||e.inherentDarkness||e.coreEvil) put('onSpawnDevilry', `${iconHTML('on-spawn-devilry', '★')}`);
  const lw = e.flying && bopts && bopts.live ? liveWindState(bopts.live.pid) : null;
  flyerWindPips(e, lw).forEach(h=> put('flying', h));
  if(e.swift) put('swift', `${iconHTML('swift', '🥾')}`);
  if(e.earthquake) put('earthquake', `<span class="ab-pair">${iconHTML('earthquake', '🌎')}<i>💥</i></span>${n1(e.earthquake)}`);
  if(e.amore){ const st = bopts && bopts.live ? amoreLiveState(bopts.live) : 'single';
    put('amore', `<span class="ab-amore is-${st}" title="${escapeAttr(st === 'love' ? 'Amore: in love — +0/+3 and Regenerate 3 while its partner lives' : st === 'broken' ? 'Amore: heartbroken — its partner died; it kept +0/+3, lost Regenerate 3' : 'Amore: pairs with your next Amore unit of the same Type')}">${st === 'love' ? '❤️' : st === 'broken' ? '🤎' : '💕'}</span>`); }
  if(e.pounce && (!eng21PounceSpent(bopts) || pips3Ghost(bopts))){ const pm = pounceMode(e.pounce), pl = bopts && bopts.live && bopts.live.pounceN != null ? bopts.live.pounceN : null;
    put('pounce', `<span title="Pounce ${pm ? (pm === 'attack' ? '(its Attack)' : '(its Health)') : numOr(e.pounce, 1)}">${iconHTML('pounce', '🐾')}${pm ? (pl != null ? `<b class="atk-bonus">${pl}</b>` : (pm === 'attack' ? '⚔' : '❤')) : n1(e.pounce)}</span>`); }
  if(e.bloodlust) put('bloodlust', `<span title="Bloodlust: when it kills the unit facing it, it leaps to the next creature">${iconHTML('bloodlust', '🩸⚔️')}</span>`);
  if(e.kingSlayer) put('kingSlayer', `<span class="ab-pair">${iconHTML('king-slayer', '👑')}<i>⚔️</i></span>${n1(e.kingSlayer)}`);
  if(d.graceCost) out.push(`${iconHTML('grace-cost', '🕊️')}cost`);
  if(d.exileCost) out.push(`${iconHTML('exile-cost', '🌫')}cost`);
  CHIP_FALLBACK_SKILLS.forEach(k=>{ const v = e[k]; if(!v) return;
    if(k === 'remember' && en20RememberSpent(bopts) && !pips3Ghost(bopts)) return;
    if(k === 'magic') return;
    const ui7NoNum = !!(bopts && bopts.live) && k === 'regen';
    const num = !ui7NoNum && !(CP1_COUNT.has(k) && !CP1_KEEPN.has(k) && bopts && (bopts.live || bopts.hand))   && (typeof v === 'number' || /^\d+$/.test(String(v))) ? n1(v) : k === 'swarm' && !(bopts && bopts.live) ? n1(Number(e.swarmN) || 1)   : '', ui7Tip = escapeAttr(ui7NoNum ? TX('ui.ui7-regen-tip', {n: v}) : eng28PipTip(k, v, e, num));
    const chipH = `<span class="ab-sk${zeitLitNow(k, bopts) ? ' zeit-live' : ''}" data-sk="${k}"${ui7Tip ? ` title="${ui7Tip}" aria-label="${ui7Tip}"` : ''}>${iconHTML(k, SKILL_ICON[k] || '✦')}${num}</span>`;
    out.push(bopts && bopts.hand && !bopts.live ? cp1HandPip(k, d, chipH) : chipH); });
  { const lv = bopts && bopts.live; if(lv && lv.uid != null){ try{ const lc = currentCardByUidSafe(lv.uid); if(lc && lv.pid === 2 && boardIsLeader(lc) && !canLeadDef(d)){ const t = escapeAttr(TX('ui.sklead1-tag') + ' — ' + TX('ui.sklead1-tip')); put('sklead', `<span class="ab-sklead" title="${t}" aria-label="${t}">${iconHTML('sklead', '🚩')}</span>`); } }catch(err){} } }
  eng28GenericPips(e, out, bopts, n1);
  pips2Post(out, kOf, bopts);
  { const own = ownDefOf(d); if(own !== d) for(let i = 0; i < out.length; i++){ const k = kOf.get(out[i]), now = Number(e[k]), was = Number((own.effects||{})[k]) || 0;
    if(k && k !== 'speed' && now > 1 && now !== was){ const h = `<span class="${amendCls(now, was)}">${out[i]}</span>`; kOf.set(h, k); out[i] = h; } } }
  skillOrderSortChips(out, kOf);
  for(let i = 0; i < out.length; i++){ const h = out[i]; if(typeof h !== 'string') continue; const n = h.replace(/<[^>]*>/g, '').replace(/[\s\uFE0F\u200D]|\p{Extended_Pictographic}/gu, ''); if(!/^\d+$/.test(n)) continue;
    const m = /title="([^"]*)"/.exec(h); if(!m){ const sd = skillDefOf(kOf.get(h)); if(sd && sd.label) out[i] = `<span title="${escapeAttr(sd.label + ' ' + n)}">${h}</span>`; continue; } const nm = /^[^:–]*/.exec(m[1])[0]; if(!nm.trim() || /\d/.test(nm)) continue;
    out[i] = h.split('="' + m[1] + '"').join('="' + nm.trimEnd() + ' ' + n + m[1].slice(nm.trimEnd().length) + '"'); }
  out.push(...triggerBadges(d, bopts && bopts.live).filter(Boolean));
  if(!out.length) return '';
  if(out.every(b=> /ab-trig is-spent/.test(b))){ const age = Number((/animation-delay:-(\d+)ms/.exec(out[0])||[])[1])||0;
    return `<div class="badges badge-slots is-all-spent" style="animation-delay:-${age}ms">${out.map(b=> `<span class="abadge${ui11IconOnly(b)}">${b}</span>`).join('')}</div>`; }
  const maxSlots = (bopts && bopts.compact) ? 3 : 4;
  const pip5 = b=> `<span class="abadge${ui11IconOnly(b)}">${b}</span>`, lit5 = b=> /p2-on|tide-live|zeit-live|cower-live|wind-live/.test(b) && !/tide-hand-off|is-spent/.test(b), act5 = out.filter(lit5);
  const pill5 = act5.length ? `<span class="badge-pill" data-n="${act5.length}">${act5.map(pip5).join('')}</span>` : '';
  if(out.length > maxSlots){
    const rest5 = out.filter(b=> !lit5(b)), cap5 = Math.max(1, maxSlots - act5.length);
    if(act5.length && rest5.length <= cap5) return `<div class="badges badge-slots">${rest5.map(pip5).join('')}${pill5}</div>`;
    const pages = []; for(let i = 0; i < rest5.length; i += cap5) pages.push(rest5.slice(i, i + cap5));
    const shown = BADGE_CYCLE_TICK % pages.length;
    const slots = []; for(let j = 0; j < cap5; j++) slots.push(`<span class="abadge badge-cycle${pages[shown][j] == null ? ' is-gone' : ''}"${j === 0 ? ` title="${rest5.length} skills, cycling"` : ''}>${pages.map((pg, p)=> `<span class="bc-item${p === shown ? ' is-shown' : ''}${pg[j] == null ? ' is-empty' : ''}">${pg[j] == null ? '' : pg[j]}</span>`).join('')}</span>`);
    return `<div class="badges badge-slots has-cycle">${slots.join('')}${pill5}</div>`;
  }
  const onlyBounty = out.every(b=> /class="ab-bounty"/.test(b));
  if(true) return `<div class="badges badge-slots${onlyBounty ? ' only-bounty' : ''}">${out.filter(b=> !lit5(b)).map(pip5).join('')}${pill5}</div>`;
  const pills = out.map(b=>`<span class="abadge${ui11IconOnly(b)}">${b}</span>`);
  if(pills.length>8){
    return `<div class="badges badges-2row"><div class="badges-row">${pills.slice(0,8).join('')}</div><div class="badges-row">${pills.slice(8).join('')}</div></div>`;
  }
  return `<div class="badges">${pills.join('')}</div>`;
}
function escapeAttr(s){ return (s==null || s===false ? '' : String(s)).replace(/"/g,'&quot;'); }
function escapeHtml(s){ return (s==null || s===false ? '' : String(s)).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function card2UnitOpts(el){
  const m = matchState; if(!m || !el) return null;
  const bc = el.closest('.board-card[data-uid]'); if(!bc || bc.classList.contains('is-fogged')) return null;
  const uid = Number(bc.getAttribute('data-uid')), mine = m.players[localPid(m)];
  if(!liveCardFromHoverEl(bc) || (mine && ['left','center','right'].some(k=> (mine.row[k] || []).some(c=> c.uid === uid)))) return null;
  const src = bc.matches('[data-defid]') ? bc : bc.querySelector('[data-defid]'); const id = src && src.getAttribute('data-defid'); if(!id || !getCardDefs()[id]) return null;
  const tile = bc.querySelector('.card-tile');
  return {id, unit: {shiny: !!(tile && tile.classList.contains('is-shiny')), skin: (tile && tile.classList.contains('has-skin') && tile.dataset.skin) || null}};
}
function detailCardHTML(d, o){
  o = o || {}; const a = o.alias || {}, tag = o.tag || 'div', inner = tag === 'div' ? 'div' : 'span';
  const tile = o.tile != null ? o.tile : cardTileHTML(d, Object.assign({editable:false}, o.tileOpts || {}, {extraClass: ['dc-tile', o.extraClass || ''].join(' ').trim()}));
  const backCls = o.backHTML != null ? 'dc-back-face' : (o.back != null ? o.back : (d ? cardBackClass(d) : 'bw-back'));
  const label = o.label != null ? o.label : (d && d.name ? TX('ui.csc-card-aria', {name: d.name}) : '');
  const still = detailStill();
  return `<${tag} class="dc${o.cls ? ' ' + o.cls : ''}${still ? ' is-still' : ''}" data-dc data-face="${o.face === 'back' ? 'back' : 'front'}">`
    + `<${inner} class="dc-stage${a.stage ? ' ' + a.stage : ''}"${o.focus === false ? '' : ` tabindex="0" role="button" aria-label="${escapeAttr(label)}"`}>`
    + (o.shadow ? `<${inner} class="dc-shadow${a.shadow ? ' ' + a.shadow : ''}" aria-hidden="true"></${inner}>` : '')
    + `<${inner} class="dc-spin${a.spin ? ' ' + a.spin : ''}">`
    + `<${inner} class="dc-face dc-front${a.face ? ' ' + a.face : ''}${a.front ? ' ' + a.front : ''}">${tile}<${inner} class="dc-glare" aria-hidden="true"></${inner}></${inner}>`
    + `<${inner} class="dc-face dc-back ${backCls}${a.face ? ' ' + a.face : ''}${a.back ? ' ' + a.back : ''}" aria-hidden="true">${o.backHTML != null ? o.backHTML : `<${inner} class="dc-crest">🌰</${inner}>`}</${inner}>`
    + `</${inner}></${inner}></${tag}>`;
}
function isUnattainable(d){
  if(!d || d.token || d.test || d.hero || d.cardType === 'materia') return false;
  try{ const src = cardSourceOf(d); return !(cardObtainableFrom(d) || src.kind === 'event'); }catch(e){ return false; }
}
function applyLevelStatsEditor(){ return ensureGroup("admin").then(()=> applyLevelStatsEditor.apply(this, arguments)); }
function editorDraftFromForm(){ return ensureGroup("admin").then(()=> editorDraftFromForm.apply(this, arguments)); }
function ceRefreshMapChips(kind){
  if(kind === 'status' || typeof editingCard === 'undefined' || !editingCard) return;
  const box = document.getElementById('ceMapChips'); if(!box || !box.closest('#editorOverlay')) return;
  const t = document.createElement('template'); let h = cardFirstMapHTML(editingCard).trim(); try{ h = EmojiStyle.htmlBlock(h); }catch(e){}   t.innerHTML = h; const nb = t.content.firstElementChild; if(!nb) return;
  box.replaceWith(nb); ceBindMapChips(nb);
}
function inferMechanicLine(c){
  if(c.mechanicLine) return c.mechanicLine;
  if(c.graceCost || c.prayerReq) return 'grace';
  if(c.exileCost) return 'exile';
  if(c.devilryCost) return 'devilry';
  return 'none';
}
function activePlayerId(m){ return (m && (m.mode==='pc' || m.mode==='liveRanked')) ? (m.active||1) : 1; }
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
function ui12WhenCloudSettles(fn){ if(!ui12CloudLoading()){ fn(); return; } const t0 = Date.now(); const iv = setInterval(()=>{ if(!ui12CloudLoading() || Date.now() - t0 > 30000){ clearInterval(iv); try{ fn(); }catch(e){ console.error(e); } } }, 150); }
function isHostedOnline(){ try{ return /^https?:$/.test(location.protocol); }catch(e){ return false; } }
function setCloudPill(ok, label){ refreshAccountUI(); }
function toastTurn(){
  clearTimeout(toastTimer); const host = document.getElementById('toastHost'), t = host && host.firstElementChild;
  if(!t){ for(let j = toastQ.length - 1; j >= 0; j--) if(toastQ[j].still && !toastQ[j].still()) toastQ.splice(j, 1);
    if(!toastQ.length) return; const quiet = document.querySelector('.coach-tip, .sty-stage, #deckSwapOverlay') || !matchState && mapTitleHold(), scene = document.querySelector('.way-scene'), i = toastQ.findIndex(q=> toastUrgent(q.kind) || !((quiet && !q.reply || scene && !q.scene) && Date.now() - q.at < 30000 || q.road && matchState || q.tab && (matchState || q.tab !== currentTab)));
    if(i < 0) toastTimer = setTimeout(toastTurn, 700); else toastShow(toastQ.splice(i, 1)[0]); return; } if(t._out) return;
  const left = t._at + (toastQ.length ? Math.min(4500, 900 + t.textContent.length * 55) : 4500) - Date.now();
  if(left > 0){ toastTimer = setTimeout(toastTurn, left); return; }
  t._out = true; t.classList.remove('show'); setTimeout(()=>{ t.remove(); stackSync(); toastTurn(); }, 400);
}
async function applySessionIdentityInner(user){
  if(cloudSyncSettledUid !== user.id) cloudSyncSettledUid = null;
  const uid = user.id;
  cloudSessionUser = user;
  cloudUserId = user.id;
  cloudUserEmail = user.email || null;
  const meta = user.user_metadata || {};
  cloudUserLabel = meta.full_name || meta.name || user.email || null;
  cloudUserAvatar = (typeof (meta.avatar_url || meta.picture)==='string' && /^https:\/\//.test(meta.avatar_url || meta.picture)) ? (meta.avatar_url || meta.picture) : null;
  cloudIsAnonymous = user.is_anonymous === true;
  if(isSignedIn() && typeof cloudAskAll === 'function') cloudAskAll(uid);
  const { data: existingProfile, error: profileErr } = await (typeof cloudOwnProfile === 'function' ? cloudOwnProfile() : sbClient.from('profiles').select('id, rating, display_name').eq('id', uid).maybeSingle());
  if(cloudUserId !== uid) return;
  if(profileErr){ ui12ScheduleCloudRetry(uid); return; }
  refreshPremiumFlag();
  if(!existingProfile){
    await sbClient.from('profiles').upsert({ id: uid, display_name: (myProfile && myProfile.name) || 'Woodland Warrior' }); if(typeof cloudOwnProfile === 'function') cloudOwnProfile(true);
    if(cloudUserId !== uid) return;
    cloudSyncSettledUid = uid;
    if(isSignedIn()) await Promise.all([cloudPushCurrencies(), cloudPushCardLevels(), cloudPushDecks(true)]);
    await livePullProgress();
  } else {
    myRating = Number(existingProfile.rating) || myRating;
    saveRatingLocal();
    if(isSignedIn() && fix3SignupPending(uid)){ cloudSyncSettledUid = uid; try{ await Promise.all([cloudPushCurrencies(), cloudPushCardLevels(), cloudPushDecks(true)]); }catch(e){} }
    else {
      const nm = String(existingProfile.display_name || '').trim();
      if(isSignedIn() && nm && nm !== 'Woodland Warrior'){ try{ saveMyProfile(Object.assign({}, myProfile || {}, {name: nm.slice(0, 24)})); markNameChosen(); }catch(e){} }
      const okState = isSignedIn() ? await cloudPullState() : true;
      if(cloudUserId !== uid) return;
      const okProgress = await livePullProgress();
      if(cloudUserId !== uid) return;
      if(okState && okProgress){ cloudSyncSettledUid = uid; ui12CloudRetryN = 0; try{ if(LiveData.progressPushPending) livePushProgress(true); }catch(e){}
        try{ cloudPushCurrencies(); cloudPushCardLevels(); }catch(e){}
        fightPayResume(); }
      else ui12ScheduleCloudRetry(uid);
    }
  }
  if(cloudSyncSettled() && isSignedIn() && fix3SignupPending(uid)){ fix3SetSignupPending(null); try{ livePushProgress(true); }catch(e){} }
  try{ if(cloudSyncSettled() && isSignedIn() && !hasChosenName()) setTimeout(()=>{ if(!hasChosenName()) openNamePrompt(); }, 600); }catch(e){}
}
function showNameLenMsg(input, msgEl, onSubmit){
  if(!input || !msgEl) return;
  const v = String(input.value || '').trim(), ok = nameLongEnough(v);
  if(ok || (!onSubmit && msgEl.hidden)){ msgEl.hidden = true; input.removeAttribute('aria-invalid'); input.classList.remove('name-too-short'); return; }
  msgEl.textContent = v ? `Names need at least ${NAME_MIN_LEN} characters (${Array.from(v).length} so far).` : `Pick a name of at least ${NAME_MIN_LEN} characters.`;
  msgEl.hidden = false; input.setAttribute('aria-invalid', 'true'); input.classList.add('name-too-short');
  if(onSubmit && !(input._bwShookAt && Date.now() - input._bwShookAt < 200)){ input._bwShookAt = Date.now(); input.classList.remove('name-shake'); void input.offsetWidth; input.classList.add('name-shake'); try{ SoundKit.deny && SoundKit.deny(); }catch(e){} }
}
function cloudTestOffline(){ try{ return !!navigator.webdriver && !window.__bwAllowCloud; }catch(e){ return false; } }
function resetCloudIdentity(){
  cloudUserId = null; cloudIsAnonymous = true; cloudUserEmail = null; cloudUserLabel = null; cloudUserAvatar = null;
  cloudSessionUser = null;
  if(typeof socialTeardown==='function') socialTeardown();
  cloudCardAdmin = false; try{ syncAdminModeToAccount(); }catch(e){}
  try{ cloudPremium = false; }catch(e){}
  if(typeof matchHistoryList!=='undefined') matchHistoryList = null;
  setCloudPill(true, 'Playing as guest — progress saved on this device');
}
async function signOutAndSwitch(){
  const real = isSignedIn();
  await cloudSignOut();
  if(real){ try{ Object.keys(localStorage).filter(k=> /^(bramblewood|bw_)/.test(k) && !DEVICE_SETTING_KEYS.test(k) && k !== FIGHT_PAY_KEY).forEach(k=> localStorage.removeItem(k)); sessionStorage.clear(); }catch(e){} }
  location.reload();
}
async function walletSettle(cur, uid, load){
  if(!walletMine(cur, uid, load) && walletRec(uid)){ const { data, error } = await walletAsk(uid); if(error || !data || uid !== cloudUserId) return null; cur = data; }
  if(walletMine(cur, uid, load)){ walletKnow(cur, uid); return true; }
  walletTake(cur, uid); return false;
}
function walletTake(cur, uid){
  myCurrencies = {gold:Number(cur.gold)||0, gems:Number(cur.gems)||0, dust:Number(cur.dust)||0, metal:Number(cur.metal)||0,
    raidPoints: cur.raid_points!=null ? Number(cur.raid_points) : 3, raidPointsUpdatedAt: cur.raid_points_updated_at || null,
    kroon: Number((myCurrencies && myCurrencies.kroon) || 0), laurels: Number((myCurrencies && myCurrencies.laurels) || 0),
    kibble: Number((myCurrencies && myCurrencies.kibble) || 0), food: Number((myCurrencies && myCurrencies.food) || 0), beer: Number((myCurrencies && myCurrencies.beer) || 0),
    raidShards: cur.raid_shards && typeof cur.raid_shards === 'object' && (Object.keys(cur.raid_shards).length || walletRec(uid)) ? raidShardsClean(cur.raid_shards) : raidShardsClean(myCurrencies && myCurrencies.raidShards),
    blossoms: cur.blossoms != null ? Math.max(0, Number(cur.blossoms)||0) : Math.max(0, Number((myCurrencies && myCurrencies.blossoms) || 0))};
  walletSeenAt = Date.now(); walletPut({uid, at: cur.updated_at, b: walletRow(cur), s: [], t: null}); saveCurrencies(true);
}
function walletGranted(kind, n){ const v = walletAny(); if(v && kind in WALLET_CAP){ v.g = v.g || {}; v.g[kind] = (Number(v.g[kind]) || 0) + n; walletPut(v); } }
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
function net1Serial(key, job){
  const s = NET1_SERIAL[key] || (NET1_SERIAL[key] = {flight: null, queued: null});
  if(s.queued) return s.queued;
  const p = (s.flight || Promise.resolve()).then(()=>{ s.queued = null; return job(); });
  s.queued = p;
  const tail = p.then(()=>{}, ()=>{}).then(()=>{ if(s.flight === tail) s.flight = null; });
  s.flight = tail;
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
function deckSyncTomb(id, now){ if(!id) return; const t = deckSyncRead(deckSyncKey(DECK_SYNC_TOMBS_KEY)); t[id] = now || Date.now(); deckSyncWrite(deckSyncKey(DECK_SYNC_TOMBS_KEY), t); }
function deckSyncFlush(){
  if(deckSyncTimer){ clearTimeout(deckSyncTimer); deckSyncTimer = null; }
  if(!sbClient || !isSignedIn()){ setDeckSyncState('idle'); return Promise.resolve(); }
  if(!cloudSyncSettled() && !deckSyncPulling){ deckSyncDirty = true; return Promise.resolve(); }
  if(deckSyncInFlight){ deckSyncDirty = true; return deckSyncInFlight; }
  if(deckSyncMerging){ deckSyncDirty = true; return Promise.resolve(); }
  deckSyncDirty = false; setDeckSyncState('syncing');
  const uid = cloudUserId;
  deckSyncInFlight = (async ()=>{
    let ok = true;
    try{
      const seen = deckSyncRead(deckSyncKey(DECK_SYNC_SEEN_KEY)), tombs = deckSyncRead(deckSyncKey(DECK_SYNC_TOMBS_KEY));
      let send = deckSyncPending(myDecks, seen);
      if(send.length){
        const { data: have, error: haveErr } = await sbClient.from('player_decks').select('id, updated_at').eq('profile_id', uid);
        if(haveErr){ ok = false; send = []; }
        else { const at = {}; (have || []).forEach(r=>{ at[r.id] = Date.parse(r.updated_at) || 0; });
          const n0 = send.length; send = send.filter(d=> !(at[d.id] > (Number(d.updatedAt) || 0))); if(send.length < n0) deckSyncNeedPull = true; }
      }
      for(let tries = 0; send.length && tries < 3; tries++){
        const rows = send.map(d=> deckToRow(d, uid, cloudDeckCols));
        const { error } = await sbClient.from('player_decks').upsert(rows);
        const col = deckSyncColMissing(error);
        if(error && col && cloudDeckCols[col] !== false){ cloudDeckCols[col] = false; continue; }
        if(error){ ok = false; if(!deckSyncNetError(error)) console.warn('[Bramblewood] deck sync refused:', error.code || '', error.message || error); break; }
        if(rows.some(r=> 'looks' in r)) cloudDeckCols.looks = true;
        send.forEach(d=>{ seen[d.id] = d.updatedAt; });
        break;
      }
      for(const id of Object.keys(tombs)){
        if(!DECK_UUID_RE.test(id)){ delete tombs[id]; continue; }
        let error = null, done = false;
        if(cloudDeckCols.deleted_at !== false){
          const at = new Date(Number(tombs[id]) || Date.now()).toISOString();
          ({ error } = await sbClient.from('player_decks').update({deleted_at: at, updated_at: at}).eq('id', id).eq('profile_id', uid));
          if(!error){ cloudDeckCols.deleted_at = true; done = true; }
          else if(deckSyncColMissing(error) === 'deleted_at'){ cloudDeckCols.deleted_at = false; error = null; }
        }
        if(!done && !error){ ({ error } = await sbClient.from('player_decks').delete().eq('id', id).eq('profile_id', uid)); done = !error; }
        if(done){ delete tombs[id]; delete seen[id]; } else ok = false;
      }
      deckSyncWrite(deckSyncKey(DECK_SYNC_SEEN_KEY), seen); deckSyncWrite(deckSyncKey(DECK_SYNC_TOMBS_KEY), tombs);
    }catch(e){ ok = false; }
    return ok;
  })().then(ok=>{
    deckSyncInFlight = null;
    if(deckSyncDirty && isSignedIn()) return deckSyncFlush();
    setDeckSyncState(ok ? 'synced' : 'offline');
    if(!ok) deckSyncRetrySoon();
    else if(deckSyncNeedPull && !deckSyncPulling){ deckSyncNeedPull = false; return deckSyncPull('newer-in-cloud'); }
  });
  return deckSyncInFlight;
}
async function fix3AfterSignIn(stay){
  if(cloudIdentityJob){ try{ await cloudIdentityJob; }catch(e){} }
  if(!isSignedIn() || !cloudSyncSettled() || fix3AfterSignInBusy) return; fix3AfterSignInBusy = true;
  try{ await Promise.all([cloudPushCurrencies(), cloudPushCardLevels(), cloudPushDecks(true)]); }catch(e){}
  try{ livePushProgress(true); }catch(e){}
  fix3AfterSignInBusy = false;
  let sp = null; try{ sp = JSON.parse(sessionStorage.getItem(FIX3_AUTH_RETURN_KEY) || 'null'); sessionStorage.removeItem(FIX3_AUTH_RETURN_KEY); }catch(e){}
  if(!sp && !stay && typeof currentTab !== 'undefined' && currentTab === 'profile' && fix3AuthReturn) sp = fix3AuthReturn;
  fix3AuthReturn = null;
  if(stay || !sp || !sp.tab || (typeof matchState !== 'undefined' && matchState && !matchState.over)) return;
  try{ if(sp.tab === 'play'){ if(sp.sub) playSubTab = sp.sub; if(sp.map && CONQUEST_MAPS.some(m=> m.id === sp.map)) conquestSelectedMap = sp.map; } switchTab(sp.tab); }catch(e){}
}
function energyMax(){ return ENERGY_MAX_BASE + STAMINA_ORDER.reduce((s, w)=> s + STAMINA_PLACES[w].each * placeStamina(w), 0); }
function ui17InfEnergyStored(){ try{ return localStorage.getItem(UI17_INF_ENERGY_KEY) === '1'; }catch(e){ return false; } }
function storeRaidTicketBox(b){
  const changed = b.n !== myCurrencies.raidPoints || (b.n < RAID_POINTS_MAX && new Date(b.at).toISOString() !== myCurrencies.raidPointsUpdatedAt);
  myCurrencies.raidPoints = b.n; myCurrencies.raidPointsUpdatedAt = new Date(b.at).toISOString();
  try{ localStorage.setItem(RAID_TICKET_CYCLE_KEY, String(b.cycle)); }catch(e){}
  if(changed) saveCurrencies();
}
function settleRaidPoints(){
  const RM = raidTicketModel(); if(!RM){ if(myCurrencies.raidPoints==null) myCurrencies.raidPoints = RAID_POINTS_MAX; return myCurrencies.raidPoints; }
  const box = raidTicketBox(), s = RM.settleTickets(box, Date.now(), {cap: RAID_POINTS_MAX, regenMs: RAID_POINTS_REGEN_MS});
  if(s.n !== box.n || s.cycle !== box.cycle || (s.n < RAID_POINTS_MAX && s.at !== box.at)) storeRaidTicketBox(s);
  return myCurrencies.raidPoints;
}
function cardMaxLevel(d){ if(!d) return 10; if(d.id === 'hero') return 100; if(d.isCastle || (d.archetypes||[]).includes('Castle')) return 20; return RARITY_MAX_LEVEL[d.rarity||'common'] || 10; }
function saveCardLevels(skipCloudPush){ try{ invalidateCardDefs(); }catch(e){} try{ localStorage.setItem('bramblewood_arena_levels', JSON.stringify(myCardLevels)); }catch(e){} if(!skipCloudPush) cloudPushCardLevels(); }
function hatchlingIds(){ if(!window.__bwHatch){ try{ window.__bwHatch = new Set(JSON.parse(localStorage.getItem('bramblewood_hatchlings_v1') || '[]')); }catch(e){ window.__bwHatch = new Set(); } } return window.__bwHatch; }
function copiesOtherTab(){ try{ return localStorage.getItem('bramblewood_arena_card_copies') !== copiesSavedText; }catch(e){ return false; } }
function isBaseSourceCard(id){ const d = copyBaseDef(id); try{ return !!d && cardSourceOf(d).kind === 'base'; }catch(e){ return false; } }
function copyPaidLevels(id, c){ return Math.max(0, copyLevel(id, c) - copyBaseLevelOf(id)); }
function bestCopyIdx(id){ const o = copyOrder(id); return o.length ? o[0] : -1; }
function topCopyLevel(id){ const a = myCardCopies[id] || []; let t = -1; a.forEach(c=>{ const L = copyLevel(id, c); if(L > t) t = L; }); return t; }
function grandfatherBaseCopies(){
  try{ if(localStorage.getItem(PG_BASE_COPIES_KEY)) return; }catch(e){ return; }
  try{ if(typeof loadTutorialDone === 'function' && loadTutorialDone()){
      const need = {}; [].concat(myDecks || [], [{counts: myDeckCounts}]).forEach(d=> Object.entries((d && d.counts) || {}).forEach(([id, n])=>{ need[id] = Math.max(need[id] || 0, n | 0); }));
      Object.keys(need).forEach(id=>{ if(id !== HERO_ID && isBaseSourceCard(id) && (myCardCopies[id] || []).length < need[id]) materializeCopies(id, need[id]); }); }
    localStorage.setItem(PG_BASE_COPIES_KEY, '1'); }catch(e){}
}
function syncTestRules(){ try{ const o = {}; TEST_RULE_DEFS.forEach(r=>{ o[r.key] = testRuleOn(r.key); }); globalThis.BramblewoodTestRules = o; }catch(e){} }
function playerMapReach(){ try{ const p = loadConquestProgress(); let hi = 0; mainConquestMaps().forEach(m=>{ if(!m.reserved && !m.endless   && isMapUnlocked(m, p)){ const n = mapNumberOf(m.id); if(n != null && n > hi) hi = n; } }); return hi; }catch(e){ return 999; } }
function castleCreditMigrate(){
  const cr = loadJSONKey(CASTLE_CREDIT_KEY); let ch = false;
  Object.keys(cr).forEach(id=>{ const c = cr[id]; if(!c || c.v === 2) return; ch = true;
    cr[id] = {v: 2, blossoms: Math.round((c.dust|0) * BRAMBLE_COST.blossomsPerDust), dust: Math.round((c.dust|0) * BRAMBLE_COST.normalShare), gold: Math.round((c.gold|0) * BRAMBLE_COST.normalShare)}; });
  if(ch) try{ localStorage.setItem(CASTLE_CREDIT_KEY, JSON.stringify(cr)); }catch(e){}
  return cr;
}
function saveMyDeck(){ if(deckDraftActive()) return markDeckDirty(); try{ localStorage.setItem('bramblewood_arena_deck', JSON.stringify(myDeckCounts)); }catch(e){} try{ saveDeckLooks(); }catch(e){}   if(typeof syncActiveDeckFromGlobals==='function') syncActiveDeckFromGlobals(); }
function deckLeaderIdOf(d){ let ld = null; try{ ld = d && d.leaderId && getCardDefs()[d.leaderId]; }catch(e){} return ld && !(!ld.cardType || ld.cardType === 'unit') ? DECK_DEFAULT_LEADER_ID : ((d && d.leaderId) || DECK_DEFAULT_LEADER_ID); }
function loadHero(){ try{ const h = JSON.parse(localStorage.getItem(HERO_KEY)||'null'); if(h && HERO_PEOPLES[h.people]) return heroXpMigrate(Object.assign({xp:0, alloc:{atk:0,hp:0,speed:0}, picks:{}, materia:{}, battles:0, wins:0}, h)); }catch(e){} return null; }
function heroXpToNext(L){ return Math.round(10 + 1.5*L + 0.04*L*L); }
function heroXpSections(L){ const need = heroXpToNext(L), a = Math.round(need / 3); return {need, battle: a, materia: a, either: need - 2 * a}; }
function heroSkillValue(L){ return 1 + Math.floor(L/25); }
function heroRarityForLevel(L){ let r = 'common'; HERO_RARITY_STEPS.forEach(([at, k])=>{ if(L >= at) r = k; }); return r; }
function materiaStore(){
  if(!myMateria){ myMateria = {}; try{ if(typeof myHero!=='undefined' && myHero && myHero.materia) Object.assign(myMateria, myHero.materia); }catch(e){} saveMateria(); }
  return myMateria;
}
function socketRankOf(d){ const r = (d && d.rarity) || 'common'; let rank = r; try{ rank = rarityPartsOf(r).rank || r; }catch(e){} return rank; }
function socketGemOfCopy(id, c){ return c && c.uid ? copySocketGem(id, c.uid) : null; }
function clearMyProfile(){ try{ localStorage.removeItem('bramblewood_arena_profile'); }catch(e){} myProfile = null; }
function loadGauntletStreak(){ try{ return Number(localStorage.getItem(GAUNTLET_STREAK_KEY))||0; }catch(e){ return 0; } }
function loadGauntletBest(){ try{ return Number(localStorage.getItem(GAUNTLET_BEST_KEY))||0; }catch(e){ return 0; } }
async function pollLiveQueue(){
  if(!liveQueueing) return;
  if(!liveQueueDeckOk()){ cancelLiveRankedQueue(); return; }
  try{
    const { data, error } = await sbClient.rpc('find_ranked_match', {
      p_rating: myRating, p_deck: publicDeck(myDeckCounts), p_character: myCharacterId, p_leader: matchLeaderId() || null,
    });
    if(error){ console.warn('find_ranked_match error', error); pollLiveQueue.fails = (pollLiveQueue.fails||0) + 1; }
    else { pollLiveQueue.fails = 0; if(data){ await enterLiveMatch(data); return; } }
  }catch(e){ console.warn('find_ranked_match threw', e); pollLiveQueue.fails = (pollLiveQueue.fails||0) + 1; }
  if(pollLiveQueue.fails===3) showToast(TX('toast.can-t-reach-matchmaking-still-trying'), 'error');
  if(liveQueueing) liveQueuePollTimer = setTimeout(pollLiveQueue, Date.now() - (pollLiveQueue.startedAt || 0) > 30000 ? 4000 : 2200);
}
function liveRefuse(cfg, errs){
  console.warn('[RANKDECK1] live match ' + cfg.matchId + ' refused, the opponent deck is not legal: ' + errs.join('; '));
  standardMatchActive = false; _stdDefsCache = null;
  if(cfg.duel){ showToast(TX('toast.rankdeck1-refused'), 'error'); renderPlay(); return; }
  const requeue = !cfg.friendly && Date.now() - (liveRefuse.requeuedAt || 0) > 120000; if(requeue) liveRefuse.requeuedAt = Date.now();
  if(sbClient){ sbClient.rpc('abandon_live_match', {p_match_id: cfg.matchId}).then(r=>{ if(requeue && r && !r.error) findLiveRankedMatch(); }, ()=>{});
    const ch = sbClient.channel('live-match-'+cfg.matchId, {config:{broadcast:{self:false}}}), bye = ()=>{ try{ ch.send({type:'broadcast', event:'abandon', payload:{}}); }catch(e){} };
    ch.on('broadcast', {event:'look'}, bye);
    ch.subscribe(st=>{ if(st === 'SUBSCRIBED') bye(); }); setTimeout(()=>{ try{ sbClient.removeChannel(ch); }catch(e){} }, 60000); }
  showToast(TX('toast.rankdeck1-refused'), 'error'); renderArenaSubTabIfOpen();
}
function liveTakeState(m, snapshot){
  m.liveCoinPid = snapshot.coinPid === 1 || snapshot.coinPid === 2 ? snapshot.coinPid : null;
  const wasOver = m.over; m.eyes = Math.max(0, Math.min(STANDS_MAX, snapshot.eyes | 0));
  m.players = snapshot.players; m.stats = liveBound(snapshot.stats, '', 0, 400, 1e7) || {}; if(!m.watch){ m.log = Array.isArray(snapshot.log) ? snapshot.log.slice(-200) : []; m.statTally = null; }
  m.round = Number.isInteger(snapshot.round) && snapshot.round > 0 && snapshot.round < 1000 ? snapshot.round : m.round; m.active = snapshot.active === 1 || snapshot.active === 2 ? snapshot.active : m.active;
  m.turnDone = snapshot.turnDone || m.turnDone; m.over = !!snapshot.over; m.winner = snapshot.winner || 0;
  m.deckTotals = snapshot.deckTotals || m.deckTotals;
  if(m.over && !wasOver && !m.liveFriendly) liveReportResult(m);
  lastBoardSig = {1:null, 2:null};
  renderPlay();
}
function liveReportCancel(){ if(liveReportTimer){ clearTimeout(liveReportTimer); liveReportTimer = null; } }
function loadAsyncGhosts(){ try{ return JSON.parse(localStorage.getItem(ASYNC_GHOSTS_KEY)||'[]') || []; }catch(e){ return []; } }
function liveTableMissing(error){ return !!error && (/does not exist|schema cache|relation/i.test(error.message||'') || error.code==='42P01' || error.code==='PGRST205'); }
function sf1Saves(d){ try{ const o = JSON.parse((d && d[SF1_SAVES]) || '{}'); return o && typeof o === 'object' ? o : {}; }catch(e){ return {}; } }
function sf1Last(last, row){ const at = sf1Saves(row)[sf1Device()]; return (sf1Open(last).find(q=> Date.parse(q.at) === at)) || last; }
async function livePullProgress(){
  if(!sbClient || !cloudUserId) return false;
  if(LiveData.available===false) return true;
  const uid = cloudUserId;
  try{
    const { data, error, mark } = await cloudAnswer('progress', uid);
    LiveData.progressRow = null;
    if(error){ if(liveTableMissing(error)){ LiveData.available = false; return true; } return false; }
    if(uid !== cloudUserId) return false;
    if(mark && !data){
      const last = sf1ProgressMarkOf(uid); if(sf1Open(last).some(q=> q.at === mark.at)) sf1ProgressMark(mark);
      LiveData.available = true; LiveData.cloudProgress = {uid, score: mark.score};
      const h = snapshotHash(progressSnapshot());
      if(mark.h && h === mark.h) LiveData.progressPushedHash = h;
      else if(cloudSyncSettled()) livePushProgress(true); else LiveData.progressPushPending = true;
      return true;
    }
    LiveData.available = true;
    const localAt = Number(localStorage.getItem(PROGRESS_LOCAL_AT_KEY)||0);
    const hasRow = !!(data && data.data), cloudScore = hasRow ? progressScore(data.data) : 0, localScore = progressScore(progressSnapshot());
    LiveData.cloudProgress = {uid, score: cloudScore};
    const decision = progressPullDecision({hasRow, cloudAt: hasRow ? Date.parse(data.updated_at) || 0 : 0, localAt, cloudScore, localScore, shrinkOk: progressShrinkOk()});
    if(decision === 'pull'){
      const there = sf1Now(data.data); progressUnionCloud(there); const last = sf1ProgressMarkOf(uid, true), {stuck} = sf1Merge(there, last, sf1Known(sf1Last(last, data.data), cloudScore, localScore), false); progressReload();
      const snap = progressSnapshot(), k = Object.assign(sf1Prints(data.data), stuck), d = sf1ProgressDelta(k, snap);
      LiveData.progressPushedHash = Object.keys(d.set).length || d.unset.length ? null : snapshotHash(snap);
      sf1ProgressMark({uid, at: data.updated_at, score: cloudScore, h: LiveData.progressPushedHash || '', k, x: sf1Foreign(data.data), w: sf1Saves(data.data)});
      try{ localStorage.setItem(PROGRESS_LOCAL_AT_KEY, String(Date.parse(data.updated_at))); }catch(e){}
      if(typeof performance !== 'undefined' && performance.now() < 30000) mapResumeTried = false;
      try{ netRedraw(); }catch(e){}
    } else { if(hasRow) LiveData.progressRow = {uid, data: data.data, updated_at: data.updated_at};
      if(cloudSyncSettled()) livePushProgress(true); else LiveData.progressPushPending = true; }
    return true;
  }catch(e){ return false; }
}
function rel3CloseOnTabChange(){
  try{ if(window.StoryUI && StoryUI.dismiss) StoryUI.dismiss('tab'); }catch(e){}
  storyClearDock();
  document.querySelectorAll('.speech-bubble').forEach(b=> b.remove()); try{ bubbleFollowers.clear(); }catch(e){}
  document.querySelectorAll('.fxg-title-stage').forEach(e=> e.remove()); mapTitleHoldUntil = 0; mapTitleDue = false;
  const sw = document.getElementById('deckSwapOverlay'); if(sw && sw.querySelector('#dsKeep')) sw.remove();
}
function saveNodeShowcase(){ return ensureGroup("admin").then(()=> saveNodeShowcase.apply(this, arguments)); }
async function s1lPlay(map, rows, o){
  if(s1lRun) return; s1lRun = true;
  try{ for(const grp of [rows.filter(r=> r[4]), rows.filter(r=> !r[4])]){ if(!grp.length) continue;
      if(!(o && o.now) && !(await s1lWhenFree(map))) return;
      const ok = grp.filter(r=>{ const t = s1lTx(r[0]); return t && t.indexOf('ui.s1l-') !== 0; });
      if(!ok.length) continue;
      const id = 's1l:' + ok.map(r=> r[0]).join(','); DIALOGUES[id] = {lines: ok.map(r=> ({who: s1lWho(r[1]), text: s1lTx(r[0])}))};
      const res = await playDialogue(id, {force:true, stage: !!grp[0][4]});
      if(res && !res.interrupted) ok.forEach(r=> setDialogueFlag('s1l:' + r[0], true)); else return; } }
  finally{ s1lRun = false; }
}
function storyTwoArrive(map){
  const n = storyTwoDown ? 0 : storyTwoDue(); if(!n) return false; s1lRun = true;
  const ok = ()=> currentTab === 'play' && playSubTab === 'conquest' && conquestSelectedMap === map.id && !s1lBusy() && !storyTwoHold();
  (async ()=>{ try{ await ensureGroup('story2').catch(()=>{ storyTwoDown = true; }); if(storyTwoDown) return; await sleep(1200);
      if(await s1lWhenFree(map, storyTwoHold) && await BramblewoodStory2.play(n, ok)) setDialogueFlag('s2:' + n, true); }catch(e){} finally{ s1lRun = false; if(storyTwoDown) storyGuideArrive(map); } })();
  return true;
}
function spotAfterKeys(spot){ const a = spotAfterRaw(spot); return (Array.isArray(a) ? a : [a]).filter(Boolean); }
function pl2SpotHidden(sp){ return !!(sp && sp.adminOnly && !(typeof adminModeEnabled !== 'undefined' && adminModeEnabled)); }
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
function wanderingMerchantToday(){
  if(!featureUnlocked('shop')) return null;
  const pr = loadConquestProgress();
  const maps = CONQUEST_MAPS.filter(m=> !m.sub && isMapUnlocked(m, pr));
  if(!maps.length) return null;
  const r = seededRng(hashStr('wanderer:' + localDayKey()));
  const map = maps[Math.floor(r()*maps.length)], who = WANDERERS[Math.floor(r()*WANDERERS.length)];
  return Object.assign({mapId: map.id, mapName: map.name, seed: Math.floor(r()*1e9)}, who);
}
function ruleShieldOf(node){ return Math.max(0, Math.round(shieldMapOf(node) * shieldRuleMult(node && node.kind))); }
function baseBrambleHp(node){
  const m = mapOfNode(node); if(!m || m.sub || mapNumberOf(m.id) !== 0 || !node) return null;
  const k = baseKind(node.kind || 'skirmish'); if(k === 'tutorial') return null;
  if(k === 'skirmish'){ const sk = m.nodes.filter(n=> baseKind(n.kind || 'skirmish') === 'skirmish'), i = Math.max(0, sk.findIndex(n=> n === node || n.key === node.key)); return BASE_BRAMBLE_HP.skirmish[Math.min(i, BASE_BRAMBLE_HP.skirmish.length - 1)]; }
  return k === 'elite' ? BASE_BRAMBLE_HP.elite : BASE_BRAMBLE_HP.boss;
}
function leadersShownFor(node, mapId){
  if(!node || node.virtual || node.kind === 'tutorial') return [];
  const own = Array.isArray(node.leaders) || node.leaderId;
  if(!own && !LEADER_KINDS.includes(baseKind(node.kind || 'skirmish'))) return [];
  try{ const defs = getCardDefs(); return skirmishLeadersOf(node, mapId).filter(id=> defs[id]); }catch(e){ return []; }
}
function mapDayNight(mid){ return MAP_DAYNIGHT[mid] || (mid ? 'cycle' : 'day'); }
function terrainTierFor(map, node){
  if(!map || !node) return 0;
  const k = baseKind(node.kind || 'skirmish');
  if(k === 'tutorial') return 0;
  const fights = map.nodes.filter(n=> !/tutorial|raidboss/.test(n.kind || ''));
  if(map.id === 'm1'){ const i = fights.findIndex(n=> n === node || n.key === node.key); return i < 0 ? 0 : i === fights.length - 1 ? 2 : i >= 2 ? 1 : 0; }
  if(/boss/.test(k)) return fights.length >= 8 ? 3 : 2;
  if(k === 'elite' || k === 'champion') return 2;
  const sk = map.nodes.filter(n=> baseKind(n.kind || 'skirmish') === 'skirmish');
  return sk[0] && (sk[0] === node || sk[0].key === node.key) ? 0 : 1;
}
function terrainFor(mapId, node){
  const map = CONQUEST_MAPS.find(m=> m.id === mapId); if(!map || !node) return null;
  const biome = MAP_BIOME_OF[mapId] || (map.parent && MAP_BIOME_OF[map.parent]); const b = biome && TERRAIN_BIOMES[biome]; if(!b) return null;
  return terrainObj(biome, terrainTierFor(map, node));
}
function fieldConditionRows(r, defs){
  r = r || {}; const rows = [], add = (key, icon, name, text, tip, short, codex)=>{ const row = {key, icon, name, text, tip, short: short || name}; if(codex) row.codex = codex; rows.push(row); return row; };
  if(volcanoRulesOn(r)){ const o = volcanoOddsOf(r, 2);
    const SH = {lavaTide:'Lava may flood a column', petrify:'A unit may turn to stone', eruption:'Eruptions, then comets'};
    VOLCANO_HAZARDS.forEach(h=>{ if(!(o[h.key] > 0)) return; const w = volcanoChanceWord(r, h.key); add(h.key, h.icon, `${h.name} · ${w}`, `${h.text(r)} Chance each round: ${w}.`, `Chance each round: ${w}`, `${SH[h.key]} (${w})`, h.codex); }); }
  else if(Number(r.eruption) > 0) add('eruption', '🔥', SCORCHED_NAME, scorchedGroundText(), '', TX('ui.fx-scorched-short'), TX('ui.fxx-scorched'));
  const wind = r.wind || ((r.sandstorm || r.glassStorm) ? 'windy' : null);
  const en20W = (Number(r.heavyWind) > 0 || Number(r.crosswind) > 0) ? ' ' + TX('ui.eng20-wind-codex') : '';
  if(r.tunnelWind) add('tunnelWind', '🌬️', TX('ui.b3-tunnel-wind'), TX('ui.b3-tunnel-wind-text'), '', TX('ui.b3-tunnel-wind-short'));
  else if(wind === 'gale') add('gale', '🌪️', 'Gale', WIND_TEXT.gale, '', WIND_SHORT.gale, WIND_CODEX.gale + en20W);
  else if(wind) add('wind', '🌬️', 'Windy', WIND_TEXT.windy, '', WIND_SHORT.windy, WIND_CODEX.windy + en20W);
  const darkCast = r.darkCast ? ' ' + TX('ui.field-dark-cast') : '';
  if(r.dark === 'absolute') add('dark', '⚫', 'Absolute darkness', DARK_LEVEL_TEXT.absolute, '', DARK_LEVEL_TEXT.absolute, DARK_CODEX_TEXT);
  else if(r.dark === 'pitch') add('dark', '🌑', DARK_LEVEL_NAME.pitch, DARK_LEVEL_TEXT.pitch, '', DARK_LEVEL_TEXT.pitch, DARK_CODEX_TEXT);
  else if(r.dark) add('dark', '🌘', DARK_LEVEL_NAME.dark, DARK_LEVEL_TEXT.dark + darkCast, '', DARK_LEVEL_TEXT.dark, DARK_CODEX_TEXT);
  if(r.cloudy) add('cloudy', '☁️', 'Cloudy', CLOUDY_TEXT, '', 'Clouds halve the day bonus');
  if(r.misty){ add('misty', '🌫️', 'Mist', MISTY_TEXT, '', MISTY_SHORT); rows[rows.length - 1].qTip = MISTY_Q_TIP; }
  if(r.phase === 'night') add('night', '🌙', 'Night', 'Night all match: Nocturnal units get their bonus. Night-blind units miss 1 attack in 2.', '', 'Always night');
  if(r.twilight) add('twilight', '🌆', 'Twilight', 'Day, Night, Day, Night, then Twilight. In Twilight, Nocturnal and Diurnal bonuses both apply.', '', 'Day, night, then twilight');
  if(r.permaTide) add('permaTide', '🌊', r.rapids ? 'River Rapids' : 'Perma-tide', r.rapids ? 'Always Flood: the Tide is in all match, and nothing can turn it.' : "Always Flooded. Tide effects can't change it.", '', r.rapids ? 'Always Flood' : 'Always Flooded');
  if(r.swampFever) add('swampFever', '🤢', 'Swamp Fever', TX('ui.fx-swamp-fever', {odds: r.swampFever === true || Number(r.swampFever) === 50 ? '1 in 2' : (Number(r.swampFever)||50) + '%'}), '', 'Units may catch Poison', TX('ui.fxx-swamp-fever'));
  if(r.freezing) add('freezing', '🧊', 'Freezing', 'Every unit arrives frozen (one freeze counter: +1 on its clock). Units that resist cold are spared.', '', 'Units arrive frozen');
  if(r.sandstorm === 'blind') add('sandstorm', '🌪️', TX('ui.c3-fx-sandstorm-blind-name'), TX('ui.c3-fx-sandstorm-blind'), '', TX('ui.c3-fx-sandstorm-blind-short'));
  else if(r.sandstorm) add('sandstorm', '🏜️', 'Sandstorm', 'Attacks at units miss 1 in 4, except from Dry units.', '', 'Attacks miss 1 in 4');
  if(r.highTide && !r.permaTide) add('highTide', '🌊', 'High Tide', 'Periodic High Tides.', '', 'Periodic High Tides');
  if(r.tide && !r.permaTide && !r.highTide){ const f = FIELD2.tide; add('tide', f.icon, f.name, f.text, '', f.short); }
  if(r.tideSpout) add('tideSpout', '⛲', 'Tide-spout', TIDESPOUT_TEXT, '', 'A spout pushes a column back');
  if(r.frostWait || r.frostCount || r.frostbite || (r.frostResist||[]).length){
    const n = Math.max(1, Number(r.frostCount)||1, Number(r.frostWait)||1);
    add('frost', '❄️', 'Frost', `Each round ${n > 1 ? n + ' random units' : 'one random unit'} on each side ${n > 1 ? 'get' : 'gets'} +1 Wait. Units weak to cold also take 1 damage.`, '', `Chills ${n} a side each round`);
    if((r.frostResist||[]).length){ const fr = rows[rows.length - 1]; fr.codex = `Their ${r.frostResist.join(', ')} units never feel it.`; }
    if(r.frostbite) add('frostbite', '🥶', 'Frostbite', `An enemy unit the frost chills gains +${r.frostbite}/+${r.frostbite}.`, '', `Chilled foes gain +${r.frostbite}/+${r.frostbite}`);
  }
  Object.keys(FIELD2).forEach(k=>{ if(k === 'tide' || !r[k]) return; if(k === 'undergrowth' && r.canopy) return; const f = FIELD2[k];
    if(k === 'fogOfWar' && r.fogPeek){ add(k, f.icon, TX('ui.fx-name-fog-peek'), TX('ui.fx-fog-peek'), '', TX('ui.fx-fog-peek-short'), f.codex); return; }
    if(k === 'funkySpores'){ const fn = Math.max(1, Number(r.funkySpores) || 1), fe = Math.max(1, Number(r.funkySporesEvery) || 2); add(k, f.icon, f.name, TX('ui.f3-funky', {n: fn, e: fe}), '', TX('ui.f3-funky-short', {e: fe}), f.codex).grade = fn; return; }
    if(k === 'icefall'){ const io = Number(r.icefall) > 0 ? Number(r.icefall) : 25; add(k, f.icon, f.name, TX('ui.f3-icefall', {n: io}), '', TX('ui.f3-icefall-short', {n: io})); return; }
    if(k === 'slippery'){ const so = slipPctOf(r.slippery); add(k, f.icon, f.name, TX('ui.sliptxt1-text', {n: so}), '', TX('ui.sliptxt1-short', {n: so}), f.codex); return; }
    const f3n = Math.round(Number(r[k + 'Count']) || 1), f3x = f3n > 1 ? ' ×' + f3n : '', f3t = f3n > 1 ? ' ' + TX('ui.f3-count', {n: f3n}) : '';
    if(k === 'thunderstorm' && (Number(r.thunderstorm) > 1 || f3x)){ const tn = Number(r.thunderstorm) > 1 ? Number(r.thunderstorm) : 1; add(k, f.icon, f.name, TX('ui.fx-thunderstorm', {n: tn}) + f3t, '', TX('ui.fx-thunderstorm-short', {n: tn}) + f3x, f.codex).grade = Math.max(tn, f3n); return; }
    if(f3x){ add(k, f.icon, f.name, f.text + f3t, '', f.short + f3x, f.codex).grade = f3n; return; }
    if(TF20_N[k]){ const tn = tf20RowN(k, r[k]); add(k, f.icon, f.name, TX(TF20_N[k][0], {n: tn}), '', TX(TF20_N[k][0] + '-short', {n: tn}), f.codex); return; }
    const n = Number(r[k]), dflt = {crushingDepths:1, hail:1}[k];
    if(dflt && n > 0 && n !== dflt){ add(k, f.icon, f.name, f.text.replace(dflt + ' water damage', n + ' water damage').replace(dflt + ' ice damage', n + ' ice damage'), '', f.short.replace(String(dflt), String(n)), f.codex); return; }
    add(k, f.icon, f.name, f.text, '', f.short, f.codex); });
  if(!r.ashy && r.ashyAfterEruption && volcanoRulesOn(r)) add('ashyAfter', FIELD2.ashy.icon, 'Ashy (after an Eruption)', ASHY_AFTER_TEXT, '', 'An Eruption leaves the ground Ashy', FIELD2.ashy.codex);
  if((r.phase === 'cycle' || r.phase === 'nightFirst') && (Number(r.phaseDay) > 0 || Number(r.phaseNight) > 0)){ const PL = Number(r.phaseLen) || 3, d = Number(r.phaseDay) || PL, n = Number(r.phaseNight) || PL;
    if(d !== n) add('volcanoGlow', '🌋', 'Volcano Glow', VOLCANO_GLOW_TEXT(d, n), '', `Day ${d} rounds, Night ${n}`); }
  if(r.bossSurge) add('bossSurge', '💢', 'Boss surge', `Their boss surges +${r.bossSurge.atk}/+${r.bossSurge.hp} when it's cast.`, '', `Their boss arrives +${r.bossSurge.atk}/+${r.bossSurge.hp}`);
  if(r.enemyOre) add('enemyOre', '⛏️', 'Deep mines', 'Their side digs the Stone and Metal it needs.', '', 'They dig Stone and Metal');
  if(r.boon && boonDefOf(r.boon)){ const row = add('boon', boonDefOf(r.boon).icon, boonName(r.boon), boonShortText(r.boon), '', boonName(r.boon)); row.selfish = r.boon; }
  if(r.bossGimmick && bossGimmickDefOf(r.bossGimmick)){ const id = r.bossGimmick; const row = add(bossGimmickRowKey(id), bossGimmickDefOf(id).icon, TX('ui.c11-' + id + '-name'), TX('ui.c11-' + id), TX('ui.c11-boss-tag'), TX('ui.c11-' + id + '-name')); row.bossGimmick = id; }
  fieldKindRows(r, defs).forEach(row=> rows.push(row));
  rows.forEach(row=>{ const id = r[row.key + 'As'], a = FIELD_AS[id]; if(!a) return; row.as = id; row.icon = a.icon; row.name = a.name; if(a.text) row.text = a.text; });
  rows.forEach(row=>{ if(row.key === 'gale') row.grade = 2; if(row.grade > 1) row.name = fieldGradeName(row.name, row.grade); });
  return rows;
}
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
function bwDataReady(name){ return !BW_DATA_URLS[name] || !!BW_DATA_LOADED[name]; }
function refMultiLabel(i, n, name){
  const nm = refDeckName(name); if(nm) return typeof TX === 'function' ? TX('ui.bal13-ref-deck', {i, n, name: nm}) : 'Reference ' + i + ' of ' + n + ': ' + nm;
  return typeof TX === 'function' ? TX('ui.ref5-deck', {i, n}) : 'Reference ' + i + ' of ' + n; }
async function runSkirmishCurveCheck(mapId, draft){
  const map = CONQUEST_MAPS.find(m=> m.id===mapId); if(!map) return;
  const id = ++skirmishCurveRunId, list = map.nodes.filter(n=> n.deck && n.kind!=='tutorial').map(n=> n.key === draft.key ? draft : n);
  const btn = ()=> document.getElementById('seCurveRun');
  { const b = btn(); if(b) b.disabled = true; }
  try{
    await checkSkirmishCurve(mapId, list, {
      cancelled: ()=> id !== skirmishCurveRunId || !btn(),
      onStart: (i, N)=>{ const b = btn(); if(b){ b.disabled = true; b.textContent = `Checking ${i + 1}/${N}…`; } },
      onFight: (i, r)=>{ const k = mapId + ':' + r.key;
        if(r.mark === '!') delete skirmishCurveCache[k]; else if(r.v != null) skirmishCurveCache[k] = r.v;
        if(r.mark || r.partial) skirmishCurveNote[k] = {mark: r.mark, why: r.why}; else delete skirmishCurveNote[k];
        const ch = document.querySelector(`.se-curve .se-curve-chip[data-curve-key="${(window.CSS && CSS.escape) ? CSS.escape(r.key) : r.key}"]`);
        if(ch) ch.outerHTML = skirmishCurveChipHTML(mapId, list[i], draft.key); } });
  } finally {
    if(id === skirmishCurveRunId){ const b = btn(); if(b){ b.disabled = false; b.textContent = 'Check the whole map'; } if(b && window.__seRerender) window.__seRerender(); }
  }
}
function edOpenCardEditor(){ return ensureGroup("admin").then(()=> edOpenCardEditor.apply(this, arguments)); }
function nodeEnemyLevelOverride(node){
  const v = node && node.enemyLevel; if(v === '' || v == null || !isFinite(Number(v))) return null;
  return Math.max(0, Math.min((node && node.levelCap) || 20, Math.round(Number(v) * 100) / 100));
}
function edNodeKindChipHTML(){ return ensureGroup("admin").then(()=> edNodeKindChipHTML.apply(this, arguments)); }
function mapPoolScope(mapId){ const sub = mpIsSub(mapId), top = mpTopOf(mapId); return {mapId, top, sub, ent: mpEntry(top)}; }
function loadXp(){ try{ const x = JSON.parse(localStorage.getItem(XP_KEY)||'null'); if(x && typeof x.xp==='number') return Object.assign({milestones:[]}, x); }catch(e){} return {xp:0, milestones:[]}; }
function soonCheckMilestones(){
  if(typeof window === 'undefined') return;
  clearTimeout(milestoneCheckTimer);
  milestoneCheckTimer = setTimeout(()=>{ try{ checkXpMilestones(); }catch(e){} whenLate(()=>{ try{ dopaAchvCheck(); }catch(e){} });   }, 700);
}
function dopaFree(kind, j){
  if(document.hidden || (window.FX && FX.V && FX.V.dopaState && FX.V.dopaState().open) || rel3MomentOn()) return false;
  if(kind === 'level' && j && document.querySelector('.fxf-lvlh')) j.star = 2;
  const card = document.querySelector('.winloss-card'), up = !!(card && card.getClientRects().length), inMatch = document.body.classList.contains('bw-in-match');
  dopaResultsAt = up ? (dopaResultsAt || performance.now()) : 0;
  const ok = kind === 'rank' ? (up ? performance.now() - dopaResultsAt > 2200 : !inMatch) : (!up && !inMatch);
  const sel = kind === 'claim' ? DOPA_BUSY : DOPA_BUSY + ', ' + DOPA_SOFT + (kind === 'level' ? ', ' + DOPA_AFTER_LEVEL : '');
  const free = ok && ![...document.querySelectorAll(sel)].some(e=> !e.hidden && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
  if(kind !== 'level' || !j) return free;
  let packs = 1; try{ packs = packRevealQueue.length; }catch(e){}
  if(!free || (pl1XpPending && Date.now() - pl1XpPending.at < 15000) || packs){ j.freeAt = 0; return false; }
  const now = performance.now(); j.freeAt = j.freeAt || now;
  return j.star !== 1 || now - j.freeAt > 1500;
}
function dopaPump(){
  clearTimeout(dopaQT); if(!dopaQ.length) return;
  const i = dopaQ.findIndex(j=> dopaFree(j.kind, j)); if(i < 0){ dopaQT = setTimeout(dopaPump, 400); return; }
  const j = dopaQ.splice(i, 1)[0]; let p = null; dopaCurJob = j; try{ p = j.play(); }catch(e){}
  const next = ()=>{ if(dopaCurJob === j) dopaCurJob = null; dopaQT = setTimeout(dopaPump, 350); }; Promise.resolve(p).then(next, next);
}
function refreshLevelBadge(){ const el = document.getElementById('playerLevelBadge'); const L = playerLevelInfo(), prev = ui25LastBadge; ui25LastBadge = L;
  if(el){ el.outerHTML = levelBadgeHTML(L); try{ if(prev && (L.level > prev.level || (L.level === prev.level && L.into > prev.into)) && fxLevel() !== 'none' && !reducedMotion()) ui25AnimateBadge(document.getElementById('playerLevelBadge'), prev, L); }catch(e){} }
  if(currentTab === 'home') try{ villageLevel(); }catch(e){}
  try{ res3CheckLevelTrack(); }catch(e){} }
function saveQuestState(q){ try{ localStorage.setItem(QUESTS_KEY, JSON.stringify(q)); }catch(e){} }
function bumpQuestCounter(counter, n){
  if(!(n>0)) return;
  const errandsBefore = errandProgressSnapshot(counter);
  const doneBefore = questsDoneNow();
  const q = loadQuestState();
  q.daily[counter] = (q.daily[counter]||0) + n;
  q.weekly[counter] = (q.weekly[counter]||0) + n;
  saveQuestState(q);
  const st = loadLifetimeStats(); st[counter] = (st[counter]||0) + n;
  try{ localStorage.setItem(STATS_KEY, JSON.stringify(st)); }catch(e){}
  if(counter === 'wins' || counter === 'raidDamage') steamCheckProgress();
  noteErrandProgress(errandsBefore, counter);
  refreshQuestBadge(); soonCheckMilestones();
  try{ fxHook('questProgress', counter, n); }catch(e){}
  try{ const after = questsDoneNow(); let fresh = 0; after.forEach(k=>{ if(!doneBefore.has(k)) fresh++; }); questDoneDrop(fresh); }catch(e){}
  try{ res4TrailOnCounter(counter, q); }catch(e){}
}
function dailyNoticeProgress(q, x){ return Math.max(0, Math.min(x.goal, ((q.daily||{})[x.counter]||0) - (x.base||0))); }
function refreshQuestBadge(){
  const n = claimableQuestCount();
  document.querySelectorAll('#homeQuestsBtn .home-badge').forEach(b=> b.remove());
  if(n>0) document.querySelectorAll('#homeQuestsBtn').forEach(btn=>{ const s = document.createElement('span'); s.className = 'home-badge'; s.textContent = n; btn.appendChild(s); });
}
function loadAbRun(){ try{ return JSON.parse(localStorage.getItem(AB_RUN_KEY)||'null'); }catch(e){ return null; } }
function loadPvpDecks(){ try{ return JSON.parse(localStorage.getItem(PVP_DECKS_KEY)||'[]') || []; }catch(e){ return []; } }
function loadAsyncMatchState(){
  try{ const raw = localStorage.getItem(ASYNC_MATCH_KEY); return raw ? JSON.parse(raw) : null; }catch(e){ return null; }
}
function resumeAbandonedMatchNow(){
  const snap = loadResumeSnapshot(); if(!snap) return false;
  if(snap.mode === 'coop') return gdResumeRun(snap);
  try{
    standardMatchActive = !!snap.standard; _stdDefsCache = null;
    resumeDerivedDefs(snap);
    const rogueRn = snap.rogue ? snap.rogue.rn | 0 : 0, rogueRng = snap.rogue ? expeditionRng(snap.rogue) : null;
    const engine = makeSimEngine(getCardDefs(), rogueRng || nextMatchRng(), snap.mode === 'raidOffline' ? raidResumeEngineOpts(snap) : {recordEvents:true, battleMode: snap.battleMode || 'open', rules: (snap.arenaRuleset && snap.arenaRuleset.rules) || (snap.rogue && snap.rogue.rules) || (snap.conquestNode && fightRules(snap.conquestNode.mapId, (findConquestNode(snap.conquestNode.mapId, snap.conquestNode.nodeId)||{node:{}}).node)) || undefined});
    storyBeforeFight();
    matchState = Object.assign({engine, sideOf:id=> id===1?'A':'B', over:false, winner:0, log:snap.log||[], resolving:false, active:1, turnDone:{1:false,2:false}, awaitingPass:false, speedMult:1}, snap);
    engine.resumeAt(matchState.players, matchState.mode === 'tutorial' ? 0 : matchState.round, snap.tiles);
    if(rogueRng){ rogueRng.round(snap.round || 1, rogueRn); matchState._rogueRng = rogueRng; }
    if(snap.mode === 'raidOffline') raidResumeWire(matchState);
    if(matchState.mode === 'rogue' && matchState.rogue && matchState.rogue.v4) expeditionWatch(matchState);
    delete matchState.savedAt; delete matchState.tiles; delete matchState.coin; delete matchState.defsOverlay; if(engine.setCoin) engine.setCoin(snap.coin || ((snap.round || 1) % 2 === 0 ? 1 : 2));
    if(matchState.proFight || matchState.refDeck || (matchState.conquestNode && c13NodeIsAdminTest(matchState.conquestNode.mapId))) matchState.adminTest = true;
    lastBoardSig = {1:null, 2:null}; knownBoardUids = new Set();
    switchTab('play');
    if(matchState.raidFull && (matchState._alliesOpening || matchState._raidAlliesDue)){ const m = matchState, first = !!m._alliesOpening; m._raidAlliesDue = false; raidAlliesTurn(m, null, first); saveResumeSnapshot(); }
    showToast(TX('toast.picking-up-your-unfinished-match-where', {n: matchState.round}));
    return true;
  }catch(e){ console.error('[Bramblewood] resume failed', e); clearResumeSnapshot(); matchState = null; return false; }
}
function endlessDungeon(cfg){
  const n = cfg.floors || 50, nodes = [], fk = f=> `${cfg.keyNo != null ? cfg.keyNo : cfg.mapNumber}-${cfg.code}-${f}`;
  for(let f = 1; f <= n; f++){
    const th = cfg.themeOf ? cfg.themeOf(f) : null;
    const boss = f % 10 === 0, deck = th ? Object.assign({}, (boss && th.bossDeck) || th.deck) : Object.assign({}, cfg.deck, boss ? cfg.bossAdds : {});
    const thRules = th ? ((boss && th.bossRules) || th.rules) : null;
    nodes.push({key:fk(f), kind: boss ? 'miniboss' : 'skirmish', name: boss ? `${cfg.bossName}, floor ${f}` : `${th ? th.name : cfg.name}, floor ${f}`,
      icon: boss ? cfg.bossIcon : (th ? th.icon : cfg.icon), deck, hqHp: Math.round((cfg.baseHq||40) + f*3 + (boss ? 20 : 0)), floor: f, code: `${cfg.codeNo || cfg.mapNumber}-${cfg.code}-${f}`,
      ...(th ? {theme: th.key} : {}), ...(thRules ? {rules: Object.assign({}, thRules)} : {}), dungeonId: cfg.id,
      flavor: boss ? cfg.bossFlavor : cfg.flavor, requires: f === 1 ? [] : [fk(f-1)],
      rewards:{first:{gold: 15 + f*3 + (boss ? 40 : 0), dust: 4 + f + (boss ? 20 : 0)}},
      fixedPos: cfg.axis === 'x' ? {x: +(4 + (f - 1) * (94 / (n - 1))).toFixed(2), y: [50, 34, 50, 66][f % 4]}
        : {x: [50, 66, 50, 34][f % 4], y: +(98 - (f - 1) * (96 / (n - 1))).toFixed(2)}});
  }
  return {id: cfg.id, sub: true, parent: cfg.parent, endless: true, axis: cfg.axis === 'x' ? 'x' : 'y', entry: cfg.entry, name: cfg.name, icon: cfg.icon, blurb: cfg.blurb, sequential: true, nodes,
    preview: !!cfg.preview, ...(cfg.mapField ? {mapField: cfg.mapField} : {})};
}
function seededUnit(key){ return hashStr(String(key)) / 4294967296; }
function towerDeckBR(deck, levels, defs){
  defs = defs || CARD_DEFS_BASELINE; const n = Object.values(deck).reduce((a, b)=> a + b, 0) || 1;
  let t = 0; Object.entries(deck).forEach(([id, k])=>{ const d = defs[id]; if(d) t += k * ratingWeightOf(d) * ratingLevelFactor(levels[id], TOWER_LEVEL_CAP); });
  return Math.round(t * DECK_SIZE / n);
}
function ambushLocksNode(map, node){ return false; }
function secretCurrentLinks(mapId, key){ const p = cleanSecretPatch(((nodeEdits[mapId]||{}).patches||{})[key]); return Array.isArray(p.requires) ? p.requires.slice() : secretDesignedLinks(mapId, key); }
function rankAtLeast(have, need){
  if(!need) return true;
  if(!have) return false;
  return RANK_ORDER.indexOf(have) >= RANK_ORDER.indexOf(need);
}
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
function mapGateNext(map){ const mains = mainConquestMaps(), i = mains.indexOf(map); return i < 0 || map.endless || conquestLayoutEdit ? null : mains.slice(i + 1).find(m=> !m.reserved && !m.preview) || null; }
function proNodeOf(mapId, e, ent){
  const ck = mapId + ':' + e.id; let n = e.skirm ? null : PRO_NODE_CACHE.get(ck); if(n) return n;
  const f = (ent && ent.field) || {}, rules = Object.assign({}, f.rules || {}), ai = CPU_AI_KEYS[((PRO_SKIRMISHES.rule || {}).ai != null ? PRO_SKIRMISHES.rule.ai : 1)] || 'smart';
  let lv = e.level != null ? e.level : 1; { const late = proLateSideLevel(mapId); if(late != null && late > lv) lv = late; }
  const pend = e.skirm && skirmPending && skirmPending.key === e.id ? skirmPending.pick
    : (e.skirm && skirmDraw && skirmDraw.key === e.id ? skirmDraw.enemy : null);
  n = {key: e.id, kind: 'skirmish', name: e.name || e.id, icon: e.weak ? '🌱' : '🏆', pro: true, skirm: !!e.skirm, weak: !!e.weak  , deck: Object.assign({}, pend ? pend.deck : (e.deck || {})), enemyLevel: lv,
    leaders: (e.leaders || []).slice(), ai, rules, requires: [], flavor: ''};
  if((e.leaders || [])[0]) n.showcase = e.leaders[0];
  if(e.skirm){ const sc = skirmMapShowcase(mapId); if(sc) n.mapShowcase = sc; }
  NODE_MAP_HINT.set(n, mapId);
  if(f.terrain) rules.terrain = terrainObj(f.terrain.biome, f.terrain.tier) || false;
  else { try{ if(fightRules(mapId, n).terrain) rules.terrain = false; }catch(err){} }
  if(!e.skirm) PRO_NODE_CACHE.set(ck, n); return n;
}
function refPlayToggleHTML(){ return ensureGroup("admin").then(()=> refPlayToggleHTML.apply(this, arguments)); }
function proDeepLinkKey(hash){ const m = /(?:^#|&)pro=([^&]+)/.exec(hash == null ? ((typeof location !== 'undefined' && location.hash) || '') : hash); try{ return m ? decodeURIComponent(m[1]) : null; }catch(e){ return null; } }
function worldRevealed(){
  if(!loadTutorial2Done() && !(typeof conquestLayoutEdit !== 'undefined' && conquestLayoutEdit)) return false;
  if(adminModeEnabled) return true;
  try{ if(localStorage.getItem('bramblewood_world_open_v1') === '1') return true; }catch(e){}
  try{ const p = loadConquestProgress(); if(conquestMapCleared('m1')) return true;
    return p.completed.some(id=> !['m1','mq','mf','mtut'].includes(String(id).split(':')[0])); }catch(e){ return true; }
}
function mapLayoutToolbarHTML(map){
  const custom = !!mapLayoutOverrides[map.id];
  if(conquestLinkEdit) return `<div class="map-layout-bar conquest-scrim editing"><span class="ml-note"><b>🔗 Editing links.</b> Click a skirmish, then the one it should unlock (or a map tile it should reveal). Click a linked pair again to unlink.</span>
    <span class="ml-group"><button type="button" class="btn small primary" id="mlLinksDone">Done</button></span></div>`;
  if(!conquestLayoutEdit){
    const nEdits = mapEditList(map).length;
    return `<div class="map-layout-bar conquest-scrim"><button type="button" class="btn small" id="mlEdit" title="Move the skirmishes">📐 Layout</button><button type="button" class="btn small" id="mlLinks" title="Choose which skirmish unlocks which">🔗 Links</button><button type="button" class="btn small" id="mlNewSkirmish" title="Add a skirmish">➕ Skirmishes</button><button type="button" class="btn small" id="mlMapCards" title="${escapeAttr(TX('ui.mp-btn-tip'))}">🃏 ${escapeHtml(TX('ui.mp-title'))}</button>${typeof ui29OpenPackEditor === 'function' ? `<button type="button" class="btn small" id="mlPacks" title="${escapeAttr(TX('ui.ui29-btn-tip'))}">${escapeHtml(TX('ui.ui29-btn'))}</button>` : ''  }<button type="button" class="btn small" id="mlClearMap" title="Count every fight on this map as cleared (S rank), with its card rewards">✅ Clear map</button><button type="button" class="btn small ghost" id="mlUnclearMap" title="Set every fight on this map back to not cleared">↩ Unclear map</button><button type="button" class="btn small" id="mlPlayers" title="${escapeAttr(TX('ui.adminu1-sub'))}">👥 ${escapeHtml(TX('ui.adminu1-title'))}</button><!-- 2026-10-29 (package UI3, S8): the player list from the map's admin bar too -->
      ${nEdits ? `<button type="button" class="btn small" id="mlEdits" title="Every change to this map, with Revert">📝 Edits (${nEdits})</button>` : ''}
      <span class="ml-note">${custom ? 'Custom layout' : 'Auto layout'} · Admin</span></div>`;
  }
  const g = (v,l)=> `<button type="button" class="btn small ${mapLayoutGrid===v?'primary':'ghost'}" data-mlgrid="${v}">${l}</button>`;
  return `<div class="map-layout-bar conquest-scrim editing">
    <span class="ml-note"><b>Editing layout.</b> Drag skirmishes to move them. Arrow keys nudge the focused one.</span>
    <span class="ml-group">Grid ${g(0,'Off')}${g(2.5,'Fine')}${g(5,'Medium')}${g(10,'Coarse')}</span>
    <span class="ml-group"><button type="button" class="btn small ghost" id="mlReset" title="Drop the custom positions and go back to the generated trail">↺ Auto layout</button>
    <button type="button" class="btn small ghost" id="mlCancel">Cancel</button>
    <button type="button" class="btn small primary" id="mlSave">💾 Save${cloudCardAdmin?' & publish':''}</button></span>
  </div>`;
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
function currentSeason(){
  try{ const q = new URLSearchParams(location.search).get('season'); if(['spring','summer','autumn','winter'].includes(q)) return q; }catch(e){}
  const mo = new Date().getMonth(); return mo <= 1 || mo === 11 ? 'winter' : mo <= 4 ? 'spring' : mo <= 7 ? 'summer' : 'autumn';
}
function mapPawnNow(mapId){
  const w = mapPawnWalk; if(!w || w.mapId !== mapId) return null;
  const now = performance.now();
  for(const L of w.legs){ const p = (now - L.t0) / (L.dur*1000); if(p < 1){ if(p < 0) return {x:L.from.x, y:L.from.y, leg:L, p:0}; return {x:L.from.x + (L.to.x - L.from.x)*p, y:L.from.y + (L.to.y - L.from.y)*p, leg:L, p}; } }
  return null;
}
function ensureTutorialMarkersComplete(progress){
  if(!loadTutorialDone()) return progress;
  let changed = false;
  CONQUEST_MAPS.forEach(mp=> mp.nodes.filter(n=> n.kind==='tutorial' && (n.stage === 2 ? loadTutorial2Done() : true)).forEach(n=>{
    const id = conquestNodeId(mp.id, n.key);
    if(!progress.completed.includes(id)){ progress.completed.push(id); changed = true; }
  }));
  if(changed) saveConquestProgress(progress);
  return progress;
}
function dungeonWeekIndex(t){ return Math.floor((dungeonDayIndex(t) + 3) / 7); }
function premiumFromProfile(row){ if(!row || typeof row !== 'object') return false; if(row.premium === true) return true; const v = Number(row.lifetime_spend_usd); return isFinite(v) && v > PREMIUM_SPEND_USD; }
function dailyDungeonsOpen(){ try{ return !!(dungeonsAdminView() || unlockedDailyDungeons().length); }catch(e){ return false; } }
function dungeonsTabOpen(){ try{ return dungeonsAdminView() || gdPlayerOpen(); }catch(e){ return false; } }
function dungeonKeyBadge(n){
  n = Math.max(0, Math.round(Number(n) || 0));
  return {n, text: String(n), empty: n <= 0, tip: `${dungeonTabLabel()} · ${n > 0 ? TX('ui.dungeon-keys-count', {n, cap: dungeonKeyCap()}) : dungeonNoKeysText()}`};
}
function gdOpenTypes(){ return CoopM ? Object.keys(CoopM.DUNGEONS).filter(id=> gdPlayerOpen(id)) : []; }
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
function freeRetry(mapOrId, node){ const id = conquestNodeId(mapOrId && mapOrId.id || mapOrId, node.key); return freeRetryLost().includes(id) && mapsPassed() < 1 && !loadConquestProgress().completed.includes(id); }
function cardRewardRankFor(mapId, node, cardId){
  if(node && node.kind === 'tutorial') return null;
  const n = mapNumberOf(mapId); if(n == null) return null;
  if(cardRewardIsChallenge(mapId, node, cardId)) return CHALLENGE_CARD_RANK;
  const d = cardId ? getCardDefs()[cardId] : null;
  let i = RANK_ORDER.indexOf(nodeIsEliteForRank(node) ? 'S'   : (d && rarityAtLeastRare(d.rarity)) ? 'S' : 'B') + Math.floor(n / CARD_RANK_STEP_MAPS);
  if(node && node.cardRank && /^(B|A|S+)$/.test(node.cardRank)) i = Math.max(i, RANK_ORDER.indexOf(node.cardRank));
  return RANK_ORDER[Math.min(i, RANK_ORDER.indexOf(CARD_RANK_CAP))];
}
function swapRarityIndex(r){ const i = RARITY_TIER_BANDS.indexOf(r === 'basic' ? 'starter' : (r || 'common')); return i < 0 ? 1 : i; }
function swapStrength(d){
  if(!d) return 0; const cfg = {skills: SB_DEFAULT_SKILLS, halfMiss: SB_HALF_MISS, missMult: 1.5};
  const A = +d.attack || 0, H = +d.health || 0, S = sbSkillCost(d.effects, cfg), m = sbMissMult(d, cfg), BB = typeof BramblewoodBudget !== 'undefined' ? BramblewoodBudget : null;
  return BB && BB.capScores ? BB.capScores(A, H, S, d.effects || {}, null, {m}).x1 : Math.round(((2 * A + H) * m + S) * 100) / 100;
}
function queueMultiDeckSwap(ids, source){
  try{
    ids = (ids || []).filter(Boolean); if(ids.length < 2 || SWAP_SKIP_SOURCES.has(source) || adminModeEnabled) return;
    pendingDeckSwap = (pendingDeckSwap || []).filter(x=> typeof x === 'object' && (x.forced || x.multi) || !ids.includes(typeof x === 'string' ? x : x.id));
    const had = pendingDeckSwap.find(x=> x.multi); if(had){ had.multi.push(...ids); return; }
    pendingDeckSwap.push({multi: ids.slice(), id: ids[0], source});
  }catch(e){}
}
function dockKicker(map, node){ const stops = map.nodes.filter(n=> n.kind !== 'tutorial' && !(n.chance > 0) && !n.secret && !n.ambush), i = stops.indexOf(node); return i < 0 ? '' : TX('ui.uiux1d2-fightn', {n: i + 1, m: stops.length}); }
function raidClaimsFor(def){
  const now = Date.now(), cyc = RaidM.cycleOf(now), me = myGhostOwnerId();
  let claimed = {}; try{ claimed = JSON.parse(localStorage.getItem(RAID_CLAIMS_KEY)||'{}') || {}; }catch(e){}
  const out = [];
  [cyc, cyc-1].forEach(c=>{
    const inst = myRaidInstance(def, c), cur = currentRaidAttempts(def, c, inst);
    const read = raidRowsRead(def, c); if(c < cyc && read === 'wait') return;
    const atts = read === 'yes' ? cur : cur.concat(raidOwnAttempts(def, c).filter(a=> a.pushed && (a.instance || 1) === inst));
    RaidM.raidGenerations(def, atts, now, {cycle: c, restarts: raidRestartsFor(def, c, inst)}).forEach(g=>{
      const key = raidClaimKey(def, c, g.gen, inst); if(claimed[key]) return;
      const st = RaidM.generationState(def, atts, g, c, now);
      const rw = RaidM.raidReward(def, st, me, {over: g.over || g.end <= now});
      if(rw){ out.push({key, cycle:c, reward: rw, mine: st.contributors[me] || 0}); Object.assign(out[out.length - 1], {gen: g.gen, instance: inst, rank: raidBestRankOf(def, c, g)}); }
    });
  });
  return out;
}
function raidShardsOf(raidId){ return Math.max(0, Number(((myCurrencies && myCurrencies.raidShards) || {})[raidId]) || 0); }
function raidRewardPools(def){
  const defs = getCardDefs(), w = id=> legendaryHeldBack(defs[id]) ? 0 : Math.max(0, +(PACK_RARITY_WEIGHT[defs[id].rarity || 'common'] ?? 4) || 0);
  let faction = []; try{ faction = factionTrackPool(); }catch(e){}
  return {pack: packCardPool(defs, 'basic', false, true  ), faction, raid: raidCardIds(def), rarityOf: id=> (defs[id] || {}).rarity || 'common', weight: w};
}
function grantRaidRewardCards(def, rw){
  const got = RaidM.rollRaidRewardCards(Object.assign({packFloor:'common', factionChance:0, raidCardChance:0}, rw), raidRewardPools(def));
  const out = [];
  got.pack.forEach(id=>{ unlockCardForPlayer(id, 'raidReward'); out.push({id, from:'pack'}); });
  got.faction.forEach(id=>{ unlockCardForPlayer(id, 'raidReward'); out.push({id, from:'faction'}); });
  got.raid.forEach(id=>{ unlockCardForPlayer(id, 'cardDrop'); out.push({id, from:'raid'}); });
  return out;
}
function wireRaidHub(body){
  (body || document).querySelectorAll('[data-raid-open]').forEach(b=> b.addEventListener('click', ()=>{ selectedRaidId = b.dataset.raidOpen; raidView = 'raid'; renderRaidSubTab(document.getElementById('playSubBody')); try{ window.scrollTo({top: 0}); }catch(e){} }));
  (body || document).querySelectorAll('.raid-hub [data-raid-claim]').forEach(b=> b.addEventListener('click', ()=>{
    const def = liveRaidDefs().find(d=> d.id === b.dataset.raidId) || activeRaidDef(); if(!def) return;
    claimRaidReward(def, raidClaimsFor(def)[+b.dataset.raidClaim]); renderRaidSubTab(document.getElementById('playSubBody')); }));
}
function healTutorial2Flag(){
  try{ if(loadTutorial2Done() && loadTutorialDone()) return false;
    const done = (loadConquestProgress().completed || []).map(String);
    const t2 = loadTutorial2Done() || done.includes('mtut:tutorial2') || done.some(id=> !/^mtut:/.test(id));
    if(!t2 || !(loadTutorialDone() || done.includes('mtut:tutorial') || loadTutorial2Done() || done.includes('mtut:tutorial2'))) return false;
    if(!loadTutorialDone()) saveTutorialDone();
    if(!loadTutorial2Done()) saveTutorial2Done();
    return true;
  }catch(e){}
  return false;
}
function tutorialFactionRewards(stage, forGrant){
  if(!TUTORIAL_FACTION_REWARDS) return null;
  let o = {}; try{ o = JSON.parse(localStorage.getItem(TUT_FACTION_RW_KEY) || '{}') || {}; }catch(e){ o = {}; }
  const defs = getCardDefs(); if(Array.isArray(o[stage])) return o[stage].filter(id=> defs[id]);
  if(forGrant === 'peek' || !loadFactionChoice() || (typeof matchState !== 'undefined' && matchState && matchState.adminTest)) return [];
  if(forGrant !== true && (stage === 2 ? loadTutorial2Done() : loadTutorialDone())) return [];
  const st = loadFactionPool(), ids = faction2TrackStep(st, stage === 2 ? 'T2' : 'T1');
  while(ids.length < TUTORIAL_FACTION_REWARDS[stage - 1]){ const id = faction2OwnDraw(st, null, ids); if(!id) break; ids.push(id); }
  saveFactionPool(st); o[stage] = ids;
  try{ localStorage.setItem(TUT_FACTION_RW_KEY, JSON.stringify(o)); }catch(e){} return ids;
}
function tutorialRewards2Cfg(){ const cfg = (typeof tutorialCfg!=='undefined' && tutorialCfg) || {}; return Object.assign({}, STARTER_CFG_DEFAULT.rewards2, cfg.rewards2 || {}); }
function pl1FsFlipHTML(d){ return `<div class="pl1-fsf">${detailCardHTML(d, {tile: cardTileHTML(d, {inPlay:true}), focus:false, alias:{spin:'pl1-fsf-in', front:'pl1-fsf-front', back:'pl1-fsf-back'}})}</div>`; }
function wireFactionShowcase(screen){
  if(!screen || screen.dataset.showcaseWired) return;
  screen.dataset.showcaseWired = '1';
  const defs = getCardDefs();
  const layer = document.createElement('div');
  layer.className = 'faction-showcase'; layer.setAttribute('aria-hidden','true');
  layer.innerHTML = Object.entries(FACTION_SHOWCASE).map(([key, f])=>{
    const chars = f.characters.map(id=> defs[id]).filter(d=> d && d.art);
    const cards = pl1FactionStartCards(key).map(id=> defs[id]).filter(Boolean);
    return `<div class="fs-panel fs-${f.dir<0?'left':'right'}" data-fs="${key}">
      <div class="fs-title">${escapeHtml(f.title)}</div><div class="fs-blurb">${escapeHtml(f.blurb)}</div>
      <div class="fs-chars">${chars.map((d,i)=> `<img class="fs-char fs-char-${i}" src="${d.art}" alt="" draggable="false">`).join('')}</div>
      <div class="fs-cards">${cards.map(d=> pl1FsFlipHTML(d)).join('')}</div></div>`;
  }).join('') + `<div class="fs-flash"></div>`;
  screen.appendChild(layer);
  pl1FactionCardCycle(screen, layer);
  const inner = screen.querySelector('.faction-inner'), bg = screen.querySelector('.entrance-bg'), bushes = screen.querySelector('.entrance-bushes');
  let current = null;
  const surge = (key)=>{
    if(window.innerWidth < 700) return;
    if(current===key) return; current = key;
    const f = key ? FACTION_SHOWCASE[key] : null, dir = f ? f.dir : 0;
    layer.querySelectorAll('.fs-panel').forEach(pn=> pn.classList.toggle('on', pn.dataset.fs===key));
    if(!hasGsap()) return;
    gsap.killTweensOf([inner, bg, bushes, screen]);
    layer.querySelectorAll('.fs-panel').forEach(pn=>{ if(pn.dataset.fs!==key){ gsap.killTweensOf(pn); gsap.to(pn, {opacity: 0, x: FACTION_SHOWCASE[pn.dataset.fs].dir*120, duration: .3, ease: 'power2.in'}); } });
    gsap.to(bg, {x: dir*-40, duration: .7, ease: 'expo.out', force3D:true});
    gsap.to(bushes, {x: dir*-110, duration: .8, ease: 'expo.out'});
    gsap.to(inner, {x: dir*24, rotation: dir*0.6, duration: .6, ease: 'expo.out'});
    if(!f) return;
    const panel = layer.querySelector(`[data-fs="${key}"]`);
    gsap.fromTo(panel, {x: dir*160, opacity: 0}, {x: 0, opacity: 1, duration: .55, ease: 'expo.out'});
    gsap.fromTo(panel.querySelectorAll('.fs-char'), {scale: .5, y: 40, opacity: 0}, {scale: 1, y: 0, opacity: 1, duration: .6, stagger: .08, ease: 'back.out(1.8)'});
    gsap.fromTo(panel.querySelectorAll('.fs-cards .pl1-fsf'), {y: 60, opacity: 0, rotation: dir*8}, {y: 0, opacity: 1, rotation: 0, duration: .5, stagger: .07, delay: .15, ease: 'power3.out'});
    gsap.fromTo(layer.querySelector('.fs-flash'), {opacity: .55}, {opacity: 0, duration: .5, ease: 'power2.out'});
    try{ if(SoundKit.siegeTone) SoundKit.siegeTone(); }catch(e){}
  };
  [['factionOtterBtn','otters'],['factionHummingbirdBtn','hummingbirds']].forEach(([id,key])=>{
    const b = document.getElementById(id); if(!b) return;
    b.addEventListener('mouseenter', ()=> surge(key));
    b.addEventListener('focus', ()=> surge(key));
    b.addEventListener('mouseleave', ()=> surge(null));
    b.addEventListener('blur', ()=> surge(null));
  });
}
function saveTutorialRivalHpFields(){ return ensureGroup("admin").then(()=> saveTutorialRivalHpFields.apply(this, arguments)); }
function tutorialDealHighlight(deck, hlId, hand){
  if(!hlId || !Array.isArray(deck) || !deck.length) return false;
  const defs = getCardDefs(), is = id=> id === hlId || !!(defs[id] && defs[id].derivedFrom === hlId);
  const lo = Math.max(0, deck.length - hand);
  for(let i = lo; i < deck.length; i++) if(is(deck[i])) return true;
  for(let j = lo - 1; j >= 0; j--) if(is(deck[j])){ const t = deck[lo]; deck[lo] = deck[j]; deck[j] = t; return true; }
  return false;
}
function rel3PaintMoment(){
  const el = document.querySelector('.is-first-deck .tr-moment'); if(!el || !rel3Moment.xp) return;
  el.innerHTML = `<span class="trm is-xp">✨ ${escapeHtml(TX('ui.rel3-xp', {n: rel3Moment.xp}))}</span>` + (rel3Moment.lvl ? `<span class="trm is-lvl">⭐ ${escapeHtml(TX('ui.rel3-level', {n: rel3Moment.lvl}))}</span>` : '') + `<small class="trm-note">${escapeHtml(TX('ui.uxf-xp-note'))}</small>`;
  if(rel3Moment.lvl) el.dataset.up = '1';
  try{ document.dispatchEvent(new CustomEvent('bw-moment', {detail: {kind: 'tutorial-xp', xp: rel3Moment.xp, level: rel3Moment.lvl, up: !!rel3Moment.lvl}})); }catch(e){}
}
function isTutorialCopySource(source){ return source === 'tutorialReward' || source === 'tutorialBonus' || source === 'starterDeck'; }
async function showNextEggChoice(){
  if(eggChoiceOpen || typeof document === 'undefined') return;
  if(eggChoiceBusy()){ scheduleEggChoice(3000); return; }
  const q = eggChoiceQueue(); let item = null;
  while(q.length && !item){ const x = q.shift(); if(x && (myCardCopies[x.id] || []).some(c=> c && c.uid === x.uid) && isEggChoiceDef(copyBaseDef(x.id))) item = x; }
  saveEggChoiceQueue(q); if(!item) return;
  eggChoiceOpen = true; let k = 'stay';
  try{ k = await eggChoiceDialog(item.id, item.uid); }catch(e){}
  const d = getCardDefs()[item.id] || {};
  if(k === 'hatch'){ const into = hatchEggCopy(item.id, item.uid);
    if(into){ try{ showToast(TX('ui.egg-choice-hatched', {name: d.name || item.id, adult: into.name}), 'ok'); SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e){} try{ if(currentTab === 'codex') renderCodex(); else if(currentTab === 'deck') renderDeckSection(); }catch(e){}   } }
  else { try{ showToast(TX('ui.egg-choice-stayed', {name: d.name || item.id}), 'info'); }catch(e){} }
  eggChoiceOpen = false; if(eggChoiceQueue().length) scheduleEggChoice(600);
}
function roadFightHardness(node){
  const ROAD_HARD_KINDS = ['elite', 'champion', 'miniboss', 'subboss', 'dungeon'];
  const map = node && mapOfNode(node); if(!map) return null; const kind = node.kind || 'skirmish';
  if(/^(boss|finalboss|worldboss)$/.test(kind)) return 1;
  if(map.endless && !map.tower) return kind === 'miniboss' ? 1 : 0.5;
  const list = roadCurveFights(map), j = list.findIndex(n=> n === node || n.key === node.key);
  if(j >= 0 && (list[j].ender || j === list.length - 1) && (list.length > 1 || ROAD_HARD_KINDS.includes(baseKind(kind)))) return 1;
  const line = list.filter(n=> !ROAD_HARD_KINDS.includes(baseKind(n.kind || 'skirmish')) && !/boss/.test(n.kind || '')), p = line.findIndex(n=> n === node || n.key === node.key);
  const pos = p < 0 ? 0 : line.length > 1 ? 0.85 * p / (line.length - 1) : 0.85;
  return ROAD_HARD_KINDS.includes(baseKind(kind)) ? Math.max(0.9, pos) : pos;
}
function bossArt(node){ const u = bossFace(node); if(!u) return Promise.resolve(null); let p = BOSS_ART.get(u); if(!p){ const im = new Image(); im.src = u; im.alt = ''; p = (im.decode ? im.decode() : new Promise((a, b)=>{ im.onload = a; im.onerror = b; })).then(()=>{ im._ready = true; return im; }, ()=>{ BOSS_ART.delete(u); return null; }); p.im = im; BOSS_ART.set(u, p); } return p; }
function bossArtNow(node){ const p = BOSS_ART.get(bossFace(node)); return p && p.im._ready ? p.im : null; }
function bossSplashLoad(sp){ if(sp.ready || sp.p) return sp.p || Promise.resolve(true); const im = u=>{ const x = new Image(); x.src = u; return (x.decode ? x.decode() : new Promise((a, b)=>{ x.onload = a; x.onerror = b; })).then(()=> x); };
  return sp.p = Promise.all([bwData('boss-splash'), im(sp.art), im(sp.map).catch(()=> null)]).then(r=>{ sp.im = r[1]; sp.mapIm = r[2]; return sp.ready = !!window.BossSplash; }).catch(()=> false).then(ok=>{ if(!ok) sp.p = null; return ok; }); }
function ui47Css(){
  if(document.getElementById('ui47Css')) return;
  const st = document.createElement('style'); st.id = 'ui47Css';
  st.textContent = '.ui47-add{position:relative; display:flex; flex-wrap:wrap; align-items:center; gap:6px 10px; margin:6px 0; max-width:100%;} .ui47-msg{margin:0;}'
    + ' .ui47-panel{flex:1 1 100%; max-width:420px; min-width:0;} .ui47-in{width:100%; box-sizing:border-box; font:inherit; padding:7px 10px; border-radius:10px; border:1px solid rgba(120,90,50,.55); background:var(--surface-2, #fff8e8); color:inherit;}'
    + ' .ui47-list{list-style:none; margin:4px 0 0; padding:0; max-height:240px; overflow-y:auto; border-radius:10px; border:1px solid rgba(120,90,50,.4); background:var(--surface-2, #fff8e8);} .ui47-list:empty{display:none;}'
    + ' .ui47-list li{padding:8px 10px; cursor:pointer; min-height:20px; overflow-wrap:anywhere;} .ui47-list li.on, .ui47-list li:hover{background:rgba(47,127,134,.22);} .ui47-list small{opacity:.75;} .ui47-none{opacity:.7; cursor:default !important;}'
    + ' .ui47-sug{font:800 10px/1 \'Baloo 2\',system-ui,sans-serif; letter-spacing:.04em; background:#e0a526; color:#2a1d00; padding:2px 7px; border-radius:999px; white-space:nowrap;}'
    + ' .ui47-adm{font:800 10px/1 \'Baloo 2\',system-ui,sans-serif; background:#6d4bd8; color:#fff; padding:2px 7px; border-radius:999px; white-space:nowrap;}'
    + ' .ui47-used{font:800 10px/1 \'Baloo 2\',system-ui,sans-serif; background:rgba(120,90,50,.22); padding:2px 6px; border-radius:999px; cursor:help; white-space:nowrap;}'
    + ' .ui47-role{background:#6d4bd8;} .ui47-role.is-challenge{background:#b8860b;}'
    + ' .ui37-tile.ui47-hl{outline:3px solid #e0a526; outline-offset:2px; transition:outline-color .3s;}';
  document.head.appendChild(st);
}
function rw3NodeIds(mapId, nodeKey){ if(!rw3Keys().length) return []; const defs = getCardDefs(), at = mapId + ':' + nodeKey; return rw3AllIds().filter(id=> defs[id] && !isEasterEgg(defs[id]) && rw3NodeOf(id) === at); }
function ui38BuildConcepts(){ const o = {}; try{ Object.keys(UI38_PROS.maps || {}).forEach(mid=> (UI38_PROS.maps[mid].concepts || []).forEach(c=>{ if(c && c.id) o[c.id] = Object.assign({mapId: mid, mapNo: mapNumberOf(mid)}, c); })); }catch(e){}
  try{ MAP_SWAPS.maps.forEach(m=> m.add.forEach(x=>{ if(x.concept && !o[x.concept.id]) o[x.concept.id] = Object.assign({}, x.concept); })); }catch(e){}
  try{ const l1 = (typeof CLAUDE_NEW !== 'undefined' && CLAUDE_NEW && CLAUDE_NEW.list1) || {}; Object.keys(l1).forEach(mid=> ((l1[mid] || {}).concepts || []).forEach(c=>{ if(c && c.id && !o[c.id]) o[c.id] = Object.assign({mapId: mid, mapNo: mapNumberOf(mid)}, c); })); }catch(e){}
  return o; }
function sbShieldH(){ return ensureGroup("admin").then(()=> sbShieldH.apply(this, arguments)); }
function sbFormulaText(){ return ensureGroup("admin").then(()=> sbFormulaText.apply(this, arguments)); }
function ceSkillWarnHTML(){ return ensureGroup("admin").then(()=> ceSkillWarnHTML.apply(this, arguments)); }
function ceBudgetRefresh(){ return ensureGroup("admin").then(()=> ceBudgetRefresh.apply(this, arguments)); }
function startSandboxMatch(){
  const engine = makeSimEngine(getCardDefs(), nextMatchRng(), {recordEvents:true});
  const sideOf = id=> id===1?'A':'B';
  const players = {
    1: engine.newPlayer(1, {}, null),
    2: engine.newPlayer(2, {}, null),
  };
  const deckTotals = {1:0, 2:0};
  const stats = {};
  sandboxTarget = {pid:1, side:'left'};
  sandboxSearch = '';
  storyBeforeFight();
  matchState = {engine, players, sideOf, stats, over:false, winner:0, selectedUid:null, log:[], round:1, resolving:false,
    mode:'sandbox', active:1, turnDone:{1:false,2:false}, awaitingPass:false, deckTotals, speedMult:1,
    leaderDefId:null, leaderUid:null};
  lastBoardSig = {1:null, 2:null};
  knownBoardUids = new Set();
  renderPlay();
}
function testKitCaptureForRerender(m){
  if(!m || !m.testKit) return {};
  const panel = document.getElementById('testKitPanel');
  const a = document.activeElement;
  const focus = (a && panel && panel.contains(a) && a.id) ? {id:a.id, start:a.selectionStart, end:a.selectionEnd} : null;
  return {panel, focus, scroll: panel ? panel.scrollTop : 0, logScroll: (document.getElementById('battleLog')||{}).scrollTop||0};
}
async function fxlPlay(){
  if(!fxLib || fxLib.busy) return;
  const sc = fxLib.sc; if(!sc || sc.unsupported) return;
  if(fxLib.played){ fxlBuildStage(); renderPlay(); await sleep(250); }
  const m = matchState, token = ++fxLib.token; if(!m || !m.fxLib) return;
  fxLib.busy = true; fxLib.cap = []; fxlRenderControls(); fxlRenderLog([]);
  try{
    for(const step of sc.steps){
      if(!fxLib || fxLib.token !== token || matchState !== m) break;
      await fxlRunStep(m, step);
      fxlHqFill(m.players, sc); m.over = false; m.winner = 0;
      try{ updateHqHpDisplay('A'); updateHqHpDisplay('B'); }catch(e){}
      await sleep(Math.round(350 / (m.speedMult||1)));
    }
  } catch(e){ console.warn('Effects library play', e); if(fxLib) fxLib.cap.push({type:'error', text:String(e && e.message || e)}); }
  finally {
    if(fxLib){ fxLib.busy = false; fxLib.played = true; fxlRenderLog(fxLib.cap); fxLib.cap = null; fxlRenderControls();
      const p = fxLib.pending; fxLib.pending = null; if(p) p(); }
  }
}
function adminManageCardsGridHTML(){
  const defs = getCardDefs();
  const q = adminCardSearch.trim().toLowerCase();
  if(adminPoolOnly) return adminPoolGridHTML();
  if(adminArtRejectedOnly) return adminArtRejectedGridHTML();
  if(!q) return '<p class="panel-sub">Type a card name above to find it, or use Create a Card.</p>';
  const matches = Object.keys(defs).filter(id=>defs[id].name.toLowerCase().includes(q)).sort((a,b)=>defs[a].name.localeCompare(defs[b].name)).slice(0,60);
  if(!matches.length) return '<p class="panel-sub">No cards match that search.</p>';
  return `<div class="grid-view admin-manage-grid">${matches.map(id=>cardTileHTML(defs[id],{extraClass:'admin-manage-tile'})).join('')}</div>`;
}
function packsetArr(a){ return [...new Set((Array.isArray(a) ? a : []).filter(x=> typeof x === 'string' && x))]; }
function packsetSave(){ try{ localStorage.setItem(PACKSET_KEY, JSON.stringify(packsetState)); }catch(e){} }
function raidAttemptRowHTML(a){
  const who = a.profile_id ? 'a player' : 'a placeholder deck';
  const resultCls = a.result==='win' ? 'raid-attempt-win' : 'raid-attempt-loss';
  const when = a.fought_at ? new Date(a.fought_at).toLocaleString() : '';
  const boss = (cloudRaidBosses||[]).find(b=>b.id===a.boss_id);
  return `<div class="raid-attempt-row ${resultCls}">
    <span class="raid-attempt-result">${a.result==='win'?'🏆':'💀'}</span>
    <span class="raid-attempt-desc">${who} fought <b>${boss?escapeHtml(boss.name):escapeHtml(a.boss_id)}</b> — ${a.result==='win'?'won':'lost'}${a.rounds?` in ${a.rounds} rounds`:''}</span>
    <span class="raid-attempt-when">${when}</span>
  </div>`;
}
function saveDeckLooks(){ try{ localStorage.setItem(DECK_LOOKS_KEY, JSON.stringify(deckLooksAll())); }catch(e){} }
function cardLookOf(m, uid, defId){
  if(!m || uid == null || !defId || !lookModeOk(m)) return '';
  m.cardLooks = m.cardLooks || {}; const k = String(uid), had = m.cardLooks[k];
  if(had && had.d === defId) return had.l || '';
  const used = {}; Object.values(m.cardLooks).forEach(x=>{ if(x && x.d === defId && x.l) used[x.l] = (used[x.l]||0) + 1; });
  const l = deckLooksFor(defId, m.myDeckCountsAtStart || myDeckCounts); let look = '';
  for(const key of Object.keys(l)){ if((used[key]||0) < l[key]){ look = key; break; } }
  m.cardLooks[k] = {d: defId, l: look}; return look;
}
function deckCopyPicks(id){ const all = deckLooksAll(), p = all['~picks'] && all['~picks'][id]; const a = myCardCopies[id] || [];
  return Array.isArray(p) ? p.filter(u=> a.some(c=> c && c.uid === u)) : []; }
function setDeckCopyPicks(id, uids){ const all = deckLooksAll(); const p = all['~picks'] = (all['~picks'] && typeof all['~picks'] === 'object') ? all['~picks'] : {};
  if(uids && uids.length) p[id] = uids.slice(); else delete p[id]; if(!Object.keys(p).length) delete all['~picks']; }
function leaderWidgetHTML(m){
  if(!m.leaderDefId) return '';
  if(m.leaderUid!=null) return '';
  const defs = getCardDefs();
  const d = defs[m.leaderDefId];
  if(!d) return '';
  if(m.caged){ const me = m.players[myPidInMatch(m)]; if(me && me.leaderFreed) return '';
    return `<div class="leader-widget is-caged-leader" id="leaderWidget" data-defid="${m.leaderDefId}" title="Your leader is caged on the enemy board, 4 to the right. Break the cage (${m.caged.hp} HP) to free it.">
      ${cardTileHTML(d, {extraClass:'leader-card-face', inPlay:true, size:'compact'  })}<div class="leader-ribbon">⛓️ Caged</div></div>`; }
  const cost = m.engine.costOfCard(m.leaderDefId);
  const ribbon = cost>0 ? `${cost}🪵` : '';
  const afford = (()=>{ try{ return m.engine.canPlay(m.players[myPidInMatch(m)], m.leaderDefId, null); }catch(e){ return true; } })();
  return `<div class="leader-widget summonable ${afford ? '' : 'is-unaffordable'} ${m.tutorialHighlight && m.tutorialHighlight === m.leaderDefId ? 'tut-highlight' : ''}" id="leaderWidget" data-defid="${m.leaderDefId}" draggable="true" tabindex="0" role="button" aria-label="${escapeAttr('👑 ' + d.name)}">
    ${cardTileHTML(d, {extraClass:'leader-card-face', inPlay:true, size:'compact'  })}
    <div class="leader-ribbon">👑${ribbon ? ' ' + ribbon : ''}</div>
  </div>`;
}
function matchCastleTileHTML(charDef, hp, maxHp, hqSide, sideLabel){
  const def = charDef || {id:'none-castle', name:'Bramble', icon:'🏰', rarity:'common', health:maxHp};
  const visualDef = {...def, icon: def.icon || '🏰', health: maxHp};
  return cardTileHTML(visualDef, {
    isCastle: true, size: 'compact',
    liveHp: hp,
    ownHealth: def.health != null ? def.health : maxHp, armorRow: armorRowHTML(castleArmorNow(hqSide), 0, 0, 0),
    sideLabel: sideLabel,
    extraClass: 'match-castle-tile' + (matchState && matchState.twist === 'tiny' ? ' m2-tiny' : '')   + (def.id === 'raid-castles' || def.raidMerged ? ' raid-castles' : '')
      + (castleFallenNow(hqSide, hp) ? ' castle-fallen' : ''),
    extraAttrs: `data-hq="${hqSide}"`,
  }).replace(/<\/div>\s*$/, `${eng27FortPipsHTML(hqSide)}${coin1TokenHTML(hqSide)}${castleEmoteBtnHTML(hqSide)}</div>`);
}
function clearAutoSkipTimer(){
  const m = matchState;
  if(m && m.autoSkipTimer){ clearTimeout(m.autoSkipTimer); m.autoSkipTimer = null; }
}
function entranceCardTweenDur(mult){
  mult = mult || 1;
  if(sharpBoard()) return Math.max(0.2, (380/mult)/1000);
  return Math.max(0.16, (420*1.5/mult)/1000);
}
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
function panCameraToShowUid(uid){
  if(battlefieldPanMaxX<=0.5) return;
  const el = boardCardEl(uid);
  const inner = document.getElementById('battlefieldInner');
  const battlefield = inner ? inner.closest('.battlefield') : null;
  if(!el || !battlefield) return;
  const camRect = battlefield.getBoundingClientRect();
  const elRect = el.getBoundingClientRect();
  const margin = 28;
  let targetPanX = battlefieldPanX;
  if(elRect.left < camRect.left+margin) targetPanX = battlefieldPanX + (camRect.left+margin - elRect.left);
  else if(elRect.right > camRect.right-margin) targetPanX = battlefieldPanX - (elRect.right - (camRect.right-margin));
  else return;
  targetPanX = Math.max(-battlefieldPanMaxX - battlefieldLeanX, Math.min(battlefieldPanMaxX - battlefieldLeanX, targetPanX));
  if(Math.abs(targetPanX-battlefieldPanX)<1) return;
  cancelBattlefieldRecenter();
  const trueBeforeTransform = inner.style.transform;
  battlefieldPanX = targetPanX;
  battlefieldCameraFollowedThisRound = true;
  applyBattlefieldTransform();
  const afterTransform = inner.style.transform;
  if(panCameraToShowUid._transitionActive){
    inner.style.transform = afterTransform;
  } else {
    inner.style.transition = 'none';
    inner.style.transform = trueBeforeTransform;
    void inner.offsetWidth;
    inner.style.transition = `transform ${layoutSec(.35).toFixed(3)}s ease-out`;
    inner.style.transform = afterTransform;
  }
  panCameraToShowUid._transitionActive = true;
  fitBattlefieldZoom._transitionActive = true;
  clearTimeout(panCameraToShowUid._clearT);
  panCameraToShowUid._clearT = setTimeout(()=>{
    if(inner) inner.style.transition = '';
    panCameraToShowUid._transitionActive = false;
    fitBattlefieldZoom._transitionActive = false;
  }, Math.round(layoutSec(.35) * 1000) + 30);
}
function measureBoardLean(inner, containerWidth){
  const r = inner.getBoundingClientRect(); const mid = r.left + r.width/2;
  const cards = [...inner.querySelectorAll('.board-card[data-uid]')].filter(el=> !el.classList.contains('empty-slot') && !el.classList.contains('center-slot-empty') && !el.classList.contains('slot-target'));
  if(cards.length < 1) return null;
  let sum = 0, minX = Infinity, maxX = -Infinity;
  cards.forEach(el=>{ const b = el.getBoundingClientRect(); sum += (b.left + b.width/2) - mid; minX = Math.min(minX, b.left - mid); maxX = Math.max(maxX, b.right - mid); });
  const cw = cards[0].getBoundingClientRect().width, rs = getComputedStyle(cards[0].parentElement || inner), gp = parseFloat(rs.columnGap || rs.gap) || 0;
  return {c: sum/cards.length, minX, maxX, W: containerWidth || r.width, colW: cw + gp};
}
function raidFrameKey(m){ const bf = document.getElementById('battlefieldEl'); let w = ''; try{ const sw = m && mb2SpanWindow(m); if(sw) w = ':w' + sw.lo + ',' + sw.hi; }catch(e){}
  return (window.innerWidth|0) + 'x' + (window.innerHeight|0) + ':' + ((m && m._slotRange)|0) + (bf ? ':' + Math.round(bf.clientWidth/4) + 'x' + Math.round(bf.clientHeight/4) : '') + w; }
function mb2FitPhoneBoard(m, battlefield, inner, rowMine){
  const app = document.getElementById('appWrap');
  if(!app || !battlefield || !inner || !m || m.raidFull || !mb2IsPhone()) return null;
  const win = mb2SpanWindow(m), gap = 4, padX = 4;
  const handW = parseFloat(getComputedStyle(app).getPropertyValue('--match-card-w')) || 75;
  inner.style.transform = '';
  const availW = inner.clientWidth;
  const frameH = mb2FrameInnerHeight(battlefield);
  const cols = mb2ColumnsFor(m, win, n=> (availW - padX - (n - 1)*gap) / n);
  const rowExtra = 40, divider = 8;
  let wFromH = ((frameH - divider)/2 - rowExtra) * 0.8;
  if(m.coop){ const nRes = document.querySelectorAll('#battlefieldInner .reserve-row.coop-rows:not(.is-empty)').length; if(nRes) wFromH = ((frameH - divider - 2*rowExtra - 8*nRes) / (2 + nRes)) * 0.8; }
  const occ = mb2OccupiedSlots(m);
  let ulo = occ ? Math.min(0, occ[0]) : 0, uhi = occ ? Math.max(0, occ[1]) : 0;
  { const k = Math.max(-ulo, uhi); if(2*k + 1 - (uhi - ulo + 1) <= MB2_CENTRE_SLACK){ ulo = -k; uhi = k; } }
  ulo = Math.max(ulo, win.lo); uhi = Math.min(uhi, win.hi);
  const nU = Math.max(1, uhi - ulo + 1), nF = bfCapped(m) ? Math.min(nU, bfFramedCols(nU + 2)) : nU, wU = (availW - padX - (nF - 1)*gap) / nF;
  let w = Math.max(24, Math.min(handW, Math.max(cols.wV, wU), wFromH)); w = Math.floor(w*2)/2;
  const all = cols.wN >= w - 0.5, winFits = cols.wV >= w - 0.5;
  app.style.setProperty('--mb2-bw', w + 'px'); app.style.setProperty('--mb2-gap', gap + 'px');
  return {win, cols: all ? cols.N : winFits ? cols.V : nF, units: all || winFits ? 0 : nU, mid: all ? 0 : winFits ? cols.mid : (ulo + uhi)/2, pitch: w + gap};
}
function ui2UnitSpan(rowsList){
  let far = -1; (rowsList || []).forEach(rows=>{ if(rows) [...(rows.left||[]), ...(rows.center||[]), ...(rows.right||[])].forEach(c=>{ if(c && Number.isInteger(c.slot)) far = Math.max(far, Math.abs(c.slot)); }); });
  return far < 0 ? 1 : 2*far + 1;
}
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
function rzActive(m){ return !!(m && !m.over && (m.raidFull || m.coop) && matchState === m && document.getElementById('battlefieldInner') && document.getElementById('battlefieldEl')); }
function raidFightMineSync(){
  const m = matchState, bf = document.getElementById('battlefieldEl'); if(!bf) return;
  let c = bf.querySelector(':scope > .raid-fight-mine');
  if(!m || !m.raidFull || m.over || !m.raidDef || !RaidM || !m.players){ if(c) c.remove(); return; }
  const rank = raidFightRank(m), hq = m.players[2].hq, dealt = Math.max(0, (m.raidCastleStart || 0) - Math.max(0, hq.hp));
  const part = (m.raidDef.parts || []).find(p=> p.id === m.raidPart), dmg = RaidM.contributionFor(m.raidDef, dealt, hq.hp <= 0, part, rank);
  if(!c){ c = document.createElement('div'); c.className = 'raid-fight-mine'; c.setAttribute('role', 'status'); bf.appendChild(c); }
  c.innerHTML = `${rank ? `<span class="rank-hex rank-${escapeAttr(rank)}" aria-label="${escapeAttr(TX('results.raid-rank', {rank}))}"><i></i><b>${escapeHtml(rank)}</b></span>` : ''}<span class="rfm-dmg"><b>${Math.round(dmg).toLocaleString(raidLocale())}</b><small>${escapeHtml(TX('ui.raid2-damage'))}</small></span>`;
}
function localPid(m){ return (m && m.mode==='liveRanked') ? (m.liveMySeat||1) : 1; }
function fogSyncLayer(m){
  const inner = document.getElementById('battlefieldInner'); if(!inner) return;
  let layer = inner.querySelector(':scope > .fog-layer');
  const F = m && m._fog;
  if(!F){ if(layer) layer.remove(); inner.classList.remove('has-fog'); return; }
  const row = document.getElementById('rowEnemy'); if(!row) return;
  const range = m._slotRange || 0, cells = row.children;
  if(cells.length !== range * 2 + 1) return;
  inner.classList.add('has-fog');
  if(!layer){ layer = document.createElement('div'); layer.className = 'fog-layer'; layer.setAttribute('aria-hidden', 'true'); row.insertAdjacentElement('afterend', layer); }
  if(!fogVisHooked){ fogVisHooked = true; document.addEventListener('visibilitychange', ()=>{ const l = document.querySelector('.fog-layer'); if(l) l.classList.toggle('is-paused', document.hidden); }); }
  layer.classList.toggle('is-paused', document.hidden);
  layer.style.left = row.offsetLeft + 'px'; layer.style.top = row.offsetTop + 'px'; layer.style.width = row.offsetWidth + 'px'; layer.style.height = row.offsetHeight + 'px';
  const want = new Map();
  for(let i = 0; i < cells.length; i++){ const slot = i - range; if(F.reach.has(slot)) continue;
    const cell = cells[i], uid = cell.getAttribute && cell.getAttribute('data-uid');
    const seenHere = uid != null && !F.fogged.has(Number(uid));
    want.set(slot, {left: cell.offsetLeft, width: cell.offsetWidth, clear: !!seenHere}); }
  const have = new Map([...layer.children].map(b=> [Number(b.dataset.slot), b]));
  have.forEach((b, slot)=>{ if(!want.has(slot)){ b.classList.add('is-clear'); if(!b._rm) b._rm = setTimeout(()=>{ if(b.classList.contains('is-clear')) b.remove(); }, 950); } });
  want.forEach((w, slot)=>{
    let b = have.get(slot);
    if(!b){ b = document.createElement('i'); b.className = 'fog-bank'; b.dataset.slot = String(slot); layer.appendChild(b); }
    else if(b._rm){ clearTimeout(b._rm); b._rm = 0; }
    const pad = Math.round(w.width * 0.28);
    b.style.left = (w.left - pad) + 'px'; b.style.width = (w.width + pad * 2) + 'px';
    b.classList.toggle('is-clear', w.clear);
  });
  row.querySelectorAll('.fog-veil.is-clearing').forEach(v=>{ if(!v._t){ v._t = setTimeout(()=>{ try{ v.remove(); }catch(e){} }, FOG_CLEAR_MS + 80); } });
}
function fightTreatmentKind(pid){ const m = matchState; if(!m || pid!==2 || m.mode!=='conquest' || !m.conquestNode) return ''; return nodeTreatmentKind((findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId)||{}).node || m.conquestNode); }
function vis4ShieldCount(el, from, to, gone){
  if(!el) return; if(el._vis4t) clearInterval(el._vis4t);
  const steps = Math.max(1, from - to), ms = Math.max(40, Math.min(60, Math.round(350 / steps))); let n = from;
  const fin = ()=>{ ui11ShieldSet(el, to); el.classList.toggle('is-one', to === 1 || (!!gone && from <= 1));   el.classList.remove('vis3-shield-pop'); void el.offsetWidth; el.classList.add('vis3-shield-pop');
    if(gone){ el.classList.add('vis4-shield-zero'); setTimeout(()=>{ el.classList.remove('vis3-shield-pop'); el.classList.add('vis4-shield-out'); setTimeout(()=> ui11ShieldChipGone(el), 470); }, 420); } };
  if(reducedMotion() || steps <= 1){ fin(); return; }
  el._vis4t = setInterval(()=>{ n -= 1; if(n <= to){ clearInterval(el._vis4t); el._vis4t = null; fin(); return; } ui11ShieldSet(el, n); }, ms);
}
function clipLightsToBoard(bf){
  bf = bf || document.getElementById('battlefieldEl'); if(!bf) return;
  const pools = bf.querySelectorAll('.board-card .unit-light, .board-card .fxb-pool'); if(!pools.length) return;
  const B = bf.getBoundingClientRect(); if(!B.width) return;
  const rad = parseFloat(getComputedStyle(bf).borderTopLeftRadius) || 0;
  const plan = [...pools].map(p=>{
    const R = p.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight; if(!R.width || !w || !h) return null;
    const sx = R.width / w, sy = R.height / h;
    const t = Math.max(0, (B.top - R.top) / sy), l = Math.max(0, (B.left - R.left) / sx), b = Math.max(0, (R.bottom - B.bottom) / sy), r = Math.max(0, (R.right - B.right) / sx);
    return [p, (t || l || b || r) ? `inset(${t.toFixed(1)}px ${r.toFixed(1)}px ${b.toFixed(1)}px ${l.toFixed(1)}px round ${(rad / sx).toFixed(1)}px)` : ''];
  });
  plan.forEach(x=>{ if(x && x[0].style.clipPath !== x[1]) x[0].style.clipPath = x[1]; });
}
function evoHeldHandUid(){
  const m = matchState; if(!m || m.over || m.resolving) return null;
  if(m.selectedUid != null) return m.selectedUid;
  const t = (bwPressedCard && bwPressedCard.isConnected) ? bwPressedCard : document.querySelector('#handStrip .card-tile.dragging');
  const u = t && t.getAttribute('data-handuid'); return u != null && u !== '' ? Number(u) : null;
}
function eng19HandHeld(m, uid){ return !!(m && m.resolving && m._eng19HandHold && m._eng19HandHold.has(uid)); }
function fix9ArrivalShown(m, pre, events){
  if(!m || !m.players || !Array.isArray(events)) return;
  const dmg = new Map(), dead = new Set(events.filter(ev=> ev && ev.type==='death' && ev.uid != null).map(ev=> String(ev.uid)));
  events.forEach(ev=>{ if(ev && ev.type==='hit' && ev.targetUid != null && (ev.dmg||0) > 0) dmg.set(String(ev.targetUid), (dmg.get(String(ev.targetUid))||0) + ev.dmg); });
  if(!dmg.size) return;
  m._arrivalShown = m._arrivalShown || new Map();
  [1,2].forEach(pid=>{ const pl = m.players[pid]; if(!pl || !pl.row) return;
    ['left','center','right'].forEach(lane=> (pl.row[lane]||[]).forEach(c=>{ if(!c || c.gap || c.uid == null) return; const u = String(c.uid);
      if(dead.has(u) || !dmg.has(u) || !(c.hp > 0)) return; const was = pre && pre.get(u), had = m._arrivalShown.get(u);
      const hp = had ? had.hp + dmg.get(u) : was && was.hp != null ? Math.max(c.hp, was.hp) : c.hp + dmg.get(u);
      m._arrivalShown.set(u, Object.assign({}, c, {hp: Math.min(Math.max(c.maxHp || hp, c.hp), hp)})); })); });
}
function holdArrivalDead(m, pre, events, all){
  fightSafe(()=> fix9ArrivalShown(m, pre, events), 'fix9ArrivalShown');
  if(!m || !Array.isArray(events) || !events.some(ev=> ev && ev.type==='death')) return;
  const playsIn = Array.isArray(all) ? all : events;
  const defs = getCardDefs(); m._arrivalHold = m._arrivalHold || new Map(); m._arrivalCollapse = m._arrivalCollapse || new Map();
  events.forEach(ev=>{
    if(!ev) return;
    if(ev.type==='collapseIn' && ev.uid != null) m._arrivalCollapse.set(String(ev.uid), {pid: ev.side==='A' ? 1 : 2, fromSide: ev.fromSide});
    if(ev.type!=='death' || ev.uid == null) return;
    const u = String(ev.uid), was = pre && pre.get(u);
    if(was){ m._arrivalHold.set(u, Object.assign({}, was, {card: Object.assign({}, was.card, {hp: was.hp != null ? Math.max(1, was.hp) : Math.max(1, was.card.hp || 0)})})); return; }
    const pe = playsIn.find(x=> x && x.type==='play' && String(x.uid) === u); if(!pe) return;
    const d = defs[pe.defId] || defs[String(pe.defId).split('@')[0]] || {};
    m._arrivalHold.set(u, {pid: pe.side==='A' ? 1 : 2, lane: pe.boardSide || 'center', idx: Infinity, card: {uid: pe.uid, defId: pe.defId, slot: pe.slot, hp: Math.max(1, d.health||1), maxHp: d.health||1, atk: d.attack||0, baseAtk: d.attack||0, wait: d.wait||0}});
  });
}
function dbgOn(){ return typeof cloudCardAdmin !== 'undefined' && cloudCardAdmin === true; }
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
function crackStage(hp, maxHp){ const f = maxHp>0 ? hp/maxHp : 1; return f<=0.15 ? 3 : f<=0.33 ? 2 : f<=0.66 ? 1 : 0; }
function displayHqDamage(mm, side, dmg){
  if(!mm || !mm.displayHqHp){ updateHqHpDisplay(side); return; }
  let left = Math.max(0, dmg||0);
  if(mm.displayHqShield && mm.displayHqShield[side] > 0 && left > 0){ const soak = Math.min(mm.displayHqShield[side], left); mm.displayHqShield[side] -= soak; left -= soak; }
  mm.displayHqHp[side] = Math.max(0, mm.displayHqHp[side] - left);
  updateHqHpDisplay(side, mm.displayHqHp[side]);
}
function ribbonShieldSync(side, shOverride){
  const m = matchState; if(!m) return;
  const rib = document.querySelector(`.battlefield .bf-hp[data-hpribbon="${side}"]`), track = rib && rib.querySelector('.bf-hp-track'); if(!track) return;
  const hq = m.players[side==='A' ? 1 : 2].hq;
  if(shOverride==null && m.resolving && m.displayHqShield && m.displayHqShield[side] != null) shOverride = m.displayHqShield[side];
  const sh = Math.max(0, shOverride!=null ? shOverride : (hq.shield || 0)), L = ribLayersOf(hq);
  m._ribSh = m._ribSh || {}; const st = m._ribSh[side] = m._ribSh[side] || {f:null, key:'', anim:null};
  let stack = track.querySelector(':scope > .bf-sh-stack');
  if(!L.length){ if(stack) stack.remove(); rib.classList.remove('has-shield'); st.f = null; st.key = ''; st.anim = null; return; }
  const key = L.join('+'), f = ribLayerFractions(L, sh);
  if(!stack || stack.children.length !== L.length){ if(stack) stack.remove(); const tmp = document.createElement('div'); tmp.innerHTML = ribShieldStackHTML(hq); stack = tmp.firstElementChild; track.appendChild(stack); }
  const els = [...stack.children];
  els.forEach((e, k)=>{ e.style.width = (f[k] * 100).toFixed(2) + '%'; });
  rib.classList.toggle('has-shield', sh > 0);
  const prev = st.key === key && st.f ? st.f : null, motion = !reducedMotion() && !!els[0].animate;
  if(prev && motion) f.forEach((v, k)=>{ if(v <= 0 && prev[k] > 0) ribShieldBreakVfx(rib, track, k, prev[k]); });
  if(prev) f.forEach((v, k)=>{ if(v < prev[k]) els[k].getAnimations().forEach(a=> a.cancel()); });
  if(motion){ els.forEach(e=>{ e.style.transition = 'none'; });
    if(prev) f.forEach((v, k)=>{ if(v < prev[k] - .001){ const e = els[k]; e.animate([{width: (prev[k] * 100).toFixed(2) + '%'}, {width: (v * 100).toFixed(2) + '%'}], {duration: ribEaseMs((st.sh || 0) - sh), easing: 'cubic-bezier(.22,.8,.3,1)'}); } }); }
  if(motion){
    const grown = []; f.forEach((v, k)=>{ const from = prev ? prev[k] : 0; if(v > from + .001) grown.push({k, from, to: v}); });
    if(grown.length){ const maxL = Math.max(...L); let at = 0;
      grown.forEach((g, i)=>{ g.dur = Math.round(Math.max(420, Math.min(1700, 420 + 1280 * (L[g.k] / maxL)))); g.delay = at; at += g.dur / 2; });
      st.anim = {t0: performance.now(), items: grown}; }
    if(st.anim){ const el0 = performance.now() - st.anim.t0, end = Math.max(...st.anim.items.map(g=> g.delay + g.dur));
      if(el0 >= end) st.anim = null;
      else st.anim.items.forEach(g=>{ const e = els[g.k]; if(!e || el0 >= g.delay + g.dur || e.getAnimations().length) return;
        e.animate([{width:(g.from * 100).toFixed(2) + '%'}, {width:(g.to * 100).toFixed(2) + '%'}], {duration: g.dur, delay: g.delay - el0, easing:'ease-in-out', fill:'backwards'}); }); }
  } else st.anim = null;
  st.f = f; st.key = key; st.sh = sh;
}
function pl2SetStat(el, html, opts){
  if(!el) return; opts = opts || {};
  const before = pl2StatNum(el), prev = PL2_BOUNCE.get(el);
  if(prev){ try{ prev.kill(); }catch(e){} PL2_BOUNCE.delete(el); }
  const write = ()=>{ el.innerHTML = html; };
  const tmp = document.createElement('span'); tmp.innerHTML = html; const after = pl2StatNum(tmp);
  const bounce = !opts.quiet && before != null && after != null && after !== before && (opts.any || after > before)
    && hasGsap() && !reducedMotion() && (typeof fxAtLeast !== 'function' || fxAtLeast('low')) && el.isConnected;
  if(!bounce){ write(); return; }
  const old = pl2WrapNum(el); if(!old){ write(); return; }
  const g = gsap, tl = g.timeline({onComplete: ()=> PL2_BOUNCE.delete(el)});
  PL2_BOUNCE.set(el, tl);
  tl.to(old, {scale:.78, duration:.08, ease:'power2.in', transformOrigin:'50% 60%'});
  tl.add(()=>{ write(); const nu = pl2WrapNum(el); if(!nu){ tl.kill(); PL2_BOUNCE.delete(el); return; }
    el.classList.remove('pl2-bump'); void el.offsetWidth; el.classList.add('pl2-bump'); setTimeout(()=> el.classList.remove('pl2-bump'), 650);
    g.timeline().set(nu, {scale:.78, transformOrigin:'50% 60%'})
      .to(nu, {scale:1.38, duration:.11, ease:'power2.out'})
      .to(nu, {scale:.9, duration:.11, ease:'sine.inOut'})
      .to(nu, {scale:1.12, duration:.1, ease:'sine.inOut'})
      .to(nu, {scale:.97, duration:.1, ease:'sine.inOut'})
      .to(nu, {scale:1, duration:.12, ease:'sine.out', clearProps:'transform'}); });
}
function pl2InspireBurst(card, opts){
  opts = opts || {};
  const tile = card && (card.querySelector('.card-tile, .mat-tile') || card); if(!tile || !tile.isConnected) return null;
  if(typeof fxAtLeast === 'function' && !fxAtLeast('low') && !opts.force) return null;
  const host = document.createElement('div'); host.className = 'pl2-insp'; host.setAttribute('aria-hidden', 'true');
  host.innerHTML = '<i class="pl2-insp-ring"></i><b class="pl2-insp-horn">📯</b><i class="pl2-insp-note">♪</i><i class="pl2-insp-note">♫</i><i class="pl2-insp-note">♪</i>';
  document.body.appendChild(host);
  const place = ()=>{ if(!tile.isConnected) return; const r = tile.getBoundingClientRect(); host.style.transform = `translate(${(r.left + r.width/2).toFixed(1)}px, ${(r.top - Math.min(30, r.height*.2)).toFixed(1)}px)`; };
  place();
  const horn = host.querySelector('.pl2-insp-horn'), ring = host.querySelector('.pl2-insp-ring'), notes = [...host.querySelectorAll('.pl2-insp-note')];
  if(!hasGsap() || reducedMotion()){ host.classList.add('is-still'); setTimeout(()=> host.remove(), 650); return host; }
  const g = gsap, tl = g.timeline({onUpdate: place, onComplete: ()=> host.remove()});
  tl.fromTo(horn, {scale:.3, opacity:0, rotation:-8, y:4}, {scale:1, opacity:1, rotation:0, y:0, duration:.09, ease:'back.out(3)'}, 0);
  tl.to(horn, {keyframes:[{rotation:-17, duration:.06}, {rotation:15, duration:.07}, {rotation:-12, duration:.07}, {rotation:9, duration:.07}, {rotation:-5, duration:.06}, {rotation:0, duration:.05}]}, .09);
  tl.to(horn, {scale:1.95, y:-10, duration:.38, ease:'sine.inOut'}, .09);
  tl.to(horn, {scale:2.25, y:-24, opacity:0, duration:.22, ease:'power1.in'}, .47);
  tl.fromTo(ring, {scale:.25, opacity:.9}, {scale:1.7, opacity:0, duration:.5, ease:'power2.out'}, .06);
  notes.forEach((n, i)=>{ const a = (-150 + i*60) * Math.PI / 180, d = 30 + i*5;
    tl.fromTo(n, {x:0, y:0, opacity:0, scale:.5, rotation:0}, {x:Math.cos(a)*d, y:Math.sin(a)*d - 6, opacity:1, scale:1, rotation:(i - 1)*25, duration:.26, ease:'power2.out'}, .12 + i*.03);
    tl.to(n, {y:'-=12', opacity:0, duration:.26, ease:'power1.in'}, .38 + i*.03); });
  return host;
}
function maybeDeckShuffle(m){
  if(m && !fxAtLeast('med')){ m._deckShuffled = true; return; }
  if(!m || m._deckShuffled || m._shufflePending || (m.round||1) > 1) return;
  if(!m._shuffleArmed){ m._shuffleArmed = true; m._shufflePending = true; setTimeout(()=>{ m._shufflePending = false; if(m === matchState) maybeDeckShuffle(m); }, 90); return; }
  if(document.querySelector('.vs-opener, .vs-screen')){ m._shufflePending = true; setTimeout(()=>{ m._shufflePending = false; if(m === matchState) maybeDeckShuffle(m); }, 300); return; }
  m._deckShuffled = true;
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!hasGsap() || reduce) return;
  deckShuffleVfx(['deckWidgetTop', 'deckWidgetBottom'].map(id=> document.getElementById(id)), {quiet:true});
}
async function resolveRound(opts){
  const m = matchState; const r0 = m ? m.round : 0;
  try{ return await resolveRoundCore(opts); }
  catch(e){ try{ console.error('[fight] resolveRound failed', e); }catch(_){} dbgJ('error', {where: 'resolveRound', msg: String(e && e.message || e).slice(0, 300)}); fightRecoverRound(m, r0); }
}
function ui14SyncFumes(m){
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  let g = bf.querySelector(':scope > .ui14-fumes');
  if(!m || !ui14FumesOn(m) || !fxAtLeast('low')){ if(g) g.remove(); return; }
  if(!g){ g = document.createElement('div'); g.className = 'ui14-fumes'; g.setAttribute('aria-hidden', 'true'); g.innerHTML = '<i></i><i></i><i></i>'; bf.prepend(g);
    if(m._ui14FumesIn && !m.resolving){ g.classList.add('no-tr', 'is-in'); requestAnimationFrame(()=> g.classList.remove('no-tr')); return; } }
  const want = !m.resolving;
  if(want && !g.classList.contains('is-in')){ void g.offsetWidth; requestAnimationFrame(()=> g.classList.add('is-in')); }
  else if(!want) g.classList.remove('is-in');
  m._ui14FumesIn = want;
}
function fieldEffectOf(m){
  if(!m || m.mode==='tutorial' || !m.engine || !m.engine.getField) return null;
  if(!m._fieldInit){
    m._fieldInit = true;
    const mapId = m.conquestNode && m.conquestNode.mapId;
    const kind = mapId && typeof ShaderM !== 'undefined' && ShaderM.MAP_KIND ? ShaderM.MAP_KIND[mapId] : null;
    let off = false; try{ const nd = m.conquestNode && findConquestNode(mapId, m.conquestNode.nodeId).node; off = !!(nd && nd.rules && nd.rules.field === 'none'); }catch(e){}
    if(kind === 5 && !off && !m.engine.getField()) m.engine.setField('frozen', null, 'map');
  }
  const f = m.engine.getField(); return f ? f.id : null;
}
function matchPhaseMatters(m){ try{ const pm = m && m.engine && m.engine.getPhaseMode ? m.engine.getPhaseMode() : null; if(pm === 'cycle' || pm === 'nightFirst') return true; }catch(e){} return matchHasPhaseCards(m); }
function tidePillHTML(m){
  const t = m && m.engine && m.engine.getTide && m.mode !== 'tutorial' && m.mode !== 'liveRanked' && m.engine.getTide();
  if(!t || !matchHasTide(m)) return '';
  const high = t==='high', flow = t==='flow', name = high ? _t('High Tide') : flow ? _t('Flood') : _t('Ebb');
  const te = tideEvadeLive(m);
  return bfPillHTML('tide-' + t + (te ? ' tide-evade' : ''), high ? '<span class="sym-stack">🌊<i>🌊</i></span>' : flow ? '🌊' : '', name, high ? '' : name, pillTipHTML(name, te ? [TIDE_PILL_TIP, TIDE_EVADE_TIP] : [TIDE_PILL_TIP]), 'Tide: ' + (high ? 'High Tide' : flow ? 'Flood' : 'Ebb') + (te ? '. ' + TIDE_EVADE_TIP : ''), 'bf:tide', 'tide');
}
function fieldEffectCardHTML(m){
  const id = fieldEffectOf(m), f = id && m.engine.getField(); if(!f) return '';
  const left = f.rounds != null ? ` · ${f.rounds} ${f.rounds===1 ? 'round' : 'rounds'} left` : '';
  const fr0 = matchFieldRules(m) || {}; if(id === 'fog' && Number(fr0.fogOdds) > 0) f.text = TX('ui.f3-fog-odds', {n: Number(fr0.fogOdds)});
  f.name = fieldGradeName(f.name, weatherGradeOf(id, fr0));
  const def = {id:'__field', name: f.name, icon: f.icon, art: fieldArtOf(FIELD_EFFECT_ART_KEY[id]), rarity:'common', field:{label: f.rounds != null ? `🌐 ${f.rounds} left` : '🌐 Field', title: f.text}};
  return matchFieldTileHTML(def, `field-weather env-card field-${id}`, `tabindex="0" data-fieldhover="1" aria-label="${escapeAttr('Field effect, ' + f.name + ': ' + f.text + left)}"`,
    `<div class="env-ribbon" aria-hidden="true">Environment</div>` + (FIELD_EVERY_ROUND.has(id) ? `<span class="env-pip" aria-label="Acts every round">⏱</span>` : ''));
}
function cos2Ctx(){
  const cleared = {}, mc = n=> n < 0 ? false : (n in cleared ? cleared[n] : (cleared[n] = conquestMapCleared(mapIdAt(n))));
  return {mapCleared: mc, achievement: id=> myClaimedAchievements.has(id), achievementClaimed: id=> myClaimedAchievements.has(id),
    rankAtLeast: rankAtLeastName,
    nodeBeaten: id=> loadConquestProgress().completed.includes(id),
    bossBeaten: n=> cos2MapFights(n, ['boss', 'finalboss']) > 0, skirmishWins: n=> cos2MapFights(n, ['skirmish']), level: (()=>{ try{ return playerLevelInfo().level; }catch(e){ return 0; } })()};
}
function cos2WearNow(it){ if(!it || !COS.wear(cos2SlotFor(it, cos2Ctx()), it.id)) return; COS.markSeen([it.id]); cos2SyncAvatar(); try{ livePushProgress(false); }catch(e){} }
function isEggRewardCard(d){ return !!(d && d.hatchInto && (/^egg-/.test(d.id || '') || (d.source && d.source.egg))); }
function res3MapBannerHTML(mapId, opened){
  const map = CONQUEST_MAPS.find(x=> x.id === mapId); if(!map) return '';
  const n = (map.nodes || []).filter(x=> x.kind !== 'tutorial' && x.kind !== 'raidboss' && !x.hidden).length, num = (()=>{ try{ return mapNumberOf(mapId); }catch(e){ return null; } })();
  return `<div class="res3-map-banner map-theme-${escapeAttr(mapId)}${MAP_ART_IDS.has(mapId) ? ' has-art' : ''}" tabindex="0" data-tip="${escapeAttr(TX('results.new-conquest-region', {blurb: map.blurb || ''}))}"><span class="res3-mb-kicker">${escapeHtml(TX('results.res3-new-map'))}${num != null ? ` · ${escapeHtml(TX('results.res3-map-n', {n: num}))}` : ''}</span><b class="res3-mb-name">${map.icon ? `<span aria-hidden="true">${map.icon}</span> ` : ''}${escapeHtml(map.name)}</b><span class="res3-mb-fights">${escapeHtml(TX('results.res3-map-fights', {n: Math.max(n, opened || 0)}))}</span></div>`;
}
function riseUpFx(el){
  if(!el || !el.isConnected || reducedMotion() || !fxAtLeast('low') || !el.animate) return;
  let bones = false; try{ bones = uip1Bones(getCardDefs()[uip1DefOf(el)]) && !!(window.FX && FX.V && FX.V.skeletonRise); }catch(e){}
  if(bones){ const go = ()=>{ if(el.isConnected) FX.V.skeletonRise(el, {level: fxLevel(), speed: 1.6}); }; if(hasGsap()) gsap.delayedCall(.2, go); else go(); }
  else try{ if(typeof uip1RiseSound === 'function') uip1RiseSound(el); }catch(e){}
  const r = ui23Rect(el.getBoundingClientRect()); if(!r) return;
  const host = fxHostAt(el, 950, r);
  const dirt = (typeof uip1Riser === 'function' && uip1Riser(uip1DefOf(el))) ? 11 : 6;
  for(let i = 0; i < dirt; i++){ const d = document.createElement('i'); d.className = 'fx6-dust'; d.style.left = (6 + i*(88/dirt)) + '%'; host.appendChild(d);
    const dx = (i - dirt/2 + .5)*9 + (i % 2 ? 4 : -4);
    d.animate([{transform:'translate(-50%, 0) scale(.4)', opacity:0}, {transform:`translate(calc(-50% + ${dx*.4}px), -8px) scale(1)`, opacity:.75, offset:.25}, {transform:`translate(calc(-50% + ${dx}px), -26px) scale(1.7)`, opacity:0}], {duration:700 + (i % 3)*60, delay:i*35, easing:'ease-out', fill:'forwards'}); }
}
function spiteBristleVfx(el){ fx7Run(el, 900, (add, r)=>{ add('rim', '--c:#8c1c1c;', [{opacity:0}, {opacity:.9, offset:.2}, {opacity:0}], {still:true, ms:600, peak:.8});
  for(let i = 0; i < 8; i++){ const a = i*45 + 22, rad = a/57.3, R = Math.min(r.width, r.height)*.5, x = r.width/2 + Math.sin(rad)*R*.9 - 4, y = r.height/2 - Math.cos(rad)*R*.95 - 17;
    const f = (d, sy, op)=> ({transform:`rotate(${a}deg) translateY(${-d}px) scaleY(${sy})`, opacity:op});
    add('thorn', `left:${x}px; top:${y}px;`, [f(0, .2, 0), Object.assign(f(7, 1, 1), {offset:.25, easing:'ease-out'}), Object.assign(f(7, 1, 1), {offset:.6}), f(0, .2, 0)], {ms:680, delay:(i % 2)*40, ease:'linear'}); } }); }
function reducedMotion(){ return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
function dnFloat(el, dmg, o){
  if(!el) return; o = o || {};
  const p = dmgFloatParts(dmg, o.type, !!o.crit, o.mods, !!o.blocked, o.glyph);
  const cls = ((o.cls != null && !(p.cls === 'blocked' || /\bcrit\b/.test(p.cls)) ? o.cls : p.cls) + (o.addCls ? ' ' + o.addCls : '')).trim();
  const onCard = !!(el.closest && el.closest('.board-card, .card-tile, .fx-float-host'));
  floatText(el, p.text, cls, {post: p.post, postKey: p.mod, fit: o.fit != null ? !!o.fit : onCard, noIcon: true, critEl: p.critEl, heavy: !cls && (dmg||0) >= 8, slam: o.slam});
  if(!o.silent) dnMarkSound(el, dnMarkSoundKey(o.mods, !!o.blocked, dmg));
}
function fix3WrapSproutPop(){ try{ const C = window.FX && FX.C; if(!C || !C.sproutPop || C._fix3Sprout) return !!(C && C._fix3Sprout); const o = C.sproutPop;
  C.sproutPop = function(el, opts){ const p = el && el.isConnected ? fix3StandIn(el) : null; return o.call(this, p || el, opts); }; C._fix3Sprout = true; return true; }catch(e){ return false; } }
function vis3CentrePips(root){
  const apply = img=>{ const o = vis3PipOffset(img); if(o !== undefined) img.style.translate = o ? `${(-o[0] * 100).toFixed(1)}% ${(-o[1] * 100).toFixed(1)}%` : ''; };
  try{ (root || document).querySelectorAll('.badges .abadge img').forEach(img=>{ if(img.complete) apply(img); else img.addEventListener('load', ()=> apply(img), {once: true}); }); }catch(e){}
}
function vis5HzJolt(el, kind){
  const tile = (el.querySelector && el.querySelector('.card-tile')) || el;
  if(!hasGsap() || reducedMotion() || !fxAtLeast('low')){
    try{ tile.classList.add('vis5-hz-flash'); setTimeout(()=> tile.classList.remove('vis5-hz-flash'), 520); }catch(e){} return; }
  const mode = kind === 'trap' && Math.random() < 0.5 ? 'hook' : 'launch'; try{ tile.dataset.ui9Hit = mode; }catch(e){}
  gsap.killTweensOf(tile, 'y,rotation,scale');
  const tl = gsap.timeline({onComplete:()=> gsap.set(tile, {clearProps:'transform'})});
  if(mode === 'hook') tl.to(tile, {y:8, duration:.1, ease:'power3.in'}).to(tile, {y:0, duration:.35, ease:'back.out(2.2)'});
  else { const tilt = (Math.random() < .5 ? -1 : 1) * 6; tl.to(tile, {y:-20, rotation:tilt, duration:.16, ease:'power2.out'}).to(tile, {y:0, rotation:0, duration:.29, ease:'back.out(1.7)'}); }
  if(!fxAtLeast('med')) return;
  try{ const q = el.getBoundingClientRect(); if(!q.width) return; const stars = [0, 1, 2].map(i=>{ const s = document.createElement('i'); s.className = 'vis5-dizzy' + (kind === 'trap' ? '' : ' is-fire'); s.setAttribute('aria-hidden', 'true'); s.textContent = kind === 'trap' ? '💫' : '🔥'; document.body.appendChild(s); return s; });
    const cx = q.left + q.width / 2, cy = q.top + q.height * 0.12, o = {a: 0, k: 0};
    gsap.to(o, {a: Math.PI * 4, k: 1, duration: 1.0, ease:'none', onUpdate:()=>{ stars.forEach((s, i)=>{ const th = o.a + i * 2.094; s.style.left = (cx + Math.cos(th) * q.width * 0.36) + 'px'; s.style.top = (cy + Math.sin(th) * q.height * 0.07) + 'px'; s.style.opacity = String(o.k < .15 ? o.k / .15 : o.k > .75 ? (1 - o.k) / .25 : 1); s.style.zIndex = Math.sin(th) > 0 ? '1105' : '1100'; }); },
      onComplete:()=> stars.forEach(s=> s.remove())});
  }catch(e){}
}
function eqSlotMarks(pid, sl, c){
  const m = matchState; if(!m || !m.engine || !m.engine.floorAt) return '';
  const defs = getCardDefs(), pl = m.players[pid]; let out = '';
  const f = m.engine.floorAt(pid, sl);
  if(f && !(f.once && (f.kind === 'trap' || f.kind === 'scorch')) && !(f.hidden && tiles1Hidden(f.by))) out += zoneGroundHTML(f.kind) + zoneTileHTML(f) + cd1TileHTML(f.kind);
  const lone = m.engine.loneEquipAt ? m.engine.loneEquipAt(pl, sl) : null;
  if(lone){ const d = defs[lone.defId] || {}, mx = eq2DurMax(lone.defId), du = lone.dur != null ? lone.dur : mx; out += `<span class="eq-lone" title="${escapeAttr(TX('ui.eq-lone-tip', {name: d.name || lone.defId}) + ' ' + TX('ui.eq2-dur', {n: du, max: mx}))}">${d.icon || '⚒️'}${eq2PipsHTML(du, mx)}</span>`; }
  if(c) out += eq2MarksHTML(pid, c);
  out += `<span class="eq-hz-drop" data-hzcell="${pid}:${sl}" aria-hidden="true"></span>`;
  return out;
}
function eqSyncHolding(){ if(eqHoldQueued) return; eqHoldQueued = true; requestAnimationFrame(()=>{ eqHoldQueued = false; document.body.classList.toggle('eq-hz-holding', eqHeldHazardUid() != null); }); }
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
function vis3RampartStep(ev, hitAt, dies){
  const u = boardCardEl(ev.uid), c = hqTileEl(ev.side); if(!u || !c || !hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
  const ur = u.getBoundingClientRect(), cr = c.getBoundingClientRect(), sc = en2Local(u);
  let dx = (cr.left + cr.width/2) - (ur.left + ur.width/2), dy = (cr.top + cr.height/2) - (ur.top + ur.height/2); const L = Math.hypot(dx, dy) || 1;
  const k = Math.min(Math.max(24, ur.width * .45), L / 2.5) / L;
  dx *= k; dy *= k;
  const pos0 = getComputedStyle(u).position, moveMs = Math.min(240, Math.max(140, hitAt * .45));
  setTimeout(()=>{ u.classList.add('vis3-blocking'); u.style.zIndex = '30'; if(pos0 === 'static') u.style.position = 'relative';
    gsap.to(u, {left: (dx/sc) + 'px', top: (dy/sc) + 'px', duration: moveMs/1000, ease:'power2.out'}); }, Math.max(0, hitAt - moveMs));
  setTimeout(()=> vis3BlockPulse(u), hitAt);
  if(!dies) setTimeout(()=>{ gsap.to(u, {left:'0px', top:'0px', duration:.34, ease:'sine.inOut', onComplete:()=>{ u.style.left = ''; u.style.top = ''; if(pos0 === 'static') u.style.position = ''; u.style.zIndex = ''; u.classList.remove('vis3-blocking'); }}); }, hitAt + 540);
}
function fx1206Install(S){ if(S && S.prim && !S.__fx1206){ S.__fx1206 = true; Object.keys(FX1206_CUES).forEach(k=>{ if(typeof S[k] !== 'function') S[k] = (...a)=>{ try{ FX1206_CUES[k](S.prim, ...a); }catch(e){} }; }); } return S; }
function wireMatchLogPanel(root){
  const box = (root || document).querySelector('#matchLogPanel'); if(!box) return;
  box.querySelectorAll('[data-ml-tab]').forEach(b=> b.addEventListener('click', ()=>{
    matchLogTab = b.dataset.mlTab;
    box.querySelectorAll('[data-ml-tab]').forEach(t=>{ const on = t.dataset.mlTab === matchLogTab; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', String(on)); });
    box.querySelectorAll('[data-ml-list]').forEach(l=>{ l.hidden = l.dataset.mlList !== matchLogTab; });
  }));
  box.querySelectorAll('[data-ro-view]').forEach(b=> b.addEventListener('click', ()=> openRecentOpponentDeck(+b.dataset.roView)));
}
function forgeReady(id){ const L = getCardLevel(id); if(PROMOTION_PAGE_LIVE && promotionTargets(id).length && L >= Math.max(1, Number((getCardDefs()[id]||{}).promoteAt)||3) && myCurrencies.gold >= PROMOTE_COST.gold && myCurrencies.dust >= PROMOTE_COST.dust) return true; if(L < 10 && L >= playerLevelCap(id)) return false;   return L < 10 ? canAffordLevelUp(L, id) : (limitBreakState(id).ok || (nextPrestigeTier(id) ? canAffordPrestige(id) : false)); }
function matIconHTML(key, o){
  o = o || {}; const m = matInfo(key); if(!m) return ''; const tap = o.tap !== false, n = o.n == null ? '' : String(o.n);
  if(!matWired && typeof document !== 'undefined' && document.addEventListener){ matWired = true; document.addEventListener('click', matTap, true); document.addEventListener('keydown', matKey, true); }
  return `<span class="mat-ico mat-${o.size || 'md'} mat-fam-${m.fam}${m.greater ? ' mat-greater' : ''}${n === '0' ? ' mat-none' : ''}${tap ? ' mat-tap' : ''}" data-mat="${escapeAttr(key)}"${tap ? ' tabindex="0" role="button"' : ' role="img"'} aria-label="${escapeAttr(m.name + (n ? ': ' + n : ''))}" title="${escapeAttr(m.name)}"><span class="mat-rim" aria-hidden="true"><span class="mat-face">${m.face}</span></span>${n ? `<b class="mat-n" aria-hidden="true">${escapeHtml(n)}</b>` : ''}</span>`;
}
function res3ForgeLockedTabHTML(k){ const m = FORGE_MODES[k] || {}; return `<button type="button" role="tab" class="chip forge-mode res3-forge-locked" aria-disabled="true" aria-selected="false" aria-label="${escapeAttr(TX('ui.res3-forge-locked'))}" title="${escapeAttr(TX('ui.res3-forge-locked'))}">${m.icon || ''} <b aria-hidden="true">?</b> <span aria-hidden="true">🔒</span></button>`; }
function syncCommunityTabs(tab){
  if(tab !== 'friends') try{ npcSuggestRevealed = false; }catch(e){}
  let bar = document.getElementById('communityTabs');
  const on = COMMUNITY_TABS.some(([t])=> t === tab), open = COMMUNITY_TABS.filter(([t])=> tabOpen(t));
  if(true || !on || open.length < 2){ if(bar) bar.hidden = true; return; }
  const view = document.getElementById('view-' + tab); if(!view) return;
  if(!bar){ bar = document.createElement('div'); bar.id = 'communityTabs'; bar.className = 'community-tabs'; }
  if(bar.nextElementSibling !== view) view.parentNode.insertBefore(bar, view);
  bar.innerHTML = `<h2 class="community-title"><span aria-hidden="true">👥</span> Community</h2><div class="community-seg" role="tablist" aria-label="Community">${open.map(([t, ic, l])=> `<button type="button" class="cm-tab ${t===tab?'is-on':''}" role="tab" aria-selected="${t===tab}" data-commtab="${t}"><span aria-hidden="true">${ic}</span> ${l}</button>`).join('')}</div>`;
  bar.hidden = false;
  bar.querySelectorAll('[data-commtab]').forEach(b=> b.onclick = ()=> switchTab(b.dataset.commtab));
}
function homeNextFight(){
  try{
    const p = loadConquestProgress();
    if(loadTutorialDone() && !loadTutorial2Done() && !p.completed.some(id=> !/^mtut:/.test(id))){ const t = findConquestNode('mtut', 'tutorial2'); if(t) return {map: CONQUEST_MAPS.find(m=> m.id === 'mtut'), node: t.node, stops: [t.node], done: 0}; }
    for(const map of mainConquestMaps()){ if(!isMapUnlocked(map, p)) continue;
      const vis = map.nodes.map((n, k)=> ({n, k})).filter(x=> x.n.kind !== 'tutorial' && isNodeVisible(map, x.n, x.k, p));
      const at = vis.findIndex(x=> !p.completed.includes(conquestNodeId(map.id, x.n.key)));
      if(at >= 0){ const all = map.nodes.filter(n=> n.kind !== 'tutorial'), from = all.indexOf(vis[at].n);
        return {map, node: vis[at].n, stops: all.slice(from, from + 4).map(n=> vis.some(x=> x.n === n) ? n : {hidden: true}), done: at}; } }
  }catch(e){}
  return null;
}
function villageGo(k, el){
  if(matchState && !matchState.over) return; const S = villageState(); try{ SoundKit.woodKnock(); }catch(e){}
  if(S.at[k] !== 1){ (S.lit[k] || VL[k].go)(); return; }
  if(S.won.includes(k)){ if(!el && featureUnlocked(VL[k].spot)) VL[k].go(); else villageSheet('open:' + k); }
  else if(el){ villageGo.said = [k, Date.now() + 2500]; const quiet = ()=> document.querySelectorAll('.vl-sg.is-shown').forEach(x=> x.classList.remove('is-shown')); quiet(); el.classList.add('is-shown'); clearTimeout(villageGo.t); villageGo.t = setTimeout(quiet, 2500); denyShake(el); }
  else showToast(TX('toast.that-opens-up-later-keep-pushing'));
}
function villageLevel(){
  const av = document.getElementById('nav3Avatar'); if(!av || !villageOn()) return; const L = playerLevelInfo(), was = villageLevel.was; villageLevel.was = L;
  if(!av.querySelector('.vl-ring')) av.insertAdjacentHTML('beforeend', '<svg class="vl-ring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20"/><circle cx="22" cy="22" r="20" pathLength="100"/></svg><b class="vl-lvl" aria-hidden="true"></b>');
  const ring = av.querySelector('.vl-ring').lastChild, tag = av.querySelector('.vl-lvl'), at = x=> Math.max(0, Math.min(100, Math.round(100 * x.into / x.need))), dash = p=> p + ' 100', put = ()=>{ ring.style.strokeDasharray = dash(at(L)); tag.textContent = L.level; };
  av.title = `${TX('ui.home-profile')} · ${_t('Level {n}', {n: L.level})} · ${L.into}/${L.need} XP`; if(!av.querySelector('.vl-lan')) av.setAttribute('aria-label', av.title);
  if(!was || !(L.level > was.level || (L.level === was.level && L.into > was.into)) || reducedMotion() || !fxAtLeast('low') || !ring.animate){ put(); return; }
  const run = (a, b, then)=>{ ring.style.strokeDasharray = dash(b); const an = ring.animate([{strokeDasharray: dash(a)}, {strokeDasharray: dash(b)}], {duration: 650, delay: 250, fill: 'backwards', easing: 'ease-out'}); if(then) an.onfinish = then; };
  if(L.level > was.level){ tag.textContent = was.level; run(at(was), 100, ()=>{ if(villageLevel.was !== L) return; put(); run(0, at(L)); tag.animate([{transform: 'translateX(-50%) scale(1.5)'}, {transform: 'translateX(-50%)'}], {duration: 300}); }); } else{ tag.textContent = L.level; run(at(was), at(L)); }
}
function homeVillageHTML(rejoin){
  const nf = homeNextFight(), n = nf && nf.node, hour = villageNight() ? 'night' : currentTimeOfDay(); let face = '⚔️', cost = 0, can = true, act;
  if(nf){ cost = n.virtual || n.pro || n.kind === 'tutorial' ? 0 : fightEnergyCost(nf.map, n); can = currentEnergy() >= cost; face = n.icon || face;
    try{ const id = conquestDeckFree(nf.map, n) || n.pro || n.leaders || n.leaderId || LEADER_KINDS.includes(baseKind(n.kind || 'skirmish')) ? skirmishLeadersOf(n, nf.map.id)[0] || nodeShowcaseId(n) : null, d = id && getCardDefs()[id]; if(d && d.art) face = cardIcoHTML(d); }catch(e){} }
  if(rejoin) act = `<button type="button" class="vl-go" id="homeRejoinBtn">${escapeHtml(_t('Continue'))} ▶️</button>`;
  else if(nf) act = `<button type="button" class="vl-go" id="homeFightBtn" data-energy-cost="${cost}"${can ? '' : ' aria-disabled="true"'} aria-label="${escapeAttr(_t('Fight') + ' · ' + cost + '⚡')}">${escapeHtml(_t('Fight'))} ⚔️</button>`;
  else act = `<button type="button" class="vl-go" data-hometab="play">${escapeHtml(_t('Play'))} ⚔️</button>`;
  const small = rejoin ? '' : nf && n.kind === 'tutorial' ? _t(nf.map.name) : nf ? TX('ui.vl-at', {n: mapNumberOf(nf.map.id), i: nf.done + 1, m: nf.map.nodes.filter(x=> x.kind !== 'tutorial').length}) : '', name = rejoin || (nf ? n.name : 'Road');
  return `<div class="vl vl-${hour}"><div class="vl-view"><div class="vl-world"></div></div><button type="button" class="vl-plate" id="vlAge" aria-haspopup="dialog">${escapeHtml(TX('ui.vl-age-' + villageState().stage))}</button>
    <section class="vl-dock" aria-label="${escapeAttr(TX('ui.uiux1c-next'))}"><span class="vl-foe" aria-hidden="true">${face}</span><p>${small ? `<small>${escapeHtml(small)}</small>` : ''}<b>${escapeHtml(name || '')}</b></p>${act}</section></div>`;
}
function loadItems(){
  let o = null; try{ o = JSON.parse(localStorage.getItem(ITEMS_KEY)||'null'); }catch(e){}
  if(!o || typeof o !== 'object') o = {counts:{}, day:null};
  o.counts = o.counts || {};
  if(featureUnlockedSafe('fieldkit') && o.day == null){ Object.entries(ITEM_REFILL).forEach(([id, n])=>{ o.counts[id] = Math.min(ITEM_CAP, (o.counts[id]||0) + 2*n); }); o.day = 'starter'; saveItems(o); }
  return o;
}
function raidTicketItems(){ try{ return Math.max(0, Math.floor(Number(localStorage.getItem(RAID_TICKET_ITEM_KEY)) || 0)); }catch(e){ return 0; } }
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
function renderWildpaths(){
  const root = document.getElementById('view-paths'); if(!root) return;
  const all = WILDPATH_TREES.flatMap(t=> t.nodes.map(n=> Object.assign({tree:t}, n)));
  const sel = all.find(n=> n.id === wildpathSel);
  root.innerHTML = `<div class="wp-page">
    <header class="wp-head">${wildpathsLogoSVG(64)}<div><h2>Wildpaths</h2><p>Passive skills for Conquest</p>${(()=>{ const wp = wildpathPoints(); return `<p class="wp-points" data-wptip="earn" tabindex="0" title="${escapeAttr(WILDPATH_EARN_TIP)}"><b>🐾 ${wp.total} Path point${wp.total===1?'':'s'}</b> · ${wp.fromMaps} from maps, ${wp.fromS} from boss S ranks</p>`; })()}</div>
      <span class="wp-points" data-wptip="earn" tabindex="0" title="${escapeAttr('Path points to spend. ' + WILDPATH_EARN_TIP)}">✦ ${wildpathAvailable()} Path point${wildpathAvailable()===1?'':'s'}</span></header>
    ${''  }
    <div class="wp-trees">${WILDPATH_TREES.map(t=> `<section class="wp-tree" aria-label="${escapeAttr(t.name)}"><h3><span>${t.icon}</span> ${escapeHtml(t.name)}</h3><p>${escapeHtml(t.blurb)}</p>${wildpathTreeSVG(t)}</section>`).join('')}</div>
    <div class="wp-detail" aria-live="polite">${sel ? `<b>${sel.icon} ${escapeHtml(sel.name)}</b>${sel.capstone ? ' <small>capstone</small>' : ''}${sel.ranks ? ` <small>${sel.ranks} ranks</small>` : ''}<span>${escapeHtml(sel.desc)}</span>${WILDPATH_LIVE.has(sel.id) ? '' : '<small class="wp-req">Preview: not in fights yet.</small>'}${sel.card && getCardDefs()[sel.card] ? `<div class="c18-sp-card" data-c18-card="${escapeAttr(sel.card)}">${cardTileHTML(getCardDefs()[sel.card], {editable:false, inPlay:true})}<small>${escapeHtml(TX('ui.c18-sp-only'))}</small></div>` : ''  }${(sel.req||[]).length ? `<small class="wp-req">Comes after: ${sel.req.map(r=> escapeHtml((all.find(n=> n.id===r)||{}).name || r)).join(' or ')}</small>` : `<small class="wp-req">Starting mark.</small>`}${(()=>{ const st = wildpathCanLearn(sel), c = wildpathCost(sel); return `<div class="wp-learn"><b>✦ ${c} a rank</b>${st === 'max' ? '<small>Learned.</small>' : `<button type="button" class="btn small primary" id="wpLearn" ${st === 'ok' ? '' : 'disabled'}>Learn</button><small>${st === 'locked' ? 'Learn the one before.' : st === 'points' ? `You have ✦ ${wildpathAvailable()}.` : ''}</small>`}</div>`; })()}` : '<span>Pick a mark to read it.</span>'}</div>
  </div>`;
  { const sb = null; if(sb) sb.onclick = ()=>{ const r = buyEnergyUpgrade(); if(r === 'ok'){ showToast(TX('toast.max-energy-is-now', {energyMax: energyMax()}), 'ok'); try{ SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e){} try{ refreshEnergyHud(); }catch(e){} renderWildpaths(); } else if(r === 'cost') showToast(TX('toast.not-enough-maple-leaves-yet'), 'warn'); }; }
  { const lb = root.querySelector('#wpLearn'); if(lb) lb.onclick = ()=>{ const cardMark = !!(WILDPATH_TREES.flatMap(t=> t.nodes).find(x=> x.id === wildpathSel) || {}).card; if(wildpathLearn(wildpathSel)){ if(!cardMark)   showToast(WILDPATH_LIVE.has(wildpathSel) ? TX('toast.learned-works-from-your-next-fight') : TX('toast.learned-still-a-preview-not-in'), 'ok'); renderWildpaths(); } }; }
  root.querySelectorAll('[data-wp]').forEach(g=>{ const pick = ()=>{ wildpathSel = g.dataset.wp; renderWildpaths(); const ng = root.querySelector(`[data-wp="${wildpathSel}"]`); if(ng) ng.focus({preventScroll:true}); };
    g.addEventListener('click', pick); g.addEventListener('keydown', e=>{ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); pick(); } }); });
  if(!renderWildpaths.drawn){ renderWildpaths.drawn = true; root.classList.add('wp-draw'); setTimeout(()=> root.classList.remove('wp-draw'), 2600); }
  let tip = document.getElementById('wpTip'); if(!tip){ tip = document.createElement('div'); tip.id = 'wpTip'; tip.className = 'wp-tip'; tip.setAttribute('role', 'tooltip'); tip.hidden = true; document.body.appendChild(tip); }
  const showTip = (el, html)=>{ tip.innerHTML = html; tip.hidden = false; const r = el.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight;
    const left = Math.max(8, Math.min(innerWidth - tw - 8, r.left + r.width/2 - tw/2)), above = r.top - th - 10;
    tip.style.left = left + 'px'; tip.style.top = (above >= 8 ? above : Math.min(innerHeight - th - 8, r.bottom + 10)) + 'px'; };
  const hideTip = ()=>{ tip.hidden = true; };
  root.querySelectorAll('[data-wp]').forEach(g=>{ const n = all.find(x=> x.id === g.dataset.wp); if(!n) return; g.removeAttribute('title');
    g.addEventListener('pointerenter', e=>{ if(e.pointerType !== 'touch') showTip(g, wildpathTipHTML(n, all)); });
    g.addEventListener('pointerleave', hideTip); g.addEventListener('focus', ()=> showTip(g, wildpathTipHTML(n, all))); g.addEventListener('blur', hideTip); });
  root.querySelectorAll('[data-wptip="earn"]').forEach(el=>{ el.removeAttribute('title'); const html = `<b>🐾 Path points</b><span>${escapeHtml(WILDPATH_EARN_TIP)}</span><small>Only maps from Map ${WILDPATH_FROM_MAP} on count.</small>`;
    el.addEventListener('pointerenter', ()=> showTip(el, html)); el.addEventListener('pointerleave', hideTip); el.addEventListener('focus', ()=> showTip(el, html)); el.addEventListener('blur', hideTip);
    el.addEventListener('click', ()=> showTip(el, html)); });
  if(renderWildpaths.tapTip && wildpathSel){ const g = root.querySelector(`[data-wp="${wildpathSel}"]`), n = all.find(x=> x.id === wildpathSel); if(g && n){ showTip(g, wildpathTipHTML(n, all)); clearTimeout(renderWildpaths.tapTimer); renderWildpaths.tapTimer = setTimeout(hideTip, 2600); } }
  renderWildpaths.tapTip = false;
  root.querySelectorAll('[data-wp]').forEach(g=> g.addEventListener('pointerdown', e=>{ if(e.pointerType === 'touch') renderWildpaths.tapTip = true; }));
  if(!renderWildpaths.tipWired){ renderWildpaths.tipWired = true; addEventListener('scroll', ()=>{ const t = document.getElementById('wpTip'); if(t) t.hidden = true; }, {passive:true, capture:true}); }
}
function grantBeer(n){ const have = myCurrencies.beer||0, add = Math.max(0, Math.min(n, BEER_CAP - have)); if(add > 0){ myCurrencies.beer = have + add; saveCurrencies(); } return add; }
function deckDraftActive(){ return deckDraftOn; }
function markDeckDirty(){ if(!deckDirty){ deckDirty = true; } refreshDeckSaveBar(); }
function renderDeckSectionInner(){
  const root = document.getElementById('view-deck'); pageBackOverride = null;
  setTimeout(()=> addTentPoles(root), 0);
  if(!deckEditingId && !deckShowList && deckSubTab==='list' && myDecks.some(d=> d.id===activeDeckId)) deckEditingId = activeDeckId;
  if(deckEditingId){
    if(activeDeckId!==deckEditingId){ endDeckDraft(); switchActiveDeck(deckEditingId); }
    deckDraftOn = true;
    document.getElementById('deckSaveBar')?.remove();
    root.innerHTML = `<div class="play-subtabs-row deck-switch-row">
        <div class="deck-switcher" role="tablist" aria-label="Your decks">
          ${myDecks.map(d=> `<button type="button" class="deck-chip ${d.id===deckEditingId?'on':''}" data-switchdeck="${d.id}" role="tab" aria-selected="${d.id===deckEditingId}"${d.id===deckEditingId?' title="Click to rename"':''}>${d.id===mainDeckId?'<span class="dc-star" title="Main deck: the one you play with">★</span>':''}${escapeHtml(d.name)}${deckIsLegal(d)?'':'<span class="dc-warn" title="Not ready to play: needs exactly '+DECK_SIZE+' cards">!</span>'}</button>`).join('')}
          <button type="button" class="deck-chip deck-chip-new" id="deckNewChip" title="New deck" aria-label="New deck">➕</button>
        </div>
        <div class="play-subtabs-actions">
          ${deckEditingId===mainDeckId ? `<span class="deck-main-tag ne-main-tag" title="${escapeAttr(TX('ui.ui4-main-deck-sub'))}"><b>★ ${escapeHtml(TX('ui.ui4-main-deck'))}</b><small>${escapeHtml(TX('ui.ui4-main-deck-sub'))}</small></span>`   : '<button type="button" class="btn small" id="deckMakeMainBtn" title="Play with this deck">★ Make main deck</button>'}
          <button type="button" class="btn small ghost" id="deckListBtn" title="${escapeAttr(TX('ui.deck2-my-decks'))}" aria-label="${escapeAttr(TX('ui.deck2-my-decks'))}">☰</button>
          ${(()=>{ const only = myDecks.length <= 1, tip = TX(only ? 'ui.ui51-deck-delete-only' : 'ui.ui51-deck-delete-tip'); return `<button type="button" class="btn small ghost dm-delete" id="deckDeleteBtn" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}"${only ? ' aria-disabled="true"' : ''}>🗑</button>`; })()  }
        </div>
      </div>
      <div id="deckBuilderBody"></div>`;
    root.querySelectorAll('[data-switchdeck]').forEach(b=> b.addEventListener('click', ()=>{ if(b.dataset.switchdeck === deckEditingId){ startDeckRename(b, b.dataset.switchdeck); return; } deckLeaveGuard(()=>{ endDeckDraft(); deckEditingId = b.dataset.switchdeck; renderDeckSection(); }); }));
    document.getElementById('deckNewChip').addEventListener('click', e=>{ if(deckSlotDenied(e.currentTarget)) return;   deckLeaveGuard(()=>{ endDeckDraft(); const d = createNewDeck(); deckEditingId = d.id; renderDeckSection(); }); });
    const mm = document.getElementById('deckMakeMainBtn');
    if(mm) mm.addEventListener('click', ()=>{ if(deckDirty) commitDeckDraft(); setMainDeck(deckEditingId); SoundKit.codeImport && SoundKit.codeImport(); renderDeckSection(); });
    armDeckDelete(document.getElementById('deckDeleteBtn'), deckEditingId, ()=>{ deckEditingId = null; deckShowList = true; renderDeckSection(); }, ()=>{ discardDeckDraft(); endDeckDraft(); });
    pageBackOverride = ()=> deckLeaveGuard(()=>{ endDeckDraft(); deckEditingId = null; deckShowList = true; deckHeroView = false; renderDeckSection(); });
    document.getElementById('deckListBtn').addEventListener('click', pageBackOverride);
    renderPlayerSubTab(document.getElementById('deckBuilderBody'));
    { const sv = document.getElementById('deckSaveBtn'), dc = document.getElementById('deckDiscardBtn');
      if(sv) sv.addEventListener('click', ()=>{ commitDeckDraft(); showToast(TX('toast.deck-saved'), 'ok'); renderDeckSection(); });
      if(dc) dc.addEventListener('click', ()=>{ discardDeckDraft(); renderDeckSection(); }); }
    return;
  }
  endDeckDraft();
  root.innerHTML = '<div id="deckSubBody"></div>';
  const body = document.getElementById('deckSubBody');
  if(deckSubTab==='sim' && !adminEntryVisible()) deckSubTab = 'list';
  if(deckSubTab==='sim'){ body.innerHTML = '<div id="view-sim"></div>'; renderSim(); return; }
  renderDeckListTab(body);
}
function bwAsk(text, okLabel){ const t = String(text), i = t.search(/[?.!]\s/); return bwConfirm({title: i < 0 ? t : t.slice(0, i + 1), body: i < 0 ? '' : t.slice(i + 2), okLabel, centre: true}); }
function bwSheetClose(){ if(bwSheetCur) bwSheetCur(); }
function getShopPacks(){
  const withNew = list=> list.concat(SHOP_PACKS_DEFAULT.filter(d=> !list.some(p=> p && p.id === d.id))).map(normalizePack);
  if(cloudShopPacks) return withNew(cloudShopPacks);
  try{
    const raw = localStorage.getItem(SHOP_PACKS_OVERRIDE_KEY);
    if(raw){
      const parsed = JSON.parse(raw);
      if(Array.isArray(parsed) && parsed.length) return withNew(parsed);
    }
  }catch(e){   }
  return SHOP_PACKS_DEFAULT.map(normalizePack);
}
function backBtnHTML(id, label){ return `<button type="button" class="pb-back" id="${id}" title="${escapeAttr(label)}" aria-label="${escapeAttr(label)}">${PB_BACK_SVG}</button>`; }
function nav3Layout(){ try{ const v = localStorage.getItem(NAV3_KEY); return v === 'B' || v === 'C' ? v : 'A'; }catch(e){ return 'A'; } }
function handBox(){
  const strip = document.getElementById('handStrip'), bf = document.getElementById('battlefieldEl'); if(!strip || !bf || !document.body.classList.contains('bw-in-match')) return null;
  const at = el=>{ let x = 0, y = 0; for(let e = el; e; e = e.offsetParent){ x += e.offsetLeft; y += e.offsetTop; } return {l: x - scrollX, t: y - scrollY, r: x - scrollX + el.offsetWidth, b: y - scrollY + el.offsetHeight}; };
  const fanDeg = parseFloat(getComputedStyle(strip).getPropertyValue('--fan-deg')) || 4;
  const s = at(strip), sc = getComputedStyle(strip), pad = parseFloat(sc.paddingLeft) + parseFloat(sc.paddingRight), cs = [...strip.querySelectorAll(':scope > .card-tile')].map(c=>{ const q = at(c), lean = Math.sin((parseFloat(c.style.getPropertyValue('--fan')) || 0) * fanDeg * Math.PI / 180) * (q.b - q.t) / 2, x = -strip.scrollLeft; return {l: Math.max(s.l, q.l + x) + lean, r: Math.min(s.r, q.r + x) + lean, t: q.t, b: q.b}; });
  const own = [...strip.querySelectorAll(':scope > .card-tile')], cardsW = own.length ? own[own.length - 1].offsetLeft + own[own.length - 1].offsetWidth - own[0].offsetLeft : 0;
  const lw = document.getElementById('leaderWidgetWrap'), L = lw && lw.offsetWidth ? at(lw) : null, lead = L && L.t < s.b && L.b > s.t ? L : null, all = cs.concat(lead || []); if(!all.length) return null;
  const B = at(bf); return {l: Math.min(...all.map(q=> q.l)), r: Math.max(...all.map(q=> q.r)), t: Math.min(...all.map(q=> q.t)), h: Math.max(...all.map(q=> q.b - q.t)), lead, pad  , strip: s, bfC: (B.l + B.r) / 2, bfB: B.b, n: cs.length, cardsW};
} function handVarSet(k, v){ if(handVars[k] === v) return false; handVars[k] = v; document.querySelectorAll('.bottom-play-row').forEach(r=> r.style.setProperty(k, v)); return true; }
function handCentre(again){
  const root = document.documentElement, g = handBox(); handBoxC = null; if(!g) return;
  const same = el=>{ if(!el || !el.getClientRects().length) return null; const q = el.getBoundingClientRect(); return q.top < g.strip.b && q.bottom > g.strip.t ? q : null; };
  const pass = same(document.getElementById('n3fPass')), limit = pass && pass.left > g.bfC ? pass.left - 6 : root.clientWidth - 4;
  let left = 4; document.querySelectorAll('.bottom-play-row > :is(.match-castle-tile, #deckWidgetBottom, .graveyard-pile)').forEach(el=>{ const q = same(el); if(q && q.right < g.bfC) left = Math.max(left, q.right + 6); });
  const own = document.querySelectorAll('#handStrip > .card-tile'), need = own.length ? own.length * (own[0].offsetWidth + 6) + (g.r - g.l - g.cardsW) : 0,
    room = Math.max(2 * Math.min(g.bfC - left, limit - g.bfC), Math.min(limit - left, need)) - (g.r - g.l - g.cardsW) - 2, rv = Math.floor(Math.max(120, innerWidth < 900 ? Math.min(room, g.strip.r - g.strip.l - g.pad) : room)) + 'px';
  if(handVarSet('--hand-room', rv) && !again) return handCentre(true);
  const dx = Math.round(Math.max(left - g.l, Math.min(limit - g.r, g.bfC - (g.l + g.r) / 2))) + 'px';
  handVarSet('--hand-dx', dx);
}
function nav2Sync(){ requestAnimationFrame(()=>{ document.querySelectorAll(NAV2_SUBNAVS).forEach(syncSubtabsFade);
  const t = document.getElementById('pbTitle'), v = document.getElementById('view-' + currentTab); nav3Sync(); if(!t) return;
  t.textContent = nav4Title(currentTab); }); }
function renderShop(){
  try{ (window.requestIdleCallback || setTimeout)(()=>{ ensureGroup('pack').catch(()=>{}); }); }catch(e){}
  const root = document.getElementById('view-shop'); if(currentTab === 'shop') try{ refreshPageBar('shop'); }catch(e){}
  try{ ensureMarketStreet(); }catch(e){}
  const signedInShop = packsOpen();
  const prem = shopMode === 'premium';
  const merchants = merchantsUnlocked();
  root.innerHTML = `${cartDoodadsHTML()}<div class="panel"><h2 class="sr-only">${merchants.length >= 2 ? '🏮' : '🛒'} ${shopsTitle()}</h2>${nav1ShopTabsHTML()  }
      <details class="uxd-info"><summary aria-label="${escapeAttr(TX('ui.uxd-more'))}"><span>${escapeHtml(TX('ui.uxd-shop-short'))}</span><i aria-hidden="true">ⓘ</i></summary><p class="panel-sub">${merchants.length >= 2 ? `${merchants.map(sp=> sp.icon + ' ' + escapeHtml(sp.name)).join(' and ')} share a counter. ` : ''}${escapeHtml(TX('ui.rw5-shop-sub'))}</p></details><!-- 2026-12-07 (UXD): one short line, the long explainer behind an info toggle --> <!-- 2026-10-23 (package RW5): each pack its own pool; was "Packs of cards from Pack 1 (N cards)" -->
      ${signedInShop ? '' : `<div class="shop-guest-cta"><span>🔒 ${Number(myCurrencies && myCurrencies.gold) > 0 ? escapeHtml(TX('ui.econ4-guest-leaves', {n: Math.floor(Number(myCurrencies.gold)).toLocaleString()})) : "Sign in to open packs — it's free."}</span><button type="button" class="btn" id="shopSignInBtn">Sign in</button></div>`}
      <div class="forge-currency-row" id="shopCurrencyRow">${shopCurrencyRowInnerHTML()}</div>${typeof ui29ShopBarHTML === 'function' ? ui29ShopBarHTML() : ''  }
    </div>
    <div class="shop-pack-grid" id="shopPackGrid"></div>
    ${prem ? '' : wanderingMerchantShopHTML()  }
    ${prem ? '' : clanShopHTML()  }
    <div class="panel shop-reveal-panel" id="shopRevealPanel" hidden>
      <div class="forge-preview-wrap" id="shopRevealMount"></div>
      <p id="shopRevealText"></p>
    </div>
    <!-- Flea Market: originally shipped 2026-09-25 as a deliberately disabled "Coming Soon"
         stub button (per that day's request). Reverted 2026-09-29 — the live game should never
         tell a player a feature isn't live yet, so a real-but-inert stub is no longer the right
         call. Trading still isn't implemented, so the panel is hidden entirely until it is,
         rather than shown as a greyed-out promise. See receiveLockedCard()'s own comment for the
         "arrives locked" data model this would eventually feed into. -->
    `;
  root.classList.toggle('is-premium-shop', prem); wireClanShop(root);
  root.querySelectorAll('[data-nav1shop]').forEach(b=> b.onclick = ()=>{ if(shopMode === b.dataset.nav1shop) return; try{ SoundKit.woodKnock && SoundKit.woodKnock(); }catch(e){} placeSwap('shop', shopMode === 'premium' ? 'premium' : 'shop', ()=>{ shopMode = b.dataset.nav1shop; shopSelected = null; renderShop(); }, {repeat: true}); });
  if(prem){
    const g = document.getElementById('shopPackGrid'), has = shelfRows().length > 0;
    if(!has) g.innerHTML = `<div class="panel"><p class="panel-sub">${escapeHtml(TX('ui.shop1-premium-empty'))}</p></div>`; else renderShopShelves(g, packsOpen());
    const sib2 = document.getElementById('shopSignInBtn'); if(sib2) sib2.onclick = ()=> requireSignIn('to open packs', ()=> renderShop());
    return;
  }
  const grid = document.getElementById('shopPackGrid');
  const signedIn = packsOpen();
  const pool = packCardPool();
  if(!pool.length){ grid.innerHTML = `<div class="panel"><p class="panel-sub">New packs are coming soon.</p></div>`; wireWanderingMerchantShop(root); return; }
  renderShopShelves(grid, signedIn);
  try{ if(typeof ui29WireShop === 'function') ui29WireShop(root); }catch(e){}
  const sib = document.getElementById('shopSignInBtn'); if(sib) sib.onclick = ()=> requireSignIn('to open packs', ()=> renderShop());
  wireWanderingMerchantShop(root);
}
function saveNestState(n){ try{ localStorage.setItem(NEST_KEY, JSON.stringify(n)); }catch(e){} }
function grantEggCardFor(kind){ const id = 'egg-' + (EGG_KINDS[kind] ? kind : 'woodland'); try{ if(!getCardDefs()[id] || myUnlockedCardIds.has(id)) return false; unlockCardForPlayer(id, 'nest'); try{ showToast(TX('toast.new-card-it-cracks-open-on', {v1: getCardDefs()[id].name, v2: eggKindLabel(getCardDefs()[id])}), 'ok'); }catch(e){} return true; }catch(e){ return false; } }
function packPoolOf(d){ const src = cardSourceOf(d); if(src.kind==='pack' && !isBasicPackSource(src)) return parseInt(src.tier, 10) || 1; return basicPackTierOf(d); }
function packLevelUpsHTML(){ return ensureGroup("pack").then(()=> packLevelUpsHTML.apply(this, arguments)); }
function loadFactionPacks(){ const out = {}; try{ const o = JSON.parse(localStorage.getItem(FACTION_PACKS_KEY) || '{}'); Object.keys(FACTION_PACKS).forEach(k=> out[k] = Math.max(0, (o[k]|0))); }catch(e){ Object.keys(FACTION_PACKS).forEach(k=> out[k] = 0); } return out; }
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
function myFactionPackId(){ const f = (typeof loadFactionChoice === 'function') ? loadFactionChoice() : 'otters'; if(f === 'hummingbirds') return 'hummingbird'; if(f === 'both') return (Math.random() < 0.5 ? 'otter' : 'hummingbird'); return 'otter'; }
function grantTrackCards(why, extraPool){
  const out = [];
  [extraPool || factionTrackPool(), baseTrackPool()].forEach(pool=>{ const id = trackPick(pool); if(!id) return; const before = copiesOwned(id); unlockCardForPlayer(id, why || 'progressTrack'); if(copiesOwned(id) > before) out.push(id); });
  return out;
}
function factionPoolCopiesOf(d){ return !d ? 0 : maxCopiesForRarity(d.rarity === 'starter' ? 'common' : d.rarity); }
function faction2OwnDraw(st, rnd, taken){ return faction2Draw(st, [].concat(...faction2OwnSides().map(faction2SideIds)), rnd, null, null, taken); }
function itemRewardTokens(node){ return ((node && node.rewardTokens) || []).filter(t=> REWARD_TOKENS[t] && REWARD_TOKENS[t].item); }
function grantItemRewardTokens(node){ const out = []; itemRewardTokens(node).forEach(t=>{ try{ REWARD_TOKENS[t].run(); out.push(t); }catch(e){} }); return out; }
function mapRewardNodeKey(map){ if(!map || !map.nodes) return null; const e = map.nodes.find(n=> n.ender); if(e) return e.key; const b = map.nodes.slice().reverse().find(n=> ['boss','finalboss'].includes(baseKind(n.kind||''))); return (b || map.nodes[map.nodes.length - 1] || {}).key || null; }
function mapEndPackRefs(mapId, node){
  if(!MAP_END_PACKS || !node) return [];
  const mains = mainConquestMaps(), idx = mains.findIndex(m=> m.id === mapId); if(idx < 0 || mapRewardNodeKey(mains[idx]) !== node.key) return [];
  return [{kind:'end', id: mapEndPackId(idx)}, {kind:'faction', id:'mine'}];
}
function resetGuildSkills(){ guildSkills = {guildId: null, status: 'idle', levels: {}, seeds: 0, at: Date.now()}; }
function guildShopPanelHTML(){
  const owner = ownsGuild(), full = shopTicketFull(), price = RENAME_TICKET_PRICE, afford = (myCurrencies.gold||0) >= price;
  return `<div class="panel rw5-guild-shop" id="guildShopPanel"><h2>🛒 ${escapeHtml(TX('ui.rw5-guild-shop'))}</h2><p class="panel-sub">${escapeHtml(TX(owner ? 'ui.rw5-guild-shop-sub' : 'ui.rw5-guild-shop-member'))}</p>
    <div class="rw5-gs-row"><span class="rw5-gs-ico" aria-hidden="true">${RENAME_TICKET.icon}</span><span class="rw5-gs-text"><b>${escapeHtml(RENAME_TICKET.name)}</b><small>${escapeHtml(TX('ui.rename-ticket-shop-line'))} ${escapeHtml(TX('ui.rename-ticket-you-carry', {n: renameTickets(), cap: RENAME_TICKET_CAP}))}</small></span>
      <span class="shelf-tag">${shelfPriceHTML({gold:price, gems:0})}</span>
      ${owner ? (full ? `<span class="sd-why">${escapeHtml(TX('ui.rename-ticket-full', {cap: RENAME_TICKET_CAP}))}</span>` : `<button type="button" class="btn primary small" id="guildShopBuyTicket" ${afford ? '' : 'aria-disabled="true"'}>${afford ? escapeHtml(TX('ui.rw5-buy')) : escapeHtml(TX('ui.rw5-need-leaves', {n: price - (myCurrencies.gold||0)}))}</button>`) : ''}</div></div>`;
}
function wireGuildShop(root){
  const b = root && root.querySelector('#guildShopBuyTicket'); if(!b) return;
  b.onclick = ()=>{
    if(!ownsGuild() || shopTicketFull() || (myCurrencies.gold||0) < RENAME_TICKET_PRICE){ denyShake(b); try{ SoundKit.deny && SoundKit.deny(); }catch(e){} return; }
    myCurrencies.gold -= RENAME_TICKET_PRICE; saveCurrencies(); addRenameTickets(1);
    try{ SoundKit.shelfPick(); SoundKit.gold && SoundKit.gold(); }catch(e){}
    showToast(TX('toast.rename-ticket-bought', {n: renameTickets()}), 'ok'); renderGuild(); };
}
function guildBrowseCreatePanelHTML(){
  return `<div class="panel">
      <h2>🛡️ Create a Guild</h2>
      <p class="panel-sub">You're not in a guild yet. Start your own, or join one below.</p>
      <form id="guildCreateForm" class="cloud-link-form">
        <input id="guildNameInput" placeholder="Guild name (3-24 characters)" minlength="3" maxlength="24" required>
        <input id="guildTagInput" placeholder="Tag (2-5 characters, e.g. OAK)" minlength="2" maxlength="5" required>
        <input id="guildIconInput" placeholder="Icon emoji (optional, default 🛡️)" maxlength="4">
        <button type="submit" class="btn primary">Create Guild</button>
        <div class="panel-sub" id="guildCreateMsg"></div>
      </form>
    </div>
    <div class="panel">
      <h2>🔍 Join a Guild</h2>
      <div id="guildBrowseList">${guildBrowseList===null ? '<div class="empty-hint">Loading guilds…</div>'
        : guildBrowseError ? netErrorHTML(TX('net.guild-list-failed'), 'guildList', ()=>{ guildBrowseList = null; guildBrowseError = false; renderGuild(); })
        : guildBrowseListHTML(guildBrowseList)}</div>
    </div>`;
}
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
function profileCollectionCardHTML(){
  const c = collectionScoreInfo();
  return `<button type="button" class="panel pf-achv-card pf-score-card" id="pfScoreBtn" title="${escapeAttr(TX('ui.score-open-codex'))}">
    <span class="pf-achv-ico" aria-hidden="true">📚</span>
    <span class="pf-achv-body"><b>${escapeHtml(TX('ui.score-title'))}: ${c.score}</b><small>${collNextHTML(c)}</small><small>${escapeHtml(TX('ui.score-cards', {n: c.owned, total: c.total}))} · ${escapeHtml(TX('ui.score-brambles', {n: c.brambles, total: c.bramblesTotal}))}</small>
      <span class="pf-tile-bar"><span style="width:${c.pct}%"></span></span></span>
    <span class="pf-go" aria-hidden="true">›</span>
  </button>`;
}
function res4TrailDrawChallenges(week){
  const pool = TRAIL_CHALLENGES.filter(c=> !c.needs || featureUnlockedSafe(c.needs)), r = seededRng(hashStr('trail:' + week)), out = [];
  const left = pool.slice(); while(out.length < TRAIL_CH_PER_WEEK && left.length) out.push(left.splice(Math.floor(r() * left.length), 1)[0].id);
  return out;
}
function res4TrailOpen(){ try{ return loadTutorialDone() || adminModeEnabled || devModeEnabled; }catch(e){ return false; } }
function profileHeroHTML(){
  const av = loadAvatar(), L = playerLevelInfo();
  const name = myProfile ? myProfile.name : 'Guest';
  return `<section class="pf-hero" ${ui16LookAttrs(av)  }>${cos2DecoHTML(av)  }
    <button type="button" class="pf-avatar-btn" id="pfAvatarBtn" title="${escapeAttr(TX('ui.ui16-edit-card'))}" aria-label="${escapeAttr(TX('ui.ui16-edit-card'))} (${escapeAttr(avatarTitleLabel(av))})">
      <span class="pf-title">${escapeHtml(avatarTitleLabel(av))}</span>
      <span class="pf-avatar">${avatarHTML(av, 104)}</span>
      <span class="pf-edit" aria-hidden="true">✏️</span>
    </button>
    <div class="pf-who">
      <h2 class="pf-name ui16-name">${ui16NameHTML(av, name)}</h2>
      ${cloudCardAdmin ? '<span class="admin-badge">🛡 Admin</span>' : ''}
      <small class="pf-score">${escapeHtml(TX('ui.score-title'))}: <b>${collectionScoreInfo().score}</b></small>${''  }
    </div>
    <div class="pf-rank" title="${escapeAttr(_t('Ranking'))}">
      <span class="conquest-rank-badge">🏅 ${escapeHtml(rankLabel('collection'))}</span>
    </div>
    ${cos2StripHTML()  }
  </section>`;
}
function profileAchievementsCardHTML(){
  const ctx = achievementContext();
  const claimed = ACHIEVEMENT_DEFS.filter(d=> myClaimedAchievements.has(d.id)).length;
  const ready = ACHIEVEMENT_DEFS.filter(d=> { const st = achievementStatus(d, ctx); return st.claimable && !st.claimed; }).length;
  return `<button type="button" class="panel pf-achv-card" id="pfAchvBtn">
    <span class="pf-achv-ico">🏆</span>
    <span class="pf-achv-body"><b>Achievements</b><small>${claimed}/${ACHIEVEMENT_DEFS.length} claimed${ready ? ` · <em>${ready} ready to claim</em>` : ''}</small>
      <span class="pf-tile-bar"><span style="width:${Math.round(claimed/ACHIEVEMENT_DEFS.length*100)}%"></span></span></span>
    <span class="pf-go" aria-hidden="true">›</span>
  </button>`;
}
function openCharacterEditor(){
  let ov = document.getElementById('pfCharOverlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'pfCharOverlay'; ov.className = 'modal-overlay'; document.body.appendChild(ov); }
  ov.innerHTML = `<div class="modal pf-char-modal" role="dialog" aria-label="Your character"><button type="button" class="modal-close-btn" id="pfCharClose" aria-label="Close">✕</button>${avatarCustomizerHTML()}</div>`;
  ov.hidden = false;
  wireAvatarCustomizer();
  const close = ()=>{ ov.hidden = true; ov.innerHTML = ''; document.removeEventListener('keydown', onKey, true); if(currentTab==='profile') renderProfile(); };
  const onKey = e=>{ if(e.key==='Escape'){ e.stopImmediatePropagation(); close(); } };
  document.addEventListener('keydown', onKey, true);
  ov.querySelector('#pfCharClose').onclick = close;
  ov.onclick = e=>{ if(e.target===ov) close(); };
}
function wireTutorialReset(root){
  root.querySelectorAll('[data-tutreset]').forEach(btn=>{ const label = btn.textContent; btn.addEventListener('click', ()=>{
    if(!btn.dataset.armed){ btn.dataset.armed = '1'; btn.textContent = TX('ui.mp-reset-confirm'); setTimeout(()=>{ if(btn.isConnected){ delete btn.dataset.armed; btn.textContent = label; } }, 4000); return; }
    delete btn.dataset.armed; btn.textContent = label; resetTutorials(btn.dataset.tutreset === 'all'); showToast(TX('ui.ui52-reset-done'), 'ok'); }); });
}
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
function wireLanguageSelects(){
  if(!I18nM) return;
  document.querySelectorAll('select.lang-select').forEach(sel=>{
    if(!sel.dataset.wired){
      sel.dataset.wired = '1'; sel.setAttribute('translate', 'no');
      sel.innerHTML = I18nM.LANGS.map(l=> `<option value="${l.code}">${l.flag} ${l.native}</option>`).join('');
      sel.addEventListener('change', ()=> setGameLanguage(sel.value));
    }
    sel.value = I18nM.current();
  });
}
function a11yPageH1(tab){
  const wrap = document.getElementById('mainContent'); if(!wrap) return;
  let h = document.getElementById('pageH1');
  if(!h){ h = document.createElement('h1'); h.id = 'pageH1'; h.className = 'sr-only'; wrap.insertBefore(h, wrap.firstChild);
    const sk = document.getElementById('skipLink'); if(sk) sk.addEventListener('click', e=>{ e.preventDefault(); wrap.focus({preventScroll: true}); }); }
  h.textContent = _t(A11Y_TAB_H1[tab] || (String(tab).charAt(0).toUpperCase() + String(tab).slice(1)));
}
function renderEntranceAuth(){
  const el = document.getElementById('entranceAuthArea');
  if(!el) return;
  if(myProfile && myProfile.name){
    el.innerHTML = `<p class="entrance-welcome-back">${hasPlayedBefore() ? `Welcome back, <b>${escapeHtml(myProfile.name)}</b>` : `Welcome, <b>${escapeHtml(myProfile.name)}</b>!`} 🌰</p>
      <button class="btn primary big splash-enter" id="startBtn">▶ Start</button>
      <p class="ui12-auth-wait" id="ui12AuthWait" role="status" aria-live="polite" hidden></p>
      <p class="entrance-account-line" id="entranceAccountLine" hidden></p>`;
    const btn = document.getElementById('startBtn');
    if(btn) btn.addEventListener('click', ()=>{ if(ui12CloudLoading()) return; triggerEntranceAnimation(); });
  } else {
    const early = el.querySelector('#loginForm[data-early]'); if(early) early.removeAttribute('data-early'); else
    el.innerHTML = `<form id="loginForm" class="entrance-login-form" autocomplete="off" novalidate>
        <label class="entrance-name-label" for="loginNameInput">What should we call you?</label>
        <input id="loginNameInput" type="text" maxlength="24" minlength="${NAME_MIN_LEN}" placeholder="Your warband name" autocomplete="off" aria-describedby="loginNameMsg" autofocus>
        <p class="name-len-msg" id="loginNameMsg" role="alert" aria-live="polite" hidden></p>
        <button type="submit" class="btn primary big splash-enter" id="loginSubmitBtn">🌿 Enter the Grove</button>
      </form>
      <p class="ui12-auth-wait" id="ui12AuthWait" role="status" aria-live="polite" hidden></p>
      <button type="button" class="btn ghost small entrance-signin-btn" id="entranceSignInBtn">🔑 Sign in</button>
      <p class="entrance-account-line" id="entranceAccountLine" hidden></p>
      <p class="entrance-login-note">${ONLINE_RAID_VISIBLE ? 'No account needed to play — Enter the Grove to jump straight in as a guest. Already have an account? Sign in above to sync progress, Online Raid, and Shop packs across devices.' : escapeHtml(TX('ui.entrance-login-note'))}</p>`; 
    const form = document.getElementById('loginForm');
    function handleLoginSubmit(e){
      if(e) e.preventDefault();
      if(ui12CloudLoading()) return;
      try{
        const input = document.getElementById('loginNameInput');
        const raw = (input && input.value || '').trim().slice(0,24);
        if(input && !nameLongEnough(raw)){ showNameLenMsg(input, document.getElementById('loginNameMsg'), true); input.focus(); return; }
        saveMyProfile({name: raw}); markNameChosen();
        renderEntranceAuth(); triggerEntranceAnimation();
      }catch(err){
        console.error('[Bramblewood] loginForm submit failed:', err);
        try{ saveMyProfile({name:'Woodland Warrior'}); }catch(e2){}
        try{ renderEntranceAuth(); }catch(e3){}
      }
    }
    if(form) form.addEventListener('submit', handleLoginSubmit);
    { const ni = document.getElementById('loginNameInput'); if(ni && !ni.value){ const nm = ['Fernwick','Mossy Pip','Acorn Ranger','Thistle','Wren Hollow','Burrow Pip','Clover Scout','Bramble Wren']; ni.value = nm[Math.floor(Math.random() * nm.length)]; ni.addEventListener('focus', ()=> ni.select()); try{ ni.select(); }catch(e){} } }
    { const ni = document.getElementById('loginNameInput'); if(ni) ni.addEventListener('input', ()=> showNameLenMsg(ni, document.getElementById('loginNameMsg'), false)); }
    const submitBtn = document.getElementById('loginSubmitBtn');
    if(submitBtn) submitBtn.addEventListener('click', e=>{
      if(submitBtn._bwHandled) return;
      submitBtn._bwHandled = true;
      setTimeout(()=>{ submitBtn._bwHandled = false; }, 50);
      setTimeout(()=>{ if(document.getElementById('loginForm')) handleLoginSubmit(e); }, 0);
    });
    const signInBtn = document.getElementById('entranceSignInBtn');
    if(signInBtn) signInBtn.addEventListener('click', ()=>{ if(ui12CloudLoading()) return; requireSignIn('to sync your progress', ui12EnterAfterSignIn); });
  }
  if(I18nM){ el.insertAdjacentHTML('beforeend', `<label class="entrance-lang"><span aria-hidden="true">🌐</span><select class="lang-select" aria-label="${escapeAttr(_t('Language'))}"></select></label>`); wireLanguageSelects(); }
  refreshAccountUI();
  ui12RefreshFrontLock();
}
function setAtmosphere(id){
  if(!ATMOSPHERES.some(a=> a.id===id)) id = 'off';
  try{ localStorage.setItem(ATMO_KEY, id); }catch(e){}
  document.body.dataset.atmo = id;
  if(liveClockTimer){ clearInterval(liveClockTimer); liveClockTimer = null; }
  if(id==='live'){
    const tod = timeOfDay(); document.body.dataset.tod = tod;
    liveClockTimer = setInterval(()=>{ if(loadAtmosphere()==='live' && timeOfDay()!==document.body.dataset.tod) setAtmosphere('live'); }, 5*60*1000);
    try{ if(typeof Ambience!=='undefined') Ambience.setTimeOfDay(tod); }catch(e){}
  } else { delete document.body.dataset.tod; try{ if(typeof Ambience!=='undefined') Ambience.setTimeOfDay(null); }catch(e){} }
  const fx = id==='live' ? ({dawn:'golden', day:'off', dusk:'golden', night:'moonlit'})[document.body.dataset.tod] : id;
  let tint = document.getElementById('atmoTint'); if(!tint){ tint = document.createElement('div'); tint.id = 'atmoTint'; document.body.appendChild(tint); }
  let cv = document.getElementById('atmoCanvas'); if(!cv){ cv = document.createElement('canvas'); cv.id = 'atmoCanvas'; document.body.appendChild(cv); }
  clearTimeout(atmoWait);
  const ctx = cv.getContext('2d'); ctx.clearRect(0,0,cv.width,cv.height);
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(fx==='off' || reduce){ cv.hidden = true; return; }
  cv.hidden = false;
  const K = (fx==='moonlit' || fx==='golden') ? .5 : 1;
  let VW = innerWidth, VH = innerHeight;
  const fit = ()=>{ VW = innerWidth; VH = innerHeight; cv.width = Math.round(VW*K); cv.height = Math.round(VH*K); ctx.setTransform(K,0,0,K,0,0); };
  if(cv._fit) window.removeEventListener('resize', cv._fit); cv._fit = fit; fit(); window.addEventListener('resize', fit);
  const N = fx==='rain' ? 140 : fx==='autumn' ? 26 : (id==='live' ? 26 : 48);
  const rnd = Math.random;
  const ps = Array.from({length:N}, ()=> ({x: rnd()*innerWidth, y: rnd()*innerHeight, v: 0.3 + rnd(), p: rnd()*Math.PI*2, s: 1 + rnd()*2.5}));
  const leaves = ['🍂','🍁','🍃'];
  const sprite = (col)=>{ const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d');
    const rg = g.createRadialGradient(16,16,0,16,16,16); rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0,0,32,32); return c; };
  const moteImg = sprite(fx==='moonlit' ? 'rgba(210,255,140,1)' : 'rgba(255,236,170,.85)');
  let paused = false;
  const run = cv._run = {};
  const nap = ()=>{ atmoWait = setTimeout(()=> frame(performance.now()), 250); };
  const LIST_TABS = {deck:1, codex:1, shop:1, nest:1, profile:1};
  const frame = t=>{
    if(document.body.dataset.atmo !== id || cv._run !== run) return;
    LIST_TABS.home = id === 'live' && document.body.classList.contains('vl-on') ? 1 : 0;
    if(LIST_TABS[document.body.dataset.tab]){ if(!cv._listCleared){ ctx.clearRect(0,0,VW,VH); cv._listCleared = true; } return nap(); } cv._listCleared = false;
    const inFight = typeof matchState !== 'undefined' && matchState && !matchState.over;
    if(inFight){ if(!paused){ ctx.clearRect(0,0,VW,VH); paused = true; document.body.classList.add('in-fight'); } return nap(); }
    if(paused){ paused = false; document.body.classList.remove('in-fight'); }
    if(!fxAtLeast('med')){ if(!cv._fxCleared){ ctx.clearRect(0,0,VW,VH); cv._fxCleared = true; } return nap(); } cv._fxCleared = false;
    if(document.hidden) return nap();
    if(document.body.dataset.tab === 'play' && mapCovered()){ if(!cv._coverCleared){ ctx.clearRect(0,0,VW,VH); cv._coverCleared = true; } return nap(); } cv._coverCleared = false;
    bwDrawSoon(frame);
    ctx.clearRect(0,0,VW,VH);
    ps.forEach((q,i)=>{
      if(fx==='rain'){ q.y += 28*q.v; q.x -= 4*q.v; if(q.y > VH){ q.y = -20; q.x = rnd()*VW + 60; }
        ctx.strokeStyle = 'rgba(190,210,235,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - 3, q.y + 14); ctx.stroke(); }
      else if(fx==='autumn'){ q.y += 1.4*q.v; q.x += Math.sin(t/900 + q.p)*1.6; if(q.y > VH+20){ q.y = -20; q.x = rnd()*VW; }
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(Math.sin(t/700 + q.p)); ctx.globalAlpha = .75; ctx.font = (12 + q.s*4)+'px serif'; ctx.fillText(leaves[i%3], 0, 0); ctx.restore(); }
      else {
        q.y -= 0.3*q.v; q.x += Math.sin(t/1400 + q.p)*0.6; if(q.y < -10){ q.y = VH + 10; q.x = rnd()*VW; }
        const a = 0.35 + 0.35*Math.sin(t/(fx==='moonlit'?500:900) + q.p);
        const r = q.s*4; ctx.globalAlpha = Math.max(0, a); ctx.drawImage(moteImg, q.x - r, q.y - r, r*2, r*2); ctx.globalAlpha = 1; }
    });
  };
  bwDrawSoon(frame);
}
function mountSceneShader(host, opts){
  if(!host || !shadersEnabled() || host.querySelector(':scope > .bw-shader')) return null;
  const img = splashArtURL(); if(!img || img.indexOf('__SPLASH') >= 0) return null;
  return ShaderM.mount(host, Object.assign({preset:'scene', image: img, prepend: true, depth: null}, opts||{}));
}
function conquestParallaxMount(layout, map){
  if(!layout) return;
  const t = performance.now() / 1000, d = s=> `animation-delay:-${(t % (2 * s)).toFixed(1)}s`;
  layout.insertAdjacentHTML('afterbegin', `<div class="cq-par${tierNum(mapNumberOf(map.id)) >= 2 ? ' tier-2' : ''}" aria-hidden="true"><i class="cq-par-b" style="${d(55)}"></i><i class="cq-par-c" style="${d(80)}"></i></div>`);
  cqParEl = layout.firstElementChild;
}
function mapHeadFolded(map){
  if(!map || !map.id) return false;
  if(mapHeadLastMap !== map.id){ mapHeadLastMap = map.id; mapHeadOpen = false; if(mapHeadFirstLook !== map.id) mapHeadFirstLook = null; }
  const phone = window.matchMedia && matchMedia('(max-width:560px)').matches;
  if(mapHeadFirstLook === map.id) return phone;
  const seen = mapHeadSeenList(); if(seen.includes(map.id)) return true;
  seen.push(map.id); try{ localStorage.setItem(MAP_HEAD_SEEN_KEY, JSON.stringify(seen)); }catch(e){}
  mapHeadFirstLook = map.id; return phone;
}
function battleWeatherKind(m){
  if(typeof loadAtmosphere==='function' && loadAtmosphere()==='rain') return 11;
  const override = loadBattlefieldBgOverride();
  const mapId = (override && override!=='auto' && override!=='calm') ? override : (m && m.conquestNode && m.conquestNode.mapId) || 'm1';
  const k = ShaderM.MAP_KIND[mapId];
  if(matchIsRainy(m)) return 11;
  return k == null ? 0 : k;
}
function mountCaveLamp(m){
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  const want = !!(m && !m.testKit && battleWeatherKind(m) === 3 && fxAtLeast('med'));
  let el = bf.querySelector(':scope > .bf-cave-lamp');
  if(!want){ if(el) el.remove(); return; }
  if(el) return;
  el = document.createElement('div'); el.className = 'bf-cave-lamp'; el.setAttribute('aria-hidden', 'true'); bf.appendChild(el);
  if(caveLampMove) document.removeEventListener('pointermove', caveLampMove);
  let raf = 0, px = 0, py = 0;
  caveLampMove = ev=>{ px = ev.clientX; py = ev.clientY; if(raf) return; raf = requestAnimationFrame(()=>{ raf = 0;
    const lamp = document.querySelector('#battlefieldEl > .bf-cave-lamp'); if(!lamp){ document.removeEventListener('pointermove', caveLampMove); caveLampMove = null; return; }
    const r = lamp.getBoundingClientRect(); if(!r.width) return;
    lamp.style.setProperty('--lx', ((px - r.left)/r.width*100).toFixed(1) + '%'); lamp.style.setProperty('--ly', ((py - r.top)/r.height*100).toFixed(1) + '%'); }); };
  document.addEventListener('pointermove', caveLampMove, {passive:true});
}
function lightningStrike(m){
  if(m !== matchState || !m || m.over || document.hidden) return;
  { const k = battleWeatherKind(m); if(k !== 10 && k !== 11) return; }
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  const reduce = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || !fxAtLeast('med');
  const p = emptyFieldPoint(bf);
  if(!p){ try{ Ambience.thunder(0.4 + Math.random()*0.4); }catch(e){} return; }
  const fx = (p.x - p.b.left)/p.b.width, fy = (p.y - p.b.top)/p.b.height;
  if(!reduce){
    const top = -24, lx = p.x - p.b.left, ly = p.y - p.b.top;
    let pts = [], x = lx + (Math.random()*80 - 40), y = top;
    const steps = 9; for(let i = 0; i <= steps; i++){ const k = i/steps; pts.push(`${(x + (lx - x)*k + (i && i < steps ? (Math.random()*36 - 18) : 0)).toFixed(1)},${(y + (ly - y)*k).toFixed(1)}`); }
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'bf-bolt'); svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = `<polyline points="${pts.join(' ')}" class="bolt-glow"/><polyline points="${pts.join(' ')}" class="bolt-core"/>`;
    bf.appendChild(svg); setTimeout(()=> svg.remove(), 520);
    const hit = document.createElement('div'); hit.className = 'bf-bolt-hit'; hit.setAttribute('aria-hidden','true');
    hit.style.left = lx + 'px'; hit.style.top = ly + 'px'; bf.appendChild(hit); setTimeout(()=> hit.remove(), 1400);
    bf.querySelectorAll('.board-card:not(.slot-target):not(.empty-slot):not(.center-slot-empty) .card-tile').forEach(t=>{
      const r = t.getBoundingClientRect(); if(!r.width) return;
      const dx = (r.left + r.width/2) - p.x, dy = (r.top + r.height/2) - p.y, dist = Math.hypot(dx, dy);
      const strength = Math.max(0, 1 - dist / (p.b.width*1.0)); if(strength < 0.05) return;
      const angle = Math.atan2(dx, -dy) * 180/Math.PI;
      const lit = document.createElement('span'); lit.className = 'bolt-lit'; lit.setAttribute('aria-hidden','true');
      lit.style.setProperty('--ba', angle.toFixed(0) + 'deg'); lit.style.setProperty('--bs', strength.toFixed(2));
      t.appendChild(lit); setTimeout(()=> lit.remove(), 900);
    });
  }
  try{ if(battleWeather && battleWeather.flash){ battleWeather.flash(fx, fy, [0.85, 0.9, 1], reduce ? 0.4 : 1, 0.55, 800); if(battleWeather.wave && !reduce) battleWeather.wave(fx, fy, [0.8, 0.88, 1], 0.7, 700); } }catch(e){}
  try{ Ambience.thunder(0.6 + Math.random()*0.4); }catch(e){}
}
function closeLanguagePanel(){
  const btn = document.getElementById('langBtn');
  const panel = document.getElementById('langPanel');
  if(!panel || panel.hidden) return;
  panel.hidden = true;
  if(btn){ btn.classList.remove('is-open'); btn.setAttribute('aria-expanded','false'); }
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
function castleEmotesOn(){ try{ return localStorage.getItem(CASTLE_EMOTE_KEY) !== 'off'; }catch(e){ return true; } }
function castleFoeMoment(what){
  const m = matchState; if(!m || m.autoplay || m.mode === 'liveRanked') return; const t = castleTemper(m), p = Math.random();
  if(what === 'start'){ if(!m._m1Hi){ m._m1Hi = true; if(p < (t === 'proud' ? .6 : .3)) castleFoeSay(m, t === 'proud' ? 'think' : 'hello', 2600); } }
  else if(what === 'theirs'){ if(p < .35) castleFoeSay(m, t === 'proud' ? 'think' : t === 'warm' ? 'wow' : 'oops', 900); }
  else if(p < .2 && (t === 'proud' || t === 'sly')) castleFoeSay(m, 'laugh', 900); }
function duelMe(){ const leader = matchLeaderId() || null, deck = publicDeck(myDeckCounts), own = loadTutorialDone() && duelDeckOk(deck, leader); return {name: duelName(), deck: own ? deck : {}, leader: own ? leader : null, character: myCharacterId, lent: !own, who: castleMyCast()}; }
function duelRender(){
  const D = DUEL; if(!D) return; let w = document.querySelector('.m1-duel'); if(!w){ w = document.createElement('div'); w.className = 'm1-duel'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); document.body.appendChild(w); }
  const castle = (who, name, cls)=> `<div class="m1-duel-side ${cls}"><span class="m1-duel-castle"><img src="${(CHARACTER_DEFS[cls === 'is-me' ? myCharacterId : 'castle'] || CHARACTER_DEFS.castle).art}" alt=""></span>${who ? `<img class="m1-duel-who" src="${castleCastSrc(who)}" alt="">` : ''}<b translate="no">${escapeHtml(name)}</b></div>`;
  const says = {ask: '', wait: TX(D.host ? 'ui.multi1-waiting' : 'ui.multi1-joining'), slow: TX('ui.multi1-slow'), go: D.twist ? TX('ui.multi2-' + D.twist) : TX('ui.multi1-found'), taken: TX('ui.multi1-taken'), stands: TX('ui.multi2-stands', {a: (D.names || [])[0], b: (D.names || [])[1]}), watch: TX('ui.multi2-stay'), version: TX('ui.multi1-version'), offline: TX('ui.dq-offline'), noserver: TX('ui.dq-noserver')}[D.state];
  const title = D.again ? D.twist ? TX('ui.multi2-' + D.twist) : _t('Play again') : D.host ? TX('ui.multi1-friend') : D.from ? TX('ui.multi1-asks', {name: D.from}) : TX('ui.multi1-asks-anon'), bad = ['taken', 'version', 'offline', 'noserver'].includes(D.state), foe = D.state === 'go' ? D.foe : D.from || '?';
  w.setAttribute('aria-label', title); w.dataset.state = D.state;
  w.innerHTML = `<div class="m1-duel-back" data-duel="x"></div><div class="panel m1-duel-box"><button type="button" class="pl2-coop-x" data-duel="x" aria-label="${escapeAttr(_t('Close'))}">✕</button><h3>${escapeHtml(title)}</h3>
    <div class="m1-duel-field">${castle(castleMyCast(), duelName(), 'is-me')}<span class="m1-duel-mid" aria-hidden="true">${D.state === 'go' ? (D.twist ? DUEL_TWISTS[D.twist] : '⚔️') : '<i></i><i></i><i></i>'}</span>${castle(D.state === 'go' ? D.who : '', foe, D.state === 'go' ? 'is-here' : 'is-away')}</div>
    ${says ? `<p class="m1-duel-say${bad ? ' is-bad' : ''}" role="status">${escapeHtml(says)}</p>` : ''}
    ${D.state === 'ask' ? `<button type="button" class="btn primary big" data-duel="fight">⚔️ ${escapeHtml(_t('Fight'))}</button>${hasPlayedBefore() ? '' : `<ol class="m1-duel-how"><li>${escapeHtml(TX('ui.multi1-how-1'))}</li><li>${escapeHtml(TX('ui.multi1-how-2'))}</li><li>${escapeHtml(TX('ui.multi1-how-3'))}</li></ol>`}`
      : D.host && !bad && D.state !== 'go' ? D.again ? '' : `<button type="button" class="btn primary big" data-duel="send">🔗 ${escapeHtml(TX('ui.multi1-send'))}</button><div class="m1-duel-code" aria-label="${escapeAttr(TX('ui.multi1-code', {code: D.code}))}" translate="no">${[...D.code].map(c=> `<span>${c}</span>`).join('')}</div>
        <form class="m1-duel-join"><input class="gd-code-in" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${escapeAttr(TX('ui.multi1-have'))}" aria-label="${escapeAttr(TX('ui.multi1-have'))}"><button type="submit" class="btn">${escapeHtml(TX('ui.ar3-join'))}</button></form>`
      : D.state === 'stands' ? `<button type="button" class="btn primary big" data-duel="watch">👀 ${escapeHtml(TX('ui.multi2-watch'))}</button>` : bad ? `<button type="button" class="btn primary" data-duel="${D.state === 'version' ? 'reload' : 'retry'}">${escapeHtml(D.state === 'version' ? _t('Reload') : _t('Try again'))}</button>` : ''}
    ${D.state === 'go' ? '' : `<p class="m1-duel-fine">${escapeHtml(TX('ui.multi1-fine'))}</p>`}${D.host && D.state !== 'go' ? `<button type="button" class="btn m1-duel-hide" data-duel="hide">🙈 ${escapeHtml(TX('ui.hide1-go'))}</button>` : ''  }</div>`;
  setTimeout(()=>{ const f = w.querySelector('.btn.primary'); if(f && w.isConnected) f.focus({preventScroll: true}); }, 60);
  const form = w.querySelector('form'); if(form) form.onsubmit = e=>{ e.preventDefault(); const c = gdCodeClean(form.querySelector('input').value); if(!gdCodeValid(c) || c === D.code){ showToast(TX('ui.up1-code-bad'), 'warn'); return; } duelOpen({code: c, go: true}); };
}
function fivePaw(who){ const at = (x, y)=> (FIVE_PAW[y] || '')[x] || '.', px = (x, y)=> `M${x + 1} ${y + 1}h1v1h-1z`, d = {'#': '', o: '', k: ''};
  for(let y = -1; y <= FIVE_PAW.length - 1; y++) for(let x = -1; x <= 13; x++){ const c = at(x, y); if(c !== '.') d[c] += px(x, y); else if([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b])=> at(x + a, y + b) !== '.')) d.k += px(x, y); }
  const f = FIVE_FUR[who] || FIVE_FUR.courier; return `<svg viewBox="0 0 15 14" shape-rendering="crispEdges" aria-hidden="true"><path fill="#2a1a10" d="${d.k}"/><path fill="${f[0]}" d="${d['#']}"/><path fill="${f[1]}" d="${d.o}"/></svg>`; }
function standsNo(D, to){ return {t:'no', from: D.me, to, why:'taken', names: D.pair.map(x=> x.name)}; }
function standsTagHTML(m){ const n = m.watch ? 0 : m.liveRole === 'host' ? (m.duel ? standsN() : 0) : m.eyes | 0; return m.watch ? `<span class="m2-eyes">👀 ${escapeHtml(TX('ui.multi2-watching'))}</span>` : n ? `<span class="m2-eyes" role="img" aria-label="${escapeAttr(TX('ui.multi2-eyes', {n}))}" title="${escapeAttr(TX('ui.multi2-eyes', {n}))}">👀 ${n}</span>` : ''; }
function standsIn(msg){
  const S = STAND; if(!S || !msg || (msg.t !== 'board' && msg.t !== 'blows' && msg.t !== 'gone' && msg.t !== 'open')) return; const m = matchState, mine = m && m.watch && m.watch.seat === S; if(m && !mine) return;
  if(msg.t === 'gone'){ if(mine && !m.over && !(m._peerRound && m._peerRound.state && m._peerRound.state.over)  ){ showToast(TX('ui.multi2-ended'), 'warn'); endMatch(); } return; }
  if(msg.t === 'open'){ const el = mine && m.over && !S.open && document.querySelector('.m2-stay'); if(el){ S.open = String(msg.name || '').slice(0, 24) || TX('ui.multi1-guest'); el.outerHTML = standsStayHTML(m); } return; }
  if(!/^[a-z0-9]{16}$/.test(msg.id)) return; if(!mine || m.liveMatchId !== msg.id){ if(msg.t !== 'board' || !msg.s || msg.s.over || (mine && !m.over)) return; standsOpen(S, msg); }
  if(msg.t === 'board') applyLiveStateSnapshot(msg.s); else liveRoundIn(msg.p); }
function hideLinkDone(){ try{ const u = new URL(location.href); if(!u.searchParams.has('hide')) return; u.searchParams.delete('hide'); u.searchParams.delete('from'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }catch(e){} }
function hideFirst(f){ const busy = ()=> /[?&]hide=/.test(location.search) || !!document.querySelector('.hd'); if(!busy()) return f();
  const t = setInterval(()=>{ if(matchState) return clearInterval(t)  ; if(!busy()){ clearInterval(t); f(); } }, 300); }
function rankLoad(){ let raw = null; try{ raw = localStorage.getItem(RANK_KEY); }catch(e){} return rankParse(raw); }