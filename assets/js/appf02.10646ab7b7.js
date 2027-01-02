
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
function isCrabDef(d){ return !!d && ((d.species||[]).some(s=> /^(Crustacean|Crab)$/i.test(s)) || /crab/i.test(d.name||'')); }
function eng19BloomFillText(bc){ bc = bc || {}; const w = (Array.isArray(bc.when) ? bc.when : [bc.when]).filter(Boolean).map(x=> String(x).toLowerCase().replace(/\s+/g, ''));
  if(!w.length) return ''; const parts = w.map(k=> ENG19_BLOOM_KEYS.includes(k) ? TX('ui.eng19-bc-' + k) : (BLOOM_COPY_COND_NAMES[k] || k));
  const L = Math.max(0, Math.round(Number(bc.lumber) || 0)); if(L) parts.push(TX('ui.eng19-bloom-lumber', {n: L}));
  return TX(bc.mode === 'or' && !L ? 'ui.eng19-bloom-any' : 'ui.eng19-bloom-all', {list: parts.join('; ')}); }
function en5StateOfApp(k, e){ const g = e && e[k + 'Grant']; return g && typeof g === 'object' && Object.keys(g).length ? g : EN5_STATE_DEFAULT_APP[k]; }
function n1Line(k, v, e){ const n = k === 'nursing' ? numOr(v, 2) : numOr(v, 1);
  return k === 'injured' ? TX(e && e.injuredDeadly ? 'ui.sk-injured-deadly' : 'ui.sk-injured', {n})
    : TX(e && e.nursingWho === 'all' ? 'ui.sk-nursing-all' : 'ui.sk-nursing', {n}) + (e && e.nursingBerries ? ' ' + TX('ui.sk-nursing-berries', {b: numOr(e.nursingBerries, 3), m: N1_UI.boost}) : ''); }
function bloom2HugePill(m, me){ if(!me || !(me.hugeLock || me.hugeOwed > 0)) return ''; const now = !!me.hugeLock && !(me.hugeOwed > 0);
  return `<span class="hud-pill bloom2-huge-pill" title="${escapeAttr(TX('ui.bloom2-huge-pill-tip'))}">🦣 ${escapeHtml(TX(now ? 'ui.bloom2-huge-pill' : 'ui.bloom2-huge-next-pill'))}</span>`; }
function eng30GroundOf(m){ const none = {exalted:{1:0, 2:0}, cursed:{1:0, 2:0}, cancelled:false}; try{ return m && !m.over && m.engine && m.engine.eng30Ground && m.players ? m.engine.eng30Ground(m.players) : none; }catch(e){ return none; } }
function sk1MigrateSiege(c){
  const e = c && c.effects; if(!e || e.demolisher == null) return c;
  const ne = Object.assign({}, e), d = numOr(e.demolisher, 2), s = e.siege ? numOr(e.siege, 2) : 0; delete ne.demolisher; if(d > 0 || s > 0) ne.siege = Math.max(d, s);
  return Object.assign({}, c, {effects: ne});
}
function roadRarityStep(r){ r = r || 'common'; const i = ROAD_RARITY_STEPS.indexOf(ROAD_RARITY_ALIAS[r] || r); return i < 0 ? 0 : i; }
function rarityIntroMap(r){ const k = ROAD_RARITY_STEPS[roadRarityStep(r)]; return ROAD_MAIN_FROM[k] != null ? ROAD_MAIN_FROM[k] : RARITY_INTRO[k] != null ? RARITY_INTRO[k] : 0; }
function cardBackingKind(d){
  if(typeof d === 'string'){ try{ d = getCardDefs()[d] || null; }catch(e){ d = null; } }
  if(!d) return 'unit';
  if(d.isCastle || (d.archetypes||[]).includes('Castle')) return 'castle';
  if(d.field) return 'field';
  try{ if(isStructure(d)) return 'structure'; }catch(e){}
  return 'unit';
}
function spellText(d){ const sp = (d && d.spell) || {}, n = sp.amount || 0;
  if(sp.do==='hazard' && d.hazard) return eqHazardText(d);
  if(sp.do==='hasten') return `Each of your units on the field loses ${n} Wait.`;
  { const s3 = sk3SpellText(sp); if(s3) return s3; }
  if(sp.do==='tailwind') return TX('ui.spell-tailwind', {n});
  if(sp.do==='mend') return `Heals each of your units by ${n}.`;
  if(sp.do==='sap') return `Each enemy unit loses ${n} Attack.`;
  return 'Changes the field.'; }
function sknew1Who(k, e, v){ const buff = SKNEW1_TOK[k].buff, list = buff ? SKNEW1_WHO_BUFF : SKNEW1_WHO_FOE, w = e && e[k] ? e[k + 'Who'] : (Array.isArray(v) ? v[0] : null);
  return list.includes(w) ? w : list[0]; }
