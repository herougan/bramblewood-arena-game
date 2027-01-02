
function grantBraceText(g){ g = g || {}; const st = (g.attack || g.health) ? [`+${Number(g.attack)||0}/+${Number(g.health)||0}`] : [];
  return '{' + st.concat(Object.entries(g).filter(([k])=> k !== 'attack' && k !== 'health').map(([k, v])=>{ const pd = PASSIVE_DEFS.find(p=> p.key===k); return `${pd ? pd.label : k}${v === true ? '' : ' ' + v}`; })).join(', ') + '}'; }
function giHunterParts(v, e){ const vs = e && e.hunter ? e.hunterVs : (Array.isArray(v) ? v[0] : null), n = e && e.hunter ? numOr(e.hunter, 1) : (Array.isArray(v) ? numOr(v[1], 1) : 1);
  return {vs: GI_HUNTER_VS.includes(vs) ? vs : 'weak', n}; }
function n1Dies(def){ const e = (def && def.effects) || {}; return !!(e.injuredDeadly && numOr(e.injured, 1) >= (Number(def.health) || 0)); }
function eng50GrantText(t){ const k = t && t.skill; if(!k) return ''; const p = PASSIVE_DEFS.find(x=> x.key === k), v = t[k];
  return ((p && p.label) || k) + (typeof v === 'number' && v > 0 && !(p && p.kind === 'boolean') ? ' ' + v : ''); }
function zoneSignHTML(k){ const z = ZONE_LOOK[k]; if(!z) return ''; let on = 0; try{ on = window.FX && FX.V && FX.V.zoneSign && FX.V.zoneSign(k, z.c, z.good); }catch(e){} return `<i class="zn-sg zs-${k}${on ? ' on' : ''}" aria-hidden="true">${on ? '' : z.icon}</i>`; }
function proLateSideLevel(mapId){
  const m = CONQUEST_MAPS.find(x=> x.id === mapId); if(!m || !m.sub) return null; const own = mapNumberOf(mapId), open = mapUnlockNumberOf(mapId); if(!(open > own)) return null;
  const main = mainConquestMaps().find(x=> mapNumberOf(x.id) === open); if(!main) return null; const fights = roadCurveFights(main); if(!fights.length) return null;
  let t = 0; fights.forEach(n=>{ try{ t += roadEnemyLevelExact(n) || 0; }catch(e){} }); return Math.round(t / fights.length * 100) / 100; }
function roadNever(r){ return ROAD_NEVER.includes(ROAD_RARITY_STEPS[roadRarityStep(r)]); }
function syncLateSkillDefs(){ const have = new Set(SKILL_DEFS.map(s=> s.key));   PASSIVE_DEFS.forEach(p=>{ if(p && p.key && !have.has(p.key)){ have.add(p.key); SKILL_DEFS.push(passiveToSkillDef(p)); } }); }
function sknew1TokText(k, v, e){ const n = e && e[k] ? numOr(e[k], 1) : (Array.isArray(v) ? numOr(v[1], 1) : numOr(v, 1)); return TX('ui.sknew1-tok-' + k, {who: sknew1WhoText(k, sknew1Who(k, e, v)), n}); }
function undiscoveredSkillsOf(d){ const e = d && d.effects; if(!e || (typeof adminModeEnabled !== 'undefined' && adminModeEnabled)) return []; const met = skillMetNow(); if(!met) return [];
  return Object.keys(e).filter(k=>{ if(!skillValOn(e[k]) || met.has(k) || UI18_NOT_SKILL.has(k)) return false; return plainSkillDefKeys().has(k); }); }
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
function cheat2State(){ const ls = cheat2Ls(); let st = null; try{ st = JSON.parse((ls && ls.getItem(CHEAT2_KEY)) || 'null'); }catch(e){}
  st = st && typeof st === 'object' ? st : {}; if(!st.seal || typeof st.seal !== 'object') st.seal = {}; if(!Array.isArray(st.flags)) st.flags = [];
  st.sent = +st.sent || 0; st.clock = +st.clock || 0; return st; }
function cheat2Put(st){ const ls = cheat2Ls(); try{ if(ls) ls.setItem(CHEAT2_KEY, JSON.stringify(st)); }catch(e){} }
function cheat2Seal(key, text){ const st = cheat2State(), h = cheat2Hash(text), a = Array.isArray(st.seal[key]) ? st.seal[key] : [];
  st.seal[key] = [h].concat(a.filter(x=> x !== h)).slice(0, 6); cheat2Put(st); }
function cheat2OnCopiesSave(copies, text){
  cheat2SealCheck();
  const big = Object.keys(copies || {}).filter(id=> Array.isArray(copies[id]) && copies[id].length > CHEAT2_COPIES_MAX);
  if(big.length && !cheat2AdminOn()) cheat2Flag('copies-impossible', {ids: big.slice(0, 10)});
  if(text != null) cheat2Seal(CHEAT2_SEALED[1], text);
}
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
function _cardDefsExpire(){
  let live = false; try{ live = !!(matchState && !matchState.over); }catch(e){}
  if(live && _cardDefsCache){ setTimeout(_cardDefsExpire, 1000); return; }
  _cardDefsCache = null; _cardDefsTick = false;
}
function noteSighted(defIds){
  if(!defIds || (matchState && (matchState.fxLib || matchState.mode === 'rogue'))) return;
  if(matchState && matchState.watch) return;
  const defs = getCardDefs();
  defIds = defIds.map(id=> (defs[id] && defs[id].derivedFrom) || id);
  let changed = false;
  const fresh = [];
  { const seen = seenCardIds(); let added = false; for(const id of defIds){ if(id && defs[id] && !seen.has(id)){ seen.add(id); added = true; fresh.push(id); } }
    if(added){ try{ localStorage.setItem(SEEN_KEY, JSON.stringify([...seen])); }catch(e){} } }
  if(fresh.length && matchState && !matchState.over){ const until = Date.now() + 4500; matchState.newSeenUntil = matchState.newSeenUntil || {}; fresh.forEach(id=>{ matchState.newSeenUntil[id] = until; }); setTimeout(()=>{ document.querySelectorAll('.board-card .seen-new').forEach(e=>{ const id = e.closest('.board-card') && e.closest('.board-card').dataset.defid; if(!matchState || !matchState.newSeenUntil || !(matchState.newSeenUntil[id] > Date.now())) e.remove(); }); }, 4600); }
  for(const id of defIds){
    const d = defs[id];
    if(!d || myDiscoveredCardIds.has(id) || !isCardHiddenForPlayer(d)) continue;
    myDiscoveredCardIds.add(id); changed = true;
    if(d.hidden === true) discoverQueue.push(id);
    try{ if(matchState && !matchState.over){ (matchState.discoveredThisMatch = matchState.discoveredThisMatch || []).push(id); } }catch(e){}
  }
  if(changed){ saveDiscovered(); pumpDiscoverQueue(); }
}
function pumpDiscoverQueue(){
  if(discoverShowing || !discoverQueue.length) return;
  if(matchState && matchState.over){ const seen = new Set(matchState.discoveredThisMatch||[]); for(let i = discoverQueue.length - 1; i >= 0; i--) if(seen.has(discoverQueue[i])) discoverQueue.splice(i, 1); if(!discoverQueue.length) return; }
  const id = discoverQueue.shift();
  const d = getCardDefs()[id]; if(!d){ pumpDiscoverQueue(); return; }
  discoverShowing = true;
  const el = document.createElement('div');
  el.className = 'discover-pop';
  el.setAttribute('role', 'status');
  el.innerHTML = `<div class="discover-burst"></div><div class="discover-card">${cardTileHTML(d, {inPlay:true, size:'full'  })}</div><div class="discover-text"><span class="discover-title">✨ Discovered!</span><span class="discover-name">${escapeHtml(d.name)}</span></div>`;
  document.body.appendChild(el);
  try{ SoundKit.quick && SoundKit.quick(); }catch(e){}
  requestAnimationFrame(()=> el.classList.add('show'));
  setTimeout(()=>{ el.classList.remove('show'); el.classList.add('leave'); }, 2600);
  setTimeout(()=>{ el.remove(); discoverShowing = false; pumpDiscoverQueue(); }, 3100);
}
function packExtrasList(t){
  try{ if(typeof getShopPacks === 'function'){ const p = getShopPacks().find(x=> (+x.pool || 1) === t && Array.isArray(x.extras)); if(p) return p.extras.filter(x=> typeof x === 'string' && x); } }catch(e){}
  const l = (PACK_EXTRAS_BASE || {})[String(t)]; return Array.isArray(l) ? l.filter(x=> typeof x === 'string' && x) : [];
}
function rw3Keys(){ return [...new Set(Object.keys(rw3State.r || {}).concat(Object.keys(rw3State.f || {})))]; }
function rw3List(k){ return [...new Set([].concat((rw3State.r || {})[k] || [], (rw3State.f || {})[k] || []))]; }
function rw3IsBaby(d){ if(!d || d.kind !== 'baby' || d.token || isEasterEgg(d) || rw3IsReward(d)) return false; const k = cardSourceOf(d).kind; return k === 'pack' || k === 'base' || k === 'unsorted'; }
function mapBandStyle(n){ n = Math.max(0, n|0); const t = n <= 20 ? n/20 : Math.min(1, (n - 21)/19); const mix = Math.round(30 + 58*t);
  return `--band:${mapBandColour(n)}; --band-mix:${mix}%;${t > 0.72 ? ' --band-fg:#fbf3e4;' : ''}`; }
