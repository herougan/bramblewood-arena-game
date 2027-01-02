
function migrateLayoutPositions(mapId, pos){
  if(!pos || typeof pos !== 'object') return pos;
  const out = {}; Object.keys(pos).forEach(k=>{ let v = pos[k]; if(v && typeof v === 'object' && typeof v.after === 'string'){ const a = migrateNodeKey(mapId, v.after); if(a !== v.after) v = Object.assign({}, v, {after: a}); } out[migrateNodeKey(mapId, k)] = v; });
  return out;
}
function migrateStoredNodeValue(storeKey, raw){
  if(typeof raw !== 'string' || !raw) return raw;
  let o; try{ o = JSON.parse(raw); }catch(e){ return migrateNodeIdString(raw); }
  if(!o || typeof o !== 'object') return typeof o === 'string' ? JSON.stringify(migrateNodeIdString(o)) : raw;
  let n;
  if(storeKey === 'bramblewood_map_layout_v1'){ n = {}; Object.keys(o).forEach(mid=>{ n[mid] = migrateLayoutPositions(mid, o[mid]); }); }
  else if(storeKey === 'bramblewood_node_edits_v1'){ n = {}; Object.keys(o).forEach(mid=>{ n[mid] = migrateNodeEditSet(mid, o[mid]); }); }
  else if(storeKey === 'bramblewood_map_pawn'){ n = {}; Object.keys(o).forEach(mid=>{ n[mid] = migrateNodeKey(mid, o[mid]); }); }
  else n = migrateNodeIdsDeep(o);
  const before = JSON.stringify(o), after = JSON.stringify(n);
  return before === after ? raw : after;
}
function bloomCopyWhenText(bc){ bc = bc || {}; const w = (Array.isArray(bc.when) ? bc.when : [bc.when]).filter(Boolean).map(k=> BLOOM_COPY_COND_NAMES[k] || k);
  const L = Math.max(0, Math.round(Number(bc.lumber) || 0)); return (w.join(bc.mode === 'or' ? ' or ' : ' & ') || '?') + (L ? ' + ' + TX('ui.bl-lumber', {n: L}) : ''); }
function transformCondName(k, tf){ return TRANSFORM_UNIT_COND_KEYS.includes(k) ? TX('ui.tfc-' + k, {n: Math.max(1, Math.round(Number(tf && tf.rounds) || 2))}) : (BLOOM_COND_NAMES[k] || k); }
function phaseVals(v){ return Array.isArray(v) ? [Number(v[0])||0, Number(v[1])||0] : [v===true ? 1 : (Number(v)||0), 0]; }
function eng23CrepGet(e){ if(!e || e.crepuscularGrant) return undefined;
  const two = v=> Array.isArray(v) ? [Number(v[0])||0, Number(v[1])||0] : (v && typeof v === 'object') ? [Number(v.attack)||0, Number(v.health)||0] : [0, 0];
  if(e.crepuscularDay != null || e.crepuscularNight != null) return two(e.crepuscularDay).concat(two(e.crepuscularNight));
  if(e.crepuscular === true && !e.crepuscularHp) return [1, 0, 0, 1];
  if(e.crepuscular || e.crepuscularHp){ const a = e.crepuscular === true ? 1 : (Number(e.crepuscular)||0), h = Number(e.crepuscularHp)||0; return [a, h, a, h]; }
  return undefined; }
function triggerName(t){ const d = TRIGGER_DEFS.find(x=> x.key === (t && t.on)); if(!d) return '';
  if(t.on === 'onCharge') return `${d.label} ${Math.max(1, Math.floor(Number(t.n) || 1))}`;
  if(t.on === 'perTurn' && t.every > 1) return TX('ui.trg-every-n', {n: t.every});
  if(t.on === 'onBramble' && t.whose === 'own') return TX('ui.trg-bramble-own');
  if(t.on === 'onLow' && t.at && Number(t.at) !== 50) return TX('ui.trg-low-at', {n: t.at});
  if(t.on === 'onAfflict' && t.status) return TX('ui.trg-afflict-of', {status: trigStatusName(t.status)});
  return t.filterArchetype ? `${d.label} (${t.filterArchetype} only)` : d.label; }
function whoOfAction(t){ return t.who || ({buff:'self', shield:'self', grantFastForward:'self', exile:'self', harden:'ally', embolden:'ally', grant:'ally'})[t.do] || 'enemy'; }
function sk1Patch(list, key, patch){ const p = list.find(x=> x.key === key); if(p) Object.assign(p, patch); else if(patch && typeof patch.label === 'string') list.push(Object.assign({key}, patch)); else console.warn('sk1Patch: no skill ' + key); }
function en5StateOfApp(k, e){ const g = e && e[k + 'Grant']; return g && typeof g === 'object' && Object.keys(g).length ? g : EN5_STATE_DEFAULT_APP[k]; }
function n1Line(k, v, e){ const n = k === 'nursing' ? numOr(v, 2) : numOr(v, 1);
  return k === 'injured' ? TX(e && e.injuredDeadly ? 'ui.sk-injured-deadly' : 'ui.sk-injured', {n})
    : TX(e && e.nursingWho === 'all' ? 'ui.sk-nursing-all' : 'ui.sk-nursing', {n}) + (e && e.nursingBerries ? ' ' + TX('ui.sk-nursing-berries', {b: numOr(e.nursingBerries, 3), m: N1_UI.boost}) : ''); }
function thrGrantApp(k, e){ const g = e && e[k + 'Grant']; return g && typeof g === 'object' && Object.keys(g).length ? g : {attack: 2, health: 2}; }
function e22FortifyText(v){ const p = e22FortifyParts(v), w = {health:n=> TX('ui.e22-fp-health', {n}), thorns:n=> TX('ui.e22-fp-thorns', {n}), regen:n=> TX('ui.e22-fp-regen', {n}), bolt:n=> TX('ui.e22-fp-bolt', {n}), shield:n=> TX('ui.e22-fp-shield', {n}), armor:n=> TX('ui.eng27-fp-armor', {n})};
  return E22_FP.filter(k=> p[k]).map(k=> w[k](p[k])).join(', '); }
function zoneLifeText(r){ return r === 'once' ? TX('ui.zones2-once') : r === 'fight' || r === null ? TX('ui.zones2-fight') : TX('ui.zones2-rounds', {n: Number(r) || 3, s: Number(r) === 1 ? '' : 's'}); }
function eqHardyOf(d){ const e = (d && d.equip) || {}, v = e.hardy != null ? e.hardy : e.lives; return v != null && Number(v) > 0 ? Math.max(1, Math.min(9, Math.round(Number(v)))) : 1; }
function eng25TideN(e){ const v = e && e.tide; return (v === true || !v) ? 1 : Math.max(1, Math.floor(Number(v)) || 1); }
function eng36Num(n){ return String(Math.round((Number(n) || 0) * 100) / 100); }
function maxCopiesForRarity(rarity){ const k = rarity||'common'; if(RARITY_MAX_COPIES[k] != null) return RARITY_MAX_COPIES[k]; const d = typeof RARITY_DEFS !== 'undefined' && RARITY_DEFS.find(x=> x.key === k); return (d && d.as && RARITY_MAX_COPIES[d.as]) || RARITY_MAX_COPIES.common; }
function roadRarityStep(r){ r = r || 'common'; const i = ROAD_RARITY_STEPS.indexOf(ROAD_RARITY_ALIAS[r] || r); return i < 0 ? 0 : i; }
function deckRankProblemText(counts, leaders){ let over = []; try{ over = BramblewoodBudget.deckRankOver(counts, getCardDefs(), leaders); }catch(e){}
  if(!over.length) return ''; const o = over[0]; return TX('toast.dr-deck-over-cap', {rank: _t(deckRankLabel(o.rank)), n: o.n, cap: o.cap, out: o.n - o.cap}); }
function cardFrameClasses(d, opts){ const kind = cardFrameKind(d, opts), ar = cardFrameArch(d, kind);
  return 'fr-' + kind + (kind === 'unit' && d && d.cardType === 'equipment' ? ' fr-equip' : '') + (ar ? ' ar-' + ar : ''); }
function numOr(v, d){ return v === true || v == null ? d : (Number(v) || d); }
function ui27UngatedSkills(){
  let sig = ''; try{ sig = Object.keys(liveCards).length + ':' + Object.keys(liveDeletes).length; }catch(e){}
  if(ui27UngateMemo && ui27UngateMemo.sig === sig) return ui27UngateMemo.set;
  const out = new Set();
  try{ const src = Object.assign({}, CARD_DEFS_BASELINE, liveCards); Object.keys(liveDeletes || {}).forEach(id=>{ delete src[id]; });
    Object.keys(src).forEach(id=>{ const d = src[id]; if(!d || d.token || d.test || d.hero || d.hallOfFame || d.cardType === 'materia') return;
      const e = d.effects || {}, keys = Object.keys(SKILL_REVEAL_MAP).filter(k=> !UI27_KEEP_GATE.has(k) && !out.has(k) && (skillValOn(e[k]) || (SKILL_REVEAL_MAP[k].parts || []).some(x=> skillValOn(e[x]))));
      if(!keys.length || isUnattainable(d)) return;
      const om = cardObtainMap(d); keys.forEach(k=>{ if(om < SKILL_REVEAL_MAP[k].from) out.add(k); }); }); }catch(e){}
  ui27UngateMemo = {sig, set: out}; return out; }
function ui27Ungated(k){ return ui27UngatedSkills().has(k) || ui27OwnedWithSkill(k); }
function bt3Unpremiered(d){ const m = typeof matchState !== 'undefined' ? matchState : null;
  if(!d._foe || !m || !m.conquestNode || (typeof adminModeEnabled !== 'undefined' && adminModeEnabled)) return [];
  const n = mapNumberOf(m.conquestNode.mapId); return n == null ? [] : Object.keys(d.effects).filter(k=> skillValOn(d.effects[k]) && premiereMapOf(k) > n); }
function hiddenSkillsOf(d){ const e = d && d.effects; if(!e) return []; const h = hiddenSkillSet();
  const out = h.size ? [...h].filter(k=> skillValOn(e[k]) || (SKILL_REVEAL_PARTS[k]||[]).some(x=> skillValOn(e[x]))) : [];
  undiscoveredSkillsOf(d).concat(bt3Unpremiered(d)).forEach(k=>{ if(!out.includes(k)) out.push(k); }); return out.filter(k=> !SKILL_PART_KEYS.has(k)); }
