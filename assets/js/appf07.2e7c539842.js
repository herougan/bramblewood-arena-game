
function bloomCopyToText(bc){ bc = bc || {}; const w = (Array.isArray(bc.when) ? bc.when : [bc.when]).filter(Boolean).map(k=> k === 'kill' ? 'Kill' : k === 'poisonkill' ? 'Poison kill'   : k === 'death' ? 'Death'   : (BLOOM_COND_NAMES[k] || k)); const L = Math.max(0, Math.round(Number(bc.lumber) || 0));
  return (w.join(bc.mode === 'or' ? ' or ' : ' & ')) + (L ? ` + ${L} Lumber` : ''); }
function transformFromVals(v){ if(v && typeof v === 'object' && !Array.isArray(v)) return (v.gain || TRANSFORM_GAIN_APP[v.name]) ? v : null;
  const [name, cond, g] = Array.isArray(v) ? v : ['', '', v], gain = parseGrantText(g); if(!Object.keys(gain).length && !TRANSFORM_GAIN_APP[name]) return null;
  const nm = TRANSFORM_PRESETS_APP[name] ? name : '', c = String(cond || '').toLowerCase().replace(/\s+/g, '') || (nm ? TRANSFORM_PRESETS_APP[nm] : 'night');
  const out = {when: [c]}; if(Object.keys(gain).length) out.gain = gain; if(nm) out.name = nm; return out; }
function espritWhoOf(v, e){ return (Array.isArray(v) && v[2] === 'any') || (e && e.espritWho === 'any') ? 'any' : 'kin'; }
function eng23CrepText(v){ const [da, dh, na, nh] = eng23CrepVals(v);
  if(da === na && dh === nh) return TX('ui.sk-crepuscular', {a: da, h: dh});
  if(!(da || dh)) return TX('ui.eng23-crep-night-only', {a: na, h: nh});
  return TX('ui.eng23-crep-parts', {da, dh, na, nh}); }
function giHunterParts(v, e){ const vs = e && e.hunter ? e.hunterVs : (Array.isArray(v) ? v[0] : null), n = e && e.hunter ? numOr(e.hunter, 1) : (Array.isArray(v) ? numOr(v[1], 1) : 1);
  return {vs: GI_HUNTER_VS.includes(vs) ? vs : 'weak', n}; }
function en8Mystery(def, k){ return !!(def && Array.isArray(def.mysterySkills) && def.mysterySkills.includes(k)) && (!SKILL_REVEAL_MAP[k] || skillHiddenNow(k)); }
function eng27GrantOf(v){ if(v && typeof v === 'object' && v.skills) return v; const t = String(v || ''); const m = /(?:^|,)\s*(\d+)\s*$/.exec(t);
  const skills = parseGrantText(m ? t.slice(0, m.index) : t); return Object.keys(skills).length ? {skills, n: m ? Number(m[1]) : 2} : null; }
function pvpLevelStranger(ghost, myBR){ const L = pvpStrangerLevel(ghost, myBR); if(L == null) return ghost;
  let deck = ghost.deck; try{ deck = levelledEnemyDeck({key: 'pvp', leaders: (ghost.leaders || []).slice(), enemyLevel: L, levelCap: 10}, ghost.deck); }catch(e){ deck = ghost.deck; }
  return Object.assign({}, ghost, {deck, pvpLevel: L, deckAtLevel1: ghost.deck}); }
function rarityComposeOf(rank, flag){ const k = typeof BramblewoodBudget !== 'undefined' && BramblewoodBudget.rarityCompose ? BramblewoodBudget.rarityCompose(rank, flag) : rank;
  if(!RARITY_DEFS.some(r=> r.key === k)){ const rd = RARITY_DEFS.find(r=> r.key === rank) || RARITY_DEFS[1]; RARITY_DEFS.push({key:k, label:`${RARITY_FLAG_LABEL[flag] || flag}-${rd.label}`, color:rd.color, special:true, as:rd.key, derived:true}); }
  return k; }
function roadStepCap(n, up, side){ return ROAD_RARITY_STEPS[Math.min(roadRarityStep(roadSkirmishCap(n, side)) + up, roadRarityStep(roadRevealedCap(n)))]; }
function displayTypesOf(d){ return archetypesOf(d).filter(a=> !TYPE_HIDDEN.has(a)); }
function rarityStops(key){ const r = rarityDef(key); return r.gradient || [r.color, r.color]; }
function keywordRegistry(){
  if(_kwReg && _kwReg.lang === kwLang()) return _kwReg;
  const list = [];
  STATUS_KEYWORDS.forEach(kw=> list.push({key:'st:' + kw.k, src: kw.re.source.replace(/^\\b\(|\)\\b$/g, ''), c: kw.c, cs: kw.cs, gloss: {name: kw.name, c: kw.c, text: kw.text}}));
  KEYWORD_RESOURCES.forEach(r=> list.push({key:'res:' + r.name, src: r.re, c: r.c, cs: r.cs, el: r.el}));
  Object.keys(SKILL_ELEMENT).forEach(k=>{ const p = (typeof SKILL_DEFS !== 'undefined' ? SKILL_DEFS : []).find(x=> x.key === k); if(!p || !p.label) return;
    [...new Set([p.label, i18nHtmlText(p.label)])].forEach(l=>{ const nb = /[^\x00-\x7f]/.test(l), one = !/\s/.test(l);
      list.push({key:'el:' + k, el: SKILL_ELEMENT[k], cs: true, nb, src: l.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s') + (one ? '(?=\\s+(?:\\d|N\\b|—))' : '(?:s)?')}); }); });
  KEYWORD_TERMS.forEach(t=> list.push({key:'term:' + t.name, src: t.re, cs: t.cs, gloss: t.text ? {name: t.name, text: t.text} : null}));
  const taken = new Set(list.map(x=> x.key.split(':')[1].toLowerCase()).concat(STATUS_KEYWORDS.map(k=> k.name.toLowerCase())));
  (typeof SKILL_DEFS !== 'undefined' ? SKILL_DEFS : typeof PASSIVE_DEFS !== 'undefined' ? PASSIVE_DEFS : []).forEach(p=>{ const l = String(p.label || '').trim(); if(p.reserved || l.length < 4 || taken.has(l.toLowerCase()) || (SKILL_ELEMENT[p.key] && /\s/.test(l))) return;     taken.add(l.toLowerCase());
    list.push({key:'skill:' + p.key, src: l.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s').replace(/&/g, '(?:&|&amp;)').replace(/'/g, "(?:'|&#39;|&#x27;|’)") + '(?:s)?', cs: true}); });
  list.sort((x, y)=> y.src.length - x.src.length);
  const re = new RegExp(list.map((x, i)=> `(?<k${i}>${x.nb ? x.src : `\\b(?:${x.src})\\b`})`).join('|'), 'gi');
  return (_kwReg = {list, re, lang: kwLang()});
}
function keywordizeHTML(html, seen){
  if(html == null) return '';
  const {list, re} = keywordRegistry();
  let skip = 0;
  return String(html).split(/(<[^>]+>)/).map(seg=>{
    if(!seg) return seg;
    if(seg[0] === '<'){ if(/^<b\b[^>]*class="[^"]*\bkw/.test(seg)) skip++; else if(skip && /^<\/b>/.test(seg)) skip--; return seg; }
    if(skip) return seg;
    seg = i18nHtmlText(seg);
    return seg.replace(re, (...args)=>{
      const groups = args[args.length - 1], m = args[0];
      const i = Object.keys(groups).findIndex(k=> groups[k] !== undefined); const kw = list[+Object.keys(groups)[i].slice(1)];
      if(!kw) return m;
      if(kw.cs && m[0] !== m[0].toUpperCase()) return m;
      if(seen && kw.gloss) seen.set(kw.key, kw.gloss);
      if(kw.el) return elMark(kw.el, m);
      const dk = kwGlossOf(kw.key) ? ` data-kw="${kw.key}"` : '';
      return kw.c ? `<b class="kw"${dk} style="--kw:${kw.c}">${m}</b>` : `<b class="kw kw-term"${dk}>${m}</b>`;
    });
  }).join('');
}
function kwPopShow(w){
  const g = kwGlossOf(w.dataset.kw); if(!g) return kwPopHide();
  if(!kwPopEl){ kwPopEl = document.createElement('div'); kwPopEl.id = 'kwPop'; kwPopEl.setAttribute('role', 'tooltip'); document.body.appendChild(kwPopEl); }
  kwPopFor = w; kwPopEl.textContent = '';
  const nm = document.createElement('b'); nm.textContent = g.name; if(g.c) nm.style.color = g.c; kwPopEl.append(nm, ' ' + g.text);
  const r = w.getBoundingClientRect(), pw = kwPopEl.offsetWidth, ph = kwPopEl.offsetHeight, vw = document.documentElement.clientWidth, vh = window.innerHeight;
  const left = Math.max(6, Math.min(vw - pw - 6, r.left + r.width / 2 - pw / 2)), below = r.bottom + 8 + ph < vh || r.top - 8 - ph < 0;
  kwPopEl.style.left = left + 'px'; kwPopEl.style.top = (below ? r.bottom + 8 : r.top - 8 - ph) + 'px';
  kwPopEl.style.transformOrigin = (r.left + r.width / 2 - left) + 'px ' + (below ? '0' : '100%');
  kwPopEl.classList.add('on');
}
function legendaryTagHTML(p){ return p && p.legendary ? ` <b class="kw kw-legendary" title="${escapeAttr(TX('ui.legendary-ability-desc'))}">${TX('ui.legendary-tag')}</b>` : ''; }
function engsk1208CarrionText(v, e){ const a = e && e.carrionDo && typeof e.carrionDo === 'object' && e.carrionDo.do ? e.carrionDo : null;
  return a ? TX('ui.sk-carrion-do', {action: (triggerDetailText(Object.assign({}, a, {on:'onAnyDeath'})) || a.do).replace(/\.$/, '')}) : TX('ui.sk-carrion', {n: numOr(v, 1)}); }
function skillTextVars(p, v, e){
  const vars = {}, T0 = TX, root = typeof window !== 'undefined' ? window : globalThis;
  root.TX = (k, o)=>{ if(o) Object.keys(o).forEach(x=>{ if(!(x in vars)) vars[x] = o[x]; }); return T0(k, o); };
  try{ skillText(p, v, e || {}); }catch(_){} finally{ root.TX = T0; }
  if(vars.n == null) vars.n = numOr(v, p.defaultValue != null ? p.defaultValue : 1);
  return vars;
}
function undiscoveredSkillsOf(d){ const e = d && d.effects; if(!e || (typeof adminModeEnabled !== 'undefined' && adminModeEnabled)) return []; const met = skillMetNow(); if(!met) return [];
  return Object.keys(e).filter(k=>{ if(!skillValOn(e[k]) || met.has(k) || UI18_NOT_SKILL.has(k)) return false; return plainSkillDefKeys().has(k); }); }
function plainSkillDefKeys(){ const n = SKILL_DEFS.length + PASSIVE_DEFS.length; if(plainDefMemo && plainDefMemo.n === n) return plainDefMemo.set;
  const set = new Set(); SKILL_DEFS.concat(PASSIVE_DEFS).forEach(p=>{ if(p && p.key && p.label && !p.retired && !p.get) set.add(p.key); }); plainDefMemo = {n, set}; return set; }
function cheat2State(){ const ls = cheat2Ls(); let st = null; try{ st = JSON.parse((ls && ls.getItem(CHEAT2_KEY)) || 'null'); }catch(e){}
  st = st && typeof st === 'object' ? st : {}; if(!st.seal || typeof st.seal !== 'object') st.seal = {}; if(!Array.isArray(st.flags)) st.flags = [];
  st.sent = +st.sent || 0; st.clock = +st.clock || 0; return st; }
function cheat2Seal(key, text){ const st = cheat2State(), h = cheat2Hash(text), a = Array.isArray(st.seal[key]) ? st.seal[key] : [];
  st.seal[key] = [h].concat(a.filter(x=> x !== h)).slice(0, 6); cheat2Put(st); }
function cheat2WalletIssues(w){ const out = []; if(!w || typeof w !== 'object') return out;
  Object.keys(CHEAT2_SANE).forEach(k=>{ if(w[k] == null) return; const v = Number(w[k]); if(!isFinite(v) || v < 0 || v > CHEAT2_SANE[k]) out.push(k); }); return out; }
function cheat2OnWalletSave(w, text, trusted){
  cheat2SealCheck();
  if(!trusted && !cheat2AdminOn()){
    const jump = cheat2GainIssues(cheat2Mem.last, w, cheat2Mem.granted); if(jump.length) cheat2Flag('currency-jump', {jump});
    const bad = cheat2WalletIssues(w); if(bad.length) cheat2Flag('wallet-impossible', {kinds: bad, w: cheat2WalletOf(w)});
  }
  cheat2Rebase(w);
  if(text != null) cheat2Seal(CHEAT2_SEALED[0], text);
}
function cheat2OnCopiesSave(copies, text){
  cheat2SealCheck();
  const big = Object.keys(copies || {}).filter(id=> Array.isArray(copies[id]) && copies[id].length > CHEAT2_COPIES_MAX);
  if(big.length && !cheat2AdminOn()) cheat2Flag('copies-impossible', {ids: big.slice(0, 10)});
  if(text != null) cheat2Seal(CHEAT2_SEALED[1], text);
}
function cheat2SoonReport(){ if(cheat2Mem.timer || typeof setTimeout !== 'function') return; cheat2Mem.timer = setTimeout(()=>{ cheat2Mem.timer = null; cheat2Report(); }, 20000); }
function standardDeckOk(){ return deckTotal(loadStandardDeck())===DECK_SIZE; }
function isCardHiddenForPlayer(d){
  if(d && d.cardType === 'spell' && SPELLS_SHELVED) return true;
  if(!d || d.hidden === false || d.isCastle || d.cardType === 'materia') return false;
  if((myCardCopies && (myCardCopies[d.id]||[]).length)) return false;
  if(myDiscoveredCardIds.has(d.id)) return false;
  if(myUnlockedCardIds && myUnlockedCardIds.has(d.id)) return false;
  return true;
}
function easterEggMaskDef(d){ return {id:'ee-mask', name:'???', icon:'🥚', cost:0, wait:0, attack:0, health:0, effects:{}, archetypes:[], species:[], rarity:d.rarity, flavor:'', locked:true}; }
function packIndexReset(){ packIdxCache = null; }
function packMapRange(t){ const p = PACK_SCHEDULE.find(x=> x.pack === t); return p ? [p.from, p.to] : [0, -1]; }
function packExtrasList(t){
  try{ if(typeof getShopPacks === 'function'){ const p = getShopPacks().find(x=> (+x.pool || 1) === t && Array.isArray(x.extras)); if(p) return p.extras.filter(x=> typeof x === 'string' && x); } }catch(e){}
  const l = (PACK_EXTRAS_BASE || {})[String(t)]; return Array.isArray(l) ? l.filter(x=> typeof x === 'string' && x) : [];
}
function rw3List(k){ return [...new Set([].concat((rw3State.r || {})[k] || [], (rw3State.f || {})[k] || []))]; }
function conquestNodeLabel(mapId, nodeKey){
  const f = findConquestNode(mapId, nodeKey);
  const mi = mapNumberOf(mapId);
  return f ? `${skirmishCode(mapId, nodeKey)} · Map ${mi} · ${f.map.name} — ${f.node.name}` : `${mapId} / ${nodeKey}`;
}
function mapBandStyle(n){ n = Math.max(0, n|0); const t = n <= 20 ? n/20 : Math.min(1, (n - 21)/19); const mix = Math.round(30 + 58*t);
  return `--band:${mapBandColour(n)}; --band-mix:${mix}%;${t > 0.72 ? ' --band-fg:#fbf3e4;' : ''}`; }
function c18StarPathSection(){ return {key:'starpath', order:[9992,0,0,''], label:TX('ui.c18-pill-starpath'), tip:TX('ui.c18-sec-starpath-tip')}; }
function packTierName(t){ const id = Object.keys(PACK_TIER_POOL).find(k=> PACK_TIER_POOL[k] === t); const p = id && SHOP_PACKS_DEFAULT.find(x=> x.id === id); return p ? p.name : null; }
function isHofVariant(d){ return !!(d && d.hallOfFame && (d.hallOfFame.variant==='classic' || d.hallOfFame.variant==='antique')); }
async function cloudWriteCardOverride(id, row){
  if(!cloudCardAdmin || !sbClient) return false;
  try{
    const at = nowIso(), { error } = await sbClient.from('card_overrides').upsert(Object.assign({id, updated_at: at, updated_by: cloudUserId}, row));
    if(error) throw error;
    cloudOverrideIds.add(id); ovrOnPage[id] = at; net1OvrCacheWrite([Object.assign({id, updated_at: at, data: null, deleted: false}, row)], 0, true);
    return true;
  }catch(e){
    showToast(TX('toast.couldn-t-publish-this-edit-saved', {v1: (e && e.message) || 'network error'}), 'error');
    return false;
  }
}
async function restoreCard(id){
  const tomb = liveTombstones[id];
  const snapshot = tomb && tomb.deletedSnapshot;
  if(!snapshot){ showToast(TX('dialog.couldn-t-find-what-this-card'), 'warn'); return; }
  if(!dbHandle){
    await cloudWriteCardOverride(id, {data:snapshot, deleted:false, deleted_snapshot:null});
    liveCards[id]=snapshot; delete liveDeletes[id]; delete liveTombstones[id];
    persistLocalCardOverlay();
    onCardsChanged();
    await logTxn({action:'restored', cardId:id, cardName:snapshot.name, icon:snapshot.icon, before:null, after:snapshot});
    return;
  }
  await dbHandle.collection('cards').doc(id).set(snapshot);
  await logTxn({action:'restored', cardId:id, cardName:snapshot.name, icon:snapshot.icon, before:null, after:snapshot});
}
function ambienceFx(mapId, o){
  o = o || {}; const k = (typeof BramblewoodShaders!=='undefined' && BramblewoodShaders.MAP_KIND) ? BramblewoodShaders.MAP_KIND[mapId] : null;
  return {rain: !!o.rain, storm: !!o.sandstorm, glass: !!o.glass, sand: !o.rain && (AMB_SAND_BIOMES.has(MAP_BIOME_OF[mapId]) || !!o.sandstorm),
    rumble: AMB_RUMBLE_KINDS.has(k) || mapId === 'm22', fog: !!o.fog || MISTY_MAPS.has(mapId)};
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
function ui32CounterRows(c){
  if(!c) return []; const out = [], N = k=> Number(c[k]) || 0;
  const add = (ico, n, tip)=>{ if(n > 0 && tip) out.push(`<div class="ui32-ctr"><b class="kw kw-term">${ico} ${n}</b>: ${escapeHtml(tip)}</div>`); };
  if(N('water') > 0) out.push(`<div class="ui32-ctr"><b class="kw kw-term">💧</b>: ${escapeHtml(TX('ui.eng20-water-tip'))}</div>`);
  add('🔥', N('burn'), TX('ui.eng20-burn-tip', {n: N('burn')}));
  add('⏩', N('ffCounters'), TX('ui.eng23-ff-tip', {n: N('ffCounters')}));
  add('🎨', N('creativity'), creativityTip(N('creativity')));
  add('📿', N('prayerTokens'), prayerTokenTip(N('prayerTokens')));
  add('📯', N('inspTokens'), TX('ui.eng21-insp-tip', {n: N('inspTokens'), atk: c.inspired != null ? c.inspired : N('inspTokens')}));
  add('😨', N('dauntN'), TX('ui.en8-daunt-badge', {n: N('dauntN')}));
  add('🪟', N('brittle'), TX('ui.brittle-tip', {n: N('brittle')}));
  add('🗻', N('hardened'), TX('ui.focus2-hardened-tip', {n: N('hardened')})); add('💪', N('emboldened'), TX('ui.focus2-emboldened-tip', {n: N('emboldened')}));
  { const e = ((getCardDefs()[c.defId] || {}).effects) || {};
    add('🫐', sk2Val(c, 'sk2Berries'), TX('ui.sk2-berries-tip', {n: sk2Val(c, 'sk2Berries'), b: SK2_UI.foragingBerries}));
    add('🦝', sk2Val(c, 'sk2Scavenge'), TX('ui.sk2-scavenge-tip', {n: sk2Val(c, 'sk2Scavenge'), m: sk2ScavengeEvery(e)}));
    add('🏚️', sk2Val(c, 'sk2Salvage'), TX('ui.sk2-salvage-tip', {n: sk2Val(c, 'sk2Salvage'), m: sk2SalvageEvery(e)})); }
  { const a = N('sk1Atk'); if(a > 0) add('🔗', a, TX('ui.aura-formation-tip', {n: a})); else if(a < 0) add('🏝️', -a, TX('ui.aura-isolation-tip', {n: -a})); }
  add('🌵', N('thornsBonus'), TX('ui.ui32-ctr-thorns', {n: N('thornsBonus')}));
  return out;
}
function uiStickyAll(){ try{ const o = JSON.parse(localStorage.getItem(UI_FILTERS_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; }catch(e){ return {}; } }
function cardSeriesOf(d){
  if(!d) return '';
  if(d.series != null && d.series !== '') return /^\d+$/.test(String(d.series)) ? 'series' + d.series : String(d.series);
  if(isFactionPoolDef(d)) return 'factions';
  if(d.token || d.hero || d.test || d.cardType === 'materia' || isEasterEgg(d) || isUnattainable(d)) return '';
  return cardObtainMap(d) <= 40 ? 'series0' : '';
}
function fxLevel(){ return ui27Away() ? 'none' : fxLevelShown(); }
function fxExplicit(){ try{ return FX_ORDER.includes(localStorage.getItem(FX_KEY)); }catch(e){ return false; } }
function fxAtLeast(l){ return FX_ORDER.indexOf(fxLevel()) >= FX_ORDER.indexOf(l); }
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
function wireCodexIconBar(body){
  const $ = id=> document.getElementById(id), lab = id=>{ const e = $(id); return e && e.closest('label'); };
  const n = ()=> codexNavIds.length;
  requestAnimationFrame(()=>{ const l = document.querySelector('.cx-ladder'); if(l) l.classList.toggle('has-more', l.scrollWidth > l.clientWidth + 2); });
  wireIconBar(body, {
    sort: ()=> filterSheet({title: TX('ui.uiux1b-sort'), n: n(), sections: [{nodes: [$('cxSort'), $('cxSortDir')]}]}),
    filters: ()=> { try{ track('filter_used', {screen: 'codex'}); }catch(e){} filterSheet({title: TX('ui.uiux1b-filters'), n: n(), onClear: codexClearFilters, sections: [
      {nodes: [$('cxArch'), $('cxAnimal'), $('cxPhylum'), $('cxRarity'), $('cxSeries'), $('cxSub'), $('cxMechLine')]},
      {nodes: [document.querySelector('#cxKindRow .ux-kind-chips')], cls: 'fs-kinds'}, {nodes: [$('cxSkillBtn'), $('cxSkillPanel')]}]}); },
    overflow: ()=> filterSheet({title: TX('ui.uiux1a-more'), n: n(), sections: [{nodes: [document.querySelector('#cxKindRow .ux-cx-level'), $('cxSeparate'), $('cxGroupBy'), lab('cxShowUnseen'), lab('cxFlatById'), $('cxViewMode'), lab('cxShowTest')]}]})
  });
  body.querySelectorAll('[data-rung]').forEach(b=> b.addEventListener('click', ()=>{
    codexFilter.rarity = codexFilter.rarity === b.dataset.rung ? '' : b.dataset.rung; const sel = $('cxRarity'); if(sel){ sel.value = codexFilter.rarity; u4MarkSelect(sel); }
    codexFilterBadge(); renderCodexGrid(); }));
}
function wireCodexKindRow(){
  const row = document.getElementById('cxKindRow'); if(!row) return;
  { const chips = row.querySelector('.ux-kind-chips'), on = row.querySelector('.ux-kind.on'); if(chips && on && on !== chips.firstElementChild   && on.offsetLeft + on.offsetWidth > chips.clientWidth) chips.scrollLeft = on.offsetLeft - 8; }
  row.querySelectorAll('[data-cxkind]').forEach(b=> b.addEventListener('click', ()=>{
    const k = b.dataset.cxkind;
    if(k === 'bramble'){ bwSheetClose(); codexSubTab = 'brambles'; renderCodex(); try{ codexPageTurn('fwd'); }catch(e){} return; }
    codexFilter.kind = k; document.querySelectorAll('[data-cxkind]').forEach(x=>{ const on = x.dataset.cxkind === k; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    renderCodexGrid(); }));
  row.querySelectorAll('[data-cxlevel]').forEach(b=> b.addEventListener('click', ()=>{
    const v = setCodexLevelMode(b.dataset.cxlevel); document.querySelectorAll('[data-cxlevel]').forEach(x=>{ const on = x.dataset.cxlevel === v; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    renderCodexGrid(true); }));
}
function wireCodexGrid(groupIds){
  const fresh = sel=> [...document.querySelectorAll('#codexGrid ' + sel)].filter(el=>{ if(el._cxw) return false; el._cxw = 1; return true; });
  fresh('.cx-edit-rewards').forEach(b=> b.addEventListener('click', e=>{ e.stopPropagation(); openNodeRewardsEditor(b.getAttribute('data-map'), b.getAttribute('data-node')); }));
  fresh('[data-cxpage]').forEach(b=> b.addEventListener('click', ()=>{ codexPage = +b.dataset.cxpage; renderCodexGrid(true); const g = document.getElementById('codexToolbar'); if(g) g.scrollIntoView({block:'start', behavior: reducedMotion() ? 'auto' : 'smooth'}); }));
  fresh('[data-getall]').forEach(b=> b.addEventListener('click', ()=>{ const list = groupIds[b.dataset.getall] || []; let n = 0; list.forEach(id=>{ try{ unlockCardForPlayer(id, 'admin'); n++; }catch(e){} }); noteSighted(list); showToast(TX('toast.card-added-to-your-collection', {n, s: n===1?'':'s'}), 'ok'); renderCodexGrid(true); }));
  fresh('.codexShopLink').forEach(shopLink=> shopLink.addEventListener('click', (e)=>{ e.preventDefault(); e.stopPropagation(); switchTab('shop'); }));
}
function cardBR(id, d){ try{ return Math.round(ratingWeightOf(d) * ratingLevelFactor(getCardLevel(id)) * 10) / 10; }catch(e){ return 0; } }
function cfDirLabel(dir){ return dir === 'asc' ? '↑ ' + TX('ui.tx-low-high') : '↓ ' + TX('ui.tx-high-low'); }
function fightDefIdsOf(m){
  const defs = getCardDefs(), ids = new Set();
  const add = id=>{
    if(!id || typeof id !== 'string' || ids.has(id) || !defs[id]) return; ids.add(id);
    const d = defs[id], e = d.effects || {};
    const sp = v=> Array.isArray(v) ? v[0] : (v && typeof v === 'object' ? (v.defId || v.card) : (typeof v === 'string' ? v : null));
    add(sp(e.onDeathSpawn)); add(sp(e.onAttackedSpawn)); add(sp(e.onSpawnSpawn)); add(d.hatchInto); add(d.derivedFrom);
    (Array.isArray(e.triggers) ? e.triggers : []).forEach(t=>{ if(t){ add(t.defId); add(t.card); add(t.spawnDefId); } });
  };
  [1, 2].forEach(p=>{ const pl = m.players && m.players[p]; if(!pl) return;
    const cards = [...(pl.deck||[]), ...(pl.hand||[]), ...(pl.graveyard||[]), ...['left','center','right'].flatMap(l=> (pl.row && pl.row[l]) || [])];
    cards.forEach(x=> add(typeof x === 'string' ? x : x && x.defId));
    if(pl.castleSpawn && pl.castleSpawn.defId) add(pl.castleSpawn.defId); });
  if(m.leaderDefId) add(m.leaderDefId);
  return ids;
}
function raidGroundOf(m){
  const def = m && (m.raidDef || m.raidBoss) || {}; if(def.ground && MAP_BATTLEFIELD_CLASS[def.ground]) return def.ground;
  const id = String(def.id || '').split(':')[0]; if(RAID_GROUND[id]) return RAID_GROUND[id];
  const t = (id + ' ' + (def.name || '')).toLowerCase();
  return /sea|ocean|drown|orca|kraken|deep|tide|reef|whale/.test(t) ? 'mabyss' : /frost|ice|glaci|snow/.test(t) ? 'm6' : /cave|troll/.test(t) ? 'm4' : /fire|ember|magma|phoenix/.test(t) ? 'm11' : 'mabyss';
}
function art19Css(){
  if(document.getElementById('art19Css')) return;
  const bf = [...ART19_BF].flatMap(id=> [`.battlefield.bf19-${id}{--bf-art:url(${artUrl('battlefields/' + id)})}`].concat(Array.from({length: ART19_BF_ALT[id] || 0}, (_, k)=> `.battlefield.bf19-${id}-${k + 2}{--bf-art:url(${artUrl('battlefields/' + id + '-' + (k + 2))})}`)));
  const gr = [...ART19_BF].filter(id=> ART_V['grounds/' + id] || TENT_FLOOR.has(id)).map(id=> `.battlefield.bfg-${id}{--bf-ground:url(${TENT_FLOOR.has(id) ? artUrl('tentative/floor-' + id) : artUrl('grounds/' + id)})}`);
  const fr = [...new Set(Object.values(ART19_FRAME))].map(f=> `.battlefield.bff-${f}{--bf-frame:url(${artUrl('boardframes/' + f)})}`);
  const s = document.createElement('style'); s.id = 'art19Css'; s.textContent = bf.concat(fr, gr).join('\n'); document.head.appendChild(s);
}
function ownDefOf(d){ return d && d.derivedFrom && (d.granted || String(d.id).includes('~dv')) ? getCardDefs()[d.derivedFrom] || d : d; }
function liveArmorOf(c){ const m = matchState; try{ return m && m.engine && m.engine.armorNow && c ? m.engine.armorNow(c, m.players) : null; }catch(e){ return null; } }
function eng28PipTip(k, v, e, num){ const p = skillDefOf(k); if(!p || !p.label) return ''; try{ return p.label + (num !== '' ? ' ' + num : '') + ': ' + skillText(p, v, e); }catch(_){ return p.label; } }
function pips4Eng(m, f){ try{ const e = m.engine; return !(e && e.fieldActive) || !!f(e); }catch(err){ return true; } }
function cp1Out(k, r){ const sd = (typeof skillDefOf === 'function' && skillDefOf(k)) || {}, skill = sd.label || k;
  return {on: r.on, inl: r.on || !r.left ? undefined : '\u2212' + r.left, tip: r.on ? TX('ui.countpip1-on', {skill}) : TX('ui.countpip1-tip', {skill, n: r.left, what: TX('ui.countpip1-w-' + k)})}; }
function skillFirstMaps(){
  let sig = ''; try{ sig = Object.keys(liveCards).length + ':' + Object.keys(liveDeletes).length; }catch(e){}
  if(skillFirstMapMemo && skillFirstMapMemo.sig === sig) return skillFirstMapMemo.map;
  const out = {};
  try{ const src = Object.assign({}, CARD_DEFS_BASELINE, liveCards); Object.keys(liveDeletes || {}).forEach(id=>{ delete src[id]; });
    Object.values(src).forEach(d=>{ if(!d || d.token || d.test || d.hero || d.hallOfFame || isUnattainable(d)) return; const e = d.effects || {}; let om = null;
      Object.keys(e).forEach(k=>{ if(k === 'triggers' || !skillValOn(e[k])) return; if(om == null) om = cardObtainMap(d); if(out[k] == null || om < out[k]) out[k] = om; }); }); }catch(e){}
  skillFirstMapMemo = {sig, map: out}; return out;
}
function mapFocusKeys(n){ const c = mapFocusCfg && mapFocusCfg[n]; return (Array.isArray(c) ? c : MAP_FOCUS_SKILLS[n] || []).slice(0, 3); }
function cxSideClose(now){
  if(!cxSide) return; const {el, key} = cxSide; cxSide = null;
  document.documentElement.classList.remove('cx-side-open');
  el.classList.remove('sd-ov'); el.inert = true;
  if(now === true || cxSideStill()) el.remove(); else setTimeout(()=> el.remove(), 270);
  cxSideMark();
  if(now !== true) cxSideRelayout(key);
}
function bookTurn(dir){
  const S = codexBookState, book = document.getElementById('bkBook'); if(!S || !book || !S.pages) return;
  if(dir === 'first' || dir === 'last'){ bookGo(dir === 'first' ? 0 : S.pages.length - 1); return; }
  dir = +dir; const next = skillBookPage + dir * S.L.pages; if(next < 0 || next >= S.pages.length) return;
  codexLeafTurn(book, dir, ()=>{ skillBookPage = next; bookDraw(); });
}
function resolveLazyOrigin(o){
  if(!o || o.lazyFrom == null || o.x != null) return o;
  const el = boardCardEl(o.lazyFrom), r = el && el.getBoundingClientRect(); if(!r || !r.width) return null;
  return Object.assign({}, o, {x: r.left + r.width/2, y: r.top + r.height/2});
}
function skillRowHTML(){ return ensureGroup("admin").then(()=> skillRowHTML.apply(this, arguments)); }
function achvRewardKinds(def){ return Object.keys(def.reward).concat(ui36AchvCardCount(def) ? ['cards'] : [], cos2AchvChipsHTML(def.id) ? ['cosmetics'] : []); }
function achvRewardName(kind){ return kind === 'cards' || kind === 'cosmetics' ? TX('ui.achv2-' + kind) : _t((CURRENCY_META[kind] || {}).label || kind); }
function cloudPendingChanged(){ try{ ui12RefreshFrontLock(); }catch(e){} }
function showToast(message, kind, held){
  if(!/error|warn/.test(kind || '') && (held || 0) < 8 && document.querySelector('.coach-tip')){ setTimeout(()=> showToast(message, kind, (held || 0) + 1), 1200); return; }
  let host = document.getElementById('toastHost');
  if(!host){ host = document.createElement('div'); host.id = 'toastHost'; host.className = 'toast-host'; document.body.appendChild(host); }
  host.classList.toggle('at-top', !!document.querySelector('.winloss-overlay'));
  const t = document.createElement('div');
  t.className = 'toast' + (kind ? ' toast-'+kind : '');
  t.setAttribute('role', 'status');
  t.textContent = message;
  const cap = innerWidth <= 560 ? 1 : 4, urgent = el=> /toast-(error|warn)/.test(el.className), isUrgent = kind === 'error' || kind === 'warn';
  if(!isUrgent && host.children.length >= cap && cap === 1 && urgent(host.firstElementChild)){ setTimeout(()=> showToast(message, kind), 1200); return; }
  while(host.children.length >= cap){ const v = [...host.children].find(c=> !urgent(c)) || host.firstElementChild; v.remove(); }
  host.appendChild(t);
  try{ fxHook('toast', t, message, kind); }catch(e){}
  requestAnimationFrame(()=> t.classList.add('show')); stackSync();
  setTimeout(()=>{ t.classList.remove('show'); setTimeout(()=>{ t.remove(); stackSync(); }, 400); }, 4500);
}
async function initCloudSync(){
  let oauthReturning = false, oauthError = null;
  try{
    const both = (location.hash||'').replace(/^#/,'&') + '&' + (location.search||'').replace(/^\?/,'');
    oauthReturning = /(^|&)(access_token|code)=/.test(both);
    const m = both.match(/(?:^|&)error_description=([^&]*)/) || both.match(/(?:^|&)error=([^&]*)/);
    if(m) oauthError = decodeURIComponent(m[1].replace(/\+/g,' '));
  }catch(e){}
  try{
    if(!BW.server || typeof supabase === 'undefined' || !supabase.createClient){ setCloudPill(false, 'cloud SDK failed to load'); return; }
    sbClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {global: {fetch: (...a)=> ui17CountingFetch(...a)}});
    const overridesLoaded = loadCloudCardOverrides();
    let initSettled = false;
    sbClient.auth.onAuthStateChange((event, session)=>{
      if(!initSettled) return;
      if(event==='SIGNED_IN' && session && session.user && !session.user.is_anonymous && session.user.id!==cloudUserId){
        applySessionIdentity(session.user).then(()=>{ cloudReady = true; setCloudPill(true, 'Cloud sync active'); refreshAuthGateUI(); refreshCloudCardAdmin(); socialInit(); fix3AfterSignIn(); });
      } else if(event==='SIGNED_OUT'){
        resetCloudIdentity(); refreshAuthGateUI();
      }
    });
    const { data: sessionData } = await sbClient.auth.getSession();
    let session = sessionData && sessionData.session;
    if(!session){
      const skipAnon = cloudAnonRefusedRecently();
      const { data, error } = skipAnon ? {data: null, error: {message: 'anonymous sign-in refused recently'}} : await sbClient.auth.signInAnonymously();
      if(!skipAnon && error && (error.status === 422 || error.code === 'anonymous_provider_disabled')){ try{ localStorage.setItem(CLOUD_ANON_REFUSED_KEY, String(Date.now())); }catch(e){} }
      if(error || !data || !data.user){
        cloudAnonUnavailable = true;
        cloudReady = true;
        setCloudPill(true, 'Playing as guest — progress saved on this device');
      } else {
        await applySessionIdentity(data.user);
        cloudReady = true;
      }
    } else {
      await applySessionIdentity(session.user);
      cloudReady = true;
    }
    initSettled = true;
    await overridesLoaded;
    refreshCloudCardAdmin();
    socialInit();
    setCloudPill(true, isSignedIn() ? 'Cloud sync active' : 'Playing as guest — sign in to sync');
    refreshAuthGateUI();
  } catch(e){
    setCloudPill(false, 'cloud sync unavailable');
  } finally {
    if(oauthReturning || oauthError){
      try{ history.replaceState(null, '', location.pathname); }catch(e){}
      if(isSignedIn()){ showToast(TX('toast.signed-in-as-your-progress-now', {v1: cloudUserLabel || cloudUserEmail || 'your Google account'}), 'ok'); fix3AfterSignIn(); }
      else showToast(TX('toast.google-sign-in-didn-t-complete', {v1: oauthError ? ': '+oauthError : ''}), 'error');
    }
    ui12CloudInitDone = true;
    if(ui12OauthReturning) cloudAuthBusyAdd(-1); else cloudPendingChanged();
    if(ui12OauthReturning && isSignedIn()) try{ ui12EnterAfterSignIn(); }catch(e){}
  }
}
function walletMine(cur, uid, load){
  const rec = walletRec(uid); if(!rec || rec.no) return false;
  if(load){ let t = null; try{ t = localStorage.getItem(WALLET_TEXT_KEY); }catch(e){} if(!t || rec.t !== t) return false; }
  const at = walletAt(cur.updated_at), k = at && [{at: rec.at, w: rec.b}].concat(rec.s).find(x=> walletAt(x.at) === at);
  return !!k && walletSame(k.w, cur);
}
function walletKnow(cur, uid){ const rec = walletRec(uid); walletSeenAt = Date.now(); walletPut({uid, at: cur.updated_at, b: walletRow(cur), s: rec && walletAt(rec.at) === walletAt(cur.updated_at) ? rec.s : [], g: rec ? walletLeft(rec.g, rec.b, cur) : null, t: rec ? rec.t : null}); }
function cloudShardsColumnMissing(error){ return !!error && (/raid_shards/i.test(error.message || '') || error.code === 'PGRST204' || error.code === '42703'); }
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
function deckStable(v){ if(Array.isArray(v)) return '[' + v.map(deckStable).join(',') + ']'; if(v && typeof v === 'object') return '{' + Object.keys(v).sort().map(k=> JSON.stringify(k) + ':' + deckStable(v[k])).join(',') + '}'; return JSON.stringify(v === undefined ? null : v); }
function cloudPushRating(){
  if(!sbClient || !isSignedIn() || !cloudSyncSettled()) return;
  return sbClient.from('profiles').update({ rating: myRating }).eq('id', cloudUserId).then(()=>{}, ()=>{});
}
async function cloudSignInWithGoogle(){
  if(!sbClient) throw new Error('Cloud sync is not available right now.');
  fix3RememberAuthReturn();
  const { error } = await sbClient.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.href.split('#')[0] } });
  if(error) throw error;
}
function refreshAuthGateUI(){
  refreshAccountUI();
  if(currentTab==='profile') renderProfile();
  if(currentTab==='shop') renderShop();
  if(currentTab==='play' && playSubTab==='raid' && !matchState && document.getElementById('playSubBody')) renderRaidSubTab(document.getElementById('playSubBody'));
}
function msUntilNextEnergyTick(){
  const s = settleEnergy();
  if(s.current >= energyMax()) return null;
  return Math.max(0, ENERGY_REGEN_MS - (Date.now() - s.lastRegenAt));
}
function formatRaidPointCountdown(ms){
  const totalMin = Math.ceil(ms/60000);
  const h = Math.floor(totalMin/60), m = totalMin%60;
  return h>0 ? `${h}h ${m}m` : `${m}m`;
}
function spendRaidPoint(cost){
  const RM = raidTicketModel(); settleRaidPoints();
  if(!RM){ if(myCurrencies.raidPoints < cost) return false; myCurrencies.raidPoints -= cost; saveCurrencies(); return true; }
  const s = RM.spendTickets(raidTicketBox(), cost, Date.now(), {cap: RAID_POINTS_MAX, regenMs: RAID_POINTS_REGEN_MS});
  if(!s) return false;
  storeRaidTicketBox(s);
  return true;
}
function statsBeyondLevel(d, L){
  const cap = cardMaxLevel(d) === 10 ? 11 : cardMaxLevel(d); L = L|0;
  if(L <= cap) return statsAtLevel(d, L);
  let from = cap, st = statsAtLevel(d, cap);
  for(let l = L; l > cap; l--){ const ov = d.levelStats && (d.levelStats[l] || d.levelStats[String(l)]); if(ov){ from = l; st = {attack: ov.attack != null ? ov.attack : st.attack, health: ov.health != null ? ov.health : st.health}; break; } }
  st = Object.assign({}, st);
  for(let l = from + 1; l <= L; l++){ const atk = st.attack != null && (st.health == null || hashStr(`${d.id}:lv${l}`) % 2 === 0); if(atk) st.attack += 1; else if(st.health != null) st.health += 1; }
  return st;
}
function saveHatchlings(){ try{ localStorage.setItem('bramblewood_hatchlings_v1', JSON.stringify([...hatchlingIds()])); }catch(e){} try{ invalidateCardDefs(); }catch(e){} }
function saveUnlockedCardIds(skipCloudPush){ try{ invalidateCardDefs(); }catch(e){} try{ localStorage.setItem('bramblewood_arena_unlocked', JSON.stringify(Array.from(myUnlockedCardIds))); }catch(e){} if(!skipCloudPush) cloudPushCardLevels(); }
function leaderLessonScript(d, sawRule){
  const rar = ({heroic:'Heroic', unique:'Unique', questunique:'Quest-Unique', legendary:'Legendary', mythic:'Mythic', ancient:'Ancient'})[d.rarity];
  return {lines:[
    ...(sawRule ? [] : [{who:'traveller', text:LEADER_RULE_TEXT}]),
    {who:'traveller', text: sawRule ? TX('tutorial.remember-the-leader-slot-is-this', {v1: d.name || TX('tutorial.your-new-card'), v2: rar || 'a leader'}) : TX('tutorial.is-this-one-can-be-your', {v1: d.name || TX('tutorial.your-new-card'), v2: rar || 'a leader'})},
    ...(d.id ? [{who:d.id, text:TX('tutorial.put-me-in-the-slot-and')}] : []),
    {who:'traveller', text:TX('tutorial.a-leader-waits-beside-the-board'), options:[{label:'Show me.', goto:'go', act:'tab:deck'}, {label:'Later.', goto:'go'}], silent:'go'},
    {label:'go', who:'traveller', text:TX('tutorial.mind-you-i-am-still-the')},
  ]};
}
function saveLockedReceivedCardIds(){ try{ localStorage.setItem('bramblewood_arena_locked_received', JSON.stringify(Array.from(myLockedReceivedCardIds))); }catch(e){} }
function saveCardCopies(){ try{ invalidateCardDefs(); }catch(e){} let t = null; try{ if(copiesOtherTab()) localStorage.removeItem(SYNC2_BASE_KEY + ':' + cloudUserId); }catch(e){}
  try{ const s = JSON.stringify(myCardCopies); localStorage.setItem('bramblewood_arena_card_copies', s); t = s; copiesSavedText = s; localStorage.setItem(CARD_DUPS_LIFETIME_KEY, JSON.stringify(myCardDupsLifetime)); }catch(e){}
  try{ if(typeof cheat2OnCopiesSave === 'function') cheat2OnCopiesSave(myCardCopies, t); }catch(e){}
  soonCheckMilestones(); }
function ownsShiny(id){ return (myCardCopies[id]||[]).some(c=> c && c.shiny); }
function deckCopyEntries(id, n){
  copyModelOn(); copyModelSync(id); const a = myCardCopies[id] || [], o = copyOrder(id), out = [], gemOf = c=>{ try{ return socketGemOfCopy(id, c); }catch(e){ return null; } };
  let picks = []; try{ picks = typeof deckCopyPicks === 'function' ? deckCopyPicks(id) : []; }catch(e){ picks = []; }
  if(picks.length){ deckCopyUidsFor(id, n).forEach(u=>{ const c = a.find(x=> x && x.uid === u); out.push(c ? {L: copyLevel(id, c), gem: gemOf(c)} : {L: copyBaseLevelOf(id), gem: null}); }); }
  else for(let k = 0; k < n && k < o.length; k++) out.push({L: copyLevel(id, a[o[k]]), gem: gemOf(a[o[k]])});
  while(out.length < n) out.push({L: copyBaseLevelOf(id), gem: null});
  return out.map((x, i)=> [x, i]).sort((x, y)=> y[0].L - x[0].L || x[1] - y[1]).map(x=> x[0]);
}
function copyTreatmentBonus(d, copy){
  let b = 0; copy = copy || {};
  if(copy.foil){ const f = copy.finish && copy.finish !== 'auto' ? copy.finish : ((holoClass(d).match(/holo-(\w+)/) || [])[1] || 'rainbow'); b += FINISH_BONUS[f] || 1; }
  if(copy.shiny) b += 1;
  if(copy.skin) b += 1;
  if(d && d.artExtended) b += 1;
  return b;
}
function testRulesStored(){ try{ return JSON.parse(localStorage.getItem('bramblewood_test_rules_v1') || '{}') || {}; }catch(e){ return {}; } }
function testRulesPanelHTML(){ return ensureGroup("admin").then(()=> testRulesPanelHTML.apply(this, arguments)); }
function isBaseLevelCapped(d){ if(!d || d.hero || d.token) return false; const r = d.rarity || ''; return r === 'starter' || !!d.basic || !!d.tutorial || cardSourceOf(d).kind === 'base'; }
function forgeTierFor(defId, toLevel){
  if(adminModeEnabled) return 0;
  const d = getCardDefs()[defId] || {}, band = RARITY_TIER_BANDS.indexOf(d.rarity || 'common');
  const need = FORGE_TIERS.find(x=> x.cap >= Math.min(10, toLevel) && RARITY_TIER_BANDS.indexOf(x.upTo) >= band);
  return need && need.tier > forgeTier() ? need.tier : 0;
}
function saveMyLeader(){ if(deckDraftActive()) return markDeckDirty(); try{ if(myLeaderId) localStorage.setItem('bramblewood_arena_leader', myLeaderId); else localStorage.removeItem('bramblewood_arena_leader'); }catch(e){} if(typeof syncActiveDeckFromGlobals==='function') syncActiveDeckFromGlobals(); }
function rollCastleDrop(mapId, node){
  const map = CONQUEST_MAPS.find(m=> m.id === mapId); if(!map || !node) return null;
  const home = map.sub ? map.parent : map.id, k = baseKind(node.kind || 'skirmish');
  if(Math.random() >= (CASTLE_DROP_CHANCE[k] || 0)) return null;
  const owned = ownedDropCastles(), pool = Object.values(CHARACTER_DEFS).filter(ch=> ch && ch.drop && ch.drop.map === home); if(!pool.length) return null;
  const fresh = pool.filter(ch=> !owned.has(ch.id)), pick = (fresh.length ? fresh : pool)[Math.floor(Math.random() * (fresh.length || pool.length))];
  return {id: pick.id, kind: grantDropCastle(pick.id)};
}
function refreshDeckHeroBanner(){
  const el = document.getElementById('deckHeroBanner');
  if(!el) return;
  el.outerHTML = deckHeroBannerHTML();
  wireDeckTop();
}
function characterPickerHTML(){
  return `<div class="char-picker">${Object.values(CHARACTER_DEFS).map(ch=>`
    <div class="char-card ${ch.id===myCharacterId?'selected':''}" data-charid="${ch.id}">
      ${cardTileHTML(ch, {isCastle:true, magnetic:true, extraClass:'castle-picker-tile'})}
      <div class="desc">${characterDescHTML(ch)}</div>
    </div>`).join('')}</div>`;
}
function deckAttachDeviceLeaderOnce(){
  let done = false; try{ done = localStorage.getItem(DECK_LEADER_ATTACH_KEY) === '1'; }catch(e){}
  if(done) return false;
  const d = getActiveDeck(); let changed = false;
  if(d){
    if(myLeaderId && (d.leaderId || null) !== myLeaderId){ d.leaderId = myLeaderId; changed = true; }
    if(myCharacterId && (d.characterId || null) !== myCharacterId){ d.characterId = myCharacterId; changed = true; }
  }
  try{ localStorage.setItem(DECK_LEADER_ATTACH_KEY, '1'); }catch(e){}
  if(changed){ try{ saveMyDecks(); }catch(e){} }
  return changed;
}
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
function deckSlotPanelHTML(where){
  const n = deckSlotsOwned(), used = myDecks.length, st = nextDeckSlotStep(), gate = deckSlotMapGate(st);
  if(where === 'camp' && !st) return '';
  const pips = Array.from({length: Math.max(n, DECK_SLOT_STEPS[DECK_SLOT_STEPS.length - 1].slot)}, (_, i)=> `<i class="${i < used ? 'is-used' : i < n ? 'on' : ''}"></i>`).join('');
  return `<section class="deck-slot-panel ${where === 'camp' ? 'is-camp' : ''}" id="${where === 'camp' ? 'campDeckSlots' : 'tavernDeckSlots'}" aria-label="${escapeAttr(TX('ui.ui4-slots-title'))}">
    <h3>🗂 ${escapeHtml(TX('ui.ui4-slots-title'))} <b>${used}/${n}</b></h3>${where === 'camp' && st && !gate ? neWalletHTML(['dust', 'gold']) : ''  }
    <div class="wp-stam-row"><span class="wp-stam-pips ds-slot-pips" role="img" ${where === 'camp' ? 'hidden' : ''} aria-label="${escapeAttr(TX('ui.ui4-slots-aria', {used, n}))}">${pips}</span>
    ${!st ? `<small>${escapeHtml(TX('ui.ui4-slots-full'))}</small>` : gate ? `<small>${escapeHtml(TX('ui.ui4-slots-gate', {slot: st.slot, map: gate}))}</small>`
      : `<button type="button" class="btn small" data-deck-slot-buy="${where}" ${deckSlotAffordable(st) ? '' : 'aria-disabled="true"'}>${escapeHtml(TX('ui.ui4-slots-buy', {slot: st.slot}))}${btnCostHTML(st.cost)}</button>`}</div></section>`;
}
function neEmptySlotsHTML(){
  const free = adminModeEnabled ? 1 : Math.max(0, deckSlotsOwned() - myDecks.length); if(!free) return '';
  return Array.from({length: free}, (_, i)=> `<button type="button" class="dmp-btn ne-slot ${neSlotJustOpened && i === free - 1 ? 'is-new' : ''}" data-ne-slot="1" aria-label="${escapeAttr(TX('ui.ne-slot-empty'))}"><span class="ne-slot-case" aria-hidden="true"><i class="ne-slot-stitch"></i><span class="ne-slot-clasp"></span></span><span class="ne-slot-txt"><b>${escapeHtml(TX('ui.ne-slot-empty'))}</b><small>${escapeHtml(TX('ui.ne-slot-tap'))}</small></span></button>`).join('');
}
function deckSlotDenied(btn){
  if(deckSlotFree()) return false;
  try{ if(btn) denyShake(btn); }catch(e){}
  { const n = deckSlotsOwned(); showToast(n === 1 ? TX('toast.ui4-slot-needed-1') : TX('toast.ui4-slot-needed', {n}), 'warn'); }
  const p = document.getElementById('campDeckSlots'); if(p){ p.classList.remove('is-ping'); void p.offsetWidth; p.classList.add('is-ping'); try{ p.scrollIntoView({block:'nearest', behavior: reducedMotion() ? 'auto' : 'smooth'}); }catch(e){} }
  return true;
}
function deleteDeck(id){
  if(myDecks.length<=1) return false;
  const idx = myDecks.findIndex(x=>x.id===id);
  if(idx<0) return false;
  myDecks.splice(idx,1);
  try{ deckSyncTomb(id); }catch(e){}
  saveMyDecks();
  if(mainDeckId===id) setMainDeck(myDecks[0].id);
  if(activeDeckId===id) switchActiveDeck(mainDeckId || myDecks[0].id);
  return true;
}
function heroXpBarHTML(h){
  const st = heroXpState(h); if(st.max) return '';
  const s = st.sec, f = st.fill, pct = (n, of)=> of > 0 ? Math.max(0, Math.min(100, n / of * 100)).toFixed(1) : '0', r = n=> Math.floor(n + 1e-9);
  const rule = TX('ui.sx-xp-rule', {n: Math.round((1 - HERO_XP_EITHER_BATTLE) * 100)});
  const seg = (k, w, title, inner)=> `<span class="hx-seg hx-${k}" style="flex:${w} 1 0" title="${escapeAttr(title)}">${inner}</span>`;
  const bar = seg('battle', s.battle, TX('ui.sx-xp-battle', {n: r(f.battle), max: s.battle}), `<span class="hx-fill" style="width:${pct(f.battle, s.battle)}%"></span><i aria-hidden="true">⚔</i>`)
    + seg('materia', s.materia, TX('ui.sx-xp-materia', {n: r(f.materia), max: s.materia}), `<span class="hx-fill" style="width:${pct(f.materia, s.materia)}%"></span><i aria-hidden="true">💎</i>`)
    + seg('either', s.either, TX('ui.sx-xp-either', {n: r(f.eitherM + f.eitherB), max: s.either, m: r(f.eitherM), b: r(f.eitherB)}),
      `<span class="hx-fill hx-fm" style="width:${pct(f.eitherM, s.either)}%"></span><span class="hx-fill hx-fb" style="left:${pct(f.eitherM, s.either)}%; width:${pct(f.eitherB, s.either)}%"></span><i aria-hidden="true">⚔/💎</i>`);
  const wait = [st.wait.battle >= 1 ? TX('ui.sx-xp-wait-battle', {n: r(st.wait.battle)}) : '', st.wait.materia >= 1 ? TX('ui.sx-xp-wait-materia', {n: r(st.wait.materia)}) : ''].filter(Boolean);
  return `<span class="hero-xp3" role="progressbar" aria-valuemin="0" aria-valuemax="${s.need}" aria-valuenow="${r(st.into)}" aria-label="${escapeAttr(rule)}" title="${escapeAttr(rule)}">${bar}</span>`
    + `<small class="hx-num">${r(st.into)} / ${s.need} XP</small>` + (wait.length ? `<small class="hx-wait">${wait.map(escapeHtml).join(' · ')}</small>` : '');
}
function saveMateria(){ try{ localStorage.setItem('bramblewood_materia_v1', JSON.stringify(myMateria)); }catch(e){} }
function socketExtraOf(d){ const v = d && d.effects && d.effects.socket; return v === true ? 1 : Math.max(0, Math.round(Number(v) || 0)); }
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
function renderPlay(){
  const root = document.getElementById('view-play');
  syncTextFilterPage();
  if(matchState) noteMatchReturnSpot();
  document.body.classList.remove('conquest-full', 'play-full', 'play-ex');
  if(!matchState){
    const wrap = document.getElementById('appWrap');
    if(wrap) wrap.classList.remove('in-match'); document.body.classList.remove('bw-in-match');
    if(wrap) wrap.classList.remove('wide-map', 'cq-hud');
    root.innerHTML = `
      <div class="play-subtabs-row">
        ${'' 
}<div class="play-subtabs" role="tablist" ${nav1PlayTabs().length > 1 ? '' : 'hidden'  }>
          ${nav1PlayTabs().includes('conquest') ? `<button class="tab-btn ${playSubTab==='conquest'?'active':''}" data-playtab="conquest" role="tab" aria-selected="${playSubTab==='conquest'}"><span class="tab-emoji">🗺️</span> Conquest</button>` : ''}
          <!-- 2026-09-20, per explicit request ("Home landing page contains the Play, Deck,
               Codex"): deck-building now lives in its own top-level Deck section (see
               renderDeckSection in Part 8), so the old "Player" sub-tab here — which showed that
               exact same builder — is retired to avoid two different paths to the same screen.
               renderPlayerSubTab itself is untouched and still the fallback below for safety. -->
          ${nav1PlayTabs().includes('practice') ? `<button class="tab-btn ${(playSubTab==='practice'||playSubTab==='autobattle')?'active':''}" data-playtab="practice" role="tab" aria-selected="${playSubTab==='practice'||playSubTab==='autobattle'}"><span class="tab-emoji">🤖</span> ${escapeHtml(TX('ui.sw2-practice'))}</button>` : ''}
          ${nav1PlayTabs().includes('arena') ? `<button class="tab-btn ${playSubTab==='arena'?'active':''}" data-playtab="arena" role="tab" aria-selected="${playSubTab==='arena'}"><span class="tab-emoji">🏟️</span> Arena</button>` : ''}
          ${''  }
          ${nav1PlayTabs().includes('raid') ? `<button class="tab-btn ${playSubTab==='raid'?'active':''}" data-playtab="raid" role="tab" aria-selected="${playSubTab==='raid'}"><span class="tab-emoji">🐲</span> ${escapeHtml(raidTabLabel())}</button>` : ''}
          ${''  }${nav1PlayTabs().includes('dungeons') ? `<button class="tab-btn ${playSubTab==='dungeons'?'active':''}" data-playtab="dungeons" role="tab" aria-selected="${playSubTab==='dungeons'}"><span class="tab-emoji">🗝️</span> ${escapeHtml(dungeonTabLabel())  }</button>` : ''}
          ${nav1PlayTabs().includes('expedition') ? `<button class="tab-btn ${playSubTab==='expedition'?'active':''}" data-playtab="expedition" role="tab" aria-selected="${playSubTab==='expedition'}"><span class="tab-emoji">🧭</span> ${escapeHtml(TX('ui.ex-title'))}</button>` : ''}
          <!-- Sandbox (2026-09-22, Test Suite feature, tasks #309-314): Developer-Mode-only, same
               gate as the Codex's Test filter and the editor's Test-card checkbox — a normal
               player never sees this tab at all. -->
          ${nav1PlayTabs().includes('sandbox') ? `<button class="tab-btn ${playSubTab==='sandbox'?'active':''}" data-playtab="sandbox" role="tab" aria-selected="${playSubTab==='sandbox'}"><span class="tab-emoji">🧪</span> Test Lab</button>` : ''}
        </div>
      </div>
      <div id="playSubBody"></div>`;
    root.querySelectorAll('[data-playtab]').forEach(b=> b.addEventListener('click', ()=>{ playSubTab = b.getAttribute('data-playtab'); if(playSubTab!=='conquest') exitConquestImmersive(); renderPlay(); }));
    root.querySelectorAll('.play-subtabs .tab-btn').forEach(b=> b.setAttribute('aria-selected', String(b.getAttribute('data-playtab')===playSubTab)));
    refreshPageBar('play');
    const conquestTabBtn = root.querySelector('[data-playtab="conquest"]');
    if(conquestTabBtn) attachDelayedTooltip(conquestTabBtn, 'Fight your way across a map of preset AI skirmishes with the deck and Bramble you set up in the Deck menu. Beat a Raid Boss to unlock it permanently in the Raid tab.');
    const body = document.getElementById('playSubBody');
    if(['arena','autobattle','raid'].includes(playSubTab) && !tabOpen(playSubTab)) playSubTab = 'conquest';
    if(playSubTab === 'practice' && !tabOpen('arena')) playSubTab = 'conquest';
    if(playSubTab === 'expedition' && !expeditionOpen()) playSubTab = 'conquest';
    if(playSubTab === 'sandbox' && !adminModeEnabled && !featureUnlocked('testlab')) playSubTab = 'conquest';
    if(playSubTab === 'dungeons' && !dungeonsTabOpen()) playSubTab = 'conquest';
    if(playSubTab==='arena' || playSubTab==='practice' || playSubTab==='sandbox' || playSubTab==='raid' || playSubTab==='dungeons' || playSubTab==='expedition'  ){ document.body.classList.add('conquest-full', 'play-full'); if(playSubTab === 'expedition') document.body.classList.add('play-ex');   }
    if(playSubTab==='dungeons'){ renderDungeonsSubTab(body); placePlayFullHud(); return; }
    if(playSubTab==='arena'){ liveRefreshGhosts('pvp'); renderArenaSubTab(body); placePlayFullHud(); return; }
    if(playSubTab==='practice'){ renderPracticeSubTab(body); placePlayFullHud(); return; }
    if(playSubTab==='raid'){ renderRaidSubTab(body); placePlayFullHud(); return; }
    if(playSubTab==='autobattle'){ liveRefreshGhosts('autobattle'); renderAutobattleSubTab(body); return; }
    if(playSubTab==='expedition'){ renderExpeditionSubTab(body); placePlayFullHud(); return; }
    { const fresh = playSubTab === 'sandbox' && (renderPlay._sub !== 'sandbox' || (typeof currentTabBeforeSwitch !== 'undefined' && currentTabBeforeSwitch !== 'play' && renderPlay._tabSeq !== tabSwitchSeq));
      renderPlay._sub = playSubTab; renderPlay._tabSeq = tabSwitchSeq;
      if(fresh) try{ SoundKit.testTubeShake && SoundKit.testTubeShake(); }catch(e){} }
    if(playSubTab==='sandbox'){ renderSandboxSubTab(body); placePlayFullHud(); return; }
    if(playSubTab==='conquest'){ renderConquestSubTab(body); return; }
    renderPlayerSubTab(body);
    return;
  }
  renderMatchUI();
}
function liveKnownDeck(deck){ const defs = getCardDefs(), out = {}; Object.keys(deck || {}).forEach(id=>{ const n = Math.min(DECK_SIZE, Math.floor(Number(deck[id]) || 0)); if(Object.prototype.hasOwnProperty.call(defs, id) && n > 0) out[id] = n; }); return out; }
function startLiveRankedMatch(cfg){
  { const bad = liveDeckErrors(cfg.oppDeck, cfg.oppLeader); if(bad.length) return liveRefuse(cfg, bad); }
  cfg = Object.assign({}, cfg, {myDeck: publicDeck(cfg.myDeck), oppDeck: liveKnownDeck(publicDeck(cfg.oppDeck))});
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
  }
  storyBeforeFight();
  matchState = {
    engine, players, sideOf, stats, over:false, winner:0, selectedUid:null, log:[], round:1, resolving:false,
    mode:'liveRanked', active:liveFirstSeat(1), turnDone:{1:false,2:false}, awaitingPass:false, deckTotals, speedMult:1,
    leaderDefId:null, leaderUid:null,
    liveMatchId: cfg.matchId, liveRole: cfg.role, liveMySeat: cfg.mySeat, liveOpponentId: cfg.oppId,
    liveOpponentRating: cfg.oppRating, liveOpponentName: cfg.oppName, liveReplaying: false,
    liveFriendly: !!cfg.friendly, battleMode: cfg.battleMode || Registry.defaultBattleMode(), standard: !!cfg.standard,
  };
  liveReportCancel();
  lastBoardSig = {1:null, 2:null};
  knownBoardUids = new Set();
  liveMatchSub = liveMatchChannel(cfg.matchId);
  if(!cfg.friendly) liveDisputeWatch(matchState);
  renderPlay();
  if(cfg.role==='host') broadcastLiveState();
}
function broadcastLiveState(){
  const m = matchState;
  if(!m || m.mode!=='liveRanked' || m.liveRole!=='host' || !liveMatchSub) return;
  liveMatchSub.send({type:'broadcast', event:'state', payload: {
    players: m.players, stats: m.stats, log: m.log, round: m.round,
    active: m.active, turnDone: m.turnDone, over: m.over, winner: m.winner, deckTotals: m.deckTotals,
  }});
}
function leaveLiveMatch(){
  const m = matchState;
  if(m && m.mode==='liveRanked' && !m.over){
    if(liveMatchSub) liveMatchSub.send({type:'broadcast', event:'abandon', payload:{}});
    if(sbClient && m.liveMatchId) (m.liveDisputeAt && !m.liveReported ? liveDisputeSend(m) : sbClient.rpc('abandon_live_match', {p_match_id: m.liveMatchId})).then(()=>{}, ()=>{});
  }
  cleanupLiveMatch();
}
function liveReportAnswer(m, d, again){
  if(d.status === 'waiting'){
    m.liveResultNote = again ? null : 'waiting';
    if(!again){ liveReportCancel(); liveReportTimer = setTimeout(()=>{ liveReportTimer = null; if(!matchState || matchState === m) liveReportResult(m, true); }, LIVE_REPORT_RETRY_MS); }
  } else {
    m.liveResultNote = d.note || null;
    const mine = m.liveMySeat===1 ? d.player1_rating : d.player2_rating;
    if(mine != null && isFinite(Number(mine))) liveTakeRating(m, Number(mine));
    else if(d.already && d.winner_id && sbClient && cloudUserId) return sbClient.from('profiles').select('rating').eq('id', cloudUserId).maybeSingle()
      .then(({data})=>{ if(data && data.rating != null && isFinite(Number(data.rating))) liveTakeRating(m, Number(data.rating)); liveResultRefresh(m); }, ()=>{});
  }
  liveResultRefresh(m);
}
function pzCall(fn, ...a){ return ensureGroup('puzzle').then(()=> window[fn] && window[fn](...a)).catch(e=> console.error('[puzzle]', e)); }
function netRedraw(){
  if(matchState || storyWindowUp()) return;
  const a = document.activeElement; if(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
  const y = window.scrollY, body = document.getElementById('playSubBody');
  if(currentTab === 'home') renderHome();
  else if(currentTab === 'play'){ if(playSubTab === 'conquest' && body && body.querySelector('.conquest-main')) renderConquestSubTab(body); else renderPlay(); }
  else return;
  window.scrollTo(0, y);
}
function dialogueReadMs(text){ return Math.round(Math.min(DIALOGUE_READ_MAX_MS, Math.max(1800, 1000 + String(text||'').length * 55)) * dialogueSpeedMul()); }
function setDialogueFlag(k, v){ const f = loadDialogueFlags(); f[k] = v; try{ localStorage.setItem(DIALOGUE_FLAGS_KEY, JSON.stringify(f)); }catch(e){} }
function factionVoice(){ const f = loadFactionChoice(); return f === 'hummingbirds' ? 'aurelia' : f === 'otters' ? 'shieldback' : (Math.random() < 0.5 ? 'shieldback' : 'aurelia'); }
function saveDialogueEdits(){ try{ localStorage.setItem(DIALOGUE_EDITS_KEY, JSON.stringify(dialogueEdits)); }catch(e){} }
function storyStageLines(lines){ const defs = getCardDefs(); return lines.map(l=>{ const sp = speakerFor(l.who), d = sp.card && defs[sp.card];
  return {who: DIALOGUE_SPEAKERS[l.who] ? l.who : (sp.card || String(l.who || '')), card: sp.card, name: sp.name, text: l.text, mood: l.mood, src: sp.art || (d && d.art) || ''}; }); }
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
function mapSpotsHTML(map, positions, progress){
  const links = [];
  if(map.id==='m1' && !loadTutorial2Done() && !adminModeEnabled) return '';
  const mapOpen = isMapUnlocked(map, progress);
  const fanN = {}, fanned = (sp, idx, base, def)=>{ if(sp.pos) return def; const k = (fanN[idx] = (fanN[idx] || 0) + 1) - 1; if(!k) return def;
    const dir = base.x > 50 ? -1 : 1; return {x: Math.max(4, Math.min(96, def.x + dir*11*k)), y: def.y}; };
  const unknown = mapOpen ? FEATURE_SPOTS.filter(sp=> sp.map===map.id && !pl2SpotHidden(sp) && !ui6SpotOffMap(sp) && !spotAvailable(sp, progress)).map(sp=>{
    const after = spotAfter(sp), idx = after ? map.nodes.findIndex(n=> n.key===after) : map.nodes.findIndex(n=> n.kind!=='tutorial');
    const base = positions[Math.max(0, idx)] || {x:50, y:50};
    const def = fanned(sp, idx + ':' + !!after, base, sp.pos || {x: Math.max(4, Math.min(96, base.x + (after ? 5 : -6))), y: Math.max(8, Math.min(92, base.y + (after ? -27 : 14)))});
    const {x, y} = decorPos(map.id, '~spot:'+sp.key, def);
    const tip = decorEditing() ? sp.name + decorGateNote(map, '~spot:'+sp.key, sp.after) : '?';
    return `<button type="button" class="map-spot is-unknown" data-lkey="~spot:${sp.key}" style="left:${x}%; top:${y}%;" title="${escapeAttr(tip)}" aria-label="Something not found yet" aria-disabled="true"><span class="map-spot-ico" aria-hidden="true">?</span></button>`;
  }).join('') : '';
  const html = unknown + FEATURE_SPOTS.filter(sp=> sp.map===map.id && !pl2SpotHidden(sp) && !ui6SpotOffMap(sp) && spotAvailable(sp, progress) && !(sp.vanish && featureUnlocked(sp.key))).map(sp=>{
    const spAfter = spotAfter(sp);
    const idx = spAfter ? map.nodes.findIndex(n=> n.key===spAfter) : map.nodes.findIndex(n=> n.kind!=='tutorial');
    const base = positions[Math.max(0, idx)] || {x:50, y:50};
    const def = fanned(sp, idx + ':' + !!spAfter, base, sp.pos || {x: Math.max(4, Math.min(96, base.x + (spAfter ? 5 : -6))), y: Math.max(8, Math.min(92, base.y + (spAfter ? -27 : 14)))});
    const {x, y} = decorPos(map.id, '~spot:'+sp.key, def);
    if(spAfter) links.push(`<line data-a="${escapeAttr(spAfter)}" data-b="~spot:${sp.key}" x1="${base.x}" y1="${base.y}" x2="${x}" y2="${y}"/>`);
    const open = featureUnlocked(sp.key), waits = !!(sp.needs && !featureUnlocked(sp.needs));
    const spr = areaSpriteOf(sp.key);
    return `<button type="button" class="map-spot ${waits ? 'is-waiting' : open?'is-open':'is-new'}${spr ? ' has-area-sprite' : ''}${sp.mapHidden ? ' ui6-map-hidden'   : ''}" ${waits ? `data-needs="${escapeAttr(sp.needs)}" aria-disabled="true" ` : ''}data-spot="${sp.key}" data-lkey="~spot:${sp.key}" style="left:${x}%; top:${y}%; --shk:-${((sp.key||"").length*0.7)%5}s;" title="${escapeAttr(sp.name + (waits ? ' — ' + TX('ui.map-locked-for-now') : open ? '' : ' — something new!'))}" aria-label="${escapeAttr(sp.name)}">
      <span class="map-spot-ico">${wayArtUrl(sp.key) ? waySpriteHTML(sp.key, sp.icon) : areaSpriteHTML(spr, sp.icon)}</span>${waits ? '<span class="map-spot-lock" aria-hidden="true">🔒</span>' : open ? '' : '<span class="map-spot-new">!</span>'}<span class="map-spot-name">${escapeHtml(sp.name)}</span></button>`;
  }).join('');
  return (links.length ? `<svg class="map-spot-links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${links.join('')}</svg>` : '') + html;
}
function mapSkullHTML(){
  return `<span class="map-skull" style="left:31%; top:46%;" aria-hidden="true"><svg viewBox="0 0 40 28" width="40" height="28"><ellipse cx="20" cy="25" rx="16" ry="2.6" fill="rgba(70,45,20,.3)"/><path d="M9 14 C4 12 3 7 5 3 M31 14 C36 12 37 7 35 3" stroke="#efe6d0" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M9 15 C9 8 31 8 31 15 C31 20 27 22 24 22 L16 22 C13 22 9 20 9 15Z" fill="#f6efdd"/><path d="M9 15 C9 11 14 9 20 9 C14 11 12 14 13 19 C10 18 9 17 9 15Z" fill="#fffaf0" opacity=".7"/><ellipse cx="15" cy="15.5" rx="2.4" ry="2.8" fill="#5b4630"/><ellipse cx="25" cy="15.5" rx="2.4" ry="2.8" fill="#5b4630"/><path d="M20 18 L18.8 20.4 L21.2 20.4Z" fill="#5b4630"/><path d="M16.5 22 V24 M20 22 V24.4 M23.5 22 V24" stroke="#d9cdb0" stroke-width="1.2"/></svg></span>`;
}
function rel2TellMurgle(){
  if(matchState || !rel2MurgleOpen() || loadDialogueFlags()['rel2_murgle_told']) return;
  setDialogueFlag('rel2_murgle_told', true); showToast(TX('ui.rel2-murgle-open', {n: dungeonTicketsLeft(), m: mapNumberOf('m8')  }), 'ok');
}
function msToLocalMidnight(){ const n = new Date(), m = new Date(n); m.setHours(24, 0, 0, 0); return m - n; }
function saveWandererState(w){ try{ localStorage.setItem(WANDERER_KEY, JSON.stringify(w)); }catch(e){} }
function earlyBrambleHp(own, enemyTotal){ return Math.max(Number(own) || 0, (Number(enemyTotal) || 0) + EARLY_BRAMBLE_LEAD); }
function roadCurveSeries(mapNo){ const n = Number(mapNo) || 0; return ROAD_CURVE_SERIES.find(s=> n >= s.from && n <= s.to) || null; }
function roadCurveTarget(mapId, node){
  const map = CONQUEST_MAPS.find(m=> m.id === mapId);
  if(!map || !node || map.endless || map.tower || map.reserved || ROAD_CURVE_SKIP.has(map.id)) return null;
  const list = roadCurveFights(map); if(!list.some(n=> n.key === node.key)) return null;
  const ender = list.find(n=> n.ender) || (ROAD_CURVE_ENDER[map.id] && list.find(n=> n.key === ROAD_CURVE_ENDER[map.id])) || list[list.length - 1];
  if(!mapOfNode(node)) NODE_MAP_HINT.set(node, map.id);
  const ahead = map.sub ? Math.max(0, fightMapNumber(node) - nodeMapNumber(node)) : 0;
  const C = ROAD_CURVE_LINE, L = roadCurveLine(nodeMapNumber(node)), band = t=> ({t, lo: Math.max(C.floor, t - ROAD_CURVE_TOL), hi: Math.min(1, t + ROAD_CURVE_TOL)});
  const sh = v=> ahead ? Math.max(C.floor, Math.round(1000 / (1 + Math.exp(-(Math.log(v / (1 - v)) - ROAD_CURVE_SIDE_DR * ahead)))) / 1000) : v, side = ahead ? {ahead} : {};
  if(node.key === ender.key){ if(L.x) return Object.assign(band(sh(L.boss)), {role: 'boss'}, side);
    const t = mapNumberOf(map.id) === 0 && !map.sub ? C.map0Boss : L.boss; return Object.assign({t: sh(t), lo: sh(L.bossLo), hi: sh(L.bossHi), role: 'boss'}, side); }
  if(ROAD_CURVE_BOSSY.has(node.kind)) return Object.assign(band(sh(L.miniboss)), {role: 'miniboss'}, side);
  const line = list.filter(n=> n.key !== ender.key && !ROAD_CURVE_BOSSY.has(n.kind)), j = Math.max(0, line.findIndex(n=> n.key === node.key));
  const ovT = Number(node.curveTarget), elite = baseKind(node.kind) === 'elite', drop = Math.round((L.first - L.last) * 1000) / 1000;
  const t = ovT > 0 && ovT < 1 ? ovT : sh(Math.round((L.first - drop * (j / Math.max(1, line.length - 1))) * 1000) / 1000);
  return Object.assign(band(t), {role: elite ? 'elite' : 'skirmish', pos: j + 1, of: line.length}, side);
}
function slipPctOf(v){ return Math.min(100, v === true ? 50 : (Number(v) > 0 ? Number(v) : (v ? 50 : 0))); }
function tf20RowN(k, v){ const d = TF20_N[k][1], n = v === true ? d : Math.round(Number(v)) || d; return k === 'stalactites' || k === 'timberfall' ? Math.min(100, n) : Math.max(1, Math.min(5, n)); }
function weatherGradeOf(id, r){ r = r || {}; if(id === 'heatwave') return Math.max(1, Math.min(3, Number(r.heatLevel) || 1)); if(id === 'frozen') return Math.max(1, Number(r.frostCount) || 1, Number(r.frostWait) || 1); if(id === 'fog') return Number(r.fogOdds) >= 50 ? 2 : 1; return 1; }
function boonDefOf(id){ try{ return (typeof SELFISH_BOONS !== 'undefined' && SELFISH_BOONS[id]) || null; }catch(e){ return null; } }
function fieldRowsListHTML(rows){
  return rows.map(row=>{ const st = fieldRowState(row.key);
    if(fieldRowHidden(row.key)) return `<li class="fcr is-unknown" aria-label="${escapeAttr(row.name + ': not seen yet')}"${row.tip ? ` title="${escapeAttr(row.tip)}"` : ''}><span class="fcr-h">${row.icon} ${escapeHtml(row.name)}</span><span class="fcr-q" title="${escapeAttr(fieldRowQTip(row))}">?</span></li>`;
    return `<li class="fcr ${st==='new' ? 'is-new' : ''}"${row.tip ? ` title="${escapeAttr(row.tip)}"` : ''}><span class="fcr-h">${row.icon} ${escapeHtml(row.name)}${st==='new' ? ' <b class="fcr-new">New!</b>' : ''}</span><span class="fcr-t">${keywordizeHTML(escapeHtml(row.text))}</span></li>`; }).join('');
}
function gainTableAt(pts, L){ L = Number(L) || 0; if(L <= pts[0][1]) return 0;
  for(let i = 1; i < pts.length; i++) if(L <= pts[i][1]) return pts[i-1][0] + (L - pts[i-1][1]) / (pts[i][1] - pts[i-1][1]) * (pts[i][0] - pts[i-1][0]);
  return pts[pts.length - 1][0]; }
function dealPlayerLeader(pl, leaderId, defs){
  if(!pl || !leaderId || (defs && !defs[leaderId])) return false;
  pl.reserveLeaders = [leaderId]; pl.leaderPlan = true; return true;
}
function skirmishCurveChipHTML(mapId, n, currentKey){
  const k = mapId + ':' + n.key, v = skirmishCurveCache[k], note = skirmishCurveNote[k], b = skirmishTargetBand(mapId, n), t = b.t, pc = x=> Math.round(x * 100);
  const mark = note && note.mark, cls = mark === '!' ? 'err' : mark ? 'skip' : v == null ? '' : v > b.hi + 1e-9 ? 'easy' : v < b.lo - 1e-9 ? 'hard' : 'ok';
  const where = b.curve ? (b.role === 'boss' ? 'the boss fight' : b.role === 'miniboss' ? 'a mini-boss' : `${b.role === 'elite' ? 'an elite, ' : ''}fight ${b.pos} of ${b.of} before the boss`) : 'off the road curve';
  const title = `${n.name || n.key} · target ~${pc(t)}% (green ${pc(b.lo)}–${pc(b.hi)}%, ${where})${note && note.why ? ' · ' + note.why : ''}`;
  return `<span class="se-curve-chip ${cls} ${n.key===currentKey?'is-here':''}" data-curve-key="${escapeAttr(n.key)}" title="${escapeAttr(title)}"><i>${n.icon||'⚔️'}</i><b>${mark || (v==null ? '–' : Math.round(v*100)+'%')}</b></span>`;
}
function artSig(a){ a = String(a || ''); let h = 5381; for(let i = 0; i < a.length; i++) h = ((h * 33) ^ a.charCodeAt(i)) >>> 0; return a.length + ':' + h.toString(36); }
function edSetStackCount(stackEl, depth, badge){
  if(!stackEl) return; const ps = stackEl.classList.contains('pool-stack') ? stackEl : stackEl.querySelector('.pool-stack'); if(!ps) return;
  const d = Math.max(1, Math.min(3, depth|0)); ps.classList.remove('depth-1', 'depth-2', 'depth-3'); ps.classList.add('depth-' + d);
  let b = ps.querySelector(':scope > .ps-count');
  if(badge){ if(!b){ b = document.createElement('b'); b.className = 'ps-count'; ps.appendChild(b); } b.textContent = badge; } else if(b) b.remove();
}
function tutorialShowcaseId(node){
  if(!node || node.kind !== 'tutorial' || node.stage !== 2) return null;
  let id = null; try{ id = tutorialHighlightId(2, loadFactionChoice() || 'both'); }catch(e){}
  return id && getCardDefs()[id] ? id : null;
}
function mapPoolSections(top){
  const ent = mpEntry(top), out = [{key: 'cards', ids: ent.cards, label: TX('ui.mp-t-map')}];
  mpSubsOf(top).forEach(sm=>{ const nm = (sm.icon ? sm.icon + ' ' : '') + sm.name, ex = Object.keys(MP_EXTRA_LISTS).filter(k=> MP_EXTRA_LISTS[k].map === sm.id);
    ex.forEach(k=> out.push({key: 'sub:' + k, sub: k, ids: ent.submaps[k] || [], label: TX('ui.mp-t-submap', {name: nm + ' ' + MP_EXTRA_LISTS[k].label})}));
    out.push({key: 'sub:' + sm.id, sub: sm.id, ids: ent.submaps[sm.id] || [], label: TX('ui.mp-t-submap', {name: nm + (ex.length ? ' ' + MP_EXTRA_LISTS[ex[0]].rest : '')})}); });
  out.push({key: 'special', ids: ent.special, label: TX('ui.mp-t-special')});
  return out;
}
function pl2SaveXpPending(){ try{ if(pl1XpPending) localStorage.setItem(PL2_XP_KEY, JSON.stringify(pl1XpPending)); else localStorage.removeItem(PL2_XP_KEY); }catch(e){} }
function pl1NoteXpForMap(m){
  try{ if(!m || !pl1XpOnMap(m) || m.winner !== 1 || m.xpBefore == null || m.rewardDuplicate || !resultsShowXpBar(Object.assign({}, m, {over:true}))) return;
    const now = loadXp().xp; if(!(now > m.xpBefore) && !pl1XpPending) return;
    pl1XpPending = {from: pl1XpPending ? Math.min(pl1XpPending.from, m.xpBefore) : m.xpBefore, at: Date.now()}; pl2SaveXpPending();
    pl1XpOnMapSoon(); }catch(e){}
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
function swapDailyNotice(id){
  const q = loadQuestState(); if(q.swapUsed) return false;
  const i = q.dailyList.findIndex(x=> x.id === id); if(i < 0) return false;
  const old = q.dailyList[i]; if(q.claimedDaily.includes(id) || dailyNoticeProgress(q, old) >= old.goal) return false;
  const nq = rollDailyQuest(q.day, old.slot, (old.roll||0) + 1); nq.base = q.daily[nq.counter]||0;
  q.dailyList[i] = nq; q.swapUsed = true; saveQuestState(q); return true;
}
function dismissErrandOffer(tid){ const e = loadErrands(); e.offers = e.offers.filter(x=> x.tid !== tid); saveErrands(e); }
function claimErrand(id){
  const e = loadErrands(), x = e.active.find(a=> a.id===id); if(!x || errandProgress(x) < x.goal) return false;
  const t = ERRAND_TEMPLATES.find(z=> z.id===x.tid) || {mu:0.05}, rw = errandReward(t);
  grantCurrency('dust', rw.dust); grantCurrency('gold', rw.gold);
  if(t.shard){ try{ unlockCardForPlayer('iron-shard', 'errand'); }catch(_){} }
  e.active = e.active.filter(a=> a.id !== id); e.done++; saveErrands(e);
  try{ awardXp(20, 'quest'); }catch(_){}
  const sp = DIALOGUE_SPEAKERS[x.who] || {};
  showToast(TX('toast.dust-maple-leaves', {v1: sp.icon||'📌', v2: t.thanks || 'Quest done!', dust: rw.dust, gold: rw.gold, v5: t.shard ? ', an Iron Shard' : ''}), 'ok');
  try{ refreshQuestBadge(); }catch(_){}
  return {dust: rw.dust, gold: rw.gold};
}
function maybeOfferErrand(force){
  if(!errandsOpen()) return null;
  const e = loadErrands(); if(!force && (e.active.length >= ERRANDS_MAX || e.offers.length >= 2 || Math.random() >= ERRAND_OFFER_CHANCE)) return null;
  const t = pickErrandTemplate(e); if(!t) return null;
  e.offers.push({tid:t.id, at:Date.now()}); saveErrands(e);
  return t.id;
}
function questMarkSeen(id){ if(!id) return; try{ const st = questSeenSet(); if(st.has(id)) return; st.add(id); localStorage.setItem(QUEST_SEEN_KEY, JSON.stringify([...st].slice(-400))); }catch(e){} }
function questNewTag(id, seen){ return seen.has(id) ? '' : `<span class="qn-new" data-new-for="${escapeAttr(id)}" aria-label="New">NEW!</span>`; }
function errandsBoardHTML(){
  if(!errandsOpen()) return '';
  const e = loadErrands(), defs = getCardDefs(), seenQ = questSeenSet();
  const portrait = sp=> sp.art ? `<img src="${escapeAttr(sp.art)}" alt="" loading="lazy" decoding="async">` : `<span>${sp.icon||'📌'}</span>`;
  const rwChips = t=>{ const rw = errandReward(t); return `<span class="er-rw-chip" title="Dust">✨ ${rw.dust}</span><span class="er-rw-chip" title="Maple Leaves">${(CURRENCY_META.gold||{}).glyph||'🍁'} ${rw.gold}</span><span class="er-rw-chip" title="Experience">⭐ 20</span>${t.shard ? `<span class="er-rw-chip" title="Iron Shard">${(defs['iron-shard']||{}).icon||'🔩'} Iron Shard</span>` : ''}`; };
  const day = at=>{ try{ return new Date(at).toLocaleDateString(undefined, {day:'numeric', month:'short'}); }catch(_){ return ''; } };
  const writ = (t, who, cls, status, inner, foot, qid, claimId)=>{ const sp = DIALOGUE_SPEAKERS[who] || {};
    return `<article class="er-writ ${cls}" data-qid="${escapeAttr(qid || '')}" ${claimId ? `data-errand-claim="${escapeAttr(claimId)}" role="button" tabindex="0" aria-label="Claim reward"` : ''}>
      <header class="er-band"><span class="er-kind">📜 Quest</span>${qid ? questNewTag(qid, seenQ) : ''}<span class="er-status">${status}</span></header>
      <div class="er-top"><span class="er-portrait" aria-hidden="true">${portrait(sp)}</span>
        <div class="er-titles"><h3 class="er-title">${escapeHtml(t.title || t.label || '')}</h3><div class="er-by">Asked by <b>${escapeHtml(sp.name || who || '')}</b></div></div></div>
      <blockquote class="er-ask">“${escapeHtml(t.ask || '')}”</blockquote>
      ${inner}
      <div class="er-reward"><span class="er-k">Reward</span><span class="er-rw-chips">${rwChips(t)}</span></div>
      <footer class="er-foot">${foot}</footer>
    </article>`; };
  const act = e.active.map(x=>{ const t = ERRAND_TEMPLATES.find(z=> z.id===x.tid) || {mu:0.05, label:x.label}, v = errandProgress(x), done = v >= x.goal;
    const inner = `<div class="er-task"><span class="er-k">Task</span><span class="er-task-l">${escapeHtml(x.label)}</span></div>
      <div class="er-prog" role="progressbar" aria-valuemin="0" aria-valuemax="${x.goal}" aria-valuenow="${v}" aria-label="${escapeAttr(x.label)}"><span class="er-bar"><span style="width:${Math.round(v/x.goal*100)}%"></span></span><b>${v}<small>/${x.goal}</small></b></div>`;
    const foot = done ? `<span class="er-meta">Taken ${escapeHtml(day(x.at))}</span><span class="er-claimhint" aria-hidden="true">🎁 Claim</span>`
      : `<span class="er-meta">Taken ${escapeHtml(day(x.at))}</span><button type="button" class="er-drop" data-errand-drop="${x.id}" title="Give up this quest">✕ Drop</button>`;
    return writ(t, x.who, done ? 'is-ready' : '', done ? 'Done: claim it' : '', inner, foot, 'er:' + x.id, done ? x.id : ''); }).join('');
  const offers = e.offers.map(o=>{ const t = ERRAND_TEMPLATES.find(z=> z.id===o.tid); if(!t) return '';
    const inner = `<div class="er-task"><span class="er-k">Task</span><span class="er-task-l">${escapeHtml(t.label)}</span></div>`;
    const full = e.active.length >= ERRANDS_MAX;
    const foot = `<span class="er-meta">${full ? `You have ${ERRANDS_MAX} quests already` : 'Open until midnight'}</span><span class="er-acts"><button type="button" class="er-drop" data-errand-skip="${t.id}">Not now</button><button type="button" class="er-seal is-take" data-errand-take="${t.id}" ${full ? 'disabled title="Finish or drop one first"' : ''}>📌 Take it</button></span>`;
    return writ(t, t.who, 'is-offer', 'Offered', inner, foot, 'eo:' + t.id, ''); }).join('');
  return `<section class="qn-board qn-errands er-board" id="qnErrands">
    <div class="qn-sign"><b>Quests</b><span>${e.active.length}/${ERRANDS_MAX} taken${e.done ? ` · ${e.done} done` : ''}</span></div>
    ${act ? `<div class="er-writs">${act}</div>` : ''}
    ${offers ? `<div class="er-sub">Offered on the road</div><div class="er-writs">${offers}</div>` : ''}
    ${!act && !offers ? '<p class="er-empty">No quests yet. Folk on the road ask for favours after a fight now and then: say yes, and their writ goes up here.</p>' : ''}
  </section>`;
}
function profileMedalsHTML(){ return `<div class="panel pf-medals"><h3>🏅 Medals</h3><div class="qn-medals pf-medal-case">${medalsGridHTML()}</div></div>`; }
function noticesClearableFirst(root){
  clearInterval(noticeShakeT);
  const hot = [...root.querySelectorAll('.qn-note.is-ready, .er-writ.is-ready')];
  hot.reverse().forEach(n=>{ n.classList.add('is-clearable'); n.parentElement.prepend(n); });
  if(!hot.length || reducedMotion()) return;
  const shake = ()=>{ if(!root.isConnected || root.hidden){ clearInterval(noticeShakeT); return; }
    root.querySelectorAll('.is-clearable').forEach(n=>{ n.classList.remove('is-shaking'); void n.offsetWidth; n.classList.add('is-shaking'); }); };
  shake(); noticeShakeT = setInterval(shake, 8000);
}
function pvpCandidates(std){
  const defs = getCardDefs(), mine = myGhostOwnerId();
  liveRefreshGhosts('pvp');
  const tierOf = g=> std ? Math.max(0, (g.stage | 0) - PVP_STD_STAGE) : (g.stage || 0);
  const fill = g=> Object.assign({}, g, {stage: tierOf(g), rating: g.rating!=null ? g.rating : Ghosts.tierMidRating(Math.min(5, Math.round(tierOf(g)*5/6))), deckLevel: g.deckLevel!=null ? g.deckLevel : Ghosts.simpleDeckLevel(defs, g.deck)});
  const live = LiveData.ghosts.pvp.filter(g=> pvpGhostIsStd(g) === !!std);
  const real = live.concat(std ? loadPvpStdDecks() : loadPvpDecks()).filter(g=> g.owner!==mine && g.owner!==cloudUserId && g.deck && !Ghosts.validateDeck(defs, g.deck, g.leaders).length).map(fill);
  const epoch = Math.floor(Date.now()/(7*24*3600*1000)) + (std ? 7919 : 0);
  const seeds = []; for(let t=0; t<=5; t++) seeds.push(...Ghosts.seedPvpStrangers(defs, t, 8, epoch));
  return real.concat(seeds);
}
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
function saveResumeSnapshot(){
  const m = matchState;
  if(!m || !RESUMABLE_MODES.has(m.mode) || m.resolving) return;
  if(m.mode === 'coop') return gdSaveRun(m);
  if(m.over || m.resultDecided){ clearResumeSnapshot(); return; }
  matchUidOf(m);
  try{ const snap = {savedAt: Date.now(), log: (m.log||[]).slice(-60), coin: m.engine && m.engine.coinHolder ? m.engine.coinHolder() : undefined  }; RESUME_FIELDS.forEach(k=>{ if(m[k]!==undefined) snap[k] = m[k]; });
    const ov = (typeof matchDefsOverlay !== 'undefined' && matchDefsOverlay) || {}, js = JSON.stringify(snap); snap.defsOverlay = {};
    Object.keys(ov).forEach(k=>{ if(js.includes('"' + k + '"')) snap.defsOverlay[k] = /^data:/.test(ov[k].art || '') ? Object.assign({}, ov[k], {art: null}) : ov[k]; });
    if(m.finishing) snap.speedMult = m._finishSpeed;
    localStorage.setItem(RESUME_KEY, JSON.stringify(snap)); }catch(e){}
}
function isLumberSource(d){ const e = (d && d.effects) || {}; if(e.onSpawnGold || e.onReadyGold || e.bounty || e.stockpile) return true;
  if((e.delivery || e.deliveryEvery) && (!e.deliveryRes || /^lumber/i.test(String(e.deliveryRes)))) return true;
  return (e.triggers || []).some(t=> t && (t.do === 'gainGold' || t.do === 'gainLumber' || (t.do === 'gain' && (!t.resource || t.resource === 'lumber')))); }
function secretDesignedLinks(mapId, key){
  const s = secretEntryOf(mapId, key); if(!s) return [];
  if(s.type === 'jumper') return [s.e.after];
  return (Array.isArray(s.e.requires) ? s.e.requires : (s.e.near ? [s.e.near] : [])).slice();
}
function showAmbushPop(hb){ document.querySelectorAll('.ambush-pop').forEach(x=> x.remove()); const el = document.createElement('div'); el.className = 'ambush-pop'; el.setAttribute('role', 'alertdialog'); el.setAttribute('aria-label', 'Ambush!'); el.innerHTML = ambushPopHTML(hb); document.body.appendChild(el); pzCall('wayAmbush', el, hb, conquestSelectedMap);   return el; }
function deckLevelGapTip(cls){
  return ({'lv-darkred':'Far above your battle rating (75%+ higher)', 'lv-red':'Well above your battle rating (25%+ higher)', 'lv-orange':'A little above your battle rating (10%+ higher)',
    'lv-green':'About your battle rating or below', 'lv-ltgreen':'Your battle rating is twice theirs', 'lv-pink':TX('ui.i2-br-times-n', {n: 2.5}), 'lv-ltpink':TX('ui.i2-br-times-n', {n: 3})})[cls] || '';
}
function emojiFacing(emoji, movingLeft){ const right = EMOJI_FACES_RIGHT.has(String(emoji||'').trim()); return (movingLeft === right) ? -1 : 1; }
function mfxSoundOk(key){
  const now = performance.now(); mfxState.stamps = mfxState.stamps.filter(t=> now - t < 1500);
  if(now - mfxState.last < 110 || mfxState.stamps.length >= 5) return false;
  if(key){ if(mfxState.per[key] && now - mfxState.per[key] < 260) return false; mfxState.per[key] = now; }
  mfxState.last = now; mfxState.stamps.push(now); return true;
}
function mfxSmoke(f){
  for(let i = 0; i < 3; i++){ const s = document.createElement('i'); s.className = 'mfx-smoke'; s.style.setProperty('--dx', ((i - 1) * 6 + (Math.random() - 0.5) * 4).toFixed(1) + 'px'); s.style.animationDelay = (i * 0.14) + 's'; f.appendChild(s); setTimeout(()=> s.remove(), 1900); }
}
function setUiFlag(k, v){ try{ const f = JSON.parse(localStorage.getItem(UI_FLAGS_KEY) || '{}'); f[k] = !!v; localStorage.setItem(UI_FLAGS_KEY, JSON.stringify(f)); }catch(e){} }
function newSkillRibbonHTML(node){
  if(!node || !node.deck || !uiFlag('newSkillRibbon')) return '';
  const defs = getCardDefs(), seenSet = (typeof coachSeen !== 'undefined') ? coachSeen : new Set(), keys = new Set();
  let skills = []; try{ skills = Registry.skills().filter(sd=> !sd.retired && !skillHiddenNow(sd.key)); }catch(e){ return ''; }
  Object.keys(node.deck).forEach(id=>{ const e = (defs[id] && defs[id].effects) || {}; skills.forEach(sd=>{ try{ if(sd.get(e) !== undefined && !seenSet.has('skill-' + sd.key)) keys.add(sd.key); }catch(err){} }); });
  if(!keys.size) return '';
  const list = [...keys].slice(0, 4).map(k=>{ const sd = skills.find(x=> x.key===k); const d = (()=>{ try{ return skillText(sd, 1, {});   }catch(e){ return ''; } })();
    return `<span class="nsr-skill" title="${escapeAttr(d)}">${SKILL_ICON[k] ? SKILL_ICON[k] + ' ' : ''}${escapeHtml(sd.label)}</span>`; });
  return `<div class="new-skill-ribbon" aria-label="${escapeAttr(_t('New skills in this fight'))}"><b>✨ ${escapeHtml(_t('New skill'))}${keys.size > 1 ? 's' : ''}</b>${list.join('')}${keys.size > 4 ? `<small>+${keys.size - 4}</small>` : ''}</div>`;
}
function mapGateHTML(next, pos, open, fresh){
  const n = mapNumberOf(next.id), label = TX('ui.pg-map-n', {n}) + ' · ' + next.name, why = open ? label : mapLockReason(next);
  return `<button type="button" class="map-node map-gate${open ? '' : ' is-shut'}${fresh ? ' is-opening' : ''}" id="mapGate" data-gate="${next.id}" style="left:${pos.x}%; top:${pos.y}%;" title="${escapeAttr(why)}" aria-label="${escapeAttr(open ? label : label + '. ' + why)}"${open ? '' : ' aria-disabled="true"'}>
    <span class="map-node-ico">${next.icon}</span><b class="map-gate-n" aria-hidden="true">${n}</b>${open && !fresh ? '' : '<svg class="mg-lock" viewBox="0 0 32 40" aria-hidden="true"><path class="mgl-shackle" d="M9 20v-8a7 7 0 0 1 14 0v8"/><rect class="mgl-body" x="4" y="18" width="24" height="19" rx="5"/><path class="mgl-key" d="M16 23a3 3 0 0 1 1.6 5.5V33h-3.2v-4.5A3 3 0 0 1 16 23z"/></svg>'}<span class="map-node-tag" aria-hidden="true">${escapeHtml(next.name)}</span></button>`;
}
function mapGateWire(map, body, progress){
  const el = document.getElementById('mapGate'); if(!el) return; const id = el.dataset.gate;
  el.addEventListener('click', ()=>{
    if(el.classList.contains('is-shut')){ denyShake(el); showToast(el.title, 'warn'); return; }
    if(document.querySelector('.rw-pack-fly')) return;
    document.querySelectorAll('.fxe-banner, .res3-rank-fly').forEach(e=> e.remove());
    storyClearDock();
    setDialogueFlag('gate:' + id, true); let seen = []; try{ seen = JSON.parse(localStorage.getItem('bramblewood_maps_opened') || '[]'); }catch(e){}
    if(seen.includes(id)){ conquestPanTo(id, body, progress); return; }
    mapTravel = {from: map.id, to: id}; conquestSelectedMap = id; conquestSelectedNodeKey = null; renderConquestSubTab(body); });
}
function bal24WinLineHTML(key, weak){ const m = adminModeEnabled ? bal24Mark(key) : null; if(!m || m.win == null) return '';
  const b = (BAL24_PRO_MARKS.rule || {}).band || [0.15, 0.30], inBand = m.win >= b[0] && m.win <= b[1], lo = Math.round(b[0] * 100), hi = Math.round(b[1] * 100);
  return `<p class="panel-sub bal24-winline" data-band="${inBand ? 'in' : 'out'}"><b>${escapeHtml(TX(weak ? 'ui.bal24-wpro-win' : 'ui.bal24-pro-win', {pct: Math.round(m.win * 100)}))}</b> <span class="bal24-band">${escapeHtml(TX(inBand ? 'ui.bal24-band-in' : 'ui.bal24-band-out', {lo, hi}))}</span>${m.flag ? ' ' + bal24PillHTML(key) : ''}${bal24RefLineHTML(key, weak, m)}</p>`; }
function skirmEnemyRank(list, id){
  const sorted = (list || []).map((d, i)=> ({id: d.id, s: d.source && d.source.score != null ? +d.source.score : null, i}))
    .sort((a, b)=> (a.s == null || b.s == null) ? a.i - b.i : (b.s - a.s) || (a.i - b.i));
  const k = sorted.findIndex(x=> x.id === id); return k < 0 ? null : k + 1;
}
function findXrefFight(key){
  for(const id of Object.keys(proMapEntries())){ if(xrefKeyOf(id) !== key) continue;
    const ent = proMapEntries()[id], vs = xrefVsFor(id), e = proEntriesOf(ent).find(x=> x.id === vs), map = CONQUEST_MAPS.find(m=> m.id === id); if(!e || !map) return null;
    const ck = id + ':REF:' + e.id; let n = PRO_NODE_CACHE.get(ck);
    if(!n){ const pn = proNodeOf(id, e, ent); n = Object.assign({}, pn, {key, name: key + ' vs ' + e.id, icon: '🎯', xref: true, xrefVs: e.id, rules: Object.assign({}, pn.rules), deck: Object.assign({}, pn.deck), leaders: (pn.leaders || []).slice()});
      NODE_MAP_HINT.set(n, id); PRO_NODE_CACHE.set(ck, n); }
    return {map, node: n, entry: e, xref: true}; }
  return null;
}
function proFightsAdminHTML(){ return ensureGroup("admin").then(()=> proFightsAdminHTML.apply(this, arguments)); }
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
function tutPairCentred(map, pos){
  const idx = map.nodes.map((n, i)=> n.kind === 'tutorial' ? i : -1).filter(i=> i >= 0 && pos[i]);
  if(!idx.length) return pos;
  const out = pos.slice();
  idx.forEach(i=>{ out[i] = {x: map.nodes[i].stage === 2 ? 64 : 36, y: 52}; });
  return out;
}
function mapPawnStop(){ try{ if(mapPawnTl) mapPawnTl.kill(); }catch(e){} mapPawnTl = null; mapPawnTimers.forEach(t=> clearTimeout(t)); mapPawnTimers = []; }
async function refreshPremiumFlag(){
  try{ cloudPremium = false; if(typeof sbClient === 'undefined' || !sbClient || !cloudUserId) return; const { data, error } = await (typeof cloudOwnProfile === 'function' ? cloudOwnProfile() : sbClient.from('profiles').select('*').eq('id', cloudUserId).maybeSingle()); if(!error) cloudPremium = premiumFromProfile(data); }catch(e){}
}
function isPremiumPlayer(){
  if((typeof adminModeEnabled !== 'undefined' && adminModeEnabled) || (typeof adminAllowed === 'function' && adminAllowed())) return true;
  try{ return cloudPremium === true; }catch(e){ return false; }
}
function dungeonSweepNode(map){ if(!isDailyDungeonMap(map)) return null; const best = Math.min(map.nodes.length, dungeonBestFloor(map.id)); return best > 0 ? map.nodes[best - 1] : null; }
function dungeonFloorWon(mapId, floor){ const best = dungeonBestFloor(mapId), s = loadDungeonTickets(); s.best = s.best || {};
  s.best[mapId] = Math.max(best, floor | 0); saveDungeonTickets(s); }
function pl2OpenCoopPop(id){
  id = id || 'hollow';
  document.querySelectorAll('.pl2-coop-pop').forEach(x=> x.remove());
  const w = document.createElement('div'); w.className = 'pl2-coop-pop'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', gdThemedName(id));
  w.innerHTML = `<div class="pl2-coop-back" data-pl2-coop-close></div><div class="panel dungeons-panel pl2-coop-box"><button type="button" class="pl2-coop-x" data-pl2-coop-close aria-label="✕">✕</button><div class="dg-list">${groupDungeonCardHTML(id)}</div></div>`;
  document.body.appendChild(w);
  w.addEventListener('click', e=>{ if(e.target.closest('[data-pl2-coop-close]') || e.target.closest('[data-gd-open]')) setTimeout(()=> w.remove(), 0); });
}
function gdFloorName(idx, id){ const f = gdType(id).floors[idx]; return f ? TX(f.nameKey) : ''; }
async function gdProbeServer4p(){
  if(GD.server4p != null || !sbClient) return GD.server4p;
  try{ const { error } = await sbClient.rpc('join_coop_room_v2', {p_code: 'ZZZZZZ'}); GD.server4p = !(error && rpcMissing(error)); }catch(e){ GD.server4p = false; }
  return GD.server4p;
}
function gdLocalFree(key){ try{ const o = gdLocalCodes(); delete o[key]; localStorage.setItem(GD_LOCAL_CODES_KEY, JSON.stringify(o)); }catch(e){} }
function gdPrivateClose(){ document.querySelectorAll('.gd-priv').forEach(x=> x.remove()); }
function gdLobbyHTML(){
  const S = GD.s, r = S.room || {seats: []}, me = S.me.peerId, host = S.isHost, mySeat = S.mySeat(), id = CoopM.DUNGEONS[r.typeId] ? r.typeId : GD.typeId, dg = gdType(id);
  const seatTile = (x, i)=>{
    const label = `<span class="gd-seat-where">${escapeHtml(TX('ui.coop2-seat-' + i))}</span>`;
    if(!x) return `<div class="gd-seat seat-${i} is-empty">${label}<span class="dg1-seat-plus" aria-hidden="true">＋</span><b>${escapeHtml(TX('ui.ar3-seat-empty'))}</b><small>${escapeHtml(TX('ui.ui3-seat-cpu-start'))}</small></div>`;
    if(x.cpu) return `<div class="gd-seat seat-${i} is-cpu">${label}<span class="dg1-seat-plus" aria-hidden="true">🤖</span><b>${escapeHtml(TX('ui.coop2-cpu-name'))}</b><small>${escapeHtml(TX('ui.ui3-cpu-random'))}</small></div>`;
    const isHost = x.peerId === r.hostId, isMe = x.peerId === me;
    const state = isHost ? `👑 ${escapeHtml(TX('ui.ar3-host'))}` : !x.connected ? `📴 ${escapeHtml(TX('ui.ar3-away'))}` : x.ready ? `✅ ${escapeHtml(TX('ui.ar3-ready'))}` : `⏳ ${escapeHtml(TX('ui.ar3-not-ready'))}`;
    const look = isMe ? loadAvatar() : (x.avatar && typeof x.avatar === 'object' ? x.avatar : null);
    return `<div class="gd-seat seat-${i} ${isMe ? 'is-me' : ''} ${x.ready || isHost ? 'is-ready' : ''}${look ? ' ui16-seat' : ''}" ${look ? ui16LookAttrs(look) : ''}>${label}${look ? `<span class="ui16-seat-av">${avatarHTML(look, 30)}</span>` : ''}<b class="ui16-name">${look ? ui16NameHTML(look, x.name || '?') : escapeHtml(x.name || '?')}${isMe && x.name !== TX('ui.ar3-you') ? ` <em>(${escapeHtml(TX('ui.ar3-you'))})</em>` : ''}</b><small class="dg1-seat-state">${state}</small></div>`;
  };
  const mine = mySeat != null && r.seats[mySeat];
  const waiting = host && !S.canStart();
  const friends = GD.kind === 'live' && host ? gdFriendsHTML() : '';
  const kindNote = TX(GD.kind === 'live' ? 'ui.coop2-kind-live' : GD.kind === 'solo' ? 'ui.coop2-kind-solo' : 'ui.ar3-kind-local');
  const art = dg.art ? fieldArtOf(dg.art) : '', n = dg.floors.length;
  const types = gdOpenTypes(), others = types.length > 1 ? `<nav class="dg1-switch" aria-label="${escapeAttr(TX('ui.dungeon1-switch'))}"><span>${escapeHtml(TX('ui.dungeon1-switch'))}</span>${types.map(t=>{ const d = CoopM.DUNGEONS[t], on = t === id;
      return `<button type="button" class="dg1-switch-btn${on ? ' is-on' : ''}" data-gd-act="switch" data-type="${escapeAttr(t)}" ${on ? 'aria-current="true"' : ''} ${!host && !on ? `aria-disabled="true" title="${escapeAttr(TX('ui.ar3-waiting-host'))}"` : ''}>${d.icon} ${escapeHtml(gdThemedName(t))}</button>`; }).join('')}</nav>` : '';
  const track = `<ol class="dg1-track" style="--dg1-n:${n}" aria-label="${escapeAttr(TX('ui.coop2-group-facts', {floors: n, n: dg.players, energy: gdCost()}))}">${dg.floors.map((f, i)=> `<li class="dg1-part${f.boss ? ' is-boss' : ''}"><span class="dg1-stop"><i>${i + 1}</i></span><span class="dg1-part-ico" aria-hidden="true">${f.icon}</span><b>${escapeHtml(TX(f.nameKey))}</b><small>${f.boss ? escapeHtml(TX(f.boss.nameKey)) + ' · ' : ''}${escapeHtml(TX('ui.rb2-turns', {n: CoopM.partTurns(id, i)}))  }</small></li>`).join('')}</ol>`;
  const pay = Array.from({length: n}, (_, k)=> n - k).map(w=> `<span class="dg1-pay-cell"><b>${w}/${n}</b> ${Math.round(CoopM.runFactor(w, n) * 1000) / 10}%</span>`).join('');
  return gdHeadHTML(`👥 ${escapeHtml(TX('ui.ar-group-name'))}`, '') + `
    <div class="gd-lobby dg1-room" style="--dg1-a:${escapeAttr(dg.tint ? dg.tint[0] : '#2a2018')}; --dg1-b:${escapeAttr(dg.tint ? dg.tint[1] : '#140e0a')}">
      <section class="dg1-banner">${art ? `<img class="dg1-banner-art" src="${escapeAttr(art)}" alt="">` : ''}<span class="dg1-banner-ico" aria-hidden="true">${dg.icon}</span>
        <div class="dg1-banner-text"><h2>${escapeHtml(gdThemedName(id))}</h2>${dg.blurbKey ? `<p>${escapeHtml(TX(dg.blurbKey))}</p>` : ''}
          <p class="dg1-facts">${gdKindLine()}<span>${escapeHtml(TX('ui.coop2-group-facts', {floors: n, n: dg.players, energy: gdCost()}))}</span>${gdPayLineHTML()}</p></div></section>
      ${others}
      ${track}
      <div class="gd-seats-grid coop2-seats dg1-seats" style="--dg1-seats:${r.seats.length}" aria-label="${escapeAttr(TX('ui.ar3-seats'))}">
        ${r.seats.map(seatTile).join('')}
      </div>
      <p class="gd-people-line" id="gdPeople">${gdPeopleHTML(gdRoomCounts() || {fixed: true})} <span class="gd-note">${escapeHtml(kindNote)}</span></p>
      ${GD.kind === 'solo' ? '' : `<div class="gd-code-row"><span>${escapeHtml(TX('ui.ar3-code-label'))}</span><b class="gd-code" id="gdCode">${escapeHtml(GD.code)}</b><button type="button" class="btn small" data-gd-act="copy">📋 ${escapeHtml(TX('ui.ar3-copy'))}</button></div>`}
      <p class="dg1-rules">${escapeHtml(TX('ui.dungeon1-rules'))}</p>
      <details class="dg1-more"><summary>${escapeHtml(TX('ui.dungeon1-more'))}</summary>${''  }
        <h4 class="dg1-more-h">${escapeHtml(TX('ui.fp1-dungeon-rules'))}</h4>
        <ul><li>${escapeHtml(TX('ui.dungeon1-carry'))}</li><li>${escapeHtml(TX('ui.dungeon1-arrive', {min: CoopM.FREE_TURNS[0], max: CoopM.FREE_TURNS[1]}))}</li><li>${escapeHtml(TX('ui.dungeon1-rows'))}</li><li>${escapeHtml(TX('ui.rb2-how-turns'))}</li><li>${escapeHtml(TX('ui.dungeon2-clear'))  }</li>
          <li class="gd-deckline">🃏 ${escapeHtml(TX('ui.ar3-deck-line', {n: deckTotal(publicDeck(myDeckCounts))}))} · ⚡ ${escapeHtml(TX('ui.ar3-energy-line', {n: gdCost()}))}</li></ul>
        <p class="dg1-pay"><span>${escapeHtml(TX('ui.dungeon1-pay-title'))}</span>${pay}</p>
        <h4 class="dg1-more-h">${escapeHtml(TX('ui.fp1-multiplayer-rules'))}</h4>
        <ul><li class="coop2-how">${escapeHtml(TX('ui.coop2-how'))}</li></ul></details>
      ${friends}
    </div>
    <footer class="gd-foot">
      ${host ? `<button type="button" class="btn primary" data-gd-act="start" ${waiting ? 'aria-disabled="true"' : ''}>⚔️ ${escapeHtml(TX('ui.ar3-start'))}</button>${waiting ? `<small>${escapeHtml(TX('ui.ar3-need-ready'))}</small>` : ''}`
        : `<button type="button" class="btn ${mine && mine.ready ? '' : 'primary'}" data-gd-act="ready">${escapeHtml(mine && mine.ready ? TX('ui.ar3-not-ready-btn') : TX('ui.ar3-ready'))}</button><small>${escapeHtml(TX('ui.ar3-waiting-host'))}</small>`}
    </footer>`;
}
function gdDecorateBoard(m){
  const S = GD.s; if(!m || !m.coop || !S) return;
  const range = m._slotRange || 0, defs = getCardDefs();
  Object.values(S.pending).forEach(p=>{ if(p.kind !== 'play' || p.row == null) return;
    const rowEl = p.row ? document.querySelector(`#battlefieldInner .reserve-row[data-respid="1"][data-resrow="${p.row}"]`) : document.getElementById('rowMine'); if(!rowEl) return;
    const cells = rowEl.querySelectorAll(':scope > .board-card'), el = cells[p.slot + range]; if(!el || el.dataset.uid) return;
    const hc = m.players[1].hand.find(h=> h.uid === p.uid), d = hc && defs[hc.defId]; if(!d) return;
    el.className = 'board-card coop-pending'; el.removeAttribute('data-slot'); el.innerHTML = `<span class="coop-ghost">${cardIcoHTML(d)}</span><span class="coop-lock" aria-hidden="true">🔒</span>`; el.title = TX('ui.coop2-pending'); });
  const front = document.getElementById('rowMine'); if(front) front.dataset.coopOwner = gdRowLabel(m, 0);
}
function freeRetryNote(m){ const c = m.conquestNode, id = conquestNodeId(c.mapId, c.nodeId), n = mainConquestMaps().findIndex(x=> x.id === c.mapId), was = freeRetryLost(); if((n === 0 || n === 1) && !was.includes(id)) try{ localStorage.setItem(FREE_RETRY_KEY, JSON.stringify(was.concat(id))); }catch(e){} }
function cqMapPillMount(mainEl, label, map){
  const lay = mainEl && mainEl.parentElement; if(!lay) return; lay.querySelectorAll(':scope > .cq-pill-row').forEach(r=> r.remove());
  if(map && cqNoteFolded !== map.id) cqNoteFolded = null;
  const note = map && map.blurb && cqNoteFolded !== map.id ? map.blurb : '', n0 = map ? mapNumberOf(map.id) : null;
  const head0 = map ? `${n0 == null ? '' : `<b class="cq-n">${n0}</b> `}${escapeHtml(map.icon || '')} ${escapeHtml(map.name)}` : escapeHtml(label);
  lay.insertAdjacentHTML('beforeend', `<div class="cq-pill-row"><button type="button" class="cq-pill" id="cqMapPill" aria-haspopup="menu" aria-expanded="false" aria-label="${escapeAttr(TX('ui.uiux1d2-pick', {name: map ? `${n0 == null ? '' : n0 + ' '}${map.name}` : label}))}"><span>${head0}</span> <i aria-hidden="true">▾</i></button>${note ? `<button type="button" class="cq-note" id="cqMapNote" title="${escapeAttr(note)}">${escapeHtml(note)}</button>` : ''}</div>`);
  mainEl.classList.toggle('has-note', !!map); mainEl.classList.add('has-bar');
  const b = lay.querySelector('#cqMapPill'), row = b.parentElement;
  mainEl.querySelectorAll(':scope > .conquest-world-btn, :scope > .conquest-fs-btn, :scope > .conquest-admin-btn, :scope > .conquest-home-btn').forEach(x=> row.appendChild(x));
  cqBarPlace(mainEl, row); requestAnimationFrame(()=> cqBarPlace(mainEl, row)); setTimeout(()=> cqBarPlace(mainEl, row), 500)  ; b.onclick = ()=> cqMapMenu(b);
  const n = row.querySelector('#cqMapNote'); if(n) n.onclick = ()=>{ cqNoteFolded = map.id; n.style.maxHeight = n.offsetHeight + 'px'; void n.offsetHeight; n.classList.add('is-gone'); setTimeout(()=>{ n.remove(); cqBarPlace(mainEl, row); }, reducedMotion() ? 0 : 350); };
}
function swapOptsFor(item){ return item && item.teach === 'lumber' ? {anyCost: true, legacy: true} : item && item.forced ? {legacy: true} : null; }
function deckSwapSuggestion(outId, skip){
  const defs = getCardDefs();
  const pool = getDraftableIds().filter(id=> defs[id] && !defs[id].locked && ownedForDeck(id) && (!(defs[id].cost > 0) || pitchingUnlocked()) && !pl1SwapNeverOffer(id, defs));
  return window.BramblewoodDeckCheck.suggest(myDeckCounts, pool, {defs, swapClearlyBetter, swapOutAllowed: (o, i)=> swapOutAllowed(o, i, !!outId), strength: swapStrength,
    eligible: swapEligibleDef, copyLimit: id=> deckCopyLimit(id, defs), costBracket: swapCostBracket, levelOf: getCardLevel, leaderId: myLeaderId, only: outId}, skip);
}
function dominatedDeckCard(id){
  const defs = getCardDefs(), d = defs[id]; if(!swapEligibleDef(d)) return null;
  const ids = Object.keys(myDeckCounts || {}).filter(k=> myDeckCounts[k] > 0 && k !== id && swapEligibleDef(defs[k]) && swapOutAllowed(k, id) && (swapMuchBetterOn() || strictlyDominates(d, defs[k])) && swapClearlyBetter(d, defs[k]));
  const pw = x=> (x.attack||0) + (x.health||0);
  return ids.sort((a, b)=> pw(defs[a]) - pw(defs[b]) || (defs[b].cost||0) - (defs[a].cost||0) || a.localeCompare(b))[0] || null;
}
function pl1SwapNeverOffer(k, defs){ const d = (defs || getCardDefs())[k]; if(!d) return true;
  return pl1SwappedOut().has(k) || starterDeckCardIds().has(k) || d.rarity === 'starter' || d.rarity === 'basic' || !!d.basic || !!d.tutorial || (d.attack||0) + (d.health||0) <= 3; }
function mapDockMount(map, body, mainEl, trailOn, fogShown, visibleFlags){
  const lay = mainEl.parentElement; if(!lay) return; lay.querySelectorAll(':scope > .map-dock').forEach(d=> d.remove());
  if(!trailOn || matchState) return; const node = mapDockNode(map, visibleFlags, fogShown); if(!node) return;
  const key = node.key; lay.insertAdjacentHTML('beforeend', `<div class="map-dock" id="mapDock">${fightSheetHTML(map, node, {id: 'mapDockFight', one: true, kicker: dockKicker(map, node)})}<button type="button" class="btn ghost map-dock-details" id="mapDockDetails">${escapeHtml(_t('Details'))}</button></div>`);
  const fb = lay.querySelector('#mapDockFight'); if(fb) fb.addEventListener('click', ()=> startConquestMatch(map.id, key, {stage: true}));
  const db = lay.querySelector('#mapDockDetails'); if(db) db.addEventListener('click', ()=>{ conquestDetailsKey = key; conquestSelectedNodeKey = key; renderConquestSubTab(body); });
  storyBossPrefetch(map.id, node);
  mainEl.style.setProperty('--dock-h', lay.querySelector('#mapDock').offsetHeight + 'px');
  nav3Coins();
}
function offlineRaidPanelHTML(){
  const st = currentOfflineRaid();
  if(!st) return '';
  const b = st.boss, pct = Math.max(0, Math.min(100, Math.round(st.remaining/st.max*100)));
  const msLeft = (st.cycle+1) * Ghosts.RAID.CYCLE_DAYS*24*3600*1000 - Date.now();
  const daysLeft = Math.max(1, Math.ceil(msLeft / (24*3600*1000)));
  const party = st.party.slice().sort((a,b)=> b.damage - a.damage);
  const defs = getCardDefs();
  return `<div class="panel offline-raid-panel">
    <h2>${raidBossIconHTML(b, b.icon)} ${escapeHtml(b.name)} ${st.defeated ? raidRespawnHTML(b, st, Ghosts.RAID.CYCLE_DAYS*24*3600*1000, 'or-week')   : `<span class="or-week">This week's raid · ${daysLeft} day${daysLeft===1?'':'s'} left</span>`}</h2>
    <p class="panel-sub">${escapeHtml(b.blurb||'')} Every deck that fights it this week chips down one shared health pool.</p>
    <div class="or-hp"><div class="raid-boss-hp-bar"><div class="raid-boss-hp-bar-fill" style="width:${pct}%"></div></div><span><b>${raidNum(st.remaining)}</b> / ${raidNum(st.max)} HP</span></div>
    <div class="or-actions">${st.defeated ? `<span class="conquest-rank-badge">🏆 Defeated this week — a new boss arrives in ${daysLeft} day${daysLeft===1?'':'s'}</span>`
      : `<button class="btn primary" id="offlineRaidFightBtn">⚔️ Fight (${ENERGY_COST.onlineRaid}⚡) — boss bramble ${st.nextCastleHp} HP</button>`}</div>
    <h3 class="or-party-h">Raid party this week <span class="or-count">${party.length} decks</span></h3>
    <div class="or-party">${party.map(p=>{
      const top = Object.keys(p.deck||{}).sort((x,y)=> (p.deck[y]-p.deck[x])).slice(0,3).map(id=> defs[id] ? defs[id].icon : '').join('');
      return `<div class="or-raider ${p.owner===myGhostOwnerId()?'is-me':''}" title="${escapeAttr((p.source==='seed'?'Stand-in raider':'Player deck')+' · '+Object.keys(p.deck||{}).map(id=> defs[id]?defs[id].name+' ×'+p.deck[id]:id).join(', '))}">
        ${p.avatar ? avatarHTML(p.avatar, 30) : '<span class="or-av">🛡️</span>'}
        <span class="or-name">${escapeHtml(p.owner===myGhostOwnerId() ? 'You' : (p.name||'Raider'))}</span>
        <span class="or-deck">${top}</span>
        <span class="or-dmg">−${p.damage}</span></div>`; }).join('')}</div>
  </div>`;
}
function startOfflineRaidMatch(){
  if(expeditionGuardStart(startOfflineRaidMatch)) return;
  const st = currentOfflineRaid();
  if(!st || st.defeated) return;
  if(!deckSizeOkOrWarn()) return;
  if(!spendEnergy(ENERGY_COST.onlineRaid)){
    energyShortToast(ENERGY_COST.onlineRaid);
    return;
  }
  const boss = st.boss;
  bumpQuestCounter('raidsJoined', 1);
  const myFightDeck = ownedDeckForMatch(myDeckCounts);
  const engine = makeSimEngine(getCardDefs(), nextMatchRng(), {recordEvents:true, suddenDeathCastles:false});
  const sideOf = id=> id===1?'A':'B';
  const myCharacter = myCastleDef();
  const castle = st.nextCastleHp;
  const players = {
    1: engine.newPlayer(1, myFightDeck, myCharacter),
    2: engine.newPlayer(2, boss.deck, {id:'raid-boss-'+boss.id, name:boss.name, health:brambleHp(castle), effects:{}}),
  };
  const deckTotals = {1: players[1].deck.length, 2: players[2].deck.length};
  const stats = {};
  engine.draw(players[1], 3, 'A', stats, []);
  engine.draw(players[2], 3, 'B', stats, []);
  storyBeforeFight();
  matchState = {engine, players, sideOf, stats, over:false, winner:0, selectedUid:null, log:[], round:1, resolving:false,
    mode:'raidOffline', active:1, turnDone:{1:false,2:false}, awaitingPass:false, deckTotals, speedMult:1,
    raidBoss: boss, raidCycle: st.cycle, raidCastleStart: castle, opponentName: boss.name, leaderDefId: matchLeaderId(), leaderUid: null};
  const me = {name: (myProfile && myProfile.name) || 'You', deck: (getActiveDeck()||{}).name || 'My Deck', avatar: loadAvatar()};
  showVsScreen(me, {name: boss.name, deck: `${castle} HP of ${raidNum(st.remaining)} left`, avatar: {character:'otter', color:'night', title:'newcomer'}, icon: boss.icon, art: raidBossArt(boss)}).then(()=> renderPlay());
}
function net1RaidSince(cur, inst, now){
  if(!cur || cur.inst !== inst || !cur.full || !(now - cur.full < NET1_RAID_FULL_MS) || !(cur.maxAt > 0) || !Array.isArray(cur.rows)) return '';
  return new Date(Math.floor((cur.maxAt - NET1_RAID_OVERLAP_MS) / 60e3) * 60e3).toISOString();
}
function net1WorldCheck(){
  if(typeof document !== 'undefined' && document.hidden && Date.now() - net1WorldCheckAt < 9*60*1000) return;
  net1WorldCheckAt = Date.now(); checkWorldEvents();
  raidStruckSince().then(async s=>{ if(s && await checkRaidFalls()) try{ localStorage.setItem(RAID_STRUCK_KEY, JSON.stringify(s)); }catch(e){} }).catch(()=>{});
}
function raidLocale(){ try{ const c = (window.BramblewoodI18n && window.BramblewoodI18n.current && window.BramblewoodI18n.current()) || 'en';
  return (typeof Intl !== 'undefined' && Intl.NumberFormat.supportedLocalesOf([c]).length) ? c : undefined; }catch(e){ return undefined; } }
function raidNum(n){ return Math.round(Number(n) || 0).toLocaleString(raidLocale()); }
function raidCardIds(def){ const defs = getCardDefs(); return Object.keys(defs).filter(id=>{ const s = (defs[id] || {}).source; return s && s.kind === 'raid' && s.id === def.id && !isEasterEgg(defs[id]); }); }
function raidFieldCardsHTML(rules){
  const rows = fieldConditionRows(rules || {}); if(!rows.length) return '<p class="panel-sub">No field effects.</p>';
  return rows.map((row, i)=>{ const hidden = fieldRowHidden(row.key);
    const def = {id:'__fieldcond', name: row.name.replace(/ · .*$/, ''), icon: row.icon, art: hidden ? '' : fieldArtOf(fieldArtKeyOfRow(row, rules)), rarity:'common', field:{label:'🌿 <span class="fl-w">Environment</span>', title: hidden ? '?' : row.text}};
    const card = matchFieldTileHTML(def, `field-cond env-card biome-${fieldEnvBiome(row.key)}`, `tabindex="0" role="img" style="--i:${i}" title="${escapeAttr(row.name + ': ' + (hidden ? fieldRowQTip(row) : row.text))}" aria-label="${escapeAttr('Environment: ' + row.name + '. ' + (hidden ? fieldRowQTip(row) : row.text))}"`,
      `<div class="env-line">${hidden ? '?' : escapeHtml(row.short || '')}</div><div class="env-ribbon" aria-hidden="true">Environment</div>`);
    return `<figure class="ar2-rule">${card}<figcaption><b>${row.icon} ${escapeHtml(row.name)}</b><span>${hidden ? (fieldRowGateTip(row) ? `<i>? ${escapeHtml(fieldRowGateTip(row))}</i>` : '<i>? You learn what it does the first time it happens in a fight.</i>') : keywordizeHTML(escapeHtml(row.text))}</span></figcaption></figure>`; }).join('');
}
function raidHubCardHTML(def){
  const st = currentRaidStateFor(def), me = myGhostOwnerId(), p = RaidM.participationOf(def, st, me);
  const pct = st.total ? Math.ceil(st.remaining / st.total * 100) : 0;
  const status = st.defeated ? raidRespawnHTML(def, st, null, 'rh-status')
    : `<span class="rh-status"><span class="rh-hp" aria-hidden="true"><span style="width:${Math.max(0, Math.min(100, st.fraction * 100)).toFixed(1)}%"></span></span><b>${pct}%</b> ${escapeHtml(TX('ui.raid-hub-hp-left'))}</span>`;
  const costs = (def.parts || []).map(x=> RaidM.attemptCost(def, x.id, st.stage)), en = costs.map(c=> c.energy), lo = Math.min(...en), hi = Math.max(...en);
  return `<button type="button" class="rh-card${st.defeated ? ' is-down' : ''}${p.participant ? ' is-in' : ''} map-theme-${escapeAttr(raidGroundOf({raidDef: def}))}" data-raid-open="${escapeAttr(def.id)}" aria-label="${escapeAttr(TX('ui.raid-hub-open', {name: def.name || def.id}))}">
    <span class="rh-art">${raidBossIconHTML(def, def.icon || '🐙')}</span>
    <span class="rh-body">
      <span class="rh-name"><b>${escapeHtml(def.name || def.id)}</b>${st.stage && !st.defeated ? ` <span class="r2-stage">${escapeHtml(st.stage.name)}</span>` : ''}</span>
      ${status}
      ${p.fights ? `<span class="rh-me"><small>${escapeHtml(TX('ui.raid-taking-part'))}</small> ${escapeHtml(raidParticipationText(p))}</span>` : ''}
      ${p.fights ? `<span class="rh-rank">${raidTotalRankBadgeHTML(p.damage, {none: true})}${(()=>{ const nx = RaidM.raidTotalRankNext(p.damage); return nx ? ` <small>${escapeHtml(TX('ui.raid-total-rank-next', {n: Math.round(nx.need).toLocaleString(raidLocale()), nextRank: nx.rank}))}</small>` : ''; })()}</span>` : ''  }
      <span class="rh-tags">${st.instance > 1 ? `<span class="rh-tag">${escapeHtml(TX('ui.raid-instance', {n: st.instance}))}</span>` : ''}${raidAutoOpen(def) ? `<span class="rh-tag is-auto">🤖 ${escapeHtml(TX('ui.raid-auto-open'))}</span>` : ''}</span>
    </span>
    ${st.defeated ? '' : `<span class="rh-go" aria-hidden="true">⚔️ ${escapeHtml(TX('ui.raid2-fight'))} · ${costs[0].tickets} 🎫 ${lo === hi ? lo : lo + '–' + hi} ⚡</span>`}</button>`;
}
async function liveFetchRaidAllies(def, cycle){
  const key = def.id+':'+cycle, cur = raidAllyCache[key];
  if(cur && Date.now() - cur.at < 2*60*1000) return cur.rows;
  if(!sbClient || LiveData.available===false) return [];
  try{
    const { data, error } = await sbClient.from('raid_week_attempts').select('owner_id, display_name, deck, fought_at').like('boss_id', def.id+':%').eq('cycle', cycle).order('fought_at', {ascending:false}).limit(60);
    if(error){ if(liveTableMissing(error)) LiveData.available = false; return []; }
    raidAllyCache[key] = {at: Date.now(), rows: data || []};
    return raidAllyCache[key].rows;
  }catch(e){ return []; }
}
function startRaidPartMatch(def, partId){
  if(expeditionGuardStart(()=> startRaidPartMatch(def, partId))) return;
  const st = currentRaidStateFor(def);
  const f = RaidM.fightFor(def, st, partId, raidStageOpts());
  if(!f || f.locked || f.defeated) return;
  if(def.trench && TrenchM){ let classic = false; try{ classic = adminModeEnabled && localStorage.getItem('bramblewood_classic_trench') === '1'; }catch(e){}
    if(classic) openTrenchSetup(def, partId); else startRaidFullBattle(def, partId, f, st); return; }
  if(!deckSizeOkOrWarn()) return;
  if(!payRaidAttempt(def, partId, st)) return;
  bumpQuestCounter('raidsJoined', 1);
  let defs = getCardDefs(), deck = f.deck;
  if(f.stripAbilities){
    defs = Object.assign({}, defs); deck = {};
    Object.keys(f.deck).forEach(id=>{ if(!defs[id]) return; const nid = id+'~exposed'; defs[nid] = Object.assign({}, defs[id], {id:nid, effects:{}, name: defs[id].name+' (exposed)'}); deck[nid] = f.deck[id]; });
  }
  if(f.bossAtk || f.bossHp){ defs = Object.assign({}, defs); const d2 = {};
    Object.keys(deck).forEach(id=>{ if(!defs[id]) return; const nid = f.stripAbilities ? id : id + '~raid'; defs[nid] = RaidM.stageCard(Object.assign({}, defs[id], {id:nid}), f); d2[nid] = deck[id]; }); deck = d2;
    matchDefsOverlay = {}; Object.keys(deck).forEach(id=>{ matchDefsOverlay[id] = defs[id]; }); }
  if(defs === getCardDefs()) defs = Object.assign({}, defs); const myFightDeck = ownedDeckForMatch(myDeckCounts, defs);
  const engine = makeSimEngine(defs, nextMatchRng(), {recordEvents:true, suddenDeathCastles:false, rules: f.fieldRules});
  const sideOf = id=> id===1?'A':'B';
  const myCharacter = Object.assign({}, myCastleDef()); myCharacter.health = guildScaledBramble(myCharacter.health || 30, f.castleHpPct);
  const players = {1: engine.newPlayer(1, myFightDeck, myCharacter), 2: engine.newPlayer(2, deck, {id:'raid-'+def.id+'-'+partId, name: f.part.name, health: brambleHp(f.castleHp), effects:{}})  };
  { const r = (RaidM && RaidM.raidShield) ? RaidM.raidShield(raidDefScaled(def), st, partId) : null; if(r){ const q = players[2].hq; q.shield = r.shield; q.maxShield = r.shield; q.shieldLayers = r.shield > 0 ? [r.shield] : []; } }
  const deckTotals = {1: players[1].deck.length, 2: players[2].deck.length};
  const stats = {};
  engine.draw(players[1], 3, 'A', stats, []); engine.draw(players[2], 3, 'B', stats, []);
  storyBeforeFight();
  matchState = {engine, players, sideOf, stats, over:false, winner:0, selectedUid:null, log:[], round:1, resolving:false,
    mode:'raidOffline', active:1, turnDone:{1:false,2:false}, awaitingPass:false, deckTotals, speedMult:1,
    raidBoss: {id: def.id+':'+partId, name: `${def.name} — ${f.part.name}`, strength: 6, deck: f.deck}, raidDef: def, raidPart: partId, raidCycle: st.cycle,
    raidCastleStart: brambleHp(f.castleHp), raidRoundCap: f.rounds, opponentName: f.part.name, leaderDefId: matchLeaderId(), leaderUid: null,
    raidFieldRules: f.fieldRules, raidStage: f.stage || null, raidStageText: st.stage ? raidStageText(st.stage) : ''};
  const me = {name: (myProfile && myProfile.name) || 'You', deck: (getActiveDeck()||{}).name || 'My Deck', avatar: loadAvatar()};
  showVsScreen(me, {name: `${f.part.icon||''} ${f.part.name}`, deck: `${def.name}${f.stage ? ' · ' + String(f.stage).toUpperCase() : ''} · bramble ${brambleHp(f.castleHp)} · ${f.rounds} turns`, avatar: {character:'otter', color:'night', title:'newcomer'}}).then(()=> renderPlay());
}
function raidShieldLineHTML(def, st){ const n = raidShieldNow(def, st); if(!(n > 0)) return '';
  return `<p class="r3-note mx-raid-shield" title="${escapeAttr(TX('ui.mx-raid-shield-tip'))}"><span aria-hidden="true">🔷</span> ${escapeHtml(TX('ui.mx-raid-shield', {n}))}</p>`; }
function raidTune(def, k){ const v = def && def.tuning && def.tuning[k]; return (typeof v === 'number' && isFinite(v)) ? v : RAID_TUNE_DEFAULTS[k]; }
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
function raidReplayReserveDrop(m, side, uid){
  const pid = side === 'A' ? 1 : 2, rows = m && m.replayReserve && m.replayReserve[pid]; if(!rows) return false;
  let hit = false; rows.forEach(o=> Object.keys(o).forEach(sl=>{ if(String(o[sl]) === String(uid)){ delete o[sl]; hit = true; } }));
  if(hit && typeof document !== 'undefined'){ const el = boardCardEl(uid); if(el && el.closest('.reserve-row')){ const e = document.createElement('div'); e.className = 'board-card empty-slot'; e.setAttribute('aria-hidden', 'true'); el.replaceWith(e); } }
  return hit;
}
function raidTotalRankBadgeHTML(total, opts){
  opts = opts || {}; if(!RaidM || !RaidM.raidTotalRank) return '';
  const t = Math.max(0, Math.round(Number(total) || 0)), rank = RaidM.raidTotalRank(t), next = RaidM.raidTotalRankNext(t);
  if(!rank && !opts.none) return '';
  const fmt = n=> Math.round(n).toLocaleString(raidLocale());
  const tip = TX('ui.raid-total-rank-tip', {n: fmt(t), next: next ? TX('ui.raid-total-rank-next', {n: fmt(next.need), nextRank: next.rank}) : TX('ui.raid-total-rank-top')});
  const cls = rank ? 'rank-' + rank + (/^U+$/.test(rank) ? ' is-u' : '') : 'is-none';
  return `<span class="conquest-rank-badge raid-total-rank ${escapeAttr(cls)}" title="${escapeAttr(tip)}">${escapeHtml(rank ? TX('ui.raid-total-rank', {raidRank: rank}) : TX('ui.raid-total-rank-none'))}</span>`;
}
function raidReplayPart(m){
  if(!m || m.mode !== 'raidOffline' || !m.raidDef || m.raidPart == null) return null;
  const id = m.raidDef.id, part = m.raidPart, old = m.raidDef;
  return ()=>{ let def = null; try{ def = liveRaidDefs().find(d=> d.id === id) || null; }catch(e){} startRaidPartMatch(def || old, part); };
}
function loadTutorial2Done(){ try{ return localStorage.getItem(TUTORIAL2_KEY) === '1'; }catch(e){ return false; } }
function tutorialPairDone(){
  try{ const done = (loadConquestProgress().completed || []).map(String);
    return (loadTutorialDone() || done.includes('mtut:tutorial')) && (loadTutorial2Done() || done.includes('mtut:tutorial2'));
  }catch(e){ return false; }
}
function tutorialStageOpponentDeck(stage, pick){
  const rival = rivalOf(pick);
  const ownOnly = (f, w)=>{ const d = getCardDefs(), by = x=> basicCardIds(x).filter(id=> (d[id].wait||0)===w); return f==='both' ? [...by('otters'), ...by('hummingbirds')] : by(f); };
  const rWait0 = ownOnly(rival, 0), rWait1 = ownOnly(rival, 1);
  if(stage===2){
    const defs = getCardDefs();
    const aggressive = rWait0.filter(id => (defs[id].attack||0) >= 2);
    return countsFromIds(aggressive.length ? aggressive : rWait0, 3);
  }
  if(stage===6) return countsFromIds(rWait0.concat(rWait1), 2);
  const defs = getCardDefs();
  const weak = ids=> ids.slice().sort((a,b)=> ((defs[a].attack||0)-(defs[b].attack||0)) || ((defs[a].health||0)-(defs[b].health||0)) || (a<b?-1:1));
  const flies = id=> !!((defs[id].effects||{}).flying);
  const calm = id=> { const fx = defs[id].effects||{}; return !fx.quick && !fx.swarm && !fx.antiAir && !fx.boomerang; };
  if(pick==='otters'){
    const tot = ids=> ids.slice().sort((a,b)=> ((defs[a].attack||0)+(defs[a].health||0)) - ((defs[b].attack||0)+(defs[b].health||0)) || (a<b?-1:1));
    const ground = tot([...new Set([...ownOnly('otters', 0), ...sharedBasicIds().filter(id=> (defs[id].wait||0)===0)])].filter(id=> !flies(id) && calm(id)));
    const ids = weak(rWait0.filter(flies)).slice(0,1).concat(ground.slice(0,2));
    if(ids.length >= 2) return countsFromIds(ids, 3);
  }
  const pool = [...new Set([...rWait0, ...sharedBasicIds().filter(id=> (defs[id].wait||0)===0)])].filter(calm);
  const three = weak(pool.length >= 3 ? pool : rWait0).slice(0,3);
  const counts = countsFromIds(three, 3);
  three.forEach(id=>{ if(flies(id) && three[0] !== id){ const cut = (counts[id]||0) - 1; if(cut > 0){ counts[id] = 1; counts[three[0]] = (counts[three[0]]||0) + cut; } } });
  return counts;
}
function pl1FactionStartCards(key){
  const defs = getCardDefs(), pool = pl1FactionPool(key), f = FACTION_SHOWCASE[key] || {cards:[]};
  const commons = pool.filter(id=> (defs[id].rarity||'common') === 'common').sort();
  const starters = pool.filter(id=> defs[id].rarity === 'starter').sort();
  const out = commons.slice(0, 3);
  [...starters, ...f.cards].forEach(id=>{ if(out.length < 3 && defs[id] && !out.includes(id)) out.push(id); });
  return out;
}
function tutorialPlainDeckStripped(deck, st){
  const keep = new Set(tutorialKeepSkills(st)), defs = getCardDefs(), out = {};
  Object.entries(deck||{}).forEach(([id, n])=>{
    const d = defs[id];
    const eff = d && d.effects ? d.effects : {}, drop = Object.keys(eff).filter(k=> !keep.has(k));
    if(!d || !drop.length){ out[id] = (out[id]||0) + n; return; }
    const did = id + '~tut' + st, kept = {}; Object.keys(eff).forEach(k=>{ if(keep.has(k)) kept[k] = eff[k]; });
    matchDefsOverlay[did] = Object.assign({}, d, {id: did, derivedFrom: id, effects: kept, locked: false});
    out[did] = (out[did]||0) + n;
  });
  return out;
}
function eggChoiceForNewCopy(id){ try{ const a = myCardCopies[id] || [], c = a[a.length - 1]; if(c && c.uid) queueEggChoice(id, c.uid); }catch(e){} }
function fightRewardPayLocal(m){
  const fr = m && m.fightReward; if(!fr || fr.settled || fr.asked) return;
  fr.settled = true; fr.by = 'browser'; if(fr.noted && !fightPayTake(m.fightSession)) return;
  Object.entries(fr.local).forEach(([k, v])=> grantCurrency(k, v));
}
function expResultRunHTML(m){ const run = m.rogue && m.rogue.v4 && m.rogue.kind !== 'boss' ? expeditionLoad().run : null; if(!run) return ''; const k = m.winner === 1 ? 'w' : m.winner === 2 ? 'l' : 'd', max = BramblewoodRogue.EX.HEARTS;
  return `<p class="ex4-res" role="status"><span aria-hidden="true">${'❤️'.repeat(run.hearts)}${'🤍'.repeat(Math.max(0, max - run.hearts))}</span> ${escapeHtml(TX('ui.exs-res-' + k, {n: run.wins, max: BramblewoodRogue.EX.WIN}))}</p>${k === 'l' && !run.over ? `<p class="ex4-restip"><span aria-hidden="true">💡</span> ${escapeHtml(TX('ui.exs-tip'))}</p>` : ''}${run.healed ? `<p class="ex4-restip">❤️ ${escapeHtml(TX('ui.exs-heart-back'))}</p>` : ''}`; }
function expV4Deck(s, tag, ov){
  const army = Object.assign({}, s.army), base = referenceBaseDefs(); if(s.leader && base[s.leader]) army[s.leader] = (army[s.leader] || 0) + 1;
  const levels = {}; Object.keys(army).forEach(id=> levels[id] = EXP_LEVEL);
  const tmp = {}, raw = expeditionArmyDeck(Object.assign({}, s, {army, levels}), base, tmp), deck = {}; let leader = null;
  Object.keys(raw).sort().forEach(did=>{ const id = did + tag, d = tmp[did]; ov[id] = Object.assign({}, d, {id});
    if(d.derivedFrom === s.leader && !leader){ leader = id; if(raw[did] > 1) deck[id] = raw[did] - 1; } else deck[id] = raw[did]; });
  return {deck, leader};
}
function vis4MapCardsHTML(map, node){
  try{
    if(!map || !node || node.virtual || node.pro || node.kind === 'tutorial') return '';
    const defs = getCardDefs(), ids = mapPoolIds(map.id).filter(id=>{ const d = defs[id]; return d && !d.token && !d.test && !isEasterEgg(d); }); if(!ids.length) return '';
    const reach = adminModeEnabled ? Infinity : trackMapReached();
    const shown = ids.filter(id=> adminModeEnabled || rarityRevealedForPlayer(defs[id].rarity, reach)), lockedN = ids.length - shown.length;
    const tiles = vis4MapCardTilesHTML(shown, defs);
    const lock = lockedN ? `<span class="vis4-mc-locked" tabindex="0" data-zoom-tip="${escapeAttr(TX('ui.vis4-map-cards-locked', {n: lockedN}))}" aria-label="${escapeAttr(TX('ui.vis4-map-cards-locked', {n: lockedN}))}">🔒 +${lockedN}</span>` : '';
    return `<details class="vis4-map-cards" ${window.innerWidth > 700 ? 'open' : ''}><summary class="vis4-mc-h">${escapeHtml(TX('ui.vis4-map-cards'))}</summary><div class="vis4-mc-row">${tiles}${lock}</div></details>`;
  }catch(e){ return ''; }
}
function vis4MapCardTilesHTML(ids, defs, opts){
  defs = defs || getCardDefs(); const packs = !!(opts && opts.packs);
  { const base = {}, lv = typeof mapui2Show !== 'undefined' ? mapui2Show : null; ids.forEach(id=>{ const b = eng23MapDef(id, defs, lv); if(b) base[id] = b; }); defs = Object.assign({}, defs, base); }
  const big = !!(opts && opts.large);
  return ids.slice().sort((a, b)=> roadRarityStep(defs[a].rarity) - roadRarityStep(defs[b].rarity) || String(defs[a].name).localeCompare(String(defs[b].name))).map(id=>{ const d = defs[id];
    if(!adminModeEnabled && isCardHiddenForPlayer(d)) return big ? `<span class="vis4-mc-card is-mystery is-large" role="img" aria-label="A mystery card"><span class="cnp-rw-back bw-back bk-unit">❓</span></span>`
      : `<span class="vis4-mc-card is-chip is-mystery" role="img" aria-label="A mystery card">${cardChipHTML(d, {mystery:true})}</span>`;
    const pt = packs && !big ? basicPackTierOf(d) : 0, tag = pt ? `<small class="pk1-mc-pack" title="${escapeAttr(packTierName(pt) || TX('ui.rw5-where-pack-later'))}">📦 ${escapeHtml(TX('ui.pk1-in-pack', {n: pt}))}</small>` : '';
    return `<span class="vis4-mc-card${big ? ' is-large' : ' is-chip'}${tag ? ' has-pk1-tag' : ''}" role="img" tabindex="0" data-zoom="${escapeAttr(id)}" data-zoom-base="1"${opts && opts.why ? ` data-zoom-why="${escapeAttr(opts.why)}"` : ''} aria-label="${escapeAttr(d.name)}">${big ? cardTileHTML(d, {inPlay:true, size:'full'}) : cardChipHTML(d, {noDefid:true})}${tag}${opts && opts.power && typeof ui28PowerBadgeHTML === 'function' ? ui28PowerBadgeHTML(id)   : ''}</span>`; }).join('');
}
function ui13IsBaby(id, defs){ const d = (defs || getCardDefs())[id]; return cardKindOf(d) === 'baby'; }
function rv2CountText(x, y, tg){
  if(!tg) return TX('ui.rv2-count-free', {x, y});
  return tg.m ? TX('ui.rv2-count', {x, n: tg.n, y, m: tg.m}) : TX('ui.rv2-count-new', {x, n: tg.n});
}
function ux8CardSkillKeys(d){
  const base = ui18CardSkillKeys(d), ls = (d && d.levelSkills) || {}, first = new Map(), fk = k=> typeof eng35FusedKey === 'function' ? eng35FusedKey(k) : k;
  Object.keys(ls).map(Number).sort((a, b)=> a - b).forEach(L=>{ const o = ls[L] || ls[String(L)] || {}; Object.keys(o).forEach(k=>{ if(skillValOn(o[k]) && !first.has(fk(k))) first.set(fk(k), L); }); });
  return base.map(x=> ({key: x.key, lvl: first.has(x.key) ? first.get(x.key) : x.lvl}));
}
function ui35CodexOf(mapId){ try{ const e = UI35_CODEX[mapId]; if(!e) return null; const m = new Map(); (e.sig || []).forEach(k=>{ if(skillDefOf(k)) m.set(k, 'sig'); }); (e.side || []).forEach(k=>{ if(skillDefOf(k) && !m.has(k)) m.set(k, 'side'); }); return {map: m, e}; }catch(x){ return null; } }
function ui22McTile(id, defs, role, label, fight){
  return ui39PlainTileHTML(id, defs, '', {cls: `ui40-tile ui22-rwt is-${role}`, pills: `<b class="ui47-used ui22-fight" title="${escapeAttr(fight.name)}" aria-label="${escapeAttr(fight.code + ' ' + fight.name)}" data-ui22-fight="${escapeAttr(fight.code)}">${escapeHtml(fight.code)}</b><b class="ui22-pill ui47-role is-${role}" data-ui22-role="${role}">${escapeHtml(label)}</b>`});
}
function mc3TutList(){ return [...new Set(ui43TutorialCards().concat([...mc3DeckCards().keys()]))]; }
function ui29Save(){ try{ localStorage.setItem(UI29_PICKS_KEY, JSON.stringify(ui29Picks)); localStorage.setItem(UI29_ADD_KEY, JSON.stringify(ui29Added)); }catch(e){} }
function ui29OtherName(k){ return ({starter: TX('ui.ui29-list-starter'), base: TX('ui.ui29-list-base'), otters: TX('ui.ui29-list-otters'), hummingbirds: TX('ui.ui29-list-hummingbirds'), shared: TX('ui.ui29-list-shared')})[k] || k; }
function ui29MapsLine(t){
  const [a, b] = packMapRange(t), inR = n=> n != null && n >= a && n <= b;
  const mains = mainConquestMaps().filter(m=> inR(mapNumberOf(m.id))).map(m=> m.name);
  const subs = (typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : []).filter(m=> m.sub && !packListSkipped(m) && inR((()=>{ try{ return mapUnlockNumberOf(m.id); }catch(e){ return null; } })())).map(m=> m.name);
  return `<p class="panel-sub ui29-maps" data-ui29-maps="${a}-${b}">${escapeHtml(TX('ui.ui29-draws', {a, b, maps: mains.join(', ')}))}${subs.length ? '<br>' + escapeHtml(TX('ui.ui29-side-maps', {maps: subs.join(', ')})) : ''}</p>`;
}
function ui29WireShop(root){
  if(!root || root.__ui29) return; root.__ui29 = true;
  const go = e=>{ const el = e.target && e.target.closest && e.target.closest('[data-ui29-open]'); if(!el || !adminModeEnabled) return false; e.preventDefault(); e.stopPropagation(); ui29OpenPackEditor(el.dataset.ui29Open); return true; };
  root.addEventListener('click', go, true);
  root.addEventListener('keydown', e=>{ if(e.key === 'Enter' || e.key === ' '){ const el = e.target && e.target.closest && e.target.closest('.ui29-shelf-edit'); if(el) go(e); } }, true);
}
function ui16VsArtStageHTML(map, node, enemyChar){
  let leaders = []; try{ leaders = leadersShownFor(node, map && map.id).slice(0, 2); }catch(e){}
  const defs = getCardDefs(), br = enemyChar || null, brArt = br && br.art ? String(br.art) : '';
  if(!leaders.length && !brArt) return '';
  const fig = (kind, name, art, icon)=> `<figure class="ui16-vs-fig is-${kind}" role="img" aria-label="${escapeAttr(TX(kind === 'leader' ? 'ui.ui16-vs-leader' : 'ui.ui16-vs-bramble') + (name ? ': ' + name : ''))}" title="${escapeAttr(name || '')}"><span class="ui16-vs-pic${art ? '' : ' is-emoji'}"${art ? ` style="background-image:url('${escapeAttr(art)}')"` : ''} aria-hidden="true">${art ? '' : escapeHtml(icon || '🏰')}</span></figure>`;
  const out = leaders.map(id=> fig('leader', defs[id].name, defs[id].art || '', defs[id].icon || '👑'));
  const brName = br && br.id !== 'conquest-enemy' ? br.name : '';
  out.push(fig('bramble', brName, brArt, (br && br.icon) || '🏰'));
  return `<div class="ui16-vs-art n${out.length}">${out.join('')}</div>`;
}
function cardCheckPool(upTo){
  const defs = getCardDefs();
  return Object.keys(defs).filter(id=>{ const d = defs[id]; if(!d || d.token || d.test || d.hero || d.cardType === 'materia' || d.cardType === 'spell' || isHofVariant(d) || d.derivedFrom) return false;
    const src = cardSourceOf(d);
    if(src.kind === 'base' || d.rarity === 'starter' || d.basic) return true;
    if(src.kind === 'map'){ const n = mapNumberOf(src.id); return n != null && n <= upTo; }
    if(src.kind === 'pack' && (parseInt(src.tier, 10)||1) === 11) return true;
    if(src.kind === 'pack' && Number(src.tier) !== 99){ if(isUnattainable(d)) return false;   const n = cardObtainMap(d); return n != null && n <= upTo; }
    return false; }).sort((a, b)=> (defs[a].name||a).localeCompare(defs[b].name||b));
}
function sbCanon(){ if(SB_SC == null){ try{ SB_SC = typeof SkillCosts !== 'undefined' && SkillCosts.make ? SkillCosts.make(SKILL_COSTS_TABLE, {fallback: (k, v)=> sbSkillCost({[k]: v}, {skills: sbFbSkills || SB_DEFAULT_SKILLS}), tokenDef: id=> (typeof liveCards !== 'undefined' && liveCards[id]) || CARD_DEFS_BASELINE[id]  }) : false; }catch(e){ SB_SC = false; } } return SB_SC || null; }
function sbFragileUse(){ return ensureGroup("admin").then(()=> sbFragileUse.apply(this, arguments)); }
function ui27PartTerm(){ return ensureGroup("admin").then(()=> ui27PartTerm.apply(this, arguments)); }
function sandboxSpawn(defId){
  const m = matchState; if(!m || m.mode!=='sandbox' || m.resolving || m.over) return;
  if(!getCardDefs()[defId]) return;
  const events = [];
  const ok = m.engine.debugSpawnCard(m.players, m.sideOf, sandboxTarget.pid, defId, sandboxTarget.side, m.stats, events);
  if(!ok) return;
  SoundKit.play();
  events.forEach(ev=>{ pushLog(ev); renderVfxForEvent(ev); });
  renderBoard(); renderHand(); updateControlsDisabled(); renderHUD();
}
function testKitSelectedSummaryHTML(){
  const d = getCardDefs()[testKit.sel]; if(!d) return '';
  const lines = (()=>{ try{ return describeEffects(d).filter(l=>!/^Costs /.test(l)).map(escapeHtml).join('<br>'); }catch(e){ return ''; } })();
  return `<div class="tk-summary"><div class="tk-summary-ico">${cardIcoHTML(d)}</div><div><div class="tk-summary-name">${escapeHtml(d.name)}</div><div class="tk-summary-stats">⚔ ${d.attack||0} · ❤ ${d.health||0}${d.dmgType && d.dmgType!=='physical' ? ' · '+escapeHtml(d.dmgType) : ''}</div>${lines?`<div class="tk-summary-fx">${lines}</div>`:''}</div></div>`;
}
function testKitRefreshTransport(){ const el = document.getElementById('tkTransport'); if(el && testKit){ el.innerHTML = testKitTransportHTML(); wireTestKitTransport(); } }
function testKitTriggersHTML(){
  const list = testKit.triggers || [];
  return `<div class="tk-skill-head"><span>Custom triggers <small>(${list.length})</small></span>${list.length ? '<button type="button" class="tk-link" id="tkClearTrigs">clear all</button>' : ''}</div>
    <div class="tk-trigs" id="tkTrigs">${list.map((t,i)=> `<div class="tk-trig" data-tki="${i}">${triggerRowHTML(t,i)}</div>`).join('') || '<p class="tk-hint">None yet. A trigger is "On (something), Do (something)", e.g. On Struck, Do Heal 2.</p>'}</div>
    <button type="button" class="btn small" id="tkAddTrig">＋ Add trigger</button>`;
}
function testKitEnemyFacingUid(m){
  const mine = testKitAllCards(m, 1), theirs = testKitAllCards(m, 2); if(!theirs.length) return null;
  const subj = mine.find(c=> c.uid===testKit.subjectUid);
  if(subj && Number.isInteger(subj.slot)){ const best = theirs.slice().sort((a,b)=> Math.abs((a.slot||0)-subj.slot) - Math.abs((b.slot||0)-subj.slot))[0]; return best.uid; }
  const i = Math.max(0, mine.findIndex(c=> c.uid===testKit.subjectUid));
  return theirs[Math.min(theirs.length-1, Math.round(i * (theirs.length-1) / Math.max(1, mine.length-1)))].uid;
}
function openTkMenu(x, y){
  closeTkMenu();
  const n = Math.max(1, testKit.ctxN || 1);
  const menu = document.createElement('div'); menu.id = 'tkCtxMenu'; menu.className = 'tk-ctx'; menu.setAttribute('role', 'menu');
  menu.innerHTML = `<button type="button" class="tk-ctx-btn is-dmg" data-ctx="dmg" role="menuitem" title="Deal damage, then click a card">⚔ Damage</button>
    <label class="tk-ctx-n"><span class="sr-only">Amount</span><button type="button" data-ctxstep="-1" aria-label="Less">−</button><input type="number" min="1" max="999" value="${n}" id="tkCtxN" aria-label="Amount"><button type="button" data-ctxstep="1" aria-label="More">+</button></label>
    <button type="button" class="tk-ctx-btn is-heal" data-ctx="heal" role="menuitem" title="Heal, then click a card">💚 Heal</button>`;
  document.body.appendChild(menu);
  const r = menu.getBoundingClientRect();
  menu.style.left = Math.max(8, Math.min(window.innerWidth - r.width - 8, x - r.width/2)) + 'px';
  menu.style.top = Math.max(8, Math.min(window.innerHeight - r.height - 8, y + 10)) + 'px';
  const inp = menu.querySelector('#tkCtxN');
  menu.querySelectorAll('[data-ctxstep]').forEach(b=> b.onclick = e=>{ e.stopPropagation(); inp.value = Math.max(1, (Number(inp.value)||1) + Number(b.dataset.ctxstep)); testKit.ctxN = Number(inp.value); });
  inp.oninput = ()=>{ testKit.ctxN = Math.max(1, Number(inp.value)||1); };
  menu.querySelectorAll('[data-ctx]').forEach(b=> b.onclick = e=>{ e.stopPropagation();
    tkPending = {act: b.dataset.ctx, n: Math.max(1, Number(inp.value)||1)}; closeTkMenu();
    document.body.classList.add('tk-picking'); showToast(TX('toast.click-a-card-to', {v1: tkPending.act==='dmg' ? 'deal ' + tkPending.n + ' damage' : 'heal ' + tkPending.n})); });
  menu.addEventListener('click', e=> e.stopPropagation());
}
function fxlRealSkillValue(sd){
  const defs = getCardDefs(), seen = {};
  const probe = {}; try{ sd.apply(probe, sd.kind === 'boolean' ? true : sd.kind === 'twoNumber' ? [2, 2] : sd.kind === 'types' ? ['X'] : sd.kind === 'grant' ? 'evasive' : sd.kind === 'grant2' ? ['evasive', 'armor 2'] : sd.kind === 'transform' ? ['', 'night', 'regen 2'] : sd.kind === 'ritual' ? [1, 1, 1] : 2, 2); }catch(e){}
  const keys = [...new Set([sd.key, ...Object.keys(probe), sd.numberKey].filter(Boolean))];
  Object.keys(defs).forEach(id=>{ const d = defs[id]; if(!d || !d.effects || String(id).startsWith('__')) return; let v; try{ v = sd.get(d.effects); }catch(e){} if(v === undefined || v === false || v === 0) return;
    const raw = {}; keys.forEach(k=>{ if(d.effects[k] !== undefined) raw[k] = d.effects[k]; }); const sig = JSON.stringify(raw); seen[sig] = seen[sig] || {raw, n:0, from:d.name}; seen[sig].n++; });
  const best = Object.values(seen).sort((a, b)=> b.n - a.n)[0];
  return best ? {raw: JSON.parse(JSON.stringify(best.raw)), from: best.from} : null;
}
function fxlProbeTiming(sc){
  const arrive = Object.assign({}, sc, {withhold:'subject'});
  const a1 = fxlProbe(arrive, false, [{spawn:'subject'}]), a0 = fxlProbe(arrive, true, [{spawn:'subject'}]);
  if(a1.sig !== a0.sig) return {steps:[{spawn:'subject'}, 'round'], note:'It acts when it arrives, so ▶ Play brings the Specimen in, then fights a round.', withhold:true};
  const d1 = fxlProbe(sc, false, [{kill:'subject'}]), d0 = fxlProbe(sc, true, [{kill:'subject'}]);
  if(d1.sig !== d0.sig) return {steps:[{kill:'subject'}], note:'It acts when it dies, so ▶ Play kills the Specimen.'};
  const r1 = fxlProbe(sc, false, ['round']), r0 = fxlProbe(sc, true, ['round']);
  if(r1.sig !== r0.sig) return {steps:['round']};
  const t1 = fxlProbe(sc, false, ['round', 'round']), t0 = fxlProbe(sc, true, ['round', 'round']);
  if(t1.both !== t0.both) return {steps:['round', 'round'], note:'Two rounds: it only shows from the second.'};
  return {steps:['round']};
}
function fxlSweep(){
  try{ clearTimeout(lightningTimer); lightningTimer = null; }catch(e){}
  try{ SoundKit.stopAll(); }catch(e){}
  if(!fxLib || !fxLib.bodyKids) return;
  [...document.body.children].forEach(el=>{ if(!fxLib.bodyKids.has(el) && el.getAttribute('aria-hidden') === 'true' && !el.id) el.remove(); });
  document.documentElement.classList.remove('bw-resolving');
}
function fxlRenderControls(){
  if(!fxLib || !fxLib.ui) return;
  const off = !fxLib.sc || fxLib.sc.unsupported;
  fxLib.ui.controls.innerHTML = `<button type="button" class="btn primary" id="fxlPlay" ${fxLib.busy || off ? 'disabled' : ''}>${fxLib.busy ? '⏳ Playing…' : '▶ Play'}</button>
    <button type="button" class="btn" id="fxlReset" ${fxLib.busy ? 'disabled' : ''}>↻ Reset</button>
    <div class="tk-speed" role="radiogroup" aria-label="Speed">${[0.5, 1].map(s=> `<button type="button" class="tk-speed-btn ${fxLib.speed === s ? 'is-on' : ''}" role="radio" aria-checked="${fxLib.speed === s}" data-fxlspeed="${s}">${s}×</button>`).join('')}</div>
    ${fxLib.pending ? '<span class="panel-sub">Switching after this play…</span>' : ''}`;
}
function deckCopyProblemText(p){ const d = getCardDefs()[p.id] || {}; return p.n > p.cap ? TX('toast.pg-deck-over-copy-limit', {name: d.name || p.id, n: p.n, cap: p.cap, rarity: _t(rarityDef(d.rarity || 'common').label)}) : TX('toast.pg-deck-over-owned', {name: d.name || p.id, n: p.n, owned: p.owned}); }
function deckLooksFor(id, counts){
  counts = counts || myDeckCounts || {};
  const n = counts[id] | 0, st = lookStock(id), raw = deckLooksAll()[id] || {}, out = {};
  if(n <= 0) return out;
  let left = n;
  const sh = Math.min(raw.shiny | 0, st.shiny, left); if(sh) out.shiny = sh; left -= sh;
  let plainRoom = st.plain;
  Object.keys(raw).filter(k=> k.startsWith('skin:')).forEach(k=>{ const skId = k.slice(5); if(!st.skins[skId] || left <= 0 || plainRoom <= 0) return; out[k] = 1; left--; plainRoom--; });
  if(left > plainRoom && st.shiny > (out.shiny|0)){ const more = Math.min(left - plainRoom, st.shiny - (out.shiny|0)); out.shiny = (out.shiny|0) + more; left -= more; }
  return out;
}
function lookModeOk(m){ return !!m && !m.fxLib && !['tutorial', 'sandbox', 'replay'].includes(m.mode); }
function neFanClose(){ if(!neFanState) return; clearTimeout(neFanState.t); const f = neFanState.el; neFanState = null; if(f){ f.classList.add('is-out'); setTimeout(()=> f.remove(), reducedMotion() ? 0 : 140); } }
function leaveMatchResumable(){
  const m = matchState;
  if(m && m.coop && !m.over && !m.resultDecided && GD.kind !== 'solo') return gdLeaveAsk();
  if(m && m.resultDecided){ if(matchResultPending(m)){ showToast(TX('toast.ed-result-saving')); return; } endMatch(); return; }
  if(m && !m.over && !m.resolving) saveResumeSnapshot();
  if(m && m.coop) gdClose(true, true); else endMatch({keepResume:true});
  if(m && m.mode === 'rogue'){ expView = 'front'; homeGo('play', 'expedition'); showToast(TX('ui.exl-saved'), 'good'); return; }
  switchTab('home');
  showToast(TX('toast.fight-saved-press-continue-on-home'), 'ok');
}
function endMatch(opts){
  if(matchState && matchState.fxLib){ closeEffectsLibrary(); return; }
  if(matchState && matchState.coop && !(opts && opts.coopKeep)){ try{ gdClose(true); }catch(e){} return; }
  try{ packHoldForReplay = 0; }catch(e){}
  standardMatchActive = false;
  if(matchState && matchState.openedMap) mapPaidNote(matchState);
  try{ battleNoticeClear(); document.body.classList.remove('ex4-fight'); }catch(e){}
  if(!(opts && opts.keepResume) && matchState && matchState.mode !== 'tutorial') bumpFightSerial();
  try{ EMOTE_LAST_HIT.clear(); }catch(e){}
  try{ document.querySelectorAll('body > .speech-bubble').forEach(b=> b.remove()); barkCurrent = null; }catch(e){}
  SoundKit.stopAll();
  document.documentElement.classList.remove('bw-resolving'); document.body.classList.remove('match-ended'); syncFightTimeScale(null);
  if(coachOpen && coachOpen.tip && !coachSeen.has(coachOpen.tip.id)) coachPendingId = coachOpen.tip.id;
  hideCoachTip();
  if(!(opts && opts.keepResume)){ const sn = loadResumeSnapshot(); if(!(sn && ['rogue', 'raidOffline', 'coop'  ].includes(sn.mode) && matchState && sn.matchUid !== matchState.matchUid)) clearResumeSnapshot(); }
  try{ pl1NoteXpForMap(matchState); }catch(e){}
  if(matchState && matchState.testKit) stopTestKit();
  if(matchState && matchState.mode==='async') clearAsyncMatchState();
  if(matchState && matchState.mode==='liveRanked') leaveLiveMatch();
  matchState = null; renderPlay();
  restoreMatchReturnSpot();
}
function wireHudChrome(){
  wireSettingsButton('Hud');
  const d = document.getElementById('acceptDrawHudBtn'); if(d) d.onclick = acceptDrawOffer;
}
function raidClockPillHTML(m){ const off = m.coopRoundOffset | 0  , cap = (m.raidRoundCap|0) - off, n = Math.max(1, Math.min(cap, (m.round || 1) - off)), last = n >= cap;
  return `<span class="bf-turn-pill raid-clock${last ? ' is-last' : ''}" aria-hidden="true">${escapeHtml(TX('ui.u3-turn', {n: m.coop ? n + '/' + cap : n  }))}</span>`; }
function pl2RibbonNum(n, side, prevHp, hp, max){
  const m = matchState; m._ribNum = m._ribNum || {}; const st = m._ribNum[side] = m._ribNum[side] || {shown: null, raf: 0};
  const from = st.shown != null ? st.shown : (prevHp != null ? prevHp : hp);
  const put = v=>{ n.innerHTML = `${v}<small>/${max}</small>`; };
  cancelAnimationFrame(st.raf);
  if(reducedMotion() || from === hp){ st.shown = hp; put(hp); return; }
  const t0 = performance.now(), numMs = ribEaseMs(hp - from);
  const step = now=>{ const k = Math.min(1, (now - t0) / numMs), e = 1 - Math.pow(1 - k, 3), v = Math.round(from + (hp - from) * e);
    if(!n.isConnected){ const n2 = document.querySelector(`[data-hpribbon="${side}"] .bf-hp-num`); if(n2) n = n2; }
    st.shown = v; put(v); if(k < 1) st.raf = requestAnimationFrame(step); };
  put(from); st.raf = requestAnimationFrame(step);
}
function trcMenuOpen(){
  try{
    const row = document.querySelector('#view-play .top-row-controls'), btn = document.getElementById('trcMoreBtn'); if(!row || !btn) return;
    if(document.querySelector('.trc-pop')){ trcMenuClose(); return; }
    const stack = row.closest('.top-right-stack') || row, pop = document.createElement('div'); pop.className = 'trc-pop'; pop.setAttribute('role', 'menu');
    TRC_EXTRA_IDS.forEach(id=>{ const real = document.getElementById(id); if(!real) return;
      const lab = real.getAttribute('aria-label') || real.getAttribute('title') || real.textContent.trim(), icoEl = real.querySelector('.trc-ico'), ico = icoEl ? icoEl.textContent : ({fsBtn:'⤢', forfeitMatchBtn:'🏳️', adminWinBtn:'👑', adminEditModeBtn:'✏️', autoplayBtn: real.classList.contains('is-on') ? '⏸' : '🤖'})[id] || '•';
      const it = document.createElement('button'); it.type = 'button'; it.className = 'trc-item' + (real.classList.contains('is-on') ? ' is-on' : ''); it.setAttribute('role', 'menuitem');
      it.innerHTML = `<span class="trc-item-ico" aria-hidden="true">${escapeHtml(ico)}</span><span>${escapeHtml(lab)}</span>`;
      it.addEventListener('click', ()=>{ trcMenuClose(); real.click(); }); pop.appendChild(it); });
    stack.appendChild(pop); btn.setAttribute('aria-expanded', 'true');
    const away = e=>{ if(!pop.isConnected){ document.removeEventListener('pointerdown', away, true); return; } if(!pop.contains(e.target) && e.target !== btn && !btn.contains(e.target)){ trcMenuClose(); document.removeEventListener('pointerdown', away, true); } };
    setTimeout(()=> document.addEventListener('pointerdown', away, true), 0);
    const esc = e=>{ if(e.key === 'Escape'){ trcMenuClose(); btn.focus(); document.removeEventListener('keydown', esc, true); } }; document.addEventListener('keydown', esc, true);
    const first = pop.querySelector('.trc-item'); if(first) first.focus();
  }catch(e){}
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
function maybeAutoSkip(){
  const m = matchState;
  if(!m || m.over || m.resolving || m.awaitingPass){ clearAutoSkipTimer(); return; }
  if(m.mode==='liveRanked' && m.active!==m.liveMySeat){ clearAutoSkipTimer(); return; }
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
function gravitySideAt(rowEl, x){
  const m = matchState; const rect = rowEl.getBoundingClientRect(); let mid = rect.left + rect.width/2;
  try{ const pl = m && m.players[viewerHandPid(m)]; const kids = [...rowEl.querySelectorAll(':scope > .board-card')];
    const c = pl && kids[pl.row.left.length]; if(c){ const r = c.getBoundingClientRect(); if(r.width) mid = r.left + r.width/2; } }catch(e){}
  return x < mid ? 'left' : 'right';
}
function clearPlacementPreview(opts){
  if(!placementPreview) return;
  const {row, ghostEl} = placementPreview;
  placementPreview = null;
  if(!ghostEl || !ghostEl.parentElement) return;
  const doFlip = !(opts&&opts.instant) && hasGsap() && typeof Flip!=='undefined';
  let flipState = null;
  if(doFlip) flipState = Flip.getState(row.querySelectorAll('.board-card[data-flip-id]'), {props:'opacity'});
  ghostEl.remove();
  if(doFlip) Flip.from(flipState, {duration:.22, ease:'power2.out'});
}
function renderBoard(opts){
  try{ setTimeout(syncInitiativeCoin, 0); }catch(e){}
  try{ window.snapGuardWake && window.snapGuardWake(); }catch(e){}
  opts = opts || {};
  const m = matchState; if(!m) return;
  placementPreview = null;
  const defs = getCardDefs();
  const rowEnemy0 = document.getElementById('rowEnemy'), rowMine0 = document.getElementById('rowMine');
  if(inFlightFlipTimelines.length){
    if(window.__DEBUG_RENDER__) inFlightFlipTimelines.forEach(tl=>console.log('[DIAG kill]', 't=',performance.now().toFixed(1), 'id=',tl._dbgId));
    inFlightFlipTimelines.forEach(tl=> tl.kill());
    inFlightFlipTimelines.length = 0;
  }
  if(flippingEls.size){
    const stillFlying = [...flippingEls.values()];
    gsap.killTweensOf(stillFlying);
    gsap.set(stillFlying, {clearProps:'transform,position,left,top,width,height'});
    flippingEls.clear();
  }
  function replayCardLike(uid){
    const rc = m.replayCards && m.replayCards[uid];
    if(!rc) return null;
    const d = defs[rc.defId] || {};
    return {uid, slot:rc.slot, gladiatorLeader:!!rc.gladiatorLeader, isLeader:!!rc.isLeader  , defId:rc.defId, hp:rc.hp, maxHp:rc.maxHp, atk: rc.atk!=null ? rc.atk : (d.attack||0), rallyBonus:rc.rallyBonus||0, worshipBonus:rc.worshipBonus||0, phaseAtk:rc.phaseAtk||0, ...pl1AuraSnap(rc)  , shellUntil:rc.shellUntil, shellArmor:rc.shellArmor||0, armorLoss:rc.armorLoss||0, tempered:rc.tempered||0, magicArmorLoss:rc.magicArmorLoss||0, readyDone:!!rc.readyDone, devoured:!!rc.devoured, carnageSeen:rc.carnageSeen||0  , bloomDeath:!!rc.bloomDeath  , momentumKills:rc.momentumKills||0  , tempHp:rc.tempHp||0, shield:rc.shield||0, thornsBonus:rc.thornsBonus||0, inspired:rc.inspired||0, dauntN:rc.dauntN||0  ,   poison:rc.poison||0, bleed:rc.bleed||0, scar:rc.scar||0, stunned:!!rc.stunned, wait:rc.wait||0, chained:!!rc.chained, chains:rc.chains||0  , frozen:rc.frozen||0, permafrost:rc.permafrost||0  , asleep:rc.asleep||0, paralyzed:rc.paralyzed||0, blind:rc.blind||0, smoke:rc.smoke||0, tipsy:rc.tipsy||0, confused:rc.confused||0, shocked:rc.shocked||0, corrode:rc.corrode||0, exposed:rc.exposed||0, exploit:rc.exploit||0, sk1Atk:rc.sk1Atk||0, vulnerable:rc.vulnerable||0, feeble:rc.feeble||0  , ffCounters:rc.ffCounters||0  , inspTokens:rc.inspTokens||0, pounceSpent:!!rc.pounceSpent, helmetGone:!!rc.helmetGone      , _hasteQuick:!!rc._hasteQuick  , creativity:rc.creativity||0, prayerTokens:rc.prayerTokens||0, staggered:rc.staggered||0, bound:rc.bound||0, webbed:rc.webbed||0, pinDown:rc.pinDown||0  , lassoed:rc.lassoed||0, cowering:!!rc.cowering  , brittle:rc.brittle||0  , hardened:rc.hardened||0, emboldened:rc.emboldened||0  , ...sk3Snap(rc)  , toxin:rc.toxin||0, gpoison:rc.gpoison||0  , en5On:rc.en5On||''  , ctxOn:rc.ctxOn||''  , hibernating:!!rc.hibernating  , invisible:rc.invisible||0, invincible:rc.invincible||0, daunts: rc.daunts ? rc.daunts.slice() : [], inBloom:!!rc.inBloom, bloomed:!!rc.bloomed, bloomCopy:!!rc.bloomCopy  , packChain:rc.packChain||0, packChainBonus:rc.packChainBonus||0, revivedOnce:!!rc.revivedOnce, rememberSpent:!!rc.rememberSpent, water:rc.water||0, burn:rc.burn||0  , ...eq2Snap(rc)  };
  }
  function rowsFor(pl){
    const rr = m.replayRows && m.replayRows[pl.id];
    if(!rr) return arrivalHoldRows(m, pl, slotViewEarly);
    const map = uids => uids.map(replayCardLike).filter(Boolean);
    return {left: map(rr.left), center: map(rr.center), right: map(rr.right)};
  }
  const slotViewEarly = isSlotMatch(m);
  const p1Rows = rowsFor(m.players[1]), p2Rows = rowsFor(m.players[2]);
  ui23SnapCollection(matchState);
  noteSighted([...p1Rows.left, ...p1Rows.center, ...p1Rows.right, ...p2Rows.left, ...p2Rows.center, ...p2Rows.right].map(c=>c.defId));
  const maxLeft = Math.max(p1Rows.left.length, p2Rows.left.length);
  const maxRight = Math.max(p1Rows.right.length, p2Rows.right.length);
  const dancingSide = (m.over && m.winner===1) ? 1 : (m.over && m.winner===2) ? 2 : null;
  const scatteringSide = !m.over ? null : (m.winner===1 ? 2 : m.winner===2 ? 1 : 'both');
  const scatterPseudoRand = seed=>{ const x = Math.sin(seed*999.7+1)*10000; return x - Math.floor(x); };
  const slotView = isSlotMatch(m);
  let slotRange = 0, legalForViewer = new Set(), viewerPid = viewerHandPid(m);
  if(slotView){
    const showTargets = !m.over && !m.resolving && !m.awaitingPass && !(m.coop && gdMyDone(m));
    if(showTargets && m.coop) CoopM.rowLegalSlots(m.coop.T, 0, m.coop.seat).forEach(sl=> legalForViewer.add(sl));
    else if(showTargets && m.engine.legalSlots) m.engine.legalSlots(m.players[viewerPid], m.selectedUid != null ? ((m.players[viewerPid].hand || []).find(h=> h.uid === m.selectedUid) || {}).defId : undefined).forEach(sl=> legalForViewer.add(sl));
    [p1Rows, p2Rows].forEach(rows=> [...rows.left, ...rows.center, ...rows.right].forEach(c=>{ if(Number.isInteger(c.slot)) slotRange = Math.max(slotRange, Math.abs(c.slot)); }));
    if(m.engine.legalSlots) [1,2].forEach(pid=>{ try{ m.engine.legalSlots(m.players[pid]).forEach(sl=> slotRange = Math.max(slotRange, Math.abs(sl))); }catch(e){} });
    legalForViewer.forEach(sl=> slotRange = Math.max(slotRange, Math.abs(sl)));
    [1,2].forEach(pid=>{ const rs = m.players[pid] && m.players[pid].reserve; if(rs) rs.forEach(row=> Object.keys(row).forEach(sl=> slotRange = Math.max(slotRange, Math.abs(+sl)))); });
    slotRange = Math.max(1, slotRange, m._slotRange || 0, (m.raidFull || m.coop) ? 3 : 0);
    m._slotRange = slotRange;
  }
  try{ fogCompute(m, p1Rows, p2Rows, defs, slotView); }catch(e){ m._fog = null; }
  const armedUid = slotView && m.engine.swingTargets ? m.selectedUid : null, armedDef = armedUid != null ? ((m.players[viewerPid].hand || []).find(h=> h.uid === armedUid) || {}).defId : null;
  const fogged = t=> !!(m._fog && t.uid != null && m._fog.fogged.has(t.uid));
  let landFaces = new Map();
  if(armedDef){ let key = null; try{ key = JSON.stringify([armedUid, armedDef, viewerPid, [...legalForViewer], m.engine.turnNo(), m.engine.getField(), m._fog ? m._fog.key : '', [1, 2].map(p=> [m.players[p].row, m.players[p].reserve || null])]); }catch(e){}
    if(key && m._landCache && m._landCache.key === key) landFaces = m._landCache.faces;
    else { legalForViewer.forEach(sl=>{ let r = null; try{ r = m.engine.swingTargets(m.players, viewerPid, sl, armedDef); }catch(e){} if(!r) return;
        const nm = t=> t.kind === 'hq' ? '\u{1F3F0}' : t.kind === 'miss' ? TX('ui.engprev-miss') : fogged(t) ? '?' : ((defs[t.defId] || {}).name || '?');
        const names = r.targets.map(nm), xn = (r.extras || []).map(nm), dg = r.targets.concat(r.extras || []).filter(t=> t.dodge && !fogged(t));
        const all = names.concat(xn).join(' + '), plus = xn.length ? ' + ' + xn.join(' + ') : '';
        landFaces.set(sl, {text: (r.random ? '?' : all || '—') + (dg.some(t=> t.dodge.sure) ? ' \u{1F6AB}' : '') + (dg.some(t=> !t.dodge.sure) ? ' \u{1F4A8}' : ''),
          picks: r.random && names.length <= 2 ? names.join(' / ') : '',
          title: [r.random ? TX('ui.engprev-random', {list: names.join(', ')}) + plus : all].concat(dg.map(t=> TX(t.dodge.sure ? 'ui.engprev-sure-miss' : 'ui.engprev-dodge', {name: nm(t)}))).join(' · ')}); });
      m._landCache = key ? {key, faces: landFaces} : null; } }
  function slotRowHTML(pl, rows, dance, scatter, nextDanceStyle){
    const bySlot = new Map(), hugeTail = new Set();
    [...rows.left, ...rows.center, ...rows.right].forEach(c=>{ if(!Number.isInteger(c.slot)) return; bySlot.set(c.slot, c); if(c.hugeDir && c.hp > 0) hugeTail.add(c.slot + c.hugeDir); });
    const faceOf = sl=>{ const fr = pl.id === 1 ? p2Rows : p1Rows, fc = [...fr.left, ...fr.center, ...fr.right].find(x=> x.slot === sl && !x.gap && x.hp > 0 && !x.cageOf); return fc ? ((defs[fc.defId] || {}).name || '') : '\u{1F3F0}'; };
    let html = '';
    const curseMap = (()=>{ try{ return m.engine.getCurses ? m.engine.getCurses() : {}; }catch(e){ return {}; } })();
    const g30 = eng30GroundOf(m);
    const hazardMap = vis5HazardMap(m);
    for(let sl=-slotRange; sl<=slotRange; sl++){
      const c = bySlot.get(sl), cur = (curseMap[pl.id + ':s' + sl] || 0) + (c && !c.gap ? (g30.cursed[pl.id] || 0) : 0);
      const ex30 = c && !c.gap ? (g30.exalted[pl.id] || 0) : 0, x30 = c && !c.gap && g30.cancelled && eng30Carrier(c, defs);
      const mark = (cur ? `<span class="curse-mark" title="Cursed ground: ${cur} damage a round to whoever stands here">🜏 ${cur}</span>` : '')
        + (ex30 ? `<span class="exalt-mark" title="${escapeAttr(TX('ui.eng30-exalted-mark', {n: ex30}))}">✨ ${ex30}</span>` : '') + (x30 ? `<span class="eng30-cancel-mark" title="${escapeAttr(TX('ui.eng30-cancel-mark'))}">⊘</span>` : '') + w2HazardMark(hazardMap[pl.id + ':s' + sl]) + eqSlotMarks(pl.id, sl, c);
      const cd1 = mark.includes('cd1-tile') ? ' has-cd1' : '';
      if(!c && hugeTail.has(sl)){ html += `<div class="board-card empty-slot huge-tail${cd1}" data-w2cell="${pl.id}:s${sl}" aria-hidden="true">${mark}</div>`; continue; }
      if(c){ let h = boardCardHTML(c, defs, {dance, scatter, danceStyle:nextDanceStyle(), pid:pl.id, extraClass: (c.gladiatorLeader ? 'is-gladiator-leader' : '') + (cur ? ' is-cursed' : '') + (c.hugeDir && c.hp > 0 ? (c.hugeDir > 0 ? ' is-huge-r' : ' is-huge-l') : '') + cd1});
        if(mark){ const k = h.lastIndexOf('</div>'); if(k >= 0) h = h.slice(0, k) + mark + h.slice(k); }
        html += h; continue; }
      if(sl===0 && bySlot.size===0){
        const tgt = pl.id===viewerPid && legalForViewer.has(0);
        html += `<div class="board-card center-slot-empty${tgt ? ' slot-target is-centre-target' : ''}${cur ? ' is-cursed' : ''}${cd1}" data-w2cell="${pl.id}:s0"${tgt ? ` data-slot="0" role="button" tabindex="0" aria-label="${escapeAttr(_t('Play here'))}" title="Play here${cur ? ` (cursed: ${cur} a round)` : ''}"` : ' aria-hidden="true"'}><div class="center-slot-inner">✦</div>${mark}</div>`;
        continue;
      }
      if(pl.id===viewerPid && legalForViewer.has(sl)) html += `<div class="board-card slot-target${cur ? ' is-cursed' : ''}${cd1}" data-w2cell="${pl.id}:s${sl}" data-slot="${sl}" role="button" tabindex="0" aria-label="${((lf)=> escapeAttr(_t('Play here') + '. ⚔ ' + (lf ? lf.text : faceOf(sl))))(landFaces.get(sl))}" title="Play here${cur ? ` (cursed: ${cur} a round)` : ''}"><span class="slot-target-plus">＋</span>${(lf=> `<span class="slot-faces" aria-hidden="true"${lf ? ` title="${escapeAttr(lf.title)}"` : ''}>⚔ ${escapeHtml(lf ? lf.text : faceOf(sl))}${lf && lf.picks ? `<br><small>${escapeHtml(lf.picks)}</small>` : ''}</span>`)(landFaces.get(sl))  }${mark}</div>`;
      else { const hz = hazardMap[pl.id + ':s' + sl]; html += `<div class="board-card empty-slot${cur ? ' is-cursed' : ''}${hz ? ' w2-hazard' + (hz.scorch > 0 ? ' w2-scorch' : '') : ''}${cd1}" data-w2cell="${pl.id}:s${sl}"${mark ? '' : ' aria-hidden="true"'}>${mark}</div>`; }
    }
    return html;
  }
  function rowHTML(pl, rows){
    const dance = pl.id===dancingSide;
    const scatter = scatteringSide==='both' || pl.id===scatteringSide;
    let i = 0;
    const nextDanceStyle = ()=>{
      if(dance) return ` style="--dance-delay:${(i++ *0.045).toFixed(3)}s"`;
      if(scatter){
        const seed = i++;
        const side = seed % 2 ? 1 : -1;
        const dx = side * (2 + scatterPseudoRand(seed*3+1)*6);
        const dy = 10 + scatterPseudoRand(seed*3+2)*8;
        const rot = side * (5 + scatterPseudoRand(seed*3+3)*7);
        return ` style="--scatter-delay:${(seed*0.06).toFixed(2)}s; --scatter-dx:${dx.toFixed(1)}px; --scatter-dy:${dy.toFixed(1)}px; --scatter-rot:${rot.toFixed(1)}deg;"`;
      }
      return '';
    };
    if(slotView) return slotRowHTML(pl, rows, dance, scatter, nextDanceStyle);
    const left = [...rows.left].reverse().map(c=>boardCardHTML(c,defs,{dance,scatter,danceStyle:nextDanceStyle(),pid:pl.id}));
    const right = rows.right.map(c=>boardCardHTML(c,defs,{dance,scatter,danceStyle:nextDanceStyle(),pid:pl.id}));
    const centerCard = rows.center[0];
    const totalCards = rows.left.length + rows.center.length + rows.right.length;
    const center = centerCard ? boardCardHTML(centerCard, defs, {dance,scatter,danceStyle:nextDanceStyle(),pid:pl.id})
      : (totalCards===0
          ? `<div class="board-card center-slot-empty" aria-hidden="true"><div class="center-slot-inner">✦</div></div>`
          : `<div class="board-card empty-slot" aria-hidden="true"></div>`);
    return `${left.join('')}${center}${right.join('')}`;
  }
  function cardSigPiece(c){
    return `${m.unmasked && m.unmasked.has(String(c.uid)) ? 'u' : ''}${c.uid}:${c.defId}:${c.hp}:${c.maxHp}:${c.atk}:${pl1AuraAtk(c)}:${c.poison||0}:${c.bleed||0}:${c.scar||0}:${c.exposed||0}:${c.exploit||0}:${c.vulnerable||0}:${c.feeble||0}:${c.ffCounters||0}:${c.sk1Atk||0}:${c.creativity||0}:${c.prayerTokens||0}:${c.inspTokens||0}:${c.pounceSpent?1:0}:${c.helmetGone?1:0}${c.rememberSpent?1:0}${c.enduranceUsed?1:0}${c.inkUsed?1:0  }:${c.stunned?1:0}:${c.wait||0}:${c.chained?1:0}:${c.frozen||0}:${c.asleep||0}:${c.paralyzed||0}:${c.rallyBonus||0}:${c.evoStack ? c.evoStack.length : 0}:${c.en5On != null ? c.en5On : (c._en5On || '')}:${c.ctxOn != null ? c.ctxOn : (c._ctxOn || '')}:${c._hasteQuick ? 1 : 0}${c.diveAloft != null ? 'd' : ''}`;
  }
  function rowSignature(rows, dance){
    const curseSig = (()=>{ try{ return JSON.stringify(m.engine.getCurses ? m.engine.getCurses() : {}) + JSON.stringify(vis5HazardMap(m)) + JSON.stringify(eng30GroundOf(m))  ; }catch(e){ return ''; } })();
    const slotSig = slotView ? `K${curseSig}S${slotRange}{${[...legalForViewer].join(',')}}(${[...rows.left, ...rows.center, ...rows.right].map(c=>c.uid+'@'+c.slot).join(',')})` : '';
    return slotSig + `L${maxLeft}[${rows.left.map(cardSigPiece).join('|')}]C[${rows.center.map(cardSigPiece).join('|')}]R${maxRight}[${rows.right.map(cardSigPiece).join('|')}]`;
  }
  const faceSig = slotView ? [...legalForViewer].map(sl=> [...p1Rows.left, ...p1Rows.center, ...p1Rows.right, ...p2Rows.left, ...p2Rows.center, ...p2Rows.right].filter(x=> x.slot === sl && x.hp > 0).map(x=> x.uid).join('.')).join(',') : '';
  const landSig = pid=> pid === viewerPid && landFaces.size ? JSON.stringify([...landFaces]) : '';
  const sig2 = rowSignature(p2Rows, dancingSide===2) + cp1Sig(m, p2Rows, 2) + (m._fog ? m._fog.key : '') + faceSig + landSig(2);
  const coopResSig = m.coop ? (()=>{ try{ const pl = m.players[1], show = !m.over && !m.resolving && !m.awaitingPass && !gdMyDone(m);
    return 'R' + (pl.reserve || []).map((rw, i)=> Object.keys(rw).map(k=> rw[k] ? k + '=' + cardSigPiece(rw[k]) : '').join(',') + '/' + (show ? CoopM.rowLegalSlots(m.coop.T, i + 1, m.coop.seat).join(',') : '')).join(';') + 'P' + Object.keys((GD.s && GD.s.pending) || {}).join(','); }catch(e){ return ''; } })() : '';
  const sig1 = rowSignature(p1Rows, dancingSide===1) + cp1Sig(m, p1Rows, 1) + coopResSig + faceSig + landSig(1);
  const touchedUidsThisRender = new Set([
    ...attackingUids, ...enteringUids, ...shovedUids,
    ...(opts.collapseLandingUids||[]), ...(opts.attackSpawnLandingUids||[]),
  ].map(String));
  function sideHasTouchedUid(rows){
    if(!touchedUidsThisRender.size) return false;
    for(const c of [...rows.left, ...rows.center, ...rows.right]) if(touchedUidsThisRender.has(String(c.uid))) return true;
    return false;
  }
  const needEnemy = !rowEnemy0 || rowEnemy0.children.length===0 || lastBoardSig[2]!==sig2 || sideHasTouchedUid(p2Rows);
  const needMine = !rowMine0 || rowMine0.children.length===0 || lastBoardSig[1]!==sig1 || sideHasTouchedUid(p1Rows);
  lastBoardSig[2] = sig2; lastBoardSig[1] = sig1;
  if(!needEnemy && !needMine){
    fitBattlefieldZoom();
    try{ fogSyncLayer(m); }catch(e){}
    return { hadNewEntrants:false };
  }
  const rowIds = [];
  if(needEnemy) rowIds.push('rowEnemy');
  if(needMine) rowIds.push('rowMine');
  const FLIP_SEL = rowIds.map(id=>`#${id} .board-card[data-flip-id]`).join(', ');
  if(window.__DEBUG_RENDER__) console.log('[renderBoard]', 't=',performance.now().toFixed(1), 'rowIds=', JSON.stringify(rowIds), 'p1L=', p1Rows.left.map(c=>c.uid), 'p1C=', p1Rows.center.map(c=>c.uid), 'p1R=', p1Rows.right.map(c=>c.uid), 'p2L=', p2Rows.left.map(c=>c.uid), 'p2C=', p2Rows.center.map(c=>c.uid), 'p2R=', p2Rows.right.map(c=>c.uid), 'maxLeft=', maxLeft, 'maxRight=', maxRight);
  const gsapFlip = hasGsap() && typeof Flip !== 'undefined' && !m.over && !m.ending && !!document.querySelector(FLIP_SEL);
  let flipState = null, prevRects = null, flipTargetCount = 0;
  let skipFlip = false, flipNoMove = false, flipSlotFast = false;
  if(slotView && rowIds.every(id=> id === 'rowEnemy' || id === 'rowMine')){
    flipSlotFast = true;
    const cells = new Map();
    [[p1Rows, 1], [p2Rows, 2]].forEach(([rows, pid])=> [...rows.left, ...rows.center, ...rows.right].forEach(c=> cells.set(String(c.uid), pid + ':' + c.slot)));
    const prevCells = m._flipCells, span = ui2UnitSpan([p1Rows, p2Rows]);
    if(prevCells && m._flipRange === slotRange && m._flipSpan === span){ flipNoMove = true; for(const [u, cell] of cells){ if(prevCells.has(u) && prevCells.get(u) !== cell){ flipNoMove = false; break; } } }
    m._flipCells = cells; m._flipRange = slotRange; m._flipSpan = span;
  } else { m._flipCells = null; m._flipRange = null; }
  const prevUidSet = new Set();
  rowIds.forEach(id=>{
    const row = document.getElementById(id);
    if(!row) return;
    row.querySelectorAll('.board-card[data-uid]').forEach(el=> prevUidSet.add(el.getAttribute('data-uid')));
  });
  if(gsapFlip){
    const attackingEls = [...document.querySelectorAll(FLIP_SEL)].filter(el => attackingUids.has(el.getAttribute('data-uid')));
    if(attackingEls.length){
      gsap.killTweensOf(attackingEls);
      gsap.set(attackingEls, {clearProps:'transform'});
      attackingEls.forEach(el=> attackingUids.delete(el.getAttribute('data-uid')));
    }
    const enteringEls = [...document.querySelectorAll(FLIP_SEL)].filter(el => enteringUids.has(el.getAttribute('data-uid')));
    if(enteringEls.length){
      const spawnUidsForKilledEntrants = (opts.attackSpawnLandingUids||[]).map(String);
      enteringEls.forEach(el=>{
        const uid = el.getAttribute('data-uid');
        const tl = enteringTimelines.get(uid);
        if(tl){
          tl.kill();
          enteringTimelines.delete(uid);
          const isSpawn = spawnUidsForKilledEntrants.includes(String(uid));
          if(!handFlightsLive.has(String(uid)) && !tl._byFlight) setTimeout(()=>{ if(isSpawn) playBeeSpawnLanding(uid); else playLandingImpact(uid); }, 0);
        }
      });
      gsap.killTweensOf(enteringEls);
      if(window.__DEBUG_RENDER__) enteringEls.forEach(el=>console.log('[force-reset entering, pre-capture]', el.getAttribute('data-uid'), 'pos=',el.style.position,'left=',el.style.left));
    }
    const shovedEls = [...document.querySelectorAll(FLIP_SEL)].filter(el => shovedUids.has(el.getAttribute('data-uid')));
    if(shovedEls.length){
      gsap.killTweensOf(shovedEls, 'x');
      gsap.set(shovedEls, {clearProps:'x'});
      shovedEls.forEach(el=> shovedUids.delete(el.getAttribute('data-uid')));
    }
    if(flipSlotFast){
      skipFlip = true;
      if(!flipNoMove || enteringEls.length){ prevRects = new Map(); document.querySelectorAll(FLIP_SEL).forEach(el=> prevRects.set(el.getAttribute('data-uid'), el.getBoundingClientRect())); }
    } else flipState = Flip.getState(FLIP_SEL, {props:'opacity,rotation'});
    repaintBoardRects = null;
    if(enteringEls.length){
      gsap.set(enteringEls, {clearProps:'transform,position,left,top,width,height', opacity:1});
      enteringEls.forEach(el=> enteringUids.delete(el.getAttribute('data-uid')));
    }
  } else {
    prevRects = new Map();
    [rowEnemy0, rowMine0].forEach(row=>{
      if(!row) return;
      row.querySelectorAll('.board-card[data-uid]').forEach(el=>{
        prevRects.set(el.getAttribute('data-uid'), el.getBoundingClientRect());
      });
    });
  }
  const rowEnemy = document.getElementById('rowEnemy'), rowMine = document.getElementById('rowMine');
  const emojiRows = h=>{ try{ return EmojiStyle.htmlBlock(h); }catch(e){ return h; } };
  if(needEnemy || needMine){ try{ const seen = [];
    [needEnemy ? rowEnemy : null, needMine ? rowMine : null].forEach(r=>{ if(r) r.querySelectorAll('.board-card[data-uid]').forEach(el=>{ const u = el.getAttribute('data-uid'); if(!knownBoardUids.has(u)) seen.push([u, el]); }); });
    seen.forEach(([u, el])=>{ const cs = getComputedStyle(el); if(parseFloat(cs.opacity) >= .9 && cs.visibility !== 'hidden' && cs.display !== 'none') knownBoardUids.add(u); });
    if(slotView && (m.ending || m.over)) seen.forEach(([u])=> knownBoardUids.add(u)); }catch(e){} }
  const pl2End = !!(slotView && (m.ending || m.over));
  const pl2Snap = pl2StatSnap([needEnemy ? rowEnemy : null, needMine ? rowMine : null]);
  if(needEnemy && rowEnemy){ const h = emojiRows(rowHTML(m.players[2], p2Rows)); if(!(pl2End && pl2ReconcileRow(rowEnemy, h))) rowEnemy.innerHTML = h; }
  if(needMine && rowMine){ const h = emojiRows(rowHTML(m.players[1], p1Rows)); if(!(pl2End && pl2ReconcileRow(rowMine, h))) rowMine.innerHTML = h; }
  if(slotView) ui2SetRowSpan(m, [p1Rows, p2Rows], [rowEnemy, rowMine]);
  if(needEnemy || needMine){ if(needEnemy) pl2SeatHpBars(rowEnemy); if(needMine) pl2SeatHpBars(rowMine); }
  if(needEnemy) vis3CentrePips(rowEnemy); if(needMine) vis3CentrePips(rowMine);
  if(!m.over && !m.ending) pl2BounceAfterRedraw(pl2Snap, [needEnemy ? rowEnemy : null, needMine ? rowMine : null]);
  if(needEnemy || needMine){ try{ cd1TilePhase(document.getElementById('battlefieldEl')); }catch(e){} }
  if(needEnemy || needMine) fxHook('boardRowsBuilt', document.getElementById('battlefieldEl'));
  if(reserveRowsOf(m)){
    const showTargets = !m.over && !m.resolving && !m.awaitingPass && !(m.coop && gdMyDone(m));
    document.querySelectorAll('#battlefieldInner .reserve-row').forEach(el=>{
      const pid = +el.dataset.respid, r = +el.dataset.resrow, pl = m.players[pid]; if(!pl || !pl.reserve) return;
      if(m.replayReserve && el.querySelectorAll(':scope > .board-card').length === 2 * slotRange + 1) return;
      const legal = new Set(showTargets && pid === viewerPid && !m.raidFull && m.engine.legalReserveSlots && matchPlayRows(m) === 'any' ? (m.coop ? CoopM.rowLegalSlots(m.coop.T, r, m.coop.seat)   : m.engine.legalReserveSlots(pl, r)) : []);
      let html = `<span class="reserve-label">${m.coop && pid === 1 ? escapeHtml(gdRowLabel(m, r)) : r === 1 ? 'Middle' : 'Back'}</span>`;
      for(let sl = -slotRange; sl <= slotRange; sl++){
        const c = m.replayReserve ? raidReplayReserveCard(m, pid, r, sl, replayCardLike) : pl.reserve[r-1][sl];
        if(c) html += boardCardHTML(c, defs, {pid, extraClass:'is-reserve'});
        else if(legal.has(sl)) html += `<div class="board-card slot-target reserve-target" data-slot="${sl}" data-reserve="${r}" role="button" tabindex="0" aria-label="${escapeAttr(_t('Play here'))}" title="Play here, ${r === 1 ? 'in the middle row' : 'in the back row'}: it steps up when the unit in front falls"><span class="slot-plus" aria-hidden="true">+</span></div>`;
        else html += '<div class="board-card empty-slot" aria-hidden="true"></div>';
      }
      el.innerHTML = html; pl2SeatHpBars(el);
      if(m.coop) el.classList.toggle('is-empty', pid === 2 && !Object.keys(pl.reserve[r-1] || {}).some(k=> pl.reserve[r-1][k]));
    });
    if(m.coop && slotView){ try{ const resRows = (m.players[1].reserve || []).map(rw=> ({left: [], center: Object.keys(rw).map(k=> rw[k]).filter(Boolean), right: []}));
      ui2SetRowSpan(m, [p1Rows, p2Rows, ...resRows], [rowEnemy, rowMine, ...document.querySelectorAll('#battlefieldInner .reserve-row.coop-rows')]); }catch(e){} }
  }
  handFlightsLive.forEach(u=>{ const c = boardCardEl(u); if(c) c.style.visibility = 'hidden'; });
  if(m.coop) try{ gdDecorateBoard(m); }catch(e){}
  if(m.raidFull){ const tg = raidTelegraph(m), resRows = [...document.querySelectorAll('#battlefieldInner .reserve-row.mine')];
    document.querySelectorAll('#rowMine > .board-card, #battlefieldInner .reserve-row.mine > .board-card').forEach(x=> x.classList.remove('raid-tele'));
    tg.cols.forEach(col=>{ const i = col + slotRange; const f = document.querySelectorAll('#rowMine > .board-card')[i]; if(f) f.classList.add('raid-tele');
      resRows.forEach(r=>{ const c = r.querySelectorAll(':scope > .board-card')[i]; if(c) c.classList.add('raid-tele'); }); });
    tg.rows.forEach(row=>{ const cells = row === 0 ? document.querySelectorAll('#rowMine > .board-card') : ((resRows.find(r=> +r.dataset.resrow === row) || {querySelectorAll:()=> []}).querySelectorAll(':scope > .board-card'));
      cells.forEach(c=> c.classList.add('raid-tele')); }); }
  const mult = (matchState && matchState.speedMult) || 1;
  const dur = entranceCardTweenDur(mult);
  const newBoardEls = [...document.querySelectorAll(FLIP_SEL)].filter(el => !knownBoardUids.has(el.getAttribute('data-uid')));
  newBoardEls.forEach(el=> knownBoardUids.add(el.getAttribute('data-uid')));
  let newElRects = null, entranceTotalDur = 0;
  if(gsapFlip && !skipFlip){
    if(newBoardEls.length){
      newElRects = newBoardEls.map(el=>({el, left:el.offsetLeft, top:el.offsetTop, width:el.offsetWidth, height:el.offsetHeight}));
      if(window.__DEBUG_RENDER__) newElRects.forEach(r=>console.log('[measure]', r.el.getAttribute('data-uid'), 'left=',r.left,'top=',r.top));
      entranceTotalDur = sharpBoard() ? (newElRects.length-1)*0.03 + Math.max(.14, dur*0.85) + Math.max(.08, dur*0.25)
        : (newElRects.length-1)*0.05 + Math.max(.2, dur*0.85) + Math.max(.12, dur*0.4);
    }
  }
  const sharedDuration = entranceTotalDur>dur ? entranceTotalDur : dur;
  function pinNewElRects(){
    if(!newElRects) return;
    newElRects.forEach(({el,left,top,width,height})=>{
      el.style.position = 'absolute';
      el.style.left = left+'px';
      el.style.top = top+'px';
      el.style.width = width+'px';
      el.style.height = height+'px';
    });
  }
  function releaseNewElRects(waited){
    if(!newElRects) return;
    try{ window.snapGuardWake && window.snapGuardWake(); }catch(e){}
    const mine = new Set(newElRects.map(({el})=> el));
    const rowsHere = new Set(newElRects.map(({el})=> el.parentNode).filter(Boolean));
    const others = [...rowsHere].flatMap(row=> [...row.children].filter(c=> !mine.has(c) && c.style.position==='absolute'));
    const stillMoving = others.some(c=> c.classList.contains('is-entering') || gsap.isTweening(c));
    if(stillMoving && (waited||0) < 72){ requestAnimationFrame(()=> releaseNewElRects((waited||0) + 1)); return; }
    others.filter(c=> !gsap.isTweening(c)).forEach(c=> newElRects.push({el:c}));
    if(window.__DEBUG_RENDER__) newElRects.forEach(({el})=>console.log('[settle revert]', 't=',performance.now().toFixed(1), el.getAttribute('data-uid')));
    const before = newElRects.map(({el})=> el.getBoundingClientRect());
    newElRects.forEach(({el})=> gsap.set(el, {clearProps: gsap.isTweening(el) ? 'position,left,top,width,height' : 'position,left,top,width,height,transform'}));
    newElRects.forEach(({el}, i)=> glideFromRect(el, before[i]));
    newElRects = null;
  }
  if(window.__DEBUG_RENDER__) console.log('[enteringUids before force-reset]', JSON.stringify([...enteringUids]), 'attackingUids=', JSON.stringify([...attackingUids]));
  if(gsapFlip && skipFlip){
    if(prevRects && prevRects.size && !reducedMotion()) glideBoardCardsBatch(rowIds, prevRects);
  } else if(gsapFlip){
    const flipTargets = [...document.querySelectorAll(FLIP_SEL)].filter(el => prevUidSet.has(el.getAttribute('data-uid')));
    flipTargetCount = flipTargets.length;
    const flipTargetUids = flipTargets.map(el=>el.getAttribute('data-uid'));
    flipTargets.forEach(el=> flippingEls.set(el.getAttribute('data-uid'), el));
    if(window.__DEBUG_RENDER__) flipTargets.forEach(el=>{ const r = el.getBoundingClientRect(); console.log('[DIAG live-rect at Flip.from call]', el.getAttribute('data-uid'), 'x=',r.x.toFixed(1),'y=',r.y.toFixed(1)); });
    if(window.__DEBUG_RENDER__) console.log('[Flip.from start]', 't=',performance.now().toFixed(1), 'dur=',dur.toFixed(3), 'targets=', flipTargetUids);
    window.__flipDbgCounter = (window.__flipDbgCounter||0) + 1;
    const __dbgId = window.__flipDbgCounter;
    const flipTimeline = Flip.from(flipState, {
      targets: flipTargets,
      duration: sharedDuration,
      ease: sharpBoard() ? 'power3.out' : 'back.out(1.6)',
      absolute: true,
      nested: true,
      onLeave: elements => gsap.to(elements, {opacity:0, scale:.7, duration:Math.max(.12, dur*0.5), ease:'power1.in'}),
      onComplete: ()=>{
        if(window.__DEBUG_RENDER__) console.log('[Flip.from onComplete]', 't=',performance.now().toFixed(1), 'id=',__dbgId, 'targets=', flipTargetUids);
        releaseNewElRects();
        const idx = inFlightFlipTimelines.indexOf(flipTimeline);
        if(idx!==-1) inFlightFlipTimelines.splice(idx, 1);
        flipTargets.forEach(el=>{ const uid = el.getAttribute('data-uid'); if(flippingEls.get(uid)===el) flippingEls.delete(uid); });
        flipTargets.forEach(el=>{ if(el.isConnected && !gsap.isTweening(el)) gsap.set(el, {clearProps:'transform'}); });
        (opts.collapseLandingUids||[]).forEach(uid=>{
          const el = boardCardEl(uid);
          if(!el) return;
          el.classList.add('collapse-landed');
          const dust = document.createElement('div');
          dust.className = 'fx-burst collapse-dust';
          dust.textContent = '💨';
          el.appendChild(dust);
          setTimeout(()=>{ dust.remove(); el.classList.remove('collapse-landed'); }, 620);
        });
      },
    });
    flipTimeline._dbgId = __dbgId;
    if(window.__DEBUG_RENDER__) console.log('[DIAG created]', 't=',performance.now().toFixed(1), 'id=',__dbgId);
    inFlightFlipTimelines.push(flipTimeline);
    pinNewElRects();
  } else if(hasGsap()){
    const fresh = repaintBoardRects && performance.now() - (repaintBoardRects.at || 0) < 600;
    const fromRects = new Map(fresh ? repaintBoardRects : []); if(prevRects) prevRects.forEach((r, u)=> fromRects.set(String(u), r));
    repaintBoardRects = null;
    if(fromRects.size && !reducedMotion()) [rowEnemy, rowMine].forEach(row=>{ if(!row) return;
      row.querySelectorAll('.board-card[data-uid]').forEach(el=>{ const from = fromRects.get(String(el.getAttribute('data-uid'))); if(from) glideBoardCardFrom(el, from); }); });
  } else {
    [rowEnemy, rowMine].forEach(row=>{
      if(!row) return;
      row.querySelectorAll('.board-card[data-uid]').forEach(el=>{
        const prev = prevRects.get(el.getAttribute('data-uid'));
        if(!prev) return;
        const next = el.getBoundingClientRect();
        const dx = prev.left - next.left, dy = prev.top - next.top;
        if(Math.abs(dx)<1 && Math.abs(dy)<1) return;
        el.style.transition = 'none';
        el.style.transform = `translate(${dx}px,${dy}px)`;
        void el.offsetWidth;
        el.classList.add('board-slide');
        el.style.transform = '';
        el.addEventListener('transitionend', function te(){ el.classList.remove('board-slide'); el.style.transition=''; el.removeEventListener('transitionend', te); }, {once:true});
      });
    });
  }
  if(hasGsap()){
    const newEls = newBoardEls;
    if(newEls.length){
      const spawnUids = (opts.attackSpawnLandingUids||[]).map(String);
      const defs = getCardDefs();
      let earthquakeFired = false;
      newEls.forEach(el=>{
        if(earthquakeFired) return;
        const def = defs[el.getAttribute('data-defid')];
        const alreadyReady = !el.querySelector('.waitbadge');
        if(def && alreadyReady && ((def.health||0)>20 || (def.attack||0)>10)){
          earthquakeFired = true;
          playEarthquake();
        }
      });
      newEls.forEach((el, i)=>{
        const uid = el.getAttribute('data-uid');
        enteringUids.add(uid);
        el.classList.add('is-entering');
        let fromVars = {opacity:0, scale:.4, y:-52, rotate:-10};
        let isHandPlay = false, handFlight = null;
        let spawnPeakVars = null, broodHop = null;
        let origin = pendingEntranceOrigins.get(String(uid));
        if(origin && origin.lazyFrom != null){ const o2 = resolveLazyOrigin(origin); if(!o2) pendingEntranceOrigins.delete(String(uid)); origin = o2; }
        if(origin && origin.kind === 'brood'){ const fr = el.getBoundingClientRect(); broodHop = {a: {x: origin.x, y: origin.y}, b: {x: fr.left + fr.width/2, y: fr.top + fr.height/2}, n: origin.n || 0};
          fromVars = {opacity:0, scale:.3, x:0, y:0, rotate:0}; pendingEntranceOrigins.delete(String(uid)); origin = null; }
        let riseUp = false;
        if(origin && origin.kind === 'rise'){ riseUp = true; pendingEntranceOrigins.delete(String(uid)); origin = null; }
        if(origin){
          const fr = el.getBoundingClientRect();
          const bsc = el.offsetWidth > 0 && fr.width > 0 ? fr.width / el.offsetWidth : 1;
          const dx = (origin.x - (fr.left + fr.width/2)) / bsc;
          const dy = (origin.y - (fr.top + fr.height/2)) / bsc;
          if(origin.kind==='hand' && !origin.enemyHand) handFlight = origin;
          if(origin.kind==='hand'){
            isHandPlay = true;
            fromVars = {opacity:1, scale: origin.w && fr.width ? Math.max(.4, Math.min(1.2, origin.w / fr.width)) : .58, x:dx, y: (origin.rotate!=null || origin.fromTile) ? dy : Math.min(dy, -46), rotate: origin.rotate!=null ? origin.rotate : (Math.random()*22-11)};
            if(origin.enemyHand) fromVars.opacity = 0;
          } else {
            fromVars = {opacity:0, scale:.16, x:dx, y:dy, rotate:origin.rotate!=null?origin.rotate:-4};
            const jumpRotate = origin.rotate!=null ? origin.rotate : -4;
            spawnPeakVars = {opacity:1, scale:.85, x:dx*0.42, y:Math.min(dy, 0)*0.42 - 34, rotate:jumpRotate*0.35};
          }
          pendingEntranceOrigins.delete(String(uid));
        }
        const sharp = sharpBoard();
        const goTo = isHandPlay && playGoTo();
        const flightOk = !goTo && !!(handFlight && handFlightProxy(el, uid, handFlight));
        const entranceTl = gsap.timeline({
          delay: (isHandPlay && !(origin && origin.enemyHand)) ? 0 : i*(sharp ? 0.03 : 0.05),
          onComplete: ()=>{
            enteringUids.delete(uid);
            el.classList.remove('is-entering');
            if(enteringTimelines.get(uid)===entranceTl) enteringTimelines.delete(uid);
            if(spawnUids.includes(String(uid))) playBeeSpawnLanding(uid);
            else if(!flightOk && !goTo){ playLandingImpact(uid); if(isHandPlay) playHandSummonGlow(uid); }
            if(!flightOk) settleRestPose(el);
          },
        });
        entranceTl._byFlight = flightOk;
        if(riseUp){
          const calm = reducedMotion() || !fxAtLeast('low');
          if(calm) entranceTl.fromTo(el, {opacity:0, x:0, y:0, rotate:0, scale:1}, {opacity:1, duration:.2, ease:'none'});
          else{ const D = Math.max(.3, dur*0.8);
            entranceTl.set(el, {opacity:1, scale:1, rotate:0, x:0}, 0).call(()=> riseUpFx(el), null, 0)
              .fromTo(el, {y:34, clipPath:'inset(100% -45% -12% -45%)'}, {y:0, clipPath:'inset(-14% -45% -12% -45%)', duration:D, ease:'power2.out', clearProps:'clipPath'}, 0)
              .to(el, {scale:1.04, duration:.07, ease:'power1.out'}).to(el, {scale:1, duration:.16, ease:'back.out(3)'}); }
        } else if(flightOk){
          entranceTl.set(el, {opacity:1, x:0, y:0, rotate:0, scale:1}, 0).to({}, {duration: handFlightSec(!!handFlight.leader) + .25});
        } else if(goTo){
          entranceTl.to({}, {duration: .05});
        } else if(broodHop){
          const calm = reducedMotion() || !fxAtLeast('low');
          const landMs = calm ? 0 : ui14BroodEggHop(broodHop.a, broodHop.b, broodHop.n * 90);
          entranceTl.set(el, calm ? {opacity:0, scale:1, x:0, y:0, rotate:0} : fromVars, 0)
            .to(el, {opacity:1, scale:1.12, duration:.16, ease:'power2.out'}, landMs / 1000)
            .to(el, {scale:1, duration:.22, ease:'back.out(3)'});
          el.dataset.ui14Brood = '1';
        } else if(spawnPeakVars){
          const totalDur = Math.max(.2, dur*0.85);
          entranceTl
            .fromTo(el, fromVars, Object.assign({}, spawnPeakVars, {duration: totalDur*0.42, ease:'power2.out'}))
            .to(el, {opacity:1, scale:sharp ? 1.03 : 1.08, x:0, y:0, rotate:0, duration: totalDur*0.58, ease: sharp ? 'power3.in' : 'power1.in'})
            .to(el, {scale:1, duration:Math.max(.08, dur*(sharp ? 0.25 : 0.4)), ease: sharp ? 'power3.out' : 'back.out(3)'}, '>-0.02');
        } else if(isHandPlay){
          const handDur = Math.max(0.12, dur*0.62) * ((typeof fxLevel === 'function' && fxLevel() === 'low') ? 0.6 : 1);
          const enemyFade = !!(origin && origin.enemyHand);
          entranceTl
            .fromTo(el, fromVars, Object.assign({scale:sharp ? 1.04 : 1.08, x:0, y:0, rotate:0, duration:Math.max(.12, handDur*0.82), ease: sharp ? 'power4.in' : 'power2.in'}, enemyFade ? {} : {opacity:1}))
            .to(el, {scale:1, duration:Math.max(.07, handDur*(sharp ? 0.3 : 0.5)), ease: sharp ? 'power3.out' : 'back.out(4)'}, '>-0.02');
          if(enemyFade) entranceTl.to(el, {opacity:1, duration:Math.max(.08, handDur*0.4), ease:'power1.out'}, 0);
        } else {
          entranceTl
            .fromTo(el, fromVars, {opacity:1, scale:sharp ? 1.03 : 1.08, x:0, y:0, rotate:0, duration:Math.max(.14, dur*0.85), ease: sharp ? 'power3.in' : 'power2.in'})
            .to(el, {scale:1, duration:Math.max(.08, dur*(sharp ? 0.25 : 0.4)), ease: sharp ? 'power3.out' : 'back.out(3)'}, '>-0.02');
        }
        enteringTimelines.set(uid, entranceTl);
        entranceBorn.set(uid, {tl: entranceTl, at: performance.now(), el});
        if(origin){
          if(reducedMotion()) entranceTl.clear().fromTo(el, {opacity:0, x:0, y:0, rotate:0, scale:1}, {opacity:1, duration:.15, ease:'none'});
          { entranceTl.pause(); const b0 = entranceBorn.get(uid); if(b0) b0.at = performance.now() + 1500;
            armOnFrames(()=>{ if(enteringTimelines.get(uid) !== entranceTl) return; try{ entranceTl.play(0); }catch(e){} const b = entranceBorn.get(uid); if(b && b.tl === entranceTl) b.at = performance.now(); }); }
        }
      });
      if(!gsapFlip || skipFlip){
        gsap.delayedCall(dur, releaseNewElRects);
      }
    }
  } else {
    const defsForEq = getCardDefs();
    let earthquakeFiredFallback = false;
    [rowEnemy, rowMine].forEach(row=>{
      if(!row) return;
      row.querySelectorAll('.board-card[data-uid]').forEach(el=>{
        if(!newBoardEls.includes(el)) return;
        const def = defsForEq[el.getAttribute('data-defid')];
        const alreadyReady = !el.querySelector('.waitbadge');
        if(def && alreadyReady && !earthquakeFiredFallback && ((def.health||0)>20 || (def.attack||0)>10)){
          earthquakeFiredFallback = true;
          playEarthquake();
        }
      });
    });
  }
  const hadNewEntrants = newBoardEls.length>0;
  fitBattlefieldZoom();
  try{ fxHook('boardRendered', matchState); }catch(e){}
  try{ if(window.FX && FX.V && FX.V.hasteSync && fxLevel() !== 'none') FX.V.hasteSync(fxEnv()); }catch(e){}
  try{ ui14EyeFade(); setTimeout(ui14EyeFade, 120); setTimeout(ui14EyeFade, 900); }catch(e){}
  try{ syncTideScene(matchState); }catch(e){}
  try{ syncUnitLightPools(); }catch(e){}
  try{ evoSyncTargets(); }catch(e){}
  try{ fogSyncLayer(m); }catch(e){}
  return { hadNewEntrants };
}
function cancelBattlefieldRecenter(){
  if(battlefieldPanRecenterTimer){ clearTimeout(battlefieldPanRecenterTimer); battlefieldPanRecenterTimer = null; }
}
function rzFocus(g, z){
  const F = g.F, O = g.O, yc = (g.top + g.bot) / 2;
  return rzClamp(g, z, F.l + F.w / 2 - O.x - z * (g.xc - O.x), F.t + F.h / 2 - O.y - z * (yc - O.y));
}
function fitBattlefieldZoomNow(instant){
  const m = matchState, inner0 = document.getElementById('battlefieldInner'), fill = mb2FillMode(m);
  const before = fill && inner0 && m && m._mb2Pitch ? {pitch: m._mb2Pitch, x: battlefieldLeanX + battlefieldPanX, scale: battlefieldScale || 1, cy: battlefieldCenterY, top: inner0.offsetTop} : null;
  fitBattlefieldZoomNowCore(instant);
  if(holdFrame) holdFrameIn();
  const sp = m && m._mb2Span, inner = document.getElementById('battlefieldInner');
  if(!fill || !sp || !inner) return;
  if(!instant && before && sp.changed && inner === inner0 && !holdFrame) mb2FlipReframe(inner, before, {pitch: sp.pitch, x: battlefieldLeanX + battlefieldPanX, top: inner.offsetTop});
  m._mb2Pitch = sp.pitch; sp.changed = false;
}
function deckHasDevilry(m, pl){
  if(!pl) return false; if(pl._hasDevilry !== undefined) return pl._hasDevilry;
  const defs = getCardDefs(), isD = x=>{ const d = defs[x && (x.defId || x)]; return !!(d && (isDevilryDef(d) || d.mechanicLine==='devilry' || d.devilryCost)); };
  const any = (pl.deck||[]).some(isD) || (pl.hand||[]).some(isD) || (pl.graveyard||[]).some(isD) || (pl.exile||[]).some(isD) || ['left','center','right'].some(l=> (pl.row[l]||[]).some(isD));
  pl._hasDevilry = any; return any;
}
function isDevilryDef(d){ return !!(d && (d.darkSummon || (Array.isArray(d.archetypes) && (d.archetypes.includes('Imp') || d.archetypes.includes('Devil'))))); }
function rt1Conds(c){ try{ const m = matchState, live = rt1Live(c); if(!m || !m.engine || !m.engine.ritualProgress || !live) return null;
  const pl = [m.players[1], m.players[2]].find(p=> p && [...p.row.left, ...p.row.center, ...p.row.right].includes(live)); const pr = pl && m.engine.ritualProgress(pl, live); if(!pr) return null;
  return RITUAL_CONDS.filter(q=> pr[q.k] && pr[q.k][1] > 0).map(q=>{ const [have, need] = pr[q.k]; return {k: q.k, ico: q.ico, have: Math.min(have, need), need, met: have >= need}; }); }catch(e){ return null; } }
function fogChipsHTML(d, skillKey){
  const q = `<span class="abadge"><span class="skill-q fog-q" title="${escapeAttr(TX('ui.fog-hidden'))}">?</span></span>`;
  let one = '';
  if(skillKey){ const v = ((d && d.effects) || {})[skillKey]; one = `<span class="abadge fog-peek-chip"><span class="ab-sk" data-sk="${escapeAttr(skillKey)}">${iconHTML(skillKey, SKILL_ICON[skillKey] || '✦')}${typeof v === 'number' && v > 1 ? v : ''}</span></span>`; }
  return `<div class="badges badge-slots fog-chips">${one}${q}</div>`;
}
function vis3ShieldAmount(c){ return c ? Math.max(0, (Number(c.shield) || 0) + (Number(c.tempHp) || 0) + (Number(c.tempHpR) || 0)) : 0; }
function ui7IsHeld(c){ return !!c && HELD_STATUSES.some(k=> c[k] > 0); }
function ui14ChipCount(b){ return String(b).replace(/([^\d+\-−])1<\/span>$/, '$1</span>'); }
function statusChipsHTML(badges){
  if(!badges || !badges.length) return '';
  badges = badges.map(ui14ChipCount);
  const n = badges.filter(b=> !/abadge en20-water/.test(b)).length, over = STATUS_CHIP_SLOTS.filter(k=> n > k);
  const more = over.length ? `<span class="sc-more" aria-hidden="true" ${over.map(k=> `data-m${k}="+${n - k + 1}"`).join(' ')}></span>` : '';
  return `<div class="badges-bottom status-chips${over.map(k=> ' o' + k).join('')}">${badges.join('')}${more}</div>`;
}
function bountyHoldingNow(){
  const m = matchState; if(!m || m.over || m.resolving) return false;
  return m.selectedUid!=null || !!(bwPressedCard && bwPressedCard.isConnected) || !!document.querySelector('#handStrip .card-tile.dragging, #leaderWidget.dragging, .hand-drag-ghost');
}
function dangerState(){ let st = null; try{ st = JSON.parse(localStorage.getItem(DANGER_STATE_KEY) || 'null'); }catch(e){} return (st && typeof st === 'object') ? st : {step: Math.max(0, DANGER_LADDER.indexOf(dangerFrom())), used: 0}; }
function markBeaten(ids){ const b = beatenCards(); let ch = false; (ids||[]).forEach(id=>{ if(id && !b.has(id)){ b.add(id); ch = true; } }); if(ch) try{ localStorage.setItem(BEATEN_KEY, JSON.stringify([...b])); }catch(e){} }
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
function pitchYieldOf(defId){
  const d = getCardDefs()[defId];
  if(d && d.pitchYield && PITCH_RESOURCE_META[d.pitchYield.resource]){
    return {resource:d.pitchYield.resource, amount:Math.max(0, Number(d.pitchYield.amount)||0)};
  }
  return {resource:'lumber', amount:1};
}
function pitchYieldPreviewHTML(defId){
  const {resource, amount} = pitchYieldOf(defId);
  const meta = PITCH_RESOURCE_META[resource] || PITCH_RESOURCE_META.lumber;
  return `+${amount} ${meta.glyph}`;
}
function discardZoneTitle(defId){
  if(defId){
    const {resource, amount} = pitchYieldOf(defId);
    return `Discard this card for +${amount} ${RESOURCE_LABEL[resource]||resource}`;
  }
  const generic = pitchYieldOf(null);
  return `Drag a card here to discard it for +${generic.amount} ${RESOURCE_LABEL[generic.resource]||generic.resource}. Discarded cards pile up here as your Graveyard.` + (pitchAllowedIn(matchState) ? ' ' + TX('ui.ui2-pitch-shift') : '');
}
function eng23BrambleActsHTML(m){
  try{ if(!eng23ActsOn(m)) return ''; const pid = viewerHandPid(m), pl = m.players[pid]; if(!pl || !(pl.feed || pl.aimedBolt > 0)) return '';
    const mine = activePlayerId(m) === pid && !m.resolving, out = [];
    if(pl.feed){ const can = mine && m.engine.eng23CanFeed(pl);
      out.push(`<button type="button" class="btn small eng23-act eng23-feed" data-eng23-feed="1"${can ? '' : ' disabled'} title="${escapeAttr(TX('ui.eng23-feed-tip', {n: pl.feed.repair, a: pl.feed.attack, left: pl.feed.left}))}">🍖 ${escapeHtml(TX('ui.eng23-feed-name'))} <small>${pl.feed.left}/${pl.feed.feeds}</small></button>`); }
    if(pl.aimedBolt > 0){ const can = mine && m.engine.eng23CanAim(pl);
      out.push(`<button type="button" class="btn small eng23-act eng23-bolt" data-eng23-bolt="1"${can ? '' : ' disabled'} title="${escapeAttr(TX('ui.eng23-bolt-tip', {n: pl.aimedBolt}))}">🎯 ${escapeHtml(TX('ui.eng23-bolt-name'))} <small>${pl.aimedBoltUsed ? '0/1' : '1/1'}</small></button>`); }
    return out.length ? `<span class="eng23-acts" style="display:inline-flex;gap:4px;margin-left:6px;align-items:center">${out.join('')}</span>` : '';
  }catch(e){ return ''; } }
async function adminAutoWin(){
  const m = matchState; if(!m || m.over || m.resultDecided || !adminModeEnabled) return;
  if(m.resolving){ setTimeout(adminAutoWin, 300); return; }
  m.players[2].hq.shield = 0; m.players[2].hq.hp = 0; m.forcedWinner = 1; m.endReason = null;
  m.adminWin = true;
  if(m.dungeon) m.dungeon.wave = m.dungeon.waves.length - 1;
  await resolveRound({manual:true, run: ()=> true});
}
function noteAutoS(nid){ const s = autoSNodes(); if(s.has(nid)) return; s.add(nid); try{ localStorage.setItem(AUTO_S_KEY, JSON.stringify([...s])); }catch(e){} }
function dbgLock(m){ const now = performance.now(); return !m ? null : {resolving: !!m.resolving, upkeep: !!m._upkeep, lesson: !!m._coachWait, awaitingPass: !!m.awaitingPass, autoBusy: !!m._autoBusy,
  committingMs: m._committing ? Math.round(now - (m._committingAt || now)) : 0, quietMs: m.resolving ? Math.round(now - (m._rrBeat || now)) : 0, step: m._replayIdx,
  prompt: [...document.querySelectorAll('.coach-tip, #npcPromptOverlay:not([hidden]), .dialogue-overlay:not([hidden]), .modal-overlay:not([hidden]), .vs-screen')].map(e=> e.id || String(e.className).slice(0, 60)).slice(0, 4)}; }
function battle1Finishing(m, on){ if(!!m.finishing === on) return; if(on){ m._finishSpeed = m.speedMult; m.speedMult = 20; } else m.speedMult = m._finishSpeed; m.finishing = on; syncFightTimeScale(m); }
function sideResourcePillsHTML(m, p, mine){
  if(!m || !p) return '';
  const sfx = mine ? '' : 'Enemy';
  const pill = (cls, id, title, body)=> `<span class="hud-pill ${cls}" id="${id}${sfx}" title="${escapeAttr((mine ? '' : 'Enemy ') + title)}">${body}</span>`;
  const out = [];
  const keepLumber = mine && (p.lumber||0) <= 0 && typeof coachOpen !== 'undefined' && coachOpen && coachOpen.tip && (coachOpen.tip.id === 'pl-after' || coachOpen.tip.id === 'pl-need');
  if((p.lumber||0) > 0 || keepLumber) out.push(pill('lumber' + (keepLumber ? ' is-zero' : ''), 'hudLumberPill', RESOURCE_TOOLTIP.lumber, `${iconHTML('lumber', '🪵')} ${p.lumber||0}`));
  if((p.stone||0) > 0) out.push(pill('stone', 'hudStonePill', RESOURCE_TOOLTIP.stone, `${iconHTML('stone', '🪨')} ${p.stone}`));
  const goldSkill = !!(m.engine && m.engine.allBoardCards) && m.engine.allBoardCards(p).some(c=>{ const e = c && !c.gap && m.engine.effectsOf(c); return e && (e.prospecting || e.plunder || e.barter); });
  if((p.gold||0) > 0 || goldSkill) out.push(pill('gold', 'hudGoldPill', TX('ui.gold-tip'), `🪙 ${p.gold||0}`));
  if((p.metal||0) > 0) out.push(pill('metal', 'hudMetalPill', 'Metal: some cards cost it; Iron-will units grow with it', `${iconHTML('metal', '🔩')} ${p.metal}`));
  if((p.pearls||0) > 0) out.push(pill('pearl', 'hudPearlPill', TX('ui.en8-pearl-tip'), `⚪ ${p.pearls}`));
  if((p.uranium||0) > 0) out.push(pill('uranium', 'hudUraniumPill', 'Uranium: only Irradiated cards make it and spend it', `${iconHTML('uranium', '☢️')} ${p.uranium}`));
  if((p.grace||0) > 0) out.push(pill('grace', 'hudGracePill', RESOURCE_TOOLTIP.grace, `${iconHTML('grace', '🕊️')} ${p.grace}`));
  if(deckHasEcclesia(m, p)){ const rate = m.engine.prayerRateOf ? m.engine.prayerRateOf(p) : 0;
    out.push(pill('prayer', 'hudPrayerPill', RESOURCE_TOOLTIP.prayer, `${iconHTML('prayer', '🙏')} ${m.engine.prayerOf ? m.engine.prayerOf(p) : 0}${rate > 0 ? `<small class="dark-left"> ${escapeHtml(TX('ui.prayer-per-turn', {n: rate}))}</small>` : ''}${p.prayerTokens > 0 ? `<small class="dark-left"> · 📿${p.prayerTokens}</small>` : ''}${(mine && m.engine.prayerOfferReady && m.engine.prayerOfferReady(p)) ? '<small class="dark-left"> · offer ready</small>' : ''}`)); }
  if(deckHasDevilry(m, p)) out.push(pill('devilry', 'hudDevilryPill', RESOURCE_TOOLTIP.devilry, `${iconHTML('devilry', '★')} ${p.devilry||0}${mine ? `<small class="dark-left"> · ⛧ ${Math.max(0, (m.engine.darkPerTurn ? m.engine.darkPerTurn(p) : 1) - (p.darkUsed||0))}</small>` : ''}`));
  if((p.elementalEnergy||0) > 0) out.push(pill('elementalenergy', 'hudElementalEnergyPill', RESOURCE_TOOLTIP.elementalenergy, `${iconHTML('elemental-energy', '✨')} ${p.elementalEnergy}`));
  return out.join('');
}
function closeGravePeek(){ document.querySelectorAll('.grave-peek').forEach(e=> e.remove()); }
function vfxgDesperado(c, d){ if(!c || c.cageOf || !(c.hp > 0)) return false; d = d || (getCardDefs()[c.defId] || {}); return !!((d.effects || {}).desperado && isLowHp(c)); }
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
function isMagicDef(d){ return !!(d && ((d.effects && d.effects.magic) || d.dmgType === 'magic')); }
function pl2WrapNum(el){
  const sp = el.querySelector('.amend-up, .amend-down, .d3'); if(sp){
    let i = sp.querySelector('.pl2-num'); if(!i){ i = document.createElement('span'); i.className = 'pl2-num'; i.textContent = sp.textContent; sp.textContent = ''; sp.appendChild(i); } return i; }
  const tn = [...el.childNodes].reverse().find(n=> n.nodeType === 3 && /\d/.test(n.nodeValue)); if(!tn) return null;
  const s = document.createElement('span'); s.className = 'pl2-num'; s.textContent = tn.nodeValue; el.replaceChild(s, tn); return s;
}
function pl2InspireFx(ev, rc){
  const m = matchState; if(!ev) return;
  const key = String(ev.attUid), now = performance.now(); let b = PL2_INSPIRE_BURSTS.get(key);
  const scale = (hasGsap() && gsap.globalTimeline.timeScale()) || 1;
  if(!b || now - b.t0 > 900 / scale){ b = {t0: now}; PL2_INSPIRE_BURSTS.set(key, b);
    try{ SoundKit.rallyHorn ? SoundKit.rallyHorn() : SoundKit.curse(); }catch(e){}
    pl2InspireBurst(boardCardEl(ev.attUid)); }
  const apply = ()=>{ if(matchState !== m) return; const r = (m && m.replayCards && m.replayCards[ev.targetUid]) || rc; if(r){ r.inspired = (r.inspired||0) + (ev.amount||0); r.inspTokens = ev.total != null ? ev.total : (r.inspTokens||0) + (ev.tokens||0); }
    try{ updateCardAtkDisplay(ev.targetUid); }catch(e){} try{ updateCardStatusDisplay(ev.targetUid); }catch(e){} eng21InspNumFx(ev.targetUid, 'gain'); };
  const wait = Math.max(0, PL2_INSPIRE_LAG - (now - b.t0) / 1000 * scale);
  if(wait > 0.01 && hasGsap()) gsap.delayedCall(wait, apply); else apply();
}
function waterRippleAt(el){
  if(!fxAtLeast('med')) return;
  try{
    if(!el || !battleWeather || !battleWeather.wave || !WATER_KINDS.has(battleWeather.kindId)) return;
    const bf = document.getElementById('battlefieldEl'); if(!bf) return;
    const b = bf.getBoundingClientRect(), r = el.getBoundingClientRect();
    battleWeather.wave((r.left + r.width/2 - b.left)/b.width, (r.top + r.height*0.9 - b.top)/b.height, [0.55, 0.8, 1], 0.45, 1000);
  }catch(e){}
}
function deathVfx(uid){
  try{ window.snapGuardWake && window.snapGuardWake(); }catch(e){}
  const el = boardCardEl(uid);
  if(!el) return;
  try{ if(el.querySelector('.guard-plates')){ if(window.UnitFX && UnitFX.guardBreak && fxAtLeast('low') && !el.classList.contains('guard-down')  ){ UnitFX.guardBreak(el, {speed:(matchState && matchState.speedMult) || 1}); SoundKit.clang(); } else el.querySelector('.guard-plates').classList.add('is-broken'); } }catch(e){}
  try{ p3Farewell(el); }catch(e){}
  try{ vfx7Death(el); }catch(e){}
  { const fxd = {uid, style:deathStyleFor(uid), handled:false}; fxHook('deathLook', el, fxd); if(fxd.handled) return; }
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
function glideBoardCardsBatch(rowIds, fromRects){
  if(!hasGsap()) return;
  const els = [];
  rowIds.forEach(id=>{ const row = document.getElementById(id); if(!row) return;
    row.querySelectorAll('.board-card[data-uid]').forEach(el=>{ const f = fromRects.get(el.getAttribute('data-uid')); if(f && !el.classList.contains('is-entering')) els.push([el, f]); }); });
  if(!els.length) return;
  const tos = els.map(([el])=> el.getBoundingClientRect());
  els.forEach(([el])=>{ try{ gsap.getProperty(el, 'x'); }catch(e){} });
  els.forEach(([el, from], i)=> glideBoardCardFrom(el, from, tos[i]));
}
function revealBoardCardsAtEnd(){
  const m = matchState; if(!m) return;
  const alive = new Set(); [1,2].forEach(pid=> ['left','center','right'].forEach(sd=> (m.players[pid].row[sd]||[]).forEach(c=>{ if(c.hp > 0) alive.add(String(c.uid)); })));
  document.querySelectorAll('#rowMine .board-card[data-uid], #rowEnemy .board-card[data-uid]').forEach(el=>{
    if(!alive.has(String(el.dataset.uid))) return;
    const t = el.querySelector('.card-tile');
    const wasEntering = el.classList.contains('is-entering') || (hasGsap() && gsap.isTweening(el));
    el.classList.remove('is-entering');
    try{ if(hasGsap()){ gsap.killTweensOf(el); if(t) gsap.killTweensOf(t); } }catch(e){}
    if(wasEntering){ try{ if(hasGsap()){ gsap.set(el, {clearProps:'position,left,top,width,height,transform,x,y,rotation,scale,opacity'}); if(t) gsap.set(t, {clearProps:'transform,opacity,filter'}); } else { el.style.transform = ''; el.style.position = ''; } }catch(e){} }
    if(parseFloat(getComputedStyle(el).opacity) < 0.95 && !el.classList.contains('is-scattering')){ el.style.opacity = '1'; }
    if(t && parseFloat(getComputedStyle(t).opacity) < 0.95){ t.style.opacity = '1'; }
    if(el.style.visibility === 'hidden') el.style.visibility = '';
  });
}
async function roundEndSettle(m){
  const t0 = performance.now(), cap = Math.round(ROUND_END_SETTLE_MS / Math.max(0.25, m.speedMult || 1));
  while(matchState === m && performance.now() - t0 < cap && document.querySelector('.dmg-float')) await sleep(60);
  try{ roundEndClear(); }catch(e){}
  const pause = roundEndPauseMs(m); if(pause > 0 && matchState === m) await sleep(pause);
}
function isTideDefApp(d){ const e = d && d.effects; return !!(e && (e.tide || e.swimmer)); }
function bfPillHTML(cls, ico, name, small, tipHTML, aria, newKey, newAlias){
  return `<button type="button" class="phase-pill bf-pill ${cls}" aria-expanded="false" aria-label="${escapeAttr(aria || name)}"><span aria-hidden="true">${ico}</span>${small ? `<small>${escapeHtml(small)}</small>` : ''}${newKey ? res3FieldNewHTML(newKey, newAlias)   : ''}<span class="tp-tip" role="tooltip">${tipHTML}</span></button>`;
}
function tideRiseTilt(){ return Math.round((Math.random()*2 - 1)*TIDE_RISE_TILT_MAX*10)/10; }
function tideSwellHTML(){ try{ return (window.FX && FX.B && FX.B.tideSwellHTML) ? FX.B.tideSwellHTML() : ''; }catch(e){ return ''; } }
function tideLiftCards(bf, kind){
  const cards = [...bf.querySelectorAll(TIDE_BOARD_CARDS)].filter(c=> !c.classList.contains('is-flying') && c.querySelector('.card-tile'));
  if(!cards.length) return;
  const bl = bf.getBoundingClientRect().left, rs = cards.map(c=> c.getBoundingClientRect()), w = rs[0].width || 100;
  const cols = rs.map(r=> Math.max(0, Math.round((r.left - bl) / w))), c0 = Math.min(...cols), cls = kind === 'ebb' ? 'tide-lift-ebb' : 'tide-lift';
  cards.forEach((c, i)=>{ c.classList.remove('tide-lift', 'tide-lift-ebb'); c.style.setProperty('--tl-d', (.25 + (cols[i] - c0)*.1).toFixed(2) + 's'); c.classList.add(cls); });
  const last = .25 + (Math.max(...cols) - c0)*.1;
  setTimeout(()=> cards.forEach(c=> c.classList.remove(cls)), Math.round((last + 1)*1000));
}
async function showFightSign(){
  const battlefield = document.querySelector('.battlefield');
  if(!battlefield) return;
  const el = document.createElement('div');
  el.className = 'fight-sign';
  el.textContent = 'FIGHT!';
  battlefield.appendChild(el);
  const mult = (matchState && matchState.speedMult) || 1;
  const ms = Math.max(220, Math.round(560/mult));
  await sleep(ms);
  el.classList.add('fight-sign-out');
  setTimeout(()=> el.remove(), 220);
}
function tutorialScriptedCpuPlay(m, events){
  if(!m || m.mode !== 'tutorial' || (m.tutorialStage||1) >= 2 || coachSeen.has('g-combat') || !isSlotMatch(m)) return false;
  const eng = m.engine, ai = m.players[2], defs = getCardDefs(); if(!eng || !eng.legalSlots || !eng.placeCard) return false;
  const mySlots = allCardsOnBoard(m.players[1]).filter(c=> c.hp > 0 && !c.gap && Number.isInteger(c.slot)).map(c=> c.slot);
  if(mySlots.length < 2) return false;
  const foeSlots = new Set(allCardsOnBoard(ai).filter(c=> c.hp > 0 && !c.gap).map(c=> c.slot));
  const open = mySlots.filter(s=> !foeSlots.has(s)), faced = mySlots.filter(s=> foeSlots.has(s));
  if(!open.length) return false;
  const legal = eng.legalSlots(ai); let want = null;
  const gap = s=> Math.min(...open.map(o=> Math.abs(o - s)));
  if(faced.length){ const away = legal.filter(s=> !open.includes(s)).sort((a, b)=> (mySlots.includes(a) - mySlots.includes(b)) || gap(b) - gap(a) || Math.abs(a) - Math.abs(b) || a - b); want = away[0]; }
  else { const block = legal.filter(s=> mySlots.includes(s)).sort((a, b)=> Math.abs(a) - Math.abs(b) || a - b); want = block[0]; }
  if(want == null) return false;
  const units = ai.hand.filter(h=>{ const d = defs[h.defId]; return d && !d.field && (!d.cardType || d.cardType === 'unit') && eng.canPlay(ai, h.defId, h.uid); });
  if(!units.length) return false;
  const pw = h=> (defs[h.defId].health||0) + (defs[h.defId].attack||0);
  const pick = units.slice().sort((a, b)=> pw(b) - pw(a))[0];
  return !!eng.placeCard(m.players, m.sideOf, 2, pick.uid, want, m.stats, events);
}
function guidedStepsFor(m){ const st = Math.min(2, (m && m.tutorialStage) || 1); return GUIDED_STEPS.filter(g=> (g.stage||1) === st); }
function statusTipText(emo, k){ const s = STATUS_KEYWORDS.find(x=> x.k === k); return emo + ' ' + s.name + ': ' + s.text; }
function pitchLessonCostly(m){ const me = pitchLessonMine(m); return coachHandEl(d=> (d.cost||0) > (me.lumber||0)); }
function showCoachTip(tip, anchorEl){
  if(matchState && (matchState.mode === 'liveRanked' || matchState.liveReplaying)) return;
  if(matchState && matchState.over && !matchState.winModalDismissed && tip && !/^(leader|rank)/.test(tip.id||'')) return;
  hideCoachTip(); if(tip && tip.id === coachPendingId) coachPendingId = null;
  const b = document.createElement('div');
  b.className = 'coach-tip'+(tip.block?' is-blocking':''); b.setAttribute('role', tip.block ? 'dialog' : 'status');
  const btnLabel = tip.action || tip.fadeMs ? '' : (tip.block || tip.next ? 'Next ▶' : 'Got it');
  b.innerHTML = `<div class="coach-text">${keywordizeHTML(tip.html && !(GUIDED_STEPS.includes(tip) && tutorialCfg.steps && tutorialCfg.steps[tip.id]) ? tip.html : escapeHtml(GUIDED_STEPS.includes(tip) ? guidedStepText(tip) : tip.text))}</div>${btnLabel?`<button type="button" class="btn small primary coach-ok">${btnLabel}</button>`:''}`;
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
function cos2MapFights(n, kinds){
  const id = mapIdAt(n), p = loadConquestProgress();
  return CONQUEST_MAPS.filter(m=> m.id === id || m.parent === id).reduce((t, m)=> t + m.nodes.filter(x=> x.kind !== 'tutorial' && (!kinds || kinds.includes(baseKind(x.kind || 'skirmish'))) && p.completed.includes(conquestNodeId(m.id, x.key))).length, 0);
}
function expProgPeek(){ if(typeof BramblewoodExProgress === 'undefined') return null; let raw = null; try{ raw = localStorage.getItem(BramblewoodExProgress.KEY); }catch(e){} return BramblewoodExProgress.parse(raw); }
function expLook(cat){ const it = COS.item(COS.worn(cat)); return it ? it.glyph : ''; }
function p3Slug(it){ return it ? it.id.split(':')[1] : ''; }
function openWorkshopPage(){
  const overlay = document.getElementById('authGateOverlay'); if(!overlay) return;
  overlay.innerHTML = `<div class="modal workshop-modal" role="dialog" aria-labelledby="wsTitle">
    <div class="modal-head-row"><h2 id="wsTitle">✏️ Card Workshop</h2><button class="modal-close-btn" id="wsClose" aria-label="Close">✕</button></div>
    <p class="panel-sub">Invent your own card — and maybe see it in the game.</p>
    <ol class="ws-steps">
      <li><b>Design</b> — pick a creature, its stats and up to three skills, and write its flavour text.</li>
      <li><b>Vote</b> — each season, players vote designs through rounds until a few finalists remain.</li>
      <li><b>Release</b> — the winning designs are balanced and added to the game, credited to their designer.</li>
      <li><b>Champions</b> — tournament champions design a one-of-one card that only they will ever own.</li>
    </ol>
    <button type="button" class="btn primary big" disabled aria-disabled="true">🎨 Start designing</button>
  </div>`;
  overlay.hidden = false;
  const close = ()=>{ overlay.hidden = true; overlay.innerHTML = ''; };
  document.getElementById('wsClose').onclick = close; overlay.onclick = e=>{ if(e.target===overlay) close(); };
}
function groupForkLines(events){
  if(!Array.isArray(events)) return events;
  for(let i = 0; i < events.length; i++){ const e = events[i]; if(!e || e.forkSwing == null || !FORK_LINE_TYPES.has(e.type)) continue;
    let at = i + 1;
    for(let j = i + 1; j < Math.min(events.length, i + 60); j++){ const f = events[j]; if(!f) continue;
      if(f.type === 'forkSwing' || f.type === 'death') break;
      if(f.forkSwing === e.forkSwing && FORK_LINE_TYPES.has(f.type)){ if(j !== at){ events.splice(j, 1); events.splice(at, 0, f); } at++; } }
    i = at - 1; }
  return events;
}
function forkLaterLine(ev){ return !!(ev && ev.forkSwing != null && matchState && matchState._forkLunge === ev.forkSwing); }
function lethalDeathFollows(events, i){
  const ev = events[i]; if(!ev || ev.targetUid == null) return false;
  for(let j = i + 1; j < Math.min(events.length, i + 7); j++){ const e = events[j]; if(!e) continue;
    if(e.type === 'death') { if(String(e.uid) === String(ev.targetUid)) return true; continue; }
    if(e.type === 'hit' || e.type === 'hitHQ' || e.type === 'evaded' || e.type === 'sweepWhiff' || e.type === 'blindMiss' || e.type === 'spawn' || e.type === 'collapseIn' || e.type === 'tipsySwing' || e.type === 'arrow' || e.type === 'bolt') return false; }
  return false;
}
function res3BabyCardDef(type){
  const bi = babyRewardInfo(type), egg = getCardDefs()[res3EggCardId(bi.type) || ''] || {};
  return Object.assign({}, egg, {id: 'res3-baby-' + bi.type, name: TX('results.res3-baby-name', {type: bi.name}), icon: bi.icon, art: (getCardDefs()[NEST_BABY_ART[bi.type]] || {}).art || null  , artUrl: null, image: null, effects: {}, rarity: 'rare'});
}
function wireWinLossRewardAnim(){
  const rewardsEl = document.querySelector('.winloss-conquest-rewards');
  if(!rewardsEl) return;
  const pieces = Array.from(rewardsEl.children);
  if(!pieces.length) return;
  if(pieces[0].animate) pieces.forEach((el, i)=> el.animate([{opacity:0, transform:'translateY(10px) scale(.5)'}, {opacity:1, transform:'none'}], {duration:500, delay:500 + i*130, easing:'cubic-bezier(.34,2.1,.64,1)', fill:'backwards'}));
  const counts = [];
  pieces.forEach((el, i)=> el.querySelectorAll('.reward-count').forEach((countEl, j)=>{ const t = parseInt(countEl.getAttribute('data-target'), 10); if(t){ countEl.textContent = '+0'; counts.push({countEl, target:t, order: counts.length}); } }));
  const startCounts = ()=> counts.forEach(({countEl, target, order})=>{
    const counter = {n:0}; let last = 0;
    gsap.to(counter, {n:target, duration: Math.min(2.2, 1 + Math.log10(target + 1) * 0.45), delay: .35 + order*.18, ease:'power2.out',
      onUpdate: ()=>{ const v = Math.round(counter.n); if(v !== last){ last = v; countEl.textContent = '+'+v; if(v % Math.max(1, Math.ceil(target/12)) === 0){ try{ SoundKit.waitTickTone && SoundKit.waitTickTone(); }catch(e){} } } },
      onComplete: ()=>{ countEl.textContent = '+'+target; countEl.classList.remove('is-counting'); countEl.classList.add('is-counted'); }});
    countEl.classList.add('is-counting');
  });
  { let waited = 0; const wait = ()=>{ if(document.querySelector('.rr-stage') && waited < 5000  ){ waited += 120; setTimeout(wait, 120); } else { startCounts(); setTimeout(baseDustBurst, 2400 + counts.length*180); } }; setTimeout(wait, 500); }
  rewardsCheer();
  try{ rewardCardsReveal(); }catch(e){}
}
function renderLogLine(ev){
  const log = document.getElementById('battleLog'); if(!log) return;
  if(ev.type==='waitTick') return;
  if(ev.type==='tkDivider'){ const d = document.createElement('div'); d.className = 'log-row tk-log-divider'; d.textContent = ev.text; log.appendChild(d); fix3PinLogSoon(log); return; }
  const lt = logText(ev); if(!lt || !lt.text) return;
  if(lt.fieldKey){ if(ui32LastFieldKey === lt.fieldKey) return; ui32LastFieldKey = lt.fieldKey; } else ui32LastFieldKey = null;
  const {cls,text} = lt;
  const row = document.createElement('div');
  row.className = 'log-row '+cls+(logIsHeadline(ev) ? ' log-head' : ' log-sub');
  row.textContent = text;
  logChipify(row, text, ev);
  elTintLog(row);
  log.appendChild(row);
  fix3PinLogSoon(log);
}
function handFlightSec(leader){
  const mult = (matchState && matchState.speedMult) || 1, hd = Math.max(0.12, entranceCardTweenDur(mult)*0.62);
  const lowFx = (typeof fxLevel === 'function' && fxLevel() === 'low') ? 0.6 : 1;
  return (leader ? Math.max(.3, hd*1.25) : Math.max(.12, hd*.82)) * lowFx;
}
function allyPlayFx(uid, opts){
  opts = opts || {}; if(uid == null || typeof document === 'undefined') return;
  try{ window.__bwAllyPlays = (window.__bwAllyPlays || 0) + 1; window.__bwAllyPlayLast = {uid, mode: opts.mode || 'raid', row: opts.row || 0, name: opts.name || '', at: Date.now()}; }catch(e){}
  const lvl = (typeof fxLevel === 'function') ? fxLevel() : 'high'; if(lvl === 'none') return;
  const t0 = Date.now();
  const go = ()=>{
    const el = boardCardEl(uid);
    if(!el){ if(Date.now() - t0 < 3000) return requestAnimationFrame(go); return; }
    if(reducedMotion() || lvl === 'low' || !hasGsap()){
      const t = el.querySelector('.card-tile') || el; t.style.transition = 'opacity .22s ease-out'; t.style.opacity = '0';
      requestAnimationFrame(()=> requestAnimationFrame(()=>{ t.style.opacity = ''; setTimeout(()=>{ t.style.transition = ''; }, 260); })); return; }
    let from = opts.from;
    if(!from){ const row = el.closest('.reserve-row') || el.closest('.board-row'), lab = row && row.querySelector('.reserve-label'), rr = (lab || row || el).getBoundingClientRect(), er = el.getBoundingClientRect();
      from = {x: (lab ? rr.left + rr.width / 2 : rr.left) - er.width * 0.25, y: (row ? row.getBoundingClientRect().bottom : er.bottom) + er.height * 0.55}; }
    const tile = el.querySelector('.card-tile'), w = tile ? tile.getBoundingClientRect().width * 0.6 : 0;
    el.style.visibility = 'hidden';
    handFlightsLive.add(String(uid));
    try{ allyHandFan(from, w || 40); }catch(e){}
    setTimeout(()=>{ handFlightsLive.delete(String(uid)); const c = boardCardEl(uid) || el;
      if(!handFlightProxy(c, uid, {x: from.x, y: from.y - 18, kind:'hand', w: w || null, rotate: -8, fadeIn: 0.45, ally: true, flip: true, trail: true, dust: true})) c.style.visibility = ''; }, ALLY_PLAY_RISE_MS);
  };
  requestAnimationFrame(go);
}
function playRowsSelectHTML(id, v){ v = PLAY_ROWS.includes(v) ? v : PLAY_ROWS_DEFAULT;
  return `<select id="${escapeAttr(id)}"><option value="own"${v === 'own' ? ' selected' : ''}>${escapeHtml(TX('ui.play-rows-own'))}</option><option value="any"${v === 'any' ? ' selected' : ''}>${escapeHtml(TX('ui.play-rows-any'))}</option></select>`; }
function pl2BrambleHitFx(el, tier){
  const tile = pl2BrambleTile(el); if(!tile || reducedMotion()) return;
  if(typeof fxAtLeast !== 'function' || fxAtLeast('low')){
    const f = document.createElement('span'); f.className = 'pl2-hq-flash'; f.setAttribute('aria-hidden', 'true'); tile.appendChild(f);
    const a = f.animate ? f.animate([{opacity: .85}, {opacity: 0}], {duration: 220 + 40 * (tier || 1), easing: 'ease-out', fill: 'forwards'}) : null;
    if(a) a.onfinish = ()=> f.remove(); else setTimeout(()=> f.remove(), 300);
  }
  pl2BrambleChips(tile, {n: 2 + 2 * Math.min(4, tier || 1), dir: 'out'});
}
function denyShake(el){
  if(!el) return;
  el.classList.remove('deny-shake'); void el.offsetWidth;
  el.classList.add('deny-shake');
  setTimeout(()=> el.classList.remove('deny-shake'), 420);
  SoundKit.deny();
}
function uip1Bones(d){ return !!d && (d.subtype === 'undead' || (d.species || []).includes('Undead')); }
function sporePuffVfx(el, o){
  o = o || {}; if(!el || !el.isConnected || !fxAtLeast('low') || !el.animate) return;
  const r = ui23Rect(el.getBoundingClientRect()); if(!r) return;
  const calm = reducedMotion(), host = fxHostAt(el, 1050, r), n = calm ? 1 : (o.n || 5);
  for(let i = 0; i < n; i++){ const p = document.createElement('i'); p.className = 'fx6-puff'; host.appendChild(p);
    const w = Math.round(r.width*(calm ? .9 : .5 + (i % 3)*.12));
    p.style.cssText = `width:${w}px; height:${w}px; left:${calm ? 50 : 22 + (i*19) % 58}%; top:${calm ? 55 : 50 + (i % 2 ? 12 : -8)}%;`;
    p.animate(calm ? [{opacity:0}, {opacity:.7, offset:.3}, {opacity:0}]
      : [{transform:'translate(-50%, -40%) scale(.35)', opacity:0}, {transform:'translate(-50%, -62%) scale(.9)', opacity:.9, offset:.3}, {transform:`translate(calc(-50% + ${(i - 2)*8}px), -105%) scale(1.35)`, opacity:0}],
      {duration:calm ? 900 : 820, delay:calm ? 0 : i*40, easing:'ease-out', fill:'forwards'}); }
}
function fx9ZzzSync(tile, on){
  if(!tile) return; const z = tile.querySelector(':scope > .fx9-zzz:not(.is-waking)');
  if(on){ if(!z) tile.insertAdjacentHTML('beforeend', FX9_ZZZ_HTML); return; }
  if(z){ z.classList.add('is-waking'); setTimeout(()=> z.remove(), 500); }
}
function animateAttacker(attUid, isMine, opts){
  opts = opts || {};
  if(attUid==null) return;
  const el = boardCardEl(attUid);
  if(!el) return;
  const {windup, strike} = animMs();
  const tile = el.querySelector('.card-tile') || el;
  if(hasGsap()){
    const dir = isMine ? 1 : -1;
    gsap.killTweensOf(tile, 'y,x,rotation,scale,scaleX,scaleY');
    try{ const sx = +gsap.getProperty(tile, 'scaleX'), sy = +gsap.getProperty(tile, 'scaleY'); if(Math.abs(sx - sy) > 0.001) gsap.set(tile, {scaleX:(sx + sy)/2, scaleY:(sx + sy)/2}); }catch(e){}
    attackingUids.add(String(attUid));
    el.classList.add('is-attacking');
    if(opts.sweep){
      const wagDir = opts.leanX>=0 ? 1 : -1;
      gsap.killTweensOf(tile);
      gsap.timeline({onComplete:()=> { attackingUids.delete(String(attUid)); el.classList.remove('is-attacking'); }})
        .to(tile, {y:dir*5, x:wagDir*8, rotation:wagDir*-6, scale:.97, duration:0.07, ease:'power2.in'})
        .to(tile, {y:dir*-12, x:wagDir*-16, rotation:wagDir*9, scale:1.06, duration:0.1, ease:'power3.out'})
        .to(tile, {y:0, x:0, rotation:0, scale:1, duration:0.12, ease:'power2.out', clearProps:'transform'});
    } else {
      const leanX = opts.leanX || 0;
      const rot = opts.toCastle ? Math.max(-10, Math.min(10, leanX*0.18)) : 0;
      const tl = gsap.timeline({onComplete:()=> { attackingUids.delete(String(attUid)); el.classList.remove('is-attacking'); }});
      if(opts.scared){ try{ floatText(el, '😨', 'debuff'); }catch(e){} tl.to(tile, {keyframes:[{x:-4, rotation:-3},{x:4, rotation:3},{x:-3, rotation:-2},{x:3, rotation:2},{x:0, rotation:0}], duration:Math.max(.25, windup/1000), ease:'none'}); }
      if(el.classList.contains('is-flying') && !opts.scared){ try{ if(window.SkillFX && SkillFX.flyDescend) SkillFX.flyDescend(el, {dir, leanX, windup, strike}); }catch(e){} }
      if(opts.short){
        if(reducedMotion()){ tl.kill(); attackingUids.delete(String(attUid)); el.classList.remove('is-attacking'); return; }
        const sl = Math.max(-10, Math.min(10, leanX));
        tl.to(tile, {y:dir*4, x:sl*0.2, scale:.97, duration:(windup*0.4)/1000, ease:'power2.in'})
          .to(tile, {y:dir*-8, x:sl*0.7, scale:1.03, duration:(strike*0.3)/1000, ease:'back.out(2.5)'})
          .to(tile, {y:0, x:0, rotation:0, scale:1, duration:(strike*0.3)/1000, ease:'power2.out', clearProps:'transform'});
        return;
      }
      tl
        .to(tile, {y:dir*9, x:leanX*0.35, rotation:rot*0.4, scale:.95, duration:windup/1000, ease:'power2.in'})
        .to(tile, {y:dir*-15, x:leanX, rotation:rot, scale:opts.toCastle?1.1:1.06, duration:(strike*0.55)/1000, ease:'back.out(3)'})
        .to(tile, {y:0, x:0, rotation:0, scale:1, duration:(strike*0.45)/1000, ease:'power2.out', clearProps:'transform'});
    }
  } else {
    const windupCls = isMine ? 'windup-mine' : 'windup-enemy';
    const strikeCls = isMine ? 'strike-mine' : 'strike-enemy';
    tile.classList.remove('windup-mine','windup-enemy','strike-mine','strike-enemy');
    tile.classList.add(windupCls);
    el.classList.add('is-attacking');
    setTimeout(()=>{
      tile.classList.remove(windupCls);
      tile.classList.add(strikeCls);
      setTimeout(()=> { tile.classList.remove(strikeCls); el.classList.remove('is-attacking'); }, strike);
    }, windup);
  }
}
function battleNotice(html, opts){
  opts = opts || {}; const m = typeof matchState !== 'undefined' ? matchState : null;
  if(!m || m.over || !document.getElementById('battlefieldEl')){ if(opts.text) showToast(opts.text, opts.kind); return false; }
  const key = opts.key || opts.kind || 'info';
  BN.q = BN.q.filter(x=> x.key !== key);
  const n = {html, key, kind: opts.kind, ms: opts.ms};
  if(BN.cur && BN.cur.key === key){ BN.q.unshift(n); bnNext(); }
  else { BN.q.push(n); if(BN.q.length > 3) BN.q.shift(); if(!BN.cur) bnNext(); }
  return true;
}
function pitchCallout(gains, def){
  if(!document.getElementById('battlefieldEl')) return;
  const names = {lumber:'Lumber', grace:'Grace', stone:'Stone', devilry:'Dark Points'};
  const label = gains.map(g=>{ const key = Object.keys(PITCH_RESOURCE_META).find(k=> PITCH_RESOURCE_META[k].pillId===g.pillId); return `<span class="pc-gain">+${g.amount} ${g.glyph}<small>${names[key]||''}</small></span>`; }).join('');
  battleNotice(`<span class="pc-from">${def ? escapeHtml(def.name) + ' pitched' : 'Pitched'}</span>${label}`, {key:'pitch', kind:'ok', ms:1150});
  try{ SoundKit.pitchChime(); }catch(e){}
  gains.forEach(g=>{ const pill = document.getElementById(g.pillId); if(pill){ pill.classList.remove('pill-gain-pulse'); void pill.offsetWidth; pill.classList.add('pill-gain-pulse'); setTimeout(()=> pill.classList.remove('pill-gain-pulse'), 900); } });
}
function dnTypeGlyphAny(dmgType){ return dnTypeGlyph(dmgType) || DN_TICK_GLYPH[dmgType] || ''; }
function envCardsFire(events, m){
  if(!m || matchState !== m) return; const r = matchFieldRules(m) || {}, keys = new Set();
  (events || []).forEach(ev=>{ const k = fieldTickRowKey(ev, r); if(k && !(ev.type === 'tide' && vfx5TideSame(m, ev))) keys.add(k); });
  if(!keys.size) return;
  const hold = Math.max(700, upkeepHoldMs(events, m) || 0), back = Math.max(380, hold - ENV_FIRE_BACK_MS);
  const cards = [];
  keys.forEach(k=>{ const c = document.querySelector('#fieldCondCard .env-card[data-fieldhover="cond:' + k + '"]'); if(c) cards.push(c); });
  if(['heatwave', 'rain', 'frost', 'fog'].some(k=> keys.has(k))){ const w = document.querySelector('.field-weather.env-card'); if(w) cards.push(w); }
  cards.forEach(c=>{ c.classList.remove('is-firing', 'is-firing-out'); c.querySelectorAll('.env-shine').forEach(x=> x.remove()); void c.offsetWidth; c.classList.add('is-firing');
    const sh = document.createElement('i'); sh.className = 'env-shine'; sh.setAttribute('aria-hidden', 'true'); c.appendChild(sh);
    setTimeout(()=>{ c.classList.add('is-firing-out'); c.classList.remove('is-firing'); sh.remove(); setTimeout(()=> c.classList.remove('is-firing-out'), 340); }, back); });
}
function vfx5EnvLive(ev){
  const m = matchState; if(!m || !ev || m.mode === 'tutorial') return; const k = fieldTickRowKey(ev, matchFieldRules(m) || {}); if(!k || !(VFX5_LIVE.has(k) || (/^fk-/.test(k) && (ev.hook === 'spawn' || (ev.type !== 'fieldTick' && ev.uid != null))))) return;
  const lit = m._vfx5Lit || (m._vfx5Lit = {}), now = performance.now(); if(lit[k] && now - lit[k] < 600) return; lit[k] = now;
  envCardsFire([ev], m);
}
function lightningBoltOf(ev){
  if(!ev || !matchState) return null;
  if(ev._bolt !== undefined) return ev._bolt;
  if(!(ev.type==='hit' || ev.type==='hitHQ' || ev.type==='evaded') || !ev.ranged || ev.quake){ ev._bolt = null; return null; }
  const el = u=> u == null ? null : boardCardEl(u);
  const tgt = ev.type==='hitHQ' ? hqTileEl(ev.targetSide) : el(ev.targetUid);
  const src = el(ev.attUid) || hqTileEl(ev.side);
  const pb = matchState.pendingBolt, ps = matchState.pendingStrike;
  const strikeMore = kind=> !!(ps && ps.kind === kind && String(ps.attUid) === String(ev.attUid) && (ev.jump||0) < (ps.n||0) - 1);
  let chain, cls = '', sky = false, more = false, kind;
  if(ev.electricity){ kind = 'electricity'; cls = 'sfx-bolt-electric';
    chain = ev.viaUid != null && String(ev.viaUid) !== String(ev.targetUid) ? [src, el(ev.viaUid), tgt] : electricChain(ev); }
  else if(ev.chainLightning){ kind = 'chainLightning'; chain = ev.jump ? [el(ev.viaUid), tgt] : [src, el(ev.viaUid), tgt]; more = strikeMore('chainLightning'); }
  else if(ev.dragonLightning){ kind = 'dragonLightning'; cls = 'sfx-bolt-red'; chain = ev.jump ? [el(ev.viaUid), tgt] : [src, tgt]; more = strikeMore('dragonLightning'); }
  else if(ev.skyBolt){ kind = 'sky'; sky = true; chain = [tgt]; }
  else if(ev.positionBeam){ kind = 'beam'; cls = 'sfx-bolt-beam'; chain = [src, tgt]; }
  else if(pb && pb.element === 'shock' && String(pb.uid) === String(ev.attUid)){ kind = 'shockBolt'; chain = [src, tgt]; }
  else if(ev.dmgType === 'shock'){ kind = 'shock'; chain = [src, tgt]; }
  else { ev._bolt = null; return null; }
  chain = chain.filter(Boolean);
  const jumps = sky ? 1 : Math.max(1, chain.length - 1);
  ev._bolt = {kind, chain, cls, sky, more, ms: (jumps - 1)*152 + 70};
  return ev._bolt;
}
function vis5HzSprung(ev, tries){
  tries = tries || 0;
  const el = boardCardEl(ev.uid);
  if(!el){ if(tries < 14) setTimeout(()=> vis5HzSprung(ev, tries + 1), 150); else vis5HzDisarm(ev, null); return; }
  if((el.classList.contains('is-entering') || document.querySelector('.hand-flight-proxy')) && tries < 40){ setTimeout(()=> vis5HzSprung(ev, tries + 1), 100); return; }
  vis5HzDisarm(ev, el);
  try{ dnFloat(el, ev.dmg, {type: ev.dmgType || (ev.kind === 'trap' ? 'physical' : 'heat'), mods: ev.mods}); }catch(e){}
  try{ SoundKit[ev.kind === 'trap' ? 'bite' : 'burnAway'](); }catch(e){}
  vis5HzJolt(el, ev.kind);
  if(ev.kind === 'trap') cd1TrapSnap(el);
}
function eqLiveUnit(m, uid){ if(!m || uid == null) return null; for(const pid of [1,2]){ const pl = m.players && m.players[pid]; if(!pl || !pl.row) continue; const c = [...pl.row.left, ...pl.row.center, ...pl.row.right].find(x=> x && x.uid === uid); if(c) return c; } return null; }
function pl1AuraSnap(c){ c = c || {}; return {kinBonus: c.kinBonus || 0, natureBonus: c.natureBonus || 0, packBonus: c.packBonus || 0}; }
function pl1AuraAtk(c){ return c ? (c.kinBonus || 0) + (c.natureBonus || 0) + (c.packBonus || 0) : 0; }
function eq2HpParts(c, d){ const base = Math.max(1, c.baseHp != null ? c.baseHp : ((d && d.health) || 1)), hp = Math.max(0, c.hp || 0), max = Math.max(1, c.maxHp || hp);
  const bonus = Math.max(0, max - base), temp = Math.max(0, (c.tempHpR || 0) + (c.tempHp || 0)); return {base, hp, max, bonus, temp, total: max + temp}; }
function giVfx(ev){
  if(!ev || !matchState) return; const m = matchState;
  const fl = (el, txt, cls)=>{ if(el) try{ floatText(el, txt, cls); }catch(e){} };
  const snd = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} };
  const rcOf = u=> m.replayCards && u != null ? m.replayCards[u] : null;
  const refresh = u=>{ try{ updateCardStatusDisplay(u); }catch(e){} };
  if(ev.type === 'statusFx' && ev.kind === 'detonate'){ const rc = rcOf(ev.targetUid), u = ev.targetUid, ticks = Array.isArray(ev.ticks) ? ev.ticks : [ev.amount || 0];
    if(rc){ rc.hp = Math.max(0, (rc.hp || 0) - (ev.amount || 0)); rc.poison = ev.left != null ? ev.left : 0; }
    try{ updateCardHpDisplay(u); }catch(e){} snd('boom');
    ticks.forEach((d, i)=> setTimeout(()=>{ fl(boardCardEl(u), `🎆 ${d}`, 'poison'); try{ if(i) SoundKit.bubble(); }catch(e){} }, i * ((()=>{ try{ return reducedMotion(); }catch(e){ return true; } })() ? 0 : 240)));
    refresh(u); return; }
  if(ev.type === 'statusFx' && ev.kind === 'wetChain'){ const uids = ev.uids || [], dm = ev.dmgs || [];
    uids.forEach((u, i)=>{ const rc = rcOf(u); if(rc) rc.hp = Math.max(0, (rc.hp || 0) - (dm[i] || 0)); try{ updateCardHpDisplay(u); }catch(e){} fl(boardCardEl(u), `${ev.arc && !ev.wet ? '⚡' : '⚡💧'} ${dm[i] || 0}`, 'debuff'); });
    try{ const from = boardCardEl(ev.fromUid), to = uids.map(boardCardEl).filter(Boolean); if(window.FX && FX.V && FX.V.owns && FX.V.owns(ev)){   }
      else if(from && to.length && !reducedMotion() && window.SkillFX && SkillFX.lightning) SkillFX.lightning(from, to, {}); else SoundKit.shockTone && SoundKit.shockTone(); }catch(e){}
    return; }
  if(ev.type === 'statusFx' && ev.kind === 'warningColours'){ (ev.uids || []).forEach(u=> fl(boardCardEl(u), '⚠️', 'debuff')); snd('poisonApply'); return; }
  if(ev.type === 'statusFx' && ev.kind === 'wcAvoid'){ fl(boardCardEl(ev.attUid), '⚠️', 'faded'); return; }
  if(ev.type === 'statusFx' && ev.kind === 'proliferate'){ const rc = rcOf(ev.targetUid); if(rc) rc.poison = ev.total != null ? ev.total : (rc.poison||0) + 1; fl(boardCardEl(ev.targetUid), '🧫 +1☠', 'poison'); snd('poisonApply'); refresh(ev.targetUid); return; }
  if(ev.type === 'statusFx' && ev.kind === 'brittle'){ const rc = rcOf(ev.targetUid); if(rc) rc.brittle = Math.max(rc.brittle||0, ev.amount||1); fl(boardCardEl(ev.targetUid), TX('ui.float-brittle'), 'debuff'); snd('freezeChime'); refresh(ev.targetUid); return; }
  if(ev.type === 'statusEnd' && ev.status === 'brittle'){ const rc = rcOf(ev.uid); if(rc) rc.brittle = 0; refresh(ev.uid); return; }
  if(ev.type === 'fieldBreak'){ fl(boardCardEl(ev.uid), TX('ui.float-field-break'), 'quick'); snd(SoundKit.fieldSnap ? 'fieldSnap' : 'swipeTone'); return; }
  if(ev.type === 'fieldTick' && ev.field === 'sporeCloud'){ snd('sleepTone'); return; }
  if(ev.type === 'statusFx' && ev.field === 'sporeCloud' && ev.kind === 'sleep'){ try{ sporePuffVfx(boardCardEl(ev.targetUid)); }catch(e){} }
  if(ev.type === 'fieldTick' && ev.field === 'thunderstorm'){ snd('boom'); const bf = document.getElementById('battlefieldEl'); if(bf && !reducedMotion() && fxAtLeast('low')){ bf.classList.remove('erupt-rumble'); void bf.offsetWidth; bf.classList.add('erupt-rumble'); setTimeout(()=> bf.classList.remove('erupt-rumble'), 700); } return; }
  if(ev.type === 'fieldTick' && ev.field === 'tangledRoots'){ snd('curse'); return; }
  if(ev.type === 'fieldTick' && ev.field === 'graspingBriars'){ snd('curse'); return; }
  if(ev.type === 'fieldTick' && ev.field === 'quicksand'){ snd('thud'); return; }
  if(ev.type === 'fieldTick' && ev.field === 'quicksandSink'){ const el = boardCardEl(ev.uid), rc = rcOf(ev.uid); if(rc) rc.hp = 0; fl(el, TX('ui.qs-float'), 'debuff');
    if(el && !reducedMotion()){ el.classList.remove('qs-sink'); void el.offsetWidth; el.classList.add('qs-sink'); } try{ updateCardHpDisplay(ev.uid); }catch(e){} return; }
  if(ev.type === 'statusFx' && ev.kind === 'sunder'){ fl(boardCardEl(ev.targetUid), '🪓', 'debuff'); snd('konk'); return; }
  if(ev.type === 'statusFx' && ev.kind === 'dismantle'){ fl(boardCardEl(ev.attUid), ev.ok ? '🧰✓' : '🧰✗', ev.ok ? 'buff' : 'faded'); return; }
}
function w2SkillVfx(ev){
  if(!ev || !matchState) return; try{ devilPayVfx(ev); }catch(e){}   const m = matchState, F = window.SkillFX;
  const rcOf = u=> m.replayCards && u != null ? m.replayCards[u] : null;
  const fx = lvl=> !!F && !reducedMotion() && fxAtLeast(lvl || 'med');
  const fl = (el, txt, cls)=>{ if(el) try{ floatText(el, txt, cls); }catch(e){} };
  const snd = (k, ...a)=>{ try{ SoundKit[k] && SoundKit[k](...a); }catch(e){} };
  const refresh = u=>{ try{ updateCardStatusDisplay(u); }catch(e){} };
  if(ev.type === 'statusFx'){
    const el = boardCardEl(ev.targetUid), rc = rcOf(ev.targetUid);
    switch(ev.kind){
      case 'thanatosis': fl(el, '😵', 'quick'); if(rc){ rc.hp = 1; rc.playingDead = true; rc.poison = 0; rc.bleed = 0; rc.gpoison = 0; rc.toxin = 0; rc.decay = 0; } try{ updateCardHpDisplay(ev.targetUid); }catch(e){} refresh(ev.targetUid); break;
      case 'thanatosisWake': fl(el, '💪', 'quick'); if(rc){ rc.playingDead = null; if(ev.hp != null) rc.hp = ev.hp; } try{ updateCardHpDisplay(ev.targetUid); }catch(e){} refresh(ev.targetUid); eng36FloatUp(el); break;
      case 'constrict': snd('curse'); fl(el, '🐍 ' + TX('ui.eng36-constrict-name'), 'debuff'); if(rc){ rc.constricted = Math.max(rc.constricted||0, ev.amount||1); rc.bound = Math.max(rc.bound||0, ev.amount||1); } if(el && fx() && !(window.FX && FX.V && FX.V.owns && FX.V.owns(ev))) F.vineBind(el, {strangle: true}); refresh(ev.targetUid); break;
      case 'eng36Resist': fl(el, '🛡️ ' + (((typeof ENG36_STATUS !== 'undefined' && ENG36_STATUS[ev.status]) || {}).icon || ''), 'quick'); break;
      case 'poisonous': snd('poisonApply'); fl(el, `🤢 +${ev.amount}☠`, 'poison'); if(rc) rc.poison = ev.total || ((rc.poison||0) + (ev.amount||0)); refresh(ev.targetUid); break;
      case 'venom': snd('poisonApply'); fl(el, `🦂 +${ev.amount}☠`, 'poison'); if(rc) rc.poison = (rc.poison||0) + (ev.amount||0); if(el && fx()) F.venomBite(el); refresh(ev.targetUid); break;
      case 'toxin': snd('poisonApply'); fl(el, `☣️ +${ev.amount}`, 'poison'); if(rc) rc.toxin = ev.total || ((rc.toxin||0) + (ev.amount||0)); if(el && fx()) F.toxinMark(el); refresh(ev.targetUid); break;
      case 'weaken': snd('weakenTone'); fl(el, `🪓 −${ev.amount}⚔`, 'debuff'); if(rc && rc.atk != null) rc.atk = Math.max(0, rc.atk - (ev.amount||0)); if(el && fx('low')) F.weakenDrain(el); try{ updateCardAtkDisplay(ev.targetUid); }catch(e){} break;
      case 'wilting': snd('wiltTone'); fl(el, `🥀 −${ev.amount}⚔`, 'debuff'); if(rc && rc.atk != null) rc.atk = Math.max(0, rc.atk - (ev.amount||0)); if(el && fx()) F.wilt(el); try{ updateCardAtkDisplay(ev.targetUid); }catch(e){} break;
      case 'wound': snd('scarMark'); fl(el, '🩹 ' + TX('ui.skn-wound'), 'debuff'); if(rc) rc.wound = Math.max(rc.wound||0, ev.amount||1); refresh(ev.targetUid); break;
      case 'tangled': snd('curse'); fl(el, '🌿 ' + TX('ui.eng9-tangled-name'), 'debuff'); if(rc) rc.tangled = Math.max(rc.tangled||0, ev.amount||1); if(el && fx()) F.vineBind(el, {}); break;
      case 'bound': snd('curse'); fl(el, ev.strangle ? '🪢 Strangled' : '🪢 Bound', 'debuff'); if(rc) rc.bound = Math.max(rc.bound||0, ev.amount||1); if(el && fx()) F.vineBind(el, {strangle: !!ev.strangle}); refresh(ev.targetUid); break;
      case 'cure': snd('cleanseTone'); fl(el, `💊 Cured ${ev.amount}`, 'heal'); if(rc){ rc.poison = Math.max(0, (rc.poison||0) - (ev.poison||0)); rc.bleed = Math.max(0, (rc.bleed||0) - (ev.bleed||0)); if(ev.wound) rc.wound = 0; } if(el && fx()) F.cure(el); refresh(ev.targetUid); break;
      case 'taunted': { const t = boardCardEl(ev.attUid), a = boardCardEl(ev.targetUid); fl(t, '📢 Taunt!', 'quick'); snd('tauntTone'); if(t && fx()) F.tauntCall(t, a); break; }
      case 'fireHitReady': fl(boardCardEl(ev.attUid), `🔥 +${ev.amount||0}`, 'buff'); break;
      case 'sequester': { snd('swipeTone'); fl(boardCardEl(ev.targetUid), '🫳 −' + (ev.skills||[]).length, 'debuff'); fl(boardCardEl(ev.attUid), '🫳 +' + (ev.skills||[]).length, 'buff'); break; }
      case 'sequesterEnd': case 'sequesterBack': fl(boardCardEl(ev.targetUid), '↩️', 'quick'); break;
      case 'reachAim': { const a = boardCardEl(ev.attUid); fl(a, TX('ui.eng37-reach-fl'), 'quick'); break; }
    }
    return;
  }
  switch(ev.type){
    case 'triggerCapped': fl(boardCardEl(ev.uid), '🔁⛔', 'quick'); break;
    case 'toxinTick': { const el = boardCardEl(ev.uid), rc = rcOf(ev.uid); if(rc) rc.hp = Math.max(0, rc.hp - (ev.dmg||0)); m.lastHurtBy = m.lastHurtBy || {}; m.lastHurtBy[ev.uid] = 'poison';
      snd('bubble'); try{ dnFloat(el, ev.dmg, {type:'poison', mods: ev.mods, cls:'poison-tick'}); }catch(e){}   if(el){ try{ shakeEl(el); tintPulse(el, 'poison-tint-pulse'); }catch(e){} } try{ updateCardHpDisplay(ev.uid); }catch(e){} break; }
    case 'strangleTick': { const el = boardCardEl(ev.uid), rc = rcOf(ev.uid); snd('strangleTone'); if(rc) rc.hp = Math.max(0, rc.hp - (ev.dmg||0));
      try{ dnFloat(el, ev.dmg, {type:'strangle', mods: ev.mods}); }catch(e){} if(el && fx()) F.squeeze(el);   try{ updateCardHpDisplay(ev.uid); }catch(e){} break; }
    case 'hazardSet': if(ev.hidden && tiles1Hidden(ev.bySide === 'B' ? 2 : 1)) break;   snd(ev.kind === 'trap' ? 'swipeTone' : 'burnAway'); vis5HzArm(ev); let ui9Snapped = false; if(ev.kind === 'trap'){ ui9TrapLaid(ev); if(fx('low')){ let c0 = w2CellEl(ev.pid, ev.slot); if(!c0){ const mk = document.querySelector('#battlefieldEl .w2-hazard-mark.trap'); c0 = mk && mk.parentElement; } if(c0) ui9Snapped = !!ui9TrapSnap(c0); } }   w2Later(480, ()=>{ const c = w2CellEl(ev.pid, ev.slot); if(c && fx('low')){ F.trapSet(c, {kind: ev.kind}); if(ev.kind === 'trap' && !ui9Snapped) ui9TrapSnap(c); } }); break;
    case 'hazardSprung': w2Later(560, ()=> vis5HzSprung(ev)); break;
    case 'poisonGas': { const els = (ev.hits||[]).map(u=>{ const rc = rcOf(u); if(rc) rc.poison = (rc.poison||0) + (ev.n||0); return boardCardEl(u); }).filter(Boolean);
      w2Later(m.replayRows ? 0 : 420, ()=>{ const now = (ev.hits||[]).map(u=> boardCardEl(u)).filter(Boolean); now.forEach(el=> fl(el, `+${ev.n}☠`, 'poison')); if(fx()) F.gasCloud(now); (ev.hits||[]).forEach(refresh); snd('poisonApply'); }); void els; break; }
    case 'absoluteZero': w2Later(m.replayRows ? 0 : 420, ()=>{ const now = (ev.hits||[]).map(u=> boardCardEl(u)).filter(Boolean); if(fx()) F.absoluteZero(document.getElementById('battlefieldEl'), now); snd('iceShatter'); }); break;
    case 'nova': { const src = boardCardEl(ev.uid), els = (ev.hits||[]).map(u=> boardCardEl(u)).filter(Boolean); snd('curse'); if(fx()) F.nova(src, els); break; }
    case 'spawn': if(ev.kind === 'crystal'){ const u = ev.placements && ev.placements[0] && ev.placements[0].uid; w2Later(380, ()=>{ const el = boardCardEl(u); if(el && fx()) F.crystalForm(el); }); }
      if(ev.kind === 'relic'){ const u = ev.placements && ev.placements[0] && ev.placements[0].uid; w2Later(380, ()=>{ const el = boardCardEl(u); if(el) fl(el, '🏺', 'quick'); }); } break;
    case 'evaded': if(ev.reason === 'invisible'){ const el = boardCardEl(ev.targetUid); fl(el, '🫥 Unseen', 'quick'); } break;
    case 'statusEnd': if(['invisible', 'invincible', 'bound', 'asleep'].includes(ev.status)){ const rc = rcOf(ev.uid); if(rc){ rc[ev.status] = 0; } refresh(ev.uid);
        if(ev.status === 'invisible' && ev.attacked){ const el = boardCardEl(ev.uid); if(el && fx()) F.unveil(el); } } break;
    case 'hit': { const rc = rcOf(ev.targetUid); if(rc && rc.invincible > 0 && !(ev.dmg > 0)){ const el = boardCardEl(ev.targetUid); fl(el, '🌟 Invincible', 'quick'); if(el && fx()) F.invincibleBlock(el); } break; }
  }
}
function s17LogText(ev, nm){
  if(ev.type === 'reflectShot') return {cls:'', text: ev.fireball ? `🪞 ${nm(ev.defId)} reflects the fireball back!` : ev.castle ? `🪞 ${nm(ev.defId)} reflects the shot into the bramble!` : `🪞 ${nm(ev.defId)} reflects the shot at ${nm(ev.targetDefId)}!`};
  if(ev.type === 'bloodlustLeap') return {cls:'', text:`🩸 ${nm(ev.defId)} smells blood and leaps ${ev.to > ev.from ? 'right' : 'left'} to face ${nm(ev.targetDefId)}!`};
  if(ev.type === 'sentry') return {cls:'', text:`🗼 ${nm(ev.defId)} is on watch: it strikes ${nm(ev.targetDefId)} as it comes in.`};
  if(ev.type === 'vanguard') return {cls:'', text:`🎖️ Vanguard: ${nm(ev.defId)} moves to the front of ${ev.side === 'A' ? 'your' : "the enemy's"} hand${ev.discardDefId ? ` (${nm(ev.discardDefId)} is discarded)` : ''}.`};
  if(ev.type === 'statusFx'){
    if(ev.kind === 'pinDown') return {cls:'', text:'📌 ' + TX('ui.e14-log-pinned', {att: nm(ev.attDefId), name: nm(ev.targetDefId)})};
    if(ev.kind === 'lasso') return {cls:'', text:'➰ ' + TX('ui.eng15-log-lassoed', {att: nm(ev.attDefId), name: nm(ev.targetDefId)})};
    if(ev.kind === 'webbed') return {cls:'', text:`🕸️ ${nm(ev.attDefId)} webs ${nm(ev.targetDefId)}: it can't dodge or move for ${ev.amount} round${ev.amount === 1 ? '' : 's'}.`};
    if(ev.kind === 'carrion') return {cls:'heal', text:`🦴 ${nm(ev.attDefId)} feeds on the fallen: +${ev.amount}.`};
    if(ev.kind === 'vanguard') return {cls:'', text:`🎖️ ${nm(ev.attDefId)} leads the way as the first card played: +${ev.amount}/+${ev.amount}.`};
  }
  if(ev.type === 'statusEnd' && ev.status === 'webbed') return {cls:'', text:`🕸️ ${nm(ev.defId)} breaks free of the web.`};
  if(ev.type === 'statusEnd' && ev.status === 'pinDown') return {cls:'', text:'📌 ' + TX('ui.e14-log-pinned-end', {name: nm(ev.defId)})};
  if(ev.type === 'statusEnd' && ev.status === 'lassoed') return {cls:'', text:'➰ ' + TX('ui.eng15-log-lassoed-end', {name: nm(ev.defId)})};
  return null;
}
function devilPayVfx(ev){
  if(ev && matchState && ['amore', 'amoreBroken', 'lumberBurn', 'fireHit'].includes(ev.type)) return skills2Vfx(ev);
  if(!ev || !matchState || (ev.type !== 'penance' && ev.type !== 'bloodTithe' && ev.type !== 'ambush')) return;
  const snd = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} };
  if(ev.type === 'ambush') return;
  w2Later(ev.type === 'bloodTithe' && !ev.castle ? 520 : 480, ()=>{
    const el = (ev.type === 'bloodTithe' && !ev.castle) ? boardCardEl(ev.targetUid) : hqTileEl(ev.side);
    if(!el) return; snd('curse'); devilPulse(el);
    try{ dnFloat(el, ev.dmg, {mods: ev.mods}); }catch(e){}
    if(ev.type === 'bloodTithe' && !ev.castle) try{ updateCardHpDisplay(ev.targetUid); }catch(e){}
    else try{ updateHqHpDisplay(ev.side); }catch(e){}
  });
}
function fxBatchVfx(ev){
  const FX = window.FX; if(!FX || !ev) return;
  if(ev.type === 'powder' && (reducedMotion() || fxLevel() === 'none')){ try{ if(FX.H && FX.H.powder1Event) FX.H.powder1Event(ev, fxEnv()); }catch(e){} return; }
  if(reducedMotion() && fxLevel() !== 'none' && FX.V && FX.V.rmEvent){ try{ FX.V.rmEvent(ev, fxEnv()); }catch(e){} }
  if((reducedMotion() && ev.type !== 'raidSmack') || fxLevel() === 'none') return;
  let env = null;
  FX_BATCHES.forEach(k=>{ const M = FX[k]; if(!M || typeof M.onEvent !== 'function') return;
    try{ M.onEvent(ev, env || (env = fxEnv())); }catch(e){ if(window.__fxDebug) console.warn('FX.' + k + '.onEvent', e); } });
}
function en2Local(el){ const s = (el && el.closest && el.closest('#battlefieldInner') && typeof battlefieldScale === 'number' && battlefieldScale > 0) ? bfEffScale() : 1; return s; }
function en2Ctr(el){ const r = el.getBoundingClientRect(); return {x:r.left + r.width/2, y:r.top + r.height/2, w:r.width, h:r.height}; }
function en3PatchGuardPull(){ try{ if(!(window.FX && FX.A && FX.A.guardPull) || FX.A.__en3) return; FX.A.__en3 = true;
  FX.A.guardPull = function(att, guard){ if(!guard || !hasGsap() || reducedMotion()) return Promise.resolve();
    const b = en2Ctr(guard), a = att ? en2Ctr(att) : {x:b.x, y:b.y - 140}, fy = b.y + (a.y < b.y ? -1 : 1) * b.h * .42, sh = en2Layer('🛡️', 'en3-guard-shield');
    gsap.set(sh, {x:b.x - b.w*.9, y:fy, xPercent:-50, yPercent:-50, opacity:0, rotation:-30});
    gsap.timeline({onComplete:()=> sh.remove()}).to(sh, {x:b.x, opacity:1, rotation:0, duration:.22, ease:'back.out(1.8)'}).add(()=> en2Ring(b.x, fy, 64)).to(sh, {opacity:0, y:'+=6', duration:.3, delay:.35});
    return new Promise(r=> setTimeout(r, 900)); }; }catch(e){} }
function en4GreaterPoisonTickVfx(ev){
  const m = matchState, rc = m.replayCards && m.replayCards[ev.uid]; if(rc) rc.hp = Math.max(0, rc.hp - (ev.dmg||0)); m.lastHurtBy = m.lastHurtBy || {}; m.lastHurtBy[ev.uid] = 'poison';
  const el = boardCardEl(ev.uid); try{ SoundKit.bubble(); }catch(e){}
  if(el){ try{ shakeEl(el); tintPulse(el, 'en4-gp-pulse'); dnFloat(el, ev.dmg, {type:'poison', mods: ev.mods, cls:'poison-tick'}); }catch(e){} }
  try{ updateCardHpDisplay(ev.uid); }catch(e){}
  if(ev.decay){ const u = ev.uid; setTimeout(()=>{ const rc2 = m.replayCards && m.replayCards[u]; if(rc2) rc2.gpoison = Math.max(0, (rc2.gpoison||0) - 1); const e2 = boardCardEl(u);
    if(e2) try{ floatText(e2, '💀−1', 'faded'); }catch(e){} try{ updateCardStatusDisplay(u); }catch(e){} }, EN3_STACK_DROP_MS()); }
}
function fx1206Squash(pip, sp){ if(pip && pip.animate) try{ pip.animate([{scale:'1'}, {scale:'1.6 .7', offset:.22}, {scale:'.8 1.35', offset:.48}, {scale:'1.15 .92', offset:.74}, {scale:'1'}], {duration:440/(sp || 1), easing:'cubic-bezier(.5,1.75,.75,1.25)'}); }catch(e){} }
function cd1Vignette(ms, side){
  const v = document.createElement('div'); v.className = 'cd1-vignette'; v.setAttribute('aria-hidden', 'true'); v.innerHTML = '<i class="cd1-bar"></i><i class="cd1-bar is-low"></i>'; document.body.appendChild(v);
  const T = ms + 250, hold = (a, b)=> [a, Object.assign({}, b, {offset:.2}), Object.assign({}, b, {offset:.72}), a];
  const out = [v.animate([{opacity:0}, {opacity:1, offset:.15}, {opacity:1, offset:.7}, {opacity:0}], {duration:T, easing:'ease-out'})];
  v.querySelectorAll('.cd1-bar').forEach((b, i)=> out.push(b.animate(hold({translate:`0 ${i ? 100 : -100}%`}, {translate:'0 0'}), {duration:T, easing:'ease-in-out'})));
  out[0].onfinish = out[0].oncancel = ()=> v.remove(); setTimeout(()=> v.remove(), ms + 2000);
  const inner = document.getElementById('battlefieldInner'); if(!inner || !inner.animate) return out;
  const s = CD1_SLOW.push, dy = side === 'A' ? -(s - 1)*inner.getBoundingClientRect().height : 0;
  out.push(inner.animate(hold({scale:'1', translate:'0px 0px'}, {scale:String(s), translate:`0px ${dy.toFixed(1)}px`}), {duration:T, easing:'ease-in-out'}));
  return out;
}
function cd1MudSplat(el){
  if(!el || !vfx7Draws()) return 0; const n = fxAtLeast('high') ? 6 : 4;
  vfx7Later(el, r=>{ const x = r.left + r.width/2, y = r.bottom - r.height*.06, sp = vfx7Speed(), z = Math.max(.8, r.width/100), S = v=> `scale(${v}, ${(v*.34).toFixed(2)})`;
    fx1206Node('fx1206-ring', x, y, [{transform:S(.3), opacity:0}, {transform:S(1), opacity:.95, offset:.18}, {transform:S(2.4), opacity:0}], 420/sp, 0).style.setProperty('--c', '#7a5230');
    for(let i = 0; i < n; i++){ const a = Math.PI*(1.1 + .8*i/(n - 1)), d = (24 + 10*(i % 2))*z, dx = Math.cos(a)*d, dy = Math.sin(a)*d*.7;
      fx1206Node('cd1-mud', x, y - 4, [{transform:'translate(0px, 0px) scale(.4)', opacity:0}, {transform:`translate(${(dx*.6).toFixed(1)}px, ${(dy - 10*z).toFixed(1)}px) scale(1)`, opacity:1, offset:.4},
        {transform:`translate(${dx.toFixed(1)}px, ${(dy*.3 + 6).toFixed(1)}px) scale(.7, .45)`, opacity:0}], 480/sp, 20*i/sp, '', 'cubic-bezier(.3,.6,.5,1)'); } });
  return n;
}
function vfxcLook(id, el, el2){
  const L = VFXC_LOOKS[id]; if(!L || !el || !vfx7Draws()) return 0;
  const now = performance.now(), q = vfxcAt.a; while(q.length && now - q[0] > 400) q.shift(); if(q.length >= 6) return 0; q.push(now);
  vfx7Later(el, r=>{ const t = el2 && ((el2.querySelector && el2.querySelector('.card-tile')) || el2), r2 = t && t.getBoundingClientRect(); L(r, r2 && r2.width ? r2 : null, vfx7Speed(), vfxcK); });
  return 1;
}
function vfxdKind(defId){
  if(vfxdKinds.has(defId)) return vfxdKinds.get(defId);
  const d = vfxcDef(defId) || {}, s = d.species || [], a = d.archetypes || [], any = l=> l.some(x=> a.includes(x));
  const k = !s.length ? null : s.includes('Reptile') && a.includes('Desert') && !any(['Snake', 'Turtle']) ? 'lizard' : s.includes('Reptile') && any(['Swamp', 'Mangrove']) ? 'swamp'
    : s.includes('Bird') ? (any(['Mountain', 'Coastal', 'Ocean', 'Eagle', 'Vulture']) ? 'bird' : null) : any(['Ocean', 'Coral Reef']) ? 'sea' : null;
  vfxdKinds.set(defId, k); return k;
}
function vfxdOre(ev){
  const m = matchState; if(!m) return 0; const st = m._vfxd || (m._vfxd = {next:new Map(), ore:new Map()}); let n = 0;
  document.querySelectorAll((trSideMine(ev.side) ? '#rowMine' : '#rowEnemy') + ' .board-card[data-uid]').forEach(c=>{ if(!((vfxcDef(c.getAttribute('data-defid')) || {}).effects || {}).heavyMetal) return;
    const u = c.getAttribute('data-uid'), k = Math.min(5, (st.ore.get(u) || 0) + 1); st.ore.set(u, k); n += vfxdGlints(c, k); });
  return n;
}
function av1CinePlan(m, name){
  if(!av1CineFight(m) || !name || !BramblewoodCinematic[name] || (m._av1Played && m._av1Played.has(name)) || fxLevel() === 'none') return null;
  const sp = m.speedMult || 1; if(sp > 2) return null;
  return sp > 1 || av1CineSeen().has(name) ? 'cut' : 'full';
}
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
function renderSimPools(){
  ['A','B'].forEach(side=>{
    const defs = getCardDefs();
    document.getElementById('deckList'+side).innerHTML = Object.entries(simDecks[side]).filter(([id,n])=>n>0 && defs[id]).map(([id,n])=>
      `<span class="dchip" data-side="${side}" data-defid="${id}">${defs[id].icon} ${defs[id].name} ×${n}</span>`).join('') || '<span class="empty-hint">Empty</span>';
    document.getElementById('count'+side).textContent = `${deckTotal(simDecks[side])} cards`;
    const filterEl = document.getElementById('poolFilter'+side);
    const q = (filterEl?filterEl.value:simFilter[side]||'').toLowerCase();
    const ids = getDraftableIds().filter(id=> !q || defs[id].name.toLowerCase().includes(q)).sort((a,b)=>defs[a].cost-defs[b].cost||defs[a].name.localeCompare(defs[b].name));
    document.getElementById('pool'+side).innerHTML = ids.map(id=>cardTileHTML(defs[id])).join('');
    document.querySelectorAll(`#deckList${side} .dchip`).forEach(el=> el.addEventListener('click', (e)=>{ const id=el.getAttribute('data-defid'); deckCardClick(e, id, simDecks[side], `#pool${side}`, `#deckList${side}`, ()=>{ renderSimPools(); }); }));
    document.querySelectorAll(`#pool${side} .card-tile`).forEach(el=> el.addEventListener('click', (e)=>{ const id=el.getAttribute('data-defid'); deckCardClick(e, id, simDecks[side], `#pool${side}`, `#deckList${side}`, ()=>{ renderSimPools(); }); }));
    if(filterEl) filterEl.addEventListener('input', ()=>{ simFilter[side]=filterEl.value; renderSimPools(); });
  });
  updateSimDeckSummary();
}
async function buildWorkerBlobURL(){
  const src = (await window.__bwEngineText()) + `
self.onmessage = function(e){
  const msg = e.data;
  if(msg.type !== 'run') return;
  const {n, deckA, deckB, seed, cardDefs} = msg;
  const rnd = mulberry32(seed >>> 0);
  const wins = {0:0, 1:0, 2:0};
  let totalRounds = 0;
  const aggregate = {};
  const CHUNK = 1500;
  let i = 0;
  function ensureAgg(key, side, defId){
    if(!aggregate[key]) aggregate[key] = {side, defId, drawn:0, played:0, dealt:0, taken:0, faceDamage:0, kills:0, deaths:0, lumberGenerated:0, graceGenerated:0, poisonApplied:0, spawnedTokens:0, thornsDealt:0, exiled:0, gamesWithPlay:0, gamesWonWithPlay:0};
    return aggregate[key];
  }
  while(i < n){
    const end = Math.min(n, i + CHUNK);
    for(; i < end; i++){
      const r = simulateOneMatch(cardDefs, deckA, deckB, {rnd});
      wins[r.winner]++;
      totalRounds += r.rounds;
      for(const key in r.stats){
        const s = r.stats[key];
        const agg = ensureAgg(key, s.side, s.defId);
        agg.drawn+=s.drawn; agg.played+=s.played; agg.dealt+=s.dealt; agg.taken+=s.taken;
        agg.faceDamage+=s.faceDamage; agg.kills+=s.kills; agg.deaths+=s.deaths;
        agg.lumberGenerated+=s.lumberGenerated; agg.graceGenerated+=s.graceGenerated||0; agg.poisonApplied+=s.poisonApplied;
        agg.spawnedTokens+=s.spawnedTokens; agg.thornsDealt+=s.thornsDealt||0; agg.exiled+=s.exiled||0;
        if(s.played > 0){
          agg.gamesWithPlay += 1;
          const sidePlayerId = s.side==='A' ? 1 : 2;
          if(r.winner === sidePlayerId) agg.gamesWonWithPlay += 1;
        }
      }
    }
    self.postMessage({type:'progress', done:i});
  }
  self.postMessage({type:'done', wins, totalRounds, aggregate});
};`;
  const blob = new Blob([src], {type:'application/javascript'});
  return URL.createObjectURL(blob);
}
function simResultsRowHTML(r){
  return `<tr><td>${r.icon} ${r.name}</td><td>${r.side}</td><td>${r.drawn}</td><td>${r.played}</td><td>${r.dealt}</td><td>${r.taken}</td><td>${r.faceDamage}</td><td>${r.kills}</td><td>${r.deaths}</td><td>${r.lumberGenerated}</td><td>${r.graceGenerated}</td><td>${r.exiled}</td><td>${statSpan((r.winWhenPlayed*100).toFixed(1)+'%', statColorClassForWinPct(r.winWhenPlayed))}</td><td>${statSpan((r.influence*100).toFixed(1)+'%', statColorClassForInfluence(r.influence))}</td></tr>`;
}
function forgeCopyTreatment(c){
  const parts = [];
  if(c && c.shiny) parts.push('✦ ' + TX('ui.nf-copy-shiny'));
  if(c && c.foil){ let st = null; try{ st = REFINE_LADDER[copyRefineRank(c)] || REFINE_LADDER[1]; }catch(e){} parts.push('✨ ' + _t((st && st.label) || 'Foil')); }
  if(c && c.skin) parts.push('🎨 ' + TX('ui.ux-copy-alt-art'));
  { let g = null; try{ g = c && c.uid && typeof socketGemByUid === 'function' ? socketGemByUid(c.uid) : null; }catch(e){} const k = g && socketKind(g); if(k) parts.push(k.icon + ' ' + TX('ui.h1-gem-' + k.id)); }
  return parts.length ? parts.join(' · ') : TX('ui.nf-copy-plain');
}
function forgeAnvilCopyUid(id){
  const a = myCardCopies[id] || []; let c = null;
  try{ c = forgeMode === 'refine' ? a[forgeRefineIdx(id)] : copyByUid(id, forgeUid(id)); }catch(e){ c = null; }
  return c ? c.uid : null;
}
function fgTagHTML(icon, count, rarity, name, extra, show){ return `<span class="fg-tag${extra || ''}" style="--band:${rarityDef(rarity || 'common').color}" title="${escapeAttr(name)}" aria-label="${escapeAttr(name + ' ' + count)}"><i aria-hidden="true">${icon}</i>${show ? `<span>${escapeHtml(name)}</span>` : ''}<b>${count}</b></span>`; }
function visibleSmithIdx(){ return SMITH_RECIPES.map((r, i)=> smithRecipeVisible(r) ? i : -1).filter(i=> i >= 0); }
function fuseAnvilHTML(id, sel){
  const d = getCardDefs()[id], one = fusePreview(id, 1), all = fusePreview(id, null);
  if(!d || !one) return `<div class="forge-anvil-empty"><p>${escapeHtml(TX('ui.fg-fuse-pick'))}</p></div>`;
  const a = myCardCopies[id] || [], best = a[bestCopyIdx(id)] || {}, spareIdx = copySpareIdx(id);
  const showDef = forgeCopyDef(id, sel) || sel, cls = [copyFinishClass(d, best), best.shiny ? 'is-shiny' : ''].filter(Boolean).join(' ');
  const pile = spareIdx.slice(0, 5).map((i, k)=> `<span class="fg-fuse-chip" style="--k:${k}">${cardTileHTML(showDef, {inPlay:true})}</span>`).join('');
  const row = (label, p, btn)=> `<div class="fg-fuse-row"><b class="fg-fr-k">${escapeHtml(label)}</b><span class="fg-fr-cr">${escapeHtml(TX('ui.fg-fuse-credit', {from: fuseCreditText(p.creditNow), to: fuseCreditText(p.creditAfter)}))}</span><span class="fg-fr-reach">${escapeHtml(fuseReachText(p))}</span>${btn}</div>`;
  return `
    <div class="anvil-stage fg-fuse-stage" id="anvilStage">
      <div class="forge-glow" aria-hidden="true"></div>
      <div class="fg-fuse-pile" aria-hidden="true">${pile}${one.spares > 5 ? `<b class="fg-fuse-more">+${one.spares - 5}</b>` : ''}</div>
      ${one.spares ? '<span class="fg-fuse-arrow" aria-hidden="true">➜</span>' : ''}
      <div class="forge-preview-wrap">${cardTileHTML(showDef, {size:'full', extraClass:'forge-preview ' + cls})}</div>
    </div>
    <h3 class="forge-name">${escapeHtml(sel.name)}</h3>
    ${forgeCopyPickerHTML(id)}
    <div class="fg-fuse-counts"><span class="fg-chip">🧩 ${escapeHtml(TX('ui.fg-fuse-spares', {n: one.spares}))}</span><span class="fg-chip ${all.extras ? 'is-extra' : ''}">${escapeHtml(TX('ui.fg-fuse-extras', {n: all.extras, cap: all.cap}))}</span></div>
    <div class="fg-fuse-result" aria-live="polite">
      <div class="fg-fuse-head">${escapeHtml(TX('ui.fg-fuse-result'))}<small>${escapeHtml(TX('ui.fg-fuse-keeps', {level: one.level, look: forgeCopyTreatment(best)}))}</small></div>
      ${one.spares ? row(TX('ui.fg-fuse-one'), one, `<button type="button" class="btn primary small forge-act" id="fgFuseOneBtn">🧩 ${escapeHtml(TX('ui.fg-fuse-one'))} <small>+✨${one.per.dust}</small></button>`) : ''}
      ${all.extras ? row(TX('ui.fg-fuse-all-card', {n: all.extras}), all, `<button type="button" class="btn small forge-act" id="fgFuseAllBtn">🧩 ${escapeHtml(TX('ui.fg-fuse-all-card', {n: all.extras}))} <small>+✨${all.per.dust * all.extras}</small></button>`) : ''}
    </div>
    ${!one.spares ? `<p class="forge-note">${escapeHtml(isFactionPoolDef(d) ? TX('ui.fx2-limited')   : TX('ui.fg-fuse-no-spare'))}</p>` : !all.extras ? `<p class="forge-note">${escapeHtml(TX('ui.fg-fuse-all-none', {cap: all.cap}))}</p>` : ''}
    ${(one.creditNow.dust || one.creditNow.gold) ? `<p class="forge-note">🧩 ${escapeHtml(TX('ui.fg-card-credit', {dust: one.creditNow.dust, gold: one.creditNow.gold}))}</p>` : ''}`;
}
function wireForgeRaid(root){
  root.querySelectorAll('[data-rc-raidpick]').forEach(b=> b.addEventListener('click', ()=>{ if(forgeBusy) return; forgeRaidPick = {raid: b.dataset.rcRaidpick, id: null}; renderForge(); }));
  root.querySelectorAll('[data-rc-pick]').forEach(b=> b.addEventListener('click', ()=>{ if(forgeBusy) return; const S = forgeRaidState(); forgeRaidPick = {raid: S && S.raid.id, id: b.dataset.rcPick}; try{ SoundKit.gadget && SoundKit.gadget(); }catch(e){} renderForge(); }));
  wireRaidViewer(root.querySelector('#raidViewer'));
  root.querySelectorAll('[data-rc-craft]').forEach(b=> b.addEventListener('click', async ()=>{
    if(forgeBusy) return;
    const raid = allRaidDefs().find(r=> r.id === b.dataset.rcRaid), id = b.dataset.rcCraft, d = getCardDefs()[id];
    const v = craftRaidCard(b.dataset.rcRaid, id);
    if(!v){ denyShake(b);
      if(raid && d){ const short = RaidM.raidRecipeShort(myCurrencies, raid.id, raidRecipeOf(raid, id)).map(x=> `${x.kind === 'shards' ? raidShardIcon(raid) : x.kind === 'dust' ? '✨' : '🍁'} ${x.need - x.have}`).join(' ');
        if(short) showToast(TX('toast.rc-cant-afford', {name: d.name, short}), 'error'); }
      return; }
    forgeBusy = true; b.disabled = true;
    const viewer = document.getElementById('raidViewer'); let centred = false;
    try{ centred = await forgeCentreStage(()=> raidCraftAnimation(viewer, raid), {el: viewer, burst: {kind: 'levelUp', text: TX('ui.fg-raid-burst')}, hold: 650}); }catch(e){}
    forgeBusy = false; renderForge(); if(!centred) try{ SoundKit.clang && SoundKit.clang(); }catch(e){}
    showToast(TX('toast.rc-crafted', {name: d.name, level: v.level}), 'ok');
  }));
}
function forgeSmithAnimation(beforeHTML, afterHTML, heavy){
  return new Promise(resolve=>{
    const stage = document.getElementById('anvilStage');
    const mountEl = stage && stage.querySelector('.forge-preview-wrap');
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(!stage || !mountEl || reduce || !hasGsap()){ resolve(); return; }
    const card = mountEl.querySelector('.card-tile'), hammer = stage.querySelector('.forge-hammer');
    stage.classList.add('is-hot');
    setTimeout(()=>{ stage.classList.remove('is-hot', 'is-quench'); resolve(); }, 5000);
    const sparks = ()=>{
      for(let k=0;k<10;k++){
        const sp = document.createElement('span'); sp.className = 'forge-spark'; stage.appendChild(sp);
        const ang = -Math.PI*(0.1 + Math.random()*0.8), d = 40 + Math.random()*70;
        gsap.fromTo(sp, {x:0, y:0, opacity:1, scale:1}, {x:Math.cos(ang)*d*(Math.random()<.5?-1:1), y:Math.sin(ang)*d, opacity:0, scale:.3, duration:.45+Math.random()*.3, ease:'power2.out', onComplete:()=> sp.remove()});
      }
    };
    const tl = gsap.timeline();
    tl.set(hammer, {opacity:1, rotation:-55, y:-30, x:40});
    const strikes = heavy ? 4 : 3;
    for(let k=0;k<strikes;k++){
      tl.to(hammer, {rotation:-55, y:-34, duration:.16, ease:'power2.out'})
        .to(hammer, {rotation:10, y:6, duration:.09, ease:'power3.in', onComplete:()=>{ try{ SoundKit.clang(); }catch(e){} sparks(); }})
        .to(card, {scaleY:.93, scaleX:1.04, duration:.05, yoyo:true, repeat:1, ease:'power1.out'}, '<');
    }
    tl.to(hammer, {opacity:0, y:-50, duration:.2})
      .add(()=>{
        stage.classList.remove('is-hot'); stage.classList.add('is-quench');
        for(let k=0;k<6;k++){ const st = document.createElement('span'); st.className = 'forge-steam'; stage.appendChild(st);
          gsap.fromTo(st, {x:(Math.random()-0.5)*80, y:0, opacity:.7, scale:.5}, {y:-90-Math.random()*40, opacity:0, scale:1.6, duration:1+Math.random()*.4, ease:'power1.out', onComplete:()=> st.remove()}); }
        try{ SoundKit.coin && SoundKit.coin(); }catch(e){}
      })
      .add(()=>{
        const flip = flipRevealCard(mountEl, {frontHTML: beforeHTML, backHTML: afterHTML, onFlipped: ()=>{ const c = mountEl.querySelector('.forge-preview'); if(c) starFallVfx.celebrate(c, heavy ? 3+Math.floor(Math.random()*5) : 1+Math.floor(Math.random()*4)); }});
        if(flip) flip.reveal();
        setTimeout(()=>{ stage.classList.remove('is-quench'); resolve(); }, 760);
      }, '+=0.15');
  });
}
function cobbleWhyNot(L, id, uid){
  if(levelGateNeed((L||0) + 1)) return cobbleSay('gate');
  if(forgeTierFor(id, (L||0) + 1)) return cobbleSay('tier');
  const c = levelUpCost(L, id, uid);
  if((myCurrencies.dust||0) < c.dust) return cobbleSay('dust');
  if((myCurrencies.gold||0) < c.gold) return cobbleSay('gold');
  if(Object.entries(c.mats||{}).some(([m, n])=> ownedCount(m) < n)) return cobbleSay('mats');
}
function homeRibbonHTML(nf){
  const art = nf.map.id && (MAP_ART_ALIAS[nf.map.id] || nf.map.id), bg = MAP_ART_IDS.has(art) ? `style="background-image:url('${escapeAttr(artUrl('maps/' + art))}')"` : '';
  return `<section class="hv2-ribbon" ${bg} aria-label="${escapeAttr(nf.map.name || '')}"><ol class="hv2-stops">${nf.stops.map((n, i)=> `<li class="hv2-stop${i === 0 ? ' is-next' : ''}${n.hidden ? ' is-hidden' : ''}"${i === 0 ? ' aria-current="step"' : ''}><span class="hv2-dot" aria-hidden="true">${n.hidden ? '?' : escapeHtml(n.icon || '⚔️')}</span>${n.hidden ? '' : `<b>${escapeHtml(n.name || '')}</b>`}</li>`).join('')}</ol></section>`;
}
function homeV2HTML(o){
  const nf = homeNextFight(), places = [], add = (tab, art, ico, label)=>{ if(tabOpen(tab)) places.push({tab, art, ico, label}); };
  if(o.arenaHome) places.push({id: 'homeArenaBtn', art: 'arena', ico: '🏟️', label: _t('Arena')});
  if(o.raidHome || o.dgHome) places.push({id: 'homeRaidBtn', art: o.raidHome ? 'raid' : 'dungeon', ico: '🐲', label: o.drLabel});
  if(nav3Layout() === 'C' && tabOpen('forge')) places.push({id: 'homeForgeBtn', art: 'forge', ico: '🔨', label: _t('Forge')});
  add('deck', 'camp', '⛺', _t('Camp')); add('shop', 'shop', '🛒', _t(merchantsUnlocked().length >= 2 ? 'Shops' : 'Shop')); add('codex', 'codex', '📖', _t('Codex'));
  const cont = `<section class="hv2-sheet"><button type="button" class="btn primary hv2-fight home-play home-tile" id="homeRejoinBtn"><span>${escapeHtml(_t('Continue'))} ▶️</span><small>${escapeHtml(o.rejoin || '')}</small></button></section>`;
  const play = o.rejoin ? cont : nf ? fightSheetHTML(nf.map, nf.node)
    : `<section class="hv2-sheet"><button type="button" class="btn primary hv2-fight home-play home-tile" data-hometab="play"><span>${escapeHtml(_t('Play'))} ⚔️</span></button></section>`;
  return `<div class="hv2">${nf ? homeRibbonHTML(nf) : ''}${play}${homeChipsHTML()}${homeTrayHTML(places)}</div>`;
}
function villageStage(){ const m = mainConquestMaps(), i = VL_AGES.slice(1).reverse().findIndex(n=> m[n] && conquestMapCleared(m[n].id)); return i < 0 ? 0 : 4 - i; }
function villageYouRows(){ const r = homeReadyCount(), t = k=> COMMUNITY_TABS.find(x=> x[0] === k);
  return [['🏅', _t('Achievements'), ()=> homeGo('achievements'), r.a], ...['friends', 'ranking', 'guild'].filter(k=> tabOpen(k)).map(k=> [t(k)[1], _t(t(k)[2]), ()=> switchTab(k)]),
    ...(expeditionOpen() && !tabOpen('deck') ? [['🌲', TX('ui.ex-title'), VL.gate.go]] : []), ...(res4TrailOpen() && !tabOpen('quests') ? [['🚐', TX('ui.res4-trail-name'), ()=> switchTab('trail'), res4TrailClaimable()]] : []),
    ...(adminModeEnabled ? [['🎬', 'Effects reel', adminReelOpen]] : [])]; }
function homeSceneHTML(){
  return `<div class="home-scene" aria-hidden="true">
    <div class="hs-layer hs-back" data-depth="0.015"></div>
    ${HOME_OTTER_ART ? `<img class="hs-layer hs-otter" data-depth="0.05" src="${HOME_OTTER_ART}" alt="">` : ''}
    ${HOME_BIRD_ART ? `<img class="hs-layer hs-bird" data-depth="0.08" src="${HOME_BIRD_ART}" alt="">` : ''}
    <div class="hs-shade"></div><div class="hs-spot"></div>
  </div>`;
}
function addRenameTickets(n){ const v = Math.max(0, Math.min(RENAME_TICKET_CAP, renameTickets() + n)); try{ localStorage.setItem(RENAME_TICKET_KEY, String(v)); }catch(e){} return v; }
function noteGuildOwner(isOwner){ try{ if(isOwner) localStorage.setItem(GUILD_OWNER_KEY, '1'); else localStorage.removeItem(GUILD_OWNER_KEY); }catch(e){} }
function raidBonusTicketName(){ return TX('ui.tu2-bonus-ticket-name'); }
function grantRaidTicketItems(n, rank){
  if(!(n > 0)) return 0; addRaidTicketItems(n);
  setTimeout(()=>{ try{ showToast(rank ? TX('toast.raid-ticket-granted', {raidRank: rank}) : TX('toast.raid-ticket-found'), 'ok'); }catch(e){} }, 1400);
  return n;
}
function kitUsesMax(m){ return KIT_USES_PER_FIGHT + (kitGrantsItemNode(m) ? 1 : 0); }
function openInventory(){
  if(matchState && !matchState.over) return;
  if(!tabOpen('inventory') || tutorialGateBlocks('inventory')){ showToast(TX('toast.that-opens-up-later-keep-pushing')); return; }
  const el = document.createElement('div'); el.className = 'inv-bag'; invSel = null;
  bwSheet({title: TX('ui.nav4-chest'), body: el, onOpen: ov=> ov.classList.add('inv-ov')});
  renderInventory();
}
function tavernCanRecruit(id){ const c = tavernRecruitCost(id); return (myCurrencies.beer||0) >= 1 && canAffordCost(c) && Object.entries(c.mats||{}).every(([m, n])=> ownedCount(m) >= n); }
function tavernRecruit(id){
  if(!tavernOffers().includes(id)) return 'gone'; if((myCurrencies.beer||0) < 1) return 'beer'; if(!tavernCanRecruit(id)) return 'cost';
  const c = tavernRecruitCost(id);
  myCurrencies.beer -= 1; myCurrencies.dust -= (c.dust||0); myCurrencies.gold -= (c.gold||0); saveCurrencies();
  Object.entries(c.mats||{}).forEach(([m, n])=> spendCopies(m, n));
  unlockCardForPlayer(id, 'tavern'); tavernMarkTaken(id); setDialogueFlag('vl:recruit', 1);
  return 'ok';
}
function deckSaveBarHTML(){ return `<div class="deck-savebar ${deckDirty?'is-dirty':''}" id="deckSaveBar" role="status"><span class="dsb-state">${deckDirty?'Unsaved changes':'All changes saved'}</span><button type="button" class="btn small ghost" id="deckDiscardBtn" ${deckDirty?'':'disabled'}>Discard</button><button type="button" class="btn small primary" id="deckSaveBtn" ${deckDirty?'':'disabled'}>💾 Save deck</button></div>`; }
function discardDeckDraft(){
  const id = activeDeckId;
  deckDraftOn = false; deckDirty = false;
  try{ switchActiveDeck(id); } finally { deckDraftOn = !!deckEditingId; }
}
function heroHallRerender(){ if(typeof currentTab !== 'undefined' && currentTab === 'stomp') renderStomp(); else renderDeckSection(); }
function renderDeckSection(){ renderDeckSectionInner();
  try{ const root = document.getElementById('view-deck'); if(root && !deckEditingId && featureUnlockedSafe('tavern')){
    root.insertAdjacentHTML('beforeend', `<button type="button" class="camp-tavern-door" id="campTavernBtn">🍺 The Tavern <span aria-hidden="true">›</span></button>`);
    const b = root.querySelector('#campTavernBtn'); if(b) b.onclick = ()=> openTavern(); } }catch(e){} }
function armDeckDelete(btn, id, after, before){
  const label = btn.innerHTML;
  btn.addEventListener('click', ()=>{ if(myDecks.length <= 1){ showToast(TX('ui.ui51-deck-delete-only'), 'warn'); return; }
    if(!btn.dataset.armed){ btn.dataset.armed = '1'; btn.textContent = TX('ui.ui51-deck-delete-again'); setTimeout(()=>{ if(btn.isConnected){ delete btn.dataset.armed; btn.innerHTML = label; } }, 4000); return; }
    const d = myDecks.find(x=> x.id === id), name = d ? d.name : ''; if(before) before();
    if(deleteDeck(id)){ showToast(TX('ui.ui51-deck-deleted', {name}), 'ok'); after(); } });
}
function shopFeaturedFirst(packs){ return world1Open() ? packs.filter(p=> p.id === 'world1').concat(packs.filter(p=> p.id !== 'world1')) : packs; }
function shopBreadSold(){ try{ return localStorage.getItem(SHOP_BREAD_KEY) === '1'; }catch(e){ return false; } }
function shelfDetailHTML(p, qty){
  const st = shelfStatus(p), c = shelfPrice(p, qty), poolN = packCardPool(null, p.pool||1).length;
  const what = p.advanced ? `🃏 <b>${p.cards || RES3_COLLECTOR_CARDS} cards</b> at 10× the foil chance`   : `🃏 <b>${p.cards||PACK_DEFAULT_CARDS} cards</b> each${''  }${p.metal ? ` · ${TX('ui.ore1-n', {n: p.metal})}` : ''}${p.kroon && currencyShown('kroon')   ? ` · 👑 ${p.kroon} Krooni` : ''}`;
  const from = p.slots ? TX('ui.packs4a-shelf-from', {n: poolN})   : p.pool === WORLD1_POOL ? TX('ui.packfac1-shelf-from', {n: poolN})   : (p.pool||1)===99 ? `Strange cards that come out of no other pack (${poolN}).` : `From Pack ${p.pool||1} (${poolN} cards).`;
  return `<b class="sd-name">${escapeHtml(p.name)}${qty > 1 ? ` ×${qty}` : ''}</b>
    <span class="sd-line">${what}</span><span class="sd-line">${from}${p.foilChance ? ` ${fmtDropPct(+p.foilChance)} foil per card.` : ''}</span>
    <span class="sd-price">${shelfPriceHTML(c)}${c.discount ? ` <small>(${Math.round(c.discount*1000)/10}% off)</small>` : ''}</span>${st ? `<span class="sd-why">${escapeHtml(st.why)}</span>` : ''}`;
}
function nav3SetLayout(v){ try{ localStorage.setItem(NAV3_KEY, v); }catch(e){} nav3Apply(); try{ if(currentTab === 'home') renderHome(); refreshPageBar(); }catch(e){} }
function marketStreetHTML(){
  const house = (x, w, h, wall, roof, o)=> `<div class="ms-house" style="left:${x}%; width:${w}px; height:${h}px; --wall:${wall}; --roof:${roof};">
      <i class="ms-roof"></i>${o.chimney ? '<i class="ms-chimney"><b></b><b></b></i>' : ''}
      ${(o.wins||[]).map(([l, t])=> `<i class="ms-win" style="left:${l}%; top:${t}%;"></i>`).join('')}
      <i class="ms-door${o.ajar ? ' is-ajar' : ''}" style="left:${o.door}%"><b></b></i>${o.sign ? `<i class="ms-sign" style="left:${o.door + 30}%"><span>${o.sign}</span></i>` : ''}</div>`;
  const lanterns = Array.from({length:14}, (_, k)=> `<i class="ms-lantern" style="left:${3 + k*7}%; --d:${(k*0.37 % 1.6).toFixed(2)}s; --h:${18 + (k*13 % 22)}px"></i>`).join('');
  return `<div class="ms-sky"></div><div class="ms-row">
      ${house(0, 150, 300, '#7a5a3c', '#4b3a5c', {door:30, wins:[[18, 22], [62, 22]], chimney:true, sign:'🧵'})}
      ${house(9, 120, 250, '#8c6a46', '#5a3b2a', {door:24, wins:[[58, 30]], ajar:true})}
      ${house(77, 140, 280, '#6e5236', '#37506a', {door:56, wins:[[16, 24], [16, 54]], chimney:true, sign:'🍄'})}
      ${house(88, 160, 320, '#856345', '#5c2f2f', {door:28, wins:[[60, 20], [60, 50]]})}
    </div>
    <div class="ms-stall is-l"><i class="ms-awn"></i><i class="ms-counter"><span>🍎</span><span>🧀</span><span>🫐</span></i><span class="ms-folk is-mouse">${pixelSpriteSVG('mouse')}</span></div>
    <div class="ms-stall is-r"><i class="ms-awn"></i><i class="ms-counter"><span>🕯️</span><span>🧶</span><span>🪶</span></i><span class="ms-folk is-hog">${pixelSpriteSVG('hedgehog')}</span></div>
    <span class="ms-folk is-door">${pixelSpriteSVG('hedgehog')}</span>
    <i class="ms-crate" style="left:2%"></i><i class="ms-barrel" style="left:7%"></i><i class="ms-crate is-small" style="right:3%"></i><i class="ms-barrel" style="right:8%"></i>
    <div class="ms-string">${lanterns}</div><div class="ms-cobbles"></div>`;
}
function nestMapReached(num){ try{ return conquestMapCleared(mapIdAt(num)); }catch(e){ return false; } }
function nestPinSlots(n){ const L = nestSlotLayout(n); L.slots.forEach((e, i)=>{ if(e) e.slot = i; }); return L; }
function noteNestSpecies(id){ const c = nestSpeciesCounts(), k = nestSpeciesOf(id); c[k] = (c[k]||0) + 1; try{ localStorage.setItem(NEST_SPECIES_KEY, JSON.stringify(c)); }catch(e){} }
function rollBabyRescue(node){
  if(!node || !node.deck || node.kind==='tutorial' || Math.random() >= 0.06) return null;
  const defs = getCardDefs(), tally = {};
  Object.entries(node.deck).forEach(([id, k])=>{ const d = defs[id]; if(!d) return; Object.keys(NEST_TYPES).forEach(t=>{ if(t !== 'woodland' && NEST_TYPES[t].test(d)) tally[t] = (tally[t]||0) + k; }); });
  const type = Object.keys(tally).sort((a,b)=> tally[b] - tally[a])[0] || 'woodland';
  rescueBaby(type, node.key); return type;
}
function holoClass(d){
  const i = RARITY_TIER_BANDS.indexOf((d && d.rarity) || 'common');
  return 'is-holo ' + (i >= 11 ? 'holo-cosmos holo-starlight' : (i >= 4 && i <= 6) ? 'holo-pearl' : 'holo-rainbow');
}
function collectSubfaction(id){ const s = loadSubfactions(); if(s.has(id)) return false; s.add(id); try{ localStorage.setItem(SUBFACTIONS_KEY, JSON.stringify([...s])); }catch(e){} return true; }
function grantEndPack(id){ const pack = endPackOf(id); if(!pack) return null;
  const o = purchasePackOnce(pack, true, {newFirst: REWARD_NEW_FIRST, gated: true}); if(!o) return null;
  saveCurrencies(); if(o.leveledId) saveCardLevels(); try{ bumpQuestCounter('packsOpened', 1); }catch(e){}
  queuePackReveal(pack, o); return o; }
function netErrorHTML(what, retryName, retryFn){
  if(!netErrorHTML.retry){
    netErrorHTML.retry = {};
    document.addEventListener('click', e=>{
      const b = e.target && e.target.closest ? e.target.closest('[data-net-retry]') : null; if(!b) return;
      const fn = netErrorHTML.retry[b.getAttribute('data-net-retry')]; if(!fn) return;
      b.disabled = true; b.textContent = TX('net.retrying');
      try{ fn(); }catch(err){ console.warn('retry', err); }
    });
  }
  if(retryName && retryFn) netErrorHTML.retry[retryName] = retryFn;
  return `<div class="empty-hint net-error" role="alert"><div>⚠️ ${escapeHtml(what)}</div>${retryName ? `<button type="button" class="btn small" data-net-retry="${escapeAttr(retryName)}" style="margin-top:8px">${escapeHtml(TX('net.retry'))}</button>` : ''}</div>`;
}
async function leaveGuild(){
  if(!sbClient || !cloudUserId) return {error: 'Not signed in.'};
  try{
    const { error } = await sbClient.from('guild_members').delete().eq('profile_id', cloudUserId);
    return error ? {error: netErrText(error)} : {ok:true};
  }catch(e){ return {error: netErrText(e)}; }
}
function guildRenameRpcMissing(err){
  const code = String((err && err.code) || ''), msg = String((err && (err.message || err.details || err.hint)) || '');
  return code === 'PGRST202' || code === '42883' || /could not find the function|function\b[^]*\bdoes not exist/i.test(msg);
}
function guildRaidLevels(){
  const pv = guildSkillPreview(); if(pv) return {levels: pv, preview: true};
  if(guildSkills.status === 'live' && guildSkills.guildId) return {levels: guildSkills.levels, preview: false};
  return {levels: {}, preview: false};
}
async function upgradeGuildSkill(guildId, skillId, fromLevel){
  if(!sbClient || !cloudUserId) return {error: TX('net.gskill-sign-in')};
  if(!GuildM) return {error: TX('net.gskill-not-on'), notOn: true};
  let res;
  try{ res = await sbClient.rpc('upgrade_guild_skill', {p_guild: guildId, p_skill: skillId, p_from_level: fromLevel}); }catch(e){ return {error: TX('net.gskill-failed', {err: netErrText(e)})}; }
  const { data, error } = res || {};
  if(error){
    const m = String(error.message || '');
    if(GuildM.notAppliedError(error)) return {error: TX('net.gskill-not-on'), notOn: true};
    if(error.code === '42501' || /not_owner/i.test(m)) return {error: TX('net.gskill-not-owner')};
    if(/not_enough_seeds/i.test(m)) return {error: TX('net.gskill-no-seeds', {cost: GuildM.nextCost(skillId, fromLevel) || 0, n: guildSkills.seeds})};
    if(/level_changed/i.test(m)) return {error: TX('net.gskill-changed'), stale: true};
    if(/max_level/i.test(m)) return {error: TX('net.gskill-maxed'), stale: true};
    return {error: TX('net.gskill-failed', {err: netErrText(error)})};
  }
  const row = Array.isArray(data) ? data[0] : data;
  if(!row || row.level == null) return {error: TX('net.gskill-failed', {err: TX('net.something-went-wrong')})};
  return {ok: true, level: row.level | 0, seeds: Math.max(0, row.seeds | 0)};
}
function guildBrowseListHTML(list){
  if(!list.length) return '<div class="empty-hint">No guilds exist yet — be the first to create one!</div>';
  return `<div class="guild-browse-list">${list.map(g=>`
    <div class="guild-browse-row">
      <span>${escapeHtml(g.icon)} <b>${escapeHtml(g.name)}</b> <span class="panel-sub-inline">[${escapeHtml(g.tag)}]</span></span>
      <button class="btn small" data-joinguild="${escapeAttr(g.id)}">Join</button>
    </div>`).join('')}</div>`;
}
function collectionScoreBarHTML(){
  const c = collectionScoreInfo();
  return `<div class="cx-score" role="group" aria-label="${escapeAttr(TX('ui.score-title'))}"><span class="cx-score-ico" aria-hidden="true">📚</span>
    <div class="cx-score-main"><span class="cx-score-k">${escapeHtml(TX('ui.score-title'))}</span><span class="cx-score-n"><b>${c.score}</b> / ${c.max}</span>
      <span class="pf-tile-bar"><span style="width:${c.pct}%"></span></span><small>${escapeHtml(TX('ui.score-sub'))}</small></div>
    <ul class="cx-score-facts"><li>🗂️ ${escapeHtml(TX('ui.score-cards', {n: c.owned, total: c.total}))}</li><li>🏰 ${escapeHtml(TX('ui.score-brambles', {n: c.brambles, total: c.bramblesTotal}))}</li>
      <li><button type="button" class="cx-score-achv" data-goachv>🏆 ${escapeHtml(TX('ui.score-achievements', {n: c.achv, total: c.achvTotal}))}${c.ready ? ` · <em>${escapeHtml(TX('ui.score-ready', {n: c.ready}))}</em>` : ''}</button></li></ul></div>`;
}
function res4TrailDaysLeft(now){ now = now || new Date(); const next = new Date(now.getFullYear(), now.getMonth() + 1, 1); return Math.max(1, Math.ceil((next - now) / 86400000)); }
function res4TrailFresh(month, old){ return {v:1, month, pts:0, claimed:[], chests:0, day:'', dayTiers:[], winDay:'', week:'', weekTiers:[], ch:[], chPaid:[], decks:[], log:[], seen:0, titles:(old && old.titles) || []}; }
function res4TrailChestsReached(pts){ const over = (pts || 0) - TRAIL_TIERS * TRAIL_TIER_COST; return over > 0 ? Math.min(TRAIL_CHEST_MAX, Math.floor(over / TRAIL_CHEST_EVERY)) : 0; }
function res4TrailEarn(st, n, why, vars){
  if(!(n > 0)) return; const before = res4TrailTier(st.pts);
  st.pts += n; st.log = [{n, why, vars: vars || null, t: Date.now()}].concat(st.log || []).slice(0, 8); res4TrailSave(st);
  const after = res4TrailTier(st.pts);
  if(after > before) setTimeout(()=>{ try{ showToast('🚐 ' + TX('ui.res4-tr-reached', {n: after}), 'ok'); }catch(e){} }, 900);
  try{ res4TrailRefreshBadges(); }catch(e){}
}
function res4TrailClaimable(st){ st = st || res4TrailState(); const reached = res4TrailTier(st.pts); let n = 0; for(let t = 1; t <= reached; t++) if(!st.claimed.includes(t)) n++; return n + Math.max(0, res4TrailChestsReached(st.pts) - (st.chests || 0)); }
function res4TrailClaim(t){
  const st = res4TrailState(); if(t > res4TrailTier(st.pts) || st.claimed.includes(t)) return null;
  st.claimed.push(t); res4TrailSave(st); const cur = res4TrailGrantTier(t, st); try{ res4TrailRefreshBadges(); }catch(e){} return cur;
}
function liveBattleModes(){ return Registry.battleModes().filter(m=> m.live!==false); }
function pollMyInvite(){
  clearTimeout(myInvitePoll);
  const inv = Social.outgoingInvite; if(!inv || !sbClient) return;
  myInvitePoll = setTimeout(async ()=>{
    try{ const { data } = await sbClient.from('match_invites').select('*').eq('id', inv.id).maybeSingle(); if(data) await onMyInviteUpdated(data); }catch(e){}
    if(Social.outgoingInvite && Social.outgoingInvite.id===inv.id) pollMyInvite();
  }, 4000);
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
function marketErrText(err){
  const raw = String((err && (err.message || err.details)) || '');
  if(/you do not own this card/i.test(raw)) return 'The market can’t see this card in your saved collection yet. Wait a moment for it to sync, then try again.';
  if(/not enough leaves/i.test(raw)) return 'The market says you don’t have enough Leaves saved. Wait a moment for your balance to sync, then try again.';
  if(/price out of range/i.test(raw)) return 'Pick a price from 1 to 100,000.';
  if(/sign in required|not authenticated/i.test(raw)) return 'Sign in to use the Flea Market.';
  return socialErrText(err);
}
function marketTakeCopy(id, esc, n0, h0){
  const a = myCardCopies[id] || (myCardCopies[id] = []), fresh = a.slice(n0);
  if(h0 != null){ const held = loadPitchHeld(); if(held.length > h0){ held.splice(h0); try{ localStorage.setItem(PITCH_HELD_KEY, JSON.stringify(held)); }catch(e){} } }
  if(a.some(c=> c && c.uid === esc.u)) fresh.forEach(c=> a.splice(a.indexOf(c), 1));
  else if(fresh.length) marketCopyFrom(id, esc, fresh[0]);
  else a.push(marketCopyFrom(id, esc));
  if(!myUnlockedCardIds.has(id)){ myUnlockedCardIds.add(id); saveUnlockedCardIds(); }
  saveCardCopies();
}
function marketMineHTML(){
  if(!isSignedIn()) return '<p class="fr-empty">Sign in to see your listings.</p>';
  if(Market.error || Market.mineError) return netErrorHTML(Market.error || TX('net.market-mine-failed'), 'marketMine', marketRetry);
  const mine = Market.mine||[];
  if(!mine.length) return '<p class="fr-empty">You haven’t listed anything yet.</p>';
  const label = {active:'For sale', sold:'Sold', cancelled:'Cancelled', expired: TX('ui.secrev3-expired')  };
  return mine.map(l=>{ const d = Registry.card(l.card_id) || {name:l.card_id, icon:'❔'};
    return `<div class="fr-row"><div class="fr-avatar">${cardIcoHTML(d)}</div><div class="fr-main"><div class="fr-name">${escapeHtml(d.name)}${l.foil?' ✨':''}</div><div class="fr-sub">${label[l.status]||l.status} · ${priceHTML(l.price, l.currency)}${l.status==='sold'?' · '+relTime(l.sold_at):''}</div></div>
      <div class="fr-actions">${l.status==='active'?`<button type="button" class="btn small" data-mk-cancel="${l.id}">Cancel</button>`:''}</div></div>`; }).join('');
}
function renderMarketInto(body){
  body.innerHTML = `<div class="panel mk-panel">
    <div class="mk-tabs tk-seg" role="tablist">
      ${[['browse','🛍️ Browse'],['sell','🏷️ Sell'],['mine','📋 My listings']].map(([k,l])=>`<button type="button" class="tk-speed-btn ${Market.tab===k?'is-on':''}" role="tab" aria-selected="${Market.tab===k}" data-mk-tab="${k}">${l}</button>`).join('')}
    </div>
    ${Market.tab==='browse' ? `<div class="mk-filters">
      <input data-text-filter autocomplete="off" type="search" id="mkQ" placeholder="Search cards…" value="${escapeAttr(Market.q)}" aria-label="Search cards">
      <select id="mkRarity" aria-label="Rarity"><option value="">All rarities</option>${Registry.rarities().map(r=>`<option value="${escapeAttr(r.key)}" ${Market.rarity===r.key?'selected':''}>${escapeHtml(r.label)}</option>`).join('')}</select>
      <select id="mkSort" aria-label="Sort"><option value="cheap" ${Market.sort==='cheap'?'selected':''}>Cheapest first</option><option value="dear" ${Market.sort==='dear'?'selected':''}>Priciest first</option><option value="new" ${Market.sort==='new'?'selected':''}>Newest first</option></select>
    </div><div id="mkBody">${marketBrowseHTML()}</div>` : Market.tab==='sell' ? `<div id="mkBody">${marketSellHTML()}</div>` : `<div id="mkBody">${marketMineHTML()}</div>`}
  </div>`;
  body.onclick = async e=>{
    const t = e.target.closest('button'); if(!t) return;
    if(t.dataset.mkTab){ Market.tab = t.dataset.mkTab; renderMarketInto(body); return; }
    if(t.id==='mkSignIn'){ requireSignIn('to use the Flea Market', ()=>{ renderFleaMarket(); }); return; }
    if(t.dataset.mkBuy){
      if(!isSignedIn()){ requireSignIn('to buy from the Flea Market', ()=>{ renderFleaMarket(); }); return; }
      const l = (Market.listings||[]).find(x=>x.id===t.dataset.mkBuy); if(!l) return;
      const d = Registry.card(l.card_id);
      if((myCurrencies[l.currency]||0) < l.price){ showToast((TX('toast.not-enough') + ' ')+((CURRENCY_META[l.currency]||{}).label||l.currency)+'.', 'error'); return; }
      if(!(await bwAsk(TX('dialog.buy-for', {v1: d?d.name:'this card', price: l.price, v3: (CURRENCY_META[l.currency]||{}).label||''})))) return;
      t.disabled = true;
      try{
        const buy = ()=> walletBooked(()=> rpcV2('buy_listing', {p_id: l.id}), r=> !r.error);
        let { data, error } = await buy();
        if(error && /not enough leaves/i.test(String(error.message||''))) ({ data, error } = await buy());
        if(error) throw error;
        marketGrantBought(l, data);
        showToast(TX('toast.bought-it-s-in-your-nest', {v1: d?d.name:'a card'}), 'ok');
        await marketLoad(); renderMarketInto(body); { const row = document.getElementById('shopCurrencyRow'); if(row) row.innerHTML = shopCurrencyRowInnerHTML(); }
      }catch(err){ t.disabled = false; showToast(marketErrText(err), 'error'); await marketLoad(); renderMarketInto(body); }
      return;
    }
    if(t.dataset.mkCancel){
      t.disabled = true;
      try{
        const { data, error } = await sbClient.rpc('cancel_listing', {p_id: t.dataset.mkCancel}); if(error) throw error;
        if(!myCardCopies[data.card_id]) myCardCopies[data.card_id] = [];
        const esc = marketEscrowOf(data);
        if(esc) marketTakeCopy(data.card_id, esc, myCardCopies[data.card_id].length); else { myCardCopies[data.card_id].push({foil: !!data.foil}); saveCardCopies(); }
        showToast(TX('toast.listing-cancelled-the-card-is-back'));
        await marketLoad(); renderMarketInto(body);
      }catch(err){ t.disabled = false; showToast(socialErrText(err), 'error'); }
    }
  };
  const q = document.getElementById('mkQ'); if(q) q.oninput = ()=>{ Market.q = q.value; uiStickySave('market', {q: Market.q}); document.getElementById('mkBody').innerHTML = marketBrowseHTML(); };
  const r = document.getElementById('mkRarity'); if(r) r.onchange = ()=>{ Market.rarity = r.value; uiStickySave('market', {rarity: Market.rarity}); document.getElementById('mkBody').innerHTML = marketBrowseHTML(); };
  const so = document.getElementById('mkSort'); if(so) so.onchange = async ()=>{ Market.sort = so.value; uiStickySave('market', {sort: Market.sort}); await marketLoad(); renderMarketInto(body); };
  const card = document.getElementById('mkSellCard'); if(card) card.onchange = ()=>{ Market.sellId = card.value; renderMarketInto(body); };
  const price = document.getElementById('mkSellPrice'); if(price) price.oninput = ()=>{ Market.sellPrice = Math.max(1, Math.floor(Number(price.value)||1)); const n = document.getElementById('mkNet'); if(n) n.firstChild && (n.textContent = `You’ll receive ${marketNet(Market.sellPrice)} after the ${Math.round(MARKET_FEE*100)}% market fee. The card leaves your collection while it’s listed; cancel any time to get it back.`); };
  const cur = document.getElementById('mkSellCur'); if(cur) cur.onchange = ()=>{ Market.sellCurrency = cur.value; };
  const form = document.getElementById('mkSellForm');
  if(form) form.onsubmit = async e=>{
    e.preventDefault();
    const id = Market.sellId; const copies = myCardCopies[id]||[]; if(copies.length < 2) return;
    const idx = marketSellIdx(id); if(idx < 0) return; const uid = copies[idx].uid, foil = !!copies[idx].foil;
    const btn = form.querySelector('button[type=submit]'); btn.disabled = true;
    try{
      const args = {p_card: id, p_foil: foil, p_price: Market.sellPrice, p_currency: Market.sellCurrency};
      let { error } = await marketCreateListing(args, uid);
      if(error && /you do not own this card/i.test(String(error.message||''))){ net1CardSent().delete(id);   await cloudPushCardLevels(); ({ error } = await marketCreateListing(args, uid)); }
      if(error) throw error;
      myCardCopies[id] = (myCardCopies[id]||[]).filter((c, i)=> uid ? !c || c.uid !== uid : i !== idx); saveCardCopies();
      showToast(TX('toast.listed-for', {v1: Registry.card(id).name, sellPrice: Market.sellPrice}), 'ok');
      Market.tab = 'mine'; await marketLoad(); renderMarketInto(body);
    }catch(err){ btn.disabled = false; showToast(marketErrText(err), 'error'); }
  };
}
function hasPlayedBefore(){
  try{ return loadTutorialDone() || loadTutorialStage()>1 || !!localStorage.getItem('bramblewood_arena_stats') || !!localStorage.getItem(CONQUEST_PROGRESS_KEY); }catch(e){ return false; }
}
function caveLampBaseR(){ const m = CONQUEST_MAPS.find(x=> x.id === conquestSelectedMap); return (m && mapBlotsOut(m) && caveMapCleared(m)) ? 195 : 150; }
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
function worldRaining(at){ const h = Math.floor((at || Date.now())/3600000); let x = Math.imul(h ^ 0x9e3779b9, 0x85ebca6b) >>> 0; x = (x ^ (x >>> 13)) >>> 0; x = Math.imul(x, 0xc2b2ae35) >>> 0; x = (x ^ (x >>> 16)) >>> 0; return (x % 100) < 10; }
function pickCustomSpeechLine(defId, triggerKey){
  if(defId==null || !triggerKey) return null;
  const def = getCardDefs()[defId];
  const slots = def && def.speeches && def.speeches[triggerKey];
  if(!Array.isArray(slots)) return null;
  const filled = slots.filter(s=> s && s.trim());
  if(!filled.length) return null;
  if(Math.random() > CUSTOM_SPEECH_CHANCE) return null;
  return filled[Math.floor(Math.random()*filled.length)];
}
function maybeSpeak(uid, bank, customTriggerKey){
  if(uid==null) return;
  const trigKey = customTriggerKey || SPEECH_BANK_TO_CUSTOM_TRIGGER[bank];
  const now = Date.now();
  const last = lastSpokeAt.get(String(uid))||0;
  if(now - last < SPEECH_COOLDOWN_MS) return;
  if(voiceLinesMode() !== 'on' || now < barkBusyUntil) return;
  if((trigKey || bank) !== 'onDeath') return;
  const c = typeof currentCardByUid==='function' ? currentCardByUid(uid) : null;
  { const bk = SPEECH_TO_BARK_KIND[trigKey]; if(bk && c && barkLinesOf(getCardDefs()[c.defId], bk).length) return; }
  const customLine = trigKey ? pickCustomSpeechLine(c && c.defId, trigKey) : null;
  let line = customLine;
  if(!line){
    if(!bank) return;
    const lines = SPEECH_BANKS[bank]; if(!lines || !lines.length) return;
    if(Math.random() > SPEECH_CHANCE) return;
    line = lines[Math.floor(Math.random()*lines.length)];
  }
  const el = boardCardEl(uid); if(!el) return;
  if(!chatterAllow(chatterSideOf(el), false, false)) return;
  lastSpokeAt.set(String(uid), now); barkBusyUntil = now + 1900;
  showSpeechBubble(el, line);
  SoundKit.voiceTone(Number(uid)||0);
}
function voiceLinesMode(){ let v = null; try{ v = localStorage.getItem(VOICE_LINES_KEY); }catch(e){} return (v === 'on' || v === 'leaders' || v === 'off') ? v : 'leaders'; }
function rankSeek(kind){ const st = rankState(kind); return st.pts != null ? st.pts : BramblewoodRank.placementNext(st).pts; }
function rankRowsHTML(rows){
  if(!rows.length) return `<div class="empty-hint">${escapeHtml(TX('ui.rank2-empty'))}</div>`;
  const li = p=>{ const sh = p.shown || {}, t = rankText(sh, sh.top ? p.n : 0); return `<li class="${p.me ? 'is-me' : ''}"><em>${p.n <= 3 ? ['🥇','🥈','🥉'][p.n - 1] : p.n}</em>${rankHex(sh.lv, t)}<span translate="no">${escapeHtml(p.name || 'Woodland Warrior')}</span><b>${Number(p.pts) || 0}</b></li>`; };
  return `<ol class="uwr-podium">${rows.slice(0, 3).map(li).join('')}</ol><ol class="uwr-list" start="4">${rows.slice(3).map(li).join('')}</ol>`;
}
function expWhoText(f){ return TX('ui.ex-who-' + (/^skill:/.test(f) ? f.slice(6) : f)); }
function renderVillage(){ return ensureGroup("village").then(()=> renderVillage.apply(this, arguments)); }
function villageNotice(){
  const r = homeReadyCount(), pl = homePlaces(), row = (ico, name, go, n)=> ({ico, name, go, n}), of = k=>{ const p = pl.find(x=> x.k === k); return p ? [row(p.ico, p.label, p.go, p.n)] : []; };
  const rows = [...of('quests'), ...(res4TrailOpen() ? [row('🚐', TX('ui.res4-trail-name'), ()=> switchTab('trail'), res4TrailClaimable())] : []), ...(dungeonsTabOpen() || dailyDungeonsOpen() ? [row('🗝️', 'Dungeons', ()=> openDungeonsFromKey())] : []), ...(tabOpen('raid') && featureUnlocked('raid') ? [row('🐲', raidTabLabel(), ()=> homeGo('play', 'raid'))] : []), ...of('murgle')];
  bwSheet({title: TX('ui.vl-notice'), body: `<div class="n3-more-list">${rows.map((x, i)=> `<button type="button" class="n3-more-it" data-i="${i}"><span aria-hidden="true">${x.ico}</span>${escapeHtml(_t(x.name))}${x.n ? `<b class="n3-more-n">${x.n}</b>` : ''}</button>`).join('')}</div>`,
    onOpen: el=> el.addEventListener('click', e=>{ const b = e.target.closest('[data-i]'); if(b){ bwSheetClose(); setTimeout(rows[+b.dataset.i].go, 0); } })});
}