function wtbHasWorthy(v){ if(Array.isArray(v)) return v.some(wtbHasWorthy); if(v && typeof v === 'object') return Object.keys(v).some(k=> k === 'worthy' || wtbHasWorthy(v[k])); return v === 'worthy'; }
function wtbFix(v){
  if(Array.isArray(v)){ const a = v.map(wtbFix); return v.includes('worthy') && v.includes('bounty') ? a.filter((x, i)=> x !== 'bounty' || a.indexOf(x) === i) : a; }
  if(v && typeof v === 'object'){
    const o = {}; Object.keys(v).forEach(k=>{ if(k !== 'worthy') o[k] = wtbFix(v[k]); });
    if('worthy' in v){ const n = x=> x === true ? 1 : Math.max(0, Number(x)||0); const w = n(v.worthy), b = n(o.bounty); if(w > 0 || b > 0) o.bounty = Math.max(w, b); }
    return o;
  }
  return v === 'worthy' ? 'bounty' : v;
}
function migrateWorthyToBounty(d){
  if(!d || typeof d !== 'object') return d;
  const keys = ['effects', 'equip', 'granted'].filter(k=> d[k] && wtbHasWorthy(d[k]));
  const snap = d.deletedSnapshot && typeof d.deletedSnapshot === 'object' ? migrateWorthyToBounty(d.deletedSnapshot) : d.deletedSnapshot;
  if(!keys.length && snap === d.deletedSnapshot) return d;
  const out = Object.assign({}, d); keys.forEach(k=>{ out[k] = wtbFix(d[k]); }); if(snap !== d.deletedSnapshot) out.deletedSnapshot = snap;
  return out;
}
function net1OvrPlan(cache, list, build){
  if(!cache || cache.build !== build || !cache.rows || typeof cache.rows !== 'object' || !Array.isArray(list)) return null;
  const keep = [], fetch = [];
  list.forEach(r=>{ const c = r && cache.rows[r.id]; if(c && c.updated_at === r.updated_at) keep.push(c); else if(r && typeof r.id === 'string') fetch.push(r.id); });
  return fetch.length > NET1_OVR_DELTA_MAX ? null : {keep, fetch};
}
function ambienceKindForMatch(m){
  const mapId = (m && m.conquestNode && m.conquestNode.mapId) || 'm1';
  const k = (typeof BramblewoodShaders!=='undefined' && BramblewoodShaders.MAP_KIND) ? BramblewoodShaders.MAP_KIND[mapId] : 0;
  return k == null ? 0 : k;
}
function ambienceFxForMatch(m){
  const fr = (m && matchFieldRules(m)) || {}, fe = (m && fieldEffectOf(m)) || null; let rain = false;
  try{ rain = (typeof loadAtmosphere==='function' && loadAtmosphere()==='rain') || matchIsRainy(m) || fe === 'rain' || fe === 'thunderstorm'; }catch(e){}
  const fx = ambienceFx(m && m.conquestNode && m.conquestNode.mapId, {rain, sandstorm: !!fr.sandstorm || !!fr.glassStorm || fe === 'sandstorm', glass: !!fr.glassStorm, fog: !!(fr.misty || fr.fog) || fe === 'fog'});
  fx.wind = ['frozen', 'freezing', 'icefall'].includes(fe); fx.embers = ['heatwave', 'wildfire', 'scorched', 'immolation'].includes(fe); fx.insects = fe === 'swampFever'; fx.surf = !!(fr.highTide || fr.permaTide || fr.tide);
  return fx;
}
function syncMatchAmbience(m){
  const fx = ambienceFxForMatch(m);
  Ambience.play(ambienceKindForMatch(m), ambienceFlavorForMatch(m), fx);
  if(m && m.round !== m._ambRound){ m._ambRound = m.round; if(fx.rumble) Ambience.roundStart(m.round || 1); }
}
function uiStickyAll(){ try{ const o = JSON.parse(localStorage.getItem(UI_FILTERS_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; }catch(e){ return {}; } }
function fxAtLeast(l){ return FX_ORDER.indexOf(fxLevel()) >= FX_ORDER.indexOf(l); }
function mapCanvasGap(){ const n = performance.now(); if(n - mapGapAt > 250){ mapGapAt = n; try{ mapGapW = innerWidth; }catch(e){} } try{ return (mapGapW < 768 || FX_ORDER.indexOf(fxLevelShown()) < 3) ? 48 : 32; }catch(e){ return 32; } }
function installFxStylePicks(){
  const FX = window.FX; if(!FX) return;
  const ids = new Set(); Object.values(FX_STYLE_PICKS).forEach(t=> Object.keys(t).forEach(k=> ids.add(k)));
  ids.forEach(id=>{
    const [b, name] = id.split('.'), M = FX[b]; if(!M || typeof M[name] !== 'function' || M[name].fxStyled) return;
    const base = M[name];
    const styled = function(){ const v = (FX_STYLE_PICKS[fxStyle()] || {})[id], f = v && M[name + '_' + v]; return (typeof f === 'function' ? f : base).apply(this, arguments); };
    Object.assign(styled, base); styled.fxStyled = true; styled.classic = base; M[name] = styled;
    Object.keys(M).forEach(k=>{ const t = M[k]; if(t && typeof t === 'object' && !Array.isArray(t)) Object.keys(t).forEach(j=>{ if(t[j] === base) t[j] = styled; }); });
  });
}
function costBadgeParts(d){
  const parts = [];
  if(d.cost>0 && !(d.effects||{}).gorge) parts.push(pipsHTML('🪵', d.cost, 'lumber'));
  if(d.graceCost>0) parts.push(`🕊️${d.graceCost}`);
  if(d.prayerReq>0) parts.push(`🙏${d.prayerReq}`);
  if(d.devilryCost>0) parts.push(`★${d.devilryCost}`);
  if(d.stoneCost>0) parts.push(pipsHTML('🪨', d.stoneCost, 'stone'));
  if(d.metalCost>0) parts.push(pipsHTML('🔩', d.metalCost, 'metal'));
  if(d.uraniumCost>0) parts.push(pipsHTML('☢️', d.uraniumCost, 'uranium'));
  return parts;
}
function art19Css(){
  if(document.getElementById('art19Css')) return;
  const bf = [...ART19_BF].flatMap(id=> [`.battlefield.bf19-${id}{--bf-art:url(${artUrl('battlefields/' + id)})}`].concat(Array.from({length: ART19_BF_ALT[id] || 0}, (_, k)=> `.battlefield.bf19-${id}-${k + 2}{--bf-art:url(${artUrl('battlefields/' + id + '-' + (k + 2))})}`)));
  const gr = [...ART19_BF].filter(id=> ART_V['grounds/' + id] || TENT_FLOOR.has(id)).map(id=> `.battlefield.bfg-${id}{--bf-ground:url(${TENT_FLOOR.has(id) ? artUrl('tentative/floor-' + id) : artUrl('grounds/' + id)})}`);
  const fr = [...new Set(Object.values(ART19_FRAME))].map(f=> `.battlefield.bff-${f}{--bf-frame:url(${artUrl('boardframes/' + f)})}`);
  const s = document.createElement('style'); s.id = 'art19Css'; s.textContent = bf.concat(fr, gr).join('\n'); document.head.appendChild(s);
}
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
function e10HardyBadgeHTML(d){ const n = eqHardyOf(d); if(!d || d.cardType !== 'equipment' || n < 2) return ''; const tip = TX('ui.e10-hardy', {n});
  return `<span class="e10-hardy" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}" role="img" style="position:absolute; z-index:5; bottom:28%; right:3px; padding:0 4px; border-radius:8px; background:#3a2a07e0; color:#ffd56a; box-shadow:0 0 0 1px #d9a53a; font:700 clamp(8px, 9cqw, 12px)/1.3 system-ui;">💍${n}</span>`; }
function nmWaitEm(w){ w = w | 0; return w <= 0 ? 0 : w > 4 ? 2.1 : Math.round((.9 * w + .35) * 100) / 100; }
function ownDefOf(d){ return d && d.derivedFrom && (d.granted || String(d.id).includes('~dv')) ? getCardDefs()[d.derivedFrom] || d : d; }
function eng28PipTip(k, v, e, num){ const p = skillDefOf(k); if(!p || !p.label) return ''; try{ return p.label + (num !== '' ? ' ' + num : '') + ': ' + skillText(p, v, e); }catch(_){ return p.label; } }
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
function applyLevelStatsEditor(){ return ensureGroup("admin").then(()=> applyLevelStatsEditor.apply(this, arguments)); }
function inferMechanicLine(c){
  if(c.mechanicLine) return c.mechanicLine;
  if(c.graceCost || c.prayerReq) return 'grace';
  if(c.exileCost) return 'exile';
  if(c.devilryCost) return 'devilry';
  return 'none';
}
function skillRowHTML(){ return ensureGroup("admin").then(()=> skillRowHTML.apply(this, arguments)); }
function viewerHandPid(m){ return (m && m.mode==='liveRanked') ? (m.liveMySeat||1) : activePlayerId(m); }
function cloudPendingChanged(){ try{ ui12RefreshFrontLock(); }catch(e){} }
function ui12CloudLoading(){ return cloudPendingNow() || (ui12ExpectCloud && !ui12CloudInitDone && Date.now() - ui12LoadT0 < 30000); }
function toastTurn(){
  clearTimeout(toastTimer); const host = document.getElementById('toastHost'), t = host && host.firstElementChild;
  if(!t){ for(let j = toastQ.length - 1; j >= 0; j--) if(toastQ[j].still && !toastQ[j].still()) toastQ.splice(j, 1);
    if(!toastQ.length) return; const quiet = document.querySelector('.coach-tip, .sty-stage, #deckSwapOverlay') || !matchState && mapTitleHold(), scene = document.querySelector('.way-scene'), i = toastQ.findIndex(q=> toastUrgent(q.kind) || !((quiet && !q.reply || scene && !q.scene) && Date.now() - q.at < 30000 || q.road && matchState || q.tab && (matchState || q.tab !== currentTab)));
    if(i < 0) toastTimer = setTimeout(toastTurn, 700); else toastShow(toastQ.splice(i, 1)[0]); return; } if(t._out) return;
  const left = t._at + (toastQ.length ? Math.min(4500, 900 + t.textContent.length * 55) : 4500) - Date.now();
  if(left > 0){ toastTimer = setTimeout(toastTurn, left); return; }
  t._out = true; t.classList.remove('show'); setTimeout(()=>{ t.remove(); stackSync(); toastTurn(); }, 400);
}
function resetCloudIdentity(){
  cloudUserId = null; cloudIsAnonymous = true; cloudUserEmail = null; cloudUserLabel = null; cloudUserAvatar = null;
  cloudSessionUser = null;
  if(typeof socialTeardown==='function') socialTeardown();
  cloudCardAdmin = false; try{ syncAdminModeToAccount(); }catch(e){}
  try{ cloudPremium = false; }catch(e){}
  if(typeof matchHistoryList!=='undefined') matchHistoryList = null;
  setCloudPill(true, 'Playing as guest — progress saved on this device');
}
function walletSaved(text){ walletTab = text || walletTab; const v = walletAny(); if(v) walletPut(Object.assign({}, v, {t: text})); }
function walletMine(cur, uid, load){
  const rec = walletRec(uid); if(!rec || rec.no) return false;
  if(load){ let t = null; try{ t = localStorage.getItem(WALLET_TEXT_KEY); }catch(e){} if(!t || rec.t !== t) return false; }
  const at = walletAt(cur.updated_at), k = at && [{at: rec.at, w: rec.b}].concat(rec.s).find(x=> walletAt(x.at) === at);
  return !!k && walletSame(k.w, cur);
}
function walletKnow(cur, uid){ const rec = walletRec(uid); walletSeenAt = Date.now(); walletPut({uid, at: cur.updated_at, b: walletRow(cur), s: rec && walletAt(rec.at) === walletAt(cur.updated_at) ? rec.s : [], g: rec ? walletLeft(rec.g, rec.b, cur) : null, t: rec ? rec.t : null}); }
function walletTake(cur, uid){
  myCurrencies = {gold:Number(cur.gold)||0, gems:Number(cur.gems)||0, dust:Number(cur.dust)||0, metal:Number(cur.metal)||0,
    raidPoints: cur.raid_points!=null ? Number(cur.raid_points) : 3, raidPointsUpdatedAt: cur.raid_points_updated_at || null,
    kroon: Number((myCurrencies && myCurrencies.kroon) || 0), laurels: Number((myCurrencies && myCurrencies.laurels) || 0),
    kibble: Number((myCurrencies && myCurrencies.kibble) || 0), food: Number((myCurrencies && myCurrencies.food) || 0), beer: Number((myCurrencies && myCurrencies.beer) || 0),
    raidShards: cur.raid_shards && typeof cur.raid_shards === 'object' && (Object.keys(cur.raid_shards).length || walletRec(uid)) ? raidShardsClean(cur.raid_shards) : raidShardsClean(myCurrencies && myCurrencies.raidShards),
    blossoms: cur.blossoms != null ? Math.max(0, Number(cur.blossoms)||0) : Math.max(0, Number((myCurrencies && myCurrencies.blossoms) || 0))};
  walletSeenAt = Date.now(); walletPut({uid, at: cur.updated_at, b: walletRow(cur), s: [], t: null}); saveCurrencies(true);
}
function net1CardSent(){ if(!net1CardSentMap || net1CardSentUid !== cloudUserId){ net1CardSentMap = new Map(); net1CardSentUid = cloudUserId; } return net1CardSentMap; }
function net1Serial(key, job){
  const s = NET1_SERIAL[key] || (NET1_SERIAL[key] = {flight: null, queued: null});
  if(s.queued) return s.queued;
  const p = (s.flight || Promise.resolve()).then(()=>{ s.queued = null; return job(); });
  s.queued = p;
  const tail = p.then(()=>{}, ()=>{}).then(()=>{ if(s.flight === tail) s.flight = null; });
  s.flight = tail;
  return p;
}
async function sync2BeforePush(ids){
  const uid = cloudUserId, got = []; if(typeof copiesOtherTab === 'function' && copiesOtherTab()) return false;
  let held = null; try{ held = localStorage.getItem(SYNC2_BASE_KEY + ':' + uid); }catch(e){ return false; }
  { const want = new Set(ids), { data, error } = ids.length > 100 ? await cloudCardRows(uid, 'card_id, level, copies')
      : await sbClient.from('player_card_unlocks').select('card_id, level, copies').eq('profile_id', uid).in('card_id', ids);
    if(error || !Array.isArray(data) || uid !== cloudUserId) return false;
    got.push(...data.filter(r=> r && want.has(r.card_id))); }
  try{ if(localStorage.getItem(SYNC2_BASE_KEY + ':' + uid) !== held) return false; }catch(e){ return false; }
  try{ if(!copyModelOn()) return false; if(cloudApplyCopyLevels(got, sync2BaseRead(uid))) saveCardLevels(true); }catch(e){ return false; }
  const sent = net1CardSent(); got.forEach(r=>{ if(r && r.card_id) sent.set(r.card_id, net1CardRowKey(r)); }); sync2BaseHold(got, false, uid);
  return true;
}
function deckSyncRead(key){ try{ const v = JSON.parse(localStorage.getItem(key) || 'null'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }catch(e){ return {}; } }
function deckToRow(d, uid, cols){
  const row = {id: d.id, profile_id: uid, name: String(d.name || 'Deck').slice(0, 40), character_id: d.characterId || null, leader_id: d.leaderId || null,
    counts: d.counts || {}, updated_at: new Date(Number(d.updatedAt) || Date.now()).toISOString()};
  if(cols && cols.looks === false && d.looks && Object.keys(d.looks).length) row.counts = Object.assign({}, row.counts, {[DECK_META_KEY]: {looks: d.looks}});
  if(cols && cols.looks !== false) row.looks = d.looks || null;
  if(cols && cols.deleted_at !== false) row.deleted_at = null;
  return row;
}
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
function cloudPushRating(){
  if(!sbClient || !isSignedIn() || !cloudSyncSettled()) return;
  return sbClient.from('profiles').update({ rating: myRating }).eq('id', cloudUserId).then(()=>{}, ()=>{});
}
async function cloudSignInWithGoogle(){
  if(!sbClient) await cloudLib();
  if(!sbClient) throw new Error('Cloud sync is not available right now.');
  fix3RememberAuthReturn();
  const { error } = await sbClient.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.href.split('#')[0] } });
  if(error) throw error;
}
function loadRatingLocal(){
  try{ const raw = localStorage.getItem('bramblewood_arena_rating'); if(raw) return Number(raw)||RANK_MEAN; }catch(e){}
  return RANK_MEAN;
}
function msUntilNextEnergyTick(){
  const s = settleEnergy();
  if(s.current >= energyMax()) return null;
  return Math.max(0, ENERGY_REGEN_MS - (Date.now() - s.lastRegenAt));
}
function cardMaxLevel(d){ if(!d) return 10; if(d.id === 'hero') return 100; if(d.isCastle || (d.archetypes||[]).includes('Castle')) return 20; return RARITY_MAX_LEVEL[d.rarity||'common'] || 10; }
function isBaseSourceCard(id){ const d = copyBaseDef(id); try{ return !!d && cardSourceOf(d).kind === 'base'; }catch(e){ return false; } }
function materializeCopies(id, n){
  const a = myCardCopies[id] = myCardCopies[id] || []; if(a.length >= n) return false;
  while(a.length < n) a.push({foil:false, m:1, uid: newCopyUid(), level: copyBaseLevelOf(id)});
  copyModelSync(id); saveCardCopies(); return true;
}
function testRulesStored(){ try{ return JSON.parse(localStorage.getItem('bramblewood_test_rules_v1') || '{}') || {}; }catch(e){ return {}; } }
function applyForgeTierEdits(ed){
  ed = ed || {};
  FORGE_TIERS.forEach((t, i)=>{ const d = FORGE_TIERS_DEFAULT[i], e = ed[t.tier] || {}; if(!d.cost) return; const num = (v, dv)=> (v != null && v !== '' && isFinite(+v)) ? Math.max(0, Math.round(+v)) : dv;
    t.cost = {gold: num(e.gold, d.cost.gold), dust: num(e.dust, d.cost.dust)}; t.strange = num(e.strange, d.strange || 0); t.map = num(e.map, d.map); });
}
function saveMyLeader(){ if(deckDraftActive()) return markDeckDirty(); try{ if(myLeaderId) localStorage.setItem('bramblewood_arena_leader', myLeaderId); else localStorage.removeItem('bramblewood_arena_leader'); }catch(e){} if(typeof syncActiveDeckFromGlobals==='function') syncActiveDeckFromGlobals(); }
function syncActiveDeckFromGlobals(){
  if(deckGlobalsLoading) return;
  const d = getActiveDeck();
  if(!d) return;
  d.counts = Object.assign({}, myDeckCounts);
  try{ d.looks = JSON.parse(JSON.stringify(deckLooksAll())); }catch(e){}
  d.characterId = myCharacterId;
  d.leaderId = myLeaderId;
  saveMyDecks();
}
function saveMateria(){ try{ localStorage.setItem('bramblewood_materia_v1', JSON.stringify(myMateria)); }catch(e){} }
function copyRefineRank(c){
  if(!c || !c.foil) return 0;
  const i = REFINE_LADDER.findIndex(r=> r.key === (c.finish || 'auto'));
  return i < 0 ? 1 : i;
}
function saveMyProfile(p){ try{ localStorage.setItem('bramblewood_arena_profile', JSON.stringify(p)); }catch(e){} myProfile = p; }
function nav1PlayTabs(){ const pg = nav1PlayPage();
  if(pg === 'dr') return [tabOpen('raid') && 'raid', dungeonsTabOpen() && 'dungeons'].filter(Boolean);
  if(pg === 'arena') return [];
  const more = [tabOpen('arena') && 'practice', expeditionOpen() && 'expedition'  , (adminModeEnabled || featureUnlocked('testlab')) && 'sandbox'].filter(Boolean);
  return more.length ? ['conquest', ...more] : []; }
