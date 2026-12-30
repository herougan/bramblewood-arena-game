
function parseChargeText(v){ const m = String(v||'').trim().match(/^(\d+)\s*[,:\-]?\s*(.*)$/); if(!m) return null; const toks = m[2].split(/[\s,]+/).filter(Boolean); if(!toks.length) return null;
  const ad = (typeof ACTION_DEFS !== 'undefined' ? ACTION_DEFS : []).find(a=> a.key.toLowerCase() === toks[0].toLowerCase() || String(a.label||'').toLowerCase() === toks[0].toLowerCase()); if(!ad) return null;
  const act = {do: ad.key}; toks.slice(1).forEach(t=>{ const lt = t.toLowerCase(); if(/^-?\d+$/.test(t)) act.amount = Number(t); else if(['self','ally','enemy','kin','any'].includes(lt)) act.who = lt;   else if(['adjacent','random','furthest','all'].includes(lt)) act.sub = lt; else if(['attack','health'].includes(lt)) act.amount = lt; });
  return {n: Math.max(1, Number(m[1])||1), do: act}; }
function giHunterParts(v, e){ const vs = e && e.hunter ? e.hunterVs : (Array.isArray(v) ? v[0] : null), n = e && e.hunter ? numOr(e.hunter, 1) : (Array.isArray(v) ? numOr(v[1], 1) : 1);
  return {vs: GI_HUNTER_VS.includes(vs) ? vs : 'weak', n}; }
function familyOfTriggerKey(key){
  return TRIGGER_FAMILIES.find(f=> f.subs.some(s=>s.key===key));
}
function en6SeasonOfApp(e){ const v = e && e.season, k = typeof v === 'string' ? v.toLowerCase() : 'winter'; return EN6_SEASONS_APP.includes(k) ? k : 'winter'; }
function eng27GrantOf(v){ if(v && typeof v === 'object' && v.skills) return v; const t = String(v || ''); const m = /(?:^|,)\s*(\d+)\s*$/.exec(t);
  const skills = parseGrantText(m ? t.slice(0, m.index) : t); return Object.keys(skills).length ? {skills, n: m ? Number(m[1]) : 2} : null; }
function eng30NOf(v){ const n = Math.round(Number(v)); return v === true || !(n > 0) ? 1 : n; }
function proLateSideLevel(mapId){
  const m = CONQUEST_MAPS.find(x=> x.id === mapId); if(!m || !m.sub) return null; const own = mapNumberOf(mapId), open = mapUnlockNumberOf(mapId); if(!(open > own)) return null;
  const main = mainConquestMaps().find(x=> mapNumberOf(x.id) === open); if(!main) return null; const fights = roadCurveFights(main); if(!fights.length) return null;
  let t = 0; fights.forEach(n=>{ try{ t += roadEnemyLevelExact(n) || 0; }catch(e){} }); return Math.round(t / fights.length * 100) / 100; }