function skillOrderSort(items, keyOf){ return items.map((x, i)=> [x, i, skillOrderRank(keyOf(x))]).sort((a, b)=> a[2] - b[2] || a[1] - b[1]).map(a=> a[0]); }
function cardName(id){ const d = getCardDefs()[id]; return d ? `${d.icon} ${d.name}` : id; }
function seededRng(seed){
  let a = (seed>>>0) || 0x9e3779b9;
  return function(){ a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a>>>15), 1 | a); t = (t + Math.imul(t ^ (t>>>7), 61 | t)) ^ t; return ((t ^ (t>>>14)) >>> 0) / 4294967296; };
}
function loadLocalCardOverlay(){
  try{
    const raw = localStorage.getItem(LOCAL_CARD_OVERLAY_KEY);
    if(!raw) return;
    const parsed = JSON.parse(raw);
    if(parsed && typeof parsed==='object'){
      liveCards = parsed.liveCards || {};
      Object.keys(liveCards).forEach(id=>{ try{ liveCards[id] = migrateWorthyToBounty(dropStaleArtPath(id, liveCards[id])); }catch(e){} });
      liveDeletes = parsed.liveDeletes || {};
      liveTombstones = parsed.liveTombstones || {};
      Object.keys(liveTombstones).forEach(id=>{ try{ liveTombstones[id] = migrateWorthyToBounty(liveTombstones[id]); }catch(e){} });
    }
  } catch(e){   }
}
function currentCardDataHash(){
  if(!IntegrityM) return '';
  const key = JSON.stringify(liveCards) + '|' + Object.keys(liveDeletes).sort().join(',');
  if(_cardHashMemo.key !== key && key === '{}|' && _baselineHash){ _cardHashMemo = {key, hash: _baselineHash}; }
  if(_cardHashMemo.key !== key){ _cardHashMemo = {key, hash: IntegrityM.cardDataHash(effectiveCardDefsForHash())}; }
  return _cardHashMemo.hash;
}
function cheat2Hash(s){ s = 'bw-cheat2|' + String(s); let h = 2166136261; for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
function cheat2Rebase(w){ cheat2Mem.last = cheat2WalletOf(w); cheat2Mem.granted = {}; }
function bwLoopWake(wasHidden){ BW_LOOPS.forEach(L=> L.wake(wasHidden)); }
function baseCardDefs(){
  const ids = Object.keys(liveCards), sig = _cardDefsSignature();
  if(_baseDefs && _baseDefs.sig === sig && ids.length === _baseDefs.live.size && ids.every(id=> _baseDefs.live.get(id) === liveCards[id])) return _baseDefs.out;
  const out = buildCardDefs(); _baseDefs = {sig, out, live: new Map(Object.keys(liveCards).map(id=> [id, liveCards[id]]))};
  return out;
}
function invalidateCardDefs(fightOnly){ _cardDefsCache = null; if(!fightOnly) _baseDefs = null; }
function getDraftableIds(includeHidden){
  const defs = getCardDefs();
  return Object.keys(defs).filter(id=>!defs[id].token && !defs[id].test && !defs[id].hero && defs[id].cardType!=='materia' && !defs[id].derivedFrom && (includeHidden || !isCardHiddenForPlayer(defs[id])) && !hofBlocked(defs[id], defs));
}
function saveDiscovered(){ try{ localStorage.setItem(DISCOVERED_KEY, JSON.stringify(Array.from(myDiscoveredCardIds))); }catch(e){} }
function ui23SnapCollection(m){ if(!m || m._ui23Seen) return; m._ui23Seen = new Set(seenCardIds()); m._ui23Owned = new Set([...(myUnlockedCardIds || [])].concat(Object.keys(myCardCopies || {}).filter(id=> (myCardCopies[id] || []).length))); }
function ui23CardTagsHTML(seenNew, got, cls){ return (seenNew ? `<span class="${cls}" aria-hidden="true">${escapeHtml(TX('results.new'))}</span>` : '') + (got ? `<span class="${cls} ui23-get${seenNew ? ' ui23-late' : ''}" aria-hidden="true">${escapeHtml(TX('ui.ui23-get'))}</span>` : ''); }
function faction2MapOf(id){ return FACTION2_MAP[id] != null ? FACTION2_MAP[id] : OBTAIN_MAP_OF.pack; }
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
function mapBandColour(n){
  n = Math.max(0, n|0);
  if(n <= 20){ const t = n/20, [r, g, b] = hslToRgb(38, 55 - t*10, 74 - t*50); return `rgb(${Math.min(255, Math.round(r + 25*t))} ${Math.round(g)} ${Math.round(b)})`; }
  const t = Math.min(1, (n - 21)/19); return `hsl(${Math.round(85 + t*195)} ${Math.round(60 - t*15)}% ${Math.round(58 - t*30)}%)`;
}
function codexSeparateStored(){ try{ const v = localStorage.getItem('bramblewood_codex_separate'); return v == null ? null : v === '1'; }catch(e){ return null; } }
function hofBlocked(d, defs){
  if(!isHofVariant(d)) return false;
  if(d.hallOfFame.draft) return true;
  if(d.hallOfFame.variant==='antique') return !antiqueCheck(d, defs || getCardDefs()).ok;
  return false;
}
function setDbPill(live, text){
  const pill = document.getElementById('dbPill');
  if(!live){ pill.style.display = 'none'; return; }
  pill.style.display = '';
  pill.classList.toggle('live', live);
  document.getElementById('dbPillText').textContent = text;
}
function dropOverrideRow(id){ delete ovrOnPage[id]; if(id.startsWith('__cfg:')){ applyCloudCfgRow({id, data: null, deleted: true}); return 'cfg'; } cloudOverrideIds.delete(id); delete liveCards[id]; delete liveDeletes[id]; delete liveTombstones[id]; return 'card'; }
function mapLayoutOf(mapId){ return mapLayoutOverrides[mapId] || mapLayoutFileOf(mapId); }
function persistMapLayouts(){ try{ localStorage.setItem(MAP_LAYOUT_KEY, JSON.stringify(mapLayoutOverrides)); }catch(e){} }
async function refreshCloudCardAdmin(){
  const switched = cloudAdminUid !== cloudUserId; if(switched) cloudCardAdmin = false;
  if(!sbClient || !isSignedIn()){ cloudCardAdmin = false; return; }
  let data = null, error = null; try{ ({ data, error } = await cloudAnswer('admin', cloudUserId)); }catch(e){ error = e; }
  if(error){ if(switched) syncAdminModeToAccount(); if(cloudAdminTries < 3) setTimeout(refreshCloudCardAdmin, [3000, 10000, 30000][cloudAdminTries++]); else cloudAdminRecheck = true; return; }
  cloudAdminTries = 0; cloudAdminRecheck = false; cloudAdminUid = cloudUserId; cloudCardAdmin = data === true; try{ if(cloudCardAdmin) localStorage.removeItem(CLOUD_NOT_ADMIN_KEY); else localStorage.setItem(CLOUD_NOT_ADMIN_KEY, cloudUserId + ':' + cloudWeek()); }catch(e){}
  syncAdminModeToAccount();
  try{ if(cloudCardAdmin && localStorage.getItem(ADMIN_MODE_KEY) === null){ setAdminMode(true); if(currentTab==='play' && !matchState) renderPlay(); showToast('🛠️ Admin tools on: edit skirmishes from the map (✏️ / 🛠️ on a skirmish).', 'ok'); } }catch(e){}
  try{ if(document.getElementById('view-admin')) renderAdmin(); }catch(e){}
  try{ if(cloudCardAdmin && currentTab==='profile') renderProfile(); }catch(e){}
}
function ui27Away(){ try{ if(typeof document !== 'undefined' && document.hidden) return true; return (typeof performance !== 'undefined' ? performance.now() : Date.now()) - ui27BackAt < UI27_BACK_MS; }catch(e){ return false; } }
function battleMusicVolume(){ return musicLevel(BATTLE_MUSIC_KEY, 0.6); }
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
function bwTakes(){ if(bwTakesP || !BW_GROUP_URLS.sound3) return bwTakesP; const quiet = ()=> new Promise(ok=> typeof requestIdleCallback === 'function' ? requestIdleCallback(ok, {timeout: 6000}) : setTimeout(ok, 1500));
  return bwTakesP = bwFx().then(quiet).then(bwSoundFile).then(()=> Sound3.start()).catch(()=>{ setTimeout(()=>{ bwTakesP = null; }, 60000); }); }
function resetTextFilters(root, opts){
  resetTextFilterState();
  const cleared = [];
  try{ (root || document).querySelectorAll(TEXT_FILTER_SEL).forEach(el=>{ el.setAttribute('autocomplete', 'off'); if(el.value !== ''){ el.value = ''; cleared.push(el); } }); }catch(e){}
  if(!(opts && opts.silent)) cleared.forEach(el=>{ try{ el.dispatchEvent(new Event('input', {bubbles:true})); }catch(e){} });
  return cleared.length;
}
function pixelReveal(ms){
  if(!fxAtLeast('med')) return;
  if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = document.createElement('canvas'); cv.className = 'pixel-reveal'; cv.setAttribute('aria-hidden', 'true');
  const W = innerWidth, H = innerHeight, CELL = Math.max(28, Math.round(Math.min(W, H) / 16));
  cv.width = Math.ceil(W / CELL); cv.height = Math.ceil(H / CELL);
  const g = cv.getContext('2d'); g.fillStyle = '#1b2418'; g.fillRect(0, 0, cv.width, cv.height);
  document.body.appendChild(cv);
  const cells = []; for(let y = 0; y < cv.height; y++) for(let x = 0; x < cv.width; x++) cells.push([x, y, Math.random() + (Math.abs(x - cv.width/2) + Math.abs(y - cv.height/2)) / (cv.width + cv.height) * 0.9]);
  cells.sort((a, b)=> a[2] - b[2]);
  const t0 = performance.now(), total = cells.length; let done = 0; ms = ms || 520;
  const step = now=>{
    const want = Math.min(total, Math.ceil(total * Math.min(1, (now - t0) / ms)));
    for(; done < want; done++) g.clearRect(cells[done][0], cells[done][1], 1, 1);
    if(done < total) requestAnimationFrame(step); else cv.remove();
  };
  requestAnimationFrame(step);
}
function codexReloadSticky(){ try{ const o = uiSticky('codex'); delete o.showTest; Object.assign(codexFilter, o); codexViewMode = codexViewModeStored(); codexSeparate = codexSeparateStored(); codexFlatById = localStorage.getItem('bramblewood_codex_flat_v1') === '1'; }catch(e){} }
function skillDefOf(key){ return SKILL_DEFS.find(x=> x.key === key) || PASSIVE_DEFS.find(x=> x.key === key) || null; }
function cssLum(c){ const m = String(c || '').match(/rgba?\(([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+))?/); if(!m) return null;
  if(m[4] != null && +m[4] < .05) return null; const f = v=>{ v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
  return .2126 * f(+m[1]) + .7152 * f(+m[2]) + .0722 * f(+m[3]); }
function loadBattlefieldBgOverride(){ try{ return localStorage.getItem(BATTLEFIELD_BG_KEY) || 'auto'; }catch(e){ return 'auto'; } }
function nmWidthEm(name){ name = String(name || '');
  try{ if(NM_W_CACHE.has(name)) return NM_W_CACHE.get(name);
    if(typeof document !== 'undefined' && document.fonts && (nmFontOk || (nmFontOk = document.fonts.check('700 20px "Baloo 2"')))){ nmCtx = nmCtx || document.createElement('canvas').getContext('2d'); nmCtx.font = '700 100px "Baloo 2"' + (document.documentElement.lang && document.documentElement.lang !== 'en' ? ', ' + (getComputedStyle(document.body).fontFamily || 'sans-serif') : ''); const w = nmCtx.measureText(name).width / 100; NM_W_CACHE.set(name, w); return w; } }catch(e){}
  let w = 0; for(const ch of name){ w += /[iIl1j.,'’:;!|]/.test(ch) ? .3 : /[ftr\- ]/.test(ch) ? .36 : /[mwMW@]/.test(ch) ? .75 : /[A-Z]/.test(ch) ? .63 : .52; } return w; }
function nmPartsEm(parts){ let em = 0; for(const p of (parts || [])){ const m = /data-n="(\d+)"/.exec(p); em += m ? (+m[1] > 4 ? 2.1 : .9 * (+m[1]) + .35) : 1.3 * [...String(p).replace(/<[^>]*>/g, '')].length; } return Math.round((em * 1.04 + .2 * Math.max(0, (parts || []).length - 1)) * 100) / 100; }
function cfNum(n, c){ c = [c, String(n).length > 2 ? 'd3' : ''].filter(Boolean).join(' '); return c ? `<span class="${c}">${n}</span>` : String(n); }
function amendNum(now, own){ return cfNum(now, amendCls(now, own)); }
function armorN(v){ return v === true ? 1 : Math.max(0, Math.round(Number(v)||0)); }
function shieldRunHTML(now, own, magic){
  if(!(now > 0) && !(own > 0)) return '';
  const c = amendCls(now, own), num = now !== 1;
  const label = magic ? `${TX('ui.skn-magic-armor')} ${now}: ${TX('ui.eng9-magic-armor', {n: now})}` : `${skillDefOf('armor').label} ${now}: ${TX('ui.eng9-armor', {n: now})}`;
  return `<span class="ar-run${magic ? ' ar-magic' : ''}${num ? ' is-num' : ''}" data-n="${now}" title="${escapeAttr(label)}" aria-label="${escapeAttr(label)}" role="img">${shieldSVG(c, num ? false : magic)}${num ? `<b class="ar-n">${now}</b>` : ''}</span>`;
}
function castleArmorNow(side){ const m = matchState, pl = m && m.players && m.players[side === 'A' ? 1 : side === 'B' ? 2 : 0]; if(!pl) return 0; return Math.max(0, (pl.hqArmor||0) - ((pl.eng27Fort||{}).armor||0) + ((eng27FortOf(side)||{}).armor||0)); }
function skillBookSeen(){
  const defs = getCardDefs(), met = new Set();
  const dg = typeof skillDefaultGets === 'object' ? skillDefaultGets : {}, sp = skillBookSeen._sp && skillBookSeen._sp.n === SKILL_DEFS.length ? skillBookSeen._sp : (skillBookSeen._sp = {n: SKILL_DEFS.length, plain: new Set(SKILL_DEFS.filter(p=> !p.get).map(p=> p.key)), plainU: new Set(SKILL_DEFS.filter(p=> p.get && p.get === dg[p.key]).map(p=> p.key)), getters: SKILL_DEFS.filter(p=> p.get && p.get !== dg[p.key])});
  Object.keys(defs).forEach(id=>{ const d = defs[id]; if(!d || d.test || d.token) return; if(!adminModeEnabled && (isCardHiddenForPlayer(d) || !codexRevealedForPlayer(id, d))) return; { const ra = cardRevealAfter(d); if(!adminModeEnabled && ra && !revealAfterMet(ra)) return; }
    const fx = d.effects || {}; Object.keys(fx).forEach(k=>{ if((fx[k] != null && sp.plain.has(k)) || (fx[k] !== undefined && sp.plainU.has(k))) met.add(k); });
    sp.getters.forEach(p=>{ if(met.has(p.key)) return;   try{ if(p.get(fx) !== undefined) met.add(p.key); }catch(e){} }); });
  try{ coachSeen.forEach(k=>{ if(typeof k === 'string' && k.startsWith('skill-')) met.add(k.slice(6)); }); }catch(e){}
  return met;
}
function closeCardEditor(){ return ensureGroup("admin").then(()=> closeCardEditor.apply(this, arguments)); }
async function loadMatchHistory(){
  if(!sbClient || !isSignedIn()){ matchHistoryList = []; return; }
  try{
    const { data, error } = await sbClient.from('match_history').select('result, log').eq('profile_id', cloudUserId).gte('played_at', MATCH_HISTORY_SINCE).order('played_at', {ascending:false}).limit(30);
    if(error) throw error;
    matchHistoryList = data || []; matchHistoryError = false;
  }catch(e){ matchHistoryList = []; matchHistoryError = true; }
  if(currentTab==='profile') renderProfile();
}
function ownedCardIds(defs){ defs = defs || getCardDefs(); const out = new Set(), add = id=>{ const d = defs[id]; if(d && id.indexOf('~') < 0 && !d.derivedFrom && !d.test && !d.token && !d.hero && d.cardType !== 'materia') out.add(id); };
  if(myUnlockedCardIds) myUnlockedCardIds.forEach(add); Object.keys(myCardCopies || {}).forEach(id=>{ if((myCardCopies[id] || []).length) add(id); }); return out; }
function loadClaimedAchievements(){
  try{ const raw = localStorage.getItem('bramblewood_arena_achievements'); if(raw){ const arr = JSON.parse(raw); if(Array.isArray(arr)) return new Set(arr); } }catch(e){}
  return new Set();
}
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
function walletRec(uid){ const v = walletAny(); return v && uid && v.uid === uid && v.at && v.b && Array.isArray(v.s) ? v : null; }
function walletAdopt(){ let t = null; try{ t = localStorage.getItem(WALLET_TEXT_KEY); }catch(e){} if(!t || t === walletTab) return; walletTab = t; myCurrencies = loadCurrencies(); try{ cheat2Rebase(myCurrencies); }catch(e){} }
function walletIdle(){ return Promise.race([cloudCurPushInFlight || 0, new Promise(res=> setTimeout(res, 5000))]); }
function net1CardRowKey(r){ return (Number(r.level) || 0) + '|' + (r && 'copies' in r ? net1Stable(r.copies) : '-'); }
function deckSyncKey(base){ return base + ':' + (cloudUserId || 'guest'); }
function deckSyncWrite(key, v){ try{ localStorage.setItem(key, JSON.stringify(v)); }catch(e){} }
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
function setDeckSyncState(s){ deckSyncState = s; }
function fix3SetSignupPending(uid){ try{ if(uid) localStorage.setItem(FIX3_SIGNUP_PENDING_KEY, String(uid)); else localStorage.removeItem(FIX3_SIGNUP_PENDING_KEY); }catch(e){} }
async function cloudLinkEmail(email, password){
  if(!sbClient) throw new Error('Cloud sync is not available right now.');
  let data, error;
  if(cloudUserId && cloudIsAnonymous){
    ({ data, error } = await sbClient.auth.updateUser({ email, password }, { emailRedirectTo: fix3AuthRedirectUrl() }));
  } else {
    ({ data, error } = await sbClient.auth.signUp({ email, password, options: { emailRedirectTo: fix3AuthRedirectUrl() } }));
  }
  if(error) throw error;
  if(data && data.user && !data.session && !(cloudUserId && cloudIsAnonymous)){ fix3SetSignupPending(data.user.id); fix3RememberAuthReturn(); return data; }
  cloudIsAnonymous = false;
  if(data && data.user) await applySessionIdentity(data.user);
  try{ await Promise.all([cloudPushCurrencies(), cloudPushCardLevels(), cloudPushDecks(true), cloudPushRating()]); }catch(e){}
  try{ livePushProgress(true); }catch(e){}
  fix3SetSignupPending(null);
  cloudReady = true;
  setCloudPill(true, 'Cloud sync active');
  return data;
}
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
function requireSignIn(reason, onSuccess){
  if(isSignedIn() || (/packs$/.test(reason) && packsOpen())){ onSuccess(); return; }
  if(!BW.signIn){ showToast(TX('ui.plat-no-online'), 'warn'); return; }
  authGatePendingAction = onSuccess;
  openAuthGateModal(reason);
}
function profileUpgradesHTML(){
  const rows = FACILITY_UPGRADE_PLACES.filter(f=> featureUnlockedSafe(f.place)).map(f=>{ const u = facilityUpgradeState(f.place);
    return `<button type="button" class="pf-upg-row ${u.ready ? 'is-ready' : ''}" data-facility-upgrades="${f.place}" title="${escapeAttr(TX('ui.upg-sum-open'))}"><span class="pf-upg-ico" aria-hidden="true">${f.icon}</span><b>${escapeHtml(f.label)}</b><small>${escapeHtml(TX('ui.upg-sum-steps', {n: u.done, of: u.of}))}</small>${u.ready ? `<em>${escapeHtml(TX('ui.upg-sum-ready'))}</em>` : ''}<span class="pf-go" aria-hidden="true">›</span></button>`; }).join('');
  if(!rows) return '';
  return `<div class="panel pf-upgrades"><h3>${escapeHtml(TX('ui.upg-sum-title'))}</h3>${rows}</div>`;
}
function raidTicketBox(){ let cyc = null; try{ const v = localStorage.getItem(RAID_TICKET_CYCLE_KEY); cyc = v == null ? null : Number(v); }catch(e){}
  return {n: myCurrencies.raidPoints, at: myCurrencies.raidPointsUpdatedAt ? new Date(myCurrencies.raidPointsUpdatedAt).getTime() : NaN, cycle: cyc}; }
function forgeCurveOf(d){
  const from = cardBaseLevel(d), top = cardMaxLevel(d) === 10 ? 11 : cardMaxLevel(d), e = (d && d.effects) || {}, BB = BramblewoodBudget;
  let om = 0; try{ om = cardObtainMap(d.derivedFrom ? Object.assign({}, d, {id: d.derivedFrom}) : d); }catch(e){}
  const key = [d.id, d.attack, d.health, d.rarity, d.wait, d.cost, from, top, BB.HALF_MISS.map(k=> e[k] ? 1 : 0).join(''), BB.ritualPts(e), om, d.levelBonus ? JSON.stringify(d.levelBonus) : ''].join('|');
  let c = FORGE_CURVE_CACHE.get(key);
  if(!c){ if(FORGE_CURVE_CACHE.size > 6000) FORGE_CURVE_CACHE.clear(); c = BB.forgeCurve(Object.assign({}, d, {obtainMap: om}), from, top); FORGE_CURVE_CACHE.set(key, c); }
  return c;
}
function loadCardLevels(){
  try{ const raw = localStorage.getItem('bramblewood_arena_levels'); if(raw) return JSON.parse(raw)||{}; }catch(e){}
  return {};
}
function loadCardPrestige(){
  try{ const raw = localStorage.getItem('bramblewood_arena_prestige'); if(raw) return JSON.parse(raw)||{}; }catch(e){}
  return {};
}
function loadUnlockedCardIds(){
  try{ const raw = localStorage.getItem('bramblewood_arena_unlocked'); if(raw){ const arr = JSON.parse(raw); if(Array.isArray(arr)) return new Set(arr); } }catch(e){}
  return new Set();
}
function pitchAllowedIn(m){ return m && m.puzzle ? false   : !m || m.mode==='sandbox' || m.adminTest || adminModeEnabled || pitchingUnlocked(); }
function maybeLeaderLesson(){
  if(!pendingLeaderLesson) return;
  if(!tabOpen('deck')){ pl1LeaderLessonWaitSave(pendingLeaderLesson); setTimeout(maybeLeaderLesson, 5000); return; }
  if(typeof matchState !== 'undefined' && matchState && !matchState.over){ setTimeout(maybeLeaderLesson, 4000); return; }
  if(document.querySelector('.winloss-card, .starter-step, .dialogue-box')){ setTimeout(maybeLeaderLesson, 3000); return; }
  const d = getCardDefs()[pendingLeaderLesson] || {}; pendingLeaderLesson = null; pl1LeaderLessonWaitSave(null);
  const sawRule = !!loadDialogueFlags()[LEADER_RULE_FLAG]; setDialogueFlag(LEADER_RULE_FLAG, true);
  DIALOGUES.lesson_leaders = leaderLessonScript(d, sawRule);
  try{ playDialogue('lesson_leaders'); }catch(e){}
}
function loadCardDupsLifetime(){
  try{ const raw = localStorage.getItem(CARD_DUPS_LIFETIME_KEY); if(raw){ const obj = JSON.parse(raw); if(obj && typeof obj==='object') return obj; } }catch(e){}
  const seed = {}; let fed = {}; try{ fed = JSON.parse(localStorage.getItem('bramblewood_dups_fed_v1')||'{}') || {}; }catch(e){}
  Object.keys(myCardCopies).forEach(id=>{ const n = Math.max(0, (myCardCopies[id]||[]).length - 1) + Math.max(0, fed[id]|0); if(n) seed[id] = n; });
  try{ localStorage.setItem(CARD_DUPS_LIFETIME_KEY, JSON.stringify(seed)); }catch(e){}
  return seed;
}
function grantCardCopy(id, opts){
  if(!id) return;
  if(!myCardCopies[id]) myCardCopies[id] = [];
  if(myCardCopies[id].length || myUnlockedCardIds.has(id)) myCardDupsLifetime[id] = lifetimeDuplicates(id) + 1;
  const forcedShiny = !!(opts && typeof opts.shiny === 'boolean');
  const shiny = forcedShiny ? opts.shiny : Math.random() < SHINY_CHANCE;
  lastGrantWasShiny = shiny;
  const copy = {foil: !!(opts && opts.foil)};
  if(copy.foil && opts.finish && opts.finish !== 'auto') copy.finish = opts.finish;
  if(shiny) copy.shiny = true;
  try{ ensureCopyModel(); }catch(e){}
  if(copyModelReady){ copy.uid = newCopyUid(); copy.level = copyBaseLevelOf(id); }
  myCardCopies[id].push(copy);
  if(copyModelReady && copy.level > 0) try{ if(hatchlingIds().has(id)){ syncBestLevel(id); saveCardLevels(); } }catch(e){}
  saveCardCopies();
  if(shiny && !forcedShiny) setTimeout(()=>{ try{ const d = getCardDefs()[id]; showToast(TX('toast.shiny-your-new-came-out-shiny', {v1: d ? d.name : 'card'}), 'ok'); SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e){} }, 900);
}
function newCopyUid(){ return 'c' + Date.now().toString(36) + (copyUidSeq++).toString(36) + Math.floor(Math.random() * 1296).toString(36); }
function copyBaseDef(id){ return (typeof CARD_DEFS_BASELINE !== 'undefined' && CARD_DEFS_BASELINE[id]) || (typeof liveCards !== 'undefined' && liveCards[id]) || null; }
function copyBaseLevelOf(id){ return cardBaseLevel(copyBaseDef(id)); }
function copyOrder(id){ const a = myCardCopies[id] || []; return a.map((c, i)=> i).sort((x, y)=> copyLevel(id, a[y]) - copyLevel(id, a[x]) || copyFoilRank(a[y]) - copyFoilRank(a[x]) || x - y); }
function syncBestLevel(id){ const top = topCopyLevel(id); if(top < 0) return; if(top > 0 || myCardLevels[id] != null) myCardLevels[id] = top; }
function cloudCopiesOf(id){ const a = myCardCopies[id] || []; if(!a.length) return typeof myUnlockedCardIds !== 'undefined' && myUnlockedCardIds.has(id) ? [] : null;
  return copyOrder(id).slice(0, 200).map((i, k)=>{ const c = a[i], L = copyLevel(id, c), o = {u: c.uid, l: L}, fr = Math.min(L, c.free | 0);
    if(!k) o.v = 1; if(c.foil) o.f = c.finish || 1; if(c.shiny) o.s = 1; if(fr > 0) o.i = fr; return o; }); }
function isDevHost(){ try{ if(BW.packed) return false; const h = location.hostname; return location.protocol === 'file:' || h === 'localhost' || h === '127.0.0.1' || /\.local$/.test(h); }catch(e){ return false; } }
function adminAllowed(){ if((LAUNCH_BUILD || BW.packed  ) && !isDevHost()) return false; return isDevHost() || (typeof cloudCardAdmin !== 'undefined' && cloudCardAdmin === true); }
function applyCloudForgeTiers(r){ const ed = (r.deleted || !r.data) ? {} : (r.data.edits || {}); try{ localStorage.setItem(FORGE_TIER_EDITS_KEY, JSON.stringify(ed)); }catch(e){} applyForgeTierEdits(ed); }
function loadMyCharacter(){
  try{
    const raw = localStorage.getItem('bramblewood_arena_character');
    if(raw && CHARACTER_DEFS[raw]) return raw;
  }catch(e){}
  return 'castle';
}
function mapEnderNodeOf(mapId){ const m = CONQUEST_MAPS.find(x=> x.id===mapId); return m ? (m.nodes.find(n=> n.ender) || m.nodes.find(n=> n.kind==='boss' || n.kind==='finalboss') || null) : null; }
function castleLevelOf(id){ return Math.max(0, Math.min(CASTLE_LIMIT_MAX, (myCastleLevels && myCastleLevels[id])|0)); }
function loadJSONKey(k){ try{ return JSON.parse(localStorage.getItem(k)||'{}') || {}; }catch(e){ return {}; } }
function saveActiveDeckId(){ try{ localStorage.setItem('bramblewood_arena_active_deck', activeDeckId); }catch(e){} }
function deckGlobalsFromActive(){
  const d = getActiveDeck(); if(!d) return;
  myCharacterId = d.characterId || 'castle';
  myLeaderId = deckLeaderIdOf(d);
  try{ localStorage.setItem('bramblewood_arena_character', myCharacterId); localStorage.setItem('bramblewood_arena_leader', myLeaderId); }catch(e){}
}
function heroXpState(h){
  let L = Math.max(1, Math.min(HERO_MAX_LEVEL, (h && h.lvBase) | 0 || 1)), B = Math.max(0, Number(h && h.xpB) || 0), M = Math.max(0, Number(h && h.xpM) || 0);
  while(L < HERO_MAX_LEVEL){
    const s = heroXpSections(L);
    if(B < s.battle || M < s.materia) break;
    const oB = B - s.battle, oM = M - s.materia, fromM = Math.min(oM, s.either), needB = (s.either - fromM) / HERO_XP_EITHER_BATTLE;
    if(oB + 1e-9 < needB) break;
    B = Math.max(0, oB - needB); M = oM - fromM; L++;
  }
  if(L >= HERO_MAX_LEVEL) return {level: HERO_MAX_LEVEL, max: true, need: 0, into: 0, sec: null};
  const s = heroXpSections(L), fB = Math.min(B, s.battle), fM = Math.min(M, s.materia), oB = B - fB, oM = M - fM;
  const eM = Math.min(oM, s.either), eB = Math.min(s.either - eM, oB * HERO_XP_EITHER_BATTLE);
  const waitB = Math.max(0, oB - eB / HERO_XP_EITHER_BATTLE), waitM = Math.max(0, oM - eM);
  const into = fB + fM + eM + eB;
  return {level: L, max: false, need: s.need, into, sec: s, fill: {battle: fB, materia: fM, eitherM: eM, eitherB: eB}, wait: {battle: waitB, materia: waitM}};
}
function heroLevelOf(h){ const st = heroXpState(h); return {level: st.level, into: Math.floor(st.into), need: st.need}; }
function reloadCardSockets(){ try{ invalidateCardDefs(); }catch(e){} try{ const o = JSON.parse(localStorage.getItem(SOCKETS_KEY)||'{}'); myCardSockets = o && typeof o === 'object' ? o : {}; }catch(e){ myCardSockets = {}; } }
function copySocketGem(id, uid){ const m = myCardSockets[id]; const k = m && uid ? m[uid] : null; return k && gemValid(k) ? k : null; }
function socketGemByUid(uid){ if(!uid) return null; for(const id in myCardSockets){ const k = myCardSockets[id] && myCardSockets[id][uid]; if(k && gemValid(k)) return k; } return null; }
function loadMyProfile(){
  try{ const raw = localStorage.getItem('bramblewood_arena_profile'); if(raw) return JSON.parse(raw); }catch(e){}
  return null;
}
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
function liveFlipSeats(v, k){
  if(Array.isArray(v)) return v.map(x=> liveFlipSeats(x, k)); if(v && typeof v === 'object'){ const o = {}; Object.keys(v).forEach(q=>{ o[q] = liveFlipSeats(v[q], q); }); return o; }
  if(/side$/i.test(k)) return v === 'A' ? 'B' : v === 'B' ? 'A' : v; return /(pid|owner|winner|active)$/i.test(k) && (v === 1 || v === 2) ? 3 - v : v; }
function liveBoardTake(m, snapshot){
  const whole = p=> !!(p && p.hq && typeof p.hq.hp === 'number' && p.row && ['left', 'center', 'right'].every(s=> Array.isArray(p.row[s])) && ['hand', 'deck', 'graveyard', 'exile'].every(k=> Array.isArray(p[k])));
  if(!snapshot || !snapshot.players || !whole(snapshot.players[1]) || !whole(snapshot.players[2])) return false;
  [1, 2].forEach(i=>{ snapshot.players[i] = liveBound(snapshot.players[i], '', 0, 400, 999); snapshot.players[i].character = m.players[i].character; }); return true; }
function liveRoundBefore(m){ return m.mode === 'liveRanked' && m.liveRole === 'host' && liveMatchSub && m.forcedWinner == null ? JSON.stringify(liveStateOf(m, true)) : ''; }
function liveRoundEvents(list){
  const defs = getCardDefs(); if(!Array.isArray(list)) return [];
  return list.slice(0, LIVE_ROUND_EVENTS).map(ev=>{ if(!ev || typeof ev !== 'object' || Array.isArray(ev) || !/^[a-zA-Z0-9]{2,32}$/.test(ev.type) || ev.type === 'matchResult') return null;
    const e = liveBound(ev, '', 0, 24, 9999); Object.keys(e).forEach(k=>{ if(k[0] === '_') delete e[k]; });
    return Object.keys(e).some(k=> /defId$/i.test(k) && e[k] != null && !Object.prototype.hasOwnProperty.call(defs, e[k])) ? null : e; }).filter(Boolean); }
function liveCanWrite(){ return !!(sbClient && cloudUserId && LiveData.available!==false); }
function bwWhenLate(f, parts){ if(typeof bwLateIn !== 'function' || bwLateIn(parts)){ try{ f(); }catch(e){} } else setTimeout(()=> bwWhenLate(f, parts), 700); }
function expeditionRegisterSave(){ if(typeof BramblewoodRogue === 'undefined') return false;
  if(!PROGRESS_KEYS.includes(EXP_SAVE_KEY)) PROGRESS_KEYS.push(EXP_SAVE_KEY); PROGRESS_MERGE_KEYS[EXP_SAVE_KEY] = (...a)=> BramblewoodRogue.mergeSave(...a);
  if(typeof BramblewoodExProgress !== 'undefined'){ if(!PROGRESS_KEYS.includes(EXP_PROGRESS_KEY)) PROGRESS_KEYS.push(EXP_PROGRESS_KEY); PROGRESS_MERGE_KEYS[EXP_PROGRESS_KEY] = (...a)=> BramblewoodExProgress.mergeProgress(...a); }
  return true; }
function sf1ProgressMarkOf(uid, any){ let v = null; try{ v = JSON.parse(localStorage.getItem(SAVEFAST1_PROGRESS_KEY) || 'null'); }catch(e){} v = v || sf1Mem;
  return v && uid && v.uid === uid && typeof v.at === 'string' && v.at && (any || (v.k && !(v.x || []).some(n=> PROGRESS_KEYS.includes(n)))) ? v : null; }
function stackSync(){ try{
  const $ = id=> document.getElementById(id), dock = $('dialogueDock'), host = $('toastHost'), ban = $('signInBanner'), busy = stackBusy();
  if(host && host.firstElementChild) stackPlace(host);
  if(dock){ const under = busy || dlgResultsUp()  ; dock.classList.toggle('is-under', under); if(!under && !dock.classList.contains('is-tip')) stackPlace(dock, dock.querySelector('.dlg-lines')); }
  if(ban) ban.classList.toggle('is-under', busy || !!(dock && dock.querySelector('.dlg-line')) || !stackPlace(ban));
}catch(e){} }
function dlgDropStale(){ if(dlgStale && dlgStale()){ dialogueEpoch++; if(dialogueAdvance) dialogueAdvance(false); const dl = document.querySelector('#dialogueDock .dlg-lines'); if(dl) dl.replaceChildren(); } }
function s1lBusy(){ try{ return !!(storyWindowUp() || document.querySelector('#toastHost .toast')   || toastQ.some(q=> !q.tab || q.tab === currentTab)   || mapTitleHold() || window.__pl2MapReturnBusy || (matchState && !matchState.over) || (window.StoryUI && StoryUI.staging && StoryUI.staging()) || dialoguesPending.size); }catch(e){ return false; } }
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
function storyTwoKind(n){ return STORY2_SIZES[n] || ''; }
function storyTwoDue(){
  const fl = loadDialogueFlags(), done = new Set(loadConquestProgress().completed || []), mode = storyScenesMode();
  const won = (id, k)=> done.has(conquestNodeId(id, k)), at = [];
  for(const n of Object.keys(STORY2_SIZES).map(Number)){ const k = storyTwoKind(n); if(fl['s2:' + n]) continue; const id = mapIdAt(n), e = mapEnderNodeOf(id); if(!e) continue;
    if(won(id, e.key) || (k === 'small' && CONQUEST_MAPS.find(x=> x.id === id).nodes.filter(x=> won(id, x.key)).length >= 2)) at.push(n); }
  const n = !fl['s2:on'] || mode === 'off' ? 0 : at.filter(x=> mode === 'full' || storyTwoKind(x) === 'big').pop() || 0;
  if(!fl['s2:on']) setDialogueFlag('s2:on', true);
  at.forEach(x=>{ if(x !== n) setDialogueFlag('s2:' + x, 'old'); });
  return n;
}
function decorPos(mapId, key, fallback){
  const o = (mapLayoutOf(mapId)||{})[key];
  return (o && isFinite(o.x) && isFinite(o.y)) ? {x:+o.x, y:+o.y} : fallback;
}
function wayArtUrl(key){ const p = /^coop/.test(key) ? 'wayside/gauntlet' : WAY_ART[key] || 'wayside/' + key; return p.startsWith('wayside/') && !ART_V[p] ? '' : artUrl(p); }
function nodeMapNumber(node){
  if(node && node.shieldMap != null && node.shieldMap !== '' && Number.isFinite(Number(node.shieldMap))) return Math.max(0, Math.round(Number(node.shieldMap)));
  const m = mapOfNode(node); if(!m) return 0;
  if(m.shieldMap != null && Number.isFinite(Number(m.shieldMap))) return Math.max(0, Math.round(Number(m.shieldMap)));
  if(m.id === 'mtut' && node && typeof TUT_SIDE_GATE !== 'undefined' && TUT_SIDE_GATE[node.key] != null) return TUT_SIDE_GATE[node.key];
  const n = mapNumberOf(m.id); return n == null ? 0 : n;
}
function fightMapNumber(node){
  const no = nodeMapNumber(node), m = mapOfNode(node); if(!m || !m.sub || m.tower) return no;
  const parentNo = mapNumberOf(m.parent); return parentNo == null ? no : Math.max(no, parentNo + sideMapAhead(m));
}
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
function matchDarkLevel(m){ try{ const r = m && m.engine && m.conquestNode ? fightRules(m.conquestNode.mapId, findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId).node) : (m && m.arenaRuleset && m.arenaRuleset.rules) || null; return r && r.dark ? (r.dark === true ? 'dark' : r.dark) : null; }catch(e){ return null; } }
function markFieldRow(key){ if(matchState && (matchState.fxLib || matchState.mode === 'rogue'  )) return false;   const st = fieldRowsSeen(); if(st[key] != null) return false; st[key] = fightSerial(); try{ localStorage.setItem(FIELD_ROWS_KEY, JSON.stringify(st)); }catch(e){} return true; }
function volcanoBand(p){ p = Number(p)||0; return p <= 5 ? 'Very low' : p <= 15 ? 'Low' : p <= 30 ? 'Medium' : p < 60 ? '1 in 2' : 'High'; }
function matchFieldRulesBase(m){ try{ return m && m.mode === 'rogue' && m.rogue && m.rogue.rules ? m.rogue.rules   : m && m.conquestNode ? fightRules(m.conquestNode.mapId, findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId).node) : (m && m.raidFieldRules) || (m && m.arenaRuleset && m.arenaRuleset.rules) || null; }catch(e){ return null; } }
function bwDataApply(name){
  if(BW_DATA_LOADED[name]) return;
  const d = __BW_DATA[name];
  if(name === 'boss-splash'){}
  else if(name === 'card-notes') bwCardNotesApply(d);
  else if(name === 'admin-data' || name === 'pro-fights'){ const t = name === 'pro-fights' ? {PRO_SKIRMISHES} : bwAdminTables(); Object.keys(d).forEach(k=> Object.assign(t[k], d[k])); }
  else Object.assign(name === 'ref-decks' ? REF_DECK_SETS : SKILL_COSTS_TABLE, d);
  BW_DATA_LOADED[name] = true;
  if(name === 'skill-costs') SB_SC = null;
  if(name === 'admin-data'){ Object.assign(UI38_CONCEPTS, ui38BuildConcepts()); Object.keys(MAP_PICKS_BASE.maps || {}).forEach(top=>{ if(!ui37Picks[top]) ui37Picks[top] = ui37FileEntry(top); }); }
}
function artReviewEditorHTML(){ return ensureGroup("admin").then(()=> artReviewEditorHTML.apply(this, arguments)); }
function artRejectedIds(){ const defs = getCardDefs(); return Object.keys(defs).filter(id=> artReviewOf(defs[id])).sort((a, b)=> String(defs[a].name).localeCompare(String(defs[b].name))); }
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
function edEnemyShownDef(node, id){ return defAtShownLevel(id, edShownLevel(node, id)); }
function tentQuickCount(id, prev){
  if(deckCardView === 'compact') return false;
  const n = myDeckCounts[id] | 0; if((prev > 0) !== (n > 0)) return false;
  try{ if(Object.keys(deckLooksFor(id)).length) return false; const st = lookStock(id); if(st.shiny || Object.keys(st.skins || {}).length) return false; }catch(e){ return false; }
  const sel = (typeof CSS !== 'undefined' && CSS.escape) ? CSS.escape(id) : id;
  const chips = document.querySelectorAll(`#myDeckList .dchip[data-defid="${sel}"]:not([data-look])`); if(chips.length !== 1) return false;
  const tile = document.querySelector(`#myDeckPool .card-tile[data-defid="${sel}"]`), stack = tile && tile.closest('.pool-stack');
  const name = (getCardDefs()[id] || {}).name || id;
  edSetStackCount(chips[0], n, '×' + n); chips[0].title = `${name} ×${n}: click to add one, Shift+click to take one out`;
  if(stack){ const owned = ownedCopiesOf(id), used = neDeckUsed(id), full = neDeckFull(id); if(owned !== Infinity){ const left = Math.max(0, owned - used); edSetStackCount(stack, owned, `${left}/${owned}`); } stack.classList.toggle('is-spent', full); stack.classList.toggle('ne-full', full);
    const lc = stack.querySelector(':scope > .pg-limit'); if(lc){ const tmp = document.createElement('div'); tmp.innerHTML = deckLimitChipHTML(id, used); if(tmp.firstElementChild) lc.replaceWith(tmp.firstElementChild); } }
  try{ neFanRefresh(); }catch(e){}
  const badgeEl = document.getElementById('myDeckSizeBadge'); if(badgeEl) badgeEl.innerHTML = deckSizeBadgeHTML(myDeckCounts);
  ed2Mini();
  clearTimeout(tentQuickCount._t); tentQuickCount._t = setTimeout(()=>{ try{ refreshDeckHeroBanner(); }catch(e){} }, 250);
  return true;
}
function mpChanged(kind){ if(kind !== 'status') packIndexReset();   mpListeners.forEach(fn=>{ try{ fn(kind); }catch(e){} }); }
function mpTopOf(mapId){ const m = mpMapById(mapId); return m && m.sub ? m.parent : mapId; }
function mpIsSub(mapId){ const m = mpMapById(mapId); return !!(m && m.sub); }
function mpEntry(top){ const e = mapPoolEdits[top]; return mpClean(e && e.pool ? e.pool : ((MAP_POOLS_BASE || {}).maps || {})[top]); }
function mpMutate(){ return ensureGroup("admin").then(()=> mpMutate.apply(this, arguments)); }
function mapPoolMove(){ return ensureGroup("admin").then(()=> mapPoolMove.apply(this, arguments)); }
function awardXp(n, reason){
  if(!(n>0)) return;
  const x = loadXp(), before = levelFromXp(x.xp).level;
  x.xp += Math.round(n); saveXp(x);
  const after = levelFromXp(x.xp).level;
  if(rel3MomentOn()){ rel3Moment.xp += Math.round(n); if(after > before) rel3Moment.lvl = after; rel3PaintMoment(); refreshLevelBadge(); return; }
  if(rewardXpBarUp()){ try{ syncRewardXpBar(); }catch(e){} refreshLevelBadge(); return; }
  try{ fxHook('xpGain', Math.round(n), before, after); }catch(e){}
  if(after > before) dopaXpHookAt = performance.now();
  if(after > before) setTimeout(()=> showToast(TX('toast.level', {after, v2: reason ? ' — ' + reason : ''}), 'ok'), 400);
  refreshLevelBadge();
}
function rewardXpBarUp(){
  if(document.querySelector('.fxf-rcs, .pz-rw')) return true;
  const m = typeof matchState !== 'undefined' ? matchState : null;
  return !!(m && m.winner === 1 && m.xpBefore != null && !m.winModalDismissed && resultsShowXpBar(Object.assign({}, m, {over:true})));
}
function syncRewardXpBar(){
  const m = typeof matchState !== 'undefined' ? matchState : null; if(!resultsShowXpBar(m) || pl1XpOnMap(m)) return;
  const bar = document.querySelector('.winloss-card .wl-xp .fxf-xp'); if(!bar) return;
  const from = m.xpShown != null ? m.xpShown : m.xpBefore, to = loadXp().xp; if(!(to > from) && m.xpShown != null) return;
  const spec = xpBarSpec(from, to); spec.gainText = to > m.xpBefore ? TX('results.xp-gain', {n: Math.round(to - m.xpBefore)}) : '';
  m.xpShown = to;
  window.FX.F.xpBarFill(bar, spec, {calm: reducedMotion() || !fxAtLeast('med') || !hasGsap(), delay: m._xpBarFilled ? 0 : .7, sound: k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} }});
  m._xpBarFilled = true;
}
function xpMilestones(){
  const out = [];
  const prog = loadConquestProgress();
  (prog.completed||[]).filter(id=> !/tutorial/.test(id)).forEach(id=> out.push({id:'cq:'+id, xp:25, label:'First clear'}));
  (typeof CONQUEST_MAPS!=='undefined' ? CONQUEST_MAPS : []).forEach(m=>{ if(conquestMapCleared(m.id)) out.push({id:'map:'+m.id, xp:300, label:`Cleared ${m.name}`}); });
  if(loadTutorialDone()) out.push({id:'tutorial', xp:100, label:'Finished the tutorial'});
  const owned = Object.keys(myCardCopies||{}).filter(k=> (myCardCopies[k]||[]).length).length;
  [[10,150],[25,300],[50,600],[100,1000],[200,2000]].forEach(([n,xp])=>{ if(owned>=n) out.push({id:'col:'+n, xp, label:`Collected ${n} cards`}); });
  [[1550,300,'Heartwood'],[1650,600,'Elderwood'],[1800,1000,'Ironbark'],[2000,2000,'Moonwood'],[2200,3000,'Starwood']].forEach(([r,xp,t])=>{ if(rankAtLeastName(t)) out.push({id:'rank:'+r, xp, label:`Reached ${t}`}); });
  const st = loadLifetimeStats();
  STAT_MEDALS.forEach(m=>{ const t = medalTier(m.counter, st[m.counter]||0); for(let i=0;i<=t;i++) out.push({id:`medal:${m.counter}:${i}`, xp:[100,300,800,2000][i], label:`${MEDAL_NAMES[i]} medal`}); });
  if((st.abBestWins||0) >= 10) out.push({id:'ab:10', xp:500, label:'10 Autobattler wins in a run'});
  try{ const z = BramblewoodPuzzle.parse(localStorage.getItem(BramblewoodPuzzle.KEY)); BramblewoodPuzzle.fights().concat(BramblewoodPuzzle.rocks()  ).forEach(p=>{ const e = z.s[p.id]; if(!e) return; out.push({id:'c1:'+p.id, xp:50, label:'Puzzle solved'}); if(e.stars >= 3) out.push({id:'c1:'+p.id+':perfect', xp:25, label:'Perfect puzzle'}); }); }catch(e){}
  [15,20,30].forEach(n=>{ if((st.abBestWins||0) >= n) out.push({id:'ab:'+n, xp:250, label:`${n} Autobattler wins in a run`}); });
  return out;
}
function weekKey(d){ d = d || new Date(); const m = new Date(d.getFullYear(), d.getMonth(), d.getDate()); m.setDate(m.getDate() - ((m.getDay()+6)%7)); return 'W'+localDayKey(m); }
function loadQuestState(){
  let q = null; try{ q = JSON.parse(localStorage.getItem(QUESTS_KEY)||'null'); }catch(e){}
  q = q || {};
  const day = localDayKey(), week = weekKey();
  if(q.day!==day) { q.day = day; q.daily = {}; q.claimedDaily = []; q.dailyList = []; q.swapUsed = false; }
  if(q.week!==week){ q.week = week; q.weekly = {}; q.claimedWeekly = []; }
  q.daily = q.daily||{}; q.weekly = q.weekly||{}; q.claimedDaily = q.claimedDaily||[]; q.claimedWeekly = q.claimedWeekly||[];
  const before = JSON.stringify(q.dailyList||null); syncDailyNotices(q); if(JSON.stringify(q.dailyList) !== before) saveQuestState(q);
  return q;
}
function steamCheckProgress(){
  if(!(typeof window !== 'undefined' && window.bwDesktop && window.bwDesktop.steam)) return;
  try{ const st = loadLifetimeStats(); if((st.wins||0) >= 1) steamUnlock('FIRST_WIN'); if((st.wins||0) >= 100) steamUnlock('WINS_100'); if((st.raidDamage||0) > 0) steamUnlock('FIRST_RAID_HIT'); }catch(e){}
  try{ if(CONQUEST_MAPS.some(m=> conquestMapCleared(m.id))) steamUnlock('FIRST_MAP_CLEARED');
    if(conquestMapCleared(mapIdAt(5))) steamUnlock('MAP_5_CLEARED'); if(conquestMapCleared(mapIdAt(10))) steamUnlock('MAP_10_CLEARED'); if(conquestMapCleared(mapIdAt(20))) steamUnlock('MAP_20_CLEARED'); }catch(e){}
  try{ const tw = CONQUEST_MAPS.find(m=> m.id === 'tw'), f = tw ? dungeonFloorProgress(tw).done : 0;
    if(f >= 10) steamUnlock('SPIRE_FLOOR_10'); if(f >= 25) steamUnlock('SPIRE_FLOOR_25'); if(f >= 50) steamUnlock('SPIRE_FLOOR_50'); }catch(e){}
  try{ if(scaleTrailComplete()) steamUnlock('SCALE_TRAIL_COMPLETE'); }catch(e){}
}
function questsDoneNow(){ try{ const q = loadQuestState(), out = new Set();
  q.dailyList.forEach(x=>{ if(!q.claimedDaily.includes(x.id) && dailyNoticeProgress(q, x) >= x.goal) out.add('d:' + x.id); });
  visibleQuestTiers('weekly', q).forEach(t=> t.quests.forEach(x=>{ if(!q.claimedWeekly.includes(x.id) && (q.weekly[x.counter]||0) >= x.goal) out.add('w:' + x.id); }));
  return out; }catch(e){ return new Set(); } }
function errandProgressSnapshot(counter){ const out = {}; try{ if(!errandsOpen()) return out; loadErrands().active.forEach(x=>{ if(x.counter === counter) out[x.id] = errandProgress(x); }); }catch(e){} return out; }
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
function claimableErrandCount(){ try{ return loadErrands().active.filter(x=> errandProgress(x) >= x.goal).length; }catch(_){ return 0; } }
function loadPvpStdDecks(){ try{ return JSON.parse(localStorage.getItem(PVP_STD_DECKS_KEY)||'[]') || []; }catch(e){ return []; } }
function loadResumeSnapshot(){
  try{ const snap = JSON.parse(localStorage.getItem(RESUME_KEY)||'null'); if(!snap || !snap.players || !RESUMABLE_MODES.has(snap.mode)) return null;
    if(matchAlreadyResolved(snap.matchUid)){ clearResumeSnapshot(); return null; }
    if(snap.mode !== 'rogue'   && Date.now() - (snap.savedAt||0) > 3*24*3600*1000){ clearResumeSnapshot(); return null; } return snap; }catch(e){ return null; }
}
function tryResumeAbandonedMatch(){
  return false;
}
function undercroftTheme(f){
  const id = UNDERCROFT_THEMES[Math.floor((f - 1) / 3) % UNDERCROFT_THEMES.length], map = CONQUEST_MAPS.find(m=> m.id === id);
  if(!map || !map.nodes.length) return null;
  const elites = map.nodes.filter(n=> n.kind === 'elite'), boss = map.nodes.find(n=> n.kind === 'boss') || elites[elites.length - 1] || null;
  const el = elites[0] || boss || map.nodes[map.nodes.length - 1];
  return {key: map.id, name: map.name, icon: map.icon, deck: el.deck, rules: el.rules || null, bossDeck: boss ? boss.deck : null, bossRules: boss ? (boss.rules || null) : null};
}
function towerNeedsLumber(deck, defs){ let n = 0, sum = 0, big = 0, src = false;
  Object.entries(deck).forEach(([id, k])=>{ const d = defs[id]; if(!d) return; const c = d.cost||0; n += k; sum += k * c; if(c >= 3) big += k; if(isLumberSource(d)) src = true; });
  return !src && n > 0 && (big >= 3 || sum / n >= 2); }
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
function c13ApplyTexts(m){
  if(typeof TX !== 'function' || !m || m.id !== 'mdg') return;
  m.name = TX('map.c13-name'); m.blurb = TX('map.c13-blurb'); if(m.entry) m.entry.label = TX('map.c13-entry');
  const T = {'SK-1': ['map.c13-1-name', 'map.c13-1-flavor'], 'SK-2': ['map.c13-2-name', 'map.c13-2-flavor']};
  (m.nodes || []).forEach(n=>{ const t = T[n.key]; if(t){ n.name = TX(t[0]); n.flavor = TX(t[1]); } });
}
function persistNodeEdits(){ try{ localStorage.setItem(NODE_EDITS_KEY, JSON.stringify(nodeEdits)); }catch(e){} }
function ambushState(){ try{ return JSON.parse(localStorage.getItem(AMBUSH_KEY) || 'null') || {}; }catch(e){ return {}; } }
function hiddenSkirmishShown(h, progress, st){
  const id = conquestNodeId(h.map, h.node.key), done = (progress.completed||[]).includes(id), r = h.reveal || {};
  if(done) return true;
  if(typeof adminModeEnabled !== 'undefined' && adminModeEnabled) return true;
  if(matchState && matchState.conquestNode && matchState.conquestNode.mapId === h.map && matchState.conquestNode.nodeId === h.node.key) return true;
  const cleared = k=> (progress.completed||[]).includes(conquestNodeId(h.map, k));
  if(r.night) return nightOnClock() && (!r.after || cleared(r.after));
  if(st.found[h.node.key]) return true;
  if(r.curiosity) return !!loadDialogueFlags()['seen:' + r.curiosity];
  if(r.mapCleared) return conquestMapCleared(h.map);
  if(r.rankS) return cleared(r.rankS) && (progress.ranks||{})[conquestNodeId(h.map, r.rankS)] === 'S';
  return false;
}
function stripRuntimeNodeFields(o){ if(o && typeof o === 'object') Object.keys(o).forEach(k=>{ if(k.charAt(0) === '_') delete o[k]; }); return o; }
function jumperBeforeLinks(req, j){ if(j.linksAsWritten) return (Array.isArray(req) ? req : []).slice(); const r = (Array.isArray(req) ? req : []).map(k=> k === j.after ? j.node.key : k); return [...new Set(r.includes(j.node.key) ? r : r.concat([j.node.key]))]; }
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
function kindLabelOf(node, mapId){ const w = bossWordOf(node, mapId); return w ? BOSS_WORD_ICON[w] + ' ' + _t(w) : KIND_LABEL[node.kind] || node.kind || ''; }
function conquestDeckRevealed(map, node, progress){
  if(conquestDeckFree(map, node)) return true;
  if(node && node.pro) return true;
  return rankAtLeast(progress.ranks[conquestNodeId(map.id, node.key)], conquestDeckNeed(node));
}
function mfxSplitLayers(css){
  const out = []; let depth = 0, cur = '';
  for(const ch of css){ if(ch === '(') depth++; else if(ch === ')') depth--; if(ch === ',' && !depth){ out.push(cur.trim()); cur = ''; } else cur += ch; }
  if(cur.trim()) out.push(cur.trim()); return out;
}
function mountMapFx(canvas, map){
  try{ if(window.__bwMapFxStop) window.__bwMapFxStop(); }catch(e){}
  if(!canvas || !map) return;
  canvas.querySelectorAll(':scope > .map-fx-layer').forEach(e=> e.remove());
  const layout = document.getElementById('conquestLayout');
  const data = !map.endless && layout && layout.classList.contains('has-map-art') ? MAP_FX_SPOTS[map.id] : null;
  const layer = document.createElement('div'); layer.className = 'map-fx-layer'; layer.setAttribute('aria-hidden', 'true');
  const svg = canvas.querySelector(':scope > .map-trail-svg');
  if(svg && svg.nextSibling) canvas.insertBefore(layer, svg.nextSibling); else canvas.insertBefore(layer, canvas.firstChild);
  if(layout) layout.querySelectorAll(':scope > .map-sway-layer').forEach(e=> e.remove());
  const swayLayer = document.createElement('div'); swayLayer.className = 'map-sway-layer'; swayLayer.setAttribute('aria-hidden', 'true');
  if(layout) layout.insertBefore(swayLayer, layout.firstChild);
  const items = [];
  if(data){
    const addHit = (kind, x, y, w, h)=>{
      const el = document.createElement('span'); el.className = 'mfx-hit mfx-' + kind; el.dataset.mfxKind = kind; layer.appendChild(el);
      const it = {el, x, y, kind, w, h}; el._spot = it; items.push(it);
    };
    (data.c || []).forEach(p=> addHit('crystal', p[0], p[1]));
    (data.b || []).forEach(p=> addHit('bush', p[0], p[1]));
    (data.w || []).forEach(p=> addHit('water', p[0], p[1], p[2], p[3]));
    (data.t || []).forEach(p=> addHit('tree', p[0], p[1]));
    if(mfxSway()){
      const trees = (data.t || []).filter(p=> p[0] > 6 && p[0] < 94 && p[1] > 8 && p[1] < 92), step = Math.max(1, Math.ceil(trees.length / 14));
      trees.filter((_, i)=> i % step === 0).forEach((p, i)=>{
        const el = mfxPatch(swayLayer, 'mfx-sway', 12, 13), amp = 0.6 + ((i * 37) % 5) / 10;
        el.style.setProperty('--sw', amp.toFixed(2) + 'deg'); el.style.animationDuration = (4 + ((i * 53) % 31) / 10).toFixed(1) + 's'; el.style.animationDelay = '-' + (((i * 29) % 60) / 10).toFixed(1) + 's';
        items.push({el, x: p[0], y: p[1], kind: 'tree', patch: true});
      });
    }
  }
  let G = null;
  const place = ()=>{
    const g = mfxGeo(canvas); if(!g) return; G = g; layer._geo = g;
    if(!swayLayer._bgLayers){ const css = getComputedStyle(layout).backgroundImage || '', all = mfxSplitLayers(css), u = all.findIndex(l=> /url\(/.test(l)); swayLayer._bgLayers = u >= 0 ? all.slice(0, u + 1) : []; }
    items.forEach(it=>{
      if(it.patch){ if(!swayLayer._bgLayers.length){ it.el.style.display = 'none'; return; } mfxPlacePatch(swayLayer, it.el, g, it.x, it.y); return; }
      const cx = g.ax + it.x / 100 * g.dw, cy = g.ay + it.y / 100 * g.dh, tap = Math.max(30, 7 * g.s);
      const w = it.kind === 'water' ? Math.max(30, Math.min(220, it.w / 100 * g.dw * 0.8)) : tap, h = it.kind === 'water' ? Math.max(26, Math.min(140, it.h / 100 * g.dh * 0.8)) : tap;
      it.el.style.left = cx.toFixed(1) + 'px'; it.el.style.top = cy.toFixed(1) + 'px'; it.el.style.width = w.toFixed(1) + 'px'; it.el.style.height = h.toFixed(1) + 'px';
    });
  };
  place();
  const live = ()=> layer.querySelectorAll('.mfx-fx').length < 24;
  const fx = (cls, x, y, ms, css)=>{ const e = document.createElement('i'); e.className = 'mfx-fx ' + cls; e.style.left = x.toFixed(1) + 'px'; e.style.top = y.toFixed(1) + 'px'; if(css) Object.keys(css).forEach(k=> e.style.setProperty(k, css[k])); layer.appendChild(e); setTimeout(()=> e.remove(), ms); return e; };
  layer.addEventListener('click', e=>{
    const t = e.target.closest && e.target.closest('.mfx-hit'); if(!t || !t._spot) return;
    e.stopPropagation();
    const sp = t._spot, now = performance.now(); if(t._until && now < t._until) return; t._until = now + 320;
    const r = t.getBoundingClientRect(), C = (G || mfxGeo(canvas) || {C: canvas.getBoundingClientRect()}).C, vis = mfxVisual() && live();
    const cx = r.left + r.width / 2 - C.left, cy = r.top + r.height / 2 - C.top, px = e.clientX - C.left, py = e.clientY - C.top;
    if(sp.kind === 'crystal'){
      mfxPlay('crystalTing', t, 0.9 + Math.random() * 0.22, 'c:' + sp.x + ',' + sp.y);
      if(vis) for(let i = 0; i < 4; i++) fx('crystal-sparkle', cx + (Math.random() - 0.5) * 22, cy + (Math.random() - 0.5) * 22, 1100).style.animationDelay = (i * 0.08) + 's';
    } else if(sp.kind === 'water'){
      mfxPlay('waterPlop', t, 0.9 + Math.random() * 0.25, 'w:' + sp.x + ',' + sp.y);
      if(vis){ fx('mfx-ripple', px, py, 1000); fx('mfx-ripple r2', px, py, 1200); for(let i = 0; i < 3; i++) fx('mfx-drop', px, py, 800, {'--dx': ((i - 1) * 9 + (Math.random() - 0.5) * 5).toFixed(1) + 'px', '--dy': (-12 - Math.random() * 8).toFixed(1) + 'px'}); }
    } else if(sp.kind === 'bush' || sp.kind === 'tree'){
      const tree = sp.kind === 'tree';
      mfxPlay('bushRustle', t, tree ? 0.85 : null, (tree ? 't:' : 'b:') + sp.x + ',' + sp.y);
      if(vis && G && swayLayer._bgLayers && swayLayer._bgLayers.length){
        const p = mfxPatch(swayLayer, 'mfx-shake' + (tree ? ' mfx-tree-shake' : ''), tree ? 12 : 8, tree ? 13 : 7); mfxPlacePatch(swayLayer, p, G, sp.x, sp.y); setTimeout(()=> p.remove(), 520);
        for(let i = 0; i < 3; i++) fx('mfx-leaf', cx, cy, 900, {'--dx': ((i - 1) * 14 + (Math.random() - 0.5) * 6).toFixed(1) + 'px', '--dy': (-10 - Math.random() * 12).toFixed(1) + 'px'});
      }
    }
  });
  const fireSel = ':scope > .cave-fire.is-lit, :scope > .cave-fire.is-out, :scope > .map-campfire';
  const editing = ()=> canvas.classList.contains('layout-editing') || canvas.classList.contains('link-editing');
  const fireAt = (cx, cy)=>{
    let best = null, bd = 26;
    canvas.querySelectorAll(fireSel).forEach(f=>{ const r = (f.querySelector('.mcf-fire') || f).getBoundingClientRect(), d = Math.hypot(cx - (r.left + r.width / 2), cy - (r.top + r.height / 2)); if(d < bd){ bd = d; best = f; } });
    return best;
  };
  const onClick = e=>{
    if(editing() || (e.target.closest && e.target.closest('.map-node, .map-spot, .map-curio, [data-lkey], button, a, input, select, textarea, .map-pawn'))) return;
    const f = fireAt(e.clientX, e.clientY); if(!f) return;
    e.stopPropagation(); mfxFireToggle(f, canvas);
  };
  canvas.addEventListener('click', onClick, true);
  let hoverRaf = 0;
  const onMove = e=>{ if(e.pointerType && e.pointerType !== 'mouse') return; if(hoverRaf) return; hoverRaf = requestAnimationFrame(()=>{ hoverRaf = 0; canvas.classList.toggle('mfx-fire-hover', !editing() && !!fireAt(e.clientX, e.clientY)); }); };
  canvas.addEventListener('pointermove', onMove, {passive: true});
  let raf = 0; const kick = ()=>{ if(raf) return; raf = requestAnimationFrame(()=>{ raf = 0; if(!layer.isConnected) return; place(); }); };
  window.addEventListener('resize', kick); document.addEventListener('scroll', kick, {capture: true, passive: true});
  const iv = setInterval(()=>{ if(!layer.isConnected){ stop(); return; }
    if(document.hidden) return;
    if(document.body.dataset.tab !== 'play') return;
    if(layout && swayLayer.parentNode === layout && layout.firstChild !== swayLayer) layout.insertBefore(swayLayer, layout.firstChild);
    const g = mfxGeo(canvas); if(g && (!G || g.key !== G.key)) place(); }, 500);
  let mo = null, ro = null;
  try{ if(layout && typeof MutationObserver !== 'undefined'){ mo = new MutationObserver(()=>{ if(swayLayer.parentNode === layout && layout.firstChild !== swayLayer) layout.insertBefore(swayLayer, layout.firstChild); });
    mo.observe(layout, {childList: true}); } }catch(e){}
  try{ if(typeof ResizeObserver !== 'undefined'){ ro = new ResizeObserver(()=> kick()); if(layout) ro.observe(layout); ro.observe(canvas); } }catch(e){}
  function stop(){ clearInterval(iv); try{ if(mo) mo.disconnect(); if(ro) ro.disconnect(); }catch(e){} swayLayer.remove(); window.removeEventListener('resize', kick); document.removeEventListener('scroll', kick, true); canvas.removeEventListener('click', onClick, true); canvas.removeEventListener('pointermove', onMove); if(window.__bwMapFxStop === stop) window.__bwMapFxStop = null; }
  window.__bwMapFxStop = stop;
  return layer;
}
function nodeRewardTier(node, map){
  const base = node && (CONQUEST_NODE_REWARDS[node.kind] || CONQUEST_NODE_REWARDS[baseKind(node.kind)]); if(!base) return null;
  const o = (node && node.rewards) || {};
  const fcMap = (()=>{ try{ if(typeof FIRST_CLEAR_MAP_STEP === 'undefined' || typeof mapUnlockNumberOf !== 'function' || node.tower || node.pro || node.dungeonId) return 0;
    const mp = typeof map === 'string' ? (typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS.find(x=> x.id === map) : null) : (map || (typeof mapOfNode === 'function' ? mapOfNode(node) : null));
    if(!mp || mp.endless || mp.tower) return 0; const n = mapUnlockNumberOf(mp.id); return n > 0 ? n : 0; }catch(e){ return 0; } })();
  const pick = (k, f)=> (o[k] && o[k][f] != null && o[k][f] !== '') ? Math.max(0, Number(o[k][f])||0) : (k === 'first' && fcMap ? Math.round(base[k][f] * (1 + (FIRST_CLEAR_MAP_STEP[f] || 0) * fcMap)) : base[k][f]);
  if(node.tower) return {first:{gold:pick('first','gold'), dust:pick('first','dust')}, repeat:{gold:0, dust:0}};
  const dp = node.dungeonId && typeof dailyDungeonPay === 'function' && dailyDungeonPay(node.dungeonId), half = (k, v)=> typeof econScale === 'function' ? econScale('conquestRepeat', k, v) : v;
  if(dp) return {first:{gold:pick('first','gold') + (dp.gold||0), dust:pick('first','dust') + (dp.dust||0), blossoms: dp.blossoms||0}, repeat:{gold: dp.gold||0, dust: dp.dust||0, blossoms: dp.blossoms||0}, dungeonPay: true};
  if((node.kind === 'skirmish' || baseKind(node.kind || '') === 'skirmish') && !(o.repeat && Object.keys(o.repeat).some(f=> o.repeat[f] != null && o.repeat[f] !== ''))){
    let e = 1; try{ if(typeof nodeEnergyCost === 'function') e = Math.max(1, nodeEnergyCost(map || undefined, node) || 1); }catch(err){ e = 1; }
    return {first:{gold:pick('first','gold'), dust:pick('first','dust')}, repeat:{gold: half('gold', 8 * e), dust: half('dust', 2 * e)}, repeatEnergy: e};
  }
  return {first:{gold:pick('first','gold'), dust:pick('first','dust')}, repeat:{gold: half('gold', pick('repeat','gold')), dust: half('dust', pick('repeat','dust'))}};
}
function fitFirstClearLabels(){
  document.querySelectorAll('.cnp-rw.is-done').forEach(box=>{
    const lab = box.querySelector('.cnp-rw-label'); if(!lab || !box.offsetWidth) return;
    box.classList.remove('label-tick');
    if(lab.offsetWidth > box.offsetWidth * 0.8) box.classList.add('label-tick');
  });
}
function skirmDecksOf(ent){ const b = (ent && ent.bpro) || []; return b.length ? b : ((ent && ent.pro) || []); }
function skirmMapShowcase(mapId){
  try{ const defs = getCardDefs(), ids = (mpEntry(mpTopOf(mapId)).cards || []).filter(id=> defs[id] && !defs[id].token);
    ids.sort((a,b)=> (RARITY_TIER_BANDS.indexOf(defs[b].rarity||'common') - RARITY_TIER_BANDS.indexOf(defs[a].rarity||'common')) || (((defs[b].attack||0) + (defs[b].health||0)*0.5) - ((defs[a].attack||0) + (defs[a].health||0)*0.5)) || String(a).localeCompare(String(b)));
    return ids[0] || null; }catch(e){ return null; }
}
function refPlayActive(){ return !!adminModeEnabled && refPlayPrefs().on; }
function xrefKeyOf(entId){ return null; }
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
function proDeepLinkGo(){
  const key = proDeepLinkKey(); if(!key) return false;
  try{ history.replaceState(null, '', location.pathname + location.search); }catch(e){}
  if(!loadTutorialDone()){ showToast(TX('ui.pro-tutorial-first'), 'warn'); return false; }
  return pl2ProPreview(key);
}
function ui14ProSpots(map, positions, base, n, gate){
  const out = []; if(!map || !positions || !n) return out;
  const idx = {}; map.nodes.forEach((nd, i)=> idx[nd.key] = i);
  const segs = [], pts = gate ? [gate] : [];
  map.nodes.forEach((nd, i)=>{ const P = positions[i]; if(!P) return; pts.push(P); if(nd.ambush) return;
    const reqs = Array.isArray(nd.requires) ? nd.requires : (i > 0 ? [map.nodes[i-1].key] : []);
    reqs.forEach(k=>{ const j = idx[k]; if(j === undefined || map.nodes[j].ambush || !positions[j]) return; segs.push([positions[j], P]); }); });
  const segDist = (p, a, b)=>{ const dx = b.x - a.x, dy = b.y - a.y, L = dx*dx + dy*dy; let t = L ? ((p.x - a.x)*dx + (p.y - a.y)*dy) / L : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(p.x - (a.x + t*dx), p.y - (a.y + t*dy)); };
  const cands = []; [11, 14, 18, 23, 29].forEach(r=>{ for(let k = 0; k < 16; k++){ const a = k * Math.PI / 8 + (r % 2 ? Math.PI / 16 : 0); cands.push({x: base.x + Math.cos(a) * r, y: base.y + Math.sin(a) * r * 1.1}); } });
  const far = (a, b, pct)=> innerWidth < 768 ? Math.hypot((a.x - b.x) * (innerWidth - 36), (a.y - b.y) * Math.max(260, innerHeight - 340)) >= 5200 : Math.hypot(a.x - b.x, a.y - b.y) >= pct;
  for(let i = 0; i < n; i++){
    const pick = cands.find(c=> c.x >= 8 && c.x <= 92 && c.y >= 8 && c.y <= 90 && segs.every(s=> segDist(c, s[0], s[1]) >= 6) && pts.every(p=> far(c, p, 9)) && out.every(o=> !o || far(c, o, 8)));
    out.push(pick ? {x: +pick.x.toFixed(2), y: +pick.y.toFixed(2)} : null);
  }
  return out;
}
function hashStr(s){
  let h = 2166136261;
  for(let i=0;i<s.length;i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h>>>0);
}
function ambushOnRoad(map, pos){ const sp = ambushRoadSpot(map, pos); if(sp) pos[sp.index] = {x: sp.x, y: sp.y}; return pos; }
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
function isDailyDungeonMap(map){ return !!(map && map.endless && !map.tower); }
function unlockedDailyDungeons(progress){
  try{ progress = progress || loadConquestProgress();
    return DAILY_DUNGEONS.map(dd=> dd.mapId && CONQUEST_MAPS.find(m=> m.id === dd.mapId)).filter(m=> m && isDailyDungeonMap(m) && !m.preview && isMapUnlocked(m, progress));
  }catch(e){ return []; }
}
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
function rarityAtLeastRare(r){
  const d = RARITY_DEFS.find(x=> x.key === r), key = d ? (d.as || d.key) : 'common';
  return RARITY_DEFS.findIndex(x=> x.key === key) >= RARITY_DEFS.findIndex(x=> x.key === 'rare');
}
function swapMuchBetterOn(){ try{ return furthestMapReached() >= SWAP_MUCH_BETTER_FROM_MAP; }catch(e){ return false; } }
function swapClearlyBetter(d, o, opts){
  if(!d || !o || d.id === o.id || typeof d.attack !== 'number' || typeof o.attack !== 'number') return false;
  if(!(opts && opts.anyCost) && swapCostBracket(d) > swapCostBracket(o)) return false;
  if((+d.wait || 0) > (+o.wait || 0)) return false;
  const a = swapStrength(d), b = swapStrength(o); if(!(a > b)) return false;
  if(!(opts && opts.legacy) && swapMuchBetterOn()) return a - b >= Math.max(SWAP_MUCH_BETTER_MIN_GAIN, b * SWAP_MUCH_BETTER_MARGIN);
  return strictlyDominates(d, o) || a - b >= Math.max(1, b * SWAP_CLEAR_MARGIN);
}
function swapEligibleDef(d){ return !!(d && !d.token && !d.test && !d.hero && !d.isLeader && !isEggRewardCard(d)   && (!d.cardType || d.cardType === 'unit') && d.id !== 'wandering-traveller' && typeof d.attack === 'number' && (d.health || 0) > 0); }
function mapDockNode(map, visibleFlags, fogShown){
  const sel = map.nodes.find(n=> n.key === conquestSelectedNodeKey), ok = n=> n && mapUsesSheet(map, n);
  const idx = n=> map.nodes.indexOf(n);
  return ok(sel) && visibleFlags[idx(sel)] ? sel : mapNextNode(map, visibleFlags, fogShown);
}
function renderConquestSubTab(body){
  if(body && !body.isConnected) return;
  healTutorial2Flag(); rel2TellMurgle();
  try{ if(!matchState) resumeLastMap(); }catch(e){} rel2FirstMapHint();
  if(!loadTutorial2Done() && !(typeof conquestLayoutEdit !== 'undefined' && conquestLayoutEdit) && conquestSelectedMap !== 'mtut') conquestSelectedMap = 'mtut';
  { const hid = CONQUEST_MAPS.find(m=> m.id === conquestSelectedMap); if(hid && dungeonHiddenFromPlayer(hid)) conquestSelectedMap = hid.parent || 'm1';
    if(!hid && c13IsAdminMap(conquestSelectedMap)) conquestSelectedMap = 'm1'; }
  { const id = conquestSelectedMap; setTimeout(()=>{ if(id === conquestSelectedMap) bossSplashFetch(id); }, 1500); }
  if(loadTutorial2Done() && !matchState) healMapProgress();
  dlgDropStale();
  setTimeout(maybeOfferDeckSwap, 600);
  setTimeout(fix8AutoCamp, 900);
  setTimeout(raidgateOpen, 1000);
  grantClearedBossLeaders();
  if(!matchState) document.body.classList.add('conquest-full');
  document.querySelectorAll('.cnp-rw-zoom').forEach(z=> z.remove());
  const progress = ensureTutorialMarkersComplete(loadConquestProgress());
  { try{ refreshHiddenSkirmishes(); }catch(e){} try{ applyJumperSkirmishes(); }catch(e){}
    const selMap = CONQUEST_MAPS.find(m=> m.id === conquestSelectedMap);
    const pops = selMap && isMapUnlocked(selMap, progress) ? HIDDEN_SKIRMISHES.filter(h=> h.map === selMap.id && hiddenJustRevealed(h.node.key) && selMap.nodes.some(n=> n.key === h.node.key)) : [];
    pops.forEach(h=> hiddenPopNow.add(h.node.key));
    if(pops.length){ setTimeout(()=> hiddenPopNow.clear(), 2600); markHiddenPopped(pops.map(h=> h.node.key)); pops.forEach((h, i)=> setTimeout(()=>{ try{ showToast(TX('toast.hidden-skirmish-found', {v1: h.node.icon, v2: h.node.name, v3: h.node.code}), 'ok'); SoundKit.nodeUnlock(); }catch(e){} }, 700 + i*600)); } }
  const wrapEl = document.getElementById('appWrap');
  if(wrapEl) wrapEl.classList.remove('wide-map');
  const prevMain = body.querySelector('.conquest-main');
  const keepScroll = prevMain ? prevMain.scrollTop : null, keepPage = window.scrollY;
  const sameMapRerender = !!(prevMain && prevMain.dataset.mapId && prevMain.dataset.mapId === conquestSelectedMap);
  const loadTok = ++conquestMapLoadToken, loadAlive = ()=> loadTok === conquestMapLoadToken;
  setTimeout(()=>{ const nm = body.querySelector('.conquest-main'); if(nm && keepScroll != null) nm.scrollTop = keepScroll; if(Math.abs(window.scrollY - keepPage) > 2) window.scrollTo(0, keepPage); }, 0);
  const worldOpen = worldRevealed();
  if(worldOpen && !loadDialogueFlags()['world_revealed_toast'] && !adminModeEnabled){ setDialogueFlag('world_revealed_toast', true); setTimeout(()=>{ try{ showToast(TX('toast.the-world-opens-up-every-map'), 'ok', {tab: 'play'});     SoundKit.mapOpen(); }catch(e){} }, 600); }
  document.body.classList.toggle('world-hidden', !worldOpen);
  document.body.classList.toggle('cq-opening', !loadTutorial2Done() && conquestSelectedMap==='m1' && !adminModeEnabled);
  body.innerHTML = `
    <div class="conquest-layout ${worldOpen ? '' : 'world-hidden'} ${(!loadTutorial2Done() && (conquestSelectedMap==='m1' || conquestSelectedMap==='mtut')) ? 'is-opening' : ''}" id="conquestLayout">
      <div class="conquest-maps" id="conquestMapList"></div>
      <div class="conquest-main" id="conquestMain"></div>
    </div>
    <div class="conquest-tooltip" id="conquestTooltip" hidden></div>
    <button type="button" class="conquest-fight-fab" id="conquestFightFab" hidden>⚔️ Fight</button>`;
  const listEl = document.getElementById('conquestMapList');
  const firstLocked = mainConquestMaps().find(m=> !isMapUnlocked(m, progress));
  const selMain = (CONQUEST_MAPS.find(m=> m.id===conquestSelectedMap)||{}).sub ? CONQUEST_MAPS.find(m=> m.id===conquestSelectedMap).parent : conquestSelectedMap;
  listEl.innerHTML = mainConquestMaps().filter(m=> isMapUnlocked(m, progress)).map(map=>{
    const fightable = map.nodes.filter(n=> n.kind!=='raidboss' && n.kind!=='tutorial');
    const doneN = fightable.filter(n=> progress.completed.includes(conquestNodeId(map.id, n.key))).length;
    const cleared = doneN===fightable.length;
    const num = mapNumberOf(map.id), tip = cleared ? TX('ui.u3-map-chip-tip-cleared', {n: num, name: map.name}) : TX('ui.u3-map-chip-tip', {n: num, name: map.name, done: doneN, total: fightable.length});
    const tn = tierNum(num);
    return `<div class="conquest-map-item tier-${tn} ${map.id===selMain?'selected':''}${cleared ? ' is-cleared' : ''}" data-mapid="${map.id}" role="button" tabindex="0" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}" data-band="${mapBandStyle(num).includes('-fg') ? 'fg' : ''}" style="${mapBandStyle(num)}">
      <div class="cmi-num" aria-hidden="true">${num == null ? '' : num}</div><div class="cmi-ico">${map.icon}</div>${cleared ? '<i class="cmi-tick" aria-hidden="true">✓</i>' : ''}
      <div class="cmi-body"><div class="cmi-name">${map.name}</div><div class="cmi-sub">${cleared ? '✓ Cleared' : `${doneN}/${fightable.length} cleared`}</div></div>
    </div>`;
  }).join('') + (firstLocked ? (()=>{ const num = mapNumberOf(firstLocked.id), tip = (()=>{ try{ return mapLockReason(firstLocked, progress); }catch(e){ return TX('ui.u3-map-chip-tip-locked', {n: num, name: firstLocked.name}); } })();
    return `<div class="conquest-map-item locked next-locked" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}"><div class="cmi-num" aria-hidden="true">${num == null ? '' : num}</div><div class="cmi-ico">🔒</div><div class="cmi-body"><div class="cmi-name">Next: ${escapeHtml(firstLocked.name)}</div><div class="cmi-sub">Locked</div></div></div>`; })() : '');
  listEl.insertAdjacentHTML('afterbegin', `<div class="conquest-map-item world-chip ${conquestWorldView?'selected':''}" id="conquestWorldChip" role="button" tabindex="0" title="See every map at once" aria-label="${escapeAttr(TX('ui.u3-map-chip-world'))}" data-band="" style="--band:#4f9fe0; --band-mix:30%;"><div class="cmi-ico">🧭</div><div class="cmi-body"><div class="cmi-name">World</div><div class="cmi-sub">All maps</div></div></div>`);
  { const wc = document.getElementById('conquestWorldChip'); const go = ()=> openConquestWorld(body);
    wc.addEventListener('click', go); wc.addEventListener('keydown', e=>{ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); go(); } }); }
  if(conquestWorldView) listEl.querySelectorAll('.conquest-map-item.selected:not(.world-chip)').forEach(el=> el.classList.remove('selected'));
  if(window.__cqListScroll){ listEl.scrollTop = window.__cqListScroll.top; if(window.__cqListScroll.left) listEl.scrollLeft = window.__cqListScroll.left; } listEl.addEventListener('scroll', ()=>{ window.__cqListScroll = {top: listEl.scrollTop, left: listEl.scrollLeft}; }, {passive:true});
  try{ u3FitMapStrip(); u3WireChipPeek(listEl); requestAnimationFrame(u3FitMapStrip); }catch(e){}
  listEl.querySelectorAll('[data-mapid]').forEach(el=>{
    const go = ()=>{ if(conquestWorldView){ conquestWorldView = false; conquestSelectedMap = el.getAttribute('data-mapid'); conquestSelectedNodeKey = null; renderConquestSubTab(body); return; } conquestPanTo(el.getAttribute('data-mapid'), body, progress); };
    el.addEventListener('click', go);
    el.addEventListener('keydown', e=>{ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); go(); } });
  });
  const mainEl = document.getElementById('conquestMain');
  const map = CONQUEST_MAPS.find(m=>m.id===conquestSelectedMap) || CONQUEST_MAPS[0];
  const layoutEl = document.getElementById('conquestLayout');
  if(layoutEl) layoutEl.className = mapStageClass(map.id);
  if(conquestWorldView){ document.body.classList.remove('cq-trail-on'); if(layoutEl) layoutEl.className = 'conquest-layout is-world'; renderConquestWorld(mainEl, body, progress); return; }
  conquestParallaxMount(layoutEl, map);
  if(!isMapUnlocked(map, progress) && !(adminModeEnabled && map.endless) && !(adminModeEnabled && pl2ProNodeOn(map, conquestSelectedNodeKey))){
    const backTo = mainConquestMaps().filter(m=> isMapUnlocked(m, progress)).pop() || CONQUEST_MAPS[0];
    mainEl.innerHTML = `<div class="empty-hint pg-locked-map"><p>🔒 ${escapeHtml(mapLockReason(map, progress))}</p><button type="button" class="btn small" id="pgLockedBack">${escapeHtml(TX('ui.pg-lock-back', {map: backTo.name}))}</button></div>`;
    { const b = document.getElementById('pgLockedBack'); if(b) b.onclick = ()=>{ conquestSelectedMap = backTo.id; conquestSelectedNodeKey = null; renderConquestSubTab(body); }; }
    cqMapPillMount(mainEl, `🗺️ ${map.name}`);
    return;
  }
  const trailOn = mapTrailOn(map);
  let positions = trailOn ? mapTrailPositions(map, mapNodePositions(map)) : mapNodePositions(map);
  const visibleFlags = map.nodes.map((n,i)=> isNodeVisible(map, n, i, progress));
  const fogBoss = mapBossNode(map), isDone = n=> progress.completed.includes(conquestNodeId(map.id, n.key));
  const fogAvail = new Set(trailOn ? map.nodes.filter((n,i)=> visibleFlags[i] && !isDone(n) && n.kind !== 'tutorial' && !n.secret && !(n.chance > 0)).map(n=> n.key) : []);
  const fogged = map.nodes.map((n,i)=> trailOn && !visibleFlags[i] && !isDone(n) && n !== fogBoss && !n.secret && !n.ambush && !(n.chance > 0) && n.kind !== 'tutorial' && !(Array.isArray(n.requires) && n.requires.some(k=> fogAvail.has(k))));
  const fogN = fogged.filter(Boolean).length;
  const gateNx = map.id === 'm1' && !loadTutorial2Done() ? null : mapGateNext(map), gateTo = gateNx && (!fogN || isMapUnlocked(gateNx, progress)) ? gateNx : null, gateFrom = gateTo ? Math.max(0, map.nodes.indexOf(mapEnderNodeOf(map.id))) : 0;
  if(gateTo) positions = positions.concat(mapGatePos(positions.concat(FEATURE_SPOTS.filter(x=> x.map === map.id).map(x=>{ const a = positions[map.nodes.findIndex(n=> n.key === spotAfter(x))]; return a && {x: a.x + 5, y: a.y - 27}; })).filter(Boolean), positions[gateFrom]));
  if(!conquestLayoutEdit && !map.endless && map.id !== 'mtut' && !(map.id === 'm1' && !loadTutorial2Done())) positions = mapCentred(positions, i=> !fogged[i] && !(trailOn && map.nodes[i] === fogBoss));
  if(!trailOn && !conquestLayoutEdit && !map.endless && innerWidth < 768) positions = mapSpread(positions, innerWidth - 36, Math.max(260, innerHeight - 340));
  const genDecor = generatedMapDecor(map, positions);
  const gateAt = gateTo ? positions.pop() : null, gateOpen = !!gateTo && isMapUnlocked(gateTo, progress);
  const gateFresh = gateOpen && !matchState && !reducedMotion() && fxLevel() !== 'none' && !loadDialogueFlags()['gate:' + gateTo.id] && !gateTo.nodes.some(n=> progress.completed.includes(conquestNodeId(gateTo.id, n.key))) && !(localStorage.getItem('bramblewood_maps_opened') || '').includes('"' + gateTo.id + '"');
  const nodeIndexByKey = {}; map.nodes.forEach((n,i)=>{ nodeIndexByKey[n.key]=i; });
  const edgeLines = [], trailGrads = [];
  const tutPhase = map.id === 'm1' && !loadTutorial2Done() && !conquestLayoutEdit;
  const tutIdx = map.nodes.findIndex(n=> n.key === 'tutorial2'), tutPos = tutIdx >= 0 ? positions[tutIdx] : null;
  const revealSet = (()=>{ try{ return new Set(JSON.parse(localStorage.getItem(MAP_REVEALED_KEY)||'[]')); }catch(e){ return new Set(); } })();
  if(!revealSet.size){ try{ const pr0 = progress; CONQUEST_MAPS.forEach(mm=>{ if(mm.id !== map.id && mm.nodes.some(nn=> pr0.completed.includes(conquestNodeId(mm.id, nn.key)))) revealSet.add(mm.id); }); }catch(e){} }
  const tutZoomOut = !tutPhase && !conquestLayoutEdit && !map.endless && !map.sub && !revealSet.has(map.id) && !revealSet.has('*') && !(typeof matchState !== 'undefined' && matchState && !matchState.over);
  if(tutZoomOut){ revealSet.add(map.id); try{ localStorage.setItem(MAP_REVEALED_KEY, JSON.stringify([...revealSet])); }catch(e){} }
  const zoomAt = tutPhase ? tutPos : (()=>{ const k = map.nodes.findIndex(nn=> nn.kind!=='tutorial' && !progress.completed.includes(conquestNodeId(map.id, nn.key))); return positions[k >= 0 ? k : 0] || tutPos; })();
  map.nodes.forEach((n,i)=>{
    if(tutPhase && n.kind!=='tutorial') return;
    if(n.kind==='tutorial' && n.stage===2 && !loadTutorialDone()) return;
    if(tutSideNodeHidden(map, n)) return;
    if(n.ambush) return;
    const reqs = Array.isArray(n.requires) ? n.requires : (i>0 ? [map.nodes[i-1].key] : []);
    reqs.forEach(reqKey=>{
      const j = nodeIndexByKey[reqKey];
      if(j===undefined || map.nodes[j].ambush) return;
      if(fogged[j] || fogged[i]) return;
      const A = positions[j], B = positions[i], geo = mapRoadGeom(map, positions, j, i), blocked = geo.blocked;
      let cls = nodeNeedsAllLinks(n) && reqs.length > 1 ? 'is-all' : '';
      const va = visibleFlags[j], vb = visibleFlags[i];
      let st = '';
      if(!va && !vb) cls += ' is-dark';
      else if(va !== vb){ const gid = `trl-${map.id}-${j}-${i}`, from = va ? A : B, to = va ? B : A;
        trailGrads.push(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}"><stop offset="0" class="trl-on"/><stop offset=".35" class="trl-on"/><stop offset="1" class="trl-off"/></linearGradient>`);
        st = ` style="stroke:url(#${gid})"`; cls += ' is-half'; }
      if(hiddenPopNow.has(n.key) || hiddenPopNow.has(map.nodes[j].key)) cls += ' trail-pop';
      cls = cls.trim();
      if(trailOn){ const d = n === fogBoss || skirmishCode(map.id, n.key) === AMBUSH_AT ? `M ${A.x} ${A.y} L ${B.x} ${B.y}` : trailCurve(A, B, map.id + n.key + map.nodes[j].key); edgeLines.push(`<path ${cls ? `class="${cls}" ` : ''}${st} data-a="${map.nodes[j].key}" data-b="${n.key}" d="${d}" />`); }
      else if(blocked){ const cx = geo.cx, cy = geo.cy;
        edgeLines.push(`<path class="${cls} is-curve"${st} data-a="${map.nodes[j].key}" data-b="${n.key}" d="M ${A.x} ${A.y} Q ${cx.toFixed(2)} ${cy.toFixed(2)} ${B.x} ${B.y}" />`); }
      else edgeLines.push(`<line ${cls ? `class="${cls}" ` : ''}${st} data-a="${map.nodes[j].key}" data-b="${n.key}" x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" />`);
    });
  });
  if(gateTo) edgeLines.push(`<path${gateOpen ? '' : ' class="is-dark"'} data-b="gate" d="${trailCurve(positions[gateFrom], gateAt, map.id + 'gate')}" />`);
  mainEl.className = 'conquest-main' + (map.endless && map.axis === 'x' ? ' endless-x-main' : '') + (map.endless && map.axis !== 'x' ? ' endless-y-main' : '');
  mainEl.dataset.mapId = map.id;
  { const lay = mainEl.parentElement; if(lay){ lay.querySelectorAll(':scope > .season-veil').forEach(v=> v.remove()); lay.insertAdjacentHTML('beforeend', `<div class="season-veil season-${currentSeason()}" aria-hidden="true"></div>`); if(getComputedStyle(lay).position==='static') lay.style.position = 'relative'; } }
  const fogShown = map.nodes.map((n,i)=> ({n, i})).filter(o=> !fogged[o.i] && !isDone(o.n) && o.n.kind !== 'tutorial' && !o.n.secret && !(o.n.chance > 0) && o.n !== fogBoss);
  const fogEdge = fogN && fogShown.length ? Math.min(...map.nodes.map((n,i)=> !fogged[i] && n !== fogBoss && !n.secret && !(n.chance > 0) && n.kind !== 'tutorial' ? positions[i].y : 100)) - 8 : 0;
  const fogNext = fogShown.find(o=> visibleFlags[o.i]) || fogShown[0];
  if(conquestFogSeen[map.id] > fogN) conquestFogLift[map.id] = Date.now() + 900; conquestFogSeen[map.id] = fogN;
  const fogLift = (conquestFogLift[map.id] || 0) > Date.now();
  const fogHTML = fogEdge > 6 ? `<div class="map-fog${fogLift ? ' is-lifting' : ''}" id="mapFog" style="height:${fogEdge.toFixed(1)}%" aria-hidden="false"><span class="map-fog-tag">${escapeHtml(TX('ui.uiux1d2-fog', {name: fogNext ? fogNext.n.name : ''}))}</span></div>` : '';
  mainEl.innerHTML = `<button type="button" class="conquest-world-btn" id="conquestWorldBtn" aria-label="World map" title="World map — every map at once">🧭</button>${adminModeEnabled ? `<button type="button" class="conquest-admin-btn ${conquestAdminBarOpen ? 'is-on' : ''}" id="conquestAdminBtn" aria-pressed="${conquestAdminBarOpen}" title="Admin tools for this map">🚨</button>` : ''}${''  }<button type="button" class="conquest-home-btn" id="conquestHomeBtn" aria-label="${escapeAttr(TX('ui.back-to-home'))}" title="${escapeAttr(TX('ui.back-to-home'))}"><span class="tab-emoji" aria-hidden="true">🌰</span></button>${''  }<button type="button" class="conquest-fs-btn" id="conquestFsBtn" aria-label="${document.body.classList.contains('conquest-immersive') ? 'Exit full screen' : 'Full-screen map'}" title="${document.body.classList.contains('conquest-immersive') ? 'Exit full screen (Esc)' : 'Full-screen map'}">${document.body.classList.contains('conquest-immersive') ? '✕' : '⛶'}</button>${mapHeadlineHTML(map)  }
    ${adminModeEnabled && (conquestAdminBarOpen || conquestLayoutEdit || conquestLinkEdit) ? mapLayoutToolbarHTML(map) : ''}
    ${tutPhase || conquestLayoutEdit ? '' : mapBossHTML(map, progress, visibleFlags)  }
    <div class="conquest-map-canvas${trailOn ? ' trail-b1' : ''} ${conquestLayoutEdit&&adminModeEnabled?'layout-editing'+(mapLayoutGrid?' ml-grid':''):''} ${tutPhase || tutZoomOut ? 'tut-zoom' : ''} ${map.endless ? 'endless-map' + (map.axis === 'x' ? ' endless-x' : '') : ''}" id="conquestCanvas" style="${map.endless ? (map.axis === 'x' ? `width:${map.nodes.length * 96}px;` : `min-height:${map.nodes.length * 86}px; --endless-h:${map.nodes.length * 86}px;`) : ''}${conquestLayoutEdit&&adminModeEnabled&&mapLayoutGrid?`--grid-step:${mapLayoutGrid}%;`:''}${zoomAt && (tutPhase || tutZoomOut) ? `--tut-x:${zoomAt.x}%; --tut-y:${zoomAt.y}%;` : ''}">
      <svg class="map-trail-svg" viewBox="0 0 100 100" preserveAspectRatio="none">${trailGrads.length ? `<defs>${trailGrads.join('')}</defs>` : ''}${edgeLines.join('')}</svg>
      ${mapDecorHTML(map.id)}
      ${tutPhase ? '' : mapSpotsHTML(map, positions, progress)}
      ${(map.id==='m1' && !loadTutorial2Done()) ? '' : `${map.id==='m1' ? mapWellHTML() : ''}${map.id==='m2' ? mapCaveHTML() : ''}${map.id==='mn' ? mapCampfireHTML() : ''}${map.id==='md' ? mapSkullHTML() : ''}${mapCuriositiesHTML(map)}`}${tutPhase ? '' : proMapNodesHTML(map, positions, gateAt)}${tutPhase ? '' : `${freePackCourierHTML(map, positions)}${subMapEntrancesHTML(map, progress)}${subMapExitHTML(map, positions)}${wandererMapHTML(map, positions)}`}
      ${genDecor.map(d=> `<span class="map-decor map-decor-emoji ${d.cls}" style="left:${d.x.toFixed(1)}%; top:${d.y.toFixed(1)}%; font-size:${d.size}px;${d.rot?` transform:translate(-50%,-50%) rotate(${d.rot}deg);`:''}">${d.emoji}</span>`).join('')}
      ${map.nodes.map((node,i)=>{
        const id = conquestNodeId(map.id, node.key);
        const done = progress.completed.includes(id);
        const visible = visibleFlags[i];
        const pos = positions[i];
        const style = `left:${pos.x}%; top:${pos.y}%;`;
        if(fogged[i] || (trailOn && node === fogBoss)) return '';
        if(node.kind!=='tutorial' && tutPhase) return '';
        if(tutSideNodeHidden(map, node)) return '';
        if(node.kind==='tutorial'){
          const t2 = node.stage === 2, tDone = t2 ? loadTutorial2Done() : loadTutorialDone();
          if(t2 && !loadTutorialDone()) return '';
          return `<button type="button" data-lkey="${node.key}" aria-label="${escapeAttr(node.name + (tDone ? ', cleared' : ''))}" class="map-node kind-skirmish kind-base-skirmish kind-tutorial ${tDone?'done':'is-next'} ${node.key===conquestSelectedNodeKey?'selected':''}" style="${style}" data-nodekey="${node.key}" title="${escapeAttr(node.name)}">
            <span class="map-node-ico">${node.icon}</span><span class="map-node-code" aria-hidden="true">${skirmishCode(map.id, node.key)}</span></button>`;
        }
        if(!visible){
          const ambLock = ambushLocksNode(map, node);
          const gate = ambLock ? AMBUSH_AT : tutSideNodeGated(map, node) ? tutSideGateFightCode(node) : '', gateTxt = ambLock ? TX('ui.map-ambush-blocks') : gate ? `Defeat ${gate} to unlock this` : '';
          return `<div class="map-node map-node-hidden${ambLock ? ' is-ambush-locked' : ''}${node.secret ? ' is-secret' + (hiddenPopNow.has(node.key) ? ' secret-pop' : '') : ''}${gate ? ' is-gated' : ''}" data-lkey="${node.key}" role="img" aria-label="${escapeAttr(gateTxt || 'Locked skirmish')}" style="${style}" title="${escapeAttr(gateTxt || 'Locked — clear the previous skirmish on this trail first')}">
            <span class="map-node-ico map-node-ico-locked">${node.icon}</span><span class="map-node-lock">🔒</span>${gate ? `<span class="map-node-code" aria-hidden="true">${skirmishCode(map.id, node.key)}</span><span class="map-node-gate" aria-hidden="true">${escapeHtml(gateTxt)}</span>` : ''}
            ${trailOn ? `<span class="map-node-tag" aria-hidden="true">${escapeHtml(stopTag(map, node))}</span>` : ''}
          </div>`;
        }
        return `<button type="button" data-lkey="${node.key}" aria-label="${escapeAttr(node.name+' — '+kindLabelOf(node, map.id)+(done?', cleared':''))}" class="map-node kind-${node.kind} kind-base-${baseKind(node.kind)} ${node.secret ? 'is-secret' + (hiddenPopNow.has(node.key) ? ' secret-pop' : '') : ''} ${node.ambush ? 'is-ambush is-floating foe-' + (node.faction === 'hummingbirds' ? 'humming' : 'otter') + (ambushState().justPopped ? ' ambush-pop' : '') : ''} ${node.jumper ? 'is-jumper jumper-' + (node.entrance || 'meteor') : ''} ${flairLairNode(map, node) ? 'is-lair-final' : ''} ${done?'done':''}${done && node.tower ? ' is-free-replay' : ''  } ${node.key===conquestSelectedNodeKey?'selected':''}" style="${style}" data-nodekey="${node.key}">
          ${mapStopFaceHTML(map, node, progress, done)  }${vis3NodeFrameHTML(node)  }${flairLairNode(map, node) ? flairLairNodeHTML()   : ''}${(()=>{ const sn = scaleNodeAt(map.id, node.key); if(!sn) return ''; const f = loadDialogueFlags(); if(f[scaleFlagKey(sn)]) return '<span class="map-node-scale is-found" title="You found the Dragon Scale here" aria-hidden="true">🐉</span>'; return scalesFound().length ? '<span class="map-node-scale" title="' + escapeAttr(TX('ui.rw-glint')) + '" aria-hidden="true"></span>' : ''; })()}${KIND_GLYPH[node.kind] ? `<span class="map-node-kind" title="${escapeAttr(KIND_LABEL[node.kind]||'')}" aria-hidden="true">${KIND_GLYPH[node.kind]}</span>` : ''}<span class="map-node-code" aria-hidden="true">${skirmishCode(map.id, node.key)}</span>${done && node.tower ? `<span class="map-node-free">${escapeHtml(TX('ui.tower-free-tag'))}</span>` : ''}${(()=>{   const br = done && !node.tower && progress.ranks && progress.ranks[conquestNodeId(map.id, node.key)]; return br ? `<span class="map-node-rankbg rank-${escapeAttr(br)}" title="${escapeAttr(br)}" aria-hidden="true"></span>` : ''; })()}
          ${trailOn ? `<span class="map-node-tag" aria-hidden="true">${escapeHtml(stopTag(map, node))}</span>` : ''}
        </button>`;
      }).join('')}${gateTo ? mapGateHTML(gateTo, gateAt, gateOpen, gateFresh) : ''}
${fogHTML}
    </div>
    <div class="conquest-node-panel conquest-scrim" id="conquestNodePanel" hidden></div>`;
  if(map.endless && !sameMapRerender){
    setTimeout(()=>{ const cv = document.getElementById('conquestCanvas'); if(!cv || !loadAlive()) return; const next = (conquestSelectedNodeKey && map.nodes.find(n=> n.key === conquestSelectedNodeKey)) || map.nodes.find(n=> !progress.completed.includes(conquestNodeId(map.id, n.key))) || map.nodes[map.nodes.length-1];
      const el = cv.querySelector(`.map-node[data-lkey="${next.key}"]`), main = document.getElementById('conquestMain');
      if(el && main){ const er = el.getBoundingClientRect(), mr = main.getBoundingClientRect();
        if(er.top >= mr.top + 40 && er.bottom <= mr.bottom - 40 && er.left >= mr.left && er.right <= mr.right) return;
        if(map.axis === 'x'){ const left = el.offsetLeft - main.clientWidth / 2; main.scrollTo({left: Math.max(0, left), behavior: reducedMotion() ? 'auto' : 'smooth'}); return; }
        const top = el.offsetTop - main.clientHeight / 2; main.scrollTo({top: Math.max(0, top), behavior: reducedMotion() ? 'auto' : 'smooth'}); } }, 1200); }
  { const ast = ambushState(); if(ast.justPopped && map.id === (ambushMap()||{}).id){ delete ast.justPopped; saveAmbushState(ast); } }
  if(tutPhase) tutBgZoom(1.25, false); else if(!tutZoomOut) tutBgZoom(1, false, true);
  if(tutZoomOut){
    const cv = document.getElementById('conquestCanvas'); tutBgZoom(1.25, false);
    if(cv){ cv.querySelectorAll('.map-trail-svg, .map-spot, .map-decor').forEach(el=> el.classList.add('tut-reveal'));
      const nodes = [...cv.querySelectorAll('.map-node')].filter(el=> !(map.id === 'm1' && el.classList.contains('kind-tutorial')));
      const zx = zoomAt ? zoomAt.x : 50, zy = zoomAt ? zoomAt.y : 50, dist = el=> Math.hypot(parseFloat(el.style.left) - zx, parseFloat(el.style.top) - zy);
      nodes.sort((a, b)=> dist(a) - dist(b)).forEach((el, i)=>{ el.style.setProperty('--drop-i', i); el.classList.add('map-drop-wait'); });
      const begin = ()=>{ if(!loadAlive()) return; setTimeout(()=>{ if(!loadAlive()) return; cv.classList.add('tut-zoom-out'); cv.classList.remove('tut-zoom'); tutBgZoom(1, true); }, reducedMotion() ? 0 : 250);
        setTimeout(()=>{ nodes.forEach(el=>{ el.classList.remove('map-drop-wait'); el.classList.add('map-drop'); }); setTimeout(()=> nodes.forEach(el=> el.classList.remove('map-drop')), reducedMotion() ? 0 : 900 + nodes.length * 90); }, reducedMotion() ? 0 : 1500); };
      let tries = 0; const waitVeil = ()=>{ if(!loadAlive()) return; const lay = document.getElementById('conquestLayout'); if(lay && lay.querySelector(':scope > .map-veil') && tries++ < 40){ setTimeout(waitVeil, 120); return; } begin(); };
      setTimeout(waitVeil, 150); } }
  if(map.id === 'mtut' && !conquestLayoutEdit) tutMapOpenSlide(map, positions);
  const tooltipEl = document.getElementById('conquestTooltip');
  { const fb = document.getElementById('conquestFsBtn'); if(fb) fb.onclick = ()=> toggleConquestImmersive(body); }
  { const wb = document.getElementById('conquestWorldBtn'); if(wb) wb.onclick = ()=> openConquestWorld(body); }
  { const ab = document.getElementById('conquestAdminBtn'); if(ab) ab.onclick = ()=>{ conquestAdminBarOpen = !conquestAdminBarOpen; renderConquestSubTab(body); }; }
  { const hb = document.getElementById('conquestHomeBtn'); if(hb) hb.onclick = ()=>{ try{ SoundKit.woodKnock(); }catch(e){} exitConquestImmersive(); switchTab('home'); }; }
  mapGateWire(map, body, progress);
  placeConquestHud();
  if(conquestZoomIn){ mainEl.classList.add('world-zoom-in'); conquestZoomIn = false; }
  {
    const main = mainConquestMaps(), idx = main.indexOf(map), parentMap = map.sub ? CONQUEST_MAPS.find(m=> m.id===map.parent) : null;
    const prev = map.sub ? parentMap : main[idx-1], next = map.sub ? null : main[idx+1];
    const canvasEl = document.getElementById('conquestCanvas');
    const edgeNum = m=> m.sub ? '' : `<em class="we-n tier-${tierNum(mapNumberOf(m.id))}" aria-hidden="true">${mapNumberOf(m.id)}</em>`;
    const edge = (m, side)=>{ if(!m) return ''; const open = isMapUnlocked(m, progress), lbl = (map.sub ? 'Climb back out to ' : side==='left' ? 'Back to ' : 'On to ') + m.name + (open ? '' : ' (locked)');
      const editing = !!(conquestLayoutEdit || conquestLinkEdit);
      return `<button type="button" class="world-edge world-edge-${side} ${open?'':'is-locked'} ${editing?'is-editing':''}" ${open && !editing?`data-world-go="${m.id}"`:'disabled'} title="${escapeAttr(lbl)}" aria-label="${escapeAttr(lbl)}">${side==='left'?'<b aria-hidden="true">‹</b>':''}${edgeNum(m)}<span aria-hidden="true">${open?m.icon:'🔒'}</span>${side==='right'?'<b aria-hidden="true">›</b>':''}</button>`; };
    conquestKeyNav = {map, body, progress, prev, next};
    if(canvasEl){
      if(isMapUnlocked(main[21], progress)) canvasEl.insertAdjacentHTML('beforeend', edge(prev,'left') + edge(next,'right'));
      canvasEl.querySelectorAll('[data-world-go]').forEach(b=> b.addEventListener('click', e=>{ e.stopPropagation(); if(map.sub) leaveSubMap(map, body); else conquestPanTo(b.dataset.worldGo, body, progress); }));
      let sx = null, sy = null, st = 0;
      canvasEl.addEventListener('pointerdown', e=>{ sx = null; if(conquestLayoutEdit || e.pointerType !== 'touch' || e.target.closest('button, [data-node], .map-node, .map-node-panel, a, input')) return; sx = e.clientX; sy = e.clientY; st = performance.now(); });
      ['pointercancel', 'pointerleave'].forEach(t=> canvasEl.addEventListener(t, ()=>{ sx = null; }));
      canvasEl.addEventListener('pointerup', e=>{
        if(sx==null) return; const dx = e.clientX - sx, dy = e.clientY - sy, dt = performance.now() - st; sx = null;
        if(dt < 600 && Math.abs(dx) > 90 && Math.abs(dy) < 50 && Math.abs(dx) > Math.abs(dy)*2.5){ const m = dx < 0 ? next : prev; if(m && isMapUnlocked(m, progress)){ if(map.sub) leaveSubMap(map, body); else conquestPanTo(m.id, body, progress); } }
      });
    }
    if(conquestPanDir){ mainEl.classList.add('world-in-' + conquestPanDir); conquestPanDir = null; }
    if(conquestPanAnim && mainEl.animate){
      const sx = conquestPanAnim.dir==='right' ? 18 : -18;
      mainEl.animate([{transform:`translateX(${sx}px)`, opacity:0}, {transform:'none', opacity:1}], {duration:conquestPanAnim.ms, easing:'ease-out'});
      conquestPanAnim = null;
    }
    const selChip = listEl.querySelector('.conquest-map-item.selected');
    if(selChip && listEl.scrollWidth > listEl.clientWidth) listEl.scrollTo({left: selChip.offsetLeft - (listEl.clientWidth - selChip.offsetWidth)/2, behavior:'smooth'});
  }
  { const cv = document.getElementById('conquestCanvas'); if(cv){ const n = cv.querySelectorAll('.map-node, .map-spot').length; cv.style.setProperty('--icon-scale', map.endless ? '1' : Math.max(.84, Math.pow(0.95, Math.max(0, n - 6))).toFixed(3)); } }
  startMapMovers(document.getElementById('conquestCanvas'), map, genDecor);
  try{ const cv = document.getElementById('conquestCanvas'); [1000, 2000].forEach(t=> setTimeout(()=>{ if(cv.isConnected){ cv.classList.add('spots-still'); spreadMapSpots(cv); mapLandmarksOffStops(cv); void cv.offsetWidth; cv.classList.remove('spots-still'); } }, t)); }catch(e){}
  try{ startMapAdornments(document.getElementById('conquestCanvas'), map); }catch(e){}
  try{ mountMapFx(document.getElementById('conquestCanvas'), map); }catch(e){}
  if(pendingSkirmishReopen && !matchState && adminModeEnabled){ const r = pendingSkirmishReopen; pendingSkirmishReopen = null; setTimeout(()=> openSkirmishEditor(r.mapId, r.key, r.draft), 60); }
  try{ placeMapPawn(document.getElementById('conquestCanvas'), map, positions, progress, visibleFlags); }catch(e){}
  try{ mountCaveDark(document.getElementById('conquestCanvas'), map); }catch(e){}
  try{ const lay = document.getElementById('conquestLayout'); if(lay) lay.classList.toggle('dark-cleared', !!((isDarkMap(map) || subMapIsDark(map)) && caveMapCleared(map))); }catch(e){}
  { let layer = null; try{ layer = mountMapShader(conquestShaderHost(), map.id); }catch(e){}
    const vh = conquestShaderHost();
    if(conquestVeiledMap !== map.id && vh && vh.getClientRects().length){
      conquestVeiledMap = map.id;
      let seen = []; try{ seen = JSON.parse(localStorage.getItem('bramblewood_maps_opened')||'[]'); }catch(e){}
      const firstEver = !seen.includes(map.id), firstThisSession = !mapVeilShownThisSession;
      if(firstEver){ seen.push(map.id); try{ localStorage.setItem('bramblewood_maps_opened', JSON.stringify(seen)); }catch(e){} }
      if(firstThisSession || firstEver){ mapVeilShownThisSession = true; try{ showMapVeil(vh, map, layer); }catch(e){} }
    } }
  if(map.id === 'm1' && loadTutorial2Done()){ try{ localStorage.setItem('bramblewood_tut_title_ok_v1', '1'); }catch(e){} }
  const tutTitleWait = map.id === 'mtut' && (!loadTutorial2Done() || (()=>{ try{ return localStorage.getItem('bramblewood_tut_title_ok_v1') !== '1'; }catch(e){ return false; } })());
  try{ if(!tutPhase && !conquestLayoutEdit && !tutTitleWait){ let seenT = []; try{ seenT = JSON.parse(sessionStorage.getItem('bw_fxg_map_titles') || '[]'); }catch(e){}
    if(!seenT.includes(map.id)){ mapTitleHoldUntil = Date.now() + ((document.querySelector('.map-veil') || tutZoomOut) ? 2100 : 300) + 700; mapTitleDue = fxAtLeast('med') && !reducedMotion(); } } }catch(e){}
  if(fogLift){ const cvf = document.getElementById('conquestCanvas'); if(cvf) cvf.classList.add('fog-lift'); }
  mainEl.classList.toggle('cq-trail', trailOn); document.body.classList.toggle('cq-trail-on', trailOn); cqMapPillMount(mainEl, `🗺️ ${map.name}`, isDailyDungeonMap(map) ? null : map);
  try{ mapDockMount(map, body, mainEl, trailOn, fogShown, visibleFlags); }catch(e){ console.error('[dock]', e); }
  try{ if(!tutPhase && !conquestLayoutEdit) mapBossWire(map, body, !sameMapRerender); }catch(e){}
  try{ if(mapTravel){ const t = mapTravel; mapTravel = null; if(t.to === map.id && !tutPhase && !conquestLayoutEdit) mapTravelPlay(t); } }catch(e){}
  try{ if(!tutPhase && !conquestLayoutEdit) mapsk3PayOwed(); }catch(e){}
  try{ if(!tutPhase && !conquestLayoutEdit) freePacksPayOwed(); }catch(e){}
  try{ if(armouryOpen() && pl1HeldPackCount() && !(typeof matchState !== 'undefined' && matchState)) releaseHeldPacks(); }catch(e){}
  const paid = matchState ? [] : mapPaidTake(map.id), paidCard = mapTitleDue === true;
  if(paid.length && !paidCard) showToast([map.name].concat(paid.map(x=> x.text)).join(' · '), 'ok');
  try{ if(!tutPhase && !conquestLayoutEdit && !tutTitleWait) fxHook('mapTitle', document.getElementById('conquestLayout'), {paid: paid.map(x=> x.html), id:map.id, name:map.name, icon:map.icon, biome:MAP_BIOME_OF[map.id] || MAP_BIOME_OF[map.parent], sub:isDailyDungeonMap(map) ? 'Daily dungeon' : map.sub ? 'Side map' : (mapNumberOf(map.id) != null ? 'Map ' + mapNumberOf(map.id) : ''), delay:(document.querySelector('.map-veil') || tutZoomOut) ? 2100 : 300}); }catch(e){}
  try{ if(!tutPhase && !conquestLayoutEdit && !tutTitleWait) storyGuideArrive(map); }catch(e){}
  try{ if(!tutPhase && !conquestLayoutEdit && !tutTitleWait && !map.sub) setTimeout(()=> vfxcTitle(mapNumberOf(map.id) | 0, 0), 300); }catch(e){}
  try{ const ak = BramblewoodShaders.MAP_KIND[map.id]; Ambience.play(ak == null ? 0 : ak, map.id, ambienceFx(map.id, {rain: worldRaining() && mapIsOutdoors(map.id)})); }catch(e){}
  fxHook('mapShown', conquestShaderHost(), map, document.getElementById('conquestCanvas'), progress);
  { const arrive = ()=>{ try{ if(window.BramblewoodWorld && conquestSelectedMap === map.id) BramblewoodWorld.arrive(map, conquestShaderHost(), document.getElementById('conquestCanvas')); }catch(e){} }; if(typeof bwLateIn === 'function' && !bwLateIn(['screens'])) bwLateAll('screens').then(arrive, ()=>{}); else arrive(); }
  pl2MapViewed();
  if(map.id === 'mtut' && loadTutorialDone() && !loadTutorial2Done() && !adminModeEnabled && !conquestLayoutEdit) guideToTutorial2();
  try{ jumperArrivals(map, document.getElementById('conquestCanvas')); }catch(e){}
  if(adminModeEnabled) wireMapLayoutEditor(map, body);
  if(!tutPhase && !conquestLayoutEdit && map.id !== 'm1') pzCall('pzMapMount', map, mainEl.querySelector('#conquestCanvas'), body);
  mainEl.querySelectorAll('[data-spot]').forEach(b=> b.addEventListener('click', ()=>{ if(conquestLayoutEdit || conquestLinkEdit) return; if(fix3SpotAgain(b)) return; if(!mapTapGate(b, 1200)) return; if(mapTileBlocked(b, b.dataset.needs)) return; const sp = FEATURE_SPOTS.find(x=> x.key===b.dataset.spot); if(sp){ const first = !featureUnlocked(sp.key); fadeNewBang(b); b.classList.add('is-open'); let gifts = null; if(first && sp.gift) try{ gifts = sp.gift(); }catch(e){} activateSpot(sp, gifts); if(sp.vanish) setTimeout(()=> b.remove(), 600); } }));
  { const w = mainEl.querySelector('#mapWell'); if(w) w.addEventListener('click', e=>{ e.stopPropagation(); if(conquestLayoutEdit || conquestLinkEdit) return; if(mapTileBlocked(w)) return; visitOldWell(w); }); }
  mainEl.querySelectorAll('[data-courier]').forEach(b=> b.addEventListener('click', e=>{ e.stopPropagation(); if(conquestLayoutEdit || conquestLinkEdit) return; if(mapTileBlocked(b)) return;
pzCall('wayCourier', b.dataset.courier, map.id, b); }));
  mainEl.querySelectorAll('[data-curio]').forEach(b=> b.addEventListener('click', e=>{ e.stopPropagation(); if(conquestLayoutEdit || conquestLinkEdit) return; if(mapTileBlocked(b)) return; visitCuriosity(b.dataset.curio, b); }));
  { const fit = ()=>{ const cv = mainEl.querySelector('#conquestCanvas'); if(!cv || !cv.offsetWidth) return; const r = cv.getBoundingClientRect(), k = r.width / cv.offsetWidth || 1, lo = (4 - r.left) / k, hi = (innerWidth - 4 - r.left) / k;
      const L = [...cv.querySelectorAll('.map-spot, .map-subcave')].map(b=>({n: b.querySelector('.map-spot-name, .msc-name'), c: b.offsetLeft, y: b.offsetTop})).filter(o=> o.n); L.forEach(o=>{ o.n.style.translate = ''; o.n.classList.remove('map-spot-name-wrap'); });
      const span = o=> [o.c - o.n.offsetWidth / 2, o.c + o.n.offsetWidth / 2];
      L.forEach(o=>{ const [a, b] = span(o); if(a < lo || b > hi || L.some(q=> q !== o && Math.abs(q.y - o.y) < 22 && span(q)[0] < b && span(q)[1] > a)) o.n.classList.add('map-spot-name-wrap'); });
      const rows = {}; L.forEach(o=>{ (rows[Math.round(o.y / 22)] = rows[Math.round(o.y / 22)] || []).push(o); });
      Object.values(rows).forEach(R=>{ R.sort((p, q)=> p.c - q.c); let x = lo; R.forEach(o=>{ o.x = Math.max(span(o)[0], x); x = o.x + o.n.offsetWidth + 3; }); x = hi;
        for(let i = R.length - 1; i >= 0; i--){ R[i].x = Math.min(R[i].x, x - R[i].n.offsetWidth); x = R[i].x - 3; }
        R.forEach(o=>{ o.n.style.translate = (o.x - span(o)[0]) + 'px 0'; }); }); };
    requestAnimationFrame(fit); setTimeout(fit, 900); }
  { const c = mainEl.querySelector('#mapCave'); if(c) c.addEventListener('click', e=>{ e.stopPropagation(); if(conquestLayoutEdit || conquestLinkEdit) return; if(mapTileBlocked(c)) return; visitSmallCave(c); }); }
  { const x = mainEl.querySelector('#mapSubExit'); if(x) x.addEventListener('click', e=>{ e.stopPropagation(); if(conquestLayoutEdit || conquestLinkEdit) return;
      if(map.id === 'mtut'){ healTutorial2Flag(); if(!loadTutorialDone()) saveTutorialDone(); if(!loadTutorial2Done()) saveTutorial2Done(); }
      leaveSubMap(map, body); }); }
  { const w = mainEl.querySelector('#mapWanderer'); if(w) w.addEventListener('click', e=>{ e.stopPropagation(); if(conquestLayoutEdit || conquestLinkEdit) return; if(mapTileBlocked(w)) return; visitWanderer(w); }); }
  mainEl.querySelectorAll('.map-node.is-ambush-locked').forEach(el=> el.addEventListener('click', ()=>{ if(conquestLayoutEdit || conquestLinkEdit) return; if(!mapTapGate(el, 900)) return; lockedTileTap(el, null); showToast(TX('toast.the-ambush-still-blocks-the-way'), 'warn'); }));
  mainEl.querySelectorAll('[data-submap]').forEach(b=> b.addEventListener('click', e=>{ e.stopPropagation(); if(conquestLayoutEdit || conquestLinkEdit) return; enterSubMap(b.dataset.submap, b, body); }));
  if(conquestSubZoom === 'grow'){ conquestSubZoom = null;
    const lay = document.getElementById('conquestLayout') || mainEl, lr = lay.getBoundingClientRect(), mr = mainEl.getBoundingClientRect();
    const ox = mr.left + mr.width/2 - lr.left, oy = mr.top + mr.height/2 - lr.top;
    if(lay.animate){ const zo = mapOnlyZoom(lay, SUBMAP_GROW_FROM, 1, ox, oy, 520, t=> 1 - Math.pow(1 - t, 3), false);
      mainEl.animate([{opacity:0}, {opacity:1, offset:.45}, {opacity:1}], {duration:520, easing:'ease-out'});
      zo.onfinish = zo.oncancel = ()=> document.documentElement.classList.remove('submap-zooming'); }
    else document.documentElement.classList.remove('submap-zooming');
  }
  if(conquestSubZoom && mainEl.animate){ const z = conquestSubZoom; conquestSubZoom = null;
    mainEl.animate(z==='in' ? [{transform:'scale(.55)', opacity:0, filter:'brightness(0)'}, {transform:'scale(1.04)', opacity:1, filter:'brightness(.8)', offset:.7}, {transform:'none', opacity:1, filter:'none'}]
                            : [{transform:'scale(1.5)', opacity:0}, {transform:'none', opacity:1}], {duration: z==='in' ? 520 : 300, easing:'cubic-bezier(.2,.8,.3,1)'}); }
  function nodeTooltipHTML(node){
    const defs = getCardDefs();
    const squad = Object.entries((node.kind === 'tutorial' ? tutorialSummaryNode(node) : node).deck||{}).map(([id,n])=>{ const d=defs[id]; return d?`${d.icon} ${d.name} ×${n}`:null; }).filter(Boolean).join(', ');
    const towerFree = towerFloorCleared(node, progress), energyCost = towerFree || node.kind === 'tutorial' ? 0 : fightEnergyCost(map, node);
    return `<div class="ctt-title"><span class="sk-code">${skirmishCode(map.id, node.key)}</span> ${node.icon} ${node.name}</div>
      <div class="ctt-kind">${kindLabelOf(node, map.id)} · ${castleLineText(node.kind === 'tutorial' ? tutorialSummaryNode(node) : node)}${energyCost?` · ${energyCost}⚡`:''}${towerFree ? ` · ${escapeHtml(TX('ui.tower-free-tag'))}` : ''}</div>
      ${node.flavor?`<div class="ctt-flavor">${node.flavor}</div>`:''}
      <div class="ctt-squad">${squad}</div>`;
  }
  function positionTooltip(nodeEl){
    const nodeRect = nodeEl.getBoundingClientRect();
    tooltipEl.style.left = (nodeRect.left + nodeRect.width/2) + 'px';
    tooltipEl.style.top = Math.max(70, nodeRect.top) + 'px';
  }
  mainEl.querySelectorAll('.map-node[data-nodekey]').forEach(el=>{
    const node = map.nodes.find(n=>n.key===el.getAttribute('data-nodekey'));
    if(!node) return;
    el.addEventListener('mouseenter', ()=>{ if(conquestLayoutEdit && adminModeEnabled) return; tooltipEl.innerHTML = nodeTooltipHTML(node); tooltipEl.hidden = false; positionTooltip(el); });
    el.addEventListener('mouseleave', ()=>{ tooltipEl.hidden = true; });
    el.addEventListener('click', ()=>{
      if(conquestLayoutEdit && adminModeEnabled) return;
      if(conquestSelectedNodeKey === node.key && !mapUsesSheet(map, node)){ startConquestMatch(map.id, node.key, {stage:true}); return; }
      conquestDetailsKey = null; conquestSelectedNodeKey = node.key; rememberLastMap(map.id, node.key);   prefetchFightTicket('conquest', map.id + ':' + node.key); renderConquestSubTab(body);
      if(mapUsesSheet(map, node)){ if(!mapTrailOn(map)) openMapSheet(map, node, body); return; }
      if(innerWidth <= 820 || (map.endless && map.axis !== 'x')) setTimeout(()=> requestAnimationFrame(()=>{ const main = document.querySelector('.conquest-main'), sel = document.querySelector('.map-node.selected'), panel = document.querySelector('.conquest-main > .conquest-node-panel');
        if(!main || !sel || !panel) return; const nr = sel.getBoundingClientRect(), pr = panel.getBoundingClientRect();
        if(nr.bottom > pr.top - 12) main.scrollBy({top: nr.bottom - (pr.top - 24), behavior: reducedMotion() ? 'auto' : 'smooth'}); }), 20);
    });
  });
  const selectedNode = conquestSelectedNodeKey ? (map.nodes.find(n=>n.key===conquestSelectedNodeKey) || pl2ProNodeOn(map, conquestSelectedNodeKey)) : null;
  const panelEl = document.getElementById('conquestNodePanel');
  const fabEl = document.getElementById('conquestFightFab');
  if(selectedNode && mapUsesSheet(map, selectedNode)){ panelEl.hidden = true; document.body.classList.remove('cq-node-focus'); }
  else if(selectedNode){
    const nid = conquestNodeId(map.id, selectedNode.key);
    const done = selectedNode.kind === 'tutorial' ? (selectedNode.stage === 2 ? loadTutorial2Done() : loadTutorialDone()) : progress.completed.includes(nid);
    const defs = getCardDefs();
    const isTut = selectedNode.kind === 'tutorial', sumNode = isTut ? tutorialSummaryNode(selectedNode) : selectedNode;
    const earned = isTut || conquestDeckRevealed(map, selectedNode, progress);
    const revealed = earned;
    const squadChips = Object.entries(sumNode.deck||{}).filter(([id])=> defs[id]).sort((x, y)=> (defs[y[0]].cost||0) - (defs[x[0]].cost||0) || ((defs[y[0]].attack||0) + (defs[y[0]].health||0)) - ((defs[x[0]].attack||0) + (defs[x[0]].health||0)))
      .map(([id,n])=> `<span class="cnp-sq-wrap"><button type="button" class="cnp-sq-card" data-sqdef="${escapeAttr(id)}" data-defid="${escapeAttr(id)}" data-shown-level="${edShownLevel(sumNode, id)}" aria-label="${escapeAttr(defs[id].name + ' ×' + n)}">${cardTileHTML(edEnemyShownDef(sumNode, id), {inPlay:true, size:'compact'  })}<b class="cnp-sq-n">×${n}</b></button>${adminModeEnabled ? edEditCardBtnHTML(id) : ''}</span>`).join('');
    const reqText = `beat it with Rank ${conquestDeckNeed(selectedNode)} or better to see it`;
    const energyCost = (selectedNode.virtual || selectedNode.pro || c13NodeIsAdminTest(map.id)  ) ? 0 : fightEnergyCost(map, selectedNode), canAffordFight = currentEnergy() >= energyCost;
    const dgKeys = !selectedNode.virtual && isDailyDungeonMap(map) ? dungeonTicketsLeft() : null;
    panelEl.hidden = false; panelEl.classList.toggle('pl2-is-pro', !!selectedNode.pro); panelEl.classList.toggle('is-skirm', !!selectedNode.skirm);
    document.body.classList.add('cq-node-focus');
    { const ev0 = selectedNode.virtual ? 0 : enemyDeckLevel(sumNode), gap0 = selectedNode.virtual ? '' : deckLevelGapClass(ev0, mainDeckLevel(myDeckCounts, myLeaderId));
      panelEl.classList.toggle('is-cleared', !!done); panelEl.classList.toggle('is-outlevel', !done && (gap0==='lv-red' || gap0==='lv-darkred')); }
    if(revealed) noteSighted(Object.keys(sumNode.deck||{}));
    panelEl.innerHTML = `
      ${''  }
      ${done && progress.ranks[nid] ? `<span class="rank-hex rank-${progress.ranks[nid]} cnp-rank-corner" aria-label="Best rank ${progress.ranks[nid]}"><i aria-hidden="true"></i><b>${progress.ranks[nid]}</b></span>` : ''}
      ${selectedNode.virtual ? '' : (()=>{ const dgSweep = dungeonSweepableFloor(map, selectedNode), dgLocked = dgSweep && !isPremiumPlayer(); 
        const canSweep = dgSweep || (done && !selectedNode.tower && !isDailyDungeonMap(map) && sweepAllowed(map.id, selectedNode.key));
        const fightTip = selectedNode.tower ? (energyCost ? TX('ui.tower-cost-refund', {n: energyCost}) : TX('ui.tower-cost-free')) : `Costs ${energyCost}⚡`;
        return `<div class="cnp-fight-wrap ${canSweep ? 'has-sweep' : ''}"><button type="button" class="btn primary cnp-fight ${dgKeys === 0 ? 'is-nokeys' : ''}" id="cnpFightBtn" data-energy-cost="${energyCost}" ${dgKeys === 0 ? 'data-no-keys="1" ' : ''}${canAffordFight && dgKeys !== 0 ? '' : 'aria-disabled="true"'} title="${escapeAttr(dgKeys === 0 ? dungeonNoKeysText() : canAffordFight ? fightTip : `Needs ${energyCost}⚡ — you have ${currentEnergy()}⚡. Energy refills 1 every 5 minutes.`)}">${done ? 'Fight again' : 'Fight'} ⚔️</button>${canSweep ? (dgLocked ? `<button type="button" class="btn primary cnp-sweep-half is-locked" id="cnpSweepOpen" data-locked="1" aria-disabled="true" title="${escapeAttr(TX('ui.dungeon-sweep-locked'))}">${escapeHtml(TX('ui.dungeon-sweep'))} <span class="premium-badge">${escapeHtml(TX('ui.premium-badge'))}</span></button>`
          : `<button type="button" class="btn primary cnp-sweep-half" id="cnpSweepOpen" aria-haspopup="true" title="Auto-sweep: the CPU plays this fight. Costs ${energyCost}⚡ a run.">🧹 Auto-sweep</button>`) : ''}</div>`; })()}
      <div class="cnp-head">${(()=>{ const tileOf = sid=> `<span class="cnp-showcase" data-defid="${escapeAttr(sid)}" ${(sumNode.deck||{})[sid] ? `data-shown-level="${edShownLevel(sumNode, sid)}"` : ''} aria-label="${escapeAttr(defs[sid].name)}">${(()=>{ const tk = nodeTreatmentKind(selectedNode), sd = (sumNode.deck||{})[sid] ? edEnemyShownDef(sumNode, sid) : defs[sid];   return cardTileHTML(tk==='boss' && sd.art ? Object.assign({}, sd, {artExtended:true}) : sd, {inPlay:true, size:'compact'  , extraClass: tk==='elite' ? 'elite-polish' : ''}); })()}</span>`; const L = leadersShownFor(selectedNode, map.id); if(L.length > 1) return `<span class="cnp-pair" title="${escapeAttr(TX('ui.lead-vs-leaders', {a: defs[L[0]].name, b: defs[L[1]].name}))}">${L.slice(0, 2).map(tileOf).join('')}</span>`;   const sid = nodeShowcaseId(sumNode); return sid && defs[sid] ? tileOf(sid) : `<span class="cnp-ico">${selectedNode.icon}</span>`; })()}<div class="cnp-title"><div class="cnp-name"><span class="sk-code">${skirmishCode(map.id, selectedNode.key)}</span> ${selectedNode.name}</div><div class="cnp-kind">${castleLineHTML(sumNode, adminModeEnabled && !isTut && !selectedNode.virtual)}${selectedNode.virtual ? '' : (()=>{ const ev = enemyDeckLevel(sumNode), mine = mainDeckLevel(myDeckCounts, myLeaderId), cls = deckLevelGapClass(ev, mine);
          return `<span class="cnp-lvl-inline ${cls}" aria-label="${escapeAttr(_t('Battle rating {n}', {n:ev}))}" title="${escapeAttr(_t('Battle rating') + ' · ' + deckLevelGapTip(cls))}">⚔ ${ev}</span>`; })()}</div>${isTut ? '' : skirmishFieldHTML(map.id, selectedNode)  }</div>
        ${c13NodeIsAdminTest(map.id) ? `<p class="cnp-c13-note">${escapeHtml(TX('ui.c13-panel-note'))}</p>`   : cnpRewardStripHTML(map.id, selectedNode, done, null)}
      </div>
      ${cnpDropsLineHTML(map.id, selectedNode, done)  }
      ${faction2TrackLineHTML(map.id, selectedNode)  }
      ${newSkillRibbonHTML(selectedNode)}
      ${selectedNode.skirm ? xrefPanelHTML(map, selectedNode) : ''  }
      ${selectedNode.grantsItem && featureUnlockedSafe('fieldkit') ? `<p class="cnp-grants-item">${escapeHtml(TX('ui.node-grants-item', {max: KIT_USES_PER_FIGHT + 1}))}</p>` : ''  }
      ${towerCostNoteHTML(map, selectedNode, done)  }
      ${dgKeys != null ? `<p class="cnp-dungeon-keys ${dgKeys ? '' : 'is-empty'}"><span>${escapeHtml(TX('ui.dungeon-keys-left', {n: dgKeys}))}</span> · <span>${escapeHtml(dgKeys ? TX('ui.dungeon-fight-uses-key') : dungeonNoKeysText())}</span></p>` : ''  }
      ${(()=>{ try{ if(!journeysOpen()) return ''; const k = journeyStepFor(map.id, selectedNode.key); if(!k) return ''; const J = SUBFACTION_JOURNEYS[k], n = loadJourneys()[k]|0; return `<div class="cnp-journey" role="note">${journeysAdminOnly() ? '<small>🙈 Hidden from players (Admin only) · </small>' : ''}${J.icon} <b>${escapeHtml(J.name)}</b>, step ${n+1} of ${J.steps.length}: ${escapeHtml(J.steps[n][2])}</div>`; }catch(e){ return ''; } })()}
      ${earned ? `
        <div class="cnp-deck is-open"><div class="cnp-squad">${squadChips}</div></div>` : `<div class="cnp-deck-locked" role="img" aria-label="${escapeAttr(_t('Deck hidden') + ': ' + reqText)}"><span class="cdl-lock" aria-hidden="true">🔒</span></div>` }
      ${''  }
      ${ref6LabelHTML(map.id, selectedNode)  }
      ${adminModeEnabled ? `<div class="cnp-admin-side" role="group" aria-label="Admin"><button type="button" class="btn small ghost" id="cnpEditSkirmish">🛠️ Edit skirmish</button>${c13NodeIsAdminTest(map.id) ? ''   : `<button type="button" class="btn small ghost" id="cnpEditRewards">✏️ Edit rewards</button><button type="button" class="btn small ghost" id="cnpAdminClear" title="Admin: count this skirmish as cleared (S rank), no fight">✅ Mark cleared</button>`}<button type="button" class="btn small ghost" id="cnpMapCards" aria-haspopup="dialog">${escapeHtml(TX('ui.pk1-map-cards-btn'))  }</button><button type="button" class="btn small ghost" id="cnpPacks" aria-haspopup="dialog" title="${escapeAttr(TX('ui.ui29-btn-tip'))}">${escapeHtml(TX('ui.ui29-btn'))  }</button></div>` : ''}
      ${vis4MapCardsHTML(map, selectedNode)}
      `;
    wireRewardZoom(panelEl);
    if(adminModeEnabled) panelEl.querySelectorAll('.cnp-rw-card[data-zoom]').forEach(el=>{ el.classList.add('is-ed-clickable'); el.addEventListener('click', e=>{ e.stopPropagation(); edOpenCardEditor(el.dataset.zoom, null, ()=>{ if(currentTab === 'play' && !matchState) renderPlay(); }); }); });
    panelEl.querySelectorAll('[data-sqdef]').forEach(b=> b.addEventListener('click', ()=> openCardDetail(b.dataset.sqdef, {shownLevel: +b.dataset.shownLevel})));
    panelEl.querySelectorAll('[data-ed-edit]').forEach(b=> b.addEventListener('click', e=>{ e.stopPropagation(); edOpenCardEditor(b.dataset.edEdit, null, ()=>{ if(currentTab === 'play' && !matchState) renderPlay(); }); }));
    const fb = document.getElementById('cnpFightBtn');
    if(fb) fb.addEventListener('click', ()=> selectedNode.pro ? startProFight(selectedNode.key) : startConquestMatch(map.id, selectedNode.key, {stage:true}));
    storyGuideEnder(map, selectedNode);
    if(fb && !selectedNode.pro) storyBossPrefetch(map.id, selectedNode);
    { const so = document.getElementById('cnpSweepOpen'); if(so) so.addEventListener('click', e=>{ e.stopPropagation(); if(so.dataset.locked) return dungeonSweepLocked(so); openSweepMenu(so, map, selectedNode, energyCost, body, isDailyDungeonMap(map) ? {noIdle:true} : undefined); }); }
    const seBtn = document.getElementById('cnpEditSkirmish');
    if(seBtn) seBtn.addEventListener('click', ()=> openSkirmishEditor(map.id, selectedNode.key));
    { const bb = panelEl.querySelector('[data-bramble-edit]'); if(bb) bb.addEventListener('click', e=>{ e.stopPropagation(); openBrambleEditor(map.id, selectedNode.key, bb.closest('.cnp-kind') || bb); }); }
    { const ac = document.getElementById('cnpAdminClear'); if(ac) ac.addEventListener('click', ()=>{ adminCompleteNodes(map.id, [selectedNode.key]); renderConquestSubTab(body); }); }
    { const mc = document.getElementById('cnpMapCards'); if(mc) mc.addEventListener('click', ()=> pk1OpenMapCards(map.id)); }
    { const pk = document.getElementById('cnpPacks'); if(pk) pk.addEventListener('click', ()=>{ if(typeof ui29OpenPackEditor === 'function') ui29OpenPackEditor(ui29KeyForMap(map.id)); }); }
    const nrBtn = document.getElementById('cnpEditRewards');
    if(nrBtn) nrBtn.addEventListener('click', ()=> openNodeRewardsEditor(map.id, selectedNode.key));
    panelEl.querySelectorAll('[data-battlemode]').forEach(b=> b.addEventListener('click', ()=>{
      conquestBattleModePick[nid] = b.getAttribute('data-battlemode');
      renderConquestSubTab(body);
    }));
  } else {
    panelEl.hidden = true; document.body.classList.remove('cq-node-focus'); panelEl.classList.remove('is-cleared', 'is-outlevel');
  }
  if(fabEl){
    fabEl.hidden = true; fabEl.onclick = null;
  }
}
function allRaidDefs(){ const base = RAID_DEFS_BASE.map(d=>{ const e0 = raidDefEdits[d.id]; if(!e0) return d; const e = raidEditScaled(e0, d); const add = RAID_NEW_KEYS.filter(k=> !(k in e) && (k in d)).concat(e.roundsV >= 2 ? [] : Object.keys(RAID_RETIRED_VALUES).filter(k=> e[k] === RAID_RETIRED_VALUES[k] && (k in d) && d[k] !== e[k])); return add.length ? Object.assign({}, e, Object.fromEntries(add.map(k=> [k, d[k]]))) : e; }); Object.keys(raidDefEdits).forEach(id=>{ if(!RAID_DEFS_BASE.some(d=> d.id===id)) base.push(raidEditScaled(raidDefEdits[id], null)); }); return base; }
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
function raidPanelHTML(){
  if(!RaidM) return '';
  const def = activeRaidDef(); if(!def) return '';
  const st = currentRaidStateFor(def);
  Promise.all([liveRefreshRaidParts(def.id, st.cycle), raidLastCycle(def, st.cycle)]).then(x=> x.some(Boolean)).then(ch=>{ if(ch && playSubTab==='raid' && !matchState && document.querySelector('.raid2-panel')) renderRaidSubTab(document.getElementById('playSubBody')); });
  try{ ensureGuildSkillsForRaid().then(ch=>{ if(ch && playSubTab==='raid' && !matchState && document.querySelector('.raid2-panel')) renderRaidSubTab(document.getElementById('playSubBody')); }).catch(()=>{}); }catch(e){}
  const daysLeft = Math.max(1, Math.ceil(((st.cycle+1)*RaidM.CYCLE_MS - Date.now()) / (24*3600*1000)));
  const me = myGhostOwnerId(), mine = st.contributors[me] || 0, tier = RaidM.contributionTier(st, me);
  const tierLabel = {top1:TX('ui.i2-top-n', {n: 1}), top10:TX('ui.i2-top-n', {n: 10}), top50:TX('ui.i2-top-n', {n: 50}), participant:'Participant'}[tier] || '';
  const myTries = currentRaidAttempts(def, st.cycle).filter(a=> a.owner === me).length;
  const claims = raidClaimsFor(def);
  const tickets = currentRaidPoints(), tkNext = msUntilNextRaidPointTick(), part = RaidM.participationOf(def, st, me), pr = part.rules;
  const costOf = id=> RaidM.attemptCost(def, id, st.stage), tkCost = costOf((st.parts[0] || {}).id).tickets;
  const noTickets = tkCost > 0 && tickets < tkCost;
  const cost = def.cost || {}, sc = def.scoring || {}, rw = def.rewards || {}, G = CURRENCY_META.gold.glyph;
  const pct = st.total ? Math.ceil(st.remaining / st.total * 100) : 0, ground = raidGroundOf({raidDef: def});
  const kill = Object.entries(rw.kill || {}).filter(([k, v])=> typeof v === 'number' && v > 0).map(([k, v])=> `${v} ${(CURRENCY_META[k] || {}).glyph || k}`).join(' ');
  const tierTxt = t=> Object.entries((rw.tiers || {})[t] || {}).map(([k, v])=> k === 'title' ? `title “${escapeHtml(v)}”` : `+${v} ${(CURRENCY_META[k] || {}).glyph || k}`).join(' ');
  const rcCards = Math.max(0, Math.round(rw.cards != null ? Number(rw.cards) : 1)), rcShards = rw.shards != null ? Math.max(0, Math.round(Number(rw.shards) || 0)) : ((RaidM.RAID_REWARD_TABLE || {}).participant || {}).shards || 0;
  const gated = st.parts.filter(ps=> (ps.def.lockedUntil || []).length), free = st.parts.filter(ps=> !(ps.def.lockedUntil || []).length);
  const shown = gated.length && free.length && free.every(ps=> ps.defeated) ? gated : free.length ? free : st.parts;
  const myRaidRank = RaidM.raidTotalRank ? RaidM.raidTotalRank(Math.max(0, Math.round(Number(mine) || 0))) : null, nx = RaidM.raidTotalRankNext ? RaidM.raidTotalRankNext(mine) : null;
  const raidRankNext = nx ? TX('ui.raid-total-rank-next', {n: Math.round(nx.need).toLocaleString(raidLocale()), nextRank: nx.rank}) : TX('ui.raid-total-rank-top');
  const rwTypes = (()=>{ const out = [], seen = new Set(), add = (k, icon, name)=>{ if(!seen.has(k)){ seen.add(k); out.push({icon, name}); } };
    [rw.kill || {}, ...Object.values(rw.tiers || {})].forEach(o=> Object.entries(o).forEach(([k, v])=>{ if(typeof v === 'number' && v > 0 && CURRENCY_META[k]) add(k, CURRENCY_META[k].glyph, CURRENCY_META[k].label); }));
    if(rcCards > 0 || raidCardIds(def).length) add('cards', '🃏', TX('ui.raid2-rw-cards'));
    if(rcShards > 0) add('shards', raidShardIcon(def), raidShardName(def));
    return out; })();
  const allyNames = (def.allyDecks || []).map(a=> a.name).filter(Boolean);
  return `<div class="panel raid2-panel raid3 map-theme-${escapeAttr(ground)}">
    <button type="button" class="btn small ghost r3-back" data-raid-hub>${escapeHtml(TX('ui.raid-all-raids'))}</button>
    <div class="r3-hero">
      <div class="r3-boss-card" aria-hidden="true">${raidBossIconHTML(def, '🐙')}<span class="r3-boss-glow"></span></div>
      <div class="r3-boss-info">
        <h2>${escapeHtml(def.name)} ${st.stage ? `<span class="r2-stage" title="${escapeAttr(raidStageText(st.stage) || st.stage.name)}">${escapeHtml(st.stage.name)}</span>` : ''}</h2>
        <div class="r3-hp-row">
          <div class="r2-total"><div class="raid-boss-hp-bar r3-hp"><div class="raid-boss-hp-bar-fill" style="width:${Math.round(st.fraction*100)}%"></div></div>
            <span class="r2-total-line"><span>🐙 <b>${Math.ceil(st.remaining).toLocaleString(raidLocale())}</b> / ${st.total.toLocaleString(raidLocale())}</span>${st.defeated ? raidRespawnHTML(def, st)   : `<span class="r2-days">⏳ ${daysLeft}d</span>`}</span></div>
          <div class="r3-mine" role="group" title="${escapeAttr(TX('ui.raid-total-rank-tip', {n: Math.round(mine).toLocaleString(raidLocale()), next: raidRankNext}))}">${myRaidRank ? `<span class="rank-hex rank-${escapeAttr(myRaidRank)}" aria-label="${escapeAttr(TX('ui.raid-total-rank', {raidRank: myRaidRank}))}"><i></i><b>${escapeHtml(myRaidRank)}</b></span>` : ''}<span class="r3-mine-dmg"><b>${Math.round(mine).toLocaleString(raidLocale())}</b><small>${escapeHtml(TX('ui.raid2-damage'))}</small></span></div>
          ${raidTicketChipHTML(tickets, tkNext)}
        </div>
      </div>
      ${adminModeEnabled ? `<div class="r3-admin"><button type="button" class="btn small" id="raidEditBtn">✏️ Edit raid</button><button type="button" class="btn small" data-raid-admin-dmg="0.1" title="Admin: take 10% of the boss's total Health off its open parts">💥 Deal 10%</button><button type="button" class="btn small" data-raid-admin-dmg="0.5" title="Admin: take 50% of the boss's total Health off its open parts">💥 Deal 50%</button><button type="button" class="btn small" data-raid-restart title="${escapeAttr(TX('ui.raid-restart-tip'))}">${escapeHtml(TX('ui.raid-restart'))}</button></div>` : ''}
    </div>
    ${claims.map((c,i)=> raidClaimRowHTML(c, i)).join('')}
    <div class="r3-me" role="group">
      ${st.instance > 1 ? `<span class="r3-chip r3-inst" title="${escapeAttr(TX('ui.raid-instance-tip'))}"><small>${escapeHtml(TX('ui.raid-instance-label'))}</small><b>${st.instance}</b></span>` : ''}
      ${raidAutoOpen(def) ? `<span class="r3-chip r3-auto"><small>🤖</small><b>${escapeHtml(TX('ui.raid-auto-open'))}</b></span>` : ''}
      ${(()=>{   let t = ''; try{ t = guildRaidBonusText(); }catch(e){} return t ? `<span class="r3-chip gsk-raid" title="${escapeAttr(t)}"><small>🌳</small><b>${escapeHtml(t)}</b></span>` : ''; })()}
    </div>
    ${(()=>{ const cap = raidLeaderCapOf(def); if(!cap) return ''; 
      const lid = matchLeaderId(), lc = raidLeaderCapCheck(def, lid); if(lc.ok) return '';
      return `<p class="r3-hint r3-leader-cap is-over"><b>${escapeHtml(lc.text)}</b> <button type="button" class="btn small" data-raid-leader>${TX('ui.raid-change-leader')}</button></p>`; })()}
    ${noTickets ? `<p class="r3-hint r3-no-tickets" role="status">${escapeHtml(raidNoTicketsText())} ${raidTicketUseBtnHTML()  }</p>` : ''}
    <h3 class="r3-h">${escapeHtml(TX('ui.raid2-pick'))}</h3>
    <div class="r2-parts${shown.length === 1 ? ' is-one' : ''}">${shown.map(ps=>{ const p = ps.def;
      const waits = (p.lockedUntil||[]).map(id=> (def.parts.find(x=> x.id===id)||{}).name || id).join(', ');
      return `<div class="r2-part ${ps.locked?'is-locked':''} ${ps.defeated?'is-down':''}">
        <div class="r2-part-head"><span class="r2-part-ico">${p.icon||'🎯'}</span><b>${escapeHtml(p.name)}</b><span class="r2-part-num">${ps.total ? Math.ceil(ps.remaining / ps.total * 100) : 0}%</span></div>
        ${raidBarsHTML(ps, {simple: true})}
        <div class="r2-part-foot">${ps.defeated ? '💀' : ps.locked ? `🔒 ${escapeHtml(waits)}` : `<button type="button" class="btn small primary${noTickets ? ' is-blocked' : ''}" data-raid-part="${escapeAttr(p.id)}"${noTickets ? ` aria-disabled="true" title="${escapeAttr(raidNoTicketsText())}"` : ''}>⚔️ ${escapeHtml(TX('ui.raid2-fight'))} (${costOf(p.id).tickets}🎫 ${costOf(p.id).energy}⚡)</button>`}</div>
      </div>`; }).join('')}</div>
    <div class="r3-info">
      <section class="r3-field"><h3>${ground === 'mabyss' ? 'Down in the deep' : 'The field'}</h3>
        <div class="ar2-fields r3-fields">${raidFieldCardsHTML(RaidM.fieldRulesFor ? RaidM.fieldRulesFor(def, null, RaidM.stageRules(st.stage, raidStageOpts())) : raidFieldRulesOf(def, null))}</div></section>
      <section class="r3-rewards"><h3>${escapeHtml(TX('ui.raid2-rewards'))}</h3>
        <ul class="r3-rw-types">${rwTypes.map(t=> `<li>${t.icon}<span>${escapeHtml(t.name)}</span></li>`).join('')}</ul></section>
    </div>
  </div>`;
}
function openRaidEditor(){ return ensureGroup("admin").then(()=> openRaidEditor.apply(this, arguments)); }
function raidSideBR(mine, allies){ const each = (allies || []).map(raidAllyBR); return {total: Math.max(0, Math.round(mine || 0)) + each.reduce((a, c)=> a + c, 0), mine: Math.round(mine || 0), allies: each}; }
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
function factionToBattleFx(pick, screen, done){
  const defs = getCardDefs(); let ids = [];
  try{ const D = tutorialDecksFor(1, pick).mine; Object.keys(D).forEach(id=>{ for(let i = 0; i < Math.min(2, D[id]); i++) ids.push(id); }); }catch(e){}
  ids = ids.filter(id=> defs[id]).slice(0, 8);
  const layer = document.createElement('div'); layer.className = 'f2b-layer'; layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer); screen.setAttribute('data-a11y-skip', ''); screen.classList.add('fs-zoom');
  const W = innerWidth, H = innerHeight, ex = Math.min(180, W * 0.14), ey = H - 170;
  ids.forEach((id, i)=>{ const c = document.createElement('div'); c.className = 'f2b-card'; c.innerHTML = cardTileHTML(defs[id], {inPlay:true}); layer.appendChild(c);
    const sx = W - 120, sy = 40;
    c.animate([{transform:`translate(${sx}px, ${sy}px) rotate(12deg) scale(.9)`, opacity:0}, {transform:`translate(${sx - 60}px, ${sy + 30}px) rotate(6deg) scale(1)`, opacity:1, offset:.15},
      {transform:`translate(${(sx + ex)/2}px, ${Math.min(sy, ey) - 60}px) rotate(-8deg) scale(.95)`, opacity:1, offset:.55}, {transform:`translate(${ex + i*1.5}px, ${ey - i*1.5}px) rotate(-3deg) scale(.6)`, opacity:1}],
      {duration:720, delay:i*90, easing:'cubic-bezier(.45,0,.3,1)', fill:'forwards'}); });
  try{ SoundKit.swipeTone && SoundKit.swipeTone(); }catch(e){}
  const total = 720 + ids.length*90 + 250;
  setTimeout(()=>{ layer.classList.add('is-out'); done(); setTimeout(()=> layer.remove(), 500); }, total);
}
function saveTutorialCfg(){ try{ localStorage.setItem(TUTORIAL_CFG_KEY, JSON.stringify(tutorialCfg)); }catch(e){} }
function tutorialDecksFor(st, pick){
  const cfg = tutorialCfg || {}, defs = getCardDefs();
  const valid = d=> d && Object.keys(d).some(id=> defs[id] && d[id]>0) ? Object.fromEntries(Object.entries(d).filter(([id,n])=> defs[id] && n>0)) : null;
  if(st >= 2) return {mine: valid(cfg.myDeck2) || valid(TUTORIAL_FIXED_DECKS[2]) || buildFactionStarterDeck(pick), rival: valid(cfg.rivalDeck2) || valid(cfg.rivalDeck) || valid(TUTORIAL_RIVAL_DECKS[pick]) || tutorialStageOpponentDeck(st, pick)};
  return {mine: valid(cfg.myDeck) || valid(TUTORIAL_FIXED_DECKS[1]) || tutorialStagePlayerDeck(st, pick), rival: valid(cfg.rivalDeck) || valid(TUTORIAL_RIVAL_DECKS[pick]) || tutorialStageOpponentDeck(st, pick)};
}
function tutorialPlainDeck(deck, st){ const out = {};
  Object.entries(deck || {}).forEach(([id, n])=>{ let o = null; try{ o = tutorialLevel0Def(id); }catch(e){ o = null; }
    if(o){ matchDefsOverlay[o.id] = o; out[o.id] = (out[o.id] || 0) + n; } else out[id] = (out[id] || 0) + n; });
  return out; }
