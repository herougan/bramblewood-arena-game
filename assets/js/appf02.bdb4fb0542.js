
function migrateNodeIdString(s){
  if(typeof s !== 'string' || s.indexOf(':') < 0) return s;
  return s.replace(/(^|[^A-Za-z0-9_-])(m[a-z0-9]+):([A-Za-z0-9-]+)(?![A-Za-z0-9-])/g, (all, pre, mid, key)=>{ const k = migrateNodeKey(mid, key); return k === key ? all : `${pre}${mid}:${k}`; });
}
function isCrabDef(d){ return !!d && ((d.species||[]).some(s=> /^(Crustacean|Crab)$/i.test(s)) || /crab/i.test(d.name||'')); }
function eng19BloomFillText(bc){ bc = bc || {}; const w = (Array.isArray(bc.when) ? bc.when : [bc.when]).filter(Boolean).map(x=> String(x).toLowerCase().replace(/\s+/g, ''));
  if(!w.length) return ''; const parts = w.map(k=> ENG19_BLOOM_KEYS.includes(k) ? TX('ui.eng19-bc-' + k) : (BLOOM_COPY_COND_NAMES[k] || k));
  const L = Math.max(0, Math.round(Number(bc.lumber) || 0)); if(L) parts.push(TX('ui.eng19-bloom-lumber', {n: L}));
  return TX(bc.mode === 'or' && !L ? 'ui.eng19-bloom-any' : 'ui.eng19-bloom-all', {list: parts.join('; ')}); }
function transformWhenText(tf){ const w = transformCondsOf(tf).map(k=> transformCondName(k, tf)); return w.join(tf && tf.mode === 'or' ? ' or ' : ' & ') || '?'; }
function grantText(g){ g = g || {}; const st = (g.attack || g.health) ? [`+${Number(g.attack)||0}/+${Number(g.health)||0}`] : [];
  return st.concat(Object.entries(g).filter(([k])=> k !== 'attack' && k !== 'health').map(([k, v])=>{ const pd = PASSIVE_DEFS.find(p=> p.key===k); return `${SKILL_ICON[k] ? SKILL_ICON[k] + ' ' : ''}${pd ? pd.label : k}${valSuffix(v)}`; })).join(', '); }
function giHunterText(v, e){ const h = giHunterParts(v, e); return GI_HUNTER_TX[h.vs](h.n); }
function e22Head(k, v, e){
  if(k === 'fortification'){ const z = e22BuildSize(v); return TX('ui.e22-build-head', {a: z.atk, h: z.hp}); }
  if(k === 'fortify') return TX('ui.e22-fortify-head', {x: e22FortifyText(v)});
  if(k === 'unfortify') return TX('ui.eng27-unfortify-head', {x: eng27UnfortifyText(v)});
  if(k === 'grantSkill') return TX('ui.eng27-grant-head', {x: grantText((v && v.skills) || {}) || TX('ui.cx-nothing'), n: eng27GrantN(v)});
  if(k === 'encore') return TX('ui.eng27-encore-head', {x: eng27EncoreWhen(v)});
  if(k === 'brambleArmor') return TX('ui.eng24-barmor-head', {n: eng24BarmorN(v)});
  if(k === 'meld') return TX('ui.eng24-meld-head', {x: grantText(v && typeof v === 'object' ? v : {}) || TX('ui.cx-nothing')});
  if(k === 'delivery') return TX('ui.e22-delivery-head', {res: e22ResName(e22ResOf(e)), n: numOr(Array.isArray(v) ? v[1] : v, 1)});
  if(k === 'deliveryEvery') return TX('ui.e22-delivery-every-head', {res: e22ResName(e22ResOf(e)), n: numOr(v, 1)});
  if(k === 'tribeDelivery') return TX('ui.eng25-tribe-delivery-head', {tribe: eng25TribeOf(v), res: e22ResName(e22ResOf({deliveryRes: e && e.tribeDeliveryRes}))});
  return null; }
function sk1MigrateSiege(c){
  const e = c && c.effects; if(!e || e.demolisher == null) return c;
  const ne = Object.assign({}, e), d = numOr(e.demolisher, 2), s = e.siege ? numOr(e.siege, 2) : 0; delete ne.demolisher; if(d > 0 || s > 0) ne.siege = Math.max(d, s);
  return Object.assign({}, c, {effects: ne});
}
function rarityIntroMap(r){ const k = ROAD_RARITY_STEPS[roadRarityStep(r)]; return ROAD_MAIN_FROM[k] != null ? ROAD_MAIN_FROM[k] : RARITY_INTRO[k] != null ? RARITY_INTRO[k] : 0; }
function rarityRevealedForPlayer(r, reach){
  const k = ROAD_RARITY_STEPS[roadRarityStep(r)], at = RARITY_INTRO[k] || 0;
  if(reach == null){ try{ reach = trackMapReached(); }catch(e){ reach = 0; } }
  const side = Object.keys(SIDE_RARITY_INTRO).find(id=> SIDE_RARITY_INTRO[id] === k);
  if(roadNever(r)) return false;
  if(side){ if(reach >= (ROAD_MAIN_FROM[k] || ROAD_EPIC_HEROIC_FROM)) return true; try{ return typeof conquestMapCleared === 'function' && conquestMapCleared(side); }catch(e){ return false; } }
  return reach >= at;
}
function isStructure(d){ return archetypesOf(d).includes('Structure') || d.type==='Structure'; }
function cardBackingKind(d){
  if(typeof d === 'string'){ try{ d = getCardDefs()[d] || null; }catch(e){ d = null; } }
  if(!d) return 'unit';
  if(d.isCastle || (d.archetypes||[]).includes('Castle')) return 'castle';
  if(d.field) return 'field';
  try{ if(isStructure(d)) return 'structure'; }catch(e){}
  return 'unit';
}
function cardBackClass(d, who){ let p3 = ''; try{ p3 = p3BackCls(who === 'rival' ? p3Rival() : who === 1 || who === 2 ? p3LookOf(who) : COS.myLook()); }catch(e){} return 'bw-back bk-' + (CARD_BACKINGS[d] ? d : cardBackingKind(d)) + p3; }
function sknew1Who(k, e, v){ const buff = SKNEW1_TOK[k].buff, list = buff ? SKNEW1_WHO_BUFF : SKNEW1_WHO_FOE, w = e && e[k] ? e[k + 'Who'] : (Array.isArray(v) ? v[0] : null);
  return list.includes(w) ? w : list[0]; }
function pounceMode(v){ v = Array.isArray(v) ? (v[0] === 'n' ? v[1] : v[0]) : v; return v === 'attack' || v === 'health' ? v : null; }
function stunRounds(v){ const n = v === true ? 1 : Number(v) || 0; return n > 5 ? 1 : Math.max(1, Math.round(n)); }
function skillRevealState(){ try{ const s = JSON.parse(localStorage.getItem(SKILL_REVEAL_KEY) || '{}') || {}; return {maxMap: Number.isFinite(Number(s.maxMap)) && s.maxMap != null ? Number(s.maxMap) : -1, keys: Array.isArray(s.keys) ? s.keys.slice() : [], fresh: Array.isArray(s.fresh) ? s.fresh.slice() : []}; }catch(e){ return {maxMap:-1, keys:[], fresh:[]}; } }
function cardRevealAfter(d){ if(!d) return null; if(d.revealAfter) return d.revealAfter;
  try{ const b = typeof CARD_DEFS_BASELINE !== 'undefined' && CARD_DEFS_BASELINE[d.derivedFrom || d.id]; return (b && b.revealAfter) || null; }catch(e){ return null; } }
function skillOrderRank(k){ k = String(k == null ? '' : k); const b = k.replace(/(Grant|Hp)$/, ''), r = SKILL_ORDER_RANK[k] != null ? SKILL_ORDER_RANK[k] : SKILL_ORDER_RANK[b]; return r != null ? r : 2; }
function nextMatchRng(){
  currentMatchSeed = forcedNextSeed!=null ? forcedNextSeed : (Math.floor(Math.random()*0xFFFFFFFF)>>>0);
  forcedNextSeed = null;
  return seededRng(currentMatchSeed);
}
function baselineCardHash(){ if(_baselineHash === null) _baselineHash = IntegrityM ? IntegrityM.cardDataHash(CARD_DEFS_BASELINE) : ''; return _baselineHash; }
function cheat2WalletOf(w){ const o = {}; Object.keys(CHEAT2_GAIN_CAP).forEach(k=>{ o[k] = Number((w || {})[k]) || 0; }); return o; }
function cardDataIntact(){ return !BUILD_CARD_HASH || BUILD_CARD_HASH.startsWith('__') || !baselineCardHash() || baselineCardHash() === BUILD_CARD_HASH; }
function _cardDefsSignature(){
  let lv = 0; for(const k in myCardLevels) lv += (myCardLevels[k]||0) * (k.length + 7);
  let pr = 0; for(const k in myCardPrestige) pr += (myCardPrestige[k]||0) * (k.length + 3);
  return [Object.keys(liveCards).length, Object.keys(liveDeletes).length, myUnlockedCardIds ? myUnlockedCardIds.size : 0, lv, pr,
    (typeof testKitDefsOverlay!=='undefined' && testKitDefsOverlay) ? Object.keys(testKitDefsOverlay).length : -1,
    (typeof myHero!=='undefined' && myHero) ? JSON.stringify(myHero) : 'nohero'].join('|');
}
function mysteryEggPick(rng){ rng = rng || Math.random; const defs = getCardDefs(), ids = EASTER_EGG_IDS.filter(id=> defs[id]); return ids.length ? ids[Math.floor(rng() * ids.length)] : null; }
function isEasterEgg(d){ return !!(d && (d.easterEgg || EASTER_EGG_IDS.includes(d.derivedFrom || d.id) || (d.source && d.source.kind === 'easteregg'))); }
function packListSkipped(m){ return !m || m.id === 'mtut' || !!m.endless || !!m.tower || !!m.reserved; }
function rw3MapOf(id){ return rw3Keys().find(k=> rw3List(k).includes(id)) || ''; }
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
function tutSideNodeGated(map, node){
  try{ if(!map || map.id !== 'mtut' || !node || TUT_SIDE_GATE[node.key] == null || (typeof conquestLayoutEdit !== 'undefined' && conquestLayoutEdit)) return false;
    return (mapsPassed() + 1) < TUT_SIDE_GATE[node.key];
  }catch(e){ return false; }
}
function nowIso(){ return new Date().toISOString(); }
function cloudCardData(r){ const d = cloudCardData0(r); if(d && d.source && d.source.kind === 'map' && typeof d.source.node === 'string'){ const k = migrateNodeKey(d.source.id, d.source.node); if(k !== d.source.node) return Object.assign({}, d, {source: Object.assign({}, d.source, {node: k})}); } return d; }
function cloudCardData0(r){ return keepNewBaselineFields(r && r.id, dropCataphractOnReady(r && r.id, cloudCardData00(r))); }
function keepNewBaselineFields(id, d){
  const base = id && CARD_DEFS_BASELINE[id]; if(!d || !base) return d;
  const add = BASELINE_ONLY_FIELDS.filter(k=> base[k] != null && d[k] == null); if(!add.length) return d;
  const out = Object.assign({}, d); add.forEach(k=> out[k] = base[k]); return out;
}
function cloudCardData00(r){
  const d0 = r && r.data; if(!d0 || !d0.__patch) return migrateWorthyToBounty(dropStaleArtPath(r && r.id, d0));
  const d = d0;
  const base = CARD_DEFS_BASELINE[r.id]; if(!base) return null;
  const out = Object.assign({}, base);
  Object.keys(d).forEach(k=>{ if(k !== '__patch' && k !== '__ledger') out[k] = d[k]; });
  return migrateWorthyToBounty(out);
}
async function pollCloudOverrides(){
  if(!sbClient || document.hidden || (ovrListed && !cloudOverridesSince)) return;
  if(Date.now() - net1OvrPolledAt < SAVEFAST1_OVR_GAP_MS) return;
  if(!ovrListed){ net1OvrPolledAt = Date.now(); return loadCloudCardOverrides(); }
  if(!cloudCardAdmin && Date.now() - net1OvrPolledAt < NET1_OVR_POLL_PLAYER_MS - 30e3) return;
  net1OvrPolledAt = Date.now();
  try{
    let { data, error } = await sbClient.from('card_overrides').select(NET1_OVR_COLS).gt('updated_at', cloudOverridesSince);
    if(error || !Array.isArray(data) || !data.length) return;
    data = await net1OvrSnaps(data);
    net1OvrCacheWrite(data, 0, true);
    let cards = false, cfg = false;
    data.forEach(r=>{
      if(r.updated_at > cloudOverridesSince) cloudOverridesSince = r.updated_at;
      const kind = applyOverrideRow(r); if(kind === 'cfg') cfg = true; else if(kind) cards = true;
    });
    if(cards) onCardsChanged();
    if(cfg && currentTab==='play' && !matchState && playSubTab==='conquest' && !conquestLayoutEdit && !conquestLinkEdit){
      const body = document.getElementById('playSubBody'); if(body) renderConquestSubTab(body);
    }
  }catch(e){}
}
function applyCloudCfgRow(r){
  const mn = /^__cfg:map-nodes:(.+)$/.exec(r.id);
  if(mn){ applyCloudNodeEdits(mn[1], r); return; }
  const mpm = /^__cfg:map-pools:(.+)$/.exec(r.id);
  if(mpm){ applyCloudMapPools(mpm[1], r); return; }
  if(r.id === '__cfg:map-focus'){ mapFocusCfg = (r.deleted || !r.data) ? null : (r.data.focus || null); return; }
  const cw = /^__cfg:card-wants:(.+)$/.exec(r.id);
  if(cw){ try{ ar1ApplyRow(cw[1], r); }catch(e){} return; }
  const mpk = /^__cfg:map-picks:(.+)$/.exec(r.id);
  if(mpk){ try{ applyCloudMapPicks(mpk[1], r); }catch(e){} return; }
  const mr = /^__cfg:raid:(.+)$/.exec(r.id);
  if(mr){ applyCloudRaidDef(mr[1], r); return; }
  if(r.id==='__cfg:tutorial'){ applyCloudTutorialCfg(r); return; }
  if(r.id==='__cfg:dialogues'){ dialogueEdits = (r.deleted || !r.data) ? {} : (r.data.edits || {}); saveDialogueEdits(); return; }
  if(r.id==='__cfg:shop-packs'){ applyCloudShopPacks(r); return; }
  if(r.id==='__cfg:reward3'){ applyCloudReward3(r); return; }
  if(r.id==='__cfg:pack-set'){ applyCloudPackSet(r); return; }
  if(r.id==='__cfg:forge-tiers'){ applyCloudForgeTiers(r); return; }
  const m = /^__cfg:map-layout:(.+)$/.exec(r.id);
  if(!m) return;
  if(r.deleted || !r.data || !r.data.positions) delete mapLayoutOverrides[m[1]];
  else mapLayoutOverrides[m[1]] = migrateLayoutPositions(m[1], r.data.positions);
  persistMapLayouts();
  try{ if(document.getElementById('conquestCanvas') && !conquestLayoutEdit) renderPlay(); }catch(e){}
}
function musicLevel(key, def){ try{ const v = localStorage.getItem(key); if(v === 'off') return 0; if(v === 'on' || v == null) return def; const n = Number(v); return isFinite(n) ? Math.max(0, Math.min(1, n)) : def; }catch(e){ return def; } }
function bwAudioWake(e){ if(e && e.isTrusted && /^(pointerup|touchend|click|keydown)$/.test(e.type)) bwTouched = true;
  try{ if(document.hidden || SoundKit.getMasterVolume() <= 0) return; const c = SoundKit.audioContext();
  if(c && c.state !== 'running' && c.state !== 'closed') c.resume().then(()=> bwLoopWake(false), ()=>{}); }catch(e){}
  try{ if(bwTouched && e && SoundKit.getMasterVolume() > 0) bwTakes(); }catch(x){} }