function eng25TribeOf(v){ return typeof v === 'string' && v.trim() ? v.trim() : 'Bee'; }
function roadNever(r){ return ROAD_NEVER.includes(ROAD_RARITY_STEPS[roadRarityStep(r)]); }
function editionCapReached(counts, id, defs){
  const d = defs[id]; if(!d) return false;
  if(d.effects && d.effects.dictator) return true;
  const root = editionRootId(d);
  const base = defs[root] || d;
  let together = 0;
  Object.keys(counts||{}).forEach(k=>{ if(defs[k] && editionRootId(defs[k])===root) together += counts[k]||0; });
  if(together >= maxCopiesForRarity(base.rarity)) return true;
  return (counts[id]||0) >= maxCopiesForRarity(d.rarity);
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
function ui33TriggerGloss(eff, usedFn){
  try{ const ts = eff && Array.isArray(eff.triggers) ? eff.triggers : []; const rows = [];
    ts.forEach(t=>{ const tDef = t && TRIGGER_DEFS.find(x=> x.key === t.on); if(!tDef || t.on === 'onSacrifice' || t.on === 'onPitch') return;
      const pv = (()=>{ try{ return triggerPreviewText(t); }catch(e){ return ''; } })(), ci = pv.indexOf(', '), det = ci >= 0 ? pv.slice(ci + 2) : pv; if(!det) return;
      const used = !!(usedFn && usedFn(t)), body = `${escapeHtml(i18nHtmlText(tDef.desc))} — ${escapeHtml(i18nHtmlText(det.replace(/\.$/, '')))}.`;
      rows.push(`<div class="ui33-trg"><b class="kw kw-term">${escapeHtml(i18nHtmlText(triggerName(t)))}</b>: ${used ? `<span class="sk-used">${body}</span> <b class="sk-used-tag">${escapeHtml(TX('ui.eng20-used'))}</b>` : body}</div>`); });
    return rows;
  }catch(e){ return []; }
}
function sknew1TokText(k, v, e){ const n = e && e[k] ? numOr(e[k], 1) : (Array.isArray(v) ? numOr(v[1], 1) : numOr(v, 1)); return TX('ui.sknew1-tok-' + k, {who: sknew1WhoText(k, sknew1Who(k, e, v)), n}); }
function skillNewKey(){ try{ const st = skillRevealState(); const f = (st.fresh || [])[0]; return f && !SKILL_NEW_SKIP.has(f.k) && !hiddenSkillSet().has(f.k) ? f.k : ''; }catch(e){ return ''; } }
function undiscoveredSkillsOf(d){ const e = d && d.effects; if(!e || (typeof adminModeEnabled !== 'undefined' && adminModeEnabled)) return []; const met = skillMetNow(); if(!met) return [];
  return Object.keys(e).filter(k=>{ if(!skillValOn(e[k]) || met.has(k) || UI18_NOT_SKILL.has(k)) return false; return plainSkillDefKeys().has(k); }); }
function cheat2State(){ const ls = cheat2Ls(); let st = null; try{ st = JSON.parse((ls && ls.getItem(CHEAT2_KEY)) || 'null'); }catch(e){}
  st = st && typeof st === 'object' ? st : {}; if(!st.seal || typeof st.seal !== 'object') st.seal = {}; if(!Array.isArray(st.flags)) st.flags = [];
  st.sent = +st.sent || 0; st.clock = +st.clock || 0; return st; }
function cheat2Put(st){ const ls = cheat2Ls(); try{ if(ls) ls.setItem(CHEAT2_KEY, JSON.stringify(st)); }catch(e){} }
async function checkGameVersion(force){
  if(typeof location === 'undefined' || !/^https?:/.test(location.protocol) || BUILD_ID.startsWith('__')) return null;
  if(_baselineHash === null && IntegrityM && IntegrityM.cardDataHashAsync){ try{ const h = await IntegrityM.cardDataHashAsync(CARD_DEFS_BASELINE); if(_baselineHash === null) _baselineHash = h; }catch(e){} }
  if(!cardDataIntact()){
    versionBanner('bad', 'This copy of the game’s card data is damaged. Reload to get a clean copy.', 'Reload', ()=> location.reload());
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
  if(v.build !== BUILD_ID){
    if(ui27UpdateSettled(v.build)) return 'stale-stamp';
    versionBanner('update', 'A new version of Bramblewood is out.', 'Update', ()=> ui27GoUpdate(v.build));
    return 'outdated';
  }
  if(v.cardHash && v.cardHash !== baselineCardHash()){
    versionBanner('bad', 'The card data for this version doesn’t check out. Reload, and tell us if this keeps happening.', 'Reload', ()=> location.reload());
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
function ui23NoNumbers(a, b){ const A = String(a || '').split(/(\d+)/), B = String(b || '').split(/(\d+)/); if(A.length !== B.length) return String(a || '').replace(/\d+/g, 'N');
  return A.map((t, i)=> i % 2 && t !== B[i] ? 'N' : t).join(''); }
function easterEggMaskDef(d){ return {id:'ee-mask', name:'???', icon:'🥚', cost:0, wait:0, attack:0, health:0, effects:{}, archetypes:[], species:[], rarity:d.rarity, flavor:'', locked:true}; }
function rw3Keys(){ return [...new Set(Object.keys(rw3State.r || {}).concat(Object.keys(rw3State.f || {})))]; }
function rw3IsBaby(d){ if(!d || d.kind !== 'baby' || d.token || isEasterEgg(d) || rw3IsReward(d)) return false; const k = cardSourceOf(d).kind; return k === 'pack' || k === 'base' || k === 'unsorted'; }
function c18StarPathSection(){ return {key:'starpath', order:[9992,0,0,''], label:TX('ui.c18-pill-starpath'), tip:TX('ui.c18-sec-starpath-tip')}; }
function phylumOf(d){ const sp = (d && d.species) || []; const ph = [...new Set(sp.map(speciesPhylum))]; return ph.join(' & ') || ''; }
function codexSeparateAllowed(){ return adminModeEnabled || playerMapReach() >= 10; }
function packTierName(t){ const id = Object.keys(PACK_TIER_POOL).find(k=> PACK_TIER_POOL[k] === t); const p = id && SHOP_PACKS_DEFAULT.find(x=> x.id === id); return p ? p.name : null; }
function migrateWorthyToBounty(d){
  if(!d || typeof d !== 'object') return d;
  const keys = ['effects', 'equip', 'granted'].filter(k=> d[k] && wtbHasWorthy(d[k]));
  const snap = d.deletedSnapshot && typeof d.deletedSnapshot === 'object' ? migrateWorthyToBounty(d.deletedSnapshot) : d.deletedSnapshot;
  if(!keys.length && snap === d.deletedSnapshot) return d;
  const out = Object.assign({}, d); keys.forEach(k=>{ out[k] = wtbFix(d[k]); }); if(snap !== d.deletedSnapshot) out.deletedSnapshot = snap;
  return out;
}
function en5StatusBadges(c, badges){ const on = String((c && (c.en5On != null ? c.en5On : c._en5On)) || '').split(',').filter(k=> EN5_STATE_KEYS[k] && !ENG25_STATE_CHIPS.has(k));
  on.forEach(k=> badges.push(`<span class="abadge en5-state" data-en5="${k}" title="${escapeAttr(TX('ui.en5-state-on-tip', {skill: TX('ui.skn-' + EN5_STATE_KEYS[k].tx)}))}">${EN5_STATE_KEYS[k].ico}</span>`)); }
function fullCardHTML(defId, liveCard, opts){
  opts = opts || {};
  let d = opts.draftDef ? opts.draftDef : opts.shownLevel != null && isFinite(opts.shownLevel) ? defAtShownLevel(defId, opts.shownLevel) : getCardDefs()[defId];
  if(!d) return '';
  if(opts.foe) d = maskHiddenSkills(bt3Foe(d));
  const hv = liveCard ? eng28HoverDef(d, liveCard) : null;
  const lines = describeEffects(hv ? hv.def : d, liveCard, {terse:true});
  if(hv) hv.spentLines.forEach(l=> lines.push(l));
  if(opts.sklead) lines.push(escapeHtml(TX('ui.sklead1-tag') + ' — ' + TX('ui.sklead1-tip')));
  const [rA, rB] = rarityStops(d.rarity||'common');
  const mechLine = inferMechanicLine(d);
  const abilityHTML = lines.length
    ? (mechLine!=='none'
        ? `<div class="mech-wrap mech-${mechLine}"><span class="mech-tag">${mechLine==='grace'?'🕊️ Ecclesia · Grace':mechLine==='exile'?'🌫 Scrapper · Exile':mechLine==='evolution'?'🧬 ' + escapeHtml(TX('ui.arch-evomax'))  :'😈 Devilry'}</span>${abilityListHTML(lines, ui33TriggerGloss((hv ? hv.full : d).effects, t=> !!hv && t.on === 'onReady' && !((hv.def.effects || {}).triggers || []).some(x=> JSON.stringify(x) === JSON.stringify(t))))}</div>`
        : `${abilityListHTML(lines, ui33TriggerGloss((hv ? hv.full : d).effects, t=> !!hv && t.on === 'onReady' && !((hv.def.effects || {}).triggers || []).some(x=> JSON.stringify(x) === JSON.stringify(t))))}`)
    : '';
  const liveC = liveCard ? (currentCardByUid(liveCard.uid) || liveCard) : null;
  const effAtk = liveC ? ((liveC.atk||0) + (liveC.rallyBonus||0) + (liveC.worshipBonus||0) + (liveC.phaseAtk||0) + (liveC.sk1Atk||0)   + pl1AuraAtk(liveC)  ) : d.attack;
  const baseAtk = Number(d.attack)||0, atkBonus = effAtk - baseAtk;
  const splitHTML = (total, base, plus, minus, cls)=> `<span class="${cls} ${amendCls(total, base)}">${total}</span> <span class="atk-split">(<span class="${cls}">${base}</span>${plus ? ` + <span class="atk-bonus" title="Bonus from skills and auras">${plus}</span>` : ''}${minus ? ` − <span class="stat-irr" title="Taken by Irradiation">${minus}</span>` : ''})</span>`;
  const atkIrr = liveC ? (liveC.irrAtk||0) : 0;
  let atkPlus = atkBonus + atkIrr, atkMinus = atkIrr; if(atkPlus < 0){ atkMinus -= atkPlus; atkPlus = 0; }
  const atkG = atkGlyphOf(d);
  const atkDisplay = (liveC && (atkPlus || atkMinus)) ? (atkIrr ? `${atkG} ${splitHTML(effAtk, baseAtk, atkPlus, atkMinus, 'atk-red')}` : `${atkG} <span class="atk-red ${amendCls(effAtk, baseAtk)}">${effAtk}</span> <span class="atk-split">(<span class="atk-red">${baseAtk}</span> ${atkBonus > 0 ? '+' : '−'} <span class="atk-bonus ${atkBonus < 0 ? 'is-neg' : ''}" title="Bonus from skills and auras">${Math.abs(atkBonus)}</span>)</span>`) : `${atkG}${effAtk}`;
  const hpDisplay = (()=>{ if(!liveCard) return `❤${d.health}`; const lc = liveC || liveCard, irr = lc.irrHp||0, base = Number(d.health)||0, mx = liveCard.maxHp;
    if(!irr && !lc.bossHpBonus) return `❤${Math.max(0,liveCard.hp)}/${mx}`;
    let plus = mx - base + irr, minus = irr; if(plus < 0){ minus -= plus; plus = 0; }
    return `❤${Math.max(0,liveCard.hp)}/${splitHTML(mx, base, plus, minus, 'hp-max')}`; })();
  const irrSkillsHTML = (()=>{ const m = liveC && liveC.irrSkills; if(!m || !Object.keys(m).length) return '';
    const nm = k=>{ if(k.startsWith('trigger ')) return 'Trigger (' + k.slice(8).replace(':', ' → ') + ')'; const pd = PASSIVE_DEFS.find(x=> x.key === k); return pd ? pd.label : k; };
    const val = v=> (typeof v === 'number' && v !== 1) ? ' ' + v : (v && typeof v === 'object' && !Array.isArray(v) && (v.count || v.amount || v.duration)) ? ' ' + (v.count || v.amount || v.duration) : '';
    const rows = Object.keys(m).map(k=>{ const r = m[k];
      if(r.to == null) return `<li><s>${escapeHtml(nm(k) + val(r.from))}</s> <span class="stat-irr">gone</span></li>`;
      if(JSON.stringify(r.to) === JSON.stringify(r.from)) return `<li>${escapeHtml(nm(k))} <span class="stat-irr">(weakened: one more point takes it)</span></li>`;
      return `<li><s>${escapeHtml(nm(k) + val(r.from))}</s> → ${escapeHtml(nm(k) + val(r.to))}</li>`; }).join('');
    return `<div class="irr-skills"><b>☢️ Irradiation${liveC.irradiation ? ` · ${liveC.irradiation} token${liveC.irradiation===1?'':'s'}` : ''}</b><ul>${rows}</ul></div>`; })();
  const pitchYieldHTML = opts.showPitchYield
    ? `<div class="pitch-yield-preview" title="What discarding this card into the graveyard would grant right now">🗑 Discard for ${pitchYieldPreviewHTML(defId)}</div>`
    : '';
  const visualDef = hv ? hv.full : d;
  const popLv = opts.showLevel ? (opts.shownLevel != null && isFinite(opts.shownLevel) ? opts.shownLevel : Number.isFinite(Number(visualDef.level)) && visualDef.level > 0 ? visualDef.level : getCardLevel(defId)) : null;
  const visualHTML = `<div class="card-pop-visual${popLv != null ? ' has-lv' : ''}">${cardTileHTML(Object.assign({}, visualDef, {locked:false}), {size:'full', extraClass:'card-pop-visual-tile' + (opts.lookClass ? ' ' + opts.lookClass : '')})}${popLv != null ? `<div class="levelbadge cp-lv" title="${escapeAttr('Level ' + popLv)}">Lv ${popLv}</div>` : ''}</div>`;
  const statCostParts = costBadgeParts(d);
  const liveDiffRow = (()=>{ if(!liveC) return '';
    const parts = [];
    if(atkPlus || atkMinus) parts.push(`<span class="atk">${atkDisplay}</span>`);
    if(liveC.irrHp || liveC.bossHpBonus || (liveCard && (liveCard.hp !== Number(d.health) || liveCard.maxHp !== Number(d.health)))) parts.push(`<span class="hp${liveCard.hp < liveCard.maxHp ? ' amend-down' : ''}">${hpDisplay}</span>`);
    { const a = liveArmorOf(liveC), o = ownDefOf(d).effects||{}; if(a && (a.armor !== armorN(o.armor) || a.magic !== armorN(o.magicArmor))) parts.push(armorRowOf(d, a)); }
    return parts.length ? `<div class="statrow statrow-live">${parts.join('')}</div>` : ''; })();
  return `${visualHTML}
    <div class="tagrow"><span class="tag" style="background:linear-gradient(135deg, ${rA}, ${rB}); color:#1a1a1a;">${rarityDef(d.rarity||'common').label}</span>${displayTypesOf(d).map(a=>`<span class="tag">${ARCHETYPE_ICON[a]||'🌰'} ${a}</span>`).join('')}${(d.tags||[]).map(t=>`<span class="tag">${t}</span>`).join('')}</div>
    ${liveDiffRow}
    ${abilityHTML}${eng28LaterSkillsHTML(d)}${liveStatusGlossHTML(liveC)}${irrSkillsHTML}
    ${pitchYieldHTML}
    ${d.flavor?`<div class="flavor">${d.flavor}</div>`:''}
    ${opts.line ? `<div class="cp-line">${escapeHtml(opts.line)}</div>` : ''  }
    ${!liveCard && opts.logUid != null ? ui53StatusHTML(opts.logUid) : ''  }${liveCard ? cardActionLogHTML(liveCard.uid) : opts.logUid != null ? cardActionLogHTML(opts.logUid) : ''  }`;
}
function uiStickyAll(){ try{ const o = JSON.parse(localStorage.getItem(UI_FILTERS_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; }catch(e){ return {}; } }
function codexAnimalOptionsHTML(defs){
  const n = {}; Object.values(defs).forEach(d=>{ if(!d || d.test || !d.animal) return; const g = animalGroupOf(d.animal); n[g] = (n[g] || 0) + 1; });
  return Object.keys(n).sort().map(g=> `<option value="${escapeAttr(g)}" ${codexFilter.animal===g?'selected':''}>${escapeHtml(animalCap(g))} (${n[g]})</option>`).join('');
}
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
function toggleCodexStats(){ codexStatsOpen = !codexStatsOpen; refreshCodexStats(); }
function codexWireGridClick(gridEl){
  if(gridEl._cxClick) return; gridEl._cxClick = true;
  gridEl.addEventListener('click', e=>{ if(Date.now() - codexSwipedAt < 400) return; const t = e.target && e.target.closest && e.target.closest('.card-tile'); if(t && gridEl.contains(t)) openCardDetail(t.getAttribute('data-defid'), {codex:true}); });
}
function skillFamilyId(key){ return skillFamilies().byKey.get(key) || key; }
function cardBR(id, d){ try{ return Math.round(ratingWeightOf(d) * ratingLevelFactor(getCardLevel(id)) * 10) / 10; }catch(e){ return 0; } }
function codexKeepInView(el){ try{ const r = el.getBoundingClientRect(); if(r.top < 0) el.scrollIntoView({block:'start', behavior: reducedMotion() ? 'auto' : 'smooth'}); }catch(e){} }
function bwArtFail(img){
  const f = img.nextElementSibling; img.style.display = 'none'; img.style.visibility = ''; if(f) f.style.display = 'flex';
  if(!img.isConnected) return; const n = +img.dataset.artTry || 0; img.dataset.artTry = n + 1; bwArtRetry.add(img);
  if(n < 3) setTimeout(bwArtRetryAll, 2000 * Math.pow(3, n));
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
function ownDefOf(d){ return d && d.derivedFrom && (d.granted || String(d.id).includes('~dv')) ? getCardDefs()[d.derivedFrom] || d : d; }
function cp1Out(k, r){ const sd = (typeof skillDefOf === 'function' && skillDefOf(k)) || {}, skill = sd.label || k;
  return {on: r.on, inl: r.on || !r.left ? undefined : '\u2212' + r.left, tip: r.on ? TX('ui.countpip1-on', {skill}) : TX('ui.countpip1-tip', {skill, n: r.left, what: TX('ui.countpip1-w-' + k)})}; }
function skillIntroMaps(keys){
  const defs = getCardDefs(), want = new Map(), out = {};
  keys.forEach(k=>{ const sd = SKILL_DEFS.find(x=> x.key === k) || PASSIVE_DEFS.find(x=> x.key === k); if(sd) want.set(k, sd); });
  for(const m of CONQUEST_MAPS){ if(m.reserved) continue;
    for(const n of m.nodes) for(const id of Object.keys(n.deck || {})){ const d = defs[id]; if(!d || !d.effects) continue;
      want.forEach((sd, k)=>{ if(out[k]) return; let v; try{ v = sd.get ? sd.get(d.effects) : d.effects[k]; }catch(e){} if(v !== undefined && v !== null && v !== false && v !== 0) out[k] = m; }); }
    if(Object.keys(out).length === want.size) break; }
  return out;
}
function mapFocusKeys(n){ const c = mapFocusCfg && mapFocusCfg[n]; return (Array.isArray(c) ? c : MAP_FOCUS_SKILLS[n] || []).slice(0, 3); }
function mcxScrollHTML(m, S, open){
  const num = mapNumberOf(m.id), f = mcxFights(m, S.pr);
  return `<article class="mx-scroll map-theme-${escapeAttr(m.id)}${open ? ' is-open' : ''}" data-mxs="m:${escapeAttr(m.id)}"><button type="button" class="mx-roll" aria-expanded="${!!open}">
    <span class="mx-thumb" aria-hidden="true">${m.icon}</span><span class="mx-t"><b>${escapeHtml(m.name)}</b><small>${escapeHtml(m.sub ? TX('ui.ui54-side') : TX('ui.pg-map-n', {n: num ?? '?'}))} · ${escapeHtml(TX('ui.ui54-cleared', {n: f.done, total: f.n}))}</small></span><i class="mx-rod" aria-hidden="true"></i></button>
    <div class="mx-fold"><div class="mx-in">${open ? mcxMapBody(m, S) : ''}</div></div></article>`;
}
function card2MaxLevel(id){
  const b = copyBaseDef(id); if(!b) return 0;
  if(adminModeEnabled) return cardMaxLevel(b) === 10 ? LIMIT_BREAK_LEVEL : cardMaxLevel(b);
  if(b.token) return cardBaseLevel(b);
  return (myCardCopies[id] || []).filter(Boolean).reduce((m, c)=> Math.max(m, copyLevel(id, c)), getCardLevel(id));
}
function edit1DefaultLv(c){ return Math.min(11, Math.max(1, cardBaseLevel(c || editingCard) + 1)); }
function viewerHandPid(m){ return (m && m.mode==='liveRanked') ? (m.liveMySeat||1) : activePlayerId(m); }
function currencyShown(k){ if(k === 'blossoms') return blossomsShown();   return !(k === 'kroon' && KROONI_RETIRED && !(typeof adminModeEnabled !== 'undefined' && adminModeEnabled)); }
function achievementRewardChipsHTML(reward, achvId){
  return Object.keys(reward).map(kind=>{
    const meta = CURRENCY_META[kind]; if(!meta) return '';
    return `<span class="hud-pill forge-cur-${kind}">${meta.glyph} +${reward[kind]}</span>`;
  }).join('') + cos2AchvChipsHTML(achvId);
}
function achievementFactionCards(achvId){ try{ return (FACTION_REWARD_TRACK.achievements || {})[achvId] | 0; }catch(e){ return 0; } }
function cloudPendingChanged(){ try{ ui12RefreshFrontLock(); }catch(e){} }
function ui12CloudLoading(){ return cloudPendingNow() || (ui12ExpectCloud && !ui12CloudInitDone && Date.now() - ui12LoadT0 < 30000); }
function resetCloudIdentity(){
  cloudUserId = null; cloudIsAnonymous = true; cloudUserEmail = null; cloudUserLabel = null; cloudUserAvatar = null;
  cloudSessionUser = null;
  if(typeof socialTeardown==='function') socialTeardown();
  cloudCardAdmin = false; try{ syncAdminModeToAccount(); }catch(e){}
  try{ cloudPremium = false; }catch(e){}
  if(typeof matchHistoryList!=='undefined') matchHistoryList = null;
  setCloudPill(true, 'Playing as guest — progress saved on this device');
}
function net1Serial(key, job){
  const s = NET1_SERIAL[key] || (NET1_SERIAL[key] = {flight: null, queued: null});
  if(s.queued) return s.queued;
  const p = (s.flight || Promise.resolve()).then(()=>{ s.queued = null; return job(); });
  s.queued = p;
  const tail = p.then(()=>{}, ()=>{}).then(()=>{ if(s.flight === tail) s.flight = null; });
  s.flight = tail;
  return p;
}
function deckToRow(d, uid, cols){
  const row = {id: d.id, profile_id: uid, name: String(d.name || 'Deck').slice(0, 40), character_id: d.characterId || null, leader_id: d.leaderId || null,
    counts: d.counts || {}, updated_at: new Date(Number(d.updatedAt) || Date.now()).toISOString()};
  if(cols && cols.looks === false && d.looks && Object.keys(d.looks).length) row.counts = Object.assign({}, row.counts, {[DECK_META_KEY]: {looks: d.looks}});
  if(cols && cols.looks !== false) row.looks = d.looks || null;
  if(cols && cols.deleted_at !== false) row.deleted_at = null;
  return row;
}
async function cloudSignInWithGoogle(){
  if(!sbClient) throw new Error('Cloud sync is not available right now.');
  fix3RememberAuthReturn();
  const { error } = await sbClient.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.href.split('#')[0] } });
  if(error) throw error;
}
function spendEnergy(cost){
  if(ui17InfiniteEnergy()){ try{ refreshEnergyHud(); }catch(e){} return true; }
  const s = settleEnergy();
  if(s.current < cost) return false;
  s.current -= cost;
  saveEnergyState(s);
  refreshEnergyHud();
  try{ fxHook('energySpend', cost); }catch(e){}
  return true;
}
function playAgainEnergyAttrs(m){
  if(!m || m.mode !== 'conquest' || !m.conquestNode || m.proFight || (m.refDeck && refPlayActive())) return '';
  const f = findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId); if(!f) return '';
  const c = fightEnergyCost(f.map, f.node), short = currentEnergy() < c;
  if(!m.adminTest && isDailyDungeonMap(f.map) && dungeonTicketsLeft() <= 0) return `data-energy-cost="${c}" data-no-keys="1" aria-disabled="true" title="${escapeAttr(dungeonNoKeysText())}"`;
  return `data-energy-cost="${c}" ${short ? 'aria-disabled="true"' : ''} title="${escapeAttr(short ? `Needs ${c}⚡; you have ${currentEnergy()}⚡.` : `Fight ${f.node.name} again · ${c}⚡`)}"`;
}
function prestigeUpCard(defId){
  const tier = nextPrestigeTier(defId);
  if(!tier || getCardLevel(defId)<10 || !canAffordPrestige(defId)) return false;
  myCurrencies.dust -= tier.cost.dust; myCurrencies.gold -= tier.cost.gold; saveCurrencies();
  myCardPrestige[defId] = getCardPrestige(defId)+1; saveCardPrestige();
  return true;
}
function rarityLessonPick(){
  const defs = getCardDefs(); let n = 0, best = null, bestI = -1;
  const floor = RARITY_TIER_BANDS.indexOf('veryrare');
  myUnlockedCardIds.forEach(id=>{ const d = defs[id]; if(!d || d.token || d.test || d.hero || d.cardType === 'materia') return; n++;
    const i = RARITY_TIER_BANDS.indexOf(d.rarity || 'common'); if(i >= floor && i > bestI){ best = d; bestI = i; } });
  return n > RARITY_LESSON_MIN_CARDS && best ? best : null;
}
function ownsShiny(id){ return (myCardCopies[id]||[]).some(c=> c && c.shiny); }
function copyTreatmentBonus(d, copy){
  let b = 0; copy = copy || {};
  if(copy.foil){ const f = copy.finish && copy.finish !== 'auto' ? copy.finish : ((holoClass(d).match(/holo-(\w+)/) || [])[1] || 'rainbow'); b += FINISH_BONUS[f] || 1; }
  if(copy.shiny) b += 1;
  if(copy.skin) b += 1;
  if(d && d.artExtended) b += 1;
  return b;
}
function testRulesStored(){ try{ return JSON.parse(localStorage.getItem('bramblewood_test_rules_v1') || '{}') || {}; }catch(e){ return {}; } }
function spendForgeCredit(defId, used, uid){
  const c = forgeCreditOf(defId); myForgeCredit[defId] = {dust: Math.max(0, c.dust - (used.dust||0)), gold: Math.max(0, c.gold - (used.gold||0))}; if(!myForgeCredit[defId].dust && !myForgeCredit[defId].gold) delete myForgeCredit[defId]; saveForgeCredit(); }
function rollCastleDrop(mapId, node){
  const map = CONQUEST_MAPS.find(m=> m.id === mapId); if(!map || !node) return null;
  const home = map.sub ? map.parent : map.id, k = baseKind(node.kind || 'skirmish');
  if(Math.random() >= (CASTLE_DROP_CHANCE[k] || 0)) return null;
  const owned = ownedDropCastles(), pool = Object.values(CHARACTER_DEFS).filter(ch=> ch && ch.drop && ch.drop.map === home); if(!pool.length) return null;
  const fresh = pool.filter(ch=> !owned.has(ch.id)), pick = (fresh.length ? fresh : pool)[Math.floor(Math.random() * (fresh.length || pool.length))];
  return {id: pick.id, kind: grantDropCastle(pick.id)};
}
function characterPickerHTML(){
  return `<div class="char-picker">${Object.values(CHARACTER_DEFS).map(ch=>`
    <div class="char-card ${ch.id===myCharacterId?'selected':''}" data-charid="${ch.id}">
      ${cardTileHTML(ch, {isCastle:true, magnetic:true, extraClass:'castle-picker-tile'})}
      <div class="desc">${characterDescHTML(ch)}</div>
    </div>`).join('')}</div>`;
}
function brambleUsage(){
  const use = new Map(), add = (id, k)=>{ if(!id) return; if(!use.has(id)) use.set(id, new Set()); use.get(id).add(k); };
  try{ CONQUEST_MAPS.forEach(m=> (m.nodes || []).forEach(n=>{ const kind = baseKind(n.kind || 'skirmish'); if(kind === 'tutorial') return;
    let id = null; try{ id = nodeCastleId(n); }catch(e){ id = n.characterId || null; }
    add(id || 'castle', (m.tower || m.endless) ? 'tower' : (kind === 'boss' || kind === 'finalboss') ? 'boss' : 'skirmish'); })); }catch(e){}
  return use;
}
function nextDeckSlotStep(){ const n = deckSlotsOwned(); return DECK_SLOT_STEPS.find(s=> s.slot === n + 1) || null; }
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
function deckSlotDenied(btn){
  if(deckSlotFree()) return false;
  try{ if(btn) denyShake(btn); }catch(e){}
  { const n = deckSlotsOwned(); showToast(n === 1 ? TX('toast.ui4-slot-needed-1') : TX('toast.ui4-slot-needed', {n}), 'warn'); }
  const p = document.getElementById('campDeckSlots'); if(p){ p.classList.remove('is-ping'); void p.offsetWidth; p.classList.add('is-ping'); try{ p.scrollIntoView({block:'nearest', behavior: reducedMotion() ? 'auto' : 'smooth'}); }catch(e){} }
  return true;
}
function copyRefineRank(c){
  if(!c || !c.foil) return 0;
  const i = REFINE_LADDER.findIndex(r=> r.key === (c.finish || 'auto'));
  return i < 0 ? 1 : i;
}
function decodeDeckCode(str){
  const raw = (str||'').trim();
  if(!raw) return {ok:false, reason:'Empty code.'};
  if(!raw.startsWith(DECK_CODE_PREFIX)) return {ok:false, reason:'Not a Bramblewood deck code (missing the "'+DECK_CODE_PREFIX+'" prefix).'};
  let payload;
  try{ payload = JSON.parse(b64DecodeUnicode(raw.slice(DECK_CODE_PREFIX.length))); }
  catch(e){ return {ok:false, reason:'Could not read that code — it looks corrupted or truncated.'}; }
  if(!payload || typeof payload!=='object') return {ok:false, reason:'Could not read that code — it looks corrupted or truncated.'};
  const warnings = [];
  const defs = getCardDefs();
  const characterId = (payload.c && CHARACTER_DEFS[payload.c]) ? payload.c : (warnings.push('Unknown bramble — defaulted to the starting bramble.'), 'castle');
  let leaderId = null;
  if(payload.l){
    if(defs[payload.l]) leaderId = payload.l;
    else warnings.push('The Leader card in this code no longer exists — imported with no Leader.');
  }
  const counts = {};
  let droppedCards = 0;
  Object.keys(payload.d||{}).forEach(id=>{
    const n = Math.max(0, Math.min(60, Math.round(Number(payload.d[id])||0)));
    if(n<=0) return;
    if(!defs[id]){ droppedCards++; return; }
    counts[id] = n;
  });
  if(droppedCards>0) warnings.push(`${droppedCards} card${droppedCards===1?'':'s'} in this code no longer exist${droppedCards===1?'s':''} and were skipped.`);
  const name = (typeof payload.n==='string' && payload.n.trim()) ? payload.n.trim().slice(0,40) : 'Imported Deck';
  return {ok:true, deck:{name, characterId, leaderId, counts}, warnings};
}
function saveMyProfile(p){ try{ localStorage.setItem('bramblewood_arena_profile', JSON.stringify(p)); }catch(e){} myProfile = p; }
function nav1PlayTabs(){ const pg = nav1PlayPage();
  if(pg === 'dr') return [tabOpen('raid') && 'raid', dungeonsTabOpen() && 'dungeons'].filter(Boolean);
  if(pg === 'arena') return [];
  const more = [tabOpen('arena') && 'practice', expeditionOpen() && 'expedition'  , (adminModeEnabled || featureUnlocked('testlab')) && 'sandbox'].filter(Boolean);
  return more.length ? ['conquest', ...more] : []; }
function dungeonDeckCount(run){ return Object.values(run.deckCounts).reduce((a,b)=>a+b, 0); }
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
function liveReportCancel(){ if(liveReportTimer){ clearTimeout(liveReportTimer); liveReportTimer = null; } }
function liveDisputeSend(m){
  m.liveReported = true; liveReportCancel();
  return sbClient.rpc('dispute_live_match', {p_match_id: m.liveMatchId}).then(r=> r.error && rpcMissing(r.error)
    ? sbClient.rpc('report_live_match_result_v2', {p_match_id: m.liveMatchId, p_winner_id: null}) : r)
    .then(r=> r && !r.error ? r.data : null, ()=> null);
}
function pzRegisterSave(){ const Z = typeof BramblewoodPuzzle !== 'undefined' ? BramblewoodPuzzle : null; if(Z && !PROGRESS_KEYS.includes(Z.KEY)){ PROGRESS_KEYS.push(Z.KEY); PROGRESS_MERGE_KEYS[Z.KEY] = Z.merge; } }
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
function factionVoice(){ const f = loadFactionChoice(); return f === 'hummingbirds' ? 'aurelia' : f === 'otters' ? 'shieldback' : (Math.random() < 0.5 ? 'shieldback' : 'aurelia'); }
function playFactionWarning(text){ const id = 'warn:' + text.slice(0, 24); DIALOGUES[id] = {lines:[{who:factionVoice(), text}]}; return playDialogue(id); }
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
function cpuAiLevelOfMatch(m){ if(!m) return 1; if(m.aiLevel != null) return m.aiLevel; if(m.mode === 'tutorial') return 0;
  if(m.conquestNode){ try{ const f = findConquestNode(m.conquestNode.mapId, m.conquestNode.nodeId); if(f && f.node) return cpuAiLevelForNode(m.conquestNode.mapId, f.node); }catch(e){} }
  return 1; }
function baseBrambleHp(node){
  const m = mapOfNode(node); if(!m || m.sub || mapNumberOf(m.id) !== 0 || !node) return null;
  const k = baseKind(node.kind || 'skirmish'); if(k === 'tutorial') return null;
  if(k === 'skirmish'){ const sk = m.nodes.filter(n=> baseKind(n.kind || 'skirmish') === 'skirmish'), i = Math.max(0, sk.findIndex(n=> n === node || n.key === node.key)); return BASE_BRAMBLE_HP.skirmish[Math.min(i, BASE_BRAMBLE_HP.skirmish.length - 1)]; }
  return k === 'elite' ? BASE_BRAMBLE_HP.elite : BASE_BRAMBLE_HP.boss;
}
function skirmishTargetBand(mapId, node){
  const rc = roadCurveTarget(mapId, node); if(rc) return Object.assign({curve: true}, rc);
  const t = skirmishTargetWinRate(mapId, node); return {t, lo: Math.max(0, t - .12), hi: Math.min(1, t + .12), role: baseKind(node.kind) || 'skirmish', curve: false};
}
function tf20RowN(k, v){ const d = TF20_N[k][1], n = v === true ? d : Math.round(Number(v)) || d; return k === 'stalactites' || k === 'timberfall' ? Math.min(100, n) : Math.max(1, Math.min(5, n)); }
function weatherGradeOf(id, r){ r = r || {}; if(id === 'heatwave') return Math.max(1, Math.min(3, Number(r.heatLevel) || 1)); if(id === 'frozen') return Math.max(1, Number(r.frostCount) || 1, Number(r.frostWait) || 1); if(id === 'fog') return Number(r.fogOdds) >= 50 ? 2 : 1; return 1; }
function boonCountOf(deck, id){ try{ return boonDefOf(id) ? selfishBoonCount(getCardDefs(), deck || {}, id) : null; }catch(e){ return null; } }
function gainOfLevel(L){ return gainTableAt(FORGE_MEAN_GAIN, L); }
function referenceBaseDefs(){ const out = Object.assign({}, CARD_DEFS_BASELINE, liveCards); if(typeof liveDeletes !== 'undefined' && liveDeletes) Object.keys(liveDeletes).forEach(id=>{ delete out[id]; }); return out; }
function bwCardNotesApply(notes){ Object.keys(notes || {}).forEach(id=>{ const d = CARD_DEFS_BASELINE[id]; if(d && d.creatorNote == null) d.creatorNote = notes[id]; }); invalidateCardDefs(); }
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
function edEditCardBtnHTML(id){ return `<button type="button" class="ed-edit-card" data-ed-edit="${escapeAttr(id)}" title="${escapeAttr(TX('ui.ed-edit-card-tip'))}" aria-label="${escapeAttr(TX('ui.ed-edit-card'))}">✏️</button>`; }
function saveQuestState(q){ try{ localStorage.setItem(QUESTS_KEY, JSON.stringify(q)); }catch(e){} }
function claimQuest(kind, id){
  const q = loadQuestState();
  if(kind==='daily'){
    const x = q.dailyList.find(n=> n.id === id); if(!x || q.claimedDaily.includes(id) || dailyNoticeProgress(q, x) < x.goal) return;
    q.claimedDaily.push(id); saveQuestState(q);
    const rw = QUEST_RANK_REWARD[x.rank] || QUEST_RANK_REWARD.C;
    Object.entries(rw).forEach(([k,v])=>{ if(k !== 'xp') grantCurrency(k, v); });
    awardXp(rw.xp || 20, 'quest');
    { const n = QUEST_KIT_ITEMS.daily[x.rank] || 0; if(n) grantKitItems(n); }
    try{ const c = QUEST_RAID_TICKET_CHANCE[x.rank] || 0; if(c > 0 && featureUnlockedSafe('raid') && Math.random() < c) grantRaidTicketItems(1); }catch(e){}
    try{ res4TrailOnNotice(x.rank, q.claimedDaily.length); }catch(e){}
    refreshQuestBadge(); return {title: QUEST_SHOWN_RANKS.has(x.rank) ? 'Rank ' + x.rank + ' notice!' : 'Quest complete!', reward: Object.fromEntries(Object.entries(rw).filter(([k])=> k !== 'xp')), xp: rw.xp || 20};
  }
  const claimed = kind==='daily' ? q.claimedDaily : q.claimedWeekly;
  const tier = visibleQuestTiers(kind, q).find(t=> t.quests.some(x=> x.id===id)); if(!tier) return;
  const quest = tier.quests.find(x=> x.id===id);
  if(claimed.includes(id) || (q[kind][quest.counter]||0) < quest.goal) return;
  claimed.push(id); saveQuestState(q);
  Object.entries(tier.reward).forEach(([k,v])=> grantCurrency(k, v));
  const tierIdx = QUEST_TIERS[kind].indexOf(tier);
  const xp = (kind==='daily' ? [100,60,30] : [400,250,120])[tierIdx] || 20; awardXp(xp, 'quest');
  if(kind === 'weekly' && tier.quests.every(z=> claimed.includes(z.id))){ grantKitItems(QUEST_KIT_ITEMS.weekly[tierIdx] || 0);
    if(tierIdx < 2) try{ grantBeer(1, 'quest'); }catch(e){}
    try{ res4TrailOnWeeklyTier(tierIdx); }catch(e){} }
  refreshQuestBadge();
  return {title: kind === 'weekly' ? 'Weekly quest complete!' : 'Quest complete!', reward: Object.assign({}, tier.reward), xp};
}
function questMarkSeen(id){ if(!id) return; try{ const st = questSeenSet(); if(st.has(id)) return; st.add(id); localStorage.setItem(QUEST_SEEN_KEY, JSON.stringify([...st].slice(-400))); }catch(e){} }
function questNewTag(id, seen){ return seen.has(id) ? '' : `<span class="qn-new" data-new-for="${escapeAttr(id)}" aria-label="New">NEW!</span>`; }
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
function arenaModeTile(id, ico, lbl, tip, extra, cls){ return `<button type="button" class="ar3-mode ${cls || ''}" id="${id}" title="${escapeAttr(tip)}"><span class="ar3-mode-ico" aria-hidden="true">${ico}</span><span class="ar3-mode-lbl">${lbl}</span>${extra || ''}</button>`; }
function endlessDungeon(cfg){
  const n = cfg.floors || 50, nodes = [], fk = f=> `${cfg.keyNo != null ? cfg.keyNo : cfg.mapNumber}-${cfg.code}-${f}`;
  for(let f = 1; f <= n; f++){
    const th = cfg.themeOf ? cfg.themeOf(f) : null;
    const boss = f % 10 === 0, deck = th ? Object.assign({}, (boss && th.bossDeck) || th.deck) : Object.assign({}, cfg.deck, boss ? cfg.bossAdds : {});
    const thRules = th ? ((boss && th.bossRules) || th.rules) : null;
    nodes.push({key:fk(f), kind: boss ? 'miniboss' : 'skirmish', name: boss ? `${cfg.bossName}, floor ${f}` : `${th ? th.name : cfg.name}, floor ${f}`,
      icon: boss ? cfg.bossIcon : (th ? th.icon : cfg.icon), deck, hqHp: Math.round((cfg.baseHq||40) + f*3 + (boss ? 20 : 0)), floor: f, code: `${cfg.mapNumber}-${cfg.code}-${f}`,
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
function secretCurrentLinks(mapId, key){ const p = cleanSecretPatch(((nodeEdits[mapId]||{}).patches||{})[key]); return Array.isArray(p.requires) ? p.requires.slice() : secretDesignedLinks(mapId, key); }
function showAmbushPop(hb){ document.querySelectorAll('.ambush-pop').forEach(x=> x.remove()); const el = document.createElement('div'); el.className = 'ambush-pop'; el.setAttribute('role', 'alertdialog'); el.setAttribute('aria-label', 'Ambush!'); el.innerHTML = ambushPopHTML(hb); document.body.appendChild(el); pzCall('wayAmbush', el, hb, conquestSelectedMap);   return el; }
function mfxSoundOk(key){
  const now = performance.now(); mfxState.stamps = mfxState.stamps.filter(t=> now - t < 1500);
  if(now - mfxState.last < 110 || mfxState.stamps.length >= 5) return false;
  if(key){ if(mfxState.per[key] && now - mfxState.per[key] < 260) return false; mfxState.per[key] = now; }
  mfxState.last = now; mfxState.stamps.push(now); return true;
}
function mfxSmoke(f){
  for(let i = 0; i < 3; i++){ const s = document.createElement('i'); s.className = 'mfx-smoke'; s.style.setProperty('--dx', ((i - 1) * 6 + (Math.random() - 0.5) * 4).toFixed(1) + 'px'); s.style.animationDelay = (i * 0.14) + 's'; f.appendChild(s); setTimeout(()=> s.remove(), 1900); }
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
function currentSeason(){
  try{ const q = new URLSearchParams(location.search).get('season'); if(['spring','summer','autumn','winter'].includes(q)) return q; }catch(e){}
  const mo = new Date().getMonth(); return mo <= 1 || mo === 11 ? 'winter' : mo <= 4 ? 'spring' : mo <= 7 ? 'summer' : 'autumn';
}
function mapPawnStop(){ try{ if(mapPawnTl) mapPawnTl.kill(); }catch(e){} mapPawnTl = null; mapPawnTimers.forEach(t=> clearTimeout(t)); mapPawnTimers = []; }
function dungeonFloorWon(mapId, floor){ const best = dungeonBestFloor(mapId), s = loadDungeonTickets(); s.best = s.best || {};
  s.best[mapId] = Math.max(best, floor | 0); saveDungeonTickets(s); }
function dungeonKeyBadge(n){
  n = Math.max(0, Math.round(Number(n) || 0));
  return {n, text: String(n), empty: n <= 0, tip: `${dungeonTabLabel()} · ${n > 0 ? TX('ui.dungeon-keys-count', {n, cap: dungeonKeyCap()}) : dungeonNoKeysText()}`};
}
function gdOpenTypes(){ return CoopM ? Object.keys(CoopM.DUNGEONS).filter(id=> gdPlayerOpen(id)) : []; }
function gdWantLocal(){ const c = document.getElementById('gdLocalOpt'); return !(sbClient && isSignedIn()) || !!(c && c.checked); }
async function gdProbeServer4p(){
  if(GD.server4p != null || !sbClient) return GD.server4p;
  try{ const { error } = await sbClient.rpc('join_coop_room_v2', {p_code: 'ZZZZZZ'}); GD.server4p = !(error && rpcMissing(error)); }catch(e){ GD.server4p = false; }
  return GD.server4p;
}
function gdLedger(){ try{ const o = JSON.parse(localStorage.getItem(GD_LEDGER_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; }catch(e){ return {}; } }
function renderDungeonsSubTab(body){
  const progress = loadConquestProgress(), s = loadDungeonTickets(), h = Math.max(1, Math.round(dungeonNextTicketMs() / 3600000));
  const cards = DAILY_DUNGEONS.map(dd=>{
    const map = dd.mapId && CONQUEST_MAPS.find(m=> m.id === dd.mapId);
    if(!map || dungeonHiddenFromPlayer(map)) return `<div class="dg-card is-soon"><div class="dg-diamond map-theme-mm">${compassDiamondSVG('dg' + dd.slot, true)}<span class="wd-ico">${dd.icon || '❔'}</span></div>
      <div class="dg-body"><b class="dg-name">A new dungeon</b><p class="dg-sub">${map ? '🚧 Coming soon. Something is still digging down there.' : mapIsCharted(dd.mapNumber) ? `🔒 Opens around Map ${dd.mapNumber}` : `🧭 ${UNCHARTED_LOCK}`}</p></div></div>`;
    const preview = !!map.preview, open = preview || isMapUnlocked(map, progress), f = dungeonFloorProgress(map, progress), run = f.done > 0, best = dungeonBestFloor(map.id);
    const parent = CONQUEST_MAPS.find(m=> m.id === map.parent);
    return `<div class="dg-card ${open ? '' : 'is-locked'} ${preview ? 'is-preview' : ''}">${preview ? '<span class="dg-admin-tag" title="Players see a &quot;Coming soon&quot; slot here until it is released">🛠️ Admin preview</span>' : ''}<div class="dg-diamond map-theme-${map.id}">${compassDiamondSVG('dg-' + map.id, !open)}<span class="wd-ico">${open ? map.icon : '🔒'}</span></div>
      <div class="dg-body"><b class="dg-name">${escapeHtml(map.name)}</b><span class="dg-where">Map ${dd.mapNumber}${parent ? ' · ' + escapeHtml(parent.name) : ''}</span>
        ${open ? `<div class="dg-floor"><span class="wc-bar"><span style="width:${f.total ? Math.round(100 * f.done / f.total) : 0}%"></span></span><span><b>Floor ${Math.min(f.total, f.done + 1)}</b> / ${f.total}${best ? ` · best: floor ${best}` : ''}</span></div>
          <div class="dg-acts"><button type="button" class="btn primary" data-dungeon-go="${map.id}">${preview ? '🛠️ Open (admin)' : s.n > 0 ? (run ? '🗝️ Keep climbing' : '🗝️ Enter') : '🗺️ Look at the map'}</button>${dungeonSweepBtnHTML(map)  }${run ? `<span class="dg-run">${f.done} cleared this climb</span>` : ''}</div>
          ${s.n > 0 ? '' : `<p class="dg-sub dg-nokeys" role="note">🗝️ ${escapeHtml(dungeonNoKeysText())  }</p>`}`
        : `<p class="dg-sub">🔒 ${map.entry && map.entry.after ? 'Clear' : 'Reach'  } ${parent ? escapeHtml(parent.name) : 'its map'} to open it.</p>`}</div></div>`;
  }).join('');
  const daily = dailyDungeonsOpen();
  body.innerHTML = `<div class="panel dungeons-panel">
    <div class="dg-head"><h2>🗝️ ${escapeHtml(dungeonTabLabel(progress))  }</h2><p class="panel-sub">${escapeHtml(daily ? TX('ui.dungeons-sub') : TX('ui.coop2-tab-sub'))  }</p></div>
    ${daily ? `<div class="dg-tickets" title="${escapeAttr(dungeonKeyRuleText())}">
      <span class="dg-tix" role="img" aria-label="${s.n}/${dungeonKeyCap()} 🗝️">${Array.from({length: Math.max(dungeonKeyCap(), s.n)}, (_, i)=> `<i class="${i < s.n ? 'on' : ''}">🗝️</i>`).join('')}</span>
      <span>${escapeHtml(TX('ui.dungeon-keys-row', {h}))}</span></div>` : ''}
    <div class="dg-list">${daily ? cards : ''}${groupDungeonCardsHTML()  }</div>
    ${towerCardHTML(progress)}
  </div>`;
  body.querySelectorAll('[data-dungeon-go]').forEach(b=> b.addEventListener('click', ()=>{
    conquestWorldView = false; conquestSelectedMap = b.dataset.dungeonGo; conquestSelectedNodeKey = null; playSubTab = 'conquest'; renderPlay(); }));
  body.querySelectorAll('[data-dungeon-sweep]').forEach(b=> b.addEventListener('click', e=>{ e.stopPropagation();
    const map = CONQUEST_MAPS.find(x=> x.id === b.dataset.dungeonSweep), node = dungeonSweepNode(map); if(!node) return;
    if(!isPremiumPlayer()) return dungeonSweepLocked(b);
    if(b.dataset.nokeys || dungeonTicketsLeft() <= 0) return dungeonNoKeys(b);
    openSweepMenu(b, map, node, nodeEnergyCost(map, node) || 1, body, {noIdle:true, after: ()=> renderDungeonsSubTab(body)}); }));
  body.querySelectorAll('[data-tower-replay]').forEach(b=> b.addEventListener('click', ()=>{
    const sel = body.querySelector('[data-tower-floor]'), map = CONQUEST_MAPS.find(m=> m.id === 'tw'); if(!map) return;
    const node = map.nodes[Math.max(0, Math.min(map.nodes.length - 1, (parseInt(sel && sel.value, 10) || map.nodes.length) - 1))];
    conquestWorldView = false; conquestSelectedMap = 'tw'; conquestSelectedNodeKey = node ? node.key : null; playSubTab = 'conquest'; renderPlay(); }));
}
function conquestPanTo(mapId, body, progress){
  const target = CONQUEST_MAPS.find(m=> m.id===mapId);
  if(!target || !isMapUnlocked(target, progress || loadConquestProgress())) return;
  if(mapId===conquestSelectedMap && !conquestPanTarget){ const c = document.getElementById('conquestMain'); if(c) c.scrollTo({top:0, behavior:'smooth'}); return; }
  if(mapId===conquestPanTarget) return;
  abandonMapLayoutEdit();
  const tok = ++conquestPanToken; conquestPanTarget = mapId;
  const from = CONQUEST_MAPS.findIndex(m=> m.id===conquestSelectedMap), to = CONQUEST_MAPS.indexOf(target);
  const dir = to > from ? 'right' : 'left';
  const mainEl = document.getElementById('conquestMain');
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const outMs = 110;
  const go = ()=>{ if(tok !== conquestPanToken) return; conquestPanTarget = null;
    conquestSelectedMap = mapId; conquestSelectedNodeKey = null; conquestPanDir = null; conquestPanAnim = reduce ? null : {dir, ms:170}; renderConquestSubTab(body); };
  if(mainEl && !reduce && mainEl.animate){
    const sx = dir==='right' ? -18 : 18;
    try{ mainEl.getAnimations().forEach(a=> a.cancel()); }catch(e){}
    mainEl.animate([{transform:'none', opacity:1}, {transform:`translateX(${sx}px)`, opacity:0}], {duration:outMs, easing:'ease-in', fill:'forwards'});
    setTimeout(go, outMs);
  } else go();
}
function swapRarityIndex(r){ const i = RARITY_TIER_BANDS.indexOf(r === 'basic' ? 'starter' : (r || 'common')); return i < 0 ? 1 : i; }
function loadRaidAttempts(){ try{ return JSON.parse(localStorage.getItem(RAID_ATTEMPTS_KEY)||'[]') || []; }catch(e){ return []; } }
function raidEditScaled(e, d){ try{ return RaidM && RaidM.migrateRaidScale ? RaidM.migrateRaidScale(e, d) : e; }catch(err){ return e; } }
function saveRaidPartAttempts(l){ try{ localStorage.setItem(RAID_PART_ATTEMPTS_KEY, JSON.stringify(l.slice(-500))); }catch(e){} }
async function adminRestartRaid(def){
  const now = Date.now(), cycle = RaidM.cycleOf(now);
  let live = false;
  if(typeof sbClient !== 'undefined' && sbClient && cloudCardAdmin){
    try{ const { error } = await sbClient.rpc('admin_restart_raid', {p_raid_id: def.id, p_instance: null}); live = !error; }catch(e){ live = false; } }
  if(live){ delete liveRaidRestarts[def.id + ':' + cycle]; try{ await liveRefreshRaidRestarts(def.id, cycle); }catch(e){} }
  else { const l = loadRaidLocalRestarts().filter(r=> r.cycle >= cycle - 1); l.push({raidId: def.id, cycle, instance: null, at: now}); try{ localStorage.setItem(RAID_RESTARTS_KEY, JSON.stringify(l.slice(-50))); }catch(e){} }
  return {live, at: now};
}
async function checkRaidFalls(){
  try{ if(typeof sbClient === 'undefined' || !sbClient || LiveData.available === false) return;
    const live = liveRaidDefs(); if(!live.length) return; const hardest = live[live.length - 1];
    const flags = loadDialogueFlags();
    for(const def of live){ const cycle = RaidM.cycleOf(Date.now()), inst = myRaidInstance(def, cycle);
      await liveRefreshRaidParts(def.id, cycle);
      const st = currentRaidStateFor(def); if(!st.defeated) continue;
      const key = 'raidFall:' + def.id + ':' + cycle + (st.gen ? ':g' + st.gen : '') + (inst > 1 ? ':i' + inst : ''); if(flags[key]) continue;
      setDialogueFlag(key, true);
      const rows = ((liveRaidParts[def.id + ':' + cycle] || {}).rows || []).slice().sort((a, b)=> (b.at||0) - (a.at||0)), last = rows[0];
      const fresh = last && Date.now() - (last.at||0) < 10*60*1000;
      showToast(TX('toast.has-fallen', {name: def.name, v2: last && last.name ? ` The last blow: ${last.name}.` : ''}), 'ok');
      if(fresh && def === hardest){ grantCurrency('dust', econPay('raids', 'dust', 5)); grantCurrency('gold', econPay('raids', 'gold', 4));   setTimeout(()=> showToast(TX('toast.for-being-there-when-it-fell'), 'ok'), 2600); }
    } }catch(e){}
}
function raidStageOpts(extra){ return Object.assign({fieldRules: raidStageFieldRules, fieldName: raidStageFieldName}, extra || {}); }
function raidNum(n){ return Math.round(Number(n) || 0).toLocaleString(raidLocale()); }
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
function raidTune(def, k){ const v = def && def.tuning && def.tuning[k]; return (typeof v === 'number' && isFinite(v)) ? v : RAID_TUNE_DEFAULTS[k]; }
function raidAllyLeaderOf(a){
  const defs = getCardDefs(); if(a.leaderId && defs[a.leaderId]) return a.leaderId;
  const cands = [...new Set(a.deck||[])].filter(id=> defs[id] && canLeadDef(defs[id])).sort((x, y)=> RARITY_TIER_BANDS.indexOf(defs[y].rarity||'common') - RARITY_TIER_BANDS.indexOf(defs[x].rarity||'common'));
  if(cands.length){ const id = cands[0]; const k = a.deck.indexOf(id); if(k >= 0) a.deck.splice(k, 1); return id; }
  const heroics = Object.keys(defs).filter(id=> defs[id].rarity === 'heroic' && !defs[id].test && !defs[id].token); return heroics.length ? heroics[(a.row * 7 + (a.name||'').length) % heroics.length] : null;
}
function raidStrikeBeatMs(){ return Math.max(18, Math.round((raidLowFx() ? 420 : 900) / raidSpeedOf())); }
function raidReplayReserveEnd(m){
  if(!m) return; m.replayReserve = null;
  (m._replayResUids || []).forEach(u=>{ if(m.replayCards) delete m.replayCards[u]; }); m._replayResUids = [];
}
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
function hatchEggCopy(id, uid, pick){
  const d = copyBaseDef(id) || getCardDefs()[id]; const pool = eggHatchPool(d); if(!pool.length) return null;
  const a = myCardCopies[id] || [], i = a.findIndex(c=> c && c.uid === uid); if(i < 0) return null;
  const into = pool[Math.floor((pick != null ? pick : Math.random()) * pool.length)] || pool[0], lv = copyLevel(id, a[i]);
  a.splice(i, 1); syncBestLevel(id); saveCardCopies();
  grantCardCopy(into.id);
  if(!myUnlockedCardIds.has(into.id)){ myUnlockedCardIds.add(into.id); try{ saveUnlockedCardIds(); }catch(e){} }
  try{ noteSighted([into.id]); }catch(e){}
  try{ if(copyModelOn()){ const b = myCardCopies[into.id] || [], nc = b[b.length - 1];
    if(nc){ nc.level = lv; nc.hatchedFrom = id; if(lv < cardBaseLevel(copyBaseDef(into.id))){ nc.hatch = 1; tutorialHatchlingIfAllZero(into.id); } else delete nc.hatch; syncBestLevel(into.id); saveCardCopies(); saveCardLevels(); } } }catch(e){}
  try{ invalidateCardDefs(); }catch(e){}
  return into;
}
function battleModePickerHTML(nid){
  const cur = conquestBattleModePick[nid] || CONQUEST_DEFAULT_MODE;
  return `<div class="battle-mode-picker" role="radiogroup" aria-label="Battle type">
    <div class="bmp-label">Battle type</div>
    <div class="bmp-options">${Registry.battleModes().map(v=>
      `<button type="button" class="btn small ${v.id===cur?'primary':'ghost'}" role="radio" aria-checked="${v.id===cur}" data-battlemode="${v.id}">${v.icon} ${v.label}</button>`).join('')}</div>
    <div class="bmp-blurb">${(Registry.battleMode(cur)||{}).blurb||''}</div>
  </div>`;
}
async function handInFight(m){
  if(!m || !m.fightSession || m.fightHandedIn) return;
  m.fightHandedIn = true;
  try{
    const result = {v:1, winner: m.winner, round: m.round, hp: {1: m.players[1].hq.hp, 2: m.players[2].hq.hp}, rank: m.conquestRankEarned || null, firstClear: !!m.fightFirstClear, cardsHash: currentCardDataHash(), seed: currentMatchSeed};
    let rec = null; try{ if(typeof cheat2FightRecord === 'function') rec = cheat2FightRecord(m); }catch(e){}
    const { data, error } = await sbClient.rpc('submit_fight', {p_session: m.fightSession, p_transcript: rec ? {v:1, actions: m.transcript || [], rec} : {v:1, actions: m.transcript || []}, p_result: result});
    m.fightHandIn = error ? 'error' : data;
  }catch(e){ m.fightHandIn = 'error'; }
  if(m.fightReward && !m.fightReward.settled){
    if(m.fightHandIn === 'accepted') await settleFightReward(m); else fightRewardPayLocal(m);
  }
}
function dungeonConfig(node){
  const d = Object.assign({}, DUNGEON_DEFAULTS, (node && node.dungeon) || {});
  const sc = skirmishCastle(node);
  if(d.shieldLast == null) d.shieldLast = sc.shield; if(d.shieldFirst == null) d.shieldFirst = Math.round(sc.shield * 0.25);
  d.rounds = Math.max(2, Math.min(8, d.rounds|0)); d.full = sc.hp;
  return d;
}
function legacyCardGain(b, L){ const base = cardBaseLevel(b), cum = l=>{ let g = 0; for(let x = base + 1; x <= l; x++) g += LEGACY_STEP[x] || 0; return g; };
  const steps = [0, 1, 3, 6, 9, 10, 11]; if(L >= 11) return cum(11); let i = 0; while(i < steps.length - 1 && steps[i + 1] <= L) i++;
  const a = steps[i], c = steps[i + 1], f = (L - a) / (c - a); return cum(a) + f * (cum(c) - cum(a)); }
function bosslvl1StepDust(L){ const U = UPGRADE_COSTS; return L <= 0 ? U.materiaUnit.dust / U.moteDivisor : (U.forgeStepDust[Math.min(9, L)] || 0); }
function expeditionCtx(){ const defs = referenceBaseDefs(), m = expeditionCtx.memo; if(m && m.defs === defs) return m; return (expeditionCtx.memo = {defs, road: BramblewoodRogue.roadFrom(mainConquestMaps(), mapPoolIds), lv10: id=>{ const b = defs[id]; return b ? statsBeyondLevel(b, Math.max(cardBaseLevel(b), EXP_LEVEL)) : null; }}); }
function expeditionRng(rg){ let cur = null; const rnd = ()=>{ rg.rn = (rg.rn || 0) + 1; return cur(); };
  rnd.round = (r, skip)=>{ cur = seededRng(hashStr(rg.seed + ':' + r)); rg.rn = 0; for(let i = 0; i < (skip | 0); i++) rnd(); }; rnd.round(0); return rnd; }
function lf2CutStatus(top, secKey, id){
  let ent; try{ ent = mpEntry(top); }catch(e){ return null; } if(!ent) return null;
  if(lf2ListOf(ent, secKey).includes(id)) return {k: 'listed'};
  if(secKey !== 'special' && ent.special.includes(id)) return {k: 'special'};
  const where = [], tops = new Set(Object.keys(((typeof MAP_POOLS_BASE !== 'undefined' && MAP_POOLS_BASE) || {}).maps || {}).concat(Object.keys(mapPoolEdits || {})));
  const nm = mid=>{ const m = mpMapById(mid); return m ? m.name : mid; };
  tops.forEach(t=>{ let e; try{ e = mpEntry(t); }catch(x){ return; } if(!e) return;
    if(e.cards.includes(id) || e.special.includes(id)) where.push(nm(t));
    Object.keys(e.submaps).forEach(s=>{ if((e.submaps[s] || []).includes(id)) where.push(nm(MP_EXTRA_LISTS[s] ? MP_EXTRA_LISTS[s].map : s)); }); });
  return {k: 'removed', where: [...new Set(where)]};
}
function lf2CutPillHTML(e, secKey){
  const st = lf2CutStatus(rvFlipTop, secKey, e.id); if(!st) return '';
  const extra = e.statusWhy ? ' ' + String(e.statusWhy) : '', css = (bg, fg)=> ` style="background:${bg};color:${fg};border-color:transparent;cursor:help"`;
  if(st.k === 'listed') return `<b class="rv2-pill is-lf2-listed"${css('#c0392b', '#fff')} title="${escapeAttr(TX('ui.lf2-listed-tip') + extra)}">⚠ ${escapeHtml(TX('ui.lf2-listed'))}</b>`;
  if(st.k === 'special') return `<b class="rv2-pill is-lf2-special"${css('#d9c27a', '#2a220b')} title="${escapeAttr(TX('ui.lf2-special-tip') + extra)}">${escapeHtml(TX('ui.lf2-special'))}</b>`;
  const tip = st.where.length ? TX('ui.lf2-removed-elsewhere-tip', {lists: st.where.join(', ')}) : TX('ui.lf2-removed-tip');
  return `<b class="rv2-pill is-lf2-removed"${css('#3f7d4e', '#fff')} title="${escapeAttr(tip + extra)}">✓ ${escapeHtml(TX('ui.lf2-removed'))}</b>`;
}
function rv2CountText(x, y, tg){
  if(!tg) return TX('ui.rv2-count-free', {x, y});
  return tg.m ? TX('ui.rv2-count', {x, n: tg.n, y, m: tg.m}) : TX('ui.rv2-count-new', {x, n: tg.n});
}
function ui19McSkillRows(ids, defs){
  const by = new Map(), keysOf = typeof ux8CardSkillKeys === 'function' ? ux8CardSkillKeys : ui18CardSkillKeys;
  [...new Set(ids)].forEach(id=>{ const d = defs[id]; if(!d) return;
    keysOf(d).forEach(({key, lvl})=>{ let r = by.get(key); if(!r){ r = {key, ids: [], lvl, fx: lvl > 0 ? (((d.levelSkills || {})[lvl]) || {}) : (d.effects || {})}; by.set(key, r); } r.ids.push(id); }); });
  return [...by.values()];
}
function ui32McRefreshSkills(ov){
  try{ const c = ov && ov._ui32Skills, old = ov && ov.querySelector('#ui19McSkills'); if(!c) return;
    const defs = getCardDefs(), g = ui32McSkillIds(c.top, c.mapId, c.ok), tmp = document.createElement('div'); tmp.innerHTML = ui19McSkillsHTML(c.top, g.main, defs, c.ok, c.mapId, g.other);
    const fresh = tmp.firstElementChild; if(!fresh) return; if(old) old.replaceWith(fresh); else { const body = ov.querySelector('.pk1-mc-body'); if(body) body.parentNode.insertBefore(fresh, body); }
  }catch(e){}
}
function rw3CodeOf(id){ const at = rw3NodeOf(id), i = at.indexOf(':'); return i < 0 ? '' : skirmishCode(at.slice(0, i), at.slice(i + 1)); }
function mc3TutList(){ return [...new Set(ui43TutorialCards().concat([...mc3DeckCards().keys()]))]; }
function ui29OtherName(k){ return ({starter: TX('ui.ui29-list-starter'), base: TX('ui.ui29-list-base'), otters: TX('ui.ui29-list-otters'), hummingbirds: TX('ui.ui29-list-hummingbirds'), shared: TX('ui.ui29-list-shared')})[k] || k; }
function ui29PlanNameOf(key){ const l = ui29Lists().find(x=> x.plan === key && !x.adv); return l ? l.name : (((ui29Plan().packs || {})[key] || {}).name || key); }
function ui29TileHTML(l, id, defs, role, info, starterBy){
  const mark = ui29Picks[l.plan + '|' + id] || '', why = role === 'sug' ? (info.kind === 'zone' ? TX('ui.ui29-zone-in-tip', {pack: info.from ? ui29PlanNameOf(info.from) : '?'}) : info.why || '') : (info && info.why) || '';
  const cls = role === 'in' ? 'is-chosen' + (mark === 'cut' ? ' is-flipped' : '') : role === 'sug' ? 'is-maybe' + (mark === 'accept' ? ' is-flipped' : mark === 'reject' ? ' ui29-rejected' : '') : 'is-added';
  let acts = '';
  if(role === 'in'){ const on = mark === 'cut'; acts = `<button type="button" class="rv1-act" data-ui29-act="cut" aria-pressed="${on}" title="${escapeAttr(TX('ui.lf2-picks-note'))}" aria-label="${escapeAttr(TX('ui.lf2-picks-note'))}">${escapeHtml(on ? TX('ui.rv1-act-keep') : TX('ui.rv1-act-cut'))}</button>`; }
  else if(role === 'sug') acts = `<button type="button" class="rv1-act ui29-acc" data-ui29-act="accept" aria-pressed="${mark === 'accept'}" title="${escapeAttr(TX('ui.ui29-accept-tip'))}" aria-label="${escapeAttr(TX('ui.ui29-accept-tip'))}">✓</button><button type="button" class="rv1-act ui29-rej" data-ui29-act="reject" aria-pressed="${mark === 'reject'}" title="${escapeAttr(TX('ui.ui29-reject-tip'))}" aria-label="${escapeAttr(TX('ui.ui29-reject-tip'))}">✂</button>`;
  else acts = `<button type="button" class="rv1-act" data-ui29-act="remove-added">${escapeHtml(TX('ui.ff9-remove'))}</button>`;
  return `<span class="rv1-tile ui29-tile ${cls}" data-ui29-id="${escapeAttr(id)}" data-ui29-role="${role}"${role === 'sug' ? ` data-ui29-kind="${escapeAttr(info.kind)}"` : ''}>${vis4MapCardTilesHTML([id], defs, {large: true, power: true, why})}<span class="rv2-pills">${ui29PillsHTML(l, id, role, info, starterBy)}</span><span class="ui13-acts">${acts}</span></span>`;
}
function ui29WireShop(root){
  if(!root || root.__ui29) return; root.__ui29 = true;
  const go = e=>{ const el = e.target && e.target.closest && e.target.closest('[data-ui29-open]'); if(!el || !adminModeEnabled) return false; e.preventDefault(); e.stopPropagation(); ui29OpenPackEditor(el.dataset.ui29Open); return true; };
  root.addEventListener('click', go, true);
  root.addEventListener('keydown', e=>{ if(e.key === 'Enter' || e.key === ' '){ const el = e.target && e.target.closest && e.target.closest('.ui29-shelf-edit'); if(el) go(e); } }, true);
}
function sbFragileUse(){ return ensureGroup("admin").then(()=> sbFragileUse.apply(this, arguments)); }
function sandboxPanelHTML(m){
  const targets = [
    {pid:1, side:'left', label:'Mine ◀ Left'}, {pid:1, side:'right', label:'Mine ▶ Right'},
    {pid:2, side:'left', label:'Enemy ◀ Left'}, {pid:2, side:'right', label:'Enemy ▶ Right'},
  ];
  return `<div class="sandbox-panel" id="sandboxPanel">
    <div class="sbx-target-row">${targets.map(t=>`<button type="button" class="btn small ${sandboxTarget.pid===t.pid&&sandboxTarget.side===t.side?'primary':''}" data-sbxpid="${t.pid}" data-sbxside="${t.side}">${t.label}</button>`).join('')}<button class="btn small" id="sbxClearBtn" type="button">🧹 Clear</button><button class="btn small primary" id="sbxResolveBtn" type="button" ${m.resolving?'disabled':''}>${m.resolving?'Resolving…':'▶ Resolve board'}</button></div> /* 2026-11-28 (UIPOLISH1 #6): Clear and Resolve board sit on the top row with the Mine / Enemy sides */
    <input data-text-filter autocomplete="off" id="sbxSearch" type="text" placeholder="Search any card to spawn…" value="${escapeAttr(sandboxSearch)}">
    <div class="sandbox-results" id="sbxResults">${sandboxResultsHTML()}</div>
    ${adminModeEnabled ? `<div class="sbx-rule-tests" role="group" aria-label="Rule tests">${TEST_RULE_DEFS.map(r=> `<label class="admin-toggle-label" title="${escapeAttr(r.text)}"><input type="checkbox" data-sbxrule="${escapeAttr(r.key)}" ${testRuleOn(r.key) ? 'checked' : ''}> 🧪 ${r.icon} ${escapeHtml(r.name)} (test)</label>`).join('')}</div>` : ''}
  </div>`; 
}
function wireSandboxPanel(){
  const m = matchState; if(!m || m.mode!=='sandbox') return;
  document.querySelectorAll('#sandboxPanel [data-sbxpid]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      sandboxTarget = {pid:Number(btn.getAttribute('data-sbxpid')), side:btn.getAttribute('data-sbxside')};
      document.querySelectorAll('#sandboxPanel [data-sbxpid]').forEach(b=> b.classList.toggle('primary', b===btn));
    });
  });
  const searchEl = document.getElementById('sbxSearch');
  if(searchEl) searchEl.addEventListener('input', e=>{ sandboxSearch = e.target.value; renderSandboxResults(); });
  renderSandboxResults();
  const clearBtn = document.getElementById('sbxClearBtn');
  if(clearBtn) clearBtn.addEventListener('click', sandboxClearBoard);
  const resolveBtn = document.getElementById('sbxResolveBtn');
  if(resolveBtn) resolveBtn.addEventListener('click', sandboxResolveRound);
  document.querySelectorAll('#sandboxPanel [data-sbxrule]').forEach(chk=> chk.addEventListener('change', ()=> setTestRule(chk.getAttribute('data-sbxrule'), chk.checked)));
}
function testKitFillerPool(){
  const defs = getCardDefs();
  return Object.keys(defs).filter(id=>{
    const d = defs[id];
    return id!==TESTKIT_CARD_ID && id!==TESTKIT_DUMMY_ID && id!==testKit.sel && !d.token && !d.test && !isHofVariant(d)
      && (d.attack||0)>0 && (d.health||0)>=3 && (d.health||0)<=40;
  });
}
function testKitBuildField(reason, opts){
  const m = matchState; if(!m || !m.testKit) return;
  opts = opts || {};
  testKitBuildDefs();
  const defs = getCardDefs();
  if(!defs[testKit.sel]) testKit.sel = TESTKIT_CARD_ID;
  m.engine = makeSimEngine(defs, Math.random, {recordEvents:true}); m.tkDefs = defs;
  m.players = {1:m.engine.newPlayer(1,{},TESTKIT_WALL), 2:m.engine.newPlayer(2,{},TESTKIT_WALL)};
  m.stats = {}; m.round = 1; m.over = false; m.ending = false; m.winner = 0; m.replayRows = null; m.replayCards = null; m.displayHqHp = null;
  lastBoardSig = {1:null, 2:null}; knownBoardUids = new Set();
  testKit.fieldNo++; testKit.round = 0; testKit.stall = 0;
  if(reason && !opts.silent){ testKit.lastReason = reason; testKit.counts[reason] = (testKit.counts[reason]||0)+1; }
  const pool = testKitFillerPool();
  const events = [];
  const allies = Math.random()<0.5 ? [testKit.sel, testKitPickFiller(pool)] : [testKitPickFiller(pool), testKit.sel];
  const sides = ['left','right'];
  allies.forEach((id,i)=>{
    const before = events.length;
    m.engine.debugSpawnCard(m.players, m.sideOf, 1, id, sides[i], m.stats, events);
    if(id===testKit.sel){ const ev = events.slice(before).find(e=>e.type==='play'); testKit.subjectUid = ev ? ev.uid : null; }
  });
  [0,1,2].forEach(i=> m.engine.debugSpawnCard(m.players, m.sideOf, 2, testKitPickFiller(pool), sides[i%2], m.stats, events));
  [1,2].forEach(pid=> ['left','center','right'].forEach(s=> m.players[pid].row[s].forEach(c=>{ c.wait = 0; })));
  testKit.lastSkillKeys = testKitSkillKeys();
  testKitLogDivider(`Field #${testKit.fieldNo}${reason && !opts.silent ? ` — reset: ${reason}` : ''}`);
  if(document.getElementById('rowMine')){
    events.forEach(ev=>{ pushLog(ev); try{ renderVfxForEvent(ev); }catch(e){} });
    renderBoard(); renderHUD(); updateHqHpDisplay('A'); updateHqHpDisplay('B');
    testKitRefreshStatus();
  } else {
    events.forEach(ev=> m.log.push(ev));
  }
}
function testKitSelectedSummaryHTML(){
  const d = getCardDefs()[testKit.sel]; if(!d) return '';
  const lines = (()=>{ try{ return describeEffects(d).filter(l=>!/^Costs /.test(l)).map(escapeHtml).join('<br>'); }catch(e){ return ''; } })();
  return `<div class="tk-summary"><div class="tk-summary-ico">${cardIcoHTML(d)}</div><div><div class="tk-summary-name">${escapeHtml(d.name)}</div><div class="tk-summary-stats">⚔ ${d.attack||0} · ❤ ${d.health||0}${d.dmgType && d.dmgType!=='physical' ? ' · '+escapeHtml(d.dmgType) : ''}</div>${lines?`<div class="tk-summary-fx">${lines}</div>`:''}</div></div>`;
}
function testKitArrangeLayout(root, keep){
  root.classList.add('testkit-mode');
  let panel = root.querySelector('#testKitPanel');
  if(keep && keep.panel && panel){ panel.replaceWith(keep.panel); panel = keep.panel; }
  const stage = document.createElement('div'); stage.className = 'testkit-stage';
  ['.top-play-row','.battlefield','.bottom-play-row'].forEach(sel=>{ const el = root.querySelector(':scope > '+sel); if(el) stage.appendChild(el); });
  const layout = document.createElement('div'); layout.className = 'testkit-layout';
  layout.appendChild(stage); if(panel) layout.appendChild(panel);
  root.insertBefore(layout, root.firstChild);
  const log = root.querySelector('.battle-log-panel'); if(log){ log.classList.remove('collapsed'); log.classList.add('testkit-log'); root.appendChild(log); }
}
function testKitRefreshTransport(){ const el = document.getElementById('tkTransport'); if(el && testKit){ el.innerHTML = testKitTransportHTML(); wireTestKitTransport(); } }
function wireTestKitExtras(){
  const on = (id, f)=>{ const el = document.getElementById(id); if(el) el.onclick = f; };
  on('tkTourPrev', ()=> testKitTourGo(-1)); on('tkTourNext', ()=> testKitTourGo(1));
  document.querySelectorAll('#tkManual [data-tkact]').forEach(b=> b.onclick = ()=> testKitManual(b.dataset.tkact, Number(b.dataset.n)||0));
  document.querySelectorAll('#tkManual [data-tktarget]').forEach(b=> b.onclick = ()=>{ testKit.manualTarget = b.dataset.tktarget; document.querySelectorAll('#tkManual [data-tktarget]').forEach(x=>{ x.classList.toggle('is-on', x===b); x.setAttribute('aria-checked', x===b); }); });
  { const h = document.getElementById('tkHook'); if(h) h.onchange = ()=>{ testKit.hook = h.value; }; }
  on('tkAddTrig', ()=>{ testKit.triggers = [...(testKit.triggers||[]), {on:'onAttacked', do:'heal', amount:2, who:'self'}]; testKitRerenderPanel(); testKitSkillsChanged(); });
  on('tkClearTrigs', ()=>{ testKit.triggers = []; testKitRerenderPanel(); testKitSkillsChanged(); });
  const box = document.getElementById('tkTrigs'); if(!box) return;
  box.addEventListener('change', e=>{
    const wrap = e.target.closest('.tk-trig'); if(!wrap) return;
    const i = Number(wrap.dataset.tki), row = wrap.querySelector('.trigger-row'); if(!row) return;
    let t; try{ t = readTriggerRow(row); }catch(err){ return; }
    const fam = TRIGGER_FAMILIES.find(f=> f.familyKey===t.on); if(fam) t.on = fam.subs[0].key;
    if(e.target.matches('[data-t="do"], [data-t="doWhat"]')){ const keep = {on:t.on, do:t.do}; if(GRANT_ACTS[t.do]) keep.who = t.who; if(t.filterArchetype) keep.filterArchetype = t.filterArchetype; Object.keys(TRIG_PARAMS[t.on] || {}).forEach(f=>{ if(t[f]) keep[f] = t[f]; }); if(t.whileWaiting) keep.whileWaiting = true; t = keep; }
    testKit.triggers[i] = t; testKitRerenderPanel(); testKitSkillsChanged();
  });
  box.addEventListener('click', e=>{ const rm = e.target.closest('[data-rm]'); if(!rm) return; e.preventDefault(); const wrap = rm.closest('.tk-trig'); if(!wrap) return; testKit.triggers.splice(Number(wrap.dataset.tki), 1); testKitRerenderPanel(); testKitSkillsChanged(); });
}
function adminPoolGridHTML(){
  const ids = adminPoolCardIds(); if(!ids.length) return `<p class="panel-sub">${escapeHtml(TX('ui.admin-pool-none'))}</p>`;
  const maps = typeof CONQUEST_MAPS !== 'undefined' ? CONQUEST_MAPS : [], groups = [];
  ids.forEach(id=>{ const m = POOL_CARD_DEFS[id].poolMap; let g = groups[groups.length - 1]; if(!g || g.m !== m){ g = {m, ids:[]}; groups.push(g); } g.ids.push(id); });
  return groups.map(g=>{ const mp = maps.find(x=> x.id === g.m), n = mapNumberOf(g.m);
    const head = `${mp ? escapeHtml(mp.icon || '') + ' ' : ''}${n == null ? '' : escapeHtml(TX('ui.admin-pool-map', {n})) + ' · '}${escapeHtml(mp ? mp.name : (g.m || '?'))} <small>(${g.ids.length})</small>`;
    return `<h4 class="admin-pool-head">${head}</h4><div class="grid-view admin-manage-grid">${g.ids.map(id=>{ const d = POOL_CARD_DEFS[id];
      return `<div class="admin-pool-wrap" title="${escapeAttr(d.creatorNote || '')}"><span class="admin-pool-tag">${escapeHtml(TX('ui.admin-pool-tag'))}${d.poolSlot ? ' · ' + escapeHtml(d.poolSlot === 'pack' ? TX('ui.admin-pool-slot-pack') : TX('ui.admin-pool-slot-skirmish')) : ''}</span>${cardTileHTML(d, {extraClass:'admin-manage-tile is-pool-card'})}</div>`; }).join('')}</div>`; }).join('');
}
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
function arenaDayNumber(d){ return Math.floor(((d || new Date()).getTime() - new Date().getTimezoneOffset()*60000) / 86400000); }
function stampedeFacingHTML(m, uid, f, src, sr, cx, cy){
  try{ if(!f || f.foes.length !== 1) return '';
    const defs = getCardDefs(), me = [1,2].map(p=> allCardsOnBoard(m.players[p]).find(c=> String(c.uid)===String(uid))).find(Boolean);
    if(!me || !((defs[me.defId]||{}).effects||{}).overwhelm) return '';
    const foe = allCardsOnBoard(m.players[f.pid===1 ? 2 : 1]).find(c=> String(c.uid)===String(f.foes[0])), fEl = boardCardEl(f.foes[0]);
    const rib = document.querySelector(`.battlefield .bf-hp[data-hpribbon="${f.pid===1 ? 'B' : 'A'}"]`);
    if(!foe || !fEl || !rib || !rib.getClientRects().length) return '';
    const atkShown = parseInt(String((src.querySelector('.stats .atk')||{}).textContent || '').replace(/[^\d]/g, ''), 10);
    const hpShown = parseInt(String((fEl.querySelector('.stats .hp')||{}).textContent || '').replace(/[^\d]/g, ''), 10);
    const atk = isFinite(atkShown) ? atkShown : (me.atk != null ? me.atk : (defs[me.defId]||{}).attack || 0);
    const hp = (isFinite(hpShown) ? hpShown : foe.hp || 0) + (foe.tempHp || 0);
    const armor = Number(((defs[foe.defId]||{}).effects||{}).armor) || 0;
    const over = stampedeExpected(atk, hp, armor);
    const fr = fEl.getBoundingClientRect(), rr = rib.getBoundingClientRect();
    const x1 = cx(fr), y1 = cy(fr), X2 = cx({left: Math.max(rr.left + 12, Math.min(rr.right - 12, fr.left + fr.width/2)), width: 0}), y2 = cy(rr);
    let h = `<line class="facing-stampede${over > 0 ? ' is-over' : ''}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${X2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
    if(over > 0){ const ty = f.pid===1 ? y2 + rr.height/2 + 14 : y2 - rr.height/2 - 6; h += `<text class="facing-stampede-n" x="${(X2 + 16).toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="start">🐘 +${over}</text>`;   }
    return h;
  }catch(err){ return ''; }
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
    const vw = document.documentElement.clientWidth || window.innerWidth;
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
function entranceCardTweenDur(mult){
  mult = mult || 1;
  if(sharpBoard()) return Math.max(0.2, (380/mult)/1000);
  return Math.max(0.16, (420*1.5/mult)/1000);
}
function firstPidOf(m, round){ return ((round == null ? m.round : round) % 2 === 0) === !(m.rogue && m.rogue.first === 1) ? 1 : 2; }
function isDevilryDef(d){ return !!(d && (d.darkSummon || (Array.isArray(d.archetypes) && (d.archetypes.includes('Imp') || d.archetypes.includes('Devil'))))); }
function noteShinySpawn(m, ev){
  if(!m) return;
  const src = ev.nearUid != null ? ev.nearUid : ev.fromUid;
  if(src == null) return;
  const mine = ev.side === (localPid(m)===1 ? 'A' : 'B');
  const rc = m.replayCards && m.replayCards[src];
  const srcShiny = (m.shinyUids && m.shinyUids.has(src)) || (mine && rc && isShinyUnit(m, {uid:src, defId:rc.defId}, localPid(m)));
  if(!srcShiny) return;
  m.shinyUids = m.shinyUids || new Set();
  (ev.uids || (ev.placements||[]).map(p=> p.uid)).forEach(u=> m.shinyUids.add(u));
}
function fogChipsHTML(d, skillKey){
  const q = `<span class="abadge"><span class="skill-q fog-q" title="${escapeAttr(TX('ui.fog-hidden'))}">?</span></span>`;
  let one = '';
  if(skillKey){ const v = ((d && d.effects) || {})[skillKey]; one = `<span class="abadge fog-peek-chip"><span class="ab-sk" data-sk="${escapeAttr(skillKey)}">${iconHTML(skillKey, SKILL_ICON[skillKey] || '✦')}${typeof v === 'number' && v > 1 ? v : ''}</span></span>`; }
  return `<div class="badges badge-slots fog-chips">${one}${q}</div>`;
}
function fogPopHTML(boardEl){
  const m = matchState, d0 = getCardDefs()[boardEl.getAttribute('data-defid')], uid = Number(boardEl.getAttribute('data-uid'));
  if(!d0) return '';
  const c = liveCardFromHoverEl(boardEl), peek = m && m._fogPeek && m._fogPeek.get(uid);
  const numOf = sel=>{ const t = String(((boardEl.querySelector(sel) || {}).textContent) || '').replace(/[^\d]/g, ''); return t === '' ? '?' : t; };
  const shownAtk = numOf('.stats .atk'), shownHp = numOf('.stats .hp');
  const showAtk = peek && peek.kind === 'atk', showHp = peek && peek.kind === 'hp', skillName = peek && peek.kind === 'skill' ? ((PASSIVE_DEFS.find(p=> p.key === peek.skill) || {}).label || peek.skill) : '';
  const vis = Object.assign({}, d0, {locked:false, field:null, effects:{}, _hiddenSkills:1, _revealGated:true, wait:0,
    attack: showAtk ? shownAtk : '?', health: showHp ? shownHp : '?'});
  const row = (k, v)=> `<li><b>${escapeHtml(TX(k))}</b> <span>${escapeHtml(v)}</span></li>`;
  return `<div class="card-pop-visual fog-pop-visual">${cardTileHTML(vis, {extraClass:'card-pop-visual-tile fog-pop-tile'})}</div>
    <div class="tagrow"><span class="tag fog-tag">🌫️ ${escapeHtml(TX('ui.fog-hidden'))}</span></div>
    <ul class="fog-pop-rows">${row('ui.fog-row-atk', showAtk ? shownAtk : '?')}${row('ui.fog-row-hp', showHp ? shownHp : '?')}${row('ui.fog-row-wait', '?')}${row('ui.fog-row-skills', skillName ? skillName + ', ?' : '?')}</ul>
    <div class="flavor">${escapeHtml(peek ? TX('ui.fog-glimpse') : TX('ui.fog-hidden-tip'))}</div>`;
}
function statusChipsHTML(badges){
  if(!badges || !badges.length) return '';
  badges = badges.map(ui14ChipCount);
  const n = badges.filter(b=> !/abadge en20-water/.test(b)).length, over = STATUS_CHIP_SLOTS.filter(k=> n > k);
  const more = over.length ? `<span class="sc-more" aria-hidden="true" ${over.map(k=> `data-m${k}="+${n - k + 1}"`).join(' ')}></span>` : '';
  return `<div class="badges-bottom status-chips${over.map(k=> ' o' + k).join('')}">${badges.join('')}${more}</div>`;
}
function trCrownSprite(r){ const sp = document.createElement('div'); sp.className = 'crown-fly'; sp.textContent = '👑'; sp.setAttribute('aria-hidden', 'true');
  sp.style.left = (r.left + r.width / 2) + 'px'; sp.style.top = (r.top + 2) + 'px'; document.body.appendChild(sp); return sp; }
function trTransformVfx(ev){
  const m = matchState, rc = m && m.replayCards && m.replayCards[ev.attUid]; if(rc) rc.transformed = true;
  const el = boardCardEl(ev.attUid), nm = ev.name; if(!el || !nm || !TRANSFORM_ICON[nm] || nm === 'lycanthropy') return;
  el.classList.add('tf-on', 'tf-' + nm); if(nm === 'gilded' && !el.querySelector(':scope > .tf-sheen')) el.insertAdjacentHTML('beforeend', TR_SHEEN); el.classList.remove('tf-burst'); void el.offsetWidth; el.classList.add('tf-burst'); setTimeout(()=> el.classList.remove('tf-burst'), 1300);
  setTimeout(()=>{ try{ const e2 = boardCardEl(ev.attUid); if(e2) floatText(e2, TRANSFORM_ICON[nm] + ' ' + transformPresetName(nm), 'quick'); }catch(e){} }, 650);
  try{ SoundKit.growthSwell(); }catch(e){}
  if(nm === 'gilded' && !reducedMotion() && fxAtLeast('low') && hasGsap()){ const r = el.getBoundingClientRect();
    for(let i = 0; i < 9; i++){ const f = document.createElement('div'); f.className = 'gild-leaf'; f.setAttribute('aria-hidden', 'true'); f.style.left = (r.left + r.width * (0.15 + 0.7 * Math.random())) + 'px'; f.style.top = (r.top - 6) + 'px'; document.body.appendChild(f);
      gsap.to(f, {y: r.height * (0.5 + 0.5 * Math.random()), x: (Math.random() - .5) * 30, rotation: (Math.random() - .5) * 540, opacity: 0, duration: 1 + Math.random() * .6, delay: i * .05, ease: 'power1.in', onComplete:()=> f.remove()}); } }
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
function en20CandleVfx(el){
  if(!el || !hasGsap() || reducedMotion() || !fxAtLeast('low')) return;
  try{ const b = el.getBoundingClientRect(); if(!b.width) return;
    const w = Math.max(26, Math.min(46, b.width * 0.38)), h = w * 1.8, c = document.createElement('div'); c.className = 'en20-candle'; c.setAttribute('aria-hidden', 'true');
    c.style.cssText = `position:fixed; left:0; top:0; width:${w}px; height:${h}px; pointer-events:none; z-index:62; filter:drop-shadow(0 0 10px rgba(255,190,90,.75));`;
    c.innerHTML = EN20_CANDLE_SVG; document.body.appendChild(c);
    gsap.set(c, {x: b.left + b.width/2 - w/2, y: b.top - h*0.55, opacity:0, scale:.6, transformOrigin:'50% 100%'});
    const fl = c.querySelector('.en20-flame'); if(fl) gsap.set(fl, {transformOrigin:'50% 90%', scale:0});
    const tl = gsap.timeline({onComplete: ()=> c.remove()});
    tl.to(c, {opacity:1, scale:1, y:'-=10', duration:.35, ease:'back.out(1.6)'});
    if(fl) tl.to(fl, {scale:1, duration:.25, ease:'power2.out'}).to(fl, {scaleY:1.18, scaleX:.9, duration:.12, yoyo:true, repeat:5, ease:'sine.inOut'});
    tl.to(c, {opacity:0, y:'-=14', duration:.45, ease:'power1.in'}, '+=.15');
    gsap.fromTo(el, {filter:'brightness(1) sepia(0)'}, {filter:'brightness(1.25) sepia(.35)', duration:.4, yoyo:true, repeat:1, ease:'sine.inOut', clearProps:'filter'});
  }catch(e){} }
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
async function eng23AimedBolt(slot){
  const m = matchState; if(!eng23TurnOk(m)) return; const pid = activePlayerId(m);
  recordFightAction(m, {a:'aimedBolt', slot});
  const ev = [], r = m.engine.aimedBolt(m.players, m.sideOf, pid, slot, m.stats, ev); if(!r) return;
  fightSafe(()=>{ ev.forEach(x=>{ try{ pushLog(x); renderVfxForEvent(x); }catch(e){} }); }, 'aimed bolt presentation');
  await eng23AfterAct(m, pid);
}
function fightAnimating(){ try{
  if(window.gsap && gsap.globalTimeline.getChildren(true, true, false).some(t=> t.isActive() && t.repeat() !== -1)) return true;
  return document.getAnimations().some(a=> a.playState === 'running' && isFinite(a.effect && a.effect.getComputedTiming().endTime)); }catch(e){ return false; } }
function zonePeekGroup(list){ const order = [], cnt = new Map(); list.slice().reverse().forEach(e=>{ const id = e && (e.defId || e); if(!id) return; if(!cnt.has(id)){ cnt.set(id, 0); order.push(id); } cnt.set(id, cnt.get(id) + 1); }); return order.map(id=> zonePeekMiniHTML(id, cnt.get(id))).join(''); }
function closeGravePeek(){ document.querySelectorAll('.grave-peek').forEach(e=> e.remove()); }
function updateCastleCracks(el, hp, maxHp){
  const tile = el.classList.contains('card-tile') ? el : el.querySelector('.card-tile'); if(!tile) return;
  const prev = [1,2,3].find(n=> tile.classList.contains('crack-'+n)) || 0;
  const next = crackStage(hp, maxHp);
  if(next > 0 || tile.classList.contains('has-pfx-cracks')) pfxCastleCracks(tile, hp, maxHp, next > prev);
  if(next===prev) return;
  tile.classList.remove('crack-0','crack-1','crack-2','crack-3'); tile.classList.add('crack-'+next);
  if(next>prev && next>0){
    const r = tile.getBoundingClientRect();
    for(let i=0;i<3;i++){
      const d = document.createElement('span'); d.className = 'castle-dust'; d.setAttribute('aria-hidden','true');
      d.style.position = 'fixed'; d.style.left = (r.left + r.width*(0.3+i*0.2))+'px'; d.style.top = (r.top + r.height*0.5)+'px';
      d.style.animationDelay = (i*60)+'ms'; document.body.appendChild(d); setTimeout(()=> d.remove(), 1400);
    }
    tile.classList.remove('crack-new'); void tile.offsetWidth; tile.classList.add('crack-new');
    setTimeout(()=> tile.classList.remove('crack-new'), 520);
  }
}
function displayHqDamage(mm, side, dmg){
  if(!mm || !mm.displayHqHp){ updateHqHpDisplay(side); return; }
  let left = Math.max(0, dmg||0);
  if(mm.displayHqShield && mm.displayHqShield[side] > 0 && left > 0){ const soak = Math.min(mm.displayHqShield[side], left); mm.displayHqShield[side] -= soak; left -= soak; }
  mm.displayHqHp[side] = Math.max(0, mm.displayHqHp[side] - left);
  updateHqHpDisplay(side, mm.displayHqHp[side]);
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
function ui14FumesOn(m){
  if(!m || m.over) return false; if(m._ui14Fumes != null) return m._ui14Fumes;
  let on = false; try{ const cn = m.conquestNode, f = cn && findConquestNode(cn.mapId, cn.nodeId); on = !!(f && f.node && fightRules(cn.mapId, f.node).sulphurFumes); }catch(e){}
  m._ui14Fumes = on; return on;
}
function skyToneOf(m, ph){
  if(ph === 'night') return 'night';
  if(ph === 'twilight') return 'dusk';
  if(ph !== 'day') return null;
  try{ const pm = m.engine.getPhaseMode ? m.engine.getPhaseMode() : 'cycle'; if(pm !== 'cycle' && pm !== 'nightFirst') return 'day';
    const PL = m.engine.getPhaseLen ? m.engine.getPhaseLen() : 3; if(PL < 2) return 'day';
    const zs = m.engine.getZeitStart ? m.engine.getZeitStart() : null, rr0 = zs != null ? Math.max(0, (m.round||1) - zs) : Math.max(1, m.round||1) - 1;
    const si = m.engine.phaseStepInfo ? m.engine.phaseStepInfo(m.round||1) : null;
    const rip = si ? si.idx : (rr0 % PL) + 1, len = si ? si.len : PL;
    return rip === 1 && (m.round||1) > 1 ? 'dawn' : rip === len ? 'dusk' : 'day'; }catch(e){ return 'day'; }
}
function phasePillShows(m){ return !!(dayNightOn(m) && matchPhaseMatters(m) && m.engine.getPhase()); }
function tideSwellHTML(){ try{ return (window.FX && FX.B && FX.B.tideSwellHTML) ? FX.B.tideSwellHTML() : ''; }catch(e){ return ''; } }
function statusTipText(emo, k){ const s = STATUS_KEYWORDS.find(x=> x.k === k); return emo + ' ' + s.name + ': ' + s.text; }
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
function coachHighlightTile(){
  const m = typeof matchState !== 'undefined' ? matchState : null;
  return (m && m._tutHlUid != null && !m._tutHlDone && document.querySelector(`#handStrip .card-tile[data-handuid="${m._tutHlUid}"]`)) || document.querySelector('#handStrip .card-tile.tut-highlight') || null;
}
function defaultAvatar(){
  const f = loadFactionChoice();
  return {character: f==='hummingbirds' ? 'hummingbird' : (f==='otters' ? 'otter' : 'mouse'), color:'acorn', title:'newcomer'};
}
function cos2Ctx(){
  const cleared = {}, mc = n=> n < 0 ? false : (n in cleared ? cleared[n] : (cleared[n] = conquestMapCleared(mapIdAt(n))));
  return {mapCleared: mc, achievement: id=> myClaimedAchievements.has(id), achievementClaimed: id=> myClaimedAchievements.has(id),
    rankAtLeast: rankAtLeastName,
    bossBeaten: n=> cos2MapFights(n, ['boss', 'finalboss']) > 0, skirmishWins: n=> cos2MapFights(n, ['skirmish']), level: (()=>{ try{ return playerLevelInfo().level; }catch(e){ return 0; } })()};
}
function cos2Reveal(p){
  const it = p && COS.item(p.id); if(!it){ cos2ShowSoon(); return; }
  if(p.kind === 'pack' && !p.chest1){ p.chest1 = true; chest1Play([chest1Item(cos2GlyphHTML(it), it.rarity, 0, _t(it.name))]).then(()=> cos2Reveal(p)); return; }
  const ov = document.createElement('div'); ov.className = 'modal-overlay cos2-reveal' + (fxAtLeast('low') && !reducedMotion() ? '' : ' is-still');
  ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', TX(p.kind === 'drop' ? 'ui.cos2-drop' : 'ui.cos2-pack'));
  ov.innerHTML = `<div class="modal cos2-reveal-card" style="--cos-r:${cos2RarColor(it.rarity)}">
    <div class="cos2-reveal-kick">${p.kind === 'drop' ? '✨' : '🎁'} ${escapeHtml(TX(p.kind === 'drop' ? 'ui.cos2-drop' : 'ui.cos2-pack'))}</div>
    <div class="cos2-reveal-item"><span class="cos2-reveal-glyph" aria-hidden="true">${cos2GlyphHTML(it)}</span><b>${escapeHtml(_t(it.name))}</b><small>${escapeHtml(rarityLabelOf(it.rarity))} · ${escapeHtml(TX(COS2_CAT_TX[it.category]))}</small></div>
    <div class="cos2-reveal-btns"><button type="button" class="btn primary" data-act="wear">${escapeHtml(TX('ui.cos2-wear-it'))}</button><button type="button" class="btn" data-act="ok">${escapeHtml(_t('Continue'))}</button></div></div>`;
  document.body.appendChild(ov);
  try{ SoundKit.reward && SoundKit.reward(); }catch(e){}
  const close = ()=>{ ov.remove(); if(cos2Pending.length) cos2ShowSoon(); };
  ov.onclick = e=>{ const b = e.target.closest('button'); if(!b) return;
    if(b.dataset.act === 'wear'){ COS.wear(cos2SlotFor(it, cos2Ctx()), it.id); COS.markSeen([it.id]); cos2SyncAvatar(); try{ livePushProgress(false); }catch(e){} }
    close(); };
  ov.addEventListener('keydown', e=>{ if(e.key === 'Escape'){ e.stopPropagation(); close(); } });
  setTimeout(()=>{ const b = ov.querySelector('[data-act="wear"]'); if(b) b.focus(); }, 30);
}
function cos2GridHTML(cat, c, ctx, show){
  const items = COS.catalogue.categories[cat].items.filter(show || (()=> true)), isDecor = cat === 'decor';
  const worn = isDecor ? COS2_DECOR.map(s=> COS.worn(s, c)) : cat === 'card-skin' ? items.filter(it=> COS.worn(COS.skinSlot(it.card), c) === it.id).map(it=> it.id) : cat === 'foil' ? [c.worn.foil] : [COS.worn(COS2_SLOT_OF[cat] || cat, c)];
  const slots = isDecor ? `<div class="cos2-slots">${COS2_DECOR.map((s, i)=>{ const open = COS.slotOpen(s, ctx), w = COS.item(COS.worn(s, c)), spec = (COS.slots().find(x=> x.id === s) || {}).unlock, on = s === cos2DecorSlot;
      return `<button type="button" class="cos2-slot${on ? ' is-on' : ''}" data-cos2-slot="${s}" aria-pressed="${on}" ${open ? '' : 'disabled'}><span aria-hidden="true">${open ? (w ? escapeHtml(w.glyph) : '➕') : '🔒'}</span> ${escapeHtml(TX('ui.cos2-decor-n', {n: i + 1}))}${open ? '' : ` <small>${escapeHtml(cos2HintText(spec))}</small>`}</button>`; }).join('')}</div>` : '';
  const note = cat === 'foil' ? `<p class="cos2-note">${escapeHtml(TX('ui.p3-foil-note'))}</p>`   : COS2_DRAWN.has(cat) ? '' : `<p class="cos2-note">${escapeHtml(TX('ui.cos2-later'))}</p>`;
  const tiles = items.map(it=>{ const own = COS.isOwned(it.id, c), on = worn.includes(it.id), nw = COS.isNew(it.id, c);
    return `<button type="button" class="cos2-tile${own ? '' : ' is-locked'}${on ? ' is-on' : ''}${nw ? ' is-new' : ''}${it.id === cos2Sel ? ' is-sel' : ''}" data-cos-id="${escapeAttr(it.id)}" style="--cos-r:${cos2RarColor(it.rarity)}" aria-pressed="${on}">
      <span class="cos2-glyph" aria-hidden="true">${cos2GlyphHTML(it)}</span><span class="cos2-nm">${escapeHtml(_t(it.name))}</span><span class="sr-only">${escapeHtml(rarityLabelOf(it.rarity))}</span>${on ? `<span class="cos2-on" title="${escapeAttr(TX('ui.cos2-worn'))}">✓</span>` : ''}${own ? '' : `<small class="cos2-hint">🔒 ${escapeHtml(cos2HintText(it.source, it))}</small>`}</button>`; }).join('');
  const sel = cos2Sel ? COS.item(cos2Sel) : null;
  const detail = sel && sel.category === cat && sel.id === 'title:name-words' && COS.isOwned(sel.id, c) && !document.getElementById('cos2Inline') ? `<p class="cos2-detail"><button type="button" class="btn small" data-cos2-editor>✏️ ${escapeHtml(TX('ui.ui16-edit-card'))}</button></p>` : '';
  return `${slots}${note}<div class="cos2-grid">${tiles}</div>${detail}${cat === 'name-effect' ? cos2GradPickerHTML(c) : ''}`;
}
function p3TileFinish(id){ const d = getCardDefs()[id], own = myCardCopies[id] || []; if(!d) return '';
  const m = copyFinishClass(d, own.find(c=> c && c.foil && c.finish) || own.find(c=> c && c.foil)).match(/\bholo-([a-z]+)/); return m ? m[1] : ''; }
function forkSwingVfx(ev){
  const m = matchState; if(!m || !ev) return; m._forkLunge = ev.swing;
  const attEl = boardCardEl(ev.attUid), lines = ev.lines || [], isMine = ev.side === 'A';
  const lean = ev.aim === 'left' ? -8 : ev.aim === 'right' ? 8 : 0;
  try{ animateAttacker(ev.attUid, isMine, {leanX: lean, toCastle: lines.some(l=> l.castle) && !lines.some(l=> l.targetUid != null)}); }catch(e){}
  const am = animMs(), label = ev.kind === 'pitchfork' ? `🔱 Pitchfork${ev.aim === 'left' ? ' ⇠' : ev.aim === 'right' ? ' ⇢' : ''}` : ev.kind === 'trident' ? '🔱 Trident!' : '⇔ Fork!';
  setTimeout(()=>{ try{ SoundKit.prongTone ? SoundKit.prongTone(ev.kind) : SoundKit.swipeTone();   if(attEl && attEl.isConnected) floatText(attEl, label, 'quick'); }catch(e){} }, Math.max(0, am.windup - 60));
  const F = window.SkillFX; if(!attEl || !F || !F.forkSwing || reducedMotion() || !fxAtLeast('low')) return;
  const A = attEl.getBoundingClientRect(), ax = A.left + A.width/2, ay = A.top + A.height/2;
  const els = lines.map(l=> l.targetUid != null ? boardCardEl(l.targetUid) : null), cs = els.map(e=> e ? e.getBoundingClientRect() : null);
  const known = lines.map((l, i)=> cs[i] ? {off:l.off, x:cs[i].left + cs[i].width/2, y:cs[i].top + cs[i].height/2} : null).filter(Boolean);
  let pitch = A.width * 1.12; if(known.length > 1 && known[1].off !== known[0].off) pitch = Math.abs((known[1].x - known[0].x) / (known[1].off - known[0].off)) || pitch;
  const baseX = known.length ? known[0].x - known[0].off * pitch : ax;
  let rowY = known.length ? known[0].y : null;
  if(rowY == null){ const dv = document.querySelector('#battlefieldEl .battlefield-divider'), dr = dv && dv.getBoundingClientRect(); rowY = dr && dr.height >= 0 && dr.width ? 2*(dr.top + dr.height/2) - ay : ay + (isMine ? -1.3 : 1.3)*A.height; }
  const pts = lines.map((l, i)=> cs[i] ? {x:known.find(k=> k.off === l.off).x, y:cs[i].top + cs[i].height/2, el:els[i], struck:true, half:!!l.half} : {x:baseX + l.off*pitch, y:rowY, el:null, struck:false, half:!!l.half});
  if(ev.kind === 'fork' && lines.length === 1 && lines[0].off === 0 && pts[0] && !lines[0].castle){ const sp = ev.prong === 'right' ? -1 : 1; pts.push({x:pts[0].x + sp*pitch, y:pts[0].y, el:null, struck:false, half:false}); }
  F.forkSwing(attEl, pts.filter((p, i)=> !(lines[i] && lines[i].castle)), {kind:ev.kind, delay: Math.max(0, am.windup + am.impactPad - 130)});
}
function diffUnlocks(before, after, m){
  const fights = after.fights.filter(k=> !before.fights.includes(k)).map(k=>{ const [mapId, key] = k.split('|'); const r = findConquestNode(mapId, key); return r ? {mapId, key, node:r.node, mapName:r.map ? r.map.name : ''} : null; }).filter(Boolean);
  const acts = [];
  after.maps.filter(id=> !before.maps.includes(id)).forEach(id=>{ const map = CONQUEST_MAPS.find(x=>x.id===id); if(map) acts.push({icon:map.icon, label:map.name, mapId:map.id  , tip:TX('results.new-conquest-region', {blurb: map.blurb})}); });
  after.av.filter(id=> !before.av.includes(id)).forEach(id=>{
    const [kind, key] = id.split(':');
    if(kind==='char'){ const c = AVATAR_CHARACTERS.find(x=>x.id===key); if(c) acts.push({icon:c.emoji, label:`${c.name} character`, tip:TX('results.a-new-character-you-can-play')}); }
    else { const t = AVATAR_TITLES.find(x=>x.id===key); if(t) acts.push({icon:'🏷️', label:`“${t.label}” title`, tip:TX('results.a-new-title-to-show-under')}); }
  });
  return {fights, acts};
}
function defeatQuoteHTML(m){
  const i = Math.abs(((currentMatchSeed||0) ^ ((m && m.round)||0) * 2654435761) >>> 0) % DEFEAT_QUOTES.length;
  const [q, who] = DEFEAT_QUOTES[i];
  return `<figure class="wl-quote"><blockquote>“${escapeHtml(q)}”</blockquote><figcaption>— ${escapeHtml(who)}</figcaption></figure>`;
}
function gloryBadgesHTML(m){
  if(!m.conquestRankEarned || m.winner!==1) return '';
  const reward = m.conquestRewardEarned;
  return `<div class="wl-glory">
    <span class="rank-hex wl-rank rank-${m.conquestRankEarned}" title="${escapeAttr(rankExplain(m.conquestRankEarned, m))}" aria-label="${escapeAttr(TX('results.rank', {conquestRankEarned: m.conquestRankEarned}))}"><i aria-hidden="true"></i><b>${m.conquestRankEarned}</b></span>
    ${reward && reward.isFirstClear ? `<span class="wl-firstclear" title="${escapeAttr(TX('results.first-time-clearing-this-fight-a'))}"><span>${TX('results.first-clear')}</span></span>` : ''}
  </div>`;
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
function lockShards(lock){
  const r = lock.getBoundingClientRect();
  const x0 = r.left + r.width/2, y0 = r.top + r.height/2;
  ['🔒','✨','✨','·','✨'].forEach((g, i)=>{
    const p = document.createElement('span'); p.className = 'lock-shard'; p.textContent = g; p.setAttribute('aria-hidden','true'); document.body.appendChild(p);
    const ang = (i/5)*Math.PI*2 + Math.random()*.5, d = 30 + Math.random()*30, sc = i ? .7 : .55, rot = (Math.random()*2-1)*180;
    if(!p.animate){ p.remove(); return; }
    p.animate([{transform:`translate(${x0.toFixed(1)}px, ${y0.toFixed(1)}px) scale(${sc})`, opacity:1},
      {transform:`translate(${(x0 + Math.cos(ang)*d).toFixed(1)}px, ${(y0 + Math.sin(ang)*d + 30).toFixed(1)}px) rotate(${rot.toFixed(1)}deg) scale(${sc})`, opacity:0}],
      {duration:750, easing:'cubic-bezier(.33,1,.68,1)', fill:'forwards'}).onfinish = ()=> p.remove();
  });
}
function chest4Face(kind, id){
  if(kind === 'currency') return (CURRENCY_META[id] || {}).glyph || '';
  if(kind === 'egg') return escapeHtml((EGG_KINDS[id] || {}).icon || '🥚');
  const d = getCardDefs()[id]; if(!d) return '';
  return d.art ? `<img src="${escapeAttr(d.art)}" alt="" draggable="false" decoding="async" data-ico="${escapeAttr(d.icon || (kind === 'materia' ? '💠' : '🃏'))}" onerror="this.replaceWith(this.dataset.ico)">` : escapeHtml(d.icon || (kind === 'materia' ? '💠' : '🃏'));
}
function chest1Items(r){
  r = r || {}; const out = [], defs = getCardDefs();
  Object.keys(CHEST1_CUR_RARITY).forEach(k=>{ const n = Math.round(+r[k] || 0); if(n <= 0) return; const meta = CURRENCY_META[k] || {};
    out.push(chest1Item(chest4Face('currency', k), CHEST1_CUR_RARITY[k], n, (k === 'blossoms' ? TX('ui.econ1-blossoms') : _t(meta.label || k)) + ' +' + n)); });
  (r.cards || []).forEach(id=>{ const d = defs[id]; if(d) out.push(chest1Item(chest4Face('card', id), d.rarity, 0, d.name, id)); });
  Object.entries(r.materia || {}).forEach(([id, n])=>{ const d = defs[id]; n = Math.round(+n || 0); if(d && n > 0) out.push(chest1Item(chest4Face('materia', id), d.rarity, n, d.name + ' +' + n)); });
  if(r.egg) out.push(chest1Item(chest4Face('egg', r.egg), 'epic', 0, TX('ui.rw4-got-egg')));
  return out;
}
function allyHandFan(from, w){
  if(!from || !hasGsap()) return;
  const fan = document.createElement('div'); fan.className = 'ally-hand-fan'; fan.setAttribute('aria-hidden', 'true');
  fan.style.cssText = `left:${from.x}px; top:${from.y}px; --w:${Math.round(w)}px;`;
  for(let i = 0; i < 3; i++){ const b = document.createElement('i'); b.className = 'ally-card-back'; b.style.setProperty('--r', ((i - 1) * 14) + 'deg'); fan.appendChild(b); }
  document.body.appendChild(fan);
  gsap.fromTo(fan, {opacity:0, y:14, scale:.8}, {opacity:1, y:0, scale:1, duration:.16, ease:'power2.out'});
  gsap.to(fan, {opacity:0, y:10, duration:.3, delay:.55, ease:'power2.in', onComplete:()=> fan.remove()});
  setTimeout(()=> fan.remove(), 1400);
}
function playRowsOf(cfg){ const v = cfg && cfg.playRows; return PLAY_ROWS.includes(v) ? v : PLAY_ROWS_DEFAULT; }
function hqTileEl(side){ return document.querySelector(`[data-hq="${side}"]`); }
function pl2BrambleHitFx(el, tier){
  const tile = pl2BrambleTile(el); if(!tile || reducedMotion()) return;
  if(typeof fxAtLeast !== 'function' || fxAtLeast('low')){
    const f = document.createElement('span'); f.className = 'pl2-hq-flash'; f.setAttribute('aria-hidden', 'true'); tile.appendChild(f);
    const a = f.animate ? f.animate([{opacity: .85}, {opacity: 0}], {duration: 220 + 40 * (tier || 1), easing: 'ease-out', fill: 'forwards'}) : null;
    if(a) a.onfinish = ()=> f.remove(); else setTimeout(()=> f.remove(), 300);
  }
  pl2BrambleChips(tile, {n: 2 + 2 * Math.min(4, tier || 1), dir: 'out'});
}
function cometStrikeVfx(ev){
  if(!boardCardEl(ev.uid)) return;
  const k = cometSeq++; afterSettle(ev.uid, (el1, r, row0)=> cometFall(ev, k, fxHostAt(el1 || row0, 2600, r), r));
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
function spawnProjectile(fromEl, toEl, glyph){
  if(!fromEl || !toEl) return;
  const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
  const startX = a.left+a.width/2, startY = a.top+a.height/2;
  const endX = b.left+b.width/2, endY = b.top+b.height/2;
  const p = document.createElement('div');
  p.className = 'projectile';
  p.textContent = glyph || '➶';
  document.body.appendChild(fxShown(p));
  const {projectile} = animMs();
  if(hasGsap()){
    p.style.transition = 'none';
    gsap.set(p, {x:startX-9, y:startY-9, opacity:1, scale:1, rotate:0});
    gsap.timeline({onComplete:()=> p.remove()})
      .to(p, {x:endX-9, y:endY-9, scale:1.15, rotate:Math.random()*40-20, opacity:.15, duration:projectile/1000, ease:'power1.in'});
  } else {
    p.style.transform = `translate(${startX-9}px, ${startY-9}px)`;
    p.style.opacity = '1';
    requestAnimationFrame(()=>{
      p.style.transform = `translate(${endX-9}px, ${endY-9}px) scale(1.15)`;
      p.style.opacity = '0.1';
    });
    setTimeout(()=> p.remove(), projectile+30);
  }
}
function dnTypeGlyph(dmgType){
  const k = dmgType === 'fire' ? 'heat' : dmgType;
  return ATK_ELEM_GLYPH[k] || (DMG_ICON[k] && DMG_ICON[k][0]) || '';
}
function dnTypeGlyphAny(dmgType){ return dnTypeGlyph(dmgType) || DN_TICK_GLYPH[dmgType] || ''; }
function scorchSweepMs(m){ return Math.max(450, Math.round(SCORCH_SWEEP_MS / Math.max(1, (m && m.speedMult) || 1))); }
function labSkillFx(ev){
  const F = window.SkillFX; if(!F || !ev || reducedMotion() || !fxAtLeast('med')) return;
  const defs = getCardDefs(), el = uid=> uid == null ? null : boardCardEl(uid), fxOf = id=> ((defs[id]||{}).effects)||{};
  const bf = document.getElementById('battlefieldEl');
  switch(ev.type){
    case 'heal': break;
    case 'poisonTick': if(F.poisonCloud && skillFxOnce('poison' + ev.uid)){ const t = el(ev.uid); if(t) F.poisonCloud(t); } break;
    case 'bleedTick': if(F.bleedDrip && skillFxOnce('bleed' + ev.uid)){ const t = el(ev.uid); if(t) F.bleedDrip(t); } break;
    case 'thorns': if(F.thorns){ const d = el(ev.fromUid), a = el(ev.targetUid); if(d && a) F.thorns(d, a); } break;
    case 'deflect': { const t = el(ev.uid); if(t && F.helmetDeflect) F.helmetDeflect(t); if(ev.helmetGone){ const rc = matchState && matchState.replayCards && matchState.replayCards[ev.uid]; if(rc) rc.helmetGone = true; if(t){ try{ floatText(t, TX('ui.eng27-float-helmet'), 'buff'); }catch(e){} try{ updateCardStatusDisplay(ev.uid); }catch(e){} } } } break;
    case 'earthquake': if(F.earthquake && bf){ const foe = [...bf.querySelectorAll('#rowEnemy .board-card, #rowMine .board-card')].filter(x=> x.querySelector('.card-tile')).slice(0, 8); if(foe.length) F.earthquake(foe, {host: bf, speed: (matchState && matchState.speedMult) || 1}); } break;
    case 'fieldTick':
      if(ev.field === 'frozen' && F.frostChill && skillFxOnce('frost' + ev.uid)){ const t = el(ev.uid); if(t) F.frostChill(t); }
      else if(ev.field === 'immolation' && F.immolate){ if(ev.srcUid != null && skillFxOnce('immolate' + ev.srcUid)){ const s = el(ev.srcUid); if(s) F.immolate(s); }
        if(F.scorchMark && skillFxOnce('scorch' + ev.uid)){ const t = el(ev.uid); if(t) F.scorchMark(t); } }
      else if((ev.field === 'heat' || ev.field === 'immolation' || ev.field === 'lavaTide') && F.scorch && skillFxOnce('scorch' + ev.uid)){ const t = el(ev.uid); if(t) F.scorch(t); }
      else if(ev.field === 'swampFever' && F.poisonCloud && skillFxOnce('fever' + ev.uid)){ const t = el(ev.uid); if(t) F.poisonCloud(t); }
      else if(ev.field === 'freezing' && F.frostChill && skillFxOnce('freezing' + ev.uid)){ setTimeout(()=>{ const t = el(ev.uid); if(t) F.frostChill(t); }, 450); }
      break;
    case 'statusFx': if(ev.kind === 'frostbite' && F.frostChill){ const t = el(ev.targetUid || ev.uid || ev.attUid); if(t) F.frostChill(t); } break;
    case 'play': { const fx = fxOf(ev.defId), t = el(ev.uid); if(!t) break;
      if((fx.lantern || fx.illuminate) && F.lanternGlow) setTimeout(()=>{ const t2 = el(ev.uid); if(t2) F.lanternGlow(t2); }, 500);
      else if(fx.darksight && F.darksight) setTimeout(()=>{ const t2 = el(ev.uid); if(t2) F.darksight(t2); }, 500);
      else if((fx.guardian || fx.taunt) && F.guardian) setTimeout(()=>{ const t2 = el(ev.uid); if(t2) F.guardian(t2); }, 500);
      break; }
    case 'evaded': if((ev.reason === 'evasive' || ev.reason === 'swift' || ev.reason === 'canopy'   || ev.reason === 'canopyCover'  ) && F.evasiveDodge){ const t = el(ev.targetUid); if(t){ t.dataset.sfxDodge = '1';
      const a = el(ev.attUid), fromLeft = a ? a.getBoundingClientRect().left < t.getBoundingClientRect().left : Math.random() < .5;
      setTimeout(()=>{ const t2 = el(ev.targetUid) || t; F.evasiveDodge(t2, {fromLeft}); }, Math.max(0, evadeImpactMs(ev) - 90)); } }
      { const a = el(ev.attUid), t = el(ev.targetUid); if(a && t && fxOf(ev.attDefId).quick && F.quickStrike && quickImpactMs(ev) != null) F.quickStrike(a, t); }
      break;
    case 'blindMiss': { const fx = fxOf(ev.attDefId), a = el(ev.attUid); if(!a || !fx.quick || !F.quickStrike || quickImpactMs(ev) == null) break;
      if(ev.targetUid != null){ const t = el(ev.targetUid); if(t) F.quickStrike(a, t); } else if(ev.targetKind === 'hq') quickStrikeCastle(a, ev.side === 'A' ? 'B' : 'A'); break; }
    case 'hit': { const fx = fxOf(ev.attDefId), a = el(ev.attUid), t = el(ev.targetUid); if(!a || !t || ev.source) break;
      if(F.evasiveDodgeHit && !ev.sweep && !ev.swipe && !ev.fork && !ev.quake && !ev.ambush && !ev.boomerang){ const tf = fxOf(ev.targetDefId);
        if(tf.evasive && !fx.fencing){ const fromLeft = a.getBoundingClientRect().left < t.getBoundingClientRect().left;
          setTimeout(()=>{ const t2 = el(ev.targetUid); if(t2) F.evasiveDodgeHit(t2, {fromLeft}); }, Math.max(0, evadeImpactMs(ev) - 100)); } }
      if(fx.swarm && F.swarm && liveSwarmBonus({uid: ev.attUid}) > 0 && skillFxOnce('swarm' + ev.attUid)) vfxfSwarm(ev, a, t) || bugCrawlVfx(a, {n:10});
      else if(ev.sweep && !ev._cleave && F.cleave && skillFxOnce('cleave' + ev.attUid)) F.cleave(a, [t]);
      else if(fx.quick && F.quickStrike && quickImpactMs(ev) != null) F.quickStrike(a, t);
      if(ev.attDefId === 'puffball-bombardier' && skillFxOnce('puff' + ev.attUid + ':' + ev.targetUid)) setTimeout(()=> sporePuffVfx(el(ev.targetUid)), 120);
      break; }
    case 'hitHQ': { const fx = fxOf(ev.attDefId); if(fx.quick && F.quickStrike && quickImpactMs(ev) != null) quickStrikeCastle(el(ev.attUid), ev.targetSide); break; }
  }
}
function boardSweepVfx(kind, fromSide){
  if(!hasGsap() || reducedMotion() || fxLevel() === 'none') return;
  const bf = document.querySelector('.battlefield') || document.getElementById('battlefieldEl'); if(!bf) return;
  const r = bf.getBoundingClientRect(); if(!(r.width > 0)) return;
  const d = document.createElement('div'); d.className = 'bw-sweep bw-sweep-' + kind; d.setAttribute('aria-hidden', 'true');
  Object.assign(d.style, {left:r.left + 'px', top:r.top + 'px', width:r.width + 'px', height:r.height + 'px'});
  document.body.appendChild(d);
  const band = document.createElement('div'); band.className = 'bw-sweep-band'; d.appendChild(band);
  const vertical = kind === 'avalanche', down = fromSide !== 'B';
  if(vertical) gsap.fromTo(band, {yPercent: down ? -120 : 120, opacity:.95}, {yPercent: down ? 120 : -120, duration:.75, ease:'power2.in', onComplete:()=> d.remove()});
  else gsap.fromTo(band, {xPercent: fromSide === 'B' ? 120 : -120, opacity:.95}, {xPercent: fromSide === 'B' ? -120 : 120, duration:.7, ease:'power1.inOut', onComplete:()=> d.remove()});
  setTimeout(()=>{ try{ d.remove(); }catch(e){} }, 1600);
}
function vis3CentrePips(root){
  try{ const put = (img, o)=>{ img.style.translate = o ? `${(-o[0] * 100).toFixed(1)}% ${(-o[1] * 100).toFixed(1)}%` : ''; };
    const apply = img=>{ const o = vis3PipOffset(img); if(o === undefined) return; if(o && o.wait){ o.wait.addEventListener('load', ()=> apply(img), {once: true}); return; } put(img, o); };
    const now = [];
    (root || document).querySelectorAll('.badges .abadge img').forEach(img=>{
      if(!img.complete){ img.addEventListener('load', ()=> apply(img), {once: true}); return; }
      const o = vis3PipOffset(img); if(o === undefined) return; if(o && o.wait){ o.wait.addEventListener('load', ()=> apply(img), {once: true}); return; } now.push([img, o]); });
    now.forEach(([img, o])=> put(img, o)); }catch(e){}
}
function pl1AuraAtk(c){ return c ? (c.kinBonus || 0) + (c.natureBonus || 0) + (c.packBonus || 0) : 0; }
function giStatusBadges(c, badges){
  try{ const qn = qsSinkN(c); if(qn) badges.push(`<span class="abadge qs-pip" title="${escapeAttr(TX('ui.qs-pip-tip', {n: qn}))}">⏬</span>`); }catch(e){}
  if(c.brittle > 0) badges.push(`<span class="abadge brittle" title="${escapeAttr(TX('ui.brittle-tip', {n: c.brittle}))}">🪟${c.brittle}</span>`);
  const e = ((getCardDefs()[c.defId] || {}).effects) || {};
  if(e.prayerWard && (c.prayerTokens||0) > 0) badges.push(`<span class="abadge prayer-ward" title="${escapeAttr(TX('ui.prayer-ward-tip', {n: numOr(e.prayerWard, 1)}))}">🧿${numOr(e.prayerWard, 1)}</span>`);
}
function tf20Vfx(ev){
  if(!ev || ev.type !== 'fieldTick' || !TF20_FIELDS.has(ev.field) || !matchState) return; const m = matchState, F = window.SkillFX, bf = document.getElementById('battlefieldEl');
  const snd = k=>{ try{ SoundKit[k] && SoundKit[k](); }catch(e){} }, fx = ()=> !reducedMotion() && fxAtLeast('low');
  const rc = ev.uid != null && m.replayCards ? m.replayCards[ev.uid] : null;
  switch(ev.field){
    case 'gatorChannels': snd('channelsRise'); if(fx()) tf20Rings(ev, '#3f9bd6'); return;
    case 'highBranches': snd('branchRustle'); if(fx()) tf20Rings(ev, '#5f9a3c'); return;
    case 'mudFlats': snd('mudSplat'); if(fx()) tf20Rings(ev, '#7a5230', true); return;
    case 'stalactites': { snd('stalactiteDrop'); const el = boardCardEl(ev.uid); if(ev.clear){ if(el) try{ floatText(el, '🪽', 'quick'); }catch(e){} return; }
      if(el && fx() && window.FX && FX.A && FX.A.landslide) try{ FX.A.landslide([el], {host:bf, spire:true}); }catch(e){} return; }
    case 'timberfall': { snd('timberFall'); const els = (ev.uids || []).map(u=> boardCardEl(u)).filter(Boolean); [1, 2].forEach(pid=>{ if(!tiles1UnitAt(pid, ev.col)){ const c = w2CellEl(pid, ev.col); if(c) els.push(c); } });
      if(els.length && fx() && window.FX && FX.A && FX.A.landslide) try{ FX.A.landslide(els, {host:bf, log:true}); }catch(e){}
      if(bf && fx()){ bf.classList.remove('erupt-rumble'); void bf.offsetWidth; bf.classList.add('erupt-rumble'); setTimeout(()=> bf.classList.remove('erupt-rumble'), 700); } return; }
    case 'stalactiteHit': case 'timberfallHit': { const el = boardCardEl(ev.uid); if(rc && ev.dmg > 0) rc.hp = Math.max(0, (rc.hp||0) - ev.dmg); try{ updateCardHpDisplay(ev.uid); }catch(e){}
      if(el) try{ dnFloat(el, ev.dmg, {type:'physical', mods: ev.mods}); shakeEl(el); }catch(e){} return; }
    case 'desertChill': { const el = boardCardEl(ev.uid); if(rc) rc.frozen = (rc.frozen||0) + 1; if(skillFxOnce('tf20chill' + (ev.round || ''))) snd('nightChill');
      if(el && F && F.frostChill && fx()) try{ F.frostChill(el); }catch(e){} try{ updateCardStatusDisplay(ev.uid); }catch(e){} return; }
  }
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
function en2Claw(x, y, size, flip){ const c = en2Layer(EN2_CLAW_SVG, 'en2-claw'); c.style.width = size + 'px'; c.style.height = Math.round(size*.75) + 'px';
  gsap.set(c, {x, y, xPercent:-50, yPercent:-50, scaleX: flip ? -1 : 1}); return {el:c, top:c.querySelector('.en2-jaw-top'), bot:c.querySelector('.en2-jaw-bot')}; }
function en3BrambleArmorVfx(ev){
  const am = animMs(); setTimeout(()=>{ const c = hqTileEl(ev.side); if(!c) return; try{ floatText(c, TX('ui.en3-float-bramble-armor'), 'buff'); }catch(e){}
    try{ SoundKit.markArmor ? SoundKit.markArmor() : SoundKit.clang(); }catch(e){}
    if(hasGsap() && !reducedMotion() && fxAtLeast('low')){ const b = en2Ctr(c), s = en2Layer('🛡️', 'en3-bramble-ting'); gsap.set(s, {x:b.x, y:b.y, xPercent:-50, yPercent:-50, scale:.4, opacity:0});
      gsap.timeline({onComplete:()=> s.remove()}).to(s, {scale:1.15, opacity:1, duration:.14, ease:'back.out(2.4)'}).add(()=> en2Ring(b.x, b.y, 70)).to(s, {scale:1, duration:.08}).to(s, {opacity:0, y:'-=10', duration:.32, delay:.22}); } }, am.windup + am.impactPad + 40);
}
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
function vfxdStreak(el, impact){
  if(!el || !vfx7Draws()) return 0; const sp = vfx7Speed(), fall = Math.max(160, Math.min(impact || 380/sp, 380/sp)), t0 = Math.max(0, (impact || 0) - fall);
  vfx7Later(el, r=>{ const bf = document.getElementById('battlefieldEl'), top = bf ? bf.getBoundingClientRect().top : r.top - 240, x = r.left + r.width/2, y = r.top + r.height*.45, H = Math.max(40, y - top), L = Math.min(90, H*.5);
    const e = fx1206Node('vfxd-streak', x, y - L/2, [{transform:`translateY(${(-H).toFixed(0)}px)`, opacity:0}, {transform:`translateY(${(-H*.9).toFixed(0)}px)`, opacity:1, offset:.1, easing:'ease-in'}, {transform:'translateY(0)', opacity:1, offset:.9}, {transform:'translateY(0) scaleY(.15)', opacity:0}], fall/.9, t0, '', 'linear');
    e.style.height = L.toFixed(0) + 'px'; });
  return 1;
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
function effectiveScoreColor(score){
  const clamp01 = x=> Math.max(0, Math.min(1, x));
  const lerp = (a,b,t)=> Math.round(a+(b-a)*t);
  const mix = (c1,c2,t)=> `rgb(${lerp(c1[0],c2[0],t)},${lerp(c1[1],c2[1],t)},${lerp(c1[2],c2[2],t)})`;
  const PINK=[219,39,119], GREEN=[22,163,74], RED=[220,38,38], BLACK=[23,23,23];
  if(score<25) return mix(PINK, GREEN, clamp01(score/25));
  if(score<=100) return mix(GREEN, RED, clamp01((score-25)/75));
  return mix(RED, BLACK, clamp01((score-100)/899));
}
async function runPowerTest(){
  const btn = document.getElementById('ptRunBtn');
  const rounds = Math.max(5, Math.min(50, Number(document.getElementById('ptRounds').value)||10));
  const trials = Math.max(1, Math.min(200, Number(document.getElementById('ptTrials').value)||15));
  btn.disabled = true; btn.textContent = 'Running…';
  const prog = document.getElementById('ptProgress'); prog.hidden = false; prog.value = 0;
  const defs = getCardDefs();
  const ids = Object.keys(defs);
  const engine = makeSimEngine(defs, Math.random, {recordEvents:true});
  prog.max = ids.length;
  const rows = [];
  for(let i=0;i<ids.length;i++){
    const id = ids[i];
    const d = defs[id];
    let sumDone=0,sumTaken=0,sumHits=0,sumKills=0,sumCastle=0,sumLumber=0;
    for(let t=0;t<trials;t++){
      const res = runOneTypicalTrial(engine, id, rounds);
      sumDone+=res.dmgDone; sumTaken+=res.dmgTaken; sumHits+=res.hitsLanded; sumKills+=res.kills; sumCastle+=res.castleDmgT5; sumLumber+=res.lumberGen;
    }
    const agg = {dmgDone:sumDone/trials, dmgTaken:sumTaken/trials, hitsLanded:sumHits/trials, kills:sumKills/trials, castleDmgT5:sumCastle/trials, lumberGen:sumLumber/trials};
    const lethalityPct = agg.hitsLanded>0 ? (agg.kills/agg.hitsLanded)*100 : 0;
    rows.push({
      id, name:d.name, icon:d.icon, archetypes:archetypesOf(d), locked:!!d.locked, cost:d.cost||0,
      score: effectiveScoreOf(agg, d.cost||0),
      dmgDone: agg.dmgDone, dmgTaken: agg.dmgTaken, lethalityPct, castleDmgT5: agg.castleDmgT5,
      lumberGen: agg.lumberGen,
    });
    prog.value = i+1;
    if(i%15===0) await new Promise(r=>setTimeout(r,0));
  }
  rows.sort((a,b)=> b.score-a.score);
  powerResults = rows;
  renderPowerResults();
  btn.disabled = false; btn.textContent = '🥊 Run Power Test (all cards)';
  prog.hidden = true;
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
async function forgeCentreStage(run, opts){
  opts = opts || {};
  const stage = opts.el || document.getElementById('anvilStage');
  if(!stage || !stage.parentNode || forgeCentreBusy || reducedMotion() || fxLevel() === 'none' || !stage.animate || typeof document === 'undefined'){ await run(); return false; }
  forgeCentreBusy = true;
  const r0 = stage.getBoundingClientRect();
  const ph = document.createElement('div'); ph.className = 'ux-fc-ph'; ph.style.height = r0.height + 'px'; ph.setAttribute('aria-hidden', 'true');
  stage.parentNode.insertBefore(ph, stage);
  const ov = document.createElement('div'); ov.className = 'ux-fc-ov'; ov.innerHTML = '<div class="ux-fc-spot" aria-hidden="true"></div><div class="ux-fc-host"></div>';
  document.body.appendChild(ov);
  const host = ov.querySelector('.ux-fc-host'); host.style.width = r0.width + 'px'; host.appendChild(stage); stage.classList.add('ux-fc-on');
  const scale = Math.max(.6, Math.min(1.7, (innerWidth - 32) / Math.max(1, r0.width), (innerHeight * 0.62) / Math.max(1, r0.height)));
  host.style.setProperty('--ux-fc-s', scale.toFixed(3));
  const r1 = host.getBoundingClientRect();
  const dx = (r0.left + r0.width / 2) - (r1.left + r1.width / 2), dy = (r0.top + r0.height / 2) - (r1.top + r1.height / 2);
  const from = `translate(-50%, -50%) translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(1)`, mid = `translate(-50%, -50%) scale(${scale.toFixed(3)})`;
  const wait = ms=> new Promise(r=> setTimeout(r, ms));
  try{
    ov.animate([{opacity:0}, {opacity:1}], {duration:280, easing:'ease-out', fill:'both'});
    await new Promise(r=>{ const a = host.animate([{transform: from}, {transform: mid}], {duration:380, easing:'cubic-bezier(.2,.8,.25,1.1)', fill:'forwards'}); a.onfinish = a.oncancel = r; setTimeout(r, 600); });
    try{ await run(); }catch(e){}
    if(opts.burst){ try{ metaFx(opts.burst.kind || 'levelUp', host.querySelector('.card-tile'), {text: opts.burst.text}); }catch(e){} }
    await wait(opts.hold != null ? opts.hold : 650);
    const r2 = ph.getBoundingClientRect();
    const bx = (r2.left + r2.width / 2) - (innerWidth / 2), by = (r2.top + r2.height / 2) - (innerHeight / 2);
    ov.animate([{opacity:1}, {opacity:0}], {duration:340, easing:'ease-in', fill:'forwards'});
    await new Promise(r=>{ const a = host.animate([{transform: mid}, {transform: `translate(-50%, -50%) translate(${bx.toFixed(1)}px, ${by.toFixed(1)}px) scale(1)`}], {duration:340, easing:'cubic-bezier(.5,0,.75,0)', fill:'forwards'}); a.onfinish = a.oncancel = r; setTimeout(r, 520); });
  }finally{
    stage.classList.remove('ux-fc-on'); if(ph.isConnected) ph.replaceWith(stage); ov.remove(); forgeCentreBusy = false;
  }
  return true;
}
function forgeLevelled(id){ return getCardLevel(id) > cardBaseLevel(forgeBaseDef(id)); }
function fgTagHTML(icon, count, rarity, name, extra, show){ return `<span class="fg-tag${extra || ''}" style="--band:${rarityDef(rarity || 'common').color}" title="${escapeAttr(name)}" aria-label="${escapeAttr(name + ' ' + count)}"><i aria-hidden="true">${icon}</i>${show ? `<span>${escapeHtml(name)}</span>` : ''}<b>${count}</b></span>`; }
function craftRaidCard(raidId, cardId){
  const raid = allRaidDefs().find(r=> r.id === raidId), defs = getCardDefs(), d = defs[cardId];
  if(!raid || !d || !raidCardIds(raid).includes(cardId) || !raidCardRevealed(cardId, d) || isUnattainable(d)) return null;
  const cost = raidRecipeOf(raid, cardId), have = (myCardCopies[cardId] || []).length;
  if(!RaidM.payRaidRecipe(myCurrencies, raidId, cost)) return null;
  saveCurrencies();
  unlockCardForPlayer(cardId, 'raidCraft', {shiny:false});
  const copies = myCardCopies[cardId] || [], copy = copies.length > have ? copies[copies.length - 1] : null;
  try{ logTxn({action:'crafted', cardId, cardName:d.name, icon:d.icon, source: CARD_UNLOCK_SOURCES.raidCraft, before:null, after:null}); }catch(e){}
  return {raid, id: cardId, cost, copy, level: copy ? copyLevel(cardId, copy) : copyBaseLevelOf(cardId)};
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
function homeRibbonHTML(nf){
  const art = nf.map.id && (MAP_ART_ALIAS[nf.map.id] || nf.map.id), bg = MAP_ART_IDS.has(art) ? `style="background-image:url('${escapeAttr(artUrl('maps/' + art))}')"` : '';
  return `<section class="hv2-ribbon" ${bg} aria-label="${escapeAttr(nf.map.name || '')}"><ol class="hv2-stops">${nf.stops.map((n, i)=> `<li class="hv2-stop${i === 0 ? ' is-next' : ''}${n.hidden ? ' is-hidden' : ''}"${i === 0 ? ' aria-current="step"' : ''}><span class="hv2-dot" aria-hidden="true">${n.hidden ? '?' : escapeHtml(n.icon || '⚔️')}</span>${n.hidden ? '' : `<b>${escapeHtml(n.name || '')}</b>`}</li>`).join('')}</ol></section>`;
}
function homeTrayHTML(places){
  const sp = {arena: 'arena', raid: 'raid', dungeon: 'dungeon', camp: 'nest', shop: 'market', forge: 'forge'};
  return `<nav class="hv2-tray" aria-label="${escapeAttr(TX('ui.uiux1c-places'))}">${places.map(p=> `<button type="button" class="hv2-place" ${p.id ? `id="${p.id}"` : `data-hometab="${p.tab}"`} aria-label="${escapeAttr(p.label)}" title="${escapeAttr(p.label)}">${areaSpriteHTML(sp[p.art], p.ico)}</button>`).join('')}<button type="button" class="hv2-place hv2-more" id="homeMoreBtn" aria-label="${escapeAttr(TX('ui.uiux1a-more'))}" title="${escapeAttr(TX('ui.uiux1a-more'))}"><span aria-hidden="true">⋯</span></button></nav>`;
}
function ownsGuild(){ try{ if(typeof myGuild !== 'undefined' && myGuild && Array.isArray(myGuildMembers)) return myGuildMembers.some(m=> m.profile_id === cloudUserId && m.role === 'owner'); return localStorage.getItem(GUILD_OWNER_KEY) === '1'; }catch(e){ return false; } }
function noteGuildOwner(isOwner){ try{ if(isOwner) localStorage.setItem(GUILD_OWNER_KEY, '1'); else localStorage.removeItem(GUILD_OWNER_KEY); }catch(e){} }
function shopTicketCounter(el){
  const full = shopTicketFull(), afford = (myCurrencies.gold||0) >= RENAME_TICKET_PRICE;
  el.innerHTML = `<div class="counter-goods"><span class="shelf-kit is-big" aria-hidden="true"><span class="sk-ico">${RENAME_TICKET.icon}</span></span></div><div class="counter-info">${shopTicketDetailHTML()}</div><div class="counter-act">${full ? '' : `<button class="btn primary" id="shopBuyTicket" ${afford?'':'aria-disabled="true"'}>${afford ? 'Buy' : `Need ${RENAME_TICKET_PRICE - (myCurrencies.gold||0)} more 🍁`}</button>`}</div>`;
  const b = el.querySelector('#shopBuyTicket'); if(b) b.onclick = ()=>{
    if(shopTicketFull() || (myCurrencies.gold||0) < RENAME_TICKET_PRICE){ denyShake(b); try{ SoundKit.deny && SoundKit.deny(); }catch(e){} return; }
    myCurrencies.gold -= RENAME_TICKET_PRICE; saveCurrencies(); addRenameTickets(1);
    try{ SoundKit.shelfPick(); SoundKit.gold && SoundKit.gold(); }catch(e){}
    showToast(TX('toast.rename-ticket-bought', {n: renameTickets()}), 'ok');
    renderShop(); };
}
function raidTicketItemIcon(){ return '<span class="rk-tk-ico">🎫<i aria-hidden="true">🐙</i></span>'; }
function raidBonusTicketName(){ return TX('ui.tu2-bonus-ticket-name'); }
function kitUsesMax(m){ return KIT_USES_PER_FIGHT + (kitGrantsItemNode(m) ? 1 : 0); }
function grantBeer(n){ const have = myCurrencies.beer||0, add = Math.max(0, Math.min(n, BEER_CAP - have)); if(add > 0){ myCurrencies.beer = have + add; saveCurrencies(); } return add; }
function openTavern(){
  try{ settleWeeklyBeer(); }catch(e){}
  let ov = document.getElementById('tavernOverlay'); if(!ov){ ov = document.createElement('div'); ov.id = 'tavernOverlay'; ov.className = 'modal-overlay'; document.body.appendChild(ov); }
  const wasOpen = !ov.hidden && !!ov.innerHTML;
  const close = ()=>{ ov.hidden = true; ov.innerHTML = ''; tavernTab = 'recruit'; if(currentTab === 'home') try{ renderHome(); }catch(e){} else if(currentTab === 'deck') try{ renderDeckSection(); }catch(e){} };
  const draw = ()=>{ ov.innerHTML = `<div class="modal tavern-modal" role="dialog" aria-label="The Tavern"><div class="modal-head-row"><h2>🍺 The Tavern</h2><button class="modal-close-btn" id="tvClose" aria-label="Close">✕</button></div>
      ${neWalletHTML(['gold', 'dust', 'beer'])  }
      ${facilityTabsHTML('tavern', tavernTab, [['recruit', TX('ui.tavern-tab-recruit')], ['upgrades', '⬆️ ' + TX('ui.upgrades-tab')]])  }
      ${tavernTab === 'upgrades' ? `<div class="facility-upgrades" id="tavernUpgradesTab">${staminaPanelHTML('tavern')}${deckSlotPanelHTML('tavern')  }</div>` : tavernBeerHTML() + tavernRecruitHTML()}</div>`;
    ov.hidden = false; ov.querySelector('#tvClose').onclick = close;
    wireStamina(ov, draw); wireDeckSlots(ov, draw);
    ov.querySelectorAll('[data-tv-recruit]').forEach(b=> b.onclick = ()=>{ const id = b.dataset.tvRecruit, r = tavernRecruit(id);
      if(r === 'ok'){ const d = getCardDefs()[id] || {}; showToast(TX('toast.joins-you', {v1: d.name || 'A new card'}), 'ok'); try{ SoundKit.unlockChime && SoundKit.unlockChime(); }catch(e){} draw(); }
      else { denyShake(b); showToast(r === 'beer' ? TX('toast.you-need-a-beer-to-recruit') : r === 'gone' ? TX('toast.that-one-has-moved-on') : TX('toast.not-enough-to-recruit-yet'), 'warn'); } }); };
  draw(); ov.onclick = e=>{ if(e.target === ov) close(); };
  if(!wasOpen) fxHook('tavernOpen', ov.querySelector('.tavern-modal'));
}
function heroHallRerender(){ if(typeof currentTab !== 'undefined' && currentTab === 'stomp') renderStomp(); else renderDeckSection(); }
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
function shelfDetailHTML(p, qty){
  const st = shelfStatus(p), c = shelfPrice(p, qty), poolN = packCardPool(null, p.pool||1).length;
  const what = p.advanced ? `🃏 <b>${p.cards || RES3_COLLECTOR_CARDS} cards</b> at 10× the foil chance`   : `🃏 <b>${p.cards||PACK_DEFAULT_CARDS} cards</b> each${''  }${p.metal ? ` · ${TX('ui.ore1-n', {n: p.metal})}` : ''}${p.kroon && currencyShown('kroon')   ? ` · 👑 ${p.kroon} Krooni` : ''}`;
  const from = p.slots ? TX('ui.packs4a-shelf-from', {n: poolN})   : p.pool === WORLD1_POOL ? TX('ui.packfac1-shelf-from', {n: poolN})   : (p.pool||1)===99 ? `Strange cards that come out of no other pack (${poolN}).` : `From Pack ${p.pool||1} (${poolN} cards).`;
  return `<b class="sd-name">${escapeHtml(p.name)}${qty > 1 ? ` ×${qty}` : ''}</b>
    <span class="sd-line">${what}</span><span class="sd-line">${from}${p.foilChance ? ` ${fmtDropPct(+p.foilChance)} foil per card.` : ''}</span>
    <span class="sd-price">${shelfPriceHTML(c)}${c.discount ? ` <small>(${Math.round(c.discount*1000)/10}% off)</small>` : ''}</span>${st ? `<span class="sd-why">${escapeHtml(st.why)}</span>` : ''}`;
}
function villageStage(){ const m = mainConquestMaps(), i = [20, 15, 13, 11].findIndex(n=> m[n] && conquestMapCleared(m[n].id)); return i < 0 ? 0 : 4 - i; }
function nav3Coins(){ const c = document.getElementById('nav3Coins'); if(!c) return;
  if(!(matchState && !matchState.over)){ document.body.classList.toggle('res-leaves', nav4Of(currentTab) === 'shops' || currentTab === 'nest' || currentTab === 'guild'   || (currentTab === 'codex' && codexSubTab === 'forge'));
    document.body.classList.toggle('res-energy', currentEnergy() < mapEnergyBase(mainConquestMaps().findIndex(x=> x.id === conquestSelectedMap))[1]   || (currentTab === 'play' && ['raid', 'dungeons'].includes(playSubTab)) || [...document.querySelectorAll('button[data-energy-cost]')].some(b=> +b.dataset.energyCost > 0 && b.getClientRects().length)); }
  const h = `${mapleLeafIconHTML()} ${(myCurrencies && myCurrencies.gold) || 0}`; if(c.innerHTML !== h) c.innerHTML = h; }
function nurseEligible(id){ const d = getCardDefs()[id]; if(!d || d.token || d.test) return false; return id === 'wandering-traveller' || RARITY_TIER_BANDS.indexOf(d.rarity||'common') >= RARITY_TIER_BANDS.indexOf('unique'); }
function nestPinSlots(n){ const L = nestSlotLayout(n); L.slots.forEach((e, i)=>{ if(e) e.slot = i; }); return L; }
function noteNestSpecies(id){ const c = nestSpeciesCounts(), k = nestSpeciesOf(id); c[k] = (c[k]||0) + 1; try{ localStorage.setItem(NEST_SPECIES_KEY, JSON.stringify(c)); }catch(e){} }
function nurtureShortfall(id){ const c = nurtureCostFor(id), names = {kibble:'Kibble', dust:'Dust', gold:'Maple Leaves'};
  return Object.keys(c).filter(k=> (myCurrencies[k]||0) < c[k]).map(k=> `${c[k] - (myCurrencies[k]||0)} more ${names[k]}`); }
function packPoolOf(d){ const src = cardSourceOf(d); if(src.kind==='pack' && !isBasicPackSource(src)) return parseInt(src.tier, 10) || 1; return basicPackTierOf(d); }
function collectSubfaction(id){ const s = loadSubfactions(); if(s.has(id)) return false; s.add(id); try{ localStorage.setItem(SUBFACTIONS_KEY, JSON.stringify([...s])); }catch(e){} return true; }
function factionRarityKey(r){ r = r || 'common'; if(r === 'starter') return 'common'; if(FACTION_RARITY_GATES[r] && r !== 'high') return r; return roadRarityStep(r) >= roadRarityStep('unique') ? 'high' : (FACTION_RARITY_GATES[ROAD_RARITY_ALIAS[r]] ? ROAD_RARITY_ALIAS[r] : 'common'); }
function faction2TrackAt(step, choice){
  choice = choice || faction2Choice(); const out = [];
  FACTION2_TRACK.otters.forEach(([k], p)=>{ if(String(k) !== String(step)) return;
    const side = choice === 'both' ? (p % 2 ? 'hummingbirds' : 'otters') : choice, e = (FACTION2_TRACK[side] || [])[choice === 'both' ? Math.floor(p / 2) : p]; if(e) out.push({side, id: e[1], step: k}); });
  return out;
}
function faction2TrackAhead(r, choice){ r = r || faction2Reached(); const out = []; FACTION2_TRACK.otters.forEach(([step])=>{ if(!faction2StepDone(step, r)) out.push(...faction2TrackAt(step, choice)); }); return out; }
function factionPoolCardIds(){
  const defs = getCardDefs();
  return Object.keys(defs).filter(id=>{ const d = defs[id]; return !!d && !d.token && !d.test && !isUnattainable(d) && !isEquipmentDef(d) && !isEasterEgg(d) && isFactionPoolDef(d); });
}
function faction2OwnSides(choice){ choice = choice || faction2Choice(); return choice === 'both' ? ['otters', 'hummingbirds'] : [choice]; }
function grantItemRewardTokens(node){ const out = []; itemRewardTokens(node).forEach(t=>{ try{ REWARD_TOKENS[t].run(); out.push(t); }catch(e){} }); return out; }
function guildSkillPreview(){
  if(!adminModeEnabled || !GuildM) return null;
  try{ const raw = localStorage.getItem(GUILD_SKILL_PREVIEW_KEY); return raw ? GuildM.normaliseLevels(JSON.parse(raw)) : null; }catch(e){ return null; }
}
function guildRaidLevels(){
  const pv = guildSkillPreview(); if(pv) return {levels: pv, preview: true};
  if(guildSkills.status === 'live' && guildSkills.guildId) return {levels: guildSkills.levels, preview: false};
  return {levels: {}, preview: false};
}
function res4LevelPackId(k){ return k === 'packT' ? res4PackTierId() : RES3_LEVEL_PACK[k]; }
function res4TrailFresh(month, old){ return {v:1, month, pts:0, claimed:[], chests:0, day:'', dayTiers:[], winDay:'', week:'', weekTiers:[], ch:[], chPaid:[], decks:[], log:[], seen:0, titles:(old && old.titles) || []}; }
function res4TrailChestsReached(pts){ const over = (pts || 0) - TRAIL_TIERS * TRAIL_TIER_COST; return over > 0 ? Math.min(TRAIL_CHEST_MAX, Math.floor(over / TRAIL_CHEST_EVERY)) : 0; }
function res4TrailPayLeftovers(old, st){
  try{ const reached = res4TrailTier(old.pts), got = new Set(old.claimed || []); let n = 0;
    for(let t = 1; t <= reached; t++) if(!got.has(t)){ res4TrailGrantTier(t, st, old.month); n++; }
    for(let c = old.chests || 0; c < res4TrailChestsReached(old.pts); c++){ res4TrailGrantPack('bonus'); n++; }
    if(n) setTimeout(()=>{ try{ showToast('🚐 ' + TX('ui.res4-tr-leftovers', {n, month: res4MonthName(old.month)}), 'ok'); }catch(e){} }, 1600);
  }catch(e){}
}
function res4TrailClaim(t){
  const st = res4TrailState(); if(t > res4TrailTier(st.pts) || st.claimed.includes(t)) return null;
  st.claimed.push(t); res4TrailSave(st); const cur = res4TrailGrantTier(t, st); try{ res4TrailRefreshBadges(); }catch(e){} return cur;
}
async function ui17CloudReset(client, uid){
  const failed = [];
  if(!client || !uid) return failed;
  const run = async (label, q)=>{ try{ const r = await q; if(r && r.error) failed.push(label); }catch(e){ failed.push(label); } };
  const now = new Date().toISOString();
  await Promise.all([
    run('player_card_unlocks', client.from('player_card_unlocks').delete().eq('profile_id', uid)),
    run('player_decks', client.from('player_decks').delete().eq('profile_id', uid)),
    run('match_history', client.from('match_history').delete().eq('profile_id', uid)),
    run('player_currencies', client.from('player_currencies').update(Object.assign({}, UI17_NEW_CURRENCIES, {raid_points_updated_at: now})).eq('profile_id', uid)),
    run('profiles', client.from('profiles').update({display_name: 'Woodland Warrior'}).eq('id', uid)),
    run('player_progress', client.from('player_progress').update({data: {bw_progress_shrink_ok: '1'}, updated_at: now}).eq('profile_id', uid)),
  ]);
  try{ await client.from('player_currencies').update({raid_shards: {}}).eq('profile_id', uid); }catch(e){}
  try{ await client.from('player_currencies').update({blossoms: 0}).eq('profile_id', uid); }catch(e){}
  return failed;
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
        let { data, error } = await rpcV2('buy_listing', {p_id: l.id});
        if(error && /not enough leaves/i.test(String(error.message||''))){ await cloudPushCurrencies(); ({ data, error } = await rpcV2('buy_listing', {p_id: l.id})); }
        if(error) throw error;
        myCurrencies[l.currency] = (myCurrencies[l.currency]||0) - l.price; saveCurrencies();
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
function caveLampBaseR(){ const m = CONQUEST_MAPS.find(x=> x.id === conquestSelectedMap); return (m && mapBlotsOut(m) && caveMapCleared(m)) ? 195 : 150; }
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
function barkLinesOf(d, kind){ const a = d && d.barks && d.barks[kind]; return Array.isArray(a) ? a.map(x=> String(x == null ? '' : x).trim()).filter(Boolean) : []; }
function rankLoad(){ let raw = null; try{ raw = localStorage.getItem(RANK_KEY); }catch(e){} return rankParse(raw); }
function rankLabel(kind){ return rankText(BramblewoodRank.shown(rankState(kind))); }
function rankRowsHTML(rows){
  if(!rows.length) return `<div class="empty-hint">${escapeHtml(TX('ui.rank2-empty'))}</div>`;
  const li = p=>{ const sh = p.shown || {}, t = rankText(sh, sh.top ? p.n : 0); return `<li class="${p.me ? 'is-me' : ''}"><em>${p.n <= 3 ? ['🥇','🥈','🥉'][p.n - 1] : p.n}</em>${rankHex(sh.lv, t)}<span translate="no">${escapeHtml(p.name || 'Woodland Warrior')}</span><b>${Number(p.pts) || 0}</b></li>`; };
  return `<ol class="uwr-podium">${rows.slice(0, 3).map(li).join('')}</ol><ol class="uwr-list" start="4">${rows.slice(3).map(li).join('')}</ol>`;
}
function renderExpeditionSubTab(){ return ensureGroup("expedition").then(()=> renderExpeditionSubTab.apply(this, arguments)); }