function guideToTutorial2(){
  if(guideToTutorial2.on) return; guideToTutorial2.on = true; let tries = 0;
  const go = ()=>{
    const el = document.querySelector('.map-node[data-nodekey="tutorial2"]'), off = matchState || currentTab !== 'play' || loadTutorial2Done() || conquestSelectedNodeKey === 'tutorial2' || guideToTutorial2.at === tabSwitchSeq;
    if(!off && (!el || storyWindowUp()) && ++tries < 60){ setTimeout(go, 300); return; }
    guideToTutorial2.on = false; if(off || !el || storyWindowUp()) return; guideToTutorial2.at = tabSwitchSeq;
    try{ showCoachTip({id:'go-tutorial2', action:true, gate:true, ring:true, text:TX('coach.tap-t-2-then-press-fight')  , anchor:()=> document.querySelector('.map-node[data-nodekey="tutorial2"]')}, el); }catch(e){}
    let n = 0, second = false; const watch = setInterval(()=>{ n++;
      if(matchState || currentTab !== 'play' || (n > 300 && !coachOpen)){ clearInterval(watch); if(coachOpen && /^go-tutorial2/.test(coachOpen.tip.id)) hideCoachTip();   return; }
      const fb = document.getElementById('cnpFightBtn'), panel = document.getElementById('conquestNodePanel');
      if(fb && panel && !panel.hidden && conquestSelectedNodeKey === 'tutorial2' && !second){
        second = true; try{ hideCoachTip(); showCoachTip({id:'go-tutorial2b', action:true, gate:true, text:TX('coach.press-fight'), anchor:()=> document.getElementById('cnpFightBtn')}, fb); }catch(e){} }
    }, 200);
  };
  setTimeout(go, 900);
}
function rel3MomentOn(){ return tutorialRewardPopPending || !!document.querySelector('.is-first-deck .tr-moment'); }
function tutorialCopyLevel0(id){
  try{ if(!copyModelOn()) return; const a = myCardCopies[id] || [], c = a[a.length - 1]; if(!c) return;
    tutorialMarkLevel0(id, c); tutorialHatchlingIfAllZero(id); saveCardCopies(); }catch(e){}
}
function isFactionLevel0Def(d){ return !!(d && d.faction && d.id !== 'wandering-traveller' && !d.token && d.cardType !== 'materia' && d.cardType !== 'equipment'); }
function isBabyLevelDef(d){ return !!(d && d.kind === 'baby' && !d.token && !d.test); }
function queueEggChoice(id, uid){
  if(!id || !uid || !isEggChoiceDef(copyBaseDef(id))) return false;
  const q = eggChoiceQueue(); if(!q.some(x=> x && x.id === id && x.uid === uid)) q.push({id, uid}); saveEggChoiceQueue(q); scheduleEggChoice(); return true;
}
function scheduleEggChoice(ms){ if(typeof document === 'undefined' || typeof setTimeout !== 'function') return; if(eggChoiceTimer) clearTimeout(eggChoiceTimer); eggChoiceTimer = setTimeout(()=>{ eggChoiceTimer = null; showNextEggChoice(); }, ms == null ? 900 : ms); }
function eggChoiceBusy(){ try{ if(typeof matchState !== 'undefined' && matchState && !matchState.over) return true; return !!document.querySelector('.modal-overlay'); }catch(e){ return true; } }
function roadEnemyScheduleLevel(no, hard){ const S = ROAD_LEVEL_CURVE.enemySchedule; if(no == null || no < S.firstMap) return 0;
  if(no <= S.lv1To) return 1; const h = Number.isFinite(hard) ? hard : 0, steps = roadLevelIntroSteps();
  let i = -1; steps.forEach(([, at], k)=>{ if(no >= at) i = k; }); if(i < 0) return 1;
  const [L, at] = steps[i], prevAt = i > 0 ? steps[i - 1][1] : S.firstMap, nextAt = i + 1 < steps.length ? steps[i + 1][1] : null;
  const spread = Math.max(S.spreadMin, Math.min(S.spreadMax, nextAt == null ? S.spreadMax : Math.ceil(S.spreadShare * (nextAt - at))));
  const bar0 = at - prevAt >= S.longWait ? S.introAtLong : S.introAt, bar = bar0 * Math.max(0, 1 - (no - at) / spread);
  return h >= bar - 1e-9 ? L : L - 1; }
