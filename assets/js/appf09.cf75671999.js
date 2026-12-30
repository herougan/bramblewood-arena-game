
function migrateLegacyNodeIds(){
  try{
    const keys = []; for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if(k && k.startsWith('bramblewood_')) keys.push(k); }
    keys.forEach(k=>{ try{ const raw = localStorage.getItem(k), v = migrateStoredNodeValue(k, raw); if(v !== raw) localStorage.setItem(k, v); }catch(e){} });
  }catch(e){   }
}
function triggerDetailText(t){ let p = ''; try{ p = triggerPreviewText(t); }catch(e){ return ''; } const i = p.indexOf(', '); const d = i >= 0 ? p.slice(i + 2) : p; return d.charAt(0).toUpperCase() + d.slice(1); }
function chargeLabel(c){ const cp = chargeParts(c) || {n:1, act:null}; return `Charge ${cp.n} - ${cp.act ? triggerDetailText(Object.assign(cp.act.do === 'damage' ? {dmgType:'physical'} : {}, cp.act, {on:'onSpawn'})).replace(/\.$/, '') : '?'}`; }
function bloomCopyLabel(bc){ return TX('ui.bl-head', {when: bloomCopyWhenText(bc)}); }
function parseGrantText(v){
  if(v && typeof v === 'object') return v;
  const out = {};
  String(v||'').replace(/[{}]/g, '').split(/[,;]+/).map(x=> x.trim()).filter(Boolean).forEach(part=>{
    const st = part.match(/^(?:gain\s+)?\+?(-?\d+)\s*\/\s*\+?(-?\d+)$/i); if(st){ out.attack = Number(st[1]); out.health = Number(st[2]); return; }
    const m = part.match(/^(.*?)(?:\s+(-?\d+(?:\.\d+)?))?$/); if(!m) return;
    const name = m[1].trim().toLowerCase().replace(/\s+/g, ' ');
    const pd = (typeof PASSIVE_DEFS !== 'undefined' ? PASSIVE_DEFS : []).find(p=> p.key.toLowerCase() === name.replace(/ /g, '') || String(p.label||'').toLowerCase() === name);
    const key = pd ? pd.key : name.replace(/ (\w)/g, (_, c)=> c.toUpperCase());
    if(key) out[key] = m[2] != null ? Number(m[2]) : true;
  });
  return out;
}
function rarityPartsOf(r){ return typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget.rarityParts ? BramblewoodBudget.rarityParts(r) : {flag:null, rank:r || 'common'}; }
function deckRankOkOrWarn(counts, leaders){ const t = deckRankProblemText(counts, leaders); if(!t) return true; showToast(t, 'warn'); try{ SoundKit.deny && SoundKit.deny(); }catch(e){} return false; }
function foilClass(d){ return (d && d.splashEffect==='foil') ? 'card-tile-foil' : ''; }
function sk3SpellText(sp){
  if(sp.do === 'graveCall') return TX('ui.spell3-grave-call', {cap: sp.cap || 10});
  if(sp.do === 'smokeScreen') return TX('ui.spell3-smoke-screen', {n: sp.amount || 2});
  if(sp.do === 'magnet') return TX('ui.spell3-magnet', {n: sp.amount || 2});
  return null; }