function startLiveRankedMatch(cfg){
  if(!cfg.watch){ const bad = liveDeckErrors(cfg.oppDeck, cfg.oppLeader); if(bad.length) return liveRefuse(cfg, bad); }
  cfg = Object.assign({}, cfg, {myDeck: liveKnownDeck(publicDeck(cfg.myDeck))  , oppDeck: liveKnownDeck(publicDeck(cfg.oppDeck)), netSeat: cfg.mySeat, mySeat: cfg.role === 'peer' ? 1 : cfg.mySeat});
  const engine = makeSimEngine(getCardDefs(), nextMatchRng(), {recordEvents:true, battleMode: cfg.battleMode || Registry.defaultBattleMode()});
  const sideOf = id=> id===1?'A':'B';
  const p1Deck = cfg.mySeat===1 ? cfg.myDeck : cfg.oppDeck;
  const p2Deck = cfg.mySeat===1 ? cfg.oppDeck : cfg.myDeck;
  const p1Character = brambleChar(CHARACTER_DEFS[cfg.mySeat===1 ? cfg.myCharacter : cfg.oppCharacter] || CHARACTER_DEFS['castle']);
  const p2Character = brambleChar(CHARACTER_DEFS[cfg.mySeat===1 ? cfg.oppCharacter : cfg.myCharacter] || CHARACTER_DEFS['castle']);
  const players = { 1: engine.newPlayer(1, p1Deck, p1Character), 2: engine.newPlayer(2, p2Deck, p2Character) };
  const deckTotals = {1: players[1].deck.length, 2: players[2].deck.length};
  const stats = {};
  if(cfg.role==='host'){
    engine.draw(players[1], 3, 'A', stats, []);
    engine.draw(players[2], 3, 'B', stats, []);
    duelTwistBoard(cfg.twist, engine, players, sideOf, stats);
  }
  storyBeforeFight();
  matchState = {
    engine, players, sideOf, stats, over:false, winner:0, selectedUid:null, log:[], round:1, resolving:false,
    mode:'liveRanked', active: cfg.netSeat === cfg.mySeat ? liveFirstSeat(1) : 3 - liveFirstSeat(1), turnDone:{1:false,2:false}, awaitingPass:false, deckTotals, speedMult:1,
    leaderDefId:null, leaderUid:null,
    liveMatchId: cfg.matchId, liveRole: cfg.role, liveMySeat: cfg.mySeat, liveNetSeat: cfg.netSeat, liveOpponentId: cfg.oppId,
    liveOpponentRating: cfg.oppRating, liveOpponentName: cfg.oppName, liveReplaying: false,
    liveFriendly: !!cfg.friendly, duel: cfg.duel || null  , twist: cfg.twist || '', watch: cfg.watch || null  , battleMode: cfg.battleMode || Registry.defaultBattleMode(), standard: !!cfg.standard,
  };
  liveReportCancel();
  lastBoardSig = {1:null, 2:null};
  knownBoardUids = new Set();
  liveMatchSub = cfg.watch ? null : liveMatchChannel(cfg.matchId);
  if(!cfg.friendly) liveDisputeWatch(matchState);
  renderPlay();
  if(cfg.role==='host') broadcastLiveState();
}
function liveReportCancel(){ if(liveReportTimer){ clearTimeout(liveReportTimer); liveReportTimer = null; } }
function loadAsyncGhosts(){ try{ return JSON.parse(localStorage.getItem(ASYNC_GHOSTS_KEY)||'[]') || []; }catch(e){ return []; } }
function pzRegisterSave(){ const Z = typeof BramblewoodPuzzle !== 'undefined' ? BramblewoodPuzzle : null; if(Z && !PROGRESS_KEYS.includes(Z.KEY)){ PROGRESS_KEYS.push(Z.KEY); PROGRESS_MERGE_KEYS[Z.KEY] = Z.merge; } }
function pzCall(fn, ...a){ return ensureGroup('puzzle').then(()=> window[fn] && window[fn](...a)).catch(e=> console.error('[puzzle]', e)); }
function sf1Prints(d){ const k = {}; PROGRESS_KEYS.forEach(n=>{ k[n] = typeof d[n] === 'string' ? sf1Print(d[n]) : ''; }); return k; }
function sf1Last(last, row){ const at = sf1Saves(row)[sf1Device()]; return (sf1Open(last).find(q=> Date.parse(q.at) === at)) || last; }
function netRedraw(){
  if(matchState || storyWindowUp()) return;
  const a = document.activeElement; if(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
  const y = window.scrollY, body = document.getElementById('playSubBody');
  if(currentTab === 'home') renderHome();
  else if(currentTab === 'play'){ if(playSubTab === 'conquest' && body && body.querySelector('.conquest-main')) renderConquestSubTab(body); else renderPlay(); }
  else return;
  window.scrollTo(0, y);
}
function storyTwoArrive(map){
  const n = storyTwoDown ? 0 : storyTwoDue(); if(!n) return false; s1lRun = true;
  const ok = ()=> currentTab === 'play' && playSubTab === 'conquest' && conquestSelectedMap === map.id && !s1lBusy() && !storyTwoHold();
  (async ()=>{ try{ await ensureGroup('story2').catch(()=>{ storyTwoDown = true; }); if(storyTwoDown) return; await sleep(1200);
      if(await s1lWhenFree(map, storyTwoHold) && await BramblewoodStory2.play(n, ok)) setDialogueFlag('s2:' + n, true); }catch(e){} finally{ s1lRun = false; if(storyTwoDown) storyGuideArrive(map); } })();
  return true;
}
function migrateSchedule20261012(u){
  try{
    if(u.unlocked.deck){ u.unlocked.codex = true; u.unlocked.forge = true; }
    if(u.unlocked.arena) u.unlocked.gauntlet = true;
    const pr = loadConquestProgress();
    ['questboard','shop3','wanderer','testlab'].forEach(k=>{ const sp = FEATURE_SPOTS.find(x=> x.key===k); if(sp && spotAvailable(sp, pr) && loadTutorialDone()) u.unlocked[k] = true; });
  }catch(e){}
  u.sched1012 = Date.now(); saveUnlocks(u);
  return u;
}
function mapCuriositiesHTML(map){
  const flags = loadDialogueFlags();
  const gate = c=> c.after !== undefined ? c.after : firstFightKey(map);
  return MAP_CURIOSITIES.filter(c=> c.map === map.id && decorShown(map.id, '~cur:' + c.key, gate(c))).map(c=>{ const seen = !!flags['seen:' + c.dialogue]; const st = String(flags['cur:' + c.key] || ''), waits = !seen && st[0] === '?' && !curioIf(st.slice(1))  , p = (c.at && c.at[st - 1]) || decorPos(map.id, '~cur:' + c.key, {x:c.x, y:c.y});
    const gated = !decorRevealed(map.id, '~cur:' + c.key, gate(c));
    return `<button type="button" class="map-curio ${seen ? 'is-done' : waits ? '' : 'is-new'} ${gated ? 'is-gated' : ''}" data-curio="${c.key}" data-lkey="~cur:${c.key}" style="left:${p.x}%; top:${p.y}%;" title="${escapeAttr(c.name + decorGateNote(map, '~cur:' + c.key, gate(c)))}" aria-label="${escapeAttr(c.name)}"><span class="mcu-ico" aria-hidden="true">${waySpriteHTML(curioArt(c), c.icon)}</span>${seen || waits ? '' : '<span class="map-spot-new">!</span>'}</button>`; }).join('');
}
function wireWanderingMerchantShop(root){
  const b = root.querySelector('[data-wander-buy]');
  if(b) b.addEventListener('click', ()=> requireSignIn('to buy packs', ()=> buyPack(b.dataset.wanderBuy, b, 1, {wanderer:true})));
  clearInterval(wireWanderingMerchantShop._t);
  wireWanderingMerchantShop._t = setInterval(()=>{
    const t = document.querySelector('[data-wander-timer]');
    if(!t || currentTab !== 'shop'){ clearInterval(wireWanderingMerchantShop._t); return; }
    t.textContent = 'leaves in ' + fmtCountdown(msToLocalMidnight());
  }, 30000);
}
function shieldMapOf(node){ let no = fightMapNumber(node);   const m = node && node.floor > 1 ? mapOfNode(node) : null; if(m && m.endless && !m.tower) no += (node.floor - 1) * ENDLESS_FLOOR_CURVE.floorMaps; return no; }
function baseBrambleHp(node){
  const m = mapOfNode(node); if(!m || m.sub || mapNumberOf(m.id) !== 0 || !node) return null;
  const k = baseKind(node.kind || 'skirmish'); if(k === 'tutorial') return null;
  if(k === 'skirmish'){ const sk = m.nodes.filter(n=> baseKind(n.kind || 'skirmish') === 'skirmish'), i = Math.max(0, sk.findIndex(n=> n === node || n.key === node.key)); return BASE_BRAMBLE_HP.skirmish[Math.min(i, BASE_BRAMBLE_HP.skirmish.length - 1)]; }
  return k === 'elite' ? BASE_BRAMBLE_HP.elite : BASE_BRAMBLE_HP.boss;
}
function wetMap(mid){ const b = MAP_BIOME_OF[mid] || (()=>{ const m = CONQUEST_MAPS.find(x=> x.id === mid); return m && m.parent ? MAP_BIOME_OF[m.parent] : null; })(); return b === 'beach' || b === 'water' || b === 'reef'; }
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
function dopaAchvCheck(){
  if(!loadTutorialDone() || document.body.classList.contains('bw-in-match')) return;
  let seen; try{ seen = new Set(JSON.parse(localStorage.getItem(ACHV_ANNOUNCED_KEY) || '[]')); }catch(e){ seen = new Set(); }
  const ctx = achievementContext(), fresh = ACHIEVEMENT_DEFS.filter(d=> !seen.has(d.id) && achievementStatus(d, ctx).claimable);
  if(!fresh.length) return;
  fresh.forEach(d=> seen.add(d.id)); try{ localStorage.setItem(ACHV_ANNOUNCED_KEY, JSON.stringify([...seen])); }catch(e){}
  const level = dopaFxLevel(), head = TX('ui.dopa1-achv'), list = fresh.map(d=> ({icon: d.icon, title: d.title || d.id, tier: d.tier}));
  if(level === 'none'){ showToast('🏆 ' + head + ': ' + list.map(a=> a.title).join(', '), 'ok'); return; }
  dopaQueue('achv', ()=> FX.V.achvPop(list, {level, labels: {head}, onOpen: ()=> homeGo('achievements')}));
}
function saveQuestState(q){ try{ localStorage.setItem(QUESTS_KEY, JSON.stringify(q)); }catch(e){} }
function grantBossKitItem(){
  if(!featureUnlockedSafe('fieldkit')) return null;
  const o = loadItems(), pool = Object.keys(ITEM_DEFS).filter(id=> (o.counts[id]||0) < ITEM_CAP); if(!pool.length) return null;
  const tot = pool.reduce((t, id)=> t + (SKIRMISH_KIT_WEIGHT[id] || 1), 0); let x = Math.random() * tot, pick = pool[pool.length - 1];
  for(const id of pool){ x -= (SKIRMISH_KIT_WEIGHT[id] || 1); if(x < 0){ pick = id; break; } }
  o.counts[pick] = (o.counts[pick]||0) + 1; saveItems(o);
  return {id: pick, boss: true};
}
function loadAbRun(){ try{ return JSON.parse(localStorage.getItem(AB_RUN_KEY)||'null'); }catch(e){ return null; } }
function resumeAsyncMatch(){
  const snap = loadAsyncMatchState();
  if(!snap){ showToast(TX('dialog.no-saved-async-arena-match-found'), 'warn'); renderPlay(); return; }
  const engine = makeSimEngine(getCardDefs(), nextMatchRng(), {recordEvents:true, battleMode:'open'});
  const sideOf = id=> id===1?'A':'B';
  storyBeforeFight();
  matchState = {engine, players:snap.players, sideOf, stats:snap.stats||{}, over:false, winner:0, selectedUid:snap.selectedUid||null,
    log:snap.log||[], round:snap.round||1, resolving:false, mode:'async', active:1, turnDone:{1:false,2:false}, awaitingPass:false,
    deckTotals: snap.deckTotals || {1:snap.players[1].deck.length, 2:snap.players[2].deck.length}, speedMult: snap.speedMult||1,
    leaderDefId: snap.leaderDefId||null, leaderUid: snap.leaderUid||null,
    asyncGhost: snap.asyncGhost||null, asyncStage: snap.asyncStage, opponentName: snap.opponentName};
  renderPlay();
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
function applyAmbushNode(){
  const st = ambushState(), map = ambushMap(); if(!st.triggered || !map || map.nodes.some(n=> n.key === 'ambush')) return;
  const foe = st.foe || ambushFoe(), hb = foe === 'hummingbirds';
  const fixed = AMBUSH_DECKS[hb ? 'hummingbirds' : 'otters'];
  map.nodes.push(Object.assign({key:'ambush', kind:'elite', name: hb ? 'Sunfeather Ambush' : 'Rivergate Ambush', icon: hb ? '🐦' : '🦦', deck: fixed ? Object.assign({}, fixed) : (st.deck || ambushDeck(foe)), hqHp:24,
    flavor: hb ? 'A Sunfeather war-band drops out of the canopy, blades already drawn.' : 'A Rivergate shield-line rises out of the shallows, right across your path.',
    rewardTokens:['factionGrowth'], rewards:{first:{gold:160, dust:195}}  , requires: [], floating: true, ambush:true, optional: true, fixedPos: st.pos || null, faction: foe}, AMBUSH_HARD[hb ? 'hummingbirds' : 'otters'] || {}));
}
function ambushLocksNode(map, node){ return false; }
function secretCurrentLinks(mapId, key){ const p = cleanSecretPatch(((nodeEdits[mapId]||{}).patches||{})[key]); return Array.isArray(p.requires) ? p.requires.slice() : secretDesignedLinks(mapId, key); }
function emojiFacing(emoji, movingLeft){ const right = EMOJI_FACES_RIGHT.has(String(emoji||'').trim()); return (movingLeft === right) ? -1 : 1; }
function mfxGeo(canvas){
  const layout = document.getElementById('conquestLayout'); if(!layout || !canvas || !canvas.isConnected) return null;
  const L = layout.getBoundingClientRect(), C = canvas.getBoundingClientRect(); if(!(L.width > 0) || !(C.width > 0)) return null;
  const s = Math.max(L.width / 256, L.height / 144), dw = 256 * s, dh = 144 * s, ox = L.left + (L.width - dw) / 2, oy = L.top + (L.height - dh) / 2;
  return {L, C, s, dw, dh, ax: ox - C.left, ay: oy - C.top, lx: L.left - C.left, ly: L.top - C.top,
    key: [L.left, L.top, L.width, L.height, C.left, C.top, C.width, C.height].map(v=> Math.round(v)).join(',')};
}
function bal24Mark(key){ return ((BAL24_PRO_MARKS && BAL24_PRO_MARKS.marks) || {})[key] || null; }
function proLinkFor(key){ try{ return (BW.packed ? BW_SITE : location.origin + location.pathname) + '#pro=' + encodeURIComponent(key); }catch(e){ return '#pro=' + key; } }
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
function mapRoadGeom(map, positions, j, i){
  const A = positions[j], B = positions[i], dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1;
  const blocked = positions.some((P, k)=>{ if(k===i || k===j || (map.nodes[k] && map.nodes[k].ambush)) return false; const t = ((P.x-A.x)*dx + (P.y-A.y)*dy) / (L*L); if(t < 0.08 || t > 0.92) return false; return Math.abs((P.x-A.x)*dy - (P.y-A.y)*dx) / L < 4.5; });
  if(!blocked) return {blocked: false, cx: (A.x+B.x)/2, cy: (A.y+B.y)/2};
  const nx = -dy / L, ny = dx / L, bow = Math.min(18, 6 + L*0.18);
  return {blocked: true, cx: (A.x+B.x)/2 + nx*bow*(ny > 0 ? -1 : 1), cy: (A.y+B.y)/2 + ny*bow*(ny > 0 ? -1 : 1)};
}
function ambushRoadSpot(map, positions){
  try{
    const ai = map.nodes.findIndex(n=> n.ambush); if(ai < 0) return null;
    const ti = map.nodes.findIndex(n=> !n.ambush && skirmishCode(map.id, n.key) === AMBUSH_AT); if(ti < 0) return null;
    const j = (map.nodes[ti].requires || []).map(k=> map.nodes.findIndex(n=> n.key === k)).find(x=> x >= 0 && !map.nodes[x].ambush); if(j === undefined) return null;
    const A = positions[j], B = positions[ti], g = mapRoadGeom(map, positions, j, ti); if(!A || !B) return null;
    return {index: ai, x: g.blocked ? 0.25*A.x + 0.5*g.cx + 0.25*B.x : g.cx, y: g.blocked ? 0.25*A.y + 0.5*g.cy + 0.25*B.y : g.cy};
  }catch(e){ return null; }
}
function mapNodePositions(map){
  const pos = ambushOnRoad(map, mapNodePositionsRaw(map));
  if(map.endless || (typeof conquestLayoutEdit !== 'undefined' && conquestLayoutEdit)) return pos;
  return pos.map(p=> p && isFinite(p.x) && isFinite(p.y) ? Object.assign({}, p, {x: Math.min(96, Math.max(4, p.x)), y: Math.min(95, Math.max(5, p.y))}) : p);
}
function mapNodePositionsRaw(map){
  const sec = map.nodes.some(n=> n.secret || n.jumper || n.ambush);
  const auto = sec ? (()=>{ const pp = autoMapNodePositions(Object.assign({}, map, {nodes: map.nodes.filter(n=> !n.secret && !n.jumper && !n.ambush)})); let k = 0; return map.nodes.map(n=> (n.secret || n.jumper || n.ambush) ? (n.fixedPos || {x:50, y:50}) : pp[k++]); })() : autoMapNodePositions(map);
  const base = auto.map((p, i)=> (map.nodes[i] && map.nodes[i].fixedPos) ? map.nodes[i].fixedPos : p);
  const ov = mapLayoutOf(map.id);
  if(!ov) return tutSideCentred(map, base);
  const opening = map.id === 'm1' && !loadTutorial2Done();
  return tutSideCentred(map, map.nodes.map((n,i)=> (!n.ambush && !(opening && n.kind==='tutorial') && ov[n.key] && isFinite(ov[n.key].x) && isFinite(ov[n.key].y)) ? {x:+ov[n.key].x, y:+ov[n.key].y} : base[i]));
}
function currentSeason(){
  try{ const q = new URLSearchParams(location.search).get('season'); if(['spring','summer','autumn','winter'].includes(q)) return q; }catch(e){}
  const mo = new Date().getMonth(); return mo <= 1 || mo === 11 ? 'winter' : mo <= 4 ? 'spring' : mo <= 7 ? 'summer' : 'autumn';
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
function saveDungeonTickets(s){ try{ localStorage.setItem(DUNGEON_TICKETS_KEY, JSON.stringify(s)); }catch(e){} }
function dungeonTicketsLeft(){ return loadDungeonTickets().n; }
function premiumFromProfile(row){ if(!row || typeof row !== 'object') return false; if(row.premium === true) return true; const v = Number(row.lifetime_spend_usd); return isFinite(v) && v > PREMIUM_SPEND_USD; }
async function refreshPremiumFlag(){
  try{ cloudPremium = false; if(typeof sbClient === 'undefined' || !sbClient || !cloudUserId) return; const { data, error } = await (typeof cloudOwnProfile === 'function' ? cloudOwnProfile() : sbClient.from('profiles').select('*').eq('id', cloudUserId).maybeSingle()); if(!error) cloudPremium = premiumFromProfile(data); }catch(e){}
}
function dungeonKeyBadge(n){
  n = Math.max(0, Math.round(Number(n) || 0));
  return {n, text: String(n), empty: n <= 0, tip: `${dungeonTabLabel()} · ${n > 0 ? TX('ui.dungeon-keys-count', {n, cap: dungeonKeyCap()}) : dungeonNoKeysText()}`};
}
function gdOpenTypes(){ return CoopM ? Object.keys(CoopM.DUNGEONS).filter(id=> gdPlayerOpen(id)) : []; }
function gdCost(){ return CoopM ? CoopM.ENERGY_COST : 5; }
function gdPayLineHTML(){ return `<span class="mp1-gd-pay">💰 ${escapeHtml(TX(gdFullPaysLeft() > 0 ? 'ui.mp1-gd-pay-full' : 'ui.mp1-gd-pay-used'))}</span>`; }
function tierNum(n){ return n > 40 ? 3 : n >= 21 ? 2 : 1; }
function placeConquestHud(){
  const wrap = document.getElementById('appWrap'), view = document.getElementById('view-play'), layout = document.getElementById('conquestLayout');
  if(!wrap || !view || !layout) return;
  wrap.classList.add('cq-hud');
  const snap = (!matchState && loadTutorialDone()) ? loadResumeSnapshot() : null, main = document.getElementById('conquestMain');
  if(main && !main.querySelector('.cq-rejoin') && snap){
    const name = (snap.conquestNode && snap.conquestNode.name) || RESUME_MODE_LABEL[snap.mode] || 'your fight';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'cq-rejoin'; b.innerHTML = `<span>▶</span> Continue <b>${escapeHtml(name)}</b> <small>round ${snap.round||1}</small>`;
    b.onclick = ()=>{ if(!resumeAbandonedMatchNow()) b.remove(); };
    main.appendChild(b);
  }
  const tabs = view.querySelector('.play-subtabs-row .play-subtabs');
  wrap.classList.toggle('cq-no-tabs', !tabs || tabs.hidden);
  syncSubtabsFade(tabs);
  requestAnimationFrame(()=>{ const pane = document.getElementById('conquestMain') || layout; const t = pane.getBoundingClientRect().top - view.getBoundingClientRect().top; view.style.setProperty('--cq-top', Math.max(0, Math.round(t)) + 'px'); });
}
function swapRarityIndex(r){ const i = RARITY_TIER_BANDS.indexOf(r === 'basic' ? 'starter' : (r || 'common')); return i < 0 ? 1 : i; }
function swapStrength(d){
  if(!d) return 0; const cfg = {skills: SB_DEFAULT_SKILLS, halfMiss: SB_HALF_MISS, missMult: 1.5};
  const A = +d.attack || 0, H = +d.health || 0, S = sbSkillCost(d.effects, cfg), m = sbMissMult(d, cfg), BB = typeof BramblewoodBudget !== 'undefined' ? BramblewoodBudget : null;
  return BB && BB.capScores ? BB.capScores(A, H, S, d.effects || {}, null, {m}).x1 : Math.round(((2 * A + H) * m + S) * 100) / 100;
}
function dominatedDeckCard(id){
  const defs = getCardDefs(), d = defs[id]; if(!swapEligibleDef(d)) return null;
  const ids = Object.keys(myDeckCounts || {}).filter(k=> myDeckCounts[k] > 0 && k !== id && swapEligibleDef(defs[k]) && swapOutAllowed(k, id) && (swapMuchBetterOn() || strictlyDominates(d, defs[k])) && swapClearlyBetter(d, defs[k]));
  const pw = x=> (x.attack||0) + (x.health||0);
  return ids.sort((a, b)=> pw(defs[a]) - pw(defs[b]) || (defs[b].cost||0) - (defs[a].cost||0) || a.localeCompare(b))[0] || null;
}
function mapDockMount(map, body, mainEl, trailOn, fogShown, visibleFlags){
  const lay = mainEl.parentElement; if(!lay) return; lay.querySelectorAll(':scope > .map-dock').forEach(d=> d.remove());
  if(!trailOn || matchState) return;
  const cv = document.getElementById('conquestCanvas'), nx = mapNextNode(map, visibleFlags, fogShown) || (adminModeEnabled && fogShown[0] && fogShown[0].n), stop = cv && cv.querySelector(nx ? `.map-node[data-lkey="${CSS.escape(nx.key)}"]` : '.map-gate:not(.is-shut, .is-opening)'); if(stop) stop.classList.add('is-next');
  const node = mapDockNode(map, visibleFlags, fogShown); if(!node){ mainEl.style.setProperty('--dock-h', '0px'); return; }
  const key = node.key; lay.insertAdjacentHTML('beforeend', `<div class="map-dock" id="mapDock">${fightSheetHTML(map, node, {id: 'mapDockFight', one: true, kicker: dockKicker(map, node)})}<button type="button" class="btn ghost map-dock-details" id="mapDockDetails">${escapeHtml(_t('Details'))}</button></div>`);
  const fb = lay.querySelector('#mapDockFight'); if(fb) fb.addEventListener('click', ()=> startConquestMatch(map.id, key, {stage: true}));
  const db = lay.querySelector('#mapDockDetails'); if(db) db.addEventListener('click', ()=>{ conquestDetailsKey = key; conquestSelectedNodeKey = key; renderConquestSubTab(body); });
  storyBossPrefetch(map.id, node);
  mainEl.style.setProperty('--dock-h', lay.querySelector('#mapDock').offsetHeight + 'px');
  nav3Coins();
}
function loadRaidAttempts(){ try{ return JSON.parse(localStorage.getItem(RAID_ATTEMPTS_KEY)||'[]') || []; }catch(e){ return []; } }
function raidEditScaled(e, d){ try{ return RaidM && RaidM.migrateRaidScale ? RaidM.migrateRaidScale(e, d) : e; }catch(err){ return e; } }
function liveRaidDefs(){ return allRaidDefs().filter(d=> d.live!==false); }
function applyCloudRaidDef(id, r){
  if(r.deleted || !r.data || !r.data.def) delete raidDefEdits[id]; else raidDefEdits[id] = r.data.def;
  try{ localStorage.setItem(RAID_DEFS_KEY, JSON.stringify(raidDefEdits)); }catch(e){}
  try{ if(playSubTab==='raid' && document.getElementById('playSubBody') && !matchState) renderRaidSubTab(document.getElementById('playSubBody')); }catch(e){}
}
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
function raidCardIds(def){ const defs = getCardDefs(); return Object.keys(defs).filter(id=>{ const s = (defs[id] || {}).source; return s && s.kind === 'raid' && s.id === def.id && !isEasterEgg(defs[id]); }); }
function raidBossRowPlays(m, events){
  if(!m || !m.raidFull || m.over || !m.raidBossRowDecks || !m.engine || !m.engine.legalReserveSlots) return [];
  const E = m.engine, P2 = m.players[2], defs = getCardDefs(), out = [];
  const cap = Math.max(0, Math.round(raidTune(m.raidDef, 'rowCap')));
  RAID_BOSS_PLAY_ROWS.forEach(row=>{ const deck = m.raidBossRowDecks[row]; if(!deck || !deck.length || !P2.reserve || !P2.reserve[row - 1]) return;
    if(Object.values(P2.reserve[row - 1]).filter(c=> c && c.hp > 0).length >= cap) return;
    const id = deck[0]; if(!defs[id]){ deck.shift(); return; }
    const legal = E.legalReserveSlots(P2, row).slice().sort((a, b)=> Math.abs(a) - Math.abs(b) || a - b), sl = legal.length ? legal[0] : null; if(sl == null) return;
    const card = E.fillReserve(P2, row, sl, id); if(!card) return;
    deck.shift(); card.bossPlay = true;
    try{ if(m.stats && E.ensureStat) E.ensureStat(m.stats, 'B', id).played++; }catch(e){}
    out.push({row, slot: sl, defId: id, uid: card.uid, card});
    if(events) events.push({type:'raidBossPlay', side:'B', defId:id, uid:card.uid, row, slot:sl}); });
  return out;
}
function loadTutorialDone(){ try{ return localStorage.getItem('bramblewood_arena_tutorial_done')==='1'; }catch(e){ return false; } }
function loadTutorial2Done(){ try{ return localStorage.getItem(TUTORIAL2_KEY) === '1'; }catch(e){ return false; } }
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
function loadTutorialStage(){
  try{ const n = parseInt(localStorage.getItem('bramblewood_arena_tutorial_stage')||'1', 10); if(n>=1 && n<=TUTORIAL_STAGE_COUNT) return n; }catch(e){}
  return 1;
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
function saveTutorialRivalHpFields(){ return ensureGroup("admin").then(()=> saveTutorialRivalHpFields.apply(this, arguments)); }
function expeditionCtx(){ const defs = referenceBaseDefs(), m = expeditionCtx.memo; if(m && m.defs === defs) return m; return (expeditionCtx.memo = {defs, road: BramblewoodRogue.roadFrom(mainConquestMaps(), mapPoolIds), lv10: id=>{ const b = defs[id]; return b ? statsBeyondLevel(b, Math.max(cardBaseLevel(b), EXP_LEVEL)) : null; }}); }
function ui38Css(){
  if(document.getElementById('ui38Css')) return;
  const st = document.createElement('style'); st.id = 'ui38Css';
  st.textContent = '.ui37-src.is-fit{background:#cfe3c8; color:#1d3a17;} .ui37-src.is-concept{background:#2f7f86; color:#fff;}'
    + ' .ui38-min{font-weight:600; opacity:.7; font-size:.8em;} .ui38-cchip .cc-disc{background:repeating-linear-gradient(45deg, rgba(255,255,255,.08) 0 4px, transparent 4px 8px), #3a2e1e; outline:1.5px dashed rgba(255,243,220,.55); outline-offset:-4px;}'
    + ' .ui38-cchip .cc-disc::before{content:"" !important;} .ui37-tile.is-concept{border-style:dashed;}'
    + ' .pk1-mc-modal .ui39-list{margin:0; padding:0; border:0; background:none;}'
    + ' .pk1-mc-overlay .ui39-list .ui37-row{display:flex; flex-wrap:wrap; gap:12px 10px; align-items:flex-start;}'
    + ' .ui37-tile.ui39-tile{display:flex; flex-direction:column; align-items:center; flex-wrap:nowrap; gap:4px; padding:5px 5px 6px; border-radius:12px; width:calc(var(--card-full-w) + 12px); max-width:100%; box-sizing:border-box;}'
    + ' .ui39-tile > .rv1-tile, .ui39-tile > .ui39-ctile{width:var(--card-full-w); max-width:100%;} .ui39-ctile{display:flex; flex-direction:column;} .ui39-ctile .ui39-cc{width:100% !important; height:auto !important; margin:0; border-radius:8px; cursor:help;} .ui39-tile .ui37-pills{justify-content:center;} .ui39-tile .ui37-yn{align-self:center;}'
    + ' .ui39-tile.is-no > .rv1-tile{opacity:.6;} .ui37-tile.ui39-tile.is-no{opacity:1;}'
    + ' .ui39-tile.ui43-no > :first-child{filter:grayscale(1); opacity:.45; transition:filter .15s, opacity .15s;} .ui39-tile.ui43-no:hover > :first-child{opacity:.7;}'
    + ' .ui39-cc{display:flex !important; flex-direction:column; gap:3px; padding:6px 6px 7px; box-sizing:border-box; text-align:left; color:#f6ead2; overflow:hidden; font:600 10px/1.25 system-ui,sans-serif;'
    + ' background:repeating-linear-gradient(45deg, rgba(255,255,255,.05) 0 6px, transparent 6px 12px), #3a2e1e; border:2px dashed rgba(255,243,220,.5); aspect-ratio:auto !important; min-height:calc(var(--card-full-w) * 1.25);}'
    + ' .ui39-cc.rar-uncommon{border-color:#6fbf73;} .ui39-cc.rar-rare{border-color:#5aa0e6;}'
    + ' .ui39-cc-name{font:800 11.5px/1.15 \'Baloo 2\',system-ui,sans-serif; color:#ffe7b0;} .ui39-cc-art{display:flex; align-items:center; justify-content:center; min-height:30px; border-radius:6px; background:rgba(0,0,0,.25); font-size:9px; opacity:.75;}'
    + ' .ui39-cc-line{white-space:nowrap; overflow:hidden; text-overflow:ellipsis;} .ui39-cc-rar{font-weight:800; white-space:normal;} .ui39-cc-animal{text-transform:capitalize;} .ui39-cc-role{opacity:.9; display:-webkit-box; -webkit-line-clamp:5; -webkit-box-orient:vertical; overflow:hidden;}'
    + ' .ui44-after{display:inline-flex; align-items:center; gap:6px; flex-wrap:wrap; max-width:100%; font-weight:700;} .ui44-after select{max-width:100%; min-width:0; font:inherit; padding:3px 6px; border-radius:8px; background:var(--surface-2, #fff8e8); color:inherit; border:1px solid rgba(120,90,50,.45);} .ui44-sel{display:flex; flex-direction:column; gap:2px; max-width:100%; min-width:0;} .ui44-note{margin:0; font-size:.85em;}'
    + ' @media (max-width:560px){ .pk1-mc-modal .rv2-tip{max-width:min(240px, 62vw);} .pk1-mc-modal .rv1-bar .rv2-copy:nth-child(2) .rv2-tip, .pk1-mc-modal #rv3ExportTip{left:auto; right:0;} }';
  document.head.appendChild(st);
}
function sbFragileUse(){ return ensureGroup("admin").then(()=> sbFragileUse.apply(this, arguments)); }
function sbEffectsOf(){ return ensureGroup("admin").then(()=> sbEffectsOf.apply(this, arguments)); }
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
function applyCloudPackSet(r){
  const localAt = packsetState.localAt || 0, cloudAt = Date.parse(r.updated_at || '') || 0;
  if(localAt && localAt > cloudAt){ setTimeout(()=>{ if(cloudCardAdmin) packsetPublish(); }, 4000); return; }
  const d = (!r.deleted && r.data) || {}, o = x=> (x && typeof x === 'object' && !Array.isArray(x)) ? x : {};
  packsetState = {yes: packsetArr(d.yes), no: packsetArr(d.no), map: o(d.map), tyes: o(d.tyes), cuts: o(d.cuts), tiers: o(d.tiers), localAt: 0};
  packsetSave(); packIndexReset(); try{ if(packsetLive) packsetLive.draw(); }catch(e){}
}
function lookModeOk(m){ return !!m && !m.fxLib && !['tutorial', 'sandbox', 'replay'].includes(m.mode); }
function setDeckCopyPicks(id, uids){ const all = deckLooksAll(); const p = all['~picks'] = (all['~picks'] && typeof all['~picks'] === 'object') ? all['~picks'] : {};
  if(uids && uids.length) p[id] = uids.slice(); else delete p[id]; if(!Object.keys(p).length) delete all['~picks']; }
function wireHudChrome(){
  wireSettingsButton('Hud');
  const d = document.getElementById('acceptDrawHudBtn'); if(d) d.onclick = acceptDrawOffer;
}
function fitTopRowControls(){
  try{
    const row = document.querySelector('#view-play .top-row-controls'); if(!row) return;
    const play = row.closest('.top-play-row') || row.parentNode, stack = row.closest('.top-right-stack') || row;
    trcMenuClose();
    TRC_EXTRA_IDS.forEach(id=>{ const b = document.getElementById(id); if(b) b.classList.add('trc-x'); });
    if(!document.getElementById('trcMoreBtn')){
      const more = document.createElement('button'); more.type = 'button'; more.className = 'btn small trc-more-btn'; more.id = 'trcMoreBtn'; more.textContent = '⋯';
      const t = TX('ui.vis5-more-controls'); more.title = t; more.setAttribute('aria-label', t); more.setAttribute('aria-haspopup', 'menu'); more.setAttribute('aria-expanded', 'false');
      more.addEventListener('click', trcMenuOpen);
      const sw = row.querySelector('.settings-wrap'); if(sw && sw.nextSibling) row.insertBefore(more, sw.nextSibling); else row.appendChild(more); }
    row.classList.remove('is-compact', 'is-menu'); play.classList.remove('trc-wrap');
    if(document.documentElement.dataset.layout !== 'B') return;
    const vw = fitTopRowControls._vw || (fitTopRowControls._vw = document.documentElement.clientWidth || window.innerWidth);
    const sig = vw + '|' + row.children.length + '|' + play.children.length + '|' + play.textContent + '|' + row.className + '|' + (document.fonts && document.fonts.status), memo = fitTopRowControls._memo;
    if(memo && memo.sig === sig && document.fonts && document.fonts.status === 'loaded'){ memo.cls.forEach(c=> c[0] === 'r' ? row.classList.add(c[1]) : play.classList.add(c[1])); return; }
    const done = ()=>{ fitTopRowControls._memo = {sig, cls: [...row.classList].filter(c=> c === 'is-compact' || c === 'is-menu').map(c=> ['r', c]).concat(play.classList.contains('trc-wrap') ? [['p', 'trc-wrap']] : [])}; };
    const fits = ()=>{
      const keep = stack.style.flex, kids = [...play.children]; kids.forEach(k=>{ k.dataset.trcFlex = k.style.flex; k.style.flex = 'none'; });
      const pr = play.getBoundingClientRect(), sr = stack.getBoundingClientRect(); let prevRight = -Infinity;
      for(let el = stack.previousElementSibling; el; el = el.previousElementSibling){ const r = el.getBoundingClientRect(); if(!r.width) continue; if(r.top < sr.bottom - 2 && r.bottom > sr.top + 2) prevRight = Math.max(prevRight, r.right); break; }
      const ok = sr.right <= Math.min(vw, pr.right) + 1 && sr.left >= prevRight + 4 && row.scrollWidth <= row.clientWidth + 1;
      kids.forEach(k=>{ k.style.flex = k.dataset.trcFlex || ''; delete k.dataset.trcFlex; }); stack.style.flex = keep; return ok; };
    if(fits()) return done();
    row.classList.add('is-compact'); if(fits()) return done();
    if(document.getElementById('appWrap') && document.getElementById('appWrap').classList.contains('mb2-raid')) return done();
    row.classList.add('is-menu'); if(!fits()) play.classList.add('trc-wrap');
    done();
  }catch(e){}
}
function hasAnyMeaningfulAction(m, me){
  const defs = getCardDefs();
  const anyPlayable = me.hand.some(hc=> defs[hc.defId] && canPlayWithOffer(m, me, hc));
  if(anyPlayable) return true;
  if(leaderSummonableNow(m, me)) return true;
  return me.hand.length>0 && !me.discardUsedThisTurn && pitchAllowedIn(m);
}
function maybeAutoSkip(){
  const m = matchState;
  if(!m || m.over || m.resolving || m.awaitingPass){ clearAutoSkipTimer(); return; }
  if(m.mode==='liveRanked' && (m.active!==m.liveMySeat || m.watch  )){ clearAutoSkipTimer(); return; }
  const me = m.players[viewerHandPid(m)];
  if(me.playedThisTurn || hasAnyMeaningfulAction(m, me)){ clearAutoSkipTimer(); return; }
  if(m.autoSkipTimer) return;
  m.autoSkipTimer = setTimeout(()=>{
    const cur = matchState;
    if(cur) cur.autoSkipTimer = null;
    if(!cur || cur.over || cur.resolving || cur.awaitingPass) return;
    if(cur.mode==='liveRanked' && cur.active!==cur.liveMySeat) return;
    const curMe = cur.players[viewerHandPid(cur)];
    if(curMe.playedThisTurn || hasAnyMeaningfulAction(cur, curMe)) return;
    skipTurn();
  }, m.finishing ? 0 : 500);
}
function reserveRowsOf(m){ try{ return (m && m.engine && m.engine.reserveRows) || 0; }catch(e){ return 0; } }
function ffBtnLabel(mult){ const m = (!mult || mult <= 0) ? 1 : mult, n = m >= 3 ? 3 : m >= 1.5 ? 2 : 1;
  return `<span class="ff-arrows">${(m < 1 ? '▷' : '▶').repeat(n)}</span><span class="ff-n">${m}×</span>`; }
function ffBtnTitle(mult){
  return TX('ui.tip1-speed'); }
function entranceCardTweenDur(mult){
  mult = mult || 1;
  if(sharpBoard()) return Math.max(0.2, (380/mult)/1000);
  return Math.max(0.16, (420*1.5/mult)/1000);
}
function firstPidOf(m, round){ return ((round == null ? m.round : round) % 2 === 0) === !(m.rogue && m.rogue.first === 1) ? 1 : 2; }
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
function mb2FlipReframe(inner, before, after){
  if(!inner || !before || !after || !(before.pitch > 0) || !(after.pitch > 0)) return;
  if(Math.abs(before.pitch - after.pitch) < 0.5 && Math.abs(before.x - after.x) < 1) return;
  try{ if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return; }catch(e){}
  const s = (before.scale * before.pitch) / after.pitch, dy = (before.top + before.cy) - after.top;
  const target = inner.style.transform;
  inner.style.transition = 'none';
  inner.style.transform = `translateX(${before.x.toFixed(1)}px) translateY(${dy.toFixed(1)}px) scale(${s.toFixed(4)})`;
  void inner.offsetWidth;
  inner.style.transition = `transform ${layoutSec(.3).toFixed(3)}s cubic-bezier(.3,.1,.2,1)`;
  inner.style.transform = target;
  fitBattlefieldZoom._transitionActive = true; panCameraToShowUid._transitionActive = true;
  clearTimeout(mb2FlipReframe._t);
  mb2FlipReframe._t = setTimeout(()=>{ inner.style.transition = ''; fitBattlefieldZoom._transitionActive = false; panCameraToShowUid._transitionActive = false; }, Math.round(layoutSec(.3) * 1000) + 40);
}
function rzActive(m){ return !!(m && !m.over && (m.raidFull || m.coop) && matchState === m && document.getElementById('battlefieldInner') && document.getElementById('battlefieldEl')); }
function isDevilryDef(d){ return !!(d && (d.darkSummon || (Array.isArray(d.archetypes) && (d.archetypes.includes('Imp') || d.archetypes.includes('Devil'))))); }
function vis4ShieldHit(el){
  if(!el || !hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
  const {r} = vis4ShieldRect(el), rip = vis4ShieldRect(el, 'is-ripple').r;
  gsap.timeline({onComplete:()=> r.remove()}).to(r, {opacity:1, duration:.06}).to(r, {opacity:0, duration:.42, delay:.16, ease:'power1.in'});
  gsap.timeline({onComplete:()=> rip.remove()}).to(rip, {opacity:.9, duration:.05}).to(rip, {scale:1.12, opacity:0, duration:.5, ease:'power2.out'});
  try{ const t = el.querySelector('.card-tile') || el; t.animate([{filter:'brightness(1)'}, {filter:'brightness(1.25)'}, {filter:'brightness(1)'}], {duration:260}); }catch(e){}
}
function syncUnitLightPools(){
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  try{ markLitFoes(bf); }catch(e){}
  try{ clipLightsToBoard(bf); }catch(e){}
  if(!bf.classList.contains('bf-lantern')){ bf.style.removeProperty('--unit-lights'); return; }
  const r = bf.getBoundingClientRect(); if(!r.width) return;
  const zoom = bf.offsetWidth ? r.width / bf.offsetWidth : 1;
  const pools = [...bf.querySelectorAll('.board-card .unit-light')].map(sp=>{ const card = sp.closest('.board-card'); const t = card && (card.querySelector('.card-tile, .mat-tile') || card); if(!t) return '';
    const b = t.getBoundingClientRect(); if(!b.width) return '';
    const x = ((b.left + b.width/2) - r.left) / zoom, y = ((b.top + b.height/2) - r.top) / zoom, k = (sp.classList.contains('ul-leader') || sp.classList.contains('ul-foelit')) ? 'leader' : 'aura';
    const rad = Math.round((k === 'leader' ? 0.85 : 2.05) * b.width / zoom), core = k === 'leader' ? 0.62 : 0.36;
    return `radial-gradient(circle ${rad}px at ${x.toFixed(0)}px ${y.toFixed(0)}px, rgba(0,0,0,${core}) 0, rgba(0,0,0,${(core + 1) / 2}) 45%, #000 100%)`; }).filter(Boolean);
  if(pools.length) bf.style.setProperty('--unit-lights', pools.join(', ')); else bf.style.removeProperty('--unit-lights');
}
function aiActNow(){
  const m = matchState; if(!m) return;
  const events = [];
  const prePos = boardPosSnapshot(m);
  try{ if(m.engine.setAiLevel) m.engine.setAiLevel(cpuAiLevelOfMatch(m)); }catch(e){}
  if(!(()=>{ try{ return tutorialScriptedCpuPlay(m, events); }catch(e){ return false; } })()) m.engine.aiTakeTurn(m.players, m.sideOf, 2, m.stats, events);
  try{ events.filter(ev=> ev.type==='play' && ev.side==='B').forEach(ev=> maybeDangerWarn(ev.defId)); }catch(e){}
  dbgJ('cpu', events.filter(ev=> ev.side==='B' && (ev.type==='play' || ev.type==='pitch' || ev.type==='discard')).map(ev=> [ev.type, ev.defId, ev.uid]));
  const firstPlay = events.findIndex(ev=> ev.type==='play');
  const now = firstPlay < 0 ? events : events.slice(0, firstPlay + 1), later = firstPlay < 0 ? [] : events.slice(firstPlay + 1);
  const ARRIVAL_NOW = new Set(['play', 'lumber', 'pitch', 'draw', 'discard', 'converge']);
  const deferred = later.filter(ev=> !ARRIVAL_NOW.has(ev.type));
  try{ const re = document.getElementById('rowEnemy'); if(re){ const r = re.getBoundingClientRect();
    events.filter(ev=> ev.type==='play' && ev.side==='B' && ev.uid!=null).forEach(ev=> pendingEntranceOrigins.set(String(ev.uid), {x: r.left + r.width/2, y: Math.max(-60, r.top - 150), rotate: 0, kind: uip1Riser(ev.defId) ? 'rise' : 'hand'  , enemyHand:true})); } }catch(e){}
  fightSafe(()=> ui14NoteArrivalSpawns(events), 'ui14NoteArrivalSpawns');
  now.concat(later.filter(ev=> ARRIVAL_NOW.has(ev.type))).forEach(ev=> fightSafe(()=>{ pushLog(ev); renderVfxForEvent(ev); }, 'ai event ' + ev.type));
  m.aiArrivalEvents = deferred;
  fightSafe(()=> holdArrivalDead(m, prePos, deferred, events)  , 'holdArrivalDead');
  if(m.raidFull) fightSafe(()=>{ const plays = raidBossRowPlays(m, null); plays.forEach((pl, i)=>{ pushLog({type:'raidBossPlay', side:'B', defId:pl.defId, uid:pl.uid, row:pl.row, slot:pl.slot}); reserveSlotPut(m, 2, pl.row, pl.slot); bossRowPlayFx(pl.uid, i); }); }, 'raidBossRowPlays');
  try{ const p2 = m.players[2], acted = events.some(ev=> ev.side==='B' && (ev.type==='play' || ev.type==='pitch' || ev.type==='discard'));
    const empty = ['left','center','right'].every(l=> !(p2.row[l]||[]).some(c=> c && !c.gap && c.hp > 0));
    if(!acted && empty && m.mode!=='pc' && m.mode!=='liveRanked') setTimeout(()=>{ if(matchState===m && !m.over) emptyFieldDustPuff(document.getElementById('rowEnemy')); }, 450); }catch(e){}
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
function canPlayWithOffer(m, pl, hc){ return m.engine.canPlay(pl, hc.defId, hc.uid) || needsPrayerOffer(m, pl, hc); }
function battle1CanFinish(m){ return !!(m && !m.over && !m.coop && !m.testKit && !m.fxLib && !['liveRanked', 'pc', 'sandbox', 'tutorial', 'puzzle'].includes(m.mode) && !(m.leaderDefId && m.leaderUid == null && !m.caged)
  && [1, 2].every(p=> m.players[p] && !m.players[p].hand.length && !m.players[p].deck.length)); }
function closeGravePeek(){ document.querySelectorAll('.grave-peek').forEach(e=> e.remove()); }
function displayHqDamage(mm, side, dmg){
  if(!mm || !mm.displayHqHp){ updateHqHpDisplay(side); return; }
  let left = Math.max(0, dmg||0);
  if(mm.displayHqShield && mm.displayHqShield[side] > 0 && left > 0){ const soak = Math.min(mm.displayHqShield[side], left); mm.displayHqShield[side] -= soak; left -= soak; }
  mm.displayHqHp[side] = Math.max(0, mm.displayHqHp[side] - left);
  updateHqHpDisplay(side, mm.displayHqHp[side]);
}
function updateHqHpDisplay(side, hpOverride){
  const m = matchState; if(!m) return;
  const pid = side==='A' ? 1 : 2;
  const hq = m.players[pid].hq;
  if(hpOverride===undefined && m.resolving && m.displayHqHp && m.displayHqHp[side] != null) hpOverride = m.displayHqHp[side];
  const hp = hpOverride!==undefined ? hpOverride : hq.hp;
  const el = hqTileEl(side); if(!el) return;
  const fill = el.querySelector('.castle-hp-bar-oncard-fill');
  if(fill) fill.style.width = Math.max(0,(hp/hq.maxHp)*100)+'%';
  const hpText = el.querySelector('.hp');
  const own = (castleCharOf(m, pid) || {}).health;
  if(hpText) hpText.innerHTML = `<i class="sg">❤</i>${hpStatHTML(Math.max(0,hp), hp, hq.maxHp, own != null ? own : hq.maxHp)}`;
  updateCastleCracks(el, hp, hq.maxHp); vrLook('brambleFire', el, {f: hq.maxHp > 0 ? hp/hq.maxHp : 1});
  updateHpRibbon(side, hp);
  castleShieldSync(side, hpOverride!==undefined && m.displayHqShield ? m.displayHqShield[side] : undefined);
}
function castleShieldSync(side, shOverride){
  const m = matchState; if(!m) return;
  try{ ribbonShieldSync(side, shOverride); }catch(e){}
  const hq = m.players[side==='A' ? 1 : 2].hq, el = hqTileEl(side); if(!el || !hq) return;
  const tile = el.classList.contains('card-tile') ? el : el.querySelector('.card-tile'); if(!tile) return;
  if(shOverride==null && m.resolving && m.displayHqShield && m.displayHqShield[side] != null) shOverride = m.displayHqShield[side];
  const sh = Math.max(0, shOverride!=null ? shOverride : (hq.shield||0));
  let badge = tile.querySelector(':scope > .castle-shield');
  if(!(hq.maxShield > 0)){ if(badge) badge.remove(); return; }
  if(!badge){ badge = document.createElement('div'); badge.className = 'castle-shield'; tile.appendChild(badge); }
  const lay = armourLayerNow(hq.shieldLayers, sh), col = ARMOUR_LAYER_COLOURS[Math.min(ARMOUR_LAYER_COLOURS.length - 1, lay.k)];
  badge.textContent = '🔷' + sh + ((hq.shieldLayers||[]).length > 1 && sh > 0 ? ` ·L${lay.k + 1}` : ''); badge.classList.toggle('is-broken', sh <= 0);
  badge.style.setProperty('--sh-a', col[0]); badge.style.setProperty('--sh-b', col[1]);
  badge.title = sh > 0 ? `Skirmish Armour: ${sh} — soaks hits before the bramble's Health` : 'Skirmish Armour broken';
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
function updateCardWaitDisplay(uid, waitRemaining){
  const el = boardCardEl(uid); if(!el) return;
  fx9GuardSync(el, currentCardByUid(uid));
  if(waitRemaining<=0) el.querySelectorAll('.ab-trig.is-off').forEach(b=>{ b.classList.remove('is-off'); b.classList.add('is-waking'); b.title = String(b.title||'').replace(' (off for now: it is Waiting, Stunned, Frozen or Asleep)', ''); });
  const badge = el.querySelector('.waitbadge'); if(!badge) return;
  const total = Math.max(1, Number(badge.getAttribute('data-wait-total'))||waitRemaining||1);
  const frac = Math.max(0, Math.min(1, waitRemaining/total));
  const fg = badge.querySelector('.wait-ring-fg');
  if(fg){
    const r = 8, circumference = 2*Math.PI*r;
    fg.style.strokeDasharray = circumference.toFixed(2);
    fg.style.strokeDashoffset = (circumference*(1-frac)).toFixed(2);
  }
  const numEl = badge.querySelector('.wait-num');
  if(numEl) numEl.textContent = waitRemaining + (((currentCardByUid(uid)||{}).frozen)|0);
  if(fxAtLeast('low')){ const g = document.createElement('span'); g.className = 'wait-flip'; g.textContent = '⏳'; g.setAttribute('aria-hidden', 'true'); badge.appendChild(g); setTimeout(()=> g.remove(), 760); }
  badge.classList.remove('tick-pulse'); void badge.offsetWidth;
  badge.classList.add('tick-pulse');
  setTimeout(()=> badge.classList.remove('tick-pulse'), 420);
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
function deathVfx(uid){
  try{ window.snapGuardWake && window.snapGuardWake(); }catch(e){}
  const el = boardCardEl(uid);
  if(!el) return;
  try{ if(el.querySelector('.guard-plates')){ if(window.UnitFX && UnitFX.guardBreak && fxAtLeast('low') && !el.classList.contains('guard-down')  ){ UnitFX.guardBreak(el, {speed:(matchState && matchState.speedMult) || 1}); SoundKit.clang(); } else el.querySelector('.guard-plates').classList.add('is-broken'); } }catch(e){}
  try{ p3Farewell(el); }catch(e){}
  { const fxd = {uid, style:deathStyleFor(uid), handled:false}; fxHook('deathLook', el, fxd); if(fxd.handled) return; }
  { const how = {burn:'burn', poison:'poison'}[deathStyleFor(uid)];
    if(how && !(flippingEls.has(String(uid))) && vrLook('deathBy', el, {how})){ if(hasGsap()) gsap.killTweensOf(el, 'opacity,scale,y'); try{ how === 'burn' ? SoundKit.burnAway() : SoundKit.bleedOut('poison'); if(how === 'poison') SoundKit.bubble(); }catch(e){} return; } }
  const skull = document.createElement('div');
  skull.className = 'death-skull';
  skull.textContent = '💀';
  el.appendChild(skull);
  const {death} = animMs();
  const isFlipping = flippingEls.has(String(uid));
  const style = deathStyleFor(uid);
  const rcD = matchState && matchState.replayCards && matchState.replayCards[uid];
  const isToken = !!(rcD && (getCardDefs()[rcD.defId]||{}).token);
  const iceShards = !isToken && style==='cold' && !!(window.ProcFX && ProcFX.shatter && fxAtLeast('med') && !reducedMotion()) && (()=>{ try{ ProcFX.shatter(el.querySelector('.card-tile') || el, {seed:String(uid), power:.75, gravity:1.2}); return true; }catch(e){ return false; } })();
  const pixDeath = isToken || (style==='fall' && !iceShards && typeof fxStyle === 'function' && fxStyle()==='pixel');
  const burnt = iceShards ? true : pixDeath && style!=='burn' ? pixelShatterVfx(el, Math.round(death*1.1)) : style==='burn' ? burnAwayVfx(el, Math.round(death*1.25)) : style==='fall' ? fallDeathVfx(el, Math.round(death*1.3)) : bleedOutVfx(el, Math.round(death*1.4), style);
  try{ if(pixDeath && style!=='burn' && (isToken || burnt)) SoundKit.pixelShatter(); else if(style==='burn') SoundKit.burnAway(); else if(style==='fall'){ if(!burnt) SoundKit.knockOut(); } else SoundKit.bleedOut(style); }catch(e){}
  if(burnt && (style==='fall' || pixDeath || iceShards) && style!=='burn') skull.style.display = 'none';
  const bleedFall = burnt && !isToken && !iceShards && style==='bleed' && hasGsap();
  if(bleedFall){ skull.style.display = 'none'; setTimeout(()=>{ if(el.isConnected) fallDeathVfx(el, Math.round(death*0.7)); }, Math.round(death*0.9)); }
  try{ if(style==='burn') battleLightAt(el, 'heat', false); }catch(e){}
  try{ if(style==='cold' && window.SkillFX && SkillFX.elementDeath){ SkillFX.elementDeath(el, style, {particlesOnly:true}); SoundKit.iceShatter(); } }catch(e){}
  if(hasGsap() && !isFlipping){
    gsap.killTweensOf(el, 'opacity,scale,y');
    if(burnt && (style==='fall' || isToken || bleedFall) && style!=='burn'){   }
    else if(burnt && style==='burn') gsap.to(el, {scale:.94, y:4, duration:death*1.25/1000, ease:'power1.in'});
    else if(burnt) gsap.to(el, {opacity:0, scale:.92, y:12, duration:death*0.55/1000, delay:death*0.85/1000, ease:'power1.in'});
    else gsap.to(el, {opacity:0, scale:.8, y:10, duration:death/1000, ease:'power1.in'});
    gsap.delayedCall(death/1000, ()=> skull.remove());
  } else if(hasGsap() && isFlipping){
    gsap.delayedCall(death/1000, ()=> skull.remove());
  } else {
    el.classList.add('dying');
    setTimeout(()=> skull.remove(), 650);
  }
}
function ui14FumesOn(m){
  if(!m || m.over) return false; if(m._ui14Fumes != null) return m._ui14Fumes;
  let on = false; try{ const cn = m.conquestNode, f = cn && findConquestNode(cn.mapId, cn.nodeId); on = !!(f && f.node && fightRules(cn.mapId, f.node).sulphurFumes); }catch(e){}
  m._ui14Fumes = on; return on;
}
function showCoachTip(tip, anchorEl){
  if(matchState && (matchState.mode === 'liveRanked' || matchState.liveReplaying)) return;
  if(matchState && matchState.over && !matchState.winModalDismissed && tip && !/^(leader|rank)/.test(tip.id||'')) return;
  hideCoachTip(); if(tip && tip.id === coachPendingId) coachPendingId = null; document.querySelectorAll('.leader-arrive-ribbon').forEach(e=> e.remove());
  const b = document.createElement('div');
  b.className = 'coach-tip'+(tip.block?' is-blocking':''); b.setAttribute('role', tip.block ? 'dialog' : 'status');
  const btnLabel = tip.action || tip.fadeMs ? '' : (tip.block || tip.next ? 'Next ▶' : 'Got it');
  b.innerHTML = `<div class="coach-text">${keywordizeHTML(tip.html && !(window.BramblewoodI18n && BramblewoodI18n.current() !== 'en')   && !(GUIDED_STEPS.includes(tip) && tutorialCfg.steps && tutorialCfg.steps[tip.id]) ? tip.html : escapeHtml(GUIDED_STEPS.includes(tip) ? guidedStepText(tip) : tip.text))}</div>${btnLabel?`<button type="button" class="btn small primary coach-ok">${btnLabel}</button>`:''}`;
  if(tip.block){
    coachShield = document.createElement('div'); coachShield.className = 'coach-shield' + (tip.noDim ? ' is-clear' : '');
    coachShield.addEventListener('click', ()=>{ b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); });
    document.body.appendChild(coachShield);
  }
  document.body.appendChild(b); stackLater();
  if(tip.id === 'pl-need'){ const z = document.getElementById('dropDiscard'); if(z && !z.querySelector('.pitch-nudge')){ const t = document.createElement('span'); t.className = 'pitch-nudge'; t.setAttribute('aria-hidden', 'true'); t.textContent = TX('ui.onboard3-pitch'); z.appendChild(t); } }
  let spot = null, pointer = null;
  if((GUIDED_STEPS.includes(tip) || tip.gate) && !tip.fadeMs){
    spot = document.createElement('div'); spot.className = 'coach-spotlight'; spot.setAttribute('aria-hidden', 'true');
    pointer = document.createElement('div'); pointer.className = 'coach-pointer' + (tip.action ? ' is-action' : '') + (tip.ring ? ' is-ring' : ''); pointer.setAttribute('aria-hidden', 'true');
    pointer.innerHTML = tip.ring ? '<span class="cp-target"></span>' : '<span class="cp-ring"></span><span class="cp-hand">👆</span>';
    if(tip.ring) spot.classList.add('is-round');
    if(tip.noDim) spot = null;
    if(spot) document.body.appendChild(spot); document.body.appendChild(pointer);
    b.classList.add('has-spot');
  }
  const place = ()=>{
    if(tip.action && tip.done && matchState && tip.done(matchState)){ markCoachSeen(tip.id); hideCoachTip(); setTimeout(maybeShowCoachTip, 500); return; }
    if(!anchorEl.isConnected){
      const fresh = (tip.anchor && tip.anchor());
      if(fresh){ anchorEl.classList.remove('coach-anchor'); anchorEl = fresh; anchorEl.classList.add('coach-anchor'); }
      else { b.classList.add('anchor-lost'); return; }
    }
    b.classList.remove('anchor-lost');
    if(tip.action && tip.done && matchState && tip.done(matchState)){ markCoachSeen(tip.id); hideCoachTip(); setTimeout(maybeShowCoachTip, 500); return; }
    b.classList.remove('uxe-dock');
    const r = anchorEl.getBoundingClientRect(), bw = b.offsetWidth, bh = b.offsetHeight, W = window.innerWidth, H = window.innerHeight;
    let x = Math.max(8, Math.min(W - bw - 8, r.left + r.width/2 - bw/2));
    let y = r.top - bh - 14, below = false;
    if(y < 8){ y = r.bottom + 14; below = true; }
    if(y + bh > H - 8){ y = Math.max(8, H - bh - 8); }
    if(r.height > H * 0.45 && (below || y + bh > r.bottom)){ y = Math.max(8, Math.min(H - bh - 8, r.top + 18)); below = true; }
    const keep = !matchState ? [] : [...document.querySelectorAll('.leader-widget, [data-hq], .board-card[data-uid]'  )].filter(el=> el !== anchorEl && !el.contains(anchorEl) && !anchorEl.contains(el)).map(el=> el.getBoundingClientRect()).filter(k=> k.width);
    const hits = (cx, cy)=> keep.some(k=> cx < k.right + 4 && cx + bw > k.left - 4 && cy < k.bottom + 4 && cy + bh > k.top - 4);
    if(hits(x, y)){
      const ys = [y, below ? r.top - bh - 14 : r.bottom + 14].filter(v=> v >= 8 && v + bh <= H - 8);
      const xs = [x].concat(...keep.map(k=> [k.right + 8, k.left - bw - 8])).filter(v=> v >= 8 && v + bw <= W - 8);
      outer: for(const cy of ys) for(const cx of xs) if(!hits(cx, cy)){ x = cx; below = cy > r.top; y = cy; break outer; }
    }
    if(!tip.block && W <= 640 && matchState){ const hud = document.querySelector('#view-play .top-row-controls'), hr = hud && hud.getBoundingClientRect();
      if(hr && hr.height > 0 && y < hr.bottom + 4 && y + bh > hr.top - 4){ y = Math.min(H - bh - 8, hr.bottom + 8); below = true; } }
    if(!tip.block && W <= 640 && matchState){ const bf = document.getElementById('battlefieldEl'), hs = document.getElementById('handStrip'), ps = fightPassEl();
      const br = bf && bf.getBoundingClientRect(), hr = hs && hs.getBoundingClientRect(), pr = ps && ps.getBoundingClientRect(), gd = document.getElementById('dropDiscard'), grr = gd && gd.getBoundingClientRect();
      if(br && hr && hr.height > 0 && ((y < br.bottom && y + bh > br.top) || y + bh > hr.top + 2  )){
        b.style.setProperty('--dock-w', Math.max(200, Math.min(pr && pr.width > 0 && pr.left > W/2 ? pr.left - 6 : W - 8, grr && grr.width > 0 && grr.left > W/3 ? grr.left - 6 : W - 8) - 8)+'px');   b.classList.add('uxe-dock');
        const dh = b.offsetHeight, dy = hr.top - dh - 6;
        if(dy >= br.bottom - 4 && !(r.bottom > dy && r.top < dy + dh)){ x = 8; y = dy; below = false; b.style.setProperty('--arrow-x', '-99px'); }
        else b.classList.remove('uxe-dock'); } }
    if(tip.id === 'g-combat' && W <= 640 && matchState){ const bf = document.getElementById('battlefieldEl'), br = bf && bf.getBoundingClientRect(); if(br && br.height > 0){ b.classList.add('uxf-low'); y = br.bottom - b.offsetHeight - 6; below = false; } }
    b.style.left = x+'px'; b.style.top = y+'px';
    if(tip.also){ try{ const ex = tip.also(); if(ex && ex !== anchorEl) ex.classList.add('coach-anchor', 'coach-also'); }catch(e){} }
    b.classList.toggle('below', below);
    if(spot){ const pad = 8; spot.style.left = (r.left - pad)+'px'; spot.style.top = (r.top - pad)+'px'; spot.style.width = (r.width + pad*2)+'px'; spot.style.height = (r.height + pad*2)+'px'; }
    if(pointer && tip.ring){ const d = Math.max(r.width, r.height) + 10; pointer.style.left = (r.left + r.width/2)+'px'; pointer.style.top = (r.top + r.height/2)+'px'; pointer.style.setProperty('--d', d+'px'); }
    else if(pointer){ const px = r.left + r.width/2, py = below ? r.top + Math.min(r.height*0.35, 40) : r.top + r.height*0.6; pointer.style.left = px+'px'; pointer.style.top = Math.max(8, Math.min(H - 8, py))+'px'; }
    if(tip.id === 'g-play') syncCoachPhantom(pointer, {prefer: coachHighlightTile});
    if(tip.id === 'pl-do') syncCoachPhantom(pointer, {to:'dropDiscard', always:true, pick:()=>{ const el = matchState && pitchLessonSpare(matchState); return el && el !== true ? el : null; }});
    if(tip.id === 'g-combat') tutCombatLines();
    if(tip.id === 'pl-after' && pointer){ let zero = false; try{ const me = matchState && pitchLessonMine(matchState); zero = !!me && !((me.lumber||0) > 0); }catch(e){} pointer.hidden = zero; b.classList.toggle('no-arrow', zero); }
    b.style.setProperty('--arrow-x', Math.max(14, Math.min(bw-14, r.left + r.width/2 - x))+'px');
  };
  place();
  anchorEl.classList.add('coach-anchor'); if(tip.block) anchorEl.classList.add('coach-locked');
  const tick = setInterval(()=>{ if(!document.hidden) place(); }, 250);
  coachOpen = {tip, el:b, get anchorEl(){ return anchorEl; }, tick, spot, pointer};
  if(tip.fadeMs){ b.classList.add('is-timed'); markCoachSeen(tip.id);
    coachOpen.fadeT = setTimeout(()=>{ if(!coachOpen || coachOpen.tip !== tip) return; b.classList.add('is-fading');
      setTimeout(()=>{ if(coachOpen && coachOpen.tip === tip){ hideCoachTip(); setTimeout(maybeShowCoachTip, 60); } }, 400); }, Math.max(0, tip.fadeMs - 400)); }
  if(tip.action && (GUIDED_STEPS.includes(tip) || tip.gate)) tutorialLock = {allow: tip.allow || ['.coach-tip', '#handStrip', '#rowMine', '#battlefieldEl'], tip: b, gate: !!tip.gate};
  if(tip.gate) setTimeout(()=>{ if(coachOpen && coachOpen.tip === tip && !b.querySelector('.coach-ok')){ const s = document.createElement('button'); s.type = 'button'; s.className = 'btn small coach-ok coach-skip'; s.textContent = 'Okay'; s.onclick = ()=>{ markCoachSeen(tip.id); hideCoachTip(); }; b.appendChild(s); } }, 12000);
  const ok = b.querySelector('.coach-ok');
  if(ok) ok.onclick = ()=>{ markCoachSeen(tip.id); hideCoachTip(); setTimeout(maybeShowCoachTip, 350); };
  if(tip.skip){
    const sk = document.createElement('button'); sk.type = 'button'; sk.className = 'btn small ghost coach-skip-lesson'; sk.textContent = 'Skip';
    sk.onclick = ()=>{ skipTriggerLesson(); hideCoachTip(); setTimeout(maybeShowCoachTip, 350); };
    if(ok){ const row = document.createElement('div'); row.className = 'coach-btns'; ok.replaceWith(row); row.appendChild(sk); row.appendChild(ok); } else b.appendChild(sk);
  }
}
function dropCoachPhantom(){ if(coachPhantom){ try{ removeDragGhost(coachPhantom); }catch(e){ coachPhantom.remove(); } coachPhantom = null; } }
function defaultAvatar(){
  const f = loadFactionChoice();
  return {character: f==='hummingbirds' ? 'hummingbird' : (f==='otters' ? 'otter' : 'mouse'), color:'acorn', title:'newcomer'};
}
function cos2Ctx(){
  const cleared = {}, mc = n=> n < 0 ? false : (n in cleared ? cleared[n] : (cleared[n] = conquestMapCleared(mapIdAt(n))));
  return {mapCleared: mc, achievement: id=> myClaimedAchievements.has(id), achievementClaimed: id=> myClaimedAchievements.has(id),
    rankAtLeast: rankAtLeastName,
    nodeBeaten: id=> loadConquestProgress().completed.includes(id),
    bossBeaten: n=> cos2MapFights(n, ['boss', 'finalboss']) > 0, skirmishWins: n=> cos2MapFights(n, ['skirmish']), level: (()=>{ try{ return playerLevelInfo().level; }catch(e){ return 0; } })()};
}
function res3BabyCardDef(type){
  const bi = babyRewardInfo(type), egg = getCardDefs()[res3EggCardId(bi.type) || ''] || {};
  return Object.assign({}, egg, {id: 'res3-baby-' + bi.type, name: TX('results.res3-baby-name', {type: bi.name}), icon: bi.icon, art: (getCardDefs()[NEST_BABY_ART[bi.type]] || {}).art || null  , artUrl: null, image: null, effects: {}, rarity: 'rare'});
}
function hqTileEl(side){ return document.querySelector(`[data-hq="${side}"]`); }
function spiteBristleVfx(el){ fx7Run(el, 900, (add, r)=>{ add('rim', '--c:#8c1c1c;', [{opacity:0}, {opacity:.9, offset:.2}, {opacity:0}], {still:true, ms:600, peak:.8});
  for(let i = 0; i < 8; i++){ const a = i*45 + 22, rad = a/57.3, R = Math.min(r.width, r.height)*.5, x = r.width/2 + Math.sin(rad)*R*.9 - 4, y = r.height/2 - Math.cos(rad)*R*.95 - 17;
    const f = (d, sy, op)=> ({transform:`rotate(${a}deg) translateY(${-d}px) scaleY(${sy})`, opacity:op});
    add('thorn', `left:${x}px; top:${y}px;`, [f(0, .2, 0), Object.assign(f(7, 1, 1), {offset:.25, easing:'ease-out'}), Object.assign(f(7, 1, 1), {offset:.6}), f(0, .2, 0)], {ms:680, delay:(i % 2)*40, ease:'linear'}); } }); }
function vis3CentrePips(root){
  const apply = img=>{ const o = vis3PipOffset(img); if(o !== undefined) img.style.translate = o ? `${(-o[0] * 100).toFixed(1)}% ${(-o[1] * 100).toFixed(1)}%` : ''; };
  try{ (root || document).querySelectorAll('.badges .abadge img').forEach(img=>{ if(img.complete) apply(img); else img.addEventListener('load', ()=> apply(img), {once: true}); }); }catch(e){}
}
function eqSyncHolding(){ if(eqHoldQueued) return; eqHoldQueued = true; requestAnimationFrame(()=>{ eqHoldQueued = false; document.body.classList.toggle('eq-hz-holding', eqHeldHazardUid() != null); }); }
function eq2SyncHolding(){ if(eq2HoldQueued) return; eq2HoldQueued = true; requestAnimationFrame(()=>{ eq2HoldQueued = false; const uid = eq2HeldParasiteUid(), on = uid != null;
  document.body.classList.toggle('eq2-para-holding', on);
  if(on){ const m = matchState, ok = new Set((m.engine.parasiteTargets(m.players, viewerHandPid(m)) || []).map(c=> String(c.uid)));
    document.querySelectorAll('.eq2-para-drop').forEach(x=> x.classList.toggle('is-ok', ok.has(String(x.getAttribute('data-parauid'))))); } }); }
function devilPayVfx(ev){
  if(ev && matchState && ['amore', 'amoreBroken', 'lumberBurn', 'fireHit'].includes(ev.type)) return skills2Vfx(ev);
  if(!ev || !matchState || (ev.type !== 'penance' && ev.type !== 'bloodTithe' && ev.type !== 'ambush' && ev.type !== 'injury')) return;
  const snd = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} };
  if(ev.type === 'injury'){ w2Later(520, ()=>{ const el = boardCardEl(ev.uid); if(!el) return; snd('thud'); try{ dnFloat(el, ev.dmg, {}); updateCardHpDisplay(ev.uid); }catch(e){} }); return; }
  if(ev.type === 'ambush') return;
  w2Later(ev.type === 'bloodTithe' && !ev.castle ? 520 : 480, ()=>{
    const el = (ev.type === 'bloodTithe' && !ev.castle) ? boardCardEl(ev.targetUid) : hqTileEl(ev.side);
    if(!el) return; snd('curse'); devilPulse(el);
    try{ dnFloat(el, ev.dmg, {mods: ev.mods}); }catch(e){}
    if(ev.type === 'bloodTithe' && !ev.castle) try{ updateCardHpDisplay(ev.targetUid); }catch(e){}
    else try{ updateHqHpDisplay(ev.side); }catch(e){}
  });
}
function en2PatchInFlight(){ try{ if(window.SkillFX && SkillFX.boomerangInFlight && !SkillFX.__en2){ const inF = SkillFX.boomerangInFlight; SkillFX.boomerangInFlight = key=> (key != null && (EN2_BOOM_FLIGHTS[String(key)] || 0) > Date.now()) || inF(key); SkillFX.__en2 = true; } }catch(e){} }
function av1CineOmenDue(m){
  if(!av1CineFight(m) || m.over || fxLevel() === 'none' || (m.speedMult || 1) > 2) return null;
  const played = m._av1Played || new Set(), r = matchFieldRules(m) || {}, round = m.round || 1, E = m.engine;
  const ge = AV1_CINE_GIMMICK[r.bossGimmick], gd = ge && bossGimmickDefOf(r.bossGimmick);
  if(gd && gd.every && (round + 1) % gd.every === 0 && !played.has(ge)){
    const boss = m.players[r.bossSide === 'A' ? 1 : 2];
    const hurt = r.bossGimmick !== 'lodgeMend' || (E && E.allBoardCards && E.allBoardCards(boss).some(c=> c && !c.gap && c.hp > 0 && c.hp < c.maxHp));
    if(hurt) return ge; }
  if(round === 1) for(const [k, e] of AV1_CINE_ROUND1) if(r[k] && !played.has(e)) return e;
  if(!played.has('meteor') && E && E.allBoardCards && E.effectsOf && [1, 2].some(p=> m.players[p] && E.allBoardCards(m.players[p]).some(c=> c && !c.gap && c.hp > 0 && (c.wait|0) === 1 && !(c.stunned > 0 || c.frozen > 0 || c.asleep > 0) && (E.effectsOf(c) || {}).meteor))) return 'meteor';
  return null;
}
function forgeLevelled(id){ return getCardLevel(id) > cardBaseLevel(forgeBaseDef(id)); }
function forgeReady(id){ const L = getCardLevel(id); if(PROMOTION_PAGE_LIVE && promotionTargets(id).length && L >= Math.max(1, Number((getCardDefs()[id]||{}).promoteAt)||3) && myCurrencies.gold >= PROMOTE_COST.gold && myCurrencies.dust >= PROMOTE_COST.dust) return true; if(L < 10 && L >= playerLevelCap(id)) return false;   return L < 10 ? canAffordLevelUp(L, id) : (limitBreakState(id).ok || (nextPrestigeTier(id) ? canAffordPrestige(id) : false)); }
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
function nav5MenuHTML(o){
  const nf = o.locked ? null : homeNextFight(), id = nf && (MAP_ART_ALIAS[nf.map.id] || nf.map.id);
  const sub = o.locked ? homeLockHTML() : o.rejoin ? `<span class="n5-sub">${escapeHtml(_t('Continue'))} ▶️</span><span>${escapeHtml(o.rejoin)}</span>`
    : nf ? `<span class="n5-sub">${escapeHtml(nf.map.name || '')}</span><span>${escapeHtml(nf.node.icon || '⚔️')} ${escapeHtml(nf.node.name || '')}</span>` : '';
  const explore = `<button type="button" class="n5-box n5-explore" id="homeExploreBtn"${id && MAP_ART_IDS.has(id) ? ` style="background-image:url('${escapeAttr(artUrl('maps/' + id))}')"` : ''}><span class="n5-h">${escapeHtml(TX('ui.nav5-explore'))}</span>${sub}</button>`;
  const art = artUrl('maps/msf'), shut = !expeditionOpen(), dest = ['codex', 'camp', 'shop', 'arena', 'dungeons'].map(k=> NAV3_TABS.find(t=> t.k === k)).map(t=> `<button type="button" class="n5-go${nav3Locked(t) ? ' is-locked" aria-disabled="true' : ''}" data-n5="${t.k}">${areaSpriteHTML('tiles/' + {codex: 'daily'  , camp: 'nest', shop: 'market', arena: 'arena', dungeons: 'dungeon'}[t.k], t.ico)}<b>${escapeHtml(t.label())}</b></button>`).join('');
  return `<div class="n5-menu">
    ${explore}
    <button type="button" class="n5-box n5-ascend${shut ? ' is-locked" aria-disabled="true' : ''}" id="homeAscendBtn" style="background-image:url('${escapeAttr(art)}')"><span class="n5-h">${escapeHtml(TX('ui.ex-title'))}</span><span>${shut ? '🔒' : escapeHtml(expMenuLine())}</span></button>
    <nav class="n5-dest" aria-label="${escapeAttr(TX('ui.nav4-main-menu'))}">${dest}</nav>
    <div class="n5-foot">${homeChipsHTML()}<button type="button" class="hv2-chip" id="homeMoreBtn"><span aria-hidden="true">⋯</span><b>${escapeHtml(TX('ui.uiux1a-more'))}</b></button></div>
  </div>`;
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
function noteGuildOwner(isOwner){ try{ if(isOwner) localStorage.setItem(GUILD_OWNER_KEY, '1'); else localStorage.removeItem(GUILD_OWNER_KEY); }catch(e){} }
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
function markDeckDirty(){ if(!deckDirty){ deckDirty = true; } refreshDeckSaveBar(); }
function bwSheetClose(){ if(bwSheetCur) bwSheetCur(); }
function merchantsUnlocked(){ return FEATURE_SPOTS.filter(sp=> sp.merchant && featureUnlocked(sp.key)); }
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
function nav3Coins(){ const c = document.getElementById('nav3Coins'); if(!c) return;
  if(!(matchState && !matchState.over)){ document.body.classList.toggle('in-forge', currentTab === 'codex' && codexSubTab === 'forge');
    document.body.classList.toggle('res-leaves', nav4Of(currentTab) === 'shops' || currentTab === 'nest' || currentTab === 'guild'   || (currentTab === 'codex' && codexSubTab === 'forge'));
    document.body.classList.toggle('res-energy', currentEnergy() < mapEnergyBase(mainConquestMaps().findIndex(x=> x.id === conquestSelectedMap))[1]   || (currentTab === 'play' && ['raid', 'dungeons'].includes(playSubTab)) || !!document.querySelector('.vl-greet')   || [...document.querySelectorAll('button[data-energy-cost]')].some(b=> +b.dataset.energyCost > 0 && !b.closest('[hidden]') && (b.checkVisibility ? b.checkVisibility() : b.getClientRects().length))  ); }
  const h = `${mapleLeafIconHTML()} ${(myCurrencies && myCurrencies.gold) || 0}`; htmlOnce(c, h); } function handVarSet(k, v){ if(handVars[k] === v) return false; handVars[k] = v; document.querySelectorAll('.bottom-play-row').forEach(r=> r.style.setProperty(k, v)); return true; }
function saveNestState(n){ try{ localStorage.setItem(NEST_KEY, JSON.stringify(n)); }catch(e){} }
function packPoolOf(d){ const src = cardSourceOf(d); if(src.kind==='pack' && !isBasicPackSource(src)) return parseInt(src.tier, 10) || 1; return basicPackTierOf(d); }
function stashedPacks(){ return Object.values(loadFactionPacks()).some(k=> k > 0) || Object.values(loadFreePacks()).some(k=> (k|0) > 0); }
function factionPoolCardIds(){
  const defs = getCardDefs();
  return Object.keys(defs).filter(id=>{ const d = defs[id]; return !!d && !d.token && !d.test && !isUnattainable(d) && !isEquipmentDef(d) && !isEasterEgg(d) && isFactionPoolDef(d); });
}
function grantOne(id, why){ const before = copiesOwned(id); unlockCardForPlayer(id, why); return copiesOwned(id) > before || (loadPitchHeld()||[]).some(h=> h.id === id); }
function itemRewardTokens(node){ return ((node && node.rewardTokens) || []).filter(t=> REWARD_TOKENS[t] && REWARD_TOKENS[t].item); }
function grantItemRewardTokens(node){ const out = []; itemRewardTokens(node).forEach(t=>{ try{ REWARD_TOKENS[t].run(); out.push(t); }catch(e){} }); return out; }
function collLoad(){ let raw = null; try{ raw = localStorage.getItem(COLL_KEY); }catch(e){}
  if(raw !== collRaw || !collState){ collRaw = raw; let s = {}; try{ s = JSON.parse(raw) || {}; }catch(e){} collState = {on: s.on || [], off: s.off || [], used: s.used | 0, top: s.top | 0}; }
  return collState; }
function res4LevelPackId(k){ return k === 'packT' ? res4PackTierId() : RES3_LEVEL_PACK[k]; }
function res4PackTierId(){ let reach = 0; try{ reach = playerMapReach(); }catch(e){} return mapEndPackId(Math.max(0, Math.min(reach, 999))); }
function res4TrailFresh(month, old){ return {v:1, month, pts:0, claimed:[], chests:0, day:'', dayTiers:[], winDay:'', week:'', weekTiers:[], ch:[], chPaid:[], decks:[], log:[], seen:0, titles:(old && old.titles) || []}; }
function res4TrailChestsReached(pts){ const over = (pts || 0) - TRAIL_TIERS * TRAIL_TIER_COST; return over > 0 ? Math.min(TRAIL_CHEST_MAX, Math.floor(over / TRAIL_CHEST_EVERY)) : 0; }
function res4TrailPayLeftovers(old, st){
  try{ const reached = res4TrailTier(old.pts), got = new Set(old.claimed || []); let n = 0;
    for(let t = 1; t <= reached; t++) if(!got.has(t)){ res4TrailGrantTier(t, st, old.month); n++; }
    for(let c = old.chests || 0; c < res4TrailChestsReached(old.pts); c++){ res4TrailGrantPack('bonus'); n++; }
    if(n) setTimeout(()=>{ try{ showToast('🚐 ' + TX('ui.res4-tr-leftovers', {n, month: res4MonthName(old.month)}), 'ok'); }catch(e){} }, 1600);
  }catch(e){}
}
function res4TrailEarn(st, n, why, vars){
  if(!(n > 0)) return; const before = res4TrailTier(st.pts);
  st.pts += n; st.log = [{n, why, vars: vars || null, t: Date.now()}].concat(st.log || []).slice(0, 8); res4TrailSave(st);
  const after = res4TrailTier(st.pts);
  if(after > before) setTimeout(()=>{ try{ showToast('🚐 ' + TX('ui.res4-tr-reached', {n: after}), 'ok'); }catch(e){} }, 900);
  try{ res4TrailRefreshBadges(); }catch(e){}
}
function showInviteBanner(){
  const inv = Social.incomingInvites[0];
  if(!inv || (matchState && !matchState.over)){ hideInviteBanner(); return; }
  let el = document.getElementById('inviteBanner');
  if(!el){ el = document.createElement('div'); el.id = 'inviteBanner'; el.className = 'invite-banner'; el.setAttribute('role','alert'); document.body.appendChild(el); try{ fxHook('banner', el); }catch(e){} }
  const from = (Registry.users._cache.get(inv.from_id)||{}).display_name || 'A friend';
  const mode = Registry.battleMode((inv.settings||{}).battleMode) || Registry.battleMode(Registry.defaultBattleMode());
  el.innerHTML = `<span class="ib-text">⚔️ <b>${escapeHtml(from)}</b> invites you to a friendly match · ${mode?mode.icon+' '+escapeHtml(mode.label):''}${(inv.settings||{}).format==='standard'?' · 🃏 Standard':''}</span>
    <span class="ib-actions"><button type="button" class="btn small primary" id="ibAccept">Accept</button><button type="button" class="btn small" id="ibDecline">Decline</button></span>`;
  el.hidden = false;
  document.getElementById('ibDecline').onclick = async ()=>{
    let err = null;
    try{ ({ error: err } = await sbClient.rpc('respond_match_invite', {p_id: inv.id, p_accept: false, p_deck: {}, p_character: null, p_leader: null})); }catch(e){ err = e; }
    if(err){ showToast(TX('toast.couldn-t-decline-the-invite', {err: netErrText(err)}), 'error'); if(!err.code) return; }
    Social.incomingInvites.shift(); showInviteBanner(); refreshFriendsBadge(); };
  document.getElementById('ibAccept').onclick = async ()=>{
    const invStd = (inv.settings||{}).format==='standard', accDeck = invStd ? loadStandardDeck() : myDeckCounts;
    if(deckTotal(accDeck)!==DECK_SIZE){ showToast(TX('toast.your-deck-needs-exactly-cards-to', {v1: invStd?'Standard ':'', DECK_SIZE}), 'error'); if(invStd) openStandardDeckBuilder(); return; }
    if(!deckRankOkOrWarn(accDeck, deckLeaderIds()) || !liveCopyOkOrWarn(accDeck)){ if(invStd) openStandardDeckBuilder(); return; }
    const b = document.getElementById('ibAccept'); b.disabled = true;
    try{
      const { data: row, error } = await sbClient.rpc('respond_match_invite', {p_id: inv.id, p_accept: true, p_deck: publicDeck(accDeck), p_character: myCharacterId, p_leader: matchLeaderId() || null});
      if(error) throw error;
      Social.incomingInvites = []; hideInviteBanner(); refreshFriendsBadge();
      switchTab('play'); await enterLiveMatch(row);
    }catch(err){ b.disabled = false; showToast(socialErrText(err), 'error'); Social.incomingInvites.shift(); showInviteBanner(); }
  };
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
function mapBlotsOut(map){ try{ return !!map && (isCaveMap(map) || subMapIsDark(map)); }catch(e){ return false; } }
function mountCaveDark(canvas, map){
  if(!canvas || !map || !mapBlotsOut(map)){ caveScreenOff(); return null; }
  const lit = caveMapCleared(map); if(caveLamp.r === 150 || caveLamp.r === 195) caveLamp.r = lit ? 195 : 150;
  canvas.querySelectorAll(':scope > .cave-dark').forEach(e=> e.remove());
  const el = document.createElement('div'); el.className = 'cave-dark'; el.setAttribute('aria-hidden', 'true'); canvas.appendChild(el);
  try{ mountCaveFires(canvas, map); }catch(e){}
  let scr = document.getElementById('caveScreenDark');
  const host = document.getElementById('conquestLayout') || document.body;
  if(!scr){ scr = document.createElement('div'); scr.id = 'caveScreenDark'; scr.className = 'cave-screen-dark'; scr.setAttribute('aria-hidden', 'true'); }
  el.style.opacity = scr.style.opacity = lit ? '0.78' : '';
  el.classList.toggle('is-cleared', lit); scr.classList.toggle('is-cleared', lit);
  if(scr.parentNode !== host || host.firstChild !== scr) host.insertBefore(scr, host.firstChild);
  document.body.classList.add('cave-screen');
  const apply = ()=>{ el.style.setProperty('--lx', (caveLamp.x*100) + '%'); el.style.setProperty('--ly', (caveLamp.y*100) + '%'); el.style.setProperty('--lr', caveLamp.r + 'px');
    const r = canvas.getBoundingClientRect(), o = document.getElementById('caveScreenDark');
    const pools = CAVE_MASK_OK ? caveLightPools(canvas, reducedMotion() ? 0 : performance.now()) : null;
    if(pools) setCaveMask(el, caveMaskImage(caveLamp, pools, (x, y)=> `${x.toFixed(2)}% ${y.toFixed(2)}%`));
    if(o){ if(!syncCaveScreen()) return; o.style.setProperty('--lx', (r.left + caveLamp.x*r.width) + 'px'); o.style.setProperty('--ly', (r.top + caveLamp.y*r.height) + 'px'); o.style.setProperty('--lr', caveLamp.r + 'px');
      if(pools){ const base = caveMaskImage(caveLamp, pools, (x, y)=> `${(r.left + x/100*r.width).toFixed(1)}px ${(r.top + y/100*r.height).toFixed(1)}px`), scrollBox = canvas.closest('.conquest-main'), hole = caveScreenHole(r, scrollBox && scrollBox.getBoundingClientRect());
        setCaveMask(o, hole ? base + ', ' + hole.img.join(', ') : base, hole ? Array(pools.length + 1).fill('intersect').concat(hole.comp).join(', ') : null); } } };
  apply();
  if(window.__bwCaveScroll) document.removeEventListener('scroll', window.__bwCaveScroll, true);
  let scrollRaf = 0;
  window.__bwCaveScroll = ()=>{ if(!el.isConnected){ document.removeEventListener('scroll', window.__bwCaveScroll, true); return; } if(!scrollRaf) scrollRaf = requestAnimationFrame(()=>{ scrollRaf = 0; apply(); }); };
  document.addEventListener('scroll', window.__bwCaveScroll, {capture:true, passive:true});
  clearInterval(window.__bwCaveTick); window.__bwCaveTick = setInterval(()=>{ if(!el.isConnected){ clearInterval(window.__bwCaveTick); return; } if(!document.hidden) apply(); }, 120);
  const move = e=>{ const r = canvas.getBoundingClientRect(); if(!r.width) return; caveLamp.x = Math.max(0, Math.min(1, (e.clientX - r.left)/r.width)); caveLamp.y = Math.max(0, Math.min(1, (e.clientY - r.top)/r.height)); apply(); };
  canvas.addEventListener('pointermove', move, {passive:true}); canvas.addEventListener('pointerdown', move, {passive:true});
  if(window.__bwCaveDocMove) document.removeEventListener('pointermove', window.__bwCaveDocMove);
  window.__bwCaveDocMove = e=>{ if(!canvas.isConnected){ document.removeEventListener('pointermove', window.__bwCaveDocMove); return; } if(canvas.contains(e.target)) return; move(e); };
  document.addEventListener('pointermove', window.__bwCaveDocMove, {passive:true});
  el._apply = apply;
  return el;
}
function battleWeatherKind(m){
  if(typeof loadAtmosphere==='function' && loadAtmosphere()==='rain') return 11;
  const override = loadBattlefieldBgOverride();
  const mapId = (override && override!=='auto' && override!=='calm') ? override : (m && m.conquestNode && m.conquestNode.mapId) || 'm1';
  const k = ShaderM.MAP_KIND[mapId];
  if(matchIsRainy(m)) return 11;
  return k == null ? 0 : k;
}
function worldRaining(at){ const h = Math.floor((at || Date.now())/3600000); let x = Math.imul(h ^ 0x9e3779b9, 0x85ebca6b) >>> 0; x = (x ^ (x >>> 13)) >>> 0; x = Math.imul(x, 0xc2b2ae35) >>> 0; x = (x ^ (x >>> 16)) >>> 0; return (x % 100) < 10; }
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
function rankLoad(){ let raw = null; try{ raw = localStorage.getItem(RANK_KEY); }catch(e){} return rankParse(raw); }
function renderExpeditionSubTab(){ return ensureGroup("expedition").then(()=> renderExpeditionSubTab.apply(this, arguments)); }
function vlGull(sky, L, late){
  const b = document.createElement('span'), i = document.createElement('i'), end = L[L.length - 1].s, T = {duration: end * 1000, delay: late * 1000, fill: 'both'}, px = n=> `calc(var(--k) * ${Math.round(n * 10) / 10})`, p = vlKit().pieces.gull, W = [];
  b.className = 'vl-gull'; i.className = 'vl-p'; i.style.cssText = `left:${px(-12)};top:${px(-VL_GULL.foot - 1)};width:${px(24)};height:${px(24)}`; b.append(i);
  const wing = (s, f, d)=>{ if(s < end) W.push({offset: s / end, easing: 'step-end', backgroundPosition: `${px(-p[4] - f * 24)} ${px(-p[5])}`, scale: `${-d} 1`}); };
  L.slice(1).forEach((q, k)=>{ let s = L[k].s, n = 0; const step = (f, t)=>{ if(s < q.s - .01) wing(s, f, q.dir); s += t; };
    while(s < q.s - .01){ if(q.as === 'stand') step(n % 2 ? 6 : 5, n++ % 2 ? .9 : 1.7); else if(q.as === 'glide') step(2, 9); else if(q.as === 'brake') step(n++ % 2 ? 1 : 4, .1); else { VL_GULL.beat.forEach(f=> step(f, .085)); if(q.as === 'fly' && ++n % 4 === 0) step(2, 1.3); } } });
  W.push({...W[W.length - 1], offset: 1}); sky.append(b);
  const way = b.animate(L.map((q, k)=> ({offset: q.s / end, translate: `${px(q.x)} ${px(q.y)}`, easing: (L[k + 1] || {}).as === 'fly' ? 'linear' : 'ease-in-out'})), T), beat = i.animate(W, T); b.vl = {L, way, beat, late};
  way.onfinish = ()=>{ b.remove(); if(!sky.childElementCount) vlGulls(sky, 3 + Math.random() * 7); };
}