
function migrateNodeEditSet(mapId, ed){
  if(!ed || typeof ed !== 'object') return ed;
  const fixReq = o=> (o && Array.isArray(o.requires)) ? Object.assign({}, o, {requires: o.requires.map(k=> migrateNodeKey(mapId, k))}) : o;
  const out = Object.assign({}, ed);
  if(ed.patches && typeof ed.patches === 'object'){ out.patches = {}; Object.keys(ed.patches).forEach(k=>{ out.patches[migrateNodeKey(mapId, k)] = fixReq(ed.patches[k]); }); }
  if(Array.isArray(ed.added)) out.added = ed.added.map(n=> fixReq(n && typeof n === 'object' ? Object.assign({}, n, {key: migrateNodeKey(mapId, n.key)}) : n));
  if(Array.isArray(ed.removed)) out.removed = ed.removed.map(k=> migrateNodeKey(mapId, k));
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
function grantText(g){ g = g || {}; const st = (g.attack || g.health) ? [`+${Number(g.attack)||0}/+${Number(g.health)||0}`] : [];
  return st.concat(Object.entries(g).filter(([k])=> k !== 'attack' && k !== 'health').map(([k, v])=>{ const pd = PASSIVE_DEFS.find(p=> p.key===k); return `${SKILL_ICON[k] ? SKILL_ICON[k] + ' ' : ''}${pd ? pd.label : k}${valSuffix(v)}`; })).join(', '); }
function eng17MigrateHatchling(c, baseline){
  if(!c) return c; const baby = c.kind === 'baby' || (!('kind' in c) && baseline && baseline.kind === 'baby');
  const e = c.effects || {}, ls = c.levelSkills || null, l1 = ls && (ls[1] || ls['1']), l0 = ls && (ls[0] || ls['0']);
  const hasFodderKey = e.fodder != null || !!(l1 && l1.fodder != null) || !!(l0 && l0.fodder != null);
  const babyStem = baby && l1 && l1.stem === true && !l1.stemGrant;
  const babyOld1 = baby && l1 && (l1.hatchling || l1.fodder != null);
  const needs = hasFodderKey || babyStem || (baby && !!(l0 && (l0.hatchling || l0.fodder != null))) || (baby && !(l1 && l1.hatchling));
  if(!needs) return c;
  const out = Object.assign({}, c), ne = Object.assign({}, e);
  if(ne.fodder != null){ if(ne.fodder) ne.hatchling = true; delete ne.fodder; } out.effects = ne;
  const nls = Object.assign({}, ls || {});
  if(baby){ const n1 = Object.assign({}, l1 || {}), n0 = Object.assign({}, l0 || {}); delete nls['1']; delete nls['0'];
    delete n1.fodder; if(n1.stem === true && !n1.stemGrant) delete n1.stem; delete n0.fodder; delete n0.hatchling;
    n1.hatchling = true; nls[1] = n1; if(Object.keys(n0).length) nls[0] = n0; out.levelSkills = nls; }
  else if(l1 && l1.fodder != null){ const n1 = Object.assign({}, l1); delete nls['1']; delete n1.fodder; n1.hatchling = true; nls[1] = n1; out.levelSkills = nls; }
  return out;
}
function e22FortifyText(v){ const p = e22FortifyParts(v), w = {health:n=> TX('ui.e22-fp-health', {n}), thorns:n=> TX('ui.e22-fp-thorns', {n}), regen:n=> TX('ui.e22-fp-regen', {n}), bolt:n=> TX('ui.e22-fp-bolt', {n}), shield:n=> TX('ui.e22-fp-shield', {n}), armor:n=> TX('ui.eng27-fp-armor', {n})};
  return E22_FP.filter(k=> p[k]).map(k=> w[k](p[k])).join(', '); }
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
function zoneLifeText(r){ return r === 'once' ? TX('ui.zones2-once') : r === 'fight' || r === null ? TX('ui.zones2-fight') : TX('ui.zones2-rounds', {n: Number(r) || 3, s: Number(r) === 1 ? '' : 's'}); }
function eng36Num(n){ return String(Math.round((Number(n) || 0) * 100) / 100); }
function deckRankBlockFor(counts, id, defs, leaders){ try{ return BramblewoodBudget.deckRankBlock(counts, id, defs, leaders); }catch(e){ return null; } }
function deckRankProblemText(counts, leaders){ let over = []; try{ over = BramblewoodBudget.deckRankOver(counts, getCardDefs(), leaders); }catch(e){}
  if(!over.length) return ''; const o = over[0]; return TX('toast.dr-deck-over-cap', {rank: _t(deckRankLabel(o.rank)), n: o.n, cap: o.cap, out: o.n - o.cap}); }
function isStructure(d){ return archetypesOf(d).includes('Structure') || d.type==='Structure'; }
function cardFrameKind(d, opts){
  opts = opts || {};
  if(opts.frameKind && CARD_FRAMES[opts.frameKind]) return opts.frameKind;
  if(opts.isCastle) return 'castle';
  if(/\b(env-card|match-field-tile)\b/.test(opts.extraClass||'')) return 'field';
  return cardBackingKind(d);
}
function waveParts(v, e){
  const pick = Array.isArray(v) ? v[0] : (e && e.wave != null ? e.wave : v), way = ['left', 'right', 'alternate'].includes(pick) ? pick : 'either';
  const raw = Array.isArray(v) ? v[1] : (e && Number(e.waveN)) || (e && typeof e.wave === 'number' ? e.wave : 0) || 1;
  return {way, n: raw === 'N' ? 'N' : Math.max(1, Math.round(Number(raw)) || 1)};
}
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
function skillRevealSave(st){ try{ localStorage.setItem(SKILL_REVEAL_KEY, JSON.stringify(st)); }catch(e){} skillRevealMemo = null; }
function hiddenSkillsOf(d){ const e = d && d.effects; if(!e) return []; const h = hiddenSkillSet();
  const out = h.size ? [...h].filter(k=> skillValOn(e[k]) || (SKILL_REVEAL_PARTS[k]||[]).some(x=> skillValOn(e[x]))) : [];
  undiscoveredSkillsOf(d).concat(bt3Unpremiered(d)).forEach(k=>{ if(!out.includes(k)) out.push(k); }); return out.filter(k=> !SKILL_PART_KEYS.has(k)); }
function skillOrderSort(items, keyOf){ return items.map((x, i)=> [x, i, skillOrderRank(keyOf(x))]).sort((a, b)=> a[2] - b[2] || a[1] - b[1]).map(a=> a[0]); }
function nextMatchRng(){
  currentMatchSeed = forcedNextSeed!=null ? forcedNextSeed : (Math.floor(Math.random()*0xFFFFFFFF)>>>0);
  forcedNextSeed = null;
  return seededRng(currentMatchSeed);
}
function cheat2Hash(s){ s = 'bw-cheat2|' + String(s); let h = 2166136261; for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
function cheat2WalletOf(w){ const o = {}; Object.keys(CHEAT2_GAIN_CAP).forEach(k=>{ o[k] = Number((w || {})[k]) || 0; }); return o; }
function cheat2Boot(){
  try{ const ls = cheat2Ls(), raw = ls && ls.getItem(CHEAT2_SEALED[0]); if(raw) cheat2Rebase(JSON.parse(raw)); }catch(e){}
  cheat2SealCheck(); cheat2Clock(null);
}
function saveDiscovered(){ try{ localStorage.setItem(DISCOVERED_KEY, JSON.stringify(Array.from(myDiscoveredCardIds))); }catch(e){} }
function codexRevealedForPlayer(id, d){
  if(myUnlockedCardIds && myUnlockedCardIds.has(id)) return true;
  if((myCardCopies[id]||[]).length) return true;
  if(seenCardIds().has(id)) return true;
  try{ const pool = packPoolOf(d); if(pool === 99) return featureUnlocked('wanderer'); if(pool) return featureUnlocked('shop'); }catch(e){}
  return false;
}
function faction2MapOf(id){ return FACTION2_MAP[id] != null ? FACTION2_MAP[id] : OBTAIN_MAP_OF.pack; }
function cardObtainableFrom(d){
  if(isEasterEgg(d)) return null;
  if(typeof rw3IsReward === 'function' && (rw3IsReward(d) || (rw3IsBaby(d) && rw3Want(d) > 0))) return 'skirmish';
  const src = cardSourceOf(d);
  if(src.kind==='pack') return isBasicPackSource(src) && !basicPackTierOf(d) ? null : 'pack';
  if(src.kind==='map' && src.node) return 'skirmish';
  if(src.kind==='base') return 'base';
  if(src.kind==='raid') return 'raid';
  if(src.kind==='nest') return 'nest';
  if(src.kind==='smith') return 'smith';
  if(src.kind==='secret') return 'secret';
  if(src.kind==='quest') return 'quest';
  if(src.kind==='clan') return 'clan';
  if(src.kind==='starpath') return 'starpath';
  if(basicPackTierOf(d)) return 'pack';
  return null;
}
function mapBandColour(n){
  n = Math.max(0, n|0);
  if(n <= 20){ const t = n/20, [r, g, b] = hslToRgb(38, 55 - t*10, 74 - t*50); return `rgb(${Math.min(255, Math.round(r + 25*t))} ${Math.round(g)} ${Math.round(b)})`; }
  const t = Math.min(1, (n - 21)/19); return `hsl(${Math.round(85 + t*195)} ${Math.round(60 - t*15)}% ${Math.round(58 - t*30)}%)`;
}
function tutSideNodeGated(map, node){
  try{ if(!map || map.id !== 'mtut' || !node || TUT_SIDE_GATE[node.key] == null || (typeof conquestLayoutEdit !== 'undefined' && conquestLayoutEdit)) return false;
    return (mapsPassed() + 1) < TUT_SIDE_GATE[node.key];
  }catch(e){ return false; }
}
function hofBlocked(d, defs){
  if(!isHofVariant(d)) return false;
  if(d.hallOfFame.draft) return true;
  if(d.hallOfFame.variant==='antique') return !antiqueCheck(d, defs || getCardDefs()).ok;
  return false;
}
async function initUserAuth(){
  try{
    if(!window.claude || !window.claude.use) return;
    const user = await window.claude.use('user');
    if(!user) return;
    const pill = document.getElementById('userPill'), textEl = document.getElementById('userPillText');
    if(!pill || !textEl) return;
    const isOwner = (typeof user.isOwner==='function') && user.isOwner();
    let label = isOwner ? 'You (owner)' : 'Signed in';
    if(typeof user.id==='function' && typeof user.profiles==='function'){
      try{
        const myId = user.id();
        const profiles = await user.profiles([myId]);
        const name = profiles && profiles[myId] && profiles[myId].name;
        if(name) label = isOwner ? `${name} (owner)` : name;
      }catch(e){   }
    }
    textEl.textContent = label;
    pill.hidden = false;
    pill.title = isOwner
      ? "You're viewing this as its owner (Bramblewood Arena's real identity signal — not general-public Google sign-in; see the design notes)."
      : "Recognized via claude.ai's own per-organization identity, not a public Google account.";
  }catch(e){   }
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
function eng27FortPipsHTML(side){ const f = eng27FortOf(side); if(!f) return ''; const pips = ENG27_FORT_PIPS.filter(([k])=> f[k] > 0);
  return pips.length ? `<div class="eng27-fort" aria-label="${escapeAttr(TX('ui.eng27-fort-label'))}">${pips.map(([k, ic, tx])=> `<span class="abadge eng27-fp eng27-fp-${k}" title="${escapeAttr(TX(tx, {n: f[k]}))}">${ic}${f[k]}</span>`).join('')}</div>` : ''; }
function resetTextFilters(root, opts){
  resetTextFilterState();
  const cleared = [];
  try{ (root || document).querySelectorAll(TEXT_FILTER_SEL).forEach(el=>{ el.setAttribute('autocomplete', 'off'); if(el.value !== ''){ el.value = ''; cleared.push(el); } }); }catch(e){}
  if(!(opts && opts.silent)) cleared.forEach(el=>{ try{ el.dispatchEvent(new Event('input', {bubbles:true})); }catch(e){} });
  return cleared.length;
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
function codexReloadSticky(){ try{ const o = uiSticky('codex'); delete o.showTest; Object.assign(codexFilter, o); codexViewMode = codexViewModeStored(); codexSeparate = codexSeparateStored(); codexFlatById = localStorage.getItem('bramblewood_codex_flat_v1') === '1'; }catch(e){} }
function cfDefaults(){ return {archetype:'', animal:'', phylum:'', rarity:'', mechLine:'', skills:[], sort:'cost', dir:'asc'}; }
function bwArtRetryAll(){
  if(document.hidden || navigator.onLine === false) return;
  bwArtRetry.forEach(img=>{ bwArtRetry.delete(img); const u = img.getAttribute('src'); if(!img.isConnected || !u) return;
    img.onload = ()=>{ img.onload = null; img.style.visibility = ''; const f = img.nextElementSibling; if(f) f.style.display = 'none'; };
    img.style.display = ''; img.style.visibility = 'hidden'; img.src = u; });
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
function loadBattlefieldBgOverride(){ try{ return localStorage.getItem(BATTLEFIELD_BG_KEY) || 'auto'; }catch(e){ return 'auto'; } }
function nmWidthEm(name){ name = String(name || '');
  try{ if(NM_W_CACHE.has(name)) return NM_W_CACHE.get(name);
    if(typeof document !== 'undefined' && document.fonts && (nmFontOk || (nmFontOk = document.fonts.check('700 20px "Baloo 2"')))){ nmCtx = nmCtx || document.createElement('canvas').getContext('2d'); nmCtx.font = '700 100px "Baloo 2"' + (document.documentElement.lang && document.documentElement.lang !== 'en' ? ', ' + (getComputedStyle(document.body).fontFamily || 'sans-serif') : ''); const w = nmCtx.measureText(name).width / 100; NM_W_CACHE.set(name, w); return w; } }catch(e){}
  let w = 0; for(const ch of name){ w += /[iIl1j.,'’:;!|]/.test(ch) ? .3 : /[ftr\- ]/.test(ch) ? .36 : /[mwMW@]/.test(ch) ? .75 : /[A-Z]/.test(ch) ? .63 : .52; } return w; }
function armorN(v){ return v === true ? 1 : Math.max(0, Math.round(Number(v)||0)); }
function cardTileHTML(d, opts){
  opts = opts||{};
  if(d.cardType === 'materia' && !(opts.asCard || opts.live || opts.hand)) return matTileHTML(d, opts);
  const isCustom = !!liveCards[d.id];
  const locked = !!d.locked && !opts.inPlay;
  const [rA, rB] = rarityStops(d.rarity||'common');
  const isCastle = !!opts.isCastle;
  const costParts = isCastle ? [] : costBadgeParts(d);
  const magnetic = !!opts.magnetic;
  const hasLiveHp = isCastle && opts.liveHp!=null;
  const hpBadgeText = hasLiveHp ? Math.max(0,opts.liveHp) : d.health;
  const crackCls = hasLiveHp ? (' crack-'+crackStage(opts.liveHp, d.health)) : '';
  const hpBarHTML = '';
  const live = opts.live || null, hand = opts.hand || null, inMatch = !!(live || hand);
  if(live){
    return `<div class="card-tile ${cardFrameClasses(d, opts)  } ${rarityTierClass(d.rarity)} ${d.art?(d.artExtended?'art-extended':'art-framed'):'no-art'} ${foilClass(d)} ${biomeClass(d)} ${isDevilryDef(d)?'is-devilry':''} ${(d.effects||{}).supreme?'is-supreme':''} ${d.prestigeClass||''} ${opts.extraClass||''}" data-defid="${d.id}"${cardSizeAttr(opts)  } style="--rarity-a:${rA}; --rarity-b:${rB}${/\bis-shiny\b/.test(opts.extraClass||'') ? `; --shiny-hue:${shinyHue(d.id)}deg` : ''}">
      ${live.waitHTML||''}${archMarkHTML(d, !!live.waitHTML, true)}
      ${''  }
      ${d.level > (d.baseLevel||0) && !opts.fog ?`<div class="levelbadge" title="Forged to Level ${d.level}">Lv${d.level}</div>`:''}
      ${d.prestigeTier?`<div class="prestigebadge" title="Prestige: ${d.prestigeLabel}">${d.prestigeIcon}</div>`:''}
      ${live.overlaysHTML||''}
      <div class="ico">${cardIcoHTML(/p3a-/.test(opts.extraClass || '') ? p3ArtOf(d, opts.extraClass) : d, !!opts.lazyArt)}</div>
      ${ui3TintHTML(d)}<div class="rarity-band"></div>${CARD_FRAME_HTML}
      ${nmHTML(d.name||live.fallbackName||'', costParts, live.waitHTML ? 0 : d.wait)  }
      <div class="stats"><span class="atk${live.atkZero && !opts.fog ? ' is-atk-zero' : ''}${opts.fog && !opts.fog.atk ? '' : atkPlateCls(d)}">${atkElementOf(d) && !(opts.fog && !opts.fog.atk) ? String(live.atkLabel).replace('<i class="sg">⚔</i>', `<i class="sg">${atkGlyphOf(d)}</i>`) : live.atkLabel}</span><span class="hp${ui23Unhealth(d)}"><i class="sg">❤</i>${live.hp}</span>${opts.fog ? '' : armorRowOf(d, live.armor)}</div>
      ${opts.fog ? fogChipsHTML(d, opts.fog.skill) : abilityBadges(d, {compact:true, live: {wait: live.wait||0, uid: live.uid, firedOnce: live.firedOnce, stunned: live.stunned, frozen: live.frozen, asleep: live.asleep, speed: live.speed, _hasteQuick: live._hasteQuick, diveAloft: live.diveAloft  , inBloom: live.inBloom, bloomed: live.bloomed, bloomCopy: live.bloomCopy  , packChain: live.packChain, packChainBonus: live.packChainBonus, pid: live.pid  , blind: live.blind  , shieldAmt: live.shieldAmt  , cowering: !!live.cowering  , en5On: live.en5On != null ? live.en5On : (live._en5On || ''), ctxOn: live.ctxOn != null ? live.ctxOn : (live._ctxOn || '')  }})}
      ${live.bottomHTML||''}
    </div>`;
  }
  return `<div class="card-tile ${cardFrameClasses(d, opts)  } ${d.field?'is-field':''} ${isDevilryDef(d)?'is-devilry':''} ${(d.effects||{}).supreme?'is-supreme':''} ${rarityTierClass(d.rarity)} ${locked?'locked':''} ${d.token && !inMatch?'is-token':''} ${d.art?(d.artExtended?'art-extended':'art-framed'):'no-art'} ${foilClass(d)} ${isCastle?'is-castle':''}${crackCls} ${magnetic?'card-tile-magnetic':''} ${biomeClass(d)} ${d.prestigeClass||''} ${opts.extraClass||''}${chromaCls(d.id)}" data-defid="${d.id}"${cardSizeAttr(opts)} ${opts.extraAttrs||''} style="--rarity-a:${rA}; --rarity-b:${rB}${/\bis-shiny\b/.test(opts.extraClass||'') ? `; --shiny-hue:${shinyHue(d.id)}deg` : ''}">
    ${hand && hand.whyNot?`<div class="whynot-tag">${escapeHtml(hand.whyNot)}</div>`:''}${hand && hasSacrificeTrigger(d) ? SAC_TEETH_HTML : ''}
    ${locked?'<div class="lockbadge">🔒</div>':''}
    ${''  }
    ${isCustom&&!hand&&adminModeEnabled  ?'<div class="editbadge" title="Edited from baseline">✎</div>':''}${hand ? '' : artReviewBadgeHTML(d)  }
    ${d.level > (d.baseLevel||0)?`<div class="levelbadge" title="Forged to Level ${d.level}">Lv${d.level}</div>`:''}
    ${d.prestigeTier?`<div class="prestigebadge" title="Prestige: ${d.prestigeLabel} — cosmetic only, no stat change">${d.prestigeIcon}</div>`:''}
    ${isCastle || hand ? '' : socketSlotHTML(d)  }
    ${isCastle ? '' : equipTimeBadgeHTML(d)  }${isCastle ? '' : e10HardyBadgeHTML(d)  }
    ${isCastle
      ? (opts.sideLabel?`<div class="castle-side-label" title="${escapeAttr(opts.sideLabel)} Bramble">${opts.sideLabel}</div>`:'')
      : `${costParts.length?`<div class="costbadge" title="Cost to play">${costParts.join('')  }</div>`:''}
    ${d.wait>0?`<div class="waitbadge" title="Wait — turns before it can act after being played">${pipsHTML('⏳', d.wait, 'wait')}</div>`:''}${archMarkHTML(d, d.wait>0, false)}
    ${d.darkSummon && !cardFrameArch(d, cardBackingKind(d))  ?`<div class="darkbadge" title="Dark Summon — uses your Dark Summon for the turn (1 a turn), not your normal play">⛧</div>`:''}`}
    <div class="ico">${cardIcoHTML(/p3a-/.test(opts.extraClass || '') ? p3ArtOf(d, opts.extraClass) : d, !!opts.lazyArt)  }</div>
    ${ui3TintHTML(d)}<div class="rarity-band"></div>${CARD_FRAME_HTML}
    ${nmHTML(d.name||'', costParts, d.wait)  }
    ${hasLiveHp?'<div class="castle-cracks" aria-hidden="true"></div>':''}${hpBarHTML}
    ${d.field ? `<div class="stats field-stats" title="${escapeAttr(d.field.title || `Field card: changes the whole battlefield for ${d.field.rounds||3} rounds`)}"><span class="fld">${d.field.label || `🌐 Field · ${d.field.rounds||3} rounds`}</span></div>` : d.cardType==='materia' ? `<div class="stats field-stats" title="Materia: a crafting material"><span class="fld">💠 Materia</span></div>` : d.cardType==='spell' ? `<div class="stats field-stats" title="${escapeAttr(spellText(d))}"><span class="fld">✨ Spell</span></div>` : d.cardType==='equipment' ? `<div class="stats eq-stats"><span class="atk${(Number(d.attack)||0) <= 0 ? ' is-atk-zero' : ''}"><i class="sg">⚔</i>+${d.attack||0}</span><span class="hp"><i class="sg">❤</i>+${d.health||0}</span>${armorRowOf(d)}</div>` : `<div class="stats">${isCastle?'':(atkElementOf(d) ? `<span class="atk${atkPlateCls(d)}${(Number(d.attack)||0) <= 0 ? ' is-atk-zero' : ''}" ${atkElementOf(d) === 'magic' ? ' title="Magic attack"' : ''}><i class="sg">${atkGlyphOf(d)}</i>` : `<span class="atk${(Number(d.attack)||0) <= 0 ? ' is-atk-zero' : ''}"><i class="sg">⚔</i>`)+(isCastle ? d.attack : amendNum(d.attack||0, ownDefOf(d).attack||0))+'</span>'}<span class="hp${ui23Unhealth(d)}"><i class="sg">❤</i>${hasLiveHp ? hpStatHTML(hpBadgeText, opts.liveHp, d.health, opts.ownHealth != null ? opts.ownHealth : d.health) : isCastle ? hpBadgeText : amendNum(d.health, ownDefOf(d).health)}</span>${isCastle ? (opts.armorRow || '') : armorRowOf(d)}</div>`}
    ${abilityBadges(d, {compact: !!(hand || inMatch), hand: !!hand  , live: (opts.live && opts.live.wait!=null) ? {wait: opts.live.wait} : null})}
    ${isCastle||hand?'':pitchYieldBadgeHTML(d)}${/\bp3s\b/.test(opts.extraClass||'') ? P3_FX_HTML : ''}${/\bp3-sheen\b/.test(opts.extraClass||'') ? P3_SHEEN_HTML : ''  }
  </div>`;
}
function zeitLitNow(k, bopts){
  if(bopts && bopts.live && typeof ENG25_STATE_CHIPS !== 'undefined' && ENG25_STATE_CHIPS.has(k)){   const lv = bopts.live, on = String((lv.en5On != null ? lv.en5On : lv._en5On) || '').split(',').concat(String((lv.ctxOn != null ? lv.ctxOn : lv._ctxOn) || '').split(',')); return on.includes(k); }
  if((k !== 'diurnal' && k !== 'nocturnal') || !(bopts && bopts.live)) return false;
  try{ const m = (typeof matchState !== 'undefined') ? matchState : null; if(!m || m.over || !m.engine || !m.engine.zeitPhase) return false;
    const ph = m.engine.zeitPhase(); return ph === 'twilight' || (k === 'diurnal' ? ph === 'day' : ph === 'night'); }catch(e){ return false; }
}
function loadCardStats(){ try{ const o = JSON.parse(localStorage.getItem(CARD_STATS_KEY) || 'null'); if(o && typeof o === 'object' && !Array.isArray(o)) return o; }catch(e){} return {}; }
function detailStill(){ try{ return reducedMotion() || !fxAtLeast('med'); }catch(e){ return false; } }
function isEquipmentDef(d){ return !!(d && d.cardType === 'equipment'); }
function nodeFirstClearCardIds(mapId, nodeKey){ const own = nodeRewardCardIds(mapId, nodeKey).concat(typeof rw3NodeIds === 'function' ? rw3NodeIds(mapId, nodeKey) : []); return own.concat(nodeFirstPackCardIds(mapId, nodeKey).filter(id=> !own.includes(id))); }
function openCardEditor(){ return ensureGroup("admin").then(()=> openCardEditor.apply(this, arguments)); }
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
function readEditorFormIntoCard(){ return ensureGroup("admin").then(()=> readEditorFormIntoCard.apply(this, arguments)); }
function ownedCardIds(defs){ defs = defs || getCardDefs(); const out = new Set(), add = id=>{ const d = defs[id]; if(d && id.indexOf('~') < 0 && !d.derivedFrom && !d.test && !d.token && !d.hero && d.cardType !== 'materia') out.add(id); };
  if(myUnlockedCardIds) myUnlockedCardIds.forEach(add); Object.keys(myCardCopies || {}).forEach(id=>{ if((myCardCopies[id] || []).length) add(id); }); return out; }
function loadClaimedAchievements(){
  try{ const raw = localStorage.getItem('bramblewood_arena_achievements'); if(raw){ const arr = JSON.parse(raw); if(Array.isArray(arr)) return new Set(arr); } }catch(e){}
  return new Set();
}
function isSignedIn(){ return !!cloudUserId && !cloudIsAnonymous; }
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
function walletAny(){ let v = null; try{ v = JSON.parse(localStorage.getItem(WALLET_KEY) || 'null'); }catch(e){} return v || walletMem; }
function walletAdopt(){ let t = null; try{ t = localStorage.getItem(WALLET_TEXT_KEY); }catch(e){} if(!t || t === walletTab) return; walletTab = t; myCurrencies = loadCurrencies(); try{ cheat2Rebase(myCurrencies); }catch(e){} }
function walletStep(w, rec){ if(typeof cloudCardAdmin !== 'undefined' && cloudCardAdmin) return w;
  const up = k=> w[k] - Number(rec.b[k]), over = Object.keys(WALLET_CAP).filter(k=> k in w && rec.b[k] != null && up(k) > WALLET_CAP[k]); if(!over.length || over.some(k=> up(k) > WALLET_CAP[k] + (Number((rec.g || {})[k]) || 0))) return w;
  const o = Object.assign({}, w); over.forEach(k=>{ o[k] = Number(rec.b[k]) + WALLET_CAP[k]; }); return o; }
function walletIdle(){ return Promise.race([cloudCurPushInFlight || 0, new Promise(res=> setTimeout(res, 5000))]); }
async function cloudPullState(){
  if(!sbClient || !cloudUserId) return false;
  let ok = true;
  try{
    const { data: cur, error: curErr } = await cloudAnswer('wallet', cloudUserId);
    if(curErr) ok = false;
    if(cur){
      if(await walletSettle(cur, cloudUserId, true) === null) return false;
      try{ if(typeof cheat2Rebase === 'function') cheat2Rebase(myCurrencies); }catch(e){}
      settleRaidPoints();
      saveCurrencies(true);
    }
    const uid = cloudUserId;
    let { data: unlocks, error: unlocksErr } = await cloudAnswer('unlocks', uid);
    if(unlocksErr && cloudCopiesColumn !== false && cloudCopiesColumnMissing(unlocksErr)){ cloudCopiesColumn = false; ({ data: unlocks, error: unlocksErr } = await cloudCardRows(uid, 'card_id, level')); }
    if(uid !== cloudUserId) return false;
    const base = !unlocksErr && typeof sync2BaseRead === 'function' ? sync2BaseRead(uid) : null;
    if(unlocksErr) ok = false;
    else if(typeof net1CardSeed === 'function') net1CardSeed(unlocks);
    let merged = !unlocksErr && Array.isArray(unlocks) && !unlocks.length;
    if(unlocks && unlocks.length){
      myUnlockedCardIds = new Set(unlocks.map(row=>row.card_id).concat(base ? Array.from(myUnlockedCardIds).filter(id=> !(id in base)) : []));
      const byCopies = typeof copyModelOn === 'function' && copyModelOn();
      if(byCopies) try{ const stale = typeof copiesOtherTab === 'function' && copiesOtherTab(); cloudApplyCopyLevels(unlocks, base); merged = !stale; }catch(e){}
      myCardLevels = {};
      unlocks.forEach(row=>{ if(row.level > 0 && !(byCopies && Array.isArray(row.copies) && row.copies.some(x=> x && (x.l | 0) >= row.level))) myCardLevels[row.card_id] = row.level; });
      try{ copyModelSyncAll(); }catch(e){}
      saveUnlockedCardIds(true); saveCardLevels(true);
    }
    if(merged && typeof sync2BaseHold === 'function') sync2BaseHold(unlocks, true, uid);
  } catch(e){ ok = false;   }
  try{ await deckSyncPull('load'); }catch(e){}
  return ok;
}
function cloudBlossomsColumnMissing(error){ return !!error && /blossoms/i.test(error.message || ''); }
function deckSyncWrite(key, v){ try{ localStorage.setItem(key, JSON.stringify(v)); }catch(e){} }
function deckSyncSeed(decks){ deckSyncHashes = {}; (decks || []).forEach(d=>{ if(d && d.id) deckSyncHashes[d.id] = deckContentHash(d); }); }
function deckSyncOnWake(){
  if(!isSignedIn() || (typeof document !== 'undefined' && document.hidden)) return;
  const t = Date.now(); if(t - deckSyncLastWake < DECK_SYNC_WAKE_MS) return; deckSyncLastWake = t;
  if(typeof cloudLook === 'function') return cloudLook();
  deckSyncPull('wake');
}
function setDeckSyncState(s){ deckSyncState = s; }
function fix3SetSignupPending(uid){ try{ if(uid) localStorage.setItem(FIX3_SIGNUP_PENDING_KEY, String(uid)); else localStorage.removeItem(FIX3_SIGNUP_PENDING_KEY); }catch(e){} }
function grantCurrency(kind, amount){
  walletAdopt();
  if(!CURRENCY_META[kind] || !(amount>0)) return;
  if(kind === 'kroon' && KROONI_RETIRED) return;
  myCurrencies[kind] = (myCurrencies[kind]||0) + amount; walletGranted(kind, amount);
  try{ if(typeof cheat2NoteGrant === 'function') cheat2NoteGrant(kind, amount); }catch(e){}
  saveCurrencies();
}
function econScale(src, kind, n){ n = Number(n) || 0; if(n <= 0) return 0; const m = econMult(src, kind); return m === 1 ? n : Math.max(1, Math.round(n * m)); }
function raidTicketModel(){ return typeof BramblewoodRaid !== 'undefined' ? BramblewoodRaid : null; }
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
function effectsAtLevel(b, L, fx0){
  const fx = Object.assign({}, fx0 || (b && b.effects) || {}), ls = b && b.levelSkills;
  if(ls){ const ks = Object.keys(ls).map(Number).sort((x, y)=> x - y);
    ks.filter(k=> k > L).forEach(k=> Object.keys(ls[k] || {}).forEach(x=>{ delete fx[x]; }));
    ks.filter(k=> k <= L).forEach(k=> Object.assign(fx, ls[k])); }
  if((Number(L) || 0) < 1) ['hatchling', 'regen'].forEach(k=>{ delete fx[k]; });
  if(b && b.levelBonus && typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget.levelBonusAt){ const lb = BramblewoodBudget.levelBonusAt(b, L, typeof cardBaseLevel === 'function' ? cardBaseLevel(b) : 1); if(lb) Object.assign(fx, typeof eng35Expand === 'function' ? eng35Expand(lb.skills) : lb.skills); }
  return fx; }
function pitchingUnlocked(){
  try{ if(localStorage.getItem(PITCH_OPEN_KEY) === '1') return true; }catch(e){}
  let open = false;
  try{ const p = loadConquestProgress(), m1 = CONQUEST_MAPS.find(m=> m.id==='m1'); const last = m1 && m1.nodes.filter(n=> n.kind!=='tutorial').slice(-1)[0];
    if(last && p.completed.includes(conquestNodeId('m1', last.key))) open = true;
    if(p.completed.some(id=> !String(id).startsWith('m1'))) open = true; }catch(e){ open = true; }
  try{ const defs = CARD_DEFS_BASELINE || {}; if([...myUnlockedCardIds].some(id=> ((liveCards[id] || defs[id] || {}).cost||0) > 0)) open = true; }catch(e){}
  if(open){ try{ localStorage.setItem(PITCH_OPEN_KEY, '1'); }catch(e){} }
  return open;
}
function loadPitchHeld(){ try{ return JSON.parse(localStorage.getItem(PITCH_HELD_KEY) || '[]'); }catch(e){ return []; } }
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
function copyModelSync(id){
  const a = myCardCopies[id]; if(!a || !a.length) return a || [];
  for(let i = 0; i < a.length; i++){ if(!a[i] || typeof a[i] !== 'object') a[i] = {foil:false}; const c = a[i]; if(!c.uid) c.uid = newCopyUid(); if(!Number.isFinite(c.level)) c.level = copyBaseLevelOf(id); }
  const want = Number(myCardLevels[id]) || 0, top = topCopyLevel(id);
  if(want > top){ const c = a[bestCopyIdx(id)]; c.level = Math.min(LIMIT_BREAK_LEVEL, want); if(c.level > 0) delete c.hatch; }
  else if(top > want && (top > 0 || myCardLevels[id] != null)) myCardLevels[id] = top;
  return a;
}
function syncBestLevel(id){ const top = topCopyLevel(id); if(top < 0) return; if(top > 0 || myCardLevels[id] != null) myCardLevels[id] = top; }
function cloudCopiesOf(id){ const a = myCardCopies[id] || []; if(!a.length) return typeof myUnlockedCardIds !== 'undefined' && myUnlockedCardIds.has(id) ? [] : null;
  return copyOrder(id).slice(0, 200).map((i, k)=>{ const c = a[i], L = copyLevel(id, c), o = {u: c.uid, l: L}, fr = Math.min(L, c.free | 0);
    if(!k) o.v = 1; if(c.foil) o.f = c.finish || 1; if(c.shiny) o.s = 1; if(fr > 0) o.i = fr; return o; }); }
function isDevHost(){ try{ if(BW.packed) return false; const h = location.hostname; return location.protocol === 'file:' || h === 'localhost' || h === '127.0.0.1' || /\.local$/.test(h); }catch(e){ return false; } }
function syncAdminModeToAccount(){
  const was = adminModeEnabled;
  try{ adminModeEnabled = adminAllowed() && localStorage.getItem(ADMIN_MODE_KEY)==='1'; }catch(e){ adminModeEnabled = false; }
  syncTestRules();
  try{ c13SyncAdminSubMaps(); }catch(e){}
  bwAdminWarm();
  if(was !== adminModeEnabled){ try{ if(!adminModeEnabled) codexShowUnseen = false; }catch(e){}
    try{ if(matchState){ if(!matchState.resolving && !matchState.over) renderMatchUI(); } else if(currentTab) switchTab(currentTab); }catch(e){} }
}
function testRuleOn(k){ try{ return !!(adminModeEnabled && testRulesStored()[k]); }catch(e){ return false; } }
function saveForgeCredit(){ try{ localStorage.setItem(FORGE_CREDIT_KEY, JSON.stringify(myForgeCredit)); }catch(e){} }
function loadMyCharacter(){
  try{
    const raw = localStorage.getItem('bramblewood_arena_character');
    if(raw && CHARACTER_DEFS[raw]) return raw;
  }catch(e){}
  return 'castle';
}
function canLeadDef(d){
  if(!d || d.token || d.test || d.hero || !(!d.cardType || d.cardType === 'unit')) return false;
  if(d.effects && (d.effects.leader || d.effects.dictator)) return true;
  return RARITY_TIER_BANDS.indexOf(d.rarity || 'common') >= RARITY_TIER_BANDS.indexOf('heroic');
}
function matchLeaderId(){ const defs = getCardDefs(); return myLeaderId && canLeadDef(defs[myLeaderId]) ? myLeaderId : null; }
function myCastleDef(){ const base = CHARACTER_DEFS[myCharacterId] || CHARACTER_DEFS['castle']; return brambleChar(castleLeveled(base, castleLevelOf(base && base.id))); }
function loadJSONKey(k){ try{ return JSON.parse(localStorage.getItem(k)||'{}') || {}; }catch(e){ return {}; } }
function saveActiveDeckId(){ try{ localStorage.setItem('bramblewood_arena_active_deck', activeDeckId); }catch(e){} }
function deckGlobalsFromActive(){
  const d = getActiveDeck(); if(!d) return;
  myCharacterId = d.characterId || 'castle';
  myLeaderId = deckLeaderIdOf(d);
  try{ localStorage.setItem('bramblewood_arena_character', myCharacterId); localStorage.setItem('bramblewood_arena_leader', myLeaderId); }catch(e){}
}
function switchActiveDeck(id){
  const d = myDecks.find(x=>x.id===id);
  if(!d) return;
  activeDeckId = id; saveActiveDeckId();
  myDeckCounts = Object.assign({}, d.counts||{}); myDeckLooks = d.looks ? JSON.parse(JSON.stringify(d.looks)) : legacyDeckLooks(myDeckCounts);
  myCharacterId = d.characterId || 'castle';
  myLeaderId = deckLeaderIdOf(d);
  deckGlobalsLoading = true;
  try{ saveMyDeck(); saveMyCharacter(); saveMyLeader(); } finally { deckGlobalsLoading = false; }
}
function gemParts(k){ return k ? String(k).split('+').filter(x=> x) : []; }
function gemValid(k){ const p = gemParts(k); return p.length > 0 && p.every(x=> ENCHANTS[x]); }
function socketGemStats(base, kind){ const e = gemEnchant(kind) || {};
  return {attack: base.attack != null ? base.attack + (e.atk||0) : base.attack, health: base.health != null ? base.health + (e.hp||0) : base.health,
    enchant: kind, socketGem: kind, fx: e.fx ? Object.assign({}, base.fx||{}, e.fx) : base.fx}; }
function loadDungeonRun(){
  try{
    const raw = localStorage.getItem(DUNGEON_RUN_KEY);
    if(!raw) return null;
    const parsed = JSON.parse(raw);
    if(!parsed || typeof parsed.deckCounts!=='object' || !(parsed.stage>=1)) return null;
    return parsed;
  }catch(e){ return null; }
}
function liveCanWrite(){ return !!(sbClient && cloudUserId && LiveData.available!==false); }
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
function expeditionRegisterSave(){ if(typeof BramblewoodRogue === 'undefined') return false;
  if(!PROGRESS_KEYS.includes(EXP_SAVE_KEY)) PROGRESS_KEYS.push(EXP_SAVE_KEY); PROGRESS_MERGE_KEYS[EXP_SAVE_KEY] = (...a)=> BramblewoodRogue.mergeSave(...a);
  if(typeof BramblewoodExProgress !== 'undefined'){ if(!PROGRESS_KEYS.includes(EXP_PROGRESS_KEY)) PROGRESS_KEYS.push(EXP_PROGRESS_KEY); PROGRESS_MERGE_KEYS[EXP_PROGRESS_KEY] = (...a)=> BramblewoodExProgress.mergeProgress(...a); }
  return true; }
function sf1ProgressDelta(k, snap){
  const set = {}; Object.keys(snap).forEach(n=>{ if(sf1Print(snap[n]) !== k[n]) set[n] = snap[n]; });
  return {set, unset: PROGRESS_KEYS.filter(n=> k[n] && !(n in snap))};
}
function questsJoin(a, b){
  let A = null, B = null; try{ A = JSON.parse(a); B = JSON.parse(b); }catch(e){} if(!A || !B || typeof A !== 'object' || typeof B !== 'object') return a;
  const o = Object.assign({}, B, A), both = (x, y)=> Array.from(new Set([].concat(x || [], y || []))), later = (x, y)=> String(x || '') > String(y || ''), take = l=> l.forEach(k=>{ o[k] = B[k]; });
  if(later(B.week, A.week)) take(['week', 'weekly', 'claimedWeekly']);
  else if(A.week && A.week === B.week){ o.claimedWeekly = both(A.claimedWeekly, B.claimedWeekly); o.weekly = Object.assign({}, A.weekly); Object.entries(B.weekly || {}).forEach(([k, v])=>{ if(!(o.weekly[k] >= v)) o.weekly[k] = v; }); }
  if(later(B.day, A.day)) take(['day', 'daily', 'claimedDaily', 'dailyList', 'swapUsed']);
  else if(A.day && A.day === B.day){ const n = (q, x)=> (q.daily || {})[x.counter] || 0, done = (q, x)=> Math.max(0, Math.min(x.goal, n(q, x) - (x.base || 0))), at = (x, p)=> Object.assign({}, x, {base: n(A, x) - p}), L = (A.dailyList || []).slice();
    (B.dailyList || []).forEach(y=>{ const i = L.findIndex(x=> x.slot === y.slot), x = L[i];
      if(!x) L.push(at(y, done(B, y))); else if(x.id === y.id) L[i] = at(x, Math.max(done(A, x), done(B, y))); else if(!(A.claimedDaily || []).includes(x.id) && ((B.claimedDaily || []).includes(y.id) || (B.swapUsed && !A.swapUsed))) L[i] = at(y, done(B, y)); });
    o.dailyList = L; o.claimedDaily = both(A.claimedDaily, B.claimedDaily); o.swapUsed = !!(A.swapUsed || B.swapUsed); }
  return JSON.stringify(o);
}
async function sf1ProgressSend(uid, snap, h, now, shrinkOk){
  const T = ()=> sbClient.from('player_progress'), at = new Date(now).toISOString(), last = sf1ProgressMarkOf(uid, true), mark = shrinkOk ? null : sf1ProgressMarkOf(uid);
  const failed = e=>{ if(liveTableMissing(e)) LiveData.available = false; return false; };
  const landed = m=>{ if(uid === cloudUserId){ LiveData.cloudProgress = {uid, score: m.score}; sf1ProgressMark(m); } return true; };
  const put = async on=>{
    const d = sf1ProgressDelta(on.k, snap), m = {uid, at, score: progressScore(snap), h, k: sf1Prints(snap), x: on.x || [], w: sf1SavesNow(on.w, now)}; let r = null;
    if(!Object.keys(d.set).length && !d.unset.length) return landed(Object.assign(m, {at: on.at, w: on.w}));
    d.set[SF1_SAVES] = JSON.stringify(m.w);
    if(last) sf1ProgressMark(Object.assign({}, last, {p: sf1Open(last).concat(m).slice(-4)}));
    if(!sf1PatchMissing){ r = await sbClient.rpc('progress_patch_v2', {p_set: d.set, p_unset: d.unset.concat(PROGRESS_SHRINK_OK_KEY), p_expect: on.at, p_at: at}); if(r.error ? rpcMissing(r.error) : r.data && typeof r.data !== 'string'){ sf1PatchMissing = true; r = null; } }
    if(!r){ if(!on.data) return null; const o = {}; m.x.forEach(n=>{ o[n] = on.data[n]; }); r = await T().update({data: Object.assign(o, snap, {[SF1_SAVES]: d.set[SF1_SAVES]}), updated_at: at}).eq('profile_id', uid).eq('updated_at', on.at).select('updated_at'); }
    if(r.error) return failed(r.error);
    const t = Array.isArray(r.data) ? r.data[0] && r.data[0].updated_at : r.data; if(!t) return null;
    if(Date.parse(t) === now) return landed(m);
    sf1ProgressMark(null); return false;
  };
  let kept = LiveData.progressRow; LiveData.progressRow = null; if(kept && kept.uid !== uid) kept = null;
  if(mark && !kept){ const r = await put(mark); if(r !== null) return r; }
  if(!kept && matchState && !matchState.over) return false;
  for(let n = 0; n < 3; n++){
    let row = kept, there = {}; kept = null;
    if(!row){ const q = await T().select('data, updated_at').eq('profile_id', uid).maybeSingle(); if(q.error) return failed(q.error); row = q.data; }
    if(uid !== cloudUserId) return true;
    const had = row && row.data, score = had ? progressScore(row.data) : 0, was = h;
    if(had){ const cloud = sf1Now(row.data); progressUnionCloud(cloud); if(!shrinkOk) there = sf1Merge(cloud, last, sf1Known(sf1Last(last, row.data), score, progressScore(snap)), true); if(there.got){ progressReload(); try{ netRedraw(); }catch(e){} } snap = progressSnapshot(); h = snapshotHash(snap); if(LiveData.progressPushedHash === was) LiveData.progressPushedHash = h; }
    const mine = progressScore(snap);
    if(!had || shrinkOk){
      const { error } = await T().upsert({profile_id: uid, data: Object.assign({}, snap, {[SF1_SAVES]: JSON.stringify(sf1SavesNow({}, now))}, mine < score ? {[PROGRESS_SHRINK_OK_KEY]: '1'} : {}), updated_at: at}); if(error) return failed(error);
      landed({uid, at, score: mine, h, k: sf1Prints(snap), x: [], w: sf1SavesNow({}, now)}); if(shrinkOk && uid === cloudUserId){ sf1ProgressMark(null); try{ localStorage.removeItem(PROGRESS_SHRINK_OK_KEY); }catch(e){} } return true; }
    LiveData.cloudProgress = {uid, score}; if(mine < score) return false;
    const r = await put({at: row.updated_at, k: Object.assign(sf1Prints(row.data), there.stuck), x: sf1Foreign(row.data), w: sf1Saves(row.data), data: row.data}); if(r !== null) return r;
  }
  return false;
}
function dialogueSpeed(){ try{ const v = localStorage.getItem(DIALOGUE_SPEED_KEY); return DIALOGUE_SPEEDS[v] ? v : 'medium'; }catch(e){ return 'medium'; } }
function stackPlace(el, inner){
  el.style.removeProperty('top'); el.style.removeProperty('bottom');
  const n = inner || el; if(!n.offsetHeight) return true;
  const rs = (el.id === 'toastHost' ? [...el.children] : [n]).map(c=> c.getBoundingClientRect())  , off = inner ? inner.offsetTop : 0, slide = el.id === 'toastHost' ? 10 : 0  , b = {left: Math.min(...rs.map(r=> r.left)), right: Math.max(...rs.map(r=> r.right)), top: el.offsetTop + off, height: n.offsetHeight + slide}, y = stackFree(el, b) ?? (document.querySelector('.vl-hit') ? stackFree(el, b, ', .vl-hit') : null);
  if(y === null) return false;
  if(Math.abs(y - b.top) > 1){ el.style.setProperty('top', (y - off) + 'px', 'important'); el.style.setProperty('bottom', 'auto', 'important'); }
  return true;
}
function loadDialogueFlags(){ try{ return JSON.parse(localStorage.getItem(DIALOGUE_FLAGS_KEY)||'{}') || {}; }catch(e){ return {}; } }
function openShowcasePicker(){ return ensureGroup("admin").then(()=> openShowcasePicker.apply(this, arguments)); }
function loadUnlocks(){
  try{ const u = JSON.parse(localStorage.getItem(UNLOCKS_KEY)||'null'); if(u && u.unlocked) return u.sched1012 ? u : migrateSchedule20261012(u); }catch(e){}
  return migrateFeatureUnlocks();
}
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
function decorRevealed(mapId, key, fallback, progress){
  const a = decorAfter(mapId, key, fallback); if(!a) return true;
  progress = progress || loadConquestProgress();
  return (progress.completed||[]).includes(conquestNodeId(mapId, a));
}
function curioArt(c){ const f = loadDialogueFlags(); return c.paint && c.paint[f['cur:' + c.key]] || f['seen:' + c.dialogue] && c.then || c.key; }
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
function volcanoBand(p){ p = Number(p)||0; return p <= 5 ? 'Very low' : p <= 15 ? 'Low' : p <= 30 ? 'Medium' : p < 60 ? '1 in 2' : 'High'; }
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
function bwData(name){
  if(bwDataReady(name)) return Promise.resolve();
  if(typeof __BW_DATA !== 'undefined' && __BW_DATA[name]){ bwDataApply(name); return Promise.resolve(); }
  return BW_DATA_PENDING[name] || (BW_DATA_PENDING[name] = new Promise((res, rej)=>{
    const get = q=>{ const s = document.createElement('script'); s.src = BW_DATA_URLS[name] + q;
      s.onload = ()=>{ try{ bwDataApply(name); res(); }catch(e){ delete BW_DATA_PENDING[name]; rej(e); } };
      s.onerror = ()=>{ s.remove(); if(!q) get('?r=' + Date.now()); else { delete BW_DATA_PENDING[name]; rej(new Error('data file did not load: ' + name)); } };
      document.head.appendChild(s); };
    get(''); }));
}
function ensureGroup(name, retry){
  if(!BW_GROUP_URLS[name]) return Promise.resolve();
  if(name === 'vfxreel') return bwFx().then(()=> bwGroupScript(name, retry));
  if(name === 'admin') return bwAdminGroupP || (bwAdminGroupP = Promise.all(['admin-data', 'pro-fights'].map(bwData)).then(()=> bwGroupScript(name, retry)).catch(e=>{ bwAdminGroupP = null; try{ showToast(TX('net.something-went-wrong'), 'warn'); }catch(x){} throw e; }));
  return bwGroupScript(name, retry);
}
function bwGroupScript(name, retry){
  return BW_GROUP_PENDING[name] || (BW_GROUP_PENDING[name] = new Promise((res, rej)=>{
    const s = document.createElement('script'); s.src = BW_GROUP_URLS[name] + (retry === 0 ? '?r=' + Date.now() : '');
    s.onload = ()=> res();
    s.onerror = ()=>{ delete BW_GROUP_PENDING[name]; s.remove(); if(retry === 0) rej(new Error('script group did not load: ' + name)); else setTimeout(()=> bwGroupScript(name, 0).then(res, rej), 700); };
    if(/^(fx-|boardfx|village$)/.test(name)   || typeof bwLateAll !== 'function') document.head.appendChild(s); else bwLateAll('applc').then(()=> document.head.appendChild(s), s.onerror); }));
}
function refMultiOf(setId){ const sets = REF_DECK_SETS || {}; if(sets[setId] && sets[setId].perMap) return {set: sets[setId], id: setId, pick: null};
  const m = /^(.+)-(\d+)$/.exec(String(setId || '')); if(m && sets[m[1]] && sets[m[1]].perMap && +m[2] >= 1 && +m[2] <= (sets[m[1]].n || 0)) return {set: sets[m[1]], id: m[1], pick: +m[2]}; return null; }
async function checkSkirmishCurve(mapId, nodes, o){
  o = o || {};
  const games = o.games || SKIRMISH_CURVE_SIMS, now = o.now || (()=> Date.now()), pause = o.pause || (()=> sleep(0));
  const budget = o.budgetMs != null ? o.budgetMs : SKIRMISH_CURVE_BUDGET_MS, fightMs = o.fightMs != null ? o.fightMs : SKIRMISH_CURVE_FIGHT_MS, gameMs = o.gameMs != null ? o.gameMs : SKIRMISH_CURVE_GAME_MS;
  const cancelled = ()=> !!(o.cancelled && o.cancelled()), t0 = now(), out = []; let lastYield = now();
  for(let i = 0; i < nodes.length && !cancelled(); i++){
    const n = nodes[i], res = {key: n.key, v: null, games: 0, mark: null, why: ''}; out.push(res);
    try{
      if(now() - t0 > budget){ res.mark = '⏱'; res.why = `Not checked: the check stops after ${Math.round(budget / 1000)} s so the editor never freezes. Click again to carry on (fights already checked are kept).`; }
      else {
        const sig = skirmishCurveSig(mapId, n, games), hit = skirmishCurveSimCache.get(sig);
        if(hit != null){ res.v = hit; res.games = games; res.cached = true; }
        else {
          if(o.onStart) o.onStart(i, nodes.length);
          await pause(); lastYield = now();
          const ctx = referenceFightSetup(mapId, n), tf = now(); let wins = 0, played = 0, slow = 0;
          for(let g = 0; g < games; g++){
            const r = playReferenceGame(ctx, g, gameMs); played++; if(r.win) wins++; if(r.timedOut) slow++;
            if(now() - lastYield > 40){ await pause(); lastYield = now(); if(cancelled()) break; }
            if(now() - tf > fightMs || now() - t0 > budget) break;
          }
          res.v = wins / Math.max(1, played); res.games = played;
          if(played < games){ res.partial = true; res.why = `${played} of ${games} games: this fight is slow, so the check moved on.`; }
          if(slow){ res.partial = true; res.why = (res.why ? res.why + ' ' : '') + `${slow} game${slow === 1 ? '' : 's'} ran past ${Math.round(gameMs / 1000)} s and counted as draws.`; }
          if(!res.partial) skirmishCurveSimCache.set(sig, res.v);
        }
      }
    }catch(e){ res.mark = '!'; res.v = null; res.why = skirmishCurveErrText(e); }
    if(o.onFight) try{ o.onFight(i, res); }catch(e){}
  }
  return out;
}
function artReviewEditorHTML(){ return ensureGroup("admin").then(()=> artReviewEditorHTML.apply(this, arguments)); }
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
function persistMapPools(){ try{ localStorage.setItem(MAP_POOLS_KEY, JSON.stringify(mapPoolEdits)); }catch(e){} }
function mpTopOf(mapId){ const m = mpMapById(mapId); return m && m.sub ? m.parent : mapId; }
function mapPoolMove(){ return ensureGroup("admin").then(()=> mapPoolMove.apply(this, arguments)); }
function playerLevelInfo(){ if(!loadTutorialDone()) return {level:0, into:0, need:xpToNext(1)}; return levelFromXp(loadXp().xp); }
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
function ui23InstallSkyFx(){ try{ const B = window.FX && window.FX.B; if(B && B.dusk && !B.dusk.ui23){ B.dusk = ()=> Promise.resolve(); B.dusk.ui23 = true; } }catch(e){} }
function dopaQueue(kind, play, extra){
  if(kind === 'rank') dopaResultsAt = 0; if(dopaQ.length >= 6) return false;
  const j = Object.assign({kind, play}, extra);
  if(kind === 'claim'){ dopaQ.unshift(j); const st = window.FX && FX.V && FX.V.dopaState ? FX.V.dopaState() : null;
    if(st && st.open && !st.plan.modal){ const cut = dopaCurJob; if(cut && DOPA_AGAIN.has(cut.kind)) dopaQ.splice(1, 0, cut); FX.V.dopaStop(); } }
  else dopaQ.push(j);
  dopaPump(); return true;
}
function dopaItemGot(ids, delay){
  const level = dopaFxLevel(), items = ids.filter(id=> ITEM_DEFS[id]).map(id=> ({icon: ITEM_DEFS[id].icon, name: ITEM_DEFS[id].name, color: ITEM_TINT[id]}));
  const tap = dopaTap && performance.now() - dopaTap.t < 4000 ? {x: dopaTap.x, y: dopaTap.y} : null;
  setTimeout(()=>{ if(level === 'none'){ try{ showToast(TX('toast.field-kit', {v1: items.map(it=> it.icon + ' ' + it.name).join(', ')}), 'ok'); }catch(e){} return; }
    if(dopaItems){ dopaItems.push(...items); return; }
    dopaItems = items.slice();
    if(!dopaQueue('item', ()=>{ const list = dopaItems; dopaItems = null; return FX.V.itemGet(list, {at: tap, level}); })) dopaItems = null; }, delay);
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
function kitDropChance(energy){ return Math.max(0, Math.min(1, Math.round(KIT_DROP_PER_ENERGY * (Number(energy) || 0) * 10000) / 10000)); }
function loadErrands(){
  let e = null; try{ e = JSON.parse(localStorage.getItem(ERRANDS_KEY)||'null'); }catch(_){}
  e = e && typeof e === 'object' ? e : {};
  e.active = Array.isArray(e.active) ? e.active : []; e.offers = Array.isArray(e.offers) ? e.offers : []; e.done = e.done|0;
  const today = (typeof localDayKey === 'function') ? localDayKey() : new Date().toDateString();
  if(e.offerDay !== today){ e.offers = []; e.offerDay = today; }
  return e;
}
function claimableErrandCount(){ try{ return loadErrands().active.filter(x=> errandProgress(x) >= x.goal).length; }catch(_){ return 0; } }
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
function stripRuntimeNodeFields(o){ if(o && typeof o === 'object') Object.keys(o).forEach(k=>{ if(k.charAt(0) === '_') delete o[k]; }); return o; }
function ambushShouldTrigger(map, node){
  if(!map || !node || ambushState().triggered || !loadTutorialDone()) return false;
  const am = ambushMap(); return !!am && am.id === map.id && skirmishCode(map.id, node.key) === AMBUSH_AT;
}
function kindLabelOf(node, mapId){ const w = bossWordOf(node, mapId); return w ? BOSS_WORD_ICON[w] + ' ' + _t(w) : KIND_LABEL[node.kind] || node.kind || ''; }
function conquestNodeId(mapId, nodeKey){ return `${mapId}:${nodeKey}`; }
function mapsk3OwedOf(p){ const done = new Set(p.completed || []), mq = CONQUEST_MAPS.find(m=> m.id === 'mq'), mb = CONQUEST_MAPS.find(m=> m.id === 'mb'), out = [];
  if(!mq || !mb) return out; const ran = (m, key)=> done.has(conquestNodeId(m.id, key));
  if(ran(mq, mapRewardNodeKey(mq)) && !ran(mb, mapRewardNodeKey(mb))) out.push('pack3');
  if(mq.nodes.some(n=> ran(mq, n.key)) && !mb.nodes.some(n=> ran(mb, n.key))) out.push('egg');
  return out; }
function conquestDeckNeed(node){ const r = node && node.revealDeck; return (r && r !== 'win' && rankAtLeast(r, 'B')) ? r : 'B'; }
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
function skirmWeakDecksOf(ent){ return (ent && ent.wpro) || []; }
function proMapEntries(){ return (PRO_SKIRMISHES && PRO_SKIRMISHES.maps) || {}; }
function refPlayPrefs(){ let o = null; try{ o = JSON.parse(localStorage.getItem(REF_PLAY_KEY) || 'null'); }catch(e){} o = o || {}; const set = o.v === 2 ? o.set : null; return {on: !!o.on, set: refSetIds().includes(set) ? set : refDefaultSet()}; }
function refPlayActive(){ return !!adminModeEnabled && refPlayPrefs().on; }
function proMapNodesHTML(map, positions, gate){
  if(!adminModeEnabled || !map || (map.sub && !proMapEntries()[map.id]) || map.endless || conquestLayoutEdit) return '';
  const ent = proMapEntries()[map.id]; if(!ent || !proEntriesOf(ent).length) return '';
  const key = mapRewardNodeKey(map), ni = map.nodes.findIndex(n=> n.key === key), base = (positions && positions[ni]) || {x:50, y:50};
  const dir = base.x > 62 ? -1 : 1, list = proEntriesOf(ent);
  const xk = xrefKeyOf(map.id), all = list.map(e=> ({id: e.id, ico: e.weak ? '🌱' : '🏆', tip: TX(e.weak ? 'ui.bal11-wk-node-tip' : 'ui.rw6-pro-node-tip', {key: e.id})}))  .concat(xk ? [{id: xk, ico: '🎯', tip: TX('ui.pref-xref-node-tip', {key: xk})}] : []);
  const room = dir > 0 ? 92 - (base.x + 9) : (base.x - 9) - 8, perRow = Math.max(3, Math.floor(Math.max(0, room) / 8) + 1), up = base.y > 70 ? -1 : 1;
  const free = ui14ProSpots(map, positions, base, all.length, gate);
  return all.map((e, i)=>{ const col = i % perRow, row = Math.floor(i / perRow);
    const x = free[i] ? free[i].x : Math.max(8, Math.min(92, base.x + dir * (9 + col * 8))), y = free[i] ? free[i].y : Math.max(8, Math.min(90, base.y + up * (11 + row * 10)));
    return `<button type="button" class="map-pro" data-pro-start="${escapeAttr(e.id)}" data-lkey="~pro:${escapeAttr(e.id)}" style="left:${x}%; top:${y}%;" title="${escapeAttr(e.tip)}" aria-label="${escapeAttr(e.tip)}"><span class="mpr-ico" aria-hidden="true">${e.ico}</span><span class="mpr-code" aria-hidden="true">${escapeHtml(e.id)}</span>${bal24PillHTML(e.id)  }</button>`; }).join('');
}
function exitConquestImmersive(){
  if(!document.body.classList.contains('conquest-immersive')) return;
  document.body.classList.remove('conquest-immersive');
  try{ if(document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(()=>{}); }catch(e){}
}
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
function dungeon1Advance(m){
  const T = m && m.coop && m.coop.T; if(!T || !CoopM.hasNextPart(T)) return null;
  const adv = CoopM.advancePart(T); if(!adv) return null;
  m.raidRoundCap = T.cap; m.coopRoundOffset = T.partStart - 1; m.raidLastTurnShown = false; m._u3TurnSeen = null;
  m.opponentName = gdFloorName(T.floorIdx, T.typeId); try{ T.players[2].character.name = m.opponentName; }catch(e){}
  m.deckTotals = Object.assign({}, m.deckTotals, {2: T.players[2].deck.length + T.players[2].hand.length});
  T.dgStart = T.players[2].hq.maxHp;
  if(m.displayHqHp) m.displayHqHp.B = T.players[2].hq.hp;
  return adv;
}
function swapOutAllowed(outId, newId, chosen){
  const defs = getCardDefs(), o = defs[outId], d = defs[newId]; if(!o || !d || outId === newId || o.isLeader || o.hero) return false;
  if(swapRarityIndex(o.rarity) > swapRarityIndex(d.rarity)) return false;
  { const after = Object.assign({}, myDeckCounts); after[outId] = (after[outId]||0) - 1; if(deckRankBlockFor(after, newId, defs, deckLeaderIds())) return false; }
  if((myDeckCounts[newId]||0) >= deckCopyLimit(newId, defs)) return false;
  return !!chosen || starterDeckCardIds().has(outId) || (o.attack||0) + (o.health||0) <= 3 || o.rarity === 'starter' || o.rarity === 'basic' || !!o.tutorial;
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
function raidSideBR(mine, allies){ const each = (allies || []).map(raidAllyBR); return {total: Math.max(0, Math.round(mine || 0)) + each.reduce((a, c)=> a + c, 0), mine: Math.round(mine || 0), allies: each}; }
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
function fadeInBattlefield(){ const v = document.getElementById('view-play'); if(!v || reducedMotion()) return; v.classList.remove('bf-fade-in'); void v.offsetWidth; v.classList.add('bf-fade-in'); setTimeout(()=> v.classList.remove('bf-fade-in'), 1200); }
function beginTutorialStage(stage, opts){
  saveTutorialStage(stage);
  startTutorialMatch(stage, null, opts);
}
function tutorialDecksFor(st, pick){
  const cfg = tutorialCfg || {}, defs = getCardDefs();
  const valid = d=> d && Object.keys(d).some(id=> defs[id] && d[id]>0) ? Object.fromEntries(Object.entries(d).filter(([id,n])=> defs[id] && n>0)) : null;
  if(st >= 2) return {mine: valid(cfg.myDeck2) || valid(TUTORIAL_FIXED_DECKS[2]) || buildFactionStarterDeck(pick), rival: valid(cfg.rivalDeck2) || valid(cfg.rivalDeck) || valid(TUTORIAL_RIVAL_DECKS[pick]) || tutorialStageOpponentDeck(st, pick)};
  return {mine: valid(cfg.myDeck) || valid(TUTORIAL_FIXED_DECKS[1]) || tutorialStagePlayerDeck(st, pick), rival: valid(cfg.rivalDeck) || valid(TUTORIAL_RIVAL_DECKS[pick]) || tutorialStageOpponentDeck(st, pick)};
}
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
function grantTutorialSeriesRewards(pick){
  const rewardIds = tutorialRewardIds(true);
  rewardIds.forEach(id=> unlockCardForPlayer(id, 'tutorialReward'));
  return rewardIds;
}
function queueEggChoice(id, uid){
  if(!id || !uid || !isEggChoiceDef(copyBaseDef(id))) return false;
  const q = eggChoiceQueue(); if(!q.some(x=> x && x.id === id && x.uid === uid)) q.push({id, uid}); saveEggChoiceQueue(q); scheduleEggChoice(); return true;
}
function fightPayTake(id){ const v = fightPayRead(); if(!v[id]) return false; delete v[id]; fightPayPut(v); return !fightPayRead()[id]; }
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
function bossSplashOf(node, mapId){ const m = node && node.key && (mapId ? {id: mapId} : CONQUEST_MAPS.find(x=> (x.nodes || []).includes(node))), id = m ? conquestNodeId(m.id, node.key) : ''; return BOSS_SPLASH[id] ? Object.assign(BOSS_SPLASH[id], {id}) : null; }
function ui29Load(k){ try{ const o = JSON.parse(localStorage.getItem(k) || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; }catch(e){ return {}; } }
function vis3NodeFrameHTML(node){
  const b = baseKind(node && node.kind || '');
  if(b === 'boss') return '<span class="vis3-skull-frame" aria-hidden="true"></span>';
  if(b === 'elite' && node.kind !== 'dungeon') return '<span class="vis3-elite-frame" aria-hidden="true"></span>';
  return '';
}
function sbMissMult(d, cfg){ const e = (d && d.effects) || {}, m = cfg.missMult == null ? 1.5 : cfg.missMult; const by = (typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget.MISS_MULT_BY) || {}; let x = 1; (cfg.halfMiss || SB_HALF_MISS).forEach(k=>{ if(e[k]) x *= (by[k] != null ? by[k] : m); }); return x; }
function packEditorExtrasEdit(){ return ensureGroup("admin").then(()=> packEditorExtrasEdit.apply(this, arguments)); }
function ui17Net(){ const w = typeof window !== 'undefined' ? window : globalThis; return w.__ui17Net || (w.__ui17Net = {req:0, err:0, last:null}); }
function ownedCopiesOf(id){
  const d = getCardDefs()[id]; if(!d) return 0; if(id === HERO_ID) return 1;
  const n = (myCardCopies[id]||[]).length; return Math.max(n, ((myUnlockedCardIds && myUnlockedCardIds.has(id)) || id === 'wandering-traveller') ? 1 : 0);
}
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
function speedKeeps(){ if(SPEED_KEEP_ALWAYS) return true;   try{ const mains = mainConquestMaps(); return adminModeEnabled || !!(mains[5] && conquestMapCleared(mains[5].id)); }catch(e){ return false; } }
function syncFightBackdrop(m){
  const bf = document.getElementById('battlefieldEl'); if(!bf || !m || matchState !== m) return;
  const cs = getComputedStyle(bf), art = (/url\("?([^")]+)"?\)/.exec(cs.backgroundImage) || [])[1] || '', key = bf.className.replace(/\s+/g, ' ') + '|' + art;
  const apply = pal=>{ if(!pal) return; document.body.style.setProperty('--fight-a', _rgbCss(pal[0])); document.body.style.setProperty('--fight-b', _rgbCss(pal[1])); document.body.classList.add('fight-bg'); };
  const bgId = ((/\bbf19-([a-z0-9]+)/.exec(bf.className) || [])[1] || ''), bgUrl = TENT_BG.has(bgId) ? artUrl('tentative/bg-' + bgId) : '';
  if(bgUrl){ document.body.style.setProperty('--fight-art', `url(${bgUrl})`); document.body.classList.add('fight-art');
    const hit = _fightPal.get('bg|' + bgId); if(hit) apply(hit); else fightPaletteFromArt(bgUrl).then(p=>{ if(p){ _fightPal.set('bg|' + bgId, p); if(matchState === m) apply(p); } }); return; }
  document.body.classList.remove('fight-art'); document.body.style.removeProperty('--fight-art');
  if(_fightPal.has(key)){ apply(_fightPal.get(key)); return; }
  const cssPal = fightPaletteFromCss(bf); _fightPal.set(key, cssPal); apply(cssPal);
  if(art) fightPaletteFromArt(art).then(p=>{ if(p){ _fightPal.set(key, p); if(matchState === m) apply(p); } });
}
function vis3ShieldHTML(c, amt){
  const n = amt != null ? amt : vis3ShieldAmount(c); if(!(n > 0)) return '';
  return `<span class="ab-unit-shield is-live${n === 1 ? ' is-one' : ''}" data-shield="${n}" title="Shield: ${n} temporary Health, spent before its Health">${iconHTML('shield', '💠')}<b class="shield-n">${n}</b></span>`;
}
function ui4PatchCastleShieldFx(){ try{ if(!(window.FX && FX.C) || FX.C.__ui4Shield) return; FX.C.__ui4Shield = true;
  FX.C.castleShield = function(el, opts){ return ui4CastleShieldHit(el, opts); };
  FX.C.castleShield_B = function(el, opts){ return ui4CastleShieldHit(el, Object.assign({}, opts, {broken:true})); }; }catch(e){} }
function markLitFoes(bf){
  bf.querySelectorAll('.board-card.is-lit-by-foe').forEach(c=>{ c.classList.remove('is-lit-by-foe'); const sp = c.querySelector(':scope > .unit-light.ul-foelit'); if(sp) sp.remove(); });
  const rows = [bf.querySelector('#rowMine'), bf.querySelector('#rowEnemy')]; if(!rows[0] || !rows[1]) return;
  rows.forEach((row, i)=>{ const other = rows[1 - i];
    row.querySelectorAll('.board-card .unit-light.ul-aura').forEach(sp=>{ const card = sp.closest('.board-card'); if(!card || !row.contains(card)) return;
      const r = card.getBoundingClientRect(); if(!r.width) return; const cx = r.left + r.width/2; let best = null, bd = 1e9;
      other.querySelectorAll('.board-card').forEach(o=>{ const q = o.getBoundingClientRect(); if(!q.width) return; const d = Math.abs(q.left + q.width/2 - cx); if(d < bd){ bd = d; best = o; } });
      if(!best || bd > r.width*0.5) return; best.classList.add('is-lit-by-foe');
      if(!best.querySelector(':scope > .unit-light')){ const l = document.createElement('span'); l.className = 'unit-light ul-foelit ' + (i === 0 ? 'from-below' : 'from-above'); l.setAttribute('aria-hidden', 'true'); best.insertBefore(l, best.firstChild); } }); });
}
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
function evoSyncTargets(){
  const m = matchState, h = m ? evoHandCard(m, evoHeldHandUid()) : null, d = h && getCardDefs()[h.defId];
  const on = !!(d && isEvoluteCardApp(d) && !m.awaitingPass); document.body.classList.toggle('bw-evo-holding', on);
  const want = new Set(on ? evoLegalBaseUids(m, h.defId).map(String) : []);
  document.querySelectorAll('.board-card.evo-target').forEach(el=>{ if(!want.has(el.getAttribute('data-uid'))) el.classList.remove('evo-target'); });
  want.forEach(u=>{ const el = boardCardEl(Number(u)); if(el) el.classList.add('evo-target'); });
}
function syncHandScroll(){ const st = document.getElementById('handStrip'); if(st) st.classList.toggle('hs-scroll', st.scrollWidth > st.clientWidth + 1); }
function arrivalHoldRows(m, pl, slotView){
  const shown = m && m._arrivalShown;
  if(shown && shown.size && pl && pl.row){ const sw = arr=> (arr||[]).map(x=> (x && x.uid != null && shown.get(String(x.uid))) || x);
    pl = Object.assign({}, pl, {row: {left: sw(pl.row.left), center: sw(pl.row.center), right: sw(pl.row.right)}}); }
  const hold = m && m._arrivalHold, col = m && m._arrivalCollapse;
  if(!(hold && hold.size) || !pl || !pl.row) return pl.row;
  const mine = [...hold.values()].filter(h=> h.pid === pl.id); if(!mine.length) return pl.row;
  const rows = {left: (pl.row.left||[]).slice(), center: (pl.row.center||[]).slice(), right: (pl.row.right||[]).slice()};
  if(slotView){ mine.forEach(h=> rows.right.push(h.card)); return rows; }
  if(col) col.forEach((c, u)=>{ if(c.pid !== pl.id) return; const i = rows.center.findIndex(x=> String(x.uid) === u); if(i >= 0 && rows[c.fromSide]){ const [x] = rows.center.splice(i, 1); rows[c.fromSide].unshift(x); } });
  mine.forEach(h=>{ const ln = rows[h.lane] ? h.lane : 'center'; rows[ln].splice(Math.min(h.idx, rows[ln].length), 0, h.card); });
  return rows;
}
function mapsPassed(){ try{ const prog = loadConquestProgress(); let hi = -1; mainConquestMaps().forEach((m, i)=>{ const k = mapRewardNodeKey(m); if(k && (prog.completed||[]).includes(conquestNodeId(m.id, k))) hi = i; }); return hi; }catch(e){ return -1; } }
function fightWatchdog(){
  const m = matchState; if(!m || m.over || m.fxLib || m.testKit || m.mode==='pc' || m.mode==='liveRanked') return;
  if(fightLockNet(m)) return;
  if(!m._needsCommit || m.resolving || m._committing || m._coachWait || m.awaitingPass){ m._stuckSince = 0; return; }
  const now = performance.now();
  if(!m._stuckSince){ m._stuckSince = now; return; }
  if(now - m._stuckSince < 2500) return;
  m._stuckSince = 0;
  try{ console.warn('[fight] a played turn never reached its round; starting the round'); }catch(e){}
  afterPlayerAction(activePlayerId(m));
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
function atkElementOf(d){ if(!d) return null; if(isMagicDef(d)) return 'magic'; const t = d.dmgType === 'fire' ? 'heat' : d.dmgType; return t && ATK_ELEM_GLYPH[t] ? t : null; }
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
function suddenDeathPillHTML(m){
  if(!m || m.over || !suddenDeathSky(m)) return '';
  const st = m.round >= SUDDEN_DEATH_CASTLE_ROUND && !(m.mode==='raidOnline' || m.mode==='raidOffline') ? 2 : 1;
  const lines = [_t('Any hit on a unit kills it, even one Armor would stop.')].concat(st >= 2 ? [_t('Any damage to a bramble destroys it.')] : [`From round ${SUDDEN_DEATH_CASTLE_ROUND}, any damage to a bramble destroys it.`]);
  const name = st >= 2 ? _t('Sudden death II') : _t('Sudden death');
  return bfPillHTML('sd-pill sd-' + st, st >= 2 ? '☠️☠️' : '☠️', name, '', pillTipHTML(name, lines), name, 'bf:sd' + st);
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
function cos2Boot(){
  COS.migrateAvatar(loadAvatar());
  bwWhenLate(expCosSync, ['mods']);
  const r = COS.catchUp(cos2Ctx()), n = r.granted.length + r.packs.length;
  cos2SyncAvatar();
  if(n && !cos2Toasted){ cos2Toasted = true; showToast(TX('ui.cos2-toast-catchup', {n}), 'ok'); }
}
function pl2BrambleMendFx(el){
  const tile = pl2BrambleTile(el); if(!tile || reducedMotion()) return;
  pl2BrambleChips(tile, {n: 5, dir: 'in'});
  tile.classList.remove('pl2-hq-mend'); void tile.offsetWidth; tile.classList.add('pl2-hq-mend'); setTimeout(()=> tile.classList.remove('pl2-hq-mend'), 760);
}
function trueSightVfx(el){ fx7Run(el, 1200, (add, r)=>{ const cx = r.width/2 - 22, cy = r.height*.4;
  add('eye', `left:${cx}px; top:${cy}px;`, [{transform:'scaleY(.08)', opacity:0}, {transform:'scaleY(1)', opacity:1, offset:.2}, {transform:'scaleY(1)', opacity:1, offset:.78}, {transform:'scaleY(.08)', opacity:0}], {still:true, ms:1000, peak:.95});
  add('pupil', `left:${r.width/2 - 5}px; top:${cy + 7}px;`, [{transform:'translateX(0)', opacity:0}, {transform:'translateX(-9px)', opacity:1, offset:.3}, {transform:'translateX(9px)', opacity:1, offset:.6}, {transform:'translateX(0)', opacity:0}], {ms:1000});
  add('ring', `left:${r.width/2 - 30}px; top:${cy - 18}px; --c:#ffd56e;`, [FX7_C(0, 0, .4, 0), Object.assign(FX7_C(0, 0, 1, .8), {offset:.4}), FX7_C(0, 0, 1.6, 0)], {ms:900, delay:200}); }); }
function ui23Rect(r){ return r && r.width > 0 && r.height > 0 ? r : null; }
function cleanseVfx(el){
  if(!el || reducedMotion() || !fxAtLeast('low')) return;
  const tile = el.querySelector('.card-tile') || el; const fx = document.createElement('span'); fx.className = 'cleanse-fx'; fx.setAttribute('aria-hidden','true');
  fx.innerHTML = Array.from({length:7}, (_, k)=> `<i style="left:${10 + k*12}%; animation-delay:${(k%3)*0.08}s"></i>`).join('');
  tile.appendChild(fx); setTimeout(()=> fx.remove(), 1100);
}
function battleToast(text, kind, key){ return battleNotice(escapeHtml(text), {kind, key, text}); }
function eggKindLabel(d){ if(!d) return ''; if(d.hatchInto && d.hatchInto.defId){ const into = getCardDefs()[d.hatchInto.defId]; return into ? into.name : 'dragon'; } if(d.eggKind && EGG_HATCH_LABEL[d.eggKind]) return EGG_HATCH_LABEL[d.eggKind]; const h = d.hatchInto || {}; return h.any ? 'woodland' : [...(h.archetypes||[]), ...(h.species||[])].slice(0, 2).join(' or ') || 'beast'; }
function vis3TrapRingHTML(){ let s = ''; for(let i = 0; i < 8; i++) s += `<i style="--a:${i * 45}deg; --d:${(i * 0.21).toFixed(2)}s"></i><b style="--a:${i * 45}deg; --d:${(i * 0.21 + 0.1).toFixed(2)}s"></b>`; return `<span class="vis3-trap-ring" aria-hidden="true">${s}</span>`; }
function eqHeldHazardUid(){
  const m = matchState; if(!m || m.over || m.resolving) return null; const pl = m.players && m.players[viewerHandPid(m)]; if(!pl) return null; const defs = getCardDefs();
  const pick = uid=>{ const hc = uid != null && pl.hand.find(h=> h.uid === uid); return hc && eqIsHazardDef(defs[hc.defId]) ? hc.uid : null; };
  const el = document.querySelector('#handStrip .card-tile.dragging') || (bwPressedCard && bwPressedCard.isConnected ? bwPressedCard : null);
  const fromEl = el ? pick(Number(el.getAttribute('data-handuid'))) : null; return fromEl != null ? fromEl : pick(m.selectedUid);
}
function pl2SeatHpBars(root){ try{ (root || document).querySelectorAll('.board-card.is-flying, .board-card.is-floating').forEach(pl2SeatHpBar); }catch(e){} }
function sk2TriggerText(t, doText){
  let s = doText; if(t && t.do === 'forgeWeapon') s = TX('ui.sk2-act-forge-text', {n: t.amount != null ? t.amount : 1});
  if(t && t.pay && typeof t.pay === 'object'){ const list = sk2ResList(['lumber', 'stone', 'metal', 'uranium'].map(r=> ({res:r, n: Math.max(0, Math.floor(Number(t.pay[r])||0))})).filter(x=> x.n > 0)); if(list) s = TX('ui.sk2-act-pay-then', {list, what: s}); }
  return s;
}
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
function av1CineFight(m){ return !!(m && m.players && !m.raidFull && !m.coop && !m.fxLib && !m.testKit && m.mode !== 'tutorial' && m.mode !== 'liveRanked' && typeof BramblewoodCinematic === 'object'); }
async function forgeLimitBreak(btn){
  if(forgeBusy || !forgeSelectedId) return;
  const id = forgeSelectedId, uid = forgeUid(id); if(!limitBreakState(id, uid).ok){ denyShake(btn); cobbleSay('limit'); return; }
  forgeBusy = true; btn.disabled = true;
  const keep = (copyByUid(id, uid) || {}).uid;
  const beforeHTML = cardTileHTML(forgeCopyDef(id, getCardDefs()[id]), {size:'full', extraClass:'forge-preview'});
  limitBreakCard(id, uid); if(keep) forgeCopyPick = {id, uid: keep};
  const afterHTML = cardTileHTML(forgeCopyDef(id, getCardDefs()[id]), {size:'full', extraClass:'forge-preview'});
  try{ await forgeCentreStage(()=>{
    fxHook('forgeUpgrade', 'limitBreak', document.getElementById('anvilStage'));
    return forgeSmithAnimation(beforeHTML, afterHTML, true); }); }catch(e){}
  forgeBusy = false; renderForge();
  showToast(TX('toast.broke-its-limit-level', {v1: getCardDefs()[id].name, LIMIT_BREAK_LEVEL}), 'ok');
}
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
function villageOn(){ try{ return nav3Layout() === 'A' && localStorage.getItem(VL_MENU_KEY) !== 'list' && loadTutorialDone(); }catch(e){ return false; } }
function villageSheet(k){ return Promise.resolve(renderVillage(k)).catch(()=>{}); }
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
function nav4Tier1Sync(tab){
  const nav = document.getElementById('nav4Tier1'); if(!nav) return;
  const sec = nav4Of(tab), key = document.getElementById('dungeonKeyBtnTop');
  NAV4_T1.forEach(x=>{ let b = nav.querySelector('[data-t1="' + x.key + '"]');
    if(!b){ b = document.createElement('button'); b.type = 'button'; b.className = 'home-nav-btn ne-home-icon nav4-t1'; b.dataset.t1 = x.key; b.innerHTML = `<span class="tab-emoji" aria-hidden="true">${x.icon}</span>`; b.onclick = ()=>{ if(matchState && !matchState.over) return; try{ SoundKit.woodKnock(); }catch(e){} if(!b.classList.contains('is-here')) x.go(); }; nav.insertBefore(b, key); }
    let open = false; try{ open = x.open(); }catch(e){} const nm = x.name; b.hidden = !open; b.title = nm; b.setAttribute('aria-label', nm); b.classList.toggle('is-here', sec === x.key); b.toggleAttribute('aria-current', sec === x.key); });
  if(key) key.classList.toggle('is-here', sec === 'dungeons');
  requestAnimationFrame(()=>{ const cur = nav.querySelector('.is-here'); if(cur && nav.scrollWidth > nav.clientWidth) nav.scrollLeft += cur.getBoundingClientRect().left - nav.getBoundingClientRect().left - (nav.clientWidth - cur.offsetWidth) / 2; });
}
function nav4Items(tab){ return (NAV4_T2[nav4Of(tab)] || []).filter(x=>{ try{ return x.open(); }catch(e){ return false; } }); }
function grantEgg(kind, from){ const n = nestState(); const k = EGG_KINDS[kind] ? kind : 'woodland'; const now = Date.now();
  n.eggs.push({id:'egg'+now.toString(36)+Math.floor(Math.random()*1e4), kind:k, laidAt:now, hatchAt:null, placed:false, from: from||''}); saveNestState(n);
  void k; }
function babyRewardInfo(type){ const t = NEST_TYPES[type] ? type : 'woodland', d = NEST_TYPES[t]; return {type: t, icon: d.icon, name: d.name}; }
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
function rollPackFoils(pack, n){
  if(pack.advanced && pack.mainCards){ const main = Math.min(n, pack.mainCards); return rollPackFoils(Object.assign({}, pack, {advanced:false, foilChance: pack.mainFoilChance}), main).concat(rollPackFoils(Object.assign({}, pack, {advanced:false}), n - main)); }
  const out = Array.from({length:n}, ()=> Math.random() < (+pack.foilChance||0) ? pickFoilFinish(pack) : null);
  if(pack.foilGuaranteed && n && !out.some(Boolean)) out[Math.floor(Math.random()*n)] = pickFoilFinish(pack);
  return out;
}
function packOddsSummary(pack){
  const defs = getCardDefs(), pool = packCardPool(defs, pack.pool||1);
  const weights = Object.assign({}, PACK_RARITY_WEIGHT, pack.rarityWeights||{});
  const by = {}; let tot = 0;
  { const sh = packRarityShares(pack, defs); if(sh){ const n = pack.cards||PACK_DEFAULT_CARDS, fc = +pack.foilChance||0; Object.keys(sh).forEach(k=>{ by[k] = sh[k]; tot += sh[k]; });
    return {pool, tot, by, foils: pack.foilGuaranteed ? n*fc + Math.pow(1-fc, n) : n*fc, packNo: packNumberOf(pack), commonShare: packCommonShare(packNumberOf(pack))}; } }
  pool.forEach(id=>{ const r = defs[id].rarity||'common'; const v = Math.max(0, +(weights[r] ?? 4)||0); by[r] = (by[r]||0) + v; tot += v; });
  const n = pack.cards||PACK_DEFAULT_CARDS, fc = +pack.foilChance||0;
  const foils = pack.foilGuaranteed ? n*fc + Math.pow(1-fc, n) : n*fc;
  return {pool, tot, by, foils};
}
function purchasePackOnce(pack, prepaid, opts){
  let pulls = rollPackCards(pack, opts);
  if(!pulls.length) return null;
  let jackpot = false;
  { const top = packJackpotIds(pack, getCardDefs());
    if(top.length && Math.random() < PACK_JACKPOT_CHANCE){ jackpot = true; pulls = pulls.map(()=> top[Math.floor(Math.random()*top.length)]); } }
  if(!prepaid){ myCurrencies.gold -= (pack.cost.gold||0); myCurrencies.gems -= (pack.cost.gems||0); }
  { const pct = PACK_MATERIA_PCT[pack.id] || 0; if(pct > 0) grantCurrency('dust', econPay('packDust', 'dust', MU(pct / 100))); }
  if(pack.metal) grantCurrency('metal', pack.metal);
  if(pack.kroon) grantCurrency('kroon', pack.kroon);
  const foils = rollPackFoils(pack, pulls.length);
  const eggAt = new Set();
  if((pack.baseId || pack.id) === MYSTERY_PACK_ID) pulls = pulls.map((id, i)=>{ if(Math.random() >= MYSTERY_EGG_CHANCE) return id; const e = mysteryEggPick(); if(!e) return id; eggAt.add(i); return e; });
  const results = pulls.map((id, i)=>{ const wasNew = !myUnlockedCardIds.has(id) && !(myCardCopies[id]||[]).length, seenNew = !seenCardIds().has(id)  ; const finish = foils[i]; unlockCardForPlayer(id, eggAt.has(i) ? 'mysteryEgg' : 'shopPack', finish ? {foil:true, finish} : null); return {id, isNew: wasNew, seenNew, shiny: lastGrantWasShiny, foil: !!finish, finish}; });
  results.forEach(r=> rollBonusCopy(r, 'shopPack'));
  let leveledId = null;
  if(Math.random() < (pack.levelChance||0)){
    leveledId = ui9PackLevelPick(); if(leveledId) myCardLevels[leveledId] = getCardLevel(leveledId)+1;
  }
  const glow = jackpot ? {tier:RARITY_TIER_BANDS.length - 1, rarity:RARITY_TIER_BANDS[RARITY_TIER_BANDS.length - 1], jackpot:true} : rollPackGlow(results, getCardDefs());
  return {results, leveledId, glow, jackpot};
}
function legendaryHeldBack(d){ try{ return !!d && roadRarityStep(d.rarity) >= roadRarityStep('legendary') && trackMapReached() < 21; }catch(e){ return false; } }
function saveFactionPacks(o){ try{ localStorage.setItem(FACTION_PACKS_KEY, JSON.stringify(o)); }catch(e){} }
function grantFactionPack(id, n, opts){ if(!FACTION_PACKS[id]) return []; const out = [];
  for(let i = 0; i < (n||1); i++){ const c = creditFactionPack(id); if(!c){ const o = loadFactionPacks(); o[id] = (o[id]||0) + 1; saveFactionPacks(o); continue; } out.push(c); if(!(opts && opts.silent)) queuePackReveal(c.pack, c.o); }
  return out; }
function saveFactionPool(st){ try{ localStorage.setItem(FACTION_POOL_KEY, JSON.stringify(st)); }catch(e){} }
function grantFreePack(id, n, opts){ const out = [];
  for(let i = 0; i < (n||1); i++){ const c = creditFreePack(id); if(!c){ const o = loadFreePacks(); o[id] = (o[id]|0) + 1; saveFreePacks(o); continue; } out.push(c); if(!(opts && opts.silent)) queuePackReveal(c.pack, c.o); }
  return out; }
function endPackOf(id){ const p = getShopPacks().find(x=> x.id === id); return p ? Object.assign({}, p, {cards: MAP_END_PACK_CARDS, metal:0, kroon:0, endReward:true, name: p.name  }) : null; }
function ui17BuyAgainHTML(){ return ensureGroup("pack").then(()=> ui17BuyAgainHTML.apply(this, arguments)); }
async function myGuildRead(cols){
  const { data, error } = await sbClient.from('guild_members').select(`guild:guilds(${cols}levels:guild_skill_levels(skill,level),seeds:guild_seeds(seeds))`).eq('profile_id', cloudUserId).maybeSingle();
  if(error) throw error; if(!data || !data.guild) return null;
  const { levels, seeds, ...guild } = data.guild, s = Array.isArray(seeds) ? seeds[0] : seeds;
  if(GuildM) guildSkills = {guildId: guild.id, status: 'live', levels: GuildM.normaliseLevels(levels || []), seeds: Math.max(0, Number(s && s.seeds) || 0), at: Date.now()};
  return guild;
}
async function loadGuildSkills(guildId){
  if(!GuildM || !sbClient || !guildId){ guildSkills = {guildId: guildId || null, status: 'idle', levels: {}, seeds: 0, at: Date.now()}; return guildSkills; }
  guildSkills = Object.assign({}, guildSkills, {guildId, status: 'loading'});
  let next;
  try{
    const { data, error } = await sbClient.from('guild_skill_levels').select('skill, level').eq('guild_id', guildId);
    if(error) next = {guildId, status: GuildM.notAppliedError(error) ? 'missing' : 'error', levels: {}, seeds: 0};
    else {
      const s = await sbClient.from('guild_seeds').select('seeds').eq('guild_id', guildId).maybeSingle();
      next = {guildId, status: 'live', levels: GuildM.normaliseLevels(data || []), seeds: Math.max(0, Number(s && s.data && s.data.seeds) || 0)};
    }
  }catch(e){ next = {guildId, status: 'error', levels: {}, seeds: 0}; }
  guildSkills = Object.assign(next, {at: Date.now()});
  return guildSkills;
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
function hideInviteBanner(){ const el = document.getElementById('inviteBanner'); if(el) el.hidden = true; }
function tutorialGateBlocks(tab){
  if(loadTutorialDone() || TUTORIAL_FREE_TABS.has(tab)) return false;
  if(tab==='play' && matchState && (matchState.mode==='tutorial' || matchState.duel  )) return false;
  if(adminModeEnabled || devModeEnabled) return false;
  return true;
}
function ui14SyncMapNav(tab){
  const b = document.getElementById('ui14MapNavBtn'); if(!b) return;
  let open = true; try{ open = !!loadTutorialDone(); }catch(e){}
  const t = TX('ui.ui14-map-nav'); b.title = t; b.setAttribute('aria-label', t);
  b.hidden = !open; b.classList.toggle('is-here', nav4Of(tab) === 'map');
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
function isCaveMap(map){ try{ const k = (typeof ShaderM !== 'undefined' && ShaderM && ShaderM.MAP_KIND) ? ShaderM.MAP_KIND[map.id] : null; return k === 3 || map.id === 'm4' || map.id === 'mg'; }catch(e){ return false; } }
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
function scheduleLightning(m){
  clearTimeout(lightningTimer); lightningTimer = null;
  if(!m || m.over || m.testKit) return;
  const kind = battleWeatherKind(m); if(kind !== 10 && kind !== 11) return;
  const [lo, hi] = kind === 10 ? [9, 22] : [18, 40];
  lightningTimer = setTimeout(()=>{ lightningStrike(m); scheduleLightning(matchState); }, (lo + Math.random()*(hi-lo))*1000);
}
function mountEntranceShaders(){ document.querySelectorAll('.splash .entrance-bg').forEach(el=> mountSceneShader(el)); }
function vlCover(kit, b, n, x, y){ const p = kit.pieces[n], s = kit.spans[n], X = x - p[2], Y = y - p[3], rows = s.length / 2; let o = 0; if(b[3] <= Y || b[1] >= Y + rows || b[2] <= X || b[0] >= X + p[0]) return 0;
  for(let r = Math.max(0, Math.floor(b[1] - Y)); r < Math.min(rows, Math.ceil(b[3] - Y)); r++) if(s[2 * r + 1]) o += Math.max(0, Math.min(b[2], s[2 * r + 1] + X) - Math.max(b[0], s[2 * r] + X)); return o; }