function numOr(v, d){ return v === true || v == null ? d : (Number(v) || d); }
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
function cheat2Rebase(w){ cheat2Mem.last = cheat2WalletOf(w); cheat2Mem.granted = {}; }
function _cardDefsSignature(){
  let lv = 0; for(const k in myCardLevels) lv += (myCardLevels[k]||0) * (k.length + 7);
  let pr = 0; for(const k in myCardPrestige) pr += (myCardPrestige[k]||0) * (k.length + 3);
  return [Object.keys(liveCards).length, Object.keys(liveDeletes).length, myUnlockedCardIds ? myUnlockedCardIds.size : 0, lv, pr,
    (typeof testKitDefsOverlay!=='undefined' && testKitDefsOverlay) ? Object.keys(testKitDefsOverlay).length : -1,
    (typeof myHero!=='undefined' && myHero) ? JSON.stringify(myHero) : 'nohero'].join('|');
}
function baseCardDefs(){
  const ids = Object.keys(liveCards), sig = _cardDefsSignature();
  if(_baseDefs && _baseDefs.sig === sig && ids.length === _baseDefs.live.size && ids.every(id=> _baseDefs.live.get(id) === liveCards[id])) return _baseDefs.out;
  const out = buildCardDefs(); _baseDefs = {sig, out, live: new Map(Object.keys(liveCards).map(id=> [id, liveCards[id]]))};
  return out;
}
function invalidateCardDefs(fightOnly){ _cardDefsCache = null; if(!fightOnly) _baseDefs = null; }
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
function ui23CardTagsHTML(seenNew, got, cls){ return (seenNew ? `<span class="${cls}" aria-hidden="true">${escapeHtml(TX('results.new'))}</span>` : '') + (got ? `<span class="${cls} ui23-get${seenNew ? ' ui23-late' : ''}" aria-hidden="true">${escapeHtml(TX('ui.ui23-get'))}</span>` : ''); }
function mysteryEggPick(rng){ rng = rng || Math.random; const defs = getCardDefs(), ids = EASTER_EGG_IDS.filter(id=> defs[id]); return ids.length ? ids[Math.floor(rng() * ids.length)] : null; }
function rw3MapOf(id){ return rw3Keys().find(k=> rw3List(k).includes(id)) || ''; }
function codexSeparateStored(){ try{ const v = localStorage.getItem('bramblewood_codex_separate'); return v == null ? null : v === '1'; }catch(e){ return null; } }
function setDbPill(live, text){
  const pill = document.getElementById('dbPill');
  if(!live){ pill.style.display = 'none'; return; }
  pill.style.display = '';
  pill.classList.toggle('live', live);
  document.getElementById('dbPillText').textContent = text;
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
function bwTakes(){ if(bwTakesP || !BW_GROUP_URLS.sound3) return bwTakesP; const quiet = ()=> new Promise(ok=> typeof requestIdleCallback === 'function' ? requestIdleCallback(ok, {timeout: 6000}) : setTimeout(ok, 1500));
  return bwTakesP = bwFx().then(quiet).then(bwSoundFile).then(()=> Sound3.start()).catch(()=>{ setTimeout(()=>{ bwTakesP = null; }, 60000); }); }
function resetTextFilterState(){
  const z = f=>{ try{ f(); }catch(e){} };
  z(()=>{ codexFilter.q = ''; }); z(()=>{ skillCodexQuery = ''; }); z(()=>{ forgeSearch = ''; }); z(()=>{ Market.q = ''; });
  z(()=>{ sandboxSearch = ''; }); z(()=>{ adminCardSearch = ''; }); z(()=>{ simFilter.A = ''; simFilter.B = ''; });
  z(()=>{ if(testKit){ testKit.search = ''; testKit.skillSearch = ''; } }); z(()=>{ if(fxLib) fxLib.search = ''; });
  z(()=>{ Social.searchTerm = ''; Social.searchResults = null; });
}
function resetPageFilters(){
  const z = f=>{ try{ f(); }catch(e){} };
  z(()=>{ const all = uiStickyAll(); let ch = false; Object.keys(all).forEach(p=>{ const o = all[p]; if(o && typeof o === 'object') NE_FILTER_KEYS.forEach(k=>{ if(k in o){ delete o[k]; ch = true; } }); }); if(ch) localStorage.setItem(UI_FILTERS_KEY, JSON.stringify(all)); });
  z(()=>{ Object.assign(codexFilter, {archetype:'', animal:'', phylum:'', rarity:'', series:'', sub:'', mechLine:'', kind:'', skills:[]}); });
  z(()=>{ Object.assign(deckCfState, {archetype:'', animal:'', phylum:'', rarity:'', mechLine:'', skills:[]}); });
  z(()=>{ forgeFilter = 'all'; }); z(()=>{ forgeDeckScope = 'all'; });
  z(()=>{ Object.assign(brambleFilter, {origin:'', fx:'', own:''}); }); z(()=>{ Market.rarity = ''; });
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
function hpStatHTML(n, hp, max, own){ const c = hp < max ? 'amend-down' : amendCls(max, own); return cfNum(n, c); }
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
function nodeRewardCardIds(mapId, nodeKey){
  const defs = getCardDefs();
  return Object.keys(defs).filter(id=>{ const s = cardSourceOf(defs[id]); return s.kind==='map' && s.id===mapId && s.node===nodeKey && !isUnattainable(defs[id]) && !isEquipmentDef(defs[id]) && !isEasterEgg(defs[id]); });
}
function eng39BrambleBoxHTML(){ return ensureGroup("admin").then(()=> eng39BrambleBoxHTML.apply(this, arguments)); }
async function loadMatchHistory(){
  if(!sbClient || !isSignedIn()){ matchHistoryList = []; return; }
  try{
    const { data, error } = await sbClient.from('match_history').select('result, log').eq('profile_id', cloudUserId).gte('played_at', MATCH_HISTORY_SINCE).order('played_at', {ascending:false}).limit(30);
    if(error) throw error;
    matchHistoryList = data || []; matchHistoryError = false;
  }catch(e){ matchHistoryList = []; matchHistoryError = true; }
  if(currentTab==='profile') renderProfile();
}
function mapleLeafIconHTML(){
  return `<svg class="coin-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c.6 2 1.8 3.4 3.4 4.2-.4 1-.3 1.9.3 2.6 1-0.1 1.9-.5 2.6-1.2-.2 1.7-1.1 3-2.6 3.7.8.5 1.8.7 2.8.6-1 1.3-2.5 2-4.1 1.9.3 1 .2 2-.3 2.9L12 22l-2.1-5.3c-.5-.9-.6-1.9-.3-2.9-1.6.1-3.1-.6-4.1-1.9 1 .1 2-.1 2.8-.6-1.5-.7-2.4-2-2.6-3.7.7.7 1.6 1.1 2.6 1.2.6-.7.7-1.6.3-2.6C10.2 5.4 11.4 4 12 2Z" fill="#c4501f" stroke="#7a2e10" stroke-width="0.6" stroke-linejoin="round"/></svg>`;
}
function achievementStatus(def, ctx){
  const current = Math.min(def.target, def.progress(ctx));
  const complete = current >= def.target;
  const claimed = myClaimedAchievements.has(def.id);
  return {current, complete, claimed, claimable: complete && !claimed};
}
function cloudSyncSettled(){ return !!cloudUserId && cloudSyncSettledUid === cloudUserId; }
function cloudNotAdmin(uid){ try{ return localStorage.getItem(CLOUD_NOT_ADMIN_KEY) === uid + ':' + cloudWeek(); }catch(e){ return false; } }
function hasChosenName(){ try{ if(localStorage.getItem(NAME_CHOSEN_KEY) === '1') return true; }catch(e){} return !!(myProfile && myProfile.name && myProfile.name !== 'Woodland Warrior'); }
function walletRec(uid){ const v = walletAny(); return v && uid && v.uid === uid && v.at && v.b && Array.isArray(v.s) ? v : null; }
function walletSame(w, b){ return Object.keys(w).every(k=> /_at$|_id$/.test(k) || (k in b && walletNum(w[k]) === walletNum(b[k]))); }
function net1CardRowKey(r){ return (Number(r.level) || 0) + '|' + (r && 'copies' in r ? net1Stable(r.copies) : '-'); }
function deckSyncKey(base){ return base + ':' + (cloudUserId || 'guest'); }
function deckSyncTouch(decks, now){
  now = now || Date.now(); let n = 0; const next = {};
  (decks || []).forEach(d=>{ if(!d || !d.id) return; const h = deckContentHash(d);
    if(deckSyncHashes[d.id] !== h){ d.updatedAt = Math.max(now, (Number(d.updatedAt) || 0) + 1); n++; }
    next[d.id] = h; });
  deckSyncHashes = next; return n;
}
function deckSyncPending(decks, seen){ return (decks || []).filter(d=> d && DECK_UUID_RE.test(String(d.id || '')) && Number(seen[d.id]) !== Number(d.updatedAt)); }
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
function fix3RememberAuthReturn(){ try{ const sp = fix3AuthSpot(); if(sp) sessionStorage.setItem(FIX3_AUTH_RETURN_KEY, JSON.stringify(sp)); }catch(e){} }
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
function econScaleTable(src, t){ const one = r=>{ if(r && typeof r === 'object') Object.keys(r).forEach(k=>{ if(typeof r[k] === 'number' && ECON_HALVED_KINDS.indexOf(k) >= 0) r[k] = econScale(src, k, r[k]); }); };
  if(Array.isArray(t)) t.forEach(one); else if(t && typeof t === 'object') Object.keys(t).forEach(k=> one(t[k])); return t; }
function econPay(src, kind, n){
  n = Number(n) || 0; if(n <= 0) return 0; const m = econMult(src, kind); if(m === 1) return Math.round(n);
  let c = {}; try{ c = JSON.parse(localStorage.getItem(ECON_CARRY_KEY) || '{}') || {}; }catch(e){}
  const v = n * m + (Number(c[kind]) || 0), out = Math.floor(v + 1e-9); c[kind] = Math.max(0, Math.min(0.999, v - out));
  try{ localStorage.setItem(ECON_CARRY_KEY, JSON.stringify(c)); }catch(e){}
  return out;
}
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
function loadCardPrestige(){
  try{ const raw = localStorage.getItem('bramblewood_arena_prestige'); if(raw) return JSON.parse(raw)||{}; }catch(e){}
  return {};
}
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
function loadMyLeader(){
  try{ const raw = localStorage.getItem('bramblewood_arena_leader'); if(raw) return raw; }catch(e){}
  return 'wandering-traveller';
}
function loadMyDeck(){
  try{
    const raw = localStorage.getItem('bramblewood_arena_deck');
    if(raw) return JSON.parse(raw);
  }catch(e){}
  return {'otter-centurion':3,'bee-knight':5,'bee-drone':3,'dolphin-knight':3,'caustic-scorpion':3,'ent':1,'yeti':1,'scraper-of-skies':1}  ;
}
function deckTotal(counts){ return Object.values(counts||{}).reduce((a,b)=> a + (typeof b === 'number' ? b : 0), 0); }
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
function heroXpMigrate(h){
  if(h && h.xpv !== 2){ const old = heroLevelFromXp(Number(h.xp) || 0); h.lvBase = old.level; h.xpB = old.into; h.xpM = 0; h.xpv = 2; }
  return h;
}
function bwWhenLate(f, parts){ if(typeof bwLateIn !== 'function' || bwLateIn(parts)){ try{ f(); }catch(e){} } else setTimeout(()=> bwWhenLate(f, parts), 700); }
function progressSnapshot(){ const d = {}; PROGRESS_KEYS.forEach(k=>{ try{ const v = localStorage.getItem(k); if(v!=null) d[k] = v; }catch(e){} }); return d; }
function progressPushAllowed(localScore, cloudScore, shrinkOk){ return !!shrinkOk || !(Number(cloudScore) > Number(localScore)); }
function stackBusy(){ const h = document.getElementById('toastHost'); return !!(h && h.firstElementChild) || !!document.querySelector('.coach-tip, #deckSwapOverlay'  ) || [...document.querySelectorAll('.modal-overlay:not([hidden]):not(#dialogueEditorOverlay), .way-scene, .pz-screen'  )].some(o=> o.getClientRects().length); }
function storyBossPending(mapId, node){ return !!node && !!storyFightScriptId(mapId, node)   && loadTutorialDone() && !loadDialogueFlags()['boss:' + mapId + ':' + node.key] && storyScenesMode() !== 'off'; }
function s1lAt(row, map){ const n = map.sub ? null : mapNumberOf(map.id), w = row[3]; return w === 'far' ? S1L_FAR.includes(n) : (Array.isArray(w) ? w : [w]).some(x=> typeof x === 'number' ? x === n : x === map.id); }
function s1lBusy(){ try{ return !!(storyWindowUp() || document.querySelector('#toastHost .toast')   || toastQ.some(q=> !q.tab || q.tab === currentTab)   || mapTitleHold() || window.__pl2MapReturnBusy || (matchState && !matchState.over) || (window.StoryUI && StoryUI.staging && StoryUI.staging()) || dialoguesPending.size); }catch(e){ return false; } }
function storyFightScriptId(mapId, node){ if(mapId === 'mf' && node && node.key === '1-5') return s1lBaronScript(); return node && /boss/.test(node.kind || '') && storyBanterHere(mapId, node) ? bossBanterId() : null; }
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
function ui6SpotOffMap(sp){ if(!sp || !sp.mapHidden) return false; try{ return !decorEditing(); }catch(e){ return true; } }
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
function wayArtUrl(key){ const p = /^coop/.test(key) ? 'wayside/gauntlet' : WAY_ART[key] || 'wayside/' + key; return p.startsWith('wayside/') && !ART_V[p] ? '' : artUrl(p); }
function eruptionGeyserVfx(el, water){
  if(!el || reducedMotion() || !fxAtLeast('low')) return;
  const r = el.getBoundingClientRect(), g = document.createElement('div');
  g.className = 'lava-geyser' + (water ? ' is-water' : ''); g.setAttribute('aria-hidden', 'true');
  g.style.left = (r.left + r.width / 2) + 'px'; g.style.top = (r.bottom - 6) + 'px'; g.style.setProperty('--h', Math.round(r.height * 1.25) + 'px');
  g.innerHTML = '<i class="lg-col"></i>' + Array.from({length: 12}, (_, k)=> `<b style="--x:${Math.round((Math.random() - .5) * r.width * 1.2)}px; --y:${-Math.round(r.height * (.6 + Math.random() * .8))}px; --d:${(k * (water ? 0.02 : 0.04)).toFixed(2)}s"></b>`).join('');
  document.body.appendChild(g); setTimeout(()=> g.remove(), water ? 750 : 1300);
  if(water) return;
  const bf = document.getElementById('battlefieldEl'); if(bf){ bf.classList.remove('erupt-flash'); void bf.offsetWidth; bf.classList.add('erupt-flash'); setTimeout(()=> bf.classList.remove('erupt-flash'), 800); }
}
function volcanoOddsOf(r, round){ if(!volcanoRulesOn(r)) return null; const t = (VOLCANO_LEVELS[r.volcano] || {odds:[0,0,0]}).odds, up = r.volcano === 'even' ? 2 * Math.max(0, (Number(round)||2) - 2) : 0;
  const pick = (ov, base, f)=> Math.max(0, Math.min(100, (ov != null && ov !== '') ? (Number(ov)||0) : (base ? (base + up) * (f || 1) : 0)));
  return {lavaTide: pick(r.lavaTideChance, t[0], LAVA_TIDE_FACTOR), petrify: pick(r.petrifyChance, t[1]), eruption: pick(r.eruptionChance, t[2])}; }
function ui23DarkLevel(m){ try{ if(!m || m.over) return ''; const r = matchFieldRules(m), d = r && r.dark; return d ? (d === 'absolute' || d === 'pitch' ? d : 'dark') : ''; }catch(e){ return ''; } }
function simulateReferenceFight(){ return ensureGroup("admin").then(()=> simulateReferenceFight.apply(this, arguments)); }
function artRejectedIds(){ const defs = getCardDefs(); return Object.keys(defs).filter(id=> artReviewOf(defs[id])).sort((a, b)=> String(defs[a].name).localeCompare(String(defs[b].name))); }
function matchAlreadyResolved(uid){ return !!uid && resolvedMatchIds().includes(uid); }
function mpMapById(id){ return CONQUEST_MAPS.find(m=> m.id === id) || null; }
function mpIsSub(mapId){ const m = mpMapById(mapId); return !!(m && m.sub); }
function mpMutate(){ return ensureGroup("admin").then(()=> mpMutate.apply(this, arguments)); }
function mapPoolAdd(){ return ensureGroup("admin").then(()=> mapPoolAdd.apply(this, arguments)); }
function pl1XpOnMapSoon(tries){
  tries = tries || 0; if(!pl1XpPending || tries > 120) return;
  if(!tries){ if(pl1XpOnMapSoon._t) return; } clearTimeout(pl1XpOnMapSoon._t);
  pl1XpOnMapSoon._t = setTimeout(()=>{ pl1XpOnMapSoon._t = 0; try{
    const onMap = res3XpScreenReady();
    const busy = document.querySelector('.map-veil, .fxg-title-stage, .winloss-overlay, #deckSwapOverlay') || mapTitleHold() || window.__pl2MapReturnBusy || (()=>{ const ov = document.getElementById('packOpenOverlay'); return !!(ov && !ov.hidden); })();
    if(onMap && !busy) pl1XpOnMapShow(); else pl1XpOnMapSoon(tries + 1); }catch(e){ pl1XpPending = null; pl2SaveXpPending(); } }, tries ? 300 : 500);
}
function pl2LoadMoments(){ try{ const v = JSON.parse(localStorage.getItem(PL2_MOMENTS_KEY) || '[]'); return Array.isArray(v) ? v : []; }catch(e){ return []; } }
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
function dopa2On(fn){ return dopaFxLevel() !== 'none' && !!(window.FX && FX.V && typeof FX.V[fn] === 'function'); }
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
function questsDoneNow(){ try{ const q = loadQuestState(), out = new Set();
  q.dailyList.forEach(x=>{ if(!q.claimedDaily.includes(x.id) && dailyNoticeProgress(q, x) >= x.goal) out.add('d:' + x.id); });
  visibleQuestTiers('weekly', q).forEach(t=> t.quests.forEach(x=>{ if(!q.claimedWeekly.includes(x.id) && (q.weekly[x.counter]||0) >= x.goal) out.add('w:' + x.id); }));
  return out; }catch(e){ return new Set(); } }
function errandProgressSnapshot(counter){ const out = {}; try{ if(!errandsOpen()) return out; loadErrands().active.forEach(x=>{ if(x.counter === counter) out[x.id] = errandProgress(x); }); }catch(e){} return out; }
function visibleQuestTiers(kind, q){
  const claimed = kind==='daily' ? q.claimedDaily : q.claimedWeekly;
  const out = [];
  for(const tier of QUEST_TIERS[kind]){
    out.push(tier);
    if(!tier.quests.every(x=> claimed.includes(x.id))) break;
  }
  return out;
}
function claimableQuestCount(){
  const q = loadQuestState(); let n = 0;
  q.dailyList.forEach(x=>{ if(!q.claimedDaily.includes(x.id) && dailyNoticeProgress(q, x) >= x.goal) n++; });
  visibleQuestTiers('weekly', q).forEach(t=> t.quests.forEach(x=>{ if(!q.claimedWeekly.includes(x.id) && (q.weekly[x.counter]||0) >= x.goal) n++; }));
  return n + claimableErrandCount();
}
function errandsOpen(){ return featureUnlocked('questboard') || (typeof adminModeEnabled !== 'undefined' && adminModeEnabled); }
function loadAbGhosts(){ try{ return JSON.parse(localStorage.getItem(AB_GHOSTS_KEY)||'[]') || []; }catch(e){ return []; } }
function loadPvpTickets(){
  let t = null; try{ t = JSON.parse(localStorage.getItem(PVP_TICKETS_KEY)||'null'); }catch(e){}
  const now = Date.now();
  if(!t || typeof t.count !== 'number'){ t = {count: (t && t.day===localDayKey()) ? Math.max(0, PVP_TICKETS_PER_DAY - (t.used|0)) : PVP_TICKETS_PER_DAY, at: now}; }
  if(t.count >= PVP_TICKETS_PER_DAY) t.at = now;
  else { const k = Math.floor((now - (t.at||now)) / PVP_TICKET_REGEN_MS); if(k > 0){ t.count = Math.min(PVP_TICKETS_PER_DAY, t.count + k); t.at = t.count >= PVP_TICKETS_PER_DAY ? now : (t.at + k * PVP_TICKET_REGEN_MS); } }
  return t;
}
function loadResumeSnapshot(){
  try{ const snap = JSON.parse(localStorage.getItem(RESUME_KEY)||'null'); if(!snap || !snap.players || !RESUMABLE_MODES.has(snap.mode)) return null;
    if(matchAlreadyResolved(snap.matchUid)){ clearResumeSnapshot(); return null; }
    if(snap.mode !== 'rogue'   && Date.now() - (snap.savedAt||0) > 3*24*3600*1000){ clearResumeSnapshot(); return null; } return snap; }catch(e){ return null; }
}
function c13ApplyTexts(m){
  if(typeof TX !== 'function' || !m || m.id !== 'mdg') return;
  m.name = TX('map.c13-name'); m.blurb = TX('map.c13-blurb'); if(m.entry) m.entry.label = TX('map.c13-entry');
  const T = {'SK-1': ['map.c13-1-name', 'map.c13-1-flavor'], 'SK-2': ['map.c13-2-name', 'map.c13-2-flavor']};
  (m.nodes || []).forEach(n=>{ const t = T[n.key]; if(t){ n.name = TX(t[0]); n.flavor = TX(t[1]); } });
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
function skirmDecksOf(ent){ const b = (ent && ent.bpro) || []; return b.length ? b : ((ent && ent.pro) || []); }
function skirmMapShowcase(mapId){
  try{ const defs = getCardDefs(), ids = (mpEntry(mpTopOf(mapId)).cards || []).filter(id=> defs[id] && !defs[id].token);
    ids.sort((a,b)=> (RARITY_TIER_BANDS.indexOf(defs[b].rarity||'common') - RARITY_TIER_BANDS.indexOf(defs[a].rarity||'common')) || (((defs[b].attack||0) + (defs[b].health||0)*0.5) - ((defs[a].attack||0) + (defs[a].health||0)*0.5)) || String(a).localeCompare(String(b)));
    return ids[0] || null; }catch(e){ return null; }
}
function proFightsOf(){ return ensureGroup("admin").then(()=> proFightsOf.apply(this, arguments)); }
function xrefKeyOf(entId){ return null; }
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
function nodeNeedsAllLinks(node){ return !!(node && node.requiresAll && !node.requiresAny); }
function openMapEditsList(){ return ensureGroup("admin").then(()=> openMapEditsList.apply(this, arguments)); }
function ambushOnRoad(map, pos){ const sp = ambushRoadSpot(map, pos); if(sp) pos[sp.index] = {x: sp.x, y: sp.y}; return pos; }
function mapTrailOn(map){ return !conquestLayoutEdit && !conquestLinkEdit && !(map.id === 'm1' && !loadTutorial2Done()) && !map.endless && !map.tower && !map.sub && map.id !== 'mtut' && !isDailyDungeonMap(map) && !!map.sequential; }
function trailCurve(A, B, key){
  const [W, H] = trailBox, dx = (B.x - A.x) * W / 100, dy = (B.y - A.y) * H / 100, k = (hashStr('bend:' + key) % 2 ? .13 : -.13);
  return `M ${A.x} ${A.y} Q ${((A.x + B.x) / 2 - dy * k / W * 100).toFixed(2)} ${((A.y + B.y) / 2 + dx * k / H * 100).toFixed(2)} ${B.x} ${B.y}`;
}
function tutSideCentred(map, pos){
  try{
    if(!map || map.id !== 'mtut' || (typeof conquestLayoutEdit !== 'undefined' && conquestLayoutEdit)) return pos;
    if(!map.nodes.some(n=> tutSideNodeHidden(map, n))) return pos;
    return tutPairCentred(map, pos);
  }catch(e){ return pos; }
}
function isDailyDungeonMap(map){ return !!(map && map.endless && !map.tower); }
function unlockedDailyDungeons(progress){
  try{ progress = progress || loadConquestProgress();
    return DAILY_DUNGEONS.map(dd=> dd.mapId && CONQUEST_MAPS.find(m=> m.id === dd.mapId)).filter(m=> m && isDailyDungeonMap(m) && !m.preview && isMapUnlocked(m, progress));
  }catch(e){ return []; }
}
function fix9DungeonMembers(){ let n = 0; try{ if(dailyDungeonsOpen()) n += (DAILY_DUNGEONS || []).length; }catch(e){} try{ if(groupDungeonCardHTML()) n += 1; }catch(e){} return n; }
function dungeonTabLabel(progress){ const u = unlockedDailyDungeons(progress); return (u.length === 1 && fix9DungeonMembers() <= 1) ? u[0].name : TX('ui.ui6-dailies'); }
function gdThemedName(id){ id = id || 'hollow'; const d = CoopM && CoopM.DUNGEONS[id], k = GD_THEMED_NAME[id] || (d && d.nameKey); return k ? TX(k) : TX('ui.ar-group-name'); }
function mapCentred(pos, shown){
  const on = pos.filter((p, i)=> p && shown(i)); if(!on.length) return pos;
  const mid = k=> (Math.min(...on.map(p=> p[k])) + Math.max(...on.map(p=> p[k]))) / 2, dx = 50 - mid('x'), dy = 50 - mid('y');
  return pos.map(p=> p && Object.assign({}, p, {x: Math.min(96, Math.max(4, p.x + dx)), y: Math.min(95, Math.max(5, p.y + dy))}));
}
function syncSubtabsFade(t){ if(!t) return; const f = ()=>{ const max = t.scrollWidth - t.clientWidth; t.classList.toggle('fade-r', max > 2 && t.scrollLeft < max - 2); t.classList.toggle('fade-l', max > 2 && t.scrollLeft > 2); };
  if(!t._fadeWired){ t._fadeWired = true; t.addEventListener('scroll', f, {passive: true}); } requestAnimationFrame(()=> requestAnimationFrame(f)); }
function swapOffersShown(){ try{ return +localStorage.getItem(SWAP_OFFERS_KEY) || 0; }catch(e){ return SWAP_OFFERS_MAX; } }
function swapClearlyBetter(d, o, opts){
  if(!d || !o || d.id === o.id || typeof d.attack !== 'number' || typeof o.attack !== 'number') return false;
  if(!(opts && opts.anyCost) && swapCostBracket(d) > swapCostBracket(o)) return false;
  if((+d.wait || 0) > (+o.wait || 0)) return false;
  const a = swapStrength(d), b = swapStrength(o); if(!(a > b)) return false;
  if(!(opts && opts.legacy) && swapMuchBetterOn()) return a - b >= Math.max(SWAP_MUCH_BETTER_MIN_GAIN, b * SWAP_MUCH_BETTER_MARGIN);
  return strictlyDominates(d, o) || a - b >= Math.max(1, b * SWAP_CLEAR_MARGIN);
}
function swapEligibleDef(d){ return !!(d && !d.token && !d.test && !d.hero && !d.isLeader && !isEggRewardCard(d)   && (!d.cardType || d.cardType === 'unit') && d.id !== 'wandering-traveller' && typeof d.attack === 'number' && (d.health || 0) > 0); }
function queueDeckSwap(item){
  if(!item || !item.id) return; pendingDeckSwap = pendingDeckSwap || [];
  const had = pendingDeckSwap.find(x=> (typeof x === 'string' ? x : x.id) === item.id);
  if(had && typeof had === 'object'){ if(item.forced) Object.assign(had, item); return; }
  if(had) return;
  pendingDeckSwap.push(item);
}
function mapDockNode(map, visibleFlags, fogShown){
  const sel = map.nodes.find(n=> n.key === conquestSelectedNodeKey), ok = n=> n && mapUsesSheet(map, n);
  const idx = n=> map.nodes.indexOf(n);
  return ok(sel) && visibleFlags[idx(sel)] ? sel : mapNextNode(map, visibleFlags, fogShown);
}
function loadRaidPartAttempts(){ try{ return JSON.parse(localStorage.getItem(RAID_PART_ATTEMPTS_KEY)||'[]') || []; }catch(e){ return []; } }
function raidStageText(stage){ return RaidM && RaidM.describeStage ? RaidM.describeStage(stage, raidStageOpts()) : ''; }
function raidClaimKey(def, c, gen, inst){ return def.id + ':' + c + (gen ? ':g' + gen : '') + (inst > 1 ? ':i' + inst : ''); }
function tutorialRewardIds(forGrant){ if(TUTORIAL_FACTION_REWARDS) return tutorialFactionRewards(1, forGrant);
  const cfg = (typeof tutorialCfg!=='undefined' && tutorialCfg) || STARTER_CFG_DEFAULT; const later = new Set(Object.values(tutorialRewards2Cfg()).flat());
  return (Array.isArray(cfg.rewards) ? cfg.rewards : STARTER_CFG_DEFAULT.rewards).filter(id=> getCardDefs()[id] && !later.has(id) && !TUTORIAL_REWARD_RETIRED.has(id)); }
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
function startTutorialMatch(stage, arrangedIds, opts){
  if(expeditionGuardStart(()=> startTutorialMatch(stage, arrangedIds, opts))) return;
  try{ if(coachOpen) hideCoachTip(); }catch(e){}
  const pick = loadFactionChoice() || 'both';
  const st = stage || loadTutorialStage();
  const cfg = tutorialCfg;
  forcedNextSeed = (cfg.seed>>>0) || TUTORIAL_SEED;
  matchDefsOverlay = {}; const tutDecks = tutorialDecksFor(st, pick);
  const deckCounts = tutorialPlainDeck(tutDecks.mine, st), rivalCounts = tutorialPlainDeck(tutDecks.rival, st); invalidateCardDefs(true);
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
function grantTutorialSeriesRewardsPreview(pick){ return tutorialRewardIds(); }
function babyCopyLevel0(id){
  try{ if(!copyModelOn()) return; const d = copyBaseDef(id); if(!isBabyLevelDef(d)) return;
    const a = myCardCopies[id] || [], c = a[a.length - 1]; if(!c) return;
    c.level = 0; c.lv0 = 1; if(cardBaseLevel(d) > 0) c.hatch = 1;
    tutorialHatchlingIfAllZero(id); saveCardCopies(); }catch(e){}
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
  if(!m || m.over || !(m.dungeon || m.puzzle)){ if(chip) chip.remove(); return; }
  if(!chip){ chip = document.createElement('div'); chip.id = 'dungeonChip'; chip.className = 'dungeon-chip'; chip.setAttribute('role', 'status'); document.body.appendChild(chip); }
  chip.textContent = dungeonChipHTML(m);
}
function roadLevelIntroSteps(){ const S = ROAD_LEVEL_CURVE.enemySchedule; return Object.keys(S.intro).map(Number).sort((a, b)=> a - b).map(L=> [L, S.intro[L]]); }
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
function bossEntrance(node, lair){
  if(!node || !fxAtLeast('low')) return;
  const form = bossForm(node), short = form === 'short'; if(!short) try{ SoundKit.bossRumble && SoundKit.bossRumble(); }catch(e){}
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bf = document.getElementById('battlefieldEl');
  const card = document.createElement('div'); card.className = 'boss-title' + (lair ? ' is-lair' : ' cd1-bt'); card.setAttribute('role', 'status');
  if(!lair) card.style.cssText = cd1BossTheme(node);
  const fxName = k=> typeof textFxHTML === 'function' ? textFxHTML(node.name, k) : escapeHtml(node.name);
  card.innerHTML = lair ? `<span class="bt-kicker">${escapeHtml(TX('ui.fl1-title'))}</span><span class="bt-name">${escapeHtml(node.icon||'')} ${fxName('flicker')}</span><span class="bt-sub">${escapeHtml(TX('ui.fl1-sub'))}</span>`
    : `<span class="bt-kicker">${escapeHtml(bossKicker(node))}</span><span class="bt-name">${escapeHtml(node.icon||'')} ${fxName('jiggle')}</span>`;
  if(form){ card.classList.add('is-' + form); if(lair) card.classList.replace('is-lair', 'cd1-bt'); }
  const face = lair || short ? null : bossArtNow(node); if(face){ card.insertAdjacentHTML('afterbegin', '<span class="bt-pic" aria-hidden="true"><i class="bt-o"></i><i class="bt-t"></i></span>'); const im = face;   im.className = 'bt-a'; im.decoding = 'sync'; im.draggable = false; card.firstChild.append(im); card.classList.add('has-pic'); }
  (bf || document.body).appendChild(card); if(form) cd1BossLife(card, BOSS_FORM_MS[form]); else cd1BossLife(card, lair ? 3500 : CD1_BOSS_MS);
  if(short) return;
  if(face) try{ const o = bossDropOpts(node, form); if(reduce) FX.V.bossPic(card.querySelector('.bt-pic')); else FX.V.bossDrop(card, o); if(!reduce && /water|swamp/.test(o.ground)) setTimeout(()=>{ if(card.isConnected) try{ SoundKit.splash(); }catch(e){} }, FX.V.bossLands); }catch(e){}
  try{ fxHook('bossEntrance', node, lair); }catch(e){}
  try{ fxHook('bossArrive', node, lair); }catch(e){}
  if(form || reduce || !hasGsap() || !fxAtLeast('med')) return;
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
function eng35ExpandDef(d){ const L = eng35Lib(); return L && d ? L.expandDef(d) : d; }
function pk1OpenMapCards(){ return ensureGroup("admin").then(()=> pk1OpenMapCards.apply(this, arguments)); }
function rw3Refresh(){
  try{ ui37Notify(); }catch(e){}
  try{ const ov = document.getElementById('pk1MapCardsOverlay'), c = ov && !ov.hidden && ov._ui32Skills; if(c){ const defs = getCardDefs();
    [['ui22McRewards', ui22McRewardsHTML(c.mapId, defs, c.ok)], ['rw3Free', rw3FreeHTML(c.mapId, defs)]].forEach(([id, html])=>{ const old = ov.querySelector('#' + id); if(!old || !html) return; const t = document.createElement('div'); t.innerHTML = html; old.replaceWith(t.firstElementChild); wireRewardZoom(t); }); } }catch(e){}
  try{ if(packsetLive) packsetLive.draw(); }catch(e){}
}
function ui29OpenPackEditor(){ return ensureGroup("admin").then(()=> ui29OpenPackEditor.apply(this, arguments)); }
function flairLairMatch(m){ try{ const cn = m && m.mode === 'conquest' && m.conquestNode; if(!cn) return false; const map = CONQUEST_MAPS.find(x=> x.id === cn.mapId); return flairLairNode(map, map && map.nodes.find(n=> n.key === cn.nodeId)); }catch(e){ return false; } }
function sbAttackMult(){ return ensureGroup("admin").then(()=> sbAttackMult.apply(this, arguments)); }
function renderStatBudget(){ return ensureGroup("admin").then(()=> renderStatBudget.apply(this, arguments)); }
function packsetResetCuts(){ return ensureGroup("admin").then(()=> packsetResetCuts.apply(this, arguments)); }
function packsetSkirmishIds(){ return ensureGroup("admin").then(()=> packsetSkirmishIds.apply(this, arguments)); }
function ui17CountingFetch(input, init){
  if(typeof cloudTestOffline === 'function' && cloudTestOffline()) return Promise.reject(new TypeError('Failed to fetch (automated browser: the live project is not called)'));
  const n = ui17Net(); n.req++;
  const path = (()=>{ try{ return new URL(typeof input === 'string' ? input : input.url).pathname; }catch(e){ return ''; } })();
  let size = 0; if(init && typeof init.body === 'string' && !path.startsWith('/auth/')){ size = new Blob([init.body]).size; if(size + (n.keep || 0) > 60000) size = 0; else { n.keep = (n.keep || 0) + size; init = Object.assign({}, init, {keepalive: true}); } }
  return fetch(input, init).finally(()=>{ n.keep = (n.keep || 0) - size; }).then(r=>{ if(r && r.status >= 400){ n.err++; n.last = {status: r.status, path, at: Date.now()}; } return r; },
    e=>{ n.err++; n.last = {status: 0, path, at: Date.now()}; throw e; });
}
function deckSizeOkOrWarn(){
  if(typeof restoreMainDeck==='function' && currentTab!=='deck') restoreMainDeck();
  if(deckTotal(myDeckCounts)===DECK_SIZE){ const cp = deckCopyProblem(myDeckCounts); if(cp && !deckRefit()  ){ showToast(deckCopyProblemText(cp), 'warn'); try{ SoundKit.deny && SoundKit.deny(); }catch(e){} return false; }
    return deckRankOkOrWarn(myDeckCounts, deckLeaderIds()); }
  showToast(TX('toast.your-main-deck-has-cards-it-3', {v1: deckTotal(myDeckCounts), DECK_SIZE}), 'warn');
  return false;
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
function speedUnlockBanner(m, ffBtn){
  if(!m || adminModeEnabled || !(m.mode === 'conquest' || m.mode === 'dungeon')) return;
  setTimeout(function show(){ if(matchState !== m || m.over) return; if(document.querySelector('.vs-opener, .vs-screen, .sty-stage')) return void setTimeout(show, 300);
    speedUnlockPlate(speedSteps(), document.getElementById('ffBtn') || ffBtn); }, 60);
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
function holdFrameSync(){ const m = matchState, on = bountyHoldingNow() && isSlotMatch(m) && !m.raidFull && !m.coop; if(on === holdFrame) return; holdFrame = on; if(on) holdFrameIn(); else fitBattlefieldZoom(); }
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
function dbgJ(kind, data){ try{
  if(!dbgOn()) return; const m = typeof matchState !== 'undefined' ? matchState : null;
  if(m && m.players && !m.fxLib && !m.testKit) dbgStart(m); if(!dbgCur) return;
  const e = [Date.now() - dbgCur.t0, kind, m ? m.round || 0 : 0, dbgPhase(m)]; if(data !== undefined) e.push(data);
  dbgCur.log.push(e); if(dbgCur.log.length > 4000) dbgCur.log.splice(100, 1000);
  if(!dbgSaveT) dbgSaveT = setTimeout(dbgSave, 1500);
}catch(e){} }
function updateCardStatusDisplay(uid){
  const c = currentCardByUid(uid); if(!c) return;
  const el = boardCardEl(uid); if(!el) return;
  if(el.classList.contains('is-fogged')){ fogScrubCard(el); return; }
  const tile = el.querySelector('.card-tile'); if(!tile) return;
  el.classList.toggle('is-poisoned', c.poison>0); el.classList.toggle('pl1-lethal', pl1PoisonLethal(c));
  el.classList.toggle('is-bled', c.bleed>0);
  el.classList.toggle('is-stunned', !!c.stunned);
  el.classList.toggle('is-chained', !!c.chained); el.classList.toggle('is-ritual', rc1InRitual(c)); rc1SyncChainPips(el, c); rt1Sync(el, c);
  el.classList.toggle('is-permafrost', c.frozen > 0 && c.permafrost > 0);
  ui31FrostSync(el, c.frozen > 0);
  el.classList.toggle('is-asleep', c.asleep>0); fx9ZzzSync(tile, c.asleep>0);
  el.classList.toggle('is-paralyzed', c.paralyzed>0);
  el.classList.toggle('is-blind', c.blind>0); el.classList.toggle('is-tipsy', c.tipsy>0); el.classList.toggle('is-confused', c.confused>0);
  el.classList.toggle('is-shocked', c.shocked>0);
  paintArmorRow(tile, armorRowOf(getCardDefs()[c.defId] || {}, liveArmorOf(c)));
  updateCardHpDisplay(uid);
  el.classList.toggle('is-held', ui7IsHeld(c));
  vis3ShieldRefresh(el, c);
  el.classList.toggle('is-corroded', c.corrode>0);
  el.classList.toggle('is-staggered', c.staggered>0);
  el.classList.toggle('is-bound', c.bound>0); el.classList.toggle('is-invisible', c.invisible>0); el.classList.toggle('is-invincible', c.invincible>0); el.classList.toggle('is-toxic', c.toxin>0);
  el.classList.toggle('is-gpoisoned', c.gpoison>0);
  eng32DiveToggle(el, c.diveAloft != null, c.diveMode, c.uid);
  el.classList.toggle('is-playing-dead', c.playingDead != null && c.playingDead !== false);
  const badges = [];
  if(c.playingDead != null && c.playingDead !== false) badges.push(eng33PlayingDeadChip());
  if(c.poison>0) badges.push(ui7PoisonChip(c));
  if(c.bleed>0) badges.push(ui30BleedChip(c));
  if(c.scar>0) badges.push(`<span class="abadge scar">🗡${c.scar}</span>`);
  if(c.exposed>0) badges.push(`<span class="abadge exposed" title="${escapeAttr(exposedTip(c.exposed))}">🎯${c.exposed}</span>`);
  if(c.creativity>0) badges.push(`<span class="abadge creativity" title="${escapeAttr(creativityTip(c.creativity))}">🎨${c.creativity}</span>`);
  if(c.prayerTokens>0) badges.push(`<span class="abadge prayer" title="${escapeAttr(prayerTokenTip(c.prayerTokens))}">📿${c.prayerTokens}</span>`);
  if(c.inspTokens>0) badges.push(eng21InspPip(c));
  if(c.frozen>0 && c.permafrost>0) badges.push(fb2PermafrostChip(c));
  if(c.asleep>0) badges.push(`<span class="abadge sleep">💤${c.asleep}</span>`);
  if(c.paralyzed>0) badges.push(`<span class="abadge paralyze">⚡${c.paralyzed}</span>`);
  if(c.blind>0) badges.push(`<span class="abadge blind" title="${escapeAttr(TX('ui.blind-pill', {n: c.blind}))}">${iconHTML('blind-now', '🕶️')}${c.blind}</span>`);
  else { const db = ui23DarkBlindPip(c); if(db) badges.push(db); }
  if(c.smoke>0) badges.push(`<span class="abadge smoke" title="Smoke: attacks at it miss 1 in 2">🌫️</span>`);
  if(c.tipsy>0) badges.push(`<span class="abadge tipsy" title="Tipsy">🍺</span>`);
  if(c.confused>0) badges.push(`<span class="abadge confused" title="Confused">❓</span>`);
  if(c.shocked>0) badges.push(`<span class="abadge shock">🌩${c.shocked}</span>`);
  if(c.corrode>0) badges.push(`<span class="abadge corrode">🧪${c.corrode}</span>`); w2StatusBadges(c, badges); en20StatusBadges(c, badges);
  eng16DauntPips(c, badges);
  if(c.staggered>0) badges.push(`<span class="abadge stagger">💢${c.staggered}</span>`);
  if(c.irradiation>0) badges.push(`<span class="abadge irradiation" title="Irradiated: ${c.irradiation} token${c.irradiation===1?'':'s'}">☢️${c.irradiation}</span>`);
  if(c.thornsBonus > 0) badges.push(`<span class="abadge durian-thorns" title="Durian: Thorns +${c.thornsBonus} from the durians it ate">🌵+${c.thornsBonus}</span>`);
  let badgesEl = tile.querySelector('.badges-bottom');
  if(badges.length){
    const wrap = document.createElement('div'); wrap.innerHTML = statusChipsHTML(badges); const fresh = wrap.firstElementChild;
    if(badgesEl){ badgesEl.className = fresh.className; badgesEl.innerHTML = fresh.innerHTML; } else tile.appendChild(fresh);
  } else if(badgesEl){
    badgesEl.remove();
  }
  let stunEl = tile.querySelector('.stun-overlay');
  if(c.stunned){
    if(!stunEl){ stunEl = document.createElement('div'); stunEl.className = 'status-overlay stun-overlay stun-halo'; stunEl.innerHTML = STUN_HALO_INNER; tile.insertBefore(stunEl, tile.firstChild); }
  } else if(stunEl){
    stunEl.remove();
  }
  syncFrostDisplay(tile, c);
  let blindEl = tile.querySelector('.blind-overlay');
  if(c.blind>0){
    if(!blindEl){ blindEl = document.createElement('div'); blindEl.className = 'status-overlay blind-overlay'; blindEl.textContent = '👁'; tile.insertBefore(blindEl, tile.firstChild); }
  } else if(blindEl){
    blindEl.remove();
  }
  let smokeEl = tile.querySelector(':scope > .smoke-overlay:not(.is-lifting)');
  if(c.smoke>0){ if(!smokeEl){ smokeEl = document.createElement('div'); smokeEl.className = 'status-overlay smoke-overlay is-new'; smokeEl.setAttribute('aria-hidden', 'true'); smokeEl.innerHTML = SMOKE_BILLOWS_HTML; tile.insertBefore(smokeEl, tile.firstChild); const se = smokeEl; setTimeout(()=> se.classList.remove('is-new'), 900); } }
  else if(smokeEl){ const se = smokeEl; se.classList.add('is-lifting'); setTimeout(()=> se.remove(), 750); }
  let shockEl = tile.querySelector('.shock-overlay');
  if(c.shocked>0){
    if(!shockEl){ shockEl = document.createElement('div'); shockEl.className = 'status-overlay shock-overlay'; shockEl.textContent = '🌩'; tile.insertBefore(shockEl, tile.firstChild); }
  } else if(shockEl){
    shockEl.remove();
  }
  let staggerEl = tile.querySelector('.stagger-overlay');
  if(c.staggered>0){
    if(!staggerEl){ staggerEl = document.createElement('div'); staggerEl.className = 'status-overlay stagger-overlay'; staggerEl.textContent = '💢'; tile.insertBefore(staggerEl, tile.firstChild); }
  } else if(staggerEl){
    staggerEl.remove();
  }
  fx9GuardSync(el, c);
  fxHook('cardStatusShown', el, c);
}
function updateCardAtkDisplay(uid){
  const el = boardCardEl(uid); const c = currentCardByUid(uid); if(!el || !c) return;
  const a = el.querySelector('.stats .atk'); if(!a) return;
  const d = getCardDefs()[c.defId] || {}; let tot = (c.atk||0) + (c.rallyBonus||0) + (c.worshipBonus||0) + (c.phaseAtk||0) + (c.sk1Atk||0) + (c.inspired||0) + ((d.effects||{}).swarm ? liveSwarmBonus(c.uid != null ? c : Object.assign({}, c, {uid})) : 0) + pl1AuraAtk(c)  ;
  const tideNow = (isTideDefApp(d) && !((d.effects||{}).tideGrant && !(d.effects||{}).supremeTide) && matchState && matchState.engine && matchState.engine.getTide && matchHasTide(matchState)) ? matchState.engine.getTide() : null;
  tot += tideNow === 'flow' ? 1 : tideNow === 'high' ? 2 : 0;
  if((d.effects||{}).rage && c.maxHp > 0 && c.hp / c.maxHp < 0.5) tot *= 2;
  pl2SetStat(a, atkLabelHTML(tot, d.attack, d), {any:true});
  a.classList.toggle('is-atk-zero', (Number(d.attack)||0) <= 0 && tot <= 0);
}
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
function fallDeathVfx(el, ms){
  if(!el || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return false;
  const t = el.querySelector('.card-tile') || el;
  if(el.classList.contains('is-flying')) return flyerFallVfx(el, t, ms);
  const oe0 = el.querySelector(':scope > .owner-edge'), oe = oe0 && oe0.getClientRects().length ? oe0 : null, parts = [t, oe].filter(Boolean);
  if(hasGsap()) fix3GsapPrime(parts);
  el.classList.add('falling'); el.style.setProperty('--fall-ms', ms + 'ms');
  if(hasGsap()){
    const fall = ms*1.25/1000;
    parts.forEach(x=>{ x.style.filter = 'grayscale(0) brightness(1)'; x.style.opacity = '1'; });
    const hinge = (i, target)=>{ if(target === t) return '50% 100%'; const tr = t.getBoundingClientRect(), r = target.getBoundingClientRect(), k = (target.offsetHeight && r.height) ? r.height / target.offsetHeight : 1;
      return `50% ${Math.round((tr.bottom - r.top) / (k || 1))}px`; };
    gsap.timeline()
      .fromTo([t, oe].filter(Boolean), {rotationX:0, y:0, filter:'grayscale(0) brightness(1)'},
        {rotationX:86, y:10, filter:'grayscale(.8) brightness(.75)', transformPerspective:560, transformOrigin:hinge, duration:fall, ease:'power2.in'})
      .fromTo([t, oe].filter(Boolean), {opacity:1}, {opacity:0, duration:fall, ease:'power4.in'}, 0)
      .add(()=>{ biomePuff(el); if(!vrLook('fell', el, {ground: vrGround()})) impactDust(el); try{ SoundKit.knockOut(); }catch(e){} }, fall*.94);
  }
  return true;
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
function bfPillsHTML(m){
  if(!m || !m.engine) return '';
  const rs = '';
  let inner = ''; try{ inner = phasePillHTML(m) + mistPillHTML(m) + fogPillHTML(m)   + windPillHTML(m) + tidePillHTML(m) + rs + suddenDeathPillHTML(m); }catch(e){}
  return `<div class="bf-pills" id="bfPills">${inner}</div>`;
}
function tideSceneTarget(m){
  try{ if(!m || !m.engine || !m.engine.getTide || m.mode === 'tutorial' || m.mode === 'liveRanked' || !matchHasTide(m)) return 'none'; const t = m.engine.getTide(); return TIDE_SCENE_Y[t] ? t : 'none'; }catch(e){ return 'none'; }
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
function p3LookOf(pid, m){ m = m || matchState; return m && pid != null && pid !== localPid(m) ? p3Rival(m) : COS.myLook(); }
function hasteStreakVfx(el){ fx7Run(el, 900, (add, r, dir)=>{ add('rim', '--c:#ffe27a;', [{opacity:0}, {opacity:.8, offset:.2}, {opacity:0}], {still:true, ms:550, peak:.6});
  for(let i = 0; i < 6; i++){ const h = r.height*(.3 + (i % 3)*.1), y0 = dir > 0 ? -h : r.height;
    add('streak', `left:${r.width*(.1 + i*.15)}px; top:0; height:${h}px;`, [{transform:`translateY(${y0 + (dir > 0 ? -h*.2 : h*.2)}px)`, opacity:0}, {opacity:.9, offset:.3}, {transform:`translateY(${dir > 0 ? r.height : -h}px)`, opacity:0}], {ms:420, delay:(i*53) % 160, ease:'ease-in'}); } }); }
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
function vis5HazardMap(m){
  let live = {}; try{ live = (m && m.engine && m.engine.getHazards) ? m.engine.getHazards() : {}; }catch(e){}
  const keep = m && m.vis5Hz; if(!keep) return live;
  const now = Date.now(), out = Object.assign({}, live);
  Object.keys(keep).forEach(k=>{ const e = keep[k]; if(!e || now - e.t > 40000){ delete keep[k]; return; } out[k] = Object.assign({}, e.h, out[k] || {}); });
  return out;
}
function vrLook(k, el, o){ try{ const V = window.FX && FX.V; return el && V && V[k] && !document.hidden && fxAtLeast('low') && !reducedMotion() ? V[k](el, Object.assign({level: fxLevel(), speed: vfx7Speed()}, o)) : 0; }catch(e){ return 0; } }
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
function scaleFlagKey(n){ return 'scale:' + n.map + ':' + n.key; }
function scalesFound(){ const f = loadDialogueFlags(); return DRAGON_SCALE_NODES.filter(n=> f[scaleFlagKey(n)]); }
function villageAge(){ const m = mainConquestMaps(), i = VL_AGES.slice(1).reverse().findIndex(n=> m[n] && conquestMapCleared(m[n].id)); return i < 0 ? 0 : 4 - i; }
function saveShopPacksOverride(){ return ensureGroup("admin").then(()=> saveShopPacksOverride.apply(this, arguments)); }
function resetShopPacksOverride(){ return ensureGroup("admin").then(()=> resetShopPacksOverride.apply(this, arguments)); }
function nav4PlayGo(sub){ return ()=>{ playSubTab = sub; exitConquestImmersive(); if(currentTab === 'play') renderPlay(); else switchTab('play'); }; }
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
function rollPackGlow(results, defs){
  const tierOf = id=> RARITY_TIER_BANDS.indexOf((defs[id] && defs[id].rarity) || 'common');
  const best = Math.max(0, ...results.map(r=> tierOf(r.id)));
  if(Math.random() >= PACK_GLOW_CHANCE) return null;
  const shifts = [[0, 50], [1, 18], [2, 8], [-1, 16], [-2, 8]];
  let r = Math.random()*100, sh = 0; for(const [k, w] of shifts){ r -= w; if(r <= 0){ sh = k; break; } }
  const g = Math.max(1, Math.min(RARITY_TIER_BANDS.length - 1, best + sh));
  return {tier:g, rarity:RARITY_TIER_BANDS[g]};
}
function ui9PackLevelPick(){
  try{ const defs = getCardDefs(), ok = id=> defs[id] && !defs[id].locked && !defs[id].token && getCardLevel(id) < 10;
    const owned = [...myUnlockedCardIds].filter(ok); if(!owned.length) return null;
    const md = (myDecks || []).find(d=> d.id === mainDeckId) || getActiveDeck(), counts = (md && md.counts) || {};
    const inDeck = owned.filter(id=> (counts[id] | 0) > 0), pool = inDeck.length ? inDeck : owned;
    return pool[Math.floor(Math.random() * pool.length)]; }catch(e){ return null; }
}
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
function cardRewardTokens(node){ return ((node && node.rewardTokens) || []).filter(t=> REWARD_TOKENS[t] && !REWARD_TOKENS[t].item); }
function grantMapFreePack(mapId, nodeKey, isFirstClear){
  if(!isFirstClear) return null;
  { const m0 = CONQUEST_MAPS.find(m=> m.id === mapId), n0 = m0 && m0.nodes.find(n=> n.key === nodeKey); if(n0 && n0.firstPack){
    if(!armouryOpen()){ holdPackForArmoury({kind:'free', id:n0.firstPack}); return {held:true, id:n0.firstPack}; }
    grantFreePack(n0.firstPack, 1); return n0.firstPack; } }
  const idx = mainConquestMaps().findIndex(m=> m.id === mapId); if(idx < 0) return null;
  const pid = MAP_FREE_PACKS[idx], map = mainConquestMaps()[idx];
  if(mapRewardNodeKey(map) === nodeKey) try{ lastMapEndPacks = grantMapEndPacks(idx); }catch(e){ lastMapEndPacks = null; }
  if(!pid || mapRewardNodeKey(map) !== nodeKey) return null;
  if(idx > 20) setDialogueFlag('boss:pack' + idx, true);
  grantFreePack(pid, 1);
  return pid;
}
function mapEndPackId(idx){ const t = packTierOfMapNumber(Math.max(0, idx)) || 1, ids = Object.keys(PACK_TIER_POOL).filter(id=> PACK_TIER_POOL[id] <= t).sort((a, b)=> PACK_TIER_POOL[b] - PACK_TIER_POOL[a]);
  let have = null; try{ have = new Set(getShopPacks().map(p=> p.id)); }catch(e){} return ids.find(id=> !have || have.has(id)) || 'bronze'; }
function openPackAnimation(){ return ensureGroup("pack").then(()=> openPackAnimation.apply(this, arguments)); }
async function loadMyGuild(){
  guildDataLoaded = false; guildLoadError = false;
  if(!sbClient || !cloudUserId){ myGuild=null; myGuildMembers=null; guildDataLoaded=true; if(currentTab==='guild') renderGuild(); return; }
  try{
    const guild = await myGuildRead('*,members:guild_members(profile_id,role,joined_at,profiles(display_name,rating)),');
    if(!guild){
      myGuild = null; myGuildMembers = null; noteGuildOwner(false);
      resetGuildSkills();
      loadGuildBrowseList();
    } else {
      const { members, ...g } = guild; myGuild = g;
      myGuildMembers = (members || []).sort((x, y)=> String(x.joined_at) < String(y.joined_at) ? -1 : 1);
      const me = myGuildMembers.find(m=> m.profile_id===cloudUserId);
      noteGuildOwner(!!(me && me.role === 'owner'));
      if(me && me.role==='owner' && giftFounderRenameTicket(g)) setTimeout(()=>{ try{ showToast(TX('toast.rename-ticket-gift'), 'ok'); }catch(e){} }, 600);
    }
  }catch(e){ myGuild=null; myGuildMembers=null; guildLoadError = true; }
  guildDataLoaded = true;
  if(currentTab==='guild') renderGuild();
}
async function loadGuildBrowseList(){
  if(!sbClient) return;
  try{
    const { data, error } = await sbClient.from('guilds').select('id,name,tag,icon,created_by').order('name', {ascending:true}).limit(50);
    if(error) throw error;
    guildBrowseList = data || []; guildBrowseError = false;
  }catch(e){ guildBrowseList = []; guildBrowseError = true; }
  if(currentTab==='guild' && !myGuild) renderGuild();
}
function collSave(s){ collRaw = undefined; try{ localStorage.setItem(COLL_KEY, JSON.stringify(s)); }catch(e){} try{ livePushProgress(true); }catch(e){} }
function res3LevelRewardIcon(k){ if(k === 'leaves') return '🍁';   return k === 'card' ? '🃏' : k === 'faction' ? ((FACTION_PACKS[myFactionPackIdSafe()] || {}).icon || '🦦') : ((getShopPacks().find(p=> p.id === res4LevelPackId(k)) || {}).icon || '📦'); }
function res3SaveLevelTrack(v){ try{ localStorage.setItem(RES3_LEVEL_TRACK_KEY, JSON.stringify(v)); }catch(e){} }
function res4MonthKey(d){ d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
function socialTeardown(){
  Social.seenAt = 0;
  ['presence','friendSub','inviteSub'].forEach(k=>{ try{ if(Social[k] && sbClient) sbClient.removeChannel(Social[k]); }catch(e){} Social[k] = null; });
  if(Social.heartbeat){ Social.heartbeat.stop(); Social.heartbeat = null; }
  try{ if(GD.inviteSub && sbClient) sbClient.removeChannel(GD.inviteSub); }catch(e){} try{ GD.inviteSub = null; GD.invites = []; }catch(e){}
  Social.rows = []; Social.online = new Set(); Social.incomingInvites = []; Social.myCode = null; Social.outgoingInvite = null; Social.listError = false;
  hideInviteBanner();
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
function castleFoeName(m){ return (m.raidBoss && m.raidBoss.name) || (m.conquestNode && m.conquestNode.name) || m.opponentName || 'rival'; }
function duelNextBye(m){ if(m && m.duel && m.over && !m._nextGo && liveMatchSub) duelNextSend(m, 'bye'); }
function standsHost(D, net, msg){
  const m = matchState; if(!msg || typeof msg.from !== 'string' || msg.from.length > 24) return; if(msg.t === 'hi') return void net.send(msg.from === D.peer ? D.answer : standsNo(D, msg.from));
  if(msg.t !== 'watch' || !m || !m.duel || !m.duel.host || (!STANDS.has(msg.from) && standsN() >= STANDS_MAX)) return; const was = standsN(), ask = !STANDS.has(msg.from) || !!msg.ask; STANDS.set(msg.from, Date.now());
  if(ask && !m.resolving && Date.now() - (standsHost.at || 0) > 700){ standsHost.at = Date.now(); standsSend(m, 'board', liveStateOf(m)); } if(standsN() !== was) standsPaint(m); }
function rankParse(raw){
  let o = null; try{ o = JSON.parse(raw || 'null'); }catch(e){} const isO = x=> !!x && typeof x === 'object' && !Array.isArray(x), out = {last: {}, open: {}, wait: {}, srv: isO(o) && o.srv ? 1 : 0};
  if(!isO(o)) return out;
  RANK_KINDS.forEach(k=>{ const st = o[k];
    if(isO(st) && st.kind === k && /^\d{4}-\d{2}$/.test(st.season || '') && (rankNum(st.pts) != null ? st.pts >= 0 : isO(st.placement) && Array.isArray(st.placement.games) && st.placement.games.length < 5 && st.placement.games.every(isO) && isO(st.placement.prior))) out[k] = st;
    if(isO(o.last) && isO(o.last[k])) out.last[k] = o.last[k]; ['open', 'wait'].forEach(f=>{ if(isO(o[f]) && isO(o[f][k])) out[f][k] = o[f][k]; }); });
  return out;
}