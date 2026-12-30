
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
function wireIconBar(root, h){
  root.querySelectorAll('.ib-btn').forEach(b=>{
    const k = b.dataset.ib, wasLong = wireLongPressLabel(b);
    b.addEventListener('click', ()=>{ if(wasLong()) return; if(k === 'search'){ const bar = b.closest('.ib-bar'); bar.classList.toggle('ib-search-open'); const i = bar.querySelector('.ib-search input'); if(bar.classList.contains('ib-search-open') && i) i.focus(); } else if(h && h[k === 'more' ? 'overflow' : k]) h[k === 'more' ? 'overflow' : k](b); });
  });
}
function skillIconFor(k, d){ if(d && Array.isArray(d.mysterySkills) && d.mysterySkills.includes(k)) return '❓';   if(k === 'transform'){ const tf = d && d.effects && d.effects.transform; if(tf && TRANSFORM_ICON[tf.name]) return TRANSFORM_ICON[tf.name]; }
  return (k === 'fork' && isCrabDef(d)) ? '🦞' : (SKILL_ICON[k] || ''); }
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
function sknew1Vfx(ev){
  if(!ev || !matchState || ev.type !== 'statusFx') return; const m = matchState, rc = m.replayCards && ev.targetUid != null ? m.replayCards[ev.targetUid] : null, el = boardCardEl(ev.targetUid);
  const fl = (txt, cls)=>{ if(el) try{ floatText(el, txt, cls); }catch(e){} }, snd = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} }, refresh = ()=>{ try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} };
  if(ev.dart){ const from = boardCardEl(ev.attUid); if(from && el) try{ spawnProjectile(from, el, '🎯'); }catch(e){} }
  if(ev.kind === 'haste'){ if(rc) rc.hastened = ev.total != null ? ev.total : Math.min(3, (rc.hastened||0) + (ev.amount||1)); fl(`🥾 +${ev.amount||1}`, 'quick'); snd('rallyTone'); refresh(); return; }
  if(ev.kind === 'temper'){ if(rc) rc.tempered = ev.total||0; if(ev.amount > 0) fl(`🛡️ +${ev.amount}`, 'buff'); snd('shieldTone'); refresh(); return; }
  if(ev.kind === 'sharpen'){ if(rc){ rc.sharp = ev.total||0; rc.atk = (rc.atk||0) + (ev.amount||0); } if(ev.amount > 0) fl(`⚔️ +${ev.amount}`, 'buff'); snd('rallyTone'); refresh(); return; }
  if(ev.kind === 'endurance'){ if(rc) rc.hp = 1; fl('❤️‍🩹 1', 'heal'); snd('healTone'); refresh(); return; }
  if(ev.kind === 'hibernateWake'){ if(rc){ rc.hibernating = false; rc.asleep = 0; if(ev.atk != null) rc.atk = ev.atk; if(ev.maxHp != null) rc.maxHp = ev.maxHp; if(ev.hp != null) rc.hp = ev.hp; } if(el) el.classList.remove('en6-hib-pulse'); fl(`🛌 +${ev.amount||1}/+${ev.amount||1}`, 'heal'); snd('healTone'); refresh(); return; }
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
  undiscoveredSkillsOf(d).concat(bt3Unpremiered(d)).forEach(k=>{ if(!out.includes(k)) out.push(k); }); return out; }
function cheat2WalletOf(w){ const o = {}; Object.keys(CHEAT2_GAIN_CAP).forEach(k=>{ o[k] = Number((w || {})[k]) || 0; }); return o; }
function standardFormatOn(){ try{ return localStorage.getItem(STANDARD_FORMAT_KEY)==='1'; }catch(e){ return false; } }
function saveDiscovered(){ try{ localStorage.setItem(DISCOVERED_KEY, JSON.stringify(Array.from(myDiscoveredCardIds))); }catch(e){} }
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
function codexSectionOf(d){
  const src = packViewSourceOf(d);
  const split = baseGameBeaten();
  const mapTier = idx=> idx < BASE_GAME_MAPS ? 1 : 2 + Math.floor((idx - BASE_GAME_MAPS)/10);
  if(src.kind==='materia') return {key:'materia', order:[9990,0,0,''], label:TX('ui.cx-sec-materia'), tip:TX('ui.cx-sec-materia-tip')};
  if(src.kind==='smith') return codexSmithSection();
  if(src.kind==='starpath') return c18StarPathSection();
  if(!split && (src.kind==='base' || src.kind==='map' || src.kind==='pack')) return {key:'1-0', order:[1,0,0,''], label:codexTierName(1), tier:1};
  if(src.kind==='base') return {key:'1-0', order:[1,0,0,''], label:codexTierName(1), tip:TX('ui.cx-sec-maps-tip', {n: 1, to: BASE_GAME_MAPS}), tier:1};
  if(src.kind==='map'){
    const idx = Math.max(0, mainConquestMaps().findIndex(m=> m.id===src.id || m.id===(CONQUEST_MAPS.find(x=> x.id===src.id)||{}).parent));
    const tier = mapTier(idx);
    return {key:`${tier}-0`, order:[tier,0,0,''], label:codexTierName(tier), tip: tier===1 ? TX('ui.cx-sec-maps-tip', {n: 1, to: BASE_GAME_MAPS}) : TX('ui.cx-sec-maps-tip', {n: BASE_GAME_MAPS + (tier-2)*10 + 1, to: BASE_GAME_MAPS + (tier-1)*10}), tier};
  }
  if(src.kind==='pack'){
    const tier = Math.max(1, Number(src.tier)||1);
    return {key:`${tier}-1`, order:[tier,1,0,''], label:TX('ui.cx-sec-packs'), tip:codexTierName(tier), tier};
  }
  if(src.kind==='event'){
    const theme = (src.theme||'Event').trim(), name = (src.name||'').trim();
    return {key:`ev-${theme}`, order:[9998,0,0,theme.toLowerCase()], label:theme, tip:TX('ui.cx-sec-events'), event:true, eventName:name};
  }
  return {key:'unsorted', order:[9997,0,0,''], label: adminModeEnabled ? 'Unassigned' : TX('ui.cx-sec-other'), tip: adminModeEnabled ? 'Not obtainable yet: set where to get it in the card’s detail view' : ''};
}
function codexGrouped(){ return codexSeparate == null ? adminModeEnabled : codexSeparate; }
async function refreshCloudCardAdmin(){
  const switched = cloudAdminUid !== cloudUserId; if(switched) cloudCardAdmin = false;
  if(!sbClient || !isSignedIn()){ cloudCardAdmin = false; return; }
  let data = null, error = null; try{ ({ data, error } = await sbClient.rpc('is_app_admin')); }catch(e){ error = e; }
  if(error){ if(switched) syncAdminModeToAccount(); if(cloudAdminTries < 3) setTimeout(refreshCloudCardAdmin, [3000, 10000, 30000][cloudAdminTries++]); else cloudAdminRecheck = true; return; }
  cloudAdminTries = 0; cloudAdminRecheck = false; cloudAdminUid = cloudUserId; cloudCardAdmin = data === true;
  syncAdminModeToAccount();
  try{ if(cloudCardAdmin && localStorage.getItem(ADMIN_MODE_KEY) === null){ setAdminMode(true); if(currentTab==='play' && !matchState) renderPlay(); showToast('🛠️ Admin tools on: edit skirmishes from the map (✏️ / 🛠️ on a skirmish).', 'ok'); } }catch(e){}
  try{ if(document.getElementById('view-admin')) renderAdmin(); }catch(e){}
  try{ if(cloudCardAdmin && currentTab==='profile') renderProfile(); }catch(e){}
}
async function saveCard(def){
  const before = rawCardDef(def.id) || getCardDefs()[def.id] || null;
  const action = before ? 'edited' : 'created';
  if(!dbHandle){
    const published = await cloudWriteCardOverride(def.id, {data:def, deleted:false, deleted_snapshot:null});
    if(published) showToast(TX('toast.published-live-for-every-player', {v1: def.name || def.id}), 'ok');
    liveCards[def.id]=def;
    delete liveDeletes[def.id]; delete liveTombstones[def.id];
    persistLocalCardOverlay();
    onCardsChanged();
    await logTxn({action, cardId:def.id, cardName:def.name, icon:def.icon, before, after:def});
    return published;
  }
  await dbHandle.collection('cards').doc(def.id).set(def);
  await logTxn({action, cardId:def.id, cardName:def.name, icon:def.icon, before, after:def});
  return true;
}
function ui27Away(){ try{ if(typeof document !== 'undefined' && document.hidden) return true; return (typeof performance !== 'undefined' ? performance.now() : Date.now()) - ui27BackAt < UI27_BACK_MS; }catch(e){ return false; } }
function sk1Vfx(ev){
  if(!ev || !matchState) return; const m = matchState;
  const fl = (el, txt, cls)=>{ if(el) try{ floatText(el, txt, cls); }catch(e){} };
  const snd = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} };
  const rcOf = u=> m.replayCards && u != null ? m.replayCards[u] : null;
  const refresh = u=>{ try{ updateCardStatusDisplay(u); }catch(e){} };
  if(ev.type === 'triggerFired' && ev.hook === 'onEnemyEnter'){ fl(boardCardEl(ev.uid), TX('ui.float-sentry'), 'quick'); snd('ambushTone'); return; }
  if(ev.type === 'feed'){ (ev.uids || []).forEach(u=>{ const r = rcOf(u); if(r) r.atk = (r.atk||0) + (ev.attack||0); fl(boardCardEl(u), `🍖 +${ev.attack||0}⚔`, 'buff'); refresh(u); }); try{ const h = hqTileEl(ev.side); if(h) floatText(h, `🍖 +${ev.repair||0}❤`, 'heal'); }catch(e){} snd('healTone'); return; }
  if(ev.type === 'fastForward'){ const r = rcOf(ev.uid); if(r) r.ffCounters = 0; refresh(ev.uid); return; }
  if(ev.type === 'statusEnd' && ['vulnerable'  , 'feeble', 'hardened', 'emboldened', 'scared'  , 'hastened'  ].includes(ev.status)){ const r = rcOf(ev.uid); if(r) r[ev.status] = 0; refresh(ev.uid); return; }
  if(ev.type !== 'statusFx') return;
  const rc = rcOf(ev.targetUid), el = boardCardEl(ev.targetUid);
  if(ev.kind === 'grantFastForward'){ if(rc) rc.ffCounters = (rc.ffCounters||0) + (ev.amount||1); fl(el, `⏩ +${ev.amount||1}`, 'quick'); refresh(ev.targetUid); return; }
  if(ev.kind === 'prepare'){ if(rc) rc.wait = ev.wait; fl(el, `⏳ -${ev.amount||1}`, 'quick'); snd('waitTickTone'); try{ updateCardWaitDisplay(ev.targetUid, ev.wait); }catch(e){} return; }
  if(ev.kind === 'miasma'){ if(rc && ev.totals) Object.keys(ev.totals).forEach(k=>{ rc[k] = ev.totals[k]; }); fl(el, `🤮 +${ev.amount||1}`, 'poison'); snd('poisonApply'); refresh(ev.targetUid); return; }
  if(ev.kind === 'skitter'){ fl(el, `🐾 ${TX('ui.eng23-skitter-name')}`, 'quick'); return; }
  if(ev.kind === 'aimedBolt'){ const from = hqTileEl(ev.side), to = ev.castle ? hqTileEl(ev.targetSide) : el; if(from && to) try{ spawnProjectile(from, to, '🏹'); }catch(e){} return; }
  if(ev.kind === 'exploit'){ if(rc) rc.exploit = (rc.exploit||0) + (ev.amount||1); fl(el, TX('ui.float-exploit'), 'debuff'); snd('exposeTone'); refresh(ev.targetUid); return; }
  if(ev.kind === 'exploitHit'){ if(rc) rc.exploit = ev.amount||0; fl(el, `🩻 +${ev.bonus||1}`, 'debuff'); refresh(ev.targetUid); return; }
  if(ev.kind === 'exploitFade'){ if(rc) rc.exploit = 0; refresh(ev.targetUid); return; }
  const tok3 = (f, n)=>{ if(rc) rc[f] = ev.total != null ? ev.total : Math.min(3, (rc[f]||0) + (n||1)); };
  if(ev.kind === 'rend'){ tok3('brittle', ev.amount); fl(el, TX('ui.float-brittle'), 'debuff'); snd('rendMarkTone'); refresh(ev.targetUid); return; }
  if(ev.kind === 'vulnHit'){ if(rc) rc.vulnerable = ev.amount||0; fl(el, '💔 ×2', 'debuff'); snd('vulnTick'); refresh(ev.targetUid); return; }
  if(ev.kind === 'enfeeble'){ tok3('feeble', ev.amount); fl(el, TX('ui.float-feeble'), 'debuff'); snd('enfeebleTone'); refresh(ev.targetUid); return; }
  if(ev.kind === 'harden' || ev.kind === 'embolden'){ tok3(ev.kind === 'harden' ? 'hardened' : 'emboldened', ev.amount); fl(el, TX('ui.focus2-float-' + ev.kind), 'buff'); snd(ev.kind === 'harden' ? 'shieldTone' : 'rallyTone'); refresh(ev.targetUid); return; }
  if(ev.kind === 'scared'){ if(rc) rc.scared = Math.max(rc.scared||0, ev.amount||1); fl(el, TX('ui.skin3-float-scared', {n: ev.amount||1}), 'debuff'); snd('enfeebleTone'); refresh(ev.targetUid); return; }
  if(ev.kind === 'feebleHit'){ if(rc) rc.feeble = ev.amount||0; fl(el, '🪶 ×½', 'debuff'); snd('feebleTick'); refresh(ev.targetUid); return; }
  if(ev.kind === 'grant'){ fl(el, `🎁 ${(ev.skills || []).map(k=> (PASSIVE_DEFS.find(p=> p.key === k) || {}).label || k).join(', ')}`, 'buff'); snd('rallyTone'); return; }
  if(ev.kind === 'punish'){ fl(el, TX('ui.float-punish'), 'debuff'); snd('ambushTone'); return; }
  if(ev.kind === 'spellward' || ev.kind === 'spellshield'){ const se = boardCardEl(ev.attUid); if(se){ fl(se, '🪬', 'buff'); try{ flashShield(se); }catch(e){} } return; }
  if(ev.kind === 'sk1Aura'){ if(rc){ rc.sk1Atk = ev.atk||0; if(ev.maxHpNow != null){ rc.maxHp = ev.maxHpNow; rc.hp = ev.hpNow; } }
    if(ev.dAtk) fl(el, ev.dAtk > 0 ? `${ev.atk > 0 ? '🔗' : '🏝️'} +${ev.dAtk}/+${ev.dHp}` : `${ev.atk >= 0 && !ev.isolation ? '🔗' : '🏝️'} ${ev.dAtk}/${ev.dHp}`, ev.dAtk > 0 ? 'buff' : 'debuff');
    refresh(ev.targetUid); return; }
}
function resetTextFilters(root, opts){
  resetTextFilterState();
  const cleared = [];
  try{ (root || document).querySelectorAll(TEXT_FILTER_SEL).forEach(el=>{ el.setAttribute('autocomplete', 'off'); if(el.value !== ''){ el.value = ''; cleared.push(el); } }); }catch(e){}
  if(!(opts && opts.silent)) cleared.forEach(el=>{ try{ el.dispatchEvent(new Event('input', {bubbles:true})); }catch(e){} });
  return cleared.length;
}
function codexShell(){
  if(codexSubTab==='forge') return `<div id="codexBody"></div>`;
  return `
  <div class="codex-sub-tabs">
    ${cxTab('browse', '📇', 'Browse')}
    ${cxTab('brambles', '🌿', 'Brambles')}
    ${tabOpen('skillcodex') ? cxTab('skills', '📘', 'Skills') : ''}
    ${tabOpen('mapcodex') ? cxTab('maps', '🗺️', 'Maps') : ''}
    ${cxTab('halloffame', '🏛', 'Hall of Fame')}
    ${cxTab('puzzles', '🧩', TX('ui.pz-codex-tab'))}
    ${''  }
    ${adminModeEnabled ? cxTab('reference', '📚', 'Reference') : ''}
    ${adminModeEnabled ? cxTab('deleted', '🗑', 'Deleted') + cxTab('txns', '🧾', 'Log') : ''}
    <!-- 2026-09-26 (#2, "add a quick button to codex from deck view... and same from codex to
         deck"): a direct cross-nav shortcut in the same top-right corner Play's own sub-tab row
         already uses for its Home/Settings pair (margin-left:auto pushes it right within this
         same flex row — see .codex-sub-tabs's plain display:flex, no restructuring needed). -->
    <button class="btn small ghost subnav-right-btn" id="codexToDeckBtn" title="${escapeAttr(TX('ui.uiux1b-go-deck'))}" aria-label="${escapeAttr(TX('ui.uiux1b-go-deck'))}">🃏</button>
  </div>
  <div id="codexBody"></div>
  <div id="codexScore" class="cx-score-wrap"></div>`;  
}
function setFxStyle(v){
  try{ localStorage.setItem(FX_STYLE_KEY, FX_STYLES.includes(v) ? v : 'classic'); }catch(e){}
  fxStyleCache = null; applyFxLevel(); applyFxStyle();
  try{ if(typeof battleWeather !== 'undefined' && battleWeather && !shadersEnabled()){ battleWeather.destroy(); battleWeather = null; } }catch(e){}
}
function refreshCodexStats(){ const box = document.getElementById('codexStatsBox'); if(box) box.outerHTML = codexStatsHTML(codexStatsDefs || getCardDefs()); }
function codexReloadSticky(){ try{ const o = uiSticky('codex'); delete o.showTest; Object.assign(codexFilter, o); codexViewMode = codexViewModeStored(); codexSeparate = codexSeparateStored(); codexFlatById = localStorage.getItem('bramblewood_codex_flat_v1') === '1'; }catch(e){} }
function u4WireToggles(root){
  if(!root) return;
  root.querySelectorAll('.u4-switch input[type=checkbox]').forEach(i=>{ const sync = ()=>{ const l = i.closest('.u4-switch'); if(l) l.classList.toggle('is-on', i.checked); }; sync(); i.addEventListener('change', sync); });
  U4_FILTER_SELECTS.forEach(id=>{ const s = root.querySelector('#' + id); if(s){ u4MarkSelect(s); s.addEventListener('change', ()=> u4MarkSelect(s)); } });
}
function ui18SeenSkillKeys(){ try{
  const now = Date.now(), q = (adminModeEnabled ? 'A' : '-') + seenCardIds().size + ':' + coachSeen.size + ':' + Object.keys(myCardCopies || {}).length + ':' + Object.keys(liveCards || {}).length;
  if(ui18SeenMemo && ui18SeenMemo.q === q && now - ui18SeenMemo.at < 400) return ui18SeenMemo.set;
  const set = new Set(skillBookKeys()); ui18SeenMemo = {q, at: now, set}; return set; }catch(e){ return new Set(); } }
