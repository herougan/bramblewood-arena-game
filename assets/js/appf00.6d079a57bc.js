
function migrateNodeEditSet(mapId, ed){
  if(!ed || typeof ed !== 'object') return ed;
  const fixReq = o=> (o && Array.isArray(o.requires)) ? Object.assign({}, o, {requires: o.requires.map(k=> migrateNodeKey(mapId, k))}) : o;
  const out = Object.assign({}, ed);
  if(ed.patches && typeof ed.patches === 'object'){ out.patches = {}; Object.keys(ed.patches).forEach(k=>{ out.patches[migrateNodeKey(mapId, k)] = fixReq(ed.patches[k]); }); }
  if(Array.isArray(ed.added)) out.added = ed.added.map(n=> fixReq(n && typeof n === 'object' ? Object.assign({}, n, {key: migrateNodeKey(mapId, n.key)}) : n));
  if(Array.isArray(ed.removed)) out.removed = ed.removed.map(k=> migrateNodeKey(mapId, k));
  return out;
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
function icoParts(s){ s = String(s || ''); if(s.length < 2 || typeof Intl === 'undefined' || !Intl.Segmenter || /^\p{Extended_Pictographic}\uFE0F?$/u.test(s)) return [s]; const g = [...(icoSeg || (icoSeg = new Intl.Segmenter(undefined, {granularity:'grapheme'}))).segment(s)].map(x=> x.segment);
  return g.length > 1 && g.every(x=> /\p{Extended_Pictographic}/u.test(x)) ? g : [s]; }
function transformGainOfApp(tf){ const g = tf && tf.gain; return (g && typeof g === 'object' && Object.keys(g).length) ? g : ((tf && TRANSFORM_GAIN_APP[tf.name]) || {}); }
function n1Head(k, v, e){ const n = k === 'nursing' ? numOr(v, 2) : numOr(v, 1);
  if(k === 'nursing' && e && (e.nursingWho === 'all' || e.nursingBerries)) return [`${TX('ui.skn-nursing')} ${n}`, e.nursingWho === 'all' ? TX('ui.n1-all') : '', e.nursingBerries ? TX('ui.n1-berries', {n: numOr(e.nursingBerries, 3)}) : ''].filter(Boolean).join(' – ');
  return k === 'injured' && e && e.injuredDeadly ? `${TX('ui.skn-injured')} ${n} – ${TX('ui.n1-deadly')}` : null; }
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
function thrNApp(k, e){ const v = e && e[k]; return (v === true || v == null || !(Number(v) > 0)) ? THR_APP[k].n : Math.round(Number(v)); }
function bloom2HugePill(m, me){ if(!me || !(me.hugeLock || me.hugeOwed > 0)) return ''; const now = !!me.hugeLock && !(me.hugeOwed > 0);
  return `<span class="hud-pill bloom2-huge-pill" title="${escapeAttr(TX('ui.bloom2-huge-pill-tip'))}">🦣 ${escapeHtml(TX(now ? 'ui.bloom2-huge-pill' : 'ui.bloom2-huge-next-pill'))}</span>`; }
function eng30GroundOf(m){ const none = {exalted:{1:0, 2:0}, cursed:{1:0, 2:0}, cancelled:false}; try{ return m && !m.over && m.engine && m.engine.eng30Ground && m.players ? m.engine.eng30Ground(m.players) : none; }catch(e){ return none; } }
function editionRootId(d){ return (d && d.hallOfFame && d.hallOfFame.baseId) || (d && d.id); }
function deckRankBlockFor(counts, id, defs, leaders){ try{ return BramblewoodBudget.deckRankBlock(counts, id, defs, leaders); }catch(e){ return null; } }
function archetypesOf(d){
  if(Array.isArray(d.archetypes) && d.archetypes.length) return d.archetypes;
  if(d.archetype) return [d.archetype];
  return ['Misc'];
}
function cardFrameKind(d, opts){
  opts = opts || {};
  if(opts.frameKind && CARD_FRAMES[opts.frameKind]) return opts.frameKind;
  if(opts.isCastle) return 'castle';
  if(/\b(env-card|match-field-tile)\b/.test(opts.extraClass||'')) return 'field';
  return cardBackingKind(d);
}
function cardFrameArch(d, kind){
  if(!d || (kind !== 'unit' && kind !== 'structure') || d.cardType === 'materia' || d.cardType === 'equipment') return null;
  let key = null; try{ key = cardArchetypeKey(d); }catch(e){}
  return key && CARD_ARCH_FRAMES[key] ? key : null;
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
function ui27OwnedWithSkill(k){ if(!UI27_KEEP_GATE.has(k)) return false;
  try{ const defs = Object.assign({}, CARD_DEFS_BASELINE, liveCards); for(const id of Object.keys(myCardCopies || {})){ if(!(myCardCopies[id] || []).length) continue; const e = defs[id] && defs[id].effects; if(e && (skillValOn(e[k]) || (SKILL_REVEAL_MAP[k].parts || []).some(x=> skillValOn(e[x])))) return true; } }catch(e){}
  return false; }
function revealTut12(){
  if(typeof adminModeEnabled !== 'undefined' && adminModeEnabled) return false;
  try{ if(typeof matchState !== 'undefined' && matchState && matchState.mode === 'tutorial' && !matchState.fxLib) return true; }catch(e){}
  try{ if(typeof document !== 'undefined' && document && document.getElementById){ const f = document.getElementById('factionScreen'); if(f && !f.hidden) return true; } }catch(e){}
  return false; }
function skillRevealSave(st){ try{ localStorage.setItem(SKILL_REVEAL_KEY, JSON.stringify(st)); }catch(e){} skillRevealMemo = null; }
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
function skillMetNow(){ try{ const q = seenCardIds().size + ':' + coachSeen.size + ':' + Object.keys(myCardCopies || {}).length + ':' + Object.keys(liveCards || {}).length, now = Date.now();
  if(skillMetMemo && skillMetMemo.q === q && (skillMetMemo.sync || now - skillMetMemo.at < 400 || (now - skillMetMemo.at < 20000 && document.documentElement.classList.contains('po2-open')))) return skillMetMemo.set;   const set = skillBookSeen(), memo = skillMetMemo = {q, at: now, set, sync: true}; queueMicrotask(()=>{ memo.sync = false; }); return set; }catch(e){ return null; } }
function revealAfterMet(ra){ if(!ra) return true; if(typeof adminModeEnabled !== 'undefined' && adminModeEnabled) return true;
  try{
    if(ra.map && !(typeof conquestMapCleared === 'function' && conquestMapCleared(ra.map))) return false;
    if(ra.mapNum != null){ const n = Number(ra.mapNum); if(!(loadConquestProgress().completed||[]).some(id=>{ const mid = String(id).split(':')[0]; const em = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS.find(x=> x.id === mid) : null; if(em && em.endless && !em.sub) return false;   const k = mapNumberOf(mid); return k != null && k >= n; })) return false; }
  }catch(e){ return false; }
  return true; }
function cheat2AdminOn(){ try{ return typeof adminModeEnabled !== 'undefined' && !!adminModeEnabled && typeof adminAllowed === 'function' && !!adminAllowed(); }catch(e){ return false; } }
function cheat2NoteGrant(kind, amount){ if(CHEAT2_GAIN_CAP[kind] != null && amount > 0) cheat2Mem.granted[kind] = (cheat2Mem.granted[kind] || 0) + amount; }
function cheat2Clock(serverMs){
  const st = cheat2State(), now = Date.now(), out = [];
  if(st.clock && now < st.clock - CHEAT2_BACK_MS) out.push(['clock-back', {min: Math.round((st.clock - now) / 60e3)}]);
  if(serverMs && isFinite(serverMs) && Math.abs(now - serverMs) > CHEAT2_SKEW_MS) out.push(['time-skew', {min: Math.round((now - serverMs) / 60e3)}]);
  st.clock = out.some(x=> x[0] === 'clock-back') ? now : Math.max(st.clock, now); cheat2Put(st);
  out.forEach(([k, d])=> cheat2Flag(k, d));
  if(st.flags.some(f=> f.at > st.sent)) cheat2SoonReport();
  return out.map(x=> x[0]);
}
function cheat2Boot(){
  try{ const ls = cheat2Ls(), raw = ls && ls.getItem(CHEAT2_SEALED[0]); if(raw) cheat2Rebase(JSON.parse(raw)); }catch(e){}
  cheat2SealCheck(); cheat2Clock(null);
}
function bwLoop(fn, ms, gate, idleMs){
  let id = 0, mode = 0, dead = false, last = 0;
  const ok = ()=>{ try{ return !gate || !!gate(); }catch(e){ return true; } };
  const run = ()=>{ try{ fn(); }catch(e){} };
  const set = m=>{ if(m === mode) return; if(id) clearInterval(id); id = 0; if(mode === 2) BW_SLEEP.delete(L); mode = m;
    if(m === 1) id = setInterval(()=>{ if(!ok()) set(2); else run(); }, ms);
    else if(m === 2){ last = Date.now(); BW_SLEEP.add(L); if(!bwSleepId) bwSleepId = setInterval(()=>{ if(!BW_SLEEP.size){ clearInterval(bwSleepId); bwSleepId = 0; return; } const t = Date.now(); Array.from(BW_SLEEP).forEach(x=> x.look(t)); }, 2000); }
    if(!BW_SLEEP.size && bwSleepId){ clearInterval(bwSleepId); bwSleepId = 0; } };
  const L = {wake(wasHidden){ if(dead) return; if(document.hidden) return set(0); const g = ok(); set(g ? 1 : 2); if(g && wasHidden) run(); },
    look(t){ if(mode !== 2 || t - last < (idleMs || 2000) - 50) return; last = t; if(ok()){ set(1); run(); } },
    stop(){ dead = true; set(0); } };
  BW_LOOPS.push(L); L.wake(false); return L;
}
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
function packTierOfMapNumber(n){ if(n == null || !(n >= 0)) return null; const p = PACK_SCHEDULE.find(x=> n >= x.from && n <= x.to); return p ? p.pack : PACK_SCHEDULE[PACK_SCHEDULE.length - 1].pack; }
function packIndex(){
  if(packIdxCache) return packIdxCache;
  try{ return packIndexBuild(); }catch(e){ return {first: {}, extra: {}}; }
}
function packIndexBuild(){
  const first = {}, extra = {}, all = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : [], byId = {}; all.forEach(m=> byId[m.id] = m);
  const tops = new Set(Object.keys(((typeof MAP_POOLS_BASE !== 'undefined' && MAP_POOLS_BASE) || {}).maps || {}).concat(Object.keys((typeof mapPoolEdits !== 'undefined' && mapPoolEdits) || {})));
  const note = (id, loc)=>{ const m = byId[loc]; if(packListSkipped(m)) return; const n = mapUnlockNumberOf(loc); if(n == null) return; if(!first[id] || n < first[id].n) first[id] = {n, loc}; };
  tops.forEach(top=>{ if(packListSkipped(byId[top])) return; const e = mpEntry(top);
    e.cards.forEach(id=> note(id, top)); e.special.forEach(id=> note(id, top)); Object.keys(e.submaps).forEach(s=> e.submaps[s].forEach(id=> note(id, s))); });
  const tiers = new Set([1, 2, 3, 4].concat(Object.keys(PACK_EXTRAS_BASE || {}).map(Number).filter(n=> n >= 1 && n <= 10)));
  try{ if(typeof getShopPacks === 'function') getShopPacks().forEach(p=>{ const n = +p.pool || 1; if(n >= 1 && n <= 10) tiers.add(n); }); }catch(e){}
  [...tiers].sort((a, b)=> a - b).forEach(t=> packExtrasList(t).forEach(id=>{ if(!extra[id]) extra[id] = t; }));
  return (packIdxCache = {first, extra});
}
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
function hslToRgb(h, s, l){ s /= 100; l /= 100; const k = n=> (n + h/30) % 12, a = s * Math.min(l, 1 - l), f = n=> l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return [255*f(0), 255*f(8), 255*f(4)]; }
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
function ovrSince(rows){ rows.forEach(r=>{ if(r && r.updated_at && r.updated_at > cloudOverridesSince) cloudOverridesSince = r.updated_at; }); }
function mapLayoutFileOf(mapId){ return ((MAP_LAYOUTS_BASE || {}).maps || {})[mapId] || null; }
function pl2ResultsPhase(){ try{ const m = typeof matchState !== 'undefined' ? matchState : null, tab = typeof currentTab !== 'undefined' ? currentTab : null;
  const w = document.getElementById('appWrap'); return !!(m && m.over && tab === 'play' && w && w.classList.contains('in-match') && m.mode !== 'sandbox' && !m.testKit); }catch(e){ return false; } }
function eng27FortPipsHTML(side){ const f = eng27FortOf(side); if(!f) return ''; const pips = ENG27_FORT_PIPS.filter(([k])=> f[k] > 0);
  return pips.length ? `<div class="eng27-fort" aria-label="${escapeAttr(TX('ui.eng27-fort-label'))}">${pips.map(([k, ic, tx])=> `<span class="abadge eng27-fp eng27-fp-${k}" title="${escapeAttr(TX(tx, {n: f[k]}))}">${ic}${f[k]}</span>`).join('')}</div>` : ''; }
function syncTextFilterPage(){
  let k = '';
  try{ k = currentTab + ':' + (currentTab === 'codex' ? codexSubTab : currentTab === 'play' ? playSubTab : ''); }catch(e){ return; }
  if(textFilterPage !== null && k !== textFilterPage) resetTextFilters(document, {silent:true});
  if(k !== textFilterPage){ if(neKeepFiltersOnce) neKeepFiltersOnce = false; else resetPageFilters(); }
  textFilterPage = k;
}
function resetPageFilters(){
  const z = f=>{ try{ f(); }catch(e){} };
  z(()=>{ const all = uiStickyAll(); let ch = false; Object.keys(all).forEach(p=>{ const o = all[p]; if(o && typeof o === 'object') NE_FILTER_KEYS.forEach(k=>{ if(k in o){ delete o[k]; ch = true; } }); }); if(ch) localStorage.setItem(UI_FILTERS_KEY, JSON.stringify(all)); });
  z(()=>{ Object.assign(codexFilter, {archetype:'', animal:'', phylum:'', rarity:'', series:'', sub:'', mechLine:'', kind:'', skills:[]}); });
  z(()=>{ Object.assign(deckCfState, {archetype:'', animal:'', phylum:'', rarity:'', mechLine:'', skills:[]}); });
  z(()=>{ forgeFilter = 'all'; }); z(()=>{ forgeDeckScope = 'all'; });
  z(()=>{ Object.assign(brambleFilter, {origin:'', fx:'', own:''}); }); z(()=>{ Market.rarity = ''; });
}
function fxLevelShown(){ try{ if(matchState && matchState.finishing) return 'none'; }catch(e){}   const v = fxLevelSetting(); return (fxStyle() === 'minimal' && FX_ORDER.indexOf(v) > 1) ? 'low' : v; }
function renderCodex(){
  syncTextFilterPage();
  if(codexSubTab !== 'skills') cxSideClose(true);
  try{ if(phylaUnlocked() && !adminModeEnabled) setTimeout(()=>{ try{ playDialogue('unlock_phyla', {once:true}); }catch(e){} }, 600); }catch(e){}
  try{ if(!loadDialogueFlags()[RARITY_LESSON_FLAG]) setTimeout(()=>{ try{ maybeRarityLesson(); }catch(e){} }, 900); }catch(e){}
  if((codexSubTab==='deleted' || codexSubTab==='txns' || codexSubTab==='reference') && !adminModeEnabled){ codexSubTab = 'browse'; }
  if(codexSubTab==='forge' && !tabOpen('forge')) codexSubTab = 'browse';
  const root = document.getElementById('view-codex');
  root.classList.toggle('is-forge', codexSubTab === 'forge');
  root.innerHTML = codexShell();
  try{ refreshPageBar('codex'); }catch(e){}
  root.querySelectorAll('[data-codextab]').forEach(b=> b.addEventListener('click', ()=>{
    const order = [...root.querySelectorAll('[data-codextab]')].map(x=> x.getAttribute('data-codextab'));
    const next = b.getAttribute('data-codextab'), dir = order.indexOf(next) >= order.indexOf(codexSubTab) ? 'fwd' : 'back';
    if(next === codexSubTab) return;
    codexSubTab = next; renderCodex(); codexPageTurn(dir);
  }));
  const toDeckBtn = document.getElementById('codexToDeckBtn');
  if(toDeckBtn) toDeckBtn.addEventListener('click', ()=> switchTab('deck'));
  codexTurnFn = null; codexAlbumState = null;
  { const sc = document.getElementById('codexScore'); if(sc && codexSubTab === 'browse') setTimeout(()=>{ try{ if(!sc.isConnected) return; sc.innerHTML = collectionScoreBarHTML(); wireCollectionScoreBar(sc); }catch(e){} }, 60); }
  const body = document.getElementById('codexBody');
  body.classList.remove('nav2-railed');
  if(codexSubTab==='brambles'){ body.innerHTML = bramblesTabHTML(); wireCardTileFlourish(body); wireBramblesTab(body); return; }
  if(codexSubTab==='forge' && !tabOpen('forge')) codexSubTab = 'browse';
  if(codexSubTab==='forge'){ body.innerHTML = '<div id="view-forge"></div>'; renderForge(); return; }
  try{ if(Ambience.current()==='forge') Ambience.stop(); forgeEnteredAt = 0; }catch(e){}
  if(codexSubTab==='skills' && !tabOpen('skillcodex')) codexSubTab = 'browse';
  if(codexSubTab==='maps' && !tabOpen('mapcodex')) codexSubTab = 'browse';
  if(codexSubTab==='skills'){ renderSkillBook(body); return; }
  if(codexSubTab==='maps'){ body.innerHTML = mapCodexHTML(); wireMapCodex(body); storyTwoShelf(body);   return; }
  if(codexSubTab==='reference'){ body.innerHTML = referenceHTML(); return; }
  if(codexSubTab==='puzzles'){ pzCall('pzCodex', body).then(()=>{ if(codexSubTab === 'puzzles' && !body.firstChild) body.innerHTML = `<p class="panel-sub">${escapeHtml(TX('ui.pz-offline'))}</p>`; }); return; }
  if(codexSubTab==='halloffame'){
    body.innerHTML = hallOfFameTabHTML();
    body.querySelectorAll('.hof-tile .card-tile').forEach(t=> t.addEventListener('click', ()=> openCardDetail(t.getAttribute('data-defid'), {generic:true})));
    return;
  }
  if(codexSubTab==='deleted' && adminModeEnabled){ renderDeletedTab(body); return; }
  if(codexSubTab==='txns' && adminModeEnabled){ renderTxnsTab(body); return; }
  const defs = getCardDefs();
  const archetypes = [...new Set(Object.values(defs).flatMap(d=>archetypesOf(d)))].sort();
  body.classList.add('nav2-railed');
  body.innerHTML = `<div class="nav2-rail">${''  }
    ${iconBarHTML({primary: codexLadderHTML(defs), search: {open: !!codexFilter.q, html: `<input data-text-filter autocomplete="off" id="cxSearch" type="text" aria-label="${escapeAttr(TX('ui.uiux1b-search'))}" placeholder="Search card name…" value="${escapeAttr(codexFilter.q)}">`}, sort: true, filters: {count: codexFilterCount(), id: 'cxFiltersToggle'}, overflow: true})  }
    <div class="codex-toolbar cx-holder" id="codexToolbar" hidden>
      <select id="cxArch" aria-label="${escapeAttr(TX('ui.tx-type'))}">${txTypeOptionsHTML(defs, codexFilter.archetype)  }</select>
      <select id="cxAnimal" aria-label="${escapeAttr(TX('ui.codex-animal-filter'))}"><option value="">🐾 ${escapeHtml(TX('ui.codex-all-animals'))}</option>${codexAnimalOptionsHTML(defs)}</select>${''  }
      ${phylaUnlocked() ? `<select id="cxPhylum" aria-label="${escapeAttr(TX('ui.tx-phylum'))}"><option value="">🧬 ${escapeHtml(TX('ui.tx-all-phyla'))}</option>${[...new Set(Object.values(SPECIES_PHYLUM))].sort().map(ph=> `<option value="${ph}" ${codexFilter.phylum===ph?'selected':''}>${PHYLUM_ICON[ph]||'🧬'} ${ph}</option>`).join('')}</select>` : ''}
      <select id="cxRarity" aria-label="${escapeAttr(TX('ui.codex-all-rarities'))}"><option value="">${escapeHtml(TX('ui.codex-all-rarities'))}</option>${(()=>{ const have = new Set(Object.values(defs).map(d=> d.rarity || 'common')); return RARITY_DEFS.filter(r=> have.has(r.key)).map(r=> `<option value="${r.key}" ${codexFilter.rarity===r.key?'selected':''}>${escapeHtml(r.label)}</option>`).join(''); })()}</select>${''  }
      <select id="cxSeries" aria-label="${escapeAttr(TX('ui.packs4c-series'))}" title="${escapeAttr(TX('ui.packs4c-series-tip'))}">${[['', TX('ui.packs4c-all-series')], ['series0', TX('ui.packs4c-series-0')], ['factions', TX('ui.packs4c-factions')]].map(([k, l])=> `<option value="${k}" ${(codexFilter.series||'')===k?'selected':''}>${escapeHtml(l)}</option>`).join('')}</select>${''  }
      <select id="cxSub" aria-label="${escapeAttr(TX('ui.subfac-filter'))}" title="${escapeAttr(TX('ui.subfac-filter-tip'))}">${[['', TX('ui.subfac-all')]].concat(Object.keys(SUBFACTIONS).map(k=> [k, SUBFACTIONS[k].icon + ' ' + SUBFACTIONS[k].name()])).map(([k, l])=> `<option value="${k}" ${(codexFilter.sub||'')===k?'selected':''}>${escapeHtml(l)}</option>`).join('')}</select>${''  }
      <button type="button" class="btn small cx-skill-btn" id="cxSkillBtn" aria-expanded="false" aria-controls="cxSkillPanel">✨ ${escapeHtml(TX('ui.codex-skill-filter'))}<b class="cx-fcount" ${codexSkillsChosen().length ? '' : 'hidden'}>${codexSkillsChosen().length}</b></button>
      <div class="cx-skill-panel" id="cxSkillPanel" hidden></div>${''  }
      <select id="cxMechLine" title="Archetype (resource line) filter"><option value="">All archetypes</option>${Object.entries(MECH_LINE_LABEL).filter(([k])=>k!=='none').map(([k,label])=>`<option value="${k}" ${codexFilter.mechLine===k?'selected':''}>${label}</option>`).join('')}</select>
      <select id="cxSort" aria-label="${escapeAttr(TX('ui.tx-sort'))}">${cfSortOptionsHTML(codexFilter.sort, (phylaUnlocked() ? [['phylum', ()=> TX('ui.tx-sort-phylum')]] : []).concat([['advance', ()=> TX('ui.tx-sort-advance')]]))  }</select>
      <button type="button" class="btn small" id="cxSortDir">${escapeHtml(cfDirLabel(codexFilter.dir))}</button>
      ${codexSeparateAllowed() ? `<button type="button" class="btn small ${codexGrouped() ? 'primary' : ''}" id="cxSeparate" aria-pressed="${codexGrouped()}" title="Split the Codex by where cards come from">${codexGrouped() ? '🗂️ Separated' : '🗂️ All together'}</button>` : ''}
      <select id="cxGroupBy" title="Split the Codex by where cards come from" ${adminModeEnabled && codexGrouped() ? '' : 'hidden'}>
        <option value="advance" ${(codexFilter.groupBy||'advance')==='advance'?'selected':''}>View by: Advancement</option>
        <option value="tiers" ${codexFilter.groupBy==='tiers'?'selected':''}>View by: Tiers</option>
        <option value="skirmish" ${codexFilter.groupBy==='skirmish'?'selected':''}>View by: Skirmishes</option>
        <option value="pack" ${codexFilter.groupBy==='pack'?'selected':''}>View by: Card packs</option>
        <option value="event" ${codexFilter.groupBy==='event'?'selected':''}>View by: Events</option>
        ${adminModeEnabled ? `<option value="unassigned" ${codexFilter.groupBy==='unassigned'?'selected':''}>View by: Unassigned</option>` : ''}
      </select>
      ${adminModeEnabled ? `<label class="cx-test-toggle u4-switch ${codexShowUnseen ? 'is-on' : ''}" title="Admin: also show cards this account hasn't seen yet"><input type="checkbox" role="switch" id="cxShowUnseen" ${codexShowUnseen ? 'checked' : ''}> 👁 Show unseen</label>` : ''}
      <label class="cx-test-toggle u4-switch ${codexFlatById ? 'is-on' : ''}" title="One list of every card, by card number, 40 a page (no sections)"><input type="checkbox" role="switch" id="cxFlatById" ${codexFlatById ? 'checked' : ''}> 🔢 All by ID</label>
      <select id="cxViewMode" title="Grid display density">
        <option value="album" ${codexViewMode==='album'?'selected':''}>${escapeHtml(TX('ui.codex-view-album'))}</option>
        <option value="compressed" ${codexViewMode==='compressed'?'selected':''}>View: Compressed</option>
        <option value="full" ${codexViewMode==='full'?'selected':''}>View: Full Art</option>
      </select>
      ${devModeEnabled ? `<label class="cx-test-toggle u4-switch ${codexFilter.showTest ? 'is-on' : ''}" title="Show only test cards. They are hidden from the Codex by default."><input type="checkbox" role="switch" id="cxShowTest" ${codexFilter.showTest?'checked':''}> 🧪 Test cards</label>` : ''}
    </div>
    <div class="cx-holder" id="cxKindHolder" hidden>${codexKindRowHTML()  }</div><span id="codexResultCount"></span></div>
    <div class="cx-skill-active" id="cxSkillActive" hidden></div>
    <div class="${codexViewMode==='album' ? 'al-host' : 'grid-view'} ${codexViewMode==='full'?'full-art':''}" id="codexGrid"></div>
    ${(codexStatsDefs = defs, codexStatsHTML(defs))}`;
  { let t = null; document.getElementById('cxSearch').addEventListener('input', e=>{ codexFilter.q = e.target.value; clearTimeout(t); t = setTimeout(renderCodexGrid, 120); }); }
  { const sep = document.getElementById('cxSeparate'); if(sep) sep.onclick = ()=>{ codexSeparate = !codexGrouped(); try{ localStorage.setItem('bramblewood_codex_separate', codexSeparate ? '1' : '0'); }catch(e){} sep.classList.toggle('primary', codexSeparate); sep.setAttribute('aria-pressed', codexSeparate); sep.textContent = codexSeparate ? '🗂️ Separated' : '🗂️ All together'; const gb = document.getElementById('cxGroupBy'); if(gb) gb.hidden = !(adminModeEnabled && codexSeparate); renderCodexGrid(); }; }
  wireCodexIconBar(body);
  document.getElementById('cxGroupBy').addEventListener('change', e=>{ codexFilter.groupBy = e.target.value; renderCodexGrid(); });
  { const su = document.getElementById('cxShowUnseen'); if(su) su.addEventListener('change', ()=>{ codexShowUnseen = su.checked; renderCodexGrid(); }); }
  { const fb = document.getElementById('cxFlatById'); if(fb) fb.addEventListener('change', ()=>{ codexFlatById = fb.checked; try{ localStorage.setItem('bramblewood_codex_flat_v1', codexFlatById ? '1' : '0'); }catch(e){} codexPage = 0; renderCodexGrid(); }); }
  u4WireToggles(document.getElementById('codexToolbar'));
  document.getElementById('cxArch').addEventListener('change', e=>{ codexFilter.archetype = e.target.value; renderCodexGrid(); });
  document.getElementById('cxMechLine').addEventListener('change', e=>{ codexFilter.mechLine = e.target.value; renderCodexGrid(); });
  { const ph = document.getElementById('cxPhylum'); if(ph) ph.addEventListener('change', e=>{ codexFilter.phylum = e.target.value; renderCodexGrid(); }); }
  { const an = document.getElementById('cxAnimal'); if(an) an.addEventListener('change', e=>{ codexFilter.animal = e.target.value; renderCodexGrid(); }); }
  document.getElementById('cxSort').addEventListener('change', e=>{ codexFilter.sort = e.target.value; renderCodexGrid(); });
  document.getElementById('cxSortDir').addEventListener('click', (e)=>{
    codexFilter.dir = codexFilter.dir==='desc'?'asc':'desc';
    e.currentTarget.textContent = cfDirLabel(codexFilter.dir);
    renderCodexGrid();
  });
  document.getElementById('cxViewMode').addEventListener('change', e=>{
    const was = codexViewMode; codexViewMode = e.target.value; uiStickySave('codexView', {mode: codexViewMode === 'compressed' ? 'grid' : codexViewMode});
    document.getElementById('codexGrid').classList.toggle('full-art', codexViewMode==='full');
    if((was === 'album') !== (codexViewMode === 'album')) renderCodexGrid();
  });
  { const su = document.getElementById('cxSub'); if(su) su.addEventListener('change', e=>{ codexFilter.sub = e.target.value; codexFilterBadge(); renderCodexGrid(); }); }
  { const se = document.getElementById('cxSeries'); if(se) se.addEventListener('change', e=>{ codexFilter.series = e.target.value; codexFilterBadge(); renderCodexGrid(); }); }
  { const ra = document.getElementById('cxRarity'); if(ra) ra.addEventListener('change', e=>{ codexFilter.rarity = e.target.value; codexFilterBadge(); renderCodexGrid(); }); }
  wireCodexSkillFilter();
  wireCodexKindRow();
  edCodexCreateBtn(body);
  const cxShowTest = document.getElementById('cxShowTest');
  if(cxShowTest) cxShowTest.addEventListener('change', e=>{ codexFilter.showTest = e.target.checked; renderCodexGrid(); });
  renderCodexGrid();
}
function cx5Next(defs, visible){
  const pr = loadConquestProgress(), reach = playerMapReach(); let best = null;
  Object.keys(defs).forEach(id=>{ const d = defs[id];
    if((myCardCopies[id]||[]).length || d.test || d.token || d.cardType === 'materia' || (SPELLS_SHELVED && d.cardType === 'spell') || isEasterEgg(d) || isHofVariant(d)) return;
    if(!visible(id) && [null, 'secret'].includes(cardObtainableFrom(d))) return;
    const sec = vs1Section(d, 'map', pr, reach); if(!sec || !sec.place || !sec.where) return;
    const rank = String(sec.no).padStart(3, '0') + sec.rank;
    if(!best || rank.localeCompare(best.rank, undefined, {numeric:true}) < 0) best = {id, rank, no: sec.no, where: sec.where, key: sec.key}; });
  return best;
}
function cx5Plates(gridEl){
  const put = [];
  gridEl.querySelectorAll(':scope > .al-album > .al-page').forEach(pg=>{
    const S = codexAlbumState, i = codexPage + (pg.classList.contains('pg-right') ? 1 : 0), p = S && S.pages[i], q = p && p.parts[p.parts.length - 1], id = q && q.sec.key.startsWith('vs1-m-') ? q.sec.key.slice(6) : '';
    if(!id) return;
    const grid = [...pg.querySelectorAll('.al-grid')].pop(), foot = pg.querySelector('.al-foot'), full = grid && [...grid.children].filter(e=> !e.matches('.al-slot:not(.cx-pocket)')).pop(); if(!full || !foot) return;
    const box = pg.getBoundingClientRect(), room = foot.getBoundingClientRect().top - full.getBoundingClientRect().bottom - 16;
    if(room >= 60) put.push({pg, id, h: Math.min(room, Math.round(box.width * 9 / 16)), b: box.bottom - foot.getBoundingClientRect().top + 6}); });
  put.forEach(o=>{ const e = document.createElement('i'); e.className = 'al-plate'; e.setAttribute('aria-hidden', 'true'); e.style.cssText = `height:${o.h}px; bottom:${Math.round(o.b)}px; background-image:url(${artUrl('maps/' + o.id)})`; o.pg.appendChild(e); });
}
function p3ArtOf(d, cls){ const a = /\bp3a-([\w-]+)/.exec(cls || ''), it = a && COS.item('card-skin:' + a[1]); return it && it.art ? Object.assign({}, d, {art: it.art, artPosY: null}) : d; }
function ui3TintHTML(d){
  const t = ui3TintKeys(d); if(!t.length) return '';
  return `<i class="ui3-tint" aria-hidden="true" data-tint="${t.map(x=> x[0]).join(' ')}" style="${t.map((x, i)=> `--t${i + 1}:${x[1]}`).join(';')}"></i>`;
}
function nmRefit(){ document.querySelectorAll('.nm[data-est]').forEach(el=>{ const t = document.createElement('div'); t.innerHTML = nmHTML(el.dataset.est); const f = t.firstChild, s = el.querySelector('.nmt');
  if(f.dataset.est !== undefined) return;
  ['--nm-lw', '--nm-w'].forEach(k=> el.style.setProperty(k, f.style.getPropertyValue(k)));
  ['nm-long', 'nm-xlong'].forEach(c=> el.classList.toggle(c, f.classList.contains(c)));
  const sc = f.firstChild.style.getPropertyValue('--nm-s'); if(s){ if(sc) s.style.setProperty('--nm-s', sc); else s.style.removeProperty('--nm-s'); }
  delete el.dataset.est; }); }
function amendCls(now, own){ now = Number(now)||0; own = Number(own)||0; return now > own ? 'amend-up' : now < own ? 'amend-down' : ''; }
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
function pitchYieldBadgeHTML(d){
  if(!d || !d.id) return '';
  const {resource, amount} = pitchYieldOf(d.id);
  if(resource==='lumber' && amount===1) return '';
  if(resource!=='lumber' && !(amount>0)) return '';
  return `<div class="pitchbadge" title="Gives a bonus discard reward — open the card for details">🏆</div>`;
}
function triggerIsOff(t, live, d){ return !!(live && (live.wait>0 || live.stunned || live.frozen>0 || live.asleep>0) && !t.whileWaiting && !(d && d.effects && d.effects.primed) && !TRIGGER_ALWAYS_ON.has(t.on)); }
function trigLeadIcon(t){ const on = t && t.on; return on === 'perTurn' ? '🕐' : on === 'onSacrifice' ? '🦷' : on === 'onPitch' ? '🃏' : eng28DeathTrig(t) ? '💀' : on === 'onSpawn' ? '⬆️' : on === 'onPlay' ? '🐾'   : '⚡'; }
function cp1Sig(m, rows, pid){ try{ const eng = m.engine; if(!eng || !eng.pipProgress) return ''; let o = '';
  [].concat(rows.left, rows.center, rows.right).forEach(c=>{ if(c && c.hp > 0 && c.defId) o += eng.pipProgress(m.players, pid, c).map(r=> r.left).join(',') + ';'; }); return o.replace(/[;,]/g, '') ? o : ''; }catch(e){ return ''; } }
function loadCardStats(){ try{ const o = JSON.parse(localStorage.getItem(CARD_STATS_KEY) || 'null'); if(o && typeof o === 'object' && !Array.isArray(o)) return o; }catch(e){} return {}; }
function nodeRewardCardIds(mapId, nodeKey){
  const defs = getCardDefs();
  return Object.keys(defs).filter(id=>{ const s = cardSourceOf(defs[id]); return s.kind==='map' && s.id===mapId && s.node===nodeKey && !isUnattainable(defs[id]) && !isEquipmentDef(defs[id]) && !isEasterEgg(defs[id]); });
}
function nodeFirstPackCardIds(mapId, nodeKey){
  let node = null; try{ node = (findConquestNode(mapId, nodeKey) || {}).node; }catch(e){}
  const v = node && node.firstCard != null ? node.firstCard : SKIRMISH_FIRST_PACK_CARDS[mapId + ':' + nodeKey], defs = getCardDefs();
  return [].concat(v || []).filter(id=> defs[id] && !isUnattainable(defs[id]) && !isEquipmentDef(defs[id]) && !isEasterEgg(defs[id]));
}
function levelStatsEditorHTML(){ return ensureGroup("admin").then(()=> levelStatsEditorHTML.apply(this, arguments)); }
function renderEditor(){ return ensureGroup("admin").then(()=> renderEditor.apply(this, arguments)); }
function mountEditorSide(){ return ensureGroup("admin").then(()=> mountEditorSide.apply(this, arguments)); }
function renderEditorInner(){ return ensureGroup("admin").then(()=> renderEditorInner.apply(this, arguments)); }
function eng39KindOf(){ return ensureGroup("admin").then(()=> eng39KindOf.apply(this, arguments)); }
function readEditorFormIntoCard(){ return ensureGroup("admin").then(()=> readEditorFormIntoCard.apply(this, arguments)); }
function cloudAuthBusyAdd(d){ cloudAuthBusy = Math.max(0, cloudAuthBusy + d); if(d > 0) cloudAuthBusyAt = Date.now(); cloudPendingChanged(); }
function ui12ScheduleCloudRetry(uid){
  const wait = ui12CloudRetryN < 6 ? 15000 : 60000; ui12CloudRetryN++;
  setTimeout(()=>{ if(cloudUserId === uid && !cloudSyncSettled() && cloudSessionUser && cloudSessionUser.id === uid) applySessionIdentity(cloudSessionUser).then(()=>{ if(cloudSyncSettled()) fix3AfterSignIn(true); }); }, wait);
}
function isSignedIn(){ return !!cloudUserId && !cloudIsAnonymous; }
function toastCut(t){ if(!t._out && Date.now() - t._at < 1500) toastQ.unshift(t._q); t.remove(); }
function cloudMe(uid, cols){ return sbClient.from('profiles').update({last_seen_at: new Date().toISOString()}).eq('id', uid).eq('invites.status', 'pending').gte('invites.created_at', cloudSince()).select(cols).maybeSingle(); }
function cloudAnswer(k, uid){ const c = cloudAsked, p = c && c.uid === uid && Date.now() - c.at < 20000 && c[k]; if(!p) return CLOUD_ASK[k](uid); c[k] = null; return p; }
function walletAny(){ let v = null; try{ v = JSON.parse(localStorage.getItem(WALLET_KEY) || 'null'); }catch(e){} return v || walletMem; }
function walletSame(w, b){ return Object.keys(w).every(k=> /_at$|_id$/.test(k) || (k in b && walletNum(w[k]) === walletNum(b[k]))); }
function walletRow(cur){ const o = {}; ['gold', 'gems', 'dust', 'metal', 'raid_points', 'blossoms', 'raid_shards'].forEach(k=>{ if(cur[k] != null) o[k] = cur[k]; }); return o; }
function walletStep(w, rec){ if(typeof cloudCardAdmin !== 'undefined' && cloudCardAdmin) return w;
  const up = k=> w[k] - Number(rec.b[k]), over = Object.keys(WALLET_CAP).filter(k=> k in w && rec.b[k] != null && up(k) > WALLET_CAP[k]); if(!over.length || over.some(k=> up(k) > WALLET_CAP[k] + (Number((rec.g || {})[k]) || 0))) return w;
  const o = Object.assign({}, w); over.forEach(k=>{ o[k] = Number(rec.b[k]) + WALLET_CAP[k]; }); return o; }
function walletFresh(){ if(Math.abs(Date.now() - walletSeenAt) < 60000 || !walletRec(cloudUserId) || cloudCurPushInFlight || cloudLooking) return; if(cloudJoined) cloudLook(10000); else { walletSeenAt = Date.now(); walletRead(); } }
async function walletBooked(ask, did){ try{ cloudPushCurrencies(); await walletIdle(); }catch(e){} const r = await ask(); if(did(r)) await walletRead(); return r; }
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
function net1Stable(v){ return Array.isArray(v) ? '[' + v.map(net1Stable).join(',') + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).sort().map(k=> JSON.stringify(k) + ':' + net1Stable(v[k])).join(',') + '}' : JSON.stringify(v === undefined ? null : v); }
function cloudPushDecks(now){
  if(!sbClient || !isSignedIn()) return;
  if(!cloudSyncSettled()){ deckSyncDirty = true; return; }
  deckSyncDirty = true; setDeckSyncState('syncing');
  if(deckSyncTimer){ clearTimeout(deckSyncTimer); deckSyncTimer = null; }
  if(now) return deckSyncFlush();
  deckSyncTimer = setTimeout(()=>{ deckSyncTimer = null; deckSyncFlush(); }, DECK_SYNC_DEBOUNCE_MS);
}
function deckSyncTouch(decks, now){
  now = now || Date.now(); let n = 0; const next = {};
  (decks || []).forEach(d=>{ if(!d || !d.id) return; const h = deckContentHash(d);
    if(deckSyncHashes[d.id] !== h){ d.updatedAt = Math.max(now, (Number(d.updatedAt) || 0) + 1); n++; }
    next[d.id] = h; });
  deckSyncHashes = next; return n;
}
function deckSyncRetrySoon(){ if(deckSyncRetryTimer) return; deckSyncRetryTimer = setTimeout(()=>{ deckSyncRetryTimer = null; if(isSignedIn()) deckSyncPull('retry'); }, DECK_SYNC_RETRY_MS); }
function deckSyncOnWake(){
  if(!isSignedIn() || (typeof document !== 'undefined' && document.hidden)) return;
  const t = Date.now(); if(t - deckSyncLastWake < DECK_SYNC_WAKE_MS) return; deckSyncLastWake = t;
  if(typeof cloudLook === 'function') return cloudLook();
  deckSyncPull('wake');
}
function fix3SignupPending(uid){ try{ const v = localStorage.getItem(FIX3_SIGNUP_PENDING_KEY); return !!v && !!uid && v === String(uid); }catch(e){ return false; } }
function fix3RememberAuthReturn(){ try{ const sp = fix3AuthSpot(); if(sp) sessionStorage.setItem(FIX3_AUTH_RETURN_KEY, JSON.stringify(sp)); }catch(e){} }
function saveRatingLocal(){ try{ localStorage.setItem('bramblewood_arena_rating', String(myRating)); }catch(e){} soonCheckMilestones(); }
function grantCurrency(kind, amount){
  walletAdopt();
  if(!CURRENCY_META[kind] || !(amount>0)) return;
  if(kind === 'kroon' && KROONI_RETIRED) return;
  myCurrencies[kind] = (myCurrencies[kind]||0) + amount; walletGranted(kind, amount);
  try{ if(typeof cheat2NoteGrant === 'function') cheat2NoteGrant(kind, amount); }catch(e){}
  saveCurrencies();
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
function mapEnergyBase(mapIdx){
  mapIdx = Math.max(0, mapIdx - 1);
  if(mapIdx <= 0) return [1, 2];
  if(mapIdx === 1) return [2, 3];
  if(mapIdx === 2) return [4, 4];
  let i = mapIdx - 3, c = 5, run = 2;
  while(i >= run){ i -= run; c++; run++; }
  return [c, c];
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
function currentEnergy(){ return settleEnergy().current; }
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
function loadCardCopies(){
  try{ const raw = localStorage.getItem('bramblewood_arena_card_copies'); if(raw){ const obj = JSON.parse(raw); if(obj && typeof obj==='object') return obj; } }catch(e){}
  return {};
}
function copyIsPlain(c){ return !(c && (c.foil || c.shiny || c.skin)) && !(c && c.uid && typeof socketGemByUid === 'function' && socketGemByUid(c.uid)); }
function copyCreditOf(c){ const cr = (c && c.cr) || {}; return {dust: Math.max(0, cr.dust|0), gold: Math.max(0, cr.gold|0)}; }
function copyModelOn(){ try{ return ensureCopyModel(); }catch(e){ return false; } }
function bwAdminWarm(){ if(adminModeEnabled) setTimeout(()=> ensureGroup('admin').catch(()=>{}), 0); }
function testRuleOn(k){ try{ return !!(adminModeEnabled && testRulesStored()[k]); }catch(e){ return false; } }
function migrateRenamedCardIds(){
  Object.entries(CARD_ID_RENAMED).forEach(([from, to])=>{ try{
    if(myCardCopies[from]){ myCardCopies[to] = (myCardCopies[to] || []).concat(myCardCopies[from]); delete myCardCopies[from]; saveCardCopies(); }
    if(myUnlockedCardIds.has(from)){ myUnlockedCardIds.delete(from); myUnlockedCardIds.add(to); saveUnlockedCardIds(true); }
    if(myCardLevels[from] != null){ myCardLevels[to] = Math.max(myCardLevels[to] || 0, myCardLevels[from]); delete myCardLevels[from]; saveCardLevels(true); }
    if(myDeckCounts && myDeckCounts[from]){ myDeckCounts[to] = (myDeckCounts[to] || 0) + myDeckCounts[from]; delete myDeckCounts[from]; try{ localStorage.setItem('bramblewood_arena_deck', JSON.stringify(myDeckCounts)); }catch(e){} }
  }catch(e){} });
}
function matchLeaderId(){ const defs = getCardDefs(); return myLeaderId && canLeadDef(defs[myLeaderId]) ? myLeaderId : null; }
function grantDropCastle(id){ const s = ownedDropCastles(); if(s.has(id)){ addCastleDuplicate(id, 1); return 'spare'; } s.add(id); try{ localStorage.setItem(CASTLES_OWNED_KEY, JSON.stringify([...s])); }catch(e){} return 'new'; }
function castleLeveled(base, L){ return base ? Object.assign({}, base, {health: (base.health||30) + L, level: L}) : base; }
function myCastleDef(){ const base = CHARACTER_DEFS[myCharacterId] || CHARACTER_DEFS['castle']; return brambleChar(castleLeveled(base, castleLevelOf(base && base.id))); }
function saveMyDecks(skipCloudPush){ try{ deckSyncTouch(myDecks); }catch(e){}   try{ localStorage.setItem('bramblewood_arena_decks', JSON.stringify(myDecks)); }catch(e){} if(!skipCloudPush) cloudPushDecks(); }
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
function saveCardEnchants(){ try{ localStorage.setItem('bramblewood_enchants_v1', JSON.stringify(myCardEnchants)); }catch(e){} }
function cardHasSocket(d){ return socketSlotsOf(d) > 0; }
function socketSlotsOf(d){ if(!d || d.token || d.hero || d.cardType   || d.field || (d.attack == null && d.health == null)) return 0;
  return (SOCKET_RANKS.includes(socketRankOf(d)) ? 1 : 0) + socketExtraOf(d); }
function gemParts(k){ return k ? String(k).split('+').filter(x=> x) : []; }
function socketGemOfBest(id){ socketsNormalize(id); const a = myCardCopies[id] || [], i = bestCopyIdx(id); return i >= 0 ? socketGemOfCopy(id, a[i]) : null; }
function loadDungeonRun(){
  try{
    const raw = localStorage.getItem(DUNGEON_RUN_KEY);
    if(!raw) return null;
    const parsed = JSON.parse(raw);
    if(!parsed || typeof parsed.deckCounts!=='object' || !(parsed.stage>=1)) return null;
    return parsed;
  }catch(e){ return null; }
}
async function liveRoundIn(p){
  const m = matchState; if(!m || m.mode !== 'liveRanked' || m.liveRole !== 'peer' || m.over || m.resolving || m._peerRound || document.hidden || !p || !p.before || !p.after || !Number.isInteger(p.n) || p.n < (m.round || 1) || p.n > 999 || p.n <= (m._peerRoundN || 0)) return;
  let before = p.before, after = p.after, events = liveRoundEvents(p.events); if(m.liveNetSeat === 2){ before = liveFlipSnapshot(before); after = liveFlipSnapshot(after); events = liveFlipSeats(events, ''); }
  if(!liveBoardTake(m, before) || !liveBoardTake(m, after)) return;
  m._peerRoundN = p.n; const r = m._peerRound = {state: null, held: false, t: setTimeout(()=> livePeerDone(m), Math.min(240000, 25000 + events.length * 3500))}, log = m.log;
  before.log = log; before.over = false; before.round = p.n; liveTakeState(m, before); await waitForBoardEntrances(1400); await sleep(180); if(matchState !== m || m._peerRound !== r) return;
  const gone = ()=> matchState !== m || m._peerRound !== r;
  await resolveRound({run: evs=>{ if(gone()) return false; m.players = after.players; events.forEach(e=> evs.push(e)); return !!p.over; }, settle: async over=>{
    if(gone()){ if(matchState === m && !m._peerRound){ m.resolving = false; document.documentElement.classList.remove('bw-resolving'); syncFightTimeScale(m); renderPlay(); } return; }
    const d = [1, 2].map(i=> m.players[i].hq.hp <= 0); if(over && (d[0] || d[1])){ m.winner = d[0] && d[1] ? 0 : d[0] ? 2 : 1; await fightFallAndSign(m, d[0], d[1]); }
    if(!gone()) livePeerDone(m); }});
  if(!gone() && !r.held) livePeerDone(m); }
function myGhostOwnerId(){ return cloudUserId || 'local-player'; }
function progressSnapshot(){ const d = {}; PROGRESS_KEYS.forEach(k=>{ try{ const v = localStorage.getItem(k); if(v!=null) d[k] = v; }catch(e){} }); return d; }
function progressScore(snap){
  snap = snap || {}; let s = 0;
  const j = k=>{ try{ return JSON.parse(snap[k] || 'null'); }catch(e){ return null; } };
  const cq = j('bramblewood_conquest_progress_v1'); if(cq && Array.isArray(cq.completed)) s += 10 * new Set(cq.completed).size;
  if(snap['bramblewood_arena_tutorial_done'] === '1') s += 5;
  if(snap['bramblewood_tutorial2_done_v1'] === '1') s += 5;
  const st = parseInt(snap['bramblewood_arena_tutorial_stage'] || '1', 10); if(st > 1 && st < 100) s += st - 1;
  const xp = j('bramblewood_player_xp_v1'); if(xp && typeof xp.xp === 'number' && xp.xp > 0) s += Math.floor(xp.xp / 50);
  return s;
}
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
function livePushProgress(force){
  if(!liveCanWrite()) return;
  if(!cloudSyncSettled()){ LiveData.progressPushPending = true; return; }
  const snap = progressSnapshot(), h = snapshotHash(snap);
  if(!force && h===LiveData.progressPushedHash) return;
  if(Date.now() - sf1Busy < 8000){ sf1Again = true; return; }
  const uid = cloudUserId, score = progressScore(snap), shrinkOk = progressShrinkOk();
  const cloudScore = LiveData.cloudProgress && LiveData.cloudProgress.uid === uid ? LiveData.cloudProgress.score : 0;
  if(!progressPushAllowed(score, cloudScore, shrinkOk)){
    console.warn('[Bramblewood] progress push refused: this device holds less progress than the cloud (' + score + ' < ' + cloudScore + ')');
    if(Date.now() - ui12ProgressRepullAt > 60000){ ui12ProgressRepullAt = Date.now(); livePullProgress(); }
    return;
  }
  LiveData.progressPushPending = false;
  LiveData.progressPushedHash = h;
  const now = Date.now(); LiveData.progressPushAt = now;
  try{ localStorage.setItem(PROGRESS_LOCAL_AT_KEY, String(now)); }catch(e){}
  const forget = ok=>{ if(ok !== true) LiveData.progressPushedHash = null; sf1Busy = 0; if(sf1Again){ sf1Again = false; livePushProgress(false); } };
  sf1Busy = now; sf1ProgressSend(uid, snap, h, now, shrinkOk).then(forget, forget);
}
function storyClearDock(){ if(loadTutorialDone() && loadTutorial2Done()){ dialogueEpoch++; try{ if(dialogueAdvance) dialogueAdvance(false); }catch(e){} const dl = document.querySelector('#dialogueDock .dlg-lines'); if(dl) dl.replaceChildren(); } }
function stackBusy(){ const h = document.getElementById('toastHost'); return !!(h && h.firstElementChild) || !!document.querySelector('.coach-tip, #deckSwapOverlay'  ) || [...document.querySelectorAll('.modal-overlay:not([hidden]):not(#dialogueEditorOverlay), .way-scene, .pz-screen'  )].some(o=> o.getClientRects().length); }
function loadDialogueFlags(){ try{ return JSON.parse(localStorage.getItem(DIALOGUE_FLAGS_KEY)||'{}') || {}; }catch(e){ return {}; } }
function storyScenesMode(){ try{ const v = localStorage.getItem(STORY_SCENES_KEY); return STORY_SCENES_MODES.includes(v) ? v : 'full'; }catch(e){ return 'full'; } }
function storyBossPending(mapId, node){ return !!node && !!storyFightScriptId(mapId, node)   && loadTutorialDone() && !loadDialogueFlags()['boss:' + mapId + ':' + node.key] && storyScenesMode() !== 'off'; }
function storyFightScriptId(mapId, node){ if(mapId === 'mf' && node && node.key === '1-5') return s1lBaronScript(); return node && /boss/.test(node.kind || '') && storyBanterHere(mapId, node) ? bossBanterId() : null; }
function nthFightKey(mapId, k){ const m = CONQUEST_MAPS.find(x=> x.id===mapId); const f = m ? m.nodes.filter(x=> x.kind!=='tutorial' && x.kind!=='raidboss') : []; return f[k-1] ? f[k-1].key : null; }
function loadUnlocks(){
  try{ const u = JSON.parse(localStorage.getItem(UNLOCKS_KEY)||'null'); if(u && u.unlocked) return u.sched1012 ? u : migrateSchedule20261012(u); }catch(e){}
  return migrateFeatureUnlocks();
}
function spotAvailable(spot, progress){
  progress = progress || loadConquestProgress();
  const map = CONQUEST_MAPS.find(m=> m.id===spot.map); if(!map || !isMapUnlocked(map, progress)) return false;
  const after = spotAfterKeys(spot);
  return after.every(k=> (progress.completed||[]).includes(conquestNodeId(spot.map, k)));
}
function featureUnlocked(key){ const u = loadUnlocks(); if(key === 'backpack' && !u.pack1012){ migrateBackpack(u); } return !!u.unlocked[key]; }
function migrateBackpack(u){ u.pack1012 = Date.now(); try{ const sp = FEATURE_SPOTS.find(x=> x.key==='backpack'), pr = loadConquestProgress();
  const past = (pr.completed||[]).some(id=> { const mid = String(id).split(':')[0]; const n = mapNumberOf(mid); return n != null && n >= 2; });
  if(loadTutorialDone() && (past || (sp && spotAvailable(sp, pr) && (pr.completed||[]).some(id=> String(id).startsWith(sp.map + ':'))))) u.unlocked.backpack = true; }catch(e){} saveUnlocks(u); }
function tabOpen(tab){ const sp = FEATURE_SPOTS.find(x=> x.tabs.includes(tab)); if(sp && pl2SpotHidden(sp)) return false; return !sp || featureUnlocked(sp.key); }
function areaSpriteHTML(name, fallback){
  return name ? `<img class="area-sprite" src="${artUrl('areas/' + name)}" alt="" width="48" height="48" loading="lazy" decoding="async" data-fb="${escapeAttr(fallback || '')}" onerror="this.replaceWith(document.createTextNode(this.dataset.fb))">` : fallback;
}
function waySpriteHTML(key, fallback){ const u = wayArtUrl(key);
  return u ? `<img class="way-sprite" src="${u}" alt="" loading="lazy" decoding="async" data-fb="${escapeAttr(fallback || '')}" onerror="this.replaceWith(document.createTextNode(this.dataset.fb))">` : fallback; }
function mapWellHTML(){
  if(!decorShown('m1', '~well', '0-1')) return '';
  const seen = !!loadDialogueFlags()['seen:well_m1'];
  const p = decorPos('m1', '~well', {x:67, y:79});
  const gated = !decorRevealed('m1', '~well', '0-1'), m1 = CONQUEST_MAPS.find(m=> m.id==='m1');
  return `<button type="button" class="map-well ${seen ? 'is-done' : 'is-new'} ${gated ? 'is-gated' : ''}" id="mapWell" data-lkey="~well" style="left:${p.x}%; top:${p.y}%;" title="${escapeAttr('An old well' + (m1 ? decorGateNote(m1, '~well', '0-1') : ''))}" aria-label="An old well">
    ${waySpriteHTML('well', '🪣')}
    ${seen ? '' : '<span class="map-spot-new">!</span>'}</button>`;
}
function leaveSubMap(sm, body){
  const mainEl = document.getElementById('conquestMain');
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const go = ()=>{ conquestSelectedMap = (sm.entry && sm.entry.host) || sm.parent; conquestSelectedNodeKey = null; conquestSubZoom = reduce ? null : 'out'; renderConquestSubTab(body); };
  if(!mainEl || reduce || !mainEl.animate) return go();
  const a = mainEl.animate([{transform:'none', opacity:1}, {transform:'scale(.6)', opacity:0}], {duration:220, easing:'ease-in', fill:'forwards'});
  a.onfinish = go;
}
function subMapExitHTML(map, positions){
  if(!map.sub) return '';
  const tut = map.id === 'mtut';
  if(tut && !tutorialPairDone()) return '';
  const parent = CONQUEST_MAPS.find(m=> m.id === ((map.entry && map.entry.host) || map.parent)); if(!parent) return '';
  const idx = tut ? map.nodes.findIndex(n=> n.key === 'tutorial2') : map.nodes.findIndex(n=> n.kind !== 'tutorial'), base = positions[Math.max(0, idx)] || {x:50, y:50};
  const def = tut ? {x: Math.max(6, Math.min(94, base.x + 12)), y: Math.max(10, Math.min(90, base.y - 14))}
    : map.axis === 'x' ? {x: Math.max(1, base.x - 2.6), y: Math.max(10, Math.min(90, base.y + 24))}
    : {x: Math.max(6, Math.min(94, base.x - 12)), y: Math.max(10, Math.min(90, base.y + 16))};
  const p = decorPos(map.id, tut ? '~exit-t2' : '~exit', def), key = map.nodes[Math.max(0, idx)] && map.nodes[Math.max(0, idx)].key;
  const tip = tut ? TX('map.tu2-exit-tip', {n: mapNumberOf(parent.id) ?? 0, name: parent.name}) : 'Way out — back to ' + parent.name;
  return `<svg class="map-spot-links map-exit-link" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line ${key ? `data-a="${escapeAttr(key)}" data-b="~exit"` : ''} x1="${base.x}" y1="${base.y}" x2="${p.x}" y2="${p.y}"/></svg>
    <button type="button" class="map-cave map-subexit ${isCaveSubMap(map) ? 'is-cave' : 'is-open'}" id="mapSubExit" data-lkey="~exit" style="left:${p.x}%; top:${p.y}%;" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}">
      ${isCaveSubMap(map) ? `<span class="mse-rays" aria-hidden="true"></span><span class="mc-rock" aria-hidden="true"></span><span class="mc-mouth mse-mouth" aria-hidden="true"></span><span class="mse-lamp" aria-hidden="true"></span>` : `<span class="mse-home" aria-hidden="true">${parent.icon || '🗺️'}</span>`}<span class="msc-name">${tut ? escapeHtml(TX('map.tu2-exit'))   : '↑ Way out'}</span></button>`;
}
function curioArt(c){ const f = loadDialogueFlags(); return c.paint && c.paint[f['cur:' + c.key]] || f['seen:' + c.dialogue] && c.then || c.key; }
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
function wandererState(){ const day = localDayKey(); try{ const w = JSON.parse(localStorage.getItem(WANDERER_KEY)||'{}'); return w && w.day === day ? w : {day}; }catch(e){ return {day}; } }
function mapOfNode(node){ const all = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : []; const hint = node && NODE_MAP_HINT.get(node); return (hint && all.find(m=> m.id===hint)) || all.find(m=> (m.nodes||[]).includes(node)) || null; }
function shieldRuleMult(kind){ const k = kind || 'skirmish'; return SHIELD_RULE_MULT[k] != null ? SHIELD_RULE_MULT[k] : (SHIELD_RULE_MULT[baseKind(k)] != null ? SHIELD_RULE_MULT[baseKind(k)] : 1); }
function brambleHp(v){ const n = Number(v); return n > 0 ? Math.max(1, Math.round(n * BRAMBLE_SCALE)) : v; }
function castleLineText(node){ const sc = skirmishCastle(node); return `🏰 ${sc.hp} HP${sc.shield ? ` · 🔷 ${sc.shield} ${_t('Armour')}` : ''}`; }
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
function fieldKindRows(r, defs){ if(!(r && r.fieldKinds)) return []; let list = []; try{ list = fieldKindEntries(r.fieldKinds); }catch(e){} if(!Array.isArray(list)) return [];
  return list.filter(e=> FIELD_KIND_LOOK[e.id] && fieldKindCanHold(e, r, defs)).map(e=>{ const rule = TX('ui.fk-' + e.id), codex = e.id === 'tunnelers' ? ' ' + TX('ui.fk-tunnelers-codex') : '';
    return {key: 'fk-' + e.id, fk: e.id, fkOn: e.on, icon: FIELD_KIND_LOOK[e.id][0], name: TX('ui.fk-' + e.id + '-name'), text: rule + codex, tip: '', short: rule}; }); }
function boonName(id){ return TX('ui.df3-' + id + '-name'); }
function ui23DarkLevel(m){ try{ if(!m || m.over) return ''; const r = matchFieldRules(m), d = r && r.dark; return d ? (d === 'absolute' || d === 'pitch' ? d : 'dark') : ''; }catch(e){ return ''; } }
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
function bwSoundReady(){ const go = ()=>{ try{ if(SoundKit.getMasterVolume() > 0) SoundKit.dest('fx'); }catch(e){} }; if(typeof requestIdleCallback === 'function') requestIdleCallback(go, {timeout: 4000}); else setTimeout(go, 800); }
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
function refSetIds(){ const sets = REF_DECK_SETS || {}, multi = Object.keys(sets).filter(id=> sets[id].perMap), one = Object.keys(sets).filter(id=> !sets[id].perMap);
  return [].concat(...multi.map(id=> [id].concat(Array.from({length: sets[id].n || 0}, (_, i)=> id + '-' + (i + 1))))).concat(['map'], one); }
function refMultiOf(setId){ const sets = REF_DECK_SETS || {}; if(sets[setId] && sets[setId].perMap) return {set: sets[setId], id: setId, pick: null};
  const m = /^(.+)-(\d+)$/.exec(String(setId || '')); if(m && sets[m[1]] && sets[m[1]].perMap && +m[2] >= 1 && +m[2] <= (sets[m[1]].n || 0)) return {set: sets[m[1]], id: m[1], pick: +m[2]}; return null; }
function refDeckName(name){ if(!name || !name.lead) return '';
  let lead = name.lead; try{ const d = getCardDefs()[name.lead]; if(d && d.name) lead = d.name; }catch(e){}
  const word = typeof TX === 'function' ? TX('ui.bal13-tactic-' + name.tactic) : name.tactic, roman = ['', ' II', ' III', ' IV', ' V', ' VI', ' VII', ' VIII', ' IX', ' X'][(name.n || 1) - 1] || '';
  return (typeof TX === 'function' ? TX('ui.bal13-deck-name', {lead, tactic: word}) : lead + ' ' + word) + roman; }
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
function persistMapPools(){ try{ localStorage.setItem(MAP_POOLS_KEY, JSON.stringify(mapPoolEdits)); }catch(e){} }
function mapPoolAdd(){ return ensureGroup("admin").then(()=> mapPoolAdd.apply(this, arguments)); }
function openSkirmishEditor(){ return ensureGroup("admin").then(()=> openSkirmishEditor.apply(this, arguments)); }
function saveXp(x){ try{ localStorage.setItem(XP_KEY, JSON.stringify(x)); }catch(e){} }
function res3RankEmblemFlight(node, rank){
  if(!rank) return Promise.resolve();
  let r = null; try{ r = node && node.getBoundingClientRect(); }catch(e){}
  if(!ui23Rect(r) || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return Promise.resolve();
  const size = 58, x = r.left + r.width / 2 - size / 2, y = r.top + r.height / 2 - size / 2, top = /^S/.test(rank), a = rank === 'A';
  const o = document.createElement('div'); o.className = 'res3-rank-fly' + (top ? ' ui23-rank-shine' : ''); o.setAttribute('aria-hidden', 'true');
  o.innerHTML = `<span class="rank-hex rank-${escapeAttr(rank)}"><i></i><b>${escapeHtml(rank)}</b></span>`; o.style.transform = `translate(${x}px, ${y}px)`; document.body.appendChild(o);
  try{ if(top) SoundKit.rareRise && SoundKit.rareRise(); else SoundKit.woodKnock && SoundKit.woodKnock(); }catch(e){}
  const T = (dy, sc)=> `translate(${x}px, ${y + dy}px) scale(${sc})`;
  const frames = reducedMotion() ? [{opacity:0}, {opacity:1, offset:.2}, {opacity:1, offset:.7}, {opacity:0}]
    : a ? [{opacity:0, transform:T(0, .4)}, {opacity:1, transform:T(-46, 1.15), offset:.16, easing:'ease-out'}, {transform:T(-34, 1), offset:.26, easing:'ease-in'}, {transform:T(-46, 1.06), offset:.36, easing:'ease-out'}, {transform:T(-38, 1), offset:.46}, {opacity:1, transform:T(-40, 1), offset:.84}, {opacity:0, transform:T(-56, .9)}]
    : top ? [{opacity:0, transform:T(0, .4)}, {opacity:1, transform:T(-48, 1.2), offset:.14, easing:'ease-out'}, {opacity:1, transform:T(-44, 1.08), offset:.3}, {opacity:1, transform:T(-50, 1.08), offset:.72}, {opacity:0, transform:T(-70, 1)}]
    : [{opacity:0, transform:T(0, .4)}, {opacity:1, transform:T(-40, 1.1), offset:.22, easing:'ease-out'}, {opacity:1, transform:T(-44, 1), offset:.6}, {opacity:0, transform:T(-60, .9)}];
  const ms = reducedMotion() ? 900 : a ? 2600 : top ? 3200 : 1500;
  return new Promise(res=>{ const fin = ()=>{ o.remove(); res(); };
    if(!o.animate){ setTimeout(fin, ms); return; } const an = o.animate(frames, {duration: ms, fill: 'forwards'}); an.onfinish = fin; an.oncancel = fin; });
}
function ui23InstallSkyFx(){ try{ const B = window.FX && window.FX.B; if(B && B.dusk && !B.dusk.ui23){ B.dusk = ()=> Promise.resolve(); B.dusk.ui23 = true; } }catch(e){} }
function pl2LoadMoments(){ try{ const v = JSON.parse(localStorage.getItem(PL2_MOMENTS_KEY) || '[]'); return Array.isArray(v) ? v : []; }catch(e){ return []; } }
function checkXpMilestones(){
  const x = loadXp(); const have = new Set(x.milestones);
  { const bogus = [...have].filter(id=> /^map:/.test(id) && !conquestMapCleared(id.slice(4)));
    if(bogus.length){ bogus.forEach(id=> have.delete(id)); x.xp = Math.max(0, x.xp - 300*bogus.length); x.milestones = Array.from(have); saveXp(x); refreshLevelBadge(); } }
  const fresh = xpMilestones().filter(m=> !have.has(m.id));
  if(!fresh.length) return;
  fresh.forEach(m=> have.add(m.id));
  x.milestones = Array.from(have); saveXp(x);
  const total = fresh.reduce((t,m)=> t+m.xp, 0);
  awardXp(total, fresh.length===1 ? fresh[0].label : `${fresh.length} milestones`);
  if(!(fresh.length === 1 && fresh[0].id === 'tutorial') && !rel3MomentOn() && !rewardXpBarUp()) showToast(TX('toast.xp', {total, v2: fresh.length===1 ? fresh[0].label : fresh.length + ' milestones'}), 'ok');
}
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
function ui25AnimateBadge(el, from, to){
  const bar = el && el.querySelector('.pl-bar > span'), num = el && el.querySelector('.pl-num'); if(!bar || !bar.animate) return;
  const pct = L=> Math.round(L.into / L.need * 100) + '%', ms = 650;
  const run = (a, b, dur, then)=>{ const an = bar.animate([{width:a}, {width:b}], {duration:dur, easing:'ease-out', fill:'forwards'}); an.onfinish = ()=>{ bar.style.width = b; try{ an.cancel(); }catch(e){} if(then) then(); }; };
  if(to.level > from.level){ num.textContent = '⭐ Level ' + from.level; bar.style.width = pct(from);
    run(pct(from), '100%', ms * .6, ()=>{ num.textContent = '⭐ Level ' + to.level; bar.style.width = '0%'; run('0%', pct(to), ms * .8); }); }
  else if(to.level === from.level && to.into > from.into){ bar.style.width = pct(from); run(pct(from), pct(to), ms); }
}
function questDoneDrop(n){
  if(!(n > 0)) return;
  questDonePending += n; clearTimeout(questDoneTimer);
  const go = ()=>{ const k = questDonePending; questDonePending = 0; try{ const F = window.FX && window.FX.F; if(!F || !F.errandOffer || reducedMotion() || fxLevel() === 'none') return;
    const b = (currentTab === 'home' && document.getElementById('homeChipClaim')) || document.querySelector('.topbar-wrap'), on = b && b.offsetParent;
    F.errandOffer(on ? b : null, {text: k > 1 ? `${k} quests done!` : 'Quest done!'}); try{ SoundKit.pageTurn && SoundKit.pageTurn(); }catch(e){} }catch(e){} };
  questDoneTimer = setTimeout(go, (typeof matchState !== 'undefined' && matchState) ? 2200 : 300);
}
function kitDropChance(energy){ return Math.max(0, Math.min(1, Math.round(KIT_DROP_PER_ENERGY * (Number(energy) || 0) * 10000) / 10000)); }
function syncDailyNotices(q){
  q.dailyList = Array.isArray(q.dailyList) ? q.dailyList : [];
  const hour = new Date().getHours();
  DAILY_QUEST_SLOTS.forEach((h, slot)=>{
    if(hour < h || q.dailyList.some(x=> x.slot === slot)) return;
    let qd = rollDailyQuest(q.day, slot, 0);
    for(let k = 1; k < 6 && q.dailyList.some(x=> x.counter === qd.counter && x.goal === qd.goal); k++) qd = rollDailyQuest(q.day, slot, 100 + k);
    qd.base = (q.daily||{})[qd.counter]||0; q.dailyList.push(qd);
  });
  return q;
}
function claimableQuestCount(){
  const q = loadQuestState(); let n = 0;
  q.dailyList.forEach(x=>{ if(!q.claimedDaily.includes(x.id) && dailyNoticeProgress(q, x) >= x.goal) n++; });
  visibleQuestTiers('weekly', q).forEach(t=> t.quests.forEach(x=>{ if(!q.claimedWeekly.includes(x.id) && (q.weekly[x.counter]||0) >= x.goal) n++; }));
  return n + claimableErrandCount();
}
function loadErrands(){
  let e = null; try{ e = JSON.parse(localStorage.getItem(ERRANDS_KEY)||'null'); }catch(_){}
  e = e && typeof e === 'object' ? e : {};
  e.active = Array.isArray(e.active) ? e.active : []; e.offers = Array.isArray(e.offers) ? e.offers : []; e.done = e.done|0;
  const today = (typeof localDayKey === 'function') ? localDayKey() : new Date().toDateString();
  if(e.offerDay !== today){ e.offers = []; e.offerDay = today; }
  return e;
}
function errandsOpen(){ return featureUnlocked('questboard') || (typeof adminModeEnabled !== 'undefined' && adminModeEnabled); }
function nightOnClock(d){ const h = (d || new Date()).getHours(); return h >= 20 || h < 6; }
function refreshHiddenSkirmishes(){
  const progress = loadConquestProgress(), st = hiddenState(), fresh = [];
  HIDDEN_SKIRMISHES.forEach(h=>{
    const map = CONQUEST_MAPS.find(m=> m.id === h.map); if(!map) return;
    const i = map.nodes.findIndex(n=> n.key === h.node.key), show = hiddenSkirmishShown(h, progress, st);
    if(!show){ if(i >= 0 && map.nodes[i].secret) map.nodes.splice(i, 1); return; }
    if(!st.found[h.node.key] && !(typeof adminModeEnabled !== 'undefined' && adminModeEnabled) && isMapUnlocked(map, progress)){ st.found[h.node.key] = Date.now(); fresh.push(h); }
    if(i >= 0) return;
    const plain = Object.assign({}, map, {nodes: map.nodes.filter(n=> !n.secret)}), ps = mapNodePositions(plain), ri = plain.nodes.findIndex(n=> n.key === h.near), ref = ps[ri] || {x:50, y:50};
    const pos = {x: Math.max(6, Math.min(94, ref.x + (h.dx||0))), y: Math.max(8, Math.min(92, ref.y + (h.dy||0)))};
    const patch = cleanSecretPatch(((nodeEdits[h.map]||{}).patches||{})[h.node.key]);
    map.nodes.push(Object.assign(JSON.parse(JSON.stringify(h.node)), {hidden:true, secret:true, requires: secretDesignedLinks(h.map, h.node.key), fixedPos: pos, revealHint: h.hint || ''}, patch));
  });
  if(fresh.length) saveHiddenState(st);
  return fresh;
}
function resolveSecretLinks(map, optional){
  if(!map) return; const here = new Set(map.nodes.map(n=> n.key)), skip = optional || new Set();
  const expand = (keys, seen)=>{ const out = [];
    keys.forEach(k=>{ const gone = (!here.has(k) || skip.has(k)) && secretEntryOf(map.id, k);
      if(!gone){ out.push(k); return; } if(seen.has(k)) return; seen.add(k);
      const n = map.nodes.find(x=> x.key === k), via = n && Array.isArray(n._designRequires) ? n._designRequires : secretCurrentLinks(map.id, k);
      expand(via, seen).forEach(x=> out.push(x)); });
    return [...new Set(out)]; };
  map.nodes.forEach(n=>{ if(!Array.isArray(n.requires) && !Array.isArray(n._designRequires)) return;
    if(!Array.isArray(n._designRequires)) n._designRequires = n.requires.slice();
    n.requires = skip.has(n.key) ? n._designRequires.slice() : expand(n._designRequires, new Set([n.key])); });
}
function ambushShouldTrigger(map, node){
  if(!map || !node || ambushState().triggered || !loadTutorialDone()) return false;
  const am = ambushMap(); return !!am && am.id === map.id && skirmishCode(map.id, node.key) === AMBUSH_AT;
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
function conquestDeckFree(map, node){
  const n = map ? mapNumberOf(map.id) : null, r = node && node.revealDeck;
  return n != null && n <= 5 && !(r && r !== 'win' && rankAtLeast(r, 'A'));
}
function startMapAdornments(canvas, map){
  if(!canvas || !map || reducedMotion() || !hasGsap()) return;
  const token = mapMoverToken, alive = ()=> token === mapMoverToken && canvas.isConnected;
  const cave = isCaveMap(map), dark = isDarkMap(map);
  if(cave){
    const store = snailPos[map.id] = snailPos[map.id] || Array.from({length: 1 + (Math.random() < 0.6 ? 1 : 0)}, ()=> ({x: 15 + Math.random()*70, y: 20 + Math.random()*60, a: Math.random()*Math.PI*2}));
    store.forEach(sn=>{
      const el = document.createElement('span'); el.className = 'cave-snail'; el.textContent = '🐌'; el.setAttribute('aria-hidden', 'true'); canvas.appendChild(el);
      const SPEED = 0.18;
      let last = performance.now(), trailT = 0;
      const step = now=>{ if(!alive()) return; if(document.hidden || now - last < 200){ requestAnimationFrame(step); return; } const dt = Math.min(0.5, (now - last)/1000); last = now;
        sn.x += Math.cos(sn.a)*SPEED*dt; sn.y += Math.sin(sn.a)*SPEED*dt*1.6;
        if(sn.x < 4 || sn.x > 96 || sn.y < 6 || sn.y > 94){ sn.a = Math.atan2(50 - sn.y, 50 - sn.x) + (Math.random() - 0.5)*1.2; sn.x = Math.max(4, Math.min(96, sn.x)); sn.y = Math.max(6, Math.min(94, sn.y)); }
        el.style.left = sn.x + '%'; el.style.top = sn.y + '%'; el.style.transform = `translate(-50%,-50%) scaleX(${Math.cos(sn.a) < 0 ? 1 : -1})`;
        trailT += dt; if(trailT > 1.4){ trailT = 0; const t = document.createElement('i'); t.className = 'snail-trail'; t.style.left = sn.x + '%'; t.style.top = (sn.y + 0.9) + '%'; canvas.appendChild(t); setTimeout(()=> t.remove(), 26000); }
        requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
    const layout = document.getElementById('conquestLayout'), art = layout ? getComputedStyle(layout).getPropertyValue('--map-art') : '';
    const m = art && art.match(/url\(["']?([^"')]+)["']?\)/);
    if(m) findCrystalPixels(m[1], info=>{
      if(!info || !info.pts.length) return;
      const tick = ()=>{ if(!alive()) return;
        const [ix, iy] = info.pts[Math.floor(Math.random()*info.pts.length)], p = mapArtPointToCanvas(layout, canvas, ix, iy, info.w, info.h);
        if(p.x > 1 && p.x < 99 && p.y > 1 && p.y < 99){ const sp = document.createElement('i'); sp.className = 'crystal-sparkle'; sp.style.left = p.x + '%'; sp.style.top = p.y + '%'; canvas.appendChild(sp); setTimeout(()=> sp.remove(), 1100); }
        setTimeout(tick, 700 + Math.random()*2200); };
      setTimeout(tick, 1200);
    });
  }
  if(dark){
    const glint = ()=>{ if(!alive()) return;
      let x, y, tries = 0; do { x = 8 + Math.random()*84; y = 12 + Math.random()*76; tries++; } while(tries < 12 && Math.hypot((x/100 - caveLamp.x)*1.6, y/100 - caveLamp.y) < 0.32);
      const e = document.createElement('span'); e.className = 'pred-eyes' + (Math.random() < 0.35 ? ' is-red' : ''); e.setAttribute('aria-hidden', 'true'); e.innerHTML = '<i></i><i></i>'; e.style.left = x + '%'; e.style.top = y + '%'; canvas.appendChild(e);
      setTimeout(()=> e.remove(), 3200);
      setTimeout(glint, 7000 + Math.random()*9000); };
    setTimeout(glint, 3500 + Math.random()*4000);
  }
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
function healMapProgress(){
  try{
    const p = loadConquestProgress(); let changed = false;
    if(Array.isArray(p.completed)){ const fixed = [...new Set(p.completed.map(id=> migrateNodeIdString(String(id))))];
      if(fixed.length !== p.completed.length || fixed.some((id, i)=> id !== p.completed[i])){ p.completed = fixed; changed = true; } }
    ['ranks', 'clearedAt'].forEach(f=>{ const o = p[f]; if(!o || typeof o !== 'object') return;
      Object.keys(o).forEach(k=>{ const nk = migrateNodeIdString(k); if(nk === k) return; changed = true;
        if(o[nk] == null || (f === 'ranks' && rankAtLeast(o[k], o[nk])) || (f === 'clearedAt' && o[k] < o[nk])) o[nk] = o[k]; delete o[k]; }); });
    if(changed) saveConquestProgress(p);
    const done = new Set(p.completed || []), cleared = m=>{ const f = (m.nodes || []).filter(n=> n.kind !== 'tutorial' && !/raidboss|worldboss|megaraid/.test(n.kind || '') && !(n.chance > 0) && !n.secret && !n.ambush); return f.length > 0 && f.every(n=> done.has(m.id + ':' + n.key)); };
    let far = null; for(const m of mainConquestMaps()){ if(m.reserved || m.endless || !isMapUnlocked(m, p)) continue; if(!cleared(m)) return m; far = m; }
    return far;
  }catch(e){ return null; }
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
function findConquestNode(mapId, nodeKey){
  const map = CONQUEST_MAPS.find(m=>m.id===mapId); if(!map) return null;
  const node = map.nodes.find(n=>n.key===nodeKey);
  if(!node){ const pro = PRO_KEY_RE.test(nodeKey || '') ? findProFight(nodeKey) : null; return pro && pro.map.id === mapId ? pro : null; }
  return {map, node};
}
function proMapEntries(){ return (PRO_SKIRMISHES && PRO_SKIRMISHES.maps) || {}; }
function refPlayPrefs(){ let o = null; try{ o = JSON.parse(localStorage.getItem(REF_PLAY_KEY) || 'null'); }catch(e){} o = o || {}; const set = o.v === 2 ? o.set : null; return {on: !!o.on, set: refSetIds().includes(set) ? set : refDefaultSet()}; }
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
function nodeNeedsAllLinks(node){ return !!(node && node.requiresAll && !node.requiresAny); }
function mapTrailBox(boss){ const narrow = innerWidth < 768, k = n=> Math.round(n / 20) * 20;
  const vw = innerWidth, main = document.getElementById('conquestMain'), mw = main && main.clientWidth, col = 300;
  const pc = vw >= 900 && mw ? Math.min(Math.max(920, vw * .64), mw - col - 24 - Math.max(12, Math.min(col + 24, mw - col - 24 - Math.max(584, vw * .64)))) : Math.max(420, Math.min(920, vw - 750));
  return [k(narrow ? vw - 36 : pc), k(Math.max(320, innerHeight - (narrow ? 300 : 100) - (boss ? (narrow ? 140 : 236) : 0)))]; }
function trailPath(ids, links, depth, box, seed){
  const [W, H] = box, narrow = W < 500, bw = narrow ? 84 : 112, bh = narrow ? 82 : 100, rnd = seededRng(seed), n = ids.length;
  const x0 = narrow ? 44 : 60, x1 = W - x0, y0 = 36, y1 = H - 50, D = Math.max(1, ...ids.map(i=> depth[i]));
  const wide = W >= 700, L0 = Math.max(bw, Math.min(wide ? W / 4 : 190, Math.sqrt((x1 - x0) * (y1 - y0) / Math.max(1, n)) * 1.05));
  const swing = (rnd() < .5 ? -1 : 1) * (x1 - x0) * .5, sweep = d=> W / 2 + Math.sin((D - d) / (D + .5) * Math.PI * 1.5) * swing;
  const clamp = (v, a, b)=> v < a ? a : v > b ? b : v, boss = [W / 2, -30], at = (P, j)=> j < 0 ? boss : P[j];
  const segD = (p, a, b)=>{ const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), x = p[0] - a[0] - t * dx, y = p[1] - a[1] - t * dy; return x * x + y * y; };
  const near = (bw * .55) ** 2;
  const side = (a, b, c)=> Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
  const cost = (P, lim)=>{ let c = 0;
    for(let i = 0; i < n; i++){
      for(let j = i + 1; j < n; j++){ const ox = 1 - Math.abs(P[i][0] - P[j][0]) / bw, oy = 1 - Math.abs(P[i][1] - P[j][1]) / bh; if(ox > 0 && oy > 0) c += 12 + 150 * ox * oy; }
      const ty = y1 - depth[ids[i]] / D * (y1 - y0); c += 7 * Math.pow((P[i][1] - ty) / (y1 - y0), 2);
      if(wide) c += 30 * Math.pow((P[i][0] - sweep(depth[ids[i]])) / (x1 - x0), 2);
    }
    if(c > lim) return c;
    for(let k = 0; k < links.length; k++){ const [a, b] = links[k], A = at(P, a), B = at(P, b), dx = B[0] - A[0], dy = B[1] - A[1];
      if(b >= 0){ const L = Math.sqrt(dx * dx + dy * dy), m = Math.abs(Math.atan2(dy, dx) * 180 / Math.PI) % 90, dev = Math.min(m, 90 - m);
        c += Math.pow((L - L0) / L0, 2) * 2 + (dev < 14 ? 1 + (14 - dev) / 5 : 0) + Math.max(0, dy) / H * 5; }
      for(let i = 0; i < n; i++) if(i !== a && i !== b && segD(P[i], A, B) < near) c += 8;
      if(c > lim) return c;
      for(let q = k + 1; q < links.length; q++){ const [d, e] = links[q], C = at(P, d), E = at(P, e), hub = a === d || a === e ? a : b === d || b === e ? b : null;
        if(hub === null){ if(side(A, B, C) !== side(A, B, E) && side(C, E, A) !== side(C, E, B)) c += 10; continue; }
        const o = at(P, hub), u = at(P, a === hub ? b : a), v = at(P, d === hub ? e : d);
        const ux = u[0] - o[0], uy = u[1] - o[1], vx = v[0] - o[0], vy = v[1] - o[1], cs = (ux * vx + uy * vy) / (Math.sqrt((ux * ux + uy * uy) * (vx * vx + vy * vy)) || 1);
        if(cs > -.94 && cs < .788 && Math.abs(cs) > .174) continue;
        const f = Math.acos(clamp(cs, -1, 1)) * 180 / Math.PI;
        if(f > 160) c += 2 + (f - 160) / 5; else if(f < 38) c += 2 + (38 - f) / 8; else if(Math.abs(f - 90) < 10) c += 1.5; }
      if(c > lim) return c;
    }
    return c; };
  const parent = i=>{ const l = links.find(x=> x[1] === i && x[0] >= 0); return l ? l[0] : -1; };
  let best = null, bestC = Infinity;
  for(let run = 0; run < 4; run++){
    const ph = rnd() * 6.283, w = 1.1 + rnd() * 1.1, seen = {};
    let P = ids.map(i=>{ const d = depth[i], k = seen[d] = (seen[d] || 0) + 1; return [clamp((wide ? sweep(d) : W / 2 + Math.sin(ph + d * w) * (x1 - x0) * .38) + (k - 1) * bw * (rnd() < .5 ? -1 : 1), x0, x1), clamp(y1 - d / D * (y1 - y0) + (rnd() - .5) * 30, y0, y1)]; });
    let c = cost(P, Infinity);
    for(let it = 0; it < 1400 && n; it++){
      const i = rnd() * n | 0, old = P[i], kind = rnd(), p = parent(i);
      if(kind < .35 && p >= 0){ const a = -rnd() * Math.PI * 1.3 + Math.PI * .15, r = L0 * (.7 + rnd() * .8); P[i] = [clamp(P[p][0] + Math.cos(a) * r, x0, x1), clamp(P[p][1] + Math.sin(a) * r, y0, y1)]; }
      else if(kind < .45) P[i] = [x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0)];
      else { const r = 4 + 40 * (1 - it / 1400); P[i] = [clamp(old[0] + (rnd() - .5) * 2 * r, x0, x1), clamp(old[1] + (rnd() - .5) * 2 * r, y0, y1)]; }
      const nc = cost(P, c); if(nc <= c) c = nc; else P[i] = old;
    }
    if(c < bestC){ bestC = c; best = P; }
  }
  return best.map(p=> ({x: p[0] / W * 100, y: p[1] / H * 100}));
}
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
function exitConquestImmersive(){
  if(!document.body.classList.contains('conquest-immersive')) return;
  document.body.classList.remove('conquest-immersive');
  try{ if(document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(()=>{}); }catch(e){}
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
function towerFloorCleared(node, progress){
  if(!node || !node.tower) return false;
  try{ return (progress || loadConquestProgress()).completed.includes(conquestNodeId('tw', node.key)); }catch(e){ return false; }
}
function mapCentred(pos, shown){
  const on = pos.filter((p, i)=> p && shown(i)); if(!on.length) return pos;
  const mid = k=> (Math.min(...on.map(p=> p[k])) + Math.max(...on.map(p=> p[k]))) / 2, dx = 50 - mid('x'), dy = 50 - mid('y');
  return pos.map(p=> p && Object.assign({}, p, {x: Math.min(96, Math.max(4, p.x + dx)), y: Math.min(95, Math.max(5, p.y + dy))}));
}
function syncSubtabsFade(t){ if(!t) return; const f = ()=>{ const max = t.scrollWidth - t.clientWidth; t.classList.toggle('fade-r', max > 2 && t.scrollLeft < max - 2); t.classList.toggle('fade-l', max > 2 && t.scrollLeft > 2); };
  if(!t._fadeWired){ t._fadeWired = true; t.addEventListener('scroll', f, {passive: true}); } requestAnimationFrame(()=> requestAnimationFrame(f)); }
function grantClearedBossLeaders(){
  try{
    const pr = loadConquestProgress(), defs = getCardDefs(), done = new Set(pr.completed || []);
    Object.values(defs).forEach(d=>{ const src = d && d.source; if(!src || src.kind !== 'map' || !(d.archetypes||[]).includes('Leader')) return;
      if(done.has(conquestNodeId(src.id, src.node)) && !myUnlockedCardIds.has(d.id) && !(myCardCopies[d.id]||[]).length){ if(loadDialogueFlags()['leaderGrant:' + d.id]) return; setDialogueFlag('leaderGrant:' + d.id, true);
        unlockCardForPlayer(d.id, 'conquestReward'); if(myUnlockedCardIds.has(d.id) || (myCardCopies[d.id]||[]).length) try{ showToast(TX('toast.joins-you-for-beating-that-map', {name: d.name}), 'ok'); }catch(e){} } });
  }catch(e){}
}
function swapOutAllowed(outId, newId, chosen){
  const defs = getCardDefs(), o = defs[outId], d = defs[newId]; if(!o || !d || outId === newId || o.isLeader || o.hero) return false;
  if(swapRarityIndex(o.rarity) > swapRarityIndex(d.rarity)) return false;
  { const after = Object.assign({}, myDeckCounts); after[outId] = (after[outId]||0) - 1; if(deckRankBlockFor(after, newId, defs, deckLeaderIds())) return false; }
  if((myDeckCounts[newId]||0) >= deckCopyLimit(newId, defs)) return false;
  return !!chosen || starterDeckCardIds().has(outId) || (o.attack||0) + (o.health||0) <= 3 || o.rarity === 'starter' || o.rarity === 'basic' || !!o.tutorial;
}
function swapOffersShown(){ try{ return +localStorage.getItem(SWAP_OFFERS_KEY) || 0; }catch(e){ return SWAP_OFFERS_MAX; } }
function swapTutorialDone(){ try{ return !!loadDialogueFlags()[SWAP_TUTORIAL_FLAG] || (featureUnlocked('deck') && (loadConquestProgress().completed||[]).some(id=> !/^mtut:/.test(id))); }catch(e){ return false; } }
function queueDeckSwap(item){
  if(!item || !item.id) return; pendingDeckSwap = pendingDeckSwap || [];
  const had = pendingDeckSwap.find(x=> (typeof x === 'string' ? x : x.id) === item.id);
  if(had && typeof had === 'object'){ if(item.forced) Object.assign(had, item); return; }
  if(had) return;
  pendingDeckSwap.push(item);
}
function mapTitleHold(){ const shown = !!document.querySelector('.fxg-title-stage'); if(shown && mapTitleDue) mapTitleDue = 'shown'; else if(!shown && mapTitleDue === 'shown') mapTitleDue = false;
  const on = Date.now() < mapTitleHoldUntil || shown || !!document.querySelector('.map-gate.is-opening')   || (mapTitleDue === true && Date.now() < mapTitleHoldUntil + 2500);
  if(!on){ mapTitleHoldSince = 0; mapTitleDue = false; return false; } if(!mapTitleHoldSince) mapTitleHoldSince = Date.now(); if(Date.now() - mapTitleHoldSince > 9000){ mapTitleHoldUntil = 0; mapTitleDue = false; return false; } return true; }
function pl1SwappedOut(){ try{ return new Set(JSON.parse(localStorage.getItem(PL1_SWAPPED_OUT_KEY) || '[]')); }catch(e){ return new Set(); } }
function mapBossNode(map){
  if(map.endless || map.tower || map.sub || map.id === 'mtut') return null;
  const fb = map.nodes.filter(n=> baseKind(n.kind || '') === 'finalboss'), bs = map.nodes.filter(n=> baseKind(n.kind || '') === 'boss');
  const en = map.nodes.find(n=> n.ender && /^(boss|worldboss|finalboss)$/.test(n.kind || ''));
  return en || fb[fb.length - 1] || bs[bs.length - 1] || null;
}
function mapUsesSheet(map, node){ return !!node && !adminModeEnabled && conquestDetailsKey !== node.key && !node.pro && !node.virtual && node.kind !== 'tutorial' && !map.endless && !map.tower && !isDailyDungeonMap(map) && !node.skirm && !c13NodeIsAdminTest(map.id); }
function activeRaidDef(){ const live = liveRaidDefs(); return live.find(d=> d.id === selectedRaidId) || live[0] || null; }
function loadRaidLocalRestarts(){ try{ return JSON.parse(localStorage.getItem(RAID_RESTARTS_KEY) || '[]') || []; }catch(e){ return []; } }
function myRaidInstance(def, cycle){ const n = raidInstanceMap()[def.id + ':' + cycle] | 0; return n > 1 ? n : 1; }
function currentRaidAttempts(def, cycle, inst){
  inst = inst || myRaidInstance(def, cycle);
  const live = (liveRaidParts[def.id+':'+cycle] || {}).rows || [];
  return live.concat(raidOwnAttempts(def, cycle).filter(a=> !a.pushed)).filter(a=> (a.instance || 1) === inst);
}
function raidStageText(stage){ return RaidM && RaidM.describeStage ? RaidM.describeStage(stage, raidStageOpts()) : ''; }
function wireRaidPanel(){
  const def = activeRaidDef(); if(!def) return;
  document.querySelectorAll('[data-raid-part]').forEach(b=> b.addEventListener('click', ()=>{ if(b.classList.contains('is-blocked')){ showToast(raidNoTicketsText(), 'error'); return; } startRaidPartMatch(def, b.dataset.raidPart); }));
  document.querySelectorAll('.raid2-panel [data-raid-hub]').forEach(b=> b.addEventListener('click', ()=>{ raidView = 'hub'; renderRaidSubTab(document.getElementById('playSubBody')); }));
  document.querySelectorAll('.raid2-panel [data-raid-restart]').forEach(b=> b.addEventListener('click', async ()=>{ if(await confirmAdminRestartRaid(def)) renderRaidSubTab(document.getElementById('playSubBody')); }));
  document.querySelectorAll('[data-raid-leader]').forEach(b=> b.addEventListener('click', ()=> openLoadoutPicker('leader', {raidDef: def})));
  const claims = raidClaimsFor(def);
  document.querySelectorAll('.raid2-panel [data-raid-claim]').forEach(b=> b.addEventListener('click', ()=>{ claimRaidReward(def, claims[+b.dataset.raidClaim]); renderRaidSubTab(document.getElementById('playSubBody')); }));
  const eb = document.getElementById('raidEditBtn'); if(eb) eb.addEventListener('click', ()=> openRaidEditor(def.id));
  document.querySelectorAll('[data-raid-admin-dmg]').forEach(b=> b.addEventListener('click', async ()=>{ if(!adminModeEnabled) return; b.disabled = true;
    try{ const r = await adminRaidDamage(def, Number(b.dataset.raidAdminDmg)); showToast(TX('toast.admin-raid-damage-dealt', {toLocaleString: r.dealt.toLocaleString(raidLocale()), v2: r.live ? ' (live)' : ' (this browser only)'}), 'ok'); }catch(e){ showToast((TX('toast.admin-damage-failed') + ' ') + ((e && e.message) || e), 'error'); }
    renderRaidSubTab(document.getElementById('playSubBody')); }));
  try{ fxHook('raidPanel', document.querySelector('.raid2-panel'), def); }catch(e){}
}
function raidBossBR(def, f, b){
  const defs = Object.assign({}, getCardDefs(), (b && b.overlay) || {}), cfg = (b && b.cfg) || {}, deck = cfg.deck || (f && f.deck) || {};
  const rows = Math.max(1, (cfg.rows || 3) | 0), n = Object.values(deck).reduce((a, c)=> a + (c|0), 0);
  const perDeck = n ? Object.keys(deck).reduce((t, id)=> t + (deck[id]|0) * raidCardBR(id, defs), 0) * (DECK_SIZE / n) : 0;
  const P2 = b && b.players && b.players[2], start = P2 ? P2.row.left.concat(P2.row.center, P2.row.right, ...(P2.reserve || []).map(r=> Object.values(r))) : [];
  const setUp = start.reduce((t, c)=> t + (deck[String(c.defId).split('~')[0]] ? 1 : 2) * raidCardBR(c.defId, defs), 0);
  const rounds = (f && f.rounds) || cfg.rounds || 20, unit = b && b.bossUnitId && defs[b.bossUnitId], bonus = Math.max(0, (b && b.bossHpBonus) | 0);
  const bossUnitN = unit ? [...RAID_BOSS_UNIT_ROUNDS].filter(r=> r <= rounds).length : 0;
  const bossUnits = unit ? bossUnitN * ratingWeightOf(unit) * ratingLevelFactor(cardBaseLevel(CARD_DEFS_BASELINE[unit.bossUnitOf] || defs[unit.bossUnitOf] || unit)) * (1 + bonus / Math.max(1, unit.health || 1)) : 0;
  const pool = (b && b.commonPool) || [], ro = Object.assign({}, (RaidM && RaidM.REINFORCE) || {max:2, from:2, every:1}, ((def || {}).tuning || {}).reinforce || {});
  let commonN = 0; if(pool.length) for(let r = Math.max(1, ro.from | 0); r <= rounds; r++){ if(ro.every > 1 && (r - ro.from) % Math.round(ro.every) !== 0) continue; commonN += Math.max(0, ro.max | 0); }
  const commons = commonN * (pool.length ? pool.reduce((t, id)=> t + raidCardBR(id, defs), 0) / pool.length : 0);
  const decks = rows * perDeck;
  return {total: Math.max(0, Math.round(decks + setUp + bossUnits + commons)), rows, perDeck: Math.round(perDeck), decks: Math.round(decks), setUp: Math.round(setUp), setUpCards: start.length,
    bossUnits: Math.round(bossUnits), bossUnitN, hpBonus: bonus, commons: Math.round(commons), commonN};
}
function renderRaidSubTab(body){
  try{ if(loadDialogueFlags()['raidgate_note']) setDialogueFlag('raidgate_note', false); }catch(e){}
  const wrapEl = document.getElementById('appWrap');
  if(wrapEl) wrapEl.classList.remove('wide-map');
  body.innerHTML = `
    ${(RaidM && activeRaidDef()) ? (raidView === 'raid' ? raidPanelHTML() : raidHubHTML()) : offlineRaidPanelHTML()  }
    ${ONLINE_RAID_VISIBLE ? `<details class="online-raid-details"><summary>🌐 Online Raid (needs sign-in)</summary><div id="onlineRaidBody"></div></details>` : ''}
    <section class="rh-later"><h3>${escapeHtml(TX('ui.uiswarm1-raid-later'))}</h3>
      <ul>${RAID_PREVIEWS.map(p=> `<li title="${escapeAttr(p.blurb)}"><i aria-hidden="true">${p.icon}</i><span>${p.name}</span></li>`).join('')}</ul>
    </section>`; 
  const onlineBody = document.getElementById('onlineRaidBody');
  if(onlineBody) renderOnlineRaidPanel(onlineBody);
  const orBtn = document.getElementById('offlineRaidFightBtn');
  if(orBtn) orBtn.addEventListener('click', startOfflineRaidMatch);
  if(raidView === 'raid') wireRaidPanel(); else wireRaidHub(body);
}
function loadFactionChoice(){ try{ return localStorage.getItem('bramblewood_arena_faction') || null; }catch(e){ return null; } }
function saveTutorialStage(n){ try{ localStorage.setItem('bramblewood_arena_tutorial_stage', String(n)); }catch(e){} }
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
function loadTutorialProgress(){ try{ const p = JSON.parse(localStorage.getItem(TUTORIAL_PROGRESS_KEY)||'null'); if(p && typeof p==='object') return p; }catch(e){} return {level: loadTutorialDone() ? 4 : 0}; }
function fadeInBattlefield(){ const v = document.getElementById('view-play'); if(!v || reducedMotion()) return; v.classList.remove('bf-fade-in'); void v.offsetWidth; v.classList.add('bf-fade-in'); setTimeout(()=> v.classList.remove('bf-fade-in'), 1200); }
function beginTutorialStage(stage, opts){
  saveTutorialStage(stage);
  startTutorialMatch(stage, null, opts);
}
function applyCloudTutorialCfg(r){
  if(r.deleted || !r.data || !r.data.cfg) tutorialCfg = Object.assign({}, TUTORIAL_CFG_DEFAULT);
  else tutorialCfg = Object.assign({}, TUTORIAL_CFG_DEFAULT, r.data.cfg);
  saveTutorialCfg();
}
function tutorialHighlightId(st, pick){
  const cfg = tutorialCfg || {}, set = st >= 2 ? cfg.highlight2 : cfg.highlight1;
  if(set) return set;
  if(st >= 2) return 'wandering-traveller';
  const defs = getCardDefs(), mine = Object.keys(tutorialDecksFor(1, pick || 'both').mine).filter(id=> defs[id]);
  return mine.sort((a, b)=> ((defs[b].attack||0)*1.5 + (defs[b].health||0)) - ((defs[a].attack||0)*1.5 + (defs[a].health||0)))[0] || null;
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
function tutorialMarkLevel0(id, c){
  if(typeof tutorialCopyKeepsLevel === 'function' && tutorialCopyKeepsLevel(id)) return;
  const d = copyBaseDef(id); if(!d || !c) return;
  c.level = 0; c.tut = 1; if(cardBaseLevel(d) > 0) c.hatch = 1;
}
function isFactionPoolDef(d){ const s = d && cardSourceOf(d); return !!(s && s.kind === 'pack' && (parseInt(s.tier, 10) || 1) === 11); }
function factionCopyLevel0(id){
  try{ if(!FACTION_COPY_LEVEL0 || !copyModelOn()) return; const d = copyBaseDef(id); if(!isFactionLevel0Def(d)) return;
    const a = myCardCopies[id] || [], c = a[a.length - 1]; if(!c) return;
    if(a.slice(0, -1).some(x=> x && copyLevel(id, x) > 0) || (myCardLevels[id] | 0) > cardBaseLevel(d)) return;
    c.level = 0; c.lv0 = 1; if(cardBaseLevel(d) > 0) c.hatch = 1;
    tutorialHatchlingIfAllZero(id); saveCardCopies(); }catch(e){}
}
function isEggChoiceDef(d){ return !!(isBabyLevelDef(d) && d.hatchInto); }
function fightPayTake(id){ const v = fightPayRead(); if(!v[id]) return false; delete v[id]; fightPayPut(v); return !fightPayRead()[id]; }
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
function roadMapOfFight(node){
  if(!node) return null; let map = null; try{ map = mapOfNode(node); }catch(e){} if(!map) return null;
  const k = baseKind(node.kind || 'skirmish'); if(k === 'tutorial' || (k === 'raidboss' && node.kind !== 'worldboss')) return null;
  let no = fightMapNumber(node); if(!Number.isFinite(no)) return null;
  if(node.kind === 'boss' || node.kind === 'finalboss' || node.kind === 'worldboss') no += ROAD_LEVEL_CURVE.bossMaps;
  if(map.endless && !map.tower && node.floor > 1) no += (node.floor - 1) * ENDLESS_FLOOR_CURVE.floorMaps;
  return no;
}
function bossWinArtHTML(m){ const cn = m.mode === 'conquest' && m.conquestNode, sp = cn && BOSS_SPLASH[conquestNodeId(cn.mapId, cn.nodeId)]; return sp ? `<div class="bb-win" style="--bb:url('${sp.art}'); --bp:${sp.at}" aria-hidden="true"></div>` : ''; }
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
function skaud1RetireDef(d){ const L = eng35Lib(); return L && L.retireDef && d ? L.retireDef(d) : d; }
function applyCloudReward3(r){
  const localAt = rw3State.localAt || 0, cloudAt = Date.parse(r.updated_at || '') || 0;
  if(localAt && localAt > cloudAt){ setTimeout(()=>{ if(cloudCardAdmin) rw3Publish(); }, 4000); return; }
  const d = (!r.deleted && r.data) || {}, o = x=> (x && typeof x === 'object' && !Array.isArray(x)) ? x : {}, lists = x=>{ const out = {}; Object.entries(o(x)).forEach(([k, l])=>{ if(Array.isArray(l)) out[k] = l.filter(i=> typeof i === 'string' && i); }); return out; };
  rw3State = {r: lists(d.r), f: lists(d.f), node: o(d.node), n: o(d.n), localAt: 0};
  try{ localStorage.setItem(RW3_KEY, JSON.stringify(rw3State)); }catch(e){} rw3Refresh();
}
function ar1Save(){ try{ localStorage.setItem(AR1_KEY, JSON.stringify(ar1Local)); }catch(e){} }
function flairLairMatch(m){ try{ const cn = m && m.mode === 'conquest' && m.conquestNode; if(!cn) return false; const map = CONQUEST_MAPS.find(x=> x.id === cn.mapId); return flairLairNode(map, map && map.nodes.find(n=> n.key === cn.nodeId)); }catch(e){ return false; } }
function vis3NodeFrameHTML(node){
  const b = baseKind(node && node.kind || '');
  if(b === 'boss') return '<span class="vis3-skull-frame" aria-hidden="true"></span>';
  if(b === 'elite' && node.kind !== 'dungeon') return '<span class="vis3-elite-frame" aria-hidden="true"></span>';
  return '';
}
function sbAttackMult(){ return ensureGroup("admin").then(()=> sbAttackMult.apply(this, arguments)); }
function renderStatBudget(){ return ensureGroup("admin").then(()=> renderStatBudget.apply(this, arguments)); }
function flattenConquestNodes(){
  const out = [];
  CONQUEST_MAPS.forEach(map=>{
    map.nodes.forEach(node=>{
      if(node.kind==='tutorial') return;
      out.push({mapId:map.id, mapName:map.name, mapIcon:map.icon, nodeKey:node.key, name:node.name, kind:node.kind, icon:node.icon});
    });
  });
  return out;
}
function packsetOpen(){ return ensureGroup("admin").then(()=> packsetOpen.apply(this, arguments)); }
function ui17CountingFetch(input, init){
  if(typeof cloudTestOffline === 'function' && cloudTestOffline()) return Promise.reject(new TypeError('Failed to fetch (automated browser: the live project is not called)'));
  const n = ui17Net(); n.req++;
  const path = (()=>{ try{ return new URL(typeof input === 'string' ? input : input.url).pathname; }catch(e){ return ''; } })();
  let size = 0; if(init && typeof init.body === 'string' && !path.startsWith('/auth/')){ size = new Blob([init.body]).size; if(size + (n.keep || 0) > 60000) size = 0; else { n.keep = (n.keep || 0) + size; init = Object.assign({}, init, {keepalive: true}); } }
  return fetch(input, init).finally(()=>{ n.keep = (n.keep || 0) - size; }).then(r=>{ if(r && r.status >= 400){ n.err++; n.last = {status: r.status, path, at: Date.now()}; } return r; },
    e=>{ n.err++; n.last = {status: 0, path, at: Date.now()}; throw e; });
}
function renderAdmin(){ return ensureGroup("admin").then(()=> renderAdmin.apply(this, arguments)); }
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
function renderOnlineRaidFeed(){
  const el = document.getElementById('onlineRaidFeed');
  if(!el) return;
  const rows = cloudRecentRaidAttempts;
  el.innerHTML = (rows===null) ? `<div class="empty-hint">Loading recent attempts…</div>`
    : (rows.length ? rows.map(raidAttemptRowHTML).join('') : `<div class="empty-hint">No attempts logged yet — be the first!</div>`);
  if(rows && rows.length) try{ fxHook('raidFeed', el); }catch(e){}
}
function renderOnlineRaidPanel(body){
  const rp = currentRaidPoints();
  const rpNextMs = msUntilNextRaidPointTick();
  const rpLine = rpNextMs===null ? `${rp}/${RAID_POINTS_MAX}` : `${rp}/${RAID_POINTS_MAX} ${clockText(rpNextMs)}`;
  body.innerHTML = `
    <div class="panel online-raid-panel">
      <h2>🌐 Online Raid</h2>
      <p class="panel-sub">Fixed-strength Raid Bosses, open to everyone right away — your rank: <b>${escapeHtml(rankLabel('collection'))}</b>. Each attempt costs ${RAID_POINTS_COST}🎫 Raid Point and ${ENERGY_COST.onlineRaid}⚡ Energy.</p>
      <div class="energy-pill raid-points-pill ${rp<RAID_POINTS_COST?'energy-low':''}" title="Raid Points: needed for Online Raid attempts. Refills 1 every 6 hours.">${rpLine.replace(/^(\d+\/\d+)/, '$1🎫')}</div>
      ${cloudRaidBosses===null ? `<div class="empty-hint">Loading raid bosses…</div>`
        : (cloudRaidBosses.length ? `<div class="conquest-nodes" id="onlineRaidNodeList">${cloudRaidBosses.map(onlineRaidBossCardHTML).join('')}</div>`
          : `<div class="empty-hint">${cloudRaidBossesError ? 'Couldn’t reach the raid server right now — try again shortly.' : 'No raid is open right now. The next one is on its way — see “Coming Up” below.'}</div>`)}
    </div>
    <div class="panel online-raid-feed-panel"><h2>📜 Recent Attempts</h2>
      <div id="onlineRaidFeed" class="raid-attempts-feed"><div class="empty-hint">Loading recent attempts…</div></div>
    </div>`;
  document.querySelectorAll('#onlineRaidNodeList .cn-fight').forEach(btn=>{
    const bossId = btn.getAttribute('data-bossid');
    btn.addEventListener('click', ()=> requireSignIn('to fight in Online Raid', ()=> startRaidMatch(bossId)));
  });
  setCloudPill(cloudReady, cloudReady ? (isSignedIn()?'Cloud sync active':'Playing as guest — sign in to sync and fight') : '');
  loadRecentRaidAttempts();
}
function clampDeckToLimits(counts, leaderId){
  const defs = getCardDefs(), out = {}, cut = [];
  Object.keys(counts || {}).forEach(id=>{ const n = Math.max(0, Math.round(Number(counts[id]) || 0)); if(!n || !defs[id]) return;
    const lim = id === leaderId ? 0 : deckCopyLimit(id, defs); const k = Math.min(n, lim); if(k < n) cut.push({id, from: n, to: k}); if(k > 0) out[id] = k; });
  return {counts: out, cut};
}
function deckCopyProblem(counts){
  const defs = getCardDefs();
  for(const id of Object.keys(counts || {})){ const n = counts[id] | 0, d = defs[id]; if(!d || n <= 0 || id === HERO_ID) continue;
    const cap = maxCopiesForRarity(d.rarity), owned = ownedCopiesOf(id);
    if(n > cap || n > owned) return {id, n, cap, owned}; }
  return null;
}
function deckSizeOkOrWarn(){
  if(typeof restoreMainDeck==='function' && currentTab!=='deck') restoreMainDeck();
  if(deckTotal(myDeckCounts)===DECK_SIZE){ const cp = deckCopyProblem(myDeckCounts); if(cp && !deckRefit()  ){ showToast(deckCopyProblemText(cp), 'warn'); try{ SoundKit.deny && SoundKit.deny(); }catch(e){} return false; }
    return deckRankOkOrWarn(myDeckCounts, deckLeaderIds()); }
  showToast(TX('toast.your-main-deck-has-cards-it-3', {v1: deckTotal(myDeckCounts), DECK_SIZE}), 'warn');
  return false;
}
function ribShieldStackHTML(hq){
  const L = ribLayersOf(hq), f = ribLayerFractions(L, Math.max(0, (hq && hq.shield) || 0)); if(!L.length) return '';
  return `<span class="bf-sh-stack" aria-hidden="true">${L.map((n, k)=>{ const col = ARMOUR_LAYER_COLOURS[Math.min(ARMOUR_LAYER_COLOURS.length - 1, k)];
    return `<span class="bf-sh bf-sh-${k + 1}" data-k="${k}" style="width:${(f[k] * 100).toFixed(2)}%; --sh-a:${col[0]}; --sh-b:${col[1]}; --sh-alpha:${RIB_SH_ALPHA[k % RIB_SH_ALPHA.length]}"></span>`; }).join('')}</span>`;
}
function hpRibbonHTML(m, side, label){
  const pid = side==='A' ? 1 : 2; const hq = m.players[pid].hq;
  const hp = Math.max(0, hq.hp), pct = hq.maxHp>0 ? Math.max(0, Math.min(100, hp/hq.maxHp*100)) : 0;
  return `<div class="bf-hp bf-hp-${side==='A'?'mine':'enemy'} ${pct<=30?'is-low':''}" data-hpribbon="${side}" role="img" aria-label="${escapeAttr((label||'Bramble')+': '+hp+' of '+hq.maxHp+' health' + (hq.shield > 0 ? ' · ' + TX('ui.ui3-rib-shield', {n: hq.shield}) : ''))}">
    <span class="bf-hp-label">🏰 ${escapeHtml(label||'Bramble')}</span>
    <span class="bf-hp-track"><span class="bf-hp-fill" style="width:${pct.toFixed(1)}%"${pl2RibbonFromAttr(m, side, pct)}></span>${ribShieldStackHTML(hq)}</span>
    <span class="bf-hp-num">${hp}<small>/${hq.maxHp}</small></span>${side === 'B' && m.over && m.mode !== 'sandbox' ? finalTurnPillHTML(m) : side === 'B' && m.raidRoundCap && !m.over ? raidClockPillHTML(m) : ''}</div>`;
}
function wireFacingHover(){
  const bf = document.getElementById('battlefieldEl'); if(!bf || bf.dataset.facingWired) return;
  bf.dataset.facingWired = '1';
  bf.addEventListener('pointerover', e=>{
    if(e.pointerType==='touch') return;
    const c = e.target.closest('.board-card[data-uid]'); if(!c) return;
    facingHoverUid = c.dataset.uid; tryFacingHover(c, 0);
  });
  bf.addEventListener('pointermove', e=>{
    if(e.pointerType==='touch') return;
    const c = e.target.closest('.board-card[data-uid]'); if(!c) return;
    const svg = document.getElementById('facingSvg');
    if(facingHoverUid === c.dataset.uid && c.classList.contains('is-facing-src') && svg && svg.childElementCount) return;
    const now = performance.now(); if(facingHoverUid === c.dataset.uid && now - facingMoveAt < 100) return; facingMoveAt = now;
    facingHoverUid = c.dataset.uid; tryFacingHover(c, 0);
  });
  bf.addEventListener('pointerout', e=>{
    const c = e.target.closest('.board-card[data-uid]'); if(!c) return;
    if(e.relatedTarget && c.contains(e.relatedTarget)) return;
    facingHoverUid = null; clearTimeout(facingRetryT);
    clearFacing();
  });
}
function wireDropZones(){
  wireLiveHoverSelfHeal();
  const discardZone = document.getElementById('dropDiscard');
  if(discardZone){
    const discardGraveyardHTML = () => { const m=matchState; return `<span class="dz-ico">💀</span><span>Graveyard</span><span class="dz-sub">${m?m.players[viewerHandPid(m)].graveyard.length:0} cards</span>`; };
    const discardPreviewHTML = () => {
      const draggedEl = document.querySelector('#handStrip .card-tile.dragging');
      const defId = draggedEl ? draggedEl.getAttribute('data-defid') : null;
      return `<span class="dz-ico">🗑</span><span>Discard</span><span class="dz-sub">${defId?pitchYieldPreviewHTML(defId):''}</span>`;
    };
    let discardDragActive = false;
    discardZone.addEventListener('pointermove', e=>{
      const m = matchState; if(!m || m.selectedUid==null) return;
      const hc = m.players[viewerHandPid(m)].hand.find(c=> c.uid===m.selectedUid); if(!hc) return;
      showResourceTipAbove(null, hc.defId, e.clientX, e.clientY); showPitchBadge(hc.defId);
    });
    discardZone.addEventListener('pointerleave', ()=>{ if(!discardDragActive){ hideResourceTip(); const m = matchState; if(!(m && m.selectedUid!=null)) hidePitchBadge(); } });
    discardZone.addEventListener('dragover', e=>{
      e.preventDefault(); discardZone.classList.add('dragover');
      const m = matchState;
      const draggedEl = document.querySelector('#handStrip .card-tile.dragging');
      const draggedDefId = draggedEl ? draggedEl.getAttribute('data-defid') : null;
      if(!discardDragActive && m && m.selectedUid==null){
        discardDragActive = true;
        discardZone.innerHTML = discardPreviewHTML();
        discardZone.title = discardZoneTitle(draggedDefId);
      }
      const tipDefId = draggedDefId ?? (m && m.selectedUid!=null ? (m.players[viewerHandPid(m)].hand.find(c=>c.uid===m.selectedUid)||{}).defId : null);
      if(tipDefId){ showResourceTipAbove(null, tipDefId, e.clientX, e.clientY); showPitchBadge(tipDefId); } else hideResourceTip();
    });
    discardZone.addEventListener('dragleave', e=>{
      if(discardZone.contains(e.relatedTarget)) return;
      discardZone.classList.remove('dragover');
      discardDragActive = false;
      hideResourceTip();
      const m = matchState;
      const stillHeld = document.querySelector('#handStrip .card-tile.dragging');
      if(m && m.selectedUid==null){ discardZone.innerHTML = discardGraveyardHTML(); discardZone.title = discardZoneTitle(null); }
      if(stillHeld) showPitchBadge(stillHeld.getAttribute('data-defid'));
      else if(!(m && m.selectedUid!=null)) hidePitchBadge();
    });
    discardZone.addEventListener('drop', e=>{
      e.preventDefault(); discardZone.classList.remove('dragover');
      discardDragActive = false;
      hideResourceTip(); hidePitchBadge();
      const uid = Number(e.dataTransfer.getData('text/plain'));
      if(uid) discardCardByUid(uid, e.clientX || e.clientY ? {x: e.clientX, y: e.clientY} : null);
    });
    discardZone.addEventListener('click', ()=>{ const m=matchState; if(m && m.selectedUid!=null) discardCardByUid(m.selectedUid); else if(m) toggleGravePeek(viewerHandPid(m), discardZone); });
    discardZone.addEventListener('mouseenter', ()=>{
      const m = matchState; if(!m || m.selectedUid==null) return;
      const hc = m.players[viewerHandPid(m)].hand.find(c=>c.uid===m.selectedUid);
      if(hc) showResourceTipAbove(discardZone, hc.defId);
    });
    discardZone.addEventListener('mouseleave', ()=> hideResourceTip());
  }
  const skipZone = document.getElementById('skipZone');
  if(skipZone) skipZone.addEventListener('click', ()=>{ const m2 = matchState; if(m2 && battle1CanFinish(m2)) battle1Finishing(m2, true); skipTurn(); });
  wireFacingHover();
  try{ mountBattleWeather(matchState); }catch(e){}
  if(!lightningTimer) try{ scheduleLightning(matchState); }catch(e){}
  try{ mountCaveLamp(matchState); }catch(e){}
  try{ maybeDeckShuffle(matchState); }catch(e){}
  if(matchState && !matchState._pixRevealed){ matchState._pixRevealed = true; if(!document.querySelector('.vs-opener, .vs-screen')) try{ pixelReveal(); }catch(e){} }
  try{ syncMatchAmbience(matchState); }catch(e){}
  const logHud = document.getElementById('battleLogHudBtn');
  if(logHud) logHud.addEventListener('click', ()=>{ const t = document.getElementById('battleLogToggle'); if(t) t.click(); });
  const battleLogToggle = document.getElementById('battleLogToggle');
  if(battleLogToggle) battleLogToggle.addEventListener('click', ()=>{
    battleLogOpen = !battleLogOpen;
    try{ localStorage.setItem('bramblewood_battlelog_open', battleLogOpen ? '1' : '0'); }catch(e){}
    const panel = battleLogToggle.closest('.battle-log-panel');
    if(panel) panel.classList.toggle('collapsed', !battleLogOpen);
    if(battleLogOpen) pinBattleLog(null, true);
    const chevron = battleLogToggle.querySelector('.battle-log-chevron');
    if(chevron) chevron.textContent = battleLogOpen ? '▾' : '▸';
  });
  const battleLogClose = document.getElementById('battleLogClose');
  if(battleLogClose) battleLogClose.addEventListener('click', e=>{
    e.stopPropagation(); e.preventDefault();
    if(battleLogOpen && battleLogToggle) battleLogToggle.click();
  });
  if(battleLogClose) battleLogClose.addEventListener('keydown', e=>{ if(e.key==='Enter' || e.key===' ') e.stopPropagation(); });
  const mForRow = matchState;
  if(mForRow){
    const ownRowId = viewerHandPid(mForRow)===1 ? 'rowMine' : 'rowEnemy';
    const ownRow = document.getElementById(ownRowId);
    if(ownRow){
      ownRow.addEventListener('dragover', e=>{
        if(ownRow.classList.contains('row-play-disabled')) return;
        e.preventDefault();
        ownRow.classList.add('row-dragover');
        if(isSlotMatch(mForRow)){ highlightSlotTarget(ownRow, nearestSlotTarget(ownRow, e.clientX)); return; }
        const rect = ownRow.getBoundingClientRect();
        const side = gravitySideAt(ownRow, e.clientX);
        const centerEmpty = ownRowCenterEmpty(mForRow);
        ownRow.classList.toggle('drag-center', centerEmpty);
        ownRow.classList.toggle('drag-side-left', !centerEmpty && side==='left');
        ownRow.classList.toggle('drag-side-right', !centerEmpty && side==='right');
        showPlacementPreview(ownRow, side);
      });
      ownRow.addEventListener('dragleave', e=>{
        if(!ownRow.contains(e.relatedTarget)){
          ownRow.classList.remove('row-dragover', 'drag-side-left', 'drag-side-right', 'drag-center');
          highlightSlotTarget(ownRow, null);
          clearPlacementPreview();
        }
      });
      ownRow.addEventListener('drop', e=>{
        ownRow.classList.remove('row-dragover', 'drag-side-left', 'drag-side-right', 'drag-center');
        clearPlacementPreview({instant:true});
        if(ownRow.classList.contains('row-play-disabled')) return;
        e.preventDefault();
        const payload = e.dataTransfer.getData('text/plain');
        const rect = ownRow.getBoundingClientRect();
        let side = gravitySideAt(ownRow, e.clientX);
        if(isSlotMatch(matchState)){
          const t = nearestSlotTarget(ownRow, e.clientX);
          highlightSlotTarget(ownRow, null);
          if(t) side = Number(t.getAttribute('data-slot'));
        }
        if(payload===LEADER_DRAG_PAYLOAD){ attemptSummonLeader(side); return; }
        const uid = Number(payload);
        if(!uid) return;
        { const onto = e.target && e.target.closest && e.target.closest('.board-card[data-uid]');
          if(evolvePlayOnto(uid, onto ? Number(onto.getAttribute('data-uid')) : null, {x:e.clientX, y:e.clientY})) return;
          if(onto && devilryDropOnto(Number(onto.getAttribute('data-uid')), uid)) return; }
        playCardByUid(uid, side, {x:e.clientX, y:e.clientY});
      });
      ownRow.addEventListener('click', e=>{
        const m = matchState;
        if(!m || m.selectedUid==null) return;
        if(ownRow.classList.contains('row-play-disabled')) return;
        const rect = ownRow.getBoundingClientRect();
        let side = gravitySideAt(ownRow, e.clientX);
        if(isSlotMatch(m)){ const t = e.target.closest('.slot-target') || nearestSlotTarget(ownRow, e.clientX); if(t) side = Number(t.getAttribute('data-slot')); }
        { const onto = e.target && e.target.closest && e.target.closest('.board-card[data-uid]'); if(evolvePlayOnto(m.selectedUid, onto ? Number(onto.getAttribute('data-uid')) : null)) return; }
        playCardByUid(m.selectedUid, side);
      });
    }
  }
}
function syncTurnPlayedDim(m){
  try{ const el = document.querySelector('.bottom-play-row'); if(!el) return;
    const pid = m && m.players ? viewerHandPid(m) : null, me = pid != null && !m.over ? m.players[pid] : null;
    const want = !!(me && ((me.playedThisTurn && !bloom2TinyLeft(m, me))   || m.resolving || m._committing));
    if(el.classList.contains('is-turn-played') !== want){ void el.offsetWidth; el.classList.toggle('is-turn-played', want); } }catch(e){}
}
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
function scheduleBfDividerFit(){ if(_bfDivRaf) return; _bfDivRaf = requestAnimationFrame(()=>{ _bfDivRaf = 0; try{ fitBfDivider(); }catch(e){} }); }
function mb2IsPhone(){ try{ return !!(window.matchMedia && matchMedia('(max-width:560px)').matches); }catch(e){ return false; } }
function rzRemember(s){ const k = s.max > s.lo ? (s.z - s.lo) / (s.max - s.lo) : 1; try{ if(k >= 0.97) localStorage.removeItem(RZ_SAVE_KEY); else localStorage.setItem(RZ_SAVE_KEY, String(Math.max(0, Math.round(k * 100) / 100))); }catch(e){} }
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
function evoHandCard(m, uid){ const pl = m && m.players[viewerHandPid(m)]; return pl && uid != null ? (pl.hand.find(x=> x.uid === uid) || null) : null; }
function pl1HandPreviewSoon(){ if(pl1HandPreviewSoon._t) return; pl1HandPreviewSoon._t = setTimeout(()=>{ pl1HandPreviewSoon._t = null;
  try{ const m = matchState; if(!m || m.over) return; const me = m.players[viewerHandPid(m)], strip = document.getElementById('handStrip'); if(!me || !strip) return;
    const defs = getCardDefs();
    strip.querySelectorAll('[data-handuid].has-sim').forEach(el=>{ const hc = me.hand.find(h=> h.uid === Number(el.getAttribute('data-handuid'))); const d = hc && defs[hc.defId]; if(!d) return;
      [['.atk', Math.max(0, (d.attack|0) - (hc.consterned|0))], ['.hp', Math.max(1, (d.health|0) - (hc.consterned|0))]].forEach(([sel, v])=>{ const sp = el.querySelector('.stats ' + sel), n = sp && sp.querySelector('.sim-stat'); if(n){ n.replaceWith(document.createTextNode(String(v))); sp.removeAttribute('title'); } });
      el.classList.remove('has-sim'); });
    applyHandPreviewStats(m, me, strip); }catch(e){} }, 0); }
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
function autoplayAllowed(m){
  if(m && m.mode === 'raidOffline' && m.raidFull && m.raidDef && !m.testKit) return !!(adminModeEnabled || raidAutoOpen(m.raidDef));
  if(m && m.mode === 'pvp' && !m.testKit) return !!(adminModeEnabled || mapsPassed() >= FIX3_PVP_AUTO_MAP);
  if(m && m.mode === 'coop' && m.coop) return true;
  if(m && m.mode === 'rogue' && m.rogue && m.rogue.v4) return true;
  if(!m || m.mode !== 'conquest' || !m.conquestNode || m.testKit) return false;
  if(adminModeEnabled) return true;
  return nodeBestRankS(m.conquestNode.mapId, m.conquestNode.nodeId) && autoTier('auto');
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
function atkElementOf(d){ if(!d) return null; if(isMagicDef(d)) return 'magic'; const t = d.dmgType === 'fire' ? 'heat' : d.dmgType; return t && ATK_ELEM_GLYPH[t] ? t : null; }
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
function flyerFallVfx(el, t, ms){
  if(!hasGsap()) return false;
  el.classList.add('falling', 'fly-falling');
  t.style.animation = 'none';
  const shadow = el.querySelector('.fly-shadow');
  const side = Math.random() < 0.5 ? -1 : 1, fall = Math.max(0.32, ms*0.55/1000);
  gsap.timeline()
    .to(t, {y:12, x:side*(8 + Math.random()*8), rotation:side*(2.5 + Math.random()*2), filter:'grayscale(.6) brightness(.85)', duration:fall, ease:'power2.in'})
    .add(()=>{
      biomePuff(el); biomePuff(el); impactDust(el);
      try{ featherBurst(el); }catch(e){}
      try{ SoundKit.knockOut(); }catch(e){}
    })
    .to(t, {scale:.82, opacity:0, duration:.16, ease:'power2.out'});
  if(shadow) gsap.to(shadow, {scaleX:1.25, opacity:1, duration:fall, ease:'power2.in', onComplete:()=> gsap.to(shadow, {opacity:0, duration:.2})});
  return true;
}
function vis5LeaderSlam(def, enemy, host, at){
  try{
    const bf = host || document.querySelector('.battlefield'); if(!bf) return;
    document.querySelectorAll('.leader-callout, .vis5-lead').forEach(x=> x.remove());
    const q = bf.getBoundingClientRect(), full = fxAtLeast('med') && !reducedMotion(), none = !fxAtLeast('low');
    const w = document.createElement('div'); w.className = 'vis5-lead' + (enemy ? ' is-enemy' : ' is-mine') + (full ? '' : ' is-calm') + (none ? ' is-bare' : ''); w.setAttribute('aria-hidden', 'true');
    w.style.left = q.left + 'px'; w.style.width = q.width + 'px'; w.style.top = (enemy ? q.top + q.height * 0.27 : q.bottom - q.height * 0.27) + 'px'; w.style.setProperty('--lead-ms', LEADER_CALLOUT_MS + 'ms');
    w.innerHTML = `<i class="vis5-lead-shock"></i>`;
    if(at && window.FX && FX.V && FX.V.leaderRing) w.firstChild.style.display = 'none';
    const b = document.createElement('div'); b.className = 'enemy-leader-banner leader-callout sr-only' + (enemy ? '' : ' is-mine'); b.setAttribute('role', 'status'); b.setAttribute('aria-hidden', 'false');
    b.textContent = `👑 ${def.name || (enemy ? 'Their leader' : 'Your leader')} joins the fight!`; b.style.animationDuration = LEADER_CALLOUT_MS + 'ms'; w.appendChild(b); document.body.appendChild(w); setTimeout(()=> w.remove(), LEADER_CALLOUT_MS);
    if(full) setTimeout(()=>{ try{ battlefieldShake(enemy ? 0.4 : 0.32); }catch(e){} }, Math.round(LEADER_CALLOUT_MS * 0.17));
  }catch(e){}
}
function leaderBow(el){ try{ const row = el.closest('.board-row'), x0 = el.getBoundingClientRect().left; [...row.querySelectorAll('.board-card[data-uid]')].filter(c=> c !== el).slice(0, 10).forEach(c=>{ const t = c.querySelector('.card-tile'), s = c.getBoundingClientRect().left < x0 ? 1 : -1; if(t && t.animate) t.animate([{translate: '0 0', rotate: '0deg'}, {translate: `${s*3}px 3px`, rotate: `${s*4}deg`, offset: .3, easing: 'ease-out'}, {translate: `${s*3}px 3px`, rotate: `${s*4}deg`, offset: .6}, {translate: '0 0', rotate: '0deg'}], {duration: 420/vfx7Speed(), delay: 60, composite: 'add'}); }); }catch(e){} }
function captureBoardCardRects(){
  const out = new Map();
  document.querySelectorAll('#rowMine .board-card[data-uid], #rowEnemy .board-card[data-uid]').forEach(el=>{
    if(el.matches('.falling, .burning, .bleeding, .is-entering')) return;
    const r = el.getBoundingClientRect(); if(r.width > 4) out.set(String(el.getAttribute('data-uid')), {left:r.left, top:r.top, width:r.width, height:r.height});
  });
  out.at = performance.now();
  return out;
}
async function fightFallAndSign(m, p1dead, p2dead){
  let castleFall = null;
  if(m.winner===1 && p2dead && m.forcedWinner==null && m.mode!=='sandbox'){ try{ castleFall = castleCrumble(hqTileEl('B')).catch(()=>{}); m._crumbling = 'B'; await sleep(380); }catch(e){} }
  else if(m.winner===2 && p1dead && m.forcedWinner==null && m.mode!=='sandbox'){ const h = {wait:0}; fxHook('castleFallMine', hqTileEl('A'), h); if(h.wait){ castleFall = sleep(h.wait); m._crumbling = 'A'; await sleep(Math.min(h.wait, 380)); } }
  if(m.mode!=='sandbox') await showEndSign(m);
  if(castleFall){ await castleFall; if(m._crumbling) noteCastleGone(m._crumbling); m._crumbling = null; }
}
function ui14TurnGlow(){
  const bf = document.getElementById('battlefieldEl'), row = document.getElementById('rowMine'); if(!bf || !row || !fxAtLeast('low')) return;
  bf.querySelectorAll(':scope > .ui14-turn-glow').forEach(e=> e.remove());
  const b = bf.getBoundingClientRect(), r = row.getBoundingClientRect(); if(!b.height) return;
  const top = Math.max(0, Math.min(b.height * 0.75, r.top - b.top));
  const g = document.createElement('div'); g.className = 'ui14-turn-glow'; g.setAttribute('aria-hidden', 'true'); g.style.top = Math.round(top) + 'px';
  bf.prepend(g); setTimeout(()=> g.remove(), 1900);
}
function fieldOverlayHTML(id){
  if(!id || id==='frozen' || !fxAtLeast('low')) return '';
  if(id==='fog') return `<div class="field-fx field-fog" aria-hidden="true"><span></span><span></span><span></span></div>`;
  if(id==='heatwave') return `<div class="field-fx field-heat" aria-hidden="true"><b>${fxAtLeast('high') ? '<i></i><i></i>' : '<i></i>'}</b></div>`;
  if(id==='moon') return `<div class="field-fx field-moon" aria-hidden="true"><span class="fm-moon">🌕</span></div>`;
  return '';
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
function cos2ShowSoon(tries){
  tries = tries || 0; if(!cos2Pending.length) return; clearTimeout(cos2ShowSoon._t);
  cos2ShowSoon._t = setTimeout(()=>{ let ready = false;
    try{ ready = res3XpScreenReady() && !pl1XpPending && !packRevealBusy() && !storyWindowUp() && dopaFree('item') && !document.querySelector('.starter-step, .way-scene, .pz-screen, .pass-overlay:not([hidden]), .cos2-reveal, .fxv-chest'  ) && !(pendingDeckSwap && pendingDeckSwap.length && ++cos2SwapWait < 60); }catch(e){}
    if(ready){ cos2SwapWait = 0; const b = cos2Pending.splice(0), k = Math.max(0, b.findIndex(x=> x.kind === 'pack')); cos2Reveal(b.splice(k, 1)[0], b); } else cos2ShowSoon(tries + 1); }, tries > 300 ? 3000 : tries ? 400 : 900);
}
function expCosSync(p){ p = p || expProgPeek(); if(!p) return []; const owned = COS.load().owned; return BramblewoodExProgress.itemsEarned(p).filter(id=> !owned[id] && COS.grant(id, 'expedition')); }
function hint1BodyHTML(h){
  const defs = getCardDefs(), tile = id=> cardTileHTML(defs[id], {inPlay: true, size: 'compact'}), name = _t(defs[h.card].name);
  const btn = (act, key, cls)=> `<button type="button" class="btn small ${cls}" data-h1="${act}">${escapeHtml(TX(key))}</button>`;
  if(h.undo) return `<p role="status">✓ ${escapeHtml(TX('ui.hint1-done', {n: h.deck[h.card], name}))}</p><div class="hint1-acts">${btn('undo', 'ui.deck2-undo', '')}</div>`;
  const fig = (id, key, k, cls)=> `<figure class="${cls}">${tile(id)}<figcaption><span>${escapeHtml(TX(key))}</span> ×${k}</figcaption></figure>`;
  return `<p>${escapeHtml(TX('ui.hint1-why', {n: h.have, name}))}</p>
    <div class="hint1-row">${fig(h.card, 'ui.deck2-in', 3, 'is-in')}${Object.entries(h.out).map(([id, k])=> fig(id, 'ui.deck2-out', k, 'is-out')).join('')}</div>
    <div class="hint1-acts">${btn('put', 'ui.hint1-put', 'primary')}${btn('later', 'ui.hint1-later', '')}</div>`;
}
function pl2BrambleMendFx(el){
  const tile = pl2BrambleTile(el); if(!tile || reducedMotion()) return;
  pl2BrambleChips(tile, {n: 5, dir: 'in'});
  tile.classList.remove('pl2-hq-mend'); void tile.offsetWidth; tile.classList.add('pl2-hq-mend'); setTimeout(()=> tile.classList.remove('pl2-hq-mend'), 760);
}
function rabidFrothVfx(el){ fx7Run(el, 1100, (add, r)=>{ add('rim', '--c:#d6402a;', [{opacity:0}, {opacity:.9, offset:.25}, {opacity:.35, offset:.5}, {opacity:.8, offset:.7}, {opacity:0}], {still:true, ms:850, peak:.7});
  for(let i = 0; i < 7; i++){ const w = 8 + (i % 3)*4, x = r.width*(.2 + ((i*37) % 60)/100);
    add('foam', `left:${x}px; top:${r.height*.55}px; width:${w}px; height:${w}px;`, [FX7_C(0, 0, .3, 0), Object.assign(FX7_C((i % 2 ? 6 : -6), -r.height*.12, 1, .95), {offset:.55}), FX7_C((i % 2 ? 10 : -10), -r.height*.24, 1.6, 0)], {ms:700, delay:i*60}); } }); }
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
function eggKindLabel(d){ if(!d) return ''; if(d.hatchInto && d.hatchInto.defId){ const into = getCardDefs()[d.hatchInto.defId]; return into ? into.name : 'dragon'; } if(d.eggKind && EGG_HATCH_LABEL[d.eggKind]) return EGG_HATCH_LABEL[d.eggKind]; const h = d.hatchInto || {}; return h.any ? 'woodland' : [...(h.archetypes||[]), ...(h.species||[])].slice(0, 2).join(' or ') || 'beast'; }
function vis3TrapRingHTML(){ let s = ''; for(let i = 0; i < 8; i++) s += `<i style="--a:${i * 45}deg; --d:${(i * 0.21).toFixed(2)}s"></i><b style="--a:${i * 45}deg; --d:${(i * 0.21 + 0.1).toFixed(2)}s"></b>`; return `<span class="vis3-trap-ring" aria-hidden="true">${s}</span>`; }
function pl2SeatHpBars(root){ try{ (root || document).querySelectorAll('.board-card.is-flying, .board-card.is-floating').forEach(pl2SeatHpBar); }catch(e){} }
function rebuildVfx(ev){
  if(!ev || ev.type !== 'rebuild' || !matchState) return;
  const m = matchState, side = ev.side, amt = Math.max(0, Number(ev.amount)||0); if(!amt) return;
  const pl = m.players && m.players[side === 'A' ? 1 : 2];
  if(m.resolving && m.displayHqHp && m.displayHqHp[side] != null) m.displayHqHp[side] = Math.min((pl && pl.hq && pl.hq.maxHp) || Infinity, m.displayHqHp[side] + amt);
  const snd = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} };
  w2Later(m.resolving ? 0 : 420, ()=>{
    const castle = hqTileEl(side), src = ev.uid != null ? boardCardEl(ev.uid) : null, calm = reducedMotion() || fxLevel() === 'none';
    if(!calm && castle) floatGlyphs(src || castle, castle, src ? ['🪵', '🧱', '🪨', '🪵'] : ['🧱', '🪵'], {size:20, rise: src ? 46 : 24, rise2: src ? 4 : 30, ms:780});
    snd('woodKnock');
    setTimeout(()=>{
      try{ updateHqHpDisplay(side); }catch(e){}
      try{ floatText(hqRibbonFloatAnchor(side) || castle, '🔨 +' + amt, 'heal hq-big'); }catch(e){}
      const c2 = hqTileEl(side), tile = c2 && (c2.classList.contains('card-tile') ? c2 : (c2.querySelector('.card-tile') || c2));
      if(tile && !calm && tile.animate) try{ tile.animate([{transform:'scale(1)'}, {transform:'scale(1.045) translateY(-2px)', offset:.35}, {transform:'scale(.99) translateY(1px)', offset:.7}, {transform:'scale(1)'}], {duration:380, easing:'ease-out'}); }catch(e){}
      if(tile && !calm) pl2BrambleMendFx(tile);
      snd('woodKnock'); snd('healTone');
    }, calm ? 0 : 760);
  });
}
function eggCrackVfx(x, y){
  if(fxLevel() === 'none') return;
  const mk = (txt, cls)=>{ const d = document.createElement('div'); d.className = 'egg-crack-bit ' + (cls||''); d.textContent = txt; d.setAttribute('aria-hidden', 'true'); Object.assign(d.style, {left:x + 'px', top:y + 'px'}); document.body.appendChild(d); return d; };
  const a = mk('🥚', 'half-l'), b = mk('🥚', 'half-r');
  if(!hasGsap() || reducedMotion()){ setTimeout(()=>{ a.remove(); b.remove(); }, 400); return; }
  gsap.to(a, {x:-34, y:-18, rotation:-60, opacity:0, duration:.6, ease:'power2.out', onComplete:()=> a.remove()});
  gsap.to(b, {x:34, y:-18, rotation:60, opacity:0, duration:.6, ease:'power2.out', onComplete:()=> b.remove()});
  for(let i = 0; i < 6; i++){ const c = mk('•', 'chip'); gsap.to(c, {x:(Math.random()*2 - 1)*50, y:-10 - Math.random()*40, opacity:0, duration:.5 + Math.random()*.3, ease:'power2.out', onComplete:()=> c.remove()}); }
}
function vis3BlockPulse(el){
  if(!el || !hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
  const t = el.querySelector('.card-tile') || el, c = en2Ctr(t);
  try{ t.animate([{translate:'0 0'}, {translate:'-8px 0'}, {translate:'8px 0'}, {translate:'-7px 0'}, {translate:'7px 0'}, {translate:'-4px 0'}, {translate:'4px 0'}, {translate:'0 0'}], {duration:440, easing:'linear'}); }catch(e){}
  try{ t.animate([{filter:'brightness(1)'}, {filter:'brightness(1.5) saturate(1.2)'}, {filter:'brightness(1)'}], {duration:460, easing:'ease-out'}); }catch(e){}
  [0, .14].forEach((d, i)=>{ const a = en2Layer('', 'vis3-block-aura' + (i ? ' vis4-block-aura-2' : '')); gsap.set(a, {x:c.x, y:c.y, xPercent:-50, yPercent:-50, width:c.w, height:c.h, opacity:0, scale:1});
    gsap.timeline({onComplete:()=> a.remove()}).to(a, {opacity:1, duration:.05}, d).to(a, {scale: i ? 1.62 : 1.42, opacity:0, duration:.66, ease:'power2.out'}, d + .05); });
  try{ SoundKit.markArmor ? SoundKit.markArmor() : SoundKit.clang(); }catch(e){}
}
function cd1TilePhase(root){ const t = (root || document).querySelectorAll('.cd1-tile'); t.forEach(el=>{ try{ el.getAnimations({subtree:true}).forEach(a=>{ if(a.startTime !== 0) a.startTime = 0; }); }catch(e){} }); return t.length; }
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
function av1CineOmenSync(m){
  if(!m || m.resolving) return;
  const host = document.getElementById('battlefieldEl'); if(!host) return;
  const name = av1CineOmenDue(m), cur = host.querySelector(':scope > .cn-omen');
  if(!name){ if(cur) cur.remove(); return; }
  if(cur && cur.dataset.cine === name && !cur.dataset.out) return;
  const key = (m.round || 1) + ':' + name, fresh = m._av1Omen !== key; m._av1Omen = key;
  BramblewoodCinematic.omen(name, host, {held: !fresh, quiet: !fresh, reduced: reducedMotion()});
}
function scaleFlagKey(n){ return 'scale:' + n.map + ':' + n.key; }
function scaleTrailComplete(){ return scalesFound().length >= DRAGON_SCALE_NODES.length; }
function fusePool(to){ const defs = getCardDefs(); return Object.keys(defs).filter(x=> defs[x].rarity === to && !defs[x].token && !defs[x].test && defs[x].cardType !== 'materia' && !isEasterEgg(defs[x])   && ['pack','map'].includes(cardSourceOf(defs[x]).kind) && !isUnattainable(defs[x]) && !isClanOwn(defs[x])  ); }
function res3ForgeTabOpen(k, mapOverride){
  if((typeof adminModeEnabled !== 'undefined' && adminModeEnabled) || (typeof devModeEnabled !== 'undefined' && devModeEnabled)) return true;
  const need = mapOverride != null ? mapOverride : RES3_FORGE_TAB_MAP[k]; if(need == null) return true;
  let reach = 999; try{ reach = playerMapReach(); }catch(e){} return reach >= need;
}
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
async function forgePromote(btn){
  if(forgeBusy || !forgeSelectedId) return;
  const id = forgeSelectedId, to = forgePromotePick, defs = getCardDefs(), d = defs[id];
  const at = Math.max(1, Number(d && d.promoteAt)||3);
  const uid = forgeUid(id), cL = forgeCopyLevel(id, uid);
  if(!to || !promotionTargets(id).includes(to) || cL < at || myCurrencies.gold < PROMOTE_COST.gold || myCurrencies.dust < PROMOTE_COST.dust){ denyShake(btn); if(to && cL >= at){ if(myCurrencies.dust < PROMOTE_COST.dust) cobbleSay('dust'); else if(myCurrencies.gold < PROMOTE_COST.gold) cobbleSay('gold'); } return; }
  forgeBusy = true; btn.disabled = true;
  const beforeHTML = cardTileHTML(d, {size:'full', extraClass:'forge-preview'});
  myCurrencies.gold -= PROMOTE_COST.gold; myCurrencies.dust -= PROMOTE_COST.dust; saveCurrencies();
  unlockCardForPlayer(to, 'promotion');
  forgeSetCopyLevel(id, uid, 0);
  const swap = counts=>{ if(!counts || !counts[id]) return false; counts[to] = (counts[to]||0) + counts[id]; delete counts[id]; return true; };
  let changed = false;
  try{ (myDecks||[]).forEach(dk=> { if(swap(dk.counts)) changed = true; }); }catch(e){}
  if(swap(myDeckCounts)) changed = true;
  if(changed){ try{ saveMyDecks(); localStorage.setItem('bramblewood_arena_deck', JSON.stringify(myDeckCounts)); }catch(e){} }
  logTxn({action:'promoted', cardId:to, cardName:defs[to].name, icon:defs[to].icon, source:'Promotion from '+d.name, before:id, after:to});
  const afterHTML = cardTileHTML(defs[to], {size:'full', extraClass:'forge-preview'});
  try{ await forgeCentreStage(()=>{
    fxHook('forgeUpgrade', 'promote', document.getElementById('anvilStage'), {from: d.rarity, to: defs[to].rarity});
    return forgeSmithAnimation(beforeHTML, afterHTML, true); }); }catch(e){}
  forgeBusy = false; forgePromotePick = null; forgeSelectedId = to; renderForge();
  showToast(TX('toast.was-promoted-to', {name: escapeHtml(d.name), v2: escapeHtml(defs[to].name), v3: changed ? ' Your decks have the new card.' : ''}), 'ok');
}
function itemDay(t){ const d = new Date(t || Date.now()); return Math.floor((d.getTime() - d.getTimezoneOffset()*60000) / 86400000); }
function giftFounderRenameTicket(guild){
  if(!guild || !(Date.parse(guild.created_at) < RENAME_TICKET_GIFT_BEFORE)) return false;
  try{ if(localStorage.getItem(RENAME_TICKET_GIFT_KEY) === '1') return false; localStorage.setItem(RENAME_TICKET_GIFT_KEY, '1'); }catch(e){ return false; }
  addRenameTickets(1); return true;
}
function wireHomeMenuFlourish(root){
  root.querySelectorAll('.home-menu-btn, .home-menu-btn-small').forEach(btn=>{
    const maxTilt = btn.classList.contains('home-menu-btn') ? 10 : 6;
    btn.addEventListener('mousemove', (e)=>{
      const r = btn.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      btn.style.setProperty('--tiltY', (-nx * maxTilt).toFixed(2) + 'deg');
      btn.style.setProperty('--tiltX', (ny * maxTilt).toFixed(2) + 'deg');
    });
    btn.addEventListener('mouseleave', ()=>{
      btn.style.setProperty('--tiltX', '0deg');
      btn.style.setProperty('--tiltY', '0deg');
    });
    btn.addEventListener('click', ()=>{
      btn.classList.remove('btn-dazzle');
      void btn.offsetWidth;
      btn.classList.add('btn-dazzle');
    });
    btn.addEventListener('animationend', (e)=>{ if(e.animationName==='menuBtnClickPop') btn.classList.remove('btn-dazzle'); });
  });
  const chestnut = root.querySelector('.home-menu-mark');
  if(chestnut){
    chestnut.addEventListener('click', ()=>{
      SoundKit.woodKnock();
      chestnut.classList.remove('chestnut-knock');
      void chestnut.offsetWidth;
      chestnut.classList.add('chestnut-knock');
    });
    chestnut.addEventListener('animationend', (e)=>{ if(e.animationName==='knockVibrate') chestnut.classList.remove('chestnut-knock'); });
  }
}
function packNumberOf(p){ if(!p) return null; const n = p.packNo != null ? +p.packNo : PACK_NUMBER_OF[p.baseId || p.id]; return n > 0 ? n : null; }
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
function nav3Mount(){
  if(document.getElementById('nav3Tabs')) return;
  const tb = document.querySelector('.topbar'), chip = document.getElementById('accountChip'); if(!tb) return;
  const mk = (tag, id, cls, html)=>{ const e = document.createElement(tag); e.id = id; if(cls) e.className = cls; if(html) e.innerHTML = html; return e; };
  const back = mk('button', 'nav3Back', 'pb-back', '<span aria-hidden="true">‹</span>'); back.type = 'button'; back.setAttribute('aria-label', _t('Back')); tb.insertBefore(back, tb.firstChild);
  back.addEventListener('click', ()=>{ const b = document.querySelector('#pageBackBar .pb-back'); if(b) b.click(); else switchTab('home'); });
  const coins = mk('span', 'nav3Coins', 'energy-pill'); coins.setAttribute('aria-label', 'Maple Leaves'); tb.insertBefore(coins, chip);
  const av = mk('button', 'nav3Avatar', 'account-chip', '<span class="account-chip-ico">👤</span>'); av.type = 'button'; av.setAttribute('aria-haspopup', 'true'); av.setAttribute('aria-label', TX('ui.home-profile')); tb.appendChild(av);
  const trek = mk('button', 'nav3Trek', 'account-chip', '<span aria-hidden="true">🚐</span>'); trek.type = 'button'; trek.dataset.trailBadge = ''; trek.title = TX('ui.uxg-trek-tip'); trek.setAttribute('aria-label', TX('ui.res4-trail-name')); tb.appendChild(trek);
  trek.addEventListener('click', ()=>{ try{ SoundKit.woodKnock(); }catch(_){} if(currentTab === 'trail'){ ui14GoToMap(); return; } exitConquestImmersive(); switchTab('trail'); });
  const ctl = mk('div', 'n5Ctrls'); tb.appendChild(ctl); ['energyPill', 'nav3Coins', 'nav3Trek', 'accountChip', 'userPill', 'dbPill', 'nav3Avatar'].forEach(id=>{ const e = document.getElementById(id); if(e) ctl.appendChild(e); });
  const nav = mk('nav', 'nav3Tabs'); nav.setAttribute('aria-label', 'Main');
  nav.addEventListener('click', e=>{ const b = e.target.closest('[data-n3]'); if(!b) return; const t = NAV3_TABS.find(x=> x.k === b.dataset.n3), at = villageOn() && VL_BAR[t.k]; if(at && t.k !== 'road'){ villageGo(at); return; } try{ SoundKit.woodKnock(); }catch(_){}
    if(nav3Locked(t)){ showToast(TX('toast.that-opens-up-later-keep-pushing')); return; } t.go(); });
  document.body.appendChild(nav);
  const menu = mk('div', 'nav3Menu'); menu.hidden = true; menu.setAttribute('role', 'menu'); document.body.appendChild(menu);
  const items = ()=> [['👤', TX('ui.home-profile'), ()=> switchTab('profile')], ...(villageOn() ? villageYouRows() : [])  , ['👗', TX('ui.cos2-wardrobe'), ()=> cos2OpenWardrobe('avatar')], ['⚙️', _t('Settings'), ()=> document.getElementById('settingsBtn').click()], ['⚡', `${_t('Energy')} ${settleEnergy().ui17Inf ? '∞' : currentEnergy() + '/' + energyMax()}`, ()=> openEnergyPanel(av)]].concat(isSignedIn() ? [['🚪', _t('Sign out'), ()=> signOutAndSwitch()]] : []);
  av.addEventListener('click', e=>{ e.stopPropagation(); if(!menu.hidden){ menu.hidden = true; return; } const its = items(); menu.innerHTML = its.map((x, i)=> `<button type="button" role="menuitem" data-i="${i}"><span aria-hidden="true">${x[0]}</span>${escapeHtml(x[1])}${x[3] ? `<b class="n3-more-n">${x[3]}</b>` : ''}</button>`).join(''); menu.hidden = false;
    menu.onclick = ev=>{ const b = ev.target.closest('[data-i]'); if(!b) return; menu.hidden = true; setTimeout(its[+b.dataset.i][2], 0); }; });
  document.addEventListener('click', e=>{ if(!menu.hidden && !menu.contains(e.target)) menu.hidden = true; });
  const fb = mk('div', 'nav3FightBar'); fb.setAttribute('role', 'toolbar');
  fb.innerHTML = `<button type="button" data-real="ffBtn" id="n3fSpeed"></button><button type="button" data-real="battleLogHudBtn" id="n3fLog">📜</button><button type="button" data-real="fsBtn" class="n3-c">⤢</button><button type="button" data-real="settingsBtnHud">⚙️</button><button type="button" data-real="pzRetryBtn" id="n3fAgain">↻</button><button type="button" data-real="quitMatchBtn" id="n3fQuit">🚪</button><button type="button" id="n3fMore" aria-label="${TX('ui.uiux1a-more')}" aria-haspopup="true">⋯</button><button type="button" data-real="skipZone" id="n3fPass" class="n3-pass"></button>`;
  document.body.appendChild(fb);
  const sheet = mk('div', 'nav3Sheet'); sheet.hidden = true; document.body.appendChild(sheet);
  const closeSheet = ()=>{ sheet.hidden = true; };
  fb.addEventListener('click', e=>{ const b = e.target.closest('button'); if(!b) return;
    if(b.id === 'n3fMore'){ if(!sheet.hidden) return closeSheet(); sheet.innerHTML = ['fsBtn', 'settingsBtnHud'].concat(TRC_EXTRA_IDS.filter(x=> x !== 'fsBtn')).map(id=>{ const r = document.getElementById(id); if(!r) return ''; const ico = NAV3_MORE_ICO[id] || (r.querySelector('.trc-ico') || r).textContent.trim().slice(0, 2) || '•', lbl = r.getAttribute('aria-label') || r.title || '', ar = id === 'quitMatchBtn' && /Save/.test(lbl) ? '💾' : ico;
        return `<button type="button" data-real="${id}" aria-label="${escapeAttr(lbl)}"><span class="n3-ic" aria-hidden="true">${escapeHtml(ar)}</span><span class="n3-lbl">${escapeHtml(lbl)}</span></button>`; }).join(''); sheet.hidden = false; return; }
    if(b.id === 'n3fQuit' && !b.classList.contains('is-armed')){ b.classList.add('is-armed'); b.textContent = '?'; clearTimeout(b._dis); b._dis = setTimeout(()=>{ b.classList.remove('is-armed'); b.textContent = '🚪'; }, 3500); return; }
    const r = document.getElementById(b.dataset.real); if(r) r.click(); setTimeout(nav3FightSync, 60); });
  sheet.addEventListener('click', e=>{ const b = e.target.closest('[data-real]'); if(!b) return; const id = b.dataset.real;
    if(id === 'quitMatchBtn' && !b.classList.contains('is-armed')){ b.classList.add('is-armed'); b.lastChild.textContent = ' ' + TX('ui.nav3-quit-again'); return; }
    closeSheet(); const r = document.getElementById(id); if(r) r.click(); });
  document.addEventListener('pointerdown', e=>{ if(!sheet.hidden && !sheet.contains(e.target) && e.target.id !== 'n3fMore') closeSheet(); }, true);
  const vp = document.getElementById('view-play'); if(vp) new MutationObserver(nav3FightSync).observe(vp, {childList: true});
}
function fightRailSync(){
  const m = (typeof matchState !== 'undefined') ? matchState : null;
  if(!(m && m.players && document.querySelector('#battlefieldEl') && document.body.classList.contains('bw-in-match') && !m.over && currentTab === 'play')) return;
  handCentre();
  const bf = document.getElementById('battlefieldEl');
  if(bf && !bf._bwRO && window.ResizeObserver){ bf._bwRO = new ResizeObserver(()=>{ try{ fightRailSync(); }catch(e){} }); bf._bwRO.observe(bf); }
  { const mk = ()=>{ const bf2 = document.getElementById('battlefieldEl'); if(!bf2 || innerWidth < 900) return; const v = Math.max(10, Math.round(innerWidth - bf2.getBoundingClientRect().right - 82)) + 'px', st = document.documentElement.style; if(st.getPropertyValue('--rail-r') !== v) st.setProperty('--rail-r', v); }; mk(); requestAnimationFrame(mk); }
}
function grantEgg(kind, from){ const n = nestState(); const k = EGG_KINDS[kind] ? kind : 'woodland'; const now = Date.now();
  n.eggs.push({id:'egg'+now.toString(36)+Math.floor(Math.random()*1e4), kind:k, laidAt:now, hatchAt:null, placed:false, from: from||''}); saveNestState(n);
  void k; }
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
function packGlint(){ return ensureGroup("pack").then(()=> packGlint.apply(this, arguments)); }
function rollPackGlow(results, defs){
  const tierOf = id=> RARITY_TIER_BANDS.indexOf((defs[id] && defs[id].rarity) || 'common');
  const best = Math.max(0, ...results.map(r=> tierOf(r.id)));
  if(Math.random() >= PACK_GLOW_CHANCE) return null;
  const shifts = [[0, 50], [1, 18], [2, 8], [-1, 16], [-2, 8]];
  let r = Math.random()*100, sh = 0; for(const [k, w] of shifts){ r -= w; if(r <= 0){ sh = k; break; } }
  const g = Math.max(1, Math.min(RARITY_TIER_BANDS.length - 1, best + sh));
  return {tier:g, rarity:RARITY_TIER_BANDS[g]};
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
function saveFactionPacks(o){ try{ localStorage.setItem(FACTION_PACKS_KEY, JSON.stringify(o)); }catch(e){} }
function clanPack(id){ const c = CLAN_TOKENS[id]; return {id: 'clan-' + id, clan: id, name: c.pack(), icon: c.icon, pic: c.pic, cards: CLAN_CARDS, foilChance: FACTION_PACK_FOIL, foilFinishes: PACK_FOIL_FINISHES_DEFAULT}; }
function clansMet(){ return Object.keys(CLAN_TOKENS).filter(id=> adminModeEnabled || clanTokensOf(id) > 0 || clanCardIds(id).some(copiesOwned)); }
function wireClanShop(root){
  root.querySelectorAll('[data-sd1look]').forEach(b=> b.onclick = ()=> openPackView(clanPack(b.dataset.sd1look)));
  root.querySelectorAll('[data-sd1open]').forEach(b=> b.onclick = ()=>{ if(packRevealBusy()) return; packPreload(clanPack(b.dataset.sd1open)); if(!clanOpen(b.dataset.sd1open)){ denyShake(b); return; } try{ SoundKit.shelfPick && SoundKit.shelfPick(); }catch(e){} renderShop(); });
}
function queuePackReveal(pack, o){ packRevealQueue.push({pack, o}); schedulePackReveals(); }
function factionCardsOfMine(){
  const defs = getCardDefs(), fp = FACTION_PACKS[myFactionPackId()]; if(!fp) return [];
  const want = fp.faction === 'hummingbirds' ? 'tribes' : '';
  return Object.keys(defs).filter(id=>{ const d = defs[id]; if(!d || d.token || d.test || isUnattainable(d)) return false; const src = cardSourceOf(d); if(src.kind !== 'pack' || (parseInt(src.tier, 10)||1) !== 11) return false; const side = src.side || ''; return side === want || side === 'shared'; });
}
function saveFactionPool(st){ try{ localStorage.setItem(FACTION_POOL_KEY, JSON.stringify(st)); }catch(e){} }
function grantRewardTokens(node){ const out = []; cardRewardTokens(node).forEach(t=>{ const id = REWARD_TOKENS[t].run(); if(id) out.push(id); }); return out; }
function loadJourneys(){ try{ const o = JSON.parse(localStorage.getItem(JOURNEYS_KEY) || '{}'); return (o && typeof o === 'object') ? o : {}; }catch(e){ return {}; } }
function rewardPackBoosterHTML(info, cls){ return info ? boosterHTML(info, cls) : ''; }
function armouryOpen(){ try{ if(featureUnlocked('deck')) return true; const sp = FEATURE_SPOTS.find(x=> x.key === 'deck'); return !!(sp && spotAvailable(sp, loadConquestProgress())); }catch(e){ return true; } }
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
function grantMapEndPacks(idx){
  if(!MAP_END_PACKS) return null; const map = mainConquestMaps()[idx]; if(!map) return null;
  const refs = mapEndPackRefs(map.id, map.nodes.find(n=> n.key === mapRewardNodeKey(map)));
  if(!armouryOpen()){ refs.forEach(holdPackForArmoury); return refs; }
  refs.forEach(ref=>{ if(ref.kind === 'end') grantEndPack(ref.id); else grantFactionPack(myFactionPackId(), 1); });
  return refs;
}
function endPackOf(id){ const p = getShopPacks().find(x=> x.id === id); return p ? Object.assign({}, p, {cards: MAP_END_PACK_CARDS, metal:0, kroon:0, endReward:true, name: p.name  }) : null; }
function openPackAnimation(){ return ensureGroup("pack").then(()=> openPackAnimation.apply(this, arguments)); }
async function myGuildRead(cols){
  const { data, error } = await sbClient.from('guild_members').select(`guild:guilds(${cols}levels:guild_skill_levels(skill,level),seeds:guild_seeds(seeds))`).eq('profile_id', cloudUserId).maybeSingle();
  if(error) throw error; if(!data || !data.guild) return null;
  const { levels, seeds, ...guild } = data.guild, s = Array.isArray(seeds) ? seeds[0] : seeds;
  if(GuildM) guildSkills = {guildId: guild.id, status: 'live', levels: GuildM.normaliseLevels(levels || []), seeds: Math.max(0, Number(s && s.seeds) || 0), at: Date.now()};
  return guild;
}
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
async function joinGuild(guildId){
  if(!sbClient || !cloudUserId) return {error:'Not signed in.'};
  const g = (guildBrowseList||[]).find(x=> x.id===guildId);
  const role = g && g.created_by===cloudUserId ? 'owner' : 'member';
  const { error } = await sbClient.from('guild_members').insert({guild_id: guildId, profile_id: cloudUserId, role});
  if(error) return {error: /duplicate/i.test(error.message) ? 'You\'re already in a guild — leave it first.' : error.message};
  return {ok:true};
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
function renderGuild(){
  const root = document.getElementById('view-guild');
  if(!isSignedIn()){
    root.innerHTML = `
      <div class="panel"><h2>🛡️ Guilds</h2>
        <p class="panel-sub">${ONLINE_RAID_VISIBLE ? 'Sign in to create or join a guild — membership syncs across devices, same as Online Raid and the Shop.' : escapeHtml(TX('ui.guild-sign-in-syncs'))}</p>
        <button class="btn primary" id="guildSignInBtn">🔑 Sign in</button>
      </div>`;
    document.getElementById('guildSignInBtn').addEventListener('click', ()=> requireSignIn('to create or join a guild', ()=>{ refreshAuthGateUI(); loadMyGuild(); }));
    return;
  }
  if(!guildDataLoaded){
    root.innerHTML = `<div class="panel"><div class="empty-hint">Loading your guild…</div></div>`;
    loadMyGuild();
    return;
  }
  if(guildLoadError){
    root.innerHTML = `<div class="panel"><h2>🛡️ Guilds</h2>${netErrorHTML(TX('net.guild-failed'), 'guild', ()=>{ guildLoadError = false; guildDataLoaded = false; guildBrowseList = null; renderGuild(); })}</div>`;
    return;
  }
  root.innerHTML = `
    ${myGuild ? guildRosterPanelHTML(myGuild, myGuildMembers||[]) + guildSkillsPanelHTML(myGuild, myGuildMembers||[])   + guildShopPanelHTML()   : guildBrowseCreatePanelHTML()}`;
  if(myGuild){
    wireGuildShop(root);
    const renameBtn = document.getElementById('guildRenameBtn');
    wireGuildSkills(root);
    if(renameBtn) renameBtn.addEventListener('click', openGuildRenameDialog);
    const leaveBtn = document.getElementById('guildLeaveBtn');
    if(leaveBtn) leaveBtn.addEventListener('click', async ()=>{
      if(!(await bwAsk(TX('dialog.leave-you-can-rejoin-or-found', {name: myGuild.name})))) return;
      leaveBtn.disabled = true;
      const res = await leaveGuild();
      if(res.error){ leaveBtn.disabled = false; showToast(TX('toast.couldn-t-leave-the-guild', {err: res.error}), 'error'); return; }
      myGuild=null; myGuildMembers=null;
      loadMyGuild();
    });
  } else {
    const form = document.getElementById('guildCreateForm');
    if(form) form.addEventListener('submit', async (e)=>{
      e.preventDefault();
      const name = document.getElementById('guildNameInput').value.trim();
      const tag = document.getElementById('guildTagInput').value.trim().toUpperCase();
      const icon = document.getElementById('guildIconInput').value.trim() || '🛡️';
      const msgEl = document.getElementById('guildCreateMsg');
      msgEl.textContent = 'Creating…'; msgEl.classList.remove('is-err');
      let res;
      try{ res = await createGuild(name, tag, icon); }catch(err){ res = {error: netErrText(err)}; }
      if(res.error){
        msgEl.textContent = res.error; msgEl.classList.add('is-err');
        showToast(res.error, 'error');
        if(res.halfDone) loadGuildBrowseList();
        return;
      }
      myGuild=null; myGuildMembers=null;
      loadMyGuild();
    });
    if(guildBrowseList===null) loadGuildBrowseList();
    root.querySelectorAll('[data-joinguild]').forEach(b=> b.addEventListener('click', async ()=>{
      b.disabled = true; b.textContent = 'Joining…';
      let res;
      try{ res = await joinGuild(b.getAttribute('data-joinguild')); }catch(err){ res = {error: netErrText(err)}; }
      if(res.error){ showToast(res.error, 'error'); b.disabled=false; b.textContent='Join'; return; }
      myGuild=null; myGuildMembers=null;
      loadMyGuild();
    }));
  }
}
function aboutYouHTML(){
  const p = loadPersonal(); const [bm, bd] = (p.birthday || '').split('-').map(Number);
  return `<div class="ay-row"><span>🎂 Birthday</span><select id="ayBMonth" aria-label="Birthday month"><option value="">Month</option>${MONTHS.map((m, i)=> `<option value="${i+1}" ${bm===i+1?'selected':''}>${m}</option>`).join('')}</select>
      <select id="ayBDay" aria-label="Birthday day"><option value="">Day</option>${Array.from({length:31}, (_, i)=> `<option value="${i+1}" ${bd===i+1?'selected':''}>${i+1}</option>`).join('')}</select></div>`;
}
function collectionStats(){
  const defs = getCardDefs();
  const ids = Object.keys(defs).filter(id=> { const d = defs[id]; return d && !d.token && !d.test && !d.hero && d.cardType !== 'materia' && !isHofVariant(d) && !d.derivedFrom && !(SPELLS_SHELVED && d.cardType === 'spell'); });
  const owned = ids.filter(id=> (!defs[id].locked && !isCardHiddenForPlayer(defs[id])) || (myCardCopies[id]||[]).length);
  const levelSum = owned.reduce((t, id)=> t + getCardLevel(id), 0);
  const SKINS_PER_CARD = 2;
  const skins = owned.length + owned.filter(id=> (myCardCopies[id]||[]).some(c=> c && c.foil)).length;
  return {ids: owned, total: ids.length, owned: owned.length, levelSum, levelMax: ids.length*10, skins, skinTotal: ids.length*SKINS_PER_CARD};
}
function collSave(s){ collRaw = undefined; try{ localStorage.setItem(COLL_KEY, JSON.stringify(s)); }catch(e){} try{ livePushProgress(true); }catch(e){} }
function myFactionPackIdSafe(){ try{ const f = loadFactionChoice(); return f === 'hummingbirds' ? 'hummingbird' : 'otter'; }catch(e){ return 'otter'; } }
function res3SaveLevelTrack(v){ try{ localStorage.setItem(RES3_LEVEL_TRACK_KEY, JSON.stringify(v)); }catch(e){} }
function res4MonthKey(d){ d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
function res4TrailSave(st){ try{ localStorage.setItem(RES4_TRAIL_KEY, JSON.stringify(st)); }catch(e){} }
function res4TrailOnCounter(counter, q){
  const st = res4TrailState();
  if(counter === 'wins' && st.winDay !== st.day){ st.winDay = st.day; res4TrailEarn(st, TRAIL_FIRST_WIN, 'ui.res4-why-win'); }
  res4TrailPayChallenges(st, q);
}
function res4TrailRefreshBadges(){
  const n = res4TrailOpen() ? res4TrailClaimable() : 0;
  document.querySelectorAll('[data-trail-badge]').forEach(el=>{ el.querySelectorAll('.home-badge').forEach(b=> b.remove()); if(n > 0){ const s = document.createElement('span'); s.className = 'home-badge'; s.textContent = n; el.appendChild(s); } });
}
function socialTeardown(){
  Social.seenAt = 0;
  ['presence','friendSub','inviteSub'].forEach(k=>{ try{ if(Social[k] && sbClient) sbClient.removeChannel(Social[k]); }catch(e){} Social[k] = null; });
  if(Social.heartbeat){ Social.heartbeat.stop(); Social.heartbeat = null; }
  try{ if(GD.inviteSub && sbClient) sbClient.removeChannel(GD.inviteSub); }catch(e){} try{ GD.inviteSub = null; GD.invites = []; }catch(e){}
  Social.rows = []; Social.online = new Set(); Social.incomingInvites = []; Social.myCode = null; Social.outgoingInvite = null; Social.listError = false;
  hideInviteBanner();
}
function renderFriends(){
  const root = document.getElementById('view-friends'); if(!root) return;
  if(!isSignedIn()){
    root.innerHTML = `<div class="panel fr-panel"><h2>👥 Friends</h2><p class="panel-sub">Add friends, see who’s online, and invite them to private matches.</p><button type="button" class="btn primary" data-duel="open">🤝 ${escapeHtml(TX('ui.multi1-friend'))}</button> <button type="button" class="btn" id="frSignInBtn">Sign in to use Friends</button>
      <div id="frExtras">${friendsExtrasHTML(0)}</div></div>`;
    document.getElementById('frSignInBtn').onclick = ()=> requireSignIn('to use Friends', ()=>{ switchTab('friends'); });
    wireFriendsExtras(root);
    return;
  }
  if(!Social.ready){
    const notReady = !Social.checked ? '<p class="panel-sub">Connecting…</p>'
      : Social.initError==='network' ? netErrorHTML(TX('net.friends-failed'), 'friends', ()=>{ Social.checked = false; Social.initError = null; renderFriends(); })
      : '<p class="panel-sub">Friends aren’t switched on yet — the database update still needs to be applied.</p>';
    root.innerHTML = `<div class="panel fr-panel"><h2>👥 Friends</h2>${notReady}<div id="frExtras">${friendsExtrasHTML(0)}</div></div>`;
    wireFriendsExtras(root);
    if(!Social.checked) socialInit().then(()=>{ if(currentTab==='friends') renderFriends(); });
    return;
  }
  socialLive(); cloudLook(10000);
  net1RefreshFriendsSeen();
  root.innerHTML = `<div class="panel fr-panel">
      <div class="fr-head"><h2>👥 Friends</h2>
        <div class="fr-code" title="Share this so friends can add you">Your code <b id="frMyCode">${escapeHtml(Social.myCode||'——')}</b> <button type="button" class="btn small ghost" id="frCopyCode">Copy</button></div></div>
      <p class="m1-fr-duel"><button type="button" class="btn primary" data-duel="open">🤝 ${escapeHtml(TX('ui.multi1-friend'))}</button> <small>${escapeHtml(TX('ui.multi1-fine'))}</small></p>
      <form class="fr-search" id="frSearchForm" role="search">
        <input data-text-filter autocomplete="off" type="search" id="frSearchInput" placeholder="Friend code or player name" value="${escapeAttr(Social.searchTerm)}" aria-label="Friend code or player name">
        <button type="submit" class="btn primary">Search</button>
      </form>
      <div id="frSearchResults">${searchResultsHTML()}</div>
      <div id="frLists">${friendsListHTML()}</div>
      ${Social.outgoingInvite ? `<div class="fr-waiting" id="frWaiting">⏳ Waiting for <b>${escapeHtml(((Registry.users._cache.get(Social.outgoingInvite.to_id)||{}).display_name)||'your friend')}</b> to accept… <button type="button" class="btn small ghost" id="frCancelInvite">Cancel invite</button></div>` : ''}
      <div id="frExtras">${friendsExtrasHTML(socialBuckets().friends.length)}</div>
    </div>`;
  wireFriends();
  wireFriendsExtras(root);
}
async function socialLoadInvites(){
  if(!Social.ready) return;
  const { data } = await cloudAnswer('invites', cloudUserId);
  Social.incomingInvites = cloudGood(data);
  await Registry.users.get(Social.incomingInvites.map(i=>i.from_id));
  refreshFriendsBadge();
  showInviteBanner();
}
function hideInviteBanner(){ const el = document.getElementById('inviteBanner'); if(el) el.hidden = true; }
function ui14SyncMapNav(tab){
  const b = document.getElementById('ui14MapNavBtn'); if(!b) return;
  let open = true; try{ open = !!loadTutorialDone(); }catch(e){}
  const t = TX('ui.ui14-map-nav'); b.title = t; b.setAttribute('aria-label', t);
  b.hidden = !open; b.classList.toggle('is-here', nav4Of(tab) === 'map');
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
function conquestShaderHost(){ return document.getElementById('conquestLayout') || document.getElementById('conquestCanvas'); }
function mapHeadlineHTML(map){
  const dl = isDailyDungeonMap(map) ? dungeonTicketLineHTML(map) : '';
  if(!mapHeadFolded(map)) return `<div class="conquest-scrim conquest-headline"><h3>${map.icon} ${map.name}</h3><p class="panel-sub">${map.blurb}</p>${dl}</div>`;
  const tip = TX(mapHeadOpen ? 'ui.econ3-head-hide' : 'ui.econ3-head-show');
  return `<div class="conquest-scrim conquest-headline is-chip ${mapHeadOpen ? 'is-open' : ''}"><h3 class="cqh-h"><button type="button" class="cqh-chip" aria-expanded="${mapHeadOpen}" title="${escapeAttr(tip)}" aria-label="${escapeAttr(map.name + ' · ' + tip)}"><span class="cqh-ico" aria-hidden="true">${map.icon}</span><span class="cqh-name">${map.name}</span><span class="cqh-caret" aria-hidden="true">▾</span></button></h3><p class="panel-sub">${map.blurb}</p>${dl}</div>`;
}
function isCaveMap(map){ try{ const k = (typeof ShaderM !== 'undefined' && ShaderM && ShaderM.MAP_KIND) ? ShaderM.MAP_KIND[map.id] : null; return k === 3 || map.id === 'm4' || map.id === 'mg'; }catch(e){ return false; } }
function scheduleLightning(m){
  clearTimeout(lightningTimer); lightningTimer = null;
  if(!m || m.over || m.testKit) return;
  const kind = battleWeatherKind(m); if(kind !== 10 && kind !== 11) return;
  const [lo, hi] = kind === 10 ? [9, 22] : [18, 40];
  lightningTimer = setTimeout(()=>{ lightningStrike(m); scheduleLightning(matchState); }, (lo + Math.random()*(hi-lo))*1000);
}
function mountBattleWeather(m){
  const bf = document.getElementById('battlefieldEl');
  if(!bf || !m || !shadersEnabled() || m.testKit){ if(battleWeather){ battleWeather.destroy(); battleWeather = null; } return; }
  const kind = battleWeatherKind(m);
  const feltMode = bf.classList.contains('has-floor-art') ? 2 : 1;
  if(battleWeather && battleWeather.kindId===kind && battleWeather.feltMode===feltMode && ShaderM.reattach(battleWeather, bf, true)) return;
  const first = !battleWeather, fade = !!battleWeather && battleWeather.kindId !== kind && (kind === 11 || battleWeather.kindId === 11) && fxAtLeast('med') && !reducedMotion();
  if(battleWeather){ const old = battleWeather; battleWeather = null;
    if(fade && ShaderM.reattach(old, bf, true)){ old.cv.style.transition = 'opacity .7s'; old.cv.style.opacity = '0'; setTimeout(()=> old.destroy(), 720); } else old.destroy(); }
  const go = (late)=>{
    battleWeather = ShaderM.mount(bf, {preset:'map', kind, prepend:true, intensity:0.55, className:'bw-shader-battle', felt: bf.classList.contains('has-floor-art') ? 2 : 1, shadows:'.board-card .card-tile'});
    if(battleWeather){ battleWeather.kindId = kind; battleWeather.feltMode = feltMode;
      if(fade || late){ const cv = battleWeather.cv; cv.style.opacity = '0'; requestAnimationFrame(()=> requestAnimationFrame(()=>{ cv.style.transition = 'opacity ' + (fade ? .7 : .3) + 's'; cv.style.opacity = ''; })); } } };
  if(first && !mountBattleWeather._wait){ mountBattleWeather._wait = true;
    requestAnimationFrame(()=> setTimeout(()=>{ mountBattleWeather._wait = false; if(!battleWeather && matchState === m && document.getElementById('battlefieldEl') === bf && shadersEnabled()) go(true); }, 0)); return; }
  if(mountBattleWeather._wait) return;
  go(false);
}
function castleEmoteSide(m){ return localPid(m) === 2 ? 'B' : 'A'; }
function castleMyCast(){ let L = null; try{ L = matchLeaderId(); }catch(e){} return !loadTutorialDone() ? 'frog' : castleCastOfCard(L) || 'courier'; }
function castleEmoteSkin(){ try{ const id = COS.worn('emote'), slug = id && id.split(':')[1]; return slug && COS.isOwned(id) && CASTLE_EMOTE_SKIN[slug] ? slug : ''; }catch(e){ return ''; } }
function castleEmoteBtnHTML(side){
  const m = matchState; if(!castleEmoteMode(m)) return '';
  if(side === castleEmoteSide(m)) return `<button type="button" class="m1-btn${Date.now() - (castleEmoteBtnHTML.at || 0) < CASTLE_EMOTE_GAP_MS ? ' is-cool' : ''}" data-m1="open" aria-haspopup="menu" aria-label="${escapeAttr(TX('ui.multi1-open'))}" title="${escapeAttr(TX('ui.multi1-open'))}">💬</button>`;
  const mu = castleEmoteMuted(), t = TX(mu ? 'ui.multi1-unmute' : 'ui.multi1-mute'); if(!mu && !m._m1Heard) return '';
  return `<button type="button" class="m1-btn is-mute" data-m1="mute" aria-pressed="${mu}" aria-label="${escapeAttr(t)}" title="${escapeAttr(t)}">${mu ? '🔇' : '🔔'}</button>`;
}
function castleWheelClose(focus){ const w = document.querySelector('.m1-wheel'); if(!w) return; w.remove(); if(focus){ const b = document.querySelector('[data-m1="open"]'); if(b) b.focus(); } }
function castleWheelOpen(){
  const m = matchState, side = m && castleEmoteSide(m), tile = m && hqTileEl(side); if(document.querySelector('.m1-wheel')) return castleWheelClose(true); if(!tile || !castleEmoteMode(m)) return;
  const r = tile.getBoundingClientRect(), R = 84, pad = R + 34, cx = Math.max(pad, Math.min(innerWidth - pad, r.left + r.width / 2)), cy = Math.max(pad, Math.min(innerHeight - pad, r.top + r.height / 2)), skin = castleEmoteSkin();
  const w = document.createElement('div'); w.className = 'm1-wheel'; w.setAttribute('role', 'menu'); w.setAttribute('aria-label', TX('ui.multi1-open')); w.style.cssText = `left:${Math.round(cx)}px;top:${Math.round(cy)}px`;
  w.innerHTML = CASTLE_EMOTES.map((e, i)=>{ const a = (i * 60 - 90) * Math.PI / 180, t = TX(e[2]);
    return `<button type="button" role="menuitem" class="m1-slot" data-m1-say="${e[0]}" style="--x:${Math.round(Math.cos(a) * R)}px;--y:${Math.round(Math.sin(a) * R)}px;--i:${i}"><span class="m1-slot-ico" aria-hidden="true">${castleEmotePic(e, skin)}</span><span class="m1-slot-t">${escapeHtml(t)}</span></button>`; }).join('')
    + `<button type="button" class="m1-hub" data-m1="close" aria-label="${escapeAttr(_t('Close'))}"><img src="${castleCastSrc(castleMyCast())}" alt=""></button>`;
  document.body.appendChild(w); try{ SoundKit.pageTurn && SoundKit.pageTurn(); }catch(e){}
  const f = w.querySelector('.m1-slot'); if(f) f.focus({preventScroll:true});
}
function castleEmoteNet(msg){
  const m = matchState; if(msg && msg.t === 'five') return fiveIn(msg, msg.from);   if(!msg || msg.t !== 'emote' || !m || !m.coop) return; castleEmoteIn('A', msg, String(gdNameOfPeer(msg.from)).slice(0, 24)); }
function castleTemper(m){ const k = String((m.conquestNode && m.conquestNode.kind) || ''); return m.raidBoss || /boss/.test(k) ? 'proud' : ['warm', 'sly', 'shy', 'warm'][hashStr('temper:' + castleFoeName(m)) % 4]; }
function duelDeckOk(deck, leader){ return deckTotal(publicDeck(deck)) === DECK_SIZE && !liveDeckErrors(deck, leader).length; }
async function duelMsg(msg){
  const D = DUEL; if(!D || !msg || typeof msg.from !== 'string' || msg.from === D.me) return; if(D.state === 'watch') return standsIn(msg);
  if(D.host && msg.t === 'watch' && D.state === 'wait' && !D.again && !D.peer) return void D.net.send({t:'open', from: D.me, name: duelName()});
  if(D.host && msg.t === 'hi'){
    if(D.peer){ D.net.send(msg.from === D.peer ? D.answer : standsNo(D, msg.from)); return; }
    if(msg.hash !== GD.defsHash + DUEL_RULES){ D.net.send({t:'no', from: D.me, to: msg.from, why:'version'}); D.state = 'version'; return duelRender(); }
    let key = null, p = null; try{ key = await duelShared(D.keys.own, msg.pub); p = msg.box ? await duelUnseal(key, msg.box) : null; }catch(e){} if(DUEL !== D || D.peer || !key) return;
    if(!p || typeof p !== 'object') return void D.net.send({t:'key', from: D.me, to: msg.from, pub: D.keys.pub});
    const me = duelMe(), lent = !!(p.lent || me.lent || !duelDeckOk(p.deck || {}, p.leader || null)), seed = (Math.random() * 1e9) >>> 0;
    const you = {who: p.who, name: String(p.name || TX('ui.multi1-guest')).slice(0, 24), deck: lent ? duelLentDeck(seed) : p.deck, leader: lent ? null : p.leader || null, character: Object.prototype.hasOwnProperty.call(CHARACTER_DEFS, p.character) ? p.character : 'castle'};
    const mine = {who: me.who, name: me.name, deck: lent ? duelLentDeck(seed + 1e6) : me.deck, leader: lent ? null : me.leader, character: me.character};
    const L = D.last, swap = D.twist === 'swap' && L && L.name === you.name, twist = D.twist === 'swap' && !swap ? '' : D.twist; if(swap){ Object.assign(mine, L.foe); Object.assign(you, L.me); }
    const go = {id: 'link-' + D.code + '-' + duelRandom(), lent: lent && !swap, twist, host: mine, you}, box = await duelSeal(key, go); if(DUEL !== D || D.peer) return;
    Object.assign(D, {peer: msg.from, twist, seat: duelRandom(), pair: [mine, you].map(x=> ({name: x.name, character: x.character})), answer: {t:'go', from: D.me, to: msg.from, box}});
    D.net.send(D.answer); return duelStart(D, go.id, mine, you, go.lent); }
  if(!D.host && msg.to === D.me){
    if(msg.t === 'no'){ D.names = Array.isArray(msg.names) ? msg.names.slice(0, 2).map(x=> String(x || '').slice(0, 24) || TX('ui.multi1-guest')) : null; D.state = msg.why === 'version' ? 'version' : D.names && D.names.length === 2 ? 'stands' : 'taken'; return duelRender(); }
    if(msg.t === 'key'){ let key = null, box = ''; try{ key = await duelShared(D.keys.own, msg.pub); box = await duelSeal(key, duelMe()); }catch(e){} if(DUEL !== D || !box || D.state === 'go') return; Object.assign(D, {key, box}); return duelHi(D); }
    if(msg.t === 'go' && D.key && D.state !== 'go'){ let g = null; try{ g = await duelUnseal(D.key, msg.box); }catch(e){} if(DUEL === D && D.state !== 'go' && g && g.host && g.you && DUEL_ID.test(g.id)){ D.twist = duelTwistOf(g.twist); return duelStart(D, g.id, g.you, g.host, !!g.lent); } } }
  if(!D.host && msg.t === 'gone' && D.state !== 'go'){ D.state = 'slow'; duelRender(); }
}
function duelShare(){ const D = DUEL; if(D) shareLink(duelUrl(D.code), TX('ui.multi1-share')); }
function duelCoin(mine, foe, k, same, landed){
  const still = reducedMotion() || !fxAtLeast('low'), ov = document.createElement('div'); ov.className = 'ex8-coin m2-coin' + (still ? ' still' : ''); ov.setAttribute('role', 'status');
  ov.innerHTML = `<div class="ex8-disc ${k === mine ? 'me' : 'foe'}"><i>${DUEL_TWISTS[mine]}</i><i>${DUEL_TWISTS[foe]}</i></div><p>${escapeHtml(TX('ui.multi2-' + k))}<small>${escapeHtml(TX(same ? 'ui.multi2-same' : 'ui.multi2-coin'))}</small></p>`;
  document.body.appendChild(ov); try{ SoundKit.coinRegister && SoundKit.coinRegister(); }catch(e){} setTimeout(()=>{ try{ SoundKit.shieldDrop(); }catch(e){} }, still ? 0 : 1050); setTimeout(()=>{ ov.remove(); landed(); }, still ? 1400 : 2300); }
function duelNextBye(m){ if(m && m.duel && m.over && !m._nextGo && liveMatchSub) duelNextSend(m, 'bye'); }
function fiveHTML(o){
  if(!o || !castleEmotesOn()) return ''; if(!FIVE || FIVE.key !== o.key) FIVE = {key: o.key, me: o.me || castleMyCast(), up: 0, foeUp: 0, clap: 0, n: 0}; if(!FIVE.met) Object.assign(FIVE, {who: o.who, name: o.name}); Object.assign(FIVE, {send: o.send, cpu: !!o.cpu});
  const now = Date.now(), up = at=> at > FIVE.clap && now - at < FIVE_MS ? ' is-up' : '', fig = who=> `<span class="m2-paw">${fivePaw(who)}</span><img src="${castleCastSrc(Object.prototype.hasOwnProperty.call(CASTLE_CAST, who) ? who : 'courier')}" alt="">`, t = TX('ui.multi2-five');
  return `<div class="m2-five${up(FIVE.up) || up(FIVE.foeUp) ? ' is-busy' : ''}"><button type="button" class="m2-f is-me${up(FIVE.up)}" data-m2="five" aria-label="${escapeAttr(t)}">${fig(FIVE.me)}</button><button type="button" class="m2-five-say" data-m2="five" tabindex="-1" aria-hidden="true">✋ ${escapeHtml(t)}</button><span class="m2-f is-foe${up(FIVE.foeUp)}">${fig(FIVE.who)}<b translate="no">${escapeHtml(FIVE.name || '')}</b></span></div>`; }
function standsSend(m, t, x){
  if(!m.duel || !m.duel.host || !duelOld || !standsN()) return; const blind = b=> Object.assign({}, b, {log: [], stats: {}, players: {1: standsBlind(b.players[1]), 2: standsBlind(b.players[2])}}), D = duelOld.D;
  const o = {t, from: D.me, id: D.seat, names: D.pair.map(x=> x.name), chars: D.pair.map(x=> x.character), twist: m.twist};   if(t === 'board') o.s = blind(x); else o.p = {n: x.n, over: x.over, before: blind(x.before), after: blind(x.after), events: x.events.filter(e=> e.type !== 'draw').map(e=>{ const o = Object.assign({}, e); delete o.drewDefId; return o; })};
  try{ duelOld.net.send(JSON.parse(JSON.stringify(o))); }catch(e){} }
function standsOpen(S, msg){
  const names = [0, 1].map(i=> String((msg.names || [])[i] || '').slice(0, 24) || TX('ui.multi1-guest')), ch = i=> Object.prototype.hasOwnProperty.call(CHARACTER_DEFS, (msg.chars || [])[i]) ? msg.chars[i] : 'castle';
  if(matchState){ STAND = null; endMatch(); } STAND = S; DUEL = null; document.querySelectorAll('.m1-duel').forEach(x=> x.remove()); const sp = document.getElementById('splashScreen'); if(sp && !sp.hidden){ sp.hidden = true; duelStart.splash = true; } try{ document.querySelectorAll('#factionScreen, .faction-screen').forEach(x=>{ x.hidden = true; }); }catch(e){}
  standardMatchActive = true; _stdDefsCache = null; duelStart.on = true; if(!S.wired){ S.wired = true; S.net.onMessage(x=>{ if(!DUEL) standsIn(x); }); }
  S.open = ''; startLiveRankedMatch({watch: {names, seat: S, ask: S.ask}, standard: true, friendly: true, battleMode: Registry.defaultBattleMode(), matchId: msg.id, role: 'peer', mySeat: 1, oppId: null, oppRating: 1500, oppName: names[1], myDeck: {}, oppDeck: {}, myCharacter: ch(0), oppCharacter: ch(1), twist: duelTwistOf(msg.twist), duel: {watch: true}}); switchTab('play'); }
function standsStayHTML(m){ const S = m.watch.seat; return S.open ? `<div class="m2-stay is-open"><p class="m2-next-say">${escapeHtml(TX('ui.multi1-asks', {name: S.open}))}</p><button type="button" class="btn primary big" data-m2="seat">⚔️ ${escapeHtml(_t('Fight'))}</button></div>` : `<div class="m2-stay"><p class="m2-next-say">👀 ${escapeHtml(TX('ui.multi2-stay'))}</p></div>`; }
function hideUrl(s){ return duelUrl(s, 'hide'); }
function rankParse(raw){
  let o = null; try{ o = JSON.parse(raw || 'null'); }catch(e){} const isO = x=> !!x && typeof x === 'object' && !Array.isArray(x), out = {last: {}, open: {}, wait: {}, srv: isO(o) && o.srv ? 1 : 0};
  if(!isO(o)) return out;
  RANK_KINDS.forEach(k=>{ const st = o[k];
    if(isO(st) && st.kind === k && /^\d{4}-\d{2}$/.test(st.season || '') && (rankNum(st.pts) != null ? st.pts >= 0 : isO(st.placement) && Array.isArray(st.placement.games) && st.placement.games.length < 5 && st.placement.games.every(isO) && isO(st.placement.prior))) out[k] = st;
    if(isO(o.last) && isO(o.last[k])) out.last[k] = o.last[k]; ['open', 'wait'].forEach(f=>{ if(isO(o[f]) && isO(o[f][k])) out[f][k] = o[f][k]; }); });
  return out;
}