function earlyEnemyLevel(node){
  const m = node && mapOfNode(node); if(!m || m.sub) return null; const t = EARLY_ENEMY_LEVEL[mapNumberOf(m.id)]; if(!t) return null;
  const list = roadCurveFights(m), i = Math.max(0, list.findIndex(n=> n === node || n.key === node.key)); return t[Math.min(i, t.length - 1)];
}
function startExpeditionFight(){
  if(typeof BramblewoodRogue === 'undefined' || matchState) return false;
  const run = expeditionLoad().run, rule = expeditionFightRule(run, loadResumeSnapshot()); if(!rule) return false;
  if(rule === 'resume') return resumeAbandonedMatchNow() ? 'resumed' : expeditionFightLost(run.id);
  if(rule === 'lost') return expeditionFightLost(run.id);
  if(run.v === BramblewoodRogue.ROUND_V) return expeditionStartV4(run.id);
  const f = expeditionFightSetup(run); if(!f) return false;
  const rogue = {run: run.id, kind: f.kind, seed: f.seed, rules: f.rules}, rng = expeditionRng(rogue);
  const engine = makeSimEngine(getCardDefs(), rng, {recordEvents: true, battleMode: f.mode, rules: f.rules, aiLevel: f.cpu}), stats = {};
  const players = expeditionDeal(engine, f, run, stats, []), count = d=> Object.values(d).reduce((a, b)=> a + b, 0);
  rng.round(1); currentMatchSeed = f.seed;
  storyBeforeFight();
  matchState = {engine, players, sideOf: id=> id === 1 ? 'A' : 'B', stats, over: false, winner: 0, selectedUid: null, log: [], round: 1, resolving: false,
    mode: 'rogue', active: 1, turnDone: {1: false, 2: false}, awaitingPass: false, deckTotals: {1: count(f.mine), 2: count(f.enemyDeck)},
    speedMult: 2, aiLevel: f.cpu, battleMode: f.mode, opponentName: f.node.name, leaderDefId: null, leaderUid: null, _rogueRng: rng, rogue,
    conquestNode: f.node.key === 'rival' ? null : {mapId: f.mapId, nodeId: f.node.key, kind: f.node.kind, name: f.node.name}};
  const uid = matchUidOf(matchState);
  if(!expeditionUpdate(s=>{ const p = s.run && s.run.id === run.id && s.run.pending; if(!p || p.k !== 'fight' || p.live) return false;
    p.live = uid; s.run.updatedAt = Math.max(Date.now(), (s.run.updatedAt || 0) + 1); return true; })){ matchState = null; return false; }
  lastBoardSig = {1: null, 2: null}; knownBoardUids = new Set();
  renderPlay();
  if(f.kind === 'elite' || f.kind === 'boss') try{ showVersusOpener(CONQUEST_MAPS.find(x=> x.id === f.mapId), f.node, f.myCastle, f.sc.character); }catch(e){}
  return 'started';
}
function expeditionOpen(){ return typeof BramblewoodRogue !== 'undefined' && (loadTutorialDone() || adminModeEnabled || devModeEnabled); }
function bossGroundOf(node){ try{ if(window.FX && FX.V && FX.V.bossFamily && FX.V.bossFamily(node) === 'sea') return 'water'; const map = cd1BossMap(node), B = typeof MAP_BIOME_OF !== 'undefined' ? MAP_BIOME_OF : {}; return BOSS_GROUND[B[map.id] || (map.parent && B[map.parent])] || BOSS_GROUND[FX.G.themeOf({id: map.id})] || 'dust'; }catch(e){ return 'dust'; } }
function bossSplashOf(node, mapId){ const m = node && node.key && (mapId ? {id: mapId} : CONQUEST_MAPS.find(x=> (x.nodes || []).includes(node))), id = m ? conquestNodeId(m.id, node.key) : ''; return BOSS_SPLASH[id] ? Object.assign(BOSS_SPLASH[id], {id}) : null; }
function eng35ExpandDef(d){ const L = eng35Lib(); return L && d ? L.expandDef(d) : d; }
function pk1OpenMapCards(){ return ensureGroup("admin").then(()=> pk1OpenMapCards.apply(this, arguments)); }
function rw3Refresh(){
  try{ ui37Notify(); }catch(e){}
  try{ const ov = document.getElementById('pk1MapCardsOverlay'), c = ov && !ov.hidden && ov._ui32Skills; if(c){ const defs = getCardDefs();
    [['ui22McRewards', ui22McRewardsHTML(c.mapId, defs, c.ok)], ['rw3Free', rw3FreeHTML(c.mapId, defs)]].forEach(([id, html])=>{ const old = ov.querySelector('#' + id); if(!old || !html) return; const t = document.createElement('div'); t.innerHTML = html; old.replaceWith(t.firstElementChild); wireRewardZoom(t); }); } }catch(e){}
  try{ if(packsetLive) packsetLive.draw(); }catch(e){}
}
function ui37Save(){ try{ localStorage.setItem(UI37_KEY, JSON.stringify(ui37Picks)); }catch(e){} }
function ui37Arr(a){ return [...new Set((Array.isArray(a) ? a : []).filter(x=> typeof x === 'string' && x))]; }
function ui37Notify(){ try{ if(ui37Live && ui37Live.ov && ui37Live.ov.isConnected && !ui37Live.ov.hidden) ui37Live.draw(); }catch(e){} }
function applyCloudMapPicks(top, r){
  const localAt = (ui37Picks[top] && ui37Picks[top].localAt) || 0, cloudAt = Date.parse(r.updated_at || '') || 0;
  if(localAt && localAt > cloudAt){ setTimeout(()=>{ if(cloudCardAdmin) ui37Publish(top); }, 4000); return; }
  if(r.deleted || !r.data){ const f = ui37FileEntry(top); if(f) ui37Picks[top] = f; else delete ui37Picks[top]; }   else ui37Picks[top] = {yes: ui37Arr(r.data.yes), no: ui37Arr(r.data.no), t: (r.data.targets && typeof r.data.targets === 'object') ? r.data.targets : {}, after: typeof r.data.after === 'string' ? r.data.after : '', localAt: 0};
  ui37Save(); ui37Notify(); ceRefreshMapChips();
}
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
function packsetResetCuts(){ return ensureGroup("admin").then(()=> packsetResetCuts.apply(this, arguments)); }
function packsetRowsHTML(){ return ensureGroup("admin").then(()=> packsetRowsHTML.apply(this, arguments)); }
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
function fightSafe(fn, label){ try{ return fn(); }catch(e){ try{ console.error('[fight] ' + (label || 'step') + ' failed', e); dbgJ('error', {where: label || 'step', msg: String(e && e.message || e).slice(0, 300)}); }catch(_){} return undefined; } }
function hudSettingsWidgetHTML(){
  return `<div class="settings-wrap">
    <button class="settings-btn" id="settingsBtnHud" type="button" title="Settings" aria-label="Settings" aria-haspopup="true" aria-expanded="false">⚙️</button>
    <div class="settings-panel" id="settingsPanelHud" hidden>
      <div class="settings-panel-title"><span>Settings</span><button type="button" class="settings-close" aria-label="${escapeAttr(_t('Close'))}" title="${escapeAttr(_t('Close'))}">✕</button></div>
      ${(matchState && matchState.drawOffered && !matchState.over) ? `<div class="settings-row"><button type="button" class="btn small primary" id="acceptDrawHudBtn" style="width:100%">🤝 Accept the draw offer</button></div>` : ''}
      <div class="settings-row"><div class="settings-row-label"><span>🔈 ${escapeHtml(TX('ui.sfx1207-master'))}</span><span class="settings-row-val" id="masterVolumeValHud">100%</span></div><input type="range" id="masterVolumeSliderHud" min="0" max="100" step="1" aria-label="${escapeAttr(TX('ui.sfx1207-master'))}"></div>${''  }
      <div class="settings-row">
        <div class="settings-row-label"><span>🌿 Ambience</span><span class="settings-row-val" id="musicVolumeValHud">60%</span></div>
        <input type="range" id="musicVolumeSliderHud" min="0" max="100" step="1" aria-label="Music volume">
      </div>
      <div class="settings-row"><div class="settings-row-label"><span>🎼 Battle music</span><span class="settings-row-val" id="battleMusicValHud">60%</span></div><input type="range" id="battleMusicSliderHud" min="0" max="100" step="1" aria-label="Battle music volume"></div>
      <div class="settings-row"><div class="settings-row-label"><span>🎹 Menu music</span><span class="settings-row-val" id="menuMusicValHud">60%</span></div><input type="range" id="menuMusicSliderHud" min="0" max="100" step="1" aria-label="Menu music volume"></div>
      <div class="settings-row">
        <div class="settings-row-label"><span>🔊 Sound Effects</span><span class="settings-row-val" id="sfxVolumeValHud">100%</span></div>
        <input type="range" id="sfxVolumeSliderHud" min="0" max="100" step="1" aria-label="Sound effects volume">
      </div>
      <div class="settings-row">
        <div class="settings-row-label"><span>💬 Voice</span><span class="settings-row-val" id="voiceVolumeValHud">80%</span></div>
        <input type="range" id="voiceVolumeSliderHud" min="0" max="100" step="1" aria-label="Voice volume">
      </div>
      <div class="settings-row"><div class="settings-row-label"><span>🔉 ${escapeHtml(TX('ui.sfx1207-reduced'))}</span></div><select id="soundReducedSelectHud" aria-label="${escapeAttr(TX('ui.sfx1207-reduced'))}"></select></div>
      <div class="settings-row"><div class="settings-row-label"><span>🎆 ${escapeHtml(TX('ui.ui23-effects'))}</span></div><select id="fxSelectHud" aria-label="${escapeAttr(TX('ui.ui23-effects'))}"></select></div>${''  }
      <div class="settings-row"><div class="settings-row-label"><span>🗨️ Voice lines</span></div><select id="voiceLinesSelectHud" aria-label="Voice lines"></select></div>
      <div class="settings-row"><div class="settings-row-label"><span>💬 ${escapeHtml(TX('ui.multi1-setting'))}</span></div><select id="castleEmoteSelectHud" aria-label="${escapeAttr(TX('ui.multi1-setting'))}"></select></div>
      <div class="settings-row"><div class="settings-row-label"><span>💬 NPC dialogue speed</span></div><select id="dialogueSpeedSelectHud" aria-label="NPC dialogue speed"></select></div>
      <div class="settings-row">
        <div class="settings-row-label"><span>🖼️ Battlefield</span></div>
        <select id="battlefieldBgSelectHud" aria-label="Battlefield background"></select>
      </div>
            <div class="settings-row"><div class="settings-row-label"><span>🌐 Language</span></div><select class="lang-select" aria-label="Language"></select></div>
    </div>
  </div>`;
}
function ribLayerFractions(L, sh){ let below = 0; return L.map(n=>{ const rem = Math.max(0, Math.min(n, sh - below)); below += n; return n > 0 ? rem / n : 0; }); }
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
function ownRowEl(m){ return m ? document.getElementById(viewerHandPid(m) === 1 ? 'rowMine' : 'rowEnemy') : null; }
function updateControlsDisabled(){
  const m = matchState; syncTurnPlayedDim(m); if(!m||m.over) return;
  if(m.mode==='liveRanked' && m.active!==m.liveMySeat){
    ['dropDiscard','skipZone'].forEach(id=>{ const el=document.getElementById(id); if(el) el.classList.add('disabled'); });
    return;
  }
  const me = m.players[viewerHandPid(m)];
  const discardEl = document.getElementById('dropDiscard'); if(discardEl){ discardEl.classList.toggle('disabled', me.discardUsedThisTurn || m.resolving || !pitchAllowedIn(m)); if(!pitchAllowedIn(m)) discardEl.removeAttribute('title'); }
  document.body.classList.toggle('pitch-locked', !pitchAllowedIn(m));
  const skipEl = document.getElementById('skipZone'), fin = battle1CanFinish(m); if(skipEl) skipEl.classList.toggle('disabled', !fin && (m.resolving || !!(m.coop && gdMyDone(m))));
  if(m.finishing && !fin && !m.over) battle1Finishing(m, false);
  if(skipEl && fin && !skipEl.dataset.finish){ skipEl.dataset.finish = '1'; skipEl.textContent = '⏩ ' + TX('ui.battle1-finish'); skipEl.title = TX('ui.battle1-finish'); try{ nav3FightSync(); }catch(e){} }
  const ownRowId = viewerHandPid(m)===1 ? 'rowMine' : 'rowEnemy';
  const ownRowEl = document.getElementById(ownRowId);
  if(ownRowEl) ownRowEl.classList.toggle('row-play-disabled', (me.playedThisTurn && !bloom2TinyLeft(m, me)) || m.resolving);
  const ffEl = document.getElementById('ffBtn'); if(ffEl){ ffEl.innerHTML = ffBtnLabel(m.speedMult); ffEl.title = ffBtnTitle(m.speedMult); }
}
function speedUnlockBanner(m, ffBtn){
  if(!m || adminModeEnabled || !(m.mode === 'conquest' || m.mode === 'dungeon')) return;
  setTimeout(function show(){ if(matchState !== m || m.over) return; if(document.querySelector('.vs-opener, .vs-screen, .sty-stage')) return void setTimeout(show, 300);
    speedUnlockPlate(speedSteps(), document.getElementById('ffBtn') || ffBtn); }, 60);
}
function speedUnlockPlate(steps, ffBtn){
  const sp = speedUnlockNews(steps); if(!sp) return;
  const b = document.createElement('div'); b.className = 'rw5-speed-banner'; b.setAttribute('role', 'status');
  b.innerHTML = `<b>${escapeHtml(TX('ui.rw5-speed-unlocked', {speed: sp}))}</b><small>${escapeHtml(TX('ui.rw5-speed-unlocked-tip'))}</small>`;
  document.body.appendChild(b);
  try{ if(ffBtn) ffBtn.classList.add('rw5-ff-new'); }catch(e){}
  setTimeout(()=>{ b.classList.add('is-out'); setTimeout(()=>{ b.remove(); try{ ffBtn && ffBtn.classList.remove('rw5-ff-new'); }catch(e){} }, 700); }, 3200);
}
function speedKeeps(){ if(SPEED_KEEP_ALWAYS) return true;   try{ const mains = mainConquestMaps(); return adminModeEnabled || !!(mains[5] && conquestMapCleared(mains[5].id)); }catch(e){ return false; } }
function _rgbOf(s){ let x = /rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?/.exec(s); if(x) return [+x[1], +x[2], +x[3], x[4] != null ? +x[4] : 1];
  x = /color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?/.exec(s); return x ? [x[1]*255, x[2]*255, x[3]*255, x[4] != null ? +x[4] : 1] : null; }