function eng27FortOf(side){ const m = matchState; if(!m || (side !== 'A' && side !== 'B')) return null; if(m.eng27Fort && m.eng27Fort[side] !== undefined) return m.eng27Fort[side]; const pl = m.players && m.players[side === 'A' ? 1 : 2]; return (pl && pl.eng27Fort) || null; }
function uiStickyNoText(o){ const out = Object.assign({}, o || {}); UI_STICKY_TEXT_KEYS.forEach(k=> delete out[k]); return out; }
function uiSticky(page){ const o = uiStickyAll()[page]; return o && typeof o === 'object' ? uiStickyNoText(o) : {}; }
function resetTextFilterState(){
  const z = f=>{ try{ f(); }catch(e){} };
  z(()=>{ codexFilter.q = ''; }); z(()=>{ skillCodexQuery = ''; }); z(()=>{ forgeSearch = ''; }); z(()=>{ Market.q = ''; });
  z(()=>{ sandboxSearch = ''; }); z(()=>{ adminCardSearch = ''; }); z(()=>{ simFilter.A = ''; simFilter.B = ''; });
  z(()=>{ if(testKit){ testKit.search = ''; testKit.skillSearch = ''; } }); z(()=>{ if(fxLib) fxLib.search = ''; });
  z(()=>{ Social.searchTerm = ''; Social.searchResults = null; });
}
function fxStyle(){
  if(fxStyleCache) return fxStyleCache;
  let v = null; try{ v = localStorage.getItem(FX_STYLE_KEY); }catch(e){}
  return (fxStyleCache = FX_STYLES.includes(v) ? v : 'classic');
}
function applyFxStyle(){
  const st = fxStyle();
  try{ document.documentElement.dataset.fxStyle = st; }catch(e){}
  try{
    let tag = document.getElementById('fxStylePixelCss');
    if(st === 'pixel' && !tag){ tag = document.createElement('style'); tag.id = 'fxStylePixelCss'; tag.textContent = FX_PIXEL_CSS; document.head.appendChild(tag); }
    else if(st !== 'pixel' && tag) tag.remove();
  }catch(e){}
}
function cfDefaults(){ return {archetype:'', animal:'', phylum:'', rarity:'', mechLine:'', skills:[], sort:'cost', dir:'asc'}; }
function cx5Where(d, shelf){
  const sec = vs1Section(d, shelf === 'pack' ? 'pack' : 'map', loadConquestProgress(), playerMapReach()); if(!sec || !sec.where) return '';
  return !shelf && sec.no != null ? TX('ui.cx5-at', {n: sec.no, where: sec.where}) : sec.where;
}
function bwArtRetryAll(){
  if(document.hidden || navigator.onLine === false) return;
  bwArtRetry.forEach(img=>{ bwArtRetry.delete(img); const u = img.getAttribute('src'); if(!img.isConnected || !u) return;
    img.onload = ()=>{ img.onload = null; img.style.visibility = ''; const f = img.nextElementSibling; if(f) f.style.display = 'none'; };
    img.style.display = ''; img.style.visibility = 'hidden'; img.src = u; });
}
function rarityTierClass(key){
  const idx = RARITY_TIER_BANDS.indexOf(key||'common');
  const i = idx<0 ? 1 : idx;
  if(i<=1) return 'rarity-tier-low';
  if(i===2) return 'rarity-tier-uncommon';
  if(i<=6) return 'rarity-tier-mid';
  if(i<=10) return 'rarity-tier-high';
  return RARITY_FX_RIM.test(key) ? 'rarity-tier-top fxd-r-' + key : 'rarity-tier-top';
}
function pipsHTML(glyph, n, kind){
  n = Math.max(0, n|0);
  if(n > 4) return `<span class="pips pips-${kind} is-num${kind === 'wait' ? '' : ' is-res-num'}" data-n="${n}" aria-label="${n}"><i>${glyph}</i><b>${n}</b></span>`;
  return `<span class="pips pips-${kind}${n>=3 ? ' can-num' : ''}" data-n="${n}" aria-label="${n}">${Array.from({length:n}, ()=> `<i>${glyph}</i>`).join('')}</span>`;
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
function syncSlotInk(bf){
  if(!bf || typeof getComputedStyle === 'undefined') return;
  const cs = getComputedStyle(bf), url = ((cs.backgroundImage || '').match(/url\(["']?([^"')]+)["']?\)/) || [])[1] || '';
  const key = (url ? url.slice(0, 64) + url.length : '') + '|' + cs.backgroundColor;
  const apply = lum=>{ if(!bf.isConnected) return; bf.dataset.slotTone = lum < .22 ? 'dark' : 'light'; };
  if(SLOT_TONE_CACHE.has(key)){ apply(SLOT_TONE_CACHE.get(key)); return; }
  const base = cssLum(cs.backgroundColor) ?? cssLum(getComputedStyle(document.body).backgroundColor) ?? .5;
  apply(base); if(!url){ SLOT_TONE_CACHE.set(key, base); return; }
  const shade = (cs.backgroundImage.split(/url\(/)[0].match(/[a-z-]*gradient\((?:[^()]|\([^()]*\))*\)/g) || []).reduce((k, gr)=>{
    const al = [...gr.matchAll(/rgba\(0, 0, 0, ([\d.]+)\)/g)].map(x=> +x[1]); return al.length ? k * (1 - al.reduce((a, b)=> a + b, 0) / al.length) : k; }, 1);
  const img = new Image(); img.decoding = 'async';
  img.onload = ()=>{ let lum = base; try{ const c = document.createElement('canvas'); c.width = c.height = 24; const x = c.getContext('2d', {willReadFrequently:true});
      x.drawImage(img, 0, 0, 24, 24); const d = x.getImageData(0, 0, 24, 24).data; let t = 0, n = 0;
      for(let i = 0; i < d.length; i += 4){ if(d[i + 3] < 16) continue; t += cssLum(`rgb(${d[i]},${d[i + 1]},${d[i + 2]})`); n++; }
      if(n) lum = (t / n) * shade; }catch(e){}
    SLOT_TONE_CACHE.set(key, lum); apply(lum); };
  img.onerror = ()=> SLOT_TONE_CACHE.set(key, base);
  img.src = url;
}
function equipTimeBadgeHTML(d){ if(!d || d.cardType !== 'equipment') return '';
  const n = equipTimeOf(d), tip = TX('ui.c3-equip-time', {n}) + (d.equip && d.equip.tamperProof ? ' · ' + TX('ui.c3-tamper') : ''), spin = (()=>{ try{ return reducedMotion(); }catch(e){ return true; } })() ? '' : 'animation:c3EqSpin 6s linear infinite;';
  return `<span class="c3-eq-time" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}" role="img" style="position:absolute; z-index:5; top:3px; right:3px; display:flex; align-items:center; gap:1px; padding:1px 4px; border-radius:9px; background:#1d1a14d9; color:#ffe7a8; font:700 clamp(8px, 9cqw, 12px)/1.2 system-ui, sans-serif; box-shadow:0 0 0 1px #c9a24a;"><span style="display:inline-block; ${spin}">⚔️</span>${n}${d.equip && d.equip.tamperProof ? '🔒' : ''}</span>`; }
function hpStatHTML(n, hp, max, own){ const c = hp < max ? 'amend-down' : amendCls(max, own); return cfNum(n, c); }
function zeitLitNow(k, bopts){
  if(bopts && bopts.live && typeof ENG25_STATE_CHIPS !== 'undefined' && ENG25_STATE_CHIPS.has(k)){   const lv = bopts.live, on = String((lv.en5On != null ? lv.en5On : lv._en5On) || '').split(',').concat(String((lv.ctxOn != null ? lv.ctxOn : lv._ctxOn) || '').split(',')); return on.includes(k); }
  if((k !== 'diurnal' && k !== 'nocturnal') || !(bopts && bopts.live)) return false;
  try{ const m = (typeof matchState !== 'undefined') ? matchState : null; if(!m || m.over || !m.engine || !m.engine.zeitPhase) return false;
    const ph = m.engine.zeitPhase(); return ph === 'twilight' || (k === 'diurnal' ? ph === 'day' : ph === 'night'); }catch(e){ return false; }
}
function eng21PounceSpent(bopts){ try{ const lv = bopts && bopts.live; if(!lv || lv.uid == null) return false; const lc = currentCardByUidSafe(lv.uid); return !!((lc && lc.pounceSpent) || lv.pounceSpent); }catch(e){ return false; } }
function ui11IconOnly(html){ try{ return String(html).replace(/<[^>]*>/g, '').replace(/[\s\uFE0F\u200D]|\p{Extended_Pictographic}/gu, '') === '' ? ' is-icon-only' : ''; }catch(e){ return ''; } }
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
function genUUID(){
  if(window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, ch=>{
    const r = Math.random()*16|0, v = ch==='x'?r:(r&0x3|0x8);
    return v.toString(16);
  });
}
function detailStill(){ try{ return reducedMotion() || !fxAtLeast('med'); }catch(e){ return false; } }
function isEquipmentDef(d){ return !!(d && d.cardType === 'equipment'); }
function nodeFirstClearCardIds(mapId, nodeKey){ const own = nodeRewardCardIds(mapId, nodeKey).concat(typeof rw3NodeIds === 'function' ? rw3NodeIds(mapId, nodeKey) : []); return own.concat(nodeFirstPackCardIds(mapId, nodeKey).filter(id=> !own.includes(id))); }
function openCardEditor(){ return ensureGroup("admin").then(()=> openCardEditor.apply(this, arguments)); }
function eng39KindSelectHTML(){ return ensureGroup("admin").then(()=> eng39KindSelectHTML.apply(this, arguments)); }
function eng39BrambleBoxHTML(){ return ensureGroup("admin").then(()=> eng39BrambleBoxHTML.apply(this, arguments)); }
function triggerPreviewText(t){
  const FILL = '<<>>';
  const trig = TRIGGER_DEFS.find(x=>x.key===t.on);
  const trigLabel0 = trig ? triggerName(t) : FILL;
  const trigLabel = trigLabel0===FILL || TRIGGER_ALWAYS_ON.has(t.on) ? trigLabel0 : (t.whileWaiting ? trigLabel0+' (even while Waiting)' : trigLabel0+' (once Ready)');
  const aDef = ACTION_DEFS.find(x=>x.key===t.do);
  if(!aDef) return `${trigLabel}, ${FILL}.`;
  const amt = t.amount==='attack' ? 'its own Attack' : t.amount==='health' ? 'its own Health' : ((t.amount!=null && t.amount!=='' && !Number.isNaN(t.amount)) ? t.amount : FILL);
  const amt2 = (t.amount2!=null && t.amount2!=='' && !Number.isNaN(t.amount2)) ? t.amount2 : FILL;
  const count = (t.count!=null && t.count!=='') ? t.count : FILL;
  const name = t.nameMatch ? `"${t.nameMatch}"` : FILL;
  const defId = t.defId ? t.defId : FILL;
  const who = whoOfAction(t);
  const sub = t.sub || (t.target === 'all' ? 'all' : t.target === 'random' ? 'random' : ['buff', 'debuff', 'shield', 'cleanse', 'mindControl'].includes(t.do) ? t.sub : 'adjacent');
  const whoTarget = (()=>{ if(who==='self') return 'itself'; if(t.who==='killer') return 'the unit that killed it';
    if(sub === 'subject') return t.on === 'onAttack' ? 'the unit it hit' : 'it';
    if(sub === 'beside' || sub === 'around') return sub === 'beside' ? 'each adjacent ally' : 'each ally around it';
    if(sub === 'all' && GRANT_ACTS[t.do]) return who === 'kin' ? 'all your Kin' : 'every ally';
    const n = t.targets > 1 && sub !== 'all' ? t.targets : 1;
    const noun = {ally: n>1 ? 'allies' : 'ally', enemy: n>1 ? 'opponents' : 'opponent', kin: n>1 ? 'Kin units' : 'Kin unit', any: n>1 ? 'units' : 'unit'}[who];
    if(!noun) return FILL;
    if(sub === 'all') return {ally:'all allies', enemy:'all opponents', kin:'all your Kin', any:'every unit'}[who];
    const lead = n > 1 ? n + ' ' : (sub === 'furthest' ? 'the ' : (sub === 'adjacent' && who !== 'any') ? 'an ' : 'a ');
    const adj = {adjacent:'adjacent ', random: n>1 ? 'random ' : 'random ', furthest:'furthest '}[sub] || '';
    return (lead + adj + noun).replace(/^a (adjacent|opponent|ally)/, 'an $1'); })();
  const resourceLabel = {lumber:'lumber', grace:'grace', stone:'stone', devilry:'Dark Point'}[t.resource] || 'lumber';
  const dmgType = t.dmgType || FILL;
  const giveOf = what=> who === 'self' ? TX('ui.act-gain-text', {what}) : TX('ui.act-grant-text', {who: whoTarget, skill: what});
  let doText;
  switch(t.do){
    case 'damage': doText = `deal ${amt} ${dmgType===FILL ? FILL + ' ' : dmgWord(dmgType)}damage to ${whoTarget}`; break;
    case 'gain': doText = TX('ui.act-deliver-text', {n: amt, res: resourceLabel + (t.resource === 'devilry' && amt !== 1 ? 's' : '')}); break;
    case 'muster': doText = TX(t.who === 'enemy' ? 'ui.act-muster-foe' : 'ui.act-muster-text', {what: musterWhat(t)}); break;
    case 'layTile': { const k = t.kind || 'trap', life = t.rounds || (k === 'trap' || k === 'scorch' ? 'once' : 3), n = amt === FILL ? amt : numOr(t.amount, zoneN0(k));
      doText = `${EQ_FLOOR_ICON[k] || ''} ${(EQ_KIND_NAME[k] || EQ_KIND_NAME.rubble)()}, ${zoneLifeText(life)}` + (ZONE_LOOK[k] ? ': ' + zoneRule(k, n).replace(/[.。]$/, '') : ''); break; }
    case 'defuse': doText = TX('ui.zones1-disarm') + valSuffix(amt); break;
    case 'refine': doText = `consume 1 lumber (if any) to produce ${amt} Elemental Energy`; break;
    case 'drawCard': doText = `draw ${count} card${count===1?'':'s'}`; break;
    case 'exileGrave': doText = `exile ${count} card${count===1?'':'s'} from your graveyard (+${count} Echo${count===1?'':'es'})`; break;
    case 'spawnCard': { const sd = getCardDefs()[defId]; doText = `spawn ${count} ${sd ? sd.name : defId}`; break; }
    case 'buff': { const set = x=> x != null && x !== '' && !Number.isNaN(x), a = set(t.amount), h = set(t.amount2);
      doText = giveOf(a && h ? TX('ui.act-what-both', {a: amt, h: amt2}) : a ? TX('ui.act-what-atk', {n: amt}) : h ? TX('ui.act-what-hp', {n: amt2}) : FILL); break; }
    case 'debuff': {
      const parts = [];
      if(t.amount!=null && t.amount!=='' && !Number.isNaN(t.amount)) parts.push(`-${amt} Attack`);
      if(t.amount2!=null && t.amount2!=='' && !Number.isNaN(t.amount2)) parts.push(`-${amt2} Health`);
      doText = `${parts.length ? parts.join(' and ') : FILL} to ${whoTarget}`;
      break;
    }
    case 'poison': doText = `apply ${amt} poison to ${whoTarget}`; break;
    case 'bleed': doText = `apply ${amt} bleed to ${whoTarget}`; break;
    case 'expose': doText = `put ${amt} Expose counter${amt==1 ? '' : 's'} on ${whoTarget} (each later hit crits and removes 1)`; break;
    case 'stun': doText = `stun ${whoTarget}`; break;
    case 'rend': doText = TX('ui.act-rend-text', {n: amt, who: whoTarget}); break;
    case 'enfeeble': doText = TX('ui.act-enfeeble-text', {n: amt, who: whoTarget}); break;
    case 'harden': case 'embolden': doText = giveOf(TX('ui.act-what-rounds', {skill: TX('ui.act-what-' + GRANT_ACTS[t.do]), n: amt})); break;
    case 'weaken': doText = TX('ui.act-weaken-text', {n: amt, who: whoTarget}); break;
    case 'grant': doText = giveOf(eng50GrantText(t) || FILL); break;
    case 'reduceWaitOfSpawned': doText = `reduce the just-played ally's Wait by ${amt}`; break;
    case 'missile': doText = `deal ${amt} damage to a random enemy unit`; break;
    case 'positionBeam': doText = TX('ui.act-position-beam-desc', {n: amt}); break;
    case 'exile': doText = who==='self' ? `exile itself instead of going to the graveyard` : `instantly exile ${whoTarget} to the Removal Zone`; break;
    case 'swapPositions': doText = `swap two random enemy units' positions`; break;
    case 'heal': doText = TX('ui.eng52-act-nurse-text', {n: amt}); if(t.on === 'onAllyStruck') doText = TX('ui.n1-nurse-struck', {n: amt, k: t.capPerRound || 2});   break;
    case 'shield': doText = giveOf(TX('ui.act-what-shield-n', {n: amt})); break;
    case 'mindControl': doText = `take control of a ${t.sub||'random'} enemy unit`; break;
    case 'stunPlayer': doText = `make the enemy player skip ${t.count>1 ? t.count + ' turns' : 'their turn'}`; break;
    case 'cleanse': { const w = t.who && t.who!=='self' ? whoTarget : 'itself'; doText = t.amount ? `cleanse ${t.amount} ailment${t.amount===1?'':'s'} from ${w} (curses first)` : `cleanse ${w} of every ailment`; break; }
    case 'addWait': doText = `delay ${whoTarget} by ${amt} Wait`; break;
    case 'grantFastForward': doText = giveOf(TX('ui.act-what-ff', {n: amt})); break;
    case 'arrow': doText = t.times > 1 ? TX('ui.flurry-arrows', {n: amt, k: t.times}) : `${aDef.label} ${amt}`; break;
    case 'fireHit': doText = `its hit also deals ${amt} fire damage`; break;
    case 'rebuild': doText = `restore ${amt} Health to your bramble`; break;
    default: doText = aDef.label.toLowerCase();
  }
  if(t.bramble && EN6_BRAMBLE_ACTS.includes(t.do)) doText = t.do === 'arrow' ? TX('ui.en6-trig-arrow-bramble', {n: amt}) : t.do === 'missile' ? TX('ui.en6-trig-missile-bramble', {n: amt}) : TX('ui.en6-trig-damage-bramble', {n: amt, type: dmgType === FILL ? '' : dmgWord(dmgType)});
  if(['arrow', 'missile', 'damage'].includes(t.do)){ if(t.withPoison) doText = TX('ui.en7-trig-poison', {text: doText}); if(t.withBleed) doText = TX('ui.en7-trig-bleed', {text: doText}); }
  if(t.times > 1 && FLURRY_ACTS_APP.includes(t.do) && (t.do !== 'arrow' || t.bramble)) doText = TX('ui.flurry-text', {text: doText, k: t.times});
  if(t.cost === 'burnLumber') doText = `burn 1 Lumber (if you have it), then ${doText}`;
  try{ doText = sk2TriggerText(t, doText); }catch(e){}
  return `${trigLabel}, ${doText}.`;
}
function mapleLeafIconHTML(){
  return `<svg class="coin-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c.6 2 1.8 3.4 3.4 4.2-.4 1-.3 1.9.3 2.6 1-0.1 1.9-.5 2.6-1.2-.2 1.7-1.1 3-2.6 3.7.8.5 1.8.7 2.8.6-1 1.3-2.5 2-4.1 1.9.3 1 .2 2-.3 2.9L12 22l-2.1-5.3c-.5-.9-.6-1.9-.3-2.9-1.6.1-3.1-.6-4.1-1.9 1 .1 2-.1 2.8-.6-1.5-.7-2.4-2-2.6-3.7.7.7 1.6 1.1 2.6 1.2.6-.7.7-1.6.3-2.6C10.2 5.4 11.4 4 12 2Z" fill="#c4501f" stroke="#7a2e10" stroke-width="0.6" stroke-linejoin="round"/></svg>`;
}
function conquestNodeBeaten(progress, mapId, key){ const id = conquestNodeId(mapId, key); return !!(progress && progress.clearedAt && progress.clearedAt[id] && (progress.completed||[]).includes(id)); }
function achievementStatus(def, ctx){
  const current = Math.min(def.target, def.progress(ctx));
  const complete = current >= def.target;
  const claimed = myClaimedAchievements.has(def.id);
  return {current, complete, claimed, claimable: complete && !claimed};
}
function cloudSyncSettled(){ return !!cloudUserId && cloudSyncSettledUid === cloudUserId; }
function cloudNotAdmin(uid){ try{ return localStorage.getItem(CLOUD_NOT_ADMIN_KEY) === uid + ':' + cloudWeek(); }catch(e){ return false; } }
function cloudAskAll(uid){
  const safe = f=> (async ()=> f())().catch(e=> ({data: null, error: {message: String(e && e.message || e)}})), c = cloudAsked = {uid, at: Date.now(), progress: safe(()=> CLOUD_ASK.progress(uid)), admin: safe(()=> CLOUD_ASK.admin(uid))};
  const all = safe(()=> cloudJoined && cloudCopiesColumn !== false ? cloudMe(uid, CLOUD_ALL) : {data: null, error: {code: 'off'}}).then(r=>{ if(cloudCannot(r.error)) cloudJoined = false; return r; });
  const part = (k, take)=>{ c[k] = all.then(r=> r.error ? (r.error.code ? safe(()=> CLOUD_ASK[k](uid)) : r) : {data: r.data && take(r.data), error: null}); };
  part('wallet', d=> cloudOne(d.wallet)); part('decks', d=> d.decks || []); part('invites', d=> d.invites || []);
  part('friends', d=> (d.asked || []).concat(d.got || []).map(({who, ...f})=>{ Registry.users.remember(who); return f; }));
  c.unlocks = all.then(r=>{ const u = r.data && r.data.unlocks, n = u && (cloudOne(r.data.unlocks_n) || {}).count; return r.error && !r.error.code ? r : u && u.length === n ? {data: u, error: null} : r.data || r.error ? safe(()=> CLOUD_ASK.unlocks(uid)) : {data: null, error: null}; });
  const me = all.then(r=>{ if(r.error && r.error.code) return sbClient.from('profiles').select('*').eq('id', uid).maybeSingle(); if(!r.data) return r; cloudLookAt = Date.now(); const {wallet, unlocks, unlocks_n, decks, asked, got, invites, ...p} = r.data; return {data: p, error: null}; });
  cloudOwnProfileRead = {uid, at: Date.now(), p: safe(()=> me).then(r=>{ if(r.error && cloudOwnProfileRead && cloudOwnProfileRead.uid === uid) cloudOwnProfileRead = null; return r; })};
}
function nameLongEnough(name){ return Array.from(String(name || '').trim()).length >= NAME_MIN_LEN; }
function hasChosenName(){ try{ if(localStorage.getItem(NAME_CHOSEN_KEY) === '1') return true; }catch(e){} return !!(myProfile && myProfile.name && myProfile.name !== 'Woodland Warrior'); }
async function walletRead(){
  const uid = cloudUserId; if(!sbClient || !isSignedIn() || !cloudSyncSettled()) return;
  try{ await walletIdle(); const { data, error } = await walletAsk(uid);
    if(error || !data || uid !== cloudUserId || cloudCurPushInFlight) return;
    await walletSettle(data, uid); }catch(e){}
}
function net1CardSeed(rows){ const m = net1CardSent(); m.clear(); (rows || []).forEach(r=>{ if(r && r.card_id) m.set(r.card_id, net1CardRowKey(r)); }); }
function sync2BaseHold(rows, whole, uid){
  uid = ((rows || []).find(r=> r && r.profile_id) || {}).profile_id || uid; if(!uid) return;
  const k = SYNC2_BASE_KEY + ':' + uid, b = (!whole && sync2BaseRead(uid)) || {};
  (rows || []).forEach(r=>{ if(!r || !r.card_id || !('copies' in r) || (r.profile_id && r.profile_id !== uid)) return;
    const m = {}; (Array.isArray(r.copies) ? r.copies : []).forEach(e=>{ if(e && typeof e.u === 'string') m[e.u] = e.l | 0; }); b[r.card_id] = m; });
  try{ localStorage.setItem(SYNC2_BASE_KEY + ':synced:' + uid, '1'); localStorage.setItem(k, JSON.stringify(b)); }catch(e){ try{ localStorage.removeItem(k); }catch(e2){} }
}
function deckSyncSeed(decks){ deckSyncHashes = {}; (decks || []).forEach(d=>{ if(d && d.id) deckSyncHashes[d.id] = deckContentHash(d); }); }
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
function deckSyncPending(decks, seen){ return (decks || []).filter(d=> d && DECK_UUID_RE.test(String(d.id || '')) && Number(seen[d.id]) !== Number(d.updatedAt)); }
function deckSyncNetError(error){ return !error || error.name === 'TypeError' || /fetch|network|timeout|offline|Load failed/i.test(String(error.message || error)) || error.status === 0; }
function fix3AuthRedirectUrl(){ try{ return BW.packed ? BW_SITE :   location.href.split('#')[0].split('?')[0]; }catch(e){ return undefined; } }
function authErrorText(err, mode){
  const raw = ((err && err.message) || '').toLowerCase();
  if(!BW.google && /invalid login credentials|already (been )?registered|already exists/.test(raw)) return TX('ui.plat-login-help');
  if(raw.includes('invalid login credentials')) return 'Wrong email or password. If you signed up with Google, use “Sign in with Google” — you can add a password from your Profile afterwards.';
  if(raw.includes('already registered') || raw.includes('already been registered') || raw.includes('already exists')) return 'That email already has an account — use Login (or Sign in with Google if that’s how you signed up).';
  if(raw.includes('email not confirmed')) return 'Check your inbox and confirm your email first, then Login.';
  if(raw.includes('password')) return (err && err.message) || 'Password must be at least 8 characters.';
  return (err && err.message) || (mode==='create' ? 'Could not create your account — try again.' : 'Login failed — try again.');
}
function wireAuthForm(prefix, onSuccess){
  const msgEl = document.getElementById(prefix+'Msg');
  const showMsg = (text, isError)=>{ if(!msgEl) return; msgEl.hidden = false; msgEl.textContent = text; msgEl.classList.toggle('error', !!isError); };
  const formEl = document.getElementById(prefix + 'AuthForm'), gate = formEl && formEl.closest('#authGateOverlay'); let workingOn = false;
  const working = on=>{ if(on === workingOn) return; workingOn = on; if(formEl) formEl.inert = on; if(gate) gate.hidden = on; cloudAuthBusyAdd(on ? 1 : -1);
    if(on && !gate) showMsg(TX('ui.ui12-loading-save'), false); else if(!on && !gate && msgEl && !msgEl.classList.contains('error')) msgEl.hidden = true;
    const sp = document.getElementById('splashScreen'); if(on && gate && (!sp || sp.hidden)) showToast(TX('ui.ui12-loading-save')); };
  const g = document.getElementById(prefix+'GoogleBtn');
  if(g) g.addEventListener('click', async ()=>{ if(g.disabled) return; try{ await cloudSignInWithGoogle(); }catch(err){ showMsg(authErrorText(err), true); } });
  { const host = document.getElementById(prefix + 'GsiHost');
    if(g && host && !g.disabled){ g.hidden = true;
      gsiMountButton(host, ()=>{ working(false); onSuccess('login'); }, err=>{ working(false); showMsg(authErrorText(err), true); }, ()=> working(true)).then(ok=>{
        if(!document.body.contains(g)) return;
        if(ok){ g.classList.remove('gsi-btn'); g.classList.add('auth-other-link'); g.textContent = TX('ui.ui10-other-signin'); g.hidden = false; host.hidden = false; }
        else { host.hidden = true; g.hidden = false; } }); } }
  const vals = ()=> ({email:(document.getElementById(prefix+'Email')||{}).value?.trim()||'', password:(document.getElementById(prefix+'Password')||{}).value||''});
  const form = document.getElementById(prefix+'EmailForm');
  if(form) form.addEventListener('submit', async e=>{
    e.preventDefault();
    const {email, password} = vals();
    if(!email || !password){ showMsg('Enter your email and password.', true); return; }
    if(!(await bwAsk(TX('dialog.logging-in-loads-that-account-s')))) return;
    working(true);
    try{ await cloudSignIn(email, password); matchHistoryList = null; working(false); onSuccess('login'); }
    catch(err){ working(false); showMsg(authErrorText(err,'login'), true); }
  });
  const create = document.getElementById(prefix+'CreateBtn');
  if(create) create.addEventListener('click', async ()=>{
    const {email, password} = vals();
    if(!email || password.length<8){ showMsg('Enter an email and a password of 8+ characters.', true); return; }
    working(true);
    try{
      const data = await cloudLinkEmail(email, password);
      working(false);
      if(data && data.user && Array.isArray(data.user.identities) && data.user.identities.length===0){ showMsg(authErrorText({message:'already registered'}), true); return; }
      if(data && !data.session && data.user && !data.user.email_confirmed_at){ showMsg(TX('ui.fix3-confirm-email'), false); return; }
      onSuccess('create');
    }catch(err){ working(false); showMsg(authErrorText(err,'create'), true); }
  });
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
function loadCurrencies(){
  try{
    const raw = localStorage.getItem('bramblewood_arena_currencies');
    if(raw){
      const parsed = JSON.parse(raw);
      return {gold:Number(parsed.gold)||0, gems:Number(parsed.gems)||0, dust:Number(parsed.dust)||0, metal:Number(parsed.metal)||0,
        raidPoints: parsed.raidPoints!=null ? Number(parsed.raidPoints) : 5, raidPointsUpdatedAt: parsed.raidPointsUpdatedAt||null, kroon: Number(parsed.kroon)||0, laurels: Number(parsed.laurels)||0, food: Number(parsed.food)||0, kibble: parsed.kibble!=null ? Number(parsed.kibble)||0 : 4, beer: Number(parsed.beer)||0,
        raidShards: raidShardsClean(parsed.raidShards),
        blossoms: Math.max(0, Math.floor(Number(parsed.blossoms)||0))};
    }
  }catch(e){}
  return {gold:200, gems:20, dust:60, metal:0, raidPoints:5, raidPointsUpdatedAt:null, kibble:4};
}
function econScale(src, kind, n){ n = Number(n) || 0; if(n <= 0) return 0; const m = econMult(src, kind); return m === 1 ? n : Math.max(1, Math.round(n * m)); }
function blossomsShown(){ try{ return blossomsOpen() || ((myCurrencies && myCurrencies.blossoms) || 0) > 0; }catch(e){ return false; } }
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
function closeEnergyPanelOutside(e){ const p = document.getElementById('energyPanel'); if(p && !p.contains(e.target)) closeEnergyPanel(); }
function settleEnergy(){
  if(ui17InfiniteEnergy()) return {current: UI17_INF_ENERGY, lastRegenAt: Date.now(), ui17Inf: true};
  const s = loadEnergyState();
  const idleOn = (()=>{ try{ return !!idleSweepTarget() && autoTier('idleSweep'); }catch(e){ return false; } })();
  if(s.current >= energyMax()){
    if(s.lastRegenAt!==undefined){ if(idleOn){ const t = Math.floor((Date.now() - s.lastRegenAt) / ENERGY_REGEN_MS); if(t > 0){ s.idleBank = (s.idleBank||0) + t; s.lastRegenAt += t*ENERGY_REGEN_MS; } } else s.lastRegenAt = Date.now(); saveEnergyState(s); }
    return s;
  }
  const elapsed = Date.now() - s.lastRegenAt;
  const ticks = Math.floor(elapsed / ENERGY_REGEN_MS);
  if(ticks > 0){
    if(idleOn && s.current + ticks > energyMax()) s.idleBank = (s.idleBank||0) + (s.current + ticks - energyMax());
    s.current = Math.min(energyMax(), s.current + ticks);
    s.lastRegenAt = s.current>=energyMax() ? Date.now() : s.lastRegenAt + ticks*ENERGY_REGEN_MS;
    saveEnergyState(s);
    try{ fxHook('energyTick', s.current, energyMax()); }catch(e){}
  }
  return s;
}
function raidTicketModel(){ return typeof BramblewoodRaid !== 'undefined' ? BramblewoodRaid : null; }
function effectsAtLevel(b, L, fx0){
  const fx = Object.assign({}, fx0 || (b && b.effects) || {}), ls = b && b.levelSkills;
  if(ls){ const ks = Object.keys(ls).map(Number).sort((x, y)=> x - y);
    ks.filter(k=> k > L).forEach(k=> Object.keys(ls[k] || {}).forEach(x=>{ delete fx[x]; }));
    ks.filter(k=> k <= L).forEach(k=> Object.assign(fx, ls[k])); }
  if((Number(L) || 0) < 1) ['hatchling', 'regen'].forEach(k=>{ delete fx[k]; });
  if(b && b.levelBonus && typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget.levelBonusAt){ const lb = BramblewoodBudget.levelBonusAt(b, L, typeof cardBaseLevel === 'function' ? cardBaseLevel(b) : 1); if(lb) Object.assign(fx, typeof eng35Expand === 'function' ? eng35Expand(lb.skills) : lb.skills); }
  return fx; }
function loadLockedReceivedCardIds(){
  try{ const raw = localStorage.getItem('bramblewood_arena_locked_received'); if(raw){ const arr = JSON.parse(raw); if(Array.isArray(arr)) return new Set(arr); } }catch(e){}
  return new Set();
}
function lifetimeDuplicates(id){ return Math.max(myCardDupsLifetime[id]|0, Math.max(0, (myCardCopies[id]||[]).filter(c=> !(c && c.m)).length - 1)); }
function migrateCardCopiesFromUnlocks(){
  try{ if(localStorage.getItem(COPIES_SEEDED_KEY)) return; localStorage.setItem(COPIES_SEEDED_KEY, '1'); }catch(e){ return; }
  let changed = false;
  myUnlockedCardIds.forEach(id=>{
    if(!myCardCopies[id] || !myCardCopies[id].length){ myCardCopies[id] = [{foil:false}]; changed = true; }
  });
  if(changed) saveCardCopies();
}
function copyLevel(id, c){ if(!c) return 0; const b = copyBaseLevelOf(id); let L = Number.isFinite(c.level) ? c.level : b; if(L < b && !c.hatch) L = b; return Math.max(0, Math.min(LIMIT_BREAK_LEVEL, Math.round(L))); }
function copyFoilRank(c){ let r = 0; try{ r = c && c.foil ? copyRefineRank(c) : 0; }catch(e){ r = c && c.foil ? 1 : 0; } return r + (c && c.shiny ? 0.5 : 0); }
function copyModelSync(id){
  const a = myCardCopies[id]; if(!a || !a.length) return a || [];
  for(let i = 0; i < a.length; i++){ if(!a[i] || typeof a[i] !== 'object') a[i] = {foil:false}; const c = a[i]; if(!c.uid) c.uid = newCopyUid(); if(!Number.isFinite(c.level)) c.level = copyBaseLevelOf(id); }
  const want = Number(myCardLevels[id]) || 0, top = topCopyLevel(id);
  if(want > top){ const c = a[bestCopyIdx(id)]; c.level = Math.min(LIMIT_BREAK_LEVEL, want); if(c.level > 0) delete c.hatch; }
  else if(top > want && (top > 0 || myCardLevels[id] != null)) myCardLevels[id] = top;
  return a;
}
function copyRekey(id, c, u){ const old = c.uid; c.uid = u; if(!old || old === u) return;
  const m = typeof myCardSockets !== 'undefined' && myCardSockets[id]; if(m && m[old] != null && m[u] == null){ m[u] = m[old]; delete m[old]; try{ saveCardSockets(); }catch(e){} }
  try{ const p = typeof deckLooksAll === 'function' && deckLooksAll()['~picks']; if(p && Array.isArray(p[id]) && p[id].includes(old)){ p[id] = p[id].map(x=> x === old ? u : x); saveDeckLooks(); } }catch(e){} }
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
function syncAdminModeToAccount(){
  const was = adminModeEnabled;
  try{ adminModeEnabled = adminAllowed() && localStorage.getItem(ADMIN_MODE_KEY)==='1'; }catch(e){ adminModeEnabled = false; }
  syncTestRules();
  try{ c13SyncAdminSubMaps(); }catch(e){}
  bwAdminWarm();
  if(was !== adminModeEnabled){ try{ if(!adminModeEnabled) codexShowUnseen = false; }catch(e){}
    try{ if(matchState){ if(!matchState.resolving && !matchState.over) renderMatchUI(); } else if(currentTab) switchTab(currentTab); }catch(e){} }
}
function saveForgeCredit(){ try{ localStorage.setItem(FORGE_CREDIT_KEY, JSON.stringify(myForgeCredit)); }catch(e){} }
function loadMyLeader(){
  try{ const raw = localStorage.getItem('bramblewood_arena_leader'); if(raw) return raw; }catch(e){}
  return 'wandering-traveller';
}
function canLeadDef(d){
  if(!d || d.token || d.test || d.hero || !(!d.cardType || d.cardType === 'unit')) return false;
  if(d.effects && (d.effects.leader || d.effects.dictator)) return true;
  return RARITY_TIER_BANDS.indexOf(d.rarity || 'common') >= RARITY_TIER_BANDS.indexOf('heroic');
}
function ownedDropCastles(){ try{ return new Set(JSON.parse(localStorage.getItem(CASTLES_OWNED_KEY)||'[]')); }catch(e){ return new Set(); } }
function loadMyDeck(){
  try{
    const raw = localStorage.getItem('bramblewood_arena_deck');
    if(raw) return JSON.parse(raw);
  }catch(e){}
  return {'otter-centurion':3,'bee-knight':5,'bee-drone':3,'dolphin-knight':3,'caustic-scorpion':3,'ent':1,'yeti':1,'scraper-of-skies':1}  ;
}
function deckTotal(counts){ return Object.values(counts||{}).reduce((a,b)=> a + (typeof b === 'number' ? b : 0), 0); }
function getActiveDeck(){ return myDecks.find(d=>d.id===activeDeckId) || myDecks[0]; }
function heroXpMigrate(h){
  if(h && h.xpv !== 2){ const old = heroLevelFromXp(Number(h.xp) || 0); h.lvBase = old.level; h.xpB = old.into; h.xpM = 0; h.xpv = 2; }
  return h;
}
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
function saveCardSockets(){ try{ invalidateCardDefs(); }catch(e){} try{ localStorage.setItem(SOCKETS_KEY, JSON.stringify(myCardSockets)); }catch(e){} }
function gemValid(k){ const p = gemParts(k); return p.length > 0 && p.every(x=> ENCHANTS[x]); }
function socketGemStats(base, kind){ const e = gemEnchant(kind) || {};
  return {attack: base.attack != null ? base.attack + (e.atk||0) : base.attack, health: base.health != null ? base.health + (e.hp||0) : base.health,
    enchant: kind, socketGem: kind, fx: e.fx ? Object.assign({}, base.fx||{}, e.fx) : base.fx}; }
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
function liveFlipSnapshot(s){ const o = liveFlipSeats(s, ''), turn = x=> x && {1: x[2], 2: x[1]}; ['players', 'turnDone', 'deckTotals'].forEach(k=>{ if(o[k]) o[k] = turn(o[k]); }); [1, 2].forEach(i=>{ if(o.players && o.players[i] && o.players[i].id) o.players[i].id = i; }); return o; }
function loadAsyncRun(){ try{ const r = JSON.parse(localStorage.getItem(ASYNC_RUN_KEY)||'null'); return r && typeof r.wins==='number' ? r : null; }catch(e){ return null; } }
function progressUnionCloud(cloud){
  let ahead = false;
  Object.keys(PROGRESS_MERGE_KEYS).forEach(k=>{ try{
    const mine = localStorage.getItem(k), theirs = cloud && typeof cloud[k] === 'string' ? cloud[k] : null;
    const m = theirs == null ? mine : PROGRESS_MERGE_KEYS[k](mine, theirs);
    if(m != null && m !== mine){ localStorage.setItem(k, m); expeditionSaveChanged(k); }
    if(m != null && m !== theirs) ahead = true; }catch(e){} });
  try{ myDiscoveredCardIds = new Set(JSON.parse(localStorage.getItem(DISCOVERED_KEY)||'[]')); }catch(e){}
  mySeenCardIds = null;
  return ahead;
}
function expeditionLateDraw(){ try{ if(expeditionOpen() && !matchState){ if(currentTab === 'home') renderHome(); else if(currentTab === 'play') renderPlay(); } }catch(e){} }
function progressPushAllowed(localScore, cloudScore, shrinkOk){ return !!shrinkOk || !(Number(cloudScore) > Number(localScore)); }
function dialogueSpeed(){ try{ const v = localStorage.getItem(DIALOGUE_SPEED_KEY); return DIALOGUE_SPEEDS[v] ? v : 'medium'; }catch(e){ return 'medium'; } }
function stackPlace(el, inner){
  el.style.removeProperty('top'); el.style.removeProperty('bottom');
  const n = inner || el; if(!n.offsetHeight) return true;
  const rs = (el.id === 'toastHost' ? [...el.children] : [n]).map(c=> c.getBoundingClientRect())  , off = inner ? inner.offsetTop : 0, slide = el.id === 'toastHost' ? 10 : 0  , b = {left: Math.min(...rs.map(r=> r.left)), right: Math.max(...rs.map(r=> r.right)), top: el.offsetTop + off, height: n.offsetHeight + slide}, y = stackFree(el, b) ?? (document.querySelector('.vl-hit') ? stackFree(el, b, ', .vl-hit') : null);
  if(y === null) return false;
  if(Math.abs(y - b.top) > 1){ el.style.setProperty('top', (y - off) + 'px', 'important'); el.style.setProperty('bottom', 'auto', 'important'); }
  return true;
}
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
function openShowcasePicker(){ return ensureGroup("admin").then(()=> openShowcasePicker.apply(this, arguments)); }
function storyBossPrefetch(mapId, node){ try{ if(storyBossPending(mapId, node) && window.StoryUI && StoryUI.prefetch){ const id = storyFightScriptId(mapId, node), s = id && dialogueScript(id); if(s) StoryUI.prefetch(storyStageLines(storyStageRun(s))); } }catch(e){} }
function s1lAt(row, map){ const n = map.sub ? null : mapNumberOf(map.id), w = row[3]; return w === 'far' ? S1L_FAR.includes(n) : (Array.isArray(w) ? w : [w]).some(x=> typeof x === 'number' ? x === n : x === map.id); }
function ui6SpotOffMap(sp){ if(!sp || !sp.mapHidden) return false; try{ return !decorEditing(); }catch(e){ return true; } }
function raidgateOpen(tries){
  try{
    tries = tries | 0;
    const sp = FEATURE_SPOTS.find(x=> x.key === 'raid'); if(!sp || featureUnlocked('raid') || !loadTutorialDone() || !spotAvailable(sp, loadConquestProgress())) return false;
    if((typeof matchState !== 'undefined' && matchState) || packRevealBusy() || document.getElementById('deckSwapOverlay') || tutorialRewardPopPending){ if(tries < 40) setTimeout(()=> raidgateOpen(tries + 1), 1500); return false; }
    unlockFeature('raid'); setDialogueFlag('raidgate_note', true); try{ if(SoundKit.unlock) SoundKit.unlock(); }catch(e){}
    showToast(TX('ui.raidgate-open', {name: raidTabLabel()}), 'ok');
    try{ playDialogue(sp.dialogue, {once:true, expand:true}); }catch(e){}
    return true;
  }catch(e){ return false; }
}
function fix8AutoCamp(tries){
  try{
    tries = tries | 0;
    const sp = FEATURE_SPOTS.find(x=> x.key === 'deck'); if(!sp || featureUnlocked('deck') || !loadTutorialDone() || !spotAvailable(sp, loadConquestProgress())) return false;
    if((typeof matchState !== 'undefined' && matchState) || packRevealBusy() || document.getElementById('deckSwapOverlay') || document.querySelector('.starter-step') || tutorialRewardPopPending){
      if(tries < 40) setTimeout(()=> fix8AutoCamp(tries + 1), 1500); return false; }
    unlockFeature('deck'); try{ if(SoundKit.unlock) SoundKit.unlock(); }catch(e){}
    showToast(`${sp.icon} ${sp.name} — unlocked!`, 'ok');
    setTimeout(()=>{ try{ const n = releaseHeldPacks(); if(n) fxHook('heldPacks', n); }catch(e){} }, 1200);
    try{ playDialogue(sp.dialogue, {once:true, expand:true}); }catch(e){}
    return true;
  }catch(e){ return false; }
}
function decorAfter(mapId, key, fallback){
  const o = (mapLayoutOf(mapId)||{})[key];
  return (o && Object.prototype.hasOwnProperty.call(o, 'after')) ? (o.after || null) : ((Array.isArray(fallback) ? fallback.length : fallback) ? fallback : null);
}
function firstFightKey(map){ const n = map && map.nodes.find(x=> x.kind!=='tutorial'); return n ? n.key : null; }
function decorEditing(){ return !!(adminModeEnabled && (conquestLayoutEdit || conquestLinkEdit)); }
function decorRevealed(mapId, key, fallback, progress){
  const a = decorAfter(mapId, key, fallback); if(!a) return true;
  progress = progress || loadConquestProgress();
  return (progress.completed||[]).includes(conquestNodeId(mapId, a));
}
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
function rel2MurgleOpen(){ try{ const mm = CONQUEST_MAPS.find(m=> m.id === 'mm'); return !!(mm && !dungeonHiddenFromPlayer(mm) && isMapUnlocked(mm, loadConquestProgress())); }catch(e){ return false; } }
function isCaveSubMap(map){ return !!(map && (map.cave || CAVE_SUBMAPS.has(map.id))); }
function wandererMapHTML(map, positions){
  const w = wanderingMerchantToday(); if(!w || w.mapId !== map.id) return '';
  const r = seededRng(w.seed); let best = null;
  for(let i = 0; i < 12; i++){
    const c = {x: 10 + r()*80, y: 16 + r()*66};
    const d = Math.min(99, ...positions.map(p=> Math.hypot(p.x - c.x, (p.y - c.y)*0.8)));
    if(!best || d > best.d) best = Object.assign(c, {d});
  }
  const found = !!wandererState().found;
  return `<button type="button" class="map-wanderer ${found ? 'is-found' : ''}" id="mapWanderer" style="left:${best.x.toFixed(1)}%; top:${best.y.toFixed(1)}%;" title="${escapeAttr(found ? w.name + ' — open their stall' : 'Someone with a barrow…')}" aria-label="${escapeAttr(found ? w.name : 'A wandering merchant')}">
    <span class="mwd-ico" aria-hidden="true">${waySpriteHTML(w.id, w.icon)}</span>${found ? '' : '<span class="map-spot-new">!</span>'}</button>`;
}
function nodeCastleId(node){
  if(!node) return null; if(node.characterId) return node.characterId;
  const m = mapOfNode(node); if(!m) return null;
  if(!m.sub && m.id === 'm1') return null;
  const id = (m.sub && MAP_CASTLE[m.id]) || MAP_CASTLE[m.sub ? m.parent : m.id];
  return id && CHARACTER_DEFS[id] ? id : null;
}
function brambleChar(ch){ return ch && Number(ch.health) > 0 ? Object.assign({}, ch, {health: brambleHp(ch.health)}) : ch; }
function terrainOfMatch(m){ try{ const r = m && m.engine && m.conquestNode ? fightRules(m.conquestNode.mapId, findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId).node) : (m && m.engine && m.arenaRuleset && m.arenaRuleset.rules) || null;   return r && r.terrain ? {t: r.terrain, rules: r} : (r && Number(r.eruption) > 0 && !volcanoRulesOn(r) ? {t: null, rules: r} : null);   }catch(e){ return null; } }
function volcanoOddsOf(r, round){ if(!volcanoRulesOn(r)) return null; const t = (VOLCANO_LEVELS[r.volcano] || {odds:[0,0,0]}).odds, up = r.volcano === 'even' ? 2 * Math.max(0, (Number(round)||2) - 2) : 0;
  const pick = (ov, base, f)=> Math.max(0, Math.min(100, (ov != null && ov !== '') ? (Number(ov)||0) : (base ? (base + up) * (f || 1) : 0)));
  return {lavaTide: pick(r.lavaTideChance, t[0], LAVA_TIDE_FACTOR), petrify: pick(r.petrifyChance, t[1]), eruption: pick(r.eruptionChance, t[2])}; }
function boonText(id){ return TX('ui.df3-' + id); }
function simulateReferenceFight(){ return ensureGroup("admin").then(()=> simulateReferenceFight.apply(this, arguments)); }
function bwDataInit(name, key){ const f = typeof __BW_DATA !== 'undefined' ? __BW_DATA[name] : null; if(f) BW_DATA_LOADED[name] = true; return Object.assign({}, (key ? f && f[key] : f) || {}); }
function bwAdminTables(){ return {CARD_POWER, MAP_REVIEW, UI38_PROS, CLAUDE_NEW, PACK_PLAN, PACKSET_SUG, MAP_PICKS_BASE, MAP_SWAPS, UI44_SIDE, POOL_CARD_DEFS, BAL24_PRO_MARKS, REF6_LABELS, MAP_INTRO_SUGG, UI35_CODEX, SKILL_CLASSES, CARRY1_PICKS}; }
function bwFx(){
  return bwFxP || (bwFxP = ['fx-a', 'fx-b', 'fx-c', 'fx-d', 'fx-e', 'fx-f', 'fx-g', 'fx-h', 'boardfx'].reduce((p, k)=> p.then(()=> ensureGroup(k)), typeof bwLateAll === 'function' ? bwLateAll('appl01') : Promise.resolve()).then(()=>{
    if(!BW_GROUP_URLS['fx-a']) return;
    [fx9PatchFx, en2PatchInFlight, vis4PatchShieldFx, ui23InstallSkyFx, ui4PatchCastleShieldFx, installFxStylePicks, en3PatchGuardPull, res3InstallRankFlight, fix3WrapSproutPop].forEach(f=>{ try{ f(); }catch(e){} });
    try{ const cv = document.getElementById('conquestCanvas'), map = CONQUEST_MAPS.find(m=> m.id === conquestSelectedMap); if(currentTab === 'play' && playSubTab === 'conquest' && !matchState && cv && cv.offsetParent && map) fxHook('mapShown', conquestShaderHost(), map, cv, loadConquestProgress()); }catch(e){}
    try{ if(matchState && !matchState.over) fxHook('boardRendered', matchState); }catch(e){}
    if(typeof bwLateAll === 'function') bwLateAll().catch(()=>{});
  }).catch(()=>{ setTimeout(()=>{ bwFxP = null; }, 30000); }));
}
function artReviewBadgeHTML(d){
  const r = (typeof adminModeEnabled !== 'undefined' && adminModeEnabled) ? artReviewOf(d) : null; if(!r) return '';
  return `<div class="ed-art-badge" title="${escapeAttr(TX('ui.ed-art-rejected-tip', {reason: r.reason || '-'}))}" aria-label="${escapeAttr(TX('ui.ed-art-rejected'))}">🚫</div>`;
}
function edRealNode(node){ if(!node) return node; try{ if(mapOfNode(node)) return node; }catch(e){} try{ return CONQUEST_MAPS.flatMap(m=> m.nodes || []).find(n=> n.key === node.key) || node; }catch(e){ return node; } }
function resolvedMatchIds(){ try{ const a = JSON.parse(localStorage.getItem(RESOLVED_MATCH_KEY) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } }
function matchAlreadyResolved(uid){ return !!uid && resolvedMatchIds().includes(uid); }
function mpMapById(id){ return CONQUEST_MAPS.find(m=> m.id === id) || null; }
function mapPoolTiers(mapId){
  const sc = mapPoolScope(mapId), out = (sc.sub && !MP_PARENT_POOL_SUBS.has(mapId)) ? [] : [{key: 'cards', ids: sc.ent.cards, label: TX('ui.mp-t-map')}];
  if(sc.sub){ const sm = mpMapById(mapId); out.push({key: 'sub:' + mapId, sub: mapId, ids: sc.ent.submaps[mapId] || [], label: TX('ui.mp-t-submap', {name: sm ? sm.name : mapId})}); }
  out.push({key: 'special', ids: sc.ent.special, label: TX('ui.mp-t-special')});
  return out;
}
function playerLevelInfo(){ if(!loadTutorialDone()) return {level:0, into:0, need:xpToNext(1)}; return levelFromXp(loadXp().xp); }
function pl1XpOnMapSoon(tries){
  tries = tries || 0; if(!pl1XpPending || tries > 120) return;
  if(!tries){ if(pl1XpOnMapSoon._t) return; } clearTimeout(pl1XpOnMapSoon._t);
  pl1XpOnMapSoon._t = setTimeout(()=>{ pl1XpOnMapSoon._t = 0; try{
    const onMap = res3XpScreenReady();
    const busy = document.querySelector('.map-veil, .fxg-title-stage, .winloss-overlay, #deckSwapOverlay') || mapTitleHold() || window.__pl2MapReturnBusy || (()=>{ const ov = document.getElementById('packOpenOverlay'); return !!(ov && !ov.hidden); })();
    if(onMap && !busy) pl1XpOnMapShow(); else pl1XpOnMapSoon(tries + 1); }catch(e){ pl1XpPending = null; pl2SaveXpPending(); } }, tries ? 300 : 500);
}
function pl2HasMapMoments(mapId){ return pl2LoadMoments().some(x=> x.map === mapId); }
function dopa2On(fn){ return dopaFxLevel() !== 'none' && !!(window.FX && FX.V && typeof FX.V[fn] === 'function'); }
function noteErrandProgress(before, counter){
  try{ if(!errandsOpen()) return; let any = false;
    loadErrands().active.forEach(x=>{ if(x.counter !== counter || !(x.id in before)) return; const v = errandProgress(x); if(v <= before[x.id]) return;
      const t = ERRAND_TEMPLATES.find(z=> z.id === x.tid) || {};
      errandToastPending[x.id] = {title: t.title || x.label, v, g: x.goal}; any = true; });
    if(!any) return;
    clearTimeout(errandToastTimer);
    errandToastTimer = setTimeout(flushErrandToasts, (typeof matchState !== 'undefined' && matchState) ? 1800 : 350);
  }catch(e){}
}
function visibleQuestTiers(kind, q){
  const claimed = kind==='daily' ? q.claimedDaily : q.claimedWeekly;
  const out = [];
  for(const tier of QUEST_TIERS[kind]){
    out.push(tier);
    if(!tier.quests.every(x=> claimed.includes(x.id))) break;
  }
  return out;
}
function loadAbGhosts(){ try{ return JSON.parse(localStorage.getItem(AB_GHOSTS_KEY)||'[]') || []; }catch(e){ return []; } }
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
function loadPvpTickets(){
  let t = null; try{ t = JSON.parse(localStorage.getItem(PVP_TICKETS_KEY)||'null'); }catch(e){}
  const now = Date.now();
  if(!t || typeof t.count !== 'number'){ t = {count: (t && t.day===localDayKey()) ? Math.max(0, PVP_TICKETS_PER_DAY - (t.used|0)) : PVP_TICKETS_PER_DAY, at: now}; }
  if(t.count >= PVP_TICKETS_PER_DAY) t.at = now;
  else { const k = Math.floor((now - (t.at||now)) / PVP_TICKET_REGEN_MS); if(k > 0){ t.count = Math.min(PVP_TICKETS_PER_DAY, t.count + k); t.at = t.count >= PVP_TICKETS_PER_DAY ? now : (t.at + k * PVP_TICKET_REGEN_MS); } }
  return t;
}
function applyPaleDesertTexts(){
  if(typeof TX !== 'function') return;
  const m = CONQUEST_MAPS.find(x=> x.id === 'mpd'); if(!m) return;
  m.name = TX('map.mpd-name'); m.blurb = TX('map.mpd-blurb'); if(m.entry) m.entry.label = TX('map.mpd-entry');
  const T = {
    '18-A-1': [TX('map.mpd-1-name'), TX('map.mpd-1-flavor')], '18-A-2': [TX('map.mpd-2-name'), TX('map.mpd-2-flavor')],
    '18-A-3': [TX('map.mpd-3-name'), TX('map.mpd-3-flavor')], '18-A-4': [TX('map.mpd-4-name'), TX('map.mpd-4-flavor')],
    '18-A-5': [TX('map.mpd-5-name'), TX('map.mpd-5-flavor')], '18-A-6': [TX('map.mpd-6-name'), TX('map.mpd-6-flavor')],
    '18-A-7': [TX('map.mpd-7-name'), TX('map.mpd-7-flavor')], '18-A-8': [TX('map.mpd-8-name'), TX('map.mpd-8-flavor')],
    '18-A-9': [TX('map.mpd-9-name'), TX('map.mpd-9-flavor')]};
  m.nodes.forEach(n=>{ const t = T[n.key]; if(t){ n.name = t[0]; n.flavor = t[1]; } });
}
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
function hiddenState(){ try{ const s = JSON.parse(localStorage.getItem(HIDDEN_KEY) || '{}') || {}; s.found = s.found || {}; s.popped = s.popped || {}; return s; }catch(e){ return {found:{}, popped:{}}; } }
function cleanSecretPatch(p){
  if(!p || typeof p !== 'object') return {};
  const c = stripRuntimeNodeFields(JSON.parse(JSON.stringify(p))), legacy = SECRET_RUNTIME_FIELDS.some(k=> k in c);
  SECRET_RUNTIME_FIELDS.forEach(k=>{ delete c[k]; });
  if(legacy && Array.isArray(c.requires) && !c.requires.length) delete c.requires;
  return c;
}
function secretEntryOf(mapId, key){
  const h = HIDDEN_SKIRMISHES.find(x=> x.map === mapId && x.node.key === key); if(h) return {type:'hidden', e:h};
  const j = JUMPER_SKIRMISHES.find(x=> x.map === mapId && x.node.key === key); return j ? {type:'jumper', e:j} : null;
}
function applyRoadKinds(){
  const mains = CONQUEST_MAPS.filter(m=> !m.sub);
  mains.forEach((m, i)=>{ if(m.endless) return;   const nodes = (m.nodes||[]).filter(n=> n.ender || (n.kind !== 'tutorial' && !/raidboss|worldboss|megaraid|dungeon/.test(n.kind||''))); if(!nodes.length) return;
    const old = nodes.find(n=> n.ender) || nodes.slice().reverse().find(n=> /^(boss|finalboss|subboss)$/.test(n.kind||'')) || nodes[nodes.length - 1];
    (m.nodes||[]).forEach(n=>{ if(n.ender && n !== old) delete n.ender; if(n.preEnder && n !== old) delete n.preEnder; });
    old.ender = true; old.kind = roadEnderKind(i);
    if(i >= 50 && i % 10 === 0){ const before = nodes.filter(n=> n !== old).pop(); if(before){ before.preEnder = true; before.kind = 'boss'; } } });
}
function baseKind(k){ return KIND_BASE[k] || k; }
function conquestNodeId(mapId, nodeKey){ return `${mapId}:${nodeKey}`; }
function mapsk3OwedOf(p){ const done = new Set(p.completed || []), mq = CONQUEST_MAPS.find(m=> m.id === 'mq'), mb = CONQUEST_MAPS.find(m=> m.id === 'mb'), out = [];
  if(!mq || !mb) return out; const ran = (m, key)=> done.has(conquestNodeId(m.id, key));
  if(ran(mq, mapRewardNodeKey(mq)) && !ran(mb, mapRewardNodeKey(mb))) out.push('pack3');
  if(mq.nodes.some(n=> ran(mq, n.key)) && !mb.nodes.some(n=> ran(mb, n.key))) out.push('egg');
  return out; }
function conquestDeckNeed(node){ const r = node && node.revealDeck; return (r && r !== 'win' && rankAtLeast(r, 'B')) ? r : 'B'; }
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
function mapLockReason(map, progress){
  progress = progress || loadConquestProgress();
  const nm = m=> m.name + (!m.sub && mapNumberOf(m.id) != null ? ` (${TX('ui.pg-map-n', {n: mapNumberOf(m.id)})})` : '');
  try{
    if(map.reserved) return TX('ui.pg-lock-soon', {map: map.name});
    if(map.sub){
      const parent = CONQUEST_MAPS.find(m=> m.id === ((map.entry && map.entry.host) || map.parent));
      if(parent && !isMapUnlocked(parent, progress)) return TX('ui.pg-lock-parent', {map: map.name, parent: nm(parent)});
      if(map.entry && map.entry.quest && !loadDialogueFlags()['quest_done:' + map.entry.quest]) return TX('ui.pg-lock-quest', {map: map.name});
      if(map.entry && map.entry.afterMapCleared && !conquestMapCleared(map.entry.afterMapCleared)){ const g = CONQUEST_MAPS.find(m=> m.id === map.entry.afterMapCleared); if(g) return TX('ui.pg-lock-clear-map', {map: map.name, other: nm(g)}); }
      if(map.entry && map.entry.after && parent){ const n = parent.nodes.find(x=> x.key === map.entry.after); if(n && !progress.completed.includes(conquestNodeId(parent.id, n.key))) return TX('ui.pg-lock-fight', {map: map.name, code: skirmishCode(parent.id, n.key), fight: n.name || n.key}); }
      return TX('ui.pg-lock-later', {map: map.name});
    }
    const prev = map.unlockAfter && CONQUEST_MAPS.find(m=> m.id === map.unlockAfter);
    if(prev){ const left = prev.nodes.filter(n=> baseKind(n.kind||'')!=='raidboss' && n.kind!=='tutorial' && !(n.chance > 0) && !n.secret && !n.ambush   && !progress.completed.includes(conquestNodeId(prev.id, n.key)));
      if(left.length) return TX('ui.pg-lock-main', {map: map.name, prev: nm(prev), codes: left.map(n=> skirmishCode(prev.id, n.key)).join(', ')}); }
  }catch(e){}
  return TX('ui.pg-lock-later', {map: map.name});
}
function cnpRewardStripHTML(mapId, node, done, rank){
  const defs = getCardDefs();
  const isTutNode = !!(node && node.kind === 'tutorial');
  const ids = isTutNode ? (()=>{ try{ return node.stage === 2 ? tutorialRewards2(loadFactionChoice() || 'both', loadTutorialDone() ? undefined : 'peek'  ) : tutorialRewardIds(); }catch(e){ return []; } })() : nodeFirstClearCardIds(mapId, node.key);
  const tier = nodeRewardTier(node);
  const pay = tier ? tier.first : {gold:0, dust:0};
  const tokenChips = ((node && node.rewardTokens) || []).map(t=>{ const T = REWARD_TOKENS[t]; if(!T) return '';
    const lbl = _t(T.label), line = t === 'energyCapsule' ? TX('results.eb-capsule-tip', {n: ENERGY_CAPSULE_AMOUNT}) : t === 'raidTicket' ? TX('results.eb-ticket-tip') : T.item ? '' : TX('ui.rw4-tip-card-token'), tip = lbl + (line ? '|' + line : '');
    return T.item ? `<span class="cnp-rw-item ${done?'is-got':''}" role="img" tabindex="0" data-zoom-tip="${escapeAttr(tip)}" aria-label="${escapeAttr(lbl + (line ? ': ' + line : ''))}"><span class="res3-gv">${T.icon}</span>${done ? res3GotMark() : ''}</span>`
      : `<span class="cnp-rw-card cnp-rw-token ${done?'is-got':''}" role="img" tabindex="0" data-zoom-tip="${escapeAttr(tip)}" aria-label="${escapeAttr(lbl)}"><span class="cnp-rw-back">${T.icon}</span>${done ? res3GotMark() : ''}</span>`; }).join('');
  const nid0 = conquestNodeId(mapId, node.key), gotOf = id=> !!done && (isTutNode || cardRewardIsGot(nid0, id));
  const cards = ids.map(id=>{ const got = gotOf(id), needR = (got || isTutNode) ? null : cardRewardRankFor(mapId, node, id);
    const rankMark = needR ? `<span class="rank-hex rank-${needR} cnp-rw-rank" aria-hidden="true"><i></i><b>${needR}</b></span>` : '';
    const chal = !isTutNode && cardRewardIsChallenge(mapId, node, id), chalCls = chal ? ' is-challenge' : '';
    const chalMark = chal ? `<span class="cnp-rw-chal" aria-hidden="true">${escapeHtml(TX('ui.rw2-challenge'))}</span>` : '';
    const needLbl = (chal ? ', ' + TX('ui.rw2-challenge-card') : '') + (needR ? ', ' + TX('ui.rw-needs-rank', {rank: needR}) : '');
    const mysteryTip = TX('ui.ui25-mystery-title') + '|' + (needR ? TX('ui.ui25-mystery-rank') : TX('ui.ui25-mystery-first'));
    return isCardHiddenForPlayer(defs[id])
    ? `<span class="cnp-rw-card is-mystery ${got?'is-got':''}${chalCls}" role="img" tabindex="0" data-zoom-tip="${escapeAttr(mysteryTip)}" aria-label="${escapeAttr(TX('ui.ui25-mystery-title') + needLbl + '. ' + mysteryTip.split('|')[1])}"><span class="cnp-rw-back bw-back bk-unit">❓</span>${rankMark}${chalMark}${got ? res3GotMark() : ''}</span>`
    : `<span class="cnp-rw-card ${got?'is-got':''}${chalCls}" role="img" tabindex="0" data-zoom="${escapeAttr(id)}" aria-label="${escapeAttr(defs[id].name + (got ? ', already yours' : needLbl))}">${cardTileHTML(defs[id], {inPlay:true, size:'compact'  })}${rankMark}${chalMark}${got ? res3GotMark() : ''}</span>`; }).join('');
  const cur = [];
  if(pay.gold > 0) cur.push(`<span class="cnp-rw-cur ${done?'is-got':''}" tabindex="0" aria-label="${pay.gold} Maple Leaves" data-zoom-tip="${escapeAttr(TX('ui.rw4-tip-leaves-t') + '|' + TX('ui.rw4-tip-leaves', {n: pay.gold}))}"><span class="res3-gv">${mapleLeafIconHTML()} ${pay.gold}</span>${done ? res3GotMark() : ''}</span>`);
  if(pay.dust > 0) cur.push(`<span class="cnp-rw-cur ${done?'is-got':''}" tabindex="0" aria-label="${pay.dust} Magic Dust" data-zoom-tip="${escapeAttr(TX('ui.rw4-tip-dust-t') + '|' + TX('ui.rw4-tip-dust', {n: pay.dust}))}"><span class="res3-gv">✨ ${pay.dust}</span>${done ? res3GotMark() : ''}</span>`);
  if(tier && tier.dungeonPay && tier.repeat.blossoms > 0){ const bl = TX('ui.econ1-dungeon-every', {n: tier.repeat.blossoms}); cur.push(`<span class="cnp-rw-cur cnp-rw-blossoms" tabindex="0" aria-label="${escapeAttr(bl)}" data-zoom-tip="${escapeAttr(TX('ui.econ1-blossoms') + '|' + bl)}"><span class="res3-gv">${CURRENCY_META.blossoms.glyph} ${tier.repeat.blossoms}</span></span>`); }
  if(node.chest) cur.push(`<span class="cnp-rw-cur" tabindex="0" role="img" aria-label="${escapeAttr(TX('ui.ar3-chest'))}">🧰</span>`);
  { const gl = dungeonGoldLeavesPreview(mapId, node); if(gl) cur.push(`<span class="cnp-rw-cur cnp-rw-gems" aria-label="${escapeAttr(gl.label)}" data-zoom-tip="${escapeAttr('Gold Leaves|' + gl.label)}" tabindex="0">🍂 ${gl.n}</span>`); }
  const rankHTML = rank ? `<span class="rank-hex rank-${rank}" aria-label="Best rank ${rank}"><i aria-hidden="true"></i><b>${rank}</b></span>` : '';
  const packChips = nodeFirstClearPacks(mapId, node).map(rewardPackInfo).filter(Boolean).map(pi=> `<span class="cnp-rw-card cnp-rw-pack is-bare ${done?'is-got':''}" role="img" tabindex="0" data-zoom-tip="${escapeAttr(pi.name + '|' + (pi.kind === 'faction' ? 'Faction rewards!' : pi.cards + ' cards'))}" aria-label="${escapeAttr(pi.name + (pi.kind === 'faction' ? ': Faction rewards!' : '') + (done ? ', already won' : ''))}">${rewardPackBoosterHTML(pi)}${done ? res3GotMark() : ''}</span>`).join('');
  const cardsAll = packChips + cards + tokenChips;
  if(!cardsAll && !cur.length && !rankHTML) return '';
  const blocks = (cur.length ? 1 : 0) + (cardsAll ? 1 : 0) + (rankHTML ? 1 : 0);
  setTimeout(fitFirstClearLabels, 0); requestAnimationFrame(()=> fitFirstClearLabels());
  return `<div class="cnp-rw ${done?'is-done':''}" style="--rw-cols:${Math.max(1, blocks)}" aria-label="${done ? 'First clear rewards, already won' : 'First clear rewards'}"><span class="cnp-rw-label"><span class="cnp-rw-word">First Clear</span>${done ? ' <i class="cnp-rw-ok" aria-hidden="true">✓</i>' : ''}</span>${cur.length ? `<div class="cnp-rw-curs">${cur.join('')}</div>` : ''}${cardsAll ? `<div class="cnp-rw-items">${cardsAll}</div>` : ''}${rankHTML}</div>`;
}
function mapGatePos(taken, from){
  let at = from, best = -Infinity;
  for(let y = 10; y <= 90; y += 8) for(let x = 10; x <= 90; x += 8){ const s = 4 * Math.min(22, ...taken.map(q=> Math.hypot(x - q.x, (y - q.y) * .8))) - Math.hypot(x - from.x, (y - from.y) * .8); if(s > best){ best = s; at = {x, y}; } }
  return at;
}
function mapPaidTake(id){
  let p = null; try{ p = JSON.parse(localStorage.getItem(MAP_PAID_KEY) || 'null'); }catch(e){} if(!p || p.map !== id) return [];
  localStorage.removeItem(MAP_PAID_KEY);
  return [['xp', p.xp], ['gold', p.gold], ['gems', p.gems]].filter(x=> x[1] > 0).map(([k, n])=> k === 'xp' ? {html: escapeHtml(TX('results.xp-gain', {n})), text: TX('results.xp-gain', {n})} : {html: `+${n} ${CURRENCY_META[k].glyph}`, text: `+${n} ${_t(CURRENCY_META[k].label)}`});
}
function skirmWeakDecksOf(ent){ return (ent && ent.wpro) || []; }
function bal24PillHTML(key){ const m = adminModeEnabled ? bal24Mark(key) : null; if(!m || !m.flag) return '';
  const r = BAL24_PRO_MARKS.rule || {}, tip = TX(m.flag === 'weak' ? 'ui.bal24-sk-tip' : 'ui.bal24-wk-tip', {key, decks: (m.flagDecks || []).join(', '), pct: Math.round((m.flagRef != null ? m.flagRef : m.mapRef) * 100), cut: Math.round((m.flag === 'weak' ? r.skEasy : r.wkStrong) * 100)});
  return `<span class="bal24-pill" data-flag="${m.flag}" title="${escapeAttr(tip)}">${escapeHtml(TX(m.flag === 'weak' ? 'ui.bal24-too-weak' : 'ui.bal24-too-strong'))}</span>`; }
function proFightsOf(){ return ensureGroup("admin").then(()=> proFightsOf.apply(this, arguments)); }
function refSetLabelTX(id){ if(!id || id === 'map') return TX('ui.pref-set-map'); const mu = refMultiOf(id); if(mu) return mu.pick == null ? TX('ui.ref5-random') : refMultiLabel(mu.pick, mu.set.n || 0); return (REF_DECK_SETS[id] || {}).label || id; }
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
function openMapEditsList(){ return ensureGroup("admin").then(()=> openMapEditsList.apply(this, arguments)); }
function mapTrailOn(map){ return !conquestLayoutEdit && !conquestLinkEdit && !(map.id === 'm1' && !loadTutorial2Done()) && !map.endless && !map.tower && !map.sub && map.id !== 'mtut' && !isDailyDungeonMap(map) && !!map.sequential; }
function loadPawnSpots(){ try{ return JSON.parse(localStorage.getItem(MAP_PAWN_KEY) || '{}') || {}; }catch(e){ return {}; } }
function dungeonHiddenFromPlayer(map){ return !!(map && map.preview) && !(typeof adminModeEnabled !== 'undefined' && adminModeEnabled); }
function dungeonKeyCap(){ let c = 0; try{ c = parseInt(localStorage.getItem(DUNGEON_KEY_CAP_KEY), 10) || 0; }catch(e){} return Math.max(DUNGEON_TICKETS_CAP, Math.min(DUNGEON_KEY_CAP_MAX, c)); }
function loadDungeonTickets(){
  let s = null; try{ s = JSON.parse(localStorage.getItem(DUNGEON_TICKETS_KEY) || 'null'); }catch(e){}
  const day = dungeonDayIndex(), wk = dungeonWeekIndex();
  if(!s || typeof s.n !== 'number'){ s = {n: dungeonKeyCap(), day, week: wk, best: {}}; saveDungeonTickets(s); return s; }
  let ch = false;
  if(s.runs && typeof s.runs === 'object'){ s.n += Object.keys(s.runs).length; delete s.runs; ch = true; }
  if(!s.best || typeof s.best !== 'object'){ s.best = {}; ch = true; }
  if(s.day < day){ s.n = Math.max(s.n, dungeonKeyCap()); s.day = day; ch = true; }
  if(s.week < wk){ s.n = Math.min(dungeonKeyCap() + 1, s.n + 1); s.week = wk; ch = true; }
  if(ch) saveDungeonTickets(s);
  return s;
}
function fightEnergyCost(mapOrId, node){ if(towerFloorCleared(node) || freeRetry(mapOrId, node)) return 0; return nodeEnergyCost(mapOrId, node) || 1; }
function ds2Here(ov, side){ const c = ov.querySelector(side === 'out' ? '.ds2-old' : '.ds2-new'); if(c && !reducedMotion()) c.animate([{scale: 1}, {scale: 1.06}, {scale: 1}], {duration: 220, easing: 'ease-out'}); }
function mapNextNode(map, visibleFlags, fogShown){
  const ok = n=> n && mapUsesSheet(map, n) && visibleFlags[map.nodes.indexOf(n)], boss = mapBossNode(map);
  return fogShown.map(o=> o.n).find(ok) || (ok(boss) ? boss : null);
}
function loadRaidPartAttempts(){ try{ return JSON.parse(localStorage.getItem(RAID_PART_ATTEMPTS_KEY)||'[]') || []; }catch(e){ return []; } }
function raidRestartsFor(def, cycle, inst){
  const live = (liveRaidRestarts[def.id + ':' + cycle] || {}).rows || [], local = loadRaidLocalRestarts().filter(r=> r.raidId === def.id && r.cycle === cycle);
  return live.concat(local).filter(r=> r.instance == null || (r.instance | 0) === (inst || 1)).map(r=> r.at);
}
function raidInstanceMap(){ try{ return JSON.parse(localStorage.getItem(RAID_INSTANCE_KEY) || '{}') || {}; }catch(e){ return {}; } }
function raidRowsRead(def, cycle){ const c = liveRaidParts[def.id + ':' + cycle]; if(c && c.full) return 'yes'; return typeof sbClient !== 'undefined' && sbClient && LiveData.available !== false && !(c && c.failed >= RAID_READ_TRIES) ? 'wait' : 'no'; }
function raidClaimKey(def, c, gen, inst){ return def.id + ':' + c + (gen ? ':g' + gen : '') + (inst > 1 ? ':i' + inst : ''); }
function grantRaidShards(raidId, n){
  if(!raidId || !(n > 0)) return 0;
  myCurrencies.raidShards = Object.assign({}, myCurrencies.raidShards || {}); myCurrencies.raidShards[raidId] = raidShardsOf(raidId) + Math.round(n);
  saveCurrencies(); return Math.round(n);
}
function raidBossUnit(m, events){
  if(!m || !m.raidFull || m.over || !RAID_BOSS_UNIT_ROUNDS.has(m.round)) return;
  const E = m.engine, P2 = m.players[2], defs = getCardDefs(), id = m.raidBossUnitId;
  if(!id || !defs[id]) return;
  const free = [0, -1, 1, -2, 2, -3, 3].find(sl=> !E.allBoardCards(P2).some(c=> c.slot === sl && c.hp > 0));
  if(free == null) return;
  const ev = []; E.debugSpawnCard(m.players, m.sideOf, 2, id, free, m.stats, ev);
  const c = E.allBoardCards(P2).filter(x=> x.defId === id).sort((a, b)=> b.uid - a.uid)[0]; if(!c) return;
  c.bossUnit = true;
  const bonus = Math.max(0, m.raidBossHpBonus | 0); if(bonus){ c.hp += bonus; c.maxHp = (c.maxHp || c.hp - bonus) + bonus; c.bossHpBonus = bonus; }
  (events || []).push(...ev, {type:'raidBossUnit', defId:id, uid:c.uid, hp:c.hp, bonus});
}
function tutorialRewardIds(forGrant){ if(TUTORIAL_FACTION_REWARDS) return tutorialFactionRewards(1, forGrant);
  const cfg = (typeof tutorialCfg!=='undefined' && tutorialCfg) || STARTER_CFG_DEFAULT; const later = new Set(Object.values(tutorialRewards2Cfg()).flat());
  return (Array.isArray(cfg.rewards) ? cfg.rewards : STARTER_CFG_DEFAULT.rewards).filter(id=> getCardDefs()[id] && !later.has(id) && !TUTORIAL_REWARD_RETIRED.has(id)); }
function pl1FactionPool(key){
  const defs = getCardDefs(), arch = PL1_FACTION_ARCH[key];
  return Object.keys(defs).filter(id=>{ const d = defs[id]; return d && d.art && !d.token && !d.test && !d.hero && (d.archetypes||[]).includes(arch); });
}
function resolveFactionChoice(pick){
  { const el0 = document.getElementById('factionScreen'); if(el0 && (el0.hidden || el0.classList.contains('fs-zoom')) && matchState && matchState.mode === 'tutorial') return; }
  noteTutorialProgress({level:1, faction:pick, pickedAt:Date.now()});
  if(factionCountdownTimer){ clearInterval(factionCountdownTimer); clearTimeout(factionCountdownTimer); factionCountdownTimer = null; }
  saveFactionChoice(pick);
  const el = document.getElementById('factionScreen');
  saveTutorialStage(1);
  const hide = ()=>{ if(el){ el.hidden = true; el.classList.remove('fs-zoom'); el.removeAttribute('data-a11y-skip'); } };
  const start = ()=>{ beginTutorialStage(1); fadeInBattlefield(); };
  let fx = false;
  if(el && !el.hidden && !reducedMotion()){ try{ factionToBattleFx(pick, el, hide); fx = true; }catch(e){} }
  if(!fx) hide();
  start();
}
function guidedStepText(st){ return (tutorialCfg.steps && tutorialCfg.steps[st.id]) || st.text; }
function tutorialLevel0Def(id){
  const d = getCardDefs()[id], b = copyBaseDef(id) || d; if(!d || !b || (b.attack == null && b.health == null)) return null;
  const base = cardBaseLevel(b), lvl = Number.isFinite(d.level) ? d.level : base, ls = b.levelSkills || d.levelSkills || {}, fx = Object.assign({}, d.effects || {});
  let later = 0; Object.keys(ls).map(Number).filter(k=> k > 0).forEach(k=> Object.keys(ls[k] || {}).forEach(x=>{ if(x in fx){ delete fx[x]; later++; } }));
  ['hatchling', 'regen'].forEach(x=>{ if(x in fx){ delete fx[x]; later++; } });
  if(lvl <= 0 && !later) return null;
  const st0 = statsAtLevel(b, 0), o = Object.assign({}, d, {id: id + '~tut0', derivedFrom: id, attack: st0.attack, health: st0.health, level: 0, baseLevel: base, effects: fx, locked: false});
  delete o.socketGem; delete o.enchant; if(base > 0) o.hatchling = true; return o; }
function grantTutorialSeriesRewardsPreview(pick){ return tutorialRewardIds(); }
function grantTutorialSeriesRewards(pick){
  const rewardIds = tutorialRewardIds(true);
  rewardIds.forEach(id=> unlockCardForPlayer(id, 'tutorialReward'));
  return rewardIds;
}
function babyCopyLevel0(id){
  try{ if(!copyModelOn()) return; const d = copyBaseDef(id); if(!isBabyLevelDef(d)) return;
    const a = myCardCopies[id] || [], c = a[a.length - 1]; if(!c) return;
    c.level = 0; c.lv0 = 1; if(cardBaseLevel(d) > 0) c.hatch = 1;
    tutorialHatchlingIfAllZero(id); saveCardCopies(); }catch(e){}
}
function roadLevelIntroSteps(){ const S = ROAD_LEVEL_CURVE.enemySchedule; return Object.keys(S.intro).map(Number).sort((a, b)=> a - b).map(L=> [L, S.intro[L]]); }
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
function startConquestMatch(mapId, nodeKey, opts){
  if(expeditionGuardStart(()=> startConquestMatch(mapId, nodeKey, opts))) return false;
  let found = findConquestNode(mapId, nodeKey); if(!found) return false;
  const c13Test = c13NodeIsAdminTest(mapId); if(c13Test){ if(!c13AdminOn()) return false; if(!(opts && opts.skipEnergyCost)) opts = Object.assign({}, opts, {skipEnergyCost: true}); }
  { const dm = CONQUEST_MAPS.find(m=> m.id === mapId);
    if(isDailyDungeonMap(dm) && found.node.floor && !(opts && opts.skipEnergyCost)){ const at = dungeonFloorProgress(dm).done + 1;
      if(found.node.floor > at){ const nn = dm.nodes.find(n=> n.floor === at); if(nn){ nodeKey = nn.key; found = findConquestNode(mapId, nodeKey) || found; } } } }
  const {node} = found;
  { const amap = CONQUEST_MAPS.find(m=> m.id === mapId);
    if(!(opts && opts.noAmbush) && ambushShouldTrigger(amap, node)){ runAmbush(amap, nodeKey); return true; }
      }
  if(node.kind==='tutorial'){ if(!loadFactionChoice()) showFactionScreen(); else if(!loadTutorialDone()) beginTutorialStage(1); else if(node.stage === 2) beginTutorialStage(2, loadTutorial2Done() ? {replay:true} : undefined); else beginTutorialStage(1, {replay:true}); return true; }
  const refPlaySet = (opts && opts.refSet === 'my') ? null   : (opts && opts.refSet) || (refPlayActive() ? refPlayPrefs().set : null);
  let refPlay = null; if(refPlaySet){ try{ refPlay = refSetFor(refPlaySet, mapId, node); }catch(e){ refPlay = null; } }
  if(refPlay && !(opts && opts.skipEnergyCost)) opts = Object.assign({}, opts, {skipEnergyCost: true});
  if(!refPlay && !deckSizeOkOrWarn()) return false;
  const battleMode = (opts && opts.battleMode) || node.battleMode || CONQUEST_DEFAULT_MODE;
  if(node.dialogue && DIALOGUES[node.dialogue]) setTimeout(()=> playDialogue(node.dialogue), 3200);
  const dungeonEntry = !(opts && opts.skipEnergyCost) && isDailyDungeonMap(CONQUEST_MAPS.find(m=> m.id === mapId));
  if(dungeonEntry && !dungeonGateOk(mapId)){ try{ SoundKit.deny && SoundKit.deny(); }catch(e){} showToast('🗝️ ' + dungeonNoKeysText(), 'warn'); return false; }
  if(storyBossStage(mapId, nodeKey, node, opts)) return true;
  const towerReplay = !!node.tower && towerFloorCleared(node); let towerEnergyPaid = 0, energyPaid = 0, isFreeRetry = false;
  if(!(opts && opts.skipEnergyCost) && !towerReplay){
    const cost = fightEnergyCost(mapId, node); isFreeRetry = !cost;
    if(cost && !spendEnergy(cost)){
      energyShortToast(cost);
      return false;
    }
    energyPaid = cost;
    if(node.tower) towerEnergyPaid = cost; else bumpQuestCounter('energyConquest', cost);
  }
  if(storyFightScriptId(mapId, node) && loadTutorialDone() && !loadDialogueFlags()['boss:'+mapId+':'+nodeKey]){
    setDialogueFlag('boss:'+mapId+':'+nodeKey, true);
    setTimeout(()=>{ try{ const id = storyFightScriptId(mapId, node); if(id) playDialogue(id); }catch(e){} }, 3200);
  }
  const dungeonKeyStaked = dungeonEntry && dungeonStakeKey(mapId);
  if(dungeonKeyStaked){ showToast(TX('toast.dungeon-key-used', {n: dungeonTicketsLeft()}), 'ok'); try{ refreshTopbarDungeonKey(currentTab); }catch(e){} }
  try{ if(!c13Test) noteMapEnteredForReveal(mapId); }catch(e){}
  const fightSession = takeFightTicket('conquest', mapId + ':' + nodeKey);
  matchDefsOverlay = {}; const levelledDeck = levelledEnemyDeck(node, node.deck); matchLeaderGrantMap = prepareLeaderGrants(node);
  const myOwnedDeck = refPlay ? refPartsDeck(refPlay.parts, referenceBaseDefs(), matchDefsOverlay) : ownedDeckForMatch(myDeckCounts);
  if(refPlay) invalidateCardDefs(true);
  const aiLevel = cpuAiLevelForNode(mapId, node);
  const engine = makeSimEngine(getCardDefs(), nextMatchRng(), {recordEvents:true, battleMode, rules: fightRules(mapId, node), aiLevel});
  const sideOf = id=> id===1?'A':'B';
  const refBramble = refPlay && refPlay.bramble && CHARACTER_DEFS[refPlay.bramble] ? brambleChar(castleLeveled(CHARACTER_DEFS[refPlay.bramble], castleLevelOf(refPlay.bramble))) : null;
  const myCharacter = refBramble || earlyHomeBramble(node, myCastleDef());
  const enemyCharacter = skirmishCastle(node).character;
  let myDeck = myOwnedDeck, enemyDeck = levelledDeck, myGlad = null, enemyGlad = null;
  if(battleMode==='gladiator'){
    myGlad = refPlay ? pickGladiatorLeader(refPlay.deck, refPlay.leader) : pickGladiatorLeader(myDeckCounts, matchLeaderId());
    const myGladDef = myGlad && getCardDefs()[myGlad.defId];
    enemyGlad = pickGladiatorLeader(node.deck, null, myGladDef ? gladiatorPower(myGladDef) : null);
    if(myGlad && myGlad.fromDeck) myDeck = minusOne(myDeck, myGlad.defId);
    if(enemyGlad && enemyGlad.fromDeck) enemyDeck = minusOne(enemyDeck, enemyGlad.defId);
  }
  const players = {
    1: engine.newPlayer(1, myDeck, myCharacter),
    2: engine.newPlayer(2, enemyDeck, enemyCharacter),
  };
  if(battleMode!=='gladiator') applySkirmishSetup(players, node);
  const deckTotals = {1: players[1].deck.length, 2: players[2].deck.length};
  const stats = {};
  if(battleMode==='gladiator'){
    if(myGlad) engine.placeGladiatorLeader(players, sideOf, 1, myGlad.defId, stats, []);
    if(enemyGlad) engine.placeGladiatorLeader(players, sideOf, 2, enemyGlad.defId, stats, []);
  }
  engine.draw(players[1], 3, 'A', stats, []);
  engine.draw(players[2], 3, 'B', stats, []);
  try{ if(wildpathsOpen()) applyWildpathPerks(engine, players[1], stats); }catch(e){}
  if(node.floor > 1 && !node.tower) players[2].perks = Object.assign({}, players[2].perks || {}, {floorPct: (node.floor - 1) * ENDLESS_FLOOR_CURVE.floorPct});
  if(node.rules && node.rules.actions > 1 && engine.applySecondPlayerBonus) engine.applySecondPlayerBonus(players[2], 'B', stats, []);
  storyBeforeFight();
  matchState = {engine, players, sideOf, stats, over:false, winner:0, selectedUid:null, log:[], round:1, resolving:false,
    mode:'conquest', active:1, turnDone:{1:false,2:false}, awaitingPass:false, deckTotals, speedMult:1, aiLevel,
    conquestNode:{mapId, nodeId:nodeKey, kind:node.kind, name:node.name},
    fightSession, transcript: [], dungeonKeyStaked: !!dungeonKeyStaked,
    towerReplay, towerEnergyPaid, freeRetry: isFreeRetry || undefined,
    energyPaid,
    battleMode,
    gladiatorLeaderDefs: battleMode==='gladiator' ? {1: myGlad && myGlad.defId, 2: enemyGlad && enemyGlad.defId} : null,
    leaderDefId: battleMode==='gladiator' ? null : refPlay ? (refPlay.leader && getCardDefs()[refPlay.leader] ? refPlay.leader : null)   : matchLeaderId(),
    leaderUid: battleMode==='gladiator' && players[1].gladiatorLeaderUid!=null ? players[1].gladiatorLeaderUid : null};
  if(c13Test) matchState.adminTest = true;
  else { conquestSelectedMap = mapId; conquestSelectedNodeKey = nodeKey; rememberLastMap(mapId, nodeKey); }
  if(refPlay){ matchState.adminTest = true; matchState.refDeck = {set: refPlay.set, label: refPlay.multi ? refPlay.label : refSetLabelTX(refPlay.set), mapNo: refPlay.mapNo, level: refPlay.level, pick: refPlay.pick || null};
      }
  if(node.kind === 'dungeon'){ const cfg = dungeonConfig(node), waves = dungeonWaves(node); matchState.dungeon = {cfg, waves, wave:0, startRound:1};
    players[2].hq.maxHp = waves[0].hp; players[2].hq.hp = waves[0].hp; players[2].hq.shield = waves[0].shield || 0; players[2].hq.maxShield = players[2].hq.shield; }
  if(currentTab !== 'play'){ playSubTab = 'conquest'; switchTab('play'); } else renderPlay();
  if(!(opts && opts.noOpener)) try{ showVersusOpener(found.map || CONQUEST_MAPS.find(x=> x.id===mapId), node, myCharacter, enemyCharacter); }catch(e){}
  return true;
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
function eng35Lib(){ return (typeof BramblewoodSkillParams !== 'undefined' && BramblewoodSkillParams) || null; }
function ms1Act(){ return ensureGroup("admin").then(()=> ms1Act.apply(this, arguments)); }
function ui29Load(k){ try{ const o = JSON.parse(localStorage.getItem(k) || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; }catch(e){ return {}; } }
function ui29OpenPackEditor(){ return ensureGroup("admin").then(()=> ui29OpenPackEditor.apply(this, arguments)); }
function ui14OpenerHold(map, node, isBoss, isElite, lair){
  const key = (map ? map.id : '') + ':' + (node && node.key), now = Date.now(), last = showVersusOpener.last;
  const repeat = !!(last && last.key === key && now - last.t < 5*60*1000); showVersusOpener.last = {key, t: now}; ui14OpenerHold.repeat = repeat;
  return repeat ? 1200 : lair ? 5000 : isBoss ? 4200 : isElite ? 3800 : 3400;
}
function sbMissMult(d, cfg){ const e = (d && d.effects) || {}, m = cfg.missMult == null ? 1.5 : cfg.missMult; const by = (typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget.MISS_MULT_BY) || {}; let x = 1; (cfg.halfMiss || SB_HALF_MISS).forEach(k=>{ if(e[k]) x *= (by[k] != null ? by[k] : m); }); return x; }
function fxlReset(){ fxlRequest(()=>{ fxlBuildStage(); renderPlay(); }); }
function packEditorExtrasEdit(){ return ensureGroup("admin").then(()=> packEditorExtrasEdit.apply(this, arguments)); }
function packsetSetCut(){ return ensureGroup("admin").then(()=> packsetSetCut.apply(this, arguments)); }
function packsetSkirmishIds(){ return ensureGroup("admin").then(()=> packsetSkirmishIds.apply(this, arguments)); }
function ui17Net(){ const w = typeof window !== 'undefined' ? window : globalThis; return w.__ui17Net || (w.__ui17Net = {req:0, err:0, last:null}); }
function ownedCopiesOf(id){
  const d = getCardDefs()[id]; if(!d) return 0; if(id === HERO_ID) return 1;
  const n = (myCardCopies[id]||[]).length; return Math.max(n, ((myUnlockedCardIds && myUnlockedCardIds.has(id)) || id === 'wandering-traveller') ? 1 : 0);
}
function deckCopyLimit(id, defs){
  defs = defs || getCardDefs(); const d = defs[id]; if(!d) return 0;
  return Math.max(0, Math.min(maxCopiesForRarity(((defs[editionRootId(d)] || d).rarity)), maxCopiesForRarity(d.rarity), ownedCopiesOf(id)));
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
function castleCharOf(m, pid){
  const pl = m.players[pid];
  const ldId = m.battleMode==='gladiator' && m.gladiatorLeaderDefs && m.gladiatorLeaderDefs[pid];
  const d = ldId && getCardDefs()[ldId];
  if(!d) return pl.character;
  return {...d, id:'gladiator-leader-'+pid, name:`👑 ${d.name} (Leader)`};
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
function pl2RibbonFromAttr(m, side, pct){
  const was = m && m._ribPct ? m._ribPct[side] : null; if(was == null || Math.abs(was - pct) < .05) return '';
  if(!m._ribSweep){ m._ribSweep = true; requestAnimationFrame(()=>{ m._ribSweep = false; if(matchState !== m) return;
    document.querySelectorAll('.bf-hp-fill[data-pl2from]').forEach(f=>{ const rib = f.closest('[data-hpribbon]'), sd = rib && rib.getAttribute('data-hpribbon'); if(!sd) return;
      const from = Number(f.getAttribute('data-pl2from')); f.removeAttribute('data-pl2from');
      const hq = m.players[sd === 'A' ? 1 : 2].hq, hp = m.resolving && m.displayHqHp && m.displayHqHp[sd] != null ? m.displayHqHp[sd] : Math.max(0, hq.hp);
      const to = hq.maxHp > 0 ? Math.max(0, Math.min(100, hp / hq.maxHp * 100)) : 0; f.dataset.pl2pct = from.toFixed(2);
      pl2RibbonFill(rib, f, sd, to, from); const n = rib.querySelector('.bf-hp-num'); if(n) pl2RibbonNum(n, sd, null, Math.max(0, hp), hq.maxHp); }); }); }
  return ` data-pl2from="${was.toFixed(2)}"`;
}
function isSlotMatch(m){ const bm = m && (m.battleMode || (m.engine && m.engine.battleMode)); return !!(bm==='open' || bm==='gladiator'); }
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
function speedStepsFor(p){
  if(p && p.admin) return [1, 1.5, 2, 3, 4, 5, 6, 0.5];
  const out = [1];
  try{
    if(p && (p.skirmWon && p.skirmWon(SPEED_15_MAP) || p.cleared && p.cleared(SPEED_15_MAP))) out.push(1.5);
    if(p && (p.cleared && p.cleared(SPEED_2X_MAP))) out.push(2);
    SPEED_GATES.forEach(g=>{ if(p && p.cleared && p.cleared(g.map)) out.push(g.speed); });
  }catch(e){}
  try{ if(p && p.cleared && p.cleared(SPEED_05_MAP)) out.push(0.5); }catch(e){}
  if(out.includes(6)) return [1, 1.5, 3, 6, 0.5].filter(x=> x === 1 || out.includes(x));
  return out.includes(5) ? out.filter(x=> x !== 4) : out;
}
function keptSpeed(){ if(!speedKeeps()) return 0; try{ return +localStorage.getItem(SPEED_KEEP_KEY) || 0; }catch(e){ return 0; } }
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
function rzSync(){
  const m = matchState; if(!rzActive(m)) return;
  const bf = document.getElementById('battlefieldEl'); if(!bf) return;
  if(!m._rz){ m._rz = {z: 1, tx: 0, ty: 0, max: 1, lo: 1, touched: false}; }
  const s = m._rz, g = rzGeom(m); if(!g) return;
  s.max = g.zmax; s.lo = g.lo; const usable = rzUsable(g);
  bf.classList.toggle('rz-on', usable); rzWire(bf);
  let b = bf.querySelector(':scope > .rz-btn');
  if(usable && !b){ b = document.createElement('button'); b.type = 'button'; b.className = 'rz-btn'; b.innerHTML = '<span class="rz-i rz-i-in" aria-hidden="true">🔍</span><span class="rz-i rz-i-out" aria-hidden="true">🔎</span>';
    b.addEventListener('click', ev=>{ ev.stopPropagation(); const mm = matchState; if(rzActive(mm)) rzToggle(mm); }); bf.appendChild(b); }
  else if(!usable && b){ b.remove(); b = null; }
  const back = rzBackRow(m), widen = !!back && s.back === 0 && !s.gesture; s.back = back;
  const fitZ = usable ? g.zmax : g.lo;
  if(widen && s.z > fitZ + 0.001){ rzTo(m, rzFocus(g, fitZ), RZ_BACK_MS); return; }
  const easing = s.twUntil > performance.now();
  if(!usable){ if(!easing && !s.gesture){ Object.assign(s, rzOutView(g)); rzWrite(m); } return; }
  if((s.z > 1.001 || g.lo !== 1) && s.opened && !s.gesture && !easing){ const c = rzClamp(g, s.z, s.tx, s.ty);
    if(Math.abs(c.z - s.z) > 0.02) rzTo(m, c, RZ_MS); else { s.z = c.z; s.tx = c.tx; s.ty = c.ty; } }
  rzWrite(m);
  if(!s.opened){ s.opened = true; clearTimeout(m._rzOpenT);
    const wide = m.raidFull && !reducedMotion() && fxLevel() !== 'none';
    if(wide){ const z0 = RZ_RAID_START; Object.assign(s, rzClamp(Object.assign({}, g, {lo: z0}), z0, 0, 0)); s.twUntil = performance.now() + RZ_OPEN_DELAY + 200; rzWrite(m); }
    m._rzOpenT = setTimeout(()=>{ if(matchState !== m || !rzActive(m) || s.touched || s.gesture) return; const g2 = rzGeom(m); if(g2 && rzUsable(g2)){ s.max = g2.zmax; rzTo(m, rzFocus(g2, rzOpenZ(g2)), wide ? RZ_RAID_IN_MS : 900); } }, RZ_OPEN_DELAY); }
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
function fogOn(m){ try{
  if(!m || m.over || m.mode === 'pc'   || m.raidFull || m.mode === 'tutorial') return false;
  if(!isSlotMatch(m)) return false;
  const r = matchFieldRules(m); return !!(r && r.fogOfWar);
}catch(e){ return false; } }
function vis3ShieldHTML(c, amt){
  const n = amt != null ? amt : vis3ShieldAmount(c); if(!(n > 0)) return '';
  return `<span class="ab-unit-shield is-live${n === 1 ? ' is-one' : ''}" data-shield="${n}" title="Shield: ${n} temporary Health, spent before its Health">${iconHTML('shield', '💠')}<b class="shield-n">${n}</b></span>`;
}
function holdFrameSync(){ const m = matchState, on = bountyHoldingNow() && isSlotMatch(m) && !m.raidFull && !m.coop; if(on === holdFrame) return; holdFrame = on; if(on) holdFrameIn(); else fitBattlefieldZoom(); }
function holdFrameIn(){
  const inner = document.getElementById('battlefieldInner'), bf = document.getElementById('battlefieldEl'), row = ownRowEl(matchState); if(!inner || !bf || !row) return;
  const was = inner.style.transform, wasT = inner.style.transition; inner.style.transition = 'none'; inner.style.transform = '';
  const f = bf.getBoundingClientRect(), i = inner.getBoundingClientRect(), mid = i.left + i.width / 2, xs = [...row.querySelectorAll('.slot-target, .board-card[data-uid]')].map(e=> e.getBoundingClientRect());
  const pad = 6, a = Math.min(...xs.map(r=> r.left)) - mid, b = Math.max(...xs.map(r=> r.right)) - mid, lo = f.left + pad - mid, hi = f.right - pad - mid, S = battlefieldScale || 1, at = battlefieldLeanX + battlefieldPanX;
  const z = Math.min(S, (hi - lo) / (b - a)), x = Math.max(lo - a * z, Math.min(hi - b * z, at));
  inner.style.transform = was; void inner.offsetWidth; inner.style.transition = wasT;
  if(!xs.length || (Math.abs(z - S) < 0.002 && Math.abs(x - at) < 0.5)) return;
  battlefieldCenterY += inner.offsetHeight * (S - z) / 2; battlefieldScale = z; battlefieldLeanX = x; battlefieldPanX = 0; battlefieldPanLo = Math.min(battlefieldPanLo, x); battlefieldPanHi = Math.max(battlefieldPanHi, x);
  inner.style.transition = 'transform .16s ease-out'; applyBattlefieldTransform(); clearTimeout(holdFrameIn._t); holdFrameIn._t = setTimeout(()=>{ inner.style.transition = ''; }, 200);
}
function syncBountyHolding(){
  if(bountySyncQueued) return; bountySyncQueued = true;
  requestAnimationFrame(()=>{ bountySyncQueued = false; document.body.classList.toggle('bw-holding', bountyHoldingNow()); try{ evoSyncTargets(); }catch(e){} try{ holdFrameSync(); }catch(e){} });
}
function evoSyncTargets(){
  const m = matchState, h = m ? evoHandCard(m, evoHeldHandUid()) : null, d = h && getCardDefs()[h.defId];
  const on = !!(d && isEvoluteCardApp(d) && !m.awaitingPass); document.body.classList.toggle('bw-evo-holding', on);
  const want = new Set(on ? evoLegalBaseUids(m, h.defId).map(String) : []);
  document.querySelectorAll('.board-card.evo-target').forEach(el=>{ if(!want.has(el.getAttribute('data-uid'))) el.classList.remove('evo-target'); });
  want.forEach(u=>{ const el = boardCardEl(Number(u)); if(el) el.classList.add('evo-target'); });
}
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
function eng23ActsOn(m){ return !!(m && m.engine && m.engine.feedBramble && !m.coop && m.mode !== 'liveRanked' && !m.over); }
function mapsPassed(){ try{ const prog = loadConquestProgress(); let hi = -1; mainConquestMaps().forEach((m, i)=>{ const k = mapRewardNodeKey(m); if(k && (prog.completed||[]).includes(conquestNodeId(m.id, k))) hi = i; }); return hi; }catch(e){ return -1; } }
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
function centreFieldInFs(){
  if(_fsCentreRaf) return;
  _fsCentreRaf = requestAnimationFrame(()=>{
    _fsCentreRaf = 0;
    const wrap = document.getElementById('appWrap'), bf = document.getElementById('battlefieldEl');
    const fs = document.documentElement.classList.contains('is-fs');
    if(!wrap) return;
    const desk = !fs && window.innerWidth >= 900 && !!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches);
    document.documentElement.classList.toggle('is-desk-centre', desk && !!bf && wrap.classList.contains('in-match'));
    const gm = !!(matchState && matchState.coop && bf && wrap.classList.contains('in-match') && window.innerWidth > 700);
    wrap.classList.toggle('gd-match', gm);
    if(!gm) wrap.style.removeProperty('--gd-k');
    else {
      const pad0 = parseFloat(wrap.style.getPropertyValue('--fs-shift')) || 0, wr0 = wrap.getBoundingClientRect();
      let bottom0 = 0; for(const ch of wrap.children){ const cr = ch.getBoundingClientRect(); if(cr.height > 0) bottom0 = Math.max(bottom0, cr.bottom); }
      const contentH0 = (bottom0 - wr0.top) - pad0, room = window.innerHeight - Math.max(0, wr0.top + window.scrollY) - 16;
      const kMax = (fs || desk) && window.innerWidth >= 1200 ? RES3_FIT_MAX : 1;
      const k0 = parseFloat(wrap.style.getPropertyValue('--gd-k')) || 1, k1 = Math.max(0.55, Math.min(kMax, k0 * room / Math.max(1, contentH0)));
      if(Math.abs(k1 - k0) > 0.015 && (centreFieldInFs._gdN = (centreFieldInFs._gdN || 0) + 1) < 12){ wrap.style.setProperty('--gd-k', k1.toFixed(3)); centreFieldInFs._gdMoved = true; requestAnimationFrame(()=> centreFieldInFs()); return; }
      centreFieldInFs._gdN = 0;
      if(centreFieldInFs._gdMoved){ centreFieldInFs._gdMoved = false; try{ fitBattlefieldZoom(); }catch(e){} }
      wrap.style.removeProperty('--res3-fit');
    }
    if(!(fs || desk) || !bf || !wrap.classList.contains('in-match')){ wrap.style.removeProperty('--fs-shift'); wrap.style.removeProperty('--res3-fit'); return; }
    if(!desk) wrap.style.removeProperty('--res3-fit');
    const pad = parseFloat(wrap.style.getPropertyValue('--fs-shift')) || 0;
    const vh = window.innerHeight;
    const wr = wrap.getBoundingClientRect(), r = bf.getBoundingClientRect();
    const centre = (r.top - wr.top) - pad + r.height / 2;
    let bottom = 0; for(const ch of wrap.children){ const cr = ch.getBoundingClientRect(); if(cr.height > 0) bottom = Math.max(bottom, cr.bottom); }
    const contentH = (bottom - wr.top) - pad;
    if(desk && window.innerWidth >= 1200 && !gm){
      const s0 = parseFloat(wrap.style.getPropertyValue('--res3-fit')) || 1, s1 = Math.max(1, Math.min(RES3_FIT_MAX, s0 * (vh - 44  ) / Math.max(1, contentH)));
      if(Math.abs(s1 - s0) > 0.015 && (centreFieldInFs._fitN = (centreFieldInFs._fitN || 0) + 1) < 12){ wrap.style.setProperty('--res3-fit', s1.toFixed(3)); requestAnimationFrame(()=> centreFieldInFs()); return; }
      centreFieldInFs._fitN = 0;
    }
    const spare = Math.max(0, vh - contentH);
    const want = Math.round(Math.min(spare, Math.max(0, vh / 2 - centre)));
    if(Math.abs(want - pad) > 1) wrap.style.setProperty('--fs-shift', want + 'px');
    if(fs && contentH > vh) window.scrollTo({top: Math.max(0, wr.top + window.scrollY + centre - vh / 2), behavior: 'auto'});
  });
}
function deckFaceHTML(p){ const n = (p.deck||[]).length, t = escapeAttr(TX('ui.bt3-deck-n', {n}));
  return n ? `<div class="ico deck-back-mark">🌰</div><b class="deck-n" title="${t}" aria-label="${t}">${n}</b>` : `<div class="deck-empty-label">Deck<br>Empty</div>`; }
function renderHUD(){
  const m = matchState; if(!m) return;
  try{ updateEnemyHandCount(m); }catch(e){}
  const me = m.players[viewerHandPid(m)];
  const el = document.querySelector('#view-play .hud');
  if(el) el.innerHTML = `
    ${m.mode==='pc'?`<span class="turn-banner">🎮 Player ${activePlayerId(m)}'s turn to plan</span>`:''}
    <!-- 2026-09-22: in-match Gold pill retired, mirrors the same removal in renderMatchUI's own
         template above — see that copy's comment for the full why. -->
    <!-- 2026-09-30: zero-value pills hidden entirely now, mirrors renderMatchUI's own copy above
         — see that copy's comment for the full why. -->
    ${itemsHudHTML(m)}
    ${bloom2HugePill(m, me)}
    ${(()=>{ const n = m && m.engine && m.engine.actionsPerTurn ? m.engine.actionsPerTurn() : 1; if(n <= 1) return ''; const used = me.playedThisTurn ? n : (me.playsTurn === (m.round||1) - 1 ? (me.playsThisTurn||0) : 0); return `<span class="hud-pill plays-pill" title="Actions per turn: you may play ${n} cards a turn">▶ ${Math.max(0, n - used)}/${n} plays</span>`; })()}
    ${eng23BrambleActsHTML(m)  }
    `;
  wireHudChrome();
  renderFieldResources(m);
  updateHqHpDisplay('A'); updateHqHpDisplay('B');
}
function atkGlyphOf(d){ const k = atkElementOf(d); return k ? ATK_ELEM_GLYPH[k] : '⚔'; }
function pl2BounceAfterRedraw(snap, rows){
  if(!snap || !snap.size) return;
  try{ rows.forEach(row=>{ if(!row) return; row.querySelectorAll('.board-card[data-uid]').forEach(el=>{ const s = snap.get(el.getAttribute('data-uid')); if(!s) return;
    if(el.matches('.is-entering, .falling, .ghost-preview')) return;
    [['.stats .atk', s.atk, true], ['.stats .hp', s.hp, false]].forEach(([sel, was, any])=>{ const p = el.querySelector(sel); if(!p || was == null) return;
      const now = pl2StatNum(p); if(now == null || now === was || (!any && now < was)) return;
      const html = p.innerHTML; const t = document.createElement('span'); t.innerHTML = html;
      const tn = [...p.childNodes].reverse().find(n=> n.nodeType === 3 && /\d/.test(n.nodeValue)); const sp = p.querySelector('.amend-up, .amend-down');
      if(sp) sp.textContent = String(was); else if(tn) tn.nodeValue = String(was); else return;
      pl2SetStat(p, html, {any}); }); }); }); }catch(e){}
}
function leafPuff(el, glyphsIn){
  if(!el || !hasGsap()) return;
  const r = el.getBoundingClientRect();
  const glyphs = glyphsIn || ['🍂','🍃','🍂','·','·','🍁'];
  const ps = []; for(let i = 0; i < 7; i++){ const p = document.createElement('span'); p.className = 'leaf-puff'; p.textContent = glyphs[i % glyphs.length]; p.setAttribute('aria-hidden','true'); p.style.opacity = '1'; document.body.appendChild(p); ps.push(fxShown(p)); }
  fix3GsapPrime(ps);
  for(let i = 0; i < 7; i++){
    const p = ps[i];
    const x = r.left + r.width*(0.2 + Math.random()*0.6), y = r.top + r.height*(0.55 + Math.random()*0.35);
    gsap.set(p, {x, y, opacity:1, scale:.6 + Math.random()*.5, rotation:Math.random()*360});
    gsap.to(p, {x:`+=${(Math.random()*2 - 1)*60}`, y:`-=${20 + Math.random()*40}`, rotation:`+=${Math.random()*240 - 120}`, duration:.24 + Math.random()*.06, ease:'power2.out'});
    gsap.to(p, {y:`+=${26 + Math.random()*20}`, opacity:0, duration:.25, delay:.24 + Math.random()*.06, ease:'power1.in', onComplete:()=> p.remove()});
  }
}
function leaderThroneVfx(uid, opts){
  opts = opts || {};
  const landed = !!(opts.fromHand || opts.landed);
  const el = (uid && uid.nodeType) ? uid : boardCardEl(uid); if(!el) return;
  { const k = String((uid && uid.nodeType) ? uid.getAttribute('data-uid') : uid), now = performance.now(); leaderThroneVfx.seen = leaderThroneVfx.seen || {}; const live = leaderThroneVfx.live = leaderThroneVfx.live || {};
    if(now - (leaderThroneVfx.seen[k] || -1e9) < 3000 || (live[k] && live[k].isConnected)) return; leaderThroneVfx.seen[k] = now; }
  noteMatchFx(fxAtLeast('med') && hasGsap() && !reducedMotion() ? LEADER_THRONE_WAIT_MS : 500);
  const enemy = !!opts.enemy;
  const defs = getCardDefs(), defId = opts.defId || (el.getAttribute('data-defid') || ((el.querySelector('[data-defid]') || {}).getAttribute ? el.querySelector('[data-defid]').getAttribute('data-defid') : null)), def = defs[defId] || {};
  const uidKey0 = (uid && uid.nodeType) ? uid.getAttribute('data-uid') : uid, rc = matchState && matchState.replayCards && matchState.replayCards[uidKey0];
  const hp = (rc && rc.maxHp) || def.health || 0, big = hp >= 20 || RARITY_TIER_BANDS.indexOf(def.rarity || 'common') >= RARITY_TIER_BANDS.indexOf('legendary');
  try{ SoundKit.leaderSlam && SoundKit.leaderSlam(enemy); if(enemy){ SoundKit.castleCollapse && SoundKit.castleCollapse(); } else setTimeout(()=>{ try{ SoundKit.leaderFanfare(); }catch(e){} }, 160); }catch(e){}
  vis5LeaderSlam(def, enemy, null, el);
  try{ if(window.FX && FX.V && FX.V.leaderArrive) FX.V.leaderArrive(uidKey0, {defId, at: landed ? 60 : 480}); }catch(e){}
  if(!fxAtLeast('med') || !hasGsap() || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  const r = el.getBoundingClientRect();
  if(!landed){ const t0 = el.querySelector('.card-tile'); if(t0) gsap.fromTo(t0, {y: enemy ? -90 : -70, scale:1.25, opacity:.2}, {y:0, scale:1, opacity:1, duration:.42, ease:'power3.in', clearProps:'transform,opacity'}); }
  setTimeout(()=>{ try{ const cur = boardCardEl(uidKey0) || el; if(!cur || !cur.isConnected) return; const q0 = cur.getBoundingClientRect(); if(!q0.width) return;
    document.querySelectorAll('.leader-arrive-ribbon').forEach(x=>{ if(x.dataset.uid === String(uidKey0)) x.remove(); });
    const rb = document.createElement('div'); rb.className = 'leader-arrive-ribbon' + (enemy ? ' is-enemy' : ''); rb.dataset.uid = String(uidKey0); rb.setAttribute('aria-hidden', 'true'); rb.textContent = '👑 Leader';
    document.body.appendChild(rb);
    const at = ()=>{ const c2 = boardCardEl(uidKey0); if(!c2 || !c2.isConnected) return; const q = c2.getBoundingClientRect(); if(!q.width) return; rb.style.left = (q.left + q.width/2) + 'px'; rb.style.top = (q.bottom - 4) + 'px'; };
    at(); gsap.ticker.add(at);
    gsap.timeline({onComplete:()=>{ gsap.ticker.remove(at); rb.remove(); }})
      .fromTo(rb, {xPercent:-50, yPercent:-50, scale:.3, opacity:0}, {scale:1, opacity:1, duration:.26, ease:'back.out(2.6)'})
      .to(rb, {opacity:0, y:8, duration:.45, ease:'power1.in'}, '+=1.15'); }catch(e){} }, landed ? 60 : 420);
  setTimeout(()=>{ const cur = boardCardEl(uidKey0) || el; if(!cur || !cur.isConnected) return; const q = cur.getBoundingClientRect(); if(!q.width) return;
    const ring = document.createElement('div'); ring.className = 'leader-ring' + (enemy ? ' is-enemy' : ''); ring.setAttribute('aria-hidden', 'true');
    ring.style.cssText = `left:${q.left + q.width/2}px; top:${q.top + q.height/2}px; width:${q.width}px; height:${q.width}px;`;
    const ring2 = ring.cloneNode(); ring2.classList.add('is-late');
    const flash = document.createElement('div'); flash.className = 'leader-flash' + (enemy ? ' is-enemy' : ''); flash.setAttribute('aria-hidden', 'true');
    flash.style.cssText = `left:${q.left + q.width/2}px; top:${q.top + q.height/2}px; width:${q.width*1.8}px; height:${q.height*1.5}px;`;
    if(vrLook('leaderRing', cur, {enemy})){ ring.style.display = ring2.style.display = flash.style.display = 'none'; leaderBow(cur); }
    document.body.append(flash, ring, ring2); setTimeout(()=>{ ring.remove(); ring2.remove(); flash.remove(); }, 1300);
    try{ SoundKit.pitchChime && SoundKit.pitchChime(); }catch(e){}
    if(big || opts.fromHand) battlefieldShake(Math.max(big ? 0.35 : 0.22, shakeStrengthForArrival(hp)));
  }, landed ? 0 : 420);
  const rm = document.getElementById('rowMine'), re = document.getElementById('rowEnemy'), bfr = (document.querySelector('.battlefield')||el).getBoundingClientRect();
  const midY = (rm && re) ? (re.getBoundingClientRect().bottom + rm.getBoundingClientRect().top)/2 : bfr.top + bfr.height/2;
  const beam = document.createElement('div'); beam.className = 'throne-beam' + (enemy ? ' is-enemy' : ''); beam.setAttribute('aria-hidden','true');
  const reach = enemy ? Math.max(r.height*0.6, midY - Math.max(bfr.top, r.top - r.height*0.6)) : Math.max(r.height*0.6, (r.top + r.height) - midY);
  beam.style.cssText = enemy ? `left:${r.left + r.width/2}px; top:${Math.max(bfr.top, r.top - r.height*0.6)}px; width:${r.width*1.3}px;`
                             : `left:${r.left + r.width/2}px; top:${r.top + r.height}px; width:${r.width*1.3}px;`;
  const crown = document.createElement('div'); crown.className = 'throne-crown' + (enemy ? ' is-enemy' : ''); crown.textContent = '👑'; crown.setAttribute('aria-hidden','true'); try{ if(window.FX && FX.V && FX.V.crownHTML) crown.innerHTML = FX.V.crownHTML(enemy); }catch(e){}
  crown.style.cssText = `left:${r.left + r.width/2}px; top:${r.top}px;`;
  document.body.append(beam, crown); leaderThroneVfx.live[String(uidKey0)] = crown;
  const uidKey = (uid && uid.nodeType) ? uid.getAttribute('data-uid') : uid;
  const follow = ()=>{ const cur = (uidKey != null && boardCardEl(uidKey)) || el; if(!cur || !cur.isConnected) return; const q = cur.getBoundingClientRect(); if(!q.width) return;
    beam.style.left = (q.left + q.width/2) + 'px'; beam.style.top = (enemy ? Math.max(bfr.top, q.top - q.height*0.6) : q.top + q.height) + 'px'; crown.style.left = (q.left + q.width/2) + 'px'; crown.style.top = q.top + 'px'; };
  gsap.ticker.add(follow); setTimeout(()=> gsap.ticker.remove(follow), 2600);
  gsap.timeline({onComplete:()=> beam.remove()})
    .fromTo(beam, {height:0, opacity:0}, {height:reach, opacity:1, duration:.35, ease:'power2.out'})
    .to(beam, {opacity:0, duration:.6, delay:enemy ? .6 : .35, ease:'power1.in'});
  if(enemy){ try{ shakeEl(el); }catch(e){} }
  gsap.timeline({onComplete:()=> crown.remove()})
    .fromTo(crown, {y:-70, opacity:0, scale:1.6}, {y:-14, opacity:1, scale:1, duration:.45, delay:.2, ease:'bounce.out'})
    .to(crown, {y:-30, opacity:0, duration:.5, delay:.5, ease:'power1.in'});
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
function sleep(ms){ return new Promise(r=>setTimeout(r, typeof matchState !== 'undefined' && matchState && matchState.finishing ? 0 : ms)); }
function dayNightOn(m){ return !!(m && m.engine && m.engine.getPhase && m.mode!=='tutorial' && m.mode!=='liveRanked' && m.engine.getPhase()); }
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
function quickLiveFx(e, c){ if(!c || typeof quickNowOf !== 'function') return e; const q = quickNowOf(c, e); return q === !!e.quick ? e : Object.assign({}, e, {quick: q}); }
function phasePillHTML(m){
  const phase = (dayNightOn(m) && matchPhaseMatters(m)) ? m.engine.getPhase() : null; if(!phase) return '';
  const PL = (m.engine && m.engine.getPhaseLen) ? m.engine.getPhaseLen() : 3;
  const zs = (m.engine && m.engine.getZeitStart) ? m.engine.getZeitStart() : null, rr0 = zs != null ? Math.max(0, (m.round||1) - zs) : Math.max(1, m.round||1) - 1;
  const si = (m.engine && m.engine.phaseStepInfo && phase !== 'twilight') ? m.engine.phaseStepInfo(m.round||1) : null;
  const roundInPhase = si ? si.idx : (rr0 % PL) + 1, phaseRounds = si ? si.len : PL;
  const pmode = (m.engine && m.engine.getPhaseMode) ? m.engine.getPhaseMode() : 'cycle', cycling = pmode==='cycle' || pmode==='nightFirst';
  const phName = phase==='night' ? _t('Night') : phase==='twilight' ? 'Twilight' : _t('Day');
  const moon = phase === 'night' && m.engine.moonPhase && matchHasMoonCards(m) ? (MOON_PHASES[m.engine.moonPhase()] || MOON_PHASES[0]) : null;
  const phIco = moon ? moon[0] : phase==='night' ? '🌙' : phase==='twilight' ? '🌆' : '☀️';
  const lines = [cycling ? (si && si.uneven ? VOLCANO_GLOW_TEXT(si.day, si.night) : `Night and Day alternate every ${PL} days.`) : pmode === 'realtime' ? 'Night and Day follow your clock.' : `${phName} all match.`].concat(moon ? [moon[1] + '.'] : [])
    .concat(phase === 'day' && cycling ? ['Draw +1 on Day.'] : []);
  return bfPillHTML('phase-' + phase, phIco, phName, cycling ? `${roundInPhase}/${phaseRounds}` : '', pillTipHTML(phName, lines), (cycling ? `${phName}, round ${roundInPhase} of ${phaseRounds}` : phName) + (moon ? ', ' + moon[1] : ''), phase === 'day' ? null : 'bf:' + phase, phase);
}
function syncTideScene(m){
  m = m || matchState; const bf = document.getElementById('battlefieldEl'); if(!m || !bf) return;
  if(!(m.resolving && m._tideScene)) tideSceneSet(m, tideSceneTarget(m));
  const st = m._tideScene; if(!st) return;
  const el = st.at ? Date.now() - st.at : 1e9, moving = st.from !== st.k && el < TIDE_SCENE_MOVE_MS + TIDE_SCENE_DRY_MS;
  let w = bf.querySelector(':scope > .tide-scene');
  if(st.k === 'none' && !moving){ if(w) w.remove(); delete bf.dataset.tide; return; }
  if(!w){ w = document.createElement('div'); w.className = 'tide-scene'; w.setAttribute('aria-hidden', 'true');
    w.innerHTML = '<div class="tw-wet"></div><div class="tw-sheet"><div class="tw-body"><div class="tw-water"><div class="tw-surf"><i class="tw-caus"></i><i class="tw-caus c2"></i><i class="tw-sheen"></i></div></div>' + tideSwellHTML() + '<i class="tw-edge tw-edge-b"></i><i class="tw-edge"></i></div></div>';
    bf.insertBefore(w, bf.firstChild); }
  const key = st.k + '|' + st.at;
  if(w.dataset.key !== key){
    w.dataset.key = key; w.dataset.k = st.k;
    w.style.setProperty('--tw-from', tideSceneY(st.from) || TIDE_SCENE_Y.none); w.style.setProperty('--tw-to', tideSceneY(st.k));
    w.style.setProperty('--tw-delay', (moving ? -el : -1e6) + 'ms');
    const rising = TIDE_SCENE_RANK[st.k] > TIDE_SCENE_RANK[st.from], flooding = rising && (st.k === 'flow' || st.k === 'high');
    const bw = Math.max(200, bf.clientWidth || 800), ebbDeg = Math.atan(TIDE_EBB_TILT_PX / bw)*180/Math.PI;
    const tilt = flooding ? (st.tilt != null ? st.tilt : tideRiseTilt()) : (rising ? ebbDeg : -ebbDeg);
    w.style.setProperty('--tw-skew', tilt.toFixed(2) + 'deg');
    w.style.setProperty('--tw-origin', tilt >= 0 ? '100% 0' : '0 0');
    w.style.setProperty('--tw-slosh', tideMotionPx(st.k) + 'px');
    w.style.setProperty('--tw-swell', (flooding ? TIDE_ARRIVE_SWELL_BV : TIDE_ARRIVE_SWELL) + 'px');
    w.style.setProperty('--tw-lap', TIDE_EBB_LAP + 'px'); w.style.setProperty('--tw-drift', TIDE_EBB_DRIFT + 'px');
    w.classList.toggle('mv-b', !w.classList.contains('mv-b'));
    w.classList.toggle('is-moving', moving);
    w.classList.toggle('is-rising', moving && flooding);
    w.classList.toggle('is-drying', moving && (st.from === 'flow' || st.from === 'high') && (st.k === 'ebb' || st.k === 'none'));
  }
  bf.dataset.tide = st.k; bf.style.setProperty('--tw-wade-delay', (moving ? -el : -1e6) + 'ms');
  bf.querySelectorAll(TIDE_BOARD_CARDS).forEach(c=>{
    if(c.classList.contains('is-flying') || !c.querySelector('.card-tile')) return;
    const host = c.querySelector(':scope > .float-body') || c;
    if(host.querySelector(':scope > .unit-wet')) return;
    const i = document.createElement('i'); i.className = 'unit-wet'; i.setAttribute('aria-hidden', 'true'); host.appendChild(i); });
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
function tutorialAllyRemarks(m){
  if(!m || m.mode!=='tutorial') return;
  if((m.tutorialStage||1) < 2){
    const foe = m.players[2].hq, me = m.players[1].hq;
    if(!m._toldCheer && !m.over && foe.hp > 0 && foe.hp <= Math.max(2, foe.maxHp * 0.4) && me.hp > foe.hp){ m._toldCheer = true; try{ playDialogue('tut_traveller_cheer'); }catch(e){} }
    return;
  }
  const defs = getCardDefs(), mine = allCardsOnBoard(m.players[1]).filter(c=> c.hp > 0).map(c=> defs[c.defId] || {});
  if(!m._toldFly && mine.some(d=> d.effects && d.effects.flying)){ m._toldFly = true; try{ playDialogue('tut_fly'); }catch(e){} }
  if(!m._toldBoom && mine.some(d=> d.effects && (d.effects.boomerang || d.effects.antiAir))){ m._toldBoom = true; try{ playDialogue('tut_boomerang'); }catch(e){} }
}
function hideCoachTip(){
  dropCoachPhantom();
  tutorialLock = null;
  if(coachShield){ coachShield.remove(); coachShield = null; }
  if(!coachOpen) return;
  clearInterval(coachOpen.tick); coachOpen.el.remove();
  if(coachOpen.tip && coachOpen.tip.id === 'g-combat'){ tutCombatLinesSig = ''; try{ clearFacing(); }catch(e){} }
  if(coachOpen.spot) coachOpen.spot.remove(); if(coachOpen.pointer) coachOpen.pointer.remove();
  const a = coachOpen.anchorEl; if(a) a.classList.remove('coach-anchor','coach-locked');
  document.querySelectorAll('.coach-also').forEach(e=> e.classList.remove('coach-anchor', 'coach-also'));
  if(coachOpen.fadeT) clearTimeout(coachOpen.fadeT);
  document.querySelectorAll('.pitch-nudge').forEach(e=> e.remove());
  coachOpen = null; stackLater();
  coachLastClosedAt = Date.now();
  try{ if(matchState && matchState.mode === 'tutorial'){ const m = matchState; setTimeout(()=>{ if(matchState === m && !m.over && !coachOpen) maybeShowCoachTip(); }, COACH_TIMED_GAP_MS + 60); } }catch(e){}
}
function cos2SyncAvatar(){
  const av = loadAvatar(), p = COS.avatarPatch(), before = JSON.stringify(av);
  p.nameGrad = COS.profile().nameGrad;
  Object.keys(p).forEach(k=>{ if(p[k] != null) av[k] = p[k]; else if(k === 'character') av.character = defaultAvatar().character; else delete av[k]; });
  if(JSON.stringify(av) !== before) saveAvatar(av);
}
function cos2Boot(){
  COS.migrateAvatar(loadAvatar());
  bwWhenLate(expCosSync, ['mods']);
  const r = COS.catchUp(cos2Ctx()), n = r.granted.length + r.packs.length;
  cos2SyncAvatar();
  if(n && !cos2Toasted){ cos2Toasted = true; showToast(TX('ui.cos2-toast-catchup', {n}), 'ok'); }
}
function hint1Save(s){ try{ localStorage.setItem(HINT1_KEY, JSON.stringify(s)); }catch(e){} }
function res3FanHTML(tiles, kind){
  const order = [], by = new Map();
  (tiles || []).forEach(t=>{ if(!by.has(t.key)){ by.set(t.key, []); order.push(t.key); } by.get(t.key).push(t); });
  const groups = order.map(k=>{ const g = by.get(k), n = g.length;
    if(n === 1) return `<div class="res3-g">${g[0].html}</div>`;
    const behind = Math.min(n - 1, 3), copy = g[0].copy || '';
    return `<div class="res3-g is-stack" style="--c:${behind}" role="group" aria-label="${escapeAttr(g[0].name + ' ×' + n)}">${Array.from({length: behind}, (_, i)=> `<div class="res3-copy" style="--k:${behind - i}" aria-hidden="true">${copy}</div>`).join('')}${g[0].html}<b class="res3-n" aria-hidden="true">×${n}</b></div>`; });
  return `<div class="rw-cards res3-fan res3-fan-${kind}" style="--g:${groups.length}">${groups.join('')}</div>`;
}
function pinBattleLog(log, force){ log = log || document.getElementById('battleLog'); if(force) battleLogPinned = true; if(log && battleLogPinned){ log.scrollTop = log.scrollHeight; log._setTop = log.scrollTop; } }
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
function hasteStreakVfx(el){ fx7Run(el, 900, (add, r, dir)=>{ add('rim', '--c:#ffe27a;', [{opacity:0}, {opacity:.8, offset:.2}, {opacity:0}], {still:true, ms:550, peak:.6});
  for(let i = 0; i < 6; i++){ const h = r.height*(.3 + (i % 3)*.1), y0 = dir > 0 ? -h : r.height;
    add('streak', `left:${r.width*(.1 + i*.15)}px; top:0; height:${h}px;`, [{transform:`translateY(${y0 + (dir > 0 ? -h*.2 : h*.2)}px)`, opacity:0}, {opacity:.9, offset:.3}, {transform:`translateY(${dir > 0 ? r.height : -h}px)`, opacity:0}], {ms:420, delay:(i*53) % 160, ease:'ease-in'}); } }); }
function fx9GuardSync(el, c){
  if(!el || !c || !el.classList.contains('has-guard')) return; const up = fx9GuardUp(c); fx9GuardMem(c, up);
  if(up === !el.classList.contains('guard-down')) return;
  clearTimeout(el._fx9GpT); el.classList.remove('gp-rise', 'gp-fall'); el.classList.toggle('guard-down', !up);
  if(fxLevel() === 'none') return; void el.offsetWidth; el.classList.add(up ? 'gp-rise' : 'gp-fall'); el._fx9GpT = setTimeout(()=> el.classList.remove('gp-rise', 'gp-fall'), 650);
}
function fx9DragonArrive(el, opts){
  opts = opts || {}; const card = el && el.closest ? (el.closest('.board-card') || el) : null, t = card && (card.querySelector('.card-tile, .mat-tile') || card);
  if(!t || !t.isConnected || !t.animate || !fxAtLeast('low')) return Promise.resolve();
  const bf = (opts.host && opts.host.nodeType ? opts.host : null) || card.closest('.battlefield') || document.getElementById('battlefieldEl');
  const n = fx9DragonArrive.n = (fx9DragonArrive.n == null ? Math.floor(Math.random()*4) : fx9DragonArrive.n + 1), dir = FX9_DRAGON_DIRS.includes(opts.dir) ? opts.dir : FX9_DRAGON_DIRS[n % 4];
  try{ SoundKit.roar(); }catch(e){}
  if(reducedMotion()){ t.animate([{opacity:0}, {opacity:1}], {duration:450, easing:'ease-out'}); return new Promise(res=> setTimeout(res, 450)); }
  const full = fxAtLeast('med') && bf && bf.offsetWidth > 0, W = full ? bf.offsetWidth : 0, H = full ? bf.offsetHeight : 0, B = full ? bf.getBoundingClientRect() : null, e = full ? (B.width / W || 1) : 1;
  const cr = card.getBoundingClientRect(), sx = full ? (cr.left + cr.width/2 - B.left)/e : 0, sy = full ? (cr.top + cr.height/2 - B.top)/e : 0, S = Math.max(260, Math.min(600, W*.8));
  const F = {ltr:{a:[-.6*S, H*.44], b:[W + .6*S, H*.3], s0:.9, s1:1.15, ms:1250, land:1000}, rtl:{a:[W + .6*S, H*.3], b:[-.6*S, H*.46], s0:.9, s1:1.15, ms:1250, land:1000},
    dive:{a:[sx - Math.max(W*.45, S*.8), sy - Math.max(H*.6, S*.8)], b:[sx, sy], s0:1.3, s1:.45, ms:900, land:700}, back:{a:[W*.5 + (sx - W*.5)*.3, -.7*S], b:[W*.15 + sx*.7, H + .7*S], s0:.6, s1:1.5, ms:1300, land:1050}}[dir];
  const land = full ? F.land : 120, vx = full ? F.b[0] - F.a[0] : 0, vy = full ? F.b[1] - F.a[1] : -1, len = Math.hypot(vx, vy) || 1, ux = vx/len, uy = vy/len;
  if(full){
    const sky = document.createElement('div'); sky.className = 'fx9-sky'; sky.setAttribute('aria-hidden', 'true'); bf.appendChild(sky); setTimeout(()=> sky.remove(), Math.max(F.ms, land) + 900);
    fx9Piece(sky, 'dim').animate([{opacity:0}, {opacity:1, offset:.2}, {opacity:1, offset:.7}, {opacity:0}], {duration:land + 700, fill:'forwards'});
    const sh = fx9Piece(sky, 'dshadow', `width:${(S*.9).toFixed(0)}px; height:${S.toFixed(0)}px; margin:${(-S/2).toFixed(0)}px 0 0 ${(-S*.45).toFixed(0)}px;`), fl = fx9Piece(sh, 'dwings', `background-image:${FX9_DRAGON_SVG};`);
    const ang = (Math.atan2(vy, vx)*57.3).toFixed(1), P = (x, y, k)=> `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px) rotate(${ang}deg) scale(${k})`;
    sh.animate([{opacity:0, transform:P(F.a[0], F.a[1], F.s0)}, {opacity:1, offset:.12}, {opacity:1, offset:.85}, {opacity:dir === 'dive' ? 0 : 1, transform:P(F.b[0], F.b[1], F.s1)}], {duration:F.ms, delay:80, easing:dir === 'dive' ? 'cubic-bezier(.35,0,.75,1)' : 'linear', fill:'forwards'});
    fl.animate([{transform:'scaleY(1)'}, {transform:'scaleY(.55)', offset:.5}, {transform:'scaleY(1)'}], {duration:380, iterations:Math.ceil(F.ms/380), easing:'ease-in-out'});
    const cards = [...bf.querySelectorAll('.board-row > .board-card:not(.empty-slot) .card-tile')].filter(x=> x !== t && x.animate).slice(0, 16);
    cards.forEach(c=>{ const r = c.getBoundingClientRect(); if(!(r.width > 0)) return; const cx = (r.left + r.width/2 - B.left)/e - F.a[0], cy = (r.top + r.height/2 - B.top)/e - F.a[1];
      const u = Math.max(0, Math.min(1, (cx*ux + cy*uy)/len)), side = cx*uy - cy*ux, d = Math.abs(side), k = Math.max(0, 1 - d/(S*.75)); if(k <= .05) return;
      const at = 80 + u*F.ms - 120, sg = side > 0 ? -1 : 1, px = (ux*5 - uy*sg*4)*k, py = (uy*5 + ux*sg*4)*k;
      c.animate([{rotate:'0deg', translate:'0px 0px'}, {rotate:`${(sg*5*k).toFixed(1)}deg`, translate:`${px.toFixed(1)}px ${py.toFixed(1)}px`, offset:.3}, {rotate:`${(-sg*2*k).toFixed(1)}deg`, translate:'0px 0px', offset:.65}, {rotate:'0deg', translate:'0px 0px'}], {duration:700, delay:Math.max(0, at), easing:'ease-out'}); });
    setTimeout(()=>{ try{ SoundKit.dragonGust(); }catch(e){} }, 150);
  }
  const ox = full ? -ux*90 : 0, oy = -(110 + (full ? Math.max(0, uy)*90 : 0));
  t.animate([{opacity:0, translate:`${ox.toFixed(0)}px ${oy.toFixed(0)}px`, scale:'1.35'}, {opacity:0, translate:`${ox.toFixed(0)}px ${oy.toFixed(0)}px`, scale:'1.35', offset:land/(land + 300)}, {opacity:1, translate:'0px 0px', scale:'1'}], {duration:land + 300, easing:'cubic-bezier(.55,0,.9,.55)'});
  setTimeout(()=>{ if(!t.isConnected) return; try{ SoundKit.boom(); }catch(e){}
    t.animate([{scale:'1.08 .9'}, {scale:'.97 1.04', offset:.45}, {scale:'1'}], {duration:260, easing:'ease-out'});
    const W2 = card.offsetWidth || 80, H2 = card.offsetHeight || 100, h = fx9CardHost(card, 900); if(!h) return;
    for(let i = 0; i < 6; i++){ const sd = i % 2 ? 1 : -1, d = W2*(.35 + (i >> 1)*.18), p = fx9Piece(h, 'dust', `left:${(W2/2).toFixed(0)}px; top:${(H2 - 6).toFixed(0)}px;`);
      p.animate([{opacity:0, transform:'translate(-50%, -50%) scale(.5)'}, {opacity:.85, transform:`translate(calc(-50% + ${(sd*d*.5).toFixed(0)}px), -60%) scale(1.1)`, offset:.25}, {opacity:0, transform:`translate(calc(-50% + ${(sd*d).toFixed(0)}px), -110%) scale(1.9)`}], {duration:700, delay:i*15, easing:'ease-out', fill:'forwards'}); }
    if(full && opts.shake !== false && fxAtLeast('high')) bf.animate([{translate:'0 0'}, {translate:'0 7px'}, {translate:'0 -5px'}, {translate:'0 2px'}, {translate:'0 0'}], {duration:380, easing:'linear'});
  }, land + 300);
  try{ if(typeof noteMatchFx === 'function') noteMatchFx(land + 900); }catch(e){}
  return new Promise(res=> setTimeout(res, land + 900));
}
function fx9PatchFx(){ try{ const A = window.FX && FX.A, C = window.FX && FX.C;
  if(A && !A.__fx9){ A.__fx9 = true; A.ambushStrike = (att, tgt)=> fx9AmbushVfx(att, tgt); A.shellCrack = el=> fx9ShellBreakVfx(el); A.stampede = (from, castle)=> fx9StampedeVfx(from, castle); }
  if(C && !C.__fx9){ C.__fx9 = true; C.dragonArrive = (el, o)=> fx9DragonArrive(el, o); } }catch(e){} }
function ui23Rect(r){ return r && r.width > 0 && r.height > 0 ? r : null; }
function battleToast(text, kind, key){ return battleNotice(escapeHtml(text), {kind, key, text}); }
function dnText(dmg, type, mods, crit, blocked){ const p = dmgFloatParts(dmg, type, crit, mods, blocked); return p.text.replace(' ', '') + (p.post || ''); }
function pullKillTrigger(attUid){
  const m = matchState, evs = m && m._replayEvents; if(!evs) return;
  const from = (m._replayIdx|0) + 1; let found = -1;
  for(let i = from; i < Math.min(evs.length, from + 14); i++){ const e = evs[i]; if(!e || e._early) continue;
    if(e.type === 'triggerFired' && e.hook === 'onKill' && String(e.uid) === String(attUid)){ found = i; break; }
    if(e.type === 'hit' || e.type === 'hitHQ' || e.type === 'evaded' || e.type === 'spawn' || e.type === 'blindMiss') return; }
  if(found < 0) return;
  for(let i = found; i < evs.length; i++){ const e = evs[i]; if(!e || e._early) continue;
    if(i > found && (!KILL_EARLY_OK.has(e.type) || e.type === 'triggerFired')) break;
    e._early = true; pushLog(e); try{ renderVfxForEvent(e); }catch(_){} }
}
function vis5HazardMap(m){
  let live = {}; try{ live = (m && m.engine && m.engine.getHazards) ? m.engine.getHazards() : {}; }catch(e){}
  const keep = m && m.vis5Hz; if(!keep) return live;
  const now = Date.now(), out = Object.assign({}, live);
  Object.keys(keep).forEach(k=>{ const e = keep[k]; if(!e || now - e.t > 40000){ delete keep[k]; return; } out[k] = Object.assign({}, e.h, out[k] || {}); });
  return out;
}
function eqHazardText(d){ const h = d.hazard || {}, k = EQ_HZ_TEXT[h.kind] ? h.kind : 'rubble'; return EQ_HZ_TEXT[k]({rounds: h.rounds || 3, n: h.n || 1}); }
function sk2TriggerText(t, doText){
  let s = doText; if(t && t.do === 'forgeWeapon') s = TX('ui.sk2-act-forge-text', {n: t.amount != null ? t.amount : 1});
  if(t && t.pay && typeof t.pay === 'object'){ const list = sk2ResList(['lumber', 'stone', 'metal', 'uranium'].map(r=> ({res:r, n: Math.max(0, Math.floor(Number(t.pay[r])||0))})).filter(x=> x.n > 0)); if(list) s = TX('ui.sk2-act-pay-then', {list, what: s}); }
  return s;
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
function fxHook(name, ...args){
  try{ if(!bwFxP && !document.getElementById('bwLoader')) bwFx(); }catch(e){}
  const FX = window.FX; if(!FX || reducedMotion() || fxLevel() === 'none') return;
  let env = null;
  FX_BATCHES.forEach(k=>{ const h = FX[k] && FX[k].hooks && FX[k].hooks[name]; if(typeof h !== 'function') return;
    try{ h(...args, env || (env = fxEnv())); }catch(e){ if(window.__fxDebug) console.warn('FX.' + k + '.hooks.' + name, e); } });
}
function v3Stun(ev, el){ SoundKit.stunTone(); if(!el || vrLook('stunPix', el, {n: ev.amount})) return; shakeEl(el); floatText(el, '💫 Stunned!', 'debuff'); }
function av1CineFight(m){ return !!(m && m.players && !m.raidFull && !m.coop && !m.fxLib && !m.testKit && m.mode !== 'tutorial' && m.mode !== 'liveRanked' && typeof BramblewoodCinematic === 'object'); }
function forgeBaseDef(id){ return (id in liveCards ? liveCards[id] : CARD_DEFS_BASELINE[id]) || getCardDefs()[id]; }
function matPop(el){
  const key = el.getAttribute('data-mat'), m = matInfo(key), was = document.getElementById('matPop'); matPopClose(); if(!m || (was && was._for === el)) return;
  const p = document.createElement('div'); p.id = 'matPop'; p.className = 'mat-pop'; p.setAttribute('role', 'status'); p._for = el;
  p.innerHTML = `<b>${escapeHtml(m.name)}</b><span>${escapeHtml(m.use)}</span>`; document.body.appendChild(p);
  const r = el.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight;
  p.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width/2 - w/2)) + 'px'; p.style.top = (r.top - h - 8 > 8 ? r.top - h - 8 : r.bottom + 8) + 'px';
  const off = ()=>{ if(p.isConnected && el.isConnected && Math.abs(el.getBoundingClientRect().top - r.top) + Math.abs(el.getBoundingClientRect().left - r.left) < 6) return; removeEventListener('scroll', off, true); p.remove(); }; addEventListener('scroll', off, true);
}
function matTap(e){ const el = e.target && e.target.closest && e.target.closest('.mat-tap'); if(!el){ matPopClose(); return; } e.stopPropagation(); e.preventDefault(); matPop(el); }
function homeReadyCount(){
  let q = 0, a = 0; try{ q = tabOpen('quests') ? claimableQuestCount() : 0; }catch(e){}
  try{ if(tabOpen('deck')){ const ctx = achievementContext(); a = ACHIEVEMENT_DEFS.filter(d=>{ const st = achievementStatus(d, ctx); return st.claimable && !st.claimed; }).length; } }catch(e){}
  return {q, a};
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
function adminReelBtn(root){
  const host = adminModeEnabled && (root.querySelector('.n5-foot') || root.querySelector('.home-menu')); if(!host) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'hv2-chip'; b.id = 'adminReelBtn'; b.translate = false;
  b.innerHTML = '<span aria-hidden="true">🎬</span><b>Effects reel</b>'; b.addEventListener('click', adminReelOpen); host.appendChild(b);
}
function villageOn(){ try{ return nav3Layout() === 'A' && localStorage.getItem(VL_MENU_KEY) !== 'list' && loadTutorialDone(); }catch(e){ return false; } }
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
function villageSheet(k){ return Promise.resolve(renderVillage(k)).catch(()=>{}); }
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
function shopsTitle(){ return merchantsUnlocked().length >= 2 ? 'Shops' : 'The Traveller’s Cart'; }
function resetShopPacksOverride(){ return ensureGroup("admin").then(()=> resetShopPacksOverride.apply(this, arguments)); }
function nav4PlayGo(sub){ return ()=>{ playSubTab = sub; exitConquestImmersive(); if(currentTab === 'play') renderPlay(); else switchTab('play'); }; }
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
function babyRewardInfo(type){ const t = NEST_TYPES[type] ? type : 'woodland', d = NEST_TYPES[t]; return {type: t, icon: d.icon, name: d.name}; }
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
function rollPackCards(pack, opts){
  if(Array.isArray(pack.slots)) return pack.slots.flatMap(([pool, n])=> rollPackCards(packSlotPack(pack, pool, n), opts));
  const defs = getCardDefs(), pool = packCardPool(defs, pack.pool||1, false, !!(opts && opts.gated));
  if(!pool.length) return [];
  const weights = Object.assign({}, PACK_RARITY_WEIGHT, pack.rarityWeights||{});
  const recent = {};
  const w = id=>{ const v = weights[defs[id].rarity||'common']; const base = v === undefined ? 4 : Math.max(0, +v||0); return base * Math.pow(0.35, recent[id] || 0); };
  const pickW = list=>{ const tot = list.reduce((t,id)=> t + w(id), 0); if(!(tot > 0)) return list[Math.floor(Math.random()*list.length)]; let r = Math.random()*tot; for(const id of list){ r -= w(id); if(r<=0) return id; } return list[list.length-1]; };
  const shares = packRarityShares(pack, defs);
  const pick = !shares ? pickW : list=>{ const cls = {}; list.forEach(id=>{ const k = packRarityClass(defs[id].rarity); if(shares[k] > 0) (cls[k] = cls[k] || []).push(id); });
    const keys = Object.keys(cls); if(!keys.length) return pickW(list);
    const tot = keys.reduce((t, k)=> t + shares[k], 0); let r = Math.random()*tot, k0 = keys[keys.length - 1]; for(const k of keys){ r -= shares[k]; if(r <= 0){ k0 = k; break; } }
    const sub = cls[k0], tw = sub.reduce((t, id)=> t + Math.pow(0.35, recent[id] || 0), 0); let q = Math.random()*tw; for(const id of sub){ q -= Math.pow(0.35, recent[id] || 0); if(q <= 0) return id; } return sub[sub.length - 1]; };
  const out = [];
  const n = pack.cards||PACK_DEFAULT_CARDS, cap = Math.max(1, Math.ceil(n / Math.max(1, pool.length)));
  let guard = 0;
  while(out.length < n && guard++ < 500){ let left = pool.filter(id=> out.filter(x=> x===id).length < cap); if(!left.length) break;
    if(opts && opts.newFirst){ const fresh = left.filter(id=> !out.includes(id) && !copiesOwned(id) && !myUnlockedCardIds.has(id)); if(fresh.length) left = fresh;
      else {
        const nr = left.filter(id=> !out.includes(id)); if(nr.length) left = nr; const low = Math.min(...left.map(id=> copiesOwned(id))); left = left.filter(id=> copiesOwned(id) === low); } }
    out.push(pick(left)); }
  while(out.length < n) out.push(pick(pool));
  return out.sort(()=> Math.random()-0.5);
}
function rollBonusCopy(r, source){
  const d = r && getCardDefs()[r.id]; if(!d || isFactionPoolDef(d)   || Math.random() >= bonusCopyChance(d.rarity)) return false;
  try{ unlockCardForPlayer(r.id, source, {foil: !!r.foil, finish: r.finish || undefined, shiny: !!r.shiny}); }catch(e){ return false; }
  r.bonusCopy = true; return true;
}
function packJackpotIds(pack, defs){ const no = packNumberOf(pack); return no && no <= 3 ? []   : packCardPool(defs, pack.pool||1).filter(id=> RARITY_TIER_BANDS.indexOf(defs[id].rarity||'common') >= RARITY_TIER_BANDS.indexOf('legendary')); }
function loadSubfactions(){ try{ return new Set(JSON.parse(localStorage.getItem(SUBFACTIONS_KEY) || '[]')); }catch(e){ return new Set(); } }
function clanTokensOf(id){ return raidShardsOf('clan-' + id); }
function clanShopHTML(){
  const met = clansMet(); if(!met.length) return ''; const defs = getCardDefs();
  return `<section class="panel sd1-shelf" id="clanShelf" aria-label="${escapeAttr(TX('ui.sd1-title'))}"><h3>${escapeHtml(TX('ui.sd1-title'))}</h3><p class="panel-sub">${escapeHtml(TX('ui.sd1-sub', {n: CLAN_COST, cards: CLAN_CARDS}))}</p><div class="sd1-rows">${met.map(id=>{
    const c = CLAN_TOKENS[id], ids = clanCardIds(id), have = clanTokensOf(id), done = !clanPool(id).length, own = ids.filter(copiesOwned).length, where = c.maps.map(m=> mapUnlockNumberOf(m)).filter(n=> n != null && (adminModeEnabled || n <= playerMapReach()));
    return `<div class="sd1-row${have >= CLAN_COST && !done ? ' is-ready' : ''}" data-clan="${id}">
      <button type="button" class="sd1-pack" data-sd1look="${id}" title="${escapeAttr(TX('ui.pk-inside'))}" aria-label="${escapeAttr(c.pack() + ': ' + TX('ui.pk-inside'))}">${boosterHTML(clanPack(id))}</button>
      <div class="sd1-info"><b>${escapeHtml(c.pack())}</b>
        <span class="sd1-tok"><span aria-hidden="true">${c.icon}</span> <span>${escapeHtml(c.token())}</span> <b>${have} / ${CLAN_COST}</b></span>${done || !where.length ? '' : `<span class="sd1-where">${escapeHtml(TX('ui.sd1-maps', {maps: where.join(', ')}))}</span>`}
        <span class="sd1-set" role="group" aria-label="${escapeAttr(own + ' / ' + ids.length)}">${ids.map(k=> `<span class="sd1-card${copiesOwned(k) ? ' is-own' : ''}"${isCardHiddenForPlayer(defs[k]) ? '' : ` data-zoom="${escapeAttr(k)}" tabindex="0"`}>${cardChipHTML(defs[k], isCardHiddenForPlayer(defs[k]) ? {mystery: true} : {noDefid: true, n: copiesOwned(k)})}</span>`).join('')}</span></div>
      ${done ? `<span class="sd1-done">${escapeHtml(TX('ui.sd1-complete'))}</span>` : `<button type="button" class="btn primary" data-sd1open="${id}"${have >= CLAN_COST ? '' : ' disabled'}><span>${escapeHtml(TX('ui.sd1-open'))}</span> <span aria-hidden="true">${CLAN_COST} ${c.icon}</span></button>`}</div>`; }).join('')}</div></section>`;
}
function packRevealBusy(){ const ov = document.getElementById('packOpenOverlay'); return packRevealInFlight || !!(ov && !ov.hidden) || packRevealQueue.length > 0; }
function rollFactionPackCards(fp, rnd){
  rnd = rnd || Math.random;
  const defs = getCardDefs(), w = id=> legendaryHeldBack(defs[id]) ? 0 : Math.max(0, +(PACK_RARITY_WEIGHT[defs[id].rarity||'common'] ?? 4)||0);
  const pick = list=>{ const tot = list.reduce((t,id)=> t + w(id), 0); if(!list.length || tot <= 0) return list[0] || null; let r = rnd()*tot; for(const id of list){ r -= w(id); if(r <= 0) return id; } return list[list.length-1]; };
  const out = [], gen = factionPackPool(fp, 'general');
  const basicPick = ()=>{ let g = gen.filter(id=> !out.some(o=> o.id === id)); if(!g.length) g = gen; if(REWARD_NEW_FIRST){ const nw = g.filter(id=> !copiesOwned(id)); if(nw.length) g = nw; } return pick(g); };
  if(fp.kind === 'faction'){
    const st = loadFactionPool(), map = trackMapReached(), owed = faction2Owed(st), got = [];
    const own = faction2SideIds(fp.faction), other = faction2SideIds(fp.faction === 'hummingbirds' ? 'otters' : 'hummingbirds'), ford = faction2SideIds('generic');
    const openPick = ()=>{ for(const l of (rnd() < 0.5 ? [ford, other] : [other, ford])){ const id = faction2Draw(st, l, rnd, map, owed, got); if(id) return id; } return null; };
    const slot = (first, from)=>{ let id = first(), f = from; if(!id && from === 'own'){ id = openPick(); f = 'open'; } if(!id){ id = basicPick(); f = 'general'; } if(id){ got.push(id); out.push({id, from: f}); } };
    for(let i = 0; i < FACTION_PACK_OWN; i++) slot(()=> faction2Draw(st, own, rnd, map, owed, got), 'own');
    for(let i = 0; i < FACTION_PACK_GENERAL; i++) slot(openPick, 'open');
    saveFactionPool(st);
    return {pulls: out, bonus: null};
  }
  const own = factionPackPool(fp, 'own');
  for(let i = 0; i < FACTION_PACK_OWN; i++){ const id = pick(own); if(id) out.push({id, from:'own'}); }
  for(let i = 0; i < FACTION_PACK_GENERAL; i++){ const id = basicPick(); if(id) out.push({id, from:'general'}); }
  return {pulls: out, bonus: null};
}
function trackMapReached(){ try{ const prog = loadConquestProgress(); const mains = mainConquestMaps(); let hi = 0; mains.forEach((m, i)=>{ if(!m.endless   && (prog.completed||[]).some(cid=> cid.indexOf(m.id + ':') === 0)) hi = i; }); return hi; }catch(e){ return 0; } }
function factionTrackPool(){ const fp = FACTION_PACKS[myFactionPackId()]; return fp ? factionPackPool(fp, 'own') : []; }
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
function cardRewardTokens(node){ return ((node && node.rewardTokens) || []).filter(t=> REWARD_TOKENS[t] && !REWARD_TOKENS[t].item); }
function saveFreePacks(o){ try{ localStorage.setItem(FREE_PACKS_KEY, JSON.stringify(o)); }catch(e){} }
function ui17BuyAgainHTML(){ return ensureGroup("pack").then(()=> ui17BuyAgainHTML.apply(this, arguments)); }
function netErrText(err){ const raw = String((err && (err.message || err.details)) || ''); return raw || TX('net.something-went-wrong'); }
async function loadGuildBrowseList(){
  if(!sbClient) return;
  try{
    const { data, error } = await sbClient.from('guilds').select('id,name,tag,icon,created_by').order('name', {ascending:true}).limit(50);
    if(error) throw error;
    guildBrowseList = data || []; guildBrowseError = false;
  }catch(e){ guildBrowseList = []; guildBrowseError = true; }
  if(currentTab==='guild' && !myGuild) renderGuild();
}
function guildRosterPanelHTML(guild, members){
  const mine = members.find(m=>m.profile_id===cloudUserId);
  const isOwner = mine && mine.role==='owner';
  return `<div class="panel">
      <h2>${escapeHtml(guild.icon)} ${escapeHtml(guild.name)} <span class="panel-sub-inline">[${escapeHtml(guild.tag)}]</span></h2>
      <p class="panel-sub">${members.length} member${members.length===1?'':'s'}${isOwner?' — you founded this guild.':'.'}</p>
      <div class="guild-actions-row">
        <!-- Guild Fight (2026-09-29): hidden rather than shown as a disabled/"coming soon" stub —
             per explicit directive, the live game should never tell a player a feature isn't live
             yet. The mechanic still isn't designed, so it simply doesn't appear here until it is;
             no not-wired button or "coming soon" alert should ship in its place. -->
        ${isOwner ? `<button class="btn" id="guildRenameBtn" title="${escapeAttr(TX('ui.guild-rename-btn-tip'))}">✏️ Rename guild <small>· 1 🎫 (${renameTickets()})</small></button>` : ''  }
        <button class="btn" id="guildLeaveBtn">🚪 Leave Guild</button>
      </div>
    </div>
    <div class="panel">
      <h2>👥 Roster</h2>
      <div class="rank-table">
        <div class="rank-row rank-row-3col rank-row-head"><span>Player</span><span>Role</span><span>Rating</span></div>
        ${members.map(m=>`<div class="rank-row rank-row-3col ${m.profile_id===cloudUserId?'is-me':''}">
          <span>${escapeHtml((m.profiles&&m.profiles.display_name)||'Woodland Warrior')}${m.profile_id===cloudUserId?' (you)':''}</span>
          <span>${m.role==='owner'?'👑 Owner':'Member'}</span>
          <span>${Math.round((m.profiles&&m.profiles.rating)||RANK_MEAN)}</span>
        </div>`).join('')}
      </div>
    </div>`;
}
function checkBirthdayGift(){
  const p = loadPersonal(); if(!p.birthday) return;
  const now = new Date(), today = `${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
  if(today !== p.birthday || p.giftYear === now.getFullYear()) return;
  p.giftYear = now.getFullYear(); savePersonal(p);
  Object.entries(BIRTHDAY_GIFT).forEach(([k, v])=> grantCurrency(k, v));
  try{ showToast(TX('toast.happy-birthday-the-bramblewood-left-you', {v1: cloudUserLabel ? ', ' + String(cloudUserLabel).split(' ')[0] : '', gold: BIRTHDAY_GIFT.gold, gems: BIRTHDAY_GIFT.gems}), 'ok'); SoundKit.win && SoundKit.win(); }catch(e){}
}
function res3LevelRewardIcon(k){ if(k === 'leaves') return '🍁';   return k === 'card' ? '🃏' : k === 'faction' ? ((FACTION_PACKS[myFactionPackIdSafe()] || {}).icon || '🦦') : ((getShopPacks().find(p=> p.id === res4LevelPackId(k)) || {}).icon || '📦'); }
function res3LevelTrackState(){ try{ const v = JSON.parse(localStorage.getItem(RES3_LEVEL_TRACK_KEY) || 'null'); return v && typeof v.granted === 'number' ? v : null; }catch(e){ return null; } }
function profileAccountHTML(extra){
  const on = isSignedIn();
  const body = !on ? `<span class="sr-only" id="cloudSyncStatusLine"></span>${authFormHTML('profile')}` : `<p class="pf-acct-line">${cloudUserEmail ? escapeHtml(cloudUserEmail) + ' · ' : ''}<span id="cloudSyncStatusLine">Checking…</span></p>
    ${userHasPasswordIdentity() ? '' : `<details class="add-password"><summary>Add a password (to also log in with email)</summary>
      <form id="addPasswordForm" class="auth-email-form"><input id="addPasswordInput" type="password" placeholder="New password (8+ characters)" autocomplete="new-password" minlength="8"><div class="auth-actions"><button type="submit" class="btn primary">Save password</button></div><div class="cloud-link-msg" id="addPasswordMsg" hidden></div></form></details>`}`;
  return `<details class="panel pf-account" id="cloudAccountPanel"><summary><span class="pf-dot${on ? ' ok' : ''}" aria-hidden="true"></span>${on ? `<b>${escapeHtml(cloudUserLabel || 'Your account')}</b>` : `<b>${escapeHtml(TX(BW.signIn ? 'ui.pf-signin' : 'ui.plat-guest'))}</b>`}<span class="pf-go" aria-hidden="true">›</span></summary>
    ${body}${extra}
  </details>`;
}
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
function tutorialGateBlocks(tab){
  if(loadTutorialDone() || TUTORIAL_FREE_TABS.has(tab)) return false;
  if(tab==='play' && matchState && (matchState.mode==='tutorial' || matchState.duel  )) return false;
  if(adminModeEnabled || devModeEnabled) return false;
  return true;
}
function dressEntrance(splash){
  const title = document.getElementById('entranceLogoTitle');
  if(title && !title.dataset.dressed){
    title.dataset.dressed = '1';
    const text = title.textContent;
    title.setAttribute('aria-label', text);
    title.innerHTML = [...text].map((ch, i)=> ch===' ' ? '<span class="tl sp" aria-hidden="true"> </span>' : `<span class="tl" aria-hidden="true" style="--i:${i}">${escapeHtml(ch)}</span>`).join('');
    setTimeout(()=>{ title.textContent = text; title.classList.add('is-wordmark'); }, 150 + text.length*45 + 650);
  }
  const fan = document.getElementById('entranceFan');
  const defs = getCardDefs();
  const withArt = id=> defs[id] && defs[id].art && !defs[id].token && !defs[id].test && !defs[id].hero;
  const pool = Object.keys(defs).filter(id=> withArt(id) && !/x-bw,/.test(defs[id].art));
  const rare = pool.filter(id=> RARITY_TIER_BANDS.indexOf(defs[id].rarity||'common') >= RARITY_TIER_BANDS.indexOf('rare'));
  const pickFrom = (arr, not)=>{ const a = arr.filter(x=> !not.includes(x)); return a.length ? a[Math.floor(Math.random()*a.length)] : null; };
  const SLOTS = [{r:'-22deg', x:'-246px', y:'78px', d:'-0.9s', outer:true}, {r:'-12deg', x:'-128px', y:'26px', d:'0s'}, {r:'0deg', x:'0px', y:'-14px', d:'-1.8s'}, {r:'11deg', x:'128px', y:'28px', d:'-3.6s'}, {r:'21deg', x:'244px', y:'80px', d:'-2.7s', outer:true}];
  const ids = [null, withArt('otter-centurion') ? 'otter-centurion' : pickFrom(pool, []), null, withArt('dominion-nestguard') ? 'dominion-nestguard' : pickFrom(pool, []), null];
  ids[2] = pickFrom(rare.length ? rare : pool, ids);
  ids[0] = pickFrom(pool, ids); ids[4] = pickFrom(pool, ids);
  const tile = id=> { const d = defs[id]; return cardTileHTML(d, {inPlay:true, extraClass: RARITY_TIER_BANDS.indexOf(d.rarity||'common') >= 4 ? holoClass(d) : ''}); };
  const reduceFan = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const faces = id=> detailCardHTML(defs[id], {tile: tile(id), face: reduceFan ? 'front' : 'back', focus:false, alias:{spin:'ef-flip', front:'ef-front', back:'ef-back'}});
  if(fan && ids.every(Boolean)){
    fan.innerHTML = ids.map((id, k)=> `<div class="ef-card ${reduceFan ? '' : 'is-down'} ${SLOTS[k].outer ? 'is-outer' : ''}" style="--r:${SLOTS[k].r}; --x:${SLOTS[k].x}; --y:${SLOTS[k].y}; --d:${SLOTS[k].d}; z-index:${k===2?3:SLOTS[k].outer?0:1}">${faces(id)}</div>`).join('');
    try{ decorateHolo(fan); }catch(e){}
    if(!reduceFan) [0, 1, 2, 3, 4].forEach((k, i)=> setTimeout(()=>{ const el = fan.children[k]; if(!el) return; el.classList.remove('is-down'); dcSetFace(el, 'front'); try{ SoundKit.cardFlip && SoundKit.cardFlip(); }catch(e){} }, 900 + i * 380));
  }
  const tipEl = document.getElementById('entranceTip');
  const tips = (typeof GAME_TIPS!=='undefined' ? GAME_TIPS.slice() : []).sort(()=> Math.random()-.5);
  let tipI = 0, swapK = 0;
  const showTip = ()=>{ if(!tipEl || !tips.length) return; tipEl.classList.remove('on'); setTimeout(()=>{ const t = tips[tipI++ % tips.length]; tipEl.innerHTML = `<b>${escapeHtml(_t('Tip'))}</b>${escapeHtml(_t(typeof t==='string' ? t : (t && t.text) || ''))}`; tipEl.classList.add('on'); }, 600); };
  setTimeout(showTip, 1800);
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const timer = setInterval(()=>{
    if(splash.hidden || splash.classList.contains('leaving')){ clearInterval(timer); return; }
    if(document.hidden) return;
    showTip();
    if(reduce || !fan) return;
    const k = [0, 2, 1][swapK++ % 3], el = fan.children[k]; if(!el) return;
    const current = [...fan.querySelectorAll('.card-tile')].map(t=> t.getAttribute('data-defid'));
    const next = pickFrom(k===1 && rare.length ? rare : pool, current); if(!next) return;
    el.classList.add('is-down', 'is-swapping'); dcSetFace(el, 'back');
    setTimeout(()=>{ const f = el.querySelector('.ef-front'); if(f){ f.innerHTML = tile(next); try{ decorateHolo(el); }catch(e){} } el.classList.remove('is-swapping');
      setTimeout(()=>{ el.classList.remove('is-down'); dcSetFace(el, 'front'); try{ SoundKit.cardFlip && SoundKit.cardFlip(); }catch(e){} }, 120); }, 700);
  }, 7000);
}
function mountEntranceShaders(){ document.querySelectorAll('.splash .entrance-bg').forEach(el=> mountSceneShader(el)); }
function castleEmoteMuted(){ try{ return localStorage.getItem(CASTLE_MUTE_KEY) === '1'; }catch(e){ return false; } }
function castleFoeCast(m){ if(m._m1Cast) return m._m1Cast; const nd = m.conquestNode || {}, full = (()=>{ try{ const f = nd.mapId && findConquestNode(nd.mapId, nd.nodeId); return (f && f.node) || nd; }catch(e){ return nd; } })();
  const any = ['frog', 'beetle', 'hedgehog', 'smoke-raccoon', 'prospector-mole', 'snow-ermine', 'salvager-hermit-crab', 'courier-pigeon'];
  return m._m1Cast = castleCastOfCard(full.showcase) || any[hashStr('m1:' + castleFoeName(m)) % any.length]; }
function castleFoeName(m){ return (m.raidBoss && m.raidBoss.name) || (m.conquestNode && m.conquestNode.name) || m.opponentName || 'rival'; }
function castleEmoteClear(){ document.querySelectorAll('.m1-wheel, .m1-em').forEach(x=> x.remove()); clearTimeout(castleFoeSay.t); }
function castleEmoteShow(side, o){
  const tile = hqTileEl(side), e = castleEmoteOf(o.e); if(!tile || !e || document.hidden) return false;
  const r = tile.getBoundingClientRect(); if(!r.width || r.bottom < 0 || r.top > innerHeight) return false;
  document.querySelectorAll(`.m1-em[data-side="${side}"]`).forEach(x=> x.remove());
  const s = Math.round(Math.max(60, Math.min(112, r.height * .74))), x = Math.round(r.right - s * .12), y = Math.round(r.bottom - s - r.height * .06), still = reducedMotion() || !fxAtLeast('low');
  const el = document.createElement('div'); el.className = `m1-em is-${o.e}${still ? ' is-still' : ''}`; el.dataset.side = side; el.setAttribute('role', 'status');
  el.style.cssText = `left:${x}px;top:${y}px;--s:${s}px;--gx:${Math.round(r.left + r.width / 2 - x - s / 2)}px;--gy:${Math.round(r.top + r.height * .6 - y - s / 2)}px`;
  let drop = 0; try{ drop = CASTLE_CAST[o.who] && window.StoryUI ? StoryUI.portrait(o.who).drop / 128 : 0; }catch(e2){}
  el.innerHTML = `<i class="m1-em-sh" aria-hidden="true"></i><span class="m1-em-fig" aria-hidden="true"><img src="${castleCastSrc(o.who)}" alt="" style="margin-top:${Math.round(drop * s)}px"></span><span class="m1-em-say">${o.name ? `<small translate="no">${escapeHtml(o.name)}</small>` : ''}<span class="m1-em-ico" aria-hidden="true">${castleEmotePic(e, o.skin)}</span><b>${escapeHtml(TX(e[2]))}</b></span>`;
  document.body.appendChild(el); if(!still){ tile.classList.remove('m1-nod'); void tile.offsetWidth; tile.classList.add('m1-nod'); }
  try{ SoundKit.at(tile, ()=> SoundKit.castleEmote(o.e, side !== (matchState && castleEmoteSide(matchState)))); }catch(e2){}
  setTimeout(()=>{ el.remove(); tile.classList.remove('m1-nod'); }, CASTLE_EMOTE_SHOW_MS); return true;
}
function castleFoeSay(m, id, ms){
  if(!m || m.mode === 'liveRanked' || !castleEmoteMode(m) || castleEmoteMuted() || (m._m1Foe || 0) >= 4) return false; m._m1Foe = (m._m1Foe || 0) + 1;
  clearTimeout(castleFoeSay.t); castleFoeSay.t = setTimeout(()=>{ if(matchState === m && !m.over) castleEmoteIn('B', {e: id, who: castleFoeCast(m)}); }, ms); return true; }
async function duelShared(own, pub){ return crypto.subtle.deriveKey({name: 'ECDH', public: await crypto.subtle.importKey('raw', duelUnB64(pub), {name: 'ECDH', namedCurve: 'P-256'}, false, [])}, own, {name: 'AES-GCM', length: 256}, false, ['encrypt', 'decrypt']); }
function duelTransport(code){ return CoopM && sbClient && navigator.onLine !== false ? CoopM.supabaseTransport(sbClient, 'duel-' + code, {clean: netClean}) : null; }
function duelName(){ return String((myProfile && myProfile.name) || TX('ui.multi1-guest')).slice(0, 24); }
function duelUrl(code, key){ const u = new URL(/^https?:/.test(location.protocol) && !BW.packed ? location.origin + location.pathname : DUEL_LIVE_URL); u.searchParams.set(key || 'duel', code); if(myProfile && myProfile.name) u.searchParams.set('from', duelName()); return u.href; }
function duelHi(D){ if(DUEL === D && D.net && D.state !== 'go') D.net.send({t:'hi', from: D.me, pub: D.keys.pub, box: D.box || '', hash: GD.defsHash + DUEL_RULES}); }
async function shareLink(url, text, quiet){
  if(navigator.share && matchMedia('(pointer: coarse)').matches){ try{ await navigator.share({title: 'Bramblewood Arena', text, url}); return 'shared'; }catch(e){ if(e && e.name === 'AbortError') return false; } }
  if(quiet) try{ await navigator.clipboard.writeText(url); return 'copied'; }catch(e){}
  bwCopy(url, TX('ui.multi1-copied')); return quiet ? false : 'copied'; }
function duelTwistBoard(k, engine, players, sideOf, stats){
  if(k === 'tiny') [1, 2].forEach(i=>{ const h = players[i].hq; h.hp = h.maxHp = Math.max(1, Math.ceil(h.maxHp / 2)); });
  if(k === 'bee') [1, 2].forEach(i=> engine.debugSpawnCard(players, sideOf, i, DUEL_BEE, 'center', stats, [])); }
function fiveCoop(){ const S = GD.s, r = S && S.room; if(!r || !S.me) return null; const all = r.seats.map((x, i)=> ({x, i})).filter(q=> q.x && q.x.peerId !== S.me.peerId && (q.x.cpu || q.x.connected !== false)), q = all.find(a=> !a.x.cpu) || all[0];
  return q && {key: S, who: castleCastOfCard(q.x.leader) || (q.x.cpu ? 'smoke-raccoon' : 'courier'), name: String(gdSeatName(q.i)).slice(0, 24), cpu: !!q.x.cpu, send: o=> GD.net && GD.net.send(Object.assign({t:'five', from: S.me.peerId}, o))}; }
function fiveUp(side){ const F = FIVE, k = side === 'is-me' ? 'up' : 'foeUp', at = F[k] = Date.now(); fiveSet(side, 'is-up'); try{ SoundKit.pawUp(side === 'is-foe'); }catch(e){} setTimeout(()=>{ if(FIVE !== F || F[k] !== at || F.clap >= at) return; fiveSet(side, 'is-hang'); if(k === 'up') try{ SoundKit.castleEmote('oops'); }catch(e){} }, FIVE_MS); }
function fiveTap(){ const F = FIVE, now = Date.now(); if(!F || now - F.up < 350 || now - F.clap < 700) return; const met = now - F.foeUp <= FIVE_MS && F.foeUp > F.clap; fiveUp('is-me'); try{ F.send(Object.assign({who: F.me}, met ? {clap: true} : {})); }catch(e){} if(met) return fiveClap();
  if(F.cpu) setTimeout(()=>{ if(FIVE === F && F.up === now){ fiveUp('is-foe'); setTimeout(()=>{ if(FIVE === F) fiveClap(); }, 220); } }, 350 + Math.random() * 500); }
function fiveIn(p, from){
  const F = FIVE, now = Date.now(); if(!F || !p || !fiveEls().length || castleEmoteMuted() || !castleEmotesOn() || now - (F.inAt || 0) < 300 || (p.clap && now - F.clap < 1500)) return; F.inAt = now;
  if(from !== 'foe'){ const r = GD.s && GD.s.room, i = r ? r.seats.findIndex(x=> x && x.peerId === from) : -1; if(i < 0 || F.key !== GD.s) return; F.name = String(gdSeatName(i)).slice(0, 24); F.cpu = false; F.met = true; }
  if(Object.prototype.hasOwnProperty.call(CASTLE_CAST, p.who) && (p.who !== F.who || from !== 'foe')){ F.who = p.who; fiveEls().forEach(e=>{ const f = e.querySelector('.is-foe'); f.querySelector('.m2-paw').innerHTML = fivePaw(F.who); f.querySelector('img').src = castleCastSrc(F.who); f.querySelector('b').textContent = F.name || ''; }); }
  const mine = F.up > F.clap && now - F.up <= (p.clap ? 6000 : FIVE_MS); fiveUp('is-foe'); if(mine){ if(!p.clap) try{ F.send({who: F.me, clap: true}); }catch(e){} fiveClap(); } }
function standsN(){ const now = Date.now(); STANDS.forEach((at, id)=>{ if(now - at > STANDS_BEAT_MS * 3) STANDS.delete(id); }); return STANDS.size; }
function barkSay(text, voice, d){ const c = barkCall(d); if(!c) SoundKit.barkBabble(text, voice); else if(!/^\s*\*/.test(text)) SoundKit.barkBabble(text, Object.assign({}, voice, {delay: 0.35})); }