function sknew1WhoText(k, w){ return TX('ui.sknew1-who-' + (w === 'random' ? (SKNEW1_TOK[k].buff ? 'random-ally' : 'random-foe') : w)); }
function revealInTutorial(){ try{ return typeof matchState !== 'undefined' && !!matchState && matchState.mode === 'tutorial' && !matchState.over; }catch(e){ return false; } }
function premiereMapOf(k){ if(BT3_TRIGGER_KEY.test(k)) return 2; const base = k.replace(/(Grant|Hp)$/, '');
  for(let n = 0; n < 60; n++){ const row = (mapFocusCfg && mapFocusCfg[n]) || MAP_FOCUS_SKILLS[n]; if(row && row.includes(base)) return n; }
  return SKILL_REVEAL_MAP[base] ? SKILL_REVEAL_MAP[base].from : 0; }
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
function cheat2FightEnd(m){
  if(!m || m.mode !== 'conquest' || m.adminTest || m.adminWin || m.cheat2Flags) return [];
  const f = cheat2Mem.fight, now = Date.now(), out = [];
  if(f) m.cheat2Ms = now - f.at;
  if(m.winner === 1){
    if(f && now - f.at < CHEAT2_FIGHT_MIN_MS) out.push(['fight-too-fast', {ms: now - f.at, round: m.round}]);
    if(!(m.round >= 1 && m.round <= CHEAT2_ROUNDS_MAX)) out.push(['fight-rounds', {round: m.round}]);
    cheat2Mem.wins = cheat2Mem.wins.filter(t=> now - t < CHEAT2_WINS_MS).concat(now);
    if(cheat2Mem.wins.length > CHEAT2_WINS_MAX) out.push(['win-streak', {n: cheat2Mem.wins.length}]);
    if(f && f.missing.length) out.push(['deck-unowned', {ids: f.missing.slice(0, 10)}]);
  }
  const node = m.conquestNode ? m.conquestNode.mapId + ':' + m.conquestNode.nodeId : null;
  out.forEach(([k, d])=> cheat2Flag(k, Object.assign({node}, d)));
  return (m.cheat2Flags = out.map(x=> x[0]));
}
function ui27UpdateRec(){ try{ return JSON.parse(sessionStorage.getItem(UI27_UPDATE_KEY) || 'null'); }catch(e){ return null; } }
function ui23Owned(id){ return !!((myUnlockedCardIds && myUnlockedCardIds.has(id)) || (myCardCopies[id] || []).length); }
function easterEggMasked(d){ return isEasterEgg(d) && !easterEggSeen(d.id) && !(adminModeEnabled && codexShowUnseen); }
function cmpOrder(a,b){ for(let i=0;i<4;i++){ if(a[i]<b[i]) return -1; if(a[i]>b[i]) return 1; } return 0; }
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
async function loadCloudCardOverrides(){
  if(!sbClient) return;
  try{
    const data = await net1OvrLoadRows();
    net1OvrPolledAt = Date.now();
    if(!Array.isArray(data)) return;
    data.forEach(r=>{ if(r.updated_at && r.updated_at > cloudOverridesSince) cloudOverridesSince = r.updated_at; });
    data.forEach(r=>{
      if(typeof r.id==='string' && r.id.startsWith('__cfg:')){ applyCloudCfgRow(r); return; }
      if(CARD_ID_RENAMED[r.id]) return;
      cloudOverrideIds.add(r.id);
      if(r.deleted){ liveDeletes[r.id] = true; liveTombstones[r.id] = {id:r.id, __deleted:true, deletedSnapshot:r.deleted_snapshot, deletedAt:r.updated_at}; delete liveCards[r.id]; }
      else if(r.data && cloudCardData(r)){ liveCards[r.id] = cloudCardData(r); delete liveDeletes[r.id]; delete liveTombstones[r.id]; }
    });
    if(data.some(r=> !String(r.id).startsWith('__cfg:'))) onCardsChanged();
  }catch(e){   }
}
async function publishNodeEdits(mapId){
  persistNodeEdits();
  const edits = nodeEdits[mapId];
  const row = edits ? {data:{kind:'map-nodes', mapId, edits}, deleted:false, deleted_snapshot:null} : {data:null, deleted:true, deleted_snapshot:null};
  return cloudWriteCardOverride(`__cfg:map-nodes:${mapId}`, row);
}
function animalChipsHTML(d){
  const out = [];
  if(d && d.animal){
    const sp = (d.species || []).map(x=> x.toLowerCase());
    if(!/^(plant|fungus|structure)$/.test(d.subtype) && !sp.includes(d.animal) && !sp.includes('plant')) out.push(`<span class="cd-chip cd-animal" title="${escapeAttr(TX('ui.codex-animal-tip', {animal: d.animal}))}">🐾 ${escapeHtml(animalCap(d.animal))}</span>`);
    if(d.subtype && !sp.includes(d.subtype) && d.subtype !== d.rarity) out.push(`<span class="cd-chip cd-subtype" title="${escapeAttr(TX('ui.codex-subtype-tip', {subtype: animalSubtypeLabel(d.subtype), animal: d.animal}) + (d.subtype === 'undead' ? ' ' + TX('ui.eng26-undead-rule') : ''))}">${ANIMAL_SUBTYPE_ICON[d.subtype] || '✨'} ${escapeHtml(animalSubtypeLabel(d.subtype))}</span>`);
  }
  if(d && (d.subtype === 'undead' || (d.species || []).includes('Undead') || (d.effects || {}).undead  )) out.push(`<span class="cd-chip cd-undead-rule" title="${escapeAttr(TX('ui.eng26-undead-rule'))}">🧟 ${escapeHtml(TX('ui.eng26-undead-rule'))}</span>`);
  if(d && d.faction === 'base' && d.kind === 'baby' && d.rarity !== 'starter') out.push(`<span class="cd-chip cd-base" title="${escapeAttr(TX('ui.codex-base-tip'))}">🌰 ${escapeHtml(TX('ui.codex-base-chip'))}</span>`);
  return out;
}
function cardSeriesChipHTML(d){ const k = cardSeriesOf(d); return k ? `<span class="cd-chip cd-series" title="${escapeAttr(TX('ui.packs4c-chip-tip'))}">${escapeHtml(cardSeriesLabel(k))}</span>` : ''; }
function fxLevelSetting(){
  let v = null; try{ v = localStorage.getItem(FX_KEY); }catch(e){}
  if(FX_ORDER.includes(v)) return v;
  const lowPower = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.connection && navigator.connection.saveData);
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  return reduce ? 'low' : lowPower ? 'med' : 'high';
}
function fxAutoEnabled(){ try{ return localStorage.getItem(FX_AUTO_KEY) !== 'off'; }catch(e){ return true; } }
function codexLadderUpdate(defs, ids, visible){
  const row = document.querySelector('.cx-ladder'); if(!row) return;
  const tot = {}, own = {};
  ids.forEach(id=>{ const d = defs[id]; if(d.test || isHofVariant(d) || !visible(id)) return; const r = d.rarity || 'common'; tot[r] = (tot[r] | 0) + 1; if(!d.locked) own[r] = (own[r] | 0) + 1; });
  row.querySelectorAll('[data-rung]').forEach(b=>{ const k = b.dataset.rung, t = tot[k] | 0, o = own[k] | 0;
    b.querySelector('.cx-rn').textContent = o + '/' + t; b.querySelector('.cx-bar b').style.width = (t ? Math.round(100 * o / t) : 0) + '%';
    b.setAttribute('aria-pressed', codexFilter.rarity === k); b.setAttribute('aria-label', rarityLabelOf(k) + ' ' + o + '/' + t); b.classList.toggle('is-empty', !t); b.hidden = !t && codexFilter.rarity !== k; });
}
function codexShowCardsWithSkill(key){
  if(!key) return; codexFilter.skills = [key]; codexFilter.q = ''; codexPage = 0;
  try{ saveCodexFilters(); }catch(e){}
  codexSubTab = 'browse'; neKeepFiltersOnce = true;   renderCodex(); try{ codexPageTurn('back'); }catch(e){}
}
function txTypeGroups(defs){
  const list = Object.values(defs || {}).filter(d=> d && !d.test && !d.hallOfFame);
  const own = new Set(list.flatMap(d=> archetypesOf(d)));
  const names = new Set(own);
  if(TAXO){ const groups = new Set(Object.values(ANIMAL_GROUPS).map(g=> TAXO.key(g)));
    TAXO.parentNodes().forEach(n=>{ if(!groups.has(TAXO.key(n))) names.add(n); });
    list.forEach(d=> (d.species||[]).forEach(s=> names.add(TAXO.name(s)))); }
  const out = {habitats:[], animals:[], other:[]};
  const pre = TAXO ? list.map(d=> ({chg: TAXO.isChangeling(d), shape: TAXO.isShapeshifter(d), set: TAXO.typeSet(d)})) : null;
  const tc = n=> pre ? (()=>{ const kk = TAXO.key(n), st = kk === 'structure'; let c = 0; for(let i = 0; i < pre.length; i++){ const q = pre[i]; if(q.chg || (q.shape && st) || q.set.has(kk)) c++; } return c; })() : list.filter(d=> taxIsA(d, n)).length;
  [...names].filter(n=> n && n !== 'Misc').sort((a, b)=> a.localeCompare(b)).forEach(n=>{
    const k = tc(n); if(!k) return;
    const isNode = TAXO && (TAXO.PARENTS[TAXO.key(n)] || TAXO.parentNodes().includes(n));
    (TAXO && TAXO.isHabitat(n) ? out.habitats : isNode ? out.animals : out.other).push({name:n, n:k}); });
  return out;
}
function cfSortValue(key, id, d){
  if(key === 'cost') return Number(d.cost) || 0; if(key === 'wait') return Number(d.wait) || 0; if(key === 'attack') return Number(d.attack) || 0;
  if(key === 'health') return Number(d.health) || 0; if(key === 'rarity') return RARITY_TIER_BANDS.indexOf(d.rarity || 'common');
  if(key === 'level') return cardLevelForSort(id); if(key === 'br') return cardBR(id, d); return 0;
}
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
  try{ Object.values(FIELD_EFFECT_ART_KEY).forEach(k=>{ const a = fieldArtOf(k); if(a) urls.add(a); }); }catch(e){}
  try{ Object.values(CARD_BACKINGS).forEach(b=>{ if(b && b.art) urls.add(b.art); }); }catch(e){}
  try{ if([...ids].some(id=>{ const e = defs[id].effects || {}; return e.arrow || e.fireArrow || e.iceArrow; })){ if(ARROW_PNG) urls.add(ARROW_PNG); if(FIRE_ARROW_PNG) urls.add(FIRE_ARROW_PNG); } }catch(e){}
  urls.forEach(u=>{ if(!u || /^art\//.test(u)) return; try{ const img = new Image(); img.decoding = 'async'; img.src = u; if(img.decode) img.decode().catch(()=>{}); fightPreloadHold.push(img); }catch(e){} });
  try{ const g = document.createElement('div'); g.setAttribute('aria-hidden', 'true');
    g.style.cssText = 'position:fixed; left:-10000px; top:0; opacity:0; pointer-events:none; font-size:28px; white-space:nowrap; contain:strict; width:4000px; height:40px;';
    g.textContent = [...glyphs].join(' '); document.body.appendChild(g); setTimeout(()=> g.remove(), 1500); }catch(e){}
  try{ const c = SoundKit.audioContext && SoundKit.audioContext(); if(c){ if(c.state === 'suspended' && c.resume) c.resume().catch(()=>{});
    const b = c.createBuffer(1, 1, c.sampleRate), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(); } }catch(e){}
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
function triggerActionEmoji(t){
  const defs = getCardDefs();
  switch(t.do){
    case 'spawnCard': return (defs[t.defId] && defs[t.defId].icon) || '🐣';
    case 'damage': return (t.who==='enemy' && t.sub==='random') ? '🏹' : '💥';
    case 'missile': case 'arrow': return '🏹';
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
function echo1PipOff(bopts){ if(!eng28DarkPipOff(bopts)) return false; try{ const m = matchState, f = m.engine && m.engine.getField ? m.engine.getField() : null; if(f && f.id === 'fog') return false;
  return ![1, 2].some(pid=> m.players && m.players[pid] && ['left', 'center', 'right'].some(sd=> (m.players[pid].row[sd] || []).some(c=> c && c.hp > 0 && (c.smoke > 0 || c.blind > 0 || ((getCardDefs()[c.defId] || {}).effects || {}).stealth)))); }catch(e){ return false; } }
function pips3Anim(uid, k, kind){
  const m = matchState; if(PIPS3.m !== m){ PIPS3.m = m; PIPS3.rec.clear(); }
  const key = uid + '|' + k, sc = pips3Scale(), dur = PIPS3.DUR / sc, now = PIPS3.now(); let r = PIPS3.rec.get(key);
  if(reducedMotion()) return kind === 'back' ? null : {gone: true};
  if(!r || (kind !== 'spent' && r.kind !== kind)){
    if(!r && kind === 'back') return null;
    if(now - PIPS3.batchAt > 400) PIPS3.idx = 0; PIPS3.batchAt = now;
    r = {kind, t0: now + Math.min(PIPS3.idx++, 10) * PIPS3.STEP / sc}; PIPS3.rec.set(key, r); }
  const el = now - r.t0; if(el >= dur){ if(kind === 'back'){ PIPS3.rec.delete(key); return null; } return {gone: true}; }
  return {cls: 'p3-' + kind, style: `--p3-d:${Math.round(dur)}ms;--p3-dl:${Math.round(-el)}ms`};
}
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
function skillBookEntries(){
  const sig = skillBookSig();
  if(skillBookMemo && skillBookMemo.sig === sig) return skillBookMemo.list;
  const list = skillBookEntriesNow(); skillBookMemo = {sig, list}; return list;
}
function mapTableSet(mapId){ try{ if(mpIsSub(mapId)) return new Set(); const n = mapNumberOf(mapId), c = mapFocusCfg && mapFocusCfg[n]; return new Set(n == null ? [] : (Array.isArray(c) ? c : MAP_FOCUS_SKILLS[n] || [])); }catch(e){ return new Set(); } }
function bookEntryHTML(e, letter){
  const open = e.hint ? '' : ' role="button" tabindex="0" data-bkopen="' + escapeAttr(e.key || '') + '"', kind = bookKindOf(e);
  return `<article class="bk-entry${e.hint ? ' is-hint' : ''}${letter != null ? ' has-az' : ''}"${open}>${letter != null ? `<i class="bk-letter" aria-hidden="true">${escapeHtml(letter)}</i>` : ''}<div class="bk-ico" data-sk="${escapeAttr(e.key || '')}" aria-hidden="true">${e.icon || '?'}</div><div class="bk-txt"><h4>${skillNameHTML(e.key, e.name)}${legendaryTagHTML(e)  }${e.planned ? `<span class="bk-planned">${e.fav ? `<span class="bk-fav" aria-hidden="true">★</span> ` : ''}${escapeHtml(TX('ui.codexsk1-tag'))}</span>` : ''}${kind ? `<small class="bk-kind">${kind.icon} ${escapeHtml(kind.label())}</small>` : ''}${bookFirstMapHTML(e)}</h4><p>${e.html}</p></div></article>`;
}
function skillDetailsHTML(S){
  const e = S.e, defs = getCardDefs(), kind = bookKindOf(e);
  const chips = list=> list.map(x=> `<button type="button" class="chip sd-chip" data-bkopen="${escapeAttr(x.key)}">${x.icon} ${skillNameHTML(x.key, x.name)}</button>`).join('');
  const skTx = pre=>{ const k = pre + e.key; if(typeof BW_TEXT === 'undefined' || !BW_TEXT[k]) return '';
    const p = pre === 'ui.sklong-' && typeof skillLongText === 'function' && skillDefOf(e.key);
    return keywordizeHTML(escapeHtml(p ? skillLongText(p, S.values[0]) : TX(k, {n: S.values[0] || 'N'}))); };
  const long = skTx('ui.sklong-'), weak = skTx('ui.skweak-'), combo = skTx('ui.skcombo-'), line = h=> h ? `<p class="sd-line-tx">${h}</p>` : '';
  const sec = (title, body)=> body ? `<section class="sd-sec"><h3>${escapeHtml(title)}</h3>${body}</section>` : '';
  const tiles = ids=> ids.length ? `<div class="sd-cards">${ids.slice(0, SKILL_DETAIL_CARDS).map(id=> `<button type="button" class="sd-card" data-sdcard="${escapeAttr(id)}" aria-label="${escapeAttr(defs[id].name)}">${cardTileHTML(defs[id], {noDefid: true})}</button>`).join('')}</div>${ids.length > SKILL_DETAIL_CARDS ? `<small class="sd-more">+${ids.length - SKILL_DETAIL_CARDS}</small>` : ''}` : '';
  const facts = [kind ? `${kind.icon} ${kind.label()}` : '', S.delivery, S.values.length ? TX('ui.codex2-values', {v: S.values.join(' · ')}) : ''].filter(Boolean);
  const q = S.hidden ? `<span class="sd-q" title="${escapeAttr(TX('ui.codex2-unmet'))}" aria-label="${escapeAttr(TX('ui.codex2-unmet'))}">? ×${S.hidden}</span>` : '';
  return `<div class="sd" data-sdkey="${escapeAttr(e.key)}">
    <div class="sd-head"><span class="bk-ico" data-sk="${escapeAttr(e.key)}" aria-hidden="true">${e.icon}</span>${facts.length ? `<p class="sd-facts">${facts.map(f=> `<span>${escapeHtml(f)}</span>`).join('')}</p>` : ''}${legendaryTagHTML(e)}</div>
    <p class="sd-text">${long || e.html}</p>
    ${kind && kind.id === 'damage' ? `<details class="sd-key"><summary>${escapeHtml(TX('ui.codex-dmg-key-title'))}</summary><p>${escapeHtml(TX('ui.codex-dmg-key'))}</p></details>` : ''}
    ${sec(e.ch === 'st' ? TX('ui.codex2-answers') : TX('ui.codex3-weak'), line(weak) + (S.answers.length || S.hidden ? `<div class="sd-chips">${chips(S.answers)}${q}</div>` : ''))}
    ${sec(TX('ui.codex2-beats'), S.beats.length ? `<div class="sd-chips">${chips(S.beats)}</div>` : '')}
    ${sec(e.ch === 'st' ? TX('ui.codex2-applied') : TX('ui.codex2-combos'), line(combo) + (S.combos.length ? `<div class="sd-chips">${chips(S.combos)}</div>` : ''))}
    ${sec(TX('ui.ui54-cards'), tiles(S.cards))}
    ${sec(TX('ui.codex2-givers'), tiles(S.givers))}
    ${S.cards.length ? `<button type="button" class="btn small sd-show" data-bkskill="${escapeAttr(e.key)}">🔎 ${escapeHtml(TX('ui.book-show-cards'))}</button>` : ''}
  </div>`;
}
function mcxStep(panel, d){ const S = mcxMaps(), i = S.mains.findIndex(m=> m.id === mcxCurrent(S)), m = S.mains[i + d]; if(m) mcxShow(panel, m.id, d); }
function addCardStats(add){
  if(!add || !Object.keys(add).length) return;
  const store = loadCardStats();
  Object.keys(add).forEach(id=>{ const a = add[id], cur = Array.isArray(store[id]) ? store[id].slice() : [];
    for(let i = 0; i < a.length; i++) cur[i] = (Number(cur[i]) || 0) + (Number(a[i]) || 0);
    store[id] = cardStatsTrim(cur); });
  try{ localStorage.setItem(CARD_STATS_KEY, JSON.stringify(store)); }catch(e){}
}
function card2LevelsHTML(v){
  if(v.kind !== 'card' || !(v.hi > v.lo)) return '';
  let out = ''; for(let L = v.lo; L <= v.hi; L++) out += `<button type="button" data-cdlv="${L}" aria-pressed="${L === v.level}" aria-label="${escapeAttr(TX('ui.nf-copy-level', {n: L}))}">${L}</button>`;
  return `<div class="c2-levels" role="group" aria-label="${escapeAttr(TX('ui.card2-levels'))}"><span aria-hidden="true">${escapeHtml(TX('ui.card2-levels'))}</span>${out}</div>`;
}
function bwInertOthers(keep){
  const done = [];
  [...document.body.children].forEach(el=>{ if(el === keep || el.inert || /^(SCRIPT|STYLE|LINK)$/.test(el.tagName)) return; el.inert = true; done.push(el); });
  return ()=> done.forEach(el=>{ el.inert = false; });
}
function ceRefreshMapChips(kind){
  if(kind === 'status' || typeof editingCard === 'undefined' || !editingCard) return;
  const box = document.getElementById('ceMapChips'); if(!box || !box.closest('#editorOverlay')) return;
  const t = document.createElement('template'); let h = cardFirstMapHTML(editingCard).trim(); try{ h = EmojiStyle.htmlBlock(h); }catch(e){}   t.innerHTML = h; const nb = t.content.firstElementChild; if(!nb) return;
  box.replaceWith(nb); ceBindMapChips(nb);
}
function readTriggerRow(row){
  const on = readOnValue(row);
  const pick = row.querySelector('[data-t="do"]').value, whatEl = row.querySelector('[data-t="doWhat"]');
  const t = {on, do: pick[0] === '@' ? (whatEl ? whatEl.value : 'buff') : pick};
  if(pick === '@gain') t.who = 'self'; else if(pick === '@grant') t.who = 'ally';
  const amountEl = row.querySelector('[data-t="amount"]');
  if(amountEl && amountEl.value!=='') t.amount = Number(amountEl.value);
  const amtModeEl = row.querySelector('[data-t="amtMode"]');
  if(amtModeEl && amtModeEl.value!=='custom') t.amount = amtModeEl.value;
  const amount2El = row.querySelector('[data-t="amount2"]');
  if(amount2El && amount2El.value!=='') t.amount2 = Number(amount2El.value);
  const nameMatchEl = row.querySelector('[data-t="nameMatch"]');
  if(nameMatchEl && nameMatchEl.value.trim()) t.nameMatch = nameMatchEl.value.trim();
  const matchModeEl = row.querySelector('[data-t="matchMode"]');
  if(matchModeEl) t.matchMode = matchModeEl.value;
  const filterArchEl = row.querySelector('[data-t="filterArchetype"]');
  if(filterArchEl && filterArchEl.value) t.filterArchetype = filterArchEl.value;
  Object.keys(TRIG_PARAMS[on] || {}).forEach(f=>{ const el = row.querySelector(`[data-t="${f}"]`); if(el && el.value) t[f] = /^\d+$/.test(el.value) ? Number(el.value) : el.value; });
  const whileWaitingEl = row.querySelector('[data-t="whileWaiting"]');
  if(whileWaitingEl && whileWaitingEl.checked) t.whileWaiting = true;
  { const x = row.querySelector('[data-t="times"]'); if(x && Number(x.value) > 1) t.times = Math.min(8, Math.floor(Number(x.value))); }
  const countEl = row.querySelector('[data-t="count"]');
  if(countEl && countEl.value!=='') t.count = Number(countEl.value)||1;
  const dmgEl = row.querySelector('[data-t="dmgType"]');
  if(dmgEl) t.dmgType = dmgEl.value;
  const resourceEl = row.querySelector('[data-t="resource"]');
  if(resourceEl) t.resource = resourceEl.value;
  { const tk = row.querySelector('[data-t="tileKind"]'); if(tk) t.kind = tk.value; }
  const whoEl = pick === '@gain' ? null : row.querySelector('[data-t="who"]');
  if(whoEl) t.who = whoEl.value;
  const subEl = pick === '@gain' ? null : row.querySelector('[data-t="sub"]');
  if(subEl) t.sub = subEl.value;
  const targetsEl = row.querySelector('[data-t="targets"]');
  if(targetsEl && Number(targetsEl.value) > 1 && t.who !== 'self' && t.sub !== 'all') t.targets = Math.min(8, Math.floor(Number(targetsEl.value)));
  { const g = row.querySelector('[data-t="grantSkill"]'), n = row.querySelector('[data-t="grantN"]'); if(g && g.value){ t.skill = g.value; t[g.value] = n ? Math.max(1, Number(n.value) || 1) : true; } }
  const defIdEl = row.querySelector('[data-t="defId"]');
  if(defIdEl && defIdEl.value.trim()) t.defId = defIdEl.value.trim();
  { const brEl = row.querySelector('[data-t="bramble"]'); if(brEl && brEl.checked && EN6_BRAMBLE_ACTS.includes(t.do)) t.bramble = true; }
  ['withPoison', 'withBleed'].forEach(f=>{ const x = row.querySelector(`[data-t="${f}"]`); if(x && x.checked && EN7_TIP_ACTS.includes(t.do)) t[f] = true; });
  const costEl = row.querySelector('[data-t="cost"]');
  if(costEl && costEl.value) t.cost = costEl.value;
  return t;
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
function cloudTestOffline(){ try{ return !!navigator.webdriver && !window.__bwAllowCloud; }catch(e){ return false; } }
function cloudShardsRefused(error){ return !!error && error.code !== 'PGRST204' && error.code !== '42703' && /raid_shards/i.test(error.message || '') && !/could not find|column/i.test(error.message || ''); }
async function sync2ReadBeforeSpend(ids){
  try{ if(!(sbClient && isSignedIn() && cloudSyncSettled() && cloudCopiesColumn !== false && copyModelReady && ids && ids.length)) return;
    const read = sync2BeforePush(ids).catch(()=> false); let late = true;
    await Promise.race([read.then(()=>{ late = false; }), new Promise(r=> setTimeout(r, SYNC2_SPEND_WAIT_MS))]);
    if(late) read.then(ok=>{ if(ok && typeof cloudPushCardLevels === 'function') cloudPushCardLevels(); }); }catch(e){}
}
function deckContentHash(d){ return deckStable({n: (d && d.name) || '', c: (d && d.characterId) || null, l: (d && d.leaderId) || null, k: (d && d.counts) || {}, x: (d && d.looks && Object.keys(d.looks).length) ? d.looks : null}); }
function userHasPasswordIdentity(){
  try{ const u = cloudSessionUser; return !!(u && (u.identities||[]).some(i=>i.provider==='email')); }catch(e){ return true; }
}
function facilityUpgradeState(place){
  const st = w=> ({done: placeStamina(w), of: (STAMINA_PLACES[w] || {costs:[]}).costs.length, ready: staminaReady(w)});
  const sum = parts=> parts.reduce((a, b)=> ({done: a.done + b.done, of: a.of + b.of, ready: a.ready || b.ready}), {done:0, of:0, ready:false});
  try{
    if(place === 'forge'){ const parts = [st('forge'), {done: forgeTier() - 1, of: FORGE_TIERS.length - 1, ready: canUpgradeForge().ok}];
      if(dailyDungeonsOpen()) parts.push({done: dungeonKeyCap() - DUNGEON_TICKETS_CAP, of: DUNGEON_KEY_CAP_MAX - DUNGEON_TICKETS_CAP, ready: canRaiseDungeonKeyCap().ok});
      return sum(parts); }
    if(place === 'nest'){ const nx = nextNestUnlock(); return sum([st('nest'), {done: nestBuiltCount(), of: NEST_UNLOCKS.length - 1, ready: !!(nx && nx.reached && nx.affordable)}]); }
    if(place === 'tavern') return st('tavern');
  }catch(e){}
  return {done:0, of:0, ready:false};
}
function facilityTabsHTML(place, current, tabs){
  return `<div class="facility-tabs" role="tablist" aria-label="${escapeAttr(place)}">${tabs.map(([k, label])=> `<button type="button" role="tab" class="chip facility-tab ${current === k ? 'on' : ''} ${k === 'upgrades' && facilityUpgradeState(place).ready ? 'has-ready' : ''}" data-facility-tab="${escapeAttr(place)}:${k}" aria-selected="${current === k}">${escapeHtml(label)}</button>`).join('')}</div>`;
}
function energyMax(){ return ENERGY_MAX_BASE + STAMINA_ORDER.reduce((s, w)=> s + STAMINA_PLACES[w].each * placeStamina(w), 0); }
function ui17SetInfiniteEnergy(on){
  if(on && !adminAllowed()) return false;
  try{ localStorage.setItem(UI17_INF_ENERGY_KEY, on ? '1' : '0'); }catch(e){}
  try{ refreshEnergyHud(); refreshEnergyButtons(); }catch(e){}
  return true;
}
function openEnergyPanel(anchor){
  closeEnergyPanel();
  const s = settleEnergy(), isAdmin = adminModeEnabled || (typeof cloudCardAdmin!=='undefined' && cloudCardAdmin) || (typeof adminAllowed==='function' && adminAllowed()), claimed = freeEnergyClaimedToday();
  const pop = document.createElement('div'); pop.className = 'energy-panel'; pop.id = 'energyPanel'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Energy');
  const capN = energyCapsules(), capTip = capN ? TX('ui.rw4-capsules', {n: capN}) + ' · ' + TX('ui.rw4-capsule-each', {n: ENERGY_CAPSULE_AMOUNT}) : '';
  pop.innerHTML = `<b class="ep-count" title="${escapeAttr(energyNextStepText())}">⚡ ${s.ui17Inf ? '∞'   : `${s.current}/${energyMax()}`}</b><small>Refills 1 every ${Math.round(ENERGY_REGEN_MS/60000)} minutes. Fights cost 1–5.</small>
    <div class="ep-row"><button type="button" class="btn primary small" id="epFree" ${claimed ? 'disabled' : ''}>${claimed ? 'Free Energy claimed today' : `+${FREE_ENERGY_AMOUNT} free Energy`}</button>${capN ? `<button type="button" class="btn small ep-cap-btn" id="epCapsule" title="${escapeAttr(capTip)}" aria-label="${escapeAttr(capTip + ' · ' + TX('ui.rw4-use'))}"><span aria-hidden="true">🔋×${capN}</span> ${escapeHtml(TX('ui.rw4-use'))}</button>` : ''}</div>
    ${isAdmin ? `<div class="ep-admin" role="group" aria-label="Admin Energy controls"><span class="ep-admin-h">🚨 Admin</span>
      <div class="ep-admin-row"><button type="button" class="btn small" data-ep="-5" aria-label="Take 5 Energy">−5</button><button type="button" class="btn small" data-ep="-1" aria-label="Take 1 Energy">−1</button><button type="button" class="btn small" data-ep="1" aria-label="Give 1 Energy">+1</button><button type="button" class="btn small" data-ep="5" aria-label="Give 5 Energy">+5</button></div>
      <div class="ep-admin-row"><button type="button" class="btn small" data-ep="empty">Empty</button><button type="button" class="btn small primary" id="epRefill">Fill</button><input type="number" min="0" max="999" class="w-60" id="epSet" value="${s.current}" aria-label="Set Energy"><button type="button" class="btn small" data-ep="set">Set</button></div>
      <div class="ep-admin-row"><button type="button" class="btn small" data-ep="tick">Next refill now</button></div>
      ${adminAllowed() ? `<label class="ep-admin-row ui17-inf-row"><input type="checkbox" id="epInfinite" ${ui17InfEnergyStored() ? 'checked' : ''} ${adminModeEnabled ? '' : 'disabled'}> ${escapeHtml(TX('ui.ui17-inf-energy'))}</label>` : ''  }</div>` : ''}`;
  document.body.appendChild(pop);
  const r = anchor.getBoundingClientRect(), w = Math.min(isAdmin ? 290 : 260, innerWidth - 24);
  pop.style.width = w + 'px'; pop.style.top = Math.min(innerHeight - (isAdmin ? 290 : 160), r.bottom + 8) + 'px'; pop.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width/2 - w/2)) + 'px';
  const done = msg=>{ refreshEnergyHud(); try{ refreshEnergyButtons(); }catch(e){} closeEnergyPanel(); showToast(msg, 'ok'); };
  const fb = pop.querySelector('#epFree'); if(fb) fb.onclick = ()=>{ if(freeEnergyClaimedToday()) return; const st = settleEnergy(); st.current += FREE_ENERGY_AMOUNT; saveEnergyState(st); try{ localStorage.setItem(FREE_ENERGY_KEY, todayKey()); }catch(e){} try{ SoundKit.energyRefill(); }catch(e){} done(`⚡ +${FREE_ENERGY_AMOUNT} Energy. Come back tomorrow for more.`); };
  const cb = pop.querySelector('#epCapsule'); if(cb) cb.onclick = ()=>{ const from = cb.getBoundingClientRect(); if(useEnergyCapsule()){ try{ SoundKit.energyRefill(); }catch(e){} done(`🔋 +${ENERGY_CAPSULE_AMOUNT} Energy from a capsule.`); try{ ui2EnergyZap(from); }catch(e){} } };
  pop.addEventListener('click', e=>{ const b = e.target.closest && e.target.closest('#epFree:not([disabled]), #epCapsule'); if(b) try{ fxHook('energyRefill', b.id === 'epCapsule' ? ENERGY_CAPSULE_AMOUNT : FREE_ENERGY_AMOUNT, b.id, b.getBoundingClientRect()); }catch(_){} }, true);
  const inf = pop.querySelector('#epInfinite'); if(inf) inf.onchange = ()=>{ ui17SetInfiniteEnergy(inf.checked); const head = pop.querySelector('.ep-count'); const st = settleEnergy(); if(head) head.textContent = st.ui17Inf ? '⚡ ∞' : `⚡ ${st.current}/${energyMax()}`; };
  const rb = pop.querySelector('#epRefill'); if(rb) rb.onclick = ()=>{ const st = settleEnergy(); st.current = Math.max(st.current, energyMax()); saveEnergyState(st); done('⚡ Energy full.'); };
  pop.querySelectorAll('[data-ep]').forEach(b=> b.onclick = ()=>{
    const st = settleEnergy(), k = b.dataset.ep;
    if(k === 'empty') st.current = 0;
    else if(k === 'set'){ const v = Math.max(0, Math.min(999, Math.round(Number((pop.querySelector('#epSet')||{}).value)||0))); st.current = v; }
    else if(k === 'tick'){ st.current += 1; st.lastRegenAt = Date.now(); }
    else st.current = Math.max(0, st.current + (Number(k)||0));
    saveEnergyState(st); refreshEnergyHud(); try{ refreshEnergyButtons(); }catch(e){}
    const head = pop.querySelector('.ep-count'); if(head) head.textContent = `⚡ ${st.current}/${energyMax()}`;   const inp = pop.querySelector('#epSet'); if(inp) inp.value = st.current;
  });
  setTimeout(()=> document.addEventListener('pointerdown', closeEnergyPanelOutside, true), 0);
}
function getCardLevel(defId){ if(isHatchling(defId)) return 0; const d = (typeof CARD_DEFS_BASELINE!=='undefined' && CARD_DEFS_BASELINE[defId]) || (typeof liveCards!=='undefined' && liveCards[defId]) || null; return Math.max(cardBaseLevel(d), Math.min(LIMIT_BREAK_LEVEL, myCardLevels[defId]||0)); }
function bestCopyIdx(id){ const o = copyOrder(id); return o.length ? o[0] : -1; }
function topCopyLevel(id){ const a = myCardCopies[id] || []; let t = -1; a.forEach(c=>{ const L = copyLevel(id, c); if(L > t) t = L; }); return t; }
function meltCard(id, uid){
  const v = meltCardValue(id, uid); if(!v) return null;
  const drop = new Set(disenchantableCopies(id, v.uid));
  myCardCopies[id] = (myCardCopies[id]||[]).filter((x, i)=> !drop.has(i));
  delete myForgeCredit[id]; saveForgeCredit(); { const c = copyByUid(id, v.uid); if(c) delete c.free; } setCopyLevel(id, v.uid, v.base);
  try{ invalidateCardDefs(); }catch(e){}
  grantCurrency('dust', v.dust); if(v.gold) grantCurrency('gold', v.gold); saveCurrencies();
  return v;
}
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
function setTestRule(k, on){
  const s = testRulesStored(); s[k] = !!on; try{ localStorage.setItem('bramblewood_test_rules_v1', JSON.stringify(s)); }catch(e){}
  syncTestRules();
  try{ const r = TEST_RULE_DEFS.find(x=> x.key === k); showToast(`${r ? r.icon + ' ' + r.name : k} (test) ${testRuleOn(k) ? 'on' : 'off'}.`, 'ok'); }catch(e){}
  try{ if(typeof matchState !== 'undefined' && matchState && typeof renderHUD === 'function') renderHUD(); }catch(e){}
}
function isEventCard(d){ return !!(d && (/^event/.test(d.rarity||'') || (d.source && d.source.kind==='event'))); }
function levelUpCostRaw(currentLevel, defId){
  if((currentLevel||0) <= 0 && typeof MATERIA_MOTE !== 'undefined') return {dust: MATERIA_MOTE.dust, gold: MATERIA_MOTE.gold, mote:true};
  const L = Math.max(1, Math.min(9, currentLevel||0)), k = levelCostMult(defId), dust = FORGE_STEP_DUST[L];
  return {dust: Math.round(dust * k), gold: Math.round(dust * 2 / 3 * k)};
}
function noteDuplicateFed(id){ myDupsFed[id] = (myDupsFed[id]|0) + 1; try{ localStorage.setItem(DUPS_FED_KEY, JSON.stringify(myDupsFed)); }catch(e){} }
function openForgeTierEditor(){
  let ov = document.getElementById('forgeTierEditOverlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'forgeTierEditOverlay'; ov.className = 'modal-overlay std-deck-overlay'; document.body.appendChild(ov); }
  const rows = FORGE_TIERS.filter(t=> t.cost).map(t=> `<tr><th scope="row">${t.tier}. ${escapeHtml(t.name)}</th>${['gold','dust','strange','map'].map(k=> `<td><input type="number" min="0" class="w-60" data-ft="${t.tier}" data-k="${k}" value="${k==='gold'||k==='dust' ? t.cost[k] : (t[k]||0)}" aria-label="${escapeAttr(t.name + ' ' + k)}"></td>`).join('')}</tr>`).join('');
  ov.innerHTML = `<div class="modal" role="dialog" aria-labelledby="ftTitle" style="max-width:620px">
    <div class="modal-head-row"><h2 id="ftTitle">🏭 Forge tier prices</h2><button class="modal-close-btn" id="ftClose" aria-label="Close">✕</button></div>
    <div style="overflow-x:auto"><table class="ft-table"><thead><tr><th>Tier</th><th>🪙 Gold</th><th>✨ Dust</th><th>🔮 Strange</th><th>🗺️ Map</th></tr></thead><tbody>${rows}</tbody></table></div>
    <div class="auth-actions"><button type="button" class="btn" id="ftReset">Reset to defaults</button><button type="button" class="btn primary" id="ftSave">Save for everyone</button></div></div>`;
  ov.hidden = false;
  const close = ()=>{ ov.hidden = true; ov.innerHTML = ''; };
  const save = async ed=>{ try{ localStorage.setItem(FORGE_TIER_EDITS_KEY, JSON.stringify(ed)); }catch(e){} applyForgeTierEdits(ed); close(); try{ renderForge(); }catch(e){}
    const ok = await cloudWriteCardOverride('__cfg:forge-tiers', Object.keys(ed).length ? {data:{kind:'forge-tiers', edits: ed}, deleted:false, deleted_snapshot:null} : {data:null, deleted:true, deleted_snapshot:null});
    showToast(ok ? '🏭 Forge prices saved and published.' : '🏭 Forge prices saved in this browser. Sign in as an admin to publish them.', ok ? 'ok' : 'warn'); };
  ov.querySelector('#ftClose').onclick = close;
  ov.querySelector('#ftReset').onclick = ()=> save({});
  ov.querySelector('#ftSave').onclick = ()=>{ const ed = {}; ov.querySelectorAll('[data-ft]').forEach(i=>{ (ed[i.dataset.ft] = ed[i.dataset.ft] || {})[i.dataset.k] = Math.max(0, Math.round(+i.value || 0)); }); save(ed); };
}
function forgeUpgradeHTML(){
  const cur = forgeTierInfo(), next = FORGE_TIERS[cur.tier], c = canUpgradeForge();
  const rarName = k=> ((RARITY_DEFS.find(r=> r.key===k)||{}).label || k);
  return `<div class="forge-upgrade" role="group" aria-label="Forge upgrade">
    ${
''}
    <div class="fu-now" title="${escapeAttr(cur.name + ': tempers to Lv ' + cur.cap + ', cards up to ' + rarName(cur.upTo))}"><b>🏭 Forge</b> <small>Tier ${cur.tier}</small></div>
    ${next ? `<div class="fu-next"><span>Next: <b>${escapeHtml(next.name)}</b>, Lv ${next.cap} and up to ${escapeHtml(rarName(next.upTo))}</span>
      ${c.why === 'map' ? `<span class="fu-gate">🗺️ ${mapLockText(next.map, `Opens at Map ${next.map}`)  }</span>` : ''}
      <button type="button" class="btn small primary" id="forgeUpgradeBtn" ${c.ok ? '' : 'aria-disabled="true"'}>⬆️ Upgrade the Forge${btnCostHTML(Object.assign({}, next.cost, next.metal ? {metal: next.metal} : {})  , next.strange ? [{icon:'🔮', need:next.strange, have:ownedCount('strange-materia'), label:strangeMateriaSourceText()}] : [])}</button></div>` : `<div class="fu-next"><span>Fully upgraded. 🔥</span></div>`}
    ${adminModeEnabled ? `<button type="button" class="btn small ghost" id="forgeTierEditBtn">✏️ Edit tier prices</button>` : ''}
  </div>`;
}
function castleLevelUpCost(L, id){
  const raw = castleLevelUpCostRaw(L, id), out = {blossoms: Math.round(raw.dust * BRAMBLE_COST.blossomsPerDust), dust: Math.round(raw.dust * BRAMBLE_COST.normalShare), gold: Math.round(raw.gold * BRAMBLE_COST.normalShare)};
  if(raw.mats) out.mats = raw.mats; return out;
}
function randomAiDeck(){
  const defs = getCardDefs();
  const pool = getDraftableIds(true).filter(id=>!defs[id].locked);
  if(pool.length===0) return {'otter-centurion':3,'bee-knight':5,'bee-drone':3,'dolphin-knight':3,'caustic-scorpion':3,'ent':1,'yeti':1,'scraper-of-skies':1}  ;
  const shuffled = [...pool].sort(()=>Math.random()-0.5);
  const distinctCount = Math.max(1, Math.min(pool.length, 5 + Math.floor(Math.random()*5)));
  const chosen = shuffled.slice(0, distinctCount);
  const counts = {}; chosen.forEach(id=> counts[id]=0);
  const perCardCap = Math.max(4, Math.ceil(DECK_SIZE/chosen.length));
  let total = 0, guard = 0;
  while(total < DECK_SIZE && guard++ < 2000){
    const id = chosen[Math.floor(Math.random()*chosen.length)];
    if(counts[id] >= perCardCap) continue;
    if(counts[id] >= maxCopiesForRarity(defs[id].rarity) || deckRankBlockFor(counts, id, defs, [])) continue;
    counts[id]++; total++;
  }
  for(let i = 0; total < DECK_SIZE && i < shuffled.length * 4; i++){ const id = shuffled[i % shuffled.length];
    if((counts[id]||0) >= Math.min(perCardCap, maxCopiesForRarity(defs[id].rarity)) || deckRankBlockFor(counts, id, defs, [])) continue; counts[id] = (counts[id]||0) + 1; total++; }
  Object.keys(counts).forEach(id=>{ if(!counts[id]) delete counts[id]; });
  return counts;
}
function deckSizeBadgeHTML(counts){
  const total = deckTotal(counts);
  const ok = total===DECK_SIZE;
  const countHTML = `<b style="color:${ok?'var(--health)':'var(--ink)'}">${escapeHtml(_t('{n}/{max} cards', {n:total, max:DECK_SIZE}))}</b>`;
  const diff = total - DECK_SIZE;
  const warnPillHTML = ok ? ` <span class="deck-size-ok-pill">✓ ${_t('ready to play')}</span>`
    : ` <span class="deck-size-warn-pill">${diff > 0 ? _t('{n} over · take {n} out to play', {n:diff}) : _t('{n} more to play', {n:-diff})}</span>`;
  let rankPill = ''; if(counts === myDeckCounts){ try{ const o = BramblewoodBudget.deckRankOver(counts, getCardDefs(), deckLeaderIds())[0];
    if(o) rankPill = ` <span class="deck-size-warn-pill">${escapeHtml(TX('ui.dr-over-pill', {rank: _t(deckRankLabel(o.rank)), n: o.n, cap: o.cap}))}</span>`; }catch(e){} }
  let copyPill = ''; if(counts === myDeckCounts){ try{ const p = deckCopyProblem(counts); if(p) copyPill = ` <span class="deck-size-warn-pill">${escapeHtml(deckCopyProblemText(p))}</span>`; }catch(e){} }
  return `${countHTML}${warnPillHTML}${rankPill}${copyPill}`;
}
function heroXpToNext(L){ return Math.round(10 + 1.5*L + 0.04*L*L); }
function heroLevelFromXp(xp){ let L = 1, left = xp; while(L < HERO_MAX_LEVEL && left >= heroXpToNext(L)){ left -= heroXpToNext(L); L++; } return {level:L, into:left, need: L < HERO_MAX_LEVEL ? heroXpToNext(L) : 0}; }
function heroPointsForLevel(L){ return (L-1) + 3*Math.floor(L/10); }
function heroSkillDef(key){ return [...PASSIVE_DEFS, ...ACTIVE_PRESETS].find(p=> p.key===key); }
function gemFuse(kind){ if(gemFuseProblem(kind)) return null; if(!socketPay(GEM_FUSE_COST)) return null;
  const st = materiaStore(); st[kind] -= 2; st[kind + '2'] = (st[kind + '2'] || 0) + 1; saveMateria(); return {kind, into: kind + '2'}; }
function publicDeck(counts){ const out = Object.assign({}, counts||{}); delete out[HERO_ID]; return out; }
function deckPreviewPillsHTML(d){
  const defs = getCardDefs();
  const castle = CHARACTER_DEFS[d.characterId] || CHARACTER_DEFS.castle;
  const leader = d.leaderId && defs[d.leaderId];
  const total = deckTotal(d.counts||{});
  return `<div class="deck-preview-pills">
    <span class="deck-pill deck-pill-castle" title="Bramble">${castle?castle.icon:'🏰'} ${escapeHtml(castle?castle.name:'Bramble')}</span>
    <span class="deck-pill deck-pill-leader" title="Leader">👑 ${leader?escapeHtml(leader.name):'No Leader'}</span>
    <span class="deck-pill deck-pill-count ${total===DECK_SIZE?'ok':''}" title="Deck size">🃏 ${total}/${DECK_SIZE}</span>
    <span class="deck-pill deck-pill-level" title="Battle rating: card rarity × level; the leader counts double.">⚔ Rating ${mainDeckLevel(d.counts||{}, d.leaderId)}</span>
  </div>`;
}
function mapParRating(mapNo){ return 12 * Math.pow((400/1.4)/12, (Math.max(1, mapNo) - 1) / 19); }
function mainDeckLevel(counts, leaderId){
  if(copyModelOn()){ const defs = getCardDefs(); let t = 0;
    Object.keys(counts||{}).forEach(id=>{ const n = counts[id]|0, d = defs[String(id).split('~')[0]]; if(n <= 0 || !d) return; const w = ratingWeightOf(d);
      const ls = (myCardCopies[id]||[]).length ? deckCopyLevels(id, n) : null; for(let k = 0; k < n; k++) t += w * ratingLevelFactor(ls ? ls[k] : getCardLevel(id)); });
    if(leaderId && defs[leaderId]) t += 2 * ratingWeightOf(defs[leaderId]) * ratingLevelFactor(getCardLevel(leaderId));
    return Math.max(0, Math.round(t)); }
  return deckLevelFrom(counts, id=> getCardLevel(id), leaderId ? [leaderId] : []);
}
function deckPowerLevel(counts, leaderId){
  if(typeof BramblewoodAutobattle==='undefined') return 0;
  return BramblewoodAutobattle.deckLevelOf(getCardDefs(), counts, id=> Math.max(1, (myCardLevels||{})[id]||0), leaderId ? [leaderId] : []);
}
function clearMyProfile(){ try{ localStorage.removeItem('bramblewood_arena_profile'); }catch(e){} myProfile = null; }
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
function renderPlayerSubTab(body){
  const defs = getCardDefs();
  const archetypes = [...new Set(getDraftableIds().flatMap(id=>archetypesOf(defs[id])))].sort();
  body.innerHTML = `
    <div class="panel deckbuilder-panel">
      ${deckHeroBannerHTML()}
      ${''  }
      <div class="de-deck">
      <div class="deck-count-row"><p class="panel-sub deck-count-line"><span id="myDeckSizeBadge">${deckSizeBadgeHTML(myDeckCounts)}</span></p><button type="button" class="btn small" id="deckSwapBtn">⇄ ${escapeHtml(TX('ui.deck2-suggest'))}</button><button type="button" class="btn small ghost" id="deckAllBtn" aria-pressed="false" aria-label="${escapeAttr(TX('ui.editor-whole-deck'))}" title="${escapeAttr(TX('ui.editor-whole-deck'))}">▾</button>${deckDraftOn ? deckSaveBarHTML() : ''}</div>
      <div class="deck-list-mini" id="myDeckList"></div>
      </div>
      <div class="de-pool">
      <div class="codex-toolbar deck-toolbar">
        <input data-text-filter autocomplete="off" id="deckSearch" type="search" placeholder="🔍 ${escapeAttr(TX('ui.deck2-add-cards'))}" aria-label="${escapeAttr(TX('ui.deck2-add-cards'))}">
        ${cfBarHTML(deckCfState, 'dk', defs)  }
        <select id="deckKindFilter"><option value="">All kinds</option><option>Structure</option><option>Unit</option></select>
        <select id="deckLevelFilter" title="Card level — levels only show while this filter is on"><option value="">Any level</option><option value="1">Lv 1+</option><option value="3">Lv 3+</option><option value="5">Lv 5+</option><option value="10">Lv 10+</option><option value="sort">Sort by level</option></select>
        ${ui35DeckViewBarHTML()  }
        ${neShiftHintHTML()  }
      </div>
      <div class="pool-grid" id="myDeckPool"></div>
      </div>
    </div>
`;
  { const pn = document.getElementById('dkPanel'); if(pn){ pn.prepend(document.getElementById('dkSort'), document.getElementById('dkSortDir')); pn.append(...body.querySelectorAll('#deckKindFilter, #deckLevelFilter, .ui35-view, #neShiftHint')); } }
  stickyControls('camp', ['deckSearch', 'deckKindFilter', 'deckLevelFilter']);
  renderMyDeckPanels();
  wireCardTileFlourish(body);
  body.querySelectorAll('.char-card').forEach(el=> el.addEventListener('click', ()=>{
    myCharacterId = el.getAttribute('data-charid'); saveMyCharacter();
    refreshDeckHeroBanner();
    body.querySelectorAll('.char-card').forEach(c=> c.classList.toggle('selected', c.getAttribute('data-charid')===myCharacterId));
  }));
  cfWire(body, deckCfState, 'dk', ()=>{ deckCfSave(); renderMyDeckPanels(); });
  body.querySelectorAll('[data-ui35-view]').forEach(b=> b.addEventListener('click', ()=>{ ui35SetDeckView(b.getAttribute('data-ui35-view')); body.querySelectorAll('[data-ui35-view]').forEach(x=> x.setAttribute('aria-pressed', String(x.getAttribute('data-ui35-view') === deckCardView))); renderMyDeckPanels(); }));
  document.getElementById('deckSearch').addEventListener('input', renderMyDeckPanels);
  document.getElementById('deckKindFilter').addEventListener('change', renderMyDeckPanels);
  document.getElementById('deckLevelFilter').addEventListener('change', renderMyDeckPanels);
  { const sh = document.getElementById('neShiftHint'); if(sh) sh.addEventListener('click', ()=>{ neShowLimits = !neShowLimits; sh.classList.toggle('is-on', neShowLimits); sh.setAttribute('aria-pressed', neShowLimits); const pool = document.getElementById('myDeckPool'); if(pool) pool.classList.toggle('ne-show-limits', neShowLimits); }); }
  document.getElementById('deckAllBtn').addEventListener('click', e=> e.currentTarget.setAttribute('aria-pressed', document.getElementById('myDeckList').classList.toggle('is-all')));
  document.getElementById('deckSwapBtn').addEventListener('click', ()=> openDeckSwapSheet(null));
  wireDeckTop();
  wireDeckListDrop();
}
function loadGauntletStreak(){ try{ return Number(localStorage.getItem(GAUNTLET_STREAK_KEY))||0; }catch(e){ return 0; } }
function handlePeerAbandoned(){
  const m = matchState;
  if(!m || m.mode!=='liveRanked' || m.over) return;
  showToast(TX('dialog.your-opponent-left-the-match'), 'warn');
  cleanupLiveMatch();
  matchState = null;
  renderPlay();
}
function liveTakeRating(m, r){
  if(m.liveRankAfter) return;
  m.liveRatingDelta = Math.round(r - myRating); myRating = r; saveRatingLocal(); m.liveRankAfter = rankForRating(myRating);
}
function saveAsyncRun(r){ try{ if(r) localStorage.setItem(ASYNC_RUN_KEY, JSON.stringify(r)); else localStorage.removeItem(ASYNC_RUN_KEY); }catch(e){} }
function asyncStagePool(stage){
  const rec = loadAsyncGhosts().filter(g=> g.owner!==myGhostOwnerId());
  return Ghosts.buildStagePool(getCardDefs(), stage, rec, Date.now());
}
function snapshotHash(d){ return String(hashStr(JSON.stringify(d))); }
function sf1ProgressMark(uid, at, score, h){ try{ if(uid && at) localStorage.setItem(SAVEFAST1_PROGRESS_KEY, JSON.stringify({uid, at: String(at), score: Number(score) || 0, h: h || ''})); else localStorage.removeItem(SAVEFAST1_PROGRESS_KEY); }catch(e){} }
function saveNodeShowcase(){ return ensureGroup("admin").then(()=> saveNodeShowcase.apply(this, arguments)); }
function storyStageRun(script){ const out = []; for(const l of (script && script.lines) || []){ if(l.options || l.act || l.goto || l.label) break; out.push(l); } return out; }
async function s1lWhenFree(map, hold){ for(let i = 0; i < 75; i++){ if(currentTab !== 'play' || playSubTab !== 'conquest' || conquestSelectedMap !== map.id) return false; if(hold && hold()) i--; else if(!s1lBusy()) return true; await sleep(400); } return false; }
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
function mapCampfireHTML(){
  return `<span class="map-campfire" style="left:11%; top:16%;" aria-hidden="true"><i class="mcf-glow"></i><b class="mcf-fire">🔥</b><span class="mcf-logs"></span>${Array.from({length:7}, (_, k)=> `<i class="mcf-spark" style="--sx:${(k*13)%22 - 11}px; animation-delay:${(k*0.37).toFixed(2)}s; animation-duration:${(1.6 + (k%3)*0.45).toFixed(2)}s"></i>`).join('')}</span>`;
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
function enterSubMap(id, el, body){
  const sm = CONQUEST_MAPS.find(m=> m.id===id); if(!sm || !isMapUnlocked(sm, loadConquestProgress())) return;
  try{ setDialogueFlag('submap_seen:'+id, true); }catch(e){}
  abandonMapLayoutEdit();
  const mainEl = document.getElementById('conquestMain');
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const go = ()=>{ if(UIP1_JUNGLE_MAPS.has(id)) try{ uip1Zoom('jungle'); }catch(e){}   conquestSelectedMap = id; conquestSelectedNodeKey = null; conquestSubZoom = reduce ? null : 'in'; renderConquestSubTab(body); };
  if(!mainEl || reduce || !mainEl.animate || !el) return go();
  const mr = mainEl.getBoundingClientRect(), r = el.getBoundingClientRect();
  if(!subMapIsDark(sm)){
    const lay = document.getElementById('conquestLayout') || mainEl, lr = lay.getBoundingClientRect();
    try{ SoundKit.mapUnroll(); }catch(e){}
    document.documentElement.classList.add('submap-zooming');
    const za = mapOnlyZoom(lay, 1, SUBMAP_PUSH_ZOOM, r.left + r.width/2 - lr.left, r.top + r.height/2 - lr.top, 480, t=> t*t, true);
    za.onfinish = ()=>{ conquestVeiledMap = id;
      conquestSelectedMap = id; conquestSelectedNodeKey = null; conquestSubZoom = 'grow'; renderConquestSubTab(body); try{ za.cancel(); }catch(e){} };
    setTimeout(()=> document.documentElement.classList.remove('submap-zooming'), 2200);
    return;
  }
  mainEl.style.transformOrigin = `${r.left + r.width/2 - mr.left}px ${r.top + r.height/2 - mr.top}px`;
  try{ SoundKit.mapUnroll(); }catch(e){}
  const vw = window.innerWidth, vh = window.innerHeight, scr = {left:0, top:0, width:vw, height:vh};
  const cx = r.left + r.width/2, cy = r.top + r.height/2;
  const iris = subMapIris(scr, cx, cy);
  const big = 2 * Math.hypot(Math.max(cx, vw-cx), Math.max(cy, vh-cy));
  iris.firstChild.animate([{width:big+'px', height:big+'px'}, {width:'0px', height:'0px'}], {duration:470, easing:'ease-in', fill:'forwards'});
  const a = mainEl.animate([{transform:'none', filter:'none'}, {transform:'scale(5)', filter:'brightness(0)'}], {duration:470, easing:'cubic-bezier(.6,0,.9,.4)', fill:'forwards'});
  a.onfinish = ()=>{ mainEl.style.transformOrigin = ''; go();
    const m2 = document.getElementById('conquestMain'); const nr = m2 ? m2.getBoundingClientRect() : mr;
    const W = window.innerWidth, H = window.innerHeight, ox = nr.left + nr.width/2, oy = nr.top + nr.height/2;
    iris.style.left = '0px'; iris.style.top = '0px'; iris.style.width = W+'px'; iris.style.height = H+'px';
    iris.firstChild.style.left = ox+'px'; iris.firstChild.style.top = oy+'px';
    const big2 = 2 * Math.hypot(Math.max(ox, W-ox), Math.max(oy, H-oy)) * 1.05;
    const o = iris.firstChild.animate([{width:'0px', height:'0px'}, {width:big2+'px', height:big2+'px'}], {duration:600, easing:'cubic-bezier(.4,0,.3,1)', fill:'forwards'});
    o.onfinish = ()=> iris.remove(); setTimeout(()=> iris.remove(), 900);
  };
}
function subMapIsDark(map){ if(!map) return false; if(isCaveSubMap(map) || map.dark || DARK_MAPS.has(map.id)) return true; try{ if(isCaveMap(map)) return true; }catch(e){}
  try{ return map.nodes.some(n=> n.kind !== 'tutorial' && (n.rules || {}).dark); }catch(e){ return false; } }
function fix3MapZeroQuiet(mapId){ try{ return mapId === 'm1' && mapsPassed() >= 10; }catch(e){ return false; } }
function visitCuriosity(key, el){
  const c = MAP_CURIOSITIES.find(x=> x.key === key); if(!c) return;
  if(!mapTapGate(el, 2600)) return;
  if(fix3MapZeroQuiet(c.map)){ try{ fxHook('curioBubble', el); }catch(e){} fix3QuietTip(el, c.icon, c.name, 'seen:' + c.dialogue); return; }
  pzCall('wayCurio', c, el);
}
function leavesRevealToMap(){
  playSubTab = 'conquest'; conquestSelectedMap = 'm1'; conquestSelectedNodeKey = null;
  switchTab('play');
  const cover = document.createElement('div');
  cover.className = 'leaves-cover'; cover.setAttribute('aria-hidden','true');
  const glyphs = ['🌿','🍂','🍁','🌿','🍂','🌱'];
  const rnd = seededRng(20261003);
  let html = '';
  for(let i=0;i<160;i++){ const gx = i%16, gy = Math.floor(i/16); const x = Math.min(99, (gx + rnd())*6.4 - 1), y = Math.min(99, (gy + rnd())*10.4 - 2); html += `<span class="lc-leaf" style="left:${x}%; top:${y}%; font-size:${46 + (i*7)%40}px; transform:rotate(${(i*47)%360}deg)" data-side="${x<50?-1:1}">${glyphs[i%glyphs.length]}</span>`; }
  cover.innerHTML = html;
  document.body.appendChild(cover);
  const done = ()=>{ cover.remove(); Promise.resolve(storyGuideArrive(CONQUEST_MAPS.find(x=> x.id === 'm1'), {now:true})).catch(()=>{}).then(()=> playDialogue('outskirts_reveal', {once:true})); };
  if(!hasGsap()){ setTimeout(done, 400); return; }
  try{ if(SoundKit.shift) SoundKit.shift(); }catch(e){}
  const tl = gsap.timeline({delay:.5, onComplete: done});
  cover.querySelectorAll('.lc-leaf').forEach(l=>{ const side = +l.dataset.side; tl.to(l, {x: side*(window.innerWidth*0.75 + Math.random()*200), y: (Math.random()-.5)*240, rotation: '+=' + (side*(180+Math.random()*240)), duration: 1.3 + Math.random()*.5, ease: 'power3.in'}, Math.random()*.25); });
  tl.to(cover, {backgroundColor: 'rgba(20,40,16,0)', duration: 1.1, ease: 'power2.in'}, .2);
}
function cpuBramblePassive(node, cid){ const m = mapOfNode(node); return !!(m && cid && CPU_BRAMBLE_PASSIVE[m.id] === cid); }
function nodeCastleLevel(node){ if(node && node.castleLevel != null && node.castleLevel !== '') return Math.max(0, Math.min(20, Number(node.castleLevel)||0)); if(baseBrambleHp(node) != null) return 0;   return KIND_CASTLE_LEVEL[baseKind((node && node.kind) || 'skirmish')] || 0; }
function mapFieldsOf(mid, node){ const m = mid && node && MAP_FIELDS_BASE.maps[mid]; return (m && m.fights[node.key]) || null; }
function fieldRowHidden(key){ return fieldRowState(key) === 'unknown' && !(typeof adminModeEnabled !== 'undefined' && adminModeEnabled); }
function volcanoChanceWord(r, key){ const o = volcanoOddsOf(r, 2); if(!o) return ''; return volcanoBand(o[key]) + (r.volcano === 'even' && r[key + 'Chance'] == null ? ', and rising' : ''); }
function fieldGradeName(name, g){ g = Math.round(Number(g) || 1); if(!(g > 1)) return name; return g <= 3 ? TX('ui.tf20-grade-' + g, {name}) : name + ' ' + (['IV', 'V', 'VI'][g - 4] || g); }
function fieldRowQTip(row){ return fieldRowGateTip(row) || (row && row.qTip) || 'Shows what it does once it first happens'; }
function simulateSkirmishVsDeckSeeded(node, deckCounts, playerChar, seed){
  const defs = getCardDefs(), engine = makeSimEngine(defs, seededRng(seed), {recordEvents:false, battleMode: node.battleMode || CONQUEST_DEFAULT_MODE, rules: fightRules(null, node)});
  const sideOf = id=> id===1?'A':'B', stats = {};
  const P = {1: engine.newPlayer(1, deckCounts, playerChar || brambleChar(CHARACTER_DEFS.castle)), 2: engine.newPlayer(2, node.deck||{}, skirmishCastle(node).character)};
  P[2].loopCards = []; applySkirmishSetup(P, node);
  engine.draw(P[1], 3, 'A', stats, null); engine.draw(P[2], 3, 'B', stats, null);
  let over = false, lastSig = null, stalled = 0;
  for(let r = 1; r<=DRAW_ROUND_CAP && !over; r++){
    engine.setSuddenDeath(r >= SUDDEN_DEATH_ROUND, r >= SUDDEN_DEATH_CASTLE_ROUND ? 2 : 1);
    [1,2].forEach(p=>{ P[p].playedThisTurn = false; P[p].discardUsedThisTurn = false; });
    if(r > 1) engine.roundStart(P, r, sideOf, stats, null);
    engine.aiTakeTurn(P, sideOf, 1, stats, null); engine.aiTakeTurn(P, sideOf, 2, stats, null);
    over = engine.resolveCombat(P, sideOf, stats, null, r%2===0 ? 1 : 2); if(over) break;
    const sig = boardSignature(P); stalled = (sig===lastSig && noActionsLeft(P)) ? stalled+1 : 0; lastSig = sig; if(stalled>=2 && r >= STALL_DRAW_FROM_ROUND) break;
    engine.draw(P[1], 1, 'A', stats, null); engine.draw(P[2], 1, 'B', stats, null);
  }
  const a = P[1].hq.hp<=0, b = P[2].hq.hp<=0;
  return {win: over && b && !a, castleLeft: P[1].hq.hp / P[1].hq.maxHp};
}
function simulateSkirmishVsDeck(){ return ensureGroup("admin").then(()=> simulateSkirmishVsDeck.apply(this, arguments)); }
function levelMix(level){
  const L = Math.max(0, Number(level) || 0);
  if(Math.abs(L - Math.round(L)) < 1e-6) return {lo: Math.round(L), hi: Math.round(L), frac: 0};
  let lo = 0, hi = 11; for(const s of LEVEL_STAT_STEPS){ if(s <= L) lo = s; if(s > L){ hi = s; break; } }
  return {lo, hi, frac: (L - lo) / Math.max(1e-9, hi - lo)};
}
function refPartsDeck(parts, base, overlay){
  const out = {};
  (parts || []).forEach(([id, k, level])=>{ const b = base[id]; if(b && isBaseLevelCapped(b) && level > BASE_CARD_LEVEL_CAP) level = BASE_CARD_LEVEL_CAP;
    if(!b || cardBaseLevel(b) >= level || (b.attack == null && b.health == null)){ out[id] = (out[id] || 0) + k; return; }
    const did = id + '@p' + level;
    if(!overlay[did]){ const st = statsAtLevel(b, level), o = Object.assign({}, b, {id: did, derivedFrom: id, attack: st.attack, health: st.health, level, baseLevel: cardBaseLevel(b), locked: false});
      if(b.levelSkills || b.levelBonus || level < 1) o.effects = effectsAtLevel(b, level, b.levelSkills ? null : o.effects);
      overlay[did] = o; }
    out[did] = (out[did] || 0) + k; });
  return out;
}
function bwGate(names, fn, when){ return function(){
  if(names.every(bwDataReady) || (when && !when.apply(this, arguments))) return fn.apply(this, arguments);
  const self = this, a = arguments; return Promise.all(names.map(bwData)).catch(()=>{}).then(()=> fn.apply(self, a)); }; }
function skirmishCurveHTML(){ return ensureGroup("admin").then(()=> skirmishCurveHTML.apply(this, arguments)); }
async function saveArtReview(defId, rejected, reason){
  const raw = rawCardDef(defId); if(!raw) return false;
  applyArtReview(raw, rejected, reason);
  try{ if(typeof editingCard !== 'undefined' && editingCard && editingCard.id === defId) applyArtReview(editingCard, rejected, reason, raw.artReview && raw.artReview.at); }catch(e){}
  await saveCard(raw);
  try{ showToast(TX('ui.ed-art-saved', {name: raw.name || defId}), 'ok'); }catch(e){}
  return true;
}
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
function loadXp(){ try{ const x = JSON.parse(localStorage.getItem(XP_KEY)||'null'); if(x && typeof x.xp==='number') return Object.assign({milestones:[]}, x); }catch(e){} return {xp:0, milestones:[]}; }
function pl2SaveMoments(l){ try{ if(l.length) localStorage.setItem(PL2_MOMENTS_KEY, JSON.stringify(l.slice(-30))); else localStorage.removeItem(PL2_MOMENTS_KEY); }catch(e){} }
function dopaFxLevel(){ const f = fxLevel(); return f === 'none' ? 'none' : reducedMotion() ? 'reduced' : f; }
function flushErrandToasts(){
  const list = Object.values(errandToastPending); errandToastPending = {};
  list.forEach((p, i)=> setTimeout(()=>{ try{
    if(p.v >= p.g) showToast(TX('toast.errand-complete-claim-it-on-the', {title: p.title}), 'ok');
    else showToast(TX('toast.errand', {title: p.title, v: p.v, g: p.g}));
  }catch(e){} }, i * 450));
}
function saveErrands(e){ try{ localStorage.setItem(ERRANDS_KEY, JSON.stringify(e)); }catch(_){} }
function acceptErrand(tid){
  const e = loadErrands(), t = ERRAND_TEMPLATES.find(x=> x.id===tid); if(!t || e.active.length >= ERRANDS_MAX || e.active.some(x=> x.tid===tid)) return false;
  e.offers = e.offers.filter(x=> x.tid !== tid);
  e.active.push({id:'er-' + Date.now().toString(36), tid, who:t.who, counter:t.counter, goal:t.goal, base:(loadLifetimeStats()[t.counter]||0), label:t.label, at:Date.now()});
  saveErrands(e); try{ refreshQuestBadge(); }catch(_){} return true;
}
function questBoardEntrance(board){
  if(!board || reducedMotion() || typeof gsap === 'undefined') return;
  try{ SoundKit.pageTurn(); setTimeout(()=>{ try{ SoundKit.woodKnock(); }catch(e){} }, 300); }catch(e){}
  gsap.fromTo(board, {y: innerHeight*0.6, rotation:-4, scale:.92, opacity:0}, {y:0, rotation:0, scale:1, opacity:1, duration:.55, ease:'back.out(1.4)', clearProps:'transform,opacity'});
  const r = board.getBoundingClientRect();
  for(let i = 0; i < 12; i++){
    const p = document.createElement('div'); p.className = 'qb-paper'; p.setAttribute('aria-hidden', 'true'); document.body.appendChild(p);
    const x0 = r.left + r.width*(0.15 + Math.random()*0.7), y0 = r.top + r.height*(0.25 + Math.random()*0.5);
    const ang = Math.random()*Math.PI*2, dist = 160 + Math.random()*260;
    gsap.set(p, {x:x0, y:y0 + 120, rotation:Math.random()*60 - 30, opacity:0, scale:.6 + Math.random()*.5});
    gsap.timeline({delay:.25 + Math.random()*.25, onComplete:()=> p.remove()})
      .to(p, {opacity:1, duration:.08})
      .to(p, {x:x0 + Math.cos(ang)*dist, y:y0 + Math.sin(ang)*dist*0.6 - 80, rotation:`+=${Math.random()*540 - 270}`, duration:1.1 + Math.random()*.5, ease:'power2.out'}, 0)
      .to(p, {y:`+=${120 + Math.random()*120}`, opacity:0, duration:.7, ease:'power1.in'}, '-=.35');
  }
}
function localDayKey(d){ d = d || new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function pvpStageForRating(r){ const max = Ghosts ? Ghosts.ASYNC.MAX_WINS-1 : 6; return Math.max(0, Math.min(max, Math.round(((r||RANK_MEAN) - 1300) / 70))); }
function loadAsyncMatchState(){
  try{ const raw = localStorage.getItem(ASYNC_MATCH_KEY); return raw ? JSON.parse(raw) : null; }catch(e){ return null; }
}
function renderPracticeSubTab(body){
  if(!body) return;
  const title = TX('ui.sw2-practice'), std = standardFormatOn();
  body.innerHTML = `<div class="ar3-scene map-theme-marena" data-sign="${escapeAttr('🤖 ' + (window.i18 ? i18(title) : title))}">
      <i class="ar2-bunting" aria-hidden="true"></i>
      <h2 class="sr-only">🤖 ${escapeHtml(title)}</h2>
      <section class="ar3-panel ar3-tent" aria-label="${escapeAttr(title)}">
        ${arenaFormatToggleHTML(std)}
        <div class="ar3-modes">
          ${arenaModeTile('startVsAiBtn', '🤖', 'Quick Battle', "You vs the computer, under today's rules · costs no Energy", '', 'is-hero')}
          ${tabOpen('gauntlet') ? arenaModeTile('startGauntletBtn', '🏅', 'Gauntlet', `Win ${GAUNTLET_GOAL} in a row; one loss starts you over`, `<span class="ar3-mode-line">🔥 ${loadGauntletStreak()}/${GAUNTLET_GOAL}</span>`) : ''}
          ${arenaModeTile('startCagedAiBtn', '⛓️', 'Caged Fight', 'Your leader is caged on the enemy board, 4 slots to the right. Break the cage to free it. · vs the computer')}
          ${tabOpen('autobattle') ? arenaModeTile('openAutobattleBtn', '🧩', 'Autobattler', 'Draft a team, then watch it fight') : ''}
        </div>
      </section>
    </div>`;
  arenaWireModes(body, ()=> renderPracticeSubTab(body));
}
function saveAmbushState(st){ try{ localStorage.setItem(AMBUSH_KEY, JSON.stringify(st)); }catch(e){} }
function ambushPopHTML(hb){ return `<div class="ambush-pop-card"><div class="ambush-pop-ico" aria-hidden="true">${hb ? '🐦' : '🦦'}⚔️</div><h3>Ambush!</h3><p>${hb ? 'A Sunfeather war-band drops out of the canopy.' : 'A Rivergate shield-line rises out of the shallows.'}</p><small>Lose, and they run off with some of your Maple Leaves.</small></div>`; }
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
function skirmRefRating(parts){ const defs = getCardDefs(); return (parts || []).reduce((t, p)=>{ const d = defs[String(p[0]).split('~')[0]]; return t + (d ? (p[1] | 0) * ratingWeightOf(d) * ratingLevelFactor(+p[2] || 0) : 0); }, 0); }
function setXrefVs(entId, proId){ let o = {}; try{ o = JSON.parse(localStorage.getItem(XREF_VS_KEY) || '{}') || {}; }catch(e){} o[entId] = proId; try{ localStorage.setItem(XREF_VS_KEY, JSON.stringify(o)); }catch(e){} }
function pl2ProNodeOn(map, key){ if(!map || !PRO_KEY_RE.test(key || '')) return null; const f = findProFight(key); if(!f || f.map.id !== map.id) return null;
  if(f.node.skirm && !(skirmDraw && skirmDraw.key === f.node.key && skirmDraw.choice === skirmYou())){ skirmDrawFor(f.map, f.entry, f.node); const f2 = findProFight(key); return f2 ? f2.node : f.node; }
  return f.node; }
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
function mapTrailDepths(map){
  const idx = {}; map.nodes.forEach((n,i)=>{ idx[n.key] = i; }); const memo = {};
  const dep = i=>{ if(memo[i] != null) return memo[i]; memo[i] = 0; const n = map.nodes[i], rq = (Array.isArray(n.requires) ? n.requires : (i > 0 ? [map.nodes[i-1].key] : [])).map(k=> idx[k]).filter(j=> j != null && j !== i && !map.nodes[j].secret);
    return memo[i] = rq.length ? 1 + Math.max(...rq.map(dep)) : 0; };
  return map.nodes.map((n,i)=> (n.secret || n.jumper || n.ambush || n.kind === 'tutorial' || n.chance > 0) ? -1 : dep(i));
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
function openDungeonsFromKey(){
  if(typeof matchState !== 'undefined' && matchState && !matchState.over) return;
  if(!dailyDungeonsOpen() && !tabOpen('raid')) return;
  if(nav4Of(currentTab) === 'dungeons') return;
  try{ SoundKit.woodKnock(); }catch(e){}
  playSubTab = dailyDungeonsOpen() ? 'dungeons' : 'raid'; try{ exitConquestImmersive(); }catch(e){}
  if(currentTab !== 'play') switchTab('play'); else renderPlay();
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
function gdPrivateOpen(typeId, code, msg){
  gdPrivateClose(); GD.priv = {typeId: typeId || 'hollow', code: gdCodeClean(code)};
  const w = document.createElement('div'); w.className = 'gd-priv'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', TX('ui.up1-private-title'));
  w.innerHTML = `<div class="gd-priv-back" data-gd-priv-x></div><div class="panel gd-priv-box"><button type="button" class="pl2-coop-x" data-gd-priv-x aria-label="✕">✕</button>
    <h3>🔒 ${escapeHtml(TX('ui.up1-private-title'))}</h3><label for="gdPrivCode">${escapeHtml(TX('ui.ar3-code-label'))}</label>
    <div class="gd-priv-row"><input id="gdPrivCode" class="gd-code-in is-hidden" maxlength="7" autocomplete="off" spellcheck="false" placeholder="****-**" value="${escapeAttr(GD.priv.code)}" aria-describedby="gdPrivErr gdPrivHint"><button type="button" class="btn small" id="gdPrivEye" aria-pressed="false" aria-label="${escapeAttr(TX('ui.up1-show-code'))}" title="${escapeAttr(TX('ui.up1-show-code'))}">👁</button></div>
    <p class="gd-priv-hint" id="gdPrivHint">${escapeHtml(TX('ui.up1-code-hint'))}</p><p class="gd-priv-err" id="gdPrivErr" role="alert">${escapeHtml(msg || '')}</p>
    <div class="gd-priv-acts"><button type="button" class="btn primary" id="gdPrivHost" disabled>${escapeHtml(TX('ui.up1-host'))}</button><button type="button" class="btn" id="gdPrivJoin" disabled>${escapeHtml(TX('ui.ar3-join'))}</button></div></div>`;
  document.body.appendChild(w);
  const inp = w.querySelector('#gdPrivCode'), host = w.querySelector('#gdPrivHost'), join = w.querySelector('#gdPrivJoin'), eye = w.querySelector('#gdPrivEye'), err = w.querySelector('#gdPrivErr');
  const sync = ()=>{ const c = gdCodeClean(inp.value); if(inp.value !== c) inp.value = c; GD.priv.code = c; host.disabled = join.disabled = !gdCodeValid(c); if(!msg || inp.dataset.edited) err.textContent = ''; };
  inp.addEventListener('input', ()=>{ inp.dataset.edited = '1'; sync(); }); sync();
  const go = h=>{ const c = gdCodeClean(inp.value); if(!gdCodeValid(c)){ err.textContent = TX('ui.up1-code-bad'); return; } err.textContent = ''; GD.priv.code = c; if(h) gdCreate(false, GD.priv.typeId, c); else gdJoin(c); };
  host.addEventListener('click', ()=> go(true)); join.addEventListener('click', ()=> go(false));
  inp.addEventListener('keydown', e=>{ if(e.key === 'Enter' && !join.disabled){ e.preventDefault(); go(false); } });
  eye.addEventListener('click', ()=>{ const on = inp.classList.toggle('is-hidden') === false; eye.setAttribute('aria-pressed', String(on)); eye.textContent = on ? '🙈' : '👁'; const t = TX(on ? 'ui.up1-hide-code' : 'ui.up1-show-code'); eye.setAttribute('aria-label', t); eye.title = t; });
  w.addEventListener('click', e=>{ if(e.target.closest('[data-gd-priv-x]')){ GD.priv = null; gdPrivateClose(); } });
  setTimeout(()=>{ try{ inp.focus(); }catch(e){} }, 30);
}
function gdStartFloorMatch(T){
  const S = GD.s; if(!S || !T) return;
  if(matchState) endMatch({coopKeep: true, keepResume: true});
  standardMatchActive = true; _stdDefsCache = null;
  { const sd = buildStandardDefs(), ov = CoopM.allOverlays(T.typeId, sd); Object.keys(ov).forEach(id=>{ sd[id] = Object.assign({}, ov[id], {name: gdNameOf(ov[id])}); }); }
  const seat = S.mySeat() != null ? S.mySeat() : 0;
  T.dgStart = T.players[2].hq.maxHp;
  try{ if(T.players[2].character) T.players[2].character.name = gdFloorName(T.floorIdx, T.typeId); }catch(e){}
  storyBeforeFight();
  matchState = {engine: T.W, players: T.players, sideOf: id=> id === 1 ? 'A' : 'B', stats: T.stats, over: false, winner: 0, selectedUid: null, log: [], round: T.round, resolving: false,
    mode: 'coop', active: 1, turnDone: {1: false, 2: false}, awaitingPass: false, deckTotals: {1: CoopM.seatData(T, seat).deck.length + 3, 2: T.players[2].deck.length + 3}, speedMult: 1,
    battleMode: 'open', leaderDefId: null, leaderUid: T.leaderUids[seat] != null ? T.leaderUids[seat] : null, raidRoundCap: T.cap, coopRoundOffset: (T.partStart || 1) - 1  , opponentName: gdFloorName(T.floorIdx, T.typeId),
    aiLevel: T.aiLevel, playRows: 'any', standard: true, enemyBehaviour: null, coop: {T, seat, origins: {}}};
  lastBoardSig = {1: null, 2: null}; knownBoardUids = new Set();
  if(!(T.floorIdx > 0) && !(T.round > 1)) try{ uip1Zoom('skull'); }catch(e){}
  GD.phase = 'fight'; gdHide(); gdRewardsClose(); GD.turnAt = performance.now(); centreFieldInFs._gdN = 0;
  try{ if(currentTab !== 'play') switchTab('play'); }catch(e){}
  renderPlay(); gdRenderCoopBar();
  dungeon1PartBanner(T);
}
function gdPendingUid(m, uid){ const S = GD.s; return !!(m && m.coop && S && Object.values(S.pending).some(p=> p.uid === uid)); }
function worldDungeonStopsHTML(maps, pts, narrow, progress, firstLocked){
  const admin = typeof adminModeEnabled !== 'undefined' && adminModeEnabled;
  return DAILY_DUNGEONS.filter(dd=> dd.mapId).map(dd=>{
    const map = CONQUEST_MAPS.find(m=> m.id === dd.mapId); if(!map) return '';
    const open = !map.preview && isMapUnlocked(map, progress);
    if(!open && !admin) return '';
    const i = maps.findIndex(m=> m.id === map.parent); if(i < 0) return '';
    const p = pts[i], wx = p.x <= 50 ? Math.min(88, p.x + 48) : Math.max(12, p.x - 48), x = narrow ? (p.x < 50 ? 86 : 14) : wx, y = p.y + (narrow ? -60 : -Math.round(Math.max(0, 48 - Math.abs(wx - p.x)) * 2.5));
    const f = dungeonFloorProgress(map, progress), here = map.id === conquestSelectedMap, go = open || admin;
    const note = open ? ` · floor ${Math.min(f.total, f.done + 1)}/${f.total}` : map.preview ? ' · 🛠️ admin preview' : ' · 🛠️ locked for players';
    return `<svg class="world-branch" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style="top:${Math.min(p.y, y)}px; height:${Math.max(2, Math.abs(p.y - y))}px"><line x1="${p.x}" y1="${p.y <= y ? 0 : 100}" x2="${x}" y2="${p.y <= y ? 100 : 0}"/></svg>
      <div class="world-stop is-side is-dungeon map-theme-${map.id} ${open ? '' : 'is-locked is-admin-mark'} ${here ? 'is-here' : ''}" style="left:${x}%; top:${y}px">
        <button type="button" class="world-diamond" ${go ? `data-world-map="${map.id}"` : 'disabled'} title="${escapeAttr(map.name + ' (' + TX('ui.ui6-dailies') + ')')}" aria-label="${escapeAttr((open ? '' : 'Admin, locked for players: ') + map.name + ' (' + TX('ui.ui6-dailies') + ')')}">${compassDiamondSVG(map.id, !open)}<span class="wd-ico">${map.icon}</span><span class="wd-tag" aria-hidden="true">🗝️</span></button>
        <div class="world-card"><div class="wc-name">${escapeHtml(map.name)}</div><div class="wc-sub">🗝️ ${escapeHtml(TX('ui.ui6-dailies'))}${note}</div></div>
      </div>`;
  }).join('');
}
function cqBarPlace(mainEl, row){
  if(!row.isConnected) return;
  const rect = q=>{ const e = document.querySelector(q), r = e && e.getClientRects()[0]; return r && r.height && r.top < 240 ? r : null; };
  const lay = mainEl.parentElement, n5 = rect('#n5Ctrls'), ctr = n5 || rect('.topbar-wrap'), wide = innerWidth >= 900 && !!n5;
  const left = lay.offsetLeft + 10, right = wide ? n5.left - 12 : lay.offsetLeft + lay.offsetWidth - 10;
  Object.assign(row.style, {left: left + 'px', width: Math.max(0, right - left) + 'px', top: (wide ? 6 : (ctr ? ctr.bottom : 0) + 6) + 'px'});
  row.classList.toggle('is-tight', wide && right - left < 500);
  mainEl.style.setProperty('--cq-head', Math.round(Math.max(row.getBoundingClientRect().bottom - mainEl.getBoundingClientRect().top, wide ? 52 : 0) + 8) + 'px');
}
function renderConquestWorld(mainEl, body, progress){
  const maps = mainConquestMaps();
  const narrow = (mainEl.clientWidth || innerWidth) < 600;
  const lanes = narrow ? [30, 70] : [50, 74, 50, 26];
  const ROW = narrow ? 132 : 168;
  const TOP = 200;
  const WM_BREAKS = [21, 41].filter(b=> maps.length > b), GAP = ROW, tierOf = i=> i > 40 ? 3 : i >= 21 ? 2 : 1, shift = i=> GAP * WM_BREAKS.filter(b=> i >= b).length;
  const pts = maps.map((m,i)=> ({x: lanes[i % lanes.length], y: TOP + i*ROW + shift(i)}));
  const h = TOP + (maps.length-1)*ROW + shift(maps.length - 1) + 110;
  const seg = (q, p)=>{ const my = (q.y + p.y)/2; return ` C ${q.x} ${my}, ${p.x} ${my}, ${p.x} ${p.y}`; };
  let d = '', d2 = '';
  pts.forEach((p,i)=>{ if(!i){ d = `M 50 110 C 50 ${(110 + p.y)/2}, ${p.x} ${(110 + p.y)/2}, ${p.x} ${p.y}`; return; } const q = pts[i-1], brk = WM_BREAKS.includes(i), cur = i < WM_BREAKS[0] ? 'd' : 'd2';
    if(!brk){ if(cur === 'd') d += seg(q, p); else d2 += seg(q, p); return; }
    const xs = narrow ? [12, 56, 14, 52] : [12, 60, 16, 64, 22], via = xs.map((x, k)=> ({x, y: q.y + (p.y - q.y) * (k + 1) / (xs.length + 1)}));
    if(i === WM_BREAKS[0]) d2 = `M ${q.x} ${q.y}`; let a = q; via.concat([p]).forEach(b=>{ d2 += seg(a, b); a = b; }); });
  const firstLocked = maps.findIndex(m=> !isMapUnlocked(m, progress));
  mainEl.className = 'conquest-main conquest-world';
  mainEl.innerHTML = `<button type="button" class="conquest-fs-btn" id="conquestFsBtn" aria-label="${document.body.classList.contains('conquest-immersive') ? 'Exit full screen' : 'Full-screen map'}">${document.body.classList.contains('conquest-immersive') ? '✕' : '⛶'}</button>
    <div class="conquest-scrim conquest-headline"><h3>🧭 The World</h3><p class="panel-sub">Every map at once. Pick a diamond to travel there.</p><div class="world-band tier-1"><span>${escapeHtml(TX('ui.wm1-tier1'))}</span></div></div>
    <div class="world-atlas" style="height:${h}px">
      <svg class="world-trail" viewBox="0 0 100 ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" />${d2 ? `<path class="tier-2" d="${d2}" />` : ''}</svg>
      <button type="button" class="world-home" id="worldHomeBtn" style="left:50%; top:70px" title="Back to Home" aria-label="Back to Home"><svg class="wh-compass" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="rgba(20,14,8,.35)" stroke="#e9c46a" stroke-width="2"/><polygon points="50,4 57,43 96,50 57,57 50,96 43,57 4,50 43,43" fill="rgba(255,240,200,.25)" stroke="#e9c46a" stroke-width="1.5"/><polygon points="50,20 54,46 80,50 54,54 50,80 46,54 20,50 46,46" fill="rgba(233,196,106,.35)"/><text x="50" y="13" text-anchor="middle" font-size="9" font-weight="800" fill="#f3e3bf">N</text></svg><span class="wh-nut">🌰</span><span class="wh-label">Home</span></button>
      ${maps.map((m,i)=>{
        const open = isMapUnlocked(m, progress);
        const hidden = !open && i > firstLocked;
        const here = m.id===conquestSelectedMap;
        return `<div class="world-stop tier-${tierOf(i)} map-theme-${m.id} ${open?'':'is-locked'} ${hidden?'is-fog':''} ${here?'is-here':''} ${(pts[i].x>60 || (pts[i].x===50 && i%4===2))?'label-left':''}" data-stop="${i}" style="left:${pts[i].x}%; top:${pts[i].y}px">
          <button type="button" class="world-diamond" ${open?`data-world-map="${m.id}"`:'disabled'} aria-label="${escapeAttr(TX('ui.mapsk-map', {n: i}) + ' · ' + (open?'':'Locked: ') + (hidden?'Unknown map':m.name))}">
            ${compassDiamondSVG(m.id, !open)}<span class="wd-ico">${open ? m.icon : (hidden ? '❔' : '🔒')}</span><b class="wd-num" aria-hidden="true">${i}</b>
          </button>
          <div class="world-card" data-lazy="${i}"></div>
        </div>`;
      }).join('')}
      ${worldDungeonStopsHTML(maps, pts, narrow, progress, firstLocked)}
    </div>`;
  const fb = document.getElementById('conquestFsBtn'); if(fb) fb.onclick = ()=> toggleConquestImmersive(body);
  { const hb = document.getElementById('worldHomeBtn'); if(hb) hb.onclick = ()=>{ try{ SoundKit.woodKnock(); }catch(e){} exitConquestImmersive(); switchTab('home'); }; }
  mainEl.querySelectorAll('[data-world-map]').forEach(b=> b.addEventListener('click', ()=>{
    const id = b.dataset.worldMap;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const go = ()=>{ conquestWorldView = false; conquestSelectedMap = id; conquestSelectedNodeKey = null; conquestZoomIn = !reduce; renderConquestSubTab(body); };
    if(reduce){ go(); return; }
    const r = b.getBoundingClientRect(), mr = mainEl.getBoundingClientRect();
    mainEl.style.transformOrigin = `${r.left + r.width/2 - mr.left}px ${r.top + r.height/2 - mr.top + mainEl.scrollTop}px`;
    mainEl.classList.add('world-zoom-out'); setTimeout(go, 260);
  }));
  const fill = el=>{
    const i = +el.dataset.lazy, m = maps[i]; if(el.dataset.filled) return; el.dataset.filled = '1';
    const open = isMapUnlocked(m, progress);
    if(!open){ const mn = `<div class="wc-num">${escapeHtml(TX('ui.mapsk-map', {n: i}))}</div>`;
      el.innerHTML = i > firstLocked ? `${mn}<div class="wc-name">Uncharted</div>` : `${mn}<div class="wc-name">${escapeHtml(m.name)}</div><div class="wc-sub">🔒 Clear the map before it</div>`; return; }
    const fightable = m.nodes.filter(n=> n.kind!=='raidboss' && n.kind!=='tutorial');
    const doneN = fightable.filter(n=> progress.completed.includes(conquestNodeId(m.id, n.key))).length;
    el.innerHTML = `<div class="wc-num">${escapeHtml(TX('ui.mapsk-map', {n: i}))  }</div><div class="wc-name">${escapeHtml(m.name)}</div>
      <div class="wc-bar"><span style="width:${fightable.length ? Math.round(100*doneN/fightable.length) : 0}%"></span></div>
      <div class="wc-sub">${doneN===fightable.length ? '✓ Cleared' : `${doneN}/${fightable.length} cleared`}${m.id===conquestSelectedMap ? ' · you are here' : ''}</div>`;
  };
  const cards = [...mainEl.querySelectorAll('[data-lazy]')];
  if('IntersectionObserver' in window){
    const io = new IntersectionObserver(es=> es.forEach(e=>{ if(e.isIntersecting){ fill(e.target); io.unobserve(e.target); } }), {root: mainEl.scrollHeight > mainEl.clientHeight ? mainEl : null, rootMargin: '200px 0px'});
    cards.forEach(c=> io.observe(c));
  } else cards.forEach(fill);
  const here = mainEl.querySelector('.world-stop.is-here');
  if(here) requestAnimationFrame(()=>{ const sc = mainEl.scrollHeight > mainEl.clientHeight ? mainEl : null; const top = here.offsetTop - 160; if(sc) sc.scrollTop = Math.max(0, top); else here.scrollIntoView({block:'center'}); });
  cqMapPillMount(mainEl, '🧭 ' + _t('World'));
  fxHook('mapWorldShown', mainEl);
}
function nodeIsEliteForRank(node){ const k = baseKind((node && node.kind) || 'skirmish'); return k === 'elite' || k === 'boss' || k === 'raidboss' || k === 'finalboss'; }
function cardRewardIsChallenge(mapId, node, cardId){
  const d = cardId ? getCardDefs()[cardId] : null, s = d && d.source;
  return !!(s && s.kind === 'map' && s.challenge === true && node && s.id === mapId && s.node === node.key);
}
function markCardRewardGot(nid, ids){ try{ const o = cardRewardGotMap(); o[nid] = [...new Set((o[nid] || []).concat(ids))]; localStorage.setItem(CARD_REWARD_GOT_KEY, JSON.stringify(o)); }catch(e){} }
function markRaidCompleted(def){ const d = raidAutoDone(); if(!def || d[def.id]) return false; d[def.id] = Date.now(); try{ localStorage.setItem(RAID_AUTO_KEY, JSON.stringify(d)); }catch(e){} return true; }
function raidRewardCardHTML(id, from){
  const c = raidRewardCardInfo(id, from); if(!c) return '';
  return `<button type="button" class="rw3-card" data-rw3-card="${escapeAttr(id)}" aria-label="${escapeAttr(c.aria + '. ' + c.tip)}" title="${escapeAttr(c.tip)}">`
    + `<span class="rw3-tile">${cardTileHTML(c.d, {inPlay:true})}</span>`
    + `<span class="rw3-txt"><b class="rw3-name">${escapeHtml(c.name)}</b><span class="rw3-rarity"><i style="background:${escapeAttr(c.color)}" aria-hidden="true"></i>${escapeHtml(c.rarity)}</span><span class="rw3-from">🃏 ${escapeHtml(c.fromLabel)}</span></span></button>`;
}
function guildScaledBramble(hp, stagePct){
  let g = 0; try{ g = guildBrambleHpPct(); }catch(e){ g = 0; }
  return (typeof BramblewoodGuild !== 'undefined') ? BramblewoodGuild.scaleBramble(hp, stagePct, g) : RaidM.scaleCastle(hp, stagePct);
}
function raidLeaderCapOf(def){ const n = Math.round(Number(def && def.leaderCostCap) || 0); return n > 0 ? n : 0; }
function raidBrambleAbilityLines(attacks){
  return (attacks || []).map(a=>{ const v = {name: a.name || (a.pattern === 'frontRow' ? 'Tail Sweep' : 'Tentacle Smack'), every: Math.max(1, a.every || 1), dmg: raidAtkDmgText(a)};
    return a.pattern === 'column' ? TX('ui.u3-smack-desc', {name: v.name, every: v.every, dmg: v.dmg}) : a.pattern === 'frontRow' ? TX('ui.u3-sweep-desc', {name: v.name, every: v.every, dmg: v.dmg}) : a.pattern === 'single' ? TX('ui.eq2-strike-desc', {name: v.name, every: v.every, dmg: v.dmg})   : ''; }).filter(Boolean);
}
function raidBrambleAbsHTML(lines, notes){
  return lines.length ? `<ul class="u3-bramble-abs">${lines.map((t, i)=> `<li>${/^Tail/.test(t) ? '🌊' : '🦑'} ${escapeHtml(t)}${notes && notes[i] ? ` <small>(${escapeHtml(notes[i])})</small>` : ''}</li>`).join('')}</ul>` : '';
}
function raidReplayReserveSpawn(m, pid, p, ev, from){
  const rows = m && m.replayReserve && m.replayReserve[pid], r = +p.row, sl = +p.slot, u = p.uid;
  if(!rows || !rows[r - 1] || !Number.isInteger(sl) || u == null) return null;
  rows[r - 1][sl] = u;
  if(!m.replayCards) m.replayCards = {};
  if(!m.replayCards[u]){
    let live = null; ((m.players[pid] || {}).reserve || []).forEach(rw=> Object.keys(rw).forEach(k=>{ if(rw[k] && String(rw[k].uid) === String(u)) live = rw[k]; }));
    if(!live){ const d = getCardDefs()[(ev && ev.defId)] || {};
      live = {uid: u, defId: ev && ev.defId, slot: sl, atk: d.attack || 0, baseAtk: d.attack || 0, hp: d.health || 1, maxHp: d.health || 1, wait: d.wait || 0, effects: d.effects || {}}; }
    m.replayCards[u] = Object.assign({}, live, {slot: sl, reserveCard: live}); (m._replayResUids = m._replayResUids || []).push(u);
  }
  if(typeof document === 'undefined') return null;
  const rowEl = document.querySelector(`#battlefieldInner .reserve-row[data-respid="${pid}"][data-resrow="${r}"]`); if(!rowEl) return null;
  const range = m._slotRange || 0, cells = rowEl.querySelectorAll(':scope > .board-card'), i = sl + range;
  if(!range || cells.length !== 2 * range + 1 || i < 0 || i >= cells.length) return null;
  const rc = m.replayCards[u], c = Object.assign({}, rc.reserveCard || rc, {hp: rc.hp, maxHp: rc.maxHp, atk: rc.atk, slot: sl});
  const tmp = document.createElement('div'); tmp.innerHTML = boardCardHTML(c, getCardDefs(), {pid, extraClass: 'is-reserve'});
  const el = tmp.firstElementChild; if(!el) return null;
  cells[i].replaceWith(el); try{ knownBoardUids.add(String(u)); }catch(e){} try{ applySkinClasses(el); }catch(e){}
  try{ window.__bwRowSpawns = (window.__bwRowSpawns || 0) + 1; }catch(e){}
  const lvl = (typeof fxLevel === 'function') ? fxLevel() : 'high';
  if(from && hasGsap() && !reducedMotion() && lvl !== 'none' && lvl !== 'low'){ const er = el.getBoundingClientRect();
    if(er.width) gsap.from(el, {x: from.x - (er.left + er.width / 2), y: from.y - (er.top + er.height / 2), scale: .45, opacity: 0, rotation: from.rotate || 0, duration: .38, ease: 'back.out(1.5)', clearProps: 'transform,opacity'}); }
  return el;
}
function raidSmackRoll(m, round, i, salt){
  const s = ((Number(m && m.raidSeed) >>> 0) ^ Math.imul((round|0) + 1, 0x9E3779B1) ^ Math.imul((i|0) + 1, 0x85EBCA77) ^ Math.imul(salt|0, 0xC2B2AE3D)) >>> 0;
  return seededRng(s)();
}
function tutorialRewards2(pick, forGrant){ if(TUTORIAL_FACTION_REWARDS) return tutorialFactionRewards(2, forGrant);
  const r = tutorialRewards2Cfg(); return (r[pick] || r.both || []).filter(id=> getCardDefs()[id]); }
function countsFromIds(ids, copies){ const c={}; ids.forEach(id=> c[id]=(c[id]||0)+copies); return c; }
function eggChoiceDialog(id, uid){
  return new Promise(resolve=>{
    const defs = getCardDefs(), d = defs[id] || {}, c = copyByUid(id, uid), lv = c ? copyLevel(id, c) : 0, pool = eggHatchPool(d);
    const fixed = d.hatchInto && d.hatchInto.defId ? defs[d.hatchInto.defId] : null;
    const adult = fixed ? fixed.name : TX('ui.egg-choice-random', {kind: (()=>{ try{ return eggKindLabel(d); }catch(e){ return ''; } })()});
    const title = TX('ui.egg-choice-title'), body = pool.length ? TX('ui.egg-choice-body', {name: d.name || id, lv, adult}) : TX('ui.egg-choice-body-nohatch', {name: d.name || id, lv});
    let tile = ''; try{ tile = cardTileHTML(d, {size:'full'}); }catch(e){}
    const ov = document.createElement('div'); ov.className = 'modal-overlay bw-text-dialog egg-choice-ov';
    ov.innerHTML = `<div class="egg-choice-bg" aria-hidden="true">${tile}</div><div class="modal egg-choice-modal" role="alertdialog" aria-modal="true" aria-label="${escapeAttr(title)}">
      <div class="modal-head-row"><h2>🥚 ${escapeHtml(title)}</h2></div>
      <p class="panel-sub">${escapeHtml(body)}</p>
      <div class="modal-actions"><button type="button" class="btn ghost" data-k="stay">${escapeHtml(TX('ui.egg-choice-stay'))}</button>${pool.length ? `<button type="button" class="btn primary" data-k="hatch">🐣 ${escapeHtml(TX('ui.egg-choice-hatch'))}</button>` : ''}</div></div>`;
    document.body.appendChild(ov);
    const done = k=>{ ov.remove(); resolve(k); };
    ov.querySelectorAll('[data-k]').forEach(b=> b.onclick = ()=> done(b.dataset.k));
    ov.onkeydown = e=>{ if(e.key === 'Escape'){ e.stopPropagation(); done('stay'); } };
    setTimeout(()=>{ try{ (ov.querySelector('.btn.primary') || ov.querySelector('button')).focus(); }catch(e){} }, 30);
  });
}
function tutorialWinLossSubtitleHTML(m){
  const stage = m.tutorialStage || 1;
  const meta = TUTORIAL_STAGE_META[stage] || TUTORIAL_STAGE_META[1];
  if(m.winner!==1) return `<p class="splash-sub">${TX('results.you-lost-this-one-nothing-is', {v1: stage >= 2 ? ' (part 2)' : ''})}</p>`;
  if(stage === 1) return `<p class="splash-sub">${loadTutorialDone() ? TX('results.nicely-done') : TX('results.your-first-deck-is-waiting-part')}</p>`;
  if(m.winner===1 && stage>=TUTORIAL_STAGE_COUNT){
    const defs = getCardDefs();
    const pick = m.tutorialFaction || loadFactionChoice() || 'both';
    const rewardIds = [];
    if(pick==='otters' || pick==='both') rewardIds.push('river-warden');
    if(pick==='hummingbirds' || pick==='both') rewardIds.push('sunspire-envoy');
    rewardIds.push('rabbit-kit');
    if(loadTutorial2Done() && !m.tutorialFirstPart2) return `<p class="splash-sub">${TX('results.nicely-done-that-was-a-replay')}</p>`;
    return `<p class="splash-sub">${TX('results.that-s-everything-the-training-wheels')}</p>`;
  }
  return `<p class="splash-sub">${meta.title} — ${meta.teaches}${m.winner===1?'':`. ${meta.lesson}`}</p>`;
}
function roadEnemyLevel(node){ return Math.round(roadEnemyLevelExact(node)); }
function expV4Side(x, round){ return {v: BramblewoodRogue.ROUND_V, round, army: Object.assign({}, x.army || {}), patches: x.patches || {}, relics: x.relics || [], field: x.field || [], fx: x.fx || [],
  br: x.br || {}, hp: Number.isFinite(x.hp) ? x.hp : BramblewoodRogue.EX.HP, maxHp: Number.isFinite(x.maxHp) ? x.maxHp : BramblewoodRogue.EX.HP, rest: x.rest | 0, twist: x.twist || null, leader: x.leader || null, boons: [], levels: {}}; }
function expeditionFacts(m){
  const ev = []; ((m.rogue && m.rogue.dl) || []).forEach(([side, r])=> ev.push({type: 'roundStart', round: r}, {type: 'death', side}));
  ev.push({type: 'roundStart', round: m.round | 0});
  Object.keys(m.stats || {}).forEach(k=>{ const s = m.stats[k]; if(s && s.side === 'A') for(let i = 0; i < (s.played | 0); i++) ev.push({type: 'play', side: 'A'}); });
  const P = m.players[1], alive = [...P.row.left, ...P.row.center, ...P.row.right].filter(c=> c && !c.gap && c.kind !== 'hq' && (c.hp == null || c.hp > 0)).length;
  return BramblewoodRogue.fightFacts(ev, 'A', {alive, hqLost: Math.max(0, P.hq.maxHp - Math.max(0, P.hq.hp))});
}
function peopleOfCard(d){
  const out = new Set();
  (d.archetypes||[]).forEach(a=>{ const p = PEOPLE_OF_ARCHETYPE[a]; if(p) out.add(p); });
  if(!out.size){ const hit = PEOPLE_NAME_HINTS.find(([, re])=> re.test(d.id||'')); if(hit) out.add(hit[0]); }
  return out;
}
function rv1TileHTML(e, kind, defs, secKey){
  rvTileEntries.set(secKey + '|' + e.id + '|' + kind, e);
  const mark = kind === 'cut' ? '✂' : '';
  const btn = kind === 'chosen' ? [TX('ui.rv1-act-cut'), 'cut'] : [TX('ui.rv1-act-keep'), 'keep'];
  const dd = defs[e.id], pt = dd ? basicPackTierOf(dd) : 0;
  const baby = ui13IsBaby(e.id, defs), unlikely = e.flag === 'unlikely';
  const pills = (kind === 'cut' ? lf2CutPillHTML(e, secKey)   : '') + rv2TagsOf(e, baby, ux8IsStarter(e.id, defs)).map(([k, txt, tip])=> `<b class="rv2-pill is-${k}"${tip ? ` title="${escapeAttr(tip)}"` : ''}>${escapeHtml(txt)}</b>`).join('') + (pt && !(!adminModeEnabled && isCardHiddenForPlayer(dd)) ? `<b class="rv2-pill is-pack" title="${escapeAttr(packTierName(pt) || TX('ui.rw5-where-pack-later'))}">📦 ${escapeHtml(TX('ui.pk1-in-pack', {n: pt}))}</b>` : '');
  const fl = !!rvFlips[rvFlipTop + '|' + secKey + '|' + e.id];
  return `<span class="rv1-tile is-${kind}${fl ? ' is-flipped' : ''}${baby ? ' is-baby' : ''}${unlikely ? ' is-unlikely' : ''}" data-rv-id="${escapeAttr(e.id)}" data-rv-sec="${escapeAttr(secKey)}" data-rv-kind="${kind}" data-rv-carried="${rv2IsCarried(e) ? 1 : 0}" data-rv-baby="${baby ? 1 : 0}" data-rv-unlikely="${unlikely ? 1 : 0}">`
    + (mark ? `<i class="rv1-mark" aria-hidden="true">${mark}</i>` : '') + vis4MapCardTilesHTML([e.id], defs, {packs: true, large: true, power: true, why: e.why || ''})
    + `<span class="rv2-pills">${pills}</span>`
    + `<span class="ui13-acts"><button type="button" class="rv1-act" data-rv-act="${btn[1]}" aria-pressed="${fl ? 'true' : 'false'}" title="${escapeAttr(TX('ui.lf2-picks-note'))}" aria-label="${escapeAttr(TX('ui.lf2-picks-note'))}">${escapeHtml(fl ? TX('ui.rv1-undo') : btn[0])}</button></span></span>`;
}
function ui28SkillMeet(r, defs, n, lv){
  let met = false, minLvl = Infinity;
  const keysOf = typeof ux8CardSkillKeys === 'function' ? ux8CardSkillKeys : ui18CardSkillKeys, baseOf = d=> Math.max(typeof cardBaseLevel === 'function' ? cardBaseLevel(d) : 0, lv || 0);
  (r.ids || []).forEach(id=>{ const d = defs[id]; if(!d) return; const x = keysOf(d).find(q=> q.key === r.key); if(!x) return;
    if(x.lvl > baseOf(d)) minLvl = Math.min(minLvl, x.lvl); else if(!ui28SkillHiddenOnMap(r.key, d, n)) met = true; });
  return {met, lvl: Number.isFinite(minLvl) ? minLvl : 0};
}
function ui34PseudoDef(key){
  const s = ui34StatusId(key); if(!s) return null;
  const st = (typeof ENG36_STATUS_LIST !== 'undefined' && ENG36_STATUS_LIST[s]) || {}, name = TX('ui.eng36-st-' + s);
  return {key, label: TX('ui.ui34-resist-of', {name}), icon: st.icon || '🛡️', text: TX('ui.ui34-resist-text', {name})};
}
function ui34CounterTileHTML(r, defs, kw, tipA, sp){
  const p = ui34StatusId(r.key) ? null : skillDefOf(r.key), ps = p ? null : ui34PseudoDef(r.key); if(!p && !ps) return '';
  const label = p ? p.label : ps.label, ico = p ? ((typeof SKILL_ICON !== 'undefined' && SKILL_ICON[r.key]) || '•') : ps.icon;
  let text = ps ? ps.text : ''; if(p) try{ text = ui19McSkillText({key: r.key, fx: {[r.key]: true}}); }catch(e){}
  const names = [...r.cards].map(id=> (defs[id] && defs[id].name) || id), shown = names.slice(0, 6).join(', ') + (names.length > 6 ? ' +' + (names.length - 6) : '');
  const seen = new Set(), why = []; r.pairs.forEach(x=>{ if(seen.has(x.threat) || why.length >= 4) return; seen.add(x.threat); let tl = x.threat; try{ tl = skillDefOf(x.threat).label || tl; }catch(e){}
    why.push(tl + ': ' + x.why + (x.unc ? ' (' + TX('ui.ui34-unsure') + ')' : '')); });
  const ctx = TX('ui.ui34-counter-ctx', {n: names.length, cards: shown}) + ' - ' + why.join(' | ') + (seen.size < r.threats.size ? ' | +' + (r.threats.size - seen.size) : '');
  return `<li class="ui19-sk is-counter" data-ui34-counter="${escapeAttr(r.key)}" ${tipA(r.key, label, text, ctx)}><span class="ui19-sk-ico" aria-hidden="true">${escapeHtml(ico)}</span><span class="ui19-sk-main"><b>${escapeHtml(label)}</b> <i class="ui35-pill is-counter" title="${escapeAttr(TX('ui.ui35-pill-counter-tip'))}">${escapeHtml(TX('ui.ui35-pill-counter'))}</i>${r.key === kw ? ` <i class="ui35-pill is-intro" title="${escapeAttr(TX('ui.uiq2-pill-intro-tip'))}">${escapeHtml(TX('ui.uiq2-pill-intro'))}</i>` : ''}<i class="ui34-cn" title="${escapeAttr(TX('ui.ui34-cn-tip', {n: names.length}))}">${names.length}</i>${typeof sp === 'function' ? sp(r.key) : ''}</span></li>`;
}
function ui47IsAdminAdded(top, id){ return ui47AdminOf(top).includes(id); }
function rw3GeneralIds(defs){ return Object.keys(defs).filter(id=>{ const d = defs[id]; return !d.derivedFrom && rw3IsBaby(d) && copiesOwned(id) < rw3Want(d); }); }
function ui29SrcHTML(id){
  const s = (ui29Plan().sources || {})[id]; if(!s) return '';
  const now = Array.isArray(s) ? s[0] : s, pr = Array.isArray(s) ? s[1] : null;
  const lab = k=> ({pack: TX('ui.ui29-src-pack'), 'pack-unique': TX('ui.ui29-src-pack-unique'), 'skirmish-unique': TX('ui.ui29-src-skirmish-unique'), achievement: TX('ui.ui29-src-achievement'), starter: TX('ui.ui29-src-starter'), base: TX('ui.ui29-src-base'), faction: TX('ui.ui29-src-faction'), reward: TX('ui.ui29-src-reward'), special: TX('ui.ui29-src-special'), none: TX('ui.ui29-src-none')})[k] || k;
  const tip = pr ? TX('ui.ui29-src-tip2', {now: lab(now), proposed: lab(pr)}) : TX('ui.ui29-src-tip', {now: lab(now)});
  return `<b class="rv2-pill ui29-src is-${escapeAttr(String(pr || now).replace(/[^a-z-]/g, ''))}" title="${escapeAttr(tip)}" data-ui29-src="${escapeAttr(now)}"${pr ? ` data-ui29-src-proposed="${escapeAttr(pr)}"` : ''}>${escapeHtml(pr ? lab(now) + ' → ' + lab(pr) : lab(now))}</b>`;
}
function sbContextLine(d, cfg){ const B = BramblewoodBudget, e = (d && d.effects) || {}, f1 = v=> Math.round(v * 10) / 10;
  const own = Object.keys(e).map(k=>{ const cx = B.contextS && B.contextS(k, e[k], inner=> sbPriceS({effects: inner, attack: d && d.attack}, cfg).S  ); if(!cx) return ''; const sd = SKILL_DEFS.find(x=> x.key === k);
    return TX('ui.budget-context-card', {skill: sd ? sd.label : k, k: cx.mult, inner: f1(cx.inner), s: f1(cx.S)}); }).filter(Boolean);
  return `<small style="color:var(--ink-muted); display:block">${escapeHtml(TX('ui.budget-context', {k: B.CONTEXT_MULT}))}${own.length ? ' ' + escapeHtml(own.join(' · ')) : ''}</small>`; }
function renderCardCheck(host){
  if(ccState.upTo == null) ccState.upTo = Math.max(0, mapsPassed() + 1);
  const n = cardCheckPool(ccState.upTo).length, rows = ccState.rows;
  const sorted = rows ? rows.slice().sort((a, b)=> ({strong:0, weak:1, ok:2})[a.verdict] - ({strong:0, weak:1, ok:2})[b.verdict] || b.wr - a.wr) : [];
  const counts = rows ? ['strong','ok','weak'].map(v=> rows.filter(r=> r.verdict === v).length) : null;
  host.innerHTML = `<h2>📊 Card check</h2>
    <p class="panel-sub">How strong each card is, measured in simulated matches against the same filler deck, next to what its rarity should deliver. Only the cards a player meets up to the map you pick: that map's and earlier maps' rewards, the Base cards and your faction's cards. Every card is measured at Level 1 (Lv 0 cards are marked: their first level is a big step).</p>
    <div class="cc-controls"><label>Up to Map <input type="number" id="ccUpTo" min="0" max="60" value="${ccState.upTo}" class="w-60"></label><label>Games per card <input type="number" id="ccGames" min="4" max="200" value="${ccState.games}" class="w-60"></label>
      <button type="button" class="btn primary" id="ccRun" ${ccState.running ? 'disabled' : ''}>${ccState.running ? 'Running…' : `Check ${n} cards`}</button><span id="ccProg" class="panel-sub"></span></div>
    ${rows ? `<p class="panel-sub">${counts[0]} too strong · ${counts[1]} in band · ${counts[2]} too weak</p><div class="cc-table-wrap"><table class="cc-table"><thead><tr><th>Card</th><th>Rarity</th><th>From</th><th>Win rate</th><th>Band</th><th></th></tr></thead><tbody>${sorted.map(r=> `<tr class="cc-${r.verdict}"><td>${escapeHtml(r.name)}${r.lv0 ? ' <small title="Starts at Level 0">Lv0</small>' : ''}</td><td>${escapeHtml(r.rarity)}</td><td>${escapeHtml(r.where)}</td><td>${Math.round(r.wr*100)}%</td><td>${Math.round(r.band[0]*100)}–${Math.round(r.band[1]*100)}%</td><td>${r.verdict === 'ok' ? '✓' : r.verdict === 'strong' ? '▲ strong' : '▼ weak'}</td></tr>`).join('')}</tbody></table></div>` : ''}`;
  const up = host.querySelector('#ccUpTo'); if(up) up.addEventListener('change', ()=>{ ccState.upTo = Math.max(0, Number(up.value)||0); ccState.rows = null; renderCardCheck(host); });
  const gm = host.querySelector('#ccGames'); if(gm) gm.addEventListener('change', ()=>{ ccState.games = Math.max(4, Math.min(200, Number(gm.value)||30)); });
  const rb = host.querySelector('#ccRun'); if(rb) rb.addEventListener('click', ()=> runCardCheck(host));
}
function captureScrolls(root){ const out = {}; if(!root) return out; [root, ...root.querySelectorAll('*')].forEach(el=>{ if(el.scrollTop > 0 || el.scrollLeft > 0) out[el===root ? ':root' : scrollKeyOf(el, root)] = [el.scrollTop, el.scrollLeft]; }); return out; }
function restoreScrolls(root, saved){ if(!root || !saved) return; Object.entries(saved).forEach(([k, [t, l]])=>{ let el = null;
  if(k === ':root') el = root; else if(k[0] === '#') el = root.querySelector(k); else { const [cls, i] = k.slice(1).split(':'); el = root.querySelectorAll('.' + cls)[Number(i)]; }
  if(el){ el.scrollTop = t; el.scrollLeft = l; } }); }
async function testKitManual(act, n, uidOverride){
  const m = matchState; if(!m || !m.testKit || testKit.busy || m.resolving) return;
  if(testKit.running){ testKit.running = false; testKitRefreshTransport(); }
  const subjectAlive = testKitAllCards(m, 1).some(c=> c.uid===testKit.subjectUid);
  if(!subjectAlive && act!=='enemyAttack' && uidOverride == null){ testKitBuildField('Test card died'); }
  const enemyUid = testKitEnemyFacingUid(m);
  const tgt = uidOverride != null ? uidOverride : (testKit.manualTarget==='enemy') ? enemyUid : testKit.subjectUid;
  const E = m.engine, P = m.players, so = m.sideOf;
  testKit.busy = true;
  try{
    await resolveRound({manual:true, run: events=>{
      if(act==='attack') E.debugAttack(P, so, testKit.subjectUid, m.stats, events);
      else if(act==='enemyAttack'){ if(enemyUid) E.debugAttack(P, so, enemyUid, m.stats, events); }
      else if(act==='dmg') E.debugDamage(P, so, tgt, n, m.stats, events);
      else if(act==='heal') E.debugHeal(P, so, tgt, n, m.stats, events);
      else if(act==='kill') E.debugDamage(P, so, tgt, 99999, m.stats, events);
      else if(act==='hook') E.debugFireTrigger(P, so, tgt, testKit.hook, m.stats, events);
      return false;
    }});
    [1,2].forEach(pid=>{ m.players[pid].hq.hp = m.players[pid].hq.maxHp; });
    m.over = false; m.winner = 0; updateHqHpDisplay('A'); updateHqHpDisplay('B');
  } finally { testKit.busy = false; testKitRefreshStatus(); testKitRefreshTransport(); }
}
function fxlProbe(sc, bare, steps, seed){
  try{
    const {E, P} = fxlNewEngine(sc, fxlDefs(sc, bare), seededRng(seed || 4242)), so = id=> id===1?'A':'B', stats = {}, roles = fxlPopulate(E, P, so, stats, sc, []);
    let round = 1; for(let i = 0; i < (sc.pre||0); i++){ round++; E.roundStart(P, round, so, stats, []); }
    const ev = []; (steps || sc.steps).forEach(st=>{ round = fxlStepSilent(E, P, so, stats, roles, st, round, ev, sc); });
    const state = [1, 2].map(pid=> E.allBoardCards(P[pid]).map(c=> Object.keys(c).filter(k=> !/uid/i.test(k) && c[k] != null && typeof c[k] !== 'object' && typeof c[k] !== 'function').sort().map(k=> k + '=' + c[k]).join(',')).sort().join(';')).join('||');
    return {ev, sig: fxlSig(ev), state, both: fxlSig(ev) + '##' + state};
  }catch(e){ return {ev:[], sig:'error:' + e.message, error:e}; }
}
function poolCardForEditor(){ return ensureGroup("admin").then(()=> poolCardForEditor.apply(this, arguments)); }
function packsetStatusText(){ return !packsetStatus ? '' : packsetStatus.ok ? '☁️ ' + TX('ui.ui37-saved-cloud') : '💾 ' + TX('ui.ui37-saved-local'); }
function ui17OverviewTiles(d){
  const v = k=> d[k] === undefined ? null : d[k];
  const srv = d.server === 'sql' ? 'sql' : d.server === 'err' ? 'err' : null, sv = k=> srv || (d.server ? (d.server[k] ?? 0) : null);
  return [
    ['online', 'ui.ui17-ov-online', v('online'), d.presence != null ? TX('ui.ui17-ov-presence', {n: d.presence}) : TX('ui.ui17-ov-online-sub', {n: UI17_ONLINE_MIN})],
    ['hour', 'ui.ui17-ov-hour', v('hour'), ''], ['day', 'ui.ui17-ov-day', v('day'), ''], ['week', 'ui.ui17-ov-week', v('week'), ''],
    ['total', 'ui.ui17-ov-total', v('total'), ''], ['today', 'ui.ui17-ov-new', v('today'), ''],
    ['fights', 'ui.ui17-ov-fights', sv('fights_1h'), ''], ['matches', 'ui.ui17-ov-matches', sv('matches_1h'), ''],
    ['raids', 'ui.ui17-ov-raids', v('raids'), ''],
    ['conns', 'ui.ui17-ov-conns', sv('db_connections'), d.server && typeof d.server === 'object' && d.server.db_size_mb != null ? TX('ui.ui17-ov-db-size', {n: d.server.db_size_mb}) : ''],
  ];
}
function skinsOwnedFor(id){ try{ return window.UnitFX ? UnitFX.skinsFor(id).filter(k=> k.owned) : []; }catch(e){ return []; } }
function deckCopyUidsFor(id, n){
  const a = myCardCopies[id] || [], out = deckCopyPicks(id).slice(0, Math.max(0, n));
  copyOrder(id).forEach(i=>{ if(out.length < n && a[i] && a[i].uid && !out.includes(a[i].uid)) out.push(a[i].uid); });
  return out;
}
function ui35DeckViewBarHTML(){
  const b = (k, key)=> `<button type="button" class="ui35-view-btn" data-ui35-view="${k}" aria-pressed="${deckCardView === k}">${escapeHtml(TX(key))}</button>`;
  return `<span class="ui35-view" role="group" aria-label="${escapeAttr(TX('ui.ui35-view-label'))}">${b('full', 'ui.ui35-view-full')}${b('compact', 'ui.ui35-view-compact')}</span>`;
}
async function afterPlayerActionCore(m, actingPid, opts){
  { const pl = m.players[actingPid || 1], tinyMore = !!(pl && pl.playedThisTurn && !(opts && opts.pass) && m.mode !== 'liveRanked' && m.mode !== 'pc' && actingPid === viewerHandPid(m) && bloom2TinyLeft(m, pl));
    if(pl && (tinyMore || (!pl.playedThisTurn && (pl.playsThisTurn||0) > 0 && m.engine.actionsPerTurn && m.engine.actionsPerTurn() > 1 && pl.hand.some(h=> m.engine.canPlay(pl, h.defId, h.uid))))){
    m._needsCommit = false;
    fightSafe(renderBoard, 'renderBoard'); fightSafe(renderHand, 'renderHand'); fightSafe(updateControlsDisabled); fightSafe(renderHUD, 'renderHUD');
    if(m.playerArrivalEvents) waitForBoardEntrances(1400).then(()=>{ if(matchState===m) replayAiArrivalEvents(m); });
    return; } }
  if(m.mode!=='pc' && m.mode!=='liveRanked'){
    if(m.mode!=='pvp' && m._aiActedRound !== m.round){ m._aiActedRound = m.round; fightSafe(aiActNow, 'aiActNow'); }
    fightSafe(renderBoard, 'renderBoard'); fightSafe(renderHand, 'renderHand'); fightSafe(updateControlsDisabled); fightSafe(renderHUD, 'renderHUD');
    try{ await waitForBoardEntrances(1400); }catch(e){ console.error('[fight] waitForBoardEntrances failed', e); }
    try{ await replayAiArrivalEvents(m); }catch(e){ console.error('[fight] replayAiArrivalEvents failed', e); }
    await sleep(180);
    if(matchState !== m) return;
    await resolveRound();
    return;
  }
  m.turnDone[actingPid] = true;
  const other = actingPid===1 ? 2 : 1;
  if(!m.turnDone[other]){
    m.active = other;
    if(m.mode==='pc') m.awaitingPass = true;
    renderMatchUI();
    if(m.mode==='liveRanked') broadcastLiveState();
    return;
  }
  m.awaitingPass = false;
  fightSafe(renderBoard, 'renderBoard'); fightSafe(renderHand, 'renderHand'); fightSafe(updateControlsDisabled); fightSafe(renderHUD, 'renderHUD');
  await waitForBoardEntrances(1400);
  await sleep(180);
  await resolveRound();
  if(m.mode==='liveRanked') broadcastLiveState();
}
function castleFallenNow(side, hp){ try{ const m = matchState; return !!(m && !(hp > 0) && m.mode !== 'sandbox' && (m.over || (m._castleGone && m._castleGone[side]))); }catch(e){ return false; } }
function coin1TokenHTML(side){ const m = matchState; if(!m || m.over || !m.engine || !m.engine.coinHolder) return ''; const pid = (m.resolving && m._coinRound) || m.engine.coinHolder();
  if(side !== (pid === 1 ? 'A' : 'B')) return '';
  const t = escapeAttr(TX('ui.coin1-coin')); return `<span class="coin-token" title="${t}" aria-label="${t}">🪙</span>`; }
function boardDrag(e){
  const m = matchState, d = m && !m.over ? heldCardDef() : null, bf = document.getElementById('battlefieldEl'), row = ownRowEl(m), el = e.target; if(!d || !bf || !row || !el || !el.closest) return null;
  const f = bf.getBoundingClientRect(), on = e.clientX > f.left - 24 && e.clientX < f.right + 24 && e.clientY > f.top && e.clientY < f.bottom && !el.closest('#handStrip, #leaderWidgetWrap, .discardzone, .reserve-row');
  const why = boardDropWhy(m, d, on, e.clientY < f.top + f.height / 2); return {m, d, row, why, send: on && !why && !row.contains(el)};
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
function rc1SyncChainPips(el, c){ const old = el.querySelector('.chain-pips'), html = rc1ChainPipsHTML(c);
  if(!html){ if(old) old.remove(); return; } if(old && old.children.length === Math.min(6, c.chains)) return;
  const t = document.createElement('div'); t.innerHTML = html; if(old) old.replaceWith(t.firstChild); else { const tile = el.querySelector('.card-tile') || el; tile.appendChild(t.firstChild); } }
function rt1Reset(){ const m = typeof matchState !== 'undefined' ? matchState : null; if(RT1.m !== m){ RT1.m = m; RT1.seen.clear(); RT1.lit.clear(); RT1.rite.clear(); } }
function rt1RiteHTML(c){
  try{ rt1Reset(); const uid = String(c && c.uid); if(!c || c.cageOf) return '';
    if(!rc1InRitual(c)){ if(RT1.rite.has(uid)){ const n = RT1.rite.get(uid); RT1.rite.delete(uid); const live = rt1Live(c); if(live && live.hp > 0) requestAnimationFrame(()=> rt1Lift(boardCardEl(uid), n)); } return ''; }
    const conds = rt1Conds(c); if(!conds || !conds.length) return '';
    const now = performance.now(), T = 1000 + 250 * (conds.length - 1), anim = fxAtLeast('med') && !reducedMotion();
    if(!RT1.seen.has(uid)) RT1.seen.set(uid, now); const first = RT1.seen.get(uid) === now, enterEl = now - RT1.seen.get(uid);
    const lit = RT1.lit.get(uid) || []; conds.forEach((q, i)=>{ if(q.met && lit[i] == null){ lit[i] = first ? -1 : now; if(!first) try{ SoundKit.candleCatch && SoundKit.candleCatch(); }catch(e){} } }); RT1.lit.set(uid, lit); RT1.rite.set(uid, conds.length);
    return rt1RiteMarkup(conds, {enterEl: anim && enterEl < T + 400 ? enterEl : null, litEl: conds.map((q, i)=> anim && lit[i] > 0 && now - lit[i] < 650 ? now - lit[i] : null)});
  }catch(e){ return ''; }
}
function fogTileOpts(f){ const k = f.peek && f.peek.kind; return {atk: k === 'atk', hp: k === 'hp', skill: k === 'skill' ? f.peek.skill : null}; }
function nodeTreatmentKind(node){ const k = node ? baseKind(node.kind||'') : ''; return (k==='boss' || k==='finalboss' || k==='raidboss') ? 'boss' : k==='elite' ? 'elite' : ''; }
function ui4CastleShieldHit(el, opts){
  opts = opts || {}; const tile = el && (el.querySelector ? (el.matches && el.matches('.card-tile') ? el : el.querySelector('.card-tile')) : null) || el;
  if(!tile || !tile.isConnected) return Promise.resolve();
  try{ opts.broken ? SoundKit.iceShatter() : SoundKit.shield(); }catch(e){}
  if(!hasGsap() || reducedMotion() || !fxAtLeast('low')) return Promise.resolve();
  const c = en2Ctr(tile), r = en2Layer('', 'ui4-shield-ring');
  gsap.set(r, {x:c.x, y:c.y + (opts.fromBelow ? c.h * .3 : -c.h * .3), xPercent:-50, yPercent:-50, width:10, height:10, opacity:.95, borderRadius:'50%', border:'3px solid #bfe8ff', boxShadow:'0 0 8px rgba(120,200,255,.7)', position:'fixed', left:0, top:0, pointerEvents:'none', zIndex:60});
  gsap.to(r, {width:c.w * (opts.broken ? 1.1 : .9), height:c.w * (opts.broken ? .66 : .54), opacity:0, duration:.4, ease:'power2.out', onComplete:()=> r.remove()});
  try{ const b = tile.querySelector(':scope > .castle-shield'); if(b) b.animate([{transform:'scale(1)', filter:'brightness(1)'}, {transform:'scale(1.3)', filter:'brightness(1.6)', offset:.3}, {transform:'scale(1)', filter:'brightness(1)'}], {duration: opts.broken ? 420 : 300, easing:'ease-out'}); }catch(e){}
  return new Promise(res=> setTimeout(res, 450));
}
function evoHeldHandUid(){
  const m = matchState; if(!m || m.over || m.resolving) return null;
  if(m.selectedUid != null) return m.selectedUid;
  const t = (bwPressedCard && bwPressedCard.isConnected) ? bwPressedCard : document.querySelector('#handStrip .card-tile.dragging');
  const u = t && t.getAttribute('data-handuid'); return u != null && u !== '' ? Number(u) : null;
}
function devilryDropOnto(targetUid, handUid){
  const m = matchState; if(!m || m.over || m.resolving || m.mode==='liveRanked') return false;
  const pid = myPidInMatch(m), pl = m.players[pid], defs = getCardDefs();
  const tgt = [...pl.row.left, ...pl.row.center, ...pl.row.right].find(c=> c.uid===targetUid); if(!tgt) return false;
  const h = pl.hand.find(x=> x.uid===handUid); if(!h) return false;
  const td = defs[tgt.defId] || {}, hd = defs[h.defId] || {}, te = td.effects || {};
  const ev = [];
  let done = false;
  if(hd.cardType==='equipment'){
    if(m.engine.equip(m.players, m.sideOf, pid, targetUid, handUid, m.stats, ev)){
      ev.forEach(x=>{ pushLog(x); try{ renderVfxForEvent(x); }catch(e){} });
      try{ SoundKit.anvil ? SoundKit.anvil() : (SoundKit.coin && SoundKit.coin()); }catch(e){}
      setTimeout(()=>{ const el = boardCardEl(targetUid); if(el){ floatText(el, `⚒️ ${hd.name}`, 'buff'); try{ if(window.SkillFX && SkillFX.shieldUp) SkillFX.shieldUp(el); }catch(e){} } }, 60);
      m.selectedUid = null; renderMatchUI(); return true;
    }
    battleToast(tgt.equipment ? TX('toast.already-carries', {name: td.name, v2: (defs[tgt.equipment]||{}).name || 'equipment'}) : pl.playedThisTurn ? TX('toast.equipping-uses-your-play-for-the') : TX('toast.not-enough-lumber-to-equip', {name: hd.name}), 'warn');
    return true;
  }
  if(hd.darkSummon && te.sacrifice) done = m.engine.sacrificeSummon(m.players, m.sideOf, pid, handUid, targetUid, m.stats, ev);
  else if(te.devour && !tgt.devoured) done = m.engine.devour(m.players, m.sideOf, pid, targetUid, handUid, m.stats, ev);
  if(!done){
    if(te.devour && tgt.devoured) battleToast(TX('toast.has-already-devoured', {name: td.name}), 'warn');
    else if(te.devour && pl.playedThisTurn) battleToast(TX('toast.devouring-uses-your-play-for-the'), 'warn');
    else if(te.sacrifice && hd.darkSummon) battleToast(TX('toast.can-t-summon-over-right-now', {name: hd.name, name2: td.name}), 'warn');
    return te.devour || (te.sacrifice && hd.darkSummon);
  }
  ev.forEach(x=>{ pushLog(x); try{ renderVfxForEvent(x); }catch(e){} });
  if(ev.some(x=> x.type==='devour')){ try{ SoundKit.coin && SoundKit.coin(); }catch(e){} setTimeout(()=>{ const el = boardCardEl(targetUid); if(el){ floatText(el, ev.find(x=> x.type==='devour').attack ? `🫦 +${ev.find(x=> x.type==='devour').attack}/+${ev.find(x=> x.type==='devour').health}` : '🫦', 'gold'); shakeEl(el); } }, 60); }
  renderMatchUI();
  return true;
}
function beatenCards(){ try{ return new Set(JSON.parse(localStorage.getItem(BEATEN_KEY) || '[]')); }catch(e){ return new Set(); } }
function emptyFieldDustPuff(row){
  if(!row || !hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
  const r = row.getBoundingClientRect(); if(!r.width) return;
  const cx = r.left + r.width/2, cy = r.top + r.height*0.62;
  try{ SoundKit.whoosh ? SoundKit.whoosh() : null; }catch(e){}
  for(let i = 0; i < 7; i++){
    const p = document.createElement('div'); p.className = 'empty-dust'; p.setAttribute('aria-hidden', 'true');
    const s = 34 + Math.random()*40;
    p.style.cssText = `position:fixed; left:0; top:0; width:${s}px; height:${s}px; border-radius:50%; pointer-events:none; z-index:60; filter:blur(4px);
      background:radial-gradient(circle, rgba(222,206,176,.55), rgba(222,206,176,.18) 45%, rgba(222,206,176,0) 70%);`;
    document.body.appendChild(p);
    const dx = (i - 3)*14 + (Math.random()*16 - 8), up = 16 + Math.random()*30;
    gsap.set(p, {x:cx - s/2 + (i - 3)*6, y:cy - s/2, scale:.35, opacity:0});
    gsap.timeline({delay:i*0.05, onComplete:()=> p.remove()})
      .to(p, {opacity:.32, scale:.9, duration:.3, ease:'power2.out'})
      .to(p, {x:`+=${dx*2.2}`, y:`-=${up}`, scale:1.7, duration:1.3, ease:'power1.out'}, 0)
      .to(p, {opacity:0, duration:.7, ease:'power1.in'}, .55);
  }
}
function showPitchBadge(defId){
  const z = document.getElementById('dropDiscard'); if(!z || !defId) return;
  if(!pitchAllowedIn(matchState)) return;
  z.classList.add('pitch-ready');
  const {resource, amount} = pitchYieldOf(defId);
  const meta = PITCH_RESOURCE_META[resource] || PITCH_RESOURCE_META.lumber;
  let b = z.querySelector('.pitch-badge');
  if(!b){ b = document.createElement('span'); b.className = 'pitch-badge'; b.setAttribute('aria-hidden','true'); z.appendChild(b); }
  const spent = pitchSpentNow(); b.classList.toggle('is-spent', spent); z.classList.toggle('pitch-spent', spent);
  b.innerHTML = spent ? `<b>+${amount} ${meta.glyph}</b><small>${_t('Already pitched')}</small>` : `<b>+${amount} ${meta.glyph}</b><small>${escapeHtml(RESOURCE_LABEL[resource] || 'Lumber')}</small>`;
}
function pitchSpentNow(){ const m = matchState; if(!m || !m.players) return false; const me = m.players[viewerHandPid(m)]; return !!(me && me.discardUsedThisTurn); }
function fightLockNet(m){
  const now = performance.now();
  if(!m || !m.resolving || m.over || m.resultDecided || m.liveReplaying || m.mode==='liveRanked' || m.mode==='pc' || m.fxLib || m.testKit || now - (m._rrBeat || now) < (m._upkeep ? 20000 : 8000) || ui27Away() || now - ui27BackAt < 3000) return false;
  const anim = fightAnimating(); if(document.querySelector(BLOCKING_UI_SEL) || (anim && now - m._rrBeat < (m._upkeep ? 30000 : 20000))) return false;
  dbgJ('net', Object.assign({lock: m._upkeep ? 'upkeep' : 'resolving', animating: anim}, dbgLock(m)));
  try{ console.warn('[fight] a round held the input with nothing moving; finishing it'); }catch(e){}
  m._committing = null; fightRecoverRound(m, m._rrRound0); dbgUpload('net'); return true;
}
function dbgSave(){ dbgSaveT = 0; if(!dbgCur) return; try{
  let s = JSON.stringify(dbgCur); while(s.length > DBGJ_DEVICE_MAX && dbgCur.log.length > 200){ dbgCur.log.splice(100, Math.ceil(dbgCur.log.length / 4)); s = JSON.stringify(dbgCur); }
  const all = dbgLoad().filter(g=> g && g.game !== dbgCur.game); all.unshift(dbgCur); localStorage.setItem(DBGJ_KEY, JSON.stringify(all.slice(0, DBGJ_KEEP))); }catch(e){} }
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
function atkPlateCls(d){ const k = atkElementOf(d); return k ? ' atk-' + (k === 'heat' ? 'fire' : k) : ''; }
function pl2ReconcileRow(row, html){
  try{
    const tmp = document.createElement('div'); tmp.innerHTML = html;
    const fresh = [...tmp.children], old = [...row.children];
    if(!old.length) return false;
    const byUid = new Map(); old.forEach(od=>{ const u = od.getAttribute('data-uid'); if(u && !od.matches('.falling, .burning, .is-scattering')) byUid.set(u, od); });
    const kept = [];
    const want = fresh.map((nu, i)=>{
      const nuU = nu.getAttribute('data-uid');
      if(nuU && byUid.has(nuU)){ const od = byUid.get(nuU); byUid.delete(nuU); kept.push(nuU); return od; }
      const od = old[i]; if(!nuU && od && !od.getAttribute('data-uid') && od.outerHTML === nu.outerHTML) return od;
      return nu;
    });
    const keep = new Set(want);
    old.forEach(od=>{ if(!keep.has(od)) od.remove(); });
    want.forEach((el, i)=>{ const cur = row.children[i]; if(cur !== el) row.insertBefore(el, cur || null); });
    while(row.children.length > want.length) row.lastElementChild.remove();
    kept.forEach(u=>{ try{ updateCardHpDisplay(u); updateCardAtkDisplay(u); updateCardStatusDisplay(u); eq2Refresh(u); }catch(e){} });
    return true;
  }catch(e){ return false; }
}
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
function passiveTipCandidates(){
  const m = matchState; if(!m) return [];
  const defs = getCardDefs(); const out = [];
  const me = m.players[1];
  out.push({id:'wait', html:'⏳ <b class="kw-jargon">Wait</b>: rounds until this card can attack. It goes down by 1 each round.', text:TX('coach.wait-rounds-until-this-card-can'),
    anchor:()=>{ const b = coachBoardEl(d=> (d.wait||0)>0, 1); const bw = b && b.querySelector('.wait-ring, .waitbadge, [class*="wait"]'); if(bw) return bw; const h = coachHandEl(d=> (d.wait||0)>0); return (h && h.querySelector('.waitbadge')) || b || h; }});
  out.push({id:'castle-passive', html:'🗼 Their bramble has a <b class="kw-jargon">passive</b> of its own. Rest your pointer on it (or press and hold) to read what it does.', text:TX('coach.their-castle-has-a-passive-of'),
    anchor:()=>{ const c = m.players[2] && m.players[2].character; return (c && c.effects && Object.keys(c.effects).length) ? hqTileEl('B') : null; }});
  out.push({id:'leader', text:TX('coach.your-leader-drag-it-onto-the'), anchor:()=> document.querySelector('#leaderWidget.summonable')});
  out.push({id:'handLimit', text:TX('coach.you-can-hold-5-cards-extra'), anchor:()=> me.hand.length>=5 ? document.getElementById('handStrip') : null});
  Registry.skills().filter(sd=> sd.key !== 'leader' && !sd.retired && !skillHiddenNow(sd.key)).forEach(sd=>{
    const desc = (()=>{ const p = PASSIVE_DEFS.find(x=> x.key === sd.key), at = v=>{ try{ return p ? skillText(p, v, {}) : sd.desc(v); }catch(e){ try{ return sd.desc(v); }catch(_){ return ''; } } }; return ui23NoNumbers(at(1), at(2)); })();
    const dayNightLesson = /^(diurnal|nocturnal|crepuscular)/.test(sd.key);
    out.push({id:'skill-'+sd.key, text:`✨ ${sd.label}: ${desc}`, anchor:()=> (dayNightLesson && !phasePillShows(m)) ? null : coachBoardEl(d=> d.effects && sd.get(d.effects)!==undefined)});
  });
  STATUS_TIPS.forEach(t=> out.push({id:t.id, text:t.text, anchor:()=>{
    for(const p of [1,2]){ const r = m.players[p].row; const c = [...r.left,...r.center,...r.right].find(c=> c.hp>0 && t.test(c)); if(c) return boardCardEl(c.uid); }
    return null; }}));
  return out;
}
function syncCoachPhantom(pointer, opts){
  opts = opts || {};
  const m = typeof matchState !== 'undefined' ? matchState : null;
  let held = document.querySelector('#handStrip .card-tile.dragging') || (m && m.selectedUid != null ? document.querySelector(`#handStrip [data-handuid="${m.selectedUid}"]`) : null);
  if(!held && opts.always){ if(opts.pick) held = opts.pick(); else { const tiles = [...document.querySelectorAll('#handStrip .card-tile[data-handuid]')]; held = tiles.find(t=> !t.classList.contains('playable')) || tiles[0] || null; } }
  const want = held && opts.prefer ? opts.prefer() : null, src = (want && want.isConnected && want.classList.contains('playable')) ? want : held;
  const row = document.getElementById(opts.to || 'rowMine');
  if(!src || !row || reducedMotion()){ dropCoachPhantom(); if(pointer) pointer.style.opacity = ''; return; }
  if(coachPhantom && coachPhantom.isConnected && coachPhantom.__src === src) return;
  dropCoachPhantom();
  const hr = src.getBoundingClientRect(), w = Math.min(96, src.offsetWidth || (hr.width || 90) * 0.8);
  const ph = document.createElement('div'); ph.className = 'coach-phantom'; ph.setAttribute('aria-hidden', 'true');
  const ghost = src.cloneNode(true); ghost.classList.remove('dragging', 'armed', 'coach-anchor', 'coach-locked', 'tut-highlight', 'tut-hl-cand'); ghost.style.transform = 'none'; ghost.style.opacity = ''; ghost.style.visibility = '';
  ['id', 'draggable', 'data-handuid', 'tabindex', 'role'].forEach(a=> ghost.removeAttribute(a));
  ph.appendChild(ghost); const hand = document.createElement('span'); hand.className = 'cph-hand'; hand.textContent = '👆'; ph.appendChild(hand);
  ph.style.width = w + 'px'; mountDragGhost(ph, src);
  const slot = !opts.to ? row.querySelector('.slot-target, .center-slot-empty') : null, sr = slot && slot.getBoundingClientRect();
  const tr = (sr && sr.width) ? sr : row.getBoundingClientRect(), phH = ph.offsetHeight || src.offsetHeight || hr.height || 120;
  const sx = hr.left + hr.width/2 - w/2, sy = hr.top, ex = tr.left + tr.width/2 - w/2, ey = tr.top + tr.height/2 - phH/2;
  try{ ph.animate([
      {transform:`translate(${sx}px, ${sy}px) scale(.9)`, opacity:0}, {transform:`translate(${sx}px, ${sy - 12}px) scale(1)`, opacity:.85, offset:.12},
      {transform:`translate(${ex}px, ${ey}px) scale(1)`, opacity:.85, offset:.75}, {transform:`translate(${ex}px, ${ey + 6}px) scale(.96)`, opacity:0}],
      {duration:1500, iterations:Infinity, easing:'ease-in-out'}); }catch(e){ ph.style.transform = `translate(${ex}px, ${ey}px)`; }
  ph.__src = src; coachPhantom = ph; if(pointer) pointer.style.opacity = '0';
}
function cos2Granted(ids){
  ids = (ids || []).filter(Boolean); if(!ids.length) return;
  showToast(ids.length === 1 ? TX('ui.cos2-toast-new', {name: _t(COS.item(ids[0]).name)}) : TX('ui.cos2-toast-new-n', {n: ids.length}), 'ok');
}
function cos2FightEnd(m){
  if(!m || m._cos2Done) return; m._cos2Done = true;
  if(COS2_UNCOUNTED.has(m.mode) || m.fxLib || m.testKit || m.adminTest || m.proFight || m.towerReplay) return;
  const side = (m.mode === 'liveRanked' && m.liveMySeat === 2) ? 'B' : 'A', me = side === 'A' ? 1 : 2, won = m.winner === me, defs = getCardDefs();
  let done = 0, taken = 0, hit = 0;
  Object.values(m.stats || {}).forEach(s=>{ if(!s) return; const d = Math.max(0, Number(s.dealt) || 0); if(s.side === side) done += d; else taken += d; });
  (m._csEv || []).forEach(list=> (list || []).forEach(e=>{ if(e && e.type === 'hit' && e.side === side) hit = Math.max(hit, Number(e.dmg) || 0); }));
  const cards = [...new Set(Object.values(m.stats || {}).filter(s=> s && s.side === side).map(s=> String(s.defId || '').split('~')[0]).filter(id=> defs[id]))];
  const pl = m.players && m.players[me], hq = pl && pl.hq, tribes = [];
  try{ if(won && pl && pl.row){ const c = {}; [...pl.row.left, ...pl.row.center, ...pl.row.right].forEach(u=>{ const d = u && defs[u.defId], g = d && d.animal ? animalGroupOf(d.animal) : ''; if(g) c[g] = (c[g] || 0) + 1; });
    Object.keys(c).forEach(g=>{ if(c[g] >= 3) tribes.push(g); }); } }catch(e){}
  const nd = m.mode === 'conquest' ? m.conquestNode : null;
  COS.fightEnd({won, damageDone: done, damageTaken: taken, biggestHit: hit, flawless: !!(won && hq && hq.hp >= hq.maxHp), cards, tribes, road: !!nd, map: nd ? mapNumberOf(nd.mapId) : null});
  if(won && nd){ const f = findConquestNode(nd.mapId, nd.nodeId);
    if(baseKind(((f && f.node) || nd).kind || 'skirmish') === 'skirmish'){ const id = COS.skirmishDrop(cos2HighestMap()); if(id){ cos2Pending.push({id, kind: 'drop'}); cos2ShowSoon(); } } }
}
function p3SendLook(ch, reply){ try{ if(ch) ch.send({type: 'broadcast', event: 'look', payload: Object.assign({reply: !!reply}, COS.publicLook())}); }catch(e){} }
function playRewardReveal(m){
  const defs = getCardDefs();
  const cards = [...new Set(m.rewardCardIds || m.conquestCardsEarned || (m.raidCardDrop ? [m.raidCardDrop] : [])  )].filter(id=> defs[id]);
  const unlocks = [...(m.unlockedFights||[]).map(f=> ({icon:(f.node && f.node.icon) || '⚔️', label: _t('New fight: {name}', {name:(f.node && f.node.name) || ''})})),
                   ...(m.unlockedActivities||[]).map(a=> ({icon:a.icon || '✨', label:a.label || ''}))];
  if(!cards.length && !unlocks.length) return Promise.resolve();
  if(!fxAtLeast('low') || reducedMotion() || !hasGsap()) return Promise.resolve();
  return new Promise(resolve=>{
    let done = false, timers = [];
    const stage = document.createElement('div'); stage.className = 'rr-stage'; stage.setAttribute('role','dialog'); stage.setAttribute('aria-label', _t(TX('results.rewards')));
    stage.innerHTML = `<div class="rr-dim"></div><div class="rr-hint">${escapeHtml(_t(TX('results.tap-to-skip')))}</div>`;
    document.body.appendChild(stage);
    const later = (fn, ms)=> timers.push(setTimeout(()=>{ if(!done) fn(); }, ms));
    const dimEl = stage.querySelector('.rr-dim');
    if(!cards.length) gsap.set(dimEl, {opacity:0}); else gsap.fromTo(dimEl, {opacity:0}, {opacity:1, duration:.35, ease:'power1.out'});
    const finish = natural=>{ if(done) return; done = true; timers.forEach(clearTimeout); document.removeEventListener('keydown', onKey, true);
      if(natural === true && unlocks.length){
        stage.querySelectorAll('.rr-token').forEach(tk=> gsap.to(tk, {opacity:0, scale:.92, duration:.3, ease:'power1.in'}));
        resolve(true); gsap.to(stage, {opacity:0, duration:.3, delay:.05, onComplete:()=> stage.remove()});
        return; }
      gsap.to(stage, {opacity:0, duration:.18, onComplete:()=> stage.remove()}); setTimeout(()=> resolve(natural === true), 120); };
    const onKey = e=>{ if(e.key==='Tab') return; e.preventDefault(); finish(); };
    stage.addEventListener('pointerdown', finish); document.addEventListener('keydown', onKey, true);
    let t = 0;
    cards.forEach((id, i)=>{
      later(()=>{
        stage.querySelectorAll('.rr-card').forEach(c=> gsap.to(c, {opacity:0, y:-30, scale:.9, duration:.2, onComplete:()=> c.remove()}));
        const c = document.createElement('div'); c.className = 'rr-card';
        c.innerHTML = detailCardHTML(defs[id], {face:'back', focus:false, tile: cardTileHTML(defs[id], {inPlay:true, size:'detail', extraClass:'dc-tile'}) + `<span class="rr-new">${escapeHtml(_t(TX('results.new')))}</span>`, alias:{front:'rr-front', back:'rr-back'}}) + '<div class="rr-shine"></div>';
        stage.appendChild(c);
        const shine = c.querySelector('.rr-shine'), tag = c.querySelector('.rr-new');
        mountDetailCard(c, {spin:false, tap:'none', keys:false});
        gsap.set(tag, {scale:0, rotation:-14});
        try{ SoundKit.rareRise && SoundKit.rareRise(defs[id].rarity==='legendary' || defs[id].rarity==='mythic'); }catch(e){}
        gsap.timeline()
          .fromTo(c, {y:60, scale:.7, opacity:0}, {y:0, scale:1, opacity:1, duration:.35, ease:'back.out(1.6)'})
          .fromTo(shine, {opacity:0, scale:.6}, {opacity:1, scale:1.25, duration:.75, ease:'power2.in'}, '+=0.05')
          .add(()=>{ dcSetFace(c, 'front'); try{ SoundKit.unlock && SoundKit.unlock(); }catch(e){} })
          .to(shine, {opacity:0, scale:1.6, duration:.6, ease:'power2.out'})
          .to(tag, {scale:1, rotation:-8, duration:.4, ease:'back.out(3)'}, '-=0.35');
      }, t);
      t += 2300;
    });
    if(unlocks.length){
      later(()=>{
        stage.querySelectorAll('.rr-card').forEach(c=> gsap.to(c, {opacity:0, y:-30, duration:.2, onComplete:()=> c.remove()}));
        gsap.to(dimEl, {opacity:0, duration:.3});
        const bf = document.querySelector('.battlefield'), br = bf ? bf.getBoundingClientRect() : {left:0, top:0, width:innerWidth, height:innerHeight};
        unlocks.forEach((u, k)=>{
          later(()=>{
            const tok = document.createElement('div'); tok.className = 'rr-token';
            tok.innerHTML = `<span class="rr-token-ico">${escapeHtml(u.icon)}</span><span class="rr-token-lbl">${escapeHtml(u.label)}</span>`;
            stage.appendChild(tok);
            const n = unlocks.length, stack = n > 1 && br.width < 640;
            const x = stack ? br.left + br.width/2 : br.left + br.width * ((k + 1) / (n + 1));
            const y = stack ? br.top + br.height * ((k + 1) / (n + 1)) : br.top + br.height * 0.5;
            gsap.set(tok, {left:x, top:y, xPercent:-50, yPercent:-50});
            gsap.timeline()
              .fromTo(tok, {y:-(y + 120), rotation:(k%2 ? 10 : -10), scale:1.15}, {y:0, rotation:0, scale:1, duration:.5, ease:'power3.in'})
              .add(()=>{ try{ SoundKit.woodKnock && SoundKit.woodKnock(); }catch(e){}
                const host = bf || document.body; gsap.fromTo(host, {y:0}, {y:3, duration:.04, yoyo:true, repeat:3, ease:'none', clearProps:'y'});
                const dust = document.createElement('span'); dust.className = 'rr-dust'; tok.appendChild(dust); setTimeout(()=> dust.remove(), 600); })
              .to(tok, {scaleY:.86, scaleX:1.1, duration:.07}).to(tok, {scaleX:1, scaleY:1, duration:.3, ease:TX('results.elastic-out-1-5')});
          }, k*380);
        });
      }, t);
      t += unlocks.length*380 + 1500;
    }
    later(()=> finish(true), t + 200);
  });
}
function pushLog(ev){ if(typeof fxLib!=='undefined' && fxLib && fxLib.cap && matchState && matchState.fxLib) fxLib.cap.push(ev);   if(!matchState || ev.type==='triggerFired') return; if(ev && ev._round == null) ev._round = matchState.round || 0;   try{ tallyMatchStat(matchState, ev); }catch(e){}   matchState.log.push(ev); if(matchState.log.length>200) matchState.log.shift(); renderLogLine(ev); }
function bossEmbersHTML(){ return `<div class="wl-embers" aria-hidden="true">${Array.from({length:14}, (_, k)=> `<i style="left:${(k*31 + 5)%100}%; --dx:${((k%5) - 2)*14}px; animation-delay:-${(k*0.55).toFixed(2)}s; animation-duration:${(4.5 + (k*1.3)%3.5).toFixed(1)}s"></i>`).join('')}</div>`; }
function rewardWorthDeckPrompt(id, level){
  const d = getCardDefs()[id]; if(!d || isEggRewardCard(d)) return false;
  if(level === undefined){ try{ level = collectionStats().levelSum; }catch(e){ level = 0; } }
  return Math.max(0, RARITY_TIER_BANDS.indexOf(d.rarity || 'common')) >= collectionRarityFloor(level);
}
function rewardCastleCardHTML(x){
  const ch = CHARACTER_DEFS[x.id], spare = x.kind !== 'new';
  const tip = spare ? TX('results.spare-bramble-tip', {name: ch.name}) : x.why === 'ender' ? TX('ui.brunlock2-new', {name: ch.name}) : TX('results.now-in-your-collection', {v1: ch.name});
  return `<div class="rw-card is-unlock rw-castle is-first-seen${spare ? ' is-spare' : ''}" data-castle="${escapeAttr(ch.id)}" data-tip="${escapeAttr(tip)}"${x.why === 'ender' ? ` aria-label="${escapeAttr(tip)}"` : ''}>${cardTileHTML(Object.assign({}, ch, {icon: ch.icon || '🏰'}), {isCastle:true, inPlay:true, size:'full'  })}<span class="rw-lock" aria-hidden="true"><i class="l">🔒</i></span><span class="rw-new${spare ? ' rw-spare' : ''}" aria-hidden="true">${spare ? TX('results.spare') : TX('results.new')}</span></div>`;
}
function uxgLegendHTML(){ if(uxgSeen('legend', 3)) return ''; uxgBump('legend'); return `<p class="uxg-legend">${escapeHtml(TX('ui.uxg-stats-legend'))}</p>`; }
function chest1Tier(rarity){ const t = RARITY_TIER_BANDS.indexOf(rarity || 'common'); return t >= 11 ? 3 : t >= 7 ? 2 : t >= 4 ? 1 : 0; }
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
  if(!reducedMotion()) try{ h.firstElementChild.animate([{translate: '0px 0px', scale: '.3', opacity: 0}, {translate: '0px -26px', scale: '1.15', opacity: 1, offset: .45}, {translate: '0px 0px', scale: '1', opacity: 1, offset: .75},
    {translate: '0px -6px', scale: '1', opacity: 1, offset: .87}, {translate: '0px 0px', scale: '1', opacity: 1}], {duration: 560, easing: 'ease-out', fill: 'backwards'}); }catch(e){}
  try{ SoundKit.at(cardEl && cardEl.isConnected ? cardEl : h, ()=>{ if(SoundKit.lootPop) SoundKit.lootPop(2); }); }catch(e){}
}
function wireBattleLogScroll(){
  const log = document.getElementById('battleLog'); if(!log || log.dataset.pinWired) return; log.dataset.pinWired = '1';
  log.addEventListener('scroll', ()=>{ if(!log.clientHeight || !log.isConnected) return; battleLogPinned = battleLogAtBottom(log); battleLogScrollTop = log.scrollTop; if(battleLogPinned) log._setTop = log.scrollTop; }, {passive:true});
}
function layoutSpeedFor(mult){
  const T = LAYOUT_SPEEDS, g = Math.max(T[0][0], Math.min(T[T.length - 1][0], Number(mult) || 1)), i = T.findIndex(([s])=> s >= g);
  const [s1, k1] = T[i], [s0, k0] = T[Math.max(0, i - 1)];
  return s1 === s0 ? k1 : k0 + (k1 - k0) * (g - s0) / (s1 - s0);
}
function fx7Run(el, ms, build){
  if(!el || !el.isConnected || !fxAtLeast('low') || !el.animate) return;
  const r = ui23Rect(el.getBoundingClientRect()); if(!r) return;
  const calm = reducedMotion() || !fxAtLeast('med'), host = fxHostAt(el, ms, r), dir = host.dataset.row === 'enemy' ? 1 : -1;
  const add = (cls, css, frames, o)=>{ o = o || {}; if(calm && !o.still) return;
    const i = document.createElement('i'); i.className = 'fx7 fx7-' + cls; if(css) i.style.cssText = css; host.appendChild(i);
    i.animate(calm ? [{opacity:0}, {opacity:o.peak || .85, offset:.3}, {opacity:0}] : frames, {duration:calm ? 800 : o.ms || 800, delay:calm ? 0 : o.delay || 0, easing:o.ease || 'ease-out', fill:'forwards'}); };
  build(add, r, dir); }
function fx9GuardCls(c){ const up = fx9GuardUp(c), was = fx9GuardMem(c, up), anim = was !== up && fxLevel() !== 'none';
  return (up ? '' : 'guard-down') + (anim ? (up ? ' gp-rise' : ' gp-fall') : ''); }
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
function fix3GsapPrime(els){ try{ els.forEach(e=>{ if(e && e.isConnected) gsap.getProperty(e, 'x'); }); }catch(e){} }
function dnMarkSound(el, key){
  const cue = key && DN_MARK_CUE[key]; if(!cue || typeof SoundKit === 'undefined' || !SoundKit[cue]) return;
  const now = (typeof performance !== 'undefined' ? performance.now() : Date.now());
  if(dnMarkLast[key] && now - dnMarkLast[key] < 45) return; dnMarkLast[key] = now;
  try{ SoundKit.at ? SoundKit.at(el, ()=> SoundKit[cue]()) : SoundKit[cue](); }catch(e){}
}
function statChangeVfx(uid, dAtk, dHp){
  const rc = matchState && matchState.replayCards && matchState.replayCards[uid];
  if(rc){ if(dAtk) rc.atk = Math.max(0, (rc.atk||0) + dAtk); if(dHp > 0){ rc.hp += dHp; rc.maxHp += dHp; } else if(dHp < 0){ rc.maxHp = Math.max(1, rc.maxHp + dHp); rc.hp = Math.max(1, Math.min(rc.hp, rc.maxHp)); } }
  try{ updateCardAtkDisplay(uid); }catch(e){} try{ updateCardHpDisplay(uid); }catch(e){}
  const el = boardCardEl(uid); if(!el) return;
  const up = (dAtk||0) + (dHp||0) >= 0, fmt = n=> (n > 0 ? '+' : '−') + Math.abs(n);
  const txt = [dAtk ? fmt(dAtk) + '⚔' : '', dHp ? fmt(dHp) + '❤' : ''].filter(Boolean).join(' ');
  if(txt) floatText(el, txt, up ? 'gold stat-up' : 'debuff stat-down');
  if(dAtk) statPillPulse(uid, dAtk > 0 ? 'up' : 'down', 'atk');
  if(dHp) statPillPulse(uid, dHp > 0 ? 'up' : 'down', 'hp');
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
function funkyStamp(events, m){
  const mult = Math.max(1, (m && m.speedMult) || 1); let head = null, i = 0; const V = window.FX && FX.V, live = V && V.FUNKY_WARP_MS && !reducedMotion() && fxAtLeast('low');
  (events || []).forEach(ev=>{ if(!ev || ev.field !== 'funkySpores') return; if(ev.type === 'fieldTick' && ev.uid == null){ head = ev; head._funky = []; i = 0; return; }
    const uid = ev.uid != null ? ev.uid : ev.targetUid; if(!head || uid == null) return; head._funky.push({uid, colour: ev.colour});
    if(live) ev._fxGap = Math.round((V.FUNKY_WARP_MS + V.SPORE_ARC_MS + i*90) / mult); i++; });
}
function boonFireVfx(ev){
  const m = matchState; if(!m || !ev) return;
  envCardsFire([ev], m);
  const el = boardCardEl(ev.uid), b = boonDefOf(ev.boon); if(el && b){ try{ floatText(el, b.icon + ' ' + boonName(ev.boon), 'debuff'); }catch(e){} el.classList.add('boon-touched'); setTimeout(()=> el.classList.remove('boon-touched'), 900); }
}
function bossGimmickVfx(ev){
  const m = matchState; if(!m || !ev) return; const g = bossGimmickDefOf(ev.gimmick); if(!g) return;
  if(!(m.fxLib) && markFieldRow(bossGimmickRowKey(ev.gimmick))){ const p = document.getElementById('fieldCondCard'); if(p){ p.classList.add('has-new'); try{ fxHook('fieldReveal', p); }catch(e){} } }
  envCardsFire([ev], m);
  fxBatchVfx(ev);
  if(ev.hq){ const side = ev.side, hq = hqTileEl(side); if(m.displayHqShield && m.displayHqShield[side] != null) m.displayHqShield[side] = Math.max(0, m.displayHqShield[side] + (ev.shield || 0) - (ev.shieldLost || 0));
    try{ castleShieldSync(side); }catch(e){} if(hq) try{ floatText(hq, g.icon + ' ' + (ev.shield ? '+' + ev.shield : '−' + (ev.shieldLost || 0)) + '🛡️', ev.shield ? 'buff' : 'debuff'); }catch(e){} return; }
  if(ev.nap){ (ev.uids || []).forEach(u=>{ const rc = m.replayCards && m.replayCards[u]; if(rc) rc.asleep = Math.max(rc.asleep || 0, 1); const el = boardCardEl(u); if(el) try{ floatText(el, '💤', 'debuff'); updateCardStatusDisplay(u); }catch(e){} }); return; }
  const rc = m.replayCards && m.replayCards[ev.uid], el = boardCardEl(ev.uid);
  if(rc){ if(ev.dmg) rc.hp = Math.max(0, (rc.hp || 0) - ev.dmg); if(ev.heal) rc.hp = Math.min(rc.maxHp || rc.hp + ev.heal, (rc.hp || 0) + ev.heal);
    if(ev.freeze) rc.frozen = (rc.frozen || 0) + ev.freeze; if(ev.stun) rc.stunned = Math.max(rc.stunned | 0, 1); if(ev.blind) rc.blind = Math.max(rc.blind || 0, 1); if(ev.tangled) rc.tangled = Math.max(rc.tangled || 0, 1); }
  try{ updateCardHpDisplay(ev.uid); updateCardStatusDisplay(ev.uid); }catch(e){}
  if(!el) return;
  try{ if(ev.dmg) dnFloat(el, ev.dmg, {type:'physical'}); else if(ev.heal) floatText(el, g.icon + ' +' + ev.heal, 'heal'); else floatText(el, g.icon + ' ' + TX('ui.c11-' + ev.gimmick + '-name'), 'debuff'); }catch(e){}
  el.classList.add('boon-touched'); setTimeout(()=> el.classList.remove('boon-touched'), 900);
}
function fieldGapMaxMs(events){ let g = 0; (events || []).forEach(ev=>{ if(ev && ev._fxGap > g) g = ev._fxGap; }); return g; }
function castleThrowVfx(fromEl, toEl, glyph, landMs){
  if(!fromEl || !toEl || reducedMotion()) return;
  const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect(); if(!a.width || !b.width) return;
  const p0 = {x:a.left + a.width/2, y:a.top + a.height*0.3}, p1 = {x:b.left + b.width/2, y:b.top + b.height/2}, mid = {x:(p0.x + p1.x)/2, y:(p0.y + p1.y)/2 - 26};
  const p = document.createElement('div'); p.className = 'projectile castle-throw'; p.textContent = glyph || '🧪'; p.setAttribute('aria-hidden', 'true');
  p.style.cssText = 'font-size:28px; left:0; top:0; transition:none; opacity:0;'; document.body.appendChild(p);
  const fl = Math.max(80, Math.min(landMs, Math.round(330 / ((matchState && matchState.speedMult) || 1)))), t0 = performance.now() + Math.max(0, landMs - fl);
  const step = ()=>{ const k = Math.max(0, Math.min(1, (performance.now() - t0)/fl)), q = 1 - k;
    p.style.transform = `translate(${(q*q*p0.x + 2*q*k*mid.x + k*k*p1.x - 14).toFixed(1)}px, ${(q*q*p0.y + 2*q*k*mid.y + k*k*p1.y - 14).toFixed(1)}px) rotate(${(k*160 - 20).toFixed(0)}deg)`;
    p.style.opacity = performance.now() < t0 ? '0' : '1';
    if(k < 1) requestAnimationFrame(step); else p.remove(); };
  requestAnimationFrame(step); setTimeout(()=> p.remove(), landMs + 400);
}
function skillFxOnce(key){ const m = matchState, k = (m ? m.round : 0) + ':' + key; if(skillFxSeen.has(k)) return false; if(skillFxSeen.size > 400) skillFxSeen.clear(); skillFxSeen.add(k); return true; }
function battlefieldShake(t){
  if(!(t > 0) || !hasGsap() || reducedMotion()) return false;
  const lv = fxLevel(); if(lv === 'low' || lv === 'none') return false;
  const now = performance.now(); if(now - lastBigShakeAt < 150) return false;
  const bf = document.querySelector('.battlefield') || document.getElementById('battlefieldEl'); if(!bf) return false;
  lastBigShakeAt = now;
  const k = lv === 'med' ? 0.6 : 1;
  const amp = (1 + 9*Math.min(1, t))*k, rot = (0.15 + 0.85*Math.min(1, t))*k, dur = 0.25 + 0.35*Math.min(1, t);
  const n = Math.max(5, Math.round(dur / 0.045)), kf = [];
  for(let i = 0; i < n; i++){ const k = 1 - i/n; kf.push({x:(Math.random()*2 - 1)*amp*k, y:(Math.random()*2 - 1)*amp*0.6*k, rotation:(Math.random()*2 - 1)*rot*k, duration:dur/n}); }
  gsap.killTweensOf(bf, 'x,y,rotation');
  gsap.to(bf, {keyframes:kf.concat([{x:0, y:0, rotation:0, duration:.05}]), clearProps:'transform'});
  return true;
}
function eqVfx(ev){
  if(ev.type === 'equipReady'){ const el = boardCardEl(ev.uid); if(el) floatText(el, `⚒️ +${ev.attack}/+${ev.health}`, 'buff'); }
  else if(ev.type === 'floorTick' && ev.dmg > 0){ const el = boardCardEl(ev.uid); if(el) dnFloat(el, ev.dmg, {type: ev.dmgType, mods: ev.mods}); }
  else if(ev.type === 'floorTick' && ev.poison > 0){ const el = boardCardEl(ev.uid); if(el) floatText(el, `${EQ_FLOOR_ICON[ev.kind] || ''} ☠${ev.poison}`, 'poison'); }
  else if(ev.type === 'floorSlide'){ const el = boardCardEl(ev.uid); if(el) floatText(el, '⛸️', 'buff'); }
  else if(ev.type === 'floorTick' && (ev.action === 'status' || ev.action === 'wait')){ const el = boardCardEl(ev.uid); if(el) floatText(el, `${EQ_FLOOR_ICON[ev.kind] || ''} ${ev.status === 'wet' ? '💧' : ev.status === 'confused' ? '😵‍💫' : '⏳+' + (ev.wait || 1)}`, 'debuff');
    if(el && ev.kind === 'mud' && ev.action === 'wait'){ cd1MudSplat(el); try{ SoundKit.at(el, ()=> SoundKit.mudSplat()); }catch(e){} } }
  else if(ev.type === 'floorSet' && !(ev.hidden && tiles1Hidden(ev.side === 'B' ? 2 : 1))){ const el = w2CellEl(ev.pid, ev.slot) || boardCardEl((tiles1UnitAt(ev.pid, ev.slot) || {}).uid); if(el && fxAtLeast('low')) floatText(el, EQ_FLOOR_ICON[ev.kind] || '⚠️', 'buff'); }
  else if(ev.type === 'floorEnd' && ev.why === 'wind'){ const el = w2CellEl(ev.pid, ev.slot) || boardCardEl((tiles1UnitAt(ev.pid, ev.slot) || {}).uid); if(el && fxAtLeast('low')) floatText(el, '🌬️', 'buff'); try{ SoundKit.swipeTone(); }catch(e){} }
}
function eq2HpBarHTML(c, d){
  if(!VIS3_UNIT_HPBAR) return '';
  const p = eq2HpParts(c, d); if(!(p.bonus > 0) && !(p.temp > 0)) return '';
  const pc = x=> (Math.max(0, x) / p.total * 100).toFixed(1) + '%';
  const tip = [TX('ui.eq2-hp-line', {hp: p.hp, max: p.max}), p.bonus > 0 ? TX('ui.eq2-hp-bonus', {n: p.bonus}) : '', p.temp > 0 ? TX('ui.eq2-hp-temp', {n: p.temp}) : ''].filter(Boolean).join(' · ');
  return `<span class="eq2-hpbar" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}"><i class="eq2-hb-base" style="width:${pc(Math.min(p.hp, p.base))}"></i><i class="eq2-hb-bonus" style="width:${pc(p.hp - p.base)}"></i><i class="eq2-hb-temp" style="width:${pc(p.temp)}"></i></span>`;
}
function pl2SeatHpBar(el){
  try{
    if(!el || !el.matches('.board-card.is-flying, .board-card.is-floating')) return;
    const body = el.querySelector(':scope > .fly-body'); if(!body) return;
    const nu = el.querySelector(':scope > .eq2-marks > .eq2-hpbar'), cur = body.querySelector(':scope > .eq2-hpbar');
    if(!nu){ if(cur) cur.remove(); return; }
    if(cur && cur.children.length === nu.children.length){
      [...nu.children].forEach((ch, i)=>{ cur.children[i].style.width = ch.style.width; });
      cur.title = nu.title; cur.setAttribute('aria-label', nu.getAttribute('aria-label') || ''); nu.remove(); return; }
    if(cur) cur.remove(); body.appendChild(nu);
  }catch(e){}
}
function eq2Vfx(ev){
  if(!ev || !matchState) return; const fl = (el, t, cls)=>{ if(el) try{ floatText(el, t, cls); }catch(e){} }, snd = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} };
  const defs = getCardDefs();
  switch(ev.type){
    case 'equip': { const rc = eq2Rc(ev.uid); if(rc){ rc.equipment = ev.equipDefId; rc.equipOn = !ev.pending; rc.equipDur = ev.dur != null ? ev.dur : null; } eq2Refresh(ev.uid); return; }
    case 'equipReady': { const rc = eq2Rc(ev.uid); if(rc) rc.equipOn = true; eq2Refresh(ev.uid); return; }
    case 'equipWear': { const rc = eq2Rc(ev.uid); if(rc) rc.equipDur = ev.dur; eq2Refresh(ev.uid);
      const el = boardCardEl(ev.uid), u = el && el.querySelector('.eq-under'); if(u){ u.classList.remove('eq2-wear'); void u.offsetWidth; u.classList.add('eq2-wear'); }
      if(ev.why !== 'hit') fl(el, `🧪 −${ev.n}${(defs[ev.equipDefId] || {}).icon || '⚒️'}`, 'debuff'); return; }
    case 'equipCrack': { if(ev.uid == null) return; const rc = eq2Rc(ev.uid); if(rc){ rc.equipLives = ev.lives; if(ev.dur != null) rc.equipDur = ev.dur; }
      const el = boardCardEl(ev.uid), u = el && el.querySelector('.eq-under'); if(u){ u.classList.remove('eq2-wear'); void u.offsetWidth; u.classList.add('eq2-wear'); }
      fl(el, TX('ui.e10-crack-float'), 'debuff'); snd('lockBreak'); eq2Refresh(ev.uid); return; }
    case 'equipBreak': { const rc = eq2Rc(ev.uid); if(rc){ rc.equipment = null; rc.equipOn = false; rc.equipDur = null; rc.equipLives = null; if(ev.atk != null) rc.atk = ev.atk; if(ev.hp != null) rc.hp = ev.hp; if(ev.maxHp != null) rc.maxHp = ev.maxHp; }
      const el = boardCardEl(ev.uid); eq2Shatter(el, (defs[ev.equipDefId] || {}).icon); fl(el, TX('ui.eq2-break'), 'debuff'); snd('lockBreak');
      try{ updateCardAtkDisplay(ev.uid); updateCardHpDisplay(ev.uid); }catch(e){} eq2Refresh(ev.uid); return; }
    case 'equipDrop': { const rc = eq2Rc(ev.fromUid); if(rc){ rc.equipment = null; rc.equipOn = false; rc.equipDur = null; } return; }
    case 'tempSoak': { const rc = eq2Rc(ev.uid); if(rc){ if(ev.pool === 'shell') rc.tempHp = ev.left; else rc.tempHpR = ev.left; } eq2Refresh(ev.uid);
      { const m = matchState, am = animMs(), at = m && m.resolving ? am.windup + am.impactPad : 0; setTimeout(()=>{ try{ updateCardStatusDisplay(ev.uid); }catch(e){} }, at); }
      return; }
    case 'dive': { const el = boardCardEl(ev.attUid); if(ev.strike){ en7Strike(ev); return; }   if(el){ el.classList.remove('eq2-diving'); void el.offsetWidth; el.classList.add('eq2-diving'); setTimeout(()=> el.classList.remove('eq2-diving'), 700); }
      fl(el, TX('ui.eq2-dive-float', {n: ev.bonus}), 'quick'); snd('featherFlutter'); return; }
    case 'parasiteAttach': { const rc = eq2Rc(ev.targetUid); if(rc) rc.parasite = {uid: ev.uid, defId: ev.defId, atk: ev.atk, hp: ev.hp, maxHp: ev.maxHp, wait: ev.wait};
      eq2Refresh(ev.targetUid); const el = boardCardEl(ev.targetUid); fl(el, (defs[ev.defId] || {}).icon || '🪱', 'debuff'); if(el){ el.classList.remove('eq2-hooked'); void el.offsetWidth; el.classList.add('eq2-hooked'); } snd('drip'); return; }
    case 'parasiteDrain': { const rc = eq2Rc(ev.targetUid); if(rc){ rc.hp = Math.max(0, (rc.hp || 0) - (ev.dmg || 0)); if(rc.parasite) rc.parasite.hp = ev.hp; }
      const el = boardCardEl(ev.targetUid); try{ updateCardHpDisplay(ev.targetUid); }catch(e){} if(el && ev.dmg > 0) try{ dnFloat(el, ev.dmg, {type: 'physical', mods: ev.mods}); }catch(e){}
      const p = el && el.querySelector('.eq2-para'); if(p){ p.classList.remove('eq2-feed'); void p.offsetWidth; p.classList.add('eq2-feed'); } eq2Refresh(ev.targetUid); return; }
    case 'parasiteDrop': { const rc = eq2Rc(ev.hostUid); if(rc) rc.parasite = null; return; }
    case 'raidStrike': { const el = ev.uid != null ? boardCardEl(ev.uid) : hqTileEl('A'), from = hqTileEl('B');
      if(from && el && fxAtLeast('low')) try{ spawnProjectile(from, el, '🦑'); }catch(e){}
      if(ev.guard){ fl(el, '🦺', 'buff'); const a = boardCardEl(ev.aimUid); fl(a, TX('ui.eq2-guarded'), 'quick'); }
      if(el && ev.uid != null && ev.dmg > 0) try{ dnFloat(el, ev.dmg, {type: 'physical', mods: ev.mods}); }catch(e){} snd('konk'); return; }
  }
  if(ev.type === 'statusFx' && ev.kind === 'bolster'){ const rc = eq2Rc(ev.targetUid), was = rc ? rc.tempHpR || 0 : 0; if(rc) rc.tempHpR = ev.amount; eq2Refresh(ev.targetUid);
    if(!was) fl(boardCardEl(ev.targetUid), `🫧 +${ev.amount}`, 'buff'); }
}
function en7SyncEl(uid, aloft, mode){ const el = boardCardEl(uid); if(!el) return null;
  eng32DiveToggle(el, !!aloft, mode, uid); try{ eq2Refresh(uid); }catch(e){} return el; }
function sk2StatusBadges(c, badges){
  const e = ((getCardDefs()[c.defId] || {}).effects) || {};
  const b = sk2Val(c, 'sk2Berries'), sc = sk2Val(c, 'sk2Scavenge'), sv = sk2Val(c, 'sk2Salvage');
  if(b > 0) badges.push(`<span class="abadge sk2-berries" title="${escapeAttr(TX('ui.sk2-berries-tip', {n: b, b: SK2_UI.foragingBerries}))}">🫐${b}</span>`);
  if(sc > 0) badges.push(`<span class="abadge sk2-scavenge" title="${escapeAttr(TX('ui.sk2-scavenge-tip', {n: sc, m: sk2ScavengeEvery(e)}))}">🦝${sc}</span>`);
  if(sv > 0) badges.push(`<span class="abadge sk2-salvage" title="${escapeAttr(TX('ui.sk2-salvage-tip', {n: sv, m: sk2SalvageEvery(e)}))}">🏚️${sv}</span>`);
}
function eng36FloatUp(el){ try{ if(!el || reducedMotion() || !fxAtLeast('low') || document.hidden) return; el.classList.remove('eng36-floatup'); void el.offsetWidth; el.classList.add('eng36-floatup'); setTimeout(()=>{ try{ el.classList.remove('eng36-floatup'); }catch(e){} }, 900); }catch(e){} }
function w2CellEl(pid, slot){ const bf = document.getElementById('battlefieldEl'); return bf ? bf.querySelector(`[data-w2cell="${pid}:s${slot}"]`) : null; }
function rebuildLogText(ev, nm){
  const pc = matchState && matchState.mode === 'pc', whose = pc ? (ev.side === 'A' ? "Player 1's" : "Player 2's") : (ev.side === 'A' ? 'your' : "the enemy's");
  const who = ev.defId ? nm(ev.defId) : 'A builder', part = ev.n > ev.amount ? ` (${ev.amount} of ${ev.n}: it is back to full)` : '';
  return {cls:'heal', text:`🔨🏰 ${who} rebuilds ${whose} bramble: +${ev.amount} Health${part}.`};
}
function syncCloudFx(m){
  const bf = document.getElementById('battlefieldEl'); if(!bf || !window.SkillFX || !SkillFX.cloudShadows) return;
  const on = !!(m && !m.over && (matchFieldRules(m) || {}).cloudy) && fxLevel() !== 'none';
  SkillFX.cloudShadows(bf, on);
}
function en2BoomCastleThrow(thrower, castle, o){
  o = o || {}; if(!hasGsap() || reducedMotion() || !fxAtLeast('low')){ o.onImpact && o.onImpact(); return; }
  const a = en2Ctr(thrower), b = en2Ctr(castle), dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, out = (o.flight || 520)/1000, v = L / out;
  const D = Math.max(innerWidth, innerHeight) * 1.1, far = {x:b.x + dx/L*D, y:b.y + dy/L*D}, bm = en2Layer('🪃');
  if(o.key != null) EN2_BOOM[String(o.key)] = {ux:dx/L, uy:dy/L};
  gsap.set(bm, {x:a.x, y:a.y, xPercent:-50, yPercent:-50});
  gsap.timeline({onComplete:()=> bm.remove()})
    .to(bm, {x:b.x, y:b.y, duration:out, ease:'none'})
    .to(bm, {rotation:`+=${360*5}`, duration:out + D/v, ease:'none'}, 0)
    .add(()=>{ en2Knock(castle, dy < 0 ? -90 : 90, .8); en2Ring(b.x, b.y, 60); o.onImpact && o.onImpact(); }, out)
    .to(bm, {x:far.x, y:far.y, duration:D/v, ease:'none'}, out);
}
function fx1206Draws(){ return fxAtLeast('low') && !reducedMotion() && !!document.body.animate && !document.hidden; }
function vfx7Feeble(el){
  if(!el || !fxAtLeast('low') || reducedMotion() || document.hidden || !document.body.animate) return 0; const t = el.querySelector && el.querySelector('.card-tile'), r = t && t.getBoundingClientRect(); if(!r || !r.width) return 0;
  const sp = vfx7Speed(); try{ t.animate([{translate:'0 0', scale:'1 1'}, {translate:'0 4px', scale:'1.04 .9', offset:.35}, {translate:'0 1px', scale:'1.02 .96', offset:.7}, {translate:'0 0', scale:'1 1'}], {duration:560/sp, easing:'ease-in-out'}); }catch(e){}
  if(fxAtLeast('med')) fx1206Node('vfx7-feather', r.left + r.width/2, r.top + r.height*.3, [{transform:'translate(0,0) rotate(0deg)', opacity:0}, {transform:'translate(6px, 8px) rotate(30deg)', opacity:.95, offset:.25}, {transform:'translate(-4px, 22px) rotate(-20deg)', opacity:.9, offset:.6}, {transform:'translate(5px, 36px) rotate(25deg)', opacity:0}], 800/sp, 120/sp, '', 'linear');
  return 1;
}
function cd1Fells(ev){
  const m = matchState; if(!m || !ev || ev.type !== 'hitHQ' || !m.displayHqHp || !m.players) return false;
  const pid = ev.targetSide === 'A' ? 1 : 2, hq = m.players[pid] && m.players[pid].hq, shown = m.displayHqHp[ev.targetSide];
  if(!hq || hq.hp > 0 || !(shown > 0)) return false;
  const sh = (m.displayHqShield && m.displayHqShield[ev.targetSide]) || 0;
  return shown - Math.max(0, (ev.dmg || 0) - sh) <= 0;
}
function vfxcRise(age){ const t = Math.min(1, Math.max(0, age/870)); for(let i = 1; i < VFXC_RISE.length; i++){ const [t0, y0] = VFXC_RISE[i - 1], [t1, y1] = VFXC_RISE[i]; if(t <= t1) return y0 + (y1 - y0)*(t - t0)/(t1 - t0); } return 54; }
function vfxcMapNo(){ try{ const m = matchState, mid = m && m.conquestNode && m.conquestNode.mapId; return mid ? (mapNumberOf(mid) | 0) : 0; }catch(e){ return 0; } }
function vfxdScree(el){
  if(!el || !vfx7Draws()) return 0;
  vfx7Later(el, r=>{ const sp = vfx7Speed(), x = r.left + r.width/2, y = r.bottom - 2, z = Math.max(6, r.width*.08);
    for(let i = 0; i < vfxcK(5); i++){ const s = i % 2 ? 1 : -1, dx = s*r.width*(.3 + .1*(i >> 1)); vfxcN('vfxc-chip', x + s*r.width*.1, y, [[0, 0, .5, 0, 0], [dx*.5, -6 - 3*i, 1, 1, s*90], [dx, 14 + 3*i, .8, 0, s*220]], 560/sp, (40 + i*25)/sp, {c:'#8b7f70', w:z, h:z*.8}); }
    vfxcN('vfxd-puff', x, y, [[0, 0, .8, 0], [0, -4, 2.4, .9], [0, -10, 3.4, 0]], 600/sp, 60/sp); });
  return 1;
}
function effectiveScoreOf(agg, cost){
  const lethalityPct = agg.hitsLanded>0 ? (agg.kills/agg.hitsLanded)*100 : 0;
  const raw = (agg.dmgDone + agg.dmgTaken*0.4) + lethalityPct*1.5 + agg.castleDmgT5*2 + agg.lumberGen*4;
  return raw / Math.max(1, cost);
}
function forgeCopiesWorthASheet(id){ return (forgeMode === 'upgrade' || forgeMode === 'refine' || forgeMode === 'enchant') && copyModelOn() && forgeCopyGroups(id).length > 1; }
function forgeFlareUp(){
  const host = document.querySelector('.forge-scene'); if(!host || !fxAtLeast('low') || reducedMotion()) return;
  const b = document.createElement('div'); b.className = 'forge-flareup'; b.setAttribute('aria-hidden','true');
  const x = 8 + Math.random()*84; b.style.left = x + '%';
  b.innerHTML = Array.from({length:5}, (_, k)=> `<i class="ff-tongue" style="--o:${(k-2)*14}px; --h:${70 + Math.random()*90}px; animation-delay:${(k*0.06).toFixed(2)}s"></i>`).join('');
  host.appendChild(b);
  const n = fxAtLeast('high') ? 22 : 12;
  for(let i = 0; i < n; i++){
    const sp = document.createElement('i'); sp.className = 'ff-spark'; b.appendChild(sp);
    const ang = (-90 + (Math.random()*110 - 55)) * Math.PI/180, dist = 90 + Math.random()*170;
    if(sp.animate) sp.animate([{transform:'translate(0,0) scale(1)', opacity:1}, {transform:`translate(${(Math.cos(ang)*dist).toFixed(0)}px, ${(Math.sin(ang)*dist).toFixed(0)}px) scale(.3)`, opacity:0}], {duration: 700 + Math.random()*700, delay: Math.random()*250, easing:'cubic-bezier(.2,.7,.4,1)', fill:'forwards'});
  }
  try{ SoundKit.burnAway ? SoundKit.burnAway() : null; }catch(e){}
  setTimeout(()=> b.remove(), 1700);
}
function scaleTrailClaimable(){ return scaleTrailComplete() && !scaleTrailRewarded(); }
function rollCardDrop(node, mapId, opts, rng){
  if(!node) return null;
  rng = rng || Math.random;
  const repeat = !!(opts && opts.firstClear === false);
  const chance = nodeCardDropChance(mapId, node, {repeat}); if(!(chance > 0)) return null;
  const ids = repeat ? skirmishOwnDropIds(node, mapId) : [];
  if(ids.length){
    if(rng() < SKIRMISH_OWN_REPEAT_DROP){ const id = ids[Math.floor(rng() * ids.length)], d = getCardDefs()[id];
      if(d){ if(!dropRankOk(node, mapId, id, opts)) return null; unlockCardForPlayer(id, 'cardDrop'); return id; } }
    return rollSkirmishCardDrop(node, mapId, opts, fightCardDropChance(node.kind || 'skirmish'));
  }
  return rollSkirmishCardDrop(node, mapId, opts, chance);
}
function socketGemChoices(){ const st = materiaStore(); return MATERIA_KINDS.concat(MATERIA_KINDS.map(m=> socketKind(m.id + '2')).filter(k=> k && (st[k.id]||0) > 0)); }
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
function forgeSocketRemove(btn){
  if(forgeBusy || !forgeSelectedId) return;
  const id = forgeSelectedId, copy = copyByUid(id, forgeUid(id));
  const r = btn.getAttribute('aria-disabled')==='true' ? null : socketRemove(id, copy && copy.uid);
  if(!r){ denyShake(btn); return; }
  if(r.uid) forgeCopyPick = {id, uid: r.uid};
  try{ SoundKit.materiaForm(); }catch(e){}
  renderForge();
  showToast(TX(r.returned ? 'toast.h1-socket-removed' : 'toast.h1-socket-removed-lost', {name: getCardDefs()[id].name, gem: socketGemName(r.kind)}), 'ok');
}
function forgeTemperAnimation(beforeHTML, afterHTML){
  return new Promise(resolve=>{
    const stage = document.getElementById('anvilStage'), mountEl = stage && stage.querySelector('.forge-preview-wrap');
    const card = mountEl && mountEl.querySelector('.card-tile');
    if(!stage || !card || reducedMotion() || !hasGsap()){ resolve(); return; }
    if(!window.ProcFX || !ProcFX.forge){ forgeSmithAnimation(beforeHTML, afterHTML, false).then(resolve, resolve); return; }
    let f = null; try{ f = ProcFX.forge(card, {seed: 'temper:' + (forgeSelectedId || '') + ':' + Date.now()}); }catch(e){ f = null; }
    if(!f || !f.tl){ forgeSmithAnimation(beforeHTML, afterHTML, false).then(resolve, resolve); return; }
    const fxl = card.querySelector(':scope > .pfx-forge-fx');
    if(fxl){ fxl.style.left = card.offsetLeft + 'px'; fxl.style.top = card.offsetTop + 'px'; mountEl.appendChild(fxl); }
    const tl = f.tl, hammer = stage.querySelector('.forge-hammer');
    if(hammer) hammer.style.opacity = '0';
    stage.classList.add('is-hot');
    [1.9, 2.45, 3.0].forEach((at, i)=> tl.call(()=>{ try{ SoundKit.forgeHit ? SoundKit.forgeHit(i, i === 2) : SoundKit.clang(); }catch(e){} }, null, at + .15));
    tl.call(()=>{ stage.classList.remove('is-hot'); tl.timeScale(FORGE_TEMPER_SPEED.temper); tl.seek('temper', true); }, null, 3.0 + .4);
    tl.call(()=>{ try{ SoundKit.readyChime ? SoundKit.readyChime() : (SoundKit.coin && SoundKit.coin()); }catch(e){} }, null, 'temper+=0.15');
    let done = false;
    const finish = ()=>{ if(done) return; done = true;
      try{ f.destroy(); }catch(e){}
      stage.classList.remove('is-hot', 'is-quench');
      if(mountEl.isConnected) mountEl.innerHTML = afterHTML;
      resolve(); };
    tl.eventCallback('onComplete', finish);
    setTimeout(finish, 4000);
    tl.call(()=> tl.timeScale(FORGE_TEMPER_SPEED.hammer), null, 'hammer');
    tl.seek('heat').timeScale(FORGE_TEMPER_SPEED.heat).play();
  });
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
  return `<section class="hv2-sheet" aria-label="${escapeAttr(node.name || '')}"><p class="hv2-kicker">${escapeHtml(opts.kicker || TX(done ? 'ui.uiux1d-replay' : 'ui.uiux1c-next'))} · <b>${escapeHtml(node.icon || '')} ${escapeHtml(node.name || '')}</b></p>
    <div class="hv2-cards">${cards}</div>${node.flavor ? `<p class="hv2-flavor">${escapeHtml(node.flavor)}</p>` : ''}
    <div class="hv2-reward">${cnpRewardStripHTML(map.id, node, done, null)}</div>
    <button type="button" class="btn primary hv2-fight home-play home-tile" id="${escapeAttr(opts.id || 'homeFightBtn')}" data-energy-cost="${cost}"${can || opts.label ? '' : ' aria-disabled="true"'} aria-label="${escapeAttr((opts.label || _t(done ? 'Fight again' : 'Fight')) + ' · ' + (opts.sub || cost + '⚡'))}"><span>${escapeHtml(opts.label || _t(done ? 'Fight again' : 'Fight'))} ${opts.label ? '▶️' : '⚔️'}</span>${opts.sub ? `<small>${escapeHtml(opts.sub)}</small>` : ''}</button></section>`;
}
function raidTicketItemName(){ return TX('ui.raid-ticket-item-name'); }
function adminSetRaidTickets(n){
  if(!adminAllowed()) return null;
  settleRaidPoints();
  const before = Number(myCurrencies.raidPoints) || 0, after = Math.max(0, Math.min(999, Math.round(Number(n) || 0)));
  myCurrencies.raidPoints = after;
  if(after >= RAID_POINTS_MAX || !myCurrencies.raidPointsUpdatedAt) myCurrencies.raidPointsUpdatedAt = new Date().toISOString();
  saveCurrencies();
  try{ logTxn({action:'adminRaidTickets', source:'Admin', before, after}); }catch(e){}
  return after;
}
function shopRaidTicketSoldOut(){ const day = itemDay(); return shopRaidTicketInStockDay(day) && shopRaidTicketSoldDay() === day; }
function shopRaidTicketDetailHTML(){
  return `<b class="sd-name">${raidTicketItemIcon()} ${escapeHtml(raidTicketItemName())}</b><span class="sd-line">${escapeHtml(TX('ui.raid-ticket-shop-line', {cap: RAID_POINTS_MAX}))}</span><span class="sd-line">${escapeHtml(TX('ui.rename-ticket-you-carry', {n: raidTicketItems(), cap: RAID_TICKET_ITEM_CAP}))}</span><span class="sd-line">${escapeHtml(TX('ui.rw3-rt-stock', {n: shopRaidTicketStock()}))}</span><span class="sd-price">${shelfPriceHTML(RAID_TICKET_ITEM_COST)  }</span>${shopRaidTicketStock() < 1 ? `<span class="sd-why">${escapeHtml(TX(shopRaidTicketSoldOut() ? 'ui.rw3-rt-sold-out-why' : 'ui.rw3-rt-not-today-why'))}</span>` : shopRaidTicketFull() ? `<span class="sd-why">${escapeHtml(TX('ui.rename-ticket-full', {cap: RAID_TICKET_ITEM_CAP}))}</span>` : ''}`;
}
function kitSpent(m){ return kitUsesUsed(m) >= kitUsesMax(m); }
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
function openPackPopover(btn){
  let pop = document.getElementById('packPop'); if(pop){ pop.remove(); return; }
  const m = matchState; if(!itemsUsableIn(m)) return;
  const c = loadItems().counts, nUsed = kitUsesUsed(m), max = kitUsesMax(m), used = nUsed >= max;
  pop = document.createElement('div'); pop.id = 'packPop'; pop.className = 'pack-pop' + (used ? ' is-used' : ''); pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Field kit');
  const seen = loadInvSeen(), vis = invVisible(Object.keys(ITEM_DEFS).map(id=> ({key:'kit:' + id, id, count:c[id]||0})), seen); if(vis.changed) saveInvSeen(seen);
  pop.innerHTML = `<b class="pack-pop-h">🎒 Field kit <small class="pack-pop-uses${nUsed ? ' has-used' : ''}">${escapeHtml(TX('ui.kit-head-sub', {n: nUsed, max}))}</small></b>${kitGrantsItemNode(m) ? `<p class="pack-pop-boss">${escapeHtml(TX('ui.kit-boss-bonus'))}</p>` : ''}${used ? `<p class="pack-pop-why">${escapeHtml(TX('ui.kit-spent', {max}))}</p>` : ''}${vis.list.map(it=>{ const id = it.id, d = ITEM_DEFS[id], why = used ? 'used' : itemBlockReason(id, matchState), hard = why === 'used' || why === 'none';
    return `<button type="button" class="pack-item ${it.isNew ? 'is-new' : ''} ${why ? 'is-blocked' : ''}" data-item="${id}" ${hard ? 'disabled' : why ? 'aria-disabled="true"' : ''}><span class="pack-ico">${d.icon}</span><span class="pack-txt"><b>${escapeHtml(d.name)}${it.isNew ? ' <span class="inv-new is-inline">New!</span>' : ''}</b><small>${escapeHtml(d.desc)}</small>${why && !hard ? `<small class="pack-why">${escapeHtml(why)}</small>` : ''}</span><span class="pack-n">×${c[id]||0}</span></button>`; }).join('')}`;
  document.body.appendChild(pop);
  const r = btn.getBoundingClientRect(); pop.style.left = Math.max(8, Math.min(innerWidth - pop.offsetWidth - 8, r.left + r.width/2 - pop.offsetWidth/2)) + 'px'; pop.style.top = Math.max(8, r.top - pop.offsetHeight - 8) + 'px';
  pop.addEventListener('click', e=>{ const b = e.target.closest('[data-item]'); if(!b) return;
    if(useItem(b.dataset.item)){ pop.remove(); return; }
    b.classList.remove('is-shake'); void b.offsetWidth; b.classList.add('is-shake'); setTimeout(()=> b.classList.remove('is-shake'), 420); });
  setTimeout(()=> document.addEventListener('pointerdown', function off(e){ if(!pop.contains(e.target) && e.target !== btn && !(btn.contains && btn.contains(e.target))){ pop.remove(); document.removeEventListener('pointerdown', off); } }), 0);
}
function wildpathRanks(){ try{ return JSON.parse(localStorage.getItem(WILDPATH_KEY) || '{}') || {}; }catch(e){ return {}; } }
function renderSettingsLinks(){
  const el = document.getElementById('settingsLinks'); if(!el) return;
  el.innerHTML = `<button type="button" class="btn ghost small" id="settingsWorkshopBtn">✏️ Workshop</button>${adminEntryVisible() ? `<button type="button" class="btn ghost small" id="settingsAdminBtn">🛠️ Admin</button>` : ''}`;
  const w = document.getElementById('settingsWorkshopBtn'); if(w) w.onclick = ()=>{ closeAnyOpenSettingsPanel(); openWorkshopPage(); };
  const a = document.getElementById('settingsAdminBtn'); if(a) a.onclick = ()=>{ closeAnyOpenSettingsPanel(); switchTab('admin'); };
}
function bwTextDialog({title, body, value, placeholder, okLabel, readonly}){
  return new Promise(resolve=>{
    const ov = document.createElement('div'); ov.className = 'modal-overlay bw-text-dialog';
    ov.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${escapeAttr(title)}">
      <div class="modal-head-row"><h2>${escapeHtml(title)}</h2><button type="button" class="modal-close-btn" data-x aria-label="Close">✕</button></div>
      ${body ? `<p class="panel-sub">${escapeHtml(body)}</p>` : ''}
      <textarea rows="3" spellcheck="false" ${readonly ? 'readonly' : ''} placeholder="${escapeAttr(placeholder||'')}">${escapeHtml(value||'')}</textarea>
      <p class="btd-msg" aria-live="polite"></p>
      <div class="modal-actions"><button type="button" class="btn ghost" data-x>${readonly ? 'Close' : 'Cancel'}</button>
        <button type="button" class="btn primary" data-ok>${escapeHtml(okLabel || (readonly ? '📋 Copy' : 'OK'))}</button></div></div>`;
    document.body.appendChild(ov);
    const ta = ov.querySelector('textarea'), msg = ov.querySelector('.btd-msg');
    const done = v=>{ ov.remove(); resolve(v); };
    ov.querySelectorAll('[data-x]').forEach(b=> b.onclick = ()=> done(null));
    ov.onclick = e=>{ if(e.target === ov) done(null); };
    ov.onkeydown = e=>{ if(e.key==='Escape'){ e.stopPropagation(); done(null); } else if(e.key==='Enter' && !e.shiftKey && !readonly){ e.preventDefault(); ov.querySelector('[data-ok]').click(); } };
    ov.querySelector('[data-ok]').onclick = ()=>{
      if(readonly){ ta.select(); let ok = false; try{ ok = document.execCommand('copy'); }catch(e){} msg.textContent = ok ? '📋 Copied!' : 'Selected: press Ctrl/⌘ + C to copy.'; if(ok) setTimeout(()=> done(ta.value), 600); return; }
      done(ta.value);
    };
    setTimeout(()=>{ ta.focus(); if(readonly) ta.select(); }, 30);
  });
}
function adminCurrencyTapNext(n){ n = Math.max(0, Math.floor(Number(n) || 0)); return Math.min(ADMIN_RESOURCE_MAX, n < ADMIN_CUR_TAP_STEP ? n + ADMIN_CUR_TAP_STEP : n * 2); }
function shelfPriceHTML(c){ return [c.gold ? `${mapleLeafIconHTML()}${c.gold}` : '', c.gems ? `🍂${c.gems}` : ''].filter(Boolean).join(' '); }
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
function finishNurture(itemId){ const n = nestState(), e = n.eggs.find(x=> x.id === itemId); if(!e || e.kind !== 'nurture' || Date.now() < e.hatchAt) return null;
  n.eggs = n.eggs.filter(x=> x.id !== itemId); saveNestState(n);
  let done = false; if(copyModelOn()){ copyModelSync(e.cardId); const a = myCardCopies[e.cardId] || [], i = a.findIndex(c=> copyLevel(e.cardId, c) === 0); if(i >= 0){ a[i].level = 1; delete a[i].hatch; syncBestLevel(e.cardId); saveCardCopies(); done = true; try{ queueEggChoice(e.cardId, a[i].uid); }catch(err){}   } }
  if(!done) myCardLevels[e.cardId] = Math.max(1, myCardLevels[e.cardId]||0);
  saveCardLevels(); if(hatchlingIds().delete(e.cardId)) saveHatchlings(); return e.cardId; }
function nestLockedPing(b){
  if(!b) return; denyShake(b); try{ SoundKit.deny && SoundKit.deny(); }catch(e){}
  const old = b.querySelector('.ne-lock-label'); if(old) old.remove();
  const l = document.createElement('span'); l.className = 'ne-lock-label'; l.setAttribute('role', 'status'); l.textContent = TX('ui.ui21-nest-discovery'); b.appendChild(l);
  setTimeout(()=>{ try{ l.remove(); }catch(e){} }, 2200);
}
function renderPromotionPage(){
  const root = document.getElementById('view-promotion'); if(!root) return;
  root.innerHTML = `<div class="panel tu2-promo-page"><h2>⬆ ${escapeHtml(TX('ui.tu2-promo-title'))} <span class="tu2-soon-chip">${escapeHtml(TX('ui.tu2-coming-soon'))}</span></h2>
    <div class="tu2-promo-art" aria-hidden="true"><span>🃏</span><i>→</i><span>✨</span></div>
    <p>${escapeHtml(TX('ui.tu2-promo-p1'))}</p>
    <p class="panel-sub">${escapeHtml(TX('ui.tu2-promo-p2'))}</p></div>`;
}
function faction2Drawable(st, id, map, owed){ const d = getCardDefs()[id]; if(!d || !isFactionPoolDef(d) || faction2MapOf(id) > map || !factionRarityOpen(d.rarity, {map})) return 0; return Math.max(0, (st.left[id] | 0) - ((owed && owed[id]) | 0)); }
function faction2Draw(st, ids, rnd, map, owed, taken){
  if(map == null) map = trackMapReached(); if(!owed) owed = faction2Owed(st);
  const live = ids.filter(id=> faction2Drawable(st, id, map, owed) > 0); if(!live.length) return null;
  let pool = live; if(REWARD_NEW_FIRST){ const fresh = live.filter(id=> !copiesOwned(id) && !(st.given && st.given[id]) && !(taken || []).includes(id)); if(fresh.length) pool = fresh; }
  const id = factionTrackPick(pool, rnd || Math.random, {map}, x=> faction2Drawable(st, x, map, owed)); if(!id) return null;
  factionTakeOut(st, id); return id;
}
function journeysAdminOnly(){ return JOURNEYS_HIDDEN && typeof adminModeEnabled !== 'undefined' && !!adminModeEnabled; }
function pl1HeldPackCount(){ try{ return (JSON.parse(localStorage.getItem(HELD_PACKS_KEY) || '[]') || []).length; }catch(e){ return 0; } }
function mapEndPackRefs(mapId, node){
  if(!MAP_END_PACKS || !node) return [];
  const mains = mainConquestMaps(), idx = mains.findIndex(m=> m.id === mapId); if(idx < 0 || mapRewardNodeKey(mains[idx]) !== node.key) return [];
  return [{kind:'end', id: mapEndPackId(idx)}, {kind:'faction', id:'mine'}];
}
function resetGuildSkills(){ guildSkills = {guildId: null, status: 'idle', levels: {}, seeds: 0, at: Date.now()}; }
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
function res4TrailTier(pts){ return Math.max(0, Math.min(TRAIL_TIERS, Math.floor((pts || 0) / TRAIL_TIER_COST))); }
function res4TrailOpen(){ try{ return loadTutorialDone() || adminModeEnabled || devModeEnabled; }catch(e){ return false; } }
async function ui17FullReset(){
  if(!adminAllowed()) return false;
  const adminMode = adminModeEnabled;
  let failed = [];
  if(typeof sbClient !== 'undefined' && sbClient && cloudUserId && isSignedIn()) failed = await ui17CloudReset(sbClient, cloudUserId);
  try{ ui17LocalReset(localStorage, sessionStorage, {adminMode, note: failed.length ? 'fail:' + failed.join(', ') : 'ok'}); }catch(e){ console.error('[Bramblewood] full reset', e); }
  location.reload();
  return true;
}
async function socialRefresh(){
  if(!Social.ready) return;
  let data, error;
  try{ ({ data, error } = await sbClient.from('friendships').select('*')); }catch(e){ error = e; }
  if(error){ console.warn('friendships', error); Social.listError = true; if(currentTab==='friends') renderFriendsListOnly(); return; }
  Social.listError = false;
  Social.rows = data || [];
  const ids = Social.rows.map(r=> r.requester_id===cloudUserId ? r.addressee_id : r.requester_id);
  await Registry.users.get(ids);
  Social.online = net1OnlineFromSeen(socialBuckets().friends.map(f=> f.other), Date.now());
  refreshFriendsBadge();
  if(currentTab==='friends') renderFriends();
}
function npcFriendRowHTML(k, isFriend){
  const sp = DIALOGUE_SPEAKERS[k] || {}, pick = NPC_FRIEND_PICKS.find(p=> p.who === k) || {};
  return `<div class="fr-row fr-npc" data-npc-row="${k}"><div class="fr-avatar fr-npc-av" aria-hidden="true">${speakerPortraitHTML(sp)}</div>
    <div class="fr-main"><div class="fr-name">${escapeHtml(sp.name || k)}</div><div class="fr-sub">${isFriend ? '🌿 Woodland friend' : escapeHtml(pick.blurb || '')}</div></div>
    <div class="fr-actions">${isFriend ? `<button type="button" class="btn small" data-npc-hi="${k}">👋 Say hi</button>` : `<button type="button" class="btn small primary" data-npc-add="${k}">＋ Befriend</button>`}</div></div>`;
}
function wireFriends(){
  const root = document.getElementById('view-friends'); if(!root) return;
  const copy = document.getElementById('frCopyCode');
  if(copy) copy.onclick = ()=>{ bwCopy(Social.myCode || '', TX('toast.friend-code-copied')); };
  const form = document.getElementById('frSearchForm');
  if(form) form.onsubmit = async e=>{
    e.preventDefault();
    Social.searchTerm = document.getElementById('frSearchInput').value.trim(); if(!Social.searchTerm) return;
    Social.searching = true; document.getElementById('frSearchResults').innerHTML = searchResultsHTML();
    try{ Social.searchResults = await Registry.users.search(Social.searchTerm); }
    catch(err){ Social.searchResults = []; showToast(socialErrText(err), 'error'); }
    Social.searching = false; document.getElementById('frSearchResults').innerHTML = searchResultsHTML();
  };
  const cancelInv = document.getElementById('frCancelInvite');
  if(cancelInv) cancelInv.onclick = cancelMyInvite;
  root.onclick = async e=>{
    const t = e.target.closest('button'); if(!t) return;
    const run = async (fn, ok)=>{ t.disabled = true; try{ await fn(); if(ok) showToast(ok, 'ok'); await socialRefresh(); }catch(err){ showToast(socialErrText(err), 'error'); } finally{ t.disabled = false; } };
    if(t.dataset.frAdd) return run(async ()=>{ const { data, error } = await sbClient.rpc('send_friend_request', {p_target: t.dataset.frAdd}); if(error) throw error; showToast(data==='accepted' ? TX('toast.you-re-now-friends') : (data==='already_friends' ? TX('toast.already-friends') : TX('toast.friend-request-sent')), 'ok'); });
    if(t.dataset.frAccept) return run(async ()=>{ const { error } = await sbClient.rpc('respond_friend_request', {p_id: t.dataset.frAccept, p_accept: true}); if(error) throw error; }, '👥 Friend added!');
    if(t.dataset.frDecline) return run(async ()=>{ const { error } = await sbClient.rpc('respond_friend_request', {p_id: t.dataset.frDecline, p_accept: false}); if(error) throw error; });
    if(t.dataset.frRemove) return run(()=> socialRemove(t.dataset.frRemove));
    if(t.dataset.frInvite) return openInviteModal(t.dataset.frInvite);
    if(t.dataset.frMenu){
      const id = t.dataset.frMenu; const p = Registry.users._cache.get(id) || {};
      const nm = p.display_name || 'Player';
      const choice = await bwChoice({title: nm, body: '', choices: [{key:'remove', label: TX('ui.mp-remove'), primary:true}, {key:'block', label: TX('ui.modesweep1-block')}, {key:'stay', label: TX('ui.guild-rename-cancel'), ghost:true}]});
      if(choice === 'remove' && await bwAsk(TX('dialog.remove-from-your-friends', {v1: nm}))) return run(()=> socialRemove(id), 'Removed.');
      if(choice === 'block' && await bwAsk(TX('dialog.block-they-won-t-be-able', {v1: nm}))) return run(async ()=>{ const { error } = await sbClient.rpc('block_player', {p_target: id}); if(error) throw error; }, 'Blocked.');
    }
  };
}
function conquestParallaxMount(layout, map){
  if(!layout) return;
  const t = performance.now() / 1000, d = s=> `animation-delay:-${(t % (2 * s)).toFixed(1)}s`;
  layout.insertAdjacentHTML('afterbegin', `<div class="cq-par${tierNum(mapNumberOf(map.id)) >= 2 ? ' tier-2' : ''}" aria-hidden="true"><i class="cq-par-b" style="${d(55)}"></i><i class="cq-par-c" style="${d(80)}"></i></div>`);
  cqParEl = layout.firstElementChild;
}
function setVoiceLinesMode(v){ try{ localStorage.setItem(VOICE_LINES_KEY, v); }catch(e){} }
function rankOut(kind, st0, st1, r){
  const RK = BramblewoodRank, small = sh=>{ const lv = rankLv(sh); return lv ? {lv, tier: sh.tier, step: sh.step || null, soft: !!sh.soft, top: !!sh.top} : {lv: 0, n: sh.count, max: sh.need, final: !!sh.final}; };
  const out = {b: small(RK.shown(st0)), a: small(RK.shown(st1)), best: st0.best | 0}; if(r.delta == null || !out.b.lv || !out.a.lv) return out;
  const n = v=> Math.round(Number(v) || 0), d = n(st1.pts) - n(st0.pts), climb = n(r.drift), bonus = n(r.bonus), guard = n(r.delta - (r.elo + r.drift + r.bonus)), res = d - climb - bonus - guard;
  out.d = d; out.why = [[kind === 'expedition' ? 'run' : r.elo >= 0 ? 'win' : 'loss', res], [climb >= 0 ? 'climb' : 'high', climb], ['bonus', bonus], [guard < 0 ? 'cap' : 'guard', guard]].filter((x, i)=> i === 0 || x[1]);
  return out;
}
function renderRanking(){
  const kind = 'collection', RK = BramblewoodRank, L = RK.config().ladder, names = L.names.concat(L.top.name), root = document.getElementById('view-ranking'), save = rankLoad(), st = rankState(kind, save);
  const guest = !isSignedIn(), known = save.srv || rankHome[kind] || rankHomeErr[kind], board = !guest && !rankMissing && !!known, h = board ? rankHome[kind] : null;
  const place = h && h.me && h.me.place, sh = RK.shown(st, {place: h && place <= h.top ? place : 0}), lv = rankLv(sh), tier = lv ? sh.tier : 0, pts = lv && !sh.soft ? Math.floor(st.pts) : null;
  const mine = rankTab === 'group' ? ((h && h.group && h.group.rows || []).find(r=> r.me) || {}).n : place;
  const nextAt = lv && !sh.soft && !sh.top ? tier * 100 : null, next = nextAt == null ? '' : names[tier], now = new Date();
  const days = Math.ceil((Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1) - now) / 864e5), last = save.last[kind], lp = st.lastPeak, m = rankMonth();
  const fresh = lp && lp.end > 0 && !(last && last.m === m), turned = fresh ? TX(lv ? 'ui.rank2-month' : 'ui.rank2-month-place', {a: _t(names[lp.end - 1]), b: lv ? _t(names[lv - 1]) : ''}) : '';
  const you = !lv ? `<h2>?</h2><b>${escapeHtml(TX(sh.final ? 'ui.rank2-final' : 'ui.rank2-place', {n: sh.count, max: sh.need}))}</b>${rankPips(sh.count, sh.need)}<span>${escapeHtml(TX('ui.rank2-place-d', {n: sh.need}))}</span>`
    : `<h2>${rankHex(lv)}${escapeHtml(rankText(sh, sh.place))}</h2>${pts == null ? '' : `<b>${escapeHtml(TX('ui.rank2-pts', {n: pts}))}</b>`}${next ? `<span class="uwr-bar" aria-hidden="true"><i style="width:${Math.max(4, Math.min(100, pts - (tier - 1) * 100))}%"></i></span><span>${escapeHtml(TX('ui.uiswarm1-rank-next', {n: Math.max(1, Math.ceil(nextAt - st.pts)), tier: _t(next)}))}</span>` : sh.top ? `<span>${escapeHtml(TX('ui.uiswarm1-rank-top'))}</span>` : ''}`;
  const ladder = `<ol class="uwr-ladder" aria-label="${escapeAttr(TX('ui.uiswarm1-rank-ladder'))}">${names.map((t, k)=>{ const me = lv === k + 1; return `<li class="map-theme-${RANK_PLACES[Math.min(9, k)]}${me ? ' is-me' : k + 1 < lv ? ' is-past' : ''}"${me ? ' aria-current="true"' : ''}>${rankHex(k + 1)}<b>${escapeHtml(_t(t))}</b><small>${k * 100}+</small></li>`; }).reverse().join('')}</ol><p class="rank2-foot">${escapeHtml(TX('ui.rank2-no-reward'))}</p>`;
  root.innerHTML = `<div class="uwr${board ? '' : ' no-board'}">
    <div class="uwr-side">
      <section class="uwr-you map-theme-${RANK_PLACES[lv ? tier - 1 : 0]}">${you}
        ${turned ? `<div class="rank2-last"><span class="rank2-out" role="status">${escapeHtml(turned)}</span></div>` : last ? `<div class="rank2-last">${rankOutHTML(last.a && !last.a.lv ? null : last)}</div>` : ''}
        <button type="button" class="btn primary" id="uwrPlay">⚔️ ${escapeHtml(TX('ui.uiswarm1-rank-play'))}</button>
        <small><span>⏳ ${escapeHtml(TX('ui.ex5-days', {n: days, s: days === 1 ? '' : 's'}))}</span></small>
      </section>
      <div class="uwr-me">${board ? `<p><em>${mine ? '#' + mine : '–'}</em><span>${escapeHtml(TX('ui.uiswarm1-rank-you'))}</span><b>${pts == null ? '' : pts}</b></p>` : guest ? `<div class="uwr-guest">${escapeHtml(TX('ui.uiswarm1-rank-guest'))} <button type="button" class="btn small" id="uwrSignIn">${escapeHtml(TX('ui.uiswarm1-rank-signin'))}</button></div>` : rankMissing ? `<div class="uwr-guest">${escapeHtml(TX('ui.rank2-soon'))}</div>` : ''}</div>
      ${board ? ladder : ''}
    </div>
    <section class="uwr-board">${board ? `
      <div class="rank2-tabs" role="group" aria-label="${escapeAttr(_t('Ranking'))}">${[['group', '👥', 'ui.rank2-group'], ['world', '🌍', 'ui.rank2-world']].map(([k, i, t])=> `<button type="button" class="btn${rankTab === k ? ' primary' : ''}" data-rank2-tab="${k}" aria-pressed="${rankTab === k}">${i} ${escapeHtml(TX(t))}</button>`).join('')}</div>
      <div id="leaderboardBody">${rankBoardHTML(kind, sh)}</div>` : ladder}
    </section>
  </div>`;
  document.getElementById('uwrPlay').onclick = ()=>{ pl2ArenaPane = 'modes'; playSubTab = 'arena'; switchTab('play'); };
  root.querySelectorAll('[data-rank2-tab]').forEach(b=> b.onclick = ()=>{ rankTab = b.dataset.rank2Tab; renderRanking(); const f = root.querySelector(`[data-rank2-tab="${rankTab}"]`); if(f) f.focus({preventScroll: true}); });
  const si = document.getElementById('uwrSignIn'); if(si) si.onclick = async ()=>{ try{ await cloudSignInWithGoogle(); }catch(err){ showToast(authErrorText(err), 'warn'); } };
  const ask = !guest && !rankMissing;
  if(!cloudReady || ask && !sbClient) rankWaitOnce(kind);
  else if(ask && !rankHomeErr[kind] && (!rankHomeAt[kind] || rankHomeAt[kind] !== 'busy' && Date.now() - rankHomeAt[kind] > 30000)) rankHomeLoad(kind);
}
function expLegend(on){ const m = document.querySelector('.ex8-map, .ex-board'); if(m) m.classList.toggle('show', on == null ? !m.classList.contains('show') : on); }
function expeditionBack(){ const body = document.getElementById('playSubBody'); if(!body) return false;
  if(expView === 'front'){ homeGo('home'); return true; }
  if(expView === 'play' && expMapOpen && (((expeditionLoad().run || {}).pending) || {}).k === 'shop') expMapOpen = false; else { expView = expView === 'card' ? 'profile' : 'front'; expSelect = null; expArmyOpen = false; }
  renderExpeditionSubTab(body); return true; }