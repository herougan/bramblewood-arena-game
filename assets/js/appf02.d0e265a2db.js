
function migrateNodeIdString(s){
  if(typeof s !== 'string' || s.indexOf(':') < 0) return s;
  return s.replace(/(^|[^A-Za-z0-9_-])(m[a-z0-9]+):([A-Za-z0-9-]+)(?![A-Za-z0-9-])/g, (all, pre, mid, key)=>{ const k = migrateNodeKey(mid, key); return k === key ? all : `${pre}${mid}:${k}`; });
}
function migrateNodeIdsDeep(v){
  if(typeof v === 'string') return migrateNodeIdString(v);
  if(Array.isArray(v)) return v.map(migrateNodeIdsDeep);
  if(!v || typeof v !== 'object') return v;
  const out = {};
  Object.keys(v).forEach(k=>{ out[migrateNodeIdString(k)] = migrateNodeIdsDeep(v[k]); });
  if(typeof out.mapId === 'string') ['nodeKey', 'nodeId', 'key'].forEach(f=>{ if(typeof out[f] === 'string') out[f] = migrateNodeKey(out.mapId, out[f]); });
  if(out.kind === 'map' && typeof out.id === 'string' && typeof out.node === 'string') out.node = migrateNodeKey(out.id, out.node);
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
function isCrabDef(d){ return !!d && ((d.species||[]).some(s=> /^(Crustacean|Crab)$/i.test(s)) || /crab/i.test(d.name||'')); }
function bloomCopyWhenText(bc){ bc = bc || {}; const w = (Array.isArray(bc.when) ? bc.when : [bc.when]).filter(Boolean).map(k=> BLOOM_COPY_COND_NAMES[k] || k);
  const L = Math.max(0, Math.round(Number(bc.lumber) || 0)); return (w.join(bc.mode === 'or' ? ' or ' : ' & ') || '?') + (L ? ' + ' + TX('ui.bl-lumber', {n: L}) : ''); }
function eng19BloomFillText(bc){ bc = bc || {}; const w = (Array.isArray(bc.when) ? bc.when : [bc.when]).filter(Boolean).map(x=> String(x).toLowerCase().replace(/\s+/g, ''));
  if(!w.length) return ''; const parts = w.map(k=> ENG19_BLOOM_KEYS.includes(k) ? TX('ui.eng19-bc-' + k) : (BLOOM_COPY_COND_NAMES[k] || k));
  const L = Math.max(0, Math.round(Number(bc.lumber) || 0)); if(L) parts.push(TX('ui.eng19-bloom-lumber', {n: L}));
  return TX(bc.mode === 'or' && !L ? 'ui.eng19-bloom-any' : 'ui.eng19-bloom-all', {list: parts.join('; ')}); }
function grantText(g){ g = g || {}; const st = (g.attack || g.health) ? [`+${Number(g.attack)||0}/+${Number(g.health)||0}`] : [];
  return st.concat(Object.entries(g).filter(([k])=> k !== 'attack' && k !== 'health').map(([k, v])=>{ const pd = PASSIVE_DEFS.find(p=> p.key===k); return `${SKILL_ICON[k] ? SKILL_ICON[k] + ' ' : ''}${pd ? pd.label : k}${valSuffix(v)}`; })).join(', '); }
function en5StateOfApp(k, e){ const g = e && e[k + 'Grant']; return g && typeof g === 'object' && Object.keys(g).length ? g : EN5_STATE_DEFAULT_APP[k]; }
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
function bloom2HugePill(m, me){ if(!me || !(me.hugeLock || me.hugeOwed > 0)) return ''; const now = !!me.hugeLock && !(me.hugeOwed > 0);
  return `<span class="hud-pill bloom2-huge-pill" title="${escapeAttr(TX('ui.bloom2-huge-pill-tip'))}">🦣 ${escapeHtml(TX(now ? 'ui.bloom2-huge-pill' : 'ui.bloom2-huge-next-pill'))}</span>`; }
function eng30GroundOf(m){ const none = {exalted:{1:0, 2:0}, cursed:{1:0, 2:0}, cancelled:false}; try{ return m && !m.over && m.engine && m.engine.eng30Ground && m.players ? m.engine.eng30Ground(m.players) : none; }catch(e){ return none; } }
function eng36Num(n){ return String(Math.round((Number(n) || 0) * 100) / 100); }
function roadRarityStep(r){ r = r || 'common'; const i = ROAD_RARITY_STEPS.indexOf(ROAD_RARITY_ALIAS[r] || r); return i < 0 ? 0 : i; }
function rarityIntroMap(r){ const k = ROAD_RARITY_STEPS[roadRarityStep(r)]; return ROAD_MAIN_FROM[k] != null ? ROAD_MAIN_FROM[k] : RARITY_INTRO[k] != null ? RARITY_INTRO[k] : 0; }
function isStructure(d){ return archetypesOf(d).includes('Structure') || d.type==='Structure'; }
function cardBackingKind(d){
  if(typeof d === 'string'){ try{ d = getCardDefs()[d] || null; }catch(e){ d = null; } }
  if(!d) return 'unit';
  if(d.isCastle || (d.archetypes||[]).includes('Castle')) return 'castle';
  if(d.field) return 'field';
  try{ if(isStructure(d)) return 'structure'; }catch(e){}
  return 'unit';
}
function cardFrameKind(d, opts){
  opts = opts || {};
  if(opts.frameKind && CARD_FRAMES[opts.frameKind]) return opts.frameKind;
  if(opts.isCastle) return 'castle';
  if(/\b(env-card|match-field-tile)\b/.test(opts.extraClass||'')) return 'field';
  return cardBackingKind(d);
}
function spellText(d){ const sp = (d && d.spell) || {}, n = sp.amount || 0;
  if(sp.do==='hazard' && d.hazard) return eqHazardText(d);
  if(sp.do==='hasten') return `Each of your units on the field loses ${n} Wait.`;
  { const s3 = sk3SpellText(sp); if(s3) return s3; }
  if(sp.do==='tailwind') return TX('ui.spell-tailwind', {n});
  if(sp.do==='mend') return `Heals each of your units by ${n}.`;
  if(sp.do==='sap') return `Each enemy unit loses ${n} Attack.`;
  return 'Changes the field.'; }
function waveParts(v, e){
  const pick = Array.isArray(v) ? v[0] : (e && e.wave != null ? e.wave : v), way = ['left', 'right', 'alternate'].includes(pick) ? pick : 'either';
  const raw = Array.isArray(v) ? v[1] : (e && Number(e.waveN)) || (e && typeof e.wave === 'number' ? e.wave : 0) || 1;
  return {way, n: raw === 'N' ? 'N' : Math.max(1, Math.round(Number(raw)) || 1)};
}
function sknew1Who(k, e, v){ const buff = SKNEW1_TOK[k].buff, list = buff ? SKNEW1_WHO_BUFF : SKNEW1_WHO_FOE, w = e && e[k] ? e[k + 'Who'] : (Array.isArray(v) ? v[0] : null);
  return list.includes(w) ? w : list[0]; }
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
function ui27OwnedWithSkill(k){ if(!UI27_KEEP_GATE.has(k)) return false;
  try{ const defs = Object.assign({}, CARD_DEFS_BASELINE, liveCards); for(const id of Object.keys(myCardCopies || {})){ if(!(myCardCopies[id] || []).length) continue; const e = defs[id] && defs[id].effects; if(e && (skillValOn(e[k]) || (SKILL_REVEAL_MAP[k].parts || []).some(x=> skillValOn(e[x])))) return true; } }catch(e){}
  return false; }
function revealTut12(){
  if(typeof adminModeEnabled !== 'undefined' && adminModeEnabled) return false;
  try{ if(typeof matchState !== 'undefined' && matchState && matchState.mode === 'tutorial' && !matchState.fxLib) return true; }catch(e){}
  try{ if(typeof document !== 'undefined' && document && document.getElementById){ const f = document.getElementById('factionScreen'); if(f && !f.hidden) return true; } }catch(e){}
  return false; }
function furthestMapReached(){ let n = skillRevealState().maxMap; try{ (loadConquestProgress().completed||[]).forEach(id=>{ const mid = String(id).split(':')[0]; const em = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS.find(x=> x.id === mid) : null; if(em && em.endless && !em.sub) return;   const k = mapNumberOf(mid); if(k != null && k > n) n = k; }); }catch(e){} return n; }
function hiddenSkillSet(){
  if(typeof adminModeEnabled !== 'undefined' && adminModeEnabled) return new Set();
  const now = Date.now(), tut = revealInTutorial(), t12 = revealTut12(); if(skillRevealMemo && now - skillRevealMemo.at < 500 && skillRevealMemo.tut === tut && skillRevealMemo.t12 === t12) return skillRevealMemo.set;
  if(t12){ const all = new Set(Object.keys(SKILL_REVEAL));
    try{ if(typeof SKILL_DEFS !== 'undefined') SKILL_DEFS.forEach(sd=> sd && sd.key && all.add(sd.key)); }catch(e){}
    try{ if(typeof PASSIVE_DEFS !== 'undefined') PASSIVE_DEFS.forEach(pd=> pd && pd.key && all.add(pd.key)); }catch(e){}
    TUT12_SHOWN.forEach(k=> all.delete(k)); skillRevealMemo = {at: now, set: all, tut, t12}; return all; }
  const st = skillRevealState(), far = furthestMapReached(), set = new Set(); let grew = false;
  Object.keys(SKILL_REVEAL).forEach(k=>{ if(st.keys.includes(k)) return; if(far >= SKILL_REVEAL[k] || eng23SeenWithMet(SKILL_REVEAL_MAP[k])){ st.keys.push(k); grew = true; return; }
    if(ui27Ungated(k)) return;
    if(tut && SKILL_REVEAL_MAP[k] && SKILL_REVEAL_MAP[k].tutorials) return;
    if(SKILL_REVEAL_MAP[k] && SKILL_REVEAL_MAP[k].nameFrom != null && far >= SKILL_REVEAL_MAP[k].nameFrom) return;
    set.add(k); });
  if(grew) skillRevealSave(st);
  skillRevealMemo = {at: now, set, tut, t12}; return set;
}
function hiddenSkillsOf(d){ const e = d && d.effects; if(!e) return []; const h = hiddenSkillSet();
  const out = h.size ? [...h].filter(k=> skillValOn(e[k]) || (SKILL_REVEAL_PARTS[k]||[]).some(x=> skillValOn(e[x]))) : [];
  undiscoveredSkillsOf(d).concat(bt3Unpremiered(d)).forEach(k=>{ if(!out.includes(k)) out.push(k); }); return out; }
function skillOrderSort(items, keyOf){ return items.map((x, i)=> [x, i, skillOrderRank(keyOf(x))]).sort((a, b)=> a[2] - b[2] || a[1] - b[1]).map(a=> a[0]); }
function seededRng(seed){
  let a = (seed>>>0) || 0x9e3779b9;
  return function(){ a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a>>>15), 1 | a); t = (t + Math.imul(t ^ (t>>>7), 61 | t)) ^ t; return ((t ^ (t>>>14)) >>> 0) / 4294967296; };
}
function nextMatchRng(){
  currentMatchSeed = forcedNextSeed!=null ? forcedNextSeed : (Math.floor(Math.random()*0xFFFFFFFF)>>>0);
  forcedNextSeed = null;
  return seededRng(currentMatchSeed);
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
function cheat2Hash(s){ s = 'bw-cheat2|' + String(s); let h = 2166136261; for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
function cheat2WalletOf(w){ const o = {}; Object.keys(CHEAT2_GAIN_CAP).forEach(k=>{ o[k] = Number((w || {})[k]) || 0; }); return o; }
function cheat2Rebase(w){ cheat2Mem.last = cheat2WalletOf(w); cheat2Mem.granted = {}; }
function cheat2Boot(){
  try{ const ls = cheat2Ls(), raw = ls && ls.getItem(CHEAT2_SEALED[0]); if(raw) cheat2Rebase(JSON.parse(raw)); }catch(e){}
  cheat2SealCheck(); cheat2Clock(null);
}
function _cardDefsSignature(){
  let lv = 0; for(const k in myCardLevels) lv += (myCardLevels[k]||0) * (k.length + 7);
  let pr = 0; for(const k in myCardPrestige) pr += (myCardPrestige[k]||0) * (k.length + 3);
  return [Object.keys(liveCards).length, Object.keys(liveDeletes).length, myUnlockedCardIds ? myUnlockedCardIds.size : 0, lv, pr,
    (typeof testKitDefsOverlay!=='undefined' && testKitDefsOverlay) ? Object.keys(testKitDefsOverlay).length : -1,
    (typeof matchDefsOverlay!=='undefined' && matchDefsOverlay) ? Object.keys(matchDefsOverlay).join(',') : '',
    (typeof myHero!=='undefined' && myHero) ? JSON.stringify(myHero).length + ':' + (myHero.xp||0) + ':' + (myHero.level||0) : 'nohero'].join('|');
}
function invalidateCardDefs(){ _cardDefsCache = null; }
function saveDiscovered(){ try{ localStorage.setItem(DISCOVERED_KEY, JSON.stringify(Array.from(myDiscoveredCardIds))); }catch(e){} }
function codexRevealedForPlayer(id, d){
  if(myUnlockedCardIds && myUnlockedCardIds.has(id)) return true;
  if((myCardCopies[id]||[]).length) return true;
  if(seenCardIds().has(id)) return true;
  try{ const pool = packPoolOf(d); if(pool === 99) return featureUnlocked('wanderer'); if(pool) return featureUnlocked('shop'); }catch(e){}
  return false;
}
function seenCardIds(){
  if(mySeenCardIds && seenMigrated) return mySeenCardIds;
  if(!mySeenCardIds){ try{ const raw = localStorage.getItem(SEEN_KEY); if(raw) mySeenCardIds = new Set(JSON.parse(raw)); }catch(e){} }
  if(!mySeenCardIds) mySeenCardIds = new Set();
  let done = false; try{ done = localStorage.getItem(SEEN_MIGRATED_KEY) === '1'; }catch(e){}
  seenMigrated = true;
  if(done) return mySeenCardIds;
  const seen = mySeenCardIds;
  try{ myDiscoveredCardIds.forEach(id=> seen.add(id)); }catch(e){}
  try{ Object.keys(myCardCopies || {}).forEach(id=>{ if((myCardCopies[id] || []).length) seen.add(id); }); }catch(e){}
  try{ if(myUnlockedCardIds) myUnlockedCardIds.forEach(id=> seen.add(id)); }catch(e){}
  try{ const done = new Set(loadConquestProgress().completed || []); CONQUEST_MAPS.forEach(m=> m.nodes.forEach(n=>{ if(done.has(conquestNodeId(m.id, n.key))) Object.keys(n.deck||{}).forEach(id=> seen.add(id)); })); }catch(e){}
  try{ localStorage.setItem(SEEN_KEY, JSON.stringify([...seen])); localStorage.setItem(SEEN_MIGRATED_KEY, '1'); }catch(e){}
  return seen;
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
function codexSeparateStored(){ try{ const v = localStorage.getItem('bramblewood_codex_separate'); return v == null ? null : v === '1'; }catch(e){ return null; } }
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
function setDbPill(live, text){
  const pill = document.getElementById('dbPill');
  if(!live){ pill.style.display = 'none'; return; }
  pill.style.display = '';
  pill.classList.toggle('live', live);
  document.getElementById('dbPillText').textContent = text;
}
function mapLayoutOf(mapId){ return mapLayoutOverrides[mapId] || mapLayoutFileOf(mapId); }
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
function musicLevel(key, def){ try{ const v = localStorage.getItem(key); if(v === 'off') return 0; if(v === 'on' || v == null) return def; const n = Number(v); return isFinite(n) ? Math.max(0, Math.min(1, n)) : def; }catch(e){ return def; } }
function eng27FortPipsHTML(side){ const f = eng27FortOf(side); if(!f) return ''; const pips = ENG27_FORT_PIPS.filter(([k])=> f[k] > 0);
  return pips.length ? `<div class="eng27-fort" aria-label="${escapeAttr(TX('ui.eng27-fort-label'))}">${pips.map(([k, ic, tx])=> `<span class="abadge eng27-fp eng27-fp-${k}" title="${escapeAttr(TX(tx, {n: f[k]}))}">${ic}${f[k]}</span>`).join('')}</div>` : ''; }
function resetTextFilterState(){
  const z = f=>{ try{ f(); }catch(e){} };
  z(()=>{ codexFilter.q = ''; }); z(()=>{ skillCodexQuery = ''; }); z(()=>{ forgeSearch = ''; }); z(()=>{ Market.q = ''; });
  z(()=>{ sandboxSearch = ''; }); z(()=>{ adminCardSearch = ''; }); z(()=>{ simFilter.A = ''; simFilter.B = ''; });
  z(()=>{ if(testKit){ testKit.search = ''; testKit.skillSearch = ''; } }); z(()=>{ if(fxLib) fxLib.search = ''; });
  z(()=>{ Social.searchTerm = ''; Social.searchResults = null; });
}
function resetTextFilters(root, opts){
  resetTextFilterState();
  const cleared = [];
  try{ (root || document).querySelectorAll(TEXT_FILTER_SEL).forEach(el=>{ el.setAttribute('autocomplete', 'off'); if(el.value !== ''){ el.value = ''; cleared.push(el); } }); }catch(e){}
  if(!(opts && opts.silent)) cleared.forEach(el=>{ try{ el.dispatchEvent(new Event('input', {bubbles:true})); }catch(e){} });
  return cleared.length;
}
function resetPageFilters(){
  const z = f=>{ try{ f(); }catch(e){} };
  z(()=>{ const all = uiStickyAll(); let ch = false; Object.keys(all).forEach(p=>{ const o = all[p]; if(o && typeof o === 'object') NE_FILTER_KEYS.forEach(k=>{ if(k in o){ delete o[k]; ch = true; } }); }); if(ch) localStorage.setItem(UI_FILTERS_KEY, JSON.stringify(all)); });
  z(()=>{ Object.assign(codexFilter, {archetype:'', animal:'', phylum:'', rarity:'', series:'', sub:'', mechLine:'', kind:'', skills:[]}); });
  z(()=>{ Object.assign(deckCfState, {archetype:'', animal:'', phylum:'', rarity:'', mechLine:'', skills:[]}); });
  z(()=>{ forgeFilter = 'all'; }); z(()=>{ forgeDeckScope = 'all'; });
  z(()=>{ Object.assign(brambleFilter, {origin:'', fx:'', own:''}); }); z(()=>{ Market.rarity = ''; });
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
function cfDefaults(){ return {archetype:'', animal:'', phylum:'', rarity:'', mechLine:'', skills:[], sort:'cost', dir:'asc'}; }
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
function cssLum(c){ const m = String(c || '').match(/rgba?\(([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+))?/); if(!m) return null;
  if(m[4] != null && +m[4] < .05) return null; const f = v=>{ v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
  return .2126 * f(+m[1]) + .7152 * f(+m[2]) + .0722 * f(+m[3]); }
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
function hpStatHTML(n, hp, max, own){ const c = hp < max ? 'amend-down' : amendCls(max, own); return c ? `<span class="${c}">${n}</span>` : String(n); }
function armorN(v){ return v === true ? 1 : Math.max(0, Math.round(Number(v)||0)); }
function cardTileHTML(d, opts){
  opts = opts||{};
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
      <div class="ico">${cardIcoHTML(d, !!opts.lazyArt)}</div>
      ${ui3TintHTML(d)}<div class="rarity-band"></div>${CARD_FRAME_HTML}
      ${nmHTML(d.name||live.fallbackName||'', costParts, live.waitHTML ? 0 : d.wait)  }
      <div class="stats"><span class="atk${live.atkZero && !opts.fog ? ' is-atk-zero' : ''}${opts.fog && !opts.fog.atk ? '' : atkPlateCls(d)}">${atkElementOf(d) && !(opts.fog && !opts.fog.atk) ? String(live.atkLabel).replace('<i class="sg">⚔</i>', `<i class="sg">${atkGlyphOf(d)}</i>`) : live.atkLabel}</span><span class="hp${ui23Unhealth(d)}"><i class="sg">❤</i>${live.hp}</span>${opts.fog ? '' : armorRowOf(d, live.armor)}</div>
      ${opts.fog ? fogChipsHTML(d, opts.fog.skill) : abilityBadges(d, {compact:true, live: {wait: live.wait||0, uid: live.uid, firedOnce: live.firedOnce, stunned: live.stunned, frozen: live.frozen, asleep: live.asleep, speed: live.speed, _hasteQuick: live._hasteQuick, diveAloft: live.diveAloft  , inBloom: live.inBloom, bloomed: live.bloomed, bloomCopy: live.bloomCopy  , packChain: live.packChain, packChainBonus: live.packChainBonus, pid: live.pid  , blind: live.blind  , shieldAmt: live.shieldAmt  , cowering: !!live.cowering  , en5On: live.en5On != null ? live.en5On : (live._en5On || ''), ctxOn: live.ctxOn != null ? live.ctxOn : (live._ctxOn || '')  }})}
      ${live.bottomHTML||''}
    </div>`;
  }
  return `<div class="card-tile ${cardFrameClasses(d, opts)  } ${d.field?'is-field':''} ${isDevilryDef(d)?'is-devilry':''} ${(d.effects||{}).supreme?'is-supreme':''} ${rarityTierClass(d.rarity)} ${locked?'locked':''} ${d.token && !inMatch?'is-token':''} ${d.art?(d.artExtended?'art-extended':'art-framed'):'no-art'} ${foilClass(d)} ${isCastle?'is-castle':''}${crackCls} ${magnetic?'card-tile-magnetic':''} ${biomeClass(d)} ${d.prestigeClass||''} ${opts.extraClass||''}" data-defid="${d.id}"${cardSizeAttr(opts)} ${opts.extraAttrs||''} style="--rarity-a:${rA}; --rarity-b:${rB}${/\bis-shiny\b/.test(opts.extraClass||'') ? `; --shiny-hue:${shinyHue(d.id)}deg` : ''}">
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
    <div class="ico">${cardIcoHTML(d, !!opts.lazyArt)  }</div>
    ${ui3TintHTML(d)}<div class="rarity-band"></div>${CARD_FRAME_HTML}
    ${nmHTML(d.name||'', costParts, d.wait)  }
    ${hasLiveHp?'<div class="castle-cracks" aria-hidden="true"></div>':''}${hpBarHTML}
    ${d.field ? `<div class="stats field-stats" title="${escapeAttr(d.field.title || `Field card: changes the whole battlefield for ${d.field.rounds||3} rounds`)}"><span class="fld">${d.field.label || `🌐 Field · ${d.field.rounds||3} rounds`}</span></div>` : d.cardType==='materia' ? `<div class="stats field-stats" title="Materia: a crafting material"><span class="fld">💠 Materia</span></div>` : d.cardType==='spell' ? `<div class="stats field-stats" title="${escapeAttr(spellText(d))}"><span class="fld">✨ Spell</span></div>` : d.cardType==='equipment' ? `<div class="stats eq-stats"><span class="atk${(Number(d.attack)||0) <= 0 ? ' is-atk-zero' : ''}">⚔+${d.attack||0}</span><span class="hp">❤+${d.health||0}</span>${armorRowOf(d)}</div>` : `<div class="stats">${isCastle?'':(atkElementOf(d) ? `<span class="atk${atkPlateCls(d)}${(Number(d.attack)||0) <= 0 ? ' is-atk-zero' : ''}" ${atkElementOf(d) === 'magic' ? ' title="Magic attack"' : ''}><i class="sg">${atkGlyphOf(d)}</i>` : `<span class="atk${(Number(d.attack)||0) <= 0 ? ' is-atk-zero' : ''}"><i class="sg">⚔</i>`)+(isCastle ? d.attack : amendNum(d.attack||0, ownDefOf(d).attack||0))+'</span>'}<span class="hp${ui23Unhealth(d)}"><i class="sg">❤</i>${hasLiveHp ? hpStatHTML(hpBadgeText, opts.liveHp, d.health, opts.ownHealth != null ? opts.ownHealth : d.health) : isCastle ? hpBadgeText : amendNum(d.health, ownDefOf(d).health)}</span>${isCastle ? (opts.armorRow || '') : armorRowOf(d)}</div>`}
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
function ui11IconOnly(html){ try{ return String(html).replace(/<[^>]*>/g, '').replace(/[\s\uFE0F\u200D]|\p{Extended_Pictographic}/gu, '') === '' ? ' is-icon-only' : ''; }catch(e){ return ''; } }
function cp1Sig(m, rows, pid){ try{ const eng = m.engine; if(!eng || !eng.pipProgress) return ''; let o = '';
  [].concat(rows.left, rows.center, rows.right).forEach(c=>{ if(c && c.hp > 0 && c.defId) o += eng.pipProgress(m.players, pid, c).map(r=> r.left).join(',') + ';'; }); return o.replace(/[;,]/g, '') ? o : ''; }catch(e){ return ''; } }
function genUUID(){
  if(window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, ch=>{
    const r = Math.random()*16|0, v = ch==='x'?r:(r&0x3|0x8);
    return v.toString(16);
  });
}
function detailStill(){ try{ return reducedMotion() || !fxAtLeast('med'); }catch(e){ return false; } }
function isEquipmentDef(d){ return !!(d && d.cardType === 'equipment'); }
function nodeRewardCardIds(mapId, nodeKey){
  const defs = getCardDefs();
  return Object.keys(defs).filter(id=>{ const s = cardSourceOf(defs[id]); return s.kind==='map' && s.id===mapId && s.node===nodeKey && !isUnattainable(defs[id]) && !isEquipmentDef(defs[id]) && !isEasterEgg(defs[id]); });
}
function nodeFirstClearCardIds(mapId, nodeKey){ const own = nodeRewardCardIds(mapId, nodeKey).concat(typeof rw3NodeIds === 'function' ? rw3NodeIds(mapId, nodeKey) : []); return own.concat(nodeFirstPackCardIds(mapId, nodeKey).filter(id=> !own.includes(id))); }
function openCardEditor(){ return ensureGroup("admin").then(()=> openCardEditor.apply(this, arguments)); }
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
    case 'heal': doText = TX('ui.eng52-act-nurse-text', {n: amt}); break;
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
function mapleLeafIconHTML(){
  return `<svg class="coin-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c.6 2 1.8 3.4 3.4 4.2-.4 1-.3 1.9.3 2.6 1-0.1 1.9-.5 2.6-1.2-.2 1.7-1.1 3-2.6 3.7.8.5 1.8.7 2.8.6-1 1.3-2.5 2-4.1 1.9.3 1 .2 2-.3 2.9L12 22l-2.1-5.3c-.5-.9-.6-1.9-.3-2.9-1.6.1-3.1-.6-4.1-1.9 1 .1 2-.1 2.8-.6-1.5-.7-2.4-2-2.6-3.7.7.7 1.6 1.1 2.6 1.2.6-.7.7-1.6.3-2.6C10.2 5.4 11.4 4 12 2Z" fill="#c4501f" stroke="#7a2e10" stroke-width="0.6" stroke-linejoin="round"/></svg>`;
}
function ownedCardIds(defs){ defs = defs || getCardDefs(); const out = new Set(), add = id=>{ const d = defs[id]; if(d && id.indexOf('~') < 0 && !d.derivedFrom && !d.test && !d.token && !d.hero && d.cardType !== 'materia') out.add(id); };
  if(myUnlockedCardIds) myUnlockedCardIds.forEach(add); Object.keys(myCardCopies || {}).forEach(id=>{ if((myCardCopies[id] || []).length) add(id); }); return out; }
function loadClaimedAchievements(){
  try{ const raw = localStorage.getItem('bramblewood_arena_achievements'); if(raw){ const arr = JSON.parse(raw); if(Array.isArray(arr)) return new Set(arr); } }catch(e){}
  return new Set();
}
function achievementStatus(def, ctx){
  const current = Math.min(def.target, def.progress(ctx));
  const complete = current >= def.target;
  const claimed = myClaimedAchievements.has(def.id);
  return {current, complete, claimed, claimable: complete && !claimed};
}
function cloudSyncSettled(){ return !!cloudUserId && cloudSyncSettledUid === cloudUserId; }
function isSignedIn(){ return !!cloudUserId && !cloudIsAnonymous; }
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
function hasChosenName(){ try{ if(localStorage.getItem(NAME_CHOSEN_KEY) === '1') return true; }catch(e){} return !!(myProfile && myProfile.name && myProfile.name !== 'Woodland Warrior'); }
function walletAny(){ let v = null; try{ v = JSON.parse(localStorage.getItem(WALLET_KEY) || 'null'); }catch(e){} return v || walletMem; }
function walletRec(uid){ const v = walletAny(); return v && uid && v.uid === uid && v.at && v.b && Array.isArray(v.s) ? v : null; }
function walletSame(w, b){ return Object.keys(w).every(k=> /_at$|_id$/.test(k) || (k in b && walletNum(w[k]) === walletNum(b[k]))); }
function walletAdopt(){ let t = null; try{ t = localStorage.getItem(WALLET_TEXT_KEY); }catch(e){} if(!t || t === walletTab) return; walletTab = t; myCurrencies = loadCurrencies(); try{ cheat2Rebase(myCurrencies); }catch(e){} }
function walletStep(w, rec){ if(typeof cloudCardAdmin !== 'undefined' && cloudCardAdmin) return w;
  const up = k=> w[k] - Number(rec.b[k]), over = Object.keys(WALLET_CAP).filter(k=> k in w && rec.b[k] != null && up(k) > WALLET_CAP[k]); if(!over.length || over.some(k=> up(k) > WALLET_CAP[k] + (Number((rec.g || {})[k]) || 0))) return w;
  const o = Object.assign({}, w); over.forEach(k=>{ o[k] = Number(rec.b[k]) + WALLET_CAP[k]; }); return o; }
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
function net1CardRowKey(r){ return (Number(r.level) || 0) + '|' + (r && 'copies' in r ? net1Stable(r.copies) : '-'); }
function deckSyncKey(base){ return base + ':' + (cloudUserId || 'guest'); }
function deckSyncWrite(key, v){ try{ localStorage.setItem(key, JSON.stringify(v)); }catch(e){} }
function deckSyncSeed(decks){ deckSyncHashes = {}; (decks || []).forEach(d=>{ if(d && d.id) deckSyncHashes[d.id] = deckContentHash(d); }); }
function deckSyncTouch(decks, now){
  now = now || Date.now(); let n = 0; const next = {};
  (decks || []).forEach(d=>{ if(!d || !d.id) return; const h = deckContentHash(d);
    if(deckSyncHashes[d.id] !== h){ d.updatedAt = Math.max(now, (Number(d.updatedAt) || 0) + 1); n++; }
    next[d.id] = h; });
  deckSyncHashes = next; return n;
}
function deckSyncPending(decks, seen){ return (decks || []).filter(d=> d && DECK_UUID_RE.test(String(d.id || '')) && Number(seen[d.id]) !== Number(d.updatedAt)); }
function setDeckSyncState(s){ deckSyncState = s; }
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
function econMult(src, kind){ if(kind && ECON_HALVED_KINDS.indexOf(kind) < 0) return 1; const m = ECON_INCOME_MULT[src]; return m == null ? 1 : m; }
function econScale(src, kind, n){ n = Number(n) || 0; if(n <= 0) return 0; const m = econMult(src, kind); return m === 1 ? n : Math.max(1, Math.round(n * m)); }
function econScaleTable(src, t){ const one = r=>{ if(r && typeof r === 'object') Object.keys(r).forEach(k=>{ if(typeof r[k] === 'number' && ECON_HALVED_KINDS.indexOf(k) >= 0) r[k] = econScale(src, k, r[k]); }); };
  if(Array.isArray(t)) t.forEach(one); else if(t && typeof t === 'object') Object.keys(t).forEach(k=> one(t[k])); return t; }
function loadEnergyState(){
  try{
    const raw = localStorage.getItem(ENERGY_KEY);
    if(raw){
      const p = JSON.parse(raw);
      if(typeof p.current==='number' && typeof p.lastRegenAt==='number') return p;
    }
  }catch(e){}
  return {current: energyMax(), lastRegenAt: Date.now()};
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
function currentEnergy(){ return settleEnergy().current; }
function raidTicketModel(){ return typeof BramblewoodRaid !== 'undefined' ? BramblewoodRaid : null; }
function raidTicketBox(){ let cyc = null; try{ const v = localStorage.getItem(RAID_TICKET_CYCLE_KEY); cyc = v == null ? null : Number(v); }catch(e){}
  return {n: myCurrencies.raidPoints, at: myCurrencies.raidPointsUpdatedAt ? new Date(myCurrencies.raidPointsUpdatedAt).getTime() : NaN, cycle: cyc}; }
function effectsAtLevel(b, L, fx0){
  const fx = Object.assign({}, fx0 || (b && b.effects) || {}), ls = b && b.levelSkills;
  if(ls){ const ks = Object.keys(ls).map(Number).sort((x, y)=> x - y);
    ks.filter(k=> k > L).forEach(k=> Object.keys(ls[k] || {}).forEach(x=>{ delete fx[x]; }));
    ks.filter(k=> k <= L).forEach(k=> Object.assign(fx, ls[k])); }
  if((Number(L) || 0) < 1) ['hatchling', 'regen'].forEach(k=>{ delete fx[k]; });
  if(b && b.levelBonus && typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget.levelBonusAt){ const lb = BramblewoodBudget.levelBonusAt(b, L, typeof cardBaseLevel === 'function' ? cardBaseLevel(b) : 1); if(lb) Object.assign(fx, typeof eng35Expand === 'function' ? eng35Expand(lb.skills) : lb.skills); }
  return fx; }
function loadCardPrestige(){
  try{ const raw = localStorage.getItem('bramblewood_arena_prestige'); if(raw) return JSON.parse(raw)||{}; }catch(e){}
  return {};
}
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
function loadCardCopies(){
  try{ const raw = localStorage.getItem('bramblewood_arena_card_copies'); if(raw){ const obj = JSON.parse(raw); if(obj && typeof obj==='object') return obj; } }catch(e){}
  return {};
}
function loadCardDupsLifetime(){
  try{ const raw = localStorage.getItem(CARD_DUPS_LIFETIME_KEY); if(raw){ const obj = JSON.parse(raw); if(obj && typeof obj==='object') return obj; } }catch(e){}
  const seed = {}; let fed = {}; try{ fed = JSON.parse(localStorage.getItem('bramblewood_dups_fed_v1')||'{}') || {}; }catch(e){}
  Object.keys(myCardCopies).forEach(id=>{ const n = Math.max(0, (myCardCopies[id]||[]).length - 1) + Math.max(0, fed[id]|0); if(n) seed[id] = n; });
  try{ localStorage.setItem(CARD_DUPS_LIFETIME_KEY, JSON.stringify(seed)); }catch(e){}
  return seed;
}
function migrateCardCopiesFromUnlocks(){
  try{ if(localStorage.getItem(COPIES_SEEDED_KEY)) return; localStorage.setItem(COPIES_SEEDED_KEY, '1'); }catch(e){ return; }
  let changed = false;
  myUnlockedCardIds.forEach(id=>{
    if(!myCardCopies[id] || !myCardCopies[id].length){ myCardCopies[id] = [{foil:false}]; changed = true; }
  });
  if(changed) saveCardCopies();
}
function newCopyUid(){ return 'c' + Date.now().toString(36) + (copyUidSeq++).toString(36) + Math.floor(Math.random() * 1296).toString(36); }
function copyLevel(id, c){ if(!c) return 0; const b = copyBaseLevelOf(id); let L = Number.isFinite(c.level) ? c.level : b; if(L < b && !c.hatch) L = b; return Math.max(0, Math.min(LIMIT_BREAK_LEVEL, Math.round(L))); }
function copyModelSync(id){
  const a = myCardCopies[id]; if(!a || !a.length) return a || [];
  for(let i = 0; i < a.length; i++){ if(!a[i] || typeof a[i] !== 'object') a[i] = {foil:false}; const c = a[i]; if(!c.uid) c.uid = newCopyUid(); if(!Number.isFinite(c.level)) c.level = copyBaseLevelOf(id); }
  const want = Number(myCardLevels[id]) || 0, top = topCopyLevel(id);
  if(want > top){ const c = a[bestCopyIdx(id)]; c.level = Math.min(LIMIT_BREAK_LEVEL, want); if(c.level > 0) delete c.hatch; }
  else if(top > want && (top > 0 || myCardLevels[id] != null)) myCardLevels[id] = top;
  return a;
}
function cloudCopiesOf(id){ const a = myCardCopies[id] || []; if(!a.length) return typeof myUnlockedCardIds !== 'undefined' && myUnlockedCardIds.has(id) ? [] : null;
  return copyOrder(id).slice(0, 200).map((i, k)=>{ const c = a[i], L = copyLevel(id, c), o = {u: c.uid, l: L}, fr = Math.min(L, c.free | 0);
    if(!k) o.v = 1; if(c.foil) o.f = c.finish || 1; if(c.shiny) o.s = 1; if(fr > 0) o.i = fr; return o; }); }
function isDevHost(){ try{ const h = location.hostname; return location.protocol === 'file:' || h === 'localhost' || h === '127.0.0.1' || /\.local$/.test(h); }catch(e){ return false; } }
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
function loadMyLeader(){
  try{ const raw = localStorage.getItem('bramblewood_arena_leader'); if(raw) return raw; }catch(e){}
  return 'wandering-traveller';
}
function myCastleDef(){ const base = CHARACTER_DEFS[myCharacterId] || CHARACTER_DEFS['castle']; return brambleChar(castleLeveled(base, castleLevelOf(base && base.id))); }
function loadMyDeck(){
  try{
    const raw = localStorage.getItem('bramblewood_arena_deck');
    if(raw) return JSON.parse(raw);
  }catch(e){}
  return {'otter-centurion':3,'bee-knight':5,'bee-drone':3,'dolphin-knight':3,'caustic-scorpion':3,'ent':1,'yeti':1,'scraper-of-skies':1}  ;
}
function saveActiveDeckId(){ try{ localStorage.setItem('bramblewood_arena_active_deck', activeDeckId); }catch(e){} }
function deckGlobalsFromActive(){
  const d = getActiveDeck(); if(!d) return;
  myCharacterId = d.characterId || 'castle';
  myLeaderId = deckLeaderIdOf(d);
  try{ localStorage.setItem('bramblewood_arena_character', myCharacterId); localStorage.setItem('bramblewood_arena_leader', myLeaderId); }catch(e){}
}
function liveCanWrite(){ return !!(sbClient && cloudUserId && LiveData.available!==false); }
function expeditionRegisterSave(){ const R = typeof BramblewoodRogue !== 'undefined' ? BramblewoodRogue : null; if(!R) return false;
  if(!PROGRESS_KEYS.includes(R.KEY)) PROGRESS_KEYS.push(R.KEY); PROGRESS_MERGE_KEYS[R.KEY] = R.mergeSave;
  const P = typeof BramblewoodExProgress !== 'undefined' ? BramblewoodExProgress : null; if(P){ if(!PROGRESS_KEYS.includes(P.KEY)) PROGRESS_KEYS.push(P.KEY); PROGRESS_MERGE_KEYS[P.KEY] = P.mergeProgress; }
  return true; }
function progressSnapshot(){ const d = {}; PROGRESS_KEYS.forEach(k=>{ try{ const v = localStorage.getItem(k); if(v!=null) d[k] = v; }catch(e){} }); return d; }
function progressPushAllowed(localScore, cloudScore, shrinkOk){ return !!shrinkOk || !(Number(cloudScore) > Number(localScore)); }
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
  const rs = (el.id === 'toastHost' ? [...el.children] : [n]).map(c=> c.getBoundingClientRect())  , off = inner ? inner.offsetTop : 0, slide = el.id === 'toastHost' ? 10 : 0  , b = {left: Math.min(...rs.map(r=> r.left)), right: Math.max(...rs.map(r=> r.right)), top: el.offsetTop + off, height: n.offsetHeight + slide}, y = stackFree(el, b);
  if(y === null) return false;
  if(Math.abs(y - b.top) > 1){ el.style.setProperty('top', (y - off) + 'px', 'important'); el.style.setProperty('bottom', 'auto', 'important'); }
  return true;
}
function stackBusy(){ const h = document.getElementById('toastHost'); return !!(h && h.firstElementChild) || !!document.querySelector('.coach-tip') || [...document.querySelectorAll('.modal-overlay:not([hidden]):not(#dialogueEditorOverlay), .way-scene, .pz-screen'  )].some(o=> o.getClientRects().length); }
function loadDialogueFlags(){ try{ return JSON.parse(localStorage.getItem(DIALOGUE_FLAGS_KEY)||'{}') || {}; }catch(e){ return {}; } }
function openShowcasePicker(){ return ensureGroup("admin").then(()=> openShowcasePicker.apply(this, arguments)); }
function storyBossPending(mapId, node){ return !!node && !!storyFightScriptId(mapId, node)   && loadTutorialDone() && !loadDialogueFlags()['boss:' + mapId + ':' + node.key] && storyScenesMode() !== 'off'; }
function storyFightScriptId(mapId, node){ if(mapId === 'mf' && node && node.key === '1-5') return s1lBaronScript(); return node && /boss/.test(node.kind || '') && storyBanterHere(mapId, node) ? bossBanterId() : null; }
function loadUnlocks(){
  try{ const u = JSON.parse(localStorage.getItem(UNLOCKS_KEY)||'null'); if(u && u.unlocked) return u.sched1012 ? u : migrateSchedule20261012(u); }catch(e){}
  return migrateFeatureUnlocks();
}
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
function decorEditing(){ return !!(adminModeEnabled && (conquestLayoutEdit || conquestLinkEdit)); }
function decorRevealed(mapId, key, fallback, progress){
  const a = decorAfter(mapId, key, fallback); if(!a) return true;
  progress = progress || loadConquestProgress();
  return (progress.completed||[]).includes(conquestNodeId(mapId, a));
}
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
function volcanoOddsOf(r, round){ if(!volcanoRulesOn(r)) return null; const t = (VOLCANO_LEVELS[r.volcano] || {odds:[0,0,0]}).odds, up = r.volcano === 'even' ? 2 * Math.max(0, (Number(round)||2) - 2) : 0;
  const pick = (ov, base, f)=> Math.max(0, Math.min(100, (ov != null && ov !== '') ? (Number(ov)||0) : (base ? (base + up) * (f || 1) : 0)));
  return {lavaTide: pick(r.lavaTideChance, t[0], LAVA_TIDE_FACTOR), petrify: pick(r.petrifyChance, t[1]), eruption: pick(r.eruptionChance, t[2])}; }
function ui23DarkLevel(m){ try{ if(!m || m.over) return ''; const r = matchFieldRules(m), d = r && r.dark; return d ? (d === 'absolute' || d === 'pitch' ? d : 'dark') : ''; }catch(e){ return ''; } }
function simulateReferenceFight(){ return ensureGroup("admin").then(()=> simulateReferenceFight.apply(this, arguments)); }
function bwDataApply(name){
  if(BW_DATA_LOADED[name]) return;
  const d = __BW_DATA[name];
  if(name === 'card-notes') bwCardNotesApply(d);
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
  if(name === 'admin') return bwAdminGroupP || (bwAdminGroupP = Promise.all(['admin-data', 'pro-fights'].map(bwData)).then(()=> bwGroupScript(name, retry)).catch(e=>{ bwAdminGroupP = null; try{ showToast('The admin tables did not load. Try again.', 'warn'); }catch(x){} throw e; }));
  return bwGroupScript(name, retry);
}
function bwGroupScript(name, retry){
  return BW_GROUP_PENDING[name] || (BW_GROUP_PENDING[name] = new Promise((res, rej)=>{
    const s = document.createElement('script'); s.src = BW_GROUP_URLS[name] + (retry === 0 ? '?r=' + Date.now() : '');
    s.onload = ()=> res();
    s.onerror = ()=>{ delete BW_GROUP_PENDING[name]; s.remove(); if(retry === 0) rej(new Error('script group did not load: ' + name)); else setTimeout(()=> bwGroupScript(name, 0).then(res, rej), 700); };
    document.head.appendChild(s); }));
}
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
function artRejectedIds(){ const defs = getCardDefs(); return Object.keys(defs).filter(id=> artReviewOf(defs[id])).sort((a, b)=> String(defs[a].name).localeCompare(String(defs[b].name))); }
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
  clearTimeout(tentQuickCount._t); tentQuickCount._t = setTimeout(()=>{ try{ refreshDeckHeroBanner(); }catch(e){} }, 250);
  return true;
}
function mpMapById(id){ return CONQUEST_MAPS.find(m=> m.id === id) || null; }
function mpTopOf(mapId){ const m = mpMapById(mapId); return m && m.sub ? m.parent : mapId; }
function mpIsSub(mapId){ const m = mpMapById(mapId); return !!(m && m.sub); }
function mpMutate(){ return ensureGroup("admin").then(()=> mpMutate.apply(this, arguments)); }
function mapPoolAdd(){ return ensureGroup("admin").then(()=> mapPoolAdd.apply(this, arguments)); }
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
  if(document.querySelector('.fxf-rcs')) return true;
  const m = typeof matchState !== 'undefined' ? matchState : null;
  return !!(m && m.winner === 1 && m.xpBefore != null && !m.winModalDismissed && resultsShowXpBar(Object.assign({}, m, {over:true})));
}
function ui23InstallSkyFx(){ try{ const B = window.FX && window.FX.B; if(B && B.dusk && !B.dusk.ui23){ B.dusk = ()=> Promise.resolve(); B.dusk.ui23 = true; } }catch(e){} }
function pl1XpOnMapSoon(tries){
  tries = tries || 0; if(!pl1XpPending || tries > 120) return;
  if(!tries){ if(pl1XpOnMapSoon._t) return; } clearTimeout(pl1XpOnMapSoon._t);
  pl1XpOnMapSoon._t = setTimeout(()=>{ pl1XpOnMapSoon._t = 0; try{
    const onMap = res3XpScreenReady();
    const busy = document.querySelector('.map-veil, .fxg-title-stage, .winloss-overlay, #deckSwapOverlay') || mapTitleHold() || window.__pl2MapReturnBusy || (()=>{ const ov = document.getElementById('packOpenOverlay'); return !!(ov && !ov.hidden); })();
    if(onMap && !busy) pl1XpOnMapShow(); else pl1XpOnMapSoon(tries + 1); }catch(e){ pl1XpPending = null; pl2SaveXpPending(); } }, tries ? 300 : 500);
}
function pl2LoadMoments(){ try{ const v = JSON.parse(localStorage.getItem(PL2_MOMENTS_KEY) || '[]'); return Array.isArray(v) ? v : []; }catch(e){ return []; } }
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
  [15,20,30].forEach(n=>{ if((st.abBestWins||0) >= n) out.push({id:'ab:'+n, xp:250, label:`${n} Autobattler wins in a run`}); });
  return out;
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
function loadResumeSnapshot(){
  try{ const snap = JSON.parse(localStorage.getItem(RESUME_KEY)||'null'); if(!snap || !snap.players || !RESUMABLE_MODES.has(snap.mode)) return null;
    if(matchAlreadyResolved(snap.matchUid)){ clearResumeSnapshot(); return null; }
    if(snap.mode !== 'rogue'   && Date.now() - (snap.savedAt||0) > 3*24*3600*1000){ clearResumeSnapshot(); return null; } return snap; }catch(e){ return null; }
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
function ambushState(){ try{ return JSON.parse(localStorage.getItem(AMBUSH_KEY) || 'null') || {}; }catch(e){ return {}; } }
function hiddenState(){ try{ const s = JSON.parse(localStorage.getItem(HIDDEN_KEY) || '{}') || {}; s.found = s.found || {}; s.popped = s.popped || {}; return s; }catch(e){ return {found:{}, popped:{}}; } }
function nightOnClock(d){ const h = (d || new Date()).getHours(); return h >= 20 || h < 6; }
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
function secretEntryOf(mapId, key){
  const h = HIDDEN_SKIRMISHES.find(x=> x.map === mapId && x.node.key === key); if(h) return {type:'hidden', e:h};
  const j = JUMPER_SKIRMISHES.find(x=> x.map === mapId && x.node.key === key); return j ? {type:'jumper', e:j} : null;
}
function jumperBeforeLinks(req, j){ if(j.linksAsWritten) return (Array.isArray(req) ? req : []).slice(); const r = (Array.isArray(req) ? req : []).map(k=> k === j.after ? j.node.key : k); return [...new Set(r.includes(j.node.key) ? r : r.concat([j.node.key]))]; }
function baseKind(k){ return KIND_BASE[k] || k; }
function conquestNodeId(mapId, nodeKey){ return `${mapId}:${nodeKey}`; }
function conquestDeckRevealed(map, node, progress){
  if(conquestDeckFree(map, node)) return true;
  if(node && node.pro) return true;
  return rankAtLeast(progress.ranks[conquestNodeId(map.id, node.key)], conquestDeckNeed(node));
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
function skirmDecksOf(ent){ const b = (ent && ent.bpro) || []; return b.length ? b : ((ent && ent.pro) || []); }
function skirmWeakDecksOf(ent){ return (ent && ent.wpro) || []; }
function skirmMapShowcase(mapId){
  try{ const defs = getCardDefs(), ids = (mpEntry(mpTopOf(mapId)).cards || []).filter(id=> defs[id] && !defs[id].token);
    ids.sort((a,b)=> (RARITY_TIER_BANDS.indexOf(defs[b].rarity||'common') - RARITY_TIER_BANDS.indexOf(defs[a].rarity||'common')) || (((defs[b].attack||0) + (defs[b].health||0)*0.5) - ((defs[a].attack||0) + (defs[a].health||0)*0.5)) || String(a).localeCompare(String(b)));
    return ids[0] || null; }catch(e){ return null; }
}
function proMapEntries(){ return (PRO_SKIRMISHES && PRO_SKIRMISHES.maps) || {}; }
function proFightsOf(){ return ensureGroup("admin").then(()=> proFightsOf.apply(this, arguments)); }
function xrefKeyOf(entId){ return null; }
function proMapNodesHTML(map, positions){
  if(!adminModeEnabled || !map || (map.sub && !proMapEntries()[map.id]) || map.endless || conquestLayoutEdit) return '';
  const ent = proMapEntries()[map.id]; if(!ent || !proEntriesOf(ent).length) return '';
  const key = mapRewardNodeKey(map), ni = map.nodes.findIndex(n=> n.key === key), base = (positions && positions[ni]) || {x:50, y:50};
  const dir = base.x > 62 ? -1 : 1, list = proEntriesOf(ent);
  const xk = xrefKeyOf(map.id), all = list.map(e=> ({id: e.id, ico: e.weak ? '🌱' : '🏆', tip: TX(e.weak ? 'ui.bal11-wk-node-tip' : 'ui.rw6-pro-node-tip', {key: e.id})}))  .concat(xk ? [{id: xk, ico: '🎯', tip: TX('ui.pref-xref-node-tip', {key: xk})}] : []);
  const room = dir > 0 ? 92 - (base.x + 9) : (base.x - 9) - 8, perRow = Math.max(3, Math.floor(Math.max(0, room) / 8) + 1), up = base.y > 70 ? -1 : 1;
  const free = ui14ProSpots(map, positions, base, all.length);
  return all.map((e, i)=>{ const col = i % perRow, row = Math.floor(i / perRow);
    const x = free[i] ? free[i].x : Math.max(8, Math.min(92, base.x + dir * (9 + col * 8))), y = free[i] ? free[i].y : Math.max(8, Math.min(90, base.y + up * (11 + row * 10)));
    return `<button type="button" class="map-pro" data-pro-start="${escapeAttr(e.id)}" data-lkey="~pro:${escapeAttr(e.id)}" style="left:${x}%; top:${y}%;" title="${escapeAttr(e.tip)}" aria-label="${escapeAttr(e.tip)}"><span class="mpr-ico" aria-hidden="true">${e.ico}</span><span class="mpr-code" aria-hidden="true">${escapeHtml(e.id)}</span>${bal24PillHTML(e.id)  }</button>`; }).join('');
}
function nodeNeedsAllLinks(node){ return !!(node && node.requiresAll && !node.requiresAny); }
function openMapEditsList(){ return ensureGroup("admin").then(()=> openMapEditsList.apply(this, arguments)); }
function ambushOnRoad(map, pos){ const sp = ambushRoadSpot(map, pos); if(sp) pos[sp.index] = {x: sp.x, y: sp.y}; return pos; }
function mapTrailOn(map){ return !conquestLayoutEdit && !adminModeEnabled && !(map.id === 'm1' && !loadTutorial2Done()) && !map.endless && !map.tower && !map.sub && map.id !== 'mtut' && !isDailyDungeonMap(map) && !!map.sequential; }
function tutSideCentred(map, pos){
  try{
    if(!map || map.id !== 'mtut' || (typeof conquestLayoutEdit !== 'undefined' && conquestLayoutEdit)) return pos;
    if(!map.nodes.some(n=> tutSideNodeHidden(map, n))) return pos;
    return tutPairCentred(map, pos);
  }catch(e){ return pos; }
}
function exitConquestImmersive(){
  if(!document.body.classList.contains('conquest-immersive')) return;
  document.body.classList.remove('conquest-immersive');
  try{ if(document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(()=>{}); }catch(e){}
}
function isDailyDungeonMap(map){ return !!(map && map.endless && !map.tower); }
function unlockedDailyDungeons(progress){
  try{ progress = progress || loadConquestProgress();
    return DAILY_DUNGEONS.map(dd=> dd.mapId && CONQUEST_MAPS.find(m=> m.id === dd.mapId)).filter(m=> m && isDailyDungeonMap(m) && !m.preview && isMapUnlocked(m, progress));
  }catch(e){ return []; }
}
function dungeonTabLabel(progress){ const u = unlockedDailyDungeons(progress); return (u.length === 1 && fix9DungeonMembers() <= 1) ? u[0].name : TX('ui.ui6-dailies'); }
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
function mapCentred(pos, shown){
  const on = pos.filter((p, i)=> p && shown(i)); if(!on.length) return pos;
  const mid = k=> (Math.min(...on.map(p=> p[k])) + Math.max(...on.map(p=> p[k]))) / 2, dx = 50 - mid('x'), dy = 50 - mid('y');
  return pos.map(p=> p && Object.assign({}, p, {x: Math.min(96, Math.max(4, p.x + dx)), y: Math.min(95, Math.max(5, p.y + dy))}));
}
function startTipTicker(el, tips){
  if(!el || el.dataset.ticking) return; el.dataset.ticking = '1';
  const list = tips || GAME_TIPS;
  const order = tips ? list.slice() : list.slice().sort(()=> Math.random() - .5);
  let i = 0;
  const show = ()=>{
    if(!el.isConnected) return;
    if(document.hidden || fxaud2InMatch()){ setTimeout(show, 2000); return; }
    const next = order[i++ % order.length];
    const out = el.querySelector('.tip-line:not(.tip-out)');
    if(out){ try{ out.style.translate = getComputedStyle(out).translate; }catch(e){} out.classList.add('tip-out'); setTimeout(()=> out.remove(), 450); }
    setTimeout(()=>{ if(!el.isConnected) return; const line = document.createElement('span'); line.className = 'tip-line'; line.textContent = next; el.appendChild(line); }, out ? 280 : 0);
    setTimeout(show, 14000);
  };
  show();
}
function syncSubtabsFade(t){ if(!t) return; const f = ()=>{ const max = t.scrollWidth - t.clientWidth; t.classList.toggle('fade-r', max > 2 && t.scrollLeft < max - 2); t.classList.toggle('fade-l', max > 2 && t.scrollLeft > 2); };
  if(!t._fadeWired){ t._fadeWired = true; t.addEventListener('scroll', f, {passive: true}); } requestAnimationFrame(()=> requestAnimationFrame(f)); }
function mapDockNode(map, visibleFlags, fogShown){
  const sel = map.nodes.find(n=> n.key === conquestSelectedNodeKey), ok = n=> n && mapUsesSheet(map, n);
  const idx = n=> map.nodes.indexOf(n);
  if(ok(sel) && visibleFlags[idx(sel)]) return sel;
  const cur = fogShown.map(o=> o.n).find(n=> visibleFlags[idx(n)] && ok(n)), boss = mapBossNode(map);
  return cur || (ok(boss) && visibleFlags[idx(boss)] ? boss : null);
}
function renderConquestSubTab(body){
  if(body && !body.isConnected) return;
  try{ uxgMapHint(); }catch(_){}
  healTutorial2Flag(); rel2TellMurgle();
  try{ if(!matchState) resumeLastMap(); }catch(e){} rel2FirstMapHint();
  if(!loadTutorial2Done() && !(typeof conquestLayoutEdit !== 'undefined' && conquestLayoutEdit) && conquestSelectedMap !== 'mtut') conquestSelectedMap = 'mtut';
  { const hid = CONQUEST_MAPS.find(m=> m.id === conquestSelectedMap); if(hid && dungeonHiddenFromPlayer(hid)) conquestSelectedMap = hid.parent || 'm1';
    if(!hid && c13IsAdminMap(conquestSelectedMap)) conquestSelectedMap = 'm1'; }
  if(loadTutorial2Done() && !matchState) healMapProgress();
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
  if(worldOpen && !loadDialogueFlags()['world_revealed_toast'] && !adminModeEnabled){ setDialogueFlag('world_revealed_toast', true); setTimeout(()=>{ try{ showToast(window.matchMedia && matchMedia('(max-width:899px)').matches ? TX('toast.the-world-opens-up-phone') : TX('toast.the-world-opens-up-every-map'), 'ok');   SoundKit.mapOpen(); }catch(e){} }, 600); }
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
      if(trailOn){ const my = ((A.y + B.y) / 2).toFixed(2); edgeLines.push(`<path ${cls ? `class="${cls}" ` : ''}${st} data-a="${map.nodes[j].key}" data-b="${n.key}" d="M ${A.x} ${A.y} C ${A.x} ${my}, ${B.x} ${my}, ${B.x} ${B.y}" />`); }
      else if(blocked){ const cx = geo.cx, cy = geo.cy;
        edgeLines.push(`<path class="${cls} is-curve"${st} data-a="${map.nodes[j].key}" data-b="${n.key}" d="M ${A.x} ${A.y} Q ${cx.toFixed(2)} ${cy.toFixed(2)} ${B.x} ${B.y}" />`); }
      else edgeLines.push(`<line ${cls ? `class="${cls}" ` : ''}${st} data-a="${map.nodes[j].key}" data-b="${n.key}" x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" />`);
    });
  });
  if(gateTo){ const A = positions[gateFrom], my = ((A.y + gateAt.y) / 2).toFixed(2); edgeLines.push(`<path${gateOpen ? '' : ' class="is-dark"'} data-b="gate" d="M ${A.x} ${A.y} C ${A.x} ${my}, ${gateAt.x} ${my}, ${gateAt.x} ${gateAt.y}" />`); }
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
      ${(map.id==='m1' && !loadTutorial2Done()) ? '' : `${map.id==='m1' ? mapWellHTML() : ''}${map.id==='m2' ? mapCaveHTML() : ''}${map.id==='mn' ? mapCampfireHTML() : ''}${map.id==='md' ? mapSkullHTML() : ''}${mapCuriositiesHTML(map)}`}${tutPhase ? '' : proMapNodesHTML(map, positions)}${tutPhase ? '' : `${freePackCourierHTML(map, positions)}${subMapEntrancesHTML(map, progress)}${subMapExitHTML(map, positions)}${wandererMapHTML(map, positions)}`}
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
        if(false){
          return `<div class="map-node kind-tutorial done" style="${style}" title="${node.icon} ${node.name} — ${node.flavor||''}">
            <span class="map-node-ico">${node.icon}</span>
          </div>`;
        }
        if(!visible){
          const ambLock = ambushLocksNode(map, node);
          const gate = ambLock ? AMBUSH_AT : tutSideNodeGated(map, node) ? tutSideGateFightCode(node) : '', gateTxt = ambLock ? TX('ui.map-ambush-blocks') : gate ? `Defeat ${gate} to unlock this` : '';
          return `<div class="map-node map-node-hidden${ambLock ? ' is-ambush-locked' : ''}${node.secret ? ' is-secret' + (hiddenPopNow.has(node.key) ? ' secret-pop' : '') : ''}${gate ? ' is-gated' : ''}" data-lkey="${node.key}" role="img" aria-label="${escapeAttr(gateTxt || 'Locked skirmish')}" style="${style}" title="${escapeAttr(gateTxt || 'Locked — clear the previous skirmish on this trail first')}">
            <span class="map-node-ico map-node-ico-locked">${node.icon}</span><span class="map-node-lock">🔒</span>${gate ? `<span class="map-node-code" aria-hidden="true">${skirmishCode(map.id, node.key)}</span><span class="map-node-gate" aria-hidden="true">${escapeHtml(gateTxt)}</span>` : ''}
            ${trailOn ? `<span class="map-node-tag" aria-hidden="true">${escapeHtml(node.name || '')}</span>` : ''}
          </div>`;
        }
        return `<button type="button" data-lkey="${node.key}" aria-label="${escapeAttr(node.name+' — '+KIND_LABEL[node.kind]+(done?', cleared':''))}" class="map-node kind-${node.kind} kind-base-${baseKind(node.kind)} ${node.secret ? 'is-secret' + (hiddenPopNow.has(node.key) ? ' secret-pop' : '') : ''} ${node.ambush ? 'is-ambush is-floating foe-' + (node.faction === 'hummingbirds' ? 'humming' : 'otter') + (ambushState().justPopped ? ' ambush-pop' : '') : ''} ${node.jumper ? 'is-jumper jumper-' + (node.entrance || 'meteor') : ''} ${flairLairNode(map, node) ? 'is-lair-final' : ''} ${done?'done':''}${done && node.tower ? ' is-free-replay' : ''  } ${node.key===conquestSelectedNodeKey?'selected':''}" style="${style}" data-nodekey="${node.key}">
          ${mapStopFaceHTML(map, node, progress, done)  }${vis3NodeFrameHTML(node)  }${flairLairNode(map, node) ? flairLairNodeHTML()   : ''}${(()=>{ const sn = scaleNodeAt(map.id, node.key); if(!sn) return ''; const f = loadDialogueFlags(); if(f[scaleFlagKey(sn)]) return '<span class="map-node-scale is-found" title="You found the Dragon Scale here" aria-hidden="true">🐉</span>'; return scalesFound().length ? '<span class="map-node-scale" title="' + escapeAttr(TX('ui.rw-glint')) + '" aria-hidden="true"></span>' : ''; })()}${KIND_GLYPH[node.kind] ? `<span class="map-node-kind" title="${escapeAttr(KIND_LABEL[node.kind]||'')}" aria-hidden="true">${KIND_GLYPH[node.kind]}</span>` : ''}<span class="map-node-code" aria-hidden="true">${skirmishCode(map.id, node.key)}</span>${done && node.tower ? `<span class="map-node-free">${escapeHtml(TX('ui.tower-free-tag'))}</span>` : ''}${(()=>{   const br = done && !node.tower && progress.ranks && progress.ranks[conquestNodeId(map.id, node.key)]; return br ? `<span class="map-node-rankbg rank-${escapeAttr(br)}" title="${escapeAttr(br)}" aria-hidden="true"></span>` : ''; })()}
          ${trailOn ? `<span class="map-node-tag" aria-hidden="true">${escapeHtml(node.name || '')}</span>` : ''}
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
  { const cv = document.getElementById('conquestCanvas'); if(cv){ const n = cv.querySelectorAll('.map-node, .map-spot').length; cv.style.setProperty('--icon-scale', map.endless ? '1' : Math.pow(0.95, Math.max(0, n - 6)).toFixed(3)); } }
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
  try{ if(window.BramblewoodWorld) BramblewoodWorld.arrive(map, conquestShaderHost(), document.getElementById('conquestCanvas')); }catch(e){}
  pl2MapViewed();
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
      <div class="ctt-kind">${KIND_LABEL[node.kind]} · ${castleLineText(node.kind === 'tutorial' ? tutorialSummaryNode(node) : node)}${energyCost?` · ${energyCost}⚡`:''}${towerFree ? ` · ${escapeHtml(TX('ui.tower-free-tag'))}` : ''}</div>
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
function raidStageText(stage){ return RaidM && RaidM.describeStage ? RaidM.describeStage(stage, raidStageOpts()) : ''; }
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
function startTutorialMatch(stage, arrangedIds, opts){
  if(expeditionGuardStart(()=> startTutorialMatch(stage, arrangedIds, opts))) return;
  try{ if(coachOpen) hideCoachTip(); }catch(e){}
  const pick = loadFactionChoice() || 'both';
  const st = stage || loadTutorialStage();
  const cfg = tutorialCfg;
  forcedNextSeed = (cfg.seed>>>0) || TUTORIAL_SEED;
  matchDefsOverlay = {}; const tutDecks = tutorialDecksFor(st, pick);
  const deckCounts = tutorialPlainDeck(tutDecks.mine, st), rivalCounts = tutorialPlainDeck(tutDecks.rival, st); invalidateCardDefs();
  const engine = makeSimEngine(getCardDefs(), nextMatchRng(), {recordEvents:true, battleMode:'open'});
  const sideOf = id=> id===1?'A':'B';
  const myCharacter = Object.assign({}, myCastleDef(), {health: brambleHp(Math.min(TUTORIAL_MY_HP_MAX, cfg.myHp || TUTORIAL_MY_HP_MAX))});
  const validDeck = d=> d && Object.keys(d).some(id=> getCardDefs()[id] && d[id]>0) ? Object.fromEntries(Object.entries(d).filter(([id,n])=> getCardDefs()[id] && n>0)) : null;
  const rivalName = (cfg.rivalNames && cfg.rivalNames[pick]) || (pick==='hummingbirds' ? 'Rivergate Otter Scout' : 'Sunfeather Fledgling Guard');
  const tutNode = (()=>{ for(const mp of CONQUEST_MAPS){ const n = mp.nodes.find(x=> x.kind === 'tutorial' && (x.stage === 2 ? 2 : 1) === (st >= 2 ? 2 : 1)); if(n) return n; } return null; })();
  const chosen = tutNode && tutNode.characterId && CHARACTER_DEFS[tutNode.characterId];
  const watch = false;
  const rivalCharacter = Object.assign({}, chosen || watch || CHARACTER_DEFS['castle'], {id: chosen ? tutNode.characterId : watch ? 'outskirts-watchtower' : 'tutorial-rival', name: chosen ? chosen.name : watch ? watch.name : rivalName},
    tutNode && tutNode.tutHp ? {health: tutNode.tutHp} : cfg.rivalHp ? {health: (cfg.rivalHp + (st >= 2 ? 2 : 0))} : {}); rivalCharacter.health = brambleHp(rivalCharacter.health || 30);
  myCharacter.health = earlyBrambleHp(myCharacter.health, rivalCharacter.health);
  const players = {
    1: engine.newPlayer(1, deckCounts, myCharacter),
    2: engine.newPlayer(2, rivalCounts, rivalCharacter),
  };
  players[2].loopCards = [];
  const deckTotals = {1: players[1].deck.length, 2: players[2].deck.length};
  const stats = {};
  const hand = Math.max(1, Math.min(5, cfg.handSize||3));
  tutorialDealHighlight(players[1].deck, tutorialHighlightId(st, pick), hand);
  engine.draw(players[1], hand, 'A', stats, []);
  engine.draw(players[2], hand, 'B', stats, []);
  if(!(opts && opts.adminTest)){ const tp = loadTutorialProgress(); noteTutorialProgress({level:2, faction:pick, attempts:(tp.attempts||0) + 1, startedAt: tp.startedAt || Date.now()}); }
  storyBeforeFight();
  matchState = {engine, players, sideOf, stats, over:false, winner:0, selectedUid:null, log:[], round:1, resolving:false,
    mode:'tutorial', active:1, turnDone:{1:false,2:false}, awaitingPass:false, deckTotals, speedMult:1,
    leaderDefId: null, pendingLeaderId: st >= 2 ? (matchLeaderId() || 'wandering-traveller') : null, leaderUid:null, tutorialFaction:pick, tutorialStage:st, adminTest: !!(opts && opts.adminTest),
    tutorialReplay: !!(opts && opts.replay), tutorialFirstPart2: st >= 2 && !loadTutorial2Done(), tutorialHighlight: tutorialHighlightId(st, pick)};
  lastBoardSig = {1:null, 2:null};
  knownBoardUids = new Set();
  switchTab('play');
  if(matchState.pendingLeaderId){ const m = matchState; setTimeout(()=> tutorialLeaderJoin(m), 1100); }
}
function scheduleEggChoice(ms){ if(typeof document === 'undefined' || typeof setTimeout !== 'function') return; if(eggChoiceTimer) clearTimeout(eggChoiceTimer); eggChoiceTimer = setTimeout(()=>{ eggChoiceTimer = null; showNextEggChoice(); }, ms == null ? 900 : ms); }
async function fightPayResume(){
  const uid = cloudUserId;
  for(const [id, e] of Object.entries(fightPayRead())){ if(!e || e.uid !== uid || fightPayOwn.has(id)) continue;
    let res = null; try{ const h = await sbClient.rpc('submit_fight', {p_session: id, p_transcript: {v: 1, actions: [], late: 1}, p_result: e.r || {v: 1, winner: 1}}); if(h.error && !h.error.code) return;
      const { data, error } = await walletBooked(()=> sbClient.rpc('claim_fight_reward', {p_session: id}), fightPaid); if(error && !error.code) return; res = data; }catch(e2){ return; }
    if(uid !== cloudUserId || !fightPayTake(id)) continue;
    if(!res || !res.decided) Object.entries(e.pay || {}).forEach(([k, n])=> grantCurrency(k, Number(n) || 0));
  }
}
function syncDungeonChip(){
  const m = typeof matchState !== 'undefined' ? matchState : null; let chip = document.getElementById('dungeonChip');
  if(!m || m.over || !m.dungeon){ if(chip) chip.remove(); return; }
  if(!chip){ chip = document.createElement('div'); chip.id = 'dungeonChip'; chip.className = 'dungeon-chip'; chip.setAttribute('role', 'status'); document.body.appendChild(chip); }
  chip.textContent = dungeonChipHTML(m);
}
function roadLevelIntroSteps(){ const S = ROAD_LEVEL_CURVE.enemySchedule; return Object.keys(S.intro).map(Number).sort((a, b)=> a - b).map(L=> [L, S.intro[L]]); }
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
  if(refPlay) invalidateCardDefs();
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
function expeditionLoad(){ let raw = null; try{ raw = localStorage.getItem(BramblewoodRogue.KEY); }catch(e){} return BramblewoodRogue.parseSave(raw); }
function expeditionOpen(){ return typeof BramblewoodRogue !== 'undefined' && (loadTutorialDone() || adminModeEnabled || devModeEnabled); }
function bossEntrance(node, lair){
  if(!node || !fxAtLeast('low')) return;
  try{ SoundKit.bossRumble && SoundKit.bossRumble(); }catch(e){}
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bf = document.getElementById('battlefieldEl');
  const card = document.createElement('div'); card.className = 'boss-title' + (lair ? ' is-lair' : ' cd1-bt'); card.setAttribute('role', 'status');
  if(!lair) card.style.cssText = cd1BossTheme(node);
  const fxName = k=> typeof textFxHTML === 'function' ? textFxHTML(node.name, k) : escapeHtml(node.name);
  card.innerHTML = lair ? `<span class="bt-kicker">${escapeHtml(TX('ui.fl1-title'))}</span><span class="bt-name">${escapeHtml(node.icon||'')} ${fxName('flicker')}</span><span class="bt-sub">${escapeHtml(TX('ui.fl1-sub'))}</span>`
    : `<span class="bt-kicker">${escapeHtml((KIND_LABEL[node.kind]||'Boss').replace(/^\S+\s/, ''))}</span><span class="bt-name">${escapeHtml(node.icon||'')} ${fxName('jiggle')}</span>`;
  (bf || document.body).appendChild(card); cd1BossLife(card, lair ? 3500 : CD1_BOSS_MS);
  try{ fxHook('bossEntrance', node, lair); }catch(e){}
  try{ fxHook('bossArrive', node, lair); }catch(e){}
  if(reduce || !hasGsap() || !fxAtLeast('med')) return;
  if(bf){ gsap.fromTo(bf, {x:0, y:0}, {keyframes:[{x:-9, y:4}, {x:8, y:-3}, {x:-5, y:2}, {x:3, y:-1}, {x:0, y:0}], duration:.6, delay:.16, ease:'none', clearProps:'x,y'}); }
  const castle = hqTileEl('B'); if(castle){
    const r = castle.getBoundingClientRect();
    for(let i = 0; i < 9; i++){
      const d = document.createElement('span'); d.className = 'castle-dust'; d.setAttribute('aria-hidden','true');
      const a = (i / 9) * Math.PI * 2;
      d.style.position = 'fixed'; d.style.left = (r.left + r.width/2 + Math.cos(a)*r.width*0.55) + 'px'; d.style.top = (r.top + r.height*0.75 + Math.sin(a)*r.height*0.18) + 'px';
      d.style.animationDelay = (i*30) + 'ms'; document.body.appendChild(d); setTimeout(()=> d.remove(), 1400);
    }
  }
  try{ if(battleWeather && battleWeather.wave){ const b = bf.getBoundingClientRect(), c = castle && castle.getBoundingClientRect(); if(c) battleWeather.wave((c.left + c.width/2 - b.left)/b.width, Math.max(0.05, (c.bottom - b.top)/b.height), [1, 0.7, 0.45], 1, 900); } }catch(e){}
}
function eng35Lib(){ return (typeof BramblewoodSkillParams !== 'undefined' && BramblewoodSkillParams) || null; }
function pk1OpenMapCards(){ return ensureGroup("admin").then(()=> pk1OpenMapCards.apply(this, arguments)); }
function ui29Load(k){ try{ const o = JSON.parse(localStorage.getItem(k) || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; }catch(e){ return {}; } }
function ui29OpenPackEditor(){ return ensureGroup("admin").then(()=> ui29OpenPackEditor.apply(this, arguments)); }
function flairLairMatch(m){ try{ const cn = m && m.mode === 'conquest' && m.conquestNode; if(!cn) return false; const map = CONQUEST_MAPS.find(x=> x.id === cn.mapId); return flairLairNode(map, map && map.nodes.find(n=> n.key === cn.nodeId)); }catch(e){ return false; } }
function vis3NodeFrameHTML(node){
  const b = baseKind(node && node.kind || '');
  if(b === 'boss') return '<span class="vis3-skull-frame" aria-hidden="true"></span>';
  if(b === 'elite' && node.kind !== 'dungeon') return '<span class="vis3-elite-frame" aria-hidden="true"></span>';
  return '';
}
function sbMissMult(d, cfg){ const e = (d && d.effects) || {}, m = cfg.missMult == null ? 1.5 : cfg.missMult; const by = (typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget.MISS_MULT_BY) || {}; let x = 1; (cfg.halfMiss || SB_HALF_MISS).forEach(k=>{ if(e[k]) x *= (by[k] != null ? by[k] : m); }); return x; }
function sbAttackMult(){ return ensureGroup("admin").then(()=> sbAttackMult.apply(this, arguments)); }
function renderStatBudget(){ return ensureGroup("admin").then(()=> renderStatBudget.apply(this, arguments)); }
function packEditorExtrasEdit(){ return ensureGroup("admin").then(()=> packEditorExtrasEdit.apply(this, arguments)); }
function packsetResetCuts(){ return ensureGroup("admin").then(()=> packsetResetCuts.apply(this, arguments)); }
function packsetSkirmishIds(){ return ensureGroup("admin").then(()=> packsetSkirmishIds.apply(this, arguments)); }
function ui17Net(){ const w = typeof window !== 'undefined' ? window : globalThis; return w.__ui17Net || (w.__ui17Net = {req:0, err:0, last:null}); }
function ui17CountingFetch(input, init){
  if(typeof cloudTestOffline === 'function' && cloudTestOffline()) return Promise.reject(new TypeError('Failed to fetch (automated browser: the live project is not called)'));
  const n = ui17Net(); n.req++;
  const path = (()=>{ try{ return new URL(typeof input === 'string' ? input : input.url).pathname; }catch(e){ return ''; } })();
  let size = 0; if(init && typeof init.body === 'string' && !path.startsWith('/auth/')){ size = new Blob([init.body]).size; if(size + (n.keep || 0) > 60000) size = 0; else { n.keep = (n.keep || 0) + size; init = Object.assign({}, init, {keepalive: true}); } }
  return fetch(input, init).finally(()=>{ n.keep = (n.keep || 0) - size; }).then(r=>{ if(r && r.status >= 400){ n.err++; n.last = {status: r.status, path, at: Date.now()}; } return r; },
    e=>{ n.err++; n.last = {status: 0, path, at: Date.now()}; throw e; });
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
  const sp = speedUnlockNews(speedSteps()); if(!sp) return;
  const b = document.createElement('div'); b.className = 'rw5-speed-banner'; b.setAttribute('role', 'status');
  b.innerHTML = `<b>${escapeHtml(TX('ui.rw5-speed-unlocked', {speed: sp}))}</b><small>${escapeHtml(TX('ui.rw5-speed-unlocked-tip'))}</small>`;
  document.body.appendChild(b);
  try{ if(ffBtn) ffBtn.classList.add('rw5-ff-new'); }catch(e){}
  setTimeout(()=>{ b.classList.add('is-out'); setTimeout(()=>{ b.remove(); try{ ffBtn && ffBtn.classList.remove('rw5-ff-new'); }catch(e){} }, 700); }, 3200);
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
function rzRemember(s){ const k = s.max > s.lo ? (s.z - s.lo) / (s.max - s.lo) : 1; try{ if(k >= 0.97) localStorage.removeItem(RZ_SAVE_KEY); else localStorage.setItem(RZ_SAVE_KEY, String(Math.max(0, Math.round(k * 100) / 100))); }catch(e){} }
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
function fogOn(m){ try{
  if(!m || m.over || m.mode === 'pc'   || m.raidFull || m.mode === 'tutorial') return false;
  if(!isSlotMatch(m)) return false;
  const r = matchFieldRules(m); return !!(r && r.fogOfWar);
}catch(e){ return false; } }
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
function evoSyncTargets(){
  const m = matchState, h = m ? evoHandCard(m, evoHeldHandUid()) : null, d = h && getCardDefs()[h.defId];
  const on = !!(d && isEvoluteCardApp(d) && !m.awaitingPass); document.body.classList.toggle('bw-evo-holding', on);
  const want = new Set(on ? evoLegalBaseUids(m, h.defId).map(String) : []);
  document.querySelectorAll('.board-card.evo-target').forEach(el=>{ if(!want.has(el.getAttribute('data-uid'))) el.classList.remove('evo-target'); });
  want.forEach(u=>{ const el = boardCardEl(Number(u)); if(el) el.classList.add('evo-target'); });
}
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
async function autoplayStep(){
  const m = matchState; if(!m || !m.autoplay || m.over || m.resolving || m._autoBusy || m.awaitingPass || m._alliesOpening) return;
  if(m.mode === 'rogue' && !m._auto3){ m._auto3 = true; m.speedMult = Math.max(3, m.speedMult || 1); }
  if(m.coop) return gdAutoStep(m);
  if(document.querySelector('.coach-tip.is-blocking, #npcPromptOverlay:not([hidden]), .dialogue-overlay:not([hidden])')) return;
  m._autoBusy = true;
  try{ const me = m.players[1]; me.loopCards = [];
    if(!me.playedThisTurn){ const ev = [], handBefore = (me.hand || []).map(h=> ({uid:h.uid, defId:h.defId})); const lead = autoplayLeaderOn(m, me);
      try{ m.engine.aiTakeTurn(m.players, m.sideOf, 1, m.stats, ev); } finally { autoplayLeaderOff(m, me, lead, ev); }
      try{ carryLooksAfterPlays(m, 1, handBefore, ev); }catch(e){}
      fightSafe(()=> ui16AutoHandFx(m, handBefore, ev), 'ui16AutoHandFx');
      ev.forEach(e=>{ try{ pushLog(e); renderVfxForEvent(e); }catch(_){} }); renderBoard(); renderHand(); renderHUD(); await sleep(Math.round(500 / Math.max(1, m.speedMult||1))); }
    if(matchState === m && m.autoplay && !m.over && !m.resolving) await afterPlayerAction(1, {pass: true});
  }catch(e){} finally{ m._autoBusy = false; }
}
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
  vis5LeaderSlam(def, enemy);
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
  const crown = document.createElement('div'); crown.className = 'throne-crown' + (enemy ? ' is-enemy' : ''); crown.textContent = '👑'; crown.setAttribute('aria-hidden','true');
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
function tutBgZoom(z, animate, clear){
  const lay = document.getElementById('conquestLayout'), cv = document.getElementById('conquestCanvas'); if(!lay || !cv) return;
  if(clear){ lay.style.backgroundSize = ''; lay.style.backgroundPosition = ''; lay.style.transition = ''; return; }
  const m = /url\(["']?([^"')]+)["']?\)/.exec(getComputedStyle(lay).backgroundImage || ''); if(!m) return;
  const img = new Image(); img.onload = ()=>{ if(!lay.isConnected || !cv.isConnected) return;
    const L = lay.getBoundingClientRect(), C = cv.getBoundingClientRect(), W = L.width, H = L.height, sc = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    const iw = img.naturalWidth * sc, ih = img.naturalHeight * sc, ox = (W - iw)/2, oy = (H - ih)/2;
    const tx = parseFloat(cv.style.getPropertyValue('--tut-x')) || 50, ty = parseFloat(cv.style.getPropertyValue('--tut-y')) || 50;
    const px = C.left - L.left + C.width * tx/100, py = C.top - L.top + C.height * ty/100;
    const nx = px - (px - ox) * z, ny = py - (py - oy) * z;
    lay.style.transition = animate && !reducedMotion() ? 'background-size 1.8s cubic-bezier(.45,0,.2,1), background-position 1.8s cubic-bezier(.45,0,.2,1)' : 'none';
    lay.style.backgroundSize = `auto, auto, ${iw*z}px ${ih*z}px, auto`; lay.style.backgroundPosition = `center, center, ${nx}px ${ny}px, center`;
    if(animate && z === 1) setTimeout(()=>{ if(lay.isConnected) tutBgZoom(1, false, true); }, 2000);
  };
  img.src = m[1];
}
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
function bfPillsHTML(m){
  if(!m || !m.engine) return '';
  const rs = '';
  let inner = ''; try{ inner = phasePillHTML(m) + mistPillHTML(m) + fogPillHTML(m)   + windPillHTML(m) + tidePillHTML(m) + rs + suddenDeathPillHTML(m); }catch(e){}
  return `<div class="bf-pills" id="bfPills">${inner}</div>`;
}
function suddenDeathPillHTML(m){
  if(!m || m.over || !suddenDeathSky(m)) return '';
  const st = m.round >= SUDDEN_DEATH_CASTLE_ROUND && !(m.mode==='raidOnline' || m.mode==='raidOffline') ? 2 : 1;
  const lines = [_t('Any hit on a unit kills it, even one Armor would stop.')].concat(st >= 2 ? [_t('Any damage to a bramble destroys it.')] : [`From round ${SUDDEN_DEATH_CASTLE_ROUND}, any damage to a bramble destroys it.`]);
  const name = st >= 2 ? _t('Sudden death II') : _t('Sudden death');
  return bfPillHTML('sd-pill sd-' + st, st >= 2 ? '☠️☠️' : '☠️', name, '', pillTipHTML(name, lines), name, 'bf:sd' + st);
}
function tideSceneTarget(m){
  try{ if(!m || !m.engine || !m.engine.getTide || m.mode === 'tutorial' || m.mode === 'liveRanked' || !matchHasTide(m)) return 'none'; const t = m.engine.getTide(); return TIDE_SCENE_Y[t] ? t : 'none'; }catch(e){ return 'none'; }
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
function cos2Boot(){
  COS.migrateAvatar(loadAvatar());
  try{ expCosSync(); }catch(e){}
  const r = COS.catchUp(cos2Ctx()), n = r.granted.length + r.packs.length;
  cos2SyncAvatar();
  if(n && !cos2Toasted){ cos2Toasted = true; showToast(TX('ui.cos2-toast-catchup', {n}), 'ok'); }
}
function p3LookOf(pid, m){ m = m || matchState; return m && pid != null && pid !== localPid(m) ? p3Rival(m) : COS.myLook(); }
function uxgSeen(k, max){ try{ const o = JSON.parse(localStorage.getItem(UXG_KEY) || '{}'); return (o[k] || 0) >= (max || 1); }catch(e){ return false; } }
function fx9DragonArrive(el, opts){
  opts = opts || {}; const card = el && el.closest ? (el.closest('.board-card') || el) : null, t = card && (card.querySelector('.card-tile') || card);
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
function battleToast(text, kind, key){ return battleNotice(escapeHtml(text), {kind, key, text}); }
function applySkinClasses(root){
  if(!window.UnitFX) return;
  const m = matchState, uidOf = t=>{ const h = t.closest('[data-handuid]') || t; if(h.dataset && h.dataset.handuid != null) return h.dataset.handuid; const b = t.closest('.board-card[data-uid]'); return b ? b.dataset.uid : null; };
  (root || document).querySelectorAll('#handStrip .card-tile[data-defid]:not(.is-shiny)').forEach(t=>{
    if(cardLookOf(m, uidOf(t), t.dataset.defid) === 'shiny'){ t.classList.add('is-shiny'); t.style.setProperty('--shiny-hue', shinyHue(t.dataset.defid) + 'deg'); }
  });
  (root || document).querySelectorAll('#rowMine .card-tile[data-defid], #handStrip .card-tile[data-defid]').forEach(t=>{
    const look = cardLookOf(m, uidOf(t), t.dataset.defid), sk = look && look.startsWith('skin:') ? look.slice(5) : null, cls = sk && UnitFX.SKINS[sk] && UnitFX.SKINS[sk].tileClass;
    if(cls && !t.classList.contains(cls)){ t.classList.add(cls, 'has-skin'); t.dataset.skin = sk; }
  });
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
function eggKindLabel(d){ if(!d) return ''; if(d.hatchInto && d.hatchInto.defId){ const into = getCardDefs()[d.hatchInto.defId]; return into ? into.name : 'dragon'; } if(d.eggKind && EGG_HATCH_LABEL[d.eggKind]) return EGG_HATCH_LABEL[d.eggKind]; const h = d.hatchInto || {}; return h.any ? 'woodland' : [...(h.archetypes||[]), ...(h.species||[])].slice(0, 2).join(' or ') || 'beast'; }
function vis5HazardMap(m){
  let live = {}; try{ live = (m && m.engine && m.engine.getHazards) ? m.engine.getHazards() : {}; }catch(e){}
  const keep = m && m.vis5Hz; if(!keep) return live;
  const now = Date.now(), out = Object.assign({}, live);
  Object.keys(keep).forEach(k=>{ const e = keep[k]; if(!e || now - e.t > 40000){ delete keep[k]; return; } out[k] = Object.assign({}, e.h, out[k] || {}); });
  return out;
}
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
function vfxcTitle(mapNo, tries){
  if(!fxAtLeast('med') || reducedMotion() || document.hidden || !document.body.animate || (mapNo !== 22 && mapNo !== 4)) return 0;
  const n = document.querySelector('.fxg-title-stage .fxg-tc-name'); if(!n){ if((tries | 0) < 16) setTimeout(()=> vfxcTitle(mapNo, (tries | 0) + 1), 200); return 0; }
  if(n.dataset.vfxc) return 0; n.dataset.vfxc = '1';
  if(mapNo === 22){ n.animate([{textShadow:'0 0 0 rgba(235,250,255,0)'}, {textShadow:'0 -1px 0 #f4fcff, 0 1px 0 #cfeeff, 0 0 4px rgba(207,238,255,.9)', offset:.6}, {textShadow:'0 -1px 0 #f4fcff, 0 1px 0 #cfeeff, 0 0 6px rgba(207,238,255,.9)'}], {duration:1700, delay:900, fill:'both'}); return 1; }
  const txt = n.textContent; if(!txt || txt.length > 40 || n.children.length) return 0; n.textContent = '';
  [...txt].forEach((ch, i)=>{ const s = document.createElement('span'); s.textContent = ch; s.style.display = 'inline-block'; if(ch === ' ') s.style.whiteSpace = 'pre'; n.appendChild(s);
    try{ s.animate([{translate:'0 0'}, {translate:'0 -6px', offset:.35}, {translate:'0 1px', offset:.7}, {translate:'0 0'}], {duration:900, delay:1000 + i*70, easing:'ease-in-out'}); }catch(e){} });
  return 2;
}
function av1CineFight(m){ return !!(m && m.players && !m.raidFull && !m.coop && !m.fxLib && !m.testKit && m.mode !== 'tutorial' && m.mode !== 'liveRanked' && typeof BramblewoodCinematic === 'object'); }
function scaleFlagKey(n){ return 'scale:' + n.map + ':' + n.key; }
function scalesFound(){ const f = loadDialogueFlags(); return DRAGON_SCALE_NODES.filter(n=> f[scaleFlagKey(n)]); }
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
function renderHome(){
  const root = document.getElementById('view-home');
  const arenaHome = tabOpen('arena') && featureUnlocked('arena');
  const raidHome = tabOpen('raid') && featureUnlocked('raid'), dgHome = dungeonsTabOpen();
  const drLabel = raidHome && dgHome ? TX('ui.nav1-dungeons-raids') : raidHome ? (()=>{ try{ return liveRaidDefs().length >= 2 ? 'Raids' : 'Raid'; }catch(e){ return 'Raid'; } })() : dungeonTabLabel();
  const rsnap = (!matchState && loadTutorialDone()) ? loadResumeSnapshot() : null;
  const rejoin = rsnap ? `${(rsnap.conquestNode && rsnap.conquestNode.name) || RESUME_MODE_LABEL[rsnap.mode] || 'Your fight'} · round ${rsnap.round||1}` : '';
  root.innerHTML = `${homeSceneHTML()}
    <div class="home-menu is-hv2${nav3Layout() === 'A' ? ' is-n5' : ''}">
      <div class="home-menu-mark">🌰</div>
      <h1 class="home-menu-title">Bramblewood Arena</h1>
      ${levelBadgeHTML()}
      ${''  }
      ${nav3Layout() === 'A' ? nav5MenuHTML({rejoin, locked: !(loadTutorialDone() || adminModeEnabled || devModeEnabled)}) 
        : loadTutorialDone() || adminModeEnabled || devModeEnabled ? homeV2HTML({rejoin, arenaHome, raidHome, dgHome, drLabel})   : homeLockHTML()}
      <p class="home-discover-hint tip-ticker" id="homeTipTicker" aria-live="polite"></p>
    </div>`;
  nav5Wire(root); adminReelBtn(root);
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
  wireHomeMenuFlourish(root);
  wireHomeScene(root);
  try{ mountSceneShader(root.querySelector('.hs-back'), {scale: 0.5, intensity: 0.8}); }catch(e){}
  startTipTicker(document.getElementById('homeTipTicker'));
  setTimeout(()=>{ if((loadConquestProgress().completed || []).some(x=> !/^(m1|mtut):/.test(x))) pzCall('pzHome'); }, 1500);
}
function saveShopPacksOverride(){ return ensureGroup("admin").then(()=> saveShopPacksOverride.apply(this, arguments)); }
function resetShopPacksOverride(){ return ensureGroup("admin").then(()=> resetShopPacksOverride.apply(this, arguments)); }
function nav4PlayGo(sub){ return ()=>{ playSubTab = sub; exitConquestImmersive(); if(currentTab === 'play') renderPlay(); else switchTab('play'); }; }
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
function fightRailSync(){
  const m = (typeof matchState !== 'undefined') ? matchState : null;
  if(!(m && m.players && document.querySelector('#battlefieldEl') && document.body.classList.contains('bw-in-match') && !m.over && currentTab === 'play')) return;
  handCentre();
  const bf = document.getElementById('battlefieldEl');
  if(bf && !bf._bwRO && window.ResizeObserver){ bf._bwRO = new ResizeObserver(()=>{ try{ fightRailSync(); }catch(e){} }); bf._bwRO.observe(bf); }
  { const mk = ()=>{ const bf2 = document.getElementById('battlefieldEl'); if(!bf2 || innerWidth < 900) return; const v = Math.max(10, Math.round(innerWidth - bf2.getBoundingClientRect().right - 82)) + 'px', st = document.documentElement.style; if(st.getPropertyValue('--rail-r') !== v) st.setProperty('--rail-r', v); }; mk(); requestAnimationFrame(mk); }
}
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
function ui17BuyAgainHTML(){ return ensureGroup("pack").then(()=> ui17BuyAgainHTML.apply(this, arguments)); }
function openPackAnimation(){ return ensureGroup("pack").then(()=> openPackAnimation.apply(this, arguments)); }
function res3SaveLevelTrack(v){ try{ localStorage.setItem(RES3_LEVEL_TRACK_KEY, JSON.stringify(v)); }catch(e){} }
function res4MonthKey(d){ d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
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
function socialTeardown(){
  Social.seenAt = 0;
  ['presence','friendSub','inviteSub'].forEach(k=>{ try{ if(Social[k] && sbClient) sbClient.removeChannel(Social[k]); }catch(e){} Social[k] = null; });
  if(Social.heartbeat){ Social.heartbeat.stop(); Social.heartbeat = null; }
  try{ if(GD.inviteSub && sbClient) sbClient.removeChannel(GD.inviteSub); }catch(e){} try{ GD.inviteSub = null; GD.invites = []; }catch(e){}
  Social.rows = []; Social.online = new Set(); Social.incomingInvites = []; Social.myCode = null; Social.outgoingInvite = null; Social.listError = false;
  hideInviteBanner();
}
function hideInviteBanner(){ const el = document.getElementById('inviteBanner'); if(el) el.hidden = true; }
function tutorialGateBlocks(tab){
  if(loadTutorialDone() || TUTORIAL_FREE_TABS.has(tab)) return false;
  if(tab==='play' && matchState && matchState.mode==='tutorial') return false;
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
  const pool = Object.keys(defs).filter(withArt);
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
function shadersEnabled(){
  if(!ShaderM || !ShaderM.isSupported()) return false;
  if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if(fxExplicit() && FX_ORDER.indexOf(fxLevelSetting()) < 2) return false;
  let v = null; try{ v = localStorage.getItem(SHADER_KEY); }catch(e){}
  if(v) return v === 'on';
  const lowPower = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.connection && navigator.connection.saveData);
  return !lowPower;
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
function rankParse(raw){
  let o = null; try{ o = JSON.parse(raw || 'null'); }catch(e){} const isO = x=> !!x && typeof x === 'object' && !Array.isArray(x), out = {last: {}, open: {}, wait: {}, srv: isO(o) && o.srv ? 1 : 0};
  if(!isO(o)) return out;
  RANK_KINDS.forEach(k=>{ const st = o[k];
    if(isO(st) && st.kind === k && /^\d{4}-\d{2}$/.test(st.season || '') && (rankNum(st.pts) != null ? st.pts >= 0 : isO(st.placement) && Array.isArray(st.placement.games) && st.placement.games.length < 5 && st.placement.games.every(isO) && isO(st.placement.prior))) out[k] = st;
    if(isO(o.last) && isO(o.last[k])) out.last[k] = o.last[k]; ['open', 'wait'].forEach(f=>{ if(isO(o[f]) && isO(o[f][k])) out[f][k] = o[f][k]; }); });
  return out;
}
function expChangesIn(){ const t = new Date(), ms = new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1) - t; return TX('ui.ex4-changes', {h: Math.floor(ms / 36e5), m: Math.floor(ms % 36e5 / 6e4)}); }