function battlefieldTransformCSS(){
  const lo = Math.min(battlefieldPanLo, -battlefieldPanMaxX), hi = Math.max(battlefieldPanHi, battlefieldPanMaxX);
  const total = Math.max(lo, Math.min(hi, battlefieldLeanX + battlefieldPanX));
  battlefieldPanX = total - battlefieldLeanX;
  scheduleBfDividerFit();
  if(Math.abs(battlefieldScale-1)<0.005   && Math.abs(total)<0.5 && Math.abs(battlefieldTilt)<0.05 && Math.abs(battlefieldCenterY)<0.5) return '';
  const turn = Math.abs(battlefieldTilt)>=0.05 ? ` perspective(1800px) rotateY(${battlefieldTilt.toFixed(2)}deg)` : '';
  return `translateX(${total.toFixed(1)}px) translateY(${battlefieldCenterY.toFixed(1)}px)${turn} scale(${battlefieldScale.toFixed(3)})`;
}
function mb2FillMode(m){ return !!(m && (m.raidFull || mb2IsPhone())); }
function mb2ColumnsFor(m, win, wFromCols){
  const R = Math.max(1, m._slotRange|0), N = 2*R + 1, V = win.hi - win.lo + 1;
  return {N, V, wV: wFromCols(V), wN: wFromCols(N), mid: (win.lo + win.hi)/2};
}
function mb2SetSpanLean(sp, scale){
  const x = -sp.mid * sp.pitch * (scale || 1);
  battlefieldLeanX = Math.abs(x) < 0.5 ? 0 : x; battlefieldTilt = 0;
  battlefieldPanLo = Math.min(0, battlefieldLeanX); battlefieldPanHi = Math.max(0, battlefieldLeanX);
}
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
function vis4PatchShieldFx(){ try{ if(!(window.FX && FX.A) || FX.A.__vis4) return; FX.A.__vis4 = true;
  const at = ()=> matchState && matchState.resolving ? (()=>{ const am = animMs(); return am.windup + am.impactPad; })() : 0;
  FX.A.shieldFlare = function(el){ const ms = at(); setTimeout(()=> v3Has() || vis4ShieldHit(el), ms); return new Promise(r=> setTimeout(r, ms + 700)); };
  FX.A.shieldShatter = function(el){ const ms = at(); setTimeout(()=> v3Has() || vis4ShieldBreak(el), ms); return new Promise(r=> setTimeout(r, ms + 800)); }; }catch(e){} }