function codexSetSkills(list){ codexFilter.skills = [...new Set(list)]; codexSkillUI(); renderCodexGrid(); }
function wireCodexSkillFilter(){
  const btn = document.getElementById('cxSkillBtn'), panel = document.getElementById('cxSkillPanel'), act = document.getElementById('cxSkillActive');
  if(btn && panel) btn.addEventListener('click', ()=>{
    if(!panel.dataset.built){ panel.innerHTML = codexSkillPanelHTML(); panel.dataset.built = '1'; }
    panel.hidden = !panel.hidden; btn.setAttribute('aria-expanded', !panel.hidden); });
  const onClick = e=>{ const t = e.target && e.target.closest ? e.target : null; if(!t) return;
    const chip = t.closest('[data-cxskill]'), off = t.closest('[data-cxskilloff]'), clr = t.closest('[data-cxskillclear]');
    if(chip){ const k = chip.dataset.cxskill, cur = codexSkillsChosen(); codexSetSkills(cur.includes(k) ? cur.filter(x=> x !== k) : cur.concat(k)); }
    else if(off) codexSetSkills(codexSkillsChosen().filter(x=> x !== off.dataset.cxskilloff));
    else if(clr) codexSetSkills([]); };
  if(panel) panel.addEventListener('click', onClick); if(act) act.addEventListener('click', onClick);
  codexSkillUI();
}
function skillPickIcon(k){ if(k === UI18_MYSTERY) return '?'; if(String(k).startsWith('agg:')){ const a = skillAggregateOf(k.slice(4)); return a ? a.icon : '✨'; } return SKILL_ICON[skillFamilyId(k)] || '✨'; }
function cfDefaults(){ return {archetype:'', animal:'', phylum:'', rarity:'', mechLine:'', skills:[], sort:'cost', dir:'asc'}; }
function loadBattlefieldBgOverride(){ try{ return localStorage.getItem(BATTLEFIELD_BG_KEY) || 'auto'; }catch(e){ return 'auto'; } }
function nmWidthEm(name){ name = String(name || '');
  try{ if(NM_W_CACHE.has(name)) return NM_W_CACHE.get(name);
    if(typeof document !== 'undefined' && document.fonts && (nmFontOk || (nmFontOk = document.fonts.check('700 20px "Baloo 2"')))){ nmCtx = nmCtx || document.createElement('canvas').getContext('2d'); nmCtx.font = '700 100px "Baloo 2"' + (document.documentElement.lang && document.documentElement.lang !== 'en' ? ', ' + (getComputedStyle(document.body).fontFamily || 'sans-serif') : ''); const w = nmCtx.measureText(name).width / 100; NM_W_CACHE.set(name, w); return w; } }catch(e){}
  let w = 0; for(const ch of name){ w += /[iIl1j.,'’:;!|]/.test(ch) ? .3 : /[ftr\- ]/.test(ch) ? .36 : /[mwMW@]/.test(ch) ? .75 : /[A-Z]/.test(ch) ? .63 : .52; } return w; }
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
function eng27HelmetGone(bopts){ try{ const lv = bopts && bopts.live; if(!lv || lv.uid == null) return false; const lc = currentCardByUidSafe(lv.uid); return !!((lc && lc.helmetGone) || lv.helmetGone); }catch(e){ return false; } }
function plannedSkillEntries(){
  return PLANNED_SKILLS.slice().sort((a, b)=> a.name.localeCompare(b.name)).map(p=>{ const txt = p.tbc ? TX('ui.codexsk1-tbc') + ' ' + TX('ui.codexsk1-' + p.tbc) : TX('ui.codexsk1-' + p.id);
    return {ch:'pl', key:'planned-' + p.id, planned:true, fav:!!p.fav, icon:'🧭', name:p.name, html:escapeHtml(txt), ans:'', find:(p.name + ' ' + TX('ui.codexsk1-tag') + ' ' + txt).toLowerCase()}; });
}
function skmapRows(){
  const src = Object.assign({}, CARD_DEFS_BASELINE, liveCards); Object.keys(liveDeletes || {}).forEach(id=>{ delete src[id]; });
  const seen = new Set();
  return mainConquestMaps().slice(0, 21).map((m, n)=>{
    const ids = mpEntry(m.id).cards.filter(id=> src[id]), skills = {};
    ids.forEach(id=>{ const e = src[id].effects || {}; Object.keys(e).forEach(k=>{ if(k !== 'triggers' && skillValOn(e[k])) skills[k] = (skills[k] || 0) + 1; }); });
    const isNew = new Set(Object.keys(skills).filter(k=> !seen.has(k))); Object.keys(skills).forEach(k=> seen.add(k));
    return {n, id: m.id, name: m.name, cards: ids.length, skills, isNew};
  });
}
function skmapHTML(){
  const rows = skmapRows(), past = SKMAP_PAST.map(p=> ({label: p[0], by: skmapParse(p[1], ',')})), picks = rows.map(r=> mapFocusKeys(r.n));
  const nm = k=> codexSkillName(k), low = s=> String(s).toLowerCase();
  let nPicks = 0, nNew = 0;
  const body = rows.map(r=>{
    const have = new Set(Object.keys(r.skills).map(k=> low(nm(k)))); nNew += r.isNew.size;
    const keys = Object.keys(r.skills).sort((a, b)=> r.skills[b] - r.skills[a] || nm(a).localeCompare(nm(b)));
    const fk = new Set(mapFocusKeys(r.n));
    const chips = keys.map(k=> `<span class="skm-chip${fk.has(k) ? ' is-focus' : ''}${r.isNew.has(k) ? ' is-new' : ''}"${r.isNew.has(k) ? ` title="${escapeAttr(TX('ui.skmap1-new-tip'))}"` : ''}>${escapeHtml(nm(k))} ×${r.skills[k]}</span>`).join('');
    const pastHTML = past.map(p=> { const l = p.by[r.n] || []; return l.length ? `<div class="skm-src"><b>${escapeHtml(p.label)}</b>${l.map(x=> { const hit = x.split('/').some(y=> have.has(low(y.trim()))); return `<span class="skm-chip skm-past${hit ? ' is-hit' : ''}">${hit ? '✓ ' : ''}${escapeHtml(x)}</span>`; }).join('')}</div>` : ''; }).join('');
    const pk = picks[r.n] || []; nPicks += pk.length;
    const pickHTML = pk.length ? pk.map(k=> { const on = r.skills[k] != null, fresh = r.isNew.has(k), bad = !on ? TX('ui.skmap1-gone') : !fresh ? TX('ui.skmap1-old') : '';
      return `<span class="skm-chip skm-pick${bad ? ' is-bad' : ''}"${bad ? ` title="${escapeAttr(bad)}"` : ''}>${escapeHtml(nm(k))}</span>`; }).join('') : `<span class="skm-none">${escapeHtml(TX('ui.skmap1-none'))}</span>`;
    return `<section class="skm-row" data-skm-map="${r.n}"><h3>${escapeHtml(TX('ui.skmap1-head', {n: r.n, name: r.name, cards: r.cards}))}</h3>
      <div class="skm-part"><h4>${escapeHtml(TX('ui.skmap1-cards'))}</h4><div class="skm-chips">${chips || '—'}</div></div>
      <div class="skm-part"><h4>${escapeHtml(TX('ui.skmap1-past'))}</h4>${pastHTML || '—'}</div>
      <div class="skm-part"><h4>${escapeHtml(TX('ui.skmap1-picks'))}</h4><div class="skm-chips">${pickHTML}</div></div></section>`; }).join('');
  return `<div class="modal skm-modal" role="dialog" aria-modal="true" aria-labelledby="skmTitle"><div class="modal-head-row"><h2 id="skmTitle">🗺️ ${escapeHtml(TX('ui.skmap1-btn'))}</h2><button type="button" class="modal-close-btn" id="skmClose" aria-label="${escapeAttr(TX('ui.skmap1-close'))}">✕</button></div>
    <p class="panel-sub" id="skmTotals">${escapeHtml(TX('ui.skmap1-totals', {picks: nPicks, maps: rows.length, fresh: nNew}))}</p><div class="skm-body">${body}</div></div>`;
}
function bookGo(page){
  const S = codexBookState; if(!S || !S.pages) return; const per = S.L.pages, to = page - (page % per);
  if(to === skillBookPage) return; codexLeafTurn(document.getElementById('bkBook'), to > skillBookPage ? 1 : -1, ()=>{ skillBookPage = to; bookDraw(); });
}
function diffSummary(before, after){
  const fields = [['cost','Cost'],['wait','Wait'],['attack','Attack'],['health','Health'],['name','Name'],['archetype','Archetype']];
  const changes = [];
  fields.forEach(([k,label])=>{ if(JSON.stringify(before[k])!==JSON.stringify(after[k])) changes.push(`${label} ${before[k]}→${after[k]}`); });
  if(JSON.stringify(before.effects||{})!==JSON.stringify(after.effects||{})) changes.push('abilities changed');
  return changes.length ? changes.join(', ') : 'no stat changes';
}
function loadCardStats(){ try{ const o = JSON.parse(localStorage.getItem(CARD_STATS_KEY) || 'null'); if(o && typeof o === 'object' && !Array.isArray(o)) return o; }catch(e){} return {}; }
function isEquipmentDef(d){ return !!(d && d.cardType === 'equipment'); }
function nodeFirstClearCardIds(mapId, nodeKey){ const own = nodeRewardCardIds(mapId, nodeKey).concat(typeof rw3NodeIds === 'function' ? rw3NodeIds(mapId, nodeKey) : []); return own.concat(nodeFirstPackCardIds(mapId, nodeKey).filter(id=> !own.includes(id))); }
function cardFirstMapHTML(c){
  if(!c || !c.id) return '';
  const all = cardMapListsOf(c), f = all[0], m = f ? mpMapById(f.loc) : null;
  if(!m) return `<span id="ceMapChips" class="ce-map-chips"><span class="ui52-first-map is-none">🗺️ ${escapeHtml(TX('ui.ui52-first-map-none'))}</span></span>`;
  const n = f.n;
  return `<span id="ceMapChips" class="ce-map-chips"><button type="button" class="btn small ghost ui52-first-map is-first" data-ui52-map="${escapeAttr(m.id)}" title="${escapeAttr(TX('ui.ui52-first-map-tip'))}">🗺️ ${escapeHtml(TX('ui.pg-map-n', {n}))} · ${escapeHtml((m.icon ? m.icon + ' ' : '') + m.name)}${f.kind ? ' (' + escapeHtml(TX(f.kind === 'side' ? 'ui.maplist1-side' : 'ui.maplist1-special')) + ')' : ''}</button>${cardOtherMapsHTML(all.slice(1))}</span>`;
}
function ownedCardIds(defs){ defs = defs || getCardDefs(); const out = new Set(), add = id=>{ const d = defs[id]; if(d && id.indexOf('~') < 0 && !d.derivedFrom && !d.test && !d.token && !d.hero && d.cardType !== 'materia') out.add(id); };
  if(myUnlockedCardIds) myUnlockedCardIds.forEach(add); Object.keys(myCardCopies || {}).forEach(id=>{ if((myCardCopies[id] || []).length) add(id); }); return out; }
function loadClaimedAchievements(){
  try{ const raw = localStorage.getItem('bramblewood_arena_achievements'); if(raw){ const arr = JSON.parse(raw); if(Array.isArray(arr)) return new Set(arr); } }catch(e){}
  return new Set();
}
function ui27RevealAchvCards(){
  const got = [...new Set(ui27AchvCardsPending.splice(0))].filter(id=>{ try{ return !!getCardDefs()[id]; }catch(e){ return false; } });
  if(!got.length) return Promise.resolve(0);
  const rich = fxAtLeast('low') && !reducedMotion() && hasGsap();
  const shown = rich ? playRewardReveal({rewardCardIds: got}).then(full=> full ? 0 : ui27StillCardsReveal(got))   : ui27StillCardsReveal(got);
  return Promise.resolve(shown).catch(()=>{}).then(()=>{ try{ showToast(TX('toast.card-added-to-your-collection', {n: got.length, s: got.length===1?'':'s'}), 'ok'); }catch(e){} return got.length; });
}
function cloudBlossomsColumnMissing(error){ return !!error && /blossoms/i.test(error.message || ''); }
function deckSyncWrite(key, v){ try{ localStorage.setItem(key, JSON.stringify(v)); }catch(e){} }
function setDeckSyncState(s){ deckSyncState = s; }
function ui2EnergyZap(fromRect, count){
  const pill = ui2EnergyPill(); if(!pill) return 0;
  const calm = reducedMotion() || !fxAtLeast('med') || !document.body.animate;
  if(calm){ ui2EnergyPulse(pill); return 0; }
  const to = pill.getBoundingClientRect(), tx = to.left + to.width * 0.35, ty = to.top + to.height / 2;
  const fx = fromRect && fromRect.width ? fromRect.left + fromRect.width / 2 : innerWidth / 2, fy = fromRect && fromRect.height ? fromRect.top + fromRect.height / 2 : innerHeight / 2;
  const n = Math.max(3, Math.min(8, count || 5)); let landed = 0;
  for(let i = 0; i < n; i++){
    const s = document.createElement('span'); s.className = 'ui2-zap'; s.textContent = '⚡'; s.setAttribute('aria-hidden', 'true');
    s.style.left = fx + 'px'; s.style.top = fy + 'px'; document.body.appendChild(s);
    const ang = (i / n) * Math.PI * 2 + Math.random() * 0.6, r = 26 + Math.random() * 22, bx = Math.cos(ang) * r, by = Math.sin(ang) * r - 10;
    const dx = tx - fx, dy = ty - fy, mx = dx * 0.5 + bx * 1.4 + (Math.random() - 0.5) * 60, my = Math.min(dy * 0.5, dy * 0.5 - 70) + by;
    const a = s.animate([
      {transform:'translate(-50%,-50%) translate(0px,0px) scale(.4) rotate(0deg)', opacity:0},
      {transform:`translate(-50%,-50%) translate(${bx}px,${by}px) scale(1.25) rotate(${(i % 2 ? 1 : -1) * 18}deg)`, opacity:1, offset:.22},
      {transform:`translate(-50%,-50%) translate(${mx}px,${my}px) scale(1) rotate(0deg)`, opacity:1, offset:.6},
      {transform:`translate(-50%,-50%) translate(${dx}px,${dy}px) scale(.45) rotate(0deg)`, opacity:.9}
    ], {duration: 820 + i * 70, delay: i * 55, easing:'cubic-bezier(.45,.05,.4,1)', fill:'forwards'});
    const end = ()=>{ s.remove(); landed++; ui2EnergyPulse(pill); if(landed === 1){ try{ SoundKit.at ? SoundKit.at(pill, ()=> SoundKit.pickup && SoundKit.pickup()) : (SoundKit.pickup && SoundKit.pickup()); }catch(e){} } };
    a.onfinish = end; a.oncancel = ()=> s.remove();
    setTimeout(()=>{ if(s.isConnected){ s.remove(); } }, 2200);
  }
  return n;
}
function clockText(ms){ const sec = Math.max(0, Math.ceil((ms||0)/1000)), h = Math.floor(sec/3600), m = Math.floor(sec%3600/60), s = sec%60; return h ? `${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}` : `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`; }
function raidTicketBox(){ let cyc = null; try{ const v = localStorage.getItem(RAID_TICKET_CYCLE_KEY); cyc = v == null ? null : Number(v); }catch(e){}
  return {n: myCurrencies.raidPoints, at: myCurrencies.raidPointsUpdatedAt ? new Date(myCurrencies.raidPointsUpdatedAt).getTime() : NaN, cycle: cyc}; }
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
function copySpareIdx(id, target){
  const a = myCardCopies[id] || []; if(a.length < 2) return [];
  const best = bestCopyIdx(id); if(target == null || target < 0) target = best;
  return a.map((c, i)=> i).filter(i=> i !== best && i !== target && copyIsPlain(a[i]) && !(a[i] && a[i].m) && !copyPaidLevels(id, a[i]))
    .sort((x, y)=> copyLevel(id, a[x]) - copyLevel(id, a[y]) || y - x);
}
function cloudCopiesOf(id){ const a = myCardCopies[id] || []; if(!a.length) return typeof myUnlockedCardIds !== 'undefined' && myUnlockedCardIds.has(id) ? [] : null;
  return copyOrder(id).slice(0, 200).map((i, k)=>{ const c = a[i], L = copyLevel(id, c), o = {u: c.uid, l: L}, fr = Math.min(L, c.free | 0);
    if(!k) o.v = 1; if(c.foil) o.f = c.finish || 1; if(c.shiny) o.s = 1; if(fr > 0) o.i = fr; return o; }); }
function bestCopyClass(id, d){
  const copies = myCardCopies[id] || [];
  const foil = copies.find(c=> c && c.foil && c.finish) || copies.find(c=> c && c.foil);
  return [ownsShiny(id) ? 'is-shiny' : '', copyFinishClass(d, foil)].filter(Boolean).join(' ');
}
function meltCardValue(id, uid){
  const d = getCardDefs()[id]; if(!d || !canDisenchantCard(d) || myCardPrestige[id]) return null;
  const copies = myCardCopies[id] || []; if(!copies.length) return null;
  const base = cardBaseLevel(forgeBaseDef(id));
  if(!copyModelOn()) return null;
  copyModelSync(id);
  const c = copyByUid(id, uid), L = copyLevel(id, c), cr = forgeCreditOf(id), spare = disenchantableCopies(id, c && c.uid);
  const spent = forgeSpentOn(id, L);
  const copiesDust = spare.reduce((t, i)=> t + disenchantValue(d, copies[i]), 0);
  const v = {dust: copiesDust + Math.round((spent.dust + cr.dust) * 0.97), gold: Math.round((spent.gold + cr.gold) * 0.97), copies: spare.length, level: L, base, uid: c && c.uid};
  return (v.dust || v.gold) ? v : null;
}
function feedDuplicate(id, uid){
  const d = forgeBaseDef(id); if(!d || d.token || isFactionPoolDef(d)  ) return false;
  const i = spareCopyIndex(id, uid); if(i < 0) return false;
  const target = copyByUid(id, uid); if(!target || target === myCardCopies[id][i]) return false;
  const v = duplicateValue(id);
  myCardCopies[id].splice(i, 1);
  addForgeCredit(id, v); saveCardCopies();
  noteDuplicateFed(id);
  return Object.assign({}, v, {uid: target.uid, level: copyLevel(id, target)});
}
function canAffordLevelUp(currentLevel, defId, uid){
  if((currentLevel||0) >= playerLevelCap(defId)) return false;
  if(levelGateNeed((currentLevel||0) + 1)) return false;
  if(forgeTierFor(defId, (currentLevel||0) + 1)) return false;
  const cost = levelUpCost(currentLevel, defId, uid);
  return myCurrencies.dust>=cost.dust && myCurrencies.gold>=cost.gold && Object.entries(cost.mats||{}).every(([id, n])=> ownedCount(id) >= n);
}
function loadMyCharacter(){
  try{
    const raw = localStorage.getItem('bramblewood_arena_character');
    if(raw && CHARACTER_DEFS[raw]) return raw;
  }catch(e){}
  return 'castle';
}
function matchLeaderId(){ const defs = getCardDefs(); return myLeaderId && canLeadDef(defs[myLeaderId]) ? myLeaderId : null; }
function castleLevelMats(L){ const out = {}; if(L >= CASTLE_MAX_LEVEL){ out['ember-core'] = 1 + Math.floor((L - CASTLE_MAX_LEVEL) / 2); if(L === CASTLE_LIMIT_MAX - 1) out['dragon-scale'] = 1; } return out; }
function castleDupsOf(id){ return Math.max(0, (loadJSONKey(CASTLE_DUPS_KEY)[id])|0); }
function castleRoadCost(id){ let blossoms = 0, dust = 0, gold = 0; for(let L = 0; L < CASTLE_MAX_LEVEL; L++){ const c = castleLevelUpCost(L, id); blossoms += c.blossoms || 0; dust += c.dust; gold += c.gold; } return {blossoms, dust, gold}; }
function brambleFilterList(list, f){
  f = f || {}; const q = String(f.q || '').trim().toLowerCase();
  let out = (list || []).filter(e=> e && e.ch);
  if(q) out = out.filter(e=> String(e.ch.name || '').toLowerCase().includes(q));
  if(f.origin) out = out.filter(e=> (e.origins || []).includes(f.origin));
  if(f.fx) out = out.filter(e=> brambleFxKeys(e).includes(f.fx));
  if(f.own === 'owned') out = out.filter(e=> e.owned); else if(f.own === 'not') out = out.filter(e=> !e.owned);
  const hp = e=> Number(e.ch.health) || 0, nm = (a, b)=> String(a.ch.name || '').localeCompare(String(b.ch.name || ''));
  if(f.sort === 'hp-desc') out = out.slice().sort((a, b)=> hp(b) - hp(a) || nm(a, b));
  else if(f.sort === 'hp-asc') out = out.slice().sort((a, b)=> hp(a) - hp(b) || nm(a, b));
  else if(f.sort === 'name') out = out.slice().sort(nm);
  return out;
}
function saveActiveDeckId(){ try{ localStorage.setItem('bramblewood_arena_active_deck', activeDeckId); }catch(e){} }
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
function renameDeck(id, name){
  const d = myDecks.find(x=>x.id===id); if(!d) return;
  d.name = (name||'').trim().slice(0,40) || d.name;
  saveMyDecks();
}
function refineCard(id, idx){
  const i = idx != null && idx >= 0 ? idx : bestCopyIndex(id); if(i < 0 || !(myCardCopies[id]||[])[i]) return null;
  const c = myCardCopies[id][i], r = copyRefineRank(c), next = REFINE_LADDER[r+1];
  if(!next || !refineStepOpen(next) || !canAffordCost(next.cost)) return null;
  myCurrencies.dust -= next.cost.dust||0; myCurrencies.gold -= next.cost.gold||0; myCurrencies.gems -= next.cost.gems||0; saveCurrencies();
  c.foil = true; if(next.key === 'auto') delete c.finish; else c.finish = next.key;
  saveCardCopies();
  return next;
}
function ui23MyBR(){ const m = matchState;
  if(m && m.refDeck && m.players && m.players[1]){ const p1 = m.players[1], counts = {}; (p1.deck || []).concat(p1.hand || []).forEach(c=>{ const id = typeof c === 'string' ? c : c && c.defId; if(id) counts[id] = (counts[id] || 0) + 1; });
    return deckLevelFrom(counts, ()=> m.refDeck.level || 0, [m.leaderDefId]); }
  return mainDeckLevel(myDeckCounts, myLeaderId); }
function applyLiveStateSnapshot(snapshot){
  const m = matchState;
  if(!m || m.mode!=='liveRanked' || m.liveRole!=='peer' || !snapshot) return;
  const wasOver = m.over;
  m.players = snapshot.players; m.stats = snapshot.stats || {}; m.log = snapshot.log || [];
  m.round = snapshot.round || m.round; m.active = snapshot.active || m.active;
  m.turnDone = snapshot.turnDone || m.turnDone; m.over = !!snapshot.over; m.winner = snapshot.winner || 0;
  m.deckTotals = snapshot.deckTotals || m.deckTotals;
  if(m.over && !wasOver && !m.liveFriendly) liveReportResult(m);
  lastBoardSig = {1:null, 2:null};
  renderPlay();
}
function liveCanWrite(){ return !!(sbClient && cloudUserId && LiveData.available!==false); }
function livePushGhost(mode, stage, payload){
  if(!liveCanWrite()) return;
  if(payload && payload.deck) payload = Object.assign({}, payload, {deck: publicDeck(payload.deck)});
  sbClient.from('ghost_decks').upsert({owner_id: cloudUserId, mode, stage, display_name: (myProfile && myProfile.name) || 'Player', avatar: loadAvatar(), payload, recorded_at: new Date().toISOString()}, {onConflict:'owner_id,mode,stage'})
    .then(({error})=>{ if(liveTableMissing(error)) LiveData.available = false; }, ()=>{});
}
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
function dialogueMaxLines(){ return window.innerWidth < 700 ? 1 : 2; }
function openShowcasePicker(){ return ensureGroup("admin").then(()=> openShowcasePicker.apply(this, arguments)); }
function setStoryScenesMode(v){ try{ localStorage.setItem(STORY_SCENES_KEY, STORY_SCENES_MODES.includes(v) ? v : 'full'); }catch(e){} }
async function storyStagePlay(script, id){
  const mode = storyScenesMode(), run = storyStageRun(script);
  if(mode === 'off' || !run.length || !window.StoryUI || !StoryUI.stage || (matchState && !matchState.over)) return 0;
  const sc = (StoryUI.scenes || {})[String(id).split('@')[0]] || {};
  const r = await StoryUI.stage(storyStageLines(mode === 'short' ? run.slice(0, 1) : run), {kind: (script.scene || sc.scene) === 'boss' ? 'boss' : 'story', mul: dialogueSpeedMul(), readMs: dialogueReadMs,
    label: TX('ui.story1stage-label'), skipLabel: TX('ui.story1stage-skip')});
  return r && r.dismissed ? -1 : r && r.shown ? run.length : 0;
}
function s1lBaronScript(){ DIALOGUES.s1l_baron = {scene:'boss', lines:[{who:'thistle-baron', text:s1lTx('bp1'), mood:'shout'}, {who:'thistle-baron', text:s1lTx('bp2')}]}; return 's1l_baron'; }
function mapIsCharted(n){ try{ const m = mainConquestMaps()[n]; return !!(m && !m.reserved && m.nodes && m.nodes.length); }catch(e){ return false; } }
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
function tutorialLessonOn(){ try{ return !!(coachOpen || tutorialLock || coachShield); }catch(e){ return false; } }
function noticeBoardUnlocked(){ try{ return featureUnlocked('quests'); }catch(e){ return true; } }
function curioArt(c){ const f = loadDialogueFlags(); return c.paint && c.paint[f['cur:' + c.key]] || f['seen:' + c.dialogue] && c.then || c.key; }
function armourLayersOf(node, total){
  const raw = Array.isArray(node && node.armourLayers) ? node.armourLayers.map(n=> Math.max(0, Math.round(Number(n)||0))) : null;
  if(raw && raw.length){ const out = []; for(const n of raw.slice(0, ARMOUR_LAYER_MAX)){ if(!(n > 0)) break; out.push(n); } return out; }
  return total > 0 ? [total] : [];
}
function earlyHomeBramble(node, ch){
  const m = mapOfNode(node), no = m && !m.sub ? mapNumberOf(m.id) : null; if(!ch || no == null || no > EARLY_BRAMBLE_LAST_MAP) return ch;
  const total = skirmishCastle(node).total;
  if(node.homeBrambleLead != null) return Object.assign({}, ch, {health: total + (Number(node.homeBrambleLead) || 0)});
  const h = earlyBrambleHp(ch.health, total); return h > (Number(ch.health) || 0) ? Object.assign({}, ch, {health: h}) : ch;
}
function maybeTerrainIntro(m){
  if(!m || m._terrainIntro) return; const tr = terrainOfMatch(m); if(!tr) return; m._terrainIntro = true;
  if(!(tr.t ? terrainSummary(tr.t, tr.rules) : Number(tr.rules.eruption) > 0)) return;
  setTimeout(()=>{ const bf = document.getElementById('battlefieldEl'); if(!bf || matchState !== m) return;
    const t = tr.t, er = Number(tr.rules.eruption) || 0;
    const b = document.createElement('div'); b.className = 'terrain-banner biome-' + (t ? t.biome : 'ash'); b.setAttribute('role', 'status');
    b.innerHTML = `<b>${escapeHtml(t ? `${t.icon} ${t.name}` : '🔥 ' + SCORCHED_NAME)}</b><span>${keywordizeHTML(escapeHtml(t ? terrainSummary(t, tr.rules) : scorchedGroundText(er)))}</span>`;
    bf.appendChild(b); try{ fxHook('terrainBanner', b); }catch(e){}
    setTimeout(()=>{ const c = document.getElementById('fieldCondCard'); if(!c || reducedMotion()){ b.classList.add('is-out'); return; }
      const cr = c.getBoundingClientRect(), br = b.getBoundingClientRect(); const dx = (cr.left + cr.width/2) - (br.left + br.width/2), dy = (cr.top + cr.height/2) - (br.top + br.height/2);
      b.style.transition = 'transform .65s cubic-bezier(.5,0,.75,0), opacity .65s ease-in'; b.style.animation = 'none';
      b.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.12)`; b.style.opacity = '0';
      setTimeout(()=>{ const c2 = document.getElementById('fieldCondCard'); if(c2){ c2.classList.remove('is-landing'); void c2.offsetWidth; c2.classList.add('is-landing'); setTimeout(()=> c2.classList.remove('is-landing'), 700); } }, 600); }, 5200);
    setTimeout(()=> b.remove(), 6000); }, 900);
}
function fieldRowState(key){ if(key === 'boon' || /^fk-/.test(key)){ const v = fieldRowsSeen()[key]; return v === fightSerial() && matchState && !matchState.over ? 'new' : 'known'; }   if(fieldRowGated(key)) return 'unknown'; const v = fieldRowsSeen()[key]; return v == null ? 'unknown' : (v === fightSerial() && matchState && !matchState.over ? 'new' : 'known'); }
function referenceDeckFor(mapId, node){
  const m = mapOfNode(node) || CONQUEST_MAPS.find(x=> x.id === mapId) || null;
  const built = Object.keys(WINRATE_REF_DECKS.road).map(Number).filter(Number.isFinite).sort((a, b)=> a - b), top = built.length ? built[built.length - 1] : 0;
  const no = (node && node.tower) || (m && m.tower) ? top : mapOfNode(node) ? nodeMapNumber(node) : Math.max(0, mapNumberOf(mapId) || 0);
  const at = no <= 0 ? 0 : (built.filter(k=> k <= no).pop() || built[0] || 0);
  const deck = Object.assign({}, no <= 0 || !at ? WINRATE_REF_DECKS.starter : WINRATE_REF_DECKS.road[at]), prep = refPreparedSight(mapId, node, no, deck);
  return Object.assign({stage: no <= 0 || !at ? 'starter' : 'road', mapNo: no, deckMap: no <= 0 ? 0 : at, level: referencePlayerLevel(no), deck: prep ? prep.deck : deck}, prep ? {prepared: prep.add} : {});
}
function referencePlayerDeck(deck, level, base, overlay){ return refPartsDeck(levelMixDeck(deck, level), base, overlay); }
function bwData(name){
  if(bwDataReady(name)) return Promise.resolve();
  if(typeof __BW_DATA !== 'undefined' && __BW_DATA[name]){ bwDataApply(name); return Promise.resolve(); }
  return BW_DATA_PENDING[name] || (BW_DATA_PENDING[name] = new Promise((res, rej)=>{
    const s = document.createElement('script'); s.src = BW_DATA_URLS[name];
    s.onload = ()=>{ try{ bwDataApply(name); res(); }catch(e){ delete BW_DATA_PENDING[name]; rej(e); } };
    s.onerror = ()=>{ delete BW_DATA_PENDING[name]; rej(new Error('data file did not load: ' + name)); };
    document.head.appendChild(s); }));
}
function bwGroupScript(name, retry){
  return BW_GROUP_PENDING[name] || (BW_GROUP_PENDING[name] = new Promise((res, rej)=>{
    const s = document.createElement('script'); s.src = BW_GROUP_URLS[name];
    s.onload = ()=> res();
    s.onerror = ()=>{ delete BW_GROUP_PENDING[name]; s.remove(); if(retry === 0) rej(new Error('script group did not load: ' + name)); else setTimeout(()=> bwGroupScript(name, 0).then(res, rej), 700); };
    document.head.appendChild(s); }));
}
function refMultiOf(setId){ const sets = REF_DECK_SETS || {}; if(sets[setId] && sets[setId].perMap) return {set: sets[setId], id: setId, pick: null};
  const m = /^(.+)-(\d+)$/.exec(String(setId || '')); if(m && sets[m[1]] && sets[m[1]].perMap && +m[2] >= 1 && +m[2] <= (sets[m[1]].n || 0)) return {set: sets[m[1]], id: m[1], pick: +m[2]}; return null; }
function matchRewardSettled(m){ return !m || !m.resultDecided || !!m.rewardRecorded; }
function persistMapPools(){ try{ localStorage.setItem(MAP_POOLS_KEY, JSON.stringify(mapPoolEdits)); }catch(e){} }
function mpTopOf(mapId){ const m = mpMapById(mapId); return m && m.sub ? m.parent : mapId; }
function playerLevelInfo(){ if(!loadTutorialDone()) return {level:0, into:0, need:xpToNext(1)}; return levelFromXp(loadXp().xp); }
function rewardXpBarUp(){
  if(document.querySelector('.fxf-rcs')) return true;
  const m = typeof matchState !== 'undefined' ? matchState : null;
  return !!(m && m.winner === 1 && m.xpBefore != null && !m.winModalDismissed && resultsShowXpBar(Object.assign({}, m, {over:true})));
}
function pl2QueueMapMoment(mapId, key, rank){ if(!mapId || !key) return; const l = pl2LoadMoments().filter(x=> !(x.map === mapId && x.key === key)); l.push({map: mapId, key, rank: rank || null, at: Date.now()}); pl2SaveMoments(l); }
function dopa2NoticeSeal(kind, id, r, res){
  if(!res || !dopa2On('sealCrack')) return false;
  const x = kind === 'daily' ? (loadQuestState().dailyList || []).find(n=> n.id === id) : null, rank = x && QUEST_SHOWN_RANKS.has(x.rank) ? x.rank : null;
  const level = dopaFxLevel(), icon = x ? (QUEST_ICON[x.counter] || '📜') : '📜';
  return dopaQueue('claim', ()=>{ const n = document.querySelector(`#authGateOverlay [data-qid="${CSS.escape((kind === 'daily' ? 'd:' : 'w:') + id)}"]`), nr = n && n.getBoundingClientRect();
    const on = nr && nr.width && nr.bottom > 0 && nr.top < innerHeight, at = on ? nr : r;
    return FX.V.sealCrack(at, {level, rank, icon, paper: on ? n : null, sr: res.title, onImpact: ()=> questRewardFlight(at, res)}); });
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
function rewardRushTally(){
  if(_rrTally && _rrTally.isConnected) return _rrTally;
  _rrTally = document.createElement('div'); _rrTally.className = 'rr-tally'; _rrTally.setAttribute('aria-hidden', 'true');
  document.body.appendChild(_rrTally); requestAnimationFrame(()=> _rrTally && _rrTally.classList.add('is-in'));
  return _rrTally;
}
function saveAsyncMatchState(){
  if(!matchState || matchState.mode!=='async' || matchState.over || matchState.resultDecided) return;
  try{
    localStorage.setItem(ASYNC_MATCH_KEY, JSON.stringify({
      players: matchState.players, stats: matchState.stats, log: matchState.log, round: matchState.round,
      selectedUid: matchState.selectedUid, deckTotals: matchState.deckTotals,
      leaderDefId: matchState.leaderDefId, leaderUid: matchState.leaderUid,
      asyncGhost: matchState.asyncGhost || null, asyncStage: matchState.asyncStage, opponentName: matchState.opponentName,
    }));
  }catch(e){   }
}
function conquestNodeId(mapId, nodeKey){ return `${mapId}:${nodeKey}`; }
function mfxSway(){ try{ return !reducedMotion() && fxAtLeast('med'); }catch(e){ return false; } }
function skirmWeakDecksOf(ent){ return (ent && ent.wpro) || []; }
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
function exitConquestImmersive(){
  if(!document.body.classList.contains('conquest-immersive')) return;
  document.body.classList.remove('conquest-immersive');
  try{ if(document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(()=>{}); }catch(e){}
}
function toggleConquestImmersive(body){
  const on = !document.body.classList.contains('conquest-immersive');
  document.body.classList.toggle('conquest-immersive', on);
  try{
    if(on && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(()=>{});
    if(!on && document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(()=>{});
  }catch(e){}
  renderConquestSubTab(body || document.getElementById('playSubBody'));
}
function dungeonFloorProgress(map, progress){
  progress = progress || loadConquestProgress();
  const done = map.nodes.filter(n=> progress.completed.includes(conquestNodeId(map.id, n.key))).length;
  return {done, total: map.nodes.length};
}
function gdType(id){ return CoopM ? CoopM.typeOf(id || GD.typeId || 'hollow') : null; }
function gdPartCount(id){ return gdType(id).floors.length; }
function gdPartyCastle(seats){
  const first = (seats || []).find(s=> s && !s.cpu && s.castle) || {};
  return mergeRaidCastles((seats || []).map(s=> brambleChar(CHARACTER_DEFS[(s && !s.cpu && s.castle) || first.castle || 'castle'] || CHARACTER_DEFS['castle'])));
}
function dungeon2Recycle(m){
  const a = m.coop.T.lastAdvance, r = a && (a.recycled || [])[m.coop.seat]; if(!r || !r.ids.length) return Promise.resolve();
  const exile = r.from === 'exile', from = document.getElementById(exile ? 'deckWidgetBottom' : 'dropDiscard'), to = document.getElementById(exile ? 'dropDiscard' : 'deckWidgetBottom');
  fightSafe(()=> battleToast(TX(exile ? 'ui.dungeon2-exile-back' : 'ui.dungeon2-deck-back', {n: r.ids.length}), 'ok', 'recycle'), 'battleToast');
  const fr = from && from.getBoundingClientRect(), tr = to && to.getBoundingClientRect();
  if(!fr || !tr || !(fr.width > 0) || !(tr.width > 0) || !document.body.animate || reducedMotion() || fxLevel() === 'none') return Promise.resolve();
  const dx = tr.left - fr.left + (tr.width - fr.width) / 2, dy = tr.top - fr.top + (tr.height - fr.height) / 2, k = 1 / Math.max(.25, Number(m.speedMult) || 1);
  return Promise.all(r.ids.map((id, i)=> new Promise(res=>{
    const c = document.createElement('div'); c.className = 'overdraw-fly ' + cardBackClass(id); c.innerHTML = '<span>🌰</span>'; c.setAttribute('aria-hidden', 'true');
    Object.assign(c.style, {left: (fr.left + fr.width / 2 - 28) + 'px', top: (fr.top + fr.height / 2 - 38) + 'px'}); document.body.appendChild(c);
    const an = c.animate([{transform: 'translate(0,0) scale(.85)', opacity: 0}, {transform: `translate(${dx / 2}px, ${dy / 2 - 70}px) scale(1)`, opacity: 1, offset: .45}, {transform: `translate(${dx}px, ${dy}px) scale(.8)`, opacity: .9}],
      {duration: Math.round(620 * k), delay: Math.round(i * 160 * k), easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'both'});
    const end = ()=>{ c.remove(); res(); }; an.onfinish = end; an.oncancel = end; })));
}
function gdPayFloor(d){
  const m = matchState, T = d && d.T; if(!T) return null;
  const key = GD.startSeed + ':run'; if(GD.paid.some(p=> p.key === key)) return GD.paid.find(p=> p.key === key);
  if((gdLedger()[GD.startSeed] || {}).paid){ const p0 = {key, idx: T.floorIdx, won: false, dealt: 0, gold: 0, dust: 0, rank: null}; GD.paid.push(p0); return p0; } gdLedgerSet(GD.startSeed, {paid: 1});
  const run = CoopM.runPay(T.typeId, T.partLog || []), last = (T.partLog || []).find(r=> r.idx === T.floorIdx) || {};
  const c = gdRoomCounts(), payMult = m && m.adminWin ? 1 : gdPayMult(run.cleared, !!(c && c.size >= 2 && c.humans === c.size));
  const pay = Object.assign({key, idx: T.floorIdx, won: run.cleared, dealt: last.dealt || 0, run, payMult}, econPayAll('coopDungeon', {gold: Math.round(run.gold * payMult), dust: Math.round(run.dust * payMult)}), {rank: last.rank || null});
  if(m && m.adminWin){ pay.gold = pay.dust = 0; pay.admin = true; }
  else { if(pay.gold > 0) grantCurrency('gold', pay.gold); if(pay.dust > 0) grantCurrency('dust', pay.dust);
    const band = run.won ? (run.cleared ? 1 : run.factor / (run.won / run.total)) : 0;
    try{ const pool = CoopM.cardPool(T.typeId, getCardDefs());
      (T.partLog || []).filter(r=> r.won).forEach(r=>{ if(pay.card || !pool.length) return; const chance = (RaidM && RaidM.raidFightDropChance ? RaidM.raidFightDropChance({killed: true, survived: true, rank: r.rank}) : 0) * band;
        if(Math.random() < chance){ const id = pool[Math.floor(Math.random() * pool.length)]; unlockCardForPlayer(id, 'groupDungeon'); pay.card = id; } }); }catch(e){}
    if(run.cleared) try{ const egg = rollEggDrop({kind: 'raidWin', deck: CoopM.floorDef(T.typeId, T.floorIdx).deck}, null, true); if(egg) pay.egg = egg; }catch(e){} }
  GD.paid.push(pay); return pay;
}
function gdHide(){ const ov = document.getElementById('gdOverlay'); if(ov){ ov.hidden = true; ov.innerHTML = ''; } document.body.classList.remove('gd-open'); }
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
function saveRaidAttempts(list){ try{ localStorage.setItem(RAID_ATTEMPTS_KEY, JSON.stringify(list)); }catch(e){} }
function raidRespawnHTML(def, state, cycleMs, cls){ const at = raidRespawnAt(def, state, cycleMs); let when = ''; try{ when = new Date(at).toLocaleString([], {weekday:'short', day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'}); }catch(e){ when = new Date(at).toString(); }
  return `<span class="${cls || 'r2-days'} r2-respawn" title="${escapeAttr(TX('ui.raid-respawn-title', {when}))}">${escapeHtml(TX('ui.raid-returns-in', {name: (def && def.name) || 'The raid', span: raidSpanText(at - Date.now())}))}</span>`; }
function settleOfflineRaidAfterMatch(m){
  const dealt = Math.max(0, (m.raidCastleStart||0) - Math.max(0, m.players[2].hq.hp));
  const attempt = {bossId: m.raidBoss.id, cycle: m.raidCycle, owner: myGhostOwnerId(), name: (myProfile && myProfile.name) || 'You', avatar: loadAvatar(), deck: Object.assign({}, myDeckCounts), damage: dealt, won: m.winner===1, at: Date.now(), source:'player'};
  saveRaidAttempts(Ghosts.recordRaidAttempt(loadRaidAttempts(), attempt));
  livePushRaidAttempt(attempt, ok=>{ if(!ok) return; const list = loadRaidAttempts(); const mine = list.find(x=> x.at===attempt.at && x.bossId===attempt.bossId); if(mine){ mine.pushed = true; saveRaidAttempts(list); } const k = attempt.bossId+':'+attempt.cycle; if(LiveData.raid[k]){ LiveData.raid[k].rows.push(Object.assign({}, attempt, {owner: cloudUserId, live:true})); } _raidStateCache = null; });
  _raidStateCache = null;
  const after = currentOfflineRaid();
  m.raidDamageDealt = dealt;
  bumpQuestCounter('raidDamage', dealt);
  m.raidRemainingAfter = after ? after.remaining : 0;
  const strength = m.raidBoss.strength || 1;
  const g = econPay('raids', 'gold', Math.round(dealt/4) + (m.winner===1 ? 20 + strength*8 : 0)), d = econPay('raids', 'dust', 3 * (Math.round(dealt/25) + (m.winner===1 ? 3 + strength : 0)));
  if(g>0) grantCurrency('gold', g);
  if(d>0) grantCurrency('dust', d);
  m.raidRewardEarned = {gold:g, dust:d};
}
function raidTabLabel(){ const live = liveRaidDefs(); return live.length >= 2 ? 'Raids' : (live[0] && live[0].name) || 'Raid'; }
async function liveRefreshRaidRestarts(raidId, cycle){
  if(typeof sbClient === 'undefined' || !sbClient) return false;
  const key = raidId + ':' + cycle, cur = liveRaidRestarts[key];
  if(cur && Date.now() - cur.at < 60*1000) return false;
  liveRaidRestarts[key] = {at: Date.now(), rows: cur ? cur.rows : [], ok: cur ? cur.ok : false};
  try{
    const { data, error } = await sbClient.from('raid_restarts').select('instance, restarted_at').eq('raid_id', raidId).eq('cycle', cycle).limit(200);
    if(error) return false;
    const rows = (data || []).map(r=> ({instance: r.instance == null ? null : (r.instance | 0), at: Date.parse(r.restarted_at) || 0}));
    const changed = JSON.stringify(rows) !== JSON.stringify(cur ? cur.rows : []);
    liveRaidRestarts[key] = {at: Date.now(), rows, ok: true};
    return changed;
  }catch(e){ return false; }
}
function payRaidAttempt(def, partId, st){
  const c = RaidM.attemptCost(def, partId, st && st.stage);
  if(c.tickets && currentRaidPoints() < c.tickets){ showToast(raidNoTicketsText(), 'error'); return null; }
  if(!spendEnergy(c.energy)){ energyShortToast(c.energy); return null; }
  if(c.tickets) spendRaidPoint(c.tickets);
  try{ liveRaidInstance(def, st ? st.cycle : RaidM.cycleOf(Date.now()), true).catch(()=>{}); }catch(e){}
  return c;
}
function raidShardIcon(def){ return (def && def.shardIcon) || '🏆'; }
function raidFightCardDrop(def, o){
  const chance = RaidM.raidFightDropChance ? RaidM.raidFightDropChance(o || {killed: true}) : 1;
  if(!(Math.random() < chance)) return null;
  const pools = raidRewardPools(def || {});
  if(pools.raid.length && Math.random() < RaidM.RAID_CARD_DROP_CHANCE){ const got = RaidM.rollRaidRewardCards({cards:0, raidCardChance:1}, pools); if(got.raid[0]){ unlockCardForPlayer(got.raid[0], 'cardDrop'); return got.raid[0]; } }
  const want = cardDropRarity('raidWin'), exact = pools.pack.filter(id=> pools.rarityOf(id) === want);
  const got = RaidM.rollRaidRewardCards({cards:1}, Object.assign({}, pools, {pack: exact.length ? exact : pools.pack}));
  const id = got.pack[0]; if(id){ unlockCardForPlayer(id, 'raidReward'); return id; }
  return null;
}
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
function raidPartBRLine(def, partId, st){
  const r = raidPartBR(def, partId, st); if(!r) return '';
  let mine = 0; try{ mine = mainDeckLevel(myDeckCounts, matchLeaderId()); }catch(e){}
  const side = mine + 2 * r.allyAvg, cls = deckLevelGapClass(r.boss.total, side);
  return `<span class="r2-note r3-br ${cls}" title="${escapeAttr(TX('ui.raid-br-boss-tip') + ' ' + TX('ui.raid-br-side-tip') + ' · ' + deckLevelGapTip(cls))}">⚔ ${escapeHtml(TX('ui.raid-br-line', {boss: r.boss.total.toLocaleString(raidLocale()), side: side.toLocaleString(raidLocale())}))}</span>`;
}
function raidAllyOf(a, i, rand){
  const defs = getCardDefs(), ids = Object.entries(a.deck||{}).filter(([id])=> defs[id]).flatMap(([id, n])=> Array(Math.max(1, n|0)).fill(id)), rnd = rand || Math.random;
  for(let k = ids.length - 1; k > 0; k--){ const j = Math.floor(rnd()*(k + 1)); [ids[k], ids[j]] = [ids[j], ids[k]]; }
  const castles = Object.values(CHARACTER_DEFS).filter(ch=> ch.id !== 'castle' && ch.health), h = [...String(a.name||'')].reduce((t, ch)=> t + ch.charCodeAt(0), 0);
  const castle = castles.length ? castles[(h + i*5) % castles.length] : CHARACTER_DEFS.castle;
  return {name: a.name, level: a.level || 0, real: !!a.real, deck: ids, played: 0, row: i + 1, castle: Object.assign({}, castle)};
}
function raidPickColumn(m, round, i){
  const pl = m.players[1], w = new Map(), add = sl=> w.set(+sl, (w.get(+sl) || 0) + 1);
  m.engine.allBoardCards(pl).forEach(c=>{ if(c.hp > 0) add(c.slot); });
  (pl.reserve||[]).forEach(row=> Object.keys(row).forEach(sl=>{ if(row[sl] && row[sl].hp > 0) add(sl); }));
  const cols = [...w.keys()].sort((x, y)=> x - y), tot = cols.reduce((t, c)=> t + w.get(c), 0); if(!tot) return null;
  let u = raidSmackRoll(m, round, i, 1) * tot; for(const c of cols){ u -= w.get(c); if(u < 0) return c; } return cols[cols.length - 1];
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
  let tries = 0;
  const go = ()=>{
    const el = document.querySelector('.map-node[data-nodekey="tutorial2"]');
    if(!el){ if(++tries < 12) setTimeout(go, 300); return; }
    try{ showCoachTip({id:'go-tutorial2', action:true, gate:true, ring:true, text:TX('coach.tap-t-2-then-press-fight')  , anchor:()=> document.querySelector('.map-node[data-nodekey="tutorial2"]')}, el); }catch(e){}
    let n = 0; const watch = setInterval(()=>{ n++;
      if(matchState || currentTab !== 'play' || n > 300){ clearInterval(watch); return; }
      const fb = document.getElementById('cnpFightBtn'), panel = document.getElementById('conquestNodePanel');
      if(fb && panel && !panel.hidden && conquestSelectedNodeKey === 'tutorial2' && !fb.classList.contains('coach-anchor')){
        clearInterval(watch); try{ hideCoachTip(); showCoachTip({id:'go-tutorial2b', action:true, gate:true, text:TX('coach.press-fight'), anchor:()=> document.getElementById('cnpFightBtn')}, fb); }catch(e){} }
    }, 200);
  };
  setTimeout(go, 900);
}
function tutorialLeaderJoin(m){
  if(!m || matchState !== m || m.over || !m.pendingLeaderId) return;
  const id = m.pendingLeaderId, d = getCardDefs()[id] || {name:TX('tutorial.your-leader'), icon:'👑'};
  let ov = document.getElementById('npcPromptOverlay');
  if(!ov){ ov = document.createElement('div'); ov.id = 'npcPromptOverlay'; ov.className = 'modal-overlay npc-prompt-overlay'; document.body.appendChild(ov); }
  ov.innerHTML = `<div class="npc-prompt" role="dialog" aria-modal="true" aria-label="${escapeAttr(d.name)}">
    <div class="npc-face">${d.art ? `<img src="${d.art}" alt="">` : `<span>${d.icon||'👑'}</span>`}</div>
    <div class="npc-body"><b class="npc-name">${escapeHtml(d.name)}</b>
      <p>${TX('tutorial.you-look-like-you-need-help')}</p>
      <button type="button" class="btn primary" id="npcPromptOk">${TX('tutorial.okay')}</button></div></div>`;
  ov.hidden = false;
  try{ SoundKit.unlock && SoundKit.unlock(); }catch(e){}
  const ok = document.getElementById('npcPromptOk'); setTimeout(()=>{ try{ ok.focus(); }catch(e){} }, 30);
  ov.onkeydown = ev=>{ if(ev.key === 'Escape'){ ev.preventDefault(); ev.stopPropagation(); } };
  ok.onclick = ()=>{
    ov.hidden = true; ov.innerHTML = '';
    if(matchState !== m || m.over) return;
    m.leaderDefId = id; m.pendingLeaderId = null;
    const wrap = document.getElementById('leaderWidgetWrap');
    if(wrap){ wrap.innerHTML = leaderWidgetHTML(m); try{ wireLeaderWidget(); }catch(e){} wrap.classList.remove('is-new-slot'); void wrap.offsetWidth; wrap.classList.add('is-new-slot'); setTimeout(()=> wrap.classList.remove('is-new-slot'), 2400); }
    try{ SoundKit.leaderFanfare && SoundKit.leaderFanfare(); }catch(e){}
    setTimeout(()=>{ if(matchState !== m) return; const w = document.getElementById('leaderWidget'); if(!w) return;
      try{ markCoachSeen('leader'); }catch(e){}
      if(m.mode === 'tutorial'){ maybeShowCoachTip(); return; }
      showCoachTip({id:'leader-slot', text:TX('coach.your-leader-goes-here-you-always')}, w); }, 1500);
  };
}
function grantTutorialSeriesRewards(pick){
  const rewardIds = tutorialRewardIds(true);
  rewardIds.forEach(id=> unlockCardForPlayer(id, 'tutorialReward'));
  return rewardIds;
}
function tutorialCopyKeepsLevel(id){ try{ const bd = copyBaseDef(id); if(isBabyLevelDef(bd)) return false;   return !FACTION_COPY_LEVEL0 && isFactionPoolDef(bd); }catch(e){ return false; } }
function queueEggChoice(id, uid){
  if(!id || !uid || !isEggChoiceDef(copyBaseDef(id))) return false;
  const q = eggChoiceQueue(); if(!q.some(x=> x && x.id === id && x.uid === uid)) q.push({id, uid}); saveEggChoiceQueue(q); scheduleEggChoice(); return true;
}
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
  else { conquestSelectedMap = mapId; conquestSelectedNodeKey = nodeKey; rememberLastMap(mapId, nodeKey, true); }
  if(refPlay){ matchState.adminTest = true; matchState.refDeck = {set: refPlay.set, label: refPlay.multi ? refPlay.label : refSetLabelTX(refPlay.set), mapNo: refPlay.mapNo, level: refPlay.level, pick: refPlay.pick || null};
      }
  if(node.kind === 'dungeon'){ const cfg = dungeonConfig(node), waves = dungeonWaves(node); matchState.dungeon = {cfg, waves, wave:0, startRound:1};
    players[2].hq.maxHp = waves[0].hp; players[2].hq.hp = waves[0].hp; players[2].hq.shield = waves[0].shield || 0; players[2].hq.maxShield = players[2].hq.shield; }
  if(currentTab !== 'play'){ playSubTab = 'conquest'; switchTab('play'); } else renderPlay();
  if(!(opts && opts.noOpener)) try{ showVersusOpener(found.map || CONQUEST_MAPS.find(x=> x.id===mapId), node, myCharacter, enemyCharacter); }catch(e){}
  return true;
}
function expeditionDecideNow(m){
  if(!m || m.mode !== 'rogue' || m.resultDecided) return false;
  const a = m.players[1].hq.hp <= 0, b = m.players[2].hq.hp <= 0; m.winner = m.forcedWinner != null ? m.forcedWinner : (a && b ? 0 : a ? 2 : 1);
  noteMatchResultDecided(m); settleExpeditionFight(m); return true;
}
function expeditionV4Foe(runId){
  const R = BramblewoodRogue;
  expeditionUpdate(s=>{ const r = s.run, p = r && r.pending; if(!r || r.id !== runId || !p || p.k !== 'fight' || p.kind !== 'fight' || p.foe) return false;
    const ctx = expeditionCtx(); return R.setFoe(r, R.pickFoe(r, R.poolFor(ctx, r, [], 'me'))); });
  const run = expeditionLoad().run; return run && run.id === runId && run.pending ? run.pending.foe : null;
}
function expeditionV4Deal(engine, f, stats, events){
  const P = {1: engine.newPlayer(1, f.A.deck, f.castle(f.hpA)), 2: engine.newPlayer(2, f.B.deck, f.castle(f.hpB))}, side = id=> id === 1 ? 'A' : 'B';
  if(f.boss){ Object.assign(P[2].hq, f.hqB); if(f.hqB.shieldLayers) P[2].hq.shieldLayers = f.hqB.shieldLayers.slice(); if(f.B.openingExtra) P[2].openingExtra = f.B.openingExtra; P[2].loopCards = []; }
  if(f.B.leader){ P[2].reserveLeaders = [f.B.leader]; P[2].leaderPlan = true; } else if(f.B.reserve && f.B.reserve.length) P[2].reserveLeaders = f.B.reserve.slice();
  [[1, f.fmA, f.fmB, f.me], [2, f.fmB, f.fmA, f.foe]].forEach(([id, fm, other, s])=>{ const pl = P[id];
    if(fm.arm) pl.hqArmor = (pl.hqArmor || 0) + fm.arm; if(fm.sh){ pl.hq.shield = (pl.hq.shield || 0) + fm.sh; pl.hq.maxShield = Math.max(pl.hq.maxShield || 0, pl.hq.shield); }
    if(fm.lumber) pl.lumber = (pl.lumber || 0) + fm.lumber;
    engine.draw(pl, Math.max(1, 3 + (fm.draw || 0) - (other.foeHand || 0)), side(id), stats, events);
    if(s) applyPerkRanks(BramblewoodRogue.relicRanks(s), engine, pl, stats); });
  if(f.boss && f.node.rules && f.node.rules.actions > 1 && engine.applySecondPlayerBonus) engine.applySecondPlayerBonus(P[2], 'B', stats, events);
  return P;
}
function ui32FxMap(fx){ const m = {}; if(typeof eng35Expand === 'function') fx = eng35Expand(fx); Object.keys(fx || {}).forEach(k=>{ if(k === 'triggers' || k === 'hatchling') return;   const v = fx[k]; if(v === false || v == null || v === 0) return; m[k] = v === true ? 1 : (Number(v) || 1); }); return m; }
function ui30McSugg(mapId){
  try{ if(!mapId || (typeof mpIsSub === 'function' && mpIsSub(mapId))) return new Map(); const src = (typeof MAP_INTRO_SUGG !== 'undefined' && MAP_INTRO_SUGG) ? MAP_INTRO_SUGG : {};
    const out = new Map(); (src[mapId] || []).forEach(e=>{ if(e && e.skill && !out.has(e.skill) && (typeof skillDefOf !== 'function' || skillDefOf(e.skill))) out.set(e.skill, e.why || ''); }); return out; }catch(e){ return new Map(); }
}
function eng35DeliveryOf(key){ try{ return typeof skillDeliveryOf === 'function' ? skillDeliveryOf(key) : 'none'; }catch(e){ return 'none'; } }
function ui19McSkillsHTML(top, ids, defs, ok, mapId, otherIds){
  const LV = typeof mapui2LvOf === 'function' ? mapui2LvOf(mapId || top) : null;
  const uniq = [...new Set(ids)], rows = ui19McSkillRows(uniq, defs).map(r=> typeof mapui2AtLevel === 'function' ? mapui2AtLevel(r, defs, LV) : r).filter(r=> r.ids.length), mainKeys = new Set(rows.map(r=> r.key));
  const focus = typeof mapFocusSet === 'function' ? mapFocusSet(mapId || top) : new Set();
  const tbl0 = typeof mapTableSet === 'function' ? mapTableSet(mapId || top) : new Set();
  const uniqO = [...new Set((otherIds || []).filter(id=> !uniq.includes(id)))], rowsO = ui19McSkillRows(uniqO, defs).map(r=> typeof mapui2AtLevel === 'function' ? mapui2AtLevel(r, defs, LV) : r).filter(r=> r.ids.length && !mainKeys.has(r.key) && !focus.has(r.key) && !tbl0.has(r.key)), early = ui19McEarlierSkillKeys(top, defs, ok), kw = (typeof MAP_KEYWORDS !== 'undefined' ? MAP_KEYWORDS : {})[mapId || top];
  const mapN = (()=>{ try{ return mapNumberOf(top); }catch(e){ return null; } })();
  const recs0 = typeof ui24McRecs === 'function' ? ui24McRecs(mapId || top, defs) : [];
  const sugg = typeof ui30McSugg === 'function' && !tbl0.size ? ui30McSugg(mapId || top) : new Map()  , sp = k=> '';
  const flagOf = (arr, isMain)=> arr.map(r=>{ const mt = typeof ui28SkillMeet === 'function' ? ui28SkillMeet(r, defs, mapN, LV) : {met: true, lvl: 0};
    return Object.assign(r, {isNew: isMain && mt.met && !early.has(r.key), p: skillDefOf(r.key), grey: !mt.met, greyLvl: mt.lvl, outside: !isMain, late: !mt.met && mt.lvl > 0, lateBaby: !mt.met && mt.lvl > 0 && r.ids.every(id=> cardKindOf(defs[id]) === 'baby')}); }).filter(r=> r.p).map(r=> Object.assign(r, {isFocus: isMain && focus.has(r.key) && !r.grey})).sort((a, b)=> (ux7Rank(a) - ux7Rank(b)) || (b.ids.length - a.ids.length) || String(a.p.label).localeCompare(String(b.p.label)));
  function ux7Rank(r){ return r.outside ? 0 : r.isNew ? 0 : r.isFocus ? 1 : r.grey ? 3 : 2; }
  const flaggedMain = flagOf(rows, true), flaggedOther = flagOf(rowsO, false), flagged = flaggedMain.concat(flaggedOther);
  const tipA = (key, label, text, ctx, aria)=> typeof eng35TileAttrs === 'function' ? eng35TileAttrs(key, label, text, ctx, aria) : `title="${escapeAttr(label + ': ' + text + (ctx ? ' (' + ctx + ')' : ''))}"`;
  const pill = (cls, key, tipKey, tipArgs)=> ` <i class="ui35-pill is-${cls}" title="${escapeAttr(TX(tipKey, tipArgs))}">${escapeHtml(TX(key))}</i>`;
  const cxo = typeof ui35CodexOf === 'function' ? ui35CodexOf(mapId || top) : null, cx = k=> cxo && cxo.map.has(k) ? pill('cx', 'ui.mapui2-pill-codex', 'ui.ui35-pill-cx' + cxo.map.get(k) + '-tip') : '';
  const sugNew = k=> !early.has(k), sugCls = k=> sugNew(k) ? ' is-sug-new' : '';
  const sugPill = (tip, k)=> typeof ui28SugPillHTML === 'function' ? ui28SugPillHTML(tip, sugNew(k)) : ` <i class="ui28-sug" title="${escapeAttr(tip)}">${escapeHtml(TX('ui.ui28-suggested'))}</i>`;
  const rmTbl = tbl0, rmSp = new Set((((typeof MAP_SPECIAL_SKILL_NAMES !== 'undefined' ? MAP_SPECIAL_SKILL_NAMES : {})[mapNumberOf(mapId || top)]) || []).map(x=> x.toLowerCase()));
  const isRm = r=> !!(rmTbl.size && r.isNew && !r.outside && !rmTbl.has(r.key) && !rmSp.has(String(r.p && r.p.label || '').toLowerCase()));
  try{ mapskPrem = typeof mapskPremiere === 'function' ? mapskPremiere(defs, ok) : null; }catch(e){ mapskPrem = null; }
  flaggedMain.forEach(r=>{ if(!rmTbl.size || mapN == null || r.late || rmTbl.has(r.key) || early.has(r.key) || rmSp.has(String(r.p.label).toLowerCase()) || !(r.isNew || r.grey)) return;
    const gate = typeof SKILL_REVEAL !== 'undefined' ? Number(SKILL_REVEAL[r.key]) : NaN, plan = mapskPrem && mapskPrem.plan.get(r.key);
    r.isNew = true; r.grey = false; r.until = plan > mapN ? plan : gate > mapN ? gate : null; });
  const li = r=>{ const rm = isRm(r), why = r.grey ? (r.greyLvl > 0 ? TX('ui.ui28-grey-lvl', {n: r.greyLvl}) : TX('ui.ui28-grey-hidden')) : '';
    return `<li class="ui19-sk${r.grey ? ' is-grey' : r.isNew ? ' is-new' + (rm ? ' is-focus-remove' : '') : r.outside ? ' is-other' : ' is-carried'}${r.isFocus ? ' is-focus' : ''}${r.late ? ' is-late' : ''}" data-ui19-skill="${escapeAttr(r.key)}" ${tipA(r.key, r.p.label, ui19McSkillText(r), TX('ui.ui19-mc-count', {n: r.ids.length, total: uniq.length}) + (rm ? ' - ' + TX('ui.mc3-on', {cards: r.ids.map(id=> defs[id].name).join(', ')}) : '') + (why ? ' - ' + why : ''))}><span class="ui19-sk-ico" aria-hidden="true">${escapeHtml(SKILL_ICON[r.key] || '•')}</span><span class="ui19-sk-main"><b>${escapeHtml(r.p.label)}</b>${r.grey && typeof ui31GreyQHTML === 'function' ? ui31GreyQHTML(r.greyLvl) : ''}${r.lateBaby ? pill('baby', 'ui.ui13-tag-baby', 'ui.ux8-late-baby-tip') : rm ? ` <i class="ui35-pill is-remove" title="${escapeAttr(TX('ui.ux7-focus-remove-tip'))}">${escapeHtml(TX('ui.ux7-focus-remove'))}</i>` : r.isNew ? ` <i class="ui19-new" title="${escapeAttr(TX('ui.ui19-mc-new-tip'))}">${escapeHtml(TX('ui.ui19-mc-new'))}</i>` : ''}${rm && r.until ? `<small class="mc3-until">${escapeHtml(TX('ui.mc3-until', {n: r.until}))}</small>` : ''}</span></li>`; };
  const focusAdd = [...new Set([...focus, ...(typeof mapTableSet === 'function' ? mapTableSet(mapId || top) : [])])].filter(k=> !mainKeys.has(k) && skillDefOf(k));
  const have = new Set(rows.concat(rowsO).map(r=> r.key).concat(focusAdd)), seenRec = new Set();
  let ctr = []; try{ ctr = typeof ui34CounterRows === 'function' ? ui34CounterRows(flaggedMain, defs, have) : []; }catch(e){ ctr = []; }
  const ctrKeys = new Set(ctr.map(r=> r.key));
  const recs = recs0.filter(r=>{ if(have.has(r.key) || ctrKeys.has(r.key) || seenRec.has(r.key)) return false; seenRec.add(r.key); return true; });
  const rli = r=> `<li class="ui19-sk is-rec${sugCls(r.key)}" data-ui24-rec="${escapeAttr(r.key)}" ${tipA(r.key, r.p.label, ui19McSkillText(r), TX('ui.ui24-rec-tip', {card: r.card}) + (r.why ? ' (' + r.why + ')' : ''), r.p.label + ': ' + TX('ui.ui24-rec-for', {card: r.card}))}><span class="ui19-sk-ico" aria-hidden="true">${escapeHtml(SKILL_ICON[r.key] || '•')}</span><span class="ui19-sk-main"><b>${escapeHtml(r.p.label)}</b>${sugPill(TX('ui.ui24-rec-tip', {card: r.card}) + (r.why ? ' (' + r.why + ')' : ''), r.key)}</span></li>`;
  const kwMissing = kw && !have.has(kw) && !ctrKeys.has(kw) && skillDefOf(kw) ? `<li class="ui19-sk is-sugg${sugCls(kw)}" data-ui19-skill="${escapeAttr(kw)}" ${tipA(kw, skillDefOf(kw).label, ui19McSkillText({key: kw, fx: {[kw]: true}}), TX('ui.ui24-intro-missing'))}><span class="ui19-sk-ico" aria-hidden="true">${escapeHtml(SKILL_ICON[kw] || '•')}</span><span class="ui19-sk-main"><b>${escapeHtml(skillDefOf(kw).label)}</b>${sugPill(TX('ui.ui24-intro-missing'), kw)}</span></li>` : '';
  const suggShown = new Set([...have, ...ctrKeys, ...(kwMissing ? [kw] : []), ...recs.map(r=> r.key)]);
  const suggArr = [], suggTiles = typeof ui30SuggTilesHTML === 'function' ? ui30SuggTilesHTML(sugg, suggShown, early, suggArr) : '';
  const suggMissingN = [...sugg.keys()].filter(k=> !suggShown.has(k) && skillDefOf(k)).length, blueRoom = Math.max(0, 15 - recs.length - (kwMissing ? 1 : 0) - suggMissingN);
  let picks = []; try{ picks = typeof ui34ClaudePicks === 'function' && blueRoom ? ui34ClaudePicks(mapId || top, defs, new Set([...suggShown, ...sugg.keys(), ...(kw ? [kw] : [])]), blueRoom) : []; }catch(e){ picks = []; }
  const pickTiles = picks.map(r=> `<li class="ui19-sk is-rec is-claude-pick${sugCls(r.key)}" data-ui34-pick="${escapeAttr(r.key)}" ${tipA(r.key, r.p.label, ui19McSkillText({key: r.key, fx: {[r.key]: true}}), TX('ui.ui34-pick-tip', {card: r.card, theme: r.theme || '-'}), r.p.label + ': ' + TX('ui.ui24-rec-for', {card: r.card}))}><span class="ui19-sk-ico" aria-hidden="true">${escapeHtml(SKILL_ICON[r.key] || '•')}</span><span class="ui19-sk-main"><b>${escapeHtml(r.p.label)}</b>${sugPill(TX('ui.ui34-pick-tip', {card: r.card, theme: r.theme || '-'}), r.key)}</span></li>`);
  const cxShown = new Set([...suggShown, ...sugg.keys(), ...picks.map(r=> r.key)]);
  const cxKeys = cxo ? [...cxo.map.keys()].filter(k=> !cxShown.has(k)) : [], cxTiles = cxKeys.map(k=>{ const p = skillDefOf(k); let text = ''; try{ text = ui19McSkillText({key: k, fx: {[k]: true}}); }catch(e){}
    const ctx = TX('ui.ui35-codex-ctx'); return `<li class="ui19-sk is-rec ui35-codex-tile" data-ui35-codex="${escapeAttr(k)}" data-ui19-skill="${escapeAttr(k)}" ${typeof eng35TileAttrs === 'function' ? eng35TileAttrs(k, p.label, text, ctx) : `title="${escapeAttr(p.label + (text ? ': ' + text : ''))}"`}><span class="ui19-sk-ico" aria-hidden="true">${escapeHtml((typeof SKILL_ICON !== 'undefined' && SKILL_ICON[k]) || '•')}</span><span class="ui19-sk-main"><b>${escapeHtml(p.label)}</b>${cx(k)}</span></li>`; });
  const addTiles = focusAdd.map(k=>{ const p = skillDefOf(k); let text = ''; try{ text = ui19McSkillText({key: k, fx: {[k]: true}}); }catch(e){}
    return `<li class="ui19-sk${focus.has(k) ? ' is-focus' : ''} is-focus-add" data-ux7-focus-add="${escapeAttr(k)}" data-ui19-skill="${escapeAttr(k)}" ${tipA(k, p.label, text, TX('ui.ux7-focus-add-tip'))}><span class="ui19-sk-ico" aria-hidden="true">${escapeHtml(SKILL_ICON[k] || '•')}</span><span class="ui19-sk-main"><b>${escapeHtml(p.label)}</b> <i class="ui35-pill is-focus" title="${escapeAttr(TX('ui.ux7-focus-add-tip'))}">${escapeHtml(TX('ui.ux7-focus-add'))}</i></span></li>`; });
  const sugSet = new Set([...sugg.keys(), ...recs0.map(r=> r.key), ...(kw ? [kw] : [])]);
  const ctrTiles = ctr.map(r=> typeof ui34CounterTileHTML === 'function' ? ui34CounterTileHTML(r, defs, null, tipA, k=> sugSet.has(k) ? sugPill(TX('ui.ui30-sugg-intro-tip'), k) : '') : '')
  const newN = flaggedMain.filter(r=> r.isNew).length;
  ;
  const T = [], put = (cat, key, html, own)=>{ T.push({cat, key, html, own: own || 0}); }, sc = k=> sugNew(k) ? 1 : 6;
  const xp = (cls, label, tip)=> ` <i class="ui35-pill is-${cls}" title="${escapeAttr(tip)}">${escapeHtml(label)}</i>`;
  flaggedMain.forEach(r=> put(r.late ? 5.5 : r.isNew ? (isRm(r) ? 3 : 0) : 5, r.key, li(r), r.ids.length));
  flaggedOther.forEach(r=> put(r.late ? 5.5 : 5, r.key, li(r), r.ids.length));
  focusAdd.forEach((k, i)=> put(2, k, addTiles[i]));
  const sheetOnly = tbl0.size > 0, ideaFrom = T.length;
  ctr.forEach((r, i)=>{ if(ctrTiles[i]) put(sugSet.has(r.key) ? sc(r.key) : 6, r.key, ctrTiles[i]); });
  if(kwMissing) put(sc(kw), kw, kwMissing);
  suggArr.forEach(e=> put(sc(e.key), e.key, e.html));
  recs.forEach(r=> put(sc(r.key), r.key, rli(r)));
  picks.forEach((r, i)=> put(sc(r.key), r.key, pickTiles[i]));
  cxKeys.forEach((k, i)=> put(6, k, cxTiles[i]));
  const hasMs = typeof mapskDecorate === 'function', dec = hasMs ? mapskDecorate : h=> h, sugLord = hasMs ? mapskSuggestLord(mapN) : new Map(), dniOf = k=> hasMs && mapN != null && mapN <= 40 ? MAPSK_DNI[k] || '' : '';
  sugLord.forEach((e, k)=>{ const p = skillDefOf(k) || {label: e.name || k}; if(!T.some(t=> t.key === k)){ let text = ''; try{ text = skillDefOf(k) ? ui19McSkillText({key: k, fx: {[k]: true}}) : ''; }catch(x){}
    put(1, k, `<li class="ui19-sk is-rec" data-ui19-skill="${escapeAttr(k)}" ${tipA(k, p.label, text || e.why || '', e.why && text ? e.why : '')}><span class="ui19-sk-ico" aria-hidden="true">${escapeHtml(SKILL_ICON[k] || e.mark || '•')}</span><span class="ui19-sk-main"><b>${escapeHtml(p.label)}</b></span></li>`); } });
  if(sheetOnly) T.slice(ideaFrom).forEach(t=> { t.idea = true; });
  T.forEach(t=>{ const dni = dniOf(t.key), u = hasMs ? mapskUnique(t.key) : '', sl = sugLord.has(t.key) ? xp('sug-lord', TX('ui.mapsk-sug-lord'), TX('ui.mapsk-sug-lord')) : '';
    if(dni){ t.cat = 4; t.html = dec(t.html, 'is-dni', xp('dni', TX('ui.mapsk-dni'), TX(dni))); return; }
    if(t.cat === 1 && !/^<li class="[^"]*is-sug-new/.test(t.html)) t.html = dec(t.html, 'is-sug-new', '');
    if(u || sl){ t.cat = 7; t.html = dec(t.html, 'is-' + (u || 'lord'), sl); } });
  const aff = hasMs ? mapskAff(top) : new Map(), lab = k=>{ try{ return String(skillDefOf(k).label); }catch(e){ return k; } };
  const lr = k=> hasMs ? mapskLordRank(k) : 0;
  T.sort((a, b)=> (a.cat - b.cat) || (a.cat === 7 ? lr(a.key) - lr(b.key) : 0) || ((aff.get(b.key) || 0) - (aff.get(a.key) || 0)) || (b.own - a.own) || lab(a.key).localeCompare(lab(b.key)));
  const legend = [['new', TX('ui.uiq2-leg-new')], ['sugnew', TX('ui.fp1-leg-sug-new')], ['add', TX('ui.mapui2-leg-add')], ['rem', TX('ui.mapui2-leg-rem')], ['sugg', TX('ui.uiq2-leg-sugg')], ['carried', TX('ui.uiq2-leg-carried')]].filter(([k])=> !sheetOnly || (k !== 'sugnew' && k !== 'sugg'));
  const mainT = T.filter(t=> !t.idea), ideaT = T.filter(t=> t.idea), tileN = mainT.length;
  return `<section class="pk1-mc-sec ui19-mc-skills" id="ui19McSkills"><h3>${escapeHtml(TX('ui.ui19-mc-skills'))} <small>${flagged.length}</small> <small class="ui35-newn${newN ? ' has-new' : ''}" data-ui35-new="${newN}" title="${escapeAttr(TX('ui.ui35-new-count-tip'))}">${escapeHtml(TX('ui.ui35-new-count', {n: newN}))}</small></h3>${tileN ? `<p class="uiq2-legend">${legend.map(([k, t])=> `<span class="is-${k}">${escapeHtml(t)}</span>`).join('')}</p><ul class="ui19-sk-list">${mainT.map(t=> t.html).join('')}</ul>` : `<p class="panel-sub">${escapeHtml(TX('ui.ui19-mc-none'))}</p>`}${ideaT.length ? `<details class="ui19-ideas" id="ui19McIdeas"><summary>${escapeHtml(TX('ui.skalign1-ideas', {n: ideaT.length}))}</summary><ul class="ui19-sk-list">${ideaT.map(t=> t.html).join('')}</ul></details>` : ''}${typeof mapui2BarHTML === 'function' ? mapui2BarHTML(mapId || top) : ''}${typeof ms1SwapsHTML === 'function' ? ms1SwapsHTML(mapId || top, defs) : ''}</section>`;
}
function rw3Publish(){
  clearTimeout(rw3Timer);
  rw3Timer = setTimeout(async ()=>{ let ok = false; try{ ok = (typeof cloudCardAdmin !== 'undefined' && cloudCardAdmin) ? await cloudWriteCardOverride('__cfg:reward3', {data: rw3Row(), deleted: false, deleted_snapshot: null}) : false; }catch(x){ ok = false; }
    ui37Status = {ok, at: Date.now()}; const s = document.getElementById('ui37Status'); if(s) s.textContent = ui37StatusText(); }, 700);
}
function rw3Commit(){ rw3State.localAt = Date.now(); try{ localStorage.setItem(RW3_KEY, JSON.stringify(rw3State)); }catch(e){} rw3Publish(); rw3Refresh(); }
function ui29Load(k){ try{ const o = JSON.parse(localStorage.getItem(k) || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; }catch(e){ return {}; } }
function ui29Sort(ids, defs){ return ids.slice().sort((a, b)=> roadRarityStep(defs[a].rarity) - roadRarityStep(defs[b].rarity) || String(defs[a].name).localeCompare(String(defs[b].name))); }
function ui29ShopBarHTML(){ return adminModeEnabled ? `<div class="ui29-shop-bar"><button type="button" class="btn small" data-ui29-open="starter" title="${escapeAttr(TX('ui.ui29-btn-tip'))}">${escapeHtml(TX('ui.ui29-shop-btn'))}</button></div>` : ''; }
function flairLairBannerHTML(){ return `<div class="fl1-banner" aria-hidden="true"><span class="fl1-kicker">${escapeHtml(TX('ui.fl1-kicker'))}</span><b class="fl1-title">${escapeHtml(TX('ui.fl1-title'))}</b><span class="fl1-sub">${escapeHtml(TX('ui.fl1-sub'))}</span></div>`; }
function vis3NodeFrameHTML(node){
  const b = baseKind(node && node.kind || '');
  if(b === 'boss') return '<span class="vis3-skull-frame" aria-hidden="true"></span>';
  if(b === 'elite' && node.kind !== 'dungeon') return '<span class="vis3-elite-frame" aria-hidden="true"></span>';
  return '';
}
function ccLevel1(d){ if(cardBaseLevel(d) >= 1) return d; const s = statsAtLevel(d, 1); return Object.assign({}, d, {attack: s.attack, health: s.health}); }
function sbMissMult(d, cfg){ const e = (d && d.effects) || {}, m = cfg.missMult == null ? 1.5 : cfg.missMult; const by = (typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget.MISS_MULT_BY) || {}; let x = 1; (cfg.halfMiss || SB_HALF_MISS).forEach(k=>{ if(e[k]) x *= (by[k] != null ? by[k] : m); }); return x; }
function packsetSetMap(id, mapId){ const st = packsetState; st.map = Object.assign({}, st.map); if(mapId) st.map[id] = mapId; else delete st.map[id]; packsetCommit(); }
function ui17OverviewSince(now){
  const d = new Date(now); d.setHours(0, 0, 0, 0);
  return {online: new Date(now - UI17_ONLINE_MIN * 60000).toISOString(), hour: new Date(now - 3600e3).toISOString(),
    day: new Date(now - 86400e3).toISOString(), week: new Date(now - 7 * 86400e3).toISOString(), today: d.toISOString()};
}
function renderOnlineRaidFeed(){
  const el = document.getElementById('onlineRaidFeed');
  if(!el) return;
  const rows = cloudRecentRaidAttempts;
  el.innerHTML = (rows===null) ? `<div class="empty-hint">Loading recent attempts…</div>`
    : (rows.length ? rows.map(raidAttemptRowHTML).join('') : `<div class="empty-hint">No attempts logged yet — be the first!</div>`);
  if(rows && rows.length) try{ fxHook('raidFeed', el); }catch(e){}
}
function ownedCopiesOf(id){
  const d = getCardDefs()[id]; if(!d) return 0; if(id === HERO_ID) return 1;
  const n = (myCardCopies[id]||[]).length; return Math.max(n, ((myUnlockedCardIds && myUnlockedCardIds.has(id)) || id === 'wandering-traveller') ? 1 : 0);
}
function fieldEffectById(id){
  const m = /^ground-(\w+)-(\d)$/.exec(id || ''); if(m) return groundEffect(m[1], +m[2]);
  return FIELD_EFFECTS.find(f=> f.id === id) || null;
}
function arenaAllRows(rs){
  const r = (rs && rs.rules) || {}, rows = [];
  if(r.field && r.field !== 'none'){ const f = FIELD_EFFECTS.find(x=> x.group === 'field' && x.rules.field === r.field) || {}; const ft = (typeof FIELD_TEXT !== 'undefined' && FIELD_TEXT[r.field]) || {};
    rows.push({key:'field:' + r.field, icon: f.icon || ft.icon || '🌦️', name: fieldGradeName(ft.name || f.name || r.field, weatherGradeOf(r.field, r))  , text: ft.text || f.text || '', short: ({frozen:'A card a side gets +1 Wait', fog:'Attacks miss 1 in 3', rain:'Units heal 2 a round', heatwave:'Units take 1 a round', moon:'Full Moon all fight'})[r.field] || '', art: FIELD_EFFECT_ART_KEY[r.field]}); }
  const named = rs && rs.portent ? rs.portent.effects.some(f=> f.id === 'daynight') : rs && rs.id === 'standard';
  if(named && r.phase === 'cycle' && !(Number(r.phaseLen) === 1)) rows.push({key:'daynight', icon:'🌗', name:'Day and Night', text:`Day and night trade places every ${Number(r.phaseLen) || 3} rounds. Draw +1 on each new Day.`, short:'They trade every 3 rounds', art:'twilight'});
  return rows.concat(fieldConditionRows(r), arenaExtraRows(rs));
}
async function waitForMatchFx(m, cap){
  const t0 = performance.now(); cap = cap || 3200;
  while(m && matchState === m && m._fxBusyUntil && performance.now() < m._fxBusyUntil && performance.now() - t0 < cap)
    await sleep(Math.max(16, Math.min(80, m._fxBusyUntil - performance.now())));
}
async function afterPlayerAction(actingPid, opts){
  const m = matchState; if(!m) return;
  if(m._alliesOpening) try{ raidAlliesTurn(m, null, true); }catch(e){}
  if(m._committing && performance.now() - (m._committingAt||0) < 20000) return;
  const tok = {}; m._committing = tok; m._committingAt = performance.now();
  try{ await afterPlayerActionCore(m, actingPid, opts); }
  catch(e){ try{ console.error('[fight] afterPlayerAction failed', e); }catch(_){} }
  finally{ if(m._committing === tok) m._committing = null; }
}
function showFacing(uid, opts){
  const keep = !!(opts && opts.keep);
  const m = matchState; if(!keep) clearFacing(); if(!m || m.resolving) return;
  if(m.selectedUid != null || placementPreview || document.querySelector('#handStrip .card-tile.dragging, #leaderWidget.dragging')) return;
  const f = facingOf(m, uid); if(!f) return;
  const src = boardCardEl(uid), bf = document.getElementById('battlefieldEl'), svg = document.getElementById('facingSvg');
  if(!src || !bf || !svg) return;
  src.classList.add('is-facing-src');
  const br = bf.getBoundingClientRect(), sr = src.getBoundingClientRect();
  svg.setAttribute('viewBox', `0 0 ${br.width} ${br.height}`);
  const cx = r=> r.left + r.width/2 - br.left, cy = r=> r.top + r.height/2 - br.top;
  const line = (x2, y2)=> `<line x1="${cx(sr).toFixed(1)}" y1="${cy(sr).toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
  let html = '';
  if(f.foes.length){
    const wavy = (x2, y2)=>{ const x1 = cx(sr), y1 = cy(sr), dx = x2-x1, dy = y2-y1, len = Math.hypot(dx, dy) || 1, nx = -dy/len, ny = dx/len, n = Math.max(6, Math.round(len/14));
      let d = `M${x1.toFixed(1)} ${y1.toFixed(1)}`; for(let k=1;k<=n;k++){ const t = k/n, a = (k===n ? 0 : (k%2 ? 5 : -5)); d += ` L${(x1+dx*t+nx*a).toFixed(1)} ${(y1+dy*t+ny*a).toFixed(1)}`; }
      return `<path class="facing-scared" d="${d}"/>`; };
    const defsNow = getCardDefs();
    f.foes.forEach(u=>{ const t = boardCardEl(u); if(!t) return; t.classList.add('is-faced'); const tr = t.getBoundingClientRect();
      const fc = [1,2].map(p=> allCardsOnBoard(m.players[p]).find(c=> String(c.uid)===String(u))).find(Boolean);
      const fe = fc && defsNow[fc.defId] && defsNow[fc.defId].effects, sc = fe && (fe.scare || fe.intimidate);
      html += sc ? wavy(cx(tr), cy(tr)) : line(cx(tr), cy(tr)); });
    { const srcCard = [1,2].map(p=> allCardsOnBoard(m.players[p]).find(c=> String(c.uid)===String(uid))).find(Boolean);
      const se = srcCard && defsNow[srcCard.defId] && defsNow[srcCard.defId].effects || {};
      const prong = se.pitchfork ? 2 : (se.trident || se.fork || se.swipe === true) ? 1 : 0;
      if(prong && f.foes.length===1){ const foePid = f.pid===1 ? 2 : 1, order = boardOrderOf(m, foePid), me0 = order.find(x=> String(x.uid)===String(f.foes[0]));
        if(me0) order.filter(x=> x !== me0 && Math.abs(x.p - me0.p) <= prong + 0.25).forEach(x=>{ const nbEl = boardCardEl(x.uid); if(!nbEl) return; const nr = nbEl.getBoundingClientRect(); nbEl.classList.add('is-faced');
          html += `<line class="facing-fork" x1="${cx(sr).toFixed(1)}" y1="${cy(sr).toFixed(1)}" x2="${cx(nr).toFixed(1)}" y2="${cy(nr).toFixed(1)}"/>`; }); }
      const forkOnly = false;
      if(f.foes.length===1 && Number(se.sweep) > 0){
        const t = boardCardEl(f.foes[0]);
        if(t){ const tr = t.getBoundingClientRect(), gap = Math.max(8, tr.width*0.12), foePid = f.pid===1 ? 2 : 1;
          const order = boardOrderOf(m, foePid), me0 = order.find(x=> String(x.uid)===String(f.foes[0]));
          [-1, 1].forEach(dir=>{
            const nb = me0 && order.find(x=> Math.abs(x.p - (me0.p + dir)) < 0.25), nbEl = nb && boardCardEl(nb.uid);
            let x2, y2; if(nbEl){ const nr = nbEl.getBoundingClientRect(); x2 = cx(nr); y2 = cy(nr); nbEl.classList.add('is-faced'); }
            else { x2 = cx(tr) + dir*(tr.width + gap); y2 = cy(tr); }
            html += `<line class="${forkOnly ? 'facing-fork' : 'facing-sub'}${nbEl ? '' : ' is-empty'}" x1="${cx(sr).toFixed(1)}" y1="${cy(sr).toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
            if(!nbEl) html += `<circle class="facing-sub-dot" cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="5"/>`;
          });
        }
      } }
    html += stampedeFacingHTML(m, uid, f, src, sr, cx, cy);
  } else {
    const castleSide = f.pid===1 ? 'B' : 'A';
    const rib = document.querySelector(`[data-hpribbon="${castleSide}"]`);
    if(rib){ rib.classList.add('is-faced'); const rr = rib.getBoundingClientRect(); html += line(cx(sr), cy(rr)); }
  }
  if(f.foes.length===2) html += `<text x="${cx(sr).toFixed(1)}" y="${(cy(sr) + (f.pid===1?-sr.height*0.62:sr.height*0.7)).toFixed(1)}" text-anchor="middle">½ · ½</text>`;
  svg.innerHTML = (keep ? svg.innerHTML : '') + html;
}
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
function speedFallback(keep, steps){ return steps.includes(keep) ? keep : Math.max(1, ...steps.filter(x=> x <= keep)); }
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
function rzBackRow(m){ const rs = m && m.coop && m.players && m.players[2].reserve; if(!rs || !rs.length) return 0; const rw = rs[rs.length - 1]; return Object.keys(rw).some(k=> rw[k] && rw[k].hp > 0) ? rs.length : 0; }
function waitBadgeHTML(waitRemaining, waitTotal, frost){
  const total = Math.max(1, waitTotal||waitRemaining||1);
  const frac = Math.max(0, Math.min(1, waitRemaining/total));
  const r = 8, circumference = 2*Math.PI*r;
  const offset = (circumference * (1-frac)).toFixed(2);
  if(frost > 0) return `<div class="waitbadge is-icy" data-wait-total="${Math.max(total, waitRemaining)}" title="Frozen: ${frost} freeze counter${frost===1?'':'s'} on the clock (${waitRemaining} in all). Each upkeep melts one instead of the Wait ticking.">
      <svg class="wait-ring" viewBox="0 0 20 20" aria-hidden="true"><circle class="wait-ring-bg" cx="10" cy="10" r="${r}"></circle><circle class="wait-ring-fg" cx="10" cy="10" r="${r}" style="stroke-dasharray:${circumference.toFixed(2)}; stroke-dashoffset:0"></circle></svg>
      <span class="wait-num">${waitRemaining}</span><span class="frost-mark" aria-hidden="true">❄</span>
    </div>`;
  return `<div class="waitbadge" data-wait-total="${total}" title="Wait — ${waitRemaining} more turn${waitRemaining===1?'':'s'} until it can act">
      <svg class="wait-ring" viewBox="0 0 20 20" aria-hidden="true">
        <circle class="wait-ring-bg" cx="10" cy="10" r="${r}"></circle>
        <circle class="wait-ring-fg" cx="10" cy="10" r="${r}" style="stroke-dasharray:${circumference.toFixed(2)}; stroke-dashoffset:${offset}"></circle>
      </svg>
      <span class="wait-num">${waitRemaining}</span>
    </div>`;
}
function syncFrostDisplay(tile, c){
  const n = c.frozen|0; const fl = tile.querySelector('.frost-flakes');
  if(n > 0){ if(!fl) tile.insertAdjacentHTML('afterbegin', FROST_FLAKES_HTML); else fl.classList.remove('is-thawing'); }
  else if(fl && !fl.classList.contains('is-thawing')){ fl.classList.add('is-thawing'); setTimeout(()=>{ if(fl.classList.contains('is-thawing')) fl.remove(); }, 900); }
  const wb = tile.querySelector('.waitbadge'), total = (c.wait|0) + n;
  if(n > 0){
    if(!wb) tile.insertAdjacentHTML('afterbegin', waitBadgeHTML(total, total, n));
    else { wb.classList.add('is-icy'); const num = wb.querySelector('.wait-num'); if(num) num.textContent = total; if(!wb.querySelector('.frost-mark')) wb.insertAdjacentHTML('beforeend', '<span class="frost-mark" aria-hidden="true">❄</span>'); }
  } else if(wb && wb.classList.contains('is-icy')){
    wb.classList.remove('is-icy'); const fm = wb.querySelector('.frost-mark'); if(fm) fm.remove();
    if(!(c.wait > 0)) wb.remove(); else { const num = wb.querySelector('.wait-num'); if(num) num.textContent = c.wait; }
  }
}
function isShinyUnit(m, c, pid){
  if(!m || !c) return false;
  if(m.shinyUids && m.shinyUids.has(c.uid)) return true;
  if(pid == null || pid !== localPid(m)) return false;
  const d = getCardDefs()[c.defId];
  return !!(d && !d.token && cardLookOf(m, c.uid, c.defId) === 'shiny');
}
function vis3ShieldRefresh(el, c){
  try{ const tile = el && el.querySelector('.card-tile'); if(!tile) return; const old = ui11ShieldChip(tile), to = vis3ShieldAmount(c);
    if(!(to > 0)){ if(old) vis4ShieldCount(old, Number(old.dataset.shield) || 0, 0, true); return; }
    if(old){ const from = Number(old.dataset.shield) || 0; if(from !== to){ if(to < from && !reducedMotion()) vis4ShieldCount(old, from, to, false); else { ui11ShieldSet(old, to); old.classList.remove('vis3-shield-pop'); void old.offsetWidth; old.classList.add('vis3-shield-pop'); } } return; }
    tile.querySelectorAll('.badges .ab-unit-shield.vis4-shield-out').forEach(ui11ShieldChipGone);
    let strip = tile.querySelector('.badges'); if(!strip){ strip = document.createElement('div'); strip.className = 'badges badge-slots'; const nm = tile.querySelector('.stats'); if(nm && nm.nextSibling) tile.insertBefore(strip, nm.nextSibling); else tile.appendChild(strip); }
    const slot = document.createElement('span'); slot.className = 'abadge'; slot.innerHTML = vis3ShieldHTML(c, to); strip.insertBefore(slot, strip.firstChild); slot.firstElementChild.classList.add('vis3-shield-pop'); }catch(e){}
}
function ui4PatchCastleShieldFx(){ try{ if(!(window.FX && FX.C) || FX.C.__ui4Shield) return; FX.C.__ui4Shield = true;
  FX.C.castleShield = function(el, opts){ return ui4CastleShieldHit(el, opts); };
  FX.C.castleShield_B = function(el, opts){ return ui4CastleShieldHit(el, Object.assign({}, opts, {broken:true})); }; }catch(e){} }
function en20StatusBadges(c, badges){ if(!c || !badges) return;
  if(c.water > 0){ const t = escapeAttr(TX('ui.eng20-water-tip')); badges.push(`<span class="abadge en20-water" title="${t}" aria-label="${t}">💧</span>`); }
  if(c.burn > 0){ const t = escapeAttr(TX('ui.eng20-burn-tip', {n: c.burn})); badges.push(`<span class="abadge en20-burn" title="${t}" aria-label="${t}">🔥${c.burn}</span>`); } }
function evoLegalBaseUids(m, defId){ try{ const pl = m.players[viewerHandPid(m)]; return (m.engine.evoBasesFor ? m.engine.evoBasesFor(pl, defId) : []).map(c=> c.uid); }catch(e){ return []; } }
function evolvePlayOnto(handUid, targetUid, dropPoint){
  const m = matchState; if(!m || m.over || m.resolving) return false;
  const h = evoHandCard(m, handUid), d = h && getCardDefs()[h.defId]; if(!d || !isEvoluteCardApp(d)) return false;
  if(targetUid == null || !evoLegalBaseUids(m, h.defId).includes(targetUid)){
    denyShake(document.querySelector(`.card-tile[data-handuid="${handUid}"]`));
    if(Date.now() - (m._evoHintAt||0) > 1500){ m._evoHintAt = Date.now(); battleToast(TX('ui.evo-pick-base', {name: d.name}), 'warn'); }
    return true; }
  const tgt = allCardsOnBoard(m.players[viewerHandPid(m)]).find(c=> c.uid === targetUid);
  playCardByUid(handUid, tgt && Number.isInteger(tgt.slot) ? tgt.slot : 'center', dropPoint, {onto: targetUid});
  return true;
}
function trCrownVfx(ev){
  const calm = reducedMotion() || !fxAtLeast('low'), fromEl = ev.fromUid != null ? boardCardEl(ev.fromUid) : null, toEl = ev.uid != null ? boardCardEl(ev.uid) : null;
  if(ev.kind === 'drop'){
    const src = toEl || fromEl; if(src) trSetCrown(Number(src.getAttribute('data-uid')), false);
    try{ SoundKit.itemDrop(); }catch(e){}
    if(!src || calm) return; const r = src.getBoundingClientRect(), sp = trCrownSprite(r); sp.classList.add('is-dropping');
    if(hasGsap()) gsap.timeline({onComplete:()=> sp.remove()}).to(sp, {y: r.height * 0.55, rotation: 70, duration: .38, ease: 'power2.in'}).to(sp, {y: r.height * 0.42, rotation: 95, duration: .14, ease: 'power1.out'})
      .to(sp, {y: r.height * 0.55, rotation: 100, duration: .16, ease: 'bounce.out'}).to(sp, {opacity: 0, duration: .45, delay: .5});
    else setTimeout(()=> sp.remove(), 1400);
    return; }
  if(ev.kind === 'fade'){ if(fromEl) trSetCrown(ev.fromUid, false);
    const pill = document.getElementById(trGoldPillId(ev.side)), at = fromEl || pill;
    if(at && !calm){ const r = at.getBoundingClientRect(), sp = trCrownSprite(r); sp.classList.add('is-fading');
      if(hasGsap()) gsap.to(sp, {y: -24, scale: 1.4, opacity: 0, filter: 'blur(3px)', duration: .9, ease: 'power1.out', onComplete:()=> sp.remove()}); else setTimeout(()=> sp.remove(), 900); }
    if(ev.gold > 0) setTimeout(()=>{ const p = document.getElementById(trGoldPillId(ev.side)); if(p){ p.classList.remove('bing'); void p.offsetWidth; p.classList.add('bing'); setTimeout(()=> p.classList.remove('bing'), 400); floatText(p, `+${ev.gold}`, 'gold'); } else if(at) floatText(at, `+${ev.gold} 🪙`, 'gold'); }, 420);
    try{ SoundKit.gold(); }catch(e){}
    return; }
  if(fromEl && fromEl !== toEl) trSetCrown(ev.fromUid, false);
  const land = ()=>{ const el = trSetCrown(ev.uid, true); if(!el) return; const b = el.querySelector(':scope > .crown-badge');
    if(b && !calm && hasGsap()) gsap.fromTo(b, {scale: 2.2, y: -18, opacity: 0}, {scale: 1, y: 0, opacity: 1, duration: .5, ease: 'back.out(2.4)'});
    if(b){ b.classList.remove('crown-shine'); void b.offsetWidth; b.classList.add('crown-shine'); }
    try{ floatText(el, ev.kind === 'steal' ? TX('ui.crown-stolen') : TX('ui.crown-crowned'), 'gold'); }catch(e){} };
  try{ SoundKit.unlockChime(); }catch(e){}
  if(fromEl && toEl && fromEl !== toEl && !calm && hasGsap()){ const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect(), sp = trCrownSprite(a);
    gsap.timeline({onComplete:()=>{ sp.remove(); land(); }}).to(sp, {y: -30, scale: 1.3, duration: .22, ease: 'power2.out'})
      .to(sp, {x: (b.left + b.width / 2) - (a.left + a.width / 2), y: b.top - a.top - 6, scale: 1, duration: .55, ease: 'power2.inOut'}); }
  else land();
}
function dangerQuota(step){ return step + 2; }
function moonHowlVfx(){
  if(!hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
  const card = document.getElementById('fieldCondCard'), bf = document.getElementById('battlefieldEl');
  if(card){ gsap.fromTo(card, {filter:'drop-shadow(0 0 0 rgba(220,232,255,0)) brightness(1)'}, {filter:'drop-shadow(0 0 14px rgba(220,232,255,.95)) brightness(1.25)', duration:.5, yoyo:true, repeat:3, ease:'sine.inOut', clearProps:'filter'}); }
  if(!bf) return; const b = bf.getBoundingClientRect(), src = card ? card.getBoundingClientRect() : {left:b.left + b.width*0.5, top:b.top, width:0, height:0};
  for(let i = 0; i < 2; i++){ const r = document.createElement('div'); r.setAttribute('aria-hidden', 'true');
    r.style.cssText = 'position:fixed; left:0; top:0; width:40px; height:40px; border-radius:50%; pointer-events:none; z-index:55; border:2px solid rgba(225,235,255,.7); box-shadow:0 0 18px rgba(200,220,255,.6), inset 0 0 12px rgba(200,220,255,.35);';
    document.body.appendChild(r); gsap.set(r, {x:src.left + src.width/2 - 20, y:src.top + src.height/2 - 20, scale:.3, opacity:0});
    gsap.timeline({delay:.15 + i*.45, onComplete:()=> r.remove()}).to(r, {opacity:.85, duration:.15}).to(r, {scale:Math.max(4, b.width/60), opacity:0, duration:1.6, ease:'power2.out'}, '<'); }
}
function clearArrivalHold(m){ if(m){ m._arrivalHold = null; m._arrivalCollapse = null; m._arrivalShown = null  ; } }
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
function runSweep(mapId, nodeKey, count){
  const f = findConquestNode(mapId, nodeKey); if(!f) return null; const node = f.node, map = f.map || CONQUEST_MAPS.find(x=> x.id === mapId);
  const cost = nodeEnergyCost(map, node) || 1; let wins = 0, played = 0, gold = 0, dust = 0, blossoms = 0, keys = 0;
  const tier = nodeRewardTier(node, map), dg = isDailyDungeonMap(map);
  for(let i = 0; i < count; i++){ if(dg && dungeonTicketsLeft() <= 0) break; if(!spendEnergy(cost)) break; if(dg){ dungeonStakeKey(mapId); keys++; } played++;
    const r = simulateSkirmishVsDeckSeeded(node, myDeckCounts, myCastleDef(), Math.floor(Math.random()*1e9));
    if(r.win){ wins++; const rank = r.castleLeft >= 0.9 ? 'S' : r.castleLeft >= 0.7 ? 'A' : r.castleLeft >= 0.5 ? 'B' : 'C'; const bm = tier && tier.dungeonPay ? 1 : (RANK_MULT[rank] || 1);
      if(tier){ gold += Math.round((tier.repeat.gold||0) * bm); dust += Math.round((tier.repeat.dust||0) * bm); blossoms += tier.repeat.blossoms || 0; }
      if(!dg) try{ blossoms += blossomsOpen() ? blossomWinPay(mapId, node) : 0; }catch(e){}
      try{ bumpQuestCounter('conquestWins', 1); bumpQuestCounter('wins', 1); bumpQuestCounter('energyConquest', cost); }catch(e){} } }
  if(gold > 0) grantCurrency('gold', gold); if(dust > 0) grantCurrency('dust', dust); if(blossoms > 0) grantCurrency('blossoms', blossoms);
  if(keys){ try{ refreshTopbarDungeonKey(currentTab); }catch(e){} }
  return {played, wins, gold, dust, blossoms, keys};
}
function dbgSideCards(p){ if(p && p.deckCounts) return Object.assign({}, p.deckCounts); const out = {}, seen = new Set(); try{ JSON.stringify(p, (k, v)=>{ if(v && typeof v === 'object' && v.defId && v.uid != null && !seen.has(v.uid)){ seen.add(v.uid); out[v.defId] = (out[v.defId] || 0) + 1; } return v; }); }catch(e){} return out; }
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
function zonePeekMiniHTML(defId, n){
  const d = getCardDefs()[defId] || {id: defId, name: defId, icon:'🃏'};
  return cardChipHTML(Object.assign({}, d, {id: defId}), {n, extraClass:'gpk-mini'});
}
function pfxCastleCracks(tile, hp, maxHp, grow){
  try{ const F = window.ProcFX; if(!F || !tile || !(maxHp > 0)) return false;
    const m = matchState, side = tile.closest('[data-hq]') ? tile.closest('[data-hq]').dataset.hq : (tile.closest('#hqA, .hq-a') ? 'A' : 'B');
    if(!tile.dataset.pfxSeed) tile.dataset.pfxSeed = 'castle:' + side + ':' + ((m && m.startedAt) || 0);
    F.castleDamage(tile, Math.max(0, hp)/maxHp, {grow: !!grow && !reducedMotion()}); tile.classList.add('has-pfx-cracks'); return true;
  }catch(e){ return false; }
}
function playReadyFlourish(uid){
  const el = boardCardEl(uid); if(!el) return;
  const badge = el.querySelector('.waitbadge'); if(!badge) return;
  const numEl = badge.querySelector('.wait-num');
  if(numEl) numEl.textContent = '0';
  badge.classList.add('ready-flourish');
  setTimeout(()=> badge.remove(), 660);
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
function coachBoardEl(pred, pid){
  const m = matchState; if(!m) return null; const defs = getCardDefs();
  for(const p of (pid ? [pid] : [1,2])){ const r = m.players[p].row; const c = [...r.left, ...r.center, ...r.right].find(c=> c.hp>0 && defs[c.defId] && pred(defs[c.defId], c)); if(c) return boardCardEl(c.uid); }
  return null;
}
function matchNumberOf(m){
  if(m._matchNo) return m._matchNo;
  let n = 0; try{ n = +localStorage.getItem(MATCH_NO_KEY) || 0; }catch(e){}
  n++; try{ localStorage.setItem(MATCH_NO_KEY, String(n)); }catch(e){}
  return (m._matchNo = n);
}
function toughestEnemyCard(m){
  const r = m.players[2].row, defs = getCardDefs();
  const all = [...r.left, ...r.center, ...r.right].filter(c=> c.hp > 0 && !((defs[c.defId]||{}).archetypes||[]).includes('Structure'));
  const val = c=>{ const d = defs[c.defId] || {}; return (c.atk||0)*1.5 + (c.hp||0) + Object.keys(d.effects||{}).length*2 + (d.cost||0); };
  return all.sort((a, b)=> val(b) - val(a))[0] || null;
}
function skipTriggerLesson(){ TRIGGER_LESSON.forEach(t=> markCoachSeen(t.id)); markCoachSeen('tl-when'); markCoachSeen('trig-off'); markCoachSeen('trig-on'); }
function peekGateTip(m){
  if(coachSeen.has(PEEK_GATE.id) || m.mode==='tutorial' || m.adminTest) return null;
  return firstUncommonEnemy(m) ? PEEK_GATE : null;
}
function ui16NameHTML(av, name){
  av = av || {}; const p = ui16LookOf('prefix', av.prefix), s = ui16LookOf('suffix', av.suffix);
  return `${p.id !== 'none' ? `<span class="ui16-pre">${escapeHtml(TX('ui.ui16-prefix-' + p.id))}</span> ` : ''}<span class="ui16-nm">${cos2NameFxHTML(av, name || '')  }</span>${s.id !== 'none' ? ` <span class="ui16-suf">${escapeHtml(TX('ui.ui16-suffix-' + s.id))}</span>` : ''}`;
}
function cos2WardrobeClick(e){
  const ov = cos2Host(); if(ov && ov.id === 'cos2Overlay' && e.target === ov){ cos2CloseWardrobe(); return; }
  const b = e.target.closest('button'); if(!b || b.disabled) return;
  if(b.hasAttribute('data-cos2-close')){ cos2CloseWardrobe(); return; }
  if(b.hasAttribute('data-cos2-editor')){ cos2CloseWardrobe(); openCharacterEditor(); return; }
  if(b.dataset.cos2Tab){ cos2Tab = b.dataset.cos2Tab; cos2Sel = null; cos2RenderWardrobe(); const t = ov.querySelector('.cos2-tab.is-on'); if(t){ try{ t.scrollIntoView({block: 'nearest', inline: 'nearest'}); }catch(e){} t.focus({preventScroll: true}); } return; }
  if(b.dataset.cos2Gpre){ cos2SetGrad(COS2_GRAD_PRESETS[+b.dataset.cos2Gpre].slice()); cos2RenderWardrobe(); return; }
  if(b.hasAttribute('data-cos2-greset')){ cos2SetGrad(null); cos2RenderWardrobe(); return; }
  if(b.dataset.cos2Slot){ cos2DecorSlot = b.dataset.cos2Slot; cos2RenderWardrobe(); return; }
  if(b.dataset.cos2Badge || b.dataset.cos2Stat){ const prof = COS.profile(), k = b.dataset.cos2Badge ? 'badges' : 'statLines', id = b.dataset.cos2Badge || b.dataset.cos2Stat;
    COS.setProfile({[k]: prof[k].includes(id) ? prof[k].filter(x=> x !== id) : prof[k].concat(id)}); try{ livePushProgress(false); }catch(e){} cos2RenderWardrobe(); return; }
  const id = b.dataset.cosId; if(!id) return;
  const it = COS.item(id); cos2Sel = id;
  if(it && COS.isOwned(id)){ const slot = it.category === 'decor' ? cos2DecorSlot : it.category === 'card-skin' ? COS.skinSlot(it.card) : (COS2_SLOT_OF[it.category] || it.category), canOff = ['decor', 'pet', 'card-skin', 'foil'].includes(it.category);
    if(canOff && (it.category === 'foil' ? COS.load().worn.foil : COS.worn(slot)) === id) COS.wear(slot, null); else COS.wear(slot, id);
    cos2SyncAvatar(); try{ livePushProgress(false); }catch(e){} }
  cos2RenderWardrobe();
  const t = ov.querySelector(`.cos2-tile[data-cos-id="${CSS.escape(id)}"]`); if(t) t.focus({preventScroll: true});
  if(t && it && COS.isOwned(id)) p3Preview(t, it);
}
function computeMatchStats(m){
  if(m && m.statTally) return JSON.parse(JSON.stringify(m.statTally.totals));
  return computeMatchStatsFromLog(m && m.log).totals;
}
function lossTipHTML(m){
  const enemy = m.players[2].hq, mine = m.players[1].hq;
  const enemyLeft = enemy.maxHp ? enemy.hp / enemy.maxHp : 1;
  let tip; const canDeck = eng24DefeatAdviceOk();
  if(!canDeck) tip = TX((m.round||0) <= 6 ? 'results.fh1-early' : enemyLeft < 0.25 ? 'results.fh1-close' : 'results.fh1-far');
  else if(enemyLeft > 0.7) tip = TX('results.your-cards-barely-reached-their-castle');
  else if((m.round||0) <= 6) tip = TX('results.you-were-overrun-early-cheaper-cards');
  else if(enemyLeft < 0.25) tip = TX('results.so-close-swap-your-two-or');
  else tip = TX('results.try-building-a-new-deck-around');
  return `<div class="loss-tip"><span class="loss-tip-ico" aria-hidden="true">💡</span><div class="loss-tip-body"><div>${tip}</div>${canDeck ? ('<button type="button" class="btn small" id="wlReworkDeckBtn">' + TX('results.rework-my-deck') + '</button>') : ''}</div></div>`;
}
function chest1Item(html, rarity, n, label, card){ return {card: card || '', isNew: !!card && (myCardCopies[card] || []).length <= 1 && !myCardDupsLifetime[card], html, n: n || 0, color: rarityStops(rarity || 'common')[0], tier: chest1Tier(rarity), rank: roadRarityStep(rarity), label: label || ''}; }
function sk3StatusBadges(c, badges){
  if(c.silenced > 0) badges.push(`<span class="abadge sk3-silenced" title="${escapeAttr(TX('ui.sk3-tip-silenced', {n: c.silenced}))}">🚫${c.silenced}</span>`);
  if(c.stymied > 0) badges.push(`<span class="abadge sk3-stymied" title="${escapeAttr(TX('ui.sk3-tip-stymied', {n: c.stymied}))}">⏸️${c.stymied}</span>`);
  if(c.exhaust > 0) badges.push(`<span class="abadge sk3-exhaust" title="${escapeAttr(TX('ui.sk3-tip-exhaust', {n: c.exhaust}))}">😫${c.exhaust}</span>`);
  if(c.petrifyLeft > 0) badges.push(`<span class="abadge sk3-petrify" title="${escapeAttr(TX('ui.sk3-tip-petrified', {n: c.petrifyLeft}))}">🪨${c.petrifyLeft}</span>`);
  if(c.grounded > 0) badges.push(`<span class="abadge sk3-grounded" title="${escapeAttr(TX('ui.sk3-tip-grounded', {n: c.grounded}))}">🧲${c.grounded}</span>`);
  if(c.stench > 0) badges.push(`<span class="abadge sk3-stench" style="color:#4d7c0f;text-decoration:underline wavy #65a30d" title="${escapeAttr(TX('ui.sk3-tip-stench', {n: Math.min(3, c.stench)}))}">🦨${c.stench}</span>`);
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
function afterSettle(uid, fn){ const el0 = boardCardEl(uid), r0 = el0 ? ui23Rect(el0.getBoundingClientRect()) : null, row0 = el0;
  setTimeout(()=>{ const el = boardCardEl(uid), r = el && ui23Rect(el.getBoundingClientRect()); if(r) fn(el, r); else if(r0) fn(null, r0, row0); }, 60); }
function ui23Rect(r){ return r && r.width > 0 && r.height > 0 ? r : null; }
function resourceGainVfx(fromRect, gains){
  if(!fromRect || !gains || !gains.length) return;
  gains.forEach((g, i)=>{
    setTimeout(()=>{
      const pillEl = document.getElementById(g.pillId);
      if(pillEl){
        pillEl.classList.remove('bing'); void pillEl.offsetWidth;
        pillEl.classList.add('bing');
        setTimeout(()=> pillEl.classList.remove('bing'), 400);
        floatText(pillEl, `+${g.amount}`, 'quick');
        flyBetweenRects(fromRect, pillEl.getBoundingClientRect(), g.glyph);
      }
    }, i*100);
  });
}
function deckCardClick(e, id, counts, poolSel, deckListSel, onChange, enforceRarityLimit){
  const remove = !!e.shiftKey;
  if(remove && (counts[id]||0)<=0) return;
  const poolTileEl = document.querySelector(`${poolSel} [data-defid="${id}"]`);
  const chipEl = document.querySelector(`${deckListSel} [data-defid="${id}"]`);
  const deckListEl = document.querySelector(deckListSel);
  if(!remove && enforceRarityLimit){
    if(id === myLeaderId){ const el = poolTileEl || chipEl; denyShake(el); if(el) floatText(el, '👑 Your leader', 'debuff'); return; }
    const owned = ownedCopiesOf(id);
    if(owned !== Infinity && (counts[id]||0) >= owned){ const el = poolTileEl || chipEl; denyShake(el); if(el) floatText(el, _t('You own {n}', {n:owned}), 'debuff'); return; }
    const def = getCardDefs()[id];
    if(def && editionCapReached(counts, id, getCardDefs())){
      const el = poolTileEl || chipEl;
      denyShake(el); if(el) floatText(el, _t('Max {n} per deck', {n:maxCopiesForRarity(def.rarity)}), 'debuff');
      try{ fxHook('deckFull', el); }catch(e){}
      try{ vis4CapTip(id, counts, deckListSel); }catch(e){}
      return;
    }
    { const rb = deckRankBlockFor(counts, id, getCardDefs(), deckLeaderIds());
      if(rb){ const el = poolTileEl || chipEl; denyShake(el); if(el) floatText(el, deckRankLimitText(rb), 'debuff'); try{ fxHook('deckFull', el); }catch(e){} return; } }
  }
  const fromRect = (remove ? chipEl : poolTileEl) ? (remove ? chipEl : poolTileEl).getBoundingClientRect() : null;
  const toRectFallback = remove ? (poolTileEl && poolTileEl.getBoundingClientRect()) : ((chipEl||deckListEl) && (chipEl||deckListEl).getBoundingClientRect());
  counts[id] = Math.max(0, (counts[id]||0) + (remove?-1:1));
  onChange();
  if(fromRect && toRectFallback){
    const defs = getCardDefs();
    flyBetweenRects(fromRect, toRectFallback, (defs[id]&&defs[id].icon)||'🌰');
  }
  try{ fxHook('deckCardMoved', id, remove, poolSel, deckListSel); }catch(e){}
  if(!remove && enforceRarityLimit) try{ vis4CapTip(id, counts, deckListSel); }catch(e){}
}
function cleavePlan(events, i){
  const att = String(events[i].attUid); let mi = -1, ri = -1;
  for(let j = i + 1; j < Math.min(events.length, i + 16); j++){ const e = events[j]; if(String(e.attUid) !== att) continue;
    if(mi < 0 && (e.type==='hit' || e.type==='evaded') && !e.sweep && !e.ranged && e.targetUid!=null){ mi = j; continue; }
    if(mi >= 0 && cleaveIsSide(e)){ ri = j; break; } }
  return mi < 0 ? null : {mi, ri};
}
function eggKindLabel(d){ if(!d) return ''; if(d.hatchInto && d.hatchInto.defId){ const into = getCardDefs()[d.hatchInto.defId]; return into ? into.name : 'dragon'; } if(d.eggKind && EGG_HATCH_LABEL[d.eggKind]) return EGG_HATCH_LABEL[d.eggKind]; const h = d.hatchInto || {}; return h.any ? 'woodland' : [...(h.archetypes||[]), ...(h.species||[])].slice(0, 2).join(' or ') || 'beast'; }
function eqIsHazardDef(d){ return !!(d && d.cardType === 'spell' && d.hazard); }
function eqHeldHazardUid(){
  const m = matchState; if(!m || m.over || m.resolving) return null; const pl = m.players && m.players[viewerHandPid(m)]; if(!pl) return null; const defs = getCardDefs();
  const pick = uid=>{ const hc = uid != null && pl.hand.find(h=> h.uid === uid); return hc && eqIsHazardDef(defs[hc.defId]) ? hc.uid : null; };
  const el = document.querySelector('#handStrip .card-tile.dragging') || (bwPressedCard && bwPressedCard.isConnected ? bwPressedCard : null);
  const fromEl = el ? pick(Number(el.getAttribute('data-handuid'))) : null; return fromEl != null ? fromEl : pick(m.selectedUid);
}
function eq2Refresh(uid){
  const m = matchState; if(!m || uid == null) return; const el = boardCardEl(uid); const old = el && el.querySelector(':scope > .eq2-marks'); if(!old) return;
  const rc = m.replayCards && m.replayCards[uid], src = rc || eqLiveUnit(m, uid); if(!src) return;
  const pid = Number(old.getAttribute('data-eq2pid'));
  try{ old.outerHTML = eq2MarksHTML(pid, Object.assign({}, src, {uid, defId: src.defId})); }catch(e){}
  pl2SeatHpBar(el);
}
function w2Later(ms, fn){ setTimeout(()=>{ try{ fn(); }catch(e){} }, ms); }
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
function en2CrabClack(el){
  if(!el || !hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
  const t = el.querySelector('.card-tile') || el, c = en2Ctr(el), cl = en2Claw(c.x + c.w*.48, c.y - c.h*.08, Math.max(34, c.w*.62), false);
  gsap.set(cl.el, {opacity:0, scale:.6});
  const tl = gsap.timeline({onComplete:()=> cl.el.remove()});
  tl.to(cl.el, {opacity:1, scale:1, duration:.12, ease:'back.out(2)'}, 0);
  [0, .24, .48, .72].forEach((at, i)=>{ const side = i % 2 ? 1 : -1; tl.to(t, {x:side*7, rotation:side*4, duration:.12, ease:'sine.inOut'}, at); en2Snap(cl, at + .04, tl);
    tl.add(()=>{ try{ SoundKit.clang(); }catch(e){} }, at + .12); });
  tl.to(t, {x:0, rotation:0, duration:.16, ease:'sine.out', clearProps:'transform'}, .88).to(cl.el, {opacity:0, scale:.7, duration:.14}, .86);
  floatText(el, '🦀 Clack!', 'quick');
}
function en5StateVfx(ev){
  const m = matchState, rc = m.replayCards && m.replayCards[ev.targetUid];
  if(rc){ const on = String(rc.en5On || '').split(',').filter(Boolean).filter(k=> k !== ev.name); if(ev.on) on.push(ev.name); rc.en5On = on.join(','); }
  const el = boardCardEl(ev.targetUid); try{ updateCardStatusDisplay(ev.targetUid); }catch(e){}
  if(!el) return; const s = EN5_STATE_KEYS[ev.name] || {ico:'✨'};
  try{ floatText(el, `${s.ico} ${en5StateName(ev.name)}`, ev.on ? 'buff' : 'faded'); }catch(e){}
  if(ev.on){ try{ tintPulse(el, 'en5-state-pulse'); }catch(e){} try{ SoundKit.unlock && SoundKit.unlock(); }catch(e){}
    if(hasGsap() && !reducedMotion() && fxAtLeast('low') && !(window.FX && FX.V && FX.V.owns && FX.V.owns(ev))  ){ const c = en2Ctr(el), ic = en2Layer(s.ico, 'en5-state-ico'); gsap.set(ic, {x:c.x, y:c.y, xPercent:-50, yPercent:-50, scale:.4, opacity:0});
      gsap.timeline({onComplete:()=> ic.remove()}).to(ic, {opacity:1, scale:1.5, duration:.2, ease:'back.out(2)'}).to(ic, {y:c.y - c.h * .45, scale:.8, opacity:0, duration:.5, delay:.15}); try{ en2Ring(c.x, c.y, c.w * 1.2); }catch(e){} } }
}
function vfxcImpact(ev){
  if(!ev || !vfx7Draws()) return; const fx = id=> (vfxcDef(id) || {}).effects || {};
  if(ev.type === 'hitHQ'){ const t = hqTileEl(ev.targetSide); if(ev.siege) vfxcLook('siege', t); if(ev.bulwark > 0) vfxcLook('bulwark', t); return; }
  if(ev.type !== 'hit') return; const t = boardCardEl(ev.targetUid);
  if(ev.ambush) vfxcLook('ambush', t); else if(fx(ev.attDefId).fencing) vfxcLook('fencing', t);
}
function recordRecentOpponent(entry){
  if(!entry || !entry.deck || !Object.keys(entry.deck).length) return;
  const list = loadRecentOpponents();
  list.unshift(Object.assign({at: Date.now()}, entry));
  try{ localStorage.setItem(RECENT_OPP_KEY, JSON.stringify(list.slice(0, 40))); }catch(e){}
}
function powerRowsHTML(rows){
  return rows.map(r=>`<tr>
    <td>${r.icon} ${r.name}</td>
    <td>${r.archetypes.map(a=>ARCHETYPE_ICON[a]||'').join(' ')} ${r.archetypes.join(' / ')}</td>
    <td>${r.locked?'🔒 Locked':'🔓 Unlocked'}</td>
    <td style="background:${effectiveScoreColor(r.score)}; color:#fff; font-weight:700; text-align:center; border-radius:6px;">${r.score.toFixed(1)}</td>
    <td>${r.cost}</td>
    <td>${r.lumberGen.toFixed(1)}</td>
    <td>${r.dmgDone.toFixed(1)}</td>
    <td>${r.dmgTaken.toFixed(1)}</td>
    <td>${r.lethalityPct.toFixed(1)}%</td>
    <td>${r.castleDmgT5.toFixed(1)}</td>
  </tr>`).join('');
}
function forgeStatsAt(id, level){
  const b = forgeBaseDef(id) || {}; const st = statsAtLevel(b, level);
  return {attack: b.attack!=null ? st.attack : null, health: b.health!=null ? st.health : null};
}
function dressForgePlace(root){
  root.classList.add('forge-scene');
  root.dataset.sign = '⚒️ ' + (window.i18 ? i18('The Forge') : 'The Forge');
  if(!root.querySelector(':scope > .forge-sparks')) root.insertAdjacentHTML('afterbegin', '<div class="forge-sparks" aria-hidden="true">' + Array.from({length:12}, (_, k)=> `<i style="left:${(k*37)%92 + 4}%; animation-delay:${(k*0.53)%4}s; animation-duration:${3 + (k*0.71)%2.5}s"></i>`).join('') + '</div>');
  try{ Ambience.play('forge'); }catch(e){}
  scheduleForgeFlareUp();
  if(!forgeEnteredAt){
    forgeEnteredAt = Date.now();
    if(!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) placeOverlay('forge-flare', '', 900);
  }
}
function forgeMateriaBenchHTML(){
  const n = MATERIA_KINDS.map(k=> fgTagHTML(k.icon, materiaStore()[k.id]||0, 'common', k.name)).join('');
  const heroLine = myHero ? ` and +${MATERIA_HERO_XP} XP for ${escapeHtml(myHero.name)}` : '';
  return `<div class="forge-materia-bench"><span class="fmb-icon">💎</span><div class="fmb-text"><b>Materia bench</b><small>${MATERIA_DUST_COST} ✨ → one random crystal${heroLine}</small><span class="fg-tags">${n}</span></div><button type="button" class="btn primary small" data-fmb="craft" ${(myCurrencies.dust||0) < MATERIA_DUST_COST ? 'disabled' : ''}>💎 Craft · ${MATERIA_DUST_COST} ✨</button></div>`;
}
function forgeToolbarHTML(readyCount){
  const chip = (k, l)=> `<button type="button" class="chip forge-chip ${forgeFilter===k?'on':''}" data-forgefilter="${k}" aria-pressed="${forgeFilter===k}">${l}</button>`;
  const up = forgeMode === 'upgrade', n = spareDuplicatesTotal();
  const primary = `<div class="forge-chips" role="group" aria-label="Filter">${chip('all','All')}${chip('ready', `${FORGE_MODES[forgeMode].icon} ${_t('Ready')}${readyCount?` (${readyCount})`:''}`)}${forgeMode==='fuse' ? `<button type="button" class="btn small" id="forgeFuseAllBtn" ${n ? '' : 'aria-disabled="true"'} title="${escapeAttr(TX('ui.fg-fuse-all-tip'))}" aria-label="${escapeAttr(TX('ui.fg-fuse-all-btn'))}">🧩 <span class="fg-wide">${escapeHtml(TX('ui.fg-fuse-all-btn'))}</span>${n ? ` (${n})` : ''}</button>` : ''}</div>`;
  const count = (forgeDeckScope !== 'all' ? 1 : 0) + (forgeFilter === 'max' || forgeFilter === 'leveled' ? 1 : 0);
  return iconBarHTML({primary, search: {open: !!forgeSearch || (document.activeElement || {}).id === 'forgeSearch', html: `<input data-text-filter autocomplete="off" type="search" id="forgeSearch" class="forge-search" placeholder="Search cards…" value="${escapeAttr(forgeSearch)}" aria-label="Search cards">`}, sort: true, filters: {count}})
    + `<div hidden><select id="forgeSort" class="forge-sort" aria-label="Sort cards">${FORGE_SORTS.map(([k,l])=> `<option value="${k}" ${forgeSort===k?'selected':''}>Sort: ${l}</option>`).join('')}</select>
      <div id="forgeFilterBox"><select id="forgeDeckScope" class="forge-sort forge-deck-scope ${forgeDeckScope !== 'all' ? 'is-on' : ''}" aria-label="Show cards from">${FORGE_DECK_SCOPES.map(([k, l])=> `<option value="${k}" ${forgeDeckScope===k?'selected':''}>${k === 'all' ? '🗂️' : k === 'main' ? '⭐' : '🃏'} ${l}</option>`).join('')}</select>${up ? chip('leveled','Levelled') + chip('max','Max') : ''}</div>
</div>`;
}
function spendableCount(id){ return spendableCopyIdx(id).length; }
function fuseTargetRarity(r){ const i = FUSE_LADDER.indexOf(r || 'common'); return i >= 0 && i < FUSE_LADDER.length - 1 ? FUSE_LADDER[i + 1] : null; }
function smithBurst(){
  const host = document.querySelector('#smithAnvil .sm-sparks'); if(!host || reducedMotion()) return;
  host.innerHTML = Array.from({length:22}, (_, k)=>{ const a = (k/22)*Math.PI*2 + Math.random()*0.3, d = 60 + Math.random()*90; return `<i style="--dx:${(Math.cos(a)*d).toFixed(0)}px; --dy:${(Math.sin(a)*d - 30).toFixed(0)}px; --t:${(0.5 + Math.random()*0.5).toFixed(2)}s"></i>`; }).join('');
  setTimeout(()=>{ if(host) host.innerHTML = ''; }, 1200);
}
function nodeCardDropChance(mapId, node, o){
  if(!node || node.kind === 'tutorial') return 0;
  const kind = node.kind || 'skirmish';
  if(isTicketedDungeonFight(mapId)) return ticketedDungeonDropChance(kind);
  if(baseKind(kind) === 'skirmish'){
    if(node.tower || node.virtual) return skirmishDropApplies(node, mapId) ? fightCardDropChance(kind) : 0;
    const c = fightCardDropChance(kind);
    return o && o.repeat && skirmishOwnDropIds(node, mapId).length ? Math.min(1, Math.round((SKIRMISH_OWN_REPEAT_DROP + (1 - SKIRMISH_OWN_REPEAT_DROP) * c) * 10000) / 10000) : c;
  }
  return fightCardDropChance(kind);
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
function forgeDupMeltHTML(id, L){
  const d = forgeBaseDef(id); if(!d || d.token || d.hero) return '';
  const uid = forgeUid(id), cr = forgeCreditOf(id, uid), spares = fuseSpareCount(id), spare = spares > 0, dv = duplicateValue(id), melt = meltCardValue(id, uid);
  return `<div class="forge-dup">
    ${(cr.dust || cr.gold) ? `<p class="forge-note">🧩 ${escapeHtml(TX('ui.fg-card-credit', {dust: cr.dust, gold: cr.gold}))}</p>` : ''}
    <div class="forge-dup-row">
      <button type="button" class="btn small" id="forgeGoFuseBtn" ${spare ? '' : 'disabled'} title="${escapeAttr(TX('ui.fg-fuse-blurb'))}">🧩 ${escapeHtml(TX('ui.fg-go-fuse', {n: spares}))} <small>+✨${dv.dust}</small></button>
      ${melt ? `<button type="button" class="btn small ghost ${forgeMeltArmed===id?'is-armed':''}" id="forgeMeltBtn" title="${escapeAttr(`Melts ${melt.copies} spare cop${melt.copies===1?'y':'ies'} back to level ${melt.base}. 97% of level costs return.`)}">${forgeMeltArmed===id ? `Confirm: melt for ✨ ${melt.dust}${melt.gold ? ' · ' + melt.gold + ' Leaves' : ''}` : `🔥 Melt down <small>✨${melt.dust}</small>`}</button>` : ''}
    </div>
    ${spare ? '' : `<p class="forge-note">${escapeHtml(isFactionPoolDef(d) ? TX('ui.fx2-limited')   : TX('ui.fg-fuse-no-spare'))}</p>`}
  </div>`;
}
function reinforceList(){ return Object.values(CHARACTER_DEFS).filter(ch=> ch && (castleUnlocked(ch) || adminModeEnabled)); }
function reinforcePreview(id){
  const ch = CHARACTER_DEFS[id]; if(!ch) return null;
  const L = castleLevelOf(id), atMax = L >= CASTLE_LIMIT_MAX, breaking = !atMax && L >= CASTLE_MAX_LEVEL;
  const now = castleLeveled(ch, L), next = atMax ? now : castleLeveled(ch, L + 1);
  const cost = atMax ? null : castleNetCost(L, id), gate = !atMax && L >= 20 ? (levelGateNeed(LIMIT_BREAK_LEVEL) || 0) : 0, short = [];
  if(cost){
    if((myCurrencies.blossoms || 0) < (cost.blossoms || 0)) short.push({kind:'blossoms', need: cost.blossoms, have: myCurrencies.blossoms || 0});
    if((myCurrencies.dust || 0) < cost.dust) short.push({kind:'dust', need: cost.dust, have: myCurrencies.dust || 0});
    if((myCurrencies.gold || 0) < cost.gold) short.push({kind:'gold', need: cost.gold, have: myCurrencies.gold || 0});
    Object.entries(cost.mats || {}).forEach(([m, n])=>{ const h = ownedCount(m); if(h < n) short.push({kind: m, need: n, have: h}); });
  }
  return {id, L, cap: L >= CASTLE_MAX_LEVEL ? CASTLE_LIMIT_MAX : CASTLE_MAX_LEVEL, atMax, breaking, health: {now: now.health, next: next.health},
    cost, credit: cost ? cost.credit : {blossoms: 0, dust: 0, gold: 0}, gate, short, ok: !atMax && !gate && !short.length, dups: castleDupsOf(id)};
}
function reinforcePickId(list){ list = list || reinforceList(); if(reinforcePick && list.some(ch=> ch.id === reinforcePick)) return reinforcePick; const mine = list.find(ch=> ch.id === myCharacterId); return (mine || list[0] || {}).id || null; }
function raidRecipeRows(raid, id){
  const cost = raidRecipeOf(raid, id), sh = raidShardsOf(raid.id);
  return [{kind:'shards', icon: raidShardIcon(raid), name: raidShardName(raid), need: cost.shards, have: sh},
    {kind:'dust', icon:'✨', name: TX('ui.fg-dust'), need: cost.dust, have: myCurrencies.dust || 0},
    {kind:'gold', icon: mapleLeafIconHTML(), name: TX('ui.fg-leaves'), need: cost.gold, have: myCurrencies.gold || 0, html: true}].filter(r=> r.need > 0);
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
function shopRaidTicketShelfHTML(i, selected){
  const k = 'raidticket:1', full = shopRaidTicketFull(), tilt = ((i*37) % 7) - 3, name = raidTicketItemName();
  return `<button type="button" class="shelf-item is-kit ${full?'is-off':''} ${k===selected?'is-selected':''}" data-shelfitem="${k}" aria-pressed="${k===selected}" aria-label="${escapeAttr(name)}"><span class="shelf-kit" aria-hidden="true"><span class="sk-ico">${raidTicketItemIcon()}</span></span><span class="shelf-tape" style="--tilt:${tilt}deg">${escapeHtml(name)}</span><span class="shelf-tag">${shopRaidTicketStock() < 1 ? escapeHtml(TX(shopRaidTicketSoldOut() ? 'ui.rw3-rt-sold-out' : 'ui.rw3-rt-not-today')) : full ? escapeHtml(TX('ui.rename-ticket-full-tag')) : shelfPriceHTML(RAID_TICKET_ITEM_COST)  }</span></button>`;
}
function itemLanded(m, id, r, targets, deaths){
  const d = ITEM_DEFS[id], tint = ITEM_TINT[id] || '#ffd36a';
  try{ const s = ITEM_SOUND[id]; if(s && SoundKit[s]) SoundKit[s](); }catch(e){}
  const floatFor = t=> id === 'draught' ? d.icon + '+' + r.n : id === 'kindling' ? d.icon + '+1' : id === 'scoutmap' ? d.icon + '+' + r.n : id === 'firepot' ? d.icon + '-3'
    : id === 'honeycake' ? d.icon + '+' + ((r.per && r.per[t.uid]) || 2) : id === 'whetstone' ? '⚔️+1' : '⏳+1';
  const cls = id === 'firepot' || id === 'caltrops' ? 'dmg' : id === 'whetstone' || id === 'kindling' || id === 'scoutmap' ? 'gold' : 'heal';
  targets.forEach(t=>{ try{
    const host = fxHostAt(t.el.isConnected ? t.el : document.body, 1900, t.el.isConnected ? null : t.rect);
    host.style.setProperty('--ik', tint);
    const ring = document.createElement('span'); ring.className = 'item-hit-ring'; host.appendChild(ring);
    if(id === 'firepot' && r.hit && r.hit[t.uid]) dnFloat(host, r.hit[t.uid].d, {type:'heat', mods: r.hit[t.uid].mods, fit:true}); else floatText(host, floatFor(t), cls);
    if(t.el.isConnected){ t.el.classList.remove('item-hit'); void t.el.offsetWidth; t.el.style.setProperty('--ik', tint); t.el.classList.add('item-hit'); setTimeout(()=>{ try{ t.el.classList.remove('item-hit'); }catch(e){} }, 700); }
  }catch(e){} });
  try{ pushLog({type:'itemUsed', item:id, r:{n:r.n, k:r.k, dead:r.dead}}); }catch(e){}
  try{ itemCallout(id, itemResultText(id, r)); }catch(e){}
  const redraw = ()=>{ if(matchState !== m) return; try{ renderBoard(); }catch(e){} try{ renderHUD(); }catch(e){} try{ renderHand && renderHand(); }catch(e){} };
  const died = (deaths || []);
  if(died.length){ died.forEach(ev=>{ try{ pushLog(ev); renderVfxForEvent(ev); }catch(e){} }); setTimeout(redraw, 650); }
  else redraw();
}
function bwConfirm({title, body, list, okLabel, focusCancel, centre}){
  return new Promise(resolve=>{
    const ov = document.createElement('div'); ov.className = 'modal-overlay bw-text-dialog' + (centre ? ' bw-centre-dialog' : '');
    ov.innerHTML = `<div class="modal" role="alertdialog" aria-modal="true" aria-label="${escapeAttr(title)}">
      <div class="modal-head-row"><h2>${escapeHtml(title)}</h2><button type="button" class="modal-close-btn" data-x aria-label="Close">✕</button></div>
      <p class="panel-sub">${escapeHtml(body||'')}</p>
      ${list && list.length ? `<ul class="bwc-list">${list.map(x=> `<li>${escapeHtml(x)}</li>`).join('')}</ul>` : ''}
      <div class="modal-actions"><button type="button" class="btn ghost" data-x>Cancel</button><button type="button" class="btn primary" data-ok>${escapeHtml(okLabel||'OK')}</button></div></div>`;
    document.body.appendChild(ov);
    let closed = false;
    const done = v=>{ if(closed) return; closed = true; resolve(v);
      if(centre && !reducedMotion()){ ov.classList.add('is-out'); setTimeout(()=> ov.remove(), 260); } else ov.remove(); };
    ov.querySelectorAll('[data-x]').forEach(b=> b.onclick = ()=> done(false));
    ov.onclick = e=>{ if(e.target === ov) done(false); };
    ov.onkeydown = e=>{ if(e.key==='Escape'){ e.stopPropagation(); done(false); } };
    ov.querySelector('[data-ok]').onclick = ()=> done(true);
    setTimeout(()=> ov.querySelector(focusCancel ? '.modal-actions [data-x]' : '[data-ok]').focus(), 30);
  });
}
function world1Open(){ return adminModeEnabled || conquestMapCleared(mapIdAt(WORLD1_FROM_MAP)); }
function shopBundlesOpen(){ return adminModeEnabled || playerMapReach() >= PACK_QTY_TIERS[0][1]; }
function shopKitFull(id){ return itemCount(id) >= ITEM_CAP; }
function boosterHTML(p, cls){
  return `<span class="booster ${cls||''} ${p.advanced ? 'is-advanced' : ''}" style="--tint:${p.tint || PACK_TINT[p.baseId || p.id] || '#6b5a3a'}" aria-hidden="true"><span class="booster-crimp"></span><span class="booster-ico">${p.icon}</span><span class="booster-band">${escapeHtml(p.name)}</span><span class="booster-crimp is-b"></span></span>`;
}
function nurseMasteryOf(id){ const p = nurseMasteryParts(id); return p ? p.total : 0; }
function nestLegacyReached(num){ try{ const m = CONQUEST_MAPS.find(x=> x.id === mapIdAt(num)); return !!(m && isMapUnlocked(m, loadConquestProgress())); }catch(e){ return false; } }
function rollEggDrop(node, mapId, firstClear){
  const p = eggChanceFor(node, mapId, firstClear); if(!(p > 0) || Math.random() >= p) return null;
  const kind = eggKindForNode(node);
  grantEgg(kind, (node && node.key) || 'raid'); return kind;
}
function nestRefusalText(why){ return why === 'taken' ? TX('ui.nf-nest-taken') : why === 'locked' ? TX('ui.nf-nest-locked') : TX('ui.nf-nest-full'); }
function nestNeedToast(text){
  document.querySelectorAll('.np-need-toast').forEach(t=> t.remove());
  const t = document.createElement('div'); t.className = 'np-need-toast'; t.setAttribute('role', 'status'); t.textContent = text;
  document.body.appendChild(t); setTimeout(()=> t.remove(), 2000);
}
function babyRewardInfo(type){ const t = NEST_TYPES[type] ? type : 'woodland', d = NEST_TYPES[t]; return {type: t, icon: d.icon, name: d.name}; }
function metaFx(kind, sel, opts){
  try{ const F = window.SkillFX; if(!F || !F[kind] || reducedMotion()) return;
    setTimeout(()=>{ const el = typeof sel === 'string' ? document.querySelector(sel) : sel; if(el && el.getBoundingClientRect().width) F[kind](el, opts || {}); }, 60);
  }catch(e){}
}
function rollPackCards(pack, opts){
  if(Array.isArray(pack.slots)){ const rows = getShopPacks(); return pack.slots.flatMap(([pool, n])=> rollPackCards(Object.assign({}, rows.find(p=> !p.slots && PACK_TIER_POOL[p.id] === pool) || {pool, rarityWeights: pack.rarityWeights}, {cards: n}), opts)); }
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
function floatRewardPackUp(then){
  const f = rewardPackFloat; rewardPackFloat = null;
  if(!f || Date.now() - f.at > 10000 || reducedMotion() || !hasGsap()){ then(); return; }
  const fly = document.createElement('div'); fly.className = 'rw-pack-fly'; fly.setAttribute('aria-hidden', 'true'); fly.innerHTML = f.html;
  Object.assign(fly.style, {left: f.rect.left + 'px', top: f.rect.top + 'px', width: f.rect.width + 'px', height: f.rect.height + 'px'});
  document.body.appendChild(fly);
  const tx = innerWidth/2 - (f.rect.left + f.rect.width/2), ty = innerHeight*0.46 - (f.rect.top + f.rect.height/2), sc = Math.min(3.2, (Math.min(innerHeight*0.56*0.64, innerWidth*0.7, 300)) / Math.max(1, f.rect.width));
  try{ SoundKit.pickup && SoundKit.pickup(); }catch(e){}
  gsap.timeline({onComplete:()=>{ then(); setTimeout(()=> fly.remove(), 200); }})
    .to(fly, {y:-18, scale:1.06, duration:.45, ease:'sine.out'})
    .to(fly, {x:tx, y:ty, scale:sc * 0.8, rotation:-2, duration:1.05, ease:'sine.inOut'})
    .to(fly, {opacity:0, duration:.16, ease:'none'}, '-=.02');
}
function saveFactionPool(st){ try{ localStorage.setItem(FACTION_POOL_KEY, JSON.stringify(st)); }catch(e){} }
function endPackOf(id){ const p = getShopPacks().find(x=> x.id === id); return p ? Object.assign({}, p, {cards: MAP_END_PACK_CARDS, metal:0, kroon:0, endReward:true, name: p.name  }) : null; }
function buyPack(packId, btnEl, qty, opts){
  qty = Math.max(1, qty|0 || 1);
  const busy = document.getElementById('packOpenOverlay'); if(busy && !busy.hidden) return;
  let pack = shopPacksAll().find(p=>p.id===packId);
  const wander = !!(opts && opts.wanderer);
  if(wander){ const ws = wandererState(); if(!pack || !ws.found || ws.bought){ if(btnEl) denyShake(btnEl); return; } pack = Object.assign({}, pack, {cost: wandererDealCost(pack)}); qty = 1; }
  if(pack && pack.id === MYSTERY_PACK_ID && !pack.anytime) qty = Math.min(qty, mysteryPacksLeft());
  if(!pack || !qty || !packOnSale(pack) || !isSignedIn() || !canAffordPacks(pack, qty)){ if(btnEl) denyShake(btnEl); return; }
  if(!packPoolReady(pack)){ showToast(TX('toast.this-pack-has-only-card-you', {v1: packCardPool(null, pack.pool||1).length, v2: packCardPool(null, pack.pool||1).length===1?'':'s'}), 'error'); if(btnEl) denyShake(btnEl); return; }
  const faceK0 = Math.floor(Math.random() * 8);
  packPressFeedback(pack, faceK0);
  try{ SoundKit.coinRegister(); }catch(e){}
  let ran = false;
  const run = ()=>{
    if(!packOnSale(pack) || !isSignedIn() || !canAffordPacks(pack, qty) || (wander && (wandererState().bought || !wandererState().found))){ packPressClose(); return; }
    const opened = [];
    if(qty > 1){ const c = packSetCost(pack, qty); myCurrencies.gold -= c.gold; myCurrencies.gems -= c.gems; }
    for(let i=0; i<qty; i++){ const o = purchasePackOnce(pack, qty > 1); if(!o) break; opened.push(o); }
    saveCurrencies();
    if(opened.some(o=> o.leveledId)) saveCardLevels();
    if((pack.pool||1) !== 99) opened.forEach(()=>{ const pc = rollPackCastle(); if(pc){ const ch = CHARACTER_DEFS[pc.id]; setTimeout(()=>{ try{ showToast(`🏰 ${pc.kind === 'new' ? TX('toast.a-new-castle-in-the-pack') : TX('toast.a-spare-castle')}: ${ch.icon} ${ch.name}!`, 'ok'); }catch(e){} }, 2500); } });
    try{ bumpQuestCounter('packsOpened', opened.length); }catch(e){}
    if(pack.id === MYSTERY_PACK_ID && !pack.anytime && opened.length) noteMysteryBought(opened.length);
    if(wander && opened.length){ const ws = wandererState(); ws.bought = true; saveWandererState(ws); const wb = document.querySelector('[data-wander-buy]'); if(wb){ wb.outerHTML = '<button type="button" class="btn" disabled>Bought today</button>'; } }
    refreshShopAfford();
    try{ if((pack.pool||1)===99) setTimeout(()=>{ try{ SoundKit.mysteryBoing(); }catch(e){} }, 380); }catch(e){}
    if(!opened.length){ packPressClose(); return; }
    if(opened[0] && opened[0].faceK == null) opened[0].faceK = faceK0;
    Promise.resolve(openPackAnimation(pack, opened, {bundle: qty > 1 ? qty : 0, buyAgain: wander || !opened.length ? null : {packId: pack.id, qty}})).catch(e=>{ console.error('[Bramblewood] pack opener did not load', e); packPressClose(); });
  };
  const go = ()=>{ if(ran) return; ran = true; try{ run(); }catch(e){ console.error('[Bramblewood] pack buy', e); packPressClose(); } };
  if(document.hidden) setTimeout(go, 0); else { requestAnimationFrame(()=> setTimeout(go, 0)); setTimeout(go, 1500); }
}
function ui17BuyAgainHTML(){ return ensureGroup("pack").then(()=> ui17BuyAgainHTML.apply(this, arguments)); }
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
function guildSkillText(s){
  switch(s.id){
    case 'rooted_walls': return {name: TX('ui.gskill-rooted-walls-name'), desc: TX('ui.gskill-rooted-walls-desc', {pct: s.perLevel})};
    case 'sharp_thorns': return {name: TX('ui.gskill-sharp-thorns-name'), desc: TX('ui.gskill-sharp-thorns-desc')};
    case 'second_wind': return {name: TX('ui.gskill-second-wind-name'), desc: TX('ui.gskill-second-wind-desc')};
    case 'sap_return': return {name: TX('ui.gskill-sap-return-name'), desc: TX('ui.gskill-sap-return-desc')};
    case 'guild_chest': return {name: TX('ui.gskill-guild-chest-name'), desc: TX('ui.gskill-guild-chest-desc')};
    case 'ally_banners': return {name: TX('ui.gskill-ally-banners-name'), desc: TX('ui.gskill-ally-banners-desc')};
    case 'seed_satchel': return {name: TX('ui.gskill-seed-satchel-name'), desc: TX('ui.gskill-seed-satchel-desc')};
  }
  return {name: s.id, desc: ''};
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
function adminResetAll(){ adminWipeProgress(); location.reload(); }
function adminResetCodex(){
  try{ localStorage.removeItem(SEEN_KEY); localStorage.removeItem(DISCOVERED_KEY); }catch(e){}
  mySeenCardIds = new Set(); myDiscoveredCardIds = new Set(); try{ localStorage.setItem(SEEN_KEY, '[]'); }catch(e){}
  showToast('📖 The Codex forgot every card you had seen. Cards you own still show.', 'ok');
}
function ui17ResetKeys(keys){ return keys.filter(k=> /^(bramblewood|bw_)/.test(k) && !DEVICE_SETTING_KEYS.test(k) && !UI17_RESET_KEEP.test(k)); }
function renderProfile(){
  const root = document.getElementById('view-profile');
  const acctOpen = !!root.querySelector('#cloudAccountPanel[open]');
  const bg = typeof conquestSelectedMap === 'string' && TENT_BG.has(conquestSelectedMap) ? conquestSelectedMap : 'm1';
  root.innerHTML = `<div class="pf">
    <div class="pf-scene" aria-hidden="true" style="background-image:url('${artUrl('tentative/bg-' + bg)}')"></div>
    ${profileHeroHTML()}
    ${res3LevelTrackHTML()  }
    <div class="pf-sheet">
      <div class="pf-wallet"><div class="pf-wallet-row">${['gold','gems','dust','metal'].concat(featureUnlockedSafe('tavern') || (myCurrencies.beer||0) > 0 ? ['beer'] : []).concat(blossomsShown() ? ['blossoms'] : []  ).map(k=> currencyPillHTML(k)).join('')}</div></div>
      ${profileCollectionCardHTML()  }
      ${profileAchievementsCardHTML()}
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
async function socialRemove(otherId){
  const r = Social.rows.find(r=> (r.requester_id===otherId && r.addressee_id===cloudUserId) || (r.addressee_id===otherId && r.requester_id===cloudUserId));
  if(!r) return;
  const { error } = await sbClient.from('friendships').delete().eq('id', r.id); if(error) throw error;
}
function hideInviteBanner(){ const el = document.getElementById('inviteBanner'); if(el) el.hidden = true; }
function marketBrowseHTML(){
  if(Market.error) return netErrorHTML(Market.error, 'market', marketRetry);
  if(Market.loading || Market.listings===null) return '<p class="fr-empty">Loading the market…</p>';
  const q = Market.q.trim().toLowerCase();
  const rows = Market.listings.filter(l=>{ const d = Registry.card(l.card_id); return d && (!q || d.name.toLowerCase().includes(q)) && (!Market.rarity || d.rarity===Market.rarity); });
  if(!rows.length) return `<p class="fr-empty">${Market.listings.length ? 'No listings match your filters.' : 'Nothing for sale yet — be the first to list a card from the Sell tab.'}</p>`;
  return `<div class="mk-grid">${rows.map(l=>{
    const d = Registry.card(l.card_id); const mine = l.seller_id===cloudUserId; const seller = (Registry.users._cache.get(l.seller_id)||{}).display_name || 'Player';
    const afford = (myCurrencies[l.currency]||0) >= l.price;
    return `<div class="mk-item">${cardTileHTML(d, {inPlay:true, size:'full'  })}${l.foil?'<div class="mk-foil">✨ Foil</div>':''}
      <div class="mk-meta">${priceHTML(l.price, l.currency)}<span class="mk-seller">by ${escapeHtml(seller)}</span></div>
      ${mine ? '<button type="button" class="btn small" disabled>Your listing</button>' : `<button type="button" class="btn small primary" data-mk-buy="${l.id}" ${afford||!isSignedIn()?'':'disabled'} title="${afford?'':'Not enough '+escapeAttr((CURRENCY_META[l.currency]||{}).label||'')}">Buy</button>`}
    </div>`; }).join('')}</div>`;
}
function rainChanceFor(mapId, season){
  if(!mapIsOutdoors(mapId)) return 0;
  const b = RAIN_BIOME_CHANCE[MAP_BIOME_OF[mapId]]; return Math.min(.9, (b == null ? .12 : b) * (RAIN_SEASON_MULT[season] || 1));
}
function scheduleLightning(m){
  clearTimeout(lightningTimer); lightningTimer = null;
  if(!m || m.over || m.testKit) return;
  const kind = battleWeatherKind(m); if(kind !== 10 && kind !== 11) return;
  const [lo, hi] = kind === 10 ? [9, 22] : [18, 40];
  lightningTimer = setTimeout(()=>{ lightningStrike(m); scheduleLightning(matchState); }, (lo + Math.random()*(hi-lo))*1000);
}
function barkShow(item){
  const now = Date.now();
  if(now < barkBusyUntil && !(item.forced && !(barkCurrent && barkCurrent.forced))){
    if(!item.forced) return false;
    if(barkQueue.length < 3) barkQueue.push(item);
    setTimeout(barkDrain, barkBusyUntil - now + 60); return true;
  }
  if(item.kind === 'play' && (item.waits = (item.waits || 0) + 1) <= 24 && document.querySelector('.throne-crown')){ setTimeout(()=> barkShow(item), 160); return true; }
  const el = boardCardEl(item.uid);
  if(!el || !el.isConnected){
    if(item.kind === 'play' && item.tries < 8){ item.tries++; setTimeout(()=> barkShow(item), 160); return true; }
    return false;
  }
  if(barkCurrent && barkCurrent.bubble && barkCurrent.bubble.isConnected) barkCurrent.bubble.remove();
  if(!chatterAllow(chatterSideOf(el), item.forced, item.forced)) return false;
  showSpeechBubble(el, item.text, 'is-bark' + (/^\s*\*/.test(item.text) ? ' is-sound' : ''), {hold:BARK_HOLD_S});
  item.bubble = el._bubble; barkCurrent = item; barkBusyUntil = now + BARK_SHOW_MS; lastSpokeAt.set(item.uid, now);
  try{ SoundKit.at(el, ()=> SoundKit.barkBabble(item.text, item.voice)); }catch(e){}
  return true;
}
function removeDragGhost(g){ if(!g) return; const h = g.__host; if(g.isConnected) g.remove(); if(h && h.isConnected) h.remove(); }