function drawFlipNewHandCards(m, strip){
  const seen = m._handSeen || (m._handSeen = new Set());
  const opening = seen.size === 0;
  const fresh = [...strip.querySelectorAll('[data-handuid]')].filter(el=> !seen.has(el.getAttribute('data-handuid')));
  fresh.forEach(el=> seen.add(el.getAttribute('data-handuid')));
  if(!fresh.length || !hasGsap() || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  const deck = document.getElementById(viewerHandPid(m) === 1 ? 'deckWidgetBottom' : 'deckWidgetTop') || document.getElementById('deckWidgetBottom');
  if(!deck) return;
  drawFlipVfx(fresh, deck, opening ? 0.9 : 0);
}
function syncHandScroll(){ const st = document.getElementById('handStrip'); if(st) st.classList.toggle('hs-scroll', st.scrollWidth > st.clientWidth + 1); }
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
function editorPitchColsOf(){ return ensureGroup("admin").then(()=> editorPitchColsOf.apply(this, arguments)); }
function idleSweepTarget(){ try{ return JSON.parse(localStorage.getItem(IDLE_SWEEP_KEY) || 'null'); }catch(e){ return null; } }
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
function dbgJ(kind, data){ try{
  if(!dbgOn()) return; const m = typeof matchState !== 'undefined' ? matchState : null;
  if(m && m.players && !m.fxLib && !m.testKit) dbgStart(m); if(!dbgCur) return;
  const e = [Date.now() - dbgCur.t0, kind, m ? m.round || 0 : 0, dbgPhase(m)]; if(data !== undefined) e.push(data);
  dbgCur.log.push(e); if(dbgCur.log.length > 4000) dbgCur.log.splice(100, 1000);
  if(!dbgSaveT) dbgSaveT = setTimeout(dbgSave, 1500);
}catch(e){} }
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
function matchHasTide(m){
  try{ if(m && m.engine && m.engine.getTide && m.engine.getTide()) return true; }catch(e){}
  if(m._hasTide !== undefined) return m._hasTide;
  if(!m.players || !m.players[1] || !m.players[2]) return false;
  const DEFS = getCardDefs(); const isT = id=>{ const e = (DEFS[id && (id.defId || id)] || {}).effects; return !!(e && (e.moonpull || e.tsunami)); };
  let yes = false; try{ const fr = matchFieldRules(m); if(fr && (fr.tide || fr.permaTide || fr.highTide)) yes = true; }catch(e){}
  try{ [1,2].forEach(p=>{ const pl = m.players[p]; if(!pl) return;
    if((pl.deck||[]).some(isT) || (pl.hand||[]).some(isT) || (pl.graveyard||[]).some(isT) || ['left','center','right'].some(l=> (pl.row[l]||[]).some(c=> c && isT(c)))) yes = true; }); }catch(e){}
  return (m._hasTide = yes);
}
function matchHasPhaseCards(m){ return matchHasDefWhere(m, '_hasPhase', e=> e.nocturnal || e.nocturnalHp || e.diurnal || e.diurnalHp || e.diurnalGrant || e.nocturnalGrant || e.crepuscular || e.crepuscularHp || e.crepuscularGrant   || e.moonborn || e.fullMoon || e.fullMoonGrant || e.transform || e.lantern || e.illuminate); }
function syncDarkVeil(m){
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  const dk = (matchFieldRules(m) || {}).dark, lvl = !dk || m.over ? '' : dk === 'absolute' ? 'absolute' : dk === 'pitch' ? 'pitch' : 'dark';
  let v = bf.querySelector(':scope > .dark-veil');
  if(!lvl){ if(v) v.remove(); return; }
  if(!v){ v = document.createElement('div'); v.setAttribute('aria-hidden', 'true'); bf.insertBefore(v, bf.firstChild); }
  v.className = 'dark-veil lvl-' + lvl;
}
function mistPillHTML(m){
  const fr = matchFieldRules(m) || {}; if(!fr.misty || !m || m.over) return '';
  const lines = matchFieldUnrevealed(m) ? null : mistLines(m);
  return bfPillHTML('mist-pill', '🌫️', 'Mist', 'Mist', lines ? pillTipHTML('Mist', lines) : '<b class="pt-h">?</b>', lines ? 'Mist: ' + lines.join(' ') : 'Mist', 'bf:mist', 'misty');
}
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
function tideSceneTarget(m){
  try{ if(!m || !m.engine || !m.engine.getTide || m.mode === 'tutorial' || m.mode === 'liveRanked' || !matchHasTide(m)) return 'none'; const t = m.engine.getTide(); return TIDE_SCENE_Y[t] ? t : 'none'; }catch(e){ return 'none'; }
}
function loadAvatar(){ try{ const a = JSON.parse(localStorage.getItem(AVATAR_KEY)||'null'); if(a && a.character) return Object.assign(defaultAvatar(), a); }catch(e){} return defaultAvatar(); }
function ui16LookName(kind, id){ return TX('ui.ui16-' + kind + '-' + ui16LookOf(kind, id).id); }
function cos2OpenWardrobe(tab){
  if(tab && COS2_CAT_TX[tab]) cos2Tab = tab;
  let ov = document.getElementById('cos2Overlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'cos2Overlay'; ov.className = 'modal-overlay cos2-overlay'; document.body.appendChild(ov);
    ov.addEventListener('click', cos2WardrobeClick); ov.addEventListener('change', cos2WardrobeChange);
    ov.addEventListener('keydown', e=>{ if(e.key === 'Escape'){ e.stopPropagation(); cos2CloseWardrobe(); } }); }
  ov.hidden = false; cos2RenderWardrobe();
  setTimeout(()=>{ const t = ov.querySelector('.cos2-tab.is-on'); if(t){ try{ t.scrollIntoView({block: 'nearest', inline: 'center'}); }catch(e){} t.focus({preventScroll: true}); } }, 30);
}
function p3Rival(m){ m = m || matchState; if(!m) return COS.cleanLook(null);
  return m._p3Rival || (m._p3Rival = COS.cleanLook(m.rivalLook || (m.asyncGhost || m.pvpGhost || {}).avatar)); }
function p3LookOf(pid, m){ m = m || matchState; return m && pid != null && pid !== localPid(m) ? p3Rival(m) : COS.myLook(); }
function hint1Wire(m){
  const box = document.querySelector('.winloss-card .hint1-body'); if(!box) return;
  box.addEventListener('click', e=>{ const b = e.target.closest('[data-h1]'), h = m.hint1; if(!b || !h) return; const act = b.dataset.h1;
    if(act === 'later'){ const s = hint1Load(); s.no = Date.now(); hint1Save(s); m.hint1 = null; box.closest('.loss-tip').remove(); return; }
    if(act === 'undo'){ h.undo(); h.undo = null; }
    else if(JSON.stringify(myDeckCounts) === h.was && !deckDraftActive()) h.undo = deckSwapApply({outs: h.out, in: h.card, n: 3});
    else return;
    box.innerHTML = hint1BodyHTML(h); const f = box.querySelector('[data-h1]'); if(f) f.focus({preventScroll: true});
  });
}
function res3EggCardId(kind){ const id = 'egg-' + (EGG_KINDS[kind] ? kind : 'woodland'); return getCardDefs()[id] ? id : null; }
function hasGsap(){ return typeof gsap !== 'undefined'; }
function boardCardEl(uid){ return document.querySelector(`.board-card[data-uid="${uid}"]`); }
function trueSightVfx(el){ fx7Run(el, 1200, (add, r)=>{ const cx = r.width/2 - 22, cy = r.height*.4;
  add('eye', `left:${cx}px; top:${cy}px;`, [{transform:'scaleY(.08)', opacity:0}, {transform:'scaleY(1)', opacity:1, offset:.2}, {transform:'scaleY(1)', opacity:1, offset:.78}, {transform:'scaleY(.08)', opacity:0}], {still:true, ms:1000, peak:.95});
  add('pupil', `left:${r.width/2 - 5}px; top:${cy + 7}px;`, [{transform:'translateX(0)', opacity:0}, {transform:'translateX(-9px)', opacity:1, offset:.3}, {transform:'translateX(9px)', opacity:1, offset:.6}, {transform:'translateX(0)', opacity:0}], {ms:1000});
  add('ring', `left:${r.width/2 - 30}px; top:${cy - 18}px; --c:#ffd56e;`, [FX7_C(0, 0, .4, 0), Object.assign(FX7_C(0, 0, 1, .8), {offset:.4}), FX7_C(0, 0, 1.6, 0)], {ms:900, delay:200}); }); }
function oreClangVfx(el){ fx7Run(el, 1000, (add, r)=>{ const cx = r.width/2, cy = r.height*.5;
  add('ring', `left:${cx - 30}px; top:${cy - 30}px; --c:#8fb0d8;`, [FX7_C(0, 0, .3, .9), FX7_C(0, 0, 1.5, 0)], {still:true, ms:600, peak:.7});
  for(let i = 0; i < 3; i++){ const dx = (i - 1)*r.width*.26;
    add('ore', `left:${cx - 7}px; top:${cy - 7}px;`, [FX7_C(0, 0, .3, 0), Object.assign(FX7_C(dx*.6, -r.height*.22 - (i % 2)*8, 1.1, 1), {offset:.35, easing:'ease-in'}), Object.assign(FX7_C(dx, -r.height*.02, 1, 1), {offset:.7}), FX7_C(dx, 4, .8, 0)], {ms:760, delay:i*70}); } }); }
function fx9AmbushVfx(att, tgt){
  const card = att && att.closest ? (att.closest('.board-card') || att) : null; if(!card || !card.isConnected || !card.animate || !fxAtLeast('low')) return Promise.resolve();
  const calm = reducedMotion() || !fxAtLeast('med'), W = card.offsetWidth || 80, H = card.offsetHeight || 100, h = fx9CardHost(card, 950); if(!h) return Promise.resolve();
  fx9Piece(h, 'shade').animate([{opacity:0}, {opacity:1, offset:.12}, {opacity:1, offset:.6}, {opacity:0}], {duration:800, fill:'forwards'});
  const ey = fx9Piece(h, 'eyes'), T = s=> `translate(-50%, -50%) scaleY(${s})`; ey.textContent = '● ●';
  ey.animate(calm ? [{opacity:0}, {opacity:1, offset:.2}, {opacity:1, offset:.6}, {opacity:0}]
    : [{opacity:0, transform:T(.2)}, {opacity:1, transform:T(1), offset:.12}, {transform:T(1), offset:.3}, {transform:T(.1), offset:.36}, {transform:T(1), offset:.42}, {opacity:1, offset:.62}, {opacity:0, transform:T(1)}], {duration:800, fill:'forwards'});
  if(!calm){
    for(let i = 0; i < 7; i++){ const a = (195 + i*25)*Math.PI/180, d = W*(.28 + (i % 3)*.12), p = fx9Piece(h, 'smoke', `left:${(W/2).toFixed(0)}px; top:${(H*.86).toFixed(0)}px;`), P = (k, s)=> `translate(calc(-50% + ${(Math.cos(a)*d*k).toFixed(1)}px), calc(-50% + ${(Math.sin(a)*d*k*.7 - (k > .5 ? 6 : 0)).toFixed(1)}px)) scale(${s})`;
      p.animate([{opacity:0, transform:P(0, .4)}, {opacity:.9, transform:P(.4, 1), offset:.25}, {opacity:0, transform:P(1, 2)}], {duration:600, delay:320 + i*10, easing:'ease-out', fill:'forwards'}); }
    const tc = tgt && tgt.isConnected && tgt.closest ? (tgt.closest('.board-card') || tgt) : null;
    if(tc){ const a = card.getBoundingClientRect(), b = tc.getBoundingClientRect(), s = a.width / W || 1, dx = (b.left + b.width/2 - a.left - a.width/2) / s, dy = (b.top + b.height/2 - a.top - a.height/2) / s, L = Math.hypot(dx, dy)*.8, R = `rotate(${(Math.atan2(dy, dx)*57.3).toFixed(1)}deg)`;
      if(L > 4) fx9Piece(h, 'slash', `left:${(W/2).toFixed(0)}px; top:${(H/2).toFixed(0)}px; width:${L.toFixed(0)}px;`).animate([{opacity:0, transform:R + ' scaleX(0)'}, {opacity:1, transform:R + ' scaleX(1)', offset:.35}, {opacity:0, transform:R + ' scaleX(1)'}], {duration:320, delay:380, easing:'ease-out', fill:'forwards'}); }
  }
  return new Promise(res=> setTimeout(res, 800));
}
function cleanseVfx(el){
  if(!el || reducedMotion() || !fxAtLeast('low')) return;
  const tile = el.querySelector('.card-tile') || el; const fx = document.createElement('span'); fx.className = 'cleanse-fx'; fx.setAttribute('aria-hidden','true');
  fx.innerHTML = Array.from({length:7}, (_, k)=> `<i style="left:${10 + k*12}%; animation-delay:${(k%3)*0.08}s"></i>`).join('');
  tile.appendChild(fx); setTimeout(()=> fx.remove(), 1100);
}
function enemyHandCountHTML(p){
  if(!p) return ''; const n = (p.hand || []).length;
  return `<span class="enemy-hand-count${n ? '' : ' is-zero'}" id="enemyHandCount" title="Cards in the enemy's hand: ${n}" aria-label="Enemy hand: ${n} card${n===1?'':'s'}">${n} ✋</span>`;
}
function ui14HitBonus(ev){
  const m = matchState; if(!m || !ev || ev.source || ev.armorBlocked || ev.targetUid == null || !(ev.dmg > 0)) return null;
  const e = (getCardDefs()[ev.attDefId] || {}).effects || {}; if(!e.hunter && !e.executioner) return null;
  const rc = m.replayCards && m.replayCards[ev.targetUid]; if(!rc || !(rc.hp > 0)) return null;
  const E = m.engine || {}, num = v=> v === true ? 1 : Math.max(0, Number(v) || 0);
  let live = null; try{ [1, 2].forEach(pid=> ['left', 'center', 'right'].forEach(s=> (m.players[pid].row[s] || []).forEach(c=>{ if(c.uid === ev.targetUid) live = c; }))); }catch(e2){}
  const t = Object.assign({}, live || {}, rc, {uid: ev.targetUid, defId: rc.defId || ev.targetDefId});
  let n = 0, wet = false;
  if(e.hunter){ const vs = E.hunterVsOf ? E.hunterVsOf(e) : 'weak';
    const marked = vs === 'weaker' ? false   : vs === 'wounded' ? !!(E.sk3ExecLow && E.sk3ExecLow(t)) : vs === 'frozen' ? (t.frozen > 0)   : vs === 'weak' ? !!(E.sk3Weak && E.sk3Weak(t)) : vs === 'bleed' ? t.bleed > 0 : vs === 'exposed' ? t.exposed > 0
      : vs === 'wet' ? !!(E.wetCountOf && E.wetCountOf(live || t) > 0) : (t.poison > 0 || t.gpoison > 0);
    if(marked){ n += num(e.hunter); wet = vs === 'wet'; } }
  if(e.executioner && E.sk3ExecLow && E.sk3ExecLow(t)) n += num(e.executioner);
  n = Math.round(n);
  if(!(n > 0) || !(ev.dmg > n)) return null;
  return {n, type: wet ? 'water' : ev.dmgType, kind: e.hunter ? 'hunter' : 'executioner'};
}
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
function eqHeldHazardUid(){
  const m = matchState; if(!m || m.over || m.resolving) return null; const pl = m.players && m.players[viewerHandPid(m)]; if(!pl) return null; const defs = getCardDefs();
  const pick = uid=>{ const hc = uid != null && pl.hand.find(h=> h.uid === uid); return hc && eqIsHazardDef(defs[hc.defId]) ? hc.uid : null; };
  const el = document.querySelector('#handStrip .card-tile.dragging') || (bwPressedCard && bwPressedCard.isConnected ? bwPressedCard : null);
  const fromEl = el ? pick(Number(el.getAttribute('data-handuid'))) : null; return fromEl != null ? fromEl : pick(m.selectedUid);
}
function n1RevengeVfx(ev){ const to = boardCardEl(ev.targetUid), r = zoneFellAt(ev.attUid); try{ SoundKit.lastBlow && SoundKit.lastBlow(); }catch(e){} if(!to) return;
  const ms = r ? vrLook('lastBlow', to, {from: r}) || 0 : 0, m = matchState, c = currentCardByUid(ev.targetUid);
  const land = ()=>{ if(matchState !== m) return; const el = boardCardEl(ev.targetUid); if(el){ const kill = !!(c && !(c.hp - ev.dmg > 0)); if(vrLook('contact', el, {dmg:ev.dmg, type:ev.dmgType, stop:60, kill}) && vfx7Draws()) cd1Flash(el, kill, ev.dmgType, ev.dmg); dnFloat(el, ev.dmg, {type:ev.dmgType, mods:ev.mods}); } zoneHp(ev.targetUid, -(ev.dmg || 0)); };
  if(ms > 0) setTimeout(land, ms); else land(); }
function fxEnv(){
  return {
    el: uid=> uid == null ? null : boardCardEl(uid),
    tile: uid=>{ const e = uid == null ? null : boardCardEl(uid); return e ? (e.querySelector('.card-tile') || e) : null; },
    defs: getCardDefs(), fxOf: id=> ((getCardDefs()[id]||{}).effects)||{},
    battlefield: document.getElementById('battlefieldEl'),
    at: (ms, fn)=> setTimeout(()=>{ try{ fn(); }catch(e){} }, Math.max(0, ms|0)),
    once: key=> skillFxOnce(key),
    fxAtLeast, reduced: reducedMotion(), level: fxLevel(),
    hitAtMs: ev=>{ try{ return eighthHitAtMs(ev); }catch(e){ return 300; } },
    sound: (name, ...a)=>{ try{ if(typeof SoundKit !== 'undefined' && SoundKit[name]) SoundKit[name](...a); }catch(e){} },
    match: matchState,
  };
}
function rainSync(m){
  const bf = document.getElementById('battlefieldEl'); if(!bf || !window.FX || !FX.V || !FX.V.rain) return;
  const covered = !!m && !m.testKit && shadersEnabled();
  const storm = fxAtLeast('med') && !!bf.querySelector(':scope > .fxv-f-storm');
  FX.V.rain(bf, !!m && !m.over && bf.classList.contains('is-raining') && fxAtLeast('low') && !reducedMotion() && !covered && !bf.classList.contains('has-shader') && !storm, m && m.resolving);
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
function vrLook(k, el, o){ try{ const V = window.FX && FX.V; return el && V && V[k] && !document.hidden && fxAtLeast('low') && !reducedMotion() ? V[k](el, Object.assign({level: fxLevel(), speed: vfx7Speed()}, o)) : 0; }catch(e){ return 0; } }
function v4Logs(from, side, n, wait){
  const m = matchState, V = window.FX && FX.V; if(!m || !V || !V.pileOf || !(n > 0)) return 0; const pid = side === 'A' ? 1 : 2, mine = pid === viewerHandPid(m), id = 'hudLumberPill' + (mine ? '' : 'Enemy');
  return vrLook('lumberGained', V.pileOf(mine), {from, n, wait, land: (i, k)=>{ if(matchState !== m) return; if(!document.getElementById(id)) renderFieldResources(m); const pill = document.getElementById(id); if(!pill) return;
    const t = [...pill.childNodes].find(x=> x.nodeType === 3 && /\d/.test(x.data)), cur = t ? parseInt(t.data, 10) : NaN,   max = m.players[pid].lumber | 0; if(cur < max) t.data = ' ' + Math.min(max, cur + (i < k - 1 ? 1 : n - k + 1)); if(i === k - 1) floatText(pill, '+' + n, 'v4sp', {noIcon: true}); }}); }
function v3Arise(el, c, lands){ return vrLook('arise', el, {lands, w: vrWeight(c && (c.maxHp || c.hp) || 0), ground: vrGround()}); }
function loadRecentOpponents(){ try{ return JSON.parse(localStorage.getItem(RECENT_OPP_KEY)||'[]') || []; }catch(e){ return []; } }
function matTileHTML(d, o){ const admin = typeof adminModeEnabled !== 'undefined' && adminModeEnabled;
  return `<div class="mat-tile" data-defid="${escapeAttr(d.id)}">${matIconHTML(d.id, {size: 'xl', n: o && o.n, tap: !admin})}</div>`; }
function matPopClose(){ const p = document.getElementById('matPop'); if(p) p.remove(); }
function scalesFound(){ const f = loadDialogueFlags(); return DRAGON_SCALE_NODES.filter(n=> f[scaleFlagKey(n)]); }
function scaleNodeAt(mapId, key){ return DRAGON_SCALE_NODES.find(n=> n.map===mapId && n.key===key) || null; }
function homePlaces(){
  const r = homeReadyCount(), out = [], community = ['friends', 'ranking', 'guild'].filter(t=> tabOpen(t)), add = (k, ico, label, n, go, clear)=> out.push({k, ico, label, n, go, clear});
  if(expeditionOpen()) add('exp', '📌', TX('ui.ex-title'), 0, ()=>{ expView = 'front'; homeGo('play', 'expedition'); });
  if(tabOpen('quests')) add('quests', '📌', 'Notices', r.q, ()=> openQuestsModal(), r.q > 0);
  if(tabOpen('deck')) add('achv', '🏆', 'Achievements', r.a, ()=> homeGo('achievements'));
  if(featureUnlocked('tavern')) add('tavern', '🍺', 'The Tavern', 0, ()=> openTavern());
  if(community.length) add('comm', '👥', 'Community', 0, ()=> switchTab(community[0]));
  if(res4TrailOpen()) add('trek', '🚐', TX('ui.res4-trail-name'), 0, ()=> switchTab('trail'));
  if(featureUnlocked('market')) add('market', '🧺', 'Flea Market', 0, ()=> homeGo('market'));
  try{ if(tabOpen('raid') && featureUnlocked('raid') && loadDialogueFlags()['raidgate_note']) add('raidgate', '🐲', raidTabLabel(), 0, ()=> homeGo('play', 'raid')); }catch(e){}
  try{ if(rel2MurgleOpen()) add('murgle', '🐸', 'Murgle Mayhem', 0, ()=>{ conquestSelectedMap = 'm8'; conquestSelectedNodeKey = null; playSubTab = 'conquest'; switchTab('play'); }); }catch(e){}
  return out;
}
function villageAge(){ const m = mainConquestMaps(), i = VL_AGES.slice(1).reverse().findIndex(n=> m[n] && conquestMapCleared(m[n].id)); return i < 0 ? 0 : 4 - i; }
function villageLamps(){
  clearTimeout(villageLamps.t); if(villageOn() && !lateReady()){ villageLamps.t = setTimeout(villageLamps, 800); return; }
  const lit = villageOn() ? villageLit() : {}, put = (b, k, name)=>{ const has = b.querySelector('.vl-lan'); if(!!lit[k] === !!has) return; if(has){ has.remove(); b.removeAttribute('aria-label'); if(name) b.setAttribute('aria-label', name); }
    else{ b.insertAdjacentHTML('beforeend', VL_LAMP); b.setAttribute('aria-label', vlT('lit', {place: _t(name || VL[k].name())})); } };
  document.querySelectorAll('#nav3Tabs [data-n3]').forEach(b=>{ const k = VL_BAR[b.dataset.n3]; if(k) put(b, k); }); const av = document.getElementById('nav3Avatar'); if(av) put(av, 'you', av.title || TX('ui.home-profile'));
  const el = document.querySelector('#view-home .vl'), of = o=> Object.keys(o).sort().join(); if(el && el.vl && currentTab === 'home' && !matchState && of(el.vl.S.lit) !== of(lit)) villageSheet(el);
}
function renderHome(){
  const root = document.getElementById('view-home'), vl = villageOn(); document.body.classList.toggle('vl-on', vl);
  const arenaHome = tabOpen('arena') && featureUnlocked('arena');
  const raidHome = tabOpen('raid') && featureUnlocked('raid'), dgHome = dungeonsTabOpen();
  const drLabel = nav3Layout() === 'A' ? ''   : raidHome && dgHome ? TX('ui.nav1-dungeons-raids') : raidHome ? (()=>{ try{ return liveRaidDefs().length >= 2 ? 'Raids' : 'Raid'; }catch(e){ return 'Raid'; } })() : dungeonTabLabel();
  const rsnap = (!matchState && loadTutorialDone()) ? loadResumeSnapshot() : null;
  const rejoin = rsnap ? `${(rsnap.conquestNode && rsnap.conquestNode.name) || RESUME_MODE_LABEL[rsnap.mode] || 'Your fight'} · round ${rsnap.round||1}` : '';
  const at = root.contains(document.activeElement) && document.activeElement, held = at && (at.id ? '#' + CSS.escape(at.id) : ['data-hometab', 'data-n5'].filter(k=> at.hasAttribute(k)).map(k=> `[${k}="${CSS.escape(at.getAttribute(k))}"]`)[0]);
  root.innerHTML = vl ? homeVillageHTML(rejoin) : `${homeSceneHTML()}
    <div class="home-menu is-hv2${nav3Layout() === 'A' ? ' is-n5' : ''}">
      <div class="home-menu-mark">🌰</div>
      <h1 class="home-menu-title">Bramblewood Arena</h1>
      ${levelBadgeHTML()}
      ${''  }
      ${nav3Layout() === 'A' ? nav5MenuHTML({rejoin, locked: !(loadTutorialDone() || adminModeEnabled || devModeEnabled)}) 
        : loadTutorialDone() || adminModeEnabled || devModeEnabled ? homeV2HTML({rejoin, arenaHome, raidHome, dgHome, drLabel})   : homeLockHTML()}
      <p class="home-discover-hint tip-ticker" id="homeTipTicker" aria-live="polite"></p>
    </div>`;
  if(vl){ document.body.classList.toggle('vl-night', villageNight()); villageLevel(); root.querySelector('#vlAge').onclick = ()=>{ try{ SoundKit.woodKnock(); }catch(e){} villageSheet('ages'); }; villageLamps(); villageSheet(root.querySelector('.vl')); }
  else{ nav5Wire(root); adminReelBtn(root); }
  root.querySelectorAll('[data-hometab]').forEach(b=> b.addEventListener('click', ()=>{ const t = b.getAttribute('data-hometab');
    if(t === 'tavern') openTavern(); else homeGo(t); }));
  setTimeout(()=>{ try{ if(currentTab === 'home') rel2TellMurgle(); }catch(e){} }, 1200);
  setTimeout(()=>{ try{ if(currentTab === 'home' && raidgateOpen()) renderHome(); }catch(e){} }, 1300);
  { const nf = homeNextFight(), fb = document.getElementById('homeFightBtn'); if(fb && nf) fb.addEventListener('click', ()=> nf.node.pro ? startProFight(nf.node.key) : startConquestMatch(nf.map.id, nf.node.key, {stage:true}));
    root.querySelectorAll('.hv2-card[data-defid]').forEach(c=> c.addEventListener('click', ()=> openCardDetail(c.dataset.defid, {shownLevel: +c.dataset.shownLevel})));
    const on = (id, f)=>{ const e = document.getElementById(id); if(e) e.addEventListener('click', f); };
    on('homeChipRaid', ()=> homeGo('play', 'raid')); on('homeChipEgg', ()=> switchTab('nest')); on('homeChipClaim', ()=>{ if(homeReadyCount().q) openQuestsModal(); else homeGo('achievements'); }); on('homeMoreBtn', ()=> nav3MoreSheet()); root.querySelectorAll('.hv2-place').forEach(b=>{ const was = wireLongPressLabel(b); b.addEventListener('click', e=>{ if(was()){ e.stopImmediatePropagation(); e.preventDefault(); } }, true); }); }
  const rj = document.getElementById('homeRejoinBtn'); if(rj) rj.addEventListener('click', ()=>{ if(!resumeAbandonedMatchNow()) renderHome(); });
  const ab = document.getElementById('homeArenaBtn'); if(ab) ab.addEventListener('click', ()=> homeGo('play', 'arena'));
  { const fg = document.getElementById('homeForgeBtn'); if(fg) fg.addEventListener('click', ()=>{ codexSubTab = 'forge'; switchTab('codex'); }) }
  const rb = document.getElementById('homeRaidBtn'); if(rb) rb.addEventListener('click', ()=> homeGo('play', raidHome ? 'raid' : 'dungeons'));
  setTimeout(()=>{ try{ checkXpMilestones(); }catch(e){} }, 900);
  if(!vl){ wireHomeMenuFlourish(root);
  wireHomeScene(root);
  try{ mountSceneShader(root.querySelector('.hs-back'), {scale: 0.5, intensity: 0.8}); }catch(e){}
  if(loadTutorialDone()) startTipTicker(document.getElementById('homeTipTicker')); }
  setTimeout(()=>{ if((loadConquestProgress().completed || []).some(x=> !/^(m1|mtut):/.test(x))) whenLate(()=> pzCall('pzHome')); }, 1500);
  if(held){ const b = root.querySelector(held); if(b) b.focus({preventScroll: true}); }
}
function homeGo(tab, sub){
  if(tab === 'play') playSubTab = sub || 'conquest';
  if(tab === 'codex') codexSubTab = sub || 'browse';
  if(tab === 'deck'){ deckSubTab = 'list'; deckHeroView = false; deckOpenBuilderOnce = false; }
  if(tab === 'achievements'){ achvFilter = 'all'; achvTier = ''; achvReward = ''; }
  switchTab(tab);
}
function itemsUsableIn(m){ return !!m && !m.over && ITEM_PVE_MODES.has(m.mode) && !m.testKit && featureUnlockedSafe('fieldkit'); }
function packCommonShare(no){ if(!(no > 0)) return null; return no < PACK_COMMON_SHARE.length ? PACK_COMMON_SHARE[no] : 30; }
function saveShopPacksOverride(){ return ensureGroup("admin").then(()=> saveShopPacksOverride.apply(this, arguments)); }
function currencyPillHTML(kind, extraCls){
  const meta = CURRENCY_META[kind] || {glyph:'', label:kind};
  return `<span class="hud-pill cur-pill ${extraCls||''}" data-cur-kind="${escapeAttr(kind)}" title="${escapeAttr(meta.label)}">${meta.glyph} ${myCurrencies[kind]||0}<span class="cur-label">${escapeHtml(meta.label)}</span></span>`;
}
function adminCurrencyTap(kind){
  if(!adminModeEnabled || !adminAllowed() || !CURRENCY_META[kind]) return null;
  const from = Math.max(0, Math.floor(Number(myCurrencies[kind]) || 0)), to = adminCurrencyTapNext(from);
  myCurrencies[kind] = to; saveCurrencies();
  try{ logTxn({action:'adminCurrencyTap', source:'Admin', currency: kind, before: from, after: to}); }catch(e){}
  return {from, to};
}
function nav4Title(tab){ const f = NAV4_TITLE[nav4Of(tab || currentTab)]; return f ? f() : ''; }
function nav4ShopGo(mode){ return ()=>{ const b = currentTab === 'shop' && document.querySelector('[data-nav1shop="' + mode + '"]'); if(b){ b.click(); return; } shopMode = mode; shopSelected = null; switchTab('shop'); }; }
function ux1207TabFades(){ const bars = [...document.querySelectorAll('#appWrap .pb-shortcuts, #appWrap .codex-sub-tabs, #appWrap .play-subtabs')], on = bars.map(e=> e.scrollWidth - e.clientWidth - e.scrollLeft > 6); bars.forEach((e, i)=>{ if(e.classList.contains('has-more') !== on[i]) e.classList.toggle('has-more', on[i]); }); }
function handPoseAt(x, y){
  if(!document.body.classList.contains('bw-in-match')){ handBoxC = null; return handPose(''); }
  const g = handBoxC || (handBoxC = handBox()); if(!g) return handPose('');
  const dx = parseFloat(handVars['--hand-dx']) || 0, cur = document.documentElement.dataset.hand;
  const top = g.t + (cur === 'down' ? 4 : cur === 'up' ? -12 : 0);
  handPose(y >= top && x >= g.l + dx - 12 && x <= g.r + dx + 12 ? 'up' : y < g.bfB ? 'down' : '');
}
function nav3FightSync(){ const fb = document.getElementById('nav3FightBar'); if(!fb) return; const ff = document.getElementById('ffBtn'), sk = document.getElementById('skipZone'), set = (id, f)=>{ const e = fb.querySelector('#' + id); if(e) f(e); };
  set('n3fSpeed', e=>{ e.innerHTML = ff ? ff.innerHTML : '⏩'; e.setAttribute('aria-label', ff ? ff.getAttribute('aria-label') || '' : ''); e.setAttribute('aria-disabled', String(!!ff && ff.getAttribute('aria-disabled') === 'true'));   e.hidden = !ff; });
  try{ fightRailSync(); }catch(e){} set('n3fPass', e=>{ e.textContent = sk ? sk.textContent.replace('⏭', '').trim() : ''; e.hidden = !sk; e.classList.toggle('disabled', !!(sk && sk.classList.contains('disabled'))); });
  fb.querySelectorAll('[data-real]').forEach(b=>{ const r = document.getElementById(b.dataset.real); if(b.id !== 'n3fSpeed' && b.id !== 'n3fPass'){ b.hidden = !r; if(r) b.setAttribute('aria-label', r.getAttribute('aria-label') || r.title || ''); } });
  try{ handCentre(); }catch(e){}   }
function nestState(){ try{ const n = JSON.parse(localStorage.getItem(NEST_KEY)||'{}'); return {nurse: n.nurse || null, eggs: Array.isArray(n.eggs) ? n.eggs : [], built: Number.isFinite(n.built) ? n.built : undefined, ground: n.ground}; }catch(e){ return {nurse:null, eggs:[]}; } }
function decorateHolo(root){
  (root || document).querySelectorAll('.card-tile.is-holo').forEach(t=>{
    if(t.querySelector(':scope > .holo-layer')) return;
    const l = document.createElement('span'); l.className = 'holo-layer'; l.setAttribute('aria-hidden','true'); t.appendChild(l);
    if(t.classList.contains('holo-starlight')){
      const gl = document.createElement('span'); gl.className = 'holo-glitter'; gl.setAttribute('aria-hidden','true');
      gl.innerHTML = Array.from({length:9}, (_, k)=> `<i style="left:${(11 + (k*37)%80)}%;top:${(9 + (k*53)%82)}%;animation-delay:${(k*0.37)%2.6}s"></i>`).join('');
      t.appendChild(gl);
    }
    const kind = t.classList.contains('holo-molten') ? 'molten' : t.classList.contains('holo-sakura') ? 'sakura' : t.classList.contains('holo-sparkle') ? 'sparkle' : t.classList.contains('holo-frost') ? 'frost' : '';
    if(kind){
      const f = document.createElement('span'); f.className = 'foil-fx'; f.setAttribute('aria-hidden','true');
      if(kind === 'molten') f.innerHTML = [12, 31, 52, 68, 86].map((x, k)=> `<i style="left:${x}%; --len:${14 + (k*11)%22}px; animation-delay:${-(k*1.7)%6}s"></i>`).join('');
      if(kind === 'sakura') f.innerHTML = Array.from({length:12}, (_, k)=> `<i style="left:${(k*29)%96}%; --d:${6 + (k*1.3)%4}s; --dl:${-(k*0.9)}s; --sx:${((k%5) - 2)*10 + 8}px; transform:scale(${0.8 + (k%3)*0.2})"></i>`).join('');
      if(kind === 'sparkle') f.innerHTML = Array.from({length:12}, (_, k)=> `<i style="left:${(9 + (k*41)%84)}%; top:${(7 + (k*59)%86)}%; --dl:${((k*0.31)%1.9).toFixed(2)}s; --h:${(k*67)%360}"></i>`).join('');
      t.appendChild(f);
    }
    const g = document.createElement('span'); g.className = 'holo-glare'; g.setAttribute('aria-hidden','true'); t.appendChild(g);
  });
  try{ if(window.ProcFX) ProcFX.decorateOld(root || document); }catch(e){}
}
function packCardReached(d, reach){
  if(reach === Infinity) return true;
  const s = cardSourceOf(d); if(!basicPackTierOf(d) && (s.kind !== 'pack' || Number(s.tier) === 11)) return true;
  { const f = cardFirstMapList(d), pt = f ? null : basicPackTierOf(d); if(f ? reach < f.n : pt && reach < (PACK_TIER_FROM_MAP[pt] != null ? PACK_TIER_FROM_MAP[pt] : packMapRange(pt)[0])) return false; }
  return rarityRevealedForPlayer(d.rarity, reach);
}
function ui9PackLevelPick(){
  try{ const defs = getCardDefs(), ok = id=> defs[id] && !defs[id].locked && !defs[id].token && getCardLevel(id) < 10;
    const owned = [...myUnlockedCardIds].filter(ok); if(!owned.length) return null;
    const md = (myDecks || []).find(d=> d.id === mainDeckId) || getActiveDeck(), counts = (md && md.counts) || {};
    const inDeck = owned.filter(id=> (counts[id] | 0) > 0), pool = inDeck.length ? inDeck : owned;
    return pool[Math.floor(Math.random() * pool.length)]; }catch(e){ return null; }
}
function legendaryHeldBack(d){ try{ return !!d && roadRarityStep(d.rarity) >= roadRarityStep('legendary') && trackMapReached() < 21; }catch(e){ return false; } }
function grantFactionPack(id, n, opts){ if(!FACTION_PACKS[id]) return []; const out = [];
  for(let i = 0; i < (n||1); i++){ const c = creditFactionPack(id); if(!c){ const o = loadFactionPacks(); o[id] = (o[id]||0) + 1; saveFactionPacks(o); continue; } out.push(c); if(!(opts && opts.silent)) queuePackReveal(c.pack, c.o); }
  return out; }
function clanOfMap(mapId){ return Object.keys(CLAN_TOKENS).find(k=> CLAN_TOKENS[k].maps.includes(mapId)) || ''; }
function clanTokenChance(mapId, node, first){
  const id = clanOfMap(mapId); if(!id || !node || node.kind === 'tutorial' || !clanPool(id).length) return 0;
  const bk = baseKind(node.kind || 'skirmish'), k = /boss/.test(node.kind + bk)   ? 2 : bk === 'skirmish' ? 0 : 1; if(first && k) return 1;
  return CLAN_DROP.find(x=> (mapNumberOf(mapId) || 0) <= x[0])[1][k];
}
function clanRoll(id, rng){
  rng = rng || Math.random; const out = [], room = {}; clanPool(id).forEach(k=> room[k] = clanRoomOf(k));
  for(let i = 0; i < CLAN_CARDS; i++){ let left = Object.keys(room).filter(k=> room[k] > 0); if(!left.length) break; const fresh = left.filter(k=> !out.includes(k)); if(fresh.length) left = fresh;
    const sh = clanShares(left); let x = rng(), s = sh[sh.length - 1]; for(const q of sh){ x -= q.p; if(x < 0){ s = q; break; } }
    const k = s.ids[Math.min(s.ids.length - 1, Math.floor(rng() * s.ids.length))]; out.push(k); room[k]--; }
  return out;
}
function factionPackPool(fp, which){
  const defs = getCardDefs();
  if(which === 'general') return packCardPool(defs, 'basic', false, true  ).filter(id=> !(fp.own && packPoolOf(defs[id]) === fp.own));
  if(fp.kind === 'faction') return faction2SideIds(fp.faction);
  const ofPeople = id=>{ try{ const ps = peopleOfCard(defs[id]); return fp.people === 'folk' ? (ps.size === 0 || ps.has('folk')) : ps.has(fp.people); }catch(e){ return false; } };
  return packCardPool(defs, 'basic', false, true).filter(ofPeople);
}
function freePacksPayOwed(){ const done = loadConquestProgress().completed || [], f = loadDialogueFlags(), mains = mainConquestMaps();
  const due = [25, 30, 35, 40].filter(n=> mains[n] && !f['boss:pack' + n] && done.includes(conquestNodeId(mains[n].id, mapRewardNodeKey(mains[n]))));
  due.forEach(n=>{ setDialogueFlag('boss:pack' + n, true); holdPackForArmoury({kind:'free', id:MAP_FREE_PACKS[n]}); }); return due.length; }
function grantFreePack(id, n, opts){ const out = [];
  for(let i = 0; i < (n||1); i++){ const c = creditFreePack(id); if(!c){ const o = loadFreePacks(); o[id] = (o[id]|0) + 1; saveFreePacks(o); continue; } out.push(c); if(!(opts && opts.silent)) queuePackReveal(c.pack, c.o); }
  return out; }
function nodeFirstClearPacks(mapId, node){
  const out = []; if(!node) return out;
  if(node.firstPack) out.push({kind:'free', id:node.firstPack});
  if(node.firstFactionPack) out.push({kind:'faction', id: FACTION_PACKS[node.firstFactionPack] ? node.firstFactionPack : 'mine'});
  if(!node.firstPack && !node.firstFactionPack){ const rp = SKIRMISH_FIRST_PACKS[mapId + ':' + node.key]; if(rp) out.push(Object.assign({}, rp)); }
  if(!node.firstPack) try{ mapEndPackRefs(mapId, node).forEach(r=> out.push(r)); }catch(e){}
  try{ const idx = mainConquestMaps().findIndex(m=> m.id === mapId), pid = MAP_FREE_PACKS[idx]; if(pid && !node.firstPack && mapRewardNodeKey(mainConquestMaps()[idx]) === node.key) out.push({kind:'free', id:pid}); }catch(e){}
  return out;
}
function ui17BuyAgainState(){ return ensureGroup("pack").then(()=> ui17BuyAgainState.apply(this, arguments)); }
async function createGuild(name, tag, icon){
  if(!sbClient || !cloudUserId) return {error:'Not signed in.'};
  const { data, error } = await sbClient.from('guilds').insert({name, tag, icon: icon||'🛡️', created_by: cloudUserId}).select().maybeSingle();
  if(error) return {error: /duplicate|unique/i.test(error.message) ? 'That guild name or tag is already taken.' : error.message};
  if(!data) return {error: TX('net.something-went-wrong')};
  let { error: memberErr } = await sbClient.from('guild_members').insert({guild_id: data.id, profile_id: cloudUserId, role:'owner'});
  if(memberErr) ({ error: memberErr } = await sbClient.from('guild_members').insert({guild_id: data.id, profile_id: cloudUserId, role:'owner'}));
  if(memberErr){
    let removed = false;
    try{ const { data: gone, error: delErr } = await sbClient.from('guilds').delete().eq('id', data.id).eq('created_by', cloudUserId).select('id'); removed = !delErr && !!(gone && gone.length); }catch(e){}
    if(removed) return {error: TX('net.guild-create-rolled-back', {err: netErrText(memberErr)})};
    guildBrowseList = null;
    return {error: TX('net.guild-create-half-done', {name: data.name, err: netErrText(memberErr)}), halfDone: true};
  }
  return {data};
}
function openGuildRenameDialog(){
  if(!myGuild || document.getElementById('guildRenameOverlay')) return;
  const g = myGuild, have = renameTickets();
  const ov = document.createElement('div'); ov.id = 'guildRenameOverlay'; ov.className = 'name-prompt-overlay';
  ov.innerHTML = `<form class="name-prompt" role="dialog" aria-modal="true" aria-labelledby="grTitle" autocomplete="off" novalidate>
    <div class="np-ico" aria-hidden="true">${escapeHtml(g.icon || '🛡️')}</div>
    <h2 id="grTitle">${escapeHtml(TX('ui.guild-rename-title'))}</h2>
    <p>${escapeHtml(TX('ui.guild-rename-rules', {min: GUILD_NAME_MIN, max: GUILD_NAME_MAX}))}</p>
    <input id="grInput" type="text" maxlength="${GUILD_NAME_MAX}" minlength="${GUILD_NAME_MIN}" value="${escapeAttr(g.name || '')}" aria-label="${escapeAttr(TX('ui.guild-rename-title'))}" aria-describedby="grMsg grCost">
    <p id="grCost">${escapeHtml(have ? TX('ui.guild-rename-cost', {n: have}) : TX('ui.guild-rename-no-ticket', {price: RENAME_TICKET_PRICE}))}</p>
    <p class="name-len-msg" id="grMsg" role="alert" aria-live="polite" hidden></p>
    <button type="submit" class="btn primary big" id="grOk" ${have ? '' : 'aria-disabled="true"'}>${escapeHtml(TX('ui.guild-rename-ok'))}</button>
    ${have ? '' : `<button type="button" class="btn" id="grShop">${escapeHtml(TX('ui.guild-rename-to-shop'))}</button>`}
    <button type="button" class="btn" id="grCancel">${escapeHtml(TX('ui.guild-rename-cancel'))}</button></form>`;
  document.body.appendChild(ov);
  const inp = ov.querySelector('#grInput'), msg = ov.querySelector('#grMsg'), okBtn = ov.querySelector('#grOk');
  const say = t=>{ msg.textContent = t; msg.hidden = !t; if(t) inp.setAttribute('aria-invalid', 'true'); else inp.removeAttribute('aria-invalid'); };
  const close = ()=>{ ov.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = e=>{ if(e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  setTimeout(()=>{ inp.focus(); inp.select(); }, 50);
  inp.addEventListener('input', ()=> say(''));
  ov.querySelector('#grCancel').addEventListener('click', close);
  ov.addEventListener('pointerdown', e=>{ if(e.target === ov) close(); });
  const shopBtn = ov.querySelector('#grShop'); if(shopBtn) shopBtn.addEventListener('click', ()=>{ close(); shopMode = 'premium'; shopSelected = 'ticket:1'; switchTab('shop'); });
  ov.querySelector('form').addEventListener('submit', async e=>{
    e.preventDefault(); if(okBtn.disabled) return;
    if(renameTickets() < 1){ say(TX('ui.guild-rename-no-ticket', {price: RENAME_TICKET_PRICE})); denyShake(okBtn); return; }
    const chk = guildNameProblem(inp.value, g.name); if(chk.err){ say(chk.err); denyShake(inp); inp.focus(); return; }
    okBtn.disabled = true; say('');
    const res = await renameGuild(g.id, chk.name, g.name);
    okBtn.disabled = false;
    if(res.error){ say(res.error); if(!res.notOn){ denyShake(inp); inp.focus(); } return; }
    close();
    if(myGuild && myGuild.id === g.id) myGuild.name = res.name;
    guildBrowseList = null;
    try{ SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e2){}
    showToast(TX('toast.guild-renamed', {name: res.name, n: renameTickets()}), 'ok');
    if(currentTab === 'guild') renderGuild();
  });
}
function wireAboutYou(){
  const m = document.getElementById('ayBMonth'), d = document.getElementById('ayBDay');
  if(!m) return;
  const save = ()=>{
    const p = loadPersonal();
    if(m.value && d.value) p.birthday = `${String(m.value).padStart(2,'0')}-${String(d.value).padStart(2,'0')}`;
    else if(!m.value && !d.value) delete p.birthday;
    savePersonal(p); checkBirthdayGift();
  };
  m.addEventListener('change', save); d.addEventListener('change', save);
}
function res3LevelRewardName(k){ if(k === 'card') return TX('ui.res3-lt-card'); if(k === 'faction') return (FACTION_PACKS[myFactionPackIdSafe()] || {}).name || TX('ui.res3-lt-faction');
  if(k === 'leaves') return TX('ui.res4-lt-leaves', {gold: RES4_LEVEL_LEAVES.gold, dust: RES4_LEVEL_LEAVES.dust});
  const p = getShopPacks().find(x=> x.id === res4LevelPackId(k)); return p ? p.name : k; }
function res3LevelTrackHTML(pack){
  const L = playerLevelInfo(), pct = L.need ? Math.round(L.into / L.need * 100) : 0, steps = [];
  for(let n = L.level + 1; steps.length < 6 && n <= L.level + 12; n++){ const g = res3LevelRewardsAt(n); if(g.length || steps.length < 3) steps.push({n, g}); }
  return `<section class="res3-lt" aria-label="${escapeAttr(TX('ui.res3-lt-aria', {n: L.level, into: L.into, need: L.need}))}">
    <div class="res3-lt-now"><b class="res3-lt-lv">⭐ ${escapeHtml(TX('ui.res3-lt-level', {n: L.level}))}</b><span class="res3-lt-bar"><span style="width:${pct}%"></span></span><small>${escapeHtml(TX('ui.res3-lt-xp', {into: L.into, need: L.need}))}</small></div>
    <ol class="res3-lt-next">${steps.map((s, i)=> `<li class="res3-lt-step${i === 0 ? ' is-next' : ''}" tabindex="0" data-tip="${escapeAttr(s.g.length ? s.g.map(res3LevelRewardName).join(' + ') : TX('ui.res3-lt-none'))}"><span class="res3-lt-n">${escapeHtml(TX('ui.res3-lt-level', {n: s.n}))}</span><span class="res3-lt-gift" aria-hidden="true">${s.g.length ? s.g.map(k=> !pack || k === 'card' || k === 'leaves' ? res3LevelRewardIcon(k) : pack({id: k === 'faction' ? myFactionPackIdSafe() : res4LevelPackId(k), icon: res3LevelRewardIcon(k)}, 'is-mini')).join('') : '·'}</span><span class="sr-only">${escapeHtml(s.g.map(res3LevelRewardName).join(', '))}</span></li>`).join('')}</ol>
  </section>`;
}
function res4TrailState(){
  const month = res4MonthKey(); let st = res4TrailRead();
  if(!st){ st = res4TrailFresh(month); res4TrailSave(st); }
  if(st.month !== month){ const old = st; st = res4TrailFresh(month, old); res4TrailSave(st); res4TrailPayLeftovers(old, st); st = res4TrailRead() || st; }
  const day = localDayKey(), week = weekKey(); let dirty = false;
  if(st.day !== day){ st.day = day; st.dayTiers = []; dirty = true; }
  if(st.week !== week){ st.week = week; st.weekTiers = []; st.ch = []; st.chPaid = []; st.decks = []; dirty = true; }
  if(!st.ch.length){ st.ch = res4TrailDrawChallenges(week); if(st.ch.length) dirty = true; }
  if(dirty) res4TrailSave(st);
  return st;
}
function renderProfile(){
  const root = document.getElementById('view-profile');
  const acctOpen = !!root.querySelector('#cloudAccountPanel[open]');
  const bg = typeof conquestSelectedMap === 'string' && TENT_BG.has(conquestSelectedMap) ? conquestSelectedMap : 'm1';
  root.innerHTML = `<div class="pf">
    <div class="pf-scene" aria-hidden="true" style="background-image:url('${artUrl('tentative/bg-' + bg)}')"></div>
    ${profileHeroHTML()}
    ${res3LevelTrackHTML(rewardPackBoosterHTML)  }
    <div class="pf-sheet">
      ${profileCollectionCardHTML()  }
      ${profileAchievementsCardHTML()}
      <div class="pf-wallet"><div class="pf-wallet-row">${['gold','gems','dust','metal'].concat(featureUnlockedSafe('tavern') || (myCurrencies.beer||0) > 0 ? ['beer'] : []).concat(blossomsShown() ? ['blossoms'] : []  ).map(k=> currencyPillHTML(k)).join('')}</div></div> ${''  }
      ${profileUpgradesHTML()  }
      ${profileMedalsHTML()  }
      ${loadRecentOpponents().length ? matchLogPanelHTML()   : ''}
      ${profileAccountHTML(aboutYouHTML() + tutorialResetHTML()   + `<button type="button" class="btn small ghost pf-logout" id="logoutBtn">🚪 ${escapeHtml(TX(isSignedIn() ? 'ui.pf-signout' : 'ui.pf-logout'))}</button>`)}
    </div>
    ${adminProfileToolsHTML()}
  </div>`;
  if(acctOpen) document.getElementById('cloudAccountPanel').open = true;
  wireMatchLogPanel(root);
  document.getElementById('pfAvatarBtn').onclick = openCharacterEditor;
  root.querySelectorAll('[data-cos2-open]').forEach(b=> b.onclick = ()=> cos2OpenWardrobe(b.dataset.cos2Open));
  document.getElementById('pfAchvBtn').onclick = ()=> switchTab('achievements');
  { const sb = document.getElementById('pfScoreBtn'); if(sb) sb.onclick = ()=>{ let open = true; try{ open = tabOpen('codex'); }catch(e){} if(!open) return; codexSubTab = 'browse'; switchTab('codex'); }; }
  wireAboutYou(); wireAdminProfileTools(); wireTutorialReset(root);
  document.getElementById('pfRivalsBtn').onclick = openRivalsView;
  document.getElementById('logoutBtn').addEventListener('click', async()=>{
    if(isSignedIn()){ if(!(await bwAsk(TX('dialog.sign-out-your-progress-is-saved')  ))) return; signOutAndSwitch(); return; }
    if(!(await bwAsk(TX('dialog.log-out-your-decks-currencies-and')))) return;
    clearMyProfile();
    matchHistoryList = null;
    showLoginScreen();
  });
  const statusLine = document.getElementById('cloudSyncStatusLine');
  if(statusLine) statusLine.textContent = !sbClient ? 'Cloud sync unavailable right now.' : (isSignedIn() ? '✅ Active, your progress is backed up' : (cloudReady ? 'Playing as a guest.' : 'Connecting…'));
  wireAuthForm('profile', mode=>{
    showToast(mode==='create' ? TX('toast.account-created-everything-you-ve-done') : TX('toast.logged-in-this-device-now-has'), 'ok');
    renderProfile(); refreshAuthGateUI(); fix3AfterSignIn();
  });
  const pwForm = document.getElementById('addPasswordForm');
  if(pwForm) pwForm.addEventListener('submit', async e=>{
    e.preventDefault();
    const pw = document.getElementById('addPasswordInput').value; const m = document.getElementById('addPasswordMsg');
    const say = (t,err)=>{ m.hidden=false; m.textContent=t; m.classList.toggle('error',!!err); };
    if(pw.length<8){ say('Use at least 8 characters.', true); return; }
    try{ const { data, error } = await sbClient.auth.updateUser({password:pw}); if(error) throw error; if(data && data.user) cloudSessionUser = data.user; say('Saved — you can now also log in with your email and this password.'); }
    catch(err){ say(authErrorText(err), true); }
  });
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
function renderFriendsListOnly(){ const el = document.getElementById('frLists'); if(el){ el.innerHTML = friendsListHTML(); } }
function rpcMissing(err){ const code = String((err && err.code) || ''), msg = String((err && (err.message || err.details)) || ''); return code === 'PGRST202' || code === '42883' || /could not find the function/i.test(msg); }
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
function currentTimeOfDay(){ return document.body && document.body.dataset.tod || timeOfDay(); }
function splashArtURL(){
  const v = getComputedStyle(document.documentElement).getPropertyValue('--splash-art').trim();
  const m = v.match(/^url\((['"]?)(.*)\1\)$/); return m ? m[2] : '';
}
function mapHeadSeenList(){ try{ const a = JSON.parse(localStorage.getItem(MAP_HEAD_SEEN_KEY) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } }
function showMapVeil(host, map, layer){
  if(!host || !map) return;
  host.querySelectorAll(':scope > .map-veil').forEach(v=> v.remove());
  const n = typeof mapNumberOf==='function' ? mapNumberOf(map.id) : null;
  const cave = mapBlotsOut(map);
  const v = document.createElement('div'); v.className = 'map-veil' + (cave ? ' is-cave' : ''); v.setAttribute('role', 'status');
  v.innerHTML = `<div class="mv-card"><span class="mv-ico" aria-hidden="true">${map.icon||'🗺️'}</span><b class="mv-name">${escapeHtml(map.name)}</b>${n!=null ? `<small class="mv-num">Map ${n}</small>` : ''}<span class="mv-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="sr-only">Loading the map…</span></div>`;
  host.appendChild(v); try{ SoundKit.mapOpen(); }catch(e){}
  const t0 = performance.now();
  let done = false;
  const lift = ()=>{ if(done) return; done = true; const wait = Math.max(0, 350 - (performance.now() - t0));
    setTimeout(()=>{ v.classList.add('is-lifting'); setTimeout(()=> v.remove(), 520); if(cave) caveLightSpread(document.getElementById('conquestCanvas')); }, wait); };
  const fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
  const layerReady = new Promise(res=>{ if(!layer || layer.drawn) res(); else layer.onFirstFrame = res; });
  Promise.all([fontsReady, layerReady]).then(()=> requestAnimationFrame(()=> requestAnimationFrame(lift)));
  setTimeout(lift, 1800);
}
function mapIsOutdoors(mapId){ const k = (typeof ShaderM !== 'undefined' && ShaderM) ? ShaderM.MAP_KIND[mapId] : 0; return k !== 3 && k !== 6; }
function settingsOutsideTap(e){ const t = e.target; if(!SETTINGS_OPEN.size || (t && t.nodeType === 1 && (!t.isConnected || t.closest('.settings-wrap, [data-real="settingsBtnHud"]')))) return; if(performance.now() - settingsChangedAt < 800) return; closeAnyOpenSettingsPanel(); }
function castleEmoteMode(m){ return !!m && !m.over && !m.watch && !m.testKit && !m.fxLib && !m.puzzle && !m.replay && !['tutorial', 'sandbox', 'pc'].includes(m.mode) && castleEmotesOn(); }
function castleCastSrc(who){ return `art/${CASTLE_CAST[who] ? 'portraits' : 'wayside'}/${who}.png`; }
function castleEmoteIn(side, p, name){
  const m = matchState, now = Date.now(); if(!m || !p || !castleEmotesOn() || castleEmoteMuted() || !castleEmoteOf(p.e) || ((m.over || m.resultDecided) && p.e === 'laugh')) return false;
  const k = name || side, at = m._m1In || (m._m1In = {}); if(now - (at[k] || 0) < CASTLE_EMOTE_GAP_MS - 400) return false; at[k] = now;
  if((side !== castleEmoteSide(m) || name) && !m._m1Heard){ m._m1Heard = true; castleEmotePaint(castleEmoteSide(m) === 'A' ? 'B' : 'A'); }
  return castleEmoteShow(side, {e: p.e, who: Object.prototype.hasOwnProperty.call(CASTLE_CAST, p.who) ? p.who : 'courier', skin: CASTLE_EMOTE_SKIN[p.skin] === p.e ? p.skin : '', name});
}
function duelRandom(){ return [...crypto.getRandomValues(new Uint8Array(16))].map(x=> (x % 36).toString(36)).join(''); }
async function duelSeal(key, o){ const iv = crypto.getRandomValues(new Uint8Array(12)); return duelB64(iv) + '.' + duelB64(await crypto.subtle.encrypt({name: 'AES-GCM', iv}, key, new TextEncoder().encode(JSON.stringify(o)))); }
function duelMyCode(){ let o = null; try{ o = JSON.parse(localStorage.getItem(DUEL_KEY) || 'null'); }catch(e){} if(!(o && gdCodeValid(o.code) && Date.now() - o.at < 864e5)){ o = {code: CoopM.newRoomCode(), at: Date.now()}; try{ localStorage.setItem(DUEL_KEY, JSON.stringify(o)); }catch(e){} } return o.code; }
async function duelListen(){
  const D = DUEL; if(!D) return; D.state = 'wait'; D.t0 = Date.now(); gdDefs(); duelDropOld(); clearInterval(D.timer); if(D.net){ try{ D.net.close(); }catch(e){} D.net = null; }
  const turn = D.turn = (D.turn | 0) + 1, mine = ()=> DUEL === D && D.turn === turn;
  for(let i = 0; i < 75 && !sbClient && !BW.packed && BW.server; i++){ await new Promise(r=> setTimeout(r, 200)); if(!mine()) return; }
  for(let i = 0; i < 100 && sbClient && sbClient.getChannels && sbClient.getChannels().some(c=> c.topic === 'realtime:coop-room-duel-' + D.code); i++){ await new Promise(r=> setTimeout(r, 100)); if(!mine()) return; }
  try{ if(!D.keys) D.keys = await duelKeys(); }catch(e){} if(!mine()) return; D.net = D.keys ? duelTransport(D.code) : null; if(!D.net){ D.state = navigator.onLine === false ? 'offline' : 'noserver'; return duelRender(); }
  D.net.onMessage(msg=>{ if(mine()) duelMsg(msg); }); if(D.net.onStatus) D.net.onStatus(()=>{ if(mine() && D.state !== 'go'){ D.state = 'offline'; duelRender(); } });
  const beat = ()=>{ if(!mine()) return; if(D.state === 'wait' || D.state === 'slow'){ if(D.again && Date.now() - D.t0 > DUEL_SLOW_MS){ D.again = false; duelRender(); } if(!D.host) duelHi(D); if(!D.host && D.state === 'wait' && Date.now() - D.t0 > DUEL_SLOW_MS){ D.state = 'slow'; duelRender(); } } };
  beat(); clearInterval(D.timer); D.timer = setInterval(beat, DUEL_HI_MS); duelRender();
}
function duelWatch(m){
  duelSeen = Date.now(); clearInterval(duelQuietTimer); let box = null;
  duelQuietTimer = setInterval(()=>{ if(matchState !== m || m.over){ clearInterval(duelQuietTimer); if(box) box.remove(); return; }
    try{ liveMatchSub.send({type:'broadcast', event:'beat', payload:{}}); }catch(e){}
    const quiet = Date.now() - duelSeen > DUEL_QUIET_MS; if(!quiet){ if(box){ box.remove(); box = null; } return; } if(box || document.hidden) return;
    bwChoice({title: TX('ui.multi1-quiet', {name: m.liveOpponentName}), body: TX('ui.multi1-quiet-2'), choices: [{key:'leave', label: TX('ui.ar3-leave'), primary: true}, {key:'stay', label: TX('ui.multi1-wait'), ghost: true}]}).then(k=>{ box = null; if(matchState !== m || m.over) return; if(k === 'leave') endMatch(); else duelSeen = Date.now(); });
    box = [...document.querySelectorAll('.bw-text-dialog')].pop();
  }, 5000); }
function duelNextSend(m, k){ const N = duelNextOf(m); N.at = Date.now(); try{ liveMatchSub.send({type:'broadcast', event:'next', payload: k ? {k} : {k: N.mine.k, n: N.mine.n, seen: !!N.foe}}); }catch(e){} }
function duelNextPlain(m){ const d = m.duel; if(duelNextOf(m).done) return; duelNextSend(m, 'again'); m._nextGo = true; const left = m._next.gone; endMatch(); duelAgain(left && d.host ? {host: true} : d); }
function duelNextPaint(m){ const el = matchState === m && document.querySelector('.m2-next'); if(!el) return; const f = el.contains(document.activeElement); el.outerHTML = duelNextHTML(m); if(f){ const b = document.querySelector('.m2-twist:not([disabled])') || document.getElementById('wlPrimaryBtn'); if(b) b.focus({preventScroll: true}); } }
function standsHost(D, net, msg){
  const m = matchState; if(!msg || typeof msg.from !== 'string' || msg.from.length > 24) return; if(msg.t === 'hi') return void net.send(msg.from === D.peer ? D.answer : standsNo(D, msg.from));
  if(msg.t !== 'watch' || !m || !m.duel || !m.duel.host || (!STANDS.has(msg.from) && standsN() >= STANDS_MAX)) return; const was = standsN(), ask = !STANDS.has(msg.from) || !!msg.ask; STANDS.set(msg.from, Date.now());
  if(ask && !m.resolving && Date.now() - (standsHost.at || 0) > 700){ standsHost.at = Date.now(); standsSend(m, 'board', liveStateOf(m)); } if(standsN() !== was) standsPaint(m); }
function standsPaint(m){ const c = document.querySelector('.live-opponent-tag'), old = document.querySelector('.m2-eyes'); if(old) old.remove(); if(c && matchState === m) c.insertAdjacentHTML('afterend', standsTagHTML(m)); }
function arriveCall(uid, d){ const m = matchState, now = Date.now(); if(!m || !d || voiceLinesMode() === 'off') return false; if(arriveCalls.match !== m){ arriveCalls.match = m; arriveCalls.seen = new Set(); }
  const f = typeof Sound3 !== 'undefined' && Sound3.callOf(d); if(!f || arriveCalls.seen.has(f) || now - arriveCalls.at < 900 || now < barkBusyUntil) return false; const el = boardCardEl(uid); let ok = false; SoundKit.at(el, ()=>{ ok = barkCall(d); }); if(ok){ arriveCalls.seen.add(f); arriveCalls.at = now; } return ok; }
function rankState(kind, s){
  s = s || rankLoad(); const RK = BramblewoodRank; if(s[kind]) return RK.ensureSeason(s[kind], rankMonth());
  const st = RK.newState(kind, rankMonth()); if(kind === 'collection' && myRating !== RANK_MEAN) st.placement.prior = {mu: Math.max(50, Math.min(600, rankFromRating(myRating))), sd: RK.config().placement.returnSd};
  return st;
}
function rankAtLeastName(r){ const i = BramblewoodRank.config().ladder.names.findIndex(n=> n.toLowerCase() === String(r || '').toLowerCase()), st = rankState('collection'); return i >= 0 && Math.max(st.best | 0, rankLv(BramblewoodRank.shown(st))) > i; }